/* W7-C3（2026-12-18）：云游音效文件优先（SFX_FILES：技能 5 / 破坏 / 拾取 / 见闻），
 * 文件缺失或解码失败回退既有 WebAudio 合成方法；Sound.debugState() 供实测读取。 */
/* 《灵墟 · 云游》特效与声音：粒子 / 烟尘 / 碎块 / 冲击环 / 闪光 / 光柱 / 斩线 + WebAudio 合成音。
 * 全部纯代码：Points 着色器粒子、InstancedMesh 碎块、Canvas 贴图；不加载任何外部素材。 */
import * as THREE from 'three';
import { audioLevels, subscribeAudioSettings } from '../audio-bus.js';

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
const _a = new THREE.Vector3();
const _b = new THREE.Vector3();
const _d = new THREE.Vector3();
const Z_AXIS = new THREE.Vector3(0, 0, 1);

export class FX {
  constructor(scene) {
    this.scene = scene;
    this.time = 0;

    /* ---------------- 粒子（Points + 自定义着色器，additive） ---------------- */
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
          gl_PointSize = aSize * (220.0 / max(1.0, -mv.z));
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

    /* ---------------- 烟尘（Points，正常混合，偏灰） ---------------- */
    this.maxDust = 420;
    this.dusts = [];
    const dg = new THREE.BufferGeometry();
    this.dPos = new Float32Array(this.maxDust * 3);
    this.dCol = new Float32Array(this.maxDust * 3);
    this.dSize = new Float32Array(this.maxDust);
    this.dAlpha = new Float32Array(this.maxDust);
    dg.setAttribute('position', new THREE.BufferAttribute(this.dPos, 3).setUsage(THREE.DynamicDrawUsage));
    dg.setAttribute('aColor', new THREE.BufferAttribute(this.dCol, 3).setUsage(THREE.DynamicDrawUsage));
    dg.setAttribute('aSize', new THREE.BufferAttribute(this.dSize, 1).setUsage(THREE.DynamicDrawUsage));
    dg.setAttribute('aAlpha', new THREE.BufferAttribute(this.dAlpha, 1).setUsage(THREE.DynamicDrawUsage));
    dg.setDrawRange(0, 0);
    const dm2 = new THREE.ShaderMaterial({
      uniforms: { uTex: { value: glowTex() } },
      vertexShader: `
        attribute vec3 aColor; attribute float aSize; attribute float aAlpha;
        varying vec3 vC; varying float vA;
        void main() {
          vC = aColor; vA = aAlpha;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aSize * (190.0 / max(1.0, -mv.z));
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        uniform sampler2D uTex;
        varying vec3 vC; varying float vA;
        void main() {
          float a = texture2D(uTex, gl_PointCoord).a;
          gl_FragColor = vec4(vC, a * vA * 0.42);
        }`,
      transparent: true, depthWrite: false, depthTest: true, blending: THREE.NormalBlending,
    });
    this.dustPoints = new THREE.Points(dg, dm2);
    this.dustPoints.frustumCulled = false;
    this.dustPoints.renderOrder = 29;
    scene.add(this.dustPoints);

    /* ---------------- 碎块（InstancedMesh） ---------------- */
    this.maxD = 96;
    this.debris = [];
    const dgeo = new THREE.BoxGeometry(1, 1, 1);
    const dmat = new THREE.MeshStandardMaterial({ color: 0x7d867f, roughness: 0.96, metalness: 0.02, flatShading: true });
    this.dMesh = new THREE.InstancedMesh(dgeo, dmat, this.maxD);
    this.dMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.dMesh.frustumCulled = false;
    this.dMesh.castShadow = false;
    this.dMesh.count = 0;
    scene.add(this.dMesh);

    /* ---------------- 冲击环 ---------------- */
    this.rings = [];
    const rg = new THREE.PlaneGeometry(1, 1);
    for (let i = 0; i < 10; i++) {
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
    for (let i = 0; i < 12; i++) {
      const fg = new THREE.SpriteMaterial({ map: glowTex(), color: 0xfff0cc, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
      const sp = new THREE.Sprite(fg);
      sp.visible = false; sp.renderOrder = 28;
      scene.add(sp);
      this.flashes.push({ sp, t: 0, dur: 0.3, size: 6, alpha: 0.9 });
    }

    /* ---------------- 光柱 / 剑雨（billboard 长条） ---------------- */
    this.beams = [];
    const bg = new THREE.PlaneGeometry(1, 1);
    for (let i = 0; i < 26; i++) {
      const mat = new THREE.MeshBasicMaterial({ map: streakTex(), color: 0xdff6ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
      const mesh = new THREE.Mesh(bg, mat);
      mesh.visible = false; mesh.renderOrder = 27;
      scene.add(mesh);
      this.beams.push({ mesh, mat, t: 0, dur: 0.4, alpha: 0.9, w: 0.6, h: 18 });
    }

    /* ---------------- 斩线（定向光刃） ---------------- */
    this.lines = [];
    const lg = new THREE.BoxGeometry(1, 1, 1);
    for (let i = 0; i < 8; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: 0xdff6ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
      const mesh = new THREE.Mesh(lg, mat);
      mesh.visible = false; mesh.renderOrder = 27;
      scene.add(mesh);
      this.lines.push({ mesh, mat, t: 0, dur: 0.32, alpha: 0.95, w: 0.3, h: 0.3 });
    }

    /* ---------------- 剑雨实体（短剑形光片，用于七十二剑/九剑） ---------------- */
    this.rainSwords = [];
    const swordGeo = new THREE.ConeGeometry(0.16, 2.6, 4);
    swordGeo.rotateX(Math.PI);
    for (let i = 0; i < 16; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: 0xdff4ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
      const mesh = new THREE.Mesh(swordGeo, mat);
      mesh.visible = false; mesh.renderOrder = 27;
      scene.add(mesh);
      this.rainSwords.push({ mesh, mat, t: 0, dur: 0.4, alpha: 0.9 });
    }
  }

  /* ============================ 发射接口 ============================ */
  emit(x, y, z, vx, vy, vz, o = {}) {
    if (this.parts.length >= this.maxP) return;
    const { life = 0.8, size = 6, color = [1, 1, 1], alpha = 1, grav = -7, drag = 1.2 } = o;
    this.parts.push({ x, y, z, vx, vy, vz, t: 0, life, size, color, alpha, grav, drag });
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

  dustAt(x, y, z, o = {}) {
    const { count = 12, spread = 2.2, size = 14, color = [0.65, 0.61, 0.54], life = 1.6, rise = 1.4, alpha = 0.75 } = o;
    for (let i = 0; i < count; i++) {
      if (this.dusts.length >= this.maxDust) this.dusts.shift();
      const a = Math.random() * Math.PI * 2;
      const r = Math.random() * spread;
      this.dusts.push({
        x: x + Math.cos(a) * r, y: y + 0.3 + Math.random() * 0.8, z: z + Math.sin(a) * r,
        vx: Math.cos(a) * (0.5 + Math.random()) * 1.6, vy: (0.4 + Math.random()) * rise * 0.7, vz: Math.sin(a) * (0.5 + Math.random()) * 1.6,
        t: 0, life: life * (0.6 + Math.random() * 0.7), size: size * (0.55 + Math.random() * 0.8),
        color, alpha: alpha * (0.55 + Math.random() * 0.45),
      });
    }
  }

  debrisAt(x, y, z, o = {}) {
    const { count = 10, speed = 8, size = 0.5, up = 7, dir = null } = o;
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
        t: 0, life: 1.2 + Math.random() * 1.0,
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
      return true;
    }
    return false;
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
      return true;
    }
    return false;
  }

  beam(x, y0, y1, z, o = {}) {
    const { w = 0.55, dur = 0.35, alpha = 0.85, color = 0xdff6ff } = o;
    for (const B of this.beams) {
      if (B.mesh.visible) continue;
      B.mesh.position.set(x, (y0 + y1) / 2, z);
      B.mat.color.set(color);
      B.w = w; B.h = Math.abs(y1 - y0); B.t = 0; B.dur = dur; B.alpha = alpha;
      B.mesh.visible = true;
      return true;
    }
    return false;
  }

  // 定向光刃：从 a 到 b 的加色光条（斩空诀 / 剑光）
  line(a, b, o = {}) {
    const { w = 0.35, h = 0.35, dur = 0.32, alpha = 0.95, color = 0xdff6ff } = o;
    for (const L of this.lines) {
      if (L.mesh.visible) continue;
      _a.copy(a); _b.copy(b);
      // 法线中心取中点
      L.mesh.position.addVectors(_a, _b).multiplyScalar(0.5);
      _d.subVectors(_b, _a);
      const len = Math.max(0.01, _d.length());
      _d.normalize();
      L.mesh.quaternion.setFromUnitVectors(Z_AXIS, _d);
      L.mesh.scale.set(w, h, len);
      L.mat.color.set(color);
      L.t = 0; L.dur = dur; L.alpha = alpha; L.w = w; L.h = h;
      L.mesh.visible = true;
      return true;
    }
    return false;
  }

  rainSword(x, y, z, o = {}) {
    const { dur = 0.4, alpha = 0.9, color = 0xdff4ff, tilt = 0 } = o;
    for (const R of this.rainSwords) {
      if (R.mesh.visible) continue;
      R.mesh.position.set(x, y, z);
      R.mesh.rotation.set(Math.PI, 0, tilt);
      R.mesh.scale.setScalar(1);
      R.mat.color.set(color);
      R.t = 0; R.dur = dur; R.alpha = alpha;
      R.mesh.visible = true;
      return true;
    }
    return false;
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

    /* 烟尘 */
    const ds2 = this.dusts;
    let dn2 = 0;
    for (let i = 0; i < ds2.length; i++) {
      const p = ds2[i];
      p.t += dt;
      if (p.t >= p.life) continue;
      const k = Math.exp(-1.4 * dt);
      p.vx *= k; p.vz *= k;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      const u = p.t / p.life;
      const a = p.alpha * Math.sin(Math.min(1, u) * Math.PI) * (u < 0.15 ? u / 0.15 : 1);
      this.dPos[dn2 * 3] = p.x; this.dPos[dn2 * 3 + 1] = p.y; this.dPos[dn2 * 3 + 2] = p.z;
      this.dCol[dn2 * 3] = p.color[0]; this.dCol[dn2 * 3 + 1] = p.color[1]; this.dCol[dn2 * 3 + 2] = p.color[2];
      this.dSize[dn2] = p.size * (0.7 + 1.1 * u);
      this.dAlpha[dn2] = a;
      ds2[dn2] = p;
      dn2++;
    }
    ds2.length = dn2;
    const dpg = this.dustPoints.geometry;
    dpg.setDrawRange(0, dn2);
    dpg.attributes.position.needsUpdate = true;
    dpg.attributes.aColor.needsUpdate = true;
    dpg.attributes.aSize.needsUpdate = true;
    dpg.attributes.aAlpha.needsUpdate = true;

    /* 碎块 */
    const ds = this.debris;
    for (let i = ds.length - 1; i >= 0; i--) {
      const d = ds[i];
      d.t += dt;
      d.vy -= 22 * dt;
      d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt;
      d.rx += d.ax * dt; d.ry += d.ay * dt; d.rz += d.az * dt;
      if (d.t > d.life) { ds.splice(i, 1); }
    }
    let dn = 0;
    for (let i = 0; i < ds.length; i++) {
      const d = ds[i];
      const k = Math.min(1, (d.life - d.t) / 0.35);
      _e.set(d.rx, d.ry, d.rz);
      _q.setFromEuler(_e);
      _s.set(d.sx * k, d.sy * k, d.sz * k);
      _p.set(d.x, Math.max(-20, d.y), d.z);
      _m.compose(_p, _q, _s);
      this.dMesh.setMatrixAt(dn, _m);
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
      if (u >= 1) B.mesh.visible = false;
    }

    /* 斩线 */
    for (const L of this.lines) {
      if (!L.mesh.visible) continue;
      L.t += dt;
      const u = Math.min(1, L.t / L.dur);
      const k = 1 - u;
      L.mat.opacity = L.alpha * k * k;
      L.mesh.scale.x = L.w * (0.5 + 0.8 * k);
      L.mesh.scale.y = L.h * (0.5 + 0.8 * k);
      if (u >= 1) L.mesh.visible = false;
    }

    /* 剑雨实体 */
    for (const R of this.rainSwords) {
      if (!R.mesh.visible) continue;
      R.t += dt;
      const u = Math.min(1, R.t / R.dur);
      R.mat.opacity = R.alpha * (1 - u) * (1 - u);
      R.mesh.position.y -= dt * 34;
      if (u >= 1) R.mesh.visible = false;
    }
  }
}

/* ============================ 合成音 ============================ */
/* W7-C3：云游关键音效文件（统一 −16 LUFS）。缺失/解码失败时回退到下面的合成方法。 */
const SFX_FILES = {
  yj_nine: './assets/voice/sfx/sfx-yj-nine.ogg',
  yj_slash: './assets/voice/sfx/sfx-yj-slash.ogg',
  yj_rain: './assets/voice/sfx/sfx-yj-rain.ogg',
  yj_seal: './assets/voice/sfx/sfx-yj-seal.ogg',
  yj_allsword: './assets/voice/sfx/sfx-yj-allsword.ogg',
  yj_break: './assets/voice/sfx/sfx-yj-break.ogg',
  yj_pickup: './assets/voice/sfx/sfx-yj-pickup.ogg',
  yj_insight: './assets/voice/sfx/sfx-yj-insight.ogg',
};

export class Sound {
  constructor() {
    this.ac = null;
    this.on = true;
    this.master = null;
    this.noiseBuf = null;
    this._unsub = null;
    this.buffers = new Map();
    this.loading = new Set();
    this.failed = new Set();
    this.last = null;
  }
  /* 统一走全局音量/静音：0.5 是本页音色 trim，再乘 audioLevels().sfx。 */
  _applyGain() {
    if (!this.master) return;
    this.master.gain.value = this.on ? 0.5 * audioLevels().sfx : 0;
  }
  enable() {
    if (!this.on) return;
    try {
      if (this.ac) {
        if (this.ac.state === 'suspended' && this.ac.resume) this.ac.resume();
        this._applyGain();
        return;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ac = new AC();
      this.master = this.ac.createGain();
      this.master.gain.value = 0.5 * audioLevels().sfx;
      this.master.connect(this.ac.destination);
      this._unsub = subscribeAudioSettings(() => this._applyGain());
      const len = Math.floor(this.ac.sampleRate * 1.2);
      const buf = this.ac.createBuffer(1, len, this.ac.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this.noiseBuf = buf;
      for (const k of Object.keys(SFX_FILES)) this._loadFile(k);
    } catch { /* ignore */ }
  }
  _loadFile(key) {
    const src = SFX_FILES[key];
    if (!this.ac || !src || this.buffers.has(key) || this.loading.has(key) || this.failed.has(key)) return;
    if (typeof fetch !== 'function') { this.failed.add(key); return; }
    this.loading.add(key);
    fetch(src, { cache: 'force-cache' })
      .then((r) => { if (!r.ok) throw new Error('http ' + r.status); return r.arrayBuffer(); })
      .then((ab) => new Promise((resolve, reject) => {
        try {
          const p = this.ac.decodeAudioData(ab, resolve, reject);
          if (p && p.then) p.then(resolve, reject);
        } catch (e) { reject(e); }
      }))
      .then((buf) => { this.buffers.set(key, buf); })
      .catch(() => { this.failed.add(key); })
      .finally(() => { this.loading.delete(key); });
  }
  _playFile(key) {
    const buf = this.buffers.get(key);
    if (!buf) { this._loadFile(key); return false; }
    try {
      const t = this.ac.currentTime;
      const src = this.ac.createBufferSource();
      src.buffer = buf;
      const g = this.ac.createGain();
      g.gain.value = 1;
      src.connect(g).connect(this.master);
      src.start(t);
      src.stop(t + buf.duration + 0.02);
      this.last = key;
      return true;
    } catch { return false; }
  }
  debugState() {
    return {
      on: this.on,
      context: this.ac ? this.ac.state : 'none',
      loaded: [...this.buffers.keys()],
      failed: [...this.failed],
      loading: [...this.loading],
      last: this.last,
    };
  }
  toggle() {
    this.on = !this.on;
    this._applyGain();
    if (this.on) this.enable();
    return this.on;
  }
  _noise({ dur = 0.3, type = 'bandpass', f0 = 800, f1 = 300, q = 0.9, gain = 0.3, delay = 0 }) {
    try {
      const ac = this.ac; if (!ac || !this.on || !this.noiseBuf) return;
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
  /* W7-C3：每个技能只出一条声（文件优先，缺失回退到对应合成）。 */
  skill(id) {
    const key = 'yj_' + id;
    if (this._playFile(key)) return;
    this.last = 'fallback:' + key;
    if (id === 'nine') this.slash();
    else if (id === 'slash') this.slash();
    else if (id === 'rain') this.rain();
    else if (id === 'seal') this.seal();
    else if (id === 'allsword') this.thunder();
  }
  breakObj(big = false) {
    if (this._playFile('yj_break')) return;
    this.last = 'fallback:yj_break';
    this.boom(big ? 1.1 : 0.35);
  }
  pickup() {
    if (this._playFile('yj_pickup')) return;
    this.last = 'fallback:yj_pickup';
    this.collect();
  }
  insight() {
    if (this._playFile('yj_insight')) return;
    this.last = 'fallback:yj_insight';
    this.chime();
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
  collect() { this.chime(); this._tone({ freq: 660, dur: 0.7, type: 'triangle', gain: 0.09, delay: 0.04 }); this._tone({ freq: 1760, dur: 0.5, type: 'sine', gain: 0.05, delay: 0.12 }); }
  rain() {
    for (let i = 0; i < 4; i++) {
      this._noise({ dur: 0.12, type: 'highpass', f0: 2600 + i * 300, f1: 1400, q: 0.6, gain: 0.14, delay: 0.04 + i * 0.13 });
      this._tone({ freq: 1900 + i * 220, freq2: 1100, dur: 0.09, type: 'triangle', gain: 0.06, delay: 0.05 + i * 0.13 });
    }
  }
  land() { this._tone({ freq: 196, freq2: 98, dur: 1.2, type: 'sine', gain: 0.16 }); this._tone({ freq: 293.66, dur: 1.4, type: 'sine', gain: 0.08, delay: 0.08 }); this._noise({ dur: 0.8, type: 'lowpass', f0: 500, f1: 90, q: 0.5, gain: 0.16 }); }
}
