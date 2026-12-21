/* 灵墟山 · 远山巨构剪影（共享一套）
 * 大世界里的后山远景与 backhill.html 远山使用同一份尺寸 / 雾色 / 剪影参数：
 *   - 雾色：0x0a1c20（阴冷幽森，FogExp2 0.0064；B4 二版回填，B5 侧同步读取）
 *   - 远景针叶林：环半径 72–190m、树高 12–26m、禁入 |x|<7 且 z<-20 的塔后缺口
 *   - 中崖：graniteCliff 17/15m、rockFace 9.5/8m，位置 (-28,-86)/(26,-92)/(-4,-74)/(10,-80)
 *   - 崖脚云海：五条横雾片 y≈4.6
 *   - 细瀑：17,6.8,-83
 * B4 直接 import { BACKHILL_ENV } 读同一套参数；B4 改过的值已在此回填。
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { cloudTexture, mistTexture, glowTexture } from './fx.js';

export const BACKHILL_ENV = {
  fogColor: 0x0a1c20,
  fogDensity: 0.0064,
  treeline: {
    count: 300,
    rMin: 72,
    rMax: 190,
    hMin: 12,
    hMax: 26,
    center: { x: 0, z: -4 },
    gap: { halfW: 7, zMax: -20 },
    trunk: 0x3a2f23,
    leafHue: [0.27, 0.32],
    leafSat: [0.1, 0.2],
    leafLight: [0.1, 0.16],
  },
  cliffs: [
    { x: -28, z: -86, h: 17, yaw: 28, kind: 'cliff' },
    { x: 26, z: -92, h: 15, yaw: -34, kind: 'cliff' },
    { x: -4, z: -74, h: 9.5, yaw: 12, kind: 'face' },
    { x: 10, z: -80, h: 8, yaw: -20, kind: 'face' },
  ],
  cloudSeaStrips: [
    [-34, -74, 64, 14],
    [22, -80, 72, 16],
    [-6, -68, 58, 12],
    [48, -86, 56, 14],
    [-54, -82, 52, 12],
  ],
  cloudStripY: 4.6,
  fall: { x: 17, y: 6.8, z: -83, w: 1.25, h: 13 },
  fallMist: { x: 17, y: 2.2, z: -82.4, w: 11, h: 6 },
  towerLocal: { x: 0, z: -36, height: 24 },
  threeGateLocal: { x: 0, z: 32, height: 14 },
  /* B4 远山巨构剪影：B5 大世界远景与 backhill 场景共用同一组坐标/体量。 */
  farMega: {
    color: 0x0a1b21,
    backColor: 0x102a31,
    opacity: 0.9,
    gate: { x: -132, z: -334, scale: 1.35, baseHeight: 14 },
    tower: { x: 104, z: -336, scale: 5.4, baseHeight: 24 },
    deepPool: { x: -36, z: -18 },
    ember: { x: 18.5, z: -6.5 },
    ridges: [
      [-280, 165, 230, -430],
      [-150, 120, 190, -470],
      [10, 150, 210, -450],
      [150, 135, 200, -470],
      [290, 180, 240, -440],
    ],
  },
};

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function fallTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 256;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 64, 256);
  const grd = g.createLinearGradient(0, 0, 0, 256);
  grd.addColorStop(0, 'rgba(255,255,255,0)');
  grd.addColorStop(0.12, 'rgba(246,252,250,0.78)');
  grd.addColorStop(0.6, 'rgba(226,240,238,0.52)');
  grd.addColorStop(1, 'rgba(214,232,230,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 64, 256);
  for (let i = 0; i < 24; i++) {
    g.fillStyle = `rgba(255,255,255,${0.05 + Math.random() * 0.13})`;
    g.fillRect(Math.random() * 64, 256 * 0.08, 0.6 + Math.random() * 1.4, 256 * 0.86);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** 后山远景：针叶林线 + 中崖 + 云海横雾 + 细瀑。坐标相对后山锚点 (0, groundY, -300)。 */
export function buildBackhillBackdrop(parent, baseY = 12, opts = {}) {
  const low = !!opts.low;
  const S = BACKHILL_ENV;
  const g = new THREE.Group();
  g.position.set(0, baseY, -300);
  parent.add(g);

  /* ---------- 1) 远景针叶林（实例化：树干 + 4 层树冠） ---------- */
  const N = low ? 160 : S.treeline.count;
  const trunkGeo = new THREE.CylinderGeometry(0.5, 0.72, 1, 6);
  const coneGeo = new THREE.ConeGeometry(1, 1, 7, 1);
  const trunkMat = new THREE.MeshStandardMaterial({ color: S.treeline.trunk, roughness: 1 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, flatShading: true });
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, N);
  const layers = [0, 1, 2, 3].map(() => new THREE.InstancedMesh(coneGeo, leafMat, N));
  const dummy = new THREE.Object3D();
  const col = new THREE.Color();
  const rnd = seeded(0x22b5);
  let n = 0;
  for (let i = 0; i < N * 4 && n < N; i++) {
    const a = rnd() * Math.PI * 2;
    const r = S.treeline.rMin + Math.pow(rnd(), 0.72) * (S.treeline.rMax - S.treeline.rMin);
    const x = S.treeline.center.x + Math.cos(a) * r;
    const z = S.treeline.center.z + Math.sin(a) * r;
    if (Math.abs(x) < S.treeline.gap.halfW && z < S.treeline.gap.zMax) continue;
    const h = S.treeline.hMin + rnd() * (S.treeline.hMax - S.treeline.hMin);
    const rad = h * (0.13 + rnd() * 0.05);
    dummy.rotation.set(0, 0, 0);
    dummy.position.set(x, h * 0.22, z);
    dummy.scale.set(rad * 0.16, h * 0.44, rad * 0.16);
    dummy.updateMatrix();
    trunks.setMatrixAt(n, dummy.matrix);
    [[0.08, 0.46, 1], [0.3, 0.44, 0.78], [0.49, 0.42, 0.56], [0.64, 0.36, 0.36]].forEach((sp, li) => {
      dummy.position.set(x, h * sp[0] + (h * sp[1]) / 2, z);
      dummy.scale.set(rad * sp[2], h * sp[1], rad * sp[2]);
      dummy.updateMatrix();
      layers[li].setMatrixAt(n, dummy.matrix);
    });
    col.setHSL(
      S.treeline.leafHue[0] + rnd() * (S.treeline.leafHue[1] - S.treeline.leafHue[0]),
      S.treeline.leafSat[0] + rnd() * (S.treeline.leafSat[1] - S.treeline.leafSat[0]),
      S.treeline.leafLight[0] + rnd() * (S.treeline.leafLight[1] - S.treeline.leafLight[0])
    );
    layers.forEach((l) => l.setColorAt(n, col));
    n++;
  }
  [trunks, ...layers].forEach((m) => {
    m.count = n;
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.frustumCulled = false;
    g.add(m);
  });

  /* ---------- 2) 中崖（程序化岩体，尺寸对齐 backhill graniteCliff / rockFace） ---------- */
  const cliffMat = new THREE.MeshStandardMaterial({ color: 0x5c625f, roughness: 1, flatShading: true });
  const faceMat = new THREE.MeshStandardMaterial({ color: 0x666b63, roughness: 1, flatShading: true });
  {
    const cliffGeos = [];
    const faceGeos = [];
    const baseQ = new THREE.Quaternion();
    const baseM = new THREE.Matrix4();
    const one = new THREE.Vector3(1, 1, 1);
    const localM = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    for (const c of S.cliffs) {
      const blocks = c.kind === 'cliff' ? 5 : 3;
      baseQ.setFromEuler(new THREE.Euler(0, (c.yaw * Math.PI) / 180, 0));
      baseM.compose(new THREE.Vector3(c.x, 0, c.z), baseQ, one);
      for (let i = 0; i < blocks; i++) {
        const w = c.h * (0.55 + (i % 3) * 0.12);
        const hh = c.h * (0.65 + ((i * 7) % 5) * 0.08);
        const geo = new THREE.BoxGeometry(w, hh, w * 0.7);
        q.setFromEuler(new THREE.Euler(i % 2 ? 0.08 : -0.06, i * 0.6, (i % 3 - 1) * 0.08));
        localM.compose(new THREE.Vector3((i - (blocks - 1) / 2) * c.h * 0.38, hh * 0.5, (i % 2 ? 1 : -1) * c.h * 0.12), q, one);
        geo.applyMatrix4(baseM.clone().multiply(localM));
        (c.kind === 'cliff' ? cliffGeos : faceGeos).push(geo);
      }
    }
    if (cliffGeos.length) g.add(new THREE.Mesh(mergeGeometries(cliffGeos), cliffMat));
    if (faceGeos.length) g.add(new THREE.Mesh(mergeGeometries(faceGeos), faceMat));
  }

  /* ---------- 3) 崖脚云海横雾 ---------- */
  const mist = mistTexture();
  const seaMat = new THREE.MeshBasicMaterial({
    map: mist,
    transparent: true,
    depthWrite: false,
    opacity: 0.14,
    color: 0xf4e6cf,
    fog: false,
  });
  for (const [x, z, w, h] of S.cloudSeaStrips) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), seaMat);
    m.position.set(x, S.cloudStripY, z);
    g.add(m);
  }

  /* ---------- 4) 细瀑 ---------- */
  const fall = new THREE.Mesh(
    new THREE.PlaneGeometry(S.fall.w, S.fall.h),
    new THREE.MeshBasicMaterial({
      map: fallTexture(),
      transparent: true,
      depthWrite: false,
      opacity: 0.46,
      color: 0xe6f0ec,
      fog: false,
    })
  );
  fall.position.set(S.fall.x, S.fall.y, S.fall.z);
  g.add(fall);
  const fallMist = new THREE.Mesh(
    new THREE.PlaneGeometry(S.fallMist.w, S.fallMist.h),
    new THREE.MeshBasicMaterial({
      map: mist,
      transparent: true,
      depthWrite: false,
      opacity: 0.3,
      color: 0xe9f2ee,
      fog: false,
    })
  );
  fallMist.position.set(S.fallMist.x, S.fallMist.y, S.fallMist.z);
  g.add(fallMist);

  /* ---------- 5) 少量云团精灵，补剪影层次 ---------- */
  const cloudTex = cloudTexture();
  const cloudMat = new THREE.SpriteMaterial({
    map: cloudTex,
    color: 0xd8e0da,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
    fog: false,
  });
  const sprites = [];
  const sprN = low ? 3 : 6;
  for (let i = 0; i < sprN; i++) {
    const sp = new THREE.Sprite(cloudMat);
    const a = (i / sprN) * Math.PI * 2;
    const r = 120 + (i % 4) * 28;
    sp.position.set(Math.cos(a) * r, 18 + (i % 5) * 7, -20 + Math.sin(a) * r * 0.8);
    const sc = 80 + (i % 4) * 24;
    sp.scale.set(sc, sc * 0.34, 1);
    g.add(sp);
    sprites.push({ sp, baseX: sp.position.x, ph: i * 1.3 });
  }

  return { group: g, sprites, treeline: n, env: S };
}

