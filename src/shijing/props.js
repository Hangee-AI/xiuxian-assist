// 《灵墟 · 实景》道具构件：石狮、香炉、丹炉、水井、木屋、葫芦架、晒药架、药圃、断碑、灵芝、拱桥、风铃。
// 全部程序化几何 + 共享贴图；需要世界坐标的特效（烟、萤火、点光）在道具内部按世界坐标挂载。
import * as THREE from 'three';
import { matStone, matCliff, matWood, matBronze, matIron, matSteel, matGold, matDark, std, basic, M, put, group, xf, mergeGeoms, boxGeo, cylGeo, addRoof, addGlowSprite } from './kit.js';
import { addSmoke, addMotes, addPoint } from './fx.js';
import { getBase, makeTex, mkCanvas, makeRng, lerp, clamp } from './tex.js';

// 把道具局部坐标转成世界坐标（道具绕 Y 旋转 ry、整体缩放 s）
function wpos(x, y, z, ry, s, lx, ly, lz) {
  const c = Math.cos(ry), sn = Math.sin(ry);
  return [x + (lx * c + lz * sn) * s, y + ly * s, z + (-lx * sn + lz * c) * s];
}

function acc() {
  const arr = [];
  const add = (geo, p, r, sc) => arr.push(xf(geo, { p: p || [0, 0, 0], r: r || [0, 0, 0], s: sc === undefined ? 1 : sc }));
  return { arr, add };
}

/* ------------------------------ 石狮（含须弥座） ------------------------------ */
export function addLion(ctx, parent, { x = 0, y = 0, z = 0, ry = 0, s = 0.86, color = 0x98a29a } = {}) {
  const root = group(parent, x, y, z, ry);
  root.scale.setScalar(s);
  const sm = matStone(ctx, color, 'lionstone');
  const dark = matDark(ctx, 0x231f1c, 'lioneye');
  const P = acc();
  const S = (r, ws = 12) => new THREE.SphereGeometry(r, ws, Math.max(7, ws - 2));
  const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  // 须弥座
  P.add(B(1.42, 0.2, 1.96), [0, 0.1, 0]);
  P.add(B(1.16, 0.52, 1.66), [0, 0.46, 0]);
  P.add(B(1.5, 0.16, 2.04), [0, 0.8, 0]);
  // 座角云纹小凸
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) P.add(S(0.12, 8), [sx * 0.62, 0.5, sz * 0.74], null, [1, 0.9, 1]);
  const Y0 = 0.88;
  // 后胯、脊背、胸
  P.add(S(0.52, 14), [0, Y0 + 0.5, -0.36], null, [0.96, 1.14, 1.16]);
  P.add(S(0.46, 14), [0, Y0 + 0.76, 0.06], null, [0.96, 1.06, 1.28]);
  P.add(S(0.44, 14), [0, Y0 + 0.92, 0.34], null, [0.9, 1.0, 0.96]);
  // 前腿、爪
  for (const sx of [-1, 1]) {
    P.add(new THREE.CylinderGeometry(0.13, 0.17, 0.8, 8), [sx * 0.27, Y0 + 0.42, 0.52], [0.14, 0, sx * -0.05]);
    P.add(S(0.16, 10), [sx * 0.27, Y0 + 0.09, 0.65], null, [1.18, 0.66, 1.36]);
    P.add(S(0.16, 10), [sx * 0.33, Y0 + 0.09, -0.2], null, [1.12, 0.66, 1.4]);
    P.add(new THREE.CylinderGeometry(0.17, 0.22, 0.44, 8), [sx * 0.33, Y0 + 0.26, -0.24], [0.35, 0, 0]);
  }
  // 头
  const hy = Y0 + 1.38;
  P.add(S(0.37, 16), [0, hy, 0.35], null, [0.98, 0.98, 1.02]);
  P.add(S(0.28, 12), [0, hy - 0.09, 0.67], null, [0.88, 0.74, 0.84]);
  P.add(S(0.13, 10), [0, hy - 0.01, 0.86], null, [1.05, 0.82, 0.7]);
  P.add(B(0.36, 0.11, 0.22), [0, hy + 0.13, 0.63], [0.22, 0, 0]);
  P.add(S(0.16, 10), [0, hy - 0.27, 0.62], null, [1.02, 0.74, 0.82]);
  // 耳
  for (const sx of [-1, 1]) P.add(new THREE.ConeGeometry(0.1, 0.24, 6), [sx * 0.28, hy + 0.3, 0.28], [0.15, 0, sx * -0.45]);
  // 鬃毛：围头一圈 + 颈后垂落
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    P.add(S(0.16, 8), [Math.cos(a) * 0.43, hy + 0.12 + Math.sin(a * 2 + 0.4) * 0.17, 0.1 + Math.sin(a) * 0.34], null, [1, 0.92, 1]);
  }
  for (let i = 0; i < 7; i++) {
    const a = (i / 6 - 0.5) * 2.3;
    P.add(S(0.17, 8), [Math.sin(a) * 0.46, hy - 0.22 - Math.abs(a) * 0.12, 0.06 + Math.cos(a) * 0.12], null, [0.95, 1.04, 0.95]);
  }
  // 尾
  for (let i = 0; i < 4; i++) P.add(S(0.15 - i * 0.012, 8), [0.05 * i, Y0 + 0.86 + i * 0.03, -0.72 - i * 0.09], null, [1, 0.9, 1]);
  // 绣球
  P.add(S(0.17, 12), [0.27, Y0 + 0.14, 0.76], null, [1, 1, 1]);
  put(root, mergeGeoms(P.arr), sm, { cast: ctx.shadow, recv: true });
  // 眼珠
  const E = acc();
  for (const sx of [-1, 1]) E.add(S(0.052, 8), [sx * 0.17, hy + 0.07, 0.69]);
  put(root, mergeGeoms(E.arr), dark, {});
  return root;
}

