/* 风回原 3D · 剑气尾带
 * 一串历史轨迹点展开成十字两条 ribbon（水平 + 竖直），青白亮芯，
 * 越老越宽越淡，再拧一点螺旋——像剑光在空气里留下的涡。
 * 几何每帧重建，容量固定，不产生垃圾。
 */
import * as THREE from 'three';

const N = 64; // 最多存的历史点
const LIFE = 2.1; // 一点的寿命（秒）
const HIT_LIFE = 0.14; // 命中刀光寿命：120–160ms 取中段

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const smoothstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const DAY_A = new THREE.Color(0x1f66c8);
const DAY_B = new THREE.Color(0xdcf3ff);
const DUSK_A = new THREE.Color(0xb06a3a);
const DUSK_B = new THREE.Color(0xffe0b0);
const HIT_A = new THREE.Color(0xe9f7ff); // 青白
const HIT_B = new THREE.Color(0xffd79a); // 冷金

const TRAIL_VERT = /* glsl */ `
  attribute vec2 aInfo; // across(-1..1), fade
  varying vec2 vInfo;
  void main() {
    vInfo = aInfo;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const TRAIL_FRAG = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uDim;
  varying vec2 vInfo;
  void main() {
    float a = 1.0 - abs(vInfo.x);
    float core = a * a;
    float glow = vInfo.y * (0.35 + 0.85 * core);
    vec3 col = mix(uColorA, uColorB, core);
    gl_FragColor = vec4(col * glow * 2.0 * uDim, 1.0);
  }
`;

// 命中刀光：一道 150° 的月牙弧，面朝相机，寿命 140ms
const HIT_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const HIT_FRAG = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uFade;
  uniform float uLife;
  uniform float uIntensity;
  varying vec2 vUv;
  void main() {
    float edge = smoothstep(0.0, 0.22, vUv.y) * (1.0 - smoothstep(0.72, 1.0, vUv.y));
    float ends = smoothstep(0.0, 0.10, vUv.x) * (1.0 - smoothstep(0.90, 1.0, vUv.x));
    float a = edge * ends * uFade * uIntensity;
    // 青白 → 冷金：寿命尾段转暖，外缘更暖
    vec3 col = mix(uColorA, uColorB, clamp(uLife * 1.15 + vUv.y * 0.35, 0.0, 1.0));
    col = mix(col, vec3(1.0), smoothstep(0.55, 0.95, vUv.y) * 0.4);
    gl_FragColor = vec4(col * a, a);
  }
