/* 风回原的地景。
 * 一夜月色，几重仙山，脚下一片花。
 * 静态的层都先烘在离屏画布上，每帧只推窗；花与人是现画的。
 */

const TAU = Math.PI * 2;

function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const mod = (v, m) => ((v % m) + m) % m;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

/* 软光斑：云、月晕、灯晕、一点流萤，都是同一个函数搓出来的 */
function soft(size, inner, mid, midStop = 0.42) {
  const c = makeCanvas(size, size);
  const g = c.getContext('2d');
  const r = size / 2;
  const grd = g.createRadialGradient(r, r, 0, r, r, r);
  grd.addColorStop(0, inner);
  grd.addColorStop(midStop, mid);
  grd.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, size, size);
  return c;
}

/* 一朵六瓣花，32×32。花瓣从花心向外渐深，花蕊一点金。 */
function flowerSprite(petal, deep, core) {
  const S = 32;
  const c = makeCanvas(S, S);
  const g = c.getContext('2d');
  g.translate(S / 2, S / 2);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU - Math.PI / 2;
    g.save();
    g.rotate(a);
    const grd = g.createRadialGradient(0, -3.2, 0.5, 0, -6.8, 7.6);
    grd.addColorStop(0, '#fffaf0');
    grd.addColorStop(0.52, petal);
    grd.addColorStop(1, deep);
    g.fillStyle = grd;
    g.beginPath();
    g.ellipse(0, -6.6, 3.5, 6.3, 0, 0, TAU);
    g.fill();
    g.restore();
  }
  const cg = g.createRadialGradient(0, 0, 0.2, 0, 0, 2.8);
  cg.addColorStop(0, '#fff6d4');
  cg.addColorStop(0.6, core);
  cg.addColorStop(1, 'rgba(146,104,52,0.9)');
  g.fillStyle = cg;
  g.beginPath();
  g.arc(0, 0, 2.4, 0, TAU);
  g.fill();
  g.fillStyle = 'rgba(128,94,48,0.45)';
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU;
    g.beginPath();
    g.arc(Math.cos(a) * 1.2, Math.sin(a) * 1.2, 0.34, 0, TAU);
    g.fill();
  }
  return c;
}

/* 一丛草叶，根部在底边 */
function tuftSprite(color, seed, n = 6, hgt = 40) {
  const W = 40;
  const H = 48;
  const c = makeCanvas(W, H);
  const g = c.getContext('2d');
  const rnd = mulberry32(seed);
  g.strokeStyle = color;
  g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const bx = 5 + rnd() * 30;
    const h = hgt * (0.5 + rnd() * 0.7);
    const tip = bx + (rnd() - 0.5) * 22;
    g.lineWidth = 1.1 + rnd() * 1.2;
    g.beginPath();
    g.moveTo(bx, H);
    g.quadraticCurveTo(bx + (tip - bx) * 0.25, H - h * 0.62, tip, H - h);
    g.stroke();
  }
  return c;
}

/* 高一点的草茎，穗子留给近景 */
function stalkSprite(seed) {
  const W = 64;
  const H = 170;
  const c = makeCanvas(W, H);
  const g = c.getContext('2d');
  const rnd = mulberry32(seed);
  g.lineCap = 'round';
  for (let k = 0; k < 3; k++) {
    const bx = 16 + rnd() * 32;
    const tipX = bx + (rnd() - 0.5) * 26;
    const tipY = 12 + rnd() * 34;
    g.strokeStyle = 'rgba(9,22,17,0.92)';
    g.lineWidth = 1.2 + rnd() * 0.8;
    g.beginPath();
    g.moveTo(bx, H);
    g.quadraticCurveTo(bx + (tipX - bx) * 0.2, H * 0.5, tipX, tipY);
    g.stroke();
    // 穗：几笔散开的细线
    g.strokeStyle = 'rgba(18,34,26,0.85)';
    g.lineWidth = 0.9;
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI / 2 + (i / 6 - 0.5) * 1.5;
      const l = 8 + rnd() * 12;
      g.beginPath();
      g.moveTo(tipX, tipY + 4);
      g.quadraticCurveTo(
        tipX + Math.cos(a) * l * 0.6,
        tipY + 4 + Math.sin(a) * l * 0.6,
        tipX + Math.cos(a) * l,
        tipY + 4 + Math.sin(a) * l
      );
      g.stroke();
    }
    // 叶
    g.strokeStyle = 'rgba(10,24,18,0.72)';
    g.lineWidth = 1.1;
    g.beginPath();
    g.moveTo(bx, H * 0.62);
    g.quadraticCurveTo(bx - 14, H * 0.45, bx - 22, H * 0.3);
    g.stroke();
  }
  return c;
}

/* 云：一堆软团子叠出来，暖的给近处，冷的给远处 */
function cloudSprite(seed, warm) {
  const W = 460;
  const H = 200;
  const c = makeCanvas(W, H);
  const g = c.getContext('2d');
  const rnd = mulberry32(seed);
  const rgb = warm ? '255,236,206' : '206,226,222';
  for (let i = 0; i < 16; i++) {
    const x = 60 + rnd() * 340;
    const y = 104 + (rnd() - 0.5) * 52;
    const r = 26 + rnd() * 62;
    const grd = g.createRadialGradient(x, y, 0, x, y, r);
    grd.addColorStop(0, `rgba(${rgb},0.6)`);
    grd.addColorStop(0.5, `rgba(${rgb},0.28)`);
    grd.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = grd;
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.fill();
  }
  // 顶上一层受光的薄边
  for (let i = 0; i < 7; i++) {
    const x = 90 + rnd() * 280;
    const y = 74 + rnd() * 40;
    const r = 18 + rnd() * 34;
    const grd = g.createRadialGradient(x, y, 0, x, y, r);
    grd.addColorStop(0, warm ? 'rgba(255,246,220,0.5)' : 'rgba(224,238,232,0.4)');
    grd.addColorStop(1, 'rgba(230,240,232,0)');
    g.fillStyle = grd;
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.fill();
  }
  return c;
}

/* 松枝：从画面上沿垂下来的一枝，压住构图右上角 */
function pineSprite(seed) {
  const W = 560;
  const H = 300;
  const c = makeCanvas(W, H);
  const g = c.getContext('2d');
  const rnd = mulberry32(seed);
  const cubic = (p0, p1, p2, p3, t) => {
    const mt = 1 - t;
    return mt * mt * mt * p0 + 3 * mt * mt * t * p1 + 3 * mt * t * t * p2 + t * t * t * p3;
  };
  const spine = [];
  for (let i = 0; i <= 26; i++) {
    const t = i / 26;
    spine.push([cubic(556, 470, 330, 44, t), cubic(-4, 26, 118, 166, t)]);
  }
  g.lineCap = 'round';
  for (let i = 1; i < spine.length; i++) {
    const u = i / spine.length;
    g.strokeStyle = 'rgba(4,10,8,0.98)';
    g.lineWidth = 11 * (1 - u) + 1.6;
    g.beginPath();
    g.moveTo(spine[i - 1][0], spine[i - 1][1]);
    g.lineTo(spine[i][0], spine[i][1]);
    g.stroke();
  }

  // 侧枝与针簇
  for (let i = 3; i < spine.length - 1; i++) {
    const [x, y] = spine[i];
    const [nx, ny] = spine[i + 1];
    const dx = nx - x;
    const dy = ny - y;
    const len = Math.hypot(dx, dy) || 1;
    const tx = dx / len;
    const ty = dy / len;
    // 侧枝往斜下伸一小段
    const side = i % 2 ? 1 : -1;
    const ex = x + side * 26 + tx * 10;
    const ey = y + 22 + Math.abs(ty) * 10;
    g.strokeStyle = 'rgba(5,12,10,0.95)';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + side * 14, y + 12, ex, ey);
    g.stroke();

    const fans = [
      [ex, ey, 12],
      [x + side * 10, y + 8, 8],
    ];
    for (const [fx, fy, n] of fans) {
      for (let k = 0; k < n; k++) {
        const a = Math.PI * 0.5 + (k / (n - 1) - 0.5) * 2.1 + side * 0.2;
        const l = 14 + rnd() * 24;
        const px = fx + Math.cos(a) * l * 0.55;
        const py = fy + Math.sin(a) * l * 0.55;
        g.strokeStyle = 'rgba(5,13,10,0.92)';
        g.lineWidth = 1 + rnd() * 0.6;
        g.beginPath();
        g.moveTo(fx, fy);
        g.quadraticCurveTo(px - 4, py + 2, px + Math.cos(a) * l * 0.5, py + Math.sin(a) * l * 0.5);
        g.stroke();
      }
    }
    // 针尖的一点冷光
    if (i % 3 === 0) {
      g.strokeStyle = 'rgba(150,190,172,0.12)';
      g.lineWidth = 0.9;
      g.beginPath();
      g.moveTo(ex, ey);
      g.lineTo(ex + 16, ey + 16);
      g.stroke();
    }
  }

  // 两枚松果
  const cones = [
    [330, 96],
    [176, 158],
  ];
  for (const [cx, cy] of cones) {
    g.fillStyle = 'rgba(6,14,11,0.95)';
    g.beginPath();
    g.ellipse(cx, cy, 5.5, 9, -0.3, 0, TAU);
    g.fill();
  }
  return c;
}

