/* 灵墟 · 药谷
 * ------------------------------------------------------------
 * 第二张箱庭：低洼湿地，药香和毒雾一起从水里冒出来。
 * 越往里走，灵药越好，瘴气也越重；灵龛是唯一能把肺里的雾洗掉的地方。
 * 守药兽看着最深处那株碧血草。
 */
import { THREE } from '../core.js';
import {
  world, rand, LOW, clamp, smoothstep,
  loadGLTF, loadTex, loadGroundTextures, buildTerrain, prep, fitHeight, fitGround, makeLantern,
  registerShrine, addCollider, addInteractable, addUpdater,
  makeMistLayer, makeParticleField, makeGodShaft, makeWater, createEnemy, sanitizeModel, makeCelestial, spawnFireflies, makeContactShadows,
  scatterGroundDetail, scatterRocks, makePropLOD, makeWetStoneMaterial,
  windify, glowTex, mistTex, cloudTex, getStoneTexture,
} from '../core.js';

/* ------------------------------ 地形 ------------------------------ */

function pathX(z) {
  return Math.sin(z * 0.046) * 4.2 + Math.sin(z * 0.112) * 1.5;
}
/* 药谷西侧的高台：五层湿石阶收成两级平台（外台 +1.4m / 顶台 +5.25m）。
   行走/跳跃都按 groundHeight 落地，台上放灵龛和紫芝，和谷底瘴气形成垂直岔路。 */
const TERRACE_X = pathX(-64) + 17;
const TERRACE_Z = -64;
function groundHeight(x, z) {
  const d = Math.abs(x - pathX(z));
  const broad = Math.sin(x * 0.06 + z * 0.031) * 1.1 + Math.cos(z * 0.043) * .9;
  const detail = Math.sin(x * .37) * Math.cos(z * .29) * .14;
  const sideLift = smoothstep(9, 34, d) * 4.4;
  const basin = -smoothstep(16, 0, d) * 1.15;
  const pool1 = -Math.exp(-(((x - (pathX(-52) + 9)) ** 2) / 90 + ((z + 52) ** 2) / 120)) * 1.8;
  const pool2 = -Math.exp(-(((x - (pathX(-100) - 8)) ** 2) / 70 + ((z + 100) ** 2) / 100)) * 1.6;
  const tr = Math.hypot(x - TERRACE_X, z - TERRACE_Z);
  const terrace = (1 - smoothstep(4.6, 5.4, tr)) * 3.85 + (1 - smoothstep(8.0, 8.8, tr)) * 1.4;
  return broad * (.3 + smoothstep(4, 18, d) * .7) + detail + sideLift + basin + pool1 + pool2 + terrace;
}
/* 瘴气浓度：谷口干净，越往里越重；两处灵龛周围散开。 */
function poisonAt(x, z) {
  let p = smoothstep(-34, -96, z) * .95;
  if (z > -20) p *= smoothstep(-4, -20, z);
  /* 两处水洼是瘴气的源头：贴水走会明显更呛。 */
  const pool1 = 1 - smoothstep(2, 15, Math.hypot(x - (pathX(-52) + 9), z + 52));
  const pool2 = 1 - smoothstep(2, 13, Math.hypot(x - (pathX(-100) - 8), z + 100));
  p = Math.max(p, Math.max(pool1, pool2) * .62);
  const dEntry = Math.hypot(x - pathX(8), z - 8);
  const dDeep = Math.hypot(x - pathX(-116), z + 116);
  p *= (1 - (1 - smoothstep(4, 15, dEntry)) * .9);
  p *= (1 - (1 - smoothstep(4, 15, dDeep)) * .9);
  return clamp(p, 0, 1);
}

/* ------------------------------ 资产 ------------------------------ */

async function loadAssets() {
  const names = [
    'models/char1-model.glb', 'abyss/shade.glb', 'wolf.glb',
    'mega/Dead_Tree-32d7481a/rlthg_tier_2.gltf',
    'mega/Dead_Tree_Stump-e74682c8/okfch_tier_2.gltf',
    'mega/Wild_Grass-50d9a417/vlkhcbxia_tier_2.gltf',
    'mega/Game_ready_grass-ce4a3934/scene.gltf',
    'mega/Ancient_Temple_Jungle_Roots-b8621abc/smmsfbgp_tier_2.gltf',
    'mega/Ancient_Temple_Stairs-3b79f3b7/tj1qafrfa_tier_2.gltf',
    'mega/Grass_Clumps-e6d0a66a/qmBr2_tier_2.gltf',
    'gate-ruin.glb', 'stele.glb', 'pillar-broken.glb', 'rubble-pile.glb', 'wall.glb', 'hero-char1.glb',
  ];
  const keys = ['hero', 'shade', 'wolf', 'dead', 'stump', 'wildGrass', 'gameGrass', 'roots', 'stairs', 'grassClumps', 'gateRuin', 'stele', 'pillarBroken', 'rubble', 'wall', 'enemyRig'];
  const arr = await Promise.all(names.map((n) => loadGLTF(n)));
  const out = {};
  keys.forEach((k, i) => { out[k] = arr[i]; });
  return out;
}

/* 两处水洼的水面高度：盆底再抬一点，水面才露在草面之上，
   不然平面会整块埋进地形，只看得到湿地看不出水。 */
const POOLS = [
  { x: pathX(-52) + 9, z: -52, rx: 13.5, rz: 10.5, lift: .55 },
  { x: pathX(-100) - 8, z: -100, rx: 10.5, rz: 8.5, lift: .5 },
];
const poolWaterY = (p) => groundHeight(p.x, p.z) + p.lift;

/* ------------------------------ 灵草 ------------------------------ */

