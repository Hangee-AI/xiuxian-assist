/* 斗法 3D 舞台
 * ----------------------------------------------------------------------------
 * 复用后山试剑同一套 3D 资产与动作：
 *   - 主角 / 人形对手：assets/models/heromask-lite.glb（Mixamo 骨架）
 *   - 剑术动作：assets/anim/ualanim.json（Sword_Idle / Regular_A/B/C / Block /
 *     Spell_Simple_* / Hit_Chest / Hit_Knockback / Death01）
 *   - 妖兽：assets/abyss/boss.glb / spider.glb / shade.glb
 * 父层（scenes.js）负责规则与 HUD，本层只按父层给的一回合结果演一段 3D 交锋。
 * 通过 window.__duel3d.play({...}) 调用；同源 iframe 直接调用，无需 postMessage。
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as skeletonClone } from 'three/examples/jsm/utils/SkeletonUtils.js';

const Q = new URLSearchParams(location.search);
const ASSET = new URL('./assets/', location.href).href;
const canvas = document.getElementById('stage');
const errEl = document.getElementById('err');
const bgEl = document.getElementById('bg');
if (bgEl) {
  const bgUrl = Q.get('bg') || './assets/scenes/forest-v3.webp';
  bgEl.style.backgroundImage = `url("${bgUrl.replace(/"/g, '%22')}")`;
}
const fail = (msg) => {
  if (!errEl) return;
  errEl.textContent = msg;
  errEl.style.display = 'block';
};

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const easeOut = (k) => 1 - (1 - k) * (1 - k) * (1 - k);
const easeIn = (k) => k * k;
const easeIO = (k) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
} catch (e) {
  fail('3D 斗法场无法启动：' + (e && e.message ? e.message : e));
  throw e;
}
renderer.setClearColor(0x000000, 0);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.16;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 80);
scene.add(new THREE.HemisphereLight(0xc4d8dd, 0x1b221c, 1.65));
const keyLight = new THREE.DirectionalLight(0xfff2dc, 3.0);
keyLight.position.set(3.4, 5.6, 4.6);
scene.add(keyLight);
const rimLight = new THREE.DirectionalLight(0x9dc8e0, 2.8);
rimLight.position.set(-4.2, 2.8, -3.2);
scene.add(rimLight);
const warmFill = new THREE.DirectionalLight(0xffb28f, 0.85);
warmFill.position.set(0.5, 1.6, 5.2);
scene.add(warmFill);

/* 林间空地：把 3D 角色落到地上，避免悬在森林背景前发飘 */
function makeGroundTex() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d');
  const rg = g.createRadialGradient(256, 256, 10, 256, 256, 250);
  rg.addColorStop(0, 'rgba(14,20,15,0.94)');
  rg.addColorStop(0.42, 'rgba(10,16,12,0.8)');
  rg.addColorStop(0.76, 'rgba(7,11,9,0.36)');
  rg.addColorStop(1, 'rgba(5,8,7,0)');
  g.fillStyle = rg;
  g.fillRect(0, 0, 512, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
const groundMat = new THREE.MeshBasicMaterial({
  map: makeGroundTex(), transparent: true, opacity: 0.95, depthWrite: false,
});
const ground = new THREE.Mesh(new THREE.PlaneGeometry(15, 10), groundMat);
ground.rotation.x = -Math.PI / 2;
ground.position.set(0, -0.015, -0.4);
ground.renderOrder = 0;
scene.add(ground);

/* ------------------------------ 时间轴 ------------------------------ */
let timeSpeed = 1;
let timers = [];
let tweens = [];
const wait = (sec) => new Promise((res) => {
  if (sec <= 0 || timeSpeed === 0) {
    if (timeSpeed === 0) timers.push({ t: sec || 0.001, res });
    else res();
    return;
  }
  timers.push({ t: sec, res });
});
const tween = (dur, fn) => new Promise((res) => {
  tweens.push({ t: 0, dur: Math.max(0.001, dur), fn, res });
});
function stepTimeline(dt) {
  if (timeSpeed === 0) return;
  const d = dt * timeSpeed;
  for (let i = timers.length - 1; i >= 0; i--) {
    timers[i].t -= d;
    if (timers[i].t <= 0) {
      const r = timers[i].res;
      timers.splice(i, 1);
      r();
    }
  }
  for (let i = tweens.length - 1; i >= 0; i--) {
    const tw = tweens[i];
    tw.t += d;
    const k = clamp(tw.t / tw.dur, 0, 1);
    try { tw.fn(k); } catch (e) { /* 单个补间不拖垮整场 */ }
    if (k >= 1) {
      tweens.splice(i, 1);
      tw.res();
    }
  }
}

/* ------------------------------ 相机 / 构图 ------------------------------ */
const home = { me: new THREE.Vector3(-1.25, 0, 0), foe: new THREE.Vector3(1.18, 0, 0) };
let portrait = false;
const cam = { dist: 7.3, baseDist: 7.3, y: 1.48, lookY: 1.08, shake: 0, push: 0, pushBack: 0 };

function layoutStage() {
  const w = innerWidth || 1440;
  const h = innerHeight || 900;
  portrait = w / h < 0.82;
  home.me.set(portrait ? -0.72 : -1.25, 0, portrait ? 0.22 : 0);
  home.foe.set(portrait ? 0.54 : 1.18, 0, portrait ? -0.22 : 0);
  cam.baseDist = portrait ? 10.8 : 7.3;
  cam.y = portrait ? 1.48 : 1.48;
  cam.lookY = portrait ? 1.06 : 1.08;
  applyHomeIfIdle();
}
function applyHomeIfIdle() {
  if (busy) return;
  for (const a of [heroActor, foeActor]) {
    if (!a) continue;
    a.holder.position.copy(a.isHero ? home.me : home.foe);
  }
}
function resize() {
  const w = innerWidth || 1440;
  const h = innerHeight || 900;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.4));
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  layoutStage();
}
addEventListener('resize', resize);

function pushCamera(amp = 0.25, hold = 0.16, back = 0.3) {
  tween(hold, (k) => { cam.push = amp * Math.sin(k * Math.PI); });
  tween(hold + back, (k) => { cam.push = amp * (1 - k); });
}
function shakeCamera(amp = 0.05) {
  cam.shake = Math.max(cam.shake, amp);
}

/* ------------------------------ 纹理 / 特效 ------------------------------ */
function makeGlowTex() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const rg = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  rg.addColorStop(0, 'rgba(255,255,255,1)');
  rg.addColorStop(0.2, 'rgba(255,255,255,.92)');
  rg.addColorStop(0.48, 'rgba(255,255,255,.32)');
  rg.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = rg;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function makeSlashTex() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  g.translate(128, 128);
  g.rotate(-0.25);
  g.lineCap = 'round';
  const arc = (r, a0, a1, w, alpha) => {
    g.beginPath();
    g.arc(0, 0, r, a0, a1);
    g.strokeStyle = `rgba(255,255,255,${alpha})`;
    g.lineWidth = w;
    g.shadowColor = 'rgba(255,255,255,.95)';
    g.shadowBlur = 22;
    g.stroke();
  };
  arc(82, -1.1, 1.12, 6, 0.95);
  arc(82, -0.78, 0.8, 20, 0.5);
  arc(82, -0.5, 0.48, 34, 0.22);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function makeShadowTex() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const rg = g.createRadialGradient(64, 64, 2, 64, 64, 62);
  rg.addColorStop(0, 'rgba(0,0,0,.68)');
  rg.addColorStop(0.55, 'rgba(0,0,0,.34)');
  rg.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = rg;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const glowTex = makeGlowTex();
const slashTex = makeSlashTex();
const shadowTex = makeShadowTex();

