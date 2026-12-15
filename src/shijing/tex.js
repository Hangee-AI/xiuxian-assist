// 《灵墟 · 实景》程序化贴图库。
// 全部用 Canvas 2D 现画：石材、瓦、木、松针、云、远山、匾额、布幡、窗格、符文……
// 共享贴图（stone/slab/roof/...）只生成一次；每景专属贴图（远山、匾额、符文）用完随场景销毁。
import * as THREE from 'three';

const TAU = Math.PI * 2;

export const SHARED_TEX = new Set();

/* ----------------------------- 随机与噪声 ----------------------------- */
export function makeRng(seed = 1) {
  let a = (seed >>> 0) || 1;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smoothstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

function h2(x, y, s = 0) {
  const n = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453;
  return n - Math.floor(n);
}
function vn(x, y, s = 0) {
  const xi = Math.floor(x), yi = Math.floor(y);
  const xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = h2(xi, yi, s), b = h2(xi + 1, yi, s), c = h2(xi, yi + 1, s), d = h2(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export function fbm(x, y, oct = 4, s = 0) {
  let amp = 0.5, sum = 0, norm = 0;
  for (let i = 0; i < oct; i++) {
    sum += amp * vn(x, y, s + i * 13.7);
    norm += amp;
    x *= 2.03; y *= 2.01; amp *= 0.5;
  }
  return sum / norm;
}
// 可平铺的周期噪声（用于石板/瓦/木纹这类要无缝重复的贴图）
function pnoise(u, v, seed = 0) {
  let s = 0;
  const layers = [[1, 2, 0.55], [2, 3, 0.3], [4, 5, 0.18], [7, 6, 0.1], [11, 9, 0.05]];
  for (const [a, b, amp] of layers) {
    s += amp * Math.sin(TAU * (a * u + b * v) + seed * 1.7 + 1.9 * Math.sin(TAU * (b * u - a * v) + seed));
  }
  return s / 1.18;
}

/* ----------------------------- Canvas 基础 ----------------------------- */
export function mkCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}
export function paintPixels(w, h, fn) {
  const c = mkCanvas(w, h);
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(w, h);
  const d = img.data;
  let i = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const px = fn(x / (w - 1 || 1), y / (h - 1 || 1), x, y);
      d[i++] = clamp(px[0], 0, 255);
      d[i++] = clamp(px[1], 0, 255);
      d[i++] = clamp(px[2], 0, 255);
      d[i++] = px.length > 3 ? clamp(px[3] * 255, 0, 255) : 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c;
}
export function makeTex(canvas, { wrap = 'repeat', shared = true, aniso = 4 } = {}) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  if (wrap === 'clamp') {
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  } else if (wrap === 'x') {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.ClampToEdgeWrapping;
  } else {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
  }
  t.anisotropy = aniso;
  t.needsUpdate = true;
  if (shared) SHARED_TEX.add(t);
  return t;
}
const SERIF = '"Lingxu Serif", "Noto Serif SC", "Songti SC", "STSong", "SimSun", "NSimSun", serif';

function crack(ctx, rnd, x0, y0, len, ang, color = 'rgba(26,32,31,0.42)', width = 1.2) {
  let x = x0, y = y0, a = ang;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x, y);
  const n = 4 + Math.floor(rnd() * 5);
  for (let i = 0; i < n; i++) {
    a += (rnd() - 0.5) * 1.1;
    x += Math.cos(a) * (len / n);
    y += Math.sin(a) * (len / n);
    ctx.lineTo(x, y);
  }
  ctx.stroke();
}

/* ----------------------------- 各类贴图绘制 ----------------------------- */

// 通用青石：灰绿带苔，细颗粒 + 裂纹
function drawStone(w = 256, h = 256, seed = 3) {
  return paintPixels(w, h, (u, v, x, y) => {
    const n = fbm(x / 46, y / 46, 4, seed);
    const g = fbm(x / 6, y / 6, 2, seed + 11);
    const m = fbm(x / 90 + 5, y / 90 + 2, 3, seed + 23);
    const vv = 0.76 + (n - 0.5) * 0.34 + (g - 0.5) * 0.13 + (m - 0.5) * 0.18;
    return [174 * vv, 178 * vv, 168 * vv];
  });
}
function finishStone(c) {
  const ctx = c.getContext('2d');
  const rnd = makeRng(77);
  for (let i = 0; i < 7; i++) crack(ctx, rnd, rnd() * c.width, rnd() * c.height, 30 + rnd() * 60, rnd() * TAU, 'rgba(24,30,29,0.36)', 1 + rnd());
  for (let i = 0; i < 9; i++) {
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 20 + rnd() * 34);
    g.addColorStop(0, 'rgba(86,104,62,0.24)');
    g.addColorStop(1, 'rgba(86,104,62,0)');
    ctx.save();
    ctx.translate(rnd() * c.width, rnd() * c.height);
    ctx.fillStyle = g;
    ctx.fillRect(-60, -60, 120, 120);
    ctx.restore();
  }
  return c;
}

