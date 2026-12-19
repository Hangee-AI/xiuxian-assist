/* 灵墟 · 丹道 / 制符（G-03 状态机）
 * ------------------------------------------------------------
 * 纯规则层：不碰 DOM、不碰存档格式（只读写 state.life.alchemy）。
 * 一炉 = 选方 + 投料 + 选火候 + 掷成败；失败按火候收代价（损料 / 炸炉伤 / 折寿）。
 * 数据（16 张方子、4 档火候、新产物）在 data_recipes.js。
 *
 * 与其它系统的接口：
 *   - 产物写进 items 表（l.items），所以储物袋 / 百宝阁 / 斗法 / 渡劫 / 送礼都能直接用。
 *   - 失败伤写进 life.addWound；耗年走 life.spend；心事计数走 life.mindDo。
 *   - 年度行动（营生·卖丹、休养·服丹）读的是 life.pillStock / eatPill，p_ 前缀自动计入。
 */
import * as life from './life.js';
import * as items from './items.js';
import * as craftApi from './craft.js';
import {
  RECIPES, RECIPE_BY_ID, RECIPE_LINES, HEAT_LEVELS, HEAT_BY_ID, HEAT_IDS,
  MAX_CRAFTS_PER_LIFE, ALCHEMY_ITEMS, OUTPUT_NAMES, LINE_BAG_MATS,
} from './data_recipes.js';

/* 新产物注册进 items 表：储物袋、百宝阁、斗法、渡劫都按同一份表认它们。 */
for (const it of ALCHEMY_ITEMS) {
  if (!items.BY_ID[it.id]) {
    items.BY_ID[it.id] = it;
    items.ALL_ITEMS.push(it);
  }
}

const clamp = (v, a, b) => Math.max(a, Math.min(b, Number(v) || 0));
const QUALITY = ['下品', '中品', '上品', '极品'];

export { RECIPES, RECIPE_BY_ID, RECIPE_LINES, HEAT_LEVELS, HEAT_BY_ID, HEAT_IDS, MAX_CRAFTS_PER_LIFE, OUTPUT_NAMES, ALCHEMY_ITEMS };

/* ------------------------------- 存档字段 ------------------------------- */
export function ensureAlchemy(state) {
  const l = life.ensure(state);
  if (!l.alchemy || typeof l.alchemy !== 'object' || Array.isArray(l.alchemy)) {
    l.alchemy = { crafts: 0, byLine: { dan: 0, fu: 0 }, made: {}, failed: {}, tries: {} };
  }
  const a = l.alchemy;
  a.crafts = Math.max(0, Math.round(Number(a.crafts) || 0));
  if (!a.byLine || typeof a.byLine !== 'object' || Array.isArray(a.byLine)) a.byLine = {};
  for (const k of ['dan', 'fu']) a.byLine[k] = Math.max(0, Math.round(Number(a.byLine[k]) || 0));
  for (const k of ['made', 'failed', 'tries']) {
    if (!a[k] || typeof a[k] !== 'object' || Array.isArray(a[k])) a[k] = {};
    for (const id of Object.keys(a[k])) {
      const n = Number(a[k][id]);
      if (!Number.isFinite(n) || n <= 0) delete a[k][id];
      else a[k][id] = Math.floor(n);
    }
  }
  return a;
}

export function limitInfo(state) {
  const a = ensureAlchemy(state);
  return {
    used: a.crafts,
    max: MAX_CRAFTS_PER_LIFE,
    left: Math.max(0, MAX_CRAFTS_PER_LIFE - a.crafts),
    byLine: { dan: a.byLine.dan || 0, fu: a.byLine.fu || 0 },
  };
}

/* ------------------------------- 材料 ------------------------------- */
export function matName(id) {
  if (life.ITEMS[id]) return life.ITEMS[id].name;
  if (craftApi.MAT[id]) return craftApi.MAT[id].name;
  if (OUTPUT_NAMES[id]) return OUTPUT_NAMES[id];
  const it = items.BY_ID[id];
  return it ? it.name : id;
}

export function matCount(state, id) {
  if (typeof id === 'string' && id.startsWith('m_')) return craftApi.matCount(state, id);
  const l = life.ensure(state);
  return l.bag[id] || 0;
}

function takeMat(state, id, n) {
  if (typeof id === 'string' && id.startsWith('m_')) return craftApi.takeMat(state, id, n);
  return life.takeItem(state, id, n);
}

function giveMat(state, id, n) {
  if (n <= 0) return;
  if (typeof id === 'string' && id.startsWith('m_')) {
    craftApi.addMat(state, id, n);
    return;
  }
  const l = life.ensure(state);
  l.bag[id] = (l.bag[id] || 0) + n;
}

