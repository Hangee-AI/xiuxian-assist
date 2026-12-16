/* 《灵墟 · 云游》world：一图三程（山门·云阶 / 剑冢·万剑 / 后山·三界门）
 * 每程独立 Scene：可变形地形（heightfield + 顶点色烧痕）+ 风吹草（instanced，被玩家推开）
 * + 水 + 云海 + 山环 + shijing 构件（牌坊/剑/灯/塔/碑/松/链）+ 可击碎物件。 */
import * as THREE from 'three';
import { clamp, lerp, smoothstep, fbm, makeRng, getBase } from '../shijing/tex.js';
import * as K from '../shijing/kit.js';
import * as P from '../shijing/props.js';
import * as FX from '../shijing/fx.js';

export const ROUTE_INFO = [
  { id: 'gate', ch: '壹', name: '山门 · 云阶', sub: '石阶自云里下来，人自石阶上进去。' },
  { id: 'sword', ch: '贰', name: '剑冢 · 万剑', sub: '千百柄剑插在土里，都在等一个能拔它们的人。' },
  { id: 'backhill', ch: '叁', name: '后山 · 三界门', sub: '三界门径并立在山坳里，风从三道门里各走各的。' },
];

const SIZE = 360, SEG = 128, HALF = SIZE / 2, CELL = SIZE / SEG, G = SEG + 1;
const LANDING = { x: 0, z: 22, r: 8.5 };

const PAL = {
  gate: {
    grassA: new THREE.Color('#3f5140'), grassB: new THREE.Color('#6d8156'), rock: new THREE.Color('#6d7a74'),
    rockD: new THREE.Color('#47565a'), slab: new THREE.Color('#8d9086'), scorch: new THREE.Color('#241f1b'),
  },
  sword: {
    grassA: new THREE.Color('#4c4a3d'), grassB: new THREE.Color('#7c7556'), rock: new THREE.Color('#6a6c66'),
    rockD: new THREE.Color('#43474a'), slab: new THREE.Color('#8a857a'), scorch: new THREE.Color('#1f1b18'),
  },
  backhill: {
    grassA: new THREE.Color('#32453b'), grassB: new THREE.Color('#5b7053'), rock: new THREE.Color('#5b6a66'),
    rockD: new THREE.Color('#384546'), slab: new THREE.Color('#7f847c'), scorch: new THREE.Color('#171b1c'),
  },
};

/* 每程基础地形（解析函数；烘焙进 heightfield） */
function baseHeight(rid, x, z) {
  if (rid === 'gate') {
    let h = fbm(x * 0.016, z * 0.016, 4, 11) * 3.4 - 1.2;
    const flat = (1 - smoothstep(9, 19, Math.abs(x))) * (1 - smoothstep(4, 12, -z)) * (1 - smoothstep(22, 36, z));
    h = lerp(h, 0.45, flat);
    h += smoothstep(20, 70, Math.abs(x)) * 18 * (0.55 + 0.45 * fbm(x * 0.03, z * 0.03, 3, 3));
    h += smoothstep(8, 66, -z) * 24 * (0.5 + 0.5 * fbm(x * 0.022, z * 0.022, 3, 7));
    h -= smoothstep(30, 82, z) * 32;
    h += smoothstep(120, 178, Math.max(Math.abs(x), Math.abs(z))) * 34;
    return h;
  }
  if (rid === 'sword') {
    let h = fbm(x * 0.018, z * 0.018, 4, 21) * 3.2 - 0.6;
    const r = Math.hypot(x, z + 20);
    h += (1 - smoothstep(3, 24, r)) * 2.6;
    h += smoothstep(64, 132, Math.max(Math.abs(x), Math.abs(z + 10))) * 22 * (0.5 + 0.5 * fbm(x * 0.02, z * 0.02, 3, 5));
    h -= smoothstep(34, 84, z) * 22;
    return h;
  }
  // backhill
  let h = fbm(x * 0.02, z * 0.02, 4, 31) * 3.0;
  h += smoothstep(22, 80, Math.abs(x)) * 20 * (0.6 + 0.4 * fbm(x * 0.025, z * 0.025, 3, 9));
  h += smoothstep(16, 66, -(z + 4)) * 24;
  const flatG = (1 - smoothstep(10, 18, Math.abs(x))) * (1 - smoothstep(10, 20, -z)) * (1 - smoothstep(0, 8, z));
  h = lerp(h, 1.2, flatG);
  const flatL = (1 - smoothstep(7, 15, Math.abs(x))) * (1 - smoothstep(5, 13, Math.abs(z - 22)));
  h = lerp(h, 2.4, flatL);
  const pr = Math.hypot(x, z + 36);
  h = lerp(h, -2.6, 1 - smoothstep(8, 26, pr));
  h -= smoothstep(36, 86, z) * 18;
  h += smoothstep(120, 178, Math.max(Math.abs(x), Math.abs(z))) * 30;
  return h;
}

