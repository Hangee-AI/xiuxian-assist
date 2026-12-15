/* 灵墟 · 行走版（Aholo Viewer 3DGS + 第三人称角色）
 * 目标：把「生成出来的世界」真的走进去，角色用 Lux3D 生成并套走路动画。
 * 交互只保留一条主线：走近节点 → 底部出提示 → 按 E 打开面板。
 */
import {
  createViewer,
  setViewerConfig,
  PerspectiveCamera,
  BackgroundMode,
  Color,
  Vector3,
  SplatLoader,
  SplatUtils,
  GLTFLoader,
  downloadTexture,
  Animation,
  Object3D,
  Box3,
  AmbientLight,
  DirectionalLight,
  Mesh,
  BufferGeometry,
  BufferAttribute,
  MeshBasicMaterial,
} from '@manycore/aholo-viewer';

const qs = new URLSearchParams(location.search);
// 默认轻量 spz；只有显式 ?q=hd / ?q=high 才拉 28 MB 的 ply。
const QUALITY = qs.get('q') === 'hd' || qs.get('q') === 'high';
// 默认第一人称（人物模型做不好，先不收角色）；?tp=1 可切回第三人称调试
const FIRST_PERSON = qs.get('tp') !== '1';
const ORBIT = qs.get('orbit') === '1';
const WORLD_ID = qs.get('world') || '3FO4K4RLFN2C';
const WORLD = 'world/' + WORLD_ID + '/' + WORLD_ID;
const splatUrl = (hd) => new URL('./assets/' + WORLD + (hd ? '.ply' : '.spz'), location.href).href;
const HERO_URL = new URL('./assets/hero.glb', location.href).href;

const NODES = [
  { id: 'gate', name: '山门', sub: '测灵根', pos: [0, 10.5] },
  { id: 'alchemy', name: '丹房', sub: '炼一炉丹', pos: [8.1, 2.6] },
  { id: 'sword', name: '剑冢', sub: '择一柄剑', pos: [5.0, -6.9] },
  { id: 'realm', name: '秘境', sub: '寻三信物', pos: [-5.0, -6.9] },
  { id: 'tribulation', name: '渡劫台', sub: '结算功德', pos: [-8.1, 2.6] },
];

/* 碰撞代理：用五个节点围出的多边形替代单一圆环，边界随场景形状变化。 */
const COLLISION_PROXY = (() => {
  const margin = 2.4;
  const poly = NODES.map((n) => {
    const [x, y] = n.pos;
    const d = Math.hypot(x, y) || 1;
    return [x + (x / d) * margin, y + (y / d) * margin];
  });
  const contains = (px, py) => {
    let hit = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i];
      const [xj, yj] = poly[j];
      if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  };
  const clamp = (px, py) => {
    if (contains(px, py)) return [px, py];
    let best = null;
    let bestSq = Infinity;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [x1, y1] = poly[j];
      const [x2, y2] = poly[i];
      const dx = x2 - x1;
      const dy = y2 - y1;
      const lenSq = dx * dx + dy * dy || 1;
      const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
      const qx = x1 + dx * t;
      const qy = y1 + dy * t;
      const sq = (px - qx) ** 2 + (py - qy) ** 2;
      if (sq < bestSq) { bestSq = sq; best = [qx, qy]; }
    }
    return best || [px, py];
  };
  return { poly, contains, clamp };
})();

const container = document.getElementById('viewer');
const promptEl = document.getElementById('prompt');
const hintEl = document.getElementById('hint');

const viewer = createViewer('lingxu-walk', container, {});
const scene = viewer.getScene();
const animPlugin = new Animation.AnimationPlugin();
animPlugin.registerToViewer(viewer);

const camera = new PerspectiveCamera(FIRST_PERSON ? 72 : 62, container.clientWidth / Math.max(1, container.clientHeight), 0.1, 4000);
camera.up.set(0, 0, 1);
camera.position.set(0, -12, 3);
camera.lookAt(new Vector3(0, 0, 1));

