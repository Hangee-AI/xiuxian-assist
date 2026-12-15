/**
 * A-11 · D-1/D-2/D-3 改后 300 世审计（只读 src，不改任何源码）
 *
 * 用法：
 *   node out/A-11/sim.mjs                 # 默认 300 世 × 2 档（guide / casual）
 *   node out/A-11/sim.mjs --runs=300 --seed=20261215
 *   node out/A-11/sim.mjs --gate=120 --need=3   # 模拟侧预览 D-2 落地后的门槛（不改 src）
 *   node out/A-11/sim.mjs --profile=guide       # 只跑一档
 *
 * 口径：
 *   - guide  = 跟底栏指引走的普通玩家：测灵根 → 藏经阁 → 剑冢 → 后山 → 丹房，
 *              道行到顶就破境（金丹前补一次大比），够门槛就登台。
 *   - casual = 随缘玩家（A-01 roam 口径）：不刻意走地点、不破境，只按年抽卡/点选项；
 *              仍然会在「四处走完 + 道行够」时登台（虽然基本走不完）。
 *   - 每年一次动作：spend(1) → drawEvent(场景) → 在 cond 满足的选项里随机点一个。
 *   - 全部随机数走固定 seed，可复跑。
 *
 * 输出：med 开链率/回响率、渡劫台到达率/成功率、不可达卡（总数 + 原因分桶）、
 *       单世卡数分布、首小时事件数；并写 out/A-11/result.json。
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as life from '../../src/life.js';
import { rollSpirit, tribulationRate } from '../../src/spirit.js';
import * as craft from '../../src/craft.js';

/* ------------------------------- 参数 ------------------------------- */
const argv = process.argv.slice(2);
const EQ = {};
for (const a of argv) {
  const m = /^--([\w-]+)=(.*)$/.exec(a);
  if (m) EQ[m[1]] = m[2];
}
const has = (k) => argv.includes('--' + k) || EQ[k] !== undefined;
const num = (k, d) => (EQ[k] !== undefined ? Number(EQ[k]) : d);
const str = (k, d) => (EQ[k] !== undefined ? String(EQ[k]) : d);

const RUNS = num('runs', 300);
const SEED = num('seed', 20261215) >>> 0 || 1;
const PROFILE = str('profile', 'all');
const D2_GATE = num('gate', 150); // 当前 scenes.js:3557 DAO_GATE
const D2_NEED = num('need', 4);   // 当前 scenes.js:3555 need
const MAX_ACTIONS = num('maxactions', 420);

