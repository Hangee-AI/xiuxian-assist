/* 灵墟 · 雾林外径
 * ------------------------------------------------------------
 * 第一张箱庭：进门是雾、石灯和一条看得见的路。
 * 主路一直通向心渊塔前（塔门还闭着），岔路尽头是药谷的旧门楼。
 * 这里教的是：循灯、看路、遇妖、回龛。
 */
import { THREE } from '../core.js';
import {
  world, rand, LOW, clamp, smoothstep,
  loadGLTF, loadTex, loadGroundTextures, buildTerrain, prep, fitHeight, fitGround, makeLantern, makeRadialTexture,
  registerShrine, addCollider, addInteractable, addUpdater,
  makeLightShaft, makeMistLayer, makeParticleField, makeGodShaft, makeWater,
  spawnFireflies, windify, glowTex, mistTex, cloudTex, getStoneTexture, createEnemy, sanitizeModel, makeCelestial, makeContactShadows,
  scatterGroundDetail, scatterRocks, makePropLOD,
} from '../core.js';

/* ------------------------------ 地形 ------------------------------ */

/* 主路：手工控制点 (z, x)，Catmull-Rom 求值后烘成查表。
   原先是一条 sin 叠 sin，弯得均匀，走起来像走廊；
   现在这串弯照着“窄口 → 林间空场 → 收进塔前”排过。 */
const PATH_KNOTS = [
  [48, 7.2], [34, 4.6], [20, 1.2], [8, -1.6], [-4, -3.6],
  [-18, -3.2], [-30, 0.2], [-42, 2.4], [-54, 0.4], [-66, -3.8],
  [-80, -5.4], [-94, -2.6], [-108, 0.8], [-122, -0.6], [-136, -3.4],
  [-150, -1.6], [-166, 0.4], [-182, 1.2],
];
const TRAIL_KNOTS = [
  [-24, 7.0], [-36, 13.5], [-50, 17.0], [-64, 14.0], [-78, 19.5],
  [-92, 22.5], [-106, 18.0], [-120, 11.0], [-134, 5.5],
];

function splineX(knots) {
  const n = knots.length;
  const tan = new Array(n);
  for (let i = 0; i < n; i++) {
    const a = knots[Math.max(0, i - 1)];
    const b = knots[Math.min(n - 1, i + 1)];
    /* z 是递减的，分母保留符号；夹绝对值会把切线放大一千倍 */
    const dz = b[0] - a[0];
    tan[i] = (b[1] - a[1]) / (Math.abs(dz) < 1e-3 ? (dz < 0 ? -1e-3 : 1e-3) : dz);
  }
  return (z) => {
    if (z >= knots[0][0]) return knots[0][1] + tan[0] * (z - knots[0][0]);
    if (z <= knots[n - 1][0]) return knots[n - 1][1] + tan[n - 1] * (z - knots[n - 1][0]);
    let i = 0;
    while (i < n - 2 && z < knots[i + 1][0]) i++;
    const z0 = knots[i][0];
    const z1 = knots[i + 1][0];
    const h = z1 - z0;
    const t = (z - z0) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * knots[i][1]
      + (t3 - 2 * t2 + t) * h * tan[i]
      + (-2 * t3 + 3 * t2) * knots[i + 1][1]
      + (t3 - t2) * h * tan[i + 1];
  };
}

/* 地形每帧要问几千次曲线，烘成 0.5 米一格的表，查表比走插值便宜 */
function bakeLut(fn, zMax, zMin, step) {
  const n = Math.ceil((zMax - zMin) / step) + 1;
  const lut = new Float32Array(n);
  for (let i = 0; i < n; i++) lut[i] = fn(zMax - i * step);
  return { zMax, step, n, lut };
}
function lutAt(L, z) {
  const f = (L.zMax - z) / L.step;
  if (f <= 0) return L.lut[0];
  if (f >= L.n - 1) return L.lut[L.n - 1];
  const i = Math.floor(f);
  const t = f - i;
  return L.lut[i] * (1 - t) + L.lut[i + 1] * t;
}

const PATH_LUT = bakeLut(splineX(PATH_KNOTS), 52, -190, 0.5);
const TRAIL_LUT = bakeLut(splineX(TRAIL_KNOTS), -18, -142, 0.5);

function pathX(z) { return lutAt(PATH_LUT, z); }
function trailX(z) { return pathX(z) + lutAt(TRAIL_LUT, z); }
function trailBlend(z) {
  return smoothstep(-26, -42, z) * (1 - smoothstep(-108, -132, z));
}
function distToTrail(x, z) {
  const a = Math.abs(x - pathX(z));
  const b = Math.abs(x - trailX(z)) + 6;
  return Math.min(a, b);
}
function groundHeight(x, z) {
  const d = Math.abs(x - pathX(z));
  const broad = Math.sin(x * 0.072 + z * 0.028) * 1.4 + Math.cos(z * 0.055) * 1.1;
  const detail = Math.sin(x * 0.42) * Math.cos(z * 0.31) * 0.18;
  /* 谷坡：离路越远抬得越高，把路夹在中间 */
  const sideLift = smoothstep(8, 40, d) * 4.8;
  /* 路槽：路心压低 0.42 米，两侧壅起一道土埂——
     路要像被踩出来的，而不是画在地上的一张皮 */
  const trench = -smoothstep(3.6, 0, d) * 0.34;
  const berm = smoothstep(1.8, 3.8, d) * smoothstep(6.2, 3.8, d) * 0.18;
  let h = broad * (0.26 + smoothstep(3, 18, d) * 0.74) + detail + sideLift + trench + berm;

  const tb = trailBlend(z);
  if (tb > 0) {
    const td = Math.abs(x - trailX(z));
    const terrace = smoothstep(20, 4, td) * (.35 + Math.sin(z * .08) * .25);
    const ridge = smoothstep(10, 34, td) * 4.6;
    h += tb * (ridge - terrace);
  }

  /* 台地：离主路远的一侧压成一级级石台，把光滑山坡打断 */
  const terr = smoothstep(9, 17, d) * (1 - tb);
  if (terr > 0.001) {
    const stepH = 0.9;
    const raw = h / stepH;
    const k = Math.floor(raw);
    const f = raw - k;
    const quant = (k + smoothstep(.7, .95, f)) * stepH;
    h += (quant - h) * terr * 0.85;
  }
  return h;
}

