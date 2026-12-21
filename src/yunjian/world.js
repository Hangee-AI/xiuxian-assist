/* 灵墟山 · 大世界环境（R-23 B5）
 * 统一色温：暗青底（0x0a1c20，与 backhill 共享 BACKHILL_ENV.fogColor）+ 冷月天光 + 暖灯火点。
 * 组成：天穹 shader / 月与星 / 高空云 / 海面 shader（波光·反射·深浅色带·浪脊·平面倒影）
 *       远/中/近三层远山 + 共享 farMega 巨构剪影 / 低空雾带与山谷雾 / 光柱 / 锚点远距信标 / 飞萤落花。
 * 分档：?q=high|mid|low，所有档位都保留可飞、可打、可落的完整场景与可辨认的锚点。
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { terrainH, WORLD, BACKHILL_BASE_Z, clamp, lerp, smoothstep } from './terrain.js';
import { buildFarRing, buildFarMega, BACKHILL_ENV } from './farmount.js';
import { moonTexture, glowTexture, cloudTexture, mistTexture, beamTexture } from './fx.js';
import { getQuality, ENV_PALETTE } from './env.js';

const TAU = Math.PI * 2;
const NIGHT_FOG = ENV_PALETTE.fogHex;
const BACKHILL_FOG_DENSITY = BACKHILL_ENV.fogDensity;

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function terrainColor(x, z, h, out) {
  // 夜色下的暗青 + 苔绿 + 高处岩灰（略压暗，给天光/灯火留出对比）
  let r = 0.060;
  let g = 0.105;
  let b = 0.110;
  const n = Math.sin(x * 0.021 + z * 0.013) * 0.5 + Math.sin(x * 0.007 - z * 0.017) * 0.5;
  const grass = 1 - smoothstep(70, 130, h);
  r = lerp(0.105, r, grass * 0.22);
  g = lerp(0.175, g, grass * 0.16);
  b = lerp(0.148, b, grass * 0.26);
  // 后山盆地偏暖灰绿（接 backhill 草色）
  const dbh = Math.hypot(x, z - BACKHILL_BASE_Z);
  const bh = 1 - smoothstep(50, 130, dbh);
  r = lerp(r, 0.185, bh * 0.55);
  g = lerp(g, 0.215, bh * 0.5);
  b = lerp(b, 0.160, bh * 0.5);
  // 高处岩/雪
  const rock = smoothstep(85, 170, h);
  r = lerp(r, 0.31, rock * 0.7);
  g = lerp(g, 0.34, rock * 0.7);
  b = lerp(b, 0.39, rock * 0.7);
  const snow = smoothstep(200, 238, h);
  r = lerp(r, 0.52, snow * 0.55);
  g = lerp(g, 0.56, snow * 0.55);
  b = lerp(b, 0.64, snow * 0.6);
  const k = 0.82 + n * 0.18;
  out[0] = r * k;
  out[1] = g * k;
  out[2] = b * k;
}

function buildTerrain(scene, Q) {
  const nx = Q.terrain[0];
  const nz = Q.terrain[1];
  const x0 = -720;
  const x1 = 720;
  const z0 = -620;
  const z1 = 580;
  const cols = nx + 1;
  const rows = nz + 1;
  const pos = new Float32Array(cols * rows * 3);
  const col = new Float32Array(cols * rows * 3);
  const tmp = [0, 0, 0];
  for (let iz = 0; iz < rows; iz++) {
    const z = lerp(z0, z1, iz / nz);
    for (let ix = 0; ix < cols; ix++) {
      const x = lerp(x0, x1, ix / nx);
      const h = terrainH(x, z);
      const i = (iz * cols + ix) * 3;
      pos[i] = x;
      pos[i + 1] = h;
      pos[i + 2] = z;
      terrainColor(x, z, h, tmp);
      col[i] = tmp[0];
      col[i + 1] = tmp[1];
      col[i + 2] = tmp[2];
    }
  }
  const idx = [];
  for (let iz = 0; iz < nz; iz++) {
    for (let ix = 0; ix < nx; ix++) {
      const a = iz * cols + ix;
      const b = a + 1;
      const c = a + cols;
      const d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.94,
    metalness: 0.02,
    flatShading: true,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.name = 'terrain';
  scene.add(mesh);
  return mesh;
}

/* ------------------------------ 天空 ------------------------------ */

