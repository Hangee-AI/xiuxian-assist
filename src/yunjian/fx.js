/* 灵墟山 · 3D 贴图与轻量粒子（R-22 v2 B5）
 * 全部现画在 canvas 上，不引外部素材；自 src/petal3d/tex.js 迁出所需函数并按灵墟山改造。
 */
import * as THREE from 'three';

function make(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function tex(c, { repeat = false } = {}) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
  }
  return t;
}

export function radialTexture(size = 128, inner = 'rgba(255,255,255,0.95)', mid = 'rgba(255,255,255,0.24)', midStop = 0.36) {
  const c = make(size, size);
  const g = c.getContext('2d');
  const r = size / 2;
  const grd = g.createRadialGradient(r, r, 0, r, r, r);
  grd.addColorStop(0, inner);
  grd.addColorStop(midStop, mid);
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, size, size);
  return tex(c);
}

export function glowTexture() {
  return radialTexture(128, 'rgba(255,255,255,1)', 'rgba(255,255,255,0.26)', 0.3);
}

export function moonTexture(size = 256) {
  const c = make(size, size);
  const g = c.getContext('2d');
  const r = size / 2;
  const grd = g.createRadialGradient(r, r, 0, r, r, r);
  grd.addColorStop(0, 'rgba(250,252,255,1)');
  grd.addColorStop(0.7, 'rgba(240,247,255,1)');
  grd.addColorStop(0.86, 'rgba(216,233,248,0.95)');
  grd.addColorStop(0.94, 'rgba(190,214,236,0.3)');
  grd.addColorStop(1, 'rgba(184,208,232,0)');
  g.fillStyle = grd;
  g.beginPath();
  g.arc(r, r, r, 0, Math.PI * 2);
  g.fill();
  g.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < 9; i++) {
    const a = (i * 2.399) % 6.28;
    const rr = (((i * 37) % 23) / 23) * r * 0.52;
    const x = r + Math.cos(a) * rr;
    const y = r + Math.sin(a) * rr;
    const rad = r * (0.08 + (((i * 17) % 13) / 13) * 0.14);
    const pg = g.createRadialGradient(x, y, 0, x, y, rad);
    pg.addColorStop(0, 'rgba(150,178,206,0.28)');
    pg.addColorStop(1, 'rgba(150,178,206,0)');
    g.fillStyle = pg;
    g.beginPath();
    g.arc(x, y, rad, 0, Math.PI * 2);
    g.fill();
  }
  return tex(c);
}

