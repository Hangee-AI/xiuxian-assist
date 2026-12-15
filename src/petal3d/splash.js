/* 风回原 3D · 贴水飞行的浪花
 * 掠过河面时溅起一串水珠和一圈涟漪；只在离水面很近且速度够快时出。
 * 全部在渲染空间（玩家 = 原点），粒子池固定，零垃圾。
 */
import * as THREE from 'three';
import { glowTexture } from './tex.js';

const N = 220;
const RIPPLE_N = 14;

export class Splash {
  constructor(scene, river) {
    this.river = river;
    this.drops = Array.from({ length: N }, () => ({ life: 0 }));
    this.ripples = Array.from({ length: RIPPLE_N }, () => ({ life: 0 }));
    this.cursor = 0;
    this.ripCursor = 0;
    this.lastEmit = 0;

    const pos = new Float32Array(N * 3);
    const col = new Float32Array(N * 3);
    this.geo = new THREE.BufferGeometry();
    this.geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.geo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
    this.geo.setDrawRange(0, 0);
    this.mat = new THREE.ShaderMaterial({
      uniforms: {},
      vertexShader: /* glsl */ `
        attribute vec3 aColor;
        varying vec3 vC;
        void main() {
          vC = aColor;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = clamp(2.4 * 300.0 / -mv.z, 1.0, 18.0);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */ `
        varying vec3 vC;
        void main() {
          vec2 p = gl_PointCoord - 0.5;
          float d = length(p);
          if (d > 0.5) discard;
          float a = smoothstep(0.5, 0.12, d);
          gl_FragColor = vec4(vC, a * 0.85);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.points = new THREE.Points(this.geo, this.mat);
    this.points.frustumCulled = false;
    this.points.renderOrder = 5;
    scene.add(this.points);

    // 涟漪：薄薄的水平圆环，贴在水面上扩散淡出
    this.rings = [];
    const ringGeo = new THREE.RingGeometry(0.86, 1.0, 32);
    for (let i = 0; i < RIPPLE_N; i++) {
      const m = new THREE.Mesh(
        ringGeo,
        new THREE.MeshBasicMaterial({
          color: 0xd8f4f4,
          transparent: true,
          opacity: 0,
          depthWrite: false,
          side: THREE.DoubleSide,
          fog: false,
        })
      );
      m.rotation.x = -Math.PI / 2;
      m.visible = false;
      m.renderOrder = 3;
      scene.add(m);
      this.rings.push(m);
    }
  }

  /** 判断玩家是否在河面附近：到中心线的横向距离 + 高度 */
  _onRiver(x, z, y) {
    // 河中心线: t∈[0,1] → (0,-620)+(-520,1600)t
    let t = (-(x * -520) + (z + 620) * 1600) / (520 * 520 + 1600 * 1600);
    t = Math.max(0, Math.min(1, t));
    const cx = -520 * t;
    const cz = -620 + 1600 * t;
    const lateral = Math.hypot(x - cx, z - cz);
    const width = 21 + 11 * t;
    if (lateral > width) return null;
    const waterY = this.river.waterHeightAt(t);
    return y - waterY < 5.5 && y - waterY > -2 ? waterY : null;
  }

  reset() {
    for (const d of this.drops) d.life = 0;
    for (const r of this.ripples) r.life = 0;
    for (const m of this.rings) m.visible = false;
    this.geo.setDrawRange(0, 0);
  }

  update(dt, time, f, px, pz) {
    const p = f.pos;
    const waterY = this._onRiver(p.x, p.z, p.y);
    const speed = f.speed || 0;

    // 贴水高速时持续溅水
    if (waterY !== null && speed > 16 && time - this.lastEmit > 0.035) {
      this.lastEmit = time;
      const n = 3 + Math.min(5, Math.floor(speed / 16));
      for (let k = 0; k < n; k++) {
        const d = this.drops[this.cursor];
        this.cursor = (this.cursor + 1) % N;
        d.life = 0.5 + Math.random() * 0.45;
        d.max = d.life;
        // 渲染空间：玩家在原点，水珠往身后/两侧溅
        d.x = (Math.random() - 0.5) * 2.0;
        d.y = waterY - p.y + 0.1;
        d.z = (Math.random() - 0.5) * 1.5 - 1;
        d.vx = (Math.random() - 0.5) * 7 - f.fwd.x * speed * 0.08;
        d.vy = 2.5 + Math.random() * 5 + speed * 0.07;
        d.vz = (Math.random() - 0.5) * 7 - f.fwd.z * speed * 0.08;
      }
      // 涟漪落在身后一点
      const rp = this.ripples[this.ripCursor];
      this.ripCursor = (this.ripCursor + 1) % RIPPLE_N;
      rp.life = 1.1;
      rp.x = -f.fwd.x * 2.5;
      rp.z = -f.fwd.z * 2.5;
      rp.waterY = waterY - p.y;
    }

    // 更新水珠
    const pos = this.geo.attributes.position.array;
    const col = this.geo.attributes.aColor.array;
    let n = 0;
    for (const d of this.drops) {
      if (d.life <= 0) continue;
      d.life -= dt;
      if (d.life <= 0) continue;
      d.vy -= 18 * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.z += d.vz * dt;
      if (d.y < (waterY !== null ? waterY - p.y : -50)) continue;
      pos[n * 3] = d.x;
      pos[n * 3 + 1] = d.y;
      pos[n * 3 + 2] = d.z;
      const a = d.life / d.max;
      col[n * 3] = 0.72 * a;
      col[n * 3 + 1] = 0.88 * a;
      col[n * 3 + 2] = 0.96 * a;
      n++;
    }
    this.geo.setDrawRange(0, n);
    if (n) {
      this.geo.attributes.position.needsUpdate = true;
      this.geo.attributes.aColor.needsUpdate = true;
    }

    // 更新涟漪
    for (let i = 0; i < RIPPLE_N; i++) {
      const rp = this.ripples[i];
      const m = this.rings[i];
      if (rp.life <= 0) {
        m.visible = false;
        continue;
      }
      rp.life -= dt;
      const k = 1 - rp.life / 1.1;
      m.visible = true;
      m.position.set(rp.x, rp.waterY + 0.06, rp.z);
      const s = 0.5 + k * 4.5;
      m.scale.set(s, s, s);
      m.material.opacity = (1 - k) * 0.35;
    }
  }
}
