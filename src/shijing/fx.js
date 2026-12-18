// 《灵墟 · 实景》氛围与特效：天空、远山、云海、雾、烟、萤火、水面、瀑布、光点、法阵、雷电。
import * as THREE from 'three';
import { getBase, makeTex, mkCanvas, paintPixels, drawMountain, drawBagua, makeRng, clamp, lerp } from './tex.js';
import { group, put, basic, addGlowSprite, matGold } from './kit.js';

// H-05 画质降级：雾、云、烟、萤火按档位减量（high 1 / mid 0.65 / low 0.38；移动端无档位时按 0.5）
const mob = (ctx, n) => {
  const k = ctx && ctx.quality ? ctx.quality.mob : (ctx && ctx.mobile ? 0.5 : 1);
  if (k >= 1) return n;
  return Math.max(k < 0.5 ? 2 : 3, Math.round(n * k));
};

/* ------------------------------ 天空 ------------------------------ */
const SKY_VERT = `
varying vec3 vDir;
void main() {
  vDir = normalize(position);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;
const SKY_FRAG = `
uniform vec3 uTop, uMid, uHorizon, uBottom, uSunColor, uCloudColor, uCloudDark, uCloudWarm, uSunDir;
uniform float uTime, uSunPow, uSunGlow, uCloudAmt, uCloudScale, uStars, uFlash, uHorizonBand;
varying vec3 vDir;
float hash21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i), b = hash21(i + vec2(1.0, 0.0)), c = hash21(i + vec2(0.0, 1.0)), d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
float fbm(vec2 p) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { s += a * vnoise(p); p = p * 2.03 + vec2(17.3, 9.1); a *= 0.5; }
  return s;
}
void main() {
  vec3 d = normalize(vDir);
  float h = d.y;
  vec3 col = mix(uHorizon, uMid, smoothstep(-0.03, 0.24, h));
  col = mix(col, uTop, smoothstep(0.16, 0.66, h));
  col = mix(col, uBottom, smoothstep(0.0, -0.24, h));
  // 地平线微光带
  col += uSunColor * uHorizonBand * exp(-abs(h + 0.015) * 24.0) * 0.35;
  vec3 sd3 = normalize(uSunDir);
  float sd = max(dot(d, sd3), 0.0);
  float core = pow(sd, uSunPow);
  float halo = pow(sd, 22.0);
  float broad = pow(sd, 4.0);
  col += uSunColor * (core * 3.6 + halo * 0.55 + broad * 0.28) * uSunGlow;
  // H-05 大气散射：近日晕层 + 地平线薄霭，减少远景平涂感
  col += uSunColor * pow(sd, 64.0) * 0.16 * uSunGlow * (0.55 + 0.45 * smoothstep(-0.06, 0.28, h));
  col = mix(col, uHorizon, 0.1 * exp(-abs(h + 0.02) * 20.0));
  // 云
  vec2 cuv = d.xz / max(0.12, d.y + 0.34) * uCloudScale;
  cuv += vec2(uTime * 0.007, uTime * 0.0028);
  float n = fbm(cuv * 1.25 + 2.0);
  float n2 = fbm(cuv * 3.1 + 9.0);
  float m = n * 0.64 + n2 * 0.36;
  float lo = 0.52 - uCloudAmt * 0.17;
  float c = smoothstep(lo, lo + 0.27, m);
  c *= smoothstep(-0.01, 0.13, h);
  vec3 cc = mix(uCloudDark, uCloudColor, smoothstep(0.4, 0.92, m));
  cc = mix(cc, uCloudWarm, pow(sd, 2.2) * 0.8);
  col = mix(col, cc, c * (0.5 + 0.5 * uCloudAmt));
  // 星（在网格内取小圆点，避免整格方块）
  vec2 sp = d.xz / max(0.06, d.y + 0.14) * 44.0;
  vec2 sf = fract(sp) - 0.5;
  float st = hash21(floor(sp));
  float tw = 0.62 + 0.38 * sin(uTime * 1.6 + st * 43.0);
  float sdot = smoothstep(0.2, 0.03, length(sf));
  col += vec3(0.82, 0.9, 1.0) * sdot * smoothstep(0.975, 0.998, st) * uStars * tw * smoothstep(0.18, 0.55, h);
  // 雷光
  if (uFlash > 0.001) {
    float fn = fbm((cuv * 1.25 + 2.0) * 1.35 + 4.0);
    col += vec3(0.6, 0.72, 1.0) * uFlash * (0.12 + 0.95 * smoothstep(0.22, 0.95, fn)) * smoothstep(-0.03, 0.4, h);
  }
  // 抖动：压住天空渐变色带
  col += (hash21(gl_FragCoord.xy + fract(uTime) * 17.0) - 0.5) / 200.0;
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function addSky(ctx, cfg = {}) {
  const {
    top = '#243a4e', mid = '#5b7688', horizon = '#d8c4a6', bottom = '#8a9490',
    sunDir = [0.4, 0.18, -0.85], sunColor = '#ffd9a8', sunGlow = 1.0, sunPow = 1400,
    cloudColor = '#f2e6d0', cloudDark = '#66727e', cloudWarm = '#ffd0a0', cloudAmt = 0.5, cloudScale = 1.15,
    stars = 0, horizonBand = 0.6,
  } = cfg;
  const uniforms = {
    uTop: { value: new THREE.Color(top) },
    uMid: { value: new THREE.Color(mid) },
    uHorizon: { value: new THREE.Color(horizon) },
    uBottom: { value: new THREE.Color(bottom) },
    uSunColor: { value: new THREE.Color(sunColor) },
    uSunDir: { value: new THREE.Vector3(sunDir[0], sunDir[1], sunDir[2]).normalize() },
    uCloudColor: { value: new THREE.Color(cloudColor) },
    uCloudDark: { value: new THREE.Color(cloudDark) },
    uCloudWarm: { value: new THREE.Color(cloudWarm) },
    uTime: { value: 0 },
    uSunPow: { value: sunPow },
    uSunGlow: { value: sunGlow },
    uCloudAmt: { value: cloudAmt },
    uCloudScale: { value: cloudScale },
    uStars: { value: stars },
    uFlash: { value: 0 },
    uHorizonBand: { value: horizonBand },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms, vertexShader: SKY_VERT, fragmentShader: SKY_FRAG,
    side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(320, 40, 24), mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -100;
  mesh.position.copy(ctx.camera.position);
  ctx.scene.add(mesh);
  ctx.sky = { mesh, u: uniforms };
  ctx.anims.push((t) => {
    uniforms.uTime.value = t;
    mesh.position.copy(ctx.camera.position);
  });
  return ctx.sky;
}

/* ------------------------------ 远山环 ------------------------------ */
export function addMountainRing(ctx, o = {}) {
  const {
    radius = 220, height = 92, y = -38, seed = 1, peaks = 5,
    colorTop = '#93aab2', colorBot = '#6f8794', trees = true, treeColor = '#3f5964',
    opacity = 1, renderOrder = -20, heroIndex = null,
  } = o;
  const canvas = drawMountain({
    w: 2048, h: 512, seed, peaks, colorTop, colorBot, trees, treeColor, height: 0.8, base: 0.95, fade: 0.55,
  });
  const tex = makeTex(canvas, { wrap: 'x', shared: false, aniso: 2 });
  const geo = new THREE.CylinderGeometry(radius, radius, height, 64, 1, true);
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: THREE.BackSide, fog: false, opacity, toneMapped: true });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = y + height / 2;
  mesh.renderOrder = renderOrder;
  mesh.frustumCulled = false;
  ctx.scene.add(mesh);
  return mesh;
}

