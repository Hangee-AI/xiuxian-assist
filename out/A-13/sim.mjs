/**
 * A-13 · 12 类结局 · 300 世可达性模拟（只读 src，不改任何源码）
 *
 * 用法：
 *   node out/A-13/sim.mjs                     # 300 世 × 4 档玩家
 *   node out/A-13/sim.mjs --runs=300 --seed=20261215
 *   node out/A-13/sim.mjs --profile=guide     # 只跑一档
 *
 * 四档玩家（每档 300 世，固定 seed，可逐字复跑）：
 *   guide  = 跟底栏走（广场→藏经阁→剑冢→后山→丹房）→ 能破就破 → 够门槛就登台；
 *            主线选择一律点第一个（s13 = 「我上去」）→ 覆盖碑/无名/雷。
 *   three  = 只走三处（剑冢/丹房/广场），永远凑不齐 4 处 → 从不上台 → 落「传」或大限页。
 *   sect   = 走四处 + 破境到金丹 + 宗门面板领位子 + 收徒，但**不上台**（守山到老）→ 专门检验「传」。
 *   casual = 随缘抽卡、不刻意走地点、只破一次境（A-01 casual 口径）。
 *
 * 口径与限制（报告里逐条写）：
 *   - 走地点/渡劫/破境/主线/抽卡全部调用真实函数；只有「玩家手」是参数化的。
 *   - 三问按 scenes.js:3747 的真实口径 `Σd × 0.5` 进渡劫率；答案本身不落盘（scenes.js:3536），
 *     所以本模拟也不让三问参与结局判定——S-06 §5.3 就是这么定的。
 *   - q2_26（开邪门）/ q2_33（守井）/ q2_35（守灯）/ q2_34（传）未接线（S-06 §4），
 *     本模拟不伪造这些卡；它们的可达性用「旗标有没有人写」的静态检查给结论。
 *   - 结局判定用 S-06 §1.3 的参考实现（与 enum-endings.mjs 同一份），
 *     同时记录「现码在渡劫成功时记的图鉴 key」（scenes.js:3804），两列对照。
 */
import * as life from '../../src/life.js';
import { rollSpirit, tribulationRate } from '../../src/spirit.js';
import * as craft from '../../src/craft.js';
import * as sect from '../../src/sect.js';

/* ------------------------------- 参数 ------------------------------- */
const argv = process.argv.slice(2);
const EQ = {};
for (const a of argv) {
  const m = /^--([\w-]+)=(.*)$/.exec(a);
  if (m) EQ[m[1]] = m[2];
}
const RUNS = Number(EQ.runs || 300);
const SEED = (Number(EQ.seed || 20261215) >>> 0) || 1;
const D2_GATE = Number(EQ.gate || 150); // scenes.js:3557
const D2_NEED = Number(EQ.need || 4);   // scenes.js:3555
const ONLY = EQ.profile || 'all';
/* --fixs13=1：模拟侧预览「s13_truth 不再被 namesGone 丢掉」之后的可达性。
 * 只在内存里给这张卡加 goneOk，不动 src；报告里与现状分两列。 */
const FIX_S13 = EQ.fixs13 === '1';
if (FIX_S13) {
  const s13 = life.STORY.find((b) => b.id === 's13_truth');
  if (s13) s13.goneOk = true;
}