/* 芦苇：贴着画面两角的前景剪影 */
function reedSprite(seed) {
  const W = 240;
  const H = 360;
  const c = makeCanvas(W, H);
  const g = c.getContext('2d');
  const rnd = mulberry32(seed);
  g.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const bx = 30 + rnd() * 180;
    const h = 190 + rnd() * 150;
    const tipX = bx + (rnd() - 0.5) * 60;
    const tipY = H - h;
    g.strokeStyle = 'rgba(5,13,11,0.94)';
    g.lineWidth = 1.2 + rnd() * 1.1;
    g.beginPath();
    g.moveTo(bx, H);
    g.quadraticCurveTo(bx + (tipX - bx) * 0.2, H - h * 0.55, tipX, tipY);
    g.stroke();
    // 穗
    g.strokeStyle = 'rgba(9,20,16,0.9)';
    for (let k = 0; k < 11; k++) {
      const a = -Math.PI / 2 + (k / 10 - 0.5) * 1.1;
      const l = 12 + rnd() * 18;
      g.lineWidth = 0.8;
      g.beginPath();
      g.moveTo(tipX, tipY + 10);
      g.quadraticCurveTo(
        tipX + Math.cos(a) * l * 0.4,
        tipY + 10 + Math.sin(a) * l * 0.4,
        tipX + Math.cos(a) * l,
        tipY + 10 + Math.sin(a) * l
      );
      g.stroke();
    }
    // 一片垂叶
    g.strokeStyle = 'rgba(6,16,12,0.8)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(bx, H * 0.55);
    g.quadraticCurveTo(bx + (i % 2 ? 26 : -26), H * 0.48, bx + (i % 2 ? 40 : -42), H * 0.66);
    g.stroke();
  }
  return c;
}

/* 远处山脊上的小楼阁，三层檐 */
function pagodaSprite() {
  const W = 44;
  const H = 78;
  const c = makeCanvas(W, H);
  const g = c.getContext('2d');
  const cx = W / 2;
  g.fillStyle = '#071118';
  // 台基
  g.fillRect(cx - 13, H - 6, 26, 4);
  const tier = (top, w, body) => {
    // 檐
    g.beginPath();
    g.moveTo(cx - w, top + 7);
    g.quadraticCurveTo(cx - w * 0.5, top + 8, cx - w * 0.32, top);
    g.lineTo(cx + w * 0.32, top);
    g.quadraticCurveTo(cx + w * 0.5, top + 8, cx + w, top + 7);
    g.lineTo(cx + w * 0.72, top + 11);
    g.lineTo(cx - w * 0.72, top + 11);
    g.closePath();
    g.fill();
    g.fillRect(cx - w * 0.42, top + 10, w * 0.84, body);
  };
  tier(6, 16, 12);
  tier(26, 13, 11);
  tier(44, 10, 10);
  // 顶上一点金
  g.fillStyle = 'rgba(232,201,138,0.5)';
  g.fillRect(cx - 0.8, 1, 1.6, 6);
  // 窗里一盏灯
  g.fillStyle = 'rgba(244,204,140,0.7)';
  g.fillRect(cx - 2, 31, 4, 4);
  g.fillStyle = 'rgba(244,204,140,0.36)';
  g.fillRect(cx - 1.6, 48, 3.2, 3.5);
  return c;
}

/* 一层山：无缝平铺的剪影砖，山脚带雾 */
function mountainTile(o) {
  const c = makeCanvas(o.tile, o.height);
  const g = c.getContext('2d');
  const rnd = mulberry32(o.seed);
  const peaks = [];
  for (let i = 0; i < o.n; i++) {
    // 左右坡宽分开取，山才不是一只等腰三角
    const hw = o.wMin + rnd() * (o.wMax - o.wMin);
    peaks.push({
      cx: rnd() * o.tile,
      hwL: hw * (0.72 + rnd() * 0.7),
      hwR: hw * (0.72 + rnd() * 0.7),
      h: o.hMin + rnd() * (o.hMax - o.hMin),
      k: 1.05 + rnd() * 0.8,
    });
  }
  const ridgeY = (x) => {
    let h = 0;
    for (const p of peaks) {
      let dx = x - p.cx;
      if (dx > o.tile / 2) dx -= o.tile;
      if (dx < -o.tile / 2) dx += o.tile;
      const hw = dx < 0 ? p.hwL : p.hwR;
      const u = 1 - Math.abs(dx) / hw;
      if (u > 0) h = Math.max(h, p.h * Math.pow(u, p.k));
    }
    const u = (x / o.tile) * TAU;
    h += Math.sin(u * 9 + 1.1) * 2.6 + Math.sin(u * 17 + 0.4) * 1.2;
    // 主峰之间再叠一点小脊，别让山像一块三角板
    h += Math.max(0, Math.sin(u * 13 + 2.2)) * 9 + Math.max(0, Math.sin(u * 23 + 0.7)) * 4;
    return o.height - 12 - h;
  };

  g.beginPath();
  g.moveTo(0, o.height);
  for (let x = 0; x <= o.tile; x += 4) g.lineTo(x, ridgeY(x));
  g.lineTo(o.tile, o.height);
  g.closePath();
  const fill = g.createLinearGradient(0, 0, 0, o.height);
  fill.addColorStop(0, o.colorTop);
  fill.addColorStop(0.55, o.color);
  fill.addColorStop(1, o.colorDeep);
  g.fillStyle = fill;
  g.fill();

  // 山体的石纹与受光面
  g.save();
  g.clip();
  for (let i = 0; i < 110; i++) {
    const x = rnd() * o.tile;
    const y = ridgeY(x) + 4 + rnd() * 150;
    const len = 16 + rnd() * 56;
    g.strokeStyle = rnd() > 0.55 ? 'rgba(196,220,214,0.035)' : 'rgba(2,8,10,0.14)';
    g.lineWidth = 0.8 + rnd() * 1.6;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + (rnd() - 0.5) * 10, y + len);
    g.stroke();
  }
  // 峰顶受光的一小片
  for (let i = 0; i < 5; i++) {
    const x = rnd() * o.tile;
    const top = ridgeY(x);
    const grd = g.createLinearGradient(0, top, 0, top + 60);
    grd.addColorStop(0, 'rgba(198,224,214,0.08)');
    grd.addColorStop(1, 'rgba(198,224,214,0)');
    g.fillStyle = grd;
    g.fillRect(x - 40, top, 80, 60);
  }
  g.restore();

  // 山脊描一道冷光
  g.beginPath();
  for (let x = 0; x <= o.tile; x += 4) {
    if (x === 0) g.moveTo(x, ridgeY(x));
    else g.lineTo(x, ridgeY(x));
  }
  g.strokeStyle = o.rim;
  g.lineWidth = 1.3;
  g.stroke();

  // 山脚的雾
  const fog = g.createLinearGradient(0, o.height - 120, 0, o.height);
  fog.addColorStop(0, 'rgba(30,52,56,0)');
  fog.addColorStop(1, o.fog);
  g.fillStyle = fog;
  g.fillRect(0, o.height - 120, o.tile, 120);

  // 一挂细小的瀑
  if (o.waterfall) {
    const wx = o.waterfallX * o.tile;
    const wy = ridgeY(wx) + 6;
    const wg = g.createLinearGradient(0, wy, 0, wy + 58);
    wg.addColorStop(0, 'rgba(226,238,226,0.3)');
    wg.addColorStop(1, 'rgba(226,238,226,0)');
    g.strokeStyle = wg;
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(wx, wy);
    g.lineTo(wx + 1, wy + 56);
    g.stroke();
    const mist = g.createRadialGradient(wx, wy + 60, 0, wx, wy + 60, 26);
    mist.addColorStop(0, 'rgba(216,232,224,0.14)');
    mist.addColorStop(1, 'rgba(216,232,224,0)');
    g.fillStyle = mist;
    g.beginPath();
    g.arc(wx, wy + 60, 26, 0, TAU);
    g.fill();
  }

  // 峰上小楼阁：挑这一砖里最高的一座峰，免得悬在雾里
  if (o.pagoda) {
    let best = peaks[0];
    for (const p of peaks) if (p.h > best.h) best = p;
    const px = best.cx;
    const py = ridgeY(px);
    const pg = pagodaSprite();
    g.drawImage(pg, px - 18, py - 62, 36, 64);
  }

  return c;
}

