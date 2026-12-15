/* 风回原 3D · 可选外部资产
 * UE 下载来的写实植被（public/assets/mega）在 dist 里有，
 * 加载成功就把程序化的树/草换成 PBR 真资产；加载失败（单文件分发/网络慢）
 * 就静默回退，一切照旧。加载是异步的，不挡开场。
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { islandHLUT, SEA_H, PLACES } from './island.js';
import { cloudTexture, glowTexture, runeTexture, scarTexture, tribTexture } from './tex.js';
import { fetchArrayBufferWithRetry } from '../loader-utils.js';

/* 素材基址按脚本自身位置推，和 backhill 一致：
 * dist/petal3d.js → dist/assets/mega/；根目录调试入口也能退回页面基址。 */
function assetBase() {
  try {
    return new URL('./', import.meta.url).href;
  } catch {
    return new URL('./', document.baseURI).href;
  }
}
const BASE = assetBase() + 'assets/mega/';
// 只用烘焙过的 glb；原来的 gltf 相对路径清单已废弃，避免三套路径并存。
const ASSET_NAMES = new Set(['beech', 'grass', 'wildgrass', 'forestfloor', 'rocks']);

/** 从 gltf 里收集所有 mesh 为一组原型（保留各自的变换与材质） */
function extractPrototype(scene) {
  const parts = [];
  scene.updateMatrixWorld(true);
  scene.traverse((o) => {
    if (!o.isMesh || !o.geometry) return;
    const mats = (Array.isArray(o.material) ? o.material : [o.material]).map((m) => {
      const c = m.clone();
      c.side = THREE.DoubleSide;
      c.roughness = Math.max(0.72, c.roughness ?? 0.9);
      return c;
    });
    parts.push({
      geo: o.geometry,
      mat: Array.isArray(o.material) ? mats : mats[0],
      matrix: o.matrixWorld.clone(),
    });
  });
  return parts.length ? parts : null;
}

export class AssetLibrary {
  constructor() {
    this.items = {};
    this.loader = new GLTFLoader();
    this.failed = {};
    this.loaded = false;
  }

  /** 烘焙过的 glb：贴图/几何全内嵌，一个 fetch + parse，最稳最快 */
  async _fetchGltf(name) {
    const buf = await fetchArrayBufferWithRetry(`${BASE}glb/${name}.glb`, { retries: 1, label: `petal3d/${name}` });
    return await new Promise((resolve, reject) => {
      this.loader.parse(buf, '', resolve, reject);
    });
  }

  async preload(names = ['beech', 'rocks']) {
    for (const name of names) {
      if (!ASSET_NAMES.has(name)) continue;
      try {
        const gltf = await this._fetchGltf(name);
        const proto = extractPrototype(gltf.scene);
        if (proto) {
          this.items[name] = proto;
          console.info(`[风回原] 资产 ${name} 已加载`);
        }
      } catch (e) {
        this.failed[name] = String(e.message || e);
        console.warn(`[风回原] 资产 ${name} 加载失败，回退程序化模型`, e.message);
      }
    }
    this.loaded = true;
    return this;
  }

  get(name) {
    return this.items[name] || null;
  }
}

/** 近景写实层：把加载到的高模树/石放到玩家周围的几处，远景仍是低模。
 * 每帧只更新位置（渲染空间），面数恒定，不会随瓦片数增长。 */
export class HeroAssets {
  constructor(scene, library) {
    this.lib = library;
    this.root = new THREE.Group();
    scene.add(this.root);
    this.slots = [];
    this.TREE_N = 5;
    this.ROCK_N = 3;

    const beech = library.get('beech');
    if (beech) {
      // 树冠在逆光里发黑，提一点自发光照出叶层
      for (const p of beech) {
        for (const m of (Array.isArray(p.mat) ? p.mat : [p.mat])) {
          if (m?.emissive) {
            m.emissive.set(0x284b1d);
            m.emissiveIntensity = 0.55;
          }
        }
      }
      const sample = this._group(beech, false);
      const box = new THREE.Box3().setFromObject(sample);
      const size = new THREE.Vector3();
      box.getSize(size);
      // 比程序化树略大，把它整个包进写实树冠里
      const s = 9.5 / Math.max(1, size.y);
      const yOff = -box.min.y * s;
      for (let i = 0; i < this.TREE_N; i++) {
        const g = this._group(beech, true);
        g.scale.setScalar(s);
        g.userData.yOffset = yOff;
        g.visible = false;
        this.root.add(g);
        this.slots.push({ kind: 'tree', g, x: 0, z: 0 });
      }
    }

    const rocks = library.get('rocks');
    if (rocks) {
      const sample = this._group(rocks, false);
      const box = new THREE.Box3().setFromObject(sample);
      const size = new THREE.Vector3();
      box.getSize(size);
      // 这组岩石横向比高度大得多：按最大边长收，别让它挡住半个屏幕
      const s = 2.2 / Math.max(0.1, size.x, size.y, size.z);
      const yOff = -box.min.y * s;
      for (let i = 0; i < this.ROCK_N; i++) {
        const g = this._group(rocks, true);
        g.scale.setScalar(s);
        g.userData.yOffset = yOff;
        g.visible = false;
        this.root.add(g);
        this.slots.push({ kind: 'rock', g, x: 0, z: 0 });
      }
    }
  }

  _group(parts, shadow) {
    const g = new THREE.Group();
    for (const p of parts) {
      const m = new THREE.Mesh(p.geo, p.mat);
      m.applyMatrix4(p.matrix);
      m.castShadow = shadow;
      g.add(m);
    }
    return g;
  }