/* ------------------------------ 雾团 ------------------------------ */
export function addMist(ctx, parent, o = {}) {
  const {
    count = 8, x = [-20, 20], y = [0.5, 3], z = [-20, 0], size = [10, 22],
    color = '#e2e8e2', opacity = 0.2, seed = 1, order = 20, drift = [1.2, 0.35], speed = 1,
  } = o;
  const b = getBase();
  const rnd = makeRng(seed * 71 + 3);
  const mat = new THREE.SpriteMaterial({ map: b.cloud, color, transparent: true, opacity, depthWrite: false, fog: false, toneMapped: true });
  const root = group(parent);
  const items = [];
  const cnt = mob(ctx, count);
  for (let i = 0; i < cnt; i++) {
    const sp = new THREE.Sprite(mat);
    const s = lerp(size[0], size[1], rnd());
    sp.scale.set(s, s * (0.42 + rnd() * 0.2), 1);
    const bx = lerp(x[0], x[1], rnd());
    const by = lerp(y[0], y[1], rnd());
    const bz = lerp(z[0], z[1], rnd());
    sp.position.set(bx, by, bz);
    sp.renderOrder = order + Math.floor(rnd() * 3);
    root.add(sp);
    items.push({ sp, bx, by, bz, ph: rnd() * Math.PI * 2, k: 0.5 + rnd() * 0.7 });
  }
  ctx.anims.push((t) => {
    for (const it of items) {
      it.sp.position.x = it.bx + Math.sin(t * 0.07 * speed + it.ph) * drift[0] * it.k * 3;
      it.sp.position.y = it.by + Math.sin(t * 0.11 * speed + it.ph * 1.7) * 0.5;
      it.sp.position.z = it.bz + Math.cos(t * 0.05 * speed + it.ph) * drift[1] * it.k * 3;
    }
  });
  return root;
}

