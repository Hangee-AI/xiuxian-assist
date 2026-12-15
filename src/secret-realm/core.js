/* 灵墟 · 后山秘境引擎核心
 * ------------------------------------------------------------
 * 三张箱庭地图（雾林外径 / 药谷 / 剑冢崖）共用这一层：
 * 渲染、天光、雾、粒子、灵龛、敌人、水面和声音都从这里出。
 * 地图只负责「摆什么、摆在哪」，不碰渲染器和后期。
 */
import * as THREE from 'three';
export { THREE };
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { BokehPass } from 'three/examples/jsm/postprocessing/BokehPass.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { REALM_TIERS, realmTierAt } from '../render/quality.js';
import { SETTINGS_KEY } from '../save-keys.js';
import { AUDIO_SETTINGS_EVENT, audioLevels, createAudioBus } from '../audio-bus.js';
import { loadGLTFWithRetry } from '../loader-utils.js';

export const QUERY = new URLSearchParams(location.search);
export const LOW = QUERY.get('q') === 'low';
export const ASSET = window.__ASSET_BASE__ || './public/assets/';

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smoothstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
export function mulberry(seed) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}
export const rand = mulberry(20261130);

/* -------------------------------------------------------------------------- */
/* 渲染器与后期                                                               */
/* -------------------------------------------------------------------------- */

const stage = document.getElementById('stage');
export const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
/* ?dpr=0.6 只给截图/低端设备用：内部降分辨率，画布仍铺满窗口。 */
const DPR_CAP = Number(QUERY.get('dpr')) || 0;
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, DPR_CAP > 0 ? DPR_CAP : (LOW ? 1 : 1.6)));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.domElement.style.width = '100%';
renderer.domElement.style.height = '100%';
stage.appendChild(renderer.domElement);

export const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0xb9c8c4, 0.008);

export const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.08, 620);
camera.position.set(0, 4, 34);

export const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
export const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.18, 0.74, 0.88);
composer.addPass(bloom);
export const bokeh = LOW
  ? null
  : new BokehPass(scene, camera, { focus: 7.0, aperture: 0.00075, maxblur: 0.004 });
if (bokeh) composer.addPass(bokeh);
composer.addPass(new OutputPass());

/* 调色：每张图只换 uniform，不重建 shader。
 * 暗部偏冷、高光偏暖是底色；各图再叠一层自己的 tint。 */
export const grade = new ShaderPass({
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uVignette: { value: 0.32 },
    uGrain: { value: 0.018 },
    uTint: { value: new THREE.Color(0.0, 0.0, 0.0) },
    uSat: { value: 1.06 },
    uContrast: { value: 0.16 },
  },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uVignette;
    uniform float uGrain;
    uniform float uSat;
    uniform float uContrast;
    uniform vec3 uTint;
    varying vec2 vUv;
    float hash(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
    void main(){
      vec4 c = texture2D(tDiffuse, vUv);
      vec3 col = c.rgb;
      float l = dot(col, vec3(.299,.587,.114));
      col = mix(col, col*col*(3.0-2.0*col), uContrast);
      col += vec3(-.016,.004,.024) * (1.0-smoothstep(.06,.55,l));
      col += vec3(.046,.022,-.010) * smoothstep(.42,1.0,l);
      col = mix(vec3(l), col, uSat);
      col += uTint * (0.35 + 0.65 * (1.0 - smoothstep(.1,.8,l)));
      vec2 d = vUv-.5;
      col *= 1.0-dot(d,d)*.92*uVignette;
      col += (hash(vUv*vec2(1920.,1080.)+fract(uTime)*97.)-.5)*uGrain;
      gl_FragColor = vec4(col,c.a);
    }`,
});
composer.addPass(grade);

/* -------------------------------------------------------------------------- */
/* 天空与光                                                                   */
/* -------------------------------------------------------------------------- */

export const skyUniforms = {
  uTop: { value: new THREE.Color(0x1d2a38) },
  uMid: { value: new THREE.Color(0x4d6470) },
  uHorizon: { value: new THREE.Color(0xb9c3b4) },
  uSunDir: { value: new THREE.Vector3(-0.36, 0.2, -0.8).normalize() },
  uSunColor: { value: new THREE.Color(0xffd9a0) },
  uSunAmt: { value: 1 },
  uCloud: { value: 0.5 },
  uStars: { value: 0 },
  uTime: { value: 0 },
};

const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide,
  depthWrite: false,
  fog: false,
  uniforms: skyUniforms,
  vertexShader: 'varying vec3 vDir; void main(){ vDir=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
  fragmentShader: `
    varying vec3 vDir;
    uniform vec3 uTop; uniform vec3 uMid; uniform vec3 uHorizon;
    uniform vec3 uSunDir; uniform vec3 uSunColor;
    uniform float uSunAmt; uniform float uCloud; uniform float uStars; uniform float uTime;
    float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
    float noise(vec2 p){ vec2 i=floor(p); vec2 f=fract(p); vec2 u=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x), mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x), u.y); }
    float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<5;i++){ v+=a*noise(p); p*=2.03; a*=.5; } return v; }
    void main(){
      float h = clamp(vDir.y,-1.,1.);
      vec3 col = mix(uHorizon,uMid,smoothstep(-.06,.24,h));
      col = mix(col,uTop,smoothstep(.2,.86,h));
      vec3 sd = normalize(uSunDir);
      float sun = max(dot(normalize(vDir),sd),0.);
      col += uSunColor * pow(sun,380.) * 2.4 * uSunAmt;
      col += uSunColor * pow(sun,14.) * .2 * uSunAmt;
      vec2 q = vDir.xz / max(.18, vDir.y+.42);
      q = q*1.15 + vec2(uTime*.004, uTime*.002);
      float n = fbm(q*1.9);
      float cl = smoothstep(.52,.9,n) * smoothstep(.02,.26,vDir.y) * uCloud;
      vec3 cloudCol = mix(vec3(.26,.30,.32), vec3(.58,.58,.54), smoothstep(.52,.95,n));
      col = mix(col, cloudCol, cl*0.62);
      float st = step(.9992, hash(floor(vDir.xz*900.))) * smoothstep(.5,.88,h) * uStars;
      col += vec3(st);
      gl_FragColor = vec4(col,1.);
    }`,
});
scene.add(new THREE.Mesh(new THREE.SphereGeometry(520, 48, 28), skyMat));

/* PMREM 环境贴图：天空球单独放一个「探针场景」里烘成 cubeUV。
   不直接用 scene 烘——scene 里还有地形、道具和雾，会把天空一起烘进去。
   球半径 10 即可，shader 只吃方向，不关心半径。 */
const skyProbeScene = new THREE.Scene();
skyProbeScene.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 20), skyMat));
const pmrem = new THREE.PMREMGenerator(renderer);
let envRT = null;
let envIntensity = 1;
export function bakeSkyEnvironment() {
  const rt = pmrem.fromScene(skyProbeScene, 0.04, 0.1, 100, { size: 256 });
  const old = envRT;
  envRT = rt;
  scene.environment = rt.texture;
  if (old && old !== rt) old.dispose();
  return rt;
}
bakeSkyEnvironment();

export const sun = new THREE.DirectionalLight(0xffe0b0, 3.0);
sun.position.set(-60, 46, -70);
sun.castShadow = true;
sun.shadow.mapSize.set(LOW ? 1024 : 2048, LOW ? 1024 : 2048);
sun.shadow.camera.left = -70;
sun.shadow.camera.right = 70;
sun.shadow.camera.top = 70;
sun.shadow.camera.bottom = -70;
sun.shadow.camera.near = 8;
sun.shadow.camera.far = 260;
sun.shadow.bias = -0.0006;
sun.shadow.normalBias = 0.024;
scene.add(sun);
scene.add(sun.target);

/* 阴影相机跟着玩家走：不然走远了会撞上阴影边界，地上出现一条硬线。 */
const SUN_DIR_TMP = new THREE.Vector3();
export function sunFollow(x, z) {
  SUN_DIR_TMP.copy(sun.position).normalize();
  sun.target.position.set(x, 0, z);
  sun.position.set(x + SUN_DIR_TMP.x * 120, SUN_DIR_TMP.y * 120, z + SUN_DIR_TMP.z * 120);
  sun.target.updateMatrixWorld();
}

export const hemi = new THREE.HemisphereLight(0xa8c6d8, 0x3c4436, 0.85);
scene.add(hemi);
export const fillLight = new THREE.DirectionalLight(0xa8c0dc, 0.5);
fillLight.position.set(40, 30, 60);
scene.add(fillLight);

/* 贴着镜头的弱补光：夜里把近处的地面纹理和法线照出来，
   不然暗部只剩一团糊。不投影，强度很低。 */
export const camFill = new THREE.DirectionalLight(0xb4c4c6, 0.92);
camFill.castShadow = false;
scene.add(camFill);
scene.add(camFill.target);
export const ambient = new THREE.AmbientLight(0x5c6a78, 0.4);
scene.add(ambient);

/* 提前建一遍雾的扰动量，避免各图重复写。 */
let envCache = null;
export function setEnvironment(env) {
  envCache = env;
  /* envMapIntensity：雾林 1.0 / 药谷 0.9 / 剑冢 1.1（心渊 0.5 在 abyss 引擎，不在本目录） */
  envIntensity = env.envMapIntensity ?? 1;
  if (env.fog) {
    scene.fog.color.set(env.fog.color);
    scene.fog.density = env.fog.density;
    if (env.fog.near !== undefined && scene.fog.isFog) {
      scene.fog.near = env.fog.near;
      scene.fog.far = env.fog.far;
    }
  }
  const s = env.sky || {};
  if (s.top !== undefined) skyUniforms.uTop.value.set(s.top);
  if (s.mid !== undefined) skyUniforms.uMid.value.set(s.mid);
  if (s.horizon !== undefined) skyUniforms.uHorizon.value.set(s.horizon);
  if (s.sunDir) skyUniforms.uSunDir.value.copy(s.sunDir).normalize();
  if (s.sunColor !== undefined) skyUniforms.uSunColor.value.set(s.sunColor);
  if (s.sunAmt !== undefined) skyUniforms.uSunAmt.value = s.sunAmt;
  if (s.cloud !== undefined) skyUniforms.uCloud.value = s.cloud;
  if (s.stars !== undefined) skyUniforms.uStars.value = s.stars;
  const L = env.light || {};
  if (L.sunDir) sun.position.copy(L.sunDir).multiplyScalar(120);
  if (L.sunColor !== undefined) sun.color.set(L.sunColor);
  if (L.sunInt !== undefined) sun.intensity = L.sunInt;
  if (L.hemiSky !== undefined) hemi.color.set(L.hemiSky);
  if (L.hemiGround !== undefined) hemi.groundColor.set(L.hemiGround);
  if (L.hemiInt !== undefined) hemi.intensity = L.hemiInt;
  if (L.fillColor !== undefined) fillLight.color.set(L.fillColor);
  if (L.fillInt !== undefined) fillLight.intensity = L.fillInt;
  if (env.exposure !== undefined) renderer.toneMappingExposure = env.exposure;
  const b = env.bloom || {};
  bloom.strength = b.strength ?? 0.18;
  if (b.radius !== undefined) bloom.radius = b.radius;
  if (b.threshold !== undefined) bloom.threshold = b.threshold;
  const g = env.grade || {};
  if (g.tint) grade.uniforms.uTint.value.set(g.tint);
  if (g.sat !== undefined) grade.uniforms.uSat.value = g.sat;
  if (g.vignette !== undefined) grade.uniforms.uVignette.value = g.vignette;
  if (g.grain !== undefined) grade.uniforms.uGrain.value = g.grain;
  if (g.contrast !== undefined) grade.uniforms.uContrast.value = g.contrast;
  /* 天空换色后必须重烘一次 PMREM，否则金属反射的仍是上一张图的天空。 */
  bakeSkyEnvironment();
}

/* 环境贴图强度是逐材质的；换图后材质会重建，所以在地图 build 完再扫一遍。 */
export function applyEnvIntensity(root = scene) {
  root.traverse((o) => {
    if (!o.isMesh) return;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    mats.forEach((m) => {
      if (m && typeof m.envMapIntensity === 'number') m.envMapIntensity = envIntensity;
    });
  });
}

/* S-1 验收用：metalness=1 的测试球。?metal 自动放一个，也可从调试口手动加。 */
export function addMetalTestBall(x = 2.4, y = 2.2, z = 27) {
  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(1.1, 48, 32),
    new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: 0.06 })
  );
  ball.position.set(x, y, z);
  ball.name = 'metal-test-ball';
  scene.add(ball);
  return ball;
}
if (QUERY.get('metal') !== null) addMetalTestBall();

/* -------------------------------------------------------------------------- */
/* 贴图与小工具                                                               */
/* -------------------------------------------------------------------------- */

const manager = new THREE.LoadingManager();
const gltfLoader = new GLTFLoader(manager);
const texLoader = new THREE.TextureLoader(manager);
const gltfCache = new Map();
const texCache = new Map();
const missingAssets = new Set();
export function getMissingAssets() {
  return [...missingAssets].sort();
}

/* 缺资产时的统一占位物：一根带琥珀色顶带的低模石桩。
   所有 GLB 失败都返回同一种 gltf 结构，地图代码不用再判空。 */
let _placeholderTex = null;
let _placeholderGeo = null;
function placeholderTexture() {
  if (_placeholderTex) return _placeholderTex;
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#6d7266';
  g.fillRect(0, 0, 64, 128);
  for (let i = 0; i < 90; i++) {
    const x = (i * 37) % 64;
    const y = (i * 53) % 128;
    const v = 92 + ((i * 29) % 34);
    g.fillStyle = `rgba(${v},${v + 4},${v},.3)`;
    g.fillRect(x, y, 3 + (i % 5), 1 + (i % 3));
  }
  g.fillStyle = 'rgba(26,30,26,.3)';
  for (let y = 26; y < 128; y += 19) g.fillRect(0, y, 64, 2);
  g.fillStyle = '#b98f48';
  g.fillRect(0, 14, 64, 5);
  g.fillStyle = 'rgba(255,214,146,.6)';
  g.fillRect(0, 15, 64, 1);
  _placeholderTex = new THREE.CanvasTexture(c);
  _placeholderTex.colorSpace = THREE.SRGBColorSpace;
  _placeholderTex.wrapS = _placeholderTex.wrapT = THREE.RepeatWrapping;
  _placeholderTex.anisotropy = 4;
  return _placeholderTex;
}
function placeholderAsset(rel) {
  if (!_placeholderGeo) {
    _placeholderGeo = new THREE.CylinderGeometry(0.10, 0.22, 1, 4, 1, false);
    _placeholderGeo.translate(0, 0.5, 0);
    _placeholderGeo.rotateY(Math.PI / 4);
  }
  const mat = new THREE.MeshStandardMaterial({
    map: placeholderTexture(),
    roughness: .92,
    metalness: .02,
    flatShading: true,
    emissive: 0x221a0c,
    emissiveIntensity: .35,
  });
  const group = new THREE.Group();
  group.name = 'placeholder';
  const mesh = new THREE.Mesh(_placeholderGeo, mat);
  mesh.name = 'placeholder-body';
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  group.userData.placeholder = true;
  group.userData.missing = rel;
  return { scene: group, animations: [], userData: { placeholder: true, file: rel } };
}

export function loadGLTF(rel) {
  if (!gltfCache.has(rel)) {
    gltfCache.set(rel, loadGLTFWithRetry(gltfLoader, ASSET + rel, { retries: 1, label: rel }).catch((e) => {
      missingAssets.add(rel);
      console.warn('[realm] gltf missing → placeholder', rel, e?.message || e);
      return placeholderAsset(rel);
    }));
  }
  return gltfCache.get(rel);
}
export function loadTex(rel) {
  if (!texCache.has(rel)) {
    texCache.set(rel, texLoader.loadAsync(ASSET + rel).catch(() => null));
  }
  return texCache.get(rel);
}

/* 地表三层材质：土 / 草 / 岩。
   三张图共用这一套贴图，靠顶点遮罩和世界坐标采样拉开差别。 */
let groundTexPromise = null;
function prepGroundTex(t, srgb) {
  if (!t) return null;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  t.userData.shared = true;
  t.needsUpdate = true;
  return t;
}
export function makeWetStoneMaterial(color = 0x5f675c) {
  const m = new THREE.MeshPhysicalMaterial({
    color, roughness: .36, metalness: .05, envMapIntensity: 1.55,
    clearcoat: .85, clearcoatRoughness: .12,
  });
  m.userData.wetStone = true;
  return m;
}
const FLAT_NRM = (() => {
  const d = new Uint8Array([128, 128, 255, 255]);
  const t = new THREE.DataTexture(d, 1, 1);
  t.needsUpdate = true;
  return t;
})();
const WHITE_ORM = (() => {
  const d = new Uint8Array([255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 1, 1);
  t.needsUpdate = true;
  return t;
})();
export function loadGroundTextures() {
  if (!groundTexPromise) {
    groundTexPromise = Promise.all([
      loadTex('mega/Forest_Floor-95f47239/Textures/T_ubyjceikw_2K_B.png'),
      loadTex('mega/Forest_Floor-95f47239/Textures/T_ubyjceikw_2K_N.png'),
      loadTex('mega/Forest_Floor-95f47239/Textures/T_ubyjceikw_2K_ORM.png'),
      loadTex('mega/Grass-2f4c8d27/Textures/T_pe1jvwp0_2K_B.png'),
      loadTex('mega/Grass-2f4c8d27/Textures/T_pe1jvwp0_2K_N.png'),
      loadTex('mega/Granite_Rock_Face-6896fe23/Textures/T_vissbgb_2K_B.png'),
      loadTex('mega/Granite_Rock_Face-6896fe23/Textures/T_vissbgb_2K_N.png'),
      loadTex('mega/Granite_Rock_Face-6896fe23/Textures/T_vissbgb_2K_ORM.png'),
    ]).then(([soil, soilN, soilO, grass, grassN, rock, rockN, rockO]) => ({
      soil: prepGroundTex(soil, true) || FLAT_NRM,
      soilN: prepGroundTex(soilN, false) || FLAT_NRM,
      soilORM: prepGroundTex(soilO, false) || WHITE_ORM,
      grass: prepGroundTex(grass, true) || FLAT_NRM,
      grassN: prepGroundTex(grassN, false) || FLAT_NRM,
      rock: prepGroundTex(rock, true) || FLAT_NRM,
      rockN: prepGroundTex(rockN, false) || FLAT_NRM,
      rockORM: prepGroundTex(rockO, false) || WHITE_ORM,
    }));
  }
  return groundTexPromise;
}

export function makeRadialTexture(inner, outer, size = 128) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gr.addColorStop(0, inner);
  gr.addColorStop(1, outer);
  g.fillStyle = gr;
  g.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const glowTex = makeRadialTexture('rgba(255,236,190,1)', 'rgba(255,140,50,0)', 128);
export const mistTex = makeRadialTexture('rgba(214,230,232,.30)', 'rgba(214,230,232,0)', 256);
export const dustTex = makeRadialTexture('rgba(255,255,255,.9)', 'rgba(255,255,255,0)', 32);
[glowTex, mistTex, dustTex].forEach((t) => { t.userData.shared = true; });

function makeCloudTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const g = c.getContext('2d');
  const puffs = [
    [.16, .60, .20], [.28, .48, .24], [.42, .54, .29], [.56, .44, .25],
    [.70, .55, .27], [.84, .60, .19], [.36, .66, .18], [.60, .65, .20],
  ];
  for (const [x, y, r] of puffs) {
    const px = x * c.width;
    const py = y * c.height;
    const rr = r * c.width;
    const gr = g.createRadialGradient(px, py, 0, px, py, rr);
    gr.addColorStop(0, 'rgba(255,255,255,.92)');
    gr.addColorStop(.55, 'rgba(248,252,255,.62)');
    gr.addColorStop(1, 'rgba(232,242,252,0)');
    g.fillStyle = gr;
    g.fillRect(px - rr, py - rr, rr * 2, rr * 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
export const cloudTex = makeCloudTexture();
cloudTex.userData.shared = true;

let stoneTex = null;
export function getStoneTexture() {
  if (stoneTex) return stoneTex;
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#8d8b80';
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2200; i++) {
    const v = 110 + Math.floor(Math.random() * 110);
    g.fillStyle = `rgba(${v},${v - 5},${v - 16},${0.05 + Math.random() * 0.18})`;
    const s = 1 + Math.random() * 7;
    g.fillRect(Math.random() * 256, Math.random() * 256, s, s);
  }
  stoneTex = new THREE.CanvasTexture(c);
  stoneTex.wrapS = stoneTex.wrapT = THREE.RepeatWrapping;
  stoneTex.colorSpace = THREE.SRGBColorSpace;
  stoneTex.userData.shared = true;
  return stoneTex;
}

export function prep(root, cast = true, receive = true) {
  root.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = cast;
    o.receiveShadow = receive;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    mats.forEach((m) => {
      if (!m) return;
      m.side = THREE.DoubleSide;
      if (m.map) m.map.anisotropy = renderer.capabilities.getMaxAnisotropy();
      if ('roughness' in m) m.roughness = Math.max(0.58, m.roughness ?? 0.8);
      if ('metalness' in m) m.metalness = Math.min(0.18, m.metalness ?? 0);
    });
  });
  return root;
}

const _sizeTmp = new THREE.Vector3();
const _bbTmp = new THREE.Box3();
/* 有些扫描模型自带一块上万单位的地面/背景板（网格名通常就叫 Plane）。
 * 直接拿来摆景会变成一张盖住整张地图的巨板——统一剔掉。 */
export function sanitizeModel(root) {
  if (!root) return root;
  root.updateMatrixWorld(true);
  const rm = [];
  root.traverse((o) => {
    if (!o.isMesh || !o.geometry) return;
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
    o.geometry.boundingBox.getSize(_sizeTmp);
    const localMax = Math.max(_sizeTmp.x, _sizeTmp.y, _sizeTmp.z);
    _bbTmp.setFromObject(o);
    _bbTmp.getSize(_sizeTmp);
    const worldMax = Math.max(_sizeTmp.x, _sizeTmp.y, _sizeTmp.z);
    const worldMin = Math.min(_sizeTmp.x, _sizeTmp.y, _sizeTmp.z);
    const namedPlane = /^plane$/i.test(o.name || '');
    const siblings = o.parent ? o.parent.children.filter((c) => c.isMesh).length : 1;
    if (
      (namedPlane && siblings > 1) ||
      (worldMax > 1500 && worldMin < worldMax * .05) ||
      (localMax > 1500 && worldMax > 1500 && worldMin < worldMax * .05)
    ) {
      rm.push(o);
    }
  });
  rm.forEach((o) => { if (o.parent) o.parent.remove(o); });
  return root;
}

export function fitHeight(source, height, uniqueMaterials = false) {
  if (!source) return new THREE.Group();
  const inner = source.isObject3D ? source.clone(true) : source;
  sanitizeModel(inner);
  if (uniqueMaterials) {
    inner.traverse((o) => {
      if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map((m) => m.clone()) : o.material.clone();
    });
  }
  const box = new THREE.Box3().setFromObject(inner);
  const size = box.getSize(new THREE.Vector3());
  const s = height / Math.max(0.001, size.y);
  inner.scale.setScalar(s);
  inner.updateMatrixWorld(true);
  const box2 = new THREE.Box3().setFromObject(inner);
  const holder = new THREE.Group();
  inner.position.y -= box2.min.y;
  holder.add(inner);
  return holder;
}

/* 石头这类扫描件常常“横向很宽、纵向很矮”。
   只按高度缩放，一块岩台缩到 2 米高仍有十几米宽，架在坡上就是悬空石板。
   这里再限一次横向尺寸，保证它落在脚下那一小块地上。 */
export function fitGround(source, height, maxWidth = 3.0) {
  const holder = fitHeight(source, height);
  const box = new THREE.Box3().setFromObject(holder);
  const size = box.getSize(new THREE.Vector3());
  const w = Math.max(size.x, size.z);
  if (w > maxWidth) holder.scale.multiplyScalar(maxWidth / w);
  holder.updateMatrixWorld(true);
  const b2 = new THREE.Box3().setFromObject(holder);
  holder.position.y -= b2.min.y;
  return holder;
}

export function tintObject(root, { color, emissive, emissiveIntensity, opacity } = {}) {
  root.traverse((o) => {
    if (!o.isMesh) return;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    mats.forEach((m) => {
      if (!m) return;
      if (color && m.color) m.color.set(color);
      if (emissive && m.emissive) m.emissive.set(emissive);
      if (emissiveIntensity !== undefined && m.emissive) m.emissiveIntensity = emissiveIntensity;
      if (opacity !== undefined) {
        m.transparent = opacity < 1;
        m.opacity = opacity;
      }
    });
  });
}

/* 风：给 InstancedMesh / 普通 Mesh 的标准材质加顶点摆动。 */
const windUniform = { value: 0 };
export function windify(mat, { amp = 0.06, speed = 1.6, heightRef = 6 } = {}) {
  if (!mat || mat.userData.windified) return mat;
  mat.userData.windified = true;
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (shader, r) => {
    if (prev) prev(shader, r);
    shader.uniforms.uWindTime = windUniform;
    shader.uniforms.uWindAmp = { value: amp };
    shader.uniforms.uWindSpeed = { value: speed };
    shader.vertexShader = 'uniform float uWindTime; uniform float uWindAmp; uniform float uWindSpeed;\n' + shader.vertexShader;
    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
      #include <begin_vertex>
      #ifdef USE_INSTANCING
        vec3 wOrigin = (modelMatrix * instanceMatrix * vec4(0.0,0.0,0.0,1.0)).xyz;
      #else
        vec3 wOrigin = (modelMatrix * vec4(0.0,0.0,0.0,1.0)).xyz;
      #endif
      float hf = clamp(position.y / ${Math.max(0.01, heightRef).toFixed(2)}, 0.0, 1.0);
      float sw1 = sin(uWindTime * uWindSpeed + wOrigin.x * .32 + wOrigin.z * .27);
      float sw2 = sin(uWindTime * uWindSpeed * 1.7 + wOrigin.z * .51 + wOrigin.x * .2);
      transformed.x += (sw1 * .72 + sw2 * .28) * uWindAmp * hf;
      transformed.z += (sw2 * .52) * uWindAmp * hf;
      `
    );
  };
  mat.needsUpdate = true;
  return mat;
}
export function windTime(t) { windUniform.value = t; }

