/* W7-J00 触碰标注（新增）：云游三机位（山门 / 剑冢 / 后山）镜头、光照、雾、粒子、色调预设。
 * 仅接管机位模式下的相机与环境参数；不改移动/技能/落点/回山逻辑，不改路由与存档 key。 */
import * as THREE from 'three';
import * as FX from '../shijing/fx.js';

const SKY_KEYS = [
  'top', 'mid', 'horizon', 'bottom', 'sunColor', 'cloudColor', 'cloudDark', 'cloudWarm',
  'cloudAmt', 'cloudScale', 'sunGlow', 'sunPow', 'stars', 'horizonBand',
];
const SKY_UNIFORMS = {
  top: 'uTop', mid: 'uMid', horizon: 'uHorizon', bottom: 'uBottom',
  sunColor: 'uSunColor', cloudColor: 'uCloudColor', cloudDark: 'uCloudDark', cloudWarm: 'uCloudWarm',
  cloudAmt: 'uCloudAmt', cloudScale: 'uCloudScale', sunGlow: 'uSunGlow', sunPow: 'uSunPow',
  stars: 'uStars', horizonBand: 'uHorizonBand',
};

/* 逐机位参数表（全部可在报告与 __yujian.shots 中复核）。
 * 坐标单位为场景米；相机/目标为世界坐标；fov 为垂直视场角（度）。 */
