/* 《灵墟 · 云游》御剑人：低模剑修 + 飘带（verlet）+ 风雷翅 + 剑光拖尾。
 * 全部程序化：不加载模型/贴图；剪影 + 长袍大袖 + 高马尾 + 披帛 + 风雷翅。 */
import * as THREE from 'three';

const UP = new THREE.Vector3(0, 1, 0);
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _v3 = new THREE.Vector3();

/* ---------------- 飘带（verlet 链） ---------------- */
class Ribbon {
  constructor(scene, { nodes = 14, width = 0.2, length = 3.0, color = 0xb23a2e, opacity = 0.95, taper = 0.35, phase = 0 }) {
    this.nodes = nodes;
    this.width = width;
    this.seg = length / (nodes - 1);
    this.taper = taper;
    this.phase = phase;
    this.pts = [];
    this.prev = [];
    for (let i = 0; i < nodes; i++) { this.pts.push(new THREE.Vector3()); this.prev.push(new THREE.Vector3()); }
    this.init = false;
    const n = nodes * 2;
    this.pos = new Float32Array(n * 3);
    this.col = new Float32Array(n * 3);
    this.geo = new THREE.BufferGeometry();
    this.geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    this.geo.setAttribute('color', new THREE.BufferAttribute(this.col, 3).setUsage(THREE.DynamicDrawUsage));
    const idx = [];
    for (let i = 0; i < nodes - 1; i++) {
      const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
      idx.push(a, b, c, b, d, c);
    }
    this.geo.setIndex(idx);
    this.base = new THREE.Color(color);
    const mat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, opacity, depthWrite: false });
    this.mesh = new THREE.Mesh(this.geo, mat);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 12;
    scene.add(this.mesh);
  }
  reset(anchor, forward) {
    for (let i = 0; i < this.nodes; i++) {
      this.pts[i].copy(anchor).addScaledVector(forward, -this.seg * i);
      this.pts[i].y += Math.sin(i * 0.5) * 0.05;
      this.prev[i].copy(this.pts[i]);
    }
    this.init = true;
  }
  step(dt, anchor, forward, speed, time, windX) {
    if (!this.init) this.reset(anchor, forward);
    const P = this.pts, Q = this.prev, n = this.nodes;
    const damp = Math.pow(0.955, dt * 60);
    const d2 = dt * dt;
    const dirX = -forward.x * speed * 0.42;
    const dirZ = -forward.z * speed * 0.42;
    for (let i = 1; i < n; i++) {
      const p = P[i], q = Q[i];
      const ox = p.x, oy = p.y, oz = p.z;
      const vx = (ox - q.x) * damp, vy = (oy - q.y) * damp, vz = (oz - q.z) * damp;
      const ph = time * 2.5 + i * 0.55 + this.phase;
      const ax = windX + Math.sin(ph) * 1.8 + dirX;
      const ay = -3.2 + Math.sin(ph * 1.4 + 1.1) * 1.4;
      const az = Math.cos(ph * 0.86) * 1.4 + dirZ;
      q.set(ox, oy, oz);
      p.set(ox + vx + ax * d2, oy + vy + ay * d2, oz + vz + az * d2);
    }
    P[0].copy(anchor);
    Q[0].copy(anchor);
    for (let i = 1; i < n; i++) {
      const p = P[i], pr = P[i - 1];
      _v1.subVectors(p, pr);
      const len = _v1.length() || 1e-4;
      const k = this.seg / len;
      p.copy(pr).addScaledVector(_v1, k);
    }
    const pos = this.pos, col = this.col;
    for (let i = 0; i < n; i++) {
      const p = P[i];
      const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)];
      _v1.subVectors(b, a);
      if (_v1.lengthSq() < 1e-8) _v1.set(0, 0, -1);
      _v1.cross(UP);
      if (_v1.lengthSq() < 1e-8) _v1.set(1, 0, 0);
      _v1.normalize();
      const u = i / (n - 1);
      const half = this.width * 0.5 * (1 - (1 - this.taper) * u);
      const o = i * 6;
      pos[o] = p.x + _v1.x * half; pos[o + 1] = p.y + _v1.y * half; pos[o + 2] = p.z + _v1.z * half;
      pos[o + 3] = p.x - _v1.x * half; pos[o + 4] = p.y - _v1.y * half; pos[o + 5] = p.z - _v1.z * half;
      const br = 1 - 0.62 * u;
      for (let k2 = 0; k2 < 2; k2++) {
        const co = o + k2 * 3;
        col[co] = this.base.r * br; col[co + 1] = this.base.g * br; col[co + 2] = this.base.b * br;
      }
    }
    this.geo.attributes.position.needsUpdate = true;
    this.geo.attributes.color.needsUpdate = true;
  }
}

