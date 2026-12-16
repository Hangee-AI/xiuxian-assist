/* 《灵墟 · 云游》特效与声音：粒子 / 碎块 / 冲击环 / 闪光 / 光柱 / 合成音。
 * 全部纯代码：Points 着色器粒子、InstancedMesh 碎块、Canvas 贴图；不加载任何外部素材。 */
import * as THREE from 'three';

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const TEX = {};
function glowTex() {
  if (TEX.glow) return TEX.glow;
  TEX.glow = canvasTex(64, 64, (g, w, h) => {
    const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    r.addColorStop(0, 'rgba(255,255,255,1)');
    r.addColorStop(0.35, 'rgba(255,255,255,0.55)');
    r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, w, h);
  });
  return TEX.glow;
}
function ringTex() {
  if (TEX.ring) return TEX.ring;
  TEX.ring = canvasTex(256, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const r = g.createRadialGradient(w / 2, h / 2, w * 0.28, w / 2, h / 2, w * 0.5);
    r.addColorStop(0, 'rgba(255,255,255,0)');
    r.addColorStop(0.72, 'rgba(255,255,255,0.12)');
    r.addColorStop(0.86, 'rgba(255,255,255,0.95)');
    r.addColorStop(0.93, 'rgba(255,255,255,0.35)');
    r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, w, h);
  });
  return TEX.ring;
}
function streakTex() {
  if (TEX.streak) return TEX.streak;
  TEX.streak = canvasTex(32, 128, (g, w, h) => {
    const r = g.createLinearGradient(0, 0, 0, h);
    r.addColorStop(0, 'rgba(255,255,255,0)');
    r.addColorStop(0.25, 'rgba(255,255,255,0.9)');
    r.addColorStop(0.7, 'rgba(255,255,255,0.55)');
    r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, w, h);
    const s = g.createLinearGradient(0, 0, w, 0);
    s.addColorStop(0, 'rgba(0,0,0,0)');
    s.addColorStop(0.5, 'rgba(0,0,0,1)');
    s.addColorStop(1, 'rgba(0,0,0,0)');
    g.globalCompositeOperation = 'destination-in';
    g.fillStyle = s; g.fillRect(0, 0, w, h);
  });
  return TEX.streak;
}

const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _s = new THREE.Vector3();
const _p = new THREE.Vector3();

