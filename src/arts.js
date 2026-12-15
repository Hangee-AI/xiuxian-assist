/**
 * 神功引擎：残破卷轴的第二种用法
 *  - 花年：参悟（一年/三年/五年 → 一/二/三阶），越久越强，但越往上越容易走火
 *  - 花道行：掷残卷（不花年，25 道行一次），换来残篇、空、或反噬
 *  - 三页残篇能拼成一门一阶神功（不花年、不会失败）
 * 学到的结果写成 l.artBonus（纯数字），由 life / vitals / power / craft 各自读，
 * 这样 life 就不必反过来 import 本文件（避免循环依赖）。
 */
import * as life from './life.js';
import * as vitals from './vitals.js';
import { ARTS, ALL_ARTS, TIER_YEARS, TIER_NAME, PATH_ART, ELDER_ART } from './data_arts.js';

export { ARTS, ALL_ARTS, TIER_NAME, TIER_YEARS, PATH_ART, ELDER_ART };
export const TIER = [1, 2, 3];
export const COST_DAO = 25; // 掷一次残卷要贴的道行
export const FRAG_NEED = 3; // 三页残篇拼一门

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

/** 残卷能教的那八门（师门神功不在里面，只能靠拜师/接位拿到） */
export function byTier(tier) {
  return ARTS.filter((a) => a.tier === tier && !a.sect);
}

export function isSect(id) {
  return !!(ALL_ARTS.find((x) => x.id === id) || {}).sect;
}

export function ensureArts(state) {
  const l = life.ensure(state);
  if (!l.arts) l.arts = {};
  if (l.artFrag === undefined || l.artFrag === null) l.artFrag = 0;
  if (!l.artBonus) recalc(state);
  return l;
}

/** 把所有已学神功汇总成一组数字；有封顶，叠满也不会无敌 */
export function recalc(state) {
  const l = life.ensure(state);
  const b = { seclude: 0, trib: 0, power: 0, hp: 0, regen: 1, pillSpan: 0, pen: 1, fire: 1, craft: 0, n: 0 };
  Object.keys(l.arts || {}).forEach((id) => {
    const a = ALL_ARTS.find((x) => x.id === id);
    if (!a) return;
    b.n += 1;
    const e = a.eff || {};
    b.seclude += e.seclude || 0;
    b.trib += e.trib || 0;
    b.power += e.power || 0;
    b.hp += e.hp || 0;
    b.pillSpan += e.pillSpan || 0;
    b.craft += e.craft || 0;
    if (e.regen) b.regen *= e.regen;
    if (e.pen) b.pen = Math.min(b.pen, e.pen);
    if (e.fire) b.fire = Math.min(b.fire, e.fire);
  });
  b.seclude = Math.min(0.4, b.seclude);
  b.trib = Math.min(0.15, b.trib);
  b.power = Math.min(0.5, b.power);
  b.hp = Math.min(60, b.hp);
  b.regen = Math.min(3, b.regen);
  b.craft = Math.min(0.12, b.craft);
  l.artBonus = b;
  return b;
}

export function bonus(state) {
  const l = life.ensure(state);
  return l.artBonus || recalc(state);
}

/** 直接授予（师门传功 / 位子传功）。返回学到的那一门，已经会了返回 null */
export function grant(state, id, how) {
  const l = ensureArts(state);
  if (!id || l.arts[id]) return null;
  const a = ALL_ARTS.find((x) => x.id === id);
  if (!a) return null;
  l.arts[id] = { tier: a.tier, year: l.year, from: how || '' };
  recalc(state);
  const line = how === 'sect' ? `师父把《${a.name}》传给了你。他说：这一门，别拿去换钱。` : `第 ${l.year} 年，你得了《${a.name}》。`;
  life.log(state, 'deed', line);
  return a;
}

/** 学了三途之一 → 那位师父传你一门 */
export function awardFromPath(state, path) {
  return grant(state, PATH_ART[path], 'sect');
}

/** 接下位子 → 山门按位子传你一门 */
export function awardFromElder(state, elderId) {
  return grant(state, ELDER_ART[elderId], 'elder');
}

export function has(state, id) {
  return !!ensureArts(state).arts[id];
}

export function owned(state) {
  const l = ensureArts(state);
  return Object.keys(l.arts)
    .map((id) => {
      const a = ALL_ARTS.find((x) => x.id === id);
      if (!a) return null;
      return { ...a, year: l.arts[id].year, tier: l.arts[id].tier || a.tier };
    })
    .filter(Boolean)
    .sort((x, y) => x.year - y.year);
}

export function frags(state) {
  return ensureArts(state).artFrag || 0;
}

/** 某一阶还能学到什么（已会的不再出现） */
export function pool(state, tier) {
  const l = ensureArts(state);
  return byTier(tier).filter((a) => !l.arts[a.id]);
}

