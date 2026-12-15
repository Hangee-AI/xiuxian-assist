// 《灵墟 · 实景》几何工具箱：材质、屋顶、松树、阔叶树、山石、石灯、灯笼、布幡、剑、铁链、栏杆……
// 所有构件都是程序化几何 + Canvas 贴图；每个场景共享一个 ctx.mats 材质缓存，切景时整体释放。
import * as THREE from 'three';
import { getBase, makeTex, mkCanvas, drawPlaque, drawBanner, makeRng, clamp, lerp } from './tex.js';

const UP = new THREE.Vector3(0, 1, 0);
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _q1 = new THREE.Quaternion();
const _m1 = new THREE.Matrix4();
const _e1 = new THREE.Euler();

/* ------------------------------ 基础工具 ------------------------------ */
export function M(ctx, key, make) {
  let m = ctx.mats[key];
  if (!m) {
    m = make();
    m.userData.sjKey = key;
    ctx.mats[key] = m;
  }
  return m;
}
export function std(ctx, key, opts) {
  return M(ctx, key, () => new THREE.MeshStandardMaterial(opts));
}
export function basic(ctx, key, opts) {
  return M(ctx, key, () => new THREE.MeshBasicMaterial(opts));
}
export function matStone(ctx, color = 0x98a39d, key) {
  const b = getBase();
  return std(ctx, key || 'stone_' + color, { map: b.stone, color, roughness: 0.94, metalness: 0.02 });
}
export function matCliff(ctx, color = 0x8a938c, key) {
  const b = getBase();
  return std(ctx, key || 'cliff_' + color, { map: b.cliff, color, roughness: 0.97, metalness: 0.0 });
}
export function matWood(ctx, color = 0x6b4a36, key) {
  const b = getBase();
  return std(ctx, key || 'wood_' + color, { map: b.wood, color, roughness: 0.86, metalness: 0.02 });
}
export function matRoof(ctx, color = 0xffffff, key) {
  const b = getBase();
  return std(ctx, key || 'roof_' + color, {
    map: b.roof, color, roughness: 0.7, metalness: 0.14, side: THREE.DoubleSide, shadowSide: THREE.DoubleSide,
  });
}
export function matGold(ctx, key = 'gold') {
  return std(ctx, key, { color: 0xd8b678, roughness: 0.36, metalness: 0.82, emissive: 0x4a3416, emissiveIntensity: 0.35 });
}
export function matIron(ctx, key = 'iron') {
  return std(ctx, key, { color: 0x4a5154, roughness: 0.52, metalness: 0.78, emissive: 0x0a0e10, emissiveIntensity: 0.3 });
}
export function matSteel(ctx, key = 'steel') {
  return std(ctx, key, { color: 0xa8b4b6, roughness: 0.3, metalness: 0.92, emissive: 0x1a2428, emissiveIntensity: 0.35 });
}
export function matBronze(ctx, key = 'bronze') {
  return std(ctx, key, { color: 0x7b6a48, roughness: 0.46, metalness: 0.7, emissive: 0x1c1408, emissiveIntensity: 0.3 });
}
export function matDark(ctx, color = 0x1c1a18, key) {
  return std(ctx, key || 'dark_' + color, { color, roughness: 0.9, metalness: 0.05 });
}

export function xf(geo, { p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1] } = {}) {
  _e1.set(r[0], r[1], r[2], 'YXZ');
  _q1.setFromEuler(_e1);
  const sc = typeof s === 'number' ? [s, s, s] : s;
  _m1.compose(_v1.set(p[0], p[1], p[2]), _q1, _v2.set(sc[0], sc[1], sc[2]));
  geo.applyMatrix4(_m1);
  return geo;
}

// 合并几何（position/normal/uv），统一转非索引
export function mergeGeoms(geos) {
  const parts = [];
  let total = 0;
  for (const g of geos) {
    if (!g) continue;
    const n = g.index ? g.toNonIndexed() : g;
    parts.push(n);
    total += n.attributes.position.count;
  }
  const pos = new Float32Array(total * 3);
  const nor = new Float32Array(total * 3);
  const uv = new Float32Array(total * 2);
  let o = 0;
  for (const p of parts) {
    pos.set(p.attributes.position.array, o * 3);
    if (p.attributes.normal) nor.set(p.attributes.normal.array, o * 3);
    if (p.attributes.uv) uv.set(p.attributes.uv.array, o * 2);
    o += p.attributes.position.count;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  out.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  out.computeBoundingSphere();
  return out;
}

export function boxGeo(w, h, d, uv = [1, 1]) {
  const g = new THREE.BoxGeometry(w, h, d);
  if (uv[0] !== 1 || uv[1] !== 1) scaleUV(g, uv[0], uv[1]);
  return g;
}
export function scaleUV(geo, sx, sy) {
  const uv = geo.attributes.uv;
  if (!uv) return geo;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * sx, uv.getY(i) * sy);
  uv.needsUpdate = true;
  return geo;
}
export function planeGeo(w, h, uv = [1, 1], wseg = 1, hseg = 1) {
  const g = new THREE.PlaneGeometry(w, h, wseg, hseg);
  if (uv[0] !== 1 || uv[1] !== 1) scaleUV(g, uv[0], uv[1]);
  return g;
}
export function cylGeo(rt, rb, h, seg = 8, open = false) {
  return new THREE.CylinderGeometry(rt, rb, h, seg, 1, open);
}
export function put(parent, geo, mat, o = {}) {
  const m = new THREE.Mesh(geo, mat);
  if (o.x !== undefined || o.y !== undefined || o.z !== undefined) m.position.set(o.x || 0, o.y || 0, o.z || 0);
  if (o.rx || o.ry || o.rz) m.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0);
  if (o.s !== undefined) {
    if (typeof o.s === 'number') m.scale.setScalar(o.s); else m.scale.set(o.s[0], o.s[1], o.s[2]);
  }
  m.castShadow = !!o.cast;
  m.receiveShadow = !!o.recv;
  if (o.order !== undefined) m.renderOrder = o.order;
  parent.add(m);
  return m;
}
export function group(parent, x = 0, y = 0, z = 0, ry = 0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = ry;
  parent.add(g);
  return g;
}

