/* 灵墟山 · 四锚点巨构（R-22 v2 B5）
 *   山门云阶：60 级石阶 + 14m 牌坊 + 8 盏石灯 + 石狮 + 古松 + 云海；
 *   剑冢折剑：41m 折剑（断口/锁链/剑纹）+ 8 把 8–16m 巨剑 + 碑林 20 + 八卦石台 + 残剑阵；
 *   后山：14m 三界门（心渊/剑狱/烬灯）+ 24m 心渊塔 + 深潭倒影 + 烬灯阵 + 石阵无字碑 + 远山同一套；
 *   渡劫台孤峰：240m 孤峰 + 天梯 + 雷云 + 链柱 + 天光。
 * 由 src/petal3d/anchors.js 迁入并按新规格改造；全部程序几何，不引外部资源。
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { terrainH, surfaceAt, WORLD, POOL_CENTER, clamp, lerp } from './terrain.js';
import { BACKHILL_ENV, buildBackhillBackdrop } from './farmount.js';
import { beamTexture, glowTexture, cloudTexture, runeTexture, plaqueTexture, mistTexture } from './fx.js';

const TAU = Math.PI * 2;

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function sprite(map, color, opacity, w, h, x, y, z, additive = true) {
  const sp = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map,
      color,
      transparent: true,
      opacity,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
      depthWrite: false,
      fog: false,
    })
  );
  sp.scale.set(w, h, 1);
  sp.position.set(x, y, z);
  return sp;
}

/* 批量古松：一棵树 1 树干 + 3 层树冠，用实例化压到 4 个 draw call。 */
function addPines(parent, list) {
  const n = list.length;
  if (!n) return null;
  const trunkGeo = new THREE.CylinderGeometry(0.035, 0.06, 0.55, 6);
  const coneGeo = new THREE.ConeGeometry(1, 1, 7);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x3a2a1c, roughness: 0.95, flatShading: true });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92, flatShading: true });
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, n);
  const layers = [0, 1, 2].map(() => new THREE.InstancedMesh(coneGeo, leafMat, n));
  const d = new THREE.Object3D();
  const col = new THREE.Color();
  const L = [
    [0.5, 0.5, 0.42],
    [0.72, 0.4, 0.3],
    [0.9, 0.3, 0.2],
  ];
  for (let i = 0; i < n; i++) {
    const t = list[i];
    const h = t.h || 8;
    d.position.set(t.x, (t.y || 0) + h * 0.275, t.z);
    d.rotation.set(0, 0, 0);
    d.scale.setScalar(h);
    d.updateMatrix();
    trunks.setMatrixAt(i, d.matrix);
    col.set(t.tint || 0x1e3a2a);
    for (let k = 0; k < 3; k++) {
      const [yy, hh, rr] = L[k];
      d.position.set(t.x, (t.y || 0) + h * yy, t.z);
      d.rotation.set(0, (yy * 13) % 3, 0);
      d.scale.set(h * rr, h * hh, h * rr);
      d.updateMatrix();
      layers[k].setMatrixAt(i, d.matrix);
      layers[k].setColorAt(i, col);
    }
  }
  for (const m of [trunks, ...layers]) {
    m.frustumCulled = false;
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    parent.add(m);
  }
  return trunks;
}

/* ------------------------------- 山门云阶 ------------------------------- */