setViewerConfig(viewer, {
  pipeline: {
    Background: {
      background: {
        active: BackgroundMode.BasicBackground,
        basic: { color: new Color(0.02, 0.03, 0.05) },
      },
      ground: { enabled: false },
    },
    Splatting: { enabled: true },
    TAA: { enabled: qs.get('hq') === '1' },
  },
});
if (qs.get('hq') === '1') {
  // 高质量渲染：TAA 多帧累积 + 合成，画面会明显更细腻（需要 GPU；软件渲染会黑屏）
  try {
    setViewerConfig(viewer, {
      pipeline: { TAA: { enabled: true, maxSample: 16, outputSample: 16, waitingTime: 0 } },
    });
  } catch (e) {
    console.warn('[walk] HQ 未启用：', e && e.message);
  }
}

/* ------------------------------ 角色 ------------------------------ */
const player = new Object3D();
player.position.set(0, 1.4, 0); // 出生点：山门南侧 3.3 米，正对山门
scene.add(player);

let hero = null;
let heroPivot = null;
let mixer = null;
let actIdle = null;
let actWalk = null;
const clips = {};

async function loadHero() {
  try {
    const res = await fetch(HERO_URL);
    if (!res.ok) return;
    const buf = await res.arrayBuffer();
    const ctx = { textureLoader: (url) => downloadTexture(url) };
    const parsed = await GLTFLoader.loadGLTF(buf, ctx);
    hero = parsed.scene;
    // 模型 Y 轴向上，这个世界 Z 轴向上 → 用一个枢轴包住，绕世界 Z 轴转身才不会翻倒
    const pivot = new Object3D();
    pivot.add(hero);
    heroPivot = pivot;
    hero.rotation.x = Math.PI / 2;
    // 模型通常以厘米为单位，按包围盒缩放到 1.7 米
    const bb = new Box3().setFromObject(hero);
    const h = bb.max.y - bb.min.y;
    const s = h > 0.001 ? 1.7 / h : 1;
    hero.scale.setScalar(s);
    hero.position.z = -bb.min.y * s;
    const pivotRot = Math.PI;
    pivot.rotation.z = pivotRot;
    if (!FIRST_PERSON) player.add(pivot);
    window.__heroHeight = h;
    window.__dbg = () => ({
      cam: camera.position.toArray().map((v) => +v.toFixed(2)),
      heroScale: +hero.scale.x.toFixed(3),
      heroPos: hero.position.toArray().map((v) => +v.toFixed(2)),
      player: player.position.toArray().map((v) => +v.toFixed(2)),
    });
    log(`角色高度 ${h.toFixed(2)} → 缩放 ${s.toFixed(3)}`);

    const names = [];
    hero.traverse((o) => {
      if (o.name) names.push(o.name);
    });
    log('节点名示例: ' + names.slice(0, 14).join(' | ') + ` (共 ${names.length})`);

    // ① 骨架处理：引擎的 track 用 glTF 里的骨骼名查找节点，而解析出来的骨骼节点没有名字，
    //    所以先从 glTF 源数据里把 skin.joints 的名字补回到骨骼上。
    const skelMap = new Map();
    if (parsed.skeletons) {
      const srcNodes = (parsed.source && parsed.source.nodes) || [];
      const skins = (parsed.source && parsed.source.skins) || [];
      let si = 0;
      for (const [skel, meshes] of parsed.skeletons) {
        const joints = (skins[si] && skins[si].joints) || [];
        skel.bones.forEach((bone, i) => {
          const idx = joints[i];
          const nm = idx !== undefined && srcNodes[idx] ? srcNodes[idx].name : null;
          if (nm && !bone.name) bone.name = nm;
        });
        let engineSkel = skel;
        try {
          engineSkel = new Animation.Skeleton(skel.bones, skel.inverseBindMatrices);
        } catch (e) {
          log('Skeleton 构造失败：' + e.message);
        }
        for (const m of meshes) m.skeleton = engineSkel;
        skelMap.set(engineSkel, meshes);
        si += 1;
      }
      log(`骨架就绪：${skelMap.size} 套，骨骼数 ${[...skelMap.keys()].map((s) => s.bones.length).join(',')}`);
    }

    if (parsed.animations && parsed.animations.length) {
      mixer = new Animation.AnimationMixer(parsed.scene);
      parsed.animations.forEach((clip) => {
        clips[clip.name] = clip;
      });
      const clipNames = Object.keys(clips);
      log('动作: ' + clipNames.join(', '));
      const idle = clipNames.find((n) => /idle/i.test(n)) || clipNames[0];
      const walk = clipNames.find((n) => /walk/i.test(n)) || clipNames[1] || idle;
      actIdle = mixer.clipAction(clips[idle]);
      actWalk = mixer.clipAction(clips[walk]);
      // 这个引擎的 AnimationAction 没有 play()，用 active=true 启动
      actIdle.active = true;
      actIdle.setLoop(Animation.Loop.Repeat, Infinity);
      actIdle.weight = 1;
      if (actWalk !== actIdle) {
        actWalk.active = true;
        actWalk.setLoop(Animation.Loop.Repeat, Infinity);
        actWalk.weight = 0;
      }
      // ② 把 mixer 交给 AnimationPlugin，并把 SkinnedMesh 与骨架绑定
      animPlugin.add(mixer);
      for (const [engineSkel, meshes] of skelMap) {
        for (const m of meshes) {
          try {
            animPlugin.bindSkinned(m, engineSkel, mixer);
          } catch (e) {
            log('绑定失败：' + e.message);
          }
        }
      }
      window.__mixer = mixer;
      window.__acts = { actIdle, actWalk };
      window.__anims = clipNames;
    }
  } catch (e) {
    log('角色加载失败：' + (e && e.message ? e.message : e));
  }
}

