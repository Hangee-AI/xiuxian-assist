/* 风回原 3D · 石隐故居 (-450, -550)
 * 主峰西边山坳里的半塌石屋：墙只剩半人高，门框还立着。
 * 只在玩家 380m 内显示；世界坐标跟随 -px,-pz。
 */
import * as THREE from 'three';
import { islandHLUT } from './island.js';
import { cloudTexture, radialTexture, glowTexture } from './tex.js';
import { buildPine } from './trees.js';

const X = -450;
const Z = -550;
const ROT = -0.86;
const rnd = (n) => {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
};

export class HermitZone {
  constructor(scene) {
    this.root = new THREE.Group();
    scene.add(this.root);
    this.group = new THREE.Group();
    this.group.position.set(X, islandHLUT(X, Z) + 1.2, Z);
    this.group.rotation.y = ROT;
    this.root.add(this.group);
    this.time = 0;
    this._buildGround();
    this._buildRuin();
    this._buildWood();
    this._buildTrees();
    this._buildAtmosphere();
  }

  _stoneShade(i) {
    const v = 0.34 + (i % 5) * 0.035;
    return new THREE.MeshStandardMaterial({
      color: new THREE.Color().setHSL(0.11, 0.08, v),
      roughness: 0.98,
      flatShading: true,
    });
  }

