/* 《灵墟 · 后山秘境》—— 纯代码 three.js 第一人称五景
 * 五处地点：后山·山坳 / 心渊·守塔人 / 雾林·听雾 / 烬灯·长明 / 后山深处·石阵
 * 每景 4 个可发现观景点（sj_<key>_<n>），20 处共入同一本命簿（life.obs）。
 * 几何、贴图、天空、水面、粒子、音效全部程序化生成；不加载任何外部模型/贴图/音频。
 * 文件名 shijing.* 为历史原因保留；页面与数据均为「后山秘境」。
 *
 * 本文件只做「场景与游玩」：相机/输入/碰撞/观景点/观景笺/观景录/存档入账/切景/调试钩子。
 * 每景的造型在 ./shijing/backmount.js；公共部件在 kit.js / props.js / fx.js。
 */
import * as THREE from 'three';
import { SCENES, SCENE_BY_ID, ALL_POINTS } from './shijing/data.js';
import { buildBack, buildAbyss, buildGrove, buildBurn, buildDeep } from './shijing/backmount.js';
import { see, seenAt } from './observe.js';
import * as life from './life.js';
import { SAVE_KEY } from './save-keys.js';
import { SHARED_TEX } from './shijing/tex.js';
import { createAudio } from './shijing/audio.js';
import * as bgm from './bgm.js';
import * as explore from './shijing/explore.js';
import * as vitals from './vitals.js';
import { EXPLORE_SCENES, SHIJING_RULES } from './shijing/explore_data.js';

/* ------------------------------------------------------------------ */
/* 常量                                                                */
/* ------------------------------------------------------------------ */
const REACH = 4.0;            // 进入这个距离：可按 E / 点光点直接观景
const STOP_R = 2.2;           // 自动走近时停在光点前多远
const WALK_SPEED = 4.4;       // 自动走近速度
const MOVE_SPEED = 3.4;       // 行走速度
const SPRINT_SPEED = 5.6;     // Shift 加速
const EYE = 1.68;
const PITCH_MIN = -0.62;      // 俯视约 -35.5°
const PITCH_MAX = 0.74;       // 仰视约 42.4°
const SENS_X = 0.0028;        // 拖拽灵敏度（弧度/像素）
const SENS_Y = 0.0022;
const RAD = 0.36;             // 玩家碰撞半径
const COARSE = (() => { try { return window.matchMedia('(pointer: coarse)').matches; } catch { return false; } })();
const REDUCED = (() => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } })();
let isMobile = window.innerWidth <= 760 || COARSE;

/* H-05 画质档：?q=high|mid|low；缺省桌面 high / 移动 mid。低配自动减粒子、关阴影、降分辨率。 */
const QUALITY = (() => {
  let want = '';
  try { want = (new URLSearchParams(location.search).get('q') || '').toLowerCase(); } catch { /* ignore */ }
  const auto = isMobile ? 'mid' : 'high';
  const name = ['high', 'mid', 'low'].includes(want) ? want : auto;
  const table = {
    high: { name: 'high', level: 3, mob: 1.0, shadows: true, shadowSize: 1536, pixelRatio: 1.8, antialias: !isMobile, sway: 1.0 },
    mid: { name: 'mid', level: 2, mob: 0.65, shadows: false, shadowSize: 0, pixelRatio: 1.35, antialias: !isMobile && !COARSE, sway: 0.6 },
    low: { name: 'low', level: 1, mob: 0.38, shadows: false, shadowSize: 0, pixelRatio: 1.0, antialias: false, sway: 0.0 },
  };
  return Object.assign({ requested: want || 'auto', auto }, table[name]);
})();

const BUILDERS = {
  back: buildBack, abyss: buildAbyss, grove: buildGrove, burn: buildBurn, deep: buildDeep,
};

/* 每景的光照：hemi [天, 地, 强]；sun [色, 强, 偏移, 目标]；rim 轮廓光 [色, 强, 偏移]；exp 曝光 */
const LIGHTS = {
  back: { hemi: ['#c2d8e0', '#5d5a4a', 1.28], sun: ['#ffd0a0', 3.0, [24, 34, 16], [0, 3.2, -3]], rim: ['#bcd8ff', 0.55, [18, 18, -22]], exp: 1.04 },
  abyss: { hemi: ['#9cbcc6', '#35443f', 1.2], sun: ['#e8eedc', 2.3, [16, 28, 18], [0, 3, -4]], rim: ['#bfe0e6', 0.6, [-14, 14, -20]], exp: 1.09 },
  grove: { hemi: ['#a8c0b8', '#33443a', 1.2], sun: ['#f0e2c2', 2.4, [16, 30, 14], [0, 2, -2]], rim: ['#d8e6c8', 0.5, [16, 20, -18]], exp: 1.08 },
  burn: { hemi: ['#94a0bc', '#3c3228', 0.94], sun: ['#ffbe88', 2.0, [12, 18, 20], [1, 3.5, -4]], rim: ['#ffb070', 0.65, [16, 14, -20]], exp: 1.07 },
  deep: { hemi: ['#b4cccc', '#3e4a40', 1.24], sun: ['#ffe2bc', 2.65, [18, 32, 14], [0, 3, -4]], rim: ['#d0e6dc', 0.55, [-16, 18, -20]], exp: 1.06 },
};

const POINT_MAP = new Map(ALL_POINTS.map((p) => [p.id, p]));
const POINT_SCENE = new Map(ALL_POINTS.map((p) => [p.id, SCENE_BY_ID[p.scene]]));
const LABELS = Object.fromEntries(ALL_POINTS.map((p) => [p.id, p.label]));

const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const nextFrame = () => new Promise((r) => requestAnimationFrame(() => r()));

/* ------------------------------------------------------------------ */
/* DOM 引用                                                            */
/* ------------------------------------------------------------------ */
const stageEl = $('stage');
const labelRoot = $('labels');
const titleEl = $('scene-title');
const stNo = $('st-no');
const stName = $('st-name');
const stEpi = $('st-epi');
const switcherEl = $('switcher');
const toastEl = $('toast');
const fadeEl = $('fade');
const hintEl = $('hint');
const cardEl = $('card');
const cardKicker = $('card-kicker');
const cardTitle = $('card-title');
const cardText = $('card-text');
const cardNote = $('card-note');
const cardFootHint = $('card-foot-hint');
const journalEl = $('journal');
const jList = $('j-list');
const jProgText = $('j-prog-text');
const jBar = $('j-bar');
const jFootHint = $('j-foot-hint');
const openingEl = $('opening');
/* H-03W：入山开场先走 CSS 暗色渐变占位，图解码完再叠上后山秘境图（轻量 960 派生，不卡首屏） */
(function openingArt() {
  if (!openingEl) return;
  const img = new Image();
  img.decoding = 'async';
  img.onload = () => {
    try {
      openingEl.style.backgroundImage = `linear-gradient(180deg, rgba(5,8,12,.58), rgba(5,8,12,.78)), url("${img.src}")`;
      openingEl.style.backgroundSize = 'cover';
      openingEl.style.backgroundPosition = 'center';
    } catch { /* ignore */ }
  };
  img.src = './assets/scenes/resp/realm-v3-960.webp';
})();
const fallbackEl = $('fallback');
const hudDao = $('hud-dao');
const hudProg = $('hud-prog');
const btnJournal = $('btn-journal');
const btnAudio = $('btn-audio');
const audioTxt = $('audio-txt');
const audioIc = $('audio-ic');
const joyBase = $('joy-base');
const joyKnob = $('joy-knob');
const btnExplore = $('btn-explore');
const hudExplore = $('hud-explore');
const exploreEl = $('explore');
const exKicker = $('ex-kicker');
const exTitle = $('ex-title');
const exStatus = $('ex-status');
const exBody = $('ex-body');
const exLog = $('ex-log');
const exFoot = $('ex-foot');
const exDuelEl = $('ex-duel');
const exDuelBody = $('ex-duel-body');

/* ------------------------------------------------------------------ */
/* 运行态                                                              */
/* ------------------------------------------------------------------ */
let renderer = null;
let worldScene = null;
let camera = null;
let worldCtx = null;
let current = null;      // { id, ctx, layout, anims, points, flash }
let layout = null;
let points = [];
let curId = null;
let started = false;
let dead = false;
let bootError = null;
let loadMs = 0;
let rafId = 0;
let lastT = 0;
let elapsed = 0;
let viewW = window.innerWidth;
let viewH = window.innerHeight;
let overlay = null;      // 'card' | 'journal' | null
let saveState = null;    // 命簿（null = 未开卷 / 游客）
let audioOn = false;
let toastTimer = 0;
let hintTimer = 0;
let settleView = null;   // 出山结算面板（不是存档的一部分）
let exDuelCtx = null;    // { duel, run, desc, settle, resolved, escArmed }

const player = { x: 0, z: 0, y: EYE, yaw: 0, pitch: 0, yawT: 0, pitchT: 0 };
const keys = new Set();
const joy = { x: 0, y: 0 };
const walk = { active: false, p: null, tx: 0, tz: 0, t: 0, stuck: 0 };
const audio = createAudio();
/* W7-C2：后山场景 BGM，首次交互后起播（移动端触摸也认）；音量/静音沿用全局设置。 */
let bgmKicked = false;
function kickBgm() {
  if (bgmKicked) return;
  bgmKicked = true;
  try { bgm.start({ scene: 'backhill' }); } catch { /* ignore */ }
}
window.addEventListener('pointerdown', kickBgm, { capture: true, passive: true });
window.addEventListener('touchstart', kickBgm, { capture: true, passive: true });
window.addEventListener('keydown', kickBgm, { capture: true });

const swMap = new Map();
const clock = { last: 0 };
const _v = new THREE.Vector3();

/* ------------------------------------------------------------------ */
/* 小工具                                                              */
/* ------------------------------------------------------------------ */
function fovFor(aspect) {
  if (aspect < 0.72) return 74;
  if (aspect < 1.1) return 66;
  if (aspect < 1.5) return 62;
  return 58;
}
const round = (v, n = 2) => Math.round(v * 10 ** n) / 10 ** n;

function toast(msg, ms = 2300) {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), ms);
}