function buildSky(scene, Q) {
  const g = new THREE.Group();
  g.name = 'sky';
  scene.add(g);
  const P = ENV_PALETTE.sky;
  const moonDir = new THREE.Vector3(...ENV_PALETTE.moonDir).normalize();
  const uniforms = {
    moonDir: { value: moonDir },
    uLow: { value: new THREE.Color().setRGB(...P.low) },
    uMid: { value: new THREE.Color().setRGB(...P.mid) },
    uHigh: { value: new THREE.Color().setRGB(...P.high) },
    uHorizon: { value: new THREE.Color().setRGB(...P.horizon) },
    uHorizonAmt: { value: P.horizonAmt },
    uGlow: { value: new THREE.Color().setRGB(...P.glow) },
    uGlowAmt: { value: P.glowAmt },
    uSunTint: { value: new THREE.Color().setRGB(...P.sunTint) },
    uCloud: { value: new THREE.Color().setRGB(...P.cloud) },
    uCloudAmt: { value: P.cloudAmt },
    uTime: { value: 0 },
    uDetail: { value: Q.skyDetail },
    uAurora: { value: Q.aurora },
  };
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms,
    vertexShader: [
      'varying vec3 vDir;',
      'void main(){',
      '  vec4 wp = modelMatrix * vec4(position, 1.0);',
      '  vDir = wp.xyz - cameraPosition;',
      '  gl_Position = projectionMatrix * viewMatrix * wp;',
      '}',
    ].join('\n'),
    fragmentShader: [
      'varying vec3 vDir;',
      'uniform vec3 moonDir;',
      'uniform vec3 uLow; uniform vec3 uMid; uniform vec3 uHigh;',
      'uniform vec3 uHorizon; uniform vec3 uGlow; uniform vec3 uSunTint; uniform vec3 uCloud;',
      'uniform float uHorizonAmt; uniform float uGlowAmt; uniform float uCloudAmt;',
      'uniform float uTime; uniform float uDetail; uniform float uAurora;',
      'float hash21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }',
      'float vnoise(vec2 p){ vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);',
      '  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x), mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x), u.y); }',
      'float fbm2(vec2 p){ float s = 0.0; float a = 0.5; for(int i = 0; i < 2; i++){ s += a * vnoise(p); p = p * 2.03 + vec2(17.1, 9.2); a *= 0.5; } return s; }',
      'float fbm3(vec2 p){ float s = 0.0; float a = 0.5; for(int i = 0; i < 3; i++){ s += a * vnoise(p); p = p * 2.03 + vec2(17.1, 9.2); a *= 0.5; } return s; }',
      'void main(){',
      '  vec3 dir = normalize(vDir);',
      '  float h = clamp(dir.y, -0.25, 1.0);',
      '  vec3 col = mix(uLow, uMid, smoothstep(-0.02, 0.17, h));',
      '  col = mix(col, uHigh, smoothstep(0.16, 0.78, h));',
      '  float d = max(dot(dir, moonDir), 0.0);',
      '  float horizon = pow(1.0 - clamp(abs(h), 0.0, 1.0), 6.0);',
      '  col = mix(col, uHorizon, horizon * uHorizonAmt);',
      '  if (uDetail > 0.5) {',
      '    vec2 cuv = dir.xz / max(0.14, dir.y + 0.22) * 0.42 + vec2(uTime * 0.005, uTime * 0.003);',
      '    float n = uDetail > 1.5 ? fbm3(cuv * 1.5) : fbm2(cuv * 1.5);',
      '    float n2 = fbm2(cuv * 3.2 + vec2(5.2, 1.7));',
      '    float cloud = smoothstep(0.50, 0.78, n * 0.62 + n2 * 0.38) * smoothstep(0.01, 0.22, dir.y) * (1.0 - smoothstep(0.65, 0.95, dir.y));',
      '    col = mix(col, uCloud, cloud * uCloudAmt);',
      '  }',
      '  if (uAurora > 0.001 && dir.y > 0.02) {',
      '    float band = sin(dir.x * 3.6 + dir.z * 2.1 + uTime * 0.035 + sin(dir.z * 4.0) * 0.6) * 0.5 + 0.5;',
      '    float curtain = smoothstep(0.58, 0.96, band) * smoothstep(0.02, 0.20, dir.y) * (1.0 - smoothstep(0.42, 0.78, dir.y));',
      '    float rib = fbm2(vec2(dir.x * 2.6 + uTime * 0.02, dir.z * 1.8 - uTime * 0.015));',
      '    col += vec3(0.10, 0.34, 0.31) * curtain * (0.35 + rib * 0.65) * uAurora;',
      '  }',
      '  col += uSunTint * pow(d, 900.0) * 1.35;',
      '  col += uGlow * pow(d, 10.0) * uGlowAmt * 0.55;',
      '  col += uGlow * pow(d, 3.0) * uGlowAmt * 0.12 * (1.0 - smoothstep(0.0, 0.32, h));',
      '  gl_FragColor = vec4(col, 1.0);',
      '}',
    ].join('\n'),
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(2600, Q.skySeg[0], Q.skySeg[1]), skyMat);
  dome.frustumCulled = false;
  dome.renderOrder = -10;
  g.add(dome);

  // 圆月与月晕
  const moonPos = moonDir.clone().multiplyScalar(1900);
  const moon = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: moonTexture(), color: 0xf4f8ff, transparent: true, opacity: 0.96, depthWrite: false, fog: false })
  );
  moon.position.copy(moonPos);
  moon.scale.set(230, 230, 1);
  g.add(moon);
  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: glowTexture(), color: 0xbcd8ff, transparent: true, opacity: 0.30, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })
  );
  halo.position.copy(moonPos);
  halo.scale.set(820, 820, 1);
  g.add(halo);

  // 星
  const starN = Q.stars;
  const sp = new Float32Array(starN * 3);
  const sc = new Float32Array(starN * 3);
  const rnd = seeded(99);
  for (let i = 0; i < starN; i++) {
    const a = rnd() * TAU;
    const el = Math.pow(rnd(), 0.7) * Math.PI * 0.48 + 0.02;
    const r = 1900 + rnd() * 400;
    sp[i * 3] = Math.cos(a) * Math.cos(el) * r;
    sp[i * 3 + 1] = Math.sin(el) * r;
    sp[i * 3 + 2] = Math.sin(a) * Math.cos(el) * r;
    const b = 0.42 + rnd() * 0.58;
    sc[i * 3] = b * 0.80;
    sc[i * 3 + 1] = b * 0.90;
    sc[i * 3 + 2] = b;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(sc, 3));
  const stars = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({
      size: Q.name === 'low' ? 2.4 : 2.9, sizeAttenuation: false, vertexColors: true,
      transparent: true, opacity: 0.82, depthWrite: false, fog: false,
    })
  );
  stars.frustumCulled = false;
  g.add(stars);

  // 高空云带（精灵层，补云层体积与视差）
  const cloudTex = cloudTexture();
  const cloudMat = new THREE.SpriteMaterial({
    map: cloudTex, color: 0x9fc2d6, transparent: true, opacity: 0.085, depthWrite: false, fog: false,
  });
  const clouds = [];
  const crnd = seeded(0x51a7);
  for (let i = 0; i < Q.skyClouds; i++) {
    const a = (i / Math.max(1, Q.skyClouds)) * TAU + crnd() * 0.5;
    const r = 720 + crnd() * 980;
    const spC = new THREE.Sprite(cloudMat);
    spC.position.set(Math.cos(a) * r, 190 + crnd() * 260, Math.sin(a) * r);
    const scW = 320 + crnd() * 360;
    spC.scale.set(scW, scW * 0.22, 1);
    g.add(spC);
    clouds.push({ sp: spC, baseX: spC.position.x, baseZ: spC.position.z, ph: crnd() * TAU, spd: 0.008 + crnd() * 0.01 });
  }

  return { group: g, dome, uniforms, moon, halo, stars, clouds, moonDir };
}

