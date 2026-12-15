/* 灵墟 · 剑冢崖
 * ------------------------------------------------------------
 * 第三张箱庭：一条被断剑插满的高崖。风从崖底往上刮，
 * 白骨剑士还守着当年的剑冢；崖尽头能看见心渊塔。
 * 打赢剑魂，把剑意带回山门，这一趟才算没白来。
 */
import { THREE } from '../core.js';
import {
  world, rand, LOW, clamp, smoothstep,
  loadGLTF, loadTex, loadGroundTextures, buildTerrain, prep, fitHeight, fitGround, makeLantern,
  registerShrine, addCollider, addInteractable, addUpdater,
  makeMistLayer, makeParticleField, makeGodShaft, makeLightShaft, createEnemy, sanitizeModel, makeCelestial, makeContactShadows,
  scatterGroundDetail, scatterRocks, makePropLOD,
  windify, glowTex, mistTex, cloudTex, getStoneTexture,
} from '../core.js';

/* ------------------------------ 地形 ------------------------------ */

function pathX(z) {
  return Math.sin(z * 0.041) * 5.6 + Math.sin(z * 0.097 + 1.2) * 1.8;
}
function groundHeight(x, z) {
  const d = Math.abs(x - pathX(z));
  const broad = Math.sin(x * 0.055 + z * 0.026) * 1.0 + Math.cos(z * 0.038) * .8;
  const detail = Math.sin(x * .35) * Math.cos(z * .27) * .16;
  /* 两侧立起崖壁，越往外越高 */
  const wall = Math.pow(smoothstep(11, 34, d), 1.35) * 16;
  /* 路的尽头抬成一道石梁 */
  const ridge = smoothstep(-124, -158, z) * 7.5;
  const terrace = smoothstep(14, 3, d) * .5;
  /* 崖侧两层石台：各约 0.95m，一级一级跳上岔路灵龛。 */
  const ledge = (cx, cz, r) => 1 - smoothstep(r - .08, r + .04, Math.hypot(x - cx, z - cz));
  const upper = ledge(pathX(-98) + 13.5, -98, 4.2) * 1.5 + ledge(pathX(-98) + 17.0, -100, 3.6) * .15;
  return broad * (.26 + smoothstep(3, 16, d) * .7) + detail + wall + ridge - terrace + upper;
}

/* ------------------------------ 资产 ------------------------------ */

async function loadAssets() {
  const names = [
    'models/char1-model.glb', 'abyss/shade.glb', 'tower-low.glb',
    'mega/Dead_Tree-32d7481a/rlthg_tier_2.gltf',
    'mega/Old_Gravestone-656f0685/wjuvde0qx_tier_2.gltf',
    'mega/Stone_Pillar-15ef9b82/sehwz_tier_2.gltf',
    'mega/Medieval_Sword-c4ebfb22/scene.gltf', 'stele.glb', 'pillar-broken.glb', 'pillar-fallen.glb',
    'rubble-pile.glb', 'gate-ruin.glb', 'wall.glb',
    'mega/Wild_Grass-50d9a417/vlkhcbxia_tier_2.gltf',
    'hero-char1.glb',
  ];
  const keys = ['hero', 'shade', 'tower', 'dead', 'gravestone', 'pillar', 'sword', 'stele', 'pillarBroken', 'pillarFallen', 'rubble', 'gateRuin', 'wall', 'grass', 'enemyRig'];
  const arr = await Promise.all(names.map((n) => loadGLTF(n)));
  const out = {};
  keys.forEach((k, i) => { out[k] = arr[i]; });
  return out;
}

/* ------------------------------ 剑冢 ------------------------------ */

