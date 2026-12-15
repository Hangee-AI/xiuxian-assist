/*
 * 雷泽 · 第四张箱庭
 * ------------------------------------------------------------
 * 雨幕、浅水、断雷道，尽头是雷祠残像。
 * 这一图教的是：听雷辨位、借机关开门、在雷击间隙里近身。
 */
import { THREE } from '../core.js';
import {
  world, rand, LOW, smoothstep, loadGLTF, loadGroundTextures, buildTerrain,
  fitHeight, prep, makeLantern, registerShrine, addCollider, addInteractable,
  addUpdater, makeMistLayer, makeParticleField, makeWater, spawnFireflies,
  glowTex, mistTex, getStoneTexture, createEnemy, makeCelestial, makeContactShadows,
} from '../core.js';

/* ------------------------------ 地形 ------------------------------ */

function pathX(z) {
  return Math.sin(z * 0.044) * 4.8 + Math.sin(z * 0.103 + 1.1) * 1.5;
}
const POOLS = [
  { x: pathX(-48) + 10.5, z: -48, w: 24, d: 18 },
  { x: pathX(-94) - 9.0, z: -94, w: 20, d: 15 },
];
function groundHeight(x, z) {
  const d = Math.abs(x - pathX(z));
  const broad = Math.sin(x * .061 + z * .029) * 1.2 + Math.cos(z * .047) * .9;
  const detail = Math.sin(x * .39) * Math.cos(z * .31) * .15;
  const sideLift = smoothstep(9, 38, d) * 5.2;
  const basin = -smoothstep(16, 0, d) * .95;
  const pool1 = -Math.exp(-(((x - POOLS[0].x) ** 2) / 120 + ((z - POOLS[0].z) ** 2) / 90)) * 1.5;
  const pool2 = -Math.exp(-(((x - POOLS[1].x) ** 2) / 90 + ((z - POOLS[1].z) ** 2) / 75)) * 1.3;
  /* 雷祠台基：门后抬成一块高台，残像站在上面。 */
  const terrace = smoothstep(-118, -140, z) * 2.2;
  /* 断雷道东侧两层石台：一级一级跳上岔路灵龛。 */
  const ledge = (cx, cz, r) => 1 - smoothstep(r - .08, r + .04, Math.hypot(x - cx, z - cz));
  const upper = ledge(pathX(-76) + 12.5, -76, 4.0) * 1.35
              + ledge(pathX(-80) + 16.0, -80, 3.4) * .25;
  return broad * (.3 + smoothstep(4, 18, d) * .7) + detail + sideLift + basin + pool1 + pool2 + terrace + upper;
}
const poolY = (p) => groundHeight(p.x, p.z) + .18;

/* 草丛源模型里混着 billboard 面片，远景会拉成竖向亮条。
 * 与其他三图保持一致：只取第一块非 billboard 网格做散播。 */
function billboardFreeSource(source) {
  if (!source?.scene) return null;
  source.scene.updateMatrixWorld(true);
  let src = null;
  let mat = null;
  source.scene.traverse((o) => {
    if (src || !o.isMesh) return;
    const mm = Array.isArray(o.material) ? o.material[0] : o.material;
    if (!mm || /billboard/i.test(mm.name || '')) return;
    src = o;
    mat = mm;
  });
  if (!src || !mat) return null;
  const group = new THREE.Group();
  const mesh = new THREE.Mesh(src.geometry, mat.clone());
  mesh.applyMatrix4(src.matrixWorld);
  group.add(mesh);
  return group;
}

/* ------------------------------ 资产 ------------------------------ */

async function loadAssets() {
  const names = [
    'models/char1-model.glb', 'abyss/shade.glb', 'gate-ruin.glb', 'stele.glb',
    'pillar-broken.glb', 'pillar-fallen.glb', 'rubble-pile.glb', 'wall.glb',
    'tower-low.glb',
    'mega/Dead_Tree-32d7481a/rlthg_tier_2.gltf',
    'mega/Stone_Pillar-15ef9b82/sehwz_tier_2.gltf',
    'mega/Wild_Grass-50d9a417/vlkhcbxia_tier_2.gltf',
    'mega/Grass_Clumps-e6d0a66a/qmBr2_tier_2.gltf',
    'hero-char1.glb',
  ];
  const keys = ['hero', 'shade', 'gateRuin', 'stele', 'pillarBroken', 'pillarFallen', 'rubble', 'wall', 'tower', 'dead', 'pillar', 'grass', 'clumps', 'enemyRig'];
  const arr = await Promise.all(names.map((n) => loadGLTF(n)));
  const out = {};
  keys.forEach((k, i) => { out[k] = arr[i]; });
  return out;
}