/* -------------------------------------------------------------------------- */
/* 世界状态                                                                   */
/* -------------------------------------------------------------------------- */

export const world = {
  mapId: '',
  group: new THREE.Group(),
  colliders: [],
  interactables: [],
  updaters: [],
  shrines: [],
  enemies: [],
  props: [],
  lanternLights: [],
  textures: [],
  groundHeight: () => 0,
  bounds: null,
  mapUpdate: null,
  exits: [],
  disposables: [],
};
scene.add(world.group);

export function beginWorld(mapId) {
  world.mapId = mapId;
  world.colliders.length = 0;
  world.interactables.length = 0;
  world.updaters.length = 0;
  world.shrines.length = 0;
  world.enemies.length = 0;
  world.props.length = 0;
  world.lanternLights.length = 0;
  world.textures.length = 0;
  world.exits.length = 0;
  world.disposables.length = 0;
  world.mapUpdate = null;
}

export function endWorld() {
  const g = world.group;
  g.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    const mats = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
    mats.forEach((m) => {
      if (!m) return;
      if (m.map && !m.map.userData.shared) m.map.dispose();
      m.dispose();
    });
  });
  g.clear();
  _shaftMeshes.length = 0;
  world.textures.forEach((t) => { try { t.dispose(); } catch {} });
  world.textures.length = 0;
  world.disposables.forEach((d) => { try { d.dispose ? d.dispose() : d(); } catch {} });
  world.disposables.length = 0;
  world.colliders.length = 0;
  world.interactables.length = 0;
  world.updaters.length = 0;
  world.shrines.length = 0;
  world.enemies.length = 0;
  world.props.length = 0;
  world.lanternLights.length = 0;
  world.exits.length = 0;
  world.mapUpdate = null;
  /* 石灯、岩石的合并几何挂在 world.group 里，会被上面统一 dispose，缓存必须一起清 */
  if (lanternKit?.mat) {
    lanternKit.mat.map?.dispose();
    lanternKit.mat.dispose();
  }
  lanternKit = null;
  rockGeos = null;
  rockMat = null;
  /* 贴花材质是跨道具共享的，上面的遍历已经 dispose 过；这里只清引用，防止下张图用到旧材质。 */
  decalSet = null;
}

export function addUpdater(fn) { world.updaters.push(fn); }
export function addCollider(c) { world.colliders.push(c); }
export function addInteractable(it) { world.interactables.push(it); }

/* -------------------------------------------------------------------------- */
/* 地形                                                                       */
/* -------------------------------------------------------------------------- */