/* 一把插在地上的剑，用三段几何拼；大量复制时走 InstancedMesh。 */
function buildSwordField(count) {
  const bladeGeo = new THREE.BoxGeometry(.07, 1.5, .14);
  bladeGeo.translate(0, .75, 0);
  const guardGeo = new THREE.BoxGeometry(.46, .07, .12);
  guardGeo.translate(0, 1.42, 0);
  const hiltGeo = new THREE.CylinderGeometry(.035, .045, .36, 6);
  hiltGeo.translate(0, 1.62, 0);
  /* S-2：金属度按“主剑 / 非英雄件 / 发光剑意件”分档。
     主剑 .82（≤.85），护手等非英雄件 .45（≤.6），剑意件保留 emissive 优先。 */
  const steel = new THREE.MeshStandardMaterial({ color: 0x8f96a0, roughness: .38, metalness: .82 });
  const steelDark = new THREE.MeshStandardMaterial({ color: 0x4a4f58, roughness: .62, metalness: .45 });
  const grip = new THREE.MeshStandardMaterial({ color: 0x3a2c22, roughness: .9 });
  const blades = new THREE.InstancedMesh(bladeGeo, steel, count);
  const guards = new THREE.InstancedMesh(guardGeo, steelDark, count);
  const hilts = new THREE.InstancedMesh(hiltGeo, grip, count);
  blades.castShadow = blades.receiveShadow = true;
  guards.castShadow = true;
  hilts.castShadow = true;
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const p = new THREE.Vector3();
  const s = new THREE.Vector3();
  const col = new THREE.Color();
  for (let i = 0; i < count; i++) {
    /* 前段密、后段稀，靠近路边的剑冢最密 */
    const z = 10 - Math.pow(rand(), .72) * 150;
    const side = rand() < .5 ? -1 : 1;
    const near = rand() < .38;
    const dist = near ? 2.2 + rand() * 5.0 : 6 + rand() * 22;
    const x = pathX(z) + side * dist + (rand() - .5) * 2.2;
    const y = groundHeight(x, z);
    e.set((rand() - .5) * .7, rand() * Math.PI * 2, (rand() - .5) * .7);
    q.setFromEuler(e);
    p.set(x, y - .18 - rand() * .32, z);
    const k = .75 + rand() * .8;
    s.set(k, k * (.8 + rand() * .6), k);
    m.compose(p, q, s);
    blades.setMatrixAt(i, m);
    guards.setMatrixAt(i, m);
    hilts.setMatrixAt(i, m);
    col.setHSL(.58 + rand() * .05, .06 + rand() * .1, .42 + rand() * .22);
    blades.setColorAt(i, col);
  }
  if (blades.instanceColor) blades.instanceColor.needsUpdate = true;
  world.group.add(blades, guards, hilts);
}

/* 崖边的断剑碑：近距离用模型，远处用上面的程序化剑。 */
function placeSword(source, x, z, height = 2.4, yaw = 0, tilt = .2) {
  if (!source?.scene) return null;
  const inst = fitHeight(source.scene, height);
  prep(inst, true, true);
  inst.position.set(x, groundHeight(x, z) - .12, z);
  inst.rotation.y = yaw;
  inst.rotation.z = tilt;
  world.group.add(makePropLOD(inst, { kind: 'stone', x, z, proxyColor: 0x4c5158 }));
  return inst;
}

/* ------------------------------ 场景搭建 ------------------------------ */

