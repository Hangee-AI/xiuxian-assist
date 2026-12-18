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
import * as codex from './codex.js';
import { DUEL_OPPONENTS } from './data_duel.js';
import { RECIPES as G3_RECIPES } from './data_recipes.js';
import { ALL_POINTS as SJ_POINTS } from './shijing/data.js';
import { EXPLORE_SCENES, TREASURE_BOX } from './shijing/explore_data.js';
import { w7AchIcon, w7AchGroupIcon } from './icons-w7.js';

export const ACH_KEY = 'lingxu.ach.v1';
export const ACH_VERSION = 1;

const CODEX_KEY = 'lingxu.codex.v1';
const ENDING_SET = new Set(ENDING_KEYS);

/* ---------------------- G-10 新玩法成就（不改 data_achievements.js） ----------------------
 * 卡面文件清单只含 achievements.js；原有 K-26 定义保持原样，新增的「历练」分组定义在这里。 */
const DUEL_IDS = new Set(DUEL_OPPONENTS.map((o) => o.id));
const G3_RECIPE_BY_ID = Object.fromEntries(G3_RECIPES.map((r) => [r.id, r]));
const SJ_BY_SCENE = {};
for (const p of SJ_POINTS) (SJ_BY_SCENE[p.scene] || (SJ_BY_SCENE[p.scene] = [])).push(p);
const SJ_RELICS = Object.values(EXPLORE_SCENES).filter((s) => s && s.token).map((s) => ({
  scene: s.id, token: s.token, name: s.tokenName,
}));

const EXTRA_GROUPS = [
  { id: 'play', name: '历练', note: '斗法、丹符、后山——G-02/03/04 的新玩法' },
];

