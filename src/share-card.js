/* 灵墟 · 结局分享卡（W7-F4）
 * ------------------------------------------------------------------
 * 一生一图：把这一世最该被记住的几个数排成一页——
 * 第 N 世 / 享年 / 境界 / 命格 / 结局 / 一句判词 / 因果账笔数 / 最难忘的一张卡。
 * 三套版式（碑帖 / 命簿 / 山门）共用同一份 model；画面全部在 Canvas 上画，
 * 不读网络、不读玩家个人信息，只在浏览器本机生成 PNG。
 *
 * 本文件刻意不 import life.js / codex.js：标题页按钮点开时才动态 import 模型层，
 * 不把主游戏的数据包塞进标题页首屏。
 */

export const SHARE_CARD_FONT = '"Lingxu Serif","Noto Serif SC","Songti SC","STSong","SimSun",serif';

export const SHARE_CARD_SIZES = [
  { id: 'tall', label: '1080×1440', width: 1080, height: 1440 },
  { id: 'story', label: '1080×1920', width: 1080, height: 1920 },
  { id: 'card', label: '1080×1350', width: 1080, height: 1350 },
];

export const SHARE_CARD_LAYOUTS = [
  { id: 'stele', name: '碑帖', hint: '居中题字，结局印章压在上方' },
  { id: 'ledger', name: '命簿', hint: '一行一项，像从命簿上撕下来的一页' },
  { id: 'gate', name: '山门', hint: '大字年龄 + 山门剪影，偏现代海报' },
];

export const SHARE_CARD_BOUNDARY_NOTE = '只在本机生成，不上传任何存档或个人信息。';

function normalizeLayout(layout) {
  const id = String(layout || 'stele');
  return SHARE_CARD_LAYOUTS.some((x) => x.id === id) ? id : 'stele';
}

function normalizeSize(opts = {}) {
  if (opts.width && opts.height) return { width: Number(opts.width), height: Number(opts.height) };
  const key = String(opts.size || opts.preset || 'tall');
  const byId = SHARE_CARD_SIZES.find((s) => s.id === key || `${s.width}x${s.height}` === key || String(s.height) === key);
  if (byId) return { width: byId.width, height: byId.height };
  return { width: 1080, height: 1440 };
}

function safeModel(model) {
  const m = model || {};
  const ending = m.ending || {};
  const led = m.ledger || {};
  const mem = m.memorable || {};
  return {
    brand: m.brand || '灵墟',
    lifeNo: Math.max(1, Math.round(Number(m.lifeNo) || 1)),
    age: Math.max(0, Math.round(Number(m.age) || 0)),
    realm: m.realm || '—',
    fate: m.fate || '未择命格',
    endingTitle: ending.title || '—',
    endingKey: ending.key || '',
    verdict: ending.verdict || '',
    ledgerTotal: Math.max(0, Math.round(Number(led.total) || 0)),
    ledgerDone: Math.max(0, Math.round(Number(led.done) || 0)),
    ledgerActive: Math.max(0, Math.round(Number(led.active) || 0)),
    ledgerLost: Math.max(0, Math.round(Number(led.lost) || 0)),
    memorableTitle: mem.title || '—',
    memorableOption: mem.option || '',
    memorableYear: Math.max(0, Math.round(Number(mem.year) || 0)),
    note: m.note || '本机生成 · 不外传',
  };
}

/** 分享文案：只列事实，不写排比和总结句。 */
export function shareCopyText(model) {
  const m = safeModel(model);
  const lines = [
    `灵墟 · 第 ${m.lifeNo} 世`,
    `享年 ${m.age} 岁 · ${m.realm}`,
    `结局「${m.endingTitle}」 · 命格「${m.fate}」`,
    `因果账 ${m.ledgerTotal} 笔`,
    `最难忘的一张卡：《${m.memorableTitle}》`,
  ];
  if (m.verdict) lines.push(`判词：${m.verdict}`);
  return lines.join('\n');
}

/* ------------------------------ 绘制工具 ------------------------------ */

function setFont(ctx, size, weight = 400) {
  ctx.font = `${weight} ${size}px ${SHARE_CARD_FONT}`;
}