// 铺地石板：4×4 格，接缝有苔
function drawSlab(w = 512, h = 512, seed = 7) {
  const c = mkCanvas(w, h);
  const ctx = c.getContext('2d');
  const N = 4, cell = w / N;
  const rnd = makeRng(seed * 31 + 5);
  for (let gy = 0; gy < N; gy++) {
    for (let gx = 0; gx < N; gx++) {
      const v = 0.8 + (rnd() - 0.5) * 0.18;
      const base = [146 * v, 150 * v, 140 * v];
      // 每格基础色 + 可平铺颗粒
      ctx.fillStyle = `rgb(${base[0] | 0},${base[1] | 0},${base[2] | 0})`;
      ctx.fillRect(gx * cell, gy * cell, cell, cell);
      // 颗粒
      for (let k = 0; k < 900; k++) {
        const px = gx * cell + rnd() * cell, py = gy * cell + rnd() * cell;
        const a = 0.05 + rnd() * 0.12;
        ctx.fillStyle = rnd() > 0.48 ? `rgba(235,232,215,${a})` : `rgba(24,30,28,${a})`;
        const r = 0.6 + rnd() * 1.6;
        ctx.fillRect(px, py, r, r);
      }
      // 大块水渍
      for (let k = 0; k < 3; k++) {
        const px = gx * cell + rnd() * cell, py = gy * cell + rnd() * cell;
        const rr = 14 + rnd() * 34;
        const g = ctx.createRadialGradient(px, py, 0, px, py, rr);
        const dark = rnd() > 0.4;
        g.addColorStop(0, dark ? 'rgba(38,46,42,0.20)' : 'rgba(210,206,188,0.16)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(px - rr, py - rr, rr * 2, rr * 2);
      }
      // 裂纹
      if (rnd() > 0.35) crack(ctx, rnd, gx * cell + rnd() * cell, gy * cell + rnd() * cell, 20 + rnd() * 40, rnd() * TAU, 'rgba(22,28,27,0.38)', 1 + rnd() * 0.8);
    }
  }
  // 接缝（含苔）
  ctx.strokeStyle = 'rgba(18,23,22,0.82)';
  for (let i = 0; i <= N; i++) {
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, i * cell); ctx.lineTo(w, i * cell); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(i * cell, 0); ctx.lineTo(i * cell, h); ctx.stroke();
  }
  // 高光边
  ctx.strokeStyle = 'rgba(228,224,206,0.16)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i <= N; i++) {
    for (const dy of [-3, 0]) {
      ctx.beginPath(); ctx.moveTo(0, i * cell + 3 + dy); ctx.lineTo(w, i * cell + 3 + dy); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(i * cell + 3 + dy, 0); ctx.lineTo(i * cell + 3 + dy, h); ctx.stroke();
    }
  }
  // 苔藓沿缝
  for (let i = 0; i < 42; i++) {
    const onX = rnd() > 0.5;
    const pos = Math.round(rnd() * N) * cell + (rnd() - 0.5) * 5;
    const t = rnd() * (onX ? h : w);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 10 + rnd() * 22);
    g.addColorStop(0, `rgba(74,96,56,${0.22 + rnd() * 0.25})`);
    g.addColorStop(1, 'rgba(74,96,56,0)');
    ctx.save();
    ctx.translate(onX ? pos : t, onX ? t : pos);
    ctx.fillStyle = g;
    ctx.fillRect(-40, -40, 80, 80);
    ctx.restore();
  }
  return c;
}

// 崖壁 / 山石：深色岩层、纵向水痕、苔
function drawCliff(w = 512, h = 512, seed = 11) {
  const base = paintPixels(w, h, (u, v, x, y) => {
    const strata = fbm(x / 30, y / 90, 4, seed) * 0.6 + fbm(x / 90, y / 26, 3, seed + 7) * 0.4;
    const crackle = fbm(x / 13, y / 13, 3, seed + 31);
    const vv = 0.52 + (strata - 0.5) * 0.62 + (crackle - 0.5) * 0.22;
    const warm = 0.04 * fbm(x / 70, y / 70, 2, seed + 44) - 0.02;
    return [112 * vv * (1 + warm), 118 * vv, 114 * vv * (1 - warm)];
  });
  const ctx = base.getContext('2d');
  const rnd = makeRng(seed * 17 + 3);
  for (let i = 0; i < 16; i++) {
    const x = rnd() * w, y = rnd() * h * 0.5;
    const g = ctx.createLinearGradient(x, y, x + (rnd() - 0.5) * 20, y + 80 + rnd() * 120);
    g.addColorStop(0, 'rgba(14,20,20,0.42)');
    g.addColorStop(1, 'rgba(14,20,20,0)');
    ctx.strokeStyle = g;
    ctx.lineWidth = 1 + rnd() * 2.4;
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.bezierCurveTo(x + (rnd() - 0.5) * 16, y + 30, x + (rnd() - 0.5) * 22, y + 70, x + (rnd() - 0.5) * 28, y + 110 + rnd() * 80);
    ctx.stroke();
  }
  for (let i = 0; i < 12; i++) {
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 24 + rnd() * 46);
    g.addColorStop(0, `rgba(66,88,54,${0.16 + rnd() * 0.18})`);
    g.addColorStop(1, 'rgba(66,88,54,0)');
    ctx.save(); ctx.translate(rnd() * w, rnd() * h); ctx.fillStyle = g; ctx.fillRect(-80, -80, 160, 160); ctx.restore();
  }
  for (let i = 0; i < 10; i++) crack(ctx, rnd, rnd() * w, rnd() * h, 30 + rnd() * 70, rnd() * TAU, 'rgba(8,12,12,0.55)', 1 + rnd() * 1.6);
  return base;
}

