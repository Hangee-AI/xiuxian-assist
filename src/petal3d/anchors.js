/* 风回原 3D · 三锚点巨构（R-21 J3）
 *   山门云阶：从山门地面盘旋升起的云阶，顶上有巨大的山门剪影；
 *   剑冢万剑：千余口插地残剑阵列 + 中央巨型断剑，靠近有低鸣与微光；
 *   后山三界门：三道层叠门框，穿过分别落入暖 / 青 / 冷三种色温与雾气。
 * 全部程序几何，不引外部资源；和主场景一样在渲染空间里随玩家平移。
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { islandH } from './island.js';
import { beamTexture, glowTexture, cloudTexture } from './tex.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const damp = (cur, target, rate, dt) => cur + (target - cur) * (1 - Math.exp(-rate * dt));

/** 地图/小地图上的三处锚点（main.js 画标记用）。 */
export const ANCHORS = [
  { id: 'cloudstair', name: '山门云阶', x: -140, z: 640, color: '#f2d08a', icon: 'stair' },
  { id: 'swordtomb', name: '剑冢万剑', x: 640, z: -260, color: '#9fd8ff', icon: 'sword' },
  { id: 'threegate', name: '后山三界门', x: -560, z: -700, color: '#ffb066', icon: 'gates' },
];

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/* ------------------------------- 山门云阶 ------------------------------- */