/** 参悟的走火概率：越高阶越险，悟性会救你一点 */
export function failChance(state, tier) {
  const l = ensureArts(state);
  const wu = Math.max(0, l.wu || 0);
  const base = tier === 1 ? 0.3 : tier === 2 ? 0.48 : 0.62;
  return clamp(base - Math.min(0.18, wu * 0.03), 0.08, 0.85);
}

/** 参悟：花年 → 掷成败 → 成则得一门该阶神功，败则血与寿各掉一块 */
export function attempt(state, tier) {
  const l = ensureArts(state);
  const years = TIER_YEARS[tier] || 1;
  const cands = pool(state, tier);
  if (!cands.length) return { ok: false, why: `这一阶的，你已经都学会了。` };
  if (life.yearsLeft(state) <= years + 1) return { ok: false, why: `余寿不够闭这一关（要 ${years} 年）。` };

  const fail = failChance(state, tier);
  life.spend(state, years);
  if (life.isDead(state)) return { ok: false, dead: true, why: '这一闭，就没再睁眼。' };

  if (Math.random() < fail) {
    const pen = Math.max(1, Math.round(years * 2 * bonus(state).pen));
    l.span -= pen;
    if (l.span < 1) l.span = 1;
    const hurt = vitals.hurt(state, Math.round(16 + tier * 9), '参悟走火');
    life.log(state, 'omen', `第 ${l.year} 年，你参${TIER_NAME[tier]}神功走火。折寿 ${pen} 年，气血 −${hurt.dmg}。`);
    return { ok: true, bad: true, years, pen, hurt: hurt.dmg, fail, why: `走火。气血 −${hurt.dmg}，折寿 ${pen} 年。` };
  }

  const a = pick(cands);
  l.arts[a.id] = { tier, year: l.year };
  recalc(state);
  life.log(state, 'deed', `第 ${l.year} 年，你参透了《${a.name}》。往后的路，和从前不一样了。`);
  return { ok: true, bad: false, years, art: a, why: `你参透了《${a.name}》。` };
}

/** 掷残卷：花道行、不花年 → 残篇 / 空 / 直授一阶 / 反噬 */
export function draw(state) {
  const l = ensureArts(state);
  if ((state.merit || 0) < COST_DAO) return { ok: false, why: `道行不够（要 ${COST_DAO}）。` };
  state.merit = (state.merit || 0) - COST_DAO;
  const r = Math.random();

  if (r < 0.1) {
    const c = pool(state, 1);
    if (c.length) {
      const a = pick(c);
      l.arts[a.id] = { tier: 1, year: l.year };
      recalc(state);
      life.log(state, 'deed', `第 ${l.year} 年，你在残卷上读到《${a.name}》。整篇都在。`);
      return { ok: true, kind: 'art', art: a, why: `卷上整篇浮出来：《${a.name}》。` };
    }
  }
  if (r < 0.5) {
    l.artFrag = (l.artFrag || 0) + 1;
    return { ok: true, kind: 'frag', why: `得残篇一页（${l.artFrag}/${FRAG_NEED}）。` };
  }
  if (r < 0.72) {
    return { ok: true, kind: 'none', why: '空空如也。这一页什么都没有。' };
  }

  const pen = Math.max(1, Math.round(2 * bonus(state).pen));
  l.span -= pen;
  if (l.span < 1) l.span = 1;
  const hurt = vitals.hurt(state, 16, '残卷反噬');
  life.log(state, 'omen', `第 ${l.year} 年，残卷在你手里烧了半截。折寿 ${pen} 年，气血 −${hurt.dmg}。`);
  return { ok: true, kind: 'burn', pen, hurt: hurt.dmg, why: `烬。卷轴自己烧了半截：气血 −${hurt.dmg}，折寿 ${pen} 年。` };
}

/** 三页残篇拼一门一阶：不花年、不会失败 */
export function fuse(state) {
  const l = ensureArts(state);
  const c = pool(state, 1);
  if (!c.length) return { ok: false, why: '一阶的，你已经都会了。' };
  if ((l.artFrag || 0) < FRAG_NEED) return { ok: false, why: `残篇不够（${l.artFrag || 0}/${FRAG_NEED}）。` };
  l.artFrag -= FRAG_NEED;
  const a = pick(c);
  l.arts[a.id] = { tier: 1, year: l.year };
  recalc(state);
  life.log(state, 'deed', `你把三页残篇对着光拼起来，读懂了《${a.name}》。`);
  return { ok: true, art: a, why: `三页拼起来，是一篇《${a.name}》。` };
}

/** 面板上一句话概括（别把数字堆成表） */
export function effLine(a) {
  return a.effText || '';
}

/** 学了几门 / 一共几门 */
export function progress(state) {
  const l = ensureArts(state);
  return { got: Object.keys(l.arts || {}).length, total: ALL_ARTS.length };
}