  _block(x, y, z, w, h, d, i, ry = 0) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), this._stoneShade(i));
    m.position.set(x, y, z);
    m.rotation.y = ry;
    m.castShadow = true;
    m.receiveShadow = true;
    this.group.add(m);
    return m;
  }

  _buildGround() {
    const disc = new THREE.Mesh(
      new THREE.CircleGeometry(30, 48),
      new THREE.MeshBasicMaterial({
        map: radialTexture(),
        color: 0x2a3526,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
      })
    );
    disc.rotation.x = -Math.PI / 2;
    disc.position.y = 0.05;
    this.group.add(disc);

    const rubbleGeo = new THREE.DodecahedronGeometry(0.55, 0);
    for (let i = 0; i < 48; i++) {
      const a = i * 2.399;
      const r = 9 + rnd(i + 31) * 18;
      const m = new THREE.Mesh(rubbleGeo, this._stoneShade(i + 2));
      m.position.set(Math.cos(a) * r, 0.18, Math.sin(a) * r);
      m.rotation.set(rnd(i + 5), a, rnd(i + 9));
      const s = 0.4 + rnd(i + 17) * 0.8;
      m.scale.set(s * 1.4, s * 0.45, s);
      this.group.add(m);
    }
  }

  _buildRuin() {
    // 后墙：三段，中间留塌口
    this._block(-5, 0.7, -5.5, 5.2, 1.4, 1.0, 0);
    this._block(0.6, 0.65, -5.5, 4.4, 1.3, 1.0, 2);
    this._block(5.6, 0.55, -5.5, 3.2, 1.1, 1.0, 4);
    // 左右墙：半人高，缺口错开
    this._block(-7, 0.6, -2.6, 1.0, 1.2, 5.4, 1);
    this._block(-7, 0.5, 2.8, 1.0, 1.0, 3.6, 3);
    this._block(7, 0.55, -2.8, 1.0, 1.1, 4.6, 5);
    this._block(7, 0.45, 2.6, 1.0, 0.9, 3.2, 7);
    // 前墙只剩墙根
    this._block(-5.2, 0.35, 5.2, 4.0, 0.7, 0.9, 8);
    this._block(5.2, 0.3, 5.2, 4.0, 0.6, 0.9, 9);

    // 门框还立着
    this._block(-2.3, 1.6, 5.2, 1.0, 3.2, 1.1, 10);
    this._block(2.3, 1.6, 5.2, 1.0, 3.2, 1.1, 11);
    const lintel = this._block(0, 3.35, 5.2, 5.8, 0.75, 1.2, 12);
    lintel.rotation.z = 0.03;

    // 门槛与屋内石台
    this._block(0, 0.18, 6.1, 5.6, 0.36, 1.4, 13);
    this._block(-3.4, 0.32, -1.5, 3.0, 0.64, 4.6, 14);

    // 六级石阶，从屋外抬到门口
    for (let i = 0; i < 6; i++) {
      this._block(0, 0.12 + i * 0.1, 13.2 - i * 1.15, 5.8, 0.3, 1.2, 15 + i);
    }

    // 冷掉的火塘
    const hearth = new THREE.Mesh(
      new THREE.CylinderGeometry(2.1, 2.3, 0.22, 12),
      new THREE.MeshStandardMaterial({ color: 0x2b2b27, roughness: 1, flatShading: true })
    );
    hearth.position.set(2.6, 0.11, -1.5);
    this.group.add(hearth);
    const ash = new THREE.Mesh(
      new THREE.CircleGeometry(1.5, 24),
      new THREE.MeshBasicMaterial({ color: 0x1d201e, transparent: true, opacity: 0.8 })
    );
    ash.rotation.x = -Math.PI / 2;
    ash.position.set(2.6, 0.24, -1.5);
    this.group.add(ash);
  }

  _buildWood() {
    const wood = new THREE.MeshStandardMaterial({
      color: 0x453828, roughness: 1, flatShading: true,
    });
    const beamGeo = new THREE.CylinderGeometry(0.18, 0.24, 8, 6);
    const beams = [
      [-3, 0.3, -0.5, 0.2, 1.2],
      [2.5, 0.25, 1.8, -0.4, 0.5],
      [0, 0.2, -3.2, 0.1, 1.55],
    ];
    for (const [x, y, z, rx, ry] of beams) {
      const b = new THREE.Mesh(beamGeo, wood);
      b.position.set(x, y, z);
      b.rotation.set(Math.PI / 2 + rx, ry, 0.1);
      b.castShadow = true;
      this.group.add(b);
    }

    const table = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.25, 1.4), wood);
    table.position.set(-3.4, 0.95, -1.5);
    table.castShadow = true;
    this.group.add(table);
    const vase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.3, 0.6, 8),
      new THREE.MeshStandardMaterial({ color: 0x6b6a5a, roughness: 0.7 })
    );
    vase.position.set(-3.4, 1.38, -1.5);
    this.group.add(vase);
  }

  _pine(height, seed) {
    return buildPine({ seed: seed + 911, height, spread: 0.92, girth: 0.9 });
  }

  _deadTree(seed) {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({
      color: 0x3d372c, roughness: 1, flatShading: true,
    });
    const h = 4 + (seed % 3) * 1.1;
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.3, h, 6), mat);
    trunk.position.y = h / 2;
    trunk.castShadow = true;
    g.add(trunk);
    for (let i = 0; i < 5; i++) {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.12, h * 0.55, 5), mat);
      b.position.y = h * (0.55 + (i % 3) * 0.1);
      b.rotation.z = (i % 2 ? 1 : -1) * (0.55 + i * 0.08);
      b.rotation.y = i * 1.3;
      g.add(b);
    }
    return g;
  }

  _buildTrees() {
    for (let i = 0; i < 10; i++) {
      const a = i * 2.399;
      const r = 22 + (i % 5) * 7;
      const dx = Math.cos(a) * r;
      const dz = Math.sin(a) * r;
      if (dz > 8 && Math.abs(dx) < 10) continue; // 给石阶留视线
      const p = this._pine(7.5 + (i % 4) * 1.4, i);
      p.position.set(dx, 0, dz);
      gRotate(p, a);
      this.group.add(p);
    }
    for (let i = 0; i < 4; i++) {
      const a = i * 1.57 + 0.6;
      const r = 15 + (i % 2) * 8;
      const d = this._deadTree(i);
      d.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
      this.group.add(d);
    }
  }

  _buildAtmosphere() {
    const tex = cloudTexture();
    this.mist = [];
    for (let i = 0; i < 7; i++) {
      const a = i * 2.399;
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: tex,
          color: 0xdfe9df,
          transparent: true,
          opacity: 0.12,
          depthWrite: false,
          fog: false,
        })
      );
      sp.scale.set(30 + (i % 3) * 7, 9 + (i % 2) * 3, 1);
      sp.position.set(Math.cos(a) * 23, 1.6, Math.sin(a) * 19);
      this.group.add(sp);
      this.mist.push(sp);
    }
    this.rays = [];
    const glow = glowTexture();
    for (let i = 0; i < 3; i++) {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: glow,
          color: 0xffe9c4,
          transparent: true,
          opacity: 0.06,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          fog: false,
        })
      );
      sp.scale.set(8 + i * 2, 38 + i * 7, 1);
      sp.position.set((i - 1) * 7, 10, -2 + i * 3);
      this.group.add(sp);
      this.rays.push(sp);
    }

    const N = 90;
    this.dustPos = new Float32Array(N * 3);
    this.dustSeed = [];
    for (let i = 0; i < N; i++) {
      const a = i * 2.399;
      const r = 4 + rnd(i + 41) * 24;
      this.dustPos[i * 3] = Math.cos(a) * r;
      this.dustPos[i * 3 + 1] = 1 + rnd(i + 51) * 12;
      this.dustPos[i * 3 + 2] = Math.sin(a) * r;
      this.dustSeed.push(0.08 + (i % 6) * 0.035);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.dustPos, 3));
    this.dust = new THREE.Points(
      geo,
      new THREE.PointsMaterial({
        map: glow,
        color: 0xe8d9b7,
        size: 0.26,
        transparent: true,
        opacity: 0.4,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true,
        fog: false,
      })
    );
    this.dust.frustumCulled = false;
    this.group.add(this.dust);
  }

  update(dt, px, pz) {
    this.time += dt;
    this.root.position.set(-px, 0, -pz);
    this.root.visible = Math.hypot(px - X, pz - Z) < 380;
    if (!this.root.visible) return;
    for (let i = 0; i < this.mist.length; i++) {
      this.mist[i].material.opacity = 0.09 + Math.sin(this.time * 0.45 + i * 1.4) * 0.03;
    }
    for (let i = 0; i < this.rays.length; i++) {
      this.rays[i].material.opacity = 0.05 + Math.sin(this.time * 0.6 + i) * 0.02;
    }
    const p = this.dustPos;
    for (let i = 0; i < this.dustSeed.length; i++) {
      const o = i * 3;
      p[o + 1] += this.dustSeed[i] * dt;
      p[o] += Math.sin(this.time * 0.5 + i) * dt * 0.08;
      if (p[o + 1] > 13) p[o + 1] = 1;
    }
    this.dust.geometry.attributes.position.needsUpdate = true;
  }
}

function gRotate(obj, a) {
  obj.rotation.y = a;
}