/* ------------------------------------------------------------------ */
/* 存档（lingxu.save.v1）与 HUD                                        */
/* ------------------------------------------------------------------ */
function syncSave() {
  try {
    const raw = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
    if (raw && typeof raw === 'object') {
      life.ensure(raw);
      saveState = raw;
      return;
    }
  } catch (e) { console.warn('[shijing] 命簿读取失败', e); }
  saveState = null;
}

function currentObs() {
  try { return (saveState && saveState.life && saveState.life.obs) || {}; } catch { return {}; }
}

/* 和主账本同一份命簿：寻物/观景写回 lingxu.save.v1 */
function persistSave() {
  if (!saveState) return false;
  try {
    life.ensure(saveState);
    localStorage.setItem(SAVE_KEY, JSON.stringify(saveState));
    return true;
  } catch (e) {
    console.warn('[shijing] 命簿写入失败', e);
    return false;
  }
}

function updateHud() {
  if (hudDao) {
    if (!saveState) hudDao.textContent = '未开命簿';
    else {
      try {
        const dao = life.daoOf(saveState);
        const rank = life.rankOf(saveState);
        const year = saveState.life && saveState.life.year != null ? saveState.life.year : 0;
        hudDao.textContent = `道行 ${dao} · ${rank.name || '未入道'} · 年 ${year}`;
      } catch { hudDao.textContent = '未开命簿'; }
    }
  }
  if (hudExplore) {
    if (!saveState) hudExplore.textContent = '未开卷';
    else {
      try {
        const st = explore.exploreStatus(saveState);
        hudExplore.textContent = st.active ? `进行中 · 信物 ${st.tally}` : `入山 ${st.runs} · 信物 ${st.tally}`;
      } catch { hudExplore.textContent = ''; }
    }
  }
}

function refreshSeenUI() {
  const obs = currentObs();
  const counts = {};
  let got = 0;
  for (const sc of SCENES) {
    const c = sc.points.reduce((n, p) => n + (obs[p.id] ? 1 : 0), 0);
    counts[sc.id] = c;
    got += c;
  }
  for (const sc of SCENES) {
    const btn = swMap.get(sc.id);
  if (btn) btn.dataset.seen = counts[sc.id] === sc.points.length ? 'all' : counts[sc.id] > 0 ? 'some' : '';
  }
  if (hudProg) hudProg.textContent = `${got}/${ALL_POINTS.length}`;
  for (const p of points) {
    p.seen = !!obs[p.id];
    if (p.el) p.el.classList.toggle('seen', p.seen);
  }
  return { got, counts };
}

/* ------------------------------------------------------------------ */
/* 场景构建 / 销毁                                                     */
/* ------------------------------------------------------------------ */
function buildSwitcher() {
  let html = '';
  for (const sc of SCENES) {
    html += `<button class="sw" type="button" data-id="${sc.id}" aria-label="第 ${esc(sc.no)} 景 ${esc(sc.name)}">`
      + `<span class="sw-no">${esc(sc.no)}</span><span class="sw-nm">${esc(sc.name)}</span><span class="sw-mark" aria-hidden="true"></span></button>`;
  }
  switcherEl.innerHTML = html;
  for (const b of switcherEl.querySelectorAll('.sw')) swMap.set(b.dataset.id, b);
}

function updateSwitcher(id) {
  for (const b of switcherEl.querySelectorAll('.sw')) {
    const on = b.dataset.id === id;
    b.classList.toggle('on', on);
    if (on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
  }
  const btn = swMap.get(id);
  if (btn && switcherEl.scrollWidth > switcherEl.clientWidth + 4) {
    const target = btn.offsetLeft - (switcherEl.clientWidth - btn.offsetWidth) / 2;
    try { switcherEl.scrollTo({ left: Math.max(0, target), behavior: REDUCED ? 'auto' : 'smooth' }); } catch { switcherEl.scrollLeft = target; }
  }
}

function setTitle(sc) {
  if (stNo) stNo.textContent = `第 ${sc.no} 景`;
  if (stName) stName.textContent = sc.title;
  if (stEpi) stEpi.textContent = sc.sub;
}

function clearLabels() {
  for (const p of points) p.el = null;
  if (labelRoot) labelRoot.innerHTML = '';
}

const TEX_KEYS = ['map', 'emissiveMap', 'alphaMap', 'lightMap', 'aoMap', 'bumpMap', 'normalMap', 'roughnessMap', 'metalnessMap', 'envMap', 'specularMap', 'gradientMap', 'displacementMap'];

function disposeWorld() {
  cancelWalk();
  clearLabels();
  if (!current) { points = []; layout = null; worldCtx = null; return; }
  const scene = worldScene;
  scene.traverse((o) => {
    if (!(o.isMesh || o.isPoints || o.isSprite || o.isLine)) return;
    if (o.geometry) { try { o.geometry.dispose(); } catch { /* ignore */ } }
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of mats) {
      if (!m) continue;
      for (const k of TEX_KEYS) {
        const t = m[k];
        if (t && t.isTexture && !SHARED_TEX.has(t)) { try { t.dispose(); } catch { /* ignore */ } }
      }
      if (m.uniforms) {
        for (const k of Object.keys(m.uniforms)) {
          const t = m.uniforms[k] && m.uniforms[k].value;
          if (t && t.isTexture && !SHARED_TEX.has(t)) { try { t.dispose(); } catch { /* ignore */ } }
        }
      }
      try { m.dispose(); } catch { /* ignore */ }
    }
  });
  while (scene.children.length) scene.remove(scene.children[0]);
  scene.fog = null;
  worldCtx = null;
  current = null;
  points = [];
  layout = null;
}

function buildScene(id) {
  const sc = SCENE_BY_ID[id];
  const L = LIGHTS[id] || LIGHTS.back;

  // 灯光：一盏半球光 + 一盏方向光（桌面端带 1024 阴影，移动端关闭）
  const hemi = new THREE.HemisphereLight(new THREE.Color(L.hemi[0]), new THREE.Color(L.hemi[1]), L.hemi[2]);
  hemi.position.set(0, 40, 0);
  worldScene.add(hemi);

  const s = L.sun;
  const sun = new THREE.DirectionalLight(new THREE.Color(s[0]), s[1]);
  const target = new THREE.Vector3(s[3][0], s[3][1], s[3][2]);
  sun.position.set(target.x + s[2][0], target.y + s[2][1], target.z + s[2][2]);
  sun.target.position.copy(target);
  worldScene.add(sun.target);
  if (QUALITY.shadows) {
    sun.castShadow = true;
    sun.shadow.mapSize.set(QUALITY.shadowSize, QUALITY.shadowSize);
    const scm = sun.shadow.camera;
    scm.left = -25; scm.right = 25; scm.top = 25; scm.bottom = -25; scm.near = 1; scm.far = 135;
    scm.updateProjectionMatrix();
    sun.shadow.bias = -0.0007;
    sun.shadow.normalBias = 0.055;
  }
  worldScene.add(sun);
  // H-05：轮廓光（不投影），把树梢 / 檐角 / 塔身从雾里勾出来
  let rim = null;
  if (L.rim) {
    rim = new THREE.DirectionalLight(new THREE.Color(L.rim[0]), L.rim[1]);
    rim.position.set(target.x + L.rim[2][0], target.y + L.rim[2][1], target.z + L.rim[2][2]);
    rim.target.position.copy(target);
    worldScene.add(rim.target);
    worldScene.add(rim);
  }
  renderer.toneMappingExposure = L.exp || 1.05;

  const ctx = {
    scene: worldScene, camera, renderer,
    shadow: QUALITY.shadows, mobile: isMobile, quality: QUALITY,
    mats: {}, anims: [], points: [], sky: null, labels: LABELS,
    hemi, sun, rim, flash: null, layout: null,
  };
  const build = BUILDERS[id];
  if (!build) throw new Error('unknown scene: ' + id);
  build(ctx);

  worldCtx = ctx;
  layout = ctx.layout;
  points = ctx.points;
  current = { id, ctx, layout: ctx.layout, anims: ctx.anims, points: ctx.points, flash: ctx.flash || null };
  points.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  curId = id;

  // 光点 DOM 标签
  if (labelRoot) {
    labelRoot.innerHTML = '';
    for (const p of points) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'lp off';
      btn.dataset.id = p.id;
      btn.setAttribute('aria-label', `观景 · ${p.label}`);
      btn.innerHTML = `<span class="lp-dot" aria-hidden="true"></span><span class="lp-stem" aria-hidden="true"></span><span class="lp-in">${esc(p.label)}</span>`;
      labelRoot.appendChild(btn);
      p.el = btn;
      p.sx = null; p.sy = null;
      p.seen = false; p.near = false;
    }
  }

  // 起始机位：站在 spawn，望向 look（主景在其画面中心偏一侧）
  const sp = (layout && layout.spawn) || [0, 0];
  const lk = (layout && layout.look) || [0, 2, -8];
  const eye = (layout && layout.eye) || EYE;
  const gy = layout && layout.groundY ? layout.groundY(sp[0], sp[1]) : 0;
  player.x = sp[0];
  player.z = sp[1];
  player.y = gy + eye;
  const dx = lk[0] - sp[0];
  const dz = lk[2] - sp[1];
  const hd = Math.hypot(dx, dz) || 1;
  player.yaw = player.yawT = Math.atan2(-dx, -dz);
  player.pitch = player.pitchT = clamp(Math.atan2(lk[1] - (gy + eye), hd), PITCH_MIN, PITCH_MAX);
  walk.active = false;
  keys.clear();
  joy.x = 0; joy.y = 0; resetJoyKnob();
  elapsed = 0;

  refreshSeenUI();
  updateHud();

  // 先手动画一帧（首屏在开场幕布后即已成像）
  applyCamera(0);
  for (const fn of current.anims) fn(0);
  camera.updateMatrixWorld();
  updateLabels();
  renderer.render(worldScene, camera);
}

