/* 风回原 3D · 灵墟岛的地表
 * 固定大岛：5×5 块 160 米瓦片跟着玩家整格挪动（世界真坐标撒点，
 * 确定性 hash —— 离开再回来，草还是那些草）；
 * 400 米外由一整张低精度远壳接管，一直到云海边缘。
 * 草是实例化的，风摆和「被剑气压过」在顶点着色器里，
 * 剑气尾流读 wake.js 的尾流场（草倒伏 + 花谢一条带）。
 * 花分高度带：谷里粉白、山腰蓝紫、高处素白小黄。
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { FOG_COLOR } from './scene.js';
import { flowerTexture, cloudTexture, glowTexture, pineCardTexture, broadleafCardTexture, deadCardTexture } from './tex.js';
import { buildPine, buildBroadleaf, buildDeadTree, TREE_WIND } from './trees.js';
import { islandH, islandHLUT, bakeIsland, FLOAT_ISLES } from './island.js';

export { islandH as groundH };

const TILE = 160; // 瓦片边长
const GRID = 5; // 5×5
const SEG_T = 56; // 每瓦片网格段数（quad ≈ 2.9 米，略收地平线轮廓）
const GRASS_N = 9000;
// 草量按圈层递减，别在某一圈直接砍半——那会在地表留下方形密度带
const GRASS_STEPS = [GRASS_N, GRASS_N, GRASS_N, 7600, 6400, 5400, 4600];
const GRASS_LOD = 4200; // 外圈瓦片的草量（近密远疏）
const FLOWER_N = 3200;
const PINE_N = 16;
const ROCK_N = 26;
const SHELL_SEG = 96; // 远壳段数（覆盖 ±1900 米）

// 树的距离分档：近景实体 / 中景卡片 / 远景卡片，交界处带 6–8m 回滞。
// 与旧版同一套阈值，只把几何从「锥体+圆柱」换成了 trees.js 的真树。
const TREE_NEAR = 42;
const TREE_MID = 150;
const TREE_HYST_NEAR = 46;
const TREE_HYST_MID_LO = 32;
const TREE_HYST_MID_HI = 158;
const TREE_KEYS = ['pine', 'broadleaf', 'dead'];
// 卡片宽/高：让卡片剪影与近景实体树冠同宽，LOD 交接不横向跳变
const TREE_KINDS = {
  pine: { cardAspect: 0.8 },
  broadleaf: { cardAspect: 0.95 },
  dead: { cardAspect: 0.78 },
};

/** 树种占比：松 55% / 阔叶 30% / 枯木 15%，按世界坐标确定性分派。 */
function treeRnd(cx, cz, k) {
  return hash2(k * 1.37 + cx * 0.037 + cz * 0.011, k * 2.11 + 7.3);
}
function treeSpecies(cx, cz, i) {
  const r = treeRnd(cx, cz, i + 21007);
  return r < 0.55 ? 'pine' : r < 0.85 ? 'broadleaf' : 'dead';
}
/** 同品种再用两套 seed 变体，近景不会几棵一模一样。 */
function treeVariantIndex(species, cx, cz, i) {
  if (species === 'dead') return 4;
  const r = treeRnd(cx, cz, i + 21008);
  if (species === 'pine') return r < 0.5 ? 0 : 1;
  return r < 0.5 ? 2 : 3;
}
/** 0.85–1.15 的整株缩放，品种身高差由 baseH 给。 */
function treeScale(cx, cz, i) {
  return 0.85 + treeRnd(cx, cz, i + 21009) * 0.3;
}
/** 实例色只做轻微染色：树皮/叶面颜色已经烘在顶点色和贴图里。 */
function treeColor(species, cx, cz, i) {
  const c = new THREE.Color();
  const r = treeRnd(cx, cz, i + 21005);
  if (species === 'pine') c.setHSL(0.3 + r * 0.02, 0.1, 0.9 + r * 0.08);
  else if (species === 'broadleaf') c.setHSL(0.235 + r * 0.02, 0.12, 0.9 + r * 0.08);
  else c.setHSL(0.085, 0.05, 0.92 + r * 0.06);
  return c;
}

/** 按与玩家的水平距离把每棵树分到 near / mid / far，带 4–8m 回滞防抖。
 *  注意回滞方向：已经在近档才允许多留到 46m，已经在远景才允许在 150m 内留成中景；
 *  反过来（中景在 38m 内）必须立刻切回近景，否则近距离会顶着卡片不动。 */
function treeTier(prev, d) {
  if (prev === 0) return d < TREE_HYST_NEAR ? 0 : d < TREE_MID ? 1 : 2;
  if (prev === 1) return d < TREE_HYST_MID_LO ? 0 : d < TREE_HYST_MID_HI ? 1 : 2;
  if (prev === 2) return d < TREE_NEAR ? 0 : d < TREE_HYST_MID_HI ? 1 : 2;
  return d < TREE_NEAR ? 0 : d < TREE_MID ? 1 : 2;
}