  /** 找 land 里离玩家最近的程序化树/石，把写实模型贴上去（替代显示） */
  update(px, pz, land) {
    if (!this.slots.length) return;
    const candidates = { tree: [], rock: [] };
    for (const t of land.tiles) {
      if (!Number.isFinite(t.cx) || !Number.isFinite(t.cz)) continue;
      const wx = t.cx;
      const wz = t.cz;
      if (Math.hypot(wx - px, wz - pz) > 220) continue;

      if (t.pines?.instanceMatrix) {
        const im = t.pines.instanceMatrix.array;
        for (let i = 0; i < Math.min(t.pines.count, 16); i++) {
          const o = i * 16;
          const sx = im[o + 12];
          const sy = im[o + 13];
          const sz = im[o + 14];
          if (sy < 0.1) continue;
          const x = wx + sx;
          const z = wz + sz;
          const d = Math.hypot(x - px, z - pz);
          if (Math.hypot(x + 140, z - 640) < 58) continue; // 山门中轴留空，别挡牌坊
          if (Math.hypot(x - 640, z + 260) < 36) continue; // 剑冢区交给 SwordZone，别混进亮绿树
          if (Math.hypot(x - 950, z + 100) < 52) continue; // 松下棋局要松林空地，不叠写实阔叶树
          if (Math.hypot(x + 450, z + 550) < 55) continue; // 石隐故居留空，不叠写实阔叶树
          if (d > 16 && d < 95) candidates.tree.push({ x, z, y: islandHLUT(x, z), d });
        }
      }

      if (t.rocks?.instanceMatrix) {
        const rm = t.rocks.instanceMatrix.array;
        for (let i = 0; i < Math.min(t.rocks.count, 26); i++) {
          const o = i * 16;
          const sx = rm[o + 12];
          const sy = rm[o + 13];
          const sz = rm[o + 14];
          if (!Number.isFinite(sx) || !Number.isFinite(sz) || sy < -2) continue;
          const x = wx + sx;
          const z = wz + sz;
          const d = Math.hypot(x - px, z - pz);
          if (Math.hypot(x - 640, z + 260) < 30) continue; // 剑冢核心区不叠写实石
          if (d > 14 && d < 62) {
            const y = islandHLUT(x, z);
            if (y > 0.5 && y < 110) candidates.rock.push({ x, z, y, d });
          }
        }
      }
    }
    candidates.tree.sort((a, b) => a.d - b.d);
    candidates.rock.sort((a, b) => a.d - b.d);
    let ti = 0;
    let ri = 0;
    let gi = 0;
    for (const slot of this.slots) {
      let x, y, z;
      if (slot.kind === 'tree') {
        const c = candidates.tree[ti++];
        if (!c) { slot.g.visible = false; continue; }
        x = c.x; y = c.y; z = c.z;
      } else if (slot.kind === 'rock') {
        const c = candidates.rock[ri++];
        if (!c) { slot.g.visible = false; continue; }
        x = c.x; y = c.y; z = c.z;
      } else if (slot.kind === 'grass') {
        // 围绕玩家的确定位置，不随机跳
        const a = gi * 2.399 + Math.floor(px / 40) * 0.3;
        const r = 5 + (gi % 6) * 3.4;
        x = px + Math.cos(a) * r;
        z = pz + Math.sin(a) * r;
        y = islandHLUT(x, z);
        if (y < 0.5 || y > 80) { slot.g.visible = false; gi++; continue; }
        gi++;
      } else {
        slot.g.visible = false;
        continue;
      }
      slot.g.visible = true;
      slot.g.position.set(x - px, y + (slot.g.userData.yOffset || 0), z - pz);
      slot.g.rotation.y = (x * 0.17 + z * 0.11) % 6.28;
    }
  }

}

/** 河谷瀑布封面区：不铺满全岛，只把北崖这一段堆到能当宣传图。
 * 写实岩石、古木、石台、雾、光束和水沫都集中在 z≈-1300 的崖口。 */
export class HeroZone {
  constructor(scene, library, water) {
    this.lib = library;
    this.root = new THREE.Group();
    scene.add(this.root);
    this.time = 0;
    this.fallTop = water?.fallTop ?? islandHLUT(0, -1300) + 2;
    this.rockInfo = this._measure(library.get('rocks'), 'max');
    this.treeInfo = this._measure(library.get('beech'), 'y');
    this._buildCliffs();
    this._buildOverlook();
    this._buildTrees();
    this._buildBushes();
    this._buildRays();
    this._buildSpray();
  }

  _group(parts, shadow = true) {
    const g = new THREE.Group();
    for (const p of parts || []) {
      const m = new THREE.Mesh(p.geo, p.mat);
      m.applyMatrix4(p.matrix);
      m.castShadow = shadow;
      g.add(m);
    }
    return g;
  }

  _measure(parts, by) {
    if (!parts || !parts.length) return null;
    const box = new THREE.Box3().setFromObject(this._group(parts, false));
    const size = new THREE.Vector3();
    box.getSize(size);
    return { box, size, unit: by === 'y' ? size.y : Math.max(size.x, size.y, size.z) };
  }

  _place(parts, info, x, y, z, meters, ry = 0, opts = {}) {
    if (!parts || !info) return null;
    const s = meters / Math.max(0.1, info.unit);
    const sx = s * (opts.sx ?? 1);
    const sy = s * (opts.sy ?? 1);
    const sz = s * (opts.sz ?? 1);
    const g = this._group(parts, opts.shadow !== false);
    g.scale.set(sx, sy, sz);
    const anchor = opts.top ? info.box.max.y : info.box.min.y;
    g.position.set(x, y - anchor * sy + (opts.lift ?? 0), z);
    g.rotation.y = ry;
    this.root.add(g);
    return g;
  }

  _buildCliffs() {
    // 回到写实岩块：只夹两侧、不跨中轴，避免程序化崖壁那堵黑墙
    const parts = this.lib.get('rocks');
    const info = this.rockInfo;
    if (!parts || !info) return;
    const cliffs = [
      [-52, -1340, -8, 44, 0.25],
      [52, -1340, -8, 44, -0.35],
      [-30, -1336, -4, 28, 0.7],
      [31, -1336, -4, 28, -0.6],
      [-82, -1306, islandHLUT(-82, -1306) - 4, 24, 1.2],
      [82, -1304, islandHLUT(82, -1304) - 4, 24, -1.1],
      [-110, -1264, islandHLUT(-110, -1264) - 2, 18, 2.0],
      [108, -1262, islandHLUT(108, -1262) - 2, 18, -1.8],
    ];
    for (const [x, z, y, m, ry] of cliffs) this._place(parts, info, x, y, z, m, ry);
  }

  _buildOverlook() {
    const parts = this.lib.get('rocks');
    const info = this.rockInfo;
    if (!parts || !info) return;
    // 崖口的石板观景台：薄片顶面贴地，不挡飞行
    for (let i = 0; i < 7; i++) {
      const x = -18 + i * 6;
      const z = -1298 + (i % 2) * 2;
      this._place(parts, info, x, islandHLUT(x, z) + 0.15, z, 7.5, i * 0.6, {
        sy: 0.14, sz: 0.85, top: true,
      });
    }
    for (const x of [-21, 21]) {
      for (let j = 0; j < 4; j++) {
        const z = -1286 + j * 6;
        this._place(parts, info, x, islandHLUT(x, z), z, 2.4, j * 0.9, { sy: 1.5 });
      }
    }
  }

  _buildTrees() {
    const parts = this.lib.get('beech');
    const info = this.treeInfo;
    if (!parts || !info) return;
    const trees = [
      [-25, -1284, 10, 0.3], [-48, -1264, 12, 1.1], [-28, -1244, 9, 2.0],
      [25, -1286, 9.5, -0.4], [48, -1266, 12, -1.2], [29, -1242, 9, -2.1],
      [-64, -1304, 8, 0.8], [66, -1300, 8, -0.7],
    ];
    for (const [x, z, h, ry] of trees) {
      this._place(parts, info, x, islandHLUT(x, z), z, h, ry);
    }
  }

