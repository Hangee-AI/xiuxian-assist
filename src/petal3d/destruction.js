/* 风回原 3D · 可破坏物与碎片物理（R-21 J3）
 *   四类：树 / 石 / 木桩 / 残剑。
 *   撞角、炮击、技能都走同一套 hit API；碎裂物用固定容量 InstancedMesh 抛射，
 *   落地留浅坑（环形缓冲）。所有容量有上限并回收，低端机（?q=low）自动减半。
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { islandH } from './island.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const GRAV = -22;

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function paint(geo, hex) {
  const c = new THREE.Color(hex);
  const n = geo.attributes.position.count;
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    arr[i * 3] = c.r;
    arr[i * 3 + 1] = c.g;
    arr[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  return geo;
}

/* ------------------------------- 四类几何 ------------------------------- */

function treeGeo() {
  const trunk = paint(new THREE.CylinderGeometry(0.24, 0.42, 3.8, 6).translate(0, 1.9, 0), 0x5a412d);
  const cone1 = paint(new THREE.ConeGeometry(1.9, 3.2, 7).translate(0, 4.5, 0), 0x2f5a34);
  const cone2 = paint(new THREE.ConeGeometry(1.4, 2.6, 7).translate(0, 6.0, 0), 0x3d6d3e);
  const cone3 = paint(new THREE.ConeGeometry(0.9, 2.0, 7).translate(0, 7.3, 0), 0x4a7c46);
  return mergeGeometries([trunk, cone1, cone2, cone3]);
}

function rockGeo() {
  const g = new THREE.DodecahedronGeometry(1.35, 0);
  g.scale(1.1, 0.82, 0.95);
  g.translate(0, 0.95, 0);
  return paint(g, 0x7d817c);
}

function postGeo() {
  const body = paint(new THREE.CylinderGeometry(0.24, 0.3, 2.5, 6).translate(0, 1.25, 0), 0x6b4c30);
  const top = paint(new THREE.ConeGeometry(0.28, 0.55, 6).translate(0, 2.75, 0), 0x7b5a3a);
  const band = paint(new THREE.TorusGeometry(0.27, 0.05, 5, 10).rotateX(Math.PI / 2).translate(0, 1.75, 0), 0x9b8258);
  return mergeGeometries([body, top, band]);
}

function swordGeo() {
  const blade = paint(new THREE.BoxGeometry(0.34, 2.5, 0.1).translate(0, 1.55, 0), 0xa9bac7);
  const guard = paint(new THREE.BoxGeometry(0.95, 0.14, 0.18).translate(0, 0.32, 0), 0x7d8791);
  const hilt = paint(new THREE.CylinderGeometry(0.08, 0.1, 0.55, 5).translate(0, 0.0, 0), 0x4a3a2a);
  return mergeGeometries([blade, guard, hilt]);
}

const TYPES = {
  tree: { geo: treeGeo, radius: 1.05, height: 7.2, scale: [0.8, 1.35], mat: 0 },
  rock: { geo: rockGeo, radius: 1.45, height: 1.9, scale: [0.7, 1.55], mat: 1 },
  post: { geo: postGeo, radius: 0.6, height: 2.9, scale: [0.85, 1.3], mat: 0 },
  sword: { geo: swordGeo, radius: 0.65, height: 2.8, scale: [0.9, 1.6], mat: 2 },
};

export class Destruction {
  constructor(scene, opts = {}) {
    this.low = !!opts.low;
    this.onFx = opts.onFx || null;
    this.root = new THREE.Group();
    scene.add(this.root);
    this.time = 0;
    this.objects = [];
    this.meshes = {};
    this.stats = { destroyed: 0, alive: 0 };

    const caps = this.low
      ? { tree: 20, rock: 20, post: 20, sword: 20, frag: 120, crater: 24 }
      : { tree: 44, rock: 40, post: 40, sword: 40, frag: 240, crater: 48 };
    this.caps = caps;

    this.dummy = new THREE.Object3D();
    this.tmpM = new THREE.Matrix4();
    this.qTmp = new THREE.Quaternion();
    this.axisTmp = new THREE.Vector3();
    this.zeroM = new THREE.Matrix4().makeScale(0, 0, 0);

    this.buildObjects(caps);
    this.buildFragments(caps.frag);
    this.buildCraters(caps.crater);
  }