/* ------------------------------ 资产 ------------------------------ */

async function loadAssets() {
  const names = [
    'models/char1-model.glb', 'tower-low.glb', 'abyss/shade.glb',
    'mega/Realistic_Beech_Tree_3D_Vegetation-b9989d64/scene.gltf',
    'mega/Dead_Tree-32d7481a/rlthg_tier_2.gltf',
    'mega/Wild_Grass-50d9a417/vlkhcbxia_tier_2.gltf',
    'mega/Grass_Clumps-e6d0a66a/qmBr2_tier_2.gltf',
    'mega/Old_Gravestone-656f0685/wjuvde0qx_tier_2.gltf',
    'mega/Stone_Pillar-15ef9b82/sehwz_tier_2.gltf',
    'gate-ruin.glb', 'stele.glb', 'pillar-broken.glb', 'pillar-fallen.glb',
    'pillar-tall.glb', 'rubble-pile.glb', 'wall-niche.glb', 'wall.glb', 'banner.glb', 'statue-hand.glb',
    'mega/Game_ready_grass-ce4a3934/scene.gltf',
    'hero-char1.glb',
  ];
  const keys = ['hero', 'tower', 'shade', 'beech', 'dead', 'wildGrass', 'grassClumps', 'gravestone', 'stonePillar', 'gateRuin', 'stele', 'pillarBroken', 'pillarFallen', 'pillarTall', 'rubble', 'wallNiche', 'wall', 'banner', 'statueHand', 'gameGrass', 'enemyRig'];
  const arr = await Promise.all(names.map((n) => loadGLTF(n)));
  const out = {};
  keys.forEach((k, i) => { out[k] = arr[i]; });
  return out;
}

/* ------------------------------ 场景搭建 ------------------------------ */