/* ------------------------------ 中式屋顶 ------------------------------ */
export function makeRoofGeo({ w, d, h, rw = w * 0.42, lift = 0.5, seg = 8, uSeg = 8, tile = 1.8, slopeTile = 1.25 }) {
  const ex = (w / 2) * 1.07, ez = (d / 2) * 1.07;
  const rx = Math.max(0.002, rw / 2);
  const positions = [], uvs = [], indices = [];
  const yAt = (t, u) => h * (0.3 * t + 0.7 * t * t) + lift * Math.pow(1 - t, 3) * Math.pow(Math.abs(u), 3.0);
  const xspan = (t) => lerp(ex, rx, t);
  const zspan = (t) => lerp(ez, 0, t);
  const addFace = (fn, uvFn) => {
    const start = positions.length / 3;
    for (let it = 0; it <= seg; it++) {
      const t = it / seg;
      for (let iu = 0; iu <= uSeg; iu++) {
        const u = (iu / uSeg) * 2 - 1;
        const p = fn(t, u);
        positions.push(p[0], p[1], p[2]);
        const uv = uvFn(t, u);
        uvs.push(uv[0], uv[1]);
      }
    }
    for (let it = 0; it < seg; it++) {
      for (let iu = 0; iu < uSeg; iu++) {
        const a = start + it * (uSeg + 1) + iu;
        const b = a + 1;
        const c = a + uSeg + 1;
        const dd = c + 1;
        indices.push(a, c, b, b, c, dd);
      }
    }
  };
  const slZ = Math.hypot(ez, h) / slopeTile;
  const slX = Math.hypot(ex - rx, h) / slopeTile;
  addFace((t, u) => [u * xspan(t), yAt(t, u), zspan(t)], (t, u) => [((u + 1) / 2) * ((ex * 2) / tile), t * slZ]);
  addFace((t, u) => [-u * xspan(t), yAt(t, u), -zspan(t)], (t, u) => [((u + 1) / 2) * ((ex * 2) / tile), t * slZ]);
  addFace((t, u) => [-xspan(t), yAt(t, u), u * zspan(t)], (t, u) => [((u + 1) / 2) * ((ez * 2) / tile), t * slX]);
  addFace((t, u) => [xspan(t), yAt(t, u), -u * zspan(t)], (t, u) => [((u + 1) / 2) * ((ez * 2) / tile), t * slX]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

// 完整屋顶：瓦面 + 正脊 + 四条戗脊（翘角）+ 金饰
export function addRoof(ctx, parent, o) {
  const {
    x = 0, y = 0, z = 0, ry = 0,
    w, d, h, rw = w * 0.42, lift = 0.5,
    tileColor = 0xffffff, ridgeColor = 0x3d4a4c, gold = true, finial = false, shadow = true,
    tileScale = 1, ridgeTint = 0xffffff,
  } = o;
  const root = group(parent, x, y, z, ry);
  const base = getBase();
  const tileMat = matRoof(ctx, tileColor, 'roof_' + tileColor + '_' + tileScale);
  const roofGeo = makeRoofGeo({
    w, d, h, rw, lift,
    tile: Math.max(0.8, 1.8 * tileScale), slopeTile: Math.max(0.7, 1.25 * tileScale),
  });
  put(root, roofGeo, tileMat, { cast: shadow && ctx.shadow });
  // 正脊
  const ridgeMat = std(ctx, 'ridge_' + ridgeColor, { color: ridgeColor, roughness: 0.62, metalness: 0.2, map: base.roof, emissive: 0x101416, emissiveIntensity: 0.3 });
  const ex = (w / 2) * 1.07, ez = (d / 2) * 1.07;
  const rr = clamp(0.06 + w * 0.011, 0.07, 0.17);
  if (rw > 0.6) {
    const rl = rw + 0.42;
    put(root, boxGeo(rl, 0.2 + w * 0.008, 0.26), ridgeMat, { y: h + 0.1, cast: false });
    // 脊端翘饰
    if (gold) {
      for (const sx of [-1, 1]) {
        put(root, boxGeo(0.16, 0.34 + w * 0.008, 0.2), matGold(ctx), { x: sx * (rl / 2 - 0.04), y: h + 0.28, cast: false });
        const tip = new THREE.ConeGeometry(0.1, 0.36, 4);
        put(root, tip, matGold(ctx), { x: sx * (rl / 2 + 0.02), y: h + 0.52, rz: sx * -0.35, cast: false });
      }
    }
  } else {
    // 攒尖：宝顶
    const fin = group(root, 0, h + 0.06, 0);
    put(fin, new THREE.SphereGeometry(0.2, 12, 10), gold ? matGold(ctx) : ridgeMat, { y: 0.14, s: [1, 0.85, 1] });
    put(fin, new THREE.CylinderGeometry(0.03, 0.1, 0.34, 8), gold ? matGold(ctx) : ridgeMat, { y: 0.42 });
    put(fin, new THREE.SphereGeometry(0.075, 10, 8), gold ? matGold(ctx) : ridgeMat, { y: 0.62 });
  }
  if (finial && rw > 0.6) {
    put(root, new THREE.SphereGeometry(0.17, 12, 10), matGold(ctx), { y: h + 0.36, s: [1, 0.9, 1], cast: false });
    put(root, new THREE.ConeGeometry(0.09, 0.34, 8), matGold(ctx), { y: h + 0.62, cast: false });
  }
  // 戗脊（沿屋面斜脊线的圆管）+ 翘角金珠
  if (lift > 0.08) {
    const tubeMat = std(ctx, 'hip_' + ridgeColor, { color: ridgeColor, roughness: 0.6, metalness: 0.22, map: base.roof, side: THREE.DoubleSide });
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const pts = [];
        for (let i = 0; i <= 6; i++) {
          const t = 1 - i / 6;
          const u = 1;
          const yy = h * (0.3 * t + 0.7 * t * t) + lift * Math.pow(1 - t, 3) * 1.0;
          pts.push(new THREE.Vector3(sx * lerp(ex, (rw / 2), t), yy + 0.06, sz * lerp(ez, 0, t)));
        }
        const curve = new THREE.CatmullRomCurve3(pts);
        const tube = new THREE.TubeGeometry(curve, 12, rr, 5, false);
        put(root, tube, tubeMat, { cast: false });
        if (gold) {
          put(root, new THREE.SphereGeometry(rr * 1.55, 8, 6), matGold(ctx), { x: sx * ex, y: lift + 0.06 + rr, z: sz * ez, cast: false });
          put(root, new THREE.ConeGeometry(rr * 1.1, rr * 4.6, 5), matGold(ctx), { x: sx * (ex + 0.04), y: lift + 0.2 + rr * 1.8, z: sz * (ez + 0.04), rx: sz * -0.55, rz: sx * -0.55, cast: false });
        }
      }
    }
  }
  return root;
}