  _buildBushes() {
    const geo = new THREE.IcosahedronGeometry(1, 1);
    const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.96, flatShading: true });
    const mesh = new THREE.InstancedMesh(geo, mat, 140);
    mesh.castShadow = true;
    const dummy = new THREE.Object3D();
    const col = new THREE.Color();
    for (let i = 0; i < 140; i++) {
      const a = i * 2.399;
      const r = 20 + (i % 18) * 3.4;
      const x = Math.cos(a) * r;
      const z = -1296 + Math.sin(a) * r * 0.75;
      const y = islandHLUT(x, z);
      const k = y > 8 && y < 130 && z > -1338 ? 0.5 + (i % 7) * 0.16 : 0;
      dummy.position.set(x, y + 0.2, z);
      dummy.rotation.set(0, a, 0);
      dummy.scale.set(k * 1.3, k * 0.7, k);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      col.setHSL(0.28 + (i % 5) * 0.012, 0.34, 0.28 + (i % 6) * 0.025);
      mesh.setColorAt(i, col);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
    this.root.add(mesh);
  }

  _buildRays() {
    const tex = glowTexture();
    this.rays = [];
    for (let i = 0; i < 5; i++) {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: tex,
          color: 0xffefd0,
          transparent: true,
          opacity: 0.09,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          fog: false,
        })
      );
      sp.scale.set(8 + i * 2, 72 + i * 9, 1);
      sp.position.set(-22 + i * 11, this.fallTop * 0.44, -1336 - i * 2);
      sp.renderOrder = 3;
      this.root.add(sp);
      this.rays.push(sp);
    }
  }

  _buildSpray() {
    const N = 160;
    this.sprayPos = new Float32Array(N * 3);
    this.spraySeed = [];
    for (let i = 0; i < N; i++) {
      const a = i * 2.399;
      const s = Math.sin(a * 7.3) * 43758.5453;
      const r = s - Math.floor(s);
      this.sprayPos[i * 3] = Math.cos(a) * (8 + r * 34);
      this.sprayPos[i * 3 + 1] = SEA_H + 2 + r * 26;
      this.sprayPos[i * 3 + 2] = -1354 + Math.sin(a * 3.1) * 24;
      this.spraySeed.push(0.35 + (i % 9) * 0.09);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.sprayPos, 3));
    const mat = new THREE.PointsMaterial({
      map: glowTexture(),
      color: 0xeaf8ff,
      size: 0.55,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
      fog: false,
    });
    this.spray = new THREE.Points(geo, mat);
    this.spray.frustumCulled = false;
    this.root.add(this.spray);
  }

  update(dt, px, pz) {
    this.time += dt;
    this.root.position.set(-px, 0, -pz);
    this.root.visible = Math.hypot(px, pz + 1300) < 520;
    if (!this.root.visible) return;

    for (let i = 0; i < this.rays.length; i++) {
      const sp = this.rays[i];
      sp.position.y = this.fallTop * 0.44 + Math.sin(this.time * 0.5 + i) * 2;
      sp.material.opacity = 0.07 + Math.sin(this.time * 0.7 + i * 1.4) * 0.03;
    }
    const p = this.sprayPos;
    for (let i = 0; i < this.spraySeed.length; i++) {
      const o = i * 3;
      p[o + 1] += this.spraySeed[i] * dt;
      p[o] += Math.sin(this.time * 0.9 + i) * dt * 0.18;
      if (p[o + 1] > this.fallTop * 0.62) p[o + 1] = SEA_H + 2;
    }
    this.spray.geometry.attributes.position.needsUpdate = true;
  }
}

/** 山门封面区：牌坊外的古木、石灯道、雾与光。只在接近山门时显示。 */
export class GateZone {
  constructor(scene, library) {
    this.root = new THREE.Group();
    scene.add(this.root);
    this.time = 0;
    this.cx = -140;
    this.cz = 640;
    this.treeInfo = this._measure(library.get('beech'), 'y');
    this.rockInfo = this._measure(library.get('rocks'), 'max');
    this._buildGrove(library);
    this._buildStones(library);
    this._buildMist();
    this._buildRays();
    this._buildPetals();
  }

  _group(parts, shadow = false) {
    const g = new THREE.Group();
    for (const p of parts || []) {
      const m = new THREE.Mesh(p.geo, p.mat);
      m.applyMatrix4(p.matrix);
      m.castShadow = shadow;
      g.add(m);
    }
    return g;
  }

  _measure(parts, by) {
    if (!parts || !parts.length) return null;
    const box = new THREE.Box3().setFromObject(this._group(parts));
    const size = new THREE.Vector3();
    box.getSize(size);
    return { box, size, unit: by === 'y' ? size.y : Math.max(size.x, size.y, size.z) };
  }

  _place(parts, info, x, y, z, meters, ry = 0, opts = {}) {
    if (!parts || !info) return;
    const s = meters / Math.max(0.1, info.unit);
    const sy = s * (opts.sy ?? 1);
    const g = this._group(parts, opts.shadow !== false);
    g.scale.set(s * (opts.sx ?? 1), sy, s * (opts.sz ?? 1));
    const anchor = opts.top ? info.box.max.y : info.box.min.y;
    g.position.set(x, y - anchor * sy + (opts.lift ?? 0), z);
    g.rotation.y = ry;
    this.root.add(g);
  }

  _buildGrove(library) {
    const parts = library.get('beech');
    const info = this.treeInfo;
    if (!parts || !info) return;
    for (const side of [-1, 1]) {
      for (let i = 0; i < 6; i++) {
        const x = this.cx + side * (30 + (i % 3) * 17);
        const z = this.cz + 72 - i * 27 + (side > 0 ? 6 : 0);
        this._place(parts, info, x, islandHLUT(x, z), z, 9 + (i % 3) * 2, i * 0.8 + side, {
          shadow: true,
        });
      }
    }
  }

  _buildStones(library) {
    const parts = library.get('rocks');
    const info = this.rockInfo;
    if (!parts || !info) return;
    for (const side of [-1, 1]) {
      for (let i = 0; i < 7; i++) {
        const x = this.cx + side * (19 + (i % 2) * 3);
        const z = this.cz + 82 - i * 23;
        this._place(parts, info, x, islandHLUT(x, z), z, 2.6 + (i % 3) * 0.7, i * 1.1, {
          shadow: true,
        });
      }
      const x = this.cx + side * 44;
      const z = this.cz - 30;
      this._place(parts, info, x, islandHLUT(x, z), z, 11, side * 0.7, { shadow: true });
    }
  }