/* ------------------------------ 五件物件（Lux3D 生成） ------------------------------ */
const PROP_LIST = [
  ['gate', 'gate.glb', 7],
  ['alchemy', 'alchemy.glb', 1.4],
  ['sword', 'sword.glb', 2.6],
  ['realm', 'realm.glb', 1.8],
  ['tribulation', 'tribulation.glb', 3.2],
];

async function loadProps() {
  for (const [id, file, height] of PROP_LIST) {
    const node = NODES.find((n) => n.id === id);
    if (!node) continue;
    try {
      const res = await fetch(new URL('./assets/' + file, location.href).href);
      if (!res.ok) {
        log(`物件缺失 ${file}（${res.status}）`);
        continue;
      }
      const buf = await res.arrayBuffer();
      const parsed = await GLTFLoader.loadGLTF(buf, { textureLoader: (u) => downloadTexture(u) });
      const m = parsed.scene;
      m.rotation.x = Math.PI / 2; // glTF 的 Y-up → 世界的 Z-up
      m.updateMatrixWorld(true);
      const bb = new Box3().setFromObject(m);
      const h = bb.max.z - bb.min.z; // 立起来之后高度在 Z 上
      const s = h > 0.001 ? height / h : 1;
      m.scale.setScalar(s);
      m.updateMatrixWorld(true);
      const bb2 = new Box3().setFromObject(m);
      m.position.x -= (bb2.min.x + bb2.max.x) / 2;
      m.position.y -= (bb2.min.y + bb2.max.y) / 2;
      m.position.z -= bb2.min.z;
      const g = new Object3D();
      g.position.set(node.pos[0], node.pos[1], 0);
      g.add(m);
      // 生成图常带一块白色背景板/地面板，会把场景挡成一片白 → 把极扁的大面片剔掉
      m.traverse((o) => {
        if (!o.isMesh && o.material === undefined) return;
        try {
          const mb = new Box3().setFromObject(o);
          const sx = mb.max.x - mb.min.x;
          const sy = mb.max.y - mb.min.y;
          const sz = mb.max.z - mb.min.z;
          const maxSide = Math.max(sx, sy, sz) || 1;
          const minSide = Math.min(sx, sy, sz) || 0;
          if (maxSide > height * 0.9 && minSide < maxSide * 0.02 && o.isMesh) {
            o.visible = false;
          }
        } catch {
          /* ignore */
        }
      });
      scene.add(g);
      node.model = g;
      log(`物件 ${id} 就位：${file} ${height} 米`);
    } catch (e) {
      log(`物件 ${id} 加载失败：${e && e.message ? e.message : e}`);
    }
  }
}

/* ------------------------------ 输入 ------------------------------ */
const keys = { w: false, a: false, s: false, d: false, shift: false };
let yaw = 0; // 相机绕角色的方位角（0 = 站在角色南侧向北看）
let pitch = 0.12;
let dragging = false;
let lastX = 0;
let lastY = 0;
let moving = false;
let flying = false;
let flyH = 0;
let swordRide = null;

addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'w' || k === 'arrowup') keys.w = true;
  else if (k === 's' || k === 'arrowdown') keys.s = true;
  else if (k === 'a' || k === 'arrowleft') keys.a = true;
  else if (k === 'd' || k === 'arrowright') keys.d = true;
  else if (k === 'shift') keys.shift = true;
  else if (k === 'e' && nearId) openPanel(nearId);
  else if (k === 'f' && !e.repeat) {
    flying = !flying;
    log(flying ? '御剑 · 起' : '落地');
  }
  else if (k === 'escape') closePanel();
});
addEventListener('keyup', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'w' || k === 'arrowup') keys.w = false;
  else if (k === 's' || k === 'arrowdown') keys.s = false;
  else if (k === 'a' || k === 'arrowleft') keys.a = false;
  else if (k === 'd' || k === 'arrowright') keys.d = false;
  else if (k === 'shift') keys.shift = false;
});

container.addEventListener('pointerdown', (e) => {
  dragging = true;
  lastX = e.clientX;
  lastY = e.clientY;
});
container.addEventListener('pointermove', (e) => {
  if (!dragging) return;
  yaw -= (e.clientX - lastX) * 0.005;
  pitch = Math.max(-0.35, Math.min(0.55, pitch + (e.clientY - lastY) * 0.003));
  lastX = e.clientX;
  lastY = e.clientY;
});
addEventListener('pointerup', () => {
  dragging = false;
});

/* ------------------------------ 存档与面板 ------------------------------ */
const panelRoot = document.getElementById('panel-root');
const hudMerit = document.querySelector('#hud .cn[style]');
import { SAVE_KEY } from './save-keys.js';
const state = Object.assign(
  { merit: 0, done: {}, spirit: null, sword: null },
  JSON.parse(localStorage.getItem(SAVE_KEY) || '{}')
);
function save() {
  localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  if (hudMerit) hudMerit.textContent = '功德 ' + state.merit;
}
function gainMerit(n) {
  state.merit += n;
  save();
}
save();

const ROOTS = ['天灵根', '冰灵根', '雷灵根', '庚金灵根', '木灵根', '火灵根', '水灵根', '土灵根'];
const ELEMS = ['金', '木', '水', '火', '土', '冰', '雷'];
const QUAL = ['下品', '中品', '上品', '极品'];
const ARTS = ['青冥剑', '斩雷刀', '引魂幡', '太虚扇', '定魂珠', '玄铁重剑'];
const SWORDS = [
  { id: 'duanshui', name: '断水', desc: '剑身极薄，斩水不断。', merit: 20 },
  { id: 'fenxin', name: '焚心', desc: '剑脊赤红，出鞘生焰。', merit: 25 },
  { id: 'wufeng', name: '无锋', desc: '无刃无锋，以气伤敌。', merit: 30 },
];
const rand = (a) => a[Math.floor(Math.random() * a.length)];

function wrap(title, body, wide) {
  panelRoot.innerHTML = `
    <div class="panel${wide ? ' wide' : ''}">
      <div class="panel-title">${title}</div>
      ${body}
      <button class="panel-close">收起（Esc）</button>
    </div>`;
  panelRoot.classList.add('open');
  panelRoot.querySelector('.panel-close').addEventListener('click', closePanel);
  return panelRoot.querySelector('.panel');
}

function openPanel(id) {
  const n = NODES.find((x) => x.id === id);
  if (!n) return;
  closePanel();

  if (id === 'gate') return gatePanel();
  if (id === 'alchemy') return alchemyPanel();
  if (id === 'sword') return swordPanel();
  if (id === 'realm') return realmPanel();
  if (id === 'tribulation') return tribulationPanel();
}

function gatePanel() {
  const s = state.spirit;
  if (s) {
    wrap(
      '山门 · 测灵根',
      `<p class="panel-text">灵根：<b>${s.root}</b>（${s.element}·${s.quality}）<br/>
       本命法器：<b>${s.artifact}</b><br/>断语：${s.verdict}</p>`
    );
    return;
  }
  const p = wrap(
    '山门 · 测灵根',
    `<p class="panel-text">将手按于测灵石上，探一探你的根骨。</p>
     <button class="btn gold" id="roll">按 石</button>`
  );
  p.querySelector('#roll').addEventListener('click', () => {
    const el = p.querySelector('.panel-text');
    el.textContent = '石面微亮……';
    setTimeout(() => {
      const spirit = {
        root: rand(ROOTS),
        element: rand(ELEMS),
        quality: rand(QUAL),
        artifact: rand(ARTS),
        verdict: '根骨已现，仙途始开。',
      };
      state.spirit = spirit;
      if (!state.done.gate) {
        state.done.gate = true;
        state.merit += 15;
      }
      save();
      gatePanel();
      setTimeout(() => toast('功德 +15'), 200);
    }, 900);
  });
}

