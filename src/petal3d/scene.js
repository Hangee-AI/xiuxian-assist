/* 风回原 3D · 舞台
 * 月夜、云海、远山、星、飘瓣，外加 Bloom。
 * 画面全程序化，不加载贴图。
 */
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { Pass, FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';
import { FXAAShader } from 'three/examples/jsm/shaders/FXAAShader.js';
import { radialTexture, glowTexture, cloudTexture, petalTexture } from './tex.js';
import { islandH } from './island.js';

export const MOON_DIR = new THREE.Vector3(-0.42, 0.66, -0.62).normalize();
export const FOG_COLOR = new THREE.Color(0xbdd9e8);

/* 一趟九十息：前一半清亮的白天，后一半日头往西沉，落风时云海染金。
 * 每组两个色：白天 / 金霞。stage.update 按进度插值。 */
const DUSK = {
  skyTop: [new THREE.Color(0x2465ae), new THREE.Color(0x33487a)],
  skyMid: [new THREE.Color(0x5aa6dd), new THREE.Color(0xcfa9b6)],
  skyHor: [new THREE.Color(0xbcd9ea), new THREE.Color(0xffc489)],
  fog: [new THREE.Color(0xbdd9e8), new THREE.Color(0xf0cf9c)],
  hemiSky: [new THREE.Color(0xd6ecff), new THREE.Color(0xc39a9a)],
  hemiGnd: [new THREE.Color(0x6f8a4e), new THREE.Color(0x74643a)],
  sun: [new THREE.Color(0xfff2da), new THREE.Color(0xffa25c)],
  cloudLit: [new THREE.Color(0xa9cad8), new THREE.Color(0xf7cda1)],
  cloudDeep: [new THREE.Color(0x38657f), new THREE.Color(0x5b5874)],
};

function smooth01(a, b, x) {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

const SKY_VERT = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SKY_FRAG = /* glsl */ `
  uniform vec3 uTop;
  uniform vec3 uMid;
  uniform vec3 uHorizon;
  uniform vec3 uMoon;
  uniform vec3 uMoonDir;
  varying vec3 vDir;

  void main() {
    vec3 d = normalize(vDir);
    float h = d.y;
    vec3 col = mix(uHorizon, uMid, smoothstep(-0.04, 0.30, h));
    col = mix(col, uTop, smoothstep(0.24, 0.92, h));

    float m = max(dot(d, uMoonDir), 0.0);
    col += uMoon * (pow(m, 8.0) * 0.05 + pow(m, 80.0) * 0.16 + pow(m, 600.0) * 0.95);

    // 三层卷云带：高频 fbm 打碎边缘，低层云被太阳染色
    vec2 sp = d.xz / max(0.12, h + 0.45);
    float cloud = 0.0;
    for (int i = 0; i < 3; i++) {
      float fi = float(i);
      vec2 q = sp * (1.1 + fi * 0.7) + vec2(fi * 7.3, fi * 3.1);
      float v = sin(q.x) * 0.5 + sin(q.y * 0.8 + q.x * 0.4) * 0.3 + sin(q.x * 2.7 - q.y) * 0.2;
      float band = exp(-pow((h - (0.18 + fi * 0.20)) * (7.0 - fi * 1.5), 2.0));
      cloud += band * smoothstep(0.1, 0.65, v) * (0.10 - fi * 0.022);
    }
    // 云缘向太阳的一侧镀金
    float sunSide = pow(max(dot(d, uMoonDir), 0.0), 3.0);
    col += mix(vec3(0.92, 0.96, 1.0), uMoon, sunSide * 0.8) * cloud;

    // 贴近地平线的一线亮
    col += vec3(0.10, 0.09, 0.06) * exp(-abs(h) * 12.0);
    gl_FragColor = vec4(col, 1.0);
  }
`;

const CLOUD_VERT = /* glsl */ `
  uniform float uTime;
  varying vec3 vWorld;
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  void main() {
    vec3 p = position;
    vec2 q = (p.xz + vec2(uTime * 1.6, uTime * 0.7)) * 0.018;
    float n = noise(q) * 0.6 + noise(q * 2.3) * 0.3;
    p.y += (n - 0.45) * 5.2;
    vec4 wp = modelMatrix * vec4(p, 1.0);
    vWorld = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const CLOUD_FRAG = /* glsl */ `
  uniform vec3 uDeep;
  uniform vec3 uLit;
  uniform vec3 uMoon;
  uniform vec3 uFog;
  uniform float uTime;
  uniform float uAlpha;
  uniform vec2 uScroll;
  varying vec3 vWorld;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.03;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 p = (vWorld.xz + uScroll) * 0.010;
    float drift = uTime * 0.014;
    float n = fbm(p + vec2(drift, drift * 0.6));
    float n2 = fbm(p * 2.6 - vec2(drift * 1.7, 0.0));
    float h = clamp(0.28 + n * 0.82 + n2 * 0.32, 0.0, 1.0);
    vec3 col = mix(uDeep, uLit, smoothstep(0.24, 0.98, h));

    // 月光洒在云脊上
    float ridge = smoothstep(0.55, 0.95, h);
    float glint = pow(max(0.0, sin(vWorld.x * 0.085 + vWorld.z * 0.12 + n * 9.0 + uTime * 0.5)), 22.0);
    col += uMoon * (ridge * 0.075 + glint * 0.10);

    float dist = length(cameraPosition - vWorld);
    col = mix(col, uFog, smoothstep(240.0, 900.0, dist));
    gl_FragColor = vec4(col, uAlpha);
  }
`;

const MOUNTAIN_VERT = /* glsl */ `
  varying float vH;
  varying vec3 vN;
  void main() {
    vH = clamp(position.y + 0.5, 0.0, 1.0);
    vN = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const MOUNTAIN_FRAG = /* glsl */ `
  uniform vec3 uBase;
  uniform vec3 uRim;
  uniform vec3 uMoonDir;
  varying float vH;
  varying vec3 vN;
  void main() {
    float up = pow(vH, 1.35);
    vec3 col = mix(uBase, uBase * 1.9 + uRim * 0.16, up);
    // 山脊朝月的一面被勾亮
    float facing = clamp(dot(normalize(vN), normalize(vec3(uMoonDir.x, 0.3, uMoonDir.z))), 0.0, 1.0);
    col += uRim * pow(facing, 2.4) * (0.05 + up * 0.26);
    col *= 0.72 + 0.28 * vH;
    gl_FragColor = vec4(col, 1.0);
  }
`;

function mountainRing() {
  const group = new THREE.Group();
  const geo = new THREE.ConeGeometry(1, 1, 7, 3, false);
  const count = 34;
  const rim = new THREE.Color(0xd8ecf6);
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + ((i * 7) % 5) * 0.05;
    const r = 860 + ((i * 137) % 300);
    const h = 66 + ((i * 89) % 156);
    // 越远的山越淡，山顶带一点日光
    const t = (r - 850) / 300;
    const base = new THREE.Color(0x6f90a4).lerp(new THREE.Color(0x9db9c8), 0.28 + t * 0.6);
    const c = new THREE.Mesh(
      geo,
      new THREE.ShaderMaterial({
        uniforms: {
          uBase: { value: base },
          uRim: { value: rim.clone() },
          uMoonDir: { value: MOON_DIR.clone() },
        },
        vertexShader: MOUNTAIN_VERT,
        fragmentShader: MOUNTAIN_FRAG,
      })
    );
    c.position.set(Math.cos(a) * r, -40 + h * 0.5, Math.sin(a) * r);
    c.scale.set(56 + ((i * 53) % 128), h, 66 + ((i * 31) % 136));
    c.rotation.y = (i / count) * Math.PI * 2;
    c.rotation.z = (((i * 17) % 7) - 3) * 0.012;
    group.add(c);

    // 旁边再叠一峰，远山才像山，不像一个三角
    if (i % 3 !== 0) {
      const a2 = a + ((i % 2 ? 1 : -1) * 0.045);
      const r2 = r - 56 - ((i * 29) % 90);
      const h2 = h * (0.4 + ((i * 13) % 4) * 0.1);
      const c2 = new THREE.Mesh(geo, c.material);
      c2.position.set(Math.cos(a2) * r2, -40 + h2 * 0.5, Math.sin(a2) * r2);
      c2.scale.set(
        (56 + ((i * 53) % 128)) * 0.6,
        h2,
        (66 + ((i * 31) % 136)) * 0.7
      );
      c2.rotation.y = a2;
      c2.rotation.z = (((i * 11) % 5) - 2) * 0.02;
      group.add(c2);
    }
  }
  return group;
}

/* 32³ LUT，按 1024×32 条带存储。这里烘焙的是风格，不是把颜色写死在
 * 屏幕 shader 里：暗部一点青、亮部一点暖金，整体轻微增饱和与对比。 */
function createGradeLUT() {
  const N = 32;
  const data = new Uint8Array(N * N * N * 4);
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  for (let g = 0; g < N; g++) {
    for (let b = 0; b < N; b++) {
      for (let r = 0; r < N; r++) {
        let R = r / (N - 1), G = g / (N - 1), B = b / (N - 1);
        const lum = R * 0.299 + G * 0.587 + B * 0.114;
        const sat = 1.055;
        R = lum + (R - lum) * sat;
        G = lum + (G - lum) * sat;
        B = lum + (B - lum) * sat;
        R = (R - 0.42) * 1.035 + 0.42;
        G = (G - 0.42) * 1.035 + 0.42;
        B = (B - 0.42) * 1.035 + 0.42;
        const sh = 1 - smooth01(0.10, 0.55, lum);
        const hi = smooth01(0.52, 0.95, lum);
        R += -0.006 * sh + 0.018 * hi;
        G += 0.004 * sh + 0.007 * hi;
        B += 0.012 * sh - 0.012 * hi;
        const i = (g * N * N + b * N + r) * 4;
        data[i] = Math.round(clamp01(R) * 255);
        data[i + 1] = Math.round(clamp01(G) * 255);
        data[i + 2] = Math.round(clamp01(B) * 255);
        data[i + 3] = 255;
      }
    }
  }
  const tex = new THREE.DataTexture(data, N * N, N, THREE.RGBAFormat);
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

/* 屏幕空间阳光光束：半分辨率、16 次深度采样。场景只画一次，直接读
 * RenderPass 所在 readBuffer 的深度；山体遮光，天空和透明云海透光。 */
class SunShaftsPass extends Pass {
  constructor() {
    super();
    this.strength = 0;
    this.target = new THREE.WebGLRenderTarget(1, 1, {
      type: THREE.HalfFloatType,
      depthBuffer: false,
      stencilBuffer: false,
    });
    this.rayUniforms = {
      tDepth: { value: null },
      uSun: { value: new THREE.Vector2(0.5, 0.5) },
    };
    this.compositeUniforms = {
      tDiffuse: { value: null },
      tRays: { value: this.target.texture },
      uColor: { value: new THREE.Color(0xfff2da) },
      uStrength: { value: 0 },
    };
    const vert = /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `;
    this.rayMat = new THREE.ShaderMaterial({
      uniforms: this.rayUniforms,
      vertexShader: vert,
      fragmentShader: /* glsl */ `
        uniform sampler2D tDepth;
        uniform vec2 uSun;
        varying vec2 vUv;
        void main() {
          vec2 uv = vUv;
          vec2 delta = (vUv - uSun) * (0.78 / 16.0);
          float decay = 1.0;
          float sum = 0.0;
          for (int i = 0; i < 16; i++) {
            uv -= delta;
            float d = texture2D(tDepth, uv).x;
            float sky = smoothstep(0.99998, 1.0, d);
            sum += sky * decay;
            decay *= 0.94;
          }
          float rays = sum / 16.0;
          float falloff = exp(-length(vUv - uSun) * 0.32);
          gl_FragColor = vec4(vec3(rays * falloff), 1.0);
        }
      `,
      depthTest: false,
      depthWrite: false,
    });
    this.compositeMat = new THREE.ShaderMaterial({
      uniforms: this.compositeUniforms,
      vertexShader: vert,
      fragmentShader: /* glsl */ `
        uniform sampler2D tDiffuse;
        uniform sampler2D tRays;
        uniform vec3 uColor;
        uniform float uStrength;
        varying vec2 vUv;
        void main() {
          vec4 c = texture2D(tDiffuse, vUv);
          float rays = texture2D(tRays, vUv).r;
          c.rgb += uColor * (rays * uStrength);
          gl_FragColor = c;
        }
      `,
      depthTest: false,
      depthWrite: false,
    });
    this.fsQuad = new FullScreenQuad(this.rayMat);
  }

  setSize(w, h) {
    this.target.setSize(Math.max(1, Math.floor(w / 2)), Math.max(1, Math.floor(h / 2)));
  }

  render(renderer, writeBuffer, readBuffer) {
    this.rayUniforms.tDepth.value = readBuffer.depthTexture;
    this.fsQuad.material = this.rayMat;
    renderer.setRenderTarget(this.target);
    renderer.clear();
    this.fsQuad.render(renderer);

    this.compositeUniforms.tDiffuse.value = readBuffer.texture;
    this.compositeUniforms.uStrength.value = this.strength;
    this.fsQuad.material = this.compositeMat;
    renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer);
    if (this.clear) renderer.clear();
    this.fsQuad.render(renderer);
  }

  dispose() {
    this.target.dispose();
    this.rayMat.dispose();
    this.compositeMat.dispose();
    this.fsQuad.dispose();
  }
}

/* 轻量屏幕空间 AO：只读 RenderPass 的深度，不建法线缓冲、不额外画场景。
 * 以邻域中更近的深度估算遮蔽，半像素抖动采样避免规则条纹。
 * needsSwap=false：结果写回 readBuffer 前先落临时目标，深度附件原样留给光束与云海。 */
class AmbientOcclusionPass extends Pass {
  constructor(camera) {
    super();
    this.needsSwap = false;
    this.enabled = false;
    this.target = new THREE.WebGLRenderTarget(1, 1, {
      type: THREE.HalfFloatType,
      depthBuffer: false,
      stencilBuffer: false,
    });
    const vert = /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `;
    this.aoUniforms = {
      tDiffuse: { value: null },
      tDepth: { value: null },
      uResolution: { value: new THREE.Vector2(1280, 720) },
      uNear: { value: camera.near },
      uFar: { value: camera.far },
      uIntensity: { value: 0.8 },
      uRadius: { value: 6.5 },
    };
    this.aoMat = new THREE.ShaderMaterial({
      uniforms: this.aoUniforms,
      vertexShader: vert,
      fragmentShader: /* glsl */ `
        uniform sampler2D tDiffuse;
        uniform sampler2D tDepth;
        uniform vec2 uResolution;
        uniform float uNear;
        uniform float uFar;
        uniform float uIntensity;
        uniform float uRadius;
        varying vec2 vUv;
        float linearDepth(float d) {
          float z = d * 2.0 - 1.0;
          return (2.0 * uNear * uFar) / (uFar + uNear - z * (uFar - uNear));
        }
        void main() {
          vec4 c = texture2D(tDiffuse, vUv);
          float dc = texture2D(tDepth, vUv).x;
          float zc = linearDepth(dc);
          if (dc > 0.9999 || zc > 600.0) { gl_FragColor = c; return; }
          float occ = 0.0;
          float range = max(0.22, zc * 0.012);
          for (int i = 0; i < 12; i++) {
            float fi = float(i);
            float angle = fi * 2.39996323 + fract(fi * 0.37) * 0.4;
            float rad = uRadius * (0.45 + 0.55 * mod(fi, 3.0) / 2.0);
            vec2 uv = vUv + vec2(cos(angle), sin(angle)) * rad / uResolution;
            float dn = texture2D(tDepth, uv).x;
            float zn = linearDepth(dn);
            float diff = zc - zn;
            // 只认“略近”的邻域：远处的深度量化跳变不当成遮蔽，避免整片远景发灰
            float band = smoothstep(0.02, range, diff) * (1.0 - smoothstep(range * 2.0, range * 6.0, diff));
            occ += band * (1.0 - step(0.9999, dn));
          }
          occ /= 12.0;
          float nearFade = 1.0 - smoothstep(200.0, 350.0, zc);
          float ao = 1.0 - clamp(occ * uIntensity * nearFade, 0.0, 0.4);
          gl_FragColor = vec4(c.rgb * ao, c.a);
        }
      `,
      depthTest: false,
      depthWrite: false,
    });
    this.copyMat = new THREE.ShaderMaterial({
      uniforms: { tDiffuse: { value: null } },
      vertexShader: vert,
      fragmentShader: /* glsl */ `
        uniform sampler2D tDiffuse;
        varying vec2 vUv;
        void main() { gl_FragColor = texture2D(tDiffuse, vUv); }
      `,
      depthTest: false,
      depthWrite: false,
    });
    this.fsQuad = new FullScreenQuad(this.aoMat);
  }

  setSize(w, h) {
    this.target.setSize(Math.max(1, w), Math.max(1, h));
    this.aoUniforms.uResolution.value.set(Math.max(1, w), Math.max(1, h));
  }

  render(renderer, writeBuffer, readBuffer) {
    if (!this.enabled) return;
    this.aoUniforms.tDiffuse.value = readBuffer.texture;
    this.aoUniforms.tDepth.value = readBuffer.depthTexture;
    this.fsQuad.material = this.aoMat;
    renderer.setRenderTarget(this.target);
    renderer.clear();
    this.fsQuad.render(renderer);

    this.copyMat.uniforms.tDiffuse.value = this.target.texture;
    this.fsQuad.material = this.copyMat;
    renderer.setRenderTarget(this.renderToScreen ? null : readBuffer);
    this.fsQuad.render(renderer);
  }

  dispose() {
    this.target.dispose();
    this.aoMat.dispose();
    this.copyMat.dispose();
    this.fsQuad.dispose();
  }
}

export function createStage(canvas) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: false,
    alpha: false,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.96;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(FOG_COLOR, 260, 1250);

  const camera = new THREE.PerspectiveCamera(48, 16 / 9, 0.2, 2600);
  camera.position.set(2.2, 9, -9.0);

  const sunDir = MOON_DIR.clone(); // 每帧按飞行进度重算（清晨 → 金霞）

  // 白天的光：天光偏亮蓝，太阳在镜头身后偏左，草甸整片被晒透
  const hemi = new THREE.HemisphereLight(0xd6ecff, 0x6f8a4e, 0.54);
  scene.add(hemi);
  const moonLight = new THREE.DirectionalLight(0xfff2da, 1.7);
  moonLight.position.copy(MOON_DIR).multiplyScalar(160);
  moonLight.castShadow = true;
  moonLight.shadow.mapSize.set(2048, 2048);
  moonLight.shadow.camera.near = 20;
  moonLight.shadow.camera.far = 260;
  moonLight.shadow.camera.left = -42;
  moonLight.shadow.camera.right = 42;
  moonLight.shadow.camera.top = 44;
  moonLight.shadow.camera.bottom = -22;
  moonLight.shadow.bias = -0.0015;
  scene.add(moonLight);
  const moonTarget = new THREE.Object3D();
  scene.add(moonTarget);
  moonLight.target = moonTarget;

  const fill = new THREE.DirectionalLight(0x9cc4e8, 0.16);
  fill.position.set(-60, 30, 40);
  scene.add(fill);
  const rim = new THREE.DirectionalLight(0xffe9c8, 0.3);
  rim.position.set(-20, 12, 80);
  scene.add(rim);
  // 从镜头这一侧补一点天光，别让人物只剩一个剪影
  const backFill = new THREE.DirectionalLight(0xd6e8ff, 0.32);
  backFill.position.set(50, 34, -60);
  scene.add(backFill);

  // 天穹
  const skyGroup = new THREE.Group();
  scene.add(skyGroup);
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(1500, 40, 24),
    new THREE.ShaderMaterial({
      uniforms: {
        uTop: { value: new THREE.Color(0x2465ae) },
        uMid: { value: new THREE.Color(0x6fb2e2) },
        uHorizon: { value: new THREE.Color(0xdceef8) },
        uMoon: { value: new THREE.Color(0xfff6e0) },
        uMoonDir: { value: sunDir },
      },
      vertexShader: SKY_VERT,
      fragmentShader: SKY_FRAG,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
    })
  );
  sky.frustumCulled = false;
  sky.renderOrder = -10;
  skyGroup.add(sky);

  // 太阳与日晕
  const sun = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTexture(),
      color: 0xfff6dc,
      transparent: true,
      depthWrite: false,
      fog: false,
      blending: THREE.AdditiveBlending,
    })
  );
  sun.scale.setScalar(120);
  sun.position.copy(MOON_DIR).multiplyScalar(1220);
  skyGroup.add(sun);
  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTexture(),
      color: 0xffe9b8,
      transparent: true,
      opacity: 0.3,
      depthWrite: false,
      fog: false,
      blending: THREE.AdditiveBlending,
    })
  );
  halo.scale.setScalar(260);
  halo.position.copy(sun.position);
  skyGroup.add(halo);

  // 远山环
  const mountains = mountainRing();
  // 固定岛版本：岛的真实地形就是远景，走廊时代的假山环不再显示
  mountains.visible = false;
  scene.add(mountains);

  // 云海：底层云毯 + 两层高位云毯 + 柱间云柱，四件都复用 cloudTexture / 同一套色
  const cloudMat = new THREE.ShaderMaterial({
    uniforms: {
      uDeep: { value: new THREE.Color(0x38657f) },
      uLit: { value: new THREE.Color(0xa9cad8) },
      uMoon: { value: new THREE.Color(0xfff2d0) },
      uFog: { value: FOG_COLOR.clone() },
      uTime: { value: 0 },
      uAlpha: { value: 1.0 },
      uScroll: { value: new THREE.Vector2(0, 0) },
    },
    vertexShader: CLOUD_VERT,
    fragmentShader: CLOUD_FRAG,
    fog: false,
  });
  const cloudSea = new THREE.Mesh(new THREE.PlaneGeometry(1800, 1800, 64, 64), cloudMat);
  cloudSea.rotation.x = -Math.PI / 2;
  cloudSea.position.set(0, -9, 420);
  cloudSea.frustumCulled = false;
  scene.add(cloudSea);

  // 云海分层：底层保留程序化云毯；向上补三层不同高度/流速的薄云。
  const cloudLayers = [{ mesh: cloudSea, kind: 'shader', mat: cloudMat }];
  const cloudDepthUniforms = [];
  const cloudTexSrc = cloudTexture();
  function addCloudDepthSoft(mat, sprite = false) {
    mat.userData.depthSoft = 8.0;
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.tCloudDepth = { value: null };
      shader.uniforms.uCloudResolution = { value: new THREE.Vector2(1280, 720) };
      shader.uniforms.uCloudNear = { value: camera.near };
      shader.uniforms.uCloudFar = { value: camera.far };
      shader.uniforms.uCloudSoft = { value: 8.0 };
      mat.userData.depthSoft = 8.0;
      mat.userData.cloudUniforms = shader.uniforms;
      cloudDepthUniforms.push(shader.uniforms);
      shader.vertexShader = shader.vertexShader.replace(
        '#include <common>',
        '#include <common>\nvarying float vCloudViewZ;'
      );
      if (sprite) {
        shader.vertexShader = shader.vertexShader.replace(
          'gl_Position = projectionMatrix * mvPosition;',
          'vCloudViewZ = -mvPosition.z;\n\tgl_Position = projectionMatrix * mvPosition;'
        );
      } else {
        shader.vertexShader = shader.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\nvCloudViewZ = -(modelViewMatrix * vec4(transformed, 1.0)).z;'
        );
      }
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>
          varying float vCloudViewZ;
          uniform sampler2D tCloudDepth;
          uniform vec2 uCloudResolution;
          uniform float uCloudNear;
          uniform float uCloudFar;
          uniform float uCloudSoft;
          float cloudSceneZ(vec2 uv) {
            float z = texture2D(tCloudDepth, uv).x;
            return (uCloudNear * uCloudFar) / (uCloudFar - (uCloudFar - uCloudNear) * z);
          }`)
        .replace('#include <opaque_fragment>', `
          float sceneZ = cloudSceneZ(gl_FragCoord.xy / uCloudResolution);
          diffuseColor.a *= smoothstep(0.0, uCloudSoft, sceneZ - vCloudViewZ);
          #include <opaque_fragment>`);
    };
  }
  function addCloudSheet(y, alpha, speed, repeat, rot) {
    const tex = cloudTexSrc.clone();
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.center.set(0.5, 0.5);
    tex.rotation = rot;
    tex.repeat.set(repeat * 2, repeat * 2);
    tex.needsUpdate = true;
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      color: 0xa9cad8,
      transparent: true,
      opacity: alpha,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    // 不再用圆形硬裁剪；与山地/岩石交接处按场景深度做 8m 软边。
    addCloudDepthSoft(mat);
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(3600, 3600), mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(0, y, 0);
    mesh.frustumCulled = false;
    scene.add(mesh);
    cloudLayers.push({ mesh, kind: 'tex', mat, tex, speed, tile: 3600 / (repeat * 2) });
    return mesh;
  }
  addCloudSheet(60, 0.24, 0.4, 2.4, 0.35);
  addCloudSheet(85, 0.16, 0.7, 3.1, -0.6);
  addCloudSheet(110, 0.10, 1.1, 3.8, 0.9);

  // 云团
  const cloudTex = cloudTexture();
  const cloudGroup = new THREE.Group();
  scene.add(cloudGroup);
  const puffs = [];
  for (let i = 0; i < 38; i++) {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: cloudTex,
        color: i % 5 === 0 ? 0xffffff : 0xf0f7fb,
        transparent: true,
        opacity: 0.46 + Math.random() * 0.3,
        depthWrite: false,
        fog: false,
      })
    );
    const s = 54 + Math.random() * 100;
    sp.scale.set(s * 1.9, s, 1);
    puffs.push({
      sp,
      x: (Math.random() > 0.5 ? 1 : -1) * (70 + Math.random() * 320),
      y: 52 + (i % 3) * 34 + Math.random() * 38,
      z: Math.random() * 1200,
      drift: 0.6 + Math.random() * 1.2,
    });
    cloudGroup.add(sp);
  }

  // 柱间云柱：8 张竖向 billboard，宽 30–60m、高 40–90m，比云毯更薄更透
  const pillarTex = cloudTexture();
  const cloudPillars = [];
  for (let i = 0; i < 8; i++) {
    const mat = new THREE.SpriteMaterial({
      map: pillarTex,
      color: 0xf3fafd,
      transparent: true,
      opacity: 0.25 + (i % 5) * 0.04,
      depthWrite: false,
      fog: false,
    });
    addCloudDepthSoft(mat, true);
    const sp = new THREE.Sprite(mat);
    const w = 30 + ((i * 13) % 31);
    const h = 40 + ((i * 19) % 51);
    sp.scale.set(w, h, 1);
    cloudGroup.add(sp);
    const x = (i % 2 ? 1 : -1) * (80 + ((i * 83) % 250));
    const z = 50 + ((i * 137) % 520);
    cloudPillars.push({
      sp,
      base: sp.material.opacity,
      x,
      // 柱底埋入地表 8%，柱腰留在地形之上；世界锚定，不随玩家循环换位置。
      y: islandH(x, z) + h * 0.42,
      z,
    });
  }

  // 空中的飘瓣
  const ambientN = 180;
  const ambGeo = new THREE.BufferGeometry();
  const ambPos = new Float32Array(ambientN * 3);
  const ambCol = new Float32Array(ambientN * 3);
  const ambSeed = [];
  const pal = [
    [1.0, 0.86, 0.88],
    [0.96, 0.94, 0.87],
    [1.0, 0.84, 0.56],
    [0.82, 0.9, 0.98],
  ];
  for (let i = 0; i < ambientN; i++) {
    ambSeed.push({
      x: (Math.random() - 0.5) * 120,
      y: -2 + Math.random() * 34,
      z: Math.random() * 160,
      vy: -0.25 - Math.random() * 0.7,
      ph: Math.random() * 6.28,
      s: 0.5 + Math.random() * 1.1,
    });
    const c = pal[i % pal.length];
    ambCol[i * 3] = c[0];
    ambCol[i * 3 + 1] = c[1];
    ambCol[i * 3 + 2] = c[2];
  }
  ambGeo.setAttribute('position', new THREE.BufferAttribute(ambPos, 3));
  ambGeo.setAttribute('color', new THREE.BufferAttribute(ambCol, 3));
  const ambient = new THREE.Points(
    ambGeo,
    new THREE.PointsMaterial({
      map: petalTexture(),
      size: 0.34,
      vertexColors: true,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      sizeAttenuation: true,
      alphaTest: 0.06,
    })
  );
  ambient.frustumCulled = false;
  scene.add(ambient);

  // 草里的萤火，慢慢飘
  const flyN = 60;
  const flyGeo = new THREE.BufferGeometry();
  const flyPos = new Float32Array(flyN * 3);
  const flySeed = [];
  for (let i = 0; i < flyN; i++) {
    flySeed.push({
      x: (Math.random() - 0.5) * 96,
      y: 2 + Math.random() * 9,
      z: Math.random() * 100,
      ph: Math.random() * 6.28,
      sp: 0.4 + Math.random() * 0.8,
    });
  }
  flyGeo.setAttribute('position', new THREE.BufferAttribute(flyPos, 3));
  const flies = new THREE.Points(
    flyGeo,
    new THREE.PointsMaterial({
      map: glowTexture(),
      color: 0xffcf8a,
      size: 0.11,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    })
  );
  flies.frustumCulled = false;
  scene.add(flies);

  // 偶尔有一队鹤往云海那边去，不高不低，不等人
  const craneMat = new THREE.MeshStandardMaterial({
    color: 0x33434a,
    roughness: 0.9,
    metalness: 0,
    emissive: 0x22343a,
    emissiveIntensity: 0.25,
    flatShading: true,
    fog: false,
  });
  const wingMat = new THREE.MeshStandardMaterial({
    color: 0x2c3d44,
    roughness: 0.92,
    emissive: 0x1d2e34,
    emissiveIntensity: 0.2,
    flatShading: true,
    side: THREE.DoubleSide,
    fog: false,
  });

  const craneGeo = {
    body: new THREE.SphereGeometry(0.28, 6, 5),
    neck: new THREE.CylinderGeometry(0.055, 0.075, 1.25, 5),
    head: new THREE.SphereGeometry(0.1, 5, 4),
    beak: new THREE.ConeGeometry(0.045, 0.42, 4),
    tail: new THREE.ConeGeometry(0.12, 0.75, 4),
    wing: new THREE.PlaneGeometry(1.55, 0.46, 1, 1),
  };

  function makeCrane() {
    const g = new THREE.Group();
    const body = new THREE.Mesh(craneGeo.body, craneMat);
    body.scale.set(0.62, 0.55, 2.1);
    g.add(body);

    const neck = new THREE.Mesh(craneGeo.neck, craneMat);
    neck.position.set(0, 0.2, 0.6);
    neck.rotation.x = 1.05;
    g.add(neck);
    const head = new THREE.Mesh(craneGeo.head, craneMat);
    head.position.set(0, 0.42, 1.18);
    g.add(head);
    const beak = new THREE.Mesh(craneGeo.beak, craneMat);
    beak.position.set(0, 0.4, 1.46);
    beak.rotation.x = Math.PI / 2;
    g.add(beak);

    const tail = new THREE.Mesh(craneGeo.tail, wingMat);
    tail.position.set(0, 0.02, -0.85);
    tail.rotation.x = -Math.PI / 2;
    g.add(tail);

    const wings = [];
    for (const s of [-1, 1]) {
      const pivot = new THREE.Group();
      pivot.position.set(s * 0.16, 0.1, 0);
      g.add(pivot);
      const w = new THREE.Mesh(craneGeo.wing, wingMat);
      w.rotation.x = -Math.PI / 2;
      w.position.x = s * 0.78;
      pivot.add(w);
      wings.push({ pivot, s });
    }

    g.scale.setScalar(1.9);
    g.rotation.y = Math.PI / 2;
    g.userData.wings = wings;
    return g;
  }

  const cranes = [];
  let craneTimer = 11 + Math.random() * 12;

  function spawnCranes(focus) {
    const n = 3 + ((Math.random() * 4) | 0);
    const baseX = -104;
    const baseZ = 58 + Math.random() * 34;
    const baseY = 22 + Math.random() * 7;
    for (let i = 0; i < n; i++) {
      const g = makeCrane();
      const rank = Math.ceil(i / 2);
      const side = i % 2 === 0 ? 1 : -1;
      g.position.set(baseX + rank * 5.4, baseY + Math.sin(i * 1.7) * 1.1, baseZ + side * rank * 3.2);
      scene.add(g);
      cranes.push({
        g,
        ph: Math.random() * 6.28,
        sp: 4.2 + Math.random() * 1.4,
        drift: 22 + Math.random() * 6,
        baseY: g.position.y,
        offZ: baseZ + side * rank * 3.2,
      });
    }
  }

  function updateCranes(dt, focus) {
    craneTimer -= dt;
    if (craneTimer <= 0) {
      craneTimer = 30 + Math.random() * 24;
      spawnCranes(focus);
    }
    for (let i = cranes.length - 1; i >= 0; i--) {
      const c = cranes[i];
      c.g.position.x += c.drift * dt;
      c.g.position.z = c.offZ;
      c.ph += dt * c.sp;
      const flap = Math.sin(c.ph) * 0.52 + 0.1;
      for (const w of c.g.userData.wings) w.pivot.rotation.z = w.s * flap;
      c.g.position.y = c.baseY + Math.sin(c.ph * 0.32) * 0.55;
      if (c.g.position.x > 128) {
        scene.remove(c.g);
        cranes.splice(i, 1);
      }
    }
  }

  // 近身风线只在高速时显现；位置全部在玩家原点的渲染空间。
  const WIND_N = 72;
  const windPos = new Float32Array(WIND_N * 6);
  const windSeeds = Array.from({ length: WIND_N }, () => ({
    x: (Math.random() - 0.5) * 90,
    y: 1 + Math.random() * 22,
    z: Math.random() * 90 - 15,
    len: 0.7 + Math.random() * 2.2,
  }));
  const windGeo = new THREE.BufferGeometry();
  windGeo.setAttribute('position', new THREE.BufferAttribute(windPos, 3));
  const windMat = new THREE.LineBasicMaterial({
    color: 0xe5f5ff,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const windLines = new THREE.LineSegments(windGeo, windMat);
  windLines.frustumCulled = false;
  scene.add(windLines);

  function updateWind(dt, speed, f) {
    const fast = THREE.MathUtils.clamp((speed - 24) / 42, 0, 1);
    const boost = f?.boosting || 0;
    windLines.visible = speed > 23;
    windMat.opacity = 0.05 + fast * 0.18 + boost * 0.22 + (f?.boostKick || 0) * 0.25;
    const fwd = f?.fwd || { x: 0, y: 0, z: 1 };
    for (let i = 0; i < WIND_N; i++) {
      const s = windSeeds[i];
      s.x -= fwd.x * speed * dt * 0.72;
      s.y -= fwd.y * speed * dt * 0.45;
      s.z -= fwd.z * speed * dt * 0.72;
      const along = s.x * fwd.x + s.z * fwd.z;
      if (along < -16 || Math.hypot(s.x, s.z) > 115 || s.y < -3 || s.y > 36) {
        const side = (Math.random() - 0.5) * 90;
        const ahead = 28 + Math.random() * 68;
        s.x = fwd.x * ahead + fwd.z * side;
        s.z = fwd.z * ahead - fwd.x * side;
        s.y = 1 + Math.random() * 22;
      }
      const k = i * 6;
      windPos[k] = s.x;
      windPos[k + 1] = s.y;
      windPos[k + 2] = s.z;
      windPos[k + 3] = s.x - fwd.x * s.len * (1 + fast * 3.0 + (f?.boostKick || 0) * 3.4);
      windPos[k + 4] = s.y - fwd.y * s.len * (1 + fast * 2.4);
      windPos[k + 5] = s.z - fwd.z * s.len * (1 + fast * 3.0 + (f?.boostKick || 0) * 3.4);
    }
    windGeo.attributes.position.needsUpdate = true;
  }

  // 后处理
  const composer = new EffectComposer(renderer);
  // 两个 ping-pong 目标都带深度：光束读当前场景深度，云材质读另一目标
  // 的上一帧深度做软边。无需额外 depth prepass，也不执行手机光束 pass。
  for (const rt of [composer.renderTarget1, composer.renderTarget2]) {
    rt.depthTexture = new THREE.DepthTexture(rt.width, rt.height, THREE.UnsignedIntType);
  }
  composer.addPass(new RenderPass(scene, camera));
  const aoPass = new AmbientOcclusionPass(camera);
  aoPass.enabled = false; // 桌面高画质由 main.js 开；手机/低端档始终关闭
  composer.addPass(aoPass);
  const bloom = new UnrealBloomPass(new THREE.Vector2(1280, 720), 0.2, 0.48, 0.94);
  composer.addPass(bloom);
  const shafts = new SunShaftsPass();
  shafts.enabled = false; // 桌面高画质由 main.js 开；手机与低端档始终关闭
  composer.addPass(shafts);

  // 在线性 HDR 空间调色，最后再由 OutputPass 做色调映射与 sRGB 输出。
  const grade = new ShaderPass({
    uniforms: {
      tDiffuse: { value: null },
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D tDiffuse;
      uniform float uTime;
      varying vec2 vUv;
      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }
      void main() {
        vec4 c = texture2D(tDiffuse, vUv);
        vec2 q = vUv - 0.5;
        float v = smoothstep(0.92, 0.22, length(q));
        c.rgb *= mix(0.84, 1.0, v);
        float lum = dot(c.rgb, vec3(0.299, 0.587, 0.114));
        c.rgb = mix(c.rgb, c.rgb * vec3(1.03, 1.0, 0.97), smoothstep(0.55, 1.0, lum));
        float g = hash(vUv * vec2(1600.0, 900.0) + fract(uTime) * 97.0) - 0.5;
        c.rgb += g * 0.012;
        gl_FragColor = c;
      }
    `,
  });
  composer.addPass(grade);
  composer.addPass(new OutputPass());

  // ACES + sRGB 之后再过 LUT，色彩查找表工作在显示参考空间。
  const lutPass = new ShaderPass({
    uniforms: {
      tDiffuse: { value: null },
      uLut: { value: createGradeLUT() },
      uAmount: { value: 0.86 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D tDiffuse;
      uniform sampler2D uLut;
      uniform float uAmount;
      varying vec2 vUv;
      vec3 sampleLut(vec3 c) {
        c = clamp(c, 0.0, 1.0);
        float blue = c.b * 31.0;
        float b0 = floor(blue);
        float b1 = min(31.0, b0 + 1.0);
        float y = (c.g * 31.0 + 0.5) / 32.0;
        float x0 = (b0 * 32.0 + c.r * 31.0 + 0.5) / 1024.0;
        float x1 = (b1 * 32.0 + c.r * 31.0 + 0.5) / 1024.0;
        vec3 a = texture2D(uLut, vec2(x0, y)).rgb;
        vec3 b = texture2D(uLut, vec2(x1, y)).rgb;
        return mix(a, b, fract(blue));
      }
      void main() {
        vec4 c = texture2D(tDiffuse, vUv);
        c.rgb = mix(c.rgb, sampleLut(c.rgb), uAmount);
        gl_FragColor = c;
      }
    `,
  });
  composer.addPass(lutPass);
  const fxaaPass = new ShaderPass(FXAAShader);
  fxaaPass.material.uniforms.resolution.value.set(1 / 1280, 1 / 720);
  composer.addPass(fxaaPass);

  let width = 1280;
  let height = 720;
  let dpr = 1;
  const sunProj = new THREE.Vector3();
  const viewFwd = new THREE.Vector3();

  const stage = {
    renderer,
    scene,
    camera,
    composer,
    bloom,
    shafts,
    aoPass,
    lutPass,
    setShafts(enabled) {
      // 只切换光束 pass；深度附件留给云海软边，避免反复重建 framebuffer。
      shafts.enabled = !!enabled;
    },
    setAO(enabled) {
      aoPass.enabled = !!enabled;
    },
    moonLight,
    sunColor: sky.material.uniforms.uMoon.value,
    sunDir,
    skyGroup,
    mountains,
    cloudSea,
    cloudLayers,
    cranes,
    spawnCranes,
    time: 0,
    resize(w, h, dprValue) {
      width = Math.max(320, w);
      height = Math.max(240, h);
      dpr = dprValue;
      renderer.setPixelRatio(dpr);
      renderer.setSize(width, height, false);
      composer.setPixelRatio(dpr);
      composer.setSize(width, height);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      fxaaPass.material.uniforms.resolution.value.set(1 / (width * dpr), 1 / (height * dpr));
      for (const u of cloudDepthUniforms) u.uCloudResolution.value.set(width * dpr, height * dpr);
    },
    setDpr(dprValue) {
      if (Math.abs(dprValue - dpr) < 0.01) return;
      stage.resize(width, height, dprValue);
    },
    get dpr() {
      return dpr;
    },
    update(dt, scroll, speed, focus, f, prog = 0) {
      stage.time += dt;
      cloudMat.uniforms.uTime.value = stage.time;
      grade.uniforms.uTime.value = stage.time;

      // ---- 晨昏：一趟九十息，前半程白日，后半程日头西沉，落风金霞
      const dusk = smooth01(0.52, 1, prog);
      const lerpC = (pair, out) => out.copy(pair[0]).lerp(pair[1], dusk);
      const su = sky.material.uniforms;
      lerpC(DUSK.skyTop, su.uTop.value);
      lerpC(DUSK.skyMid, su.uMid.value);
      lerpC(DUSK.skyHor, su.uHorizon.value);
      lerpC(DUSK.sun, su.uMoon.value);
      lerpC(DUSK.fog, scene.fog.color);
      lerpC(DUSK.hemiSky, hemi.color);
      lerpC(DUSK.hemiGnd, hemi.groundColor);
      lerpC(DUSK.sun, moonLight.color);
      lerpC(DUSK.cloudLit, cloudMat.uniforms.uLit.value);
      lerpC(DUSK.cloudDeep, cloudMat.uniforms.uDeep.value);
      sun.material.color.copy(su.uMoon.value);
      halo.material.color.copy(su.uMoon.value);
      moonLight.intensity = 1.7 - dusk * 0.28;

      // 太阳从清晨的高处慢慢压到云海边上
      const el = 0.72 - dusk * 0.56;
      const az = Math.atan2(MOON_DIR.z, MOON_DIR.x) - dusk * 0.85;
      sunDir.set(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el)).normalize();
      sun.position.copy(sunDir).multiplyScalar(1220);
      halo.position.copy(sun.position);

      bloom.strength =
        0.18 +
        THREE.MathUtils.clamp((speed - 24) / 42, 0, 1) * 0.09 +
        (f?.boosting || 0) * 0.07 +
        (f?.boostKick || 0) * 0.06 +
        dusk * 0.1;
      // 云海各层跟着玩家（渲染空间原点）；贴图层按米/秒滚动，程序化底层只走时间
      for (const L of cloudLayers) {
        L.mesh.position.x = 0;
        L.mesh.position.z = 0;
        if (L.kind === 'tex') {
          L.tex.offset.x += (L.speed * dt) / L.tile;
          L.mesh.material.color.copy(cloudMat.uniforms.uLit.value);
        } else {
          L.mat.uniforms.uTime.value = stage.time;
        }
      }
      skyGroup.position.copy(camera.position);
      mountains.position.set(camera.position.x, 0, camera.position.z);
      moonLight.position.set(camera.position.x + sunDir.x * 120, sunDir.y * 120 + 40, camera.position.z + sunDir.z * 120);
      moonTarget.position.set(camera.position.x, 0, camera.position.z + 10);

      if (shafts.enabled) {
        camera.getWorldDirection(viewFwd);
        sunProj.copy(camera.position).addScaledVector(sunDir, 1000).project(camera);
        shafts.rayUniforms.uSun.value.set(sunProj.x * 0.5 + 0.5, sunProj.y * 0.5 + 0.5);
        const edge =
          (1 - smooth01(1.05, 2.3, Math.abs(sunProj.x))) *
          (1 - smooth01(1.05, 2.3, Math.abs(sunProj.y)));
        shafts.strength =
          0.52 * smooth01(-0.08, 0.32, viewFwd.dot(sunDir)) * edge * (0.9 + dusk * 0.25);
        shafts.compositeUniforms.uColor.value.copy(su.uMoon.value);
      }

      for (const p of puffs) {
        const wx = (((p.x - focus.x) % 1200) + 1200) % 1200 - 600;
        const wz = (((p.z - focus.z) % 1200) + 1200) % 1200 - 600;
        p.sp.position.set(wx + Math.sin(stage.time * 0.06 + p.z) * 6, p.y, wz);
        p.sp.material.rotation = Math.sin(stage.time * 0.02 + p.z) * 0.06;
      }
      for (const p of cloudPillars) {
        p.sp.position.set(
          p.x - focus.x + Math.sin(stage.time * 0.05 + p.z) * 4,
          p.y,
          p.z - focus.z
        );
        // 贴近相机时淡出，避免低空/穿云时被云柱糊成一屏白
        const d = Math.hypot(p.sp.position.x - camera.position.x, p.sp.position.z - camera.position.z);
        p.sp.material.opacity = p.base * smooth01(40, 150, d);
      }

      const arr = ambGeo.attributes.position.array;
      for (let i = 0; i < ambientN; i++) {
        const s = ambSeed[i];
        s.y += s.vy * dt;
        s.x += Math.sin(stage.time * 0.7 + s.ph) * 0.35 * dt + speed * 0.002;
        s.z -= speed * dt * 0.55;
        if (s.y < -6) {
          s.y = 26 + Math.random() * 8;
          s.z = Math.random() * 160;
        }
        if (s.z < -20) s.z += 180;
        arr[i * 3] = s.x;
        arr[i * 3 + 1] = s.y;
        arr[i * 3 + 2] = s.z - 40;
      }
      ambGeo.attributes.position.needsUpdate = true;

      const fa = flyGeo.attributes.position.array;
      for (let i = 0; i < flyN; i++) {
        const s = flySeed[i];
        s.z -= speed * dt * 0.8;
        if (s.z < -12) s.z += 104;
        fa[i * 3] = s.x + Math.sin(stage.time * s.sp + s.ph) * 1.8;
        fa[i * 3 + 1] = s.y + Math.sin(stage.time * 1.25 + s.ph) * 0.6;
        fa[i * 3 + 2] = s.z - 20;
      }
      flyGeo.attributes.position.needsUpdate = true;
      updateWind(dt, speed, f);
      updateCranes(dt, focus);
    },
    render(dt) {
      // RenderPass 画到 readBuffer；另一个目标保存上一帧深度，采样不形成回环。
      const previous = composer.readBuffer === composer.renderTarget1 ? composer.renderTarget2 : composer.renderTarget1;
      for (const u of cloudDepthUniforms) u.tCloudDepth.value = previous.depthTexture;
      composer.render(dt);
    },
  };
  return stage;
}