const HERBS = [
  { id: 'yaogu-h1', x: pathX(-18) + 7.4, z: -18, quality: 'common', name: '青灵草' },
  { id: 'yaogu-h2', x: pathX(-34) - 8.2, z: -34, quality: 'common', name: '青灵草' },
  { id: 'yaogu-h3', x: pathX(-58) + 10.5, z: -58, quality: 'common', name: '水苏' },
  { id: 'yaogu-h4', x: pathX(-74) - 6.6, z: -74, quality: 'rare', name: '紫芝' },
  { id: 'yaogu-h5', x: pathX(-104) + 7.8, z: -104, quality: 'rare', name: '碧血草' },
  { id: 'yaogu-h6', x: pathX(-122) - 5.4, z: -122, quality: 'rare', name: '九节菖蒲' },
  { id: 'yaogu-h7', x: TERRACE_X + 1.8, z: TERRACE_Z + 1.4, quality: 'rare', name: '高台紫芝' },
];

function makeHerb(def) {
  const { id, x, z, quality, name } = def;
  let gy = groundHeight(x, z);
  let floating = false;
  /* 长在水洼里的灵草不能沉到水面以下：抬到水上，并垫一片浮叶。 */
  for (const p of POOLS) {
    const e = ((x - p.x) / p.rx) ** 2 + ((z - p.z) / p.rz) ** 2;
    if (e >= 1) continue;
    const wy = poolWaterY(p);
    if (gy < wy + .05) { gy = wy + .05; floating = true; }
  }
  const g = new THREE.Group();
  g.position.set(x, gy, z);
  if (floating) {
    const pad = new THREE.Mesh(
      new THREE.CircleGeometry(.42, 9),
      new THREE.MeshStandardMaterial({ color: 0x2e4a2a, roughness: .72, side: THREE.DoubleSide })
    );
    pad.rotation.x = -Math.PI / 2;
    pad.position.y = .01;
    g.add(pad);
  }
  const col = quality === 'rare' ? 0xb8ffd0 : 0x9fe07a;
  const mat = new THREE.MeshStandardMaterial({
    color: quality === 'rare' ? 0xd8ffe8 : 0x9fe07a,
    emissive: quality === 'rare' ? 0x4a8a6a : 0x3d6b2a,
    emissiveIntensity: quality === 'rare' ? 1.8 : 1.1,
    roughness: .55,
  });
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(.03, .045, .7, 5), mat);
  stem.position.y = .35;
  stem.castShadow = true;
  g.add(stem);
  const nLeaf = quality === 'rare' ? 7 : 5;
  for (let i = 0; i < nLeaf; i++) {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(.13 + rand() * .06, 6, 5), mat);
    const ang = i / nLeaf * Math.PI * 2;
    leaf.position.set(Math.cos(ang) * .17, .45 + rand() * .32, Math.sin(ang) * .17);
    leaf.scale.set(1.3, .45, .8);
    g.add(leaf);
  }
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTex, color: col, transparent: true, opacity: quality === 'rare' ? .75 : .5,
    blending: THREE.AdditiveBlending, depthWrite: false,
  }));
  glow.scale.set(quality === 'rare' ? 2.0 : 1.3, quality === 'rare' ? 2.0 : 1.3, 1);
  glow.position.y = .55;
  g.add(glow);
  const light = new THREE.PointLight(col, quality === 'rare' ? 13 : 6.5, 8, 2);
  light.position.y = .6;
  g.add(light);
  world.group.add(g);
  addUpdater((t) => {
    glow.material.opacity = (quality === 'rare' ? .55 : .38) + Math.sin(t * 2.4 + x) * .16;
    light.intensity = (quality === 'rare' ? 11 : 5.5) + Math.sin(t * 2.1 + z) * 2;
  });
  addInteractable({
    kind: 'herb', x, z, r: 2.0, obj: g,
    herb: { id, name, quality, x, z },
    label: `<b>E</b> 采 ${name}`,
  });
}

/* ------------------------------ 场景搭建 ------------------------------ */