export function buildTerrain({
  width = 160, depth = 240, segX = 140, segZ = 200, centerZ = -60,
  height, colorize, mapTex = null, normalTex = null, repeat = [14, 20], roughness = 0.9,
  ground = null, mask = null, bright = 1.28, ao = 0,
} = {}) {
  const geo = new THREE.PlaneGeometry(width, depth, segX, segZ);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  const colors = [];
  const color = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i) + centerZ;
    pos.setY(i, height(x, z));
    colorize(x, z, pos.getY(i), color);
    /* 大尺度色斑：打断贴图重复感，让地面有“这一片湿、那一片干”的变化。 */
    const macro = .88 + .24
      * (.5 + .5 * Math.sin(x * .061 + z * .043))
      * (.5 + .5 * Math.cos(x * .027 - z * .052));
    color.multiplyScalar(macro);
    colors.push(color.r, color.g, color.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();

  const useGround = !!(ground && ground.soil && ground.grass && ground.rock);
  if (useGround) {
    const nrm = geo.attributes.normal;
    const arr = [];
    const m = new THREE.Vector4();
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i) + centerZ;
      const slope = 1 - Math.max(0, Math.min(1, nrm.getY(i)));
      if (mask) {
        mask(x, z, pos.getY(i), slope, m);
      } else {
        const rock = smoothstep(.18, .58, slope);
        m.set(0, 1 - rock, rock, 0);
      }
      const sum = m.x + m.y + m.z;
      const inv = sum > .0001 ? 1 / sum : 1;
      arr.push(m.x * inv, m.y * inv, m.z * inv, clamp(m.w, 0, 1));
    }
    geo.setAttribute('aMask', new THREE.Float32BufferAttribute(arr, 4));
  }

  /* 地形烘焙 AO：沿六个方位探地平线，把坑底、坡脚、台地根部压暗。
     阴影贴图只管直射光，间接光全亮着，地形就永远像一块塑料板。 */
  if (useGround && ao <= 0) {
    /* 没开 AO 的图也要给一条全白的属性，否则默认值会把地面压暗 */
    geo.setAttribute('aAO', new THREE.Float32BufferAttribute(
      new Float32Array(pos.count).fill(1), 1));
  }
  if (useGround && ao > 0) {
    const nx = segX + 1;
    const nz = segZ + 1;
    const cx = Math.ceil(nx / 2);
    const cz = Math.ceil(nz / 2);
    const coarse = new Float32Array(cx * cz);
    const dirs = 6;
    const radii = [1.6, 3.8, 7.5, 13.0];
    for (let cj = 0; cj < cz; cj++) {
      for (let ci = 0; ci < cx; ci++) {
        const i = Math.min(nx - 1, ci * 2);
        const j = Math.min(nz - 1, cj * 2);
        const idx = j * nx + i;
        const x = pos.getX(idx);
        const z = pos.getZ(idx) + centerZ;
        const h = pos.getY(idx);
        let occ = 0;
        for (let a = 0; a < dirs; a++) {
          const ang = (a / dirs) * Math.PI * 2;
          const dx = Math.cos(ang);
          const dz = Math.sin(ang);
          let maxS = 0;
          for (let s = 0; s < radii.length; s++) {
            const r = radii[s];
            const sl = (height(x + dx * r, z + dz * r) - h) / r;
            if (sl > maxS) maxS = sl;
          }
          occ += Math.min(1.3, Math.max(0, maxS)) / 1.3;
        }
        coarse[cj * cx + ci] = 1 - (occ / dirs) * ao;
      }
    }
    const aoArr = new Float32Array(pos.count);
    for (let j = 0; j < nz; j++) {
      for (let i = 0; i < nx; i++) {
        const fx = i * .5, fz = j * .5;
        const c0 = Math.max(0, Math.min(cx - 1, Math.floor(fx)));
        const c1 = Math.max(0, Math.min(cx - 1, c0 + 1));
        const d0 = Math.max(0, Math.min(cz - 1, Math.floor(fz)));
        const d1 = Math.max(0, Math.min(cz - 1, d0 + 1));
        const tx = fx - c0;
        const tz = fz - d0;
        const v00 = coarse[d0 * cx + c0];
        const v10 = coarse[d0 * cx + c1];
        const v01 = coarse[d1 * cx + c0];
        const v11 = coarse[d1 * cx + c1];
        aoArr[j * nx + i] = (v00 * (1 - tx) + v10 * tx) * (1 - tz)
          + (v01 * (1 - tx) + v11 * tx) * tz;
      }
    }
    geo.setAttribute('aAO', new THREE.Float32BufferAttribute(aoArr, 1));
  }

  let mat;
  if (useGround) {
    mat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness,
      metalness: 0,
    });
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.tSoil = { value: ground.soil };
      shader.uniforms.tGrass = { value: ground.grass };
      shader.uniforms.tRock = { value: ground.rock };
      shader.uniforms.tSoilN = { value: ground.soilN };
      shader.uniforms.tGrassN = { value: ground.grassN };
      shader.uniforms.tRockN = { value: ground.rockN };
      shader.uniforms.tSoilO = { value: ground.soilORM };
      shader.uniforms.tRockO = { value: ground.rockORM };
      shader.uniforms.uGroundBright = { value: bright };
      shader.uniforms.uGroundRough = { value: roughness };
      shader.vertexShader = 'attribute vec4 aMask;\nattribute float aAO;\nvarying vec4 vTMask;\nvarying float vTAO;\nvarying vec3 vTWPos;\nvarying vec3 vTNW;\n' + shader.vertexShader;
      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         vTMask = aMask;
         vTAO = aAO;
         vTWPos = (modelMatrix * vec4(position, 1.0)).xyz;
         vTNW = normalize(mat3(modelMatrix) * normal);`
      );
      shader.fragmentShader = 'varying vec4 vTMask;\nvarying float vTAO;\nvarying vec3 vTWPos;\nvarying vec3 vTNW;\n'
        + 'uniform sampler2D tSoil;\nuniform sampler2D tGrass;\nuniform sampler2D tRock;\n'
        + 'uniform sampler2D tSoilN;\nuniform sampler2D tGrassN;\nuniform sampler2D tRockN;\n'
        + 'uniform sampler2D tSoilO;\nuniform sampler2D tRockO;\n'
        + 'uniform float uGroundBright;\nuniform float uGroundRough;\n'
        + shader.fragmentShader;
      /* 贴图本身已经是 sRGB 解码后的线性值，这里绝不能再 pow 一次，
         否则地面会被压成近黑（之前“地面没质感”的主因）。 */
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
        vec2 wuv = vTWPos.xz;
        vec3 gN = normalize(vTNW);
        float camDist = length(cameraPosition - vTWPos);
        float midF = 1.0 - smoothstep(30.0, 95.0, camDist);
        float nearF = 1.0 - smoothstep(4.5, 16.0, camDist);

        /* 遮罩用低频噪声打散：草地边缘不能是一条整齐的弧线 */
        float blotchA = texture2D(tSoil, wuv * 0.0092 + 11.3).g;
        float blotchB = texture2D(tGrass, wuv * 0.031 + 3.7).r;
        vec3 msk = vec3(vTMask.x, vTMask.y, vTMask.z);
        msk.y = clamp(msk.y + (blotchA - 0.48) * 0.55 + (blotchB - 0.5) * 0.3, 0.0, 1.0);
        msk.x = max(0.06, 1.0 - msk.y - msk.z);
        msk /= max(0.0001, msk.x + msk.y + msk.z);
        float wet = clamp(vTMask.w, 0.0, 1.0);

        /* 土：主层 + 中景细节 + 近景细节，三档叠出颗粒 */
        vec2 suv = wuv * 0.17;
        vec3 soilC = texture2D(tSoil, suv).rgb;
        float dSoil = dot(texture2D(tSoil, suv * 3.3).rgb, vec3(0.333));
        soilC *= mix(1.0, 0.55 + dSoil * 1.5, 0.6 * midF);
        float dSoil2 = dot(texture2D(tSoil, suv * 9.7).rgb, vec3(0.333));
        soilC *= mix(1.0, 0.62 + dSoil2 * 1.25, 0.45 * nearF);

        /* 草：草贴图本身很暗，提亮一档再压低饱和，夜里才像苔草不像荧光绿 */
        vec2 guv = wuv * 0.21;
        vec3 grassC = texture2D(tGrass, guv).rgb;
        float dGrass = dot(texture2D(tGrass, guv * 2.9).rgb, vec3(0.333));
        grassC *= mix(1.0, 0.6 + dGrass * 1.35, 0.55 * midF);
        float grassLum = dot(grassC, vec3(0.299, 0.587, 0.114));
        grassC = mix(vec3(grassLum), grassC, 0.8) * vec3(1.22, 1.34, 0.9);

        /* 岩：三平面投影，坡面不会把贴图拉成竖条 */
        vec3 bw = pow(abs(gN), vec3(4.0));
        bw /= max(0.0001, bw.x + bw.y + bw.z);
        vec2 ruvT = wuv * 0.15;
        vec2 ruvX = vTWPos.zy * 0.15;
        vec2 ruvZ = vTWPos.xy * 0.15;
        vec3 rockC = texture2D(tRock, ruvT).rgb * bw.y
                   + texture2D(tRock, ruvX).rgb * bw.x
                   + texture2D(tRock, ruvZ).rgb * bw.z;

        vec3 albedo = soilC * msk.x + grassC * msk.y + rockC * msk.z;

        /* 大尺度：这一片干、那一片苔，打断贴图重复 */
        float macroA = texture2D(tSoil, wuv * 0.0036 + 5.1).b;
        float macroB = texture2D(tGrass, wuv * 0.0052 + 1.9).g;
        albedo *= mix(0.74, 1.24, macroA);
        albedo = mix(albedo, albedo * vec3(1.18, 1.06, 0.82), smoothstep(0.42, 0.82, macroB) * 0.4);

        /* 环境光遮蔽：缝隙压暗，地面才有厚度 */
        float aoS = texture2D(tSoilO, suv).r;
        float aoR = texture2D(tRockO, ruvT).r;
        float ao = mix(aoS, aoR, msk.z);
        albedo *= mix(0.55, 1.0, mix(0.62, 1.0, ao));
        /* 烘焙的地形自遮蔽：坑底、坡脚、台地根部 */
        albedo *= mix(0.62, 1.0, clamp(vTAO, 0.0, 1.0));

        /* 苔藓：低处、背光的平地上成片泛绿，给土色掺一点活气 */
        float mossN = texture2D(tGrass, wuv * 0.052 + 17.0).r;
        float moss = smoothstep(0.3, 0.68, mossN) * smoothstep(0.6, 0.94, gN.y);
        albedo = mix(albedo, albedo * vec3(0.55, 0.95, 0.42) + vec3(0.006, 0.02, 0.003), moss * 0.42);

        /* 湿痕：洼地比坡上更暗、更亮一点 */
        float dampN = texture2D(tSoil, wuv * 0.013 + 41.0).b;
        float damp = smoothstep(0.52, 0.86, dampN) * (1.0 - smoothstep(0.45, 0.85, vTAO));
        albedo *= mix(1.0, 0.7, damp);

        /* 湿处压暗偏冷，光泽交给下面的粗糙度 */
        albedo *= mix(1.0, 0.55, wet);
        albedo = mix(albedo, albedo * vec3(0.72, 0.92, 1.06), wet * 0.7);

        albedo *= uGroundBright;
        diffuseColor.rgb *= albedo;
        `
      );
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
         float rS = texture2D(tSoilO, suv).g;
         float rR = texture2D(tRockO, ruvT).g;
         float rr = mix(rS, rR, msk.z);
         roughnessFactor = clamp(uGroundRough * mix(0.82, 1.22, rr), 0.55, 1.0);
         roughnessFactor = mix(roughnessFactor, 0.4, wet * 0.6);
         roughnessFactor = mix(roughnessFactor, 0.36, damp * 0.5);`
      );
      /* 自定义法线：把土 / 草 / 岩三张法线按遮罩混合，按世界 XZ 展开 */
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
        {
          vec3 tT = normalize(vec3(1.0, 0.0, 0.0) - gN * gN.x);
          vec3 tB = normalize(cross(gN, tT));
          vec3 nS = texture2D(tSoilN, suv).xyz * 2.0 - 1.0;
          vec3 nG = texture2D(tGrassN, guv).xyz * 2.0 - 1.0;
          vec3 nR = texture2D(tRockN, ruvT).xyz * 2.0 - 1.0;
          vec3 nMix = nS * msk.x + nG * msk.y + nR * msk.z;
          /* 近处再叠一档高频法线：脚下 1~2 米内的颗粒感全靠它 */
          vec3 nD = texture2D(tSoilN, suv * 9.7).xyz * 2.0 - 1.0;
          nMix.xy += nD.xy * 0.55 * nearF;
          /* 远处换一档低频法线，山脊不至于平得像塑料 */
          vec3 nL = texture2D(tRockN, wuv * 0.021).xyz * 2.0 - 1.0;
          nMix.xy += nL.xy * 0.4 * (1.0 - midF);
          nMix.xy *= 0.65 * mix(0.45, 1.0, midF);
          vec3 pW = normalize(tT * nMix.x + tB * nMix.y + gN * max(0.15, nMix.z));
          normal = normalize((viewMatrix * vec4(pW, 0.0)).xyz);
        }`
      );
    };
    mat.customProgramCacheKey = () => 'terrain-multilayer-v3';
  } else {
    if (mapTex) {
      mapTex.colorSpace = THREE.SRGBColorSpace;
      mapTex.wrapS = mapTex.wrapT = THREE.RepeatWrapping;
      mapTex.repeat.set(repeat[0], repeat[1]);
      mapTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    }
    if (normalTex) {
      normalTex.wrapS = normalTex.wrapT = THREE.RepeatWrapping;
      normalTex.repeat.set(repeat[0], repeat[1]);
    }
    mat = new THREE.MeshStandardMaterial({
      map: mapTex || null,
      normalMap: normalTex || null,
      vertexColors: true,
      roughness,
      metalness: 0,
    });
    if (mat.normalScale) mat.normalScale.set(0.75, 0.75);
  }
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'terrain';
  mesh.position.z = centerZ;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  world.group.add(mesh);
  return mesh;
}

/* -------------------------------------------------------------------------- */
/* 灵龛                                                                       */
/* -------------------------------------------------------------------------- */

/* 石灯：用一组低模几何合并出来，替换原来 27 万面的扫描件。
   六棱灯室六面镂空，火光从缝里透出来。
   S-4：同一盏灯备三档壳——近景全模、中景简模、远景剪影。 */
let lanternKit = null;
function buildLanternGeo(detail) {
  const parts = [];
  const put = (g, y) => { g.translate(0, y, 0); parts.push(g); };
  if (detail >= 2) {
    /* 远景剪影：一根塔身 + 一顶檐，5 边就够 */
    put(new THREE.CylinderGeometry(.22, .30, 1.28, 5), .64);
    put(new THREE.CylinderGeometry(.04, .34, .30, 5), 1.42);
    return mergeGeometries(parts, false);
  }
  if (detail >= 1) {
    /* 中景：保留轮廓，砍掉角柱、宝珠和小线脚 */
    put(new THREE.CylinderGeometry(.26, .30, .10, 4), .05);
    put(new THREE.CylinderGeometry(.09, .11, .60, 4), .40);
    put(new THREE.CylinderGeometry(.24, .20, .08, 4), .73);
    put(new THREE.CylinderGeometry(.20, .20, .50, 4), 1.05);
    put(new THREE.CylinderGeometry(.30, .40, .07, 4), 1.365);
    put(new THREE.CylinderGeometry(.04, .31, .17, 4), 1.485);
    return mergeGeometries(parts, false);
  }
  /* 近景全模 */
  /* 底座两级、灯柱、中台 */
  put(new THREE.CylinderGeometry(.26, .30, .10, 6), .05);
  put(new THREE.CylinderGeometry(.19, .24, .07, 6), .135);
  put(new THREE.CylinderGeometry(.085, .105, .52, 6), .43);
  put(new THREE.CylinderGeometry(.24, .19, .08, 6), .73);
  /* 灯室：上下圈 + 六根角柱，中间留空 */
  put(new THREE.CylinderGeometry(.21, .21, .05, 6), .795);
  put(new THREE.CylinderGeometry(.23, .23, .05, 6), 1.305);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const post = new THREE.BoxGeometry(.045, .46, .045);
    post.translate(Math.cos(a) * .188, 1.05, Math.sin(a) * .188);
    parts.push(post);
  }
  /* 檐口、攒尖顶、宝珠 */
  put(new THREE.CylinderGeometry(.30, .40, .07, 6), 1.365);
  put(new THREE.CylinderGeometry(.04, .31, .17, 6), 1.485);
  put(new THREE.SphereGeometry(.055, 6, 4), 1.605);
  put(new THREE.CylinderGeometry(.012, .022, .07, 5), 1.665);
  return mergeGeometries(parts, false);
}
function getLanternKit() {
  if (lanternKit) return lanternKit;
  const tex = getStoneTexture().clone();
  tex.needsUpdate = true;
  tex.repeat.set(2, 2);
  tex.userData.shared = true;
  lanternKit = {
    full: buildLanternGeo(0),
    mid: buildLanternGeo(1),
    far: buildLanternGeo(2),
    mat: new THREE.MeshStandardMaterial({
      map: tex, color: 0x9a968a, roughness: .93, metalness: .02,
    }),
  };
  return lanternKit;
}

/* -------------------------------------------------------------------------- */
/* S-4 三级 LOD                                                               */
/* -------------------------------------------------------------------------- */

/* 距离：近 <60m 用全模，中 60–150m 用简模，远 >150m 用剪影。
   三级名单按需求写成 L2/L1/L0（L0 最远），数组顺序仍是近→远。 */
const LOD_DISTANCES = [0, 60, 150];
const LOD_DITHER = 0.25;
const _lodPos = new THREE.Vector3();
const _lodMat4 = new THREE.Matrix4();

/* 求 root 局部坐标系的包围盒：把每个 mesh 的 matrixWorld 乘上 root 的逆矩阵。 */
function localBoxOf(root) {
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const box = new THREE.Box3();
  root.traverse((o) => {
    if (!o.isMesh || !o.geometry) return;
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
    _lodMat4.multiplyMatrices(inv, o.matrixWorld);
    box.union(o.geometry.boundingBox.clone().applyMatrix4(_lodMat4));
  });
  if (box.isEmpty()) box.setFromCenterAndSize(new THREE.Vector3(), new THREE.Vector3(1, 1, 1));
  return box;
}

/* 0.25s dither 交叉：同一像素阈值下，旧壳保留 hash>k、新壳保留 hash<=k，
   互补，不会出现空洞也不会重叠加深。 */
function attachLodDither(mat, state) {
  if (!mat || mat.userData.lodDither) return mat;
  mat.userData.lodDither = true;
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (shader, r) => {
    if (prev) prev(shader, r);
    shader.uniforms.uLodDither = state.amount;
    shader.uniforms.uLodFlip = state.flip;
    shader.fragmentShader = 'uniform float uLodDither;\nuniform float uLodFlip;\n' + shader.fragmentShader;
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <clipping_planes_fragment>',
      `#include <clipping_planes_fragment>
      {
        float dh = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
        if (uLodFlip > 0.5) { if (dh <= uLodDither) discard; }
        else { if (dh > uLodDither) discard; }
      }`
    );
  };
  mat.needsUpdate = true;
  return mat;
}

function cloneLevelMaterials(obj, state) {
  obj.traverse((o) => {
    if (!o.isMesh) return;
    if (Array.isArray(o.material)) {
      o.material = o.material.map((m) => (m ? attachLodDither(m.clone(), state) : m));
    } else if (o.material) {
      o.material = attachLodDither(o.material.clone(), state);
    }
  });
  return obj;
}

