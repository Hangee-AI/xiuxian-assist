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

/** 大世界远景剪影：一圈远山，按夜色压深，FogExp2 吃掉边缘。 */
export function buildFarRing(scene, opts = {}) {
  const low = !!opts.low;
  const g = new THREE.Group();
  scene.add(g);
  // 远山环常年压夜色剪影：不参与后山暖雾，免得近后山时整圈变成亮色三角
  const matA = new THREE.MeshBasicMaterial({ color: 0x132838, fog: false });
  const matB = new THREE.MeshBasicMaterial({ color: 0x173044, fog: false });
  const matC = new THREE.MeshBasicMaterial({ color: 0x1b3a50, fog: false });
  const mats = [matA, matB, matC];
  const rnd = seeded(0xf00d);
  const n = low ? 12 : 24;
  const buckets = [[], [], []];
  const q = new THREE.Quaternion();
  const sc = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + rnd() * 0.16;
    const r = 920 + rnd() * 520;
    const h = 190 + rnd() * 460;
    const w = 260 + rnd() * 360;
    const geo = new THREE.ConeGeometry(w * 0.5, h, 5, 1);
    q.setFromEuler(new THREE.Euler(0, rnd() * 6.28, 0));
    sc.set(1, 1, 0.7 + rnd() * 0.5);
    geo.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(Math.cos(a) * r, -32 + h * 0.5, Math.sin(a) * r - 40), q, sc));
    buckets[i % 3].push(geo);
  }
  for (let k = 0; k < 3; k++) {
    if (!buckets[k].length) continue;
    const mesh = new THREE.Mesh(mergeGeometries(buckets[k]), mats[k]);
    mesh.frustumCulled = false;
    g.add(mesh);
  }
  return g;
}

export { glowTexture };