export function needDetail(state, recipe) {
  if (!recipe) return [];
  return Object.entries(recipe.need || {}).map(([id, n]) => ({
    id,
    name: matName(id),
    need: n,
    have: matCount(state, id),
    ok: matCount(state, id) >= n,
  }));
}

/** 面板材料栏：袋中常用料 + 这一线手上有的 m_* 料 */
export function materialStrip(state, line = 'dan') {
  const bagKeys = LINE_BAG_MATS[line] || LINE_BAG_MATS.dan;
  const keys = [...bagKeys];
  for (const r of RECIPES.filter((x) => x.line === line)) {
    for (const id of Object.keys(r.need || {})) {
      if (id.startsWith('m_') && !keys.includes(id) && matCount(state, id) > 0) keys.push(id);
    }
  }
  return keys.map((id) => ({ id, name: matName(id), n: matCount(state, id) }));
}

/* ------------------------------- 成丹率 / 品质 ------------------------------- */
/** 成丹率拆开给面板看：每个数都能追到出处，不是黑箱。 */
export function successParts(state, recipe, heatId = 'wu') {
  const l = life.ensure(state);
  const a = ensureAlchemy(state);
  const heat = HEAT_BY_ID[heatId] || HEAT_BY_ID.wu;
  const sp = state.spirit || {};
  const base = Number(recipe.success) || 0.7;
  const mastery = Math.min(0.08, (a.made[recipe.id] || 0) * 0.02);
  const path = l.craft && l.craft.paths && l.craft.paths[recipe.line] ? 0.04 : 0;
  let spirit = 0;
  const traits = Array.isArray(sp.traits) ? sp.traits : [];
  if (recipe.line === 'dan') {
    if (sp.element === 'fire' || sp.element === 'wood') spirit += 0.04;
    if (traits.some((t) => t && t.id === 'danxin')) spirit += 0.04;
  } else {
    if (sp.element === 'metal' || sp.element === 'water') spirit += 0.03;
    if (traits.some((t) => t && t.id === 'shenshi')) spirit += 0.02;
  }
  const karma = -Math.min(0.05, Math.max(0, l.karma || 0) * 0.015);
  const heatDelta = Number(heat.successDelta) || 0;
  const total = clamp(base + heatDelta + mastery + path + spirit + karma, 0.05, 0.95);
  return {
    base, heat: heatDelta, mastery, path, spirit, karma,
    total, pct: Math.round(total * 100),
    basePct: Math.round(base * 100),
    noHeatPct: Math.round(clamp(base + mastery + path + spirit + karma, 0.05, 0.95) * 100),
  };
}

export const successRate = (state, recipe, heatId = 'wu') =>
  successParts(state, recipe, heatId).total;

export function qualityFor(state, recipe, heatId = 'wu') {
  const a = ensureAlchemy(state);
  const heat = HEAT_BY_ID[heatId] || HEAT_BY_ID.wu;
  let i = QUALITY.indexOf(recipe.outQuality || '下品');
  if (i < 0) i = 0;
  i += Number(heat.qualityDelta) || 0;
  // 同一张方子成过 5 次，手熟再抬一档
  if ((a.made[recipe.id] || 0) >= 5) i += 1;
  return QUALITY[Math.max(0, Math.min(QUALITY.length - 1, i))];
}

/* ------------------------------- 能不能开这一炉 ------------------------------- */
export function canCraft(state, recipeOrId, heatId = 'wu', opts = {}) {
  const recipe = typeof recipeOrId === 'string' ? RECIPE_BY_ID[recipeOrId] : recipeOrId;
  if (!recipe) return { ok: false, why: '没有这张方子。', code: 'recipe' };
  if (!HEAT_BY_ID[heatId]) return { ok: false, why: '不认得这个火候。', code: 'heat' };
  const lim = limitInfo(state);
  if (lim.left <= 0) {
    return { ok: false, why: `此生开炉已满 ${lim.max} 炉。炉子该歇了，丹方还在。`, code: 'limit' };
  }
  if (opts.ignoreMats) return { ok: true };
  const need = needDetail(state, recipe);
  const lack = need.filter((x) => !x.ok);
  if (lack.length) {
    return {
      ok: false,
      code: 'mats',
      lack,
      why: `还差：${lack.map((x) => `${x.name}×${x.need - x.have}`).join('、')}`,
    };
  }
  return { ok: true };
}