/* ------------------------------ 海面 ------------------------------ */

function buildSea(scene, Q) {
  const conf = Q.sea;
  const S = ENV_PALETTE.sky;
  const W = ENV_PALETTE.sea;
  const dummy = new THREE.DataTexture(new Uint8Array([10, 28, 32, 255]), 1, 1);
  dummy.needsUpdate = true;
  const uniforms = {
    uTime: { value: 0 },
    uDetail: { value: conf.detail },
    uMoonDir: { value: new THREE.Vector3(...ENV_PALETTE.moonDir).normalize() },
    uSkyLow: { value: new THREE.Color().setRGB(...S.low) },
    uSkyMid: { value: new THREE.Color().setRGB(...S.mid) },
    uSkyHigh: { value: new THREE.Color().setRGB(...S.high) },
    uSkyHorizon: { value: new THREE.Color().setRGB(...S.horizon) },
    uSkyGlow: { value: new THREE.Color().setRGB(...S.glow) },
    uMoonColor: { value: new THREE.Color().setRGB(...W.moon) },
    uDeep: { value: new THREE.Color().setRGB(...W.deep) },
    uMid: { value: new THREE.Color().setRGB(...W.mid) },
    uShallow: { value: new THREE.Color().setRGB(...W.shallow) },
    uFoam: { value: new THREE.Color().setRGB(...W.foam) },
    uFogColor: { value: new THREE.Color().setRGB(...ENV_PALETTE.fog) },
    uFogDensity: { value: Q.fog.density },
    uReflect: { value: 0 },
    tReflect: { value: dummy },
    uTexMatrix: { value: new THREE.Matrix4() },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    fog: false,
    transparent: false,
    depthWrite: true,
    side: THREE.FrontSide,
    vertexShader: [
      'uniform mat4 uTexMatrix;',
      'varying vec2 vUv; varying vec4 vRefl; varying vec3 vWorld;',
      'void main(){',
      '  vUv = uv;',
      '  vec4 wp = modelMatrix * vec4(position, 1.0);',
      '  vWorld = wp.xyz;',
      '  vRefl = uTexMatrix * wp;',
      '  gl_Position = projectionMatrix * viewMatrix * wp;',
      '}',
    ].join('\n'),
    fragmentShader: [
      'uniform float uTime; uniform float uDetail; uniform float uReflect;',
      'uniform vec3 uMoonDir; uniform vec3 uMoonColor;',
      'uniform vec3 uSkyLow; uniform vec3 uSkyMid; uniform vec3 uSkyHigh; uniform vec3 uSkyHorizon; uniform vec3 uSkyGlow;',
      'uniform vec3 uDeep; uniform vec3 uMid; uniform vec3 uShallow; uniform vec3 uFoam;',
      'uniform vec3 uFogColor; uniform float uFogDensity;',
      'uniform sampler2D tReflect;',
      'varying vec2 vUv; varying vec4 vRefl; varying vec3 vWorld;',
      'float hash21(vec2 p){ p = fract(p * vec2(127.1, 311.7)); p += dot(p, p + 34.5); return fract(p.x * p.y); }',
      'float vnoise(vec2 p){ vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);',
      '  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x), mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x), u.y); }',
      'void main(){',
      '  vec2 p = vWorld.xz;',
      '  float t = uTime;',
      '  vec2 g = vec2(0.0);',
      '  float wh = 0.0;',
      '  float ph;',
      '  ph = dot(p, vec2(0.865, 0.502)) * 0.055 + t * 0.90; g += vec2(0.865, 0.502) * (1.15 * 0.055 * cos(ph)); wh += 1.15 * sin(ph);',
      '  ph = dot(p, vec2(-0.418, 0.908)) * 0.092 + t * 1.25; g += vec2(-0.418, 0.908) * (0.58 * 0.092 * cos(ph)); wh += 0.58 * sin(ph);',
      '  ph = dot(p, vec2(0.149, -0.989)) * 0.16 + t * 1.70; g += vec2(0.149, -0.989) * (0.27 * 0.16 * cos(ph)); wh += 0.27 * sin(ph);',
      '  if (uDetail > 0.5) {',
      '    ph = dot(p, vec2(0.702, -0.712)) * 0.27 + t * 2.30; g += vec2(0.702, -0.712) * (0.135 * 0.27 * cos(ph)); wh += 0.135 * sin(ph);',
      '    ph = dot(p, vec2(-0.932, -0.362)) * 0.41 + t * 2.90; g += vec2(-0.932, -0.362) * (0.078 * 0.41 * cos(ph)); wh += 0.078 * sin(ph);',
      '    float n1 = vnoise(p * 0.035 + vec2(t * 0.07, -t * 0.05));',
      '    float n2 = vnoise(p * 0.085 + vec2(-t * 0.11, t * 0.08));',
      '    g += vec2(n1 - 0.5, n2 - 0.5) * (0.35 + 0.18 * uDetail);',
      '  }',
      '  if (uDetail > 1.5) {',
      '    ph = dot(p, vec2(0.301, 0.954)) * 0.63 + t * 3.70; g += vec2(0.301, 0.954) * (0.042 * 0.63 * cos(ph)); wh += 0.042 * sin(ph);',
      '    ph = dot(p, vec2(-0.600, 0.800)) * 0.95 + t * 4.60; g += vec2(-0.600, 0.800) * (0.023 * 0.95 * cos(ph)); wh += 0.023 * sin(ph);',
      '  }',
      '  vec3 N = normalize(vec3(-g.x * 3.0, 1.0, -g.y * 3.0));',
      '  float nA = vnoise(p * 0.0045 + vec2(t * 0.010, 0.0));',
      '  float nB = vnoise(p * 0.014 - vec2(0.0, t * 0.012));',
      '  float depthN = nA * 0.62 + nB * 0.38;',
      '  float bands = 0.5 + 0.5 * sin(p.x * 0.009 + p.y * 0.006 + depthN * 5.0 + t * 0.04);',
      '  vec3 water = mix(uDeep, uMid, smoothstep(0.20, 0.62, depthN));',
      '  water = mix(water, uShallow, smoothstep(0.50, 0.92, depthN * 0.55 + bands * 0.45));',
      '  water *= 0.78 + 0.34 * bands;',
      '  float stripe = smoothstep(0.60, 0.86, vnoise(vec2(p.x * 0.06 + p.y * 0.02, p.y * 0.16 - t * 0.25)));',
      '  water += uShallow * stripe * 0.28;',
      '  float crestN = vnoise(p * 0.16 + vec2(t * 0.18, -t * 0.13));',
      '  float crest = smoothstep(0.70, 0.94, crestN + clamp(wh * 0.08, -0.2, 0.2));',
      '  water += uFoam * crest * (0.30 + 0.10 * uDetail);',
      '  vec3 V = normalize(cameraPosition - vWorld);',
      '  vec3 R = reflect(-V, N);',
      '  float ry = clamp(R.y, 0.0, 1.0);',
      '  vec3 skyRefl = mix(uSkyMid, uSkyHigh, smoothstep(0.05, 0.72, ry));',
      '  float hz = pow(1.0 - ry, 3.0);',
      '  skyRefl = mix(skyRefl, uSkyHorizon, hz * 0.65);',
      '  float wcl = vnoise(vec2(R.x * 3.0 + t * 0.03, R.z * 3.0 - t * 0.02));',
      '  skyRefl += uSkyGlow * wcl * 0.12 * (0.4 + hz);',
      '  float md = max(dot(R, uMoonDir), 0.0);',
      '  skyRefl += uSkyGlow * pow(md, 8.0) * 0.35;',
      '  skyRefl += uMoonColor * pow(md, 220.0) * 2.2;',
      '  float glintN = vnoise(p * 0.32 + vec2(t * 0.35, t * 0.28));',
      '  float sparkle = smoothstep(0.80, 0.98, glintN) * (0.35 + pow(md, 4.0) * 0.9);',
      '  skyRefl += uMoonColor * sparkle * 1.4;',
      '  float crestGlint = smoothstep(0.80, 0.98, vnoise(p * 0.22 - vec2(t * 0.22, t * 0.18))) * smoothstep(0.01, 0.28, ry);',
      '  skyRefl += vec3(0.70, 0.85, 0.90) * crestGlint * 0.9;',
      '  float fres = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 5.0);',
      '  vec3 col = mix(water, skyRefl, clamp(0.22 + 0.62 * fres, 0.0, 1.0));',
      '  if (uReflect > 0.001) {',
      '    vec2 rUv = vRefl.xy / max(0.0001, vRefl.w);',
      '    rUv += N.xz * 0.022;',
      '    vec3 refl = texture2D(tReflect, clamp(rUv, vec2(0.002), vec2(0.998))).rgb;',
      '    refl = pow(max(refl, vec3(0.0)), vec3(1.0 / 2.2));',
      '    col = mix(col, refl, uReflect * (0.30 + 0.25 * fres));',
      '  }',
      '  float dist = length(cameraPosition - vWorld);',
      '  float fogF = 1.0 - exp(-uFogDensity * uFogDensity * dist * dist);',
      '  col = mix(col, uFogColor, clamp(fogF, 0.0, 0.92));',
      '  gl_FragColor = vec4(col, 1.0);',
      '}',
    ].join('\n'),
  });
  const geo = new THREE.PlaneGeometry(3600, 3600, 1, 1);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(0, WORLD.cloudY, -50);
  mesh.renderOrder = -2;
  mesh.frustumCulled = false;
  mesh.name = 'sea';
  scene.add(mesh);

  // 海面/云海上的低云团
  const cloudTex = cloudTexture();
  const puffs = [];
  const prnd = seeded(0x5511);
  for (let i = 0; i < conf.puffs; i++) {
    const a = prnd() * TAU;
    const r = 420 + prnd() * 520;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: cloudTex, color: 0x9fc2d6, transparent: true, opacity: 0.14 + prnd() * 0.12,
      depthWrite: false, fog: true,
    }));
    sp.position.set(Math.cos(a) * r, WORLD.cloudY + 2 + prnd() * 9, Math.sin(a) * r - 50);
    const sc = 110 + prnd() * 190;
    sp.scale.set(sc, sc * 0.3, 1);
    scene.add(sp);
    puffs.push({ sp, baseX: sp.position.x, ph: prnd() * TAU, baseOp: sp.material.opacity });
  }

  return { mesh, mat, uniforms, puffs };
}