export const SHOTS = [
  {
    id: 'gate',
    index: 1,
    zone: 'gate',
    kicker: '机位 01 / 03 · 山门',
    title: '山门 · 云阶',
    sub: '石阶自云里下来，人自石阶上进去。',
    camera: { pos: [1.0, 4.6, 57.5], target: [-0.4, 7.5, 41.6], fov: 48 },
    portrait: { pos: [1.6, 5.0, 68.0], target: [-0.3, 7.7, 41.6], fov: 60 },
    lightFocus: [0, 7.0, 41.5],
    env: {
      exposure: 1.16,
      fogColor: '#c7d4cc', fogDensity: 0.0044, background: '#5f716c',
      sunColor: '#ffd2a0', sunIntensity: 2.75, sunOff: [52, 40, 36],
      hemiSky: '#d6e6e8', hemiGround: '#4a4334', hemiIntensity: 1.02,
      sky: {
        top: '#102a3b', mid: '#355c6c', horizon: '#f0cfa0', bottom: '#5f716c',
        sunDir: [0.56, 0.15, -0.62], sunColor: '#ffd49a', sunGlow: 1.15, sunPow: 10,
        cloudColor: '#a7c0c2', cloudDark: '#3f5a63', cloudWarm: '#ffd3a0',
        cloudAmt: 0.58, cloudScale: 1.25, stars: 0.12, horizonBand: 0.46,
      },
    },
    mist: [
      { count: 8, x: [-10, 10], y: [0.6, 3.4], z: [39, 54], size: [16, 30], color: '#e6d7b8', opacity: 0.1, seed: 31 },
    ],
    motes: [
      { count: 84, center: [0, 6, 42], area: { x: [-13, 13], y: [-5, 10], z: [-10, 10] }, color: 0xffd9a0, size: 0.2, opacity: 0.85, speed: 0.35, rise: 0.12, seed: 41 },
    ],
  },
  {
    id: 'sword',
    index: 2,
    zone: 'sword',
    kicker: '机位 02 / 03 · 剑冢',
    title: '剑冢 · 万剑',
    sub: '千百柄剑插在土里，都在等一个能拔它们的人。',
    camera: { pos: [6.5, 8.5, 30.0], target: [14, 23, -14], fov: 55 },
    portrait: { pos: [8.0, 10.5, 33.0], target: [14, 24, -14], fov: 60 },
    lightFocus: [14, 10, -14],
    env: {
      exposure: 1.06,
      fogColor: '#9db7bd', fogDensity: 0.0062, background: '#3e5158',
      sunColor: '#d6e8ef', sunIntensity: 2.0, sunOff: [40, 44, -30],
      hemiSky: '#c2dce6', hemiGround: '#2c3a40', hemiIntensity: 1.05,
      sky: {
        top: '#0b1e2e', mid: '#284658', horizon: '#d8b58a', bottom: '#3e5158',
        sunDir: [0.42, 0.20, -0.68], sunColor: '#ffd2a0', sunGlow: 0.78, sunPow: 11,
        cloudColor: '#7f99a2', cloudDark: '#2a3f4a', cloudWarm: '#e6c39a',
        cloudAmt: 0.62, cloudScale: 1.3, stars: 0.3, horizonBand: 0.4,
      },
    },
    mist: [
      { count: 10, x: [-12, 12], y: [0.6, 4.2], z: [-22, 2], size: [20, 34], color: '#bfd6dc', opacity: 0.11, seed: 57 },
    ],
    motes: [
      { count: 90, center: [14, 16, -14], area: { x: [-18, 18], y: [-12, 20], z: [-16, 14] }, color: 0xbfe6f2, size: 0.22, opacity: 0.8, speed: 0.45, rise: 0.2, seed: 67 },
      { count: 34, center: [14, 3, -13], area: { x: [-10, 10], y: [-1, 4], z: [-8, 8] }, color: 0xffc27a, size: 0.24, opacity: 0.8, speed: 0.4, rise: 0.18, seed: 71 },
    ],
  },
  {
    id: 'backhill',
    index: 3,
    zone: 'backhill',
    kicker: '机位 03 / 03 · 后山',
    title: '后山 · 三界门',
    sub: '三界门径并立在山坳里，风从三道门里各走各的。',
    camera: { pos: [2.5, 8.0, -20.5], target: [-0.3, 5.8, -45.0], fov: 52 },
    portrait: { pos: [2.2, 8.6, -15.5], target: [-0.2, 6.6, -45.0], fov: 77 },
    lightFocus: [0, 6, -42],
    env: {
      exposure: 1.08,
      fogColor: '#8ea9ac', fogDensity: 0.0072, background: '#22383d',
      sunColor: '#bcd6e0', sunIntensity: 1.8, sunOff: [-34, 34, 18],
      hemiSky: '#8fc0cc', hemiGround: '#24343a', hemiIntensity: 1.12,
      sky: {
        top: '#071824', mid: '#1d3d4a', horizon: '#c79b6c', bottom: '#22383d',
        sunDir: [-0.45, 0.16, -0.62], sunColor: '#ffd0a0', sunGlow: 0.9, sunPow: 10,
        cloudColor: '#6d8f98', cloudDark: '#1f333b', cloudWarm: '#e8b98a',
        cloudAmt: 0.55, cloudScale: 1.3, stars: 0.45, horizonBand: 0.34,
      },
    },
    mist: [
      { count: 10, x: [-18, 18], y: [-1.5, 4.0], z: [-66, -40], size: [22, 38], color: '#b8d8dc', opacity: 0.14, seed: 81 },
      { count: 6, x: [-12, 12], y: [2.0, 5.0], z: [-43, -30], size: [16, 28], color: '#cfe2de', opacity: 0.09, seed: 83 },
    ],
    motes: [
      { count: 52, center: [0, 5, -41], area: { x: [-14, 14], y: [-4, 7], z: [-8, 4] }, color: 0x9fe8dc, size: 0.2, opacity: 0.8, speed: 0.4, rise: 0.16, seed: 87 },
      { count: 42, center: [0, 12, -56], area: { x: [-10, 10], y: [-6, 12], z: [-10, 6] }, color: 0xffc98a, size: 0.22, opacity: 0.85, speed: 0.4, rise: 0.18, seed: 89 },
    ],
  },
];

export function getShot(id) {
  return SHOTS.find((s) => s.id === id) || null;
}

function snapshotBase({ world, renderer, scene }) {
  const skyU = world.ctx && world.ctx.sky ? world.ctx.sky.u : null;
  const sky = {};
  if (skyU) {
    for (const k of SKY_KEYS) {
      const u = skyU[SKY_UNIFORMS[k]];
      if (!u) continue;
      if (u.value && u.value.isColor) sky[k] = u.value.clone();
      else sky[k] = u.value;
    }
    sky.sunDir = skyU.uSunDir ? skyU.uSunDir.value.clone() : null;
  }
  return {
    exposure: renderer.toneMappingExposure,
    fogColor: scene.fog ? scene.fog.color.clone() : new THREE.Color('#000000'),
    fogDensity: scene.fog ? scene.fog.density : 0,
    background: scene.background && scene.background.isColor ? scene.background.clone() : new THREE.Color('#000000'),
    sunColor: world.env.sun.color.clone(),
    sunIntensity: world.env.sun.intensity,
    sunOff: world.env.sunOff.clone(),
    hemiSky: world.env.hemi.color.clone(),
    hemiGround: world.env.hemi.groundColor.clone(),
    hemiIntensity: world.env.hemi.intensity,
    sky,
  };
}