/* ------------------------------ 香炉（铜鼎，青烟另由场景加或内置） ------------------------------ */
export function addIncenseBurner(ctx, parent, { x = 0, y = 0, z = 0, ry = 0, s = 1, smoke = true, light = true, embers = true } = {}) {
  const root = group(parent, x, y, z, ry);
  root.scale.setScalar(s);
  const stone = matStone(ctx, 0x8b948e, 'incense_base');
  const bronze = matBronze(ctx, 'incense_bronze');
  const gold = matGold(ctx, 'incense_gold');
  const dark = matDark(ctx, 0x1e1a16, 'incense_ash');
  // 石台（两级八角）
  put(root, new THREE.CylinderGeometry(2.05, 2.3, 0.28, 8), stone, { y: 0.14, cast: ctx.shadow, recv: true });
  put(root, new THREE.CylinderGeometry(1.62, 1.82, 0.24, 8), stone, { y: 0.4, cast: ctx.shadow, recv: true });
  put(root, new THREE.TorusGeometry(1.6, 0.06, 6, 24), stone, { y: 0.53, rx: Math.PI / 2 });
  // 三足
  for (let i = 0; i < 3; i++) {
    const a = Math.PI / 2 + (i * Math.PI * 2) / 3;
    const px = Math.cos(a) * 0.78, pz = Math.sin(a) * 0.78;
    put(root, new THREE.CylinderGeometry(0.13, 0.17, 0.86, 9), bronze, { x: px, y: 0.98, z: pz, rx: Math.sin(a) * 0.14, rz: -Math.cos(a) * 0.14, cast: ctx.shadow });
    put(root, new THREE.SphereGeometry(0.2, 10, 8), bronze, { x: px * 0.86, y: 0.6, z: pz * 0.86, s: [1.1, 0.72, 1.1], cast: ctx.shadow });
  }
  // 炉身（车削）
  const prof = [[0.46, 0], [0.74, 0.1], [0.92, 0.36], [0.99, 0.64], [0.94, 0.9], [0.8, 1.1], [0.76, 1.18], [0.86, 1.24], [0.96, 1.28]].map(([r, yy]) => new THREE.Vector2(r, yy));
  put(root, new THREE.LatheGeometry(prof, 22), bronze, { y: 1.36, cast: ctx.shadow, recv: true });
  // 口沿、腹箍、金环
  put(root, new THREE.TorusGeometry(0.92, 0.075, 8, 30), bronze, { y: 2.66, rx: Math.PI / 2 });
  put(root, new THREE.TorusGeometry(0.985, 0.045, 6, 30), gold, { y: 1.98, rx: Math.PI / 2 });
  put(root, new THREE.TorusGeometry(0.86, 0.038, 6, 30), gold, { y: 2.54, rx: Math.PI / 2 });
  // 双耳
  for (const sx of [-1, 1]) {
    put(root, new THREE.TorusGeometry(0.29, 0.072, 8, 18), bronze, { x: sx * 1.02, y: 2.5, ry: Math.PI / 2, cast: ctx.shadow });
    put(root, new THREE.SphereGeometry(0.11, 8, 6), gold, { x: sx * 1.02, y: 2.2, z: 0 });
  }
  // 鼎腹云纹凸钉
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.4;
    put(root, new THREE.SphereGeometry(0.075, 8, 6), gold, { x: Math.sin(a) * 0.94, y: 2.18, z: Math.cos(a) * 0.94, s: [1, 1, 0.6], ry: a });
  }
  // 香灰面 + 香枝 + 火星
  put(root, new THREE.CylinderGeometry(0.82, 0.8, 0.1, 18), dark, { y: 2.62 });
  const rnd = makeRng(29);
  const sticks = acc();
  const tips = acc();
  for (let i = 0; i < 9; i++) {
    const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * 0.55;
    const hh = 0.62 + rnd() * 0.55;
    const tx = Math.cos(a) * r, tz = Math.sin(a) * r;
    sticks.add(new THREE.CylinderGeometry(0.012, 0.014, hh, 5), [tx, 2.66 + hh / 2, tz], [(rnd() - 0.5) * 0.16, 0, (rnd() - 0.5) * 0.16]);
    tips.add(new THREE.SphereGeometry(0.026, 6, 5), [tx, 2.66 + hh, tz]);
  }
  put(root, mergeGeoms(sticks.arr), matDark(ctx, 0x5a3a2a, 'incense_stick'), {});
  put(root, mergeGeoms(tips.arr), basic(ctx, 'incense_tip', { color: 0xff9a4a, toneMapped: false }), {});
  // 烟
  const top = wpos(x, y, z, ry, s, 0, 2.85, 0);
  if (smoke) {
    addSmoke(ctx, parent, { x: top[0], y: top[1], z: top[2], count: 20, rise: 7.5, spread: 0.3, drift: [1.5, 0.4], size: [0.45, 3.4], color: '#e3ded2', opacity: 0.34, speed: 0.075, seed: 41, wobble: 0.34 });
  }
  if (embers) addMotes(ctx, parent, { count: 10, area: { x: [-0.5, 0.5], y: [0, 1.2], z: [-0.5, 0.5] }, center: top, color: 0xffb070, size: 0.1, opacity: 0.8, speed: 0.4, rise: 1.0, seed: 7, twinkle: 0.8 });
  if (light) addPoint(ctx, parent, { x: top[0], y: top[1] - 0.3, z: top[2], color: 0xffa860, intensity: 12, distance: 10, flicker: 0.22, phase: 1.3 });
  root.userData.top = top;
  return root;
}

