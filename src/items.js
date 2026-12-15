/* 灵墟 · 囊中之物（items 层）
 * ------------------------------------------------------------
 * 袋子里不该只有"丹 ×2"这种数字。
 * 每颗丹有它自己的用处，每张符有它自己该用的时候。
 * 这一层管三件事：收进来、算清楚、用出去。
 */
import * as life from './life.js';
import { PILLS, TALISMANS } from './data_items.js';

/* 两种"没有名字"的旧东西：老存档里的 pill / charm，以及随机捡到的。
   它们不占丹方，但也能用——只是用起来和谁都不像。 */
export const GENERIC = [
  {
    id: 'pill',
    name: '无名丹',
    kind: 'pill',
    tier: 1,
    from: '别人给的',
    desc: '一粒不成形的丹，看不出是照着哪张方子炼的。',
    text: '咽下去是热的。说不上补在哪里。',
    where: ['any'],
    eff: { span: 4 },
  },
  {
    id: 'charm',
    name: '无名符',
    kind: 'charm',
    tier: 1,
    from: '别人给的',
    desc: '黄纸上一笔朱砂，看不出画的是什么符。',
    text: '贴在身上，像多了一层薄薄的壳。',
    where: ['trib'],
    eff: { trib: 0.04 },
  },
];

export const ALL_ITEMS = [...PILLS, ...TALISMANS, ...GENERIC];
export const BY_ID = {};
for (const it of ALL_ITEMS) BY_ID[it.id] = it;

export const WHERE_NAME = {
  any: '平时',
  trib: '渡劫时',
  seclude: '闭关前',
  travel: '出门前',
  realm: '秘境里',
};

export function ensureItems(state) {
  const l = life.ensure(state);
  if (!l.items || typeof l.items !== 'object') l.items = {};
  for (const k of ['tribBoost', 'guard', 'secBonus', 'secRisk', 'expSave']) {
    if (l[k] === undefined) l[k] = 0;
  }
  return l;
}

export const count = (state, id) => {
  const l = ensureItems(state);
  // 有名字的丹符记在 items，随机捡到的旧物记在 bag：两边都得算，不然会「看得见用不掉」
  return (l.items[id] || 0) + (l.bag[id] || 0);
};

export function add(state, id, n = 1, quality) {
  const l = ensureItems(state);
  if (BY_ID[id]) {
    l.items[id] = (l.items[id] || 0) + n;
    if (l.items[id] <= 0) delete l.items[id];
    if (quality) {
      // 同 id 上更上品就往上顶——和 pillGrade 同一个逻辑，只是按 id 存
      const ladder = ['下品', '中品', '上品', '极品'];
      const curIdx = ladder.indexOf((l.itemQ && l.itemQ[id]) || '');
      const newIdx = ladder.indexOf(quality);
      if (newIdx >= 0 && newIdx > curIdx) {
        l.itemQ = l.itemQ || {};
        l.itemQ[id] = quality;
      }
    }
    return l.items[id] || 0;
  }
  return life.addItem(state, id, n);
}

export function take(state, id, n = 1) {
  const l = ensureItems(state);
  if (BY_ID[id]) {
    // 有名字的那份记在 items，捡来的同名旧物记在 bag。
    // 以前只在 items 里扣，bag 里的符就会「烧掉了却不减少」——先从哪边扣都得扣干净。
    const owned = l.items[id] || 0;
    if (owned >= n) {
      l.items[id] -= n;
      if (l.items[id] <= 0) delete l.items[id];
      return true;
    }
    const need = n - owned;
    if ((l.bag[id] || 0) < need) return false;
    if (owned) delete l.items[id];
    l.bag[id] -= need;
    return true;
  }
  return life.takeItem(state, id, n);
}

/* ------------------------------ 什么时候能用 ------------------------------ */
export function canUse(state, id, ctx) {
  const it = BY_ID[id];
  if (!it) return { ok: false, why: '这东西用不了。' };
  ensureItems(state);
  if (!count(state, id)) return { ok: false, why: '身上没有。' };
  const where = it.where || ['any'];
  if (where.includes('any') || where.includes(ctx)) return { ok: true };
  return { ok: false, why: `${it.name}不是这时候用的（${where.map((w) => WHERE_NAME[w] || w).join('/')}）。` };
}

/* ------------------------------ 用出去 ------------------------------ */
function qualityMul(quality, kind) {
  // PILL_YEARS 用于 span；PILL_TRIB 用于 trib；merit/wu 走 YEARS；
  // cost 是「付出」：成色越好越省，成色越差越伤。不能和收益共用一个方向。
  if (!quality) return 1;
  if (kind === 'trib') {
    const map = { 下品: 0.6, 中品: 1, 上品: 1.4, 极品: 1.7 };
    return map[quality] || 1;
  }
  if (kind === 'cost') {
    const map = { 下品: 1.3, 中品: 1, 上品: 0.8, 极品: 0.6 };
    return map[quality] || 1;
  }
  const map = { 下品: 0.7, 中品: 1, 上品: 1.3, 极品: 1.6 };
  return map[quality] || 1;
}