/* ------------------------------ 石灯 / 灯笼 ------------------------------ */
export function addStoneLamp(ctx, parent, { x = 0, y = 0, z = 0, ry = 0, s = 1, color = 0xffc98a, glow = 1, stone = 0x9aa39a } = {}) {
  const root = group(parent, x, y, z, ry);
  root.scale.setScalar(s);
  const sm = matStone(ctx, stone, 'lampstone');
  const dark = matDark(ctx, 0x2a2622, 'lampdark');
  put(root, boxGeo(0.62, 0.16, 0.62), sm, { y: 0.08, cast: ctx.shadow, recv: true });
  put(root, boxGeo(0.46, 0.12, 0.46), sm, { y: 0.22 });
  put(root, boxGeo(0.22, 1.0, 0.22), sm, { y: 0.76, cast: ctx.shadow });
  put(root, boxGeo(0.5, 0.12, 0.5), sm, { y: 1.32 });
  // 灯室：四根角柱 + 暖光芯 + 石框
  const paper = basic(ctx, 'lamp_glow_' + color, { color, toneMapped: false });
  put(root, boxGeo(0.36, 0.4, 0.36), paper, { y: 1.58 });
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    put(root, boxGeo(0.07, 0.46, 0.07), dark, { x: dx * 0.2, y: 1.58, z: dz * 0.2 });
  }
  put(root, boxGeo(0.52, 0.08, 0.52), sm, { y: 1.84 });
  // 四角攒尖小顶
  const cap = new THREE.ConeGeometry(0.46, 0.34, 4);
  put(root, cap, sm, { y: 2.06, ry: Math.PI / 4, cast: ctx.shadow });
  put(root, new THREE.SphereGeometry(0.06, 8, 6), matGold(ctx), { y: 2.28 });
  // 光晕
  if (glow > 0) {
    const b = getBase();
    const sm2 = new THREE.SpriteMaterial({ map: b.glow, color, transparent: true, opacity: 0.62 * glow, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    const sp = new THREE.Sprite(sm2);
    sp.scale.set(2.4, 2.4, 1);
    sp.position.set(0, 1.6, 0);
    sp.renderOrder = 6;
    root.add(sp);
    ctx.anims.push((t) => { sm2.opacity = (0.5 + 0.12 * Math.sin(t * 2.1 + x * 0.7 + z)) * glow; });
  }
  return root;
}

export function addLantern(ctx, parent, { x = 0, y = 0, z = 0, s = 1, color = 0xffb968, glow = 1, hang = 0, tassel = true } = {}) {
  const root = group(parent, x, y, z);
  root.scale.setScalar(s);
  const b = getBase();
  const bodyMat = basic(ctx, 'lantern_' + color, { color, toneMapped: false });
  // 灯身（纸灯笼）
  put(root, new THREE.SphereGeometry(0.26, 14, 10), bodyMat, { s: [1, 1.16, 1] });
  // 竖骨
  const rib = matDark(ctx, 0x2b1c12, 'lanternrib');
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    put(root, new THREE.TorusGeometry(0.262, 0.011, 4, 12, Math.PI), rib, { rz: Math.PI / 2, ry: a, s: [1, 1.16, 1], cast: false });
  }
  const gold = matGold(ctx);
  put(root, cylGeo(0.13, 0.17, 0.09, 10), gold, { y: 0.32 });
  put(root, cylGeo(0.17, 0.13, 0.09, 10), gold, { y: -0.32 });
  if (tassel) {
    put(root, cylGeo(0.014, 0.014, 0.26, 5), matDark(ctx, 0x6a2a22, 'tassel'), { y: -0.48 });
    put(root, new THREE.SphereGeometry(0.05, 8, 6), matDark(ctx, 0x8a3a2c, 'tassel2'), { y: -0.64, s: [0.8, 1.5, 0.8] });
  }
  if (hang > 0) put(root, cylGeo(0.012, 0.012, hang, 5), matDark(ctx, 0x241c16, 'cord'), { y: 0.36 + hang / 2 });
  if (glow > 0) {
    const sm = new THREE.SpriteMaterial({ map: b.glow, color, transparent: true, opacity: 0.6 * glow, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    const sp = new THREE.Sprite(sm);
    sp.scale.set(2.6 * s, 2.6 * s, 1);
    sp.renderOrder = 6;
    root.add(sp);
    ctx.anims.push((t) => { sm.opacity = (0.48 + 0.14 * Math.sin(t * 2.4 + x * 1.3)) * glow; });
  }
  return root;
}

/* ------------------------------ 匾额 ------------------------------ */
export function addPlaque(ctx, parent, { text, x = 0, y = 0, z = 0, w = 2.4, h = 0.82, ry = 0, sub = '', frame = true, rx = 0 } = {}) {
  const tex = makeTex(drawPlaque(text, { w: 512, h: sub ? 200 : 176, sub }), { wrap: 'clamp', shared: false, aniso: 8 });
  const mat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.set(rx, ry, 0);
  parent.add(g);
  put(g, new THREE.PlaneGeometry(w, h), mat);
  if (frame) {
    const fm = matWood(ctx, 0x2c1d14, 'plaque_frame');
    put(g, boxGeo(w + 0.14, 0.09, 0.12), fm, { y: h / 2 + 0.035, z: -0.03 });
    put(g, boxGeo(w + 0.14, 0.09, 0.12), fm, { y: -h / 2 - 0.035, z: -0.03 });
    put(g, boxGeo(0.09, h + 0.16, 0.12), fm, { x: w / 2 + 0.035, z: -0.03 });
    put(g, boxGeo(0.09, h + 0.16, 0.12), fm, { x: -w / 2 - 0.035, z: -0.03 });
  }
  return g;
}

/* ------------------------------ 布幡 ------------------------------ */
export function addBanner(ctx, parent, { text, x = 0, y = 0, z = 0, ry = 0, h = 6.6, w = 0.95, clothH = 3.0, bg = '#7b332b', bg2 = '#57231d', fg = '#f0d79a', pole = true, seed = 1 } = {}) {
  const root = group(parent, x, y, z, ry);
  const wood = matWood(ctx, 0x4a3527, 'banner_pole');
  const stone = matStone(ctx, 0x929a92, 'banner_base');
  if (pole) {
    put(root, boxGeo(0.62, 0.22, 0.62), stone, { y: 0.11, recv: true, cast: ctx.shadow });
    put(root, boxGeo(0.4, 0.16, 0.4), stone, { y: 0.3 });
    const p = cylGeo(0.055, 0.075, h, 7);
    put(root, p, wood, { y: h / 2 + 0.2, cast: ctx.shadow });
    // 横杆
    put(root, cylGeo(0.04, 0.04, w + 0.5, 6), wood, { y: h - 0.15, rz: Math.PI / 2 });
    // 杆顶金饰
    put(root, new THREE.ConeGeometry(0.09, 0.34, 6), matGold(ctx), { y: h + 0.42 });
    put(root, new THREE.SphereGeometry(0.075, 8, 6), matGold(ctx), { y: h + 0.2 });
    // 旗面顶挂点
    root.userData.clothTop = [0, h - 0.18, 0.06];
  } else {
    root.userData.clothTop = [0, 0, 0];
  }
  const c = drawBanner(text, { w: 128, h: 384, bg, bg2, fg, seed });
  const tex = makeTex(c, { wrap: 'clamp', shared: false, aniso: 4 });
  const mat = new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: 0.94, metalness: 0, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.12 });
  const geo = new THREE.PlaneGeometry(w, clothH, 4, 10);
  geo.translate(0, -clothH / 2, 0);
  const mesh = new THREE.Mesh(geo, mat);
  const top = root.userData.clothTop;
  mesh.position.set(top[0] + 0.0, top[1] + 0.02, top[2]);
  mesh.castShadow = ctx.shadow;
  root.add(mesh);
  // 飘动
  const base = geo.attributes.position.array.slice();
  const phase = seed * 1.7 + x * 0.4;
  ctx.anims.push((t) => {
    const arr = geo.attributes.position.array;
    for (let i = 0; i < arr.length; i += 3) {
      const bx = base[i], by = base[i + 1], bz = base[i + 2];
      const k = -by / clothH; // 0 顶 1 底
      const sway = Math.sin(t * 2.0 + k * 3.2 + phase) * 0.26 * k * k + Math.sin(t * 1.27 + bx * 2.1 + phase * 0.6) * 0.1 * k;
      arr[i] = bx + Math.sin(t * 1.6 + k * 2.4 + phase) * 0.1 * k * k;
      arr[i + 1] = by;
      arr[i + 2] = bz + sway;
    }
    geo.attributes.position.needsUpdate = true;
    geo.computeVertexNormals();
  });
  root.userData.cloth = mesh;
  return root;
}