async function build() {
  const a = await loadAssets();
  /* 地面 */
  const gt = await loadGroundTextures();
  /* 顶点色只做色偏与明暗，不能当颜色用：地面贴图本身已经很暗，
     再乘一层深绿会直接把地面压成黑。 */
  const cGrass = new THREE.Color().setRGB(0.78, 1.00, 0.62);
  const cMoss = new THREE.Color().setRGB(0.92, 1.06, 0.74);
  const cPath = new THREE.Color().setRGB(1.55, 1.38, 1.02);
  const cBranch = new THREE.Color().setRGB(1.10, 1.10, 0.84);
  const cWet = new THREE.Color().setRGB(0.68, 0.94, 0.88);
  const cRuin = new THREE.Color().setRGB(1.16, 1.16, 1.10);
  const cPlaza = new THREE.Color().setRGB(1.34, 1.22, 1.00);
  buildTerrain({
    width: 170, depth: 240, segX: 200, segZ: 280, centerZ: -55,
    height: groundHeight,
    ground: gt, repeat: [16, 22], roughness: .88, bright: 1.22, ao: .55,
    mask(x, z, y, slope, m) {
      const d = Math.abs(x - pathX(z));
      const td = Math.abs(x - trailX(z));
      const path = Math.max(
        1 - smoothstep(1.5, 4.0, d),
        (1 - smoothstep(1.2, 3.4, td)) * trailBlend(z)
      );
      const poolD = Math.hypot(x - (pathX(-32) + 7.5), z + 28);
      const wet = (1 - smoothstep(7, 20, poolD)) * .85;
      const rock = smoothstep(.14, .48, slope);
      const grass = Math.max(0, 1 - path - rock);
      m.set(path, grass, rock, wet);
    },
    colorize(x, z, y, c) {
      const d = Math.abs(x - pathX(z));
      const path = 1 - smoothstep(1.7, 4.4, d);
      const td = Math.abs(x - trailX(z));
      const branch = (1 - smoothstep(1.6, 4.4, td)) * trailBlend(z);
      const moss = smoothstep(4, 18, Math.min(d, td + 4)) * (0.45 + Math.sin(x * .4 + z * .31) * .18);
      const wet = smoothstep(-4, -1, Math.sin(z * .17 + x * .24)) * .25;
      c.copy(cGrass).lerp(cMoss, moss).lerp(cWet, wet).lerp(cPath, path).lerp(cBranch, branch * .72);
      const poolD = Math.hypot(x - (pathX(-32) + 7.5), z + 28);
      c.lerp(cWet, (1 - smoothstep(9, 22, poolD)) * .55);
      const tb = trailBlend(z);
      c.lerp(cRuin, tb * smoothstep(9, 3, Math.abs(x - trailX(z))) * .25);
      if (z < -118) c.lerp(cPlaza, smoothstep(-118, -140, z) * .52);
    },
  });

  /* 地面的石子、草簇、枯枝：先把脚下做实，再谈光 */
  scatterGroundDetail({
    pathX, groundHeight, zFrom: 32, zTo: -152, spread: 16,
    pebbles: 1500, tufts: 2400, twigs: 190,
  });

  /* 路面碎石 */
  const shadowPts = [];
  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0xc2bcaa, map: getStoneTexture(), roughness: 0.9, metalness: 0.02, vertexColors: true,
  });
  const stoneGeo = new THREE.CylinderGeometry(1, 1.12, 0.11, 7);
  stoneGeo.setAttribute('color', new THREE.Float32BufferAttribute(
    new Float32Array(stoneGeo.attributes.position.count * 3).fill(1), 3));
  const total = 130 + 78;
  const stones = new THREE.InstancedMesh(stoneGeo, stoneMat, total);
  stones.castShadow = stones.receiveShadow = true;
  const m4 = new THREE.Matrix4();
  const q4 = new THREE.Quaternion();
  const s4 = new THREE.Vector3();
  const c4 = new THREE.Color();
  const shadeStone = (i) => {
    const t = .72 + rand() * .46;
    c4.setRGB(t, t * (.96 + rand() * .06), t * (.86 + rand() * .12));
    stones.setColorAt(i, c4);
  };
  for (let i = 0; i < 130; i++) {
    const z = 31 - i * 1.42 + (rand() - .5) * .42;
    const x = pathX(z) + (rand() - .5) * 1.65;
    q4.setFromEuler(new THREE.Euler((rand() - .5) * .08, rand() * Math.PI, (rand() - .5) * .08));
    s4.set(.52 + rand() * .52, .65 + rand() * .35, .38 + rand() * .42);
    m4.compose(new THREE.Vector3(x, groundHeight(x, z) + .035, z), q4, s4);
    stones.setMatrixAt(i, m4);
    shadeStone(i);
  }
  for (let i = 0; i < 78; i++) {
    const z = -30 - i * 1.06 + (rand() - .5) * .5;
    const x = trailX(z) + (rand() - .5) * 1.5;
    q4.setFromEuler(new THREE.Euler((rand() - .5) * .1, rand() * Math.PI, (rand() - .5) * .1));
    s4.set(.42 + rand() * .38, .55 + rand() * .3, .34 + rand() * .32);
    m4.compose(new THREE.Vector3(x, groundHeight(x, z) + .035, z), q4, s4);
    stones.setMatrixAt(130 + i, m4);
    shadeStone(130 + i);
  }
  stones.instanceColor.needsUpdate = true;
  world.group.add(stones);

  /* 树与石 */
  const placeTree = (source, height, x, z, rot, tint = null, wind = 0.05) => {
    const inst = fitHeight(source, height);
    prep(inst, true, true);
    inst.traverse((o) => {
      if (!o.isMesh) return;
      o.material = o.material.clone();
      /* 扫描模型的原色偏白，直接放进雾林会像一块发光的石膏。
         整体压暗到六成，再用 tint 区分树种。 */
      if (o.material.color) {
        o.material.color.multiplyScalar(.58);
        if (tint) o.material.color.multiply(tint);
        const n = (o.name || '').toLowerCase();
        /* 山毛榉的树皮原色是冷灰白，贴上雾林会反光成一块石膏 */
        if (!tint && n.includes('trunk')) o.material.color.multiply(new THREE.Color(.72, .68, .56));
        if (!tint && n.includes('leaves')) o.material.color.multiply(new THREE.Color(.62, .78, .5));
      }
      if (wind) windify(o.material, { amp: wind, heightRef: 8 });
    });
    inst.position.set(x, groundHeight(x, z) - .04, z);
    inst.rotation.y = rot;
    world.group.add(makePropLOD(inst, { kind: 'tree', x, z, proxyColor: 0x39432f }));
    addCollider({ x, z, r: height * .12 });
    shadowPts.push({ x, z, r: height * .52 });
    return inst;
  };
  if (a.beech?.scene) {
    for (let z = 28; z > -154; z -= 4.2) {
      for (const side of [-1, 1]) {
        if (rand() < .16) continue;
        if (z > -22 && rand() < .55) continue;
        const dist = 11.5 + rand() * 24;
        const x = pathX(z) + side * dist + (rand() - .5) * 3.2;
        if (distToTrail(x, z) < 5 && z < -24 && z > -136) continue;
        placeTree(a.beech.scene, 6.4 + rand() * 4.6, x, z + (rand() - .5) * 3, rand() * Math.PI * 2);
      }
    }
  }
  if (a.dead?.scene) {
    for (let i = 0; i < 14; i++) {
      const z = 18 - i * 12.5 + (rand() - .5) * 5;
      const side = i % 2 ? -1 : 1;
      const x = pathX(z) + side * (6.4 + rand() * 7.2);
      placeTree(a.dead.scene, 5.2 + rand() * 3.6, x, z, rand() * Math.PI * 2, new THREE.Color(.62, .68, .65), .03);
    }
  }
  /* 乱石：换成程序化低模套件，整张图只占三次绘制 */
  scatterRocks({
    pathX, groundHeight, zFrom: 32, zTo: -156, near: 5.5, spread: 30,
    count: 46, minH: .5, maxH: 1.8, maxW: 3.0,
  }).forEach((p) => {
    addCollider({ x: p.x, z: p.z, r: Math.max(.45, p.r) });
    shadowPts.push({ x: p.x, z: p.z, r: p.r * 1.35 });
  });

  /* 远景针叶树墙 */
  const treeCount = LOW ? 60 : 110;
  const trunkGeo = new THREE.CylinderGeometry(.16, .36, 4.2, 7);
  trunkGeo.translate(0, 2.1, 0);
  const leafAGeo = new THREE.ConeGeometry(1.65, 5.2, 8);
  leafAGeo.translate(0, 3.6, 0);
  const leafBGeo = new THREE.ConeGeometry(1.02, 3.4, 7);
  leafBGeo.translate(0, 6.3, 0);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6a563d, roughness: .94 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x57833f, roughness: .86 });
  windify(leafMat, { amp: .1, speed: 1.2, heightRef: 9 });
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCount);
  const leavesA = new THREE.InstancedMesh(leafAGeo, leafMat, treeCount);
  const leavesB = new THREE.InstancedMesh(leafBGeo, leafMat, treeCount);
  trunks.castShadow = leavesA.castShadow = leavesB.castShadow = true;
  const dummy = new THREE.Object3D();
  const col = new THREE.Color();
  for (let i = 0; i < treeCount; i++) {
    const z = -72 - rand() * 128;
    const side = rand() < .5 ? -1 : 1;
    const dist = 24 + Math.pow(rand(), .7) * 34;
    const x = pathX(z) + side * dist + (rand() - .5) * 3.4;
    if (distToTrail(x, z) < 9 && z > -132) { i--; continue; }
    const h = 6.5 + rand() * 8.5;
    const yaw = rand() * Math.PI * 2;
    dummy.position.set(x, groundHeight(x, z) - .18, z);
    dummy.rotation.set(0, yaw, (rand() - .5) * .07);
    dummy.scale.set(.75 + rand() * .55, h / 9, .75 + rand() * .55);
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);
    dummy.position.y = groundHeight(x, z) - .12;
    dummy.scale.set(1.05, .95, 1.05);
    dummy.updateMatrix();
    leavesA.setMatrixAt(i, dummy.matrix);
    dummy.position.y = groundHeight(x, z) + .35;
    dummy.scale.setScalar(.8);
    dummy.updateMatrix();
    leavesB.setMatrixAt(i, dummy.matrix);
    col.setHSL(.32 + rand() * .05, .40 + rand() * .14, .32 + rand() * .10);
    leavesA.setColorAt(i, col);
    leavesB.setColorAt(i, col.clone().multiplyScalar(1.12));
  }
  if (leavesA.instanceColor) leavesA.instanceColor.needsUpdate = true;
  if (leavesB.instanceColor) leavesB.instanceColor.needsUpdate = true;
  world.group.add(trunks, leavesA, leavesB);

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
    if (material.color) material.color.multiply(new THREE.Color(.42, .52, .28));
    windify(material, { amp: .05, speed: 2.2, heightRef: 1.4 });
    const inst = new THREE.InstancedMesh(geo, material, n);
    inst.receiveShadow = true;
    const d = new THREE.Object3D();
    for (let i = 0; i < n; i++) {
      const z = 34 - rand() * 194;
      /* 三分之一贴路边长，镜头扫过去才有层次。 */
      const dd = i % 3 === 0 ? 1.5 + rand() * 2.8 : 2.6 + rand() * 24;
      const x = pathX(z) + (rand() < .5 ? -1 : 1) * dd;
      if (distToTrail(x, z) < 3.4 && z < -28 && z > -132) { i--; continue; }
      d.position.set(x, groundHeight(x, z) - .02, z);
      d.rotation.set(0, rand() * Math.PI * 2, 0);
      d.scale.setScalar(hMin + rand() * (hMax - hMin));
      d.updateMatrix();
      inst.setMatrixAt(i, d.matrix);
    }
    world.group.add(inst);
  };
  scatterGrass(a.wildGrass?.scene, 280, .22, .5);
  scatterGrass(a.grassClumps?.scene, 220, .16, .38);
  scatterGrass(a.gameGrass?.scene, 180, .18, .4);

  /* 树桩与菌子：竖直的物件怎么都不会悬空。 */
  {
    const stumpMat = new THREE.MeshStandardMaterial({ color: 0x4a3a26, roughness: .96 });
    const stumpGeo = new THREE.CylinderGeometry(.34, .46, 1, 8);
    stumpGeo.translate(0, .5, 0);
    const n = LOW ? 5 : 12;
    const stumps = new THREE.InstancedMesh(stumpGeo, stumpMat, n);
    stumps.castShadow = stumps.receiveShadow = true;
    const dm = new THREE.Object3D();
    for (let i = 0; i < n; i++) {
      const z = 8 - rand() * 120;
      const side = rand() < .5 ? -1 : 1;
      const x = pathX(z) + side * (3.2 + rand() * 7);
      dm.position.set(x, groundHeight(x, z) - .14, z);
      dm.rotation.set((rand() - .5) * .05, rand() * Math.PI, (rand() - .5) * .05);
      dm.scale.set(.7 + rand() * .7, .5 + rand() * .8, .7 + rand() * .7);
      dm.updateMatrix();
      stumps.setMatrixAt(i, dm.matrix);
    }
    world.group.add(stumps);

    const capGeo = new THREE.SphereGeometry(.1, 7, 5);
    capGeo.scale(1, .5, 1);
    const stemGeo = new THREE.CylinderGeometry(.03, .04, .24, 5);
    const capMat = new THREE.MeshStandardMaterial({ color: 0x7e93a8, emissive: 0x142a44, emissiveIntensity: .5, roughness: .65 });
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x9a9a80, roughness: .8 });
    const mN = LOW ? 20 : 46;
    const caps = new THREE.InstancedMesh(capGeo, capMat, mN);
    const stems = new THREE.InstancedMesh(stemGeo, stemMat, mN);
    for (let i = 0; i < mN; i++) {
      const z = 12 - rand() * 140;
      const x = pathX(z) + (rand() < .5 ? -1 : 1) * (1.6 + rand() * 7);
      const y = groundHeight(x, z);
      const sc = .7 + rand() * .9;
      dm.position.set(x, y + .12, z);
      dm.rotation.set(0, rand() * 6.28, 0);
      dm.scale.setScalar(sc);
      dm.updateMatrix();
      stems.setMatrixAt(i, dm.matrix);
      dm.position.set(x, y + .28, z);
      dm.rotation.set((rand() - .5) * .3, rand() * 6.28, 0);
      dm.scale.setScalar(sc);
      dm.updateMatrix();
      caps.setMatrixAt(i, dm.matrix);
    }
    world.group.add(stems, caps);
  }

  /* 遗迹 */
  const relic = (source, x, z, height, yaw = 0, tilt = 0, solid = false) => {
    if (!source?.scene) return null;
    const inst = fitHeight(source.scene, height);
    prep(inst, true, true);
    inst.position.set(x, groundHeight(x, z) - .16, z);
    inst.rotation.y = yaw;
    inst.rotation.z = tilt;
    world.group.add(makePropLOD(inst, { kind: 'stone', x, z, decals: true, proxyColor: 0x625f54 }));
    if (solid) addCollider({ x, z, r: Math.max(.4, height * .22) });
    shadowPts.push({ x, z, r: Math.max(.6, height * .5) });
    return inst;
  };
  for (let i = 0; i < 22; i++) {
    const z = 30 - rand() * 178;
    const side = rand() < .5 ? -1 : 1;
    const x = pathX(z) + side * (4 + rand() * 13);
    if (distToTrail(x, z) < 4) continue;
    relic(rand() < .6 ? a.gravestone : a.stonePillar, x, z, .7 + rand() * .9, rand() * Math.PI * 2, (rand() - .5) * .14, true);
  }

  /* 落叶贴地 */
  const decalTex = makeRadialTexture('rgba(28,42,26,.62)', 'rgba(28,42,26,0)', 128);
  const decalGeo = new THREE.CircleGeometry(1, 24);
  decalGeo.rotateX(-Math.PI / 2);
  const decalMat = new THREE.MeshBasicMaterial({
    map: decalTex, transparent: true, opacity: .5, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
  });
  const decalN = LOW ? 90 : 210;
  const decals = new THREE.InstancedMesh(decalGeo, decalMat, decalN);
  decals.renderOrder = 1;
  const dd = new THREE.Object3D();
  for (let i = 0; i < decalN; i++) {
    const z = 34 - rand() * 194;
    const dist = 1.6 + rand() * 20;
    const x = pathX(z) + (rand() < .5 ? -1 : 1) * dist;
    if (distToTrail(x, z) < 1.8 && z < -28 && z > -132) { i--; continue; }
    dd.position.set(x, groundHeight(x, z) + .014, z);
    dd.rotation.set(0, rand() * Math.PI * 2, 0);
    const s = .7 + rand() * 2.6;
    dd.scale.set(s, 1, s * (.6 + rand() * .7));
    dd.updateMatrix();
    decals.setMatrixAt(i, dd.matrix);
    col.setHSL(.25 + rand() * .08, .22 + rand() * .14, .18 + rand() * .10);
    decals.setColorAt(i, col);
  }
  if (decals.instanceColor) decals.instanceColor.needsUpdate = true;
  world.group.add(decals);

  /* 石灯道 */
  for (let i = 0; i < 15; i++) {
    const z = 16 - i * 11.2;
    const side = i % 2 ? -1 : 1;
    makeLantern(pathX(z) + side * 3.0, z, .9 + (i % 3) * .06, true);
  }
  for (let i = 0; i < 7; i++) {
    const z = -34 - i * 11;
    makeLantern(trailX(z) + (i % 2 ? 2.3 : -2.3), z, .8, true);
  }

  /* 灵龛 */
  registerShrine({ id: 'entry', name: '入 山 灵 龛', x: pathX(25) - 3.6, z: 25, main: true });
  registerShrine({ id: 'midway', name: '半 山 灵 龛', x: pathX(-70) + 3.6, z: -70 });
  registerShrine({ id: 'tower', name: '塔 前 灵 龛', x: pathX(-139) + 3.6, z: -139 });
  registerShrine({ id: 'branch', name: '断 崖 灵 龛', x: trailX(-96), z: -96 });

  /* 石拱门 */
  const stoneMap = getStoneTexture();
  const archStone = new THREE.MeshStandardMaterial({ map: stoneMap, color: 0x8b897a, roughness: .96 });
  const mossMat = new THREE.MeshStandardMaterial({ color: 0x5a6f46, roughness: .9 });
  for (const site of [{ z: -32, h: 5.2 }, { z: -108, h: 5.6 }]) {
    const x = pathX(site.z);
    const g = new THREE.Group();
    g.position.set(x, groundHeight(x, site.z) - .12, site.z);
    for (const sx of [-4.2, 4.2]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(.85, site.h, .85), archStone);
      post.position.set(sx, site.h / 2, 0);
      post.castShadow = post.receiveShadow = true;
      g.add(post);
      const moss = new THREE.Mesh(new THREE.BoxGeometry(.92, .6, .92), mossMat);
      moss.position.set(sx, .3, 0);
      g.add(moss);
    }
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(9.25, .7, .95), archStone);
    lintel.position.set(0, site.h + .35, 0);
    lintel.castShadow = true;
    g.add(lintel);
    world.group.add(g);
    const flame = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTex, color: 0xffd08a, transparent: true, opacity: .4,
      blending: THREE.AdditiveBlending, depthWrite: false,
    }));
    flame.scale.set(.6, .6, 1);
    flame.position.set(x, site.h + 1.2, site.z);
    world.group.add(flame);
    const pl = new THREE.PointLight(0xffd9a2, 22, 12, 2);
    pl.position.set(x, site.h + 1.0, site.z);
    world.group.add(pl);
    addUpdater((t) => {
      flame.material.opacity = .34 + Math.sin(t * 3.2 + site.z) * .08;
      pl.intensity = 17 + Math.sin(t * 3.0 + site.z) * 2.5;
    });
    addCollider({ x: x - 4.2, z: site.z, r: .5 });
    addCollider({ x: x + 4.2, z: site.z, r: .5 });
  }

  /* 水潭 */
  makeWater({
    x: pathX(-32) + 7.5, z: -28, w: 22, d: 14,
    color: 0x101c20, sky: 0x7a8a80, sun: 0xffd9a8, opacity: .86,
  });

  /* 区域一：水潭残垣 */
  const poolX = pathX(-32) + 7.5;
  relic(a.wall, poolX + 9, -30, 3.2, .6, .06, true);
  relic(a.pillarBroken, poolX + 5.5, -37, 2.1, .3, .12, true);
  relic(a.pillarBroken, poolX - 4, -26, 1.5, 1.1, .05);
  for (let i = 0; i < 5; i++) {
    const ang = i / 5 * Math.PI * 2;
    relic(a.rubble, poolX + Math.cos(ang) * 10, -32 + Math.sin(ang) * 7, .7 + rand() * .5, rand() * 3);
  }

  /* 区域二：断崖碑林 */
  for (let i = 0; i < 10; i++) {
    const z = -38 - i * 6.4;
    const side = i % 2 ? -1 : 1;
    const x = trailX(z) + side * (5.2 + rand() * 2.2);
    if (distToTrail(x, z) < 4) continue;
    relic(rand() < .55 ? a.stele : a.pillarBroken, x, z, 1.4 + rand() * .9, rand() * Math.PI * 2, (rand() - .5) * .18, true);
  }

  /* 区域三：塔前广场 */
  const tz = -134;
  const tx = pathX(tz);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const z = tz + 12 - i * 7.5;
      relic(i % 2 ? a.pillarTall : a.pillarBroken, tx + side * 9.5, z, 3.6 + rand() * .8, rand() * .3, (rand() - .5) * .1, true);
    }
    relic(a.wallNiche, tx + side * 15, tz + 2, 3.4, side * .5, 0, true);
    relic(a.wall, tx + side * 19, tz - 8, 3.0, side * .8, .05, true);
  }
  for (let i = 0; i < 2; i++) {
    relic(a.banner, tx + (i ? 6 : -6), tz + 8, 3.2, 0, .05);
  }

  /* 断崖祭台 */
  {
    const z = -96;
    const x = trailX(z);
    const g = new THREE.Group();
    g.position.set(x, groundHeight(x, z), z);
    world.group.add(g);
    const stone = new THREE.MeshStandardMaterial({ color: 0x9a9a8e, roughness: .94 });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.9, .45, 12), stone);
    base.position.y = .2;
    base.receiveShadow = true;
    g.add(base);
    const dais = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.7, .75, 10), stone);
    dais.position.y = .8;
    dais.castShadow = dais.receiveShadow = true;
    g.add(dais);
    for (let i = 0; i < 6; i++) {
      const ang = i / 6 * Math.PI * 2;
      const p = new THREE.Mesh(new THREE.BoxGeometry(.5, 1.9 + rand() * .7, .5), stone);
      p.position.set(Math.cos(ang) * 3.1, 1.2, Math.sin(ang) * 3.1);
      p.rotation.z = (rand() - .5) * .16;
      p.castShadow = true;
      g.add(p);
    }
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(2.5, 2.85, 48),
      new THREE.MeshBasicMaterial({ color: 0xd8b66c, transparent: true, opacity: .16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 1.22;
    g.add(ring);
    addUpdater((t) => { ring.material.opacity = .13 + Math.sin(t * 1.5) * .05; });
    addCollider({ x: x - 3.1, z, r: .45 });
    addCollider({ x: x + 3.1, z, r: .45 });
  }

  /* 远塔 */
  if (a.tower) {
    const t = fitHeight(a.tower.scene, 36);
    prep(t, true, true);
    const z = -184;
    const x = pathX(z) + 2;
    t.position.set(x, groundHeight(x, z) - .8, z);
    t.rotation.y = .08;
    world.group.add(t);
    const baseGlow = new THREE.PointLight(0xbfd8e8, 55, 42, 2);
    baseGlow.position.set(x, 8, z + 12);
    world.group.add(baseGlow);
    const beacon = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xdff0ff, transparent: true, opacity: .16, blending: THREE.AdditiveBlending, depthWrite: false }));
    beacon.position.set(x, 24, z + 3);
    beacon.scale.set(9, 18, 1);
    world.group.add(beacon);
    addUpdater((time) => {
      beacon.material.opacity = .11 + Math.sin(time * .82) * .03;
      baseGlow.intensity = 48 + Math.sin(time * .7) * 6;
    });
  }

  /* 塔前门：暂时封着 */
  {
    const z = -146;
    const x = pathX(z) + 2;
    const gy = groundHeight(x, z);
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x6b7480, roughness: .88 });
    [-2.4, 2.4].forEach((ox) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(.32, .42, 4.4, 10), pillarMat);
      p.position.set(x + ox, gy + 2.2, z);
      p.castShadow = true;
      world.group.add(p);
      addCollider({ x: x + ox, z, r: .45 });
    });
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(6.0, .6, .7), pillarMat);
    lintel.position.set(x, gy + 4.7, z);
    lintel.castShadow = true;
    world.group.add(lintel);
    const veilMat = new THREE.MeshBasicMaterial({
      color: 0x8fb7e8, transparent: true, opacity: .1,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
    });
    const veil = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.0), veilMat);
    veil.position.set(x, gy + 2.3, z);
    world.group.add(veil);
    addUpdater((t) => { veilMat.opacity = .08 + Math.sin(t * .93) * .035; });
    addInteractable({
      kind: 'locked', x, z, r: 2.9,
      label: '<b>E</b> 心渊塔 · 塔门未开',
      say: '塔门未开 · 先去剑冢崖，把剑意带回山门',
    });
  }

  /* 药谷旧门楼：岔路尽头，雾从门里出来 */
  {
    const z = -110;
    const x = trailX(z);
    relic(a.gateRuin, x, z, 4.6, .12, 0, true);
    relic(a.statueHand || a.rubble, x - 4, z + 2, 1.6, -.4, .2);
    const gx = x;
    const gy = groundHeight(gx, z);
    const mist = new THREE.Mesh(
      new THREE.PlaneGeometry(4.6, 4.2),
      new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
        uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color(0x9fc9a8) } },
        vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
        fragmentShader: `
          varying vec2 vUv; uniform float uTime; uniform vec3 uColor;
          float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); }
          float noise(vec2 p){ vec2 i=floor(p),f=fract(p); vec2 u=f*f*(3.-2.*f);
            return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x),u.y); }
          void main(){
            vec2 p = vUv*4.0 + vec2(uTime*.08, -uTime*.12);
            float n = noise(p)*.6 + noise(p*2.3)*.3 + noise(p*5.1)*.1;
            float a = smoothstep(.25,.85,n) * smoothstep(0.,.16,vUv.x)*smoothstep(1.,.84,vUv.x)*smoothstep(0.,.14,vUv.y)*smoothstep(1.,.8,vUv.y);
            gl_FragColor = vec4(uColor, a*.42);
          }`,
      })
    );
    mist.position.set(gx, gy + 2.1, z);
    world.group.add(mist);
    addUpdater((t) => { mist.material.uniforms.uTime.value = t; });
    const light = new THREE.PointLight(0x9fe0b0, 24, 14, 2);
    light.position.set(gx, gy + 2.4, z);
    world.group.add(light);
    addInteractable({
      kind: 'gate', x: gx, z, r: 3.2,
      label: '<b>E</b> 入药谷 · 旧门楼',
      to: { map: 'yaogu', spawn: 'entry' },
      say: '门后是湿冷的药香',
    });
  }

  /* 雾林里的灵草 */
  for (const spot of [
    { id: 'wuling-h1', x: trailX(-58) + 7.2, z: -58 },
    { id: 'wuling-h2', x: pathX(-20) - 9.4, z: -20 },
  ]) {
    makeHerb(spot.id, spot.x, spot.z, 'common');
  }

  /* 远景群山 */
  {
    const g = new THREE.Group();
    const layers = [
      { z: -210, h: 38, c: 0x1a2228, op: .78 },
      { z: -232, h: 52, c: 0x12181e, op: .62 },
      { z: -256, h: 64, c: 0x0b0f13, op: .48 },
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
    for (let i = 0; i < 14; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({
        map: cloudTex, transparent: true, opacity: .16 + rand() * .14, color: 0x9aa49c,
        depthWrite: false, fog: false,
      }));
      sp.position.set((rand() - .5) * 170, 24 + rand() * 20, -55 - rand() * 150);
      sp.scale.set(22 + rand() * 30, 8 + rand() * 8, 1);
      g.add(sp);
    }
    world.group.add(g);
  }
  makeCelestial({
    dir: new THREE.Vector3(-0.46, 0.16, -0.88),
    size: 44, color: 0xffe0b0, opacity: .24,
  });

  /* 雾：贴地两层 + 飘动的雾团 */
  makeMistLayer({ color: 0xc6d8d2, opacity: .08, y: .8, size: 260, scale: .022, speed: .012, height: 4 });
  makeMistLayer({ color: 0xb8cfcc, opacity: .03, y: 2.8, size: 300, scale: .014, speed: .007, height: 12 });
  {
    const wisps = [];
    for (let i = 0; i < 24; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: mistTex, transparent: true, opacity: .05 + rand() * .05, depthWrite: false }));
      const z = 24 - rand() * 176;
      const x = pathX(z) + (rand() - .5) * 25;
      sp.position.set(x, groundHeight(x, z) + 1.2 + rand() * 2.6, z);
      sp.scale.set(18 + rand() * 26, 5 + rand() * 8, 1);
      sp.userData = { x0: x, phase: rand() * 9, speed: .08 + rand() * .12, base: sp.material.opacity };
      world.group.add(sp);
      wisps.push(sp);
    }
    addUpdater((t) => {
      for (const sp of wisps) {
        const u = sp.userData;
        sp.position.x = u.x0 + Math.sin(t * u.speed + u.phase) * 4.2;
        sp.material.opacity = u.base * (.78 + Math.sin(t * .35 + u.phase) * .22);
      }
    });
  }

  /* 天光光柱：从林冠斜插下来 */
  for (let i = 0; i < 7; i++) {
    const z = 10 - i * 22;
    const x = pathX(z) + (i % 2 ? -1 : 1) * (6 + rand() * 4);
    makeGodShaft({
      x, z, height: 12 + rand() * 5, width: 6 + rand() * 3,
      color: 0xffe6bc, opacity: .04 + rand() * .012,
      tilt: .2 + rand() * .12, yaw: rand() * 1.2,
    });
  }

  /* 叶与尘 */
  makeParticleField({
    mode: 'leaf', count: 200, area: [110, 190], center: [0, -60],
    color: 0x8a9a52, size: 6, speed: 1, opacity: .5, spreadY: [1, 18],
  });
  makeParticleField({
    mode: 'dust', count: 120, area: [80, 160], center: [0, -50],
    color: 0xd6dcc0, size: 2.2, speed: 1, opacity: .26, spreadY: [1, 10],
  });

  /* 敌人 */
  makeContactShadows(shadowPts, { opacity: .34 });
  const shade = a.enemyRig;
  if (shade) {
    /* 出怪节奏：-46 两只游荡群怪（同 pack，互相拉仇恨）→ -72 精英雾将
       → -108 第二群 → -134 Boss。普通 HP3/伤害8/起手 .30s；
       精英 HP5/伤害11/起手 .58s + 一段后 .4s 二段。 */
    createWraith('wuling-e0', shade, {
      x: pathX(-46) - 2.4, z: -46, hp: 3, color: 0x6e8d86, phase: .4,
      behavior: 'pack', pack: 'wuling-pack',
    });
    createWraith('wuling-e1', shade, {
      x: pathX(-78) + 2.6, z: -78, hp: 3, color: 0x8fa8a0, phase: 2.1,
      kind: 'wisp', behavior: 'skirmish', height: 1.62, speed: 1.5,
    });
    createWraith('wuling-e2', shade, {
      x: trailX(-72) + 1.6, z: -72, hp: 5, elite: true, color: 0x6a7d76, phase: 2.7,
      behavior: 'elite', name: '雾将',
    });
    createWraith('wuling-e3', shade, {
      x: pathX(-108) - 2.4, z: -108, hp: 4, color: 0x6e8d86, phase: 1.3,
      behavior: 'pack', pack: 'wuling-pack',
    });
    createWraith('wuling-boss', shade, {
      x: pathX(-134) + 1.8, z: -134, hp: 16, boss: true, color: 0x6a5a58,
      name: '守塔雾影', phase: 0, behavior: 'boss',
    });
  }
}

