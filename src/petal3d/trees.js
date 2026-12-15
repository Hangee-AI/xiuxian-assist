/* 风回原 3D · 近景树木资产
 *
 * 这里不生成 LOD，只负责「一棵树本体」：
 *   buildPine      松 —— 主干微弯，按轮生枝序长枝，枝端挂针叶簇卡；
 *   buildBroadleaf 阔叶 —— 主枝分叉 + 四层冠层，叶簇卡留缝透光；
 *   buildDeadTree  枯木 —— 递归分叉、断口/劈裂、根盘，无叶。
 *
 * 三种都返回一个 Group：一根树皮网格 + 一片叶冠网格（两三个 draw call），
 * 顶点色承担每棵树 / 每层的色差，同一品种用不同 seed 就不会长出同一株。
 * 风动和透光写在材质里（共用 uniform），远看近看都在动，不是静态贴片。
 * 面数刻意压在千级：近景靠卡片的层次和剪影，不靠堆面。
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const UP = new THREE.Vector3(0, 1, 0);

/** 所有树共用的风 / 日照 uniform：场景每帧写一次即可 */
export const TREE_WIND = {
  uTime: { value: 0 },
  uSunDir: { value: new THREE.Vector3(-0.42, 0.66, -0.62).normalize() },
};

export function updateTreeUniforms(time, sunDir) {
  TREE_WIND.uTime.value = time;
  if (sunDir) TREE_WIND.uSunDir.value.copy(sunDir).normalize();
}

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function vnoise(x, y, z) {
  const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453;
  return s - Math.floor(s);
}

/* ------------------------------ 贴图 ------------------------------ */

function canvasTex(c, repeat = false) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeat) {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
  }
  return t;
}

let _needleTex = null;
let _leafTex = null;
let _barkTex = null;

/** 一根小枝：中轴 + 两侧成束的针叶，边缘故意留空，剪影才有针 */
function needleTexture() {
  if (_needleTex) return _needleTex;
  const S = 256;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d');
  g.clearRect(0, 0, S, S);
  g.lineCap = 'round';
  const rand = mulberry32(90210);

  // 先铺一层不成形的针叶团：卡片必须有点实体，
  // 否则细针一缩 mip 就只剩几根线，远处看像秃枝。
  // 团块要小、要散，留出洞，不然整张卡会糊成一坨绿饼。
  for (let i = 0; i < 24; i++) {
    const x = 30 + rand() * 196;
    const y = 30 + rand() * 196;
    const r = 7 + rand() * 17;
    const l = 28 + rand() * 15;
    const grd = g.createRadialGradient(x, y, 0, x, y, r);
    grd.addColorStop(0, `hsla(${100 + rand() * 24}, 46%, ${l}%, 0.92)`);
    grd.addColorStop(0.6, `hsla(${100 + rand() * 24}, 46%, ${l - 4}%, 0.5)`);
    grd.addColorStop(1, `hsla(102, 46%, ${l}%, 0)`);
    g.fillStyle = grd;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }

  // 主枝从右下伸向左上
  g.strokeStyle = 'rgba(92, 74, 48, 0.96)';
  g.lineWidth = 3.6;
  g.beginPath();
  g.moveTo(20, 232);
  g.quadraticCurveTo(118, 154, 236, 28);
  g.stroke();

  const stemA = Math.atan2(28 - 232, 236 - 20);
  const bundles = 34;
  for (let i = 0; i < bundles; i++) {
    const t = (i + 0.5) / bundles;
    const bx = 20 + (236 - 20) * t;
    const by = 232 + (28 - 232) * t + Math.sin(t * 5.4) * 9;
    const side = i % 2 === 0 ? 1 : -1;
    const len = (17 + rand() * 25) * (0.66 + t * 0.55);
    const spread = 0.78 + rand() * 0.55;
    const needles = 6 + Math.floor(rand() * 4);
    for (let k = 0; k < needles; k++) {
      const u = (k / Math.max(1, needles - 1)) * 2 - 1;
      const a = stemA + side * (Math.PI * 0.5 + u * spread) + (rand() - 0.5) * 0.22;
      const L = len * (0.6 + rand() * 0.55) * (1 - Math.abs(u) * 0.26);
      const ex = bx + Math.cos(a) * L;
      const ey = by + Math.sin(a) * L;
      const hue = 96 + rand() * 34;
      const light = 40 + rand() * 28;
      g.strokeStyle = `hsla(${hue}, 50%, ${light}%, ${0.8 + rand() * 0.2})`;
      g.lineWidth = 1.5 + rand() * 1.5;
      g.beginPath();
      g.moveTo(bx + Math.cos(a) * 2, by + Math.sin(a) * 2);
      g.quadraticCurveTo(
        bx + Math.cos(a + 0.12 * side) * L * 0.55,
        by + Math.sin(a + 0.12 * side) * L * 0.55,
        ex,
        ey
      );
      g.stroke();
    }
  }
  // 顶梢再挑几束，避免卡片上缘被切齐
  for (let i = 0; i < 5; i++) {
    const bx = 190 + rand() * 52;
    const by = 44 + rand() * 60;
    const side = rand() < 0.5 ? 1 : -1;
    for (let k = 0; k < 7; k++) {
      const a = stemA + side * (0.6 + rand() * 1.5);
      const L = 12 + rand() * 24;
      g.strokeStyle = `hsla(${100 + rand() * 28}, 48%, ${40 + rand() * 26}%, 0.9)`;
      g.lineWidth = 1.3 + rand() * 1.4;
      g.beginPath();
      g.moveTo(bx, by);
      g.lineTo(bx + Math.cos(a) * L, by + Math.sin(a) * L);
      g.stroke();
    }
  }
  _needleTex = canvasTex(c);
  return _needleTex;
}