/* ------------------------------ 松树 ------------------------------ */
function branchSeg(geos, a, b, r0, r1, seg = 6) {
  const dir = _v1.copy(b).sub(a);
  const len = dir.length();
  if (len < 1e-4) return;
  const geo = new THREE.CylinderGeometry(r1, r0, len, seg, 1, false);
  _q1.setFromUnitVectors(UP, dir.clone().normalize());
  _m1.compose(_v2.copy(a).add(b).multiplyScalar(0.5), _q1, new THREE.Vector3(1, 1, 1));
  geo.applyMatrix4(_m1);
  geos.push(geo);
}

export function addPine(ctx, parent, { x = 0, y = 0, z = 0, h = 8, lean = [0.2, 0], seed = 1, scale = 1, shadow = true, sparse = false, color = 0xffffff } = {}) {
  const rnd = makeRng(seed * 77 + 13);
  const root = group(parent, x, y, z);
  const trunkGeos = [], cardGeos = [];
  const rBase = 0.17 + h * 0.017, rTop = 0.045;
  const segs = 5;
  const pts = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    pts.push(new THREE.Vector3(
      lean[0] * Math.pow(t, 1.55) * h * 0.36 + (rnd() - 0.5) * 0.28 * (1 - t * 0.5),
      t * h * 0.97,
      lean[1] * Math.pow(t, 1.55) * h * 0.36 + (rnd() - 0.5) * 0.28 * (1 - t * 0.5)
    ));
  }
  for (let i = 0; i < segs; i++) {
    const a = pts[i], b = pts[i + 1];
    branchSeg(trunkGeos, a, b, lerp(rBase, rTop, i / segs), lerp(rBase, rTop, (i + 1) / segs), 7);
  }
  // 根部外张
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + rnd();
    branchSeg(trunkGeos, new THREE.Vector3(Math.cos(a) * rBase * 0.4, 0.05, Math.sin(a) * rBase * 0.4), new THREE.Vector3(Math.cos(a) * rBase * 2.1, -0.12, Math.sin(a) * rBase * 2.1), rBase * 0.55, rBase * 0.22, 5);
  }
  const padAt = (center, size, count = 4) => {
    for (let c = 0; c < count; c++) {
      const yaw = rnd() * Math.PI * 2;
      const tilt = -Math.PI / 2 + (rnd() - 0.5) * 0.55 + (c === 0 ? 0 : (rnd() - 0.5) * 0.9);
      const w = size * (0.8 + rnd() * 0.5);
      const hh = w * (0.68 + rnd() * 0.2);
      const geo = new THREE.PlaneGeometry(w, hh, 1, 1);
      xf(geo, {
        p: [center.x + (rnd() - 0.5) * size * 0.55, center.y + (rnd() - 0.5) * size * 0.26, center.z + (rnd() - 0.5) * size * 0.55],
        r: [tilt, yaw, (rnd() - 0.5) * 0.5],
      });
      cardGeos.push(geo);
    }
  };
  // 枝与松针团
  const nb = sparse ? 4 : 6;
  for (let j = 0; j < nb; j++) {
    const frac = 0.34 + 0.58 * (j / Math.max(1, nb - 1)) + (rnd() - 0.5) * 0.08;
    const a = j * 2.35 + rnd() * 0.9 + seed * 0.7;
    const basePt = pts[Math.min(segs, Math.round(frac * segs))].clone();
    basePt.y = frac * h * 0.97;
    const len = (1.2 + rnd() * 1.5) * (0.75 + h * 0.045);
    const rise = 0.25 + rnd() * 0.5;
    const end = new THREE.Vector3(basePt.x + Math.cos(a) * len, basePt.y + len * rise * 0.55, basePt.z + Math.sin(a) * len);
    const mid = new THREE.Vector3((basePt.x + end.x) / 2, (basePt.y + end.y) / 2 - len * 0.1, (basePt.z + end.z) / 2);
    branchSeg(trunkGeos, basePt, mid, 0.085 * (0.6 + h * 0.045), 0.05 * (0.6 + h * 0.045), 5);
    branchSeg(trunkGeos, mid, end, 0.05 * (0.6 + h * 0.045), 0.022, 5);
    const padSize = (1.5 + rnd() * 1.0) * (0.72 + h * 0.045);
    padAt(end, padSize, 4);
    if (rnd() > 0.45) padAt(new THREE.Vector3(lerp(basePt.x, end.x, 0.55), lerp(basePt.y, end.y, 0.55) + 0.15, lerp(basePt.z, end.z, 0.55)), padSize * 0.75, 3);
  }
  // 树冠
  const topPt = pts[segs].clone();
  padAt(new THREE.Vector3(topPt.x, topPt.y + 0.2, topPt.z), (1.6 + rnd() * 0.8) * (0.72 + h * 0.045), 5);
  padAt(new THREE.Vector3(topPt.x + (rnd() - 0.5) * 1.4, topPt.y - 0.5, topPt.z + (rnd() - 0.5) * 1.4), 1.5 * (0.72 + h * 0.045), 3);

  const base = getBase();
  const trunkMat = std(ctx, 'bark', { map: base.bark, color: 0x8a7a68, roughness: 0.96, metalness: 0 });
  const leafMat = M(ctx, 'pineleaf', () => new THREE.MeshStandardMaterial({
    map: base.needle, color, alphaTest: 0.34, side: THREE.DoubleSide, roughness: 1, metalness: 0, transparent: false,
  }));
  const tMesh = put(root, mergeGeoms(trunkGeos), trunkMat, { cast: shadow && ctx.shadow, recv: false });
  const lMesh = put(root, mergeGeoms(cardGeos), leafMat, { cast: shadow && ctx.shadow });
  root.scale.setScalar(scale);
  root.userData = { tMesh, lMesh };
  return root;
}

