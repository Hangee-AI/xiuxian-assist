/* 风回原 3D · 东矶残帆（东南石矶，1100, 700）
 * 手册 P2 的最后一处：一条探进云海的石矶、半截断桅与破帆、
 * 缆绳与碎船板，海风把帆角吹得发抖。只在玩家 400m 内出现。
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { islandHLUT } from './island.js';
import { cloudTexture } from './tex.js';

const X = 1100;
const Z = 700;
const NEAR = 400;
const FAR = 460;

const fract = (x) => x - Math.floor(x);
const rnd = (i) => fract(Math.sin(i * 127.1 + 311.7) * 43758.5453);
const TAU = Math.PI * 2;

/** 破帆：帆布底子、盐渍与几处破洞，透明处直接裁掉。 */
function sailTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 320;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 256, 320);
  g.fillStyle = '#d8d0b8';
  g.beginPath();
  g.moveTo(18, 16);
  g.lineTo(238, 26);
  g.lineTo(236, 232);
  g.lineTo(208, 250);
  g.lineTo(180, 228);
  g.lineTo(150, 262);
  g.lineTo(122, 236);
  g.lineTo(92, 268);
  g.lineTo(60, 242);
  g.lineTo(26, 258);
  g.closePath();
  g.fill();
  g.fillStyle = 'rgba(118,102,74,0.22)';
  for (let i = 0; i < 26; i++) {
    g.beginPath();
    g.ellipse(rnd(i + 1) * 250, 30 + rnd(i + 2) * 210, 8 + rnd(i + 3) * 26, 5 + rnd(i + 4) * 14, rnd(i + 5) * 3, 0, TAU);
    g.fill();
  }
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 6; i++) {
    g.beginPath();
    g.ellipse(46 + rnd(i + 11) * 168, 70 + rnd(i + 12) * 150, 6 + rnd(i + 13) * 18, 5 + rnd(i + 14) * 12, rnd(i + 15) * 3, 0, TAU);
    g.fill();
  }
  // 下缘再咬掉两处大口子
  g.beginPath();
  g.ellipse(70, 250, 34, 26, 0.4, 0, TAU);
  g.fill();
  g.beginPath();
  g.ellipse(196, 236, 28, 22, -0.5, 0, TAU);
  g.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export class EastReefZone {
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

  /** 石矶中轴：从岸上斜伸进云海（局部 x,z）。 */
  reefAxis(t) {
    const dx = 6 + t * 78;
    const dz = t * 36 + Math.sin(t * 2.2) * 2;
    const ax = this.x + dx;
    const az = this.z + dz;
    return { dx, dz, y: islandHLUT(ax, az) - this.gy };
  }

  build() {
    const stone = new THREE.MeshStandardMaterial({
      color: 0x5c645f, roughness: 0.92, metalness: 0.02, flatShading: true,
    });
    const stoneDark = new THREE.MeshStandardMaterial({
      color: 0x474f4c, roughness: 0.95, flatShading: true,
    });
    const wood = new THREE.MeshStandardMaterial({ color: 0x6b5b46, roughness: 0.88 });
    const ropeMat = new THREE.LineBasicMaterial({ color: 0x9a8f78, transparent: true, opacity: 0.8 });

    this.buildReef(stone, stoneDark);
    this.buildWreck(stone, wood, ropeMat);
    this.buildWind();
    this.buildFoam();
  }

  /* ------------------------------ 石矶 ------------------------------ */

  buildReef(stone, stoneDark) {
    const arr = [];
    for (let i = 0; i < 30; i++) {
      const t = i / 29;
      const a = this.reefAxis(t);
      const lat = (rnd(i * 5 + 1) - 0.5) * 9;
      const geo = new THREE.DodecahedronGeometry(1.5 + rnd(i * 7 + 2) * 3.1, 0);
      const o = new THREE.Object3D();
      o.position.set(a.dx + lat * 0.6, a.y + 0.2 + rnd(i * 11 + 3) * 0.8, a.dz + lat);
      o.rotation.set(rnd(i * 13 + 4) * 2, rnd(i * 17 + 5) * TAU, rnd(i * 19 + 6) * 2);
      o.scale.set(1, 0.55 + rnd(i * 23 + 7) * 0.3, 1.15);
      o.updateMatrix();
      geo.applyMatrix4(o.matrix);
      arr.push(geo);
      if (i % 4 === 0) {
        const g2 = new THREE.DodecahedronGeometry(1.2 + rnd(i * 29 + 8) * 2.2, 0);
        const o2 = new THREE.Object3D();
        o2.position.set(a.dx - lat * 0.4, a.y - 0.6, a.dz + lat * 1.2);
        o2.rotation.set(rnd(i * 31 + 9), rnd(i * 37 + 10) * TAU, rnd(i * 41 + 11));
        o2.scale.set(1.2, 0.6, 1);
        o2.updateMatrix();
        g2.applyMatrix4(o2.matrix);
        arr.push(g2);
      }
    }
    // 桅座：一块压住桅杆的大石台
    const base = this.reefAxis(0.46);
    const dais = new THREE.CylinderGeometry(5.2, 6.4, 2.6, 9).toNonIndexed();
    dais.translate(base.dx + 1, base.y - 0.7, base.dz + 1);
    arr.push(dais);
    const mesh = new THREE.Mesh(mergeGeometries(arr, false), stone);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    this.group.add(mesh);
    this.rockCount = arr.length;

    // 几块被浪打湿的暗礁，压在矶头
    const wet = [];
    for (let i = 0; i < 5; i++) {
      const t = 0.78 + i * 0.05;
      const a = this.reefAxis(t);
      const g = new THREE.DodecahedronGeometry(2.6 + rnd(i + 61) * 2, 0);
      const o = new THREE.Object3D();
      o.position.set(a.dx + (rnd(i + 62) - 0.5) * 8, a.y + 0.3, a.dz + (rnd(i + 63) - 0.5) * 7);
      o.rotation.set(rnd(i + 64) * 2, rnd(i + 65) * TAU, rnd(i + 66) * 2);
      o.scale.set(1.15, 0.5, 1);
      o.updateMatrix();
      g.applyMatrix4(o.matrix);
      wet.push(g);
    }
    this.group.add(new THREE.Mesh(mergeGeometries(wet, false), stoneDark));
  }

  /* ------------------------------ 断桅与破帆 ------------------------------ */

  buildWreck(stone, wood, ropeMat) {
    const base = this.reefAxis(0.46);
    const mastBase = new THREE.Vector3(base.dx + 1, base.y + 0.4, base.dz + 1);

    // 断桅：主杆从桅座斜向云海，顶口是断的
    this.mast = new THREE.Group();
    this.mast.position.copy(mastBase);
    this.mast.rotation.z = -0.17;
    this.mast.rotation.x = 0.05;
    this.group.add(this.mast);

    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.42, 15.5, 8), wood);
    trunk.position.y = 7.75;
    trunk.castShadow = true;
    this.mast.add(trunk);
    // 断口：斜切的木茬
    for (let i = 0; i < 4; i++) {
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.1 + rnd(i + 71) * 0.12, 1.2 + rnd(i + 72) * 1.1, 5), wood);
      sp.position.set((rnd(i + 73) - 0.5) * 0.4, 15.3 + rnd(i + 74) * 0.6, (rnd(i + 75) - 0.5) * 0.4);
      sp.rotation.set((rnd(i + 76) - 0.5) * 1.2, 0, (rnd(i + 77) - 0.5) * 1.2);
      this.mast.add(sp);
    }
    // 横桁：一截歪掉的木梁
    const yard = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 9.5, 6), wood);
    yard.rotation.z = Math.PI / 2;
    yard.rotation.y = 0.18;
    yard.position.set(0.4, 12.3, 0);
    this.mast.add(yard);

    // 破帆：挂在横桁下，朝西（岸侧）展开
    const sail = new THREE.Mesh(
      new THREE.PlaneGeometry(10.4, 11.2, 4, 5),
      new THREE.MeshStandardMaterial({
        map: sailTexture(), transparent: true, alphaTest: 0.35, side: THREE.DoubleSide,
        roughness: 0.95, metalness: 0.0, color: 0xe8dfc8,
      })
    );
    sail.position.set(0.6, 6.4, 5.4);
    sail.rotation.y = Math.PI / 2 - 0.35;
    sail.rotation.z = 0.04;
    this.mast.add(sail);
    this.sail = sail;

    // 一缕垂下的帆角
    const rag = sail.clone();
    rag.material = sail.material;
    rag.scale.set(0.4, 0.5, 1);
    rag.position.set(0.9, 2.3, 5.4);
    rag.rotation.y = Math.PI / 2.2;
    rag.rotation.x = 0.3;
    this.mast.add(rag);

    // 缆绳：从桅顶垂到矶石，带一点弧
    const top = mastBase.clone().add(new THREE.Vector3(2.3, 14.9, 0.2));
    const anchors = [
      mastBase.clone().add(new THREE.Vector3(-7, -3.4, 5)),
      mastBase.clone().add(new THREE.Vector3(5, -3.8, -6)),
    ];
    for (let k = 0; k < anchors.length; k++) {
      const pts = [];
      for (let i = 0; i <= 10; i++) {
        const t = i / 10;
        const p = top.clone().lerp(anchors[k], t);
        p.y -= Math.sin(t * Math.PI) * 2.4;
        pts.push(p);
      }
      const line = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(pts),
        ropeMat
      );
      line.frustumCulled = false;
      this.group.add(line);
    }

    // 碎船板：半埋在矶石缝里
    const planks = [
      [12, -2.4, 7, 4.6, 0.9, 0.6], [18, -2.8, 2, 3.4, 1.1, 0.4],
      [24, -3.2, 12, 5.2, 0.7, 0.5], [8, -1.6, 12, 2.8, 0.5, 0.7],
    ];
    for (const [px, py, pz, w, r, h] of planks) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.28, h + 0.6), wood);
      b.position.set(px, py, pz);
      b.rotation.set(r, r * 1.3, 0.1);
      this.group.add(b);
    }

    // 一只倒扣的旧船灯
    const lamp = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.36, 0.62, 6),
      new THREE.MeshStandardMaterial({
        color: 0xffd9a0, emissive: 0xffa860, emissiveIntensity: 0.6, roughness: 0.6,
      })
    );
    lamp.position.set(base.dx - 2, base.y + 1.5, base.dz + 4);
    lamp.rotation.z = 1.2;
    this.group.add(lamp);
  }

  /* ------------------------------ 海风 ------------------------------ */

  buildWind() {
    const n = 42;
    const pos = new Float32Array(n * 3);
    this.windBase = [];
    for (let i = 0; i < n; i++) {
      const p = new THREE.Vector3(
        -6 + rnd(i + 91) * 78,
        -9 + rnd(i + 92) * 17,
        -18 + rnd(i + 93) * 52
      );
      this.windBase.push(p);
      pos[i * 3] = p.x;
      pos[i * 3 + 1] = p.y;
      pos[i * 3 + 2] = p.z;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.wind = new THREE.Points(g, new THREE.PointsMaterial({
      color: 0xeaf4f4, size: 0.2, transparent: true, opacity: 0.34,
      blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true,
    }));
    this.wind.frustumCulled = false;
    this.group.add(this.wind);
  }

  /* ------------------------------ 矶头浪沫 ------------------------------ */

  buildFoam() {
    const tex = cloudTexture();
    this.foams = [];
    for (let i = 0; i < 4; i++) {
      const m = new THREE.SpriteMaterial({
        map: tex, color: 0xf4ffff, transparent: true, opacity: 0.16,
        depthWrite: false, fog: false,
      });
      const sp = new THREE.Sprite(m);
      sp.position.set(58 + i * 7, -13.6 + (i % 2) * 0.6, 26 + i * 5);
      sp.scale.set(13, 4.5, 1);
      this.group.add(sp);
      this.foams.push({ sp, phase: i * 1.7 });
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

    // 帆吃风：整片帆在横桁下轻轻抖
    this.sail.rotation.x = Math.sin(t * 0.9) * 0.045;
    this.sail.rotation.y = Math.PI / 2 + Math.sin(t * 0.63) * 0.03;
    this.mast.rotation.z = -0.17 + Math.sin(t * 0.5) * 0.006;

    // 海风：沿岸横向吹过，越远越快
    const wp = this.wind.geometry.attributes.position;
    const span = 88;
    for (let i = 0; i < this.windBase.length; i++) {
      const b = this.windBase[i];
      const drift = (t * (4.5 + (i % 5)) + b.x * 0.6) % span;
      wp.setXYZ(
        i,
        -6 + drift,
        b.y + Math.sin(t * 0.7 + i) * 0.5,
        b.z + Math.cos(t * 0.55 + i * 1.3) * 0.8
      );
    }
    wp.needsUpdate = true;

    for (const f of this.foams) {
      f.sp.material.opacity = 0.1 + 0.1 * (0.5 + 0.5 * Math.sin(t * 0.8 + f.phase));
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
      rocks: this.rockCount,
      foams: this.foams.length,
      wind: this.windBase.length,
    };
  }
}
