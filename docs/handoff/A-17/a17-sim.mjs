/**
 * A-17 · 3000 世可达性 / 经济 / 时长压力测试（只读，不改 src）
 *
 * 用法（在仓库根目录）：
 *   node docs/handoff/A-17/a17-sim.mjs --runs=3000 --seed=20261216 --mode=life
 *   node docs/handoff/A-17/a17-sim.mjs --runs=3000 --seed=20261216 --mode=cover
 *
 * mode=life  ：按真人打法走一世（每年一处地点、抽一张卡、点选项、破境、登台）；
 * mode=cover ：最大覆盖口径（随机子系统状态 + 随机场景 + 随机选项），只回答“写了的卡能不能被抽到”。
 *
 * 所有数值结算都调用 src/life.js / src/craft.js / src/items.js 的真实函数；
 * 本脚本只做三件事：掷场景、选选项、记账。
 *
 * 输出：stdout 人读表 + docs/handoff/A-17/out/<mode>-<runs>-<seed>.json 原始数据
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as life from '../../../src/life.js';
import * as craft from '../../../src/craft.js';
import * as items from '../../../src/items.js';
import { rollSpirit, effects, tribulationRate } from '../../../src/spirit.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, 'raw');
fs.mkdirSync(OUT, { recursive: true });

/* ------------------------------- 参数 ------------------------------- */
const argv = process.argv.slice(2);
const arg = (k, d) => {
  const m = argv.find((a) => a.startsWith(`--${k}=`));
  if (m) return m.split('=').slice(1).join('=');
  const i = argv.indexOf(`--${k}`);
  return i >= 0 ? argv[i + 1] : d;
};
const RUNS = Number(arg('runs', 3000));
const SEED = Number(arg('seed', 20261216));
const MODE = String(arg('mode', 'life')); // life | cover
const POLICY = String(arg('policy', 'mix')); // up | mix | random
const GATE = Number(arg('gate', 150)); // 渡劫台道行门槛（scenes.js DAO_GATE=150）
const BREAK_LEFT = Number(arg('breakLeft', 30)); // 余寿多少年才肯破境
const VERBOSE = argv.includes('--verbose');
const TRACE = argv.includes('--trace');

/* 种子：本脚本自己一套 LCG，保证同 seed 同结果。
   life.js 里所有随机走 Math.random，所以直接替换全局。 */
let S = SEED >>> 0 || 1;
const rnd = () => { S = (S * 1664525 + 1013904223) >>> 0; return S / 4294967296; };
Math.random = rnd;
const pick = (a) => a[Math.floor(rnd() * a.length)];
const chance = (p) => rnd() < p;

/* ------------------------------- 工具 ------------------------------- */
const pct = (a, b) => (b ? (a / b) * 100 : 0);
const q = (arr, p) => {
  if (!arr.length) return NaN;
  const a = [...arr].sort((x, y) => x - y);
  return a[Math.min(a.length - 1, Math.max(0, Math.floor((a.length - 1) * p)))];
};
const mean = (arr) => (arr.length ? arr.reduce((x, y) => x + y, 0) / arr.length : NaN);
const f1 = (n) => (Number.isFinite(n) ? n.toFixed(1) : '—');
const f0 = (n) => (Number.isFinite(n) ? Math.round(n) : '—');

/* ------------------------------- 统计桶 ------------------------------- */
const STAT = {
  lives: 0,
  // 可达性
  seenLives: new Map(),      // event id -> 见过的世数
  firstYear: new Map(),      // event id -> [year...]
  seenCategory: new Map(),   // id -> {id, kind}
  // 单世
  cardsPerLife: [],          // 抽到的总张数（含重复）
  uniquePerLife: [],
  yearsPerLife: [],
  blankYears: [],            // 一年没有任何卡
  repeatDraws: 0,
  drawTotal: 0,
  // 开链
  chainsPerLife: [],
  livesWithChain: 0,
  livesWithReturn: 0,
  returnIds: new Map(),
  chainIds: new Map(),       // ledger row id -> lives
  openerSeen: new Map(),     // 链开头卡 id -> lives
  // 渡劫
  tribReach: 0, tribOK: 0, tribFail: 0, tribRetry: 0, tribRateSum: 0, tribAge: [],
  tribDaoAt: [],
  endDao: [], maxDao: [],
  doneCount: [], missing: new Map(), nonReachMaxDao: [], broke: 0, brokeReach: 0, noBrokeReach: 0,
  iters: [], acts: [], mindsDone: [],
  // 结局
  endings: new Map(),
  // 经济（每世合计）
  eco: {},                   // key -> {gain, spend, endMax[], endMed[], livesGot, livesSpent}
  // 心事
  mindOffered: new Map(), mindAccepted: new Map(), mindDone: new Map(),
  // 事件 id -> 首次出现的场景集合
  scenesSeen: new Map(),
  // 年龄带抽卡数 / 场景访问数 / 学手艺的世数
  ageBand: new Map(),        // '16-25' -> 抽到卡的年数
  sceneVisits: new Map(),
  craftLives: 0,
};

const ECO_KEYS = [
  'lingshi',
  'pill', 'charm', 'array',
  'herb', 'blood', 'hide', 'bone', 'tally', 'jade',
  'yaogu_core', 'leize_core',
  'mat:dan', 'mat:fu', 'mat:zhen',
];

function ecoInit() {
  for (const k of ECO_KEYS) STAT.eco[k] = {
    gain: 0, spend: 0, livesGot: 0, livesSpent: 0,
    end: [], max: [], gainPer: [], spendPer: [],
  };
}