function buildCloudStair(scene, root, low) {
  const X = -140;
  const Z = 640;
  const gy = islandH(X, Z);
  const g = new THREE.Group();
  g.position.set(X, gy, Z);
  g.rotation.y = -0.35;
  root.add(g);

  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x9aa39a,
    roughness: 0.86,
    metalness: 0.06,
    flatShading: true,
    emissive: 0x1c2428,
    emissiveIntensity: 0.35,
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x27343a,
    roughness: 0.9,
    metalness: 0.08,
    flatShading: true,
    emissive: 0x10181d,
    emissiveIntensity: 0.5,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xe8c98a,
    metalness: 0.6,
    roughness: 0.34,
    emissive: 0x7a521c,
    emissiveIntensity: 0.85,
  });
  const glowMat = new THREE.MeshBasicMaterial({
    color: 0xffe4b0,
    transparent: true,
    opacity: 0.22,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
  });

  // 盘旋云阶：72 级，从地面抬到 112m，可绕行/飞越
  const N = low ? 48 : 72;
  const stepGeo = new THREE.BoxGeometry(11.5, 1.25, 4.4);
  const steps = new THREE.InstancedMesh(stepGeo, stoneMat, N);
  steps.castShadow = false;
  steps.receiveShadow = false;
  steps.frustumCulled = false;
  const dummy = new THREE.Object3D();
  const curvePoint = (t, out) => {
    const a = 0.75 + t * 2.62;
    const r = 106 - t * 62;
    out.set(Math.sin(a) * r, t * 112, Math.cos(a) * r);
    return out;
  };
  const p0 = new THREE.Vector3();
  const p1 = new THREE.Vector3();
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1);
    curvePoint(t, p0);
    curvePoint(Math.min(1, t + 0.01), p1);
    const dx = p1.x - p0.x;
    const dz = p1.z - p0.z;
    dummy.position.set(p0.x, p0.y + 0.6, p0.z);
    dummy.rotation.set(0, Math.atan2(dx, dz), 0);
    const s = 1 - t * 0.18;
    dummy.scale.set(s, 1, 1);
    dummy.updateMatrix();
    steps.setMatrixAt(i, dummy.matrix);
  }
  steps.instanceMatrix.needsUpdate = true;
  g.add(steps);

  // 阶边灯柱：每 6 级一对，暖金小光点
  const lanterns = [];
  for (let i = 3; i < N; i += 6) {
    const t = i / (N - 1);
    curvePoint(t, p0);
    curvePoint(Math.min(1, t + 0.01), p1);
    const yaw = Math.atan2(p1.x - p0.x, p1.z - p0.z);
    const sx = Math.cos(yaw);
    const sz = -Math.sin(yaw);
    for (const side of [-1, 1]) {
      const px = p0.x + sx * side * 5.6;
      const pz = p0.z + sz * side * 5.6;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 2.6, 5), darkMat);
      post.position.set(px, p0.y + 2.1, pz);
      g.add(post);
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.75, 0.65), goldMat);
      lamp.position.set(px, p0.y + 3.65, pz);
      g.add(lamp);
      lanterns.push(lamp);
    }
  }

  // 云带：台阶两侧与底部，低模云片
  const cloudTex = cloudTexture();
  const cloudMat = new THREE.SpriteMaterial({
    map: cloudTex,
    color: 0xe8f2f6,
    transparent: true,
    opacity: 0.26,
    depthWrite: false,
    fog: false,
  });
  const clouds = [];
  const cloudN = low ? 14 : 24;
  for (let i = 0; i < cloudN; i++) {
    const t = i / (cloudN - 1);
    curvePoint(t, p0);
    const sp = new THREE.Sprite(cloudMat);
    const side = i % 2 ? 1 : -1;
    sp.position.set(p0.x + side * (10 + (i % 3) * 5), p0.y - 1.5 + (i % 3) * 0.8, p0.z + side * 4);
    const sc = 18 + (i % 4) * 7;
    sp.scale.set(sc, sc * 0.36, 1);
    g.add(sp);
    clouds.push({ sp, baseX: sp.position.x, ph: i * 1.3 });
  }

  // 顶部平台 + 山门剪影
  curvePoint(1, p0);
  const topY = p0.y;
  const platform = new THREE.Mesh(new THREE.BoxGeometry(30, 2.2, 24), darkMat);
  platform.position.set(p0.x, topY + 0.4, p0.z);
  g.add(platform);
  const platform2 = new THREE.Mesh(new THREE.BoxGeometry(22, 1.2, 17), stoneMat);
  platform2.position.set(p0.x, topY + 1.9, p0.z);
  g.add(platform2);

  const gate = new THREE.Group();
  gate.position.set(p0.x, topY + 2.2, p0.z - 2);
  g.add(gate);
  // 两根巨柱 + 双层飞檐：深色剪影，远看是一道立在天上的门
  for (const side of [-1, 1]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(5.2, 36, 5.2), darkMat);
    pillar.position.set(side * 10.5, 18, 0);
    gate.add(pillar);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(7.2, 2.2, 7.2), stoneMat);
    cap.position.set(side * 10.5, 36.8, 0);
    gate.add(cap);
  }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(31, 4.4, 6.4), darkMat);
  beam.position.set(0, 39.5, 0);
  gate.add(beam);
  const roof1 = new THREE.Mesh(new THREE.ConeGeometry(22, 5.4, 4), darkMat);
  roof1.rotation.y = Math.PI / 4;
  roof1.scale.z = 0.5;
  roof1.position.set(0, 43.6, 0);
  gate.add(roof1);
  const roof2 = new THREE.Mesh(new THREE.ConeGeometry(13, 4.2, 4), darkMat);
  roof2.rotation.y = Math.PI / 4;
  roof2.scale.z = 0.5;
  roof2.position.set(0, 48.2, 0);
  gate.add(roof2);
  const orb = new THREE.Mesh(new THREE.SphereGeometry(1.25, 10, 8), goldMat);
  orb.position.set(0, 51.4, 0);
  gate.add(orb);
  // 门内暖光与两侧长灯
  const opening = new THREE.Mesh(new THREE.PlaneGeometry(15.5, 33), glowMat);
  opening.position.set(0, 17.2, 0.2);
  gate.add(opening);
  for (const side of [-1, 1]) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.7, 30, 0.7), goldMat);
    strip.position.set(side * 10.5 - side * 2.9, 17, 2.75);
    gate.add(strip);
  }
  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTexture(),
      color: 0xffe0a0,
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    })
  );
  halo.scale.set(70, 90, 1);
  halo.position.set(0, 28, 0);
  gate.add(halo);

  // 远望光柱：让云阶在岛的另一头也认得出
  const beamTex = beamTexture();
  const beamSp = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: beamTex,
      color: 0xffe2aa,
      transparent: true,
      opacity: 0.2,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    })
  );
  beamSp.scale.set(16, 190, 1);
  beamSp.position.set(p0.x, topY + 100, p0.z);
  g.add(beamSp);

  return {
    id: 'cloudstair',
    name: '山门云阶',
    x: X,
    z: Z,
    group: g,
    clouds,
    halo,
    beamSp,
    glowMat,
    lanterns,
    top: new THREE.Vector3(X, gy + topY + 30, Z),
  };
}