  _buildMist() {
    const tex = cloudTexture();
    this.mist = [];
    for (let i = 0; i < 10; i++) {
      const side = i % 2 ? 1 : -1;
      const x = this.cx + side * (24 + (i % 5) * 9);
      const z = this.cz + 84 - i * 17;
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: tex,
          color: 0xe6f1f4,
          transparent: true,
          opacity: 0.13,
          depthWrite: false,
          fog: false,
        })
      );
      sp.scale.set(38 + (i % 3) * 8, 11 + (i % 2) * 4, 1);
      sp.position.set(x, islandHLUT(x, z) + 2.2, z);
      this.root.add(sp);
      this.mist.push(sp);
    }
  }

  _buildRays() {
    const tex = glowTexture();
    this.rays = [];
    for (let i = 0; i < 4; i++) {
      const x = this.cx + (i % 2 ? 12 : -12);
      const z = this.cz + 26 - Math.floor(i / 2) * 52;
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: tex,
          color: 0xffedc9,
          transparent: true,
          opacity: 0.07,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          fog: false,
        })
      );
      sp.scale.set(11 + i * 2, 52 + i * 6, 1);
      sp.position.set(x, islandHLUT(x, z) + 18, z);
      this.root.add(sp);
      this.rays.push(sp);
    }
  }

  _buildPetals() {
    const N = 120;
    this.petalPos = new Float32Array(N * 3);
    this.petalSeed = [];
    for (let i = 0; i < N; i++) {
      const a = i * 2.399;
      const r = 12 + (i % 14) * 5.5;
      const x = this.cx + Math.cos(a) * r;
      const z = this.cz + Math.sin(a) * r * 0.8;
      this.petalPos[i * 3] = x;
      this.petalPos[i * 3 + 1] = islandHLUT(x, z) + 2 + (i % 9) * 1.2;
      this.petalPos[i * 3 + 2] = z;
      this.petalSeed.push(0.12 + (i % 7) * 0.04);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.petalPos, 3));
    const mat = new THREE.PointsMaterial({
      map: glowTexture(),
      color: 0xffe4c0,
      size: 0.32,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
      fog: false,
    });
    this.petals = new THREE.Points(geo, mat);
    this.petals.frustumCulled = false;
    this.root.add(this.petals);
  }

  update(dt, px, pz) {
    this.time += dt;
    this.root.position.set(-px, 0, -pz);
    this.root.visible = Math.hypot(px - this.cx, pz - this.cz) < 380;
    if (!this.root.visible) return;
    for (let i = 0; i < this.mist.length; i++) {
      const sp = this.mist[i];
      sp.position.x += Math.sin(this.time * 0.3 + i) * dt * 0.35;
      sp.material.opacity = 0.10 + Math.sin(this.time * 0.5 + i * 1.7) * 0.035;
    }
    for (let i = 0; i < this.rays.length; i++) {
      this.rays[i].material.opacity = 0.055 + Math.sin(this.time * 0.6 + i) * 0.025;
    }
    const p = this.petalPos;
    for (let i = 0; i < this.petalSeed.length; i++) {
      const o = i * 3;
      p[o + 1] += this.petalSeed[i] * dt;
      p[o] += Math.sin(this.time * 0.8 + i) * dt * 0.16;
      if (p[o + 1] > islandHLUT(p[o], p[o + 2]) + 15) {
        p[o + 1] = islandHLUT(p[o], p[o + 2]) + 2;
      }
    }
    this.petals.geometry.attributes.position.needsUpdate = true;
  }
}

/** 剑冢重点区：东坡山脊 (640,-260)。
 * 十一米残碑 + 冷蓝符文、黑石阵、三百口插地剑、悬浮剑碎、
 * 引魂灯与枯树，地面铺一张随地形起伏的焦痕剑痕贴花。
 * 只在玩家 350m 内显示；默认正面对着出生点方向，镜头不必绕到背面。 */
export class SwordZone {
  constructor(scene, library) {
    this.root = new THREE.Group();
    scene.add(this.root);
    this.time = 0;
    const place = PLACES.find((p) => p.id === 'sword') || { x: 640, z: -260, rot: -0.69 };
    this.cx = place.x;
    this.cz = place.z;
    this.ry = place.rot || 0;
    this.gy = islandHLUT(this.cx, this.cz);
    this.g = new THREE.Group();
    this.g.position.set(this.cx, this.gy, this.cz);
    this.g.rotation.y = this.ry;
    this.root.add(this.g);

    this.shards = [];
    this.lampGlows = [];
    this.mist = [];
    this.arc = null;
    this.arcPhase = 0;

    this.black = new THREE.MeshStandardMaterial({
      color: 0x3a434b, roughness: 0.97, metalness: 0.05, flatShading: true,
    });
    this.dark = new THREE.MeshStandardMaterial({ color: 0x232b31, roughness: 0.98, flatShading: true });
    this.steel = new THREE.MeshStandardMaterial({
      color: 0xa4b6c6, roughness: 0.34, metalness: 0.72,
      emissive: 0x1b2c39, emissiveIntensity: 0.5, flatShading: true,
    });
    this.bark = new THREE.MeshStandardMaterial({ color: 0x2e2c27, roughness: 0.95, flatShading: true });

    this._buildGround();
    this._buildStele();
    this._buildSwords();
    this._buildStones(library);
    this._buildDeadTrees();
    this._buildLamps();
    this._buildShards();
    this._buildAtmosphere();
  }

  /** 组内局部坐标 → 世界坐标（与 g.rotation.y 一致） */
  _worldXZ(lx, lz) {
    const c = Math.cos(this.ry);
    const s = Math.sin(this.ry);
    return { x: this.cx + lx * c + lz * s, z: this.cz - lx * s + lz * c };
  }

  /** 局部 (lx,lz) 的地面高度，换算成相对组原点的高度 */
  _groundY(lx, lz) {
    const w = this._worldXZ(lx, lz);
    return islandHLUT(w.x, w.z) - this.gy;
  }

  _group(parts, shadow = false) {
    const g = new THREE.Group();
    for (const p of parts || []) {
      const m = new THREE.Mesh(p.geo, p.mat);
      m.applyMatrix4(p.matrix);
      m.castShadow = shadow;
      g.add(m);
    }
    return g;
  }

  _measure(parts) {
    if (!parts || !parts.length) return null;
    const box = new THREE.Box3().setFromObject(this._group(parts));
    const size = new THREE.Vector3();
    box.getSize(size);
    return { box, size, unit: Math.max(size.x, size.y, size.z) };
  }

  _place(parts, info, lx, lz, meters, ry, opts = {}) {
    if (!parts || !info) return;
    const s = meters / Math.max(0.1, info.unit);
    const sy = s * (opts.sy ?? 1);
    const g = this._group(parts, opts.shadow !== false);
    g.scale.set(s * (opts.sx ?? 1), sy, s * (opts.sz ?? 1));
    const anchor = opts.top ? info.box.max.y : info.box.min.y;
    g.position.set(lx, this._groundY(lx, lz) - anchor * sy + (opts.lift ?? 0), lz);
    g.rotation.y = ry;
    this.g.add(g);
  }