// 木纹（竖向纹理，用于柱、梁、门）
function drawWood(w = 256, h = 512, seed = 5) {
  return paintPixels(w, h, (u, v, x, y) => {
    const warp = 0.16 * pnoise(u * 2, v * 1, seed) + 0.06 * pnoise(u * 4, v * 2, seed + 9);
    const grain = 0.5 + 0.5 * Math.sin(TAU * (u * 9 + warp * 4));
    const fine = 0.5 + 0.5 * Math.sin(TAU * (u * 31 + warp * 9 + 0.3));
    const knot = fbm(x / 26, y / 40, 2, seed + 3);
    let vv = 0.68 + grain * 0.26 + (fine - 0.5) * 0.1 + (knot - 0.5) * 0.16;
    if (knot > 0.72) vv *= 0.82;
    return [176 * vv, 132 * vv, 92 * vv];
  });
}

// 瓦：8 垄筒瓦 + 横向瓦当 + 青苔
function drawRoof(w = 256, h = 256, seed = 9) {
  const c = paintPixels(w, h, (u, v, x, y) => {
    const n = fbm(x / 30, y / 30, 3, seed);
    const vv = 0.72 + (n - 0.5) * 0.3;
    return [62 * vv, 74 * vv, 78 * vv];
  });
  const ctx = c.getContext('2d');
  const rnd = makeRng(seed * 7 + 1);
  const N = 8, cw = w / N;
  // 瓦垄：每垄中间亮、两侧暗
  for (let i = 0; i < N; i++) {
    const x0 = i * cw;
    let g = ctx.createLinearGradient(x0, 0, x0 + cw, 0);
    g.addColorStop(0, 'rgba(10,14,15,0.62)');
    g.addColorStop(0.38, 'rgba(182,196,196,0.22)');
    g.addColorStop(0.55, 'rgba(182,196,196,0.10)');
    g.addColorStop(0.82, 'rgba(8,12,13,0.55)');
    g.addColorStop(1, 'rgba(8,12,13,0.7)');
    ctx.fillStyle = g;
    ctx.fillRect(x0, 0, cw, h);
  }
  // 横向瓦片层叠
  for (let y = 0; y < h; y += 32) {
    const g = ctx.createLinearGradient(0, y, 0, y + 32);
    g.addColorStop(0, 'rgba(8,11,12,0.62)');
    g.addColorStop(0.16, 'rgba(8,11,12,0.3)');
    g.addColorStop(0.34, 'rgba(200,210,206,0.10)');
    g.addColorStop(1, 'rgba(8,11,12,0.12)');
    ctx.fillStyle = g;
    ctx.fillRect(0, y, w, 32);
  }
  // 青苔
  for (let i = 0; i < 26; i++) {
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 6 + rnd() * 16);
    g.addColorStop(0, `rgba(84,104,60,${0.18 + rnd() * 0.24})`);
    g.addColorStop(1, 'rgba(84,104,60,0)');
    ctx.save(); ctx.translate(rnd() * w, rnd() * h); ctx.fillStyle = g; ctx.fillRect(-30, -30, 60, 60); ctx.restore();
  }
  return c;
}

// 树皮
function drawBark(w = 128, h = 256, seed = 13) {
  return paintPixels(w, h, (u, v, x, y) => {
    const ridge = pnoise(u * 5, v * 1.2, seed) * 0.5 + 0.5;
    const fine = pnoise(u * 13 + 0.2, v * 2.5, seed + 5) * 0.5 + 0.5;
    const vv = 0.42 + ridge * 0.42 + (fine - 0.5) * 0.26;
    const warm = 0.06 * ridge;
    return [118 * vv * (1 + warm), 104 * vv, 84 * vv];
  });
}

// 松针团（透明底）
function drawNeedles(size = 256, seed = 21) {
  const c = mkCanvas(size, size);
  const ctx = c.getContext('2d');
  const rnd = makeRng(seed);
  const cols = ['#1d3a32', '#27493d', '#335a48', '#466b53', '#5b7d5f'];
  const clusters = [[0.5, 0.5, 1], [0.28, 0.36, 0.62], [0.72, 0.38, 0.6], [0.38, 0.72, 0.56], [0.68, 0.7, 0.58], [0.18, 0.62, 0.45], [0.84, 0.62, 0.42]];
  for (const [cx, cy, sc] of clusters) {
    const count = 55 + Math.floor(rnd() * 25);
    for (let i = 0; i < count; i++) {
      const a = rnd() * TAU;
      const len = (0.12 + rnd() * 0.24) * size * sc;
      const x0 = cx * size + (rnd() - 0.5) * 14 * sc;
      const y0 = cy * size + (rnd() - 0.5) * 14 * sc;
      const bend = (rnd() - 0.5) * 0.7;
      const x1 = x0 + Math.cos(a) * len, y1 = y0 + Math.sin(a) * len;
      const mx = (x0 + x1) / 2 + Math.cos(a + 1.3 + bend) * len * 0.16;
      const my = (y0 + y1) / 2 + Math.sin(a + 1.3 + bend) * len * 0.16;
      ctx.strokeStyle = cols[Math.floor(rnd() * cols.length)];
      ctx.lineWidth = 1.1 + rnd() * 1.6;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1); ctx.stroke();
    }
  }
  return c;
}

