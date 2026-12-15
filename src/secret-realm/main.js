/* 灵墟 · 后山秘境
 * ------------------------------------------------------------
 * 一个引擎，四张箱庭：雾林外径 → 药谷 → 剑冢崖 → 雷泽。
 * 玩家、气血、灵力、背包、剑意和灵龛存档在同一条线上，
 * 换图只是换一片山地，不是换一个游戏。
 */
import * as THREE from 'three';
import { ensureSerifFont } from '../fonts.js';
ensureSerifFont();
import {
  scene, camera, renderer, composer, bloom, bokeh, grade, world, camFill,
  beginWorld, endWorld, setEnvironment, setAmbienceMuted, startAmbience, ambience,
  loadGLTF, setShrineLit, clamp, smoothstep, rand, sunFollow, dustTex,
  quality, applyTier, sampleQuality, QUERY, sfx, applyEnvIntensity, addMetalTestBall,
  getMissingAssets, getAudioState, startBossMusic, setBossPhase, stopBossMusic, batchLODProps,
  updateShaftDepth,
} from './core.js';
import { addItem, addIntent, meta as mainMeta } from './bridge.js';
import { queueOuterReward } from '../reward/index.js';
import wuling from './maps/wuling.js';
import yaogu from './maps/yaogu.js';
import jianzhong from './maps/jianzhong.js';
import leize from './maps/leize.js';

const MAPS = { wuling, yaogu, jianzhong, leize };
const MAP_ORDER = ['wuling', 'yaogu', 'jianzhong', 'leize'];

/* ------------------------------ DOM ------------------------------ */

const $ = (s) => document.querySelector(s);
const stage = $('#stage');
const fadeEl = $('#fade');
const fadeText = $('#fade-text');
const titleCard = $('#map-title');
const titleKicker = $('#mt-kicker');
const titleName = $('#mt-name');
const titleSub = $('#mt-sub');
const hudMap = $('#hud-map');
const hudSub = $('#hud-sub');
const stateEl = $('#state');
const regionEl = $('#region');
const objectiveEl = $('#objective');
const objectiveText = $('#objective-text');
const objectiveDist = $('#objective-dist');
const shrineStats = $('#shrine-stats');
const minimap = $('#minimap');
const mapCtx = minimap ? minimap.getContext('2d') : null;
const hpFill = $('#hp-fill');
const hpText = $('#hp-text');
const qiFill = $('#qi-fill');
const qiText = $('#qi-text');
const intentN = $('#intent-n');
const vitalsEl = $('#vitals');
const comboEl = $('#combo');
const skillFill = $('#skill-fill');
const skillBar = skillFill ? skillFill.parentElement : null;
const skillState = $('#skill-state');
const dashFill = $('#dash-fill');
const dashBar = dashFill ? dashFill.parentElement : null;
const dashState = $('#dash-state');
const miasmaTag = $('#miasma-tag');
const bossBar = $('#boss-bar');
const bossName = $('#boss-name');
const bossFill = $('#boss-fill');
const promptEl = $('#prompt');
const shrineEl = $('#shrine');
const shrineName = $('#shrine-name');
const shrineDesc = $('#shrine-desc');
const travelList = $('#travel-list');
const toastEl = $('#toast');
const loadingEl = $('#loading');
const loadBar = $('#load-bar');
const loadLabel = $('#load-label');
const poisonEl = $('#poison');
const errEl = $('#err');
const hurtFlash = $('#hit-flash');
const resultEl = $('#result');
const rsKicker = $('#rs-kicker');
const rsTitle = $('#rs-title');
const rsSub = $('#rs-sub');
const rsKills = $('#rs-kills');
const rsHerbs = $('#rs-herbs');
const rsIntent = $('#rs-intent');
const rsShrines = $('#rs-shrines');
const rsTime = $('#rs-time');
const rsRank = $('#rs-rank');

window.addEventListener('error', (e) => {
  if (!errEl) return;
  errEl.style.display = 'block';
  errEl.textContent += String(e.message || e) + '\n';
});

const EMBEDDED = (() => {
  try { return window.parent !== window && QUERY.get('from') === 'backhill'; } catch { return false; }
})();

/* ------------------------------ 存档 ------------------------------ */

import { REALM_SAVE_KEY as SAVE_KEY, SETTINGS_KEY } from '../save-keys.js';
import { saveAudioSettings } from '../audio-bus.js';
const LEGACY_KEY = 'lingxu.secret-realm.v1';

function blankSave() {
  return {
    v: 2,
    map: 'wuling',
    at: null,
    hp: null,
    qi: null,
    lit: {},
    killed: {},
    flags: {},
    shrineNames: {},
    stats: { kills: 0, herbs: 0, deaths: 0, runs: 0, intent: 0 },
  };
}
function normalizeSave(raw) {
  const base = blankSave();
  if (!raw || typeof raw !== 'object') return base;
  return {
    ...base,
    ...raw,
    lit: raw.lit && typeof raw.lit === 'object' ? raw.lit : {},
    killed: raw.killed && typeof raw.killed === 'object' ? raw.killed : {},
    flags: raw.flags && typeof raw.flags === 'object' ? raw.flags : {},
    shrineNames: raw.shrineNames && typeof raw.shrineNames === 'object' ? raw.shrineNames : {},
    stats: { ...base.stats, ...(raw.stats || {}) },
  };
}
function loadSave() {
  try {
    const v2 = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
    if (v2) return normalizeSave(v2);
  } catch {}
  /* 旧版只有雾林一张图：把灯和击杀接过来，位置重开在入山龛。 */
  try {
    const v1 = JSON.parse(localStorage.getItem(LEGACY_KEY) || 'null');
    if (v1) {
      const s = blankSave();
      s.lit.wuling = Array.isArray(v1.lit) ? v1.lit : [];
      s.killed.wuling = Array.isArray(v1.killed) ? v1.killed.map(String) : [];
      s.at = { map: 'wuling', shrine: 'entry' };
      return s;
    }
  } catch {}
  return blankSave();
}

const saveData = loadSave();
let dirty = false;
/* 本图用时从入图算起，结算面板和灵龛统计共用。 */
let mapEnterAt = Date.now();
function saveNow() {
  saveData.map = currentMapId || saveData.map;
  saveData.hp = player.hp;
  saveData.qi = player.qi;
  saveData.at = {
    map: currentMapId,
    shrine: lastShrineId || 'entry',
    x: player.pos.x,
    z: player.pos.z,
  };
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(saveData)); } catch {}
  dirty = false;
}

const main = mainMeta();

/* ------------------------------ 玩家 ------------------------------ */

const player = {
  group: new THREE.Group(),
  model: null,
  pos: new THREE.Vector3(0, 0, 0),
  yaw: Math.PI,
  hp: 100,
  maxHp: 100,
  qi: 100,
  maxQi: 100,
  atk: 1,
  vy: 0,
  grounded: true,
  attackCd: 0,
  comboT: 0,
  attackT: 0,
  combo: 0,
  hurtT: 0,
  invulnT: 0,
  dashT: 0,
  dashCd: 0,
  skillCd: 0,
  skillCdMax: 1.8,
  evadeT: 0,
  denyT: 0,
  miasmaT: 0,
  miasmaTicks: 0,
  dashDir: new THREE.Vector3(0, 0, -1),
  stepT: 0,
};
const touchInput = { active: false, x: 0, y: 0, run: false };
const IS_TOUCH = (() => {
  if (QUERY.get('touch') === '1') return true;
  try { return window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window; } catch { return false; }
})();
player.maxHp = 100 + clamp((main.intent || 0) * 2, 0, 60);
player.maxQi = 100 + clamp((main.intent || 0), 0, 30);
player.hp = saveData.hp ? clamp(saveData.hp, 1, player.maxHp) : player.maxHp;
player.qi = saveData.qi ? clamp(saveData.qi, 0, player.maxQi) : player.maxQi;
player.atk = 1 + ((main.intent || 0) >= 20 ? 1 : 0);

const keys = Object.create(null);
const pointer = { down: false, x: 0, y: 0 };
const cam = { yaw: 0, pitch: .14, dist: 6.5, target: new THREE.Vector3(), pos: new THREE.Vector3(0, 4, 34), shake: 0 };

let ready = false;
let currentMapId = '';
let currentMap = null;
let switching = false;
let lastShrineId = 'entry';
let nearest = null;
let shrineOpen = false;
let activeShrine = null;
let hitStop = 0;
let dying = false;
let rewardQueued = false;
const effects = [];

/* 常驻战斗光：斩击/剑气不再每次新建 PointLight。
   增删光源会触发全场材质重编译，卡顿不说，低配还会把渲染进程顶掉。 */
const slashLight = new THREE.PointLight(0xffc57c, 0, 10, 2);
slashLight.position.set(0, -999, 0);
world.group.add(slashLight);
const qiLight = new THREE.PointLight(0x9fd8ff, 0, 14, 2);
qiLight.position.set(0, -999, 0);
world.group.add(qiLight);

function makeContactShadow() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 2, 64, 64, 62);
  gr.addColorStop(0, 'rgba(0,0,0,.75)');
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(
    new THREE.CircleGeometry(.62, 32),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: .42, depthWrite: false })
  );
}

function setupPlayer(hero) {
  if (hero?.scene) {
    const holder = new THREE.Group();
    /* 蒙皮网格直接使用原场景：clone 会丢骨骼绑定 */
    const inner = hero.scene;
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    let heroMesh = null;
    inner.traverse((o) => {
      if (!o.isMesh) return;
      if (o.isSkinnedMesh) heroMesh = o;
      o.castShadow = true;
      o.receiveShadow = false;
      o.frustumCulled = false;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      mats.forEach((m) => {
        if (!m) return;
        m.side = THREE.DoubleSide;
        if (m.color) m.color.multiplyScalar(1.12);
        /* 各向异性过滤：斜视角下贴图不再糊成一团 */
        ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap'].forEach((key) => {
          if (m[key]) { m[key].anisotropy = maxAniso; m[key].needsUpdate = true; }
        });
        /* 布料法线加强一点，袖子/衣摆的褶皱更清晰 */
        if (m.normalScale) m.normalScale.set(1.25, 1.25);
      });
    });
    /* 黑手套（美术方案）：手部细节不够，直接把袖子以内的手顶点压成近黑，
     * 远看是皮手套，不用重做手指。顶点色只加在这张蒙皮网格上。 */
    if (heroMesh?.geometry?.attributes.skinIndex && heroMesh.geometry.attributes.skinWeight) {
      const geo = heroMesh.geometry;
      const jA = geo.attributes.skinIndex;
      const wA = geo.attributes.skinWeight;
      const handIdx = new Set();
      heroMesh.skeleton.bones.forEach((b, i) => {
        if (/Hand|Thumb|Index|Middle|Ring|Pinky/.test(b.name)) handIdx.add(i);
      });
      const n = geo.attributes.position.count;
      const colors = new Float32Array(n * 3).fill(1);
      let dyed = 0;
      for (let i = 0; i < n; i++) {
        let hw = 0;
        for (let k = 0; k < 4; k++) {
          if (handIdx.has(jA.getComponent(i, k))) hw += wA.getComponent(i, k);
        }
        if (hw > .3) {
          colors[i * 3] = .045;
          colors[i * 3 + 1] = .05;
          colors[i * 3 + 2] = .06;
          dyed++;
        }
      }
      if (dyed) {
        geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        const mats = Array.isArray(heroMesh.material) ? heroMesh.material : [heroMesh.material];
        mats.forEach((m) => { if (m) { m.vertexColors = true; m.needsUpdate = true; } });
      }
    }

    const box = new THREE.Box3().setFromObject(inner);
    const size = box.getSize(new THREE.Vector3());
    const k = 1.78 / Math.max(.001, size.y);
    inner.scale.setScalar(k);
    inner.updateMatrixWorld(true);
    const box2 = new THREE.Box3().setFromObject(inner);
    inner.position.y -= box2.min.y;
    holder.add(inner);
    player.model = holder;
    player.group.add(holder);

    /* 待机手臂姿态：这套模型袖子很长，若完全照播放待机动作，手会缩进袖子。
       待机时让手臂回到绑定姿态并略向内收，保证手/手套露在袖口外。 */
    inner.updateMatrixWorld(true);
    const armRootQ = new THREE.Quaternion();
    inner.getWorldQuaternion(armRootQ);
    const armNames = ['LeftArm', 'RightArm', 'LeftForeArm', 'RightForeArm', 'LeftHand', 'RightHand',
      'LeftHandThumb1', 'LeftHandIndex1', 'LeftHandMiddle1', 'LeftHandRing1', 'LeftHandPinky1',
      'RightHandThumb1', 'RightHandIndex1', 'RightHandMiddle1', 'RightHandRing1', 'RightHandPinky1'];
    const armTargets = [];
    for (const n of armNames) {
      const bone = inner.getObjectByName('mixamorig' + n);
      if (!bone) continue;
      const rest = bone.quaternion.clone();
      let target = rest.clone();
      if (n === 'LeftArm' || n === 'RightArm') {
        const wq = new THREE.Quaternion();
        bone.getWorldQuaternion(wq);
        const rel = armRootQ.clone().invert().multiply(wq);
        const axis = new THREE.Vector3(0, 0, 1).applyQuaternion(rel.invert()).normalize();
        const ang = n === 'LeftArm' ? -0.7 : 0.7;
        target = new THREE.Quaternion().setFromAxisAngle(axis, ang).multiply(rest);
      }
      armTargets.push({ bone, target });
    }
    if (armTargets.length) {
      player.armTargets = armTargets;
      player.armMix = 1;
    }

    /* 骨骼动画：时长最长的是待机，最短的是行走 */
    const clips = (hero.animations || []).slice().sort((a, b) => b.duration - a.duration);
    if (clips.length) {
      const mixer = new THREE.AnimationMixer(inner);
      player.mixer = mixer;
      player.idleAction = mixer.clipAction(clips[0]);
      player.walkAction = clips[1] ? mixer.clipAction(clips[1]) : null;
      player.idleAction.play();
      player.animAction = player.idleAction;
    }
    /* 是否带离线布料烘焙的裙摆轨道 */
    player.skirtBaked = (hero.animations || []).some((c) => c.tracks.some((tr) => /Skirt/.test(tr.name)));

    /* 裙摆骨：上/中/下三层，记录静止姿态与局部旋转轴 */
    inner.updateMatrixWorld(true);
    const rootQ = new THREE.Quaternion();
    inner.getWorldQuaternion(rootQ).invert();
    const skirt = [];
    inner.traverse((o) => {
      if (!o.isBone) return;
      const m = /^Skirt(Low|Tip)?_(\d+)$/.exec(o.name);
      if (!m) return;
      const wq = new THREE.Quaternion();
      o.getWorldQuaternion(wq);
      const invRel = rootQ.clone().multiply(wq).invert();
      skirt.push({
        bone: o,
        rest: o.quaternion.clone(),
        axPitch: new THREE.Vector3(1, 0, 0).applyQuaternion(invRel).normalize(),
        axRoll: new THREE.Vector3(0, 0, 1).applyQuaternion(invRel).normalize(),
        k: +m[2],
        layer: m[1] === 'Tip' ? 2 : m[1] === 'Low' ? 1 : 0,
      });
    });
    if (skirt.length) {
      player.skirt = skirt;
      player.skirtState = {
        pitch: 0, pv: 0,
        lowPitch: 0, lowV: 0,
        tipPitch: 0, tipV: 0,
        roll: 0, rv: 0,
        lowRoll: 0, lowRollV: 0,
        tipRoll: 0, tipRollV: 0,
        yaw: player.yaw,
      };

      /* 顶点风场：只作用于裙摆骨覆盖的顶点，叠加细密波纹让布料更"活" */
      if (heroMesh) {
        const geo = heroMesh.geometry;
        const jAttr = geo.attributes.skinIndex;
        const wAttr = geo.attributes.skinWeight;
        if (jAttr && wAttr) {
          const boneIdx = new Map();
          heroMesh.skeleton.bones.forEach((b, i) => boneIdx.set(b.uuid, i));
          const skirtBones = new Set(skirt.map((s) => boneIdx.get(s.bone.uuid)));
          const nVert = geo.attributes.position.count;
          const cloth = new Float32Array(nVert);
          for (let i = 0; i < nVert; i++) {
            let w = 0;
            for (let k = 0; k < 4; k++) {
              if (skirtBones.has(jAttr.getComponent(i, k))) w += wAttr.getComponent(i, k);
            }
            cloth[i] = Math.min(1, w);
          }
          geo.setAttribute('aSkirt', new THREE.BufferAttribute(cloth, 1));
          const uTime = { value: 0 };
          const uWind = { value: 1.0 };
          player.cloth = { uTime, uWind };
          const patch = (m) => {
            m.onBeforeCompile = (shader) => {
              shader.uniforms.uTime = uTime;
              shader.uniforms.uWind = uWind;
              shader.vertexShader = shader.vertexShader
                .replace('#include <common>', '#include <common>\nattribute float aSkirt;\nuniform float uTime;\nuniform float uWind;')
                .replace('#include <begin_vertex>', `#include <begin_vertex>
                float clothW = aSkirt * uWind * (0.78 + 0.22 * sin(uTime * .55 + position.y * 3.0));
                if (clothW > 0.0001) {
                  float w1 = sin(uTime * 2.4 + position.y * 8.5 + position.z * 5.0);
                  float w2 = sin(uTime * 1.35 - position.y * 4.0 + position.x * 6.0);
                  float w3 = sin(uTime * 3.2 + position.x * 9.0 + position.y * 12.0);
                  transformed.x += (w1 * .019 + w2 * .013) * clothW;
                  transformed.z += (w2 * .015 + w3 * .008) * clothW;
                  transformed.y += w3 * .006 * clothW;
                }`);
            };
            m.customProgramCacheKey = () => 'clothFlutter';
            m.needsUpdate = true;
          };
          const mats = Array.isArray(heroMesh.material) ? heroMesh.material : [heroMesh.material];
          mats.forEach((m) => m && patch(m));
        }
      }

      /* Blender 布料形态键：按速度与转向驱动顶点级褶皱 */
      if (heroMesh && heroMesh.morphTargetDictionary) {
        const d = heroMesh.morphTargetDictionary;
        if (d.cloth_back !== undefined) {
          player.clothMorph = {
            mesh: heroMesh,
            back: d.cloth_back, front: d.cloth_front,
            left: d.cloth_left, right: d.cloth_right,
            cur: { back: 0, front: 0, left: 0, right: 0 },
            yaw: player.yaw,
          };
        }
      }
    }
  }
  const shadow = makeContactShadow();
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = .018;
  player.group.add(shadow);

  const rim = new THREE.PointLight(0xbfd8ff, 9, 8, 2);
  rim.position.set(-1.8, 2.8, 1.5);
  player.group.add(rim);
  const warm = new THREE.PointLight(0xffd7a4, 4.5, 6, 2);
  warm.position.set(1.5, 1.6, -1.2);
  player.group.add(warm);
  /* 贴着角色的冷色补光：夜里近景不能只剩一团黑剪影。 */
  const skyFill = new THREE.PointLight(0x9fb8d0, 16, 18, 2);
  skyFill.position.set(0, 3.4, 2.0);
  player.group.add(skyFill);
  scene.add(player.group);
}