/* ------------------------------- 开炉 / 落笔 ------------------------------- */
export function craft(state, recipeId, heatId = 'wu', opts = {}) {
  const recipe = RECIPE_BY_ID[recipeId];
  if (!recipe) return { ok: false, why: '没有这张方子。' };
  const heat = HEAT_BY_ID[heatId];
  if (!heat) return { ok: false, why: '不认得这个火候。' };
  const gate = canCraft(state, recipe, heat.id);
  if (!gate.ok) return { ok: false, why: gate.why, code: gate.code, lack: gate.lack };

  const l = life.ensure(state);
  const a = ensureAlchemy(state);
  const rng = typeof opts.rng === 'function' ? opts.rng : Math.random;
  const cfg = RECIPE_LINES[recipe.line] || RECIPE_LINES.dan;

  /* 先投料：失败时按火候退回一部分（不足一份按一份损）。 */
  const paid = {};
  for (const [id, n] of Object.entries(recipe.need || {})) {
    takeMat(state, id, n);
    paid[id] = n;
  }

  const years = Math.max(1, (recipe.years || 1) + (heat.extraYears || 0));
  const yearBefore = l.year;
  life.spend(state, years);
  const spentYears = l.year - yearBefore;

  a.crafts += 1;
  a.byLine[recipe.line] = (a.byLine[recipe.line] || 0) + 1;
  a.tries[recipe.id] = (a.tries[recipe.id] || 0) + 1;

  const parts = successParts(state, recipe, heat.id);
  const roll = rng();
  const success = roll < parts.total;
  /* W7-D3：只把这一掷的落点回传给演出层（差一点/差多少），不增加随机调用、不改成算与结果。 */
  const rollPct = Math.round(roll * 1000) / 10;
  const marginPct = Math.max(0, Math.round(Math.abs(parts.total - roll) * 1000) / 10);
  const nearMiss = !success && (roll - parts.total) <= 0.1;
  const quality = qualityFor(state, recipe, heat.id);
  const lim = limitInfo(state);

  if (!success) {
    a.failed[recipe.id] = (a.failed[recipe.id] || 0) + 1;
    const refunded = {};
    if (heat.failKeep === 'half') {
      for (const [id, n] of Object.entries(paid)) {
        const ref = Math.floor(n / 2);
        if (ref > 0) {
          giveMat(state, id, ref);
          refunded[id] = ref;
        }
      }
    }
    let wound = null;
    if (heat.failWound > 0) {
      const wRoll = rng();
      if (heat.failWound >= 1 || wRoll < heat.failWound) {
        wound = life.addWound(state, recipe.line === 'dan'
          ? { name: '炸炉烫伤', years: 2, pen: 0.14, note: '炉盖掀起来，半边袖子烧没了。' }
          : { name: '符火灼伤', years: 2, pen: 0.1, note: '符纸烧成一团，手背上燎起一串水泡。' });
      }
    }
    let spanLoss = 0;
    if (heat.failSpan) {
      life.addSpanYears(state, -heat.failSpan);
      spanLoss = heat.failSpan;
    }
    const lostBits = Object.entries(paid)
      .map(([id, n]) => {
        const ref = refunded[id] || 0;
        return `${matName(id)} −${n - ref}${ref ? `（收回 ${ref}）` : ''}`;
      })
      .join('、');
    const tail = [
      lostBits,
      spentYears ? `耗 ${spentYears} 年` : '',
      wound ? wound.name : '',
      spanLoss ? `折寿 ${spanLoss} 年` : '',
    ].filter(Boolean).join(' · ');
    life.log(state, 'omen', `第 ${l.year} 年，你${cfg.verb}没成：${recipe.name}（${heat.name}）。${tail}。`);
    return {
      ok: true,
      success: false,
      recipeId: recipe.id,
      recipeName: recipe.name,
      line: recipe.line,
      heat: heat.id,
      heatName: heat.name,
      chance: parts.total,
      chancePct: parts.pct,
      roll,
      rollPct,
      marginPct,
      nearMiss,
      parts,
      years: spentYears,
      paid,
      refunded,
      wound,
      spanLoss,
      quality: null,
      itemId: null,
      n: 0,
      msg: heat.failText || recipe.failText || '炉里只剩一层灰。',
      failText: recipe.failText || '',
      left: lim.left,
      used: lim.used,
      max: lim.max,
      logs: [`${cfg.verb}未成 · ${recipe.name} · ${heat.name}`, tail],
    };
  }

  a.made[recipe.id] = (a.made[recipe.id] || 0) + 1;
  let n = Math.max(1, recipe.outN || 1);
  let extra = false;
  if (heat.extraOutChance > 0 && rng() < heat.extraOutChance) { n += 1; extra = true; }
  items.add(state, recipe.out, n, quality);
  const outItem = items.BY_ID[recipe.out] || {};
  if (outItem.kind === 'pill' || recipe.out.startsWith('p_')) life.notePill(state, quality);
  life.mindDo(state, recipe.line === 'dan' ? 'brew' : 'craft_fu', 1);
  life.log(state, recipe.line === 'dan' ? 'deed' : 'omen',
    `第 ${l.year} 年，你${cfg.verb}成了${recipe.name}（${quality}）×${n}${extra ? '，火候多逼出一件' : ''}。`);
  return {
    ok: true,
    success: true,
    recipeId: recipe.id,
    recipeName: recipe.name,
    line: recipe.line,
    heat: heat.id,
    heatName: heat.name,
    chance: parts.total,
    chancePct: parts.pct,
    roll,
    rollPct,
    marginPct,
    nearMiss: false,
    parts,
    years: spentYears,
    paid,
    refunded: {},
    wound: null,
    spanLoss: 0,
    quality,
    itemId: recipe.out,
    itemName: OUTPUT_NAMES[recipe.out] || outItem.name || recipe.name,
    n,
    extra,
    msg: recipe.okText || '成了。',
    left: lim.left,
    used: lim.used,
    max: lim.max,
    logs: [`${cfg.verb}成了 · ${recipe.name}（${quality}）×${n}`, `${cfg.verb} · 耗 ${spentYears} 年`],
  };
}