export class World {
  constructor() {
    this.w = 1280;
    this.h = 720;
    this.t = 0;
    this.horizon = 300;
    this.seaBottom = 402;
    this.scroll = 0;
    this.grainPat = null;
    this.sky = null;
    this.layers = [];
    this.moonX = 940;
    this.moonY = 120;

    this.moonHalo = soft(440, 'rgba(255,248,228,0.55)', 'rgba(255,220,168,0.12)', 0.16);
    this.moonGlow = soft(300, 'rgba(255,222,158,0.30)', 'rgba(255,196,126,0.06)', 0.3);
    this.firefly = soft(64, 'rgba(255,232,174,0.95)', 'rgba(255,200,124,0.24)', 0.24);
    this.goldMote = soft(48, 'rgba(255,238,200,0.9)', 'rgba(255,214,158,0.18)', 0.3);

    this.flowers = {
      pale: flowerSprite('#f1d9dc', '#d2a6ad', '#f6e0a8'),
      white: flowerSprite('#efe9d8', '#c4bda6', '#f3e0aa'),
      gold: flowerSprite('#ecd29a', '#c09752', '#f9e8b8'),
      blue: flowerSprite('#c6dbe2', '#8fb0be', '#eaf3ee'),
      jade: flowerSprite('#d8e8d5', '#a0bda3', '#f2e8b4'),
      rose: flowerSprite('#e9c3bd', '#c1938d', '#f7e0ae'),
      red: flowerSprite('#dfa49c', '#a96862', '#f0d19a'),
    };
    this.tufts = {
      far: tuftSprite('#1a3028', 7, 5, 26),
      mid: tuftSprite('#11261e', 13, 6, 36),
      near: tuftSprite('#081711', 21, 7, 48),
    };
    this.stalks = [stalkSprite(31), stalkSprite(47), stalkSprite(61)];
    this.cloudCool = cloudSprite(101, false);
    this.cloudWarm = cloudSprite(202, true);
    this.cloudCool2 = cloudSprite(303, false);
    this.cloudWarm2 = cloudSprite(404, true);
    this.pine = pineSprite(913);
    this.reedL = reedSprite(17);
    this.reedR = reedSprite(29);
    this.petalFilm = [
      this.petalSprite('#f4dde2', '#c9a7ae'),
      this.petalSprite('#f2ead8', '#c3bba4'),
      this.petalSprite('#f0d49c', '#c19a58'),
      this.petalSprite('#cfe0e6', '#9bb4c0'),
    ];
    // 贴镜头的那层要虚，才像景深，不像飞在空中的鸡蛋
    this.petalBlur = this.petalFilm.map((p) => this.blurPetal(p));

    this.build();
  }

  blurPetal(src) {
    const c = makeCanvas(64, 64);
    const g = c.getContext('2d');
    try {
      g.filter = 'blur(3.5px)';
    } catch (e) {
      /* 老浏览器不支持 filter 就退回锐利的花瓣 */
    }
    g.drawImage(src, 8, 8, 48, 48);
    g.filter = 'none';
    return c;
  }

  petalSprite(a, b) {
    const c = makeCanvas(40, 40);
    const g = c.getContext('2d');
    g.translate(20, 20);
    g.rotate(-0.2);
    const grd = g.createLinearGradient(0, -16, 0, 10);
    grd.addColorStop(0, a);
    grd.addColorStop(1, b);
    g.fillStyle = grd;
    g.beginPath();
    g.moveTo(0, 14);
    g.bezierCurveTo(15, -2, 11, -19, 0, -22);
    g.bezierCurveTo(-11, -19, -15, -2, 0, 14);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(255,252,244,0.35)';
    g.lineWidth = 0.8;
    g.beginPath();
    g.moveTo(0, 8);
    g.quadraticCurveTo(-1, -4, 0, -18);
    g.stroke();
    return c;
  }