/* ------------------------------ 雾与体积感 ------------------------------ */

function buildFog(scene, Q) {
  const conf = Q.fog;
  const mist = mistTexture();
  mist.wrapS = THREE.RepeatWrapping;
  mist.wrapT = THREE.RepeatWrapping;
  const rnd = seeded(0x0f06);
  const hGeos = [];
  // 山谷/低空横雾带（固定几条压在峡谷视线上）
  const fixed = [
    [-120, -120, 10.5, 340, 150],
    [80, -165, 12.0, 300, 130],
    [-210, -70, 9.0, 280, 110],
    [30, -225, 11.5, 300, 120],
    [-330, -150, 14.0, 260, 100],
    [270, -130, 13.0, 250, 100],
  ];
  const bands = [];
  for (let i = 0; i < conf.bands; i++) {
    const f = fixed[i % fixed.length];
    if (i < fixed.length) {
      bands.push({ x: f[0] + (rnd() - 0.5) * 20, y: f[2] + rnd() * 4, z: f[1] + (rnd() - 0.5) * 16, w: f[3], d: f[4] });
    } else {
      bands.push({
        x: (rnd() - 0.5) * 760,
        y: 6 + rnd() * 18,
        z: -260 + rnd() * 470,
        w: 160 + rnd() * 260,
        d: 90 + rnd() * 170,
      });
    }
  }
  for (const b of bands) {
    const p = new THREE.PlaneGeometry(b.w, b.d);
    p.rotateX(-Math.PI / 2);
    p.translate(b.x, b.y, b.z);
    hGeos.push(p);
  }
  const hMat = new THREE.MeshBasicMaterial({
    map: mist, color: 0x86aec2, transparent: true, opacity: 0.19,
    depthWrite: false, fog: false, side: THREE.DoubleSide,
  });
  const hMesh = new THREE.Mesh(mergeGeometries(hGeos), hMat);
  hMesh.frustumCulled = false;
  hMesh.renderOrder = 2;
  hMesh.name = 'fogBands';
  scene.add(hMesh);

  // 山谷立雾（竖片合并，一条山谷雾墙）
  const wGeos = [];
  const wrnd = seeded(0x0a77);
  for (let i = 0; i < conf.walls; i++) {
    const z = -270 + (i / Math.max(1, conf.walls - 1)) * 360;
    const x = (wrnd() - 0.5) * 420;
    const w = 240 + wrnd() * 190;
    const h = 28 + wrnd() * 34;
    const y = 10 + wrnd() * 12;
    const p = new THREE.PlaneGeometry(w, h);
    p.rotateY((wrnd() - 0.5) * 0.9);
    p.translate(x, y + h * 0.2, z);
    wGeos.push(p);
  }
  const wMat = new THREE.MeshBasicMaterial({
    map: mist, color: 0x78a8ae, transparent: true, opacity: 0.16,
    depthWrite: false, fog: false, side: THREE.DoubleSide,
  });
  const wMesh = new THREE.Mesh(mergeGeometries(wGeos), wMat);
  wMesh.frustumCulled = false;
  wMesh.renderOrder = 2;
  wMesh.name = 'fogWalls';
  scene.add(wMesh);

  // 低空雾团精灵
  const cloudTex = cloudTexture();
  const sprites = [];
  const srnd = seeded(0x0c10);
  for (let i = 0; i < conf.sprites; i++) {
    const a = (i / Math.max(1, conf.sprites)) * TAU + srnd() * 0.6;
    const r = 520 + srnd() * 280;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: cloudTex, color: 0x8fb0c2, transparent: true, opacity: 0.09 + srnd() * 0.05,
      depthWrite: false, fog: false,
    }));
    sp.position.set(Math.cos(a) * r, 18 + srnd() * 26, Math.sin(a) * r - 50);
    const sc = 220 + srnd() * 200;
    sp.scale.set(sc, sc * 0.22, 1);
    scene.add(sp);
    sprites.push({ sp, baseX: sp.position.x, ph: srnd() * TAU, baseOp: sp.material.opacity });
  }

  return { hMesh, hMat, wMesh, wMat, sprites, mist };
}