/* ------------------------------ 阔叶古树 / 林树 ------------------------------ */
export function addBroadTree(ctx, parent, { x = 0, y = 0, z = 0, h = 9, r = 0.45, seed = 2, canopyY = 0.68, canopyR = 1.1, leafSize = 3.4, shadow = true, roots = true, lean = [0.1, 0], color = 0xffffff, fog = true } = {}) {
  const rnd = makeRng(seed * 53 + 9);
  const root = group(parent, x, y, z);
  const trunkGeos = [], leafGeos = [];
  const segs = 5;
  const pts = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    pts.push(new THREE.Vector3(
      lean[0] * Math.pow(t, 1.4) * h * 0.3 + (rnd() - 0.5) * 0.3 * (1 - t * 0.6),
      t * h,
      lean[1] * Math.pow(t, 1.4) * h * 0.3 + (rnd() - 0.5) * 0.3 * (1 - t * 0.6)
    ));
  }
  for (let i = 0; i < segs; i++) {
    const a = pts[i], b = pts[i + 1];
    branchSeg(trunkGeos, a, b, lerp(r, r * 0.6, i / segs), lerp(r, r * 0.6, (i + 1) / segs), 8);
  }
  if (roots) {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + rnd() * 0.6;
      const rr = r * (2.2 + rnd() * 1.4);
      branchSeg(trunkGeos, new THREE.Vector3(Math.cos(a) * r * 0.35, r * 0.55, Math.sin(a) * r * 0.35), new THREE.Vector3(Math.cos(a) * rr, -0.18, Math.sin(a) * rr), r * 0.55, r * 0.2, 6);
    }
  }
  // 主枝
  const crownBase = pts[Math.round(segs * canopyY * 0.9)].clone();
  const tip = pts[segs];
  const branchN = 5;
  const tips = [];
  for (let j = 0; j < branchN; j++) {
    const a = (j / branchN) * Math.PI * 2 + rnd() * 0.8;
    const len = h * (0.16 + rnd() * 0.14) * canopyR;
    const end = new THREE.Vector3(crownBase.x + Math.cos(a) * len, crownBase.y + len * (0.55 + rnd() * 0.35), crownBase.z + Math.sin(a) * len);
    const mid = new THREE.Vector3((crownBase.x + end.x) / 2, (crownBase.y + end.y) / 2 + 0.2, (crownBase.z + end.z) / 2);
    branchSeg(trunkGeos, crownBase, mid, r * 0.5, r * 0.32, 6);
    branchSeg(trunkGeos, mid, end, r * 0.32, r * 0.12, 5);
    tips.push(end);
  }
  tips.push(new THREE.Vector3(tip.x, tip.y + 0.3, tip.z));
  // 叶团
  const padAt = (c, size) => {
    for (let k = 0; k < 5; k++) {
      const w = size * (0.75 + rnd() * 0.55);
      const geo = new THREE.PlaneGeometry(w, w * (0.72 + rnd() * 0.3));
      xf(geo, {
        p: [c.x + (rnd() - 0.5) * size * 0.8, c.y + (rnd() - 0.5) * size * 0.6, c.z + (rnd() - 0.5) * size * 0.8],
        r: [-Math.PI / 2 + (rnd() - 0.5) * 1.3, rnd() * Math.PI * 2, (rnd() - 0.5) * 0.8],
      });
      leafGeos.push(geo);
    }
  };
  for (const tp of tips) padAt(tp, leafSize * (0.8 + rnd() * 0.4));
  padAt(new THREE.Vector3(tip.x, tip.y - 0.6, tip.z), leafSize * 1.1);

  const base = getBase();
  const trunkMat = std(ctx, 'bark2', { map: base.bark, color: 0x8a7a68, roughness: 0.96, metalness: 0 });
  const leafMat = M(ctx, 'broadleaf', () => new THREE.MeshStandardMaterial({
    map: base.leaf, color, alphaTest: 0.34, side: THREE.DoubleSide, roughness: 1, metalness: 0,
  }));
  put(root, mergeGeoms(trunkGeos), trunkMat, { cast: shadow && ctx.shadow });
  put(root, mergeGeoms(leafGeos), leafMat, { cast: shadow && ctx.shadow });
  return root;
}