  build() {
    const rnd = mulberry32(20261126);

    this.stars = [];
    for (let i = 0; i < 70; i++) {
      this.stars.push({
        x: rnd() * this.w,
        y: 14 + rnd() * 210,
        r: 0.5 + rnd() * 1.4,
        ph: rnd() * TAU,
      });
    }

    this.clouds = [];
    for (let i = 0; i < 8; i++) {
      this.clouds.push({
        x: rnd() * 2400,
        y: 54 + rnd() * 150,
        s: 0.5 + rnd() * 0.8,
        a: 0.07 + rnd() * 0.12,
      });
    }

    // 云海：一排有轮廓的云团，顶上一线月光把云海托出来
    this.cloudBillows = [];
    const cb = mulberry32(9182);
    for (let i = 0; i < 34; i++) {
      this.cloudBillows.push({
        x: cb() * 1600,
        dy: cb() * 38,
        rw: 48 + cb() * 70,
        rh: 20 + cb() * 24,
        a: 0.3 + cb() * 0.28,
        warm: cb() < 0.55,
      });
    }

    /* 三层花海：越近越暗、越大、走得越快 */
    const mkBand = (o) => {
      const band = {
        tileW: o.tileW,
        factor: o.factor,
        top: o.top,
        amp: o.amp,
        f1: o.f1,
        f2: o.f2,
        p1: rnd() * TAU,
        p2: rnd() * TAU,
        c1: o.c1,
        c2: o.c2,
        c3: o.c3,
        rim: o.rim,
        flowerCount: o.flowers,
        flowerAlpha: o.fAlpha,
        sizeMin: o.sizeMin,
        sizeMax: o.sizeMax,
        dyMin: o.dyMin,
        dyMax: o.dyMax,
        sprites: o.sprites,
        tufts: o.tufts || 0,
        tuftKey: o.tuftKey || 'mid',
        tuftAlpha: o.tuftAlpha || 0.6,
        stalkCount: o.stalks || 0,
        grad: null,
        mist: null,
        list: [],
        tuftList: [],
        stalkList: [],
        rocks: [],
      };
      // 成簇地摆，再让色相随位置缓慢起伏，花甸就不是一层均匀白点
      const clusterN = Math.max(1, Math.round(o.flowers / 4.4));
      for (let c = 0; c < clusterN; c++) {
        const cx = rnd() * band.tileW;
        const cdy = band.dyMin + rnd() * (band.dyMax - band.dyMin);
        const patch = Math.sin((cx / band.tileW) * TAU * 2 + c * 1.7);
        let sp = band.sprites[(rnd() * band.sprites.length) | 0];
        if (patch > 0.35 && band.sprites.includes('rose')) sp = 'rose';
        else if (patch < -0.4 && band.sprites.includes('blue')) sp = 'blue';
        else if (patch > 0.55 && band.sprites.includes('gold')) sp = 'gold';
        const n = 3 + ((rnd() * 4) | 0);
        for (let k = 0; k < n; k++) {
          band.list.push({
            x: mod(cx + (rnd() - 0.5) * 62, band.tileW),
            dy: clamp(cdy + (rnd() - 0.5) * 34, band.dyMin, band.dyMax),
            s: (band.sizeMin + rnd() * (band.sizeMax - band.sizeMin)) * (0.78 + rnd() * 0.44),
            sp: rnd() < 0.72 ? sp : band.sprites[(rnd() * band.sprites.length) | 0],
            ph: rnd() * TAU,
            glow: rnd() < 0.035,
            pluck: 0,
          });
        }
      }
      for (let i = 0; i < band.tufts; i++) {
        band.tuftList.push({
          x: rnd() * band.tileW,
          dy: 10 + rnd() * 58,
          s: 0.55 + rnd() * 0.9,
          ph: rnd() * TAU,
        });
      }
      for (let i = 0; i < band.stalkCount; i++) {
        band.stalkList.push({
          x: rnd() * band.tileW,
          dy: 6 + rnd() * 34,
          s: 0.34 + rnd() * 0.34,
          ph: rnd() * TAU,
          sp: this.stalks[(rnd() * this.stalks.length) | 0],
        });
      }
      for (let i = 0; i < (o.rocks || 0); i++) {
        band.rocks.push({
          x: rnd() * band.tileW,
          dy: 20 + rnd() * 96,
          w: 26 + rnd() * 64,
          h: 10 + rnd() * 22,
          b1: rnd(),
          b2: rnd(),
        });
      }
      return band;
    };

    this.bands = [
      mkBand({
        tileW: 1240, factor: 0.45, top: 372, amp: 17, f1: 1, f2: 2,
        c1: '#456157', c2: '#2a4239', c3: '#1a2f28',
        rim: 'rgba(214,236,224,0.24)', flowers: 170, fAlpha: 0.6,
        sizeMin: 5, sizeMax: 10, dyMin: 6, dyMax: 80,
        sprites: ['white', 'pale', 'blue', 'white', 'pale'],
        tuftKey: 'far', tuftAlpha: 0.42, tufts: 20,
      }),
      mkBand({
        tileW: 1010, factor: 0.68, top: 462, amp: 26, f1: 2, f2: 3,
        c1: '#3b584a', c2: '#223c32', c3: '#122620',
        rim: 'rgba(214,236,224,0.3)', flowers: 140, fAlpha: 0.84,
        sizeMin: 9, sizeMax: 15, dyMin: 8, dyMax: 126,
        sprites: ['pale', 'white', 'gold', 'jade', 'pale', 'rose', 'red'],
        tufts: 38, tuftKey: 'mid', tuftAlpha: 0.62, stalks: 3, rocks: 2,
      }),
      mkBand({
        tileW: 820, factor: 1, top: 566, amp: 34, f1: 1, f2: 3,
        c1: '#2e4c3c', c2: '#173026', c3: '#07120d',
        rim: 'rgba(222,240,224,0.34)', flowers: 100, fAlpha: 1,
        sizeMin: 14, sizeMax: 24, dyMin: 10, dyMax: 158,
        sprites: ['pale', 'gold', 'white', 'rose', 'pale', 'red', 'white'],
        tufts: 58, tuftKey: 'near', tuftAlpha: 0.8, stalks: 6, rocks: 4,
      }),
    ];

    /* 脚边的草：一层近景剪影，走得比人还快 */
    this.blades = [];
    const brnd = mulberry32(777);
    for (let i = 0; i < 36; i++) {
      this.blades.push({
        x: brnd() * 760,
        h: 62 + brnd() * 124,
        w: 3.2 + brnd() * 4.2,
        ph: brnd() * TAU,
        lean: (brnd() - 0.5) * 0.5,
      });
    }

    this.motes = [];
    for (let i = 0; i < 40; i++) {
      this.motes.push({
        x: rnd() * this.w,
        y: 160 + rnd() * 440,
        vx: 8 + rnd() * 16,
        s: 0.8 + rnd() * 1.8,
        ph: rnd() * TAU,
        a: 0.12 + rnd() * 0.28,
      });
    }

    // 花甸上一点流萤：小一点，才像虫，不像灯泡
    this.fireflies = [];
    for (let i = 0; i < 18; i++) {
      this.fireflies.push({
        x: rnd() * this.w,
        y: 400 + rnd() * 260,
        vx: 4 + rnd() * 10,
        ph: rnd() * TAU,
        s: 8 + rnd() * 8,
        a: 0.2 + rnd() * 0.28,
      });
    }

    // 镜头前飘着的几片花
    this.filmPetals = [];
    for (let i = 0; i < 8; i++) {
      this.filmPetals.push({
        x: rnd() * this.w,
        y: 330 + rnd() * 340,
        s: 6 + rnd() * 3.5,
        rot: rnd() * TAU,
        vr: (rnd() - 0.5) * 1.4,
        vy: 8 + rnd() * 18,
        ph: rnd() * TAU,
        a: 0.05 + rnd() * 0.05,
        sp: (rnd() * this.petalBlur.length) | 0,
      });
    }

    // 贴镜头的一层虚焦花光：只在下缘，给画面一点景深
    this.bokehSprites = [
      soft(160, 'rgba(248,226,232,0.42)', 'rgba(240,208,218,0.16)', 0.32),
      soft(160, 'rgba(250,236,204,0.36)', 'rgba(240,214,160,0.14)', 0.32),
      soft(160, 'rgba(214,236,232,0.3)', 'rgba(190,220,216,0.12)', 0.32),
    ];
    this.bokeh = [];
    for (let i = 0; i < 7; i++) {
      this.bokeh.push({
        x: rnd() * this.w,
        y: 590 + rnd() * 150,
        r: 34 + rnd() * 58,
        a: 0.05 + rnd() * 0.07,
        sp: (rnd() * 3) | 0,
        ph: rnd() * TAU,
      });
    }

    this.cranes = [];
    this.craneTimer = 12 + Math.random() * 14;
    this.shedAcc = 0;
    this.scroll = 0;
    this.bumps = [];
  }

  resize(w, h) {
    this.w = w;
    this.h = h;
    this.horizon = h * 0.36;
    this.seaBottom = h * 0.55;
    this.moonX = w * 0.735;
    this.moonY = this.horizon * 0.44;

    this.buildSky();
    this.buildLayers();

    // 三层花海的基准线随画布高度走
    const k = h / 720;
    this.bands[0].top = this.horizon + 120 * k;
    this.bands[1].top = this.horizon + 225 * k;
    this.bands[2].top = this.horizon + 330 * k;
    for (const b of this.bands) {
      b.grad = null;
      b.mist = null;
    }
  }

  buildSky() {
    const w = this.w;
    const h = Math.ceil(this.horizon + 60);
    const c = makeCanvas(w, h);
    const g = c.getContext('2d');
    const mx = this.moonX;
    const my = this.moonY;

    const grd = g.createLinearGradient(0, 0, 0, this.horizon + 20);
    grd.addColorStop(0, '#04070e');
    grd.addColorStop(0.24, '#071321');
    grd.addColorStop(0.46, '#0e2331');
    grd.addColorStop(0.64, '#173842');
    grd.addColorStop(0.8, '#24504c');
    grd.addColorStop(1, '#3c5f53');
    g.fillStyle = grd;
    g.fillRect(0, 0, w, h);

    // 星河：一条斜着过去的淡带
    const rnd = mulberry32(55);
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 520; i++) {
      const x = rnd() * w;
      const base = 0.1 * x + 12;
      const y = base + (rnd() - 0.5) * 120;
      if (y < 0 || y > this.horizon) continue;
      const a = 0.03 + rnd() * 0.1;
      g.fillStyle = `rgba(206,224,226,${a.toFixed(3)})`;
      g.fillRect(x, y, 1, 1);
    }
    g.restore();

    // 星星
    for (const s of this.stars) {
      const a = 0.16 + 0.3 * rnd();
      g.fillStyle = `rgba(240,240,226,${a.toFixed(3)})`;
      g.beginPath();
      g.arc(s.x, s.y, s.r, 0, TAU);
      g.fill();
    }
    // 几颗亮星带一点十字光
    for (let i = 0; i < 5; i++) {
      const x = 60 + rnd() * (w - 120);
      const y = 20 + rnd() * 150;
      g.strokeStyle = 'rgba(240,244,232,0.22)';
      g.lineWidth = 0.8;
      g.beginPath();
      g.moveTo(x - 4, y);
      g.lineTo(x + 4, y);
      g.moveTo(x, y - 4);
      g.lineTo(x, y + 4);
      g.stroke();
      g.fillStyle = 'rgba(255,252,240,0.75)';
      g.beginPath();
      g.arc(x, y, 1.1, 0, TAU);
      g.fill();
    }