/* ------------------------------- 剑冢万剑 ------------------------------- */

function buildSwordTomb(scene, root, low) {
  const X = 640;
  const Z = -260;
  const gy = islandH(X, Z);
  const ry = -0.69;
  const g = new THREE.Group();
  g.position.set(X, gy, Z);
  g.rotation.y = ry;
  root.add(g);

  const steel = new THREE.MeshStandardMaterial({
    color: 0x91a7ba,
    roughness: 0.36,
    metalness: 0.76,
    emissive: 0x1c3040,
    emissiveIntensity: 0.6,
    flatShading: true,
  });
  const giantSteel = new THREE.MeshStandardMaterial({
    color: 0x7f95a8,
    roughness: 0.4,
    metalness: 0.72,
    emissive: 0x162838,
    emissiveIntensity: 0.55,
    flatShading: true,
  });
  const dark = new THREE.MeshStandardMaterial({
    color: 0x1d252b,
    roughness: 0.94,
    flatShading: true,
  });
  const runeMat = new THREE.MeshBasicMaterial({
    color: 0xa9e2ff,
    transparent: true,
    opacity: 0.7,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    fog: false,
  });

  // 中央巨型断剑：剑身插入土中，断口朝上，54m 高
  const giant = new THREE.Group();
  const gx = 0;
  const gz = -16;
  const localGy = islandH(X + gx * Math.cos(ry) + gz * Math.sin(ry), Z - gx * Math.sin(ry) + gz * Math.cos(ry)) - gy;
  giant.position.set(gx, localGy, gz);
  giant.rotation.set(0.06, 0.25, -0.1);
  g.add(giant);

  // 剑身：四棱锥台（上宽下尖，尖埋进土里），断口在上
  const bladeGeo = new THREE.CylinderGeometry(5.2, 0.9, 46, 4);
  bladeGeo.rotateY(Math.PI / 4);
  bladeGeo.scale(1, 1, 0.36);
  const blade = new THREE.Mesh(bladeGeo, giantSteel);
  blade.position.y = 23;
  blade.castShadow = true;
  giant.add(blade);
  // 剑脊（中央高光棱）
  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.9, 40, 1.1), steel);
  spine.position.set(0, 22, 1.35);
  giant.add(spine);
  // 断口：两截错落的残锋
  const tipA = new THREE.Mesh(new THREE.ConeGeometry(2.6, 13, 4), giantSteel);
  tipA.position.set(-1.6, 51.2, 0);
  tipA.rotation.z = 0.32;
  giant.add(tipA);
  const tipB = new THREE.Mesh(new THREE.ConeGeometry(1.9, 9, 4), giantSteel);
  tipB.position.set(2.4, 48.4, 0);
  tipB.rotation.z = -0.44;
  giant.add(tipB);
  // 断口横裂：一条焦黑缺口
  const breakMat = new THREE.MeshStandardMaterial({ color: 0x101820, roughness: 1, flatShading: true });
  const breakBar = new THREE.Mesh(new THREE.BoxGeometry(9.2, 1.1, 2.4), breakMat);
  breakBar.position.set(0.2, 46.2, 0);
  breakBar.rotation.z = -0.12;
  giant.add(breakBar);
  // 剑脊裂痕：冷蓝符文带
  const crack = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 36), runeMat);
  crack.position.set(0, 25, 1.52);
  giant.add(crack);
  const crack2 = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 24), runeMat);
  crack2.position.set(0.2, 23, -1.52);
  crack2.rotation.y = Math.PI;
  giant.add(crack2);
  // 剑基碎石
  for (let i = 0; i < 7; i++) {
    const a = i * 0.92;
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(2.4 + (i % 3) * 0.8, 0), dark);
    rock.position.set(Math.cos(a) * (5 + (i % 2) * 2), 1.2, Math.sin(a) * (5 + (i % 2) * 2));
    rock.rotation.set(a, a * 1.7, a * 0.6);
    rock.scale.y = 0.7;
    giant.add(rock);
  }
  // 断剑周围的悬浮残片
  const shardMat = steel;
  const shards = [];
  for (let i = 0; i < 8; i++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.5 + (i % 3) * 0.25, 4 + (i % 4) * 1.6, 0.28), shardMat);
    g.add(m);
    shards.push({ m, a: i * 0.8, r: 9 + (i % 4) * 4, y: 26 + (i % 5) * 5, spd: 0.1 + (i % 3) * 0.05 });
  }

  // 千余口插地残剑：实例化，绕剑冢铺开
  const swordGeo = mergeGeometries([
    new THREE.ConeGeometry(0.09, 2.3, 4).rotateX(Math.PI),
    new THREE.BoxGeometry(0.58, 0.12, 0.14).translate(0, 0.78, 0),
    new THREE.CylinderGeometry(0.05, 0.06, 0.62, 5).translate(0, 1.15, 0),
  ]);
  const N = low ? 520 : 1280;
  const swords = new THREE.InstancedMesh(swordGeo, steel, N);
  swords.frustumCulled = false;
  swords.castShadow = false;
  const dummy = new THREE.Object3D();
  const col = new THREE.Color();
  const rnd = seeded(731);
  let n = 0;
  while (n < N) {
    const a = rnd() * Math.PI * 2;
    const r = 13 + Math.pow(rnd(), 0.62) * 78;
    const lx = Math.sin(a) * r;
    const lz = Math.cos(a) * r;
    // 中央剑基留出视线
    if (r < 15 && Math.abs(lx) < 6) continue;
    const wx = X + lx * Math.cos(ry) + lz * Math.sin(ry);
    const wz = Z - lx * Math.sin(ry) + lz * Math.cos(ry);
    const ly = islandH(wx, wz) - gy;
    const s = 0.7 + Math.pow(rnd(), 1.4) * 2.1;
    dummy.position.set(lx, ly + 0.55 * s, lz);
    dummy.rotation.set((rnd() - 0.5) * 0.55, rnd() * 6.28, (rnd() - 0.5) * 0.55);
    dummy.scale.set(0.8 + rnd() * 0.5, s, 0.8 + rnd() * 0.5);
    dummy.updateMatrix();
    swords.setMatrixAt(n, dummy.matrix);
    col.setHSL(0.56, 0.12 + rnd() * 0.2, 0.3 + rnd() * 0.4);
    swords.setColorAt(n, col);
    n++;
  }
  swords.instanceMatrix.needsUpdate = true;
  if (swords.instanceColor) swords.instanceColor.needsUpdate = true;
  g.add(swords);

  // 冷蓝微光与光柱
  const glowTex = glowTexture();
  const glowSp = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      color: 0x9fd8ff,
      transparent: true,
      opacity: 0.12,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    })
  );
  glowSp.scale.set(80, 110, 1);
  glowSp.position.set(0, 34, -16);
  g.add(glowSp);

  const beamSp = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: beamTexture(),
      color: 0xa9dcff,
      transparent: true,
      opacity: 0.16,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    })
  );
  beamSp.scale.set(13, 170, 1);
  beamSp.position.set(0, 92, -16);
  g.add(beamSp);

  return {
    id: 'swordtomb',
    name: '剑冢万剑',
    x: X,
    z: Z,
    group: g,
    giant,
    shards,
    swords,
    glowSp,
    beamSp,
    runeMat,
    glowTex,
    hum: 0,
  };
}

