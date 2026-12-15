/* 风回原 3D · 松下棋局 (950, -100)
 * 剑冢山东坡的一块松林空地：石台残局、散子、老松、低雾与松针。
 * 世界物体渲染空间跟随 -px,-pz；只在玩家 380m 内显示。
 */
import * as THREE from 'three';
import { islandHLUT } from './island.js';
import { cloudTexture, radialTexture, glowTexture } from './tex.js';
import { buildPine } from './trees.js';

const X = 950;
const Z = -100;
const rnd = (n) => {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
};

export class ChessGrove {
  constructor(scene) {
    this.root = new THREE.Group();
    scene.add(this.root);
    this.group = new THREE.Group();
    this.group.position.set(X, islandHLUT(X, Z), Z);
    this.root.add(this.group);
    this.time = 0;
    this._buildClearing();
    this._buildTable();
    this._buildPines();
    this._buildAtmosphere();
  }

  _buildClearing() {
    const disc = new THREE.Mesh(
      new THREE.CircleGeometry(40, 48),
      new THREE.MeshBasicMaterial({
        map: radialTexture(),
        color: 0x253b27,
        transparent: true,
        opacity: 0.46,
        depthWrite: false,
      })
    );
    disc.rotation.x = -Math.PI / 2;
    disc.position.y = 0.06;
    this.group.add(disc);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(16, 16.8, 48),
      new THREE.MeshBasicMaterial({
        color: 0x8d8a6a,
        transparent: true,
        opacity: 0.24,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.09;
    this.group.add(ring);
  }

  _buildTable() {
    const stone = new THREE.MeshStandardMaterial({
      color: 0x8a8f7f, roughness: 0.95, flatShading: true,
    });
    const dark = new THREE.MeshStandardMaterial({
      color: 0x3f4947, roughness: 0.92, flatShading: true,
    });
    const white = new THREE.MeshStandardMaterial({
      color: 0xe9e4d2, roughness: 0.45, metalness: 0.04,
    });
    const black = new THREE.MeshStandardMaterial({
      color: 0x181d1c, roughness: 0.42, metalness: 0.06,
    });

    const platform = new THREE.Mesh(new THREE.CylinderGeometry(12, 12.8, 0.7, 12), dark);
    platform.position.y = 0.35;
    platform.receiveShadow = true;
    this.group.add(platform);

    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.9, 1.3, 8), stone);
    pedestal.position.y = 1.35;
    pedestal.castShadow = true;
    this.group.add(pedestal);

    const top = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.34, 9.0), dark);
    top.position.y = 2.18;
    top.castShadow = true;
    top.receiveShadow = true;
    this.group.add(top);
    this.table = top;

    const grid = new THREE.GridHelper(8.8, 18, 0xe2d9b4, 0x929982);
    grid.position.y = 2.37;
    grid.material.transparent = true;
    grid.material.opacity = 0.72;
    this.group.add(grid);

    // 一盘没下完的残局：黑白子偏中心，边上留几颗散子
    const geom = new THREE.SphereGeometry(0.24, 10, 8);
    const put = (i, x, z, mat) => {
      const s = new THREE.Mesh(geom, mat);
      s.position.set(x, 2.54, z);
      s.scale.y = 0.5;
      s.castShadow = true;
      this.group.add(s);
    };
    for (let i = 0; i < 42; i++) {
      const gx = (Math.floor(rnd(i + 11) * 17) - 8) * 0.48;
      const gz = (Math.floor(rnd(i + 71) * 17) - 8) * 0.48;
      const mat = (i % 3 === 0 || rnd(i + 131) > 0.52) ? black : white;
      put(i, gx, gz, mat);
    }
    for (let i = 0; i < 5; i++) {
      const a = i * 1.73;
      const s = new THREE.Mesh(geom, i % 2 ? white : black);
      s.position.set(Math.cos(a) * (8.4 + i * 0.8), 0.24, Math.sin(a) * (8.4 + i * 0.8));
      s.scale.y = 0.5;
      this.group.add(s);
    }

    for (let i = 0; i < 3; i++) {
      const a = i * 2.09 + 0.6;
      const stool = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.3, 0.95, 8), stone);
      stool.position.set(Math.cos(a) * 8.8, 0.48, Math.sin(a) * 8.8);
      stool.rotation.y = a;
      stool.castShadow = true;
      this.group.add(stool);
    }

    // 半截残碑，斜插在石台边
    const tablet = new THREE.Mesh(new THREE.BoxGeometry(2.0, 5.4, 0.7), dark);
    tablet.position.set(-12, 2.0, -10);
    tablet.rotation.set(0.12, 0.5, -0.16);
    tablet.castShadow = true;
    this.group.add(tablet);
  }

  _pine(height, seed) {
    return buildPine({ seed: seed + 501, height, spread: 0.92, girth: 0.92 });
  }

  _buildPines() {
    for (let i = 0; i < 16; i++) {
      const a = i * 2.399;
      const r = 24 + (i % 5) * 6.5;
      const dx = Math.cos(a) * r;
      const dz = Math.sin(a) * r * 0.82;
      if (Math.abs(dx) < 11 && Math.abs(dz) < 11) continue;
      if (dx > 8 && dz > 8 && r < 58) continue; // 给出生点方向留一条看见棋台的视线
      const h = 8 + (i % 4) * 1.4;
      const p = this._pine(h, i);
      p.position.set(dx, 0, dz);
      p.rotation.y = a;
      this.group.add(p);
    }
  }

  _buildAtmosphere() {
    const tex = cloudTexture();
    this.mist = [];
    for (let i = 0; i < 8; i++) {
      const a = i * 2.399;
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: tex,
          color: 0xe5f0e6,
          transparent: true,
          opacity: 0.13,
          depthWrite: false,
          fog: false,
        })
      );
      sp.scale.set(34 + (i % 3) * 8, 10 + (i % 2) * 4, 1);
      sp.position.set(Math.cos(a) * 27, 2.2, Math.sin(a) * 22);
      this.group.add(sp);
      this.mist.push(sp);
    }

    this.rays = [];
    const glow = glowTexture();
    for (let i = 0; i < 3; i++) {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: glow,
          color: 0xffeccb,
          transparent: true,
          opacity: 0.07,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          fog: false,
        })
      );
      sp.scale.set(9 + i * 2, 44 + i * 8, 1);
      sp.position.set((i - 1) * 9, 12, (i % 2 ? 6 : -7));
      this.group.add(sp);
      this.rays.push(sp);
    }

    const N = 110;
    this.needlePos = new Float32Array(N * 3);
    this.needleSeed = [];
    for (let i = 0; i < N; i++) {
      const a = i * 2.399;
      const r = 5 + rnd(i + 19) * 34;
      this.needlePos[i * 3] = Math.cos(a) * r;
      this.needlePos[i * 3 + 1] = 3 + rnd(i + 29) * 18;
      this.needlePos[i * 3 + 2] = Math.sin(a) * r * 0.8;
      this.needleSeed.push(0.25 + (i % 7) * 0.08);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.needlePos, 3));
    this.needles = new THREE.Points(
      geo,
      new THREE.PointsMaterial({
        map: glow,
        color: 0xc9a86a,
        size: 0.22,
        transparent: true,
        opacity: 0.48,
        depthWrite: false,
        sizeAttenuation: true,
        fog: false,
      })
    );
    this.needles.frustumCulled = false;
    this.group.add(this.needles);
  }

  update(dt, px, pz) {
    this.time += dt;
    this.root.position.set(-px, 0, -pz);
    this.root.visible = Math.hypot(px - X, pz - Z) < 380;
    if (!this.root.visible) return;
    for (let i = 0; i < this.mist.length; i++) {
      this.mist[i].material.opacity = 0.10 + Math.sin(this.time * 0.5 + i * 1.3) * 0.035;
    }
    for (let i = 0; i < this.rays.length; i++) {
      this.rays[i].material.opacity = 0.055 + Math.sin(this.time * 0.6 + i) * 0.022;
    }
    const p = this.needlePos;
    for (let i = 0; i < this.needleSeed.length; i++) {
      const o = i * 3;
      p[o + 1] -= this.needleSeed[i] * dt;
      p[o] += Math.sin(this.time * 0.7 + i) * dt * 0.12;
      if (p[o + 1] < 0.4) p[o + 1] = 18;
    }
    this.needles.geometry.attributes.position.needsUpdate = true;
  }
}