function buildGateStair(root, low) {
  const X = 0;
  const Z = 332;
  const gy = terrainH(X, Z);
  const baseY = terrainH(X, Z + 42);
  const g = new THREE.Group();
  g.position.set(X, baseY, Z);
  root.add(g);

  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x9aa39a, roughness: 0.86, metalness: 0.06, flatShading: true, emissive: 0x151d20, emissiveIntensity: 0.32 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x222d33, roughness: 0.9, metalness: 0.08, flatShading: true, emissive: 0x0c1418, emissiveIntensity: 0.4 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf0cf8c, metalness: 0.62, roughness: 0.34, emissive: 0x8a5c1e, emissiveIntensity: 0.9 });
  const warmMat = new THREE.MeshBasicMaterial({ color: 0xffe2aa, transparent: true, opacity: 0.3, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });

  // 60 级石阶，自南向北抬升 26.4m（步高 0.44 / 步距 0.72）
  const N = 60;
  const stepGeo = new THREE.BoxGeometry(13, 0.56, 1.02);
  const steps = new THREE.InstancedMesh(stepGeo, stoneMat, N);
  steps.frustumCulled = false;
  const d = new THREE.Object3D();
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1);
    d.position.set(0, i * 0.44 + 0.24, 44 - i * 0.72);
    d.rotation.set(0, 0, 0);
    d.scale.set(1 - t * 0.16, 1 + t * 0.25, 1);
    d.updateMatrix();
    steps.setMatrixAt(i, d.matrix);
  }
  steps.instanceMatrix.needsUpdate = true;
  g.add(steps);

  // 阶边石栏（两道斜梁）
  for (const side of [-1, 1]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.64, 45.5), darkMat);
    rail.position.set(side * 6.6, 13.4, 22.2);
    rail.rotation.x = Math.atan2(26.4, 43.2);
    g.add(rail);
  }

  // 8 盏石灯：4 对，沿阶分布（柱/灯身实例化，光晕单独呼吸）
  const lanterns = [];
  const lampSpots = [];
  for (const i of [4, 17, 30, 43]) {
    const y = i * 0.44 + 0.5;
    const z = 44 - i * 0.72;
    for (const side of [-1, 1]) lampSpots.push({ x: side * 8.4, y, z, ph: i * 0.6 + side });
  }
  {
    const d0 = new THREE.Object3D();
    const posts = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.22, 0.34, 2.8, 6), darkMat, lampSpots.length);
    const lamps = new THREE.InstancedMesh(new THREE.BoxGeometry(0.82, 0.92, 0.82), goldMat, lampSpots.length);
    posts.frustumCulled = false;
    lamps.frustumCulled = false;
    lampSpots.forEach((s, i) => {
      d0.position.set(s.x, s.y + 1.4, s.z);
      d0.rotation.set(0, 0, 0);
      d0.scale.setScalar(1);
      d0.updateMatrix();
      posts.setMatrixAt(i, d0.matrix);
      d0.position.set(s.x, s.y + 3.2, s.z);
      d0.updateMatrix();
      lamps.setMatrixAt(i, d0.matrix);
      const halo = sprite(glowTexture(), 0xffd79a, 0.34, 5.2, 5.2, s.x, s.y + 3.2, s.z);
      g.add(halo);
      lanterns.push({ halo, ph: s.ph });
    });
    posts.instanceMatrix.needsUpdate = true;
    lamps.instanceMatrix.needsUpdate = true;
    g.add(posts, lamps);
  }

  // 石狮一对
  for (const side of [-1, 1]) {
    const lion = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.25, 2.1), stoneMat);
    body.position.y = 1.0;
    lion.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.72, 8, 6), stoneMat);
    head.position.set(0, 2.05, 0.78);
    lion.add(head);
    const mane = new THREE.Mesh(new THREE.DodecahedronGeometry(0.85, 0), darkMat);
    mane.position.set(0, 2.0, 0.42);
    mane.scale.y = 1.15;
    lion.add(mane);
    const base = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.5, 2.8), darkMat);
    base.position.y = 0.25;
    lion.add(base);
    lion.position.set(side * 7.4, baseY - terrainH(X, Z + 47) + 0.1, 47);
    lion.rotation.y = side * 0.08;
    g.add(lion);
  }

  // 古松 3 株（实例化）
  addPines(g, [
    { x: -16, y: -0.4, z: 34, h: 11, tint: 0x1c3828 },
    { x: 15.5, y: -0.3, z: 26, h: 9.5, tint: 0x21402c },
    { x: -12.5, y: -0.3, z: 8, h: 8.5, tint: 0x1c3828 },
  ]);

  // 顶部平台 + 14m 牌坊
  const topY = 26.4;
  const platform = new THREE.Mesh(new THREE.BoxGeometry(24, 1.4, 14), darkMat);
  platform.position.set(0, topY - 0.1, -9.5);
  g.add(platform);
  const plat2 = new THREE.Mesh(new THREE.BoxGeometry(20, 0.7, 11), stoneMat);
  plat2.position.set(0, topY + 0.7, -9.5);
  g.add(plat2);

  const gate = new THREE.Group();
  gate.position.set(0, topY + 0.5, -10);
  g.add(gate);
  // 14m：柱高 11m + 三层额枋 + 飞檐 2.2m
  for (const side of [-1, 1]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.5, 11, 1.5), darkMat);
    pillar.position.set(side * 5.6, 5.5, 0);
    gate.add(pillar);
    const base = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.1, 2.4), stoneMat);
    base.position.set(side * 5.6, 0.55, 0);
    gate.add(base);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.7, 2.2), stoneMat);
    cap.position.set(side * 5.6, 11.2, 0);
    gate.add(cap);
    // 侧柱
    const sp = new THREE.Mesh(new THREE.BoxGeometry(0.9, 8.2, 0.9), darkMat);
    sp.position.set(side * 8.6, 4.1, 0);
    gate.add(sp);
  }
  const beam1 = new THREE.Mesh(new THREE.BoxGeometry(19.2, 1.25, 1.7), darkMat);
  beam1.position.set(0, 9.1, 0);
  gate.add(beam1);
  const beam2 = new THREE.Mesh(new THREE.BoxGeometry(16.4, 0.9, 1.5), darkMat);
  beam2.position.set(0, 10.5, 0);
  gate.add(beam2);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(12.8, 2.4, 4), darkMat);
  roof.rotation.y = Math.PI / 4;
  roof.scale.z = 0.42;
  roof.position.set(0, 12.6, 0);
  gate.add(roof);
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(15.5, 0.5, 0.8), stoneMat);
  ridge.position.set(0, 13.8, 0);
  gate.add(ridge);
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.46, 10, 8), goldMat);
  orb.position.set(0, 14.25, 0);
  gate.add(orb);
  // 匾额「灵墟」
  const plaque = new THREE.Mesh(
    new THREE.PlaneGeometry(3.6, 1.35),
    new THREE.MeshBasicMaterial({ map: plaqueTexture('灵墟', '#f4d998', '#11181b'), transparent: true, fog: false })
  );
  plaque.position.set(0, 8.7, 0.92);
  gate.add(plaque);
  // 门洞暖光
  const opening = new THREE.Mesh(new THREE.PlaneGeometry(9.2, 7.4), warmMat);
  opening.position.set(0, 4.1, 0.72);
  gate.add(opening);
  for (const side of [-1, 1]) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.36, 8.4, 0.36), goldMat);
    strip.position.set(side * 5.6, 5.4, 0.94);
    gate.add(strip);
  }
  const halo = sprite(glowTexture(), 0xffe0a0, 0.32, 36, 42, 0, 7.5, -1);
  gate.add(halo);
  const beamSp = sprite(beamTexture(), 0xffe2aa, 0.22, 10, 120, 0, 46, -4);
  g.add(beamSp);

  // 云带
  const cloudTex = cloudTexture();
  const cloudMat = new THREE.SpriteMaterial({ map: cloudTex, color: 0xe8f2f6, transparent: true, opacity: 0.24, depthWrite: false, fog: false });
  const clouds = [];
  const cloudN = low ? 5 : 9;
  for (let i = 0; i < cloudN; i++) {
    const t = i / (cloudN - 1);
    const sp = new THREE.Sprite(cloudMat);
    const side = i % 2 ? 1 : -1;
    sp.position.set(side * (13 + (i % 4) * 5), t * 28 - 1 + (i % 3) * 0.7, 46 - t * 52 + side * 4);
    const sc = 18 + (i % 4) * 7;
    sp.scale.set(sc, sc * 0.34, 1);
    g.add(sp);
    clouds.push({ sp, baseX: sp.position.x, ph: i * 1.4 });
  }
  // 底部云海
  const cloudSeaMat = new THREE.SpriteMaterial({ map: cloudTex, color: 0xcfe2ea, transparent: true, opacity: 0.2, depthWrite: false, fog: false });
  for (let i = 0; i < 3; i++) {
    const sp = new THREE.Sprite(cloudSeaMat);
    sp.position.set((i - 1) * 34, 2 + (i % 2) * 2, 54);
    sp.scale.set(70, 20, 1);
    g.add(sp);
  }

  return {
    id: 'gate',
    name: '山门云阶',
    x: X,
    z: Z,
    gy,
    group: g,
    clouds,
    halo,
    beamSp,
    lanterns,
    top: new THREE.Vector3(X, baseY + topY + 8, Z - 10),
  };
}

/* ------------------------------- 剑冢折剑 ------------------------------- */

function swordMesh(len, width, mat) {
  const g = new THREE.Group();
  const blade = new THREE.Mesh(new THREE.ConeGeometry(width * 0.5, len, 4), mat);
  blade.rotation.x = Math.PI;
  blade.rotation.y = Math.PI / 4;
  blade.scale.z = 0.32;
  blade.position.y = len * 0.5;
  g.add(blade);
  const guard = new THREE.Mesh(new THREE.BoxGeometry(width * 1.5, 0.42, 0.5), mat);
  guard.position.y = len + 0.1;
  g.add(guard);
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, len * 0.24, 5), mat);
  grip.position.y = len + 0.3 + len * 0.12;
  g.add(grip);
  return g;
}