/** 一簇阔叶：几十片尖卵形叶叠在一团，留出缝隙给逆光 */
function leafTexture() {
  if (_leafTex) return _leafTex;
  const S = 256;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d');
  g.clearRect(0, 0, S, S);
  const rand = mulberry32(44771);

  // 隐约几根细枝，别让叶片像悬浮的贴纸
  g.strokeStyle = 'rgba(86, 72, 46, 0.7)';
  for (let i = 0; i < 5; i++) {
    g.lineWidth = 1.4 + rand() * 1.6;
    g.beginPath();
    g.moveTo(128, 250);
    g.quadraticCurveTo(90 + rand() * 90, 140 + rand() * 40, 50 + rand() * 160, 20 + rand() * 60);
    g.stroke();
  }

  const leaves = 118;
  for (let i = 0; i < leaves; i++) {
    const a = rand() * Math.PI * 2;
    const rr = Math.sqrt(rand()) * 108;
    const x = 128 + Math.cos(a) * rr;
    const y = 126 + Math.sin(a) * rr * 0.92;
    const len = 16 + rand() * 19;
    const wid = 5 + rand() * 6;
    const rot = rand() * Math.PI * 2;
    const hue = 84 + rand() * 40;
    const light = 34 + rand() * 28;
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.fillStyle = `hsla(${hue}, ${38 + rand() * 22}%, ${light}%, ${0.82 + rand() * 0.18})`;
    g.beginPath();
    g.moveTo(0, -len * 0.5);
    g.bezierCurveTo(wid, -len * 0.18, wid * 0.9, len * 0.26, 0, len * 0.5);
    g.bezierCurveTo(-wid * 0.9, len * 0.26, -wid, -len * 0.18, 0, -len * 0.5);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(54, 66, 30, 0.5)';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(0, -len * 0.42);
    g.lineTo(0, len * 0.4);
    g.stroke();
    g.restore();
  }
  _leafTex = canvasTex(c);
  return _leafTex;
}