  /** 贴地焦痕：平面逐顶点采样高度场，斜坡上也不会穿模 */
  _buildGround() {
    const geo = new THREE.PlaneGeometry(42, 42, 28, 28);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      pos.setY(i, this._groundY(pos.getX(i), pos.getZ(i)) + 0.06);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    const mat = new THREE.MeshBasicMaterial({
      map: scarTexture(),
      transparent: true,
      depthWrite: false,
      opacity: 0.82,
      fog: true,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.renderOrder = 1;
    this.g.add(mesh);
  }

  _buildStele() {
    const add = (geo, mat, x, y, z, rz = 0, rx = 0) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.rotation.z = rz;
      m.rotation.x = rx;
      m.castShadow = true;
      this.g.add(m);
      return m;
    };
    add(new THREE.BoxGeometry(7.4, 1.0, 4.0), this.dark, 0, 0.5, 0);
    add(new THREE.BoxGeometry(6.0, 0.8, 3.2), this.black, 0, 1.25, 0);
    add(new THREE.BoxGeometry(4.1, 7.4, 1.35), this.dark, 0, 5.2, 0, 0.022);
    add(new THREE.BoxGeometry(3.5, 1.1, 1.3), this.black, 0.14, 9.1, 0, 0.16);
    add(new THREE.BoxGeometry(1.7, 1.9, 1.16), this.dark, 0.5, 10.15, 0.02, -0.31, 0.03);
    // 断口：一条焦黑的裂隙
    add(
      new THREE.BoxGeometry(3.6, 0.16, 1.34),
      new THREE.MeshStandardMaterial({ color: 0x0a0e11, roughness: 1 }),
      0.12, 9.55, 0, 0.16
    );

    this.runeMat = new THREE.MeshBasicMaterial({
      map: runeTexture(),
      color: 0x9fd8ff,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: true,
    });
    const runeGeo = new THREE.PlaneGeometry(2.7, 6.6);
    const front = new THREE.Mesh(runeGeo, this.runeMat);
    front.position.set(0, 5.0, 0.695);
    this.g.add(front);
    const back = new THREE.Mesh(runeGeo, this.runeMat);
    back.position.set(0, 5.0, -0.695);
    back.rotation.y = Math.PI;
    this.g.add(back);

    // 碑前一只残破石供桌，给近景一个落脚的层次
    const table = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.28, 1.2), this.black);
    table.position.set(0, 1.7, 3.4);
    table.castShadow = true;
    this.g.add(table);
    for (const sx of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.5, 0.3), this.dark);
      leg.position.set(sx * 0.95, 0.75, 3.4);
      this.g.add(leg);
    }
  }

  /** 三百口插地剑：尖端埋进土里，剑身朝上，正面中轴留空 */
  _buildSwords() {
    const geo = new THREE.ConeGeometry(0.085, 2.2, 4);
    geo.rotateX(Math.PI); // 尖朝下
    const N = 300;
    const swords = new THREE.InstancedMesh(geo, this.steel, N);
    // 三百口剑的细长阴影会在坡上犁出一道道平行线，看着像翻过的地，关掉更干净
    swords.castShadow = false;
    const dummy = new THREE.Object3D();
    const col = new THREE.Color();
    let seed = 11;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    let n = 0;
    while (n < N) {
      const a = rnd() * Math.PI * 2;
      const r = 4.6 + Math.pow(rnd(), 0.7) * 23;
      let d = Math.abs(a);
      if (d > Math.PI) d = Math.PI * 2 - d;
      if (d < 0.34 && r > 6.5) continue; // 正面留出看碑的通道
      const lx = Math.sin(a) * r;
      const lz = Math.cos(a) * r;
      const s = 0.75 + rnd() * 1.5;
      const gy = this._groundY(lx, lz);
      dummy.position.set(lx, gy + 0.62 * s, lz);
      dummy.rotation.set((rnd() - 0.5) * 0.5, rnd() * 6.28, (rnd() - 0.5) * 0.5);
      dummy.scale.set(0.8 + rnd() * 0.5, s, 0.8 + rnd() * 0.5);
      dummy.updateMatrix();
      swords.setMatrixAt(n, dummy.matrix);
      col.setHSL(0.56, 0.1 + rnd() * 0.18, 0.28 + rnd() * 0.42);
      swords.setColorAt(n, col);
      n++;
    }
    swords.instanceMatrix.needsUpdate = true;
    if (swords.instanceColor) swords.instanceColor.needsUpdate = true;
    this.g.add(swords);
  }

  /** 黑石阵：程序化立石打底，有写实岩就再围一圈大石夹景 */
  _buildStones(library) {
    let seed = 23;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    const angles = [0.85, 1.5, 2.15, 2.9, 3.65, 4.35, 5.05, 5.75];
    for (const a of angles) {
      const r = 13 + rnd() * 10;
      const lx = Math.sin(a) * r;
      const lz = Math.cos(a) * r;
      const gy = this._groundY(lx, lz);
      const h = 3 + rnd() * 5.5;
      const m = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), this.black);
      m.scale.set(0.9 + rnd() * 0.8, h * 0.5 + 0.6, 0.8 + rnd() * 0.7);
      m.position.set(lx, gy + h * 0.32, lz);
      m.rotation.set((rnd() - 0.5) * 0.24, rnd() * 6.28, (rnd() - 0.5) * 0.2);
      m.castShadow = true;
      this.g.add(m);
    }

    const parts = library?.get?.('rocks');
    if (!parts) return;
    const info = this._measure(parts);
    if (!info) return;
    const spots = [
      [0.95, 27, 16], [1.75, 30, 20], [2.5, 26, 14],
      [3.5, 31, 18], [4.6, 27, 15], [5.5, 30, 19],
    ];
    for (const [a, r, meters] of spots) {
      const lx = Math.sin(a) * r;
      const lz = Math.cos(a) * r;
      this._place(parts, info, lx, lz, meters, a * 1.7, { sy: 0.75, lift: -2.5 });
    }
  }

  _deadTree(lx, lz, s, ry) {
    const g = new THREE.Group();
    const H = 4.2 * s;
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * s, 0.46 * s, H, 6), this.bark);
    trunk.position.y = H / 2;
    trunk.castShadow = true;
    g.add(trunk);
    const n = 4 + Math.floor(s * 2);
    for (let i = 0; i < n; i++) {
      const L = (1.2 + ((i * 7) % 5) * 0.32) * s;
      const bgeo = new THREE.CylinderGeometry(0.03 * s, 0.12 * s, L, 5);
      bgeo.translate(0, L / 2, 0);
      const b = new THREE.Mesh(bgeo, this.bark);
      const a = i * 2.4;
      b.position.set(Math.cos(a) * 0.08 * s, H * (0.42 + (i % 3) * 0.17), Math.sin(a) * 0.08 * s);
      b.rotation.set(0, a, 0.72 + (i % 4) * 0.14);
      g.add(b);

      const L2 = L * 0.55;
      const tgeo = new THREE.CylinderGeometry(0.012 * s, 0.05 * s, L2, 4);
      tgeo.translate(0, L2 / 2, 0);
      const twig = new THREE.Mesh(tgeo, this.bark);
      twig.position.y = L * 0.72;
      twig.rotation.z = (i % 2 ? 1 : -1) * 0.62;
      twig.rotation.y = i * 1.7;
      b.add(twig);
    }
    g.position.set(lx, this._groundY(lx, lz), lz);
    g.rotation.y = ry;
    this.g.add(g);
  }

  _buildDeadTrees() {
    const spots = [[0.72, 12.5, 1.15], [2.35, 15.5, 0.92], [3.95, 13.5, 1.3], [5.35, 16.5, 1.0]];
    for (const [a, r, s] of spots) {
      this._deadTree(Math.sin(a) * r, Math.cos(a) * r, s, a * 2.1);
    }
  }

  /** 冷蓝引魂灯：三盏，灯窗自发光 + 加色光晕，靠闪烁而不是实时光源 */
  _buildLamps() {
    const emissive = new THREE.MeshStandardMaterial({
      color: 0x24333f, emissive: 0x8fd0ff, emissiveIntensity: 2.4, roughness: 0.55,
    });
    const spots = [[-5.2, 4.8], [5.4, 3.6], [1.4, -7.6]];
    const tex = glowTexture();
    for (const [lx, lz] of spots) {
      const gy = this._groundY(lx, lz);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.62, 1.1, 8), this.dark);
      base.position.set(lx, gy + 0.55, lz);
      this.g.add(base);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.2, 2.4, 6), this.black);
      post.position.set(lx, gy + 2.1, lz);
      this.g.add(post);
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.74, 0.6), emissive);
      box.position.set(lx, gy + 3.55, lz);
      this.g.add(box);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.5, 4), this.dark);
      cap.rotation.y = Math.PI / 4;
      cap.position.set(lx, gy + 4.12, lz);
      this.g.add(cap);

      const glow = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: tex,
          color: 0x9fd8ff,
          transparent: true,
          opacity: 0.42,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          fog: false,
        })
      );
      glow.scale.set(3.8, 3.8, 1);
      glow.position.set(lx, gy + 3.55, lz);
      this.g.add(glow);
      this.lampGlows.push({ sp: glow, ph: this.lampGlows.length * 2.1 });
    }
  }

  /** 悬浮剑碎：绕着残碑慢慢转，给静态构图一点活气 */
  _buildShards() {
    const mat = new THREE.MeshStandardMaterial({
      color: 0xc3d6e6,
      metalness: 0.8,
      roughness: 0.28,
      emissive: 0x2a4a63,
      emissiveIntensity: 0.7,
      flatShading: true,
    });
    for (let i = 0; i < 6; i++) {
      const geo = new THREE.BoxGeometry(0.08, 0.95, 0.04);
      const m = new THREE.Mesh(geo, mat);
      this.g.add(m);
      this.shards.push({
        mesh: m,
        a: i * 0.86,
        r: 4.2 + (i % 4) * 1.8,
        y: 5.4 + (i % 5) * 1.5,
        spd: 0.07 + (i % 4) * 0.03,
        ph: i * 1.7,
      });
    }
  }

  _buildAtmosphere() {
    const tex = cloudTexture();
    for (let i = 0; i < 6; i++) {
      const a = 0.5 + i * 1.05;
      const r = 7 + (i % 4) * 3.6;
      const lx = Math.sin(a) * r;
      const lz = Math.cos(a) * r;
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: tex,
          color: 0xdce9f3,
          transparent: true,
          opacity: 0.11,
          depthWrite: false,
          fog: false,
        })
      );
      sp.scale.set(22 + (i % 3) * 6, 7 + (i % 2) * 3, 1);
      sp.position.set(lx, this._groundY(lx, lz) + 2.6, lz);
      this.g.add(sp);
      this.mist.push({ sp, base: sp.position.x, ph: i * 1.3 });
    }

    // 剑意碎光：冷白微尘，缓缓上浮
    const N = 90;
    this.motePos = new Float32Array(N * 3);
    this.moteSpd = [];
    let seed = 41;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    for (let i = 0; i < N; i++) {
      const a = rnd() * Math.PI * 2;
      const r = 2 + rnd() * 20;
      this.motePos[i * 3] = Math.sin(a) * r;
      this.motePos[i * 3 + 1] = 1.5 + rnd() * 11;
      this.motePos[i * 3 + 2] = Math.cos(a) * r;
      this.moteSpd.push(0.18 + rnd() * 0.5);
    }
    const mgeo = new THREE.BufferGeometry();
    mgeo.setAttribute('position', new THREE.BufferAttribute(this.motePos, 3));
    this.motes = new THREE.Points(
      mgeo,
      new THREE.PointsMaterial({
        map: glowTexture(),
        color: 0xa9dcff,
        size: 0.34,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true,
        fog: false,
      })
    );
    this.motes.frustumCulled = false;
    this.g.add(this.motes);

    // 残碑顶上一小段冷蓝电弧，偶尔闪一下
    const ag = new THREE.BufferGeometry();
    ag.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9 * 3), 3));
    this.arc = new THREE.Line(
      ag,
      new THREE.LineBasicMaterial({
        color: 0xbfe6ff,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      })
    );
    this.arc.frustumCulled = false;
    this.g.add(this.arc);
  }

  _updateArc() {
    const t = this.time;
    const flick = Math.max(0, Math.sin(t * 1.7) * Math.sin(t * 3.3 + 1.2)) * 0.9;
    const mat = this.arc.material;
    mat.opacity = flick;
    if (flick < 0.05) return;
    const pos = this.arc.geometry.attributes.position;
    const ax = -1.7, ay = 9.1, az = 0.5;
    const bx = 1.9, by = 10.0, bz = 0.35;
    for (let i = 0; i < 9; i++) {
      const k = i / 8;
      const jx = (Math.sin(t * 21 + i * 7.3) * 0.5 + Math.sin(t * 37 + i * 2.1) * 0.5) * 0.55;
      const jy = (Math.sin(t * 29 + i * 5.1) * 0.5 + Math.cos(t * 43 + i * 3.7) * 0.5) * 0.45;
      pos.setXYZ(i, ax + (bx - ax) * k + jx, ay + (by - ay) * k + jy, az + (bz - az) * k);
    }
    pos.needsUpdate = true;
  }

  update(dt, px, pz) {
    this.time += dt;
    this.root.position.set(-px, 0, -pz);
    this.root.visible = Math.hypot(px - this.cx, pz - this.cz) < 350;
    if (!this.root.visible) return;
    const t = this.time;

    for (const s of this.shards) {
      const a = s.a + t * s.spd;
      s.mesh.position.set(Math.cos(a) * s.r, s.y + Math.sin(t * 0.9 + s.ph) * 0.5, Math.sin(a) * s.r);
      s.mesh.rotation.y = a * 1.6 + s.ph;
      s.mesh.rotation.z = Math.sin(t * 0.6 + s.ph) * 0.55;
    }
    this.runeMat.opacity = 0.72 + Math.sin(t * 1.6) * 0.16 + Math.sin(t * 4.3) * 0.05;

    for (const l of this.lampGlows) {
      l.sp.material.opacity = 0.34 + Math.sin(t * 2.2 + l.ph) * 0.1 + Math.sin(t * 6.1 + l.ph) * 0.03;
      const k = 1 + Math.sin(t * 2.6 + l.ph) * 0.05;
      l.sp.scale.set(3.8 * k, 3.8 * k, 1);
    }
    for (let i = 0; i < this.mist.length; i++) {
      const m = this.mist[i];
      m.sp.position.x = m.base + Math.sin(t * 0.22 + m.ph) * 2.2;
      m.sp.material.opacity = 0.09 + Math.sin(t * 0.4 + m.ph) * 0.03;
    }

    const p = this.motePos;
    for (let i = 0; i < this.moteSpd.length; i++) {
      const o = i * 3;
      p[o + 1] += this.moteSpd[i] * dt;
      p[o] += Math.sin(t * 0.7 + i) * dt * 0.12;
      if (p[o + 1] > 14) p[o + 1] = 1.2;
    }
    this.motes.geometry.attributes.position.needsUpdate = true;

    this._updateArc();
  }
}

