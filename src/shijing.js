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

const BUILDERS = {
  back: buildBack, abyss: buildAbyss, grove: buildGrove, burn: buildBurn, deep: buildDeep,
};

/* 每景的光照：hemi [天, 地, 强]；sun [色, 强, 偏移, 目标]；exp 曝光 */
const LIGHTS = {
  back: { hemi: ['#c2d8e0', '#5d5a4a', 1.4], sun: ['#ffd0a0', 2.85, [24, 34, 16], [0, 3.2, -3]], exp: 1.06 },
  abyss: { hemi: ['#9cbcc6', '#35443f', 1.3], sun: ['#e8eedc', 2.15, [16, 28, 18], [0, 3, -4]], exp: 1.12 },
  grove: { hemi: ['#a8c0b8', '#33443a', 1.3], sun: ['#f0e2c2', 2.25, [16, 30, 14], [0, 2, -2]], exp: 1.12 },
  burn: { hemi: ['#94a0bc', '#3c3228', 1.02], sun: ['#ffbe88', 1.85, [12, 18, 20], [1, 3.5, -4]], exp: 1.1 },
  deep: { hemi: ['#b4cccc', '#3e4a40', 1.36], sun: ['#ffe2bc', 2.5, [18, 32, 14], [0, 3, -4]], exp: 1.09 },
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
const fallbackEl = $('fallback');
const hudDao = $('hud-dao');
const hudProg = $('hud-prog');
const btnJournal = $('btn-journal');
const btnAudio = $('btn-audio');
const audioTxt = $('audio-txt');
const audioIc = $('audio-ic');
const joyBase = $('joy-base');
const joyKnob = $('joy-knob');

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

const player = { x: 0, z: 0, y: EYE, yaw: 0, pitch: 0, yawT: 0, pitchT: 0 };
const keys = new Set();
const joy = { x: 0, y: 0 };
const walk = { active: false, p: null, tx: 0, tz: 0, t: 0, stuck: 0 };
const audio = createAudio();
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

function updateHud() {
  if (!hudDao) return;
  if (!saveState) { hudDao.textContent = '未开命簿'; return; }
  try {
    const dao = life.daoOf(saveState);
    const rank = life.rankOf(saveState);
    const year = saveState.life && saveState.life.year != null ? saveState.life.year : 0;
    hudDao.textContent = `道行 ${dao} · ${rank.name || '未入道'} · 年 ${year}`;
  } catch { hudDao.textContent = '未开命簿'; }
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
  if (!isMobile) {
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    const scm = sun.shadow.camera;
    scm.left = -25; scm.right = 25; scm.top = 25; scm.bottom = -25; scm.near = 1; scm.far = 135;
    scm.updateProjectionMatrix();
    sun.shadow.bias = -0.0007;
    sun.shadow.normalBias = 0.055;
  }
  worldScene.add(sun);
  renderer.toneMappingExposure = L.exp || 1.05;

  const ctx = {
    scene: worldScene, camera, renderer,
    shadow: !isMobile, mobile: isMobile,
    mats: {}, anims: [], points: [], sky: null, labels: LABELS,
    hemi, sun, flash: null, layout: null,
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
  camera.position.set(player.x, player.y + bob, player.z);
  camera.rotation.set(player.pitch, player.yaw, 0, 'YXZ');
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
function closeOverlays() {
  closeCard();
  closeJournal();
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
  closeOverlays();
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

  document.addEventListener('click', (e) => {
    const c = e.target.closest && e.target.closest('[data-close]');
    if (!c) return;
    const w = c.getAttribute('data-close');
    if (w === 'card') closeCard();
    else if (w === 'journal') closeJournal();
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
    if (e.key === 'Escape') {
      if (overlay) { e.preventDefault(); closeOverlays(); }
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
    canvas: stageEl, antialias: !isMobile, alpha: false,
    powerPreference: 'high-performance', stencil: false, depth: true,
  });
  renderer = r;
  r.setClearColor(0x080c12, 1);
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.05;
  if (!isMobile) {
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
  }
  viewW = window.innerWidth;
  viewH = window.innerHeight;
  r.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.35 : 1.8));
  r.setSize(viewW, viewH, false);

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
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.35 : 1.8));
    renderer.setSize(viewW, viewH, false);
    camera.aspect = viewW / Math.max(1, viewH);
    camera.fov = fovFor(camera.aspect);
    camera.updateProjectionMatrix();
  });
}

/* ------------------------------------------------------------------ */
/* 调试钩子：window.__shijing                                          */
/* ------------------------------------------------------------------ */
function debugState() {
  const obs = currentObs();
  const info = {
    started, ready: !!renderer, webgl: !!renderer, dead, error: bootError || null,
    scene: curId, guest: !saveState, savePresent: !!saveState, loadMs, overlay,
  };
  if (saveState) {
    try {
      info.dao = life.daoOf(saveState);
      info.rank = life.rankOf(saveState).name;
      info.year = saveState.life.year;
      info.merit = saveState.merit || 0;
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
  window.__shijing.scene = () => curId;
}

init().catch((e) => {
  console.warn('[shijing] 初始化失败', e);
  showFallback(e);
});