function ecoOfKey(id) {
  if (id === 'lingshi') return 'lingshi';
  if (id.startsWith('m_d_')) return 'mat:dan';
  if (id.startsWith('m_fu_')) return 'mat:fu';
  if (id.startsWith('m_zhen_')) return 'mat:zhen';
  if (id.startsWith('m_')) return 'mat:dan';
  return id;
}

function snap(st) {
  const l = life.ensure(st);
  const c = craft.ensureCraft(st);
  const out = {};
  for (const k of ECO_KEYS) out[k] = 0;
  out.lingshi = l.lingshi || 0;
  for (const [k, v] of Object.entries(l.bag || {})) {
    if (typeof v === 'number' && out[k] !== undefined) out[k] += v;
  }
  for (const [k, v] of Object.entries(l.items || {})) {
    const it = items.BY_ID[k];
    const key = it ? it.kind : k;
    if (out[key] !== undefined) out[key] += v || 0;
  }
  for (const [k, v] of Object.entries(c.mats || {})) {
    const key = ecoOfKey(k);
    if (out[key] !== undefined) out[key] += v || 0;
  }
  return out;
}

/* 把一次快照差记进账本：谁增谁减，分别累计 */
function ecoDiff(prev, cur, lifeAcc) {
  for (const k of ECO_KEYS) {
    const d = (cur[k] || 0) - (prev[k] || 0);
    if (!d) continue;
    const box = STAT.eco[k];
    if (d > 0) { box.gain += d; lifeAcc.gain[k] = (lifeAcc.gain[k] || 0) + d; }
    else { box.spend += -d; lifeAcc.spend[k] = (lifeAcc.spend[k] || 0) + -d; }
  }
}

/* ------------------------------- 场景动作 ------------------------------- */
const SCENES = ['gate', 'plaza', 'alchemy', 'sword', 'realm', 'library', 'forest', 'map'];
const PLACES = ['gate', 'alchemy', 'sword', 'realm', 'library', 'forest'];

function touchPlace(st, scene) {
  st.done = st.done || {};
  life.mindDo(st, `visit_${scene}`, 1);
  // scenes.js 的 renderScene 会记一次「到过这里」：p_dan/p_fu/p_zhen 的 touched 门槛靠它
  try { life.touch(st, scene); } catch (e) { /* noop */ }
  // 到一处地方顺手知道一点东西（scenes.js:4508 藏经阁 40%，其余按 craft.gather 的 16%）
  try { craft.tryFindKnowledge(st, scene, scene === 'library' ? 0.4 : 0); } catch (e) { /* noop */ }
}

function actGate(st) {
  const l = life.ensure(st);
  if (st.done.gate) return false;
  const s = rollSpirit();
  s.artifact = { metal: '青冥剑', wood: '青藤杖', water: '玄水镜', fire: '离火铃', earth: '厚土印' }[s.element] || '无名器';
  st.spirit = s;
  st.done.gate = true;
  life.gainMerit(st, 15);
  touchPlace(st, 'gate');
  return true;
}

function actSword(st) {
  const l = life.ensure(st);
  if (st.done.sword) return false;
  life.spend(st, 1);
  if (life.isDead(st)) return true;
  // 剑也挑人：同元素 0.95，不合 0.75；无锋要剑骨（这里按 tier>=2 判）
  const tier = effects(st.spirit).swordTier;
  const ok = chance(0.85);
  if (ok) {
    l.bag.sword = tier >= 2 ? 'wufeng' : 'duanshui';
    st.sword = l.bag.sword;
  }
  st.done.sword = ok;
  if (ok) life.gainMerit(st, 20);
  touchPlace(st, 'sword');
  return true;
}

function actForest(st) {
  const l = life.ensure(st);
  life.spend(st, 2);
  if (life.isDead(st)) return true;
  let got = 0;
  for (let i = 0; i < 3; i++) {
    if (chance(0.75)) { life.addItem(st, 'herb', 1); got += 1; } else life.spend(st, 1);
    if (life.isDead(st)) break;
  }
  if (got) life.mindDo(st, 'herb', got);
  // 遇兽：只结算掉落，不模拟战斗动画（战斗在 pano.js，另有 sim-life 覆盖）
  if (!life.isDead(st) && chance(0.5)) {
    if (chance(0.7)) life.addItem(st, 'blood', 1);
    else life.spend(st, 1);
  }
  st.done.forest = true;
  life.gainMerit(st, 12);
  touchPlace(st, 'forest');
  return true;
}

function brewOnce(st) {
  if (!life.takeItem(st, 'herb', 2)) return false;
  life.spend(st, 3);
  if (life.isDead(st)) return true;
  let hits = 0; let gold = 0;
  while (hits < 3 && chance(0.85)) { hits += 1; if (chance(0.4)) gold += 1; }
  if (hits >= 3) {
    const perfect = gold >= 3;
    life.addItem(st, 'pill', perfect ? 2 : 1);
    life.notePill(st, perfect ? '上品' : '中品');
    life.mindDo(st, 'brew', 1);
    life.gainMerit(st, 22);
    return true;
  }
  // 有悟就重来一次（同 scenes.js 的「以悟重来」）
  if ((life.ensure(st).wu || 0) > 0) {
    life.ensure(st).wu -= 1;
    if (chance(0.5)) { life.addItem(st, 'pill', 1); life.mindDo(st, 'brew', 1); }
  }
  return true;
}