/* ---------------- 剑光拖尾 ---------------- */
class Trail {
  constructor(scene, { max = 18, color = 0xbff2ff } = {}) {
    this.max = max;
    this.base = new THREE.Color(color);
    this.samples = [];
    this.pos = new Float32Array(max * 2 * 3);
    this.col = new Float32Array(max * 2 * 3);
    this.geo = new THREE.BufferGeometry();
    this.geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    this.geo.setAttribute('color', new THREE.BufferAttribute(this.col, 3).setUsage(THREE.DynamicDrawUsage));
    const idx = [];
    for (let i = 0; i < max - 1; i++) {
      const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
      idx.push(a, b, c, b, d, c);
    }
    this.geo.setIndex(idx);
    this.geo.setDrawRange(0, 0);
    const mat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false, toneMapped: false });
    this.mesh = new THREE.Mesh(this.geo, mat);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 14;
    scene.add(this.mesh);
  }
  push(base, tip, now, color = null) {
    this.samples.push({ b: base.clone(), t: tip.clone(), time: now, c: color ? new THREE.Color(color) : null });
    while (this.samples.length > this.max) this.samples.shift();
  }
  update(now, alpha = 1) {
    const S = this.samples;
    while (S.length && now - S[0].time > 0.3) S.shift();
    const n = S.length;
    if (n < 2) { this.geo.setDrawRange(0, 0); return; }
    for (let i = 0; i < n; i++) {
      const s = S[i], f = (i / (n - 1)) * (1 - (now - s.time) / 0.3);
      const o = i * 6;
      this.pos[o] = s.b.x; this.pos[o + 1] = s.b.y; this.pos[o + 2] = s.b.z;
      this.pos[o + 3] = s.t.x; this.pos[o + 4] = s.t.y; this.pos[o + 5] = s.t.z;
      const c = s.c || this.base;
      const k = Math.max(0.05, f) * alpha;
      for (let j = 0; j < 2; j++) {
        const co = o + j * 3;
        this.col[co] = c.r * k; this.col[co + 1] = c.g * k; this.col[co + 2] = c.b * k;
      }
    }
    this.geo.setDrawRange(0, (n - 1) * 6);
    this.geo.attributes.position.needsUpdate = true;
    this.geo.attributes.color.needsUpdate = true;
  }
}

/* ---------------- 御剑人 ---------------- */
export class Hero {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    this.root.rotation.order = 'YXZ';
    scene.add(this.root);

    this.body = new THREE.Group();
    this.root.add(this.body);

