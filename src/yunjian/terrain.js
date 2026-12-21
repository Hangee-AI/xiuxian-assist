/* 灵墟山 · 大世界地形（R-22 v2 B5）
 * 尺度：约 1.2km × 0.8km 可飞切片，高差 ≈240m，云海 y≈−20。
 * 四锚点：山门云阶（南）/ 剑冢（中）/ 后山（北）/ 渡劫台孤峰（东北）。
 * 纯数学函数，不依赖 three / DOM，破坏、锚点、飞行共用。
 */

export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smoothstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

export const WORLD = {
  /* R-23 B5：南/东/西外缘放到海面之上，御剑可贴海飞行；岛心/锚点/存档不变 */
  xMin: -680,
  xMax: 680,
  zMin: -570,
  zMax: 520,
  cloudY: -20,
  waterY: 8.8,
};

export const ANCHOR_POINTS = {
  gate: { id: 'gate', name: '山门云阶', x: 0, z: 332, color: '#f2d08a', icon: 'stair' },
  sword: { id: 'sword', name: '剑冢折剑', x: 0, z: 30, color: '#9fd8ff', icon: 'sword' },
  backhill: { id: 'backhill', name: '后山三界门', x: 0, z: -300, color: '#ffb066', icon: 'gates' },
  trib: { id: 'trib', name: '渡劫台孤峰', x: 300, z: -460, color: '#d8c0ff', icon: 'peak' },
};

export const ANCHOR_LIST = [
  ANCHOR_POINTS.gate,
  ANCHOR_POINTS.sword,
  ANCHOR_POINTS.backhill,
  ANCHOR_POINTS.trib,
];

/* 后山局部布局（相对后山锚点 (0, gy, -300)）：
 *   三界门在南 z=+32，深潭/心渊塔在北 z=-36。 */
export const BACKHILL_BASE_Z = -300;
export const GATE_OFFSET_Z = 32;
export const POOL_CENTER = { x: 0, z: -336, r: 32, islandR: 8.5 };
export const TOWER_LOCAL_Z = -36;

function gauss(x, z, cx, cz, r) {
  const d = Math.hypot(x - cx, z - cz) / r;
  if (d >= 1) return 0;
  const k = 1 - d * d;
  return k * k;
}

/** 大地高度函数（米）。 */
export function terrainH(x, z) {
  let h =
    26 +
    Math.sin(x * 0.0062 + 1.1) * 4.5 +
    Math.cos(z * 0.0051 + 0.4) * 3.8 +
    Math.sin(x * 0.0031 - z * 0.0027) * 2.6;

  // 山门南麓台地（约 34m）
  h = lerp(h, 34, 0.95 * gauss(x, z, 0, 336, 105));
  // 剑冢中段台地（约 42m）
  h = lerp(h, 42, 0.96 * gauss(x, z, 0, 34, 120));
  // 后山盆地（约 12m）：宽谷一直铺到远山林线，远景与 backhill 同尺度
  const dbh = Math.hypot(x, z + 300);
  const basinK = 1 - smoothstep(235, 330, dbh);
  if (basinK > 0) {
    const target = 12 + Math.sin(x * 0.02) * 1.2 + Math.cos(z * 0.017) * 1.0;
    h = lerp(h, target, 0.96 * basinK);
  }

  // 深潭：盆地内洼到 3.2m，塔基小岛抬到 10.2m
  const dp = Math.hypot(x - POOL_CENTER.x, z - POOL_CENTER.z);
  if (dp < POOL_CENTER.r + 4) {
    const k = 1 - smoothstep(POOL_CENTER.r - 8, POOL_CENTER.r + 4, dp);
    h = lerp(h, 3.2, k * 0.96);
    if (dp < POOL_CENTER.islandR + 3) {
      const isl = 1 - smoothstep(POOL_CENTER.islandR - 2, POOL_CENTER.islandR + 3, dp);
      h = Math.max(h, 3.2 + isl * 7.0);
    }
  }

  // 渡劫台孤峰：东北角，峰顶 240m，平台半径约 24m
  const dPeak = Math.hypot(x - 300, z + 460);
  if (dPeak < 200) {
    let target;
    if (dPeak <= 24) target = 240;
    else {
      const fall = 1 - smoothstep(24, 200, dPeak);
      target = 14 + 226 * Math.pow(fall, 1.25);
    }
    if (target > h) h = target;
  }

  // 四边落入云海
  const out = Math.max(Math.max(0, Math.abs(x) - 590), Math.max(0, z - 390), Math.max(0, -520 - z));
  if (out > 0) h = lerp(-30, h, 1 - smoothstep(0, 100, out));
  return h;
}

/** 飞行/道具用的地表高度：云海顶 -18m 也算一层软地。 */
export function surfaceAt(x, z) {
  const h = terrainH(x, z);
  return h > -18 ? h : -18;
}

export function inDeepPool(x, z) {
  const d = Math.hypot(x - POOL_CENTER.x, z - POOL_CENTER.z);
  return d < POOL_CENTER.r && d > POOL_CENTER.islandR - 1;
}

export function inWorld(x, z) {
  return x > WORLD.xMin && x < WORLD.xMax && z > WORLD.zMin && z < WORLD.zMax;
}

/** 出生/传送点。 */
export const SPAWN = {
  gate: { x: -22, z: 378, alt: 23, yaw: 2.77 },
  sword: { x: 0, z: 92, alt: 10, yaw: Math.PI },
  backhill: { x: 0, z: -234, alt: 14, yaw: Math.PI },
  trib: { x: 268, z: -438, alt: 18, yaw: Math.PI * 0.85 },
};