function buildSwordTomb(root, low) {
  const X = 0;
  const Z = 30;
  const gy = terrainH(X, Z);
  const g = new THREE.Group();
  g.position.set(X, gy, Z);
  root.add(g);

  const steel = new THREE.MeshStandardMaterial({ color: 0x91a7ba, roughness: 0.36, metalness: 0.76, emissive: 0x1c3040, emissiveIntensity: 0.55, flatShading: true });
  const giantSteel = new THREE.MeshStandardMaterial({ color: 0x8198ab, roughness: 0.4, metalness: 0.72, emissive: 0x162838, emissiveIntensity: 0.55, flatShading: true });
  const dark = new THREE.MeshStandardMaterial({ color: 0x1b242a, roughness: 0.94, flatShading: true });
  const stone = new THREE.MeshStandardMaterial({ color: 0x7d8078, roughness: 0.95, flatShading: true });
  const runeMat = new THREE.MeshBasicMaterial({ color: 0xa9e2ff, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });

  // 八卦石台
  const altar = new THREE.Mesh(new THREE.CylinderGeometry(17, 18.5, 1.3, 8), dark);
  altar.position.y = 0.55;
  altar.rotation.y = Math.PI / 8;
  g.add(altar);
  const altarTop = new THREE.Mesh(new THREE.CylinderGeometry(13.2, 14.2, 0.5, 8), stone);
  altarTop.position.y = 1.42;
  altarTop.rotation.y = Math.PI / 8;
  g.add(altarTop);
  const runeTex = runeTexture();
  const runeRing = new THREE.Mesh(
    new THREE.RingGeometry(5.5, 12.8, 48),
    new THREE.MeshBasicMaterial({ map: runeTex, color: 0x9fd8ff, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })
  );
  runeRing.rotation.x = -Math.PI / 2;
  runeRing.position.y = 1.74;
  g.add(runeRing);
  {
    const barMat = new THREE.MeshStandardMaterial({ color: 0xd8c08a, roughness: 0.45, metalness: 0.5, emissive: 0x3a2a12, emissiveIntensity: 0.6 });
    const bars = new THREE.InstancedMesh(new THREE.BoxGeometry(2.2, 0.16, 0.42), barMat, 24);
    bars.frustumCulled = false;
    const baseM = new THREE.Matrix4();
    const localM = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const up = new THREE.Vector3(0, 1, 0);
    let bi = 0;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      q.setFromAxisAngle(up, -a);
      baseM.compose(new THREE.Vector3(Math.cos(a) * 14.6, 1.65, Math.sin(a) * 14.6), q, new THREE.Vector3(1, 1, 1));
      for (let j = 0; j < 3; j++) {
        localM.makeTranslation(0, 0, (j - 1) * 0.72);
        const m = baseM.clone().multiply(localM);
        bars.setMatrixAt(bi++, m);
      }
    }
    bars.instanceMatrix.needsUpdate = true;
    g.add(bars);
  }

  // 中央 41m 折剑（尖埋土中，断口朝上）
  const giant = new THREE.Group();
  giant.position.set(0, 1.6, 0);
  giant.rotation.set(0.05, 0.25, -0.075);
  g.add(giant);

  const bladeGeo = new THREE.CylinderGeometry(4.1, 1.35, 31.5, 4);
  bladeGeo.rotateY(Math.PI / 4);
  bladeGeo.scale(1, 1, 0.34);
  const blade = new THREE.Mesh(bladeGeo, giantSteel);
  blade.position.y = 15.75;
  giant.add(blade);
  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.72, 27, 0.85), steel);
  spine.position.set(0, 15.2, 1.15);
  giant.add(spine);
  // 断口残锋（至 41m）
  const tipA = new THREE.Mesh(new THREE.ConeGeometry(2.0, 9, 4), giantSteel);
  tipA.position.set(-1.15, 35.6, 0);
  tipA.rotation.z = 0.28;
  giant.add(tipA);
  const tipB = new THREE.Mesh(new THREE.ConeGeometry(1.45, 6.2, 4), giantSteel);
  tipB.position.set(1.75, 34.2, 0);
  tipB.rotation.z = -0.4;
  giant.add(tipB);
  const breakMat = new THREE.MeshStandardMaterial({ color: 0x0f171e, roughness: 1, flatShading: true });
  const breakBar = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.95, 1.9), breakMat);
  breakBar.position.set(0.15, 32.3, 0);
  breakBar.rotation.z = -0.1;
  giant.add(breakBar);
  // 剑纹
  const crack = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 23), runeMat);
  crack.position.set(0, 17.5, 1.34);
  giant.add(crack);
  const crack2 = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 16), runeMat);
  crack2.position.set(0.15, 15.5, -1.34);
  crack2.rotation.y = Math.PI;
  giant.add(crack2);
  // 基座碎石（实例化）
  {
    const rocks = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), dark, 7);
    rocks.frustumCulled = false;
    const rd = new THREE.Object3D();
    for (let i = 0; i < 7; i++) {
      const a = i * 0.92;
      const rr = 2.0 + (i % 3) * 0.7;
      rd.position.set(Math.cos(a) * (4.6 + (i % 2) * 1.8), 0.8, Math.sin(a) * (4.6 + (i % 2) * 1.8));
      rd.rotation.set(a, a * 1.7, a * 0.6);
      rd.scale.set(rr, rr * 0.7, rr);
      rd.updateMatrix();
      rocks.setMatrixAt(i, rd.matrix);
    }
    rocks.instanceMatrix.needsUpdate = true;
    giant.add(rocks);
  }

  // 锁链：4 条从断口拉向四角石桩（实例化链节）
  const chainMat = new THREE.MeshStandardMaterial({ color: 0x39434a, roughness: 0.7, metalness: 0.6, flatShading: true });
  const chainGeo = new THREE.BoxGeometry(0.34, 0.34, 0.95);
  const chainN = 4 * 12;
  const chains = new THREE.InstancedMesh(chainGeo, chainMat, chainN);
  chains.frustumCulled = false;
  {
    const cd = new THREE.Object3D();
    let ci = 0;
    for (let k = 0; k < 4; k++) {
      const a = k * (Math.PI / 2) + Math.PI / 4;
      const ax = Math.cos(a) * 22;
      const az = Math.sin(a) * 22;
      const ay = 1.8;
      const p0 = new THREE.Vector3(Math.cos(a) * 2.6, 35.2, Math.sin(a) * 2.6);
      const p1 = new THREE.Vector3(ax, ay, az);
      for (let j = 0; j < 12; j++) {
        const t = (j + 0.5) / 12;
        const x = lerp(p0.x, p1.x, t);
        const z = lerp(p0.z, p1.z, t);
        const sag = Math.sin(t * Math.PI) * 4.2;
        const y = lerp(p0.y, p1.y, t) - sag;
        cd.position.set(x, y, z);
        cd.lookAt(p1.x, p1.y, p1.z);
        cd.updateMatrix();
        chains.setMatrixAt(ci++, cd.matrix);
      }
    }
    chains.instanceMatrix.needsUpdate = true;
    g.add(chains);
  }
  // 四角石桩（实例化）
  {
    const posts = new THREE.InstancedMesh(new THREE.CylinderGeometry(1.1, 1.5, 4.4, 6), stone, 4);
    posts.frustumCulled = false;
    const pd = new THREE.Object3D();
    for (let k = 0; k < 4; k++) {
      const a = k * (Math.PI / 2) + Math.PI / 4;
      pd.position.set(Math.cos(a) * 22, 2.1, Math.sin(a) * 22);
      pd.rotation.set(0, 0, 0);
      pd.scale.setScalar(1);
      pd.updateMatrix();
      posts.setMatrixAt(k, pd.matrix);
    }
    posts.instanceMatrix.needsUpdate = true;
    g.add(posts);
  }

  // 悬浮残片
  const shards = [];
  for (let i = 0; i < 8; i++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.5 + (i % 3) * 0.25, 3.4 + (i % 4) * 1.3, 0.26), steel);
    g.add(m);
    shards.push({ m, a: i * 0.8, r: 8 + (i % 4) * 3.4, y: 22 + (i % 5) * 4.2, spd: 0.1 + (i % 3) * 0.05 });
  }

  // 8 把 8–16m 巨剑（合并成一个静态网格）
  {
    const bigN = 8;
    const geos = [];
    const eul = new THREE.Euler();
    const q = new THREE.Quaternion();
    const baseM = new THREE.Matrix4();
    const one = new THREE.Vector3(1, 1, 1);
    for (let i = 0; i < bigN; i++) {
      const a = (i / bigN) * TAU + 0.35;
      const r = 25 + (i % 3) * 6;
      const len = 8 + (i % 5) * 2;
      const width = 2.2 + (i % 3) * 0.5;
      eul.set((i % 2 ? 1 : -1) * 0.12, a + 0.4, (i % 3 - 1) * 0.1);
      q.setFromEuler(eul);
      baseM.compose(new THREE.Vector3(Math.cos(a) * r, 0.6, Math.sin(a) * r), q, one);
      const blade = new THREE.ConeGeometry(width * 0.5, len, 4);
      blade.rotateX(Math.PI);
      blade.rotateY(Math.PI / 4);
      blade.scale(1, 1, 0.32);
      blade.translate(0, len * 0.5, 0);
      blade.applyMatrix4(baseM);
      geos.push(blade);
      const guard = new THREE.BoxGeometry(width * 1.5, 0.42, 0.5).translate(0, len + 0.1, 0);
      guard.applyMatrix4(baseM);
      geos.push(guard);
      const grip = new THREE.CylinderGeometry(0.12, 0.16, len * 0.24, 5).translate(0, len + 0.3 + len * 0.12, 0);
      grip.applyMatrix4(baseM);
      geos.push(grip);
    }
    const bigMesh = new THREE.Mesh(mergeGeometries(geos), giantSteel);
    bigMesh.frustumCulled = false;
    g.add(bigMesh);
  }

  // 碑林 20 块
  const steleGeo = new THREE.BoxGeometry(1.7, 3.3, 0.5);
  const steles = new THREE.InstancedMesh(steleGeo, stone, low ? 12 : 20);
  steles.frustumCulled = false;
  {
    const rnd = seeded(726);
    const sd = new THREE.Object3D();
    const cnt = low ? 12 : 20;
    for (let i = 0; i < cnt; i++) {
      const a = (i / cnt) * TAU + 0.2;
      const r = 17 + (i % 4) * 9 + rnd() * 4;
      sd.position.set(Math.cos(a) * r, 1.65, Math.sin(a) * r);
      sd.rotation.set((rnd() - 0.5) * 0.12, a + Math.PI / 2 + (rnd() - 0.5) * 0.4, (rnd() - 0.5) * 0.08);
      sd.scale.set(1, 0.8 + rnd() * 0.45, 1);
      sd.updateMatrix();
      steles.setMatrixAt(i, sd.matrix);
    }
    steles.instanceMatrix.needsUpdate = true;
    g.add(steles);
  }

  // 残剑阵：1280 口插地残剑
  const swordGeo = mergeGeometries([
    new THREE.ConeGeometry(0.09, 2.3, 4).rotateX(Math.PI),
    new THREE.BoxGeometry(0.58, 0.12, 0.14).translate(0, 0.78, 0),
    new THREE.CylinderGeometry(0.05, 0.06, 0.62, 5).translate(0, 1.15, 0),
  ]);
  const NS = low ? 500 : 1280;
  const swords = new THREE.InstancedMesh(swordGeo, steel, NS);
  swords.frustumCulled = false;
  {
    const rnd = seeded(731);
    const sd = new THREE.Object3D();
    const col = new THREE.Color();
    let n = 0;
    while (n < NS) {
      const a = rnd() * TAU;
      const r = 14 + Math.pow(rnd(), 0.62) * 76;
      const lx = Math.sin(a) * r;
      const lz = Math.cos(a) * r;
      if (r < 19 && Math.abs(lx) < 7) continue;
      const s = 0.7 + Math.pow(rnd(), 1.4) * 2.1;
      const ly = terrainH(X + lx, Z + lz) - gy;
      sd.position.set(lx, ly + 0.55 * s, lz);
      sd.rotation.set((rnd() - 0.5) * 0.55, rnd() * 6.28, (rnd() - 0.5) * 0.55);
      sd.scale.set(0.8 + rnd() * 0.5, s, 0.8 + rnd() * 0.5);
      sd.updateMatrix();
      swords.setMatrixAt(n, sd.matrix);
      col.setHSL(0.56, 0.12 + rnd() * 0.2, 0.3 + rnd() * 0.4);
      swords.setColorAt(n, col);
      n++;
    }
    swords.instanceMatrix.needsUpdate = true;
    if (swords.instanceColor) swords.instanceColor.needsUpdate = true;
    g.add(swords);
  }

  // 风铃/残旗 4 组
  const flagMat = new THREE.MeshStandardMaterial({ color: 0x5a3b3b, roughness: 0.9, side: THREE.DoubleSide, flatShading: true });
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x2c2620, roughness: 0.9 });
  const flags = [];
  {
    const poles = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.14, 0.2, 7.2, 5), poleMat, 4);
    poles.frustumCulled = false;
    const fd = new THREE.Object3D();
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + 0.9;
      const px = Math.cos(a) * 20;
      const pz = Math.sin(a) * 20;
      fd.position.set(px, 3.8, pz);
      fd.rotation.set(0, 0, 0);
      fd.scale.setScalar(1);
      fd.updateMatrix();
      poles.setMatrixAt(i, fd.matrix);
      const flag = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.5, 3, 1), flagMat);
      flag.position.set(px + Math.cos(a + 1.2) * 1.2, 6.2, pz + Math.sin(a + 1.2) * 1.2);
      flag.rotation.y = -a;
      g.add(flag);
      flags.push({ flag, ph: i * 1.3 });
    }
    poles.instanceMatrix.needsUpdate = true;
    g.add(poles);
  }

  // 冷蓝微光 / 光柱 / 低鸣
  const glowTex = glowTexture();
  const glowSp = sprite(glowTex, 0x9fd8ff, 0.13, 74, 104, 0, 28, 0);
  g.add(glowSp);
  const beamSp = sprite(beamTexture(), 0xa9dcff, 0.17, 12, 150, 0, 78, 0);
  g.add(beamSp);

  return {
    id: 'sword',
    name: '剑冢折剑',
    x: X,
    z: Z,
    gy,
    group: g,
    giant,
    shards,
    swords,
    steles,
    flags,
    glowSp,
    beamSp,
    runeMat,
    runeRing,
    hum: 0,
  };
}