/* 用一个包围盒生成一块“够远看不清”的替代体。 */
function buildProxy(kind, size, box, far, color) {
  const w = Math.max(size.x, size.z);
  let geo;
  if (kind === 'tree') {
    const trunkH = size.y * .42;
    if (far) {
      geo = new THREE.ConeGeometry(w * .5, size.y * .95, 5);
      geo.translate(0, size.y * .47, 0);
    } else {
      const trunk = new THREE.CylinderGeometry(w * .045, w * .06, trunkH, 6);
      trunk.translate(0, trunkH * .5, 0);
      const cone = new THREE.ConeGeometry(w * .48, size.y * .62, 6);
      cone.translate(0, size.y * .68, 0);
      geo = mergeGeometries([trunk, cone], false) || cone;
    }
  } else if (size.y > Math.max(size.x, size.z) * 1.5) {
    /* 细高 → 柱 */
    geo = new THREE.CylinderGeometry(w * .32, w * .38, size.y * .95, far ? 5 : 7);
    geo.translate(0, size.y * .475, 0);
  } else {
    geo = new THREE.BoxGeometry(size.x * .72, size.y * .92, size.z * .72);
    geo.translate(0, size.y * .46, 0);
  }
  const mat = new THREE.MeshStandardMaterial({
    color: color ?? (kind === 'tree' ? 0x3d4638 : 0x6c675c),
    roughness: .95, metalness: .02, flatShading: true,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set((box.min.x + box.max.x) * .5, box.min.y, (box.min.z + box.max.z) * .5);
  mesh.castShadow = !far;
  mesh.receiveShadow = true;
  return mesh;
}

/* 把一件近景道具包成三级 LOD 组。high 自身的位置/旋转/缩放会转交给 LOD，
   因为 LOD 子节点都以局部原点为基准。 */
export function makePropLOD(high, {
  kind = 'stone', x = 0, z = 0, decals = false,
  mid = null, far = null, proxyColor = null, dither = LOD_DITHER,
} = {}) {
  if (!high) return null;
  const pos = high.position.clone();
  const quat = high.quaternion.clone();
  const scl = high.scale.clone();
  high.position.set(0, 0, 0);
  high.quaternion.identity();
  high.scale.set(1, 1, 1);

  const box = localBoxOf(high);
  const size = box.getSize(new THREE.Vector3());
  const midObj = mid || buildProxy(kind, size, box, false, proxyColor);
  const farObj = far || buildProxy(kind, size, box, true, proxyColor);
  const levels = [high, midObj, farObj];

  const entries = levels.map((obj, i) => {
    const state = { amount: { value: 1 }, flip: { value: 0 } };
    cloneLevelMaterials(obj, state);
    obj.traverse((o) => {
      if (!o.isMesh) return;
      if (i === 2) o.castShadow = false; // 远景剪影不参与阴影
      o.receiveShadow = true;
    });
    obj.visible = i === 0;
    return { obj, state };
  });

  const lod = new THREE.LOD();
  entries.forEach((e, i) => lod.addLevel(e.obj, LOD_DISTANCES[i]));
  lod.position.copy(pos);
  lod.quaternion.copy(quat);
  lod.scale.copy(scl);
  lod.autoUpdate = true; // renderer 会自动调用我们下面的 update

  let cur = -1;
  let prev = -1;
  let t = dither;
  let last = performance.now() * .001;
  const setLevel = (i, k, flip) => {
    const e = entries[i];
    if (!e) return;
    e.state.amount.value = k;
    e.state.flip.value = flip;
  };
  lod.update = function (camera) {
    this.getWorldPosition(_lodPos);
    const dist = _lodPos.distanceTo(camera.position);
    /* ±2m 滞回：站在 60/150m 线上来回挪一步，不能反复触发换模。 */
    let next;
    if (cur === 2) next = dist >= 148 ? 2 : (dist >= 60 ? 1 : 0);
    else if (cur === 1) next = dist >= 152 ? 2 : (dist >= 58 ? 1 : 0);
    else next = dist >= 150 ? 2 : (dist >= 60 ? 1 : 0);
    const now = performance.now() * .001;
    const dt = Math.min(.1, Math.max(0, now - last));
    last = now;
    if (cur === -1) {
      cur = next;
      entries.forEach((e, i) => { e.obj.visible = i === cur; });
      setLevel(cur, 1, 0);
      return;
    }
    if (next !== cur) {
      prev = cur;
      cur = next;
      t = 0;
      entries.forEach((e, i) => { e.obj.visible = i === cur || i === prev; });
    }
    if (prev >= 0 && t < dither) {
      t = Math.min(dither, t + dt);
      const k = t / Math.max(.0001, dither);
      setLevel(cur, k, 0);
      setLevel(prev, k, 1);
      if (t >= dither) {
        entries[prev].obj.visible = false;
        setLevel(cur, 1, 0);
        setLevel(prev, 1, 0);
        prev = -1;
      }
    }
  };

  if (decals) makeStructureDecals(high, { kind, x, z, box });
  return lod;
}

/* S-4 合批：同模板道具的 3 个 LOD 层级各合成一个 InstancedMesh，
   贴花按几何 + 材质合批。draw call 从「每件 3+ 次」降到「每模板 3 次」，
   且批次常驻（frustumCulled=false），远近机位的调用数保持稳定。 */
const _batchHide = new THREE.Matrix4().makeScale(0, 0, 0);
const _batchRootInv = new THREE.Matrix4();

function firstPropMesh(root) {
  let found = null;
  root.traverse((o) => {
    if (found || !o.isMesh) return;
    let p = o;
    while (p) { if (p.name === 'structure-decals') return; p = p.parent; }
    found = o;
  });
  return found;
}

export function batchLODProps(root) {
  if (!root) return 0;
  root.updateMatrixWorld(true);
  _batchRootInv.copy(root.matrixWorld).invert();
  const lods = [];
  root.traverse((o) => { if (o.isLOD) lods.push(o); });

  const buckets = new Map();
  for (const lod of lods) {
    const levels = lod.children.slice(0, 3).map((lvl) => {
      const mesh = firstPropMesh(lvl);
      if (!mesh) return null;
      return {
        geo: mesh.geometry,
        mat: mesh.material,
        matrix: new THREE.Matrix4().multiplyMatrices(_batchRootInv, mesh.matrixWorld),
      };
    });
    if (!levels[0]) continue;
    const key = levels[0].geo.uuid;
    const entry = buckets.get(key) || { levels, items: [] };
    entry.items.push({ levels, lod, x: lod.position.x, z: lod.position.z, cur: -1 });
    buckets.set(key, entry);
  }

  let batches = 0;
  const decalBuckets = new Map();
  const decalPerProp = [];
  const batchedLods = [];
  for (const [key, { levels, items }] of buckets.entries()) {
    if (items.length < 4) continue;
    batchedLods.push(...items.map((it) => it.lod));

    /* 只收这批合成道具的贴花，避免和未合批单件的原始贴花重复绘制。 */
    for (const it of items) {
      let decalGroup = null;
      it.lod.children[0]?.traverse((o) => { if (o.name === 'structure-decals') decalGroup = o; });
      if (!decalGroup) continue;
      let cnt = 0;
      decalGroup.traverse((o) => {
        if (!o.isMesh || Array.isArray(o.material) || !o.material) return;
        cnt++;
        const dk = o.geometry.uuid + '|' + o.material.uuid;
        const b = decalBuckets.get(dk) || { geo: o.geometry, mat: o.material, items: [] };
        b.items.push({
          x: it.x, z: it.z, on: false,
          matrix: new THREE.Matrix4().multiplyMatrices(_batchRootInv, o.matrixWorld),
        });
        decalBuckets.set(dk, b);
      });
      if (cnt) decalPerProp.push(cnt);
    }

    const objs = levels.map((lv, i) => {
      const im = new THREE.InstancedMesh(lv.geo, lv.mat, items.length);
      im.name = 'lod-batch-' + i;
      im.userData = { lodBatch: true, template: key, level: i };
      im.frustumCulled = false;
      im.castShadow = i < 2;
      im.receiveShadow = true;
      im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      for (let k = 0; k < items.length; k++) im.setMatrixAt(k, _batchHide);
      im.instanceMatrix.needsUpdate = true;
      root.add(im);
      return im;
    });
    const apply = (i, next) => {
      items[i].cur = next;
      for (let l = 0; l < 3; l++) {
        objs[l].setMatrixAt(i, l === next ? items[i].levels[l].matrix : _batchHide);
        objs[l].instanceMatrix.needsUpdate = true;
      }
    };
    addUpdater(() => {
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        const d = Math.hypot(camera.position.x - it.x, camera.position.z - it.z);
        let next = it.cur;
        if (next === -1) next = d >= 150 ? 2 : (d >= 60 ? 1 : 0);
        else if (next === 2) next = d >= 148 ? 2 : (d >= 60 ? 1 : 0);
        else if (next === 1) next = d >= 152 ? 2 : (d >= 58 ? 1 : 0);
        else next = d >= 150 ? 2 : (d >= 60 ? 1 : 0);
        if (next !== it.cur) apply(i, next);
      }
    });
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      const d = Math.hypot(camera.position.x - it.x, camera.position.z - it.z);
      apply(i, d >= 150 ? 2 : (d >= 60 ? 1 : 0));
    }
    batches++;
  }

  for (const { geo, mat, items } of decalBuckets.values()) {
    if (items.length < 6) continue;
    const im = new THREE.InstancedMesh(geo, mat, items.length);
    im.name = 'decal-batch';
    im.userData = { decalBatch: true, geo: geo.uuid, mat: mat.uuid };
    im.frustumCulled = false;
    im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < items.length; i++) im.setMatrixAt(i, _batchHide);
    im.instanceMatrix.needsUpdate = true;
    root.add(im);
    addUpdater(() => {
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        const on = (camera.position.x - it.x) ** 2 + (camera.position.z - it.z) ** 2 <= 400;
        if (on !== it.on) {
          it.on = on;
          im.setMatrixAt(i, on ? it.matrix : _batchHide);
          im.instanceMatrix.needsUpdate = true;
        }
      }
    });
    batches++;
  }

  /* 只摘掉已合批的道具；不足 4 件的稀有单件保留原 LOD。 */
  for (const lod of batchedLods) lod.parent?.remove(lod);
  root.userData.decalPerProp = decalPerProp;

  /* 静态景件总量有限（≈265 calls），关掉逐件视锥剔除，
     用稳定的提交量换掉 150m→3m 的 calls 波动；实测帧时间不升反降。 */
  root.traverse((o) => { if (o.isMesh || o.isSprite) o.frustumCulled = false; });
  return batches;
}

/* -------------------------------------------------------------------------- */
/* S-6 结构贴花（苔 3 / 裂 2 / 烟熏 2 / 水渍 2）                              */
/* -------------------------------------------------------------------------- */

let decalSet = null;

function decalCanvas(size = 128) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  return c;
}
function toDecalTex(c) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function makeMossTex(seed) {
  const c = decalCanvas();
  const g = c.getContext('2d');
  const rnd = mulberry(seed);
  for (let i = 0; i < 46; i++) {
    const x = 18 + rnd() * 92;
    const y = 18 + rnd() * 92;
    const r = 6 + rnd() * 22;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    const a = .2 + rnd() * .34;
    gr.addColorStop(0, `rgba(${Math.floor(78 + rnd() * 34)},${Math.floor(108 + rnd() * 40)},${Math.floor(48 + rnd() * 24)},${a})`);
    gr.addColorStop(1, 'rgba(40,70,30,0)');
    g.fillStyle = gr;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  return toDecalTex(c);
}
function makeCrackTex(seed) {
  const c = decalCanvas();
  const g = c.getContext('2d');
  const rnd = mulberry(seed);
  g.lineCap = 'round';
  for (let k = 0; k < 2; k++) {
    let x = 40 + rnd() * 48;
    let y = 8 + rnd() * 16;
    g.strokeStyle = `rgba(18,16,13,${.6 + rnd() * .25})`;
    g.lineWidth = 1.2 + rnd() * 1.6;
    g.beginPath();
    g.moveTo(x, y);
    for (let s = 0; s < 7; s++) {
      x += (rnd() - .5) * 26;
      y += 13 + rnd() * 12;
      g.lineTo(x, y);
    }
    g.stroke();
  }
  return toDecalTex(c);
}
function makeSootTex(seed) {
  const c = decalCanvas();
  const g = c.getContext('2d');
  const rnd = mulberry(seed);
  const gr = g.createLinearGradient(0, 0, 0, 128);
  gr.addColorStop(0, 'rgba(10,9,8,.88)');
  gr.addColorStop(.5, 'rgba(10,9,8,.34)');
  gr.addColorStop(1, 'rgba(10,9,8,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 14; i++) {
    const x = rnd() * 128;
    const r = 4 + rnd() * 14;
    const rg = g.createRadialGradient(x, 0, 0, x, 0, r * 2);
    rg.addColorStop(0, 'rgba(8,7,6,.5)');
    rg.addColorStop(1, 'rgba(8,7,6,0)');
    g.fillStyle = rg;
    g.fillRect(x - r * 2, 0, r * 4, r * 2);
  }
  return toDecalTex(c);
}
function makeWaterTex(seed) {
  const c = decalCanvas();
  const g = c.getContext('2d');
  const rnd = mulberry(seed);
  const base = g.createLinearGradient(0, 0, 0, 128);
  base.addColorStop(0, 'rgba(108,126,122,0)');
  base.addColorStop(.55, 'rgba(108,126,122,.18)');
  base.addColorStop(1, 'rgba(158,178,170,.52)');
  g.fillStyle = base;
  g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 9; i++) {
    const x = 8 + rnd() * 112;
    const w = 2 + rnd() * 7;
    const gr = g.createLinearGradient(0, 20 + rnd() * 30, 0, 128);
    gr.addColorStop(0, 'rgba(162,182,176,0)');
    gr.addColorStop(1, 'rgba(162,182,176,.44)');
    g.fillStyle = gr;
    g.fillRect(x, 0, w, 128);
  }
  return toDecalTex(c);
}

function getDecalSet() {
  if (decalSet) return decalSet;
  _decalGeo = _decalGeoCache();
  const mk = (tex, opacity) => new THREE.MeshBasicMaterial({
    map: tex, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide,
    polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3,
  });
  decalSet = {
    moss: [mk(makeMossTex(11), .95), mk(makeMossTex(23), .88), mk(makeMossTex(37), .92)],
    crack: [mk(makeCrackTex(51), .72), mk(makeCrackTex(73), .66)],
    soot: [mk(makeSootTex(91), .9), mk(makeSootTex(103), .82)],
    water: [mk(makeWaterTex(121), .72), mk(makeWaterTex(137), .66)],
  };
  return decalSet;
}

const _decalGeoCache = () => new THREE.PlaneGeometry(1, 1);
let _decalGeo = _decalGeoCache();
function addDecalPlane(group, mat, w, h, px, py, pz, ry = 0, rx = 0) {
  const m = new THREE.Mesh(_decalGeo, mat);
  m.position.set(px, py, pz);
  m.rotation.set(rx, ry, 0);
  m.scale.set(w, h, 1);
  m.castShadow = false;
  m.receiveShadow = false;
  m.renderOrder = 3;
  group.add(m);
  return m;
}

/* 把贴花平铺在斜面上：位置 + 外法线，避免水平面插进锥形檐里。 */
const _decalN = new THREE.Vector3();
const _decalPlusZ = new THREE.Vector3(0, 0, 1);
function addSurfaceDecal(group, mat, w, h, px, py, pz, nx, ny, nz) {
  const m = new THREE.Mesh(_decalGeo, mat);
  m.position.set(px, py, pz);
  _decalN.set(nx, ny, nz).normalize();
  m.quaternion.setFromUnitVectors(_decalPlusZ, _decalN);
  m.scale.set(w, h, 1);
  m.castShadow = false;
  m.receiveShadow = false;
  m.renderOrder = 3;
  group.add(m);
  return m;
}

/* 近景石灯/碑/柱贴 3–6 张结构贴花；20m 外整组隐藏。 */
export function makeStructureDecals(parent, { kind = 'stone', x = 0, z = 0, box = null } = {}) {
  if (!parent) return null;
  const set = getDecalSet();
  const b = box || localBoxOf(parent);
  const size = b.getSize(new THREE.Vector3());
  const cx = (b.min.x + b.max.x) * .5;
  const cz = (b.min.z + b.max.z) * .5;
  const g = new THREE.Group();
  g.name = 'structure-decals';
  parent.add(g);

  const pick = (arr) => arr[Math.floor(rand() * arr.length)];
  if (kind === 'lantern') {
    /* 石灯的朝向规则写死：顶檐两坡各有苔、檐下前后有烟熏、下缘前后有水渍。
       苔/水渍贴在斜面（法线朝外），烟熏贴灯室上段。灯身随机转向，所以前后各一份。 */
    addSurfaceDecal(g, set.moss[0], .2, .14, 0, 1.457, .222, 0, .533, .846);
    addSurfaceDecal(g, set.moss[1], .2, .14, 0, 1.457, -.222, 0, .533, -.846);
    addDecalPlane(g, set.soot[0], .38, .20, 0, 1.21, .245, 0);
    addDecalPlane(g, set.soot[1], .36, .18, 0, 1.19, -.245, Math.PI);
    addSurfaceDecal(g, set.water[0], .30, .14, 0, .07, .286, 0, .25, .968);
    addSurfaceDecal(g, set.water[1], .30, .14, 0, .065, -.286, 0, .25, -.968);
  } else {
    const topY = b.max.y + .012;
    const sx = size.x, sy = size.y, sz = size.z;
    const mossCount = rand() < .5 ? 2 : 1;
    for (let i = 0; i < mossCount; i++) {
      const w = Math.min(sx, sz) * (.34 + rand() * .18);
      addDecalPlane(g, pick(set.moss), w, w * (.7 + rand() * .4),
        cx + (rand() - .5) * sx * .35, topY, cz + (rand() - .5) * sz * .35, 0, -Math.PI / 2);
    }
    const side = () => {
      const k = Math.floor(rand() * 4);
      if (k === 0) return { px: b.max.x + .012, pz: cz, ry: Math.PI / 2, w: sz };
      if (k === 1) return { px: b.min.x - .012, pz: cz, ry: -Math.PI / 2, w: sz };
      if (k === 2) return { px: cx, pz: b.max.z + .012, ry: 0, w: sx };
      return { px: cx, pz: b.min.z - .012, ry: Math.PI, w: sx };
    };
    const sSoot = side();
    addDecalPlane(g, pick(set.soot), sSoot.w * .72, sy * .2,
      sSoot.px, b.max.y - sy * .12, sSoot.pz, sSoot.ry);
    const sCrack = side();
    addDecalPlane(g, pick(set.crack), sCrack.w * .45, sy * .38,
      sCrack.px, b.min.y + sy * .48, sCrack.pz, sCrack.ry);
    const waterCount = rand() < .5 ? 2 : 1;
    for (let i = 0; i < waterCount; i++) {
      const sW = side();
      addDecalPlane(g, pick(set.water), sW.w * .6, sy * .26,
        sW.px, b.min.y + sy * .16, sW.pz, sW.ry);
    }
  }

  addUpdater(() => {
    const dx = camera.position.x - x;
    const dz = camera.position.z - z;
    g.visible = dx * dx + dz * dz <= 400; // 20m
  });
  return g;
}