/* ------------------------------ 云海 ------------------------------ */
export function addCloudSea(ctx, parent, o = {}) {
  const {
    y = -7, spread = 7, rMin = 16, rMax = 58, count = 24, size = [16, 34],
    color = '#f2ead8', opacity = 0.42, seed = 1, angle = [-Math.PI, Math.PI],
    plane = null, order = -5, drift = 3,
  } = o;
  const b = getBase();
  const rnd = makeRng(seed * 37 + 11);
  const root = group(parent);
  // 水平云层面（云海表面）
  if (plane) {
    const { y: py = y + 1.5, size: ps = 240, opacity: po = 0.5, color: pc = color } = plane;
    const tex = b.cloud.clone();
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(5, 5);
    tex.needsUpdate = true;
    const geo = new THREE.PlaneGeometry(ps, ps, 1, 1);
    const mat = new THREE.MeshBasicMaterial({ map: tex, color: pc, transparent: true, opacity: po, depthWrite: false, fog: false, toneMapped: true });
    const m = new THREE.Mesh(geo, mat);
    m.rotation.x = -Math.PI / 2;
    m.position.y = py;
    m.renderOrder = order - 2;
    root.add(m);
    ctx.anims.push((t) => {
      tex.offset.x = (t * 0.004) % 1;
      tex.offset.y = (t * 0.002) % 1;
    });
  }
  const mat = new THREE.SpriteMaterial({ map: b.cloud, color, transparent: true, opacity, depthWrite: false, fog: false, toneMapped: true });
  const items = [];
  const cnt = mob(ctx, count);
  for (let i = 0; i < cnt; i++) {
    const sp = new THREE.Sprite(mat);
    const a = lerp(angle[0], angle[1], rnd());
    const r = lerp(rMin, rMax, Math.pow(rnd(), 0.8));
    const s = lerp(size[0], size[1], rnd());
    sp.scale.set(s, s * (0.34 + rnd() * 0.18), 1);
    const bx = Math.cos(a) * r, bz = Math.sin(a) * r;
    const by = y + (rnd() - 0.5) * spread;
    sp.position.set(bx, by, bz);
    sp.renderOrder = order + Math.floor(rnd() * 3);
    root.add(sp);
    items.push({ sp, bx, by, bz, ph: rnd() * Math.PI * 2, k: 0.5 + rnd() * 0.8 });
  }
  ctx.anims.push((t) => {
    for (const it of items) {
      it.sp.position.x = it.bx + Math.sin(t * 0.045 + it.ph) * drift * it.k;
      it.sp.position.z = it.bz + Math.cos(t * 0.04 + it.ph * 1.4) * drift * 0.6 * it.k;
      it.sp.position.y = it.by + Math.sin(t * 0.09 + it.ph) * 0.4;
    }
  });
  return root;
}

