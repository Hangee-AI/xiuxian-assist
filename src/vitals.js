/**
 * 气血（HP）与左上面板
 *  - HP 不写死在 life.js 里，全部由「灵根品阶 / 纯度 / 体魄 / 年岁」推出来，再叠 item/事件修正
 *  - 只做加法：调用方负责在合适的地方 damage / heal，不改 life 的既有逻辑
 */
import { effects } from './spirit.js';
import { ensure as lifeEnsure } from './life.js';
import { wayPassive } from './data_way.js';

/** 上限：底数来自 spirit.js 的品阶血条（下品 100 → 天灵根 155、杂灵根 88），再叠纯度 / 体魄 / 少年 */
export function hpMax(state) {
  const l = lifeEnsure(state);
  const sp = state.spirit;
  const e = sp ? effects(sp) : { grades: 0, tribulation: 0, hp: 100 };
  const purity = sp ? sp.purity || 0 : 0;
  const body = (sp && (sp.traits || []).some((t) => t.id === 'tipo')) ? 18 : 0;
  const young = l.year < 20 ? 6 : 0;
  return Math.round((e.hp || 100) + purity * 0.12 + body + young + ((l.artBonus && l.artBonus.hp) || 0) + (l.lineageHp || 0) + (l.relicHp || 0) + wayPassive(l).hp);
}

export function hpOf(state) {
  settleRegen(state);
  const l = lifeEnsure(state);
  const max = hpMax(state);
  if (l.hp === undefined || l.hp === null) l.hp = max;
  if (l.hp > max) l.hp = max;
  if (l.hp < 0) l.hp = 0;
  return Math.round(l.hp);
}

export function hpRatio(state) {
  return Math.max(0, Math.min(1, hpOf(state) / hpMax(state)));
}

/** 受伤。返回 {dmg, dead} */
export function hurt(state, amount, reason) {
  const l = lifeEnsure(state);
  hpOf(state);
  const dmg = Math.max(0, Math.round(amount));
  l.hp = Math.max(0, l.hp - dmg);
  l.hurtLog = l.hurtLog || [];
  l.hurtLog.push({ at: l.year, dmg, reason: reason || '' });
  if (l.hurtLog.length > 20) l.hurtLog.shift();
  if (l.hp === 0 && reason) {
    l.karma = (l.karma || 0) + 1;
  }
  return { dmg, dead: l.hp === 0 };
}

export function heal(state, amount) {
  const l = lifeEnsure(state);
  hpOf(state); // hpOf 里会先把走过的年份结算掉
  const before = l.hp;
  l.hp = Math.min(hpMax(state), l.hp + Math.max(0, Math.round(amount)));
  return Math.round(l.hp - before);
}

/** HP 低于这个比例，很多手艺做不了 */
export const LOW = 0.35;
export function tooWeak(state) {
  return hpRatio(state) < LOW;
}

/** 手感描述，给面板/提示用 */
export function hpWord(state) {
  const r = hpRatio(state);
  if (r >= 0.92) return '气血充盈';
  if (r >= 0.7) return '尚可';
  if (r >= LOW) return '有些虚';
  if (r >= 0.18) return '气血亏空';
  return '油尽灯枯';
}

/** 一段时间自然恢复：按年结算。
 *  原来是死数 1 点 = 满血的 0.8%，血空了要 44 年才爬回门槛——那是惩罚，不是决策。
 *  现在按上限的 5%（体魄 8%）：从血空回到能打，大约 6~8 年，正好是一笔能算的寿元账。 */
export function regenPerYear(state) {
  const sp = state.spirit;
  const rate = (sp && (sp.traits || []).some((t) => t.id === 'tipo')) ? 0.08 : 0.05;
  return Math.max(3, Math.round(hpMax(state) * rate * ((lifeEnsure(state).artBonus && lifeEnsure(state).artBonus.regen) || 1)));
}

/** 把「走过但没结算过的年份」补成血。
 *  读血的时候顺带结算，所以靠 spend() 跳的年份也在回血，不只是沙漏那一格。 */
export function settleRegen(state) {
  const l = lifeEnsure(state);
  const now = l.year || 0;
  const max = hpMax(state);
  if (l.hp === undefined || l.hp === null) {
    l.hp = max;
    l.hpYear = now;
    return 0;
  }
  if (l.hpYear === undefined || l.hpYear === null) l.hpYear = now;
  const gap = Math.max(0, now - l.hpYear);
  if (!gap) return 0;
  l.hpYear = now;
  const before = l.hp;
  l.hp = Math.min(max, l.hp + regenPerYear(state) * gap);
  return Math.round(l.hp - before);
}