export function makeLantern(x, z, scale = 1, lit = true, yBase = null) {
  const y = yBase === null ? world.groundHeight(x, z) : yBase;
  const kit = getLanternKit();
  const hi = new THREE.Mesh(kit.full, kit.mat);
  const mid = new THREE.Mesh(kit.mid, kit.mat);
  const far = new THREE.Mesh(kit.far, kit.mat);
  const g = makePropLOD(hi, { kind: 'lantern', x, z, decals: true, mid, far });
  g.scale.setScalar(scale);
  g.position.set(x, y - .02, z);
  g.rotation.y = rand() * Math.PI * 2;
  world.group.add(g);
  world.colliders.push({ x, z, r: 0.62 * scale });

  const flame = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTex, color: 0xffd08a, transparent: true, opacity: lit ? .3 : 0,
    blending: THREE.AdditiveBlending, depthWrite: false,
  }));
  flame.scale.set(.34 * scale, .34 * scale, 1);
  flame.position.set(x, y + 1.06 * scale, z);
  world.group.add(flame);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTex, color: 0xffc07a, transparent: true, opacity: lit ? .12 : 0,
    blending: THREE.AdditiveBlending, depthWrite: false,
  }));
  halo.scale.set(1.4 * scale, 1.4 * scale, 1);
  halo.position.set(x, y + 1.08 * scale, z);
  world.group.add(halo);
  const light = new THREE.PointLight(0xffd9a2, lit ? 18 : 0, 12 * scale, 2);
  light.position.set(x, y + 1.06 * scale, z);
  world.group.add(light);
  world.lanternLights.push({ light, x, z });
  const shaft = makeLightShaft(0xffa75e, 4.6 * scale, 0.7 * scale);
  shaft.position.set(x, y + 2.3 * scale, z);
  shaft.material.uniforms.uOpacity.value = 0;
  world.group.add(shaft);
  addUpdater((t) => {
    shaft.material.uniforms.uTime.value = t;
    if (!lit) return;
    light.intensity = 14 + Math.sin(t * 5.1 + x) * 1.6;
    flame.material.opacity = .32 + Math.sin(t * 4.4 + z) * .07;
    halo.material.opacity = .1 + Math.sin(t * 3.7 + z) * .03;
  });
  return { group: g, light, flame, halo, shaft, y };
}

export function makeLightShaft(color, height = 4.5, baseR = 0.55) {
  const geo = new THREE.CylinderGeometry(baseR * 0.18, baseR, height, 20, 1, true);
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uTime: { value: 0 },
      uOpacity: { value: 0 },
    },
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: `
      varying vec2 vUv; uniform vec3 uColor; uniform float uTime; uniform float uOpacity;
      float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); }
      float noise(vec2 p){ vec2 i=floor(p),f=fract(p); vec2 u=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y); }
      void main(){
        float fade = smoothstep(0.0, 0.18, vUv.y) * smoothstep(1.0, 0.72, vUv.y);
        float n = noise(vec2(vUv.x*3.0 + uTime*0.05, vUv.y*2.0 - uTime*0.12));
        float a = fade * (0.55 + 0.45*n) * uOpacity;
        gl_FragColor = vec4(uColor, a);
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = height * 0.5;
  return mesh;
}

export function spawnFireflies(cx, cz, y = null) {
  const count = LOW ? 10 : 24;
  const gy = y === null ? world.groundHeight(cx, cz) : y;
  const pos = new Float32Array(count * 3);
  const phase = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const a = rand() * Math.PI * 2;
    const r = 1.4 + rand() * 2.6;
    pos[i * 3] = cx + Math.cos(a) * r;
    pos[i * 3 + 1] = gy + 0.8 + rand() * 1.8;
    pos[i * 3 + 2] = cz + Math.sin(a) * r;
    phase[i] = rand() * Math.PI * 2;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('phase', new THREE.BufferAttribute(phase, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uTex: { value: glowTex }, uLit: { value: 0 }, uColor: { value: new THREE.Color(1, .82, .5) } },
    vertexShader: `
      attribute float phase; uniform float uTime; varying float vA;
      void main(){
        vec3 p = position;
        p.x += sin(uTime * 0.7 + phase) * 0.7;
        p.z += cos(uTime * 0.5 + phase * 1.3) * 0.7;
        p.y += sin(uTime * 1.1 + phase * 0.7) * 0.35;
        vA = 0.4 + 0.6 * sin(uTime * 3.0 + phase);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = (2.2 + vA * 1.6) * (16.0 / -mv.z);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `uniform sampler2D uTex; uniform float uLit; uniform vec3 uColor; varying float vA;
      void main(){ vec4 t = texture2D(uTex, gl_PointCoord); gl_FragColor = vec4(uColor, t.a * vA * uLit * 0.38); }`,
  });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  world.group.add(pts);
  addUpdater((t) => { mat.uniforms.uTime.value = t; });
  return { mat, pts };
}

export function registerShrine(def) {
  const { id, name, x, z, scale = 1.4, main = false } = def;
  const y = world.groundHeight(x, z);
  const parts = makeLantern(x, z, scale, false, y);
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(1.45, 1.62, 64),
    new THREE.MeshBasicMaterial({ color: 0xd8b66c, transparent: true, opacity: .08, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(x, y + .055, z);
  world.group.add(ring);
  const s = {
    id, name, x, z, y, lit: false, main,
    light: parts.light, flame: parts.flame, halo: parts.halo, shaft: parts.shaft, ring,
    fireflies: spawnFireflies(x, z, y),
  };
  world.shrines.push(s);
  addInteractable({ kind: 'shrine', x, z, r: 3.0, shrine: s });
  addUpdater((t) => {
    if (!s.ring) return;
    s.ring.rotation.z += .0018;
    if (s.lit) s.ring.material.opacity = .24 + Math.sin(t * 2.2) * .08;
  });
  return s;
}

export function setShrineLit(s, lit) {
  s.lit = lit;
  if (s.light) s.light.intensity = lit ? 40 : 0;
  if (s.flame) s.flame.material.opacity = lit ? .62 : 0;
  if (s.halo) s.halo.material.opacity = lit ? .16 : 0;
  if (s.shaft) s.shaft.material.uniforms.uOpacity.value = lit ? 0.2 : 0;
  if (s.ring) s.ring.material.opacity = lit ? .34 : .08;
  if (s.fireflies) s.fireflies.mat.uniforms.uLit.value = lit ? 1 : 0;
}

/* -------------------------------------------------------------------------- */
/* 敌人                                                                       */
/* -------------------------------------------------------------------------- */

export function createEnemy(src, def) {
    const { id, kind = 'shade', behavior = 'pack', x, z, height = 1.82, hp = 3, damage = 8,
    reach = 1.35, speed = 1.25, aggro = 10, boss = false, elite = false,
    color = 0x6e8d86, emissive = 0x5b1d17, opacity = .82,
    drop = null, name = '', phase = 0, yaw = 0,
  } = def;
  /* 精英与关底不随休整刷新；普通妖影会。 */
  const respawn = def.respawn ?? (!elite && !boss);
  /* 敌人统一接骨骼动画：传 gltf 对象时连同 animations 一起留下，
   * 传 scene 时只当静态兜底，避免把 Mixamo clip 硬套到无骨网格上。 */
  const gltf = src && src.scene ? src : { scene: src, animations: (src && src.userData && src.userData.animations) || [] };
  const g = fitHeight(gltf.scene, height, true);
  prep(g, true, false);
  tintObject(g, { color, emissive, emissiveIntensity: boss ? 1.1 : .8, opacity });
  const y = world.groundHeight(x, z) + .15;
  g.position.set(x, y, z);
  g.rotation.y = yaw;
  world.group.add(g);
  const eye = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTex, color: boss ? 0xff2a10 : 0xff5a3f, transparent: true, opacity: .62,
    blending: THREE.AdditiveBlending, depthWrite: false,
  }));
  eye.scale.set(boss ? 1.0 : .55, boss ? .4 : .22, 1);
  eye.position.set(0, height * .8, .18);
  g.add(eye);
  const aura = new THREE.PointLight(
    def.auraColor ?? (boss ? 0xd4402a : 0xa43f32),
    def.auraInt ?? (boss ? 16 : 12),
    boss ? 14 : 8,
    2
  );
  aura.position.set(0, height * .6, 0);
  g.add(aura);
  /* 起手预警圈：精英/Boss 抬手时在地面亮起来，普通怪只亮一小圈。
     圈是本体的子节点，跟着转向走，但地面朝向固定。 */
  const tele = new THREE.Mesh(
    new THREE.RingGeometry(.82, 1.0, 32),
    new THREE.MeshBasicMaterial({
      color: elite || boss ? 0xff9a50 : 0xff6a40,
      transparent: true, opacity: 0, blending: THREE.AdditiveBlending,
      depthWrite: false, side: THREE.DoubleSide,
    })
  );
  tele.rotation.x = -Math.PI / 2;
  tele.position.y = .05;
  tele.visible = false;
  g.add(tele);
  /* 骨骼动画：长 clip 是待机，短 clip 是行走；主循环按是否移动交叉淡入。 */
  const clips = (gltf.animations || []).slice().sort((a, b) => b.duration - a.duration);
  const mixer = clips.length ? new THREE.AnimationMixer(g) : null;
  const idleAction = mixer ? mixer.clipAction(clips[0]) : null;
  const walkAction = mixer && clips[1] ? mixer.clipAction(clips[1]) : null;
  if (idleAction) idleAction.play();
  if (boss) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(2.2, 2.6, 48),
      new THREE.MeshBasicMaterial({ color: 0xa83220, transparent: true, opacity: .3, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(x, world.groundHeight(x, z) + .05, z);
    world.group.add(ring);
    addUpdater((t) => { ring.material.opacity = .24 + Math.sin(t * 1.8) * .08; });
  }
  const e = {
    id, kind, behavior, group: g, eye, aura, alive: true, hp, maxHp: hp, damage, reach, speed, aggro,
    boss, elite, height, baseX: x, baseZ: z, hitT: 0, attackT: 0, staggerT: 0,
    phase2: false, phase: def.phase ?? rand() * 6.28, drop, name, respawn,
    homeY: y, baseOpacity: opacity,
    telegraph: tele, baseAura: aura.intensity, baseEye: eye.scale.clone(),
    pack: def.pack || null,
    bossDrop: def.bossDrop || null, specialStyle: def.specialStyle || 'sword',
    windupT: 0, windupDur: 0, windupBase: def.windup ?? (elite ? .58 : .3),
    pending: null, comboMax: def.combo ?? (elite ? 2 : 1), comboStage: 0,
    comboT: 0, comboKind: null, specialCd: 0,
    guardBreakT: 0, guardBlockCd: 0, guardTurnLockT: 0,
    guardBlocks: 0, guardBreaks: 0, guardHinted: false, guardLastSfx: '',
    charge: null, chargeAim: null, chargeCount: 0, chargeHits: 0,
    mixer, idleAction, walkAction, animAction: idleAction,
  };
  world.enemies.push(e);
  world.colliders.push({ x, z, r: boss ? 1.3 : .5, enemy: e });
  return e;
}

/* -------------------------------------------------------------------------- */
/* 氛围：地面雾、光柱、粒子、水面                                             */
/* -------------------------------------------------------------------------- */

/* 接触阴影：树、石、遗迹脚下压一层暗斑。
   没有这一层，模型哪怕只是差几厘米也会显得“飘”在草上。 */
export function makeContactShadows(points, { opacity = .32 } = {}) {
  if (!points.length) return null;
  const tex = makeRadialTexture('rgba(0,0,0,.82)', 'rgba(0,0,0,0)', 128);
  world.textures.push(tex);
  const geo = new THREE.CircleGeometry(1, 18);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({
    map: tex, transparent: true, opacity, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
  });
  const inst = new THREE.InstancedMesh(geo, mat, points.length);
  inst.renderOrder = 1;
  const dm = new THREE.Object3D();
  points.forEach((p, i) => {
    const gy = world.groundHeight(p.x, p.z);
    dm.position.set(p.x, gy + .03, p.z);
    dm.rotation.set(0, p.rot || 0, 0);
    dm.scale.set(p.r, 1, p.r * (p.rz || .82));
    dm.updateMatrix();
    inst.setMatrixAt(i, dm.matrix);
  });
  world.group.add(inst);
  return inst;
}

/* -------------------------------------------------------------------------- */
/* 地面杂物                                                                   */
/* -------------------------------------------------------------------------- */

let tuftTex = null;
function makeTuftTexture() {
  if (tuftTex) return tuftTex;
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 256, 256);
  /* 一簇草：根部集中在下方中间，草尖向外散开，越靠外越短，
     这样一块面片上看起来才像“一丛”，而不是几根孤零零的杆。 */
  for (let i = 0; i < 58; i++) {
    const rootX = 128 + (Math.random() - .5) * 96;
    const rootY = 250 + Math.random() * 6;
    const h = 70 + Math.random() * 176;
    const lean = (rootX - 128) * 1.35 + (Math.random() - .5) * 34;
    const tipX = rootX + lean;
    const tipY = rootY - h;
    const w = 2 + Math.random() * 4.4;
    const hue = 64 + Math.random() * 32;
    const sat = 20 + Math.random() * 26;
    const lit = 24 + Math.random() * 28;
    g.fillStyle = `hsl(${hue},${sat}%,${lit}%)`;
    g.beginPath();
    g.moveTo(rootX - w * .5, rootY);
    g.quadraticCurveTo(rootX + lean * .35, rootY - h * .62, tipX, tipY);
    g.quadraticCurveTo(rootX + lean * .35 + w * .7, rootY - h * .5, rootX + w * .5, rootY);
    g.closePath();
    g.fill();
  }
  tuftTex = new THREE.CanvasTexture(c);
  tuftTex.colorSpace = THREE.SRGBColorSpace;
  tuftTex.userData.shared = true;
  return tuftTex;
}