function alchemyPanel() {
  const done = !!state.done.alchemy;
  const p = wrap(
    '丹房 · 炼一炉丹',
    `<p class="panel-text">火候将至，于命中区按「投丹」。</p>
     <div class="brew-bar"><div class="brew-zone"></div><div class="brew-marker"></div></div>
     <p class="panel-text" id="brew-info">成丹 0 / 3</p>
     <button class="btn gold" id="brew">投 丹</button>`
  );
  const bar = p.querySelector('.brew-bar');
  const zone = p.querySelector('.brew-zone');
  const marker = p.querySelector('.brew-marker');
  const info = p.querySelector('#brew-info');
  let hits = 0;
  let pos = 0;
  let dir = 1;
  let zoneLeft = 30;
  let zoneW = 22;
  let timer = null;

  function layout() {
    zone.style.left = zoneLeft + '%';
    zone.style.width = zoneW + '%';
    marker.style.left = pos + '%';
  }
  function loop() {
    pos += dir * 0.9;
    if (pos > 100) {
      pos = 100;
      dir = -1;
    }
    if (pos < 0) {
      pos = 0;
      dir = 1;
    }
    layout();
    timer = requestAnimationFrame(loop);
  }
  layout();
  loop();

  p.querySelector('#brew').addEventListener('click', () => {
    if (done) return;
    const inZone = pos >= zoneLeft && pos <= zoneLeft + zoneW;
    if (inZone) {
      hits += 1;
      zoneW = Math.max(8, zoneW - 4);
      zoneLeft = Math.random() * (100 - zoneW);
      info.textContent = `成丹 ${hits} / 3　火候正好`;
      toast('火候正好');
      if (hits >= 3) {
        cancelAnimationFrame(timer);
        state.done.alchemy = true;
        state.merit += 30;
        save();
        closePanel();
        setTimeout(() => {
          wrap('丹房 · 丹成', `<p class="panel-text">聚气丹三枚，功德 +30。</p>`);
          setTimeout(() => toast('功德 +30'), 300);
        }, 150);
      }
    } else {
      hits = Math.max(0, hits - 1);
      info.textContent = `成丹 ${hits} / 3　火候过了`;
      toast('火候过了');
      bar.classList.remove('shake');
      void bar.offsetWidth;
      bar.classList.add('shake');
    }
    layout();
  });
}

function swordPanel() {
  if (state.sword) {
    const s = SWORDS.find((x) => x.id === state.sword);
    wrap('剑冢 · 择剑', `<p class="panel-text">已择：<b>${s ? s.name : '未知'}</b></p>`);
    return;
  }
  const p = wrap(
    '剑冢 · 择一剑',
    `<div class="swords">${SWORDS.map(
      (s) =>
        `<button class="sword" data-id="${s.id}"><b>${s.name}</b><span>${s.desc}</span></button>`
    ).join('')}</div>`,
    true
  );
  p.querySelectorAll('.sword').forEach((b) => {
    b.addEventListener('click', () => {
      const s = SWORDS.find((x) => x.id === b.dataset.id);
      state.sword = s.id;
      state.done.sword = true;
      state.merit += s.merit;
      save();
      swordPanel();
      setTimeout(() => toast(`功德 +${s.merit}`), 200);
    });
  });
}