function createWraith(id, shade, d) {
  return createEnemy(shade, {
    id, kind: d.kind || 'wraith', behavior: d.behavior || (d.elite ? 'elite' : 'pack'), x: d.x, z: d.z,
    height: d.height ?? (d.boss ? 3.5 : d.elite ? 2.25 : 1.82),
    hp: d.hp, damage: d.damage ?? (d.boss ? 18 : d.elite ? 11 : 8),
    reach: d.reach ?? (d.boss ? 2.6 : d.elite ? 1.75 : 1.35),
    speed: d.speed ?? (d.boss ? 1.5 : d.elite ? 1.4 : 1.25),
    aggro: d.aggro ?? (d.boss ? 18 : d.elite ? 13 : 10),
    boss: !!d.boss, elite: !!d.elite,
    color: d.color, emissive: d.boss ? 0x1e1210 : 0x5b1d17,
    opacity: d.boss ? .9 : .82,
    name: d.name || '', phase: d.phase, pack: d.pack, windup: d.windup,
    respawn: !d.boss && !d.elite,
  });
}

/* 灵草：一小簇发光的草叶，靠近提示采。 */
function makeHerb(id, x, z, quality = 'common') {
  const gy = groundHeight(x, z);
  const g = new THREE.Group();
  g.position.set(x, gy, z);
  const mat = new THREE.MeshStandardMaterial({
    color: 0x9fe07a, emissive: 0x3d6b2a, emissiveIntensity: 1.2, roughness: .6,
  });
  for (let i = 0; i < 5; i++) {
    const blade = new THREE.Mesh(new THREE.ConeGeometry(.05, .55 + rand() * .3, 5), mat);
    const ang = rand() * Math.PI * 2;
    blade.position.set(Math.cos(ang) * .14, .28, Math.sin(ang) * .14);
    blade.rotation.z = (rand() - .5) * .5;
    blade.castShadow = true;
    g.add(blade);
  }
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTex, color: quality === 'rare' ? 0xa8ffd0 : 0x9fe07a,
    transparent: true, opacity: .5, blending: THREE.AdditiveBlending, depthWrite: false,
  }));
  glow.scale.set(1.1, 1.1, 1);
  glow.position.y = .45;
  g.add(glow);
  const light = new THREE.PointLight(0x9fe07a, 5, 5, 2);
  light.position.y = .5;
  g.add(light);
  world.group.add(g);
  addUpdater((t) => {
    glow.material.opacity = .38 + Math.sin(t * 2.6 + x) * .14;
  });
  addInteractable({
    kind: 'herb', x, z, r: 1.9, obj: g,
    herb: { id, name: quality === 'rare' ? '碧血草' : '青灵草', quality, x, z },
    label: '<b>E</b> 采药',
  });
}