/* ------------------------------ 山石 ------------------------------ */
export function addRock(ctx, parent, { x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, seed = 1, ry = 0, color = 0x8a938c, shadow = false, detail = 2, mat, flat = false } = {}) {
  const rnd = makeRng(seed * 31 + 3);
  const g = new THREE.IcosahedronGeometry(1, detail);
  const pos = g.attributes.position;
  const s1 = rnd() * 10, s2 = rnd() * 10;
  const ox = rnd() * 5, oz = rnd() * 5;
  for (let i = 0; i < pos.count; i++) {
    let px = pos.getX(i), py = pos.getY(i), pz = pos.getZ(i);
    const n = fbm3(px * 1.7 + ox, py * 1.7 + s1, pz * 1.7 + s2, 3);
    const k = 0.72 + n * 0.56;
    px *= k; py *= k; pz *= k;
    // 底部略平
    if (py < -0.3) py = -0.3 + (py + 0.3) * 0.5;
    pos.setXYZ(i, px, py, pz);
  }
  g.computeVertexNormals();
  g.scale(sx, sy, sz);
  const material = mat || matCliff(ctx, color);
  return put(parent, g, material, { x, y, z, ry, cast: shadow, recv: true });
}
function fbm3(x, y, z, oct = 3) {
  let s = 0, a = 0.5, n = 0;
  for (let i = 0; i < oct; i++) {
    s += a * (0.5 + 0.5 * Math.sin(x * 1.7 + i * 2.1) * Math.cos(y * 1.9 + i * 1.3) * Math.sin(z * 1.5 + i * 0.7));
    n += a; a *= 0.5; x *= 1.9; y *= 1.9; z *= 1.9;
  }
  return s / n;
}

