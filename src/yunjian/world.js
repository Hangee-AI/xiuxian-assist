/* 灵墟山 · 大世界场景（R-22 v2 B5）
 * 地形（1.2km×0.8km，高差≈240m）、夜空/圆月/星、云海、远山剪影、飞萤落花。
 * 后山远景由 farmount.js 共享规格绘制；雾色在后山附近切到 backhill 同款 0xc8c1aa。
 */
import * as THREE from 'three';
import { terrainH, WORLD, BACKHILL_BASE_Z, clamp, lerp, smoothstep } from './terrain.js';
import { buildFarRing, BACKHILL_ENV } from './farmount.js';
import { skyTexture, moonTexture, glowTexture, cloudTexture, cloudSeaTexture, mistTexture } from './fx.js';

const TAU = Math.PI * 2;
const NIGHT_FOG = 0x0b1826;
const NIGHT_FOG_DENSITY = 0.00078;
const BACKHILL_FOG_DENSITY = BACKHILL_ENV.fogDensity;

function terrainColor(x, z, h, out) {
  // 夜色下的暗青 + 苔绿 + 高处岩灰
  let r = 0.085;
  let g = 0.135;
  let b = 0.13;
  const n = Math.sin(x * 0.021 + z * 0.013) * 0.5 + Math.sin(x * 0.007 - z * 0.017) * 0.5;
  // 草地/苔藓
  const grass = 1 - smoothstep(70, 130, h);
  r = lerp(0.17, r, grass * 0.2);
  g = lerp(0.24, g, grass * 0.15);
  b = lerp(0.19, b, grass * 0.25);
  // 后山盆地偏暖灰绿（接 backhill 草色）
  const dbh = Math.hypot(x, z - BACKHILL_BASE_Z);
  const bh = 1 - smoothstep(50, 130, dbh);
  r = lerp(r, 0.245, bh * 0.55);
  g = lerp(g, 0.27, bh * 0.5);
  b = lerp(b, 0.185, bh * 0.5);
  // 高处岩/雪
  const rock = smoothstep(85, 170, h);
  r = lerp(r, 0.38, rock * 0.7);
  g = lerp(g, 0.4, rock * 0.7);
  b = lerp(b, 0.45, rock * 0.7);
  const snow = smoothstep(200, 238, h);
  r = lerp(r, 0.58, snow * 0.55);
  g = lerp(g, 0.6, snow * 0.55);
  b = lerp(b, 0.68, snow * 0.6);
  const k = 0.86 + n * 0.14;
  out[0] = r * k;
  out[1] = g * k;
  out[2] = b * k;
}

function buildTerrain(scene, low) {
  const nx = low ? 84 : 140;
  const nz = low ? 64 : 110;
  const x0 = -700;
  const x1 = 700;
  const z0 = -600;
  const z1 = 500;
  const cols = nx + 1;
  const rows = nz + 1;
  const pos = new Float32Array(cols * rows * 3);
  const col = new Float32Array(cols * rows * 3);
  const tmp = [0, 0, 0];
  for (let iz = 0; iz < rows; iz++) {
    const z = lerp(z0, z1, iz / nz);
    for (let ix = 0; ix < cols; ix++) {
      const x = lerp(x0, x1, ix / nx);
      const h = terrainH(x, z);
      const i = (iz * cols + ix) * 3;
      pos[i] = x;
      pos[i + 1] = h;
      pos[i + 2] = z;
      terrainColor(x, z, h, tmp);
      col[i] = tmp[0];
      col[i + 1] = tmp[1];
      col[i + 2] = tmp[2];
    }
  }
  const idx = [];
  for (let iz = 0; iz < nz; iz++) {
    for (let ix = 0; ix < nx; ix++) {
      const a = iz * cols + ix;
      const b = a + 1;
      const c = a + cols;
      const d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.96,
    metalness: 0.02,
    flatShading: true,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  scene.add(mesh);
  return mesh;
}

function buildSky(scene, low) {
  const g = new THREE.Group();
  scene.add(g);
  const skyTex = skyTexture();
  skyTex.repeat.set(3, 1);
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(2600, 32, 18),
    new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, depthWrite: false, fog: false })
  );
  g.add(dome);

  // 圆月
  const moonDir = new THREE.Vector3(-0.34, 0.33, -1).normalize();
  const moonPos = moonDir.clone().multiplyScalar(1900);
  const moon = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: moonTexture(), color: 0xf4f8ff, transparent: true, opacity: 0.96, depthWrite: false, fog: false })
  );
  moon.position.copy(moonPos);
  moon.scale.set(230, 230, 1);
  g.add(moon);
  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: glowTexture(), color: 0xbcd8ff, transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })
  );
  halo.position.copy(moonPos);
  halo.scale.set(680, 680, 1);
  g.add(halo);

  // 星
  const starN = low ? 260 : 520;
  const sp = new Float32Array(starN * 3);
  const sc = new Float32Array(starN * 3);
  let seed = 99;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < starN; i++) {
    const a = rnd() * TAU;
    const el = Math.pow(rnd(), 0.7) * Math.PI * 0.48 + 0.02;
    const r = 1900 + rnd() * 400;
    sp[i * 3] = Math.cos(a) * Math.cos(el) * r;
    sp[i * 3 + 1] = Math.sin(el) * r;
    sp[i * 3 + 2] = Math.sin(a) * Math.cos(el) * r;
    const b = 0.45 + rnd() * 0.55;
    sc[i * 3] = b * 0.82;
    sc[i * 3 + 1] = b * 0.9;
    sc[i * 3 + 2] = b;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(sc, 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ size: 3.2, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: 0.85, depthWrite: false, fog: false }));
  stars.frustumCulled = false;
  g.add(stars);

  return { group: g, dome, moon, halo, stars, moonDir };
}