/* ------------------------------ 烟柱 ------------------------------ */
export function addSmoke(ctx, parent, o = {}) {
  const {
    x = 0, y = 0, z = 0, count = 16, rise = 4, spread = 0.35, drift = [0.9, 0.3],
    size = [0.5, 2.6], color = '#d7d2c6', opacity = 0.3, speed = 0.11, seed = 1, order = 12,
    opacityPow = 0.8, wobble = 0.3,
  } = o;
  const b = getBase();
  const rnd = makeRng(seed * 29 + 7);
  const root = group(parent, x, y, z);
  const items = [];
  const cnt = mob(ctx, count);
  for (let i = 0; i < cnt; i++) {
    const m = new THREE.SpriteMaterial({ map: b.cloud, color, transparent: true, opacity: 0, depthWrite: false, fog: false, toneMapped: true });
    const sp = new THREE.Sprite(m);
    sp.renderOrder = order;
    root.add(sp);
    items.push({ sp, m, ph: rnd(), k: 0.6 + rnd() * 0.8, ox: (rnd() - 0.5) * spread, oz: (rnd() - 0.5) * spread, wob: rnd() * Math.PI * 2, rot: (rnd() - 0.5) * 0.6 });
  }
  ctx.anims.push((t) => {
    for (const it of items) {
      const life = (t * speed * it.k + it.ph) % 1;
      const yy = life * rise;
      const s = lerp(size[0], size[1], Math.pow(life, 0.85));
      it.sp.position.set(
        it.ox + drift[0] * life * rise * 0.35 + Math.sin(t * 0.7 + it.wob) * wobble * life * 2,
        yy,
        it.oz + drift[1] * life * rise * 0.35 + Math.cos(t * 0.5 + it.wob) * wobble * life * 2
      );
      it.sp.scale.set(s, s * 0.9, 1);
      it.m.rotation = it.rot + Math.sin(t * 0.3 + it.wob) * 0.4;
      it.m.opacity = opacity * Math.pow(Math.sin(Math.PI * Math.min(1, life * 1.05)), opacityPow) * (0.55 + 0.45 * life);
    }
  });
  return root;
}