/* 地形贴图（中性灰噪点，乘顶点色） */
function terrainTexture() {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const g = c.getContext('2d');
  const img = g.createImageData(128, 128);
  const rnd = makeRng(91);
  for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {
    const i = (y * 128 + x) * 4;
    const v = 205 + Math.floor((fbm(x * 0.09, y * 0.09, 3, 3) * 0.5 + 0.5) * 42 + (rnd() - 0.5) * 10);
    img.data[i] = img.data[i + 1] = img.data[i + 2] = clamp(v, 150, 255);
    img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/* 草叶贴图（透明底、灰度渐变，颜色由实例色与光照着色） */
function grassTexture() {
  const c = document.createElement('canvas');
  c.width = 64; c.height = 96;
  const g = c.getContext('2d');
  const rnd = makeRng(77);
  for (let i = 0; i < 9; i++) {
    const bx = 8 + rnd() * 48;
    const tipx = bx + (rnd() - 0.5) * 28;
    const hgt = 44 + rnd() * 46;
    const wdt = 2.0 + rnd() * 2.4;
    const grd = g.createLinearGradient(0, 96, 0, 96 - hgt);
    grd.addColorStop(0, 'rgba(112,112,112,0.95)');
    grd.addColorStop(0.55, 'rgba(190,190,190,0.95)');
    grd.addColorStop(1, 'rgba(255,255,255,0.92)');
    g.fillStyle = grd;
    g.beginPath();
    g.moveTo(bx - wdt, 96);
    g.quadraticCurveTo(bx - wdt * 0.4, 96 - hgt * 0.55, tipx, 96 - hgt);
    g.quadraticCurveTo(bx + wdt * 0.5, 96 - hgt * 0.5, bx + wdt, 96);
    g.closePath();
    g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  return t;
}

/* 地形：heightfield + 顶点色 + 弹坑 */
function makeTerrain(rid, scene, shadow) {
  const geo = new THREE.PlaneGeometry(SIZE, SIZE, SEG, SEG);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  const H = new Float32Array(G * G);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const gi = Math.round((x + HALF) / CELL), gj = Math.round((z + HALF) / CELL);
    const h = baseHeight(rid, x, z);
    pos.setY(i, h);
    H[gj * G + gi] = h;
  }
  geo.computeVertexNormals();
  // 顶点色
  const colors = new Float32Array(pos.count * 3);
  const pal = PAL[rid];
  const cTmp = new THREE.Color();
  const rnd = makeRng(rid === 'gate' ? 101 : rid === 'sword' ? 202 : 303);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i), h = pos.getY(i);
    const gi = Math.round((x + HALF) / CELL), gj = Math.round((z + HALF) / CELL);
    const hl = H[gj * G + Math.max(0, gi - 1)], hr = H[gj * G + Math.min(SEG, gi + 1)];
    const hd = H[Math.max(0, gj - 1) * G + gi], hu = H[Math.min(SEG, gj + 1) * G + gi];
    const slope = Math.hypot((hr - hl) / (2 * CELL), (hu - hd) / (2 * CELL));
    const n = fbm(x * 0.05, z * 0.05, 3, 5);
    cTmp.copy(pal.grassA).lerp(pal.grassB, clamp(0.5 + 0.5 * n, 0, 1));
    cTmp.lerp(pal.rock, smoothstep(0.5, 1.25, slope + h / 70) * 0.85);
    if (slope > 1.35) cTmp.lerp(pal.rockD, 0.5);
    if (h < -1.6) cTmp.lerp(pal.rockD, 0.35);
    // 路 / 台地
    let slabW = 0;
    if (rid === 'gate') {
      if (Math.abs(x) < 3.4 && z > 9.4 && z < 44) slabW = 0.72;
      if (Math.abs(x) < 8.8 && z > -6 && z < 9.4) slabW = 1;
    } else if (rid === 'backhill') {
      if (Math.hypot(x, z - 22) < 7.2) slabW = 0.85;
      if (Math.abs(x) < 3.2 && z > 27 && z < 48) slabW = 0.6;
      if (Math.abs(x) < 10.4 && z > -13 && z < 2.5) slabW = 0.75;
    }
    if (slabW > 0) cTmp.lerp(pal.slab, slabW);
    const shade = 0.9 + rnd() * 0.18;
    colors[i * 3] = cTmp.r * shade;
    colors[i * 3 + 1] = cTmp.g * shade;
    colors[i * 3 + 2] = cTmp.b * shade;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true, roughness: 0.97, metalness: 0.0, map: terrainTexture(),
  });
  mat.map.repeat.set(26, 26);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = shadow;
  mesh.castShadow = false;
  scene.add(mesh);

  function heightAt(x, z) {
    const fx = clamp((x + HALF) / CELL, 0, SEG - 0.0001), fz = clamp((z + HALF) / CELL, 0, SEG - 0.0001);
    const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j;
    const ha = H[j * G + i], hb = H[j * G + i + 1], hc = H[(j + 1) * G + i], hd2 = H[(j + 1) * G + i + 1];
    return lerp(lerp(ha, hb, u), lerp(hc, hd2, u), v);
  }

  const scorch = PAL[rid].scorch.clone();
  function crater(x, z, r, depth, o = {}) {
    const tint = o.tint === 'gold' ? new THREE.Color('#3a2a1a') : o.tint === 'cyan' ? new THREE.Color('#1f2c30') : scorch;
    const reach = r + 3.2;
    const i0 = Math.max(0, Math.floor((x - reach + HALF) / CELL));
    const i1 = Math.min(SEG, Math.ceil((x + reach + HALF) / CELL));
    const j0 = Math.max(0, Math.floor((z - reach + HALF) / CELL));
    const j1 = Math.min(SEG, Math.ceil((z + reach + HALF) / CELL));
    const cAttr = geo.attributes.color;
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        const vi = j * G + i;
        const wx = -HALF + i * CELL, wz = -HALF + j * CELL;
        const d = Math.hypot(wx - x, wz - z);
        if (d > reach) continue;
        const f = 1 - smoothstep(0, reach, d);
        const df = Math.pow(f, 1.35);
        H[vi] -= depth * df;
        pos.setY(vi, H[vi]);
        const k = clamp(df * 0.78, 0, 1);
        cAttr.setXYZ(vi,
          lerp(cAttr.getX(vi), tint.r, k),
          lerp(cAttr.getY(vi), tint.g, k),
          lerp(cAttr.getZ(vi), tint.b, k));
      }
    }
    pos.needsUpdate = true;
    cAttr.needsUpdate = true;
    geo.computeVertexNormals();
  }

  return { mesh, geo, heightAt, crater, H };
}