/* ------------------------------ 地图切换 ------------------------------ */

function wait(ms) { return new Promise((r) => setTimeout(r, ms)); }

/* 兜底：扫描模型里如果还有漏网的地面/背景巨板，按世界包围盒清掉。
 * 不碰 InstancedMesh（实例本身很小，大的是共享几何）。 */
function purgeGiantMeshes() {
  const box = new THREE.Box3();
  const size = new THREE.Vector3();
  const rm = [];
  world.group.updateMatrixWorld(true);
  world.group.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh) return;
    if (o.name === 'terrain') return;
    box.setFromObject(o);
    box.getSize(size);
    if (Math.max(size.x, size.y, size.z) > 1500) { rm.push(o); return; }
    /* 扫描件夹带的“地皮板”：几十米见方、只有几米厚、几十万面。
       在最终世界尺寸上再筛一次，不管它是从哪条路径加进来的。 */
    const foot = Math.min(size.x, size.z);
    const tri = o.geometry.index
      ? o.geometry.index.count / 3
      : (o.geometry.attributes.position?.count || 0) / 3;
    if (foot > 26 && size.y < foot * .12 && tri > 80000) rm.push(o);
  });
  rm.forEach((o) => { if (o.parent) o.parent.remove(o); });
}

async function fade(on, text = '') {
  if (!fadeEl) return;
  if (text && fadeText) fadeText.textContent = text;
  fadeEl.classList.toggle('on', on);
  await wait(on ? 420 : 260);
}

function applyMapSave(mapId) {
  const lit = saveData.lit[mapId] || [];
  world.shrines.forEach((s) => {
    setShrineLit(s, lit.includes(s.id));
    if (s.lit) saveData.shrineNames[`${mapId}:${s.id}`] = s.name;
  });
  const killed = saveData.killed[mapId] || [];
  killed.forEach((id) => {
    const e = world.enemies.find((x) => x.id === id);
    if (e) { e.alive = false; e.group.visible = false; }
  });
  const herbs = saveData.flags[mapId]?.herbs || {};
  world.interactables.forEach((it) => {
    if (it.kind !== 'herb') return;
    if (herbs[it.herb.id]) {
      it.hidden = true;
      if (it.obj) it.obj.visible = false;
    }
  });
  const shortcuts = saveData.flags[mapId]?.shortcuts || {};
  world.interactables.forEach((it) => {
    if (it.kind === 'shortcut' && shortcuts[it.shortcut.id]) it.label = it.label.replace('放下', '已放下');
  });
  const gates = saveData.flags[mapId]?.gates || {};
  world.interactables.forEach((it) => {
    if (it.gateId && gates[it.gateId]) {
      it.open = true;
      it.onOpen?.(true);
    }
  });
  /* 机关（如雷泽雷枢）开过后要把摆件状态也复原，否则门开着、机关还黑着。 */
  const mechs = saveData.flags[mapId]?.mechanisms || {};
  world.interactables.forEach((it) => {
    if (it.kind === 'mechanism' && it.mechanism?.id && mechs[it.mechanism.id]) {
      it.used = true;
      it.onUse?.(true);
    }
  });
}

async function enterMap(id, { shrine = null, initial = false } = {}) {
  if (switching) return;
  const mod = MAPS[id];
  if (!mod) return;
  switching = true;
  shrineOpen = false;
  activeShrine = null;
  if (shrineEl) shrineEl.classList.remove('show');
  setPrompt('');

  if (!initial) await fade(true, '正在入山');

  endWorld();
  effects.length = 0;
  currentMapId = id;
  currentMap = mod;
  setEnvironment(mod.env);
  beginWorld(id);
  world.groundHeight = mod.groundHeight;
  world.bounds = mod.bounds;
  world.map = mod;
  if (poisonEl) poisonEl.style.opacity = '0';

  try {
    await mod.build();
  } catch (e) {
    console.error('[realm] map build failed', id, e);
    if (errEl) { errEl.style.display = 'block'; errEl.textContent = String(e.stack || e); }
  }
  purgeGiantMeshes();
  /* S-4：同模板 LOD 与贴花合批，压 draw call 增量。 */
  batchLODProps(world.group);
  /* 材质是 build 时才建的，环境贴图强度要在这之后逐材质刷一遍。 */
  applyEnvIntensity();
  applyMapSave(id);
  const missing = getMissingAssets();
  if (missing.length) {
    console.warn(`[realm] 缺失 GLB ${missing.length} 个，已用统一占位物：\n  ` + missing.join('\n  '));
  }

  /* 落点：优先指定灵龛 / 灵龛 id，其次出生点 */
  let sx;
  let sz;
  let yaw = Math.PI;
  let spawnShrine = null;
  if (shrine) {
    spawnShrine = world.shrines.find((s) => s.id === shrine);
    if (spawnShrine) { sx = spawnShrine.x + 1.6; sz = spawnShrine.z + 2.0; }
  }
  if (sx === undefined) {
    const sp = mod.spawns?.entry || { x: 0, z: 0 };
    sx = sp.x;
    sz = sp.z;
    yaw = sp.yaw ?? Math.PI;
  }
  player.pos.set(sx, mod.groundHeight(sx, sz), sz);
  player.yaw = yaw;
  player.vy = 0;
  player.grounded = true;
  player.hurtT = 0;
  player.dashT = 0;
  player.group.position.copy(player.pos);
  player.group.rotation.y = player.yaw;
  cam.yaw = yaw + Math.PI;
  cam.pitch = .16;
  cam.pos.set(
    player.pos.x + Math.sin(cam.yaw) * 7,
    player.pos.y + 3.2,
    player.pos.z + Math.cos(cam.yaw) * 7
  );
  cam.target.set(player.pos.x, player.pos.y + 1.38, player.pos.z);

  lastShrineId = spawnShrine?.id || (saveData.at?.map === id ? saveData.at?.shrine : null) || 'entry';
  updateHudMap();
  updateStateUI();
  updateVitals();
  updateIntent();
  mapEnterAt = Date.now();
  if (resultEl) resultEl.classList.remove('show');
  rendererCompile();
  saveNow();

  if (!initial) {
    await fade(false);
    showMapTitle();
    startAmbience(id);
  }
  switching = false;
}

let compileTimer = 0;
function rendererCompile() {
  clearTimeout(compileTimer);
  compileTimer = setTimeout(() => {
    try { composer.renderer.compile(scene, camera); } catch {}
  }, 30);
}

function showMapTitle() {
  if (!titleCard || !currentMap) return;
  titleKicker.textContent = currentMap.en || 'SECRET REALM';
  titleName.textContent = currentMap.name;
  titleSub.textContent = currentMap.sub || '';
  titleCard.classList.remove('show');
  void titleCard.offsetWidth;
  titleCard.classList.add('show');
  clearTimeout(titleCard._timer);
  titleCard._timer = setTimeout(() => titleCard.classList.remove('show'), 3200);
}

function updateHudMap() {
  if (!currentMap) return;
  if (hudMap) hudMap.textContent = currentMap.name;
  if (hudSub) hudSub.textContent = currentMap.en || '';
  if (document.title) document.title = `灵墟 · ${currentMap.name.replace(/\s/g, '')}`;
}

/* ------------------------------ 战斗 ------------------------------ */

function spawnSlash(combo = 1) {
  const heavy = combo >= 3;
  const geo = new THREE.TorusGeometry(heavy ? 1.35 : 1.05, heavy ? .045 : .025, 8, 64, Math.PI * (heavy ? 1.75 : 1.35));
  const mat = new THREE.MeshBasicMaterial({
    color: heavy ? 0xffb35c : 0xffd99a, transparent: true, opacity: .95,
    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
  });
  const m = new THREE.Mesh(geo, mat);
  const dir = new THREE.Vector3(Math.sin(player.yaw), 0, Math.cos(player.yaw));
  m.position.set(player.pos.x + dir.x * 1.1, player.pos.y + 1.22, player.pos.z + dir.z * 1.1);
  m.rotation.set(Math.PI / 2, 0, -player.yaw + (heavy ? -.3 : .55));
  world.group.add(m);
  const light = slashLight;
  light.color.setHex(heavy ? 0xff9a48 : 0xffc57c);
  light.distance = heavy ? 10 : 7;
  light.intensity = heavy ? 26 : 16;
  light.position.copy(m.position);
  let t = 0;
  effects.push((dt) => {
    t += dt;
    m.scale.setScalar(1 + t * (heavy ? 2.4 : 3.2));
    m.material.opacity = Math.max(0, .95 - t * (heavy ? 3 : 4.2));
    light.intensity = Math.max(0, (heavy ? 26 : 16) - t * 110);
    if (t > (heavy ? .34 : .24)) {
      world.group.remove(m);
      m.geometry.dispose();
      m.material.dispose();
      return false;
    }
    return true;
  });
}