async function build() {
  const a = await loadAssets();
  const gt = await loadGroundTextures();
  const cGrass = new THREE.Color().setRGB(0.74, 0.90, 0.62);
  const cMoss = new THREE.Color().setRGB(0.84, 0.98, 0.70);
  const cMud = new THREE.Color().setRGB(1.12, 0.94, 0.72);
  const cWet = new THREE.Color().setRGB(0.58, 0.84, 0.78);
  const cPath = new THREE.Color().setRGB(1.38, 1.20, 0.84);
  const cDeep = new THREE.Color().setRGB(0.78, 0.98, 0.58);
  const terrain = buildTerrain({
    width: 170, depth: 230, segX: 150, segZ: 200, centerZ: -58,
    height: groundHeight,
    ground: gt, repeat: [15, 21], roughness: .92, bright: 1.16,
    mask(x, z, y, slope, m) {
      const d = Math.abs(x - pathX(z));
      const path = 1 - smoothstep(2.2, 5.6, d);
      const pool1 = 1 - smoothstep(3, 14, Math.hypot(x - (pathX(-52) + 9), z + 52));
      const pool2 = 1 - smoothstep(2, 11, Math.hypot(x - (pathX(-100) - 8), z + 100));
      const wet = Math.max(pool1, pool2) * .9;
      const rock = smoothstep(.16, .5, slope);
      const grass = Math.max(0, 1 - path - rock);
      m.set(path, grass, rock, wet);
    },
    colorize(x, z, y, c) {
      const d = Math.abs(x - pathX(z));
      const path = 1 - smoothstep(2.2, 6.0, d);
      const mud = smoothstep(3, 12, d) * .55;
      const deep = smoothstep(-40, -110, z);
      const pool1 = 1 - smoothstep(4, 14, Math.hypot(x - (pathX(-52) + 9), z + 52));
      const pool2 = 1 - smoothstep(3, 12, Math.hypot(x - (pathX(-100) - 8), z + 100));
      c.copy(cGrass).lerp(cMoss, .35 + Math.sin(x * .3 + z * .21) * .12)
        .lerp(cMud, mud).lerp(cPath, path).lerp(cWet, Math.max(pool1, pool2) * .8)
        .lerp(cDeep, deep * .35);
    },
  });

  /* 湿地的地面细节：石子、草簇、枯枝 */
  scatterGroundDetail({
    pathX, groundHeight, zFrom: 30, zTo: -150, spread: 15,
    pebbles: 1400, tufts: 2100, twigs: 150,
  });

  /* 木栈与石阶 */
  const shadowPts = [];
  const stoneMap = getStoneTexture();
  const stoneMat = new THREE.MeshStandardMaterial({ map: stoneMap, color: 0x7b7a6a, roughness: .95 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x5a4630, roughness: .9 });
  for (let i = 0; i < 26; i++) {
    const z = 12 - i * 3.2;
    const x = pathX(z);
    const planks = 3;
    for (let k = 0; k < planks; k++) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(1.5, .09, .34), woodMat);
      p.position.set(x - 1.6 + k * 1.6, groundHeight(x, z) + .1, z + (rand() - .5) * .3);
      p.rotation.y = (rand() - .5) * .12;
      p.rotation.z = (rand() - .5) * .05;
      p.castShadow = p.receiveShadow = true;
      world.group.add(p);
    }
  }

  /* 枯树 */
  const deadPlace = (height, x, z) => {
    if (!a.dead?.scene) return;
    const inst = fitHeight(a.dead.scene, height);
    prep(inst, true, true);
    inst.traverse((o) => {
      if (!o.isMesh) return;
      o.material = o.material.clone();
      if (o.material.color) o.material.color.set(0x6f7a60);
      windify(o.material, { amp: .03, speed: 1, heightRef: 7 });
    });
    inst.position.set(x, groundHeight(x, z) - .05, z);
    inst.rotation.y = rand() * Math.PI * 2;
    world.group.add(makePropLOD(inst, { kind: 'tree', x, z, proxyColor: 0x44503e }));
    addCollider({ x, z, r: height * .1 });
    shadowPts.push({ x, z, r: height * .45 });
  };
  for (let i = 0; i < 22; i++) {
    const z = 8 - rand() * 150;
    const side = rand() < .5 ? -1 : 1;
    const x = pathX(z) + side * (7 + rand() * 22);
    deadPlace(4.6 + rand() * 3.4, x, z);
  }
  for (let i = 0; i < 16; i++) {
    const z = 4 - rand() * 140;
    const x = pathX(z) + (rand() < .5 ? -1 : 1) * (3 + rand() * 8);
    if (a.stump?.scene) {
      const st = fitHeight(a.stump.scene, .8 + rand() * 1.2);
      prep(st, true, true);
      st.position.set(x, groundHeight(x, z) - .05, z);
      st.rotation.y = rand() * Math.PI * 2;
      world.group.add(makePropLOD(st, { kind: 'stone', x, z, proxyColor: 0x4a3a26 }));
    }
  }

  /* 石头：程序化低模套件 */
  scatterRocks({
    pathX, groundHeight, zFrom: 12, zTo: -148, near: 4, spread: 22,
    count: 40, minH: .45, maxH: 1.6, maxW: 2.6,
  }).forEach((p) => {
    addCollider({ x: p.x, z: p.z, r: Math.max(.4, p.r) });
    shadowPts.push({ x: p.x, z: p.z, r: p.r * 1.35 });
  });

  /* 草 */
  const scatterGrass = (source, count, hMin, hMax) => {
    if (!source) return;
    sanitizeModel(source);
    const n = LOW ? Math.round(count * .5) : count;
    source.updateMatrixWorld(true);
    let src = null;
    let mat = null;
    source.traverse((o) => {
      if (src || !o.isMesh) return;
      const mm = Array.isArray(o.material) ? o.material[0] : o.material;
      if (!mm || /billboard/i.test(mm.name || '')) return;
      src = o;
      mat = mm;
    });
    if (!src || !mat) return;
    const geo = src.geometry.clone();
    geo.applyMatrix4(src.matrixWorld);
    const box = new THREE.Box3().setFromBufferAttribute(geo.attributes.position);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    geo.translate(-center.x, -box.min.y, -center.z);
    const k = Math.min(1 / Math.max(.001, size.y), 1.6 / Math.max(.001, size.x));
    geo.scale(k, k, k);
    const material = mat.clone();
    material.side = THREE.DoubleSide;
    if ('roughness' in material) material.roughness = Math.max(.72, material.roughness ?? .8);
    if (material.color) material.color.multiply(new THREE.Color(.58, .72, .46));
    windify(material, { amp: .05, speed: 2.0, heightRef: 1.4 });
    const inst = new THREE.InstancedMesh(geo, material, n);
    inst.receiveShadow = true;
    const dm = new THREE.Object3D();
    for (let i = 0; i < n; i++) {
      const z = 14 - rand() * 158;
      const dd = i % 3 === 0 ? 1.4 + rand() * 2.6 : 2.4 + rand() * 22;
      const x = pathX(z) + (rand() < .5 ? -1 : 1) * dd;
      dm.position.set(x, groundHeight(x, z) - .02, z);
      dm.rotation.set(0, rand() * Math.PI * 2, 0);
      dm.scale.setScalar(hMin + rand() * (hMax - hMin));
      dm.updateMatrix();
      inst.setMatrixAt(i, dm.matrix);
    }
    world.group.add(inst);
  };
  scatterGrass(a.wildGrass?.scene, 260, .24, .55);
  scatterGrass(a.gameGrass?.scene, 200, .2, .45);
  scatterGrass(a.grassClumps?.scene, 160, .16, .36);

  /* 古庙残件：水边一根断柱、一段台阶 */
  const relic = (source, x, z, height, yaw = 0, tilt = 0, solid = false) => {
    if (!source?.scene) return null;
    const inst = fitHeight(source.scene, height);
    prep(inst, true, true);
    inst.position.set(x, groundHeight(x, z) - .18, z);
    inst.rotation.y = yaw;
    inst.rotation.z = tilt;
    world.group.add(makePropLOD(inst, { kind: 'stone', x, z, decals: true, proxyColor: 0x5f6152 }));
    if (solid) addCollider({ x, z, r: Math.max(.45, height * .2) });
    shadowPts.push({ x, z, r: Math.max(.7, height * .55) });
    return inst;
  };
  relic(a.stairs, pathX(-30) - 11, -30, 1.2, .4, 0, true);
  relic(a.pillarBroken, pathX(-64) + 12, -64, 2.4, .2, .1, true);
  relic(a.wall, pathX(-88) - 14, -88, 3.0, -.3, .05, true);
  relic(a.stele, pathX(-40) + 8.5, -40, 1.6, .5, .06, true);
  relic(a.rubble, pathX(-50) + 13, -50, .8, 0, 0);
  relic(a.rubble, pathX(-80) - 9, -80, .7, 1.2, 0);

  /* 藤根从坡上垂下来 */
  for (let i = 0; i < 18; i++) {
    const z = 6 - rand() * 140;
    const side = rand() < .5 ? -1 : 1;
    const x = pathX(z) + side * (8 + rand() * 12);
    if (a.roots?.scene && rand() < .5) {
      const rr = fitHeight(a.roots.scene, 3 + rand() * 4);
      prep(rr, true, true);
      rr.position.set(x, groundHeight(x, z) - .1, z);
      rr.rotation.y = rand() * Math.PI * 2;
      rr.rotation.z = (rand() - .5) * .2;
      world.group.add(makePropLOD(rr, { kind: 'stone', x, z, proxyColor: 0x3f4a2e }));
    } else {
      const mat = new THREE.MeshStandardMaterial({ color: 0x3f4a2e, roughness: .95 });
      for (let k = 0; k < 5; k++) {
        const v = new THREE.Mesh(new THREE.CylinderGeometry(.05, .09, 2 + rand() * 3, 4), mat);
        v.position.set(x + (rand() - .5) * 1.6, groundHeight(x, z) + 2.4 + rand() * 1.4, z + (rand() - .5) * 1.6);
        v.rotation.z = (rand() - .5) * .22;
        v.castShadow = true;
        world.group.add(v);
      }
    }
  }

  /* 水面：两处药池，能照出天光 */
  makeWater({
    x: POOLS[0].x, z: POOLS[0].z, w: 24, d: 18, y: poolWaterY(POOLS[0]),
    color: 0x14241a, sky: 0x6a8a58, sun: 0xffd090, opacity: .84,
  });
  makeWater({
    x: POOLS[1].x, z: POOLS[1].z, w: 18, d: 14, y: poolWaterY(POOLS[1]),
    color: 0x101c14, sky: 0x5a7a48, sun: 0xffc878, opacity: .86,
  });

  /* 池边的芦苇、浮萍和水里的荧光菌。 */
  {
    const pools = POOLS.map((p) => ({ ...p, y: poolWaterY(p) }));
    const reedGeo = new THREE.CylinderGeometry(.015, .03, 1, 4);
    reedGeo.translate(0, .5, 0);
    const headGeo = new THREE.CylinderGeometry(.045, .075, .3, 5);
    headGeo.translate(0, 1.02, 0);
    const reedMat = new THREE.MeshStandardMaterial({ color: 0x5f7038, roughness: .9 });
    const headMat = new THREE.MeshStandardMaterial({ color: 0x7a6a3a, roughness: .85 });
    const nReed = LOW ? 40 : 96;
    const reeds = new THREE.InstancedMesh(reedGeo, reedMat, nReed);
    const heads = new THREE.InstancedMesh(headGeo, headMat, nReed);
    reeds.castShadow = heads.castShadow = true;
    const dm = new THREE.Object3D();
    for (let i = 0; i < nReed; i++) {
      const p = pools[i % 2];
      const a = rand() * Math.PI * 2;
      const rr = .92 + rand() * .22;
      const x = p.x + Math.cos(a) * p.rx * rr;
      const z = p.z + Math.sin(a) * p.rz * rr;
      const y = groundHeight(x, z) - .05;
      const h = 1.1 + rand() * 1.5;
      dm.position.set(x, y, z);
      dm.rotation.set(0, rand() * 6.28, (rand() - .5) * .14);
      dm.scale.set(1, h, 1);
      dm.updateMatrix();
      reeds.setMatrixAt(i, dm.matrix);
      heads.setMatrixAt(i, dm.matrix);
    }
    world.group.add(reeds, heads);

    const padGeo = new THREE.CircleGeometry(.36, 8);
    padGeo.rotateX(-Math.PI / 2);
    const padMat = new THREE.MeshStandardMaterial({ color: 0x2e4a2a, roughness: .72, side: THREE.DoubleSide });
    const nPad = LOW ? 10 : 22;
    const pads = new THREE.InstancedMesh(padGeo, padMat, nPad);
    for (let i = 0; i < nPad; i++) {
      const p = pools[i % 2];
      const a = rand() * Math.PI * 2;
      const rr = rand() * .62;
      const x = p.x + Math.cos(a) * p.rx * rr;
      const z = p.z + Math.sin(a) * p.rz * rr;
      dm.position.set(x, p.y + .03, z);
      dm.rotation.set(0, rand() * 6.28, 0);
      dm.scale.setScalar(.55 + rand() * .8);
      dm.updateMatrix();
      pads.setMatrixAt(i, dm.matrix);
    }
    world.group.add(pads);

    const capGeo = new THREE.SphereGeometry(.11, 7, 5);
    capGeo.scale(1, .5, 1);
    const stemGeo = new THREE.CylinderGeometry(.03, .04, .24, 5);
    const capMat = new THREE.MeshStandardMaterial({ color: 0x9fe0a0, emissive: 0x2a6a3a, emissiveIntensity: 1.2, roughness: .6 });
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x9a9a78, roughness: .8 });
    const nMush = LOW ? 14 : 34;
    const caps = new THREE.InstancedMesh(capGeo, capMat, nMush);
    const stems = new THREE.InstancedMesh(stemGeo, stemMat, nMush);
    for (let i = 0; i < nMush; i++) {
      const p = pools[i % 2];
      const a = rand() * Math.PI * 2;
      const rr = 1.0 + rand() * 1.6;
      const x = p.x + Math.cos(a) * p.rx * rr;
      const z = p.z + Math.sin(a) * p.rz * rr;
      const y = groundHeight(x, z);
      const sc = .7 + rand() * .9;
      dm.position.set(x, y + .12, z);
      dm.rotation.set(0, rand() * 6.28, 0);
      dm.scale.setScalar(sc);
      dm.updateMatrix();
      stems.setMatrixAt(i, dm.matrix);
      dm.position.set(x, y + .28, z);
      dm.rotation.set((rand() - .5) * .3, rand() * 6.28, 0);
      dm.updateMatrix();
      caps.setMatrixAt(i, dm.matrix);
    }
    world.group.add(stems, caps);

    spawnFireflies(pools[0].x - 4, pools[0].z + 3);
    spawnFireflies(pools[1].x + 3, pools[1].z - 2);

    /* 水洼上贴一层低瘴：雾从水面冒出，不飘到远处。 */
    const pondMists = [];
    for (const p of pools) {
      for (let i = 0; i < 7; i++) {
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({
          map: mistTex, transparent: true, opacity: .07 + rand() * .05,
          color: 0x9fc47a, depthWrite: false,
        }));
        const a = rand() * Math.PI * 2;
        const rr = .35 + rand() * .5;
        sp.position.set(
          p.x + Math.cos(a) * p.rx * rr,
          p.y + .35 + rand() * 1.3,
          p.z + Math.sin(a) * p.rz * rr
        );
        sp.scale.set(5.5 + rand() * 5, 2.2 + rand() * 1.8, 1);
        sp.userData = {
          y0: sp.position.y, phase: rand() * 9,
          speed: .05 + rand() * .06, base: sp.material.opacity,
        };
        world.group.add(sp);
        pondMists.push(sp);
      }
    }
    addUpdater((t) => {
      for (const sp of pondMists) {
        const u = sp.userData;
        sp.position.y = u.y0 + Math.sin(t * u.speed * 6 + u.phase) * .22;
        sp.material.opacity = u.base * (.7 + Math.sin(t * .5 + u.phase) * .3);
      }
    });
  }

  /* 石灯与灵龛 */
  for (let i = 0; i < 9; i++) {
    const z = 2 - i * 15;
    const side = i % 2 ? -1 : 1;
    makeLantern(pathX(z) + side * 3.4, z, .82, true);
  }
  registerShrine({ id: 'entry', name: '谷 口 灵 龛', x: pathX(8) - 4.2, z: 8, main: true });
  registerShrine({ id: 'midway', name: '水 洼 灵 龛', x: pathX(-66) + 4.4, z: -66 });
  registerShrine({ id: 'deep', name: '药 池 灵 龛', x: pathX(-116) + 4.2, z: -116 });
  /* 湿林岔路的奖励龛：离开主路，绕过断木才够得着。 */
  registerShrine({ id: 'branch', name: '高 台 灵 龛', x: TERRACE_X + .5, z: TERRACE_Z + .5 });

  /* 高台湿石阶：从谷底斜着收上去，五块石板只是视觉引导，
     真正落脚高度由 groundHeight 的 terrace 项保证，跳跃/行走一致。 */
  const slabGeo = new THREE.BoxGeometry(2.1, .18, 1.15);
  const slabMat = makeWetStoneMaterial(0x5f675c);
  const upAxis = new THREE.Vector3(0, 1, 0);
  terrain.updateMatrixWorld(true);
  for (let i = 0; i < 5; i++) {
    const sx = pathX(-64) + 5.4 + i * 1.9;
    const sz = -64 + 4.4 - i * .62;
    /* 地形网格按 1.1m 采样，解析 groundHeight 在台地陡坡处会高于三角面；
       用射线取真实坡面，石阶中心贴面并随法线倾斜，避免悬空。 */
    let y = groundHeight(sx, sz);
    const n = upAxis.clone();
    const rc = new THREE.Raycaster(new THREE.Vector3(sx, y + 40, sz), new THREE.Vector3(0, -1, 0));
    const hit = rc.intersectObject(terrain, false)[0];
    if (hit) {
      y = hit.point.y;
      n.copy(hit.face.normal).transformDirection(terrain.matrixWorld);
    }
    const slab = new THREE.Mesh(slabGeo, slabMat);
    /* 台地陡坡上 2.1m 长的平板四角不可能完全服帖，中心略压入坡面，
       让下坡侧边缘也咬进土里，不出现悬空缝。 */
    slab.position.set(sx, y - .18, sz);
    slab.quaternion.setFromUnitVectors(upAxis, n);
    slab.rotateOnWorldAxis(n, .18 * Math.sin(i * 1.7));
    slab.receiveShadow = true;
    slab.userData.wetStone = true;
    world.group.add(slab);
  }
  /* S-08 潮湿石：水线附近单独材质，roughness .36；干石保持 .88。
     高光带靠环境反射，不靠自发光，关 Bloom 也能看出湿。 */
  const wetRockGeo = new THREE.DodecahedronGeometry(1, 0);
  const wetRockMat = makeWetStoneMaterial(0x59635a);
  for (let i = 0; i < 8; i++) {
    const nearFirst = i < 4;
    const pz = nearFirst ? -52 : -100;
    const cx = pathX(pz) + (nearFirst ? 9 : -8);
    const ang = i * 2.3;
    const px = cx + Math.cos(ang) * (3.4 + (i % 2) * .7);
    const zz = pz + Math.sin(ang) * (3.0 + (i % 3) * .4);
    const rock = new THREE.Mesh(wetRockGeo, wetRockMat);
    const s = .34 + (i % 3) * .12;
    rock.scale.set(s, s * .55, s * .8);
    rock.position.set(px, groundHeight(px, zz) + .16, zz);
    rock.rotation.set(ang * .3, ang, ang * .2);
    rock.castShadow = true;
    rock.receiveShadow = true;
    rock.userData.wetStone = true;
    world.group.add(rock);
  }
  /* 台上三块残碑，围出灵龛的边界；不挡中心拾取。 */
  for (let i = 0; i < 3; i++) {
    const a = i / 3 * Math.PI * 2 + .5;
    const px = TERRACE_X + Math.cos(a) * 2.7;
    const pz = TERRACE_Z + Math.sin(a) * 2.7;
    const st = new THREE.Mesh(
      new THREE.BoxGeometry(.48, 1.9, .58),
      new THREE.MeshStandardMaterial({ color: 0x5c6054, roughness: .92, metalness: .04 })
    );
    st.position.set(px, groundHeight(px, pz) + .95, pz);
    st.rotation.z = .1 * Math.sin(i * 2.1);
    st.rotation.y = a;
    st.castShadow = true;
    world.group.add(st);
  }

  /* 藤桥捷径：修好后直通谷口 */
  {
    const z = -70;
    const x = pathX(z) - 12;
    const gy = groundHeight(x, z);
    const mat = new THREE.MeshStandardMaterial({ color: 0x5a4630, roughness: .9 });
    const post = new THREE.Mesh(new THREE.CylinderGeometry(.2, .26, 3.4, 7), mat);
    post.position.set(x, gy + 1.7, z);
    post.castShadow = true;
    world.group.add(post);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.0, 1.2, 40),
      new THREE.MeshBasicMaterial({ color: 0xd8b66c, transparent: true, opacity: .16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(x, gy + .06, z);
    world.group.add(ring);
    addUpdater((t) => { ring.material.opacity = .12 + Math.sin(t * 1.6) * .05; });
    addInteractable({
      kind: 'shortcut', x, z, r: 2.4,
      shortcut: { id: 'yaogu-bridge', name: '藤桥' },
      label: '<b>E</b> 放下藤桥 · 回谷口',
      say: '藤桥垂下 · 谷口就在雾后面',
    });
  }

  /* 出口：上剑冢崖的石阶 */
  {
    const z = -138;
    const x = pathX(z);
    const gy = groundHeight(x, z);
    relic(a.gateRuin, x, z, 4.4, .1, 0, true);
    if (a.stairs?.scene) {
      const st = fitHeight(a.stairs.scene, 2.2);
      prep(st, true, true);
      st.position.set(x, gy - .2, z - 4);
      st.rotation.y = Math.PI;
      world.group.add(st);
    }
    const veil = new THREE.Mesh(
      new THREE.PlaneGeometry(4.2, 3.8),
      new THREE.MeshBasicMaterial({ color: 0xd8a878, transparent: true, opacity: .12, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })
    );
    veil.position.set(x, gy + 2.0, z);
    world.group.add(veil);
    addUpdater((t) => { veil.material.opacity = .09 + Math.sin(t * 1.1) * .04; });
    addInteractable({
      kind: 'gate', x, z, r: 3.0,
      gateId: 'yaogu-miasma',
      lock: {
        type: 'herbs', need: 2, label: '灵草',
        hint: '瘴气门纹丝不动 · 需灵草净化',
      },
      label: '<b>E</b> 登剑冢崖',
      lockedLabel: '<b>E</b> 瘴气门 · 缺灵草',
      readyLabel: '<b>E</b> 用灵草净化瘴气门',
      openLabel: '<b>E</b> 穿过药谷 · 登剑冢崖',
      to: { map: 'jianzhong', spawn: 'entry' },
      say: '石阶往上 · 风里有铁锈味',
      openSay: '灵草化雾 · 瘴气门散了',
      onOpen(instant) {
        veil.visible = false;
        if (instant) return;
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(.7, 1.0, 32),
          new THREE.MeshBasicMaterial({
            color: 0xb8ffd8, transparent: true, opacity: .7,
            blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
          })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(x, gy + .12, z);
        world.group.add(ring);
        let t = 0;
        addUpdater((dt) => {
          t += dt;
          ring.scale.setScalar(1 + t * 2.6);
          ring.material.opacity = Math.max(0, .7 - t * .7);
          if (t > 1.05) ring.visible = false;
        });
      },
    });
  }

  /* 回程阵：药王未破时被瘴气封着；破关后自动解锁，走回灵墟。 */
  {
    const z = -144;
    const x = pathX(z);
    const gy = world.groundHeight(x, z);
    const arch = new THREE.Mesh(
      new THREE.TorusGeometry(1.6, .18, 10, 36),
      new THREE.MeshStandardMaterial({
        color: 0x4a6a52, roughness: .78, metalness: .18,
        emissive: 0x1a3a24, emissiveIntensity: .35,
      })
    );
    arch.position.set(x, gy + 1.7, z);
    world.group.add(arch);
    const veil = new THREE.Mesh(
      new THREE.PlaneGeometry(3.0, 3.0),
      new THREE.MeshBasicMaterial({
        color: 0x6aff8a, transparent: true, opacity: .2,
        blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
      })
    );
    veil.position.set(x, gy + 1.7, z);
    world.group.add(veil);
    addUpdater((t) => { veil.material.opacity = .16 + Math.sin(t * 1.3) * .05; });
    addInteractable({
      kind: 'return', x, z, r: 3.2,
      gateId: 'yaogu-return',
      lock: {
        type: 'boss', id: 'yaogu-boss', need: 1, label: '药王化身',
        hint: '回程阵被瘴气封着 · 先斩药王化身',
      },
      label: '<b>E</b> 回灵墟 · 回程阵',
      lockedLabel: '<b>E</b> 回程阵 · 瘴气未散',
      readyLabel: '<b>E</b> 瘴气散了 · 回程',
      openLabel: '<b>E</b> 回灵墟 · 回程阵',
      say: '阵纹一转 · 灵墟的山门在雾后',
      openSay: '瘴核嵌入阵眼 · 回程阵开了',
      onOpen(instant) {
        veil.visible = false;
        if (instant) return;
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(.8, 1.1, 36),
          new THREE.MeshBasicMaterial({
            color: 0x6aff8a, transparent: true, opacity: .7,
            blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
          })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(x, gy + .12, z-1.2);
        world.group.add(ring);
        let t = 0;
        addUpdater((dt) => {
          t += dt;
          ring.scale.setScalar(1 + t * 2.4);
          ring.material.opacity = Math.max(0, .7 - t * .7);
          if (t > 1.05) ring.visible = false;
        });
      },
    });
  }

  /* 灵草 */
  HERBS.forEach(makeHerb);

  /* 远景山影 */
  {
    const g = new THREE.Group();
    const layers = [
      { z: -196, h: 42, c: 0x2a3a28, op: .55 },
      { z: -218, h: 56, c: 0x1e2a1e, op: .45 },
      { z: -240, h: 68, c: 0x141c14, op: .35 },
    ];
    for (const L of layers) {
      const w = 320;
      const shape = new THREE.Shape();
      shape.moveTo(-w / 2, 0);
      for (let i = 0; i <= 20; i++) {
        const x = -w / 2 + (w / 20) * i;
        const peak = .52 + .24 * Math.sin(i * .42 + L.z) + .12 * Math.sin(i * .95 + L.z * .7) + .06 * Math.sin(i * 1.9 + L.z * .2);
        shape.lineTo(x, Math.max(.08, peak) * L.h);
      }
      shape.lineTo(w / 2, 0);
      const geo = new THREE.ShapeGeometry(shape);
      const mat = new THREE.MeshBasicMaterial({ color: L.c, transparent: true, opacity: L.op, fog: false, depthWrite: false });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(pathX(L.z), 0, L.z);
      g.add(mesh);
    }
    world.group.add(g);
  }

  /* 云 */
  {
    const g = new THREE.Group();
    for (let i = 0; i < 10; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({
        map: cloudTex, transparent: true, opacity: .1 + rand() * .1, color: 0x8a9a7a,
        depthWrite: false, fog: false,
      }));
      sp.position.set((rand() - .5) * 160, 18 + rand() * 18, -50 - rand() * 140);
      sp.scale.set(24 + rand() * 28, 8 + rand() * 7, 1);
      g.add(sp);
    }
    world.group.add(g);
  }

  /* 药谷的天上挂着一颗病黄的日头。 */
  makeCelestial({
    dir: new THREE.Vector3(0.3, 0.18, -0.9),
    size: 46, color: 0xe8dfa0, opacity: .3,
  });

  /* 瘴气：贴地绿雾 + 深处浓雾团 */
  makeMistLayer({ color: 0x9fc48a, opacity: .09, y: .9, size: 240, scale: .03, speed: .016, height: 4.5 });
  makeMistLayer({ color: 0x86b07a, opacity: .035, y: 2.6, size: 280, scale: .018, speed: .009, height: 12 });
  {
    const wisps = [];
    for (let i = 0; i < 22; i++) {
      const z = 4 - rand() * 146;
      const x = pathX(z) + (rand() - .5) * 26;
      const deep = smoothstep(-40, -100, z);
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({
        map: mistTex, transparent: true,
        opacity: .04 + deep * .09 + rand() * .04,
        color: 0xa8c890, depthWrite: false,
      }));
      sp.position.set(x, groundHeight(x, z) + 1.0 + rand() * 2.4, z);
      sp.scale.set(16 + rand() * 24, 4 + rand() * 7, 1);
      sp.userData = { x0: x, phase: rand() * 9, speed: .06 + rand() * .1, base: sp.material.opacity };
      world.group.add(sp);
      wisps.push(sp);
    }
    addUpdater((t) => {
      for (const sp of wisps) {
        const u = sp.userData;
        sp.position.x = u.x0 + Math.sin(t * u.speed + u.phase) * 5.2;
        sp.material.opacity = u.base * (.75 + Math.sin(t * .3 + u.phase) * .25);
      }
    });
  }

  /* 斜光 */
  for (let i = 0; i < 6; i++) {
    const z = -6 - i * 24;
    const x = pathX(z) + (i % 2 ? -1 : 1) * (8 + rand() * 5);
    makeGodShaft({
      x, z, height: 12 + rand() * 4, width: 6 + rand() * 3,
      color: 0xd8e2a0, opacity: .04 + rand() * .012,
      tilt: .26 + rand() * .1, yaw: rand() * 1.4,
    });
  }

  /* 孢粉与萤 */
  makeParticleField({
    mode: 'spore', count: 280, area: [100, 160], center: [0, -66],
    color: 0xa8e08a, size: 7, speed: .8, opacity: .65, spreadY: [.8, 9],
  });
  makeParticleField({
    mode: 'dust', count: 160, area: [70, 140], center: [0, -60],
    color: 0xd8e2b0, size: 4, speed: 1, opacity: .45, spreadY: [1, 8],
  });

  /* 敌人 */
  makeContactShadows(shadowPts, { opacity: .3 });
  /* 出怪节奏：-30/-62 毒瘴术士（保持 5–8m，起手 .66s 落毒池，冷却 2.6s）
     → -44 毒牙幼兽（扑咬，起手 .38s/冷却 1.5s）→ -88 瘴母精英（双毒池，二段间隔 .42s）
     → -106 守药兽精英（冲锋 + 二段，起手 .50s/冷却 1.8s）
     → -131 药王化身 Boss（HP16/伤害16；二相每 6.5s 瘴爆三连，1.15s 起手）。 */
  const shade = a.enemyRig;
  if (shade) {
    createEnemy(shade, {
      id: 'yaogu-e0', kind: 'miasma', behavior: 'ranged', x: pathX(-30) + 2.4, z: -30,
      height: 1.82, hp: 3, damage: 7, reach: 1.35, speed: 1.1, aggro: 11,
      color: 0x6a8d76, emissive: 0x2a5b3a, opacity: .8, phase: .6,
    });
    createEnemy(shade, {
      id: 'yaogu-e1', kind: 'miasma', behavior: 'ranged', x: pathX(-62) - 2.6, z: -62,
      height: 1.82, hp: 4, damage: 8, reach: 1.35, speed: 1.15, aggro: 11,
      color: 0x6a8d76, emissive: 0x2a5b3a, opacity: .8, phase: 2.2,
    });
    createEnemy(shade, {
      id: 'yaogu-e2', kind: 'miasma', behavior: 'elite-ranged', x: pathX(-88) + 3.2, z: -88,
      height: 2.25, hp: 5, damage: 10, reach: 1.75, speed: 1.25, aggro: 13,
      color: 0x5f7d6a, emissive: 0x355b2a, opacity: .86, elite: true, phase: 1.4,
      name: '瘴母',
    });
    /* 关底药王：二相是瘴爆三连（三圈错开），破关掉药王瘴核并自动开回程阵。 */
    createEnemy(shade, {
      id: 'yaogu-boss', kind: 'miasma', behavior: 'boss', x: pathX(-131) - 1.4, z: -131,
      height: 3.6, hp: 16, damage: 16, reach: 2.9, speed: 1.5, aggro: 18,
      color: 0x5f7d6a, emissive: 0x1a4a2a, opacity: .88,
      boss: true, name: '药王化身', phase: 0,
      specialStyle: 'miasma',
      bossDrop: { id: 'yaogu_core', n: 1, name: '药王瘴核' },
    });
  }
  if (shade) {
    createEnemy(shade, {
      id: 'yaogu-guard', kind: 'beast', behavior: 'elite-charge', x: pathX(-106) + 4.8, z: -106,
      height: 2.5, hp: 9, damage: 13, reach: 2.2, speed: 1.65, aggro: 15,
      color: 0x7a7a5e, emissive: 0x2a2a12, opacity: .95,
      elite: true, name: '守药兽', phase: 2.8,
    });
    createEnemy(shade, {
      id: 'yaogu-cub', kind: 'beast', behavior: 'lunge', x: pathX(-44) + 6.2, z: -44,
      height: 1.3, hp: 3, damage: 8, reach: 1.5, speed: 1.6, aggro: 11,
      color: 0x7a7a5e, emissive: 0x2a2a12, opacity: .9, phase: .8,
    });
  }
  /* 药谷的妖气是草绿色的，不是别处的血红。 */
  world.enemies.forEach((e) => {
    e.aura.color.setHex(e.kind === 'beast' ? 0x7a8a2a : 0x4a7a2a);
    e.aura.intensity = e.elite ? 14 : 8;
  });
}