function buildCloudSea(scene, low) {
  const g = new THREE.Group();
  scene.add(g);
  const tex = cloudSeaTexture();
  tex.repeat.set(7, 7);
  const sea = new THREE.Mesh(
    new THREE.PlaneGeometry(3400, 3400),
    new THREE.MeshBasicMaterial({ map: tex, color: 0x2f5266, transparent: true, opacity: 0.94, depthWrite: false, fog: true })
  );
  sea.rotation.x = -Math.PI / 2;
  sea.position.set(0, WORLD.cloudY, -50);
  sea.renderOrder = -2;
  g.add(sea);

  const cloudTex = cloudTexture();
  const puffs = [];
  const puffMat = new THREE.SpriteMaterial({ map: cloudTex, color: 0x9fc2d6, transparent: true, opacity: 0.22, depthWrite: false, fog: false });
  const n = low ? 8 : 14;
  let seed = 0x5511;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < n; i++) {
    const a = rnd() * TAU;
    const r = 430 + rnd() * 420;
    const sp = new THREE.Sprite(puffMat.clone());
    sp.position.set(Math.cos(a) * r, WORLD.cloudY + 2 + rnd() * 9, Math.sin(a) * r - 50);
    const sc = 110 + rnd() * 170;
    sp.scale.set(sc, sc * 0.3, 1);
    sp.material.opacity = 0.14 + rnd() * 0.14;
    g.add(sp);
    puffs.push({ sp, baseX: sp.position.x, ph: rnd() * 6.28 });
  }
  return { group: g, sea, tex, puffs };
}