function actAlchemy(st) {
  const l = life.ensure(st);
  let brewed = false;
  while ((l.bag.herb || 0) >= 2 && (l.bag.herb || 0) >= 2 && !life.isDead(st)) {
    if (!brewOnce(st)) break;
    brewed = true;
    if (st.done.alchemy) break;
  }
  if (brewed) st.done.alchemy = true;
  touchPlace(st, 'alchemy');
  return brewed;
}

function actRealm(st) {
  const l = life.ensure(st);
  if (st.done.realm) return false;
  life.spend(st, 5);
  if (life.isDead(st)) return true;
  // 九宫格：三件信物、两个心魔；有剑按剑的规矩，没有就掷
  const slots = new Array(9).fill('e');
  const set = new Set();
  while (set.size < 3) set.add(Math.floor(rnd() * 9));
  set.forEach((i) => (slots[i] = 'r'));
  const need = l.bag.sword === 'duanshui' ? 2 : 3;
  const flipped = [];
  let found = 0; let demons = 0;
  if (effects(st.spirit).realmHint) { flipped.push(slots.indexOf('r')); found = 1; }
  while (found < need && flipped.length < 9) {
    const pool = [0, 1, 2, 3, 4, 5, 6, 7, 8].filter((i) => !flipped.includes(i));
    const idx = pick(pool);
    flipped.push(idx);
    if (slots[idx] === 'r') found += 1;
    else if (slots[idx] === 'd') {
      demons += 1;
      if (l.bag.sword === 'wufeng') continue;
      if (l.bag.sword === 'fenxin') life.spend(st, 2);
      else if (!life.takeItem(st, 'charm', 1)) life.spend(st, chance(0.5) ? 5 : 0);
    }
    if (life.isDead(st)) break;
  }
  if (found >= need) { life.addItem(st, 'tally', 1); life.gainMerit(st, 28); }
  st.done.realm = true;
  touchPlace(st, 'realm');
  return true;
}

function actLibrary(st) {
  const l = life.ensure(st);
  if (st.done.library) return false;
  life.spend(st, 3);
  if (life.isDead(st)) return true;
  if (!l.flags.scrolls) l.flags.scrolls = {};
  const id = ['jingxin', 'yinguo', 'shengsi'][Math.floor(rnd() * 3)];
  if (!l.flags.scrolls[id]) { l.flags.scrolls[id] = 1; l.wu += 1; }
  life.mindDo(st, 'copy', 1);
  life.gainMerit(st, 10);
  st.done.library = true;
  touchPlace(st, 'library');
  return true;
}

/* 三途：学一门手艺（丹/符/阵），能学就学，能炼就炼。
   走的是 craft.js 的真实门槛与配方。 */
function tryLearnCraft(st) {
  for (const pid of ['dan', 'fu', 'zhen']) {
    if (craft.hasPath(st, pid)) continue;
    const card = craft.PATH_CARDS.find((c) => c.id === `p_${pid}`);
    if (card && craft.reqOk(st, card.req)) {
      try { craft.applyEff(st, card.opts[0].eff); } catch (e) { /* 门槛分支缺字段时跳过 */ }
    }
  }
}

function learnRecipes(st) {
  for (const p of ['dan', 'fu', 'zhen']) {
    if (!craft.hasPath(st, p)) continue;
    const all = craft.allRecipesFor(st, p).filter((r) => !craft.recipeKnown(st, r));
    all.sort((a, b) => (a.tier || 1) - (b.tier || 1));
    for (const r of all) {
      const chk = craft.canLearnRecipe(st, r);
      if (chk.ok) { craft.learnRecipe(st, r); break; }
    }
  }
}

function craftRound(st, scene) {
  const c = craft.ensureCraft(st);
  const paths = ['dan', 'fu', 'zhen'].filter((p) => craft.hasPath(st, p));
  if (!paths.length) return false;
  const p = pick(paths);
  const known = craft.recipesFor(st, p);
  const can = known.find((r) => craft.canCraft(st, r.id).ok);
  if (can) {
    const res = craft.craft(st, can.id);
    if (res.ok && !res.bad) life.mindDo(st, 'craft_fu', 1);
    return true;
  }
  // 缺料：在本场景能采到就采一年
  const pool = craft.placeMats(scene);
  if (pool.length && chance(0.7)) { craft.gather(st, scene); return true; }
  return false;
}

function maybeAct(st, scene) {
  if (!PLACES.includes(scene)) { touchPlace(st, scene); return false; }
  const l = life.ensure(st);
  const y0 = l.year;
  const bump = () => (l.year !== y0 || scene === 'gate' ? 1 : 0);
  if (scene === 'gate' && !st.done.gate) { actGate(st); return !!bump(); }
  if (scene === 'sword' && !st.done.sword && chance(0.45)) { actSword(st); return !!bump(); }
  if (scene === 'forest') { actForest(st); return !!bump(); }
  if (scene === 'alchemy') {
    if (!st.done.alchemy && (l.bag.herb || 0) >= 2) { actAlchemy(st); return !!bump(); }
    if (chance(0.35)) { const did = craftRound(st, scene); touchPlace(st, scene); return !!did; }
    touchPlace(st, scene);
    return false;
  }
  if (scene === 'realm' && !st.done.realm && chance(0.5)) { actRealm(st); return !!bump(); }
  if (scene === 'library' && !st.done.library && chance(0.5)) { actLibrary(st); return !!bump(); }
  if (chance(0.3)) { const did = craftRound(st, scene); touchPlace(st, scene); return !!did; }
  touchPlace(st, scene);
  return false;
}

