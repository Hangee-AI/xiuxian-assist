/* 风回原 3D · 贴图
 * 全部现画在 canvas 上，不外加素材。
 * 花瓣、花、云、纸、灯窗、光柱，够用就好。
 */
import * as THREE from 'three';

function make(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function tex(c) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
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

/** 月盘：带几片浅月海，别只是一个白点 */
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
    const rr = ((i * 37) % 23) / 23 * r * 0.52;
    const x = r + Math.cos(a) * rr;
    const y = r + Math.sin(a) * rr;
    const rad = r * (0.08 + ((i * 17) % 13) / 13 * 0.14);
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

/** 一枚花瓣：白底，留给顶点色去染 */
export function petalTexture() {
  const s = 64;
  const c = make(s, s);
  const g = c.getContext('2d');
  g.translate(s / 2, s / 2);
  const grd = g.createLinearGradient(0, -28, 0, 14);
  grd.addColorStop(0, 'rgba(255,255,255,0.98)');
  grd.addColorStop(0.58, 'rgba(255,250,246,0.94)');
  grd.addColorStop(1, 'rgba(255,238,232,0.5)');
  g.fillStyle = grd;
  g.beginPath();
  g.moveTo(0, 12);
  g.bezierCurveTo(19, -2, 14, -26, 0, -28);
  g.bezierCurveTo(-14, -26, -19, -2, 0, 12);
  g.closePath();
  g.fill();
  g.strokeStyle = 'rgba(206,178,170,0.32)';
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(0, 8);
  g.lineTo(0, -22);
  g.stroke();
  return tex(c);
}

/** 六瓣小花，点精灵用 */
export function flowerTexture() {
  const s = 96;
  const c = make(s, s);
  const g = c.getContext('2d');
  g.translate(s / 2, s / 2);
  for (let i = 0; i < 6; i++) {
    g.save();
    g.rotate((i / 6) * Math.PI * 2);
    const grd = g.createRadialGradient(0, -20, 2, 0, -20, 22);
    grd.addColorStop(0, 'rgba(255,255,255,0.98)');
    grd.addColorStop(1, 'rgba(255,255,255,0.5)');
    g.fillStyle = grd;
    g.beginPath();
    g.ellipse(0, -19, 8.6, 16.5, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  g.fillStyle = 'rgba(255,232,170,0.95)';
  g.beginPath();
  g.arc(0, 0, 5.2, 0, Math.PI * 2);
  g.fill();
  return tex(c);
}

/** 一团云：几个软圆叠起来，避免纯圆的塑料感 */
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

/** 风物光柱：下亮上淡 */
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
  // 两侧压淡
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

/** 一页被风托住的手札 */
export function paperTexture() {
  const w = 128;
  const h = 168;
  const c = make(w, h);
  const g = c.getContext('2d');
  const grd = g.createLinearGradient(0, 0, w, h);
  grd.addColorStop(0, 'rgba(246,238,218,0.97)');
  grd.addColorStop(0.55, 'rgba(232,222,198,0.96)');
  grd.addColorStop(1, 'rgba(208,196,170,0.94)');
  g.fillStyle = grd;
  g.fillRect(0, 0, w, h);
  // 纸边不齐
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 12; i++) {
    const y = (i / 12) * h;
    g.beginPath();
    g.arc(-2 + Math.sin(i * 2.3) * 3, y, 4 + (i % 3), 0, Math.PI * 2);
    g.fill();
  }
  g.globalCompositeOperation = 'source-over';
  // 竖排的几行字
  g.strokeStyle = 'rgba(62,52,42,0.34)';
  g.lineWidth = 1;
  for (let i = 0; i < 5; i++) {
    const x = w - 26 - i * 17;
    for (let j = 0; j < 6; j++) {
      const y = 26 + j * 18 + (i % 2) * 4;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x, y + 9);
      g.stroke();
    }
  }
  // 朱印
  g.fillStyle = 'rgba(172,64,52,0.62)';
  g.fillRect(20, h - 38, 22, 22);
  g.strokeStyle = 'rgba(246,232,206,0.8)';
  g.lineWidth = 1;
  g.strokeRect(23, h - 35, 16, 16);
  return tex(c);
}

/** 灯窗：暖黄纸窗，带格 */
export function lanternTexture() {
  const s = 128;
  const c = make(s, s);
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(s / 2, s / 2, 4, s / 2, s / 2, s * 0.66);
  grd.addColorStop(0, 'rgba(255,236,186,1)');
  grd.addColorStop(0.55, 'rgba(255,196,120,0.92)');
  grd.addColorStop(1, 'rgba(148,92,52,0.85)');
  g.fillStyle = grd;
  g.fillRect(0, 0, s, s);
  g.strokeStyle = 'rgba(74,52,34,0.55)';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(s / 2, 0);
  g.lineTo(s / 2, s);
  g.moveTo(0, s / 2);
  g.lineTo(s, s / 2);
  g.stroke();
  g.lineWidth = 6;
  g.strokeStyle = 'rgba(74,52,34,0.5)';
  g.strokeRect(0, 0, s, s);
  return tex(c);
}

/** 剑冢残碑上的符文：两列竖排的冷蓝铭刻，白底留给材质染色 */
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
    for (let i = 0; i < 7; i++) {
      glyph(cx, 62 + i * 76, 50 + (i % 3) * 4);
    }
  }
  // 上下一点磨损，别让符文像刚刻上去的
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