/** 大世界远景剪影：远/中/近三层远山，按夜色压深并做大气透视。
 *  每层 3 个明暗桶合并为 1 个网格（低档 2 层 × 2 桶），控制 draw call。 */
export function buildFarRing(scene, opts = {}) {
  const quality = opts.quality || (opts.low ? 'low' : 'high');
  const conf = quality === 'low'
    ? { layers: 2, perLayer: 4 }
    : quality === 'mid'
      ? { layers: 3, perLayer: 6 }
      : { layers: 3, perLayer: 9 };
  const g = new THREE.Group();
  g.name = 'farRing';
  scene.add(g);
  const layerDefs = [
    {
      name: 'far', rMin: 2250, rMax: 2750, hMin: 360, hMax: 740, wMin: 520, wMax: 980,
      colors: [0x244c62, 0x28556c, 0x2c5d76], zScale: 0.60,
    },
    {
      name: 'mid', rMin: 1650, rMax: 2150, hMin: 230, hMax: 500, wMin: 380, wMax: 700,
      colors: [0x1a3d50, 0x1e4458, 0x224b60], zScale: 0.70,
    },
    {
      name: 'near', rMin: 1120, rMax: 1520, hMin: 130, hMax: 300, wMin: 280, wMax: 520,
      colors: [0x12303f, 0x153646, 0x183c4e], zScale: 0.80,
    },
  ];
  const layers = [];
  const rnd = seeded(0xf00d);
  const q = new THREE.Quaternion();
  const sc = new THREE.Vector3();
  for (let li = 0; li < conf.layers; li++) {
    const def = layerDefs[li];
    const bucketN = quality === 'low' ? 2 : 3;
    const buckets = Array.from({ length: bucketN }, () => []);
    const n = conf.perLayer;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + rnd() * 0.22 + li * 0.37;
      const r = def.rMin + rnd() * (def.rMax - def.rMin);
      const h = def.hMin + Math.pow(rnd(), 0.85) * (def.hMax - def.hMin);
      const w = def.wMin + rnd() * (def.wMax - def.wMin);
      const geo = new THREE.ConeGeometry(w * 0.5, h, 5 + (i % 2), 1);
      q.setFromEuler(new THREE.Euler(0, rnd() * 6.28, 0));
      sc.set(1, 1, def.zScale + rnd() * 0.22);
      geo.applyMatrix4(new THREE.Matrix4().compose(
        new THREE.Vector3(Math.cos(a) * r, -42 + h * 0.5, Math.sin(a) * r - 40), q, sc
      ));
      buckets[i % bucketN].push(geo);
    }
    const meshes = [];
    for (let k = 0; k < bucketN; k++) {
      if (!buckets[k].length) continue;
      const mat = new THREE.MeshBasicMaterial({ color: def.colors[k], fog: true });
      const mesh = new THREE.Mesh(mergeGeometries(buckets[k]), mat);
      mesh.frustumCulled = false;
      mesh.name = `farRing-${def.name}-${k}`;
      g.add(mesh);
      meshes.push(mesh);
    }
    layers.push({ name: def.name, count: n, meshes: meshes.length });
  }
  g.userData.layers = layers;
  return g;
}