/* ------------------------------- 破境 ------------------------------- */
function tryBreak(st) {
  const l = life.ensure(st);
  const idx = life.realmIndex(st);
  const next = life.REALMS[idx + 1];
  if (!next) return false;
  if (life.daoOf(st) < next.dao) return false;
  if (life.yearsLeft(st) < BREAK_LEFT) return false;
  life.breakthrough(st);
  return true;
}

/* ------------------------------- 渡劫台 ------------------------------- */
function maxBonus(st) {
  let b = 0;
  for (const qq of life.questions(st)) b += Math.max(...qq.opts.map((o) => o.d || 0));
  return b;
}

function platform(st, lAcc) {
  const l = life.ensure(st);
  const done = PLACES.filter((k) => st.done[k]).length;
  if (done < 4 || life.daoOf(st) < GATE) return null;
  if (st.tribulation) return null;

  // 台上那颗丹：袋里有就吃（scenes.js 的 eat 按钮；加成走 PILL_TRIB）
  if (!l.flags.pillEaten && (l.bag.pill || 0) > 0 && life.takeItem(st, 'pill', 1)) {
    l.flags.pillEaten = 1;
    l.flags.pillUsed = l.pillGrade || '中品';
  }
  const base = tribulationRate(st.spirit, st.merit);
  const extra = maxBonus(st) + craft.tribBonus(st);
  const rate = life.tribChance(st, base, extra);
  STAT.tribReach += 1;
  STAT.tribRateSum += rate;
  STAT.tribAge.push(l.year);
  STAT.tribDaoAt.push(life.daoOf(st));
  lAcc.tribRate = rate;

  let ok = chance(rate);
  let saved = false;
  if (!ok) {
    const qiyun = (st.spirit?.traits || []).some((t) => t.id === 'qiyun');
    if (qiyun) { ok = true; saved = true; }
  }
  if (!ok && !l.flags.tribRetryUsed && life.yearsLeft(st) >= 20) {
    // 再登一次：折寿 12 年、悟−1、道行−40（scenes.js:4195 的一段）
    l.flags.tribRetryUsed = 1;
    life.spend(st, 12, true);
    l.wu = Math.max(0, (l.wu || 0) - 1);
    life.gainMerit(st, -40);
    l.tribBoost = 0;
    STAT.tribRetry += 1;
    if (!life.isDead(st)) {
      const rate2 = life.tribChance(st, tribulationRate(st.spirit, st.merit), maxBonus(st) + craft.tribBonus(st));
      STAT.tribRateSum += rate2;
      ok = chance(rate2);
      if (!ok && (st.spirit?.traits || []).some((t) => t.id === 'qiyun')) { ok = true; saved = true; }
    }
  }
  st.tribulation = { ok, rate, retried: !!l.flags.tribRetryUsed, saved };
  if (ok) STAT.tribOK += 1; else STAT.tribFail += 1;
  lAcc.tribOk = ok;
  return ok;
}

/* ------------------------------- 选项策略 ------------------------------- */
const CN_NUM = { 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10 };
function optionYearCost(opt) {
  const t = `${opt.t || ''} ${typeof opt.res === 'string' ? opt.res : ''}`;
  const m = /([0-9]+|[一二两三四五六七八九十]+)\s*年/.exec(t);
  if (!m) return 0;
  const s2 = m[1];
  if (/^[0-9]+$/.test(s2)) return Number(s2);
  if (s2 === '十') return 10;
  return s2.split('').reduce((a, c) => a + (CN_NUM[c] || 0), 0);
}

function chooseOpt(st, card) {
  const opts = (card.opts || []).filter((o) => !o.cond || o.cond(st));
  if (!opts.length) return null;
  if (POLICY === 'random') return pick(opts);
  if (POLICY === 'up') return opts[0];
  // 出身 / 立愿 / 择路 / 命里人：这些是排他分支，永远点第一项会让另外几支在 3000 世里也见不到。
  if (/^(o_pick|goal_pick|w_pick|fate_pick)$/.test(card.id || '')) return pick(opts);
  // mix：七成走「最省年头」的那一项，三成随机。
  // 真人不会为了随口一句选「闭门二十年」；把耗时当第一偏好，才不会被模拟机自己拖死。
  if (chance(0.75)) {
    let best = opts[0];
    let bestC = optionYearCost(best);
    for (const o of opts) {
      const c = optionYearCost(o);
      if (c < bestC) { best = o; bestC = c; }
    }
    return best;
  }
  return pick(opts);
}

/* ------------------------------- 场景选择 ------------------------------- */
let sceneCursor = 0;
function nextScene(st) {
  const l = life.ensure(st);
  if (MODE === 'cover') return pick(SCENES);
  // 真人：先补四处，再按生活节奏轮转
  if (!st.done.gate) return 'gate';
  if (!st.done.sword && chance(0.4)) return 'sword';
  if ((l.bag.herb || 0) >= 2 && !st.done.alchemy && chance(0.5)) return 'alchemy';
  if (!st.done.realm && chance(0.35)) return 'realm';
  if (!st.done.library && chance(0.25)) return 'library';
  if (chance(0.28)) return 'forest';
  sceneCursor = (sceneCursor + 1) % SCENES.length;
  return SCENES[sceneCursor];
}