function applyCamera(dt) {
  if (!layout) return;
  const k = 1 - Math.exp(-dt * 9);
  player.yaw += (player.yawT - player.yaw) * k;
  player.pitch += (player.pitchT - player.pitch) * k;
  const gy = layout.groundY ? layout.groundY(player.x, player.z) : 0;
  const targetY = gy + ((layout.eye) || EYE);
  player.y += (targetY - player.y) * (1 - Math.exp(-dt * 10));
  // 行走的轻微起伏（很轻，避免眩晕）
  const bob = walk.active || moving ? Math.sin(elapsed * 9.2) * 0.022 : 0;
  // H-05 镜头呼吸感（极轻，减少眩晕；prefers-reduced-motion 或 low 档关闭）
  const swayK = REDUCED ? 0 : QUALITY.sway;
  const swayYaw = swayK ? Math.sin(elapsed * 0.5) * 0.0034 * swayK : 0;
  const swayPitch = swayK ? Math.sin(elapsed * 0.37 + 1.1) * 0.0016 * swayK : 0;
  const swayY = swayK ? Math.sin(elapsed * 0.43) * 0.011 * swayK : 0;
  camera.position.set(player.x, player.y + bob + swayY, player.z);
  camera.rotation.set(player.pitch + swayPitch, player.yaw + swayYaw, 0, 'YXZ');
}

/* ------------------------------------------------------------------ */
/* 移动与碰撞                                                          */
/* ------------------------------------------------------------------ */
let moving = false;

function resolveColliders(x, z) {
  const cols = (layout && layout.colliders) || [];
  for (let pass = 0; pass < 2; pass += 1) {
    for (const c of cols) {
      const dx = x - c.x;
      const dz = z - c.z;
      const rr = c.r + RAD;
      const d2 = dx * dx + dz * dz;
      if (d2 < rr * rr) {
        const d = Math.sqrt(d2) || 0.0001;
        x = c.x + (dx / d) * rr;
        z = c.z + (dz / d) * rr;
      }
    }
  }
  return [x, z];
}

function moveTo(nx, nz) {
  let [x, z] = layout.clamp(nx, nz, player.x, player.z);
  [x, z] = resolveColliders(x, z);
  [x, z] = layout.clamp(x, z, player.x, player.z);
  player.x = x;
  player.z = z;
}

function distToPoint(p) {
  return Math.hypot(p.pos.x - player.x, p.pos.z - player.z);
}

function cancelWalk() {
  walk.active = false;
  walk.p = null;
}

function startWalk(p) {
  if (!layout || !p) return;
  const dx = player.x - p.pos.x;
  const dz = player.z - p.pos.z;
  const d = Math.hypot(dx, dz) || 1;
  let tx = p.pos.x + (dx / d) * STOP_R;
  let tz = p.pos.z + (dz / d) * STOP_R;
  [tx, tz] = layout.clamp(tx, tz, player.x, player.z);
  [tx, tz] = resolveColliders(tx, tz);
  [tx, tz] = layout.clamp(tx, tz, player.x, player.z);
  walk.active = true;
  walk.p = p;
  walk.tx = tx;
  walk.tz = tz;
  walk.t = 0;
  walk.stuck = 0;
  keys.clear();
  joy.x = 0; joy.y = 0; resetJoyKnob();
  toast(`循光而去 · ${p.label}`);
}

function updateWalk(dt) {
  const p = walk.p;
  if (!p) { walk.active = false; return; }
  const dx = p.pos.x - player.x;
  const dz = p.pos.z - player.z;
  const dist = Math.hypot(dx, dz);
  // 身体转向光点、视线微微抬起
  const wantYaw = Math.atan2(-dx, -dz);
  let dy = wantYaw - player.yawT;
  dy = Math.atan2(Math.sin(dy), Math.cos(dy));
  player.yawT += dy * (1 - Math.exp(-dt * 3.0));
  const wantPitch = clamp(Math.atan2(p.pos.y - player.y, Math.max(0.6, dist)), PITCH_MIN, PITCH_MAX);
  player.pitchT += (wantPitch - player.pitchT) * (1 - Math.exp(-dt * 1.5));

  const tx = walk.tx - player.x;
  const tz = walk.tz - player.z;
  const td = Math.hypot(tx, tz);
  const bx = player.x;
  const bz = player.z;
  if (td > 0.16) {
    const sp = WALK_SPEED * clamp(td / 0.9 + 0.3, 0.35, 1);
    moveTo(player.x + (tx / td) * sp * dt, player.z + (tz / td) * sp * dt);
  }
  walk.t += dt;
  const moved = Math.hypot(player.x - bx, player.z - bz);
  if (moved < 1.3 * dt) walk.stuck += dt; else walk.stuck = 0;

  const curDist = distToPoint(p);
  if (td <= 0.24 || walk.t > 7.5 || walk.stuck > 0.7) {
    walk.active = false;
    walk.p = null;
    if (curDist <= REACH + 0.35) openPoint(p);
    else toast('那处光前头挡着什么，再绕一绕。');
  }
}

function updateInput(dt) {
  moving = false;
  if (!layout || overlay) { joy.x = 0; joy.y = 0; return; }
  if (walk.active) {
    updateWalk(dt);
    moving = true;
    return;
  }
  const kf = (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0);
  const ks = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
  let f = kf - joy.y;
  let s = ks + joy.x;
  const mag = Math.hypot(f, s);
  if (mag < 0.06) return;
  if (mag > 1) { f /= mag; s /= mag; }
  if (Math.abs(joy.x) + Math.abs(joy.y) > 0.12) cancelWalk();
  const sprint = keys.has('ShiftLeft') || keys.has('ShiftRight');
  const sp = (sprint ? SPRINT_SPEED : MOVE_SPEED) * clamp(mag, 0, 1);
  const sin = Math.sin(player.yaw);
  const cos = Math.cos(player.yaw);
  const mx = -sin * f + cos * s;
  const mz = -cos * f - sin * s;
  moveTo(player.x + mx * sp * dt, player.z + mz * sp * dt);
  moving = true;
}