function applyEff(state, eff, ctx, quality) {
  const l = ensureItems(state);
  const notes = [];
  const qSpan = qualityMul(quality, 'span');
  const qTrib = qualityMul(quality, 'trib');
  const qMerit = qualityMul(quality, 'merit');
  const qWu = qualityMul(quality, 'wu');
  if (eff.span) {
    const v = Math.round(eff.span * qSpan);
    l.span += v;
    notes.push(v > 0 ? `寿元 +${v} 年` : `折寿 ${-v} 年`);
  }
  if (eff.merit) {
    const v = Math.round(eff.merit * qMerit);
    state.merit = (state.merit || 0) + v;
    notes.push(`道行 ${v > 0 ? '+' : ''}${v}`);
  }
  if (eff.wu) {
    const v = Math.round(eff.wu * qWu);
    l.wu += v;
    notes.push(`悟 +${v}`);
  }
  if (eff.karma) {
    l.karma = Math.max(0, (l.karma || 0) + eff.karma);
    notes.push(`业 ${eff.karma > 0 ? '+' : ''}${eff.karma}`);
  }
  if (eff.trib) {
    const v = Math.round(eff.trib * qTrib * 100) / 100;
    l.tribBoost = (l.tribBoost || 0) + v;
    notes.push('今天这一关，压得住一些');
  }
  if (eff.guard) {
    l.guard = (l.guard || 0) + eff.guard;
    notes.push('有东西替你挡着');
  }
  if (eff.dao && ctx === 'seclude') {
    l.secBonus = (l.secBonus || 0) + eff.dao;
    notes.push('这一闭，入得深些');
  }
  if (eff.risk && ctx === 'seclude') {
    l.secRisk = (l.secRisk || 0) + eff.risk;
    notes.push('心里静下来了');
  }
  if (eff.travel && ctx === 'travel') {
    l.expSave = (l.expSave || 0) + eff.travel;
    notes.push('路上少走一年');
  }
  // 代价是"减去"，不是"加上"：cost 里的 span/karma/merit 一律是付出。
  // 品质越高，代价的伤害略减——上品以上少扣一点寿元。
  if (eff.cost) {
    const c = eff.cost;
    const costMul = qualityMul(quality, 'cost');
    if (c.span) {
      const v = Math.max(1, Math.round(c.span * costMul));
      l.span -= v;
      notes.push(`折寿 ${v} 年`);
    }
    if (c.karma) {
      l.karma = Math.max(0, (l.karma || 0) + c.karma);
      notes.push(`业 +${c.karma}`);
    }
    if (c.merit) {
      state.merit = Math.max(0, (state.merit || 0) - c.merit);
      notes.push(`道行 -${c.merit}`);
    }
  }
  return notes;
}

export function use(state, id, ctx = 'any') {
  const gate = canUse(state, id, ctx);
  if (!gate.ok) return { ok: false, why: gate.why };
  const it = BY_ID[id];
  const l = ensureItems(state);
  take(state, id, 1);
  // 品质优先读本物的品，没有就用全局 pillGrade，还没有就中品
  const q = (l.itemQ && l.itemQ[id]) || l.pillGrade || '中品';
  const notes = applyEff(state, it.eff || {}, ctx, q);
  life.log(state, it.kind === 'charm' ? 'omen' : 'deed', `你用了${it.name}。${q !== '中品' ? `（${q}）` : ''}`);
  return { ok: true, item: it, notes, text: it.text || '', quality: q };
}

/* ------------------------------ 炼出来的东西 ------------------------------ */
/* 丹方/符方炼成之后，产出的应该是有名字的那一件，而不是"丹 ×1"。 */
export function recipeItem(recipe) {
  if (!recipe) return null;
  const want = String(recipe.name || '').replace(/[（(].*$/, '');
  const hit = ALL_ITEMS.find((it) => it.name === want);
  if (hit) return hit.id;
  if (recipe.out && recipe.out.id === 'pill') return 'pill';
  if (recipe.out && recipe.out.id === 'charm') return 'charm';
  return null;
}

/* ------------------------------ 分组给面板看 ------------------------------ */
export function owned(state) {
  ensureItems(state);
  const l = life.ensure(state);
  const groups = { pill: [], charm: [], array: [], other: [] };
  for (const it of ALL_ITEMS) {
    // items 与 bag 两边可能都有同一个 id（旧存档的通用符 + 新炼的符），显示时合起来算
    const n = (l.items[it.id] || 0) + (l.bag[it.id] || 0);
    if (n > 0) (groups[it.kind] = groups[it.kind] || []).push({ item: it, n });
  }
  groups.other = life.BAG_ORDER.filter((k) => !['pill', 'charm'].includes(k))
    .map((k) => ({ key: k, n: l.bag[k] || 0, item: life.ITEMS[k] }))
    .filter((x) => x.n > 0);
  return groups;
}

export function tribUsable(state) {
  const g = owned(state);
  return g.pill.concat(g.charm).filter(({ item }) => (item.where || ['any']).some((w) => w === 'any' || w === 'trib'));
}