    const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.82, metalness: 0.05, ...o });
    const robe = M(0x26343d, { roughness: 0.9 });
    const robe2 = M(0x3a4f59, { roughness: 0.88 });
    const robeL = M(0xcfd8d2, { roughness: 0.86 });
    const trim = M(0xd8b678, { roughness: 0.38, metalness: 0.8, emissive: 0x3a2a12, emissiveIntensity: 0.4 });
    const dark = M(0x161b20, { roughness: 0.8 });
    const skin = M(0xe3c4a0, { roughness: 0.75 });
    const hair = M(0x121519, { roughness: 0.55, metalness: 0.1 });
    const red = M(0xa8352b, { roughness: 0.8 });

    const rod = (parent, a, b, r1, r2, mat) => {
      const from = new THREE.Vector3(...a), to = new THREE.Vector3(...b);
      const d = new THREE.Vector3().subVectors(to, from);
      const len = d.length();
      const g = new THREE.CylinderGeometry(r2, r1, len, 7, 1);
      const m = new THREE.Mesh(g, mat);
      m.position.copy(from).addScaledVector(d, 0.5);
      m.quaternion.setFromUnitVectors(UP, d.normalize());
      parent.add(m);
      return m;
    };
    const ball = (parent, x, y, z, r, mat, sy = 1) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), mat);
      m.position.set(x, y, z); m.scale.y = sy; parent.add(m); return m;
    };

    /* 躯干 / 袍 */
    rod(this.body, [0, 0.04, 0.02], [0, 0.74, -0.06], 0.3, 0.24, robe);
    const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.31, 0.4, 10, 1, true), robe2);
    chest.position.set(0, 0.5, -0.05); this.body.add(chest);
    rod(this.body, [0.1, 0.76, -0.16], [-0.08, 0.36, -0.2], 0.055, 0.07, robeL);
    rod(this.body, [-0.09, 0.76, -0.15], [0.09, 0.38, -0.2], 0.045, 0.055, robeL);
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.32, 0.14, 12), red);
    belt.position.set(0, 0.14, 0); this.body.add(belt);
    const beltTrim = new THREE.Mesh(new THREE.CylinderGeometry(0.315, 0.325, 0.045, 12), trim);
    beltTrim.position.set(0, 0.19, 0); this.body.add(beltTrim);
    // 下摆
    const skirtG = new THREE.CylinderGeometry(0.31, 0.62, 0.82, 10, 1, true);
    const skirt = new THREE.Mesh(skirtG, robe);
    skirt.material = robe.clone(); skirt.material.side = THREE.DoubleSide;
    skirt.position.set(0, -0.28, 0.06); skirt.rotation.x = -0.16; this.body.add(skirt);
    const skirt2 = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.5, 0.62, 10, 1, true), robeL.clone());
    skirt2.material.side = THREE.DoubleSide; skirt2.material.transparent = true; skirt2.material.opacity = 0.55;
    skirt2.position.set(0, -0.22, 0.04); skirt2.rotation.x = -0.12; this.body.add(skirt2);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const x = Math.cos(a) * 0.5, z = Math.sin(a) * 0.34 + 0.02;
      if (z > 0.12 && Math.abs(x) < 0.22) continue;
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.1, 0.04), trim);
      p.position.set(x, -0.64, z + 0.12); p.rotation.y = -a; this.body.add(p);
    }

    /* 肩 / 臂 */
    ball(this.body, 0.36, 0.72, -0.02, 0.17, robe2, 0.9);
    ball(this.body, -0.36, 0.72, -0.02, 0.17, robe2, 0.9);
    rod(this.body, [0.38, 0.68, -0.04], [0.52, 0.44, -0.3], 0.11, 0.09, robe);
    rod(this.body, [0.52, 0.44, -0.3], [0.44, 0.56, -0.6], 0.085, 0.07, robe2);
    const cuffR = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.22, 8, 1, true), robeL.clone());
    cuffR.material.side = THREE.DoubleSide;
    cuffR.position.set(0.46, 0.52, -0.52); cuffR.rotation.x = 0.9; cuffR.rotation.z = 0.3; this.body.add(cuffR);
    ball(this.body, 0.42, 0.57, -0.64, 0.07, skin, 0.9);
    // 左臂剑指诀
    rod(this.body, [-0.38, 0.68, -0.04], [-0.52, 0.5, 0.06], 0.11, 0.09, robe);
    rod(this.body, [-0.52, 0.5, 0.06], [-0.3, 0.82, -0.26], 0.085, 0.065, robe2);
    const cuffL = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.15, 0.24, 8, 1, true), robeL.clone());
    cuffL.material.side = THREE.DoubleSide;
    cuffL.position.set(-0.36, 0.72, -0.18); cuffL.rotation.set(-0.9, 0, -0.5); this.body.add(cuffL);
    ball(this.body, -0.27, 0.86, -0.29, 0.065, skin, 0.9);
    rod(this.body, [-0.26, 0.88, -0.3], [-0.2, 1.0, -0.42], 0.022, 0.018, skin);
    rod(this.body, [-0.28, 0.87, -0.3], [-0.24, 0.98, -0.44], 0.022, 0.018, skin);

    /* 腿 */
    rod(this.body, [0.17, -0.02, 0.02], [0.24, -0.36, -0.34], 0.13, 0.1, dark);
    rod(this.body, [0.24, -0.36, -0.34], [0.16, -0.74, 0.02], 0.1, 0.075, dark);
    rod(this.body, [-0.17, -0.02, 0.02], [-0.2, -0.42, -0.22], 0.13, 0.1, dark);
    rod(this.body, [-0.2, -0.42, -0.22], [-0.28, -0.84, 0.1], 0.1, 0.075, dark);
    const bootR = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.13, 0.34), dark);
    bootR.position.set(0.16, -0.78, 0.06); bootR.rotation.x = -0.25; this.body.add(bootR);
    const bootL = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.13, 0.34), dark);
    bootL.position.set(-0.28, -0.88, 0.14); bootL.rotation.x = -0.35; this.body.add(bootL);
    rod(this.body, [0.2, -0.26, -0.18], [0.24, -0.38, -0.33], 0.105, 0.095, trim);

    /* 头 / 发 */
    rod(this.body, [0, 0.76, -0.05], [0, 0.92, -0.06], 0.09, 0.08, skin);
    ball(this.body, 0, 1.04, -0.07, 0.195, skin, 1.02);
    ball(this.body, 0, 1.08, 0.02, 0.205, hair, 0.98);
    const fringe = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), hair);
    fringe.position.set(0, 1.1, -0.03); fringe.rotation.x = -0.12; this.body.add(fringe);
    rod(this.body, [0.16, 1.06, -0.1], [0.2, 0.82, -0.14], 0.035, 0.022, hair);
    rod(this.body, [-0.16, 1.06, -0.1], [-0.2, 0.84, -0.14], 0.035, 0.022, hair);
    ball(this.body, 0, 1.26, 0.06, 0.095, hair, 0.9);
    rod(this.body, [0, 1.26, 0.12], [0.02, 1.02, 0.46], 0.06, 0.035, hair);
    rod(this.body, [0.02, 1.02, 0.46], [0.03, 0.6, 0.72], 0.035, 0.016, hair);
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.34, 6), trim);
    pin.position.set(0, 1.28, 0.05); pin.rotation.z = Math.PI / 2; pin.rotation.y = 0.3; this.body.add(pin);

    /* 剑 */
    this.sword = new THREE.Group();
    this.sword.position.set(0.42, 0.6, -0.66);
    this.sword.rotation.set(0.1, 0.06, 0.08);
    this.body.add(this.sword);
    const bladeMat = new THREE.MeshStandardMaterial({ color: 0xdfeef2, roughness: 0.22, metalness: 0.85, emissive: 0x7fd8e6, emissiveIntensity: 0.9 });
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.03, 1.52), bladeMat);
    blade.position.z = -0.92; this.sword.add(blade);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.062, 0.24, 4), bladeMat);
    tip.rotation.x = -Math.PI / 2; tip.rotation.y = Math.PI / 4; tip.position.z = -1.8; this.sword.add(tip);
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.07, 0.09), trim);
    guard.position.z = -0.16; this.sword.add(guard);
    const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.044, 0.32, 8), dark);
    hilt.rotation.x = Math.PI / 2; hilt.position.z = 0.02; this.sword.add(hilt);
    const pommel = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), trim);
    pommel.position.z = 0.2; this.sword.add(pommel);
    this.bladeMat = bladeMat;

    /* 飘带 */
    this.ribbons = [
      { def: { nodes: 16, width: 0.24, length: 3.4, color: 0xa8352b, phase: 0.3 }, anchor: [-0.24, 0.12, 0.26], rb: null },
      { def: { nodes: 15, width: 0.2, length: 3.2, color: 0x8b3a30, phase: 1.7 }, anchor: [0.06, 0.08, 0.28], rb: null },
      { def: { nodes: 14, width: 0.12, length: 2.9, color: 0xe9e3d2, phase: 2.8 }, anchor: [0, 1.24, 0.18], rb: null },
      { def: { nodes: 14, width: 0.3, length: 3.1, color: 0x6f9a9c, phase: 4.1 }, anchor: [-0.34, 0.7, 0.16], rb: null },
      { def: { nodes: 14, width: 0.28, length: 2.9, color: 0x86aeab, phase: 5.2 }, anchor: [0.34, 0.7, 0.16], rb: null },
    ];
    for (const r of this.ribbons) r.rb = new Ribbon(scene, r.def);

    /* 风雷翅 */
    this.wing = { open: 0, mats: [], root: new THREE.Group(), arcs: [] };
    this.wing.root.position.set(0, 0.82, 0.24);
    this.body.add(this.wing.root);
    const wingMat = () => new THREE.MeshBasicMaterial({ color: 0x8fe8ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
    for (const side of [-1, 1]) {
      const g = new THREE.Group();
      g.position.set(side * 0.12, 0, 0);
      g.userData.side = side;
      this.wing.root.add(g);
      const mat = wingMat();
      this.wing.mats.push(mat);
      const feathers = 6;
      for (let i = 0; i < feathers; i++) {
        const u = i / (feathers - 1);
        const len = 1.0 + 1.3 * Math.sin(u * Math.PI * 0.62 + 0.2);
        const geo = new THREE.PlaneGeometry(0.15 + 0.11 * (1 - u), len, 1, 4);
        geo.translate(0, len / 2, 0);
        const f = new THREE.Mesh(geo, mat);
        const spread = 0.42 + 0.92 * u;
        f.rotation.set(0.62 + 0.22 * u, 0.13 * side * (1 - u), side * spread);
        f.position.set(side * 0.04, -0.1 * u, 0.02 - 0.05 * u);
        g.add(f);
      }
      const memG = new THREE.PlaneGeometry(0.95, 1.4, 1, 2);
      memG.translate(0, 0.7, 0);
      const mem = new THREE.Mesh(memG, mat);
      mem.rotation.set(0.64, 0.12 * side, side * 0.72);
      mem.scale.set(0.62, 1.0, 1);
      g.add(mem);
      const rootGlow = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), mat);
      rootGlow.position.set(side * 0.08, 0.05, 0.02);
      g.add(rootGlow);
      // 电弧（两段折线）
      const arcMat = new THREE.LineBasicMaterial({ color: 0xaef2ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
      const arcGeo = new THREE.BufferGeometry();
      arcGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(5 * 3), 3));
      const arc = new THREE.Line(arcGeo, arcMat);
      arc.frustumCulled = false;
      g.add(arc);
      this.wing.arcs.push({ arc, arcMat, side });
      this.wing[side < 0 ? 'left' : 'right'] = g;
      g.visible = false;
    }

    /* 拖尾 */
    this.trail = new Trail(scene, { max: 18, color: 0xbff2ff });
    this.trailGold = new Trail(scene, { max: 18, color: 0xffd8a0 });

    this._anchor = new THREE.Vector3();
    this._fwd = new THREE.Vector3(0, 0, -1);
    this._turn = 0;
    this._arcT = 0;
  }

  swordPoints() {
    this.root.updateMatrixWorld(true);
    const a = new THREE.Vector3(0, 0, -0.25).applyMatrix4(this.sword.matrixWorld);
    const b = new THREE.Vector3(0, 0, -1.85).applyMatrix4(this.sword.matrixWorld);
    return { base: a, tip: b };
  }

  update(dt, time, s) {
    const { pos, yaw, pitch = 0, roll = 0, speed = 0, sprint = false, trailOn = true, trailColor = null, turn = 0 } = s;
    this.root.position.copy(pos);
    this.root.rotation.set(pitch * 0.62, -yaw, roll);
    this.body.position.y = Math.sin(time * 2.2) * 0.07;
    this.body.rotation.x = -0.04 + Math.sin(time * 1.7) * 0.03 - Math.min(0.28, speed * 0.006);
    this.body.rotation.z = Math.sin(time * 1.9) * 0.035 + turn * 0.22;
    this.body.rotation.y = Math.sin(time * 1.3) * 0.025;
    this._turn = turn;
    this.root.updateMatrixWorld(true);

    const fwd = _v3.set(Math.sin(yaw), 0, -Math.cos(yaw));
    const windX = Math.sin(time * 0.7) * 2.4 + 1.2;
    for (const r of this.ribbons) {
      this._anchor.set(r.anchor[0], r.anchor[1], r.anchor[2]);
      this.body.localToWorld(this._anchor);
      r.rb.step(dt, this._anchor, fwd, speed, time, windX);
    }

    /* 风雷翅：0.2s 展开 / 0.3s 收拢 */
    const target = sprint ? 1 : 0;
    const rate = target > this.wing.open ? 5.2 : 3.4;
    this.wing.open += (target - this.wing.open) * Math.min(1, dt * rate * 1.6);
    const wo = this.wing.open;
    const vis = wo > 0.02;
    for (const g of [this.wing.left, this.wing.right]) {
      if (!g) continue;
      g.visible = vis;
      const side = g.userData.side;
      const sc = 0.32 + 0.72 * wo;
      g.scale.set(sc, sc, sc);
      g.rotation.z = side * (-0.55 * (1 - wo));
      g.rotation.x = 0.35 * (1 - wo);
    }
    for (const m of this.wing.mats) m.opacity = 0.55 * wo;
    // 电弧抖动
    this._arcT += dt;
    const jitter = this._arcT > 0.055;
    if (jitter) this._arcT = 0;
    for (const A of this.wing.arcs) {
      A.arc.visible = wo > 0.15;
      A.arcMat.opacity = 0.85 * wo;
      if (jitter && wo > 0.15) {
        const arr = A.arc.geometry.attributes.position.array;
        for (let i = 0; i < 5; i++) {
          const u = i / 4;
          arr[i * 3] = A.side * (0.2 + u * 2.2) + (Math.random() - 0.5) * 0.35 * (i ? 1 : 0);
          arr[i * 3 + 1] = 0.1 + u * 1.6 + (Math.random() - 0.5) * 0.32 * (i ? 1 : 0);
          arr[i * 3 + 2] = -0.1 - u * 0.8 + (Math.random() - 0.5) * 0.3 * (i ? 1 : 0);
        }
        A.arc.geometry.attributes.position.needsUpdate = true;
      }
    }
    this.bladeMat.emissiveIntensity = 0.8 + 0.5 * (sprint ? 1 : 0) + 0.25 * Math.sin(time * 3.1);

    /* 剑光 */
    if (trailOn) {
      const { base, tip } = this.swordPoints();
      const tr = trailColor === 'gold' ? this.trailGold : this.trail;
      const other = trailColor === 'gold' ? this.trail : this.trailGold;
      tr.push(base, tip, time);
      other.update(time, 0.35);
    } else {
      this.trail.update(time, 0.5);
      this.trailGold.update(time, 0.5);
    }
  }
}