/** 渡劫台重点区：东南圆顶 (560,480)。
 * 焦黑石台 + 雷击裂纹、八根雷柱、金色电弧、余烬与烟柱。
 * 只在玩家 350m 内显示。 */
export class TribZone {
  constructor(scene, library) {
    this.root = new THREE.Group();
    scene.add(this.root);
    this.time = 0;
    const place = PLACES.find((p) => p.id === 'trib') || { x: 560, z: 480, rot: 0 };
    this.cx = place.x;
    this.cz = place.z;
    this.ry = place.rot || 0;
    this.gy = islandHLUT(this.cx, this.cz);
    this.g = new THREE.Group();
    this.g.position.set(this.cx, this.gy, this.cz);
    this.g.rotation.y = this.ry;
    this.root.add(this.g);

    this.arcs = [];
    this.tips = [];
    this.smoke = [];

    this.stone = new THREE.MeshStandardMaterial({
      color: 0x3b3f44, roughness: 0.96, metalness: 0.04, flatShading: true,
    });
    this.charred = new THREE.MeshStandardMaterial({
      color: 0x222528, roughness: 0.99, flatShading: true,
    });
    this.gold = new THREE.MeshStandardMaterial({
      color: 0xd8a25e, metalness: 0.72, roughness: 0.32,
      emissive: 0x6a3a10, emissiveIntensity: 0.9,
    });

    this._buildGround(library);
    this._buildPlatform();
    this._buildPillars();
    this._buildAltar();
    this._buildArcs();
    this._buildEmbers();
    this._buildSmoke();
  }