/** 树皮：竖纹 + 鳞片状深色斑，乘法染色交给顶点色 */
function barkTexture() {
  if (_barkTex) return _barkTex;
  const W = 128;
  const H = 256;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');
  g.fillStyle = '#9c8a73';
  g.fillRect(0, 0, W, H);
  const rand = mulberry32(7717);
  for (let i = 0; i < 240; i++) {
    const x = rand() * W;
    const y = rand() * H;
    const w = 1 + rand() * 5;
    const h = 8 + rand() * 46;
    const l = 34 + rand() * 34;
    g.fillStyle = `rgba(${l + 26}, ${l + 14}, ${l}, ${0.16 + rand() * 0.28})`;
    g.fillRect(x, y, w, h);
  }
  for (let i = 0; i < 60; i++) {
    const x = rand() * W;
    const y = rand() * H;
    const r = 2 + rand() * 9;
    g.fillStyle = `rgba(48, 40, 30, ${0.10 + rand() * 0.24})`;
    g.beginPath();
    g.ellipse(x, y, r, r * (1.6 + rand()), rand() * 3, 0, Math.PI * 2);
    g.fill();
  }
  _barkTex = canvasTex(c, true);
  return _barkTex;
}

/* ------------------------------ 材质 ------------------------------ */

let _foliageCache = null;
let _barkMat = null;

/** 叶冠材质：alpha-test 卡片 + 风摆 + 逆光透射 */
function foliageMaterial(map) {
  if (!_foliageCache) _foliageCache = new Map();
  if (_foliageCache.has(map)) return _foliageCache.get(map);
  const mat = new THREE.MeshStandardMaterial({
    map,
    alphaTest: 0.4,
    side: THREE.DoubleSide,
    roughness: 0.88,
    metalness: 0,
    vertexColors: true,
    transparent: false,
  });
  mat.shadowSide = THREE.DoubleSide;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = TREE_WIND.uTime;
    shader.uniforms.uSunDir = TREE_WIND.uSunDir;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uTime;
        varying vec3 vTreeWorld;
        varying vec3 vTreeNormal;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        // 近景树是实例化绘制的：世界相位 / 世界法线必须带上 instanceMatrix，
        // 否则整片树会按同一节奏摆，逆光方向也会算错。
        #ifdef USE_INSTANCING
          vec4 treeWp = modelMatrix * instanceMatrix * vec4(transformed, 1.0);
          vec3 treeNrm = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * objectNormal);
        #else
          vec4 treeWp = modelMatrix * vec4(transformed, 1.0);
          vec3 treeNrm = normalize(mat3(modelMatrix) * objectNormal);
        #endif
        vTreeWorld = treeWp.xyz;
        vTreeNormal = treeNrm;

        // 整棵树由下往上摆，越高摆得越开；两个频率叠出阵风
        float ph = treeWp.x * 0.31 + treeWp.z * 0.27;
        float amp = 0.155 * smoothstep(0.8, 9.0, transformed.y);
        float sway = sin(uTime * 1.12 + ph) * 0.62 + sin(uTime * 2.37 + ph * 1.63) * 0.26;
        transformed.x += sway * amp;
        transformed.z += cos(uTime * 0.93 + ph * 1.21) * amp * 0.55;

        // 叶片自己再颤一层，近景能看出叶簇不是整块板
        float fl = sin(uTime * 5.1 + treeWp.y * 3.1 + treeWp.x * 2.3) * 0.5
                 + sin(uTime * 8.3 + treeWp.z * 2.7) * 0.3;
        transformed += objectNormal * fl * 0.046;`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform vec3 uSunDir;
        varying vec3 vTreeWorld;
        varying vec3 vTreeNormal;`
      )
      .replace(
        '#include <opaque_fragment>',
        `#include <opaque_fragment>
        // 逆光时叶肉透光：视线与阳光相对，叶色提亮发暖
        vec3 treeView = normalize(vTreeWorld - cameraPosition);
        float back = pow(max(dot(-uSunDir, treeView), 0.0), 2.2);
        float leafFace = pow(max(dot(normalize(vTreeNormal), -uSunDir), 0.0), 1.5);
        gl_FragColor.rgb += gl_FragColor.rgb * back * (0.42 + 0.58 * leafFace) * 0.95
                          + vec3(0.10, 0.13, 0.03) * back * 0.4;`
      );
  };
  mat.customProgramCacheKey = () => 'tree-foliage-v2';
  _foliageCache.set(map, mat);
  return mat;
}

