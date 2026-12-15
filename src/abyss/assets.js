import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as skeletonClone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { loadGLTFWithRetry } from '../loader-utils.js';

const BASE = new URL('./assets/abyss/', location.href).href;

const FILES = {
  shade: 'shade.glb',
  sword: 'sword.glb',
  spider: 'spider.glb',
  boss: 'boss.glb',
  gate: 'gate.glb',
  pillar: 'pillar-a.glb',
  banner: 'banner.glb',
  stele: 'stele.glb',
  lantern: 'lantern.glb',
};

const cache = new Map();
let loading = null;

function prep(root) {
  root.traverse((o) => {
    if (!o.isMesh) return;
    o.frustumCulled = true;
    if (o.material) {
      const list = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of list) {
        m.envMapIntensity = 1;
        // 心渊很暗，给贴图一点自发光底，避免近处完全糊成黑块
        if (m.isMeshStandardMaterial && !m.emissiveMap) {
          m.emissive = new THREE.Color(0x0a0d12);
          m.emissiveIntensity = 0.55;
        }
      }
    }
  });
  return root;
}

export function loadAbyssModels(onProgress) {
  if (loading) return loading;
  const loader = new GLTFLoader();
  const entries = Object.entries(FILES);
  let done = 0;

  loading = Promise.all(
    entries.map(async ([key, file]) => {
      try {
        const gltf = await loadGLTFWithRetry(loader, BASE + file, { retries: 1, label: file });
        cache.set(key, prep(gltf.scene));
      } catch (e) {
        console.warn('[abyss] 模型加载失败：' + key, e);
      } finally {
        done += 1;
        if (onProgress) onProgress(done / entries.length);
      }
    })
  ).then(() => cache);

  return loading;
}

export function getModel(key) {
  const src = cache.get(key);
  if (!src) return null;
  /* 所有实例统一走 SkeletonUtils：带骨骼的角色不会串动作，静态道具也不会散出裸 clone。 */
  return skeletonClone(src);
}

export function hasModel(key) {
  return cache.has(key);
}

/** 取模型里第一块静态网格，供 InstancedMesh 复用；带骨骼的角色不走这里。 */
export function getModelMesh(key) {
  const root = cache.get(key);
  if (!root) return null;
  root.updateMatrixWorld(true);
  let src = null;
  root.traverse((o) => {
    if (src || !o.isMesh || o.isSkinnedMesh) return;
    const mm = Array.isArray(o.material) ? o.material[0] : o.material;
    if (mm) src = o;
  });
  if (!src) return null;
  const geometry = src.geometry.clone();
  geometry.applyMatrix4(src.matrixWorld);
  geometry.computeBoundingBox();
  const box = geometry.boundingBox;
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  geometry.translate(-center.x, -box.min.y, -center.z);
  const material = (Array.isArray(src.material) ? src.material[0] : src.material).clone();
  return { geometry, material, height: Math.max(0.001, size.y) };
}

/**
 * 把模型缩放到目标高度，水平居中，底面贴地。
 * 心渊所有资产约定：+Y 向上、正面 +Z、脚底/底面在 y=0。
 */
export function fitModel(root, targetHeight, { centerXZ = true, ground = true } = {}) {
  const box = new THREE.Box3().setFromObject(root);
  const size = box.getSize(new THREE.Vector3());
  const scale = targetHeight / Math.max(size.y, 1e-4);

  root.scale.setScalar(scale);
  root.updateMatrixWorld(true);

  const box2 = new THREE.Box3().setFromObject(root);
  const center = box2.getCenter(new THREE.Vector3());
  if (centerXZ) {
    root.position.x -= center.x;
    root.position.z -= center.z;
  }
  if (ground) root.position.y -= box2.min.y;
  root.updateMatrixWorld(true);

  return { scale, size: box2.getSize(new THREE.Vector3()) };
}
