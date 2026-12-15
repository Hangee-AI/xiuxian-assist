/**
 * A-15 · 数值/经济/时长 1000 世压力测试（只读 src，不改任何源码）
 *
 * 用法：
 *   node out/A-15/stress.mjs                          # 1000 世 × 3 策略（闭关 / 事件 / 混合）
 *   node out/A-15/stress.mjs --runs=1000 --seed=20261215
 *   node out/A-15/stress.mjs --strategy=mixed         # seclude|event|mixed|all
 *   node out/A-15/stress.mjs --out=out/A-15          # 产物目录（默认脚本所在目录）
 *
 * 口径（写进报告，别混用）：
 *   - 三种策略共用「开局五处」（测灵根 / 藏经阁 / 剑冢 / 后山秘境 / 丹房），
 *     全部走 life.js 的真实 spend / gainMerit，差别只在「之后每回合做什么」：
 *       seclude = 洞府闭关 seclude()（一次 4 年，真函数，含走火/打断/递减）
 *       event   = 年度牌 pickYear()（跑腿/抄经/采药/换物/守夜/教课/访人/修家伙）+ 每回合一张场景卡
 *       mixed   = 道行没到 150 就闭关，到 150 之后转年度牌（事件）
 *     每回合（无论哪种）都抽 1 张真实事件卡 drawEvent() + 在 cond 满足的选项里随机点一个。
 *   - 每世独立；随机数全部走固定 seed（mulberry32），可复跑。
 *   - 结局：渡劫成功/失败走 life.endingOf 真实判定；没登台就寿终的记 'natural'（大限未登台）。
 *     主线 s01-s18 的 resolve 旗标在模拟里不会被点（那是剧情卡链），所以结局只可能落在
 *     无名/雷/还/推/回/碑/出 中可达的那几种——报告里单列「模拟不可达结局」。
 *   - 时长两条口径：
 *       (a) 卡片口径（承 scripts/density-report.mjs / A-11）：正文+选项+结算 450 字/分 + 8s/卡；
 *       (b) 全流程口径：卡片口径 + 每回合年度牌 8s + 渡劫三问 75s + 结局页 45s。
 *     都不含小游戏/后山 3D/剑狱/丹符阵手作，也不含重开、存档、翻面板。
 *   - 事件卡正文可能是函数，静态字数只统计字符串形态的 title/body/opts.t/opts.res。
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as life from '../../src/life.js';
import { rollSpirit, effects, tribulationRate } from '../../src/spirit.js';
import * as craft from '../../src/craft.js';
import { CATS as CODEX_CATS } from '../../src/codex.js';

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

const RUNS = Math.max(1, num('runs', 1000));
const SEED = num('seed', 20261215) >>> 0 || 1;
const STRATEGY = str('strategy', 'all');
const OUT_DIR = path.resolve(str('out', path.dirname(new URL(import.meta.url).pathname)));
const MAX_TURNS = num('maxturns', 400);
const SEC_CHUNK = num('secchunk', 4);
const DAO_GATE = num('gate', 150);   // scenes.js:3557 现状
const NEED_PLACES = num('need', 4);  // scenes.js:3555 现状
const TRIB_ATTEMPTS = 2;             // 一世最多两次（第二次为「再登台」，代价折寿 12 · 悟 −1 · 道行 −40）

/* --------------------------- 可复跑随机数 --------------------------- */
function mulberry32(a) {
  return function rnd() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
let rngSeed = SEED;
Math.random = mulberry32(rngSeed);
const resetRng = (s) => { rngSeed = (s >>> 0) || 1; Math.random = mulberry32(rngSeed); };
const seedFor = (name) => {
  let h = 2166136261;
  for (const ch of String(name)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return (SEED ^ h) >>> 0;
};
const pick = (a) => a[Math.floor(Math.random() * a.length)];

/* ------------------------------- 常量表 ------------------------------- */
const SCENES = ['map', 'gate', 'plaza', 'library', 'alchemy', 'sword', 'realm', 'forest', 'tribulation', 'cave', 'shop', 'fu', 'zhen'];
const CORE_PLACES = ['gate', 'library', 'sword', 'realm', 'alchemy'];
const EVENT_ROTATION = ['errand', 'copy', 'gather', 'trade', 'watch', 'teach', 'visit', 'mend'];
const READ_CPM = 450;        // 中速阅读
const SEC_PER_CARD = 8;      // 决策 + 转场
const SEC_PER_TURN = 8;      // 年度牌三选一
const SEC_TRIB = 75;         // 三问
const SEC_ENDING = 45;       // 结局页

/* ------------------------------ 静态内容盘点 ------------------------------ */
const staticText = (v) => (typeof v === 'string' ? v : '');
const cardStaticChars = (card) => {
  let s = `${card.title || ''}${staticText(card.body)}`;
  for (const o of card.opts || []) s += `${o.t || ''}${staticText(o.res)}`;
  return s.length;
};
const familyOf = (id) => {
  const m = /^([a-z]+)/.exec(String(id || ''));
  return m ? m[1] : '?';
};

function inventory() {
  const ev = life.EVENTS;
  const byFamily = new Map();
  let evChars = 0;
  let fnBody = 0;
  const ages = { '<18': 0, '18-24': 0, '25-39': 0, '40-59': 0, '60+': 0, 'n/a': 0 };
  const sceneCount = new Map();
  for (const e of ev) {
    evChars += cardStaticChars(e);
    if (typeof e.body === 'function') fnBody += 1;
    const f = familyOf(e.id);
    byFamily.set(f, (byFamily.get(f) || 0) + 1);
    const a = e.ageMin || 0;
    if (!e.ageMin && !e.ageMax) ages['n/a'] += 1;
    else if (a < 18) ages['<18'] += 1;
    else if (a <= 24) ages['18-24'] += 1;
    else if (a <= 39) ages['25-39'] += 1;
    else if (a <= 59) ages['40-59'] += 1;
    else ages['60+'] += 1;
    for (const s of e.scenes || []) sceneCount.set(s, (sceneCount.get(s) || 0) + 1);
  }

  let mindChars = 0;
  let mindScene = 0;
  let mindNoScene = 0;
  for (const m of life.MINDS) {
    mindChars += staticText(m.title).length + staticText(m.say).length + staticText(m.call).length
      + staticText(m.hint).length + (m.need || []).reduce((a, n) => a + staticText(n.text).length, 0)
      + staticText((m.pay || {}).log).length;
    if (m.scene) mindScene += 1; else mindNoScene += 1;
  }

  let peopleChars = 0;
  let peopleFull = 0;
  for (const p of Object.values(life.PEOPLE)) {
    const bio = (p.bio || []).map((b) => staticText(b.text)).join('');
    const lines = Object.values(p.lines || {}).map(staticText).join('');
    const gift = Object.values(p.gift || {}).map(staticText).join('');
    const inv = Object.values(p.invite || {}).map(staticText).join('');
    peopleChars += staticText(p.intro).length + staticText(p.meet).length + bio.length + lines.length
      + gift.length + inv.length + staticText(p.join).length
      + staticText((p.combat || {}).win).length + staticText((p.combat || {}).cover).length;
    if ((p.bio || []).length >= 3) peopleFull += 1;
  }

  let codexItems = 0;
  const codexCats = {};
  for (const [k, c] of Object.entries(CODEX_CATS)) {
    codexCats[k] = { label: c.label, n: c.items.length };
    codexItems += c.items.length;
  }

  return {
    events: ev.length,
    eventsChars: evChars,
    eventsFnBody: fnBody,
    byFamily: [...byFamily.entries()].sort((a, b) => b[1] - a[1]),
    ages,
    sceneCount: [...sceneCount.entries()].sort((a, b) => b[1] - a[1]),
    minds: life.MINDS.length,
    mindsChars: mindChars,
    mindScene,
    mindNoScene,
    people: Object.keys(life.PEOPLE).length,
    peopleInRoster: life.PEOPLE_ORDER.length,
    peopleChars,
    peopleFull,
    story: life.STORY.length,
    chapters: life.CHAPTERS.length,
    ledgerOpeners: life.LEDGER_OPENERS.length,
    codexItems,
    codexCats,
    totalNarrativeChars: evChars + mindChars + peopleChars,
  };
}

/* --------------------------- 一世内的记账工具 --------------------------- */
function instrument(l) {
  let span = l.span;
  l.__spanUp = 0; l.__spanDown = 0;
  Object.defineProperty(l, 'span', {
    configurable: true, enumerable: true,
    get: () => span,
    set: (v) => {
      const n = Number(v) || 0;
      const d = n - span;
      if (d > 0) l.__spanUp += d; else l.__spanDown -= d;
      span = n;
    },
  });
  let stone = l.lingshi || 0;
  l.__stoneIn = 0; l.__stoneOut = 0;
  Object.defineProperty(l, 'lingshi', {
    configurable: true, enumerable: true,
    get: () => stone,
    set: (v) => {
      const n = Number(v) || 0;
      const d = n - stone;
      if (d > 0) l.__stoneIn += d; else l.__stoneOut -= d;
      stone = n;
    },
  });
}

function makeState(idx) {
  const st = { merit: 0, done: {}, spirit: null, sword: null, tribulation: null, life: life.newLife() };
  st.life.seed = ((SEED ^ Math.imul(idx + 1, 2654435761)) >>> 0) || 1;
  // Date.now()/出生时间会让 initWorld 的随机不可复跑，这里钉死
  st.life.bornAt = 1700000000000 + idx;
  instrument(st.life);
  return st;
}

/* --------------------------- 开局五处（照 A-11 / sim-life） ---------------------------
 * 每一处都按年推进、每年抽一张卡：真实玩家不是「一口气花 5 年、期间一张卡都没有」。
 * 这一点直接决定首 30 年的卡密度与首小时内容量，A-11 的批量 spend 会低估早期内容。 */
function coreYears(st, rec, scene, n) {
  const draw = rec.__draw;
  for (let i = 0; i < n; i++) {
    if (life.isDead(st)) return false;
    life.spend(st, 1);
    rec.coreYears = (rec.coreYears || 0) + 1;
    // 会玩的人不会「走完五处才想起破境」：道行够、余寿够就当场破。
    maybeBreak(st);
    if (life.isDead(st)) return false;
    draw(scene);
  }
  return true;
}
function doGate(st) {
  if (st.done.gate) return;
  const s = rollSpirit();
  s.artifact = { metal: '青冥剑', wood: '青藤杖', water: '玄水镜', fire: '离火铃', earth: '厚土印' }[s.element] || '无名器';
  st.spirit = s;
  st.done.gate = true;
  life.gainMerit(st, 15);
}
function doLibrary(st, rec) {
  if (st.done.library || life.isDead(st)) return;
  if (!coreYears(st, rec, 'library', 3)) return;
  st.life.wu = (st.life.wu || 0) + 1;
  st.done.library = true;
  life.gainMerit(st, 10);
}
function doSword(st, rec) {
  if (st.done.sword || life.isDead(st)) return;
  if (!coreYears(st, rec, 'sword', 1)) return;
  if (Math.random() < 0.1) return;
  st.life.bag.sword = 'duanshui';
  st.sword = 'duanshui';
  st.done.sword = true;
  life.gainMerit(st, 20);
}
function doRealm(st, rec) {
  if (st.done.realm || life.isDead(st)) return;
  if (!coreYears(st, rec, 'realm', 5)) return;
  if (Math.random() < 0.75) {
    life.addItem(st, 'tally', 1);
    st.done.realm = true;
    life.gainMerit(st, 28);
  }
}
function doForest(st, rec) {
  if (st.done.forest || life.isDead(st)) return;
  if (!coreYears(st, rec, 'forest', 2)) return;
  life.addItem(st, 'herb', 2);
  st.done.forest = true;
  life.gainMerit(st, 12);
}
function doAlchemy(st, rec) {
  if (st.done.alchemy || life.isDead(st)) return;
  let guard = 0;
  while (((st.life.bag && st.life.bag.herb) || 0) < 2 && guard++ < 8 && !life.isDead(st)) {
    doForest(st, rec);
    if (!st.done.forest) life.addItem(st, 'herb', 1);
  }
  if (life.isDead(st)) return;
  if (!coreYears(st, rec, 'alchemy', 3)) return;
  if (Math.random() < 0.85) {
    life.addItem(st, 'pill', 1);
    life.notePill(st, '中品');
    st.done.alchemy = true;
    life.gainMerit(st, 22);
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
    if (life.yearsLeft(st) <= next.cost) return;
    const r = life.breakthrough(st);
    if (!r.ok) return;
  }
}

/* ------------------------------ 渡劫 ------------------------------ */
function askBonus(st) {
  let b = 0;
  try {
    for (const q of life.questions(st)) b += Math.max(...q.opts.map((o) => Number(o.d) || 0));
  } catch { /* 三问取不到按 0 */ }
  return b * 0.5; // scenes.js 的登台口径
}
/** 返回 true = 这一世渡劫成功；false = 没成/没试 */
function tryTribulation(st, rec) {
  if (st.tribulation && st.tribulation.ok) return true;
  if (st.tribulation && !st.life.flags.tribRetryUsed && life.yearsLeft(st) < 20) return false;
  if (st.tribulation && st.life.flags.tribRetryUsed) return false;
  const doneCount = CORE_PLACES.filter((k) => st.done[k]).length;
  if (doneCount < NEED_PLACES) return false;
  if (life.daoOf(st) < DAO_GATE) return false;
  rec.tribTry = true;
  for (let attempt = 0; attempt < TRIB_ATTEMPTS; attempt++) {
    const rate = life.tribChance(st, tribulationRate(st.spirit, st.merit), askBonus(st) + craft.tribBonus(st));
    rec.tribRateSum += rate;
    rec.tribAttempts += 1;
    const qiyun = (st.spirit?.traits || []).some((t) => t.id === 'qiyun');
    const win = Math.random() < rate;
    if (win || qiyun) {
      st.tribulation = { ok: true, rate, saved: !win };
      rec.tribOk = true;
      rec.tribAge = life.ensure(st).year;
      return true;
    }
    st.tribulation = { ok: false, rate };
    const cut = Math.max(20, Math.min(60, Math.round(life.yearsLeft(st) * 0.2)));
    life.spend(st, cut, true);
    if (life.isDead(st)) return false;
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
function cardCharsNow(card, st) {
  const safe = (v) => {
    try { return typeof v === 'function' ? String(v(st) || '') : String(v || ''); } catch { return ''; }
  };
  let s = `${card.title || ''}${safe(card.body)}`;
  for (const o of card.opts || []) s += `${o.t || ''}${safe(o.res)}`;
  return s.length;
}

function drawAndChoose(st, scene, rec) {
  const card = life.drawEvent(st, scene);
  if (!card) return null;
  const id = String(card.id || card.title || '?');
  rec.cards += 1;
  rec.distinct.add(id);
  rec.chars += cardCharsNow(card, st);
  if (/^s\d\d_/.test(id)) rec.story.add(id);
  if (id.startsWith('lg_')) rec.ledgerCards.add(id);
  if (id.startsWith('w_') || id.startsWith('e_') || id.startsWith('m_') || id.startsWith('d_')) rec.dailyCards += 1;
  const opts = (card.opts || []).filter((o) => {
    try { return !o.cond || o.cond(st); } catch { return false; }
  });
  if (opts.length) {
    // 「会玩的人」不主动挑折寿最多的那一项：先按牌面「−N 年」代价取最小，再在同一档里随机。
    // 这不是改数值，只是把玩家策略参数化（口径写进报告）。
    const costOf = (o) => {
      const m = /[−-]\s*(\d+)\s*年/.exec(o.t || '');
      return m ? Number(m[1]) : 0;
    };
    const minCost = Math.min(...opts.map(costOf));
    const pool = opts.filter((o) => costOf(o) === minCost);
    life.applyOption(st, pick(pool), card);
    rec.choices += 1;
  }
  // 心事：走到这个场景，有人叫住你（scenes.js 的真实入口 mindSceneCall）
  try {
    const l = life.ensure(st);
    const call = life.mindSceneCall(st, scene);
    if (call && call.id) {
      rec.mindSeen.add(call.id);
      rec.mindCalls += 1;
      if (call.kind === 'offer') {
        // 玩家：八成会应下来（不应就 snooze，三年后再提）
        if (Math.random() < 0.8) {
          if (life.mindOffer(st, call.id)) rec.mindAccepted += 1;
        } else life.mindSnooze(st, call.id, 3);
      } else if (call.kind === 'ready') {
        const r = life.mindFinish(st, call.id);
        if (r && r.ok) { rec.mindDone += 1; rec.mindDoneIds.add(call.id); }
      }
    }
    // 心上挂着的，东西齐了就七成交
    life.mindDo(st, 'visit_' + scene);
    for (const m of (l.mind || []).slice()) {
      rec.mindSeen.add(m.id);
      if (life.mindReady(st, m) && Math.random() < 0.7) {
        const r = life.mindFinish(st, m.id);
        if (r && r.ok) { rec.mindDone += 1; rec.mindDoneIds.add(m.id); }
      }
    }
  } catch { /* 心事失败不影响其它统计 */ }
  return card;
}

/* --------------------------- 单世主循环 --------------------------- */
function play(strategy, idx) {
  const st = makeState(idx);
  const l = life.ensure(st);
  const rec = {
    strategy, idx,
    cards: 0, distinct: new Set(), chars: 0, choices: 0,
    mindSeen: new Set(), mindDoneIds: new Set(), mindDone: 0, mindCalls: 0, mindAccepted: 0,
    story: new Set(), ledgerCards: new Set(), dailyCards: 0, coreYears: 0,
    tribTry: false, tribOk: false, tribReach: false, tribAge: null, tribAttempts: 0, tribRateSum: 0,
    turns: 0, secludeTurns: 0, eventTurns: 0,
    curve: [], err: null,
  };
  const draw = (scene) => drawAndChoose(st, scene, rec);
  rec.__draw = draw;

  doGate(st);
  draw('gate');
  if (!life.isDead(st)) draw('plaza');
  if (!life.isDead(st)) doLibrary(st, rec);
  if (!life.isDead(st)) doSword(st, rec);
  if (!life.isDead(st)) doRealm(st, rec);
  if (!life.isDead(st)) doAlchemy(st, rec);

  const secMul = (() => {
    const s = st.spirit;
    const base = s ? 0.75 + (s.purity || 20) * 0.0105 : 0.75;
    return s && effects(s).meritMul > 1 ? Math.min(1.95, base * 1.2) : base;
  })();

  let guard = 0;
  while (!life.isDead(st) && guard++ < MAX_TURNS) {
    const beforeRealm = life.realmIndex(st);
    maybeBreak(st);
    if (life.realmIndex(st) > beforeRealm) rec.realmUps = (rec.realmUps || 0) + 1;

    // 渡劫台：够门槛就上，一世两次
    if (!rec.tribReach) {
      const dc = CORE_PLACES.filter((k) => st.done[k]).length;
      if (dc >= NEED_PLACES && life.daoOf(st) >= DAO_GATE) {
        rec.tribReach = true;
        rec.tribReachAge = l.year;
      }
    }
    if (rec.tribReach && !rec.tribOk) {
      tryTribulation(st, rec);
      if (life.isDead(st)) break;
      if (rec.tribOk) maybeBreak(st);
    }

    // 没走完的地点，隔回合补
    if (rec.turns % 2 === 0) {
      if (!st.done.library) doLibrary(st, rec);
      if (!st.done.sword && !life.isDead(st)) doSword(st, rec);
      if (!st.done.realm && !life.isDead(st)) doRealm(st, rec);
      if (!st.done.alchemy && !life.isDead(st)) doAlchemy(st, rec);
      if (life.isDead(st)) break;
    }

    // 这一年怎么过
    let act = strategy;
    if (strategy === 'mixed') act = life.daoOf(st) < Math.min(life.daoCap(st) === Infinity ? DAO_GATE : life.daoCap(st), DAO_GATE) ? 'seclude' : 'event';
    if (act === 'seclude') {
      rec.secludeTurns += 1;
      const r = life.seclude(st, Math.min(SEC_CHUNK, Math.max(1, life.yearsLeft(st))), secMul);
      if (r.interrupted && r.interrupted.kind === 'dsl') life.dslFinish(st, 1, 1);
    } else {
      rec.eventTurns += 1;
      const flow = life.yearFlowOf(st);
      const action = EVENT_ROTATION[rec.turns % EVENT_ROTATION.length];
      life.spend(st, 1);
      if (life.isDead(st)) break;
      life.pickYear(st, action, flow);
    }
    rec.turns += 1;
    if (life.isDead(st)) break;

    // 曲线采样：每世每个年龄段只取第一次进入时的状态，避免长世把曲线拉偏
    const age = l.year;
    const bIdx = AGE_BUCKETS.findIndex(([lo, hi]) => age >= lo && age < hi);
    if (bIdx >= 0 && bIdx !== rec.lastBucket) {
      rec.lastBucket = bIdx;
      rec.curve.push({ bucket: bIdx, age, dao: life.daoOf(st), realm: life.realmIndex(st), span: l.span, karma: l.karma });
    }
    draw(SCENES[rec.turns % SCENES.length]);
  }

  // 收尾
  rec.endYear = l.year;
  rec.span = l.span;
  rec.spanUp = l.__spanUp;
  rec.spanDown = l.__spanDown;
  rec.stoneIn = l.__stoneIn;
  rec.stoneOut = l.__stoneOut;
  rec.lingshi = l.lingshi;
  rec.dao = life.daoOf(st);
  rec.merit = st.merit;
  rec.wu = l.wu || 0;
  rec.karma = l.karma || 0;
  rec.realm = life.realmIndex(st);
  rec.maxRealm = rec.realm;
  rec.pog = rec.realm; // 破境次数 = 最终境界下标（练气 0 → 化神 4）
  rec.doneCount = CORE_PLACES.filter((k) => st.done[k]).length;
  rec.cardsPerYear = rec.cards / Math.max(1, rec.endYear - life.START_YEAR);
  rec.mindSeenN = rec.mindSeen.size;
  rec.ledgerOpened = (l.ledger || []).length + Object.keys(l.ledgerDone || {}).length + Object.keys(l.ledgerLost || {}).length;
  rec.ledgerLive = (l.ledger || []).length;
  rec.ledgerSettled = Object.keys(l.ledgerDone || {}).length;
  rec.ledgerLost = Object.keys(l.ledgerLost || {}).length;
  rec.ending = (() => {
    try {
      if (st.tribulation && st.tribulation.ok) return life.endingOf(st, true).key;
      if (st.tribulation) return life.endingOf(st, false).key;
    } catch { /* 结局算不出来记 natural */ }
    return 'natural';
  })();
  rec.tribRate = rec.tribAttempts ? rec.tribRateSum / rec.tribAttempts : 0;
  if (has('debug') && idx === 0) {
    const ids = [...rec.distinct];
    console.error(`[debug ${strategy}] distinct=${ids.length} cards=${rec.cards} chars=${rec.chars} sample=${ids.slice(0, 40).join(',')}`);
  }

  // 时长（快/中/慢 三档阅读速度只差在「字/分」这一项；决策/转场固定）
  const cardMin = (cpm) => (rec.chars / cpm) * 60 / 60 + (rec.cards * SEC_PER_CARD) / 60;
  rec.minCard = cardMin(READ_CPM);
  rec.minFast = cardMin(600);
  rec.minSlow = cardMin(300);
  rec.minFull = rec.minCard + ((rec.turns + (rec.coreYears || 0)) * SEC_PER_TURN) / 60
    + (rec.tribTry ? SEC_TRIB / 60 : 0) + SEC_ENDING / 60;
  rec.minFullSlow = rec.minSlow + ((rec.turns + (rec.coreYears || 0)) * SEC_PER_TURN) / 60
    + (rec.tribTry ? SEC_TRIB / 60 : 0) + SEC_ENDING / 60;
  return rec;
}

/* ------------------------------ 汇总工具 ------------------------------ */
const pct = (x) => `${x.toFixed(1)}%`;
const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
const median = (a) => {
  if (!a.length) return 0;
  const s = a.slice().sort((x, y) => x - y);
  return s[Math.min(s.length - 1, Math.floor(s.length / 2))];
};
const q = (a, p) => {
  if (!a.length) return 0;
  const s = a.slice().sort((x, y) => x - y);
  return s[Math.min(s.length - 1, Math.floor(s.length * p))];
};
const hist = (arr, edges) => {
  const out = [];
  for (let i = 0; i < edges.length - 1; i++) {
    const lo = edges[i], hi = edges[i + 1];
    out.push({ range: `${lo}-${hi === 9999 ? '∞' : hi - 1}`, n: arr.filter((x) => x >= lo && x < hi).length });
  }
  return out;
};

const AGE_BUCKETS = [[16, 20], [21, 30], [31, 40], [41, 50], [51, 60], [61, 80], [81, 120], [121, 9999]];

function summarize(rows, inv) {
  const n = rows.length || 1;
  const nums = (k) => rows.map((r) => r[k]).filter((x) => Number.isFinite(x));
  const rate = (k) => (rows.filter((r) => r[k]).length / n) * 100;
  const allIds = new Set();
  for (const r of rows) for (const id of r.distinct) allIds.add(id);
  const eventIds = new Set(life.EVENTS.map((e) => String(e.id)));
  const seenEvents = new Set([...allIds].filter((id) => eventIds.has(id)));

  // 覆盖曲线：第 10/50/100/300/1000 世时的累计不同事件卡
  const milestones = [10, 50, 100, 300, 1000].filter((m) => m <= rows.length);
  const coverage = [];
  const acc = new Set();
  const marks = new Set(milestones);
  rows.forEach((r, i) => {
    for (const id of r.distinct) if (eventIds.has(id)) acc.add(id);
    if (marks.has(i + 1)) coverage.push({ lives: i + 1, seen: acc.size, pct: +(acc.size / eventIds.size * 100).toFixed(1) });
  });

  // 新卡边际：最后 20% 世每世新增
  const tailStart = Math.max(0, rows.length - Math.max(1, Math.round(rows.length * 0.2)));
  const tailAcc = new Set();
  for (let i = 0; i < tailStart; i++) for (const id of rows[i].distinct) if (eventIds.has(id)) tailAcc.add(id);
  let newInTail = 0;
  const tailSeen = new Set(tailAcc);
  for (let i = tailStart; i < rows.length; i++) {
    for (const id of rows[i].distinct) {
      if (eventIds.has(id) && !tailSeen.has(id)) { tailSeen.add(id); newInTail += 1; }
    }
  }
  const newPerLifeTail = newInTail / Math.max(1, rows.length - tailStart);
  const remain = eventIds.size - seenEvents.size;
  const livesToAll = newPerLifeTail > 0 ? remain / newPerLifeTail : Infinity;

  // 心事覆盖
  const mindIds = new Set(life.MINDS.map((m) => m.id));
  const mindSeenAll = new Set();
  const mindDoneAll = new Set();
  for (const r of rows) {
    for (const id of r.mindSeen || []) mindSeenAll.add(id);
    for (const id of r.mindDoneIds || []) mindDoneAll.add(id);
  }

  // 曲线：按年龄段聚合全部世的采样
  const curveRows = [];
  for (const [lo, hi] of AGE_BUCKETS) {
    const samples = [];
    for (const r of rows) for (const c of r.curve) if (c.age >= lo && c.age < hi) samples.push(c);
    curveRows.push({
      range: `${lo}-${hi === 9999 ? '∞' : hi}`,
      n: samples.length,
      dao: +mean(samples.map((x) => x.dao)).toFixed(1),
      realm: +mean(samples.map((x) => x.realm)).toFixed(2),
      span: +mean(samples.map((x) => x.span)).toFixed(0),
      karma: +mean(samples.map((x) => x.karma)).toFixed(2),
    });
  }

  const endingDist = {};
  for (const r of rows) endingDist[r.ending] = (endingDist[r.ending] || 0) + 1;

  // 不可达事件卡按族分桶（只做静态/族级归因，不和 A-11 的 cond 计数混用）
  const neverIds = [...eventIds].filter((id) => !seenEvents.has(id));
  const neverFam = new Map();
  for (const id of neverIds) neverFam.set(familyOf(id), (neverFam.get(familyOf(id)) || 0) + 1);
  const neverFlags = {
    origin: 0, spirit: 0, goal: 0, way: 0, trial: 0, cond: 0, age: 0, none: 0,
  };
  const byId = new Map(life.EVENTS.map((e) => [String(e.id), e]));
  for (const id of neverIds) {
    const e = byId.get(id) || {};
    if (e.origin) neverFlags.origin += 1;
    else if (e.spirit) neverFlags.spirit += 1;
    else if (e.goal) neverFlags.goal += 1;
    else if (e.way) neverFlags.way += 1;
    else if (e.trial) neverFlags.trial += 1;
    else if (typeof e.cond === 'function') neverFlags.cond += 1;
    else if (e.ageMin || e.ageMax) neverFlags.age += 1;
    else neverFlags.none += 1;
  }

  const tribReached = rows.filter((r) => r.tribReach).length;
  const tribOk = rows.filter((r) => r.tribOk).length;
  const cardCounts = nums('cards');
  const distinctCounts = rows.map((r) => r.distinct.size);
  const chars = nums('chars');
  const fullMins = nums('minFull');

  return {
    lives: rows.length,
    ageCurve: curveRows,
    end: {
      yearMean: +mean(nums('endYear')).toFixed(1),
      yearMedian: median(nums('endYear')),
      yearP10: q(nums('endYear'), 0.1),
      yearP90: q(nums('endYear'), 0.9),
      spanMean: +mean(nums('span')).toFixed(1),
      spanMedian: median(nums('span')),
      spanMax: Math.max(...nums('span')),
      spanUpMean: +mean(nums('spanUp')).toFixed(1),
      spanDownMean: +mean(nums('spanDown')).toFixed(1),
      spanOver100: +(rows.filter((r) => r.span > 100).length / n * 100).toFixed(1),
      spanOver200: +(rows.filter((r) => r.span > 200).length / n * 100).toFixed(1),
    },
    stat: {
      daoMean: +mean(nums('dao')).toFixed(1),
      daoMedian: median(nums('dao')),
      meritMean: +mean(nums('merit')).toFixed(1),
      wuMean: +mean(nums('wu')).toFixed(1),
      karmaMean: +mean(nums('karma')).toFixed(2),
      karmaHas: +(rows.filter((r) => r.karma > 0).length / n * 100).toFixed(1),
      realmDist: [0, 1, 2, 3, 4].map((i) => +(rows.filter((r) => r.maxRealm === i).length / n * 100).toFixed(1)),
      realmMean: +mean(nums('realm')).toFixed(2),
      pogMean: +mean(nums('pog')).toFixed(2),
    },
    gold: {
      lingshiMean: +mean(nums('lingshi')).toFixed(1),
      lingshiMedian: median(nums('lingshi')),
      inMean: +mean(nums('stoneIn')).toFixed(1),
      outMean: +mean(nums('stoneOut')).toFixed(1),
      netMean: +(mean(nums('stoneIn')) - mean(nums('stoneOut'))).toFixed(1),
      hoard50: +(rows.filter((r) => r.lingshi >= 50).length / n * 100).toFixed(1),
      hoard100: +(rows.filter((r) => r.lingshi >= 100).length / n * 100).toFixed(1),
      max: Math.max(...nums('lingshi')),
    },
    trib: {
      reachRate: +(tribReached / n * 100).toFixed(1),
      successRate: +(tribOk / n * 100).toFixed(1),
      successOfReached: +(tribReached ? tribOk / tribReached * 100 : 0).toFixed(1),
      reachAgeMedian: median(rows.filter((r) => r.tribReachAge).map((r) => r.tribReachAge)),
      successAgeMedian: median(rows.filter((r) => r.tribAge).map((r) => r.tribAge)),
      avgRate: +(mean(rows.filter((r) => r.tribAttempts).map((r) => r.tribRate)) * 100).toFixed(1),
      attemptsMean: +mean(nums('tribAttempts')).toFixed(2),
    },
    cards: {
      perLifeMean: +mean(cardCounts).toFixed(1),
      perLifeMedian: median(cardCounts),
      distinctMean: +mean(distinctCounts).toFixed(1),
      distinctMedian: median(distinctCounts),
      distinctP10: q(distinctCounts, 0.1),
      distinctP90: q(distinctCounts, 0.9),
      distinctMin: Math.min(...distinctCounts),
      distinctMax: Math.max(...distinctCounts),
      charsMean: Math.round(mean(chars)),
      charsMedian: median(chars),
      perYearMean: +mean(nums('cardsPerYear')).toFixed(2),
      ge45: +(rows.filter((r) => r.distinct.size >= 45).length / n * 100).toFixed(1),
      dailyCardsMean: +mean(nums('dailyCards')).toFixed(1),
      ledgerCardsMean: +mean(rows.map((r) => r.ledgerCards.size)).toFixed(1),
      storyCardsMean: +mean(rows.map((r) => r.story.size)).toFixed(1),
      storyAll18: +(rows.filter((r) => r.story.size >= 18).length / n * 100).toFixed(1),
    },
    minds: {
      seenMean: +mean(nums('mindSeenN')).toFixed(1),
      doneMean: +mean(nums('mindDone')).toFixed(2),
      seenAll: mindSeenAll.size,
      doneAll: mindDoneAll.size,
      pool: life.MINDS.length,
    },
    ledger: {
      openedMean: +mean(nums('ledgerOpened')).toFixed(2),
      settledMean: +mean(nums('ledgerSettled')).toFixed(2),
      lostMean: +mean(nums('ledgerLost')).toFixed(2),
    },
    time: {
      cardMean: +mean(nums('minCard')).toFixed(1),
      cardFastMean: +mean(nums('minFast')).toFixed(1),
      cardSlowMean: +mean(nums('minSlow')).toFixed(1),
      fullMean: +mean(fullMins).toFixed(1),
      fullMedian: median(fullMins),
      fullP10: +q(fullMins, 0.1).toFixed(1),
      fullP90: +q(fullMins, 0.9).toFixed(1),
      fullSlowMean: +mean(nums('minFullSlow')).toFixed(1),
      turnsMean: +mean(nums('turns')).toFixed(1),
      secludeTurnsMean: +mean(nums('secludeTurns')).toFixed(1),
      eventTurnsMean: +mean(nums('eventTurns')).toFixed(1),
    },
    coverage: {
      totalEvents: eventIds.size,
      seen: seenEvents.size,
      seenPct: +(seenEvents.size / eventIds.size * 100).toFixed(1),
      perLifeMean: +(rows.reduce((a, r) => a + [...r.distinct].filter((id) => eventIds.has(id)).length, 0) / n).toFixed(1),
      never: eventIds.size - seenEvents.size,
      neverFam: [...neverFam.entries()].sort((a, b) => b[1] - a[1]),
      neverFlags,
      curve: coverage,
      newPerLifeTail: +newPerLifeTail.toFixed(2),
      livesToAll: Number.isFinite(livesToAll) ? Math.round(livesToAll) : null,
      endingsSeen: Object.keys(endingDist).length,
      endingDist,
      inventory: inv,
    },
  };
}

/* ------------------------------ 主流程 ------------------------------ */
const inv = inventory();
const strategies = STRATEGY === 'all' ? ['seclude', 'event', 'mixed'] : [STRATEGY];
const result = {
  meta: {
    runs: RUNS, seed: SEED, strategies, gate: DAO_GATE, need: NEED_PLACES,
    events: life.EVENTS.length, minds: life.MINDS.length, people: Object.keys(life.PEOPLE).length,
    realms: life.REALMS.map((r) => `${r.name}:${r.dao}/${r.span}`),
    node: process.version,
  },
  inventory: inv,
  strategies: {},
};

const csv = ['strategy,idx,endYear,span,spanUp,spanDown,dao,merit,wu,karma,realm,pog,tribReach,tribOk,tribAge,cards,distinct,chars,turns,secludeTurns,eventTurns,mindSeen,mindDone,ledgerOpened,ledgerSettled,lingshi,stoneIn,stoneOut,minCard,minFull,ending'];

for (const s of strategies) {
  resetRng(seedFor(s));
  const rows = [];
  for (let i = 0; i < RUNS; i++) {
    try {
      rows.push(play(s, i));
    } catch (err) {
      console.error(`[${s}] 第 ${i} 世崩了：`, err && err.stack ? err.stack.split('\n').slice(0, 3).join(' | ') : err);
    }
  }
  result.strategies[s] = summarize(rows, inv);
  for (const r of rows) {
    csv.push([
      s, r.idx, r.endYear, r.span, r.spanUp, r.spanDown, r.dao, r.merit, r.wu, r.karma, r.realm, r.pog,
      r.tribReach ? 1 : 0, r.tribOk ? 1 : 0, r.tribAge ?? '', r.cards, r.distinct.size, r.chars, r.turns,
      r.secludeTurns, r.eventTurns, r.mindSeenN, r.mindDone, r.ledgerOpened, r.ledgerSettled,
      r.lingshi, r.stoneIn, r.stoneOut, r.minCard.toFixed(2), r.minFull.toFixed(2), r.ending,
    ].join(','));
  }
}

/* ------------------------------ 打印 ------------------------------ */
const printInv = () => {
  console.log('== 内容盘点（静态，字符串形态字数） ==');
  console.log(`事件池 ${inv.events} 张 / ${inv.eventsChars} 字（正文为函数、未计字的 ${inv.eventsFnBody} 张）· 心事 ${inv.minds} 条 / ${inv.mindsChars} 字 · 人物 ${inv.people} 位（人物志列 ${inv.peopleInRoster} 位）/ ${inv.peopleChars} 字`);
  console.log(`主线 ${inv.story} 卡 · 章节 ${inv.chapters} · 账本开头 ${inv.ledgerOpeners} 条 · 图鉴合计 ${inv.codexItems} 项`);
  console.log(`图鉴分类：${Object.entries(inv.codexCats).map(([k, v]) => `${v.label}${v.n}`).join(' / ')}`);
  console.log(`可读叙事文本（事件+心事+人物）≈ ${inv.totalNarrativeChars} 字`);
  console.log(`事件族：${inv.byFamily.slice(0, 14).map(([k, v]) => `${k}*${v}`).join(' ')}`);
  console.log(`年龄窗：${Object.entries(inv.ages).map(([k, v]) => `${k}:${v}`).join(' ')}`);
  console.log(`场景：${inv.sceneCount.slice(0, 12).map(([k, v]) => `${k}:${v}`).join(' ')}`);
};

console.log(`A-15 压力测试 · ${RUNS} 世 × ${strategies.length} 策略 · seed=${SEED}`);
printInv();

for (const s of strategies) {
  const r = result.strategies[s];
  console.log(`\n=== ${s} · ${r.lives} 世 ===`);
  console.log(`终年 均值 ${r.end.yearMean} / 中位 ${r.end.yearMedian}（P10 ${r.end.yearP10} / P90 ${r.end.yearP90}）· 寿元上限 均值 ${r.end.spanMean} / 中位 ${r.end.spanMedian} / 最高 ${r.end.spanMax} · 上限>100 年 ${pct(r.end.spanOver100)} / >200 年 ${pct(r.end.spanOver200)} · 一生寿元净增 ${r.end.spanUpMean} 年（减 ${r.end.spanDownMean}）`);
  console.log(`道行 均值 ${r.stat.daoMean} / 中位 ${r.stat.daoMedian} · 功德 ${r.stat.meritMean} · 悟 ${r.stat.wuMean} · 业力 ${r.stat.karmaMean}（有业力 ${pct(r.stat.karmaHas)}）· 境界均值 ${r.stat.realmMean}（练气/筑基/金丹/元婴/化神 = ${r.stat.realmDist.join('/')}%）· 破境 ${r.stat.pogMean} 次`);
  console.log(`灵石 终值均值 ${r.gold.lingshiMean} / 中位 ${r.gold.lingshiMedian} / 最高 ${r.gold.max} · 入 ${r.gold.inMean} / 出 ${r.gold.outMean} / 净 ${r.gold.netMean} · ≥50 枚 ${pct(r.gold.hoard50)} / ≥100 枚 ${pct(r.gold.hoard100)}`);
  console.log(`渡劫台 到达 ${pct(r.trib.reachRate)}（首达中位 ${r.trib.reachAgeMedian} 岁）· 成功 ${pct(r.trib.successRate)}（到达者中 ${pct(r.trib.successOfReached)}，成功中位 ${r.trib.successAgeMedian} 岁）· 上台均值成功率 ${pct(r.trib.avgRate)} · 平均尝试 ${r.trib.attemptsMean} 次`);
  console.log(`卡片 每世 ${r.cards.perLifeMean} 张 / 中位 ${r.cards.perLifeMedian} · 不同 ${r.cards.distinctMean} 张（中位 ${r.cards.distinctMedian} / P10 ${r.cards.distinctP10} / P90 ${r.cards.distinctP90} / min ${r.cards.distinctMin} / max ${r.cards.distinctMax}）· 每世 ${r.cards.charsMean} 字 · 卡密度 ${r.cards.perYearMean} 张/年 · ≥45 张不同卡 ${pct(r.cards.ge45)} · 主线卡 ${r.cards.storyCardsMean} 张/世（18 张全见 ${pct(r.cards.storyAll18)}）`);
  console.log(`心事 见到 ${r.minds.seenMean} 条/世 · 了结 ${r.minds.doneMean} 条/世 · ${r.lives} 世累计见到 ${r.minds.seenAll}/${r.minds.pool} · 了结 ${r.minds.doneAll}/${r.minds.pool}`);
  console.log(`账本 开 ${r.ledger.openedMean} / 了结 ${r.ledger.settledMean} / 失联 ${r.ledger.lostMean}`);
  console.log(`时长（不含小游戏）卡片口径 中速 ${r.time.cardMean} 分（快 ${r.time.cardFastMean} / 慢 ${r.time.cardSlowMean}）· 全流程口径 均值 ${r.time.fullMean} / 中位 ${r.time.fullMedian}（P10 ${r.time.fullP10} / P90 ${r.time.fullP90} / 慢速 ${r.time.fullSlowMean}）· 回合 ${r.time.turnsMean}（闭关 ${r.time.secludeTurnsMean} / 事件 ${r.time.eventTurnsMean}）`);
  console.log(`覆盖 ${r.coverage.seen}/${r.coverage.totalEvents}（${pct(r.coverage.seenPct)}）· 单世事件卡 ${r.coverage.perLifeMean} 张 · 不可达 ${r.coverage.never} 张 · 尾部每世新增 ${r.coverage.newPerLifeTail} 张 → 补齐还需约 ${r.coverage.livesToAll} 世`);
  console.log(`不可达族：${r.coverage.neverFam.slice(0, 12).map(([k, v]) => `${k}*${v}`).join(' ')} · 归因 origin ${r.coverage.neverFlags.origin} / spirit ${r.coverage.neverFlags.spirit} / goal ${r.coverage.neverFlags.goal} / way ${r.coverage.neverFlags.way} / trial ${r.coverage.neverFlags.trial} / cond ${r.coverage.neverFlags.cond} / 年龄 ${r.coverage.neverFlags.age} / 无附加 ${r.coverage.neverFlags.none}`);
  console.log(`首轮口径：渡劫成功 ${pct(r.trib.successRate)} · 元婴及以上 ${pct((r.stat.realmDist[3] + r.stat.realmDist[4]))} · 化神 ${pct(r.stat.realmDist[4])} · 寿终未登台 ${pct(r.coverage.endingDist.natural ? r.coverage.endingDist.natural / r.lives * 100 : 0)}`);
  console.log(`结局分布 ${Object.entries(r.coverage.endingDist).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}:${v}`).join(' ')}`);
  console.log(`覆盖曲线 ${r.coverage.curve.map((c) => `${c.lives}世:${c.seen}(${c.pct}%)`).join('  ')}`);
}

// 年龄曲线单独打印（复用最近的 summary 里没存，重算存进 result）
console.log('\n== 年龄曲线（三种策略，按年龄段聚合全部世采样） ==');
for (const s of strategies) {
  const r = result.strategies[s];
  console.log(`[${s}]`);
  console.log('年龄\t样本\t道行\t境界\t寿元上限\t业力');
  for (const c of r.ageCurve) console.log(`${c.range}\t${c.n}\t${c.dao}\t${c.realm}\t${c.span}\t${c.karma}`);
}

// 原始产物
fs.mkdirSync(OUT_DIR, { recursive: true });
const stamp = `runs-${RUNS}-seed-${SEED}`;
fs.writeFileSync(path.join(OUT_DIR, `summary-${stamp}.json`), JSON.stringify(result, null, 2));
fs.writeFileSync(path.join(OUT_DIR, `lives-${stamp}.csv`), csv.join('\n') + '\n');
console.log(`\n产物：${path.join(OUT_DIR, `summary-${stamp}.json`)}`);
console.log(`产物：${path.join(OUT_DIR, `lives-${stamp}.csv`)}（每世一行，可自行复核）`);