/* ------------------------------------------------------------------ */
/* 光点标签投影                                                        */
/* ------------------------------------------------------------------ */
function updateLabels() {
  if (!current || !camera) return;
  const w = viewW;
  const h = viewH;
  const cp = camera.position;
  const cosp = Math.cos(player.pitch);
  const fx = -Math.sin(player.yaw) * cosp;
  const fy = Math.sin(player.pitch);
  const fz = -Math.cos(player.yaw) * cosp;
  const shown = [];
  for (const p of points) {
    const wp = p.root.position;
    const rx = wp.x - cp.x;
    const ry = wp.y - cp.y;
    const rz = wp.z - cp.z;
    const front = rx * fx + ry * fy + rz * fz;
    let on = false;
    if (front > 0.4) {
      _v.copy(wp).project(camera);
      const sx = (_v.x * 0.5 + 0.5) * w;
      const sy = (-_v.y * 0.5 + 0.5) * h;
      if (sx > -30 && sx < w + 30 && sy > -20 && sy < h + 20 && _v.z < 1) {
        on = true;
        p.sx = sx;
        p.sy = sy;
        if (p.el) p.el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`;
      }
    }
    if (!on) { p.sx = null; p.sy = null; }
    if (p.el) p.el.classList.toggle('off', !on);
    p.on = on;
    const dist = distToPoint(p);
    const near = on && dist <= REACH;
    if (near !== p.near) {
      p.near = near;
      if (p.el) p.el.classList.toggle('near', near);
    }
    if (on) shown.push(p);
  }
  /* 标签防重叠 / 防出屏：按屏幕 y 从上到下摆放；碰撞则把标签向上抬升（引线随之变长），横向收进视口 */
  if (shown.length) {
    shown.sort((a, b) => a.sy - b.sy || a.sx - b.sx);
    const base = w <= 760 ? 23 : 27;
    const placed = [];
    for (const p of shown) {
      const el = p.el;
      const inner = el && el.querySelector('.lp-in');
      if (!el || !inner) continue;
      const key = (p.seen ? 1 : 0) + (p.near ? 2 : 0);
      if (!p._lw || p._lwKey !== key) {
        p._lw = inner.offsetWidth || 120;
        p._lh = inner.offsetHeight || 30;
        p._lwKey = key;
      }
      const lw = p._lw;
      const lh = p._lh;
      const half = lw / 2;
      let shift = 0;
      if (p.sx - half < 12) shift = 12 - (p.sx - half);
      else if (p.sx + half > w - 12) shift = w - 12 - (p.sx + half);
      let lift = 0;
      for (let tries = 0; tries < 4; tries++) {
        const x0 = p.sx + shift - half - 6;
        const x1 = p.sx + shift + half + 6;
        const y0 = p.sy - base - lift - lh - 4;
        const y1 = p.sy - base - lift + 6;
        let hit = false;
        for (const r of placed) {
          if (x0 < r.x1 && x1 > r.x0 && y0 < r.y1 && y1 > r.y0) { hit = true; break; }
        }
        if (!hit) break;
        lift += 38;
      }
      p._lift = lift;
      el.style.setProperty('--lift', lift.toFixed(0) + 'px');
      el.style.setProperty('--shift', shift.toFixed(0) + 'px');
      placed.push({
        x0: p.sx + shift - half - 6,
        x1: p.sx + shift + half + 6,
        y0: p.sy - base - lift - lh - 4,
        y1: p.sy - base - lift + 6,
      });
    }
  }
}

/* ------------------------------------------------------------------ */
/* 观景笺 / 观景录                                                     */
/* ------------------------------------------------------------------ */
function closeCard() {
  if (!cardEl || cardEl.hidden) return;
  cardEl.hidden = true;
  if (overlay === 'card') overlay = null;
}
function closeJournal() {
  if (!journalEl || journalEl.hidden) return;
  journalEl.hidden = true;
  if (overlay === 'journal') overlay = null;
}
function closeExplore() {
  if (exDuelCtx) return;
  if (exploreEl && !exploreEl.hidden) exploreEl.hidden = true;
  settleView = null;
  if (overlay === 'explore') overlay = null;
}
function closeOverlays() {
  if (exDuelCtx) return;
  closeCard();
  closeJournal();
  closeExplore();
  overlay = null;
}

function openPoint(p) {
  if (!p) return null;
  const dp = POINT_MAP.get(p.id) || p;
  const sc = POINT_SCENE.get(p.id) || SCENE_BY_ID[curId] || SCENES[0];
  cancelWalk();
  keys.clear();
  syncSave();
  let res = null;
  let written = false;
  const guest = !saveState;
  if (saveState) {
    try {
      res = see(saveState, p.id, dp.label || p.label);
      if (res && res.first && res.notes && res.notes.length) {
        try {
          localStorage.setItem(SAVE_KEY, JSON.stringify(saveState));
          written = true;
        } catch (e) { console.warn('[shijing] 命簿写入失败', e); written = false; }
      }
    } catch (e) { console.warn('[shijing] see 失败', e); res = null; }
  }
  refreshSeenUI();
  updateHud();
  openCard(p, dp, sc, res, written, guest);
  try { audio.chime(p.id); } catch { /* ignore */ }
  return {
    id: p.id, label: dp.label || p.label, scene: sc.id, text: dp.text || '',
    guest, first: !!(res && res.first), refresh: !!(res && res.refresh),
    reward: res && res.notes ? res.notes.slice() : [], written,
    seen: saveState ? !!seenAt(saveState, p.id) : false,
  };
}

function openCard(p, dp, sc, res, written, guest) {
  if (cardKicker) cardKicker.textContent = `观景笺 · 第 ${sc.no} 景 · ${sc.name}`;
  if (cardTitle) cardTitle.textContent = dp.label || p.label;
  if (cardText) cardText.textContent = dp.text || '';
  let noteHtml = '';
  let foot = '此笺观毕，可沿石径再走一走。';
  let cls = 'card-note';
  if (guest || !res) {
    cls += ' guest';
    noteHtml = '<span class="ink-ok">未开卷</span>尚未开卷 · 此景暂不入账，去标题页新开一世再来。<a href="./index.html">去标题页开卷 →</a>';
    foot = '未开卷 · 观景不入账。';
  } else if (res.first) {
    const notes = (res.notes || []).slice();
    if (notes.length) {
      noteHtml = `<span class="ink-ok">入账</span><span class="reward">${esc(notes.join(' · '))}</span>　`
        + (written ? '已记入命簿。' : '此番未能写入命簿，去标题页重开一世再来。');
      foot = written ? '此笺已入命簿 · 可合上，再走一走。' : '此笺观毕，可沿石径再走一走。';
    } else {
      noteHtml = '<span class="again">此景已入卷。再看一遍，话还是那句，不再入账；隔些年头再来，或有新得。</span>';
      foot = '此景已入卷 · 可合上，再走一走。';
    }
  } else {
    noteHtml = '<span class="again">已观 · 此景已入卷。再看一遍，话还是那句，不再入账；隔些年头再来，或有新得。</span>';
    foot = '此景已入卷 · 可合上，再走一走。';
  }
  if (cardNote) { cardNote.className = cls; cardNote.innerHTML = noteHtml; }
  if (cardFootHint) cardFootHint.textContent = foot;
  closeJournal();
  if (cardEl) cardEl.hidden = false;
  overlay = 'card';
  cancelWalk();
  keys.clear();
  try { const x = cardEl && cardEl.querySelector('.p-x'); if (x) x.focus({ preventScroll: true }); } catch { /* ignore */ }
}

function openJournal() {
  if (!renderer || !current || overlay === 'journal') return;
  cancelWalk();
  keys.clear();
  syncSave();
  refreshSeenUI();
  const obs = currentObs();
  let got = 0;
  let html = '';
  for (const sc of SCENES) {
    const c = sc.points.reduce((n, p) => n + (obs[p.id] ? 1 : 0), 0);
    got += c;
    html += `<div class="jb" data-scene="${sc.id}"><div class="jb-h"><span class="jb-no">第 ${esc(sc.no)} 景</span><span class="jb-name">${esc(sc.name)}</span><span class="jb-sub">${esc(sc.title)}</span><span class="jb-cnt${c === sc.points.length ? ' done' : ''}">${c}/${sc.points.length}</span></div>`;
    for (const p of sc.points) {
      const seen = !!obs[p.id];
      html += `<button class="jr${seen ? ' seen' : ''}" type="button" data-scene="${sc.id}" data-point="${p.id}" title="${seen ? '再观此笺' : '循光而去'}">`
        + `<span class="jd" aria-hidden="true"></span><span class="jn">${esc(p.label)}</span><span class="js">${seen ? '已观' : '未观'}</span><span class="ja">${seen ? '重观 →' : '往观 →'}</span></button>`;
    }
    html += '</div>';
  }
  if (jList) jList.innerHTML = html;
  if (jProgText) jProgText.innerHTML = `已观 <b>${got}</b> / ${ALL_POINTS.length}`;
  if (jBar) jBar.style.width = `${(got / ALL_POINTS.length * 100).toFixed(1)}%`;
  if (jFootHint) {
    jFootHint.innerHTML = saveState
      ? '点一处，可循光而去；未观之地，光还在原处等你。'
      : '尚未开卷 · 此录暂不记名，<a href="./index.html">去标题页开卷 →</a>';
  }
  closeCard();
  if (journalEl) journalEl.hidden = false;
  overlay = 'journal';
  try { const x = journalEl && journalEl.querySelector('.p-x'); if (x) x.focus({ preventScroll: true }); } catch { /* ignore */ }
}

function focusPoint(pid) {
  const p = points.find((x) => x.id === pid);
  if (!p) return;
  if (p.el) {
    p.el.classList.add('pulse');
    setTimeout(() => { if (p.el) p.el.classList.remove('pulse'); }, 2800);
  }
  if (distToPoint(p) <= REACH) openPoint(p);
  else startWalk(p);
}

/* ------------------------------------------------------------------ */
/* G-04 后山秘境 · 寻物试炼                                            */
/* ------------------------------------------------------------------ */
function sceneSeenCount(sceneId) {
  const obs = currentObs();
  let got = 0;
  for (const sc of SCENES) {
    if (sc.id !== sceneId) continue;
    for (const p of sc.points) if (obs[p.id]) got += 1;
  }
  return got;
}

function exploreStatusHtml(v) {
  const pips = Array.from({ length: v.maxStamina }, (_, i) => `<i class="ex-pip${i < v.stamina ? ' on' : ''}"></i>`).join('');
  const tok = ['grove', 'abyss', 'burn', 'deep'].map((sc) => {
    const has = v.tokens.some((t) => t.scene === sc);
    return `<span class="ex-tok${has ? '' : ' off'}">${esc((EXPLORE_SCENES[sc] || {}).tokenName || sc)}</span>`;
  }).join('');
  const hpCls = v.projectedHp <= Math.round(v.hpMax * 0.35) ? ' warn' : '';
  return `<span class="ex-stat">气力 <span class="ex-pips" aria-label="气力 ${v.stamina}/${v.maxStamina}">${pips}</span> <b>${v.stamina}/${v.maxStamina}</b></span>`
    + `<span class="ex-stat${hpCls}">气血 <b>${v.projectedHp}/${v.hpMax}</b></span>`
    + `<span class="ex-stat">信物 <b>${v.tokenCount}/${v.needTokens}</b><span class="ex-toks">${tok}</span></span>`
    + `<span class="ex-stat">灯 <b>${v.lamps}/${v.lampMax}</b></span>`
    + (v.favoredKnown ? `<span class="ex-stat">今日风顺 <b>${esc(v.favoredName)}</b></span>` : '')
    + (v.clues.length ? `<span class="ex-stat">线索 <b>${v.clues.length}/4</b></span>` : '');
}

function renderExploreGuest() {
  if (exKicker) exKicker.textContent = '后山秘境 · 寻物试炼';
  if (exTitle) exTitle.textContent = '未开卷';
  if (exStatus) exStatus.innerHTML = '<span class="ex-stat">尚未开卷 · 此趟不入账</span>';
  if (exBody) {
    exBody.innerHTML = '<div class="ex-intro"><p>后山五景可以只看，也可以真正走进去：选路、循线索、取三件信物、试心魔、拔剑、点灯。</p>'
      + '<div class="ex-rules">寻物要记在命簿上。先去标题页新开一世，再回来入山。</div></div>';
  }
  if (exLog) exLog.innerHTML = '';
  if (exFoot) {
    exFoot.innerHTML = '<span class="ex-note">未开卷 · 观景仍可看，但不入账。</span>'
      + '<div class="ex-btns"><a class="p-btn" href="./index.html">去标题页开卷</a>'
      + '<button class="p-btn" type="button" data-close="explore">合上</button></div>';
  }
}

function renderExploreIntro() {
  const st = explore.exploreStatus(saveState);
  let got = 0;
  const ready = [];
  for (const sc of SCENES) {
    const n = sceneSeenCount(sc.id);
    got += n;
    if (EXPLORE_SCENES[sc.id] && n >= sc.points.length) ready.push(EXPLORE_SCENES[sc.id].short);
  }
  const dead = life.isDead(saveState);
  const weak = vitals.hpRatio(saveState) < 0.25;
  if (exKicker) exKicker.textContent = '后山秘境 · 寻物试炼';
  if (exTitle) exTitle.textContent = '入山寻物';
  if (exStatus) {
    exStatus.innerHTML = `<span class="ex-stat">入山 <b>${st.runs}</b> 次</span>`
      + `<span class="ex-stat">信物累计 <b>${st.tokens}</b> · 身上 <b>${st.tally}</b>/3</span>`
      + `<span class="ex-stat">长明灯 <b>${st.lamps}</b></span>`
      + `<span class="ex-stat">心魔破 <b>${st.demons}</b></span>`
      + `<span class="ex-stat">剑冢拾剑 <b>${st.swords}</b></span>`
      + `<span class="ex-stat">观景录 <b>${got}/${ALL_POINTS.length}</b></span>`;
  }
  if (exBody) {
    exBody.innerHTML = `<div class="ex-intro">
      <p>五景二十处观景点不再是只看一眼的摆设。入山一趟，从山坳选一条路：循光观景得线索，再取该景信物；雾林采药，心渊试心魔，烬灯点灯，深处解石阵、剑冢拾剑。</p>
      <div class="ex-rules">
        · 入山一趟折 <b>1 年寿元</b>（出山统一结算）；气力 <b>${explore.maxStamina(saveState)}</b> 点，入景/观景/取物都耗气力。<br>
        · 四景各一件信物：${['grove', 'abyss', 'burn', 'deep'].map((s) => `${EXPLORE_SCENES[s].short}·${EXPLORE_SCENES[s].tokenName}`).join(' / ')}。带出 <b>3 件</b>可回主账本换「后山宝匣」。<br>
        · 带出灵石 / 药 / 悟 / 道行 / 剑意 / 剑 / 长明灯引雷；伤重（2 处伤）或气力耗尽会被迫退出，伤重还会掉一枚信物。<br>
        · 已看全一景 4 处观景点，下一趟入山自带该景线索；观景录与旧观景笺照旧保留。
      </div>
      <p>${ready.length ? `观景录已看全：${esc(ready.join('、'))}——今日入山自带这些景的线索。` : '观景录还没看全哪一景；进去先循光看一处，能少走弯路。'}</p>
      ${st.active ? '<p style="color:#7b3227">上一趟入山还没收束，点「入山寻物」继续。</p>' : ''}
    </div>`;
  }
  if (exLog) exLog.innerHTML = '';
  const note = dead ? '这一世已到头，不能再入山。' : weak ? '气血太虚（不足两成半），先从主账本养伤再来。' : '进度会写进命簿；中途合上，下次回来可接着走。';
  if (exFoot) {
    exFoot.innerHTML = `<span class="ex-note">${esc(note)}</span><div class="ex-btns">`
      + `<button class="p-btn" type="button" data-ex-action="start" ${dead || weak ? 'disabled' : ''}>${st.active ? '继续入山寻物' : '入山 · 寻物（1 年寿元）'}</button>`
      + '<button class="p-btn" type="button" data-ex-action="journal">翻观景录</button>'
      + '<button class="p-btn" type="button" data-close="explore">合上</button></div>';
  }
}

function renderExploreActive(run) {
  const v = explore.view(saveState, run);
  const inSword = v.phase === 'sword_pick';
  if (exKicker) exKicker.textContent = `后山秘境 · 寻物试炼 · 第 ${v.steps + 1} 步${v.favoredKnown ? ` · 今日风顺 ${v.favoredName}` : ''}`;
  if (exTitle) exTitle.textContent = inSword ? '剑冢 · 三选一' : v.sceneName;
  if (exStatus) exStatus.innerHTML = exploreStatusHtml(v);
  const choices = v.choices.map((c) => {
    const cn = c.cost ? `气力 -${c.cost}` : '';
    return `<button class="ex-choice ${esc(c.tone || '')}" type="button" data-ex-choice="${esc(c.id)}" ${c.disabled ? 'disabled' : ''} title="${esc(c.reason || c.hint)}">`
      + `<span class="ec-cost">${esc(cn)}</span>`
      + `<span class="ec-main">${esc(c.label)}</span>`
      + `<span class="ec-hint">${esc(c.disabled && c.reason ? c.reason : c.hint)}</span></button>`;
  }).join('');
  if (exBody) {
    exBody.innerHTML = (inSword ? '' : `<p class="ex-scene-desc">${esc(v.sceneDesc)}</p>`)
      + (v.clueText ? `<div class="ex-clue"><b>线索</b>　${esc(v.clueText)}</div>` : '')
      + `<div class="ex-choices">${choices}</div>`;
  }
  if (exLog) {
    exLog.innerHTML = v.log.slice(-6).map((row) => `<div class="xl ${esc(row.tone || '')}">${esc(row.text)}</div>`).join('');
    try { exLog.scrollTop = exLog.scrollHeight; } catch { /* ignore */ }
  }
  const hasExit = !inSword && v.choices.some((c) => c.id === 'exit');
  if (exFoot) {
    exFoot.innerHTML = `<span class="ex-note">进度已写入命簿，合上可续；气力 ${v.stamina}/${v.maxStamina} · 信物 ${v.tokenCount}/${v.needTokens} · 入山 1 年寿元出山时统一结算。</span>`
      + `<div class="ex-btns">${hasExit ? '<button class="p-btn" type="button" data-ex-action="exit">收束出山</button>' : ''}`
      + '<button class="p-btn" type="button" data-close="explore">合上</button></div>';
  }
  if (run.pending && !exDuelCtx) {
    const pend = run.pending;
    setTimeout(() => {
      if (exDuelCtx || !exploreEl || exploreEl.hidden) return;
      const cur = saveState && life.ensure(saveState).shijing.run;
      if (cur === run && cur.pending) openExploreDuel(pend, cur);
    }, 0);
  }
}

function renderSettlement(s) {
  if (!s) return;
  if (exKicker) exKicker.textContent = '后山秘境 · 出山结算';
  if (exTitle) exTitle.textContent = s.fail === 'wound' ? '伤重出山' : s.fail === 'stamina' ? '力竭出山' : s.tokenCount >= 3 ? '三信物齐 · 出山' : '收束此行 · 出山';
  if (exStatus) {
    exStatus.innerHTML = `<span class="ex-stat">年 <b>${s.year}</b></span>`
      + `<span class="ex-stat">寿元 <b>-${s.years}</b> 年</span>`
      + `<span class="ex-stat">信物 <b>${s.tokenCount}/${SHIJING_RULES.needTokens}</b></span>`
      + `<span class="ex-stat">长明灯 <b>${s.lamps}/${SHIJING_RULES.lampMax}</b></span>`
      + (s.dead ? '<span class="ex-stat warn">这一世已到头</span>' : '');
  }
  if (exBody) {
    const cls = (line) => (/寿元 -|伤|掉|迫|气血 -|气力耗尽/.test(line) ? 'bad' : 'good');
    const lines = (s.lines || []).map((line) => `<div class="ex-sum-line ${cls(line)}">${esc(line)}</div>`).join('');
    exBody.innerHTML = `<div class="ex-sum">
      <div class="ex-sum-title">${s.fail === 'wound' ? '伤重被抬出山' : s.fail === 'stamina' ? '气力耗尽，扶着山石退出来' : s.tokenCount >= 3 ? '三件信物齐全，见好就收' : '见好就收'}</div>
      <div class="ex-sum-sub">入山 1 年寿元${s.fail ? ' + 被迫退出再折 1 年' : ''} · 所得已写回命簿</div>
      <div class="ex-sum-list">${lines || '<div class="ex-sum-line">空着手出来，只沾了一身山雾。</div>'}</div>
      <div class="ex-sum-result" id="ex-exchange-result">${(life.ensure(saveState).bag.tally || 0) >= 3
        ? '身上已有 3 件以上信物：可在这里直接换「后山宝匣」，也可带回主账本（秘境面板）再换。'
        : '信物已入储物袋；凑齐 3 件，可在主账本秘境面板换「后山宝匣」。'}</div>
    </div>`;
  }
  if (exLog) exLog.innerHTML = '';
  const tally = saveState ? (life.ensure(saveState).bag.tally || 0) : 0;
  if (exFoot) {
    exFoot.innerHTML = `<span class="ex-note">回主账本后，信物可折战力/渡劫加成，也可三件换宝。</span><div class="ex-btns">`
      + (tally >= 3 ? '<button class="p-btn" type="button" data-ex-action="exchange">三信物换宝</button>' : '')
      + '<a class="p-btn" href="./scenes.html?scene=map">回舆图</a>'
      + '<button class="p-btn" type="button" data-ex-action="again">再入山一次</button>'
      + '<button class="p-btn" type="button" data-close="explore">合上</button></div>';
  }
}

function renderExplore() {
  if (!exploreEl) return;
  if (!saveState) { renderExploreGuest(); return; }
  if (settleView) { renderSettlement(settleView); return; }
  const run = life.ensure(saveState).shijing.run;
  if (!run) { renderExploreIntro(); return; }
  if (run.done && !run._settled) {
    const summary = explore.settle(saveState, run);
    settleView = summary;
    persistSave();
    refreshSeenUI();
    updateHud();
    renderSettlement(summary);
    return;
  }
  renderExploreActive(run);
}

function openExplore() {
  if (exDuelCtx) return;
  closeCard();
  closeJournal();
  cancelWalk();
  keys.clear();
  syncSave();
  updateHud();
  if (exploreEl) exploreEl.hidden = false;
  overlay = 'explore';
  renderExplore();
}

function startNewExploreRun() {
  if (!saveState) return;
  if (life.isDead(saveState)) { toast('这一世已经到头了，不能再入山。'); return; }
  if (vitals.hpRatio(saveState) < 0.25) { toast('气血太虚，先从主账本养伤再来。'); return; }
  const run = explore.createRun(saveState, { fresh: true });
  if (!run) { toast('山门今天没开。'); return; }
  settleView = null;
  persistSave();
  refreshSeenUI();
  updateHud();
  if (curId !== 'back') go('back');
  renderExplore();
  toast('入山寻物 · 气力 ' + run.stamina + ' 点');
}

function actExplore(id) {
  if (!saveState) return;
  const l = life.ensure(saveState);
  const run = l.shijing.run;
  if (!run) return;
  const out = explore.choose(saveState, run, id);
  if (!out.ok) {
    toast(out.error || '这一步走不成。');
    return;
  }
  persistSave();
  if (out.scene && out.scene !== curId) go(out.scene);
  refreshSeenUI();
  updateHud();
  if (out.battle) {
    openExploreDuel(out.battle, run);
    return;
  }
  if (run.done) {
    const summary = explore.settle(saveState, run);
    settleView = summary;
    persistSave();
    refreshSeenUI();
    updateHud();
    renderExplore();
    return;
  }
  renderExplore();
}

function doExchangeTreasure() {
  if (!saveState) return;
  const r = life.exchangeShijingTreasure(saveState);
  if (!r.ok) { toast(r.why || '换不了。'); return; }
  persistSave();
  refreshSeenUI();
  updateHud();
  const box = $('ex-exchange-result');
  const bits = [`灵石 +${r.lingshi}`, `道行 +${r.merit}`, `悟 +${r.wu}`, `药 +${r.herb}`, `${r.namedName} ×1`];
  if (box) box.innerHTML = `<b>${esc(r.box)}</b>　${esc(bits.join(' · '))}　（余信物 ${r.tallyLeft} 件）`;
  const btn = exploreEl && exploreEl.querySelector('[data-ex-action="exchange"]');
  if (btn && r.tallyLeft < 3) { btn.disabled = true; btn.textContent = '已换宝'; }
  toast(`后山宝匣 · 灵石 +${r.lingshi} · 道行 +${r.merit} · ${r.namedName} ×1`);
}

function onExploreClick(e) {
  const actBtn = e.target.closest && e.target.closest('[data-ex-action]');
  if (actBtn) {
    const action = actBtn.getAttribute('data-ex-action');
    if (action === 'start' || action === 'again') startNewExploreRun();
    else if (action === 'exit') actExplore('exit');
    else if (action === 'exchange') doExchangeTreasure();
    else if (action === 'journal') { closeExplore(); openJournal(); }
    return;
  }
  const choiceBtn = e.target.closest && e.target.closest('[data-ex-choice]');
  if (choiceBtn && !choiceBtn.disabled) actExplore(choiceBtn.getAttribute('data-ex-choice'));
}

function onDuelClick(e) {
  if (!exDuelCtx) return;
  if (e.target.closest && e.target.closest('[data-ed-close]')) { finishExploreDuel(); return; }
  const btn = e.target.closest && e.target.closest('[data-ed]');
  if (btn && !btn.disabled) duelAct(btn.getAttribute('data-ed'));
}

/* 心魔 / 剑灵：用 G-02 的卡牌斗法规则，在寻物面板里就地打 */
function openExploreDuel(desc, run) {
  if (!saveState || exDuelCtx || !desc) return;
  const l = life.ensure(saveState);
  const duel = life.startDuel(saveState, desc.key || desc.opponentId || 'inner_demon', {
    trigger: desc.trigger || 'demon',
    title: desc.title || '后山斗法',
    text: desc.text || '',
    profile: life.duelProfile(saveState, {
      hp: vitals.hpOf(saveState),
      hpMax: vitals.hpMax(saveState),
      name: l.name || '无名',
      rankName: life.rankOf(saveState).name,
    }),
  });
  if (!duel) { toast('这一场斗法没摆起来。'); return; }
  if (desc.boon) {
    const sh = Number(desc.boon.shield) || 0;
    const mom = Number(desc.boon.momentum) || 0;
    if (sh) duel.player.shield += sh;
    if (mom) duel.player.momentum = Math.min(100, duel.player.momentum + mom);
    duel.log.push({ round: 0, side: 'sys', tone: 'good', text: `线索在身：先守住第一息（护体 +${sh} · 势 +${mom}）。` });
  }
  exDuelCtx = { duel, run, desc, settle: null, resolved: null, escArmed: false };
  if (exDuelEl) exDuelEl.hidden = false;
  overlay = 'duel';
  renderExploreDuel();
}

function renderExploreDuel() {
  if (!exDuelCtx || !exDuelBody) return;
  const { duel, settle, resolved } = exDuelCtx;
  const p = duel.player;
  const f = duel.foe;
  const chance = life.duelWinChance(duel);
  const acts = life.duelActions(duel);
  const intent = life.duelIntentView(duel);
  const pPct = Math.max(0, Math.min(100, (p.hp / p.hpMax) * 100));
  const fPct = Math.max(0, Math.min(100, (f.hp / f.hpMax) * 100));
  const logHtml = duel.log.slice(-10).map((row) => `<div class="dl ${esc(row.side || '')} ${esc(row.tone || '')}"><i>${esc(row.round || '·')}</i>${esc(row.text)}</div>`).join('');
  const resultHtml = settle ? `<div class="ed-result">
      <div class="ed-res-kicker">${settle.outcome === 'win' ? '胜' : settle.outcome === 'lose' ? '负' : '退'} · 胜率估算 ${chance}%</div>
      <div class="ed-res-line">${esc(settle.line)}</div>
      <div class="ed-res-bits">${(settle.bits || []).map((b) => `<span>${esc(b)}</span>`).join('') || '<span>无所得，也无所失。</span>'}</div>
      ${resolved && resolved.lines && resolved.lines.length ? `<div class="ex-sum-list">${resolved.lines.map((x) => `<div class="ex-sum-line">${esc(x)}</div>`).join('')}</div>` : ''}
      <button class="p-btn" type="button" data-ed-close>收功</button>
    </div>` : '';
  const actsHtml = acts.map((a, i) => `<button class="ed-act" type="button" data-ed="${esc(a.id)}" ${a.available ? '' : 'disabled'} title="${esc(a.reason || a.desc)}">`
    + `<i>${i + 1}</i><b>${esc(a.name)}${a.count != null ? ` ×${a.count}` : ''}</b><span>${esc(a.sub || '')}</span><small>${esc(a.available ? (a.detail || '') : (a.reason || a.detail || ''))}</small></button>`).join('');
  const roundNow = duel.over ? (duel.endedRound || duel.round) : duel.round;
  exDuelBody.innerHTML = `<div class="ed-head">
      <div><div class="ed-kicker">${esc(duel.title || '后山斗法')} · 第 ${Math.min(roundNow, duel.maxRounds)} / ${duel.maxRounds} 回合</div>
      <h2 class="ed-title">${esc(duel.foe.name)}</h2></div>
      <div style="text-align:right;font-size:11px;color:#7a5a22">胜率 <b style="font-size:16px;color:#8c5a3c">${chance}%</b></div>
    </div>
    <div class="ed-sub">${esc(duel.text || '')}</div>
    <div class="ed-board">
      <div class="ed-side foe">
        <div class="ed-who"><b>${esc(f.name)}</b><span>${esc(f.sub || '')}</span></div>
        <div class="ed-row"><span>气血</span><div class="ed-bar"><i style="width:${fPct}%"></i></div><em>${Math.max(0, Math.round(f.hp))}/${f.hpMax}</em></div>
        <div class="ed-row"><span>势</span><div class="ed-bar mom"><i style="width:${Math.max(0, Math.min(100, f.momentum))}%"></i></div><em>${Math.round(f.momentum)}</em></div>
        <div class="ed-tags">${f.shield > 0 ? `<span class="ed-tag">护体 ${Math.round(f.shield)}</span>` : ''}${f.burn ? `<span class="ed-tag warn">符火 ${f.burn.turns}</span>` : ''}${f.charged ? '<span class="ed-tag warn">蓄势</span>' : ''}<span class="ed-tag">动向 · ${esc(intent.name)}</span></div>
        <div class="ed-intent">${esc(intent.hint || '')}</div>
      </div>
      <div class="ed-vs">对</div>
      <div class="ed-side me">
        <div class="ed-who"><b>${esc(p.name)}</b><span>${esc(p.rankName || '')}</span></div>
        <div class="ed-row"><span>气血</span><div class="ed-bar"><i style="width:${pPct}%"></i></div><em>${Math.max(0, Math.round(p.hp))}/${p.hpMax}</em></div>
        <div class="ed-row"><span>势</span><div class="ed-bar mom"><i style="width:${Math.max(0, Math.min(100, p.momentum))}%"></i></div><em>${Math.round(p.momentum)}</em></div>
        <div class="ed-tags">${p.shield > 0 ? `<span class="ed-tag">护体 ${Math.round(p.shield)}</span>` : ''}${p.charged ? '<span class="ed-tag warn">借势</span>' : ''}<span class="ed-tag">符 ${p.charm}</span><span class="ed-tag">丹 ${p.pill}</span><span class="ed-tag">剑意 ${Math.round(p.swordIntent)}</span></div>
      </div>
    </div>
    <div class="ed-log">${logHtml}</div>
    ${resultHtml || `<div class="ed-acts">${actsHtml}</div>`}
    <div style="font-size:10.5px;color:#85724f;letter-spacing:.06em">${settle ? '这一场已经收场。' : '数字键 1–6 出招 · Esc 退（两按确认）'}</div>`;
  try { const lg = exDuelBody.querySelector('.ed-log'); if (lg) lg.scrollTop = lg.scrollHeight; } catch { /* ignore */ }
}

function duelAct(id) {
  const ctx = exDuelCtx;
  if (!ctx || ctx.settle || !saveState) return;
  const r = life.duelStep(saveState, ctx.duel, id);
  if (!r || !r.ok) { toast((r && r.error) || '这一式使不出来。'); return; }
  if (r.finished) {
    const settle = life.duelSettleCard(saveState, ctx.duel, {
      trigger: ctx.desc.trigger || 'demon', embedded: true, skipIntent: true, silent: true,
    });
    ctx.settle = settle;
    ctx.resolved = explore.resolveBattle(saveState, ctx.run, {
      outcome: ctx.duel.over, duel: ctx.duel, settle,
    });
    persistSave();
    refreshSeenUI();
    updateHud();
  }
  renderExploreDuel();
}

function finishExploreDuel() {
  if (!exDuelCtx) return;
  const ctx = exDuelCtx;
  exDuelCtx = null;
  if (exDuelEl) exDuelEl.hidden = true;
  overlay = 'explore';
  if (exploreEl) exploreEl.hidden = false;
  persistSave();
  updateHud();
  const run = ctx.run;
  if (saveState && run && run.done && !run._settled) {
    const summary = explore.settle(saveState, run);
    settleView = summary;
    persistSave();
    refreshSeenUI();
    updateHud();
  }
  renderExplore();
}

/* ------------------------------------------------------------------ */
/* 切景                                                                */
/* ------------------------------------------------------------------ */
let goChain = Promise.resolve();

function go(id, opts = {}) {
  const sc = SCENE_BY_ID[id];
  if (!sc) return Promise.resolve(false);
  const run = goChain.catch(() => false).then(() => doGo(id, opts || {}));
  goChain = run.then(() => true, () => true);
  return run;
}

async function doGo(id, opts = {}) {
  const sc = SCENE_BY_ID[id];
  if (!sc || !renderer || !worldScene) return false;
  if (id === curId && current) {
    if (opts.reset) resetView();
    return true;
  }
  closeCard();
  closeJournal();
  cancelWalk();
  keys.clear();
  joy.x = 0; joy.y = 0; resetJoyKnob();

  if (titleEl) titleEl.classList.add('out');
  if (!opts.instant && !REDUCED) {
    if (fadeEl) fadeEl.style.opacity = '1';
    await sleep(230);
  } else if (fadeEl) {
    fadeEl.style.opacity = '1';
  }

  disposeWorld();
  buildScene(id);
  setTitle(sc);
  updateSwitcher(id);
  try { history.replaceState(null, '', `#${id}`); } catch { /* ignore */ }

  await nextFrame();
  await nextFrame();
  if (fadeEl) fadeEl.style.opacity = '0';
  if (titleEl) titleEl.classList.remove('out');
  try { audio.breath(); } catch { /* ignore */ }
  return true;
}

function resetView() {
  if (!layout) return;
  const sp = layout.spawn || [0, 0];
  const lk = layout.look || [0, 2, -8];
  const eye = layout.eye || EYE;
  const gy = layout.groundY ? layout.groundY(sp[0], sp[1]) : 0;
  player.x = sp[0];
  player.z = sp[1];
  player.y = gy + eye;
  const dx = lk[0] - sp[0];
  const dz = lk[2] - sp[1];
  const hd = Math.hypot(dx, dz) || 1;
  player.yaw = player.yawT = Math.atan2(-dx, -dz);
  player.pitch = player.pitchT = clamp(Math.atan2(lk[1] - (gy + eye), hd), PITCH_MIN, PITCH_MAX);
}

/* ------------------------------------------------------------------ */
/* 交互：点光点 / E / 摇杆 / 键盘                                      */
/* ------------------------------------------------------------------ */
function onPointClick(p) {
  if (overlay || !p) return;
  if (distToPoint(p) <= REACH) openPoint(p);
  else startWalk(p);
}

function interactNearest() {
  if (!current || overlay) return null;
  const cands = points
    .filter((p) => p.el && !p.el.classList.contains('off'))
    .map((p) => ({ p, d: distToPoint(p) }))
    .sort((a, b) => a.d - b.d);
  if (cands.length && cands[0].d <= REACH) return openPoint(cands[0].p);
  toast('附近没有光点。走近些，或直接点那团光。');
  return null;
}

let ptr = null;
function onCanvasDown(e) {
  if (overlay) return;
  if (e.button != null && e.button > 0) return;
  if (walk.active) cancelWalk();
  ptr = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0, drag: false, t: performance.now() };
}
function onPointerMove(e) {
  if (ptr && e.pointerId === ptr.id) {
    const dx = e.clientX - ptr.x;
    const dy = e.clientY - ptr.y;
    if (!ptr.drag && Math.hypot(dx, dy) > 5) ptr.drag = true;
    if (ptr.drag) {
      player.yawT += dx * SENS_X;
      player.pitchT = clamp(player.pitchT + dy * SENS_Y, PITCH_MIN, PITCH_MAX);
      ptr.x = e.clientX;
      ptr.y = e.clientY;
      ptr.moved += Math.abs(dx) + Math.abs(dy);
    }
  }
  if (joyId !== null && e.pointerId === joyId) onJoyMove(e);
}
function onPointerUp(e) {
  if (ptr && e.pointerId === ptr.id) {
    const wasTap = !ptr.drag && performance.now() - ptr.t < 650;
    ptr = null;
    if (wasTap && !overlay) handleTap(e.clientX, e.clientY);
  }
  if (joyId !== null && e.pointerId === joyId) endJoy(e);
}
function handleTap(x, y) {
  if (!current) return;
  let best = null;
  let bd = 54;
  for (const p of points) {
    if (!p.on || p.sx == null || p.sy == null) continue;
    const d = Math.hypot(x - p.sx, y - p.sy);
    if (d < bd) { bd = d; best = p; }
  }
  if (best) onPointClick(best);
}

/* 虚拟摇杆 */
let joyId = null;
let joyCx = 0;
let joyCy = 0;
let joyR = 36;
function resetJoyKnob() { if (joyKnob) joyKnob.style.transform = 'translate(0px, 0px)'; }
function onJoyDown(e) {
  if (overlay || !current) return;
  e.preventDefault();
  e.stopPropagation();
  cancelWalk();
  const r = joyBase.getBoundingClientRect();
  joyCx = r.left + r.width / 2;
  joyCy = r.top + r.height / 2;
  joyR = Math.max(20, r.width * 0.34);
  joyId = e.pointerId;
  try { joyBase.setPointerCapture(e.pointerId); } catch { /* ignore */ }
  onJoyMove(e);
}
function onJoyMove(e) {
  if (joyId === null || e.pointerId !== joyId) return;
  e.preventDefault();
  let dx = e.clientX - joyCx;
  let dy = e.clientY - joyCy;
  const len = Math.hypot(dx, dy);
  const k = len > 0 ? Math.min(1, len / joyR) : 0;
  const nx = len > 0 ? dx / len : 0;
  const ny = len > 0 ? dy / len : 0;
  joy.x = nx * k;
  joy.y = ny * k;
  if (joyKnob) joyKnob.style.transform = `translate(${(nx * k * joyR).toFixed(1)}px, ${(ny * k * joyR).toFixed(1)}px)`;
}
function endJoy(e) {
  if (e && e.pointerId !== undefined && e.pointerId !== joyId) return;
  joyId = null;
  joy.x = 0;
  joy.y = 0;
  resetJoyKnob();
}

function validHash() {
  try {
    const h = (location.hash || '').replace(/^#/, '').trim().toLowerCase();
    return SCENE_BY_ID[h] ? h : null;
  } catch { return null; }
}

/* ------------------------------------------------------------------ */
/* 音频按钮                                                            */
/* ------------------------------------------------------------------ */
async function toggleAudio() {
  let on = false;
  try { on = await audio.toggle(); } catch { on = false; }
  audioOn = !!on;
  if (btnAudio) {
    btnAudio.classList.toggle('on', audioOn);
    btnAudio.setAttribute('aria-pressed', audioOn ? 'true' : 'false');
  }
  if (audioTxt) audioTxt.textContent = audioOn ? '音息 · 开' : '音息 · 关';
  if (audioIc) audioIc.textContent = audioOn ? '磬' : '音';
  if (audioOn) toast('山风起，磬音在耳。');
}

/* ------------------------------------------------------------------ */
/* 事件绑定                                                            */
/* ------------------------------------------------------------------ */
function bindUI() {
  /* 后山秘境：?from= 不再区分来源；回舆图固定回舆图页（?scene=map），回标题回标题页。 */

  switcherEl.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('.sw');
    if (!b) return;
    if (b.dataset.id) go(b.dataset.id);
  });

  labelRoot.addEventListener('click', (e) => {
    const btn = e.target.closest && e.target.closest('.lp');
    if (!btn) return;
    e.stopPropagation();
    const p = points.find((x) => x.id === btn.dataset.id);
    if (p) onPointClick(p);
  });

  if (btnJournal) btnJournal.addEventListener('click', () => { if (overlay === 'journal') closeJournal(); else openJournal(); });
  if (btnAudio) btnAudio.addEventListener('click', () => { toggleAudio(); });
  if (btnExplore) btnExplore.addEventListener('click', () => { if (overlay === 'explore') closeExplore(); else openExplore(); });
  if (exploreEl) exploreEl.addEventListener('click', onExploreClick);
  if (exDuelEl) exDuelEl.addEventListener('click', onDuelClick);

  document.addEventListener('click', (e) => {
    const c = e.target.closest && e.target.closest('[data-close]');
    if (!c) return;
    const w = c.getAttribute('data-close');
    if (w === 'card') closeCard();
    else if (w === 'journal') closeJournal();
    else if (w === 'explore') closeExplore();
  });

  jList.addEventListener('click', (e) => {
    const row = e.target.closest && e.target.closest('.jr');
    if (!row) return;
    const pid = row.dataset.point;
    const sid = row.dataset.scene;
    closeJournal();
    if (!pid || !sid) return;
    if (sid !== curId) {
      go(sid).then((ok) => { if (ok) setTimeout(() => focusPoint(pid), 80); });
    } else {
      focusPoint(pid);
    }
  });

  // 画布：拖拽环视 + 轻点光点
  stageEl.addEventListener('pointerdown', onCanvasDown);
  window.addEventListener('pointermove', onPointerMove, { passive: false });
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerUp);

  // 摇杆
  if (joyBase) {
    joyBase.addEventListener('pointerdown', onJoyDown);
    window.addEventListener('pointermove', (e) => { if (joyId !== null && e.pointerId === joyId) onJoyMove(e); }, { passive: false });
    window.addEventListener('pointerup', (e) => { if (joyId !== null && e.pointerId === joyId) endJoy(e); });
    window.addEventListener('pointercancel', (e) => { if (joyId !== null && e.pointerId === joyId) endJoy(e); });
  }

  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.repeat) return;
    const code = e.code || '';
    if (exDuelCtx) {
      const ctx = exDuelCtx;
      if (e.key === 'Escape') {
        e.preventDefault();
        if (ctx.settle) { finishExploreDuel(); return; }
        if (!ctx.escArmed) { ctx.escArmed = true; toast('再按一次 Esc 收手退开。'); return; }
        duelAct('retreat');
        return;
      }
      if (ctx.settle) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); finishExploreDuel(); }
        return;
      }
      if (e.key.length === 1) {
        const n = Number(e.key);
        if (n >= 1 && n <= 6) {
          e.preventDefault();
          const a = life.duelActions(ctx.duel)[n - 1];
          if (a && a.available) duelAct(a.id);
        }
      }
      return;
    }
    if (e.key === 'Escape') {
      if (overlay === 'explore') { e.preventDefault(); closeExplore(); }
      else if (overlay) { e.preventDefault(); closeOverlays(); }
      else {
        /* ?from= 一律忽略：Esc 回舆图；回标题走「回标题」按钮。 */
        location.href = './scenes.html?scene=map';
      }
      return;
    }
    if (overlay) return;
    if (code === 'KeyE') {
      if (started && current) { e.preventDefault(); interactNearest(); }
      return;
    }
    if (code === 'KeyJ') {
      if (started && current) { e.preventDefault(); openJournal(); }
      return;
    }
    if (code === 'KeyW' || code === 'KeyA' || code === 'KeyS' || code === 'KeyD'
      || code === 'ArrowUp' || code === 'ArrowDown' || code === 'ArrowLeft' || code === 'ArrowRight'
      || code === 'ShiftLeft' || code === 'ShiftRight') {
      if (walk.active) cancelWalk();
      keys.add(code);
      if (code.startsWith('Arrow')) e.preventDefault();
      return;
    }
    if (/^Digit[1-9]$/.test(code)) {
      const sc = SCENES[Number(code.slice(5)) - 1];
      if (sc) { e.preventDefault(); go(sc.id); }
    }
  });
  window.addEventListener('keyup', (e) => { keys.delete(e.code || ''); });
  window.addEventListener('blur', () => { keys.clear(); endJoy(); cancelWalk(); });

  window.addEventListener('hashchange', () => {
    const id = validHash();
    if (id && id !== curId && renderer) go(id);
  });
}