/** 剑冢地面：焦土、裂纹和被剑气犁过的划痕，铺一张会随地形起伏的贴花 */
export function scarTexture() {
  const s = 512;
  const c = make(s, s);
  const g = c.getContext('2d');
  g.clearRect(0, 0, s, s);
  const r = s / 2;
  const grd = g.createRadialGradient(r, r, 0, r, r, r);
  grd.addColorStop(0, 'rgba(10,13,15,0.94)');
  grd.addColorStop(0.3, 'rgba(12,15,17,0.8)');
  grd.addColorStop(0.55, 'rgba(14,17,19,0.42)');
  grd.addColorStop(0.8, 'rgba(16,19,21,0.14)');
  grd.addColorStop(1, 'rgba(18,20,22,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, s, s);

  let seed = 3;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  // 灰烬斑：把规整的圆边打碎
  for (let i = 0; i < 120; i++) {
    const a = rnd() * Math.PI * 2;
    const d = Math.pow(rnd(), 0.7) * r * 0.82;
    const x = r + Math.cos(a) * d;
    const y = r + Math.sin(a) * d;
    const rad = 6 + rnd() * 34;
    const bg = g.createRadialGradient(x, y, 0, x, y, rad);
    bg.addColorStop(0, `rgba(8,10,12,${(0.05 + rnd() * 0.1).toFixed(3)})`);
    bg.addColorStop(1, 'rgba(8,10,12,0)');
    g.fillStyle = bg;
    g.beginPath();
    g.arc(x, y, rad, 0, Math.PI * 2);
    g.fill();
  }
  // 放射裂纹：从碑座往外撕开，短而碎
  g.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const a = rnd() * Math.PI * 2;
    let x = r + Math.cos(a) * (10 + rnd() * 24);
    let y = r + Math.sin(a) * (10 + rnd() * 24);
    g.beginPath();
    g.moveTo(x, y);
    g.strokeStyle = `rgba(3,5,7,${(0.35 + rnd() * 0.35).toFixed(2)})`;
    g.lineWidth = 1.2 + rnd() * 2.6;
    let ang = a;
    const segs = 4 + Math.floor(rnd() * 6);
    for (let j = 0; j < segs; j++) {
      ang += (rnd() - 0.5) * 0.9;
      const len = 14 + rnd() * 26;
      x += Math.cos(ang) * len;
      y += Math.sin(ang) * len;
      g.lineTo(x, y);
    }
    g.stroke();
  }
  // 几道短促的剑气切痕
  for (let i = 0; i < 12; i++) {
    const a = rnd() * Math.PI * 2;
    const d = 30 + rnd() * 120;
    const len = 40 + rnd() * 90;
    const x0 = r + Math.cos(a) * d;
    const y0 = r + Math.sin(a) * d;
    g.beginPath();
    g.moveTo(x0, y0);
    g.lineTo(x0 + Math.cos(a) * len, y0 + Math.sin(a) * len);
    g.strokeStyle = `rgba(5,7,9,${(0.25 + rnd() * 0.3).toFixed(2)})`;
    g.lineWidth = 1.5 + rnd() * 2;
    g.stroke();
  }
  // 断裂的焦痕圈
  g.lineWidth = 7;
  for (let i = 0; i < 5; i++) {
    const a0 = rnd() * Math.PI * 2;
    g.strokeStyle = `rgba(9,11,13,${(0.2 + rnd() * 0.25).toFixed(2)})`;
    g.beginPath();
    g.arc(r, r, r * (0.56 + rnd() * 0.18), a0, a0 + 0.5 + rnd() * 1.1);
    g.stroke();
  }
  return tex(c);
}

