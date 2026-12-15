/* 风回原 3D · 河谷与瀑布
 * 一条从主峰脚下一路淌进云海的溪河，贴在岛的高度场上；
 * 北崖另挂一道白练。两者都随玩家坐标平移（渲染空间约定）。
 */
import * as THREE from 'three';
import { islandH, SEA_H } from './island.js';
import { FOG_COLOR } from './scene.js';
import { cloudTexture } from './tex.js';

const NOISE = /* glsl */ `
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.07; a *= 0.5; }
    return v;
  }
`;

const WATER_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uWave;
  varying vec2 vUv;
  varying vec3 vWorld;
  varying float vView;
  void main() {
    vUv = uv;
    vec3 p = position;
    if (uWave > 0.5) {
      // 河面起伏：两组错向的长波，中心略高、岸边平
      float mid = 1.0 - abs(uv.x * 2.0 - 1.0);
      p.y += (sin(p.z * 0.19 + uTime * 1.9) * 0.16 + sin(p.x * 0.27 - uTime * 1.3) * 0.11) * mid;
    }
    vec4 wp = modelMatrix * vec4(p, 1.0);
    vWorld = wp.xyz;
    vec4 mv = viewMatrix * wp;
    vView = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

const RIVER_FRAG = /* glsl */ `
  uniform float uTime;
  uniform vec3 uDeep, uShallow, uSun, uFog;
  uniform float uFogNear, uFogFar;
  varying vec2 vUv;
  varying vec3 vWorld;
  varying float vView;
  ${NOISE}
  void main() {
    vec2 p = vWorld.xz * 0.115;
    float n = fbm(p + vec2(uTime * 0.10, -uTime * 0.26));
    float n2 = fbm(p * 2.6 - vec2(uTime * 0.42, uTime * 0.16));
    vec3 col = mix(uDeep, uShallow, clamp(0.35 + n * 0.7 + n2 * 0.25, 0.0, 1.0));

    // 斜着走的粼光，主流中央更亮
    float flow = sin(vWorld.z * 0.62 + vWorld.x * 0.31 + uTime * 3.4 + n * 9.0);
    float spec = pow(max(flow, 0.0), 10.0) * (0.4 + n2 * 0.9);
    float mid = 1.0 - abs(vUv.x * 2.0 - 1.0);
    col += uSun * spec * (0.4 + mid * 0.8);

    // 两岸细白沫
    float edge = 1.0 - smoothstep(0.0, 0.16, min(vUv.x, 1.0 - vUv.x));
    float foam = edge * (0.35 + n2 * 0.65);
    col = mix(col, col + vec3(0.32, 0.36, 0.34), foam * 0.55);

    // 两侧 25% 柔和淡出，岸线不会像硬切的纸片
    float side = smoothstep(0.0, 0.26, min(vUv.x, 1.0 - vUv.x));
    float ends = smoothstep(0.0, 0.015, vUv.y) * (1.0 - smoothstep(0.985, 1.0, vUv.y));
    float a = 0.9 * side * ends;
    col = mix(col, uFog, smoothstep(uFogNear, uFogFar, vView));
    gl_FragColor = vec4(col, a);
  }
`;

const FALL_FRAG = /* glsl */ `
  uniform float uTime;
  uniform vec3 uLit, uShade, uSun, uFog;
  uniform float uFogNear, uFogFar;
  varying vec2 vUv;
  varying vec3 vWorld;
  varying float vView;
  ${NOISE}
  void main() {
    // 竖向的水线 + 横向的破碎
    float streak = noise(vec2(vUv.x * 90.0, vUv.y * 3.0 - uTime * 2.4));
    float n = fbm(vec2(vUv.x * 9.0, vUv.y * 5.0 - uTime * 1.8));
    float body = smoothstep(0.28, 0.62, streak * 0.45 + n * 0.75);
    vec3 col = mix(uShade, uLit, body);
    col += uSun * pow(max(0.0, streak - 0.62), 3.0) * 0.35;

    // 顶口和两侧 soften，别再是一张硬边白纸
    float edge = smoothstep(0.02, 0.16, vUv.x) * (1.0 - smoothstep(0.84, 0.98, vUv.x));
    float top = 1.0 - smoothstep(0.90, 1.0, vUv.y);
    float bottom = smoothstep(0.0, 0.24, vUv.y);
    float a = (0.24 + body * 0.52) * bottom * top * edge;
    col = mix(col, uFog, smoothstep(uFogNear, uFogFar, vView));
    gl_FragColor = vec4(col, a);
  }
`;

export class Water {
  constructor(scene) {
    this.root = new THREE.Group();
    scene.add(this.root);
    this.time = 0;
    this.fog = FOG_COLOR.clone();
    this.sunTint = new THREE.Color(0xfff2da);

    this.common = {
      uTime: { value: 0 },
      uFog: { value: this.fog },
      uFogNear: { value: 150 },
      uFogFar: { value: 1000 },
      uSun: { value: this.sunTint },
    };

    this._buildRiver();
    this._buildFall();
  }

  _buildRiver() {
    // 中心线：主峰脚下 (0,-620) → 西南海口 (-520,980)
    const N = 150;
    const pos = new Float32Array((N + 1) * 2 * 3);
    const uv = new Float32Array((N + 1) * 2 * 2);
    const idx = [];
    let flow = 0;
    let prev = null;
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const cx = -520 * t;
      const cz = -620 + 1600 * t;
      const bed = islandH(cx, cz) + 1.3;
      if (prev) flow += Math.hypot(cx - prev[0], cz - prev[1]);
      prev = [cx, cz];
      // 河宽：上游窄而急，下游宽而缓（配合浅槽，别漫过岸）
      const w = 21 + 11 * t;
      const k = Math.min(N - 1, i);
      const nx = -1600 / Math.hypot(520, 1600);
      const nz = -520 / Math.hypot(520, 1600);
      for (let side = 0; side < 2; side++) {
        const s = side ? 1 : -1;
        const p = (i * 2 + side) * 3;
        pos[p] = cx + nx * w * s;
        pos[p + 1] = bed + Math.sin(flow * 0.06) * 0.25;
        pos[p + 2] = cz + nz * w * s;
        const q = (i * 2 + side) * 2;
        uv[q] = side;
        uv[q + 1] = t;
      }
      if (i < N) {
        const a = i * 2;
        idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        ...this.common,
        uWave: { value: 1 },
        uDeep: { value: new THREE.Color(0x3e9cb4) },
        uShallow: { value: new THREE.Color(0xc4eef0) },
      },
      vertexShader: WATER_VERT,
      fragmentShader: RIVER_FRAG,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.river = new THREE.Mesh(geo, mat);
    this.river.frustumCulled = false;
    this.river.renderOrder = 2;
    this.root.add(this.river);
  }

  _buildFall() {
    // 北崖：从崖顶落到云海。崖顶用高度场取，瀑布才不会从半空开始
    const top = islandH(0, -1300) + 2;
    this.fallTop = top;
    const bottom = SEA_H - 2;
    const geo = new THREE.PlaneGeometry(18, top - bottom, 12, 16);
    geo.translate(0, (top + bottom) / 2, 0);
    // 上宽下窄，落水束天然收拢
    const pa = geo.attributes.position;
    for (let i = 0; i < pa.count; i++) {
      const yy = pa.getY(i);
      const k = Math.max(0, Math.min(1, (yy - bottom) / (top - bottom)));
      pa.setX(i, pa.getX(i) * (0.62 + 0.38 * k));
    }
    geo.computeVertexNormals();

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        ...this.common,
        uWave: { value: 0 },
        uLit: { value: new THREE.Color(0xcfe9ee) },
        uShade: { value: new THREE.Color(0x4d8498) },
      },
      vertexShader: WATER_VERT,
      fragmentShader: FALL_FRAG,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.fall = new THREE.Mesh(geo, mat);
    this.fall.position.set(0, 0, -1342);
    this.fall.frustumCulled = false;
    this.fall.renderOrder = 2;
    this.root.add(this.fall);

    // 两缕偏流的水束，打散主幕的平整感
    this.strands = [];
    for (const [dx, w, zz] of [[-6, 3.5, -6], [6, 3, -9]]) {
      const sg = new THREE.PlaneGeometry(w, top - bottom, 4, 14);
      sg.translate(0, (top + bottom) / 2, 0);
      const s = new THREE.Mesh(sg, mat);
      s.position.set(dx, 0, -1342 + zz);
      s.frustumCulled = false;
      s.renderOrder = 2;
      this.root.add(s);
      this.strands.push(s);
    }

    const tex = cloudTexture();
    this.mist = [];
    for (let i = 0; i < 9; i++) {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: tex,
          color: 0xe8f6f8,
          transparent: true,
          opacity: 0.26,
          depthWrite: false,
          fog: false,
        })
      );
      sp.scale.set(30 + i * 3, 12 + (i % 3) * 3, 1);
      sp.position.set(-24 + i * 6, SEA_H + 3 + (i % 3) * 3, -1356 - (i % 4) * 6);
      this.root.add(sp);
      this.mist.push(sp);
    }
    // 崖顶水雾：让瀑口不那么硬
    this.crest = [];
    for (let i = 0; i < 4; i++) {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: tex,
          color: 0xdff2f6,
          transparent: true,
          opacity: 0.18,
          depthWrite: false,
          fog: false,
        })
      );
      sp.scale.set(20 + i * 4, 8 + i, 1);
      sp.position.set(-15 + i * 10, top - 2, -1334 - (i % 2) * 4);
      this.root.add(sp);
      this.crest.push(sp);
    }
  }

  /** 给浪花用：河中心线参数 t 处的水面世界高度 */
  waterHeightAt(t) {
    const cx = -520 * t;
    const cz = -620 + 1600 * t;
    return islandH(cx, cz) + 1.3 + Math.sin(t * 1682 * 0.06) * 0.25;
  }

  setFog(color) {
    this.fog.copy(color);
  }

  setSun(color) {
    this.sunTint.copy(color);
  }

  update(dt, px, pz) {
    this.time += dt;
    this.common.uTime.value = this.time;
    this.root.position.set(-px, 0, -pz);
    for (let i = 0; i < this.mist.length; i++) {
      const sp = this.mist[i];
      sp.position.x = -24 + i * 6 + Math.sin(this.time * 0.32 + i) * 3.5;
      sp.material.opacity = 0.22 + Math.sin(this.time * 0.6 + i * 1.7) * 0.07;
    }
    for (let i = 0; i < this.crest.length; i++) {
      const sp = this.crest[i];
      sp.position.y = this.fallTop - 2 + Math.sin(this.time * 0.8 + i * 2.1) * 0.5;
      sp.material.opacity = 0.15 + Math.sin(this.time * 0.5 + i * 1.3) * 0.05;
    }
  }
}