export default {
  id: 'yaogu',
  name: '药 谷',
  en: 'THE HERB VALLEY',
  sub: '药香与瘴气 · 越深越险',
  env: {
    fog: { color: 0x54664a, density: 0.0098 },
    envMapIntensity: 0.9,
    sky: {
      top: 0x18201a, mid: 0x3a4a34, horizon: 0x7a7a48,
      sunDir: new THREE.Vector3(0.28, 0.16, -0.9),
      sunColor: 0xffd890, sunAmt: .34, cloud: .2, stars: .04,
    },
    light: {
      sunDir: new THREE.Vector3(0.28, 0.24, -0.9),
      sunColor: 0xffd090, sunInt: 2.5,
      hemiSky: 0x8fa070, hemiGround: 0x40381f, hemiInt: 1.32,
      fillColor: 0x9fb080, fillInt: .42,
    },
    exposure: 1.04,
    bloom: { strength: .26, radius: .78, threshold: .82 },
    grade: { tint: [0.012, 0.026, -0.008], sat: 1.0, vignette: .35, grain: .02, contrast: .2 },
  },
  bounds: { x: 58, zMin: -150, zMax: 18 },
  spawns: {
    entry: { x: pathX(8) + 1.2, z: 5, yaw: Math.PI },
  },
  regions: [
    { name: '药 谷 谷 口', zMin: -26, zMax: 20 },
    { name: '湿 洼 药 田', zMin: -70, zMax: -26 },
    { name: '毒 雾 深 处', zMin: -112, zMax: -70 },
    { name: '守 药 崖', zMin: -150, zMax: -112 },
  ],
  minimap: { xMin: -40, xMax: 40, zMin: -150, zMax: 20, path: pathX },
  groundHeight,
  hazardAt: poisonAt,
  build,
};