/* ------------------------------ 萤火 / 余烬 / 尘埃 ------------------------------ */
export function addMotes(ctx, parent, o = {}) {
  const {
    count = 40, area = { x: [-6, 6], y: [0.4, 3.2], z: [-6, 6] }, center = [0, 0, 0],
    color = 0xffe08a, size = 0.17, opacity = 0.9, speed = 0.35, rise = 0.12, seed = 1,
    twinkle = 0.6, order = 0, additive = true,
  } = o;
  const b = getBase();
  const rnd = makeRng(seed * 43 + 5);
  const cnt = mob(ctx, count);
  const pos = new Float32Array(cnt * 3);
  const col = new Float32Array(cnt * 3);
  const base = [];
  const c = new THREE.Color(color);
  for (let i = 0; i < cnt; i++) {
    const bx = center[0] + lerp(area.x[0], area.x[1], rnd());
    const by = center[1] + lerp(area.y[0], area.y[1], rnd());
    const bz = center[2] + lerp(area.z[0], area.z[1], rnd());
    base.push({ bx, by, bz, ph: rnd() * Math.PI * 2, k: 0.4 + rnd() * 0.8, y0: by });
    pos[i * 3] = bx; pos[i * 3 + 1] = by; pos[i * 3 + 2] = bz;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const mat = new THREE.PointsMaterial({
    map: b.spore, color: 0xffffff, size, sizeAttenuation: true, transparent: true, opacity,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: false, toneMapped: false,
    vertexColors: true,
  });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  pts.renderOrder = order;
  parent.add(pts);
  ctx.anims.push((t) => {
    const p = geo.attributes.position.array;
    const cc = geo.attributes.color.array;
    for (let i = 0; i < base.length; i++) {
      const q = base[i];
      p[i * 3] = q.bx + Math.sin(t * 0.33 * q.k + q.ph) * 0.7 + Math.sin(t * 0.71 + q.ph * 2.1) * 0.25;
      p[i * 3 + 1] = q.by + Math.sin(t * 0.41 * q.k + q.ph * 1.7) * 0.4 + rise * Math.sin(t * 0.13 + q.ph);
      p[i * 3 + 2] = q.bz + Math.cos(t * 0.27 * q.k + q.ph * 1.3) * 0.7;
      const tw = 0.45 + 0.55 * Math.pow(0.5 + 0.5 * Math.sin(t * (0.9 + q.k * 0.8) + q.ph * 3), 2);
      const b0 = 1 - twinkle + twinkle * tw;
      cc[i * 3] = c.r * b0; cc[i * 3 + 1] = c.g * b0; cc[i * 3 + 2] = c.b * b0;
    }
    geo.attributes.position.needsUpdate = true;
    geo.attributes.color.needsUpdate = true;
  });
  return pts;
}

/* ------------------------------ 水面 ------------------------------ */
const WATER_VERT = `
varying vec2 vUv; varying float vDist; varying vec3 vWorld;
void main() {
  vUv = uv;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorld = wp.xyz;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vDist = -mv.z;
  gl_Position = projectionMatrix * mv;
}`;
const WATER_FRAG = `
uniform float uTime, uOpacity, uSpeed, uRipple, uFogDensity, uWarmAmt;
uniform vec3 uDeep, uShallow, uSky, uFog, uWarm;
varying vec2 vUv; varying float vDist; varying vec3 vWorld;
float hash21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i), b = hash21(i + vec2(1.0, 0.0)), c = hash21(i + vec2(0.0, 1.0)), d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
float fbm(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { s += a * vnoise(p); p = p * 2.03 + vec2(11.3, 7.1); a *= 0.5; } return s; }
void main() {
  vec2 p = vUv * vec2(5.0, 4.0);
  float t = uTime * uSpeed;
  float n1 = fbm(p * 1.4 + vec2(t * 0.22, t * 0.08));
  float n2 = fbm(p * 2.6 - vec2(t * 0.3, -t * 0.12) + 4.0);
  float h = n1 * 0.62 + n2 * 0.38;
  vec3 col = mix(uDeep, uShallow, smoothstep(0.32, 0.78, h));
  // H-05 水面：掠射角菲涅尔映天色 + 两层细碎高光
  float fres = pow(1.0 - clamp(normalize(cameraPosition - vWorld).y, 0.0, 1.0), 3.0);
  col = mix(col, uSky * 0.92, clamp(fres * 0.42 * uRipple + 0.05, 0.0, 0.55));
  float sp = smoothstep(0.64, 0.9, fbm(p * 3.4 + vec2(t * 0.5, -t * 0.4) + 8.0));
  float glint = smoothstep(0.84, 0.99, fbm(p * 5.6 + vec2(-t * 0.42, t * 0.28) + 17.0));
  // B6：细碎星芒高光 + 近灯暖色倒影带，让水面有层次而不是一整块平色
  float glint2 = smoothstep(0.88, 0.995, fbm(p * 8.6 + vec2(t * 0.55, t * 0.37) + 29.0));
  float warmBand = smoothstep(0.52, 0.88, fbm(p * 1.7 + vec2(t * 0.16, 0.0) + 31.0));
  col += uSky * (sp * 0.55 + glint * 0.4 + glint2 * 0.55) * uRipple;
  col += uWarm * warmBand * uWarmAmt * (0.55 + 0.45 * fres);
  float f = 1.0 - exp(-uFogDensity * uFogDensity * vDist * vDist);
  col = mix(col, uFog, f);
  gl_FragColor = vec4(col, uOpacity);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function addWater(ctx, parent, o = {}) {
  const {
    x = 0, y = 0.02, z = 0, w = 10, d = 8, ry = 0,
    deep = '#12343a', shallow = '#3f6f72', sky = '#b6cfc8', opacity = 0.86, speed = 0.6, ripple = 1,
    warm = '#ffb266', warmAmt = 0,
  } = o;
  const fog = ctx.scene.fog;
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: opacity },
      uSpeed: { value: speed },
      uRipple: { value: ripple },
      uDeep: { value: new THREE.Color(deep) },
      uShallow: { value: new THREE.Color(shallow) },
      uSky: { value: new THREE.Color(sky) },
      uWarm: { value: new THREE.Color(warm) },
      uWarmAmt: { value: warmAmt },
      uFog: { value: fog ? fog.color : new THREE.Color('#9aadae') },
      uFogDensity: { value: fog && fog.isFogExp2 ? fog.density : 0.01 },
    },
    vertexShader: WATER_VERT,
    fragmentShader: WATER_FRAG,
    transparent: true,
    depthWrite: false,
    fog: false,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d, 1, 1), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.rotation.z = ry;
  mesh.position.set(x, y, z);
  mesh.renderOrder = 1;
  parent.add(mesh);
  ctx.anims.push((t) => { mat.uniforms.uTime.value = t; });
  return mesh;
}

/* ------------------------------ 瀑布 ------------------------------ */
const FALL_FRAG = `
uniform float uTime, uOpacity, uFogDensity;
uniform vec3 uDark, uLight, uFog;
varying vec2 vUv; varying float vDist;
float hash21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i), b = hash21(i + vec2(1.0, 0.0)), c = hash21(i + vec2(0.0, 1.0)), d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
float fbm(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { s += a * vnoise(p); p = p * 2.03 + vec2(5.3, 3.1); a *= 0.5; } return s; }
void main() {
  float t = uTime;
  float n = fbm(vec2(vUv.x * 7.0 + 2.0, vUv.y * 2.0 + t * 1.35));
  float s = fbm(vec2(vUv.x * 23.0, vUv.y * 5.5 + t * 2.5));
  float streak = smoothstep(0.33, 0.78, n * 0.52 + s * 0.48);
  vec3 col = mix(uDark, uLight, streak);
  float edge = smoothstep(0.0, 0.13, vUv.x) * smoothstep(1.0, 0.87, vUv.x);
  float topFade = 0.45 + 0.55 * smoothstep(1.0, 0.78, vUv.y);
  float a = edge * (0.5 + 0.45 * streak) * topFade * uOpacity;
  float f = 1.0 - exp(-uFogDensity * uFogDensity * vDist * vDist);
  col = mix(col, uFog, f);
  gl_FragColor = vec4(col, a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function addWaterfall(ctx, parent, o = {}) {
  const {
    x = 0, y = 0, z = 0, w = 3.4, h = 11, ry = 0,
    dark = '#4c737c', light = '#e6f2f0', opacity = 0.95,
  } = o;
  const fog = ctx.scene.fog;
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 }, uOpacity: { value: opacity },
      uDark: { value: new THREE.Color(dark) }, uLight: { value: new THREE.Color(light) },
      uFog: { value: fog ? fog.color : new THREE.Color('#9aadae') },
      uFogDensity: { value: fog && fog.isFogExp2 ? fog.density : 0.01 },
    },
    vertexShader: WATER_VERT, fragmentShader: FALL_FRAG,
    transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false,
  });
  const geo = new THREE.PlaneGeometry(w, h, 1, 1);
  geo.translate(0, h / 2, 0);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  mesh.rotation.y = ry;
  mesh.renderOrder = 3;
  parent.add(mesh);
  ctx.anims.push((t) => { mat.uniforms.uTime.value = t; });
  return mesh;
}