/* ------------------------------ 丹炉（炉火 / 青烟 / 余烬） ------------------------------ */
export function addFurnace(ctx, parent, { x = 0, y = 0, z = 0, ry = 0, s = 1 } = {}) {
  const root = group(parent, x, y, z, ry);
  root.scale.setScalar(s);
  const b = getBase();
  const stone = matStone(ctx, 0x8a938c, 'furnace_base');
  const bronze = matBronze(ctx, 'furnace_bronze');
  const gold = matGold(ctx, 'furnace_gold');
  const dark = matDark(ctx, 0x241f1a, 'furnace_dark');
  // 八角石台
  put(root, new THREE.CylinderGeometry(1.95, 2.15, 0.3, 8), stone, { y: 0.15, cast: ctx.shadow, recv: true });
  put(root, new THREE.CylinderGeometry(1.62, 1.78, 0.22, 8), stone, { y: 0.41, cast: ctx.shadow, recv: true });
  // 三足
  for (let i = 0; i < 3; i++) {
    const a = Math.PI / 2 + (i * Math.PI * 2) / 3;
    const px = Math.cos(a) * 0.8, pz = Math.sin(a) * 0.8;
    put(root, new THREE.CylinderGeometry(0.14, 0.19, 0.92, 9), bronze, { x: px * 1.06, y: 0.98, z: pz * 1.06, rx: Math.sin(a) * 0.16, rz: -Math.cos(a) * 0.16, cast: ctx.shadow });
    put(root, new THREE.SphereGeometry(0.2, 10, 8), bronze, { x: px * 0.9, y: 0.58, z: pz * 0.9, s: [1.12, 0.7, 1.12], cast: ctx.shadow });
  }
  // 炉身
  const prof = [[0.48, 0], [0.74, 0.1], [0.93, 0.36], [1.0, 0.64], [0.97, 0.92], [0.84, 1.14], [0.72, 1.26], [0.8, 1.34], [0.94, 1.38]].map(([r, yy]) => new THREE.Vector2(r, yy));
  put(root, new THREE.LatheGeometry(prof, 24), bronze, { y: 1.44, cast: ctx.shadow, recv: true });
  put(root, new THREE.TorusGeometry(0.94, 0.08, 8, 32), bronze, { y: 2.82, rx: Math.PI / 2 });
  put(root, new THREE.TorusGeometry(1.0, 0.05, 6, 32), gold, { y: 2.08, rx: Math.PI / 2 });
  put(root, new THREE.TorusGeometry(0.846, 0.04, 6, 32), gold, { y: 2.56, rx: Math.PI / 2 });
  // 双耳
  for (const sx of [-1, 1]) put(root, new THREE.TorusGeometry(0.33, 0.08, 8, 20), bronze, { x: sx * 1.02, y: 2.62, ry: Math.PI / 2, cast: ctx.shadow });
  // 八卦纹凸饰
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    put(root, boxGeo(0.16, 0.3, 0.05), gold, { x: Math.sin(a) * 0.99, y: 2.36, z: Math.cos(a) * 0.99, ry: a });
  }
  // 炉口三处火眼（正面偏前）
  for (const a of [-0.62, 0, 0.62]) {
    const rr = 0.985;
    const gx = Math.sin(a) * rr, gz = Math.cos(a) * rr;
    put(root, boxGeo(0.44, 0.56, 0.08), dark, { x: gx, y: 1.98, z: gz, ry: a });
    put(root, boxGeo(0.3, 0.42, 0.05), basic(ctx, 'furnace_fire', { color: 0xffa64d, toneMapped: false }), { x: gx * 1.01, y: 1.98, z: gz * 1.01, ry: a, order: 3 });
  }
  // 炉口火光（加法 sprite）
  addGlowSprite(ctx, root, { x: 0, y: 2.9, z: 0, color: 0xff9a45, size: 2.8, opacity: 0.62, pulse: 0.3, phase: 0.4, order: 7 });
  addGlowSprite(ctx, root, { x: 0, y: 2.94, z: 0, color: 0xffe0a0, size: 1.25, opacity: 0.8, pulse: 0.42, phase: 1.7, order: 8 });
  addGlowSprite(ctx, root, { x: 0.5, y: 1.98, z: 1.05, color: 0xff8a3c, size: 1.9, opacity: 0.42, pulse: 0.35, phase: 0.9, order: 7 });
  // 火舌（三片向上跳动的加法片）
  const fireMat = M(ctx, 'furnace_flame', () => new THREE.MeshBasicMaterial({ map: b.glow, color: 0xffa24a, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }));
  for (let i = 0; i < 3; i++) {
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.5), fireMat);
    fl.position.set((i - 1) * 0.28, 3.15 + i * 0.1, (i - 1) * 0.08);
    fl.renderOrder = 8;
    root.add(fl);
    const ph = i * 1.9;
    ctx.anims.push((t) => { fl.scale.y = 0.8 + 0.32 * Math.sin(t * 6.3 + ph) + 0.12 * Math.sin(t * 11.1 + ph); fl.rotation.z = 0.14 * Math.sin(t * 3.1 + ph); });
  }
  // 炉火点光 + 烟 + 余烬（按世界坐标）
  const top = wpos(x, y, z, ry, s, 0, 3.0, 0);
  addPoint(ctx, parent, { x: top[0], y: top[1] - 0.15, z: top[2], color: 0xff9a4a, intensity: 30, distance: 15, flicker: 0.26, phase: 2.1 });
  addSmoke(ctx, parent, { x: top[0], y: top[1] + 0.1, z: top[2], count: 24, rise: 8, spread: 0.42, drift: [1.8, 0.5], size: [0.6, 3.8], color: '#cfd3cc', opacity: 0.3, speed: 0.08, seed: 53, wobble: 0.42 });
  addMotes(ctx, parent, { count: 16, area: { x: [-0.6, 0.6], y: [0, 1.6], z: [-0.4, 0.7] }, center: [top[0], top[1] - 0.2, top[2]], color: 0xffb066, size: 0.11, opacity: 0.85, speed: 0.42, rise: 1.4, seed: 11, twinkle: 0.8 });
  root.userData.top = top;
  return root;
}

/* ------------------------------ 水井（井中月） ------------------------------ */
export function addWell(ctx, parent, { x = 0, y = 0, z = 0, ry = 0, s = 1 } = {}) {
  const root = group(parent, x, y, z, ry);
  root.scale.setScalar(s);
  const stone = matStone(ctx, 0x8e9892, 'wellstone');
  const wood = matWood(ctx, 0x513a2a, 'wellwood');
  const dark = matDark(ctx, 0x1a1613, 'welldark');
  // 井台
  put(root, new THREE.CylinderGeometry(1.34, 1.46, 0.16, 14), stone, { y: 0.08, recv: true, cast: ctx.shadow });
  // 井栏
  put(root, new THREE.CylinderGeometry(1.0, 1.08, 0.84, 16), stone, { y: 0.56, cast: ctx.shadow, recv: true });
  put(root, new THREE.TorusGeometry(0.98, 0.085, 8, 24), stone, { y: 0.99, rx: Math.PI / 2, cast: ctx.shadow });
  // 井口内壁 / 水面 / 井中月
  put(root, new THREE.CylinderGeometry(0.74, 0.74, 0.7, 16, 1, true), dark, { y: 0.68 });
  const water = basic(ctx, 'well_water', { color: 0x143038, toneMapped: true });
  put(root, new THREE.CircleGeometry(0.75, 20), water, { y: 0.9, rx: -Math.PI / 2 });
  addGlowSprite(ctx, root, { x: 0.08, y: 0.94, z: 0.05, color: 0xd8ecdf, size: 0.85, opacity: 0.55, pulse: 0.22, phase: 0.6, order: 4 });
  addGlowSprite(ctx, root, { x: 0.08, y: 0.95, z: 0.05, color: 0xffffff, size: 0.32, opacity: 0.6, order: 5 });
  // 木架
  for (const sx of [-1, 1]) {
    put(root, boxGeo(0.17, 2.4, 0.17), wood, { x: sx * 0.98, y: 1.2, z: 0, cast: ctx.shadow });
    put(root, boxGeo(0.12, 0.9, 0.12), wood, { x: sx * 0.98, y: 0.6, z: 0.34, rx: 0.42, cast: ctx.shadow });
  }
  put(root, new THREE.CylinderGeometry(0.075, 0.075, 2.5, 8), wood, { y: 2.34, rz: Math.PI / 2, cast: ctx.shadow });
  put(root, new THREE.CylinderGeometry(0.14, 0.14, 0.52, 10), wood, { y: 2.02, rz: Math.PI / 2 });
  put(root, new THREE.CylinderGeometry(0.055, 0.055, 0.04, 8), wood, { x: 1.22, y: 2.02, rz: Math.PI / 2 });
  // 井绳与木桶
  put(root, new THREE.CylinderGeometry(0.014, 0.014, 0.84, 5), matDark(ctx, 0x6a5a44, 'rope'), { y: 1.6, x: 0.06 });
  put(root, new THREE.CylinderGeometry(0.19, 0.15, 0.3, 10, 1, true), wood, { x: 0.06, y: 1.05, cast: ctx.shadow });
  put(root, new THREE.CylinderGeometry(0.15, 0.15, 0.03, 10), dark, { x: 0.06, y: 0.92 });
  put(root, new THREE.TorusGeometry(0.19, 0.018, 5, 12), matIron(ctx, 'wellhoop'), { x: 0.06, y: 1.18, rx: Math.PI / 2 });
  put(root, new THREE.TorusGeometry(0.16, 0.018, 5, 12), matIron(ctx, 'wellhoop'), { x: 0.06, y: 0.94, rx: Math.PI / 2 });
  // 井亭小顶
  addRoof(ctx, root, { x: 0, y: 2.46, z: 0, w: 2.9, d: 2.2, h: 0.66, rw: 1.3, lift: 0.34, tileScale: 1.45, gold: true, shadow: ctx.shadow });
  // 井台边青苔石
  put(root, new THREE.SphereGeometry(0.3, 8, 6), matCliff(ctx, 0x6f8072, 'wellmoss'), { x: -1.15, y: 0.12, z: 0.6, s: [1.2, 0.5, 0.9] });
  return root;
}

