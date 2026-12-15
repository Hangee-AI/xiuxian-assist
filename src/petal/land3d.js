/* 风回原的地。
 * 三段地块在骑手前面循环：草地、海岸断崖、海面下的坡。
 * 草是实例化的，顶点着色器里做风摆与「被风压过」的倒伏。
 */
import * as THREE from 'three';
import { W, FOG_COLOR } from './scene3d.js';

export const CHUNK_LEN = 200;
const CHUNK_W = 330;
const SEG_X = 84;
const SEG_Z = 46;
const GRASS_N = 9000;
const FLOWER_N = 3600;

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

/* 世界坐标 (x, z) 处的地面高度。z 是往前的里程。 */
export function groundH(x, z) {
  const h1 = noise2(x * 0.016, z * 0.016);
  const h2 = noise2(x * 0.055, z * 0.055);
  const h3 = noise2(x * 0.15, z * 0.15);
  const meadow = 8.8 + h1 * 6.4 + h2 * 1.9 + h3 * 0.6;

  // 海岸线随着里程来回摆
  const coastNoise = (noise2(z * 0.0075, 17.3) - 0.5) * 20;
  const sea = smoothstep(30, 45, x + coastNoise);
  let h = meadow * (1 - sea) - 9 * sea;

  // 左手边的远山
  const ridge = smoothstep(-54, -150, x);
  h += ridge * (34 + noise2(x * 0.018, z * 0.01) * 30);

  return h;
}

/* ------------------------------ 草的着色器 ------------------------------ */