  _worldXZ(lx, lz) {
    const c = Math.cos(this.ry);
    const s = Math.sin(this.ry);
    return { x: this.cx + lx * c + lz * s, z: this.cz - lx * s + lz * c };
  }

  _groundY(lx, lz) {
    const w = this._worldXZ(lx, lz);
    return islandHLUT(w.x, w.z) - this.gy;
  }

  _group(parts, shadow = false) {
    const g = new THREE.Group();
    for (const p of parts || []) {
      const m = new THREE.Mesh(p.geo, p.mat);
      m.applyMatrix4(p.matrix);
      m.castShadow = shadow;
      g.add(m);
    }
    return g;
  }

  _measure(parts) {
    if (!parts || !parts.length) return null;
    const box = new THREE.Box3().setFromObject(this._group(parts));
    const size = new THREE.Vector3();
    box.getSize(size);
    return { box, size, unit: Math.max(size.x, size.y, size.z) };
  }

  _place(parts, info, lx, lz, meters, ry, opts = {}) {
    if (!parts || !info) return;
    const s = meters / Math.max(0.1, info.unit);
    const sy = s * (opts.sy ?? 1);
    const g = this._group(parts, opts.shadow !== false);
    g.scale.set(s * (opts.sx ?? 1), sy, s * (opts.sz ?? 1));
    const anchor = opts.top ? info.box.max.y : info.box.min.y;
    g.position.set(lx, this._groundY(lx, lz) - anchor * sy + (opts.lift ?? 0), lz);
    g.rotation.y = ry;
    this.g.add(g);
  }

  /** 台外焦土 + 几块被雷劈黑的写实岩 */
  _buildGround(library) {
    const geo = new THREE.PlaneGeometry(62, 62, 30, 30);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      pos.setY(i, this._groundY(pos.getX(i), pos.getZ(i)) + 0.05);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    const mat = new THREE.MeshBasicMaterial({
      map: scarTexture(),
      transparent: true,
      depthWrite: false,
      opacity: 0.7,
      fog: true,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.renderOrder = 1;
    this.g.add(mesh);

    const parts = library?.get?.('rocks');
    if (!parts) return;
    const info = this._measure(parts);
    if (!info) return;
    const spots = [[0.9, 18, 10], [1.7, 24, 15], [2.6, 21, 12], [3.5, 26, 16], [5.2, 22, 12]];
    for (const [a, r, meters] of spots) {
      this._place(parts, info, Math.sin(a) * r, Math.cos(a) * r, meters, a * 1.4, {
        sy: 0.7, lift: -2,
      });
    }
  }

  _buildPlatform() {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(10.6, 12.4, 1.9, 20), this.charred);
    base.position.y = 0.95;
    base.castShadow = true;
    base.receiveShadow = true;
    this.g.add(base);

    const rim = new THREE.Mesh(new THREE.TorusGeometry(10.55, 0.36, 6, 28), this.stone);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 1.92;
    this.g.add(rim);

    // 台面雷击裂纹
    const topGeo = new THREE.CircleGeometry(10.1, 48);
    topGeo.rotateX(-Math.PI / 2);
    const top = new THREE.Mesh(
      topGeo,
      new THREE.MeshBasicMaterial({
        map: tribTexture(),
        transparent: true,
        depthWrite: false,
        opacity: 0.95,
        fog: true,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    top.position.y = 1.935;
    top.renderOrder = 2;
    this.g.add(top);

    // 崩掉的台沿：几块歪倒的石板
    let seed = 5;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + 0.3;
      const r = 11.4 + rnd() * 1.6;
      const chunk = new THREE.Mesh(
        new THREE.BoxGeometry(2.4 + rnd(), 0.85, 2.0 + rnd() * 0.8),
        this.charred
      );
      chunk.position.set(Math.sin(a) * r, 0.7 + rnd() * 0.6, Math.cos(a) * r);
      chunk.rotation.set((rnd() - 0.5) * 0.4, rnd() * 6.28, (rnd() - 0.5) * 0.5);
      chunk.castShadow = true;
      this.g.add(chunk);
    }
  }

  _buildPillars() {
    const heights = [8.2, 7.4, 8.9, 6.9, 8.5, 7.8, 9.0, 7.2];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.18;
      const lx = Math.sin(a) * 8.6;
      const lz = Math.cos(a) * 8.6;
      const broken = i === 3 || i === 6;
      const h = broken ? heights[i] * 0.58 : heights[i];
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.95, h, 0.95), this.charred);
      col.position.set(lx, 1.9 + h / 2, lz);
      col.rotation.y = a;
      col.castShadow = true;
      this.g.add(col);

      const band = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.26, 1.12), this.gold);
      band.position.set(lx, 1.9 + h - 0.75, lz);
      band.rotation.y = a;
      this.g.add(band);