/* ------------------------------------------------------------------ */
/* 渲染循环                                                            */
/* ------------------------------------------------------------------ */
function frame(now) {
  if (dead) return;
  rafId = requestAnimationFrame(frame);
  if (!current || !renderer) return;
  if (!lastT) lastT = now;
  let dt = (now - lastT) / 1000;
  lastT = now;
  if (!(dt > 0)) dt = 0.016;
  dt = Math.min(0.05, dt);
  elapsed += dt;

  updateInput(dt);
  applyCamera(dt);
  for (const fn of current.anims) { try { fn(elapsed); } catch { /* ignore */ } }
  camera.updateMatrixWorld();
  updateLabels();
  renderer.render(worldScene, camera);
}

/* ------------------------------------------------------------------ */
/* 启动 / 降级                                                         */
/* ------------------------------------------------------------------ */
function showFallback(err) {
  dead = true;
  if (rafId) { try { cancelAnimationFrame(rafId); } catch { /* ignore */ } rafId = 0; }
  if (bootError == null && err) bootError = String((err && err.message) || err);
  if (openingEl) openingEl.classList.add('done');
  if (fallbackEl) fallbackEl.classList.add('show');
    console.warn('[shijing] 后山秘境无法呈现：', bootError || 'unknown');
}

function setupRenderer() {
  if (!window.WebGLRenderingContext) throw new Error('WebGL unavailable');
  const r = new THREE.WebGLRenderer({
    canvas: stageEl, antialias: QUALITY.antialias, alpha: false,
    powerPreference: 'high-performance', stencil: false, depth: true,
  });
  renderer = r;
  r.setClearColor(0x080c12, 1);
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.05;
  if (QUALITY.shadows) {
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
  }
  viewW = window.innerWidth;
  viewH = window.innerHeight;
  r.setPixelRatio(Math.min(window.devicePixelRatio || 1, QUALITY.pixelRatio));
  r.setSize(viewW, viewH, false);
  try { document.body.setAttribute('data-quality', QUALITY.name); } catch { /* ignore */ }

  camera = new THREE.PerspectiveCamera(fovFor(viewW / Math.max(1, viewH)), viewW / Math.max(1, viewH), 0.1, 420);
  camera.rotation.order = 'YXZ';
  worldScene = new THREE.Scene();
  worldScene.background = new THREE.Color('#080c12');

  stageEl.addEventListener('webglcontextlost', (ev) => {
    ev.preventDefault();
    showFallback(new Error('WebGL context lost'));
  }, false);

  window.addEventListener('resize', () => {
    if (!renderer || !camera) return;
    viewW = window.innerWidth;
    viewH = window.innerHeight;
    isMobile = viewW <= 760 || COARSE;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, QUALITY.pixelRatio));
    renderer.setSize(viewW, viewH, false);
    camera.aspect = viewW / Math.max(1, viewH);
    camera.fov = fovFor(camera.aspect);
    camera.updateProjectionMatrix();
  });
}