/* ------------------------------- 一世 ------------------------------- */
function oneLife() {
  const st = { merit: 0, done: {}, spirit: null, sword: null, tribulation: null, life: life.newLife() };
  life.ensure(st);
  const l = life.ensure(st);
  l.difficulty = 'normal';
  try { life.initWorld(st); } catch (e) { /* 世界初始化失败时退回裸一命 */ }

  if (MODE === 'cover') {
    // 同 sim-story 的夹具：给每条命随机一套常见子系统状态，只查“条件卡能不能被抽到”
    l.realm = Math.floor(rnd() * 3);
    st.spirit = {
      element: pick(['metal', 'wood', 'water', 'fire', 'earth']),
      elementName: '测试', subElement: 'wood', subElementName: '测试',
      gradeName: '中品', purity: 72,
      traits: [{ id: 'danxin', name: '丹心', desc: '测试' }],
    };
    l.dungeon = { runs: chance(0.55) ? 1 : 0, deepest: Math.floor(rnd() * 4), cleared: chance(0.25), lastAt: 0, echoes: [] };
    l.grants = { sword: Math.floor(rnd() * 4) };
    l.mount = chance(0.45) ? { id: 'test_mount', name: '青骢', bornYear: 18, span: 60 } : null;
    l.pendingLineage = chance(0.2) ? { keeps: ['旧剑'], from: { rank: '筑基', year: 40 } } : null;
    if (chance(0.3)) craft.learnPath(st, pick(['dan', 'fu', 'zhen']));
  }

  const acc = {
    cards: 0, unique: new Set(), blank: 0, maxDao: 0, iters: 0, acts: 0, minds: 0,
    gain: {}, spend: {},
    chains: 0, tribRate: null, tribOk: false,
  };

  let prev = snap(st);
  let guard = 0;
  const seenThisLife = new Set();
  const mindSeenThisLife = new Set();

  while (!life.isDead(st) && guard++ < 900) {
    const l2 = life.ensure(st);
    acc.iters += 1;
    const scene = nextScene(st);
    STAT.sceneVisits.set(scene, (STAT.sceneVisits.get(scene) || 0) + 1);

    if (MODE === 'life') {
      /* 场景里的人先开口：心事接取 / 交差（scenes.js 的 mindSceneCall 同一条路） */
      try {
        const call = life.mindSceneCall(st, scene);
        if (call) {
          if (!STAT.mindOffered.has(call.id)) STAT.mindOffered.set(call.id, 0);
          if (!mindSeenThisLife.has(call.id)) {
            mindSeenThisLife.add(call.id);
            STAT.mindOffered.set(call.id, STAT.mindOffered.get(call.id) + 1);
          }
          if (call.kind === 'offer' && chance(0.75)) {
            life.mindOffer(st, call.id);
            STAT.mindAccepted.set(call.id, (STAT.mindAccepted.get(call.id) || 0) + 1);
          } else if (call.kind === 'ready') {
            const r = life.mindFinish(st, call.id);
            if (r.ok) STAT.mindDone.set(call.id, (STAT.mindDone.get(call.id) || 0) + 1);
          }
        }
        // 已经挂着的、条件够了的，当场交差
        for (const m of [...l2.mind]) {
          if (life.mindReady(st, m)) {
            const r = life.mindFinish(st, m.id);
            if (r.ok) { STAT.mindDone.set(m.id, (STAT.mindDone.get(m.id) || 0) + 1); acc.minds += 1; }
          }
        }
      } catch (e) { if (VERBOSE) console.warn('mind call failed', e.message); }

      try { if (maybeAct(st, scene)) acc.acts += 1; } catch (e) { if (VERBOSE) console.warn('act failed', e.message); }
      try { tryLearnCraft(st); } catch (e) { /* 门槛数据不全时跳过 */ }
      try { learnRecipes(st); } catch (e) { /* noop */ }
      try { tryBreak(st); } catch (e) { if (VERBOSE) console.warn('break failed', e.message); }

      // 四处走完 + 道行到 150：这一年的空档去台上
      if (!l2.tribulation && PLACES.filter((k) => st.done[k]).length >= 4 && life.daoOf(st) >= GATE) {
        platform(st, acc);
      }
    }

    // 抽卡（cover 模式每年都抽，life 模式也是每年一处）
    let card = null;
    try { card = life.drawEvent(st, scene); } catch (e) { if (VERBOSE) console.warn('draw failed', e.message); }
    if (!card && TRACE && STAT.lives === 0) {
      const lx = life.ensure(st);
      const openLeft = life.LEDGER_OPENERS.filter((e) => !lx.seen[e.id] && (!e.ageMin || lx.year >= e.ageMin)).length;
      console.error(`[null] y=${lx.year} scene=${scene} openLeft=${openLeft} openerAt=${lx.openerAt} ledger=${(lx.ledger||[]).length} way=${lx.way} run=${lx.run&&lx.run.key} seenN=${Object.keys(lx.story.seen).length}`);
    }
    if (card) {
      const id = card.id;
      acc.cards += 1;
      STAT.drawTotal += 1;
      if (!seenThisLife.has(id)) { seenThisLife.add(id); acc.unique.add(id); }
      else STAT.repeatDraws += 1;
      STAT.seenLives.set(id, (STAT.seenLives.get(id) || 0) + 1);
      if (!STAT.firstYear.has(id)) STAT.firstYear.set(id, []);
      const l3 = life.ensure(st);
      STAT.firstYear.get(id).push(l3.year);
      const band = l3.year < 26 ? '16-25' : l3.year < 53 ? '26-52' : l3.year < 81 ? '53-80' : l3.year < 151 ? '81-150' : '151+';
      STAT.ageBand.set(band, (STAT.ageBand.get(band) || 0) + 1);
      if (!STAT.scenesSeen.has(id)) STAT.scenesSeen.set(id, new Set());
      STAT.scenesSeen.get(id).add(scene);
      // 开链：链开头卡被看见就记一条（是否真开账看下面 ledger 行）
      if (id.startsWith('lg_') && id.endsWith('_open')) {
        STAT.openerSeen.set(id, (STAT.openerSeen.get(id) || 0) + 1);
      }
      if (/^lg_lg_.+_\d+$/.test(id)) STAT.returnIds.set(id, (STAT.returnIds.get(id) || 0) + 1);
      if (TRACE && STAT.lives === 0) console.error(`[trace] y=${life.ensure(st).year} scene=${scene} card=${card.id}`);
      const opt = chooseOpt(st, card);
      if (opt) { try { life.applyOption(st, opt, card); } catch (e) { if (VERBOSE) console.warn('opt failed', e.message); } }
    }

    acc.maxDao = Math.max(acc.maxDao, life.daoOf(st));
    // 年轮
    life.spend(st, 1);
    const cur = snap(st);
    ecoDiff(prev, cur, acc);
    prev = cur;

    // 年度账本行：开链数按「账本里出现过的 row id」去重
    const l4 = life.ensure(st);
    for (const row of l4.ledger || []) {
      if (!acc.chainsSeen) acc.chainsSeen = new Set();
      acc.chainsSeen.add(row.id);
    }
    if (!card) acc.blank += 1;
  }

  // 结局
  const lEnd = life.ensure(st);
  // 账本行结算后会被移出 l.ledger：开链总数要并上已了结/已散账的 id
  if (!acc.chainsSeen) acc.chainsSeen = new Set();
  for (const row of lEnd.ledger || []) acc.chainsSeen.add(row.id);
  for (const id of Object.keys(lEnd.ledgerDone || {})) acc.chainsSeen.add(id);
  for (const id of Object.keys(lEnd.ledgerLost || {})) acc.chainsSeen.add(id);
  const reached = !!st.tribulation;
  let endKey;
  if (life.flagOf(st, 'departed')) endKey = 'out';
  else if (reached) endKey = life.endingOf(st, !!st.tribulation.ok).key;
  else {
    const heir = lEnd.year >= (lEnd.span || 0) ? life.heirEnding(st) : null;
    endKey = heir ? 'heir' : 'nameless';
  }
  STAT.endings.set(endKey, (STAT.endings.get(endKey) || 0) + 1);

  // 收尾统计
  try { if (['dan', 'fu', 'zhen'].some((p) => craft.hasPath(st, p))) STAT.craftLives += 1; } catch (e) { /* noop */ }
  STAT.lives += 1;
  STAT.cardsPerLife.push(acc.cards);
  STAT.uniquePerLife.push(acc.unique.size);
  STAT.yearsPerLife.push(lEnd.year);
  STAT.blankYears.push(acc.blank);
  STAT.iters.push(acc.iters); STAT.acts.push(acc.acts); STAT.mindsDone.push(acc.minds);
  const doneNow = PLACES.filter((k) => st.done[k]).length;
  if (TRACE && !st.tribulation && acc.maxDao >= GATE && doneNow >= 4) console.error(`[missed] endY=${lEnd.year} maxDao=${acc.maxDao} done=${doneNow} endDao=${life.daoOf(st)} span=${lEnd.span}`);
  STAT.doneCount.push(doneNow);
  for (const k of PLACES) if (!st.done[k]) STAT.missing.set(k, (STAT.missing.get(k) || 0) + 1);
  if (!st.tribulation) STAT.nonReachMaxDao.push(acc.maxDao);
  if ((lEnd.span || 0) > 80) { STAT.broke += 1; if (st.tribulation) STAT.brokeReach += 1; }
  else if (st.tribulation) STAT.noBrokeReach += 1;
  STAT.endDao.push(life.daoOf(st));
  STAT.maxDao.push(acc.maxDao);
  const chainTotal = acc.chainsSeen ? acc.chainsSeen.size : 0;
  STAT.chainsPerLife.push(chainTotal);
  if (chainTotal > 0) STAT.livesWithChain += 1;
  if (acc.unique && [...acc.unique].some((id) => /^lg_lg_.+_\d+$/.test(id))) STAT.livesWithReturn += 1;
  if (acc.chainsSeen) for (const id of acc.chainsSeen) STAT.chainIds.set(id, (STAT.chainIds.get(id) || 0) + 1);
  for (const k of ECO_KEYS) {
    const g = acc.gain[k] || 0;
    const s = acc.spend[k] || 0;
    if (g > 0) STAT.eco[k].livesGot += 1;
    if (s > 0) STAT.eco[k].livesSpent += 1;
  }
  // 期末结余 + 每世收支（中位数口径）
  const endSnap = snap(st);
  for (const k of ECO_KEYS) {
    STAT.eco[k].end.push(endSnap[k] || 0);
    STAT.eco[k].gainPer.push(acc.gain[k] || 0);
    STAT.eco[k].spendPer.push(acc.spend[k] || 0);
  }
  return acc;
}

