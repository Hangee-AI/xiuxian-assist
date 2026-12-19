// 《灵墟 · 后山秘境》五景：后山 · 山坳 / 心渊 · 守塔人 / 雾林 · 听雾 / 烬灯 · 长明 / 后山深处 · 石阵。
// 每个 build(ctx) 负责搭景、设雾、放光点，并给出 layout（机位、地面高度、边界、碰撞）。
import * as THREE from 'three';
import { getBase, makeRng, clamp } from './tex.js';
import {
  std, basic, put, group, boxGeo, cylGeo, planeGeo,
  matStone, matCliff, matWood, matRoof, matGold, matIron, matSteel, matBronze, matDark,
  addRoof, addStoneLamp, addLantern, addPlaque, addPine, addBroadTree, addRock, addStepFlight,
  addRailing, addSword, addChain, addGlowSprite,
} from './kit.js';
import { addSky, addMountainRing, addMist, addCloudSea, addSmoke, addMotes, addWater, addWaterfall, addLightPoint, addLightShaft, addBaguaArray, addPoint } from './fx.js';
import { addStele, addLingzhi } from './props.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const PI = Math.PI;

function pine(ctx, S, x, y, z, h, o = {}) {
  return addPine(ctx, S, { x, y, z, h, lean: o.lean || [0.14, 0], seed: o.seed || Math.round(x * 7 + z * 3 + h), shadow: o.shadow !== false && ctx.shadow, sparse: !!o.sparse });
}
function rock(ctx, S, x, y, z, sx, sy, sz, o = {}) {
  return addRock(ctx, S, { x, y, z, sx, sy, sz, seed: o.seed || Math.round(x * 11 + z * 5 + 3), ry: o.ry || 0, color: o.color || 0x7a8580, detail: o.detail || 2, shadow: !!o.shadow });
}
function lamp(ctx, S, x, y, z, o = {}) {
  return addStoneLamp(ctx, S, { x, y, z, ry: o.ry || 0, s: o.s || 1, glow: o.glow === undefined ? 1 : o.glow, stone: o.stone || 0x96a09a, color: o.color || 0xffc98a });
}
function glowAt(ctx, parent, x, y, z, color, size, opacity, o = {}) {
  return addGlowSprite(ctx, parent, { x, y, z, color, size, opacity, pulse: o.pulse === undefined ? 0.16 : o.pulse, phase: o.phase || 0, order: o.order });
}
// 世界坐标（父组带 ry / 缩放时用于放点光）
function worldOf(x, y, z, ry, s, lx, ly, lz) {
  const c = Math.cos(ry), sn = Math.sin(ry);
  return [x + (lx * c + lz * sn) * s, y + ly * s, z + (-lx * sn + lz * c) * s];
}

/* ------------------------------------------------------------------ *
 *  石门：双柱 + 门楣 + 匾 + 两片石门 + 门缝光 + 檐下灯 + 小瓦檐
 *  accent 决定门缝与灯的色：心渊青碧 / 剑狱冷钢 / 烬灯暖橙
 * ------------------------------------------------------------------ */
function waygate(ctx, S, o) {
  const {
    x = 0, y = 0, z = 0, ry = 0, s = 1, text = '', accent = 0xffc98a, accentCss = '#ffc98a',
    h = 4.15, pillarX = 1.55, stone = 0xaeb6ac, stoneD = 0x8b948d, wood = 0x3e2f24,
    light = 30, lightDist = 13, plaqueW = 1.82, phase = 0.4, roofW = 5.6, roofD = 2.35,
  } = o;
  const G = group(S, x, y, z, ry);
  G.scale.setScalar(s);
  const stoneM = matStone(ctx, stone, 'bm_gate_s_' + text);
  const stoneDM = matStone(ctx, stoneD, 'bm_gate_d_' + text);
  const woodM = matWood(ctx, wood, 'bm_gate_w_' + text);
  const gold = matGold(ctx);
  const glowM = std(ctx, 'bm_gate_glow_' + text, { color: accent, emissive: accent, emissiveIntensity: 2.4, roughness: 0.5, metalness: 0 });
  // 台基
  put(G, boxGeo(4.8, 0.26, 2.3), stoneDM, { y: 0.13, recv: true, cast: ctx.shadow });
  put(G, boxGeo(4.5, 0.2, 2.0), stoneM, { y: 0.34, recv: true });
  // 双柱
  for (const px of [-pillarX, pillarX]) {
    put(G, boxGeo(0.8, h, 0.8, [1, h / 1.7]), stoneM, { x: px, y: h / 2 + 0.3, cast: ctx.shadow, recv: true });
    put(G, boxGeo(1.14, 0.36, 1.14), stoneDM, { x: px, y: 0.36, cast: ctx.shadow, recv: true });
    put(G, boxGeo(0.96, 0.28, 0.96), stoneM, { x: px, y: 0.68, cast: ctx.shadow });
    put(G, boxGeo(1.04, 0.18, 1.04), woodM, { x: px, y: h + 0.38, cast: ctx.shadow });
    put(G, boxGeo(1.3, 0.14, 1.3), woodM, { x: px, y: h + 0.56, cast: ctx.shadow });
    // 柱侧挂灯
    addLantern(ctx, G, { x: px * 1.16, y: h - 0.62, z: 0.72, s: 0.68, hang: 0.66, color: accent, glow: 1 });
  }
  // 门楣两道 + 金线
  put(G, boxGeo(4.34, 0.46, 0.66), woodM, { y: h + 0.2, cast: ctx.shadow });
  put(G, boxGeo(4.82, 0.42, 0.72), woodM, { y: h + 0.68, cast: ctx.shadow });
  put(G, boxGeo(4.56, 0.07, 0.76), gold, { y: h + 0.44 });
  put(G, boxGeo(4.94, 0.07, 0.78), gold, { y: h + 0.92 });
  // 门扇两片 + 门框 + 门缝光
  for (const sx of [-1, 1]) {
    put(G, boxGeo(1.14, 3.34, 0.26), stoneM, { x: sx * 0.63, y: 2.0, z: 0.18, cast: ctx.shadow, recv: true });
    put(G, boxGeo(0.08, 2.9, 0.06), gold, { x: sx * 0.2, y: 2.0, z: 0.33 });
  }
  put(G, boxGeo(2.56, 0.62, 0.24), stoneDM, { y: 3.96, z: 0.18, cast: ctx.shadow });
  put(G, boxGeo(0.2, 3.16, 0.14), glowM, { y: 2.0, z: 0.34 });
  // 匾
  addPlaque(ctx, G, { text, x: 0, y: h + 0.67, z: 0.43, w: plaqueW, h: 0.68, sub: '' });
  // 瓦檐
  addRoof(ctx, G, { x: 0, y: h + 1.06, z: 0, w: roofW, d: roofD, h: 0.94, rw: roofW * 0.7, lift: 0.58, tileColor: '#3b464a', ridgeColor: '#1f2528', gold: true, finial: true, tileScale: 0.86, shadow: ctx.shadow });
  // 门缝光晕
  glowAt(ctx, G, 0, 2.1, 0.8, accent, 3.4, 0.34, { pulse: 0.16, phase });
  glowAt(ctx, G, 0, 2.0, 0.86, accent, 1.6, 0.5, { pulse: 0.1, phase: phase + 0.7 });
  // 点光
  const [lx, ly, lz] = worldOf(x, y, z, ry, s, 0, 2.3, 2.0);
  addPoint(ctx, S, { x: lx, y: ly, z: lz, color: accent, intensity: light, distance: lightDist, flicker: 0.1, phase });
  return G;
}

/* =========================================================================
 * 壹 · 后山 · 山坳（hub）
 * 下层石台 → 十级石阶 → 山坳空地；三界门径三道石门并立：左「心渊」青碧、中「剑狱」冷钢、
 * 右「烬灯」暖橙。古松斜出、石灯夹道，栏外是云海与层叠远山，晨光自右前照来。
 * ========================================================================= */