let rngState = SEED;
Math.random = () => {
  rngState = (rngState * 1664525 + 1013904223) >>> 0;
  return rngState / 4294967296;
};
const resetRng = (s) => { rngState = (s >>> 0) || 1; };
const seedFor = (name) => {
  let h = 2166136261;
  for (const ch of String(name)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return (SEED ^ h) >>> 0;
};
const pick = (a) => a[Math.floor(Math.random() * a.length)];

/* --------------------------- S-06 参考实现 --------------------------- */
/* 对照 deliver/S-06:docs/lore/endings-2-final.md §1.3（L57-L72）、§1.4（L79-L86） */
const darkTrackOf = (l) => ['dan', 'fu', 'zhen'].some(
  (p) => l.craft && l.craft.paths && l.craft.paths[p] && l.craft.paths[p].track === 'dark'
);
const dirtyOf = (state) => {
  const l = life.ensure(state);
  const m = life.ledgerMood(state);
  const due = (l.ledger || []).filter((e) => l.year >= e.due).length;
  return m.refused >= 1 || m.lapsed >= 1 || due >= 2;
};
function endingKeySpec(state) {
  const l = life.ensure(state);
  if (life.flagOf(state, 'departed')) return 'out';
  const trib = state.tribulation;
  if (!trib) {
    const d = l.disciple;
    if ((d && d.alive !== false) || life.flagOf(state, 'heir')) return 'heir';
    return null;
  }
  if (!trib.ok) return 'thunder';
  if (life.flagOf(state, 'well_guard')) return 'well';
  if (life.flagOf(state, 'lamp_keeper')) return 'lamp';
  const res = (l.story.flags || {}).resolve;
  if (res === 'up' && (l.karma || 0) >= 6 && darkTrackOf(l)) return 'demon';
  if (res === 'cut') return 'return';
  if (res === 'swap') return 'push';
  if (res === 'flee') return 'back';
  if (res === 'up') return dirtyOf(state) ? 'bound' : 'stele';
  return 'nameless';
}

/* ------------------------------- 状态 ------------------------------- */
function makeState(idx) {
  const st = { merit: 0, done: {}, spirit: null, sword: null, tribulation: null, life: life.newLife() };
  st.life.seed = (SEED + idx * 2654435761) >>> 0;
  st.life.bornAt = 1700000000000 + idx;
  return st;
}

const SCENES = ['gate', 'plaza', 'map', 'library', 'alchemy', 'sword', 'realm', 'forest', 'tribulation', 'cave'];
const PLACES = ['gate', 'alchemy', 'sword', 'realm', 'library', 'forest'];

/* ------------------------------ 地点 ------------------------------ */
function doGate(st) {
  if (st.done.gate) return;
  const s = rollSpirit();
  s.artifact = { metal: '青冥剑', wood: '青藤杖', water: '玄水镜', fire: '离火铃', earth: '厚土印' }[s.element] || '无名器';
  st.spirit = s;
  st.done.gate = true;
  life.gainMerit(st, 15);
}
function doSword(st) {
  if (st.done.sword || life.isDead(st)) return;
  if (Math.random() < 0.1) return;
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
  life.addItem(st, 'herb', 2);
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
    if (!st.done.forest) life.addItem(st, 'herb', 1);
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
function maybeBreak(st, rec) {
  for (let guard = 0; guard < 8; guard += 1) {
    const cur = life.realmIndex(st);
    if (cur >= life.REALMS.length - 1) return;
    const next = life.REALMS[cur + 1];
    if (life.daoOf(st) < (next.dao || 0)) return;
    if (next.name === '金丹' && !((st.life.dsl || {}).done >= 1)) life.dslFinish(st, 1, 1);
    if (next.name === '元婴' && !(st.tribulation && st.tribulation.ok)) return;
    const r = life.breakthrough(st);
    if (!r.ok) return;
    rec.maxRealm = Math.max(rec.maxRealm, life.realmIndex(st));
  }
}

/* ------------------------------ 渡劫 ------------------------------ */
function askBonus(st) {
  let b = 0;
  try {
    for (const q of life.questions(st)) b += Math.max(...q.opts.map((o) => Number(o.d) || 0));
  } catch { b = 0; }
  return b * 0.5; // scenes.js:3747
}
function attemptTrib(st, rec) {
  const doneCount = PLACES.filter((k) => st.done[k]).length;
  if (doneCount < D2_NEED || life.daoOf(st) < D2_GATE) return false;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const rate = life.tribChance(st, tribulationRate(st.spirit, st.merit), askBonus(st) + craft.tribBonus(st));
    const qiyun = (st.spirit?.traits || []).some((t) => t.id === 'qiyun');
    rec.tribAttempts += 1;
    rec.rateSum += rate;
    if (Math.random() < rate || qiyun) {
      st.tribulation = { ok: true, rate, retried: !!st.life.flags.tribRetryUsed };
      rec.tribOk = true;
      rec.tribAge = life.ensure(st).year;
      // 现码：渡劫成功当场算 key 并记图鉴（scenes.js:3804 / 3815）
      rec.codex.add(life.endingOf(st, true).key);
      return true;
    }
    st.tribulation = { ok: false, rate };
    // 现码：失败当场记 thunder（scenes.js:3827）
    rec.codex.add('thunder');
    const cut = Math.max(20, Math.min(60, Math.round(life.yearsLeft(st) * 0.2)));
    life.spend(st, cut, true);
    if (life.isDead(st)) return false;
    if (st.life.flags.tribRetryUsed || life.yearsLeft(st) < 20) return false;
    st.life.flags.tribRetryUsed = 1; // scenes.js:3777
    life.spend(st, 12, true);
    st.life.wu = Math.max(0, (st.life.wu || 0) - 1);
    life.gainMerit(st, -40);
    st.tribulation = null;
    if (life.isDead(st)) return false;
  }
  return false;
}

/* ---------------------------- 主线 / 抽卡 ---------------------------- */
const S13_PICK = {
  up: '我上去',
  cut: '地脉',
  swap: '换一个人',
  flee: '我不去',
};
function pickOpt(card, opts, policy) {
  if (policy === 'random') return pick(opts);
  if (policy.startsWith('s13:') && card.id === 's13_truth') {
    const want = S13_PICK[policy.slice(4)];
    const hit = opts.find((o) => want && String(o.t || '').includes(want));
    return hit || opts[0];
  }
  return opts[0];
}
function drainStory(st, rec, policy) {
  for (let i = 0; i < 2; i += 1) {
    const beat = life.nextBeat(st);
    if (!beat) return;
    const l = life.ensure(st);
    l.story.seen[beat.id] = 1;
    l.evCount += 1;
    l.lastEv = l.year;
    const opts = (beat.opts || []).filter((o) => { try { return !o.cond || o.cond(st); } catch { return false; } });
    if (!opts.length) return;
    const o = pickOpt(beat, opts, policy);
    life.applyOption(st, o, beat);
    rec.beats.push(beat.id);
    if (life.isDead(st)) return;
  }
}

function drawAndChoose(st, scene, rec, policy) {
  const card = life.drawEvent(st, scene);
  if (!card) return;
  const opts = (card.opts || []).filter((o) => { try { return !o.cond || o.cond(st); } catch { return false; } });
  if (opts.length) life.applyOption(st, pickOpt(card, opts, policy), card);
  // 心事：齐了就交（A-11 同口径）
  try {
    for (const m of (st.life.mind || []).slice()) {
      if (life.mindReady(st, m) && Math.random() < 0.7) life.mindFinish(st, m.id);
    }
  } catch { /* 心事结算失败不影响结局统计 */ }
  try { life.mindDo(st, `visit_${scene}`); } catch { /* 同上 */ }
}

/* ---------------------------- 四档玩家 ---------------------------- */
function playGuide(idx, profile) {
  const st = makeState(idx);
  const rec = {
    profile, beats: [], codex: new Set(), maxRealm: 0, maxDao: 0, maxKarma: 0,
    tribOk: false, tribAge: null, tribAttempts: 0, rateSum: 0, tribReach: false,
  };
  const l = life.ensure(st);
  const policy = profile === 'cut' ? 's13:cut'
    : profile === 'swap' ? 's13:swap'
      : profile === 'flee' ? 's13:flee' : 'first';
  const first = policy;
  const walkAll = profile !== 'three';
  doGate(st);
  drawAndChoose(st, 'gate', rec, first);
  if (life.isDead(st)) return finish(st, rec);
  drawAndChoose(st, 'plaza', rec, first);
  if (walkAll && !life.isDead(st)) { doLibrary(st); drawAndChoose(st, 'library', rec, first); }
  if (!life.isDead(st)) { doSword(st); drawAndChoose(st, 'sword', rec, first); }
  if (walkAll && !life.isDead(st)) { doRealm(st); drawAndChoose(st, 'realm', rec, first); }
  if (!life.isDead(st)) { doAlchemy(st); drawAndChoose(st, 'alchemy', rec, first); }
  maybeBreak(st, rec);

  let guard = 0;
  while (!life.isDead(st) && guard++ < 600) {
    drainStory(st, rec, first);
    if (life.isDead(st)) break;
    // 补没走完的地点
    if (walkAll && !st.done.library) doLibrary(st);
    if (!life.isDead(st) && !st.done.sword) doSword(st);
    if (walkAll && !life.isDead(st) && !st.done.realm) doRealm(st);
    if (!life.isDead(st) && !st.done.alchemy) doAlchemy(st);
    maybeBreak(st, rec);
    // 宗门档：金丹后领位子、收徒，但不上台
    if (profile === 'sect') {
      if (!l.elder && sect.elderOpen(st)) sect.becomeElder(st, sect.elderOptions()[0].id);
      if (l.elder && !l.disciple && sect.canTakeDisciple(st).ok) {
        const pool = sect.disciplePool(st);
        if (pool.length) sect.takeDisciple(st, pool[0].id);
      }
    }
    // 其余档：够门槛就登台（sect 永远不登台；three 凑不齐 4 处也登不了台）
    if (profile !== 'sect') {
      const dc = PLACES.filter((k) => st.done[k]).length;
      if (!rec.tribReach && dc >= D2_NEED && life.daoOf(st) >= D2_GATE) {
        rec.tribReach = true;
        rec.tribAge = l.year;
      }
      if (rec.tribReach && !rec.tribOk && !(st.tribulation && !st.tribulation.ok && st.life.flags.tribRetryUsed)) {
        attemptTrib(st, rec);
        if (life.isDead(st)) break;
      }
    }
    // 门：gateInner 成立就「走出去」（GATE_CARD 第一个选项，life.js:6641-6650）
    if (!life.isDead(st) && life.gateInner(st)) {
      const gate = life.GATE_CARD;
      life.applyOption(st, gate.opts[0], gate);
      rec.gateOpened = true;
      break;
    }
    const scene = SCENES[(rec.beats.length + guard) % SCENES.length];
    // demon 档：按 craft.drawPathCard 的真实入口去碰邪门师承（d_dan / d_fu / d_zhen）
    if (profile === 'demon' && ['alchemy', 'map', 'forest'].includes(scene)) {
      const pc = craft.drawPathCard(st, scene);
      if (pc) {
        const popts = (pc.opts || []).filter((o) => { try { return !o.cond || o.cond(st); } catch { return false; } });
        if (popts.length) life.applyOption(st, popts[0], pc);
      }
    }
    life.spend(st, 1);
    if (life.isDead(st)) break;
    rec.maxDao = Math.max(rec.maxDao, life.daoOf(st));
    rec.maxRealm = Math.max(rec.maxRealm, life.realmIndex(st));
    rec.maxKarma = Math.max(rec.maxKarma, l.karma || 0);
    drawAndChoose(st, scene, rec, first);
  }
  return finish(st, rec);
}

function playCasual(idx) {
  const st = makeState(idx);
  const rec = { profile: 'casual', beats: [], codex: new Set(), maxRealm: 0, maxDao: 0, maxKarma: 0, tribOk: false, tribAge: null, tribAttempts: 0, rateSum: 0, tribReach: false };
  doGate(st);
  drawAndChoose(st, 'gate', rec, 'random');
  let guard = 0;
  while (!life.isDead(st) && guard++ < 900) {
    drainStory(st, rec, 'random');
    if (life.isDead(st)) break;
    if (!(st.life.flags && st.life.flags._brokeOnce) && life.daoOf(st) >= 80) {
      const r = life.breakthrough(st);
      if (r.ok) st.life.flags._brokeOnce = 1;
    }
    const dc = PLACES.filter((k) => st.done[k]).length;
    if (dc >= D2_NEED && life.daoOf(st) >= D2_GATE) {
      rec.tribReach = true;
      if (!rec.tribOk) attemptTrib(st, rec);
      if (life.isDead(st)) break;
    }
    if (life.gateInner(st)) {
      life.applyOption(st, life.GATE_CARD.opts[0], life.GATE_CARD);
      rec.gateOpened = true;
      break;
    }
    const scene = pick(SCENES);
    life.spend(st, 1);
    if (life.isDead(st)) break;
    rec.maxDao = Math.max(rec.maxDao, life.daoOf(st));
    rec.maxRealm = Math.max(rec.maxRealm, life.realmIndex(st));
    drawAndChoose(st, scene, rec, 'random');
  }
  return finish(st, rec);
}

/* ------------------------------ 收尾 ------------------------------ */
function finish(st, rec) {
  const l = life.ensure(st);
  const flags = l.story.flags || {};
  const m = life.ledgerMood(st);
  const due = (l.ledger || []).filter((e) => l.year >= e.due).length;
  const dark = darkTrackOf(l);
  if (life.flagOf(st, 'departed')) rec.codex.add('out'); // scenes.js:6062
  rec.spec = endingKeySpec(st);
  rec.endYear = l.year;
  rec.span = l.span;
  rec.realm = life.realmIndex(st);
  rec.dao = life.daoOf(st);
  rec.karma = l.karma || 0;
  rec.resolve = flags.resolve || null;
  rec.flags = {
    departed: +!!flags.departed,
    well_guard: +!!flags.well_guard,
    lamp_keeper: +!!flags.lamp_keeper,
    heir: +!!flags.heir,
    disciple: +!!(l.disciple && l.disciple.alive !== false),
    dark: +dark,
  };
  rec.dirty = m.refused >= 1 || m.lapsed >= 1 || due >= 2;
  rec.dirtyWhy = { refused: m.refused, lapsed: m.lapsed, due };
  rec.mindN = (l.mind || []).length;
  rec.gateInner = life.gateInner(st);
  rec.codexKeys = [...rec.codex];
  rec.maxDao = Math.max(rec.maxDao, rec.dao);
  rec.maxRealm = Math.max(rec.maxRealm, rec.realm);
  rec.maxKarma = Math.max(rec.maxKarma, rec.karma);
  rec.rateAvg = rec.tribAttempts ? rec.rateSum / rec.tribAttempts : 0;
  return rec;
}

/* ------------------------------ 跑表 ------------------------------ */
const PROFILES = ONLY === 'all' ? ['guide', 'cut', 'swap', 'flee', 'demon', 'three', 'sect', 'casual'] : [ONLY];
const out = { meta: { runs: RUNS, seed: SEED, gate: D2_GATE, need: D2_NEED, fixs13: FIX_S13 }, profiles: {} };
const pct = (a, b) => (b ? `${(a / b * 100).toFixed(1)}%` : '—');

for (const name of PROFILES) {
  const seed = seedFor(name);
  resetRng(seed);
  const rows = [];
  for (let i = 0; i < RUNS; i += 1) {
    try {
      if (name === 'casual') rows.push(playCasual(i));
      else rows.push(playGuide(i, name));
    } catch (err) {
      console.error(`[${name}] 第 ${i} 世崩了：`, err && err.stack ? err.stack.split('\n').slice(0, 2).join(' | ') : err);
    }
  }
  const n = rows.length || 1;
  const count = (f) => rows.filter(f).length;
  const keys = ['stele', 'return', 'push', 'back', 'nameless', 'thunder', 'out', 'bound', 'well', 'lamp', 'demon', 'heir', null];
  const specDist = {};
  for (const k of keys) specDist[String(k)] = count((r) => r.spec === k);
  const codexDist = {};
  for (const r of rows) for (const k of r.codexKeys) codexDist[k] = (codexDist[k] || 0) + 1;
  const resolveDist = {};
  for (const r of rows) resolveDist[String(r.resolve)] = (resolveDist[String(r.resolve)] || 0) + 1;
  const sum = (f) => rows.reduce((a, r) => a + (Number(f(r)) || 0), 0);
  const rowsTrib = rows.filter((r) => r.tribOk);

  out.profiles[name] = {
    lives: rows.length,
    specDist,
    codexDist,
    multiCodex: count((r) => r.codexKeys.length > 1),
    resolveDist,
    flags: {
      departed: count((r) => r.flags.departed),
      well_guard: count((r) => r.flags.well_guard),
      lamp_keeper: count((r) => r.flags.lamp_keeper),
      heir: count((r) => r.flags.heir),
      disciple: count((r) => r.flags.disciple),
      dark: count((r) => r.flags.dark),
      dirty: count((r) => r.dirty),
      gateInner: count((r) => r.gateInner),
    },
    trib: {
      okRate: +(rowsTrib.length / n * 100).toFixed(1),
      okMedianAge: median(rowsTrib.map((r) => r.tribAge)),
      avgRate: +(sum((r) => (r.tribAttempts ? r.rateAvg : 0)) / Math.max(1, count((r) => r.tribAttempts)) * 100).toFixed(1),
    },
    nums: {
      yearMean: +(sum((r) => r.endYear) / n).toFixed(1),
      spanMean: +(sum((r) => r.span) / n).toFixed(1),
      daoMax: Math.max(...rows.map((r) => r.maxDao), 0),
      daoMean: +(sum((r) => r.dao) / n).toFixed(1),
      realmMax: Math.max(...rows.map((r) => r.maxRealm), 0),
      realmDist: [0, 1, 2, 3, 4].map((k) => count((r) => r.maxRealm === k)),
      karmaMax: Math.max(...rows.map((r) => r.maxKarma), 0),
      karmaMean: +(sum((r) => r.karma) / n).toFixed(2),
      mindZero: count((r) => r.mindN === 0),
    },
  };
}

function median(a) {
  if (!a.length) return null;
  const s = a.slice().sort((x, y) => x - y);
  return s[Math.floor(s.length / 2)];
}

const KEY12 = ['stele', 'return', 'push', 'back', 'nameless', 'thunder', 'out', 'bound', 'well', 'lamp', 'demon', 'heir'];
console.log(`== A-13 · 结局可达性模拟 · ${RUNS} 世/档 · seed ${SEED} · 门槛 need=${D2_NEED} dao=${D2_GATE} ==`);
for (const [name, s] of Object.entries(out.profiles)) {
  console.log(`\n--- ${name} · ${s.lives} 世 ---`);
  console.log(`S-06 定局分布：${KEY12.map((k) => `${k} ${s.specDist[k]}(${pct(s.specDist[k], s.lives)})`).join(' · ')} · 无key ${s.specDist.null}`);
  console.log(`现在图鉴会记的 key（scenes.js:3804/3827/6062）：${Object.entries(s.codexDist).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(' · ') || '（无）'} · 一世记 ≥2 个 key 的 ${s.multiCodex} 世`);
  console.log(`resolve 分布：${Object.entries(s.resolveDist).map(([k, v]) => `${k}:${v}`).join(' · ')}`);
  console.log(`旗标/状态：departed ${s.flags.departed} · well_guard ${s.flags.well_guard} · lamp_keeper ${s.flags.lamp_keeper} · heir ${s.flags.heir} · 徒弟活 ${s.flags.disciple} · dark ${s.flags.dark} · dirty ${s.flags.dirty} · gateInner ${s.flags.gateInner}`);
  console.log(`渡劫：成 ${s.trib.okRate}%（成功中位 ${s.trib.okMedianAge} 岁，上台均值 ${s.trib.avgRate}%）`);
  console.log(`数值：终年均值 ${s.nums.yearMean} / 寿元均值 ${s.nums.spanMean}；道行均值 ${s.nums.daoMean} / 最大 ${s.nums.daoMax}；境界最大 ${s.nums.realmMax} / 分布 ${s.nums.realmDist.join('/')}；业力均值 ${s.nums.karmaMean} / 最大 ${s.nums.karmaMax}；心事清空 ${s.nums.mindZero} 世`);
}

console.log('\n__JSON__');
console.log(JSON.stringify(out, null, 2));