/* ------------------------------------------------------------------ */
/* 调试钩子：window.__shijing                                          */
/* ------------------------------------------------------------------ */
function debugExplore() {
  if (!saveState) return { guest: true };
  const l = life.ensure(saveState);
  const st = explore.exploreStatus(saveState);
  const run = l.shijing.run;
  const v = run ? explore.view(saveState, run) : null;
  return {
    status: st,
    run: run ? {
      scene: run.scene, stamina: run.stamina, maxStamina: run.maxStamina, lamps: run.lamps,
      tokens: Object.keys(run.tokens || {}).filter((k) => run.tokens[k]),
      clues: Object.keys(run.clues || {}).filter((k) => run.clues[k]),
      done: run.done, fail: run.fail, step: run.steps,
      pending: run.pending ? run.pending.key : null,
    } : null,
    view: v ? {
      scene: v.scene, sceneName: v.sceneName, stamina: v.stamina, tokenCount: v.tokenCount,
      lamps: v.lamps, hp: v.hp, projectedHp: v.projectedHp,
      choices: v.choices.map((c) => ({ id: c.id, disabled: !!c.disabled, cost: c.cost })),
      log: v.log.map((x) => x.text),
    } : null,
    settle: settleView ? {
      years: settleView.years, fail: settleView.fail, tokens: settleView.tokens,
      tokensLost: settleView.tokensLost, lingshi: settleView.lingshi, merit: settleView.merit,
      wu: settleView.wu, swordIntent: settleView.swordIntent, herbs: settleView.herb,
      sword: settleView.sword, lamps: settleView.lamps, demon: settleView.demonCleared,
      wounds: settleView.wounds, hurt: settleView.hurt, lines: settleView.lines,
    } : null,
    duel: exDuelCtx ? {
      title: exDuelCtx.duel.title, over: exDuelCtx.duel.over, round: exDuelCtx.duel.round,
      settled: !!exDuelCtx.settle,
    } : null,
    overlay,
  };
}

