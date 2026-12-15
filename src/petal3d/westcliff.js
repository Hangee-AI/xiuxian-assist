/* 风回原 3D · 西海听涛（西侧海崖，-1366, 0）
 * 手册 P1 的第三个重点区：临海断崖、崖顶听涛石台与风铃、断裂石阶、
 * 崖下云海碎浪与风纹。跟着 land.root 平移，只在玩家 460m 内展开。
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { islandHLUT } from './island.js';
import { cloudTexture, flowerTexture, radialTexture } from './tex.js';

const X = -1366;        // 西海海崖平台中心（东缘与草坡齐平，西侧探进云海）
const Z = 0;
const SEA_WORLD = -15;  // 云海海面绝对高度
const NEAR = 460;
const FAR = 520;

/* 海崖的棱柱底缘（局部 x,z）：西侧探进云海，东侧并入山体草坡。 */
const MESA_FOOT = [
  [-30, -96], [-52, -74], [-60, -34], [-58, 12], [-50, 54], [-34, 82],
  [-6, 96], [22, 92], [40, 60], [46, 16], [44, -32], [32, -70], [10, -92], [-14, -98],
];

const fract = (x) => x - Math.floor(x);
const rnd = (i) => fract(Math.sin(i * 127.1 + 311.7) * 43758.5453);
const TAU = Math.PI * 2;

function makeStone(color, emissive = 0x2e332b) {
  return new THREE.MeshLambertMaterial({
    color, emissive, emissiveIntensity: 0.9, flatShading: true,
  });
}

function withoutIndex(geo) {
  if (!geo.index) return geo;
  const out = geo.toNonIndexed();
  geo.dispose();
  return out;
}

/** 把一块几何按变换压进数组，最后一次性合并成一张网格。 */
function pushGeo(arr, geo, pos, rot, scale) {
  geo = withoutIndex(geo);
  const o = new THREE.Object3D();
  o.position.set(pos[0], pos[1], pos[2]);
  o.rotation.set(rot ? rot[0] : 0, rot ? rot[1] : 0, rot ? rot[2] : 0);
  o.scale.set(scale ? scale[0] : 1, scale ? scale[1] : 1, scale ? scale[2] : 1);
  o.updateMatrix();
  geo.applyMatrix4(o.matrix);
  arr.push(geo);
}

const pushBox = (arr, w, h, d, pos, rot) => pushGeo(arr, new THREE.BoxGeometry(w, h, d), pos, rot);
const pushRock = (arr, r, pos, rot, scale) => pushGeo(arr, new THREE.DodecahedronGeometry(r, 0), pos, rot, scale);

export class WestCliffZone {
  constructor(scene, opts = {}) {
    this.x = opts.x ?? X;
    this.z = opts.z ?? Z;
    this.near = opts.near ?? NEAR;
    this.far = opts.far ?? FAR;

    this.root = new THREE.Group();
    scene.add(this.root);
    this.group = new THREE.Group();
    this.root.add(this.group);
    this.gyTerrain = islandHLUT(this.x, this.z);
    this.gy = this.gyTerrain + 0.05;
    this.group.position.set(this.x, this.gy, this.z);

    this.time = 0;
    this.distance = Infinity;
    this.visible = false;
    this.group.visible = false;
    this.lastPx = 0;
    this.lastPz = 0;
    this.build();
  }

  /** 崖顶西缘（海侧）的局部 x，随 z 微微弯。 */
  lipX(lz) {
    return -58 + Math.sin(lz * 0.035) * 2.5;
  }

  build() {
    this.stone = makeStone(0xa8aa9a);
    this.stoneDark = makeStone(0x8d958c);
    this.stoneCold = makeStone(0x7c857f);
    this.bark = makeStone(0x5a5044);
    this.pineMat = makeStone(0x33503a);
    this.pineLit = makeStone(0x426344);
    this.mistTex = radialTexture(128, 'rgba(255,255,255,0.55)', 'rgba(255,255,255,0.2)', 0.45);
    this.iron = new THREE.MeshStandardMaterial({
      color: 0x8a8878, roughness: 0.45, metalness: 0.65,
    });

    this.buildCliffWall();
    this.buildRim();
    this.buildPlatform();
    this.buildGroundCover();
    this.buildStairs();
    this.buildPine();
    this.buildSea();
    this.buildWind();
    this.buildSeaStacks();
  }