/* ------------------------------- 后山 ------------------------------- */

function buildTower(low) {
  const g = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x8d8474, roughness: 0.86, flatShading: true, emissive: 0x1a1510, emissiveIntensity: 0.25 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x25313a, roughness: 0.72, flatShading: true, emissive: 0x0d151a, emissiveIntensity: 0.35 });
  const glowMat = new THREE.MeshBasicMaterial({ color: 0xffcf86, transparent: true, opacity: 0.68, side: THREE.DoubleSide, fog: false });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe8c482, metalness: 0.6, roughness: 0.34, emissive: 0x7a521c, emissiveIntensity: 0.8 });

  // 按材质合并成 4 个网格（塔 + 倒影只占 8 个 draw call）
  const acc = { stone: [], roof: [], glow: [], gold: [] };
  const push = (key, geo, x, y, z, rotY = 0) => {
    const gg = geo.clone();
    if (rotY) gg.rotateY(rotY);
    gg.translate(x, y, z);
    acc[key].push(gg);
  };
  push('stone', new THREE.CylinderGeometry(4.5, 5.3, 1.6, 8), 0, 0.8, 0);
  push('gold', new THREE.TorusGeometry(4.7, 0.38, 6, 24).rotateX(Math.PI / 2), 0, 1.62, 0);

  let y = 1.6;
  const tiers = 6;
  for (let i = 0; i < tiers; i++) {
    const r = 2.95 - i * 0.28;
    const h = 2.68 - i * 0.1;
    push('stone', new THREE.CylinderGeometry(r, r * 1.05, h, 8), 0, y + h / 2, 0);
    push('glow', new THREE.CylinderGeometry(r * 0.99, r * 0.99, h * 0.26, 8, 1, true), 0, y + h * 0.56, 0);
    push('roof', new THREE.ConeGeometry(r + 1.6, 0.86, 8), 0, y + h + 0.26, 0, Math.PI / 8);
    y += h + 0.56;
  }
  push('roof', new THREE.CylinderGeometry(1.55, 1.95, 1.25, 8), 0, y + 0.62, 0);
  y += 1.25;
  push('gold', new THREE.ConeGeometry(0.6, 2.7, 6), 0, y + 1.35, 0);
  push('gold', new THREE.SphereGeometry(0.42, 10, 8), 0, y + 2.8, 0);
  y += 2.8;

  const mats = { stone: stoneMat, roof: roofMat, glow: glowMat, gold: goldMat };
  const meshes = {};
  for (const k of Object.keys(acc)) {
    if (!acc[k].length) continue;
    const mesh = new THREE.Mesh(mergeGeometries(acc[k]), mats[k]);
    mesh.frustumCulled = false;
    g.add(mesh);
    meshes[k] = mesh;
  }
  const s = 24 / Math.max(1, y);
  g.scale.setScalar(s);
  return { group: g, bands: [{ m: meshes.glow, ph: 0 }], totalHeight: 24 };
}