/** 大世界远景巨构：读 BACKHILL_ENV.farMega（与 backhill 共享同一套坐标/体量），
 *  把三界门/心渊塔/远山脊线合并成 2 个网格 + 1 组暖灯点，远处可辨认。 */
export function buildFarMega(scene, opts = {}) {
  const quality = opts.quality || (opts.low ? 'low' : 'high');
  const FM = BACKHILL_ENV.farMega;
  const g = new THREE.Group();
  g.name = 'farMega';
  scene.add(g);
  const farGeos = [];
  const backGeos = [];
  const mat4 = new THREE.Matrix4();
  const quat = new THREE.Quaternion();

  /* 巨构在灵墟山尺度下放到更远的北面地平线（沿用 farMega 的形状/体量，不占后山正后方） */
  const MX = 3.8;
  const MZ = 3.2;
  const gateX = FM.gate.x * MX;
  const gateZ = FM.gate.z * MZ;
  const towerX = FM.tower.x * MX;
  const towerZ = FM.tower.z * MZ;

  if (quality !== 'low') {
    for (let i = 0; i < FM.ridges.length; i++) {
      const [x, h, r, z] = FM.ridges[i];
      const peak = new THREE.ConeGeometry(r * 1.8, h * 2.2, 7, 1);
      quat.setFromEuler(new THREE.Euler(0, i * 0.7, 0));
      mat4.compose(new THREE.Vector3(x * 2.8, h * 1.1 - 8, z * 2.9), quat, new THREE.Vector3(1, 1, 0.42));
      peak.applyMatrix4(mat4);
      backGeos.push(peak);
    }
  }

  /* 左侧三界门剪影 */
  {
    const shape = new THREE.Shape();
    shape.moveTo(-62, 0);
    shape.lineTo(62, 0);
    shape.lineTo(62, 66);
    shape.lineTo(72, 70);
    shape.lineTo(72, 78);
    shape.lineTo(-72, 78);
    shape.lineTo(-72, 70);
    shape.lineTo(-62, 66);
    shape.closePath();
    [-32, 0, 32].forEach((cx) => {
      const hole = new THREE.Path();
      hole.moveTo(cx - 11, 0);
      hole.lineTo(cx - 11, 36);
      hole.absarc(cx, 36, 11, Math.PI, 0, true);
      hole.lineTo(cx + 11, 0);
      hole.closePath();
      shape.holes.push(hole);
    });
    const gs = FM.gate.scale;
    quat.identity();
    mat4.compose(new THREE.Vector3(gateX, 0, gateZ), quat, new THREE.Vector3(gs, gs, gs));
    const gate = new THREE.ShapeGeometry(shape, 10);
    gate.applyMatrix4(mat4);
    farGeos.push(gate);
    [[80, 150, 10], [94, 126, 8]].forEach(([py, span, h]) => {
      const roof = new THREE.BoxGeometry(span, h, 14);
      roof.translate(0, py, 0);
      roof.applyMatrix4(mat4);
      farGeos.push(roof);
      const body = new THREE.BoxGeometry(span * 0.72, 8, 12);
      body.translate(0, py - 8, 0);
      body.applyMatrix4(mat4);
      farGeos.push(body);
      [-1, 1].forEach((s) => {
        const tip = new THREE.BoxGeometry(30, 5, 14);
        tip.translate(s * (span / 2 + 10), py + 6, 0);
        tip.rotateZ(-s * 0.24);
        tip.applyMatrix4(mat4);
        farGeos.push(tip);
      });
    });
  }

  /* 右侧心渊塔剪影 */
  {
    const ts = FM.tower.scale / 5.4;
    quat.identity();
    mat4.compose(new THREE.Vector3(towerX, 0, towerZ), quat, new THREE.Vector3(ts, ts, ts));
    let y = 0;
    for (let i = 0; i < 9; i++) {
      const rt = 17 - i * 1.45;
      const rb = rt + 1.3;
      const h = 12 - i * 0.55;
      const body = new THREE.CylinderGeometry(rt, rb, h, 8);
      body.translate(0, y + h / 2, 0);
      body.applyMatrix4(mat4);
      farGeos.push(body);
      const eave = new THREE.CylinderGeometry(rt + 3.8, rt + 4.6, 2.2, 8);
      eave.translate(0, y + h + 0.4, 0);
      eave.applyMatrix4(mat4);
      farGeos.push(eave);
      y += h + 2.4;
    }
    const spire = new THREE.CylinderGeometry(0.7, 2.6, 26, 6);
    spire.translate(0, y + 13, 0);
    spire.applyMatrix4(mat4);
    farGeos.push(spire);
  }

  const matFar = new THREE.MeshBasicMaterial({
    color: 0x1b3d4c, fog: true, transparent: true, opacity: 0.9, side: THREE.DoubleSide,
  });
  const matBack = new THREE.MeshBasicMaterial({
    color: 0x234a5c, fog: true, transparent: true, opacity: 0.7, side: THREE.DoubleSide,
  });
  if (farGeos.length) {
    const m = new THREE.Mesh(mergeGeometries(farGeos), matFar);
    m.frustumCulled = false;
    m.name = 'farMega-far';
    g.add(m);
  }
  if (backGeos.length) {
    const m = new THREE.Mesh(mergeGeometries(backGeos), matBack);
    m.frustumCulled = false;
    m.name = 'farMega-back';
    g.add(m);
  }

  /* 剪影脚下云带（合并为 1 个网格） */
  const bandGeos = [];
  [[gateX + 20, 46, gateZ + 30, 620, 130], [towerX - 10, 50, towerZ + 28, 540, 110], [0, 40, gateZ - 70, 980, 150]].forEach(([x, y, z, w, h]) => {
    const p = new THREE.PlaneGeometry(w, h);
    p.translate(x, y, z);
    bandGeos.push(p);
  });
  const bandMat = new THREE.MeshBasicMaterial({
    map: mistTexture(), color: 0x6f9fa2, transparent: true, opacity: 0.18,
    depthWrite: false, fog: false, side: THREE.DoubleSide,
  });
  const mists = new THREE.Mesh(mergeGeometries(bandGeos), bandMat);
  mists.frustumCulled = false;
  mists.renderOrder = 1;
  g.add(mists);

  /* 巨构上的零星暖灯：远看是山门与塔窗里没熄的灯 */
  const gx = gateX, gz = gateZ + 2, gs = FM.gate.scale;
  const tx = towerX, tz = towerZ + 2, ts = FM.tower.scale / 5.4;
  const pts = [
    [gx - 38 * gs, 62 * gs, gz], [gx - 16 * gs, 86 * gs, gz], [gx, 70 * gs, gz],
    [gx + 16 * gs, 86 * gs, gz], [gx + 38 * gs, 62 * gs, gz],
    [tx, 6 * ts, tz], [tx, 12 * ts, tz], [tx, 18 * ts, tz], [tx, 23 * ts, tz],
  ];
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3));
  const lamps = new THREE.Points(geo, new THREE.PointsMaterial({
    map: glowTexture(), color: 0xffc27a, size: quality === 'low' ? 3.4 : 4.2, sizeAttenuation: false,
    transparent: true, opacity: 0.58, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
  }));
  lamps.frustumCulled = false;
  g.add(lamps);

  return { group: g, mists, lamps, env: FM };
}

export { glowTexture };
