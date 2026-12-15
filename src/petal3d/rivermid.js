/* 风回原 3D · 河谷中段（-260, 180）
 * 手册 §5 line 195 点名「河流中段」：一列踏石、两岸苇草、
 * 石缝间的小跌水白沫与贴水薄雾。只在玩家 380m 内出现。
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { islandHLUT } from './island.js';
import { cloudTexture } from './tex.js';

const X = -260;
const Z = 180;
const NEAR = 380;
const FAR = 440;

const T = 0.5;
const HALF_W = 21 + 11 * T;   // 河面半宽（与 water.js 同式）
const WATER_Y = 1.35;         // 相对谷底的水面高度

const fract = (x) => x - Math.floor(x);
const rnd = (i) => fract(Math.sin(i * 127.1 + 311.7) * 43758.5453);
const TAU = Math.PI * 2;

// 河流方向（主峰 → 西南海口）与横断方向，和 water.js 的中心线一致
const UL = Math.hypot(520, 1600);
const UX = -520 / UL;
const UZ = 1600 / UL;
const NX = -UZ;
const NZ = UX;

/** 以河心为原点，s 沿河宽、d 沿流向的局部坐标。 */
const riverLocal = (s, d) => ({ lx: NX * s + UX * d, lz: NZ * s + UZ * d });

export class RiverMidZone {
  constructor(scene, opts = {}) {
    this.x = opts.x ?? X;
    this.z = opts.z ?? Z;
    this.near = opts.near ?? NEAR;
    this.far = opts.far ?? FAR;

    this.root = new THREE.Group();
    scene.add(this.root);
    this.group = new THREE.Group();
    this.root.add(this.group);
    this.gy = islandHLUT(this.x, this.z);
    this.group.position.set(this.x, this.gy, this.z);

    this.time = 0;
    this.distance = Infinity;
    this.visible = false;
    this.group.visible = false;
    this.build();
  }

  setRange(near, far) {
    this.near = near;
    this.far = Math.max(near + 1, far);
  }

  build() {
    const stone = new THREE.MeshStandardMaterial({
      color: 0x717771, roughness: 0.93, metalness: 0.02, flatShading: true,
    });
    const stoneDark = new THREE.MeshStandardMaterial({
      color: 0x565d57, roughness: 0.96, flatShading: true,
    });
    const reedMat = new THREE.MeshStandardMaterial({
      color: 0x7c8852, roughness: 0.9, side: THREE.DoubleSide,
    });
    const headMat = new THREE.MeshStandardMaterial({ color: 0x6a4a2c, roughness: 0.95 });

    this.buildCrossing(stone, stoneDark);
    this.buildReeds(reedMat, headMat);
    this.buildRiffle();
  }

  /* ------------------------------ 踏石 ------------------------------ */

