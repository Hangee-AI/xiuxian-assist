/* 风回原 3D · 南屿石滩（岛南海缘，200,1300）
 * 手册 P2：圆石滩、来回的潮线、贝壳反光与海风粒子。
 * 只在玩家 420m 内出现（470m 收起），跟随 land.root 平移。
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { islandHLUT } from './island.js';
import { glowTexture } from './tex.js';

const X = 200;
const Z = 1300;
const NEAR = 420;
const FAR = 470;

const fract = (x) => x - Math.floor(x);
const rnd = (i) => fract(Math.sin(i * 127.1 + 311.7) * 43758.5453);
const TAU = Math.PI * 2;

/** 卵石滩的贴图：一片大小不一的灰石子。 */
function pebbleTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#b6b8af';
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 620; i++) {
    const x = rnd(i + 1) * 256;
    const y = rnd(i + 2) * 256;
    const r = 2.5 + rnd(i + 3) * 7;
    const v = 148 + Math.floor(rnd(i + 4) * 82);
    g.fillStyle = `rgb(${v},${v + 3},${v - 2})`;
    g.strokeStyle = 'rgba(74,78,72,0.35)';
    g.beginPath();
    g.ellipse(x, y, r, r * (0.55 + rnd(i + 5) * 0.3), rnd(i + 6) * 3.14, 0, 6.283);
    g.fill();
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(16, 9);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** 把一块几何按变换压进数组，最后一次性合并。 */
function pushGeo(arr, geo, pos, rot, scale) {
  const o = new THREE.Object3D();
  o.position.set(pos[0], pos[1], pos[2]);
  o.rotation.set(rot ? rot[0] : 0, rot ? rot[1] : 0, rot ? rot[2] : 0);
  o.scale.set(scale ? scale[0] : 1, scale ? scale[1] : 1, scale ? scale[2] : 1);
  o.updateMatrix();
  geo.applyMatrix4(o.matrix);
  arr.push(geo);
}

export class SouthBeachZone {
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

  build() {
    this.stone = new THREE.MeshStandardMaterial({
      color: 0x8a8f89, roughness: 0.92, metalness: 0.02, flatShading: true,
    });
    this.stoneWarm = new THREE.MeshStandardMaterial({
      color: 0xa49a8b, roughness: 0.94, metalness: 0.01, flatShading: true,
    });
    this.stoneDark = new THREE.MeshStandardMaterial({
      color: 0x6d7572, roughness: 0.95, flatShading: true,
    });
    this.wood = new THREE.MeshStandardMaterial({ color: 0x5d584d, roughness: 0.96 });

    this.buildShore();
    this.buildShingle();
    this.buildPebbles();
    this.buildBoulders();
    this.buildDriftwood();
    this.buildShells();
    this.buildWind();
  }

  /** 沿岛缘找到水线半径，做五道来回的潮线。 */
  buildShore() {
    const a0 = Math.atan2(this.z, this.x);
    const N = 46;
    const span = 0.05; // 约 ±66m
    const rWater = [];
    for (let i = 0; i < N; i++) {
      const a = a0 - span + (span * 2 * i) / (N - 1);
      let r = 1270;
      for (; r < 1430; r += 1) {
        const x = Math.cos(a) * r;
        const z = Math.sin(a) * r;
        if (islandHLUT(x, z) < -5.2) break;
      }
      rWater.push({ a, r });
    }
    this.foams = [];
    for (let k = 0; k < 5; k++) {
      const pos = new Float32Array(N * 2 * 3);
      const idx = [];
      for (let i = 0; i < N - 1; i++) {
        const a = i * 2;
        idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setIndex(idx);
      const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({
        color: 0xf4ffff, transparent: true, opacity: 0.18, depthWrite: false,
        side: THREE.DoubleSide, fog: false,
      }));
      mesh.frustumCulled = false;
      this.group.add(mesh);
      this.foams.push({
        mesh,
        pos,
        base: -2.0 - k * 2.1,
        speed: 0.34 + k * 0.05,
        phase: k * 1.3,
      });
    }
    this.shorePts = rWater;
    this.shoreN = N;
  }

  /** 卵石滩基面：沿水线铺一条 40m 宽的灰石带，压住草地。 */
  buildShingle() {
    const N = this.shoreN;
    const offs = [-32, -24, -17, -11, -6, -2, 4, 10, 16, 22];
    const M = offs.length;
    const pos = [];
    const uv = [];
    const idx = [];
    for (let i = 0; i < N; i++) {
      const s = this.shorePts[i];
      for (let j = 0; j < M; j++) {
        // 靠岸一侧留参差，避免一条笔直的草石分界
        const jag = j === 0 ? (rnd(i * 13 + 3) - 0.5) * 10 : j === 1 ? (rnd(i * 17 + 5) - 0.5) * 4 : 0;
        const r = s.r + offs[j] + jag;
        const ax = Math.cos(s.a) * r;
        const az = Math.sin(s.a) * r;
        pos.push(ax - this.x, islandHLUT(ax, az) - this.gy + 0.35, az - this.z);
        uv.push(i / (N - 1), j / (M - 1));
      }
    }
    for (let i = 0; i < N - 1; i++) {
      for (let j = 0; j < M - 1; j++) {
        const a = i * M + j;
        idx.push(a, a + M, a + 1, a + 1, a + M, a + M + 1);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    this.group.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
      map: pebbleTexture(), color: 0xffffff,
      roughness: 1.0, metalness: 0.0, side: THREE.DoubleSide,
    })));
  }

  buildPebbles() {
    const groups = [[], [], []];
    let n = 0;
    for (let i = 0; i < 2000 && n < 840; i++) {
      const lx = (rnd(i + 7000) - 0.5) * 150;
      const lz = (rnd(i + 7100) - 0.5) * 94;
      const h = islandHLUT(this.x + lx, this.z + lz) - this.gy;
      if (h < -6.2 || h > 2.4) continue;
      const sx = 0.24 + rnd(i + 7200) * 0.55;
      const sz = 0.24 + rnd(i + 7300) * 0.55;
      const sy = 0.10 + rnd(i + 7400) * 0.16;
      const g = new THREE.SphereGeometry(1, 6, 4);
      const r = rnd(i + 7500);
      const arr = groups[r < 0.58 ? 0 : r < 0.86 ? 1 : 2];
      pushGeo(arr, g, [lx, h + sy * 0.55, lz],
        [rnd(i + 7600) * 0.3, rnd(i + 7700) * TAU, rnd(i + 7800) * 0.3],
        [sx, sy, sz]);
      n++;
    }
    const mats = [this.stone, this.stoneWarm, this.stoneDark];
    for (let i = 0; i < 3; i++) {
      if (!groups[i].length) continue;
      this.group.add(new THREE.Mesh(mergeGeometries(groups[i], false), mats[i]));
    }
    this.pebbleCount = n;
  }

  buildBoulders() {
    const arr = [];
    for (let i = 0; i < 7; i++) {
      const lx = (rnd(i + 8000) - 0.5) * 110;
      const lz = -6 - rnd(i + 8100) * 34;
      const h = islandHLUT(this.x + lx, this.z + lz) - this.gy;
      const s = 1.2 + rnd(i + 8200) * 2.2;
      pushGeo(arr, new THREE.DodecahedronGeometry(s, 0),
        [lx, h + s * 0.35, lz],
        [rnd(i + 8300) * 1.2, rnd(i + 8400) * TAU, rnd(i + 8500) * 0.8],
        [1.5, 0.55, 1.1]);
    }
    this.group.add(new THREE.Mesh(mergeGeometries(arr, false), this.stone));
    this.boulderCount = arr.length;
  }

  buildDriftwood() {
    const arr = [];
    for (let i = 0; i < 3; i++) {
      const lx = (rnd(i + 8600) - 0.5) * 90;
      const lz = -10 + rnd(i + 8700) * 24;
      const h = islandHLUT(this.x + lx, this.z + lz) - this.gy;
      const len = 3.2 + rnd(i + 8800) * 3.4;
      pushGeo(arr, new THREE.CylinderGeometry(0.12, 0.2, len, 6),
        [lx, h + 0.18, lz],
        [Math.PI / 2 + (rnd(i + 8900) - 0.5) * 0.12, rnd(i + 9000) * TAU, (rnd(i + 9100) - 0.5) * 0.15]);
    }
    this.group.add(new THREE.Mesh(mergeGeometries(arr, false), this.wood));
    this.driftCount = arr.length;
  }

  /** 贝壳反光：滩上十几粒会闪的珠白小点。 */
  buildShells() {
    this.shells = [];
    const tex = glowTexture();
    for (let i = 0; i < 18; i++) {
      const lx = (rnd(i + 9200) - 0.5) * 120;
      const lz = -24 + rnd(i + 9300) * 50;
      const h = islandHLUT(this.x + lx, this.z + lz) - this.gy;
      if (h < -5.4 || h > 1.6) continue;
      const op = 0.3 + rnd(i + 9400) * 0.35;
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({
        map: tex, color: i % 3 === 0 ? 0xffe6d2 : 0xf6f2ff,
        transparent: true, opacity: op, depthWrite: false,
        blending: THREE.AdditiveBlending, fog: false,
      }));
      sp.position.set(lx, h + 0.22, lz);
      const s = 0.45 + rnd(i + 9500) * 0.8;
      sp.scale.set(s, s, 1);
      this.group.add(sp);
      this.shells.push({ sp, op, phase: rnd(i + 9600) * TAU });
    }
  }

  /** 海风粒子：贴着滩面往岸上吹的细白点。 */
  buildWind() {
    const N = 48;
    const pos = new Float32Array(N * 3);
    this.windBase = [];
    for (let i = 0; i < N; i++) {
      const lx = (rnd(i + 9700) - 0.5) * 150;
      const lz = -30 + rnd(i + 9800) * 84;
      const h = islandHLUT(this.x + lx, this.z + lz) - this.gy;
      const y = h + 0.6 + rnd(i + 9900) * 3.4;
      this.windBase.push({ x: lx, y, z: lz, ph: rnd(i + 10000) * TAU });
      pos[i * 3] = lx;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = lz;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.windMat = new THREE.PointsMaterial({
      map: glowTexture(), color: 0xf4fdff, size: 0.28,
      transparent: true, opacity: 0.45, depthWrite: false,
      blending: THREE.AdditiveBlending, sizeAttenuation: true, fog: false,
    });
    this.wind = new THREE.Points(geo, this.windMat);
    this.wind.frustumCulled = false;
    this.group.add(this.wind);
    this.windCount = N;
  }

  setRange(near, far) {
    this.near = near;
    this.far = Math.max(near + 1, far);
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

    // 潮线：五道白沫带沿滩面来回，越靠岸越淡
    for (let k = 0; k < this.foams.length; k++) {
      const f = this.foams[k];
      const off = f.base + Math.sin(t * f.speed + f.phase) * 1.5;
      for (let i = 0; i < this.shoreN; i++) {
        const s = this.shorePts[i];
        for (let row = 0; row < 2; row++) {
          const r = s.r + off + (row ? 0.65 : -0.65);
          const ax = Math.cos(s.a) * r;
          const az = Math.sin(s.a) * r;
          const y = Math.max(islandHLUT(ax, az) + 0.16, -5.3);
          const o = (i * 2 + row) * 3;
          f.pos[o] = ax - this.x;
          f.pos[o + 1] = y - this.gy;
          f.pos[o + 2] = az - this.z;
        }
      }
      f.mesh.geometry.attributes.position.needsUpdate = true;
      const wave = 0.5 + 0.5 * Math.sin(t * f.speed + f.phase);
      f.mesh.material.opacity = 0.08 + wave * 0.14;
    }

    // 贝壳反光：各自的呼吸
    for (const s of this.shells) {
      s.sp.material.opacity = s.op * (0.55 + 0.45 * Math.sin(t * 1.2 + s.phase));
    }

    // 海风：沿滩面缓慢上飘
    const wp = this.wind.geometry.attributes.position;
    for (let i = 0; i < this.windBase.length; i++) {
      const b = this.windBase[i];
      wp.setXYZ(
        i,
        b.x + Math.sin(t * 0.22 + b.ph) * 2.4,
        b.y + Math.sin(t * 0.5 + b.ph * 1.7) * 0.5,
        b.z + Math.cos(t * 0.18 + b.ph) * 1.6
      );
    }
    wp.needsUpdate = true;
    this.windMat.opacity = 0.32 + Math.sin(t * 0.5) * 0.1;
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
      pebbles: this.pebbleCount,
      boulders: this.boulderCount,
      driftwood: this.driftCount,
      tideLines: this.foams.length,
      shells: this.shells.length,
      windParticles: this.windCount,
    };
  }
}