async function build() {
  const a = await loadAssets();
  const gt = await loadGroundTextures();
  const cAsh = new THREE.Color().setRGB(0.94, 0.86, 0.80);
  const cBone = new THREE.Color().setRGB(1.22, 1.16, 1.02);
  const cRust = new THREE.Color().setRGB(1.16, 0.74, 0.58);
  const cSlate = new THREE.Color().setRGB(0.78, 0.84, 0.98);
  const cPath = new THREE.Color().setRGB(1.30, 1.18, 1.02);
  buildTerrain({
    width: 170, depth: 220, segX: 150, segZ: 190, centerZ: -64,
    height: groundHeight,
    ground: gt, repeat: [15, 20], roughness: .94, bright: 1.08,
    mask(x, z, y, slope, m) {
      const d = Math.abs(x - pathX(z));
      const path = 1 - smoothstep(2.0, 5.2, d);
      const rock = smoothstep(.13, .46, slope) * .9;
      const base = Math.max(path, .62);
      const grass = Math.max(0, 1 - base - rock) * .5;
      m.set(base, grass, rock, 0);
    },
    colorize(x, z, y, c) {
      const d = Math.abs(x - pathX(z));
      const path = 1 - smoothstep(2.0, 5.6, d);
      const ash = smoothstep(3, 14, d) * .6;
      const bone = smoothstep(-70, -130, z) * .22;
      const rust = smoothstep(.5, 0, Math.abs(x - pathX(z) - 8)) * smoothstep(-40, -110, z) * .3;
      c.copy(cAsh).lerp(cSlate, ash).lerp(cPath, path).lerp(cBone, bone).lerp(cRust, rust);
      const step = 1 - smoothstep(2.4, 4.6, d);
      c.lerp(cPath, step * smoothstep(-100, -150, z) * .5);
    },
  });

  /* 崖上的碎屑：石子、枯草、断枝 */
  scatterGroundDetail({
    pathX, groundHeight, zFrom: 12, zTo: -152, spread: 17,
    pebbles: 1600, tufts: 950, twigs: 210,
  });

  /* 剑冢 */
  buildSwordField(LOW ? 140 : 300);
  if (a.sword?.scene) {
    placeSword(a.sword, pathX(4) + 2.6, 4, 2.8, .4, .22);
    placeSword(a.sword, pathX(-26) - 3.4, -26, 2.4, 2.2, -.18);
    placeSword(a.sword, pathX(-64) + 4.2, -64, 3.2, 1.1, .3);
    placeSword(a.sword, pathX(-102) - 4.6, -102, 2.6, 3.0, -.24);
    placeSword(a.sword, pathX(-120) + 2.2, -120, 3.6, .8, .1);
  }

  /* 骨架与残碑 */
  const shadowPts = [];
  for (let i = 0; i < 40; i++) {
    const z = 8 - rand() * 150;
    const side = rand() < .5 ? -1 : 1;
    const x = pathX(z) + side * (2.6 + rand() * 16);
    const src = rand() < .55 ? a.gravestone : a.pillarBroken;
    if (!src?.scene) continue;
    const inst = fitHeight(src.scene, .8 + rand() * 1.2);
    prep(inst, true, true);
    inst.position.set(x, groundHeight(x, z) - .06, z);
    inst.rotation.set(0, rand() * Math.PI * 2, (rand() - .5) * .16);
    world.group.add(makePropLOD(inst, { kind: 'stone', x, z, decals: true, proxyColor: 0x6a6258 }));
    if (rand() < .4) addCollider({ x, z, r: .4 });
    shadowPts.push({ x, z, r: .8 + rand() * .3 });
  }
  /* 散骨 */
  {
    const boneMat = new THREE.MeshStandardMaterial({ color: 0xb8b0a0, roughness: .85 });
    const boneGeo = new THREE.CapsuleGeometry(.045, .34, 3, 5);
    const n = LOW ? 90 : 180;
    const bones = new THREE.InstancedMesh(boneGeo, boneMat, n);
    bones.castShadow = bones.receiveShadow = true;
    const dm = new THREE.Object3D();
    for (let i = 0; i < n; i++) {
      const z = 10 - rand() * 154;
      const x = pathX(z) + (rand() < .5 ? -1 : 1) * (1.6 + rand() * 18);
      dm.position.set(x, groundHeight(x, z) + .04, z);
      dm.rotation.set(Math.PI / 2 + (rand() - .5) * .3, rand() * Math.PI * 2, (rand() - .5) * .3);
      dm.scale.setScalar(.7 + rand() * .9);
      dm.updateMatrix();
      bones.setMatrixAt(i, dm.matrix);
    }
    world.group.add(bones);
  }

  /* 断盾、残旗、盘旋的鸦：让崖上不只有剑。 */
  {
    const shieldGeo = new THREE.CylinderGeometry(.5, .5, .08, 10);
    const shieldMat = new THREE.MeshStandardMaterial({ color: 0x6a5a46, roughness: .72, metalness: .35 });
    const n = LOW ? 7 : 16;
    const shields = new THREE.InstancedMesh(shieldGeo, shieldMat, n);
    shields.castShadow = shields.receiveShadow = true;
    const dm = new THREE.Object3D();
    for (let i = 0; i < n; i++) {
      const z = 6 - rand() * 146;
      const x = pathX(z) + (rand() < .5 ? -1 : 1) * (1.8 + rand() * 9);
      dm.position.set(x, groundHeight(x, z) + .22, z);
      dm.rotation.set(Math.PI / 2 + (rand() - .5) * .5, rand() * Math.PI * 2, (rand() - .5) * .6);
      dm.scale.setScalar(.7 + rand() * .6);
      dm.updateMatrix();
      shields.setMatrixAt(i, dm.matrix);
    }
    world.group.add(shields);

    /* 残旗：布面撕开下摆，风一吹就晃。 */
    const bc = document.createElement('canvas');
    bc.width = 128;
    bc.height = 256;
    const bg = bc.getContext('2d');
    bg.clearRect(0, 0, 128, 256);
    bg.fillStyle = '#5a1e1a';
    bg.beginPath();
    bg.moveTo(18, 0);
    bg.lineTo(110, 0);
    bg.lineTo(110, 196);
    bg.lineTo(84, 226);
    bg.lineTo(66, 200);
    bg.lineTo(44, 236);
    bg.lineTo(18, 208);
    bg.closePath();
    bg.fill();
    bg.strokeStyle = 'rgba(217,189,122,.55)';
    bg.lineWidth = 3;
    bg.beginPath();
    bg.moveTo(64, 16);
    bg.lineTo(64, 170);
    bg.stroke();
    const btex = new THREE.CanvasTexture(bc);
    btex.colorSpace = THREE.SRGBColorSpace;
    world.textures.push(btex);
    const bmat = new THREE.MeshBasicMaterial({
      map: btex, color: 0xb8867a, transparent: true, alphaTest: .3, side: THREE.DoubleSide,
    });
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x3a2c22, roughness: .9 });
    const flags = [8, -24, -58, -92, -126];
    flags.forEach((z, i) => {
      const x = pathX(z) + (i % 2 ? 5.4 : -5.4);
      const y = groundHeight(x, z);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(.06, .09, 3.6, 5), poleMat);
      pole.position.set(x, y + 1.8, z);
      pole.castShadow = true;
      world.group.add(pole);
      const cloth = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 2.4), bmat);
      cloth.position.set(x + .62, y + 2.35, z);
      cloth.rotation.y = (i % 2 ? -1 : 1) * .35;
      world.group.add(cloth);
      addUpdater((t) => {
        cloth.rotation.z = Math.sin(t * 1.6 + i) * .05;
        cloth.rotation.y = ((i % 2 ? -1 : 1) * .35) + Math.sin(t * 1.1 + i * 2) * .12;
      });
    });

    /* 鸦：几片剪影在崖顶绕圈。 */
    const cc = document.createElement('canvas');
    cc.width = cc.height = 64;
    const cg = cc.getContext('2d');
    cg.clearRect(0, 0, 64, 64);
    cg.fillStyle = '#0c0a0c';
    cg.beginPath();
    cg.ellipse(32, 36, 8, 12, 0, 0, Math.PI * 2);
    cg.fill();
    cg.beginPath();
    cg.moveTo(30, 30);
    cg.lineTo(6, 18);
    cg.lineTo(28, 38);
    cg.closePath();
    cg.fill();
    cg.beginPath();
    cg.moveTo(34, 30);
    cg.lineTo(58, 18);
    cg.lineTo(36, 38);
    cg.closePath();
    cg.fill();
    const ctex = new THREE.CanvasTexture(cc);
    ctex.colorSpace = THREE.SRGBColorSpace;
    world.textures.push(ctex);
    const crows = [];
    for (let i = 0; i < (LOW ? 3 : 6); i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({
        map: ctex, color: 0x141014, transparent: true, opacity: .72, depthWrite: false,
      }));
      sp.scale.set(1.1, .8, 1);
      sp.userData = {
        cx: pathX(-70) + (rand() - .5) * 10,
        cz: -70 + (rand() - .5) * 30,
        r: 7 + rand() * 10,
        y: 17 + rand() * 9,
        a: rand() * Math.PI * 2,
        sp: .18 + rand() * .16,
      };
      world.group.add(sp);
      crows.push(sp);
    }
    addUpdater((t) => {
      for (const sp of crows) {
        const u = sp.userData;
        u.a += u.sp * .016;
        sp.position.set(u.cx + Math.cos(u.a) * u.r, u.y + Math.sin(t * .7 + u.a) * .8, u.cz + Math.sin(u.a) * u.r);
        sp.scale.y = .8 * (.55 + .45 * Math.abs(Math.sin(t * 7 + u.a)));
      }
    });
  }

  /* 枯树与碎石 */
  for (let i = 0; i < 12; i++) {
    if (!a.dead?.scene) break;
    const z = 6 - rand() * 140;
    const x = pathX(z) + (rand() < .5 ? -1 : 1) * (9 + rand() * 14);
    const inst = fitHeight(a.dead.scene, 4 + rand() * 4);
    prep(inst, true, true);
    inst.traverse((o) => {
      if (!o.isMesh) return;
      o.material = o.material.clone();
      if (o.material.color) o.material.color.set(0x6a5f56);
      windify(o.material, { amp: .04, speed: 1.4, heightRef: 8 });
    });
    inst.position.set(x, groundHeight(x, z) - .08, z);
    inst.rotation.y = rand() * Math.PI * 2;
    world.group.add(makePropLOD(inst, { kind: 'tree', x, z, proxyColor: 0x4a4238 }));
    shadowPts.push({ x, z, r: 1.4 });
  }
  /* 乱石：程序化低模套件 */
  scatterRocks({
    pathX, groundHeight, zFrom: 10, zTo: -150, near: 4, spread: 26,
    count: 50, minH: .5, maxH: 1.7, maxW: 2.8,
  }).forEach((p) => {
    addCollider({ x: p.x, z: p.z, r: Math.max(.45, p.r) });
    shadowPts.push({ x: p.x, z: p.z, r: p.r * 1.4 });
  });

  /* 草：只留稀疏几簇，别把剑冢盖住 */
  {
    if (a.grass?.scene) {
      const src0 = a.grass.scene;
      sanitizeModel(src0);
      src0.updateMatrixWorld(true);
      let src = null;
      let mat = null;
      src0.traverse((o) => {
        if (src || !o.isMesh) return;
        const mm = Array.isArray(o.material) ? o.material[0] : o.material;
        if (!mm || /billboard/i.test(mm.name || '')) return;
        src = o;
        mat = mm;
      });
      if (src && mat) {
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
        if (material.color) material.color.set(0x7a7a58);
        windify(material, { amp: .06, speed: 2.4, heightRef: 1.2 });
        const n = LOW ? 50 : 110;
        const inst = new THREE.InstancedMesh(geo, material, n);
        const dm = new THREE.Object3D();
        for (let i = 0; i < n; i++) {
          const z = 8 - rand() * 150;
          const x = pathX(z) + (rand() < .5 ? -1 : 1) * (3 + rand() * 20);
          dm.position.set(x, groundHeight(x, z) - .02, z);
          dm.rotation.set(0, rand() * Math.PI * 2, 0);
          dm.scale.setScalar(.2 + rand() * .3);
          dm.updateMatrix();
          inst.setMatrixAt(i, dm.matrix);
        }
        world.group.add(inst);
      }
    }
  }

  /* 石阶与残墙 */
  for (let i = 0; i < 14; i++) {
    const z = -112 - i * 2.6;
    const x = pathX(z);
    const w = 7.4 - i * .16;
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(w, .28, 1.5),
      new THREE.MeshStandardMaterial({ map: getStoneTexture(), color: 0x7a7264, roughness: .95 })
    );
    step.position.set(x, groundHeight(x, z) + .1, z);
    step.castShadow = step.receiveShadow = true;
    world.group.add(step);
  }

  /* 石灯：这条路只剩几盏还亮着 */
  const lampSpots = [4, -28, -58, -88, -118];
  lampSpots.forEach((z, i) => {
    makeLantern(pathX(z) + (i % 2 ? 3.6 : -3.6), z, .86 + (i % 2) * .06, i < 3);
  });

  /* S-2 中段暗部补光：谷底一盏无阴影冷光，只抬路面暗部，不动曝光与整体亮度。 */
  {
    const z = -70;
    const x = pathX(z) + 1.5;
    const bounce = new THREE.PointLight(0xc2d2e0, 70, 44, 2);
    bounce.position.set(x, groundHeight(x, z) + 3.0, z);
    bounce.castShadow = false;
    world.group.add(bounce);
  }

  /* 灵龛 */
  registerShrine({ id: 'entry', name: '崖 口 灵 龛', x: pathX(10) - 4.2, z: 10, main: true });
  registerShrine({ id: 'midway', name: '中 段 灵 龛', x: pathX(-70) + 4.6, z: -70 });
  registerShrine({ id: 'ridge', name: '剑 冢 灵 龛', x: pathX(-126) + 4.0, z: -126 });
  /* 崖侧岔路的奖励龛：和旧索捷径在同一片台地上，点亮后可从别图直接传回。 */
  registerShrine({ id: 'branch', name: '岔 路 灵 龛', x: pathX(-100) + 15.5, z: -100 });
  makeLantern(pathX(-100) + 9.5, -100, .9, true);

  /* 崖边捷径：一条被剑钉住的旧索，放下就回崖口 */
  {
    const z = -96;
    const x = pathX(z) + 13;
    const gy = groundHeight(x, z);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.0, 1.25, 40),
      new THREE.MeshBasicMaterial({ color: 0xd8b66c, transparent: true, opacity: .14, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(x, gy + .06, z);
    world.group.add(ring);
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(.12, .16, 3.2, 6),
      new THREE.MeshStandardMaterial({ color: 0x4a3a2c, roughness: .9 })
    );
    pole.position.set(x, gy + 1.6, z);
    pole.castShadow = true;
    world.group.add(pole);
    addUpdater((t) => { ring.material.opacity = .1 + Math.sin(t * 1.4) * .04; });
    addInteractable({
      kind: 'shortcut', x, z, r: 2.4,
      shortcut: { id: 'jianzhong-rope', name: '旧索' },
      label: '<b>E</b> 放下旧索 · 回崖口',
      say: '旧索垂下去 · 崖口的风接住了你',
    });
  }

  /* 剑魂的剑意：打赢才拿得起 */
  {
    const z = -138;
    const x = pathX(z);
    const gy = groundHeight(x, z);
    const g = new THREE.Group();
    g.position.set(x, gy + .1, z);
    const blade = new THREE.Mesh(
      new THREE.BoxGeometry(.1, 2.0, .18),
      new THREE.MeshStandardMaterial({ color: 0xbfe0ff, emissive: 0x3a7ab0, emissiveIntensity: 1.4, roughness: .25, metalness: .55 })
    );
    blade.position.y = 1.05;
    g.add(blade);
    const guard = new THREE.Mesh(
      new THREE.BoxGeometry(.56, .09, .14),
      new THREE.MeshStandardMaterial({ color: 0x8fb0d0, emissive: 0x22506a, emissiveIntensity: 1.2, roughness: .4, metalness: .5 })
    );
    guard.position.y = 1.98;
    g.add(guard);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTex, color: 0xa8d8ff, transparent: true, opacity: .65,
      blending: THREE.AdditiveBlending, depthWrite: false,
    }));
    glow.scale.set(3.2, 3.2, 1);
    glow.position.y = 1.2;
    g.add(glow);
    const shaft = makeLightShaft(0x8fc8ff, 6.4, 1.0);
    shaft.position.y = 3.2;
    shaft.material.uniforms.uOpacity.value = .12;
    g.add(shaft);
    const light = new THREE.PointLight(0x9fd0ff, 28, 14, 2);
    light.position.y = 1.6;
    g.add(light);
    world.group.add(g);
    addUpdater((t) => {
      glow.material.opacity = .48 + Math.sin(t * 2.0) * .18;
      shaft.material.uniforms.uTime.value = t;
      light.intensity = 24 + Math.sin(t * 1.7) * 5;
      g.rotation.y = Math.sin(t * .3) * .12;
    });
    addInteractable({
      kind: 'intent', x, z, r: 2.6, obj: g,
      intent: { id: 'jianzhong-intent', amount: 3, name: '剑魂之剑意', requires: 'jianzhong-soul' },
      label: '<b>E</b> 收起剑意',
    });
  }

  /* 心渊塔：远远立着，还进不去 */
  if (a.tower?.scene) {
    const t = fitHeight(a.tower.scene, 52);
    prep(t, true, true);
    const z = -206;
    const x = pathX(z) + 4;
    t.position.set(x, groundHeight(x, z) - 2, z);
    t.rotation.y = .06;
    world.group.add(t);
    const beacon = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTex, color: 0xbfe0ff, transparent: true, opacity: .22,
      blending: THREE.AdditiveBlending, depthWrite: false,
    }));
    beacon.position.set(x, 40, z + 4);
    beacon.scale.set(12, 26, 1);
    world.group.add(beacon);
    const baseGlow = new THREE.PointLight(0x9fc8e8, 80, 70, 2);
    baseGlow.position.set(x, 14, z + 12);
    world.group.add(baseGlow);
    addUpdater((time) => {
      beacon.material.opacity = .15 + Math.sin(time * .7) * .04;
      baseGlow.intensity = 68 + Math.sin(time * .55) * 9;
    });
  }

  /* 回山门的界碑 */
  {
    const z = -152;
    const x = pathX(z);
    const gy = groundHeight(x, z);
    if (a.gateRuin?.scene) {
      const inst = fitHeight(a.gateRuin.scene, 5.2);
      prep(inst, true, true);
      inst.position.set(x, gy - .2, z);
      world.group.add(inst);
    }
    const veil = new THREE.Mesh(
      new THREE.PlaneGeometry(4.6, 4.2),
      new THREE.MeshBasicMaterial({ color: 0xe8c98a, transparent: true, opacity: .12, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })
    );
    veil.position.set(x, gy + 2.2, z);
    world.group.add(veil);
    addUpdater((t) => { veil.material.opacity = .09 + Math.sin(t * .9) * .04; });
    addInteractable({
      kind: 'return', x, z, r: 3.0,
      gateId: 'jianzhong-return',
      lock: {
        type: 'intent', id: 'jianzhong-intent', need: 1, label: '剑意碎片',
        hint: '回程门被剑意锁着 · 先去崖顶收剑意碎片',
      },
      label: '<b>E</b> 回灵墟 · 山门界碑',
      lockedLabel: '<b>E</b> 回程门 · 缺剑意碎片',
      readyLabel: '<b>E</b> 用剑意碎片开回程门',
      openLabel: '<b>E</b> 回灵墟 · 山门界碑',
      say: '界碑一转 · 山门在雾后亮起来',
      openSay: '剑意嵌入界碑 · 回程门开了',
      onOpen(instant) {
        veil.visible = false;
        if (instant) return;
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(.7, 1.0, 32),
          new THREE.MeshBasicMaterial({
            color: 0xcfe4ff, transparent: true, opacity: .7,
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

  /* 远景群山 */
  {
    const g = new THREE.Group();
    const layers = [
      { z: -216, h: 46, c: 0x3a2f30, op: .55 },
      { z: -238, h: 62, c: 0x2a2224, op: .42 },
      { z: -262, h: 78, c: 0x1c171a, op: .3 },
    ];
    for (const L of layers) {
      const w = 340;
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

  /* 云：压得低一些，风把云撕成条 */
  {
    const g = new THREE.Group();
    for (let i = 0; i < 12; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({
        map: cloudTex, transparent: true, opacity: .26 + rand() * .2, color: 0xb8a49a,
        depthWrite: false, fog: false,
      }));
      sp.position.set((rand() - .5) * 170, 16 + rand() * 16, -60 - rand() * 140);
      sp.scale.set(30 + rand() * 34, 6 + rand() * 6, 1);
      g.add(sp);
    }
    world.group.add(g);
  }

  /* 冷月压在崖后，给白骨和剑锋一条冷边。 */
  makeCelestial({
    dir: new THREE.Vector3(-0.55, 0.26, -0.78),
    size: 52, color: 0xbfd0e8, opacity: .42,
  });

  /* 雾与风 */
  makeMistLayer({ color: 0xb8a8a0, opacity: .085, y: 1.1, size: 260, scale: .02, speed: .02, height: 5 });
  {
    const wisps = [];
    for (let i = 0; i < 18; i++) {
      const z = 6 - rand() * 150;
      const x = pathX(z) + (rand() - .5) * 26;
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: mistTex, transparent: true, opacity: .04 + rand() * .05, color: 0xc8b8b0, depthWrite: false }));
      sp.position.set(x, groundHeight(x, z) + 1.4 + rand() * 3, z);
      sp.scale.set(20 + rand() * 26, 4 + rand() * 7, 1);
      sp.userData = { x0: x, phase: rand() * 9, speed: .1 + rand() * .16, base: sp.material.opacity };
      world.group.add(sp);
      wisps.push(sp);
    }
    addUpdater((t) => {
      for (const sp of wisps) {
        const u = sp.userData;
        sp.position.x = u.x0 + Math.sin(t * u.speed + u.phase) * 7.0;
        sp.material.opacity = u.base * (.7 + Math.sin(t * .4 + u.phase) * .3);
      }
    });
  }

  /* 冷色天光 */
  for (let i = 0; i < 6; i++) {
    const z = -8 - i * 26;
    const x = pathX(z) + (i % 2 ? -1 : 1) * (7 + rand() * 5);
    makeGodShaft({
      x, z, height: 12 + rand() * 4, width: 6 + rand() * 3,
      color: 0xb8d0e8, opacity: .04 + rand() * .012,
      tilt: .34 + rand() * .12, yaw: rand() * 1.5,
    });
  }

  /* 余烬与尘 */
  makeParticleField({
    mode: 'ember', count: 200, area: [100, 170], center: [0, -70],
    color: 0xff9a4a, size: 6, speed: 1.2, opacity: .8, spreadY: [.6, 14],
  });
  makeParticleField({
    mode: 'dust', count: 160, area: [80, 160], center: [0, -60],
    color: 0xd8c8b8, size: 4, speed: 1, opacity: .4, spreadY: [1, 12],
  });

  /* 敌人 */
  makeContactShadows(shadowPts, { opacity: .3 });
  /* 出怪节奏：-22/-54 剑魂（突进，起手 .38s/冷却 1.5s）→ -84 剑侍精英
     （双突进，二段间隔 .40s）→ -112 剑骨（重劈，起手 .55s/冷却 2.1s）
     → -134 剑魂 Boss（二相每 6.5s 一次剑雨）。 */
  const shade = a.enemyRig;
  if (shade) {
    createEnemy(shade, {
      id: 'jianzhong-e0', kind: 'swordsoul', behavior: 'dash', x: pathX(-22) + 2.6, z: -22,
      height: 1.9, hp: 4, damage: 10, reach: 1.5, speed: 1.35, aggro: 11,
      color: 0x9ab8d0, emissive: 0x2a4a6a, opacity: .92, phase: .5,
    });
    createEnemy(shade, {
      id: 'jianzhong-e1', kind: 'swordsoul', behavior: 'dash', x: pathX(-54) - 3.2, z: -54,
      height: 1.9, hp: 4, damage: 10, reach: 1.5, speed: 1.4, aggro: 12,
      color: 0x9ab8d0, emissive: 0x2a4a6a, opacity: .92, phase: 2.4,
    });
    createEnemy(shade, {
      id: 'jianzhong-e2', kind: 'swordsoul', behavior: 'elite-dash', x: pathX(-84) + 3.4, z: -84,
      height: 2.3, hp: 6, damage: 12, reach: 1.8, speed: 1.45, aggro: 13,
      color: 0x8aa8c8, emissive: 0x123a5a, opacity: .94, elite: true, phase: 1.2,
      name: '剑侍',
    });
    createEnemy(shade, {
      id: 'jianzhong-e3', kind: 'bone', behavior: 'guard', x: pathX(-112) - 2.8, z: -112,
      height: 1.9, hp: 5, damage: 12, reach: 1.7, speed: 1.05, aggro: 12,
      color: 0x9a9488, emissive: 0x3a4a5a, opacity: .92, phase: 3.6,
    });
    createEnemy(shade, {
      id: 'jianzhong-soul', kind: 'soul', behavior: 'boss', x: pathX(-134) + 1.6, z: -134,
      height: 3.4, hp: 18, damage: 18, reach: 2.7, speed: 1.6, aggro: 18,
      color: 0x8aa8c8, emissive: 0x123a5a, opacity: .7,
      boss: true, name: '剑魂', phase: 0, auraColor: 0x2a6aa0, auraInt: 22,
    });
  }
  /* 白骨身上的火气收一点，别盖过剑锋的冷光。 */
  world.enemies.forEach((e) => {
    if (e.kind !== 'bone') return;
    e.aura.color.setHex(0x8a4a2a);
    e.aura.intensity = e.elite ? 16 : 8;
  });
}

export default {
  id: 'jianzhong',
  name: '剑 冢 崖',
  en: 'THE SWORD BARROWS',
  sub: '万剑归土 · 剑意还活着',
  env: {
    fog: { color: 0x6d5850, density: 0.0092 },
    envMapIntensity: 1.1,
    sky: {
      top: 0x241d24, mid: 0x6a4a44, horizon: 0xc08a5e,
      sunDir: new THREE.Vector3(-0.62, 0.14, -0.62),
      sunColor: 0xffa070, sunAmt: .85, cloud: .68, stars: .06,
    },
    light: {
      sunDir: new THREE.Vector3(-0.62, 0.22, -0.62),
      sunColor: 0xff9a6a, sunInt: 3.0,
      hemiSky: 0x7a7a90, hemiGround: 0x362a24, hemiInt: 2.2,
      fillColor: 0x8fa8c8, fillInt: 1.0,
    },
    exposure: 1.0,
    bloom: { strength: .26, radius: .8, threshold: .82 },
    grade: { tint: [0.018, 0.004, -0.004], sat: 1.0, vignette: .35, grain: .022, contrast: .2 },
  },
  bounds: { x: 52, zMin: -158, zMax: 16 },
  spawns: {
    entry: { x: pathX(10) + 1.2, z: 7, yaw: Math.PI },
  },
  regions: [
    { name: '崖 口', zMin: -30, zMax: 18 },
    { name: '剑 冢 坡', zMin: -78, zMax: -30 },
    { name: '白 骨 道', zMin: -120, zMax: -78 },
    { name: '剑 魂 台', zMin: -160, zMax: -120 },
  ],
  minimap: { xMin: -38, xMax: 38, zMin: -158, zMax: 18, path: pathX },
  groundHeight,
  build,
};