/* ------------------------------- 后山三界门 ------------------------------- */

const REALM_GATES = [
  {
    id: 'yang',
    name: '炎界 · 暖',
    color: 0xffb066,
    fogNear: 170,
    fogFar: 840,
    exposure: 0.06,
    z: 22,
    temp: '3200K',
  },
  {
    id: 'qing',
    name: '青冥 · 和',
    color: 0x8fe8cf,
    fogNear: 220,
    fogFar: 1060,
    exposure: 0.0,
    z: 0,
    temp: '5200K',
  },
  {
    id: 'shuang',
    name: '玄霜 · 冷',
    color: 0x8fb0ff,
    fogNear: 130,
    fogFar: 700,
    exposure: -0.05,
    z: -22,
    temp: '8200K',
  },
];

function buildThreeGate(scene, root, low) {
  const X = -560;
  const Z = -700;
  const gy = islandH(X, Z);
  const ry = 0.22;
  const g = new THREE.Group();
  g.position.set(X, gy, Z);
  g.rotation.y = ry;
  root.add(g);

  const cloudTex = cloudTexture();
  const glowTex = glowTexture();
  const frames = [];

  for (let i = 0; i < REALM_GATES.length; i++) {
    const def = REALM_GATES[i];
    const fg = new THREE.Group();
    const wx = X + def.z * Math.sin(ry);
    const wz = Z + def.z * Math.cos(ry);
    const baseY = islandH(wx, wz) - gy;
    fg.position.set(0, baseY, def.z);
    g.add(fg);

    const col = new THREE.Color(def.color);
    const frameMat = new THREE.MeshStandardMaterial({
      color: col.clone().multiplyScalar(0.55),
      roughness: 0.55,
      metalness: 0.35,
      emissive: col,
      emissiveIntensity: 1.15,
      flatShading: true,
    });
    const trimMat = new THREE.MeshBasicMaterial({
      color: col,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    });
    const veilMat = new THREE.MeshBasicMaterial({
      color: col,
      transparent: true,
      opacity: 0.1,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    });

    // 门框：两根巨柱 + 三重横梁，44m 宽 54m 高
    const W = 40;
    const H = 54;
    for (const side of [-1, 1]) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(3.6, H, 3.6), frameMat);
      pillar.position.set((side * W) / 2, H / 2, 0);
      fg.add(pillar);
      const edge = new THREE.Mesh(new THREE.BoxGeometry(0.42, H - 4, 0.42), trimMat);
      edge.position.set((side * W) / 2 - side * 1.9, H / 2, 1.85);
      fg.add(edge);
      const edge2 = edge.clone();
      edge2.position.z = -1.85;
      fg.add(edge2);
    }
    for (let k = 0; k < 3; k++) {
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(W + 7 - k * 5, 2.6 + k * 0.6, 4.4 - k * 0.6), frameMat);
      lintel.position.set(0, H + 1.2 + k * 3.1, 0);
      fg.add(lintel);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(W + 5 - k * 5, 0.32, 0.32), trimMat);
      trim.position.set(0, H - 1.2 + k * 3.1, 2.3);
      fg.add(trim);
    }
    // 门内光幕
    const veil = new THREE.Mesh(new THREE.PlaneGeometry(W - 5, H - 4), veilMat);
    veil.position.set(0, H / 2, 0);
    fg.add(veil);

    // 雾气：每道门框上下各一组，颜色随色温
    const mists = [];
    const mistN = low ? 3 : 5;
    for (let k = 0; k < mistN; k++) {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: cloudTex,
          color: col,
          transparent: true,
          opacity: 0.16,
          depthWrite: false,
          fog: false,
        })
      );
      const side = k % 2 ? 1 : -1;
      sp.position.set(side * (6 + k * 4), 8 + k * 9, (k % 2 ? 1 : -1) * 3);
      sp.scale.set(34 + k * 5, 12 + k * 2, 1);
      fg.add(sp);
      mists.push({ sp, ph: k * 1.7 + i });
    }

    // 光柱与光晕
    const beamSp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: beamTexture(),
        color: col,
        transparent: true,
        opacity: 0.2,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      })
    );
    beamSp.scale.set(15, 190, 1);
    beamSp.position.set(0, 95, 0);
    fg.add(beamSp);
    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: col,
        transparent: true,
        opacity: 0.2,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      })
    );
    halo.scale.set(70, 70, 1);
    halo.position.set(0, H / 2, 0);
    fg.add(halo);

    // 门槛石台
    const sill = new THREE.Mesh(
      new THREE.BoxGeometry(W + 8, 1.1, 5.2),
      new THREE.MeshStandardMaterial({ color: 0x3b454b, roughness: 0.92, flatShading: true })
    );
    sill.position.set(0, 0.55, 0);
    fg.add(sill);

    frames.push({ def, group: fg, veilMat, halo, beamSp, mists, col });
  }

  return {
    id: 'threegate',
    name: '后山三界门',
    x: X,
    z: Z,
    gy,
    ry,
    group: g,
    frames,
    tintIdx: -1,
    tintTimer: 0,
    atmoColor: new THREE.Color(0xffffff),
    atmoStrength: 0,
    atmoFogNear: 260,
    atmoFogFar: 1250,
    atmoExposure: 0,
  };
}