// 阔叶团（透明底，用于古树/森林树冠）
function drawLeaves(size = 256, seed = 31) {
  const c = mkCanvas(size, size);
  const ctx = c.getContext('2d');
  const rnd = makeRng(seed);
  const cols = ['#1f3c2c', '#2a4c36', '#355c40', '#456d4a', '#567c54', '#3c5a3a'];
  const clusters = [[0.5, 0.5, 1], [0.27, 0.35, 0.66], [0.72, 0.4, 0.64], [0.36, 0.74, 0.6], [0.7, 0.72, 0.58], [0.16, 0.66, 0.46], [0.84, 0.62, 0.44], [0.5, 0.2, 0.5]];
  for (const [cx, cy, sc] of clusters) {
    for (let i = 0; i < 34; i++) {
      const a = rnd() * TAU, rr = Math.sqrt(rnd()) * 0.22 * size * sc;
      const x = cx * size + Math.cos(a) * rr, y = cy * size + Math.sin(a) * rr * 0.8;
      const rot = rnd() * TAU, len = (0.035 + rnd() * 0.05) * size * sc;
      ctx.fillStyle = cols[Math.floor(rnd() * cols.length)];
      ctx.beginPath();
      ctx.ellipse(x, y, len, len * (0.34 + rnd() * 0.16), rot, 0, TAU);
      ctx.fill();
    }
  }
  return c;
}

// 草丛（透明底）
function drawGrass(size = 128, seed = 41) {
  const c = mkCanvas(size, size);
  const ctx = c.getContext('2d');
  const rnd = makeRng(seed);
  const cols = ['#294638', '#355746', '#456a50', '#54775a', '#3a5a44'];
  for (let i = 0; i < 46; i++) {
    const x0 = 0.2 * size + rnd() * 0.6 * size;
    const hgt = (0.3 + rnd() * 0.58) * size;
    const lean = (rnd() - 0.5) * 0.5 * size;
    ctx.strokeStyle = cols[Math.floor(rnd() * cols.length)];
    ctx.lineWidth = 1.4 + rnd() * 1.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x0, size);
    ctx.quadraticCurveTo(x0 + lean * 0.3, size - hgt * 0.55, x0 + lean, size - hgt);
    ctx.stroke();
  }
  return c;
}

// 云 / 雾团（透明底，白色，用材质染色）
function drawCloud(size = 256, seed = 51) {
  return paintPixels(size, size, (u, v) => {
    const dx = (u - 0.5) * 2, dy = (v - 0.5) * 2;
    const r = Math.sqrt(dx * dx + dy * dy * 1.5);
    const n = fbm(u * 4.2 + 3, v * 4.2 + 7, 4, seed);
    const n2 = fbm(u * 9 + 1, v * 9 + 2, 3, seed + 5);
    let a = smoothstep(0.92, 0.18, r + (n - 0.5) * 0.5);
    a *= 0.38 + 0.62 * smoothstep(0.28, 0.78, n * 0.7 + n2 * 0.3);
    a = clamp(a * 1.12, 0, 1);
    return [255, 255, 255, a];
  });
}

// 光晕 / 星芒 / 光柱
function drawGlow(size = 128) {
  return paintPixels(size, size, (u, v) => {
    const dx = (u - 0.5) * 2, dy = (v - 0.5) * 2;
    const r = Math.min(1, Math.sqrt(dx * dx + dy * dy));
    const a = Math.pow(Math.max(0, 1 - r), 2.6) + Math.pow(Math.max(0, 1 - r * 2.4), 1.6) * 0.5;
    return [255, 255, 255, clamp(a, 0, 1)];
  });
}
function drawStar(size = 128) {
  return paintPixels(size, size, (u, v) => {
    const dx = (u - 0.5) * 2, dy = (v - 0.5) * 2;
    const r = Math.sqrt(dx * dx + dy * dy);
    const core = Math.pow(Math.max(0, 1 - r * 2.2), 2.2);
    const cross = Math.exp(-Math.abs(dx) * 16) * Math.pow(Math.max(0, 1 - Math.abs(dy)), 3) + Math.exp(-Math.abs(dy) * 16) * Math.pow(Math.max(0, 1 - Math.abs(dx)), 3);
    const diag = Math.exp(-Math.abs(dx - dy) * 22) * Math.pow(Math.max(0, 1 - Math.abs(dx + dy) * 0.9), 4) + Math.exp(-Math.abs(dx + dy) * 22) * Math.pow(Math.max(0, 1 - Math.abs(dx - dy) * 0.9), 4);
    const a = clamp(core + cross * 0.65 + diag * 0.22, 0, 1);
    return [255, 255, 255, a];
  });
}
function drawBeam(w = 64, h = 256) {
  return paintPixels(w, h, (u, v) => {
    // v=0 顶部，v=1 底部（贴图坐标：canvas 上为顶）
    const x = (u - 0.5) * 2;
    const prof = Math.exp(-x * x * 5.2);
    const fall = Math.pow(v, 1.9) * smoothstep(1.0, 0.86, v) + 0.0;
    return [255, 255, 255, clamp(prof * (0.2 + 0.8 * fall), 0, 1)];
  });
}

