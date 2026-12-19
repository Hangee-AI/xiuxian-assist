/* 灵墟 · 分享卡模型（W7-F4）
 * ------------------------------------------------------------------
 * 只把这一世已结算的公开字段摘出来，交给 share-card.js 排版：
 *   第 N 世 / 享年 / 境界 / 命格 / 结局 / 一句判词 / 因果账笔数 / 最难忘的一张卡。
 * 不读玩家姓名、性别、账号、设备、IP、时间戳、存档原文，也不写任何存储。
 *
 * 口径：
 *   - 第 N 世：codex.lives(state)（跨世百册按 seed 计；单档/新档至少 1）。
 *   - 享年：life.year；境界：life.rankOf(state).name。
 *   - 命格：life.fates.current(state).name；没选就是空，卡片显示「未择命格」。
 *   - 结局/判词：life.deathEnding(state)（与结局页/大限页同一份）；「出」走 departed。
 *   - 因果账笔数：这一世开过的账 = 挂着 + 已了结 + 散掉的（三处互斥，不重复计）。
 *   - 最难忘的一张卡：这一世 choices 里带 key 的（主线/章节/一次性关键卡）最后一张；
 *     没有 key 卡就退到最后一张有标题的卡；再没有就空着。
 */

import * as life from './life.js';
import * as codex from './codex.js';

/** 这一世是否已经收场（用于标题页入口判断，避免把「渡劫成功但继续修行」误当结局）。 */
export function isEndedLife(state) {
  const l = state && state.life;
  if (!l || typeof l !== 'object') return false;
  if (l.story && l.story.flags && l.story.flags.departed) return true;
  if (l.flags && l.flags.endingRecorded) return true;
  try {
    const d = life.deathEnding(state);
    return !!(d && d.key);
  } catch { return false; }
}

function pickEnding(state, opts) {
  if (opts.ending && (opts.ending.title || opts.ending.key)) {
    const e = opts.ending;
    return {
      key: e.key || '',
      title: e.title || e.key || '—',
      verdict: e.verdict || e.lines?.[0] || '',
    };
  }
  let d = null;
  try { d = life.deathEnding(state); } catch { d = null; }
  if (d && d.key) {
    return {
      key: d.key,
      title: d.title || d.key,
      verdict: d.verdict || (Array.isArray(d.lines) ? d.lines[0] : '') || '',
    };
  }
  // 非十二结局的大限（未竟 / 身死 / 终）：只用于结局页当场生成，不冒充十二结局。
  if (opts.fallbackEnding && (opts.fallbackEnding.title || opts.fallbackEnding.verdict)) {
    return {
      key: '',
      title: opts.fallbackEnding.title || '终',
      verdict: opts.fallbackEnding.verdict || '',
    };
  }
  return null;
}

function pickMemorable(l) {
  const choices = Array.isArray(l.choices)
    ? l.choices.filter((c) => c && typeof c.title === 'string' && c.title.trim())
    : [];
  if (!choices.length) return null;
  const keyed = choices.filter((c) => c.key);
  const pick = (keyed.length ? keyed : choices).slice(-1)[0];
  return {
    title: pick.title.trim(),
    option: typeof pick.t === 'string' ? pick.t.trim() : '',
    year: Number.isFinite(+pick.y) ? Math.max(0, Math.round(+pick.y)) : 0,
  };
}

function ledgerCounts(l) {
  const active = Array.isArray(l.ledger) ? l.ledger.length : 0;
  const done = l.ledgerDone && typeof l.ledgerDone === 'object' ? Object.keys(l.ledgerDone).length : 0;
  const lost = l.ledgerLost && typeof l.ledgerLost === 'object' ? Object.keys(l.ledgerLost).length : 0;
  return { total: active + done + lost, active, done, lost };
}

export function buildShareCardModel(state, opts = {}) {
  const l = life.ensure(state);
  const rank = life.rankOf(state);
  let fateName = '';
  try {
    const f = life.fates && life.fates.current ? life.fates.current(state) : null;
    fateName = f && f.name ? f.name : '';
  } catch { fateName = ''; }
  let lifeNo = Number.isFinite(+opts.lifeNo) && +opts.lifeNo > 0 ? Math.round(+opts.lifeNo) : 0;
  if (!lifeNo) {
    try { lifeNo = codex.lives(state); } catch { lifeNo = 1; }
  }
  const ending = pickEnding(state, opts);
  return {
    brand: '灵墟',
    lifeNo: Math.max(1, lifeNo || 1),
    age: Math.max(0, Math.round(Number(l.year) || 0)),
    realm: rank && rank.name ? rank.name : '—',
    fate: fateName,
    ending,
    ledger: ledgerCounts(l),
    memorable: pickMemorable(l),
    note: '本机生成 · 不外传',
  };
}
