/* 灵墟山 · 大世界环境色温与分档（R-23 B5）
 * 与 backhill.html 同一族：暗青底（0x0a1c20）+ 冷月天光 + 暖灯火点。
 * 这里只定义参数，不改 farmount.js 的 BACKHILL_ENV（后山共享真源）。
 */

export const QUALITY_PRESETS = {
  high: {
    name: 'high',
    dprCap: 1.5,
    exposure: 1.22,
    terrain: [140, 110],
    skySeg: [48, 24],
    stars: 620,
    skyDetail: 2,
    skyClouds: 10,
    aurora: 0.30,
    sea: {
      detail: 2,
      reflect: true,
      reflectSize: 512,
      reflectEvery: 1,
      reflectStrength: 0.82,
      puffs: 16,
    },
    far: { layers: 3, perLayer: 9 },
    mega: { ridges: true },
    fog: { bands: 12, walls: 9, sprites: 5, density: 0.00064 },
    shafts: 8,
    motes: 170,
    particles: 420,
    beacons: { detail: 2 },
  },
  mid: {
    name: 'mid',
    dprCap: 1.25,
    exposure: 1.22,
    terrain: [112, 88],
    skySeg: [36, 18],
    stars: 420,
    skyDetail: 1,
    skyClouds: 7,
    aurora: 0.22,
    sea: {
      detail: 1,
      reflect: true,
      reflectSize: 256,
      reflectEvery: 2,
      reflectStrength: 0.58,
      puffs: 11,
    },
    far: { layers: 3, perLayer: 6 },
    mega: { ridges: true },
    fog: { bands: 8, walls: 6, sprites: 3, density: 0.00064 },
    shafts: 5,
    motes: 120,
    particles: 320,
    beacons: { detail: 2 },
  },
  low: {
    name: 'low',
    dprCap: 1.0,
    exposure: 1.22,
    terrain: [84, 64],
    skySeg: [24, 12],
    stars: 260,
    skyDetail: 0,
    skyClouds: 4,
    aurora: 0,
    sea: {
      detail: 0,
      reflect: false,
      reflectSize: 0,
      reflectEvery: 0,
      reflectStrength: 0,
      puffs: 8,
    },
    far: { layers: 2, perLayer: 4 },
    mega: { ridges: false },
    fog: { bands: 5, walls: 4, sprites: 2, density: 0.00064 },
    shafts: 2,
    motes: 80,
    particles: 240,
    beacons: { detail: 1 },
  },
};

export function resolveQuality(qs) {
  const q = String(qs.get('q') || '').toLowerCase();
  if (q === 'high' || q === 'mid' || q === 'low') return q;
  if (qs.get('lowq') === '1') return 'low';
  return 'high';
}

export function getQuality(name) {
  return QUALITY_PRESETS[name] || QUALITY_PRESETS.high;
}

/* 天空 / 海面共用一套色温（raw sRGB 数值，直接写进自定义 shader）。
 * 数值对齐 backhill.html 夜雨天空：暗青底 + 冷月 + 地平线青雾。 */
export const ENV_PALETTE = Object.freeze({
  fogHex: 0x0a1c20,
  fogDensity: 0.00064,
  moonDir: [0.34, 0.52, -0.78],
  sky: {
    low: [0.022, 0.062, 0.076],
    mid: [0.012, 0.036, 0.052],
    high: [0.004, 0.014, 0.028],
    horizon: [0.070, 0.140, 0.155],
    horizonAmt: 0.22,
    glow: [0.48, 0.66, 0.72],
    glowAmt: 0.18,
    sunTint: [0.62, 0.74, 0.82],
    cloud: [0.20, 0.34, 0.40],
    cloudAmt: 0.42,
  },
  sea: {
    deep: [0.012, 0.038, 0.055],
    mid: [0.038, 0.120, 0.145],
    shallow: [0.100, 0.230, 0.250],
    foam: [0.65, 0.80, 0.84],
    moon: [0.62, 0.76, 0.88],
  },
  fog: [0.039, 0.110, 0.125], // 0x0a1c20
});
