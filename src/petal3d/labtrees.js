/* 风回原 3D · 树木资产 A/B 实验台
 *
 * 只给 ?lab=trees 的验收用：一块平地，同一盏太阳、同一台相机，
 * 左边旧模型、右边新模型各拍一张，再拼成一张对比图。
 * 旧模型取现在线上真在用的三套：
 *   松 —— land.js 的 near 松（错落球冠 + 圆柱干）；
 *   阔叶 —— assets.js 里近景替换用的 Beech GLB；
 *   枯木 —— assets.js 的 _deadTree（圆柱分叉）。
 * 新模型全部来自 trees.js。
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { createStage } from './scene.js';
import { AssetLibrary } from './assets.js';
import { buildPine, buildBroadleaf, buildDeadTree, updateTreeUniforms } from './trees.js';

const canvas = document.getElementById('lab');
const stage = createStage(canvas);
stage.resize(1280, 800, 1);
stage.camera.aspect = 1280 / 800;
stage.camera.updateProjectionMatrix();

/* ------------------------------ 地面 ------------------------------ */

function groundTexture() {
  const S = 256;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d');
  g.fillStyle = '#7d9455';
  g.fillRect(0, 0, S, S);
  let seed = 12345;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < 2600; i++) {
    const x = rnd() * S;
    const y = rnd() * S;
    const r = 0.6 + rnd() * 3.2;
    const l = 38 + rnd() * 46;
    g.fillStyle = `hsla(${78 + rnd() * 30}, ${28 + rnd() * 24}%, ${l}%, ${0.12 + rnd() * 0.3})`;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(42, 42);
  t.anisotropy = 4;
  return t;
}

const ground = new THREE.Mesh(
  new THREE.CircleGeometry(320, 96),
  new THREE.MeshStandardMaterial({ map: groundTexture(), roughness: 0.97, metalness: 0 })
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
stage.scene.add(ground);

// 地上一圈很淡的土色，给树根一个落点
const patch = new THREE.Mesh(
  new THREE.CircleGeometry(4.2, 48),
  new THREE.MeshStandardMaterial({ color: 0x6d6247, roughness: 1, transparent: true, opacity: 0.55 })
);
patch.rotation.x = -Math.PI / 2;
patch.position.y = 0.012;
patch.receiveShadow = true;
stage.scene.add(patch);

/* ------------------------------ 旧模型 ------------------------------ */

const hash2 = (x, y) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** land.js 里的近景松：一圈圈扁球冠 + 一截锥形树梢 */
function legacyPine() {
  const paintPine = (geo) => {
    const p = geo.attributes.position;
    const col = new Float32Array(p.count * 3);
    const c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i);
      const sh = hash2(p.getX(i) * 7.1 + y * 3.3, p.getZ(i) * 5.7);
      const t = Math.min(1, y / 1.7);
      c.setHSL(0.29 + sh * 0.035, 0.42 + sh * 0.12, 0.16 + t * 0.12 + sh * 0.05);
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return geo;
  };

  const nearTiers = [];
  const whorls = [
    [0.0, 0.54, 4, 0.5],
    [0.3, 0.66, 5, 0.47],
    [0.6, 0.6, 4, 0.44],
    [0.88, 0.48, 3, 0.4],
    [1.12, 0.34, 3, 0.34],
  ];
  for (let wi = 0; wi < whorls.length; wi++) {
    const [wy, wr, count, size] = whorls[wi];
    for (let k = 0; k < count; k++) {
      const a = (k / count) * Math.PI * 2 + wi * 0.83;
      const jr = 0.86 + hash2(wi * 17.3 + k * 5.1, wi * 3.7) * 0.3;
      const blob = new THREE.IcosahedronGeometry(size * jr, wi === 1 ? 2 : 1);
      const o = new THREE.Object3D();
      o.position.set(
        Math.cos(a) * wr * (0.82 + hash2(k * 7.1 + wi, 2.3) * 0.28),
        wy + (hash2(k * 11.7 + wi, 5.9) - 0.5) * 0.08,
        Math.sin(a) * wr * (0.82 + hash2(k * 13.3 + wi, 4.1) * 0.28)
      );
      o.rotation.set(
        (hash2(k * 19.1 + wi, 6.7) - 0.5) * 0.4,
        hash2(k * 23.9 + wi, 8.3) * Math.PI * 2,
        (hash2(k * 29.3 + wi, 9.7) - 0.5) * 0.45
      );
      o.scale.set(1.28, 0.5, 1.28);
      o.updateMatrix();
      blob.applyMatrix4(o.matrix);
      nearTiers.push(blob);
    }
  }
  const tip = new THREE.ConeGeometry(0.17, 0.44, 7, 1).toNonIndexed();
  tip.translate(0, 1.4, 0);
  nearTiers.push(tip);

  const group = new THREE.Group();
  const canopy = new THREE.Mesh(
    paintPine(mergeGeometries(nearTiers)),
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.92,
      metalness: 0,
      vertexColors: true,
    })
  );
  canopy.castShadow = true;
  group.add(canopy);
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.14, 1.45, 7).translate(0, 0.72, 0),
    new THREE.MeshStandardMaterial({ color: 0x5a4632, roughness: 0.96, flatShading: true })
  );
  trunk.castShadow = true;
  group.add(trunk);
  group.scale.setScalar(6.15);
  group.userData.triangles = 0;
  group.traverse((o) => {
    if (o.isMesh) {
      group.userData.triangles += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3;
    }
  });
  return group;
}

