/* 灵墟山 · 大世界主循环（R-22 v2 B5）
 * 四锚点巨构 + 御剑飞行 + 五技能 + 3D 破坏 + 见闻 6 + 存档只读迁移。
 * 后山锚点落地 → backhill.html?from=yunjian（盖层 ≤1.2s）；?spawn=backhill 自后山归来。
 */
import * as THREE from 'three';
import { ensureSerifFont } from '../fonts.js';
ensureSerifFont();
import { World } from './world.js';
import { Anchors, ANCHORS } from './anchors.js';
import { Destruction } from './destruction.js';
import { Skills, SKILLS } from './skills.js';
import { Hero } from './hero.js';
import { Particles } from './fx.js';
import { resolveQuality, getQuality } from './env.js';
import {
  SPAWN, terrainH, surfaceAt, clamp, lerp, POOL_CENTER, WORLD, ANCHOR_POINTS,
} from './terrain.js';
import {
  loadYunjianSave, writeYunjianSave, markInsight, addDestroyed, markLanding,
  seenCount, YUNJIAN_INSIGHTS, YUNJIAN_LABELS, YUNJIAN_KEY, LEGACY_YUJIAN_KEY,
} from './save.js';

const $ = (s) => document.querySelector(s);
const qs = new URLSearchParams(location.search);
const QUALITY_NAME = resolveQuality(qs);
const Q = getQuality(QUALITY_NAME);
const LOW_Q = QUALITY_NAME === 'low';
const DEG = Math.PI / 180;

/* 飞得起来的数（R-23 C1 手感重调：线性加速度 + 阻尼跟随，不瞬满/不急停）
 * 对照基线 fb2852f：只有指数 rate（0.72/1.9/1.35）、无显式加速度上限、转向跟随 7.5、爬升 15m/s。 */
const FLIGHT = Object.freeze({
  CRUISE: 28,
  THRUST: 46,
  BOOST: 68,
  SLOW: 8,
  VMIN: 5,
  VMAX: 86,
  CLEAR: 2.4,
  DASH_SPEED: 82,
  DASH_TIME: 0.34,
  DASH_CD: 1.05,
  /* m/s²：W 推 / 借风 / 松手回落 / S 收风 / 冲刺 */
  ACCEL_THRUST: 12,
  ACCEL_BOOST: 26,
  ACCEL_RETURN: 7.5,
  ACCEL_CRUISE: 9,
  DECEL_BRAKE: 24,
  ACCEL_DASH: 150,
  /* 转向 / 俯仰：held 键角速度 rad/s + 阻尼跟随 rate */
  TURN_HELD: 1.45,
  YAW_FOLLOW: 6.0,
  PITCH_FOLLOW: 5.2,
  ROLL_DAMP: 4.8,
  ROLL_MAX: 0.56,
  TURN_ROLL_DIV: 1.55,
  /* 爬升 / 下降 m/s + 阻尼 rate */
  CLIMB_SPEED: 10.5,
  CLIMB_DAMP: 3.4,
  /* 贴地：离地 < HUG_ALT 时轻柔回平 + 软垫上推 */
  HUG_ALT: 5.2,
  HUG_LEVEL_RATE: 3.6,
  FLOOR_DAMP: 9.0,
  FLOOR_PUSH: 10.0,
  GRAV_SCALE: 0.62,
});
const CRUISE = FLIGHT.CRUISE;
const THRUST = FLIGHT.THRUST;
const BOOST = FLIGHT.BOOST;
const SLOW = FLIGHT.SLOW;
const VMIN = FLIGHT.VMIN;
const VMAX = FLIGHT.VMAX;
const CLEAR = FLIGHT.CLEAR;
const DASH_SPEED = FLIGHT.DASH_SPEED;
const DASH_TIME = FLIGHT.DASH_TIME;
const DASH_CD = FLIGHT.DASH_CD;
/* R-23 C1 转场：盖层 160ms 入 + 120ms 停 + 140ms 余量 = 420ms；任意键/点击可立即跳。 */
const TRANSITION_MS = 420;
const TRANSITION_SKIP_MS = 60;
const LAND_RADIUS = 150;

const damp = (cur, target, rate, dt) => cur + (target - cur) * (1 - Math.exp(-rate * dt));
const dampAngle = (cur, target, rate, dt) => {
  let d = target - cur;
  d = Math.atan2(Math.sin(d), Math.cos(d));
  return cur + d * (1 - Math.exp(-rate * dt));
};
const smooth01 = (x) => {
  const t = clamp(x, 0, 1);
  return t * t * (3 - 2 * t);
};

const LORE_DESC = {
  gate: '六十级石阶自山门盘旋而上，牌坊十四米，八盏石灯照着一阶一阶的旧苔。',
  sword: '四十一米折剑插在八卦石台中央，断口悬着锁链，八把巨剑与碑林围着它低鸣。',
  tower: '二十四米心渊塔立在后山深潭里，倒影随涟漪轻晃，暖灯映着半池水。',
  lamps: '烬灯阵九盏长明，风过时灯芯一齐摇；守灯的人说，灯不灭，路就还在。',
  trib: '渡劫台孤峰高出云海二百四十米，天梯、链柱与雷云都在等下一道天光。',
  cloud: '云海在灵墟山脚下翻涌，御剑贴着云沿飞，能听见风从很远的地方来。',
};

/* ------------------------------ DOM ------------------------------ */

const canvas = $('#game');
const bootEl = $('#boot');
const errEl = $('#err');
const startEl = $('#start');
const pauseEl = $('#pause');
const journalEl = $('#journal');
const transitionEl = $('#transition');
const promptEl = $('#prompt');
const promptKeyEl = $('#prompt-key');
const promptTextEl = $('#prompt-text');
const feedbackEl = $('#feedback');
const flashEl = $('#flash');
const toastEl = $('#toast');
const hudEl = $('#hud');
const stSpeed = $('#st-speed');
const stAlt = $('#st-alt');
const stDestroyed = $('#st-destroyed');
const stLore = $('#st-lore');
const stFps = $('#st-fps');
const stAnchor = $('#st-anchor');
const stAnchorDist = $('#st-anchor-dist');
const startStatsEl = $('#start-stats');
const jListEl = $('#j-list');
const jSumEl = $('#j-sum');
const miniEl = $('#minimap');
const mmCtx = miniEl ? miniEl.getContext('2d') : null;

const textCache = new WeakMap();
function setText(el, txt) {
  if (!el) return;
  if (textCache.get(el) === txt) return;
  textCache.set(el, txt);
  el.textContent = txt;
}
const htmlCache = new WeakMap();
function setHtml(el, html) {
  if (!el) return;
  if (htmlCache.get(el) === html) return;
  htmlCache.set(el, html);
  el.innerHTML = html;
}

let toastTimer = 0;
function showToast(text, ms = 2300) {
  if (!toastEl) return;
  toastEl.textContent = text;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), ms);
}