export default {
  id: 'wuling',
  name: '雾 林 外 径',
  en: 'THE MISTWOOD PASS',
  sub: '循灯而行 · 第一张箱庭',
  env: {
    fog: { color: 0x5f6e68, density: 0.0098 },
    envMapIntensity: 1.0,
    sky: {
      top: 0x111a20, mid: 0x2c3a40, horizon: 0x4e5042,
      sunDir: new THREE.Vector3(-0.46, 0.16, -0.88),
      sunColor: 0xffd0a0, sunAmt: .3, cloud: .34, stars: .05,
    },
    light: {
      sunDir: new THREE.Vector3(-0.46, 0.38, -0.88),
      sunColor: 0xffc98a, sunInt: 2.7,
      hemiSky: 0x8098ac, hemiGround: 0x4a4436, hemiInt: 1.58,
      fillColor: 0x92aac2, fillInt: .46,
    },
    exposure: 1.05,
    bloom: { strength: .2, radius: .72, threshold: .84 },
    grade: { tint: [0.002, 0.008, 0.016], sat: 1.0, vignette: .34, grain: .022, contrast: .24 },
  },
  bounds: { x: 56, zMin: -176, zMax: 34 },
  spawns: {
    entry: { x: pathX(25) + 1.4, z: 22, yaw: Math.PI },
  },
  regions: [
    { name: '雾 林 入 口', zMin: -24, zMax: 40 },
    { name: '石 灯 山 道', zMin: -64, zMax: -24 },
    { name: '断 崖 岔 路', zMin: -112, zMax: -64 },
    { name: '塔 前 广 场', zMin: -152, zMax: -112 },
  ],
  minimap: { xMin: -42, xMax: 42, zMin: -152, zMax: 34, path: pathX, trail: trailX, trailZ: [-112, -28] },
  groundHeight,
  build,
};