/** assets.js 的 _deadTree，按同高放大到 7.2m */
function legacyDead() {
  const s = 7.2 / 4.2;
  const bark = new THREE.MeshStandardMaterial({ color: 0x2e2c27, roughness: 0.95, flatShading: true });
  const g = new THREE.Group();
  const H = 4.2 * s;
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * s, 0.46 * s, H, 6), bark);
  trunk.position.y = H / 2;
  trunk.castShadow = true;
  g.add(trunk);
  const n = 4 + Math.floor(s * 2);
  for (let i = 0; i < n; i++) {
    const L = (1.2 + ((i * 7) % 5) * 0.32) * s;
    const bgeo = new THREE.CylinderGeometry(0.03 * s, 0.12 * s, L, 5);
    bgeo.translate(0, L / 2, 0);
    const b = new THREE.Mesh(bgeo, bark);
    const a = i * 2.4;
    b.position.set(Math.cos(a) * 0.08 * s, H * (0.42 + (i % 3) * 0.17), Math.sin(a) * 0.08 * s);
    b.rotation.set(0, a, 0.72 + (i % 4) * 0.14);
    b.castShadow = true;
    g.add(b);
    const L2 = L * 0.55;
    const tgeo = new THREE.CylinderGeometry(0.012 * s, 0.05 * s, L2, 4);
    tgeo.translate(0, L2 / 2, 0);
    const twig = new THREE.Mesh(tgeo, bark);
    twig.position.y = L * 0.72;
    twig.rotation.z = (i % 2 ? 1 : -1) * 0.62;
    twig.rotation.y = i * 1.7;
    b.add(twig);
  }
  g.userData.triangles = 0;
  g.traverse((o) => {
    if (o.isMesh) {
      g.userData.triangles += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3;
    }
  });
  return g;
}

/** Beech GLB 没加载出来时的兜底：旧程序化阔叶（三段球冠） */
function legacyBroadleafFallback() {
  const g = new THREE.Group();
  const bark = new THREE.MeshStandardMaterial({ color: 0x5a4632, roughness: 0.96, flatShading: true });
  const leaf = new THREE.MeshStandardMaterial({ color: 0x3f6630, roughness: 0.92, flatShading: true });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.42, 4.4, 7), bark);
  trunk.position.y = 2.2;
  trunk.castShadow = true;
  g.add(trunk);
  const blobs = [
    [0, 5.4, 0, 2.0],
    [-1.5, 4.9, 0.7, 1.45],
    [1.5, 5.0, -0.6, 1.4],
  ];
  for (const [x, y, z, r] of blobs) {
    const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), leaf);
    b.position.set(x, y, z);
    b.scale.set(1.1, 0.85, 1.05);
    b.castShadow = true;
    g.add(b);
  }
  return g;
}