let feedbackT = 0;
function setFeedback(text, strong = false) {
  if (!feedbackEl) return;
  feedbackEl.textContent = text;
  feedbackEl.classList.toggle('hit', !!strong);
  feedbackEl.classList.add('show');
  feedbackT = 2.2;
}

let flashT = 0;
function flashScreen(strong = false) {
  if (!flashEl) return;
  flashEl.classList.toggle('strong', !!strong);
  flashEl.classList.add('show');
  flashT = 0.22;
}

/* ------------------------------ 存档 ------------------------------ */

const saveInfo = loadYunjianSave();
let save = saveInfo.save;
let migratedBanner = saveInfo.migrated;
if (saveInfo.source === 'default') writeYunjianSave(save); // 首进无旧档：落一份新键，后续只认新键

function persist() {
  writeYunjianSave(save);
}

/* ------------------------------ 渲染器 / 场景 ------------------------------ */

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', alpha: false });
} catch (e) {
  if (errEl) errEl.textContent = 'WebGL 初始化失败：' + (e?.message || e);
  throw e;
}
let rendererName = '';
try {
  const gl = renderer.getContext();
  const dbg = gl.getExtension('WEBGL_debug_renderer_info');
  rendererName = String((dbg && gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) || gl.getParameter(gl.RENDERER) || '');
} catch { /* ignore */ }
const isSoftware = /swiftshader|llvmpipe|software/i.test(rendererName);
const dprCap = Math.min(window.devicePixelRatio || 1, LOW_Q || isSoftware ? 1 : Q.dprCap);
renderer.setPixelRatio(dprCap);
renderer.setSize(window.innerWidth, window.innerHeight, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = Q.exposure;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(68, window.innerWidth / window.innerHeight, 0.12, 5200);

const world = new World(scene, { quality: QUALITY_NAME });
const anchors = new Anchors(scene, { low: LOW_Q, quality: QUALITY_NAME });
const particles = new Particles(scene, Q.particles);
const hero = new Hero(scene);

/* ------------------------------ 状态 ------------------------------ */

let mode = 'start'; // start | fly | pause | leaving
let journalOpen = false;
let leaving = false;
let leaveTimer = 0;
let previousMode = 'fly';
const keys = { throttle: false, brake: false, left: false, right: false, boost: false, up: false, down: false };
const touchState = { boost: false, up: false, down: false };
let prevBoost = false;

const flight = {
  pos: new THREE.Vector3(),
  vel: new THREE.Vector3(),
  prevVel: new THREE.Vector3(),
  fwd: new THREE.Vector3(0, 0, -1),
  yaw: Math.PI,
  pitch: -0.03,
  roll: 0,
  speed: CRUISE,
  boosting: 0,
  boostKick: 0,
  turnRate: 0,
  pitchRate: 0,
  vy: 0,
  agl: 10,
  low: 0,
  alt: 0,
  bump: 0,
  dashT: 0,
  dashCd: 0,
  invuln: 0,
  bob: 0,
  bobV: 0,
};
let lookYaw = Math.PI;
let lookPitch = -0.03;
let lookIdle = 0;
let locked = false;
let drag = null;
let boundaryNoted = false;
let worldTime = 0;
let nearLore = null;
let canLand = false;
let lastHudAt = 0;
let fpsAcc = 0;
let fpsN = 0;
let fpsShown = 0;
let debugFreeze = false;
let startedOnce = false;

/* ------------------------------ 破坏 ------------------------------ */

const destruction = new Destruction(scene, {
  low: LOW_Q,
  onFx: (x, y, z, type, power) => {
    save = addDestroyed(save, type, 1);
    persist();
    const col =
      type === 'tree' ? [0.55, 0.82, 0.46]
        : type === 'rock' ? [0.74, 0.74, 0.68]
          : type === 'sword' ? [0.7, 0.86, 1.0]
            : [0.78, 0.58, 0.34];
    particles.burst(x, y, z, col, LOW_Q ? 10 : 15 + Math.round(power * 4), 4.2 * power);
    flight.bump = Math.max(flight.bump, 0.1 + power * 0.06);
  },
});

/* ------------------------------ 五技能 ------------------------------ */

const skills = new Skills(scene, {
  destruction,
  surfaceAt,
  low: LOW_Q,
  canCast: () => mode === 'fly' && !journalOpen,
  onCast: (def) => {
    setFeedback(def.windup > 0 ? `${def.name} · 起手` : def.name, false);
    flight.bump = Math.max(flight.bump, def.id === 'seal' || def.id === 'rain' ? 0.2 : 0.1);
    if (def.id === 'rain' || def.id === 'seal') flashScreen(false);
  },
  onBlocked: (def, cd, winding) => {
    setFeedback(winding ? `${def.name} · 起手中` : `${def.name} · 冷却 ${cd >= 10 ? Math.ceil(cd) : cd.toFixed(1)}s`, false);
  },
  onHit: ({ def, hits, x, y, z }) => {
    setFeedback(`${def.name} · 命中 ${hits.length}`, true);
    flight.bump = Math.max(flight.bump, def.id === 'rain' ? 0.48 : def.id === 'seal' ? 0.4 : 0.22);
    const cs = SKILLS.find((s) => s.id === def.id)?.color ?? def.color;
    const cc = new THREE.Color(cs);
    for (let i = 0; i < Math.min(6, hits.length); i++) {
      const h = hits[i];
      particles.burst(h.x, h.y + 1.4, h.z, [cc.r, cc.g, cc.b], LOW_Q ? 8 : 14, 4.2);
    }
    if (def.id === 'rain' || def.id === 'seal') flashScreen(def.id === 'rain');
    else flashScreen(false);
  },
});

/* 剑气尾迹（很轻的一根线） */
const TRAIL_N = 26;
const trailPos = new Float32Array(TRAIL_N * 3);
const trailGeo = new THREE.BufferGeometry();
trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPos, 3));
const trailLine = new THREE.Line(
  trailGeo,
  new THREE.LineBasicMaterial({ color: 0xa9dcff, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })
);
trailLine.frustumCulled = false;
scene.add(trailLine);
const trailHist = [];
function updateTrail() {
  if (mode !== 'fly') {
    trailLine.visible = false;
    return;
  }
  trailLine.visible = true;
  const p = flight.pos;
  trailHist.unshift(new THREE.Vector3(p.x, p.y - 0.15, p.z));
  if (trailHist.length > TRAIL_N) trailHist.length = TRAIL_N;
  for (let i = 0; i < TRAIL_N; i++) {
    const h = trailHist[Math.min(i, trailHist.length - 1)] || p;
    trailPos[i * 3] = h.x;
    trailPos[i * 3 + 1] = h.y;
    trailPos[i * 3 + 2] = h.z;
  }
  trailGeo.attributes.position.needsUpdate = true;
  trailLine.material.opacity = 0.16 + flight.boosting * 0.32 + (flight.dashT > 0 ? 0.3 : 0);
}