  buildCrossing(stone, stoneDark) {
    const arr = [];
    let n = 0;
    for (let i = 0; i < 9; i++) {
      const s = -16.8 + i * 4.2 + (rnd(i + 3) - 0.5) * 1.3;
      const d = (rnd(i + 7) - 0.5) * 2.6;
      const p = riverLocal(s, d);
      const g = new THREE.DodecahedronGeometry(1.45 + rnd(i + 11) * 0.95, 0);
      const o = new THREE.Object3D();
      o.position.set(p.lx, WATER_Y - 0.12, p.lz);
      o.rotation.set((rnd(i + 13) - 0.5) * 0.3, rnd(i + 17) * TAU, (rnd(i + 19) - 0.5) * 0.3);
      o.scale.set(1.4, 0.52, 1.15);
      o.updateMatrix();
      g.applyMatrix4(o.matrix);
      arr.push(g);
      n++;
    }
    // 上下游各压两块半沉的大石，踏石列不孤零零
    for (let i = 0; i < 4; i++) {
      const s = (i % 2 ? 1 : -1) * (9 + rnd(i + 23) * 8);
      const d = (i < 2 ? 1 : -1) * (14 + rnd(i + 27) * 9);
      const p = riverLocal(s, d);
      const g = new THREE.DodecahedronGeometry(2.1 + rnd(i + 29) * 1.2, 0);
      const o = new THREE.Object3D();
      o.position.set(p.lx, WATER_Y - 0.7, p.lz);
      o.rotation.set(rnd(i + 31) * 0.6, rnd(i + 37) * TAU, rnd(i + 41) * 0.6);
      o.scale.set(1.2, 0.62, 1);
      o.updateMatrix();
      g.applyMatrix4(o.matrix);
      arr.push(g);
      n++;
    }
    const mesh = new THREE.Mesh(mergeGeometries(arr, false), stone);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    this.group.add(mesh);

    // 枕在踏石两端的两块暗石，给水线一点层次
    const wet = [];
    for (let i = 0; i < 2; i++) {
      const s = (i ? 1 : -1) * (18 + rnd(i + 51) * 3);
      const p = riverLocal(s, (rnd(i + 53) - 0.5) * 4);
      const g = new THREE.DodecahedronGeometry(2.4, 0);
      const o = new THREE.Object3D();
      o.position.set(p.lx, WATER_Y - 1.1, p.lz);
      o.scale.set(1.4, 0.5, 1.2);
      o.rotation.y = rnd(i + 57) * TAU;
      o.updateMatrix();
      g.applyMatrix4(o.matrix);
      wet.push(g);
    }
    this.group.add(new THREE.Mesh(mergeGeometries(wet, false), stoneDark));
    this.stones = n + wet.length;
  }

  /* ------------------------------ 苇草 ------------------------------ */

  buildReeds(reedMat, headMat) {
    this.reedClusters = [];
    for (let c = 0; c < 8; c++) {
      const side = c < 4 ? -1 : 1;
      const d = -33 + (c % 4) * 22 + (rnd(c + 61) - 0.5) * 6;
      const s = side * (HALF_W + 4.5 + (rnd(c + 63) - 0.5) * 3);
      const p = riverLocal(s, d);
      const by = islandHLUT(this.x + p.lx, this.z + p.lz) - this.gy + 0.12;

      const pivot = new THREE.Group();
      pivot.position.set(p.lx, by, p.lz);

      const blades = [];
      const heads = [];
      const count = 14 + (c % 3) * 3;
      for (let i = 0; i < count; i++) {
        const h = 1.15 + rnd(c * 31 + i + 1) * 1.55;
        const g = new THREE.CylinderGeometry(0.024, 0.052, h, 3).toNonIndexed();
        g.translate(0, h / 2, 0);
        const o = new THREE.Object3D();
        o.position.set((rnd(c * 41 + i + 2) - 0.5) * 1.7, 0, (rnd(c * 43 + i + 3) - 0.5) * 1.7);
        o.rotation.set((rnd(c * 47 + i + 4) - 0.5) * 0.34, rnd(c * 53 + i + 5) * TAU, (rnd(c * 59 + i + 6) - 0.5) * 0.34);
        o.updateMatrix();
        g.applyMatrix4(o.matrix);
        blades.push(g);

        if (i % 4 === 0) {
          const hg = new THREE.CylinderGeometry(0.05, 0.072, 0.34, 5).toNonIndexed();
          hg.translate(0, h * 0.94, 0);
          hg.applyMatrix4(o.matrix);
          heads.push(hg);
        }
      }
      const bm = new THREE.Mesh(mergeGeometries(blades, false), reedMat);
      bm.castShadow = true;
      pivot.add(bm);
      if (heads.length) {
        const hm = new THREE.Mesh(mergeGeometries(heads, false), headMat);
        hm.castShadow = true;
        pivot.add(hm);
      }
      this.group.add(pivot);
      this.reedClusters.push({ pivot, phase: c * 1.3 });
    }
  }

  /* ------------------------------ 小跌水与薄雾 ------------------------------ */

