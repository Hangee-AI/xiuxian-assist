/* 风回原 3D · 主峰峰腰（55, -545）
 * 手册 §5 line 195 点名「主峰」。崖顶云上钓台已在 P1 完成，
 * 这里补峰腰：风化岩柱、贴坡攀山径、岩隙漏下的云隙光。
 * 只在玩家 380m 内出现。
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { islandHLUT } from './island.js';
import { cloudTexture } from './tex.js';

const X = 55;
const Z = -545;
const NEAR = 380;
const FAR = 440;

const fract = (x) => x - Math.floor(x);
const rnd = (i) => fract(Math.sin(i * 127.1 + 311.7) * 43758.5453);
const TAU = Math.PI * 2;

/** 云隙光：上亮下淡、两侧收边的竖向光柱。 */
function shaftTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 256;
  const g = c.getContext('2d');
  const v = g.createLinearGradient(0, 0, 0, 256);
  v.addColorStop(0, 'rgba(255,246,224,0)');
  v.addColorStop(0.18, 'rgba(255,246,224,0.85)');
  v.addColorStop(0.72, 'rgba(255,244,218,0.34)');
  v.addColorStop(1, 'rgba(255,244,218,0)');
  g.fillStyle = v;
  g.fillRect(0, 0, 64, 256);
  g.globalCompositeOperation = 'destination-in';
  const h = g.createLinearGradient(0, 0, 64, 0);
  h.addColorStop(0, 'rgba(0,0,0,0)');
  h.addColorStop(0.34, 'rgba(0,0,0,1)');
  h.addColorStop(0.66, 'rgba(0,0,0,1)');
  h.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = h;
  g.fillRect(0, 0, 64, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export class PeakZone {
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

  /** 世界 (x,z) 处相对本区基准的地面高度。 */
  groundRel(wx, wz) {
    return islandHLUT(wx, wz) - this.gy;
  }

  build() {
    const stone = new THREE.MeshStandardMaterial({
      color: 0x666c67, roughness: 0.94, metalness: 0.02, flatShading: true,
    });
    const stoneDark = new THREE.MeshStandardMaterial({
      color: 0x4f5550, roughness: 0.97, flatShading: true,
    });
    const stepMat = new THREE.MeshStandardMaterial({ color: 0x7b8077, roughness: 0.92 });

    this.buildPillars(stone, stoneDark);
    this.buildPath(stepMat);
    this.buildLight();
  }

  /* ------------------------------ 岩柱 ------------------------------ */

  buildPillars(stone, stoneDark) {
    const arr = [];
    const dark = [];
    for (let i = 0; i < 7; i++) {
      const lx = -19 + i * 6.4 + (rnd(i + 3) - 0.5) * 4;
      const lz = 9 - i * 3.1 + (rnd(i + 5) - 0.5) * 3.5;
      const base = this.groundRel(this.x + lx, this.z + lz) - 0.4;
      const h = 9 + rnd(i + 7) * 7;
      const rb = 1.7 + rnd(i + 11) * 1.1;
      const g = new THREE.CylinderGeometry(rb * (0.4 + rnd(i + 13) * 0.22), rb, h, 6, 1).toNonIndexed();
      g.translate(0, h / 2, 0);
      const o = new THREE.Object3D();
      o.position.set(lx, base, lz);
      o.rotation.set((rnd(i + 17) - 0.5) * 0.18, rnd(i + 19) * TAU, (rnd(i + 21) - 0.5) * 0.24);
      o.updateMatrix();
      g.applyMatrix4(o.matrix);
      arr.push(g);

      // 柱脚崩落的碎石
      const dg = new THREE.DodecahedronGeometry(1.3 + rnd(i + 23) * 1.1, 0);
      const od = new THREE.Object3D();
      od.position.set(lx + (rnd(i + 27) - 0.5) * 4, base + 0.2, lz + (rnd(i + 29) - 0.5) * 4);
      od.rotation.set(rnd(i + 31) * 0.5, rnd(i + 33) * TAU, rnd(i + 35) * 0.5);
      od.scale.set(1.3, 0.6, 1);
      od.updateMatrix();
      dg.applyMatrix4(od.matrix);
      dark.push(dg);
    }
    // 两根断柱，只剩半截
    for (let i = 0; i < 2; i++) {
      const lx = -24 + i * 40;
      const lz = 16 + i * 6;
      const base = this.groundRel(this.x + lx, this.z + lz) - 0.3;
      const h = 3.4 + rnd(i + 41) * 2.6;
      const g = new THREE.CylinderGeometry(1.3 + rnd(i + 43) * 0.5, 1.9 + rnd(i + 45) * 0.6, h, 6).toNonIndexed();
      g.translate(0, h / 2, 0);
      g.translate(lx, base, lz);
      arr.push(g);
    }
    const mesh = new THREE.Mesh(mergeGeometries(arr, false), stone);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    this.group.add(mesh);
    const rubble = new THREE.Mesh(mergeGeometries(dark, false), stoneDark);
    rubble.castShadow = true;
    rubble.receiveShadow = true;
    this.group.add(rubble);
    this.pillars = arr.length;
    this.rubble = dark.length;
  }

  /* ------------------------------ 攀山径 ------------------------------ */

  buildPath(mat) {
    const ax = -48;
    const az = 46;
    const cx = -20;
    const cz = 54;
    const bx = -4;
    const bz = -4;
    const steps = [];
    const n = 15;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const it = 1 - t;
      const lx = it * it * ax + 2 * it * t * cx + t * t * bx;
      const lz = it * it * az + 2 * it * t * cz + t * t * bz;
      // 切线，石阶横着踩
      const dx = 2 * it * (cx - ax) + 2 * t * (bx - cx);
      const dz = 2 * it * (cz - az) + 2 * t * (bz - cz);
      const yaw = Math.atan2(dx, dz) + Math.PI / 2;
      const y = this.groundRel(this.x + lx, this.z + lz) + 0.16;
      const g = new THREE.BoxGeometry(3.4 + rnd(i + 51) * 0.5, 0.5, 2.0 + rnd(i + 53) * 0.4).toNonIndexed();
      const o = new THREE.Object3D();
      o.position.set(lx, y, lz);
      o.rotation.set((rnd(i + 57) - 0.5) * 0.14, yaw + (rnd(i + 59) - 0.5) * 0.16, (rnd(i + 61) - 0.5) * 0.1);
      o.updateMatrix();
      g.applyMatrix4(o.matrix);
      steps.push(g);
    }
    const mesh = new THREE.Mesh(mergeGeometries(steps, false), mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    this.group.add(mesh);
    this.steps = n;
  }

  /* ------------------------------ 云隙光 ------------------------------ */

  buildLight() {
    const tex = shaftTexture();
    this.shafts = [];
    const cfg = [
      [-2, 2, 15, 0.2, 0.1],
      [8, -3, 11, -0.5, 0.08],
      [-12, 6, 9, 0.9, 0.07],
    ];
    for (let i = 0; i < cfg.length; i++) {
      const [lx, lz, w, ry, op] = cfg[i];
      const m = new THREE.MeshBasicMaterial({
        map: tex, color: 0xfff2d6, transparent: true, opacity: op,
        blending: THREE.AdditiveBlending, depthWrite: false,
        side: THREE.DoubleSide, fog: false,
      });
      const plane = new THREE.Mesh(new THREE.PlaneGeometry(w, 96), m);
      const base = this.groundRel(this.x + lx, this.z + lz);
      plane.position.set(lx, base + 46, lz);
      plane.rotation.set(0, ry, 0.1 - i * 0.06);
      this.group.add(plane);
      this.shafts.push({ mesh: plane, base: op, phase: i * 2.1 });
    }

    // 光柱里的浮尘
    const n = 46;
    const pos = new Float32Array(n * 3);
    this.dustBase = [];
    for (let i = 0; i < n; i++) {
      const b = new THREE.Vector3(
        -16 + rnd(i + 71) * 30,
        2 + rnd(i + 73) * 34,
        -8 + rnd(i + 79) * 22
      );
      this.dustBase.push(b);
      pos[i * 3] = b.x;
      pos[i * 3 + 1] = b.y;
      pos[i * 3 + 2] = b.z;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.dust = new THREE.Points(g, new THREE.PointsMaterial({
      color: 0xffeccb, size: 0.26, transparent: true, opacity: 0.32,
      blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true,
    }));
    this.dust.frustumCulled = false;
    this.group.add(this.dust);

    // 峰腰低雾
    const cloud = cloudTexture();
    this.mist = [];
    for (let i = 0; i < 3; i++) {
      const m = new THREE.SpriteMaterial({
        map: cloud, color: 0xeef3ec, transparent: true, opacity: 0.11,
        depthWrite: false, fog: false,
      });
      const sp = new THREE.Sprite(m);
      sp.position.set(-24 + i * 22, 3.5 + (i % 2) * 2, 20 - i * 8);
      sp.scale.set(18 + i * 4, 5.2, 1);
      this.group.add(sp);
      this.mist.push({ sp, phase: i * 1.6 });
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

    // 云隙光缓慢明灭
    for (const s of this.shafts) {
      s.mesh.material.opacity = s.base + 0.025 * Math.sin(t * 0.42 + s.phase);
    }

    // 浮尘沿光柱上升
    const wp = this.dust.geometry.attributes.position;
    for (let i = 0; i < this.dustBase.length; i++) {
      const b = this.dustBase[i];
      const rise = (t * (0.35 + (i % 4) * 0.05) + rnd(i + 91) * 30) % 34;
      wp.setXYZ(
        i,
        b.x + Math.sin(t * 0.4 + i) * 0.6,
        b.y + rise,
        b.z + Math.cos(t * 0.33 + i * 1.7) * 0.6
      );
    }
    wp.needsUpdate = true;

    for (const m of this.mist) {
      m.sp.material.opacity = 0.09 + 0.03 * (0.5 + 0.5 * Math.sin(t * 0.4 + m.phase));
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
      pillars: this.pillars,
      rubble: this.rubble,
      steps: this.steps,
      shafts: this.shafts.length,
      dust: this.dustBase.length,
      mist: this.mist.length,
    };
  }
}