function groupFromParts(parts, shadow) {
  const g = new THREE.Group();
  for (const p of parts) {
    const m = new THREE.Mesh(p.geo, p.mat);
    m.applyMatrix4(p.matrix);
    m.castShadow = shadow;
    m.receiveShadow = false;
    g.add(m);
  }
  return g;
}

/* ------------------------------ 摆台 ------------------------------ */

const models = {
  pine: { old: legacyPine(), new: buildPine({ seed: 11, height: 10.2 }) },
  broadleaf: {
    old: legacyBroadleafFallback(),
    new: buildBroadleaf({ seed: 23, height: 8.6 }),
  },
  dead: { old: legacyDead(), new: buildDeadTree({ seed: 37, height: 7.2 }) },
};

for (const key of Object.keys(models)) {
  for (const which of ['old', 'new']) {
    const g = models[key][which];
    g.visible = false;
    stage.scene.add(g);
  }
}

const SHOTS = {
  pine: { cam: [10.5, 7.2, 14.5], target: [0, 5.4, 0], fov: 40 },
  broadleaf: { cam: [10, 6.3, 13], target: [0, 4.8, 0], fov: 42 },
  dead: { cam: [-9.5, 5.4, -12], target: [0, 3.9, 0], fov: 40 },
};

// 细节机位：只拍新模型，用来看针叶簇 / 叶簇透光 / 断口
const DETAILS = {
  pine: { cam: [3.4, 7.2, 5.2], target: [0, 6.5, 0], fov: 42 },
  broadleaf: { cam: [3.6, 5.8, 5.4], target: [0, 5.1, 0], fov: 44 },
  dead: { cam: [-3.4, 4.8, -4.8], target: [0, 4.1, 0], fov: 44 },
};

const DETAIL_LABELS = {
  pine: '松 · 轮生枝序 / 针叶簇',
  broadleaf: '阔叶 · 冠层 / 叶簇透光',
  dead: '枯木 · 分叉 / 断口',
};

const LABELS = {
  pine: ['旧：程序化球冠松（land.js near）', '新：轮生枝序 + 针叶簇（风动 / 透光）'],
  broadleaf: ['旧：Beech GLB（当前近景写实树）', '新：程序化冠层 + 叶簇（风动 / 透光）'],
  dead: ['旧：4.2m 圆柱分叉（assets.js）', '新：递归分叉 + 断口 / 劈裂 + 根盘'],
};

const TITLES = {
  pine: '松 · 近景 A/B',
  broadleaf: '阔叶 · 近景 A/B',
  dead: '枯木 · 近景 A/B',
};

function showOnly(group) {
  for (const key of Object.keys(models)) {
    models[key].old.visible = false;
    models[key].new.visible = false;
  }
  group.visible = true;
}

function aim(shot) {
  const cam = stage.camera;
  cam.position.set(shot.cam[0], shot.cam[1], shot.cam[2]);
  cam.lookAt(shot.target[0], shot.target[1], shot.target[2]);
  if (cam.fov !== shot.fov) {
    cam.fov = shot.fov;
    cam.updateProjectionMatrix();
  }
}

function frame(time) {
  updateTreeUniforms(time, stage.sunDir);
  stage.update(0, 0, 8, { x: 0, z: 0 }, null, 0.12);
  updateTreeUniforms(time, stage.sunDir);
  stage.render(0);
  return stage.renderer.domElement.toDataURL('image/png');
}