function debugState() {
  const obs = currentObs();
  const info = {
    started, ready: !!renderer, webgl: !!renderer, dead, error: bootError || null,
    scene: curId, guest: !saveState, savePresent: !!saveState, loadMs, overlay,
    quality: QUALITY.name,
    render: renderer ? {
      calls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      geometries: renderer.info.memory.geometries,
      textures: renderer.info.memory.textures,
    } : null,
  };
  if (saveState) {
    try {
      info.dao = life.daoOf(saveState);
      info.rank = life.rankOf(saveState).name;
      info.year = saveState.life.year;
      info.merit = saveState.merit || 0;
      info.shijing = explore.exploreStatus(saveState);
      info.shijingRun = info.shijing.active ? debugExplore().run : null;
    } catch { /* ignore */ }
  }
  const got = ALL_POINTS.reduce((n, p) => n + (obs[p.id] ? 1 : 0), 0);
  info.progress = { got, total: ALL_POINTS.length };
  info.obs = {};
  for (const p of ALL_POINTS) if (obs[p.id]) info.obs[p.id] = obs[p.id];
  info.player = { x: round(player.x), z: round(player.z), y: round(player.y), yaw: round(player.yaw), pitch: round(player.pitch) };
  info.points = points.map((p) => ({
    id: p.id, label: p.label, seen: !!obs[p.id], near: !!p.near, on: !!p.on,
    x: round(p.pos.x), z: round(p.pos.z), dist: round(distToPoint(p)),
  }));
  info.audio = audioOn;
  return info;
}