/* ------------------------------- 总装 ------------------------------- */

export class Anchors {
  constructor(scene, opts = {}) {
    this.low = !!opts.low;
    this.root = new THREE.Group();
    scene.add(this.root);
    this.time = 0;
    this.lastPx = NaN;
    this.lastPz = NaN;
    this.hum = 0;

    this.cloud = buildCloudStair(scene, this.root, this.low);
    this.sword = buildSwordTomb(scene, this.root, this.low);
    this.gates = buildThreeGate(scene, this.root, this.low);

    // 三界门的大气状态直接挂在 gates 上，main 读这里
    this.atmoColor = this.gates.atmoColor;
    this.atmoStrength = 0;
    this.atmoFogNear = 260;
    this.atmoFogFar = 1250;
    this.atmoExposure = 0;
  }

  reset() {
    this.gates.tintIdx = -1;
    this.gates.tintTimer = 0;
    this.gates.atmoStrength = 0;
    this.hum = 0;
    this.lastPx = NaN;
    this.lastPz = NaN;
  }

  /** 每帧更新；返回本帧事件（穿过三界门）。 */
  update(dt, px, pz, py, t) {
    this.time += dt;
    this.root.position.set(-px, 0, -pz);

    const c = this.cloud;
    c.group.visible = Math.hypot(px - c.x, pz - c.z) < 1250;
    if (c.group.visible) {
      c.halo.material.opacity = 0.3 + Math.sin(t * 0.7) * 0.06;
      c.beamSp.material.opacity = 0.17 + Math.sin(t * 0.5) * 0.04;
      for (let i = 0; i < c.clouds.length; i++) {
        const cl = c.clouds[i];
        cl.sp.position.x = cl.baseX + Math.sin(t * 0.16 + cl.ph) * 4.5;
      }
    }

    const s = this.sword;
    const dSword = Math.hypot(px - s.x, pz - s.z);
    s.group.visible = dSword < 950;
    if (s.group.visible) {
      const near = clamp(1 - dSword / 170, 0, 1);
      s.hum = near * near * 0.85;
      s.glowSp.material.opacity = 0.08 + near * (0.26 + Math.sin(t * 2.4) * 0.07);
      s.beamSp.material.opacity = 0.12 + near * 0.14;
      s.runeMat.opacity = 0.5 + Math.sin(t * 1.8) * 0.18 + near * 0.22;
      for (const sh of s.shards) {
        const a = sh.a + t * sh.spd;
        sh.m.position.set(Math.cos(a) * sh.r, sh.y + Math.sin(t * 0.8 + sh.a) * 1.4, -16 + Math.sin(a) * sh.r);
        sh.m.rotation.set(a * 0.7, a * 1.3, Math.sin(t * 0.6 + sh.a) * 0.5);
      }
    } else {
      s.hum = 0;
    }
    this.hum = s.hum;

    // 三界门：穿过判定 + 色温/雾气
    const g = this.gates;
    const dGate = Math.hypot(px - g.x, pz - g.z);
    g.group.visible = dGate < 1000;
    const events = [];
    if (g.group.visible) {
      const dx = px - g.x;
      const dz = pz - g.z;
      const cs = Math.cos(g.ry);
      const sn = Math.sin(g.ry);
      const lx = dx * cs - dz * sn;
      const lz = dx * sn + dz * cs;
      const pdx = this.lastPx - g.x;
      const pdz = this.lastPz - g.z;
      const plx = pdx * cs - pdz * sn;
      const plz = pdx * sn + pdz * cs;
      const relY = py - g.gy;
      let nearIdx = -1;
      let nearK = 0;
      const hasLast = Number.isFinite(this.lastPx) && Number.isFinite(this.lastPz);
      for (let i = 0; i < g.frames.length; i++) {
        const fr = g.frames[i];
        const zf = fr.def.z;
        const inX = Math.abs(lx) < 22;
        const inY = relY > -3 && relY < 60;
        const dzf = lz - zf;
        const dzp = plz - zf;
        const crossed = hasLast ? (dzf <= 0 && dzp > 0) || (dzf >= 0 && dzp < 0) : false;
        if (crossed && inX && inY && Math.hypot(lx - plx, lz - plz) < 40) {
          g.tintIdx = i;
          g.tintTimer = 9;
          events.push({ type: 'gate', index: i, def: fr.def });
        }
        if (inX && inY && Math.abs(dzf) < 24) {
          const k = clamp(1 - Math.abs(dzf) / 24, 0, 1);
          if (k > nearK) {
            nearK = k;
            nearIdx = i;
          }
        }
        // 雾气呼吸
        for (const m of fr.mists) {
          m.sp.material.opacity = 0.12 + Math.sin(t * 0.55 + m.ph) * 0.045;
          m.sp.position.x += Math.sin(t * 0.21 + m.ph) * dt * 0.6;
        }
        fr.veilMat.opacity = 0.08 + Math.sin(t * 1.4 + i * 1.7) * 0.03;
        fr.halo.material.opacity = 0.16 + Math.sin(t * 0.9 + i) * 0.04;
        fr.beamSp.material.opacity = 0.16 + Math.sin(t * 0.6 + i * 1.1) * 0.04;
      }

      let targetStrength = 0;
      let idx = -1;
      if (nearIdx >= 0) {
        idx = nearIdx;
        targetStrength = 0.35 + nearK * 0.55;
      } else if (g.tintTimer > 0) {
        g.tintTimer = Math.max(0, g.tintTimer - dt);
        idx = g.tintIdx;
        targetStrength = clamp(g.tintTimer / 9, 0, 1) * 0.6;
      }
      if (idx >= 0) {
        const def = g.frames[idx].def;
        g.atmoColor.set(def.color);
        g.atmoFogNear = def.fogNear;
        g.atmoFogFar = def.fogFar;
        g.atmoExposure = def.exposure;
      }
      g.atmoStrength = damp(g.atmoStrength, targetStrength, 2.6, dt);
    } else {
      g.atmoStrength = damp(g.atmoStrength, 0, 2.6, dt);
      g.tintTimer = Math.max(0, g.tintTimer - dt);
    }
    this.atmoStrength = g.atmoStrength;
    this.atmoFogNear = g.atmoFogNear;
    this.atmoFogFar = g.atmoFogFar;
    this.atmoExposure = g.atmoExposure;

    this.lastPx = px;
    this.lastPz = pz;
    return events;
  }
}