/* ------------------------------- 就地取材 ------------------------------- */
export function gather(state, line = 'dan', opts = {}) {
  const rng = typeof opts.rng === 'function' ? opts.rng : Math.random;
  const ln = line === 'fu' ? 'fu' : 'dan';
  const cfg = RECIPE_LINES[ln];
  const l = life.ensure(state);
  const before = {};
  const note = (id) => { if (before[id] == null) before[id] = matCount(state, id); };

  life.spend(state, 1);
  if (ln === 'fu') {
    note('herb'); life.addItem(state, 'herb', 1);
    note('hide'); life.addItem(state, 'hide', 1);
    note('blood'); life.addItem(state, 'blood', 1);
    const fm = ['m_fu_huangzhi', 'm_fu_yinzhu'];
    const pick = fm[Math.floor(rng() * fm.length) % fm.length];
    note(pick); craftApi.addMat(state, pick, 1);
    life.mindDo(state, 'herb', 1);
  } else {
    note('herb'); life.addItem(state, 'herb', 2);
    const pool = ['m_yuncao', 'm_zhusha', 'm_chenhui', 'm_tongyou', 'm_han_sui'];
    const pick = pool[Math.floor(rng() * pool.length) % pool.length];
    note(pick); craftApi.addMat(state, pick, 1);
    life.mindDo(state, 'herb', 2);
  }
  const got = Object.keys(before).map((id) => ({ id, name: matName(id), n: matCount(state, id) - before[id] })).filter((x) => x.n > 0);
  const names = got.map((x) => `${x.name}×${x.n}`).join('、');
  life.log(state, 'deed', `第 ${l.year} 年，你在${cfg.place}取了${names}。`);
  return { ok: true, line: ln, years: 1, got, names };
}

/* ------------------------------- 丹匣 / 符囊 ------------------------------- */
export function ownedProducts(state) {
  const l = life.ensure(state);
  const seen = new Set();
  const out = [];
  for (const r of RECIPES) {
    if (seen.has(r.out)) continue;
    seen.add(r.out);
    const n = items.count(state, r.out);
    if (n <= 0) continue;
    const it = items.BY_ID[r.out] || {};
    const q = (l.itemQ && l.itemQ[r.out]) || (it.kind === 'pill' ? (l.pillGrade || '中品') : '中品');
    out.push({
      id: r.out,
      name: it.name || OUTPUT_NAMES[r.out] || r.name,
      n,
      quality: q,
      kind: it.kind || (r.out.startsWith('p_') ? 'pill' : 'charm'),
      where: it.where || ['any'],
      desc: it.desc || '',
    });
  }
  return out;
}

/* 用一件产物：走 items.use（品质倍率/日志统一），再补上这张卡自己的效果。 */
export function useItem(state, id, ctx = 'any') {
  const it = items.BY_ID[id];
  if (!it) return { ok: false, why: '这东西用不了。' };
  const res = items.use(state, id, ctx);
  if (!res.ok) return res;
  const notes = res.notes || (res.notes = []);
  if (id === 'p_liaoshang') {
    const w = life.healWound(state);
    if (w) notes.push(`${w.name}好了`);
  }
  if (id === 'p_jianyi' || id === 't_jianyi') {
    const got = life.addIntent(state, 1);
    if (got) notes.push(`剑意 +${got}`);
  }
  return res;
}

/* 仅供测试/模拟：这一世还能不能凑出下一炉的材料（不看 UI）。 */
export function canEverCraft(state, recipeId) {
  const r = RECIPE_BY_ID[recipeId];
  if (!r) return false;
  const lim = limitInfo(state);
  if (lim.left <= 0) return false;
  return needDetail(state, r).every((x) => x.ok);
}