function buildBackhill(root, low) {
  const X = 0;
  const Z = -300;
  const gy = terrainH(X, Z);
  const g = new THREE.Group();
  g.position.set(X, gy, Z);
  root.add(g);

  const stone = new THREE.MeshStandardMaterial({ color: 0x8f8b7d, roughness: 0.92, flatShading: true });
  const dark = new THREE.MeshStandardMaterial({ color: 0x222a2d, roughness: 0.88, flatShading: true });
  const gold = new THREE.MeshStandardMaterial({ color: 0xe8c482, metalness: 0.6, roughness: 0.36, emissive: 0x7a521c, emissiveIntensity: 0.8 });
  const warm = 0xffb066;
  const cool = 0x9fb8ff;
  const jade = 0x8fe8cf;

  /* ---------- 三界门 14m（心渊 / 剑狱 / 烬灯） ---------- */
  const gate = new THREE.Group();
  gate.position.set(0, 0.1, 32);
  g.add(gate);
  const pillarHs = 10.2;
  const xs = [-9.2, -3.1, 3.1, 9.2];
  for (const x of xs) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(1.15, pillarHs, 1.35), dark);
    col.position.set(x, pillarHs / 2, 0);
    gate.add(col);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.0, 2.1), stone);
    foot.position.set(x, 0.5, 0);
    gate.add(foot);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.0, 1.8), stone);
    cap.position.set(x, pillarHs + 0.4, 0);
    gate.add(cap);
  }
  // 额枋与飞檐（总高 14m）
  const lintel1 = new THREE.Mesh(new THREE.BoxGeometry(21.4, 1.35, 2.0), dark);
  lintel1.position.set(0, 10.7, 0);
  gate.add(lintel1);
  const lintel2 = new THREE.Mesh(new THREE.BoxGeometry(18.6, 0.85, 1.6), dark);
  lintel2.position.set(0, 11.85, 0);
  gate.add(lintel2);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(15.6, 2.5, 4), dark);
  roof.rotation.y = Math.PI / 4;
  roof.scale.z = 0.34;
  roof.position.set(0, 13.45, 0);
  gate.add(roof);
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(18.8, 0.42, 0.9), stone);
  ridge.position.set(0, 14.45, 0);
  gate.add(ridge);
  const sill = new THREE.Mesh(new THREE.BoxGeometry(23, 0.9, 5.2), stone);
  sill.position.set(0, 0.45, 1.2);
  gate.add(sill);
  // 阶前石灯 6 盏（柱/灯身实例化）
  const warmLights = [];
  {
    const spots = [];
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        spots.push({ x: side * (11.8 - i * 0.6), z: 3.4 + i * 2.6, ph: i * 0.8 + side });
      }
    }
    const lampMat = new THREE.MeshBasicMaterial({ color: 0xffd492 });
    const posts = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.2, 0.3, 2.6, 6), dark, spots.length);
    const lamps = new THREE.InstancedMesh(new THREE.BoxGeometry(0.7, 0.8, 0.7), lampMat, spots.length);
    posts.frustumCulled = false;
    lamps.frustumCulled = false;
    const gd = new THREE.Object3D();
    spots.forEach((s, idx) => {
      gd.position.set(s.x, 1.3, s.z);
      gd.rotation.set(0, 0, 0);
      gd.scale.setScalar(1);
      gd.updateMatrix();
      posts.setMatrixAt(idx, gd.matrix);
      gd.position.set(s.x, 3.1, s.z);
      gd.updateMatrix();
      lamps.setMatrixAt(idx, gd.matrix);
      const halo = sprite(glowTexture(), 0xffd18a, 0.32, 5.4, 5.4, s.x, 3.1, s.z);
      gate.add(halo);
      warmLights.push({ halo, ph: s.ph });
    });
    posts.instanceMatrix.needsUpdate = true;
    lamps.instanceMatrix.needsUpdate = true;
    gate.add(posts, lamps);
  }

  // 三门光幕与匾额
  const gateDefs = [
    { name: '心渊', color: jade, x: -6.15, z: 31.8, plaque: '#9ff0da', veil: 0.16 },
    { name: '剑狱', color: cool, x: 0, z: 31.8, plaque: '#b8ccff', veil: 0.14 },
    { name: '烬灯', color: warm, x: 6.15, z: 31.8, plaque: '#ffd08a', veil: 0.17 },
  ];
  const gateFrames = [];
  for (let i = 0; i < gateDefs.length; i++) {
    const def = gateDefs[i];
    const c = new THREE.Color(def.color);
    const veilMat = new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: def.veil, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
    const veil = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 8.8), veilMat);
    veil.position.set(def.x, 5.6, 31.9);
    g.add(veil);
    const plaqueMat = new THREE.MeshBasicMaterial({ map: plaqueTexture(def.name, def.plaque, '#12181a'), transparent: true, fog: false });
    const plaque = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.2), plaqueMat);
    plaque.position.set(def.x, 10.05, 32.85);
    g.add(plaque);
    const halo = sprite(glowTexture(), c, 0.24, 20, 16, def.x, 5.4, 31.4);
    g.add(halo);
    const mists = [];
    for (let k = 0; k < (low ? 1 : 2); k++) {
      const sp = sprite(cloudTexture(), c, 0.12, 18 + k * 5, 7 + k, def.x - 2 + k * 2.4, 2.8 + k * 3.0, 30.8 + k * 0.5, false);
      sp.material.blending = THREE.NormalBlending;
      g.add(sp);
      mists.push({ sp, ph: k * 1.4 + i });
    }
    gateFrames.push({ def, veil, veilMat, halo, mists, col: c });
  }

  /* ---------- 深潭 + 24m 心渊塔 ---------- */
  const waterLocalY = WORLD.waterY - gy; // ≈ -3.2
  const towerZ = -36;
  const poolCenter = new THREE.Vector3(0, 0, towerZ);
  // 塔基小岛岩
  const islandY = 10.2 - gy;
  const islandRock = new THREE.Mesh(new THREE.CylinderGeometry(6.6, 8.4, 2.6, 9), new THREE.MeshStandardMaterial({ color: 0x4a514f, roughness: 0.96, flatShading: true }));
  islandRock.position.set(0, islandY - 1.35, towerZ);
  g.add(islandRock);

  const tower = buildTower(low);
  tower.group.position.set(0, islandY, towerZ);
  g.add(tower.group);

  // 水面
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x0b2834,
    roughness: 0.16,
    metalness: 0.58,
    transparent: true,
    opacity: 0.66,
    depthWrite: false,
    emissive: 0x061018,
    emissiveIntensity: 0.35,
  });
  const water = new THREE.Mesh(new THREE.CircleGeometry(POOL_CENTER.r - 2, 44), waterMat);
  water.rotation.x = -Math.PI / 2;
  water.position.set(0, waterLocalY + 0.02, towerZ);
  water.renderOrder = 3;
  g.add(water);
  // 倒影：镜像一份塔，半透明压在水下
  const refl = tower.group.clone(true);
  refl.traverse((o) => {
    if (o.isMesh && o.material) {
      const m = o.material.clone();
      m.transparent = true;
      m.opacity = Math.min(0.42, (m.opacity ?? 1) * 0.4);
      m.depthWrite = false;
      o.material = m;
    }
    if (o.isSprite) o.visible = false;
  });
  // 塔高 24m，潭深约 5.6m：把倒影压到潭深内，整座倒塔都能在水下看见
  refl.position.set(0, waterLocalY - 0.12, towerZ);
  refl.scale.y = -tower.group.scale.y * 0.24;
  refl.renderOrder = 2;
  g.add(refl);
  // 涟漪
  const ripples = [];
  for (let i = 0; i < 3; i++) {
    const rm = new THREE.Mesh(
      new THREE.RingGeometry(0.86, 1.0, 48).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0x9fe0e8, transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })
    );
    rm.position.set(0, waterLocalY + 0.06, towerZ);
    g.add(rm);
    ripples.push({ m: rm, ph: i * 2.1 });
  }
  // 水面月光/塔灯反光
  const glints = [];
  for (let i = 0; i < 3; i++) {
    const sp = sprite(glowTexture(), i % 2 ? 0xffc87a : 0x9fe0e8, 0.24, 8 + i * 2.2, 1.4, (i - 1) * 6, waterLocalY + 0.25, towerZ + 4 + i * 2.5);
    g.add(sp);
    glints.push({ sp, ph: i * 1.1 });
  }

  /* ---------- 雾林古树 / 灵芝 / 烬灯阵 / 石阵无字碑 ---------- */
  const treePos = [
    [-24, 16, 9], [23, 14, 8], [-29, -4, 10], [27, -6, 9.5],
    [-23, -18, 8.5], [24, -20, 9.5], [-15, 6, 7.5], [16, 4, 8],
    [-38, 12, 10.5], [36, 10, 9], [-34, -24, 9], [33, -26, 10],
  ];
  const treeSpecs = treePos.map(([lx, lz, hh], i) => ({
    x: lx,
    y: terrainH(X + lx, Z + lz) - gy,
    z: lz,
    h: hh,
    tint: i % 3 ? 0x1d3a2c : 0x24412e,
  }));
  const trees = addPines(g, treeSpecs);
  // 灵芝（实例化：一盏盖 + 一根茎）
  const lingzhi = (() => {
    const caps = [];
    const rndL = seeded(0x1157);
    for (let i = 0; i < 14; i++) {
      const a = rndL() * TAU;
      const r = 18 + rndL() * 26;
      const lx = Math.cos(a) * r;
      const lz = Math.sin(a) * r;
      if (Math.hypot(lx, lz + 36) < 34) continue;
      if (Math.abs(lx) < 12 && lz > 22) continue;
      caps.push({ lx, lz, wy: terrainH(X + lx, Z + lz) - gy, r: 0.32 + rndL() * 0.2 });
    }
    const capMat = new THREE.MeshStandardMaterial({ color: 0xd98a5a, emissive: 0x6a2a12, emissiveIntensity: 0.8, roughness: 0.7 });
    const stemMat = new THREE.MeshStandardMaterial({ color: 0xe0d6bd, roughness: 0.9 });
    const cm = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 7, 5), capMat, Math.max(1, caps.length));
    const sm = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.08, 0.11, 0.34, 5), stemMat, Math.max(1, caps.length));
    cm.frustumCulled = false;
    sm.frustumCulled = false;
    const ld = new THREE.Object3D();
    caps.forEach((c, i) => {
      ld.position.set(c.lx, c.wy + 0.28, c.lz);
      ld.rotation.set(0, 0, 0);
      ld.scale.set(c.r, c.r * 0.45, c.r);
      ld.updateMatrix();
      cm.setMatrixAt(i, ld.matrix);
      ld.position.set(c.lx, c.wy + 0.17, c.lz);
      ld.scale.setScalar(1);
      ld.updateMatrix();
      sm.setMatrixAt(i, ld.matrix);
    });
    cm.count = caps.length;
    sm.count = caps.length;
    cm.instanceMatrix.needsUpdate = true;
    sm.instanceMatrix.needsUpdate = true;
    g.add(cm, sm);
    return cm;
  })();

  // 烬灯阵：9 盏环绕（柱/灯身实例化；光晕单独呼吸）
  const lampArrayCenter = { x: 18, z: 14 };
  const arrayLambs = [];
  {
    const spots = [];
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU;
      const r = 4.6 + (i % 2) * 1.2;
      const lx = lampArrayCenter.x + Math.cos(a) * r;
      const lz = lampArrayCenter.z + Math.sin(a) * r;
      spots.push({ x: lx, z: lz, wy: terrainH(X + lx, Z + lz) - gy, ph: i * 0.7 });
    }
    const posts = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.16, 0.24, 2.1, 6), dark, spots.length);
    const lamps = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.36, 0.42, 0.68, 6), new THREE.MeshBasicMaterial({ color: 0xffc27a }), spots.length);
    posts.frustumCulled = false;
    lamps.frustumCulled = false;
    const ad = new THREE.Object3D();
    spots.forEach((s, i) => {
      ad.position.set(s.x, s.wy + 1.05, s.z);
      ad.rotation.set(0, 0, 0);
      ad.scale.setScalar(1);
      ad.updateMatrix();
      posts.setMatrixAt(i, ad.matrix);
      ad.position.set(s.x, s.wy + 2.35, s.z);
      ad.updateMatrix();
      lamps.setMatrixAt(i, ad.matrix);
      const halo = sprite(glowTexture(), 0xffb86a, 0.3, 4.6, 4.6, s.x, s.wy + 2.4, s.z);
      g.add(halo);
      arrayLambs.push({ halo, ph: s.ph });
    });
    posts.instanceMatrix.needsUpdate = true;
    lamps.instanceMatrix.needsUpdate = true;
    g.add(posts, lamps);
  }
  const brazier = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.5, 1.7, 8), stone);
  brazier.position.set(lampArrayCenter.x, 0.9, lampArrayCenter.z);
  g.add(brazier);
  const braHalo = sprite(glowTexture(), 0xffb060, 0.36, 9, 7, lampArrayCenter.x, 2.2, lampArrayCenter.z);
  g.add(braHalo);

  // 深处石阵 + 无字碑
  const stoneCircle = { x: -27, z: -8 };
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    const lx = stoneCircle.x + Math.cos(a) * 7.5;
    const lz = stoneCircle.z + Math.sin(a) * 7.5;
    const wy = terrainH(X + lx, Z + lz) - gy;
    const st = new THREE.Mesh(new THREE.BoxGeometry(1.5, 3.6 + (i % 2) * 0.9, 0.85), stone);
    st.position.set(lx, wy + 1.8, lz);
    st.rotation.y = -a + Math.PI / 2;
    st.rotation.z = (i % 2 ? 1 : -1) * 0.04;
    g.add(st);
  }
  const blankStele = new THREE.Mesh(new THREE.BoxGeometry(2.4, 5.2, 0.7), dark);
  blankStele.position.set(stoneCircle.x, 2.7, stoneCircle.z);
  g.add(blankStele);
  const blankGlow = sprite(glowTexture(), 0xa9e2ff, 0.16, 8, 10, stoneCircle.x, 3.4, stoneCircle.z + 0.6);
  g.add(blankGlow);

  // 后山远景：与 backhill 同规格的远山/林线/中崖/云海/细瀑
  const backdrop = buildBackhillBackdrop(root, gy, { low });

  return {
    id: 'backhill',
    name: '后山三界门',
    x: X,
    z: Z,
    gy,
    waterLocalY,
    towerZ,
    group: g,
    gate,
    gateFrames,
    tower,
    reflection: refl,
    water,
    ripples,
    glints,
    warmLights,
    arrayLambs,
    braHalo,
    backdrop,
    trees,
    lingzhi,
  };
}