/* ------------------------------ 体积光柱（B6） ------------------------------ */
const SHAFT_VERT = `
varying vec2 vUv; varying float vDist;
void main() {
  vUv = uv;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vDist = -mv.z;
  gl_Position = projectionMatrix * mv;
}`;
const SHAFT_FRAG = `
uniform float uTime, uOpacity, uSeed, uFogDensity, uFlip;
uniform vec3 uColor, uFog;
varying vec2 vUv; varying float vDist;
float hash21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i), b = hash21(i + vec2(1.0, 0.0)), c = hash21(i + vec2(0.0, 1.0)), d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
void main() {
  float y = mix(vUv.y, 1.0 - vUv.y, uFlip);
  float edge = smoothstep(0.0, 0.34, vUv.x) * smoothstep(1.0, 0.66, vUv.x);
  float vert = smoothstep(0.0, 0.26, y) * smoothstep(1.0, 0.46, y);
  float n = 0.76 + 0.24 * vnoise(vec2(vUv.x * 3.4 + uSeed, y * 2.4 - uTime * 0.045 + uSeed));
  float f = 1.0 - exp(-uFogDensity * uFogDensity * vDist * vDist);
  float a = edge * vert * n * uOpacity * (1.0 - 0.72 * f);
  gl_FragColor = vec4(uColor, a);
}`;