/** 渡劫台顶面：焦黑的雷击裂纹，缝里透出一点金色余烬 */
export function tribTexture() {
  const s = 512;
  const c = make(s, s);
  const g = c.getContext('2d');
  g.clearRect(0, 0, s, s);
  const r = s / 2;

  const grd = g.createRadialGradient(r, r, 0, r, r, r);
  grd.addColorStop(0, 'rgba(9,10,12,0.72)');
  grd.addColorStop(0.5, 'rgba(12,13,15,0.5)');
  grd.addColorStop(0.82, 'rgba(14,15,17,0.2)');
  grd.addColorStop(1, 'rgba(16,17,19,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, s, s);

  let seed = 19;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };

  // 雷裂纹：黑缝 + 缝内一线金
  const crack = (a, len, width) => {
    let x = r + Math.cos(a) * (8 + rnd() * 18);
    let y = r + Math.sin(a) * (8 + rnd() * 18);
    const pts = [[x, y]];
    let ang = a;
    let left = len;
    while (left > 0) {
      ang += (rnd() - 0.5) * 1.1;
      const step = 16 + rnd() * 30;
      x += Math.cos(ang) * step;
      y += Math.sin(ang) * step;
      pts.push([x, y]);
      left -= step;
    }
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    g.strokeStyle = 'rgba(4,4,5,0.92)';
    g.lineWidth = width;
    g.stroke();
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    g.strokeStyle = 'rgba(255,150,58,0.55)';
    g.lineWidth = Math.max(1, width * 0.3);
    g.shadowColor = 'rgba(255,140,50,0.9)';
    g.shadowBlur = 7;
    g.stroke();
    g.shadowBlur = 0;
  };

  for (let i = 0; i < 14; i++) crack(rnd() * Math.PI * 2, 130 + rnd() * 150, 2.5 + rnd() * 3);
  for (let i = 0; i < 6; i++) crack(rnd() * Math.PI * 2, 70 + rnd() * 70, 1.4 + rnd() * 1.6);

  // 外圈焦黑环
  g.strokeStyle = 'rgba(5,5,6,0.5)';
  g.lineWidth = 16;
  g.beginPath();
  g.arc(r, r, r * 0.74, 0, Math.PI * 2);
  g.stroke();
  g.strokeStyle = 'rgba(255,140,52,0.18)';
  g.lineWidth = 3;
  g.beginPath();
  g.arc(r, r, r * 0.74, 0, Math.PI * 2);
  g.stroke();

  // 灰烬颗粒
  for (let i = 0; i < 220; i++) {
    const a = rnd() * Math.PI * 2;
    const d = Math.pow(rnd(), 0.6) * r * 0.9;
    g.fillStyle = `rgba(6,6,7,${(0.15 + rnd() * 0.4).toFixed(2)})`;
    g.fillRect(r + Math.cos(a) * d, r + Math.sin(a) * d, 1 + rnd() * 2.5, 1 + rnd() * 2.5);
  }
  return tex(c);
}