/* ------------------------------ 木屋（丹房 / 守阁小屋） ------------------------------ */
export function addHut(ctx, parent, {
  x = 0, y = 0, z = 0, ry = 0, s = 1, w = 5.4, d = 4.0, h = 2.9, lit = 1, chimney = true, smoke = true, stoneBase = true, roofTint = 0xffffff,
} = {}) {
  const root = group(parent, x, y, z, ry);
  root.scale.setScalar(s);
  const b = getBase();
  const wood = matWood(ctx, 0x6b4c36, 'hut_wood');
  const woodDark = matWood(ctx, 0x3a2b21, 'hut_dark');
  const stone = matStone(ctx, 0x879089, 'hut_stone');
  // 石基
  put(root, boxGeo(w + 0.8, 0.5, d + 0.8, [3, 1]), stone, { y: 0.25, cast: ctx.shadow, recv: true });
  // 墙体
  put(root, boxGeo(w, h, d, [w / 1.7, h / 1.7]), wood, { y: 0.5 + h / 2, cast: ctx.shadow, recv: true });
  // 四角柱 + 腰枋
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) put(root, boxGeo(0.26, h + 0.12, 0.26), woodDark, { x: sx * (w / 2 - 0.04), y: 0.5 + h / 2, z: sz * (d / 2 - 0.04), cast: ctx.shadow });
  for (const sz of [-1, 1]) put(root, boxGeo(w + 0.28, 0.2, 0.28), woodDark, { y: 0.5 + h - 0.1, z: sz * (d / 2 - 0.02), cast: ctx.shadow });
  // 门（正面居中）
  put(root, boxGeo(1.36, 2.3, 0.12), woodDark, { y: 0.5 + 1.15, z: d / 2 + 0.05 });
  put(root, boxGeo(1.62, 0.16, 0.22), woodDark, { y: 0.5 + 2.36, z: d / 2 + 0.07, cast: ctx.shadow });
  for (const sx of [-1, 1]) put(root, boxGeo(0.14, 2.42, 0.2), woodDark, { x: sx * 0.78, y: 0.5 + 1.2, z: d / 2 + 0.06, cast: ctx.shadow });
  // 门缝暖光
  put(root, boxGeo(0.07, 1.9, 0.04), basic(ctx, 'hut_doorglow', { color: 0xffb45e, toneMapped: false }), { x: 0.34, y: 0.5 + 1.05, z: d / 2 + 0.12 });
  // 窗（正面两侧，暖光格窗）
  const winMat = M(ctx, 'hut_win', () => new THREE.MeshBasicMaterial({ map: b.latticeWarm, color: 0xffe2b8, toneMapped: false }));
  for (const sx of [-1, 1]) {
    const wx = sx * (w / 2 - 0.9), wy = 0.5 + 1.72, wz = d / 2 + 0.06;
    put(root, new THREE.PlaneGeometry(1.26, 1.16), winMat, { x: wx, y: wy, z: wz });
    put(root, boxGeo(1.42, 0.1, 0.14), woodDark, { x: wx, y: wy + 0.63, z: wz });
    put(root, boxGeo(1.42, 0.1, 0.14), woodDark, { x: wx, y: wy - 0.63, z: wz });
    put(root, boxGeo(0.1, 1.36, 0.14), woodDark, { x: wx + 0.68, y: wy, z: wz });
    put(root, boxGeo(0.1, 1.36, 0.14), woodDark, { x: wx - 0.68, y: wy, z: wz });
    if (lit > 0) addGlowSprite(ctx, root, { x: wx, y: wy, z: wz + 0.3, color: 0xffb968, size: 2.8, opacity: 0.32 * lit, pulse: 0.16, phase: wx, order: 6 });
  }
  // 侧窗
  const sideWin = M(ctx, 'hut_win2', () => new THREE.MeshBasicMaterial({ map: b.latticeWarmTall, color: 0xffe2b8, toneMapped: false }));
  for (const sx of [-1, 1]) {
    put(root, new THREE.PlaneGeometry(0.95, 1.2), sideWin, { x: sx * (w / 2 + 0.055), y: 0.5 + 1.72, z: 0.3, ry: sx * Math.PI / 2 });
    put(root, boxGeo(0.12, 1.36, 1.1), woodDark, { x: sx * (w / 2 + 0.04), y: 0.5 + 1.72, z: 0.3 });
  }
  // 屋顶
  addRoof(ctx, root, {
    x: 0, y: 0.5 + h + 0.02, z: 0, w: w + 1.9, d: d + 2.0, h: 1.95, rw: 3.1, lift: 0.82,
    tileColor: roofTint, ridgeColor: 0x3b4648, gold: true, finial: true, shadow: ctx.shadow, tileScale: 0.86,
  });
  // 门前台阶
  put(root, boxGeo(2.0, 0.2, 0.7), stone, { y: 0.1, z: d / 2 + 0.95, recv: true, cast: ctx.shadow });
  put(root, boxGeo(2.3, 0.14, 0.5), stone, { y: 0.07, z: d / 2 + 1.42, recv: true });
  // 檐下小灯
  const lampPos = wpos(x, y, z, ry, s, 1.05, 0.5 + h - 0.12, d / 2 + 0.55);
  put(root, boxGeo(0.05, 0.34, 0.05), woodDark, { x: 1.05, y: 0.5 + h - 0.2, z: d / 2 + 0.55 });
  // 烟囱
  let top = null;
  if (chimney) {
    put(root, boxGeo(0.62, 2.2, 0.62, [1, 2]), stone, { x: w / 2 - 1.15, y: 0.5 + h + 1.55, z: -d / 2 + 0.75, cast: ctx.shadow });
    put(root, boxGeo(0.82, 0.16, 0.82), stone, { x: w / 2 - 1.15, y: 0.5 + h + 2.72, cast: ctx.shadow });
    top = wpos(x, y, z, ry, s, w / 2 - 1.15, 0.5 + h + 2.85, -d / 2 + 0.75);
    if (smoke) addSmoke(ctx, parent, { x: top[0], y: top[1], z: top[2], count: 14, rise: 5.5, spread: 0.28, drift: [2.2, 0.5], size: [0.5, 2.8], color: '#c9cdc6', opacity: 0.24, speed: 0.085, seed: 23, wobble: 0.36 });
  }
  // 暖光
  if (lit > 0) {
    const lp = wpos(x, y, z, ry, s, 0, 2.4, d / 2 + 1.3);
    addPoint(ctx, parent, { x: lp[0], y: lp[1], z: lp[2], color: 0xffb469, intensity: 16 * lit, distance: 10, decay: 2, flicker: 0.12, phase: 0.8 });
  }
  root.userData.top = top;
  return root;
}