  buildRiffle() {
    const tex = cloudTexture();

    // 踏石列下方的白头浪
    this.foams = [];
    for (let i = 0; i < 5; i++) {
      const s = -15 + i * 7.5;
      const p = riverLocal(s, 1.5 + (i % 2) * 2);
      const m = new THREE.SpriteMaterial({
        map: tex, color: 0xf2ffff, transparent: true, opacity: 0.13,
        depthWrite: false, fog: false,
      });
      const sp = new THREE.Sprite(m);
      sp.position.set(p.lx, WATER_Y + 0.18, p.lz);
      sp.scale.set(8.5, 2.6, 1);
      this.group.add(sp);
      this.foams.push({ sp, phase: i * 1.7 });
    }

    // 溅起的水星
    const n = 30;
    const pos = new Float32Array(n * 3);
    this.sprayBase = [];
    for (let i = 0; i < n; i++) {
      const s = (rnd(i + 71) - 0.5) * 34;
      const p = riverLocal(s, (rnd(i + 73) - 0.5) * 10);
      const b = new THREE.Vector3(p.lx, WATER_Y + 0.3, p.lz);
      this.sprayBase.push(b);
      pos[i * 3] = b.x;
      pos[i * 3 + 1] = b.y;
      pos[i * 3 + 2] = b.z;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.spray = new THREE.Points(g, new THREE.PointsMaterial({
      color: 0xe8ffff, size: 0.22, transparent: true, opacity: 0.4,
      blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true,
    }));
    this.spray.frustumCulled = false;
    this.group.add(this.spray);

    // 贴水薄雾
    this.mist = [];
    for (let i = 0; i < 7; i++) {
      const s = (rnd(i + 81) - 0.5) * 40;
      const p = riverLocal(s, -30 + i * 10);
      const m = new THREE.SpriteMaterial({
        map: tex, color: 0xe6f4f4, transparent: true, opacity: 0.1,
        depthWrite: false, fog: false,
      });
      const sp = new THREE.Sprite(m);
      sp.position.set(p.lx, WATER_Y + 1.1, p.lz);
      sp.scale.set(18 + (i % 3) * 5, 4.6, 1);
      this.group.add(sp);
      this.mist.push({ sp, phase: i * 1.1, bx: p.lx, bz: p.lz });
    }
  }

  update(dt, time, px, pz) {
    this.root.position.set(-px, 0, -pz);
    const d = Math.hypot(this.x - px, this.z - pz);
    this.distance = d;
    if (d < this.near) this.visible = true;
    else if (d > this.far) this.visible = false;
    if (this.group.visible !== this.visible) this.group.visible = this.visible;
    if (!this.visible) return;

    this.time += dt;
    const t = this.time;

    // 苇草顺着河风轻轻摆
    for (const c of this.reedClusters) {
      c.pivot.rotation.z = Math.sin(t * 0.82 + c.phase) * 0.045;
      c.pivot.rotation.x = Math.cos(t * 0.63 + c.phase * 1.3) * 0.03;
    }

    // 水星升起、到顶消散（落回水面再重来）
    const wp = this.spray.geometry.attributes.position;
    for (let i = 0; i < this.sprayBase.length; i++) {
      const b = this.sprayBase[i];
      const life = (t * (0.55 + (i % 5) * 0.08) + rnd(i + 91) * 2.4) % 2.4;
      wp.setXYZ(
        i,
        b.x + Math.sin(t * 1.4 + i) * 0.25,
        b.y + life,
        b.z + Math.cos(t * 1.1 + i * 1.3) * 0.25
      );
    }
    wp.needsUpdate = true;

    for (const f of this.foams) {
      f.sp.material.opacity = 0.1 + 0.07 * (0.5 + 0.5 * Math.sin(t * 1.1 + f.phase));
    }
    for (const m of this.mist) {
      m.sp.position.x = m.bx + Math.sin(t * 0.12 + m.phase) * 3.4;
      m.sp.position.z = m.bz + Math.cos(t * 0.1 + m.phase) * 2.2;
      m.sp.material.opacity = 0.08 + 0.03 * (0.5 + 0.5 * Math.sin(t * 0.5 + m.phase));
    }
  }

  stats() {
    return {
      x: this.x,
      z: this.z,
      near: this.near,
      far: this.far,
      distance: this.distance,
      visible: this.visible,
      groupVisible: this.group.visible,
      stones: this.stones,
      reeds: this.reedClusters.length,
      spray: this.sprayBase.length,
      foams: this.foams.length,
      mist: this.mist.length,
    };
  }
}
