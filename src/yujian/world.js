/* W7-B5 触碰标注：buildWorld 改为可分段 await 的异步构建，并通过 onStage 上报真实阶段完成（供云游加载页真实进度）；未改场景内容/路由/存档。 */
/* 《灵墟 · 云游》world：一张连续山图（320m × 200m 高度场）+ 三段地标：
 *   山门 · 云阶（z≈+48） → 剑冢 · 万剑（14, -12） → 后山 · 三界门 + 心渊塔（0, -38）
 * 地形可砸坑 / 焦痕（顶点色）；草 InstancedMesh 被玩家推开；深潭水面 + 瀑布；
 * 可破坏小件（石灯/石狮/碑/插剑/栏杆/枯松/铁链）+ 巨构（巨剑/三界门/心渊塔）受击震动与碎件。 */
import * as THREE from 'three';
import { clamp, lerp, smoothstep, fbm, makeRng, getBase } from '../shijing/tex.js';
import * as K from '../shijing/kit.js';
import * as P from '../shijing/props.js';
import * as FX from '../shijing/fx.js';
import { YUJIAN_DUELS } from './duel.js';

export const ROUTE_INFO = [
  { id: 'gate', ch: '壹', name: '山门 · 云阶', sub: '石阶自云里下来，人自石阶上进去。' },
  { id: 'sword', ch: '贰', name: '剑冢 · 万剑', sub: '千百柄剑插在土里，都在等一个能拔它们的人。' },
  { id: 'backhill', ch: '叁', name: '后山 · 三界门', sub: '三界门径并立在山坳里，风从三道门里各走各的。' },
];

export const LANDING = { x: 0, z: -27, r: 10 };
export const WATER = { x: 0, z: -58, y: -0.8, rx: 24, rz: 12.5 };

export const INSIGHT_DEFS = [
  { id: 'gate_arch', label: '山门牌坊', zone: 'gate', text: '三十丈牌坊，匾书「灵墟」。石阶自云里下来，人自石阶上进去。' },
  { id: 'gate_steps', label: '石阶云海', zone: 'gate', text: '云海在阶下翻涌。山门之外，已是人间。' },
  { id: 'giant_sword', label: '剑冢巨剑', zone: 'sword', text: '四十二丈折剑镇于冢心，四条粗铁索锁着山骨。' },
  { id: 'sword_array', label: '剑阵石台', zone: 'sword', text: '残阵尚转，九柄插剑在土里等一个能拔它们的人。' },
  { id: 'three_gates', label: '三界门', zone: 'backhill', text: '心渊、剑狱、烬灯，三道门径并立；风从三道门里各走各的。' },
  { id: 'heart_tower', label: '心渊塔', zone: 'backhill', text: '塔立深潭之心，三层灯火照不见底。' },
];

/* ------------------------------------------------------------------ */
/* 地形常量 & 解析高度                                                  */
/* ------------------------------------------------------------------ */
const SX = 320, SZ = 200;
const SEGX = 128, SEGZ = 96;
const HX = SX / 2, HZ = SZ / 2;
const CX = SX / SEGX, CZ = SZ / SEGZ;
const GX = SEGX + 1, GZ = SEGZ + 1;

const PAL = {
  grassA: new THREE.Color('#3f5442'),
  grassB: new THREE.Color('#788b5c'),
  rock: new THREE.Color('#747e75'),
  rockD: new THREE.Color('#46555a'),
  slab: new THREE.Color('#8f9188'),
  scorch: new THREE.Color('#181410'),
  scorchGold: new THREE.Color('#3c2a1a'),
  scorchCyan: new THREE.Color('#1e2d32'),
  bed: new THREE.Color('#243638'),
};

function rectMask(x, z, cx, cz, hx, hz, feather) {
  return (1 - smoothstep(hx, hx + feather, Math.abs(x - cx))) * (1 - smoothstep(hz, hz + feather, Math.abs(z - cz)));
}
function segDist(px, pz, ax, az, bx, bz) {
  const vx = bx - ax, vz = bz - az;
  const t = clamp(((px - ax) * vx + (pz - az) * vz) / (vx * vx + vz * vz || 1), 0, 1);
  return Math.hypot(px - (ax + vx * t), pz - (az + vz * t));
}
// 两线段最短距离（平面 xz）
function segSegDist(ax, az, bx, bz, cx, cz, dx, dz) {
  const cross = (ux, uz, vx, vz) => ux * vz - uz * vx;
  const d1 = cross(bx - ax, bz - az, cx - ax, cz - az);
  const d2 = cross(bx - ax, bz - az, dx - ax, dz - az);
  const d3 = cross(dx - cx, dz - cz, ax - cx, az - cz);
  const d4 = cross(dx - cx, dz - cz, bx - cx, bz - cz);
  if (((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0))) return 0;
  return Math.min(
    segDist(ax, az, cx, cz, dx, dz), segDist(bx, bz, cx, cz, dx, dz),
    segDist(cx, cz, ax, az, bx, bz), segDist(dx, dz, ax, az, bx, bz),
  );
}