    // 月晕
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = 0.85;
    g.drawImage(this.moonHalo, mx - 220, my - 220, 440, 440);
    g.restore();

    // 月亮
    const R = 44;
    const halo = g.createRadialGradient(mx, my, R * 0.2, mx, my, R * 2.6);
    halo.addColorStop(0, 'rgba(255,250,232,0.5)');
    halo.addColorStop(0.34, 'rgba(255,236,196,0.16)');
    halo.addColorStop(1, 'rgba(255,222,170,0)');
    g.fillStyle = halo;
    g.beginPath();
    g.arc(mx, my, R * 2.6, 0, TAU);
    g.fill();

    g.save();
    g.beginPath();
    g.arc(mx, my, R, 0, TAU);
    g.clip();
    const disk = g.createRadialGradient(mx - 12, my - 14, 4, mx, my, R);
    disk.addColorStop(0, '#fffdf2');
    disk.addColorStop(0.6, '#f6eccf');
    disk.addColorStop(1, '#e4ceA6');
    g.fillStyle = disk;
    g.fillRect(mx - R, my - R, R * 2, R * 2);
    // 月海
    g.fillStyle = 'rgba(186,168,132,0.16)';
    for (const [ox, oy, r] of [
      [-12, -10, 12],
      [8, 4, 9],
      [-4, 18, 7],
      [16, -16, 6],
    ]) {
      g.beginPath();
      g.arc(mx + ox, my + oy, r, 0, TAU);
      g.fill();
    }
    g.restore();
    // 月轮边上一线亮
    g.strokeStyle = 'rgba(255,252,238,0.5)';
    g.lineWidth = 1;
    g.beginPath();
    g.arc(mx, my, R - 0.5, 0, TAU);
    g.stroke();

    // 天边一层薄暖
    const warm = g.createRadialGradient(mx, this.horizon + 20, 20, mx, this.horizon + 20, 640);
    warm.addColorStop(0, 'rgba(255,206,148,0.2)');
    warm.addColorStop(0.5, 'rgba(255,190,132,0.07)');
    warm.addColorStop(1, 'rgba(255,180,120,0)');
    g.fillStyle = warm;
    g.fillRect(0, this.horizon * 0.5, w, h - this.horizon * 0.5);