`;

function hitArcGeometry(inner = 0.62, outer = 1.0, span = 2.6, seg = 28) {
  const pos = [];
  const uv = [];
  const idx = [];
  for (let i = 0; i <= seg; i++) {
    const t = i / seg;
    const a = -span / 2 + t * span;
    for (let r = 0; r < 2; r++) {
      const rad = r === 0 ? inner : outer;
      pos.push(Math.sin(a) * rad, Math.cos(a) * rad, 0);
      uv.push(t, r);
    }
  }
  for (let i = 0; i < seg; i++) {
    const a = i * 2;
    idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

export class SwordTrail {
  constructor(scene, camera) {
    this.camera = camera || null;
    this.pts = []; // 末尾最新：{x, y, z, t, dx, dy, dz, s}
    this.geo = new THREE.BufferGeometry();
    this.posArr = new Float32Array(N * 6 * 3);
    this.infoArr = new Float32Array(N * 6 * 2);
    const idx = [];
    for (let i = 0; i < N - 1; i++) {
      const a = i * 6;
      const b = (i + 1) * 6;
      // 水平(0/1) / 竖直(2/3) / 对角(4/5) 三条镜像 ribbon，哪个角度都有厚度
      for (const o of [0, 2, 4]) {
        idx.push(a + o, b + o, a + o + 1, a + o + 1, b + o, b + o + 1);
      }
    }
    this.geo.setAttribute('position', new THREE.BufferAttribute(this.posArr, 3));
    this.geo.setAttribute('aInfo', new THREE.BufferAttribute(this.infoArr, 2));
    this.geo.setIndex(idx);
    this.geo.setDrawRange(0, 0);
    this.mat = new THREE.ShaderMaterial({
      uniforms: {
        uColorA: { value: new THREE.Color(0x1f66c8) },
        uColorB: { value: new THREE.Color(0xdcf3ff) },
        uDim: { value: 1.0 },
      },
      vertexShader: TRAIL_VERT,
      fragmentShader: TRAIL_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    this.mesh = new THREE.Mesh(this.geo, this.mat);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 4;
    scene.add(this.mesh);

    // 命中刀光层：独立 mesh，和尾带互不影响
    this.arcMat = new THREE.ShaderMaterial({
      uniforms: {
        uColorA: { value: HIT_A.clone() },
        uColorB: { value: HIT_B.clone() },
        uFade: { value: 0 },
        uLife: { value: 0 },
        uIntensity: { value: 1.7 },
      },
      vertexShader: HIT_VERT,
      fragmentShader: HIT_FRAG,
      transparent: true,
      depthWrite: false,
      depthTest: true,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      fog: false,
    });
    this.arc = new THREE.Mesh(hitArcGeometry(), this.arcMat);
    this.arc.visible = false;
    this.arc.frustumCulled = false;
    this.arc.renderOrder = 6;
    scene.add(this.arc);
    this.hitPending = false;
    this.hitT = -1;

    this._right = new THREE.Vector3();
    this._up2 = new THREE.Vector3();
    this._diag = new THREE.Vector3();
    this._up = new THREE.Vector3(0, 1, 0);
    this._dir = new THREE.Vector3();
    this._c = new THREE.Vector3();
    this._tmp = new THREE.Vector3();
  }

  reset() {
    this.pts.length = 0;
    this.geo.setDrawRange(0, 0);
    this.hitPending = false;
    this.hitT = -1;
    this.arc.visible = false;
    this.mat.uniforms.uDim.value = 1;
  }

  /** 命中帧调用：下一帧 update 同帧点亮刀光，峰值不晚于命中。 */
  hit() {
    this.hitPending = true;
  }

  /** 晨昏染剑光：白日青白，金霞转暖，别在暖色画面里杵一块冰。 */
  setDusk(k) {
    this.mat.uniforms.uColorA.value.copy(DAY_A).lerp(DUSK_A, k);
    this.mat.uniforms.uColorB.value.copy(DAY_B).lerp(DUSK_B, k);
  }

  update(dt, time, f, px, pz) {
    // 命中帧请求：同一次 update 里点亮，峰值与命中同帧
    if (this.hitPending) {
      this.hitT = time;
      this.hitPending = false;
    }
    this.updateHitArc(time, f);
    const p = f.pos;
    const hx = p.x;
    const hy = p.y - 0.14;
    const hz = p.z;
    const s =
      0.42 + 0.58 * clamp((f.speed - 10) / 44, 0, 1) + f.boosting * 0.36 + f.low * 0.2 + (f.boostKick || 0) * 0.4;

    const anchor = this.pts[this.pts.length - 1];
    if (!anchor || Math.hypot(hx - anchor.x, hz - anchor.z) > 0.5) {
      this.pts.push({
        x: hx,
        y: hy,
        z: hz,
        t: time,
        dx: f.fwd.x,
        dy: f.fwd.y,
        dz: f.fwd.z,
        s,
      });
    } else {
      // 没走够距离：最新一点始终贴着人
      const last = this.pts[this.pts.length - 1];
      last.x = hx;
      last.y = hy;
      last.z = hz;
      last.t = time;
      last.dx = f.fwd.x;
      last.dy = f.fwd.y;
      last.dz = f.fwd.z;
      last.s = s;
    }
    while (this.pts.length && time - this.pts[0].t > LIFE) this.pts.shift();
    if (this.pts.length > N) this.pts.splice(0, this.pts.length - N);

    const n = this.pts.length;
    if (n < 2) {
      this.geo.setDrawRange(0, 0);
      return;
    }

    const P = this.posArr;
    const I = this.infoArr;
    for (let i = 0; i < n; i++) {
      const q = this.pts[i];
      const life = clamp((time - q.t) / LIFE, 0, 1);
      // 尾迹不能贴到相机跟前：老板的 ribbon 会穿到镜头后并被透视放大，
      // 只画「离玩家 12m 之外、但又不太老」的一段，做成剑后的一道短光
      const d = Math.hypot(q.x - p.x, q.z - p.z);
      const gate = clamp((d - 11) / 8, 0, 1) * (1 - smoothstep(46, 62, d));
      const fade = Math.pow(1 - life, 1.7) * q.s * gate;
      const width = 0.16 + life * 0.6;

      this._dir.set(q.dx, q.dy, q.dz);
      if (this._dir.lengthSq() < 1e-6) this._dir.set(0, 0, 1);
      this._dir.normalize();
      this._right.crossVectors(this._dir, this._up).normalize();
      this._up2.crossVectors(this._right, this._dir).normalize();

      // 涡：尾迹绕着航线拧
      const ph = life * 13.0 - time * 7.0;
      const sw = Math.sin(ph) * life * 0.85;
      const swu = Math.cos(ph * 0.85) * life * 0.55;
      this._tmp.set(q.x - px, q.y, q.z - pz);
      this._c
        .copy(this._right)
        .multiplyScalar(sw)
        .addScaledVector(this._up2, swu)
        .add(this._tmp);

      const base = i * 6;
      // 水平 ribbon
      this.put(P, I, base, this._c, this._right, width, fade);
      // 竖直 ribbon（窄一点，正面看是竖着的光）
      this.put(P, I, base + 2, this._c, this._up2, width * 0.6, fade);
      // 对角 ribbon
      this._diag.copy(this._right).add(this._up2).normalize();
      this.put(P, I, base + 4, this._c, this._diag, width * 0.75, fade);
    }
    this.geo.attributes.position.needsUpdate = true;
    this.geo.attributes.aInfo.needsUpdate = true;
    this.geo.setDrawRange(0, (n - 1) * 12);
  }

  /** 短时命中刀光：140ms，峰值在命中帧，青白 → 冷金。 */
  updateHitArc(time, f) {
    if (this.hitT < 0) {
      if (this.arc.visible) this.arc.visible = false;
      this.mat.uniforms.uDim.value = 1;
      return;
    }
    const life = (time - this.hitT) / HIT_LIFE;
    if (life >= 1) {
      this.hitT = -1;
      this.arc.visible = false;
      this.arcMat.uniforms.uFade.value = 0;
      this.mat.uniforms.uDim.value = 1;
      return;
    }
    const k = clamp(life, 0, 1);
    this.arc.visible = true;
    const u = this.arcMat.uniforms;
    const fadeStart = (HIT_LIFE - 0.08) / HIT_LIFE;
    u.uFade.value = 1 - smoothstep(fadeStart, 1, k); // 前 60ms 保持，末 80ms 消退
    u.uLife.value = k;
    // 贴着人物胸口的短弧，峰值约 1.4m 半径，别做成光环
    this.arc.position.set(0, f.pos.y + 0.15, 0);
    this.arc.scale.setScalar(0.95 + k * 0.45);
    if (this.camera) {
      this.arc.quaternion.copy(this.camera.quaternion);
      this.arc.rotateZ(-0.5 + k * 0.35);
    }
    // 刀光在场时尾带压暗，保证主次
    this.mat.uniforms.uDim.value = 0.42;
  }

  put(P, I, i, c, side, width, fade) {
    const x = side.x * width;
    const y = side.y * width;
    const z = side.z * width;
    P[i * 3] = c.x + x;
    P[i * 3 + 1] = c.y + y;
    P[i * 3 + 2] = c.z + z;
    I[i * 2] = 1;
    I[i * 2 + 1] = fade;
    P[(i + 1) * 3] = c.x - x;
    P[(i + 1) * 3 + 1] = c.y - y;
    P[(i + 1) * 3 + 2] = c.z - z;
    I[(i + 1) * 2] = -1;
    I[(i + 1) * 2 + 1] = fade;
  }
}
