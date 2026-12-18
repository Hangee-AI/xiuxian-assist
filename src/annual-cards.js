/* 灵墟 · W7-D4 年度行动 2.0（选择感）
 * ----------------------------------------------------------------------------
 * 纯展示层：每年按境界 / 状态从六种年度行动里挑出 3 张行动卡，
 * 每张写清「收益 / 风险 / 耗时」，点选后给出「这一年会失去什么」确认清单。
 *
 * 边界：
 *   - 只读 life.js 的 actionList / actionOptions / recommendedAction 等只读接口；
 *   - 不改任何数值公式、不写 state、不改存档 key、不改路由；
 *   - 实际结算仍由 scenes.js 调 life.resolveAction(state, actionId, optionId,{mode:'v2'})。
 * 这样 40 世模拟与既有 test-actions 的数值结果完全不变。
 */
import * as life from './life.js';

export const ANNUAL_CARD_TAGS = Object.freeze({
  seclude: '修炼',
  travel: '历练',
  visit: '访友',
  work: '营生',
  explore: '探后山',
  rest: '休养',
});

/* 动效预算：正常 220ms 卡面入场 + 2×60ms 错峰 = 340ms 视觉到位，
 * 自动遮挡/阻塞硬上限 500ms（实测 1440/390 均 <450ms）；
 * reduceMotion / 低画质统一走 degraded（0ms，静态直接可读）。 */
export const ANNUAL_CARD_TIMING = Object.freeze({
  normal: Object.freeze({
    revealMs: 340,
    cardInMs: 220,
    staggerMs: 60,
    confirmMs: 180,
    blockMs: 500,
  }),
  degraded: Object.freeze({
    revealMs: 0,
    cardInMs: 0,
    staggerMs: 0,
    confirmMs: 0,
    blockMs: 0,
  }),
});

export function isDegradedEnv(opts = {}) {
  return !!(opts.reduceMotion || opts.lowQuality || opts.systemReduced);
}

export function timingFor(opts = {}) {
  return isDegradedEnv(opts) ? ANNUAL_CARD_TIMING.degraded : ANNUAL_CARD_TIMING.normal;
}

const SAFE_RISK = Object.freeze({
  seclude: '不伤身、不致死；只是少一年',
  travel: '路活少给；不伤身、不致死',
  visit: '无人可访时只带回一点小东西',
  work: '若道行封顶只算空忙；不伤身',
  explore: '按小玩法规则结算；不伤本年',
  rest: '无伤身之险；只是少一年',
});

function safe(fn, dflt) {
  try {
    const v = fn();
    return v === undefined || v === null ? dflt : v;
  } catch {
    return dflt;
  }
}