/* ------------------------------ 台阶 / 栏杆 ------------------------------ */
// 沿 -z 方向上升的台阶（z 为最前一级的前沿，顶面 y 由 y 起）
export function addStepFlight(ctx, parent, { x = 0, y = 0, z = 0, w = 5, n = 12, rise = 0.18, run = 0.42, mat, shadow = true } = {}) {
  const sm = mat || matStone(ctx, 0x9aa29c, 'stepstone');
  const geos = [];
  for (let i = 0; i < n; i++) {
    const g = boxGeo(w, rise + 0.02, run + 0.02, [w / 2.2, 0.85]);
    xf(g, { p: [0, (i + 0.5) * rise, -(i + 0.5) * run] });
    geos.push(g);
  }
  const merged = mergeGeoms(geos);
  const m = put(parent, merged, sm, { x, y, z, cast: shadow && ctx.shadow, recv: true });
  return { mesh: m, top: y + n * rise, endZ: z - n * run };
}

// 直线栏杆（木/石），从 (x0,z0) 到 (x1,z1)，底部 y
export function addRailing(ctx, parent, { x0, z0, x1, z1, y = 0, h = 1.0, mat, posts = true, postEvery = 1.6, thick = 0.09 } = {}) {
  const dx = x1 - x0, dz = z1 - z0;
  const len = Math.hypot(dx, dz);
  const ang = Math.atan2(dx, dz); // rotation around Y so local +z? we'll use local x along the rail
  const ry = Math.atan2(-dz, dx);
  const root = group(parent, x0, y, z0, ry);
  const m = mat || matWood(ctx, 0x4d3627, 'railwood');
  put(root, boxGeo(len, thick, thick * 1.1), m, { x: len / 2, y: h, cast: ctx.shadow });
  put(root, boxGeo(len, thick * 0.8, thick), m, { x: len / 2, y: h * 0.55 });
  put(root, boxGeo(len, thick * 0.9, thick), m, { x: len / 2, y: h * 0.18 });
  const npost = Math.max(2, Math.round(len / postEvery));
  for (let i = 0; i <= npost; i++) {
    const px = (i / npost) * len;
    put(root, boxGeo(thick * 1.5, h + 0.16, thick * 1.5), m, { x: px, y: (h + 0.16) / 2, cast: ctx.shadow });
    put(root, new THREE.ConeGeometry(thick * 1.3, 0.18, 4), matGold(ctx), { x: px, y: h + 0.26, ry: Math.PI / 4 });
  }
  return root;
}