function restoreBase(base, { world, renderer, scene }) {
  renderer.toneMappingExposure = base.exposure;
  if (scene.fog) {
    scene.fog.color.copy(base.fogColor);
    scene.fog.density = base.fogDensity;
  }
  if (scene.background && scene.background.isColor) scene.background.copy(base.background);
  world.env.sun.color.copy(base.sunColor);
  world.env.sun.intensity = base.sunIntensity;
  world.env.sunOff.copy(base.sunOff);
  world.env.hemi.color.copy(base.hemiSky);
  world.env.hemi.groundColor.copy(base.hemiGround);
  world.env.hemi.intensity = base.hemiIntensity;
  const skyU = world.ctx && world.ctx.sky ? world.ctx.sky.u : null;
  if (skyU) {
    for (const k of SKY_KEYS) {
      const u = skyU[SKY_UNIFORMS[k]];
      if (!u || base.sky[k] === undefined) continue;
      if (u.value && u.value.isColor) u.value.copy(base.sky[k]);
      else u.value = base.sky[k];
    }
    if (skyU.uSunDir && base.sky.sunDir) skyU.uSunDir.value.copy(base.sky.sunDir);
  }
}

/* 预先建好三套机位粒子/雾层，切换时只切 visible，避免切机位时重新分配几何体。 */
function buildShotFx(world, scene) {
  const groups = {};
  for (const def of SHOTS) {
    const g = new THREE.Group();
    g.name = `yj-shot-fx-${def.id}`;
    g.visible = false;
    scene.add(g);
    for (const m of def.mist || []) FX.addMist(world.ctx, g, m);
    for (const m of def.motes || []) FX.addMotes(world.ctx, g, m);
    groups[def.id] = g;
  }
  return groups;
}

export function createShotDirector(ctx) {
  const { world, renderer, scene } = ctx;
  const base = snapshotBase(ctx);
  const groups = buildShotFx(world, scene);

  function apply(id) {
    const def = getShot(id);
    if (!def) return false;
    const e = def.env;
    renderer.toneMappingExposure = e.exposure;
    if (scene.fog) {
      scene.fog.color.set(e.fogColor);
      scene.fog.density = e.fogDensity;
    }
    if (scene.background && scene.background.isColor) scene.background.set(e.background);
    world.env.sun.color.set(e.sunColor);
    world.env.sun.intensity = e.sunIntensity;
    world.env.sunOff.set(e.sunOff[0], e.sunOff[1], e.sunOff[2]);
    world.env.hemi.color.set(e.hemiSky);
    world.env.hemi.groundColor.set(e.hemiGround);
    world.env.hemi.intensity = e.hemiIntensity;
    const skyU = world.ctx && world.ctx.sky ? world.ctx.sky.u : null;
    if (skyU) {
      for (const k of SKY_KEYS) {
        const u = skyU[SKY_UNIFORMS[k]];
        if (!u || e.sky[k] === undefined) continue;
        if (u.value && u.value.isColor) u.value.set(e.sky[k]);
        else u.value = e.sky[k];
      }
      if (skyU.uSunDir && e.sky.sunDir) skyU.uSunDir.value.set(e.sky.sunDir[0], e.sky.sunDir[1], e.sky.sunDir[2]).normalize();
    }
    for (const key of Object.keys(groups)) groups[key].visible = key === id;
    return true;
  }

  function restore() {
    restoreBase(base, ctx);
    for (const key of Object.keys(groups)) groups[key].visible = false;
  }

  function setFocus(def, dt) {
    if (!def || !world.env || !world.env.sun) return;
    const f = def.lightFocus || def.camera.target;
    world.env.sun.position.set(world.env.sunOff.x + f[0], world.env.sunOff.y + f[1] * 0.35, world.env.sunOff.z + f[2]);
    world.env.sun.target.position.set(f[0], f[1], f[2]);
    world.env.sun.target.updateMatrixWorld();
  }

  return { base, groups, apply, restore, setFocus };
}