function realmPanel() {
  if (state.done.realm) {
    wrap('秘境 · 三信物', `<p class="panel-text">三件信物已集齐，功德 +40。</p>`);
    return;
  }
  const tiles = Array.from({ length: 9 }, (_, i) => i < 3);
  for (let i = tiles.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
  }
  let found = 0;
  const p = wrap(
    '秘境 · 寻三信物',
    `<p class="panel-text">九格之中，藏三件信物。</p>
     <div class="grid9">${tiles
       .map((t) => `<button class="tile" data-relic="${t}"></button>`)
       .join('')}</div>`,
    true
  );
  p.querySelectorAll('.tile').forEach((t) => {
    t.addEventListener('click', () => {
      if (t.classList.contains('flipped')) return;
      t.classList.add('flipped');
      if (t.dataset.relic === 'true') {
        t.classList.add('relic');
        t.textContent = '✦';
        found += 1;
        if (found >= 3) {
          state.done.realm = true;
          state.merit += 40;
          save();
          setTimeout(() => {
            realmPanel();
            toast('功德 +40');
          }, 400);
        }
      } else {
        t.textContent = '·';
      }
    });
  });
}

function rankOf(m) {
  if (m >= 113) return '化神 · 功德无量';
  if (m >= 109) return '元婴';
  if (m >= 105) return '金丹';
  if (m >= 90) return '筑基';
  return '练气';
}

function tribulationPanel() {
  const pending = ['gate', 'alchemy', 'sword', 'realm'].filter((k) => !state.done[k]);
  if (pending.length) {
    wrap(
      '渡劫台 · 尚未圆满',
      `<p class="panel-text">仍有 ${pending.length} 处因果未了：${pending
        .map((k) => NODES.find((n) => n.id === k).name)
        .join('、')}</p>`
    );
    return;
  }
  const p = wrap(
    '渡劫台 · 结算',
    `<p class="panel-text">灵根：<b>${state.spirit ? state.spirit.root : '未测'}</b><br/>
     本命法器：<b>${state.spirit ? state.spirit.artifact : '未得'}</b><br/>
     所择之剑：<b>${state.sword ? (SWORDS.find((s) => s.id === state.sword) || {}).name || '未知' : '未择'}</b></p>
     <div class="tb-rank">${rankOf(state.merit)}</div>
     <div class="tb-merit">功德 ${state.merit}</div>`,
    true
  );
  const b = document.createElement('button');
  b.className = 'btn ghost';
  b.textContent = '重入轮回';
  b.addEventListener('click', () => {
    localStorage.removeItem(SAVE_KEY);
    location.reload();
  });
  p.appendChild(b);
}

function toast(text) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = text;
  document.body.appendChild(el);
  setTimeout(() => el.classList.add('show'), 10);
  setTimeout(() => {
    el.classList.remove('show');
    setTimeout(() => el.remove(), 400);
  }, 1400);
}

function closePanel() {
  panelRoot.classList.remove('open');
  panelRoot.innerHTML = '';
}

/* ------------------------------ 循环 ------------------------------ */
let nearId = null;
let frames = 0;

// 调试用：?pose=x,y,z,yaw,pitch 直接摆机位（用于在 3DGS 世界里找合适的出生点）
const POSE = (qs.get('pose') || '')
  .split(',')
  .map((v) => parseFloat(v))
  .filter((v) => Number.isFinite(v));
if (POSE.length >= 3) {
  player.position.set(POSE[0], POSE[1], POSE[2]);
  if (POSE.length >= 4) yaw = (POSE[3] * Math.PI) / 180;
  if (POSE.length >= 5) pitch = (POSE[4] * Math.PI) / 180;
  window.__fixedPose = true;
}

function log(msg) {
  hintEl.textContent = msg;
  // eslint-disable-next-line no-console
  console.log('[walk]', msg);
}