/* 林间氛围：贴地薄雾 + 浮尘，给 3D 舞台纵深与呼吸感 */
const mistLayer = [];
const motes = (() => {
  const count = 64;
  const geo = new THREE.BufferGeometry();
  const arr = new Float32Array(count * 3);
  const seeds = [];
  for (let i = 0; i < count; i++) {
    arr[i * 3] = (Math.random() - 0.5) * 8.5;
    arr[i * 3 + 1] = 0.25 + Math.random() * 2.7;
    arr[i * 3 + 2] = -1.8 + Math.random() * 3.4;
    seeds.push({ x: arr[i * 3], y: arr[i * 3 + 1], z: arr[i * 3 + 2], p: Math.random() * 6.28, s: 0.4 + Math.random() * 0.6 });
  }
  geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
  const mat = new THREE.PointsMaterial({
    size: 0.05, map: glowTex, color: 0xdceccf, transparent: true, opacity: 0.42,
    depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending,
  });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  pts.renderOrder = 8;
  scene.add(pts);
  return { pts, arr, seeds, count };
})();
for (let i = 0; i < 8; i++) {
  const mat = new THREE.SpriteMaterial({
    map: glowTex, color: 0x9fb8ad, transparent: true, opacity: 0.055 + Math.random() * 0.04,
    depthWrite: false, depthTest: true,
  });
  const sp = new THREE.Sprite(mat);
  const sc = 2.6 + Math.random() * 2.8;
  sp.scale.set(sc * 1.9, sc * 0.55, 1);
  const x = (Math.random() - 0.5) * 8;
  sp.position.set(x, 0.3 + Math.random() * 0.45, -2.9 + Math.random() * 2.1);
  sp.renderOrder = 6;
  scene.add(sp);
  mistLayer.push({ sp, x, v: 0.05 + Math.random() * 0.07, ph: Math.random() * 6.28 });
}
function updateAtmosphere(dt) {
  if (!dt) return;
  const t = performance.now() / 1000;
  for (const m of mistLayer) {
    m.x += m.v * dt;
    if (m.x > 4.8) m.x = -4.8;
    m.sp.position.x = m.x;
    m.sp.position.y = 0.38 + Math.sin(t * 0.18 + m.ph) * 0.07;
  }
  const p = motes.pts.geometry.attributes.position;
  for (let i = 0; i < motes.count; i++) {
    const s = motes.seeds[i];
    let y = s.y + ((t * 0.13 * s.s) % 2.6);
    if (y > 3.0) y -= 2.7;
    motes.arr[i * 3 + 1] = Math.max(0.2, y - 0.25 + 0.25);
    motes.arr[i * 3] = s.x + Math.sin(t * 0.35 + s.p) * 0.28;
  }
  p.needsUpdate = true;
}