/* ------------------------------ 葫芦架 ------------------------------ */
export function addTrellis(ctx, parent, { x = 0, y = 0, z = 0, ry = 0, w = 4.0, d = 2.3, h = 2.65, s = 1, seed = 5 } = {}) {
  const root = group(parent, x, y, z, ry);
  root.scale.setScalar(s);
  const rnd = makeRng(seed * 19 + 5);
  const base = getBase();
  const wood = matWood(ctx, 0x59412f, 'trellis_wood');
  const woodDark = matWood(ctx, 0x3c2c21, 'trellis_dark');
  const stone = matStone(ctx, 0x8a938c, 'trellis_stone');
  // 四柱
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const px = sx * (w / 2 - 0.12), pz = sz * (d / 2 - 0.12);
    put(root, boxGeo(0.15, h, 0.15), wood, { x: px, y: h / 2, z: pz, cast: ctx.shadow });
    put(root, boxGeo(0.42, 0.2, 0.42), stone, { x: px, y: 0.1, z: pz, recv: true });
  }
  // 顶梁与横杆
  for (const sz of [-1, 1]) put(root, boxGeo(w + 0.34, 0.13, 0.13), woodDark, { y: h + 0.04, z: sz * (d / 2 - 0.12), cast: ctx.shadow });
  for (const px of [-w / 2 + 0.12, -w / 6, w / 6, w / 2 - 0.12]) put(root, boxGeo(0.11, 0.1, d + 0.34), wood, { x: px, y: h + 0.15, z: 0, cast: ctx.shadow });
  // 藤叶（垂挂的叶卡）
  const V = acc();
  for (let i = 0; i < 44; i++) {
    const sx = (rnd() - 0.5) * (w - 0.3);
    const sz = (rnd() - 0.5) * (d + 0.3);
    const yy = h + 0.1 - rnd() * (0.5 + rnd() * 1.0);
    const size = 0.5 + rnd() * 0.55;
    V.add(new THREE.PlaneGeometry(size, size * (0.8 + rnd() * 0.4)), [sx, yy, sz], [rnd() * 0.9 - 0.45, rnd() * Math.PI * 2, (rnd() - 0.5) * 0.9]);
  }
  // 几串垂藤
  for (let i = 0; i < 7; i++) {
    const sx = (rnd() - 0.5) * (w - 0.8);
    const sz = (rnd() > 0.5 ? 1 : -1) * (d / 2 + 0.05);
    const len = 0.8 + rnd() * 0.9;
    V.add(new THREE.PlaneGeometry(0.34, len), [sx, h + 0.05 - len / 2, sz], [0, rnd() * 0.5 - 0.25, (rnd() - 0.5) * 0.3]);
    for (let k = 0; k < 4; k++) V.add(new THREE.PlaneGeometry(0.42, 0.34), [sx + (rnd() - 0.5) * 0.24, h - 0.12 - k * (len / 4.4), sz + (rnd() - 0.5) * 0.14], [rnd() * 0.8 - 0.4, rnd() * Math.PI * 2, rnd() - 0.5]);
  }
  const leafMat = M(ctx, 'trellis_leaf', () => new THREE.MeshStandardMaterial({ map: base.leaf, color: 0xb9c98e, alphaTest: 0.34, side: THREE.DoubleSide, roughness: 1, metalness: 0 }));
  put(root, mergeGeoms(V.arr), leafMat, { cast: ctx.shadow });
  // 葫芦：青皮 + 干葫芦
  const G1 = acc(), G2 = acc(), cord = acc();
  const positions = [
    [-1.5, 1.95, 0.55], [-1.0, 1.62, -0.38], [-0.45, 1.9, 0.62], [0.1, 1.58, 0.2], [0.62, 1.96, -0.5],
    [1.05, 1.7, 0.5], [1.55, 2.02, -0.12], [-1.72, 1.68, -0.28], [0.35, 1.52, 0.7], [1.3, 1.66, -0.58],
  ];
  for (let i = 0; i < positions.length; i++) {
    const [lx, ly, lz] = positions[i];
    const dry = i % 3 === 2;
    const G = dry ? G2 : G1;
    const sc = 0.86 + rnd() * 0.4;
    const tilt = (rnd() - 0.5) * 0.5;
    G.add(new THREE.SphereGeometry(0.19, 12, 9), [lx, ly, lz], [tilt, rnd() * 3, tilt * 0.6], [sc, sc * 0.94, sc]);
    G.add(new THREE.SphereGeometry(0.115, 10, 8), [lx + Math.sin(tilt) * 0.06, ly + 0.22 * sc, lz], [tilt, rnd() * 3, tilt * 0.6], [sc, sc * 1.06, sc]);
    G.add(new THREE.CylinderGeometry(0.02, 0.03, 0.09, 6), [lx, ly + 0.35 * sc, lz], [0, 0, tilt * 0.4]);
    cord.add(new THREE.CylinderGeometry(0.012, 0.012, Math.max(0.05, h - ly - 0.3), 4), [lx, (h + ly + 0.25) / 2, lz]);
  }
  const g1m = std(ctx, 'gourd_green', { color: 0xa9ae66, roughness: 0.72, metalness: 0.02, emissive: 0x1a1c0a, emissiveIntensity: 0.2 });
  const g2m = std(ctx, 'gourd_dry', { color: 0xb58a52, roughness: 0.82, metalness: 0.0, emissive: 0x2a1c0c, emissiveIntensity: 0.2 });
  put(root, mergeGeoms(G1.arr), g1m, { cast: ctx.shadow });
  put(root, mergeGeoms(G2.arr), g2m, { cast: ctx.shadow });
  put(root, mergeGeoms(cord.arr), matDark(ctx, 0x4a3a2a, 'gourd_cord'), {});
  // 地上竹篮与药篓
  put(root, new THREE.CylinderGeometry(0.42, 0.34, 0.42, 12, 1, true), matWood(ctx, 0x9a8152, 'basket'), { x: 1.9, y: 0.21, z: 0.9, cast: ctx.shadow });
  put(root, new THREE.TorusGeometry(0.42, 0.035, 5, 14), matWood(ctx, 0x7a6540, 'basket2'), { x: 1.9, y: 0.42, z: 0.9, rx: Math.PI / 2 });
  return root;
}