// 窗格（暖光纸窗），用于藏经阁/主殿/丹房
function drawLattice(w = 128, h = 192, { warm = true, seed = 5, dense = false } = {}) {
  const c = mkCanvas(w, h);
  const ctx = c.getContext('2d');
  if (warm) {
    const g = ctx.createRadialGradient(w * 0.5, h * 0.44, 4, w * 0.5, h * 0.5, w * 0.78);
    g.addColorStop(0, '#fff0c8');
    g.addColorStop(0.45, '#ffd995');
    g.addColorStop(0.82, '#e8a960');
    g.addColorStop(1, '#b57a3e');
    ctx.fillStyle = g;
  } else {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#d8cba8');
    g.addColorStop(1, '#8a7a5e');
    ctx.fillStyle = g;
  }
  ctx.fillRect(0, 0, w, h);
  // 纸纹
  const rnd = makeRng(seed);
  for (let i = 0; i < 160; i++) {
    ctx.fillStyle = `rgba(${rnd() > 0.5 ? '255,240,210' : '70,40,20'},${0.04 + rnd() * 0.06})`;
    ctx.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 3, 1 + rnd() * 2);
  }
  // 木格
  ctx.strokeStyle = '#231812';
  ctx.lineCap = 'square';
  const thick = Math.max(4, w * 0.045);
  const frame = () => {
    ctx.lineWidth = thick * 1.8;
    ctx.strokeRect(thick * 0.7, thick * 0.7, w - thick * 1.4, h - thick * 1.4);
  };
  ctx.lineWidth = thick;
  const cols = dense ? 4 : 3, rows = dense ? 6 : 5;
  for (let i = 1; i < cols; i++) {
    const x = (w * i) / cols;
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
  }
  for (let j = 1; j < rows; j++) {
    const y = (h * j) / rows;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
  }
  frame();
  // 四角小回纹
  ctx.lineWidth = thick * 0.6;
  const cs = Math.min(w, h) * 0.16;
  for (const [ox, oy, sx, sy] of [[0, 0, 1, 1], [w, 0, -1, 1], [0, h, 1, -1], [w, h, -1, -1]]) {
    ctx.strokeRect(ox + sx * cs * 0.55, oy + sy * cs * 0.55, sx * cs * 0.7, sy * cs * 0.9);
  }
  return c;
}