const fxList = [];
let impactCount = 0;
function addFx(mesh, life, update) {
  scene.add(mesh);
  fxList.push({ mesh, t: 0, life, update });
}
function spawnBurst(pos, color = 0xffe2b0, scale = 1, life = 0.32) {
  const mat = new THREE.SpriteMaterial({
    map: glowTex, color, transparent: true, opacity: 1, depthWrite: false,
    depthTest: true, blending: THREE.AdditiveBlending,
  });
  const sp = new THREE.Sprite(mat);
  sp.position.copy(pos);
  sp.scale.setScalar(1.25 * scale);
  sp.renderOrder = 30;
  addFx(sp, life, (k, o) => {
    o.mesh.scale.setScalar((1.25 + k * 1.1) * scale);
    o.mesh.material.opacity = Math.pow(1 - k, 1.9) * 0.55;
  });
}
function spawnSlash(pos, dir = 1, color = 0xdff0ff, big = false) {
  const mat = new THREE.MeshBasicMaterial({
    map: slashTex, color, transparent: true, opacity: 0.85, depthWrite: false,
    depthTest: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
  m.position.copy(pos);
  m.position.z += 0.65;
  m.scale.x = (big ? 2.35 : 1.85) * dir;
  m.scale.y = big ? 2.2 : 1.7;
  m.rotation.z = dir > 0 ? -0.55 : 0.55;
  m.renderOrder = 32;
  addFx(m, big ? 0.32 : 0.26, (k, o) => {
    const e = easeOut(k);
    o.mesh.scale.set((big ? 2.75 : 2.15) * dir * (0.78 + e * 0.44), (big ? 2.55 : 2.0) * (0.78 + e * 0.44), 1);
    o.mesh.rotation.z += dir * 0.055;
    o.mesh.material.opacity = (1 - e) * 0.8;
  });
}
function spawnClaw(pos, dir = -1, color = 0xff7a5c, big = false) {
  for (let i = 0; i < 3; i++) {
    const mat = new THREE.MeshBasicMaterial({
      map: slashTex, color, transparent: true, opacity: 0.9, depthWrite: false,
      depthTest: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
    m.position.set(pos.x + (i - 1) * 0.09, pos.y + (i - 1) * 0.17, pos.z + 0.58 + i * 0.04);
    const d = dir * (i === 1 ? 1 : -1);
    const bw = big ? 2.15 : 1.55;
    const bh = big ? 1.9 : 1.35;
    m.scale.set(bw * d, bh, 1);
    m.rotation.z = (dir < 0 ? 0.42 : -0.42) + (i - 1) * 0.18;
    m.renderOrder = 33;
    addFx(m, big ? 0.36 : 0.28, (k, o) => {
      const e = easeOut(k);
      o.mesh.scale.set(bw * d * (0.76 + e * 0.42), bh * (0.76 + e * 0.42), 1);
      o.mesh.material.opacity = (1 - e) * 0.85;
    });
  }
}
function spawnDashStreaks(x0, dir = 1, color = 0xcfeaff) {
  for (let i = 0; i < 4; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color, transparent: true, opacity: 0.3, depthWrite: false, depthTest: false,
      blending: THREE.AdditiveBlending,
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.012), mat);
    const x = x0 - dir * (0.05 + i * 0.07 + Math.random() * 0.06);
    const y = 0.56 + i * 0.22 + Math.random() * 0.05;
    const z = 0.36 + Math.random() * 0.12;
    m.position.set(x, y, z);
    m.renderOrder = 28;
    addFx(m, 0.16 + Math.random() * 0.04, (k, o) => {
      const e = easeOut(k);
      o.mesh.position.x = x - dir * (0.36 * e + i * 0.06);
      o.mesh.material.opacity = (1 - e) * 0.3;
    });
  }
}
function spawnDamageNum(text, pos, color = '#ffe9c4', crit = false) {
  if (!text) return;
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const g = c.getContext('2d');
  g.font = `${crit ? 700 : 600} ${crit ? 132 : 112}px "Songti SC", "Noto Serif SC", "SimSun", serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineWidth = crit ? 18 : 14;
  g.strokeStyle = crit ? 'rgba(36, 16, 6, 0.92)' : 'rgba(4, 6, 8, 0.88)';
  g.strokeText(text, 256, 132);
  g.fillStyle = color;
  g.fillText(text, 256, 132);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, opacity: 1 });
  const sp = new THREE.Sprite(mat);
  sp.position.copy(pos);
  sp.renderOrder = 40;
  const base = crit ? 0.60 : 0.54;
  sp.scale.set(base * 2.2, base, 1);
  const y0 = pos.y;
  addFx(sp, crit ? 1.1 : 0.95, (k, o) => {
    const e = easeOut(k);
    o.mesh.position.y = y0 + 0.55 * e;
    const pop = 1 + 0.26 * Math.max(0, 1 - k * 5);
    o.mesh.scale.set(base * 2.2 * pop, base * pop, 1);
    o.mesh.material.opacity = k < 0.12 ? 1 : Math.pow(1 - (k - 0.12) / 0.88, 1.05);
  });
}
function spawnSparks(pos, color = 0xffcf9a, n = 26, power = 1) {
  const geo = new THREE.BufferGeometry();
  const arr = new Float32Array(n * 3);
  const vel = [];
  for (let i = 0; i < n; i++) {
    arr[i * 3] = pos.x;
    arr[i * 3 + 1] = pos.y;
    arr[i * 3 + 2] = pos.z;
    const a = Math.random() * Math.PI * 2;
    const up = Math.random() * 0.9 + 0.1;
    const sp = (1.4 + Math.random() * 2.6) * power;
    vel.push({ x: Math.cos(a) * sp, y: up * sp * 0.7, z: Math.sin(a) * sp * 0.7 });
  }
  geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
  const mat = new THREE.PointsMaterial({
    size: 0.14, map: glowTex, color, transparent: true, opacity: 1,
    depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
  });
  const pts = new THREE.Points(geo, mat);
  pts.renderOrder = 31;
  addFx(pts, 0.42, (k, o) => {
    const p = o.mesh.geometry.attributes.position.array;
    for (let i = 0; i < n; i++) {
      const v = vel[i];
      v.y -= 5.2 * (1 / 60);
      p[i * 3] += v.x * 0.016;
      p[i * 3 + 1] = Math.max(0.05, p[i * 3 + 1] + v.y * 0.016);
      p[i * 3 + 2] += v.z * 0.016;
    }
    o.mesh.geometry.attributes.position.needsUpdate = true;
    o.mesh.material.opacity = Math.pow(1 - k, 1.3);
  });
}
function spawnRing(pos, color = 0xffd9a0, size = 2.6, life = 0.4) {
  const mat = new THREE.MeshBasicMaterial({
    color, transparent: true, opacity: 0.9, side: THREE.DoubleSide,
    depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const m = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.68, 48), mat);
  m.rotation.x = -Math.PI / 2;
  m.position.set(pos.x, 0.045, pos.z || 0);
  m.renderOrder = 12;
  addFx(m, life, (k, o) => {
    const e = easeOut(k);
    o.mesh.scale.setScalar(0.35 + e * size);
    o.mesh.material.opacity = (1 - e) * 0.85;
  });
}
function spawnProjectile(from, to, color = 0xff9a6a) {
  const mat = new THREE.SpriteMaterial({
    map: glowTex, color, transparent: true, opacity: 0.95, depthWrite: false,
    depthTest: false, blending: THREE.AdditiveBlending,
  });
  const sp = new THREE.Sprite(mat);
  sp.position.copy(from);
  sp.scale.setScalar(1.35);
  sp.renderOrder = 33;
  scene.add(sp);
  const p = new Promise((res) => {
    tween(0.3, (k) => {
      const e = easeIn(k * 0.7 + 0.3 * k * k);
      sp.position.lerpVectors(from, to, e);
      sp.scale.setScalar(1.15 + Math.sin(k * Math.PI) * 0.5);
    }).then(() => {
      scene.remove(sp);
      sp.material.dispose();
      res();
    });
  });
  return { sprite: sp, done: p };
}

/* ------------------------------ 加载与角色 ------------------------------ */
const loader = new GLTFLoader();
async function loadGLB(rel) {
  return new Promise((res, rej) => loader.load(new URL(rel, ASSET).href, res, undefined, rej));
}
function buildUalClips(data) {
  const fps = data.fps || 30;
  const out = {};
  for (const [name, raw] of Object.entries(data.clips || {})) {
    const frames = Math.max(2, Math.round(raw.dur * fps) + 1);
    const times = new Float32Array(frames);
    for (let i = 0; i < frames; i++) times[i] = i / fps;
    const tracks = [];
    for (const [bone, arr] of Object.entries(raw.bones || {})) {
      const n = bone.replace(/:/g, '');
      tracks.push(new THREE.QuaternionKeyframeTrack(`${n}.quaternion`, times, new Float32Array(arr)));
    }
    if (raw.hips && raw.hips.length >= frames * 3) {
      tracks.push(new THREE.VectorKeyframeTrack('mixamorigHips.position', times, new Float32Array(raw.hips)));
    }
    out[name] = new THREE.AnimationClip(name, raw.dur, tracks);
  }
  return out;
}
function normalizeModel(root, height) {
  root.updateWorldMatrix(true, true);
  const box = new THREE.Box3().setFromObject(root);
  const size = box.getSize(new THREE.Vector3());
  const s = height / Math.max(0.0001, size.y);
  root.scale.setScalar(s);
  root.updateWorldMatrix(true, true);
  const b2 = new THREE.Box3().setFromObject(root);
  root.position.x -= (b2.min.x + b2.max.x) * 0.5;
  root.position.z -= (b2.min.z + b2.max.z) * 0.5;
  root.position.y -= b2.min.y;
  root.traverse((o) => {
    if (!o.isMesh) return;
    o.frustumCulled = false;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of mats) {
      if (!m) continue;
      if (m.map) m.map.colorSpace = THREE.SRGBColorSpace;
      m.side = THREE.DoubleSide;
      m.envMapIntensity = 0.6;
    }
  });
}
function cloneMaterials(root) {
  root.traverse((o) => {
    if (!o.isMesh) return;
    if (Array.isArray(o.material)) o.material = o.material.map((m) => (m ? m.clone() : m));
    else if (o.material) o.material = o.material.clone();
  });
}
function findBone(root, re) {
  let hit = null;
  root.traverse((o) => { if (!hit && o.isBone && re.test(o.name || '')) hit = o; });
  return hit;
}
function attachSword(root, color = 0xbfe8ff) {
  const hand = findBone(root, /right\s*hand$/i) || findBone(root, /right_?hand$/i);
  if (!hand) return null;
  const g = new THREE.Group();
  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0x1a2432, metalness: 0.95, roughness: 0.22,
    emissive: 0x376a94, emissiveIntensity: 1.15,
  });
  const edgeMat = new THREE.MeshBasicMaterial({ color });
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.055, 1.12, 0.014), bladeMat);
  blade.position.y = 0.56;
  const edge = new THREE.Mesh(new THREE.BoxGeometry(0.014, 1.06, 0.022), edgeMat);
  edge.position.y = 0.58;
  const guard = new THREE.Mesh(
    new THREE.BoxGeometry(0.26, 0.035, 0.05),
    new THREE.MeshStandardMaterial({ color: 0x8c6a3a, metalness: 0.9, roughness: 0.35 })
  );
  const grip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.024, 0.024, 0.24, 6),
    new THREE.MeshStandardMaterial({ color: 0x1b1512, roughness: 0.9 })
  );
  grip.position.y = -0.13;
  g.add(blade, edge, guard, grip);
  g.scale.setScalar(0.72);
  g.position.set(0, 0, 0);
  g.quaternion.setFromEuler(new THREE.Euler(Math.PI * 0.5, 0, -Math.PI * 0.5));
  g.traverse((o) => { if (o.isMesh) { o.frustumCulled = false; o.renderOrder = 2; } });
  g.name = 'duel-sword';
  hand.add(g);
  return g;
}

const _swDir = new THREE.Vector3();
const _swUp = new THREE.Vector3();
const _swX = new THREE.Vector3();
const _swZ = new THREE.Vector3();
const _swQ = new THREE.Quaternion();
const _swParQ = new THREE.Quaternion();
const _swMat = new THREE.Matrix4();
/* 待机时让剑尖自然朝下斜垂，出招时再随右手骨骼一起挥动 */
function orientSwordDown(actor) {
  const sword = actor && actor.sword;
  const hand = sword && sword.parent;
  if (!sword || !hand) return;
  hand.updateWorldMatrix(true, false);
  _swDir.set(0.26 * (actor.facing || 1), -0.96, 0.14).normalize();
  hand.getWorldQuaternion(_swParQ).invert();
  _swDir.applyQuaternion(_swParQ).normalize();
  _swUp.set(0, 0, 1).applyQuaternion(_swParQ).normalize();
  if (Math.abs(_swUp.dot(_swDir)) > 0.97) _swUp.set(1, 0, 0);
  _swX.crossVectors(_swUp, _swDir);
  if (_swX.lengthSq() < 1e-5) _swX.set(1, 0, 0);
  _swX.normalize();
  _swZ.crossVectors(_swX, _swDir).normalize();
  _swMat.makeBasis(_swX, _swDir, _swZ);
  sword.quaternion.setFromRotationMatrix(_swMat);
}

let CLIPS = null;
let heroTemplate = null;
let enemyTemplates = new Map();

function shadowFor(holder, width = 1.75) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(width, width * 0.62),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.62, depthWrite: false })
  );
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.018;
  m.renderOrder = 1;
  holder.add(m);
  return m;
}

function makeActor(root, { height, isHuman, tint = null, facing = 1, isHero = false }) {
  normalizeModel(root, height);
  const baseRootY = root.position.y;
  if (tint != null) {
    cloneMaterials(root);
    root.traverse((o) => {
      if (!o.isMesh) return;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of mats) {
        if (!m) continue;
        if (m.color) m.color.multiply(new THREE.Color(tint));
        if (m.emissive) { m.emissive.setHex(0x260808); m.emissiveIntensity = 0.55; }
      }
    });
  }
  const holder = new THREE.Group();
  const body = new THREE.Group();
  holder.add(body);
  body.add(root);
  scene.add(holder);
  const facingY = facing > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
  body.rotation.y = facingY;
  shadowFor(holder, height > 2.1 ? 2.2 : 1.7);

  const actor = {
    holder, body, root, isHero, isHuman, facingY, facing, height, baseRootY,
    mixer: null, actions: {}, current: null, sword: null, swordTip: null, idle: false,
    mats: [], origEmissive: [], flashT: 0, flashDur: 0, flashHex: 0,
    dead: false, kind: isHuman ? 'human' : 'monster',
  };
  root.traverse((o) => {
    if (!o.isMesh) return;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of mats) {
      if (!m) continue;
      actor.mats.push(m);
      actor.origEmissive.push({ m, hex: m.emissive ? m.emissive.getHex() : 0, i: m.emissiveIntensity || 0 });
    }
  });
  if (isHuman && CLIPS) {
    actor.mixer = new THREE.AnimationMixer(root);
    for (const [name, clip] of Object.entries(CLIPS)) {
      actor.actions[name] = actor.mixer.clipAction(clip);
    }
    actor.sword = attachSword(root, isHero ? 0xbfe8ff : 0xff9c88);
    playClip(actor, 'Sword_Idle', { loop: true, fade: 0 });
  }
  return actor;
}

function playClip(actor, name, opts = {}) {
  if (!actor || !actor.mixer) return null;
  const next = actor.actions[name];
  if (!next) return null;
  const fade = opts.fade == null ? 0.1 : opts.fade;
  if (actor.current === next && opts.restart !== true) return next;
  if (actor.current && actor.current !== next) actor.current.fadeOut(fade);
  next.reset();
  next.enabled = true;
  next.setEffectiveWeight(1);
  next.setEffectiveTimeScale(opts.timeScale || 1);
  if (opts.dur) next.setEffectiveTimeScale(Math.max(0.35, next.getClip().duration / opts.dur));
  if (opts.loop) {
    next.setLoop(THREE.LoopRepeat, Infinity);
    next.clampWhenFinished = false;
  } else {
    next.setLoop(THREE.LoopOnce, 1);
    next.clampWhenFinished = true;
  }
  next.fadeIn(fade);
  next.play();
  actor.current = next;
  actor.idle = name === 'Sword_Idle';
  return next;
}
function idle(actor) {
  if (!actor) return;
  if (actor.isHuman) playClip(actor, 'Sword_Idle', { loop: true, fade: 0.16 });
  actor.dead = false;
}
function flashActor(actor, hex = 0xfff0d0, dur = 0.2) {
  /* 不再给整个模型加自发光：会把贴图洗成剪影。命中反馈交给刀光、火星、受击后仰与飘字。 */
  if (!actor) return;
  actor.flashT = 0;
  for (const item of actor.origEmissive) {
    if (!item.m || !item.m.emissive) continue;
    item.m.emissive.setHex(item.hex);
    item.m.emissiveIntensity = item.i;
  }
}

let heroActor = null;
let foeActor = null;
let foeKind = Q.get('foe') || 'human';
let element = Q.get('element') || 'fire';
const ENEMY_FILES = { boss: 'abyss/boss.glb', spider: 'abyss/spider.glb', shade: 'abyss/shade.glb' };

async function makeFoeActor(kind) {
  if (kind === 'human') {
    const root = skeletonClone(heroTemplate);
    // 模板主角手上已挂剑；克隆出来先摘掉旧剑，再给对手挂一柄朱红剑
    const oldSwords = [];
    root.traverse((o) => { if (o.name === 'duel-sword') oldSwords.push(o); });
    for (const sw of oldSwords) if (sw.parent) sw.parent.remove(sw);
    const a = makeActor(root, { height: 1.86, isHuman: true, tint: 0xe2b8b0, facing: -1 });
    a.holder.position.copy(home.foe);
    return a;
  }
  const file = ENEMY_FILES[kind] || ENEMY_FILES.shade;
  let rec = enemyTemplates.get(kind);
  if (!rec) {
    const gltf = await loadGLB(file + '?v=1');
    rec = gltf.scene;
    enemyTemplates.set(kind, rec);
  }
  const root = skeletonClone(rec);
  const h = kind === 'boss' ? 2.18 : kind === 'spider' ? 1.55 : 1.92;
  const a = makeActor(root, { height: h, isHuman: false, tint: kind === 'boss' ? 0xe0c0bc : null, facing: -1 });
  a.kind = kind;
  a.holder.position.copy(home.foe);
  return a;
}
async function setupFoe(kind) {
  const nextKind = kind === 'boss' || kind === 'spider' || kind === 'shade' ? kind : 'human';
  if (foeActor && nextKind === foeKind) return;
  if (foeActor) {
    scene.remove(foeActor.holder);
    foeActor = null;
    foeTell.owner = null; foeTell.group = null; foeTell.ring = null; foeTell.glow = null;
  }
  foeKind = nextKind;
  foeActor = await makeFoeActor(foeKind);
  foeActor.holder.position.copy(home.foe);
  ensureFoeTell();
}

/* ------------------------------ 剑光拖尾 ------------------------------ */
const TRAIL_N = 28;
const trailPos = new Float32Array(TRAIL_N * 3);
const trailGeo = new THREE.BufferGeometry();
trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPos, 3));
const trailMat = new THREE.PointsMaterial({
  size: 0.23, map: glowTex, color: 0xcfeaff, transparent: true, opacity: 0.0,
  depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
});
const trailPts = new THREE.Points(trailGeo, trailMat);
trailPts.frustumCulled = false;
trailPts.renderOrder = 29;
scene.add(trailPts);
let trailOn = false;
let trailAlpha = 0;
let trailHead = 0;
const _tip = new THREE.Vector3();

function updateTrail(dt) {
  trailAlpha += ((trailOn ? 0.95 : 0) - trailAlpha) * Math.min(1, dt * 14);
  trailMat.opacity = trailAlpha;
  trailPts.visible = trailAlpha > 0.02;
  if (!trailPts.visible) return;
  const a = heroActor;
  if (a && a.sword) {
    a.sword.updateWorldMatrix(true, false);
    _tip.set(0, 1.12, 0).applyMatrix4(a.sword.matrixWorld);
    for (let i = TRAIL_N - 1; i > 0; i--) {
      trailPos[i * 3] = trailPos[(i - 1) * 3];
      trailPos[i * 3 + 1] = trailPos[(i - 1) * 3 + 1];
      trailPos[i * 3 + 2] = trailPos[(i - 1) * 3 + 2];
    }
    trailPos[0] = _tip.x;
    trailPos[1] = _tip.y;
    trailPos[2] = _tip.z;
    trailHead = (trailHead + 1) % TRAIL_N;
    trailGeo.attributes.position.needsUpdate = true;
  }
}
function resetTrail() {
  for (let i = 0; i < TRAIL_N; i++) {
    trailPos[i * 3] = 0;
    trailPos[i * 3 + 1] = -10;
    trailPos[i * 3 + 2] = 0;
  }
  trailGeo.attributes.position.needsUpdate = true;
  trailAlpha = 0;
  trailOn = false;
}

/* ------------------------------ 动作编排 ------------------------------ */
let busy = false;
const ELEMENT_COLOR = {
  metal: 0xdce9f4, wood: 0x8fe0a0, water: 0x82bff0, fire: 0xff8e5a, earth: 0xd9b77c,
};

/* 敌方读招提示：脚下意图环 + 头部灵光，颜色与父层动向一致 */
const INTENT_COLOR = {
  strike: 0xff7a5c, heavy: 0xffb04a, charge: 0xffd36b,
  guard: 0x86bfe8, feint: 0xb890ff, drain: 0xd86a8a,
};
let foeIntent = 'strike';
const foeTell = { group: null, ring: null, glow: null, owner: null, t: 0, scale: 1 };
function applyTellColor() {
  const c = INTENT_COLOR[foeIntent] || INTENT_COLOR.strike;
  if (foeTell.ring) foeTell.ring.material.color.setHex(c);
  if (foeTell.glow) foeTell.glow.material.color.setHex(c);
}
function ensureFoeTell() {
  if (!foeActor) return;
  if (foeTell.group && foeTell.owner === foeActor) return;
  if (foeTell.group && foeTell.group.parent) foeTell.group.parent.remove(foeTell.group);
  const sc = clamp(foeActor.height / 1.85, 0.82, 1.32);
  const group = new THREE.Group();
  const ringMat = new THREE.MeshBasicMaterial({
    color: INTENT_COLOR[foeIntent] || INTENT_COLOR.strike, transparent: true, opacity: 0.55,
    side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.52, 44), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.05;
  ring.renderOrder = 11;
  ring.scale.setScalar(sc);
  const glowMat = new THREE.SpriteMaterial({
    map: glowTex, color: INTENT_COLOR[foeIntent] || INTENT_COLOR.strike, transparent: true, opacity: 0.72,
    depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
  });
  const glow = new THREE.Sprite(glowMat);
  glow.position.set(-0.08, foeActor.height * 0.72, 0.06);
  glow.scale.setScalar(0.42 * sc);
  glow.renderOrder = 28;
  group.add(ring, glow);
  foeActor.holder.add(group);
  foeTell.group = group; foeTell.ring = ring; foeTell.glow = glow; foeTell.owner = foeActor; foeTell.t = 0; foeTell.scale = sc;
  applyTellColor();
}
function setFoeIntent(intent) {
  const type = typeof intent === 'string' ? intent : (intent && (intent.type || intent.id)) || 'strike';
  const next = INTENT_COLOR[type] ? type : 'strike';
  const changed = next !== foeIntent;
  foeIntent = next;
  ensureFoeTell();
  applyTellColor();
  if (changed && foeActor && !foeActor.dead) {
    const c = INTENT_COLOR[foeIntent];
    spawnRing(new THREE.Vector3(foeActor.holder.position.x, 0, 0.2), c, 1.25, 0.34);
    spawnBurst(new THREE.Vector3(foeActor.holder.position.x - 0.05, foeActor.height * 0.7, 0.3), c, 0.55, 0.3);
  }
}
function updateFoeTell(dt) {
  if (!foeTell.group || !foeTell.ring || foeTell.owner !== foeActor) return;
  if (!foeActor) return;
  foeTell.group.visible = !foeActor.dead;
  foeTell.t += dt;
  const t = foeTell.t;
  const heavy = foeIntent === 'heavy' || foeIntent === 'charge';
  const feint = foeIntent === 'feint';
  foeTell.ring.rotation.z = t * (heavy ? 0.9 : 0.42);
  const base = foeTell.scale;
  foeTell.ring.scale.setScalar(base * (1 + (heavy ? 0.12 : 0.055) * Math.sin(t * (heavy ? 5.0 : 3.0))));
  foeTell.ring.material.opacity = feint ? 0.28 + 0.3 * Math.abs(Math.sin(t * 7.2)) : 0.55;
  foeTell.glow.scale.setScalar(0.42 * base * (1 + 0.16 * Math.sin(t * (heavy ? 5.4 : 2.6))));
  foeTell.glow.material.opacity = feint ? 0.35 + 0.4 * Math.abs(Math.sin(t * 7.2)) : 0.72;
  foeTell.glow.position.y = foeActor.height * 0.72 + Math.sin(t * 1.6) * 0.03;
}

/* 开场入景：镜头拉近 + 主角横剑戒备 + 敌方脚下威势环 */
let introT = 0;
function playIntro() {
  if (!heroActor || !foeActor || busy) return;
  introT = 1.4;
  const c = INTENT_COLOR[foeIntent] || INTENT_COLOR.strike;
  spawnRing(new THREE.Vector3(home.me.x, 0, 0.2), 0xbfe0ff, 1.25, 0.46);
  spawnRing(new THREE.Vector3(home.foe.x, 0, 0.2), c, 1.9, 0.5);
  spawnBurst(new THREE.Vector3(home.foe.x - 0.1, foeActor.height * 0.62, 0.3), c, 0.7, 0.42);
}

async function moveX(actor, toX, dur, ease = easeOut) {
  const from = actor.holder.position.x;
  await tween(dur, (k) => {
    const e = ease(k);
    actor.holder.position.x = from + (toX - from) * e;
  });
}
async function hitFoeReaction(actor, power = 1, big = false) {
  if (!actor) return;
  const base = actor.homeX != null ? actor.homeX : home.foe.x;
  flashActor(actor, 0xfff0d0, 0.18);
  if (actor.isHuman) {
    playClip(actor, big ? 'Hit_Knockback' : 'Hit_Chest', { dur: big ? 0.55 : 0.32, fade: 0.03 });
  } else {
    const rz = actor.body.rotation.z;
    const dx = actor.holder.position.x;
    tween(0.16, (k) => {
      const e = Math.sin(k * Math.PI);
      actor.body.rotation.z = rz - 0.22 * power * e;
      actor.body.position.x = -0.14 * power * e;
    });
  }
  const ox = actor.holder.position.x;
  tween(0.28, (k) => {
    const e = easeOut(k);
    actor.holder.position.x = ox + (big ? 0.42 : 0.2) * power * e;
  });
  await wait(big ? 0.34 : 0.2);
  if (actor.isHuman && !actor.dead) playClip(actor, 'Sword_Idle', { loop: true, fade: 0.18 });
}
function impactFx(pos, color = 0xffe6c0, opts = {}) {
  const big = !!opts.big;
  impactCount++;
  spawnSlash(new THREE.Vector3(pos.x, 1.14, 0.2), opts.dir || 1, color, big);
  spawnSparks(new THREE.Vector3(pos.x, 1.16, 0.35), color, big ? 34 : 20, big ? 1.3 : 0.9);
  spawnBurst(new THREE.Vector3(pos.x, 1.18, 0.45), color, big ? 0.85 : 0.4, big ? 0.3 : 0.2);
  if (big) {
    spawnRing(new THREE.Vector3(pos.x, 0, 0.25), color, 2.4, 0.4);
    shakeCamera(0.075);
    pushCamera(0.22, 0.12, 0.26);
  } else {
    shakeCamera(0.032);
  }
}

async function resetActors() {
  resetTrail();
  ensureFoeTell();
  if (foeTell.group) foeTell.group.visible = true;
  for (const a of [heroActor, foeActor]) {
    if (!a) continue;
    a.holder.position.copy(a.isHero ? home.me : home.foe);
    a.holder.visible = true;
    a.body.position.set(0, 0, 0);
    a.body.rotation.set(0, a.facingY, 0);
    a.body.scale.set(1, 1, 1);
    a.dead = false;
    flashActor(a, a.origEmissive[0]?.hex || 0x000000, 0.001);
    for (const item of a.origEmissive) {
      if (!item.m || !item.m.emissive) continue;
      item.m.emissive.setHex(item.hex);
      item.m.emissiveIntensity = item.i;
    }
    if (a.isHuman) {
      playClip(a, 'Sword_Idle', { loop: true, fade: 0, restart: true });
    }
  }
  await wait(0.04);
}

async function attackExchange(opts) {
  const hero = heroActor;
  const foe = foeActor;
  const counter = !!opts.counter;
  const crit = !!(opts.hit && opts.hit.crit);
  const big = counter || crit;
  const fx = foe.holder.position.x;
  const closeX = fx - (foe.height > 2.1 ? 1.14 : 0.98);
  const at = new THREE.Vector3(fx - 0.42, 1.14, 0.18);
  const col = ELEMENT_COLOR[opts.element] || 0xffe6c0;
  const foeDmg = Math.round(Number(opts.hit && opts.hit.foeDmg) || 0);
  const numPos = new THREE.Vector3(fx - 0.46, 1.78, 0.58);
  let numShown = false;

  spawnBurst(new THREE.Vector3(home.me.x + 0.2, 0.14, 0.25), 0x9db3a8, 0.5, 0.36);
  spawnDashStreaks(home.me.x, 1, col);
  trailMat.color.setHex(col);
  await moveX(hero, closeX, 0.16, easeOut);
  trailOn = true;
  playClip(hero, 'Sword_Regular_A', { dur: 0.36, fade: 0.02, restart: true });
  await wait(0.165);
  impactFx(at, 0xfff0d0, { big: false });
  hitFoeReaction(foe, 1, false);
  if (!big && foeDmg > 0) {
    spawnDamageNum(`−${foeDmg}`, numPos, '#ffe9c4', false);
    numShown = true;
  }
  await wait(0.2);

  playClip(hero, 'Sword_Regular_B', { dur: 0.36, fade: 0.02, restart: true });
  await wait(0.17);
  impactFx(new THREE.Vector3(at.x + 0.06, 1.02, 0.2), 0xffe8c4, { dir: 1, big: false });
  hitFoeReaction(foe, 1, false);
  await wait(0.2);

  if (big) {
    playClip(hero, 'Sword_Attack', { dur: 0.66, fade: 0.02, restart: true });
    await wait(0.19);
    impactFx(new THREE.Vector3(at.x, 1.18, 0.18), col, { big: true, dir: 1 });
    flashActor(foe, 0xfff6e0, 0.28);
    hitFoeReaction(foe, 1.4, true);
    if (foeDmg > 0 && !numShown) spawnDamageNum(`−${foeDmg}`, numPos, crit ? '#ffd27a' : '#ffe9c4', true);
    await wait(0.36);
  } else {
    await wait(0.08);
  }
  trailOn = false;
  trailMat.color.setHex(0xcfeaff);
  playClip(hero, 'Sword_Idle', { loop: true, fade: 0.14 });
  await moveX(hero, home.me.x, 0.24, easeIO);
}

async function guardExchange(opts) {
  const hero = heroActor;
  const foe = foeActor;
  const counter = !!opts.counter;
  const foeActed = opts.foeActed !== false;
  const foeDmg = Math.round(Number(opts.hit && opts.hit.foeDmg) || 0);
  const meDmg = Math.round(Number(opts.hit && opts.hit.meDmg) || 0);
  playClip(hero, 'Sword_Block', { dur: 0.55, fade: 0.05, restart: true });
  spawnRing(new THREE.Vector3(home.me.x, 0, 0.2), 0xbfe0ff, 1.5, 0.45);
  await wait(0.22);
  if (!foeActed) {
    await wait(0.35);
    playClip(hero, 'Sword_Idle', { loop: true, fade: 0.14 });
    return;
  }
  const gcol = INTENT_COLOR[foeIntent] || 0xff7a5c;
  const closeX = home.me.x + (foe.height > 2.1 ? 1.24 : 1.14);
  if (!foe.isHuman) {
    await tween(0.16, (k) => { const e = easeOut(k); foe.body.position.x = 0.2 * e; foe.body.rotation.z = -0.09 * e; });
    tween(0.19, (k) => { const e = k; foe.body.position.x = 0.2 - 0.42 * e; foe.body.rotation.z = -0.09 + 0.31 * e; });
  }
  await moveX(foe, closeX, foe.isHuman ? 0.2 : 0.19, easeIn);
  if (foe.isHuman) playClip(foe, 'Sword_Regular_B', { dur: 0.36, fade: 0.03, restart: true });
  await wait(0.17);
  if (!foe.isHuman) spawnClaw(new THREE.Vector3(home.me.x + 0.3, 1.14, 0.24), -1, gcol, false);
  impactFx(new THREE.Vector3(home.me.x + 0.42, 1.18, 0.28), 0xffe2a8, { dir: -1, big: false });
  flashActor(hero, 0xfff4d8, 0.16);
  if (!foe.isHuman) tween(0.16, (k) => { foe.body.position.x -= 0.14 * Math.sin(k * Math.PI); });
  spawnRing(new THREE.Vector3(home.me.x + 0.2, 0, 0.2), 0xbfe8d0, 2.0, 0.35);
  shakeCamera(0.04);
  if (counter) {
    if (foe.isHuman) playClip(foe, 'Hit_Knockback', { dur: 0.5, fade: 0.03 });
    else tween(0.14, (k) => { const e = easeOut(k); foe.body.position.x = -0.24 * (1 - e); foe.body.rotation.z = 0.22 * (1 - e); });
    spawnBurst(new THREE.Vector3(home.me.x + 0.5, 1.2, 0.35), 0xbfe8d0, 1.05, 0.3);
    spawnDamageNum('拆招', new THREE.Vector3(home.me.x + 0.25, 1.8, 0.58), '#c8f1d8', true);
    await wait(0.16);
    trailOn = true;
    const ccol = ELEMENT_COLOR[opts.element] || 0xd8f4e4;
    trailMat.color.setHex(ccol);
    spawnDashStreaks(home.me.x + 0.1, 1, ccol);
    const hitX = foe.holder.position.x - (foe.height > 2.1 ? 1.06 : 0.92);
    playClip(hero, 'Sword_Regular_A', { dur: 0.34, fade: 0.02, restart: true });
    await moveX(hero, hitX, 0.12, easeOut);
    await wait(0.08);
    impactFx(new THREE.Vector3(foe.holder.position.x - 0.45, 1.12, 0.2), 0xffe6b0, { big: true });
    hitFoeReaction(foe, 1.2, false);
    if (foeDmg > 0) spawnDamageNum(`−${foeDmg}`, new THREE.Vector3(foe.holder.position.x - 0.42, 1.72, 0.58), '#ffd27a', true);
    trailOn = false;
    trailMat.color.setHex(0xcfeaff);
    await wait(0.22);
    await moveX(hero, home.me.x, 0.22, easeIO);
  } else {
    if (meDmg > 0) {
      flashActor(hero, 0xff8d70, 0.25);
      if (hero.isHuman) playClip(hero, 'Hit_Chest', { dur: 0.34, fade: 0.03, restart: true });
      tween(0.24, (k) => { hero.holder.position.x = home.me.x - 0.28 * Math.sin(k * Math.PI); });
      spawnDamageNum(`−${meDmg}`, new THREE.Vector3(home.me.x + 0.16, 1.72, 0.58), '#ff9c84', false);
      await wait(0.22);
    } else {
      spawnDamageNum('格挡', new THREE.Vector3(home.me.x + 0.2, 1.72, 0.58), '#c8f1d8', false);
      await wait(0.18);
    }
  }
  if (!foe.isHuman) {
    const rz = foe.body.rotation.z, px = foe.body.position.x;
    tween(0.22, (k) => { const e = easeIO(k); foe.body.rotation.z = rz * (1 - e); foe.body.position.x = px * (1 - e); });
  }
  await moveX(foe, home.foe.x, 0.24, easeIO);
  if (foe.isHuman && !foe.dead) playClip(foe, 'Sword_Idle', { loop: true, fade: 0.16 });
  playClip(hero, 'Sword_Idle', { loop: true, fade: 0.14 });
  await wait(0.12);
}

async function skillExchange(opts) {
  const hero = heroActor;
  const foe = foeActor;
  const col = ELEMENT_COLOR[opts.element] || 0xff9a6a;
  const at = new THREE.Vector3(foe.holder.position.x - 0.42, 1.18, 0.2);
  const foeDmg = Math.round(Number(opts.hit && opts.hit.foeDmg) || 0);
  const meHeal = Math.round(Number(opts.hit && opts.hit.meHeal) || 0);
  playClip(hero, 'Spell_Simple_Enter', { dur: 0.42, fade: 0.04, restart: true });
  spawnRing(new THREE.Vector3(home.me.x, 0, 0.28), col, 2.2, 0.55);
  tween(0.3, (k) => {
    const e = Math.sin(k * Math.PI);
    spawnBurst(new THREE.Vector3(home.me.x + 0.2, 1.15 + e * 0.15, 0.4), col, 0.35, 0.16);
  });
  await wait(0.34);
  playClip(hero, 'Spell_Simple_Shoot', { dur: 0.46, fade: 0.04, restart: true });
  const from = new THREE.Vector3(home.me.x + 0.45, 1.28, 0.28);
  const to = new THREE.Vector3(foe.holder.position.x - 0.5, 1.16, 0.24);
  wait(0.3).then(() => {});
  const proj = spawnProjectile(from, to, col);
  await proj.done;
  impactFx(at, col, { big: true, dir: 1 });
  spawnRing(new THREE.Vector3(foe.holder.position.x - 0.35, 0, 0.2), col, 2.6, 0.45);
  flashActor(foe, 0xfff4e2, 0.25);
  hitFoeReaction(foe, 1.2, false);
  if (foeDmg > 0) spawnDamageNum(`−${foeDmg}`, new THREE.Vector3(foe.holder.position.x - 0.42, 1.78, 0.58), '#ffe9c4', false);
  if (meHeal > 0) spawnDamageNum(`+${meHeal}`, new THREE.Vector3(home.me.x + 0.16, 1.78, 0.58), '#a9efb8', false);
  if (opts.action === 'pill' && opts.hit && opts.hit.meHeal > 0) {
    for (let i = 0; i < 5; i++) {
      wait(i * 0.06).then(() => spawnBurst(new THREE.Vector3(home.me.x + (Math.random() - 0.5) * 0.6, 0.7 + Math.random() * 0.9, 0.3), 0x9fe6ae, 0.45, 0.32));
    }
  }
  await wait(0.3);
  playClip(hero, 'Spell_Simple_Exit', { dur: 0.35, fade: 0.04, restart: true });
  await wait(0.3);
  playClip(hero, 'Sword_Idle', { loop: true, fade: 0.14 });
}

async function enemyExchange(opts) {
  const hero = heroActor;
  const foe = foeActor;
  if (foe.dead) return;
  const col = INTENT_COLOR[foeIntent] || 0xff7a5c;
  const heavy = foeIntent === 'heavy' || foeIntent === 'charge';
  spawnRing(new THREE.Vector3(home.foe.x, 0, 0.2), col, heavy ? 2.1 : 1.6, 0.36);
  spawnBurst(new THREE.Vector3(foe.holder.position.x - 0.45, 1.15, 0.35), col, heavy ? 1.0 : 0.85, 0.3);
  if (!foe.isHuman) {
    // 妖兽无骨骼：起手后坐蓄力，再压低前扑，靠身位与倾角演足一扑
    await tween(0.2, (k) => { const e = easeOut(k); foe.body.position.x = 0.26 * e; foe.body.rotation.z = -0.11 * e; });
    await wait(0.06);
  } else {
    await wait(0.16);
  }
  const closeX = home.me.x + (foe.height > 2.1 ? 1.24 : 1.14);
  if (!foe.isHuman) {
    tween(0.17, (k) => { foe.body.position.x = 0.26 - 0.5 * k; foe.body.rotation.z = -0.11 + 0.37 * k; });
    await moveX(foe, closeX, 0.17, easeIn);
  } else {
    playClip(foe, 'Sword_Regular_B', { dur: 0.36, fade: 0.03, restart: true });
    await moveX(foe, closeX, 0.18, easeIn);
    await wait(0.17);
  }
  const hurt = opts.hit && opts.hit.meDmg > 0;
  if (!foe.isHuman) {
    spawnClaw(new THREE.Vector3(home.me.x + 0.26, 1.15, 0.22), -1, col, heavy);
    if (heavy) spawnRing(new THREE.Vector3(home.me.x + 0.1, 0, 0.2), col, 2.2, 0.36);
  }
  if (hurt) {
    impactFx(new THREE.Vector3(home.me.x + 0.34, 1.12, 0.25), 0xff8a68, { dir: -1, big: false });
    flashActor(hero, 0xff8e70, 0.24);
    if (hero.isHuman) playClip(hero, 'Hit_Chest', { dur: 0.36, fade: 0.03, restart: true });
    tween(0.28, (k) => { hero.holder.position.x = home.me.x - 0.34 * Math.sin(k * Math.PI); });
    spawnDamageNum(`−${Math.round(opts.hit.meDmg)}`, new THREE.Vector3(home.me.x + 0.16, 1.72, 0.58), '#ff9c84', false);
    shakeCamera(heavy ? 0.065 : 0.055);
    if (heavy) pushCamera(0.16, 0.1, 0.22);
    await wait(0.26);
  } else {
    spawnSparks(new THREE.Vector3(home.me.x + 0.4, 1.14, 0.3), 0xffe2a8, 16, 0.9);
    spawnBurst(new THREE.Vector3(home.me.x + 0.4, 1.14, 0.3), 0xffe2a8, 0.75, 0.22);
    spawnRing(new THREE.Vector3(home.me.x + 0.2, 0, 0.2), 0xbfe8d0, 1.8, 0.32);
    spawnDamageNum('格挡', new THREE.Vector3(home.me.x + 0.16, 1.72, 0.58), '#c8f1d8', false);
    shakeCamera(0.028);
    if (!foe.isHuman) tween(0.16, (k) => { foe.body.position.x -= 0.14 * Math.sin(k * Math.PI); });
    await wait(0.2);
  }
  if (!foe.isHuman) {
    const rz = foe.body.rotation.z, px = foe.body.position.x;
    tween(0.24, (k) => { const e = easeIO(k); foe.body.rotation.z = rz * (1 - e); foe.body.position.x = px * (1 - e); });
  }
  await moveX(foe, home.foe.x, 0.24, easeIO);
  if (foe.isHuman) playClip(foe, 'Sword_Idle', { loop: true, fade: 0.14 });
  if (hero.isHuman) playClip(hero, 'Sword_Idle', { loop: true, fade: 0.16 });
  await wait(0.08);
}

async function finishWin() {
  const foe = foeActor;
  const hero = heroActor;
  foe.dead = true;
  spawnRing(new THREE.Vector3(home.foe.x, 0, 0.2), 0xffd9a0, 2.0, 0.5);
  if (foe.isHuman) {
    playClip(foe, 'Death01', { dur: 1.15, fade: 0.06 });
  } else {
    const rz = foe.body.rotation.z;
    const sy = foe.body.scale.y;
    tween(0.9, (k) => {
      const e = easeOut(k);
      foe.body.rotation.z = rz - 1.05 * e;
      foe.body.position.y = -0.26 * e;
      foe.body.scale.set(1 + 0.12 * e, sy * (1 - 0.35 * e), 1 + 0.12 * e);
    });
    spawnBurst(new THREE.Vector3(home.foe.x, 1.0, 0.3), 0xffd9a0, 1.4, 0.5);
  }
  playClip(hero, 'Sword_Idle', { loop: true, fade: 0.14 });
  pushCamera(0.16, 0.18, 0.28);
  await wait(1.15);
}
async function finishLose() {
  const hero = heroActor;
  hero.dead = true;
  if (hero.isHuman) playClip(hero, 'Death01', { dur: 1.2, fade: 0.06 });
  await wait(1.1);
}

async function runPlay(opts) {
  const action = opts.action || 'attack';
  const outcome = opts.outcome || null;
  const foeAlive = foeActor && !foeActor.dead;
  await resetActors();
  if (action === 'retreat') {
    await moveX(heroActor, home.me.x - 0.55, 0.35, easeOut);
    await moveX(heroActor, home.me.x, 0.28, easeIO);
    return;
  }
  if (action === 'guard') {
    await guardExchange(opts);
    if (outcome === 'lose') await finishLose();
    else if (outcome === 'win' && foeActor) await finishWin();
    return;
  }
  if (action === 'skill' || action === 'charm' || action === 'pill' || action === 'borrow') {
    await skillExchange(opts);
  } else {
    await attackExchange(opts);
  }
  if (outcome === 'win') {
    await finishWin();
    return;
  }
  if (outcome === 'lose') {
    await finishLose();
    return;
  }
  if (opts.foeActed && foeAlive && foeActor && !foeActor.dead) {
    await enemyExchange(opts);
  }
}

const api = {
  ready: false,
  setSpeed(v) { timeSpeed = Math.max(0, Math.min(4, Number(v) || 0)); return timeSpeed; },
  pause(on = true) { timeSpeed = on ? 0 : 1; },
  setIntent(intent) { setFoeIntent(intent); return foeIntent; },
  intro() { playIntro(); return true; },
  state() {
    return {
      ready: api.ready, busy, foeKind, element, portrait, intent: foeIntent,
      introT: +introT.toFixed(2),
      meX: heroActor ? +heroActor.holder.position.x.toFixed(2) : null,
      foeX: foeActor ? +foeActor.holder.position.x.toFixed(2) : null,
      foeKindNow: foeActor ? foeActor.kind : null,
      fx: fxList.length, trail: trailOn, impacts: impactCount,
    };
  },
  async setup(o = {}) {
    if (o.element) element = o.element;
    await setupFoe(o.foe || foeKind);
    await resetActors();
  },
  play(opts = {}) {
    const run = playQueue.then(async () => {
      busy = true;
      try {
        await runPlay(opts);
      } catch (e) {
        fail('斗法演出出错：' + (e && e.message ? e.message : e));
      } finally {
        busy = false;
      }
    });
    playQueue = run.catch(() => {});
    return run;
  },
};
let playQueue = Promise.resolve();

const clock = new THREE.Clock();
let raf = 0;
function frame() {
  raf = requestAnimationFrame(frame);
  const dt = Math.min(0.12, clock.getDelta());
  stepTimeline(dt);
  const d = dt * timeSpeed;
  if (heroActor && heroActor.mixer) heroActor.mixer.update(d);
  if (foeActor && foeActor.mixer) foeActor.mixer.update(d);
  for (const a of [heroActor, foeActor]) {
    if (a && a.isHuman && a.sword && a.idle && !a.dead) orientSwordDown(a);
  }
  if (foeActor && !foeActor.isHuman && !foeActor.dead) {
    const tt = performance.now() / 1000;
    foeActor.root.rotation.z = Math.sin(tt * 1.15) * 0.016;
    foeActor.root.rotation.y = Math.sin(tt * 0.55) * 0.035;
    foeActor.root.position.y = foeActor.baseRootY + Math.sin(tt * 1.7) * 0.012;
  }
  updateFoeTell(dt);
  updateAtmosphere(dt);

  // 受击闪白衰减
  for (const a of [heroActor, foeActor]) {
    if (!a) continue;
    if (a.flashT > 0) {
      a.flashT = Math.max(0, a.flashT - d);
      const k = a.flashT / Math.max(0.001, a.flashDur);
      for (const item of a.origEmissive) {
        if (!item.m || !item.m.emissive) continue;
        item.m.emissive.setHex(a.flashHex || item.hex);
        item.m.emissiveIntensity = Math.min(item.i, 0.05) + 0.09 * k;
        if (a.flashT <= 0) {
          item.m.emissive.setHex(item.hex);
          item.m.emissiveIntensity = item.i;
        }
      }
    }
  }

  // 特效推进
  for (let i = fxList.length - 1; i >= 0; i--) {
    const o = fxList[i];
    o.t += d;
    const k = clamp(o.t / o.life, 0, 1);
    if (o.update) o.update(k, o);
    if (k >= 1) {
      scene.remove(o.mesh);
      if (o.mesh.geometry) o.mesh.geometry.dispose();
      if (o.mesh.material) o.mesh.material.dispose();
      fxList.splice(i, 1);
    }
  }

  updateTrail(dt);

  if (introT > 0) introT = Math.max(0, introT - dt);
  const introE = easeOut(clamp(introT / 1.4, 0, 1));
  cam.shake *= Math.exp(-dt * 11);
  const jx = (Math.random() - 0.5) * cam.shake * 2;
  const jy = (Math.random() - 0.5) * cam.shake * 2;
  camera.position.set(jx, cam.y + jy + introE * 0.22, cam.baseDist - cam.push + introE * (portrait ? 1.25 : 1.75));
  camera.lookAt(0, cam.lookY + introE * 0.05, 0);

  renderer.render(scene, camera);
}

async function boot() {
  try {
    resize();
    const [heroGltf, ualData] = await Promise.all([
      loadGLB('models/heromask-lite.glb?v=1'),
      fetch(new URL('anim/ualanim.json', ASSET).href).then((r) => r.json()),
    ]);
    CLIPS = buildUalClips(ualData);
    heroTemplate = heroGltf.scene;
    const heroRoot = heroTemplate;
    heroActor = makeActor(heroRoot, { height: 1.84, isHuman: true, facing: 1, isHero: true });
    heroActor.homeX = home.me.x;
    heroActor.holder.position.copy(home.me);
    foeActor = await makeFoeActor(foeKind);
    foeActor.homeX = home.foe.x;
    foeActor.holder.position.copy(home.foe);
    ensureFoeTell();
    api.ready = true;
    frame();
  } catch (e) {
    fail('3D 斗法场载入失败：' + (e && e.message ? e.message : e));
    throw e;
  }
}

// 同源父层会直接等待这个 Promise；对象先挂上，避免父层轮询不到。
window.__duel3d = api;
api.readyPromise = boot().then(() => true);

// setup 需要能重复调用；保留旧对象引用（父层已持有 window.__duel3d）。
export { api };