  /* ------------------------------ 可破坏物 ------------------------------ */

  buildObjects(caps) {
    const rnd = seeded(20261219);
    const zones = [
      { x: -20, z: 470, r: 120 }, // 花甸出生区
      { x: -140, z: 640, r: 95 }, // 山门云阶
      { x: 640, z: -260, r: 95 }, // 剑冢万剑
      { x: -560, z: -700, r: 85 }, // 后山三界门
      { x: 560, z: 480, r: 75 }, // 渡劫台
    ];
    const typeOrder = ['tree', 'rock', 'post', 'sword'];
    for (const type of typeOrder) {
      const cfg = TYPES[type];
      const n = caps[type];
      const mat = new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: type === 'sword' ? 0.36 : 0.92,
        metalness: type === 'sword' ? 0.72 : 0.03,
        flatShading: true,
        emissive: type === 'sword' ? 0x1b2a35 : 0x0c0f0c,
        emissiveIntensity: type === 'sword' ? 0.55 : 0.25,
      });
      const mesh = new THREE.InstancedMesh(cfg.geo(), mat, n);
      mesh.frustumCulled = false;
      mesh.castShadow = false;
      mesh.receiveShadow = false;
      this.root.add(mesh);
      this.meshes[type] = mesh;

      for (let i = 0; i < n; i++) {
        // 剑多落在剑冢/山门，木桩多在路与山门，树石散在全岛
        let zi = i % zones.length;
        if (type === 'sword') zi = i % 3 === 0 ? 2 : i % 3 === 1 ? 1 : 3;
        else if (type === 'post') zi = i % 3 === 0 ? 0 : i % 3 === 1 ? 1 : 3;
        else if (type === 'tree') zi = i % 2 === 0 ? 0 : i % 4 === 1 ? 2 : 4;
        const zone = zones[zi];
        let x = 0;
        let z = 0;
        for (let tries = 0; tries < 8; tries++) {
          const a = rnd() * Math.PI * 2;
          const r = Math.sqrt(rnd()) * zone.r;
          x = zone.x + Math.cos(a) * r;
          z = zone.z + Math.sin(a) * r;
          const h = islandH(x, z);
          if (h < 2) continue;
          if (Math.hypot(x - 0, z - 520) < 14) continue; // 别压在出生点
          break;
        }
        const y = islandH(x, z);
        const s = cfg.scale[0] + rnd() * (cfg.scale[1] - cfg.scale[0]);
        const rotY = rnd() * Math.PI * 2;
        const tilt = (rnd() - 0.5) * (type === 'rock' ? 0.35 : 0.12);
        const obj = {
          id: `${type}-${i}`,
          type,
          x,
          y,
          z,
          rotY,
          tilt,
          s,
          radius: cfg.radius * s,
          height: cfg.height * s,
          matIdx: cfg.mat,
          alive: true,
          respawnAt: 0,
        };
        this.objects.push(obj);
        this.setObjMatrix(obj, mesh, i);
        this.stats.alive++;
      }
      mesh.instanceMatrix.needsUpdate = true;
    }
  }

  setObjMatrix(o, mesh, idx) {
    const d = this.dummy;
    d.position.set(o.x, o.y - 0.08, o.z);
    d.rotation.set(o.tilt, o.rotY, 0);
    d.scale.setScalar(o.s);
    d.updateMatrix();
    mesh.setMatrixAt(idx, d.matrix);
    mesh.instanceMatrix.needsUpdate = true;
  }

  clearObjMatrix(type, idx) {
    const mesh = this.meshes[type];
    if (!mesh) return;
    mesh.setMatrixAt(idx, this.zeroM);
    mesh.instanceMatrix.needsUpdate = true;
  }

  /* ------------------------------ 碎片池 ------------------------------ */

  buildFragments(total) {
    const per = Math.ceil(total / 3);
    this.fragCap = per;
    this.fragments = [];
    this.fragMeshes = [];
    const geos = [
      new THREE.TetrahedronGeometry(0.52, 0),
      new THREE.DodecahedronGeometry(0.46, 0),
      new THREE.BoxGeometry(0.7, 0.22, 0.16),
    ];
    const mats = [
      new THREE.MeshStandardMaterial({ color: 0x6b4a2e, roughness: 0.92, flatShading: true }),
      new THREE.MeshStandardMaterial({ color: 0x7a7d78, roughness: 0.96, flatShading: true }),
      new THREE.MeshStandardMaterial({
        color: 0xb2c2d0,
        roughness: 0.34,
        metalness: 0.72,
        emissive: 0x1c2e3c,
        emissiveIntensity: 0.5,
        flatShading: true,
      }),
    ];
    for (let m = 0; m < 3; m++) {
      const mesh = new THREE.InstancedMesh(geos[m], mats[m], per);
      mesh.frustumCulled = false;
      mesh.castShadow = false;
      for (let i = 0; i < per; i++) mesh.setMatrixAt(i, this.zeroM);
      mesh.instanceMatrix.needsUpdate = true;
      this.root.add(mesh);
      this.fragMeshes.push(mesh);
      const slots = [];
      for (let i = 0; i < per; i++) {
        slots.push({
          active: false,
          pos: new THREE.Vector3(),
          vel: new THREE.Vector3(),
          quat: new THREE.Quaternion(),
          axis: new THREE.Vector3(1, 0, 0),
          angVel: 0,
          size: 1,
          life: 0,
          maxLife: 1,
        });
      }
      this.fragments.push({ slots, next: 0, dirty: false });
    }
  }

  spawnFragment(matIdx, x, y, z, vx, vy, vz, size, life) {
    const pool = this.fragments[matIdx];
    if (!pool) return;
    const s = pool.slots[pool.next];
    pool.next = (pool.next + 1) % pool.slots.length;
    s.active = true;
    s.pos.set(x, y, z);
    s.vel.set(vx, vy, vz);
    s.quat.setFromEuler(new THREE.Euler(Math.random() * 6.28, Math.random() * 6.28, Math.random() * 6.28));
    s.axis.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize();
    s.angVel = (Math.random() - 0.5) * 12;
    s.size = size;
    s.life = life;
    s.maxLife = life;
  }

  /* ------------------------------ 浅坑 ------------------------------ */

  buildCraters(total) {
    this.craterCap = total;
    this.craterNext = 0;
    const pitGeo = new THREE.CircleGeometry(1, 18).rotateX(-Math.PI / 2);
    const pitMat = new THREE.MeshBasicMaterial({
      color: 0x17140f,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
      fog: true,
    });
    const rimGeo = new THREE.RingGeometry(0.8, 1.06, 18).rotateX(-Math.PI / 2);
    const rimMat = new THREE.MeshBasicMaterial({
      color: 0x8a7c64,
      transparent: true,
      opacity: 0.46,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
      side: THREE.DoubleSide,
      fog: true,
    });
    this.craterPit = new THREE.InstancedMesh(pitGeo, pitMat, total);
    this.craterRim = new THREE.InstancedMesh(rimGeo, rimMat, total);
    for (const m of [this.craterPit, this.craterRim]) {
      m.frustumCulled = false;
      m.renderOrder = 2;
      for (let i = 0; i < total; i++) m.setMatrixAt(i, this.zeroM);
      m.instanceMatrix.needsUpdate = true;
      this.root.add(m);
    }
  }

  addCrater(x, z, radius) {
    const idx = this.craterNext;
    this.craterNext = (this.craterNext + 1) % this.craterCap;
    const y = islandH(x, z) + 0.075 + (idx % 7) * 0.002;
    const d = this.dummy;
    d.position.set(x, y, z);
    d.rotation.set(0, (idx * 1.7) % 6.28, 0);
    d.scale.set(radius, 1, radius * (0.85 + ((idx * 13) % 5) * 0.06));
    d.updateMatrix();
    this.craterPit.setMatrixAt(idx, d.matrix);
    this.craterPit.instanceMatrix.needsUpdate = true;
    d.scale.set(radius * 1.02, 1, radius * 0.92);
    d.updateMatrix();
    this.craterRim.setMatrixAt(idx, d.matrix);
    this.craterRim.instanceMatrix.needsUpdate = true;
  }

  /* ------------------------------ 命中 API ------------------------------ */

  breakObject(o, opts = {}) {
    if (!o.alive) return;
    o.alive = false;
    o.respawnAt = this.time + 32;
    this.stats.alive = Math.max(0, this.stats.alive - 1);
    this.stats.destroyed++;
    const idx = Number(o.id.split('-')[1]);
    this.clearObjMatrix(o.type, idx);

    const power = clamp(opts.power ?? 1, 0.5, 3.5);
    const dir = opts.dir || null;
    const n = this.low ? 7 : 12 + Math.floor(Math.random() * 4);
    const cy = o.y + o.height * 0.45;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (5 + Math.random() * 9) * (0.7 + power * 0.35);
      let vx = Math.cos(a) * sp;
      let vz = Math.sin(a) * sp;
      let vy = (5 + Math.random() * 9) * (0.7 + power * 0.3) + (opts.up ? 8 : 0);
      if (dir) {
        vx += dir.x * sp * 0.65;
        vz += dir.z * sp * 0.65;
        vy += (dir.y || 0) * sp * 0.4;
      }
      const size = (0.34 + Math.random() * 0.5) * Math.min(1.8, o.s) * (0.8 + power * 0.12);
      this.spawnFragment(
        o.matIdx,
        o.x + (Math.random() - 0.5) * 1.2,
        cy + (Math.random() - 0.5) * o.height * 0.5,
        o.z + (Math.random() - 0.5) * 1.2,
        vx,
        vy,
        vz,
        size,
        2.4 + Math.random() * 1.8
      );
    }
    const cr = o.type === 'tree' || o.type === 'rock' ? 2.4 + o.s * 1.2 : 1.35 + o.s * 0.6;
    this.addCrater(o.x, o.z, cr);
    if (this.onFx) this.onFx(o.x, cy, o.z, o.type, power);
  }

  /** 球形范围命中（炮击、翻天印、万剑归一、撞角通用）。 */
  hitSphere(x, y, z, radius, power = 1, opts = {}) {
    const hits = [];
    const max = opts.max ?? 12;
    for (const o of this.objects) {
      if (!o.alive) continue;
      const dx = o.x - x;
      const dz = o.z - z;
      const horiz = Math.hypot(dx, dz);
      if (horiz > radius + o.radius) continue;
      const cy = o.y + o.height * 0.5;
      const vtol = (opts.vertical ?? 4) + radius + o.height * 0.5;
      if (Math.abs(cy - y) > vtol) continue;
      const dir = opts.dir || (horiz > 0.01 ? { x: dx / horiz, y: 0.2, z: dz / horiz } : null);
      this.breakObject(o, { power, dir, up: opts.up });
      hits.push({ type: o.type, x: o.x, y: o.y, z: o.z });
      if (hits.length >= max) break;
    }
    return hits;
  }

  /** 线段命中（斩空诀）：水平距离 + 高度区间。 */
  hitSegment(a, b, radius, power = 1, opts = {}) {
    const hits = [];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const len2 = dx * dx + dz * dz || 1;
    const yMin = Math.min(a.y, b.y) - (opts.vertical ?? 3);
    const yMax = Math.max(a.y, b.y) + (opts.vertical ?? 3);
    const dir = { x: dx, y: 0, z: dz };
    const dl = Math.hypot(dx, dz) || 1;
    dir.x /= dl;
    dir.z /= dl;
    for (const o of this.objects) {
      if (!o.alive) continue;
      const t = clamp(((o.x - a.x) * dx + (o.z - a.z) * dz) / len2, 0, 1);
      const cx = a.x + dx * t;
      const cz = a.z + dz * t;
      if (Math.hypot(o.x - cx, o.z - cz) > radius + o.radius) continue;
      if (o.y + o.height < yMin || o.y > yMax) continue;
      this.breakObject(o, { power, dir });
      hits.push({ type: o.type, x: o.x, y: o.y, z: o.z });
    }
    return hits;
  }

  /** 撞角：飞行中直接撞上。 */
  ram(pos, speed, dt, dir) {
    if (speed < 12) return [];
    const hits = [];
    for (const o of this.objects) {
      if (!o.alive) continue;
      const dx = o.x - pos.x;
      const dz = o.z - pos.z;
      if (Math.hypot(dx, dz) > 2.6 + o.radius) continue;
      // 撞角：从地面到树梢上方 5m 内都算撞上（贴地飞/擦树梢都触发）
      if (pos.y < o.y - 3 || pos.y > o.y + o.height + 5) continue;
      this.breakObject(o, {
        power: clamp(speed / 26, 0.8, 2.6),
        dir: dir ? { x: dir.x, y: 0.25, z: dir.z } : null,
      });
      hits.push({ type: o.type, x: o.x, y: o.y, z: o.z });
      if (hits.length >= 2) break;
    }
    return hits;
  }

  /* ------------------------------ 生命周期 ------------------------------ */

  reset() {
    this.time = 0;
    this.stats.destroyed = 0;
    this.stats.alive = 0;
    for (const o of this.objects) {
      o.alive = true;
      o.respawnAt = 0;
      const idx = Number(o.id.split('-')[1]);
      this.setObjMatrix(o, this.meshes[o.type], idx);
      this.stats.alive++;
    }
    for (const pool of this.fragments) {
      for (const s of pool.slots) s.active = false;
      const mesh = this.fragMeshes[this.fragments.indexOf(pool)];
      for (let i = 0; i < pool.slots.length; i++) mesh.setMatrixAt(i, this.zeroM);
      mesh.instanceMatrix.needsUpdate = true;
      pool.dirty = false;
    }
    for (const m of [this.craterPit, this.craterRim]) {
      for (let i = 0; i < this.craterCap; i++) m.setMatrixAt(i, this.zeroM);
      m.instanceMatrix.needsUpdate = true;
    }
    this.craterNext = 0;
  }

  update(dt, px, pz) {
    this.time += dt;
    this.root.position.set(-px, 0, -pz);

    // 被破坏的物件定时长回来，避免世界被永久打空（也限制同时活跃量）
    for (const o of this.objects) {
      if (!o.alive && this.time >= o.respawnAt) {
        o.alive = true;
        const idx = Number(o.id.split('-')[1]);
        this.setObjMatrix(o, this.meshes[o.type], idx);
        this.stats.alive++;
      }
    }

    // 碎片物理
    const d = this.dummy;
    for (let m = 0; m < this.fragments.length; m++) {
      const pool = this.fragments[m];
      const mesh = this.fragMeshes[m];
      let any = false;
      for (let i = 0; i < pool.slots.length; i++) {
        const s = pool.slots[i];
        if (!s.active) continue;
        any = true;
        s.life -= dt;
        if (s.life <= 0) {
          s.active = false;
          mesh.setMatrixAt(i, this.zeroM);
          pool.dirty = true;
          continue;
        }
        s.vel.y += GRAV * dt;
        s.pos.addScaledVector(s.vel, dt);
        const gy = islandH(s.pos.x, s.pos.z) + s.size * 0.45;
        if (s.pos.y < gy) {
          s.pos.y = gy;
          if (Math.abs(s.vel.y) > 1.1) {
            s.vel.y = -s.vel.y * 0.34;
            s.vel.x *= 0.62;
            s.vel.z *= 0.62;
            s.angVel *= 0.55;
          } else {
            s.vel.set(0, 0, 0);
            s.angVel = 0;
          }
        }
        if (s.angVel) {
          this.qTmp.setFromAxisAngle(s.axis, s.angVel * dt);
          s.quat.premultiply(this.qTmp);
        }
        const k = s.life < 0.5 ? s.life / 0.5 : 1;
        d.position.copy(s.pos);
        d.quaternion.copy(s.quat);
        d.scale.setScalar(s.size * k);
        d.updateMatrix();
        mesh.setMatrixAt(i, d.matrix);
        pool.dirty = true;
      }
      if (any || pool.dirty) {
        mesh.instanceMatrix.needsUpdate = true;
        pool.dirty = false;
      }
    }
  }
}