/* ------------------------------ 提示 / 见闻 ------------------------------ */

function findNearLore() {
  let best = null;
  let bd = 1e9;
  for (const l of anchors.lore) {
    const d = Math.hypot(flight.pos.x - l.x, flight.pos.z - l.z);
    const dy = Math.abs(flight.pos.y - l.y);
    if (d < l.r && dy < 36 && d < bd) {
      bd = d;
      best = l;
    }
  }
  return best;
}

function canLandNow() {
  const dx = flight.pos.x - ANCHOR_POINTS.backhill.x;
  const dz = flight.pos.z - ANCHOR_POINTS.backhill.z;
  return Math.hypot(dx, dz) < LAND_RADIUS && flight.pos.y < 150;
}

function tryRecordLore() {
  if (mode !== 'fly' || journalOpen) return false;
  const l = findNearLore();
  if (!l) {
    showToast('附近没有可记的见闻（靠近石阶/折剑/心渊塔/烬灯/渡劫台/云海）');
    return false;
  }
  const had = !!save.seen[l.id];
  if (!had) {
    save = markInsight(save, l.id);
    persist();
    const n = seenCount(save);
    showToast(`见闻 · ${l.label}（${n}/6）`);
    setFeedback(`见闻 ${n}/6 · ${l.label}`, true);
    particles.burst(l.x, l.y, l.z, [1, 0.86, 0.6], LOW_Q ? 14 : 22, 4.2);
    flashScreen(false);
    updateStartStats();
  } else {
    showToast(`重温 · ${l.label}：${LORE_DESC[l.id] || ''}`, 3200);
  }
  return true;
}

function updateStartStats() {
  if (startStatsEl) {
    startStatsEl.textContent = `见闻 ${seenCount(save)} / 6 · 已破 ${save.destroyed.total} 处` + (migratedBanner ? ' · 已自旧云游档迁移' : '');
  }
}

function renderJournal() {
  if (!jListEl) return;
  jListEl.innerHTML = '';
  for (const d of YUNJIAN_INSIGHTS) {
    const seen = !!save.seen[d.id];
    const row = document.createElement('div');
    row.className = `j-item${seen ? ' seen' : ''}`;
    const dot = document.createElement('span');
    dot.className = 'j-dot';
    const name = document.createElement('span');
    name.className = 'j-name';
    name.textContent = d.label;
    const desc = document.createElement('span');
    desc.className = 'j-desc';
    desc.textContent = seen ? LORE_DESC[d.id] || '' : '尚未遇见 · 御剑靠近后按 E 记入';
    row.append(dot, name, desc);
    jListEl.appendChild(row);
  }
  setText(jSumEl, `${seenCount(save)} / 6`);
}

function toggleJournal(on) {
  journalOpen = on !== undefined ? !!on : !journalOpen;
  if (journalEl) journalEl.classList.toggle('hidden', !journalOpen);
  if (journalOpen) {
    renderJournal();
    document.exitPointerLock?.();
  }
}

/* ------------------------------ 开始 / 暂停 / 落风 ------------------------------ */

function resetFlightAt(sp) {
  flight.pos.set(sp.x, surfaceAt(sp.x, sp.z) + (sp.alt ?? 10), sp.z);
  const yaw = sp.yaw ?? Math.PI;
  flight.yaw = lookYaw = yaw;
  flight.pitch = lookPitch = -0.03;
  flight.roll = 0;
  flight.speed = CRUISE;
  flight.boosting = 0;
  flight.boostKick = 0;
  flight.turnRate = 0;
  flight.pitchRate = 0;
  flight.vy = 0;
  flight.bump = 0;
  flight.dashT = 0;
  flight.dashCd = 0;
  flight.invuln = 0;
  flight.agl = sp.alt ?? 10;
  flight.low = 0;
  flight.alt = 0.4;
  flight.vel.set(0, 0, 0);
  flight.prevVel.set(0, 0, 0);
  flight.fwd.set(Math.sin(yaw), 0, Math.cos(yaw));
  trailHist.length = 0;
  lookIdle = 0;
}

function startFlight(opts = {}) {
  if (mode === 'fly') return false;
  clearTimeout(leaveTimer);
  leaving = false;
  journalOpen = false;
  if (journalEl) journalEl.classList.add('hidden');
  if (pauseEl) pauseEl.classList.add('hidden');
  if (startEl) startEl.classList.add('hidden');
  if (hudEl) hudEl.style.opacity = '';
  document.body.classList.remove('at-start');
  const sp = opts.spawn || SPAWN.gate;
  resetFlightAt(sp);
  const fromBackhill = opts.fromBackhill || sp === SPAWN.backhill;
  mode = 'fly';
  startedOnce = true;
  updateCamera(1 / 60, true);
  updateHud(true);
  if (fromBackhill) showToast('自后山归来 · 三界门在望');
  else showToast('山门起风 · 御剑入灵墟山');
  return true;
}

function backToStart() {
  if (mode === 'leaving') return;
  if (journalEl) journalEl.classList.add('hidden');
  if (pauseEl) pauseEl.classList.add('hidden');
  journalOpen = false;
  resetFlightAt(SPAWN.gate);
  mode = 'start';
  if (startEl) startEl.classList.remove('hidden');
  document.body.classList.add('at-start');
  updateStartStats();
  updateCamera(1 / 60, true);
}

function setPaused(on) {
  if (on) {
    if (mode !== 'fly') return;
    previousMode = mode;
    mode = 'pause';
    if (pauseEl) pauseEl.classList.remove('hidden');
    document.exitPointerLock?.();
  } else {
    if (mode !== 'pause') return;
    mode = 'fly';
    if (pauseEl) pauseEl.classList.add('hidden');
  }
}

let leaveJumped = false;
function leaveToBackhillNow() {
  if (leaveJumped) return false;
  leaveJumped = true;
  clearTimeout(leaveTimer);
  // 保持盖层，直到后山页自己的 #veil 接手；不出现两页之间无反馈的空窗。
  window.location.href = './backhill.html?from=yunjian';
  return true;
}

function landToBackhill() {
  if (mode !== 'fly' || journalOpen) return false;
  if (!canLandNow()) {
    const d = Math.hypot(flight.pos.x - ANCHOR_POINTS.backhill.x, flight.pos.z - ANCHOR_POINTS.backhill.z);
    showToast(`需飞近后山 · 三界门再落风（当前 ${Math.round(d)}m / ${LAND_RADIUS}m）`);
    return false;
  }
  leaving = true;
  leaveJumped = false;
  mode = 'leaving';
  document.exitPointerLock?.();
  save = markLanding(save, { now: Date.now() });
  persist();
  if (transitionEl) {
    transitionEl.classList.add('show');
    transitionEl.setAttribute('aria-hidden', 'false');
  }
  if (promptEl) promptEl.classList.remove('show');
  setFeedback('落风 · 三界门（任意键跳过）', false);
  window.__yunjianLeaveAt = performance.now();
  clearTimeout(leaveTimer);
  leaveTimer = setTimeout(leaveToBackhillNow, TRANSITION_MS);
  return true;
}