      const tipY = 1.9 + h + 0.42;
      const tip = new THREE.Mesh(new THREE.OctahedronGeometry(0.46, 0), this.gold);
      tip.position.set(lx, tipY, lz);
      this.g.add(tip);
      this.tips.push(new THREE.Vector3(lx, tipY, lz));
    }
  }

  _buildAltar() {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 3.0, 1.2, 12), this.charred);
    base.position.y = 2.5;
    base.castShadow = true;
    this.g.add(base);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 2.1, 1.9, 10), this.stone);
    body.position.y = 4.0;
    body.castShadow = true;
    this.g.add(body);
    const mouth = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.16, 6, 16), this.gold);
    mouth.rotation.x = Math.PI / 2;
    mouth.position.y = 5.0;
    this.g.add(mouth);

    this.fireMat = new THREE.MeshStandardMaterial({
      color: 0xffb060, emissive: 0xff7a28, emissiveIntensity: 2.6, roughness: 0.4,
    });
    this.fire = new THREE.Mesh(new THREE.SphereGeometry(1.0, 12, 10), this.fireMat);
    this.fire.position.y = 5.1;
    this.fire.scale.y = 0.8;
    this.g.add(this.fire);

    const glowTex = glowTexture();
    this.fireGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex, color: 0xffa04a, transparent: true, opacity: 0.5,
        depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
      })
    );
    this.fireGlow.scale.set(9.5, 9.5, 1);
    this.fireGlow.position.y = 5.1;
    this.g.add(this.fireGlow);
  }

  _buildArcs() {
    const tex = glowTexture();
    for (let i = 0; i < 4; i++) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9 * 3), 3));
      const line = new THREE.Line(
        geo,
        new THREE.LineBasicMaterial({
          color: 0xffc070,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          fog: false,
        })
      );
      line.frustumCulled = false;
      this.g.add(line);

      const tip = this.tips[(i * 2 + 1) % this.tips.length];
      // 1px 的线在截图里太细，沿线补几颗加色光点把电弧托出来
      const glows = [];
      for (const k of [0.22, 0.55, 0.85]) {
        const sp = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: tex,
            color: 0xffc070,
            transparent: true,
            opacity: 0,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            fog: false,
          })
        );
        sp.position.set(
          tip.x * (1 - k),
          tip.y * (1 - k) + 5.1 * k,
          tip.z * (1 - k)
        );
        sp.scale.set(1.6, 1.6, 1);
        this.g.add(sp);
        glows.push({ sp, k });
      }
      this.arcs.push({ line, tip, ph: i * 1.9, glows });
    }
  }

  _buildEmbers() {
    const N = 150;
    this.emberPos = new Float32Array(N * 3);
    this.emberSpd = [];
    let seed = 31;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    for (let i = 0; i < N; i++) {
      const a = rnd() * Math.PI * 2;
      const r = Math.pow(rnd(), 0.6) * 9.5;
      this.emberPos[i * 3] = Math.sin(a) * r;
      this.emberPos[i * 3 + 1] = 2 + rnd() * 13;
      this.emberPos[i * 3 + 2] = Math.cos(a) * r;
      this.emberSpd.push(0.4 + rnd() * 1.1);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.emberPos, 3));
    this.embers = new THREE.Points(
      geo,
      new THREE.PointsMaterial({
        map: glowTexture(),
        color: 0xffa052,
        size: 0.5,
        transparent: true,
        opacity: 0.8,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true,
        fog: false,
      })
    );
    this.embers.frustumCulled = false;
    this.g.add(this.embers);
  }

  _buildSmoke() {
    const tex = cloudTexture();
    for (let i = 0; i < 7; i++) {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: tex,
          color: 0x675f57,
          transparent: true,
          opacity: 0.24 - i * 0.016,
          depthWrite: false,
          fog: false,
        })
      );
      const y = 6 + i * 3.4;
      const k = 1 + i * 0.28;
      sp.scale.set(5.5 * k, 6.4 * k, 1);
      sp.position.set(Math.sin(i * 2.1) * 0.6, y, Math.cos(i * 1.7) * 0.6);
      this.g.add(sp);
      this.smoke.push({ sp, baseY: y, ph: i * 1.4 });
    }
  }

  update(dt, px, pz) {
    this.time += dt;
    this.root.position.set(-px, 0, -pz);
    this.root.visible = Math.hypot(px - this.cx, pz - this.cz) < 350;
    if (!this.root.visible) return;
    const t = this.time;

    const fk = 0.86 + Math.sin(t * 3.4) * 0.1 + Math.sin(t * 7.7) * 0.04;
    this.fire.scale.set(fk, 0.62 + Math.sin(t * 2.7) * 0.07, fk);
    this.fireGlow.material.opacity = 0.42 + Math.sin(t * 2.2) * 0.1;

    for (const a of this.arcs) {
      const flick = 0.18 + Math.pow(Math.max(0, Math.sin(t * 1.9 + a.ph)), 6) * 0.62;
      a.line.material.opacity = flick;
      for (const g of a.glows) {
        g.sp.material.opacity = flick * (0.7 - g.k * 0.45);
        const s = 1.5 + flick * 1.6;
        g.sp.scale.set(s, s, 1);
      }
      const pos = a.line.geometry.attributes.position;
      const tx = a.tip.x, ty = a.tip.y, tz = a.tip.z;
      for (let i = 0; i < 9; i++) {
        const k = i / 8;
        const jx = (Math.sin(t * 23 + i * 6.1 + a.ph) * 0.5 + Math.sin(t * 41 + i * 2.7) * 0.5) * 1.1;
        const jy = (Math.sin(t * 31 + i * 4.3) * 0.5 + Math.cos(t * 47 + i * 3.1) * 0.5) * 0.8;
        pos.setXYZ(i, tx * (1 - k) + jx * Math.sin(Math.PI * k), ty * (1 - k) + 5.1 * k + jy * Math.sin(Math.PI * k), tz * (1 - k));
      }
      pos.needsUpdate = true;
    }

    const p = this.emberPos;
    for (let i = 0; i < this.emberSpd.length; i++) {
      const o = i * 3;
      p[o + 1] += this.emberSpd[i] * dt;
      p[o] += Math.sin(t * 0.8 + i) * dt * 0.3;
      if (p[o + 1] > 16) {
        p[o + 1] = 2;
        p[o] = Math.sin(i * 2.4) * 3;
        p[o + 2] = Math.cos(i * 2.4) * 3;
      }
    }
    this.embers.geometry.attributes.position.needsUpdate = true;

    for (let i = 0; i < this.smoke.length; i++) {
      const s = this.smoke[i];
      const rise = ((t * 0.55 + s.ph) % 3.4);
      s.sp.position.y = s.baseY + rise;
      s.sp.position.x = Math.sin(t * 0.2 + s.ph) * (0.6 + i * 0.5);
      s.sp.material.opacity = (0.22 - i * 0.014) * (0.78 + Math.sin(t * 0.35 + s.ph) * 0.18);
    }
  }
}