function rngOf(seed) {
  let a = (Number(seed) || 0x9e3779b9) >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function wrapText(ctx, text, maxWidth) {
  const s = String(text == null ? '' : text);
  if (!s) return [];
  const out = [];
  for (const para of s.split('\n')) {
    let line = '';
    for (const ch of para) {
      const test = line + ch;
      if (line && ctx.measureText(test).width > maxWidth) {
        out.push(line);
        line = ch;
      } else line = test;
    }
    if (line) out.push(line);
  }
  return out;
}

function fitLines(ctx, text, maxWidth, maxLines, startSize, minSize = 16, weight = 400) {
  let size = startSize;
  let lines = [];
  while (size >= minSize) {
    setFont(ctx, size, weight);
    lines = wrapText(ctx, text, maxWidth);
    if (lines.length <= maxLines) return { size, lines };
    size -= 2;
  }
  setFont(ctx, minSize, weight);
  lines = wrapText(ctx, text, maxWidth).slice(0, maxLines);
  if (lines.length === maxLines && lines.length) {
    let last = lines[maxLines - 1];
    while (last.length > 1 && ctx.measureText(`${last}…`).width > maxWidth) last = last.slice(0, -1);
    lines[maxLines - 1] = `${last}…`;
  }
  return { size: minSize, lines };
}

function drawSpaced(ctx, text, cx, y, spacing = 8, align = 'center') {
  const chars = [...String(text || '')];
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const total = widths.reduce((a, b) => a + b, 0) + Math.max(0, chars.length - 1) * spacing;
  let x = align === 'center' ? cx - total / 2 : align === 'right' ? cx - total : cx;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  chars.forEach((ch, i) => {
    ctx.fillText(ch, x, y);
    x += widths[i] + spacing;
  });
  return total;
}

function drawCenteredText(ctx, text, cx, y, opts = {}) {
  const {
    size = 32, minSize = 16, color = '#f2e6c9', maxWidth = 860,
    maxLines = 3, lineHeight = 1.45, weight = 400, alpha = 1,
  } = opts;
  const fit = fitLines(ctx, text, maxWidth, maxLines, size, minSize, weight);
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = color;
  setFont(ctx, fit.size, weight);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  const lh = fit.size * lineHeight;
  fit.lines.forEach((ln, i) => ctx.fillText(ln, cx, y + i * lh));
  ctx.restore();
  return fit.lines.length * lh;
}

function drawLeftText(ctx, text, x, y, opts = {}) {
  const {
    size = 32, minSize = 16, color = '#f2e6c9', maxWidth = 600,
    maxLines = 2, lineHeight = 1.35, weight = 400, alpha = 1,
  } = opts;
  const fit = fitLines(ctx, text, maxWidth, maxLines, size, minSize, weight);
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = color;
  setFont(ctx, fit.size, weight);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  const lh = fit.size * lineHeight;
  fit.lines.forEach((ln, i) => ctx.fillText(ln, x, y + i * lh));
  ctx.restore();
  return fit.lines.length * lh;
}

function drawPaperGrain(ctx, W, H, seed, strength = 0.05) {
  const rnd = rngOf(seed);
  ctx.save();
  for (let i = 0; i < 1500; i += 1) {
    const x = rnd() * W;
    const y = rnd() * H;
    const a = rnd() * strength;
    const len = 1 + rnd() * 4;
    ctx.strokeStyle = rnd() > 0.5 ? `rgba(255,244,220,${a})` : `rgba(0,0,0,${a * 1.4})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y + (rnd() - 0.5) * 1.5);
    ctx.stroke();
  }
  ctx.restore();
}

function drawFrame(ctx, W, H, color, inset = 42) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(inset, inset, W - inset * 2, H - inset * 2);
  ctx.globalAlpha *= 0.45;
  ctx.lineWidth = 1;
  ctx.strokeRect(inset + 9, inset + 9, W - (inset + 9) * 2, H - (inset + 9) * 2);
  // 四角回纹
  const c = 26;
  ctx.globalAlpha = 0.8;
  ctx.lineWidth = 1.5;
  for (const [x, y, sx, sy] of [[inset, inset, 1, 1], [W - inset, inset, -1, 1], [inset, H - inset, 1, -1], [W - inset, H - inset, -1, -1]]) {
    ctx.beginPath();
    ctx.moveTo(x + sx * c, y);
    ctx.lineTo(x, y);
    ctx.lineTo(x, y + sy * c);
    ctx.moveTo(x + sx * 13, y + sy * 7);
    ctx.lineTo(x + sx * 7, y + sy * 7);
    ctx.lineTo(x + sx * 7, y + sy * 13);
    ctx.stroke();
  }
  ctx.restore();
}

/** 山门剪影：远山 + 三间牌坊 + 云阶 + 两盏灯。全部用路径画，不依赖外部图。 */
function drawGateSilhouette(ctx, cx, baseY, width, height, color, lantern, alpha = 0.55) {
  ctx.save();
  const w = width;
  const h = height;
  const left = cx - w / 2;
  const bottom = baseY;

  // 底部一层雾，让剪影在深色背景上读得出来
  const mist = ctx.createLinearGradient(0, bottom - h * 1.15, 0, bottom);
  mist.addColorStop(0, 'rgba(206,224,216,0)');
  mist.addColorStop(0.55, 'rgba(206,224,216,.08)');
  mist.addColorStop(1, 'rgba(206,224,216,.16)');
  ctx.fillStyle = mist;
  ctx.fillRect(left - w * 0.12, bottom - h * 1.15, w * 1.24, h * 1.15);

  // 远山两层
  ctx.save();
  ctx.globalAlpha *= 0.18;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(left - w * 0.08, bottom);
  ctx.lineTo(left + w * 0.02, bottom - h * 0.44);
  ctx.lineTo(left + w * 0.14, bottom - h * 0.30);
  ctx.lineTo(left + w * 0.26, bottom - h * 0.58);
  ctx.lineTo(left + w * 0.40, bottom - h * 0.34);
  ctx.lineTo(left + w * 0.54, bottom - h * 0.66);
  ctx.lineTo(left + w * 0.68, bottom - h * 0.40);
  ctx.lineTo(left + w * 0.82, bottom - h * 0.58);
  ctx.lineTo(left + w * 0.95, bottom - h * 0.32);
  ctx.lineTo(left + w * 1.08, bottom);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha /= 0.18;
  ctx.restore();

  // 云带（压在远山和牌坊之间）
  ctx.save();
  ctx.globalAlpha *= 0.22;
  ctx.fillStyle = '#dfe8e2';
  for (let i = 0; i < 3; i += 1) {
    const yy = bottom - h * (0.22 + i * 0.11);
    ctx.beginPath();
    ctx.ellipse(cx + (i % 2 ? -w * 0.14 : w * 0.12), yy, w * (0.36 - i * 0.03), h * 0.026, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 主体剪影：石阶 + 三间牌坊
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = color;

  // 云阶：自下而上四级，越往上越窄
  const stepW = w * 0.62;
  for (let i = 0; i < 4; i += 1) {
    const sw = stepW * (1 - i * 0.12);
    const sh = h * 0.028;
    const sy = bottom - i * sh;
    ctx.fillRect(cx - sw / 2, sy - sh, sw, sh);
  }
  const stepsTop = bottom - h * 0.112;
  // 台基
  ctx.fillRect(cx - w * 0.34, stepsTop - h * 0.03, w * 0.68, h * 0.03);

  const baseY2 = stepsTop - h * 0.03;
  const pillarH = h * 0.44;
  const pillarW = w * 0.028;
  const xs = [cx - w * 0.28, cx - w * 0.095, cx + w * 0.095, cx + w * 0.28];
  xs.forEach((x, i) => {
    const pw = i === 0 || i === 3 ? pillarW * 1.25 : pillarW;
    ctx.fillRect(x - pw / 2, baseY2 - pillarH, pw, pillarH);
    // 柱础
    ctx.fillRect(x - pw * 0.9, baseY2 - h * 0.022, pw * 1.8, h * 0.022);
  });

  // 横梁：明间高、次间低
  const beamY = baseY2 - pillarH;
  ctx.fillRect(cx - w * 0.32, beamY - h * 0.052, w * 0.64, h * 0.052);
  ctx.fillRect(cx - w * 0.25, beamY + pillarH * 0.16, w * 0.5, h * 0.026);

  // 主屋顶（飞檐）
  const roofY = beamY - h * 0.052;
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.38, roofY);
  ctx.quadraticCurveTo(cx - w * 0.28, roofY - h * 0.045, cx - w * 0.2, roofY - h * 0.082);
  ctx.quadraticCurveTo(cx, roofY - h * 0.118, cx + w * 0.2, roofY - h * 0.082);
  ctx.quadraticCurveTo(cx + w * 0.28, roofY - h * 0.045, cx + w * 0.38, roofY);
  ctx.closePath();
  ctx.fill();

  // 中门匾额
  ctx.fillRect(cx - w * 0.06, roofY + h * 0.012, w * 0.12, h * 0.045);

  // 两盏灯：挂在次间檐下
  if (lantern) {
    ctx.save();
    ctx.globalAlpha *= 0.9;
    ctx.fillStyle = lantern;
    ctx.shadowColor = lantern;
    ctx.shadowBlur = 20;
    for (const lx of [cx - w * 0.22, cx + w * 0.22]) {
      const ly = beamY + h * 0.03;
      ctx.beginPath();
      ctx.arc(lx, ly, Math.max(3, h * 0.014), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();
  ctx.restore();
}

function drawSeal(ctx, x, y, size, char, palette) {
  ctx.save();
  ctx.fillStyle = palette.sealBg;
  ctx.strokeStyle = palette.cinnabar;
  ctx.lineWidth = Math.max(2, size * 0.022);
  const r = size * 0.08;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, size, size, r);
  else ctx.rect(x, y, size, size);
  ctx.fill();
  ctx.stroke();
  ctx.globalAlpha *= 0.55;
  ctx.lineWidth = 1;
  ctx.strokeRect(x + size * 0.07, y + size * 0.07, size * 0.86, size * 0.86);
  ctx.restore();
  const ch = String(char || '').slice(0, 1) || '终';
  ctx.save();
  ctx.fillStyle = palette.cinnabarHi || palette.cinnabar;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  setFont(ctx, size * 0.58, 500);
  ctx.fillText(ch, x + size / 2, y + size / 2 + size * 0.01);
  ctx.restore();
}

function paintBase(ctx, W, H, palette) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, palette.bg0);
  g.addColorStop(0.55, palette.bg1);
  g.addColorStop(1, palette.bg2);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W * 0.5, H * 0.22, 30, W * 0.5, H * 0.22, W * 0.85);
  glow.addColorStop(0, palette.glow0);
  glow.addColorStop(1, palette.glow1);
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
  // 暗角
  const vg = ctx.createRadialGradient(W * 0.5, H * 0.48, W * 0.25, W * 0.5, H * 0.48, Math.max(W, H) * 0.75);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(0,0,0,0.52)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);
}

const PALETTES = {
  stele: {
    bg0: '#0b1619', bg1: '#12282c', bg2: '#071013',
    glow0: 'rgba(201,168,106,.16)', glow1: 'rgba(201,168,106,0)',
    ink: '#f4ead2', inkDim: 'rgba(232,214,180,.66)', gold: '#e8c98a', goldDim: 'rgba(232,201,138,.62)',
    line: 'rgba(232,201,138,.32)', cinnabar: '#c9554a', cinnabarHi: '#e06b5d', sealBg: 'rgba(178,59,50,.10)',
    gate: '#c9d6ce', lantern: '#f0c98a', frame: 'rgba(232,201,138,.34)',
  },
  ledger: {
    bg0: '#1d1711', bg1: '#17120d', bg2: '#0d0a07',
    glow0: 'rgba(232,201,138,.10)', glow1: 'rgba(232,201,138,0)',
    ink: '#f2e6c9', inkDim: 'rgba(226,211,180,.62)', gold: '#e8c98a', goldDim: 'rgba(232,201,138,.58)',
    line: 'rgba(232,201,138,.24)', cinnabar: '#c9554a', cinnabarHi: '#e06b5d', sealBg: 'rgba(178,59,50,.10)',
    gate: '#d8c9a8', lantern: '#f0c98a', frame: 'rgba(232,201,138,.26)',
  },
  gate: {
    bg0: '#07111c', bg1: '#0e2130', bg2: '#050a11',
    glow0: 'rgba(143,184,168,.18)', glow1: 'rgba(143,184,168,0)',
    ink: '#eef0e6', inkDim: 'rgba(210,220,208,.62)', gold: '#e8c98a', goldDim: 'rgba(232,201,138,.62)',
    line: 'rgba(232,201,138,.28)', cinnabar: '#c9554a', cinnabarHi: '#e06b5d', sealBg: 'rgba(178,59,50,.10)',
    gate: '#c9d6ce', lantern: '#f0c98a', frame: 'rgba(232,201,138,.28)',
  },
};

/* ------------------------------ 三套版式 ------------------------------ */

function drawStele(ctx, W, H, m, p) {
  paintBase(ctx, W, H, p);
  drawPaperGrain(ctx, W, H, 0x51e1e + m.lifeNo * 97, 0.045);
  // 底部山门
  const gateH = H >= 1700 ? 400 : 280;
  drawGateSilhouette(ctx, W / 2, H - 78, 900, gateH, p.gate, p.lantern, 0.24);
  drawFrame(ctx, W, H, p.frame, 42);

  ctx.fillStyle = p.gold;
  setFont(ctx, 28, 400);
  drawSpaced(ctx, '灵 墟', W / 2, 106, 10);
  ctx.fillStyle = p.goldDim;
  setFont(ctx, 23, 400);
  drawSpaced(ctx, `第 ${m.lifeNo} 世`, W / 2, 156, 6);

  ctx.fillStyle = p.goldDim;
  setFont(ctx, 20, 400);
  drawSpaced(ctx, '结 局', W / 2, 224, 8);

  const sealSize = H >= 1700 ? 210 : 188;
  const sealY = H >= 1700 ? 250 : 246;
  drawSeal(ctx, W / 2 - sealSize / 2, sealY, sealSize, m.endingTitle, p);

  ctx.fillStyle = p.gold;
  setFont(ctx, 34, 400);
  drawSpaced(ctx, `结局「${m.endingTitle}」`, W / 2, sealY + sealSize + 62, 4);

  let y = sealY + sealSize + 104;
  if (m.verdict) {
    const h = drawCenteredText(ctx, m.verdict, W / 2, y, {
      size: 34, minSize: 24, color: p.ink, maxWidth: 820, maxLines: 3, lineHeight: 1.5,
    });
    y += h + 34;
  }
  ctx.strokeStyle = p.line;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(180, y);
  ctx.lineTo(W - 180, y);
  ctx.stroke();
  y += 42;

  // 四格：享年 / 境界 / 命格 / 因果账
  const stats = [
    ['享年', `${m.age} 岁`],
    ['境界', m.realm],
    ['命格', m.fate],
    ['因果账', `${m.ledgerTotal} 笔`],
  ];
  const colX = [W * 0.29, W * 0.71];
  const rowGap = H >= 1700 ? 132 : 108;
  stats.forEach(([k, v], i) => {
    const cx = colX[i % 2];
    const yy = y + Math.floor(i / 2) * rowGap;
    ctx.fillStyle = p.goldDim;
    setFont(ctx, 20, 400);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    drawSpaced(ctx, k, cx, yy, 4);
    ctx.fillStyle = p.gold;
    setFont(ctx, 40, 400);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(v, cx, yy + 30);
  });
  y += rowGap * 2 + 12;

  // 最难忘的一张卡
  const memTop = Math.min(y + 18, H - gateH - 170);
  ctx.fillStyle = p.goldDim;
  setFont(ctx, 19, 400);
  drawSpaced(ctx, '最 难 忘 的 一 张 卡', W / 2, memTop, 4);
  const memH = drawCenteredText(ctx, `《${m.memorableTitle}》`, W / 2, memTop + 34, {
    size: 31, minSize: 22, color: p.gold, maxWidth: 780, maxLines: 2, lineHeight: 1.35,
  });
  if (m.memorableOption) {
    const meta = `${m.memorableYear ? `${m.memorableYear} 岁 · ` : ''}你选了「${m.memorableOption}」`;
    drawCenteredText(ctx, meta, W / 2, memTop + 34 + memH + 6, {
      size: 20, minSize: 16, color: p.inkDim, maxWidth: 780, maxLines: 1, lineHeight: 1.3,
    });
  }

  ctx.save();
  ctx.fillStyle = p.inkDim;
  ctx.globalAlpha = 0.68;
  ctx.shadowColor = 'rgba(0,0,0,.85)';
  ctx.shadowBlur = 8;
  setFont(ctx, 16, 400);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  ctx.fillText(`灵墟 · ${m.note}`, W / 2, H - 16);
  ctx.restore();
}

function drawLedger(ctx, W, H, m, p) {
  paintBase(ctx, W, H, p);
  drawPaperGrain(ctx, W, H, 0x1ed6e2 + m.lifeNo * 131, 0.055);
  // 命簿横线
  ctx.save();
  ctx.strokeStyle = 'rgba(232,201,138,.055)';
  ctx.lineWidth = 1;
  for (let yy = 160; yy < H - 120; yy += 42) {
    ctx.beginPath();
    ctx.moveTo(96, yy);
    ctx.lineTo(W - 96, yy);
    ctx.stroke();
  }
  ctx.restore();
  drawFrame(ctx, W, H, p.frame, 42);
  // 左侧竖线
  ctx.strokeStyle = 'rgba(232,201,138,.34)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(138, 112);
  ctx.lineTo(138, H - 120);
  ctx.stroke();

  // 山门水印
  drawGateSilhouette(ctx, W * 0.72, H - 84, 700, H >= 1700 ? 420 : 320, p.gate, null, 0.07);

  // 页眉
  ctx.fillStyle = p.gold;
  setFont(ctx, 33, 400);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  drawSpaced(ctx, '灵墟 · 命簿', 166, 126, 4, 'left');
  ctx.fillStyle = p.goldDim;
  setFont(ctx, 22, 400);
  ctx.textAlign = 'right';
  ctx.fillText(`第 ${m.lifeNo} 世`, W - 92, 124);
  ctx.strokeStyle = p.line;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(166, 154);
  ctx.lineTo(W - 92, 154);
  ctx.stroke();

  // 结局区
  const sealSize = H >= 1700 ? 168 : 148;
  drawSeal(ctx, W - 92 - sealSize, 196, sealSize, m.endingTitle, p);
  ctx.fillStyle = p.goldDim;
  setFont(ctx, 19, 400);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  drawSpaced(ctx, '结 局', 170, 198, 4, 'left');
  ctx.fillStyle = p.gold;
  setFont(ctx, H >= 1700 ? 92 : 82, 400);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(m.endingTitle, 166, 228);

  let y = 228 + (H >= 1700 ? 110 : 98);
  if (m.verdict) {
    const h = drawLeftText(ctx, m.verdict, 170, y, {
      size: 29, minSize: 21, color: p.ink, maxWidth: W - 170 - 250, maxLines: 3, lineHeight: 1.5,
    });
    y += h + 26;
  } else {
    y += 8;
  }
  ctx.strokeStyle = p.line;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(166, y);
  ctx.lineTo(W - 92, y);
  ctx.stroke();

  // 账目行
  const rows = [
    ['享年', `${m.age} 岁`],
    ['境界', m.realm],
    ['命格', m.fate],
    ['因果账', `${m.ledgerTotal} 笔`],
    ['最难忘的一张卡', m.memorableTitle],
  ];
  const rowsTop = y + 22;
  const footerY = H - 128;
  const rowH = Math.max(84, (footerY - rowsTop) / rows.length);
  rows.forEach(([k, v], i) => {
    const yy = rowsTop + i * rowH;
    ctx.fillStyle = p.goldDim;
    setFont(ctx, 22, 400);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    drawSpaced(ctx, k, 172, yy + 8, 3, 'left');
    const isMem = i === rows.length - 1;
    drawLeftText(ctx, v, 382, yy + (isMem ? 2 : 0), {
      size: isMem ? 32 : 38,
      minSize: isMem ? 22 : 28,
      color: p.gold,
      maxWidth: W - 382 - 108,
      maxLines: isMem ? 2 : 1,
      lineHeight: 1.3,
    });
    ctx.strokeStyle = 'rgba(232,201,138,.17)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(166, yy + rowH - 12);
    ctx.lineTo(W - 92, yy + rowH - 12);
    ctx.stroke();
  });

  ctx.save();
  ctx.fillStyle = p.inkDim;
  ctx.globalAlpha = 0.68;
  ctx.shadowColor = 'rgba(0,0,0,.85)';
  ctx.shadowBlur = 8;
  setFont(ctx, 16, 400);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'bottom';
  ctx.fillText(`灵墟 · ${m.note}`, 166, H - 16);
  ctx.restore();
}

function drawGateLayout(ctx, W, H, m, p) {
  paintBase(ctx, W, H, p);
  drawPaperGrain(ctx, W, H, 0x6a7e + m.lifeNo * 173, 0.045);
  // 月轮/雾光
  const moon = ctx.createRadialGradient(W * 0.78, H * 0.16, 10, W * 0.78, H * 0.16, W * 0.34);
  moon.addColorStop(0, 'rgba(240,222,180,.24)');
  moon.addColorStop(1, 'rgba(240,222,180,0)');
  ctx.fillStyle = moon;
  ctx.fillRect(0, 0, W, H);
  // 底部山门
  const gateH = H >= 1700 ? 580 : 430;
  drawGateSilhouette(ctx, W * 0.5, H - 64, 1020, gateH, p.gate, p.lantern, 0.32);
  drawFrame(ctx, W, H, p.frame, 42);

  // 页眉
  ctx.fillStyle = p.gold;
  setFont(ctx, 28, 400);
  drawSpaced(ctx, '灵 墟', 96, 106, 8, 'left');
  ctx.fillStyle = p.goldDim;
  setFont(ctx, 22, 400);
  ctx.textAlign = 'right';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(`第 ${m.lifeNo} 世`, W - 96, 104);

  // 右侧结局印
  const sealSize = H >= 1700 ? 150 : 132;
  drawSeal(ctx, W - 96 - sealSize, 146, sealSize, m.endingTitle, p);

  // 大字：年龄
  const heroY = H >= 1700 ? 250 : 208;
  ctx.fillStyle = p.gold;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  setFont(ctx, H >= 1700 ? 190 : 164, 400);
  ctx.fillText(String(m.age), 92, heroY);
  const ageW = ctx.measureText(String(m.age)).width;
  ctx.fillStyle = p.inkDim;
  setFont(ctx, 38, 400);
  ctx.fillText('岁', 92 + ageW + 14, heroY + (H >= 1700 ? 130 : 110));

  // 境界 + 结局
  const metaY = heroY + (H >= 1700 ? 214 : 184);
  ctx.fillStyle = p.ink;
  setFont(ctx, 44, 400);
  ctx.fillText(m.realm, 96, metaY);
  ctx.fillStyle = p.goldDim;
  setFont(ctx, 24, 400);
  ctx.fillText('境 界', 96, metaY + 56);
  ctx.fillStyle = p.gold;
  setFont(ctx, 34, 400);
  ctx.fillText(`结局「${m.endingTitle}」`, 96, metaY + 104);

  // 判词
  let y = metaY + 162;
  if (m.verdict) {
    const h = drawLeftText(ctx, m.verdict, 96, y, {
      size: 31, minSize: 22, color: p.ink, maxWidth: W - 192, maxLines: 3, lineHeight: 1.5,
    });
    y += h + 28;
  }
  ctx.strokeStyle = p.line;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(96, y);
  ctx.lineTo(W - 96, y);
  ctx.stroke();
  y += 32;

  // 三栏：命格 / 因果账 / 最难忘
  const bandTop = Math.min(y + 4, H - gateH - 60);
  const cells = [
    ['命格', m.fate],
    ['因果账', `${m.ledgerTotal} 笔`],
    ['最难忘的一张卡', `《${m.memorableTitle}》`],
  ];
  const cellX = [96, 386, 654];
  const cellW = [250, 230, W - 96 - 654];
  cells.forEach(([k, v], i) => {
    ctx.fillStyle = p.goldDim;
    setFont(ctx, 19, 400);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    drawSpaced(ctx, k, cellX[i], bandTop, 3, 'left');
    drawLeftText(ctx, v, cellX[i], bandTop + 32, {
      size: i === 2 ? 27 : 34,
      minSize: 20,
      color: p.gold,
      maxWidth: cellW[i] - 14,
      maxLines: 2,
      lineHeight: 1.3,
    });
  });
  if (m.memorableOption) {
    const meta = `${m.memorableYear ? `${m.memorableYear} 岁 · ` : ''}你选了「${m.memorableOption}」`;
    drawLeftText(ctx, meta, 654, bandTop + 100, {
      size: 18, minSize: 15, color: p.inkDim, maxWidth: cellW[2] - 14, maxLines: 2, lineHeight: 1.3,
    });
  }

  ctx.save();
  ctx.fillStyle = p.inkDim;
  ctx.globalAlpha = 0.68;
  ctx.shadowColor = 'rgba(0,0,0,.85)';
  ctx.shadowBlur = 8;
  setFont(ctx, 16, 400);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'bottom';
  ctx.fillText(`灵墟 · ${m.note}`, 96, H - 16);
  ctx.restore();
}

/** 在给定 2D context 上画一张分享卡。width/height 由调用方设好。 */
export function drawShareCard(ctx, model, opts = {}) {
  const layout = normalizeLayout(opts.layout);
  const { width: W, height: H } = normalizeSize(opts);
  const m = safeModel(model);
  const p = PALETTES[layout] || PALETTES.stele;
  ctx.save();
  ctx.clearRect(0, 0, W, H);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  if (layout === 'ledger') drawLedger(ctx, W, H, m, p);
  else if (layout === 'gate') drawGateLayout(ctx, W, H, m, p);
  else drawStele(ctx, W, H, m, p);
  ctx.restore();
  return { width: W, height: H, layout };
}

/** 生成一张 canvas（不插入 DOM）。浏览器环境用。 */
export function renderShareCardCanvas(model, opts = {}) {
  if (typeof document === 'undefined') throw new Error('分享卡需要在浏览器里生成。');
  const { width, height } = normalizeSize(opts);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  drawShareCard(ctx, model, { ...opts, width, height });
  return canvas;
}

/* ------------------------------ 弹窗 UI ------------------------------ */

const STYLE_ID = 'lx-share-card-style';

export function ensureShareCardStyles() {
  if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    .lx-share-overlay { position: fixed; inset: 0; z-index: 1200; display: flex; align-items: center;
      justify-content: center; padding: 18px; background: rgba(2,4,7,.78); backdrop-filter: blur(5px); }
    .lx-share-overlay[hidden] { display: none; }
    .lx-share-dialog { width: min(980px, 96vw); max-height: 94vh; overflow: auto; box-sizing: border-box;
      padding: 22px 24px 18px; border: 1px solid rgba(232,201,138,.28); border-radius: 3px;
      background: radial-gradient(120% 80% at 50% 0%, rgba(232,201,138,.10), transparent 58%),
        linear-gradient(180deg, #14171b, #0b0d11 70%); color: #e9dfc8;
      box-shadow: 0 30px 90px rgba(0,0,0,.62); font-family: var(--sans, "PingFang SC","Microsoft YaHei",sans-serif); }
    .lx-share-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
    .lx-share-title { margin: 0; font-family: var(--serif, serif); font-weight: 400; font-size: 21px;
      letter-spacing: .18em; color: #f2e2ba; }
    .lx-share-close { min-width: 44px; min-height: 44px; border: 0; background: none; color: rgba(232,201,138,.75);
      font-size: 26px; line-height: 1; cursor: pointer; }
    .lx-share-close:hover { color: #f7e3b6; }
    .lx-share-sub { margin: 6px 0 12px; font-size: 12px; line-height: 1.7; color: rgba(232,214,180,.58); }
    .lx-share-controls { display: flex; flex-wrap: wrap; gap: 10px 18px; align-items: center; margin: 10px 0 12px; }
    .lx-share-group { display: inline-flex; align-items: center; gap: 6px; flex-wrap: wrap; }
    .lx-share-group > span { font-size: 11.5px; letter-spacing: .12em; color: rgba(232,201,138,.55); }
    .lx-share-seg { display: inline-flex; border: 1px solid rgba(232,201,138,.24); border-radius: 2px; overflow: hidden; }
    .lx-share-seg button { min-height: 38px; padding: 0 12px; border: 0; background: rgba(255,255,255,.02);
      color: rgba(232,214,180,.72); font-family: inherit; font-size: 12px; letter-spacing: .06em; cursor: pointer; }
    .lx-share-seg button + button { border-left: 1px solid rgba(232,201,138,.18); }
    .lx-share-seg button.on { background: linear-gradient(180deg, rgba(232,201,138,.24), rgba(232,201,138,.08)); color: #f7e3b6; }
    .lx-share-preview { display: flex; justify-content: center; align-items: center; padding: 8px 0 12px; }
    .lx-share-preview canvas { display: block; width: auto; height: auto; max-width: 100%; max-height: 54vh;
      border: 1px solid rgba(232,201,138,.22); box-shadow: 0 18px 46px rgba(0,0,0,.45); background: #081013; }
    .lx-share-actions { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
    .lx-share-actions .btn { min-height: 44px; padding: 0 18px; }
    .lx-share-status { margin-left: auto; font-size: 12px; color: rgba(232,201,138,.7); min-height: 1.4em; }
    .lx-share-note { margin: 12px 0 0; padding-top: 10px; border-top: 1px solid rgba(232,201,138,.14);
      font-size: 11.5px; line-height: 1.7; color: rgba(232,214,180,.46); }
    .lx-share-empty { padding: 22px 4px; font-size: 13px; line-height: 1.8; color: rgba(232,214,180,.68); }
    @media (max-width: 620px) {
      .lx-share-dialog { padding: 16px 14px 14px; }
      .lx-share-preview canvas { max-height: 46vh; }
      .lx-share-status { margin-left: 0; width: 100%; }
    }
  `;
  document.head.appendChild(style);
}

function copyViaTextarea(text) {
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch { return false; }
}

/**
 * 打开分享卡弹窗。
 * opts: { layout?, size?, notify?(msg), onClose?() }
 */
export function openShareCardDialog(model, opts = {}) {
  if (typeof document === 'undefined') return null;
  ensureShareCardStyles();
  const m = safeModel(model);
  const notify = typeof opts.notify === 'function' ? opts.notify : null;
  let layout = normalizeLayout(opts.layout);
  let size = normalizeSize({ size: opts.size || 'tall' });
  let currentCanvas = null;
  let statusTimer = 0;

  const overlay = document.createElement('div');
  overlay.className = 'lx-share-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', '结局分享卡');
  overlay.innerHTML = `
    <section class="lx-share-dialog">
      <div class="lx-share-head">
        <h2 class="lx-share-title">结局分享卡 · 第 ${m.lifeNo} 世</h2>
        <button class="lx-share-close" type="button" aria-label="关闭分享卡">×</button>
      </div>
      <p class="lx-share-sub">这一世的关键数字排成一页：享年、境界、结局、因果账笔数、最难忘的一张卡。${SHARE_CARD_BOUNDARY_NOTE}</p>
      ${m.endingTitle && m.endingTitle !== '—' ? `
      <div class="lx-share-controls">
        <div class="lx-share-group"><span>版式</span><div class="lx-share-seg" data-role="layout">
          ${SHARE_CARD_LAYOUTS.map((x) => `<button type="button" data-layout="${x.id}" class="${x.id === layout ? 'on' : ''}">${x.name}</button>`).join('')}
        </div></div>
        <div class="lx-share-group"><span>尺寸</span><div class="lx-share-seg" data-role="size">
          ${SHARE_CARD_SIZES.map((x) => `<button type="button" data-size="${x.id}" class="${x.width === size.width && x.height === size.height ? 'on' : ''}">${x.label}</button>`).join('')}
        </div></div>
      </div>
      <div class="lx-share-preview" data-role="preview"></div>
      <div class="lx-share-actions">
        <button class="btn gold" type="button" data-role="download">下载 PNG</button>
        <button class="btn ghost" type="button" data-role="copy">复制文案</button>
        <span class="lx-share-status" data-role="status"></span>
      </div>` : '<div class="lx-share-empty">这一世还没收场，暂时没有可分享的结局卡。走到结局页时，那里会生成这一世的一页。</div>'}
      <p class="lx-share-note">分享卡只读取这一世已结算的公开字段：第几世、享年、境界、命格、结局与判词、因果账笔数、最难忘的一张卡。不读取、不显示、不上传任何账号、设备、联系方式或存档原文；图片和文案都在当前浏览器本机生成。</p>
    </section>`;
  document.body.appendChild(overlay);

  const preview = overlay.querySelector('[data-role="preview"]');
  const statusEl = overlay.querySelector('[data-role="status"]');
  const closeBtn = overlay.querySelector('.lx-share-close');

  function setStatus(text) {
    if (!statusEl) return;
    statusEl.textContent = text;
    clearTimeout(statusTimer);
    statusTimer = setTimeout(() => { if (statusEl) statusEl.textContent = ''; }, 2400);
  }

  function repaint() {
    if (!preview) return;
    currentCanvas = renderShareCardCanvas(model, { layout, size: `${size.width}x${size.height}` });
    preview.replaceChildren(currentCanvas);
  }

  function close() {
    clearTimeout(statusTimer);
    document.removeEventListener('keydown', onKey);
    overlay.remove();
    if (typeof opts.onClose === 'function') {
      try { opts.onClose(); } catch { /* ignore */ }
    }
  }
  function onKey(e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
    }
  }
  document.addEventListener('keydown', onKey);
  closeBtn?.addEventListener('click', close);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });

  overlay.querySelectorAll('[data-layout]').forEach((b) => {
    b.addEventListener('click', () => {
      layout = normalizeLayout(b.dataset.layout);
      overlay.querySelectorAll('[data-layout]').forEach((x) => x.classList.toggle('on', x === b));
      repaint();
    });
  });
  overlay.querySelectorAll('[data-size]').forEach((b) => {
    b.addEventListener('click', () => {
      const picked = SHARE_CARD_SIZES.find((x) => x.id === b.dataset.size);
      if (!picked) return;
      size = { width: picked.width, height: picked.height };
      overlay.querySelectorAll('[data-size]').forEach((x) => x.classList.toggle('on', x === b));
      repaint();
    });
  });

  overlay.querySelector('[data-role="download"]')?.addEventListener('click', () => {
    if (!currentCanvas) return;
    const fname = `灵墟-分享卡-第${m.lifeNo}世-${m.endingTitle}-${currentCanvas.width}x${currentCanvas.height}.png`;
    const save = (blob) => {
      if (!blob) { setStatus('这张图没画出来。'); return; }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fname;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      setStatus('PNG 已生成，去看看下载。');
      if (notify) notify('分享卡已生成');
    };
    if (currentCanvas.toBlob) currentCanvas.toBlob(save, 'image/png');
    else {
      try {
        const a = document.createElement('a');
        a.href = currentCanvas.toDataURL('image/png');
        a.download = fname;
        a.click();
        setStatus('PNG 已生成，去看看下载。');
      } catch { setStatus('这张图没画出来。'); }
    }
  });

  overlay.querySelector('[data-role="copy"]')?.addEventListener('click', async () => {
    const text = shareCopyText(model);
    let ok = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        ok = true;
      }
    } catch { /* fallback */ }
    if (!ok) ok = copyViaTextarea(text);
    setStatus(ok ? '分享文案已复制。' : '复制不了，请手动选中文案。');
    if (notify && ok) notify('分享文案已复制');
  });

  if (preview && m.endingTitle && m.endingTitle !== '—') repaint();
  try { (closeBtn || overlay.querySelector('button'))?.focus({ preventScroll: true }); } catch { /* ignore */ }
  return { close, overlay };
}