async function debugInteract(n) {
  if (!renderer || !current) return { error: 'not ready' };
  let p = null;
  if (typeof n === 'string') {
    const dp = POINT_MAP.get(n);
    if (!dp) return { error: 'unknown point: ' + n };
    if (dp.scene !== curId) {
      const ok = await go(dp.scene);
      if (!ok) return { error: 'go failed: ' + dp.scene };
    }
    p = points.find((x) => x.id === n) || null;
  } else {
    const i = clamp(Math.round(Number(n) || 1), 1, points.length) - 1;
    p = points[i] || null;
  }
  if (!p) return { error: 'no such point' };
  return openPoint(p);
}

function debugView(o = {}) {
  if (!layout) return null;
  if (typeof o.x === 'number' && typeof o.z === 'number') {
    let x = o.x;
    let z = o.z;
    [x, z] = layout.clamp(x, z, player.x, player.z);
    [x, z] = resolveColliders(x, z);
    [x, z] = layout.clamp(x, z, player.x, player.z);
    player.x = x;
    player.z = z;
    player.y = (layout.groundY ? layout.groundY(x, z) : 0) + (layout.eye || EYE);
  }
  if (typeof o.yaw === 'number') player.yaw = player.yawT = o.yaw;
  if (typeof o.pitch === 'number') player.pitch = player.pitchT = clamp(o.pitch, PITCH_MIN, PITCH_MAX);
  if (o.reset) resetView();
  return { x: round(player.x), z: round(player.z), y: round(player.y), yaw: round(player.yaw), pitch: round(player.pitch) };
}

window.__shijing = {
  go: (id, opts) => go(id, opts),
  interact: (n) => debugInteract(n),
  state: () => debugState(),
  points: () => points.map((p) => ({ id: p.id, label: p.label, on: !!p.on, near: !!p.near })),
  view: (o) => debugView(o),
  flash: () => { if (current && current.flash) { try { current.flash(); } catch { /* ignore */ } return true; } return false; },
  close: () => closeOverlays(),
  journal: () => openJournal(),
  audio: () => toggleAudio(),
  scenes: SCENES.map((s) => s.id),
  pointIds: ALL_POINTS.map((p) => p.id),
  explore: {
    open: () => openExplore(),
    close: () => closeExplore(),
    start: () => { startNewExploreRun(); return debugExplore(); },
    choose: (id) => { actExplore(id); return debugExplore(); },
    exchange: () => { doExchangeTreasure(); return debugExplore(); },
    duel: (id) => { duelAct(id); return debugExplore(); },
    finishDuel: () => { finishExploreDuel(); return debugExplore(); },
    state: () => debugExplore(),
  },
};

/* ------------------------------------------------------------------ */
/* 初始化                                                              */
/* ------------------------------------------------------------------ */
async function init() {
  buildSwitcher();
  bindUI();
  syncSave();
  updateHud();
  refreshSeenUI();

  try {
    setupRenderer();
  } catch (e) {
    showFallback(e);
    return;
  }

  const startId = validHash() || 'back';
  const t0 = performance.now();
  try {
    await doGo(startId, { instant: true });
  } catch (e) {
    console.warn('[shijing] 场景构建失败', e);
    showFallback(e);
    return;
  }
  if (dead) return;
  loadMs = Math.round(performance.now() - t0);
  started = true;
  lastT = 0;
  rafId = requestAnimationFrame(frame);

  const remain = Math.max(0, 650 - (performance.now() - t0));
  if (remain > 0) await sleep(remain);
  if (dead) return;
  if (openingEl) openingEl.classList.add('done');
  setTimeout(() => { if (openingEl && openingEl.parentNode) openingEl.parentNode.removeChild(openingEl); }, 950);
  setTimeout(() => { if (hintEl) hintEl.classList.add('dim'); }, 15000);
  try {
    if (saveState && life.ensure(saveState).shijing.run) toast('上一趟后山寻物还没收束，可从「入山寻物」接着走。');
  } catch { /* ignore */ }
  window.__shijing.scene = () => curId;
  window.__shijing.quality = QUALITY.name;
}

init().catch((e) => {
  console.warn('[shijing] 初始化失败', e);
  showFallback(e);
});