/** 树皮/枯枝材质：几乎不摆，只给树冠一点带动 */
function barkMaterial() {
  if (_barkMat) return _barkMat;
  _barkMat = new THREE.MeshStandardMaterial({
    map: barkTexture(),
    roughness: 0.97,
    metalness: 0,
    vertexColors: true,
  });
  _barkMat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = TREE_WIND.uTime;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uTime;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        // 树皮与树冠必须同相：按世界坐标取相位，实例化时也不各摆各的
        #ifdef USE_INSTANCING
          vec4 barkWp = modelMatrix * instanceMatrix * vec4(transformed, 1.0);
        #else
          vec4 barkWp = modelMatrix * vec4(transformed, 1.0);
        #endif
        float bh = smoothstep(1.2, 13.0, transformed.y);
        float bph = barkWp.x * 0.31 + barkWp.z * 0.27;
        transformed.x += sin(uTime * 0.86 + bph) * bh * 0.038;
        transformed.z += cos(uTime * 0.71 + bph) * bh * 0.026;`
      );
  };
  _barkMat.customProgramCacheKey = () => 'tree-bark-v2';
  return _barkMat;
}

/* ------------------------------ 几何工具 ------------------------------ */

function seg(a, b, r0, r1, radial = 7, closed = false) {
  const d = new THREE.Vector3().subVectors(b, a);
  const len = d.length();
  if (len < 1e-4) return null;
  const geo = new THREE.CylinderGeometry(r1, r0, len, radial, 1, !closed);
  geo.translate(0, len / 2, 0);
  const q = new THREE.Quaternion().setFromUnitVectors(UP, d.normalize());
  geo.applyQuaternion(q);
  geo.translate(a.x, a.y, a.z);
  return geo;
}

function paintSolid(geo, r, g, b) {
  const n = geo.attributes.position.count;
  const col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    col[i * 3] = r;
    col[i * 3 + 1] = g;
    col[i * 3 + 2] = b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return geo;
}

/** 树皮按高度和顶点噪声做深浅，像有纵向裂纹 */
function paintBark(geo, base, rand) {
  const p = geo.attributes.position;
  const n = p.count;
  const col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    const k = 0.66 + vnoise(x * 2.1, y * 0.7, z * 2.1) * 0.52;
    col[i * 3] = base.r * k;
    col[i * 3 + 1] = base.g * k;
    col[i * 3 + 2] = base.b * k;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return geo;
}

function mergeParts(parts) {
  const list = parts.filter(Boolean);
  if (!list.length) return null;
  return mergeGeometries(list, false);
}

function finishGroup(barkParts, leafParts, name, extra = {}) {
  const group = new THREE.Group();
  group.name = name;
  let tris = 0;
  const barkGeo = mergeParts(barkParts);
  if (barkGeo) {
    const mesh = new THREE.Mesh(barkGeo, barkMaterial());
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.name = `${name}-bark`;
    group.add(mesh);
    tris += (barkGeo.index ? barkGeo.index.count : barkGeo.attributes.position.count) / 3;
  }
  const leafGeo = mergeParts(leafParts);
  if (leafGeo) {
    const mat = foliageMaterial(extra.leafMap || leafTexture());
    const mesh = new THREE.Mesh(leafGeo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = false;
    mesh.customDepthMaterial = new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
      map: mat.map,
      alphaTest: mat.alphaTest,
    });
    mesh.name = `${name}-leaves`;
    group.add(mesh);
    tris += (leafGeo.index ? leafGeo.index.count : leafGeo.attributes.position.count) / 3;
  }
  group.userData.triangles = Math.round(tris);
  return group;
}

/* ------------------------------ 针叶簇 ------------------------------ */

function addLeafCards(out, p, size, rand, scaleRgb, opts = {}) {
  const cards = opts.cards ?? 2;
  const tall = opts.tall ?? 0.78;
  for (let i = 0; i < cards; i++) {
    const w = size * (1.35 + rand() * 0.45);
    const h = w * (tall + rand() * 0.22);
    const geo = new THREE.PlaneGeometry(w, h);
    const q = new THREE.Quaternion().setFromEuler(
      new THREE.Euler(
        (rand() - 0.5) * (opts.tilt ?? 1.25),
        rand() * Math.PI * 2,
        (rand() - 0.5) * (opts.roll ?? 0.7),
        'YXZ'
      )
    );
    geo.applyQuaternion(q);
    geo.translate(
      p.x + (rand() - 0.5) * size * 0.22,
      p.y + (rand() - 0.5) * size * 0.18,
      p.z + (rand() - 0.5) * size * 0.22
    );
    const v = scaleRgb * (0.9 + rand() * 0.2);
    paintSolid(geo, v * 0.88, v * 1.04, v * 0.72);
    out.push(geo);
  }
}

/* ------------------------------ 松树 ------------------------------ */

export function buildPine(opts = {}) {
  const seed = opts.seed ?? 11;
  const rand = mulberry32(seed * 7919 + 13);
  const H = opts.height ?? 10.2;
  const girth = opts.girth ?? 1;
  const spread = opts.spread ?? 1.3;
  const r0 = H * 0.033 * girth;
  const barkParts = [];
  const leafParts = [];

  const leanX = (rand() - 0.5) * 0.55;
  const leanZ = (rand() - 0.5) * 0.55;
  const at = (t) =>
    new THREE.Vector3(
      leanX * Math.sin(t * 2.4) * H * 0.028,
      H * t,
      leanZ * Math.sin(t * 1.9) * H * 0.028
    );

  // 主干：四段带一点弯，越往上越细
  const trunkBase = new THREE.Color(0xd8c9b4);
  for (let i = 0; i < 4; i++) {
    const a = at(i / 4);
    const b = at((i + 1) / 4);
    const ra = r0 * (1 - i * 0.17);
    const rb = r0 * (1 - (i + 1) * 0.17);
    const g = seg(a, b, ra, rb, 9);
    if (g) barkParts.push(paintBark(g, trunkBase, rand));
  }
  // 根盘：贴地外扩一圈，别像插在土里的棍
  const flare = new THREE.CylinderGeometry(r0 * 1.25, r0 * 3.1, H * 0.09, 10, 1, true);
  flare.translate(0, H * 0.045, 0);
  barkParts.push(paintBark(flare, trunkBase, rand));

  // 针叶簇：横向扁枝团，一层层叠出塔形；簇要比枝间距大，才不露秃枝
  const sprig = (p, size) => {
    addLeafCards(leafParts, p, size, rand, 1.02 + (p.y / H) * 0.2, {
      cards: 3,
      tall: 0.42,
      tilt: 1.3,
      roll: 0.85,
    });
  };

  const WHORLS = 8;
  for (let w = 0; w < WHORLS; w++) {
    const k = w / (WHORLS - 1);
    const t = 0.32 + k * 0.6;
    const base = at(t);
    const sizeBase = (1.38 - k * 0.74) * spread;
    const lenBase = (3.0 - k * 2.35) * spread;
    const n = 4 + Math.floor(rand() * 3);
    const phase = rand() * Math.PI * 2;
    for (let j = 0; j < n; j++) {
      const ang = phase + (j / n) * Math.PI * 2 + (rand() - 0.5) * 0.3;
      const droop = -0.08 - rand() * 0.1 + t * 0.16;
      const dir = new THREE.Vector3(Math.cos(ang), droop, Math.sin(ang)).normalize();
      const len = lenBase * (0.82 + rand() * 0.34);
      const start = base.clone().addScaledVector(dir, r0 * 0.55);
      const end = start.clone().addScaledVector(dir, len);
      end.y += 0.14 + rand() * 0.2;
      const ra = r0 * 0.27 * (1 - t * 0.35);
      const rb = ra * 0.28;
      barkParts.push(paintBark(seg(start, end, ra, rb, 6), trunkBase, rand));

      // 枝身挂三簇，外侧再分两根小枝各挂一簇
      for (let s = 0; s < 3; s++) {
        const u = 0.38 + s * 0.2 + rand() * 0.05;
        const p = start.clone().lerp(end, u);
        sprig(p, sizeBase * (0.72 + rand() * 0.16));
        if (s === 0) continue;
        const sa = ang + (s === 1 ? 1 : -1) * (0.8 + rand() * 0.5);
        const sd = new THREE.Vector3(Math.cos(sa), (rand() - 0.25) * 0.55, Math.sin(sa)).normalize();
        const sl = len * (0.18 + rand() * 0.14);
        const se = p.clone().addScaledVector(sd, sl);
        se.y += 0.08 + rand() * 0.14;
        barkParts.push(paintBark(seg(p, se, rb * 0.85, rb * 0.25, 5), trunkBase, rand));
        sprig(se, sizeBase * (0.66 + rand() * 0.16));
      }
      sprig(end, sizeBase * (1.0 + rand() * 0.2));
    }
  }

  // 顶梢：两三簇收尖，不要一圈平顶
  const tip = at(1);
  for (let i = 0; i < 3; i++) {
    sprig(
      new THREE.Vector3(tip.x + (rand() - 0.5) * 0.3, tip.y + 0.15 + i * 0.22, tip.z + (rand() - 0.5) * 0.3),
      0.55 + rand() * 0.18,
      new THREE.Vector3(0, 1, 0)
    );
  }

  return finishGroup(barkParts, leafParts, 'pine', { leafMap: needleTexture() });
}

/* ------------------------------ 阔叶树 ------------------------------ */

export function buildBroadleaf(opts = {}) {
  const seed = opts.seed ?? 23;
  const rand = mulberry32(seed * 6151 + 7);
  const H = opts.height ?? 8.6;
  const girth = opts.girth ?? 1;
  const r0 = H * 0.03 * girth;
  const barkParts = [];
  const leafParts = [];
  const trunkCol = new THREE.Color(0xd6c7b2);

  const lean = new THREE.Vector3((rand() - 0.5) * 0.5, 0, (rand() - 0.5) * 0.5);
  const trunkAt = (t) =>
    new THREE.Vector3(
      lean.x * t * t * H * 0.05,
      H * t * 0.36,
      lean.z * t * t * H * 0.05
    );

  // 主干到 36% 高度，之后交给主枝
  for (let i = 0; i < 4; i++) {
    const a = trunkAt(i / 4);
    const b = trunkAt((i + 1) / 4);
    const ra = r0 * (1 - i * 0.16);
    const rb = r0 * (1 - (i + 1) * 0.16);
    barkParts.push(paintBark(seg(a, b, ra, rb, 9), trunkCol, rand));
  }
  const flare = new THREE.CylinderGeometry(r0 * 1.3, r0 * 2.9, H * 0.06, 10, 1, true);
  flare.translate(0, H * 0.03, 0);
  barkParts.push(paintBark(flare, trunkCol, rand));

  // 冠层：四层，层间留一点高度差，内部靠叶簇深浅分出层次
  const layers = [
    { y: H * 0.5, r: H * 0.45, n: 22, s: H * 0.2 },
    { y: H * 0.63, r: H * 0.41, n: 18, s: H * 0.19 },
    { y: H * 0.76, r: H * 0.32, n: 13, s: H * 0.17 },
    { y: H * 0.87, r: H * 0.19, n: 9, s: H * 0.15 },
  ];

  const leafAt = (p, size, dark = 1) => {
    const lum = (0.86 + (p.y / H) * 0.34) * dark * (0.92 + rand() * 0.16);
    addLeafCards(leafParts, p, size, rand, lum, {
      cards: 3,
      tall: 0.84,
      tilt: 1.05,
      roll: 0.9,
    });
  };

  // 主枝：从主干顶部长出，末端扎进冠层
  const crownBase = trunkAt(1);
  const limbs = 5 + Math.floor(rand() * 2);
  for (let i = 0; i < limbs; i++) {
    const ang = (i / limbs) * Math.PI * 2 + (rand() - 0.5) * 0.5;
    const up = 0.85 + rand() * 0.55;
    const dir = new THREE.Vector3(Math.cos(ang), up, Math.sin(ang)).normalize();
    let p = crownBase.clone().add(new THREE.Vector3(0, rand() * H * 0.05, 0));
    let r = r0 * 0.58;
    let len = H * (0.2 + rand() * 0.08);
    for (let s = 0; s < 3; s++) {
      const bend = dir.clone().add(new THREE.Vector3(
        (rand() - 0.5) * 0.45,
        (rand() - 0.5) * 0.3,
        (rand() - 0.5) * 0.45
      )).normalize();
      const e = p.clone().addScaledVector(bend, len);
      barkParts.push(paintBark(seg(p, e, r, r * 0.58, 7), trunkCol, rand));
      p = e;
      r *= 0.58;
      len *= 0.72;
    }
  }

  let layerIndex = 0;
  for (const L of layers) {
    const layerDark = [0.66, 0.82, 1.0, 1.14][layerIndex];
    layerIndex++;
    for (let i = 0; i < L.n; i++) {
      const a = (i / L.n) * Math.PI * 2 + rand() * 0.6;
      const rr = L.r * (0.58 + rand() * 0.5);
      const p = new THREE.Vector3(
        Math.cos(a) * rr,
        L.y + (rand() - 0.5) * H * 0.1,
        Math.sin(a) * rr
      );
      leafAt(p, L.s * (0.8 + rand() * 0.38), layerDark);
    }
    // 内层补两团暗叶，堵住能一眼看穿的洞
    for (let i = 0; i < 2; i++) {
      const a = rand() * Math.PI * 2;
      const rr = L.r * (0.26 + rand() * 0.28);
      leafAt(
        new THREE.Vector3(Math.cos(a) * rr, L.y - H * 0.02, Math.sin(a) * rr),
        L.s * 1.02,
        0.56
      );
    }
  }
  // 顶梢一小簇 + 几簇垂到冠层下缘，打散「圆球」轮廓
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + rand() * 0.8;
    leafAt(
      new THREE.Vector3(Math.cos(a) * H * 0.09, H * 0.91, Math.sin(a) * H * 0.09),
      H * 0.11,
      1.2
    );
  }
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + rand() * 0.7;
    const rr = H * 0.4;
    leafAt(
      new THREE.Vector3(Math.cos(a) * rr, H * 0.4, Math.sin(a) * rr),
      H * 0.15,
      0.7
    );
  }

  return finishGroup(barkParts, leafParts, 'broadleaf');
}

/* ------------------------------ 枯木 ------------------------------ */

function addBrokenTip(out, pos, dir, r, rand, tint) {
  const len = 0.34 + rand() * 0.32;
  const g = new THREE.CylinderGeometry(r * 0.5, r, len, 7, 1, false);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    if (p.getY(i) > len * 0.48) p.setY(i, p.getY(i) + (rand() - 0.36) * len * 1.05);
  }
  g.computeVertexNormals();
  g.translate(0, len * 0.42, 0);
  const q = new THREE.Quaternion().setFromUnitVectors(UP, dir.clone().normalize());
  g.applyQuaternion(q);
  g.translate(pos.x, pos.y, pos.z);
  out.push(paintBark(g, tint, rand));

  // 断口旁劈出来的两根木刺
  for (let s = 0; s < 2; s++) {
    const sl = len * (0.9 + rand() * 0.9);
    const sg = new THREE.ConeGeometry(r * (0.2 + rand() * 0.18), sl, 4, 1);
    sg.translate(0, sl * 0.4, 0);
    const sd = dir
      .clone()
      .add(new THREE.Vector3((rand() - 0.5) * 0.9, (rand() - 0.5) * 0.6, (rand() - 0.5) * 0.9))
      .normalize();
    sg.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, sd));
    sg.translate(
      pos.x + (rand() - 0.5) * r * 0.8,
      pos.y + (rand() - 0.5) * r * 0.8,
      pos.z + (rand() - 0.5) * r * 0.8
    );
    out.push(paintBark(sg, tint, rand));
  }
}

export function buildDeadTree(opts = {}) {
  const seed = opts.seed ?? 37;
  const rand = mulberry32(seed * 4093 + 29);
  const H = opts.height ?? 7.2;
  const girth = opts.girth ?? 1;
  const r0 = H * 0.052 * girth;
  const parts = [];
  const tint = new THREE.Color(0xd8ccbc);

  const leanX = (rand() - 0.5) * 0.9;
  const leanZ = (rand() - 0.5) * 0.9;
  const at = (t) =>
    new THREE.Vector3(
      leanX * Math.sin(t * 2.1) * H * 0.045,
      H * t,
      leanZ * Math.sin(t * 1.7) * H * 0.045
    );

  // 主干 + 根盘 + 几条露出的根
  for (let i = 0; i < 4; i++) {
    const a = at(i / 4);
    const b = at((i + 1) / 4);
    parts.push(paintBark(seg(a, b, r0 * (1 - i * 0.19), r0 * (1 - (i + 1) * 0.19), 9), tint, rand));
  }
  const flare = new THREE.CylinderGeometry(r0 * 1.2, r0 * 3.3, H * 0.07, 9, 1, false);
  flare.translate(0, H * 0.035, 0);
  parts.push(paintBark(flare, tint, rand));
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + rand() * 0.5;
    const s = new THREE.Vector3(Math.cos(a) * r0 * 0.8, H * 0.055, Math.sin(a) * r0 * 0.8);
    const e = new THREE.Vector3(Math.cos(a) * r0 * 3.1, -0.12, Math.sin(a) * r0 * 3.1);
    parts.push(paintBark(seg(s, e, r0 * 0.85, r0 * 0.2, 6), tint, rand));
  }

  // 递归分叉：每一级都往外偏，末端全部是断口
  const grow = (start, dir, len, r, depth) => {
    const bend = dir
      .clone()
      .add(new THREE.Vector3(
        (rand() - 0.5) * 0.55,
        (rand() - 0.16) * 0.4,
        (rand() - 0.5) * 0.55
      ))
      .normalize();
    const end = start.clone().addScaledVector(bend, len);
    parts.push(paintBark(seg(start, end, r, r * 0.62, 7), tint, rand));
    if (depth <= 0) {
      addBrokenTip(parts, end, bend, r * 0.62, rand, tint);
      return;
    }
    const kids = 2 + (rand() < 0.34 ? 1 : 0);
    for (let k = 0; k < kids; k++) {
      const side = new THREE.Vector3(rand() - 0.5, rand() - 0.2, rand() - 0.5)
        .cross(bend)
        .normalize();
      const cd = bend
        .clone()
        .addScaledVector(side, 0.65 + rand() * 0.75)
        .add(new THREE.Vector3(0, 0.18 + rand() * 0.2, 0))
        .normalize();
      grow(end, cd, len * (0.54 + rand() * 0.16), r * 0.56, depth - 1);
    }
  };

  const levels = [0.3, 0.44, 0.58, 0.71, 0.82];
  for (let i = 0; i < levels.length; i++) {
    const t = levels[i];
    const base = at(t);
    const n = i < 3 ? 2 : 1;
    for (let k = 0; k < n; k++) {
      const ang = rand() * Math.PI * 2;
      const dir = new THREE.Vector3(
        Math.cos(ang) * (0.75 + rand() * 0.4),
        0.42 + rand() * 0.55,
        Math.sin(ang) * (0.75 + rand() * 0.4)
      ).normalize();
      grow(base, dir, H * (0.28 - i * 0.032), r0 * (0.54 - i * 0.065), i < 3 ? 2 : 1);
    }
  }
  // 顶部的分叉主梢
  const top = at(0.9);
  for (let k = 0; k < 2; k++) {
    const dir = new THREE.Vector3((k ? 1 : -1) * 0.5 + (rand() - 0.5) * 0.3, 1, (rand() - 0.5) * 0.6).normalize();
    grow(top, dir, H * 0.16, r0 * 0.28, 1);
  }

  return finishGroup(parts, [], 'dead');
}

export const TREE_BUILDERS = {
  pine: buildPine,
  broadleaf: buildBroadleaf,
  dead: buildDeadTree,
};