/* ---------- 像素头像：由 性别 + 主五行 + 纯度 决定，同一存档永远是同一张脸 ---------- */

function hashStr(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const SKIN = ['#e8c9a8', '#e2bd97', '#dcb08a', '#e9d0b4'];
const HAIR = ['#1b1a1e', '#231f24', '#2a2028', '#151417'];
const ROBE_BY_ELEMENT = {
  metal: ['#c9cdd6', '#9aa3b2'],
  wood: ['#9fbf9a', '#6f9a78'],
  water: ['#93b6cf', '#5f88ad'],
  fire: ['#d08a76', '#a85b4c'],
  earth: ['#c9b189', '#9a8461'],
};

/** 画一张 12×14 的像素小人，返回 canvas（尺寸 = 10px/格） */
export function pixelPortrait(state, cell = 7) {
  const l = lifeEnsure(state);
  const sp = state.spirit;
  const seedSrc = `${l.gender || '?'}|${sp ? sp.element : 'none'}|${sp ? sp.purity : 0}|${sp ? (sp.traits || []).map((t) => t.id).join(',') : ''}`;
  const rand = rng(hashStr(seedSrc));

  const W = 12;
  const H = 14;
  const cv = document.createElement('canvas');
  cv.width = W * cell;
  cv.height = H * cell;
  const g = cv.getContext('2d');
  g.imageSmoothingEnabled = false;

  const skin = SKIN[Math.floor(rand() * SKIN.length)];
  const hair = HAIR[Math.floor(rand() * HAIR.length)];
  const robeSet = ROBE_BY_ELEMENT[sp ? sp.element : 'earth'] || ROBE_BY_ELEMENT.earth;
  const robe = robeSet[Math.floor(rand() * robeSet.length)];
  const longHair = (l.gender || '男') === '女' ? rand() > 0.25 : rand() > 0.8;

  const px = (x, y, color) => {
    g.fillStyle = color;
    g.fillRect(x * cell, y * cell, cell, cell);
  };

  // 背景（透明）
  // 头发（含长发）
  for (let y = 1; y <= 3; y += 1) for (let x = 3; x <= 8; x += 1) if (!(y === 3 && x >= 4 && x <= 7)) px(x, y, hair);
  if (longHair) {
    for (let y = 3; y <= 9; y += 1) { px(2, y, hair); px(9, y, hair); }
  }
  // 脸
  for (let y = 3; y <= 6; y += 1) for (let x = 4; x <= 7; x += 1) px(x, y, skin);
  // 眼睛
  px(4, 4, '#232228');
  px(7, 4, '#232228');
  // 嘴
  px(5, 6, '#b07a66');
  px(6, 6, '#b07a66');
  // 脖子
  px(5, 7, skin);
  px(6, 7, skin);
  // 衣领
  px(4, 8, robe);
  px(7, 8, robe);
  // 身体
  for (let y = 8; y <= 11; y += 1) for (let x = 3; x <= 8; x += 1) px(x, y, robe);
  // 腰带
  for (let x = 3; x <= 8; x += 1) px(x, 11, '#4a3a2e');
  // 下摆
  for (let y = 12; y <= 13; y += 1) for (let x = 3; x <= 8; x += 1) px(x, y, robe);
  // 一点点光：肩线
  px(3, 8, '#f0e6d2');
  px(8, 8, '#f0e6d2');
  // 主五行色的衣带
  const el = sp ? sp.element : 'earth';
  const band = { metal: '#dfe6ef', wood: '#9ed39a', water: '#8fc4e8', fire: '#f0a08a', earth: '#e0c49a' }[el] || '#e0c49a';
  px(5, 9, band);
  px(6, 9, band);
  px(5, 10, band);

  return cv;
}

/** 秘境地图上的行走小人：18×22 的像素剑客。
 *  比头像多一层轮廓、肩线、腰带和背后剑鞘，缩到一格大小时仍然认得出人。 */
export function pixelHeroBust(state, cell = 10) {
  const l = lifeEnsure(state);
  const sp = state.spirit;
  const seedSrc = `${l.gender || '?'}|${sp ? sp.element : 'none'}|${sp ? sp.purity : 0}|${sp ? (sp.traits || []).map((t) => t.id).join(',') : ''}`;
  const rand = rng(hashStr(`${seedSrc}|bust`));

  const W = 24;
  const H = 30;
  const cv = document.createElement('canvas');
  cv.width = W * cell;
  cv.height = H * cell;
  const g = cv.getContext('2d');
  g.imageSmoothingEnabled = false;

  const skin = SKIN[Math.floor(rand() * SKIN.length)];
  const skinShade = '#c08f70';
  const hair = HAIR[Math.floor(rand() * HAIR.length)];
  const robeSet = ROBE_BY_ELEMENT[sp ? sp.element : 'earth'] || ROBE_BY_ELEMENT.earth;
  const robe = robeSet[Math.floor(rand() * robeSet.length)];
  const robeDark = robeSet[robeSet.indexOf(robe) === 0 ? 1 : 0];
  const longHair = (l.gender || '男') === '女' ? rand() > 0.2 : rand() > 0.8;
  const el = sp ? sp.element : 'earth';
  const band = { metal: '#dfe6ef', wood: '#9ed39a', water: '#8fc4e8', fire: '#f0a08a', earth: '#e0c49a' }[el] || '#e0c49a';

  const mask = Array.from({ length: H }, () => new Array(W).fill(false));
  const px = (x, y, color) => {
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    mask[y][x] = true;
    g.fillStyle = color;
    g.fillRect(x * cell, y * cell, cell, cell);
  };
  const box = (x, y, w, h, color) => {
    for (let yy = y; yy < y + h; yy += 1) for (let xx = x; xx < x + w; xx += 1) px(xx, yy, color);
  };

  /* 肩后的剑柄：先画，衣肩会盖住下半截 */
  box(20, 9, 2, 1, '#e6d6b4');
  box(20, 10, 2, 4, '#3b3340');
  box(20, 11, 2, 1, '#c9a45c');
  box(19, 14, 4, 1, '#c9a45c');
  box(20, 15, 2, 2, '#8a6d3f');

  /* 头发与脸 */
  box(9, 1, 6, 1, hair);
  box(8, 2, 8, 1, hair);
  box(7, 3, 10, 1, hair);
  box(6, 4, 2, 9, hair);
  box(16, 4, 2, 9, hair);
  box(8, 4, 8, 1, hair);
  box(8, 5, 8, 7, skin);
  box(9, 12, 6, 2, skin);
  if (longHair) {
    box(5, 12, 1, 6, hair);
    box(18, 12, 1, 6, hair);
  }
  // 眉毛、眼睛、鼻影、嘴
  box(9, 7, 2, 1, hair);
  box(13, 7, 2, 1, hair);
  box(9, 8, 2, 1, '#232228');
  box(13, 8, 2, 1, '#232228');
  px(9, 8, '#f2ead8');
  px(14, 8, '#f2ead8');
  box(11, 9, 2, 2, skinShade);
  box(10, 12, 4, 1, '#a86a5e');
  px(10, 12, '#8d574c');
  // 脸颊一点血色
  px(8, 10, '#d99b86');
  px(15, 10, '#d99b86');

  /* 颈与衣领 */
  box(10, 14, 4, 2, skin);
  box(6, 16, 12, 1, robe);
  box(4, 17, 16, 1, robe);
  box(9, 16, 2, 1, '#f0e8d8');
  box(13, 16, 2, 1, '#f0e8d8');
  box(10, 17, 1, 1, '#f0e8d8');
  box(13, 17, 1, 1, '#f0e8d8');
  box(10, 17, 4, 1, robeDark);
  box(11, 18, 2, 1, robeDark);
  // 肩线高光
  px(6, 16, '#f0e6d2');
  px(19, 17, robeDark);

  /* 身体、宽袖、腰带 */
  box(4, 18, 16, 6, robe);
  box(2, 19, 3, 6, robe);
  box(19, 19, 3, 6, robe);
  box(2, 19, 1, 6, robeDark);
  box(21, 19, 1, 6, robeDark);
  box(6, 18, 1, 6, robeDark);
  box(17, 18, 1, 6, robeDark);
  box(7, 21, 10, 1, robeDark);
  box(4, 23, 16, 2, '#4a3a2e');
  box(11, 23, 2, 2, '#c9a45c');
  px(11, 23, band);
  // 衣带
  box(9, 18, 1, 5, band);
  box(14, 18, 1, 5, band);

  /* 下摆与手 */
  box(5, 25, 14, 3, robe);
  box(5, 25, 1, 3, robeDark);
  box(18, 25, 1, 3, robeDark);
  box(11, 25, 2, 3, robeDark);
  box(3, 24, 2, 3, skin);
  box(19, 24, 2, 3, skin);
  // 袖口
  box(2, 22, 3, 1, robeDark);
  box(19, 22, 3, 1, robeDark);

  /* 暗轮廓 */
  const outline = 'rgba(8,7,12,.92)';
  const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]];
  const ring = [];
  for (let y = 0; y < H; y += 1) {
    for (let x = 0; x < W; x += 1) {
      if (mask[y][x]) continue;
      if (dirs.some(([dx, dy]) => mask[y + dy] && mask[y + dy][x + dx])) ring.push([x, y]);
    }
  }
  g.fillStyle = outline;
  for (const [x, y] of ring) g.fillRect(x * cell, y * cell, cell, cell);

  return cv;
}

