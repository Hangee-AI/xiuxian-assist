import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const qs = new URLSearchParams(location.search);
const file = qs.get('m') || 'tower.glb';
const name = qs.get('n') || file.replace(/\.glb$/i, '');

const hud = document.getElementById('hud');
const stage = document.getElementById('stage');

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;
stage.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x14171c);

const camera = new THREE.PerspectiveCamera(38, innerWidth / innerHeight, 0.1, 4000);

// 三点光 + 环境
scene.add(new THREE.HemisphereLight(0xbcd2f0, 0x2a2a2c, 1.1));
const key = new THREE.DirectionalLight(0xffe9c9, 2.4);
key.position.set(4, 8, 6);
scene.add(key);
const rim = new THREE.DirectionalLight(0x8fb4e8, 1.2);
rim.position.set(-6, 3, -7);
scene.add(rim);

const grid = new THREE.GridHelper(40, 40, 0x2a3340, 0x1d242e);
grid.material.opacity = 0.55;
grid.material.transparent = true;
scene.add(grid);

const loader = new GLTFLoader();
let root = null;
let spin = 0.35;
const clock = new THREE.Clock();

loader.load('./assets/' + file, (gltf) => {
  const g = gltf.scene;
  // Z-up 修正
  const b0 = new THREE.Box3().setFromObject(g);
  const s0 = b0.getSize(new THREE.Vector3());
  if (s0.z > s0.y * 1.35) { g.rotation.x = -Math.PI / 2; g.updateMatrixWorld(true); }

  const box = new THREE.Box3().setFromObject(g);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  g.position.sub(center);
  g.position.y += size.y / 2;
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  const wrap = new THREE.Group();
  wrap.add(g);
  scene.add(wrap);
  root = wrap;

  let meshes = 0, verts = 0;
  g.traverse((o) => {
    if (o.isMesh) {
      meshes++;
      const pos = o.geometry?.attributes?.position;
      if (pos) verts += pos.count;
    }
  });
  const dist = Math.max(size.x, size.y, size.z) * 1.75;
  camera.position.set(dist * 0.72, Math.max(size.y * 0.62, 2), dist * 0.78);
  camera.lookAt(0, size.y * 0.42, 0);
  hud.innerHTML = `<b>${name}</b> · ${size.x.toFixed(2)} × ${size.y.toFixed(2)} × ${size.z.toFixed(2)} · ${meshes} mesh / ${verts.toLocaleString()} verts`;
  document.title = name;
  window.__ready = { size: [size.x, size.y, size.z], meshes, verts };
}, undefined, (e) => {
  hud.textContent = '加载失败：' + file + ' · ' + (e?.message || e);
});

function tick() {
  requestAnimationFrame(tick);
  const dt = clock.getDelta();
  if (root) {
    if (!qs.get('still')) root.rotation.y += dt * spin;
  }
  renderer.render(scene, camera);
}
tick();

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

addEventListener('keydown', (e) => {
  if (e.code === 'Space') spin = spin ? 0 : 0.35;
});