export function addLightShaft(ctx, parent, o = {}) {
  const {
    x = 0, y = 0, z = 0, height = 8, rTop = 0.45, rBottom = 1.4, color = '#ffe2b0',
    opacity = 0.16, tilt = 0, tiltZ = 0, seed = 1, order = 4, flip = false,
  } = o;
  const fog = ctx.scene.fog;
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 }, uOpacity: { value: opacity }, uSeed: { value: seed },
      uFlip: { value: flip ? 1 : 0 },
      uColor: { value: new THREE.Color(color) },
      uFog: { value: fog ? fog.color : new THREE.Color('#9aadae') },
      uFogDensity: { value: fog && fog.isFogExp2 ? fog.density : 0.01 },
    },
    vertexShader: SHAFT_VERT, fragmentShader: SHAFT_FRAG,
    transparent: true, depthWrite: false, side: THREE.FrontSide,
    blending: THREE.AdditiveBlending, fog: false, toneMapped: false,
  });
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBottom, height, 12, 1, true), mat);
  mesh.position.set(x, y + height / 2, z);
  mesh.rotation.x = tilt;
  mesh.rotation.z = tiltZ;
  mesh.renderOrder = order;
  mesh.frustumCulled = false;
  parent.add(mesh);
  ctx.anims.push((t) => { mat.uniforms.uTime.value = t; });
  return mesh;
}