/* ------------------------------ 晒药架 ------------------------------ */
export function addDryingRack(ctx, parent, { x = 0, y = 0, z = 0, ry = 0, w = 2.8, h = 2.15, s = 1, seed = 3 } = {}) {
  const root = group(parent, x, y, z, ry);
  root.scale.setScalar(s);
  const rnd = makeRng(seed * 13 + 7);
  const wood = matWood(ctx, 0x5c4432, 'rack_wood');
  const dark = matWood(ctx, 0x3c2d22, 'rack_dark');
  const bamboo = std(ctx, 'bamboo', { color: 0xb8a06a, roughness: 0.8, metalness: 0.02 });
  // 两组人字架
  for (const sx of [-1, 1]) {
    const px = sx * (w / 2);
    put(root, boxGeo(0.11, h + 0.1, 0.11), wood, { x: px, y: (h + 0.1) / 2, z: 0.34, rx: -0.2, cast: ctx.shadow });
    put(root, boxGeo(0.11, h + 0.1, 0.11), wood, { x: px, y: (h + 0.1) / 2, z: -0.34, rx: 0.2, cast: ctx.shadow });
  }
  // 横杆
  for (const [yy, zz] of [[1.5, 0.28], [1.82, 0.06], [2.08, -0.24]]) {
    put(root, new THREE.CylinderGeometry(0.038, 0.038, w + 0.55, 7), wood, { y: yy, z: zz, rz: Math.PI / 2, cast: ctx.shadow });
  }
  // 竹匾（晾晒草药）
  const trayMat = std(ctx, 'tray_bamboo', { color: 0xb59c68, roughness: 0.85, metalness: 0.0 });
  const trayPos = [[-0.9, 1.6, 0.36], [0.86, 1.5, 0.4]];
  for (const [tx, ty, tz] of trayPos) {
    const g = group(root, tx, ty, tz);
    g.rotation.set(0.26, rnd() * 0.5, 0.1);
    put(g, new THREE.CylinderGeometry(0.46, 0.42, 0.06, 16), trayMat, { cast: ctx.shadow });
    put(g, new THREE.TorusGeometry(0.46, 0.035, 5, 18), dark, { rx: Math.PI / 2, y: 0.03 });
    // 药草堆
    const H = acc();
    for (let i = 0; i < 16; i++) {
      const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * 0.36;
      H.add(new THREE.IcosahedronGeometry(0.07 + rnd() * 0.05, 0), [Math.cos(a) * r, 0.07 + rnd() * 0.06, Math.sin(a) * r], [rnd() * 3, rnd() * 3, rnd() * 3], [1.2, 0.55, 1.2]);
    }
    const herbMat = std(ctx, 'drying_herb', { color: 0x7f8a4c, roughness: 0.96, metalness: 0, emissive: 0x14160a, emissiveIntensity: 0.35 });
    put(g, mergeGeoms(H.arr), herbMat, {});
    // 吊绳
    put(root, new THREE.CylinderGeometry(0.012, 0.012, 0.24, 4), dark, { x: tx, y: ty + 0.26, z: tz });
  }
  // 悬挂药束
  const B = acc();
  const bundles = [[-1.24, 1.96, 0.02], [-0.3, 1.9, -0.1], [0.36, 2.0, -0.16], [1.12, 1.92, -0.08], [-1.62, 1.88, 0.04], [1.64, 1.86, 0.02]];
  for (const [bx, by, bz] of bundles) {
    const len = 0.42 + rnd() * 0.28;
    B.add(new THREE.CylinderGeometry(0.02, 0.09, len, 6), [bx, by - len / 2 - 0.06, bz], [0, rnd() * 3, 0]);
    B.add(new THREE.ConeGeometry(0.09, 0.3, 6), [bx, by - len - 0.2, bz], [Math.PI + (rnd() - 0.5) * 0.2, 0, 0]);
    B.add(new THREE.CylinderGeometry(0.011, 0.011, 0.14, 4), [bx, by + 0.02, bz]);
  }
  put(root, mergeGeoms(B.arr), std(ctx, 'bundle_herb', { color: 0x8c8a55, roughness: 0.95, metalness: 0, emissive: 0x15150a, emissiveIntensity: 0.3 }), { cast: ctx.shadow });
  // 脚边小药罐
  put(root, new THREE.SphereGeometry(0.24, 12, 10), std(ctx, 'jar_ceramic', { color: 0x5c6a66, roughness: 0.55, metalness: 0.1 }), { x: -1.5, y: 0.22, z: 0.66, s: [1, 1.05, 1], cast: ctx.shadow });
  put(root, new THREE.CylinderGeometry(0.13, 0.15, 0.1, 10), matDark(ctx, 0x2a2622, 'jar_lid'), { x: -1.5, y: 0.48, z: 0.66 });
  return root;
}

/* ------------------------------ 药圃（三垄） ------------------------------ */
export function addHerbBed(ctx, parent, { x = 0, y = 0, z = 0, ry = 0, w = 2.4, d = 5.4, rows = 3, seed = 1, glow = true } = {}) {
  const root = group(parent, x, y, z, ry);
  const rnd = makeRng(seed * 31 + 9);
  const base = getBase();
  const stone = matStone(ctx, 0x7f8a83, 'bedstone');
  const soil = std(ctx, 'bedsoil', { color: 0x4a3b2c, roughness: 1, metalness: 0, map: base.stone });
  // 石边
  const edge = 0.12;
  put(root, boxGeo(edge, 0.24, d + 0.3), stone, { x: -w / 2 - edge / 2, y: 0.1, recv: true });
  put(root, boxGeo(edge, 0.24, d + 0.3), stone, { x: w / 2 + edge / 2, y: 0.1, recv: true });
  put(root, boxGeo(w + edge * 2, 0.24, edge), stone, { y: 0.1, z: d / 2 + edge / 2, recv: true });
  put(root, boxGeo(w + edge * 2, 0.24, edge), stone, { y: 0.1, z: -d / 2 - edge / 2, recv: true });
  // 土垄
  const rowW = w / rows;
  const G = acc(), F = acc(), Glow = [];
  for (let r = 0; r < rows; r++) {
    const cx = -w / 2 + (r + 0.5) * rowW;
    const rowKind = r % 3;
    put(root, boxGeo(rowW - 0.26, 0.2, d - 0.25, [1, 3]), soil, { x: cx, y: 0.11, recv: true });
    const count = Math.floor((d - 0.5) / 0.36);
    for (let i = 0; i < count; i++) {
      const pz = -d / 2 + 0.34 + i * 0.36 + (rnd() - 0.5) * 0.12;
      const px = cx + (rnd() - 0.5) * (rowW - 0.62);
      const hh = 0.34 + rnd() * 0.26;
      // 叶卡（十字交叉）
      for (let k = 0; k < 2; k++) {
        const g = new THREE.PlaneGeometry(0.44 + rnd() * 0.18, hh + 0.2);
        g.translate(0, (hh + 0.2) / 2, 0);
        G.add(g, [px, 0.2, pz], [0.1 * (rnd() - 0.5), rnd() * Math.PI + k * Math.PI / 2, 0.12 * (rnd() - 0.5)]);
      }
      // 花穗 / 嫩芽
      if (rnd() > 0.55) {
        F.add(new THREE.SphereGeometry(0.05 + rnd() * 0.03, 6, 5), [px + (rnd() - 0.5) * 0.12, 0.2 + hh + 0.12 + rnd() * 0.1, pz + (rnd() - 0.5) * 0.12], null, [1, 1.3, 1]);
        if (rowKind === 2) Glow.push([px, 0.2 + hh + 0.16, pz]);
      }
    }
  }
  const leafMat = M(ctx, 'herb_leaf', () => new THREE.MeshStandardMaterial({ map: base.grass, color: 0xa7c486, alphaTest: 0.3, side: THREE.DoubleSide, roughness: 1, metalness: 0, emissive: 0x0e1408, emissiveIntensity: 0.35 }));
  const flowerMat = std(ctx, 'herb_flower', { color: 0xd9cba8, roughness: 0.8, metalness: 0, emissive: 0x3a3220, emissiveIntensity: 0.5 });
  put(root, mergeGeoms(G.arr), leafMat, { cast: ctx.shadow, recv: false });
  put(root, mergeGeoms(F.arr), flowerMat, {});
  if (glow) {
    for (let i = 0; i < Math.min(3, Glow.length); i++) {
      const p = Glow[i];
      addGlowSprite(ctx, root, { x: p[0], y: p[1], z: p[2], color: 0xa8e8c0, size: 0.75, opacity: 0.5, pulse: 0.3, phase: i * 1.7, order: 5 });
    }
  }
  return root;
}