  /* ------------------------------ 崖壁本体 ------------------------------ */

  buildCliffWall() {
    const ROWS = [
      { y: 0, col: 0x9b9c88 },
      { y: -3.0, col: 0xa3a591 },
      { y: -8.0, col: 0x8d9388 },
      { y: -14.0, col: 0x79817b },
      { y: -20.0, col: 0x68716d },
      { y: -25.5, col: 0x5a6461 },
    ];
    const N = MESA_FOOT.length;
    const STRIDE = ROWS.length;
    const pos = [];
    const col = [];
    const idx = [];
    const c = new THREE.Color();

    for (let j = 0; j <= N; j++) {
      const jj = j % N; // 首尾同源，闭合处不留缝
      const [fx, fz] = MESA_FOOT[jj];
      const jx0 = (rnd(jj * 7 + 1) - 0.5) * 3.0;
      const jz0 = (rnd(jj * 11 + 2) - 0.5) * 3.0;
      for (let i = 0; i < STRIDE; i++) {
        const r = ROWS[i];
        const jx = i === 0 ? jx0 * 0.35 : jx0 + (rnd(jj * 13 + i) - 0.5) * 2.6;
        const jz = i === 0 ? jz0 * 0.35 : jz0 + (rnd(jj * 17 + i) - 0.5) * 2.6;
        const jy = i === 0 ? 0 : (rnd(jj * 19 + i) - 0.5) * 1.6;
        pos.push(fx + jx, r.y + jy, fz + jz);
        const k = 0.86 + rnd(jj * 23 + i) * 0.24;
        c.setHex(r.col);
        col.push(c.r * k, c.g * k, c.b * k);
      }
    }
    for (let j = 0; j < N; j++) {
      for (let i = 0; i < STRIDE - 1; i++) {
        const a = j * STRIDE + i;
        const b = a + STRIDE;
        idx.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const mat = new THREE.MeshLambertMaterial({
      vertexColors: true, flatShading: true, side: THREE.DoubleSide,
      emissive: 0x3a3f37, emissiveIntensity: 1.0,
    });
    this.wall = new THREE.Mesh(geo, mat);
    this.group.add(this.wall);

    // 崖顶盖面：盖住棱柱顶，避免透空
    const capPos = [];
    const capIdx = [];
    let cx = 0;
    let cz = 0;
    for (const [fx, fz] of MESA_FOOT) { cx += fx; cz += fz; }
    cx /= N;
    cz /= N;
    capPos.push(cx, 0.03, cz);
    for (let j = 0; j < N; j++) {
      const [fx, fz] = MESA_FOOT[j];
      capPos.push(fx * 0.97, 0.03, fz * 0.97);
    }
    for (let j = 0; j < N; j++) capIdx.push(0, 1 + j, 1 + ((j + 1) % N));
    const capGeo = new THREE.BufferGeometry();
    capGeo.setAttribute('position', new THREE.Float32BufferAttribute(capPos, 3));
    capGeo.setIndex(capIdx);
    capGeo.computeVertexNormals();
    const capMat = new THREE.MeshLambertMaterial({
      color: 0x6b8a52, flatShading: true, side: THREE.DoubleSide,
      emissive: 0x26301c, emissiveIntensity: 0.8,
    });
    this.group.add(new THREE.Mesh(capGeo, capMat));
  }

  /** 崖顶外缘的碎岩，压住岩壁与草坡的接缝。 */
  buildRim() {
    const arr = [];
    const N = MESA_FOOT.length;
    for (let i = 0; i < N; i++) {
      const [ax, az] = MESA_FOOT[i];
      const [bx, bz] = MESA_FOOT[(i + 1) % N];
      if (ax > 24 && bx > 24) continue; // 东侧并入山体，不铺
      const seg = 2;
      for (let k = 0; k < seg; k++) {
        const t = k / seg;
        const lx = ax + (bx - ax) * t + (rnd(i * 31 + k) - 0.5) * 1.2;
        const lz = az + (bz - az) * t + (rnd(i * 37 + k) - 0.5) * 1.2;
        if (lx > 26) continue;
        const r = 0.7 + rnd(i * 41 + k) * 0.9;
        pushRock(arr, r, [lx, 0.0, lz],
          [rnd(i * 43 + k) * 2, rnd(i * 47 + k) * TAU, rnd(i * 53 + k) * 2],
          [1.3, 0.55, 1.1]);
        if ((i + k) % 3 === 0) {
          pushRock(arr, r * 0.55, [lx + 0.6, -0.5, lz - 0.8],
            [rnd(i * 59 + k), rnd(i * 61 + k) * TAU, rnd(i * 67 + k)], [1, 0.7, 1]);
        }
      }
    }
    const mesh = new THREE.Mesh(mergeGeometries(arr, false), this.stoneDark);
    this.group.add(mesh);
    this.rimCount = arr.length;
  }

  /* ------------------------------ 听涛石台 ------------------------------ */

  buildPlatform() {
    const arr = [];
    // 石台整体西移 34m，靠近崖沿，让听涛石真正悬在海上
    this.platGroup = new THREE.Group();
    this.platGroup.position.x = -34;
    this.group.add(this.platGroup);
    // 三层石台，最上一层探出崖沿
    pushBox(arr, 13, 0.7, 11, [4.5, 0.7, 0]);
    pushBox(arr, 9.5, 0.45, 8, [0.6, 1.25, 0]);
    pushBox(arr, 5, 0.4, 4, [-3.6, 1.4, 3.4], [0, 0.12, -0.06]);
    // 台基外圈的座石，压住石板与草面的接缝
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU + rnd(i + 260) * 0.2;
      const rx = 7.6 + rnd(i + 261) * 2.0;
      const rz = 6.4 + rnd(i + 262) * 1.6;
      const lx = 4.5 + Math.cos(a) * rx;
      const lz = Math.sin(a) * rz;
      pushRock(arr, 0.55 + rnd(i + 263) * 0.5,
        [lx, -0.1 + rnd(i + 264) * 0.12, lz],
        [rnd(i + 265) * 0.5, rnd(i + 266) * TAU, rnd(i + 267) * 0.5],
        [1.3, 0.5, 1.1]);
    }
    // 残栏：东侧两根立着，西侧两根断掉
    pushBox(arr, 0.5, 1.8, 0.5, [9.2, 1.95, 4.4]);
    pushBox(arr, 0.5, 1.8, 0.5, [9.2, 1.95, -4.4]);
    pushBox(arr, 0.5, 0.7, 0.5, [1.0, 1.65, 4.4], [0, 0, 0.12]);
    pushBox(arr, 0.5, 0.55, 0.5, [1.0, 1.55, -4.4], [0, 0, -0.2]);
    // 风铃架：两根石柱 + 石梁
    pushBox(arr, 0.28, 2.6, 0.28, [-2.2, 2.8, -4.2]);
    pushBox(arr, 0.28, 2.6, 0.28, [0.2, 2.8, -4.2]);
    pushBox(arr, 3.2, 0.22, 0.3, [-1.0, 4.05, -4.2]);
    // 从听涛石到石台的几块踏石（落在岩台顶上）
    for (let i = 0; i < 3; i++) {
      const lx = 25 - i * 4;
      const lz = i % 2 ? 1.4 : -1.2;
      pushBox(arr, 1.7, 0.26, 1.15, [lx, 0.16, lz], [0, rnd(i + 300) * 1.2, 0]);
    }
    const mesh = new THREE.Mesh(mergeGeometries(arr, false), this.stone);
    this.platGroup.add(mesh);

    // 听涛石：一块被坐磨圆的矮石
    const stone = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.7, 0.42, 9), this.stoneDark);
    stone.position.set(4.0, 1.55, 2.0);
    stone.castShadow = true;
    this.platGroup.add(stone);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.06, 4, 18), this.stoneCold);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(4.0, 1.77, 2.0);
    this.platGroup.add(ring);

    // 风铃：三根铁管，挂在同一根石梁下
    this.bells = [];
    const hookY = 3.92;
    for (let i = 0; i < 3; i++) {
      const g = new THREE.Group();
      g.position.set(-1.55 + i * 0.55, hookY, -4.2);
      const len = 0.8 + (i % 2) * 0.25;
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, len, 6), this.iron);
      tube.position.y = -len / 2 - 0.12;
      g.add(tube);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 0.16), this.iron);
      cap.position.y = -0.12;
      g.add(cap);
      this.platGroup.add(g);
      this.bells.push({ g, phase: i * 1.7 });
    }
  }

  /* ------------------------------ 崖顶地被 ------------------------------ */

  /** 石台与崖沿之间的草簇和小花，让平整的岩台顶不像水泥地。 */
  buildGroundCover() {
    const N = 640;
    const geo = new THREE.ConeGeometry(0.07, 0.95, 3);
    geo.translate(0, 0.45, 0);
    const mat = new THREE.MeshStandardMaterial({
      color: 0xffffff, roughness: 0.95, metalness: 0, flatShading: true,
      emissive: 0x0e150c, emissiveIntensity: 0.3,
    });
    const tufts = new THREE.InstancedMesh(geo, mat, N);
    tufts.frustumCulled = false;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    let n = 0;
    for (let i = 0; i < N; i++) {
      const a = rnd(i + 3000) * TAU;
      const r = 7 + Math.sqrt(rnd(i + 3100)) * 46;
      const lx = -22 + Math.cos(a) * r;
      const lz = Math.sin(a) * r * 1.25;
      // 让开石台本体与踏石路径
      if (lx > -44 && lx < -16 && Math.abs(lz) < 8) continue;
      if (lx > -2 && lx < 20 && Math.abs(lz) < 2.6) continue;
      if (lx > 20) continue;
      const s = 0.4 + rnd(i + 3200) * 0.6;
      dummy.position.set(lx, 0.04, lz);
      dummy.rotation.set((rnd(i + 3300) - 0.5) * 0.22, rnd(i + 3400) * TAU, (rnd(i + 3500) - 0.5) * 0.26);
      dummy.scale.set(0.8 + rnd(i + 3600) * 0.5, s, 0.8 + rnd(i + 3700) * 0.5);
      dummy.updateMatrix();
      tufts.setMatrixAt(n, dummy.matrix);
      color.setHSL(0.25 + rnd(i + 3800) * 0.06, 0.36, 0.24 + rnd(i + 3900) * 0.12);
      tufts.setColorAt(n, color);
      n++;
    }
    tufts.count = n;
    tufts.instanceMatrix.needsUpdate = true;
    if (tufts.instanceColor) tufts.instanceColor.needsUpdate = true;
    this.tuftCount = n;
    this.group.add(tufts);

    // 岩台顶零星的小花
    const fN = 220;
    const fpos = [];
    const fcol = [];
    const pal = [
      [0.98, 0.74, 0.82], [1.0, 0.9, 0.72], [0.88, 0.84, 0.98], [0.99, 0.96, 0.9],
    ];
    for (let i = 0; i < fN; i++) {
      const a = rnd(i + 4000) * TAU;
      const r = 8 + Math.sqrt(rnd(i + 4100)) * 42;
      const lx = -22 + Math.cos(a) * r;
      const lz = Math.sin(a) * r * 1.2;
      if (lx > -44 && lx < -16 && Math.abs(lz) < 8) continue;
      if (lx > 20) continue;
      const p = pal[i % pal.length];
      fpos.push(lx, 0.2 + rnd(i + 4200) * 0.3, lz);
      fcol.push(p[0], p[1], p[2]);
    }
    const fgeo = new THREE.BufferGeometry();
    fgeo.setAttribute('position', new THREE.Float32BufferAttribute(fpos, 3));
    fgeo.setAttribute('color', new THREE.Float32BufferAttribute(fcol, 3));
    this.capFlowers = new THREE.Points(fgeo, new THREE.PointsMaterial({
      map: flowerTexture(),
      size: 0.62, vertexColors: true, transparent: true,
      depthWrite: false, alphaTest: 0.02, sizeAttenuation: true,
    }));
    this.capFlowers.frustumCulled = false;
    this.group.add(this.capFlowers);
  }

  /* ------------------------------ 断裂石阶 ------------------------------ */

  buildStairs() {
    const arr = [];
    const N = 20;
    for (let i = 0; i < N; i++) {
      if (i === 5 || i === 6 || i === 13) continue; // 断掉的三级
      const lz = 22 - i * 1.15;
      const ly = -0.15 - i * 1.12;
      const lx = this.lipX(lz) - 0.9;
      const rot = i === 9 ? [0, 0, -0.1] : [0, (rnd(i + 400) - 0.5) * 0.06, 0];
      pushBox(arr, 1.7, 0.42, 3.0, [lx, ly, lz], rot);
    }
    // 断口下的一块斜掉的落脚石
    pushBox(arr, 2.6, 0.55, 4.0, [-61, -22.0, 0.4], [0, 0.15, 0.22]);
    const mesh = new THREE.Mesh(mergeGeometries(arr, false), this.stoneDark);
    this.group.add(mesh);

    // 崖壁上几处塌落的碎块
    const debris = [];
    for (let i = 0; i < 7; i++) {
      const lx = -62 - rnd(i + 500) * 12;
      const lz = (rnd(i + 510) - 0.5) * 40;
      pushRock(debris, 0.5 + rnd(i + 520) * 1.0,
        [lx, -5 - rnd(i + 530) * 14, lz],
        [rnd(i + 540) * TAU, rnd(i + 550) * TAU, rnd(i + 560) * TAU]);
    }
    this.group.add(new THREE.Mesh(mergeGeometries(debris, false), this.stoneCold));

    // 崖面上探出来的大块岩石，打断平滑的坡面
    const face = [];
    for (let i = 0; i < 9; i++) {
      const lz = -80 + i * 20 + (rnd(i + 601) - 0.5) * 12;
      if (Math.abs(lz) < 16) continue;
      const lx = this.lipX(lz) - (2 + rnd(i + 602) * 10);
      const ly = -3 - rnd(i + 603) * 13;
      pushRock(face, 1.2 + rnd(i + 604) * 2.2,
        [lx, ly, lz],
        [rnd(i + 605) * TAU, rnd(i + 606) * TAU, rnd(i + 607) * TAU],
        [1.4, 0.9 + rnd(i + 608) * 0.5, 1.1]);
    }
    // 崖脚浸在水里的几块
    for (let i = 0; i < 4; i++) {
      pushRock(face, 2.2 + rnd(i + 620) * 2.4,
        [-70 - rnd(i + 621) * 16, -23 - rnd(i + 622) * 2.0, (rnd(i + 623) - 0.5) * 120],
        [rnd(i + 624) * TAU, rnd(i + 625) * TAU, rnd(i + 626) * TAU],
        [1.3, 0.7, 1.1]);
    }
    this.group.add(new THREE.Mesh(mergeGeometries(face, false), this.stoneCold));
  }

  /* ------------------------------ 崖顶孤松 ------------------------------ */

  buildPine() {
    const baseX = -22;
    const baseZ = -24;
    const baseY = 0.05;
    const trunk = [];
    const crown = [];
    const pts = [
      [0, 0, 0, 0.22],
      [-0.22, 1.9, 0.08, 0.18],
      [-0.6, 3.5, 0.16, 0.14],
      [-1.35, 4.8, 0.24, 0.1],
    ];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = new THREE.Vector3(pts[i][0], pts[i][1], pts[i][2]);
      const b = new THREE.Vector3(pts[i + 1][0], pts[i + 1][1], pts[i + 1][2]);
      const d = b.clone().sub(a);
      const geo = new THREE.CylinderGeometry(
        Math.max(0.05, pts[i + 1][3]), pts[i][3], d.length(), 6);
      const o = new THREE.Object3D();
      o.position.copy(a).add(b).multiplyScalar(0.5);
      o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
      o.updateMatrix();
      geo.applyMatrix4(o.matrix);
      trunk.push(geo);
    }
    const layers = [
      [-1.3, 3.1, 0.2, 2.4, 1.2, this.pineMat],
      [-1.5, 3.8, 0.24, 2.0, 1.0, this.pineLit],
      [-1.7, 4.4, 0.26, 1.55, 0.9, this.pineMat],
      [-1.9, 4.95, 0.3, 1.0, 0.75, this.pineLit],
    ];
    for (const [cx, cy, cz, r, h, mat] of layers) {
      const geo = new THREE.ConeGeometry(r, h, 7);
      geo.scale(1, 0.42, 1);
      pushGeo(crown, geo, [cx, cy, cz], [0, rnd(cx * 10) * TAU, 0]);
      // 记录材质分组太麻烦，这里统一用两批合并
      crown[crown.length - 1].userData.mat = mat === this.pineLit ? 1 : 0;
    }
    const tMesh = new THREE.Mesh(mergeGeometries(trunk, false), this.bark);
    const lit = crown.filter((g) => g.userData.mat === 1);
    const dark = crown.filter((g) => g.userData.mat === 0);
    for (const g of crown) delete g.userData.mat;

    const pg = new THREE.Group();
    pg.position.set(baseX, baseY, baseZ);
    pg.rotation.y = 0.4;
    pg.add(tMesh);
    if (dark.length) pg.add(new THREE.Mesh(mergeGeometries(dark, false), this.pineMat));
    if (lit.length) pg.add(new THREE.Mesh(mergeGeometries(lit, false), this.pineLit));
    this.group.add(pg);
    this.pine = pg;
    this.pineBaseY = baseY;
  }

  /* ------------------------------ 西海云涛 ------------------------------ */

  buildSea() {
    const seaY = SEA_WORLD - this.gy;
    const mkSea = (w, d, x, y, repX, repY, color, opacity, order) => {
      const tex = cloudTexture();
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(repX, repY);
      const mat = new THREE.MeshBasicMaterial({
        map: tex, color, transparent: true, opacity,
        depthWrite: false, fog: true,
      });
      const geo = new THREE.PlaneGeometry(w, d);
      geo.rotateX(-Math.PI / 2);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, y, 0);
      mesh.renderOrder = order;
      this.group.add(mesh);
      return { mesh, tex, speedX: 0.006 + order * 0.002, speedY: 0.003 };
    };
    this.seas = [
      mkSea(1100, 1500, -560, seaY + 0.2, 9, 12, 0xa9c9dc, 0.72, 0),
      mkSea(1300, 1700, -620, seaY + 1.4, 4, 6, 0xdceef7, 0.26, 1),
      mkSea(1800, 2200, -900, seaY - 1.2, 2, 3, 0x8fb6cd, 0.4, 2),
    ];

    // 碎浪：一圈圈散开的白沫
    this.foams = [];
    const ringGeo = new THREE.RingGeometry(0.8, 1.05, 20);
    ringGeo.rotateX(-Math.PI / 2);
    for (let i = 0; i < 16; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xf2fbff, transparent: true, opacity: 0,
        depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
        side: THREE.DoubleSide,
      });
      const m = new THREE.Mesh(ringGeo, mat);
      const lx = i < 6 ? -72 - rnd(i + 600) * 34 : -95 - rnd(i + 600) * 140;
      const lz = (rnd(i + 610) - 0.5) * 260;
      m.position.set(lx, seaY + 1.55, lz);
      m.renderOrder = 3;
      this.group.add(m);
      this.foams.push({
        m, phase: rnd(i + 620), speed: 0.1 + rnd(i + 630) * 0.12,
      });
    }

    // 贴着海面的泡沫条
    this.foamSprites = [];
    for (let i = 0; i < 6; i++) {
      const mat = new THREE.SpriteMaterial({
        map: this.mistTex, color: 0xf4fcff, transparent: true,
        opacity: 0.16 + rnd(i + 700) * 0.1, depthWrite: false, fog: true,
      });
      const sp = new THREE.Sprite(mat);
      const lx = -80 - rnd(i + 710) * 130;
      const lz = (rnd(i + 720) - 0.5) * 220;
      sp.position.set(lx, seaY + 1.6, lz);
      sp.scale.set(12 + rnd(i + 730) * 10, 3 + rnd(i + 740) * 2, 1);
      sp.renderOrder = 3;
      this.group.add(sp);
      this.foamSprites.push({ sp, baseX: lx, baseZ: lz, phase: rnd(i + 750) });
    }

    // 崖脚的水雾：从浪里升起来又散掉
    this.sprays = [];
    for (let i = 0; i < 6; i++) {
      const mat = new THREE.SpriteMaterial({
        map: this.mistTex, color: 0xffffff, transparent: true,
        opacity: 0, depthWrite: false, fog: true,
      });
      const sp = new THREE.Sprite(mat);
      const lx = -66 - rnd(i + 800) * 22;
      const lz = (rnd(i + 810) - 0.5) * 34;
      sp.position.set(lx, seaY + 1.5, lz);
      sp.scale.set(6 + rnd(i + 820) * 4, 14 + rnd(i + 830) * 8, 1);
      this.group.add(sp);
      this.sprays.push({
        sp, baseX: lx, baseZ: lz, baseY: seaY + 1.5,
        phase: rnd(i + 840), speed: 0.06 + rnd(i + 850) * 0.05,
        height: 8 + rnd(i + 860) * 6,
      });
    }

    // 远处的云岸
    this.banks = [];
    for (let i = 0; i < 4; i++) {
      const mat = new THREE.SpriteMaterial({
        map: this.mistTex, color: 0xe4f2f7, transparent: true,
        opacity: 0.2 + rnd(i + 900) * 0.1, depthWrite: false, fog: true,
      });
      const sp = new THREE.Sprite(mat);
      sp.position.set(-700 - rnd(i + 910) * 200, seaY + 3 + rnd(i + 920) * 14, (rnd(i + 930) - 0.5) * 900);
      sp.scale.set(240 + rnd(i + 940) * 140, 70 + rnd(i + 950) * 30, 1);
      this.group.add(sp);
      this.banks.push({ sp, phase: rnd(i + 960), speed: 0.3 + rnd(i + 970) * 0.3 });
    }
  }

  /* ------------------------------ 风纹 ------------------------------ */

  buildWind() {
    this.windN = 18;
    this.windSeg = 5;
    const n = this.windN * this.windSeg * 2 * 3;
    const pos = new Float32Array(n);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.windGeo = geo;
    this.wind = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({
      color: 0xdfefff, transparent: true, opacity: 0.42,
      blending: THREE.AdditiveBlending, depthWrite: false, fog: false,
    }));
    this.wind.frustumCulled = false;
    this.group.add(this.wind);

    this.streaks = [];
    for (let i = 0; i < this.windN; i++) {
      this.streaks.push({
        z: (rnd(i + 1000) - 0.5) * 180,
        y: -6 + rnd(i + 1010) * 24,
        speed: 8 + rnd(i + 1020) * 12,
        len: 7 + rnd(i + 1030) * 10,
        phase: rnd(i + 1040) * 220,
      });
    }
  }

  /* ------------------------------ 海上石柱 ------------------------------ */

  buildSeaStacks() {
    const rocks = [];
    const pines = [];
    const defs = [
      { x: -238, z: -96, s: 1.0, pine: true },
      { x: -424, z: 124, s: 1.15, pine: true },
      { x: -760, z: -170, s: 0.8, pine: false },
    ];
    const baseY = SEA_WORLD - this.gy;
    for (let i = 0; i < defs.length; i++) {
      const d = defs[i];
      const s = d.s;
      pushRock(rocks, 10 * s, [d.x, baseY + 3 * s, d.z], [0.2, rnd(i + 1100) * TAU, 0.1], [1.35, 0.6, 1.15]);
      pushRock(rocks, 7 * s, [d.x + 0.4, baseY + 9 * s, d.z - 0.5], [0.5, rnd(i + 1110) * TAU, 0.2], [1.2, 1.05, 1.0]);
      pushRock(rocks, 4.5 * s, [d.x - 0.3, baseY + 15 * s, d.z + 0.4], [0.3, rnd(i + 1120) * TAU, 0.15], [1.1, 1.1, 1.0]);
      if (d.pine) {
        const px = d.x - 0.4;
        const py = baseY + 18.5 * s;
        const trunkPts = [
          [0, 0, 0, 0.22 * s],
          [-0.3, 1.8 * s, 0.05, 0.16 * s],
          [-0.7, 3.4 * s, 0.1, 0.1 * s],
        ];
        for (let k = 0; k < trunkPts.length - 1; k++) {
          const a = new THREE.Vector3(trunkPts[k][0], trunkPts[k][1], trunkPts[k][2]);
          const b = new THREE.Vector3(trunkPts[k + 1][0], trunkPts[k + 1][1], trunkPts[k + 1][2]);
          const dir = b.clone().sub(a);
          const geo = new THREE.CylinderGeometry(
            Math.max(0.04, trunkPts[k + 1][3]), trunkPts[k][3], dir.length(), 5);
          const o = new THREE.Object3D();
          o.position.copy(a).add(b).multiplyScalar(0.5);
          o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
          o.updateMatrix();
          geo.applyMatrix4(o.matrix);
          geo.translate(px, py, d.z);
          pines.push(withoutIndex(geo));
        }
        for (let k = 0; k < 3; k++) {
          const geo = new THREE.ConeGeometry((2.4 - k * 0.55) * s, (1.1 - k * 0.15) * s, 6);
          geo.scale(1, 0.4, 1);
          pushGeo(pines, geo,
            [px - 0.6 - k * 0.15, py + (2.6 + k * 0.9) * s, d.z],
            [0, rnd(i * 5 + k) * TAU, 0]);
        }
      }
    }
    this.group.add(new THREE.Mesh(mergeGeometries(rocks, false), this.stoneCold));
    this.group.add(new THREE.Mesh(mergeGeometries(pines, false), this.pineMat));
  }

  /* ------------------------------ 每帧 ------------------------------ */

  setRange(near, far) {
    this.near = near;
    this.far = Math.max(near + 1, far);
  }

  update(dt, time, px, pz) {
    this.root.position.set(-px, 0, -pz);
    this.lastPx = px;
    this.lastPz = pz;
    const d = Math.hypot(this.x - px, this.z - pz);
    this.distance = d;
    if (d < this.near) this.visible = true;
    else if (d > this.far) this.visible = false;
    if (this.group.visible !== this.visible) this.group.visible = this.visible;
    if (!this.visible) return;

    this.time += dt;
    const t = this.time;

    // 孤松与风铃
    if (this.pine) this.pine.rotation.z = Math.sin(t * 0.6) * 0.012;
    for (const b of this.bells) {
      b.g.rotation.x = Math.sin(t * 1.5 + b.phase) * 0.18;
      b.g.rotation.z = Math.cos(t * 1.1 + b.phase) * 0.12;
    }

    // 云海缓慢流动
    for (let i = 0; i < this.seas.length; i++) {
      const s = this.seas[i];
      s.tex.offset.x = (t * s.speedX) % 1;
      s.tex.offset.y = (t * s.speedY) % 1;
    }

    // 碎浪圈：散开、变淡、重来
    for (const f of this.foams) {
      const p = (t * f.speed + f.phase) % 1;
      const sc = 0.8 + p * 11;
      f.m.scale.set(sc, 1, sc);
      f.m.material.opacity = 0.4 * Math.pow(1 - p, 1.5);
    }

    // 泡沫条与崖脚水雾
    for (const f of this.foamSprites) {
      f.sp.position.x = f.baseX + Math.sin(t * 0.12 + f.phase) * 6;
      f.sp.position.z = f.baseZ + Math.cos(t * 0.1 + f.phase) * 4;
    }
    for (const s of this.sprays) {
      const p = (t * s.speed + s.phase) % 1;
      s.sp.position.set(
        s.baseX + Math.sin(t * 0.2 + s.phase) * 1.5,
        s.baseY + p * s.height,
        s.baseZ + Math.cos(t * 0.18 + s.phase) * 1.5
      );
      const k = Math.sin(p * Math.PI);
      s.sp.material.opacity = 0.14 * k;
      s.sp.scale.set((7 + k * 7), (14 + p * 10), 1);
    }

    // 远处云岸漂移
    for (const b of this.banks) {
      b.sp.position.x += dt * b.speed;
      if (b.sp.position.x > -780) b.sp.position.x = -1120;
      b.sp.material.opacity = 0.16 + Math.sin(t * 0.15 + b.phase) * 0.05;
    }

    // 风纹：从崖顶一路扫向西边
    const pos = this.windGeo.attributes.position;
    let k = 0;
    for (const s of this.streaks) {
      const head = -62 - ((t * s.speed + s.phase) % 190);
      let prevX = 0;
      let prevY = 0;
      let prevZ = 0;
      for (let j = 0; j <= this.windSeg; j++) {
        const f = j / this.windSeg;
        const x = head - f * s.len;
        const y = s.y + Math.sin(t * 0.7 + s.phase + f * 3.2) * 0.8 + f * 0.6;
        const z = s.z + Math.sin(t * 0.5 + s.phase + f * 2.6) * 1.4;
        if (j > 0) {
          pos.setXYZ(k++, prevX, prevY, prevZ);
          pos.setXYZ(k++, x, y, z);
        }
        prevX = x;
        prevY = y;
        prevZ = z;
      }
    }
    pos.needsUpdate = true;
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
      rimRocks: this.rimCount,
      capTufts: this.tuftCount,
      seaLayers: this.seas.length,
      foamRings: this.foams.length,
      sprays: this.sprays.length,
      windStreaks: this.windN,
      seaStacks: 3,
    };
  }
}