function buildShafts(scene, Q) {
  const beam = beamTexture();
  const shafts = [];
  const n = Q.shafts;
  const rnd = seeded(0x5fa7);
  for (let i = 0; i < n; i++) {
    const a = (i / Math.max(1, n)) * TAU + 0.7 + rnd() * 0.4;
    const r = 320 + rnd() * 480;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r - 60;
    const gy = Math.max(0, terrainH(x, z));
    const h = 180 + rnd() * 190;
    const w = 26 + rnd() * 52;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: beam, color: i % 4 === 0 ? 0xffd9a0 : 0xbfe0ff,
      transparent: true, opacity: 0.055 + rnd() * 0.035, blending: THREE.AdditiveBlending,
      depthWrite: false, fog: false,
    }));
    sp.position.set(x, gy + h * 0.42, z);
    sp.scale.set(w, h, 1);
    scene.add(sp);
    shafts.push({ sp, baseOp: sp.material.opacity, ph: rnd() * TAU });
  }
  return shafts;
}

/* ------------------------------ 锚点远距信标 / 暖灯火点 ------------------------------ */

function buildBeacons(scene, Q) {
  const beam = beamTexture();
  const glow = glowTexture();
  const items = [];
  const add = (map, color, opacity, w, h, x, y, z, additive = true) => {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map, color, transparent: true, opacity, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
      depthWrite: false, fog: false,
    }));
    sp.position.set(x, y, z);
    sp.scale.set(w, h, 1);
    scene.add(sp);
    items.push({ sp, baseOp: opacity });
    return sp;
  };
  const gateY = terrainH(0, 332);
  const swordY = terrainH(0, 30);
  const bhY = terrainH(0, -300);
  const tribY = 240;
  // 山门云阶：暖金信标
  add(beam, 0xf2d08a, 0.16, 12, 150, 0, gateY + 86, 332);
  add(glow, 0xffd08a, 0.30, 84, 84, 0, gateY + 16, 332);
  if (Q.beacons.detail > 1) {
    add(glow, 0xffc27a, 0.22, 46, 46, -8.4, gateY + 17, 338);
    add(glow, 0xffc27a, 0.22, 46, 46, 8.4, gateY + 17, 338);
  }
  // 剑冢：冷青剑光信标
  add(beam, 0x9fd8ff, 0.15, 16, 210, 0, swordY + 100, 30);
  add(glow, 0xa9e2ff, 0.28, 96, 96, 0, swordY + 44, 30);
  if (Q.beacons.detail > 1) add(glow, 0x9fd8ff, 0.20, 54, 54, 0, swordY + 12, 30);
  // 后山三界门 + 心渊塔：暖橙 + 三门色
  add(beam, 0xffb066, 0.15, 14, 170, 0, bhY + 100, -336);
  add(glow, 0xffb066, 0.28, 88, 88, 0, bhY + 26, -336);
  add(glow, 0xffd18a, 0.24, 56, 56, 0, bhY + 12, -268);
  if (Q.beacons.detail > 1) {
    add(glow, 0x8fe8cf, 0.18, 34, 34, -6.15, bhY + 8, -268);
    add(glow, 0x9fb8ff, 0.18, 34, 34, 0, bhY + 8, -268);
    add(glow, 0xffb066, 0.18, 34, 34, 6.15, bhY + 8, -268);
  }
  // 渡劫台孤峰：紫雷信标
  add(beam, 0xd8c0ff, 0.18, 20, 360, 300, tribY + 180, -460);
  add(glow, 0xc8b0ff, 0.28, 130, 130, 300, tribY + 22, -460);
  if (Q.beacons.detail > 1) add(glow, 0xd8c0ff, 0.18, 60, 60, 300, tribY + 6, -460);
  // 云海观景石
  add(beam, 0xbfe0ff, 0.10, 8, 96, -95, terrainH(-95, 378) + 52, 378);
  add(glow, 0xa9d8ff, 0.22, 30, 30, -95, terrainH(-95, 378) + 5, 378);

  // 暖灯火点（一次 Points 画完）：山门石灯 / 后山门灯 + 烬灯阵 + 塔窗
  const pts = [];
  const cols = [];
  const pushPt = (x, y, z, r, g, b) => { pts.push(x, y, z); cols.push(r, g, b); };
  const gateBase = terrainH(0, 332 + 42);
  for (const i of [4, 17, 30, 43]) {
    for (const side of [-1, 1]) {
      pushPt(side * 8.4, gateBase + i * 0.44 + 0.5 + 1.0, 332 + 44 - i * 0.72, 1.0, 0.78, 0.46);
    }
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      pushPt(side * (11.8 - i * 0.6), bhY + 3.1, -300 + 32 + 3.4 + i * 2.6, 1.0, 0.80, 0.50);
    }
  }
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU;
    const r = 4.6 + (i % 2) * 1.2;
    const lx = 18 + Math.cos(a) * r;
    const lz = 14 + Math.sin(a) * r;
    pushPt(lx, terrainH(lx, -300 + lz) + 2.35, -300 + lz, 1.0, 0.72, 0.42);
  }
  for (let i = 0; i < 4; i++) pushPt(0, 16 + i * 5, -336, 1.0, 0.78, 0.46);
  // 剑冢冷光 / 渡劫台紫光点
  pushPt(0, swordY + 42, 30, 0.62, 0.88, 1.0);
  pushPt(300, tribY + 8, -460, 0.82, 0.72, 1.0);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  const lampPoints = new THREE.Points(geo, new THREE.PointsMaterial({
    map: glow, size: Q.name === 'low' ? 3.4 : 4.4, sizeAttenuation: false, vertexColors: true,
    transparent: true, opacity: 0.68, blending: THREE.AdditiveBlending, depthWrite: false, fog: false,
  }));
  lampPoints.frustumCulled = false;
  scene.add(lampPoints);

  return { items, lampPoints };
}