// 匾额：旧木底 + 金边 + 金字
export function drawPlaque(text, { w = 512, h = 176, size, sub = '', seed = 3 } = {}) {
  const c = mkCanvas(w, h);
  const ctx = c.getContext('2d');
  // 底
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#2a2018');
  bg.addColorStop(0.5, '#1b1510');
  bg.addColorStop(1, '#120e0b');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  const rnd = makeRng(seed);
  for (let i = 0; i < 60; i++) {
    ctx.strokeStyle = `rgba(${rnd() > 0.5 ? '120,90,55' : '0,0,0'},${0.04 + rnd() * 0.08})`;
    ctx.lineWidth = 1 + rnd() * 2;
    ctx.beginPath();
    const y = rnd() * h;
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(w * 0.33, y + (rnd() - 0.5) * 14, w * 0.66, y + (rnd() - 0.5) * 14, w, y + (rnd() - 0.5) * 8);
    ctx.stroke();
  }
  // 金边
  const gold = ctx.createLinearGradient(0, 0, 0, h);
  gold.addColorStop(0, '#f4dfa8');
  gold.addColorStop(0.45, '#c9a86a');
  gold.addColorStop(1, '#8f7442');
  ctx.strokeStyle = gold;
  ctx.lineWidth = Math.max(3, h * 0.03);
  ctx.strokeRect(h * 0.06, h * 0.07, w - h * 0.12, h - h * 0.14);
  ctx.lineWidth = Math.max(1.5, h * 0.012);
  ctx.strokeStyle = 'rgba(201,168,106,0.65)';
  ctx.strokeRect(h * 0.115, h * 0.13, w - h * 0.23, h - h * 0.26);
  // 四角云纹
  ctx.fillStyle = 'rgba(201,168,106,0.55)';
  for (const [ox, oy, sx, sy] of [[0, 0, 1, 1], [w, 0, -1, 1], [0, h, 1, -1], [w, h, -1, -1]]) {
    ctx.beginPath();
    ctx.arc(ox + sx * h * 0.32, oy + sy * h * 0.32, h * 0.035, 0, TAU);
    ctx.fill();
  }
  // 字
  const chars = [...text];
  const maxW = w * 0.78;
  const fs = size || Math.min(h * 0.56, maxW / Math.max(chars.length, 1) * 0.92);
  ctx.font = `700 ${fs}px ${SERIF}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const gap = fs * 0.16;
  const total = chars.length * fs + (chars.length - 1) * gap;
  let x = (w - total) / 2 + fs / 2;
  const cy = h * (sub ? 0.46 : 0.5);
  for (const ch of chars) {
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.75)';
    ctx.shadowBlur = fs * 0.14;
    ctx.shadowOffsetY = fs * 0.05;
    const tg = ctx.createLinearGradient(0, cy - fs * 0.52, 0, cy + fs * 0.52);
    tg.addColorStop(0, '#fff2c8');
    tg.addColorStop(0.42, '#f0d79a');
    tg.addColorStop(0.72, '#c9a86a');
    tg.addColorStop(1, '#9b7d48');
    ctx.fillStyle = tg;
    ctx.fillText(ch, x, cy);
    ctx.restore();
    // 细描边
    ctx.strokeStyle = 'rgba(60,40,18,0.55)';
    ctx.lineWidth = 1.2;
    ctx.strokeText(ch, x, cy);
    x += fs + gap;
  }
  if (sub) {
    ctx.font = `500 ${fs * 0.26}px ${SERIF}`;
    ctx.fillStyle = 'rgba(201,168,106,0.85)';
    ctx.textAlign = 'center';
    ctx.fillText(sub, w / 2, h * 0.82);
  }
  return c;
}

// 布幡：竖幅，暗红/青黛底 + 金字 + 金边
export function drawBanner(text, { w = 128, h = 384, bg = '#7b332b', bg2 = '#5a231e', fg = '#f0d79a', seed = 4 } = {}) {
  const c = mkCanvas(w, h);
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, w, 0);
  g.addColorStop(0, bg2);
  g.addColorStop(0.22, bg);
  g.addColorStop(0.5, bg);
  g.addColorStop(0.78, bg);
  g.addColorStop(1, bg2);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  // 布纹
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const n = 0.86 + 0.24 * pnoise(x / w * 2, y / h * 6, seed) + 0.08 * pnoise(x / w * 8, y / h * 3, seed + 5);
      d[i] = clamp(d[i] * n, 0, 255);
      d[i + 1] = clamp(d[i + 1] * n, 0, 255);
      d[i + 2] = clamp(d[i + 2] * n, 0, 255);
      // 上下渐暗
      const fade = 0.7 + 0.3 * Math.sin(Math.PI * y / h);
      d[i] *= fade; d[i + 1] *= fade; d[i + 2] *= fade;
    }
  }
  ctx.putImageData(img, 0, 0);
  // 金边
  ctx.fillStyle = 'rgba(201,168,106,0.9)';
  ctx.fillRect(w * 0.08, h * 0.025, w * 0.84, 5);
  ctx.fillRect(w * 0.08, h * 0.955, w * 0.84, 5);
  ctx.strokeStyle = 'rgba(201,168,106,0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(w * 0.12, h * 0.055, w * 0.76, h * 0.89);
  // 竖字
  const chars = [...text];
  const fs = Math.min(w * 0.6, (h * 0.66) / chars.length);
  ctx.font = `700 ${fs}px ${SERIF}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 4;
  ctx.fillStyle = fg;
  const total = chars.length * fs * 1.12;
  let y = h * 0.12 + (h * 0.76 - total) / 2 + fs * 0.56;
  for (const ch of chars) {
    ctx.fillText(ch, w / 2, y);
    y += fs * 1.12;
  }
  ctx.shadowBlur = 0;
  // 底部流苏
  ctx.fillStyle = 'rgba(201,168,106,0.65)';
  for (let x = w * 0.14; x < w * 0.9; x += w * 0.1) {
    ctx.fillRect(x, h * 0.96, 2.5, h * 0.035);
  }
  return c;
}