function hashStr(s) {
  let h = 2166136261;
  const str = String(s || '');
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function pillCountOf(l) {
  let n = Number((l.bag || {}).pill) || 0;
  for (const [k, v] of Object.entries(l.items || {})) {
    if (/^p_/.test(k)) n += Number(v) || 0;
  }
  return n;
}

/** 读当前局面里与「按境界/状态挑牌」有关的只读事实。 */
export function handFacts(state) {
  const l = life.ensure(state);
  const year = l.year;
  const realm = safe(() => life.realmIndex(state), 0);
  const dao = safe(() => life.daoOf(state), 0);
  const cap = safe(() => life.daoCap(state), Infinity);
  const flow = safe(() => life.yearFlowOf(state), 1);
  const left = safe(() => life.yearsLeft(state), Math.max(0, (l.span || 0) - year));
  const wounds = (l.wounds || []).filter((w) => w && ((w.until || 0) >= year || !w.until));
  const minds = (l.mind || []).filter((m) => m && !(l.mindDone && l.mindDone[m.id]) && !(l.mindLost && l.mindLost[m.id]));
  const party = safe(() => life.partyOf(state).length, 0);
  const lingshi = Number(l.lingshi) || 0;
  const hasSpirit = !!(state.spirit && state.spirit.purity);
  const hasSword = !!(l.bag && l.bag.sword);
  const pills = pillCountOf(l);
  const knownPeople = Object.keys(l.met || {}).filter((id) => l.met[id]).length;
  const rec = safe(() => life.recommendedAction(state), null);
  return {
    l, year, realm, dao, cap, flow, left, wounds, minds, party,
    lingshi, hasSpirit, hasSword, pills, knownPeople, rec,
    nearCap: cap !== Infinity && dao >= cap - 1,
    rankName: safe(() => life.rankOf(state).name, ''),
  };
}

/* 按境界 / 状态打分：强信号（受伤、有事牵挂、缺灵石、道行顶边、首年无灵根、
   同行/有人可访、高境）优先，其余用 seed+year 做小幅错峰，保证每年手牌有变化。 */
function scoreCard(actionId, facts) {
  let s = 10;
  if (actionId === 'seclude') {
    if (facts.nearCap) s += 95;
    if (facts.realm >= 1) s += 30;
    if (facts.realm >= 2) s += 15;
    if (facts.left <= 15) s -= 10;
  } else if (actionId === 'travel') {
    if (!facts.hasSpirit) s += 120;
    if (facts.year <= 17) s += 55;
    s += facts.realm >= 1 ? 35 : 15;
  } else if (actionId === 'visit') {
    if (facts.minds.length) s += 105;
    if (facts.party) s += 50;
    s += Math.min(30, facts.knownPeople * 3);
    if (facts.year >= 18) s += 8;
  } else if (actionId === 'work') {
    if (facts.lingshi < 12) s += 100;
    else if (facts.lingshi < 30) s += 45;
    if (facts.pills > 0) s += 35;
    if (facts.year >= 16) s += 10;
  } else if (actionId === 'explore') {
    if (facts.hasSword) s += 45;
    if (facts.realm >= 1) s += 30;
    if (facts.year >= 17) s += 12;
    if (facts.wounds.length) s -= 35;
    if (facts.left <= 12) s -= 25;
  } else if (actionId === 'rest') {
    if (facts.wounds.length) s += 110;
    if (facts.left <= 18) s += 45;
    if (facts.realm === 0) s += 18;
  }
  if (facts.rec && facts.rec.id === actionId) s += 80;
  const seed = Number(facts.l.seed || facts.l.bornAt || 1) >>> 0;
  // 年度轮换：0–25 分的确定性错峰，状态强信号（≥80）仍压得住；同年同档同牌、换年换手。
  const jitter = (hashStr(`${seed}|${facts.year}|${actionId}`) % 251) / 10;
  return s + jitter;
}

function parsePreview(preview, actionId, optionId, facts) {
  const raw = String(preview || '');
  const parts = raw.split(/\s*·\s*/).map((s) => s.trim()).filter(Boolean);
  const gains = [];
  const risks = [];
  const costs = [];
  const timeParts = [];
  for (const part of parts) {
    if (/^(耗\s*\d+\s*年|进入|不占本年|耗时按玩法)/.test(part)) { timeParts.push(part); continue; }
    if (/^服\s*\d+\s*颗丹/.test(part)) { costs.push(part); continue; }
    if (/^卖\s*\d+\s*颗丹/.test(part)) { costs.push(part); continue; }
    const pct = /\d+\s*%/.test(part);
    const heal = /(养好|回满|回半|回复|气血回)/.test(part);
    const neg = !heal && /(检定|成算|败：|受伤|旧伤|再折|折\s*\d|抄岔|出事|空手|压价|减半|一半|只悟|只拿|少给|大凶|遇袭|没成)/.test(part);
    const moneyLoss = !heal && /[-−]\s*\d/.test(part) && !/\+/.test(part);
    if (neg || moneyLoss) {
      risks.push(part);
      if (moneyLoss && !pct) costs.push(part);
    } else if (pct) {
      if (/只|少|空|败|伤|折|减|压|半/.test(part)) risks.push(part);
      else gains.push(part);
    } else {
      gains.push(part);
    }
  }
  // 状态相关的必付/代价（仅展示，不改结算）
  if (actionId === 'seclude' && optionId === 'mend') {
    const paid = Math.min(6 * facts.flow, Math.max(0, facts.lingshi || 0));
    for (const arr of [risks, costs]) {
      const i = arr.findIndex((x) => /^灵石\s*[-−]\s*\d+$/.test(x));
      if (i >= 0) arr[i] = `灵石 -${paid}`;
    }
    if (!costs.some((x) => /^灵石/.test(x))) costs.push(`灵石 -${paid}`);
  }
  if (actionId === 'rest' && optionId === 'pill' && !costs.some((x) => /丹/.test(x))) {
    costs.push('丹 -1');
  }
  return { gains, risks, costs, timeParts };
}

/** 单张行动卡（也供既有六种行动选项卡复用）：收益 / 风险 / 耗时。 */
export function describeAnnualOption(state, actionId, optionId) {
  const action = (life.ANNUAL_ACTIONS || {})[actionId];
  if (!action) return null;
  const allOpts = safe(() => life.actionOptions(state, actionId), []);
  const opt = allOpts.find((o) => o.id === optionId);
  if (!opt) return null;
  const facts = handFacts(state);
  const parsed = parsePreview(opt.preview, actionId, optionId, facts);
  const flow = facts.flow;
  const entry = !!opt.entry;
  const timeLabel = entry
    ? `不占本年 · 进入${(opt.entry && opt.entry.label) || '小玩法'}`
    : `耗 ${flow} 年 · 寿元 -${flow} 年`;
  const gains = parsed.gains.length ? parsed.gains : [action.reward || '看当时情形'];
  const risks = parsed.risks.length ? parsed.risks : [SAFE_RISK[actionId] || action.risk || '看当时情形'];
  return {
    actionId,
    optionId,
    tag: ANNUAL_CARD_TAGS[actionId] || action.name,
    name: action.name,
    glyph: action.glyph || '',
    sub: action.sub || '',
    desc: action.desc || '',
    optionLabel: opt.label,
    optionsCount: allOpts.length,
    preview: opt.preview || '',
    entry,
    gain: gains,
    risk: risks,
    cost: parsed.costs,
    timeLabel,
    flow: entry ? 0 : flow,
    year: facts.year,
    left: facts.left,
  };
}

/** 每年三张行动卡：按境界 / 状态从六种年度行动里挑，不重复。 */
export function buildAnnualHand(state) {
  const facts = handFacts(state);
  const acts = safe(() => life.actionList(state), []);
  const scored = acts
    .map((a) => ({ id: a.id, score: scoreCard(a.id, facts) }))
    .sort((a, b) => (b.score - a.score) || (hashStr(`${facts.year}|${a.id}`) - hashStr(`${facts.year}|${b.id}`)));
  const chosenIds = [];
  for (const row of scored) {
    if (chosenIds.length >= 3) break;
    if (facts.rec && facts.rec.id === row.id && !chosenIds.includes(row.id)) chosenIds.push(row.id);
  }
  for (const row of scored) {
    if (chosenIds.length >= 3) break;
    if (!chosenIds.includes(row.id)) chosenIds.push(row.id);
  }
  const cards = [];
  for (const id of chosenIds) {
    const opts = safe(() => life.actionOptions(state, id), []);
    if (!opts.length) continue;
    const has = (oid) => opts.find((o) => o.id === oid);
    let opt = opts[0];
    // 状态优先：有牵挂时访友默认「同某人了结心事」，有伤时休养默认「养伤调息」。
    if (id === 'visit' && facts.minds.length && has('together')) opt = has('together');
    else if (id === 'rest' && facts.wounds.length && has('recover')) opt = has('recover');
    const card = describeAnnualOption(state, id, opt.id);
    if (!card) continue;
    card.recommended = !!(facts.rec && facts.rec.id === id);
    card.recommendHint = card.recommended ? facts.rec.hint : '';
    cards.push(card);
  }
  // 极端情况下（行动池空）也不让面板空着：给三张占位只读卡。
  while (cards.length < 3) {
    const id = ['seclude', 'travel', 'rest'][cards.length];
    const c = describeAnnualOption(state, id, safe(() => life.actionOptions(state, id)[0] && life.actionOptions(state, id)[0].id, ''));
    if (c) cards.push(c); else break;
  }
  return {
    year: facts.year,
    flow: facts.flow,
    left: facts.left,
    realm: facts.realm,
    rankName: facts.rankName,
    facts: {
      wounds: facts.wounds.length,
      minds: facts.minds.length,
      lingshi: facts.lingshi,
      nearCap: facts.nearCap,
      hasSpirit: facts.hasSpirit,
    },
    cards: cards.slice(0, 3),
  };
}

/** 点选后的确认页：这一年会失去什么（只调展示，不结算）。 */
export function buildAnnualConfirm(state, actionId, optionId) {
  const card = describeAnnualOption(state, actionId, optionId);
  if (!card) return null;
  const facts = handFacts(state);
  const yearFrom = facts.year;
  const flow = card.entry ? 0 : facts.flow;
  const yearTo = yearFrom + flow;
  const leftBefore = facts.left;
  const leftAfter = Math.max(0, leftBefore - flow);
  const loses = [];
  if (card.entry) {
    loses.push({ kind: 'entry', label: '本年', text: '不占本年寿元；进入小玩法后按玩法规则结算' });
  } else {
    loses.push({ kind: 'time', label: '寿元', text: `-${flow} 年（第 ${yearFrom} 年 → 第 ${yearTo} 年；余寿 ${leftBefore} → ${leftAfter}）` });
    loses.push({ kind: 'chance', label: '光阴', text: '这一年只做这一件事，别的行动都要往后推' });
  }
  for (const c of card.cost || []) {
    if (/^服/.test(c)) {
      loses.push({ kind: 'pay', label: '必付', text: `丹 -1（${c}）` });
    } else if (/^卖/.test(c)) {
      loses.push({ kind: 'pay', label: '必付', text: c.replace(/^卖\s*/, '卖掉 ') });
    } else {
      loses.push({ kind: 'pay', label: '必付', text: c });
    }
  }
  const riskTexts = [];
  for (const r of card.risk || []) {
    if ((card.cost || []).includes(r)) continue;
    riskTexts.push(r);
  }
  const riskList = riskTexts.length ? riskTexts : [SAFE_RISK[actionId] || '看当时情形'];
  return {
    title: '这一年会失去什么',
    kicker: `第 ${yearFrom} 年 · 年度行动 2.0 · 确认`,
    actionId,
    optionId,
    tag: card.tag,
    name: card.name,
    optionLabel: card.optionLabel,
    entry: card.entry,
    flow,
    yearFrom,
    yearTo,
    leftBefore,
    leftAfter,
    loses,
    gains: card.gain,
    risks: riskList,
    gainSummary: card.gain.join(' · '),
    riskSummary: riskList.join(' · '),
    optionsCount: card.optionsCount,
  };
}

/* 兼容与测试用的只读辅助：不做随机、不写档。 */
export function cardSignature(hand) {
  return (hand && hand.cards ? hand.cards : []).map((c) => `${c.actionId}:${c.optionId}`).join('|');
}