const EXTRA_ACHIEVEMENTS = [
  {
    id: 'duel_first', group: 'play', name: '初试斗法', icon: '斗',
    steam: 'LINGXU_DUEL_FIRST',
    desc: '剑横在面前，退路在后头。你出了第一式。',
    hint: '在任意一场斗法里出过手（胜、负、退都算）。',
    test: (f) => f.duelRuns >= 1,
  },
  {
    id: 'duel_win', group: 'play', name: '剑下站住', icon: '胜',
    steam: 'LINGXU_DUEL_WIN',
    desc: '对面收了势。你才发现自己的手一直没有抖。',
    hint: '赢下任意一场斗法。',
    test: (f) => f.duelWins >= 1,
  },
  {
    id: 'duel_six', group: 'play', name: '六种对手', icon: '敌',
    steam: 'LINGXU_DUEL_SIX',
    desc: '同门、剑灵、劫修、心魔……山里的路走多了，递剑的人也换了几茬。',
    hint: '在斗法里遇到六位不同的对手。',
    test: (f) => f.duelSeenCount >= 6,
  },
  {
    id: 'duel_all', group: 'play', name: '十六对手', icon: '全',
    steam: 'LINGXU_DUEL_ALL',
    desc: '十六种剑意都照过面。百册里那一页，终于满了。',
    hint: '在斗法里遇到全部十六位对手。',
    test: (f) => f.duelSeenCount >= 16,
  },
  {
    id: 'alch_first', group: 'play', name: '新方一炉', icon: '炉',
    steam: 'LINGXU_ALCH_FIRST',
    desc: '火候四档里挑了一档，炉盖揭开，里面终于有了东西。',
    hint: '在炼丹房按 G-03 方子成功炼成一炉。',
    test: (f) => f.recipesMade >= 1,
  },
  {
    id: 'alch_fu', group: 'play', name: '落笔成符', icon: '符',
    steam: 'LINGXU_ALCH_FU',
    desc: '朱砂落纸，最后一笔收得极稳。纸上的东西成了。',
    hint: '在炼丹房制符页成功画成一张符。',
    test: (f) => f.alchFu,
  },
  {
    id: 'alch_eight', group: 'play', name: '八方在手', icon: '方',
    steam: 'LINGXU_ALCH_EIGHT',
    desc: '丹与符各占一半，手上过的方子已经够开半间铺子。',
    hint: '在炼丹房成功炼成八张不同的方子。',
    test: (f) => f.recipesMade >= 8,
  },
  {
    id: 'alch_all', group: 'play', name: '十六方全', icon: '成',
    steam: 'LINGXU_ALCH_ALL',
    desc: '十六张方子，一张没落下。火候再变，你心里也有数了。',
    hint: '在炼丹房成功炼成全部十六张方子。',
    test: (f) => f.recipesMade >= 16,
  },
  {
    id: 'sj_enter', group: 'play', name: '入后山', icon: '山',
    steam: 'LINGXU_SJ_ENTER',
    desc: '山坳里的三道门并立着。你选了其中一条走进去。',
    hint: '进一次后山秘境寻物试炼并出山结算。',
    test: (f) => f.sjRuns >= 1,
  },
  {
    id: 'sj_clear', group: 'play', name: '三信物齐', icon: '物',
    steam: 'LINGXU_SJ_CLEAR',
    desc: '三件信物并排摆在掌心。山里的东西，终于肯认你。',
    hint: '一趟后山寻物带出三件信物。',
    test: (f) => f.sjCleared >= 1,
  },
  {
    id: 'sj_scene', group: 'play', name: '一景看全', icon: '景',
    steam: 'LINGXU_SJ_SCENE',
    desc: '同一景四处旧观都看过了。下一趟入山，路会自己把线索递来。',
    hint: '把后山秘境任一景的四处观景点全部走全。',
    test: (f) => f.sjSceneFull,
  },
  {
    id: 'sj_view20', group: 'play', name: '二十观景', icon: '览',
    steam: 'LINGXU_SJ_VIEW20',
    desc: '五景二十处，每一处都站过一会儿。观景录满了。',
    hint: '收录后山秘境全部二十处观景点。',
    test: (f) => f.sjViewpoints >= 20,
  },
  {
    id: 'sj_relic4', group: 'play', name: '四路信物', icon: '信',
    steam: 'LINGXU_SJ_RELIC4',
    desc: '听雾铃、铁索扣、长明灯花、无字碑拓——四条路各带回来一件。',
    hint: '收齐后山秘境四件信物。',
    test: (f) => f.sjRelicCount >= 4,
  },
  {
    id: 'sj_demon', group: 'play', name: '心魔破', icon: '破',
    steam: 'LINGXU_SJ_DEMON',
    desc: '它问的那句话，你答上了。影子退回影子里。',
    hint: '在后山心渊破一次心魔试炼。',
    test: (f) => f.sjDemons >= 1,
  },
  {
    id: 'sj_box', group: 'play', name: '后山宝匣', icon: '匣',
    steam: 'LINGXU_SJ_BOX',
    desc: '三件信物摆回后山账上，换回一只匣子。匣子不重，情分重。',
    hint: '用三件信物换一次后山宝匣。',
    test: (f) => f.sjBox,
  },
  {
    id: 'codex_30', group: 'play', name: '百册三十', icon: '册',
    steam: 'LINGXU_CODEX_30',
    desc: '旧册上录了三十条。死过一次之后，它们还在。',
    hint: '百册旧册累计收录 30 项。',
    test: (f) => f.codexBaseGot >= 30,
  },
  {
    id: 'codex_play30', group: 'play', name: '新册三十', icon: '新',
    steam: 'LINGXU_CODEX_PLAY30',
    desc: '斗法、丹符、后山——新玩法单列三十条，都是这一世亲手碰过的。',
    hint: '百册新玩法单列累计收录 30 项。',
    test: (f) => f.codexPlayGot >= 30,
  },
];