/* ------------------------------- 主流程 ------------------------------- */
ecoInit();
for (let i = 0; i < RUNS; i++) {
  oneLife();
  if ((i + 1) % 500 === 0) process.stderr.write(`  ... ${i + 1}/${RUNS}\n`);
}

/* ------------------------------- 输出 ------------------------------- */
const allEventIds = [...new Set(life.EVENTS.map((e) => e.id))];
const neverEvents = allEventIds.filter((id) => !STAT.seenLives.has(id));
const allMindIds = life.MINDS.map((m) => m.id);
const neverMinds = allMindIds.filter((id) => !STAT.mindOffered.has(id));
const openerIds = life.LEDGER_OPENERS.map((e) => e.id);
const neverOpeners = openerIds.filter((id) => !STAT.openerSeen.has(id));

const lines = [];
const L = (s = '') => { lines.push(s); };
L(`# A-17 模拟原始输出`);
L(`mode=${MODE} runs=${RUNS} seed=${SEED} policy=${POLICY} gate=${GATE} breakLeft=${BREAK_LEFT}`);
L(`事件池 ${allEventIds.length} 张 / 链开头 ${openerIds.length} 条 / 心事 ${allMindIds.length} 件`);
L('');
L(`## 1. 可达性`);
L(`事件一次未出现：${neverEvents.length} 张`);
L(neverEvents.join(' '));
L(`链开头一次未出现：${neverOpeners.length} 条`);
L(neverOpeners.join(' '));
L(`心事一次未被叫住：${neverMinds.length} 件`);
L(neverMinds.join(' '));
L('');
L(`## 2. 单世`);
L(`抽卡张数 p50=${q(STAT.cardsPerLife, 0.5)} p90=${q(STAT.cardsPerLife, 0.9)} max=${Math.max(...STAT.cardsPerLife)} mean=${f1(mean(STAT.cardsPerLife))}`);
L(`去重卡数 p50=${q(STAT.uniquePerLife, 0.5)} p90=${q(STAT.uniquePerLife, 0.9)} max=${Math.max(...STAT.uniquePerLife)}`);
L(`寿元（岁） p50=${q(STAT.yearsPerLife, 0.5)} p90=${q(STAT.yearsPerLife, 0.9)} max=${Math.max(...STAT.yearsPerLife)} mean=${f1(mean(STAT.yearsPerLife))}`);
L(`单世决策点（抽卡+动作+交差）：p50=${q(STAT.iters.map((v, i) => v + STAT.acts[i] + STAT.mindsDone[i]), 0.5)}；动作 p50=${q(STAT.acts, 0.5)}；交差 p50=${q(STAT.mindsDone, 0.5)}`);
L(`空白年（当年没抽到卡） p50=${q(STAT.blankYears, 0.5)} p90=${q(STAT.blankYears, 0.9)} max=${Math.max(...STAT.blankYears)}`);
L(`年龄带抽卡数：${[...STAT.ageBand.entries()].sort().map(([k, v]) => `${k}=${v}`).join(' ')}`);
const visitTotal = [...STAT.sceneVisits.values()].reduce((a, b) => a + b, 0);
L(`场景访问占比：${[...STAT.sceneVisits.entries()].sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}=${f1(pct(v, visitTotal))}%`).join(' ')}`);
L(`学过一门手艺的世：${STAT.craftLives}/${RUNS} = ${f1(pct(STAT.craftLives, RUNS))}%`);
L(`重复抽到（同一世同一 id 第二次起）：${STAT.repeatDraws} 次 / 共 ${STAT.drawTotal} 次 = ${f1(pct(STAT.repeatDraws, STAT.drawTotal))}%`);
L('');
L(`## 3. 开链`);
L(`每世账本行（去重） p50=${q(STAT.chainsPerLife, 0.5)} p90=${q(STAT.chainsPerLife, 0.9)} max=${Math.max(...STAT.chainsPerLife)} mean=${f1(mean(STAT.chainsPerLife))}`);
L(`开链世占比（≥1 条账本链）：${f1(pct(STAT.livesWithChain, RUNS))}%`);
L(`回响世占比（抽到过账本回响 lg_lg_*_N）：${f1(pct(STAT.livesWithReturn, RUNS))}%`);
L(`开过的链行 id 种类：${STAT.chainIds.size}；回响卡种类：${STAT.returnIds.size}`);
L('');
L(`## 4. 渡劫台`);
L(`到达 ${STAT.tribReach}/${RUNS} = ${f1(pct(STAT.tribReach, RUNS))}%`);
L(`成功 ${STAT.tribOK} / 失败 ${STAT.tribFail} / 重登 ${STAT.tribRetry}`);
L(`成功率（到达者中）= ${f1(pct(STAT.tribOK, STAT.tribReach))}%`);
L(`登台年龄 p50=${q(STAT.tribAge, 0.5)} p90=${q(STAT.tribAge, 0.9)}；登台时道行 p50=${q(STAT.tribDaoAt, 0.5)}`);
L(`登台成功率均值（模型）= ${f1((STAT.tribRateSum / Math.max(1, STAT.tribReach + STAT.tribRetry)) * 100)}%`);
L(`终老时四处完成数 p50=${q(STAT.doneCount, 0.5)} p90=${q(STAT.doneCount, 0.9)}；缺处（世数）：${[...STAT.missing.entries()].sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}=${v}`).join(' ')}`);
L(`破境世 ${STAT.broke}/${RUNS} = ${f1(pct(STAT.broke, RUNS))}%；其中登台 ${STAT.brokeReach}（${f1(pct(STAT.brokeReach, Math.max(1, STAT.broke)))}%）；未破境但登台 ${STAT.noBrokeReach}`);
L(`没登台那批的一生最高道行 p50=${q(STAT.nonReachMaxDao, 0.5)} p90=${q(STAT.nonReachMaxDao, 0.9)}`);
L(`终老时道行 p50=${q(STAT.endDao, 0.5)} p90=${q(STAT.endDao, 0.9)}；一生最高道行 p50=${q(STAT.maxDao, 0.5)} p90=${q(STAT.maxDao, 0.9)}`);
L('');
L(`## 5. 结局（12 类）`);
const END_KEYS = ['stele', 'return', 'push', 'back', 'nameless', 'thunder', 'out', 'bound', 'well', 'lamp', 'demon', 'heir'];
for (const k of END_KEYS) L(`${k.padEnd(9)} ${String(STAT.endings.get(k) || 0).padStart(5)}  ${f1(pct(STAT.endings.get(k) || 0, RUNS))}%`);
L('');
L(`## 6. 经济（每世口径）`);
L('key             得/世p50  耗/世p50  期末p50   期末p90  期末max  有得世%  有耗世%');
for (const k of ECO_KEYS) {
  const e = STAT.eco[k];
  L(`${k.padEnd(14)} ${String(f0(q(e.gainPer, 0.5))).padStart(7)}  ${String(f0(q(e.spendPer, 0.5))).padStart(7)}  ${String(f0(q(e.end, 0.5))).padStart(7)}  ${String(f0(q(e.end, 0.9))).padStart(7)}  ${String(f0(Math.max(...e.end))).padStart(7)}  ${f1(pct(e.livesGot, RUNS)).padStart(6)}  ${f1(pct(e.livesSpent, RUNS)).padStart(6)}`);
}
L('（累计得/耗：' + ECO_KEYS.map((k) => `${k}=${STAT.eco[k].gain}/${STAT.eco[k].spend}`).join(' ') + '）');