/** 中/远景卡片材质：静态贴片也吃同一股风，别在 42m 外突然定住。 */
function treeCardMaterial(map) {
  const mat = new THREE.MeshStandardMaterial({
    map,
    alphaTest: 0.35,
    side: THREE.DoubleSide,
    roughness: 0.95,
    metalness: 0,
  });
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = TREE_WIND.uTime;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uTime;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        #ifdef USE_INSTANCING
          vec4 cardWp = modelMatrix * instanceMatrix * vec4(transformed, 1.0);
        #else
          vec4 cardWp = modelMatrix * vec4(transformed, 1.0);
        #endif
        float cph = cardWp.x * 0.31 + cardWp.z * 0.27;
        float camp = 0.022 * smoothstep(0.12, 1.0, transformed.y);
        transformed.x += (sin(uTime * 1.12 + cph) * 0.62 + sin(uTime * 2.37 + cph * 1.63) * 0.26) * camp;
        transformed.z += cos(uTime * 0.93 + cph * 1.21) * camp * 0.55;`
      );
  };
  mat.customProgramCacheKey = () => 'tree-card-v1';
  return mat;
}

const smoothstep = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

const hash2 = (x, y) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

function noise2(x, y) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const fx = x - xi;
  const fy = y - yi;
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  const a = hash2(xi, yi);
  const b = hash2(xi + 1, yi);
  const c = hash2(xi, yi + 1);
  const d = hash2(xi + 1, yi + 1);
  return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
}

/* ------------------------------ 草的着色器 ------------------------------ */

const GRASS_VERT = /* glsl */ `
  attribute vec3 aOffset;
  attribute float aRot;
  attribute float aScale;
  attribute float aTint;
  uniform float uTime;
  uniform vec2 uCenter;   // 本瓦片的世界中心（尾流/风按世界坐标查）
  uniform vec2 uPlayer;   // 玩家世界坐标（远处草渐隐，省一段填充率）
  uniform vec3 uFog;
  uniform float uFogNear;
  uniform float uFogFar;
  uniform sampler2D uWakeMap;
  uniform vec4 uWakeRegion;
  varying vec3 vColor;
  varying float vFog;

  void main() {
    vec3 p = position;
    float h = clamp(p.y, 0.0, 1.0);
    vec2 wpos = aOffset.xz + uCenter;

    // 风：一阵一阵从右往左
    float ph = wpos.x * 0.24 + wpos.y * 0.17;
    float sway = sin(uTime * 1.25 + ph) * 0.55 + sin(uTime * 2.35 + ph * 1.7) * 0.22;
    p.x += (0.13 + sway * 0.34) * h * h;

    // 被剑气尾流压过的草：读尾流场，顺着强度的坡往两边倒
    float press = 0.0;
    vec2 fdir = vec2(0.0, -1.0);
    vec2 wuv = vec2(
      0.5 + (wpos.x - uWakeRegion.x) * uWakeRegion.z,
      0.5 - (wpos.y - uWakeRegion.y) * uWakeRegion.z
    );
    if (wuv.x > 0.001 && wuv.x < 0.999 && wuv.y > 0.001 && wuv.y < 0.999) {
      float r0 = texture2D(uWakeMap, wuv).r;
      press = r0;
      float e = uWakeRegion.z * 1.5;
      float gx = texture2D(uWakeMap, wuv + vec2(e, 0.0)).r - texture2D(uWakeMap, wuv - vec2(e, 0.0)).r;
      float gv = texture2D(uWakeMap, wuv + vec2(0.0, e)).r - texture2D(uWakeMap, wuv - vec2(0.0, e)).r;
      vec2 grad = vec2(gx, -gv);
      float gl = length(grad);
      if (gl > 1e-4) fdir = -grad / gl;
    }
    p.y *= (1.0 - 0.92 * press);

    float s = aScale * (1.0 - smoothstep(90.0, 135.0, length(wpos - uPlayer)));
    float c = cos(aRot);
    float si = sin(aRot);
    vec2 rp = vec2(p.x * c - p.z * si, p.x * si + p.z * c);
    vec3 local = vec3(aOffset.x + rp.x * s, aOffset.y + p.y * s, aOffset.z + rp.y * s);
    local.x += fdir.x * press * 0.62;
    local.z += fdir.y * press * 0.62;

    vec4 wp = modelMatrix * vec4(local, 1.0);
    vec4 mv = viewMatrix * wp;
    vFog = smoothstep(uFogNear, uFogFar, -mv.z);

    // 草根暗、草尖透亮，叶色随 aTint 在青绿/黄绿之间散开
    float warm = fract(aTint * 17.31);
    vec3 lowC = mix(vec3(0.035, 0.095, 0.026), vec3(0.065, 0.145, 0.038), warm);
    vec3 tipC = mix(vec3(0.19, 0.37, 0.085), vec3(0.30, 0.50, 0.12), warm);
    if (aTint > 0.88) tipC = mix(tipC, vec3(0.38, 0.40, 0.17), 0.6);
    vColor = mix(lowC, tipC, pow(h, 0.75));
    vColor += vec3(0.05, 0.06, 0.022) * smoothstep(0.70, 1.0, h);
    vColor *= 1.0 - 0.58 * press;

    gl_Position = projectionMatrix * mv;
  }
`;

const GRASS_FRAG = /* glsl */ `
  uniform vec3 uFog;
  varying vec3 vColor;
  varying float vFog;
  void main() {
    gl_FragColor = vec4(mix(vColor, uFog, vFog), 1.0);
  }
`;

/* 花读的是尾流的 G 通道：贴地掠过的地方留一条「谢花」带，
 * 花小一圈、暗下去、回一点枝叶的颜色——回头看得见自己飞过的路。 */
const FLOWER_VERT = /* glsl */ `
  attribute vec3 aColor;
  uniform float uTime;
  uniform vec2 uCenter;
  uniform vec2 uPlayer;
  uniform float uSize;
  uniform float uScale;
  uniform sampler2D uWakeMap;
  uniform vec4 uWakeRegion;
  uniform float uFogNear;
  uniform float uFogFar;
  varying vec3 vColor;
  varying float vFog;
  varying float vDim;

  void main() {
    vec2 wpos = position.xz + uCenter;
    float fade = 1.0 - smoothstep(90.0, 135.0, length(wpos - uPlayer));
    vec2 wuv = vec2(
      0.5 + (wpos.x - uWakeRegion.x) * uWakeRegion.z,
      0.5 - (wpos.y - uWakeRegion.y) * uWakeRegion.z
    );
    vec2 w = vec2(0.0);
    if (wuv.x > 0.001 && wuv.x < 0.999 && wuv.y > 0.001 && wuv.y < 0.999) {
      w = texture2D(uWakeMap, wuv).rg;
    }
    vec3 p = position;
    p.y += sin(uTime * 1.7 + wpos.x * 0.8 + wpos.y * 1.1) * 0.045;
    p.y -= w.r * 0.22;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float strip = w.g;
    float size = uSize * fade * (1.0 - 0.55 * strip) * (1.0 - 0.2 * w.r);
    gl_PointSize = clamp(size * uScale / -mv.z, 0.0, 72.0);
    vColor = mix(aColor, vec3(0.32, 0.40, 0.24), strip * 0.72);
    vDim = 1.0 - 0.3 * strip;
    vFog = smoothstep(uFogNear, uFogFar, -mv.z);
  }
`;

const FLOWER_FRAG = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec3 uFog;
  varying vec3 vColor;
  varying float vFog;
  varying float vDim;
  void main() {
    vec4 tx = texture2D(uMap, gl_PointCoord);
    if (tx.a < 0.06) discard;
    vec2 p = gl_PointCoord * 2.0 - 1.0;
    float r = length(p);
    float center = 1.0 - smoothstep(0.05, 0.28, r);
    vec3 col = tx.rgb * vColor * vDim;
    col = mix(col, vec3(1.0, 0.78, 0.36), center * 0.55);
    gl_FragColor = vec4(mix(col, uFog, vFog), tx.a * 0.92);
  }
`;

function bladeGeometry() {
  // 三排：底部宽、中段收、叶尖弯向一侧——比直线细丝有生命感
  const rows = [0, 0.52, 1];
  const half = [0.11, 0.072, 0.008];
  const bend = [0.0, 0.035, 0.14];
  const pos = [];
  for (let i = 0; i < rows.length; i++) {
    pos.push(-half[i] + bend[i], rows[i], 0, half[i] + bend[i], rows[i], 0);
  }
  const idx = [];
  for (let i = 0; i < rows.length - 1; i++) {
    const a = i * 2;
    idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  return g;
}

/* 花按高度带配色：谷里粉白烂漫，山腰掺蓝紫，高处素白小黄 */
const PAL_LOW = [
  [0.96, 0.55, 0.70],
  [0.92, 0.70, 0.84],
  [0.99, 0.86, 0.68],
  [0.80, 0.74, 0.96],
  [1.0, 0.80, 0.72],
];
const PAL_MID = [
  [0.75, 0.72, 0.98],
  [0.95, 0.78, 0.96],
  [1.0, 0.83, 0.6],
  [0.85, 0.88, 1.0],
];
const PAL_HIGH = [
  [1.0, 0.97, 0.88],
  [1.0, 0.9, 0.6],
  [0.95, 0.95, 1.0],
];
function flowerPal(h, r) {
  const pal = h < 10 ? PAL_LOW : h < 30 ? PAL_MID : PAL_HIGH;
  return pal[Math.floor(r * pal.length) % pal.length];
}

/* 花量随高度连续收疏：谷地全开，山腰减半，高岭只留零星。
 * 不在 10/30m 色带边界砍数量，避免沿等高线出现一圈硬密度带。 */
function flowerDensity(h) {
  const mid = 1 - 0.55 * smoothstep(10, 30, h);
  const high = 1 - 0.78 * smoothstep(30, 65, h);
  return mid * high;
}

/* 地形材质：世界空间多层程序化纹理（草 / 土 / 岩 / 雪）+ 噪声法线。
 * 没有贴图文件——全靠 fbm，但比单色顶点色多出真实的地表层次。 */
const GROUND_GLSL = /* glsl */ `
float gHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float gNoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(gHash(i), gHash(i + vec2(1.0, 0.0)), u.x),
             mix(gHash(i + vec2(0.0, 1.0)), gHash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float gFbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * gNoise(p); p *= 2.03; a *= 0.5; }
  return v;
}
// 区域过渡：中心强、边缘用 smoothstep 摊开，不做硬边色块
float gRegion(vec2 p, vec2 c, float r) {
  return 1.0 - smoothstep(r * 0.48, r, length(p - c));
}
`;

const GROUND_SHARED = {
  strataEnabled: { value: 1 },
};

function terrainMaterial() {
  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.94,
    metalness: 0,
    dithering: true,
  });
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uStrataEnabled = GROUND_SHARED.strataEnabled;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vGroundWorld;\nvarying float vGroundY;')
      .replace(
        '#include <worldpos_vertex>',
        '#include <worldpos_vertex>\nvec4 groundWorldPos = modelMatrix * vec4(transformed, 1.0);\nvGroundWorld = groundWorldPos.xyz;\nvGroundY = groundWorldPos.y;'
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vGroundWorld;
varying float vGroundY;
uniform float uStrataEnabled;
${GROUND_GLSL}`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
vec2 wp = vGroundWorld.xz;
float nL = gFbm(wp * 0.022);                    // 大尺度地貌
float nM = gFbm(wp * 0.16 + vec2(4.1, 9.7));    // 中尺度斑块
float nS = gNoise(wp * 0.85);                    // 细颗粒
float slope = 1.0 - clamp(normalize(vNormal).y, 0.0, 1.0);

// 草：深浅两层随大尺度噪声起伏，再压一块低饱和的枯黄斑
vec3 grass = mix(vec3(0.09, 0.19, 0.05), vec3(0.19, 0.36, 0.09), smoothstep(0.25, 0.75, nL));
grass = mix(grass, vec3(0.34, 0.36, 0.12), smoothstep(0.58, 0.88, nM) * 0.38);
float dryPatch = smoothstep(0.52, 0.82, nM);
grass = mix(grass, vec3(0.36, 0.32, 0.14), dryPatch * 0.5);
float mossPatch = smoothstep(0.58, 0.84, nL);
grass = mix(grass, vec3(0.07, 0.15, 0.045), mossPatch * 0.36);
grass *= 0.88 + nL * 0.22;
// 土：低洼潮湿处和斑块之间
vec3 soil = vec3(0.24, 0.185, 0.12) * (0.8 + nS * 0.35);
float soilK = smoothstep(0.62, 0.88, nM) * (1.0 - smoothstep(14.0, 28.0, vGroundY));
// 岩：陡坡露出
vec3 rock = vec3(0.32, 0.31, 0.29) * (0.82 + nS * 0.3);
float rockK = smoothstep(0.16, 0.42, slope);
// 雪：高处背阴残留
float snowLine = 96.0 + gFbm(wp * 0.012) * 16.0;
float snowK = smoothstep(snowLine - 16.0, snowLine + 14.0, vGroundY) * (1.0 - rockK * 0.7);

// 细草肌理：用高频噪声和现成的 nS 代替对不齐的条纹，避免整片地表出现同向重复纹理
float micro = gNoise(wp * 2.1 + 13.0) * 0.6 + nS * 0.4;
float tuft = smoothstep(0.38, 0.80, micro);
// 再叠一层草簇和碎砾：近景不再是一张平滑绿布
float tuft2 = smoothstep(0.50, 0.86, gNoise(wp * 1.35 + vec2(7.3, 2.1)) * 0.7 + gNoise(wp * 4.6) * 0.3);
float pebble = smoothstep(0.80, 0.95, gNoise(wp * 5.8 + 21.0));
float grassMask = (1.0 - soilK) * (1.0 - rockK) * (1.0 - snowK);

vec3 ground = grass;
ground *= 0.84 + tuft * 0.20 * grassMask + tuft2 * 0.10 * grassMask;
ground = mix(ground, vec3(0.40, 0.39, 0.34), pebble * (soilK + rockK * 0.5) * 0.32);
ground = mix(ground, soil, soilK * 0.7);
ground = mix(ground, rock, rockK);
ground = mix(ground, vec3(0.85, 0.90, 0.94), snowK * 0.9);

// 区域过渡：每个洞天/地标给地面一点自己的底色，边缘用大半径化开
float mFlower = gRegion(wp, vec2(-60.0, 420.0), 430.0) * grassMask;
ground = mix(ground, vec3(0.17, 0.29, 0.075), mFlower * 0.20);
ground += vec3(0.10, 0.035, 0.075) * mFlower * smoothstep(0.60, 0.90, nM) * 0.28;

float mSword = gRegion(wp, vec2(640.0, -260.0), 300.0) * (1.0 - snowK);
ground = mix(ground, vec3(0.20, 0.205, 0.195), mSword * 0.36);
ground = mix(ground, vec3(0.115, 0.125, 0.135), mSword * smoothstep(0.16, 0.44, slope) * 0.42);

float mTrib = gRegion(wp, vec2(560.0, 480.0), 240.0) * (1.0 - snowK);
ground = mix(ground, vec3(0.135, 0.105, 0.085), mTrib * 0.38);
float scorch = 1.0 - smoothstep(18.0, 70.0, length(wp - vec2(560.0, 480.0)));
ground = mix(ground, vec3(0.09, 0.08, 0.075), scorch * 0.45);

float mWest = gRegion(wp, vec2(-1300.0, 0.0), 460.0);
ground = mix(ground, vec3(0.27, 0.30, 0.275), mWest * 0.30);

float mSouth = gRegion(wp, vec2(200.0, 1300.0), 330.0);
ground = mix(ground, vec3(0.42, 0.38, 0.27), mSouth * 0.34);

// 保留顶点色的一点高度带信息，再叠程序化细节
diffuseColor.rgb = mix(diffuseColor.rgb, ground, 0.78) * (0.92 + nS * 0.14);

// 崖壁横向层理：uniform 分支供同机位 A/B，关闭时跳过整段 fract/fwidth。
if (uStrataEnabled > 0.5) {
float strataCoord = vGroundY * 0.35;
float strataPhase = fract(strataCoord);
float bandA = smoothstep(0.02, 0.10, strataPhase) * (1.0 - smoothstep(0.16, 0.26, strataPhase));
float bandB = smoothstep(0.40, 0.48, strataPhase) * (1.0 - smoothstep(0.54, 0.62, strataPhase));
float bandC = smoothstep(0.74, 0.80, strataPhase) * (1.0 - smoothstep(0.84, 0.90, strataPhase));
float strata = max(bandA, max(bandB * 0.8, bandC * 0.62));
// 距离 + 像素 footprint 双重淡出：远处或斜视时，一个像素跨多条层理就收掉。
// 对未 fract 的连续坐标求导，避免周期回绕处被误判成一条亮缝。
float strataFootprint = fwidth(strataCoord);
float strataAA = 1.0 - smoothstep(0.25, 0.75, strataFootprint);
float strataFade = (1.0 - smoothstep(80.0, 260.0, length(cameraPosition - vGroundWorld))) * strataAA;
// 用世界法线算坡度，避免视角变化时层理忽隐忽现
vec3 wN = normalize((vec4(vNormal, 0.0) * viewMatrix).xyz);
float slopeW = 1.0 - clamp(wN.y, 0.0, 1.0);
float cliffK = smoothstep(0.58, 0.78, slopeW);
vec3 cliffRock = vec3(0.30, 0.295, 0.28) * (0.82 + nS * 0.3);
diffuseColor.rgb = mix(diffuseColor.rgb, cliffRock, cliffK * 0.55);
float strataMask = smoothstep(0.18, 0.42, slopeW); // 与 rockK 同区间，平缓草地不叠岩层
diffuseColor.rgb *= 1.0 - strata * (0.10 + 0.02 * cliffK) * strataFade * strataMask;
}`
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
vec2 ep = vec2(0.55, 0.0);
float h0 = gNoise(vGroundWorld.xz * 1.3);
float hx = gNoise((vGroundWorld.xz + ep.xy) * 1.3);
float hz = gNoise((vGroundWorld.xz + ep.yx) * 1.3);
normal = normalize(normal + vec3(-(hx - h0), 0.0, -(hz - h0)) * 0.18);`
      );
  };
  mat.customProgramCacheKey = () => 'lingxu-ground-pbr-v4';
  return mat;
}

export class Land {
  constructor(scene, wake) {
    bakeIsland(); // 开场烘焙一次高度表（~0.1s），之后撒点全查表
    this.strataUniform = GROUND_SHARED.strataEnabled;
    this.tiles = [];
    this.buildQueue = [];
    this.grassGeo = bladeGeometry();
    this.flowerTex = flowerTexture();
    this.wakeShared = {
      uWakeMap: wake.uniforms.uWakeMap,
      uWakeRegion: wake.uniforms.uWakeRegion,
    };
    // 玩家坐标与雾色：所有瓦片共用同一个 uniform 对象，每帧只写一次
    this.playerShared = { value: new THREE.Vector2(99999, 99999) };
    this.fogShared = { value: FOG_COLOR.clone() };

    this.flowerShared = {
      uTime: { value: 0 },
      uMap: { value: this.flowerTex },
      uSize: { value: 0.82 },
      uScale: { value: 400 },
      uPlayer: this.playerShared,
      uFog: this.fogShared,
      uFogNear: { value: 130 },
      uFogFar: { value: 1050 },
      uWakeMap: wake.uniforms.uWakeMap,
      uWakeRegion: wake.uniforms.uWakeRegion,
    };

    // 松树三级 LOD（规格 03 §3.3）：
    //   near <40m：五轮错落枝冠，单棵约 2k 三角；
    //   mid 40–150m：三片十字 alpha-test 卡片（6 tri）；
    //   far >150m：两片交叉卡片（4 tri —— 规格写 2 tri，单片侧看会消失，取可见性）；
    // 三套 InstancedMesh 按相机距离逐棵切换，只改 instance 矩阵，不重建几何。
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
    // 浮岛/远观用的五层松（旧几何，留给 buildFloatIsle）
    const tiers = [];
    const tierSpec = [
      [1.05, 0.78, 0.0, 0.0],
      [0.92, 0.72, 0.36, 0.18],
      [0.78, 0.66, 0.68, 0.0],
      [0.60, 0.58, 0.96, 0.32],
      [0.38, 0.48, 1.20, 0.0],
    ];
    for (const [r, h, y, rot] of tierSpec) {
      const cone = new THREE.ConeGeometry(r, h, 9, 2);
      cone.rotateY(rot);
      cone.translate(0, y + h * 0.5, 0);
      tiers.push(cone);
    }
    this.pineGeo = paintPine(mergeGeometries(tiers));

    const cardGeo = (planes) => {
      const parts = [];
      for (let i = 0; i < planes; i++) {
        const g = new THREE.PlaneGeometry(1, 1);
        g.translate(0, 0.5, 0);
        g.rotateY((i / planes) * Math.PI);
        parts.push(g);
      }
      return mergeGeometries(parts);
    };
    this.cardMidGeo = cardGeo(3);
    this.cardFarGeo = cardGeo(2);
    this.treeCardMats = {
      pine: treeCardMaterial(pineCardTexture()),
      broadleaf: treeCardMaterial(broadleafCardTexture()),
      dead: treeCardMaterial(deadCardTexture()),
    };
    // 近景树变体：松×2（高瘦 / 矮壮）、阔叶×2、枯木×1。
    // 几何与材质只建一次，所有瓦片共用，靠实例矩阵铺开。
    const variantSpecs = [
      { species: 'pine', baseH: 10.8, make: () => buildPine({ seed: 11, height: 10.8, spread: 1.35 }) },
      { species: 'pine', baseH: 8.6, make: () => buildPine({ seed: 29, height: 8.6, girth: 1.12, spread: 1.1 }) },
      { species: 'broadleaf', baseH: 9.2, make: () => buildBroadleaf({ seed: 23, height: 9.2 }) },
      { species: 'broadleaf', baseH: 7.6, make: () => buildBroadleaf({ seed: 47, height: 7.6, girth: 1.14 }) },
      { species: 'dead', baseH: 7.8, make: () => buildDeadTree({ seed: 37, height: 7.8 }) },
    ];
    this.treeVariants = variantSpecs.map((spec) => {
      const group = spec.make();
      const bark = group.children.find((c) => c.name.endsWith('-bark'));
      const leaf = group.children.find((c) => c.name.endsWith('-leaves'));
      return {
        species: spec.species,
        baseH: spec.baseH,
        barkGeo: bark.geometry,
        barkMat: bark.material,
        leafGeo: leaf ? leaf.geometry : null,
        leafMat: leaf ? leaf.material : null,
        leafDepth: leaf ? leaf.customDepthMaterial : null,
      };
    });
    this.trunkGeo = new THREE.CylinderGeometry(0.055, 0.14, 1.45, 7).translate(0, 0.72, 0);
    // 灌丛：两三团错落的扁球，填草与树之间的空
    this.bushGeo = mergeGeometries([
      new THREE.IcosahedronGeometry(0.7, 1).scale(1.0, 0.62, 0.9).translate(-0.28, 0.45, 0.1),
      new THREE.IcosahedronGeometry(0.55, 1).scale(1.0, 0.7, 1.0).translate(0.34, 0.52, -0.18),
      new THREE.IcosahedronGeometry(0.4, 1).scale(1.0, 0.65, 1.0).translate(0.05, 0.78, 0.24),
    ]);
    this.bushMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.94,
      flatShading: true,
    });
    this.trunkMat = new THREE.MeshStandardMaterial({ color: 0x5a4632, roughness: 0.96, flatShading: true });
    // 岩石：带一点随机形变的不规则块，更像风化过的石头
    this.rockGeo = new THREE.IcosahedronGeometry(1, 1);
    {
      const p = this.rockGeo.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const k = 0.78 + hash2(p.getX(i) * 3.7 + p.getZ(i), p.getY(i) * 5.3) * 0.42;
        p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.82, p.getZ(i) * k);
      }
      this.rockGeo.computeVertexNormals();
    }
    this.rockMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.96, flatShading: true });

    // 浮空仙岛用的共用件
    this.islandRockGeo = new THREE.ConeGeometry(1, 1, 8, 3);
    this.islandBlobGeo = new THREE.IcosahedronGeometry(1, 1);
    this.islandCapGeo = new THREE.SphereGeometry(1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2);
    this.islandTopMat = new THREE.MeshStandardMaterial({
      color: 0x6fa35a,
      roughness: 0.95,
      flatShading: true,
      emissive: 0x2a4a24,
      emissiveIntensity: 0.35,
    });
    this.islandRockMat = new THREE.MeshStandardMaterial({
      color: 0x9aa08b,
      roughness: 0.95,
      flatShading: true,
      emissive: 0x3a4034,
      emissiveIntensity: 0.3,
    });
    this.islandPineMat = new THREE.MeshStandardMaterial({
      color: 0x4d7f42,
      roughness: 0.92,
      flatShading: true,
      emissive: 0x1c3418,
      emissiveIntensity: 0.3,
    });
    this.islandMistTex = cloudTexture();
    this.islandGlowTex = glowTexture();
    // 谷底高度雾：两层贴地雾片，纹理各自滚动
    this.valleyMistTex = cloudTexture();
    this.pillarGeo = new THREE.BoxGeometry(0.28, 2.4, 0.28);
    this.roofGeo = new THREE.ConeGeometry(2.4, 1.1, 4);
    this.roofMat = new THREE.MeshStandardMaterial({ color: 0x4d4038, roughness: 0.9, flatShading: true });
    this.lampGeo = new THREE.BoxGeometry(0.5, 0.6, 0.5);
    this.lampMat = new THREE.MeshStandardMaterial({
      color: 0x6b5330,
      emissive: 0xffc178,
      emissiveIntensity: 1.4,
      roughness: 0.6,
    });

    // root 跟着玩家平移（渲染空间），瓦片与静态物都用世界坐标
    this.root = new THREE.Group();
    this.world = new THREE.Group(); // 远壳 + 固定浮岛
    this.root.add(this.world);

    // 谷底高度雾：0–4m 两层贴地雾片，同一密度按高度指数衰减；线性远雾不变。
    this.mistLayers = [];
    const mistDensity = 0.105;
    const mistFalloff = 0.55;
    for (const [lift, speed, repeat] of [
      [1.0, 0.32, 7],
      [3.2, 0.5, 5],
    ]) {
      const opacity = mistDensity * Math.exp(-mistFalloff * lift);
      const map = this.valleyMistTex.clone();
      map.wrapS = map.wrapT = THREE.RepeatWrapping;
      map.repeat.set(repeat, repeat);
      map.needsUpdate = true;
      const geo = new THREE.PlaneGeometry(460, 460, 30, 30);
      geo.rotateX(-Math.PI / 2);
      const mat = new THREE.MeshBasicMaterial({
        map,
        color: 0xd9e9f2,
        transparent: true,
        opacity,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      mat.userData.heightFog = { bottom: 0, top: 4, lift, density: mistDensity, falloff: mistFalloff };
      const mesh = new THREE.Mesh(geo, mat);
      mesh.frustumCulled = false;
      mesh.renderOrder = 2;
      this.root.add(mesh);
      this.mistLayers.push({ mesh, map, lift, speed, builtX: NaN, builtZ: NaN });
    }
    this.lodTime = 0;
    this.lastPx = 0;
    this.lastPz = 0;

    // 全局远景林与瓦片共用同一套确定性树点。near/mid 在瓦片内绘制，
    // 超过 150m 交给三张单网格（松/阔叶/枯木各一），同一棵树换档不换人。
    const FAR_N = 21 * 21 * PINE_N;
    this.farForests = {};
    for (const key of TREE_KEYS) {
      const mesh = new THREE.InstancedMesh(this.cardFarGeo, this.treeCardMats[key], FAR_N);
      mesh.castShadow = false;
      mesh.frustumCulled = false;
      mesh.count = 0;
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      this.world.add(mesh);
      this.farForests[key] = mesh;
    }
    this.farTrees = [];
    const farDummy = new THREE.Object3D();
    for (let cz = -1600; cz <= 1600; cz += TILE) {
      for (let cx = -1600; cx <= 1600; cx += TILE) {
        const rnd = (i) => hash2(i * 1.37 + cx * 0.037 + cz * 0.011, i * 2.11 + 7.3);
        for (let i = 0; i < PINE_N; i++) {
          const x = cx + (rnd(i + 21000) - 0.5) * TILE * 0.9;
          const z = cz + (rnd(i + 21001) - 0.5) * TILE * 0.9;
          const h = islandHLUT(x, z);
          const dx = islandHLUT(x + 3, z) - islandHLUT(x - 3, z);
          const slope = Math.abs(dx) / 6;
          const inValley = h < 9 && slope < 0.3;
          if (h < -1 || inValley) continue;
          if (Math.hypot(x - 950, z + 100) < 70) continue; // 松下棋局空地
          if (Math.hypot(x + 450, z + 550) < 52) continue; // 石隐故居空地
          const species = treeSpecies(cx, cz, i);
          const scale = treeScale(cx, cz, i);
          const baseH = this.treeVariants[treeVariantIndex(species, cx, cz, i)].baseH;
          const aspect = TREE_KINDS[species].cardAspect;
          const rot = rnd(i + 21004) * Math.PI * 2;
          farDummy.position.set(x, h - 0.1, z);
          farDummy.rotation.set(0, rot, 0);
          farDummy.scale.set(baseH * scale * aspect, baseH * scale, baseH * scale * aspect);
          farDummy.updateMatrix();
          this.farTrees.push({
            x, z, h, scale, rot, species,
            color: treeColor(species, cx, cz, i),
            matrix: new THREE.Matrix4().copy(farDummy.matrix),
            tier: -1,
          });
        }
      }
    }
    this.updateFarForest(0, 0);
    // 瓦片按离玩家从近到远排（队列重建时近的优先）
    const order = [];
    for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) order.push([di, dj]);
    order.sort((a, b) => Math.abs(a[0]) + Math.abs(a[1]) - (Math.abs(b[0]) + Math.abs(b[1])));
    for (const [di, dj] of order) this.tiles.push(this.makeTile(di, dj));
    for (const t of this.tiles) this.root.add(t.group);
    this.buildShell();
    for (const isle of FLOAT_ISLES) this.buildFloatIsle(isle);
    scene.add(this.root);
    this.lastBase = null;
  }

  makeTile(di, dj) {
    const group = new THREE.Group();

    const tGeo = new THREE.BufferGeometry();
    const verts = (SEG_T + 1) * (SEG_T + 1);
    tGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(verts * 3), 3));
    tGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(verts * 3), 3));
    // 法线按高度场解析算，瓦片交界才不会有一条硬缝
    tGeo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(verts * 3), 3));
    const index = [];
    for (let z = 0; z < SEG_T; z++) {
      for (let x = 0; x < SEG_T; x++) {
        const a = z * (SEG_T + 1) + x;
        const b = a + 1;
        const c = a + SEG_T + 1;
        const d = c + 1;
        index.push(a, c, b, b, c, d);
      }
    }
    tGeo.setIndex(index);

    const terrain = new THREE.Mesh(
      tGeo,
      terrainMaterial()
    );
    terrain.receiveShadow = true;
    group.add(terrain);

    // 草
    const gGeo = new THREE.InstancedBufferGeometry();
    gGeo.index = this.grassGeo.index;
    gGeo.setAttribute('position', this.grassGeo.attributes.position);
    const off = new Float32Array(GRASS_N * 3);
    const rot = new Float32Array(GRASS_N);
    const scl = new Float32Array(GRASS_N);
    const tint = new Float32Array(GRASS_N);
    gGeo.setAttribute('aOffset', new THREE.InstancedBufferAttribute(off, 3));
    gGeo.setAttribute('aRot', new THREE.InstancedBufferAttribute(rot, 1));
    gGeo.setAttribute('aScale', new THREE.InstancedBufferAttribute(scl, 1));
    gGeo.setAttribute('aTint', new THREE.InstancedBufferAttribute(tint, 1));
    gGeo.instanceCount = GRASS_N;
    gGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 100, 0), 240);
    const gMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uCenter: { value: new THREE.Vector2() },
        uPlayer: this.playerShared,
        uFog: this.fogShared,
        uFogNear: { value: 130 },
        uFogFar: { value: 1050 },
        uWakeMap: this.wakeShared.uWakeMap,
        uWakeRegion: this.wakeShared.uWakeRegion,
      },
      vertexShader: GRASS_VERT,
      fragmentShader: GRASS_FRAG,
      side: THREE.DoubleSide,
    });
    const grass = new THREE.Mesh(gGeo, gMat);
    group.add(grass);

    // 花（读尾流场：剑气掠过，花就谢一条带）
    const fGeo = new THREE.BufferGeometry();
    const fPos = new Float32Array(FLOWER_N * 3);
    const fCol = new Float32Array(FLOWER_N * 3);
    fGeo.setAttribute('position', new THREE.BufferAttribute(fPos, 3));
    fGeo.setAttribute('aColor', new THREE.BufferAttribute(fCol, 3));
    fGeo.setDrawRange(0, 0);
    fGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 100, 0), 240);
    const fMat = new THREE.ShaderMaterial({
      uniforms: { ...this.flowerShared, uCenter: { value: new THREE.Vector2() } },
      vertexShader: FLOWER_VERT,
      fragmentShader: FLOWER_FRAG,
      transparent: true,
      depthWrite: false,
    });
    const flowers = new THREE.Points(fGeo, fMat);
    group.add(flowers);

    // 树三级 LOD：近景按变体各一组实例（树皮 + 叶冠），中景按树种三张卡，
    // 远景交给全局三张单网格。几何与材质全岛共享，瓦片只持有实例矩阵。
    const treeMeshes = this.treeVariants.map((v) => {
      const bark = new THREE.InstancedMesh(v.barkGeo, v.barkMat, PINE_N);
      bark.castShadow = true;
      bark.receiveShadow = true;
      bark.count = 0;
      bark.visible = false;
      bark.frustumCulled = false;
      bark.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      group.add(bark);
      let leaf = null;
      if (v.leafGeo) {
        leaf = new THREE.InstancedMesh(v.leafGeo, v.leafMat, PINE_N);
        leaf.castShadow = true;
        leaf.count = 0;
        leaf.visible = false;
        leaf.frustumCulled = false;
        leaf.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        if (v.leafDepth) leaf.customDepthMaterial = v.leafDepth;
        group.add(leaf);
      }
      return { bark, leaf };
    });
    const treeCards = {};
    for (const key of TREE_KEYS) {
      const card = new THREE.InstancedMesh(this.cardMidGeo, this.treeCardMats[key], PINE_N);
      card.count = 0;
      card.visible = false;
      card.frustumCulled = false;
      card.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      group.add(card);
      treeCards[key] = card;
    }

    // 山石
    const rocks = new THREE.InstancedMesh(this.rockGeo, this.rockMat, ROCK_N);
    rocks.castShadow = true;
    group.add(rocks);

    // 灌丛：缓坡草间散着，谷心花海不种
    const bushes = new THREE.InstancedMesh(this.bushGeo, this.bushMat, 18);
    bushes.castShadow = true;
    group.add(bushes);

    return {
      di,
      dj,
      cx: NaN,
      cz: NaN,
      group,
      terrain,
      grass,
      gMat,
      flowers,
      fMat,
      fGeo,
      treeMeshes,
      treeCards,
      trees: null,
      rocks,
      bushes,
      geo: tGeo,
      gGeo,
      off,
      rot,
      scl,
      tint,
    };
  }

  /** 屏幕尺寸变了，花的点大小跟着换算（等价于 PointsMaterial 的 sizeAttenuation）。 */
  setPointScale(v) {
    this.flowerShared.uScale.value = v;
  }

  /** 晨昏雾色：改一处，所有瓦片的花草一起变。 */
  setFog(color) {
    this.fogShared.value.copy(color);
  }

  /** 每帧：root 平移到玩家渲染原点；跨格的瓦片进重建队列。 */
  update(px, pz, time) {
    this.flowerShared.uTime.value = time;
    this.playerShared.value.set(px, pz);
    this.root.position.set(-px, 0, -pz);
    this.lastPx = px;
    this.lastPz = pz;

    const bx = Math.round(px / TILE);
    const bz = Math.round(pz / TILE);
    if (!this.lastBase || this.lastBase.x !== bx || this.lastBase.z !== bz) {
      this.lastBase = { x: bx, z: bz };
      for (const t of this.tiles) {
        const cx = (bx + t.di) * TILE;
        const cz = (bz + t.dj) * TILE;
        if (t.cx !== cx || t.cz !== cz) {
          if (!t.pending || t.pending[0] !== cx || t.pending[1] !== cz) t.buildStage = 0;
          t.pending = [cx, cz];
          if (!this.buildQueue.includes(t)) this.buildQueue.push(t);
        }
      }
    }
    // 每帧只做一个阶段：地形 / 草 / 花 / 实例与提交。数据先写 scratch，
    // 最后阶段才换到可见瓦片，既不把 8 块堆在一帧，也不会露出半成品。
    if (this.buildQueue.length) {
      const t = this.buildQueue[0];
      if (!t.pending) {
        this.buildQueue.shift();
      } else {
        const stage = t.buildStage || 0;
        this.build(t, t.pending[0], t.pending[1], stage);
        t.buildStage = stage + 1;
        if (stage === 3) {
          this.buildQueue.shift();
          t.pending = null;
          t.buildStage = 0;
        }
      }
    }
    if (!this.buildQueue.length) this.warm = true;

    for (const t of this.tiles) {
      t.gMat.uniforms.uTime.value = time;
      t.fMat.uniforms.uCenter.value.set(t.cx, t.cz);
      t.gMat.uniforms.uCenter.value.set(t.cx, t.cz);
      // 草 LOD：近处满草，外圈减量（同一份数据，只截 instanceCount）
      const ring = Math.abs(t.di) + Math.abs(t.dj);
      const n = ring < GRASS_STEPS.length ? GRASS_STEPS[ring] : GRASS_LOD;
      if (t.gGeo.instanceCount !== n) t.gGeo.instanceCount = n;
    }

    // 松树三级 LOD：约 5.5Hz 逐棵切换，避免每帧写几百个实例矩阵
    if (time - this.lodTime > 0.18) {
      this.lodTime = time;
      for (const t of this.tiles) if (t.trees) this.applyPineLod(t, px, pz);
      this.updateFarForest(px, pz);
    }
    this.updateValleyMist(px, pz, time);
  }

  /** 远景林按 150m 回滞显隐；松/阔叶/枯木各一组单网格，600m 仍有林线。 */
  updateFarForest(px, pz) {
    if (!this.farTrees.length) return;
    const n = { pine: 0, broadleaf: 0, dead: 0 };
    for (const tr of this.farTrees) {
      const d = Math.hypot(tr.x - px, tr.z - pz);
      const tier = treeTier(tr.tier, d);
      tr.tier = tier;
      if (tier !== 2) continue; // 与瓦片共用阈值和回滞，150–158m 不留空档
      const mesh = this.farForests[tr.species];
      const i = n[tr.species]++;
      mesh.setMatrixAt(i, tr.matrix);
      mesh.setColorAt(i, tr.color);
    }
    for (const key of TREE_KEYS) {
      const mesh = this.farForests[key];
      mesh.count = n[key];
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  }

  /** 按与玩家的水平距离把每棵树分到 near / mid / far，带 6–8m 回滞防抖。 */
  applyPineLod(t, px, pz) {
    const trees = t.trees;
    if (!trees || !trees.length) return;
    const dummy = this._lodDummy || (this._lodDummy = new THREE.Object3D());
    const nearN = new Array(this.treeVariants.length).fill(0);
    const midN = { pine: 0, broadleaf: 0, dead: 0 };
    for (const tr of trees) {
      const d = Math.hypot(t.cx + tr.lx - px, t.cz + tr.lz - pz);
      const tier = treeTier(tr.tier, d);
      tr.tier = tier;
      if (tier === 2) continue; // 交给全局 farForests，不占瓦片 draw call

      const v = this.treeVariants[tr.variant];
      dummy.position.set(tr.lx, tr.h - 0.12, tr.lz);
      dummy.rotation.set(0, tr.rot, 0);
      if (tier === 0) {
        const slot = t.treeMeshes[tr.variant];
        const i = nearN[tr.variant]++;
        dummy.scale.setScalar(tr.scale);
        dummy.updateMatrix();
        slot.bark.setMatrixAt(i, dummy.matrix);
        slot.bark.setColorAt(i, tr.color);
        if (slot.leaf) {
          slot.leaf.setMatrixAt(i, dummy.matrix);
          slot.leaf.setColorAt(i, tr.color);
        }
      } else {
        const card = t.treeCards[v.species];
        const i = midN[v.species]++;
        const h = v.baseH * tr.scale;
        const aspect = TREE_KINDS[v.species].cardAspect;
        dummy.scale.set(h * aspect, h, h * aspect);
        dummy.updateMatrix();
        card.setMatrixAt(i, dummy.matrix);
        card.setColorAt(i, tr.color);
      }
    }

    for (let i = 0; i < this.treeVariants.length; i++) {
      const slot = t.treeMeshes[i];
      const c = nearN[i];
      slot.bark.count = c;
      slot.bark.visible = c > 0;
      slot.bark.instanceMatrix.needsUpdate = true;
      if (slot.bark.instanceColor) slot.bark.instanceColor.needsUpdate = true;
      if (slot.leaf) {
        slot.leaf.count = c;
        slot.leaf.visible = c > 0;
        slot.leaf.instanceMatrix.needsUpdate = true;
        if (slot.leaf.instanceColor) slot.leaf.instanceColor.needsUpdate = true;
      }
    }
    for (const key of TREE_KEYS) {
      const card = t.treeCards[key];
      card.count = midN[key];
      card.visible = midN[key] > 0;
      card.instanceMatrix.needsUpdate = true;
      if (card.instanceColor) card.instanceColor.needsUpdate = true;
    }
  }

  /** 谷底高度雾：玩家移动 >6m 才重贴一次地面，纹理缓慢滚动。 */
  updateValleyMist(px, pz, time) {
    if (this.mistTime === undefined) this.mistTime = time;
    const dt = Math.min(0.1, Math.max(0, time - this.mistTime));
    this.mistTime = time;
    for (const L of this.mistLayers) {
      if (!Number.isFinite(L.builtX) || Math.abs(px - L.builtX) > 6 || Math.abs(pz - L.builtZ) > 6) {
        L.builtX = px;
        L.builtZ = pz;
        L.mesh.position.set(px, 0, pz);
        const pos = L.mesh.geometry.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const vx = pos.getX(i);
          const vz = pos.getZ(i);
          let h = islandHLUT(px + vx, pz + vz);
          if (h < -1.5) h = -1.5;
          pos.setY(i, h + L.lift);
        }
        pos.needsUpdate = true;
        L.mesh.geometry.computeBoundingSphere();
      }
      L.map.offset.x += L.speed * dt * 0.02;
      L.map.offset.y += L.speed * dt * 0.013;
    }
  }

  /** 瓦片重建：世界中心 (cx, cz)。全部内容确定性生成。 */
  build(t, cx, cz, part = -1) {
    if (part < 0) {
      for (let stage = 0; stage < 4; stage++) this.build(t, cx, cz, stage);
      return;
    }
    const work = this.buildWork || (this.buildWork = {
      pos: new Float32Array((SEG_T + 1) * (SEG_T + 1) * 3),
      col: new Float32Array((SEG_T + 1) * (SEG_T + 1) * 3),
      nrm: new Float32Array((SEG_T + 1) * (SEG_T + 1) * 3),
      off: new Float32Array(GRASS_N * 3),
      rot: new Float32Array(GRASS_N),
      scl: new Float32Array(GRASS_N),
      tint: new Float32Array(GRASS_N),
      fPos: new Float32Array(FLOWER_N * 3),
      fCol: new Float32Array(FLOWER_N * 3),
      fi: 0,
    });
    const rnd = (i) => hash2(i * 1.37 + cx * 0.037 + cz * 0.011, i * 2.11 + 7.3);
    const half = TILE / 2;

    if (part === 0) {
    // ---------- 地形 ----------
    const pos = work.pos;
    const col = work.col;
    const nrm = work.nrm;
    let p = 0;
    for (let z = 0; z <= SEG_T; z++) {
      const lz = -half + (z / SEG_T) * TILE;
      const wz = cz + lz;
      for (let x = 0; x <= SEG_T; x++) {
        const lx = -half + (x / SEG_T) * TILE;
        const wx = cx + lx;
        const h = islandHLUT(wx, wz);
        pos[p * 3] = lx;
        pos[p * 3 + 1] = h;
        pos[p * 3 + 2] = lz;

        const dx = islandHLUT(wx + 2.4, wz) - islandHLUT(wx - 2.4, wz);
        const dz = islandHLUT(wx, wz + 2.4) - islandHLUT(wx, wz - 2.4);
        const dhx = dx / 4.8;
        const dhz = dz / 4.8;
        const inv = 1 / Math.hypot(dhx, 1, dhz);
        nrm[p * 3] = -dhx * inv;
        nrm[p * 3 + 1] = inv;
        nrm[p * 3 + 2] = -dhz * inv;
        const slope = Math.min(1, Math.hypot(dx, dz) / 7);
        const grain = noise2(wx * 0.07, wz * 0.07);
        const bloomPatch = noise2(wx * 0.045 + 11, wz * 0.045);

        let r;
        let g;
        let b;
        if (h < -1.2) {
          // 崖壁与海底石面
          r = 0.11 + grain * 0.03;
          g = 0.12 + grain * 0.03;
          b = 0.11 + grain * 0.03;
        } else if (h < 2.2) {
          // 草甸低处，靠水汽的地方更深更绿
          const k = smoothstep(-1.2, 2.2, h);
          r = 0.07 * k + 0.105;
          g = 0.17 * k + 0.20;
          b = 0.05 * k + 0.075;
        } else {
          const dry = smoothstep(4, 14, h) * 0.6 + grain * 0.4;
          r = 0.13 + dry * 0.06;
          g = 0.26 + dry * 0.09;
          b = 0.09 + dry * 0.035;
          if (bloomPatch > 0.6) {
            const k = smoothstep(0.6, 0.9, bloomPatch) * 0.5;
            r += k * 0.08;
            g += k * 0.02;
            b += k * 0.035;
          }
          if (slope > 0.42) {
            const k = smoothstep(0.42, 1, slope);
            r = r * (1 - k) + 0.24 * k;
            g = g * (1 - k) + 0.22 * k;
            b = b * (1 - k) + 0.18 * k;
          }
        }
        col[p * 3] = r;
        col[p * 3 + 1] = g;
        col[p * 3 + 2] = b;
        p++;
      }
    }
    }

    if (part === 1) {
    // ---------- 草：成簇生长，簇心疏密由噪声决定（空地留白，草处成片） ----------
    const CLUSTER = 24;
    let clx = 0;
    let clz = 0;
    let spread = 0;
    for (let i = 0; i < GRASS_N; i++) {
      if (i % CLUSTER === 0) {
        // 同一簇 24 根草共用簇心；别把同一组 sin/hash/sqrt 重算 24 次
        const ci = i / CLUSTER;
        const ang = rnd(ci + 500) * Math.PI * 2;
        const rad = Math.sqrt(rnd(ci + 501)) * TILE * 0.46;
        clx = Math.cos(ang) * rad;
        clz = Math.sin(ang) * rad;
        spread = 1.3 + rnd(ci + 502) * 2.4;
      }
      const a2 = rnd(i + 71) * Math.PI * 2;
      const r2 = Math.sqrt(rnd(i + 72)) * spread;
      const lx = clx + Math.cos(a2) * r2;
      const lz = clz + Math.sin(a2) * r2;
      const wx = cx + lx;
      const wz = cz + lz;
      const h = islandHLUT(wx, wz);
      const dx = islandHLUT(wx + 2, wz) - islandHLUT(wx - 2, wz);
      const dz = islandHLUT(wx, wz + 2) - islandHLUT(wx, wz - 2);
      const slope = Math.min(1, Math.hypot(dx, dz) / 4);
      const density = noise2(wx * 0.03 + 11, wz * 0.03);
      const ok = h > 0.2 && slope < 0.55 && density > 0.36;
      // 高处草随雪线渐隐：雪坡上别再冒青草
      const altFade = 1 - smoothstep(78, 104, h);
      const bloomK = density > 0.55 ? 1.25 : 1;
      const scale = (0.24 + rnd(i + 73) * 0.82) * bloomK;
      work.off[i * 3] = lx;
      work.off[i * 3 + 1] = h - 0.04;
      work.off[i * 3 + 2] = lz;
      work.rot[i] = rnd(i + 31) * Math.PI * 2;
      work.scl[i] = ok ? scale * altFade : 0;
      work.tint[i] = Math.min(1, rnd(i + 13) + smoothstep(10, 60, h) * 0.4);
    }
    }

    if (part === 2) {
    // ---------- 花：一簇一簇地开，随高度带换色 ----------
    const fPos = work.fPos;
    const fCol = work.fCol;
    let fi = 0;
    for (let ci = 0; ci < 360 && fi < FLOWER_N; ci++) {
      const cxl = (rnd(ci + 8000) - 0.5) * TILE * 0.9;
      const czl = (rnd(ci + 8001) - 0.5) * TILE * 0.9;
      const wx = cx + cxl;
      const wz = cz + czl;
      const baseH = islandHLUT(wx, wz);
      if (baseH < -1.5 || baseH > 70) continue;
      const pal = flowerPal(baseH, rnd(ci + 9012));
      const baseCount = 5 + Math.floor(rnd(ci + 9010) * 14);
      const count = Math.max(1, Math.round(baseCount * flowerDensity(baseH)));
      const radius = 1.2 + rnd(ci + 9011) * 3.6;
      for (let j = 0; j < count && fi < FLOWER_N; j++) {
        const a = rnd(fi + 7) * Math.PI * 2;
        const r = Math.sqrt(rnd(fi + 19)) * radius;
        const fx = cxl + Math.cos(a) * r;
        const fz = czl + Math.sin(a) * r;
        const fh = islandHLUT(cx + fx, cz + fz);
        if (fh < -1.2) continue;
        fPos[fi * 3] = fx;
        // 花茎高低错落 0.20～0.62m，花丛才有层次而不是一张平面
        fPos[fi * 3 + 1] = fh + 0.20 + rnd(fi + 61) * 0.42;
        fPos[fi * 3 + 2] = fz;
        const tt = 0.6 + rnd(fi + 33) * 0.36;
        fCol[fi * 3] = pal[0] * tt;
        fCol[fi * 3 + 1] = pal[1] * tt;
        fCol[fi * 3 + 2] = pal[2] * tt;
        fi++;
      }
    }
    // 剩下的少量散花
    for (let i = 0; fi < FLOWER_N && i < 1200; i++) {
      const fx = (rnd(i + 12000) - 0.5) * TILE * 0.92;
      const fz = (rnd(i + 13000) - 0.5) * TILE * 0.92;
      const fh = islandHLUT(cx + fx, cz + fz);
      if (fh < -1 || fh > 70) continue;
      if (rnd(i + 15000) > flowerDensity(fh)) continue;
      fPos[fi * 3] = fx;
      fPos[fi * 3 + 1] = fh + 0.28;
      fPos[fi * 3 + 2] = fz;
      const pal = flowerPal(fh, rnd(i + 14000));
      fCol[fi * 3] = pal[0];
      fCol[fi * 3 + 1] = pal[1];
      fCol[fi * 3 + 2] = pal[2];
      fi++;
    }
    work.fi = fi;
    }

    if (part === 3) {
    // 数据已齐备，同一帧提交，玩家看到的旧瓦片会直接换成完整新瓦片。
    t.cx = cx;
    t.cz = cz;
    t.geo.attributes.position.array.set(work.pos);
    t.geo.attributes.color.array.set(work.col);
    t.geo.attributes.normal.array.set(work.nrm);
    t.geo.attributes.position.needsUpdate = true;
    t.geo.attributes.color.needsUpdate = true;
    t.geo.attributes.normal.needsUpdate = true;
    t.geo.computeBoundingBox();
    t.geo.computeBoundingSphere();
    t.off.set(work.off);
    t.rot.set(work.rot);
    t.scl.set(work.scl);
    t.tint.set(work.tint);
    t.gGeo.attributes.aOffset.needsUpdate = true;
    t.gGeo.attributes.aRot.needsUpdate = true;
    t.gGeo.attributes.aScale.needsUpdate = true;
    t.gGeo.attributes.aTint.needsUpdate = true;
    t.fGeo.attributes.position.array.set(work.fPos);
    t.fGeo.attributes.aColor.array.set(work.fCol);
    t.fGeo.setDrawRange(0, work.fi);
    t.fGeo.attributes.position.needsUpdate = true;
    t.fGeo.attributes.aColor.needsUpdate = true;
    t.group.position.set(cx, 0, cz);

    // ---------- 树（谷心留空给花，坡上成林；松/阔叶/枯木混生，LOD 逐棵切换） ----------
    const dummy = new THREE.Object3D();
    const pineCol = new THREE.Color();
    const trees = [];
    for (let i = 0; i < PINE_N; i++) {
      const lx = (rnd(i + 21000) - 0.5) * TILE * 0.9;
      const lz = (rnd(i + 21001) - 0.5) * TILE * 0.9;
      const wx = cx + lx;
      const wz = cz + lz;
      const h = islandHLUT(wx, wz);
      const dx = islandHLUT(wx + 3, wz) - islandHLUT(wx - 3, wz);
      const slope = Math.abs(dx) / 6;
      const inValley = h < 9 && slope < 0.3;
      if (h < -1 || inValley) continue;
      if (Math.hypot(wx - 950, wz + 100) < 70) continue; // 松下棋局空地
      if (Math.hypot(wx + 450, wz + 550) < 52) continue; // 石隐故居空地
      const species = treeSpecies(cx, cz, i);
      trees.push({
        lx,
        lz,
        h,
        rot: rnd(i + 21004) * Math.PI * 2,
        scale: treeScale(cx, cz, i),
        species,
        variant: treeVariantIndex(species, cx, cz, i),
        color: treeColor(species, cx, cz, i),
        tier: -1,
      });
    }
    t.trees = trees;
    this.applyPineLod(t, this.lastPx, this.lastPz);

    // ---------- 山石（缓坡小石子，崖边放大石） ----------
    for (let i = 0; i < ROCK_N; i++) {
      const lx = (rnd(i + 31000) - 0.5) * TILE * 0.92;
      const lz = (rnd(i + 32000) - 0.5) * TILE * 0.92;
      const wx = cx + lx;
      const wz = cz + lz;
      const h = islandHLUT(wx, wz);
      const dx = islandHLUT(wx + 3, wz) - islandHLUT(wx - 3, wz);
      const slope = Math.abs(dx) / 6;
      let scale = slope > 0.4 ? 0.6 + rnd(i + 33000) * 2.6 : 0.24 + rnd(i + 33000) * 0.5;
      if (h < -2) scale = 0;
      dummy.position.set(lx, h + scale * 0.25 - 0.2, lz);
      dummy.rotation.set(rnd(i + 34000) * 1.2, rnd(i + 35000) * 6.28, rnd(i + 36000) * 1.2);
      dummy.scale.set(scale * (0.8 + rnd(i + 37000) * 0.7), scale * 0.7, scale * (0.8 + rnd(i + 38000) * 0.7));
      dummy.updateMatrix();
      t.rocks.setMatrixAt(i, dummy.matrix);
      pineCol.setHSL(0.1 + rnd(i + 39000) * 0.03, 0.07, 0.42 + rnd(i + 40000) * 0.1);
      t.rocks.setColorAt(i, pineCol);
    }
    t.rocks.instanceMatrix.needsUpdate = true;
    if (t.rocks.instanceColor) t.rocks.instanceColor.needsUpdate = true;
    t.rocks.computeBoundingSphere();

    // ---------- 灌丛 ----------
    for (let i = 0; i < 18; i++) {
      const lx = (rnd(i + 41000) - 0.5) * TILE * 0.9;
      const lz = (rnd(i + 42000) - 0.5) * TILE * 0.9;
      const wx = cx + lx;
      const wz = cz + lz;
      const h = islandHLUT(wx, wz);
      const bloomy = noise2(wx * 0.045 + 11, wz * 0.045) > 0.62;
      const scale = h < 0.5 || bloomy ? 0 : 0.6 + rnd(i + 43000) * 0.8;
      dummy.position.set(lx, h - 0.05, lz);
      dummy.rotation.set(0, rnd(i + 44000) * 6.28, 0);
      dummy.scale.set(scale, scale * (0.75 + rnd(i + 45000) * 0.5), scale);
      dummy.updateMatrix();
      t.bushes.setMatrixAt(i, dummy.matrix);
      pineCol.setHSL(0.29 + rnd(i + 46000) * 0.04, 0.28, 0.34 + rnd(i + 47000) * 0.10);
      t.bushes.setColorAt(i, pineCol);
    }
    t.bushes.instanceMatrix.needsUpdate = true;
    if (t.bushes.instanceColor) t.bushes.instanceColor.needsUpdate = true;
    t.bushes.computeBoundingSphere();
    }
  }

  /** 远壳：整座岛一张低精度网，从瓦片边缘一直铺到云海。 */
  buildShell() {
    const size = 3800;
    const seg = SHELL_SEG;
    const geo = new THREE.BufferGeometry();
    const verts = (seg + 1) * (seg + 1);
    const pos = new Float32Array(verts * 3);
    const col = new Float32Array(verts * 3);
    const nrm = new Float32Array(verts * 3);
    let p = 0;
    for (let z = 0; z <= seg; z++) {
      const wz = -size / 2 + (z / seg) * size;
      for (let x = 0; x <= seg; x++) {
        const wx = -size / 2 + (x / seg) * size;
        const h = islandHLUT(wx, wz);
        pos[p * 3] = wx;
        pos[p * 3 + 1] = h;
        pos[p * 3 + 2] = wz;
        const dx = islandHLUT(wx + 8, wz) - islandHLUT(wx - 8, wz);
        const dz = islandHLUT(wx, wz + 8) - islandHLUT(wx, wz - 8);
        const dhx = dx / 16;
        const dhz = dz / 16;
        const inv = 1 / Math.hypot(dhx, 1, dhz);
        nrm[p * 3] = -dhx * inv;
        nrm[p * 3 + 1] = inv;
        nrm[p * 3 + 2] = -dhz * inv;
        const slope = Math.min(1, Math.hypot(dx, dz) / 22);
        const grain = noise2(wx * 0.07, wz * 0.07);
        let r;
        let g;
        let b;
        if (h < -1.2) {
          r = 0.1 + grain * 0.03;
          g = 0.11 + grain * 0.03;
          b = 0.1 + grain * 0.03;
        } else if (h < 2.2) {
          const k = smoothstep(-1.2, 2.2, h);
          r = 0.07 * k + 0.105;
          g = 0.17 * k + 0.20;
          b = 0.05 * k + 0.075;
        } else {
          const dry = smoothstep(4, 14, h) * 0.6 + grain * 0.4;
          r = 0.13 + dry * 0.06;
          g = 0.26 + dry * 0.09;
          b = 0.09 + dry * 0.035;
          if (slope > 0.42) {
            const k = smoothstep(0.42, 1, slope);
            r = r * (1 - k) + 0.24 * k;
            g = g * (1 - k) + 0.22 * k;
            b = b * (1 - k) + 0.18 * k;
          }
        }
        col[p * 3] = r;
        col[p * 3 + 1] = g;
        col[p * 3 + 2] = b;
        p++;
      }
    }
    const index = [];
    for (let z = 0; z < seg; z++) {
      for (let x = 0; x < seg; x++) {
        const a = z * (seg + 1) + x;
        const b = a + 1;
        const c = a + seg + 1;
        const d = c + 1;
        index.push(a, c, b, b, c, d);
      }
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
    geo.setIndex(index);
    const shell = new THREE.Mesh(
      geo,
      terrainMaterial()
    );
    shell.frustumCulled = false;
    this.world.add(shell);
  }

  /** 固定的一座浮空仙岛。 */
  buildFloatIsle(isle) {
    const g = new THREE.Group();
    g.position.set(isle.x, isle.y, isle.z);
    g.rotation.y = hash2(isle.x * 0.01, isle.z * 0.01) * 6.28;
    const size = isle.s;
    const rnd = (i) => hash2(isle.x * 0.13 + i * 1.7, isle.z * 0.17 + i * 2.3);

    const rock = new THREE.Mesh(this.islandBlobGeo, this.islandRockMat);
    rock.scale.set(size * 1.12, size * 0.82, size * 0.98);
    rock.position.y = -size * 0.36;
    rock.rotation.set(0.06, 0, -0.05);
    g.add(rock);

    for (let i = 0; i < 2; i++) {
      const spike = new THREE.Mesh(this.islandRockGeo, this.islandRockMat);
      spike.rotation.x = Math.PI;
      const a = rnd(i + 120) * 6.28;
      spike.scale.set(size * 0.2, size * (0.45 + i * 0.2), size * 0.18);
      spike.position.set(Math.cos(a) * size * 0.5, -size * (0.9 + i * 0.2), Math.sin(a) * size * 0.45);
      g.add(spike);
    }

    const cap = new THREE.Mesh(this.islandCapGeo, this.islandTopMat);
    cap.scale.set(size * 0.94, size * 0.4, size * 0.8);
    cap.position.y = size * 0.18;
    g.add(cap);

    const mist = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.islandMistTex,
        color: 0xdcecf4,
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
        fog: false,
      })
    );
    mist.scale.set(size * 2.6, size * 1.1, 1);
    mist.position.y = -size * 1.5;
    g.add(mist);

    const lantern = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.islandGlowTex,
        color: 0xffc27a,
        transparent: true,
        opacity: 0.5,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        fog: false,
      })
    );
    lantern.scale.set(size * 0.9, size * 0.9, 1);
    lantern.position.set(0, size * 0.5, 0);
    g.add(lantern);

    for (let i = 0; i < 2; i++) {
      const len = size * (0.6 + rnd(i + 115) * 0.8);
      const vine = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.02, len, 4), this.islandPineMat);
      const a = rnd(i + 116) * Math.PI * 2;
      vine.position.set(Math.cos(a) * size * 0.7, -len * 0.5 - size * 0.4, Math.sin(a) * size * 0.55);
      g.add(vine);
    }

    const capTop = size * 0.3;
    for (let i = 0; i < 3; i++) {
      const px = (rnd(i + 200) - 0.5) * size * 1.1;
      const pz = (rnd(i + 300) - 0.5) * size * 0.9;
      const s = 1.3 + rnd(i + 400) * 1.2;
      const pine = new THREE.Mesh(this.pineGeo, this.islandPineMat);
      pine.scale.setScalar(s);
      pine.position.set(px, capTop, pz);
      g.add(pine);
      const trunk = new THREE.Mesh(this.trunkGeo, this.trunkMat);
      trunk.scale.set(s * 1.1, s * 1.2, s * 1.1);
      trunk.position.set(px, capTop - 0.03, pz);
      g.add(trunk);
    }

    if (rnd(109) > 0.45) {
      const pav = new THREE.Group();
      pav.position.set((rnd(110) - 0.5) * size * 0.7, capTop, (rnd(111) - 0.5) * size * 0.45);
      for (const [px2, pz2] of [
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ]) {
        const p = new THREE.Mesh(this.pillarGeo, this.roofMat);
        p.position.set(px2, 1.2, pz2);
        pav.add(p);
      }
      const roof = new THREE.Mesh(this.roofGeo, this.roofMat);
      roof.position.y = 2.7;
      roof.rotation.y = Math.PI / 4;
      pav.add(roof);
      const lamp = new THREE.Mesh(this.lampGeo, this.lampMat);
      lamp.position.y = 1.5;
      pav.add(lamp);
      g.add(pav);
    }

    this.world.add(g);
  }
}