/* ------------------------------ 输入 ------------------------------ */

function turnBy(dx, dy) {
  lookYaw -= dx * 0.0034;
  lookPitch = clamp(lookPitch - dy * 0.0028, -0.95, 0.86);
  lookIdle = 0;
}

document.addEventListener('pointerlockchange', () => {
  locked = document.pointerLockElement === canvas;
});

canvas?.addEventListener('pointerdown', (e) => {
  if (mode !== 'fly' || journalOpen) return;
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
  try { canvas.setPointerCapture?.(e.pointerId); } catch { /* ignore */ }
  if (e.pointerType === 'mouse' && !locked) {
    try { canvas.requestPointerLock?.()?.catch?.(() => {}); } catch { /* ignore */ }
  }
});

canvas?.addEventListener('pointermove', (e) => {
  if (mode !== 'fly' || journalOpen) return;
  if (locked) {
    turnBy(e.movementX || 0, e.movementY || 0);
  } else if (drag && e.pointerId === drag.id) {
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    drag.x = e.clientX;
    drag.y = e.clientY;
    turnBy(dx, dy);
  }
});

function endDrag(e) {
  if (drag && (!e || e.pointerId === drag.id)) drag = null;
}
canvas?.addEventListener('pointerup', endDrag);
canvas?.addEventListener('pointercancel', endDrag);
canvas?.addEventListener('contextmenu', (e) => e.preventDefault());

function clearInputs() {
  keys.throttle = keys.brake = keys.left = keys.right = keys.boost = keys.up = keys.down = false;
  touchState.boost = touchState.up = touchState.down = false;
  drag = null;
}

function triggerDash() {
  if (mode !== 'fly' || journalOpen) return false;
  if (flight.dashCd > 0) return false;
  flight.dashCd = DASH_CD;
  flight.dashT = DASH_TIME;
  flight.invuln = DASH_TIME;
  flight.boostKick = Math.max(flight.boostKick, 1);
  setFeedback('风雷翅闪', true);
  flashScreen(false);
  particles.burst(flight.pos.x, flight.pos.y, flight.pos.z, [0.62, 0.9, 1.0], LOW_Q ? 10 : 18, 6, { grav: -1, drag: 2.6, life: 0.8 });
  return true;
}

function castSkill(id) {
  if (mode !== 'fly' || journalOpen) return false;
  return skills.trigger(id, flight);
}

function skillByKey(code) {
  return SKILLS.find((s) => s.key === code || s.digit === code) || null;
}

window.addEventListener('keydown', (e) => {
  const k = e.code;
  if (mode === 'leaving') {
    e.preventDefault();
    if (!e.repeat) leaveToBackhillNow();
    return;
  }
  if (e.repeat && !/^(KeyW|KeyS|KeyA|KeyD|Arrow|Shift|Space|KeyC)/.test(k)) return;
  if (k === 'KeyJ') {
    e.preventDefault();
    if (mode === 'fly' || mode === 'pause') toggleJournal(!journalOpen);
    return;
  }
  if (journalOpen) {
    if (k === 'Escape' || k === 'KeyJ') {
      e.preventDefault();
      toggleJournal(false);
    }
    return;
  }
  if (k === 'KeyW') { keys.throttle = true; e.preventDefault(); }
  else if (k === 'KeyS') { keys.brake = true; e.preventDefault(); }
  else if (k === 'KeyA') { keys.left = true; e.preventDefault(); }
  else if (k === 'KeyD') { keys.right = true; e.preventDefault(); }
  else if (k === 'ShiftLeft' || k === 'ShiftRight') keys.boost = true;
  else if (k === 'Space') {
    e.preventDefault();
    if (mode === 'start') startFlight();
    else if (mode === 'fly') keys.up = true;
    else if (mode === 'pause') setPaused(false);
  } else if (k === 'KeyC') {
    if (mode === 'fly') keys.down = true;
  } else if (k === 'KeyQ') {
    if (mode === 'fly') triggerDash();
  } else if (k === 'KeyE') {
    if (mode === 'fly') tryRecordLore();
  } else if (k === 'KeyR' || k === 'Enter') {
    if (mode === 'start') startFlight();
    else if (mode === 'pause') setPaused(false);
    else if (mode === 'fly') {
      e.preventDefault();
      landToBackhill();
    }
  } else if (k === 'Escape' || k === 'KeyP') {
    if (mode === 'fly') setPaused(true);
    else if (mode === 'pause') setPaused(false);
  } else if (mode === 'fly') {
    const sd = skillByKey(k);
    if (sd) {
      e.preventDefault();
      castSkill(sd.id);
    }
  }
});

window.addEventListener('keyup', (e) => {
  const k = e.code;
  if (k === 'KeyW') keys.throttle = false;
  else if (k === 'KeyS') keys.brake = false;
  else if (k === 'KeyA') keys.left = false;
  else if (k === 'KeyD') keys.right = false;
  else if (k === 'ShiftLeft' || k === 'ShiftRight') keys.boost = false;
  else if (k === 'Space') keys.up = false;
  else if (k === 'KeyC') keys.down = false;
});

window.addEventListener('blur', () => clearInputs());

for (const btn of document.querySelectorAll('[data-touch]')) {
  const action = btn.dataset.touch;
  const held = action === 'boost' || action === 'up' || action === 'down';
  btn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    try { btn.setPointerCapture?.(e.pointerId); } catch { /* ignore */ }
    if (action === 'boost') touchState.boost = true;
    else if (action === 'up') touchState.up = true;
    else if (action === 'down') touchState.down = true;
    else if (action === 'dash') triggerDash();
    else if (action === 'land') landToBackhill();
    else if (action === 'lore') tryRecordLore();
    else if (action === 'journal') toggleJournal(true);
    else if (action === 'pause') setPaused(mode !== 'pause');
    btn.classList.add('active');
  });
  const release = (e) => {
    if (e) { e.preventDefault(); }
    if (action === 'boost') touchState.boost = false;
    else if (action === 'up') touchState.up = false;
    else if (action === 'down') touchState.down = false;
    btn.classList.remove('active');
  };
  btn.addEventListener('pointerup', release);
  btn.addEventListener('pointercancel', release);
  if (!held) btn.addEventListener('pointerleave', () => btn.classList.remove('active'));
}

$('#btn-start')?.addEventListener('click', () => startFlight());
$('#btn-resume')?.addEventListener('click', () => setPaused(false));
$('#btn-pause-journal')?.addEventListener('click', () => {
  setPaused(false);
  toggleJournal(true);
});
$('#btn-to-start')?.addEventListener('click', backToStart);
$('#j-close')?.addEventListener('click', () => toggleJournal(false));
/* R-23 C1：落地盖层可点击跳过（键盘同样可跳）。 */
transitionEl?.addEventListener('pointerdown', (e) => {
  if (mode !== 'leaving') return;
  e.preventDefault();
  leaveToBackhillNow();
});