/* ------------------------------ 场景搭建 ------------------------------ */

async function build() {
  const a = await loadAssets();
  const gt = await loadGroundTextures();
  const shadowPts = [];

  buildTerrain({
    width: 160, depth: 240, segX: 190, segZ: 260, centerZ: -60,
    height: groundHeight,
    ground: gt, repeat: [15, 21], roughness: .78, bright: 1.05, ao: .56,
    mask(x, z, y, slope, m) {
      const d = Math.abs(x - pathX(z));
      const path = 1 - smoothstep(1.6, 4.2, d);
      const wet = POOLS.reduce((v, p) => Math.max(v,
        1 - smoothstep(p.w * .35, p.w * .62, Math.hypot(x - p.x, z - p.z))), 0) * .9;
      const rock = smoothstep(.15, .5, slope);
      m.set(path, Math.max(0, 1 - path - rock), rock, wet);
    },
    colorize(x, z, y, c) {
      const d = Math.abs(x - pathX(z));
      const path = 1 - smoothstep(1.7, 4.4, d);
      const rock = smoothstep(10, 24, d) * .65;
      c.setRGB(.46, .58, .58)
        .lerp(new THREE.Color(.62, .70, .62), 1 - path)
        .lerp(new THREE.Color(.36, .40, .42), rock)
        .lerp(new THREE.Color(.62, .58, .46), path * .55);
      if (z < -118) c.lerp(new THREE.Color(.48, .50, .58), smoothstep(-118, -145, z) * .45);
    },
  });

  for (const p of POOLS) {
    makeWater({
      x: p.x, z: p.z, w: p.w, d: p.d, y: poolY(p),
      color: 0x1c2c34, sky: 0x71889a, sun: 0xbcd6ff, opacity: .86,
    });
  }

  /* 断柱、残墙、枯树：雷泽的遗迹比剑冢更碎。 */
  const relic = (source, x, z, height, yaw = 0, tilt = 0, solid = false) => {
    if (!source?.scene) return null;
    const inst = fitHeight(source.scene, height);
    prep(inst, true, true);
    inst.position.set(x, groundHeight(x, z) - .14, z);
    inst.rotation.y = yaw;
    inst.rotation.z = tilt;
    world.group.add(inst);
    if (solid) addCollider({ x, z, r: Math.max(.4, height * .22) });
    shadowPts.push({ x, z, r: Math.max(.6, height * .5) });
    return inst;
  };
  for (let i = 0; i < 14; i++) {
    const z = 28 - rand() * 174;
    const side = rand() < .5 ? -1 : 1;
    const x = pathX(z) + side * (5 + rand() * 12);
    relic(a.dead, x, z, 6 + rand() * 5, rand() * 6.28, (rand() - .5) * .12, true);
  }
  for (let i = 0; i < 10; i++) {
    const z = 18 - rand() * 160;
    const side = rand() < .5 ? -1 : 1;
    const x = pathX(z) + side * (4 + rand() * 9);
    relic(rand() < .55 ? a.pillar : a.pillarBroken, x, z, 1.6 + rand() * 2.2, rand() * 6.28, (rand() - .5) * .2, true);
  }
  for (let i = 0; i < 8; i++) {
    const z = 20 - rand() * 170;
    const x = pathX(z) + (rand() - .5) * 20;
    relic(a.rubble, x, z, .6 + rand() * .7, rand() * 6.28);
  }
  relic(a.gateRuin, pathX(4) + 9, 4, 4.4, .35, .04, true);
  relic(a.wall, pathX(-88) - 12, -88, 3.0, 1.1, .05, true);

  /* 路灯：雷泽的灯是冷蓝色的，不是雾林的暖黄。 */
  [14, -24, -58, -92, -110].forEach((z, i) => {
    makeLantern(pathX(z) + (i % 2 ? 3.8 : -3.8), z, .84 + (i % 2) * .05, i < 2);
  });

  /* 灵龛 */
  registerShrine({ id: 'entry', name: '泽 口 灵 龛', x: pathX(8) - 3.8, z: 8, main: true });
  registerShrine({ id: 'midway', name: '雨 渡 灵 龛', x: pathX(-64) + 4.0, z: -64 });
  registerShrine({ id: 'storm', name: '雷 枢 灵 龛', x: pathX(-108) + 5.2, z: -108 });
  /* 东岔两层石台上的奖励龛：点亮后可从别图直接传回这里。 */
  registerShrine({ id: 'branch', name: '雷 脊 灵 龛', x: pathX(-80) + 16.0, z: -80 });
  makeLantern(pathX(-74) + 8.5, -74, .92, true);
  makeHerb('leize-h-branch', pathX(-76) + 12.5, -76, 'rare');

  /* 雷祠门：机关未开时是一道会弹开人的雷幕。 */
  const gateZ = -118;
  const gateX = pathX(gateZ);
  const gateY = groundHeight(gateX, gateZ);
  const gatePillarMat = new THREE.MeshStandardMaterial({ color: 0x3d4652, roughness: .72, metalness: .35 });
  for (const ox of [-2.5, 2.5]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(.34, .48, 5.2, 8), gatePillarMat);
    post.position.set(gateX + ox, gateY + 2.6, gateZ);
    post.castShadow = true;
    world.group.add(post);
    addCollider({ x: gateX + ox, z: gateZ, r: .48 });
  }
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(6.0, .55, .72), gatePillarMat);
  lintel.position.set(gateX, gateY + 5.1, gateZ);
  lintel.castShadow = true;
  world.group.add(lintel);
  const veilMat = new THREE.MeshBasicMaterial({
    color: 0x8fb8ff, transparent: true, opacity: .16,
    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
  });
  const veil = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.4), veilMat);
  veil.position.set(gateX, gateY + 2.4, gateZ);
  world.group.add(veil);
  const sealCol = { x: gateX, z: gateZ, r: 1.7 };
  addCollider(sealCol);
  addUpdater((t) => {
    veilMat.opacity = veil.visible ? .12 + Math.sin(t * 3.2) * .05 : 0;
  });
  addInteractable({
    kind: 'gate', gateId: 'leize-gate', x: gateX, z: gateZ, r: 3.0,
    lock: { type: 'mechanism', id: 'leize-gate', hint: '雷祠门被雷枢锁死 · 先启动雷枢' },
    label: '<b>E</b> 雷祠门 · 未开',
    lockedLabel: '<b>E</b> 雷枢未启',
    openLabel: '<b>E</b> 雷祠门 · 已开',
    openSay: '雷幕落下 · 雷祠门开了',
    onOpen() {
      veil.visible = false;
      sealCol.r = 0;
      gatePillarMat.emissive?.setHex(0x1a3a6a);
    },
  });

  /* 雷枢：门锁的机关，转动后雷幕落下去。 */
  const mechZ = -108;
  const mechX = pathX(mechZ) + 8.2;
  const mechY = groundHeight(mechX, mechZ);
  const mech = new THREE.Group();
  mech.position.set(mechX, mechY, mechZ);
  world.group.add(mech);
  const rodMat = new THREE.MeshStandardMaterial({ color: 0x6d7682, roughness: .35, metalness: .75 });
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(.16, .22, 3.8, 8), rodMat);
  rod.position.y = 1.9;
  rod.castShadow = true;
  mech.add(rod);
  const coil = new THREE.Mesh(
    new THREE.TorusGeometry(.78, .09, 8, 28),
    new THREE.MeshStandardMaterial({ color: 0x6aa8ff, emissive: 0x2a5ad0, emissiveIntensity: 1.4, roughness: .3, metalness: .4 })
  );
  coil.rotation.x = Math.PI / 2;
  coil.position.y = 2.6;
  mech.add(coil);
  const mechGlow = new THREE.PointLight(0x6aa8ff, 18, 10, 2);
  mechGlow.position.y = 2.6;
  mech.add(mechGlow);
  let mechOn = false;
  addUpdater((t) => {
    coil.rotation.z += .012;
    coil.material.emissiveIntensity = (mechOn ? 2.2 : 1.2) + Math.sin(t * 3.1) * .2;
    mechGlow.intensity = (mechOn ? 32 : 18) + Math.sin(t * 2.8) * 3;
  });
  addInteractable({
    kind: 'mechanism', x: mechX, z: mechZ, r: 2.2,
    mechanism: { id: 'leize-gate', gateId: 'leize-gate' },
    label: '<b>E</b> 转动雷枢',
    say: '雷枢咬合 · 雷祠门锁弹开',
    onUse() {
      mechOn = true;
      coil.material.color.setHex(0xa8d8ff);
    },
  });

  /* 灵草 */
  makeHerb('leize-h1', pathX(-30) + 7.2, -30, 'common');
  makeHerb('leize-h2', pathX(-82) - 7.4, -82, 'rare');
  makeHerb('leize-h3', mechX - 2.0, mechZ + 2.2, 'rare');

  /* 低伏的草与碎石：过滤 billboard，避免雨雾里立起绿条。 */
  const grassSrc = billboardFreeSource(a.grass);
  const clumpsSrc = billboardFreeSource(a.clumps);
  for (let i = 0; i < 28; i++) {
    const base = rand() < .5 ? grassSrc : clumpsSrc;
    if (!base) continue;
    const z = 20 - rand() * 172;
    const x = pathX(z) + (rand() - .5) * 18;
    const g = fitHeight(base, .3 + rand() * .35);
    g.position.set(x, groundHeight(x, z) + .02, z);
    g.rotation.y = rand() * 6.28;
    world.group.add(g);
  }
  makeContactShadows(shadowPts, { opacity: .32 });

  /* 敌人：群怪 → 远程 → 精英双段 → 雷兽 → Boss。 */
  const shade = a.enemyRig;
  const wraith = (id, d) => createEnemy(shade, {
    id, kind: d.kind || 'thunder', behavior: d.behavior || 'pack', x: d.x, z: d.z,
    height: d.height ?? (d.boss ? 3.4 : d.elite ? 2.2 : 1.82),
    hp: d.hp, damage: d.damage ?? (d.boss ? 16 : d.elite ? 12 : 8),
    reach: d.reach ?? (d.boss ? 2.6 : d.elite ? 1.8 : 1.35),
    speed: d.speed ?? (d.boss ? 1.5 : d.elite ? 1.35 : 1.25),
    aggro: d.aggro ?? (d.boss ? 18 : d.elite ? 13 : 10),
    boss: !!d.boss, elite: !!d.elite, combo: d.combo, windup: d.windup,
    color: d.color, emissive: d.emissive, opacity: d.opacity,
    name: d.name || '', phase: d.phase, pack: d.pack,
    bossDrop: d.bossDrop, specialStyle: d.specialStyle, auraColor: d.auraColor, auraInt: d.auraInt,
  });
  if (shade) {
    wraith('leize-e0', {
      x: pathX(-40) - 2.2, z: -40, hp: 3, behavior: 'pack', pack: 'leize-pack',
      color: 0x687a8c, emissive: 0x1a2a4a, phase: .4,
    });
    wraith('leize-e1', {
      x: pathX(-44) + 2.6, z: -44, hp: 3, behavior: 'pack', pack: 'leize-pack',
      color: 0x748698, emissive: 0x1a2a4a, phase: 2.2,
    });
    wraith('leize-e2', {
      x: pathX(-58) + 5.4, z: -58, hp: 3, behavior: 'ranged', kind: 'thunder-witch',
      color: 0x6a72a0, emissive: 0x2a2a7a, phase: 1.4, height: 1.9,
    });
    wraith('leize-e3', {
      x: pathX(-86) - 5.8, z: -86, hp: 6, elite: true, behavior: 'elite-ranged',
      combo: 2, windup: .62, color: 0x626e9e, emissive: 0x2a2a7a,
      name: '雷祝', phase: 2.8,
    });
    wraith('leize-e4', {
      x: pathX(-104) + 6.0, z: -104, hp: 7, elite: true, behavior: 'elite-charge',
      combo: 2, windup: .6, color: 0x5a6a7a, emissive: 0x1a3a6a,
      name: '雷兽', phase: .9, height: 2.4, damage: 13,
    });
    wraith('leize-boss', {
      x: pathX(-136) + 1.4, z: -136, hp: 18, boss: true, behavior: 'boss',
      name: '雷祠残像', phase: .3, specialStyle: 'thunder',
      color: 0x4a5a7a, emissive: 0x1a2a6a, opacity: .92,
      auraColor: 0x3a6ad0, auraInt: 22,
      bossDrop: { id: 'leize_core', name: '雷祠雷核', n: 1 },
    });
  }
  world.enemies.forEach((e) => {
    e.aura.color.setHex(e.boss ? 0x3a6ad0 : e.elite ? 0x4a7ae0 : 0x3a6aa0);
    e.aura.intensity = e.elite ? 15 : 9;
  });

  /* 雨、雾、雷光。 */
  makeMistLayer({ color: 0xb8c8d8, opacity: .09, y: .9, size: 250, scale: .022, speed: .012, height: 4 });
  makeMistLayer({ color: 0x98a8c0, opacity: .035, y: 3.2, size: 300, scale: .013, speed: .007, height: 13 });
  makeParticleField({
    mode: 'leaf', count: 160, area: [100, 185], center: [0, -60],
    color: 0x8aa8c8, size: 3.2, speed: 1.8, opacity: .32, spreadY: [1, 20],
  });
  makeCelestial({ dir: new THREE.Vector3(0.3, 0.18, -0.9), size: 38, color: 0xbfd8ff, opacity: .18 });

  {
    const n = LOW ? 180 : 420;
    const pos = new Float32Array(n * 6);
    for (let i = 0; i < n; i++) {
      const x = (rand() - .5) * 90;
      const z = 26 - rand() * 190;
      const y = 2 + rand() * 22;
      pos[i * 6] = x; pos[i * 6 + 1] = y; pos[i * 6 + 2] = z;
      pos[i * 6 + 3] = x - .16; pos[i * 6 + 4] = y - .9; pos[i * 6 + 5] = z + .08;
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const rain = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({
      color: 0x9ab8d8, transparent: true, opacity: .22, depthWrite: false,
    }));
    rain.frustumCulled = false;
    world.group.add(rain);
    addUpdater((t, dt) => {
      const p = rainGeo.attributes.position.array;
      for (let i = 0; i < n; i++) {
        const o = i * 6;
        const fall = 26 * dt;
        p[o + 1] -= fall; p[o + 4] -= fall;
        if (p[o + 1] < 0) {
          const x = (rand() - .5) * 90;
          const z = 26 - rand() * 190;
          p[o] = x; p[o + 1] = 18 + rand() * 6; p[o + 2] = z;
          p[o + 3] = x - .16; p[o + 4] = p[o + 1] - .9; p[o + 5] = z + .08;
        }
      }
      rainGeo.attributes.position.needsUpdate = true;
    });
  }

  const stormLight = new THREE.PointLight(0xbcd4ff, 0, 170, 2);
  stormLight.position.set(0, 34, -120);
  world.group.add(stormLight);
  let nextBolt = 2.2;
  addUpdater((t, dt) => {
    nextBolt -= dt;
    if (nextBolt <= 0) {
      nextBolt = 4.5 + rand() * 4.5;
      stormLight.intensity = 90;
    }
    stormLight.intensity *= .9;
  });

  /* 雷祠台基上的残柱和门额。 */
  for (let i = 0; i < 4; i++) {
    const ang = i / 4 * Math.PI * 2 + .4;
    const x = pathX(-136) + Math.cos(ang) * 6.5;
    const z = -136 + Math.sin(ang) * 5.0;
    relic(a.pillarBroken, x, z, 2.4 + rand() * 1.4, ang, (rand() - .5) * .16, true);
  }
  relic(a.stele, pathX(-126) + 5.8, -126, 2.2, .4, .05, true);

  /* 回山门的界碑：击败雷祠残像后自动开锁，雷核留在行囊里。 */
  {
    const z = -146;
    const x = pathX(z);
    const gy = groundHeight(x, z);
    if (a.gateRuin?.scene) {
      const inst = fitHeight(a.gateRuin.scene, 5.0);
      prep(inst, true, true);
      inst.position.set(x, gy - .2, z);
      world.group.add(inst);
    }
    const veil = new THREE.Mesh(
      new THREE.PlaneGeometry(4.6, 4.2),
      new THREE.MeshBasicMaterial({
        color: 0x9fc8ff, transparent: true, opacity: .13,
        blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
      })
    );
    veil.position.set(x, gy + 2.1, z);
    world.group.add(veil);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTex, color: 0x8fb8ff, transparent: true, opacity: .3,
      blending: THREE.AdditiveBlending, depthWrite: false,
    }));
    glow.position.set(x, gy + 4.4, z);
    glow.scale.set(3.2, 3.2, 1);
    world.group.add(glow);
    addUpdater((t) => {
      veil.material.opacity = veil.visible ? .1 + Math.sin(t * 1.3) * .04 : 0;
      glow.material.opacity = veil.visible ? .24 + Math.sin(t * 1.7) * .07 : 0;
    });
    addInteractable({
      kind: 'return', x, z, r: 3.0,
      gateId: 'leize-return',
      lock: {
        type: 'boss', id: 'leize-boss', need: 1, label: '雷祠残像',
        hint: '回程门被雷祠残像锁着 · 先破残像',
      },
      label: '<b>E</b> 回灵墟 · 雷祠界碑',
      lockedLabel: '<b>E</b> 回程门 · 残像未破',
      readyLabel: '<b>E</b> 用雷祠雷核开回程门',
      openLabel: '<b>E</b> 回灵墟 · 雷祠界碑',
      say: '界碑一转 · 山门在雨幕后亮起来',
      openSay: '雷核嵌进界碑 · 回程门开了',
      onOpen(instant) {
        veil.visible = false;
        glow.visible = false;
        if (instant) return;
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(.8, 1.1, 36),
          new THREE.MeshBasicMaterial({
            color: 0xbfe0ff, transparent: true, opacity: .7,
            blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
          })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(x, gy + .12, z);
        world.group.add(ring);
        let k = 0;
        addUpdater((dt) => {
          k += dt;
          ring.scale.setScalar(1 + k * 2.4);
          ring.material.opacity = Math.max(0, .7 - k * .7);
          if (k > 1.05) ring.visible = false;
        });
      },
    });
  }
}