/* ------------------------------- 渡劫台孤峰 ------------------------------- */

function buildTribulation(root, low) {
  const X = 300;
  const Z = -460;
  const gy = 240;
  const g = new THREE.Group();
  g.position.set(X, gy, Z);
  root.add(g);

  const stone = new THREE.MeshStandardMaterial({ color: 0x6e6b78, roughness: 0.86, flatShading: true, emissive: 0x141220, emissiveIntensity: 0.4 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x25232f, roughness: 0.9, flatShading: true });
  const rune = new THREE.MeshBasicMaterial({ color: 0xd8b8ff, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  const gold = new THREE.MeshStandardMaterial({ color: 0xd8c08a, metalness: 0.6, roughness: 0.4, emissive: 0x5a421c, emissiveIntensity: 0.7 });

  // 平台
  const plat = new THREE.Mesh(new THREE.CylinderGeometry(24, 20, 4.2, 24), dark);
  plat.position.y = -2.1;
  g.add(plat);
  const platTop = new THREE.Mesh(new THREE.CylinderGeometry(21.5, 22.5, 0.9, 24), stone);
  platTop.position.y = 0.35;
  g.add(platTop);
  const ring = new THREE.Mesh(new THREE.RingGeometry(9, 20, 48), rune);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.86;
  g.add(ring);

  // 中央祭台 / 雷纹碑
  const altar = new THREE.Mesh(new THREE.CylinderGeometry(5.4, 6.4, 1.8, 12), dark);
  altar.position.y = 1.5;
  g.add(altar);
  const altarTop = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.8, 0.7, 12), stone);
  altarTop.position.y = 2.75;
  g.add(altarTop);
  const stele = new THREE.Mesh(new THREE.BoxGeometry(2.3, 8.6, 1.0), dark);
  stele.position.y = 7.3;
  g.add(stele);
  const crack = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 6.2), rune);
  crack.position.set(0, 7.4, 0.56);
  g.add(crack);

  // 链柱 4 根 + 锁链
  const chainMat = new THREE.MeshStandardMaterial({ color: 0x393746, roughness: 0.7, metalness: 0.55, flatShading: true });
  const chainGeo = new THREE.BoxGeometry(0.4, 0.4, 1.1);
  const chainN = 4 * 13;
  const chains = new THREE.InstancedMesh(chainGeo, chainMat, chainN);
  chains.frustumCulled = false;
  const cd = new THREE.Object3D();
  let ci = 0;
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * TAU + Math.PI / 4;
    const px = Math.cos(a) * 16;
    const pz = Math.sin(a) * 16;
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(2.6, 13, 2.6), dark);
    pillar.position.set(px, 6.5, pz);
    pillar.rotation.y = -a;
    g.add(pillar);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.2, 3.2), gold);
    cap.position.set(px, 13.2, pz);
    cap.rotation.y = -a;
    g.add(cap);
    const p0 = new THREE.Vector3(Math.cos(a) * 15, 12.2, Math.sin(a) * 15);
    const p1 = new THREE.Vector3(Math.cos(a) * 2.2, 7.8, Math.sin(a) * 2.2);
    for (let j = 0; j < 13; j++) {
      const t = (j + 0.5) / 13;
      const x = lerp(p0.x, p1.x, t);
      const z = lerp(p0.z, p1.z, t);
      const y = lerp(p0.y, p1.y, t) - Math.sin(t * Math.PI) * 2.2;
      cd.position.set(x, y, z);
      cd.lookAt(p1.x, p1.y, p1.z);
      cd.updateMatrix();
      chains.setMatrixAt(ci++, cd.matrix);
    }
  }
  chains.instanceMatrix.needsUpdate = true;
  g.add(chains);

  // 天梯：自平台南侧沿山脊向下 40 级
  const stairGeo = new THREE.BoxGeometry(7.5, 0.6, 1.1);
  const NS = 40;
  const stairs = new THREE.InstancedMesh(stairGeo, stone, NS);
  stairs.frustumCulled = false;
  {
    const sd = new THREE.Object3D();
    for (let i = 0; i < NS; i++) {
      const dz = 23 + i * 1.35;
      const wx = X + Math.sin(i * 0.08) * 2.2;
      const wz = Z + dz;
      const ly = terrainH(wx, wz) - gy;
      sd.position.set(Math.sin(i * 0.08) * 2.2, ly + 0.45, dz);
      sd.rotation.set(0, Math.sin(i * 0.08) * 0.06, 0);
      sd.updateMatrix();
      stairs.setMatrixAt(i, sd.matrix);
    }
    stairs.instanceMatrix.needsUpdate = true;
    g.add(stairs);
  }

  // 雷云 + 天光
  const cloudTex = cloudTexture();
  const thunder = [];
  const cloudMat = new THREE.SpriteMaterial({ map: cloudTex, color: 0x27303c, transparent: true, opacity: 0.48, depthWrite: false, fog: false });
  for (let i = 0; i < (low ? 6 : 10); i++) {
    const sp = new THREE.Sprite(cloudMat.clone());
    const a = (i / 10) * TAU;
    const r = 18 + (i % 4) * 12;
    sp.position.set(Math.cos(a) * r, 34 + (i % 5) * 9, Math.sin(a) * r);
    const sc = 54 + (i % 4) * 18;
    sp.scale.set(sc, sc * 0.38, 1);
    g.add(sp);
    thunder.push({ sp, ph: i * 1.7, base: sp.position.clone() });
  }
  const bolt = sprite(beamTexture(), 0xe8e0ff, 0.16, 20, 190, 0, 115, 0);
  g.add(bolt);
  const halo = sprite(glowTexture(), 0xc8b0ff, 0.22, 120, 130, 0, 30, 0);
  g.add(halo);
  const beamTop = sprite(beamTexture(), 0xd8d0ff, 0.24, 34, 330, 0, 190, 0);
  g.add(beamTop);

  return {
    id: 'trib',
    name: '渡劫台孤峰',
    x: X,
    z: Z,
    gy,
    group: g,
    thunder,
    bolt,
    halo,
    beamTop,
    stele,
    crack,
    flash: 0,
  };
}