/* ------------------------------ 镜头 ------------------------------ */

const cam = { yaw: Math.PI, pitch: -0.03, pos: new THREE.Vector3(), fov: 68, roll: 0 };
const qTmp = new THREE.Quaternion();
const zAxis = new THREE.Vector3(0, 0, 1);
const tmpDir = new THREE.Vector3();
const tmpDesired = new THREE.Vector3();
const tmpLook = new THREE.Vector3();

function updateCamera(dt, snap = false) {
  const f = flight;
  let targetYaw = f.yaw;
  let targetPitch = f.pitch * 0.72;
  if (mode === 'start') {
    targetYaw = f.yaw + 0.22 + Math.sin(worldTime * 0.15) * 0.16;
    targetPitch = -0.05;
  }
  if (snap) {
    cam.yaw = targetYaw;
    cam.pitch = targetPitch;
    cam.roll = f.roll * 0.55;
    cam.fov = 68;
  } else {
    cam.yaw = dampAngle(cam.yaw, targetYaw, 6.5, dt);
    cam.pitch = damp(cam.pitch, targetPitch, 5.5, dt);
    cam.roll = damp(cam.roll, f.roll * 0.55, 6, dt);
  }
  const cp = Math.cos(cam.pitch);
  tmpDir.set(Math.sin(cam.yaw) * cp, Math.sin(cam.pitch), Math.cos(cam.yaw) * cp);
  const dist = 6.6 + f.boosting * 1.5 + f.boostKick * 0.7 + (f.dashT > 0 ? 1.1 : 0) + (mode === 'start' ? 1.2 : 0);
  const height = 1.62 + (f.dashT > 0 ? 0.25 : 0);
  tmpDesired.copy(f.pos).addScaledVector(tmpDir, -dist);
  tmpDesired.y += height;
  const floor = surfaceAt(tmpDesired.x, tmpDesired.z) + 0.85;
  if (tmpDesired.y < floor) tmpDesired.y = floor;
  if (snap) cam.pos.copy(tmpDesired);
  else cam.pos.lerp(tmpDesired, 1 - Math.exp(-9 * dt));

  const shake = 0.022 * f.boosting + 0.1 * f.boostKick + 0.16 * f.bump;
  camera.position.copy(cam.pos);
  if (shake > 0.002) {
    camera.position.x += (Math.sin(worldTime * 41.3) + Math.sin(worldTime * 67.7)) * 0.5 * shake * 0.4;
    camera.position.y += (Math.sin(worldTime * 47.1 + 1) + Math.sin(worldTime * 73.9)) * 0.5 * shake * 0.4;
  }
  tmpLook.copy(f.pos).addScaledVector(tmpDir, 3.2);
  tmpLook.y += 0.7;
  camera.up.set(0, 1, 0);
  camera.lookAt(tmpLook);
  qTmp.setFromAxisAngle(zAxis, -cam.roll);
  camera.quaternion.multiply(qTmp);

  const targetFov = 68 + f.boosting * 17 + f.boostKick * 5 + (f.dashT > 0 ? 6 : 0);
  cam.fov = snap ? targetFov : damp(cam.fov, targetFov, 5, dt);
  if (Math.abs(camera.fov - cam.fov) > 0.01) {
    camera.fov = cam.fov;
    camera.updateProjectionMatrix();
  }
}

/* ------------------------------ 飞行 ------------------------------ */