export class FX {
  constructor(scene) {
    this.scene = scene;
    this.time = 0;

    /* ---------------- 粒子（Points + 自定义着色器） ---------------- */
    this.maxP = 900;
    this.parts = [];
    const pg = new THREE.BufferGeometry();
    this.pPos = new Float32Array(this.maxP * 3);
    this.pCol = new Float32Array(this.maxP * 3);
    this.pSize = new Float32Array(this.maxP);
    this.pAlpha = new Float32Array(this.maxP);
    pg.setAttribute('position', new THREE.BufferAttribute(this.pPos, 3).setUsage(THREE.DynamicDrawUsage));
    pg.setAttribute('aColor', new THREE.BufferAttribute(this.pCol, 3).setUsage(THREE.DynamicDrawUsage));
    pg.setAttribute('aSize', new THREE.BufferAttribute(this.pSize, 1).setUsage(THREE.DynamicDrawUsage));
    pg.setAttribute('aAlpha', new THREE.BufferAttribute(this.pAlpha, 1).setUsage(THREE.DynamicDrawUsage));
    pg.setDrawRange(0, 0);
    const pm = new THREE.ShaderMaterial({
      uniforms: {},
      vertexShader: `
        attribute vec3 aColor; attribute float aSize; attribute float aAlpha;
        varying vec3 vC; varying float vA;
        void main() {
          vC = aColor; vA = aAlpha;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aSize * (300.0 / max(1.0, -mv.z));
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        varying vec3 vC; varying float vA;
        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          float a = smoothstep(0.5, 0.06, d);
          gl_FragColor = vec4(vC, a * vA);
        }`,
      transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending,
    });
    this.points = new THREE.Points(pg, pm);
    this.points.frustumCulled = false;
    this.points.renderOrder = 30;
    scene.add(this.points);

    /* ---------------- 碎块（InstancedMesh） ---------------- */
    this.maxD = 150;
    this.debris = [];
    const dg = new THREE.BoxGeometry(1, 1, 1);
    const dm = new THREE.MeshStandardMaterial({ color: 0x7d867f, roughness: 0.96, metalness: 0.02, flatShading: true });
    this.dMesh = new THREE.InstancedMesh(dg, dm, this.maxD);
    this.dMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.dMesh.frustumCulled = false;
    this.dMesh.castShadow = false;
    this.dMesh.count = 0;
    scene.add(this.dMesh);

    /* ---------------- 冲击环 ---------------- */
    this.rings = [];
    const rg = new THREE.PlaneGeometry(1, 1);
    for (let i = 0; i < 8; i++) {
      const mat = new THREE.MeshBasicMaterial({ map: ringTex(), color: 0xffe6b8, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
      const mesh = new THREE.Mesh(rg, mat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.visible = false;
      mesh.renderOrder = 26;
      scene.add(mesh);
      this.rings.push({ mesh, mat, t: 0, dur: 0.5, r0: 1, r1: 8, alpha: 0.8 });
    }

    /* ---------------- 闪光 Sprite ---------------- */
    this.flashes = [];
    const fg = new THREE.SpriteMaterial({ map: glowTex(), color: 0xfff0cc, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    for (let i = 0; i < 10; i++) {
      const sp = new THREE.Sprite(fg.clone());
      sp.visible = false; sp.renderOrder = 28;
      scene.add(sp);
      this.flashes.push({ sp, t: 0, dur: 0.3, size: 6, alpha: 0.9 });
    }

    /* ---------------- 光柱 / 剑雨（billboard 长条） ---------------- */
    this.beams = [];
    const bg = new THREE.PlaneGeometry(1, 1);
    for (let i = 0; i < 18; i++) {
      const mat = new THREE.MeshBasicMaterial({ map: streakTex(), color: 0xdff6ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
      const mesh = new THREE.Mesh(bg, mat);
      mesh.visible = false; mesh.renderOrder = 27;
      scene.add(mesh);
      this.beams.push({ mesh, mat, t: 0, dur: 0.4, alpha: 0.9, w: 0.6, h: 18, vy: 0 });
    }
  }

  /* ============================ 发射接口 ============================ */
  emit(x, y, z, vx, vy, vz, o = {}) {
    if (this.parts.length >= this.maxP) return;
    const { life = 0.8, size = 6, color = [1, 1, 1], alpha = 1, grav = -7, drag = 1.2, shrink = 1 } = o;
    this.parts.push({ x, y, z, vx, vy, vz, t: 0, life, size, color, alpha, grav, drag, shrink });
  }

  burst(x, y, z, o = {}) {
    const { count = 22, speed = 9, up = 3, spread = 1, size = 5, color = [1, 0.82, 0.55], life = 0.75, grav = -8, drag = 1.6, alpha = 1, dir = null } = o;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.random());
      const sp = speed * (0.35 + Math.random() * 0.9);
      let vx = Math.cos(a) * r * sp * spread;
      let vz = Math.sin(a) * r * sp * spread;
      let vy = up * (0.3 + Math.random()) + (Math.random() - 0.3) * 3;
      if (dir) { vx += dir.x * sp; vy += dir.y * sp * 0.6; vz += dir.z * sp; }
      this.emit(x + (Math.random() - 0.5) * 0.6, y + Math.random() * 0.7, z + (Math.random() - 0.5) * 0.6, vx, vy, vz, {
        life: life * (0.6 + Math.random() * 0.8), size: size * (0.6 + Math.random() * 0.9), color,
        alpha: alpha * (0.55 + Math.random() * 0.45), grav, drag,
      });
    }
  }

  debrisAt(x, y, z, o = {}) {
    const { count = 10, speed = 8, size = 0.5, up = 7, dir = null, color = null } = o;
    for (let i = 0; i < count; i++) {
      if (this.debris.length >= this.maxD) this.debris.shift();
      const a = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.random());
      let vx = Math.cos(a) * r * speed, vz = Math.sin(a) * r * speed;
      let vy = up * (0.5 + Math.random() * 0.9);
      if (dir) { vx += dir.x * speed * 1.2; vy += dir.y * speed * 0.5; vz += dir.z * speed * 1.2; }
      this.debris.push({
        x: x + (Math.random() - 0.5) * 2.2, y: y + 0.4 + Math.random() * 0.8, z: z + (Math.random() - 0.5) * 2.2,
        vx, vy, vz,
        rx: Math.random() * 6, ry: Math.random() * 6, rz: Math.random() * 6,
        ax: (Math.random() - 0.5) * 9, ay: (Math.random() - 0.5) * 9, az: (Math.random() - 0.5) * 9,
        sx: size * (0.5 + Math.random()), sy: size * (0.35 + Math.random() * 0.7), sz: size * (0.5 + Math.random()),
        t: 0, life: 1.1 + Math.random() * 0.9,
      });
    }
  }

  ring(x, y, z, o = {}) {
    const { r0 = 1, r1 = 9, dur = 0.55, alpha = 0.85, color = 0xffe2b0 } = o;
    for (const R of this.rings) {
      if (R.mesh.visible) continue;
      R.mesh.position.set(x, y, z);
      R.mesh.scale.setScalar(r0 * 2);
      R.mat.color.set(color);
      R.t = 0; R.dur = dur; R.r0 = r0; R.r1 = r1; R.alpha = alpha;
      R.mesh.visible = true;
      return;
    }
  }

  flash(x, y, z, o = {}) {
    const { size = 7, dur = 0.28, alpha = 0.9, color = 0xfff0cc } = o;
    for (const F of this.flashes) {
      if (F.sp.visible) continue;
      F.sp.position.set(x, y, z);
      F.sp.material.color.set(color);
      F.sp.scale.setScalar(size);
      F.t = 0; F.dur = dur; F.size = size; F.alpha = alpha;
      F.sp.visible = true;
      return;
    }
  }

  beam(x, y0, y1, z, o = {}) {
    const { w = 0.55, dur = 0.35, alpha = 0.85, color = 0xdff6ff, vy = 0, x2 = null, z2 = null } = o;
    for (const B of this.beams) {
      if (B.mesh.visible) continue;
      B.mesh.position.set(x, (y0 + y1) / 2, z);
      B.mat.color.set(color);
      B.w = w; B.h = Math.abs(y1 - y0); B.t = 0; B.dur = dur; B.alpha = alpha; B.vy = vy;
      B.mesh.visible = true;
      return;
    }
  }

  /* ============================ 更新 ============================ */
  update(dt, camera) {
    this.time += dt;

    /* 粒子 */
    const ps = this.parts;
    let n = 0;
    for (let i = 0; i < ps.length; i++) {
      const p = ps[i];
      p.t += dt;
      if (p.t >= p.life) continue;
      p.vy += p.grav * dt;
      const k = Math.exp(-p.drag * dt);
      p.vx *= k; p.vz *= k;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      const u = p.t / p.life;
      const a = p.alpha * (1 - u * u) * (u < 0.12 ? u / 0.12 : 1);
      this.pPos[n * 3] = p.x; this.pPos[n * 3 + 1] = p.y; this.pPos[n * 3 + 2] = p.z;
      this.pCol[n * 3] = p.color[0]; this.pCol[n * 3 + 1] = p.color[1]; this.pCol[n * 3 + 2] = p.color[2];
      this.pSize[n] = p.size * (0.6 + 0.6 * (1 - u));
      this.pAlpha[n] = a;
      ps[n] = p;
      n++;
    }
    ps.length = n;
    const pg = this.points.geometry;
    pg.setDrawRange(0, n);
    pg.attributes.position.needsUpdate = true;
    pg.attributes.aColor.needsUpdate = true;
    pg.attributes.aSize.needsUpdate = true;
    pg.attributes.aAlpha.needsUpdate = true;

    /* 碎块 */
    const ds = this.debris;
    let dn = 0;
    for (let i = ds.length - 1; i >= 0; i--) {
      const d = ds[i];
      d.t += dt;
      d.vy -= 22 * dt;
      d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt;
      d.rx += d.ax * dt; d.ry += d.ay * dt; d.rz += d.az * dt;
      if (d.t > d.life) { ds.splice(i, 1); continue; }
    }
    for (let i = 0; i < ds.length; i++) {
      const d = ds[i];
      const k = Math.min(1, (d.life - d.t) / 0.35);
      _e.set(d.rx, d.ry, d.rz);
      _q.setFromEuler(_e);
      _s.set(d.sx * k, d.sy * k, d.sz * k);
      _p.set(d.x, Math.max(-20, d.y), d.z);
      _m.compose(_p, _q, _s);
      this.dMesh.setMatrixAt(i, _m);
      dn++;
    }
    this.dMesh.count = dn;
    this.dMesh.instanceMatrix.needsUpdate = true;

    /* 冲击环 */
    for (const R of this.rings) {
      if (!R.mesh.visible) continue;
      R.t += dt;
      const u = Math.min(1, R.t / R.dur);
      const e = 1 - (1 - u) * (1 - u);
      const r = R.r0 + (R.r1 - R.r0) * e;
      R.mesh.scale.setScalar(r * 2);
      R.mat.opacity = R.alpha * (1 - u) * (1 - u);
      if (u >= 1) R.mesh.visible = false;
    }

    /* 闪光 */
    for (const F of this.flashes) {
      if (!F.sp.visible) continue;
      F.t += dt;
      const u = Math.min(1, F.t / F.dur);
      F.sp.material.opacity = F.alpha * (1 - u) * (1 - u);
      F.sp.scale.setScalar(F.size * (0.7 + 0.7 * u));
      if (u >= 1) F.sp.visible = false;
    }

    /* 光柱（面向相机） */
    for (const B of this.beams) {
      if (!B.mesh.visible) continue;
      B.t += dt;
      const u = Math.min(1, B.t / B.dur);
      const sc = 0.75 + 0.5 * u;
      B.mesh.scale.set(B.w * sc, B.h, 1);
      B.mat.opacity = B.alpha * (1 - u) * (1 - u);
      if (camera) B.mesh.quaternion.copy(camera.quaternion);
      if (B.vy) B.mesh.position.y += B.vy * dt;
      if (u >= 1) B.mesh.visible = false;
    }
  }
}

/* ============================ 合成音 ============================ */
export class Sound {
  constructor() {
    this.ac = null;
    this.on = true;
    this.master = null;
  }
  enable() {
    if (!this.on) return;
    try {
      if (this.ac) { this.ac.resume && this.ac.resume(); return; }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ac = new AC();
      this.master = this.ac.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.ac.destination);
      const len = this.ac.sampleRate * 1.2;
      const buf = this.ac.createBuffer(1, len, this.ac.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this.noiseBuf = buf;
    } catch { /* ignore */ }
  }
  toggle() {
    this.on = !this.on;
    if (this.master) this.master.gain.value = this.on ? 0.5 : 0;
    if (this.on) this.enable();
    return this.on;
  }
  _noise({ dur = 0.3, type = 'bandpass', f0 = 800, f1 = 300, q = 0.9, gain = 0.3, delay = 0 }) {
    try {
      const ac = this.ac; if (!ac || !this.on) return;
      const t = ac.currentTime + delay;
      const src = ac.createBufferSource(); src.buffer = this.noiseBuf; src.loop = true;
      const flt = ac.createBiquadFilter(); flt.type = type; flt.Q.value = q;
      flt.frequency.setValueAtTime(f0, t);
      flt.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(gain, t + Math.min(0.04, dur * 0.2));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(flt).connect(g).connect(this.master);
      src.start(t); src.stop(t + dur + 0.05);
    } catch { /* ignore */ }
  }
  _tone({ freq = 440, freq2 = null, dur = 0.25, type = 'sine', gain = 0.2, delay = 0 }) {
    try {
      const ac = this.ac; if (!ac || !this.on) return;
      const t = ac.currentTime + delay;
      const o = ac.createOscillator(); o.type = type;
      o.frequency.setValueAtTime(freq, t);
      if (freq2) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq2), t + dur);
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(gain, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(this.master);
      o.start(t); o.stop(t + dur + 0.05);
    } catch { /* ignore */ }
  }
  slash() { this._noise({ dur: 0.22, type: 'bandpass', f0: 2600, f1: 500, q: 1.6, gain: 0.26 }); this._tone({ freq: 1800, freq2: 900, dur: 0.12, type: 'triangle', gain: 0.08 }); }
  whoosh() { this._noise({ dur: 0.34, type: 'bandpass', f0: 500, f1: 1800, q: 0.8, gain: 0.22 }); }
  clink() { this._tone({ freq: 2400, freq2: 1500, dur: 0.18, type: 'triangle', gain: 0.16 }); this._noise({ dur: 0.1, type: 'highpass', f0: 3200, f1: 4200, q: 0.5, gain: 0.12 }); }
  boom(power = 1) {
    this._noise({ dur: 0.55 + 0.3 * power, type: 'lowpass', f0: 320 + 200 * power, f1: 60, q: 0.6, gain: 0.42 + 0.15 * power });
    this._tone({ freq: 120, freq2: 34, dur: 0.55 + 0.2 * power, type: 'sine', gain: 0.32 + 0.1 * power });
    this._noise({ dur: 0.2, type: 'bandpass', f0: 1800, f1: 700, q: 0.7, gain: 0.2 });
  }
  thunder() {
    this._noise({ dur: 1.1, type: 'lowpass', f0: 900, f1: 80, q: 0.8, gain: 0.36, delay: 0.04 });
    this._tone({ freq: 70, freq2: 30, dur: 0.9, type: 'sine', gain: 0.3, delay: 0.02 });
    this._noise({ dur: 0.18, type: 'highpass', f0: 2400, f1: 1800, q: 0.5, gain: 0.2 });
  }
  splash() { this._noise({ dur: 0.5, type: 'bandpass', f0: 900, f1: 240, q: 0.7, gain: 0.3 }); this._noise({ dur: 0.22, type: 'highpass', f0: 2200, f1: 1500, q: 0.5, gain: 0.16 }); }
  dash() { this._noise({ dur: 0.4, type: 'bandpass', f0: 380, f1: 2400, q: 0.9, gain: 0.26 }); }
  seal() { this._tone({ freq: 320, freq2: 180, dur: 0.6, type: 'sine', gain: 0.22 }); this._noise({ dur: 0.5, type: 'lowpass', f0: 700, f1: 120, q: 0.7, gain: 0.3 }); }
  chime() { this._tone({ freq: 880, dur: 0.9, type: 'sine', gain: 0.12 }); this._tone({ freq: 1320, dur: 0.8, type: 'sine', gain: 0.07, delay: 0.06 }); }
}
