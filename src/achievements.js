/* 灵墟 · 成就系统（K-26）
 * ------------------------------------------------------------------
 * 做什么：
 *   - 读 data_achievements.js 的定义，按当前这一世的事实判断能不能解锁；
 *   - 已解锁的记在独立键 lingxu.ach.v1（跨世保留），不碰 lingxu.save.v1；
 *   - 给面板出一份 HTML，给 HUD 一句提示。
 * 不做什么：
 *   - 不联网、不写主档、不改任何数值；Steam 同步留给 K-30（映射表已写）。
 *
 * 触发：scenes.js 每次 syncHud() 末尾调 observe(state)。它只读 state，
 * 把「年份、境界、结局、账、心事、剑狱……」折成 facts，再逐条跑 test。
 * 跨世计数（死过几次、活了多少年、见过几种结局）也在这里累计；
 * 第一次运行时会从百册（lingxu.codex.v1）补一份旧结局与旧世记录，只读不写。
 */

import { ACHIEVEMENTS, ACHIEVEMENT_GROUPS, ENDING_KEYS } from './data_achievements.js';
import * as life from './life.js';

export const ACH_KEY = 'lingxu.ach.v1';
export const ACH_VERSION = 1;

const CODEX_KEY = 'lingxu.codex.v1';
const ENDING_SET = new Set(ENDING_KEYS);
const MEM = new Map();
let preferMem = false;
let unlockSink = null;

/** 给 K-30 / Steam 留的钩子：只把本次新解锁的 { id, steam, name } 交出去，不联网。 */
export function setUnlockSink(fn) {
  unlockSink = typeof fn === 'function' ? fn : null;
}

/* localStorage 不可用（隐私模式 / 配额满 / Node 测试）时退回内存，
   至少这一局里解锁状态是连贯的；不因为存储失败把游戏拖坏。 */
function lsRead(key) {
  if (!preferMem && typeof localStorage !== 'undefined') {
    try { return localStorage.getItem(key); } catch { preferMem = true; }
  }
  const v = MEM.get(key);
  return v == null ? null : v;
}

function lsWrite(key, text) {
  MEM.set(key, text);
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(key, text);
  } catch { preferMem = true; }
}

function blankProfile() {
  return {
    v: ACH_VERSION,
    unlocked: {},
    endings: {},
    seeds: {},
    ended: {},
    codexSeeded: 0,
    stats: { lives: 0, deaths: 0, finished: 0, totalYears: 0, bestYear: 0, bestRank: 0 },
  };
}