const GRASS_VERT = /* glsl */ `
  attribute vec3 aOffset;
  attribute float aRot;
  attribute float aScale;
  attribute float aTint;
  uniform float uTime;
  uniform vec4 uTrail[12];
  uniform float uZCenter;
  uniform vec3 uFog;
  uniform float uFogNear;
  uniform float uFogFar;
  varying vec3 vColor;
  varying float vFog;

  void main() {
    vec3 p = position;
    float h = clamp(p.y, 0.0, 1.0);

    // 风
    float ph = aOffset.x * 0.31 + aOffset.z * 0.19 + uZCenter * 0.09;
    float sway = sin(uTime * 1.45 + ph) * 0.5 + sin(uTime * 2.6 + ph * 1.7) * 0.24;
    p.x += (0.14 + sway * 0.30) * h * h;

    // 被尾流压过的草
    float press = 0.0;
    vec2 wxz = vec2(aOffset.x, aOffset.z + uZCenter);
    for (int i = 0; i < 12; i++) {
      vec4 tr = uTrail[i];
      if (tr.w < 0.001) continue;
      float d = distance(wxz, tr.xy);
      press = max(press, smoothstep(2.7, 0.2, d) * tr.z);
    }
    p.y *= (1.0 - 0.9 * press);
    p.x += press * 0.5;

    float s = aScale;
    float c = cos(aRot);
    float si = sin(aRot);
    vec2 rp = vec2(p.x * c - p.z * si, p.x * si + p.z * c);
    vec3 local = vec3(aOffset.x + rp.x * s, aOffset.y + p.y * s, aOffset.z + rp.y * s);

    vec4 wp = modelMatrix * vec4(local, 1.0);
    vec4 mv = viewMatrix * wp;
    vFog = smoothstep(uFogNear, uFogFar, -mv.z);

    vec3 lowC = mix(vec3(0.045, 0.072, 0.062), vec3(0.068, 0.095, 0.075), aTint);
    vec3 tipC = mix(vec3(0.20, 0.28, 0.22), vec3(0.30, 0.35, 0.24), aTint);
    vColor = mix(lowC, tipC, h);
    vColor += vec3(0.10, 0.09, 0.055) * pow(h, 3.0);
    vColor *= 1.0 - 0.55 * press;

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

function bladeGeometry() {
  const rows = [0, 0.42, 0.74, 1];
  const half = [0.5, 0.4, 0.24, 0.02];
  const pos = [];
  for (let i = 0; i < rows.length; i++) {
    pos.push(-half[i], rows[i], 0, half[i], rows[i], 0);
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

/* 花：一张画着五瓣的小图，用点精灵画，便宜且远看像一层花毯 */
function flowerTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 48;
  const g = c.getContext('2d');
  g.translate(24, 24);
  for (let i = 0; i < 5; i++) {
    g.save();
    g.rotate((i / 5) * Math.PI * 2);
    g.fillStyle = 'rgba(255,248,232,0.94)';
    g.beginPath();
    g.ellipse(0, -11, 6.2, 10.4, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  g.fillStyle = 'rgba(255,226,160,0.95)';
  g.beginPath();
  g.arc(0, 0, 3.6, 0, Math.PI * 2);
  g.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const trailUniform = () => ({
  value: Array.from({ length: 12 }, () => new THREE.Vector4(0, 0, 0, 0)),
});

export class Land {
  constructor(scene) {
    this.chunks = [];
    this.trail = trailUniform();
    this.flower = flowerTexture();
    this.grassGeo = bladeGeometry();
    for (let k = 0; k < 3; k++) this.chunks.push(this.makeChunk(k));
    this.root = new THREE.Group();
    for (const c of this.chunks) this.root.add(c.group);
    scene.add(this.root);
    this.builtDist = -1e9;
  }

  makeChunk(k) {
    const group = new THREE.Group();

    const tGeo = new THREE.BufferGeometry();
    const verts = (SEG_X + 1) * (SEG_Z + 1);
    tGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(verts * 3), 3));
    tGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(verts * 3), 3));
    const index = [];
    for (let z = 0; z < SEG_Z; z++) {
      for (let x = 0; x < SEG_X; x++) {
        const a = z * (SEG_X + 1) + x;
        const b = a + 1;
        const c = a + SEG_X + 1;
        const d = c + 1;
        index.push(a, c, b, b, c, d);
      }
    }
    tGeo.setIndex(index);

    const terrain = new THREE.Mesh(
      tGeo,
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.96,
        metalness: 0,
        flatShading: true,
      })
    );
    terrain.frustumCulled = false;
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
    const gMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uTrail: this.trail,
        uZCenter: { value: 0 },
        uFog: { value: FOG_COLOR.clone() },
        uFogNear: { value: 90 },
        uFogFar: { value: 430 },
      },
      vertexShader: GRASS_VERT,
      fragmentShader: GRASS_FRAG,
      side: THREE.DoubleSide,
    });
    const grass = new THREE.Mesh(gGeo, gMat);
    grass.frustumCulled = false;
    group.add(grass);

    // 花
    const fGeo = new THREE.BufferGeometry();
    const fPos = new Float32Array(FLOWER_N * 3);
    const fCol = new Float32Array(FLOWER_N * 3);
    fGeo.setAttribute('position', new THREE.BufferAttribute(fPos, 3));
    fGeo.setAttribute('color', new THREE.BufferAttribute(fCol, 3));
    const flowers = new THREE.Points(
      fGeo,
      new THREE.PointsMaterial({
        size: 0.62,
        map: this.flower,
        vertexColors: true,
        transparent: true,
        alphaTest: 0.12,
        depthWrite: false,
        sizeAttenuation: true,
        fog: true,
      })
    );
    flowers.frustumCulled = false;
    group.add(flowers);

    return { k, c: NaN, group, terrain, grass, gMat, flowers, geo: tGeo, gGeo, fGeo, off, rot, scl, tint };
  }

  /** 把最近的一段飞行轨迹交给草，让它们倒伏 */
  setTrail(points) {
    const arr = this.trail.value;
    for (let i = 0; i < 12; i++) {
      const p = points[i];
      if (p) arr[i].set(p.x, p.z, p.strength, 1);
      else arr[i].set(0, 0, 0, 0);
    }
  }

  update(dist, time) {
    for (const ch of this.chunks) {
      const c = Math.floor(dist / CHUNK_LEN) * CHUNK_LEN + ch.k * CHUNK_LEN;
      if (c !== ch.c) this.build(ch, c);
      ch.group.position.z = dist - ch.c - CHUNK_LEN / 2;
      ch.gMat.uniforms.uTime.value = time;
      ch.gMat.uniforms.uZCenter.value = ch.c + CHUNK_LEN / 2;
    }
  }

  build(ch, c) {
    ch.c = c;
    const rnd = (i) => hash2(i * 1.37 + c * 0.013, i * 2.11 + 7.3);

    // 地形
    const pos = ch.geo.attributes.position.array;
    const col = ch.geo.attributes.color.array;
    const halfW = CHUNK_W / 2;
    const halfL = CHUNK_LEN / 2;
    let p = 0;
    for (let z = 0; z <= SEG_Z; z++) {
      const lz = -halfL + (z / SEG_Z) * CHUNK_LEN;
      const wz = c + CHUNK_LEN / 2 + lz;
      for (let x = 0; x <= SEG_X; x++) {
        const lx = -halfW + (x / SEG_X) * CHUNK_W;
        const wx = lx;
        const h = groundH(wx, wz);
        pos[p * 3] = lx;
        pos[p * 3 + 1] = h;
        pos[p * 3 + 2] = lz;

        // 坡越陡越秃
        const dx = groundH(wx + 2.2, wz) - groundH(wx - 2.2, wz);
        const dz = groundH(wx, wz + 2.2) - groundH(wx, wz - 2.2);
        const slope = Math.min(1, Math.hypot(dx, dz) / 6);
        const grain = noise2(wx * 0.09, wz * 0.09);

        let r;
        let g;
        let b;
        if (h > 3.4) {
          const dry = smoothstep(5.5, 13.5, h) * 0.5 + grain * 0.5;
          r = 0.085 + dry * 0.055;
          g = 0.125 + dry * 0.062;
          b = 0.095 + dry * 0.030;
          if (slope > 0.45) {
            const k = smoothstep(0.45, 1, slope);
            r = r * (1 - k) + 0.14 * k;
            g = g * (1 - k) + 0.13 * k;
            b = b * (1 - k) + 0.11 * k;
          }
        } else if (h > 0.2) {
          const k = smoothstep(0.2, 3.4, h);
          r = 0.16 * (1 - k) + 0.10 * k;
          g = 0.155 * (1 - k) + 0.13 * k;
          b = 0.14 * (1 - k) + 0.10 * k;
        } else {
          r = 0.045;
          g = 0.065;
          b = 0.075;
        }
        col[p * 3] = r;
        col[p * 3 + 1] = g;
        col[p * 3 + 2] = b;
        p++;
      }
    }
    ch.geo.attributes.position.needsUpdate = true;
    ch.geo.attributes.color.needsUpdate = true;
    ch.geo.computeVertexNormals();

    // 草：只长在草地上，陡坡和海边不长
    for (let i = 0; i < GRASS_N; i++) {
      const lx = (rnd(i) - 0.5) * CHUNK_W * 0.94;
      const lz = (rnd(i + 999) - 0.5) * CHUNK_LEN;
      const wz = c + CHUNK_LEN / 2 + lz;
      const h = groundH(lx, wz);
      const dx = groundH(lx + 2, wz) - groundH(lx - 2, wz);
      const slope = Math.min(1, Math.abs(dx) / 4);
      const ok = h > 2.6 && slope < 0.55;
      ch.off[i * 3] = lx;
      ch.off[i * 3 + 1] = h - 0.05;
      ch.off[i * 3 + 2] = lz;
      ch.rot[i] = rnd(i + 31) * Math.PI * 2;
      ch.scl[i] = ok ? 0.7 + rnd(i + 71) * 1.5 : 0;
      ch.tint[i] = rnd(i + 13);
    }
    ch.gGeo.attributes.aOffset.needsUpdate = true;
    ch.gGeo.attributes.aRot.needsUpdate = true;
    ch.gGeo.attributes.aScale.needsUpdate = true;
    ch.gGeo.attributes.aTint.needsUpdate = true;

    // 花
    const fPos = ch.fGeo.attributes.position.array;
    const fCol = ch.fGeo.attributes.color.array;
    for (let i = 0; i < FLOWER_N; i++) {
      const lx = (rnd(i + 4001) - 0.5) * CHUNK_W * 0.9;
      const lz = (rnd(i + 8001) - 0.5) * CHUNK_LEN;
      const wz = c + CHUNK_LEN / 2 + lz;
      const h = groundH(lx, wz);
      const ok = h > 3.2;
      fPos[i * 3] = lx;
      fPos[i * 3 + 1] = h + 0.28;
      fPos[i * 3 + 2] = lz;
      const t = rnd(i + 5003);
      const warm = rnd(i + 1229) > 0.86;
      const cool = rnd(i + 331) > 0.8;
      const a = ok ? 0.85 : 0;
      fCol[i * 3] = (warm ? 1.0 : cool ? 0.72 : 0.94) * a;
      fCol[i * 3 + 1] = (warm ? 0.86 : cool ? 0.82 : 0.92) * a;
      fCol[i * 3 + 2] = (warm ? 0.58 : cool ? 0.9 : 0.88) * a;
      if (t > 0.97) fCol[i * 3] *= 0.4;
    }
    ch.fGeo.attributes.position.needsUpdate = true;
    ch.fGeo.attributes.color.needsUpdate = true;
  }
}