/* ------------------------------ 断碑（刻名） ------------------------------ */
function drawSteleTex(names) {
  const W = 256, H = 640;
  const c = mkCanvas(W, H), ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#414b48');
  g.addColorStop(0.5, '#38423f');
  g.addColorStop(1, '#2c3432');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  const rnd = makeRng(77);
  for (let i = 0; i < 240; i++) {
    const x = rnd() * W, y = rnd() * H, r = 1 + rnd() * 8;
    ctx.fillStyle = rnd() > 0.5 ? `rgba(200,205,190,${0.02 + rnd() * 0.05})` : `rgba(10,14,12,${0.05 + rnd() * 0.1})`;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }
  // 苔与雨痕
  for (let i = 0; i < 26; i++) {
    const x = rnd() * W, y = rnd() * H * 0.5;
    ctx.strokeStyle = `rgba(20,26,20,${0.12 + rnd() * 0.16})`;
    ctx.lineWidth = 1 + rnd() * 2;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (rnd() - 0.5) * 10, y + 40 + rnd() * 160); ctx.stroke();
  }
  for (let i = 0; i < 40; i++) {
    const x = rnd() * W, y = H - rnd() * 90;
    ctx.fillStyle = `rgba(70,96,58,${0.15 + rnd() * 0.3})`;
    ctx.beginPath(); ctx.arc(x, y, 4 + rnd() * 14, 0, 7); ctx.fill();
  }
  // 刻名：竖排，自右向左
  const cols = 4, perCol = 3;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '600 42px "Lingxu Serif","Noto Serif SC","Songti SC","STSong","SimSun",serif';
  for (let cidx = 0; cidx < cols; cidx++) {
    const cx = W - 50 - cidx * 52;
    for (let k = 0; k < perCol; k++) {
      const name = names[(cidx * perCol + k) % names.length];
      const cy = 92 + k * 150;
      ctx.fillStyle = 'rgba(8,10,9,0.85)';
      ctx.fillText(name, cx + 2, cy + 2);
      ctx.fillStyle = 'rgba(214,201,168,0.68)';
      ctx.fillText(name, cx, cy);
    }
  }
  // 裂纹
  ctx.strokeStyle = 'rgba(8,10,9,0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 60); ctx.lineTo(60, 90); ctx.lineTo(96, 80); ctx.lineTo(130, 120); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(210, 0); ctx.lineTo(190, 60); ctx.lineTo(220, 100); ctx.stroke();
  // 底部暗
  const fg = ctx.createLinearGradient(0, H * 0.72, 0, H);
  fg.addColorStop(0, 'rgba(0,0,0,0)');
  fg.addColorStop(1, 'rgba(6,10,9,0.75)');
  ctx.fillStyle = fg; ctx.fillRect(0, 0, W, H);
  return c;
}

export function addStele(ctx, parent, { x = 0, y = 0, z = 0, ry = 0, tilt = 0.1, h = 2.5, w = 1.05, names = ['陆青崖', '沈无咎', '柳三更', '白露', '顾长风', '谢无衣', '陈拾', '阿蘅', '周衍', '苏晚', '闻人渡', '小满'], seed = 1, text = true } = {}) {
  const root = group(parent, x, y, z, ry);
  const stone = matStone(ctx, 0x69736f, 'stele_stone');
  const cliff = matCliff(ctx, 0x5e6965, 'stele_cliff');
  // 基座
  put(root, boxGeo(w + 0.62, 0.32, 0.78, [2, 1]), stone, { y: 0.16, cast: ctx.shadow, recv: true });
  put(root, boxGeo(w + 0.34, 0.2, 0.6, [2, 1]), stone, { y: 0.42, cast: ctx.shadow, recv: true });
  const slab = group(root, 0, 0.52, 0);
  slab.rotation.x = tilt;
  slab.rotation.z = tilt * 0.7;
  const bodyH = h * 0.78;
  put(slab, boxGeo(w, bodyH, 0.26, [1.2, 2.4]), stone, { y: bodyH / 2, cast: ctx.shadow, recv: true });
  if (text) {
    const tex = makeTex(drawSteleTex(names), { wrap: 'clamp', shared: false, aniso: 8 });
    const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92, metalness: 0.02, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.1 });
    put(slab, new THREE.PlaneGeometry(w * 0.94, bodyH * 0.96), mat, { y: bodyH / 2, z: 0.136 });
  }
  // 断口：斜跌的碎块
  put(slab, boxGeo(w * 0.86, 0.36, 0.24), cliff, { x: -0.1, y: bodyH + 0.12, z: 0.02, rx: 0.22, rz: -0.16, cast: ctx.shadow });
  put(slab, boxGeo(w * 0.5, 0.3, 0.22), cliff, { x: 0.24, y: bodyH + 0.06, z: -0.06, rx: 0.1, rz: 0.3, cast: ctx.shadow });
  // 脚边碎石与苔
  put(root, new THREE.IcosahedronGeometry(0.34, 1), cliff, { x: 0.72, y: 0.14, z: 0.5, s: [1.1, 0.55, 0.9], recv: true });
  put(root, new THREE.IcosahedronGeometry(0.24, 1), cliff, { x: -0.78, y: 0.1, z: 0.42, s: [1.2, 0.5, 0.9], recv: true });
  return root;
}

/* ------------------------------ 灵芝 / 发光菌 ------------------------------ */
export function addLingzhi(ctx, parent, { x = 0, y = 0, z = 0, count = 6, seed = 1, s = 1, glow = 1, color = 0x9fe6c8 } = {}) {
  const root = group(parent, x, y, z);
  const rnd = makeRng(seed * 37 + 3);
  const capMat = std(ctx, 'lingzhi_cap', { color: 0x7fbfa8, roughness: 0.42, metalness: 0.05, emissive: 0x4fd6b4, emissiveIntensity: 1.15 });
  const stemMat = std(ctx, 'lingzhi_stem', { color: 0xd6e2c8, roughness: 0.8, metalness: 0, emissive: 0x2a3a2c, emissiveIntensity: 0.35 });
  const C = acc(), S = acc();
  for (let i = 0; i < count; i++) {
    const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * 0.62;
    const px = Math.cos(a) * r, pz = Math.sin(a) * r;
    const sc = (0.75 + rnd() * 0.65) * s;
    const hgt = (0.16 + rnd() * 0.2) * sc;
    const yaw = rnd() * Math.PI * 2;
    const tx = (rnd() - 0.5) * 0.5;
    S.add(new THREE.CylinderGeometry(0.035 * sc, 0.055 * sc, hgt, 6), [px, hgt / 2, pz], [tx * 0.4, 0, 0]);
    C.add(new THREE.SphereGeometry(0.17, 12, 8), [px + tx * 0.12, hgt + 0.02, pz], [tx * 0.3, yaw, 0], [sc * 1.3, sc * 0.34, sc * 1.02]);
    C.add(new THREE.SphereGeometry(0.1, 10, 6), [px + tx * 0.3, hgt + 0.045, pz + 0.02], null, [sc, sc * 0.32, sc]);
  }
  put(root, mergeGeoms(S.arr), stemMat, {});
  put(root, mergeGeoms(C.arr), capMat, {});
  if (glow > 0) {
    addGlowSprite(ctx, root, { x: 0, y: 0.34 * s, z: 0, color, size: 2.3 * s, opacity: 0.34 * glow, pulse: 0.34, phase: seed * 1.3, order: 6 });
    addGlowSprite(ctx, root, { x: 0, y: 0.3 * s, z: 0, color: 0xe8fff2, size: 0.9 * s, opacity: 0.36 * glow, pulse: 0.4, phase: seed * 2.1, order: 7 });
    ctx.anims.push((t) => { capMat.emissiveIntensity = 0.95 + 0.35 * Math.sin(t * 1.3 + seed); });
  }
  return root;
}