function updateFly(dt) {
  const yawPrev = flight.yaw;
  const pitchPrev = flight.pitch;

  if (keys.left) { lookYaw += FLIGHT.TURN_HELD * dt; lookIdle = 0; }
  if (keys.right) { lookYaw -= FLIGHT.TURN_HELD * dt; lookIdle = 0; }
  const anyLook = !!drag || locked || keys.left || keys.right || keys.up || keys.down || touchState.up || touchState.down;
  if (anyLook) lookIdle = 0;
  else lookIdle += dt;
  if (lookIdle > 2.8) lookPitch = damp(lookPitch, -0.02, 0.35, dt);

  flight.yaw = dampAngle(flight.yaw, lookYaw, FLIGHT.YAW_FOLLOW, dt);
  flight.pitch = damp(flight.pitch, lookPitch, FLIGHT.PITCH_FOLLOW, dt);
  let dy = flight.yaw - yawPrev;
  dy = Math.atan2(Math.sin(dy), Math.cos(dy));
  flight.turnRate = damp(flight.turnRate, dy / Math.max(dt, 1e-4), 8, dt);
  flight.pitchRate = damp(flight.pitchRate, (flight.pitch - pitchPrev) / Math.max(dt, 1e-4), 8, dt);
  flight.roll = damp(flight.roll, clamp(flight.turnRate / FLIGHT.TURN_ROLL_DIV, -1, 1) * FLIGHT.ROLL_MAX, FLIGHT.ROLL_DAMP, dt);

  // 借风 / 冲刺 / 冷却
  if (flight.dashCd > 0) flight.dashCd = Math.max(0, flight.dashCd - dt);
  if (flight.dashT > 0) flight.dashT = Math.max(0, flight.dashT - dt);
  if (flight.invuln > 0) flight.invuln = Math.max(0, flight.invuln - dt);
  const wantBoost = !!(keys.boost || touchState.boost) && !keys.brake;
  if (wantBoost && !prevBoost) flight.boostKick = 1;
  prevBoost = wantBoost;
  flight.boostKick = Math.max(0, flight.boostKick - dt * 1.8);
  flight.boosting = damp(flight.boosting, wantBoost ? 1 : 0, wantBoost ? 5.5 : 2.6, dt);

  // 速度：自动巡航 + W 推/S 收 + Shift 借风 + 俯冲换速
  // R-23 C1：按目标速度与实际差用「加速度上限」逼近；起速/回落/刹停各有独立加速度。
  let target = CRUISE;
  if (keys.brake) target = SLOW;
  else if (keys.throttle) target = THRUST;
  if (flight.boosting > 0.02) target = lerp(target, BOOST, flight.boosting);
  if (flight.dashT > 0) target = Math.max(target, DASH_SPEED);
  const grav = -Math.sin(flight.pitch) * 16 * FLIGHT.GRAV_SCALE * (flight.boosting > 0.3 ? 1.08 : 1);
  const diff = target - flight.speed;
  let accel;
  if (flight.dashT > 0 && diff > 0) accel = FLIGHT.ACCEL_DASH;
  else if (diff > 0) accel = flight.boosting > 0.3 ? FLIGHT.ACCEL_BOOST : keys.throttle ? FLIGHT.ACCEL_THRUST : FLIGHT.ACCEL_CRUISE;
  else accel = keys.brake ? FLIGHT.DECEL_BRAKE : FLIGHT.ACCEL_RETURN;
  const dv = clamp(diff, -accel * dt, accel * dt);
  flight.speed = clamp(flight.speed + dv + grav * dt, VMIN, VMAX);

  // 升 / 降：不改「一按就弹」，用低阻尼跟随给爬升一段柔和起步。
  const climbIn = ((keys.up || touchState.up) ? 1 : 0) - ((keys.down || touchState.down) ? 1 : 0);
  flight.vy = damp(flight.vy, climbIn * FLIGHT.CLIMB_SPEED, FLIGHT.CLIMB_DAMP, dt);

  const cp = Math.cos(flight.pitch);
  flight.fwd.set(Math.sin(flight.yaw) * cp, Math.sin(flight.pitch), Math.cos(flight.yaw) * cp);
  flight.prevVel.copy(flight.vel);
  flight.vel.copy(flight.fwd).multiplyScalar(flight.speed);
  flight.pos.addScaledVector(flight.vel, dt);
  flight.pos.y += flight.vy * dt;

  // 巨构碰撞：推开
  for (const c of anchors.colliders) {
    if (flight.pos.y < c.y0 - 1.5 || flight.pos.y > c.y1 + 1.5) continue;
    const dx = flight.pos.x - c.x;
    const dz = flight.pos.z - c.z;
    const d = Math.hypot(dx, dz);
    const minD = c.r + 1.6;
    if (d < minD && d > 0.001) {
      const push = minD - d;
      flight.pos.x += (dx / d) * push;
      flight.pos.z += (dz / d) * push;
      flight.bump = Math.max(flight.bump, 0.26);
      flight.speed = Math.max(VMIN, flight.speed * 0.74);
    }
  }

  // 地表 / 水面软垫（R-23 C1：贴地柔垫 + 自动回平，俯冲不会一头砸死）
  let floor = surfaceAt(flight.pos.x, flight.pos.z) + CLEAR;
  const dpool = Math.hypot(flight.pos.x - POOL_CENTER.x, flight.pos.z - POOL_CENTER.z);
  if (dpool < POOL_CENTER.r && flight.pos.y < WORLD.waterY + 1.4) floor = Math.max(floor, WORLD.waterY + 1.4);
  const hug = flight.pos.y - surfaceAt(flight.pos.x, flight.pos.z);
  if (hug < CLEAR + FLIGHT.HUG_ALT) {
    // 贴地气流：接近地面时逐渐把俯仰/侧倾托回平，保留手动抬头/低头操作权。
    const near = clamp(1 - (hug - CLEAR) / FLIGHT.HUG_ALT, 0, 1);
    if (!keys.up && !keys.down && !touchState.up && !touchState.down && flight.pitch < 0.02) {
      flight.pitch = damp(flight.pitch, 0.02, FLIGHT.HUG_LEVEL_RATE * near, dt);
    }
    flight.roll = damp(flight.roll, 0, 2.6 * near, dt);
  }
  if (flight.pos.y < floor) {
    const depth = floor - flight.pos.y;
    flight.vy = Math.max(flight.vy, depth * FLIGHT.FLOOR_PUSH);
    flight.pos.y = damp(flight.pos.y, floor, FLIGHT.FLOOR_DAMP, dt);
    if (flight.pos.y < floor - 1.6) flight.pos.y = floor - 1.6;
    flight.bump = Math.max(flight.bump, 0.08);
    if (flight.pitch < 0.02) flight.pitch = damp(flight.pitch, 0.02, 6, dt);
  }
  if (flight.pos.y > 360) {
    flight.pos.y = damp(flight.pos.y, 360, 4, dt);
    if (flight.pitch > 0) flight.pitch = damp(flight.pitch, 0, 4, dt);
  }

  // 边界云海回卷（R-23 B5：外缘放到海面之上，可贴海飞）
  let out = false;
  const bx = WORLD.xMax - 5;
  const bzMax = WORLD.zMax - 5;
  const bzMin = WORLD.zMin + 5;
  if (flight.pos.x > bx) { flight.pos.x = damp(flight.pos.x, bx, 1.4, dt); out = true; }
  if (flight.pos.x < -bx) { flight.pos.x = damp(flight.pos.x, -bx, 1.4, dt); out = true; }
  if (flight.pos.z > bzMax) { flight.pos.z = damp(flight.pos.z, bzMax, 1.4, dt); out = true; }
  if (flight.pos.z < bzMin) { flight.pos.z = damp(flight.pos.z, bzMin, 1.4, dt); out = true; }
  if (out && !boundaryNoted) {
    boundaryNoted = true;
    showToast('云海无路，风把你送回山界');
    setTimeout(() => { boundaryNoted = false; }, 4000);
  }

  // 撞角破坏
  const ramHits = destruction.ram(flight.pos, flight.speed, dt, flight.fwd);
  if (ramHits.length) flight.bump = Math.max(flight.bump, 0.2);

  flight.bump = Math.max(0, flight.bump - dt * 2.2);
  flight.agl = flight.pos.y - surfaceAt(flight.pos.x, flight.pos.z);
  flight.alt = clamp(1 - (flight.agl - CLEAR) / 10, 0, 1);
  flight.low = clamp(1 - (flight.agl - CLEAR) / 5.5, 0, 1);
}

/* ------------------------------ HUD / 提示 ------------------------------ */

function updatePrompt() {
  if (!promptEl) return;
  if (mode !== 'fly') {
    promptEl.classList.remove('show');
    return;
  }
  nearLore = findNearLore();
  canLand = canLandNow();
  if (!nearLore && !canLand) {
    promptEl.classList.remove('show');
    return;
  }
  let key = 'E';
  let text = '';
  if (nearLore && canLand) {
    key = 'E / R';
    text = `记见闻 · ${nearLore.label}${save.seen[nearLore.id] ? '（已录）' : ''}　·　R 落风入后山`;
  } else if (nearLore) {
    key = 'E';
    text = `记见闻 · ${nearLore.label}${save.seen[nearLore.id] ? '（已录）' : ''}`;
  } else {
    key = 'R';
    text = '落风入后山 · 三界门';
  }
  if (promptKeyEl) setText(promptKeyEl, key);
  if (promptTextEl) setText(promptTextEl, text);
  promptEl.classList.add('show');
}

function nearestAnchor() {
  let best = ANCHORS[0];
  let bd = 1e18;
  for (const a of ANCHORS) {
    const d = Math.hypot(flight.pos.x - a.x, flight.pos.z - a.z);
    if (d < bd) { bd = d; best = a; }
  }
  return { a: best, d: bd };
}