/* ------------------------------ 光点 ------------------------------ */
export function addLightPoint(ctx, parent, { id, label, x, y, z, color = '#ffe4b2', phase = 0, beam = true } = {}) {
  const b = getBase();
  const root = group(parent, x, y, z);
  const col = new THREE.Color(color);
  const mkSprite = (map, c, opacity, sx, sy, order) => {
    const m = new THREE.SpriteMaterial({ map: b[map], color: c, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    const sp = new THREE.Sprite(m);
    sp.scale.set(sx, sy, 1);
    sp.renderOrder = order;
    root.add(sp);
    return { sp, m };
  };
  const glow = mkSprite('glow', col, 0.52, 1.32, 1.32, 7);
  const star = mkSprite('star', new THREE.Color('#fff3d6'), 0.66, 1.12, 1.12, 8);
  const core = mkSprite('glow', new THREE.Color('#fff9ec'), 0.8, 0.42, 0.42, 9);
  let beamSp = null;
  if (beam) {
    beamSp = mkSprite('beam', col, 0.52, 0.92, 4.2, 6);
    beamSp.sp.center.set(0.5, 0.08);
    beamSp.sp.position.y = 0.0;
  }
  // 地面光圈
  const ringGeo = new THREE.PlaneGeometry(1.6, 1.6);
  const ringMat = new THREE.MeshBasicMaterial({ map: b.glow, color: col, transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = -1.2;
  ring.renderOrder = 5;
  root.add(ring);
  const baseY = y;
  ctx.anims.push((t) => {
    const bob = Math.sin(t * 1.05 + phase) * 0.11;
    root.position.y = baseY + bob;
    const breathe = 0.5 + 0.5 * Math.sin(t * 1.55 + phase * 1.7);
    glow.m.opacity = 0.42 + 0.22 * breathe;
    glow.sp.scale.setScalar(1.22 + 0.24 * breathe);
    star.m.opacity = 0.48 + 0.34 * breathe;
    star.sp.scale.setScalar(0.98 + 0.36 * breathe);
    star.sp.material.rotation = t * 0.22 + phase;
    core.m.opacity = 0.68 + 0.18 * breathe;
    if (beamSp) beamSp.m.opacity = 0.4 + 0.2 * breathe;
    ringMat.opacity = 0.2 + 0.14 * breathe;
    ring.scale.setScalar(0.9 + 0.14 * breathe);
  });
  const p = { id, label, root, pos: new THREE.Vector3(x, y, z), phase, el: null, seen: false, near: false };
  ctx.points.push(p);
  return p;
}

/* ------------------------------ 法阵 ------------------------------ */
export function addBaguaArray(ctx, parent, o = {}) {
  const {
    x = 0, y = 0.04, z = 0, size = 13, opacity = 0.85, spin = 0.025, pulse = 0.22, order = 2,
    tone = '#ffe2ad', tone2 = '#ffb878', color = 0xffffff,
  } = o;
  const canvas = drawBagua(1024, { tone, tone2, glow: 0.9 });
  const tex = makeTex(canvas, { wrap: 'clamp', shared: false, aniso: 8 });
  const mat = new THREE.MeshBasicMaterial({ map: tex, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
  const geo = new THREE.PlaneGeometry(size, size, 1, 1);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, y, z);
  mesh.renderOrder = order;
  parent.add(mesh);
  ctx.anims.push((t) => {
    if (spin) mesh.rotation.z = t * spin;
    mat.opacity = opacity * (1 - pulse * 0.5 + pulse * 0.5 * Math.sin(t * 1.35));
  });
  return mesh;
}

/* ------------------------------ 点光源 ------------------------------ */
export function addPoint(ctx, parent, { x = 0, y = 2, z = 0, color = 0xffb469, intensity = 10, distance = 12, decay = 2, flicker = 0, phase = 0 } = {}) {
  const l = new THREE.PointLight(new THREE.Color(color), intensity, distance, decay);
  l.position.set(x, y, z);
  parent.add(l);
  if (flicker) {
    const base = intensity;
    ctx.anims.push((t) => {
      l.intensity = base * (1 - flicker + flicker * (0.55 + 0.45 * Math.sin(t * 7.3 + phase) * Math.sin(t * 3.1 + phase * 1.7)));
    });
  }
  return l;
}

/* ------------------------------ 雷（闪电） ------------------------------ */
function makeBoltTex() {
  return makeTex(paintPixels(32, 64, (u, v) => {
    const x = (u - 0.5) * 2;
    const a = Math.exp(-x * x * 2.8) * (0.55 + 0.45 * Math.sin(Math.PI * (1 - v)));
    return [255, 255, 255, clamp(a, 0, 1)];
  }), { wrap: 'clamp', shared: false, aniso: 1 });
}

// 生成一道从云顶劈下的闪电（锯齿主枝 + 分叉），返回可控制透明度的组
export function addLightning(ctx, parent, o = {}) {
  const { x = -20, z = -95, yTop = 46, yBottom = 6, width = 1.5, color = 0xdde9ff, seed = 1 } = o;
  const rnd = makeRng(seed * 91 + 17);
  const tex = makeBoltTex();
  const mat = new THREE.MeshBasicMaterial({ map: tex, color, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
  const positions = [], uvs = [], indices = [];
  const addPolyline = (pts, w0, w1) => {
    const start = positions.length / 3;
    let acc = 0;
    const total = pts.reduce((s, p, i) => (i ? s + p.distanceTo(pts[i - 1]) : 0), 0);
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (i > 0) acc += p.distanceTo(pts[i - 1]);
      const t = acc / total;
      const w = lerp(w0, w1, t);
      positions.push(p.x - w, p.y, p.z, p.x + w, p.y, p.z);
      uvs.push(0, 1 - t, 1, 1 - t);
      if (i < pts.length - 1) {
        const a = start + i * 2;
        indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }
  };
  // 主枝
  const main = [];
  const N = 15;
  let jx = 0;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    jx += (rnd() - 0.5) * 4.2;
    jx *= 0.82;
    main.push(new THREE.Vector3(x + jx, lerp(yTop, yBottom, Math.pow(t, 0.86)), z + (rnd() - 0.5) * 4));
  }
  addPolyline(main, width * 0.35, width);
  // 分叉
  for (let b = 0; b < 3; b++) {
    const k = 3 + Math.floor(rnd() * 7);
    const p0 = main[k].clone();
    const branch = [p0];
    const len = 5 + rnd() * 8;
    const dx = (rnd() > 0.5 ? 1 : -1) * (3 + rnd() * 5);
    for (let i = 1; i <= 5; i++) {
      branch.push(new THREE.Vector3(p0.x + dx * (i / 5) + (rnd() - 0.5) * 2.2, p0.y - len * (i / 5), p0.z + (rnd() - 0.5) * 2));
    }
    addPolyline(branch, width * 0.45, 0.06);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 0;
  parent.add(mesh);
  return { mesh, mat };
}

export { addGlowSprite, basic, put, matGold };