const ALL_ACHIEVEMENTS = [...ACHIEVEMENTS, ...EXTRA_ACHIEVEMENTS];
const ALL_GROUPS = [...ACHIEVEMENT_GROUPS, ...EXTRA_GROUPS];
export const ACHIEVEMENT_LIST = ALL_ACHIEVEMENTS;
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

  // G-10：新玩法事实（只读既有账本；斗法 / 丹符 / 后山 / 百册）
  const duel = l.duel || {};
  const duelSeenIds = Object.keys(duel.seen || {}).filter((id) => DUEL_IDS.has(id));
  const madeMap = (l.alchemy && l.alchemy.made) || {};
  const madeIds = Object.keys(madeMap).filter((id) => G3_RECIPE_BY_ID[id] && Number(madeMap[id]) > 0);
  const madeProducts = new Set(madeIds.map((id) => G3_RECIPE_BY_ID[id].out));
  for (const r of G3_RECIPES) {
    if (Number((l.items || {})[r.out]) > 0 || (l.itemQ && l.itemQ[r.out])) madeProducts.add(r.out);
  }
  const obs = l.obs || {};
  const viewpoints = SJ_POINTS.filter((pt) => obs[pt.id]).length;
  let sceneFull = false;
  for (const sc of Object.keys(SJ_BY_SCENE)) {
    const pts = SJ_BY_SCENE[sc];
    if (pts.length && pts.every((pt) => obs[pt.id])) { sceneFull = true; break; }
  }
  const sj = l.shijing || {};
  const chron = ((l.chronicle || []).map((x) => (x && x.text) || '')).join('\n');
  const runTokens = (sj.run && sj.run.tokens) || {};
  const relics = SJ_RELICS.filter((r) => runTokens[r.scene] || (r.name && chron.includes(r.name)) || chron.includes(r.token)).length;
  const sjBox = Number(sj.extras) > 0 || chron.includes(TREASURE_BOX.name);
  const ct = codex.totals();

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
    // G-02 / G-03 / G-04 facts
    duelRuns: num(duel.runs),
    duelWins: num(duel.wins),
    duelSeenCount: duelSeenIds.length,
    alchCrafts: num(l.alchemy && l.alchemy.crafts),
    recipesMade: madeIds.length,
    productsMade: madeProducts.size,
    alchFu: madeIds.some((id) => G3_RECIPE_BY_ID[id].line === 'fu'),
    sjRuns: num(sj.runs),
    sjCleared: num(sj.cleared),
    sjTokens: num(sj.tokens),
    sjLamps: num(sj.lamps),
    sjDemons: num(sj.demons),
    sjSwords: num(sj.swords),
    sjExtras: num(sj.extras),
    sjViewpoints: viewpoints,
    sjSceneFull: sceneFull,
    sjRelicCount: relics,
    sjBox,
    codexBaseGot: num(ct.baseGot),
    codexPlayGot: num(ct.playGot),
    // 仅“已收条数”展示用：旧册与新玩法分开计数，不设合计分母
    codexCombinedGot: num(ct.baseGot) + num(ct.playGot),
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
  // 先让百册把 G-02/03/04 的新玩法条目从这一世账本里观察一遍，facts 的百册数字才是新的
  try { codex.observe(state); } catch { /* 百册只读口径，不影响成就 */ }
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
  for (const a of ALL_ACHIEVEMENTS) {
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
  const total = ALL_ACHIEVEMENTS.length;
  const got = ALL_ACHIEVEMENTS.filter((a) => p.unlocked[a.id]).length;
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
  const total = ALL_ACHIEVEMENTS.length;
  const got = ALL_ACHIEVEMENTS.filter((a) => p.unlocked[a.id]).length;
  const pct = total ? Math.round((got / total) * 100) : 0;
  const endingCount = ENDING_KEYS.filter((k) => p.endings[k]).length;

  const sections = ALL_GROUPS.map((g) => {
    const list = ALL_ACHIEVEMENTS.filter((a) => a.group === g.id);
    const gn = list.filter((a) => p.unlocked[a.id]).length;
    const rows = list.map((a) => {
      const on = !!p.unlocked[a.id];
      const secret = a.hidden && !on;
      const name = secret ? '？？？' : a.name;
      const desc = on ? a.desc : secret ? '还没到该知道的时候。' : (a.hint || a.desc);
      return `<div class="ach-row${on ? ' on' : ''}${secret ? ' secret' : ''}">
        <div class="ach-seal" aria-hidden="true">${on ? w7AchIcon(a.icon, a.group, 20) : '？'}</div>
        <div class="ach-main"><b>${esc(name)}</b><em>${esc(desc)}</em></div>
        <div class="ach-state">${on ? '已达成' : '未达成'}</div>
      </div>`;
    }).join('');
    return `<section class="ach-group">
      <div class="ach-group-head">${w7AchGroupIcon(g.id, 16)}<b>${esc(g.name)}</b><span>${esc(g.note || '')}</span><em>${gn} / ${list.length}</em></div>
      ${rows}
    </section>`;
  }).join('');

  return `<div class="panel-title">成就<span>已达成 ${got} / ${total} · 本机记录 · 换世不丢</span></div>
    <div class="ach-bar" role="img" aria-label="成就进度 ${got} / ${total}"><i style="width:${pct}%"></i></div>
    <div class="panel-text" style="opacity:.5">跨世：第 ${p.stats.lives} 世 · 见过 ${endingCount} 种收场 · 寿终 ${p.stats.deaths} 次 · 累计 ${p.stats.totalYears} 年</div>
    <div class="panel-text" style="opacity:.56">只记在本机，不上传，也不改这一世的数值。达成时，画面一角会闪一句。</div>
    ${sections}
    <div class="row" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
      <button class="btn ghost" data-ach-codex>翻百册 · 看收集进度</button>
      <button class="btn ghost" data-close>收起（Esc）</button>
    </div>`;
}