async function boot(hd = QUALITY) {
  log(hd ? '加载 ply（高清）…' : '加载 spz（轻量）…');
  const t0 = performance.now();
  let data;
  let splat;
  try {
    data = await SplatLoader.parseSplatData(
      hd ? SplatLoader.SplatFileType.PLY : SplatLoader.SplatFileType.SPZ,
      splatUrl(hd),
      SplatLoader.SplatPackType.Compressed
    );
    splat = await SplatUtils.createSplat(data);
  } catch (err) {
    if (hd) {
      log('高清点云失败，自动重试轻量 spz…');
      return boot(false);
    }
    throw err;
  }
  splat.autoFreeResourceOnGpuPacked = true;
  viewer.setCamera(camera);
  scene.add(splat);
  window.__walk = {
    viewer, camera, scene, player, splat, NODES,
    collision: COLLISION_PROXY,
    quality: hd ? 'hd' : 'fast',
  };
  // 截图/调试用：摆好角色位置与朝向，然后手动渲染一帧
  window.__place = (x, y, yw, pt) => {
    player.position.set(x, y, 0);
    if (Number.isFinite(yw)) yaw = yw;
    if (Number.isFinite(pt)) pitch = pt;
    updateCamera();
    if (mixer) mixer.update(0.016);
    viewer.render();
    return 'placed';
  };
  window.__open = (id) => openPanel(id);
  window.__renderOnce = () => {
    updateCamera();
    viewer.render();
    return 'rendered';
  };
  log(`世界就绪 ${(performance.now() - t0).toFixed(0)} ms · WASD 走动 · 拖动转视角`);
  // 3DGS 场景本身没有灯，Mesh 角色需要补光
  scene.add(new AmbientLight(0xffffff, 0.85));
  const key = new DirectionalLight(0xfff2d8, 1.1);
  key.position.set(4, -6, 9);
  scene.add(key);

  // 御剑的剑：一把发光的长剑（用 BufferGeometry 手搓一个扁平面）
  {
    const plane = (w, h) => {
      const g = new BufferGeometry();
      g.setAttribute(
        'position',
        new BufferAttribute(new Float32Array([-w / 2, -h / 2, 0, w / 2, -h / 2, 0, w / 2, h / 2, 0, -w / 2, h / 2, 0]), 3)
      );
      g.setIndex([0, 1, 2, 0, 2, 3]);
      return g;
    };
    const g = new Mesh(
      plane(0.16, 2.6),
      new MeshBasicMaterial({ color: 0x9fe8ff, transparent: true, opacity: 0.95 })
    );
    const glow = new Mesh(
      plane(0.4, 3.0),
      new MeshBasicMaterial({ color: 0x59c8ff, transparent: true, opacity: 0.3 })
    );
    swordRide = new Object3D();
    swordRide.add(g);
    swordRide.add(glow);
    swordRide.position.set(0, 0, -0.36);
    swordRide.visible = false;
    player.add(swordRide);
  }
  await loadHero();
  // 换过世界的场景（?world=xxx）里，旧的节点坐标没意义，默认不摆物件
  const wantProps = qs.get('props') === '1' || (!qs.get('world') && qs.get('props') !== '0');
  if (wantProps && !ORBIT) await loadProps();
  // 单循环：自己用 rAF 驱动，tick 里只调一次 viewer.render()
  viewer.requestRenderHandler = null;
  requestAnimationFrame(tick);
}

let orbitA = 0;
function updateCamera() {
  if (window.__freecam) return;
  if (ORBIT) {
    // 环绕模式：绕场景中心缓慢转圈，可拖拽手动转，不做第一人称走动（不晕）
    const cx = 0;
    const cy = 8.5;
    const cz = 1.35;
    const R = 7.2;
    const a = orbitA + yaw;
    camera.position.set(cx + Math.sin(a) * R, cy - Math.cos(a) * R, cz + Math.sin(pitch) * 3.2);
    camera.lookAt(new Vector3(cx, cy, cz + 0.6));
    return;
  }
  if (FIRST_PERSON) {
    // 第一人称：眼睛在角色头上，朝 yaw/pitch 方向看
    const eyeZ = player.position.z + 1.62;
    camera.position.set(player.position.x, player.position.y, eyeZ);
    const cp = Math.cos(pitch);
    const tx = player.position.x + Math.sin(yaw) * cp * 10;
    const ty = player.position.y + Math.cos(yaw) * cp * 10;
    const tz = eyeZ + Math.sin(pitch) * 10;
    camera.lookAt(new Vector3(tx, ty, tz));
    return;
  }
  const dist = 6.4;
  const cx = player.position.x - Math.sin(yaw) * Math.cos(pitch) * dist;
  const cy = player.position.y - Math.cos(yaw) * Math.cos(pitch) * dist;
  const cz = player.position.z + 1.6 + Math.sin(pitch) * dist;
  camera.position.set(cx, cy, cz);
  camera.lookAt(new Vector3(player.position.x, player.position.y, player.position.z + 1.1));
}

