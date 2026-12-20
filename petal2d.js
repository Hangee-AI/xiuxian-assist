// src/fonts.js
var STYLE_ID = "lingxu-serif-font";
var FONT_URL = "./assets/fonts/NotoSerifSC-subset.woff2";
function ensureSerifFont() {
  if (!FONT_URL || typeof document === "undefined" || document.getElementById(STYLE_ID)) return;
  const href = new URL(FONT_URL, document.baseURI).href;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `@font-face{font-family:"Lingxu Serif";src:url("${href}") format("woff2");font-weight:200 900;font-style:normal;font-display:swap}`;
  document.head.appendChild(style);
}

// src/petal/world.js
var TAU = Math.PI * 2;
function mulberry32(a) {
  return function() {
    a |= 0;
    a = a + 1831565813 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
var mod = (v, m) => (v % m + m) % m;
var clamp = (v, a, b) => v < a ? a : v > b ? b : v;
function makeCanvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}
function soft(size, inner, mid, midStop = 0.42) {
  const c = makeCanvas(size, size);
  const g = c.getContext("2d");
  const r = size / 2;
  const grd = g.createRadialGradient(r, r, 0, r, r, r);
  grd.addColorStop(0, inner);
  grd.addColorStop(midStop, mid);
  grd.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, size, size);
  return c;
}
function flowerSprite(petal, deep, core) {
  const S = 32;
  const c = makeCanvas(S, S);
  const g = c.getContext("2d");
  g.translate(S / 2, S / 2);
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * TAU - Math.PI / 2;
    g.save();
    g.rotate(a);
    const grd = g.createRadialGradient(0, -3.2, 0.5, 0, -6.8, 7.6);
    grd.addColorStop(0, "#fffaf0");
    grd.addColorStop(0.52, petal);
    grd.addColorStop(1, deep);
    g.fillStyle = grd;
    g.beginPath();
    g.ellipse(0, -6.6, 3.5, 6.3, 0, 0, TAU);
    g.fill();
    g.restore();
  }
  const cg = g.createRadialGradient(0, 0, 0.2, 0, 0, 2.8);
  cg.addColorStop(0, "#fff6d4");
  cg.addColorStop(0.6, core);
  cg.addColorStop(1, "rgba(146,104,52,0.9)");
  g.fillStyle = cg;
  g.beginPath();
  g.arc(0, 0, 2.4, 0, TAU);
  g.fill();
  g.fillStyle = "rgba(128,94,48,0.45)";
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * TAU;
    g.beginPath();
    g.arc(Math.cos(a) * 1.2, Math.sin(a) * 1.2, 0.34, 0, TAU);
    g.fill();
  }
  return c;
}
function tuftSprite(color, seed, n = 6, hgt = 40) {
  const W2 = 40;
  const H2 = 48;
  const c = makeCanvas(W2, H2);
  const g = c.getContext("2d");
  const rnd = mulberry32(seed);
  g.strokeStyle = color;
  g.lineCap = "round";
  for (let i = 0; i < n; i++) {
    const bx = 5 + rnd() * 30;
    const h = hgt * (0.5 + rnd() * 0.7);
    const tip = bx + (rnd() - 0.5) * 22;
    g.lineWidth = 1.1 + rnd() * 1.2;
    g.beginPath();
    g.moveTo(bx, H2);
    g.quadraticCurveTo(bx + (tip - bx) * 0.25, H2 - h * 0.62, tip, H2 - h);
    g.stroke();
  }
  return c;
}
function stalkSprite(seed) {
  const W2 = 64;
  const H2 = 170;
  const c = makeCanvas(W2, H2);
  const g = c.getContext("2d");
  const rnd = mulberry32(seed);
  g.lineCap = "round";
  for (let k = 0; k < 3; k++) {
    const bx = 16 + rnd() * 32;
    const tipX = bx + (rnd() - 0.5) * 26;
    const tipY = 12 + rnd() * 34;
    g.strokeStyle = "rgba(9,22,17,0.92)";
    g.lineWidth = 1.2 + rnd() * 0.8;
    g.beginPath();
    g.moveTo(bx, H2);
    g.quadraticCurveTo(bx + (tipX - bx) * 0.2, H2 * 0.5, tipX, tipY);
    g.stroke();
    g.strokeStyle = "rgba(18,34,26,0.85)";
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
    g.strokeStyle = "rgba(10,24,18,0.72)";
    g.lineWidth = 1.1;
    g.beginPath();
    g.moveTo(bx, H2 * 0.62);
    g.quadraticCurveTo(bx - 14, H2 * 0.45, bx - 22, H2 * 0.3);
    g.stroke();
  }
  return c;
}
function cloudSprite(seed, warm) {
  const W2 = 460;
  const H2 = 200;
  const c = makeCanvas(W2, H2);
  const g = c.getContext("2d");
  const rnd = mulberry32(seed);
  const rgb = warm ? "255,236,206" : "206,226,222";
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
  for (let i = 0; i < 7; i++) {
    const x = 90 + rnd() * 280;
    const y = 74 + rnd() * 40;
    const r = 18 + rnd() * 34;
    const grd = g.createRadialGradient(x, y, 0, x, y, r);
    grd.addColorStop(0, warm ? "rgba(255,246,220,0.5)" : "rgba(224,238,232,0.4)");
    grd.addColorStop(1, "rgba(230,240,232,0)");
    g.fillStyle = grd;
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.fill();
  }
  return c;
}
function pineSprite(seed) {
  const W2 = 560;
  const H2 = 300;
  const c = makeCanvas(W2, H2);
  const g = c.getContext("2d");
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
  g.lineCap = "round";
  for (let i = 1; i < spine.length; i++) {
    const u = i / spine.length;
    g.strokeStyle = "rgba(4,10,8,0.98)";
    g.lineWidth = 11 * (1 - u) + 1.6;
    g.beginPath();
    g.moveTo(spine[i - 1][0], spine[i - 1][1]);
    g.lineTo(spine[i][0], spine[i][1]);
    g.stroke();
  }
  for (let i = 3; i < spine.length - 1; i++) {
    const [x, y] = spine[i];
    const [nx, ny] = spine[i + 1];
    const dx = nx - x;
    const dy = ny - y;
    const len = Math.hypot(dx, dy) || 1;
    const tx = dx / len;
    const ty = dy / len;
    const side = i % 2 ? 1 : -1;
    const ex = x + side * 26 + tx * 10;
    const ey = y + 22 + Math.abs(ty) * 10;
    g.strokeStyle = "rgba(5,12,10,0.95)";
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + side * 14, y + 12, ex, ey);
    g.stroke();
    const fans = [
      [ex, ey, 12],
      [x + side * 10, y + 8, 8]
    ];
    for (const [fx, fy, n] of fans) {
      for (let k = 0; k < n; k++) {
        const a = Math.PI * 0.5 + (k / (n - 1) - 0.5) * 2.1 + side * 0.2;
        const l = 14 + rnd() * 24;
        const px = fx + Math.cos(a) * l * 0.55;
        const py = fy + Math.sin(a) * l * 0.55;
        g.strokeStyle = "rgba(5,13,10,0.92)";
        g.lineWidth = 1 + rnd() * 0.6;
        g.beginPath();
        g.moveTo(fx, fy);
        g.quadraticCurveTo(px - 4, py + 2, px + Math.cos(a) * l * 0.5, py + Math.sin(a) * l * 0.5);
        g.stroke();
      }
    }
    if (i % 3 === 0) {
      g.strokeStyle = "rgba(150,190,172,0.12)";
      g.lineWidth = 0.9;
      g.beginPath();
      g.moveTo(ex, ey);
      g.lineTo(ex + 16, ey + 16);
      g.stroke();
    }
  }
  const cones = [
    [330, 96],
    [176, 158]
  ];
  for (const [cx, cy] of cones) {
    g.fillStyle = "rgba(6,14,11,0.95)";
    g.beginPath();
    g.ellipse(cx, cy, 5.5, 9, -0.3, 0, TAU);
    g.fill();
  }
  return c;
}
function reedSprite(seed) {
  const W2 = 240;
  const H2 = 360;
  const c = makeCanvas(W2, H2);
  const g = c.getContext("2d");
  const rnd = mulberry32(seed);
  g.lineCap = "round";
  for (let i = 0; i < 7; i++) {
    const bx = 30 + rnd() * 180;
    const h = 190 + rnd() * 150;
    const tipX = bx + (rnd() - 0.5) * 60;
    const tipY = H2 - h;
    g.strokeStyle = "rgba(5,13,11,0.94)";
    g.lineWidth = 1.2 + rnd() * 1.1;
    g.beginPath();
    g.moveTo(bx, H2);
    g.quadraticCurveTo(bx + (tipX - bx) * 0.2, H2 - h * 0.55, tipX, tipY);
    g.stroke();
    g.strokeStyle = "rgba(9,20,16,0.9)";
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
    g.strokeStyle = "rgba(6,16,12,0.8)";
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(bx, H2 * 0.55);
    g.quadraticCurveTo(bx + (i % 2 ? 26 : -26), H2 * 0.48, bx + (i % 2 ? 40 : -42), H2 * 0.66);
    g.stroke();
  }
  return c;
}
function pagodaSprite() {
  const W2 = 44;
  const H2 = 78;
  const c = makeCanvas(W2, H2);
  const g = c.getContext("2d");
  const cx = W2 / 2;
  g.fillStyle = "#071118";
  g.fillRect(cx - 13, H2 - 6, 26, 4);
  const tier = (top, w, body) => {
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
  g.fillStyle = "rgba(232,201,138,0.5)";
  g.fillRect(cx - 0.8, 1, 1.6, 6);
  g.fillStyle = "rgba(244,204,140,0.7)";
  g.fillRect(cx - 2, 31, 4, 4);
  g.fillStyle = "rgba(244,204,140,0.36)";
  g.fillRect(cx - 1.6, 48, 3.2, 3.5);
  return c;
}
function mountainTile(o) {
  const c = makeCanvas(o.tile, o.height);
  const g = c.getContext("2d");
  const rnd = mulberry32(o.seed);
  const peaks = [];
  for (let i = 0; i < o.n; i++) {
    const hw = o.wMin + rnd() * (o.wMax - o.wMin);
    peaks.push({
      cx: rnd() * o.tile,
      hwL: hw * (0.72 + rnd() * 0.7),
      hwR: hw * (0.72 + rnd() * 0.7),
      h: o.hMin + rnd() * (o.hMax - o.hMin),
      k: 1.05 + rnd() * 0.8
    });
  }
  const ridgeY = (x) => {
    let h = 0;
    for (const p of peaks) {
      let dx = x - p.cx;
      if (dx > o.tile / 2) dx -= o.tile;
      if (dx < -o.tile / 2) dx += o.tile;
      const hw = dx < 0 ? p.hwL : p.hwR;
      const u2 = 1 - Math.abs(dx) / hw;
      if (u2 > 0) h = Math.max(h, p.h * Math.pow(u2, p.k));
    }
    const u = x / o.tile * TAU;
    h += Math.sin(u * 9 + 1.1) * 2.6 + Math.sin(u * 17 + 0.4) * 1.2;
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
  g.save();
  g.clip();
  for (let i = 0; i < 110; i++) {
    const x = rnd() * o.tile;
    const y = ridgeY(x) + 4 + rnd() * 150;
    const len = 16 + rnd() * 56;
    g.strokeStyle = rnd() > 0.55 ? "rgba(196,220,214,0.035)" : "rgba(2,8,10,0.14)";
    g.lineWidth = 0.8 + rnd() * 1.6;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + (rnd() - 0.5) * 10, y + len);
    g.stroke();
  }
  for (let i = 0; i < 5; i++) {
    const x = rnd() * o.tile;
    const top = ridgeY(x);
    const grd = g.createLinearGradient(0, top, 0, top + 60);
    grd.addColorStop(0, "rgba(198,224,214,0.08)");
    grd.addColorStop(1, "rgba(198,224,214,0)");
    g.fillStyle = grd;
    g.fillRect(x - 40, top, 80, 60);
  }
  g.restore();
  g.beginPath();
  for (let x = 0; x <= o.tile; x += 4) {
    if (x === 0) g.moveTo(x, ridgeY(x));
    else g.lineTo(x, ridgeY(x));
  }
  g.strokeStyle = o.rim;
  g.lineWidth = 1.3;
  g.stroke();
  const fog = g.createLinearGradient(0, o.height - 120, 0, o.height);
  fog.addColorStop(0, "rgba(30,52,56,0)");
  fog.addColorStop(1, o.fog);
  g.fillStyle = fog;
  g.fillRect(0, o.height - 120, o.tile, 120);
  if (o.waterfall) {
    const wx = o.waterfallX * o.tile;
    const wy = ridgeY(wx) + 6;
    const wg = g.createLinearGradient(0, wy, 0, wy + 58);
    wg.addColorStop(0, "rgba(226,238,226,0.3)");
    wg.addColorStop(1, "rgba(226,238,226,0)");
    g.strokeStyle = wg;
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(wx, wy);
    g.lineTo(wx + 1, wy + 56);
    g.stroke();
    const mist = g.createRadialGradient(wx, wy + 60, 0, wx, wy + 60, 26);
    mist.addColorStop(0, "rgba(216,232,224,0.14)");
    mist.addColorStop(1, "rgba(216,232,224,0)");
    g.fillStyle = mist;
    g.beginPath();
    g.arc(wx, wy + 60, 26, 0, TAU);
    g.fill();
  }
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
var World = class {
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
    this.moonHalo = soft(440, "rgba(255,248,228,0.55)", "rgba(255,220,168,0.12)", 0.16);
    this.moonGlow = soft(300, "rgba(255,222,158,0.30)", "rgba(255,196,126,0.06)", 0.3);
    this.firefly = soft(64, "rgba(255,232,174,0.95)", "rgba(255,200,124,0.24)", 0.24);
    this.goldMote = soft(48, "rgba(255,238,200,0.9)", "rgba(255,214,158,0.18)", 0.3);
    this.flowers = {
      pale: flowerSprite("#f1d9dc", "#d2a6ad", "#f6e0a8"),
      white: flowerSprite("#efe9d8", "#c4bda6", "#f3e0aa"),
      gold: flowerSprite("#ecd29a", "#c09752", "#f9e8b8"),
      blue: flowerSprite("#c6dbe2", "#8fb0be", "#eaf3ee"),
      jade: flowerSprite("#d8e8d5", "#a0bda3", "#f2e8b4"),
      rose: flowerSprite("#e9c3bd", "#c1938d", "#f7e0ae"),
      red: flowerSprite("#dfa49c", "#a96862", "#f0d19a")
    };
    this.tufts = {
      far: tuftSprite("#1a3028", 7, 5, 26),
      mid: tuftSprite("#11261e", 13, 6, 36),
      near: tuftSprite("#081711", 21, 7, 48)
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
      this.petalSprite("#f4dde2", "#c9a7ae"),
      this.petalSprite("#f2ead8", "#c3bba4"),
      this.petalSprite("#f0d49c", "#c19a58"),
      this.petalSprite("#cfe0e6", "#9bb4c0")
    ];
    this.petalBlur = this.petalFilm.map((p) => this.blurPetal(p));
    this.build();
  }
  blurPetal(src) {
    const c = makeCanvas(64, 64);
    const g = c.getContext("2d");
    try {
      g.filter = "blur(3.5px)";
    } catch (e) {
    }
    g.drawImage(src, 8, 8, 48, 48);
    g.filter = "none";
    return c;
  }
  petalSprite(a, b) {
    const c = makeCanvas(40, 40);
    const g = c.getContext("2d");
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
    g.strokeStyle = "rgba(255,252,244,0.35)";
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
        ph: rnd() * TAU
      });
    }
    this.clouds = [];
    for (let i = 0; i < 8; i++) {
      this.clouds.push({
        x: rnd() * 2400,
        y: 54 + rnd() * 150,
        s: 0.5 + rnd() * 0.8,
        a: 0.07 + rnd() * 0.12
      });
    }
    this.cloudBillows = [];
    const cb = mulberry32(9182);
    for (let i = 0; i < 34; i++) {
      this.cloudBillows.push({
        x: cb() * 1600,
        dy: cb() * 38,
        rw: 48 + cb() * 70,
        rh: 20 + cb() * 24,
        a: 0.3 + cb() * 0.28,
        warm: cb() < 0.55
      });
    }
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
        tuftKey: o.tuftKey || "mid",
        tuftAlpha: o.tuftAlpha || 0.6,
        stalkCount: o.stalks || 0,
        grad: null,
        mist: null,
        list: [],
        tuftList: [],
        stalkList: [],
        rocks: []
      };
      const clusterN = Math.max(1, Math.round(o.flowers / 4.4));
      for (let c = 0; c < clusterN; c++) {
        const cx = rnd() * band.tileW;
        const cdy = band.dyMin + rnd() * (band.dyMax - band.dyMin);
        const patch = Math.sin(cx / band.tileW * TAU * 2 + c * 1.7);
        let sp = band.sprites[rnd() * band.sprites.length | 0];
        if (patch > 0.35 && band.sprites.includes("rose")) sp = "rose";
        else if (patch < -0.4 && band.sprites.includes("blue")) sp = "blue";
        else if (patch > 0.55 && band.sprites.includes("gold")) sp = "gold";
        const n = 3 + (rnd() * 4 | 0);
        for (let k = 0; k < n; k++) {
          band.list.push({
            x: mod(cx + (rnd() - 0.5) * 62, band.tileW),
            dy: clamp(cdy + (rnd() - 0.5) * 34, band.dyMin, band.dyMax),
            s: (band.sizeMin + rnd() * (band.sizeMax - band.sizeMin)) * (0.78 + rnd() * 0.44),
            sp: rnd() < 0.72 ? sp : band.sprites[rnd() * band.sprites.length | 0],
            ph: rnd() * TAU,
            glow: rnd() < 0.035,
            pluck: 0
          });
        }
      }
      for (let i = 0; i < band.tufts; i++) {
        band.tuftList.push({
          x: rnd() * band.tileW,
          dy: 10 + rnd() * 58,
          s: 0.55 + rnd() * 0.9,
          ph: rnd() * TAU
        });
      }
      for (let i = 0; i < band.stalkCount; i++) {
        band.stalkList.push({
          x: rnd() * band.tileW,
          dy: 6 + rnd() * 34,
          s: 0.34 + rnd() * 0.34,
          ph: rnd() * TAU,
          sp: this.stalks[rnd() * this.stalks.length | 0]
        });
      }
      for (let i = 0; i < (o.rocks || 0); i++) {
        band.rocks.push({
          x: rnd() * band.tileW,
          dy: 20 + rnd() * 96,
          w: 26 + rnd() * 64,
          h: 10 + rnd() * 22,
          b1: rnd(),
          b2: rnd()
        });
      }
      return band;
    };
    this.bands = [
      mkBand({
        tileW: 1240,
        factor: 0.45,
        top: 372,
        amp: 17,
        f1: 1,
        f2: 2,
        c1: "#456157",
        c2: "#2a4239",
        c3: "#1a2f28",
        rim: "rgba(214,236,224,0.24)",
        flowers: 170,
        fAlpha: 0.6,
        sizeMin: 5,
        sizeMax: 10,
        dyMin: 6,
        dyMax: 80,
        sprites: ["white", "pale", "blue", "white", "pale"],
        tuftKey: "far",
        tuftAlpha: 0.42,
        tufts: 20
      }),
      mkBand({
        tileW: 1010,
        factor: 0.68,
        top: 462,
        amp: 26,
        f1: 2,
        f2: 3,
        c1: "#3b584a",
        c2: "#223c32",
        c3: "#122620",
        rim: "rgba(214,236,224,0.3)",
        flowers: 140,
        fAlpha: 0.84,
        sizeMin: 9,
        sizeMax: 15,
        dyMin: 8,
        dyMax: 126,
        sprites: ["pale", "white", "gold", "jade", "pale", "rose", "red"],
        tufts: 38,
        tuftKey: "mid",
        tuftAlpha: 0.62,
        stalks: 3,
        rocks: 2
      }),
      mkBand({
        tileW: 820,
        factor: 1,
        top: 566,
        amp: 34,
        f1: 1,
        f2: 3,
        c1: "#2e4c3c",
        c2: "#173026",
        c3: "#07120d",
        rim: "rgba(222,240,224,0.34)",
        flowers: 100,
        fAlpha: 1,
        sizeMin: 14,
        sizeMax: 24,
        dyMin: 10,
        dyMax: 158,
        sprites: ["pale", "gold", "white", "rose", "pale", "red", "white"],
        tufts: 58,
        tuftKey: "near",
        tuftAlpha: 0.8,
        stalks: 6,
        rocks: 4
      })
    ];
    this.blades = [];
    const brnd = mulberry32(777);
    for (let i = 0; i < 36; i++) {
      this.blades.push({
        x: brnd() * 760,
        h: 62 + brnd() * 124,
        w: 3.2 + brnd() * 4.2,
        ph: brnd() * TAU,
        lean: (brnd() - 0.5) * 0.5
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
        a: 0.12 + rnd() * 0.28
      });
    }
    this.fireflies = [];
    for (let i = 0; i < 18; i++) {
      this.fireflies.push({
        x: rnd() * this.w,
        y: 400 + rnd() * 260,
        vx: 4 + rnd() * 10,
        ph: rnd() * TAU,
        s: 8 + rnd() * 8,
        a: 0.2 + rnd() * 0.28
      });
    }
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
        sp: rnd() * this.petalBlur.length | 0
      });
    }
    this.bokehSprites = [
      soft(160, "rgba(248,226,232,0.42)", "rgba(240,208,218,0.16)", 0.32),
      soft(160, "rgba(250,236,204,0.36)", "rgba(240,214,160,0.14)", 0.32),
      soft(160, "rgba(214,236,232,0.3)", "rgba(190,220,216,0.12)", 0.32)
    ];
    this.bokeh = [];
    for (let i = 0; i < 7; i++) {
      this.bokeh.push({
        x: rnd() * this.w,
        y: 590 + rnd() * 150,
        r: 34 + rnd() * 58,
        a: 0.05 + rnd() * 0.07,
        sp: rnd() * 3 | 0,
        ph: rnd() * TAU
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
    const g = c.getContext("2d");
    const mx = this.moonX;
    const my = this.moonY;
    const grd = g.createLinearGradient(0, 0, 0, this.horizon + 20);
    grd.addColorStop(0, "#04070e");
    grd.addColorStop(0.24, "#071321");
    grd.addColorStop(0.46, "#0e2331");
    grd.addColorStop(0.64, "#173842");
    grd.addColorStop(0.8, "#24504c");
    grd.addColorStop(1, "#3c5f53");
    g.fillStyle = grd;
    g.fillRect(0, 0, w, h);
    const rnd = mulberry32(55);
    g.save();
    g.globalCompositeOperation = "lighter";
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
    for (const s of this.stars) {
      const a = 0.16 + 0.3 * rnd();
      g.fillStyle = `rgba(240,240,226,${a.toFixed(3)})`;
      g.beginPath();
      g.arc(s.x, s.y, s.r, 0, TAU);
      g.fill();
    }
    for (let i = 0; i < 5; i++) {
      const x = 60 + rnd() * (w - 120);
      const y = 20 + rnd() * 150;
      g.strokeStyle = "rgba(240,244,232,0.22)";
      g.lineWidth = 0.8;
      g.beginPath();
      g.moveTo(x - 4, y);
      g.lineTo(x + 4, y);
      g.moveTo(x, y - 4);
      g.lineTo(x, y + 4);
      g.stroke();
      g.fillStyle = "rgba(255,252,240,0.75)";
      g.beginPath();
      g.arc(x, y, 1.1, 0, TAU);
      g.fill();
    }
    g.save();
    g.globalCompositeOperation = "lighter";
    g.globalAlpha = 0.85;
    g.drawImage(this.moonHalo, mx - 220, my - 220, 440, 440);
    g.restore();
    const R = 44;
    const halo = g.createRadialGradient(mx, my, R * 0.2, mx, my, R * 2.6);
    halo.addColorStop(0, "rgba(255,250,232,0.5)");
    halo.addColorStop(0.34, "rgba(255,236,196,0.16)");
    halo.addColorStop(1, "rgba(255,222,170,0)");
    g.fillStyle = halo;
    g.beginPath();
    g.arc(mx, my, R * 2.6, 0, TAU);
    g.fill();
    g.save();
    g.beginPath();
    g.arc(mx, my, R, 0, TAU);
    g.clip();
    const disk = g.createRadialGradient(mx - 12, my - 14, 4, mx, my, R);
    disk.addColorStop(0, "#fffdf2");
    disk.addColorStop(0.6, "#f6eccf");
    disk.addColorStop(1, "#e4ceA6");
    g.fillStyle = disk;
    g.fillRect(mx - R, my - R, R * 2, R * 2);
    g.fillStyle = "rgba(186,168,132,0.16)";
    for (const [ox, oy, r] of [
      [-12, -10, 12],
      [8, 4, 9],
      [-4, 18, 7],
      [16, -16, 6]
    ]) {
      g.beginPath();
      g.arc(mx + ox, my + oy, r, 0, TAU);
      g.fill();
    }
    g.restore();
    g.strokeStyle = "rgba(255,252,238,0.5)";
    g.lineWidth = 1;
    g.beginPath();
    g.arc(mx, my, R - 0.5, 0, TAU);
    g.stroke();
    const warm = g.createRadialGradient(mx, this.horizon + 20, 20, mx, this.horizon + 20, 640);
    warm.addColorStop(0, "rgba(255,206,148,0.2)");
    warm.addColorStop(0.5, "rgba(255,190,132,0.07)");
    warm.addColorStop(1, "rgba(255,180,120,0)");
    g.fillStyle = warm;
    g.fillRect(0, this.horizon * 0.5, w, h - this.horizon * 0.5);
    this.sky = c;
  }
  buildLayers() {
    const H2 = this.horizon;
    this.layers = [
      {
        canvas: mountainTile({
          tile: 1700,
          height: 330,
          seed: 11,
          colorTop: "#5a7d80",
          color: "#456568",
          colorDeep: "#3a5558",
          rim: "rgba(214,236,228,0.34)",
          n: 6,
          hMin: 80,
          hMax: 175,
          wMin: 160,
          wMax: 350,
          fog: "rgba(70,98,96,0.92)",
          waterfall: true,
          waterfallX: 0.31
        }),
        tile: 1700,
        factor: 0.05,
        baseY: H2 + 26,
        h: 330
      },
      {
        canvas: mountainTile({
          tile: 1450,
          height: 340,
          seed: 23,
          colorTop: "#33525b",
          color: "#233c46",
          colorDeep: "#1b3039",
          rim: "rgba(200,228,220,0.24)",
          n: 7,
          hMin: 95,
          hMax: 200,
          wMin: 150,
          wMax: 330,
          fog: "rgba(42,70,72,0.95)",
          pagoda: true,
          pagodaX: 0.63
        }),
        tile: 1450,
        factor: 0.12,
        baseY: H2 + 76,
        h: 340
      },
      {
        canvas: mountainTile({
          tile: 1200,
          height: 320,
          seed: 37,
          colorTop: "#162a31",
          color: "#0c1a20",
          colorDeep: "#071216",
          rim: "rgba(172,208,196,0.18)",
          n: 6,
          hMin: 70,
          hMax: 165,
          wMin: 130,
          wMax: 280,
          fog: "rgba(28,50,50,0.97)"
        }),
        tile: 1200,
        factor: 0.2,
        baseY: H2 + 128,
        h: 320
      }
    ];
  }
  /** 撞一下草：x 是当时的屏幕坐标，amt 越大弯得越狠 */
  bump(x, amt = 18) {
    this.bumps.push({ x, amt });
    if (this.bumps.length > 24) this.bumps.shift();
  }
  update(dt, scroll2, speed, air = null) {
    this.t += dt;
    this.scroll = scroll2;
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
      const f = band.list[Math.random() * band.list.length | 0];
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
      const n = 3 + (Math.random() * 3 | 0);
      const baseY = 118 + Math.random() * 130;
      for (let i = 0; i < n; i++) {
        this.cranes.push({
          x: this.w + 70 + i * 54,
          y: baseY + Math.sin(i * 1.7) * 12,
          ph: Math.random() * TAU,
          drift: 46 + Math.random() * 30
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
  draw(ctx2, scroll2) {
    const { w, h } = this;
    ctx2.clearRect(0, 0, w, h);
    if (this.sky) ctx2.drawImage(this.sky, 0, 0);
    else {
      ctx2.fillStyle = "#0b1622";
      ctx2.fillRect(0, 0, w, this.horizon + 20);
    }
    this.drawStarTwinkle(ctx2, scroll2);
    this.drawMoonWisps(ctx2, scroll2);
    this.drawMountains(ctx2, scroll2);
    this.drawShafts(ctx2);
    this.drawCloudSea(ctx2, scroll2);
    this.drawCranes(ctx2);
    for (const band of this.bands) this.drawBand(ctx2, band, scroll2);
    this.drawMotes(ctx2);
    this.drawFireflies(ctx2);
  }
  drawStarTwinkle(ctx2, scroll2) {
    const off = mod(scroll2 * 0.015, this.w);
    ctx2.save();
    for (let i = 0; i < this.stars.length; i += 6) {
      const s = this.stars[i];
      const x = mod(s.x - off, this.w);
      const a = 0.2 + 0.4 * (0.5 + 0.5 * Math.sin(this.t * 1.3 + s.ph));
      ctx2.fillStyle = `rgba(242,242,228,${a.toFixed(3)})`;
      ctx2.beginPath();
      ctx2.arc(x, s.y, s.r, 0, TAU);
      ctx2.fill();
    }
    ctx2.restore();
  }
  /** 月亮前飘过去的一缕薄云 */
  drawMoonWisps(ctx2, scroll2) {
    const off = mod(scroll2 * 0.03, 2600);
    ctx2.save();
    ctx2.globalAlpha = 0.07;
    ctx2.drawImage(this.cloudCool2, mod(-scroll2 * 0.015, 3200) - 500, 34, 1800, 280);
    ctx2.globalAlpha = 0.05;
    ctx2.drawImage(this.cloudCool, mod(-scroll2 * 0.01 + 1100, 3200) - 500, 108, 1600, 250);
    ctx2.globalAlpha = 0.16;
    ctx2.drawImage(this.cloudCool2, mod(this.moonX - 260 - off, 2600) - 200, this.moonY - 70, 520, 220);
    ctx2.globalAlpha = 0.11;
    ctx2.drawImage(this.cloudWarm2, mod(this.moonX - 520 - off * 1.4, 2600) - 200, this.moonY + 10, 520, 220);
    ctx2.restore();
  }
  drawMountains(ctx2, scroll2) {
    for (const L of this.layers) {
      const off = mod(scroll2 * L.factor, L.tile);
      for (let k = 0; k * L.tile - off < this.w + L.tile; k++) {
        const x = k * L.tile - off;
        if (x > this.w || x + L.tile < 0) continue;
        ctx2.drawImage(L.canvas, x, L.baseY - L.h);
      }
    }
  }
  /** 月光漏下来的几道光柱 */
  drawShafts(ctx2) {
    const mx = this.moonX;
    const my = this.moonY;
    const len = this.h * 0.98;
    ctx2.save();
    ctx2.globalCompositeOperation = "lighter";
    for (let i = 0; i < 5; i++) {
      const a = 1.94 + (i - 2) * 0.1 + Math.sin(this.t * 0.11 + i) * 0.012;
      const dx = Math.cos(a);
      const dy = Math.sin(a);
      const px = -dy;
      const py = dx;
      const half = 40 + i * 22;
      const flick = 0.55 + 0.45 * Math.sin(this.t * 0.5 + i * 1.7);
      const grd = ctx2.createLinearGradient(mx, my, mx + dx * len, my + dy * len);
      grd.addColorStop(0, `rgba(240,244,222,${(0.075 * flick).toFixed(3)})`);
      grd.addColorStop(0.45, `rgba(226,234,208,${(0.03 * flick).toFixed(3)})`);
      grd.addColorStop(1, "rgba(220,230,200,0)");
      ctx2.fillStyle = grd;
      ctx2.beginPath();
      ctx2.moveTo(mx, my);
      ctx2.lineTo(mx + dx * len + px * half, my + dy * len + py * half);
      ctx2.lineTo(mx + dx * len - px * half, my + dy * len - py * half);
      ctx2.closePath();
      ctx2.fill();
    }
    ctx2.restore();
  }
  drawCloudSea(ctx2, scroll2) {
    const top = this.horizon;
    const bottom = this.seaBottom;
    const w = this.w;
    const fog = ctx2.createLinearGradient(0, top - 70, 0, bottom + 30);
    fog.addColorStop(0, "rgba(36,60,62,0)");
    fog.addColorStop(0.34, "rgba(52,86,82,0.4)");
    fog.addColorStop(0.66, "rgba(34,60,58,0.76)");
    fog.addColorStop(1, "rgba(14,30,30,0.95)");
    ctx2.fillStyle = fog;
    ctx2.fillRect(0, top - 70, w, bottom + 30 - (top - 70));
    const rows = [
      { img: this.cloudCool, factor: 0.07, y: top - 46, scale: 1.32, alpha: 0.5, tile: 1900 },
      { img: this.cloudCool2, factor: 0.15, y: top + 8, scale: 1.16, alpha: 0.62, tile: 1750 },
      { img: this.cloudWarm, factor: 0.27, y: top + 64, scale: 0.98, alpha: 0.7, tile: 1580 },
      { img: this.cloudWarm2, factor: 0.4, y: top + 114, scale: 0.78, alpha: 0.55, tile: 1420 }
    ];
    for (const row of rows) {
      const off = mod(scroll2 * row.factor, row.tile);
      for (let k = 0; k * row.tile - off < w + row.tile; k++) {
        const x = k * row.tile - off;
        if (x > w || x + row.tile < 0) continue;
        ctx2.save();
        ctx2.globalAlpha = row.alpha;
        ctx2.drawImage(row.img, x, row.y, 460 * row.scale, 200 * row.scale);
        ctx2.restore();
      }
    }
    const veil = ctx2.createLinearGradient(0, top + 96, 0, top + 190);
    veil.addColorStop(0, "rgba(206,226,214,0)");
    veil.addColorStop(0.45, "rgba(206,226,214,0.1)");
    veil.addColorStop(1, "rgba(206,226,214,0)");
    ctx2.fillStyle = veil;
    ctx2.fillRect(0, top + 96, w, 94);
    ctx2.save();
    ctx2.globalCompositeOperation = "lighter";
    ctx2.translate(this.moonX, top + 58);
    ctx2.scale(1, 0.26);
    const glow = ctx2.createRadialGradient(0, 0, 10, 0, 0, 460);
    glow.addColorStop(0, "rgba(255,214,160,0.26)");
    glow.addColorStop(0.4, "rgba(255,198,138,0.09)");
    glow.addColorStop(1, "rgba(255,190,130,0)");
    ctx2.fillStyle = glow;
    ctx2.beginPath();
    ctx2.arc(0, 0, 460, 0, TAU);
    ctx2.fill();
    ctx2.restore();
    ctx2.save();
    ctx2.strokeStyle = "rgba(228,234,214,0.13)";
    ctx2.lineWidth = 1.1;
    for (let i = 0; i < 9; i++) {
      const off = mod(scroll2 * 0.3 + i * 210, w + 260) - 130;
      const y = top + 88 + i % 4 * 11;
      ctx2.beginPath();
      ctx2.moveTo(off, y);
      ctx2.quadraticCurveTo(off + 90, y - 7, off + 190, y + 3);
      ctx2.stroke();
    }
    ctx2.globalCompositeOperation = "lighter";
    ctx2.strokeStyle = "rgba(255,232,190,0.15)";
    for (let i = 0; i < 3; i++) {
      const y = top + 96 + i * 14;
      ctx2.beginPath();
      ctx2.moveTo(this.moonX - 170 + i * 26, y);
      ctx2.quadraticCurveTo(this.moonX - 30, y - 8, this.moonX + 150, y + 2);
      ctx2.stroke();
    }
    ctx2.restore();
    const banks = [
      { y: this.horizon + 42, factor: 0.22, tile: 1600, scale: 0.82, alpha: 0.58 },
      { y: this.horizon + 88, factor: 0.36, tile: 1450, scale: 1.04, alpha: 0.78 }
    ];
    for (const row of banks) {
      const off = mod(scroll2 * row.factor, row.tile);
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
          ctx2.save();
          ctx2.translate(sx, y);
          ctx2.scale(1, rh / rw);
          const puff = ctx2.createRadialGradient(0, -rw * 0.3, rw * 0.1, 0, 0, rw);
          puff.addColorStop(0, `rgba(${b.warm ? "255,242,220" : "226,240,232"},${a.toFixed(3)})`);
          puff.addColorStop(0.5, `rgba(${b.warm ? "244,228,200" : "200,222,214"},${(a * 0.4).toFixed(3)})`);
          puff.addColorStop(1, "rgba(190,212,206,0)");
          ctx2.fillStyle = puff;
          ctx2.beginPath();
          ctx2.arc(0, 0, rw, 0, TAU);
          ctx2.fill();
          ctx2.restore();
          ctx2.save();
          ctx2.translate(sx, y - rh * 0.42);
          ctx2.scale(1, rh * 0.5 / (rw * 0.62));
          const topG = ctx2.createRadialGradient(0, 0, 0, 0, 0, rw * 0.62);
          topG.addColorStop(0, `rgba(255,244,220,${(a * 0.5).toFixed(3)})`);
          topG.addColorStop(0.55, `rgba(252,236,208,${(a * 0.22).toFixed(3)})`);
          topG.addColorStop(1, "rgba(250,232,204,0)");
          ctx2.fillStyle = topG;
          ctx2.beginPath();
          ctx2.arc(0, 0, rw * 0.62, 0, TAU);
          ctx2.fill();
          ctx2.restore();
        }
      }
    }
  }
  drawCranes(ctx2) {
    if (!this.cranes.length) return;
    ctx2.save();
    ctx2.lineCap = "round";
    for (const c of this.cranes) {
      const f = Math.sin(c.ph);
      ctx2.strokeStyle = "rgba(12,22,24,0.55)";
      ctx2.lineWidth = 1.5;
      ctx2.beginPath();
      ctx2.moveTo(c.x - 12, c.y + f * 4.5);
      ctx2.quadraticCurveTo(c.x - 5, c.y - 4 - f * 5, c.x - 1, c.y);
      ctx2.quadraticCurveTo(c.x + 5, c.y - 4 - f * 5, c.x + 12, c.y + f * 4.5);
      ctx2.stroke();
      ctx2.beginPath();
      ctx2.moveTo(c.x - 6, c.y + 1.5);
      ctx2.lineTo(c.x + 7, c.y + 1.5);
      ctx2.stroke();
      ctx2.strokeStyle = "rgba(240,232,204,0.16)";
      ctx2.lineWidth = 0.7;
      ctx2.beginPath();
      ctx2.moveTo(c.x - 7, c.y - 2 - f * 2);
      ctx2.lineTo(c.x + 2, c.y - 4 - f * 3);
      ctx2.stroke();
    }
    ctx2.restore();
  }
  topAt(band, x) {
    const u = x / band.tileW * TAU;
    return band.top + Math.sin(u * band.f1 + band.p1) * band.amp + Math.sin(u * band.f2 + band.p2) * band.amp * 0.45 + Math.sin(u * 5 + band.p2 * 1.7) * band.amp * 0.16;
  }
  drawBand(ctx2, band, scroll2) {
    const off = mod(scroll2 * band.factor, band.tileW);
    const { w, h } = this;
    if (!band.grad) {
      const top = band.top - band.amp * 1.8;
      const g = ctx2.createLinearGradient(0, top, 0, h);
      g.addColorStop(0, band.c1);
      g.addColorStop(0.34, band.c2);
      g.addColorStop(1, band.c3);
      band.grad = g;
      const m = ctx2.createLinearGradient(0, band.top - band.amp, 0, band.top + 66);
      m.addColorStop(0, "rgba(226,238,226,0.24)");
      m.addColorStop(0.5, "rgba(210,226,212,0.09)");
      m.addColorStop(1, "rgba(206,218,210,0)");
      band.mist = m;
    }
    for (let step = 0; step * band.tileW - off < w + band.tileW; step++) {
      const tx = step * band.tileW - off;
      if (tx > w || tx + band.tileW < 0) continue;
      ctx2.save();
      ctx2.beginPath();
      ctx2.moveTo(tx, h);
      for (let x = 0; x < band.tileW; x += 18) {
        ctx2.lineTo(tx + x, this.topAt(band, x));
      }
      ctx2.lineTo(tx + band.tileW, this.topAt(band, band.tileW));
      ctx2.lineTo(tx + band.tileW, h);
      ctx2.closePath();
      ctx2.clip();
      ctx2.fillStyle = band.grad;
      ctx2.fillRect(tx, band.top - band.amp * 2, band.tileW, h);
      ctx2.fillStyle = band.mist;
      ctx2.fillRect(tx, band.top - band.amp * 2, band.tileW, 74 + band.amp);
      ctx2.restore();
      ctx2.beginPath();
      for (let x = 0; x < band.tileW; x += 18) {
        const y = this.topAt(band, x);
        if (x === 0) ctx2.moveTo(tx + x, y);
        else ctx2.lineTo(tx + x, y);
      }
      ctx2.lineTo(tx + band.tileW, this.topAt(band, band.tileW));
      ctx2.strokeStyle = band.rim;
      ctx2.lineWidth = 1.6;
      ctx2.stroke();
      ctx2.strokeStyle = band.rim.replace(/[\d.]+\)$/, "0.08)");
      ctx2.lineWidth = 6;
      ctx2.stroke();
      if (band.rocks.length) {
        ctx2.save();
        for (const r of band.rocks) {
          const y = this.topAt(band, r.x) + r.dy;
          const sx = tx + r.x;
          if (sx < -90 || sx > w + 90) continue;
          const rg = ctx2.createLinearGradient(0, y - r.h, 0, y + r.h);
          rg.addColorStop(0, "#1c2e25");
          rg.addColorStop(1, "#050d09");
          ctx2.fillStyle = rg;
          ctx2.beginPath();
          ctx2.moveTo(sx - r.w, y + r.h * 0.6);
          ctx2.quadraticCurveTo(sx - r.w * 0.5, y - r.h * (0.3 + r.b1 * 0.7), sx, y - r.h * 0.72);
          ctx2.quadraticCurveTo(sx + r.w * 0.6, y - r.h * (0.2 + r.b2 * 0.7), sx + r.w, y + r.h * 0.6);
          ctx2.quadraticCurveTo(sx, y + r.h, sx - r.w, y + r.h * 0.6);
          ctx2.closePath();
          ctx2.fill();
          ctx2.strokeStyle = "rgba(190,214,198,0.13)";
          ctx2.lineWidth = 1;
          ctx2.beginPath();
          ctx2.moveTo(sx - r.w * 0.55, y - r.h * (0.2 + r.b1 * 0.5));
          ctx2.quadraticCurveTo(sx, y - r.h * 0.78, sx + r.w * 0.5, y - r.h * 0.25);
          ctx2.stroke();
        }
        ctx2.restore();
      }
      ctx2.save();
      for (const f of band.list) {
        const depth = 0.55 + f.dy / band.dyMax * 0.75;
        const sz = f.s * depth;
        const y = this.topAt(band, f.x) + f.dy;
        const sway = Math.sin(this.t * 1.05 + f.ph) * sz * 0.5;
        const sx = tx + f.x + sway;
        if (sx < -20 || sx > w + 20) continue;
        ctx2.globalAlpha = Math.min(1, band.flowerAlpha * (0.62 + depth * 0.45));
        if (f.pluck > 0) {
          ctx2.strokeStyle = "rgba(158,178,162,0.26)";
          ctx2.lineWidth = 1;
          ctx2.beginPath();
          ctx2.moveTo(sx, y + sz * 0.8);
          ctx2.lineTo(sx, y);
          ctx2.stroke();
          continue;
        }
        if (f.glow) {
          ctx2.drawImage(this.goldMote, sx - sz * 1.4, y - sz * 1.4, sz * 2.8, sz * 2.8);
        }
        if (sz > 8) {
          ctx2.strokeStyle = "rgba(8,22,15,0.72)";
          ctx2.lineWidth = 1;
          ctx2.beginPath();
          ctx2.moveTo(sx, y + sz * 0.35);
          ctx2.lineTo(sx, y + sz * 0.95);
          ctx2.stroke();
        }
        ctx2.drawImage(this.flowers[f.sp], sx - sz / 2, y - sz / 2, sz, sz);
      }
      ctx2.restore();
      if (band.tuftList.length) {
        ctx2.save();
        ctx2.globalAlpha = band.tuftAlpha;
        const tuft = this.tufts[band.tuftKey];
        for (const t of band.tuftList) {
          const y = this.topAt(band, t.x) + t.dy;
          const sx = tx + t.x;
          if (sx < -40 || sx > w + 40) continue;
          ctx2.drawImage(tuft, sx, y - 48 * t.s, 40 * t.s, 48 * t.s);
        }
        ctx2.restore();
      }
      if (band.stalkList.length) {
        ctx2.save();
        for (const s of band.stalkList) {
          const y = this.topAt(band, s.x) + s.dy;
          const sx = tx + s.x + Math.sin(this.t * 0.9 + s.ph) * 3;
          if (sx < -50 || sx > w + 50) continue;
          ctx2.globalAlpha = 0.55 + band.factor * 0.3;
          ctx2.drawImage(s.sp, sx, y - 170 * s.s, 64 * s.s, 170 * s.s);
        }
        ctx2.restore();
      }
    }
  }
  drawMotes(ctx2) {
    ctx2.save();
    for (const m of this.motes) {
      const a = m.a * (0.55 + 0.45 * Math.sin(this.t * 1.3 + m.ph));
      ctx2.fillStyle = `rgba(226,238,226,${a.toFixed(3)})`;
      ctx2.beginPath();
      ctx2.arc(m.x, m.y, m.s, 0, TAU);
      ctx2.fill();
    }
    ctx2.restore();
  }
  drawFireflies(ctx2) {
    ctx2.save();
    ctx2.globalCompositeOperation = "lighter";
    for (const f of this.fireflies) {
      const pulse = 0.5 + 0.5 * Math.sin(this.t * 1.4 + f.ph);
      const a = f.a * (0.35 + pulse * 0.65);
      ctx2.globalAlpha = a;
      ctx2.drawImage(this.firefly, f.x - f.s / 2, f.y - f.s / 2, f.s, f.s);
      ctx2.fillStyle = `rgba(255,246,212,${(a * 0.85).toFixed(3)})`;
      ctx2.beginPath();
      ctx2.arc(f.x, f.y, Math.max(0.7, f.s * 0.09), 0, TAU);
      ctx2.fill();
    }
    ctx2.restore();
  }
  /** 前景：草、芦苇、松枝、几片飘近的花 */
  drawBlades(ctx2, scroll2) {
    const { w, h } = this;
    const tile = 760;
    const off = mod(scroll2 * 1.5, tile);
    ctx2.save();
    ctx2.fillStyle = "#05100c";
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
        ctx2.beginPath();
        ctx2.moveTo(x - b.w, h + 4);
        ctx2.quadraticCurveTo(x - b.w * 0.4, h - b.h * 0.62, tipX, tipY);
        ctx2.quadraticCurveTo(x + b.w * 0.7, h - b.h * 0.5, x + b.w, h + 4);
        ctx2.closePath();
        ctx2.fill();
      }
    }
    ctx2.restore();
    ctx2.save();
    const swayL = Math.sin(this.t * 0.6) * 0.015;
    const swayR = Math.sin(this.t * 0.55 + 1.6) * 0.018;
    ctx2.globalAlpha = 0.9;
    ctx2.save();
    ctx2.translate(10, h + 18);
    ctx2.rotate(swayL);
    ctx2.drawImage(this.reedL, -10, -330, 220, 330);
    ctx2.restore();
    ctx2.save();
    ctx2.translate(w - 4, h + 18);
    ctx2.rotate(swayR);
    ctx2.drawImage(this.reedR, -226, -336, 224, 336);
    ctx2.restore();
    ctx2.restore();
    ctx2.save();
    ctx2.globalAlpha = 0.97;
    ctx2.drawImage(this.pine, w - 590, -46, 640, 343);
    ctx2.restore();
    ctx2.save();
    for (const p of this.filmPetals) {
      ctx2.save();
      ctx2.translate(p.x, p.y);
      ctx2.rotate(p.rot);
      ctx2.globalAlpha = p.a;
      ctx2.drawImage(this.petalBlur[p.sp], -p.s, -p.s * 1.2, p.s * 2, p.s * 2);
      ctx2.restore();
    }
    ctx2.restore();
    ctx2.save();
    for (const b of this.bokeh) {
      ctx2.globalAlpha = b.a;
      ctx2.drawImage(this.bokehSprites[b.sp], b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
    }
    ctx2.restore();
  }
  /** 统一调色：压一层青，补一层月光的暖，再压住画面四边 */
  drawGrade(ctx2) {
    const { w, h } = this;
    ctx2.save();
    const cool = ctx2.createLinearGradient(0, 0, 0, h);
    cool.addColorStop(0, "rgba(10,26,32,0.05)");
    cool.addColorStop(0.5, "rgba(8,22,24,0.08)");
    cool.addColorStop(1, "rgba(4,12,12,0.24)");
    ctx2.fillStyle = cool;
    ctx2.fillRect(0, 0, w, h);
    ctx2.globalCompositeOperation = "lighter";
    const warm = ctx2.createRadialGradient(this.moonX, this.moonY, 20, this.moonX, this.moonY, 620);
    warm.addColorStop(0, "rgba(255,214,150,0.09)");
    warm.addColorStop(0.45, "rgba(255,192,126,0.035)");
    warm.addColorStop(1, "rgba(255,184,118,0)");
    ctx2.fillStyle = warm;
    ctx2.fillRect(0, 0, w, h);
    const band = ctx2.createLinearGradient(0, this.horizon - 40, 0, this.horizon + 80);
    band.addColorStop(0, "rgba(255,220,168,0)");
    band.addColorStop(0.5, "rgba(255,214,160,0.045)");
    band.addColorStop(1, "rgba(255,208,150,0)");
    ctx2.fillStyle = band;
    ctx2.fillRect(0, this.horizon - 40, w, 120);
    ctx2.restore();
    ctx2.save();
    const vig = ctx2.createRadialGradient(w * 0.5, h * 0.46, h * 0.3, w * 0.5, h * 0.5, h * 0.95);
    vig.addColorStop(0, "rgba(2,5,8,0)");
    vig.addColorStop(0.62, "rgba(2,5,8,0.12)");
    vig.addColorStop(1, "rgba(1,3,6,0.5)");
    ctx2.fillStyle = vig;
    ctx2.fillRect(0, 0, w, h);
    const deep = ctx2.createLinearGradient(0, h - 190, 0, h);
    deep.addColorStop(0, "rgba(2,6,6,0)");
    deep.addColorStop(1, "rgba(2,6,6,0.34)");
    ctx2.fillStyle = deep;
    ctx2.fillRect(0, h - 190, w, 190);
    ctx2.restore();
  }
  /** 压一层噪点，抵消大面积渐变的塑料感 */
  drawGrain(ctx2) {
    if (!this.grainPat) {
      const c = makeCanvas(128, 128);
      const g = c.getContext("2d");
      const img = g.createImageData(128, 128);
      for (let i = 0; i < img.data.length; i += 4) {
        const v = 120 + Math.random() * 135;
        img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
        img.data[i + 3] = 255;
      }
      g.putImageData(img, 0, 0);
      this.grainPat = ctx2.createPattern(c, "repeat");
    }
    ctx2.save();
    ctx2.globalAlpha = 0.05;
    ctx2.globalCompositeOperation = "overlay";
    ctx2.fillStyle = this.grainPat;
    ctx2.fillRect(0, 0, this.w, this.h);
    ctx2.restore();
  }
};

// src/petal/flight.js
var clamp2 = (v, a, b) => v < a ? a : v > b ? b : v;
var TOP_Y = 120;
var GROUND_Y = 632;
var DASH_TIME = 0.9;
var DASH_CD = 2.5;
var Flight = class {
  constructor() {
    this.reset();
  }
  reset() {
    this.x = 330;
    this.y = 300;
    this.target = 300;
    this.vy = 0;
    this.speed = 0;
    this.dash = 0;
    this.cd = 0;
    this.low = 0;
    this.bank = 0;
    this.calm = false;
  }
  /** 0 = 高，1 = 贴着草尖 */
  get alt() {
    return clamp2((this.y - TOP_Y) / (GROUND_Y - TOP_Y), 0, 1);
  }
  /** 返回这一帧是否刚借了一次风（给音效用） */
  update(dt, input2, elapsed2) {
    if (input2.pointerY != null) this.target = input2.pointerY;
    if (input2.up) this.target -= 470 * dt;
    if (input2.down) this.target += 470 * dt;
    this.target = clamp2(this.target, TOP_Y, GROUND_Y);
    const prev = this.y;
    const ease = 1 - Math.exp(-dt * 7);
    this.y += (this.target - this.y) * ease;
    this.vy = dt > 0 ? (this.y - prev) / dt : 0;
    this.bank = clamp2(-this.vy * 75e-5, -0.42, 0.42);
    this.cd = Math.max(0, this.cd - dt);
    this.dash = Math.max(0, this.dash - dt);
    let started = false;
    if (input2.dash && this.cd <= 0) {
      this.dash = DASH_TIME;
      this.cd = DASH_CD;
      started = true;
    }
    this.low = clamp2((this.y - (GROUND_Y - 160)) / 150, 0, 1);
    const base = this.calm ? 286 : 300 + Math.min(260, elapsed2 * 2.9);
    this.speed = base * (this.dash > 0 ? 1.8 : 1) * (1 - 0.24 * this.low);
    return started;
  }
  /** 风种：把借风的歇息一口气补满 */
  refill() {
    this.cd = 0;
  }
  get dashReady() {
    return 1 - this.cd / DASH_CD;
  }
};

// src/petal/wake.js
var TAU2 = Math.PI * 2;
var rand = (a, b) => a + Math.random() * (b - a);
var PETAL_COLORS = [
  "rgba(247,226,230,",
  "rgba(244,235,218,",
  "rgba(232,201,138,",
  "rgba(214,226,232,"
];
var Wake = class {
  constructor() {
    this.reset();
  }
  reset() {
    this.pts = [];
    this.petals = [];
    this.acc = 0;
  }
  update(dt, { x, y, speed, low, dash }) {
    for (const p of this.pts) p.x -= speed * dt;
    this.pts.unshift({ x: x - 16, y });
    if (this.pts.length > 30) this.pts.pop();
    const rate = low > 0.2 ? 9 + low * 24 : dash ? 6 : 0;
    this.acc += rate * dt;
    while (this.acc >= 1) {
      this.acc -= 1;
      this.spawnPetal(x, y, low, dash);
    }
    for (const p of this.petals) {
      p.x += (p.vx - speed * 0.8) * dt;
      p.y += p.vy * dt;
      p.vy += 250 * dt;
      p.rot += p.vr * dt;
      p.life -= dt;
    }
    if (this.petals.length > 180) this.petals.splice(0, this.petals.length - 180);
    this.petals = this.petals.filter((p) => p.life > 0);
  }
  spawnPetal(x, y, low, dash) {
    this.petals.push({
      x: x + rand(-26, 34),
      y: y + rand(6, 44),
      vx: rand(-50, 20) - low * 70,
      vy: rand(-150, -260) * (0.6 + low * 0.7) - (dash ? 60 : 0),
      rot: rand(0, TAU2),
      vr: rand(-5, 5),
      s: rand(3, 6.4),
      life: rand(0.9, 1.9),
      max: 1.9,
      c: Math.random() * PETAL_COLORS.length | 0
    });
  }
  drawRibbon(ctx2) {
    const pts = this.pts;
    const n = pts.length;
    if (n < 3) return;
    const left = [];
    const right = [];
    for (let i = 0; i < n; i++) {
      const p = pts[i];
      const q = pts[Math.min(n - 1, i + 1)];
      const r = pts[Math.max(0, i - 1)];
      let dx = q.x - r.x;
      let dy = q.y - r.y;
      const len = Math.hypot(dx, dy) || 1;
      dx /= len;
      dy /= len;
      const w = 9.5 * Math.pow(1 - i / (n - 1), 1.5) + 1;
      left.push([p.x - dy * w, p.y + dx * w]);
      right.push([p.x + dy * w, p.y - dx * w]);
    }
    const tail = pts[n - 1];
    const head = pts[0];
    const g = ctx2.createLinearGradient(head.x, head.y, tail.x, tail.y);
    g.addColorStop(0, "rgba(255,242,210,0.34)");
    g.addColorStop(0.45, "rgba(242,210,156,0.15)");
    g.addColorStop(1, "rgba(242,210,156,0)");
    ctx2.save();
    ctx2.beginPath();
    ctx2.moveTo(left[0][0], left[0][1]);
    for (let i = 1; i < n; i++) ctx2.lineTo(left[i][0], left[i][1]);
    for (let i = n - 1; i >= 0; i--) ctx2.lineTo(right[i][0], right[i][1]);
    ctx2.closePath();
    ctx2.fillStyle = g;
    ctx2.fill();
    ctx2.beginPath();
    ctx2.moveTo(head.x, head.y);
    for (let i = 1; i < n; i++) ctx2.lineTo(pts[i].x, pts[i].y);
    ctx2.strokeStyle = "rgba(255,246,216,0.20)";
    ctx2.lineWidth = 1.2;
    ctx2.stroke();
    ctx2.restore();
  }
  drawPetals(ctx2) {
    ctx2.save();
    for (const p of this.petals) {
      const a = Math.min(1, p.life / 0.6) * 0.86;
      const col = PETAL_COLORS[p.c];
      ctx2.save();
      ctx2.translate(p.x, p.y);
      ctx2.rotate(p.rot);
      ctx2.globalAlpha = a;
      ctx2.fillStyle = col + "0.9)";
      for (let i = 0; i < 4; i++) {
        ctx2.rotate(TAU2 / 4);
        ctx2.beginPath();
        ctx2.moveTo(0, 0);
        ctx2.bezierCurveTo(p.s * 0.5, -p.s * 0.2, p.s * 0.92, -p.s * 0.72, 0, -p.s * 1.05);
        ctx2.bezierCurveTo(-p.s * 0.92, -p.s * 0.72, -p.s * 0.5, -p.s * 0.2, 0, 0);
        ctx2.fill();
      }
      ctx2.restore();
    }
    ctx2.restore();
  }
};

// src/petal/entities.js
var TAU3 = Math.PI * 2;
var rand2 = (a, b) => a + Math.random() * (b - a);
var clamp3 = (v, a, b) => v < a ? a : v > b ? b : v;
var PETAL_VALUE = 1;
var CHIME_VALUE = 8;
var CHEST_VALUE = 30;
var PETAL_TINT = ["#f2dfe4", "#efe6d4", "#e8c98a", "#cfdde2"];
function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}
function petalShape(g, s) {
  g.beginPath();
  g.moveTo(0, s * 0.36);
  g.bezierCurveTo(s * 0.86, -s * 0.22, s * 0.62, -s * 1.18, 0, -s * 1.34);
  g.bezierCurveTo(-s * 0.62, -s * 1.18, -s * 0.86, -s * 0.22, 0, s * 0.36);
  g.closePath();
}
var Field = class {
  constructor() {
    this.reset();
  }
  reset() {
    this.items = [];
    this.bursts = [];
    this.travel = 0;
    this.next = 240;
    this.sinceChest = 0;
  }
  update(dt, { speed, px, py, w, t }) {
    const got = [];
    this.travel += speed * dt;
    if (this.travel >= this.next) {
      this.travel -= this.next;
      this.next = rand2(180, 300);
      this.spawn(w, px, py);
    }
    for (let i = this.items.length - 1; i >= 0; i--) {
      const it = this.items[i];
      it.x -= speed * dt;
      it.age += dt;
      it.ph += dt;
      const dx = px - it.x;
      const dy = py - it.y;
      const d = Math.hypot(dx, dy) || 1;
      if (d < 125) it.mag = true;
      if (it.mag && d > 1) {
        const pull = 760 * dt;
        it.x += dx / d * pull;
        it.y += dy / d * pull * 1.15;
      } else {
        it.y += Math.sin(t * 1.8 + it.ph) * 10 * dt;
      }
      if (d < 26 + it.r) {
        got.push({ type: it.type, x: it.x, y: it.y });
        this.burst(it.x, it.y, it.type);
        this.items.splice(i, 1);
        continue;
      }
      if (it.x < -80) this.items.splice(i, 1);
    }
    for (const b of this.bursts) {
      b.t += dt;
      for (const p of b.ps) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 220 * dt;
        p.rot += p.vr * dt;
      }
    }
    this.bursts = this.bursts.filter((b) => b.t < 0.8);
    return got;
  }
  spawn(w, px, py) {
    this.sinceChest += 1;
    const roll = Math.random();
    let type = "petal";
    if (roll > 0.94 && this.sinceChest > 4) {
      type = "chest";
      this.sinceChest = 0;
    } else if (roll > 0.86) {
      type = "windseed";
    } else if (roll > 0.68) {
      type = "chime";
    }
    if (type === "petal") {
      const n = 2 + (Math.random() * 3 | 0);
      for (let i = 0; i < n; i++) {
        this.items.push(this.make("petal", w + 60 + i * 42, clamp3(py + rand2(-80, 80), 150, 600)));
      }
      return;
    }
    this.items.push(this.make(type, w + 60, clamp3(py + rand2(-150, 150), 150, 590)));
  }
  make(type, x, y) {
    return {
      type,
      x,
      y,
      r: type === "chest" ? 20 : type === "chime" || type === "windseed" ? 16 : 12,
      rot: rand2(0, TAU3),
      vr: rand2(-1.6, 1.6),
      ph: rand2(0, TAU3),
      age: 0,
      mag: false,
      tint: Math.random() * PETAL_TINT.length | 0
    };
  }
  burst(x, y, type) {
    const n = type === "chest" ? 14 : type === "chime" || type === "windseed" ? 9 : 5;
    const ps = [];
    for (let i = 0; i < n; i++) {
      const a = rand2(0, TAU3);
      const sp = rand2(60, 220);
      ps.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 60,
        rot: rand2(0, TAU3),
        vr: rand2(-8, 8),
        s: rand2(2.4, 5),
        c: Math.random() * PETAL_TINT.length | 0
      });
    }
    this.bursts.push({ x, y, t: 0, ps, gold: type !== "petal" });
  }
  draw(ctx2) {
    for (const it of this.items) {
      if (it.type === "petal") this.drawPetal(ctx2, it);
      else if (it.type === "chime") this.drawChime(ctx2, it);
      else if (it.type === "windseed") this.drawWindseed(ctx2, it);
      else this.drawChest(ctx2, it);
    }
    for (const b of this.bursts) this.drawBurst(ctx2, b);
  }
  halo(ctx2, x, y, r, a) {
    const g = ctx2.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(255,232,178,${a})`);
    g.addColorStop(0.55, `rgba(255,220,160,${a * 0.32})`);
    g.addColorStop(1, "rgba(255,210,150,0)");
    ctx2.fillStyle = g;
    ctx2.beginPath();
    ctx2.arc(x, y, r, 0, TAU3);
    ctx2.fill();
  }
  drawPetal(ctx2, it) {
    const y = it.y + Math.sin(it.ph * 1.6) * 3;
    ctx2.save();
    this.halo(ctx2, it.x, y, 23, 0.12);
    ctx2.translate(it.x, y);
    ctx2.rotate(it.rot + Math.sin(it.ph * 1.2) * 0.3);
    ctx2.fillStyle = PETAL_TINT[it.tint];
    petalShape(ctx2, 9.4);
    ctx2.fill();
    ctx2.strokeStyle = "rgba(255,252,244,0.5)";
    ctx2.lineWidth = 0.8;
    ctx2.beginPath();
    ctx2.moveTo(0, 2);
    ctx2.quadraticCurveTo(-0.6, -6, 0, -11);
    ctx2.stroke();
    ctx2.restore();
  }
  drawChime(ctx2, it) {
    const y = it.y + Math.sin(it.ph * 1.5) * 5;
    const sway = Math.sin(it.ph * 1.7) * 0.18;
    ctx2.save();
    this.halo(ctx2, it.x, y, 28, 0.15);
    ctx2.translate(it.x, y);
    ctx2.rotate(sway);
    ctx2.strokeStyle = "rgba(180,70,64,0.9)";
    ctx2.lineWidth = 1.6;
    ctx2.beginPath();
    ctx2.moveTo(0, -26);
    ctx2.quadraticCurveTo(3, -18, 0, -12);
    ctx2.stroke();
    const g = ctx2.createLinearGradient(-10, -12, 10, 12);
    g.addColorStop(0, "#f5e3b4");
    g.addColorStop(0.5, "#d9b874");
    g.addColorStop(1, "#9d7b3e");
    ctx2.fillStyle = g;
    ctx2.beginPath();
    ctx2.moveTo(-9, -10);
    ctx2.quadraticCurveTo(-10, 4, -6, 8);
    ctx2.lineTo(6, 8);
    ctx2.quadraticCurveTo(10, 4, 9, -10);
    ctx2.quadraticCurveTo(0, -16, -9, -10);
    ctx2.closePath();
    ctx2.fill();
    ctx2.strokeStyle = "rgba(255,246,214,0.75)";
    ctx2.lineWidth = 1;
    ctx2.stroke();
    ctx2.fillStyle = "#7d5a2c";
    ctx2.beginPath();
    ctx2.arc(0, 11, 2.4, 0, TAU3);
    ctx2.fill();
    ctx2.strokeStyle = "rgba(200,86,76,0.85)";
    ctx2.lineWidth = 1.4;
    ctx2.beginPath();
    ctx2.moveTo(0, 12);
    ctx2.quadraticCurveTo(4, 19, 1, 26);
    ctx2.stroke();
    ctx2.restore();
  }
  drawWindseed(ctx2, it) {
    const y = it.y + Math.sin(it.ph * 1.8) * 6;
    const sway = Math.sin(it.ph * 1.3) * 0.2;
    ctx2.save();
    this.halo(ctx2, it.x, y, 32, 0.2);
    ctx2.translate(it.x, y);
    ctx2.rotate(sway);
    ctx2.strokeStyle = "rgba(186,226,214,0.75)";
    ctx2.lineWidth = 1.4;
    ctx2.beginPath();
    ctx2.arc(0, 0, 13, -2.2, 0.4);
    ctx2.stroke();
    ctx2.strokeStyle = "rgba(232,240,214,0.55)";
    ctx2.lineWidth = 1;
    ctx2.beginPath();
    ctx2.arc(0, 0, 8.5, 2.5, 5.2);
    ctx2.stroke();
    const g = ctx2.createLinearGradient(-5, -7, 5, 7);
    g.addColorStop(0, "#f4ecc8");
    g.addColorStop(1, "#b9cf9e");
    ctx2.fillStyle = g;
    ctx2.beginPath();
    ctx2.moveTo(0, -8);
    ctx2.quadraticCurveTo(5, -2, 3, 5);
    ctx2.quadraticCurveTo(0, 8, -3, 5);
    ctx2.quadraticCurveTo(-5, -2, 0, -8);
    ctx2.fill();
    ctx2.strokeStyle = "rgba(255,252,232,0.8)";
    ctx2.lineWidth = 0.8;
    ctx2.beginPath();
    ctx2.moveTo(0, -5);
    ctx2.quadraticCurveTo(1.5, 0, 0, 5);
    ctx2.stroke();
    ctx2.restore();
  }
  drawChest(ctx2, it) {
    const y = it.y + Math.sin(it.ph * 1.2) * 4;
    ctx2.save();
    this.halo(ctx2, it.x, y, 50, 0.24);
    ctx2.translate(it.x, y);
    const g = ctx2.createLinearGradient(0, -12, 0, 16);
    g.addColorStop(0, "#4a2a25");
    g.addColorStop(1, "#2a1714");
    ctx2.fillStyle = g;
    roundRect(ctx2, -17, -11, 34, 24, 4);
    ctx2.fill();
    ctx2.fillStyle = "#5a332b";
    roundRect(ctx2, -18, -15, 36, 9, 4);
    ctx2.fill();
    ctx2.strokeStyle = "rgba(232,201,138,0.86)";
    ctx2.lineWidth = 1.6;
    ctx2.beginPath();
    ctx2.moveTo(-18, -6);
    ctx2.lineTo(18, -6);
    ctx2.stroke();
    ctx2.beginPath();
    ctx2.moveTo(0, -15);
    ctx2.lineTo(0, 13);
    ctx2.stroke();
    ctx2.fillStyle = "#e8c98a";
    ctx2.beginPath();
    ctx2.arc(0, 0, 2.6, 0, TAU3);
    ctx2.fill();
    ctx2.restore();
  }
  drawBurst(ctx2, b) {
    const a = 1 - b.t / 0.8;
    ctx2.save();
    ctx2.globalAlpha = a;
    for (const p of b.ps) {
      ctx2.save();
      ctx2.translate(p.x, p.y);
      ctx2.rotate(p.rot);
      ctx2.fillStyle = b.gold ? "rgba(240,206,138,0.95)" : PETAL_TINT[p.c];
      petalShape(ctx2, p.s);
      ctx2.fill();
      ctx2.restore();
    }
    ctx2.restore();
  }
};

// src/save-keys.js
var SETTINGS_KEY = "lingxu.settings.v1";

// src/audio-bus.js
var AUDIO_SETTINGS_EVENT = "lingxu:audio-settings";
var AUDIO_DEFAULTS = Object.freeze({
  sound: true,
  bgm: true,
  volume: 70,
  musicVolume: 100,
  sfxVolume: 100
});
var AUDIO_PREFS_KEY = "lingxu.audio.v1";
var AUDIO_PREFS_DEFAULT = Object.freeze({ volume: 60, muted: false });
function readAudioPrefs() {
  let raw = {};
  try {
    const o = JSON.parse(localStorage.getItem(AUDIO_PREFS_KEY) || "{}");
    if (o && typeof o === "object" && !Array.isArray(o)) raw = o;
  } catch {
  }
  return {
    volume: pct(raw.volume ?? AUDIO_PREFS_DEFAULT.volume, AUDIO_PREFS_DEFAULT.volume),
    muted: raw.muted === true
  };
}
function pct(v, fallback) {
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(0, Math.min(100, n));
}
function readAudioSettings() {
  let raw = {};
  try {
    const o = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}");
    if (o && typeof o === "object") raw = o;
  } catch {
  }
  return {
    ...raw,
    sound: raw.sound !== false,
    bgm: raw.bgm !== false,
    volume: pct(raw.volume ?? AUDIO_DEFAULTS.volume, AUDIO_DEFAULTS.volume),
    musicVolume: pct(raw.musicVolume ?? AUDIO_DEFAULTS.musicVolume, AUDIO_DEFAULTS.musicVolume),
    sfxVolume: pct(raw.sfxVolume ?? AUDIO_DEFAULTS.sfxVolume, AUDIO_DEFAULTS.sfxVolume)
  };
}
function audioLevels(s = readAudioSettings(), p = readAudioPrefs()) {
  const master2 = p.muted ? 0 : s.sound ? pct(s.volume, AUDIO_DEFAULTS.volume) / 100 : 0;
  return {
    master: master2,
    music: s.bgm ? master2 * pct(s.musicVolume, AUDIO_DEFAULTS.musicVolume) / 100 : 0,
    sfx: master2 * pct(p.volume, AUDIO_PREFS_DEFAULT.volume) / 100
  };
}
function subscribeAudioSettings(fn) {
  if (typeof window === "undefined") return () => {
  };
  const onStorage = (ev) => {
    if (!ev || ev.key === SETTINGS_KEY || ev.key === AUDIO_PREFS_KEY || ev.key == null) fn();
  };
  window.addEventListener(AUDIO_SETTINGS_EVENT, fn);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(AUDIO_SETTINGS_EVENT, fn);
    window.removeEventListener("storage", onStorage);
  };
}
function createAudioBus(ctx2) {
  const master2 = ctx2.createGain();
  const music = ctx2.createGain();
  const sfx = ctx2.createGain();
  music.connect(master2);
  sfx.connect(master2);
  master2.connect(ctx2.destination);
  const apply = (smooth) => {
    const lv = audioLevels();
    const t = ctx2.currentTime;
    const channel = (v) => lv.master > 0 ? v / lv.master : 0;
    const set = (node, value) => {
      if (!smooth) node.gain.value = value;
      else node.gain.setTargetAtTime(value, t, 0.03);
    };
    set(master2, lv.master);
    set(music, channel(lv.music));
    set(sfx, channel(lv.sfx));
  };
  apply(false);
  const bus2 = {
    ctx: ctx2,
    master: master2,
    music,
    sfx,
    sync: () => apply(true)
  };
  bus2.unsubscribe = subscribeAudioSettings(bus2.sync);
  return bus2;
}

// src/petal/audio.js
var ac = null;
var bus = null;
var master = null;
var wind = null;
var windFilter = null;
var muted = false;
var PENTA = [0, 2, 4, 7, 9];
function noteHz(deg, base = 523.25) {
  const oct = Math.floor(deg / 5);
  const step = PENTA[(deg % 5 + 5) % 5];
  return base * Math.pow(2, (step + oct * 12) / 12);
}
function isMuted() {
  return muted;
}
function setMuted(v) {
  muted = !!v;
  if (master && ac) master.gain.setTargetAtTime(muted ? 0 : 0.9, ac.currentTime, 0.08);
}
function initAudio() {
  if (ac) {
    if (ac.state === "suspended") ac.resume().catch(() => {
    });
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  try {
    ac = new AC();
  } catch {
    return;
  }
  bus = createAudioBus(ac);
  master = ac.createGain();
  master.gain.value = muted ? 0 : 0.9;
  master.connect(bus.sfx);
  const len = Math.floor(ac.sampleRate * 2);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  let last2 = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last2 = 0.975 * last2 + 0.025 * white;
    data[i] = last2 * 3.4;
  }
  const src = ac.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  windFilter = ac.createBiquadFilter();
  windFilter.type = "lowpass";
  windFilter.frequency.value = 380;
  windFilter.Q.value = 0.55;
  wind = ac.createGain();
  wind.gain.value = 0;
  src.connect(windFilter);
  windFilter.connect(wind);
  wind.connect(master);
  src.start();
  const lfo = ac.createOscillator();
  const lfoGain = ac.createGain();
  lfo.frequency.value = 0.07;
  lfoGain.gain.value = 130;
  lfo.connect(lfoGain);
  lfoGain.connect(windFilter.frequency);
  lfo.start();
  wind.gain.setTargetAtTime(0.13, ac.currentTime, 1.6);
}
function setWindLevel(level) {
  if (!ac || !wind) return;
  const v = 0.11 + Math.max(0, Math.min(1, level)) * 0.1;
  wind.gain.setTargetAtTime(v, ac.currentTime, 0.35);
}
function playChime(deg = 0, gain = 0.14) {
  if (!ac || muted) return;
  const t0 = ac.currentTime;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(noteHz(deg), t0);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(1e-4, t0 + 0.9);
  osc.connect(g);
  g.connect(master);
  osc.start(t0);
  osc.stop(t0 + 1);
  const osc2 = ac.createOscillator();
  const g2 = ac.createGain();
  osc2.type = "sine";
  osc2.frequency.setValueAtTime(noteHz(deg + 5), t0);
  g2.gain.setValueAtTime(0, t0);
  g2.gain.linearRampToValueAtTime(gain * 0.32, t0 + 0.02);
  g2.gain.exponentialRampToValueAtTime(1e-4, t0 + 0.7);
  osc2.connect(g2);
  g2.connect(master);
  osc2.start(t0);
  osc2.stop(t0 + 0.8);
}
function playWhoosh() {
  if (!ac || muted) return;
  const t0 = ac.currentTime;
  const len = Math.floor(ac.sampleRate * 0.5);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    const k = 1 - i / len;
    data[i] = (Math.random() * 2 - 1) * k * k;
  }
  const src = ac.createBufferSource();
  src.buffer = buf;
  const bp = ac.createBiquadFilter();
  bp.type = "bandpass";
  bp.Q.value = 1.1;
  bp.frequency.setValueAtTime(420, t0);
  bp.frequency.exponentialRampToValueAtTime(1500, t0 + 0.34);
  const g = ac.createGain();
  g.gain.value = 0.3;
  src.connect(bp);
  bp.connect(g);
  g.connect(master);
  src.start(t0);
}
function playBell() {
  if (!ac || muted) return;
  const t0 = ac.currentTime;
  [196, 294, 392].forEach((hz, i) => {
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = "sine";
    osc.frequency.value = hz;
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(0.11 / (i + 1), t0 + 0.03 + i * 0.04);
    g.gain.exponentialRampToValueAtTime(1e-4, t0 + 2.4);
    osc.connect(g);
    g.connect(master);
    osc.start(t0);
    osc.stop(t0 + 2.6);
  });
}

// src/petal/eggs.js
var EGGS = [
  {
    id: "cliff",
    at: 260,
    cond: "low",
    title: "断崖剑痕",
    line: "刻得很浅，像怕吵醒谁。",
    hint: "海边断崖上有一道剑痕。贴着草飞过去，才看得清。",
    miss: "风里有一道浅浅的亮。低一点才看得清。",
    y: 470
  },
  {
    id: "lamp",
    at: 420,
    cond: "dash",
    title: "云海石灯",
    line: "灯早灭了，风还替它亮。",
    hint: "云海里立着一盏石灯。借一阵风掠过去，它就亮。",
    miss: "那盏灯还没亮。借一阵风试试。",
    y: 506
  },
  {
    id: "sheath",
    at: 580,
    cond: "verylow",
    title: "花海空鞘",
    line: "鞘口朝东，等人回来。",
    hint: "花海最深处躺着一只空鞘。得压到草尖上才看得见。",
    miss: "草尖下面像有什么。再低些。",
    y: 620
  },
  {
    id: "qin",
    at: 720,
    cond: "calm",
    title: "断弦瑶琴",
    line: "弦断了一根，曲子停在半空。",
    hint: "花海里有块平石，石上横着一张琴。别借风，慢慢滑过去。",
    miss: "琴没响。你飞得太急了。",
    y: 626
  },
  {
    id: "gourd",
    at: 820,
    cond: "high",
    title: "松枝酒葫芦",
    line: "还剩半口，凉的。",
    hint: "崖顶的松枝上挂着一只酒葫芦。得飞得高些。",
    miss: "头顶的松枝晃了一下，像是挂着什么。",
    y: 206
  },
  {
    id: "note",
    at: 900,
    cond: "always",
    title: "风里的手札",
    line: "纸被风翻到最后一页，只写着：回来就好。",
    hint: "听说飞到尽头的人，会接到一页纸。",
    miss: "",
    y: 300
  }
];
var EGG_IDS = EGGS.map((e) => e.id);
var EGG_TITLES = Object.fromEntries(EGGS.map((e) => [e.id, e.title]));

// src/petal3d/realmData.js
var REALMS = [
  { id: "peak", x: 0, z: -700, title: "云上钓台", line: "钓竿不见饵，线垂进云里。", hint: "最高的那座峰顶，有人钓过云。" },
  { id: "mound", x: 700, z: -320, title: "万剑朝宗", line: "碑后剑最密，像都在等号令。", hint: "剑冢残碑的背面，剑插得最深。" },
  { id: "trib", x: 560, z: 480, title: "雷池旧痕", line: "石台中央焦黑一圈，雨洗不掉。", hint: "渡劫台的丹炉旁边，站着看看。" },
  { id: "gate", x: -140, z: 640, title: "阶前问山", line: "石阶十级，第三级断了一角。", hint: "山门牌坊下的石阶，低头看看。" },
  { id: "west", x: -1300, z: 0, title: "西海听涛", line: "涛声到半空就散了，只剩风。", hint: "西边海崖的尽头，再往前就没有地了。" },
  { id: "south", x: 200, z: 1300, title: "南屿石滩", line: "滩上卵石都是圆的，磨了很久。", hint: "岛南边的海缘，有一片石头滩。" },
  { id: "spring", x: -260, z: 180, title: "泉眼无声", line: "泉很小，绕过它就是河了。", hint: "河谷的源头在山坳里，飞慢一点。" },
  { id: "north", x: 0, z: -1250, title: "北湾雾渡", line: "雾里停着一叶旧筏，缆绳还系着。", hint: "主峰背后北边的海湾，雾浓。" },
  { id: "chess", x: 950, z: -100, title: "松下棋局", line: "残局没收，白子赢了一目。", hint: "剑冢山东坡的松林里，有一局没下完的棋。" },
  { id: "hut", x: -450, z: -550, title: "石隐故居", line: "墙只剩半人高，门还立着。", hint: "主峰西边的山坳里，住过一位隐士。" },
  { id: "flower", x: -60, z: 420, title: "花底潜龙", line: "花旋成一圈，像水底的涡。", hint: "花甸谷心最深处的花，开得不太一样。" },
  { id: "sail", x: 1100, z: 700, title: "东矶残帆", line: "帆早烂了，桅杆还直着。", hint: "东南角伸进海里的石矶上，立着一根桅。" }
];
var REALM_IDS = REALMS.map((r) => r.id);
var REALM_TITLES = Object.fromEntries(REALMS.map((r) => [r.id, r.title]));

// src/petal/schema.js
var SAVE_KEY = "lingxu.petal.save.v1";
var REWARD_KEY = "lingxu.petal.reward.v1";
var WEEK_MS = 7 * 24 * 60 * 60 * 1e3;
var WEEKLY_CAP = { lingshi: 24, wu: 4, herb: 6, charm: 2 };
var RUN_CAP = { lingshi: 8, wu: 2, herb: 4, charm: 1 };
var EGG_REWARD = { lingshi: 3, charm: 1 };
var MILE = 40;
var RES_KEYS = ["lingshi", "wu", "herb", "charm"];
var RES_NAME = { lingshi: "灵石", wu: "悟", herb: "药材", charm: "符" };
function zeroRes() {
  return { lingshi: 0, wu: 0, herb: 0, charm: 0 };
}
function weekIndex(now = Date.now()) {
  return Math.floor(now / WEEK_MS);
}
function readJson(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || "null");
  } catch {
    return null;
  }
}
function writeJson(key, v) {
  try {
    localStorage.setItem(key, JSON.stringify(v));
  } catch {
  }
}
function blankSave() {
  return {
    best: 0,
    bestPetals: 0,
    totalPetals: 0,
    eggs: [],
    news: [],
    realms: [],
    runs: 0,
    lastAt: 0,
    /* 问山一趟：只留最好的一笔和累计，给下一局一个追的对象 */
    trial: { bestTime: 0, bestRank: "", bestSeals: 0, clears: 0, runs: 0 }
  };
}
function readSave() {
  const raw = readJson(SAVE_KEY);
  if (!raw || typeof raw !== "object") return blankSave();
  const eggs = Array.isArray(raw.eggs) ? raw.eggs.filter((id) => EGG_IDS.includes(id)) : [];
  const news = Array.isArray(raw.news) ? raw.news.filter((id) => EGG_IDS.includes(id)) : [];
  const realms = Array.isArray(raw.realms) ? raw.realms.filter((id) => REALM_IDS.includes(id)) : [];
  const tr = raw.trial && typeof raw.trial === "object" ? raw.trial : {};
  const num = (v) => Math.max(0, Number(v) || 0);
  return {
    best: Math.max(0, Math.floor(Number(raw.best) || 0)),
    bestPetals: Math.max(0, Math.floor(Number(raw.bestPetals) || 0)),
    totalPetals: Math.max(0, Math.floor(Number(raw.totalPetals) || 0)),
    eggs: [...new Set(eggs)],
    news: [...new Set(news)],
    realms: [...new Set(realms)],
    runs: Math.max(0, Math.floor(Number(raw.runs) || 0)),
    lastAt: Number(raw.lastAt) || 0,
    trial: {
      bestTime: num(tr.bestTime),
      bestRank: typeof tr.bestRank === "string" ? tr.bestRank : "",
      bestSeals: Math.min(9, Math.floor(num(tr.bestSeals))),
      clears: Math.floor(num(tr.clears)),
      runs: Math.floor(num(tr.runs))
    }
  };
}
function writeSave(s) {
  writeJson(SAVE_KEY, s);
}
function blankReward(week = weekIndex()) {
  return { week, earned: zeroRes(), pending: zeroRes(), lastRunAt: 0 };
}
function normRes(src) {
  const out = zeroRes();
  if (src && typeof src === "object") {
    for (const k of RES_KEYS) out[k] = Math.max(0, Math.floor(Number(src[k]) || 0));
  }
  return out;
}
function readReward() {
  const raw = readJson(REWARD_KEY);
  if (!raw || typeof raw !== "object") return blankReward();
  const s = {
    week: Number(raw.week) || weekIndex(),
    earned: normRes(raw.earned),
    pending: normRes(raw.pending),
    lastRunAt: Number(raw.lastRunAt) || 0
  };
  const nowWeek = weekIndex();
  if (s.week !== nowWeek) {
    s.week = nowWeek;
    s.earned = zeroRes();
  }
  return s;
}
function writeReward(s) {
  writeJson(REWARD_KEY, s);
}
function runTake({ petals: petals2 = 0, miles = 0, firstEggs = 0 } = {}) {
  const p = Math.max(0, Math.floor(petals2));
  const m = Math.max(0, Math.floor(miles));
  const e = Math.max(0, Math.min(EGG_IDS.length, Math.floor(firstEggs)));
  return {
    lingshi: Math.min(RUN_CAP.lingshi, Math.floor(p / 40) + e * EGG_REWARD.lingshi),
    wu: Math.min(RUN_CAP.wu, Math.floor(m / 300)),
    herb: Math.min(RUN_CAP.herb, Math.floor(p / 90)),
    charm: Math.min(RUN_CAP.charm, e * EGG_REWARD.charm)
  };
}
function settleRun(opts = {}) {
  const s = readReward();
  const want = runTake(opts);
  const got = zeroRes();
  let capped = false;
  for (const k of RES_KEYS) {
    const room = Math.max(0, (WEEKLY_CAP[k] || 0) - s.earned[k]);
    got[k] = Math.min(want[k], room);
    if (got[k] < want[k]) capped = true;
    s.earned[k] += got[k];
    s.pending[k] += got[k];
  }
  s.lastRunAt = Date.now();
  writeReward(s);
  return {
    got,
    want,
    capped,
    weekly: { earned: { ...s.earned }, cap: WEEKLY_CAP }
  };
}

// src/petal/rider.js
var TAU4 = Math.PI * 2;
function drawRider(ctx2, flight2, t) {
  const { x, y, bank, dash } = flight2;
  const fast = dash > 0;
  ctx2.save();
  ctx2.translate(x, y);
  ctx2.rotate(bank * 0.5);
  const len = fast ? 210 : 122;
  ctx2.save();
  ctx2.lineCap = "round";
  for (let i = 0; i < 3; i++) {
    const g = ctx2.createLinearGradient(-len, 0, -46, 0);
    g.addColorStop(0, "rgba(246,238,214,0)");
    g.addColorStop(0.7, `rgba(246,238,214,${0.04 + i * 0.018})`);
    g.addColorStop(1, "rgba(246,238,214,0.12)");
    ctx2.strokeStyle = g;
    ctx2.lineWidth = 1.2;
    ctx2.beginPath();
    ctx2.moveTo(-len - i * 22, 4 + i * 7);
    ctx2.lineTo(-50, 7 + i * 7);
    ctx2.stroke();
  }
  ctx2.restore();
  const aura = ctx2.createRadialGradient(16, -30, 6, 16, -30, 86);
  aura.addColorStop(0, "rgba(255,238,198,0.13)");
  aura.addColorStop(0.5, "rgba(228,240,226,0.045)");
  aura.addColorStop(1, "rgba(228,240,226,0)");
  ctx2.fillStyle = aura;
  ctx2.beginPath();
  ctx2.arc(16, -30, 86, 0, TAU4);
  ctx2.fill();
  const rw = Math.sin(t * 3.1) * 6;
  ctx2.save();
  ctx2.lineCap = "round";
  ctx2.strokeStyle = "rgba(240,232,210,0.26)";
  ctx2.lineWidth = 2.4;
  ctx2.beginPath();
  ctx2.moveTo(14, -30);
  ctx2.bezierCurveTo(-10, -40 + rw, -46, -26 - rw, -88, -34 + rw * 0.5);
  ctx2.stroke();
  ctx2.strokeStyle = "rgba(238,228,202,0.13)";
  ctx2.lineWidth = 1.4;
  ctx2.beginPath();
  ctx2.moveTo(10, -18);
  ctx2.bezierCurveTo(-10, -6 + rw, -24, -18 - rw, -40, -10 + rw * 0.4);
  ctx2.bezierCurveTo(-48, -6, -54, -9, -58, -13 + rw * 0.3);
  ctx2.stroke();
  ctx2.strokeStyle = "rgba(198,86,70,0.42)";
  ctx2.lineWidth = 1.6;
  ctx2.beginPath();
  ctx2.moveTo(12, -24);
  ctx2.bezierCurveTo(-6, -38 - rw, -26, -8 + rw, -56, -24 - rw * 0.5);
  ctx2.stroke();
  ctx2.restore();
  ctx2.save();
  ctx2.translate(6, 14);
  ctx2.rotate(-0.03);
  ctx2.strokeStyle = "rgba(255,246,212,0.06)";
  ctx2.lineWidth = 3.4;
  ctx2.lineCap = "round";
  ctx2.beginPath();
  ctx2.moveTo(-16, 0);
  ctx2.lineTo(100, 0);
  ctx2.stroke();
  const blade = ctx2.createLinearGradient(0, -2, 0, 2.4);
  blade.addColorStop(0, "#e2ebe6");
  blade.addColorStop(0.35, "#a9c0bc");
  blade.addColorStop(0.62, "#6a8684");
  blade.addColorStop(1, "#3c5856");
  ctx2.fillStyle = blade;
  ctx2.beginPath();
  ctx2.moveTo(-26, -1.8);
  ctx2.lineTo(88, -1.3);
  ctx2.lineTo(112, 0);
  ctx2.lineTo(88, 1.3);
  ctx2.lineTo(-26, 1.8);
  ctx2.closePath();
  ctx2.fill();
  ctx2.strokeStyle = "rgba(255,253,238,0.92)";
  ctx2.lineWidth = 0.8;
  ctx2.beginPath();
  ctx2.moveTo(-22, -1.2);
  ctx2.lineTo(90, -0.6);
  ctx2.stroke();
  ctx2.strokeStyle = "rgba(16,34,34,0.55)";
  ctx2.lineWidth = 0.9;
  ctx2.beginPath();
  ctx2.moveTo(-20, 1.2);
  ctx2.lineTo(86, 0.9);
  ctx2.stroke();
  const tip = ctx2.createRadialGradient(106, 0, 0, 106, 0, 13);
  tip.addColorStop(0, "rgba(255,252,232,0.45)");
  tip.addColorStop(0.4, "rgba(255,240,198,0.1)");
  tip.addColorStop(1, "rgba(255,238,190,0)");
  ctx2.fillStyle = tip;
  ctx2.beginPath();
  ctx2.arc(106, 0, 13, 0, TAU4);
  ctx2.fill();
  ctx2.fillStyle = "rgba(12,24,22,0.42)";
  ctx2.beginPath();
  ctx2.ellipse(-4, -0.4, 7.5, 1.3, 0, 0, TAU4);
  ctx2.fill();
  ctx2.beginPath();
  ctx2.ellipse(20, -0.4, 8, 1.4, 0, 0, TAU4);
  ctx2.fill();
  ctx2.fillStyle = "#d9b878";
  ctx2.beginPath();
  ctx2.moveTo(-27, -6);
  ctx2.quadraticCurveTo(-23.5, 0, -27, 6);
  ctx2.quadraticCurveTo(-30, 0, -27, -6);
  ctx2.closePath();
  ctx2.fill();
  ctx2.strokeStyle = "#26201c";
  ctx2.lineWidth = 4.2;
  ctx2.beginPath();
  ctx2.moveTo(-28, 0);
  ctx2.lineTo(-48, 0);
  ctx2.stroke();
  ctx2.strokeStyle = "rgba(226,193,132,0.8)";
  ctx2.lineWidth = 0.9;
  for (let i = 0; i < 4; i++) {
    ctx2.beginPath();
    ctx2.moveTo(-32 - i * 4.2, -2.4);
    ctx2.lineTo(-34.6 - i * 4.2, 2.4);
    ctx2.stroke();
  }
  const sw = Math.sin(t * 2.8) * 4;
  ctx2.strokeStyle = "rgba(198,86,70,0.85)";
  ctx2.lineWidth = 1.5;
  ctx2.beginPath();
  ctx2.moveTo(-48, 1);
  ctx2.bezierCurveTo(-60, 9 + sw, -66, 22 - sw, -82, 24 + sw);
  ctx2.stroke();
  ctx2.strokeStyle = "rgba(214,110,88,0.42)";
  ctx2.lineWidth = 0.9;
  ctx2.beginPath();
  ctx2.moveTo(-48, 2);
  ctx2.bezierCurveTo(-58, 13 - sw, -62, 26 + sw, -74, 31 - sw);
  ctx2.stroke();
  ctx2.restore();
  const flap = Math.sin(t * 2.6) * 3;
  const skirt = ctx2.createLinearGradient(16, -14, -30, 4);
  skirt.addColorStop(0, "#f3ecd9");
  skirt.addColorStop(0.55, "#cfc3a8");
  skirt.addColorStop(1, "rgba(140,132,110,0.35)");
  ctx2.fillStyle = skirt;
  ctx2.beginPath();
  ctx2.moveTo(19, -14);
  ctx2.bezierCurveTo(16, -2, 6, 4, -8, 6 + flap);
  ctx2.bezierCurveTo(-20, 8, -32, 3, -38, -2 + flap);
  ctx2.bezierCurveTo(-24, -3, -8, -8, 2, -13);
  ctx2.closePath();
  ctx2.fill();
  ctx2.strokeStyle = "rgba(246,238,216,0.4)";
  ctx2.lineWidth = 1;
  ctx2.beginPath();
  ctx2.moveTo(-8, 6 + flap);
  ctx2.bezierCurveTo(-20, 8, -32, 3, -38, -2 + flap);
  ctx2.stroke();
  const under = ctx2.createLinearGradient(10, -8, -34, 2);
  under.addColorStop(0, "#cfc2a6");
  under.addColorStop(1, "rgba(104,98,82,0.35)");
  ctx2.fillStyle = under;
  ctx2.beginPath();
  ctx2.moveTo(12, -10);
  ctx2.bezierCurveTo(2, -1, -14, 2, -30, 2 - flap * 0.6);
  ctx2.bezierCurveTo(-18, -3, -4, -8, 4, -12);
  ctx2.closePath();
  ctx2.fill();
  const backArm = ctx2.createLinearGradient(6, -40, -8, -20);
  backArm.addColorStop(0, "#2c4741");
  backArm.addColorStop(1, "#14241f");
  ctx2.fillStyle = backArm;
  ctx2.beginPath();
  ctx2.moveTo(10, -39);
  ctx2.bezierCurveTo(3, -39, -2, -32, -4, -24);
  ctx2.bezierCurveTo(0, -21, 4, -23, 7, -27);
  ctx2.bezierCurveTo(9, -31, 11, -35, 13, -37);
  ctx2.closePath();
  ctx2.fill();
  ctx2.fillStyle = "#e6d3b5";
  ctx2.beginPath();
  ctx2.ellipse(-4.4, -23, 2.6, 2.1, 0.3, 0, TAU4);
  ctx2.fill();
  ctx2.save();
  ctx2.lineCap = "round";
  ctx2.strokeStyle = "#1b2d28";
  ctx2.lineWidth = 6.2;
  ctx2.beginPath();
  ctx2.moveTo(12, -9);
  ctx2.quadraticCurveTo(6, 1, 3, 12);
  ctx2.stroke();
  ctx2.strokeStyle = "rgba(190,216,204,0.14)";
  ctx2.lineWidth = 1;
  ctx2.beginPath();
  ctx2.moveTo(10, -10);
  ctx2.quadraticCurveTo(4, 0, 1.4, 9);
  ctx2.stroke();
  ctx2.strokeStyle = "#28423a";
  ctx2.lineWidth = 6.8;
  ctx2.beginPath();
  ctx2.moveTo(16, -9);
  ctx2.quadraticCurveTo(23, -1, 25.6, 12);
  ctx2.stroke();
  ctx2.strokeStyle = "rgba(204,228,214,0.16)";
  ctx2.lineWidth = 1.1;
  ctx2.beginPath();
  ctx2.moveTo(14.4, -10);
  ctx2.quadraticCurveTo(21, -2, 23.8, 9);
  ctx2.stroke();
  ctx2.fillStyle = "#152622";
  ctx2.beginPath();
  ctx2.ellipse(3.4, 10.6, 4.4, 2.6, -0.12, 0, TAU4);
  ctx2.fill();
  ctx2.beginPath();
  ctx2.ellipse(25.6, 10.6, 4.7, 2.7, -0.12, 0, TAU4);
  ctx2.fill();
  ctx2.fillStyle = "#0c1714";
  ctx2.beginPath();
  ctx2.ellipse(2.2, 13.2, 5.6, 2.6, -0.08, 0, TAU4);
  ctx2.fill();
  ctx2.beginPath();
  ctx2.ellipse(26.2, 13.2, 5.9, 2.7, -0.08, 0, TAU4);
  ctx2.fill();
  ctx2.restore();
  const body = ctx2.createLinearGradient(6, -40, 22, -10);
  body.addColorStop(0, "#fbf4e4");
  body.addColorStop(0.5, "#e6dabf");
  body.addColorStop(1, "#b5a88c");
  ctx2.fillStyle = body;
  ctx2.beginPath();
  ctx2.moveTo(15, -39);
  ctx2.bezierCurveTo(20.5, -37, 21, -24, 18, -15);
  ctx2.bezierCurveTo(15, -10, 9, -9.5, 5, -12.5);
  ctx2.bezierCurveTo(2, -22, 5.5, -34, 10, -38.4);
  ctx2.bezierCurveTo(11.6, -39.6, 13.4, -39.8, 15, -39);
  ctx2.closePath();
  ctx2.fill();
  ctx2.strokeStyle = "rgba(28,48,44,0.92)";
  ctx2.lineWidth = 3.6;
  ctx2.lineCap = "round";
  ctx2.beginPath();
  ctx2.moveTo(14.6, -38.6);
  ctx2.lineTo(11.6, -29);
  ctx2.stroke();
  ctx2.beginPath();
  ctx2.moveTo(18.4, -36.4);
  ctx2.lineTo(12.4, -29);
  ctx2.stroke();
  ctx2.strokeStyle = "rgba(232,201,138,0.5)";
  ctx2.lineWidth = 0.9;
  ctx2.beginPath();
  ctx2.moveTo(17.4, -36.8);
  ctx2.lineTo(13.6, -31.4);
  ctx2.stroke();
  ctx2.strokeStyle = "rgba(120,110,86,0.26)";
  ctx2.lineWidth = 1;
  ctx2.beginPath();
  ctx2.moveTo(8.4, -33);
  ctx2.quadraticCurveTo(6, -24, 7.6, -15.6);
  ctx2.stroke();
  ctx2.strokeStyle = "#1c3330";
  ctx2.lineWidth = 5;
  ctx2.beginPath();
  ctx2.moveTo(18.4, -16.6);
  ctx2.quadraticCurveTo(11, -13.4, 3.4, -15.6);
  ctx2.stroke();
  ctx2.strokeStyle = "rgba(232,201,138,0.48)";
  ctx2.lineWidth = 0.9;
  ctx2.beginPath();
  ctx2.moveTo(18.4, -19.2);
  ctx2.quadraticCurveTo(11, -16, 3.6, -18.2);
  ctx2.stroke();
  ctx2.strokeStyle = "rgba(29,52,49,0.75)";
  ctx2.lineWidth = 2.6;
  ctx2.beginPath();
  ctx2.moveTo(9, -11.6);
  ctx2.bezierCurveTo(0, -4, -16, -7 + flap, -26, -3);
  ctx2.stroke();
  const up = ctx2.createLinearGradient(15, -38, 32, -26);
  up.addColorStop(0, "#f8f1df");
  up.addColorStop(0.6, "#d8ccb0");
  up.addColorStop(1, "#a99d81");
  ctx2.fillStyle = up;
  ctx2.beginPath();
  ctx2.moveTo(14.6, -38.4);
  ctx2.bezierCurveTo(23, -38.6, 30, -34, 34, -29.4);
  ctx2.bezierCurveTo(31.4, -25.6, 28, -24.6, 24.6, -25.6);
  ctx2.bezierCurveTo(21.4, -29.6, 17.6, -33.6, 13.6, -35.6);
  ctx2.closePath();
  ctx2.fill();
  ctx2.strokeStyle = "rgba(232,201,138,0.45)";
  ctx2.lineWidth = 1;
  ctx2.beginPath();
  ctx2.moveTo(33.6, -29.2);
  ctx2.quadraticCurveTo(29.6, -25.4, 25, -25.9);
  ctx2.stroke();
  ctx2.strokeStyle = "#efdbc0";
  ctx2.lineWidth = 3.4;
  ctx2.lineCap = "round";
  ctx2.beginPath();
  ctx2.moveTo(33, -28.6);
  ctx2.lineTo(40, -26.2);
  ctx2.stroke();
  ctx2.strokeStyle = "#f2e0c8";
  ctx2.lineWidth = 1.8;
  ctx2.beginPath();
  ctx2.moveTo(40, -26.2);
  ctx2.lineTo(46.4, -27.6);
  ctx2.stroke();
  ctx2.strokeStyle = "#e8d2b4";
  ctx2.lineWidth = 1.4;
  ctx2.beginPath();
  ctx2.moveTo(41, -26.6);
  ctx2.lineTo(46.8, -24.8);
  ctx2.stroke();
  ctx2.strokeStyle = "#e0c9ac";
  ctx2.lineWidth = 3.4;
  ctx2.beginPath();
  ctx2.moveTo(15, -39.4);
  ctx2.lineTo(16.6, -43.4);
  ctx2.stroke();
  ctx2.fillStyle = "#0e1818";
  ctx2.beginPath();
  ctx2.ellipse(15.2, -51.6, 7, 6.8, 0.1, 0, TAU4);
  ctx2.fill();
  const face = ctx2.createLinearGradient(12, -55, 26, -43);
  face.addColorStop(0, "#f9ecd5");
  face.addColorStop(0.6, "#ead5b4");
  face.addColorStop(1, "#c8ad88");
  ctx2.fillStyle = face;
  ctx2.beginPath();
  ctx2.moveTo(14.2, -55.6);
  ctx2.bezierCurveTo(20.2, -56.4, 24.2, -54.4, 24.8, -52.2);
  ctx2.lineTo(25.4, -50.8);
  ctx2.lineTo(27.4, -48.9);
  ctx2.lineTo(25.3, -47.9);
  ctx2.bezierCurveTo(26.1, -46.8, 25.6, -45.6, 24.4, -44.8);
  ctx2.bezierCurveTo(23.4, -43.6, 21.4, -43.4, 19.8, -44.2);
  ctx2.bezierCurveTo(17.4, -45.6, 15.6, -48.4, 14.2, -51.4);
  ctx2.closePath();
  ctx2.fill();
  ctx2.strokeStyle = "rgba(150,116,88,0.34)";
  ctx2.lineWidth = 0.8;
  ctx2.beginPath();
  ctx2.moveTo(24.8, -45);
  ctx2.quadraticCurveTo(22.6, -43.6, 20, -44.4);
  ctx2.stroke();
  ctx2.fillStyle = "#0e1818";
  ctx2.beginPath();
  ctx2.moveTo(12.6, -55.8);
  ctx2.bezierCurveTo(17.4, -57.2, 21.8, -56.4, 23.4, -54.6);
  ctx2.bezierCurveTo(20.4, -54.6, 17.6, -53.6, 15.4, -52.4);
  ctx2.bezierCurveTo(14.2, -53.6, 13.2, -54.6, 12.6, -55.8);
  ctx2.closePath();
  ctx2.fill();
  ctx2.beginPath();
  ctx2.arc(11.4, -57.2, 3.1, 0, TAU4);
  ctx2.fill();
  ctx2.strokeStyle = "rgba(214,236,220,0.72)";
  ctx2.lineWidth = 1;
  ctx2.beginPath();
  ctx2.moveTo(9.2, -58.2);
  ctx2.lineTo(14.4, -55.8);
  ctx2.stroke();
  ctx2.strokeStyle = "rgba(232,201,138,0.45)";
  ctx2.lineWidth = 0.8;
  ctx2.beginPath();
  ctx2.moveTo(9.8, -57.8);
  ctx2.lineTo(13.8, -56);
  ctx2.stroke();
  ctx2.strokeStyle = "rgba(30,24,20,0.72)";
  ctx2.lineWidth = 1.1;
  ctx2.lineCap = "round";
  ctx2.beginPath();
  ctx2.moveTo(22.4, -51.4);
  ctx2.lineTo(24.4, -51.2);
  ctx2.stroke();
  ctx2.strokeStyle = "rgba(28,22,18,0.85)";
  ctx2.lineWidth = 1.2;
  ctx2.beginPath();
  ctx2.moveTo(22.8, -49.8);
  ctx2.lineTo(24.4, -49.6);
  ctx2.stroke();
  ctx2.strokeStyle = "rgba(170,96,80,0.55)";
  ctx2.lineWidth = 0.8;
  ctx2.beginPath();
  ctx2.moveTo(24.4, -46.2);
  ctx2.lineTo(25.2, -46.4);
  ctx2.stroke();
  const pw = Math.sin(t * 3.1) * 3.5;
  ctx2.strokeStyle = "rgba(14,24,24,0.95)";
  ctx2.lineWidth = 2.8;
  ctx2.beginPath();
  ctx2.moveTo(10.4, -53.4);
  ctx2.bezierCurveTo(-6, -58 + pw, -26, -50 - pw, -46, -55 + pw);
  ctx2.bezierCurveTo(-56, -58, -64, -53, -72, -55 + pw * 0.6);
  ctx2.stroke();
  ctx2.strokeStyle = "rgba(48,66,58,0.5)";
  ctx2.lineWidth = 1.1;
  ctx2.beginPath();
  ctx2.moveTo(10, -51.8);
  ctx2.bezierCurveTo(-6, -55 + pw, -24, -47 - pw, -42, -51 + pw);
  ctx2.stroke();
  ctx2.strokeStyle = "rgba(198,88,72,0.82)";
  ctx2.lineWidth = 1.4;
  ctx2.beginPath();
  ctx2.moveTo(10, -54.4);
  ctx2.bezierCurveTo(-8, -48 + pw, -28, -45 - pw, -50, -47 + pw);
  ctx2.stroke();
  ctx2.strokeStyle = "rgba(214,110,88,0.38)";
  ctx2.lineWidth = 0.9;
  ctx2.beginPath();
  ctx2.moveTo(10, -52.6);
  ctx2.bezierCurveTo(-8, -44 + pw, -30, -40 - pw, -54, -42 + pw);
  ctx2.stroke();
  ctx2.strokeStyle = "rgba(255,238,200,0.6)";
  ctx2.lineWidth = 1.1;
  ctx2.beginPath();
  ctx2.moveTo(23.8, -54.2);
  ctx2.bezierCurveTo(22.6, -57.4, 17.6, -58.6, 13, -56.4);
  ctx2.stroke();
  ctx2.strokeStyle = "rgba(255,242,208,0.34)";
  ctx2.lineWidth = 0.9;
  ctx2.beginPath();
  ctx2.moveTo(18.6, -37.4);
  ctx2.quadraticCurveTo(26, -36, 31.4, -31.6);
  ctx2.stroke();
  ctx2.strokeStyle = "rgba(150,220,205,0.22)";
  ctx2.lineWidth = 1;
  ctx2.beginPath();
  ctx2.moveTo(5.4, -36.6);
  ctx2.bezierCurveTo(2.4, -28, 2.6, -20, 6, -13.4);
  ctx2.stroke();
  ctx2.strokeStyle = "rgba(198,236,226,0.25)";
  ctx2.lineWidth = 0.8;
  ctx2.beginPath();
  ctx2.moveTo(18, 15.2);
  ctx2.lineTo(86, 15.6);
  ctx2.stroke();
  const tw = 0.5 + 0.5 * Math.sin(t * 5.2);
  ctx2.fillStyle = `rgba(255,250,226,${(0.4 + tw * 0.4).toFixed(3)})`;
  ctx2.beginPath();
  ctx2.arc(112, 1.6, 1.3, 0, TAU4);
  ctx2.fill();
  ctx2.fillStyle = `rgba(255,244,200,${(0.18 + tw * 0.22).toFixed(3)})`;
  ctx2.beginPath();
  ctx2.arc(104, -3 + tw * 1.6, 0.8, 0, TAU4);
  ctx2.fill();
  ctx2.restore();
}

// src/petal/main.js
ensureSerifFont();
var W = 1280;
var H = 720;
var RUN_SECONDS = 90;
var TAU5 = Math.PI * 2;
var clamp4 = (v, a, b) => v < a ? a : v > b ? b : v;
var canvas = document.getElementById("game");
var ctx = canvas.getContext("2d", { alpha: false });
var hud = document.getElementById("hud");
var mileEl = document.getElementById("hud-mile");
var petalEl = document.getElementById("hud-petals");
var timeEl = document.getElementById("hud-time");
var timeK = document.getElementById("hud-time-k");
var timeUnit = document.getElementById("hud-time-unit");
var eggCountEl = document.getElementById("hud-eggs");
var whisperEl = document.getElementById("whisper");
var journalEl = document.getElementById("journal");
var journalList = document.getElementById("j-list");
var journalSum = document.getElementById("j-sum");
var startEggs = document.getElementById("start-eggs");
var dashFill = document.getElementById("dash-fill");
var dashBox = document.getElementById("dash-box");
var muteEl = document.getElementById("hud-mute");
var eggCard = document.getElementById("egg");
var eggTitle = document.getElementById("egg-title");
var eggLine = document.getElementById("egg-line");
var eggTag = document.getElementById("egg-tag");
var scrStart = document.getElementById("scr-start");
var scrPause = document.getElementById("scr-pause");
var scrEnd = document.getElementById("scr-end");
var startBest = document.getElementById("start-best");
var world = new World();
var flight = new Flight();
var wake = new Wake();
var field = new Field();
var view = { w: 0, h: 0, scale: 1, ox: 0, oy: 0, dpr: 1 };
var dprCap = Math.min(window.devicePixelRatio || 1, 2);
var mode = "start";
var scroll = 0;
var elapsed = 0;
var petals = 0;
var chimeN = 0;
var eggsFound = [];
var seenEggs = /* @__PURE__ */ new Set();
var eggHinted = /* @__PURE__ */ new Set();
var foundEver = 0;
var lastDashAt = -99;
var calm = false;
var lastCalm = false;
var journalOpen = false;
var whisperTimer = 0;
var windAcc = 0;
var windTimer = 0;
var fpsAcc = 0;
var fpsN = 0;
var eggTimer = 0;
var input = { pointerY: null, up: false, down: false, dash: false };
var dragging = false;
function applyCanvasSize() {
  const vw = Math.max(320, window.innerWidth);
  const vh = Math.max(240, window.innerHeight);
  view.w = vw;
  view.h = vh;
  view.dpr = dprCap;
  view.scale = Math.min(vw / W, vh / H);
  view.ox = (vw - W * view.scale) / 2;
  view.oy = (vh - H * view.scale) / 2;
  canvas.width = Math.round(vw * dprCap);
  canvas.height = Math.round(vh * dprCap);
  canvas.style.width = vw + "px";
  canvas.style.height = vh + "px";
  hud.style.width = W + "px";
  hud.style.height = H + "px";
  hud.style.transformOrigin = "0 0";
  hud.style.transform = `translate(${view.ox}px, ${view.oy}px) scale(${view.scale})`;
  const hitMin = 44 / view.scale + 0.5;
  hud.style.setProperty("--lx-hit-min", hitMin.toFixed(3) + "px");
  hud.classList.toggle("lx-compact-hit", hitMin > 46.5);
  if (hud.classList.contains("lx-compact-hit")) {
    const jVis = document.querySelector("#btn-journal-start .q-vis");
    if (jVis) {
      hud.style.setProperty("--lx-journal-w", jVis.offsetWidth + "px");
      hud.style.setProperty("--lx-journal-h", jVis.offsetHeight + "px");
    }
  }
  world.resize(W, H);
}
window.addEventListener("resize", applyCanvasSize);
function toLogicalY(clientY) {
  return (clientY - view.oy) / view.scale;
}
canvas.addEventListener("pointermove", (e) => {
  if (journalOpen) return;
  if (e.pointerType === "touch" && !dragging) return;
  if (mode !== "fly") return;
  input.pointerY = toLogicalY(e.clientY);
});
canvas.addEventListener("pointerdown", (e) => {
  if (journalOpen) return;
  dragging = true;
  if (mode === "fly") {
    input.pointerY = toLogicalY(e.clientY);
    input.dash = true;
    initAudio();
  }
  canvas.setPointerCapture?.(e.pointerId);
});
function endPointer() {
  dragging = false;
  input.dash = false;
  if (matchMedia("(pointer: coarse)").matches) input.pointerY = null;
}
canvas.addEventListener("pointerup", endPointer);
canvas.addEventListener("pointercancel", endPointer);
canvas.addEventListener("pointerleave", () => {
  if (!dragging) input.pointerY = null;
});
window.addEventListener("keydown", (e) => {
  const k = e.code;
  if (k === "KeyJ") {
    e.preventDefault();
    toggleJournal(!journalOpen);
    return;
  }
  if (journalOpen) {
    if (k === "Escape") {
      e.preventDefault();
      toggleJournal(false);
    }
    return;
  }
  if (k === "ArrowUp" || k === "KeyW") {
    input.up = true;
    e.preventDefault();
  } else if (k === "ArrowDown" || k === "KeyS") {
    input.down = true;
    e.preventDefault();
  } else if (k === "Space") {
    e.preventDefault();
    if (mode === "start") startRun(false);
    else if (mode === "fly") input.dash = true;
    else if (mode === "end") startRun(lastCalm);
  } else if (k === "Enter" && (mode === "start" || mode === "end")) {
    startRun(mode === "end" ? lastCalm : false);
  } else if (k === "KeyQ") {
    if (mode === "fly") finish();
  } else if (k === "Escape" || k === "KeyP") {
    if (mode === "fly") setPause(true);
    else if (mode === "pause") setPause(false);
  } else if (k === "KeyM") {
    setMuted(!isMuted());
    updateMute();
  }
});
window.addEventListener("keyup", (e) => {
  const k = e.code;
  if (k === "ArrowUp" || k === "KeyW") input.up = false;
  if (k === "ArrowDown" || k === "KeyS") input.down = false;
  if (k === "Space") input.dash = false;
});
window.addEventListener("blur", () => {
  input.up = input.down = input.dash = false;
  if (mode === "fly") setPause(true);
});
function startRun(calmRun = false) {
  initAudio();
  toggleJournal(false);
  calm = !!calmRun;
  lastCalm = calm;
  mode = "fly";
  scroll = 0;
  elapsed = 0;
  petals = 0;
  chimeN = 0;
  eggsFound = [];
  seenEggs.clear();
  eggHinted.clear();
  lastDashAt = -99;
  eggTimer = 0;
  whisperTimer = 0;
  whisperEl.classList.remove("show");
  input.pointerY = null;
  input.dash = false;
  flight.reset();
  flight.calm = calm;
  wake.reset();
  field.reset();
  world.clearPlucks();
  hud.classList.toggle("calm", calm);
  scrStart.classList.add("hidden");
  scrEnd.classList.add("hidden");
  scrPause.classList.add("hidden");
  hud.classList.remove("off");
  dashBox.classList.remove("ready");
}
function setPause(on) {
  if (on && mode !== "fly") return;
  if (!on && mode !== "pause") return;
  mode = on ? "pause" : "fly";
  scrPause.classList.toggle("hidden", !on);
}
function finish() {
  if (mode !== "fly" && mode !== "pause") return;
  mode = "end";
  scrPause.classList.add("hidden");
  hud.classList.add("off");
  const save = readSave();
  const miles = Math.floor(scroll / MILE);
  const first = eggsFound.filter((id) => !save.eggs.includes(id));
  const res = calm ? null : settleRun({ petals, miles, firstEggs: first.length });
  save.eggs = [.../* @__PURE__ */ new Set([...save.eggs, ...eggsFound])];
  save.news = [.../* @__PURE__ */ new Set([...save.news, ...first])];
  if (!calm) {
    save.best = Math.max(save.best, miles);
    save.bestPetals = Math.max(save.bestPetals, petals);
  }
  save.totalPetals += petals;
  save.runs += 1;
  save.lastAt = Date.now();
  writeSave(save);
  foundEver = save.eggs.length;
  renderEnd(res, miles, first);
  scrEnd.classList.remove("hidden");
}
function renderEnd(res, miles, first) {
  document.getElementById("end-mile").textContent = String(miles);
  document.getElementById("end-petals").textContent = String(petals);
  document.getElementById("end-eggs").textContent = String(eggsFound.length);
  scrEnd.classList.toggle("calm", calm);
  if (calm) {
    document.getElementById("end-take").innerHTML = '<span class="none">闲飞不计账。花瓣和里数，风自己收着。</span>';
    document.getElementById("end-week").classList.add("hidden");
  } else {
    const bits = [];
    for (const k of ["lingshi", "herb", "wu", "charm"]) {
      if (res.got[k] > 0) bits.push(`<span>${RES_NAME[k]} <b>+${res.got[k]}</b></span>`);
    }
    document.getElementById("end-take").innerHTML = bits.length ? bits.join("") : '<span class="none">这一趟什么也没带回来。风还是好的。</span>';
    const w = res.weekly;
    document.getElementById("end-week").classList.remove("hidden");
    document.getElementById("end-week").textContent = `本周已取：灵石 ${w.earned.lingshi}/${w.cap.lingshi} · 悟 ${w.earned.wu}/${w.cap.wu} · 药材 ${w.earned.herb}/${w.cap.herb} · 符 ${w.earned.charm}/${w.cap.charm}` + (res.capped ? "（到顶了，多出来的留在风里）" : "");
  }
  const firstEl = document.getElementById("end-first");
  const namesOf = (ids) => ids.map((id) => (EGGS.find((e) => e.id === id) || {}).title).filter(Boolean).join(" · ");
  if (first.length) firstEl.textContent = `初见：${namesOf(first)}`;
  else if (eggsFound.length) firstEl.textContent = `又见：${namesOf(eggsFound)}`;
  else firstEl.textContent = "再往前飞一点，路边有东西。";
}
function goHome() {
  const embedded = window.parent && window.parent !== window;
  if (embedded) {
    try {
      window.parent.postMessage({ type: "lingxu:petal-return" }, "*");
    } catch {
    }
  } else {
    location.href = "./scenes.html?scene=realm";
  }
}
document.getElementById("btn-start").addEventListener("click", () => startRun(false));
document.getElementById("btn-calm").addEventListener("click", () => startRun(true));
document.getElementById("btn-again").addEventListener("click", () => startRun(lastCalm));
document.getElementById("btn-home").addEventListener("click", goHome);
document.getElementById("btn-resume").addEventListener("click", () => setPause(false));
document.getElementById("btn-restart").addEventListener("click", () => startRun(calm));
document.getElementById("btn-pause-home").addEventListener("click", goHome);
document.getElementById("btn-journal-start").addEventListener("click", () => toggleJournal(true));
document.getElementById("btn-journal-end").addEventListener("click", () => toggleJournal(true));
document.getElementById("btn-journal-close").addEventListener("click", () => toggleJournal(false));
window.addEventListener("message", (ev) => {
  if (ev.data?.type !== "lingxu:petal-end") return;
  finish();
  setTimeout(() => {
    try {
      window.parent.postMessage({ type: "lingxu:petal-return" }, "*");
    } catch {
    }
  }, 60);
});
function updateDemo(dt) {
  scroll += 62 * dt;
  elapsed += dt;
  flight.y = 372 + Math.sin(elapsed * 0.55) * 30;
  flight.target = flight.y;
  flight.bank = Math.cos(elapsed * 0.55) * 0.05;
  flight.low = 0.2;
  world.update(dt, scroll, 62);
  wake.update(dt, { x: flight.x, y: flight.y, speed: 62, low: 0.15, dash: false });
}
function updateFly(dt) {
  elapsed += dt;
  if (flight.update(dt, input, elapsed)) {
    playWhoosh();
    lastDashAt = elapsed;
  }
  scroll += flight.speed * dt;
  world.update(dt, scroll, flight.speed, { x: flight.x, low: flight.low, dash: flight.dash > 0 });
  wake.update(dt, {
    x: flight.x,
    y: flight.y,
    speed: flight.speed,
    low: flight.low,
    dash: flight.dash > 0
  });
  const got = field.update(dt, {
    speed: flight.speed,
    px: flight.x,
    py: flight.y,
    w: W,
    t: elapsed
  });
  for (const g of got) {
    if (g.type === "petal") {
      petals += PETAL_VALUE;
      playChime(chimeN % 5, 0.07);
      chimeN++;
    } else if (g.type === "chime") {
      petals += CHIME_VALUE;
      playChime(3 + chimeN % 5, 0.16);
      chimeN += 2;
    } else if (g.type === "windseed") {
      petals += CHIME_VALUE;
      flight.refill();
      playChime(6 + chimeN % 4, 0.15);
      chimeN += 1;
    } else {
      petals += CHEST_VALUE;
      playChime(7, 0.2);
      playBell();
    }
  }
  if (flight.alt > 0.62) {
    windAcc += dt * (14 + flight.alt * 22);
    while (windAcc >= 1) {
      windAcc -= 1;
      world.bump(flight.x + (Math.random() * 120 - 40), 9 + flight.alt * 16);
    }
  }
  for (const egg of EGGS) {
    if (seenEggs.has(egg.id)) continue;
    const ex = egg.at * MILE - scroll + W * 0.72;
    if (ex > W + 260 || ex < -60) continue;
    if (ex < W * 0.92 && ex > 30 && eggMet(egg)) showEgg(egg);
    else if (ex < 140 && !eggHinted.has(egg.id)) missEgg(egg);
  }
  if (!calm && elapsed >= RUN_SECONDS) finish();
  windTimer += dt;
  if (windTimer > 0.5) {
    windTimer = 0;
    setWindLevel(flight.speed / 560);
  }
}
function showEgg(egg) {
  if (seenEggs.has(egg.id)) return;
  seenEggs.add(egg.id);
  eggsFound.push(egg.id);
  const save = readSave();
  const first = !save.eggs.includes(egg.id);
  if (first) foundEver += 1;
  eggTitle.textContent = egg.title;
  eggLine.textContent = egg.line;
  eggTag.textContent = first ? "记下了" : "又见";
  eggCard.classList.add("show");
  playBell();
  clearTimeout(eggTimer);
  eggTimer = setTimeout(() => eggCard.classList.remove("show"), 4600);
  updateHud();
}
function eggMet(egg) {
  switch (egg.cond) {
    case "low":
      return flight.alt >= 0.5;
    case "verylow":
      return flight.alt >= 0.78;
    case "dash":
      return flight.dash > 0;
    case "calm":
      return elapsed - lastDashAt >= 6;
    case "high":
      return flight.alt <= 0.28;
    default:
      return true;
  }
}
function missEgg(egg) {
  eggHinted.add(egg.id);
  if (!egg.miss) return;
  whisperEl.textContent = egg.miss;
  whisperEl.classList.add("show");
  clearTimeout(whisperTimer);
  whisperTimer = setTimeout(() => whisperEl.classList.remove("show"), 3200);
}
function renderJournal() {
  const save = readSave();
  const found = /* @__PURE__ */ new Set([...save.eggs, ...eggsFound]);
  journalSum.textContent = `${found.size} / ${EGGS.length}`;
  startEggs.textContent = `${found.size}/${EGGS.length}`;
  journalList.innerHTML = EGGS.map((egg) => {
    const on = found.has(egg.id);
    return `<article class="j-entry${on ? " found" : ""}"><div class="j-mark">${on ? "见" : "未"}</div><div class="j-body"><h3>${on ? egg.title : "还没遇见"}</h3><p>${on ? egg.line : egg.hint}</p></div></article>`;
  }).join("");
}
function toggleJournal(on = !journalOpen) {
  if (on === journalOpen) return;
  journalOpen = on;
  if (on) {
    renderJournal();
    journalEl.classList.remove("hidden");
    requestAnimationFrame(() => journalEl.classList.add("show"));
  } else {
    journalEl.classList.remove("show");
    setTimeout(() => {
      if (!journalOpen) journalEl.classList.add("hidden");
    }, 260);
  }
}
function drawEggs(t) {
  for (const egg of EGGS) {
    const x = egg.at * MILE - scroll + W * 0.72;
    if (x < -320 || x > W + 360) continue;
    const seen = seenEggs.has(egg.id);
    const ready = !seen && eggMet(egg);
    if (!seen) drawEggBeacon(x, egg.y, t, ready);
    if (egg.id === "cliff") drawCliffEgg(x, t, ready);
    else if (egg.id === "lamp") drawLampEgg(x, t, seen || ready);
    else if (egg.id === "sheath") drawSheathEgg(x, t, seen || ready);
    else if (egg.id === "qin") drawQinEgg(x, t, seen || ready);
    else if (egg.id === "gourd") drawGourdEgg(x, t, seen || ready);
    else drawNoteEgg(x, t, seen || ready);
  }
}
function drawEggBeacon(x, y, t, ready) {
  const pulse = 0.5 + 0.5 * Math.sin(t * 1.9);
  const a = ready ? 0.3 + pulse * 0.2 : 0.1 + pulse * 0.06;
  const g = ctx.createLinearGradient(x, y - 150, x, y + 16);
  g.addColorStop(0, "rgba(255,228,176,0)");
  g.addColorStop(0.6, `rgba(255,228,176,${(a * 0.45).toFixed(3)})`);
  g.addColorStop(1, `rgba(255,228,176,${a.toFixed(3)})`);
  ctx.save();
  ctx.fillStyle = g;
  ctx.fillRect(x - 13, y - 150, 26, 166);
  ctx.fillStyle = `rgba(255,243,206,${(0.45 + pulse * 0.3).toFixed(3)})`;
  ctx.beginPath();
  ctx.arc(x, y - 4, 2.2, 0, TAU5);
  ctx.fill();
  if (ready) {
    const halo = ctx.createRadialGradient(x, y - 8, 2, x, y - 8, 74);
    halo.addColorStop(0, "rgba(255,225,166,0.22)");
    halo.addColorStop(1, "rgba(255,210,150,0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(x, y - 8, 74, 0, TAU5);
    ctx.fill();
    ctx.strokeStyle = `rgba(255,236,192,${(0.18 + pulse * 0.14).toFixed(3)})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(x, y - 8, 26 + pulse * 10, 0, TAU5);
    ctx.stroke();
  }
  ctx.restore();
}
function drawCliffEgg(x, t, ready) {
  ctx.save();
  if (ready) {
    const glow = ctx.createRadialGradient(x - 8, 445, 4, x - 8, 445, 110);
    glow.addColorStop(0, "rgba(255,230,176,0.16)");
    glow.addColorStop(1, "rgba(255,220,160,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x - 8, 445, 110, 0, TAU5);
    ctx.fill();
  }
  const base = GROUND_Y + 40;
  ctx.beginPath();
  ctx.moveTo(x - 96, base);
  ctx.lineTo(x - 78, 452);
  ctx.lineTo(x - 52, 402);
  ctx.lineTo(x - 22, 424);
  ctx.lineTo(x + 6, 382);
  ctx.lineTo(x + 32, 414);
  ctx.lineTo(x + 56, 444);
  ctx.lineTo(x + 82, base);
  ctx.closePath();
  ctx.fillStyle = "#0b1312";
  ctx.fill();
  ctx.strokeStyle = "rgba(148,170,168,0.13)";
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(x - 60 + i * 26, 470 + i * 22);
    ctx.lineTo(x - 34 + i * 26, 500 + i * 22);
    ctx.stroke();
  }
  ctx.save();
  ctx.lineCap = "round";
  ctx.strokeStyle = "rgba(255,236,186,0.13)";
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(x - 40, 492);
  ctx.lineTo(x + 22, 398);
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,247,218,0.72)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 40, 492);
  ctx.lineTo(x + 22, 398);
  ctx.stroke();
  ctx.restore();
  ctx.restore();
}
function drawLampEgg(x, t, lit) {
  ctx.save();
  const halo = 0.18 + (lit ? 0.24 : 0) + Math.sin(t * 2) * 0.03;
  ctx.fillStyle = "#0d1615";
  ctx.beginPath();
  ctx.moveTo(x - 52, GROUND_Y + 40);
  ctx.lineTo(x - 34, 602);
  ctx.lineTo(x + 28, 596);
  ctx.lineTo(x + 46, GROUND_Y + 40);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#131e1c";
  ctx.fillRect(x - 9, 546, 18, 56);
  if (lit) {
    const g = ctx.createRadialGradient(x, 526, 0, x, 526, 96);
    g.addColorStop(0, `rgba(255,214,150,${halo + 0.3})`);
    g.addColorStop(0.5, `rgba(255,196,120,${halo * 0.5})`);
    g.addColorStop(1, "rgba(255,180,100,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, 526, 96, 0, TAU5);
    ctx.fill();
  }
  ctx.fillStyle = "#182321";
  ctx.fillRect(x - 18, 512, 36, 34);
  ctx.fillStyle = lit ? "rgba(255,220,158,0.9)" : "rgba(126,138,128,0.16)";
  ctx.fillRect(x - 11, 518, 22, 22);
  ctx.fillStyle = "#0f1716";
  ctx.beginPath();
  ctx.moveTo(x - 24, 512);
  ctx.lineTo(x, 496);
  ctx.lineTo(x + 24, 512);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
function drawSheathEgg(x, t, lit) {
  ctx.save();
  ctx.translate(x, GROUND_Y + 8);
  ctx.rotate(-0.07 + Math.sin(t * 0.8) * 0.01);
  const g = ctx.createLinearGradient(-8, 0, 8, 0);
  g.addColorStop(0, "#0f1918");
  g.addColorStop(0.5, "#26332f");
  g.addColorStop(1, "#0b1413");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-7, 4);
  ctx.lineTo(-6.5, -88);
  ctx.lineTo(6.5, -92);
  ctx.lineTo(7.5, 4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = lit ? "rgba(246,219,160,0.92)" : "rgba(214,188,132,0.55)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-6.5, -86);
  ctx.lineTo(6.5, -90);
  ctx.stroke();
  ctx.strokeStyle = "rgba(214,188,132,0.4)";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-7, -40);
  ctx.lineTo(7, -43);
  ctx.stroke();
  ctx.strokeStyle = "rgba(186,78,68,0.72)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(6, -88);
  ctx.bezierCurveTo(16 + Math.sin(t * 1.4) * 4, -76, 12, -62, 18, -52);
  ctx.stroke();
  ctx.restore();
}
function drawQinEgg(x, t, lit) {
  ctx.save();
  const base = GROUND_Y + 10;
  ctx.fillStyle = "#0b1312";
  ctx.beginPath();
  ctx.ellipse(x + 4, base, 96, 26, 0, 0, TAU5);
  ctx.fill();
  ctx.fillStyle = "#121c1a";
  ctx.beginPath();
  ctx.ellipse(x, base - 7, 76, 20, 0, 0, TAU5);
  ctx.fill();
  if (lit) {
    const glow = ctx.createRadialGradient(x, base - 24, 4, x, base - 24, 90);
    glow.addColorStop(0, "rgba(255,222,164,0.16)");
    glow.addColorStop(1, "rgba(255,212,150,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, base - 24, 90, 0, TAU5);
    ctx.fill();
  }
  ctx.save();
  ctx.translate(x, base - 18);
  ctx.rotate(-0.03 + Math.sin(t * 0.7) * 6e-3);
  const g = ctx.createLinearGradient(0, -10, 0, 10);
  g.addColorStop(0, "#3d2c23");
  g.addColorStop(1, "#181110");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-54, -9);
  ctx.quadraticCurveTo(-60, 0, -54, 9);
  ctx.lineTo(54, 9);
  ctx.quadraticCurveTo(60, 0, 54, -9);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(211,178,128,0.3)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-54, -9);
  ctx.quadraticCurveTo(-60, 0, -54, 9);
  ctx.stroke();
  for (let i = 0; i < 7; i++) {
    const y = -5.4 + i * 1.9;
    ctx.strokeStyle = i === 3 ? "rgba(205,190,158,0.22)" : "rgba(240,226,192,0.55)";
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(-46, y);
    ctx.lineTo(i === 3 ? 6 : 46, y);
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(240,226,192,0.35)";
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(6, -0.1);
  ctx.quadraticCurveTo(12, 8, 8, 14 + Math.sin(t * 1.2) * 2);
  ctx.stroke();
  ctx.restore();
  ctx.restore();
}
function drawGourdEgg(x, t, lit) {
  ctx.save();
  const sway = Math.sin(t * 0.9) * 0.06;
  const baseY = 188;
  ctx.strokeStyle = "#0a1110";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x - 150, 96);
  ctx.bezierCurveTo(x - 90, 150, x - 20, 158, x + 54, baseY - 4);
  ctx.stroke();
  ctx.strokeStyle = "#101917";
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 9; i++) {
    const u = i / 8;
    const px = x - 150 + u * 204;
    const py = 96 + u * 88 + Math.sin(u * 3) * 10;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px - 16 - i % 3 * 6, py + 18 + i % 2 * 8);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px + 12 + i % 2 * 8, py + 22 + i % 3 * 6);
    ctx.stroke();
  }
  ctx.save();
  ctx.translate(x + 42, baseY + 24);
  ctx.rotate(sway);
  if (lit) {
    const glow = ctx.createRadialGradient(0, 6, 2, 0, 6, 76);
    glow.addColorStop(0, "rgba(255,220,158,0.2)");
    glow.addColorStop(1, "rgba(255,210,150,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 6, 76, 0, TAU5);
    ctx.fill();
  }
  ctx.strokeStyle = "rgba(200,182,142,0.55)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(0, -30);
  ctx.lineTo(0, -16);
  ctx.stroke();
  const g = ctx.createLinearGradient(-9, -14, 9, 16);
  g.addColorStop(0, "#d8b878");
  g.addColorStop(0.55, "#a8813f");
  g.addColorStop(1, "#6d5128");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, -6, 7.2, 9.4, 0, 0, TAU5);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, 8, 10.4, 12.6, 0, 0, TAU5);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,244,208,0.5)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-4, -11);
  ctx.quadraticCurveTo(-7, -5, -4, 0);
  ctx.stroke();
  ctx.fillStyle = "#4a3924";
  ctx.fillRect(-2.6, -18, 5.2, 4);
  ctx.restore();
  ctx.restore();
}
function drawNoteEgg(x, t, lit) {
  ctx.save();
  const bob = Math.sin(t * 1.2) * 6;
  ctx.translate(x, 300 + bob);
  ctx.rotate(Math.sin(t * 0.9) * 0.12);
  if (lit) {
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 66);
    glow.addColorStop(0, "rgba(255,232,184,0.24)");
    glow.addColorStop(1, "rgba(255,220,160,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 66, 0, TAU5);
    ctx.fill();
  }
  ctx.fillStyle = "rgba(242,234,211,0.92)";
  ctx.beginPath();
  ctx.moveTo(-15, -18);
  ctx.quadraticCurveTo(2, -22, 15, -14);
  ctx.lineTo(13, 17);
  ctx.quadraticCurveTo(-2, 21, -14, 14);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(92,80,62,0.22)";
  ctx.lineWidth = 0.7;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(-8, -7 + i * 7);
    ctx.lineTo(9, -9 + i * 7);
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(184,80,68,0.6)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(14, 12);
  ctx.bezierCurveTo(28 + Math.sin(t * 1.5) * 4, 22, 22, 36, 34, 44);
  ctx.stroke();
  ctx.restore();
}
function render() {
  const dpr = view.dpr;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = "#06090d";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(dpr * view.scale, 0, 0, dpr * view.scale, view.ox * dpr, view.oy * dpr);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  ctx.clip();
  world.draw(ctx, scroll);
  drawEggs(world.t);
  wake.drawRibbon(ctx);
  field.draw(ctx);
  drawRider(ctx, flight, world.t);
  wake.drawPetals(ctx);
  world.drawBlades(ctx, scroll);
  world.drawGrade(ctx);
  world.drawGrain(ctx);
  ctx.restore();
}
function setText(el, v) {
  if (el && el.textContent !== v) el.textContent = v;
}
function updateHud() {
  if (mode !== "fly" && mode !== "pause") return;
  setText(mileEl, String(Math.floor(scroll / MILE)));
  setText(petalEl, String(petals));
  setText(eggCountEl, String(foundEver));
  if (calm) {
    setText(timeK, "风");
    setText(timeEl, "闲");
    setText(timeUnit, "");
  } else {
    setText(timeK, "余息");
    setText(timeEl, String(Math.max(0, Math.ceil(RUN_SECONDS - elapsed))));
    setText(timeUnit, "息");
  }
  const p = flight.dashReady;
  dashFill.style.transform = `scaleX(${clamp4(p, 0, 1).toFixed(3)})`;
  dashBox.classList.toggle("ready", p >= 1);
}
function updateMute() {
  muteEl.textContent = isMuted() ? "风 · 静" : "风 · 鸣";
  muteEl.classList.toggle("off", isMuted());
}
var last = performance.now();
function loop(now) {
  let dt = (now - last) / 1e3;
  last = now;
  if (!Number.isFinite(dt) || dt < 0) dt = 0;
  dt = Math.min(dt, 0.05);
  if (journalOpen) {
  } else if (mode === "fly") updateFly(dt);
  else if (mode === "start") updateDemo(dt);
  else if (mode === "end") {
    scroll += 48 * dt;
    world.update(dt, scroll, 48);
    wake.update(dt, { x: flight.x, y: flight.y, speed: 48, low: 0.1, dash: false });
  }
  render();
  if (mode === "fly" || mode === "pause") updateHud();
  fpsAcc += dt;
  fpsN += 1;
  if (fpsAcc > 2.2) {
    const fps = fpsN / fpsAcc;
    if (fps < 46 && dprCap > 1) {
      dprCap = Math.max(1, dprCap - 0.5);
      applyCanvasSize();
    }
    fpsAcc = 0;
    fpsN = 0;
  }
  requestAnimationFrame(loop);
}
applyCanvasSize();
updateMute();
flight.y = flight.target = 372;
var bootSave = readSave();
foundEver = bootSave.eggs.length;
startEggs.textContent = `${foundEver}/${EGGS.length}`;
if (bootSave.best > 0) {
  startBest.textContent = `最好的一趟：${bootSave.best} 里 · 花瓣 ${bootSave.bestPetals} · 遇见过 ${foundEver}/${EGGS.length}`;
} else {
  startBest.textContent = "第一次来。风不认人，也不赶人。";
}
requestAnimationFrame(loop);
if (new URLSearchParams(location.search).has("debug")) {
  window.__petal = {
    start: (calmRun = false) => startRun(calmRun),
    finish,
    egg: (id) => {
      const e = EGGS.find((x) => x.id === id);
      if (e && !seenEggs.has(e.id)) showEgg(e);
    },
    fly: (sec) => {
      const step = 1 / 60;
      for (let i = 0; i < sec * 60 && mode === "fly"; i++) updateFly(step);
    },
    warp: (li) => {
      scroll = Math.max(0, li * MILE - 620);
    },
    state: () => ({
      mode,
      calm,
      journalOpen,
      scroll,
      petals,
      eggsFound,
      elapsed,
      mile: Math.floor(scroll / MILE),
      alt: flight.alt,
      dash: flight.dash,
      cd: flight.cd
    }),
    setMuted: (v) => {
      setMuted(v);
      updateMute();
    }
  };
}