/* 草：InstancedMesh + onBeforeCompile 风吹/被玩家推开 */
function makeGrass(rid, scene, terrain, shadow, fog) {
  const rnd = makeRng(rid === 'gate' ? 11 : rid === 'sword' ? 22 : 33);
  const spots = [];
  let tries = 0;
  while (spots.length < 5400 && tries < 30000) {
    tries++;
    let x, z;
    if (rid === 'gate') { x = (rnd() * 2 - 1) * 44; z = -4 + rnd() * 58; }
    else if (rid === 'sword') { x = (rnd() * 2 - 1) * 48; z = -46 + rnd() * 92; }
    else { x = (rnd() * 2 - 1) * 46; z = -30 + rnd() * 80; }
    const h = terrain.heightAt(x, z);
    if (h < -3.2) continue;
    if (rid === 'gate' && Math.abs(x) < 9.4 && z > -3 && z < 14) continue;
    if (rid === 'gate' && Math.abs(x) < 4.0 && z > 8 && z < 44) continue;
    if (rid === 'sword' && Math.hypot(x, z + 20) < 6) continue;
    if (rid === 'backhill' && Math.abs(x) < 11 && z > -13 && z < 3.5) continue;
    if (rid === 'backhill' && Math.hypot(x, z - 22) < 7.4) continue;
    if (rid === 'backhill' && Math.hypot(x, z + 36) < 24) continue;
    spots.push([x, h, z]);
  }
  const base = new THREE.PlaneGeometry(0.95, 1.0);
  base.translate(0, 0.5, 0);
  // 加一个全白 color 属性（配合 vertexColors + instanceColor）
  const cnt = base.attributes.position.count;
  base.setAttribute('color', new THREE.BufferAttribute(new Float32Array(cnt * 3).fill(1), 3));
  const mat = new THREE.MeshLambertMaterial({
    map: grassTexture(), alphaTest: 0.32, side: THREE.DoubleSide, transparent: false, vertexColors: true,
  });
  const uTime = { value: 0 }, uPlayer = { value: new THREE.Vector3(0, 0, 0) };
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = uTime;
    sh.uniforms.uPlayer = uPlayer;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uTime;\nuniform vec3 uPlayer;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        {
          vec3 iPos = instanceMatrix[3].xyz;
          float bend = clamp(position.y, 0.0, 1.0);
          bend *= bend;
          float ph = iPos.x * 0.31 + iPos.z * 0.27;
          float w = sin(uTime * 1.6 + ph) * 0.6 + sin(uTime * 2.7 + ph * 1.7) * 0.4;
          transformed.x += bend * (0.10 + 0.17 * w);
          transformed.z += bend * (0.07 * sin(uTime * 1.2 + ph * 0.7));
          vec2 d = iPos.xz - uPlayer.xz;
          float dist = length(d);
          float push = smoothstep(8.0, 1.4, dist);
          transformed.xz += normalize(d + vec2(0.001)) * (push * 1.15 * bend);
        }`);
  };
  mat.customProgramCacheKey = () => 'yj-grass';
  const mesh = new THREE.InstancedMesh(base, mat, spots.length);
  mesh.frustumCulled = false;
  mesh.receiveShadow = shadow;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
  const col = new THREE.Color();
  const palA = rid === 'gate' ? new THREE.Color('#5c7046') : rid === 'sword' ? new THREE.Color('#7a7350') : new THREE.Color('#3f5a49');
  const palB = rid === 'gate' ? new THREE.Color('#9aa86a') : rid === 'sword' ? new THREE.Color('#a99a68') : new THREE.Color('#7e9468');
  for (let i = 0; i < spots.length; i++) {
    const [x, h, z] = spots[i];
    const sc = 0.75 + rnd() * 0.95, sy = 0.55 + rnd() * 0.9;
    p.set(x, h - 0.04, z); s.set(sc * (rnd() < 0.5 ? -1 : 1), sy, 1);
    m.compose(p, q.identity(), s);
    mesh.setMatrixAt(i, m);
    col.copy(palA).lerp(palB, rnd()).multiplyScalar(0.8 + rnd() * 0.35);
    mesh.setColorAt(i, col);
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  scene.add(mesh);
  return { mesh, uTime, uPlayer };
}

/* 一朵石灯（可击碎用）：group 内自带灯 + 点光 */
function lampGroup(ctx, S, x, y, z, o = {}) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  S.add(g);
  K.addStoneLamp(ctx, g, { x: 0, y: 0, z: 0, s: o.s || 1.08, color: o.color || 0xffc98a, glow: 1 });
  FX.addPoint(ctx, g, { x: 0, y: 2.1, z: 0, color: o.color || 0xffc98a, intensity: o.intensity || 7, distance: 15, flicker: 0.35, phase: x * 0.7 + z });
  K.addGlowSprite(ctx, g, { x: 0, y: 2.05, z: 0, color: o.color || 0xffd39a, size: 3.0, opacity: 0.34, map: 'glow' });
  return g;
}

/* ---------- 三程之二：山门 · 云阶 ---------- */
function buildGate(ctx, S, terrain, rnd) {
  const T = (x, z) => terrain.heightAt(x, z);
  const pal = PAL.gate;
  const slab = K.std(ctx, 'yj_gate_slab', { map: getBase().slab, color: 0xa7b0aa, roughness: 0.95 });
  const stone = K.std(ctx, 'yj_gate_stone', { map: getBase().stone, color: 0x9aa29c, roughness: 0.9 });
  const cliff = K.matCliff(ctx, 0x75837f, 'yj_gate_cliff');
  const wood = K.std(ctx, 'yj_gate_wood', { map: getBase().wood, color: 0x8a6f56, roughness: 0.86 });
  const gold = K.matGold(ctx);
  const iron = K.matIron(ctx);

  /* 台地 + 石阶 */
  const TOP = 1.0;
  K.put(S, K.boxGeo(17, 1.5, 14.2, [7, 5]), slab, { y: TOP - 0.75, z: 1.9, recv: true, cast: ctx.shadow });
  K.addStepFlight(ctx, S, { x: 0, y: 0.32, z: 10.7, w: 7.6, n: 4, rise: 0.17, run: 0.42, mat: slab, shadow: ctx.shadow });
  // 台地下沿崖壁
  K.put(S, K.boxGeo(18.5, 2.6, 1.2, [6, 2]), cliff, { y: 0.0, z: 8.9, recv: true });
  // 栏杆
  K.addRailing(ctx, S, { x0: -8.2, z0: 8.8, x1: -3.9, z1: 8.8, y: TOP, h: 0.95, mat: stone, postEvery: 1.5 });
  K.addRailing(ctx, S, { x0: 3.9, z0: 8.8, x1: 8.2, z1: 8.8, y: TOP, h: 0.95, mat: stone, postEvery: 1.5 });
  K.addRailing(ctx, S, { x0: -8.2, z0: 8.8, x1: -8.2, z1: -4.8, y: TOP, h: 0.95, mat: stone, postEvery: 1.7 });
  K.addRailing(ctx, S, { x0: 8.2, z0: 8.8, x1: 8.2, z1: -4.8, y: TOP, h: 0.95, mat: stone, postEvery: 1.7 });

  /* 三间牌坊 */
  const G = K.group(S, 0, TOP, 2.4, 0);
  const h = 8.4;
  for (const px of [-5.5, -2.05, 2.05, 5.5]) {
    K.put(G, K.boxGeo(0.72, h, 0.72), stone, { x: px, y: h / 2, z: 0 });
    K.put(G, K.boxGeo(1.08, 0.62, 1.08), stone, { x: px, y: 0.31, z: 0, recv: true });
    K.put(G, K.boxGeo(0.92, 0.28, 0.92), stone, { x: px, y: h + 0.14, z: 0 });
    K.put(G, K.boxGeo(0.96, 0.12, 0.96), gold, { x: px, y: h + 0.36, z: 0 });
  }
  // 门楣 / 额枋 / 金线
  K.put(G, K.boxGeo(12.6, 0.42, 0.64), wood, { y: h - 0.95, z: 0 });
  K.put(G, K.boxGeo(12.8, 0.08, 0.72), gold, { y: h - 0.68, z: 0 });
  K.put(G, K.boxGeo(11.8, 0.34, 0.5), wood, { y: h - 2.75, z: 0 });
  K.put(G, K.boxGeo(11.9, 0.06, 0.56), gold, { y: h - 2.54, z: 0 });
  K.put(G, K.boxGeo(8.6, 0.28, 0.4), wood, { y: h - 3.6, z: 0 });
  // 匾
  K.addPlaque(ctx, G, { text: '灵墟', x: 0, y: h - 1.78, z: 0.5, w: 2.5, h: 0.9, sub: '' });
  K.addGlowSprite(ctx, G, { x: 0, y: h - 1.78, z: 0.85, color: 0xffd9a6, size: 3.6, opacity: 0.3, map: 'glow' });
  FX.addPoint(ctx, G, { x: 0, y: h - 1.6, z: 1.8, color: 0xffd2a0, intensity: 9, distance: 18, flicker: 0.2, phase: 1.3 });
  // 主楼顶 + 两侧小楼顶
  K.addRoof(ctx, G, { x: 0, y: h + 0.66, z: 0, w: 8.4, d: 2.8, h: 1.18, rw: 3.3, lift: 0.68, tileColor: '#3b464a', ridgeColor: '#1f2528', gold: true, finial: true, tileScale: 0.86, shadow: ctx.shadow });
  for (const sx of [-3.78, 3.78]) {
    K.addRoof(ctx, G, { x: sx, y: h + 0.14, z: 0, w: 4.0, d: 2.2, h: 0.78, rw: 1.55, lift: 0.42, tileColor: '#3b464a', ridgeColor: '#1f2528', gold: true, finial: true, tileScale: 0.8, shadow: ctx.shadow });
  }
  // 灯笼
  for (const lx of [-2.6, 2.6]) {
    K.addLantern(ctx, G, { x: lx, y: h - 2.35, z: 0.55, s: 0.74, hang: 0.5 });
    K.addGlowSprite(ctx, G, { x: lx, y: h - 2.9, z: 0.6, color: 0xffb968, size: 2.0, opacity: 0.32, map: 'glow' });
  }
  /* 石狮、立碑、石灯、松、石、幡 */
  for (const sx of [-4.5, 4.5]) P.addLion(ctx, S, { x: sx, y: TOP, z: 7.3, ry: sx < 0 ? 0.18 : -0.18, s: 1.2 });
  P.addStele(ctx, S, { x: -6.6, y: T(-6.6, 19.2) - 0.06, z: 19.2, ry: 0.22, tilt: 0.1, h: 2.7, w: 1.15, seed: 4 });
  P.addStele(ctx, S, { x: 6.6, y: T(6.6, 19.2) - 0.06, z: 19.2, ry: -0.22, tilt: 0.1, h: 2.7, w: 1.15, seed: 9 });
  const lamps = [];
  for (const [lx, lz] of [[5.15, 15.6], [-5.15, 15.6], [5.4, 27.0], [-5.4, 27.0], [5.7, 38.0], [-5.7, 38.0]]) {
    const g = lampGroup(ctx, S, lx, T(lx, lz) - 0.03, lz, { s: 1.06 });
    lamps.push({ g, x: lx, y: T(lx, lz), z: lz });
  }
  // 松（近处与两侧）
  const pines = [
    [-12.5, 8, 9.5, 0.2, 3], [12.8, 5, 11, -0.2, 7], [-15, 26, 6.6, 0.25, 11], [15.2, 24, 7.2, -0.3, 13],
    [-19, 44, 5.6, 0.1, 17], [19.5, 43, 5.8, -0.1, 19], [-10.5, -7, 9.5, 0.15, 23], [11, -8, 10.5, -0.15, 29],
    [-26, 12, 8.2, 0.3, 31], [26.5, 14, 8.6, -0.3, 37], [22, 34, 6.2, 0.2, 41], [-22, 36, 6.6, -0.2, 43],
  ];
  for (const [px, pz, ph, lead, seed] of pines) {
    const py = T(px, pz);
    K.addPine(ctx, S, { x: px, y: py - 0.1, z: pz, h: ph, lean: [lead, lead * 0.5], seed });
  }
  K.addBroadTree(ctx, S, { x: -17, y: T(-17, -6) - 0.1, z: -6, h: 9.5, r: 0.5, seed: 5, canopyR: 1.2, leafSize: 3.8 });
  K.addBroadTree(ctx, S, { x: 17.5, y: T(17.5, -8) - 0.1, z: -8, h: 10, r: 0.55, seed: 8, canopyR: 1.25, leafSize: 3.8 });
  for (const [rx, rz, s, sy] of [[-13.5, 15, 2.4, 1.6], [13.8, 17, 2.8, 1.8], [-11.5, 30, 1.8, 1.2], [12, 31, 2.2, 1.5], [-16, -2, 3.4, 2.4], [16.5, -1, 3.6, 2.6], [-24, 20, 3.2, 2.0], [25, 26, 3.6, 2.2]]) {
    K.addRock(ctx, S, { x: rx, y: T(rx, rz) - 0.2, z: rz, sx: s, sy, sz: s * 0.9, seed: (rx * 7 + rz * 3) | 0 || 3, color: 0x8a938c, shadow: ctx.shadow, detail: 2 });
  }
  // 幡
  K.addBanner(ctx, S, { text: '问道', x: -7.2, y: T(-7.2, 12.6), z: 12.6, ry: 0.1, h: 6.6, w: 0.92, clothH: 2.9, seed: 3 });
  K.addBanner(ctx, S, { text: '登仙', x: 7.2, y: T(7.2, 12.6), z: 12.6, ry: -0.1, h: 6.6, w: 0.92, clothH: 2.9, seed: 5 });
  // 灯柱（远处两盏，做纵深）
  for (const [lx, lz] of [[-10.5, 33], [10.5, 33]]) {
    K.addStoneLamp(ctx, S, { x: lx, y: T(lx, lz) - 0.05, z: lz, s: 0.92 });
    K.addGlowSprite(ctx, S, { x: lx, y: T(lx, lz) + 1.75, z: lz, color: 0xffd39a, size: 2.3, opacity: 0.28, map: 'glow' });
  }

  const breakables = [];
  // 可击碎石灯（近处两盏）
  for (const lp of [lamps[0], lamps[1]]) {
    breakables.push({
      id: 'lamp_' + (lp.x < 0 ? 'l' : 'r'), label: '石灯', kind: 'lamp', hp: 2, radius: 1.5,
      center: new THREE.Vector3(lp.x, lp.y + 1.6, lp.z), group: lp.g, alive: true,
      debris: { count: 14, size: 0.55, color: null },
    });
  }
  return { breakables, TOP };
}

/* ---------- 三程之二：剑冢 · 万剑 ---------- */
function buildSword(ctx, S, terrain, rnd) {
  const T = (x, z) => terrain.heightAt(x, z);
  const slab = K.std(ctx, 'yj_sw_slab', { map: getBase().slab, color: 0x9d968a, roughness: 0.94 });
  const stone = K.std(ctx, 'yj_sw_stone', { map: getBase().stone, color: 0x8f938c, roughness: 0.9 });
  const cliff = K.matCliff(ctx, 0x6c6a64, 'yj_sw_cliff');
  const iron = K.matIron(ctx);
  const steel = K.matSteel(ctx);
  const breakables = [];

  /* 镇冢巨剑 + 石丘 */
  const gx = 0, gz = -20;
  const gy = T(gx, gz) + 0.7;
  K.addRock(ctx, S, { x: gx, y: gy - 0.4, z: gz, sx: 7.5, sy: 2.6, sz: 6.5, seed: 21, color: 0x7d8078, shadow: ctx.shadow, detail: 3 });
  const giant = K.addSword(ctx, S, { x: gx, y: gy + 0.7, z: gz, len: 44, tilt: 0.06, tiltZ: 0.02, yaw: 0.42, scale: 1, glow: 1, giant: true, mat: steel, runeGlow: 1 });
  FX.addBaguaArray(ctx, S, { x: gx, y: T(gx, gz) + 0.12, z: gz + 0.5, size: 24, opacity: 0.3, spin: 0.02, pulse: 0.22, tone: '#ffd7a2', tone2: '#c98a52' });
  FX.addPoint(ctx, S, { x: gx, y: gy + 8, z: gz + 4, color: 0xffd39a, intensity: 16, distance: 40, flicker: 0.18, phase: 2.1 });
  K.addGlowSprite(ctx, S, { x: gx, y: gy + 16, z: gz + 1.5, color: 0xffd9a8, size: 12, opacity: 0.26, map: 'star' });
  // 巨剑上的铁链（四处锚点）
  const anchors = [[-17, -6, 2.6], [17, -9, 2.8], [-18, -34, 3.2], [18, -35, 3.0]];
  for (const [ax, az, s] of anchors) {
    const ay = T(ax, az);
    K.addRock(ctx, S, { x: ax, y: ay + 0.2, z: az, sx: 4.6, sy: 3.0 * s, sz: 4.2, seed: (ax * 3 + az) | 0 || 5, color: 0x74776f, shadow: ctx.shadow, detail: 3 });
    K.addChain(ctx, S, {
      from: [gx + (ax < 0 ? -0.9 : 0.9), gy + 16 + (az < -20 ? 3 : 7), gz + (az < -20 ? -0.8 : 0.8)],
      to: [ax, ay + 4.2 * s, az], sag: 2.6, mat: iron, radius: 0.085, thickness: 0.028, spacing: 0.2,
    });
  }

  /* 剑阵：九柄可斩断的插剑 + 若干不可破坏的远剑 */
  const field = [[-9, -5], [9.5, -7], [-7.5, -14], [8, -15], [-13, -18], [12.5, -21], [-5.5, -26], [6.5, -27], [-15, -28]];
  for (let i = 0; i < field.length; i++) {
    const [fx, fz] = field[i];
    const fy = T(fx, fz) + 0.25;
    const g = new THREE.Group();
    g.position.set(fx, fy, fz);
    S.add(g);
    const bladeLen = 4.4 + (i % 3) * 0.5;
    K.addSword(ctx, g, { x: 0, y: 0, z: 0, len: bladeLen, tilt: 0.16 + (i % 4) * 0.045, tiltZ: ((i % 3) - 1) * 0.07, yaw: i * 0.9, scale: 1, glow: 0, mat: steel, runeGlow: 0 });
    K.addRock(ctx, g, { x: 0, y: -0.1, z: 0, sx: 0.9, sy: 0.45, sz: 0.8, seed: i + 5, color: 0x83847c, shadow: ctx.shadow });
    breakables.push({
      id: 'sword_' + i, label: '插剑', kind: 'sword', hp: 2, radius: 1.9,
      center: new THREE.Vector3(fx, fy + 1.9, fz), group: g, alive: true,
      debris: { count: 10, size: 0.42, color: 0xaab6b8 },
    });
  }
  for (const [fx, fz, sc] of [[-20, -10, 0.9], [21, -13, 1.0], [-24, -24, 1.05], [23, -30, 0.95], [0, -34, 1.1], [-10, -38, 0.9], [11, -40, 1.0], [-30, -4, 0.85], [30, -14, 0.9], [-3.5, -7, 0.62], [3.8, -8.5, 0.66]]) {
    K.addSword(ctx, S, { x: fx, y: T(fx, fz) - 0.1, z: fz, len: 5.6 * sc, tilt: 0.2 + ((fx + fz) % 5) * 0.02, tiltZ: ((fx - fz) % 3) * 0.03, yaw: fx * 0.6 + fz * 0.3, glow: 0, mat: steel, runeGlow: 0 });
  }
  /* 石碑群（名录） */
  const stelePos = [[-7.5, -1.5, 0.28], [7, -2.2, -0.26], [-16.5, -13, 0.4], [16.5, -15.5, -0.42], [-10.5, -31, 0.18], [11.5, -32, -0.2]];
  for (let i = 0; i < stelePos.length; i++) {
    const [sx, sz, ry] = stelePos[i];
    P.addStele(ctx, S, { x: sx, y: T(sx, sz) - 0.06, z: sz, ry, tilt: 0.1 + (i % 3) * 0.04, h: 2.4 + (i % 2) * 0.5, w: 1.05, seed: 3 + i * 2 });
  }
  /* 松（稀疏的枯松）+ 岩 + 石灯 */
  for (const [px, pz, ph, seed] of [[-24, 4, 6.5, 3], [25, 2, 7, 5], [-28, 22, 6, 9], [29, 24, 6.4, 13], [-19, -2, 5.2, 17], [20, -3, 5.6, 19], [-31, -14, 6.8, 23], [31, -20, 7, 29], [-6, 14, 4.6, 31], [7, 12, 4.8, 37]]) {
    K.addPine(ctx, S, { x: px, y: T(px, pz) - 0.1, z: pz, h: ph, lean: [0.25, 0.1], seed, sparse: true, color: 0xc9c2b2 });
  }
  for (const [rx, rz, s, sy] of [[-11, 12, 2.6, 1.5], [11, 13, 2.2, 1.3], [-14, 9, 1.6, 1.0], [14, 7, 1.8, 1.1], [-22, -32, 3.6, 2.4], [22, -36, 3.4, 2.2], [-33, -2, 4.2, 2.6], [33, -8, 4.0, 2.5]]) {
    K.addRock(ctx, S, { x: rx, y: T(rx, rz) - 0.2, z: rz, sx: s, sy, sz: s * 0.9, seed: (rx * 5 + rz * 7) | 0 || 7, color: 0x7c7d76, shadow: ctx.shadow, detail: 2 });
  }
  // 近处三盏石灯（作纵深）
  for (const [lx, lz] of [[-6.2, 16.5], [6.2, 16.5], [-10.5, 27]]) {
    K.addStoneLamp(ctx, S, { x: lx, y: T(lx, lz) - 0.03, z: lz, s: 1.0 });
    K.addGlowSprite(ctx, S, { x: lx, y: T(lx, lz) + 2.0, z: lz, color: 0xffcc90, size: 2.4, opacity: 0.3, map: 'glow' });
  }
  // 旗幡（残）
  K.addBanner(ctx, S, { text: '剑冢', x: -8.4, y: T(-8.4, 8.6), z: 8.6, ry: 0.12, h: 5.8, w: 0.86, clothH: 2.5, bg: '#4a3b32', bg2: '#332822', fg: '#e8d5a6', seed: 3 });
  K.addBanner(ctx, S, { text: '万剑', x: 8.4, y: T(8.4, 8.6), z: 8.6, ry: -0.12, h: 5.8, w: 0.86, clothH: 2.5, bg: '#4a3b32', bg2: '#332822', fg: '#e8d5a6', seed: 5 });
  return { breakables, giant };
}

/* ---------- 三程之三：后山 · 三界门 ---------- */
function doorGroup(ctx, S, x, y, z, { text, accent, accentCss }) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  S.add(g);
  const stone = K.std(ctx, 'yj_bh_stone', { map: getBase().stone, color: 0x96a09a, roughness: 0.9 });
  const dark = K.matDark(ctx, 0x1c2226, 'yj_bh_dark');
  const wood = K.std(ctx, 'yj_bh_wood', { map: getBase().wood, color: 0x7d6a56, roughness: 0.86 });
  // 台基
  K.put(g, K.boxGeo(4.2, 0.42, 2.4), stone, { y: 0.21, z: 0.5, recv: true, cast: ctx.shadow });
  K.put(g, K.boxGeo(3.6, 0.24, 0.9), stone, { y: 0.12, z: 1.75, recv: true });
  // 门柱
  for (const px of [-1.62, 1.62]) {
    K.put(g, K.boxGeo(0.5, 4.3, 0.5), stone, { x: px, y: 2.5, z: 0 });
    K.put(g, K.boxGeo(0.72, 0.34, 0.72), stone, { x: px, y: 4.75, z: 0 });
    K.put(g, K.boxGeo(0.64, 0.1, 0.64), K.matGold(ctx), { x: px, y: 4.96, z: 0 });
  }
  // 门洞（暗石） + 门楣
  K.put(g, K.boxGeo(3.0, 3.9, 0.34), dark, { y: 2.35, z: -0.22 });
  K.put(g, K.boxGeo(4.1, 0.4, 0.56), wood, { y: 4.42, z: 0 });
  K.put(g, K.boxGeo(4.2, 0.08, 0.62), K.matGold(ctx), { y: 4.64, z: 0 });
  // 门扇光幕（两扇各一块）
  const veilMat = new THREE.MeshBasicMaterial({
    color: accent, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
  });
  for (const px of [-0.78, 0.78]) {
    const veil = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 3.72), veilMat);
    veil.position.set(px, 2.3, 0.0);
    g.add(veil);
  }
  // 竖光条（门缝）
  const seam = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 3.6), new THREE.MeshBasicMaterial({ color: accentCss, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  seam.position.set(0, 2.3, 0.05);
  g.add(seam);
  // 匾
  K.addPlaque(ctx, g, { text, x: 0, y: 4.0, z: 0.34, w: 1.5, h: 0.52 });
  // 小楼顶
  K.addRoof(ctx, g, { x: 0, y: 5.02, z: 0, w: 4.7, d: 2.1, h: 0.8, rw: 1.85, lift: 0.42, tileColor: '#333c40', ridgeColor: '#1b2124', gold: true, finial: true, tileScale: 0.72, shadow: ctx.shadow });
  // 侧灯
  for (const lx of [-2.25, 2.25]) {
    K.addLantern(ctx, g, { x: lx, y: 3.3, z: 0.5, s: 0.6, color: accent, hang: 0.45 });
    K.addGlowSprite(ctx, g, { x: lx, y: 2.95, z: 0.55, color: accent, size: 1.9, opacity: 0.34, map: 'glow' });
  }
  FX.addPoint(ctx, g, { x: 0, y: 2.6, z: 1.7, color: accent, intensity: 8, distance: 16, flicker: 0.3, phase: x * 0.5 });
  K.addGlowSprite(ctx, g, { x: 0, y: 2.3, z: 0.3, color: accent, size: 4.6, opacity: 0.24, map: 'glow' });
  return g;
}

function buildBackhill(ctx, S, terrain, rnd) {
  const T = (x, z) => terrain.heightAt(x, z);
  const stone = K.std(ctx, 'yj_bh_stone', { map: getBase().stone, color: 0x96a09a, roughness: 0.9 });
  const slab = K.std(ctx, 'yj_bh_slab', { map: getBase().slab, color: 0x9aa19a, roughness: 0.94 });
  const cliff = K.matCliff(ctx, 0x5e6b67, 'yj_bh_cliff');
  const wood = K.std(ctx, 'yj_bh_wood', { map: getBase().wood, color: 0x7d6a56, roughness: 0.86 });
  const gold = K.matGold(ctx);
  const iron = K.matIron(ctx);
  const breakables = [];

  /* 三界门：心渊 / 剑狱 / 烬灯 */
  const GY = 1.2;
  const doors = [
    { x: -6.6, text: '心渊', accent: 0x7fe0d0, accentCss: '#9ff2e4' },
    { x: 0, text: '剑狱', accent: 0x9fc7ff, accentCss: '#c2dcff' },
    { x: 6.6, text: '烬灯', accent: 0xffb56a, accentCss: '#ffc98a' },
  ];
  for (const d of doors) {
    const g = doorGroup(ctx, S, d.x, GY, -6.8, d);
    breakables.push({
      id: 'gate_' + d.text, label: d.text + '门', kind: 'gate', hp: 3, radius: 2.6,
      center: new THREE.Vector3(d.x, GY + 2.7, -6.8), group: g, alive: true,
      debris: { count: 16, size: 0.62, color: 0x9aa4a0 },
    });
    // 门前石阶
    K.addStepFlight(ctx, S, { x: d.x, y: GY - 0.12, z: -1.6, w: 3.6, n: 2, rise: 0.13, run: 0.42, mat: slab, shadow: ctx.shadow });
  }
  // 三界门整体牌（横匾）
  K.addPlaque(ctx, S, { text: '三界门径', x: 0, y: GY + 6.35, z: -8.0, w: 2.6, h: 0.72 });

  /* 心渊塔（深潭中）+ 石桥/石台 */
  const poolC = { x: 0, z: -36 };
  const towerX = 0, towerZ = -42;
  const towerBaseY = -0.9;
  K.put(S, K.boxGeo(8.2, 3.4, 8.2, [4, 4]), cliff, { x: towerX, y: towerBaseY - 1.5, z: towerZ, recv: true, cast: ctx.shadow });
  K.put(S, K.boxGeo(7.4, 0.5, 7.4, [4, 4]), slab, { x: towerX, y: towerBaseY + 0.28, z: towerZ, recv: true, cast: ctx.shadow });
  const tower = K.group(S, towerX, towerBaseY + 0.5, towerZ, 0);
  // 五层塔：石身 + 檐 + 窗光
  const winGlow = K.basic(ctx, 'yj_bh_win', { color: 0xffdca6, toneMapped: false, transparent: true, opacity: 0.9 });
  let ty = 0;
  const widths = [3.5, 3.1, 2.7, 2.3, 1.9, 1.5];
  for (let i = 0; i < 6; i++) {
    const w = widths[i], hh = i === 0 ? 2.6 : 1.9;
    K.put(tower, K.boxGeo(w, hh, w), stone, { y: ty + hh / 2, recv: true, cast: ctx.shadow });
    K.put(tower, K.boxGeo(w * 0.72, hh * 0.6, w + 0.06), K.matDark(ctx, 0x151b1f, 'yj_bh_win_dark'), { y: ty + hh * 0.52, z: 0 });
    // 窗光（正 / 侧）
    K.put(tower, K.boxGeo(i % 2 ? 0.34 : 0.44, 0.7, 0.08), winGlow, { y: ty + hh * 0.56, z: w / 2 + 0.02, order: 4 });
    K.put(tower, K.boxGeo(0.08, 0.66, i % 2 ? 0.34 : 0.42), winGlow, { x: w / 2 + 0.02, y: ty + hh * 0.56, z: 0, order: 4 });
    K.addRoof(ctx, tower, { x: 0, y: ty + hh + 0.06, z: 0, w: w + 1.5, d: w + 1.5, h: 0.72, rw: (w + 1.5) * 0.4, lift: 0.42, tileColor: '#333c40', ridgeColor: '#1b2124', gold: true, finial: i === 5, tileScale: 0.78, shadow: ctx.shadow });
    ty += hh + 0.42;
  }
  // 塔顶宝珠 + 光
  K.put(tower, new THREE.SphereGeometry(0.26, 10, 8), gold, { y: ty + 0.2 });
  K.addGlowSprite(ctx, tower, { x: 0, y: ty - 0.4, z: 0, color: 0xffe0b0, size: 6.2, opacity: 0.34, map: 'glow' });
  K.addGlowSprite(ctx, tower, { x: 0, y: ty - 0.5, z: 0, color: 0xffe9c4, size: 2.8, opacity: 0.5, map: 'star' });
  FX.addPoint(ctx, tower, { x: 0, y: ty - 1.0, z: 2.0, color: 0xffdcae, intensity: 14, distance: 30, flicker: 0.22, phase: 4.2 });
  FX.addPoint(ctx, tower, { x: 0, y: 3.0, z: 4.6, color: 0xffc98a, intensity: 8, distance: 18, flicker: 0.3, phase: 1.1 });
  breakables.push({
    id: 'tower', label: '心渊塔', kind: 'tower', hp: 8, radius: 4.6,
    center: new THREE.Vector3(towerX, towerBaseY + 6.5, towerZ), group: tower, alive: true,
    debris: { count: 34, size: 1.05, color: 0x9aa4a0 },
  });

  /* 深潭 · 水（水面 y=-0.9） */
  const water = FX.addWater(ctx, S, {
    x: 0, y: -0.9, z: -34, w: 66, d: 56, deep: 0x0d2b30, shallow: 0x1f5a58, sky: 0x5a8088,
    opacity: 0.86, speed: 0.6, ripple: 0.55,
  });
  // 潭边石 / 旧灯 / 锁链
  for (const [rx, rz, s, sy] of [[-15, -26, 2.6, 1.5], [15, -27, 2.8, 1.6], [-21, -38, 3.6, 2.2], [21, -40, 3.4, 2.0], [-11, -48, 4.2, 2.8], [12, -49, 4.0, 2.6], [-24, -20, 3.0, 1.9], [25, -22, 3.2, 2.1]]) {
    K.addRock(ctx, S, { x: rx, y: Math.max(T(rx, rz), -2.6) - 0.3, z: rz, sx: s, sy, sz: s * 0.9, seed: (rx * 3 + rz * 5) | 0 || 11, color: 0x66726e, shadow: ctx.shadow, detail: 3 });
  }
  // 岸边旧灯（可击碎）
  const shoreLamps = [[-4.6, -8.2], [4.6, -8.2]];
  for (const [lx, lz] of shoreLamps) {
    const g = lampGroup(ctx, S, lx, GY - 0.02, lz, { s: 1.0, color: 0xffc98a, intensity: 6 });
    breakables.push({
      id: 'blamp_' + (lx < 0 ? 'l' : 'r'), label: '旧灯', kind: 'lamp', hp: 2, radius: 1.4,
      center: new THREE.Vector3(lx, GY + 1.5, lz), group: g, alive: true,
      debris: { count: 12, size: 0.5, color: null },
    });
  }
  // 铁索（三界门两侧偶到崖边的大石）
  for (const [ax, az, side] of [[-16, 4, -1], [16, 4, 1], [-18, -14, -1], [18, -14, 1]]) {
    const ay = Math.max(T(ax, az), -2.0);
    K.addRock(ctx, S, { x: ax, y: ay - 0.2, z: az, sx: 3.4, sy: 2.4, sz: 3.0, seed: (ax * 7 + az) | 0 || 13, color: 0x646f6b, shadow: ctx.shadow, detail: 2 });
    K.addChain(ctx, S, { from: [side * 7.2, GY + 3.1, -6.3], to: [ax, ay + 3.2, az], sag: 1.5, mat: iron, radius: 0.06, thickness: 0.022, spacing: 0.19 });
  }

  /* 落地台（山坡平台）+ 法阵 */
  const LX = LANDING.x, LZ = LANDING.z, LY = 2.4;
  K.put(S, K.boxGeo(9.6, 0.7, 9.6, [4, 4]), slab, { x: LX, y: LY - 0.36, z: LZ, recv: true, cast: ctx.shadow });
  FX.addBaguaArray(ctx, S, { x: LX, y: LY + 0.035, z: LZ, size: 7.4, opacity: 0.28, spin: 0.03, pulse: 0.2, tone: '#cfe4da', tone2: '#7fae9f' });
  // 落地台石灯两盏 + 石柱
  for (const lx of [-4.9, 4.9]) {
    K.addStoneLamp(ctx, S, { x: lx, y: LY, z: LZ + 3.4, s: 1.0 });
    K.addGlowSprite(ctx, S, { x: lx, y: LY + 2.0, z: LZ + 3.4, color: 0xffd6a2, size: 2.6, opacity: 0.32, map: 'glow' });
    FX.addPoint(ctx, S, { x: lx, y: LY + 2.2, z: LZ + 3.4, color: 0xffd0a0, intensity: 7, distance: 14, flicker: 0.3, phase: lx });
  }
  for (const [px, pz] of [[-6.4, 18.2], [6.4, 18.2]]) {
    K.put(S, K.boxGeo(0.62, 4.6, 0.62), stone, { x: px, y: LY + 2.3, z: pz, cast: ctx.shadow });
    K.put(S, K.boxGeo(0.82, 0.26, 0.82), gold, { x: px, y: LY + 4.7, z: pz });
    K.addLantern(ctx, S, { x: px, y: LY + 3.9, z: pz + 0.55, s: 0.6, color: 0xffc98a, hang: 0.4 });
    K.addGlowSprite(ctx, S, { x: px, y: LY + 3.6, z: pz + 0.6, color: 0xffc98a, size: 2.0, opacity: 0.32, map: 'glow' });
  }
  // 通往三界门的石径（视觉引导：落地台 -> 门）
  for (let i = 0; i < 7; i++) {
    const zz = 16.5 - i * 2.3;
    const xx = 0;
    const yy = Math.max(T(xx, zz), -1.2) + 0.03;
    K.put(S, K.boxGeo(3.0 - i * 0.12, 0.16, 1.5), slab, { x: xx, y: yy, z: zz, recv: true });
    if (i < 4) K.addStoneLamp(ctx, S, { x: (i % 2 ? -2.6 : 2.6), y: Math.max(T((i % 2 ? -2.6 : 2.6), zz), -1.0), z: zz, s: 0.9 });
  }
  /* 松 / 岩 / 幡 */
  for (const [px, pz, ph, lead, seed] of [[-14, 10, 7.8, 0.2, 3], [14.5, 8, 8.0, -0.2, 7], [-19, 22, 6.8, 0.25, 11], [20, 24, 7.0, -0.25, 13], [-12.5, -14, 7.2, 0.15, 17], [13, -15, 7.4, -0.15, 19], [-27, 4, 8.6, 0.3, 23], [28, 6, 8.8, -0.3, 29], [-8, 34, 5.4, 0.1, 31], [9, 35, 5.6, -0.1, 37], [-22, 36, 6.2, 0.2, 41], [23, 38, 6.4, -0.2, 43]]) {
    const py = T(px, pz);
    K.addPine(ctx, S, { x: px, y: py - 0.1, z: pz, h: ph, lean: [lead, lead * 0.5], seed });
  }
  for (const [rx, rz, s, sy] of [[-9.5, 6, 2.2, 1.4], [9.8, 7, 2.4, 1.5], [-11, 28, 2.6, 1.8], [11.5, 28, 2.8, 1.9], [-15, -4, 2.2, 1.5], [15.5, -3, 2.4, 1.6]]) {
    K.addRock(ctx, S, { x: rx, y: T(rx, rz) - 0.2, z: rz, sx: s, sy, sz: s * 0.9, seed: (rx * 5 + rz * 3) | 0 || 17, color: 0x6a7571, shadow: ctx.shadow, detail: 2 });
  }
  K.addBanner(ctx, S, { text: '后山', x: -8.2, y: T(-8.2, 30.5), z: 30.5, ry: 0.1, h: 6.0, w: 0.88, clothH: 2.6, bg: '#2f4b52', bg2: '#203439', fg: '#e8d9b0', seed: 3 });
  K.addBanner(ctx, S, { text: '秘境', x: 8.2, y: T(8.2, 30.5), z: 30.5, ry: -0.1, h: 6.0, w: 0.88, clothH: 2.6, bg: '#2f4b52', bg2: '#203439', fg: '#e8d9b0', seed: 6 });
  const landing = { x: LX, y: LY, z: LZ, r: LANDING.r };
  return { breakables, landing, water, tower };
}

/* ============================ 场景环境 ============================ */
function buildEnv(rid, ctx, S, terrain) {
  const cfg = rid === 'gate' ? {
    sky: { top: '#1b3446', mid: '#3d6678', horizon: '#dbcdaa', bottom: '#5b6966', sunDir: [0.62, 0.12, -0.62], sunColor: '#ffd9a6', sunGlow: 0.95, sunPow: 10, cloudColor: '#8fa9b0', cloudDark: '#3a5560', cloudWarm: '#f2d3aa', cloudAmt: 0.55, cloudScale: 1.35, stars: 0.16, horizonBand: 0.36 },
    fog: ['#b7c7c0', 0.0062], expo: 1.03,
    hemi: [0xbfd8e2, 0x3a4034, 0.92], sun: [0xffe0b8, 2.3], sunOff: [44, 38, 30],
    rings: [
      { radius: 240, height: 96, y: -48, seed: 11, colorTop: '#5f7f86', colorBot: '#2c4652', opacity: 0.78, renderOrder: -60, peaks: 9 },
      { radius: 172, height: 64, y: -34, seed: 23, colorTop: '#45666e', colorBot: '#243c46', opacity: 0.85, renderOrder: -58, peaks: 8 },
      { radius: 114, height: 42, y: -20, seed: 37, colorTop: '#2f4d54', colorBot: '#1b2c32', opacity: 0.92, renderOrder: -56, peaks: 7 },
    ],
    cloud: { y: -5, spread: 150, rMin: 30, rMax: 150, count: 24, size: 100, color: 0xd8e5e0, opacity: 0.46, seed: 9, plane: { y: -9, size: 520, opacity: 0.55, color: 0xd2dfda } },
    mist: [{ count: 14, x: [-34, 34], y: 2.4, z: [-8, 26], size: 26, color: 0xd9e5e0, opacity: 0.14, seed: 3 }, { count: 10, x: [-40, 40], y: 4, z: [34, 62], size: 34, color: 0xd2dfda, opacity: 0.2, seed: 7 }],
    motes: { count: 90, area: { x: 80, y: 26, z: 80 }, center: [0, 12, 16], color: 0xffe6c0, size: 2.2, opacity: 0.5, speed: 1.2, rise: 0.6, seed: 5 },
  } : rid === 'sword' ? {
    sky: { top: '#1d2536', mid: '#3f4251', horizon: '#dd9a60', bottom: '#3d3a3a', sunDir: [-0.72, 0.09, -0.36], sunColor: '#ffb45a', sunGlow: 1.0, sunPow: 9, cloudColor: '#7c6d68', cloudDark: '#332c2e', cloudWarm: '#f0b173', cloudAmt: 0.5, cloudScale: 1.5, stars: 0.26, horizonBand: 0.42 },
    fog: ['#a3896f', 0.0060], expo: 1.0,
    hemi: [0x929ab4, 0x3c352c, 0.8], sun: [0xffbe7a, 2.35], sunOff: [-42, 28, 24],
    rings: [
      { radius: 236, height: 90, y: -46, seed: 13, colorTop: '#5a5560', colorBot: '#2a2a34', opacity: 0.8, renderOrder: -60, peaks: 8 },
      { radius: 168, height: 58, y: -32, seed: 27, colorTop: '#454450', colorBot: '#242630', opacity: 0.88, renderOrder: -58, peaks: 8 },
      { radius: 110, height: 38, y: -18, seed: 41, colorTop: '#33343c', colorBot: '#1c1e24', opacity: 0.95, renderOrder: -56, peaks: 7 },
    ],
    cloud: { y: -7, spread: 150, rMin: 30, rMax: 150, count: 20, size: 90, color: 0xb9a99a, opacity: 0.36, seed: 13, plane: { y: -10, size: 520, opacity: 0.5, color: 0xa99a8c } },
    mist: [{ count: 12, x: [-32, 32], y: 2.0, z: [-30, 16], size: 26, color: 0xc7b7a4, opacity: 0.12, seed: 4 }, { count: 8, x: [-40, 40], y: 6, z: [26, 56], size: 36, color: 0xb8a898, opacity: 0.16, seed: 8 }],
    motes: { count: 110, area: { x: 86, y: 30, z: 86 }, center: [0, 12, -8], color: 0xffc47a, size: 2.6, opacity: 0.55, speed: 1.5, rise: 1.0, seed: 8 },
  } : {
    sky: { top: '#0c1a26', mid: '#1d3340', horizon: '#3f606a', bottom: '#1c292b', sunDir: [0.22, 0.42, -0.42], sunColor: '#cfe4e6', sunGlow: 0.7, sunPow: 16, cloudColor: '#42606a', cloudDark: '#16262e', cloudWarm: '#6f93a0', cloudAmt: 0.5, cloudScale: 1.5, stars: 0.55, horizonBand: 0.3 },
    fog: ['#2f4850', 0.0096], expo: 1.06,
    hemi: [0x6f8fa6, 0x1d2723, 0.8], sun: [0xbcd9e6, 1.55], sunOff: [30, 50, 28],
    rings: [
      { radius: 236, height: 100, y: -50, seed: 17, colorTop: '#2c4450', colorBot: '#101f26', opacity: 0.85, renderOrder: -60, peaks: 9 },
      { radius: 168, height: 70, y: -36, seed: 29, colorTop: '#1f333c', colorBot: '#0c1a20', opacity: 0.9, renderOrder: -58, peaks: 8 },
      { radius: 110, height: 46, y: -22, seed: 43, colorTop: '#162830', colorBot: '#081318', opacity: 0.96, renderOrder: -56, peaks: 7 },
    ],
    cloud: { y: -4, spread: 160, rMin: 30, rMax: 160, count: 22, size: 95, color: 0x3e5c66, opacity: 0.42, seed: 17, plane: { y: -8, size: 540, opacity: 0.5, color: 0x36525c } },
    mist: [{ count: 14, x: [-30, 30], y: 3.2, z: [-40, 12], size: 24, color: 0xbfd6da, opacity: 0.14, seed: 5 }, { count: 10, x: [-36, 36], y: 5, z: [26, 56], size: 30, color: 0xb6ccd0, opacity: 0.16, seed: 9 }],
    motes: { count: 100, area: { x: 80, y: 30, z: 80 }, center: [0, 12, -12], color: 0xd9f2ff, size: 2.4, opacity: 0.6, speed: 1.0, rise: 0.7, seed: 9 },
  };
  S.fog = new THREE.FogExp2(new THREE.Color(cfg.fog[0]), cfg.fog[1]);
  S.background = new THREE.Color(cfg.sky.bottom || '#000');
  FX.addSky(ctx, cfg.sky);
  for (const r of cfg.rings) FX.addMountainRing(ctx, { ...r, y: r.y });
  FX.addCloudSea(ctx, S, { ...cfg.cloud });
  for (const m of cfg.mist) FX.addMist(ctx, S, { ...m });
  FX.addMotes(ctx, S, { ...cfg.motes });
  // 光
  const hemi = new THREE.HemisphereLight(cfg.hemi[0], cfg.hemi[1], cfg.hemi[2]);
  S.add(hemi);
  const sun = new THREE.DirectionalLight(cfg.sun[0], cfg.sun[1]);
  sun.position.set(cfg.sunOff[0], cfg.sunOff[1], cfg.sunOff[2]);
  sun.castShadow = !!ctx.shadow;
  if (sun.castShadow) {
    sun.shadow.mapSize.set(1024, 1024);
    const sc = sun.shadow.camera;
    sc.left = -46; sc.right = 46; sc.top = 46; sc.bottom = -46; sc.near = 1; sc.far = 180;
    sun.shadow.bias = -0.0008;
    sun.shadow.normalBias = 0.06;
  }
  S.add(sun);
  S.add(sun.target);
  return { fog: S.fog, expo: cfg.expo, hemi, sun, sunOff: new THREE.Vector3(...cfg.sunOff) };
}

/* ============================ 对外：构建全部三程 ============================ */
export function buildWorld({ renderer, mobile = false, shadow = true }) {
  const rnd = makeRng(20261216);
  const routes = {};
  for (const info of ROUTE_INFO) {
    const scene = new THREE.Scene();
    const ctx = { scene, camera: null, renderer, shadow, mobile, mats: {}, anims: [], points: [], sky: null, flash: null };
    const terrain = makeTerrain(info.id, scene, shadow);
    const env = buildEnv(info.id, ctx, scene, terrain);
    // 水面需要在 fog 建好后创建（已满足）
    let built;
    if (info.id === 'gate') built = buildGate(ctx, scene, terrain, rnd);
    else if (info.id === 'sword') built = buildSword(ctx, scene, terrain, rnd);
    else built = buildBackhill(ctx, scene, terrain, rnd);
    const grass = makeGrass(info.id, scene, terrain, shadow, env.fog);
    const spawn = info.id === 'gate' ? { x: 0, y: 9.6, z: 46, yaw: 0, pitch: -0.1 }
      : info.id === 'sword' ? { x: 0, y: 8.4, z: 42, yaw: 0, pitch: -0.03 }
      : { x: 0, y: 9.8, z: 46, yaw: 0, pitch: -0.07 };
    routes[info.id] = {
      id: info.id, name: info.name, sub: info.sub,
      scene, ctx, terrain, grass, env, spawn,
      breakables: built.breakables || [],
      landing: built.landing || null,
      water: built.water || null,
      update(dt, time, cam, player) {
        for (const fn of ctx.anims) fn(time);
        grass.uTime.value = time;
        grass.uPlayer.value.copy(player || cam.position);
        if (env.sun) {
          env.sun.position.set(env.sunOff.x + (player ? player.x : 0), env.sunOff.y + (player ? player.y : 0) * 0.4, env.sunOff.z + (player ? player.z : 0));
          env.sun.target.position.set(player ? player.x : 0, player ? player.y : 0, player ? player.z : 0);
        }
        if (ctx.sky && ctx.sky.mesh) ctx.sky.mesh.position.copy(cam.position);
      },
    };
  }
  return routes;
}

export { LANDING };