function spawnHitFx(pos, heavy = false) {
  const count = heavy ? 24 : 13;
  const geo = new THREE.BufferGeometry();
  const p = new Float32Array(count * 3);
  const vel = [];
  for (let i = 0; i < count; i++) {
    p[i * 3] = pos.x;
    p[i * 3 + 1] = pos.y;
    p[i * 3 + 2] = pos.z;
    const a = Math.random() * Math.PI * 2;
    const up = .4 + Math.random() * 1.6;
    const sp = (heavy ? 3.2 : 2.2) * (.5 + Math.random());
    vel.push(new THREE.Vector3(Math.cos(a) * sp, up, Math.sin(a) * sp));
  }
  geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const mat = new THREE.PointsMaterial({
    color: heavy ? 0xffa54a : 0xffe2a0, size: heavy ? .16 : .11,
    transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const pts = new THREE.Points(geo, mat);
  world.group.add(pts);
  let t = 0;
  effects.push((dt) => {
    t += dt;
    const arr = geo.attributes.position.array;
    for (let i = 0; i < count; i++) {
      vel[i].y -= 9 * dt;
      arr[i * 3] += vel[i].x * dt;
      arr[i * 3 + 1] += vel[i].y * dt;
      arr[i * 3 + 2] += vel[i].z * dt;
    }
    geo.attributes.position.needsUpdate = true;
    mat.opacity = Math.max(0, 1 - t * 3.6);
    if (t > .34) {
      world.group.remove(pts);
      geo.dispose();
      mat.dispose();
      return false;
    }
    return true;
  });
}

/* 骨卫格挡：蓝白火花 + 金属声 + 玩家被弹开；不是减伤数字。 */
function guardBlock(e) {
  const dx = player.pos.x - e.group.position.x;
  const dz = player.pos.z - e.group.position.z;
  const d = Math.hypot(dx, dz) || 1;
  const nx = dx / d;
  const nz = dz / d;
  const contact = e.group.position.clone();
  contact.x += nx * .6;
  contact.z += nz * .6;
  contact.y += e.height * .58;
  spawnGuardSparks(contact, false);
  e.guardBlocks++;
  e.guardLastSfx = 'parry';
  e.guardTurnLockT = .5;
  e.attackT = Math.max(e.attackT, .45);
  player.pos.x += nx * .95;
  player.pos.z += nz * .95;
  player.group.position.x = player.pos.x;
  player.group.position.z = player.pos.z;
  player.attackCd = Math.max(player.attackCd, .3);
  player.combo = 0;
  player.comboT = 0;
  if (e.guardBlockCd <= 0) {
    e.guardBlockCd = .16;
    sfx('parry', contact);
    cam.shake = Math.max(cam.shake, .2);
    flashScreen(.07);
  }
  if (!e.guardHinted) {
    e.guardHinted = true;
    toast('骨卫正面架住 · 绕后破防');
  }
}
function spawnGuardSparks(pos, broke = false) {
  const count = broke ? 26 : 16;
  const geo = new THREE.BufferGeometry();
  const p = new Float32Array(count * 3);
  const vel = [];
  for (let i = 0; i < count; i++) {
    p[i * 3] = pos.x;
    p[i * 3 + 1] = pos.y;
    p[i * 3 + 2] = pos.z;
    const a = Math.random() * Math.PI * 2;
    const up = broke ? .8 + Math.random() * 2.4 : .2 + Math.random() * 1.5;
    const sp = (broke ? 3.6 : 2.8) * (.5 + Math.random());
    vel.push(new THREE.Vector3(Math.cos(a) * sp, up, Math.sin(a) * sp));
  }
  geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const mat = new THREE.PointsMaterial({
    color: broke ? 0xffb060 : 0xcfe8ff, size: broke ? .2 : .13,
    transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const pts = new THREE.Points(geo, mat);
  world.group.add(pts);
  let t = 0;
  effects.push((dt) => {
    t += dt;
    const arr = geo.attributes.position.array;
    for (let i = 0; i < count; i++) {
      vel[i].y -= 11 * dt;
      arr[i * 3] += vel[i].x * dt;
      arr[i * 3 + 1] += vel[i].y * dt;
      arr[i * 3 + 2] += vel[i].z * dt;
    }
    geo.attributes.position.needsUpdate = true;
    mat.opacity = Math.max(0, 1 - t * (broke ? 2.4 : 3.4));
    if (t > (broke ? .5 : .36)) {
      world.group.remove(pts);
      geo.dispose();
      mat.dispose();
      return false;
    }
    return true;
  });
  if (!broke) return;
  const gy = world.groundHeight(pos.x, pos.z);
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(1.0, 1.3, 32),
    new THREE.MeshBasicMaterial({
      color: 0xffb060, transparent: true, opacity: .6,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(pos.x, gy + .06, pos.z);
  world.group.add(ring);
  let rt = 0;
  effects.push((dt) => {
    rt += dt;
    const k = Math.min(1, rt / .45);
    ring.scale.setScalar(1 + k * 2.2);
    ring.material.opacity = .6 * (1 - k);
    if (rt >= .45) {
      ring.visible = false;
      ring.parent?.remove(ring);
      ring.geometry.dispose();
      ring.material.dispose();
    }
  });
}

function floatDamage(pos, value, heavy = false) {
  camera.updateMatrixWorld();
  const v = pos.clone().project(camera);
  if (Math.abs(v.x) > 2.2 || Math.abs(v.y) > 2.2) return;
  if (v.z > 1.4) return;
  const el = document.createElement('div');
  el.className = 'dmg' + (heavy ? ' heavy' : '');
  el.textContent = String(value);
  el.style.left = ((v.x * .5 + .5) * innerWidth) + 'px';
  el.style.top = ((-v.y * .5 + .5) * innerHeight) + 'px';
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 800);
}

/* 世界坐标飘字：闪避/三连这类没有伤害数字的反馈用。 */
function floatLabel(pos, text, cls = '', ttl = 900, hold = false) {
  camera.updateMatrixWorld();
  const v = pos.clone().project(camera);
  if (Math.abs(v.x) > 2.2 || Math.abs(v.y) > 2.2) return;
  if (v.z > 1.4) return;
  const el = document.createElement('div');
  el.className = 'dmg ' + cls + (hold ? ' hold' : '');
  el.textContent = text;
  el.style.left = ((v.x * .5 + .5) * innerWidth) + 'px';
  el.style.top = ((-v.y * .5 + .5) * innerHeight) + 'px';
  document.body.appendChild(el);
  setTimeout(() => el.remove(), ttl);
}

function flashScreen(strength = .1) {
  if (!hurtFlash) return;
  hurtFlash.style.setProperty('--flash', String(strength));
  hurtFlash.classList.remove('on');
  void hurtFlash.offsetWidth;
  hurtFlash.classList.add('on');
}

function attack() {
  if (player.attackCd > 0 || shrineOpen || !ready) return;
  sfx('slash', player.group.position);
  player.combo = player.comboT > 0 ? (player.combo % 3) + 1 : 1;
  player.comboT = .72;
  player.attackT = .26;
  player.attackCd = player.combo >= 3 ? .52 : .34;
  cam.shake = Math.max(cam.shake, player.combo >= 3 ? .2 : .1);
  spawnSlash(player.combo);
  updateComboHud();
  const heavy = player.combo >= 3;
  let landed = false;
  let hitAt = null;
  let killed = false;
  for (const e of world.enemies) {
    if (!e.alive) continue;
    const d = Math.hypot(player.pos.x - e.group.position.x, player.pos.z - e.group.position.z);
    const reach = (e.boss ? 3.5 : e.elite ? 2.9 : 2.65) + (heavy ? .8 : 0);
    if (d < reach) {
      const gh = e.behavior === 'guard';
      const gfx = Math.sin(e.group.rotation.y);
      const gfz = Math.cos(e.group.rotation.y);
      const front = ((player.pos.x - e.group.position.x) * gfx
        + (player.pos.z - e.group.position.z) * gfz) / Math.max(.001, d);
      if (gh && e.guardBreakT <= 0 && e.staggerT <= 0 && front > .25) {
        guardBlock(e);
        landed = true;
        continue;
      }
      let dmg = player.atk * (heavy ? 2 : 1);
      const broken = gh && e.guardBreakT <= 0 && e.staggerT <= 0 && front <= .25;
      if (broken) {
        dmg = Math.max(1, Math.round(dmg * 1.5));
        e.guardBreakT = 1.5;
        e.guardBreaks++;
        e.guardLastSfx = 'guardBreak';
        e.windupT = 0;
        e.pending = null;
        if (e.telegraph) e.telegraph.visible = false;
        e.attackT = Math.max(e.attackT, 1.5);
        e.staggerT = 1.5;
        sfx('guardBreak', e.group.position);
        toast('绕后破防 · 骨卫失衡');
        cam.shake = Math.max(cam.shake, .34);
      }
      e.hp -= dmg;
      e.hitT = heavy ? .42 : .24;
      if (!broken) {
        if (gh && e.guardBreakT > 0) e.staggerT = Math.max(e.staggerT, heavy ? .5 : .22);
        else e.staggerT = heavy ? .5 : .22;
      }
      landed = true;
      if (!hitAt) hitAt = e.group.position.clone();
      cam.shake = Math.max(cam.shake, heavy ? .42 : e.boss ? .3 : .2);
      const dx = e.group.position.x - player.pos.x;
      const dz = e.group.position.z - player.pos.z;
      const inv = 1 / Math.max(.001, Math.hypot(dx, dz));
      const knock = e.boss ? (heavy ? .5 : .14) : heavy ? 1.15 : .6;
      e.group.position.x += dx * inv * knock;
      e.group.position.z += dz * inv * knock;
      const hp = e.group.position.clone();
      hp.y += e.height * .62;
      spawnHitFx(hp, heavy);
      if (broken) spawnGuardSparks(hp, true);
      floatDamage(hp, dmg, heavy || broken);
      if (e.hp <= 0) {
        killEnemy(e);
        killed = true;
      }
    }
  }
  if (landed) {
    hitStop = heavy ? .075 : .038;
    flashScreen(heavy ? .16 : .08);
    /* 击杀由 killEnemy 出声，非击杀命中在这里补一记。 */
    if (!killed && hitAt) sfx('hit', hitAt);
    if (heavy) {
      spawnHeavyRing();
      floatLabel(player.pos.clone().add(new THREE.Vector3(0, 2.0, 0)), '三 连 · 裂', 'heavy');
    }
  }
}

/* 剑气冷却/灵力不足：以前按了没反应，现在血条下方有冷却条、灵力不够会红闪。 */
function denySkill(msg) {
  if (player.denyT > 0) return;
  player.denyT = .6;
  if (vitalsEl) {
    vitalsEl.classList.remove('deny');
    void vitalsEl.offsetWidth;
    vitalsEl.classList.add('deny');
  }
  toast(msg);
  sfx('locked', player.group.position);
}

/* 剑气：耗灵力，打一圈。 */
function castQi() {
  if (shrineOpen || !ready) return;
  if (player.skillCd > 0) { denySkill('剑气未凝 · 稍候'); return; }
  if (player.qi < 30) { denySkill('灵力不足 · 剑气需 30 灵力'); return; }
  sfx('qi', player.group.position);
  player.qi -= 30;
  player.skillCd = player.skillCdMax = 1.8;
  player.denyT = 0;
  player.attackT = .3;
  cam.shake = Math.max(cam.shake, .34);
  const ringGeo = new THREE.RingGeometry(.6, 1.0, 64);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x9fd8ff, transparent: true, opacity: .9,
    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(player.pos.x, player.pos.y + .35, player.pos.z);
  world.group.add(ring);
  const light = qiLight;
  light.color.setHex(0x9fd8ff);
  light.distance = 14;
  light.intensity = 30;
  light.position.set(player.pos.x, player.pos.y + 1.2, player.pos.z);
  let t = 0;
  effects.push((dt) => {
    t += dt;
    ring.scale.setScalar(1 + t * 7);
    ringMat.opacity = Math.max(0, .9 - t * 2.4);
    light.intensity = Math.max(0, 30 - t * 70);
    if (t > .5) {
      world.group.remove(ring);
      ringGeo.dispose();
      ringMat.dispose();
      return false;
    }
    return true;
  });
  for (const e of world.enemies) {
    if (!e.alive) continue;
    const d = Math.hypot(player.pos.x - e.group.position.x, player.pos.z - e.group.position.z);
    if (d < 4.6) {
      const dmg = 2 * player.atk;
      e.hp -= dmg;
      e.hitT = .4;
      e.staggerT = .45;
      const hp = e.group.position.clone();
      hp.y += e.height * .6;
      spawnHitFx(hp, true);
      floatDamage(hp, dmg, true);
      if (e.hp <= 0) killEnemy(e);
    }
  }
  flashScreen(.14);
  updateVitals();
}

function dodge() {
  if (player.dashCd > 0 || player.dashT > 0 || shrineOpen || !ready) return;
  const ix = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0);
  const iz = (keys.KeyS ? 1 : 0) - (keys.KeyW ? 1 : 0);
  let dx;
  let dz;
  if (ix || iz) {
    const f = new THREE.Vector2(-Math.sin(cam.yaw), -Math.cos(cam.yaw));
    const r = new THREE.Vector2(Math.cos(cam.yaw), -Math.sin(cam.yaw));
    const dir = new THREE.Vector2(f.x * -iz + r.x * ix, f.y * -iz + r.y * ix).normalize();
    dx = dir.x;
    dz = dir.y;
  } else {
    dx = Math.sin(player.yaw);
    dz = Math.cos(player.yaw);
  }
  player.dashDir.set(dx, 0, dz);
  player.dashT = .3;
  player.dashCd = .85;
  player.invulnT = .42;
  player.evadeT = 0;
  spawnDashFx();
  cam.shake = Math.max(cam.shake, .08);
}

/* 闪身残影：三道半透明胶囊 + 脚下青圈；让 0.42s 无敌帧看得见。 */
function spawnDashFx() {
  const geo = new THREE.CapsuleGeometry(.3, .84, 4, 8);
  const ghosts = [];
  const sideX = -player.dashDir.z;
  const sideZ = player.dashDir.x;
  for (let i = 1; i <= 2; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0x9fd0ff, transparent: true, opacity: .2 - i * .05,
      blending: THREE.AdditiveBlending, depthWrite: false,
    });
    const m = new THREE.Mesh(geo, mat);
    const side = (i % 2 ? .24 : -.24);
    m.position.set(
      player.pos.x - player.dashDir.x * (.9 * i) + sideX * side,
      player.pos.y + .95,
      player.pos.z - player.dashDir.z * (.9 * i) + sideZ * side
    );
    m.rotation.y = player.yaw;
    world.group.add(m);
    ghosts.push(m);
  }
  const gy = world.groundHeight(player.pos.x, player.pos.z);
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(.5, .7, 32),
    new THREE.MeshBasicMaterial({
      color: 0x9fd8ff, transparent: true, opacity: .55,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(player.pos.x, gy + .05, player.pos.z);
  world.group.add(ring);
  let t = 0;
  effects.push((dt) => {
    t += dt;
    const k = Math.min(1, t / .75);
    for (const g of ghosts) {
      g.material.opacity = Math.max(0, .2 - (ghosts.indexOf(g) + 1) * .05) * (1 - k);
      g.scale.set(.68, 1 + k * .08, .68);
    }
    const rk = Math.min(1, t / .55);
    ring.scale.setScalar(1 + rk * 2.4);
    ring.material.opacity = .55 * (1 - rk);
    if (t >= .75) {
      for (const g of ghosts) {
        world.group.remove(g);
        g.material.dispose();
      }
      geo.dispose();
      ring.visible = false;
      ring.parent?.remove(ring);
      ring.geometry.dispose();
      ring.material.dispose();
      return false;
    }
    return true;
  });
}

/* 无敌帧挡下攻击：不是“没受伤”，而是明确闪避。 */
function perfectDodgeFx() {
  if (player.evadeT > 0) return;
  player.evadeT = .4;
  const gy = world.groundHeight(player.pos.x, player.pos.z);
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(.55, .78, 36),
    new THREE.MeshBasicMaterial({
      color: 0xdff4ff, transparent: true, opacity: .7,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(player.pos.x, gy + .06, player.pos.z);
  world.group.add(ring);
  let t = 0;
  effects.push((dt) => {
    t += dt;
    const k = Math.min(1, t / .5);
    ring.scale.setScalar(1 + k * 3.2);
    ring.material.opacity = .7 * (1 - k);
    if (t >= .5) {
      ring.visible = false;
      ring.parent?.remove(ring);
      ring.geometry.dispose();
      ring.material.dispose();
      return false;
    }
    return true;
  });
  floatLabel(player.pos.clone().add(new THREE.Vector3(0, 1.95, 0)), '闪 避', 'evade');
  sfx('dodge', player.group.position);
  cam.shake = Math.max(cam.shake, .1);
}

/* 瘴气跳伤：脚边冒几颗绿泡，配合「瘴 -1」飘字。 */
function spawnMiasmaPuff(x, z, hz = .5) {
  const gy = world.groundHeight(x, z);
  const count = 6;
  const geo = new THREE.BufferGeometry();
  const p = new Float32Array(count * 3);
  const vel = [];
  for (let i = 0; i < count; i++) {
    p[i * 3] = x + (Math.random() - .5) * .8;
    p[i * 3 + 1] = gy + .1 + Math.random() * .2;
    p[i * 3 + 2] = z + (Math.random() - .5) * .8;
    vel.push(.35 + Math.random() * .35);
  }
  geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const mat = new THREE.PointsMaterial({
    color: 0x8fe05a, size: .13, transparent: true, opacity: .55,
    blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const pts = new THREE.Points(geo, mat);
  world.group.add(pts);
  let t = 0;
  effects.push((dt) => {
    t += dt;
    const arr = geo.attributes.position.array;
    for (let i = 0; i < count; i++) arr[i * 3 + 1] += vel[i] * dt;
    geo.attributes.position.needsUpdate = true;
    mat.opacity = Math.max(0, .55 - t * 1.5) * (.6 + hz * .4);
    if (t > .5) {
      world.group.remove(pts);
      geo.dispose();
      mat.dispose();
      return false;
    }
    return true;
  });
}

/* 精英二段起手：脚下一圈金环 + 「二 段」飘字，和第二下的预警圈一起读。 */
function spawnEnemyCueRing(e) {
  const x = e.group.position.x;
  const z = e.group.position.z;
  const gy = world.groundHeight(x, z);
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(1.05, 1.3, 36),
    new THREE.MeshBasicMaterial({
      color: 0xffd070, transparent: true, opacity: .55,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(x, gy + .06, z);
  world.group.add(ring);
  let t = 0;
  effects.push((dt) => {
    t += dt;
    const k = Math.min(1, t / .38);
    ring.scale.setScalar(1 + k * 1.5);
    ring.material.opacity = .55 * (1 - k);
    if (t >= .38) {
      ring.visible = false;
      ring.parent?.remove(ring);
      ring.geometry.dispose();
      ring.material.dispose();
      return false;
    }
    return true;
  });
}

/* 三连斩第三段：脚下橙色冲击圈，和普通两段分开。 */
function spawnHeavyRing() {
  const gy = world.groundHeight(player.pos.x, player.pos.z);
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(.85, 1.1, 40),
    new THREE.MeshBasicMaterial({
      color: 0xffb35c, transparent: true, opacity: .62,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(player.pos.x, gy + .06, player.pos.z);
  world.group.add(ring);
  let t = 0;
  effects.push((dt) => {
    t += dt;
    const k = Math.min(1, t / .45);
    ring.scale.setScalar(1 + k * 2.6);
    ring.material.opacity = .62 * (1 - k);
    if (t >= .45) {
      ring.visible = false;
      ring.parent?.remove(ring);
      ring.geometry.dispose();
      ring.material.dispose();
      return false;
    }
    return true;
  });
}

function killEnemy(e) {
  e.alive = false;
  e.aura.intensity = 30;
  const arr = saveData.killed[currentMapId] || (saveData.killed[currentMapId] = []);
  if (!arr.includes(e.id)) arr.push(e.id);
  sfx('hit', e.group.position);
  saveData.stats.kills++;
  if (e.boss) saveData.stats.boss = (saveData.stats.boss || 0) + 1;
  let t = 0;
  const fromOpacity = e.boss ? .94 : .9;
  effects.push((dt) => {
    t += dt;
    e.group.position.y += dt * (e.boss ? .12 : .28);
    e.group.traverse((o) => {
      if (!o.isMesh) return;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      mats.forEach((m) => { if ('opacity' in m) m.opacity = Math.max(0, fromOpacity - t * 1.35); });
    });
    e.aura.intensity = Math.max(0, 30 - t * 45);
    if (t > .72) {
      world.group.remove(e.group);
      return false;
    }
    return true;
  });
  if (e.boss) {
    toast(e.kind === 'soul' ? '剑魂散去 · 剑意落在崖上' : `${e.name || '守关者'}已破 · 山道安静下来`);
    if (bossBar) {
      bossBar.classList.add('defeated');
      setTimeout(() => bossBar.classList.remove('show', 'defeated'), 2400);
    }
  } else if (e.elite) {
    toast(`${e.name || '精英妖影'}已散`);
  }
  /* 精英与关底留下实质的药材：打斗要能换回活下去的东西。 */
  if (e.elite || e.boss) {
    const n = e.boss ? 3 : 2;
    const got = addItem('herb', n);
    saveData.stats.herbs += n;
    const p = e.group.position.clone();
    p.y += e.height * .7;
    floatDamage(p, `+${n} 灵草`, true);
    if (got) toast(`得灵草 ×${n} · 已入药囊`);
  }
  /* 药谷 Boss：专属掉落 + 自动解锁回程门 + 结算走现有面板。 */
  if (e.bossDrop) {
    const d = e.bossDrop;
    const n = d.n || 1;
    const got = addItem(d.id, n);
    const flags = saveData.flags[currentMapId] || (saveData.flags[currentMapId] = {});
    const drops = flags.bossDrops || (flags.bossDrops = {});
    drops[d.id] = true;
    const p = e.group.position.clone();
    p.y += e.height * .75;
    floatDamage(p, `+${d.name}`, true);
    toast(got ? `得${d.name} ×${n} · 已入行囊` : `${d.name} 已记录 · 无存档，未落袋`);
  }
  if (e.boss) {
    const ret = world.interactables.find((i) =>
      i.lock?.type === 'boss' && i.lock.id === e.id && i.gateId);
    if (ret) {
      gateFlags()[ret.gateId] = true;
      ret.open = true;
      ret.onOpen?.(false);
      objTimer = 0;
    }
    if (currentMapId === 'yaogu') {
      setTimeout(() => openSettlement('药 王 已 破', '瘴核入手，回程门已开。'), 900);
    } else if (currentMapId === 'leize') {
      setTimeout(() => openSettlement('雷 祠 已 开', '雷核入手，回程门已开。'), 900);
    }
  }
  if (e.bossDrop || e.boss) saveNow();
  updateStateUI();
  dirty = true;
}

function damagePlayer(v) {
  if (shrineOpen || !ready) return;
  if (player.invulnT > 0) { perfectDodgeFx(); return; }
  if (player.hurtT > 0) return;
  player.hp = Math.max(0, player.hp - v);
  sfx('hurt', player.group.position);
  player.hurtT = .65;
  cam.shake = Math.max(cam.shake, .36);
  hitStop = .06;
  flashScreen(.2);
  const hp = player.group.position.clone();
  hp.y += 1.4;
  floatDamage(hp, v, true);
  updateVitals();
  if (player.hp <= 0) reviveAtShrine();
}

function reviveAtShrine() {
  if (dying) return;
  dying = true;
  saveData.stats.deaths++;
  const lit = world.shrines.filter((s) => s.lit);
  const pool = lit.length ? lit : world.shrines.slice(0, 1);
  let best = pool[0] || null;
  let bd = Infinity;
  for (const s of pool) {
    const d = Math.hypot(player.pos.x - s.x, player.pos.z - s.z);
    if (d < bd) { bd = d; best = s; }
  }
  setTimeout(() => {
    if (best) {
      player.pos.set(best.x + 1.2, currentMap.groundHeight(best.x + 1.2, best.z + 1.8), best.z + 1.8);
      lastShrineId = best.id;
    }
    player.hp = Math.round(player.maxHp * .6);
    player.qi = Math.round(player.maxQi * .5);
    player.hurtT = 1.2;
    player.invulnT = 1.6;
    player.group.position.copy(player.pos);
    cam.pos.set(player.pos.x, player.pos.y + 3.4, player.pos.z + 8);
    updateVitals();
    saveNow();
    toast('雾里倒了 · 灯下醒来');
    dying = false;
  }, 700);
}

/* ------------------------------ 输入 ------------------------------ */

window.addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (!ready || e.repeat) return;
  if (e.code === 'Space' && player.grounded && !shrineOpen) {
    player.vy = 7.2;
    player.grounded = false;
    cam.shake = Math.max(cam.shake, .04);
  }
  if (e.code === 'KeyJ') attack();
  if (e.code === 'KeyK') dodge();
  if (e.code === 'KeyL') castQi();
  if (e.code === 'KeyE') useNearest();
  if (e.code === 'Escape' && shrineOpen) closeShrine();
  if (e.code === 'Escape' && !shrineOpen && EMBEDDED) goHome();
});
window.addEventListener('keyup', (e) => { keys[e.code] = false; });
window.addEventListener('pointerdown', (e) => {
  if (e.target.closest('button') || e.target.closest('#shrine') || e.target.closest('#touch-ui')) return;
  pointer.down = true;
  pointer.x = e.clientX;
  pointer.y = e.clientY;
});
window.addEventListener('pointermove', (e) => {
  if (!pointer.down) return;
  const dx = e.clientX - pointer.x;
  const dy = e.clientY - pointer.y;
  pointer.x = e.clientX;
  pointer.y = e.clientY;
  cam.yaw -= dx * .0042;
  cam.pitch = clamp(cam.pitch + dy * .0032, .06, .7);
});
window.addEventListener('pointerup', () => { pointer.down = false; });
window.addEventListener('wheel', (e) => {
  cam.dist = clamp(cam.dist + e.deltaY * .004, 4.2, 12);
}, { passive: true });

/* ------------------------------ 交互 ------------------------------ */

function setPrompt(html) {
  if (!promptEl) return;
  if (!html) { promptEl.classList.remove('show'); return; }
  promptEl.innerHTML = html;
  promptEl.classList.add('show');
}

function toast(text) {
  if (!toastEl) return;
  toastEl.textContent = text;
  toastEl.classList.add('show');
  clearTimeout(toastEl._timer);
  toastEl._timer = setTimeout(() => toastEl.classList.remove('show'), 2200);
}

function distanceTo(pos) {
  return Math.hypot(player.pos.x - pos.x, player.pos.z - pos.z);
}

function updateNearest() {
  nearest = null;
  let best = 3.2;
  for (const it of world.interactables) {
    if (it.hidden) continue;
    const d = distanceTo(it);
    if (d < (it.r || 2.4) && d < best) {
      nearest = it;
      best = d;
    }
  }
  if (shrineOpen) { setPrompt(''); return; }
  if (nearest) {
    if (nearest.kind === 'shrine') {
      setPrompt(nearest.shrine.lit ? '<b>E</b> 灵龛 · 休整 / 存档 / 传送' : '<b>E</b> 点亮灵龛');
      return;
    }
    if (nearest.kind === 'herb') { setPrompt(nearest.label || '<b>E</b> 采药'); return; }
    if (nearest.kind === 'gate') { setPrompt(gatePrompt(nearest)); return; }
    if (nearest.kind === 'shortcut') { setPrompt(nearest.label); return; }
    if (nearest.kind === 'intent') { setPrompt(nearest.label); return; }
    if (nearest.kind === 'return') { setPrompt(gatePrompt(nearest)); return; }
    if (nearest.kind === 'locked') { setPrompt(nearest.label); return; }
  }
  const enemy = world.enemies.find((e) => e.alive && distanceTo(e.group.position) < 3.0);
  if (enemy) setPrompt('<b>J</b> 斩　<b>K</b> 闪　<b>L</b> 剑气');
  else setPrompt('');
}

function useNearest() {
  if (shrineOpen || !nearest) return;
  const it = nearest;
  if (it.kind === 'shrine') openShrine(it.shrine);
  else if (it.kind === 'herb') pickHerb(it);
  else if (it.kind === 'gate') goGate(it);
  else if (it.kind === 'shortcut') useShortcut(it);
  else if (it.kind === 'intent') takeIntent(it);
  else if (it.kind === 'return') useReturn(it);
  else if (it.kind === 'locked') toast(it.say || '门还闭着');
}

function pickHerb(it) {
  it.hidden = true;
  if (it.obj) it.obj.visible = false;
  sfx('pickup');
  const rare = it.herb.quality === 'rare';
  const n = rare ? 2 : 1;
  const got = addItem('herb', n);
  const flags = saveData.flags[currentMapId] || (saveData.flags[currentMapId] = {});
  const herbs = flags.herbs || (flags.herbs = {});
  herbs[it.herb.id] = true;
  saveData.stats.herbs += n;
  dirty = true;
  saveNow();
  toast(`采得 ${it.herb.name} ×${n}${got ? ' · 已入药囊' : ' · 药囊未开（无存档）'}`);
}

function gateFlags(mapId = currentMapId) {
  const flags = saveData.flags[mapId] || (saveData.flags[mapId] = {});
  return flags.gates || (flags.gates = {});
}
function herbCount(mapId = currentMapId) {
  return Object.keys(saveData.flags[mapId]?.herbs || {}).length;
}
function gateIsOpen(it, mapId = currentMapId) {
  return !it.gateId || !!gateFlags(mapId)[it.gateId];
}
function gateLockMet(it) {
  if (!it.lock) return true;
  const flags = saveData.flags[currentMapId] || {};
  if (it.lock.type === 'intent') return !!(flags.intents && flags.intents[it.lock.id]);
  if (it.lock.type === 'herbs') return herbCount() >= it.lock.need;
  if (it.lock.type === 'boss') return (saveData.killed[currentMapId] || []).includes(it.lock.id);
  return true;
}
function gateLockText(it) {
  if (it.lock?.type === 'herbs') {
    return `${it.lock.hint || '门被瘴气封着'}（灵草 ${herbCount()}/${it.lock.need}）`;
  }
  return it.lock?.hint || '门还锁着';}
function gatePrompt(it) {
  if (it.gateId && gateIsOpen(it)) return it.openLabel || it.label;
  if (it.lock && !gateLockMet(it)) return it.lockedLabel || it.label;
  if (it.lock) return it.readyLabel || it.label;
  return it.label;
}
function blockedGate(it) {
  sfx('locked');
  toast(gateLockText(it));
}
function openGate(it) {
  if (!it.gateId || gateIsOpen(it)) return false;
  gateFlags()[it.gateId] = true;
  it.open = true;
  it.onOpen?.(false);
  saveNow();
  sfx('gate');
  toast(it.openSay || '机关开了');
  objTimer = 0;
  return true;
}
function goGate(it) {
  if (it.lock && !gateIsOpen(it)) {
    if (!gateLockMet(it)) { blockedGate(it); return; }
    openGate(it);
    return;
  }
  const to = it.to;
  if (!to) return;
  if (to.map && !MAPS[to.map]) { toast('那处山门还没开'); return; }
  sfx('gate');
  toast(it.say || '推门而入');
  enterMap(to.map, { shrine: to.spawn || 'entry' });
}
function useReturn(it) {
  if (it.lock && !gateIsOpen(it)) {
    if (!gateLockMet(it)) { blockedGate(it); return; }
    openGate(it);
    return;
  }
  goHome();
}

function useShortcut(it) {
  const flags = saveData.flags[currentMapId] || (saveData.flags[currentMapId] = {});
  const sc = flags.shortcuts || (flags.shortcuts = {});
  sc[it.shortcut.id] = true;
  const entry = world.shrines.find((s) => s.id === 'entry') || world.shrines[0];
  if (entry) {
    player.pos.set(entry.x + 1.4, currentMap.groundHeight(entry.x + 1.4, entry.z + 1.8), entry.z + 1.8);
    player.group.position.copy(player.pos);
    cam.pos.set(player.pos.x, player.pos.y + 3.4, player.pos.z + 8);
    lastShrineId = entry.id;
  }
  saveNow();
  toast(it.say || '捷径已开');
  updateStateUI();
}

function takeIntent(it) {
  const boss = world.enemies.find((e) => e.id === it.intent.requires);
  if (boss && boss.alive) { toast('剑魂未散 · 剑意还拿不走'); return; }
  const got = addIntent(it.intent.amount);
  const flags = saveData.flags[currentMapId] || (saveData.flags[currentMapId] = {});
  const intents = flags.intents || (flags.intents = {});
  if (intents[it.intent.id]) { toast('剑意已收 · 崖上只剩风声'); return; }
  intents[it.intent.id] = true;
  saveData.stats.intent += got || it.intent.amount;
  it.hidden = true;
  if (it.obj) it.obj.visible = false;
  addInteractableRemove(it);
  sfx('shrine');
  saveNow();
  updateIntent();
  toast(`收起${it.intent.name} · 剑意 +${got || it.intent.amount}${got ? '' : '（无存档，未落账）'}`);
  if (currentMapId === 'jianzhong') {
    setTimeout(() => openSettlement(), 700);
  }
}

/* 剑冢闭环：剑魂 → 剑意 → 界碑 → 结算。
 * 只在收下剑意时弹一次，继续探索也保留界碑可归。 */
function fmtDuration(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
function openSettlement(title = '剑 意 已 收', sub = '剑魂散去，崖上只剩风声。界碑已可归山。') {
  if (!resultEl) return;
  const killed = (saveData.killed[currentMapId] || []).length;
  const totalEnemies = world.enemies.length || 0;
  const herbs = Object.keys(saveData.flags[currentMapId]?.herbs || {}).length;
  const lit = world.shrines.filter((s) => s.lit).length;
  const totalShrines = world.shrines.length;
  if (rsKicker) rsKicker.textContent = `${(currentMap?.en || 'REALM').toUpperCase()} · ${currentMap?.name?.replace(/\s/g, ' ') || '秘 境'}`;
  if (rsTitle) rsTitle.textContent = title;
  if (rsSub) rsSub.textContent = sub;
  if (rsKills) rsKills.textContent = `${killed} / ${totalEnemies}`;
  if (rsHerbs) rsHerbs.textContent = String(herbs);
  if (rsIntent) rsIntent.textContent = `+${saveData.stats.intent || 0}`;
  if (rsShrines) rsShrines.textContent = `${lit} / ${totalShrines}`;
  if (rsTime) rsTime.textContent = fmtDuration(Date.now() - mapEnterAt);
  if (rsRank) rsRank.textContent = lit >= totalShrines && killed >= totalEnemies ? '甲' : '乙';
  resultEl.classList.add('show');
}
function closeSettlement() {
  if (resultEl) resultEl.classList.remove('show');
}

function addInteractableRemove(it) {
  const i = world.interactables.indexOf(it);
  if (i >= 0) world.interactables.splice(i, 1);
}

/* ------------------------------ 灵龛 ------------------------------ */

function openShrine(s) {
  activeShrine = s;
  shrineOpen = true;
  lastShrineId = s.id;
  sfx('shrine');
  if (shrineName) shrineName.textContent = s.name;
  if (shrineStats) {
    const litN = world.shrines.filter((x) => x.lit).length;
    const killed = world.enemies.filter((x) => !x.alive).length;
    const herbs = Object.keys(saveData.flags[currentMapId]?.herbs || {}).length;
    shrineStats.textContent =
      `本图 · 灵龛 ${litN}/${world.shrines.length}　妖影 ${killed}/${world.enemies.length}　灵草 ${herbs}`;
  }
  if (shrineEl) shrineEl.classList.add('show');
  if (!s.lit) {
    setShrineLit(s, true);
    const lit = saveData.lit[currentMapId] || (saveData.lit[currentMapId] = []);
    if (!lit.includes(s.id)) lit.push(s.id);
    saveData.shrineNames[`${currentMapId}:${s.id}`] = s.name;
    toast('灵龛已点亮 · 已自动存档');
    updateStateUI();
  }
  refreshTravelList();
  saveNow();
}

function closeShrine() {
  shrineOpen = false;
  activeShrine = null;
  if (shrineEl) shrineEl.classList.remove('show');
  if (travelList) travelList.classList.remove('show');
}

function restAtShrine() {
  if (!activeShrine) return;
  player.hp = player.maxHp;
  player.qi = player.maxQi;
  player.hurtT = 0;
  player.invulnT = .8;
  sfx('shrine');
  /* 普通妖影重新聚拢，精英与关底不复活 */
  world.enemies.forEach((e) => {
    if (!e.respawn || e.alive) return;
    e.alive = true;
    e.hp = e.maxHp;
    if (!e.group.parent) world.group.add(e.group);
    e.group.visible = true;
    e.group.position.set(e.baseX, e.homeY, e.baseZ);
    e.group.traverse((o) => {
      if (!o.isMesh) return;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      mats.forEach((m) => {
        if ('opacity' in m) m.opacity = e.baseOpacity ?? .85;
        if (m.transparent) m.transparent = (e.baseOpacity ?? .85) < 1;
      });
    });
    e.hitT = 0;
    e.staggerT = 0;
    e.attackT = 1.2;
    e.phase2 = false;
    e.aura.intensity = e.boss ? 26 : 12;
    const arr = saveData.killed[currentMapId];
    if (Array.isArray(arr)) {
      const i = arr.indexOf(e.id);
      if (i >= 0) arr.splice(i, 1);
    }
  });
  saveNow();
  updateVitals();
  updateStateUI();
  toast('一夜过去 · 气血与灵力已复，妖影重新聚拢');
  flashScreen(.08);
}

function refreshTravelList() {
  if (!travelList) return;
  travelList.innerHTML = '';
  let count = 0;
  for (const mapId of MAP_ORDER) {
    const lit = saveData.lit[mapId] || [];
    const rows = lit.filter((id) => !(mapId === currentMapId && activeShrine && id === activeShrine.id));
    if (!rows.length) continue;
    const head = document.createElement('div');
    head.className = 'travel-map';
    head.textContent = MAPS[mapId]?.name.replace(/\s/g, '') || mapId;
    travelList.appendChild(head);
    for (const id of rows) {
      const b = document.createElement('button');
      const nm = saveData.shrineNames[`${mapId}:${id}`] || id;
      b.textContent = nm.replace(/\s/g, '');
      b.addEventListener('click', () => {
        closeShrine();
        if (mapId === currentMapId) {
          const s = world.shrines.find((x) => x.id === id);
          if (s) {
            player.pos.set(s.x + 1.4, currentMap.groundHeight(s.x + 1.4, s.z + 1.8), s.z + 1.8);
            player.group.position.copy(player.pos);
            cam.pos.set(player.pos.x, player.pos.y + 3.4, player.pos.z + 8);
            lastShrineId = s.id;
            saveNow();
            toast(`已至 · ${nm.replace(/\s/g, '')}`);
          }
        } else {
          enterMap(mapId, { shrine: id });
        }
      });
      travelList.appendChild(b);
      count++;
    }
  }
  if (!count) {
    const el = document.createElement('span');
    el.className = 'empty';
    el.textContent = '尚无别的灯可去';
    travelList.appendChild(el);
  }
}

if ($('#close')) $('#close').addEventListener('click', closeShrine);
if ($('#rest')) $('#rest').addEventListener('click', restAtShrine);
if ($('#save')) {
  $('#save').addEventListener('click', () => {
    saveNow();
    toast('已存档 · 石灯记下了你的位置');
  });
}
if ($('#travel')) {
  $('#travel').addEventListener('click', () => {
    if (!travelList) return;
    refreshTravelList();
    travelList.classList.toggle('show');
  });
}
if ($('#rs-stay')) $('#rs-stay').addEventListener('click', closeSettlement);
if ($('#rs-home')) {
  $('#rs-home').addEventListener('click', () => {
    closeSettlement();
    goHome();
  });
}

/* ------------------------------ HUD ------------------------------ */

function updateVitals() {
  if (hpFill) hpFill.style.width = `${(player.hp / player.maxHp) * 100}%`;
  if (hpText) hpText.textContent = `${Math.round(player.hp)} / ${Math.round(player.maxHp)}`;
  if (qiFill) qiFill.style.width = `${(player.qi / player.maxQi) * 100}%`;
  if (qiText) qiText.textContent = `${Math.round(player.qi)} / ${Math.round(player.maxQi)}`;
  if (vitalsEl) {
    vitalsEl.classList.add('show');
    vitalsEl.classList.toggle('low', player.hp / player.maxHp < .35);
  }
  if (skillFill && skillBar && skillState) {
    const cd = player.skillCd || 0;
    const lack = player.qi < 30;
    const frac = cd > 0 ? 1 - cd / Math.max(.001, player.skillCdMax || 1.8) : 1;
    skillFill.style.width = `${Math.max(0, Math.min(1, frac)) * 100}%`;
    skillBar.classList.toggle('cooling', cd > 0);
    skillBar.classList.toggle('deny', lack && cd <= 0);
    skillState.textContent = cd > 0 ? `冷却 ${cd.toFixed(1)}s` : lack ? '灵力不足' : '就绪';
  }
  if (dashFill && dashBar && dashState) {
    const dc = player.dashCd || 0;
    dashFill.style.width = `${Math.max(0, Math.min(1, 1 - dc / .85)) * 100}%`;
    dashBar.classList.toggle('cooling', dc > 0);
    dashState.textContent = dc > 0 ? `冷却 ${dc.toFixed(1)}s` : '就绪';
  }
}

/* 连斩计数：只在连段窗口内出现；第三段转橙色。 */
function updateComboHud() {
  if (!comboEl) return;
  const on = player.comboT > 0 && player.combo > 0 && !shrineOpen;
  comboEl.classList.toggle('show', on);
  comboEl.classList.toggle('hot', on && player.combo >= 3);
  const pips = comboEl.querySelectorAll('i');
  pips.forEach((p, i) => p.classList.toggle('on', on && i < player.combo));
}
function updateIntent() {
  if (intentN) intentN.textContent = String((main.intent || 0) + (saveData.stats.intent || 0));
}
function updateStateUI() {
  if (!stateEl) return;
  const lit = world.shrines.filter((s) => s.lit).length;
  const left = world.enemies.filter((e) => e.alive).length;
  stateEl.innerHTML = `灵龛 <b>${lit} / ${world.shrines.length}</b><br>妖影 <b>${world.enemies.length - left} / ${world.enemies.length}</b>`;
}

function updateBossBar() {
  if (!bossBar) return;
  const boss = world.enemies.find((e) => e.boss);
  if (!boss || !boss.alive) {
    bossBar.classList.remove('show');
    stopBossMusic();
    return;
  }
  const d = distanceTo(boss.group.position);
  const show = d < 26;
  bossBar.classList.toggle('show', show);
  if (show) startBossMusic(boss.phase2 ? 2 : 1);
  else stopBossMusic();
  /* 第一次进入守关者视野时给一记低频，别让 Boss 无声无息地贴脸。 */
  if (show && !boss.__cue) {
    boss.__cue = true;
    sfx('boss', boss.group.position);
    toast(`${boss.name || '守关者'} · 守关者醒了`);
  }
  if (bossFill) bossFill.style.width = `${Math.max(0, boss.hp / boss.maxHp) * 100}%`;
  if (bossName) {
    const nm = boss.name || '守关者';
    bossName.textContent = boss.hp / boss.maxHp < .35 ? `${nm} · 力竭` : nm;
  }
}

const REGION_HOLD = 900;
let regionTimer = 0;
function updateRegion() {
  if (!regionEl || !currentMap) return;
  const z = player.pos.z;
  const r = currentMap.regions?.find((x) => z >= x.zMin && z <= x.zMax);
  const name = r?.name || '秘 境 深 处';
  if (regionEl.textContent !== name) {
    regionEl.textContent = name;
    regionEl.style.opacity = '1';
    clearTimeout(regionTimer);
    regionTimer = setTimeout(() => { regionEl.style.opacity = '.55'; }, REGION_HOLD);
  }
}

/* 引导：给玩家一条“下一站在哪”的短线，不挡视野。 */
function objectiveTarget() {
  if (!currentMap) return null;
  if (currentMapId === 'jianzhong') {
    const intent = world.interactables.find((i) => i.kind === 'intent' && !i.hidden);
    if (intent) {
      const boss = world.enemies.find((e) => e.boss);
      return {
        text: boss && boss.alive === false ? '崖顶 · 收起剑意' : '崖顶 · 斩剑魂，收剑意',
        x: intent.x,
        z: intent.z,
      };
    }
    const ret = world.interactables.find((i) => i.kind === 'return');
    if (ret) {
      const open = gateIsOpen(ret);
      return {
        text: open ? '回程门 · 回灵墟' : gateLockMet(ret) ? '回程门 · 已可开启' : '回程门 · 需剑意碎片',
        x: ret.x,
        z: ret.z,
      };
    }
  }
  if (currentMapId === 'leize') {
    const gate = world.interactables.find((i) => i.kind === 'gate');
    const mech = world.interactables.find((i) => i.kind === 'mechanism');
    if (gate) {
      const open = gateIsOpen(gate);
      if (open) return { text: '雷祠门 · 已开', x: gate.x, z: gate.z };
      return {
        text: mech ? '雷枢 · 转动机关开雷祠门' : '雷祠门 · 寻雷枢',
        x: mech ? mech.x : gate.x,
        z: mech ? mech.z : gate.z,
      };
    }
  }
  const gate = world.interactables.find((i) => i.kind === 'gate' && !i.hidden);
  if (gate) {
    let text = gate.to?.map === 'yaogu' ? '断崖岔路 · 入药谷' : '石阶尽头 · 登剑冢崖';
    if (gate.lock && !gateIsOpen(gate)) {
      text = gateLockMet(gate)
        ? '瘴气门 · 已可净化'
        : `瘴气门 · 采灵草净化（${herbCount()}/${gate.lock.need}）`;
    }
    return { text, x: gate.x, z: gate.z };
  }
  return null;
}
let objTimer = 0;
function updateObjective(dt) {
  if (!objectiveEl) return;
  objTimer -= dt;
  if (objTimer > 0) return;
  objTimer = .35;
  const t = objectiveTarget();
  if (!t) { objectiveEl.classList.remove('show'); return; }
  const d = Math.hypot(player.pos.x - t.x, player.pos.z - t.z);
  objectiveText.textContent = t.text;
  objectiveDist.textContent = d > 4 ? `${Math.round(d)} 步` : '就在前方';
  objectiveEl.classList.toggle('show', d > 4 && !shrineOpen);
}

/* 触屏：左摇杆走路，右侧五个键。只在粗指针设备上出现。 */
function setupTouch() {
  const root = $('#touch-ui');
  const stick = $('#stick');
  const knob = $('#stick-knob');
  if (!root || !stick || !knob) return;
  root.classList.add('show');
  document.body.classList.add('touch');
  const R = 42;
  let pid = null;
  const apply = (e) => {
    const r = stick.getBoundingClientRect();
    let dx = e.clientX - (r.left + r.width / 2);
    let dy = e.clientY - (r.top + r.height / 2);
    const len = Math.hypot(dx, dy);
    if (len > R) { dx = dx / len * R; dy = dy / len * R; }
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
    touchInput.x = dx / R;
    touchInput.y = dy / R;
    touchInput.active = true;
  };
  stick.addEventListener('pointerdown', (e) => {
    pid = e.pointerId;
    try { stick.setPointerCapture(pid); } catch {}
    apply(e);
    e.preventDefault();
    e.stopPropagation();
  });
  stick.addEventListener('pointermove', (e) => {
    if (e.pointerId !== pid) return;
    apply(e);
    e.preventDefault();
  });
  const end = (e) => {
    if (pid !== null && e.pointerId !== pid) return;
    pid = null;
    touchInput.active = false;
    touchInput.x = 0;
    touchInput.y = 0;
    knob.style.transform = 'translate(0, 0)';
  };
  stick.addEventListener('pointerup', end);
  stick.addEventListener('pointercancel', end);
  document.querySelectorAll('#touch-btns button').forEach((b) => {
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const act = b.dataset.act;
      if (act === 'attack') attack();
      else if (act === 'dodge') dodge();
      else if (act === 'skill') castQi();
      else if (act === 'jump') {
        if (player.grounded && !shrineOpen) { player.vy = 7.2; player.grounded = false; }
      } else if (act === 'use') useNearest();
    });
  });
}

function drawMinimap() {
  if (!mapCtx || !currentMap?.minimap) return;
  const mm = currentMap.minimap;
  const w = minimap.width;
  const h = minimap.height;
  const toX = (x) => 8 + ((x - mm.xMin) / (mm.xMax - mm.xMin)) * (w - 16);
  const toY = (z) => 8 + ((mm.zMax - z) / (mm.zMax - mm.zMin)) * (h - 16);
  mapCtx.clearRect(0, 0, w, h);
  mapCtx.fillStyle = 'rgba(6,14,16,.55)';
  mapCtx.fillRect(0, 0, w, h);
  /* 参照线 */
  mapCtx.strokeStyle = 'rgba(217,189,122,.1)';
  mapCtx.lineWidth = 1;
  mapCtx.strokeRect(.5, .5, w - 1, h - 1);
  /* 路 */
  const drawPath = (fn, color, width) => {
    mapCtx.beginPath();
    let started = false;
    for (let z = mm.zMax; z >= mm.zMin; z -= 2) {
      const px = toX(fn(z));
      const py = toY(z);
      if (!started) { mapCtx.moveTo(px, py); started = true; }
      else mapCtx.lineTo(px, py);
    }
    mapCtx.strokeStyle = color;
    mapCtx.lineWidth = width;
    mapCtx.stroke();
  };
  if (mm.path) drawPath(mm.path, 'rgba(217,189,122,.34)', 2);
  if (mm.trail) drawPath(mm.trail, 'rgba(140,190,150,.3)', 1.6);
  /* 灵龛 */
  for (const s of world.shrines) {
    mapCtx.fillStyle = s.lit ? '#ffd98a' : 'rgba(255,217,138,.42)';
    mapCtx.beginPath();
    mapCtx.arc(toX(s.x), toY(s.z), s.lit ? 3.2 : 2, 0, Math.PI * 2);
    mapCtx.fill();
  }
  /* 敌人 */
  for (const e of world.enemies) {
    if (!e.alive) continue;
    mapCtx.fillStyle = e.boss ? '#ff5a3a' : e.elite ? '#e08a5a' : '#c9735e';
    mapCtx.beginPath();
    mapCtx.arc(toX(e.group.position.x), toY(e.group.position.z), e.boss ? 3.6 : e.elite ? 2.6 : 1.9, 0, Math.PI * 2);
    mapCtx.fill();
  }
  /* 玩家 */
  mapCtx.fillStyle = '#dff0ff';
  mapCtx.beginPath();
  mapCtx.arc(toX(player.pos.x), toY(player.pos.z), 3.1, 0, Math.PI * 2);
  mapCtx.fill();
  mapCtx.strokeStyle = 'rgba(223,240,255,.55)';
  mapCtx.lineWidth = 1;
  mapCtx.beginPath();
  mapCtx.arc(toX(player.pos.x), toY(player.pos.z), 5.4, 0, Math.PI * 2);
  mapCtx.stroke();
}

/* ------------------------------ 更新 ------------------------------ */

function collide(pos) {
  for (const c of world.colliders) {
    if (c.enemy && !c.enemy.alive) continue;
    const dx = pos.x - c.x;
    const dz = pos.z - c.z;
    const d = Math.hypot(dx, dz);
    const min = c.r + .42;
    if (d > .001 && d < min) {
      pos.x = c.x + (dx / d) * min;
      pos.z = c.z + (dz / d) * min;
    }
  }
  const b = world.bounds || { x: 60, zMin: -160, zMax: 40 };
  pos.x = clamp(pos.x, -b.x, b.x);
  pos.z = clamp(pos.z, b.zMin, b.zMax);
}

function spawnFootDust() {
  const mat = new THREE.SpriteMaterial({
    map: dustTex, color: 0x9a8a70, transparent: true, opacity: .2,
    depthWrite: false,
  });
  const sp = new THREE.Sprite(mat);
  sp.position.set(
    player.pos.x + (Math.random() - .5) * .35,
    player.pos.y + .06,
    player.pos.z + (Math.random() - .5) * .35
  );
  sp.scale.set(.42, .42, 1);
  world.group.add(sp);
  let t = 0;
  effects.push((dt) => {
    t += dt;
    sp.position.y += dt * .35;
    sp.scale.setScalar(.42 + t * 1.5);
    mat.opacity = Math.max(0, .2 - t * .85);
    if (t > .34) {
      world.group.remove(sp);
      mat.dispose();
      return false;
    }
    return true;
  });
}

function updatePlayer(dt) {
  if (shrineOpen || dying) return;
  let ix = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0);
  let iz = (keys.KeyS ? 1 : 0) - (keys.KeyW ? 1 : 0);
  if (touchInput.active) { ix += touchInput.x; iz += touchInput.y; }
  const mag = Math.hypot(ix, iz);
  if (mag > 1) { ix /= mag; iz /= mag; }
  const moving = Math.abs(ix) + Math.abs(iz) > .06;
  const running = !!(keys.ShiftLeft || keys.ShiftRight) || (touchInput.active && mag > .82);
  const speed = running ? 8.2 : 4.6;
  const prevX = player.pos.x;
  const prevZ = player.pos.z;

  if (player.dashT > 0) {
    player.dashT -= dt;
    player.pos.x += player.dashDir.x * 14 * dt;
    player.pos.z += player.dashDir.z * 14 * dt;
    player.yaw = Math.atan2(player.dashDir.x, player.dashDir.z);
  } else if (moving) {
    const f = new THREE.Vector2(-Math.sin(cam.yaw), -Math.cos(cam.yaw));
    const r = new THREE.Vector2(Math.cos(cam.yaw), -Math.sin(cam.yaw));
    const dir = new THREE.Vector2(f.x * -iz + r.x * ix, f.y * -iz + r.y * ix).normalize();
    player.pos.x += dir.x * speed * dt;
    player.pos.z += dir.y * speed * dt;
    const targetYaw = Math.atan2(dir.x, dir.y);
    let dy = targetYaw - player.yaw;
    dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    player.yaw += dy * (1 - Math.exp(-10 * dt));
  }
  collide(player.pos);
  let groundY = world.groundHeight(player.pos.x, player.pos.z);
  /* 台阶/崖壁：抬升超过一步能跨的高度就退回，逼玩家用跳。
   * 空中贴着崖壁时同理，避免整个人穿进石台侧面。 */
  if (groundY - player.pos.y > (player.grounded ? .30 : .12)) {
    player.pos.x = prevX;
    player.pos.z = prevZ;
    groundY = world.groundHeight(prevX, prevZ);
  }
  if (!player.grounded) {
    player.vy -= 19 * dt;
    player.pos.y += player.vy * dt;
    if (player.pos.y <= groundY) {
      player.pos.y = groundY;
      player.vy = 0;
      player.grounded = true;
      cam.shake = Math.max(cam.shake, .06);
    }
  } else if (groundY < player.pos.y - .42) {
    /* 走出台沿：不再瞬间贴地，交给重力往下落。 */
    player.grounded = false;
    player.vy = 0;
  } else {
    player.pos.y = groundY;
  }
  player.group.position.copy(player.pos);
  player.group.rotation.y = player.yaw;

  if (player.mixer) {
    player.mixer.update(dt);
    if (player.idleAction && player.walkAction) {
      const next = moving && player.grounded ? player.walkAction : player.idleAction;
      if (player.animAction !== next) {
        const prev = player.animAction;
        next.reset().setEffectiveWeight(1).play();
        if (prev) prev.crossFadeTo(next, .2, false); else next.fadeIn(.2);
        player.animAction = next;
      }
    }
  }

  /* 待机手臂：混合到能露出双手的站姿，移动/攻击时交还动画 */
  if (player.armTargets) {
    const idleArms = !moving && !(player.attackT > 0);
    player.armMix += ((idleArms ? 1 : 0) - player.armMix) * Math.min(1, dt * 5);
    if (player.armMix > .002) {
      for (const a of player.armTargets) a.bone.quaternion.slerp(a.target, player.armMix);
    }
  }

  /* 裙摆：上/中/下三层骨骼 + 行驶拖曳 + 转向甩动 + 行走波纹 + 待机微风 */
  if (player.skirt && player.skirtState) {
    const st = player.skirtState;
    const spd = moving && player.grounded ? (running ? 1 : .55) : 0;
    const now = performance.now() / 1000;
    let dyaw = player.yaw - st.yaw;
    dyaw = Math.atan2(Math.sin(dyaw), Math.cos(dyaw));
    st.yaw = player.yaw;
    const turn = dt > 0 ? dyaw / dt : 0;
    const wave = Math.sin(now * 1.1) * .022 + Math.sin(now * 2.4 + 1.7) * .008;
    const targetPitch = .30 * spd + wave + (player.attackT > 0 ? .18 * (player.attackT / .26) : 0);
    const targetRoll = clamp(-turn * .05, -.36, .36);
    st.pv += (targetPitch - st.pitch) * 26 * dt;
    st.pv *= Math.exp(-8 * dt);
    st.pitch += st.pv * dt;
    /* 中段滞后，下段更慢，形成三层甩尾 */
    const flutter = moving ? Math.sin(now * (running ? 10.5 : 7.2)) * .045 * spd : 0;
    st.lowV += (st.pitch * 1.75 + flutter - st.lowPitch) * 15 * dt;
    st.lowV *= Math.exp(-5.5 * dt);
    st.lowPitch += st.lowV * dt;
    const flutter2 = moving ? Math.sin(now * (running ? 13.5 : 8.6) + .9) * .055 * spd : 0;
    st.tipV += (st.lowPitch * 1.55 + flutter2 - st.tipPitch) * 10 * dt;
    st.tipV *= Math.exp(-4.2 * dt);
    st.tipPitch += st.tipV * dt;
    st.rv += (targetRoll - st.roll) * 20 * dt;
    st.rv *= Math.exp(-7 * dt);
    st.roll += st.rv * dt;
    st.lowRollV += (st.roll * 1.55 - st.lowRoll) * 13 * dt;
    st.lowRollV *= Math.exp(-5.5 * dt);
    st.lowRoll += st.lowRollV * dt;
    st.tipRollV += (st.lowRoll * 1.45 - st.tipRoll) * 9 * dt;
    st.tipRollV *= Math.exp(-4.2 * dt);
    st.tipRoll += st.tipRollV * dt;
    const qp = new THREE.Quaternion();
    const qr = new THREE.Quaternion();
    const q = new THREE.Quaternion();
    for (const s of player.skirt) {
      const ang = -Math.PI + (s.k + .5) * Math.PI / 4;
      const backness = -Math.cos(ang);        /* 正后为 1，正前为 -1 */
      const side = Math.abs(Math.sin(ang));   /* 侧面为 1 */
      const fr = .55 + .45 * side;
      if (player.skirtBaked) {
        /* 离线烘焙轨已驱动摆动，只叠加转向侧甩与奔跑附加后摆 */
        const rollAmp = s.layer === 2 ? st.tipRoll : s.layer === 1 ? st.lowRoll : st.roll;
        const extra = Math.max(0, spd - .55) * .55;
        const fp2 = s.layer === 2 ? 1.25 : s.layer === 1 ? 1.1 : .9;
        const rp = s.layer && running ? Math.sin(now * 11 - s.k * .8) * .04 : 0;
        q.copy(s.bone.quaternion);
        q.multiply(qp.setFromAxisAngle(s.axPitch, extra * fp2 + rp));
        q.multiply(qr.setFromAxisAngle(s.axRoll, rollAmp * fr * .5));
        s.bone.quaternion.copy(q);
        continue;
      }
      const fp = s.layer === 2 ? (1 + .15 * backness)
        : s.layer === 1 ? (.9 + .2 * backness)
          : (.8 + .35 * backness);
      let ripple = 0;
      if (moving && s.layer) {
        const freq = s.layer === 2 ? (running ? 13.5 : 8.6) : (running ? 10.5 : 7.2);
        ripple = Math.sin(now * freq - s.k * .8 - s.layer * .9) * (s.layer === 2 ? .065 : .05) * spd;
      }
      const idle = Math.sin(now * (s.layer === 2 ? .9 : s.layer === 1 ? 1.05 : 1.45) + s.k * .8 + s.layer * 1.1)
        * (s.layer === 2 ? .04 : s.layer === 1 ? .03 : .013);
      const pitchAmp = s.layer === 2 ? st.tipPitch : s.layer === 1 ? st.lowPitch : st.pitch;
      const rollAmp = s.layer === 2 ? st.tipRoll : s.layer === 1 ? st.lowRoll : st.roll;
      q.copy(s.rest);
      q.multiply(qp.setFromAxisAngle(s.axPitch, pitchAmp * fp + ripple + idle));
      q.multiply(qr.setFromAxisAngle(s.axRoll, rollAmp * fr));
      s.bone.quaternion.copy(q);
    }
  }

  /* 布料风场：待机也有微风，移动时风力增强 */
  if (player.cloth) {
    player.cloth.uTime.value += dt;
    let targetWind;
    if (player.skirtBaked) targetWind = moving && player.grounded ? (running ? 1.3 : .7) : .45;
    else targetWind = moving && player.grounded ? (running ? 2.8 : 1.7) : 1.0;
    if (player.clothMorph) targetWind *= .5;
    const cu = player.cloth.uWind;
    cu.value += (targetWind - cu.value) * Math.min(1, dt * 2.6);
  }

  /* 顶点级布料褶皱：奔跑后摆、转向侧压 */
  if (player.clothMorph) {
    const cm = player.clothMorph;
    const now2 = performance.now() / 1000;
    let dy2 = player.yaw - cm.yaw;
    dy2 = Math.atan2(Math.sin(dy2), Math.cos(dy2));
    cm.yaw = player.yaw;
    const turn2 = dt > 0 ? dy2 / dt : 0;
    const spdW = moving && player.grounded ? (running ? 1 : .6) : 0;
    const gust = .06 + .03 * Math.sin(now2 * 1.15);
    const tgt = {
      back: clamp(spdW * .85 + gust, 0, 1),
      front: clamp(gust * .5 - spdW * .1, 0, .4),
      left: clamp(turn2 * .3, 0, .7),
      right: clamp(-turn2 * .3, 0, .7),
    };
    const inf = cm.mesh.morphTargetInfluences;
    for (const key of ['back', 'front', 'left', 'right']) {
      cm.cur[key] += (tgt[key] - cm.cur[key]) * Math.min(1, dt * 3.5);
      inf[cm[key]] = cm.cur[key];
    }
  }

  player.stepT -= dt;
  if (moving && player.grounded && player.stepT <= 0) {
    player.stepT = running ? .22 : .36;
    spawnFootDust();
  }

  if (player.model) {
    const t = performance.now() / 1000;
    const gait = running ? 13 : 9;
    const swing = player.attackT > 0 ? Math.sin((1 - player.attackT / .26) * Math.PI) : 0;
    if (player.mixer) {
      /* 有骨骼动画时只保留攻击前冲，不再叠加整体摆动 */
      player.model.rotation.z = 0;
      player.model.rotation.x = 0;
      player.model.position.y = 0;
      player.model.position.z = swing * .22;
    } else {
      player.model.rotation.z = swing > 0 ? .12 * swing : Math.sin(t * (moving ? gait : 1.6)) * (moving ? (running ? .04 : .022) : .007);
      player.model.rotation.x = swing > 0 ? -.22 * swing : running && moving && player.grounded ? -.085 : 0;
      player.model.position.y = player.grounded
        ? (moving ? Math.abs(Math.sin(t * gait)) * (running ? .065 : .035) : 0)
        : .08;
      player.model.position.z = swing * .34;
    }
  }

  player.attackCd = Math.max(0, player.attackCd - dt);
  player.comboT = Math.max(0, player.comboT - dt);
  player.attackT = Math.max(0, player.attackT - dt);
  player.hurtT = Math.max(0, player.hurtT - dt);
  player.invulnT = Math.max(0, player.invulnT - dt);
  player.dashCd = Math.max(0, player.dashCd - dt);
  player.skillCd = Math.max(0, player.skillCd - dt);
  player.evadeT = Math.max(0, player.evadeT - dt);
  player.denyT = Math.max(0, player.denyT - dt);
  updateComboHud();

  /* 灵力缓慢回流 */
  player.qi = Math.min(player.maxQi, player.qi + dt * 4.2);

  /* 瘴气：越深越浓，泡久了掉血 */
  const hz = currentMap?.hazardAt ? currentMap.hazardAt(player.pos.x, player.pos.z) : 0;
  if (poisonEl) poisonEl.style.opacity = String(Math.min(.62, hz * .62));
  if (miasmaTag) miasmaTag.classList.toggle('show', hz > .28 && !shrineOpen);
  if (hz > .28) {
    player.hp = Math.max(0, player.hp - dt * 1.25 * hz);
    player.miasmaT += dt;
    if (player.miasmaT >= .9) {
      player.miasmaT = 0;
      player.miasmaTicks++;
      const tick = Math.max(1, Math.round(1.25 * hz * .9));
      floatLabel(player.pos.clone().add(new THREE.Vector3(0, 1.9, 0)), `瘴 -${tick}`, 'poison', 2600);
      spawnMiasmaPuff(player.pos.x, player.pos.z, hz);
    }
    if (player.hp <= 0) reviveAtShrine();
  } else {
    player.miasmaT = 0;
  }
  updateVitals();
}

/* ------------------------------ 敌人 AI ------------------------------ */

/* 起手统一走 windupT：精英 .58s、普通 .30s，Boss 重击 .70s。
   预警圈 + 灵光变亮 + 眼睛放大，是玩家读招的三个同步信号。 */
function startEnemyWindup(e, kind, dur, mult) {
  e.windupT = dur;
  e.windupDur = dur;
  e.pending = { kind, mult };
  if (e.telegraph) {
    e.telegraph.visible = true;
    e.telegraph.material.color.setHex(
      kind === 'special' ? 0xff3018
        : kind === 'pounce' ? 0xc8ff5a
          : kind === 'charge' ? 0xffa040
            : e.elite ? (e.comboStage ? 0xffd070 : 0xff9a50) : 0xff6a40
    );
  }
}
function enemyMelee(e, mult) {
  const d = distanceTo(e.group.position);
  if (d <= e.reach + .6) {
    damagePlayer(Math.max(1, Math.round(e.damage * mult)));
    cam.shake = Math.max(cam.shake, e.elite ? .3 : .16);
  }
}
function enemyDash(e, mult) {
  const dx = player.pos.x - e.group.position.x;
  const dz = player.pos.z - e.group.position.z;
  const dist = Math.hypot(dx, dz);
  if (dist < 7.5 && dist > .001) {
    const step = Math.max(0, dist - Math.max(1.1, e.reach * .75));
    e.group.position.x += (dx / dist) * step;
    e.group.position.z += (dz / dist) * step;
    e.group.position.y = world.groundHeight(e.group.position.x, e.group.position.z) + .18;
    if (distanceTo(e.group.position) <= e.reach + .7) {
      damagePlayer(Math.max(1, Math.round(e.damage * mult)));
      cam.shake = Math.max(cam.shake, e.elite ? .34 : .2);
    }
  }
}
/* 幼兽飞扑：锁落点、抛物线起跳，落地才判定；侧移可躲。 */
function enemyPounce(e, mult) {
  const dx = player.pos.x - e.group.position.x;
  const dz = player.pos.z - e.group.position.z;
  const dist = Math.hypot(dx, dz);
  if (dist <= .001) return;
  const travel = Math.min(dist, 6.2);
  const landGap = Math.min(1.1, Math.max(.7, dist * .2));
  const step = Math.max(0, travel - landGap);
  e.pounce = {
    t: 0, dur: .34,
    fx: e.group.position.x, fz: e.group.position.z,
    tx: e.group.position.x + (dx / dist) * step,
    tz: e.group.position.z + (dz / dist) * step,
    mult,
  };
  e.attackT = Math.max(e.attackT, .5);
}
function spawnPounceRing(x, z) {
  const gy = world.groundHeight(x, z);
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(1.1, 1.35, 36),
    new THREE.MeshBasicMaterial({
      color: 0xb8e878, transparent: true, opacity: .55,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(x, gy + .05, z);
  world.group.add(ring);
  let t = 0;
  effects.push((dt) => {
    t += dt;
    const k = Math.min(1, t / .38);
    ring.scale.setScalar(1 + k * 1.9);
    ring.material.opacity = .55 * (1 - k);
    if (t >= .38) {
      ring.visible = false;
      ring.parent?.remove(ring);
      ring.geometry.dispose();
      ring.material.dispose();
    }
  });
}
/* 守药兽冲锋：起手锁定直线，地面亮出冲锋道；落地判定沿路径扫，侧移能躲。 */
function enemyCharge(e, mult) {
  const aim = e.chargeAim;
  if (!aim) return;
  e.chargeAim = null;
  e.chargeCount++;
  e.charge = {
    t: 0, dur: .55,
    fx: e.group.position.x, fz: e.group.position.z,
    dx: aim.x, dz: aim.z, max: 8.6, mult, hit: false, dustT: 0,
  };
  e.attackT = Math.max(e.attackT, .6);
}

/* 单步推进冲锋：帧循环和调试步进共用，保证两边判定一致。 */
function stepEnemyCharge(e, dt) {
  const c = e.charge;
  if (!c) return;
  c.t += dt;
  const k = Math.min(1, c.t / c.dur);
  const ease = k * k * (3 - 2 * k);
  const x = c.fx + c.dx * c.max * ease;
  const z = c.fz + c.dz * c.max * ease;
  const gy = world.groundHeight(x, z);
  e.group.position.set(x, gy + .18, z);
  e.group.rotation.y = Math.atan2(c.dx, c.dz);
  c.dustT += dt;
  if (c.dustT >= .06) { c.dustT = 0; spawnChargeDust(x, z); }
  if (!c.hit && Math.hypot(player.pos.x - x, player.pos.z - z) < 1.8) {
    c.hit = true;
    e.chargeHits++;
    damagePlayer(Math.max(1, Math.round(e.damage * c.mult)));
    cam.shake = Math.max(cam.shake, .38);
  }
  if (k >= 1) {
    e.lastCharge = {
      dist: +Math.hypot(x - c.fx, z - c.fz).toFixed(2),
      t: +c.t.toFixed(2),
      hit: c.hit,
    };
    e.charge = null;
    spawnChargeImpact(x, z);
    if (!c.hit) cam.shake = Math.max(cam.shake, .16);
  }
}

/* 起手时的冲锋道：一条橙色长条，锁方向不锁落点，玩家能读出来往哪冲。 */
function spawnChargeLane(e) {
  const aim = e.chargeAim;
  if (!aim) return;
  const len = 8.6;
  const geo = new THREE.PlaneGeometry(1.55, len);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({
    color: 0xff9a44, transparent: true, opacity: .24,
    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
  });
  const m = new THREE.Mesh(geo, mat);
  const cx = e.group.position.x + aim.x * len * .5;
  const cz = e.group.position.z + aim.z * len * .5;
  m.position.set(cx, world.groundHeight(cx, cz) + .055, cz);
  m.rotation.y = Math.atan2(aim.x, aim.z);
  world.group.add(m);
  let t = 0;
  effects.push((dt) => {
    t += dt;
    mat.opacity = .24 * Math.max(0, 1 - t / .62);
    if (t >= .62) {
      world.group.remove(m);
      geo.dispose();
      mat.dispose();
      return false;
    }
    return true;
  });
}

function spawnChargeDust(x, z) {
  const gy = world.groundHeight(x, z);
  const count = 6;
  const geo = new THREE.BufferGeometry();
  const p = new Float32Array(count * 3);
  const vel = [];
  for (let i = 0; i < count; i++) {
    p[i * 3] = x + (Math.random() - .5) * .5;
    p[i * 3 + 1] = gy + .12 + Math.random() * .3;
    p[i * 3 + 2] = z + (Math.random() - .5) * .5;
    const a = Math.random() * Math.PI * 2;
    vel.push(new THREE.Vector3(Math.cos(a) * .9, .7 + Math.random() * 1.1, Math.sin(a) * .9));
  }
  geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const mat = new THREE.PointsMaterial({
    color: 0xb8a06a, size: .17, transparent: true, opacity: .55,
    blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const pts = new THREE.Points(geo, mat);
  world.group.add(pts);
  let t = 0;
  effects.push((dt) => {
    t += dt;
    const arr = geo.attributes.position.array;
    for (let i = 0; i < count; i++) {
      vel[i].y -= 3.2 * dt;
      arr[i * 3] += vel[i].x * dt;
      arr[i * 3 + 1] += vel[i].y * dt;
      arr[i * 3 + 2] += vel[i].z * dt;
    }
    geo.attributes.position.needsUpdate = true;
    mat.opacity = Math.max(0, .55 - t * 1.8);
    if (t > .32) {
      world.group.remove(pts);
      geo.dispose();
      mat.dispose();
      return false;
    }
    return true;
  });
}

function spawnChargeImpact(x, z) {
  const gy = world.groundHeight(x, z);
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(1.0, 1.3, 40),
    new THREE.MeshBasicMaterial({
      color: 0xffa04a, transparent: true, opacity: .62,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(x, gy + .06, z);
  world.group.add(ring);
  let t = 0;
  effects.push((dt) => {
    t += dt;
    const k = Math.min(1, t / .45);
    ring.scale.setScalar(1 + k * 2.8);
    ring.material.opacity = .62 * (1 - k);
    if (t >= .45) {
      ring.visible = false;
      ring.parent?.remove(ring);
      ring.geometry.dispose();
      ring.material.dispose();
      return false;
    }
    return true;
  });
  spawnChargeDust(x, z);
}

/* 药谷远程：在玩家脚下落一圈毒瘴，0.8s 后判定；走开就躲掉。 */
function enemyCastPool(e) {
  const px = player.pos.x;
  const pz = player.pos.z;
  const gy = world.groundHeight(px, pz);
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(1.7, 2.0, 40),
    new THREE.MeshBasicMaterial({
      color: 0x8fe07a, transparent: true, opacity: .55,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(px, gy + .06, pz);
  world.group.add(ring);
  let t = 0;
  let hit = false;
  effects.push((dt) => {
    t += dt;
    const k = Math.min(1, t / .8);
    ring.scale.setScalar(1 + k * .16);
    ring.material.opacity = .55 * (1 - k);
    if (t >= .8 && !hit) {
      hit = true;
      if (Math.hypot(player.pos.x - px, player.pos.z - pz) < 2.15) {
        damagePlayer(Math.max(1, Math.round(e.damage * .85)));
      }
      ring.visible = false;
      ring.parent?.remove(ring);
      ring.geometry.dispose();
      ring.material.dispose();
    }
  });
}
/* 剑魂二相：以自身为圆心的剑雨，1.15s 内扩到 7m，站里面吃 1.25 倍伤害。 */
/* 药王二相：瘴爆三连，三圈错开落点，靠走位找空档。 */
function spawnMiasmaBurst(e) {
  const cx = e.group.position.x;
  const cz = e.group.position.z;
  const spots = [[0, 0], [-4.2, 2.8], [4.2, 2.8]];
  spots.forEach(([ox, oz]) => {
    const x = cx + ox;
    const z = cz + oz;
    const gy = world.groundHeight(x, z);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.8, 2.2, 40),
      new THREE.MeshBasicMaterial({
        color: 0x6aff8a, transparent: true, opacity: .55,
        blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
      })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(x, gy + .07, z);
    world.group.add(ring);
    let t = 0;
    let hit = false;
    effects.push((dt) => {
      t += dt;
      const k = Math.min(1, t / 1.15);
      ring.scale.setScalar(1 + k * 1.4);
      ring.material.opacity = .55 * (1 - k);
      if (t >= 1.15 && !hit) {
        hit = true;
        if (e.alive && Math.hypot(player.pos.x - x, player.pos.z - z) < 4.2) {
          damagePlayer(Math.max(1, Math.round(e.damage * 1.15)));
        }
        ring.visible = false;
        ring.parent?.remove(ring);
        ring.geometry.dispose();
        ring.material.dispose();
      }
    });
  });
}
function spawnBossBurst(e) {
  if (e.specialStyle === 'miasma') { spawnMiasmaBurst(e); return; }
  const x = e.group.position.x;
  const z = e.group.position.z;
  const gy = world.groundHeight(x, z);
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(1.2, 1.5, 48),
    new THREE.MeshBasicMaterial({
      color: 0xff3018, transparent: true, opacity: .6,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(x, gy + .08, z);
  world.group.add(ring);
  let t = 0;
  let hit = false;
  effects.push((dt) => {
    t += dt;
    const k = Math.min(1, t / 1.15);
    ring.scale.setScalar(1 + k * 5.5);
    ring.material.opacity = .6 * (1 - k);
    if (t >= 1.15 && !hit) {
      hit = true;
      if (Math.hypot(player.pos.x - x, player.pos.z - z) < 7.2) {
        damagePlayer(Math.max(1, Math.round(e.damage * 1.25)));
      }
      cam.shake = Math.max(cam.shake, .42);
      ring.visible = false;
      ring.parent?.remove(ring);
      ring.geometry.dispose();
      ring.material.dispose();
    }
  });
}
function resolveEnemyAttack(e) {
  const atk = e.pending || { kind: 'melee', mult: 1 };
  e.pending = null;
  if (atk.kind === 'melee') enemyMelee(e, atk.mult);
  else if (atk.kind === 'dash') enemyDash(e, atk.mult);
  else if (atk.kind === 'lunge') enemyDash(e, atk.mult);
  else if (atk.kind === 'pounce') enemyPounce(e, atk.mult);
  else if (atk.kind === 'charge') enemyCharge(e, atk.mult);
  else if (atk.kind === 'ranged') enemyCastPool(e);
  if (e.telegraph) e.telegraph.visible = false;
  e.aura.intensity = e.baseAura;
  e.eye.scale.copy(e.baseEye);
  /* 精英二段：一段命中后隔 .4s 再起手；远程精英是双毒池。 */
  if (atk.kind !== 'special' && atk.kind !== 'charge' && e.elite && e.comboStage < e.comboMax - 1) {
    e.comboStage++;
    e.comboKind = atk.kind;
    e.comboT = atk.kind === 'ranged' ? .42 : .4;
  } else {
    e.comboStage = 0;
    e.comboKind = null;
    e.comboT = 0;
  }
}


function updateEnemies(t, dt) {
  for (const e of world.enemies) {
    if (!e.alive) continue;
    e.hitT = Math.max(0, e.hitT - dt);
    e.staggerT = Math.max(0, e.staggerT - dt);
    e.guardBreakT = Math.max(0, e.guardBreakT - dt);
    e.guardBlockCd = Math.max(0, e.guardBlockCd - dt);
    e.guardTurnLockT = Math.max(0, e.guardTurnLockT - dt);
    if (e.boss && !e.phase2 && e.hp <= e.maxHp * .5) {
      e.phase2 = true;
      sfx('boss', e.group.position);
      toast(`${e.name || '守关者'} · 二相`);
      e.speed *= 1.35;
      e.damage = Math.round(e.damage * 1.25);
      e.reach += .4;
      const p2 = e.specialStyle === 'miasma'
        ? { aura: 0x4aff8a, eye: 0xaaffc0, emissive: 0x1aff5a }
        : { aura: 0xff2a0e, eye: 0xff1800, emissive: 0xff2208 };
      e.baseAura = 36;
      e.aura.color.setHex(p2.aura);
      e.aura.intensity = 36;
      e.eye.material.color.setHex(p2.eye);
      e.specialCd = 1.0;
      e.attackT = Math.min(e.attackT, .4);
      e.windupT = 0;
      e.pending = null;
      e.comboT = 0;
      e.comboKind = null;
      e.comboStage = 0;
      if (e.telegraph) e.telegraph.visible = false;
      e.group.traverse((o) => {
        if (!o.isMesh) return;
        (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => {
          if (m.emissive) m.emissive.setHex(p2.emissive);
        });
      });
      cam.shake = Math.max(cam.shake, .5);
      flashScreen(.2);
    }
    if (e.charge) {
      stepEnemyCharge(e, dt);
      continue;
    }
    if (e.pounce) {
      const p = e.pounce;
      p.t += dt;
      const k = Math.min(1, p.t / p.dur);
      const x = p.fx + (p.tx - p.fx) * k;
      const z = p.fz + (p.tz - p.fz) * k;
      const gy = world.groundHeight(x, z);
      e.group.position.set(x, gy + .18 + Math.sin(Math.PI * k) * 1.35, z);
      e.group.rotation.y = Math.atan2(p.tx - p.fx, p.tz - p.fz);
      if (k >= 1) {
        e.pounce = null;
        e.group.position.y = gy + .18;
        if (Math.hypot(player.pos.x - x, player.pos.z - z) < 2.1) {
          damagePlayer(Math.max(1, Math.round(e.damage * p.mult)));
          cam.shake = Math.max(cam.shake, .3);
        }
        spawnPounceRing(x, z);
      }
      continue;
    }
    const d = distanceTo(e.group.position);
    const homeDx = e.baseX - e.group.position.x;
    const homeDz = e.baseZ - e.group.position.z;
    let tx = e.baseX + Math.sin(t * .6 + e.phase) * 1.5;
    let tz = e.baseZ + Math.cos(t * .45 + e.phase) * 1.2;
    /* 灵龛是安全区：普通/精英妖影不往灯下追；Boss 不受此限，
       否则塔前灵龛会把守关者永久锁在安全区外。 */
    const shrineSafe = !e.boss && world.shrines.some((s) =>
      Math.hypot(e.group.position.x - s.x, e.group.position.z - s.z) < 7.5);
    /* 群怪联动：同 pack 的任意一只被激活，整组一起上。 */
    const packAggro = !!e.pack && world.enemies.some((o) =>
      o !== e && o.alive && o.pack === e.pack && distanceTo(o.group.position) < o.aggro);
    const aggro = (d < e.aggro || packAggro) && !shrineOpen && !dying && !shrineSafe;
    e.attackT = Math.max(0, e.attackT - dt);
    e.comboT = Math.max(0, e.comboT - dt);
    e.specialCd = Math.max(0, e.specialCd - dt);
    let busy = false;

    if (e.windupT > 0) {
      busy = true;
      e.windupT -= dt;
      const k = 1 - Math.max(0, e.windupT) / Math.max(.001, e.windupDur);
      if (e.telegraph) {
        e.telegraph.visible = true;
        e.telegraph.material.opacity = .12 + k * .55;
        e.telegraph.scale.setScalar((e.reach / 1.5) * (.8 + k * .9));
      }
      e.aura.intensity = e.baseAura * (1 + k * 1.6);
      e.eye.scale.set(e.baseEye.x * (1 + k * .4), e.baseEye.y * (1 + k * .4), 1);
      if (e.windupT <= 0) resolveEnemyAttack(e);
    } else {
      if (e.telegraph) e.telegraph.visible = false;
      e.aura.intensity = e.baseAura;
      e.eye.scale.copy(e.baseEye);
      if (e.elite && e.comboKind && e.comboT <= 0 && e.staggerT <= 0) {
        startEnemyWindup(e, e.comboKind, e.comboStage ? .3 : .36, .68);
        if (e.comboStage > 0) {
          floatLabel(e.group.position.clone().add(new THREE.Vector3(0, 2.8, 0)), '二 段', 'combo', 2600);
          spawnEnemyCueRing(e);
        }
        busy = true;
      }
    }
    if (e.comboT > 0) busy = true;

    /* 二相剑魂：每 6.5s 一次剑雨，和近身重击区分开。 */
    if (!busy && aggro && e.staggerT <= 0 && e.boss && e.phase2 && e.specialCd <= 0 && d < 13) {
      startEnemyWindup(e, 'special', 1.15, 1.25);
      spawnBossBurst(e);
      sfx('boss', e.group.position);
      e.specialCd = 6.5;
      busy = true;
    }

    if (!busy && aggro && e.staggerT <= 0 && e.attackT <= 0) {
      const bh = e.behavior || 'pack';
      if (bh === 'ranged' || bh === 'elite-ranged') {
        if (d < 11) {
          startEnemyWindup(e, 'ranged', e.elite ? .78 : .66, 1);
          e.attackT = e.elite ? 2.2 : 2.6;
          busy = true;
        }
      } else if (bh === 'dash' || bh === 'elite-dash') {
        if (d < 7.5) {
          startEnemyWindup(e, 'dash', e.elite ? .5 : .38, 1);
          e.attackT = e.elite ? 1.8 : 1.5;
          busy = true;
        }
      } else if (bh === 'elite-charge') {
        /* 守药兽：先亮冲锋道，再沿锁定的直线冲过去；和剑侍的贴脸双突进分开。 */
        if (d > 1.6 && d < 9.5) {
          const dx = player.pos.x - e.group.position.x;
          const dz = player.pos.z - e.group.position.z;
          const inv = 1 / Math.max(.001, Math.hypot(dx, dz));
          e.chargeAim = { x: dx * inv, z: dz * inv };
          startEnemyWindup(e, 'charge', .62, 1.35);
          spawnChargeLane(e);
          sfx('charge', e.group.position);
          e.attackT = 2.8;
          busy = true;
        }
      } else if (bh === 'lunge') {
        /* 幼兽：不是直线突进，而是短距飞扑；落地有独立冲击圈。 */
        if (d > 1.3 && d < 6.5) {
          startEnemyWindup(e, 'pounce', .5, 1.15);
          e.attackT = 2.0;
          busy = true;
        } else if (d <= 1.3) {
          startEnemyWindup(e, 'melee', .3, 1);
          e.attackT = 1.3;
          busy = true;
        }
      } else if (bh === 'guard') {
        if (d < e.reach + 1.2) {
          startEnemyWindup(e, 'melee', .55, 1.2);
          e.attackT = 2.1;
          busy = true;
        }
      } else if (bh === 'elite') {
        if (d < e.reach + .8) {
          startEnemyWindup(e, 'melee', .58, 1.1);
          e.attackT = 1.9;
          busy = true;
        }
      } else if (bh === 'skirmish') {
        if (d < e.reach + .6) {
          startEnemyWindup(e, 'melee', .32, 1.05);
          e.attackT = 1.6;
          busy = true;
        }
      } else if (d < e.reach + .6) {
        startEnemyWindup(e, 'melee', e.boss ? .7 : .3, e.boss ? 1.2 : 1);
        e.attackT = e.boss ? 1.8 : 1.4;
        busy = true;
      }
    }

    if (!busy && aggro) {
      const dx = player.pos.x - e.group.position.x;
      const dz = player.pos.z - e.group.position.z;
      const inv = 1 / Math.max(.001, d);
      const bh = e.behavior || 'pack';
      if (bh === 'ranged' || bh === 'elite-ranged') {
        if (d < 4.6) {
          tx = e.group.position.x - dx * inv * 3;
          tz = e.group.position.z - dz * inv * 3;
        } else if (d > 9) {
          tx = player.pos.x;
          tz = player.pos.z;
        } else {
          const side = Math.sin(t * .7 + e.phase);
          tx = e.group.position.x - dz * inv * 1.8 * side;
          tz = e.group.position.z + dx * inv * 1.8 * side;
        }
      } else if (bh === 'pack') {
        /* 包夹：每只绕玩家侧后方，不挤在同一点。 */
        const side = Math.sin(t * .55 + e.phase) * 2.4;
        tx = player.pos.x - dz * inv * side;
        tz = player.pos.z + dx * inv * side;
      } else if (bh === 'skirmish') {
        const side = Math.sin(t * .9 + e.phase) * 1.4;
        tx = player.pos.x - dx * inv * 3.2 - dz * inv * side;
        tz = player.pos.z - dz * inv * 3.2 + dx * inv * side;
      } else if (bh === 'dash' || bh === 'elite-dash') {
        if (d > e.reach + 1.0) {
          tx = player.pos.x;
          tz = player.pos.z;
        } else {
          tx = e.group.position.x;
          tz = e.group.position.z;
        }
      } else if (bh === 'elite-charge') {
        /* 在冲锋射程内停住，等起手；太远才靠近。 */
        if (d > 8.5) {
          tx = player.pos.x;
          tz = player.pos.z;
        } else {
          tx = e.group.position.x;
          tz = e.group.position.z;
        }
      } else if (bh === 'lunge') {
        /* 幼兽停在 6.2m 外等扑击冷却，不贴脸。 */
        if (d > 6.2) {
          tx = player.pos.x;
          tz = player.pos.z;
        } else {
          tx = e.group.position.x;
          tz = e.group.position.z;
        }
      } else {
        tx = player.pos.x;
        tz = player.pos.z;
      }
    } else if (!aggro && Math.hypot(homeDx, homeDz) > .2) {
      tx = e.baseX;
      tz = e.baseZ;
    }
    const stop = e.boss ? 2.2 : e.elite ? 1.5 : 1.1;
    if (busy || e.staggerT > 0) {
      tx = e.group.position.x;
      tz = e.group.position.z;
    }
    let moved = false;
    if (!busy && (d > stop || !aggro)) {
      const dx = tx - e.group.position.x;
      const dz = tz - e.group.position.z;
      const len = Math.hypot(dx, dz);
      if (len > .05) {
        moved = true;
        const sp = aggro ? e.speed : .45;
        e.group.position.x += (dx / len) * sp * dt;
        e.group.position.z += (dz / len) * sp * dt;
      }
    }
    /* 有骨骼就走真动画；没 clip 的旧模型才退回原来的整体上下摆动。 */
    if (e.mixer) {
      e.mixer.update(dt);
      if (e.walkAction) {
        const next = moved && e.staggerT <= 0 ? e.walkAction : e.idleAction;
        if (next && e.animAction !== next) {
          const prev = e.animAction;
          next.reset().setEffectiveWeight(1).play();
          if (prev) prev.crossFadeTo(next, .18, false); else next.fadeIn(.18);
          e.animAction = next;
        }
      }
    }
    const bob = e.mixer ? Math.sin(t * 1.2 + e.phase) * .03 : Math.sin(t * 2.1 + e.phase) * .12;
    e.group.position.y = world.groundHeight(e.group.position.x, e.group.position.z) + .18 + bob;
    const faceYaw = Math.atan2(player.pos.x - e.group.position.x, player.pos.z - e.group.position.z);
    if (e.behavior === 'guard') {
      /* 骨卫转身慢：绕后窗口来自朝向，而不是无敌帧。 */
      if (e.staggerT <= 0 && e.guardTurnLockT <= 0) {
        let dy = ((faceYaw - e.group.rotation.y + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
        const turn = 2.2 * dt;
        e.group.rotation.y += Math.max(-turn, Math.min(turn, dy));
      }
    } else {
      e.group.rotation.y = faceYaw;
    }
    e.group.traverse((o) => {
      if (!o.isMesh) return;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      const base = e.boss ? (e.phase2 ? 1.8 : .5) : e.elite ? .9 : .8;
      mats.forEach((m) => { if (m.emissive) m.emissiveIntensity = e.hitT > 0 ? 3.4 : base; });
    });
    e.eye.material.opacity = .45 + Math.sin(t * 4 + e.phase) * .18 + (d < 8 ? .2 : 0);
  }
  updateBossBar();
}

function updateCamera(dt) {
  const target = new THREE.Vector3(player.pos.x, player.pos.y + 1.5, player.pos.z);
  const dist = cam.dist;
  const desired = new THREE.Vector3(
    target.x + Math.sin(cam.yaw) * Math.cos(cam.pitch) * dist,
    target.y + Math.sin(cam.pitch) * dist,
    target.z + Math.cos(cam.yaw) * Math.cos(cam.pitch) * dist
  );
  /* 弹簧臂：从角色到相机采样地形，坡挡住视线就把相机抬过去。
     只夹相机脚下高度不够——药谷的洼地会把角色整个埋在坡后面。 */
  for (let i = 1; i <= 7; i++) {
    const t = i / 7;
    const sx = target.x + (desired.x - target.x) * t;
    const sz = target.z + (desired.z - target.z) * t;
    const sy = target.y + (desired.y - target.y) * t;
    const gh = world.groundHeight(sx, sz) + .55;
    if (gh > sy) desired.y += (gh - sy) / Math.max(.2, t);
  }
  const minY = world.groundHeight(desired.x, desired.z) + .75;
  desired.y = Math.max(desired.y, minY);
  /* 石头/树也会挡镜头：沿视线取样，撞到就把相机往角色方向收。 */
  for (let pass = 0; pass < 3; pass++) {
    let blocked = 0;
    for (let i = 3; i <= 8; i++) {
      const t = i / 8;
      const sx = target.x + (desired.x - target.x) * t;
      const sz = target.z + (desired.z - target.z) * t;
      for (const c of world.colliders) {
        if (!c.r || c.r < .55) continue;
        const dx = sx - c.x;
        const dz = sz - c.z;
        if (dx * dx + dz * dz < (c.r + .5) * (c.r + .5)) { blocked = t; break; }
      }
      if (blocked) break;
      for (const en of world.enemies) {
        if (!en.alive) continue;
        const rr = en.boss ? 2.2 : en.elite ? 1.6 : 1.1;
        const dx = sx - en.group.position.x;
        const dz = sz - en.group.position.z;
        if (dx * dx + dz * dz < rr * rr) { blocked = t; break; }
      }
      if (blocked) break;
    }
    if (!blocked) break;
    const k = Math.max(.32, blocked - .18);
    desired.x = target.x + (desired.x - target.x) * k;
    desired.z = target.z + (desired.z - target.z) * k;
    desired.y = target.y + (desired.y - target.y) * Math.max(.55, k);
    desired.y = Math.max(desired.y, world.groundHeight(desired.x, desired.z) + .75);
  }
  /* 收得再近也要留出肩后距离，别把镜头塞进角色后脑。 */
  {
    const dx = desired.x - target.x;
    const dz = desired.z - target.z;
    const d = Math.hypot(dx, dz);
    if (d < 2.6 && d > .001) {
      desired.x = target.x + (dx / d) * 2.6;
      desired.z = target.z + (dz / d) * 2.6;
      desired.y = Math.max(desired.y, target.y + .55);
    }
  }
  const k = 1 - Math.exp(-7.5 * dt);
  cam.pos.lerp(desired, k);
  cam.target.lerp(target, k);
  if (cam.shake > 0) {
    cam.shake = Math.max(0, cam.shake - dt * 1.8);
    cam.pos.x += (Math.random() - .5) * cam.shake * .18;
    cam.pos.y += (Math.random() - .5) * cam.shake * .12;
  }
  camera.position.copy(cam.pos);
  camera.lookAt(cam.target);
  if (camFill) {
    /* 镜头补光要往下压一点：纯水平的话，朝上的地面几乎收不到光，
       近处地面还是黑的。forward*9 再往下 7，等于斜着扫过脚前这一片。 */
    const fwd = new THREE.Vector3();
    camera.getWorldDirection(fwd);
    camFill.position.copy(camera.position);
    camFill.target.position.copy(camera.position).add(fwd.multiplyScalar(9));
    camFill.target.position.y -= 7;
    camFill.target.updateMatrixWorld();
  }
}

/* ------------------------------ 回山门 ------------------------------ */

function queueRewards() {
  if (rewardQueued) return;
  rewardQueued = true;
  try {
    const herbs = Math.min(6, saveData.stats.herbs || 0);
    const kills = saveData.stats.kills || 0;
    queueOuterReward({
      victory: kills >= 3,
      diff: { outer: { lingshi: 2, wu: 0 } },
      kills,
      items: {
        herb: herbs,
        blood: kills >= 6 ? 1 : 0,
        hide: kills >= 10 ? 1 : 0,
        bone: kills >= 14 ? 1 : 0,
      },
    });
  } catch {}
}

function goHome() {
  saveNow();
  queueRewards();
  if (EMBEDDED) {
    try {
      window.parent.postMessage({
        type: 'backhill:game-return',
        game: 'grove',
        summary: {
          map: currentMapId,
          kills: saveData.stats.kills,
          herbs: saveData.stats.herbs,
          intent: saveData.stats.intent,
          deaths: saveData.stats.deaths,
        },
      }, location.origin);
      return;
    } catch {}
  }
  location.href = './index.html';
}

/* ------------------------------ 循环 ------------------------------ */

let last = performance.now();
let lightCullT = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const rawDt = Math.min(.05, (now - last) / 1000 || 1 / 60);
  last = now;
  if (window.__pauseRender) return;
  if (hitStop > 0) hitStop = Math.max(0, hitStop - rawDt);
  const dt = hitStop > 0 ? rawDt * .16 : rawDt;
  const t = now / 1000;

  if (ready && !switching) {
    updatePlayer(dt);
    updateEnemies(t, dt);
    updateNearest();
    if (!window.__freeCam) updateCamera(dt);
    sunFollow(player.pos.x, player.pos.z);
    /* 只让玩家附近的灯与妖气参与光照，远处的点光源关掉。 */
    lightCullT -= dt;
    if (lightCullT <= 0) {
      lightCullT = .3;
      for (const l of world.lanternLights) {
        l.light.visible = Math.hypot(player.pos.x - l.x, player.pos.z - l.z) < 26;
      }
      for (const e of world.enemies) {
        if (e.alive) e.aura.visible = distanceTo(e.group.position) < 34;
      }
    }
    updateRegion();
    updateObjective(dt);
    drawMinimap();
    for (const u of world.updaters) u(t, dt);
    for (let i = effects.length - 1; i >= 0; i--) if (!effects[i](dt)) effects.splice(i, 1);
  }
  if (grade) grade.uniforms.uTime.value = t;
  if (bokeh) {
    const d = camera.position.distanceTo(player.group.position);
    bokeh.uniforms.focus.value = THREE.MathUtils.lerp(bokeh.uniforms.focus.value, Math.max(2.0, d), .12);
  }
  sampleQuality(rawDt);
  if (ready) updateShaftDepth();
  if (ready) composer.render();
}
requestAnimationFrame(frame);

/* ------------------------------ 启动 ------------------------------ */

async function waitForStart() {
  loadingEl.classList.add('ready');
  await new Promise((resolve) => {
    const begin = (e) => {
      if (e instanceof KeyboardEvent && (e.metaKey || e.ctrlKey || e.altKey)) return;
      window.removeEventListener('keydown', begin, true);
      loadingEl.removeEventListener('pointerdown', begin, true);
      resolve();
    };
    window.addEventListener('keydown', begin, true);
    loadingEl.addEventListener('pointerdown', begin, true);
  });
}

async function init() {
  /* 减面后的黑面具角色：57k 面，保留 Mixamo 骨架、裙摆三层骨和待机/行走片段。 */
  const hero = await loadGLTF('models/heromask-lite.glb');
  setupPlayer(hero);
  updateVitals();
  updateIntent();

  const startMap = MAPS[QUERY.get('map')] ? QUERY.get('map') : (MAPS[saveData.map] ? saveData.map : 'wuling');
  const startShrine = QUERY.get('shrine') || null;
  await enterMap(startMap, { initial: true, shrine: startShrine });

  loadingEl.classList.add('ready');
  if (loadLabel) loadLabel.textContent = '山门已开';
  await waitForStart();
  loadingEl.classList.add('gone');
  ready = true;
  startAmbience(startMap);
  if (IS_TOUCH) setupTouch();
  showMapTitle();
  updateStateUI();
  toast('后山秘境 · 循灯而行');

  if (EMBEDDED) {
    const homeBtn = $('#btn-home');
    homeBtn?.classList.add('show');
    homeBtn?.addEventListener('click', goHome);
  }
  const soundBtn = $('#btn-sound');
  const readAudioSettings = () => {
    try { return JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}') || {}; } catch { return {}; }
  };
  const soundState = readAudioSettings().sound === false;
  setAmbienceMuted(soundState);
  if (soundBtn) {
    if (ambience.disabled) {
      soundBtn.textContent = '音 · 关';
      soundBtn.title = 'q=low 已关闭音频（?audio=1 可强制开启）';
      soundBtn.disabled = true;
    } else {
      soundBtn.textContent = soundState ? '音 · 关' : '音 · 开';
      soundBtn.addEventListener('click', () => {
        ambience.muted = !ambience.muted;
        setAmbienceMuted(ambience.muted);
        saveAudioSettings({ sound: !ambience.muted });
        soundBtn.textContent = ambience.muted ? '音 · 关' : '音 · 开';
        if (!ambience.muted) startAmbience(currentMapId || 'wuling');
      });
    }
  }
}

init().catch((e) => {
  console.error(e);
  if (errEl) {
    errEl.style.display = 'block';
    errEl.textContent = String(e.stack || e);
  }
  if (loadLabel) loadLabel.textContent = '载入失败';
});

/* 调试口：截图与回归脚本用 */
window.__realm = {
  THREE,
  get ready() { return ready; },
  scene,
  camera,
  renderer,
  composer,
  player,
  get quality() { return quality; },
  get missingAssets() { return getMissingAssets(); },
  get audio() { return getAudioState(); },
  get gates() {
    return world.interactables.filter((i) => i.gateId).map((i) => ({
      id: i.gateId,
      map: currentMapId,
      kind: i.kind,
      x: +i.x.toFixed(2),
      z: +i.z.toFixed(2),
      open: gateIsOpen(i),
      met: gateLockMet(i),
      type: i.lock?.type || null,
      need: i.lock?.need || 0,
      have: i.lock?.type === 'herbs' ? herbCount() : i.lock ? (gateLockMet(i) ? 1 : 0) : 0,
      label: gatePrompt(i),
    }));
  },
  get wetStones() {
    let count = 0;
    let min = 9;
    let max = 0;
    world.group.traverse((o) => {
      if (!o.isMesh || !o.userData.wetStone) return;
      count++;
      const r = o.material?.roughness ?? 0;
      min = Math.min(min, r);
      max = Math.max(max, r);
    });
    return { count, minRough: count ? +min.toFixed(2) : 0, maxRough: count ? +max.toFixed(2) : 0 };
  },
  get enemyAI() {
    return world.enemies.map((e) => ({
      id: e.id,
      kind: e.kind,
      behavior: e.behavior,
      specialStyle: e.specialStyle,
      elite: !!e.elite,
      boss: !!e.boss,
      alive: e.alive,
      hp: e.hp,
      maxHp: e.maxHp,
      d: +distanceTo(e.group.position).toFixed(2),
      windupT: +e.windupT.toFixed(2),
      windupDur: e.windupDur,
      comboStage: e.comboStage,
      comboMax: e.comboMax,
      comboT: +e.comboT.toFixed(2),
      telegraphColor: e.telegraph && e.telegraph.visible ? '#' + e.telegraph.material.color.getHexString() : '',
      phase2: !!e.phase2,
      specialCd: +e.specialCd.toFixed(2),
      attackT: +e.attackT.toFixed(2),
      pounceT: e.pounce ? +e.pounce.t.toFixed(2) : 0,
      chargeT: e.charge ? +e.charge.t.toFixed(2) : 0,
      charging: !!e.charge,
      chargeCount: e.chargeCount,
      chargeHits: e.chargeHits,
      lastCharge: e.lastCharge || null,
      pending: e.pending?.kind || '',
      guardBreakT: +e.guardBreakT.toFixed(2),
      guardBlocks: e.guardBlocks,
      guardBreaks: e.guardBreaks,
      guardLastSfx: e.guardLastSfx,
      facing: +e.group.rotation.y.toFixed(2),
      front: +((player.pos.x - e.group.position.x) * Math.sin(e.group.rotation.y)
        + (player.pos.z - e.group.position.z) * Math.cos(e.group.rotation.y)).toFixed(2),
    }));
  },
  testSfx(name, x = 0, y = 1, z = 0) { return sfx(name, new THREE.Vector3(x, y, z)); },
  debugAttack() {
    if (QUERY.get('debug') !== '1') return false;
    attack();
    return true;
  },
  debugDodge() {
    if (QUERY.get('debug') !== '1') return false;
    player.dashCd = 0;
    dodge();
    return true;
  },
  debugCastQi() {
    if (QUERY.get('debug') !== '1') return false;
    player.skillCd = 0;
    player.qi = Math.max(player.qi, 30);
    castQi();
    return true;
  },
  debugCombo(n = 3, hold = .72) {
    if (QUERY.get('debug') !== '1') return false;
    player.combo = Math.max(1, Math.min(3, n | 0));
    player.comboT = hold;
    updateComboHud();
    return true;
  },
  debugCharge(id) {
    if (QUERY.get('debug') !== '1') return false;
    const e = world.enemies.find((x) => x.id === id && x.alive);
    if (!e) return false;
    const dx = player.pos.x - e.group.position.x;
    const dz = player.pos.z - e.group.position.z;
    const d = Math.hypot(dx, dz) || 1;
    e.chargeAim = { x: dx / d, z: dz / d };
    startEnemyWindup(e, 'charge', .2, 1.35);
    spawnChargeLane(e);
    e.attackT = Math.max(e.attackT, 2.8);
    return true;
  },
  /* 不走渲染，按固定 50ms 步进把一次冲锋跑完，取确定性落点/命中。 */
  debugChargeSim(id) {
    if (QUERY.get('debug') !== '1') return null;
    const e = world.enemies.find((x) => x.id === id && x.alive);
    if (!e) return null;
    const dx = player.pos.x - e.group.position.x;
    const dz = player.pos.z - e.group.position.z;
    const d = Math.hypot(dx, dz) || 1;
    e.chargeAim = { x: dx / d, z: dz / d };
    const hp0 = player.hp;
    const hits0 = e.chargeHits;
    enemyCharge(e, 1.35);
    let steps = 0;
    while (e.charge && steps < 30) {
      stepEnemyCharge(e, .05);
      steps++;
    }
    return {
      steps,
      last: e.lastCharge,
      hits: e.chargeHits - hits0,
      hpLost: hp0 - player.hp,
      d: +Math.hypot(player.pos.x - e.group.position.x, player.pos.z - e.group.position.z).toFixed(2),
    };
  },
  /* 给截图补一个新鲜的二段 cue（真实触发路径已由 debugEliteCombo 验证）。 */
  debugCue(id) {
    if (QUERY.get('debug') !== '1') return false;
    const e = world.enemies.find((x) => x.id === id && x.alive);
    if (!e) return false;
    floatLabel(e.group.position.clone().add(new THREE.Vector3(0, 2.8, 0)), '二 段', 'combo', 3200, true);
    spawnEnemyCueRing(e);
    return true;
  },
  /* 给截图补一次瘴气跳伤飘字/绿泡。 */
  debugMiasmaTick() {
    if (QUERY.get('debug') !== '1') return false;
    const hz = currentMap?.hazardAt ? currentMap.hazardAt(player.pos.x, player.pos.z) : 0;
    floatLabel(player.pos.clone().add(new THREE.Vector3(0, 1.9, 0)), '瘴 -1', 'poison', 3200, true);
    spawnMiasmaPuff(player.pos.x, player.pos.z, Math.max(.4, hz));
    return true;
  },
  /* 直接把精英推到「二段待起手」，用于验证二段 cue。 */
  debugEliteCombo(id) {
    if (QUERY.get('debug') !== '1') return false;
    const e = world.enemies.find((x) => x.id === id && x.alive && x.elite);
    if (!e) return false;
    e.comboStage = Math.max(1, e.comboStage || 0);
    e.comboKind = e.behavior === 'elite-ranged' ? 'ranged' : 'dash';
    e.comboT = 0;
    e.attackT = 0;
    e.windupT = 0;
    e.pending = null;
    e.staggerT = 0;
    return true;
  },
  debugKill(id) {
    if (QUERY.get('debug') !== '1') return false;
    const e = world.enemies.find((x) => x.id === id && x.alive);
    if (!e) return false;
    killEnemy(e);
    return true;
  },
  get map() { return currentMapId; },
  get mapModule() { return currentMap; },
  groundHeight: (x, z) => world.groundHeight(x, z),
  get shrines() { return world.shrines; },
  get enemies() { return world.enemies; },
  get interactables() { return world.interactables; },
  enterMap,
  teleport(x, z, yaw = 0) {
    player.pos.set(x, world.groundHeight(x, z), z);
    player.group.position.copy(player.pos);
    cam.yaw = yaw;
    cam.pos.set(x + Math.sin(yaw) * 7, player.pos.y + 2.8, z + Math.cos(yaw) * 7);
  },
  openNearest: useNearest,
  freeCam(x, y, z, tx, ty, tz) {
    window.__freeCam = true;
    camera.position.set(x, y, z);
    camera.lookAt(new THREE.Vector3(tx, ty, tz));
  },
  releaseCam() { window.__freeCam = false; },
  toggleQuality: () => applyTier((quality.tier + 1) % 3),
  metalTestBall: (x, y, z) => addMetalTestBall(x, y, z),
};