const text = lines.join('\n');
console.log(text);

const stamp = `${MODE}-${RUNS}-${SEED}`;
const dump = {
  meta: { mode: MODE, runs: RUNS, seed: SEED, policy: POLICY, gate: GATE, at: new Date().toISOString() },
  neverEvents, neverMinds, neverOpeners,
  cards: { p50: q(STAT.cardsPerLife, 0.5), p90: q(STAT.cardsPerLife, 0.9), max: Math.max(...STAT.cardsPerLife), mean: mean(STAT.cardsPerLife) },
  unique: { p50: q(STAT.uniquePerLife, 0.5), p90: q(STAT.uniquePerLife, 0.9), max: Math.max(...STAT.uniquePerLife) },
  years: { p50: q(STAT.yearsPerLife, 0.5), p90: q(STAT.yearsPerLife, 0.9), max: Math.max(...STAT.yearsPerLife), mean: mean(STAT.yearsPerLife) },
  blank: { p50: q(STAT.blankYears, 0.5), p90: q(STAT.blankYears, 0.9), max: Math.max(...STAT.blankYears) },
  repeat: { n: STAT.repeatDraws, total: STAT.drawTotal },
  chainRates: { livesWithChain: STAT.livesWithChain, livesWithReturn: STAT.livesWithReturn, returnIds: [...STAT.returnIds.entries()] },
  chains: { p50: q(STAT.chainsPerLife, 0.5), p90: q(STAT.chainsPerLife, 0.9), max: Math.max(...STAT.chainsPerLife), mean: mean(STAT.chainsPerLife), ids: [...STAT.chainIds.entries()] },
  done: { p50: q(STAT.doneCount, 0.5), counts: [...STAT.missing.entries()] },
  dao: { endP50: q(STAT.endDao, 0.5), endP90: q(STAT.endDao, 0.9), maxP50: q(STAT.maxDao, 0.5), maxP90: q(STAT.maxDao, 0.9) },
  trib: { reach: STAT.tribReach, ok: STAT.tribOK, fail: STAT.tribFail, retry: STAT.tribRetry, rate: STAT.tribRateSum / Math.max(1, STAT.tribReach + STAT.tribRetry), age: { p50: q(STAT.tribAge, 0.5), p90: q(STAT.tribAge, 0.9) } },
  endings: Object.fromEntries(END_KEYS.map((k) => [k, STAT.endings.get(k) || 0])),
  eco: Object.fromEntries(ECO_KEYS.map((k) => [k, {
    gain: STAT.eco[k].gain, spend: STAT.eco[k].spend,
    livesGot: STAT.eco[k].livesGot, livesSpent: STAT.eco[k].livesSpent,
    endP50: q(STAT.eco[k].end, 0.5), endP90: q(STAT.eco[k].end, 0.9), endMax: Math.max(...STAT.eco[k].end),
  }])),
  ageBand: Object.fromEntries([...STAT.ageBand.entries()]),
  sceneVisits: Object.fromEntries([...STAT.sceneVisits.entries()]),
  craftLives: STAT.craftLives,
  mind: { offered: [...STAT.mindOffered.entries()], accepted: [...STAT.mindAccepted.entries()], done: [...STAT.mindDone.entries()] },
  seen: [...STAT.seenLives.entries()],
  firstYear: [...STAT.firstYear.entries()].map(([id, ys]) => [id, Math.min(...ys), Math.max(...ys)]),
  openerSeen: [...STAT.openerSeen.entries()],
  scenesSeen: [...STAT.scenesSeen.entries()].map(([id, s]) => [id, [...s]]),
};
fs.writeFileSync(path.join(OUT, `${stamp}.json`), JSON.stringify(dump, null, 1));
console.error(`\n已写 ${path.join(OUT, `${stamp}.json`)}`);