/* ------------------------------ 剑 ------------------------------ */
export function addSword(ctx, parent, { x = 0, y = 0, z = 0, len = 1.9, tilt = 0.14, tiltZ = 0, yaw = 0, scale = 1, glow = 0, giant = false, stoneBase = false, mat, runeGlow = 0 } = {}) {
  const root = group(parent, x, y, z, yaw);
  const steel = mat || matSteel(ctx);
  const gold = matGold(ctx);
  const wrap = matDark(ctx, 0x2a1f1a, 'swordwrap');
  const g = group(root);
  const bladeLen = len * 0.76;
  const bladeW = giant ? len * 0.085 : 0.085;
  const bladeT = giant ? len * 0.022 : 0.022;
  // 剑身（带尖）
  const body = boxGeo(bladeW, bladeLen, bladeT, [1, 1]);
  put(g, body, steel, { y: len * 0.18 + bladeLen / 2 });
  // 剑尖（四棱锥）
  const tipG = new THREE.ConeGeometry(bladeW * 0.71, len * 0.1, 4);
  put(g, tipG, steel, { y: len * 0.18 + bladeLen + len * 0.05, ry: Math.PI / 4, s: [1, 1, bladeT / bladeW * 1.1] });
  // 剑格
  put(g, boxGeo(giant ? len * 0.24 : 0.28, giant ? 0.22 : 0.045, giant ? 0.2 : 0.075), gold, { y: len * 0.18 - 0.02 });
  // 剑柄 + 柄首
  put(g, cylGeo(giant ? 0.085 : 0.034, giant ? 0.1 : 0.04, len * 0.18, 7), wrap, { y: len * 0.18 - len * 0.09 });
  put(g, new THREE.SphereGeometry(giant ? 0.13 : 0.055, 8, 6), gold, { y: len * 0.18 - len * 0.185 });
  // 剑身符文（发光小条）
  if (runeGlow > 0 || giant) {
    const rg = basic(ctx, 'sword_rune', { color: 0xffe2a8, toneMapped: false, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false });
    for (let i = 0; i < (giant ? 6 : 3); i++) {
      const yy = len * 0.3 + (bladeLen * (i + 0.5)) / (giant ? 6 : 3) * 0.8;
      put(g, boxGeo(bladeW * 0.34, giant ? 0.42 : 0.12, bladeT * 1.4), rg, { y: yy, order: 4 });
    }
  }
  g.rotation.x = tilt;
  g.rotation.z = tiltZ;
  g.position.y = -len * 0.16;
  root.scale.setScalar(scale);
  if (stoneBase) {
    const sm = matCliff(ctx, 0x7f8882, 'swordstone');
    put(root, new THREE.IcosahedronGeometry(0.42, 1), sm, { y: 0.06, s: [1.1, 0.5, 1.0], recv: true });
  }
  // 剑光
  if (glow > 0) {
    const b = getBase();
    const sm = new THREE.SpriteMaterial({ map: b.star, color: 0xd8ecf0, transparent: true, opacity: 0.5 * glow, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    const sp = new THREE.Sprite(sm);
    sp.scale.setScalar((giant ? 3.4 : 0.85) * glow * (0.8 + 0.4 * seedRand(x + z)));
    sp.position.set(0, len * 0.62, 0.08);
    sp.renderOrder = 5;
    root.add(sp);
    const ph = x * 1.3 + z * 0.7;
    ctx.anims.push((t) => {
      const k = 0.5 + 0.5 * Math.sin(t * 1.7 + ph);
      sm.opacity = (0.12 + 0.5 * k * k) * glow;
      sp.scale.setScalar((giant ? 3.4 : 0.85) * glow * (0.7 + 0.5 * k));
    });
  }
  return root;
}
function seedRand(n) {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
}

/* ------------------------------ 铁链 ------------------------------ */
export function addChain(ctx, parent, { from, to, sag = 0.8, links = 0, mat, radius = 0.065, thickness = 0.02, spacing = 0.16 } = {}) {
  const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to);
  const dist = a.distanceTo(b);
  const n = links || Math.max(5, Math.round(dist / spacing));
  const im = mat || matIron(ctx, 'chainiron');
  // 悬链线近似：二次贝塞尔，控制点在中点下坠 sag
  const mid = a.clone().add(b).multiplyScalar(0.5);
  mid.y -= sag * 2;
  const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
  const geo = new THREE.TorusGeometry(radius, thickness, 5, 10);
  const inst = new THREE.InstancedMesh(geo, im, n);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), pos = new THREE.Vector3(), tan = new THREE.Vector3();
  const xAxis = new THREE.Vector3(), yAxis = new THREE.Vector3(), zAxis = new THREE.Vector3();
  const refUp = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    curve.getPoint(t, pos);
    curve.getTangent(t, tan).normalize();
    xAxis.copy(tan);
    // 交替法向，让链环互相扣住
    const side = i % 2 === 0 ? 1 : -1;
    zAxis.crossVectors(xAxis, refUp);
    if (zAxis.lengthSq() < 1e-4) zAxis.set(1, 0, 0);
    zAxis.normalize();
    if (side < 0) zAxis.multiplyScalar(-1);
    yAxis.crossVectors(zAxis, xAxis).normalize();
    // 让链环平面含切向：环在局部 XY 平面，X 沿切向，Y 沿法向
    m4.makeBasis(xAxis.clone().multiplyScalar(1.45), yAxis, zAxis);
    m4.setPosition(pos);
    inst.setMatrixAt(i, m4);
  }
  inst.instanceMatrix.needsUpdate = true;
  inst.castShadow = false;
  parent.add(inst);
  return inst;
}

/* ------------------------------ 小火苗 / 光晕 sprite ------------------------------ */
export function addGlowSprite(ctx, parent, { x = 0, y = 0, z = 0, color = 0xffc27a, size = 2, opacity = 0.5, map = 'glow', order = 6, pulse = 0, phase = 0 } = {}) {
  const b = getBase();
  const m = new THREE.SpriteMaterial({ map: b[map], color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const sp = new THREE.Sprite(m);
  sp.position.set(x, y, z);
  sp.scale.set(size, size, 1);
  sp.renderOrder = order;
  parent.add(sp);
  if (pulse) ctx.anims.push((t) => { m.opacity = opacity * (1 - pulse + pulse * (0.5 + 0.5 * Math.sin(t * 2.3 + phase))); });
  return sp;
}

export { drawPlaque, drawBanner };