/* ------------------------------ 飞萤落花 ------------------------------ */

function buildMotes(scene, Q) {
  const N = Q.motes;
  const pos = new Float32Array(N * 3);
  const col = new Float32Array(N * 3);
  const items = [];
  const rnd = seeded(0x7722);
  for (let i = 0; i < N; i++) {
    items.push({
      x: (rnd() - 0.5) * 500,
      y: rnd() * 140,
      z: (rnd() - 0.5) * 500,
      ph: rnd() * TAU,
      sp: 0.25 + rnd() * 0.8,
      kind: i % 4 === 0 ? 'petal' : 'mote',
      r: 0, g: 0, b: 0,
    });
  }
  for (const it of items) {
    if (it.kind === 'petal') {
      it.r = 0.95; it.g = 0.62; it.b = 0.66;
    } else {
      const warm = rnd() > 0.45;
      it.r = warm ? 1.0 : 0.62;
      it.g = warm ? 0.82 : 0.9;
      it.b = warm ? 0.48 : 1.0;
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const mat = new THREE.PointsMaterial({
    map: glowTexture(),
    size: 2.1,
    sizeAttenuation: true,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  scene.add(points);
  return { points, geo, items, pos, col };
}

/* ------------------------------ 总装 ------------------------------ */

const _reflNormal = new THREE.Vector3();
const _reflPos = new THREE.Vector3();
const _reflCamPos = new THREE.Vector3();
const _reflView = new THREE.Vector3();
const _reflRot = new THREE.Matrix4();
const _reflLook = new THREE.Vector3();
const _reflTarget = new THREE.Vector3();
const _reflPlane = new THREE.Plane();
const _reflClip = new THREE.Vector4();
const _reflQ = new THREE.Vector4();

export class World {
  constructor(scene, opts = {}) {
    this.scene = scene;
    this.qualityName = opts.quality || (opts.low ? 'low' : 'high');
    this.Q = getQuality(this.qualityName);
    this.low = this.qualityName === 'low';
    this.fogDensityBase = this.Q.fog.density;
    this.scene.fog = new THREE.FogExp2(NIGHT_FOG, this.fogDensityBase);
    this.fogColor = new THREE.Color(NIGHT_FOG);
    this.backhillFog = new THREE.Color(BACKHILL_ENV.fogColor);

    // 灯光：冷月主光 + 冷天补光 + 半球/环境，与 backhill 夜雨同一族
    this.hemi = new THREE.HemisphereLight(0x4f8795, 0x0a1513, 0.92);
    scene.add(this.hemi);
    const moonDir = new THREE.Vector3(...ENV_PALETTE.moonDir).normalize();
    this.moonLight = new THREE.DirectionalLight(0xb8d4e8, 2.25);
    this.moonLight.position.copy(moonDir).multiplyScalar(520);
    scene.add(this.moonLight);
    scene.add(this.moonLight.target);
    this.fillLight = new THREE.DirectionalLight(0x5f95a8, 0.88);
    this.fillLight.position.set(260, 160, 420);
    scene.add(this.fillLight);
    this.ambient = new THREE.AmbientLight(0x0d222c, 0.40);
    scene.add(this.ambient);

    this.terrain = buildTerrain(scene, this.Q);
    this.sky = buildSky(scene, this.Q);
    this.sea = buildSea(scene, this.Q);
    this.farRing = buildFarRing(scene, { quality: this.qualityName });
    this.farMega = buildFarMega(scene, { quality: this.qualityName });
    this.fogBanks = buildFog(scene, this.Q);
    this.shafts = buildShafts(scene, this.Q);
    this.beacons = buildBeacons(scene, this.Q);
    this.motes = buildMotes(scene, this.Q);

    // 平面倒影（高/中档）：只渲染海面以上的镜像场景
    this.reflection = {
      rt: null,
      cam: new THREE.PerspectiveCamera(),
      matrix: new THREE.Matrix4(),
      size: 0,
      enabled: false,
      lastAt: 0,
    };
    this.time = 0;
    this.backhillK = 0;
    this._stats = {
      quality: this.qualityName,
      farLayers: this.farRing.userData.layers?.length || 0,
      farMega: true,
      fogBands: this.Q.fog.bands,
      fogWalls: this.Q.fog.walls,
      fogSprites: this.Q.fog.sprites,
      shafts: this.Q.shafts,
      beacons: this.beacons.items.length,
      lampPoints: 1,
      seaReflect: !!this.Q.sea.reflect,
      seaDetail: this.Q.sea.detail,
      skyDetail: this.Q.skyDetail,
      lights: 4,
    };
  }

  stats() {
    return { ...this._stats };
  }

  renderReflection(renderer, scene, camera, force = false) {
    const conf = this.Q.sea;
    if (!conf.reflect) {
      if (this.sea.uniforms) this.sea.uniforms.uReflect.value = 0;
      this.reflection.enabled = false;
      return;
    }
    const size = conf.reflectSize;
    const R = this.reflection;
    if (!R.rt || R.size !== size) {
      if (R.rt) R.rt.dispose();
      R.rt = new THREE.WebGLRenderTarget(size, size, {
        type: THREE.HalfFloatType,
        depthBuffer: true,
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
      });
      R.rt.texture.generateMipmaps = false;
      R.size = size;
      this.sea.uniforms.tReflect.value = R.rt.texture;
    }
    const now = performance.now();
    if (!force && conf.reflectEvery > 1 && now - R.lastAt < 28) {
      this.sea.uniforms.uReflect.value = conf.reflectStrength;
      return;
    }
    R.lastAt = now;

    const normal = _reflNormal.set(0, 1, 0);
    const rp = _reflPos.set(0, WORLD.cloudY, 0);
    const camPos = _reflCamPos.setFromMatrixPosition(camera.matrixWorld);
    const view = _reflView.copy(rp).sub(camPos).reflect(normal).negate().add(rp);
    const rot = _reflRot.extractRotation(camera.matrixWorld);
    const look = _reflLook.set(0, 0, -1).applyMatrix4(rot).add(camPos);
    const target = _reflTarget.copy(rp).sub(look).reflect(normal).negate().add(rp);
    const vc = R.cam;
    vc.position.copy(view);
    vc.up.set(0, 1, 0).applyMatrix4(rot).reflect(normal);
    vc.lookAt(target);
    vc.near = camera.near;
    vc.far = camera.far;
    vc.updateMatrixWorld();
    vc.projectionMatrix.copy(camera.projectionMatrix);

    R.matrix.set(
      0.5, 0.0, 0.0, 0.5,
      0.0, 0.5, 0.0, 0.5,
      0.0, 0.0, 0.5, 0.5,
      0.0, 0.0, 0.0, 1.0
    );
    R.matrix.multiply(vc.projectionMatrix);
    R.matrix.multiply(vc.matrixWorldInverse);
    this.sea.uniforms.uTexMatrix.value.copy(R.matrix);

    const plane = _reflPlane.setFromNormalAndCoplanarPoint(normal, rp);
    plane.applyMatrix4(vc.matrixWorldInverse);
    const clip = _reflClip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
    const pm = vc.projectionMatrix;
    const qv = _reflQ.set(
      (Math.sign(clip.x) + pm.elements[8]) / pm.elements[0],
      (Math.sign(clip.y) + pm.elements[9]) / pm.elements[5],
      -1.0,
      (1.0 + pm.elements[10]) / pm.elements[14]
    );
    clip.multiplyScalar(2.0 / clip.dot(qv));
    pm.elements[2] = clip.x;
    pm.elements[6] = clip.y;
    pm.elements[10] = clip.z + 1.0 - 0.003;
    pm.elements[14] = clip.w;

    const seaVisible = this.sea.mesh.visible;
    this.sea.mesh.visible = false;
    const prevRT = renderer.getRenderTarget();
    const prevAuto = renderer.info.autoReset;
    renderer.info.autoReset = false;
    renderer.setRenderTarget(R.rt);
    renderer.clear();
    renderer.render(scene, vc);
    renderer.setRenderTarget(prevRT);
    renderer.info.autoReset = prevAuto;
    this.sea.mesh.visible = seaVisible;
    this.sea.uniforms.uReflect.value = conf.reflectStrength;
    R.enabled = true;
  }

  update(dt, time, px, pz, py) {
    this.time = time;

    // 天空跟着相机水平移动，月/星保持固定方位
    this.sky.group.position.set(px, 0, pz);
    this.sky.uniforms.uTime.value = time;
    for (const c of this.sky.clouds) {
      const a = time * c.spd + c.ph;
      c.sp.position.x = c.baseX + Math.sin(a) * 26;
      c.sp.position.z = c.baseZ + Math.cos(a * 0.7) * 18;
    }

    // 海面
    const sea = this.sea;
    sea.uniforms.uTime.value = time;
    for (const p of sea.puffs) {
      p.sp.position.x = p.baseX + Math.sin(time * 0.05 + p.ph) * 16;
      p.sp.material.opacity = p.baseOp * (0.82 + 0.18 * Math.sin(time * 0.35 + p.ph));
    }

    // 雾带缓慢漂移 / 呼吸
    const fb = this.fogBanks;
    fb.mist.offset.x = time * 0.004;
    fb.mist.offset.y = time * 0.002;
    fb.hMat.opacity = 0.17 + Math.sin(time * 0.22) * 0.03;
    fb.wMat.opacity = 0.14 + Math.sin(time * 0.18 + 1.2) * 0.026;
    for (const s of fb.sprites) {
      s.sp.position.x = s.baseX + Math.sin(time * 0.04 + s.ph) * 18;
      s.sp.material.opacity = s.baseOp * (0.78 + 0.22 * Math.sin(time * 0.25 + s.ph));
    }

    // 光柱呼吸
    for (const s of this.shafts) {
      s.sp.material.opacity = s.baseOp * (0.78 + 0.22 * Math.sin(time * 0.32 + s.ph));
    }

    // 锚点信标呼吸（远处可辨认）
    for (let i = 0; i < this.beacons.items.length; i++) {
      const b = this.beacons.items[i];
      b.sp.material.opacity = b.baseOp * (0.82 + 0.18 * Math.sin(time * 0.9 + i * 1.3));
    }
    this.farMega.mists.material.opacity = 0.16 + Math.sin(time * 0.16) * 0.03;

    // 后山雾色/密度：与 backhill 同一套雾色 0x0a1c20（FogExp2 0.0064 按世界尺度略收）
    const d = Math.hypot(px, pz - BACKHILL_BASE_Z);
    const k = clamp(1 - smoothstep(110, 430, d), 0, 1);
    this.backhillK = k;
    this.scene.fog.color.copy(this.fogColor).lerp(this.backhillFog, k);
    const dens = lerp(this.fogDensityBase, BACKHILL_FOG_DENSITY, k * 0.9);
    this.scene.fog.density = dens;
    sea.uniforms.uFogColor.value.copy(this.scene.fog.color);
    sea.uniforms.uFogDensity.value = dens;

    // 飞萤/落花
    const m = this.motes;
    const { items, pos, col } = m;
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      if (Math.abs(it.x - px) > 300 || Math.abs(it.z - pz) > 300) {
        it.x = px + (Math.sin(i * 12.7 + time * 0.13) * 0.5) * 260;
        it.z = pz + (Math.cos(i * 8.3 + time * 0.11) * 0.5) * 260;
        it.y = clamp(py, 6, 220) + (Math.sin(i * 3.1) * 0.5 + 0.2) * 40;
      }
      if (it.kind === 'petal') {
        it.y -= dt * it.sp * 1.7;
        it.x += Math.sin(time * 0.5 + it.ph) * dt * 1.6;
        if (it.y < terrainH(it.x, it.z) + 1) it.y += 42;
      } else {
        it.x += Math.sin(time * 0.35 + it.ph) * dt * 1.2;
        it.y += Math.sin(time * 0.8 + it.ph) * dt * 0.9;
        it.z += Math.cos(time * 0.3 + it.ph) * dt * 1.1;
      }
      pos[i * 3] = it.x;
      pos[i * 3 + 1] = it.y;
      pos[i * 3 + 2] = it.z;
      const tw = 0.55 + 0.45 * Math.sin(time * (it.kind === 'petal' ? 1.4 : 2.6) + it.ph);
      col[i * 3] = it.r * tw;
      col[i * 3 + 1] = it.g * tw;
      col[i * 3 + 2] = it.b * tw;
    }
    m.geo.attributes.position.needsUpdate = true;
    m.geo.attributes.color.needsUpdate = true;
  }
}