/* 灵草：一簇冷蓝草叶。 */
function makeHerb(id, x, z, quality = 'common') {
  const gy = groundHeight(x, z);
  const g = new THREE.Group();
  g.position.set(x, gy, z);
  const mat = new THREE.MeshStandardMaterial({
    color: 0x8ac8ff, emissive: 0x2a6a9a, emissiveIntensity: 1.1, roughness: .55,
  });
  for (let i = 0; i < 5; i++) {
    const blade = new THREE.Mesh(new THREE.ConeGeometry(.05, .5 + rand() * .28, 5), mat);
    const ang = rand() * Math.PI * 2;
    blade.position.set(Math.cos(ang) * .14, .26, Math.sin(ang) * .14);
    blade.rotation.z = (rand() - .5) * .5;
    blade.castShadow = true;
    g.add(blade);
  }
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTex, color: quality === 'rare' ? 0xc8ecff : 0x9ad8ff,
    transparent: true, opacity: .5, blending: THREE.AdditiveBlending, depthWrite: false,
  }));
  glow.scale.set(1.2, 1.2, 1);
  glow.position.y = .45;
  g.add(glow);
  const light = new THREE.PointLight(0x8ac8ff, 5, 5, 2);
  light.position.y = .5;
  g.add(light);
  world.group.add(g);
  addUpdater((t) => { glow.material.opacity = .38 + Math.sin(t * 2.4 + x) * .14; });
  addInteractable({
    kind: 'herb', x, z, r: 1.9, obj: g,
    herb: { id, name: quality === 'rare' ? '雷芝' : '雷泽草', quality, x, z },
    label: '<b>E</b> 采药',
  });
}