function num(v, fallback = 0) {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

function sanitize(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return blankProfile();
  const p = blankProfile();
  p.v = ACH_VERSION;
  if (raw.unlocked && typeof raw.unlocked === 'object' && !Array.isArray(raw.unlocked)) {
    for (const [k, at] of Object.entries(raw.unlocked)) {
      if (!k || k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
      p.unlocked[k] = Number.isFinite(Number(at)) ? Number(at) : 0;
    }
  }
  if (raw.endings && typeof raw.endings === 'object' && !Array.isArray(raw.endings)) {
    for (const k of ENDING_KEYS) if (raw.endings[k]) p.endings[k] = num(raw.endings[k], 1) || 1;
  }
  for (const key of ['seeds', 'ended']) {
    const src = raw[key];
    if (!src || typeof src !== 'object' || Array.isArray(src)) continue;
    for (const [k, v] of Object.entries(src)) {
      if (!k || k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
      p[key][k] = key === 'seeds' ? num(v) : (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
    }
  }
  p.codexSeeded = raw.codexSeeded ? 1 : 0;
  const s = raw.stats && typeof raw.stats === 'object' && !Array.isArray(raw.stats) ? raw.stats : {};
  for (const k of ['deaths', 'finished', 'totalYears', 'bestYear', 'bestRank']) p.stats[k] = num(s[k]);
  p.stats.lives = Math.max(1, Object.keys(p.seeds).length);
  return p;
}

function readProfile() {
  const raw = lsRead(ACH_KEY);
  if (!raw) return blankProfile();
  try { return sanitize(JSON.parse(raw)); } catch { return blankProfile(); }
}

function writeProfile(p) {
  p.v = ACH_VERSION;
  p.stats.lives = Math.max(1, Object.keys(p.seeds).length);
  try { lsWrite(ACH_KEY, JSON.stringify(p)); } catch { /* 内存兜底已写 */ }
}

/* 第一次运行：从百册补旧结局、旧世、累计年数。只读，不写百册。 */
function seedFromCodex(p) {
  if (p.codexSeeded) return false;
  p.codexSeeded = 1;
  let d = null;
  try {
    const raw = lsRead(CODEX_KEY);
    d = raw ? JSON.parse(raw) : null;
  } catch { return true; }
  if (!d || typeof d !== 'object') return true;
  const endings = d.cats && d.cats.endings;
  if (endings && typeof endings === 'object' && !Array.isArray(endings)) {
    for (const k of ENDING_KEYS) if (endings[k] && !p.endings[k]) p.endings[k] = 1;
  }
  if (d.seeds && typeof d.seeds === 'object' && !Array.isArray(d.seeds)) {
    for (const k of Object.keys(d.seeds)) {
      if (k && k !== '__proto__' && k !== 'constructor' && k !== 'prototype' && !p.seeds[k]) p.seeds[k] = 0;
    }
  }
  // 百册的 finished 只说明「这一世结算过」，没有年份与死因；
  // 先占住 seed，免得读旧档时把同一世再算一次年数。
  if (d.finished && typeof d.finished === 'object' && !Array.isArray(d.finished)) {
    for (const k of Object.keys(d.finished)) {
      if (k && k !== '__proto__' && k !== 'constructor' && k !== 'prototype' && !p.ended[k]) {
        p.ended[k] = { year: 0, ending: '', dead: false, seeded: 1 };
      }
    }
  }
  const total = num(d.totalYears);
  if (total > p.stats.totalYears) p.stats.totalYears = total;
  p.stats.finished = Math.max(num(p.stats.finished), Object.keys(p.ended).length);
  return true;
}

/* 这一世算不算「收场了」。见 life.endingOf / heirEnding / showDeath 的口径：
   走出去、寿终有传、渡劫站住都算；渡劫失败但人还活着不算。 */
function detectEnding(state) {
  try {
    if (life.flagOf(state, 'departed')) return 'out';
    const dead = life.isDead(state);
    // 寿终优先看「传」：与 showDeath 的 heirEnding 口径一致。
    if (dead) {
      if (life.heirEnding(state)) return 'heir';
      if (!state.tribulation) return '';
      return state.tribulation.ok ? life.endingOf(state, true).key : 'thunder';
    }
    if (state.tribulation && state.tribulation.ok) return life.endingOf(state, true).key;
    if (state.tribulation && state.tribulation.ok === false) return 'thunder';
  } catch { /* 数据不全时宁可不判，也不要把人卡住 */ }
  return '';
}

function buildFacts(state, p) {
  const l = life.ensure(state);
  const jiazi = Object.keys(l.jiaziLog || {}).filter((k) => !k.endsWith('_taken')).length;
  const ending = detectEnding(state);
  const seenEndings = p.endings || {};
  const endingCount = ENDING_KEYS.filter((k) => seenEndings[k]).length;
  const seed = String(l.seed || l.bornAt || '');
  return {
    seed,
    year: num(l.year),
    dead: life.isDead(state),
    rankIndex: life.realmIndex(state),
    spirit: !!state.spirit,
    sword: !!(state.sword || (l.bag && l.bag.sword)),
    pillGrade: l.pillGrade || '',
    mindDone: Object.keys(l.mindDone || {}).length,
    ledgerDone: Object.keys(l.ledgerDone || {}).length,
    evCount: num(l.evCount),
    way: l.way || '',
    daoPartner: !!l.daoLv,
    disciple: !!l.disciple,
    elder: !!l.elder,
    mount: !!l.mount,
    jiazi,
    dungeonDeepest: num(l.dungeon && l.dungeon.deepest),
    dungeonCleared: !!(l.dungeon && l.dungeon.cleared),
    dslBest: num(l.dsl && l.dsl.best),
    ending,
    seenEndings,
    stats: {
      lives: Math.max(1, Object.keys(p.seeds || {}).length),
      deaths: num(p.stats && p.stats.deaths),
      finished: num(p.stats && p.stats.finished),
      totalYears: num(p.stats && p.stats.totalYears),
      bestYear: num(p.stats && p.stats.bestYear),
      bestRank: num(p.stats && p.stats.bestRank),
      endingCount,
    },
  };
}

/**
 * 观测一次当前这一世：累计跨世数字、判成就、返回本次新解锁的成就数组。
 * 没变化就不写 localStorage；重复调用不会重复提示。
 */
export function observe(state) {
  if (!state) return [];
  const p = readProfile();
  let dirty = false;

  if (!p.codexSeeded) {
    seedFromCodex(p);
    dirty = true;
  }

  const f0 = buildFacts(state, p);
  const seedKey = f0.seed && !['__proto__', 'constructor', 'prototype'].includes(f0.seed) ? f0.seed : '';

  if (f0.ending && ENDING_SET.has(f0.ending) && !p.endings[f0.ending]) {
    p.endings[f0.ending] = 1;
    dirty = true;
  }

  if (seedKey) {
    if (!p.seeds[seedKey]) {
      p.seeds[seedKey] = f0.year;
      dirty = true;
    } else if (num(p.seeds[seedKey]) < f0.year) {
      p.seeds[seedKey] = f0.year;
      dirty = true;
    }
  }

  // 这一世收场：只记一次，死了算 death，渡劫站住 / 走出去算 finished。
  const lifeOver = f0.dead || f0.ending === 'out' || !!(state.tribulation && state.tribulation.ok);
  if (seedKey && lifeOver && !p.ended[seedKey]) {
    p.ended[seedKey] = { year: f0.year, ending: f0.ending || '', dead: !!f0.dead };
    p.stats.finished = num(p.stats.finished) + 1;
    p.stats.totalYears = num(p.stats.totalYears) + f0.year;
    if (f0.dead) p.stats.deaths = num(p.stats.deaths) + 1;
    dirty = true;
  }

  if (f0.year > num(p.stats.bestYear)) { p.stats.bestYear = f0.year; dirty = true; }
  if (f0.rankIndex > num(p.stats.bestRank)) { p.stats.bestRank = f0.rankIndex; dirty = true; }

  const f = buildFacts(state, p);
  const newly = [];
  for (const a of ACHIEVEMENTS) {
    if (p.unlocked[a.id]) continue;
    let ok = false;
    try { ok = !!a.test(f); } catch { ok = false; }
    if (ok) {
      p.unlocked[a.id] = Date.now();
      newly.push(a);
      dirty = true;
    }
  }

  if (dirty) writeProfile(p);
  if (newly.length && unlockSink) {
    try {
      unlockSink(newly.map((a) => ({ id: a.id, steam: a.steam, name: a.name })));
    } catch { /* 外部同步失败不影响本地成就 */ }
  }
  return newly;
}

/** HUD 提示用：一次解锁太多时别把 toast 撑满一行。 */
export function announce(list) {
  if (!Array.isArray(list) || !list.length) return '';
  const names = list.slice(0, 3).map((a) => a.name);
  const tail = list.length > 3 ? ` 等 ${list.length} 项` : '';
  return `成就解锁 · ${names.join('、')}${tail}`;
}

/** 只读摘要，面板与调试用；不触发解锁。 */
export function summary() {
  const p = readProfile();
  const total = ACHIEVEMENTS.length;
  const got = ACHIEVEMENTS.filter((a) => p.unlocked[a.id]).length;
  return {
    key: ACH_KEY,
    total,
    got,
    left: total - got,
    endings: ENDING_KEYS.filter((k) => p.endings[k]).length,
    stats: { ...p.stats },
  };
}

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;',
}[c]));

/** 成就面板：分组列全部条目；未达成的隐藏成就只露「？？？」。 */
export function panelHtml() {
  const p = readProfile();
  const total = ACHIEVEMENTS.length;
  const got = ACHIEVEMENTS.filter((a) => p.unlocked[a.id]).length;
  const pct = total ? Math.round((got / total) * 100) : 0;
  const endingCount = ENDING_KEYS.filter((k) => p.endings[k]).length;

  const sections = ACHIEVEMENT_GROUPS.map((g) => {
    const list = ACHIEVEMENTS.filter((a) => a.group === g.id);
    const gn = list.filter((a) => p.unlocked[a.id]).length;
    const rows = list.map((a) => {
      const on = !!p.unlocked[a.id];
      const secret = a.hidden && !on;
      const name = secret ? '？？？' : a.name;
      const desc = on ? a.desc : secret ? '还没到该知道的时候。' : (a.hint || a.desc);
      return `<div class="ach-row${on ? ' on' : ''}${secret ? ' secret' : ''}">
        <div class="ach-seal" aria-hidden="true">${on ? esc(a.icon || '成') : '？'}</div>
        <div class="ach-main"><b>${esc(name)}</b><em>${esc(desc)}</em></div>
        <div class="ach-state">${on ? '已达成' : '未达成'}</div>
      </div>`;
    }).join('');
    return `<section class="ach-group">
      <div class="ach-group-head"><b>${esc(g.name)}</b><span>${esc(g.note || '')}</span><em>${gn} / ${list.length}</em></div>
      ${rows}
    </section>`;
  }).join('');

  return `<div class="panel-title">成就<span>已达成 ${got} / ${total} · 本机记录 · 换世不丢</span></div>
    <div class="ach-bar" role="img" aria-label="成就进度 ${got} / ${total}"><i style="width:${pct}%"></i></div>
    <div class="panel-text" style="opacity:.5">跨世：第 ${p.stats.lives} 世 · 见过 ${endingCount} 种收场 · 寿终 ${p.stats.deaths} 次 · 累计 ${p.stats.totalYears} 年</div>
    <div class="panel-text" style="opacity:.56">只记在本机，不上传，也不改这一世的数值。达成时，画面一角会闪一句。</div>
    ${sections}
    <button class="btn ghost" data-close>收起（Esc）</button>`;
}