/* ------------------------------- 云海观景石 ------------------------------- */

function buildCloudView(root, low) {
  const X = -95;
  const Z = 378;
  const gy = terrainH(X, Z);
  const g = new THREE.Group();
  g.position.set(X, gy, Z);
  root.add(g);
  const stone = new THREE.MeshStandardMaterial({ color: 0x7f8b90, roughness: 0.9, flatShading: true });
  const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(3.2, 0), stone);
  rock.scale.set(1.5, 0.55, 1.2);
  rock.position.y = 1.2;
  g.add(rock);
  const stele = new THREE.Mesh(new THREE.BoxGeometry(1.5, 3.4, 0.5), new THREE.MeshStandardMaterial({ color: 0x2b3438, roughness: 0.9, flatShading: true }));
  stele.position.set(0, 3.4, 0);
  g.add(stele);
  const halo = sprite(glowTexture(), 0xa9d8ff, 0.3, 14, 12, 0, 4.2, 0);
  g.add(halo);
  const beam = sprite(beamTexture(), 0xbfe0ff, 0.18, 7, 90, 0, 46, 0);
  g.add(beam);
  const cloudTex = cloudTexture();
  const cloudMat = new THREE.SpriteMaterial({ map: cloudTex, color: 0xd4e8f0, transparent: true, opacity: 0.34, depthWrite: false, fog: false });
  for (let i = 0; i < (low ? 4 : 7); i++) {
    const sp = new THREE.Sprite(cloudMat);
    sp.position.set((i - 3) * 14, 0.5 + (i % 3) * 2.2, 16 + (i % 2) * 12);
    sp.scale.set(46 + (i % 3) * 12, 14, 1);
    g.add(sp);
  }
  return { id: 'cloudview', x: X, z: Z, gy, group: g, halo, beam };
}

/* ------------------------------- 总装 ------------------------------- */

export const ANCHORS = [
  { id: 'gate', name: '山门云阶', x: 0, z: 332, color: '#f2d08a', icon: 'stair' },
  { id: 'sword', name: '剑冢折剑', x: 0, z: 30, color: '#9fd8ff', icon: 'sword' },
  { id: 'backhill', name: '后山三界门', x: 0, z: -300, color: '#ffb066', icon: 'gates' },
  { id: 'trib', name: '渡劫台孤峰', x: 300, z: -460, color: '#d8c0ff', icon: 'peak' },
];