function drawMinimap() {
  if (!mmCtx) return;
  const W = miniEl.width;
  const H = miniEl.height;
  const sx = W / (WORLD.xMax - WORLD.xMin);
  const sz = H / (WORLD.zMax - WORLD.zMin);
  const tx = (x) => (x - WORLD.xMin) * sx;
  const tz = (z) => (z - WORLD.zMin) * sz;
  mmCtx.clearRect(0, 0, W, H);
  const bg = mmCtx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, 'rgba(10,20,28,.92)');
  bg.addColorStop(1, 'rgba(6,12,18,.96)');
  mmCtx.fillStyle = bg;
  mmCtx.fillRect(0, 0, W, H);
  // 后山盆地与云海观景
  mmCtx.fillStyle = 'rgba(120,150,140,.12)';
  mmCtx.beginPath();
  mmCtx.arc(tx(0), tz(-300), 100 * sx, 0, Math.PI * 2);
  mmCtx.fill();
  // 锚点
  for (const a of ANCHORS) {
    const x = tx(a.x);
    const y = tz(a.z);
    mmCtx.fillStyle = a.color;
    mmCtx.beginPath();
    mmCtx.arc(x, y, 5.5, 0, Math.PI * 2);
    mmCtx.fill();
    mmCtx.globalAlpha = 0.22;
    mmCtx.beginPath();
    mmCtx.arc(x, y, 11, 0, Math.PI * 2);
    mmCtx.fill();
    mmCtx.globalAlpha = 1;
    mmCtx.fillStyle = 'rgba(240,232,214,.78)';
    mmCtx.font = '600 17px "Songti SC", serif';
    mmCtx.textAlign = 'center';
    const short = a.id === 'gate' ? '山门' : a.id === 'sword' ? '剑冢' : a.id === 'backhill' ? '后山' : '渡劫';
    mmCtx.fillText(short, x, y - 12);
  }
  // 见闻点
  for (const l of anchors.lore) {
    const seen = !!save.seen[l.id];
    mmCtx.strokeStyle = seen ? '#ffd58e' : 'rgba(232,201,138,.55)';
    mmCtx.lineWidth = 2;
    mmCtx.beginPath();
    mmCtx.arc(tx(l.x), tz(l.z), seen ? 4.5 : 3.5, 0, Math.PI * 2);
    if (seen) { mmCtx.fillStyle = 'rgba(255,213,142,.8)'; mmCtx.fill(); }
    else mmCtx.stroke();
  }
  // 玩家箭头
  const px = tx(flight.pos.x);
  const py = tz(flight.pos.z);
  const ang = Math.atan2(flight.fwd.x, -flight.fwd.z);
  mmCtx.save();
  mmCtx.translate(px, py);
  mmCtx.rotate(ang);
  mmCtx.fillStyle = '#fff2d2';
  mmCtx.beginPath();
  mmCtx.moveTo(0, -10);
  mmCtx.lineTo(6.5, 7);
  mmCtx.lineTo(0, 3.5);
  mmCtx.lineTo(-6.5, 7);
  mmCtx.closePath();
  mmCtx.fill();
  mmCtx.restore();
}

function updateHud(force = false) {
  const now = performance.now();
  if (!force && now - lastHudAt < 70) return;
  lastHudAt = now;
  setHtml(stSpeed, `${Math.round(flight.speed)}<small>m/s</small>`);
  setHtml(stAlt, `${Math.max(0, Math.round(flight.agl))}<small>m</small>`);
  setText(stDestroyed, String(save.destroyed.total));
  setText(stLore, `${seenCount(save)}/6`);
  setText(stFps, fpsShown ? String(fpsShown) : '—');
  const { a, d } = nearestAnchor();
  setText(stAnchor, a.name);
  setText(stAnchorDist, `${Math.round(d)}m`);
  drawMinimap();
}

/* ------------------------------ 主更新 ------------------------------ */

function update(dt) {
  worldTime += dt;
  if (mode === 'fly') updateFly(dt);
  anchors.update(dt, flight.pos.x, flight.pos.z, flight.pos.y, worldTime);
  destruction.update(dt, flight.pos.x, flight.pos.z);
  skills.update(dt, flight, worldTime);
  particles.update(dt);
  world.update(dt, worldTime, flight.pos.x, flight.pos.z, flight.pos.y);
  hero.update(dt, flight, worldTime, camera);
  hero.setShadow(flight.pos.x, surfaceAt(flight.pos.x, flight.pos.z), flight.agl, flight.pos.z);
  updateTrail();
  if (mode !== 'leaving') updateCamera(dt);
  if (feedbackT > 0) { feedbackT -= dt; if (feedbackT <= 0 && feedbackEl) feedbackEl.classList.remove('show', 'hit'); }
  if (flashT > 0) { flashT -= dt; if (flashT <= 0 && flashEl) flashEl.classList.remove('show', 'strong'); }
  if (mode === 'fly') updatePrompt();
  else if (promptEl) promptEl.classList.remove('show');
  updateHud(false);
}

let last = performance.now();
let bootHidden = false;
function hideBoot() {
  if (bootHidden) return;
  bootHidden = true;
  if (bootEl) bootEl.classList.add('hide');
  if (!window.__yunjianReadyAt) window.__yunjianReadyAt = Math.round(performance.now());
  window.__yunjianReady = true;
}

function renderOnce(forceReflect = false) {
  world.renderReflection(renderer, scene, camera, forceReflect);
  renderer.render(scene, camera);
  if (!window.__yunjianFirstFrameAt) {
    window.__yunjianFirstFrameAt = Math.round(performance.now());
    hideBoot();
  }
}

function loop(now) {
  requestAnimationFrame(loop);
  if (debugFreeze) {
    last = now;
    return;
  }
  /* R-23 C1：落地盖层期间不重渲染，避免软件渲染把 420ms 跳转定时器拖长。 */
  if (mode === 'leaving') {
    last = now;
    return;
  }
  let rawDt = (now - last) / 1000;
  last = now;
  if (!Number.isFinite(rawDt) || rawDt < 0) rawDt = 0;
  const dt = Math.min(rawDt, 0.05);
  if (!document.hidden) {
    if (!journalOpen && mode !== 'pause') update(dt);
    renderOnce();
    if (rawDt > 0) {
      fpsAcc += rawDt;
      fpsN += 1;
      if (fpsAcc >= 1) {
        fpsShown = Math.round(fpsN / fpsAcc);
        fpsAcc = 0;
        fpsN = 0;
      }
    }
  }
}

/* ------------------------------ 启动 ------------------------------ */

resetFlightAt(SPAWN.gate);
mode = 'start';
document.body.classList.add('at-start');
updateStartStats();
updateCamera(1 / 60, true);
update(0);
updateCamera(1 / 60, true);
renderer.render(scene, camera);
window.__yunjianFirstFrameAt = Math.round(performance.now());
hideBoot();