export default {
  id: 'leize',
  name: '雷 泽',
  en: 'THE THUNDER MARSH',
  sub: '雨幕与断雷 · 机关后的残像',
  env: {
    fog: { color: 0x3a4652, density: 0.012 },
    envMapIntensity: 1.15,
    sky: {
      top: 0x0d141f, mid: 0x263548, horizon: 0x556070,
      sunDir: new THREE.Vector3(0.3, 0.18, -0.9),
      sunColor: 0xbfd8ff, sunAmt: .22, cloud: .62, stars: .02,
    },
    light: {
      sunDir: new THREE.Vector3(0.3, 0.24, -0.9),
      sunColor: 0x9fb8d8, sunInt: 1.8,
      hemiSky: 0x506080, hemiGround: 0x1a2028, hemiInt: 1.05,
      fillColor: 0x7a90b0, fillInt: .35,
    },
    exposure: 1.0,
    bloom: { strength: .22, radius: .78, threshold: .84 },
    grade: { tint: [0.0, 0.018, 0.04], sat: .95, vignette: .35, grain: .022, contrast: .22 },
  },
  bounds: { x: 56, zMin: -150, zMax: 18 },
  spawns: { entry: { x: pathX(8) + 1.2, z: 5, yaw: Math.PI } },
  regions: [
    { name: '雷 泽 泽 口', zMin: -30, zMax: 20 },
    { name: '雨 渡 浅 滩', zMin: -72, zMax: -30 },
    { name: '断 雷 道', zMin: -112, zMax: -72 },
    { name: '雷 祠 台 基', zMin: -150, zMax: -112 },
  ],
  minimap: { xMin: -40, xMax: 40, zMin: -150, zMax: 20, path: pathX },
  groundHeight,
  build,
};