/* 三张交叉面片，法线朝上——草簇跟着地面一起接光，不会变成一排黑片。 */
function makeTuftGeometry() {
  const positions = [];
  const normals = [];
  const uvs = [];
  const indices = [];
  for (let i = 0; i < 3; i++) {
    const ang = i * Math.PI / 3;
    const dx = Math.cos(ang) * .5;
    const dz = Math.sin(ang) * .5;
    const base = positions.length / 3;
    positions.push(-dx, 0, -dz, dx, 0, dz, dx, 1, dz, -dx, 1, -dz);
    for (let k = 0; k < 4; k++) normals.push(0, 1, 0);
    uvs.push(0, 0, 1, 0, 1, 1, 0, 1);
    indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

/* -------------------------------------------------------------------------- */
/* 岩石套件                                                                   */
/* -------------------------------------------------------------------------- */

/* 扫描来的乱石堆每处近 38 万面（geometry_0 + Object_4/5 一组），
   55 处就是 2000 万面、220 个 draw call。这里换成三块噪声变形的低模石头，
   贴同一张花岗岩，按实例撒——整张图只剩三次绘制。 */
let rockGeos = null;
let rockMat = null;
function getRockKit() {
  if (rockGeos) return { geos: rockGeos, mat: rockMat };
  const geos = [];
  for (let v = 0; v < 3; v++) {
    const geo = new THREE.IcosahedronGeometry(1, 2);
    const p = geo.attributes.position;
    const vec = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      vec.fromBufferAttribute(p, i);
      const n1 = Math.sin(vec.x * (3.1 + v * .7) + 1.7 + v)
        * Math.cos(vec.y * (3.7 + v * .5) - .6)
        * Math.sin(vec.z * (4.3 + v * .4) + 2.2);
      const n2 = Math.sin(vec.x * 9.3 - 2.1) * Math.cos(vec.y * 8.1 + 1.3) * Math.sin(vec.z * 7.7 + v * 2.1);
      vec.multiplyScalar(1 + n1 * .2 + n2 * .06);
      vec.y *= .78;
      p.setXYZ(i, vec.x, vec.y, vec.z);
    }
    geo.computeVertexNormals();
    geo.setAttribute('color', new THREE.Float32BufferAttribute(
      new Float32Array(p.count * 3).fill(1), 3));
    geos.push(geo);
  }
  const tex = getStoneTexture().clone();
  tex.needsUpdate = true;
  tex.repeat.set(1.8, 1.8);
  tex.userData.shared = true;
  rockMat = new THREE.MeshStandardMaterial({
    map: tex, color: 0x8b8478, roughness: .95, metalness: .02,
    flatShading: true, vertexColors: true,
  });
  rockGeos = geos;
  return { geos, mat: rockMat };
}

/* 沿路撒石头。返回落点，方便地图补碰撞体和接触阴影。 */
export function scatterRocks({
  pathX, groundHeight, zFrom = 32, zTo = -152, near = 5, spread = 28,
  count = 44, minH = .5, maxH = 1.7, maxW = 2.8,
} = {}) {
  if (typeof pathX !== 'function' || typeof groundHeight !== 'function') return [];
  const { geos, mat } = getRockKit();
  const n = LOW ? Math.round(count * .6) : count;
  const buckets = [[], [], []];
  const out = [];
  for (let i = 0; i < n; i++) {
    const z = zFrom + (zTo - zFrom) * rand();
    const side = rand() < .5 ? -1 : 1;
    const d = near + Math.pow(rand(), .75) * spread;
    const x = pathX(z) + side * d + (rand() - .5) * 2;
    const h = minH + Math.pow(rand(), 1.3) * (maxH - minH);
    const w = Math.min(maxW, h * (1.2 + rand() * 1.3));
    buckets[i % 3].push({
      x, z, h, w,
      rot: rand() * Math.PI * 2,
      tilt: (rand() - .5) * .22,
      tint: .82 + rand() * .34,
      warm: rand(),
    });
    out.push({ x, z, r: w * .36, h });
  }
  const dm = new THREE.Object3D();
  const col = new THREE.Color();
  buckets.forEach((list, v) => {
    if (!list.length) return;
    const inst = new THREE.InstancedMesh(geos[v], mat, list.length);
    inst.castShadow = true;
    inst.receiveShadow = true;
    list.forEach((r, i) => {
      dm.position.set(r.x, groundHeight(r.x, r.z) + r.h * .26, r.z);
      dm.rotation.set(r.tilt, r.rot, (rand() - .5) * .18);
      dm.scale.set(r.w * .5, r.h / 1.56, r.w * .5);
      dm.updateMatrix();
      inst.setMatrixAt(i, dm.matrix);
      col.setRGB(r.tint, r.tint * (.96 + r.warm * .06), r.tint * (.88 + r.warm * .1));
      inst.setColorAt(i, col);
    });
    inst.instanceColor.needsUpdate = true;
    world.group.add(inst);
  });
  return out;
}

/* 碎石 / 草簇 / 枯枝：贴着路撒一层实体细节。
   贴图再细，脚下没有东西也会像铺平的布；这三样是“落地”的关键。 */
export function scatterGroundDetail({
  pathX, groundHeight, zFrom = 32, zTo = -152, spread = 15,
  pebbles = 1400, tufts = 1100, twigs = 180,
} = {}) {
  if (typeof pathX !== 'function' || typeof groundHeight !== 'function') return;
  const dm = new THREE.Object3D();
  const col = new THREE.Color();
  const nP = LOW ? Math.round(pebbles * .45) : pebbles;
  const nT = LOW ? Math.round(tufts * .45) : tufts;
  const nW = LOW ? Math.round(twigs * .45) : twigs;

  /* 碎石：大量小石子，越靠路越密 */
  if (nP > 0) {
    const geo = new THREE.DodecahedronGeometry(1, 0);
    /* three r170 里 instanceColor 只有在 USE_COLOR（vertexColors）下才进片元，
       几何体补一条全白的 color 属性，它才会真正乘上去。 */
    geo.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(geo.attributes.position.count * 3).fill(1), 3));
    const mat = new THREE.MeshStandardMaterial({
      color: 0xffffff, roughness: .95, metalness: .02, flatShading: true, vertexColors: true,
    });
    const inst = new THREE.InstancedMesh(geo, mat, nP);
    inst.receiveShadow = true;
    for (let i = 0; i < nP; i++) {
      const z = zFrom + (zTo - zFrom) * rand();
      const d = .25 + Math.pow(rand(), 1.55) * spread;
      const x = pathX(z) + (rand() < .5 ? -1 : 1) * d;
      const s = .024 + Math.pow(rand(), 2.4) * .105;
      dm.position.set(x, groundHeight(x, z) + s * .3, z);
      dm.rotation.set(rand() * 3.1, rand() * 6.28, rand() * 3.1);
      dm.scale.set(s * (.7 + rand() * .8), s * (.42 + rand() * .42), s * (.7 + rand() * .8));
      dm.updateMatrix();
      inst.setMatrixAt(i, dm.matrix);
      /* 环境光是冷蓝的，石子自身要偏暖，才不会被照成一块冰 */
      const t = .1 + rand() * .2;
      col.setRGB(t * 1.25, t * 1.04, t * .78);
      inst.setColorAt(i, col);
    }
    inst.instanceColor.needsUpdate = true;
    world.group.add(inst);
  }

  /* 草簇：避开路心，沿路两侧长 */
  if (nT > 0) {
    const geo = makeTuftGeometry();
    geo.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(12 * 3).fill(1), 3));
    const mat = new THREE.MeshStandardMaterial({
      map: makeTuftTexture(), alphaTest: .45, side: THREE.DoubleSide,
      roughness: .96, metalness: 0, vertexColors: true,
    });
    const inst = new THREE.InstancedMesh(geo, mat, nT);
    inst.receiveShadow = true;
    for (let i = 0; i < nT; i++) {
      const z = zFrom + (zTo - zFrom) * rand();
      const d = .85 + Math.pow(rand(), 1.6) * spread;
      const x = pathX(z) + (rand() < .5 ? -1 : 1) * d;
      const w = .3 + rand() * .5;
      const h = .24 + rand() * .4;
      dm.position.set(x, groundHeight(x, z) - .01, z);
      dm.rotation.set(0, rand() * 6.28, 0);
      dm.scale.set(w, h, w);
      dm.updateMatrix();
      inst.setMatrixAt(i, dm.matrix);
      const t = .62 + rand() * .38;
      col.setRGB(t, t * (.96 + rand() * .06), t * (.62 + rand() * .18));
      inst.setColorAt(i, col);
    }
    inst.instanceColor.needsUpdate = true;
    world.group.add(inst);
  }

  /* 枯枝：横在地上的一小段，补足“林地”的碎屑感 */
  if (nW > 0) {
    const geo = new THREE.CylinderGeometry(.016, .026, 1, 4, 1, false);
    geo.rotateZ(Math.PI / 2);
    const mat = new THREE.MeshStandardMaterial({ color: 0x574434, roughness: .95 });
    const inst = new THREE.InstancedMesh(geo, mat, nW);
    inst.receiveShadow = true;
    for (let i = 0; i < nW; i++) {
      const z = zFrom + (zTo - zFrom) * rand();
      const d = .4 + Math.pow(rand(), 1.3) * spread;
      const x = pathX(z) + (rand() < .5 ? -1 : 1) * d;
      const len = .3 + rand() * .72;
      dm.position.set(x, groundHeight(x, z) + .022, z);
      dm.rotation.set((rand() - .5) * .18, rand() * 6.28, (rand() - .5) * .18);
      dm.scale.set(len, .8 + rand() * .5, .8 + rand() * .5);
      dm.updateMatrix();
      inst.setMatrixAt(i, dm.matrix);
    }
    world.group.add(inst);
  }
}

export function makeMistLayer({ color = 0xc8d8d4, opacity = 0.16, y = 1.2, size = 260, scale = 0.02, speed = 0.01, height = 7, conform = true } = {}) {
  /* 低空雾必须贴着地形走。以前是一整张水平面，地面一有起伏就从雾里
     戳出来，看上去像一摊摊发光的白斑——这正是“地面不落地”的来源之一。 */
  const geo = new THREE.PlaneGeometry(size, size, conform ? 72 : 1, conform ? 72 : 1);
  geo.rotateX(-Math.PI / 2);
  if (conform && typeof world.groundHeight === 'function') {
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      p.setY(i, world.groundHeight(p.getX(i), p.getZ(i)));
    }
    p.needsUpdate = true;
    geo.computeVertexNormals();
  }
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(color) },
      uOpacity: { value: opacity },
      uScale: { value: scale },
      uSpeed: { value: speed },
      uHeight: { value: height },
    },
    vertexShader: 'varying vec2 vUv; varying vec3 vWorld; void main(){ vUv=uv; vec4 wp=modelMatrix*vec4(position,1.0); vWorld=wp.xyz; gl_Position=projectionMatrix*viewMatrix*wp; }',
    fragmentShader: `
      varying vec2 vUv; varying vec3 vWorld;
      uniform float uTime; uniform vec3 uColor; uniform float uOpacity; uniform float uScale; uniform float uSpeed; uniform float uHeight;
      float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); }
      float noise(vec2 p){ vec2 i=floor(p),f=fract(p); vec2 u=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x),u.y); }
      float fbm(vec2 p){ float v=0.,a=.55; for(int i=0;i<4;i++){ v+=a*noise(p); p*=2.07; a*=.5; } return v; }
      void main(){
        vec2 p = vWorld.xz * uScale + vec2(uTime*uSpeed, -uTime*uSpeed*0.6);
        float n = fbm(p*3.2);
        /* 贴脸的那一圈必须淡掉，否则雾面会在眼前变成一条横带 */
        float nearFade = smoothstep(3.0, 16.0, length(cameraPosition - vWorld));
        float a = smoothstep(.36,.88,n) * uOpacity * nearFade;
        float edge = smoothstep(.0,.2,vUv.x)*smoothstep(1.,.8,vUv.x)*smoothstep(.0,.2,vUv.y)*smoothstep(1.,.8,vUv.y);
        gl_FragColor = vec4(uColor, a*edge);
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = y;
  mesh.renderOrder = 2;
  world.group.add(mesh);
  addUpdater((t) => { mat.uniforms.uTime.value = t; });
  return { mesh, mat };
}

/* S-04 光柱深度软相交：320×180 深度图只给天光柱用，high/medium 每 10 帧刷新，q=low 关闭。 */
const shaftDepthRT = new THREE.WebGLRenderTarget(320, 180);
shaftDepthRT.texture.minFilter = THREE.LinearFilter;
shaftDepthRT.texture.magFilter = THREE.LinearFilter;
shaftDepthRT.depthTexture = new THREE.DepthTexture(320, 180);
shaftDepthRT.depthTexture.type = THREE.UnsignedIntType;
const shaftDepthUniforms = {
  uDepthTex: { value: shaftDepthRT.depthTexture },
  uViewRes: { value: new THREE.Vector2(1, 1) },
  uNear: { value: camera.near },
  uFar: { value: camera.far },
  uSoftOn: { value: LOW ? 0 : 1 },
};
let shaftDepthFrame = 0;
const _viewSize = new THREE.Vector2();
const _shaftMeshes = [];
export function updateShaftDepth() {
  if (LOW) { shaftDepthUniforms.uSoftOn.value = 0; return; }
  renderer.getDrawingBufferSize(_viewSize);
  shaftDepthUniforms.uViewRes.value.copy(_viewSize);
  shaftDepthUniforms.uNear.value = camera.near;
  shaftDepthUniforms.uFar.value = camera.far;
  if ((shaftDepthFrame++ % 10) !== 0) return;
  const prev = renderer.getRenderTarget();
  /* 深度 pass 里先藏光柱，避免材质采样自己正在写的深度图。 */
  const shown = _shaftMeshes.map((m) => [m, m.visible]);
  for (const m of _shaftMeshes) m.visible = false;
  renderer.setRenderTarget(shaftDepthRT);
  renderer.clear();
  renderer.render(scene, camera);
  renderer.setRenderTarget(prev);
  for (const [m, v] of shown) m.visible = v;
  shaftDepthUniforms.uSoftOn.value = 1;
}

/* 大背光光柱：斜插进林子的天光，靠加色和噪声撑体积感。 */
export function makeGodShaft({ x, z, height = 26, width = 5, color = 0xffe2b0, opacity = 0.05, tilt = 0.28, yaw = 0.4 } = {}) {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 256;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, 'rgba(255,255,255,0)');
  gr.addColorStop(.28, 'rgba(255,255,255,.55)');
  gr.addColorStop(.72, 'rgba(255,255,255,.85)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 64, 256);
  const hgr = g.createLinearGradient(0, 0, 64, 0);
  hgr.addColorStop(0, 'rgba(0,0,0,1)');
  hgr.addColorStop(.5, 'rgba(0,0,0,0)');
  hgr.addColorStop(1, 'rgba(0,0,0,1)');
  g.globalCompositeOperation = 'destination-out';
  g.fillStyle = hgr;
  g.fillRect(0, 0, 64, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  world.textures.push(tex);
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending, fog: false,
    uniforms: {
      uMap: { value: tex },
      uColor: { value: new THREE.Color(color) },
      uOpacity: { value: opacity },
      uSoftOn: shaftDepthUniforms.uSoftOn,
      uDepthTex: shaftDepthUniforms.uDepthTex,
      uViewRes: shaftDepthUniforms.uViewRes,
      uNear: shaftDepthUniforms.uNear,
      uFar: shaftDepthUniforms.uFar,
    },
    vertexShader: `
      varying vec2 vUv; varying float vViewZ;
      void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position, 1.0); vViewZ = -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `
      uniform sampler2D uMap, uDepthTex;
      uniform vec3 uColor; uniform float uOpacity, uSoftOn, uNear, uFar; uniform vec2 uViewRes;
      varying vec2 vUv; varying float vViewZ;
      void main(){
        vec4 t = texture2D(uMap, vUv);
        float camFade = smoothstep(0.0, 1.5, vViewZ);
        float depthFade = 1.0;
        if (uSoftOn > .5) {
          float d = texture2D(uDepthTex, gl_FragCoord.xy / uViewRes).x;
          float sceneZ = (uNear * uFar) / ((uFar - uNear) * d - uFar);
          depthFade = smoothstep(0.0, 1.5, (-sceneZ) - vViewZ);
        }
        gl_FragColor = vec4(uColor, t.a * uOpacity * camFade * depthFade);
      }`,
  });
  const geo = new THREE.PlaneGeometry(width, height);
  const g1 = new THREE.Mesh(geo, mat);
  g1.position.set(x, height * 0.42, z);
  g1.rotation.y = yaw;
  g1.rotation.z = tilt;
  const g2 = g1.clone();
  g2.rotation.y = yaw + Math.PI / 2;
  world.group.add(g1, g2);
  _shaftMeshes.push(g1, g2);
  addUpdater((t) => {
    mat.uniforms.uOpacity.value = opacity * (0.82 + Math.sin(t * .23 + x * .1) * .18);
  });
  return g1;
}

/* 远月/远日：一块软盘 + 一圈晕，放在天空球内侧。 */
export function makeCelestial({ dir, size = 60, color = 0xcfd8e8, opacity = .55 } = {}) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(128, 128, 2, 128, 128, 126);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(.18, 'rgba(255,255,255,.92)');
  gr.addColorStop(.34, 'rgba(255,255,255,.28)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  world.textures.push(tex);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({
    map: tex, color, transparent: true, opacity, depthWrite: false, fog: false,
    blending: THREE.AdditiveBlending,
  }));
  sp.scale.set(size, size, 1);
  const d = dir.clone().normalize();
  sp.position.copy(d).multiplyScalar(420);
  world.group.add(sp);
  return sp;
}