export function pixelSwordsman(state, cell = 4) {
  const l = lifeEnsure(state);
  const sp = state.spirit;
  const seedSrc = `${l.gender || '?'}|${sp ? sp.element : 'none'}|${sp ? sp.purity : 0}|${sp ? (sp.traits || []).map((t) => t.id).join(',') : ''}`;
  const rand = rng(hashStr(`${seedSrc}|swordsman`));

  /* 28×36：比原来大一档，留得出眉眼、衣褶和剑鞘的层次；
     地图上放大到 1.4 格高，缩下去之后脸还是脸，不是一团色块。 */
  const W = 28;
  const H = 38;
  const cv = document.createElement('canvas');
  cv.width = W * cell;
  cv.height = H * cell;
  const g = cv.getContext('2d');
  g.imageSmoothingEnabled = false;

  const skin = SKIN[Math.floor(rand() * SKIN.length)];
  const skinShade = '#bd8767';
  const hair = HAIR[Math.floor(rand() * HAIR.length)];
  const hairHi = '#3b3542';
  const robeSet = ROBE_BY_ELEMENT[sp ? sp.element : 'earth'] || ROBE_BY_ELEMENT.earth;
  const robe = robeSet[Math.floor(rand() * robeSet.length)];
  const robeDark = robeSet[robeSet.indexOf(robe) === 0 ? 1 : 0];
  const longHair = (l.gender || '男') === '女' ? rand() > 0.25 : rand() > 0.82;
  const el = sp ? sp.element : 'earth';
  const band = { metal: '#dfe6ef', wood: '#9ed39a', water: '#8fc4e8', fire: '#f0a08a', earth: '#e0c49a' }[el] || '#e0c49a';
  const steel = '#b9c2cf';
  const steelDark = '#6d7684';
  const gold = '#c9a45c';
  const belt = '#4a3a2e';
  const boot = '#2a2530';

  const mask = Array.from({ length: H }, () => new Array(W).fill(false));
  const px = (x, y, color) => {
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    mask[y][x] = true;
    g.fillStyle = color;
    g.fillRect(x * cell, y * cell, cell, cell);
  };
  const box = (x, y, w, h, color) => {
    for (let yy = y; yy < y + h; yy += 1) for (let xx = x; xx < x + w; xx += 1) px(xx, yy, color);
  };

  /* 披风：先画，身体和手臂会盖住中间，只留两侧和衣摆 */
  box(7, 17, 2, 10, robeDark);
  box(19, 17, 2, 10, robeDark);
  box(9, 27, 10, 2, robeDark);
  px(7, 20, robe);
  px(20, 20, robe);
  px(8, 27, robe);
  px(19, 27, robe);

  /* 背后的剑：鞘斜着，只露剑柄、护手和鞘尖 */
  for (let i = 0; i < 12; i += 1) {
    const c = i % 4 === 0 ? gold : steelDark;
    px(22 - i, 11 + i, c);
    px(23 - i, 11 + i, c);
  }
  box(21, 5, 3, 2, '#3b3340');
  box(22, 3, 1, 2, '#e6d6b4');
  px(22, 2, gold);
  box(20, 10, 5, 1, gold);
  px(10, 23, steel);
  px(9, 24, steel);

  /* 头发：束发，留两缕鬓角，不做一整块扣在头上的黑盖 */
  box(13, 0, 4, 1, hair);
  box(12, 1, 6, 1, hair);
  px(13, 1, gold);
  px(16, 1, gold);
  px(17, 0, gold);
  box(9, 2, 10, 1, hair);
  box(8, 3, 12, 2, hair);
  box(8, 5, 2, 7, hair);
  box(18, 5, 2, 7, hair);
  box(10, 5, 3, 1, hair);
  box(15, 5, 3, 1, hair);
  px(13, 5, hair);
  px(14, 6, hair);
  box(11, 3, 3, 1, hairHi);
  px(10, 4, hairHi);
  if (longHair) {
    box(7, 10, 1, 7, hair);
    box(20, 10, 1, 7, hair);
    px(7, 17, hair);
    px(20, 17, hair);
  }
  box(10, 6, 8, 7, skin);
  box(11, 13, 6, 1, skin);
  box(12, 14, 4, 1, skinShade);
  px(9, 9, skin);
  px(18, 9, skin);
  // 眉、眼、鼻、嘴：眼睛只留一点墨，不再用两块白眼珠把脸撑开
  box(11, 8, 2, 1, hair);
  box(15, 8, 2, 1, hair);
  px(11, 9, '#1c1b22');
  px(16, 9, '#1c1b22');
  box(13, 10, 2, 1, skinShade);
  box(12, 12, 2, 1, '#a86458');

  /* 颈与肩 */
  box(12, 15, 4, 1, skinShade);
  box(13, 15, 2, 1, skin);
  box(9, 16, 10, 1, robeDark);
  box(8, 17, 12, 1, robe);
  box(9, 18, 10, 4, robe);
  box(11, 16, 2, 1, '#f0e8d8');
  box(16, 16, 2, 1, '#f0e8d8');
  box(12, 17, 1, 1, '#f0e8d8');
  box(16, 17, 1, 1, '#f0e8d8');
  box(13, 17, 2, 1, robeDark);
  px(13, 18, robeDark);
  px(14, 18, robeDark);
  box(11, 18, 1, 4, robeDark);
  box(17, 18, 1, 4, robeDark);

  /* 窄袖与手：肩收进来，整个人才有剑客的瘦劲，不是一只方木桶 */
  box(6, 17, 3, 6, robe);
  box(5, 20, 2, 4, robe);
  box(6, 23, 3, 1, robeDark);
  box(6, 24, 2, 2, skin);
  box(19, 17, 3, 6, robe);
  box(22, 20, 2, 4, robe);
  box(19, 23, 3, 1, robeDark);
  box(20, 24, 2, 2, skin);

  /* 腰带、衣带 */
  box(9, 22, 10, 2, belt);
  box(13, 22, 2, 1, gold);
  px(13, 23, gold);
  px(14, 23, gold);
  box(10, 22, 2, 1, band);
  box(16, 22, 2, 1, band);

  /* 下摆与腿 */
  box(8, 24, 12, 5, robe);
  box(8, 24, 1, 6, robeDark);
  box(19, 24, 1, 6, robeDark);
  box(13, 26, 2, 4, robeDark);
  box(8, 29, 12, 1, robeDark);
  px(11, 26, robeDark);
  px(12, 27, robeDark);
  px(16, 26, robeDark);
  px(15, 27, robeDark);
  box(10, 29, 3, 1, '#3b3545');
  box(16, 29, 3, 1, '#3b3545');
  box(11, 30, 2, 3, boot);
  box(16, 30, 2, 3, boot);
  box(10, 33, 3, 2, '#1e1a24');
  box(16, 33, 3, 2, '#1e1a24');
  box(10, 35, 3, 1, '#141119');
  box(16, 35, 3, 1, '#141119');

  /* 最后补一圈暗轮廓，深色地砖上也站得住 */
  const outline = 'rgba(8,7,12,.92)';
  const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]];
  const ring = [];
  for (let y = 0; y < H; y += 1) {
    for (let x = 0; x < W; x += 1) {
      if (mask[y][x]) continue;
      if (dirs.some(([dx, dy]) => mask[y + dy] && mask[y + dy][x + dx])) ring.push([x, y]);
    }
  }
  g.fillStyle = outline;
  for (const [x, y] of ring) g.fillRect(x * cell, y * cell, cell, cell);

  return cv;
}