const spawnQ = qs.get('spawn');
const fromBackhill = qs.get('from') === 'backhill';
const autoStart = qs.has('auto') || qs.get('mode') === 'fly' || spawnQ === 'backhill' || fromBackhill;
if (autoStart) {
  let sp = SPAWN.gate;
  if (spawnQ === 'backhill' || fromBackhill) sp = SPAWN.backhill;
  else if (spawnQ === 'sword') sp = SPAWN.sword;
  else if (spawnQ === 'trib') sp = SPAWN.trib;
  startFlight({ spawn: sp, fromBackhill: spawnQ === 'backhill' || fromBackhill });
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight, false);
});

document.addEventListener('visibilitychange', () => {
  last = performance.now();
  if (document.hidden) clearInputs();
});

requestAnimationFrame(loop);

/* ------------------------------ 调试 / 验收 API ------------------------------ */

if (qs.has('debug') || qs.has('auto') || qs.has('spawn') || qs.has('from') || qs.has('mode')) {
  const debugApi = {
    version: 'R23-B5',
    key: YUNJIAN_KEY,
    quality: () => QUALITY_NAME,
    qualityPreset: () => ({ ...Q }),
    perf: () => ({
      quality: QUALITY_NAME,
      ...world.stats(),
      drawCalls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      points: renderer.info.render.points,
      geometries: renderer.info.memory.geometries,
      textures: renderer.info.memory.textures,
    }),
    tuning: () => ({ ...FLIGHT, TRANSITION_MS, TRANSITION_SKIP_MS }),
    /* 自动化测试：直接驱动按键状态（避免无头键盘事件节流）。 */
    setInput: (patch = {}) => {
      for (const k of Object.keys(keys)) if (k in patch) keys[k] = !!patch[k];
      if ('boost' in patch) touchState.boost = !!patch.boost;
      if ('up' in patch) touchState.up = !!patch.up;
      if ('down' in patch) touchState.down = !!patch.down;
      return { ...keys };
    },
    leave: () => ({ leaving, leaveJumped, transitionMs: TRANSITION_MS }),
    legacyKey: LEGACY_YUJIAN_KEY,
    ready: () => !!window.__yunjianReady,
    timings: () => ({
      readyAt: window.__yunjianReadyAt || null,
      firstFrameAt: window.__yunjianFirstFrameAt || null,
      renderer: rendererName,
      software: isSoftware,
      dpr: renderer.getPixelRatio(),
      quality: QUALITY_NAME,
      transitionMs: TRANSITION_MS,
    }),
    start: (opts) => startFlight(opts || {}),
    toStart: () => backToStart(),
    pause: (on) => setPaused(!!on),
    journal: (on) => toggleJournal(on !== undefined ? !!on : undefined),
    cast: (id) => castSkill(id),
    skill: (id) => castSkill(id),
    dash: () => triggerDash(),
    land: () => landToBackhill(),
    canLand: () => canLandNow(),
    recordLore: () => tryRecordLore(),
    lore: () => ({
      near: findNearLore()?.id || null,
      seen: YUNJIAN_INSIGHTS.filter((d) => save.seen[d.id]).map((d) => d.id),
      count: seenCount(save),
      points: anchors.lore.map((l) => ({ id: l.id, label: l.label, x: l.x, y: l.y, z: l.z, r: l.r })),
    }),
    save: () => JSON.parse(JSON.stringify(save)),
    saveInfo: () => ({
      source: saveInfo.source,
      migrated: saveInfo.migrated,
      newKey: localStorage.getItem(YUNJIAN_KEY),
      legacyKey: localStorage.getItem(LEGACY_YUJIAN_KEY),
    }),
    pos: () => ({ x: flight.pos.x, y: flight.pos.y, z: flight.pos.z, yaw: flight.yaw, pitch: flight.pitch, speed: flight.speed }),
    state: () => ({
      mode,
      journalOpen,
      leaving,
      pos: { x: +flight.pos.x.toFixed(2), y: +flight.pos.y.toFixed(2), z: +flight.pos.z.toFixed(2) },
      yaw: +flight.yaw.toFixed(3),
      pitch: +flight.pitch.toFixed(3),
      roll: +flight.roll.toFixed(3),
      speed: +flight.speed.toFixed(2),
      boosting: +flight.boosting.toFixed(2),
      agl: +flight.agl.toFixed(2),
      dashT: +flight.dashT.toFixed(2),
      dashCd: +flight.dashCd.toFixed(2),
      invuln: +flight.invuln.toFixed(2),
      nearLore: nearLore ? nearLore.id : null,
      canLand: canLandNow(),
      loreCount: seenCount(save),
      seen: [...Object.keys(save.seen)],
      destroyed: { ...save.destroyed },
      destruction: destruction.state(),
      skills: skills.state(),
      anchors: {
        hum: +anchors.hum.toFixed(2),
        backhillFog: +world.backhillK.toFixed(2),
      },
      fps: fpsShown,
      quality: QUALITY_NAME,
      renderer: rendererName,
      software: isSoftware,
      drawCalls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      errors: window.__yunjianErrors.slice(),
    }),
    teleport: (x, z, alt = 12, yaw) => {
      const y = surfaceAt(x, z) + alt;
      flight.pos.set(x, y, z);
      if (Number.isFinite(yaw)) {
        flight.yaw = lookYaw = yaw;
        flight.fwd.set(Math.sin(yaw), 0, Math.cos(yaw));
      }
      flight.agl = alt;
      flight.vy = 0;
      trailHist.length = 0;
      updateCamera(1 / 60, true);
      renderOnce(true);
      return debugApi.state();
    },
    setView: (yaw, pitch) => {
      if (Number.isFinite(yaw)) { flight.yaw = lookYaw = yaw; }
      if (Number.isFinite(pitch)) { flight.pitch = lookPitch = clamp(pitch, -0.95, 0.86); }
      updateCamera(1 / 60, true);
      renderOnce(true);
      return debugApi.state();
    },
    lookAt: (x, z) => {
      const yaw = Math.atan2(x - flight.pos.x, z - flight.pos.z);
      lookYaw = yaw;
      flight.yaw = yaw;
      updateCamera(1 / 60, true);
      return yaw;
    },
    tick: (sec = 1 / 60, render = true) => {
      const step = 1 / 60;
      const n = Math.max(1, Math.round(sec / step));
      for (let i = 0; i < n; i++) update(step);
      if (render) renderOnce(true);
      return debugApi.state();
    },
    render: () => { renderOnce(true); },
    freeze: (on = true) => { debugFreeze = !!on; last = performance.now(); },
    destroyAt: (x, z, radius = 8, power = 2) => destruction.hitSphere(x, (terrainH(x, z) || surfaceAt(x, z)) + 2, z, radius, power, { max: 14, vertical: 14 }),
    get flight() { return flight; },
    get anchors() { return anchors; },
    get destruction() { return destruction; },
    get skills() { return skills; },
    get hero() { return hero; },
    get world() { return world; },
    get camera() { return camera; },
    get scene() { return scene; },
    get renderer() { return renderer; },
  };
  window.__yunjian = debugApi;
}

if (errEl) errEl.textContent = '';