let prev = performance.now();
function tick(now) {
  // 无头截图时暂停画面推进，避免 CDP 截图一直等不到稳定帧
  if (window.__pauseRender) {
    setTimeout(() => requestAnimationFrame(tick), 250);
    return;
  }
  const dt = Math.min((now - prev) / 1000, 0.1);
  prev = now;
  if (ORBIT) orbitA += dt * 0.1;

  const f = { x: Math.sin(yaw), y: Math.cos(yaw) };
  const r = { x: f.y, y: -f.x };
  let mx = 0;
  let my = 0;
  if (keys.w) {
    mx += f.x;
    my += f.y;
  }
  if (keys.s) {
    mx -= f.x;
    my -= f.y;
  }
  if (keys.d) {
    mx += r.x;
    my += r.y;
  }
  if (keys.a) {
    mx -= r.x;
    my -= r.y;
  }
  moving = mx !== 0 || my !== 0;
  if (moving) {
    const len = Math.hypot(mx, my) || 1;
    mx /= len;
    my /= len;
    const speed = (keys.shift ? 5.2 : 2.9) * (flying ? 2.1 : 1);
    const px = player.position.x + mx * speed * dt;
    const py = player.position.y + my * speed * dt;
    const [qx, qy] = COLLISION_PROXY.clamp(px, py);
    player.position.x = qx;
    player.position.y = qy;
    if (heroPivot) heroPivot.rotation.z = Math.atan2(mx, my) + Math.PI;
  }

  // 御剑：抬升 1.2 米，剑在脚下显现
  flyH += ((flying ? 1.2 : 0) - flyH) * Math.min(1, dt * 4);
  player.position.z = flyH;
  if (swordRide) {
    swordRide.visible = !FIRST_PERSON && flyH > 0.06;
    swordRide.position.set(0, 0, -0.36);
  }

  if (mixer) {
    const t = moving ? 1 : 0;
    if (actWalk && actIdle && actWalk !== actIdle) {
      actWalk.weight += (t - actWalk.weight) * Math.min(1, dt * 6);
      actIdle.weight = 1 - actWalk.weight;
    }
    mixer.update(dt);
  }

  // 相机：角色背后
  updateCamera();

  // 靠近节点
  let best = null;
  let bestD = 1e9;
  NODES.forEach((n) => {
    const d = Math.hypot(player.position.x - n.pos[0], player.position.y - n.pos[1]);
    if (d < bestD) {
      bestD = d;
      best = n;
    }
  });
  nearId = best && bestD < 3.6 ? best.id : null;
  if (nearId) {
    promptEl.textContent = `按 E 进入 · ${best.name}`;
    promptEl.classList.add('show');
  } else {
    promptEl.classList.remove('show');
  }

  viewer.render();
  frames += 1;
  if (!window.__walkReady) { window.__walkReady = true; hintEl.textContent = FIRST_PERSON ? 'WASD 走动 · 拖动转视角 · F 御剑 · 靠近按 E' : 'WASD 走动 · 拖动转视角 · F 御剑 · 靠近按 E'; }
  const slowEl = document.getElementById('slow');
  if (slowEl) slowEl.classList.add('hide');
  // 由 requestRenderHandler 负责下一帧，避免与引擎内部 ticker 重复
  if (!viewer.requestRenderHandler) requestAnimationFrame(tick);
}

// 无人值守自测：?test=gate|alchemy|sword|realm|tribulation|fly|walk
const TEST = qs.get('test');
if (TEST) {
  const t = NODES.find((n) => n.id === TEST);
  if (t) {
    player.position.set(t.pos[0], t.pos[1], 0);
    setTimeout(() => openPanel(t.id), 1600);
  }
  if (TEST === 'fly') flying = true;
  if (TEST === 'walk') {
    keys.w = true;
    setTimeout(() => {
      keys.w = false;
    }, 9000);
  }
}

boot().catch((err) => {
  const msg = err && err.message ? err.message : String(err);
  log('失败：' + msg + '，可改用静态全景');
  window.__walkError = String(err);
  window.__walkFallback = 'panorama';
  const fb = document.getElementById('fallback');
  if (fb) {
    fb.textContent = '3DGS 加载失败：' + msg + ' · ';
    const a = document.createElement('a');
    a.href = './panorama.html';
    a.textContent = '打开静态全景版';
    fb.appendChild(a);
    fb.style.display = 'block';
  }
  // eslint-disable-next-line no-console
  console.error(err);
});