/* ------------------------------ 拱桥（木，可走） ------------------------------ */
export function addArchBridge(ctx, parent, { x0, z0, x1, z1, width = 2.3, y0 = 0.06, y1 = 0.06, arch = 0.62, railH = 0.92, mat, seed = 1 } = {}) {
  const dx = x1 - x0, dz = z1 - z0;
  const len = Math.hypot(dx, dz);
  const ry = Math.atan2(-dz, dx);
  const root = group(parent, x0, y0, z0, ry);
  const wood = mat || matWood(ctx, 0x5a4130, 'bridgewood');
  const woodDark = matWood(ctx, 0x3a2c21, 'bridge_dark');
  const rnd = makeRng(seed * 17 + 11);
  const yAt = (t) => arch * Math.sin(Math.PI * clamp(t, 0, 1)) + (y1 - y0) * t;
  const slopeAt = (t) => {
    const e = 0.02;
    return Math.atan2(yAt(Math.min(1, t + e)) - yAt(Math.max(0, t - e)), (Math.min(1, t + e) - Math.max(0, t - e)) * len);
  };
  // 桥板
  const n = Math.max(6, Math.round(len / 0.46));
  const segLen = len / n;
  const P = acc();
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    P.add(boxGeo(segLen * 0.92, 0.1, width + (rnd() - 0.5) * 0.16), [(i + 0.5) * segLen, yAt(t), 0], [0, 0, slopeAt(t)]);
  }
  put(root, mergeGeoms(P.arr), wood, { cast: ctx.shadow, recv: true });
  // 边梁
  const B = acc();
  for (const sz of [-1, 1]) {
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      B.add(boxGeo(segLen * 1.06, 0.26, 0.16), [(i + 0.5) * segLen, yAt(t) - 0.16, sz * (width / 2 - 0.08)], [0, 0, slopeAt(t)]);
    }
  }
  put(root, mergeGeoms(B.arr), woodDark, { cast: ctx.shadow });
  // 栏杆：立柱 + 扶手 + 中横
  const R = acc();
  const npost = Math.max(2, Math.round(len / 1.5));
  for (const sz of [-1, 1]) {
    for (let i = 0; i <= npost; i++) {
      const t = i / npost;
      const px = t * len;
      R.add(boxGeo(0.11, railH + 0.14, 0.11), [px, yAt(t) + (railH + 0.14) / 2, sz * (width / 2 - 0.08)]);
    }
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      R.add(boxGeo(segLen * 1.08, 0.09, 0.12), [(i + 0.5) * segLen, yAt(t) + railH, sz * (width / 2 - 0.08)], [0, 0, slopeAt(t)]);
      R.add(boxGeo(segLen * 1.08, 0.06, 0.08), [(i + 0.5) * segLen, yAt(t) + railH * 0.5, sz * (width / 2 - 0.08)], [0, 0, slopeAt(t)]);
    }
  }
  put(root, mergeGeoms(R.arr), wood, { cast: ctx.shadow });
  // 桥墩
  for (const t of [0.16, 0.84]) {
    for (const sz of [-1, 1]) {
      put(root, boxGeo(0.2, 1.5, 0.2), woodDark, { x: t * len, y: yAt(t) - 1.0, z: sz * (width / 2 - 0.2), cast: ctx.shadow });
    }
    put(root, boxGeo(0.18, 0.18, width), woodDark, { x: t * len, y: yAt(t) - 0.34 });
  }
  // 桥头石墩
  for (const t of [0, 1]) for (const sz of [-1, 1]) put(root, boxGeo(0.34, 0.38, 0.34), matStone(ctx, 0x879089, 'bridge_stone'), { x: t * len, y: yAt(t) + 0.02, z: sz * (width / 2), cast: ctx.shadow });
  root.userData = { len, yAt, x0, z0, x1, z1, arch, y0, ry };
  return { root, len, yAt, x0, z0, x1, z1 };
}

/* ------------------------------ 檐角风铃 ------------------------------ */
export function addWindChime(ctx, parent, { x = 0, y = 0, z = 0, s = 1, count = 5, len = 0.52, color = 0xd8b678, ry = 0, phase = 0 } = {}) {
  const root = group(parent, x, y, z, ry);
  root.scale.setScalar(s);
  const b = getBase();
  const cord = matDark(ctx, 0x2a211a, 'chime_cord');
  const tubeMat = std(ctx, 'chime_tube', { color: 0xc9b588, roughness: 0.34, metalness: 0.85, emissive: 0x3a2c14, emissiveIntensity: 0.55 });
  put(root, new THREE.TorusGeometry(0.09, 0.018, 6, 12), matGold(ctx), { y: 0, rx: Math.PI / 2 });
  put(root, new THREE.CylinderGeometry(0.012, 0.012, 0.16, 5), cord, { y: -0.09 });
  put(root, new THREE.CylinderGeometry(0.024, 0.024, 0.1, 6), matGold(ctx), { y: -0.2 });
  put(root, new THREE.CylinderGeometry(0.008, 0.008, 0.3, 4), cord, { y: -0.38 });
  // 铃管
  const T = acc();
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const rr = 0.13 + (i % 2) * 0.035;
    const ll = len * (0.72 + 0.5 * Math.abs(Math.sin(i * 1.9 + 0.4)));
    T.add(new THREE.CylinderGeometry(0.017, 0.017, ll, 6), [Math.cos(a) * rr, -0.24 - ll / 2, Math.sin(a) * rr]);
    T.add(new THREE.CylinderGeometry(0.006, 0.006, 0.18, 4), [Math.cos(a) * rr, -0.2, Math.sin(a) * rr]);
  }
  put(root, mergeGeoms(T.arr), tubeMat, { cast: false });
  // 铃舌
  put(root, new THREE.SphereGeometry(0.045, 8, 6), matGold(ctx), { y: -0.68 });
  // 金饰小光点
  addGlowSprite(ctx, root, { x: 0, y: -0.32, z: 0, color: 0xffe2ac, size: 0.6, opacity: 0.3, pulse: 0.5, phase, order: 6 });
  ctx.anims.push((t) => {
    root.rotation.z = 0.08 * Math.sin(t * 1.35 + phase) + 0.035 * Math.sin(t * 2.7 + phase * 1.7);
    root.rotation.x = 0.05 * Math.sin(t * 1.05 + phase * 0.6);
  });
  return root;
}