export class Anchors {
  constructor(scene, opts = {}) {
    this.low = !!opts.low;
    this.root = new THREE.Group();
    scene.add(this.root);
    this.time = 0;
    this.hum = 0;
    this.atmoStrength = 0;

    this.gate = buildGateStair(this.root, this.low);
    this.sword = buildSwordTomb(this.root, this.low);
    this.backhill = buildBackhill(this.root, this.low);
    this.trib = buildTribulation(this.root, this.low);
    this.cloudView = buildCloudView(this.root, this.low);

    // 飞行碰撞体（圆柱）：世界坐标
    const b = this.backhill;
    this.colliders = [
      { x: 0, z: 326, r: 1.7, y0: this.gate.gy + 26, y1: this.gate.gy + 42 },
      { x: -5.6, z: 324, r: 1.6, y0: this.gate.gy + 26, y1: this.gate.gy + 41 },
      { x: 5.6, z: 324, r: 1.6, y0: this.gate.gy + 26, y1: this.gate.gy + 41 },
      { x: 0, z: 30, r: 5.6, y0: this.sword.gy + 1, y1: this.sword.gy + 44 },
      { x: 0, z: b.towerZ + b.z, r: 5.2, y0: 9, y1: 35 },
      { x: -9.2, z: -268, r: 1.4, y0: 12, y1: 26 },
      { x: -3.1, z: -268, r: 1.4, y0: 12, y1: 26 },
      { x: 3.1, z: -268, r: 1.4, y0: 12, y1: 26 },
      { x: 9.2, z: -268, r: 1.4, y0: 12, y1: 26 },
      { x: 300, z: -460, r: 3.4, y0: 240, y1: 252 },
    ];

    // 见闻 6 处（世界坐标 + 交互半径）
    this.lore = [
      { id: 'gate', label: '山门石阶', x: 0, y: this.gate.gy + 13, z: 330, r: 26 },
      { id: 'sword', label: '剑冢折剑', x: 0, y: this.sword.gy + 12, z: 30, r: 28 },
      { id: 'tower', label: '后山心渊塔', x: 0, y: 15, z: -302, r: 26 },
      { id: 'lamps', label: '烬灯长明', x: 18, y: terrainH(18, -286) + 4, z: -286, r: 20 },
      { id: 'trib', label: '渡劫台孤峰', x: 300, y: 245, z: -446, r: 28 },
      { id: 'cloud', label: '云海', x: -95, y: this.cloudView.gy + 6, z: 378, r: 26 },
    ];
  }

  reset() {
    this.time = 0;
    this.hum = 0;
  }

  update(dt, px, pz, py, t) {
    this.time += dt;
    const time = t;

    // 山门云阶：灯/云/光柱呼吸
    {
      const c = this.gate;
      for (const cl of c.clouds) cl.sp.position.x = cl.baseX + Math.sin(time * 0.16 + cl.ph) * 4.2;
      for (const l of c.lanterns) {
        const k = 0.78 + Math.sin(time * 1.7 + l.ph) * 0.22;
        l.halo.material.opacity = 0.24 + k * 0.14;
      }
      c.halo.material.opacity = 0.28 + Math.sin(time * 0.7) * 0.06;
      c.beamSp.material.opacity = 0.18 + Math.sin(time * 0.5) * 0.05;
    }

    // 剑冢：悬浮残片 / 剑纹 / 低鸣
    {
      const s = this.sword;
      const dSword = Math.hypot(px - s.x, pz - s.z);
      const near = clamp(1 - dSword / 190, 0, 1);
      s.hum = near * near * 0.85;
      s.glowSp.material.opacity = 0.09 + near * (0.25 + Math.sin(time * 2.2) * 0.06);
      s.beamSp.material.opacity = 0.13 + near * 0.14;
      s.runeMat.opacity = 0.5 + Math.sin(time * 1.8) * 0.16 + near * 0.2;
      s.runeRing.material.opacity = 0.32 + Math.sin(time * 1.1) * 0.1;
      for (const sh of s.shards) {
        const a = sh.a + time * sh.spd;
        sh.m.position.set(Math.cos(a) * sh.r, sh.y + Math.sin(time * 0.8 + sh.a) * 1.3, Math.sin(a) * sh.r);
        sh.m.rotation.set(a * 0.7, a * 1.3, Math.sin(time * 0.6 + sh.a) * 0.5);
      }
      for (const fl of s.flags) {
        fl.flag.rotation.z = Math.sin(time * 1.9 + fl.ph) * 0.08;
        fl.flag.rotation.x = Math.sin(time * 1.3 + fl.ph) * 0.06;
      }
      this.hum = s.hum;
    }

    // 后山：三界门光幕 / 塔灯 / 水波 / 灯阵 / 云
    {
      const b = this.backhill;
      for (let i = 0; i < b.gateFrames.length; i++) {
        const fr = b.gateFrames[i];
        const pulse = 0.5 + 0.5 * Math.sin(time * 1.35 + i * 1.7);
        fr.veilMat.opacity = fr.def.veil * (0.72 + pulse * 0.5);
        fr.halo.material.opacity = 0.17 + pulse * 0.09;
        for (const m of fr.mists) {
          m.sp.material.opacity = 0.1 + Math.sin(time * 0.55 + m.ph) * 0.035;
          m.sp.position.x += Math.sin(time * 0.21 + m.ph) * dt * 0.5;
        }
      }
      for (const l of b.warmLights) {
        l.halo.material.opacity = 0.22 + (0.5 + 0.5 * Math.sin(time * 1.6 + l.ph)) * 0.16;
      }
      for (const l of b.arrayLambs) {
        l.halo.material.opacity = 0.22 + (0.5 + 0.5 * Math.sin(time * 2.1 + l.ph)) * 0.18;
      }
      b.braHalo.material.opacity = 0.28 + Math.sin(time * 1.8) * 0.08;
      for (const bd of b.tower.bands) {
        bd.m.material.opacity = 0.52 + Math.sin(time * 1.2 + bd.ph) * 0.16;
      }
      for (const rp of b.ripples) {
        const k = ((time * 0.32 + rp.ph) % 1);
        const sc = 6 + k * 26;
        rp.m.scale.set(sc, sc, 1);
        rp.m.material.opacity = 0.16 * (1 - k);
      }
      for (const gl of b.glints) {
        gl.sp.material.opacity = 0.12 + 0.14 * (0.5 + 0.5 * Math.sin(time * 1.6 + gl.ph));
        gl.sp.position.x += Math.sin(time * 0.9 + gl.ph) * dt * 0.5;
      }
      for (const cl of b.backdrop.sprites) cl.sp.position.x = cl.baseX + Math.sin(time * 0.12 + cl.ph) * 5;
    }

    // 渡劫台：雷云 / 闪光
    {
      const tr = this.trib;
      const cycle = time % 6.5;
      let flash = 0;
      if (cycle > 5.7) {
        const k = (cycle - 5.7) / 0.8;
        flash = Math.sin(k * Math.PI) * (Math.sin(k * 31) > 0.1 ? 1 : 0.25);
      }
      tr.flash = flash;
      tr.bolt.material.opacity = 0.1 + flash * 0.55;
      tr.beamTop.material.opacity = 0.2 + flash * 0.2;
      tr.halo.material.opacity = 0.18 + flash * 0.22;
      for (const cl of tr.thunder) {
        const a = time * 0.05 + cl.ph;
        cl.sp.position.x = cl.base.x + Math.sin(a) * 6;
        cl.sp.position.z = cl.base.z + Math.cos(a * 0.8) * 4;
        cl.sp.material.opacity = 0.4 + flash * 0.3;
      }
    }

    // 云海观景石
    this.cloudView.halo.material.opacity = 0.22 + Math.sin(time * 1.1) * 0.08;
    this.cloudView.beam.material.opacity = 0.14 + Math.sin(time * 0.7 + 1) * 0.05;

    return [];
  }
}