/** 松树卡片贴图：白底剪影，留给实例色去染。中远景 LOD 用。 */
export function pineCardTexture() {
  const w = 160;
  const h = 256;
  const c = make(w, h);
  const g = c.getContext('2d');
  g.clearRect(0, 0, w, h);
  const cx = w / 2;
  const R = (i) => {
    const v = Math.sin(i * 127.1 + 311.7) * 43758.5453;
    return v - Math.floor(v);
  };

  // 主干：微微歪着，近地更粗
  g.strokeStyle = 'rgba(186,176,156,0.96)';
  g.lineCap = 'round';
  g.lineWidth = 7;
  g.beginPath();
  g.moveTo(cx - 3, 252);
  g.lineTo(cx + 2, 150);
  g.stroke();
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(cx + 2, 154);
  g.lineTo(cx + 4, 44);
  g.stroke();

  // 六层枝团：每层两三块错开的扁枝盘，层与层之间只留细缝
  for (let i = 5; i >= 0; i--) {
    const y = 192 - i * 25;
    const half = 42 - i * 5.4 + R(i * 3) * 5;
    const lean = (R(i * 5 + 1) - 0.5) * 8;
    const lobes = 2 + (i % 2);
    const base = 234 - i * 5;
    for (let k = 0; k < lobes; k++) {
      const f = lobes === 1 ? 0 : -0.62 + (1.24 * k) / (lobes - 1);
      const lx = cx + lean + f * half * 0.58;
      const lw = half * (0.4 + R(i * 11 + k) * 0.2);
      const ly = y + (R(i * 13 + k) - 0.5) * 8;
      g.fillStyle = `rgba(${base},${base + 7},${base - 9},0.96)`;
      g.beginPath();
      g.moveTo(lx - lw, ly + 1);
      g.quadraticCurveTo(lx - lw * 0.64, ly - 11 - R(i * 17 + k) * 4, lx - lw * 0.16, ly - 7);
      g.quadraticCurveTo(lx + lw * 0.12, ly - 12, lx + lw * 0.46, ly - 6);
      g.quadraticCurveTo(lx + lw * 0.76, ly - 2, lx + lw, ly + 2);
      g.quadraticCurveTo(lx + lw * 0.62, ly + 10, lx + lw * 0.2, ly + 5);
      g.lineTo(lx - lw * 0.22, ly + 10);
      g.quadraticCurveTo(lx - lw * 0.7, ly + 7, lx - lw, ly + 1);
      g.closePath();
      g.fill();

      // 枝下的一道暗线，别让枝盘像纸片
      g.strokeStyle = `rgba(${112 - i * 3},${142 - i * 2},${110 - i * 3},0.45)`;
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(lx - lw * 0.7, ly + 2);
      g.quadraticCurveTo(lx, ly + 7, lx + lw * 0.75, ly + 2);
      g.stroke();
    }
  }

  // 几根探出冠外的散枝，剪影不是一块整三角
  for (let i = 0; i < 6; i++) {
    const yy = 58 + R(i * 29) * 130;
    const dir = i % 2 ? 1 : -1;
    const len = 10 + R(i * 31) * 16;
    g.strokeStyle = 'rgba(196,226,196,0.78)';
    g.lineWidth = 2.2;
    g.beginPath();
    g.moveTo(cx + dir * 4, yy);
    g.quadraticCurveTo(cx + dir * len * 0.7, yy - 5, cx + dir * len, yy + 8 + R(i * 37) * 7);
    g.stroke();
  }

  // 冠里透一点冷绿，远看不是一块死白
  g.globalCompositeOperation = 'source-atop';
  const grd = g.createLinearGradient(0, 0, 0, h);
  grd.addColorStop(0, 'rgba(204,234,204,0.34)');
  grd.addColorStop(0.7, 'rgba(146,192,154,0.58)');
  grd.addColorStop(1, 'rgba(112,156,124,0.52)');
  g.fillStyle = grd;
  g.fillRect(0, 0, w, h);

  // 咬掉几处小口子，枝团之间有真实的透空
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 3; i++) {
    g.beginPath();
    g.ellipse(
      cx + (R(i * 41) - 0.5) * 62,
      54 + R(i * 43) * 130,
      2 + R(i * 47) * 4,
      1.5 + R(i * 53) * 3,
      R(i * 59) * 3,
      0,
      Math.PI * 2
    );
    g.fill();
  }
  g.globalCompositeOperation = 'source-over';
  return tex(c);
}