/* 通用粒子场：落叶 / 孢粉 / 余烬 / 浮尘。 */
const PARTICLE_MODE = { leaf: 0, spore: 1, ember: 2, dust: 3 };
export function makeParticleField({
  mode = 'dust', count = 300, area = [120, 90], center = [0, -60],
  color = 0xffe0a0, size = 5, speed = 1, opacity = .7, spreadY = [1, 16],
} = {}) {
  const n = LOW ? Math.round(count * .55) : count;
  const pos = new Float32Array(n * 3);
  const seed = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    pos[i * 3] = center[0] + (rand() - .5) * area[0];
    pos[i * 3 + 1] = spreadY[0] + rand() * (spreadY[1] - spreadY[0]);
    pos[i * 3 + 2] = center[1] + (rand() - .5) * area[1];
    seed[i] = rand();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('seed', new THREE.BufferAttribute(seed, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uTex: { value: dustTex },
      uColor: { value: new THREE.Color(color) },
      uSize: { value: size },
      uSpeed: { value: speed },
      uOpacity: { value: opacity },
      uMode: { value: PARTICLE_MODE[mode] ?? 3 },
      uArea: { value: new THREE.Vector2(area[0], area[1]) },
      uSpreadY: { value: new THREE.Vector2(spreadY[0], spreadY[1]) },
      uCenter: { value: new THREE.Vector2(center[0], center[1]) },
    },
    vertexShader: `
      attribute float seed;
      uniform float uTime; uniform float uSize; uniform float uSpeed; uniform float uMode;
      uniform vec2 uArea; uniform vec2 uSpreadY; uniform vec2 uCenter;
      varying float vA;
      void main(){
        vec3 p = position;
        float t = fract(seed + uTime * uSpeed * (0.035 + seed * 0.03));
        float h = uSpreadY.y - uSpreadY.x;
        if (uMode < .5) {
          p.y = uSpreadY.y - t * h;
          p.x += sin(uTime * .8 + seed * 30.0) * 1.8 + t * 5.0;
          p.z += cos(uTime * .6 + seed * 21.0) * 1.4;
          vA = smoothstep(0., .1, t) * (1.0 - smoothstep(.82, 1., t));
        } else if (uMode < 1.5) {
          p.y = uSpreadY.x + t * h;
          p.x += sin(uTime * .5 + seed * 24.0) * 2.2;
          p.z += cos(uTime * .4 + seed * 17.0) * 2.0;
          vA = sin(t * 3.14159) * (.5 + .5 * sin(uTime * 2. + seed * 40.));
        } else if (uMode < 2.5) {
          p.y = uSpreadY.x + t * h;
          p.x += sin(uTime * 1.3 + seed * 20.0) * .9 + t * 2.0;
          p.z += cos(uTime * 1.1 + seed * 11.0) * .8;
          vA = sin(t * 3.14159) * (.45 + .55 * sin(uTime * 6. + seed * 50.));
        } else {
          p.x += sin(uTime * .25 + seed * 12.0) * 2.6;
          p.z += cos(uTime * .22 + seed * 9.0) * 2.4;
          p.y += sin(uTime * .4 + seed * 18.0) * .9;
          vA = .35 + .35 * sin(uTime * 1.2 + seed * 30.);
        }
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = uSize * (1.0 + seed * .8) * (26.0 / max(1.0, -mv.z));
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform sampler2D uTex; uniform vec3 uColor; uniform float uOpacity;
      varying float vA;
      void main(){
        vec4 t = texture2D(uTex, gl_PointCoord);
        gl_FragColor = vec4(uColor, t.a * vA * uOpacity);
      }`,
  });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  pts.renderOrder = 3;
  world.group.add(pts);
  addUpdater((t) => { mat.uniforms.uTime.value = t; });
  return { pts, mat };
}

export function makeWater({
  x, z, w = 18, d = 14, y = null,
  color = 0x2a3a40, sky = 0x7a8a80, sun = 0xffd9a8, opacity = .88,
} = {}) {
  const gy = y === null ? world.groundHeight(x, z) - .16 : y;
  const geo = new THREE.PlaneGeometry(w, d, 1, 1);
  geo.rotateX(-Math.PI / 2);
  /* 不做真反射（Reflector 在多光源场景里会把整屏盖住）：
   * 菲涅尔混天色 + 两层流动噪声扰动法线 + 太阳高光，
   * 在暗色场景里足够像一面静水。 */
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uDeep: { value: new THREE.Color(color) },
      uSky: { value: new THREE.Color(sky) },
      uSun: { value: new THREE.Color(sun) },
      uSunDir: { value: (envCache?.sky?.sunDir || new THREE.Vector3(-0.4, 0.3, -0.8)).clone().normalize() },
      uOpacity: { value: opacity },
    },
    vertexShader: `
      varying vec3 vWorld;
      varying vec2 vUv;
      void main(){
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorld = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: `
      varying vec3 vWorld;
      varying vec2 vUv;
      uniform float uTime;
      uniform vec3 uDeep; uniform vec3 uSky; uniform vec3 uSun; uniform vec3 uSunDir; uniform float uOpacity;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); }
      float noise(vec2 p){ vec2 i=floor(p); vec2 f=fract(p); vec2 u=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x), mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x), u.y); }
      float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<4;i++){ v+=a*noise(p); p*=2.03; a*=.5; } return v; }
      void main(){
        vec2 p = vWorld.xz * .32;
        float n1 = fbm(p + vec2(uTime * .045, uTime * .018));
        float n2 = fbm(p * 1.74 - vec2(uTime * .026, -uTime * .034));
        vec3 n = normalize(vec3((n1 - .5) * .38, 1.0, (n2 - .5) * .38));
        vec3 viewDir = normalize(cameraPosition - vWorld);
        float fres = pow(1.0 - max(dot(viewDir, n), 0.0), 2.4);
        vec3 col = mix(uDeep, uSky, clamp(fres * .9, 0.0, .82));
        vec3 r = reflect(-viewDir, n);
        vec3 sd = normalize(uSunDir);
        float spec = pow(max(dot(r, sd), 0.0), 160.0);
        col += uSun * spec * 1.7;
        float glint = pow(max(dot(r, sd), 0.0), 12.0);
        col += uSun * glint * .07;
        float ripple = smoothstep(.58, .78, n1) * .035;
        col += ripple;
        float edge = smoothstep(0.0, .14, vUv.x) * smoothstep(1.0, .86, vUv.x)
                   * smoothstep(0.0, .14, vUv.y) * smoothstep(1.0, .86, vUv.y);
        gl_FragColor = vec4(col, uOpacity * edge);
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, gy, z);
  mesh.renderOrder = 1;
  world.group.add(mesh);
  addUpdater((t) => { mat.uniforms.uTime.value = t; });
  return mesh;
}

/* -------------------------------------------------------------------------- */
/* 程序化环境音                                                               */
/* -------------------------------------------------------------------------- */

/* 四张图的音频档：风/底噪/水位/剑鸣/随机音间隔/场景总线增益。
   q=low 默认关闭；需要低画质也出声时加 ?audio=1。 */
const AUDIO_PROFILES = {
  wuling: {
    master: .55,
    wind: { gain: .05, freq: 420, q: .9, lfo: 150 },
    drone: 55,
    tick: [1500, 4200],
    sfx: 1,
  },
  yaogu: {
    master: .55,
    wind: { gain: .026, freq: 300, q: 1.1, lfo: 110 },
    drone: 46,
    water: .022,
    tick: [700, 1900],
    sfx: .95,
  },
  jianzhong: {
    master: .5,
    wind: { gain: .08, freq: 720, q: .6, lfo: 260 },
    drone: 41,
    hum: .014,
    tick: [2600, 5600],
    sfx: .9,
  },
  leize: {
    master: .52,
    wind: { gain: .05, freq: 520, q: .8, lfo: 190 },
    drone: 38,
    rain: .034,
    tick: [1800, 4200],
    sfx: .92,
  },
};
const AUDIO_DISABLED = LOW && QUERY.get('audio') !== '1';

/* 音量统一走主游戏的 SETTINGS_KEY；秘境只保留自己的阶段音色与局部静音。 */
function musicVolume() {
  return audioLevels().music;
}
function audioLevel(base) {
  return ambience.muted || ambience.disabled ? 0 : base;
}

/* 四图各有主题曲：与主游戏共用 assets/voice/bgm，不另造音频文件。 */
const THEME_TRACKS = {
  wuling: 'bgm-1',
  yaogu: 'bgm-2',
  jianzhong: 'bgm-3',
  leize: 'bgm-4',
};
const THEME_GAIN = .28;
const THEME_DUCK = .06;
const theme = { el: null, id: '', wanted: false, ducked: false };

export const ambience = {
  ctx: null,
  bus: null,
  master: null,   // 环境/音效阶段音色 → 音效总线
  music: null,    // Boss 阶段音色 → 音乐总线
  started: false,
  muted: false,
  disabled: AUDIO_DISABLED,
  nodes: [],
  timers: [],
  profile: '',
  layers: [],
  level: .55,
  lastSfx: '',
  lastGain: 0,
};
function audioCtx() {
  if (ambience.disabled) return null;
  if (ambience.ctx) return ambience.ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  try {
    ambience.ctx = new AC();
    ambience.bus = createAudioBus(ambience.ctx);
    ambience.master = ambience.ctx.createGain();
    ambience.master.gain.value = audioLevel(.55);
    ambience.master.connect(ambience.bus.sfx);
    ambience.music = ambience.ctx.createGain();
    ambience.music.gain.value = ambience.muted ? 0 : 1;
    ambience.music.connect(ambience.bus.music);
  } catch { return null; }
  return ambience.ctx;
}
function noiseBuffer(ctx, sec = 2) {
  const b = ctx.createBuffer(1, ctx.sampleRate * sec, ctx.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return b;
}
function clearAmbience() {
  ambience.timers.forEach((t) => clearTimeout(t));
  ambience.timers.length = 0;
  ambience.nodes.forEach((n) => { try { n.stop ? n.stop() : n.disconnect(); } catch {} });
  ambience.nodes.length = 0;
  ambience.layers.length = 0;
}

/* 药谷的水：低通白噪 + 慢速增益呼吸，比纯风更“湿”。 */
function addWaterLayer(ctx, master, level, t0) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(ctx, 4);
  src.loop = true;
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 520;
  lp.Q.value = .4;
  const g = ctx.createGain();
  g.gain.value = level;
  src.connect(lp).connect(g).connect(master);
  src.start(t0);
  const lfo = ctx.createOscillator();
  lfo.frequency.value = .11;
  const lg = ctx.createGain();
  lg.gain.value = level * .45;
  lfo.connect(lg).connect(g.gain);
  lfo.start(t0);
  ambience.nodes.push(src, lp, g, lfo, lg);
  ambience.layers.push('water');
}

/* 雷泽的雨：高通白噪铺一层细密雨声，慢慢起伏。 */
function addRainLayer(ctx, master, level, t0) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(ctx, 4);
  src.loop = true;
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 1400;
  hp.Q.value = .25;
  const g = ctx.createGain();
  g.gain.value = level;
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 8200;
  src.connect(hp).connect(lp).connect(g).connect(master);
  src.start(t0);
  const lfo = ctx.createOscillator();
  lfo.frequency.value = .09;
  const lg = ctx.createGain();
  lg.gain.value = level * .3;
  lfo.connect(lg).connect(g.gain);
  lfo.start(t0);
  ambience.nodes.push(src, hp, lp, g, lfo, lg);
  ambience.layers.push('rain');
}

/* 剑冢的剑鸣：两个高频正弦轻微失谐，带 5–7Hz 颤音。 */
function addSwordHum(ctx, master, level, t0) {
  [880, 1318.5].forEach((f, i) => {
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.value = f;
    const g = ctx.createGain();
    g.gain.value = level * (i ? .5 : 1);
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 5.2 + i * 1.7;
    const lg = ctx.createGain();
    lg.gain.value = level * .35;
    lfo.connect(lg).connect(g.gain);
    o.connect(g).connect(master);
    o.start(t0);
    lfo.start(t0);
    ambience.nodes.push(o, g, lfo, lg);
  });
  ambience.layers.push('hum');
}

export function startAmbience(profile = 'wuling') {
  const ctx = audioCtx();
  if (!ctx || ambience.muted || ambience.disabled) return null;
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  if (ambience.started && ambience.profile === profile) return ctx;
  clearAmbience();
  const cfg = AUDIO_PROFILES[profile] || AUDIO_PROFILES.wuling;
  ambience.started = true;
  ambience.profile = profile;
  ambience.level = cfg.master;
  const master = ambience.master;
  master.gain.value = audioLevel(cfg.master);
  const t0 = ctx.currentTime;

  /* 风：白噪 → 带通，慢 LFO 推着滤波走。 */
  const wind = ctx.createBufferSource();
  wind.buffer = noiseBuffer(ctx, 3);
  wind.loop = true;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = cfg.wind.freq;
  bp.Q.value = cfg.wind.q;
  const wg = ctx.createGain();
  wg.gain.value = cfg.wind.gain;
  wind.connect(bp).connect(wg).connect(master);
  wind.start(t0);
  ambience.nodes.push(wind, bp, wg);
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoG = ctx.createGain();
  lfoG.gain.value = cfg.wind.lfo;
  lfo.connect(lfoG).connect(bp.frequency);
  lfo.start(t0);
  ambience.nodes.push(lfo, lfoG);
  ambience.layers.push('wind');

  /* 低音持续音：让寂静有重量。 */
  const droneBase = cfg.drone;
  [1, 1.5, 2.02].forEach((mul, i) => {
    const o = ctx.createOscillator();
    o.type = i === 2 ? 'triangle' : 'sine';
    o.frequency.value = droneBase * mul;
    const g = ctx.createGain();
    g.gain.value = i === 0 ? 0.035 : 0.014;
    o.connect(g).connect(master);
    o.start(t0);
    ambience.nodes.push(o, g);
  });

  ambience.layers.push('drone');
  if (cfg.water) addWaterLayer(ctx, master, cfg.water, t0);
  if (cfg.rain) addRainLayer(ctx, master, cfg.rain, t0);
  if (cfg.hum) addSwordHum(ctx, master, cfg.hum, t0);

  /* 随机小声音：雾林鸟鸣、药谷虫鸣、剑冢铁器剑鸣。 */
  const tick = () => {
    if (!ambience.started || ambience.muted || ambience.disabled) return;
    const ctx2 = ambience.ctx;
    if (!ctx2) return;
    const now = ctx2.currentTime;
    if (profile === 'yaogu') {
      if (!ambience.layers.includes('insects')) ambience.layers.push('insects');
      const n = 3 + Math.floor(Math.random() * 3);
      for (let k = 0; k < n; k++) {
        const at = now + k * (.07 + Math.random() * .03);
        const o = ctx2.createOscillator();
        o.type = 'sine';
        const f = 3000 + Math.random() * 2400;
        o.frequency.setValueAtTime(f, at);
        o.frequency.exponentialRampToValueAtTime(f * .62, at + .06);
        const g = ctx2.createGain();
        g.gain.setValueAtTime(0.0001, at);
        g.gain.exponentialRampToValueAtTime(.009, at + .008);
        g.gain.exponentialRampToValueAtTime(0.0001, at + .09);
        const pan = ctx2.createStereoPanner ? ctx2.createStereoPanner() : null;
        if (pan) {
          pan.pan.value = Math.random() * 1.4 - .7;
          o.connect(g).connect(pan).connect(master);
        } else o.connect(g).connect(master);
        o.start(at); o.stop(at + .1);
      }
    } else if (profile === 'jianzhong') {
      if (!ambience.layers.includes('metal')) ambience.layers.push('metal');
      const base = 1100 + Math.random() * 1600;
      [1, 2.7].forEach((mul, i) => {
        const o = ctx2.createOscillator();
        o.type = 'triangle';
        o.frequency.value = base * mul;
        const g = ctx2.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(.011 / (i + 1), now + .004);
        g.gain.exponentialRampToValueAtTime(0.0001, now + .7 + i * .2);
        const pan = ctx2.createStereoPanner ? ctx2.createStereoPanner() : null;
        if (pan) {
          pan.pan.value = Math.random() * 1.4 - .7;
          o.connect(g).connect(pan).connect(master);
        } else o.connect(g).connect(master);
        o.start(now); o.stop(now + .95);
      });
    } else if (profile === 'leize') {
      if (!ambience.layers.includes('thunder')) ambience.layers.push('thunder');
      const o = ctx2.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(64, now);
      o.frequency.exponentialRampToValueAtTime(27, now + 1.5);
      const g = ctx2.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(.05, now + .08);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 1.9);
      const pan = ctx2.createStereoPanner ? ctx2.createStereoPanner() : null;
      if (pan) {
        pan.pan.value = Math.random() * 1.2 - .6;
        o.connect(g).connect(pan).connect(master);
      } else o.connect(g).connect(master);
      o.start(now); o.stop(now + 2.0);
    } else {
      if (!ambience.layers.includes('birds')) ambience.layers.push('birds');
      const n = 2 + Math.floor(Math.random() * 2);
      const base = 1700 + Math.random() * 1400;
      for (let k = 0; k < n; k++) {
        const at = now + k * (.08 + Math.random() * .04);
        const f = base * (1 + k * .13);
        const o = ctx2.createOscillator();
        o.type = 'sine';
        o.frequency.setValueAtTime(f, at);
        o.frequency.exponentialRampToValueAtTime(f * 1.14, at + .045);
        o.frequency.exponentialRampToValueAtTime(f * .9, at + .12);
        const g = ctx2.createGain();
        g.gain.setValueAtTime(0.0001, at);
        g.gain.exponentialRampToValueAtTime(.014, at + .012);
        g.gain.exponentialRampToValueAtTime(0.0001, at + .14);
        const pan = ctx2.createStereoPanner ? ctx2.createStereoPanner() : null;
        if (pan) {
          pan.pan.value = Math.random() * 1.6 - .8;
          o.connect(g).connect(pan).connect(master);
        } else o.connect(g).connect(master);
        o.start(at); o.stop(at + .16);
      }
    }
    const [min, max] = cfg.tick;
    ambience.timers.push(setTimeout(tick, min + Math.random() * (max - min)));
  };
  ambience.timers.push(setTimeout(tick, cfg.tick[0]));

  /* 远处的钟：每 42 秒一下，只给山里的时间一点刻度。 */
  const bell = () => {
    if (!ambience.started || ambience.muted) return;
    const c = ambience.ctx;
    if (!c) return;
    const now = c.currentTime;
    [1, 2.4, 3.9].forEach((mul, i) => {
      const o = c.createOscillator();
      o.type = 'sine';
      o.frequency.value = 98 * mul;
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.02 / (i + 1), now + .02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 4.2);
      o.connect(g).connect(master);
      o.start(now); o.stop(now + 4.4);
    });
    ambience.timers.push(setTimeout(bell, 42000));
  };
  ambience.timers.push(setTimeout(bell, 9000));
  startTheme(profile);
  return ctx;
}
function syncThemeVolume() {
  if (!theme.el) return;
  const v = musicVolume();
  theme.el.volume = (theme.ducked ? THEME_DUCK : THEME_GAIN) * v;
  if (ambience.muted || ambience.disabled || v <= 0) {
    try { theme.el.pause(); } catch { /* ignore */ }
  } else if (theme.wanted) {
    const p = theme.el.play();
    if (p && p.catch) p.catch(() => { /* 等下一次手势 */ });
  }
}
export function startTheme(profile = 'wuling') {
  stopTheme();
  if (AUDIO_DISABLED || !musicVolume()) return;
  const track = THEME_TRACKS[profile] || THEME_TRACKS.wuling;
  try {
    const el = new Audio(ASSET + 'voice/bgm/' + track + '.mp3');
    el.loop = true;
    el.preload = 'auto';
    el.volume = THEME_GAIN * musicVolume();
    const p = el.play();
    if (p && p.catch) p.catch(() => { /* 浏览器未解锁时静音，等手势 */ });
    theme.el = el;
    theme.id = profile;
    theme.wanted = true;
    theme.ducked = false;
  } catch { /* 没有音频就只留程序化环境音 */ }
}
export function stopTheme() {
  theme.wanted = false;
  theme.ducked = false;
  theme.id = '';
  if (theme.el) {
    try { theme.el.pause(); } catch { /* ignore */ }
    theme.el = null;
  }
}
/** Boss 音乐起来时把主题曲压到背景，不切断氛围。 */
export function setThemeDuck(on) {
  if (theme.ducked === !!on) return;
  theme.ducked = !!on;
  syncThemeVolume();
}
export function syncAudioLevels() {
  if (ambience.ctx && ambience.bus) {
    ambience.bus.sync();
    const t = ambience.ctx.currentTime;
    if (ambience.master) ambience.master.gain.setTargetAtTime(audioLevel(ambience.level || .55), t, .08);
    if (ambience.music) ambience.music.gain.setTargetAtTime(ambience.muted ? 0 : 1, t, .08);
  }
  syncThemeVolume();
}
export function setAmbienceMuted(m) {
  ambience.muted = m;
  syncAudioLevels();
}
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (ev) => {
    if (ev.key === SETTINGS_KEY) syncAudioLevels();
  });
  window.addEventListener(AUDIO_SETTINGS_EVENT, syncAudioLevels);
}
export function getAudioState() {
  return {
    disabled: ambience.disabled,
    started: ambience.started,
    profile: ambience.profile,
    ctx: !!ambience.ctx,
    state: ambience.ctx?.state || 'none',
    muted: ambience.muted,
    master: +(ambience.master?.gain.value ?? 0).toFixed(3),
    bus: {
      master: +(ambience.bus?.master.gain.value ?? 0).toFixed(3),
      music: +(ambience.bus?.music.gain.value ?? 0).toFixed(3),
      sfx: +(ambience.bus?.sfx.gain.value ?? 0).toFixed(3),
    },
    layers: ambience.layers.slice(),
    lastSfx: ambience.lastSfx,
    lastGain: ambience.lastGain,
    nodes: ambience.nodes.length,
    theme: { id: theme.id, wanted: theme.wanted, ducked: theme.ducked, playing: !!theme.el && !theme.el.paused },
    boss: {
      on: bossMusic.on,
      phase: bossMusic.phase,
      gain: bossMusic.on ? (bossMusic.phase === 2 ? .09 : .055) : 0,
    },
  };
}