/* --------------------------- 可复跑随机数 --------------------------- */
let rngState = SEED;
Math.random = () => {
  rngState = (rngState * 1664525 + 1013904223) >>> 0;
  return rngState / 4294967296;
};
function resetRng(s) { rngState = (s >>> 0) || 1; }
function seedFor(name) {
  let h = 2166136261;
  for (const ch of String(name)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return (SEED ^ h) >>> 0;
}
const pick = (a) => a[Math.floor(Math.random() * a.length)];
let runSeed = SEED;
/** 固定每一世的 world seed / bornAt，避免 initWorld 用 Date.now() 破坏可复跑 */
function makeState(idx) {
  const st = { merit: 0, done: {}, spirit: null, sword: null, tribulation: null, life: life.newLife() };
  st.life.seed = (runSeed + idx * 2654435761) >>> 0;
  st.life.bornAt = 1700000000000 + idx;
  return st;
}

/* --------------------------- 卡池与场景 --------------------------- */
const SCENES = ['gate', 'plaza', 'map', 'library', 'alchemy', 'sword', 'realm', 'forest', 'tribulation', 'cave', 'shop', 'fu', 'zhen'];
const PLACES = ['gate', 'alchemy', 'sword', 'realm', 'library', 'forest'];
const ANY = 'any';

const condStats = new WeakMap(); // card -> { calls, true, years:Set }
const allCards = life.EVENTS.slice();
for (const e of allCards) {
  if (typeof e.cond === 'function') {
    const orig = e.cond;
    const stat = { calls: 0, true: 0, years: new Set(), last: null };
    condStats.set(e, stat);
    e.cond = (s) => {
      stat.calls += 1;
      let r = false;
      try { r = !!orig(s); } catch (err) { r = false; stat.err = (stat.err || 0) + 1; }
      if (r) { stat.true += 1; stat.years.add(life.ensure(s).year); stat.last = life.ensure(s).year; }
      return r;
    };
  }
}

/* ------------------------------ 小工具 ------------------------------ */
const safeText = (v, st) => {
  try {
    if (typeof v === 'function') return String(v(st) || '');
    return String(v || '');
  } catch (err) { return ''; }
};
const cardChars = (card, st) => {
  let s = `${card.title || ''}${safeText(card.body, st)}`;
  for (const o of card.opts || []) s += `${o.t || ''}${safeText(o.res, st)}`;
  return s.length;
};
const cardKey = (card) => String(card.id || card.title || '?');

/* --------------------------- 地点（精简版） --------------------------- */
function doGate(st) {
  if (st.done.gate) return;
  const s = rollSpirit();
  s.artifact = { metal: '青冥剑', wood: '青藤杖', water: '玄水镜', fire: '离火铃', earth: '厚土印' }[s.element] || '无名器';
  st.spirit = s;
  st.done.gate = true;
  life.gainMerit(st, 15);
}
function addHerb(st, n) { life.addItem(st, 'herb', n); }
function doSword(st) {
  if (st.done.sword || life.isDead(st)) return;
  if (Math.random() < 0.1) return; // 白跑一年
  life.spend(st, 1);
  if (life.isDead(st)) return;
  st.life.bag.sword = 'duanshui';
  st.sword = st.life.bag.sword;
  st.done.sword = true;
  life.gainMerit(st, 20);
}
function doForest(st) {
  if (st.done.forest || life.isDead(st)) return;
  life.spend(st, 2);
  if (life.isDead(st)) return;
  addHerb(st, 2);
  st.done.forest = true;
  life.gainMerit(st, 12);
}
function doLibrary(st) {
  if (st.done.library || life.isDead(st)) return;
  life.spend(st, 3);
  if (life.isDead(st)) return;
  st.life.wu = (st.life.wu || 0) + 1;
  st.done.library = true;
  life.gainMerit(st, 10);
}
function doAlchemy(st) {
  if (st.done.alchemy || life.isDead(st)) return;
  let guard = 0;
  while (((st.life.bag && st.life.bag.herb) || 0) < 2 && guard++ < 8 && !life.isDead(st)) {
    doForest(st);
    if (!st.done.forest) addHerb(st, 1);
  }
  if (life.isDead(st)) return;
  life.spend(st, 3);
  if (life.isDead(st)) return;
  if (Math.random() < 0.85) {
    life.addItem(st, 'pill', 1);
    life.notePill(st, '中品');
    st.done.alchemy = true;
    life.gainMerit(st, 22);
  }
}
function doRealm(st) {
  if (st.done.realm || life.isDead(st)) return;
  life.spend(st, 5);
  if (life.isDead(st)) return;
  if (Math.random() < 0.75) {
    life.addItem(st, 'tally', 1);
    st.done.realm = true;
    life.gainMerit(st, 28);
  }
}

/* ------------------------------ 破境 ------------------------------ */
function maybeBreak(st) {
  for (let guard = 0; guard < 6; guard++) {
    const cur = life.realmIndex(st);
    if (cur >= life.REALMS.length - 1) return;
    const next = life.REALMS[cur + 1];
    if (life.daoOf(st) < (next.dao || 0)) return;
    if (next.name === '金丹' && !((st.life.dsl || {}).done >= 1)) life.dslFinish(st, 1, 1);
    if (next.name === '元婴' && !(st.tribulation && st.tribulation.ok)) return;
    const r = life.breakthrough(st);
    if (!r.ok) return;
  }
}

/* ------------------------------ 渡劫 ------------------------------ */
function askBonus(st) {
  let b = 0;
  try {
    for (const q of life.questions(st)) b += Math.max(...q.opts.map((o) => Number(o.d) || 0));
  } catch (err) { /* 三问取不到就按 0 */ }
  return b * 0.5; // scenes.js:3747 的真实口径
}
function tryTribulation(st, stat) {
  if (st.tribulation && st.tribulation.ok) return false;
  if (st.tribulation && !st.tribulation.ok && st.life.flags.tribRetryUsed) return false;
  const doneCount = PLACES.filter((k) => st.done[k]).length;
  if (doneCount < D2_NEED) return false;
  if (life.daoOf(st) < D2_GATE) return false;
  for (let attempt = 0; attempt < 2; attempt++) {
    const rate = life.tribChance(st, tribulationRate(st.spirit, st.merit), askBonus(st) + craft.tribBonus(st));
    const qiyun = (st.spirit?.traits || []).some((t) => t.id === 'qiyun');
    if (stat) { stat.attempts += 1; stat.rateSum += rate; }
    if (Math.random() < rate || qiyun) {
      st.tribulation = { ok: true, rate, saved: !(Math.random() < rate) };
      return true;
    }
    st.tribulation = { ok: false, rate };
    const cut = Math.max(20, Math.min(60, Math.round(life.yearsLeft(st) * 0.2)));
    life.spend(st, cut, true);
    if (life.isDead(st)) return false;
    // 一世一次的再登台：折寿 12 · 悟 −1 · 道行 −40（scenes.js:3778-3782）
    if (st.life.flags.tribRetryUsed || life.yearsLeft(st) < 20) return false;
    st.life.flags.tribRetryUsed = 1;
    life.spend(st, 12, true);
    st.life.wu = Math.max(0, (st.life.wu || 0) - 1);
    life.gainMerit(st, -40);
    st.tribulation = null;
    if (life.isDead(st)) return false;
  }
  return false;
}

/* ------------------------------ 抽卡 ------------------------------ */
function drawAndChoose(st, scene, rec, policy = 'random') {
  const card = life.drawEvent(st, scene);
  if (!card) return null;
  const id = cardKey(card);
  rec.cards.push(id);
  if (!rec.distinct.has(id)) rec.distinct.add(id);
  rec.chars += cardChars(card, st);
  const opts = (card.opts || []).filter((o) => {
    try { return !o.cond || o.cond(st); } catch (err) { return false; }
  });
  if (opts.length) {
    const o = policy === 'first' ? opts[0] : pick(opts);
    life.applyOption(st, o, card);
    rec.choices += 1;
  }
  // 心事：手上的东西齐了就七成概率去交
  try {
    for (const m of (st.life.mind || []).slice()) {
      if (life.mindReady(st, m) && Math.random() < 0.7) {
        const r = life.mindFinish(st, m.id);
        if (r && r.ok) rec.mindDone += 1;
      }
    }
  } catch (err) { /* 心事结算失败不影响主线统计 */ }
  life.mindDo(st, 'visit_' + scene);
  if (rec.cards.length % 3 === 0) st.life.wu = (st.life.wu || 0) + 1;
  if (rec.cards.length % 4 === 0) addHerb(st, 1);
  const medRow = (life.ensure(st).ledger || []).find((x) => /med/.test(x.chain) || /med/.test(x.id));
  if (medRow) { rec.medDue = medRow.due; rec.medOpened = medRow.opened; }
  return card;
}

/* --------------------------- 单世（guide） --------------------------- */
function playGuide(idx) {
  const st = makeState(idx);
  const l = life.ensure(st);
  const rec = {
    profile: 'guide', idx, cards: [], distinct: new Set(), chars: 0, choices: 0, mindDone: 0,
    medOpen: false, medR1: false, medR2: false, medDone: false, medLost: null, medDue: null, medOpened: null, medAdded: false,
    tribReach: false, tribTry: false, tribOk: false, tribDone: false, tribAge: null, tribRate: 0, tribAttempts: 0,
    firstReachAge: null, endYear: 0, span: 0, maxRealm: 0, doneCount: 0, timeline: [],
  };
  const draw = (scene) => {
    const card = drawAndChoose(st, scene, rec, 'first');
    rec.timeline.push({ id: card ? cardKey(card) : null, year: l.year, chars: card ? cardChars(card, st) : 0 });
    return card;
  };

  // 按底栏指引的顺序走：测灵根 → 藏经阁 → 剑冢 → 后山 → 丹房
  doGate(st);
  draw('gate');
  if (!life.isDead(st)) draw('plaza');
  if (!life.isDead(st)) { doLibrary(st); draw('library'); }
  if (!life.isDead(st)) { doSword(st); draw('sword'); }
  if (!life.isDead(st)) { doRealm(st); draw('realm'); }
  if (!life.isDead(st)) { doAlchemy(st); draw('alchemy'); }
  maybeBreak(st);

  let guard = 0;
  while (!life.isDead(st) && rec.cards.length < MAX_ACTIONS && guard++ < MAX_ACTIONS * 2) {
    // 走完地点之前，每两年补一次没走完的
    if (rec.cards.length % 2 === 0) {
      if (!st.done.library) doLibrary(st);
      if (!st.done.sword && !life.isDead(st)) doSword(st);
      if (!st.done.realm && !life.isDead(st)) doRealm(st);
      if (!st.done.alchemy && !life.isDead(st)) doAlchemy(st);
    }
    maybeBreak(st);
    if (!rec.tribReach) {
      const dc = PLACES.filter((k) => st.done[k]).length;
      if (dc >= D2_NEED && life.daoOf(st) >= D2_GATE) { rec.tribReach = true; rec.firstReachAge = l.year; }
    }
    if (rec.tribReach && !rec.tribDone && !(st.tribulation && st.tribulation.ok)) {
      rec.tribTry = true;
      const ok = tryTribulation(st, rec);
      rec.tribRate = st.tribulation && st.tribulation.rate ? st.tribulation.rate : rec.tribRate;
      if (ok) {
        rec.tribOk = true;
        rec.tribAge = l.year;
        rec.tribRate = st.tribulation.rate;
        break;
      }
      rec.tribDone = true;
    }
    const scene = SCENES[rec.cards.length % SCENES.length];
    const beforeYear = l.year;
    life.spend(st, 1);
    if (has('debug') && idx === 0 && l.year - beforeYear > 5) console.error(`[${rec.profile} bigspend]`, beforeYear, '->', l.year);
    if (life.isDead(st)) break;
    draw(scene);
  }
  finishRec(st, rec);
  if (has('debug') && idx === 0) console.error('[guide debug]', { end: rec.endYear, span: rec.span, cards: rec.cards.length, done: rec.doneCount, realm: rec.maxRealm, trib: rec.tribReach, timeline: rec.timeline.map((x) => `${x.year}:${x.id || '-'}`).join(' ') });
  return rec;
}

/* --------------------------- 单世（three：只走三处） --------------------------- */
function playThree(idx) {
  const st = makeState(idx);
  const l = life.ensure(st);
  const rec = {
    profile: 'three', idx, cards: [], distinct: new Set(), chars: 0, choices: 0, mindDone: 0,
    medOpen: false, medR1: false, medR2: false, medDone: false, medLost: null, medDue: null, medOpened: null, medAdded: false,
    tribReach: false, tribTry: false, tribOk: false, tribDone: false, tribAge: null, tribRate: 0, tribAttempts: 0,
    firstReachAge: null, endYear: 0, span: 0, maxRealm: 0, doneCount: 0, timeline: [],
  };
  doGate(st);
  const draw = (scene) => {
    const card = drawAndChoose(st, scene, rec, 'first');
    rec.timeline.push({ id: card ? cardKey(card) : null, year: l.year, chars: card ? cardChars(card, st) : 0 });
    return card;
  };
  draw('gate');
  if (!life.isDead(st)) draw('plaza');
  if (!life.isDead(st)) { doSword(st); draw('sword'); }
  if (!life.isDead(st)) { doAlchemy(st); draw('alchemy'); }
  maybeBreak(st);

  let guard = 0;
  while (!life.isDead(st) && rec.cards.length < MAX_ACTIONS && guard++ < MAX_ACTIONS * 2) {
    if (rec.cards.length % 2 === 0) {
      if (!st.done.sword && !life.isDead(st)) doSword(st);
      if (!st.done.alchemy && !life.isDead(st)) doAlchemy(st);
    }
    maybeBreak(st);
    if (!rec.tribReach) {
      const dc = PLACES.filter((k) => st.done[k]).length;
      if (dc >= D2_NEED && life.daoOf(st) >= D2_GATE) { rec.tribReach = true; rec.firstReachAge = l.year; }
    }
    if (rec.tribReach && !rec.tribDone && !(st.tribulation && st.tribulation.ok)) {
      rec.tribTry = true;
      const ok = tryTribulation(st, rec);
      rec.tribRate = st.tribulation && st.tribulation.rate ? st.tribulation.rate : rec.tribRate;
      if (ok) {
        rec.tribOk = true;
        rec.tribAge = l.year;
        rec.tribRate = st.tribulation.rate;
        break;
      }
      rec.tribDone = true;
    }
    const scene = SCENES[rec.cards.length % SCENES.length];
    life.spend(st, 1);
    if (life.isDead(st)) break;
    draw(scene);
  }
  finishRec(st, rec);
  return rec;
}

/* --------------------------- 单世（casual） --------------------------- */
function playCasual(idx) {
  const st = makeState(idx);
  const l = life.ensure(st);
  const rec = {
    profile: 'casual', idx, cards: [], distinct: new Set(), chars: 0, choices: 0, mindDone: 0,
    medOpen: false, medR1: false, medR2: false, medDone: false, medLost: null, medDue: null, medOpened: null, medAdded: false,
    tribReach: false, tribTry: false, tribOk: false, tribDone: false, tribAge: null, tribRate: 0, tribAttempts: 0,
    firstReachAge: null, endYear: 0, span: 0, maxRealm: 0, doneCount: 0, timeline: [],
  };
  doGate(st);
  const draw = (scene) => {
    const card = drawAndChoose(st, scene, rec);
    rec.timeline.push({ id: card ? cardKey(card) : null, year: l.year, chars: card ? cardChars(card, st) : 0 });
    return card;
  };
  draw('gate');
  let guard = 0;
  while (!life.isDead(st) && rec.cards.length < MAX_ACTIONS && guard++ < MAX_ACTIONS * 2) {
    // A-01 的 break=off 口径：一生只做一次练气 → 筑基
    if (!(st.life.flags && st.life.flags._brokeOnce) && life.daoOf(st) >= 80) {
      const r = life.breakthrough(st);
      if (r.ok) st.life.flags._brokeOnce = 1;
    }
    if (!rec.tribReach) {
      const dc = PLACES.filter((k) => st.done[k]).length;
      if (dc >= D2_NEED && life.daoOf(st) >= D2_GATE) { rec.tribReach = true; rec.firstReachAge = l.year; }
    }
    if (rec.tribReach && !rec.tribDone && !(st.tribulation && st.tribulation.ok)) {
      rec.tribTry = true;
      const ok = tryTribulation(st, rec);
      rec.tribRate = st.tribulation && st.tribulation.rate ? st.tribulation.rate : rec.tribRate;
      if (ok) {
        rec.tribOk = true;
        rec.tribAge = l.year;
        rec.tribRate = st.tribulation.rate;
        break;
      }
      rec.tribDone = true;
    }
    const scene = SCENES[rec.cards.length % SCENES.length];
    const beforeYear = l.year;
    life.spend(st, 1);
    if (has('debug') && idx === 0 && l.year - beforeYear > 5) console.error(`[${rec.profile} bigspend]`, beforeYear, '->', l.year);
    if (life.isDead(st)) break;
    draw(scene);
  }
  finishRec(st, rec);
  return rec;
}

/* ------------------------------ 收尾 ------------------------------ */
function finishRec(st, rec) {
  const l = life.ensure(st);
  rec.endYear = l.year;
  rec.span = l.span;
  rec.maxRealm = life.realmIndex(st);
  rec.doneCount = PLACES.filter((k) => st.done[k]).length;
  rec.medOpen = !!(l.seen && l.seen.lg_med_open);
  rec.medOpenYear = (l.seenYear && l.seenYear.lg_med_open) || null;
  rec.medR1 = rec.cards.some((id) => /med/.test(id) && /_0$/.test(id));
  rec.medR2 = rec.cards.some((id) => /med/.test(id) && /_1$/.test(id));
  rec.medDone = Object.keys(l.ledgerDone || {}).some((k) => /med/.test(k));
  rec.medAdded = !!(l.ledger || []).some((x) => /med/.test(x.chain) || /med/.test(x.id))
    || Object.keys(l.ledgerDone || {}).some((k) => /med/.test(k))
    || Object.keys(l.ledgerLost || {}).some((k) => /med/.test(k));
  const lost = Object.entries(l.ledgerLost || {}).filter(([k]) => /med/.test(k));
  if (lost.length) rec.medLost = lost[0][1] && lost[0][1].why ? lost[0][1].why : 'lapsed';
  rec.distinctN = rec.distinct.size;
}

/* --------------------------- 不可达分桶 --------------------------- */
const GONE_YEAR = { zhao: 33, chen: 41, laozu: 49 };
const GONE_NAME = { zhao: '赵阈', chen: '陈执事', laozu: '守台老人' };
const SYS_PREFIX = [
  ['dg_', '剑狱'], ['dc_', '剑狱'], ['ta_', '剑狱'], ['tt_', '剑狱'], ['ts_', '剑狱'],
  ['h_', '名单/寻仇'], ['d_', '道途回访'],
];
function staticText(card) {
  let s = `${card.title || ''}${typeof card.body === 'string' ? card.body : ''}`;
  for (const o of card.opts || []) s += `${o.t || ''}${typeof o.res === 'string' ? o.res : ''}`;
  return s;
}
function classify(card, seenRows, maxSpan) {
  const id = cardKey(card);
  const stat = condStats.get(card);
  const scenes = card.scenes || [];
  // 1) 场景：任何一世都没走到
  if (!scenes.includes(ANY) && !scenes.some((s) => SCENES.includes(s))) {
    return `scenes 永不匹配（卡面 ${scenes.join('/')}）`;
  }
  // 2) 年龄窗：起点晚于所有世的寿元 / 窗口反了
  if (card.ageMin && card.ageMin > maxSpan) return `ageMin > 最长寿元 ${maxSpan}`;
  if (card.ageMax && card.ageMax < life.START_YEAR) return `ageMax < 开局 ${life.START_YEAR}`;
  if (card.ageMin && card.ageMax && card.ageMin > card.ageMax) return 'ageMin > ageMax';
  // 3) 点名已离场的人，且窗口整体在离场之后
  const txt = staticText(card);
  for (const [npc, yr] of Object.entries(GONE_YEAR)) {
    if (txt.includes(GONE_NAME[npc]) && (card.ageMin || 0) >= yr) return `namesGone（点名 ${GONE_NAME[npc]}）`;
  }
  // 3.5) 按内容族分桶（比逐卡 cond 计数更能说明「哪一批内容进不来」）
  if (id.startsWith('a2')) return 'a2 中段池（26–55 岁抽卡位被占满）';
  if (id.startsWith('lg_')) return '因果开头/回响（轮值/人已离场）';
  if (id.startsWith('w_')) return '人物卡（NPC 线未触发）';
  if (id.startsWith('y_')) return '早年小事（18–24 岁窗口）';
  if (id.startsWith('c_')) return '早年续篇（前置旗标未种）';
  // 4) 条件卡：cond 从未成立
  if (typeof card.cond === 'function' || stat) {
    if (stat && stat.calls > 0 && stat.true === 0) return 'cond 永假 / 前置未满足';
    if (stat && stat.calls === 0) return 'cond 未被求值（被前置场景/年龄挡住）';
  }
  // 5) 需要未模拟的子系统
  if (card.trial) return '需后山/剑狱见闻（模拟未进入）';
  for (const [p, label] of SYS_PREFIX) {
    if (id.startsWith(p)) return `需${label}（${p}*，模拟未进入）`;
  }
  // 6) 出身/灵根/愿/路线专属
  if (card.origin) return `出身专属（${card.origin}）`;
  if (card.spirit) return `灵根专属（${card.spirit}）`;
  if (card.goal) return `愿专属（${card.goal}）`;
  if (card.way) return `路线专属（${card.way}）`;
  // 7) 剩余：概率/抽卡位
  return '概率过低 / 被必答卡挤占（条件可满足但 300 世没抽中）';
}

/* ------------------------------ 主流程 ------------------------------ */
function runProfile(name) {
  const fn = { guide: playGuide, casual: playCasual, three: playThree }[name] || playGuide;
  resetRng(seedFor(name));
  runSeed = seedFor(name);
  const rows = [];
  for (let i = 0; i < RUNS; i++) {
    try {
      rows.push(fn(i));
    } catch (err) {
      console.error(`[${name}] 第 ${i} 世崩了：`, err && err.stack ? err.stack.split('\n').slice(0, 3).join(' | ') : err);
    }
  }
  return rows;
}

const profiles = PROFILE === 'all' ? ['guide', 'three', 'casual'] : [PROFILE];
const out = { meta: { runs: RUNS, seed: SEED, gate: D2_GATE, need: D2_NEED, evCount: life.EVENTS.length, at: new Date().toISOString() }, profiles: {} };

for (const name of profiles) {
  const rows = runProfile(name);
  const n = rows.length || 1;
  const rate = (k) => (rows.filter((r) => r[k]).length / n * 100);
  const nums = (k) => rows.map((r) => r[k]).sort((a, b) => a - b);
  const q = (arr, p) => (arr.length ? arr[Math.min(arr.length - 1, Math.floor(arr.length * p))] : NaN);
  const dist = nums('distinctN');
  const chars = nums('chars');
  const perLife = nums('cards').filter(Array.isArray).map((x) => x.length).sort((a, b) => a - b);
  const ages = rows.filter((r) => r.tribReach && r.firstReachAge).map((r) => r.firstReachAge).sort((a, b) => a - b);
  const okAges = rows.filter((r) => r.tribOk && r.tribAge).map((r) => r.tribAge).sort((a, b) => a - b);
  const tribReached = rows.filter((r) => r.tribReach).length;
  const tribOk = rows.filter((r) => r.tribOk).length;
  const medOpened = rows.filter((r) => r.medOpen).length;
  const medR1 = rows.filter((r) => r.medR1).length;
  const medR2 = rows.filter((r) => r.medR2).length;
  const medDone = rows.filter((r) => r.medDone).length;

  // 首小时：按「正文+选项 450 字/分 + 每卡 8 秒决策/转场」累计
  let seconds = 0, hourCards = 0, hourChars = 0, hourLives = 0;
  const hourDistinct = new Set();
  outer: for (const r of rows) {
    hourLives += 1;
    for (const ev of r.timeline) {
      if (!ev.id && !ev.chars) continue;
      seconds += (ev.chars / 450) * 60 + 8;
      hourCards += 1;
      hourChars += ev.chars;
      if (ev.id) hourDistinct.add(ev.id);
      if (seconds >= 3600) break outer;
    }
  }

  // 不可达卡
  const cardIdSet = new Set(allCards.map(cardKey));
  const seenIds = new Set();
  for (const r of rows) for (const id of r.distinct) if (cardIdSet.has(id)) seenIds.add(id);
  const maxSpan = Math.max(...rows.map((r) => r.span), life.START_SPAN);
  const never = allCards.filter((c) => !seenIds.has(cardKey(c)));
  const buckets = new Map();
  for (const c of never) {
    const why = classify(c, rows, maxSpan);
    buckets.set(why, (buckets.get(why) || 0) + 1);
  }

  const summary = {
    profile: name,
    lives: rows.length,
    med: { openRate: +(medOpened / n * 100).toFixed(1), addedRate: +(rows.filter((r) => r.medAdded).length / n * 100).toFixed(1), r1Rate: +(medR1 / n * 100).toFixed(1), r2Rate: +(medR2 / n * 100).toFixed(1), doneRate: +(medDone / n * 100).toFixed(1), lostShelved: rows.filter((r) => r.medLost === 'shelved').length, lostLapsed: rows.filter((r) => r.medLost === 'lapsed').length, openBefore41: rows.filter((r) => r.medOpen && r.medOpenYear && r.medOpenYear < 41).length, openAtDeath: rows.filter((r) => r.medAdded && !r.medLost && !r.medDone).length, wouldReturnGoneOk: rows.filter((r) => r.medLost === 'shelved' && r.medDue && r.medDue <= r.endYear).length, openYearMedian: q(rows.filter((r) => r.medOpenYear).map((r) => r.medOpenYear).sort((a, b) => a - b), 0.5), openYearMin: Math.min(...rows.filter((r) => r.medOpenYear).map((r) => r.medOpenYear), 999) },
    trib: {
      reachRate: +(tribReached / n * 100).toFixed(1),
      successAllRate: +(tribOk / n * 100).toFixed(1),
      successOfReached: +(tribReached ? tribOk / tribReached * 100 : 0).toFixed(1),
      reachAgeMedian: q(ages, 0.5),
      successAgeMedian: q(okAges, 0.5),
      avgRate: +(rows.filter((r) => r.tribTry).reduce((a, r) => a + r.tribRate, 0) / Math.max(1, rows.filter((r) => r.tribTry).length) * 100).toFixed(1),
    },
    cards: {
      perLifeMean: +(rows.reduce((a, r) => a + r.cards.length, 0) / n).toFixed(1),
      perLifeMedian: q(perLife, 0.5),
      distinctMean: +(dist.reduce((a, b) => a + b, 0) / n).toFixed(1),
      distinctMedian: q(dist, 0.5),
      distinctP10: q(dist, 0.1),
      distinctP90: q(dist, 0.9),
      distinctMin: dist[0],
      distinctMax: dist[dist.length - 1],
      charsMean: Math.round(chars.reduce((a, b) => a + b, 0) / n),
      first30Cards: +(rows.reduce((a, r) => a + r.timeline.filter((x) => x.year <= 46 && x.id).length, 0) / n).toFixed(1),
      first30Chars: Math.round(rows.reduce((a, r) => a + r.timeline.filter((x) => x.year <= 46).reduce((b, x) => b + x.chars, 0), 0) / n),
    },
    reach: { cardCount: life.EVENTS.length, seenDistinct: seenIds.size, never: never.length, neverRate: +(never.length / life.EVENTS.length * 100).toFixed(1), maxSpan, buckets: [...buckets.entries()].sort((a, b) => b[1] - a[1]), condNeverTop: never.map((c) => ({ id: cardKey(c), stat: condStats.get(c) })).filter((x) => x.stat && x.stat.calls > 0 && x.stat.true === 0).sort((a, b) => b.stat.calls - a.stat.calls).slice(0, 12).map((x) => ({ id: x.id, calls: x.stat.calls, err: x.stat.err || 0 })) },
    firstHour: { lives: hourLives, cards: hourCards, distinct: hourDistinct.size, chars: hourChars, minutes: +(seconds / 60).toFixed(1) },
    distHistogram: histogram(dist),
    neverIds: never.map(cardKey),
  };
  out.profiles[name] = summary;
}

function histogram(arr) {
  const edges = [0, 10, 20, 30, 40, 45, 50, 60, 80, 1000];
  const h = [];
  for (let i = 0; i < edges.length - 1; i++) {
    const lo = edges[i], hi = edges[i + 1];
    h.push({ range: `${lo}-${hi === 1000 ? '∞' : hi - 1}`, n: arr.filter((x) => x >= lo && x < hi).length });
  }
  return h;
}

/* ------------------------------ 打印 ------------------------------ */
const pct = (x) => `${x}%`;
for (const s of Object.values(out.profiles)) {
  console.log(`\n=== A-11 ${s.profile} · ${s.lives} 世 · EVENTS ${s.reach.cardCount} 张 ===`);
  console.log(`med 见到开头卡 ${pct(s.med.openRate)} / 实际记账 ${pct(s.med.addedRate)}（41 岁前开 ${s.med.openBefore41} 世；首开中位 ${s.med.openYearMedian} 岁 / 最早 ${s.med.openYearMin} 岁）· 第一幕回响 ${pct(s.med.r1Rate)} · 第二幕回响 ${pct(s.med.r2Rate)} · 了结 ${pct(s.med.doneRate)} · 搁账(shelved) ${s.med.lostShelved} 世 · 过期(lapsed) ${s.med.lostLapsed} 世 · 死时还挂着 ${s.med.openAtDeath} 世 · 若 goneOk 可救回 ${s.med.wouldReturnGoneOk} 世`);
  console.log(`渡劫台：到达 ${pct(s.trib.reachRate)}（首达中位 ${s.trib.reachAgeMedian} 岁）· 成功 ${pct(s.trib.successAllRate)}（到达者中 ${pct(s.trib.successOfReached)}，成功中位 ${s.trib.successAgeMedian} 岁）· 上台均值成功率 ${pct(s.trib.avgRate)}`);
  console.log(`单世卡数：抽到均值 ${s.cards.perLifeMean} / 中位 ${s.cards.perLifeMedian}；不同卡 均值 ${s.cards.distinctMean} / 中位 ${s.cards.distinctMedian}（P10 ${s.cards.distinctP10} / P90 ${s.cards.distinctP90} / min ${s.cards.distinctMin} / max ${s.cards.distinctMax}）；每世正文 ${s.cards.charsMean} 字；首 30 年 ${s.cards.first30Cards} 张 / ${s.cards.first30Chars} 字`);
  console.log(`覆盖：${s.reach.seenDistinct}/${s.reach.cardCount}（${(s.reach.seenDistinct / s.reach.cardCount * 100).toFixed(1)}%），不可达 ${s.reach.never} 张（${pct(s.reach.neverRate)}）`);
  console.log('不可达分桶：');
  for (const [why, cnt] of s.reach.buckets) console.log(`  ${String(cnt).padStart(4)}  ${why}`);
  console.log('cond 永假 Top：' + s.reach.condNeverTop.map((x) => `${x.id}(${x.calls}${x.err ? `/err${x.err}` : ''})`).join('  '));
  console.log(`首小时（450 字/分 + 8s/卡）：${s.firstHour.cards} 张 / 不同 ${s.firstHour.distinct} 张 / ${s.firstHour.chars} 字 / 跨 ${s.firstHour.lives} 世`);
  console.log('单世不同卡分布：' + s.distHistogram.map((h) => `${h.range}:${h.n}`).join('  '));
}

const outPath = path.join(path.dirname(new URL(import.meta.url).pathname), 'result.json');
fs.writeFileSync(outPath, JSON.stringify(out, null, 2));
console.log(`\n结果已写入 ${outPath}`);