// 远山剪影（可横向平铺，底部渐隐入雾）
export function drawMountain({
  w = 2048,
  h = 512,
  seed = 1,
  peaks = 5,
  height = 0.72,
  base = 0.9,
  colorTop = '#8ea6b0',
  colorBot = '#6b8592',
  trees = true,
  treeColor = '#3d5760',
  fade = 0.55,
} = {}) {
  const c = mkCanvas(w, h);
  const ctx = c.getContext('2d');
  const rnd = makeRng(seed * 101 + 7);
  const peakAt = (u, k, ph, sharp = 1.45) => Math.pow(1 - Math.abs(Math.sin(Math.PI * (u * k + ph))), sharp);
  const ridge = (u) => {
    const p1 = peakAt(u, peaks, 0.13 + seed * 0.07, 1.6) * 0.62;
    const p2 = peakAt(u, peaks * 2 + 1, 0.41 + seed * 0.11, 1.5) * 0.26;
    const p3 = peakAt(u, peaks * 3 + 2, 0.73 + seed * 0.17, 1.4) * 0.12;
    const p = p1 + p2 + p3;
    return clamp(0.18 + p * 0.82, 0, 1);
  };
  const yAt = (u) => h * (base - ridge(u) * height);
  const drawLayer = (yFn, colTop, colBot, alpha = 1, tcol = treeColor) => {
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 2) ctx.lineTo(x, yFn(x / w));
    ctx.lineTo(w, h);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, colTop);
    g.addColorStop(1, colBot);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = g;
    ctx.fill();
    // 山脊上的小树
    if (trees) {
      ctx.fillStyle = tcol;
      for (let x = 0; x < w; x += 7 + Math.floor(rnd() * 12)) {
        const u = x / w;
        const y = yFn(u);
        if (y > h * 0.78) continue;
        const hh = 6 + rnd() * 14;
        const ww = 2 + rnd() * 3.4;
        ctx.globalAlpha = alpha * (0.55 + rnd() * 0.35);
        ctx.beginPath();
        ctx.moveTo(x, y + 2);
        ctx.lineTo(x - ww, y - hh * 0.45);
        ctx.lineTo(x - ww * 0.3, y - hh * 0.5);
        ctx.lineTo(x - ww * 0.8, y - hh);
        ctx.lineTo(x + ww * 0.2, y - hh * 0.55);
        ctx.lineTo(x + ww * 0.7, y - hh * 0.6);
        ctx.lineTo(x + ww, y - hh * 0.35);
        ctx.closePath();
        ctx.fill();
      }
      ctx.globalAlpha = alpha;
    }
    // 山体肌理：顺着山势的细笔触
    ctx.save();
    ctx.globalCompositeOperation = 'source-atop';
    for (let i = 0; i < 90; i++) {
      const x = rnd() * w;
      const y = yFn(x / w) + 6 + rnd() * 80;
      ctx.strokeStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.055)' : 'rgba(6,14,18,0.12)';
      ctx.lineWidth = 1 + rnd() * 2.4;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.bezierCurveTo(x + (rnd() - 0.5) * 18, y + 18, x + (rnd() - 0.5) * 24, y + 40, x + (rnd() - 0.5) * 40, y + 60 + rnd() * 60);
      ctx.stroke();
    }
    // 受光面
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = 'rgba(255,240,214,0.22)';
    ctx.beginPath();
    for (let x = 0; x <= w; x += 3) {
      const u = x / w;
      const y = yFn(u);
      if (u === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  };
  // 后层山（颜色更淡、更高）
  drawLayer(
    (u) => {
      const p = peakAt(u, peaks + 2, 0.57 + seed * 0.13, 1.3) * 0.6 + peakAt(u, peaks * 2 + 3, 0.21, 1.5) * 0.4;
      return h * (base - (0.24 + p * 0.72) * height * 0.86);
    },
    colorTop, colorBot, 0.72, treeColor
  );
  // 前层山
  ctx.globalAlpha = 1;
  drawLayer(yAt, colorTop, colorBot, 1, treeColor);

  // 底部渐隐入雾
  ctx.globalCompositeOperation = 'destination-out';
  const fg = ctx.createLinearGradient(0, h * (base - height * 0.04), 0, h);
  fg.addColorStop(0, 'rgba(0,0,0,0)');
  fg.addColorStop(fade, 'rgba(0,0,0,0.5)');
  fg.addColorStop(1, 'rgba(0,0,0,1)');
  ctx.fillStyle = fg;
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = 'source-over';
  return c;
}