export function buildBack(ctx) {
  const S = ctx.scene;
  const b = getBase();
  // B6：雨后石面略降粗糙度，让门灯与天光在石阶/山坳上留下湿光
  const slab = std(ctx, 'bk_slab', { map: b.slab, color: 0xa7b0aa, roughness: 0.74, metalness: 0.07 });
  const slabD = std(ctx, 'bk_slab2', { map: b.slab, color: 0x828d88, roughness: 0.8, metalness: 0.05 });
  const cliff = matCliff(ctx, 0x75837f, 'bk_cliff');
  const stone = matStone(ctx, 0x9fa9a2, 'bk_stone');
  const stoneD = matStone(ctx, 0x8a948e, 'bk_stone_d');
  const gold = matGold(ctx);
  S.fog = new THREE.FogExp2(new THREE.Color('#a9c4cb'), 0.0102);

  addSky(ctx, {
    top: '#1d3a52', mid: '#4f7c8b', horizon: '#f4d2a6', bottom: '#8ea6aa',
    sunDir: [0.55, 0.115, -0.72], sunColor: '#ffd4a2', sunGlow: 1.05, sunPow: 1050,
    cloudColor: '#f2efe2', cloudDark: '#5c7884', cloudWarm: '#ffd6ac', cloudAmt: 0.56, cloudScale: 1.05,
    stars: 0.2, horizonBand: 0.9,
  });
  addMountainRing(ctx, { radius: 238, height: 112, y: -46, seed: 21, peaks: 5, colorTop: '#b8cccf', colorBot: '#88a2aa', trees: false, opacity: 0.9, renderOrder: -20 });
  addMountainRing(ctx, { radius: 170, height: 100, y: -34, seed: 13, peaks: 6, colorTop: '#88a5ad', colorBot: '#5b7d89', trees: true, treeColor: '#43636e', opacity: 0.96, renderOrder: -18 });
  addMountainRing(ctx, { radius: 112, height: 66, y: -20, seed: 5, peaks: 5, colorTop: '#5d7f89', colorBot: '#3d5d69', trees: true, treeColor: '#2c4b56', opacity: 1, renderOrder: -16 });
  // 云海（山坳之外，门后与两侧）
  addCloudSea(ctx, S, {
    y: -4.4, spread: 6, rMin: 15, rMax: 80, count: 32, size: [15, 36], color: '#eff1e7', opacity: 0.6, seed: 9,
    plane: { y: -5.9, size: 420, opacity: 0.64, color: '#e8ede2' }, order: -4, drift: 3.4,
  });
  addMist(ctx, S, { count: 12, x: [-20, 20], y: [-1.6, 2.2], z: [-17, -9], size: [10, 22], color: '#eef0e7', opacity: 0.18, seed: 12, drift: [1.6, 0.5], order: 21 });
  addMist(ctx, S, { count: 6, x: [-7, 7], y: [0.4, 2.0], z: [8, 15], size: [7, 13], color: '#eef0e8', opacity: 0.14, seed: 15, drift: [1.2, 0.4], order: 22 });
  // B6：阶前贴地薄雾，压住石阶与灯脚的硬边
  addMist(ctx, S, { count: 9, x: [-8, 8], y: [-1.55, -0.7], z: [9.5, 15.2], size: [6, 12], color: '#e6ece4', opacity: 0.15, seed: 17, drift: [1.0, 0.3], order: 22 });

  // 近处崖峰
  rock(ctx, S, -15.6, 5.2, -15.5, 8.8, 14.5, 8.6, { color: 0x83999a, detail: 3 });
  rock(ctx, S, -13.8, 2.6, -5.2, 6.4, 8.2, 7.4, { color: 0x869c9c, detail: 3 });
  rock(ctx, S, 16.2, 5.4, -15.0, 9.2, 15.0, 8.6, { color: 0x82999b, detail: 3 });
  rock(ctx, S, 14.0, 2.8, -4.8, 6.6, 8.4, 7.2, { color: 0x869c9b, detail: 3 });
  rock(ctx, S, 0.6, 5.4, -35, 13, 12, 9, { color: 0x92a6a6, detail: 2 });
  // 门后低矮山肩（留出云海与远山）
  rock(ctx, S, -10.8, 1.4, -12.6, 6.2, 6.4, 5.6, { color: 0x7e9392, detail: 2 });
  rock(ctx, S, 11.2, 1.2, -12.8, 6.6, 6.2, 5.6, { color: 0x7e9392, detail: 2 });
  rock(ctx, S, -3.4, 0.3, -13.4, 4.6, 2.8, 3.8, { color: 0x788d8c, detail: 2 });
  rock(ctx, S, 3.8, 0.2, -13.6, 4.2, 2.6, 3.8, { color: 0x788d8c, detail: 2 });

  // 下层石台（y=-1.8）、石阶（z 13.2→9.2，十级）、上层山坳（y=0）
  put(S, boxGeo(12.4, 0.9, 5.6, [5.5, 2.4]), slab, { y: -2.25, z: 15.8, recv: true });
  put(S, boxGeo(13.6, 4.6, 6.4, [4, 2]), cliff, { y: -4.6, z: 15.8 });
  put(S, boxGeo(18.8, 1.2, 19.8, [8, 8]), slab, { y: -0.6, z: -0.4, recv: true, cast: ctx.shadow });
  put(S, boxGeo(19.8, 8.8, 20.8, [4, 2.6]), cliff, { y: -5.0, z: -0.4 });
  put(S, boxGeo(19.2, 0.34, 0.6, [7, 0.4]), slabD, { y: 0.04, z: 9.1, recv: true, cast: ctx.shadow });
  addStepFlight(ctx, S, { x: 0, y: -1.8, z: 13.2, w: 5.4, n: 10, rise: 0.18, run: 0.4, mat: slab });

  const gy = (z) => {
    if (z >= 13.2) return -1.8;
    if (z <= 9.2) return 0;
    return Math.min(0, -1.8 + (Math.floor((13.2 - z) / 0.4) + 1) * 0.18);
  };
  // 石阶望柱（两侧各五）
  for (const sx of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const z = 12.95 - i * 0.92;
      const y0 = gy(z);
      put(S, boxGeo(0.34, 0.98, 0.34), stone, { x: sx * 2.92, y: y0 + 0.5, z, cast: ctx.shadow, recv: true });
      put(S, new THREE.ConeGeometry(0.26, 0.22, 4), stoneD, { x: sx * 2.92, y: y0 + 1.12, z, ry: PI / 4 });
      put(S, new THREE.SphereGeometry(0.085, 8, 6), gold, { x: sx * 2.92, y: y0 + 1.27, z });
    }
  }
  // 山坳边石栏（前缘左右及两侧）
  addRailing(ctx, S, { x0: -8.5, z0: 9.0, x1: -3.1, z1: 9.0, y: 0, h: 0.95, mat: stone, postEvery: 1.7 });
  addRailing(ctx, S, { x0: 3.1, z0: 9.0, x1: 8.5, z1: 9.0, y: 0, h: 0.95, mat: stone, postEvery: 1.7 });
  addRailing(ctx, S, { x0: -8.55, z0: 8.8, x1: -8.55, z1: -0.8, y: 0, h: 0.95, mat: stone, postEvery: 1.8 });
  addRailing(ctx, S, { x0: 8.55, z0: 8.8, x1: 8.55, z1: -0.8, y: 0, h: 0.95, mat: stone, postEvery: 1.8 });

  // 三界门径：左心渊 / 中剑狱 / 右烬灯
  waygate(ctx, S, { x: -6.2, y: 0, z: -6.2, ry: 0.44, s: 0.9, text: '心渊', accent: 0x8fd8d2, h: 4.05, light: 31, lightDist: 13, phase: 1.4, roofW: 5.3 });
  waygate(ctx, S, { x: 0, y: 0, z: -7.3, ry: 0, s: 1.02, text: '剑狱', accent: 0xcfdcf4, h: 4.2, light: 45, lightDist: 16, phase: 2.6, roofW: 5.9, roofD: 2.5 });
  waygate(ctx, S, { x: 6.2, y: 0, z: -6.2, ry: -0.44, s: 0.9, text: '烬灯', accent: 0xffb266, h: 4.05, light: 35, lightDist: 14, phase: 0.7, roofW: 5.3 });
  // 中门额外一道冷光晕，衬出「剑狱」的压场
  glowAt(ctx, S, 0, 2.6, -4.6, 0xcfe0ff, 6.2, 0.18, { pulse: 0.12, phase: 2.2 });

  // 宫灯（阶前与山坳）
  lamp(ctx, S, -3.4, -1.8, 14.6, { s: 1.02, ry: 0.2 });
  lamp(ctx, S, 3.4, -1.8, 14.6, { s: 1.02, ry: -0.2 });
  lamp(ctx, S, -4.4, 0, 7.9, { s: 1.0, ry: 0.2 });
  lamp(ctx, S, 4.4, 0, 7.9, { s: 1.0, ry: -0.2 });
  for (const [lx, lz, li, ph] of [[-3.4, 15.1, 15, 0.2], [3.4, 15.1, 15, 1.3], [-4.4, 8.4, 14, 2.1], [4.4, 8.4, 14, 3.0]]) {
    addPoint(ctx, S, { x: lx, y: 1.3, z: lz, color: 0xffc27a, intensity: li, distance: 11, flicker: 0.12, phase: ph });
  }

  // 古松与松林
  const pines = [
    [-8.3, -1.8, 0, 11.8, [0.26, 0.02], 0.72], [8.7, 0, -1.0, 10.8, [-0.2, 0], 0.58], [-8.7, 0, 4.8, 9.8, [0.2, 0], 0.56], [8.5, 0, 5.0, 9.4, [-0.18, 0], 0.56],
    [-8.8, -1.8, 12.8, 12.4, [0.2, 0], 0.68], [8.6, -1.8, 13.2, 11.8, [-0.18, 0], 0.62], [-10.6, -1.8, 16.6, 12.8, [0.16, 0], 0], [10.4, -1.8, 17.2, 12.6, [-0.16, 0], 0],
    [-11.0, 0, -9.4, 11.2, [0.2, 0], 0], [11.4, 0, -9.0, 10.8, [-0.2, 0], 0],
  ];
  for (let i = 0; i < pines.length; i++) {
    const [px, py, pz, ph, lean, pr] = pines[i];
    pine(ctx, S, px, py, pz, ph, { lean, seed: 110 + i, shadow: i < 6 });
    void pr;
  }
  // 山坳散石
  for (const [rx, ry, rz, sx, sy, sz, sd] of [[-7.9, 0.2, 10.6, 2.0, 1.6, 2.2, 21], [7.9, 0.2, 10.8, 2.1, 1.7, 2.2, 22], [-9.4, 0.2, 2.2, 1.7, 1.3, 1.8, 23], [9.6, 0.2, 0.2, 1.8, 1.4, 1.9, 24], [-6.4, 0.1, -1.8, 1.3, 0.9, 1.4, 25], [6.6, 0.1, -2.6, 1.4, 1.0, 1.4, 26], [-2.9, 0.15, -8.4, 1.8, 1.2, 1.6, 27], [2.9, 0.15, -8.6, 1.9, 1.3, 1.6, 28]]) {
    rock(ctx, S, rx, ry, rz, sx, sy, sz, { color: 0x6e7c79, seed: sd, shadow: sd < 23 });
  }

  // B6：三界门径光柱 + 晨光斜束
  addLightShaft(ctx, S, { x: -6.2, y: 0.1, z: -5.7, height: 7.4, rTop: 0.5, rBottom: 1.5, color: '#8fd8d2', opacity: 0.11, seed: 1.1, order: 4 });
  addLightShaft(ctx, S, { x: 0.0, y: 0.1, z: -6.7, height: 8.0, rTop: 0.55, rBottom: 1.7, color: '#cfdcf4', opacity: 0.115, seed: 2.3, order: 4 });
  addLightShaft(ctx, S, { x: 6.2, y: 0.1, z: -5.7, height: 7.4, rTop: 0.5, rBottom: 1.5, color: '#ffb266', opacity: 0.11, seed: 3.7, order: 4 });
  // 光点
  const L = ctx.labels;
  addLightPoint(ctx, S, { id: 'sj_back_1', label: L['sj_back_1'], x: 0, y: 1.62, z: -4.3, phase: 0.3, color: '#d8e4ff' });
  addLightPoint(ctx, S, { id: 'sj_back_2', label: L['sj_back_2'], x: -7.4, y: 1.34, z: -0.4, phase: 1.6, color: '#ffe0b4' });
  addLightPoint(ctx, S, { id: 'sj_back_3', label: L['sj_back_3'], x: 1.65, y: gy(11.0) + 1.32, z: 11.0, phase: 2.7, color: '#ffe6c0' });
  addLightPoint(ctx, S, { id: 'sj_back_4', label: L['sj_back_4'], x: 6.5, y: 1.34, z: 2.7, phase: 3.8, color: '#e6f0d8' });
  // 尘光
  addMotes(ctx, S, { count: 34, area: { x: [-9, 9], y: [0.5, 5.0], z: [-8, 9] }, color: 0xfff0cc, size: 0.07, opacity: 0.7, speed: 0.26, rise: 0.18, seed: 31, twinkle: 0.8, order: 21 });

  foregroundMask(ctx, S, { x: 0.6, y: 0, zNear: 9.4, zFar: 12.2, xNear: 3.2, xFar: 5.2, seed: 11, color: 0x7f956a, count: 36, opacity: 0.18 });
  ctx.layout = {
    spawn: [0.6, 16.0],
    look: [0.0, 2.5, -7.0],
    eye: 1.68,
    groundY: (x, z) => gy(z),
    clamp: (x, z, ox, oz) => {
      z = clamp(z, -5.0, 17.5);
      x = clamp(x, -8.4, 8.4);
      const inStairZ = z > 9.05 && z < 13.25;
      if (inStairZ) {
        const lane = Math.abs(x) <= 2.6 && Math.abs(ox) <= 2.6;
        if (lane) x = clamp(x, -2.5, 2.5);
        else { z = oz <= 9.05 ? 9.0 : 13.3; x = clamp(ox, -8.4, 8.4); }
      } else if (z >= 13.25) {
        x = clamp(x, -5.6, 5.6);
      }
      return [x, z];
    },
    colliders: [
      { x: 0, z: -7.3, r: 2.5 }, { x: -6.2, z: -6.2, r: 2.25 }, { x: 6.2, z: -6.2, r: 2.25 },
      { x: -8.3, z: 0.0, r: 0.68 }, { x: 8.7, z: -1.0, r: 0.58 }, { x: -8.7, z: 4.8, r: 0.56 }, { x: 8.5, z: 5.0, r: 0.56 },
      { x: -3.4, z: 14.6, r: 0.44 }, { x: 3.4, z: 14.6, r: 0.44 }, { x: -4.4, z: 7.9, r: 0.44 }, { x: 4.4, z: 7.9, r: 0.44 },
      { x: -7.9, z: 10.6, r: 0.95 }, { x: 7.9, z: 10.8, r: 0.95 }, { x: -6.4, z: -1.8, r: 0.7 }, { x: 6.6, z: -2.6, r: 0.75 },
    ],
  };
}

/* =========================================================================
 * 贰 · 心渊 · 守塔人
 * 岸台与栈桥伸入黑潭；潭心小岛上一座石塔，塔顶一点长明暖灯；四根铁索自岸柱垂入渊中；
 * 旧石灯、挂着旧灯笼的木柱、雾锁水面，月色自塔后照来。
 * ========================================================================= */