function renderModel(group, shot, time) {
  showOnly(group);
  aim(shot);
  return frame(time);
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

const FONT = '"Microsoft YaHei", "PingFang SC", sans-serif';

async function composePair(key, a, b) {
  const [ia, ib] = await Promise.all([loadImage(a), loadImage(b)]);
  const w = ia.width;
  const h = ia.height;
  const bar = 104;
  const c = document.createElement('canvas');
  c.width = w * 2;
  c.height = h + bar;
  const g = c.getContext('2d');
  g.fillStyle = '#0b1016';
  g.fillRect(0, 0, c.width, c.height);
  g.drawImage(ia, 0, bar);
  g.drawImage(ib, w, bar);
  g.fillStyle = 'rgba(255,255,255,0.32)';
  g.fillRect(w - 1, bar, 2, h);

  g.textBaseline = 'middle';
  g.font = `600 23px ${FONT}`;
  g.fillStyle = '#e8f2ff';
  g.fillText(`灵墟 · ${TITLES[key]}`, 22, 25);
  g.font = `400 16px ${FONT}`;
  g.fillStyle = 'rgba(180,200,218,0.85)';
  g.fillText('同一机位 · 同一光照 · 风相位 2.3s', 22, 51);

  g.font = `600 19px ${FONT}`;
  g.fillStyle = '#ffbd7a';
  g.fillText(LABELS[key][0], 22, bar - 19);
  g.fillStyle = '#8fe0a8';
  g.fillText(LABELS[key][1], w + 22, bar - 19);

  // 左上角标一个旧/新，缩略图也能分清
  g.font = `700 18px ${FONT}`;
  g.fillStyle = 'rgba(0,0,0,0.45)';
  g.fillRect(12, bar + 12, 52, 30);
  g.fillStyle = '#ffbd7a';
  g.fillText('旧', 26, bar + 28);
  g.fillStyle = 'rgba(0,0,0,0.45)';
  g.fillRect(w + 12, bar + 12, 52, 30);
  g.fillStyle = '#8fe0a8';
  g.fillText('新', w + 26, bar + 28);

  return c.toDataURL('image/png');
}

async function compare(key) {
  const shot = SHOTS[key];
  const t = 2.3;
  const a = renderModel(models[key].old, shot, t);
  const b = renderModel(models[key].new, shot, t);
  return composePair(key, a, b);
}

/** 风动帧条：近景同机位三个相位，缩到 50% 横排 */
async function windStrip(key) {
  const shot = DETAILS[key];
  const times = [1.4, 2.1, 2.8];
  const frames = [];
  for (const t of times) frames.push(await loadImage(renderModel(models[key].new, shot, t)));
  const scale = 0.5;
  const w = Math.round(frames[0].width * scale);
  const h = Math.round(frames[0].height * scale);
  const bar = 52;
  const c = document.createElement('canvas');
  c.width = w * frames.length;
  c.height = h + bar;
  const g = c.getContext('2d');
  g.fillStyle = '#0b1016';
  g.fillRect(0, 0, c.width, c.height);
  g.textBaseline = 'middle';
  g.font = `600 20px ${FONT}`;
  g.fillStyle = '#e8f2ff';
  g.fillText(`${TITLES[key]} · 近景风动相位（同机位）`, 18, 26);
  for (let i = 0; i < frames.length; i++) {
    g.drawImage(frames[i], i * w, bar, w, h);
    g.fillStyle = 'rgba(0,0,0,0.45)';
    g.fillRect(i * w + 10, bar + 10, 92, 26);
    g.fillStyle = '#cfe6ff';
    g.font = `500 15px ${FONT}`;
    g.fillText(`t=${times[i].toFixed(1)}s`, i * w + 20, bar + 23);
  }
  return c.toDataURL('image/png');
}

/** 细节三联：针叶簇 / 叶簇透光 / 断口，同光同相位，只拍新模型 */
async function detailSheet() {
  const keys = ['pine', 'broadleaf', 'dead'];
  const imgs = [];
  for (const key of keys) {
    showOnly(models[key].new);
    aim(DETAILS[key]);
    imgs.push(await loadImage(frame(2.3)));
  }
  const scale = 0.5;
  const w = Math.round(imgs[0].width * scale);
  const h = Math.round(imgs[0].height * scale);
  const bar = 44;
  const c = document.createElement('canvas');
  c.width = w * imgs.length;
  c.height = h + bar;
  const g = c.getContext('2d');
  g.fillStyle = '#0b1016';
  g.fillRect(0, 0, c.width, c.height);
  g.textBaseline = 'middle';
  for (let i = 0; i < imgs.length; i++) {
    g.drawImage(imgs[i], i * w, bar, w, h);
    g.font = `600 17px ${FONT}`;
    g.fillStyle = '#d9ecff';
    g.fillText(DETAIL_LABELS[keys[i]], i * w + 16, 22);
    if (i > 0) {
      g.fillStyle = 'rgba(255,255,255,0.28)';
      g.fillRect(i * w - 1, bar, 2, h);
    }
  }
  return c.toDataURL('image/png');
}

async function measure(key, frames = 120, which = 'new') {
  const shot = SHOTS[key];
  const model = models[key][which];
  showOnly(model);
  aim(shot);
  // 先跑热，等编译器/贴图上传稳住
  for (let i = 0; i < 60; i++) {
    await new Promise(requestAnimationFrame);
    updateTreeUniforms(1.2 + i * 0.016, stage.sunDir);
    stage.update(0, 0, 8, { x: 0, z: 0 }, null, 0.12);
    stage.render(0);
  }
  stage.renderer.info.autoReset = false;
  const samples = [];
  let prev = performance.now();
  for (let i = 0; i < frames; i++) {
    await new Promise(requestAnimationFrame);
    const now = performance.now();
    samples.push(now - prev);
    prev = now;
    updateTreeUniforms(2 + i / 60, stage.sunDir);
    stage.update(0, 0, 8, { x: 0, z: 0 }, null, 0.12);
    stage.renderer.info.reset();
    stage.render(0);
  }
  const calls = stage.renderer.info.render.calls;
  const tris = stage.renderer.info.render.triangles;
  const sorted = samples.slice().sort((a, b) => a - b);
  const mean = samples.reduce((a, b) => a + b, 0) / samples.length;
  const q = (p) => sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * p))];
  return {
    key,
    which,
    avgMs: +mean.toFixed(2),
    p50: +q(0.5).toFixed(2),
    p95: +q(0.95).toFixed(2),
    p99: +q(0.99).toFixed(2),
    max: +sorted[sorted.length - 1].toFixed(2),
    calls,
    triangles: tris,
    treeTriangles: model.userData.triangles,
  };
}