// 八卦法阵 / 石台符文（透明底，金色线条，加法叠在石面上）
export function drawBagua(size = 1024, { ring = true, glow = 0.9, tone = '#ffe2ad', tone2 = '#ffb878', accent = '#e8c078' } = {}) {
  const c = mkCanvas(size, size);
  const ctx = c.getContext('2d');
  const cx = size / 2, cy = size / 2;
  const R = size * 0.46;
  ctx.translate(cx, cy);
  const col = tone;
  ctx.strokeStyle = col;
  ctx.fillStyle = col;
  ctx.shadowColor = glow ? tone2 : 'transparent';
  ctx.shadowBlur = size * 0.012 * glow;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const ringAt = (r, lw, alpha = 1) => {
    ctx.globalAlpha = alpha;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.stroke();
    ctx.globalAlpha = 1;
  };
  // 外环双线 + 刻度
  ringAt(R, size * 0.011);
  ringAt(R * 0.93, size * 0.004, 0.8);
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * TAU;
    const long = i % 8 === 0;
    const r1 = R * (long ? 0.86 : 0.895), r2 = R * 0.925;
    ctx.globalAlpha = long ? 0.95 : 0.55;
    ctx.lineWidth = long ? size * 0.008 : size * 0.004;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
    ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // 八卦：先天八卦方位（上乾，顺时针 兑离震巽坎艮坤）
  const tri = [
    [1, 1, 1], [1, 1, 0], [1, 0, 1], [1, 0, 0],
    [0, 1, 1], [0, 1, 0], [0, 0, 1], [0, 0, 0],
  ];
  const step = TAU / 8;
  const rTri = R * 0.76;
  for (let i = 0; i < 8; i++) {
    const a = -Math.PI / 2 + i * step;
    ctx.save();
    ctx.translate(Math.cos(a) * rTri, Math.sin(a) * rTri);
    ctx.rotate(a + Math.PI / 2);
    const barLen = size * 0.115, barW = size * 0.022, gap = size * 0.034;
    for (let k = 0; k < 3; k++) {
      const y = (k - 1) * gap;
      ctx.globalAlpha = 0.95;
      ctx.lineWidth = barW;
      if (tri[i][k]) {
        ctx.beginPath(); ctx.moveTo(-barLen / 2, y); ctx.lineTo(barLen / 2, y); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.moveTo(-barLen / 2, y); ctx.lineTo(-barLen * 0.13, y); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(barLen * 0.13, y); ctx.lineTo(barLen / 2, y); ctx.stroke();
      }
    }
    ctx.restore();
  }
  ctx.globalAlpha = 1;

  // 内圈
  ringAt(R * 0.62, size * 0.008, 0.9);
  ringAt(R * 0.56, size * 0.003, 0.7);

  // 八道符纹（两圈之间的抽象符字）
  const rnd = makeRng(97);
  for (let i = 0; i < 8; i++) {
    const a = -Math.PI / 2 + (i + 0.5) * step;
    ctx.save();
    ctx.translate(Math.cos(a) * R * 0.67, Math.sin(a) * R * 0.67);
    ctx.rotate(a + Math.PI / 2);
    ctx.strokeStyle = tone;
    ctx.lineWidth = size * 0.007;
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    // 类似符箓的折线
    const s = size * 0.028;
    ctx.moveTo(-s * 0.6, -s);
    ctx.lineTo(s * 0.5, -s);
    ctx.lineTo(s * 0.5, -s * 0.2);
    ctx.lineTo(-s * 0.3, -s * 0.2);
    ctx.lineTo(-s * 0.3, s * 0.5);
    ctx.lineTo(s * 0.6, s * 0.5);
    ctx.moveTo(-s * 0.7, s);
    ctx.lineTo(s * 0.2, s);
    if (rnd() > 0.4) { ctx.moveTo(0, -s * 0.1); ctx.lineTo(0, s * 0.8); }
    ctx.stroke();
    ctx.restore();
  }
  ctx.globalAlpha = 1;

  // 中心：旋纹 + 阵眼（留白圆）
  ctx.lineWidth = size * 0.008;
  ctx.globalAlpha = 0.9;
  ctx.beginPath();
  for (let i = 0; i <= 100; i++) {
    const t = i / 100;
    const a = t * TAU * 2.2;
    const r = R * (0.1 + 0.3 * t);
    const x = Math.cos(a) * r, y = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.globalAlpha = 1;
  ringAt(R * 0.2, size * 0.006, 0.9);
  ringAt(R * 0.11, size * 0.005, 0.85);

  // 八方连线（八角星，淡淡的）
  ctx.globalAlpha = 0.32;
  ctx.lineWidth = size * 0.004;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = -Math.PI / 2 + (i * 3 * step) % TAU;
    const x = Math.cos(a) * R * 0.6, y = Math.sin(a) * R * 0.6;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
  return c;
}

// 伞盖形灵芝/萤光孢子点（小光点贴图）
function drawSpore(size = 64) {
  return paintPixels(size, size, (u, v) => {
    const dx = (u - 0.5) * 2, dy = (v - 0.5) * 2;
    const r = Math.sqrt(dx * dx + dy * dy);
    const a = Math.pow(Math.max(0, 1 - r), 1.8) + Math.pow(Math.max(0, 1 - r * 2.5), 2) * 0.7;
    return [255, 255, 255, clamp(a, 0, 1)];
  });
}

/* ----------------------------- 共享贴图集合 ----------------------------- */
let BASE = null;
export function getBase() {
  if (BASE) return BASE;
  const stone = finishStone(drawStone(256, 256, 3));
  const slab = drawSlab(512, 512, 7);
  const cliff = drawCliff(512, 512, 11);
  const wood = drawWood(256, 512, 5);
  const roof = drawRoof(256, 256, 9);
  const bark = drawBark(128, 256, 13);
  const needles = drawNeedles(256, 21);
  const leaves = drawLeaves(256, 31);
  const grass = drawGrass(128, 41);
  const cloud = drawCloud(256, 51);
  const glow = drawGlow(128);
  const star = drawStar(128);
  const beam = drawBeam(64, 256);
  const spore = drawSpore(64);
  BASE = {
    stone: makeTex(stone, { aniso: 4 }),
    slab: makeTex(slab, { aniso: 8 }),
    cliff: makeTex(cliff, { aniso: 4 }),
    wood: makeTex(wood, { aniso: 4 }),
    roof: makeTex(roof, { aniso: 8 }),
    bark: makeTex(bark, { aniso: 2 }),
    needle: makeTex(needles, { wrap: 'clamp', aniso: 2 }),
    leaf: makeTex(leaves, { wrap: 'clamp', aniso: 2 }),
    grass: makeTex(grass, { wrap: 'clamp', aniso: 2 }),
    cloud: makeTex(cloud, { wrap: 'clamp', aniso: 1 }),
    glow: makeTex(glow, { wrap: 'clamp', aniso: 1 }),
    star: makeTex(star, { wrap: 'clamp', aniso: 1 }),
    beam: makeTex(beam, { wrap: 'x', aniso: 1 }),
    spore: makeTex(spore, { wrap: 'clamp', aniso: 1 }),
    latticeWarm: makeTex(drawLattice(128, 192, { warm: true, seed: 5 }), { wrap: 'clamp', aniso: 2 }),
    latticeWarmTall: makeTex(drawLattice(128, 256, { warm: true, seed: 8, dense: true }), { wrap: 'clamp', aniso: 2 }),
    latticeDim: makeTex(drawLattice(128, 192, { warm: false, seed: 6 }), { wrap: 'clamp', aniso: 2 }),
  };
  return BASE;
}