/** 阔叶树卡片：冠层分四层、团块之间留缝，中远景 LOD 用（白底留给实例色）。 */
export function broadleafCardTexture() {
  const w = 224;
  const h = 256;
  const c = make(w, h);
  const g = c.getContext('2d');
  g.clearRect(0, 0, w, h);
  const cx = w / 2;
  const R = (i) => {
    const v = Math.sin(i * 91.7 + 217.3) * 43758.5453;
    return v - Math.floor(v);
  };

  // 主干 + 三根主枝，冠层不是浮在半空
  g.strokeStyle = 'rgba(188,176,154,0.95)';
  g.lineCap = 'round';
  g.lineWidth = 9;
  g.beginPath();
  g.moveTo(cx - 2, 252);
  g.lineTo(cx + 1, 168);
  g.stroke();
  g.lineWidth = 4.6;
  for (let i = 0; i < 3; i++) {
    const dir = i === 1 ? 0 : i === 0 ? -1 : 1;
    g.beginPath();
    g.moveTo(cx + 1, 176);
    g.quadraticCurveTo(cx + dir * 26, 132, cx + dir * (52 + R(i * 7) * 18), 96 + R(i * 11) * 22);
    g.stroke();
  }

  // 四层冠：每层一串偏扁的团块，越往上越小、越亮。
  // 颜色直接画成深绿（与近景叶簇同色相），中景卡片才不会变成一块灰白贴纸。
  const layers = [
    { y: 176, half: 92, n: 9, r: 26, light: 22 },
    { y: 142, half: 84, n: 8, r: 25, light: 27 },
    { y: 108, half: 66, n: 7, r: 22, light: 33 },
    { y: 74, half: 44, n: 5, r: 18, light: 39 },
  ];
  for (let li = 0; li < layers.length; li++) {
    const L = layers[li];
    for (let i = 0; i < L.n; i++) {
      const f = L.n === 1 ? 0 : (i / (L.n - 1)) * 2 - 1;
      const x = cx + f * L.half * (0.72 + R(li * 31 + i) * 0.34);
      const y = L.y + (R(li * 37 + i) - 0.5) * 26;
      const rx = L.r * (0.72 + R(li * 41 + i) * 0.55);
      const ry = rx * (0.66 + R(li * 43 + i) * 0.26);
      g.fillStyle = `hsla(${86 + R(li * 43 + i) * 26}, ${44 + R(li * 47 + i) * 16}%, ${L.light + R(li * 37 + i) * 7}%, 0.95)`;
      g.beginPath();
      g.ellipse(x, y, rx, ry, (R(li * 47 + i) - 0.5) * 0.7, 0, Math.PI * 2);
      g.fill();
    }
  }
  // 冠顶几簇收尖
  for (let i = 0; i < 3; i++) {
    const x = cx + (i - 1) * 22 + (R(i * 53) - 0.5) * 12;
    const y = 52 + R(i * 59) * 12;
    g.fillStyle = 'hsla(92, 46%, 43%, 0.94)';
    g.beginPath();
    g.ellipse(x, y, 15 + R(i * 61) * 8, 12 + R(i * 67) * 6, 0, 0, Math.PI * 2);
    g.fill();
  }

  // 冠内的暗枝与团块阴影：远看能读出层次，不是一块实心绿饼
  g.globalCompositeOperation = 'source-atop';
  g.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + R(i * 97) * 0.7;
    const rr = 30 + R(i * 101) * 44;
    g.strokeStyle = 'rgba(28, 46, 20, 0.42)';
    g.lineWidth = 2 + R(i * 103) * 3;
    g.beginPath();
    g.moveTo(cx, 186);
    g.quadraticCurveTo(
      cx + Math.cos(a) * rr * 0.5,
      150 + Math.sin(a) * rr * 0.3,
      cx + Math.cos(a) * rr,
      118 + Math.sin(a) * rr * 0.7
    );
    g.stroke();
  }
  const grd = g.createLinearGradient(0, 40, 0, 220);
  grd.addColorStop(0, 'rgba(196, 226, 158, 0.1)');
  grd.addColorStop(0.6, 'rgba(40, 76, 34, 0.12)');
  grd.addColorStop(1, 'rgba(22, 44, 20, 0.3)');
  g.fillStyle = grd;
  g.fillRect(0, 0, w, h);

  // 冠层内部咬出透光缝：叶簇之间要能看见天
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 18; i++) {
    const a = R(i * 71) * Math.PI * 2;
    const rr = Math.sqrt(R(i * 73)) * 70;
    g.beginPath();
    g.ellipse(
      cx + Math.cos(a) * rr,
      112 + Math.sin(a) * rr * 0.78,
      2 + R(i * 79) * 5,
      1.6 + R(i * 83) * 4,
      R(i * 89) * 3,
      0,
      Math.PI * 2
    );
    g.fill();
  }
  g.globalCompositeOperation = 'source-over';
  return tex(c);
}