function baseHeight(x, z) {
  let h = fbm(x * 0.018, z * 0.018, 4, 11) * 2.6 + 0.3;
  // 两侧与南北远山（把中间河谷围起来，纵深感）
  h += smoothstep(48, 134, Math.abs(x)) * 27 * (0.55 + 0.45 * fbm(x * 0.026, z * 0.026, 3, 3));
  h += smoothstep(66, 100, z) * 21 * (0.6 + 0.4 * fbm(x * 0.02, z * 0.02, 3, 7));
  h += smoothstep(68, 100, -z) * 34 * (0.55 + 0.45 * fbm(x * 0.024, z * 0.02, 3, 9));
  // 山门：南侧低台（z 43..58）+ 牌坊平台（z 34..43）
  h = lerp(h, 0.45, rectMask(x, z, 0, 50, 10, 8, 4) * 0.93);
  h = lerp(h, 1.6, rectMask(x, z, 0, 38.5, 9, 4.6, 3.2) * 0.97);
  // 山门 → 剑冢 石径缓坡
  {
    const d = segDist(x, z, 0, 33, 14, 4);
    const t = clamp((33 - z) / 29, 0, 1);
    const target = 1.6 + t * 4.4;
    h = lerp(h, target, (1 - smoothstep(3.2, 11.5, d)) * 0.9);
  }
  // 剑冢台地
  {
    const r = Math.hypot(x - 14, z + 12);
    h = lerp(h, 6.0, (1 - smoothstep(14, 30, r)) * 0.95);
    const m = Math.hypot(x - 14, z + 14);
    h += (1 - smoothstep(3.5, 12, m)) * 2.0;
  }
  // 后山台地（落地台 + 三界门前）
  h = lerp(h, 3.0, rectMask(x, z, 0, -34, 14, 8.5, 3.2) * 0.97);
  // 深潭（心渊塔所在）
  {
    const r = Math.hypot((x - WATER.x) / WATER.rx, (z - WATER.z) / WATER.rz);
    h = lerp(h, -3.6, (1 - smoothstep(0.72, 1.18, r)) * 0.96);
  }
  // 潭北崖壁（塔后瀑布）：临潭起崖
  h += smoothstep(65, 76, -z) * 19 * (0.72 + 0.28 * fbm(x * 0.03, z * 0.02, 3, 5));
  h += smoothstep(74, 100, -z) * 12;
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

/* 地形：heightfield + 顶点色 + 弹坑 + 重置 */
function makeTerrain(scene, shadow) {
  const geo = new THREE.PlaneGeometry(SX, SZ, SEGX, SEGZ);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  const H = new Float32Array(GX * GZ);
  const vIndex = new Int32Array(GX * GZ);
  for (let k = 0; k < pos.count; k++) {
    const x = pos.getX(k), z = pos.getZ(k);
    const gi = clamp(Math.round((x + HX) / CX), 0, SEGX);
    const gj = clamp(Math.round((z + HZ) / CZ), 0, SEGZ);
    const cell = gj * GX + gi;
    const h = baseHeight(x, z);
    pos.setY(k, h);
    H[cell] = h;
    vIndex[cell] = k;
  }
  geo.computeVertexNormals();

  const colors = new Float32Array(pos.count * 3);
  const cTmp = new THREE.Color();
  const rnd = makeRng(424242);
  for (let k = 0; k < pos.count; k++) {
    const x = pos.getX(k), z = pos.getZ(k), h = pos.getY(k);
    const gi = clamp(Math.round((x + HX) / CX), 0, SEGX);
    const gj = clamp(Math.round((z + HZ) / CZ), 0, SEGZ);
    const hl = H[gj * GX + Math.max(0, gi - 1)], hr = H[gj * GX + Math.min(SEGX, gi + 1)];
    const hd = H[Math.max(0, gj - 1) * GX + gi], hu = H[Math.min(SEGZ, gj + 1) * GX + gi];
    const slope = Math.hypot((hr - hl) / (2 * CX), (hu - hd) / (2 * CZ));
    const n = fbm(x * 0.05, z * 0.05, 3, 5);
    cTmp.copy(PAL.grassA).lerp(PAL.grassB, clamp(0.5 + 0.5 * n, 0, 1));
    cTmp.lerp(PAL.rock, smoothstep(0.55, 1.35, slope + h / 90) * 0.88);
    if (slope > 1.4) cTmp.lerp(PAL.rockD, 0.5);
    if (h < -0.6) cTmp.lerp(PAL.bed, smoothstep(-0.6, -3.2, h) * 0.8);
    // 人工台面 / 石径
    let slabW = 0;
    if (Math.abs(x) < 8.6 && z > 33 && z < 45.5) slabW = 0.95;
    if (Math.abs(x) < 7.2 && z >= 45.5 && z < 58) slabW = 0.6;
    if (segDist(x, z, 0, 33, 14, 4) < 3.0) slabW = Math.max(slabW, 0.68);
    if (Math.hypot(x - 14, z + 12) < 19) slabW = Math.max(slabW, 0.55 * (1 - smoothstep(12, 19, Math.hypot(x - 14, z + 12))));
    if (Math.abs(x) < 15 && z > -44 && z < -23) slabW = Math.max(slabW, 0.42);
    if (Math.abs(x) < 3.4 && z > -44 && z < -23) slabW = 0.72;
    if (Math.hypot(x - LANDING.x, z - LANDING.z) < 7.2) slabW = 0.88;
    if (slabW > 0) cTmp.lerp(PAL.slab, slabW);
    const shade = 0.9 + rnd() * 0.18;
    colors[k * 3] = cTmp.r * shade;
    colors[k * 3 + 1] = cTmp.g * shade;
    colors[k * 3 + 2] = cTmp.b * shade;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const cAttr = geo.attributes.color;
  const baseCol = colors.slice();
  const baseH = H.slice();

  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true, roughness: 0.97, metalness: 0.0, map: terrainTexture(),
  });
  mat.map.repeat.set(26, 18);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = shadow;
  mesh.castShadow = false;
  scene.add(mesh);

  function heightAt(x, z) {
    const gx = (x + HX) / CX, gz = (z + HZ) / CZ;
    const i = clamp(Math.floor(gx), 0, SEGX - 1), j = clamp(Math.floor(gz), 0, SEGZ - 1);
    const u = clamp(gx - i, 0, 1), v = clamp(gz - j, 0, 1);
    const ha = H[j * GX + i], hb = H[j * GX + i + 1], hc = H[(j + 1) * GX + i], hd = H[(j + 1) * GX + i + 1];
    return lerp(lerp(ha, hb, u), lerp(hc, hd, u), v);
  }

  function crater(x, z, r, depth, o = {}) {
    const tint = o.tint === 'gold' ? PAL.scorchGold : o.tint === 'cyan' ? PAL.scorchCyan : PAL.scorch;
    const reach = r + 3.0;
    const i0 = Math.max(0, Math.floor((x - reach + HX) / CX));
    const i1 = Math.min(SEGX, Math.ceil((x + reach + HX) / CX));
    const j0 = Math.max(0, Math.floor((z - reach + HZ) / CZ));
    const j1 = Math.min(SEGZ, Math.ceil((z + reach + HZ) / CZ));
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        const cell = j * GX + i;
        const wx = -HX + i * CX, wz = -HZ + j * CZ;
        const d = Math.hypot(wx - x, wz - z);
        if (d > reach) continue;
        const f = 1 - smoothstep(0, reach, d);
        const df = Math.pow(f, 1.35);
        H[cell] -= depth * df;
        const vi = vIndex[cell];
        if (vi === undefined) continue;
        pos.setY(vi, H[cell]);
        const k = clamp(df * 1.3, 0, 1);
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

  function reset() {
    H.set(baseH);
    for (let cell = 0; cell < H.length; cell++) {
      const vi = vIndex[cell];
      if (vi === undefined) continue;
      pos.setY(vi, H[cell]);
    }
    cAttr.array.set(baseCol);
    pos.needsUpdate = true;
    cAttr.needsUpdate = true;
    geo.computeVertexNormals();
  }

  return { mesh, geo, heightAt, crater, reset, H, interior: (x, z) => Math.abs(x) < HX || Math.abs(z) < HZ };
}

/* 草：InstancedMesh + onBeforeCompile 风吹 / 被玩家推开 */
function makeGrass(scene, terrain, shadow) {
  const rnd = makeRng(20261216);
  const spots = [];
  let tries = 0;
  while (spots.length < 6200 && tries < 42000) {
    tries++;
    const x = (rnd() * 2 - 1) * 64;
    const z = -84 + rnd() * 154;
    const h = terrain.heightAt(x, z);
    if (h < -0.55) continue;
    // 避开石径 / 广场 / 深潭 / 巨剑墓心
    if (Math.abs(x) < 9.2 && z > 32 && z < 59) continue;
    if (segDist(x, z, 0, 33, 14, 4) < 4.6) continue;
    if (Math.hypot(x - 14, z + 12) < 16) continue;
    if (Math.abs(x) < 16 && z > -46 && z < -22) continue;
    if (((x - WATER.x) / (WATER.rx + 2)) ** 2 + ((z - WATER.z) / (WATER.rz + 2)) ** 2 < 1) continue;
    const slope = Math.hypot(terrain.heightAt(x + 1.5, z) - terrain.heightAt(x - 1.5, z), terrain.heightAt(x, z + 1.5) - terrain.heightAt(x, z - 1.5)) / 3;
    if (slope > 0.85) continue;
    spots.push([x, h, z]);
  }
  const base = new THREE.PlaneGeometry(0.95, 1.0);
  base.translate(0, 0.5, 0);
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
          transformed.xz += normalize(d + vec2(0.001)) * (push * 1.25 * bend);
        }`);
  };
  mat.customProgramCacheKey = () => 'yj-grass';
  const mesh = new THREE.InstancedMesh(base, mat, spots.length);
  mesh.frustumCulled = false;
  mesh.receiveShadow = shadow;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
  const col = new THREE.Color();
  const palA = new THREE.Color('#597047'), palB = new THREE.Color('#96a468');
  const items = [];
  const burntCol = new THREE.Color('#2b231d');
  for (let i = 0; i < spots.length; i++) {
    const [x, h, z] = spots[i];
    const sc = 0.75 + rnd() * 0.95, sy = 0.55 + rnd() * 0.9;
    const flip = rnd() < 0.5 ? -1 : 1;
    const baseCol = palA.clone().lerp(palB, rnd()).multiplyScalar(0.8 + rnd() * 0.35);
    items.push({ x, h, z, sc, sy, flip, baseCol });
    p.set(x, h - 0.04, z); s.set(sc * flip, sy, 1);
    m.compose(p, q.identity(), s);
    mesh.setMatrixAt(i, m);
    mesh.setColorAt(i, baseCol);
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  scene.add(mesh);

  // 弹坑后：范围内草贴新地形高度，坑心草烧焦缩小
  function relevel(cx, cz, r) {
    if (!(r > 0)) return;
    const rr = r * r;
    let dirty = false;
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      const dx = it.x - cx, dz = it.z - cz;
      const d2 = dx * dx + dz * dz;
      if (d2 > rr) continue;
      const d = Math.sqrt(d2);
      const burn = d < r * 0.8;
      const y = terrain.heightAt(it.x, it.z) - 0.04;
      const k = burn ? 0.15 : 1;
      p.set(it.x, y, it.z);
      s.set(it.sc * it.flip * k, it.sy * (burn ? 0.32 : 0.9), 1);
      m.compose(p, q.identity(), s);
      mesh.setMatrixAt(i, m);
      if (burn) mesh.setColorAt(i, burntCol);
      dirty = true;
    }
    if (dirty) {
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  }
  function resetGrass() {
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      p.set(it.x, it.h - 0.04, it.z);
      s.set(it.sc * it.flip, it.sy, 1);
      m.compose(p, q.identity(), s);
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, it.baseCol);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }
  return { mesh, uTime, uPlayer, relevel, resetGrass };
}

/* ------------------------------------------------------------------ */
/* 构件小工具                                                          */
/* ------------------------------------------------------------------ */
function makeBreakable(o) {
  return {
    id: o.id, label: o.label, kind: o.kind, hp: o.hp, maxHp: o.hp, radius: o.radius,
    center: o.center, group: o.group, alive: true, giant: !!o.giant, cracked: false,
    shake: 0, phase: Math.random() * 6.28, basePos: o.group.position.clone(),
    debris: o.debris || { count: 12, size: 0.5, color: null },
  };
}
function lampGroup(ctx, S, x, y, z, o = {}) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  S.add(g);
  K.addStoneLamp(ctx, g, { x: 0, y: 0, z: 0, s: o.s || 1.08, color: o.color || 0xffc98a, glow: 1 });
  K.addGlowSprite(ctx, g, { x: 0, y: 2.05, z: 0, color: o.color || 0xffd39a, size: 3.0, opacity: 0.34, map: 'glow' });
  return g;
}

/* ---------- 山门 · 云阶 ---------- */
function buildGate(ctx, S, terrain, breakables) {
  const T = (x, z) => terrain.heightAt(x, z);
  const slab = K.std(ctx, 'yj_slab', { map: getBase().slab, color: 0xa7b0aa, roughness: 0.95 });
  const stone = K.std(ctx, 'yj_stone', { map: getBase().stone, color: 0x9aa29c, roughness: 0.9 });
  const cliff = K.matCliff(ctx, 0x75837f, 'yj_cliff');
  const wood = K.std(ctx, 'yj_wood', { map: getBase().wood, color: 0x8a6f56, roughness: 0.86 });
  const gold = K.matGold(ctx);

  /* 牌坊平台 + 石阶（自南面低台升上牌坊） */
  const TOP = 1.6;
  K.put(S, K.boxGeo(18.4, 0.5, 9.6, [8, 4]), slab, { y: TOP - 0.25, z: 38.4, recv: true, cast: ctx.shadow });
  K.addStepFlight(ctx, S, { x: 0, y: 0.4, z: 44.6, w: 8.6, n: 6, rise: 0.2, run: 0.5, mat: slab, shadow: ctx.shadow });
  K.addRailing(ctx, S, { x0: -5.6, z0: 44.6, x1: -5.6, z1: 41.5, y: 0.42, h: 0.92, mat: stone, postEvery: 1.1 });
  K.addRailing(ctx, S, { x0: 5.6, z0: 44.6, x1: 5.6, z1: 41.5, y: 0.42, h: 0.92, mat: stone, postEvery: 1.1 });

  /* 三间大牌坊（约 13m 高） */
  const G = K.group(S, 0, TOP, 41.5, 0);
  const h = 10.4;
  for (const px of [-6.8, -2.6, 2.6, 6.8]) {
    K.put(G, K.boxGeo(0.86, h, 0.86), stone, { x: px, y: h / 2, z: 0, cast: ctx.shadow, recv: true });
    K.put(G, K.boxGeo(1.3, 0.72, 1.3), stone, { x: px, y: 0.36, z: 0, recv: true, cast: ctx.shadow });
    K.put(G, K.boxGeo(1.1, 0.32, 1.1), stone, { x: px, y: h + 0.16, z: 0 });
    K.put(G, K.boxGeo(1.14, 0.14, 1.14), gold, { x: px, y: h + 0.4, z: 0 });
  }
  K.put(G, K.boxGeo(15.6, 0.52, 0.78), wood, { y: h - 1.05, z: 0, cast: ctx.shadow });
  K.put(G, K.boxGeo(15.8, 0.1, 0.86), gold, { y: h - 0.72, z: 0 });
  K.put(G, K.boxGeo(14.4, 0.4, 0.6), wood, { y: h - 3.2, z: 0 });
  K.put(G, K.boxGeo(14.6, 0.08, 0.66), gold, { y: h - 2.94, z: 0 });
  K.put(G, K.boxGeo(10.2, 0.32, 0.46), wood, { y: h - 4.2, z: 0 });
  K.addPlaque(ctx, G, { text: '灵墟', x: 0, y: h - 2.1, z: 0.62, w: 3.1, h: 1.12, sub: '' });
  K.addGlowSprite(ctx, G, { x: 0, y: h - 2.1, z: 1.05, color: 0xffd9a6, size: 4.6, opacity: 0.3, map: 'glow' });
  FX.addPoint(ctx, G, { x: 0, y: h - 1.8, z: 2.4, color: 0xffd2a0, intensity: 10, distance: 22, flicker: 0.16, phase: 1.3 });
  K.addRoof(ctx, G, { x: 0, y: h + 0.72, z: 0, w: 10.6, d: 3.2, h: 1.36, rw: 4.1, lift: 0.8, tileColor: '#3b464a', ridgeColor: '#1f2528', gold: true, finial: true, tileScale: 0.86, shadow: ctx.shadow });
  for (const sx of [-5.25, 5.25]) {
    K.addRoof(ctx, G, { x: sx, y: h + 0.16, z: 0, w: 4.9, d: 2.5, h: 0.9, rw: 1.9, lift: 0.5, tileColor: '#3b464a', ridgeColor: '#1f2528', gold: true, finial: true, tileScale: 0.8, shadow: ctx.shadow });
  }
  for (const lx of [-3.1, 3.1]) {
    K.addLantern(ctx, G, { x: lx, y: h - 2.9, z: 0.68, s: 0.82, hang: 0.55 });
    K.addGlowSprite(ctx, G, { x: lx, y: h - 3.55, z: 0.72, color: 0xffb968, size: 2.2, opacity: 0.32, map: 'glow' });
  }
  // 牌坊平台上的石狮（可击碎）
  for (const sx of [-4.7, 4.7]) {
    const lg = new THREE.Group(); lg.position.set(sx, TOP, 40.2); S.add(lg);
    P.addLion(ctx, lg, { x: 0, y: 0, z: 0, ry: sx < 0 ? 0.22 : -0.22, s: 1.25 });
    breakables.push(makeBreakable({
      id: 'lion_' + (sx < 0 ? 'l' : 'r'), label: '石狮', kind: 'lion', hp: 2, radius: 1.7,
      center: new THREE.Vector3(sx, TOP + 1.2, 40.2), group: lg, debris: { count: 12, size: 0.5 },
    }));
  }
  // 牌坊两侧石栏杆（可击碎，各一段）
  for (const sx of [-1, 1]) {
    const rg = new THREE.Group(); S.add(rg);
    K.addRailing(ctx, rg, { x0: sx * 9.1, z0: 35.6, x1: sx * 9.1, z1: 42.2, y: TOP, h: 0.98, mat: stone, postEvery: 1.7 });
    breakables.push(makeBreakable({
      id: 'gate_rail_' + sx, label: '石栏杆', kind: 'rail', hp: 2, radius: 2.8,
      center: new THREE.Vector3(sx * 9.1, TOP + 0.8, 38.9), group: rg, debris: { count: 12, size: 0.42 },
    }));
  }

  /* 参道石灯两列（前两对可击碎）、立碑、古松、石、幡 */
  const lampRows = [[5.6, 46.6], [-5.6, 46.6], [5.9, 52.4], [-5.9, 52.4], [6.2, 57.5], [-6.2, 57.5]];
  lampRows.forEach(([lx, lz], i) => {
    const y = T(lx, lz) - 0.04;
    const g = lampGroup(ctx, S, lx, y, lz, { s: 1.06 });
    if (i < 4) {
      breakables.push(makeBreakable({
        id: 'gate_lamp_' + i, label: '石灯', kind: 'lamp', hp: 2, radius: 1.5,
        center: new THREE.Vector3(lx, y + 1.5, lz), group: g, debris: { count: 14, size: 0.55 },
      }));
    }
  });
  for (const sx of [-7.4, 7.4]) {
    const zz = 49.5;
    const g = new THREE.Group(); g.position.set(sx, T(sx, zz) - 0.05, zz); S.add(g);
    P.addStele(ctx, g, { x: 0, y: 0, z: 0, ry: sx < 0 ? 0.22 : -0.22, tilt: 0.1, h: 2.8, w: 1.18, seed: sx < 0 ? 4 : 9 });
    breakables.push(makeBreakable({
      id: 'gate_stele_' + (sx < 0 ? 'l' : 'r'), label: '山门碑', kind: 'stele', hp: 2, radius: 1.7,
      center: new THREE.Vector3(sx, T(sx, zz) + 1.4, zz), group: g, debris: { count: 14, size: 0.55 },
    }));
  }
  const pines = [
    [-14.5, 44, 10.5, 0.24, 3], [-16.5, 38, 12, -0.22, 7], [-17, 50, 8.2, 0.28, 11], [17.2, 49, 8.8, -0.3, 13],
    [-21, 60, 7.2, 0.15, 17], [21.5, 59, 7.6, -0.15, 19], [-12.5, 28, 10.5, 0.18, 23], [31, 23, 11.5, -0.18, 29],
    [-27, 37, 9.2, 0.3, 31], [30, 36, 9.6, -0.3, 37], [24, 68, 7.2, 0.2, 41], [-24, 69, 7.6, -0.2, 43],
  ];
  for (const [px, pz, ph, lead, seed] of pines) {
    K.addPine(ctx, S, { x: px, y: T(px, pz) - 0.12, z: pz, h: ph, lean: [lead, lead * 0.5], seed, shadow: ctx.shadow });
  }
  K.addBroadTree(ctx, S, { x: -19, y: T(-19, 33) - 0.1, z: 33, h: 9.6, r: 0.5, seed: 5, canopyR: 1.2, leafSize: 3.8, shadow: ctx.shadow });
  K.addBroadTree(ctx, S, { x: 29, y: T(29, 30) - 0.1, z: 30, h: 10.2, r: 0.55, seed: 8, canopyR: 1.25, leafSize: 3.8, shadow: ctx.shadow });
  for (const [rx, rz, s, sy] of [[-15, 38, 2.6, 1.7], [15.5, 42, 3.0, 1.9], [-13.5, 57, 2.0, 1.3], [14, 58, 2.4, 1.6], [-19, 31, 3.5, 2.4], [19.5, 29, 3.8, 2.6], [-29, 48, 3.4, 2.1], [30, 50, 3.8, 2.3]]) {
    K.addRock(ctx, S, { x: rx, y: T(rx, rz) - 0.2, z: rz, sx: s, sy, sz: s * 0.9, seed: (rx * 7 + rz * 3) | 0 || 3, color: 0x8a938c, shadow: ctx.shadow, detail: 2 });
  }
  K.addBanner(ctx, S, { text: '问道', x: -8.6, y: T(-8.6, 47.8), z: 47.8, ry: 0.1, h: 7.0, w: 0.95, clothH: 3.0, seed: 3 });
  K.addBanner(ctx, S, { text: '登仙', x: 8.6, y: T(8.6, 47.8), z: 47.8, ry: -0.1, h: 7.0, w: 0.95, clothH: 3.0, seed: 5 });
  return { TOP };
}

/* ---------- 剑冢 · 万剑 ---------- */
function buildSword(ctx, S, terrain, breakables, giantRef) {
  const T = (x, z) => terrain.heightAt(x, z);
  const slab = K.std(ctx, 'yj_slab', { map: getBase().slab, color: 0xa7b0aa, roughness: 0.95 });
  const stone = K.std(ctx, 'yj_stone', { map: getBase().stone, color: 0x9aa29c, roughness: 0.9 });
  const iron = K.matIron(ctx);
  const steel = K.matSteel(ctx);

  /* 镇冢巨剑（42m 折剑）+ 石丘 + 法阵 */
  const gx = 14, gz = -14;
  const gy = T(gx, gz) + 0.6;
  K.addRock(ctx, S, { x: gx, y: gy - 0.4, z: gz, sx: 7.5, sy: 2.8, sz: 6.5, seed: 21, color: 0x7d8078, shadow: ctx.shadow, detail: 3 });
  const giantGroup = new THREE.Group();
  giantGroup.position.set(0, 0, 0);
  S.add(giantGroup);
  const giantSteel = new THREE.MeshStandardMaterial({
    color: 0xc3d2d6, roughness: 0.34, metalness: 0.55, emissive: 0x35525c, emissiveIntensity: 0.55,
  });
  K.addSword(ctx, giantGroup, { x: gx, y: gy + 0.8, z: gz, len: 42, tilt: 0.06, tiltZ: 0.02, yaw: 0.42, scale: 1, glow: 1, giant: true, mat: giantSteel, runeGlow: 1 });
  FX.addBaguaArray(ctx, S, { x: gx, y: T(gx, -13) + 0.14, z: -13, size: 27, opacity: 0.32, spin: 0.02, pulse: 0.22, tone: '#ffd7a2', tone2: '#c98a52' });
  K.addGlowSprite(ctx, S, { x: gx, y: gy + 17, z: gz + 1.5, color: 0xffd9a8, size: 13, opacity: 0.26, map: 'star' });
  FX.addPoint(ctx, S, { x: gx, y: gy + 9, z: gz + 5, color: 0xffd39a, intensity: 16, distance: 42, flicker: 0.16, phase: 2.1 });
  // 巨剑本身作为巨构（不整座塌）
  const giantB = makeBreakable({
    id: 'giant_sword', label: '镇冢巨剑', kind: 'giant', hp: 12, radius: 7,
    center: new THREE.Vector3(gx, gy + 6, gz), group: giantGroup, giant: true,
    debris: { count: 20, size: 0.9 },
  });
  breakables.push(giantB);
  if (giantRef) giantRef.push(giantB);

  /* 四条粗铁链（可斩断） */
  const anchors = [[-7, -2, 2.6], [35, -5, 2.8], [-18, -26, 3.0], [43, -30, 2.8]];
  anchors.forEach(([ax, az, s], i) => {
    const ay = T(ax, az);
    K.addRock(ctx, S, { x: ax, y: ay + 0.2, z: az, sx: 4.6, sy: 3.0 * s, sz: 4.2, seed: (ax * 3 + az) | 0 || 5, color: 0x74776f, shadow: ctx.shadow, detail: 3 });
    const cg = new THREE.Group(); S.add(cg);
    K.addChain(ctx, cg, {
      from: [gx + (ax < gx ? -0.9 : 0.9), gy + 15 + (az < gz ? 3 : 7), gz + (az < gz ? -0.8 : 0.8)],
      to: [ax, ay + 4.2 * s, az], sag: 2.7, mat: iron, radius: 0.09, thickness: 0.03, spacing: 0.22,
    });
    const chainB = makeBreakable({
      id: 'chain_' + i, label: '锁山铁链', kind: 'chain', hp: 1, radius: 2.0,
      center: new THREE.Vector3((gx + ax) / 2, (gy + 15 + ay + 4.2 * s) / 2, (gz + az) / 2), group: cg,
      debris: { count: 18, size: 0.5 },
    });
    chainB.line = { x1: gx, z1: gz, x2: ax, z2: az };
    breakables.push(chainB);
  });

  /* 九柄可斩断的插剑 + 若干远剑 */
  const field = [[5, 2], [23, 0], [6.5, -7], [22, -8], [1, -12], [27, -15], [8.5, -21], [20.5, -22], [-1, -22]];
  field.forEach(([fx, fz], i) => {
    const fy = T(fx, fz) + 0.25;
    const g = new THREE.Group();
    g.position.set(fx, fy, fz);
    S.add(g);
    const bladeLen = 4.6 + (i % 3) * 0.5;
    K.addSword(ctx, g, { x: 0, y: 0, z: 0, len: bladeLen, tilt: 0.16 + (i % 4) * 0.045, tiltZ: ((i % 3) - 1) * 0.07, yaw: i * 0.9, scale: 1, glow: 0, mat: steel, runeGlow: 0 });
    K.addRock(ctx, g, { x: 0, y: -0.1, z: 0, sx: 0.9, sy: 0.45, sz: 0.8, seed: i + 5, color: 0x83847c, shadow: ctx.shadow });
    breakables.push(makeBreakable({
      id: 'sword_' + i, label: '插剑', kind: 'sword', hp: 2, radius: 2.0,
      center: new THREE.Vector3(fx, fy + 1.9, fz), group: g, debris: { count: 12, size: 0.42 },
    }));
  });
  for (const [fx, fz, sc] of [[-5, -8, 0.9], [33, -10, 1.0], [-9, -23, 1.05], [37, -28, 0.95], [14, -31, 1.1], [4, -36, 0.9], [24, -38, 1.0], [-2, 8, 0.85], [30, 10, 0.9], [9, -1, 0.62], [19, -2.5, 0.66]]) {
    K.addSword(ctx, S, { x: fx, y: T(fx, fz) - 0.1, z: fz, len: 5.8 * sc, tilt: 0.2 + ((fx + fz) % 5) * 0.02, tiltZ: ((fx - fz) % 3) * 0.03, yaw: fx * 0.6 + fz * 0.3, glow: 0, mat: steel, runeGlow: 0 });
  }

  /* 百剑碑林：8 座可断碑 */
  const stelePos = [[3.5, 7-0, 0.3], [24.5, 6, -0.3], [-2, -16, 0.4], [29, -18, -0.42], [7, -27, 0.18], [21, -28, -0.2], [-4, 0, 0.12], [32, -2, -0.16]];
  stelePos.forEach(([sx, sz, ry], i) => {
    const sy = T(sx, sz) - 0.06;
    const g = new THREE.Group(); g.position.set(sx, sy, sz); S.add(g);
    P.addStele(ctx, g, { x: 0, y: 0, z: 0, ry, tilt: 0.1 + (i % 3) * 0.04, h: 2.5 + (i % 2) * 0.55, w: 1.06, seed: 3 + i * 2 });
    breakables.push(makeBreakable({
      id: 'sword_stele_' + i, label: '剑碑', kind: 'stele', hp: 2, radius: 1.7,
      center: new THREE.Vector3(sx, sy + 1.35, sz), group: g, debris: { count: 14, size: 0.52 },
    }));
  });

  /* 枯松（两株可斩断）、石灯（两盏可击碎）、岩石、幡 */
  const deadPines = [[-2.5, 4, 6.2, 3], [31, 2, 6.6, 5]];
  deadPines.forEach(([px, pz, ph, seed], i) => {
    const y = T(px, pz) - 0.1;
    const g = new THREE.Group(); g.position.set(px, y, pz); S.add(g);
    K.addPine(ctx, g, { x: 0, y: 0, z: 0, h: ph, lean: [0.25, 0.1], seed, sparse: true, color: 0xc9c2b2, shadow: ctx.shadow });
    breakables.push(makeBreakable({
      id: 'deadpine_' + i, label: '枯松', kind: 'tree', hp: 2, radius: 1.7,
      center: new THREE.Vector3(px, y + 2.0, pz), group: g, debris: { count: 12, size: 0.44 },
    }));
  });
  for (const [lx, lz] of [[7.5, 12.5], [21, 12.5]]) {
    const y = T(lx, lz) - 0.03;
    const g = lampGroup(ctx, S, lx, y, lz, { s: 1.0 });
    breakables.push(makeBreakable({
      id: 'sword_lamp_' + (lx < 14 ? 'l' : 'r'), label: '石灯', kind: 'lamp', hp: 2, radius: 1.5,
      center: new THREE.Vector3(lx, y + 1.5, lz), group: g, debris: { count: 12, size: 0.5 },
    }));
  }
  // 可击碎石栏杆（石台南缘两段）
  for (const sx of [-1, 1]) {
    const rg = new THREE.Group(); S.add(rg);
    K.addRailing(ctx, rg, { x0: 14 + sx * 6, z0: 7.5, x1: 14 + sx * 16, z1: 8.6, y: T(14 + sx * 12, 8) + 0.05, h: 1.0, mat: stone, postEvery: 2.0 });
    breakables.push(makeBreakable({
      id: 'sword_rail_' + sx, label: '石栏杆', kind: 'rail', hp: 2, radius: 3.2,
      center: new THREE.Vector3(14 + sx * 11, T(14 + sx * 11, 8) + 0.9, 8.1), group: rg, debris: { count: 12, size: 0.42 },
    }));
  }
  for (const [px, pz, ph, seed] of [[-12, 16, 6.5, 3], [42, 16, 7, 5], [-16, -36, 6, 9], [44, -38, 6.4, 13], [-10, -28, 5.6, 17], [38, -2, 5.8, 19], [-18, 4, 6.8, 23], [46, 2, 7, 29], [-6, -4, 4.8, 31], [34, 12, 5.0, 37]]) {
    K.addPine(ctx, S, { x: px, y: T(px, pz) - 0.1, z: pz, h: ph, lean: [0.25, 0.1], seed, sparse: true, color: 0xc9c2b2, shadow: ctx.shadow });
  }
  for (const [rx, rz, s, sy] of [[-8, 28, 2.8, 1.6], [36, 29, 2.4, 1.4], [-20, -8, 3.8, 2.4], [48, -16, 4.0, 2.5], [-14, -34, 3.8, 2.4], [42, -36, 3.6, 2.2]]) {
    K.addRock(ctx, S, { x: rx, y: T(rx, rz) - 0.2, z: rz, sx: s, sy, sz: s * 0.9, seed: (rx * 5 + rz * 7) | 0 || 7, color: 0x7c7d76, shadow: ctx.shadow, detail: 2 });
  }
  K.addBanner(ctx, S, { text: '剑冢', x: 4.4, y: T(4.4, 16.5), z: 16.5, ry: 0.12, h: 6.0, w: 0.9, clothH: 2.6, bg: '#4a3b32', bg2: '#332822', fg: '#e8d5a6', seed: 3 });
  K.addBanner(ctx, S, { text: '万剑', x: 23.6, y: T(23.6, 16.5), z: 16.5, ry: -0.12, h: 6.0, w: 0.9, clothH: 2.6, bg: '#4a3b32', bg2: '#332822', fg: '#e8d5a6', seed: 5 });
  void slab; void stone;
}

/* ---------- 后山 · 三界门 + 心渊塔 ---------- */
function doorGroup(ctx, S, x, y, z, { text, accent, accentCss }, breakables) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  S.add(g);
  const stone = K.std(ctx, 'yj_stone', { map: getBase().stone, color: 0x9aa29c, roughness: 0.9 });
  const dark = K.matDark(ctx, 0x1c2226, 'yj_dark');
  const wood = K.std(ctx, 'yj_wood', { map: getBase().wood, color: 0x8a6f56, roughness: 0.86 });
  const gold = K.matGold(ctx);
  K.put(g, K.boxGeo(4.6, 0.46, 2.6), stone, { y: 0.23, z: 0.5, recv: true, cast: ctx.shadow });
  K.put(g, K.boxGeo(3.9, 0.26, 1.0), stone, { y: 0.13, z: 1.85, recv: true });
  for (const px of [-1.78, 1.78]) {
    K.put(g, K.boxGeo(0.56, 4.8, 0.56), stone, { x: px, y: 2.78, z: 0, cast: ctx.shadow, recv: true });
    K.put(g, K.boxGeo(0.8, 0.38, 0.8), stone, { x: px, y: 5.3, z: 0 });
    K.put(g, K.boxGeo(0.72, 0.11, 0.72), gold, { x: px, y: 5.54, z: 0 });
  }
  K.put(g, K.boxGeo(3.3, 4.3, 0.38), dark, { y: 2.6, z: -0.24 });
  K.put(g, K.boxGeo(4.5, 0.44, 0.62), wood, { y: 4.92, z: 0, cast: ctx.shadow });
  K.put(g, K.boxGeo(4.6, 0.09, 0.68), gold, { y: 5.16, z: 0 });
  const veilMat = new THREE.MeshBasicMaterial({
    color: accent, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
  });
  for (const px of [-0.86, 0.86]) {
    const veil = new THREE.Mesh(new THREE.PlaneGeometry(1.56, 4.1), veilMat);
    veil.position.set(px, 2.55, 0.0);
    g.add(veil);
  }
  const seam = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 4.0), new THREE.MeshBasicMaterial({ color: accentCss, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  seam.position.set(0, 2.55, 0.06);
  g.add(seam);
  K.addPlaque(ctx, g, { text, x: 0, y: 4.46, z: 0.38, w: 1.66, h: 0.58 });
  K.addRoof(ctx, g, { x: 0, y: 5.6, z: 0, w: 5.2, d: 2.3, h: 0.88, rw: 2.05, lift: 0.46, tileColor: '#333c40', ridgeColor: '#1b2124', gold: true, finial: true, tileScale: 0.72, shadow: ctx.shadow });
  for (const lx of [-2.5, 2.5]) {
    K.addLantern(ctx, g, { x: lx, y: 3.65, z: 0.55, s: 0.66, color: accent, hang: 0.5 });
    K.addGlowSprite(ctx, g, { x: lx, y: 3.25, z: 0.6, color: accent, size: 2.0, opacity: 0.34, map: 'glow' });
  }
  K.addGlowSprite(ctx, g, { x: 0, y: 2.5, z: 0.34, color: accent, size: 4.8, opacity: 0.24, map: 'glow' });
  breakables.push(makeBreakable({
    id: 'gate_' + text, label: text + '门', kind: 'giant', hp: 6, radius: 3.0,
    center: new THREE.Vector3(x, y + 2.9, z), group: g, giant: true, debris: { count: 18, size: 0.62 },
  }));
  return g;
}

function buildBackhill(ctx, S, terrain, breakables, giantRef) {
  const T = (x, z) => terrain.heightAt(x, z);
  const stone = K.std(ctx, 'yj_stone', { map: getBase().stone, color: 0x9aa29c, roughness: 0.9 });
  const slab = K.std(ctx, 'yj_slab', { map: getBase().slab, color: 0xa7b0aa, roughness: 0.95 });
  const cliff = K.matCliff(ctx, 0x5e6b67, 'yj_cliff');
  const gold = K.matGold(ctx);
  const iron = K.matIron(ctx);

  /* 三界门（心渊 / 剑狱 / 烬灯） */
  const GY = 3.0;
  const doors = [
    { x: -7.4, text: '心渊', accent: 0x7fe0d0, accentCss: '#9ff2e4' },
    { x: 0, text: '剑狱', accent: 0x9fc7ff, accentCss: '#c2dcff' },
    { x: 7.4, text: '烬灯', accent: 0xffb56a, accentCss: '#ffc98a' },
  ];
  for (const d of doors) {
    const g = doorGroup(ctx, S, d.x, GY, -41.5, d, breakables);
    giantRef.push(breakables[breakables.length - 1]);
    K.addStepFlight(ctx, S, { x: d.x, y: GY - 0.1, z: -37.5, w: 3.8, n: 3, rise: 0.14, run: 0.46, mat: slab, shadow: ctx.shadow });
    void g;
  }
  K.addPlaque(ctx, S, { text: '三界门径', x: 0, y: GY + 7.4, z: -42.7, w: 2.8, h: 0.78 });
  FX.addPoint(ctx, S, { x: 0, y: GY + 3.4, z: -38.6, color: 0xb9e6dc, intensity: 9, distance: 22, flicker: 0.2, phase: 1.1 });

  /* 心渊塔：深潭小岛 + 三层塔（约 24m）+ 铁索 + 塔顶暖光 */
  const towerX = 0, towerZ = -58;
  const towerBaseY = -1.4;
  K.put(S, K.boxGeo(10.4, 3.8, 10.4, [4, 4]), cliff, { x: towerX, y: towerBaseY - 1.6, z: towerZ, recv: true, cast: ctx.shadow });
  K.put(S, K.boxGeo(9.2, 0.6, 9.2, [4, 4]), slab, { x: towerX, y: towerBaseY + 0.3, z: towerZ, recv: true, cast: ctx.shadow });
  const tower = K.group(S, towerX, towerBaseY + 0.6, towerZ, 0);
  const winGlow = K.basic(ctx, 'yj_win', { color: 0xffdca6, toneMapped: false, transparent: true, opacity: 0.9 });
  let ty = 0;
  const tiers = [{ w: 6.8, h: 5.8 }, { w: 5.4, h: 5.0 }, { w: 4.2, h: 4.4 }];
  for (let i = 0; i < tiers.length; i++) {
    const { w, h: hh } = tiers[i];
    K.put(tower, K.boxGeo(w, hh, w), stone, { y: ty + hh / 2, recv: true, cast: ctx.shadow });
    K.put(tower, K.boxGeo(w * 0.6, hh * 0.66, w + 0.08), K.matDark(ctx, 0x151b1f, 'yj_tower_dark'), { y: ty + hh * 0.52, z: 0 });
    K.put(tower, K.boxGeo(i % 2 ? 0.5 : 0.62, 1.1, 0.1), winGlow, { y: ty + hh * 0.58, z: w / 2 + 0.04, order: 4 });
    K.put(tower, K.boxGeo(0.1, 1.0, i % 2 ? 0.5 : 0.6), winGlow, { x: w / 2 + 0.04, y: ty + hh * 0.58, z: 0, order: 4 });
    K.addRoof(ctx, tower, { x: 0, y: ty + hh + 0.08, z: 0, w: w + 2.4, d: w + 2.4, h: 1.06, rw: (w + 2.4) * 0.4, lift: 0.6, tileColor: '#333c40', ridgeColor: '#1b2124', gold: true, finial: i === tiers.length - 1, tileScale: 0.82, shadow: ctx.shadow });
    ty += hh + 0.42;
  }
  // 塔刹
  K.put(tower, new THREE.CylinderGeometry(0.3, 0.42, 2.6, 8), gold, { y: ty + 1.3 });
  K.put(tower, new THREE.SphereGeometry(0.44, 12, 10), gold, { y: ty + 2.9 });
  K.addGlowSprite(ctx, tower, { x: 0, y: ty + 2.4, z: 0, color: 0xffe0b0, size: 8.5, opacity: 0.4, map: 'glow' });
  K.addGlowSprite(ctx, tower, { x: 0, y: ty + 2.4, z: 0, color: 0xffe9c4, size: 3.4, opacity: 0.55, map: 'star' });
  FX.addPoint(ctx, tower, { x: 0, y: ty + 1.5, z: 2.6, color: 0xffdcae, intensity: 16, distance: 36, flicker: 0.2, phase: 4.2 });
  const towerB = makeBreakable({
    id: 'heart_tower', label: '心渊塔', kind: 'giant', hp: 10, radius: 5.5,
    center: new THREE.Vector3(towerX, towerBaseY + 12, towerZ), group: tower, giant: true,
    debris: { count: 30, size: 1.0 },
  });
  breakables.push(towerB);
  giantRef.push(towerB);

  /* 深潭水面 + 岸边岩 + 铁索 + 瀑布 */
  const water = FX.addWater(ctx, S, {
    x: WATER.x, y: WATER.y, z: WATER.z, w: 56, d: 32, deep: 0x0d2b30, shallow: 0x1f5a58, sky: 0x5a8088,
    opacity: 0.86, speed: 0.6, ripple: 0.55,
  });
  for (const [rx, rz, s, sy] of [[-17, -45, 2.8, 1.6], [17, -46, 3.0, 1.7], [-22, -57, 3.8, 2.3], [22, -59, 3.6, 2.1], [-12, -67, 4.4, 2.9], [13, -68, 4.2, 2.7], [-26, -40, 3.0, 1.9], [27, -42, 3.2, 2.1]]) {
    K.addRock(ctx, S, { x: rx, y: Math.max(T(rx, rz), -2.4) - 0.3, z: rz, sx: s, sy, sz: s * 0.9, seed: (rx * 3 + rz * 5) | 0 || 11, color: 0x66726e, shadow: ctx.shadow, detail: 3 });
  }
  // 塔两侧锁链（可断）
  [[-11, -53], [11, -54]].forEach(([ax, az], i) => {
    const ay = Math.max(T(ax, az), -2.2);
    K.addRock(ctx, S, { x: ax, y: ay - 0.2, z: az, sx: 3.4, sy: 2.6, sz: 3.0, seed: (ax * 7 + az) | 0 || 13, color: 0x646f6b, shadow: ctx.shadow, detail: 2 });
    const cg = new THREE.Group(); S.add(cg);
    K.addChain(ctx, cg, { from: [towerX + (ax < 0 ? -2.6 : 2.6), towerBaseY + 8.2, towerZ + 1.5], to: [ax, ay + 3.4, az], sag: 1.6, mat: iron, radius: 0.07, thickness: 0.026, spacing: 0.2 });
    const chainB = makeBreakable({
      id: 'tower_chain_' + i, label: '塔索', kind: 'chain', hp: 1, radius: 2.0,
      center: new THREE.Vector3((towerX + ax) / 2, towerBaseY + 6, (towerZ + az) / 2), group: cg,
      debris: { count: 14, size: 0.46 },
    });
    chainB.line = { x1: towerX, z1: towerZ, x2: ax, z2: az };
    breakables.push(chainB);
  });
  // 瀑布：塔后北崖水帘（自潭边落至崖顶，贴崖前）
  FX.addWaterfall(ctx, S, { x: 18, y: -0.8, z: -66.2, w: 5.6, h: 20.5, dark: '#3e666f', light: '#e2f0ee', opacity: 0.92 });
  K.addGlowSprite(ctx, S, { x: 18, y: 0.1, z: -65.2, color: 0xbfe4e6, size: 9, opacity: 0.28, map: 'glow' });
  for (const [rx, rz, s, sy] of [[12, -65.6, 3.4, 2.6], [24, -65.8, 3.8, 2.9]]) {
    K.addRock(ctx, S, { x: rx, y: Math.max(T(rx, rz), -2.2) - 0.4, z: rz, sx: s, sy, sz: s * 0.9, seed: (rx * 3 + rz) | 0 || 23, color: 0x5f6d6b, shadow: ctx.shadow, detail: 3 });
  }

  /* 落地台（法阵平台）+ 石灯 + 石柱 */
  const LX = LANDING.x, LZ = LANDING.z, LY = 3.0;
  K.put(S, K.boxGeo(10.6, 0.7, 10.6, [4, 4]), slab, { x: LX, y: LY - 0.36, z: LZ, recv: true, cast: ctx.shadow });
  FX.addBaguaArray(ctx, S, { x: LX, y: LY + 0.04, z: LZ, size: 8.0, opacity: 0.3, spin: 0.03, pulse: 0.2, tone: '#cfe4da', tone2: '#7fae9f' });
  for (const lx of [-5.2, 5.2]) {
    K.addStoneLamp(ctx, S, { x: lx, y: LY, z: LZ + 3.8, s: 1.0 });
    K.addGlowSprite(ctx, S, { x: lx, y: LY + 2.0, z: LZ + 3.8, color: 0xffd6a2, size: 2.6, opacity: 0.32, map: 'glow' });
  }
  for (const [px, pz] of [[-6.6, -24.5], [6.6, -24.5]]) {
    K.put(S, K.boxGeo(0.66, 4.8, 0.66), stone, { x: px, y: LY + 2.4, z: pz, cast: ctx.shadow });
    K.put(S, K.boxGeo(0.88, 0.28, 0.88), gold, { x: px, y: LY + 4.9, z: pz });
    K.addLantern(ctx, S, { x: px, y: LY + 4.1, z: pz + 0.6, s: 0.62, color: 0xffc98a, hang: 0.42 });
  }
  FX.addPoint(ctx, S, { x: 0, y: LY + 3.2, z: LZ, color: 0xffd4a4, intensity: 5, distance: 16, flicker: 0.2, phase: 0.7 });
  // 落地台 → 三界门石径
  for (let i = 0; i < 6; i++) {
    const zz = -31.5 - i * 1.7;
    K.put(S, K.boxGeo(3.4 - i * 0.16, 0.16, 1.35), slab, { x: 0, y: LY + 0.03, z: zz, recv: true });
  }
  /* 岸灯（可击碎） */
  for (const [lx, lz] of [[-5.2, -38.6], [5.2, -38.6]]) {
    const g = lampGroup(ctx, S, lx, GY - 0.02, lz, { s: 1.0, color: 0xffc98a });
    breakables.push(makeBreakable({
      id: 'blamp_' + (lx < 0 ? 'l' : 'r'), label: '旧灯', kind: 'lamp', hp: 2, radius: 1.4,
      center: new THREE.Vector3(lx, GY + 1.5, lz), group: g, debris: { count: 12, size: 0.5 },
    }));
  }
  /* 岸边断碑（可击碎） */
  for (const [sx, sz, ry, seed] of [[-11.5, -34, 0.24, 14], [11.8, -35, -0.22, 18]]) {
    const sy = T(sx, sz) - 0.05;
    const g = new THREE.Group(); g.position.set(sx, sy, sz); S.add(g);
    P.addStele(ctx, g, { x: 0, y: 0, z: 0, ry, tilt: 0.12, h: 2.5, w: 1.05, seed });
    breakables.push(makeBreakable({
      id: 'bh_stele_' + (sx < 0 ? 'l' : 'r'), label: '旧碑', kind: 'stele', hp: 2, radius: 1.7,
      center: new THREE.Vector3(sx, sy + 1.3, sz), group: g, debris: { count: 12, size: 0.5 },
    }));
  }
  /* 古松 / 岩 / 幡 */
  for (const [px, pz, ph, lead, seed] of [[-16, -29, 8.4, 0.22, 3], [16.5, -30, 8.6, -0.22, 7], [-20, -37, 7.2, 0.25, 11], [21, -38, 7.4, -0.25, 13], [-17, -47, 7.8, 0.15, 17], [18, -47, 8.0, -0.15, 19], [-30, -31, 9.2, 0.3, 23], [31, -32, 9.4, -0.3, 29], [-24, -55, 6.2, 0.1, 31], [25, -56, 6.4, -0.1, 37], [-34, -45, 7.4, 0.2, 41], [35, -46, 7.6, -0.2, 43]]) {
    K.addPine(ctx, S, { x: px, y: Math.max(T(px, pz), -1.2) - 0.12, z: pz, h: ph, lean: [lead, lead * 0.5], seed, shadow: ctx.shadow });
  }
  for (const [rx, rz, s, sy] of [[-12, -29, 2.4, 1.5], [12.5, -29, 2.6, 1.6], [-14, -41, 2.8, 1.8], [14, -42, 3.0, 1.9], [-21, -47, 2.6, 1.7], [22, -48, 2.8, 1.8]]) {
    K.addRock(ctx, S, { x: rx, y: Math.max(T(rx, rz), -1.5) - 0.2, z: rz, sx: s, sy, sz: s * 0.9, seed: (rx * 5 + rz * 3) | 0 || 17, color: 0x6a7571, shadow: ctx.shadow, detail: 2 });
  }
  K.addBanner(ctx, S, { text: '后山', x: -9.4, y: T(-9.4, -28.5), z: -28.5, ry: 0.1, h: 6.2, w: 0.9, clothH: 2.7, bg: '#2f4b52', bg2: '#203439', fg: '#e8d9b0', seed: 3 });
  K.addBanner(ctx, S, { text: '秘境', x: 9.4, y: T(9.4, -28.5), z: -28.5, ry: -0.1, h: 6.2, w: 0.9, clothH: 2.7, bg: '#2f4b52', bg2: '#203439', fg: '#e8d9b0', seed: 6 });
  return { landing: { x: LX, y: LY, z: LZ, r: LANDING.r }, water, tower };
}

/* ============================ 场景环境（一图一境：黄昏青绿 + 暗金） ============================ */
function buildEnv(ctx, S) {
  const cfg = {
    sky: {
      top: '#162a3a', mid: '#35566a', horizon: '#dcc8a2', bottom: '#5d6e6c',
      sunDir: [0.52, 0.16, -0.66], sunColor: '#ffd8a4', sunGlow: 0.95, sunPow: 10,
      cloudColor: '#8ea8af', cloudDark: '#3a5560', cloudWarm: '#f2d3aa', cloudAmt: 0.55, cloudScale: 1.35,
      stars: 0.2, horizonBand: 0.38,
    },
    fog: ['#aebfbb', 0.0055],
    expo: 1.03,
    hemi: [0xbfd8e2, 0x3a4034, 0.92],
    sun: [0xffe0b8, 2.3],
    sunOff: [48, 42, 34],
    rings: [
      { radius: 280, height: 110, y: -58, seed: 11, colorTop: '#5f7f86', colorBot: '#2c4652', opacity: 0.78, renderOrder: -60, peaks: 9 },
      { radius: 200, height: 74, y: -40, seed: 23, colorTop: '#45666e', colorBot: '#243c46', opacity: 0.85, renderOrder: -58, peaks: 8 },
      { radius: 132, height: 48, y: -24, seed: 37, colorTop: '#2f4d54', colorBot: '#1b2c32', opacity: 0.92, renderOrder: -56, peaks: 7 },
    ],
    cloud: { y: -8, spread: 150, rMin: 34, rMax: 150, count: 22, size: [70, 130], color: 0xd8e5e0, opacity: 0.44, seed: 9, plane: { y: -12, size: 560, opacity: 0.5, color: 0xd2dfda } },
    mist: [
      { count: 12, x: [-40, 40], y: [2.5, 7], z: [30, 62], size: [24, 38], color: '#d9e5e0', opacity: 0.13, seed: 3 },
      { count: 10, x: [-46, 46], y: [2.5, 9], z: [-70, -40], size: [26, 42], color: '#cfe2e2', opacity: 0.16, seed: 7 },
      { count: 8, x: [-40, 40], y: [5, 12], z: [-24, 16], size: [30, 46], color: '#cdd8d2', opacity: 0.09, seed: 11 },
    ],
    motes: { count: 100, area: { x: [-48, 48], y: [-17, 17], z: [-48, 48] }, center: [0, 14, 0], color: 0xffe6c0, size: 2.2, opacity: 0.5, speed: 1.2, rise: 0.6, seed: 5 },
  };
  S.fog = new THREE.FogExp2(new THREE.Color(cfg.fog[0]), cfg.fog[1]);
  S.background = new THREE.Color(cfg.sky.bottom || '#000');
  FX.addSky(ctx, cfg.sky);
  for (const r of cfg.rings) FX.addMountainRing(ctx, r);
  FX.addCloudSea(ctx, S, cfg.cloud);
  for (const m of cfg.mist) FX.addMist(ctx, S, m);
  FX.addMotes(ctx, S, cfg.motes);
  const hemi = new THREE.HemisphereLight(cfg.hemi[0], cfg.hemi[1], cfg.hemi[2]);
  S.add(hemi);
  const sun = new THREE.DirectionalLight(cfg.sun[0], cfg.sun[1]);
  sun.position.set(cfg.sunOff[0], cfg.sunOff[1], cfg.sunOff[2]);
  sun.castShadow = !!ctx.shadow;
  if (sun.castShadow) {
    sun.shadow.mapSize.set(1024, 1024);
    const sc = sun.shadow.camera;
    sc.left = -52; sc.right = 52; sc.top = 52; sc.bottom = -52; sc.near = 1; sc.far = 190;
    sun.shadow.bias = -0.0008;
    sun.shadow.normalBias = 0.06;
  }
  S.add(sun);
  S.add(sun.target);
  return { fog: S.fog, expo: cfg.expo, hemi, sun, sunOff: new THREE.Vector3(...cfg.sunOff) };
}

/* ------------------------------------------------------------------ */
/* 静态合批：把不透明静态网格按材质合并，显著降低 draw call               */
/* ------------------------------------------------------------------ */
function mergeBucketEntries(entries, ctx, invMatrix) {
  if (!entries || entries.length < 2) return null;
  const items = [];
  let cast = false, recv = false;
  for (const e of entries) {
    const o = e.mesh;
    if (!o.geometry || !o.geometry.attributes.position || !o.geometry.attributes.position.count) continue;
    try {
      const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
      o.updateMatrixWorld(true);
      const m4 = invMatrix ? new THREE.Matrix4().multiplyMatrices(invMatrix, o.matrixWorld) : o.matrixWorld;
      g.applyMatrix4(m4);
      items.push(g);
      cast = cast || o.castShadow;
      recv = recv || o.receiveShadow;
    } catch { /* ignore bad geometry */ }
  }
  if (items.length < 2) return null;
  const merged = K.mergeGeoms(items);
  const mesh = new THREE.Mesh(merged, entries[0].mat);
  mesh.castShadow = cast && !!ctx.shadow;
  mesh.receiveShadow = recv;
  return { mesh, entries };
}

function batchStatic(scene, ctx, terrainMesh, waterMesh, breakables) {
  const isBatchable = (o) => {
    if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh) return false;
    if (Array.isArray(o.material)) return false;
    const m = o.material;
    if (!m || m.transparent || m.isShaderMaterial || m.blending !== THREE.NormalBlending || m.opacity < 0.98) return false;
    if (o.userData && o.userData.noBatch) return false;
    if (!o.geometry || !o.geometry.attributes.position || !o.geometry.attributes.position.count) return false;
    return true;
  };

  // 1) 每个可破坏/巨构组内部按材质合批（保留组自身变换与隐藏/震动）
  const breakableRoots = new Set(breakables.map((b) => b.group));
  for (const b of breakables) {
    const root = b.group;
    if (!root) continue;
    root.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
    const buckets = new Map();
    root.traverse((o) => {
      if (!isBatchable(o)) return;
      const key = o.material.uuid;
      let list = buckets.get(key);
      if (!list) { list = []; buckets.set(key, list); }
      list.push({ mesh: o, mat: o.material });
    });
    for (const entries of buckets.values()) {
      const res = mergeBucketEntries(entries, ctx, inv);
      if (!res) continue;
      for (const e of res.entries) if (e.mesh.parent) e.mesh.parent.remove(e.mesh);
      root.add(res.mesh);
    }
    void breakableRoots;
  }

  // 2) 全场景剩余静态不透明网格按材质合批（排除可破坏组、地形、水面等）
  scene.updateMatrixWorld(true);
  const buckets = new Map();
  for (const b of breakables) {
    if (!b.group) continue;
    const mark = (o) => { o.userData && (o.userData._yjBreakable = true); };
    mark(b.group);
    b.group.traverse(mark);
  }
  const inBreakable = (o) => {
    let p = o;
    while (p && p !== scene) {
      if (p.userData && p.userData._yjBreakable) return true;
      if (breakableRoots.has(p)) return true;
      p = p.parent;
    }
    return false;
  };
  scene.traverse((o) => {
    if (!isBatchable(o)) return;
    if (o === terrainMesh || o === waterMesh) return;
    if (o.material.vertexColors) return;
    if (inBreakable(o)) return;
    const key = o.material.uuid;
    let list = buckets.get(key);
    if (!list) { list = []; buckets.set(key, list); }
    list.push({ mesh: o, mat: o.material });
  });
  for (const entries of buckets.values()) {
    const res = mergeBucketEntries(entries, ctx, null);
    if (!res) continue;
    for (const e of res.entries) if (e.mesh.parent) e.mesh.parent.remove(e.mesh);
    scene.add(res.mesh);
  }
}

/* ============================ 对外：构建整张山图 ============================ */
export async function buildWorld({
  renderer, scene, camera, mobile = false, shadow = true, onStage = null, yieldToPaint = true,
}) {
  const S = scene || new THREE.Scene();
  const t0 = performance.now();
  const timings = {};
  const mark = (k) => { const n = performance.now(); timings[k] = Math.round(n - t0); };
  const waitPaint = () => new Promise((resolve) => {
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => setTimeout(resolve, 0));
    else setTimeout(resolve, 0);
  });
  const stage = async (name, fn) => {
    if (onStage) onStage({ phase: name, status: 'start' });
    if (yieldToPaint) await waitPaint();
    const out = fn();
    mark(name);
    if (onStage) onStage({ phase: name, status: 'done', timings: { ...timings } });
    return out;
  };
  const ctx = { scene: S, camera, renderer, shadow, mobile, mats: {}, anims: [], points: [], sky: null, flash: null };
  const terrain = await stage('terrain', () => makeTerrain(S, shadow));
  const env = await stage('env', () => buildEnv(ctx, S));
  const breakables = [];
  const giantRef = [];
  await stage('gate', () => buildGate(ctx, S, terrain, breakables));
  await stage('sword', () => buildSword(ctx, S, terrain, breakables, giantRef));
  const back = await stage('backhill', () => buildBackhill(ctx, S, terrain, breakables, giantRef));
  const grass = await stage('grass', () => makeGrass(S, terrain, shadow));
  // 合批静态网格，降低 draw call（不影响可破坏组与动态特效）
  await stage('batch', () => batchStatic(S, ctx, terrain.mesh, back.water, breakables));

  /* 见闻 6 光点 */
  if (onStage) onStage({ phase: 'points', status: 'start' });
  if (yieldToPaint) await waitPaint();
  const T = (x, z) => terrain.heightAt(x, z);
  const posMap = {
    gate_arch: { x: 0, y: T(0, 44) + 4.6, z: 44.8, color: '#ffe1b0' },
    gate_steps: { x: -8.2, y: T(-8.2, 47) + 3.1, z: 47, color: '#ffe8c0' },
    giant_sword: { x: 14, y: T(14, -4) + 6.4, z: -4.4, color: '#ffd49a' },
    sword_array: { x: 5, y: T(5, -9) + 2.5, z: -9, color: '#bcdfe8' },
    three_gates: { x: 0, y: 3.0 + 4.8, z: -36.6, color: '#c7efe6' },
    heart_tower: { x: 0, y: 5.0, z: -45.6, color: '#ffe0b4' },
  };
  const points = INSIGHT_DEFS.map((d, i) => {
    const pm = posMap[d.id];
    const p = FX.addLightPoint(ctx, S, { id: d.id, label: d.label, x: pm.x, y: pm.y, z: pm.z, color: pm.color, phase: i * 0.9 });
    p.text = d.text;
    p.zone = d.zone;
    return p;
  });
  mark('points');
  if (onStage) onStage({ phase: 'points', status: 'done', timings: { ...timings } });

  /* W7-D2：三区各 1 个斗法点（不并入见闻光点列表，单独由 duels 管理）。 */
  const duels = YUJIAN_DUELS.map((d, i) => {
    const gy = T(d.spot.x, d.spot.z);
    const p = FX.addLightPoint(ctx, S, {
      id: d.id,
      label: d.name,
      x: d.spot.x,
      y: gy + (d.spot.y || 3),
      z: d.spot.z,
      color: d.color,
      phase: i * 1.3 + 0.4,
    });
    ctx.points.pop(); // 斗法点不属于 6 条探索见闻
    p.zone = d.zone;
    p.duel = d.id;
    p.duelDef = d;
    p.groundY = gy;
    return p;
  });

  function update(dt, time, cam, player) {
    for (const fn of ctx.anims) fn(time);
    grass.uTime.value = time;
    if (player) grass.uPlayer.value.copy(player);
    if (env.sun) {
      const px = player ? player.x : 0, py = player ? player.y : 0, pz = player ? player.z : 0;
      env.sun.position.set(env.sunOff.x + px, env.sunOff.y + py * 0.35, env.sunOff.z + pz);
      env.sun.target.position.set(px, py, pz);
      env.sun.target.updateMatrixWorld();
    }
    // 巨构受击震动衰减
    for (const b of breakables) {
      if (!b.giant) continue;
      if (b.shake > 0.001) {
        b.shake = Math.max(0, b.shake - dt * 3.0);
        const g = b.group;
        g.position.set(
          b.basePos.x + Math.sin(time * 47 + b.phase) * 0.24 * b.shake,
          b.basePos.y + Math.sin(time * 39 + b.phase) * 0.1 * b.shake,
          b.basePos.z + Math.cos(time * 53 + b.phase) * 0.2 * b.shake,
        );
        g.rotation.z = Math.sin(time * 41 + b.phase) * 0.014 * b.shake;
      } else if (b.shake === 0 && (b.group.position.x !== b.basePos.x || b.group.rotation.z !== 0)) {
        if (b._shaken) { b.group.position.copy(b.basePos); b.group.rotation.z = 0; b.shake = 0; b._shaken = false; }
      }
      if (b.shake > 0) b._shaken = true;
    }
  }

  function hitBreakable(b, power, ev, opts) {
    if (!b.alive) return;
    if (b.giant) {
      b.hp -= power;
      b.shake = Math.min(1.8, b.shake + 0.45 + power * 0.12);
      ev.push({ type: 'shake', b, power });
      if (b.hp <= 0 && !b.cracked) {
        b.cracked = true;
        ev.push({ type: 'crack', b, power });
      }
      return;
    }
    b.hp -= power;
    if (b.hp <= 0) {
      b.alive = false;
      b.group.visible = false;
      ev.push({ type: 'break', b, power });
    } else {
      b.shake = 0.6;
      ev.push({ type: 'hit', b, power });
    }
  }

  function damageAt(px, py, pz, radius, power, opts = {}) {
    const ev = [];
    for (const b of breakables) {
      if (!b.alive) continue;
      if (b.kind === 'chain' && opts.skipChains) continue;
      const rr = radius + b.radius;
      if (b.line) {
        if (segDist(px, pz, b.line.x1, b.line.z1, b.line.x2, b.line.z2) > rr) continue;
      } else {
        const dx = b.center.x - px, dz = b.center.z - pz;
        if (dx * dx + dz * dz > rr * rr) continue;
        if (!b.giant) {
          const dy = b.center.y - py;
          if (Math.abs(dy) > Math.max(9, radius + 5)) continue;
        }
      }
      hitBreakable(b, power, ev, opts);
    }
    return ev;
  }

  // 线性斩击：沿线段判定断链/断碑
  function damageLine(ax, az, bx, bz, width, power, opts = {}) {
    const ev = [];
    for (const b of breakables) {
      if (!b.alive) continue;
      let d = segDist(b.center.x, b.center.z, ax, az, bx, bz);
      if (b.line) {
        // 铁链按链身实际走向判定：链身与斩线在平面上相交即断
        d = Math.min(d, segSegDist(ax, az, bx, bz, b.line.x1, b.line.z1, b.line.x2, b.line.z2));
      }
      if (d > width + Math.min(b.radius, 4.5)) continue;
      hitBreakable(b, power, ev, opts);
    }
    return ev;
  }

  function resetWorld() {
    terrain.reset();
    grass.resetGrass();
    for (const b of breakables) {
      b.alive = true; b.hp = b.maxHp; b.cracked = false; b.shake = 0; b._shaken = false;
      b.group.visible = true;
      b.group.position.copy(b.basePos);
      b.group.rotation.z = 0;
    }
  }

  const spawn = { x: 0, y: terrain.heightAt(0, 48) + 1.5, z: 48, yaw: 0, pitch: -0.06 };
  const teleports = {
    gate: { x: 0, y: terrain.heightAt(0, 69) + 8.5, z: 69, yaw: 0, pitch: -0.05 },
    sword: { x: 14, y: terrain.heightAt(14, 38) + 11, z: 38, yaw: 0, pitch: 0.06 },
    backhill: { x: 0, y: terrain.heightAt(0, -22) + 9.5, z: -22, yaw: 0, pitch: 0.02 },
  };

  return {
    scene: S, ctx, terrain, grass, env, spawn, teleports, points, duels, breakables, giantRef,
    landing: back.landing, water: WATER, waterMesh: back.water, tower: back.tower,
    timings,
    update, damageAt, damageLine, resetWorld,
  };
}

export { WATER as YJ_WATER };