export function cloudTexture() {
  const w = 256;
  const h = 160;
  const c = make(w, h);
  const g = c.getContext('2d');
  const blobs = [
    [74, 96, 46],
    [120, 76, 56],
    [172, 92, 44],
    [100, 108, 50],
    [148, 112, 48],
    [206, 108, 30],
    [50, 112, 26],
  ];
  for (const [x, y, r] of blobs) {
    const grd = g.createRadialGradient(x, y, r * 0.1, x, y, r);
    grd.addColorStop(0, 'rgba(255,255,255,0.55)');
    grd.addColorStop(0.55, 'rgba(238,246,248,0.3)');
    grd.addColorStop(1, 'rgba(220,236,240,0)');
    g.fillStyle = grd;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  return tex(c);
}

/** 云海大平面：可平铺的柔云底纹。 */
export function cloudSeaTexture() {
  const s = 512;
  const c = make(s, s);
  const g = c.getContext('2d');
  g.fillStyle = '#ffffff';
  g.fillRect(0, 0, s, s);
  let seed = 17;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < 90; i++) {
    const x = rnd() * s;
    const y = rnd() * s;
    const r = 30 + rnd() * 90;
    const grd = g.createRadialGradient(x, y, 0, x, y, r);
    const a = 0.05 + rnd() * 0.11;
    grd.addColorStop(0, `rgba(255,255,255,${a})`);
    grd.addColorStop(0.6, `rgba(255,255,255,${a * 0.5})`);
    grd.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grd;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  return tex(c, { repeat: true });
}

export function beamTexture() {
  const w = 64;
  const h = 256;
  const c = make(w, h);
  const g = c.getContext('2d');
  const grd = g.createLinearGradient(0, h, 0, 0);
  grd.addColorStop(0, 'rgba(255,246,214,0.92)');
  grd.addColorStop(0.22, 'rgba(255,230,172,0.5)');
  grd.addColorStop(0.62, 'rgba(255,220,150,0.16)');
  grd.addColorStop(1, 'rgba(255,214,140,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, w, h);
  const side = g.createLinearGradient(0, 0, w, 0);
  side.addColorStop(0, 'rgba(0,0,0,1)');
  side.addColorStop(0.28, 'rgba(0,0,0,0)');
  side.addColorStop(0.72, 'rgba(0,0,0,0)');
  side.addColorStop(1, 'rgba(0,0,0,1)');
  g.globalCompositeOperation = 'destination-out';
  g.fillStyle = side;
  g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'source-over';
  return tex(c);
}

export function runeTexture() {
  const w = 240;
  const h = 620;
  const c = make(w, h);
  const g = c.getContext('2d');
  g.clearRect(0, 0, w, h);
  let seed = 7;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  g.strokeStyle = 'rgba(255,255,255,0.97)';
  g.lineWidth = 3.3;
  g.lineCap = 'round';
  g.shadowColor = 'rgba(150,215,255,0.95)';
  g.shadowBlur = 8;
  const glyph = (cx, cy, s) => {
    const n = 3 + Math.floor(rnd() * 3);
    for (let i = 0; i < n; i++) {
      const kind = Math.floor(rnd() * 3);
      const x0 = cx + (rnd() - 0.5) * s * 0.7;
      const y0 = cy + (rnd() - 0.5) * s * 0.7;
      const len = s * (0.3 + rnd() * 0.35);
      g.beginPath();
      if (kind === 0) {
        g.moveTo(cx - s * 0.3, y0);
        g.lineTo(cx + s * 0.3, y0);
      } else if (kind === 1) {
        g.moveTo(x0, cy - s * 0.3);
        g.lineTo(x0, cy + s * 0.3);
      } else {
        g.moveTo(x0 - len * 0.5, y0 - len * 0.5);
        g.lineTo(x0 + len * 0.5, y0 + len * 0.5);
      }
      g.stroke();
    }
    if (rnd() > 0.55) {
      g.beginPath();
      g.arc(cx, cy, s * 0.16, 0, Math.PI * 2);
      g.stroke();
    }
  };
  for (const cx of [72, 170]) {
    for (let i = 0; i < 7; i++) glyph(cx, 62 + i * 76, 50 + (i % 3) * 4);
  }
  g.shadowBlur = 0;
  g.globalCompositeOperation = 'destination-out';
  const fade = g.createLinearGradient(0, 0, 0, h);
  fade.addColorStop(0, 'rgba(0,0,0,0.85)');
  fade.addColorStop(0.14, 'rgba(0,0,0,0)');
  fade.addColorStop(0.86, 'rgba(0,0,0,0)');
  fade.addColorStop(1, 'rgba(0,0,0,0.9)');
  g.fillStyle = fade;
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) {
    g.fillStyle = `rgba(0,0,0,${(0.2 + rnd() * 0.5).toFixed(2)})`;
    g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 3, 1 + rnd() * 5);
  }
  g.globalCompositeOperation = 'source-over';
  return tex(c);
}

/** 三界门匾额：深木金字，程序绘制不引素材。 */
export function plaqueTexture(text, color = '#f0d08a', bg = '#151a1c') {
  const w = 512;
  const h = 192;
  const c = make(w, h);
  const g = c.getContext('2d');
  const grd = g.createLinearGradient(0, 0, 0, h);
  grd.addColorStop(0, bg);
  grd.addColorStop(0.5, '#1e2629');
  grd.addColorStop(1, bg);
  g.fillStyle = grd;
  g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(240,208,138,0.75)';
  g.lineWidth = 8;
  g.strokeRect(12, 12, w - 24, h - 24);
  g.lineWidth = 2;
  g.strokeRect(24, 24, w - 48, h - 48);
  g.fillStyle = color;
  g.font = '600 108px "Songti SC", "STSong", "Noto Serif SC", serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.shadowColor = 'rgba(0,0,0,0.8)';
  g.shadowBlur = 10;
  g.fillText(text, w / 2, h / 2 + 6);
  return tex(c);
}