    this.sky = c;
  }

  buildLayers() {
    const H = this.horizon;
    this.layers = [
      {
        canvas: mountainTile({
          tile: 1700, height: 330, seed: 11,
          colorTop: '#5a7d80', color: '#456568', colorDeep: '#3a5558',
          rim: 'rgba(214,236,228,0.34)',
          n: 6, hMin: 80, hMax: 175, wMin: 160, wMax: 350,
          fog: 'rgba(70,98,96,0.92)',
          waterfall: true, waterfallX: 0.31,
        }),
        tile: 1700, factor: 0.05, baseY: H + 26, h: 330,
      },
      {
        canvas: mountainTile({
          tile: 1450, height: 340, seed: 23,
          colorTop: '#33525b', color: '#233c46', colorDeep: '#1b3039',
          rim: 'rgba(200,228,220,0.24)',
          n: 7, hMin: 95, hMax: 200, wMin: 150, wMax: 330,
          fog: 'rgba(42,70,72,0.95)',
          pagoda: true, pagodaX: 0.63,
        }),
        tile: 1450, factor: 0.12, baseY: H + 76, h: 340,
      },
      {
        canvas: mountainTile({
          tile: 1200, height: 320, seed: 37,
          colorTop: '#162a31', color: '#0c1a20', colorDeep: '#071216',
          rim: 'rgba(172,208,196,0.18)',
          n: 6, hMin: 70, hMax: 165, wMin: 130, wMax: 280,
          fog: 'rgba(28,50,50,0.97)',
        }),
        tile: 1200, factor: 0.2, baseY: H + 128, h: 320,
      },
    ];
  }

  /** 撞一下草：x 是当时的屏幕坐标，amt 越大弯得越狠 */
  bump(x, amt = 18) {
    this.bumps.push({ x, amt });
    if (this.bumps.length > 24) this.bumps.shift();
  }

  update(dt, scroll, speed, air = null) {
    this.t += dt;
    this.scroll = scroll;

    // 被掠过的花慢慢长出花瓣来；这趟里再经过会看到一片光杆
    for (const band of this.bands) {
      for (const f of band.list) if (f.pluck > 0) f.pluck = Math.max(0, f.pluck - dt);
    }
    if (air && air.low > 0.42) {
      this.shedAcc += dt * (air.low * 8 + (air.dash ? 10 : 0));
      while (this.shedAcc >= 1) {
        this.shedAcc -= 1;
        this.pluckNear(air.x, air.dash);
      }
    } else {
      this.shedAcc = 0;
    }

    this.updateCranes(dt, speed);

    for (const m of this.motes) {
      m.x -= (speed * 0.22 + m.vx) * dt;
      m.y += Math.sin(this.t * 0.9 + m.ph) * 5 * dt;
      if (m.x < -24) {
        m.x = this.w + 24;
        m.y = 160 + Math.random() * 440;
      }
    }

    for (const f of this.fireflies) {
      f.x -= (speed * 0.34 + f.vx) * dt;
      f.y += Math.sin(this.t * 1.1 + f.ph) * 12 * dt;
      if (f.x < -40) {
        f.x = this.w + 40;
        f.y = 400 + Math.random() * 260;
      }
    }

    for (const b of this.bokeh) {
      b.x -= speed * 1.15 * dt;
      b.y += Math.sin(this.t * 0.5 + b.ph) * 4 * dt;
      if (b.x < -140) {
        b.x = this.w + 140;
        b.y = 590 + Math.random() * 150;
      }
    }

    for (const p of this.filmPetals) {
      p.x -= (speed * 0.62 + 14) * dt;
      p.y += (Math.sin(this.t * 1.3 + p.ph) * 10 + p.vy) * dt;
      p.rot += p.vr * dt;
      if (p.x < -40) {
        p.x = this.w + 30;
        p.y = this.horizon + 60 + Math.random() * (this.h - this.horizon - 120);
      }
      if (p.y > this.h + 30) p.y = this.horizon + 20;
    }

    // 草的弯会自己回弹
    const decay = Math.exp(-dt * 3.4);
    for (const b of this.bumps) {
      b.x -= speed * 1.5 * dt;
      b.amt *= decay;
    }
    while (this.bumps.length && (this.bumps[0].amt < 0.4 || this.bumps[0].x < -120)) this.bumps.shift();
  }

  /** 尾流扫过花丛：挑一朵离人最近的花，把花瓣收走 */
  pluckNear(px, dash) {
    const band = this.bands[1 + (Math.random() < (dash ? 0.72 : 0.45) ? 1 : 0)];
    const off = mod(this.scroll * band.factor, band.tileW);
    for (let i = 0; i < 8; i++) {
      const f = band.list[(Math.random() * band.list.length) | 0];
      if (f.pluck > 0) continue;
      const base = mod(f.x - off, band.tileW);
      for (let k = -1; k <= 1; k++) {
        const sx = base + k * band.tileW;
        if (Math.abs(sx - px) < 110) {
          f.pluck = 7 + Math.random() * 6;
          return;
        }
      }
    }
  }

  /** 偶尔有一队鹤从天上过去，不高不低，不等人 */
  updateCranes(dt, speed) {
    this.craneTimer -= dt;
    if (this.craneTimer <= 0) {
      this.craneTimer = 26 + Math.random() * 22;
      const n = 3 + ((Math.random() * 3) | 0);
      const baseY = 118 + Math.random() * 130;
      for (let i = 0; i < n; i++) {
        this.cranes.push({
          x: this.w + 70 + i * 54,
          y: baseY + Math.sin(i * 1.7) * 12,
          ph: Math.random() * TAU,
          drift: 46 + Math.random() * 30,
        });
      }
    }
    for (const c of this.cranes) {
      c.x -= (speed * 0.12 + c.drift) * dt;
      c.ph += dt * 4.4;
      c.y += Math.sin(c.ph * 0.35) * 4 * dt;
    }
    this.cranes = this.cranes.filter((c) => c.x > -90);
  }

  /** 重新飞一趟时，花海恢复原样 */
  clearPlucks() {
    for (const b of this.bands) for (const f of b.list) f.pluck = 0;
    this.cranes = [];
    this.craneTimer = 14 + Math.random() * 12;
    this.shedAcc = 0;
  }

  /* -------------------------------- 画 -------------------------------- */

  draw(ctx, scroll) {
    const { w, h } = this;
    ctx.clearRect(0, 0, w, h);

    if (this.sky) ctx.drawImage(this.sky, 0, 0);
    else {
      ctx.fillStyle = '#0b1622';
      ctx.fillRect(0, 0, w, this.horizon + 20);
    }

    this.drawStarTwinkle(ctx, scroll);
    this.drawMoonWisps(ctx, scroll);
    this.drawMountains(ctx, scroll);
    this.drawShafts(ctx);
    this.drawCloudSea(ctx, scroll);
    this.drawCranes(ctx);
    for (const band of this.bands) this.drawBand(ctx, band, scroll);
    this.drawMotes(ctx);
    this.drawFireflies(ctx);
  }

  drawStarTwinkle(ctx, scroll) {
    const off = mod(scroll * 0.015, this.w);
    ctx.save();
    for (let i = 0; i < this.stars.length; i += 6) {
      const s = this.stars[i];
      const x = mod(s.x - off, this.w);
      const a = 0.2 + 0.4 * (0.5 + 0.5 * Math.sin(this.t * 1.3 + s.ph));
      ctx.fillStyle = `rgba(242,242,228,${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(x, s.y, s.r, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  /** 月亮前飘过去的一缕薄云 */
  drawMoonWisps(ctx, scroll) {
    const off = mod(scroll * 0.03, 2600);
    ctx.save();

    // 高空两条很淡的云带，把夜空撑开
    ctx.globalAlpha = 0.07;
    ctx.drawImage(this.cloudCool2, mod(-scroll * 0.015, 3200) - 500, 34, 1800, 280);
    ctx.globalAlpha = 0.05;
    ctx.drawImage(this.cloudCool, mod(-scroll * 0.01 + 1100, 3200) - 500, 108, 1600, 250);

    ctx.globalAlpha = 0.16;
    ctx.drawImage(this.cloudCool2, mod(this.moonX - 260 - off, 2600) - 200, this.moonY - 70, 520, 220);
    ctx.globalAlpha = 0.11;
    ctx.drawImage(this.cloudWarm2, mod(this.moonX - 520 - off * 1.4, 2600) - 200, this.moonY + 10, 520, 220);
    ctx.restore();
  }

  drawMountains(ctx, scroll) {
    for (const L of this.layers) {
      const off = mod(scroll * L.factor, L.tile);
      for (let k = 0; k * L.tile - off < this.w + L.tile; k++) {
        const x = k * L.tile - off;
        if (x > this.w || x + L.tile < 0) continue;
        ctx.drawImage(L.canvas, x, L.baseY - L.h);
      }
    }
  }

  /** 月光漏下来的几道光柱 */
  drawShafts(ctx) {
    const mx = this.moonX;
    const my = this.moonY;
    const len = this.h * 0.98;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 5; i++) {
      const a = 1.94 + (i - 2) * 0.1 + Math.sin(this.t * 0.11 + i) * 0.012;
      const dx = Math.cos(a);
      const dy = Math.sin(a);
      const px = -dy;
      const py = dx;
      const half = 40 + i * 22;
      const flick = 0.55 + 0.45 * Math.sin(this.t * 0.5 + i * 1.7);
      const grd = ctx.createLinearGradient(mx, my, mx + dx * len, my + dy * len);
      grd.addColorStop(0, `rgba(240,244,222,${(0.075 * flick).toFixed(3)})`);
      grd.addColorStop(0.45, `rgba(226,234,208,${(0.03 * flick).toFixed(3)})`);
      grd.addColorStop(1, 'rgba(220,230,200,0)');
      ctx.fillStyle = grd;
      ctx.beginPath();
      ctx.moveTo(mx, my);
      ctx.lineTo(mx + dx * len + px * half, my + dy * len + py * half);
      ctx.lineTo(mx + dx * len - px * half, my + dy * len - py * half);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  drawCloudSea(ctx, scroll) {
    const top = this.horizon;
    const bottom = this.seaBottom;
    const w = this.w;

    // 山脚的一层雾幕
    const fog = ctx.createLinearGradient(0, top - 70, 0, bottom + 30);
    fog.addColorStop(0, 'rgba(36,60,62,0)');
    fog.addColorStop(0.34, 'rgba(52,86,82,0.4)');
    fog.addColorStop(0.66, 'rgba(34,60,58,0.76)');
    fog.addColorStop(1, 'rgba(14,30,30,0.95)');
    ctx.fillStyle = fog;
    ctx.fillRect(0, top - 70, w, bottom + 30 - (top - 70));

    // 三层云：远、中、近
    const rows = [
      { img: this.cloudCool, factor: 0.07, y: top - 46, scale: 1.32, alpha: 0.5, tile: 1900 },
      { img: this.cloudCool2, factor: 0.15, y: top + 8, scale: 1.16, alpha: 0.62, tile: 1750 },
      { img: this.cloudWarm, factor: 0.27, y: top + 64, scale: 0.98, alpha: 0.7, tile: 1580 },
      { img: this.cloudWarm2, factor: 0.4, y: top + 114, scale: 0.78, alpha: 0.55, tile: 1420 },
    ];
    for (const row of rows) {
      const off = mod(scroll * row.factor, row.tile);
      for (let k = 0; k * row.tile - off < w + row.tile; k++) {
        const x = k * row.tile - off;
        if (x > w || x + row.tile < 0) continue;
        ctx.save();
        ctx.globalAlpha = row.alpha;
        ctx.drawImage(row.img, x, row.y, 460 * row.scale, 200 * row.scale);
        ctx.restore();
      }
    }

    // 花甸上方一层薄雾，把云海与花接起来
    const veil = ctx.createLinearGradient(0, top + 96, 0, top + 190);
    veil.addColorStop(0, 'rgba(206,226,214,0)');
    veil.addColorStop(0.45, 'rgba(206,226,214,0.1)');
    veil.addColorStop(1, 'rgba(206,226,214,0)');
    ctx.fillStyle = veil;
    ctx.fillRect(0, top + 96, w, 94);

    // 月落在云上的那点暖
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.translate(this.moonX, top + 58);
    ctx.scale(1, 0.26);
    const glow = ctx.createRadialGradient(0, 0, 10, 0, 0, 460);
    glow.addColorStop(0, 'rgba(255,214,160,0.26)');
    glow.addColorStop(0.4, 'rgba(255,198,138,0.09)');
    glow.addColorStop(1, 'rgba(255,190,130,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 460, 0, TAU);
    ctx.fill();
    ctx.restore();

    // 贴近海面的云梢亮线
    ctx.save();
    ctx.strokeStyle = 'rgba(228,234,214,0.13)';
    ctx.lineWidth = 1.1;
    for (let i = 0; i < 9; i++) {
      const off = mod(scroll * 0.3 + i * 210, w + 260) - 130;
      const y = top + 88 + (i % 4) * 11;
      ctx.beginPath();
      ctx.moveTo(off, y);
      ctx.quadraticCurveTo(off + 90, y - 7, off + 190, y + 3);
      ctx.stroke();
    }
    // 月亮下面的一段云梢更亮
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(255,232,190,0.15)';
    for (let i = 0; i < 3; i++) {
      const y = top + 96 + i * 14;
      ctx.beginPath();
      ctx.moveTo(this.moonX - 170 + i * 26, y);
      ctx.quadraticCurveTo(this.moonX - 30, y - 8, this.moonX + 150, y + 2);
      ctx.stroke();
    }
    ctx.restore();
    // 云海云团：上缘受月光的浅色弧，下面压暗，云海才有体积
    const banks = [
      { y: this.horizon + 42, factor: 0.22, tile: 1600, scale: 0.82, alpha: 0.58 },
      { y: this.horizon + 88, factor: 0.36, tile: 1450, scale: 1.04, alpha: 0.78 },
    ];
    for (const row of banks) {
      const off = mod(scroll * row.factor, row.tile);
      for (let step = 0; step * row.tile - off < w + row.tile; step++) {
        const tx = step * row.tile - off;
        if (tx > w || tx + row.tile < 0) continue;
        for (const b of this.cloudBillows) {
          const bx = mod(b.x, row.tile);
          const sx = tx + bx;
          if (sx < -190 || sx > w + 190) continue;
          const y = row.y + b.dy * row.scale;
          const rw = b.rw * row.scale;
          const rh = b.rh * row.scale;
          const a = b.a * row.alpha;
          ctx.save();
          ctx.translate(sx, y);
          ctx.scale(1, rh / rw);
          const puff = ctx.createRadialGradient(0, -rw * 0.3, rw * 0.1, 0, 0, rw);
          puff.addColorStop(0, `rgba(${b.warm ? '255,242,220' : '226,240,232'},${a.toFixed(3)})`);
          puff.addColorStop(0.5, `rgba(${b.warm ? '244,228,200' : '200,222,214'},${(a * 0.4).toFixed(3)})`);
          puff.addColorStop(1, 'rgba(190,212,206,0)');
          ctx.fillStyle = puff;
          ctx.beginPath();
          ctx.arc(0, 0, rw, 0, TAU);
          ctx.fill();
          ctx.restore();

          // 云顶的受光：再叠一团更小更亮的上沿，不用硬描边
          ctx.save();
          ctx.translate(sx, y - rh * 0.42);
          ctx.scale(1, (rh * 0.5) / (rw * 0.62));
          const topG = ctx.createRadialGradient(0, 0, 0, 0, 0, rw * 0.62);
          topG.addColorStop(0, `rgba(255,244,220,${(a * 0.5).toFixed(3)})`);
          topG.addColorStop(0.55, `rgba(252,236,208,${(a * 0.22).toFixed(3)})`);
          topG.addColorStop(1, 'rgba(250,232,204,0)');
          ctx.fillStyle = topG;
          ctx.beginPath();
          ctx.arc(0, 0, rw * 0.62, 0, TAU);
          ctx.fill();
          ctx.restore();        }
      }
    }
  }

  drawCranes(ctx) {
    if (!this.cranes.length) return;
    ctx.save();
    ctx.lineCap = 'round';
    for (const c of this.cranes) {
      const f = Math.sin(c.ph);
      ctx.strokeStyle = 'rgba(12,22,24,0.55)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(c.x - 12, c.y + f * 4.5);
      ctx.quadraticCurveTo(c.x - 5, c.y - 4 - f * 5, c.x - 1, c.y);
      ctx.quadraticCurveTo(c.x + 5, c.y - 4 - f * 5, c.x + 12, c.y + f * 4.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(c.x - 6, c.y + 1.5);
      ctx.lineTo(c.x + 7, c.y + 1.5);
      ctx.stroke();
      // 背上一线薄光
      ctx.strokeStyle = 'rgba(240,232,204,0.16)';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(c.x - 7, c.y - 2 - f * 2);
      ctx.lineTo(c.x + 2, c.y - 4 - f * 3);
      ctx.stroke();
    }
    ctx.restore();
  }

  topAt(band, x) {
    const u = (x / band.tileW) * TAU;
    return (
      band.top +
      Math.sin(u * band.f1 + band.p1) * band.amp +
      Math.sin(u * band.f2 + band.p2) * band.amp * 0.45 +
      Math.sin(u * 5 + band.p2 * 1.7) * band.amp * 0.16
    );
  }

  drawBand(ctx, band, scroll) {
    const off = mod(scroll * band.factor, band.tileW);
    const { w, h } = this;

    if (!band.grad) {
      const top = band.top - band.amp * 1.8;
      const g = ctx.createLinearGradient(0, top, 0, h);
      g.addColorStop(0, band.c1);
      g.addColorStop(0.34, band.c2);
      g.addColorStop(1, band.c3);
      band.grad = g;
      const m = ctx.createLinearGradient(0, band.top - band.amp, 0, band.top + 66);
      m.addColorStop(0, 'rgba(226,238,226,0.24)');
      m.addColorStop(0.5, 'rgba(210,226,212,0.09)');
      m.addColorStop(1, 'rgba(206,218,210,0)');
      band.mist = m;
    }

    for (let step = 0; step * band.tileW - off < w + band.tileW; step++) {
      const tx = step * band.tileW - off;
      if (tx > w || tx + band.tileW < 0) continue;

      // 山脊：整块填渐变，再在脊线上压一层薄雾
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(tx, h);
      for (let x = 0; x < band.tileW; x += 18) {
        ctx.lineTo(tx + x, this.topAt(band, x));
      }
      ctx.lineTo(tx + band.tileW, this.topAt(band, band.tileW));
      ctx.lineTo(tx + band.tileW, h);
      ctx.closePath();
      ctx.clip();
      ctx.fillStyle = band.grad;
      ctx.fillRect(tx, band.top - band.amp * 2, band.tileW, h);
      ctx.fillStyle = band.mist;
      ctx.fillRect(tx, band.top - band.amp * 2, band.tileW, 74 + band.amp);
      ctx.restore();

      // 脊线一层薄光，把三层分开
      ctx.beginPath();
      for (let x = 0; x < band.tileW; x += 18) {
        const y = this.topAt(band, x);
        if (x === 0) ctx.moveTo(tx + x, y);
        else ctx.lineTo(tx + x, y);
      }
      ctx.lineTo(tx + band.tileW, this.topAt(band, band.tileW));
      ctx.strokeStyle = band.rim;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.strokeStyle = band.rim.replace(/[\d.]+\)$/, '0.08)');
      ctx.lineWidth = 6;
      ctx.stroke();

      // 坡上的石头，替花海撑几处起伏
      if (band.rocks.length) {
        ctx.save();
        for (const r of band.rocks) {
          const y = this.topAt(band, r.x) + r.dy;
          const sx = tx + r.x;
          if (sx < -90 || sx > w + 90) continue;
          const rg = ctx.createLinearGradient(0, y - r.h, 0, y + r.h);
          rg.addColorStop(0, '#1c2e25');
          rg.addColorStop(1, '#050d09');
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.moveTo(sx - r.w, y + r.h * 0.6);
          ctx.quadraticCurveTo(sx - r.w * 0.5, y - r.h * (0.3 + r.b1 * 0.7), sx, y - r.h * 0.72);
          ctx.quadraticCurveTo(sx + r.w * 0.6, y - r.h * (0.2 + r.b2 * 0.7), sx + r.w, y + r.h * 0.6);
          ctx.quadraticCurveTo(sx, y + r.h, sx - r.w, y + r.h * 0.6);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = 'rgba(190,214,198,0.13)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(sx - r.w * 0.55, y - r.h * (0.2 + r.b1 * 0.5));
          ctx.quadraticCurveTo(sx, y - r.h * 0.78, sx + r.w * 0.5, y - r.h * 0.25);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 花：越靠脊线越远、越小，越往下越近、越大
      ctx.save();
      for (const f of band.list) {
        const depth = 0.55 + (f.dy / band.dyMax) * 0.75;
        const sz = f.s * depth;
        const y = this.topAt(band, f.x) + f.dy;
        const sway = Math.sin(this.t * 1.05 + f.ph) * sz * 0.5;
        const sx = tx + f.x + sway;
        if (sx < -20 || sx > w + 20) continue;
        ctx.globalAlpha = Math.min(1, band.flowerAlpha * (0.62 + depth * 0.45));
        if (f.pluck > 0) {
          ctx.strokeStyle = 'rgba(158,178,162,0.26)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(sx, y + sz * 0.8);
          ctx.lineTo(sx, y);
          ctx.stroke();
          continue;
        }
        if (f.glow) {
          ctx.drawImage(this.goldMote, sx - sz * 1.4, y - sz * 1.4, sz * 2.8, sz * 2.8);
        }
        if (sz > 8) {
          ctx.strokeStyle = 'rgba(8,22,15,0.72)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(sx, y + sz * 0.35);
          ctx.lineTo(sx, y + sz * 0.95);
          ctx.stroke();
        }
        ctx.drawImage(this.flowers[f.sp], sx - sz / 2, y - sz / 2, sz, sz);
      }
      ctx.restore();

      // 草簇
      if (band.tuftList.length) {
        ctx.save();
        ctx.globalAlpha = band.tuftAlpha;
        const tuft = this.tufts[band.tuftKey];
        for (const t of band.tuftList) {
          const y = this.topAt(band, t.x) + t.dy;
          const sx = tx + t.x;
          if (sx < -40 || sx > w + 40) continue;
          ctx.drawImage(tuft, sx, y - 48 * t.s, 40 * t.s, 48 * t.s);
        }
        ctx.restore();
      }

      // 高草茎：站在脊线上，越出山脊一线
      if (band.stalkList.length) {
        ctx.save();
        for (const s of band.stalkList) {
          const y = this.topAt(band, s.x) + s.dy;
          const sx = tx + s.x + Math.sin(this.t * 0.9 + s.ph) * 3;
          if (sx < -50 || sx > w + 50) continue;
          ctx.globalAlpha = 0.55 + band.factor * 0.3;
          ctx.drawImage(s.sp, sx, y - 170 * s.s, 64 * s.s, 170 * s.s);
        }
        ctx.restore();
      }
    }
  }

  drawMotes(ctx) {
    ctx.save();
    for (const m of this.motes) {
      const a = m.a * (0.55 + 0.45 * Math.sin(this.t * 1.3 + m.ph));
      ctx.fillStyle = `rgba(226,238,226,${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.s, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  drawFireflies(ctx) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const f of this.fireflies) {
      const pulse = 0.5 + 0.5 * Math.sin(this.t * 1.4 + f.ph);
      const a = f.a * (0.35 + pulse * 0.65);
      ctx.globalAlpha = a;
      ctx.drawImage(this.firefly, f.x - f.s / 2, f.y - f.s / 2, f.s, f.s);
      ctx.fillStyle = `rgba(255,246,212,${(a * 0.85).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(f.x, f.y, Math.max(0.7, f.s * 0.09), 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  /** 前景：草、芦苇、松枝、几片飘近的花 */
  drawBlades(ctx, scroll) {
    const { w, h } = this;
    const tile = 760;
    const off = mod(scroll * 1.5, tile);
    ctx.save();
    ctx.fillStyle = '#05100c';
    for (let step = 0; step * tile - off < w + tile; step++) {
      const tx = step * tile - off;
      for (const b of this.blades) {
        const x = tx + b.x;
        if (x < -80 || x > w + 80) continue;
        let bend = 0;
        for (const bp of this.bumps) {
          const d = bp.x - x;
          if (d > -110 && d < 110) bend += bp.amt * (1 - Math.abs(d) / 110);
        }
        const sway = Math.sin(this.t * 1.5 + b.ph) * (3 + b.h * 0.02);
        const tipX = x + sway + bend + b.lean * b.h * 0.4;
        const tipY = h - b.h;
        ctx.beginPath();
        ctx.moveTo(x - b.w, h + 4);
        ctx.quadraticCurveTo(x - b.w * 0.4, h - b.h * 0.62, tipX, tipY);
        ctx.quadraticCurveTo(x + b.w * 0.7, h - b.h * 0.5, x + b.w, h + 4);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();

    // 芦苇：画面两角各一把，轻轻摆
    ctx.save();
    const swayL = Math.sin(this.t * 0.6) * 0.015;
    const swayR = Math.sin(this.t * 0.55 + 1.6) * 0.018;
    ctx.globalAlpha = 0.9;
    ctx.save();
    ctx.translate(10, h + 18);
    ctx.rotate(swayL);
    ctx.drawImage(this.reedL, -10, -330, 220, 330);
    ctx.restore();
    ctx.save();
    ctx.translate(w - 4, h + 18);
    ctx.rotate(swayR);
    ctx.drawImage(this.reedR, -226, -336, 224, 336);
    ctx.restore();
    ctx.restore();

    // 松枝从右上垂下来，压住月
    ctx.save();
    ctx.globalAlpha = 0.97;
    ctx.drawImage(this.pine, w - 590, -46, 640, 343);
    ctx.restore();

    // 镜头前飘过的花瓣
    ctx.save();
    for (const p of this.filmPetals) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = p.a;
      ctx.drawImage(this.petalBlur[p.sp], -p.s, -p.s * 1.2, p.s * 2, p.s * 2);
      ctx.restore();
    }
    ctx.restore();

    // 贴镜头的虚焦花光：只压在下缘，制造景深
    ctx.save();
    for (const b of this.bokeh) {
      ctx.globalAlpha = b.a;
      ctx.drawImage(this.bokehSprites[b.sp], b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
    }
    ctx.restore();
  }

  /** 统一调色：压一层青，补一层月光的暖，再压住画面四边 */
  drawGrade(ctx) {
    const { w, h } = this;
    ctx.save();

    // 青绿压暗，主要吃在近景
    const cool = ctx.createLinearGradient(0, 0, 0, h);
    cool.addColorStop(0, 'rgba(10,26,32,0.05)');
    cool.addColorStop(0.5, 'rgba(8,22,24,0.08)');
    cool.addColorStop(1, 'rgba(4,12,12,0.24)');
    ctx.fillStyle = cool;
    ctx.fillRect(0, 0, w, h);

    // 月光余晖
    ctx.globalCompositeOperation = 'lighter';
    const warm = ctx.createRadialGradient(this.moonX, this.moonY, 20, this.moonX, this.moonY, 620);
    warm.addColorStop(0, 'rgba(255,214,150,0.09)');
    warm.addColorStop(0.45, 'rgba(255,192,126,0.035)');
    warm.addColorStop(1, 'rgba(255,184,118,0)');
    ctx.fillStyle = warm;
    ctx.fillRect(0, 0, w, h);

    // 地平线一层薄光
    const band = ctx.createLinearGradient(0, this.horizon - 40, 0, this.horizon + 80);
    band.addColorStop(0, 'rgba(255,220,168,0)');
    band.addColorStop(0.5, 'rgba(255,214,160,0.045)');
    band.addColorStop(1, 'rgba(255,208,150,0)');
    ctx.fillStyle = band;
    ctx.fillRect(0, this.horizon - 40, w, 120);
    ctx.restore();

    // 四边压暗
    ctx.save();
    const vig = ctx.createRadialGradient(w * 0.5, h * 0.46, h * 0.3, w * 0.5, h * 0.5, h * 0.95);
    vig.addColorStop(0, 'rgba(2,5,8,0)');
    vig.addColorStop(0.62, 'rgba(2,5,8,0.12)');
    vig.addColorStop(1, 'rgba(1,3,6,0.5)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

    // 脚下一层压到近黑，托住花海
    const deep = ctx.createLinearGradient(0, h - 190, 0, h);
    deep.addColorStop(0, 'rgba(2,6,6,0)');
    deep.addColorStop(1, 'rgba(2,6,6,0.34)');
    ctx.fillStyle = deep;
    ctx.fillRect(0, h - 190, w, 190);
    ctx.restore();
  }

  /** 压一层噪点，抵消大面积渐变的塑料感 */
  drawGrain(ctx) {
    if (!this.grainPat) {
      const c = makeCanvas(128, 128);
      const g = c.getContext('2d');
      const img = g.createImageData(128, 128);
      for (let i = 0; i < img.data.length; i += 4) {
        const v = 120 + Math.random() * 135;
        img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
        img.data[i + 3] = 255;
      }
      g.putImageData(img, 0, 0);
      this.grainPat = ctx.createPattern(c, 'repeat');
    }
    ctx.save();
    ctx.globalAlpha = 0.05;
    ctx.globalCompositeOperation = 'overlay';
    ctx.fillStyle = this.grainPat;
    ctx.fillRect(0, 0, this.w, this.h);
    ctx.restore();
  }
}