/* 关底音乐：低频底鼓 + 小二度持续音；二相加速度并抬高高频锯齿。
   q=low 下 audioCtx() 返回 null，整段直接跳过。 */
export const bossMusic = { on: false, phase: 1, gain: null, high: null, lfo: null, nodes: [] };
export function startBossMusic(phase = 1) {
  const ctx = audioCtx();
  if (!ctx || ambience.disabled) return;
  setThemeDuck(true);
  if (bossMusic.on) { setBossPhase(phase); return; }
  const now = ctx.currentTime;
  const g = ctx.createGain();
  g.gain.setValueAtTime(.0001, now);
  g.gain.exponentialRampToValueAtTime(phase === 2 ? .085 : .055, now + 1.2);
  g.connect(ambience.music);
  const nodes = [g];
  [55, 82.5, 110].forEach((f, i) => {
    const o = ctx.createOscillator();
    o.type = i === 2 ? 'triangle' : 'sine';
    o.frequency.value = f;
    o.detune.value = i * 4 - 4;
    const og = ctx.createGain();
    og.gain.value = .5 / (i + 1);
    o.connect(og).connect(g);
    o.start(now);
    nodes.push(o, og);
  });
  const high = ctx.createOscillator();
  high.type = 'sawtooth';
  high.frequency.value = 330;
  const hg = ctx.createGain();
  hg.gain.value = 0;
  high.connect(hg).connect(g);
  high.start(now);
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 1.7;
  const lg = ctx.createGain();
  lg.gain.value = .018;
  lfo.connect(lg).connect(g.gain);
  lfo.start(now);
  nodes.push(high, hg, lfo, lg);
  bossMusic.gain = g;
  bossMusic.high = hg;
  bossMusic.lfo = lfo;
  bossMusic.nodes = nodes;
  bossMusic.on = true;
  bossMusic.phase = phase;
  if (phase === 2) { bossMusic.phase = 1; setBossPhase(2); }
}
export function setBossPhase(phase) {
  if (!bossMusic.on || !bossMusic.gain) return;
  if (bossMusic.phase === phase) return;
  bossMusic.phase = phase;
  const ctx = ambience.ctx;
  if (!ctx) return;
  const now = ctx.currentTime;
  const g = bossMusic.gain.gain;
  g.cancelScheduledValues(now);
  g.setValueAtTime(Math.max(.0001, g.value), now);
  g.exponentialRampToValueAtTime(phase === 2 ? .09 : .055, now + .35);
  if (bossMusic.high) bossMusic.high.gain.linearRampToValueAtTime(phase === 2 ? .012 : 0, now + .35);
  if (bossMusic.lfo) bossMusic.lfo.frequency.linearRampToValueAtTime(phase === 2 ? 3.2 : 1.7, now + .35);
}
export function stopBossMusic() {
  if (!bossMusic.on) return;
  bossMusic.on = false;
  setThemeDuck(false);
  const ctx = ambience.ctx;
  const g = bossMusic.gain;
  const nodes = bossMusic.nodes;
  bossMusic.gain = null;
  bossMusic.high = null;
  bossMusic.lfo = null;
  bossMusic.nodes = [];
  if (!ctx || !g) return;
  const now = ctx.currentTime;
  g.gain.cancelScheduledValues(now);
  g.gain.setValueAtTime(Math.max(.0001, g.gain.value), now);
  g.gain.exponentialRampToValueAtTime(.0001, now + .55);
  nodes.forEach((n) => {
    try {
      if (n.stop) n.stop(now + .6);
      else if (n.disconnect) setTimeout(() => { try { n.disconnect(); } catch {} }, 650);
    } catch {}
  });
}

/* -------------------------------------------------------------------------- */
/* 动作音效：全部现场合成，不依赖音频文件                                     */
/* -------------------------------------------------------------------------- */

let sfxNoise = null;
function sfxSource(ctx) {
  if (!sfxNoise) sfxNoise = noiseBuffer(ctx, 1);
  const s = ctx.createBufferSource();
  s.buffer = sfxNoise;
  return s;
}
function sfxGainAt(at) {
  if (!at) return 1;
  const dx = at.x - camera.position.x;
  const dy = (at.y ?? 0) - camera.position.y;
  const dz = at.z - camera.position.z;
  return clamp(1 - Math.sqrt(dx * dx + dy * dy + dz * dz) / 48, .06, 1);
}
export function sfx(name, at = null) {
  const ctx = ambience.ctx;
  if (ambience.disabled || !ctx || ambience.muted || !ambience.master) return 0;
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  const now = ctx.currentTime;
  const master = ambience.master;
  const outGain = sfxGainAt(at) * (AUDIO_PROFILES[ambience.profile]?.sfx ?? 1);
  ambience.lastSfx = name;
  ambience.lastGain = Math.round(outGain * 1000) / 1000;
  const env = (v, dur, when = now) => {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(Math.max(1e-4, v * outGain), when + .01);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    g.connect(master);
    return g;
  };
  if (name === 'slash') {
    const src = sfxSource(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 1.1;
    bp.frequency.setValueAtTime(2400, now);
    bp.frequency.exponentialRampToValueAtTime(520, now + .14);
    src.connect(bp).connect(env(.085, .17));
    src.start(now);
    src.stop(now + .19);
  } else if (name === 'qi') {
    const src = sfxSource(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 2.4;
    bp.frequency.setValueAtTime(320, now);
    bp.frequency.exponentialRampToValueAtTime(1800, now + .38);
    src.connect(bp).connect(env(.07, .45));
    src.start(now);
    src.stop(now + .48);
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(180, now);
    o.frequency.exponentialRampToValueAtTime(90, now + .4);
    o.connect(env(.05, .42));
    o.start(now);
    o.stop(now + .44);
  } else if (name === 'hit') {
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(150, now);
    o.frequency.exponentialRampToValueAtTime(58, now + .13);
    o.connect(env(.11, .17));
    o.start(now);
    o.stop(now + .19);
    const src = sfxSource(ctx);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 880;
    src.connect(lp).connect(env(.055, .09));
    src.start(now);
    src.stop(now + .11);
  } else if (name === 'parry') {
    /* 正面格挡：高频金属碰响 + 短噪声，和肉体命中区分。 */
    [1560, 2340].forEach((f, i) => {
      const o = ctx.createOscillator();
      o.type = i ? 'square' : 'triangle';
      o.frequency.setValueAtTime(f, now);
      o.frequency.exponentialRampToValueAtTime(f * .88, now + .16);
      o.connect(env(i ? .028 : .045, .2));
      o.start(now);
      o.stop(now + .22);
    });
    const psrc = sfxSource(ctx);
    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.Q.value = 1.6;
    hp.frequency.setValueAtTime(4600, now);
    hp.frequency.exponentialRampToValueAtTime(2400, now + .12);
    psrc.connect(hp).connect(env(.05, .13));
    psrc.start(now);
    psrc.stop(now + .15);
  } else if (name === 'dodge') {
    /* 闪避成功：短促的气流呼啸，和受击的闷响分开。 */
    const src = sfxSource(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = .9;
    bp.frequency.setValueAtTime(680, now);
    bp.frequency.exponentialRampToValueAtTime(2500, now + .14);
    src.connect(bp).connect(env(.06, .18));
    src.start(now);
    src.stop(now + .2);
  } else if (name === 'charge') {
    /* 守药兽冲锋：低频蹄声 + 上扬噪声，起手就能听出来。 */
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(70, now);
    o.frequency.exponentialRampToValueAtTime(130, now + .34);
    o.connect(env(.05, .4));
    o.start(now);
    o.stop(now + .42);
    const n = sfxSource(ctx);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 520;
    n.connect(lp).connect(env(.06, .34));
    n.start(now);
    n.stop(now + .36);
  } else if (name === 'guardBreak') {
    /* 破防：低频裂响 + 碎骨噪声，比格挡更长、更闷。 */
    const o = ctx.createOscillator();
    o.type = 'square';
    o.frequency.setValueAtTime(128, now);
    o.frequency.exponentialRampToValueAtTime(46, now + .34);
    o.connect(env(.06, .42));
    o.start(now);
    o.stop(now + .46);
    const bsrc = sfxSource(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = .8;
    bp.frequency.setValueAtTime(1300, now);
    bp.frequency.exponentialRampToValueAtTime(260, now + .42);
    bsrc.connect(bp).connect(env(.075, .48));
    bsrc.start(now);
    bsrc.stop(now + .5);
  } else if (name === 'locked') {
    /* 锁住的机关：闷木声，不刺耳，提示“差东西”。 */
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(170, now);
    o.frequency.exponentialRampToValueAtTime(82, now + .16);
    o.connect(env(.055, .2));
    o.start(now);
    o.stop(now + .22);
  } else if (name === 'hurt') {
    const o = ctx.createOscillator();
    o.type = 'triangle';
    o.frequency.setValueAtTime(96, now);
    o.frequency.exponentialRampToValueAtTime(52, now + .3);
    o.connect(env(.09, .36));
    o.start(now);
    o.stop(now + .38);
  } else if (name === 'pickup') {
    [660, 990].forEach((f, i) => {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = f;
      const at = now + i * .075;
      o.connect(env(.04, .24, at));
      o.start(at);
      o.stop(at + .26);
    });
  } else if (name === 'shrine') {
    [220, 330, 440].forEach((f, i) => {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = f;
      const at = now + i * .05;
      o.connect(env(.045, 1.5, at));
      o.start(at);
      o.stop(at + 1.55);
    });
  } else if (name === 'boss') {
    /* 守关者登场/转相：低频钟腔叠一层风声，压住环境音。 */
    [55, 82.5, 110, 165].forEach((f, i) => {
      const o = ctx.createOscillator();
      o.type = i > 1 ? 'triangle' : 'sine';
      o.frequency.setValueAtTime(f, now);
      o.frequency.exponentialRampToValueAtTime(f * .86, now + 2.2);
      o.connect(env(.05 / (i + 1), 2.4 - i * .3));
      o.start(now);
      o.stop(now + 2.6);
    });
    const src = sfxSource(ctx);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1100, now);
    lp.frequency.exponentialRampToValueAtTime(260, now + 1.5);
    src.connect(lp).connect(env(.045, 1.7));
    src.start(now);
    src.stop(now + 1.8);
  } else if (name === 'gate') {
    const src = sfxSource(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = .7;
    bp.frequency.setValueAtTime(280, now);
    bp.frequency.exponentialRampToValueAtTime(1500, now + .5);
    src.connect(bp).connect(env(.06, .72));
    src.start(now);
    src.stop(now + .75);
  }
  return ambience.lastGain;
}

/* -------------------------------------------------------------------------- */
/* 尺寸与画质                                                                 */
/* -------------------------------------------------------------------------- */

export function resize() {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  composer.setSize(innerWidth, innerHeight);
}
window.addEventListener('resize', resize);

export const quality = {
  tier: 0,
  auto: true,
  ema: 1 / 60,
  badT: 0,
  goodT: 0,
  lockT: 2.5,
};
export function applyTier(i) {
  quality.tier = clamp(Math.round(i), 0, REALM_TIERS.length - 1);
  const q = realmTierAt(quality.tier, LOW);
  const ratio = Math.min(devicePixelRatio || 1, q.pixel);
  if (Math.abs(renderer.getPixelRatio() - ratio) > 0.001) renderer.setPixelRatio(ratio);
  if (sun.shadow.mapSize.x !== q.shadow) {
    if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
    sun.shadow.mapSize.set(q.shadow, q.shadow);
  }
  /* DOF 跟着档位走：high .00075 / medium .00060 / low 关闭。 */
  if (bokeh) {
    bokeh.enabled = !!q.dof;
    if (q.dof) {
      if (bokeh.uniforms.aperture) bokeh.uniforms.aperture.value = q.dof.aperture;
      if (bokeh.uniforms.maxblur) bokeh.uniforms.maxblur.value = q.dof.maxblur;
    }
  }
  const base = envCache?.bloom?.strength ?? 0.18;
  bloom.strength = base * q.bloom;
  resize();
}
export function sampleQuality(dt) {
  if (!quality.auto || !(dt > 0) || dt > .5) return;
  quality.ema += (dt - quality.ema) * .08;
  if (quality.lockT > 0) { quality.lockT -= dt; return; }
  if (quality.ema > 1 / 40) {
    quality.badT += dt;
    quality.goodT = Math.max(0, quality.goodT - dt * .5);
  } else if (quality.ema < 1 / 56) {
    quality.goodT += dt;
    quality.badT = Math.max(0, quality.badT - dt * .5);
  } else {
    quality.badT = Math.max(0, quality.badT - dt);
    quality.goodT = Math.max(0, quality.goodT - dt);
  }
  if (quality.badT > 1.6 && quality.tier < 2) { applyTier(quality.tier + 1); quality.lockT = 2.4; quality.badT = 0; }
  else if (quality.goodT > 7 && quality.tier > 0) { applyTier(quality.tier - 1); quality.lockT = 3; quality.goodT = 0; }
}