/** 远山/水面用的柔雾片。 */
export function mistTexture() {
  const c = make(256, 128);
  const g = c.getContext('2d');
  g.clearRect(0, 0, 256, 128);
  for (let i = 0; i < 26; i++) {
    const x = Math.random() * 256;
    const y = 40 + Math.random() * 56;
    const r = 26 + Math.random() * 48;
    const grd = g.createRadialGradient(x, y, 0, x, y, r);
    const a = 0.06 + Math.random() * 0.12;
    grd.addColorStop(0, `rgba(255,255,255,${a})`);
    grd.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grd;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  return tex(c);
}

/** 天空渐变球贴图（夜空）。 */
export function skyTexture() {
  const w = 32;
  const h = 256;
  const c = make(w, h);
  const g = c.getContext('2d');
  const grd = g.createLinearGradient(0, 0, 0, h);
  grd.addColorStop(0, '#040810');
  grd.addColorStop(0.34, '#07111c');
  grd.addColorStop(0.55, '#0d2130');
  grd.addColorStop(0.72, '#16323c');
  grd.addColorStop(0.88, '#1a2f36');
  grd.addColorStop(1, '#0a141a');
  g.fillStyle = grd;
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 160; i++) {
    const x = Math.random() * w;
    const y = Math.random() * h * 0.62;
    const a = 0.25 + Math.random() * 0.6;
    g.fillStyle = `rgba(210,230,255,${a})`;
    g.fillRect(x, y, Math.random() < 0.15 ? 1.4 : 0.8, 0.8);
  }
  const t = tex(c);
  t.wrapS = THREE.RepeatWrapping;
  return t;
}

/** 轻量粒子池：破坏爆散 / 环境飞萤 / 落花。 */
export class Particles {
  constructor(scene, max = 420) {
    this.max = max;
    this.pos = new Float32Array(max * 3);
    this.col = new Float32Array(max * 3);
    this.size = new Float32Array(max);
    this.items = [];
    for (let i = 0; i < max; i++) this.items.push({ life: 0, max: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, r: 1, g: 1, b: 1, size: 1, grav: 0, drag: 0 });
    this.next = 0;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(this.col, 3));
    geo.setAttribute('size', new THREE.BufferAttribute(this.size, 1));
    this.geo = geo;
    const mat = new THREE.PointsMaterial({
      map: glowTexture(),
      size: 1.6,
      sizeAttenuation: true,
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    });
    this.mat = mat;
    this.points = new THREE.Points(geo, mat);
    this.points.frustumCulled = false;
    scene.add(this.points);
  }

  burst(x, y, z, rgb, n = 12, power = 4, opts = {}) {
    const [r, g, b] = rgb;
    for (let i = 0; i < n; i++) {
      const it = this.items[this.next];
      this.next = (this.next + 1) % this.max;
      const a = Math.random() * Math.PI * 2;
      const el = (Math.random() - 0.2) * 1.4;
      const sp = power * (0.4 + Math.random() * 0.8);
      it.x = x; it.y = y; it.z = z;
      it.vx = Math.cos(a) * Math.cos(el) * sp + (opts.vx || 0);
      it.vy = Math.sin(el) * sp + 1.5 + (opts.vy || 0);
      it.vz = Math.sin(a) * Math.cos(el) * sp + (opts.vz || 0);
      it.life = it.max = 0.7 + Math.random() * (opts.life || 1.1);
      it.r = r; it.g = g; it.b = b;
      it.size = 0.8 + Math.random() * 1.6;
      it.grav = opts.grav ?? -4.5;
      it.drag = opts.drag ?? 1.3;
    }
  }

  update(dt) {
    const { items, pos, col, size } = this;
    for (let i = 0; i < this.max; i++) {
      const it = items[i];
      if (it.life > 0) {
        it.life -= dt;
        it.vy += it.grav * dt;
        const d = Math.exp(-it.drag * dt);
        it.vx *= d; it.vy *= d; it.vz *= d;
        it.x += it.vx * dt; it.y += it.vy * dt; it.z += it.vz * dt;
        const k = Math.max(0, it.life / it.max);
        pos[i * 3] = it.x;
        pos[i * 3 + 1] = it.y;
        pos[i * 3 + 2] = it.z;
        col[i * 3] = it.r * k;
        col[i * 3 + 1] = it.g * k;
        col[i * 3 + 2] = it.b * k;
        size[i] = it.size * k;
      } else {
        pos[i * 3 + 1] = -9999;
        col[i * 3] = 0; col[i * 3 + 1] = 0; col[i * 3 + 2] = 0;
        size[i] = 0;
      }
    }
    this.geo.attributes.position.needsUpdate = true;
    this.geo.attributes.color.needsUpdate = true;
    this.geo.attributes.size.needsUpdate = true;
  }
}
