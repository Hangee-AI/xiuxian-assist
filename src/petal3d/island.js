/* 风回原 3D · 灵墟岛
 * 一座固定的大岛：中心 (0,0)，半径约 1460 米，四周落进云海。
 * 高度场是确定性程序生成，不背外部素材：
 *   西南是花甸缓谷（出生点与主飞行区），北面主峰拔起两百米，
 *   东坡剑冢山、东南渡劫台，一条河谷从主峰流向西南海口。
 * 草瓦片、远壳、地标、彩蛋全从这张高度场取地形。
 */
export const hash2 = (x, y) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export function noise2(x, y) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const fx = x - xi;
  const fy = y - yi;
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  const a = hash2(xi, yi);
  const b = hash2(xi + 1, yi);
  const c = hash2(xi, yi + 1);
  const d = hash2(xi + 1, yi + 1);
  return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
}

const fbm = (x, z) =>
  noise2(x, z) * 0.55 + noise2(x * 2.13 + 11.3, z * 2.13) * 0.28 + noise2(x * 4.7, z * 4.7 + 5.1) * 0.17;

const smoothstep = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function distSeg(px, pz, ax, az, bx, bz) {
  const dx = bx - ax;
  const dz = bz - az;
  const t = Math.min(1, Math.max(0, ((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(px - (ax + dx * t), pz - (az + dz * t));
}

export const ISLAND_R = 1460; // 风墙半径（再往外就是云海外的风）
export const SEA_H = -18; // 岛外的海底
export const SPAWN = { x: 0, z: 520 }; // 出生点：花甸谷心

/** 世界坐标 (x, z) 的地面高度。海面以下约 -18。 */
export function islandH(x, z) {
  const d = Math.hypot(x, z);
  const coastN = (noise2(x * 0.0014 + 7.3, z * 0.0014 + 2.1) - 0.5) * 340;
  const rim = ISLAND_R + coastN;
  if (d > rim + 40) return SEA_H;
  // 岛内系数：0（海缘）→ 1（内陆 240 米）
  const edge = smoothstep(rim, rim - 240, d);

  // 基础缓丘
  let h = 3 + fbm(x * 0.0042, z * 0.0042) * 15;

  // 主峰（北面，拔两百余米）
  const dm2 = x * x + (z + 700) * (z + 700);
  h += (185 + noise2(x * 0.006 + 5, z * 0.006) * 55) * Math.exp(-dm2 / (2 * 400 * 400));
  // 剑冢山（东面，脊线锐一些）
  const ds2 = (x - 700) * (x - 700) + (z + 320) * (z + 320);
  const rid = 1 - Math.abs(noise2(x * 0.008, z * 0.008 + 3.1) - 0.5) * 2;
  h += (70 + rid * 55) * Math.exp(-ds2 / (2 * 250 * 250));
  // 渡劫台（东南圆顶）
  const dt2 = (x - 560) * (x - 560) + (z - 480) * (z - 480);
  h += 92 * Math.exp(-dt2 / (2 * 210 * 210));

  // 花甸谷（西南出生区，压平成缓坡花海）
  const vg = Math.exp(-(x * x) / (2 * 400 * 400) - ((z - 430) * (z - 430)) / (2 * 340 * 340));
  h = h * (1 - vg * 0.58) + (5 + fbm(x * 0.008, z * 0.008) * 9) * (vg * 0.58);

  // 河谷：主峰 → 西南海口，下切成一道能容水的槽
  const rv = distSeg(x, z, 0, -620, -520, 980);
  h -= 24 * Math.exp(-(rv * rv) / (2 * 54 * 54)) * edge;

  // 岛缘陡崖
  const cliff = smoothstep(0.6, 0.06, edge);
  h = h * (1 - cliff * 0.85) - 26 * cliff;

  return SEA_H + (h - SEA_H) * edge;
}

/** 三处地标建筑（places.js 用），y 不填则落地时取地形。 */
export const PLACES = [
  { id: 'gate', name: '山门', x: -140, z: 640, rot: -0.35 },
  { id: 'sword', name: '剑冢', x: 640, z: -260, rot: -0.69 },
  { id: 'trib', name: '渡劫台', x: 560, z: 480, rot: 0 },
];

/** 六处彩蛋的世界锚点（props.js 用）。 */
export const EGG_POS = {
  cliff: { x: -1250, z: -40 },
  lamp: { x: 505, z: 430 },
  sheath: { x: 585, z: -235 },
  qin: { x: -105, z: 550 },
  gourd: { x: 300, z: 150 },
  note: { x: 30, z: -520 },
};

/** 六座固定浮空仙岛（x, z, 高度）。 */
export const FLOAT_ISLES = [
  { x: 350, z: 900, y: 34, s: 9 },
  { x: -520, z: 330, y: 46, s: 12 },
  { x: 900, z: 240, y: 58, s: 10 },
  { x: -820, z: -520, y: 40, s: 8 },
  { x: 160, z: -1120, y: 64, s: 13 },
  { x: -360, z: 880, y: 30, s: 7 },
];

/* ------------------------- 高度查找表（性能关键） -------------------------
 * 瓦片重建每块要采样几万个高度点，解析式 islandH 一口要十几次噪声，
 * 跨格瞬间会掉帧。开场把整座岛烘焙成 8 米一格的表，之后撒点全查表，
 * 双线性插值 —— 建一块瓦片从 ~25ms 降到 ~1ms。地形视觉差异微乎其微。
 */
const LUT_MIN = -1920;
const LUT_SIZE = 3840;
const LUT_STEP = 8;
const LUT_N = (LUT_SIZE / LUT_STEP) | 0; // 480
let lut = null;
let lutInv = 1 / LUT_STEP;

export function bakeIsland() {
  if (lut) return;
  lut = new Float32Array((LUT_N + 1) * (LUT_N + 1));
  let p = 0;
  for (let j = 0; j <= LUT_N; j++) {
    const z = LUT_MIN + j * LUT_STEP;
    for (let i = 0; i <= LUT_N; i++) {
      lut[p++] = islandH(LUT_MIN + i * LUT_STEP, z);
    }
  }
  lutInv = 1 / LUT_STEP;
}

/** 查表版高度（需先 bakeIsland）。超范围时回落到解析式。 */
export function islandHLUT(x, z) {
  if (!lut) return islandH(x, z);
  const fx = (x - LUT_MIN) * lutInv;
  const fz = (z - LUT_MIN) * lutInv;
  if (fx < 0 || fz < 0 || fx >= LUT_N || fz >= LUT_N) return islandH(x, z);
  const ix = fx | 0;
  const iz = fz | 0;
  const tx = fx - ix;
  const tz = fz - iz;
  const base = iz * (LUT_N + 1) + ix;
  const a = lut[base];
  const b = lut[base + 1];
  const c = lut[base + LUT_N + 1];
  const d = lut[base + LUT_N + 2];
  return (a * (1 - tx) + b * tx) * (1 - tz) + (c * (1 - tx) + d * tx) * tz;
}