export function buildAbyss(ctx) {
  const S = ctx.scene;
  const b = getBase();
  const slab = std(ctx, 'ab_slab', { map: b.slab, color: 0x77837f, roughness: 0.9, metalness: 0.04 });
  const slabD = std(ctx, 'ab_slab2', { map: b.slab, color: 0x5a6663, roughness: 0.92, metalness: 0.03 });
  const stone = matStone(ctx, 0x8f9993, 'ab_stone');
  const stoneD = matStone(ctx, 0x6f7a76, 'ab_stone_d');
  const cliff = matCliff(ctx, 0x4e5c5a, 'ab_cliff');
  const iron = matIron(ctx);
  const gold = matGold(ctx);
  const wood = matWood(ctx, 0x40332a, 'ab_wood');
  S.fog = new THREE.FogExp2(new THREE.Color('#8ba6a4'), 0.0132);

  addSky(ctx, {
    top: '#11283a', mid: '#3a5e6b', horizon: '#dfe2cc', bottom: '#54696a',
    sunDir: [-0.22, 0.17, -0.95], sunColor: '#eaf0dc', sunGlow: 0.95, sunPow: 700,
    cloudColor: '#cbd6d0', cloudDark: '#394a54', cloudWarm: '#e8dab8', cloudAmt: 0.44, cloudScale: 1.0,
    stars: 0.58, horizonBand: 0.86,
  });
  addMountainRing(ctx, { radius: 230, height: 108, y: -42, seed: 31, peaks: 5, colorTop: '#9aaeb2', colorBot: '#6e858c', trees: false, opacity: 0.85, renderOrder: -20 });
  addMountainRing(ctx, { radius: 162, height: 96, y: -30, seed: 17, peaks: 6, colorTop: '#6f878e', colorBot: '#465e68', trees: true, treeColor: '#334b55', opacity: 0.95, renderOrder: -18 });
  addMountainRing(ctx, { radius: 104, height: 62, y: -17, seed: 7, peaks: 5, colorTop: '#4a656e', colorBot: '#314954', trees: true, treeColor: '#223a43', opacity: 1, renderOrder: -16 });

  // 崖壁
  rock(ctx, S, -15.5, 5.2, -9.5, 8.6, 13.5, 8.4, { color: 0x4f605e, detail: 3 });
  rock(ctx, S, 15.8, 4.8, -10.0, 8.8, 12.8, 8.4, { color: 0x4f605e, detail: 3 });
  rock(ctx, S, -14.4, 3.0, 1.6, 6.8, 8.2, 7.2, { color: 0x516260, detail: 3 });
  rock(ctx, S, 14.6, 2.8, 1.8, 6.8, 7.8, 7.0, { color: 0x516260, detail: 3 });
  rock(ctx, S, -13.8, 2.4, 10.8, 6.6, 6.8, 6.8, { color: 0x4c5c5a, detail: 2 });
  rock(ctx, S, 14.2, 2.2, 11.2, 6.8, 6.4, 6.8, { color: 0x4c5c5a, detail: 2 });
  rock(ctx, S, -3.6, 4.6, -16.0, 8.6, 10.4, 6.6, { color: 0x46565a, detail: 3 });
  rock(ctx, S, 4.8, 4.2, -16.4, 8.2, 9.8, 6.4, { color: 0x46565a, detail: 3 });

  // 岸台（y=0，z 6.1..14.7）
  put(S, boxGeo(15.0, 0.9, 8.6, [6, 3]), slab, { y: -0.45, z: 10.4, recv: true, cast: ctx.shadow });
  put(S, boxGeo(15.8, 4.6, 9.2, [4, 2]), cliff, { y: -3.1, z: 10.4 });
  put(S, boxGeo(6.0, 0.5, 0.7, [3, 0.4]), slabD, { y: 0.02, z: 6.45, recv: true });
  // 栈桥（z 4.45..7.35）
  put(S, boxGeo(1.56, 0.46, 3.0, [2, 2]), slab, { y: -0.22, z: 5.9, recv: true, cast: ctx.shadow });
  for (const [px, pz] of [[-0.68, 4.62], [0.68, 4.62], [-0.72, 7.1], [0.72, 7.1]]) {
    put(S, boxGeo(0.24, 0.72, 0.24), stone, { x: px, y: 0.3, z: pz, cast: ctx.shadow, recv: true });
    put(S, boxGeo(0.32, 0.12, 0.32), stoneD, { x: px, y: 0.7, z: pz, cast: ctx.shadow });
    put(S, new THREE.SphereGeometry(0.07, 8, 6), gold, { x: px, y: 0.8, z: pz });
  }

  // 潭水 + 塔与小岛
  put(S, boxGeo(30, 2.2, 22, [8, 6]), cliff, { y: -1.9, z: -2.2 });
  addWater(ctx, S, { x: 0, y: -0.42, z: -1.8, w: 27, d: 18.5, ry: 0, deep: '#04151c', shallow: '#18434a', sky: '#93b4af', opacity: 0.94, speed: 0.4, ripple: 1.05, warm: '#ffb870', warmAmt: 0.82 });
  // 小岛
  rock(ctx, S, 0, -1.25, -7.6, 6.6, 2.0, 6.0, { color: 0x3e4d4d, detail: 3 });
  rock(ctx, S, -2.6, -0.5, -5.9, 2.0, 1.1, 1.8, { color: 0x455554, detail: 2 });
  rock(ctx, S, 2.8, -0.5, -5.8, 1.9, 1.0, 1.7, { color: 0x455554, detail: 2 });
  // 塔影：水面一条暗色倒影（自塔基向岸）
  put(S, planeGeo(4.6, 10.5), basic(ctx, 'ab_refl', { map: b.glow, color: 0x041014, transparent: true, opacity: 0.62, depthWrite: false }), { x: 0, y: -0.4, z: -2.4, rx: -PI / 2, order: 1 });

  // 守塔塔（四层石塔 + 顶灯）
  const TW = group(S, 0, 0.6, -7.2);
  const towerGlow = std(ctx, 'ab_win', { color: 0xffc27a, emissive: 0xffb060, emissiveIntensity: 2.0, roughness: 0.5, metalness: 0 });
  const towerGlowC = std(ctx, 'ab_win_c', { color: 0xd8e6e0, emissive: 0xbfd8d4, emissiveIntensity: 1.4, roughness: 0.5, metalness: 0 });
  put(TW, boxGeo(4.8, 2.3, 4.8), stoneD, { y: -0.35, cast: ctx.shadow, recv: true });
  put(TW, boxGeo(4.0, 0.3, 4.0), stone, { y: 0.9, cast: ctx.shadow });
  // 一层
  put(TW, boxGeo(3.3, 4.0, 3.3, [2, 2]), stone, { y: 2.6, cast: ctx.shadow, recv: true });
  for (const [cx, cz] of [[-1.55, -1.55], [1.55, -1.55], [-1.55, 1.55], [1.55, 1.55]]) put(TW, boxGeo(0.36, 4.0, 0.36), stoneD, { x: cx, y: 2.6, cast: ctx.shadow });
  put(TW, boxGeo(2.2, 2.5, 0.34), stoneD, { y: 2.0, z: 1.68, cast: ctx.shadow });
  put(TW, boxGeo(1.05, 2.05, 0.16), dark(ctx, 'ab_door'), { y: 1.62, z: 1.88 });
  put(TW, boxGeo(0.34, 1.12, 0.1), towerGlow, { x: -0.86, y: 3.5, z: 1.68 });
  put(TW, boxGeo(0.34, 1.12, 0.1), towerGlow, { x: 0.86, y: 3.5, z: 1.68 });
  put(TW, boxGeo(0.1, 1.0, 0.32), towerGlow, { x: 1.68, y: 3.4, z: 0 });
  put(TW, boxGeo(0.1, 1.0, 0.32), towerGlow, { x: -1.68, y: 3.4, z: 0 });
  addRoof(ctx, TW, { x: 0, y: 4.74, z: 0, w: 4.9, d: 4.9, h: 0.82, rw: 3.5, lift: 0.52, tileColor: '#35424a', ridgeColor: '#1b2328', gold: true, tileScale: 0.9, shadow: ctx.shadow });
  // 二层
  put(TW, boxGeo(2.55, 3.0, 2.55, [2, 2]), stone, { y: 6.05, cast: ctx.shadow, recv: true });
  for (const [cx, cz] of [[-1.2, -1.2], [1.2, -1.2], [-1.2, 1.2], [1.2, 1.2]]) put(TW, boxGeo(0.3, 3.0, 0.3), stoneD, { x: cx, y: 6.05, cast: ctx.shadow });
  for (const wx of [-0.56, 0.56]) put(TW, boxGeo(0.3, 0.86, 0.1), towerGlow, { x: wx, y: 6.3, z: 1.3 });
  put(TW, boxGeo(0.08, 0.76, 0.28), towerGlow, { x: 1.3, y: 6.3, z: 0 });
  addRoof(ctx, TW, { x: 0, y: 7.62, z: 0, w: 3.95, d: 3.95, h: 0.74, rw: 2.75, lift: 0.48, tileColor: '#35424a', ridgeColor: '#1b2328', gold: true, tileScale: 0.95, shadow: ctx.shadow });
  // 三层
  put(TW, boxGeo(1.8, 2.2, 1.8, [2, 2]), stone, { y: 8.65, cast: ctx.shadow, recv: true });
  for (const [cx, cz] of [[-0.82, -0.82], [0.82, -0.82], [-0.82, 0.82], [0.82, 0.82]]) put(TW, boxGeo(0.24, 2.2, 0.24), stoneD, { x: cx, y: 8.65, cast: ctx.shadow });
  for (const wx of [-0.38, 0.38]) put(TW, boxGeo(0.26, 0.78, 0.1), towerGlowC, { x: wx, y: 8.85, z: 0.92 });
  addRoof(ctx, TW, { x: 0, y: 9.82, z: 0, w: 3.05, d: 3.05, h: 0.72, rw: 2.1, lift: 0.5, tileColor: '#35424a', ridgeColor: '#1b2328', gold: true, finial: false, tileScale: 1.0, shadow: ctx.shadow });
  // 顶：灯亭 + 长明灯
  put(TW, cylGeo(0.3, 0.42, 0.9, 10), stone, { y: 10.62 });
  put(TW, cylGeo(0.5, 0.24, 0.42, 10), bronze(ctx), { y: 10.9 });
  put(TW, new THREE.SphereGeometry(0.3, 12, 10), towerGlow, { y: 11.32, s: [1, 1.24, 1] });
  put(TW, cylGeo(0.06, 0.1, 1.5, 8), gold, { y: 12.1 });
  put(TW, new THREE.SphereGeometry(0.15, 10, 8), gold, { y: 12.86 });
  glowAt(ctx, TW, 0, 11.4, 0.1, 0xffc27a, 7.0, 0.46, { pulse: 0.18, phase: 0.5 });
  glowAt(ctx, TW, 0, 11.4, 0.2, 0xffdca8, 2.6, 0.8, { pulse: 0.1, phase: 1.1 });
  addPoint(ctx, S, { x: 0, y: 11.9, z: -7.2, color: 0xffb466, intensity: 54, distance: 28, flicker: 0.15, phase: 0.6 });
  addPoint(ctx, S, { x: 0, y: 4.2, z: -4.3, color: 0xffbc74, intensity: 20, distance: 11, flicker: 0.14, phase: 2.0 });
  // 塔身冷补光（让石塔棱线可读）
  addPoint(ctx, S, { x: -4.6, y: 7.0, z: -0.8, color: 0xa8c8d4, intensity: 26, distance: 19, flicker: 0, phase: 0 });

  // 岸柱 + 铁索入渊
  for (const [px, pz, ph] of [[-6.6, 7.2, 2.5], [6.6, 7.2, 2.5], [-5.3, 1.0, 2.8], [5.3, 1.0, 2.8]]) {
    put(S, boxGeo(0.62, ph, 0.62, [1, ph / 2]), stone, { x: px, y: pz > 4 ? ph / 2 : ph / 2 - 0.6, z: pz, cast: ctx.shadow, recv: true });
    put(S, boxGeo(0.82, 0.22, 0.82), stoneD, { x: px, y: (pz > 4 ? ph / 2 : ph / 2 - 0.6) + ph / 2, z: pz, cast: ctx.shadow });
    put(S, new THREE.SphereGeometry(0.11, 8, 6), gold, { x: px, y: (pz > 4 ? ph / 2 : ph / 2 - 0.6) + ph / 2 + 0.14, z: pz });
  }
  const chain = (from, to, sag) => addChain(ctx, S, { from: V3(...from), to: V3(...to), sag, mat: iron, radius: 0.065, thickness: 0.024, spacing: 0.18 });
  chain([-6.6, 2.55, 7.2], [-5.3, 2.1, 1.0], 1.15);
  chain([6.6, 2.55, 7.2], [5.3, 2.1, 1.0], 1.15);
  chain([-5.3, 2.12, 1.0], [-1.75, 1.5, -5.5], 0.9);
  chain([5.3, 2.12, 1.0], [1.75, 1.5, -5.5], 0.9);
  // 垂入水中的两截
  chain([-5.3, 1.7, 1.0], [-4.1, -0.35, 1.9], 0.18);
  chain([5.3, 1.7, 1.0], [4.1, -0.35, 1.9], 0.18);

  // 旧石灯与旧灯笼
  lamp(ctx, S, -5.5, 0, 9.8, { s: 1.06, glow: 0.95, ry: 0.2 });
  lamp(ctx, S, 5.6, 0, 9.6, { s: 1.04, glow: 0.95, ry: -0.2 });
  lamp(ctx, S, -6.6, 0, 12.8, { s: 0.96, glow: 0.85, ry: 0.1 });
  // 挂旧灯的木柱（左）
  const LP = group(S, -4.5, 0, 11.4, 0.3);
  put(LP, boxGeo(0.16, 2.9, 0.16), wood, { y: 1.45, cast: ctx.shadow });
  put(LP, boxGeo(1.0, 0.13, 0.14), wood, { x: 0.42, y: 2.82, cast: ctx.shadow });
  put(LP, boxGeo(0.2, 0.5, 0.2), stoneD, { y: 0.2, cast: ctx.shadow });
  addLantern(ctx, LP, { x: 0.72, y: 2.3, z: 0.02, s: 0.86, hang: 0.52, color: 0xffb968, glow: 1 });
  addPoint(ctx, S, { x: -3.8, y: 2.4, z: 11.4, color: 0xffb162, intensity: 20, distance: 12, flicker: 0.16, phase: 0.4 });
  addPoint(ctx, S, { x: -5.1, y: 1.5, z: 9.2, color: 0xffc27a, intensity: 12, distance: 10, flicker: 0.12, phase: 2.4 });
  addPoint(ctx, S, { x: 5.2, y: 1.5, z: 9.0, color: 0xffc27a, intensity: 12, distance: 10, flicker: 0.12, phase: 1.4 });
  addPoint(ctx, S, { x: 0.5, y: 2.6, z: 11.6, color: 0xffd2a0, intensity: 20, distance: 13, flicker: 0.08, phase: 0.9 });
  addPoint(ctx, S, { x: 0.0, y: 2.8, z: 14.2, color: 0xffc98a, intensity: 12, distance: 9, flicker: 0.06, phase: 1.7 });

  // 岸树与前景松
  const trees = [
    [-8.4, 9.6, 'p', 9.6, 0, [0.26, 0]], [8.8, 10.2, 'p', 9.0, 0, [-0.24, 0]],
    [-9.0, 3.0, 'p', 10.6, 0, [0.2, 0]], [9.2, 3.4, 'p', 9.8, 0, [-0.2, 0]],
    [-9.8, -3.0, 'p', 11.0, 0, [0.18, 0]], [10.0, -3.2, 'p', 10.4, 0, [-0.18, 0]],
    [-8.6, 13.0, 'b', 10.6, 0.66, [0.12, 0]], [9.4, 13.4, 'b', 10.2, 0.62, [-0.1, 0]],
    [-7.8, 15.2, 'p', 11.8, 0, [0.16, 0]], [8.0, 15.4, 'p', 11.2, 0, [-0.16, 0]],
  ];
  for (let i = 0; i < trees.length; i++) {
    const [tx, tz, type, th, tr, lean] = trees[i];
    if (type === 'p') pine(ctx, S, tx, 0, tz, th, { lean, seed: 210 + i, shadow: i < 4 });
    else addBroadTree(ctx, S, { x: tx, y: 0, z: tz, h: th, r: tr, seed: 220 + i, canopyY: 0.62, canopyR: 1.3, leafSize: 4.4, shadow: i < 4, roots: true, color: 0x8fa88a });
  }
  // 岸石
  for (const [rx, rz, sx, sy, sz, sd] of [[-6.7, 8.3, 1.7, 1.2, 1.9, 41], [6.5, 8.1, 1.8, 1.3, 1.9, 42], [-6.8, 12.0, 1.5, 1.0, 1.6, 43], [6.8, 12.2, 1.6, 1.1, 1.6, 44], [-2.6, 13.6, 1.2, 0.7, 1.2, 45], [2.8, 13.8, 1.1, 0.6, 1.1, 46]]) {
    rock(ctx, S, rx, 0.12, rz, sx, sy, sz, { color: 0x566664, seed: sd, shadow: true });
  }
  // 潭中散石
  for (const [rx, rz, sx, sy, sz] of [[-4.4, -4.2, 1.8, 1.0, 1.6], [4.4, -4.4, 1.7, 0.9, 1.5], [-4.8, -0.8, 1.5, 0.8, 1.4], [4.9, -1.0, 1.6, 0.9, 1.4], [-3.9, 2.2, 1.4, 0.7, 1.3], [4.0, 2.4, 1.4, 0.7, 1.3], [-2.0, -9.8, 2.2, 1.5, 2.0], [2.4, -9.9, 2.1, 1.4, 1.9]]) {
    rock(ctx, S, rx, -0.42, rz, sx, sy, sz, { color: 0x3e4e4e, seed: Math.round(rx * 9 + rz * 3), detail: 2 });
  }
  // 雾与水汽
  addMist(ctx, S, { count: 14, x: [-10, 10], y: [0.1, 2.6], z: [-9, 5.6], size: [7, 15], color: '#c4d2ce', opacity: 0.2, seed: 47, drift: [1.1, 0.3], order: 22 });
  addMist(ctx, S, { count: 9, x: [-13, 13], y: [1.6, 5.0], z: [-15, -8], size: [13, 25], color: '#b6c8c4', opacity: 0.3, seed: 49, drift: [1.3, 0.4], order: 23 });
  // B6：贴水薄雾 + 塔顶光柱 / 月光斜束 / 灯影倒影带
  addMist(ctx, S, { count: 10, x: [-10, 10], y: [-0.35, 0.85], z: [-7, 5], size: [7, 14], color: '#d2dedb', opacity: 0.19, seed: 52, drift: [1.0, 0.25], order: 22 });
  addLightShaft(ctx, S, { x: 0, y: 11.4, z: -7.2, height: 15, rTop: 0.35, rBottom: 2.3, color: '#ffc27a', opacity: 0.125, seed: 7.1, order: 4 });
  addLightShaft(ctx, S, { x: -5.4, y: 1.0, z: -2.0, height: 17, rTop: 1.1, rBottom: 3.4, color: '#cfe0e6', opacity: 0.052, tilt: -0.2, tiltZ: 0.34, seed: 8.3, order: 3 });
  addLightShaft(ctx, S, { x: 4.8, y: 1.0, z: -4.0, height: 16, rTop: 1.0, rBottom: 3.0, color: '#d8e8e8', opacity: 0.042, tilt: 0.22, tiltZ: -0.3, seed: 9.5, order: 3 });
  {
    const b2 = getBase();
    const streak = (key, x, z, w, h, color, op) => {
      const m = basic(ctx, key, { map: b2.beam, color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
      const pl = put(S, planeGeo(w, h), m, { x, y: -0.405, z, rx: -PI / 2, order: 2 });
      ctx.anims.push((t) => { m.opacity = op * (0.82 + 0.18 * Math.sin(t * 0.9 + x)); });
      return pl;
    };
    streak('ab_streak_warm', 0, -1.6, 3.8, 11.5, 0xffb870, 0.78);
    streak('ab_streak_left', -4.4, 3.6, 1.8, 5.4, 0xffc27a, 0.5);
    streak('ab_streak_right', 4.5, 3.8, 1.8, 5.2, 0xffc27a, 0.48);
  }
  addMist(ctx, S, { count: 6, x: [-7, 7], y: [0.2, 1.6], z: [7, 13], size: [6, 12], color: '#d2dcd6', opacity: 0.13, seed: 51, drift: [1.0, 0.3], order: 22 });
  // 水萤 / 冷尘
  addMotes(ctx, S, { count: 28, area: { x: [-8, 8], y: [0.2, 2.6], z: [-6, 6] }, color: 0xbfe4dc, size: 0.1, opacity: 0.72, speed: 0.26, rise: 0.16, seed: 53, twinkle: 0.9, order: 21 });
  addMotes(ctx, S, { count: 18, area: { x: [-6, 6], y: [0.4, 3.0], z: [-4, 9] }, color: 0xffdca0, size: 0.08, opacity: 0.62, speed: 0.24, rise: 0.2, seed: 55, twinkle: 0.8, order: 21 });

  const L = ctx.labels;
  addLightPoint(ctx, S, { id: 'sj_abyss_1', label: L['sj_abyss_1'], x: 0.7, y: 1.34, z: 6.45, phase: 0.4, color: '#cfe8e2' });
  addLightPoint(ctx, S, { id: 'sj_abyss_2', label: L['sj_abyss_2'], x: 0, y: 1.4, z: 4.82, phase: 1.7, color: '#ffe0b2' });
  addLightPoint(ctx, S, { id: 'sj_abyss_3', label: L['sj_abyss_3'], x: 4.3, y: 1.34, z: 7.2, phase: 2.8, color: '#d2e4e6' });
  addLightPoint(ctx, S, { id: 'sj_abyss_4', label: L['sj_abyss_4'], x: -2.6, y: 1.34, z: 8.4, phase: 3.9, color: '#ffe2b6' });

  foregroundMask(ctx, S, { x: 0.5, y: 0, zNear: 8.4, zFar: 10.6, xNear: 2.8, xFar: 4.8, seed: 23, color: 0x6f8c74, count: 30, hMax: 0.92, opacity: 0.24 });
  ctx.layout = {
    spawn: [0.5, 12.9],
    look: [0.0, 2.7, -6.8],
    eye: 1.68,
    groundY: () => 0,
    clamp: (x, z, ox, oz) => {
      z = clamp(z, 4.65, 14.0);
      x = clamp(x, -7.0, 7.0);
      if (z < 6.95) {
        if (Math.abs(ox) > 0.72 || Math.abs(x) > 0.72) {
          if (oz >= 6.95) { z = 6.95; } else { x = clamp(x, -0.64, 0.64); }
        }
        if (z < 6.95) x = clamp(x, -0.64, 0.64);
      }
      return [x, z];
    },
    colliders: [
      { x: -5.5, z: 9.8, r: 0.44 }, { x: 5.6, z: 9.6, r: 0.44 }, { x: -6.6, z: 12.8, r: 0.42 },
      { x: -4.5, z: 11.4, r: 0.42 }, { x: -6.7, z: 8.3, r: 0.85 }, { x: 6.5, z: 8.1, r: 0.9 },
      { x: 8.8, z: 10.2, r: 0.55 }, { x: -8.4, z: 9.6, r: 0.6 },
    ],
  };
}
function dark(ctx, key) {
  return matDark(ctx, 0x0c0f10, key);
}
function bronze(ctx) {
  return matBronze(ctx);
}

/* =========================================================================
 * 叁 · 雾林 · 听雾
 * 湿雾压林，古道石板入林；老树盘根缠着半截石碑；枯骨倚树根、手边一只空葫芦；
 * 林深处萤火低飞引路；两盏石灯在雾里只透一团暖黄。
 * ========================================================================= */
export function buildGrove(ctx) {
  const S = ctx.scene;
  const b = getBase();
  const slab = std(ctx, 'gr_slab', { map: b.slab, color: 0x7b857e, roughness: 0.94, metalness: 0.02 });
  const stone = matStone(ctx, 0x8a938c, 'gr_stone');
  const bark = std(ctx, 'gr_bark', { map: b.bark, color: 0x4a4038, roughness: 0.96, metalness: 0.02 });
  const bone = std(ctx, 'gr_bone', { color: 0xd9d3bd, roughness: 0.86, metalness: 0.02 });
  S.fog = new THREE.FogExp2(new THREE.Color('#90a6a0'), 0.0215);

  addSky(ctx, {
    top: '#1c333c', mid: '#436062', horizon: '#cbc5a8', bottom: '#6d7d72',
    sunDir: [-0.3, 0.16, -0.93], sunColor: '#e8dfc2', sunGlow: 0.62, sunPow: 900,
    cloudColor: '#e2e2d2', cloudDark: '#4c5e60', cloudWarm: '#e6d2ac', cloudAmt: 0.6, cloudScale: 0.95,
    stars: 0.1, horizonBand: 0.7,
  });
  addMountainRing(ctx, { radius: 172, height: 82, y: -30, seed: 41, peaks: 5, colorTop: '#8fa49e', colorBot: '#6a807a', trees: true, treeColor: '#4c6762', opacity: 0.8, renderOrder: -18 });
  addMountainRing(ctx, { radius: 112, height: 56, y: -18, seed: 43, peaks: 5, colorTop: '#5f7a72', colorBot: '#3f5650', trees: true, treeColor: '#34504a', opacity: 0.92, renderOrder: -16 });

  // 林地
  put(S, boxGeo(52, 0.8, 52, [13, 13]), std(ctx, 'gr_ground', { map: b.grass, color: 0x3a4a3d, roughness: 1, metalness: 0 }), { y: -0.42, z: 0.4, recv: true });
  const rnd = makeRng(77);

  // 古道石板（spawn → 老树 → 林深处）
  const path = [[0.45, 11.8], [0.7, 10.9], [0.35, 10.0], [0.75, 9.1], [0.5, 8.2], [0.85, 7.3], [0.55, 6.4], [0.7, 5.6], [0.5, 4.8], [0.4, 4.0], [0.7, 3.2], [0.55, 2.4], [0.35, 1.6], [0.55, 0.8], [0.3, 0.0], [0.1, -0.8], [0.3, -1.6], [0.1, -2.4], [0.35, -3.2], [0.5, -4.0], [0.2, -4.8], [0.0, -5.6], [-0.2, -6.4], [-0.1, -7.2]];
  for (const [px, pz] of path) {
    const rr = 0.52 + rnd() * 0.3;
    put(S, new THREE.CylinderGeometry(rr, rr * 1.06, 0.1, 7), rnd() > 0.5 ? slab : stone, { x: px + (rnd() - 0.5) * 0.32, y: 0.04, z: pz, ry: rnd() * 3, s: [1, 1, 0.72 + rnd() * 0.35], recv: true });
  }

  // 老树（盘根）
  addBroadTree(ctx, S, { x: -4.4, y: 0, z: -1.0, h: 15.8, r: 1.02, seed: 41, canopyY: 0.52, canopyR: 1.75, leafSize: 5.4, shadow: ctx.shadow, roots: true, color: 0x9db686 });
  roots(ctx, S, bark, -4.4, -1.0, 1.0, 8, 311, 0.14);
  // 半截石碑被根缠住
  addStele(ctx, S, { x: -3.05, y: -0.42, z: 0.55, ry: 0.42, tilt: 0.22, h: 1.95, w: 1.0, names: ['沈无咎', '柳三更', '白露'], seed: 5 });
  put(S, new THREE.CylinderGeometry(0.11, 0.2, 2.2, 8), bark, { x: -2.75, y: 0.3, z: 0.95, rz: 1.42, ry: 0.45, rx: 0.1, cast: ctx.shadow });
  put(S, new THREE.CylinderGeometry(0.09, 0.16, 1.7, 8), bark, { x: -3.55, y: 0.24, z: 0.25, rz: 1.52, ry: -0.5, cast: ctx.shadow });
  glowAt(ctx, S, -3.0, 0.75, 0.9, 0xa8d8c0, 2.4, 0.16, { pulse: 0.1, phase: 0.6 });

  // 枯骨 · 旧客（倚在树根上）
  addBroadTree(ctx, S, { x: 4.5, y: 0, z: 1.3, h: 11.4, r: 0.68, seed: 47, canopyY: 0.62, canopyR: 1.35, leafSize: 4.5, shadow: ctx.shadow, roots: true, color: 0x9db686 });
  roots(ctx, S, bark, 4.5, 1.3, 0.68, 5, 317, 0.12);
  oldBones(ctx, S, 4.15, 2.06, 0.12, bone, bark);
  // 枯枝上挂一条旧布
  const cloth = std(ctx, 'gr_cloth', { color: 0x5a4038, roughness: 1, metalness: 0, side: THREE.DoubleSide });
  put(S, planeGeo(0.34, 0.9), cloth, { x: 3.78, y: 2.4, z: 1.02, ry: 0.3, rx: 0.08, cast: ctx.shadow });

  // 林深处的小石龛（萤火引路处，低矮）
  const SH = group(S, 1.9, 0, -6.4, 0.18);
  put(SH, boxGeo(1.9, 0.34, 1.2), stone, { y: 0.17, recv: true, cast: ctx.shadow });
  put(SH, boxGeo(1.1, 1.1, 0.8), stone, { y: 0.92, cast: ctx.shadow, recv: true });
  put(SH, boxGeo(0.54, 0.64, 0.12), dark(ctx, 'gr_shrine_dark'), { y: 0.95, z: 0.42 });
  put(SH, boxGeo(1.36, 0.16, 1.0), stone, { y: 1.54, cast: ctx.shadow });
  addRoof(ctx, SH, { x: 0, y: 1.62, z: 0, w: 1.9, d: 1.5, h: 0.5, rw: 1.2, lift: 0.3, tileColor: '#3d4a4a', ridgeColor: '#1e2626', gold: false, tileScale: 1.0, shadow: ctx.shadow });
  glowAt(ctx, SH, 0, 1.0, 0.5, 0xffd08a, 1.6, 0.3, { pulse: 0.14, phase: 0.8 });
  addPoint(ctx, S, { x: 1.9, y: 1.2, z: -5.8, color: 0xffc27a, intensity: 10, distance: 7, flicker: 0.12, phase: 0.8 });

  // 石灯
  lamp(ctx, S, -2.3, 0, 8.6, { s: 0.98, glow: 0.92, ry: 0.2 });
  lamp(ctx, S, 2.6, 0, 5.7, { s: 0.96, glow: 0.9, ry: -0.2 });
  lamp(ctx, S, -2.2, 0, -4.6, { s: 0.92, glow: 0.82, ry: 0.1 });
  addPoint(ctx, S, { x: -2.3, y: 1.9, z: 8.6, color: 0xffc27a, intensity: 17, distance: 12, flicker: 0.12, phase: 0.3 });
  addPoint(ctx, S, { x: 2.6, y: 1.9, z: 5.7, color: 0xffc27a, intensity: 15, distance: 11, flicker: 0.12, phase: 1.5 });
  addPoint(ctx, S, { x: -2.2, y: 1.8, z: -4.6, color: 0xffc27a, intensity: 11, distance: 10, flicker: 0.12, phase: 2.7 });
  addPoint(ctx, S, { x: 0.3, y: 2.6, z: 10.6, color: 0xffcf9a, intensity: 16, distance: 12, flicker: 0.08, phase: 0.9 });

  // 树林：古道两侧留空，老树与枯骨树留空
  const treeList = [
    [-3.8, 9.9, 'p', 14.6, 0], [3.7, 10.2, 'p', 15.0, 0], [-5.6, 7.7, 'b', 11.6, 0.62], [5.3, 7.9, 'p', 13.6, 0],
    [-6.0, 4.9, 'p', 13.4, 0], [5.7, 5.0, 'b', 10.8, 0.58], [-6.4, 2.0, 'b', 11.4, 0.6], [6.5, 3.0, 'p', 13.6, 0],
    [-6.6, -2.8, 'p', 13.2, 0], [6.9, -0.8, 'b', 11.0, 0.6], [-3.3, -4.8, 'b', 12.0, 0.62], [3.7, -3.8, 'p', 13.2, 0],
    [-6.9, -5.8, 'b', 11.2, 0.56], [6.5, -5.5, 'p', 13.4, 0], [-2.4, -8.3, 'p', 13.8, 0], [3.0, -8.7, 'b', 12.2, 0.62],
    [0.2, -10.6, 'p', 14.8, 0], [-5.8, -9.8, 'b', 11.2, 0.58], [5.9, -10.0, 'b', 11.4, 0.6], [-7.6, 11.6, 'b', 11.2, 0.58],
    [7.8, 11.2, 'b', 11.6, 0.6], [-8.2, 5.2, 'p', 13.8, 0], [8.4, 6.0, 'b', 11.4, 0.6], [-8.6, -1.8, 'b', 10.8, 0.56],
    [8.8, -7.4, 'p', 13.0, 0], [6.4, -2.6, 'b', 11.6, 0.6], [-7.2, 14.2, 'p', 15.2, 0], [7.4, 14.4, 'p', 14.8, 0],
  ];
  const colliders = [];
  for (let i = 0; i < treeList.length; i++) {
    const [tx, tz, type, th, tr] = treeList[i];
    if (type === 'p') {
      pine(ctx, S, tx, 0, tz, th, { lean: [(rnd() - 0.5) * 0.5, 0], seed: 330 + i, shadow: i < 8 || i === 14, sparse: false });
      colliders.push({ x: tx, z: tz, r: 0.5 });
    } else {
      addBroadTree(ctx, S, { x: tx, y: 0, z: tz, h: th, r: tr, seed: 350 + i, canopyY: 0.62, canopyR: 1.3, leafSize: 4.4, shadow: i < 8 || i === 14, roots: true, color: 0x9db686 });
      colliders.push({ x: tx, z: tz, r: 0.62 });
    }
  }
  colliders.push({ x: -4.4, z: -1.0, r: 1.5 }, { x: 4.5, z: 1.3, r: 0.9 }, { x: -3.05, z: 0.55, r: 0.5 }, { x: 1.9, z: -6.4, r: 0.95 });
  colliders.push({ x: -2.3, z: 8.6, r: 0.42 }, { x: 2.6, z: 5.7, r: 0.42 }, { x: -2.2, z: -4.6, r: 0.42 });

  // 倒木、树桩、石块
  put(S, new THREE.CylinderGeometry(0.3, 0.36, 4.6, 9), bark, { x: -5.4, y: 0.36, z: 9.6, rz: PI / 2, ry: 0.5, cast: ctx.shadow, recv: true });
  put(S, new THREE.CylinderGeometry(0.26, 0.32, 3.0, 9), bark, { x: 4.8, y: 0.3, z: -2.6, rz: PI / 2, ry: -0.8, cast: ctx.shadow });
  put(S, new THREE.CylinderGeometry(0.34, 0.46, 0.62, 10), bark, { x: -3.6, y: 0.31, z: 8.2, cast: ctx.shadow });
  put(S, new THREE.CylinderGeometry(0.3, 0.4, 0.5, 10), bark, { x: 5.2, y: 0.25, z: 7.8, cast: ctx.shadow });
  for (const [rx, rz, sx, sy, sz] of [[-7.4, 3.2, 1.9, 1.1, 1.9], [8.2, 0.4, 1.7, 1.0, 1.7], [-7.8, -4.8, 2.0, 1.3, 2.0], [7.6, 9.6, 1.9, 1.1, 1.8], [-6.2, 11.9, 2.2, 1.4, 2.0], [9.0, 5.8, 1.8, 1.2, 1.9], [3.7, 10.8, 1.2, 0.6, 1.1], [-3.2, 6.1, 1.0, 0.5, 0.9], [2.4, -6.6, 1.3, 0.8, 1.2], [-1.8, 3.4, 0.8, 0.4, 0.7], [6.8, -6.2, 1.5, 0.9, 1.5], [-6.6, 7.0, 1.3, 0.8, 1.3]]) {
    rock(ctx, S, rx, 0.2, rz, sx, sy, sz, { color: 0x4d5c58, seed: Math.round(rx * 5 + rz * 3), shadow: true });
  }
  // 林下蕨草
  const F = [];
  for (let i = 0; i < 96; i++) {
    const px = -11 + rnd() * 22, pz = -9.6 + rnd() * 22;
    if (Math.abs(px - 0.4) < 1.5) continue;
    if (Math.abs(px + 4.4) < 2.2 && Math.abs(pz + 1.0) < 2.2) continue;
    if (Math.abs(px - 4.3) < 1.8 && Math.abs(pz - 1.8) < 1.8) continue;
    const g = new THREE.PlaneGeometry(0.6 + rnd() * 0.8, 0.5 + rnd() * 0.7);
    g.translate(0, 0.3 + rnd() * 0.2, 0);
    xform(g, [px, 0, pz], [0.06, rnd() * 6.28, (rnd() - 0.5) * 0.3]);
    F.push(g);
  }
  put(S, merge(F), std(ctx, 'gr_fern', { map: b.leaf, color: 0x7e986e, alphaTest: 0.34, side: THREE.DoubleSide, roughness: 1, metalness: 0, emissive: 0x0a0f08, emissiveIntensity: 0.3 }), { cast: false });

  // 旧客手边的空葫芦与残布
  const gour = group(S, 4.95, 0, 2.42, 0.5);
  put(gour, new THREE.SphereGeometry(0.17, 12, 10), std(ctx, 'gr_gourd', { color: 0xb9905a, roughness: 0.8, metalness: 0.02 }), { y: 0.18 });
  put(gour, new THREE.SphereGeometry(0.105, 10, 8), std(ctx, 'gr_gourd', { color: 0xb9905a, roughness: 0.8, metalness: 0.02 }), { y: 0.4 });
  put(gour, new THREE.CylinderGeometry(0.035, 0.045, 0.1, 8), matDark(ctx, 0x3a2c22, 'gr_cap'), { y: 0.52 });
  put(gour, new THREE.CylinderGeometry(0.012, 0.012, 0.34, 5), std(ctx, 'gr_cord', { color: 0x6a4a34, roughness: 1 }), { y: 0.6, rz: 0.6, rx: 0.3 });
  put(S, planeGeo(0.5, 0.34), cloth, { x: 4.5, y: 0.12, z: 2.7, rx: -PI / 2, ry: 0.4 });

  // 萤火：林深处低飞成团 + 沿路零星
  addMotes(ctx, S, { count: 48, area: { x: [0.2, 3.8], y: [0.35, 2.5], z: [-5.4, -1.4] }, color: 0xffe08a, size: 0.15, opacity: 0.94, speed: 0.34, rise: 0.2, seed: 61, twinkle: 0.92, order: 21 });
  addMotes(ctx, S, { count: 26, area: { x: [-7.5, 8.0], y: [0.3, 3.2], z: [-7.5, 11.5] }, color: 0xd8eea0, size: 0.12, opacity: 0.72, speed: 0.32, rise: 0.24, seed: 63, twinkle: 0.9, order: 21 });
  addMotes(ctx, S, { count: 14, area: { x: [-4, 6], y: [0.3, 2.2], z: [-1.4, 3.4] }, color: 0xcfe8e0, size: 0.1, opacity: 0.62, speed: 0.3, rise: 0.28, seed: 65, twinkle: 0.85, order: 21 });
  // 雾带
  addMist(ctx, S, { count: 16, x: [-10, 10], y: [0.2, 2.9], z: [-7, 9], size: [8, 17], color: '#c9d3cd', opacity: 0.24, seed: 67, drift: [1.5, 0.5], order: 22 });
  addMist(ctx, S, { count: 10, x: [-12, 12], y: [1.2, 4.8], z: [-13, -5], size: [12, 24], color: '#bcc9c4', opacity: 0.3, seed: 69, drift: [1.4, 0.5], order: 23 });
  addMist(ctx, S, { count: 7, x: [-6, 8], y: [0.2, 1.8], z: [0.2, 5.0], size: [6, 11], color: '#d3dcd6', opacity: 0.19, seed: 71, drift: [1.2, 0.5], order: 22 });
  // B6：贴地雾带 + 树隙光柱 + 古道积水
  addMist(ctx, S, { count: 10, x: [-9, 9], y: [0.1, 0.95], z: [1.5, 11.5], size: [6, 13], color: '#d6dfd8', opacity: 0.2, seed: 73, drift: [1.1, 0.35], order: 22 });
  addLightShaft(ctx, S, { x: -4.4, y: 0.1, z: -1.8, height: 15, rTop: 1.0, rBottom: 3.0, color: '#e8f0d0', opacity: 0.07, tilt: 0.18, tiltZ: 0.3, seed: 11.2, order: 3 });
  addLightShaft(ctx, S, { x: 2.4, y: 0.1, z: -0.2, height: 14, rTop: 0.9, rBottom: 2.7, color: '#dcead8', opacity: 0.065, tilt: 0.16, tiltZ: -0.26, seed: 12.4, order: 3 });
  addLightShaft(ctx, S, { x: 1.9, y: 0.5, z: -6.1, height: 6.4, rTop: 0.35, rBottom: 1.35, color: '#ffd08a', opacity: 0.125, seed: 14.8, order: 4 });
  addWater(ctx, S, { x: 1.55, y: 0.005, z: 9.1, w: 1.8, d: 1.1, deep: '#26362f', shallow: '#557066', sky: '#c8d8cc', opacity: 0.58, speed: 0.2, ripple: 0.55, warm: '#ffc27a', warmAmt: 0.42 });
  addWater(ctx, S, { x: -0.75, y: 0.005, z: 6.3, w: 1.6, d: 1.0, deep: '#26362f', shallow: '#557066', sky: '#c8d8cc', opacity: 0.55, speed: 0.18, ripple: 0.5, warm: '#ffc27a', warmAmt: 0.38 });
  addWater(ctx, S, { x: 1.45, y: 0.005, z: 3.1, w: 1.5, d: 0.95, deep: '#26362f', shallow: '#557066', sky: '#c8d8cc', opacity: 0.52, speed: 0.18, ripple: 0.5, warm: '#ffc27a', warmAmt: 0.34 });

  const L = ctx.labels;
  addLightPoint(ctx, S, { id: 'sj_grove_1', label: L['sj_grove_1'], x: 0.7, y: 1.34, z: 4.7, phase: 0.4, color: '#d8e8e2' });
  addLightPoint(ctx, S, { id: 'sj_grove_2', label: L['sj_grove_2'], x: -2.7, y: 1.34, z: 1.5, phase: 1.6, color: '#cfe6d4' });
  addLightPoint(ctx, S, { id: 'sj_grove_3', label: L['sj_grove_3'], x: 3.5, y: 1.34, z: 2.3, phase: 2.7, color: '#e8dfc0' });
  addLightPoint(ctx, S, { id: 'sj_grove_4', label: L['sj_grove_4'], x: 1.35, y: 1.34, z: -2.9, phase: 3.8, color: '#ffe29a' });

  foregroundMask(ctx, S, { x: 0.5, y: 0, zNear: 8.4, zFar: 10.6, xNear: 2.0, xFar: 4.6, seed: 37, color: 0x7e986e, count: 38, opacity: 0.26 });
  ctx.layout = {
    spawn: [0.5, 11.6],
    look: [0.1, 2.35, -3.4],
    eye: 1.68,
    groundY: () => 0,
    clamp: (x, z) => [clamp(x, -7.6, 8.0), clamp(z, -8.2, 12.4)],
    colliders,
  };
}

/* =========================================================================
 * 肆 · 烬灯 · 长明
 * 石台之上九层灯台（石基、三重小檐、顶上一盏长明灯），灯芯不灭；
 * 左侧余烬未冷（灰堆、暗红、青烟）；右侧低处灯海铺向山脊；远处灯火与星。
 * ========================================================================= */
export function buildBurn(ctx) {
  const S = ctx.scene;
  const b = getBase();
  const slab = std(ctx, 'bn_slab', { map: b.slab, color: 0x8a8880, roughness: 0.9, metalness: 0.03 });
  const slabD = std(ctx, 'bn_slab2', { map: b.slab, color: 0x615e58, roughness: 0.93, metalness: 0.02 });
  const stone = matStone(ctx, 0x8f8d84, 'bn_stone');
  const stoneD = matStone(ctx, 0x6e6c65, 'bn_stone_d');
  const cliff = matCliff(ctx, 0x45423e, 'bn_cliff');
  const gold = matGold(ctx);
  const bronze = matBronze(ctx);
  const wood = matWood(ctx, 0x3c2e24, 'bn_wood');
  const ember = std(ctx, 'bn_ember', { color: 0xffa050, emissive: 0xff7a2a, emissiveIntensity: 2.6, roughness: 0.6, metalness: 0 });
  const flame = std(ctx, 'bn_flame', { color: 0xffe0a8, emissive: 0xffc070, emissiveIntensity: 3.2, roughness: 0.5, metalness: 0 });
  S.fog = new THREE.FogExp2(new THREE.Color('#93847a'), 0.0105);

  addSky(ctx, {
    top: '#0f1d32', mid: '#2e3e56', horizon: '#d89a66', bottom: '#4a4038',
    sunDir: [0.14, 0.06, -0.985], sunColor: '#ffb066', sunGlow: 0.95, sunPow: 520,
    cloudColor: '#d8c4a8', cloudDark: '#333a46', cloudWarm: '#ffb878', cloudAmt: 0.5, cloudScale: 1.0,
    stars: 0.62, horizonBand: 0.92,
  });
  addMountainRing(ctx, { radius: 232, height: 106, y: -42, seed: 51, peaks: 5, colorTop: '#40506a', colorBot: '#263246', trees: false, opacity: 0.9, renderOrder: -20 });
  addMountainRing(ctx, { radius: 164, height: 92, y: -30, seed: 53, peaks: 6, colorTop: '#33425a', colorBot: '#1f2a3a', trees: true, treeColor: '#1b2533', opacity: 0.96, renderOrder: -18 });
  addMountainRing(ctx, { radius: 108, height: 60, y: -18, seed: 57, peaks: 5, colorTop: '#26344a', colorBot: '#151e2c', trees: true, treeColor: '#101823', opacity: 1, renderOrder: -16 });
  // 远处低云
  addCloudSea(ctx, S, { y: -6.0, spread: 5, rMin: 24, rMax: 86, count: 20, size: [18, 40], color: '#b8a898', opacity: 0.34, seed: 59, plane: { y: -7.4, size: 420, opacity: 0.4, color: '#8a8480' }, order: -4, drift: 2.6 });

  // 崖壁
  rock(ctx, S, -15.2, 4.8, -11.5, 8.4, 12.6, 8.2, { color: 0x4c4a45, detail: 3 });
  rock(ctx, S, -14.2, 2.8, 0.8, 6.4, 7.6, 7.2, { color: 0x4e4c47, detail: 3 });
  rock(ctx, S, -13.6, 2.4, 11.4, 6.4, 6.6, 6.6, { color: 0x4a4843, detail: 2 });
  rock(ctx, S, 25.0, 2.0, -19.0, 11, 9, 8, { color: 0x3a3a40, detail: 2 });
  rock(ctx, S, 9.6, 5.0, -15.5, 8.6, 11.4, 7.0, { color: 0x484640, detail: 3 });
  rock(ctx, S, -8.6, 5.2, -14.6, 8.0, 11.6, 7.2, { color: 0x484640, detail: 3 });
  rock(ctx, S, 0.8, 5.8, -20.5, 12.0, 11.0, 7.4, { color: 0x43423f, detail: 2 });

  // 主石台（y=0，z -8.4..11.6，x ±10）
  put(S, boxGeo(20.0, 0.9, 20.0, [8, 8]), slab, { y: -0.45, z: 1.6, recv: true, cast: ctx.shadow });
  put(S, boxGeo(21.0, 8.4, 21.0, [4, 2.6]), cliff, { y: -4.8, z: 1.6 });
  put(S, boxGeo(20.4, 0.34, 0.6, [7, 0.4]), slabD, { y: 0.04, z: -8.2, recv: true });
  // 台边低栏（左、后），右边留给灯海
  addRailing(ctx, S, { x0: -9.4, z0: -8.0, x1: 8.6, z1: -8.0, y: 0, h: 0.92, mat: stone, postEvery: 1.8 });
  addRailing(ctx, S, { x0: -9.4, z0: -7.8, x1: -9.4, z1: 9.4, y: 0, h: 0.92, mat: stone, postEvery: 1.8 });
  // 右缘矮石坎，坎外是低下去的灯海
  put(S, boxGeo(0.56, 0.72, 17.6, [1, 6]), stoneD, { x: 8.9, y: 0.16, z: 0.9, recv: true, cast: ctx.shadow });
  put(S, boxGeo(22.0, 0.5, 26.0, [8, 8]), std(ctx, 'bn_field', { map: b.grass, color: 0x2b2e2c, roughness: 1, metalness: 0 }), { x: 19.6, y: -1.32, z: -0.4, recv: true });

  // 九层灯台（在 x=1.8, z=-6.0）
  const LT = group(S, 1.8, 0, -6.0);
  put(LT, boxGeo(5.2, 0.36, 5.2), stoneD, { y: 0.18, recv: true, cast: ctx.shadow });
  put(LT, boxGeo(4.6, 0.36, 4.6), stone, { y: 0.54, recv: true, cast: ctx.shadow });
  put(LT, boxGeo(3.9, 0.5, 3.9), stoneD, { y: 0.97, cast: ctx.shadow, recv: true });
  // 一层
  put(LT, boxGeo(3.2, 1.7, 3.2, [2, 1.4]), stone, { y: 2.1, cast: ctx.shadow, recv: true });
  for (const [cx, cz] of [[-1.52, -1.52], [1.52, -1.52], [-1.52, 1.52], [1.52, 1.52]]) put(LT, boxGeo(0.36, 1.7, 0.36), stoneD, { x: cx, y: 2.1, cast: ctx.shadow });
  put(LT, boxGeo(1.3, 1.2, 0.14), ember, { y: 2.06, z: 1.62 });
  addRoof(ctx, LT, { x: 0, y: 2.98, z: 0, w: 4.6, d: 4.6, h: 0.62, rw: 3.1, lift: 0.46, tileColor: '#3c4044', ridgeColor: '#1d2124', gold: true, tileScale: 0.92, shadow: ctx.shadow });
  // 二层
  put(LT, boxGeo(2.5, 1.6, 2.5, [2, 1.2]), stone, { y: 3.88, cast: ctx.shadow, recv: true });
  for (const [cx, cz] of [[-1.17, -1.17], [1.17, -1.17], [-1.17, 1.17], [1.17, 1.17]]) put(LT, boxGeo(0.3, 1.6, 0.3), stoneD, { x: cx, y: 3.88, cast: ctx.shadow });
  for (const wx of [-0.6, 0.6]) put(LT, boxGeo(0.42, 0.66, 0.12), ember, { x: wx, y: 3.92, z: 1.27 });
  addRoof(ctx, LT, { x: 0, y: 4.7, z: 0, w: 3.8, d: 3.8, h: 0.6, rw: 2.5, lift: 0.44, tileColor: '#3c4044', ridgeColor: '#1d2124', gold: true, tileScale: 0.96, shadow: ctx.shadow });
  // 三层
  put(LT, boxGeo(1.9, 1.5, 1.9, [2, 1.2]), stone, { y: 5.42, cast: ctx.shadow, recv: true });
  for (const [cx, cz] of [[-0.88, -0.88], [0.88, -0.88], [-0.88, 0.88], [0.88, 0.88]]) put(LT, boxGeo(0.26, 1.5, 0.26), stoneD, { x: cx, y: 5.42, cast: ctx.shadow });
  for (const wx of [-0.44, 0.44]) put(LT, boxGeo(0.34, 0.6, 0.12), ember, { x: wx, y: 5.46, z: 0.97 });
  addRoof(ctx, LT, { x: 0, y: 6.18, z: 0, w: 3.1, d: 3.1, h: 0.62, rw: 2.05, lift: 0.46, tileColor: '#3c4044', ridgeColor: '#1d2124', gold: true, finial: false, tileScale: 1.0, shadow: ctx.shadow });
  // 顶：大灯盏 + 长明火
  put(LT, cylGeo(0.98, 0.62, 0.62, 12), bronze, { y: 6.75 });
  put(LT, cylGeo(0.84, 0.9, 0.14, 12), stoneD, { y: 6.42 });
  put(LT, new THREE.SphereGeometry(0.3, 12, 10), flame, { y: 7.42, s: [1, 1.7, 1] });
  put(LT, new THREE.ConeGeometry(0.2, 0.7, 8), flame, { y: 7.48 });
  put(LT, cylGeo(0.05, 0.08, 0.9, 8), gold, { y: 8.42 });
  put(LT, new THREE.SphereGeometry(0.13, 10, 8), gold, { y: 8.94 });
  glowAt(ctx, LT, 0, 7.5, 0.1, 0xffc27a, 9.0, 0.5, { pulse: 0.18, phase: 0.4 });
  glowAt(ctx, LT, 0, 7.6, 0.2, 0xffe0b0, 3.4, 0.84, { pulse: 0.1, phase: 1.0 });
  addPoint(ctx, S, { x: 1.8, y: 8.4, z: -6.0, color: 0xffb060, intensity: 58, distance: 30, flicker: 0.17, phase: 0.5 });
  addPoint(ctx, S, { x: 1.8, y: 3.4, z: -3.2, color: 0xffb870, intensity: 28, distance: 13, flicker: 0.12, phase: 1.9 });

  // 灯芯 · 不灭：右侧一盏高脚灯烛
  const CD = group(S, 4.7, 0, 2.8, 0.2);
  put(CD, cylGeo(0.62, 0.72, 0.24, 10), stoneD, { y: 0.12, cast: ctx.shadow, recv: true });
  put(CD, cylGeo(0.42, 0.54, 0.5, 10), stone, { y: 0.48, cast: ctx.shadow, recv: true });
  put(CD, cylGeo(0.3, 0.34, 0.14, 10), bronze, { y: 0.8 });
  put(CD, cylGeo(0.17, 0.21, 1.0, 10), std(ctx, 'bn_candle', { color: 0xe6d6b4, roughness: 0.8, metalness: 0, emissive: 0x6a4a2a, emissiveIntensity: 0.5 }), { y: 1.36, cast: ctx.shadow });
  put(CD, new THREE.SphereGeometry(0.13, 10, 8), flame, { y: 1.98, s: [1, 1.7, 1] });
  put(CD, new THREE.ConeGeometry(0.08, 0.3, 8), flame, { y: 2.02 });
  glowAt(ctx, CD, 0, 2.02, 0, 0xffd08a, 2.7, 0.44, { pulse: 0.22, phase: 0.2 });
  glowAt(ctx, CD, 0, 2.02, 0, 0xfff0cc, 0.9, 0.76, { pulse: 0.12, phase: 0.8 });
  addPoint(ctx, S, { x: 4.7, y: 2.3, z: 3.0, color: 0xffc078, intensity: 13, distance: 9, flicker: 0.2, phase: 0.8 });

  // 余烬 · 未冷：左侧灰堆与火盆
  const EM = group(S, -4.7, 0, 2.6, 0.4);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * PI * 2 + 0.3;
    rock(ctx, EM, Math.cos(a) * 0.92, 0.16, Math.sin(a) * 0.92, 0.46, 0.34, 0.46, { color: 0x55524d, seed: 400 + i, detail: 2 });
  }
  put(EM, new THREE.SphereGeometry(1, 14, 8, 0, PI * 2, 0, PI / 2), std(ctx, 'bn_ash', { color: 0x514c46, roughness: 1, metalness: 0 }), { y: 0.14, s: [0.82, 0.36, 0.82] });
  put(EM, new THREE.SphereGeometry(0.28, 10, 8), ember, { y: 0.3, x: 0.1, z: 0.05, s: [1.4, 0.5, 1.2] });
  put(EM, new THREE.SphereGeometry(0.18, 10, 8), ember, { y: 0.32, x: -0.34, z: 0.26, s: [1.2, 0.5, 1.1] });
  put(EM, new THREE.SphereGeometry(0.15, 10, 8), ember, { y: 0.3, x: 0.38, z: -0.3, s: [1.2, 0.5, 1.2] });
  glowAt(ctx, EM, 0, 0.5, 0, 0xff8a3a, 2.8, 0.42, { pulse: 0.3, phase: 0.3 });
  glowAt(ctx, EM, 0, 0.42, 0.1, 0xffc070, 1.2, 0.64, { pulse: 0.22, phase: 1.1 });
  addPoint(ctx, S, { x: -4.7, y: 0.9, z: 2.6, color: 0xff8a40, intensity: 16, distance: 9, flicker: 0.26, phase: 0.4 });
  addSmoke(ctx, S, { x: -4.7, y: 0.7, z: 2.6, count: 9, rise: 3.4, spread: 0.32, drift: [0.9, 0.3], size: [0.5, 2.4], color: '#a89e92', opacity: 0.2, speed: 0.1, seed: 431, order: 12 });

  // 灯海 · 归人：右侧低地一片小灯，铺向山脊
  const fieldGlowA = 0xffb266, fieldGlowB = 0xffd08a;
  const rnd = makeRng(402);
  for (let i = 0; i < 30; i++) {
    const fx = 9.8 + rnd() * 14.5;
    const fz = -12.5 + rnd() * 23;
    const fy = -0.95 + rnd() * 0.22;
    if (i % 3 === 0) {
      put(S, boxGeo(0.2, 0.62, 0.2), stoneD, { x: fx, y: fy + 0.31, z: fz, cast: false });
      addLantern(ctx, S, { x: fx, y: fy + 0.86, z: fz, s: 0.38 + rnd() * 0.12, hang: 0.22, color: fieldGlowA, glow: 0.9, tassel: false });
    } else {
      put(S, boxGeo(0.24, 0.44, 0.24), stoneD, { x: fx, y: fy + 0.22, z: fz });
      put(S, new THREE.SphereGeometry(0.11 + rnd() * 0.05, 8, 6), flame, { x: fx, y: fy + 0.56, z: fz, s: [1, 1.25, 1] });
    }
    glowAt(ctx, S, fx, fy + 0.62, fz, i % 2 ? fieldGlowA : fieldGlowB, 1.1 + rnd() * 1.0, 0.5 + rnd() * 0.22, { pulse: 0.2, phase: rnd() * 6.28 });
  }
  // 灯海近处的一排（石台右缘之外，立高一点，起始机位右侧就能看见灯头越过台沿）
  for (const [fx, fz, fy] of [[10.15, -2.2, 0.62], [10.7, -4.8, 0.66], [10.45, -0.2, 0.72], [11.5, -6.6, 0.6], [11.6, -3.2, 0.68], [10.9, 2.0, 0.64], [12.4, -0.8, 0.62], [12.9, -5.0, 0.6], [10.4, 5.4, 0.62], [11.6, 2.2, 0.6], [12.6, 7.2, 0.58], [14.2, 3.8, 0.58]]) {
    put(S, boxGeo(0.24, 1.7, 0.24), stoneD, { x: fx, y: -0.38, z: fz });
    addLantern(ctx, S, { x: fx, y: fy, z: fz, s: 0.62, hang: 0.4, color: fieldGlowA, glow: 1 });
  }
  addPoint(ctx, S, { x: 11.4, y: 0.9, z: 0.4, color: 0xffb066, intensity: 14, distance: 10, flicker: 0.2, phase: 0.6 });
  addPoint(ctx, S, { x: 12.4, y: 0.4, z: 2.4, color: 0xffa860, intensity: 22, distance: 15, flicker: 0.18, phase: 1.2 });
  addPoint(ctx, S, { x: 16.0, y: 0.2, z: -4.4, color: 0xffa860, intensity: 16, distance: 17, flicker: 0.16, phase: 2.8 });

  // 石灯与挂灯
  lamp(ctx, S, -5.7, 0, 5.6, { s: 1.06, glow: 1, ry: 0.2 });
  lamp(ctx, S, 5.2, 0, 6.2, { s: 1.04, glow: 1, ry: -0.2 });
  lamp(ctx, S, -4.9, 0, 10.4, { s: 1.0, glow: 0.95, ry: 0.15 });
  lamp(ctx, S, 4.8, 0, 10.2, { s: 1.0, glow: 0.95, ry: -0.15 });
  addPoint(ctx, S, { x: -5.7, y: 1.9, z: 5.6, color: 0xffc27a, intensity: 14, distance: 11, flicker: 0.12, phase: 0.2 });
  addPoint(ctx, S, { x: 5.2, y: 1.9, z: 6.2, color: 0xffc27a, intensity: 13, distance: 11, flicker: 0.12, phase: 1.6 });
  addPoint(ctx, S, { x: -4.9, y: 1.8, z: 10.4, color: 0xffc27a, intensity: 11, distance: 10, flicker: 0.12, phase: 2.6 });
  addPoint(ctx, S, { x: 4.8, y: 1.8, z: 10.2, color: 0xffc27a, intensity: 11, distance: 10, flicker: 0.12, phase: 3.4 });
  // 左前景挂灯木架
  const HP = group(S, -6.3, 0, 11.8, 0.34);
  put(HP, boxGeo(0.17, 3.1, 0.17), wood, { y: 1.55, cast: ctx.shadow });
  put(HP, boxGeo(1.2, 0.14, 0.15), wood, { x: 0.52, y: 3.02, cast: ctx.shadow });
  put(HP, boxGeo(0.22, 0.62, 0.22), stoneD, { y: 0.24, cast: ctx.shadow });
  addLantern(ctx, HP, { x: 0.92, y: 2.42, z: 0.02, s: 0.92, hang: 0.6, color: 0xffb968, glow: 1 });
  addPoint(ctx, S, { x: -5.5, y: 2.5, z: 11.8, color: 0xffb162, intensity: 18, distance: 11, flicker: 0.16, phase: 0.7 });

  // 树与岩（围合；右侧留给灯海）
  const pines = [
    [-8.8, 2.0, 10.8, [0.24, 0], 0.62], [-9.6, -3.6, 10.4, [0.2, 0], 0.58], [-9.0, 8.4, 9.8, [0.22, 0], 0.56],
    [-8.6, 13.4, 11.6, [0.2, 0], 0], [-10.8, 16.0, 12.2, [0.14, 0], 0], [10.8, -10.6, 11.2, [-0.18, 0], 0],
    [14.4, -13.4, 11.4, [-0.16, 0], 0], [12.4, 12.6, 10.8, [-0.2, 0], 0], [-12.0, -8.6, 11.8, [0.16, 0], 0],
  ];
  for (let i = 0; i < pines.length; i++) {
    const [px, pz, ph, lean, pr] = pines[i];
    pine(ctx, S, px, 0, pz, ph, { lean, seed: 500 + i, shadow: i < 3 });
    void pr;
  }
  addBroadTree(ctx, S, { x: -8.4, y: 0, z: 6.4, h: 10.6, r: 0.64, seed: 531, canopyY: 0.62, canopyR: 1.3, leafSize: 4.4, shadow: true, roots: true, color: 0x8f9a86 });
  for (const [rx, rz, sx, sy, sz, sd] of [[-8.6, 11.0, 2.0, 1.5, 2.0, 61], [-9.2, 4.0, 1.8, 1.2, 1.8, 62], [-8.0, -1.6, 1.5, 1.0, 1.6, 63], [8.2, 13.2, 1.9, 1.2, 1.9, 64], [8.6, 9.6, 1.6, 1.0, 1.6, 65]]) {
    rock(ctx, S, rx, 0.15, rz, sx, sy, sz, { color: 0x4e4c47, seed: sd, shadow: true });
  }

  // 余烬飞升 / 暖尘
  addMotes(ctx, S, { count: 30, area: { x: [-5.6, -3.8], y: [0.3, 3.4], z: [1.6, 3.6] }, color: 0xff9a4a, size: 0.1, opacity: 0.95, speed: 0.5, rise: 0.7, seed: 81, twinkle: 0.85, order: 21 });
  addMotes(ctx, S, { count: 40, area: { x: [-4, 8], y: [0.5, 5.0], z: [-6, 10] }, color: 0xffcf8a, size: 0.075, opacity: 0.76, speed: 0.28, rise: 0.32, seed: 83, twinkle: 0.85, order: 21 });
  addMotes(ctx, S, { count: 22, area: { x: [8, 20], y: [-0.4, 2.4], z: [-8, 8] }, color: 0xffb060, size: 0.085, opacity: 0.7, speed: 0.25, rise: 0.35, seed: 85, twinkle: 0.8, order: 21 });
  // 低雾（灯海与台前）
  addMist(ctx, S, { count: 10, x: [9, 24], y: [-0.8, 1.6], z: [-11, 10], size: [10, 20], color: '#c8b8a8', opacity: 0.16, seed: 87, drift: [1.2, 0.4], order: 23 });
  addMist(ctx, S, { count: 8, x: [-9, 9], y: [0.2, 1.8], z: [2, 11], size: [8, 15], color: '#c6b4a2', opacity: 0.1, seed: 89, drift: [1.0, 0.3], order: 22 });
  addMist(ctx, S, { count: 8, x: [-12, 12], y: [2.0, 5.4], z: [-16, -8], size: [14, 26], color: '#a89a8e', opacity: 0.24, seed: 91, drift: [1.3, 0.4], order: 23 });
  // B6：暖雾低层 + 灯台光柱 / 灯海暖束 + 台面余温积水
  addMist(ctx, S, { count: 9, x: [-8, 14], y: [-0.3, 1.3], z: [-5, 9], size: [7, 15], color: '#d0a888', opacity: 0.16, seed: 93, drift: [1.1, 0.3], order: 22 });
  addLightShaft(ctx, S, { x: 1.8, y: 7.6, z: -6.0, height: 13, rTop: 0.4, rBottom: 2.6, color: '#ffbe7a', opacity: 0.13, seed: 15.1, order: 4 });
  addLightShaft(ctx, S, { x: 11.4, y: 0.2, z: -1.4, height: 10, rTop: 1.1, rBottom: 2.8, color: '#ffb266', opacity: 0.068, tilt: 0.18, tiltZ: -0.24, seed: 16.3, order: 3 });
  addLightShaft(ctx, S, { x: -3.8, y: 0.2, z: 2.6, height: 9, rTop: 0.8, rBottom: 2.2, color: '#ff9a4a', opacity: 0.06, tilt: -0.14, tiltZ: 0.2, seed: 17.5, order: 3 });
  addWater(ctx, S, { x: -2.6, y: 0.018, z: 8.4, w: 2.4, d: 1.4, deep: '#3a2a20', shallow: '#6a4a32', sky: '#e0a070', opacity: 0.62, speed: 0.18, ripple: 0.5, warm: '#ffb060', warmAmt: 0.66 });
  addWater(ctx, S, { x: 3.8, y: 0.018, z: 7.4, w: 2.2, d: 1.3, deep: '#3a2a20', shallow: '#6a4a32', sky: '#e0a070', opacity: 0.6, speed: 0.18, ripple: 0.5, warm: '#ffb060', warmAmt: 0.62 });

  const L = ctx.labels;
  addLightPoint(ctx, S, { id: 'sj_burn_1', label: L['sj_burn_1'], x: 1.6, y: 1.4, z: -1.5, phase: 0.4, color: '#ffe0b0' });
  addLightPoint(ctx, S, { id: 'sj_burn_2', label: L['sj_burn_2'], x: 5.0, y: 1.34, z: 3.7, phase: 1.7, color: '#ffe6bc' });
  addLightPoint(ctx, S, { id: 'sj_burn_3', label: L['sj_burn_3'], x: -3.9, y: 1.34, z: 3.7, phase: 2.8, color: '#ffc27a' });
  addLightPoint(ctx, S, { id: 'sj_burn_4', label: L['sj_burn_4'], x: 6.5, y: 1.34, z: 2.1, phase: 3.9, color: '#ffd49a' });

  foregroundMask(ctx, S, { x: 0.4, y: 0, zNear: 7.8, zFar: 10.0, xNear: 2.4, xFar: 4.6, seed: 41, color: 0x8a8468, count: 30, hMax: 0.9, opacity: 0.24 });
  ctx.layout = {
    spawn: [0.4, 10.8],
    look: [1.1, 3.2, -5.6],
    eye: 1.68,
    groundY: () => 0,
    clamp: (x, z) => [clamp(x, -8.2, 8.4), clamp(z, -1.6, 11.4)],
    colliders: [
      { x: 1.8, z: -6.0, r: 3.0 },
      { x: -5.7, z: 5.6, r: 0.46 }, { x: 5.2, z: 6.2, r: 0.46 }, { x: -4.9, z: 10.4, r: 0.44 }, { x: 4.8, z: 10.2, r: 0.44 },
      { x: -6.3, z: 11.8, r: 0.44 }, { x: 4.7, z: 2.8, r: 0.62 }, { x: -4.7, z: 2.6, r: 1.05 },
      { x: -8.4, z: 6.4, r: 0.64 }, { x: -8.8, z: 2.0, r: 0.62 }, { x: -8.6, z: 11.0, r: 0.9 }, { x: 8.6, z: 9.6, r: 0.85 },
    ],
  };
}

/* =========================================================================
 * 伍 · 后山深处 · 石阵
 * 山坳最深处的石阵：九块立石围成九宫，阵眼一座无字碑（新碑、空字），
 * 碑侧半截剑插在石里，断刃落在地上；左后一处隐蔽山坳小石门，灵芝幽幽。
 * ========================================================================= */
export function buildDeep(ctx) {
  const S = ctx.scene;
  const b = getBase();
  const slab = std(ctx, 'dp_slab', { map: b.slab, color: 0x7d857f, roughness: 0.93, metalness: 0.02 });
  const stone = matStone(ctx, 0xa3aca4, 'dp_stone');
  const stoneD = matStone(ctx, 0x7c857f, 'dp_stone_d');
  const cliff = matCliff(ctx, 0x5a6762, 'dp_cliff');
  const gold = matGold(ctx);
  const steel = matSteel(ctx);
  const bronze = matBronze(ctx);
  const rune = std(ctx, 'dp_rune', { color: 0xd2e6dc, emissive: 0x9fd0c0, emissiveIntensity: 2.4, roughness: 0.5, metalness: 0 });
  S.fog = new THREE.FogExp2(new THREE.Color('#93aaa2'), 0.0115);

  addSky(ctx, {
    top: '#1e3340', mid: '#4a6470', horizon: '#d8c6a2', bottom: '#6a7a72',
    sunDir: [-0.34, 0.16, -0.9], sunColor: '#ffe0b0', sunGlow: 0.85, sunPow: 900,
    cloudColor: '#e6e2d2', cloudDark: '#4b5c62', cloudWarm: '#ffd6a8', cloudAmt: 0.52, cloudScale: 1.0,
    stars: 0.3, horizonBand: 0.82,
  });
  addMountainRing(ctx, { radius: 238, height: 112, y: -46, seed: 61, peaks: 5, colorTop: '#a8bcbc', colorBot: '#7f989c', trees: false, opacity: 0.9, renderOrder: -20 });
  addMountainRing(ctx, { radius: 170, height: 98, y: -34, seed: 63, peaks: 6, colorTop: '#7b969c', colorBot: '#527079', trees: true, treeColor: '#3c5b64', opacity: 0.96, renderOrder: -18 });
  addMountainRing(ctx, { radius: 112, height: 64, y: -20, seed: 67, peaks: 5, colorTop: '#4f6c75', colorBot: '#334f5a', trees: true, treeColor: '#26424c', opacity: 1, renderOrder: -16 });
  // 山坳外的云气
  addCloudSea(ctx, S, { y: -4.6, spread: 5, rMin: 20, rMax: 76, count: 22, size: [16, 36], color: '#e4e8de', opacity: 0.42, seed: 69, plane: { y: -6.0, size: 400, opacity: 0.42, color: '#dde4da' }, order: -4, drift: 3.0 });

  // 崖壁
  rock(ctx, S, -15.0, 4.8, -8.6, 8.8, 12.8, 8.6, { color: 0x63716d, detail: 3 });
  rock(ctx, S, 15.2, 4.6, -9.0, 9.0, 12.4, 8.6, { color: 0x63716d, detail: 3 });
  rock(ctx, S, -14.4, 2.8, 5.2, 6.8, 8.0, 7.2, { color: 0x5f6d69, detail: 3 });
  rock(ctx, S, 14.4, 2.8, 5.6, 6.8, 8.0, 7.2, { color: 0x5f6d69, detail: 3 });
  rock(ctx, S, -10.6, 4.8, -15.0, 8.4, 10.6, 7.0, { color: 0x586661, detail: 3 });
  rock(ctx, S, 11.0, 4.8, -15.2, 8.6, 10.6, 7.0, { color: 0x586661, detail: 3 });
  rock(ctx, S, 0.2, 5.4, -19.4, 10.6, 10.2, 7.2, { color: 0x53615e, detail: 2 });

  // 林地与石板路
  put(S, boxGeo(24, 0.8, 24, [10, 10]), std(ctx, 'dp_ground', { map: b.grass, color: 0x3c4b3f, roughness: 1, metalness: 0 }), { y: -0.4, z: 1.0, recv: true });
  put(S, boxGeo(26, 7.0, 26, [5, 3]), cliff, { y: -4.2, z: 1.0 });
  const rnd = makeRng(91);
  const path = [[0.4, 11.8], [0.7, 10.9], [0.3, 10.0], [0.6, 9.1], [0.4, 8.2], [0.2, 7.3], [0.5, 6.4], [0.3, 5.5], [0.1, 4.6], [0.4, 3.8], [0.2, 3.0], [0.0, 2.2]];
  for (const [px, pz] of path) {
    const rr = 0.56 + rnd() * 0.3;
    put(S, new THREE.CylinderGeometry(rr, rr * 1.06, 0.1, 7), rnd() > 0.5 ? slab : stone, { x: px + (rnd() - 0.5) * 0.34, y: 0.04, z: pz, ry: rnd() * 3, s: [1, 1, 0.72 + rnd() * 0.35], recv: true });
  }

  // 石阵：九块立石围成九宫（中心 0,-5.2；半径 7.0；正前留门）
  const CX = 0, CZ = -5.2, RR = 7.0;
  const angles = [25, 65, 120, 160, 218, 240, 280, 315, 350];
  const colliders = [];
  const stonePos = [];
  for (let i = 0; i < angles.length; i++) {
    const a = (angles[i] * PI) / 180;
    const sx = CX + Math.cos(a) * RR;
    const sz = CZ + Math.sin(a) * RR;
    const hh = 2.2 + ((i * 37) % 10) * 0.13;
    const ww = 1.0 + ((i * 53) % 10) * 0.055;
    const dd = 0.9 + ((i * 29) % 10) * 0.05;
    rock(ctx, S, sx, 0.1, sz, ww, hh, dd, { color: 0x727f7b, seed: 600 + i, ry: a * 1.3 + i, detail: 3, shadow: true });
    colliders.push({ x: sx, z: sz, r: 0.86 });
    stonePos.push([sx, sz, hh]);
    // 石上凿痕：正面一道冷光竖纹 + 微晕
    if (i === 1 || i === 5 || i === 6 || i === 8) {
      const ox = -Math.cos(a) * 0.62, oz = -Math.sin(a) * 0.62;
      put(S, boxGeo(0.07, hh * 0.52, 0.08), rune, { x: sx + ox, y: hh * 0.55, z: sz + oz, ry: a * 1.3 + i });
      glowAt(ctx, S, sx + ox, hh * 0.55, sz + oz, 0xbfe2d4, 1.6, 0.24, { pulse: 0.14, phase: i * 0.8 });
    }
  }
  // 阵眼：无字碑（新碑、空字）
  addBaguaArray(ctx, S, { x: 0, y: 0.06, z: -5.2, size: 9.6, opacity: 0.34, spin: 0.02, pulse: 0.18, tone: '#cfe4da', tone2: '#7fae9f' });
  const ST = group(S, 0, 0, -6.0);
  put(ST, boxGeo(2.9, 0.56, 1.9), stoneD, { y: 0.28, recv: true, cast: ctx.shadow });
  put(ST, boxGeo(2.3, 0.34, 1.3), stone, { y: 0.72, recv: true, cast: ctx.shadow });
  put(ST, boxGeo(1.62, 3.3, 0.38, [1.4, 2.2]), stone, { y: 2.42, cast: ctx.shadow, recv: true });
  put(ST, boxGeo(1.3, 2.72, 0.06), std(ctx, 'dp_blank', { map: b.slab, color: 0xd2d6ca, roughness: 0.82, metalness: 0.02 }), { y: 2.44, z: 0.22 });
  put(ST, boxGeo(1.86, 0.24, 0.5), stoneD, { y: 4.16, cast: ctx.shadow });
  put(ST, boxGeo(1.1, 0.2, 0.4), stone, { y: 4.36, cast: ctx.shadow });
  for (const gx of [-0.82, 0.82]) put(ST, boxGeo(0.09, 3.1, 0.09), gold, { x: gx, y: 2.42, z: 0.22 });
  put(ST, boxGeo(1.94, 0.08, 0.09), gold, { y: 4.06, z: 0.22 });
  glowAt(ctx, ST, 0, 2.2, 0.5, 0xcfe4d8, 3.6, 0.2, { pulse: 0.12, phase: 0.5 });
  glowAt(ctx, ST, 0, 0.9, 0.5, 0xb8dcd0, 2.4, 0.18, { pulse: 0.14, phase: 1.3 });
  addPoint(ctx, S, { x: 0.2, y: 2.6, z: -4.2, color: 0xcfe2d8, intensity: 20, distance: 10, flicker: 0.05, phase: 0.4 });
  colliders.push({ x: 0, z: -6.0, r: 1.55 });
  // 半截剑 · 未出
  rock(ctx, S, -2.6, 0.22, -4.35, 1.55, 0.95, 1.25, { color: 0x5e6b67, seed: 671, detail: 2, shadow: true, ry: 0.4 });
  addSword(ctx, S, { x: -2.6, y: 0.32, z: -4.35, len: 2.25, tilt: 0.17, tiltZ: -0.13, yaw: 0.42, scale: 1.0, glow: 0.24, stoneBase: false, runeGlow: 0 });
  // 断刃落在地上
  put(S, boxGeo(0.15, 0.05, 1.15), steel, { x: -3.55, y: 0.1, z: -3.3, ry: 0.62, rz: 0.07, cast: ctx.shadow });
  put(S, boxGeo(0.34, 0.08, 0.1), bronze, { x: -2.99, y: 0.12, z: -2.78, ry: 0.62, rz: 0.1 });
  glowAt(ctx, S, -2.6, 1.5, -4.1, 0xd8e8e0, 1.9, 0.24, { pulse: 0.16, phase: 2.0 });
  addPoint(ctx, S, { x: -2.6, y: 1.6, z: -3.6, color: 0xcfe0d8, intensity: 12, distance: 8, flicker: 0.08, phase: 2.0 });
  colliders.push({ x: -2.6, z: -4.35, r: 1.0 });

  // 隐蔽山坳小石门（左后，半藏在树影里，门内一点暖光）
  waygate(ctx, S, { x: -7.1, y: 0, z: -6.3, ry: 0.62, s: 0.74, text: '秘', accent: 0xffc98a, h: 4.05, light: 20, lightDist: 10, phase: 0.9, roofW: 5.4, plaster: true });
  // 门侧覆藤
  addLingzhi(ctx, S, { x: -6.4, y: 0, z: -4.6, count: 5, seed: 13, s: 0.9, glow: 0.95, color: 0x9fe6c8 });
  addLingzhi(ctx, S, { x: 2.2, y: 0, z: -7.8, count: 4, seed: 15, s: 0.78, glow: 0.8, color: 0x9fe6c8 });
  colliders.push({ x: -7.1, z: -6.3, r: 1.9 });

  // 石灯（路侧）
  lamp(ctx, S, -2.9, 0, 6.9, { s: 1.0, glow: 0.95, ry: 0.2 });
  lamp(ctx, S, 2.9, 0, 6.9, { s: 1.0, glow: 0.95, ry: -0.2 });
  lamp(ctx, S, -7.4, 0, -8.0, { s: 0.9, glow: 0.82, ry: 0.1 });
  addPoint(ctx, S, { x: -2.9, y: 1.9, z: 6.9, color: 0xffc27a, intensity: 16, distance: 12, flicker: 0.12, phase: 0.5 });
  addPoint(ctx, S, { x: 2.9, y: 1.9, z: 6.9, color: 0xffc27a, intensity: 16, distance: 12, flicker: 0.12, phase: 1.7 });
  addPoint(ctx, S, { x: -7.4, y: 1.8, z: -8.0, color: 0xffc27a, intensity: 12, distance: 9, flicker: 0.12, phase: 2.9 });
  addPoint(ctx, S, { x: 0.4, y: 2.6, z: 10.8, color: 0xffcf9a, intensity: 15, distance: 12, flicker: 0.08, phase: 0.9 });
  colliders.push({ x: -2.9, z: 6.9, r: 0.44 }, { x: 2.9, z: 6.9, r: 0.44 }, { x: -7.4, z: -8.0, r: 0.42 });

  // 围合古松与杂树
  const pines = [
    [-8.4, 10.2, 11.6, [0.24, 0], 0.64], [8.6, 10.6, 11.2, [-0.22, 0], 0.6], [-9.4, 6.4, 10.2, [0.2, 0], 0.56], [9.6, 6.0, 10.0, [-0.2, 0], 0.56],
    [-9.2, -0.6, 11.4, [0.18, 0], 0.62], [9.4, -0.8, 11.0, [-0.18, 0], 0.6], [-3.8, -11.0, 12.6, [0.12, 0], 0], [4.4, -10.8, 12.2, [-0.12, 0], 0],
    [-8.8, -11.0, 11.4, [0.16, 0], 0], [9.6, -11.2, 11.2, [-0.16, 0], 0], [-10.8, 14.6, 12.8, [0.14, 0], 0], [10.8, 15.2, 12.6, [-0.14, 0], 0],
  ];
  for (let i = 0; i < pines.length; i++) {
    const [px, pz, ph, lean, pr] = pines[i];
    pine(ctx, S, px, 0, pz, ph, { lean, seed: 700 + i, shadow: i < 6 });
    if (Math.abs(px) < 8.6 && pz < 11.0) colliders.push({ x: px, z: pz, r: 0.56 + pr * 0.1 });
  }
  addBroadTree(ctx, S, { x: -8.6, y: 0, z: -9.8, h: 11.8, r: 0.8, seed: 741, canopyY: 0.58, canopyR: 1.5, leafSize: 4.8, shadow: true, roots: true, color: 0x93a888 });
  addBroadTree(ctx, S, { x: 9.4, y: 0, z: -8.8, h: 11.2, r: 0.68, seed: 743, canopyY: 0.6, canopyR: 1.4, leafSize: 4.6, shadow: true, roots: true, color: 0x93a888 });
  addBroadTree(ctx, S, { x: -9.8, y: 0, z: 2.8, h: 10.4, r: 0.62, seed: 745, canopyY: 0.62, canopyR: 1.3, leafSize: 4.4, shadow: false, roots: true, color: 0x93a888 });

  // 山坳散石
  for (const [rx, rz, sx, sy, sz, sd] of [[-7.6, 1.8, 1.3, 0.9, 1.5, 81], [7.9, 1.6, 1.4, 0.9, 1.5, 82], [-8.2, -4.2, 1.8, 1.2, 1.8, 83], [8.2, -4.4, 1.7, 1.1, 1.7, 84], [-2.2, 8.2, 1.0, 0.6, 1.0, 85], [2.8, 8.8, 0.9, 0.5, 0.9, 86], [6.8, 9.4, 1.6, 1.0, 1.7, 87], [-6.9, 9.2, 1.7, 1.0, 1.8, 88], [2.0, -10.6, 2.2, 1.4, 2.0, 89], [-2.4, -10.4, 2.0, 1.2, 1.8, 90], [-6.0, 12.2, 2.0, 1.3, 2.0, 91], [6.2, 12.6, 2.1, 1.3, 2.0, 92]]) {
    rock(ctx, S, rx, 0.16, rz, sx, sy, sz, { color: 0x566460, seed: sd, shadow: sd < 85 });
  }

  // 蕨草与萤火
  const F = [];
  for (let i = 0; i < 70; i++) {
    const px = -10.5 + rnd() * 21, pz = -9.5 + rnd() * 20.5;
    if (Math.abs(px - 0.3) < 2.0 && pz > 2.0) continue;
    if (Math.hypot(px, pz + 5.2) < 2.4) continue;
    if (Math.abs(px + 2.6) < 1.6 && Math.abs(pz + 4.3) < 1.4) continue;
    if (Math.abs(px + 7.7) < 2.2 && Math.abs(pz + 8.7) < 2.0) continue;
    const g = new THREE.PlaneGeometry(0.6 + rnd() * 0.8, 0.5 + rnd() * 0.7);
    g.translate(0, 0.3 + rnd() * 0.2, 0);
    xform(g, [px, 0, pz], [0.06, rnd() * 6.28, (rnd() - 0.5) * 0.3]);
    F.push(g);
  }
  put(S, merge(F), std(ctx, 'dp_fern', { map: b.leaf, color: 0x7e986e, alphaTest: 0.34, side: THREE.DoubleSide, roughness: 1, metalness: 0, emissive: 0x0a0f08, emissiveIntensity: 0.3 }), { cast: false });
  addMotes(ctx, S, { count: 34, area: { x: [-8, 8], y: [0.35, 3.4], z: [-9, 2] }, color: 0xd8f0c8, size: 0.12, opacity: 0.8, speed: 0.3, rise: 0.24, seed: 93, twinkle: 0.9, order: 21 });
  addMotes(ctx, S, { count: 18, area: { x: [-6, 6], y: [0.4, 3.0], z: [-4, 10] }, color: 0xffe2b0, size: 0.08, opacity: 0.64, speed: 0.25, rise: 0.2, seed: 95, twinkle: 0.8, order: 21 });
  addMotes(ctx, S, { count: 12, area: { x: [-7.4, -4.8], y: [0.3, 2.2], z: [-8.4, -6.2] }, color: 0x9fe6c8, size: 0.11, opacity: 0.8, speed: 0.26, rise: 0.2, seed: 97, twinkle: 0.86, order: 21 });
  // 雾
  addMist(ctx, S, { count: 13, x: [-10, 10], y: [0.2, 2.8], z: [-9, 8], size: [8, 16], color: '#c6d6cc', opacity: 0.2, seed: 99, drift: [1.3, 0.4], order: 22 });
  addMist(ctx, S, { count: 9, x: [-11, 11], y: [1.4, 4.2], z: [-14, -7], size: [13, 24], color: '#b8cac4', opacity: 0.28, seed: 101, drift: [1.4, 0.4], order: 23 });
  addMist(ctx, S, { count: 6, x: [-6, 7], y: [0.2, 1.6], z: [1.0, 7.0], size: [6, 11], color: '#d2dcd6', opacity: 0.15, seed: 103, drift: [1.1, 0.3], order: 22 });
  // B6：阵内贴地雾 + 月光斜束 / 无字碑冷光柱 / 石纹光柱 + 阵心浅水
  addMist(ctx, S, { count: 10, x: [-8, 8], y: [0.1, 1.0], z: [-8, 3], size: [6, 12], color: '#d4e2da', opacity: 0.18, seed: 105, drift: [1.0, 0.3], order: 22 });
  addLightShaft(ctx, S, { x: -5.0, y: 0.2, z: -2.4, height: 17, rTop: 1.1, rBottom: 3.4, color: '#d8e8e4', opacity: 0.052, tilt: -0.2, tiltZ: 0.32, seed: 21.1, order: 3 });
  addLightShaft(ctx, S, { x: 0, y: 0.6, z: -5.7, height: 10.5, rTop: 0.45, rBottom: 1.8, color: '#cfe8dc', opacity: 0.12, seed: 23.5, order: 4 });
  for (const idx of [1, 5, 6, 8]) {
    const [sx, sz, hh] = stonePos[idx];
    addLightShaft(ctx, S, { x: sx, y: 0.2, z: sz, height: hh * 1.25, rTop: 0.16, rBottom: 0.62, color: '#bfe6d4', opacity: 0.07, seed: 30 + sx * 0.3, order: 3 });
  }
  addLightShaft(ctx, S, { x: -7.1, y: 0.2, z: -5.9, height: 6.2, rTop: 0.32, rBottom: 1.25, color: '#ffc98a', opacity: 0.12, seed: 24.7, order: 4 });
  addWater(ctx, S, { x: 0.25, y: 0.02, z: -2.7, w: 3.2, d: 2.1, deep: '#1c2a28', shallow: '#3c5a54', sky: '#cfe0d8', opacity: 0.6, speed: 0.18, ripple: 0.55, warm: '#bfe6d4', warmAmt: 0.5 });
  addWater(ctx, S, { x: -4.9, y: 0.02, z: -1.9, w: 1.9, d: 1.2, deep: '#1c2a28', shallow: '#3c5a54', sky: '#cfe0d8', opacity: 0.55, speed: 0.16, ripple: 0.5, warm: '#ffc98a', warmAmt: 0.36 });

  const L = ctx.labels;
  addLightPoint(ctx, S, { id: 'sj_deep_1', label: L['sj_deep_1'], x: 2.4, y: 1.34, z: 2.7, phase: 0.4, color: '#d8e8dc' });
  addLightPoint(ctx, S, { id: 'sj_deep_2', label: L['sj_deep_2'], x: 0.95, y: 1.34, z: -3.55, phase: 1.7, color: '#e8ecd8' });
  addLightPoint(ctx, S, { id: 'sj_deep_3', label: L['sj_deep_3'], x: -3.05, y: 1.34, z: -2.95, phase: 2.8, color: '#d2e6ec' });
  addLightPoint(ctx, S, { id: 'sj_deep_4', label: L['sj_deep_4'], x: -5.3, y: 1.34, z: -4.7, phase: 3.9, color: '#bfe6d4' });

  foregroundMask(ctx, S, { x: 0.4, y: 0, zNear: 8.2, zFar: 10.4, xNear: 2.0, xFar: 4.8, seed: 53, color: 0x748c6c, count: 36, opacity: 0.24 });
  ctx.layout = {
    spawn: [0.4, 11.6],
    look: [0.0, 2.7, -6.0],
    eye: 1.68,
    groundY: () => 0,
    clamp: (x, z) => [clamp(x, -8.0, 8.0), clamp(z, -7.6, 12.4)],
    colliders,
  };
}

/* R-21 J1：近景遮挡——把粗模边缘用蕨草/草叶与贴地薄雾压住（只放镜头两侧，不挡中景与标签）。 */
function foregroundMask(ctx, S, o = {}) {
  const b = getBase();
  const {
    x = 0, y = 0, zNear = 8, zFar = 11, xNear = 2.0, xFar = 4.6,
    count = 34, seed = 1, color = 0x7e986e, hMin = 0.45, hMax = 1.05, opacity = 0.22,
  } = o;
  const rnd = makeRng(seed * 131 + 7);
  const F = [];
  for (let i = 0; i < count; i++) {
    const side = rnd() < 0.5 ? -1 : 1;
    const px = x + side * (xNear + rnd() * (xFar - xNear));
    const pz = zNear + rnd() * (zFar - zNear);
    const h = hMin + rnd() * (hMax - hMin);
    const g = new THREE.PlaneGeometry(0.5 + rnd() * 0.65, h);
    g.translate(0, h * 0.48, 0);
    xform(g, [px, y, pz], [0.04, rnd() * 6.28, (rnd() - 0.5) * 0.26]);
    F.push(g);
  }
  put(S, merge(F), std(ctx, 'fg_grass_' + seed, {
    map: b.leaf, color, alphaTest: 0.34, side: THREE.DoubleSide, roughness: 1, metalness: 0,
    emissive: 0x0a0f08, emissiveIntensity: 0.3,
  }), { cast: false });
  addMist(ctx, S, {
    count: 5, x: [x - 5.5, x + 5.5], y: [y + 0.08, y + 0.75], z: [zNear - 1.5, zFar],
    size: [4.5, 9], color: '#d6e0d8', opacity, seed: seed * 7 + 3, drift: [0.8, 0.2], order: 22,
  });
}

/* ---------------- 共用小工具 ---------------- */
function roots(ctx, S, bark, x, z, r, n, seed, y = 0.12) {
  const rnd = makeRng(seed * 97 + 5);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * PI * 2 + (rnd() - 0.5) * 0.55;
    const len = r * (2.2 + rnd() * 2.2);
    const rr = 0.1 + rnd() * 0.1;
    const dx = Math.cos(a), dz = Math.sin(a);
    const cx = x + dx * (r * 0.5 + len * 0.42);
    const cz = z + dz * (r * 0.5 + len * 0.42);
    put(S, new THREE.CylinderGeometry(rr * 0.5, rr, len, 8), bark, { x: cx, y: y + 0.03, z: cz, rz: PI / 2 - 0.12 + rnd() * 0.12, ry: PI - a, cast: ctx.shadow, recv: true });
  }
}
// 枯骨 · 旧客：倚树根而坐，手边空葫芦
function oldBones(ctx, S, x, z, ry, bone, bark) {
  const G = group(S, x, 0, z, ry);
  put(G, boxGeo(0.42, 0.16, 0.26), bone, { y: 0.22, z: 0.05, rx: 0.1, cast: ctx.shadow });
  put(G, new THREE.CylinderGeometry(0.07, 0.09, 0.64, 8), bone, { y: 0.56, z: -0.04, rx: -0.2, cast: ctx.shadow });
  for (let i = 0; i < 5; i++) {
    put(G, new THREE.TorusGeometry(0.18 + i * 0.012, 0.022, 6, 12, PI * 1.25), bone, { y: 0.56 + i * 0.082, z: 0.0, rx: PI / 2, ry: PI * 0.375, cast: ctx.shadow });
  }
  put(G, new THREE.SphereGeometry(0.155, 14, 10), bone, { x: 0.02, y: 1.07, z: 0.03, s: [1, 1.1, 1.02], cast: ctx.shadow });
  put(G, boxGeo(0.16, 0.1, 0.14), bone, { x: 0.02, y: 0.94, z: 0.1, cast: ctx.shadow });
  for (const ex of [-0.06, 0.06]) put(G, new THREE.SphereGeometry(0.034, 8, 6), matDark(ctx, 0x14120f, 'gr_socket'), { x: 0.02 + ex, y: 1.08, z: 0.18 });
  // 腿：一伸一屈
  put(G, new THREE.CylinderGeometry(0.055, 0.06, 0.66, 7), bone, { x: 0.16, y: 0.26, z: 0.38, rx: 1.32, rz: 0.18, cast: ctx.shadow });
  put(G, new THREE.CylinderGeometry(0.05, 0.06, 0.62, 7), bone, { x: 0.2, y: 0.16, z: 0.86, rx: 1.52, cast: ctx.shadow });
  put(G, new THREE.CylinderGeometry(0.055, 0.06, 0.52, 7), bone, { x: -0.15, y: 0.28, z: 0.36, rx: 0.9, rz: -0.35, cast: ctx.shadow });
  put(G, new THREE.CylinderGeometry(0.05, 0.055, 0.56, 7), bone, { x: -0.32, y: 0.24, z: 0.7, rx: 1.2, ry: -0.5, cast: ctx.shadow });
  // 手臂：垂在膝上
  for (const sx of [-1, 1]) {
    put(G, new THREE.CylinderGeometry(0.045, 0.055, 0.42, 7), bone, { x: sx * 0.24, y: 0.72, z: 0.05, rz: sx * 0.32, rx: -0.2, cast: ctx.shadow });
    put(G, new THREE.CylinderGeometry(0.038, 0.045, 0.46, 7), bone, { x: sx * 0.27, y: 0.46, z: 0.3, rx: 1.12, rz: sx * 0.12, cast: ctx.shadow });
  }
  // 破布残片（暗红）
  put(G, boxGeo(0.52, 0.4, 0.08), std(ctx, 'gr_cloth', { color: 0x54413a, roughness: 1, metalness: 0, side: THREE.DoubleSide }), { x: -0.22, y: 0.48, z: 0.2, rx: 0.3, rz: 0.2, ry: 0.3, cast: ctx.shadow });
  // 一根斜靠的旧木棍
  put(G, new THREE.CylinderGeometry(0.024, 0.034, 1.5, 6), bark, { x: 0.5, y: 0.72, z: 0.16, rz: -0.24, rx: 0.1, cast: ctx.shadow });
  return G;
}
function xform(geo, p, r) {
  const m = new THREE.Matrix4();
  const e = new THREE.Euler(r[0], r[1], r[2]);
  m.compose(new THREE.Vector3(p[0], p[1], p[2]), new THREE.Quaternion().setFromEuler(e), new THREE.Vector3(1, 1, 1));
  geo.applyMatrix4(m);
  return geo;
}
function merge(geos) {
  // 合并同类几何（顶点属性一致），失败时退回普通组
  try {
    const out = [];
    for (const g of geos) {
      const ng = g.index ? g.toNonIndexed() : g;
      out.push(ng);
    }
    let total = 0;
    for (const g of out) total += g.attributes.position.count;
    const pos = new Float32Array(total * 3), nor = new Float32Array(total * 3), uv = new Float32Array(total * 2);
    let o = 0;
    for (const g of out) {
      const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv;
      pos.set(p.array, o * 3);
      if (n) nor.set(n.array, o * 3);
      if (u) uv.set(u.array, o * 2);
      o += p.count;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    return geo;
  } catch {
    return geos[0];
  }
}