function buildMotes(scene, low) {
  const N = low ? 80 : 150;
  const pos = new Float32Array(N * 3);
  const col = new Float32Array(N * 3);
  const items = [];
  let seed = 0x7722;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < N; i++) {
    items.push({
      x: (rnd() - 0.5) * 500,
      y: rnd() * 140,
      z: (rnd() - 0.5) * 500,
      ph: rnd() * 6.28,
      sp: 0.25 + rnd() * 0.8,
      kind: i % 4 === 0 ? 'petal' : 'mote',
      r: 0,
      g: 0,
      b: 0,
    });
  }
  for (const it of items) {
    if (it.kind === 'petal') {
      it.r = 0.95; it.g = 0.62; it.b = 0.66;
    } else {
      const warm = rnd() > 0.45;
      it.r = warm ? 1.0 : 0.62;
      it.g = warm ? 0.82 : 0.9;
      it.b = warm ? 0.48 : 1.0;
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const mat = new THREE.PointsMaterial({
    map: glowTexture(),
    size: 2.1,
    sizeAttenuation: true,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  scene.add(points);
  return { points, geo, items, pos, col };
}

export class World {
  constructor(scene, opts = {}) {
    this.scene = scene;
    this.low = !!opts.low;
    this.scene.fog = new THREE.FogExp2(NIGHT_FOG, NIGHT_FOG_DENSITY);
    this.fogColor = new THREE.Color(NIGHT_FOG);
    this.backhillFog = new THREE.Color(BACKHILL_ENV.fogColor);

    // 灯光：夜色天光 + 月光主光
    this.hemi = new THREE.HemisphereLight(0xa8ccf0, 0x101a20, 1.45);
    scene.add(this.hemi);
    this.moonLight = new THREE.DirectionalLight(0xc4dcff, 2.05);
    this.moonLight.position.set(-260, 420, -180);
    scene.add(this.moonLight);
    scene.add(this.moonLight.target);
    this.fillLight = new THREE.DirectionalLight(0x9fb8d0, 0.8);
    this.fillLight.position.set(260, 160, 420);
    scene.add(this.fillLight);
    this.ambient = new THREE.AmbientLight(0x2a3c50, 0.55);
    scene.add(this.ambient);

    this.terrain = buildTerrain(scene, this.low);
    this.sky = buildSky(scene, this.low);
    this.cloudSea = buildCloudSea(scene, this.low);
    this.farRing = buildFarRing(scene, { low: this.low });
    this.motes = buildMotes(scene, this.low);

    // 远山外的雾带
    const mist = mistTexture();
    this.mistSprites = [];
    const mistN = this.low ? 3 : 5;
    for (let i = 0; i < mistN; i++) {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: mist, color: 0x7ea2b8, transparent: true, opacity: 0.1, depthWrite: false, fog: false })
      );
      const a = (i / mistN) * TAU;
      const r = 760 + (i % 3) * 160;
      sp.position.set(Math.cos(a) * r, 12 + (i % 4) * 24, Math.sin(a) * r - 50);
      sp.scale.set(760, 170, 1);
      scene.add(sp);
      this.mistSprites.push(sp);
    }

    this.time = 0;
    this.backhillK = 0;
  }

  update(dt, time, px, pz, py) {
    this.time = time;
    // 天空跟着相机方向（视差忽略，直接置于原点已足够大）
    const c = this.cloudSea;
    c.tex.offset.x = time * 0.006;
    c.tex.offset.y = time * 0.004;
    for (const p of c.puffs) p.sp.position.x = p.baseX + Math.sin(time * 0.06 + p.ph) * 14;
    for (let i = 0; i < this.mistSprites.length; i++) {
      const sp = this.mistSprites[i];
      sp.material.opacity = 0.07 + Math.sin(time * 0.3 + i) * 0.03;
    }

    // 后山雾色/密度：与 backhill 同一套雾色 0xc8c1aa
    const d = Math.hypot(px, pz - BACKHILL_BASE_Z);
    const k = clamp(1 - smoothstep(110, 430, d), 0, 1);
    this.backhillK = k;
    // 后山一带雾色切到 backhill 同一份 0xc8c1aa（FogExp2 0.0038 按世界尺度略收）
    this.scene.fog.color.copy(this.fogColor).lerp(this.backhillFog, k);
    this.scene.fog.density = lerp(NIGHT_FOG_DENSITY, BACKHILL_FOG_DENSITY, k * 0.9);

    // 飞萤/落花
    const m = this.motes;
    const { items, pos, col } = m;
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      // 围绕玩家回收，密度始终在视野附近
      if (Math.abs(it.x - px) > 300 || Math.abs(it.z - pz) > 300) {
        it.x = px + (Math.sin(i * 12.7 + time * 0.13) * 0.5) * 260;
        it.z = pz + (Math.cos(i * 8.3 + time * 0.11) * 0.5) * 260;
        it.y = clamp(py, 6, 220) + (Math.sin(i * 3.1) * 0.5 + 0.2) * 40;
      }
      if (it.kind === 'petal') {
        it.y -= dt * it.sp * 1.7;
        it.x += Math.sin(time * 0.5 + it.ph) * dt * 1.6;
        if (it.y < terrainH(it.x, it.z) + 1) it.y += 42;
      } else {
        it.x += Math.sin(time * 0.35 + it.ph) * dt * 1.2;
        it.y += Math.sin(time * 0.8 + it.ph) * dt * 0.9;
        it.z += Math.cos(time * 0.3 + it.ph) * dt * 1.1;
      }
      pos[i * 3] = it.x;
      pos[i * 3 + 1] = it.y;
      pos[i * 3 + 2] = it.z;
      const tw = 0.55 + 0.45 * Math.sin(time * (it.kind === 'petal' ? 1.4 : 2.6) + it.ph);
      col[i * 3] = it.r * tw;
      col[i * 3 + 1] = it.g * tw;
      col[i * 3 + 2] = it.b * tw;
    }
    m.geo.attributes.position.needsUpdate = true;
    m.geo.attributes.color.needsUpdate = true;
  }
}