/** 枯木卡片：无叶，只剩主干分叉与断口，中远景 LOD 用。 */
export function deadCardTexture() {
  const w = 176;
  const h = 256;
  const c = make(w, h);
  const g = c.getContext('2d');
  g.clearRect(0, 0, w, h);
  const cx = w / 2;
  const R = (i) => {
    const v = Math.sin(i * 117.9 + 61.7) * 43758.5453;
    return v - Math.floor(v);
  };

  g.strokeStyle = 'rgba(196,186,170,0.96)';
  g.lineCap = 'round';
  g.lineJoin = 'round';

  const branch = (x, y, ang, len, wid, depth, id) => {
    const ex = x + Math.cos(ang) * len;
    const ey = y - Math.sin(ang) * len;
    g.lineWidth = wid;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(
      x + Math.cos(ang + 0.16) * len * 0.55,
      y - Math.sin(ang + 0.16) * len * 0.55,
      ex,
      ey
    );
    g.stroke();
    if (depth <= 0) return;
    const kids = 2 + (R(id * 13) < 0.4 ? 1 : 0);
    for (let k = 0; k < kids; k++) {
      const na = ang + (k / Math.max(1, kids - 1) - 0.5) * (0.9 + R(id * 17 + k) * 0.5)
        + (R(id * 19 + k) - 0.5) * 0.25;
      branch(ex, ey, na, len * (0.58 + R(id * 23 + k) * 0.18), wid * 0.58, depth - 1, id * 7 + k + 1);
    }
    // 断口：一小截朝外的干梢
    if (R(id * 29) > 0.5) {
      const ba = ang + (R(id * 31) - 0.5) * 1.5;
      const bl = len * (0.28 + R(id * 37) * 0.22);
      g.lineWidth = Math.max(1, wid * 0.42);
      g.beginPath();
      g.moveTo(ex, ey);
      g.lineTo(ex + Math.cos(ba) * bl, ey - Math.sin(ba) * bl);
      g.stroke();
    }
  };

  // 主干微曲
  g.lineWidth = 11;
  g.beginPath();
  g.moveTo(cx - 3, 254);
  g.quadraticCurveTo(cx + 6, 210, cx + 2, 172);
  g.stroke();

  // 五根主梢从不同高度岔出去
  const limbs = [
    [cx - 1, 190, 2.55, 44, 6.4],
    [cx + 3, 182, 1.78, 52, 6.8],
    [cx + 2, 176, 1.15, 54, 6.6],
    [cx + 5, 186, 0.62, 46, 5.6],
    [cx + 1, 202, 3.32, 34, 5.0],
  ];
  for (let i = 0; i < limbs.length; i++) {
    const [x, y, ang, len, wid] = limbs[i];
    branch(x, y, ang, len, wid, 2, i * 5 + 1);
  }
  // 冠顶两支收束
  branch(cx + 3, 168, 1.62, 38, 5.2, 2, 91);

  // 下缘一点贴地的暗，别像悬空的枝
  g.globalCompositeOperation = 'source-atop';
  const grd = g.createLinearGradient(0, 120, 0, 256);
  grd.addColorStop(0, 'rgba(120,108,92,0.12)');
  grd.addColorStop(1, 'rgba(86,76,62,0.34)');
  g.fillStyle = grd;
  g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'source-over';
  return tex(c);
}

/** 松针色块（只用来做颜色微差，不贴图） */
export function noiseTexture() {
  const s = 64;
  const c = make(s, s);
  const g = c.getContext('2d');
  g.fillStyle = '#ffffff';
  g.fillRect(0, 0, s, s);
  for (let i = 0; i < 260; i++) {
    const a = 0.03 + Math.random() * 0.06;
    g.fillStyle = `rgba(0,0,0,${a.toFixed(3)})`;
    g.fillRect(Math.random() * s, Math.random() * s, 2, 2);
  }
  return tex(c);
}