/* ------------------------------ 旧阔叶：Beech GLB ------------------------------ */

const lib = new AssetLibrary();
const ready = lib.preload(['beech']).then(() => {
  const parts = lib.get('beech');
  if (!parts || !parts.length) {
    console.warn('[lab] beech 未加载，沿用兜底旧阔叶');
    return true;
  }
  const raw = groupFromParts(parts, true);
  for (const p of parts) {
    for (const m of Array.isArray(p.mat) ? p.mat : [p.mat]) {
      if (m?.emissive) {
        m.emissive.set(0x284b1d);
        m.emissiveIntensity = 0.55;
      }
    }
  }
  const box = new THREE.Box3().setFromObject(raw);
  const size = new THREE.Vector3();
  box.getSize(size);
  const s = 9.0 / Math.max(1, size.y);
  raw.scale.setScalar(s);
  raw.position.y = -box.min.y * s;
  const holder = new THREE.Group();
  holder.add(raw);
  holder.visible = false;
  stage.scene.add(holder);
  models.broadleaf.old.visible = false;
  stage.scene.remove(models.broadleaf.old);
  models.broadleaf.old = holder;
  models.broadleaf.old.userData.triangles = 0;
  raw.traverse((o) => {
    if (o.isMesh) {
      models.broadleaf.old.userData.triangles +=
        (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3;
    }
  });
  console.info('[lab] beech 旧阔叶就位', models.broadleaf.old.userData.triangles);
  return true;
});

window.__lab = {
  stage,
  models,
  ready,
  compare,
  windStrip,
  detailSheet,
  measure,
  stats() {
    const out = {};
    for (const key of Object.keys(models)) {
      out[key] = {
        oldTris: models[key].old.userData.triangles || 0,
        newTris: models[key].new.userData.triangles || 0,
      };
    }
    return out;
  },
};
