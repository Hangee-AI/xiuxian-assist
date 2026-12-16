/**
 * A-24 数值/经济平衡审计 · 统计脚本（只读 src，不改一行）
 *
 * 跑法（仓库根目录）：
 *   node docs/handoff/A-24/audit-a24.mjs --runs=3000 --seed=7        # 大样本分位表
 *   node docs/handoff/A-24/audit-a24.mjs --trace=10 --seed=101       # 10 世逐世流水
 *   node docs/handoff/A-24/audit-a24.mjs --runs=3000 --seed=7 --nosh op
 *
 * 判定全部调用 src 的真实函数：
 *   daoOf / gainMerit / meritCap / seclude / breakthrough / tribulationRate /
 *   tribChance / questions / eatPill / spend / addLingshi / drawEvent / applyOption
 * 场景结算按 src/scenes.js 的实情折算（年数、功德、灵石、丹药、信物），
 * 与 scripts/sim-life.mjs 的既有折算保持一致，差异只在三处：
 *   ① 渡劫失败按 scenes.js:4266 的「余寿两成、封 20–60 年」；sim-life 仍写死 20 年
 *   ② 三问加成按 scenes.js:4168 的 ×0.5（三问合计上限 +12%）；sim-life 直接加满分
 *   ③ 加入重考一次（scenes.js:4199：12 年 + 悟 −1 + 功德 −40）
 * 这三处让通过率与正式版一致，也才量得准「灵根/境界/业力」的真实收益。
 */

import {
  newLife, ensure, spend, yearsLeft, isDead, addItem, takeItem, hasItem,
  notePill, eatPill, daoOf, daoCap, meritCap, rankOf, RANKS, seclude,
  tribChance, questions, drawEvent, applyOption, gainMerit, breakthrough,
  realmIndex, REALMS, touch, addLingshi, PILL_TRIB, PILL_YEARS, karma,
  breakRisk, minorTribRisk, rootRiskOf, rootSecludeOf, diffOf,
} from '../../../src/life.js';
import { rollSpirit, effects, tribulationRate } from '../../../src/spirit.js';
import * as craft from '../../../src/craft.js';

/* ------------------------------ 参数 ------------------------------ */
const argv = process.argv.slice(2);
const EQ = {};
for (const a of argv) {
  const m = /^--([\w-]+)=(.*)$/.exec(a);
  if (m) EQ[m[1]] = m[2];
}
const has = (k) => argv.includes('--' + k) || EQ[k] !== undefined;
const num = (k, d) => (EQ[k] !== undefined ? Number(EQ[k]) : d);
const RUNS = num('runs', 3000);
const TRACE = num('trace', 0);
const NOSHOP = has('noshop');
/* 只用于「常量 what-if」：不改 src，在模拟侧重算同一套式子 */
const ROOTMUL = num('rootmul', 1);      // ROOT_BREAK_RISK 的整体倍率
const TRIB_BASE = has('base') ? num('base', 0.30) : null;
const TRIB_PUREK = num('purek', 0.0015);
const SPANB = has('spanb') ? num('spanb', 200) : null; // 筑基寿元上限
const RETRY = num('retry', 12);         // 再登台的折寿年数
const TRIB_CAP = num('cap', 0.75);      // tribScore / tribChance 的上限
const RETRYMUL = num('retrymul', 1);    // 重考成功率的乘子

let S = (num('seed', 7) >>> 0) || 7;
const rnd = () => { S = (S * 1664525 + 1013904223) >>> 0; return S / 4294967296; };
const ri = (n) => Math.floor(rnd() * n);
const pick = (a) => a[Math.floor(rnd() * a.length)];

/* ------------------------------ 破境（可 what-if 走火率） ------------------------------ */
const ROOT_MAP = { 下品: 0.58, 中品: 0.47, 上品: 0.26, 极品: 0.07, 天灵根: -0.03 };
function breakRiskPatched(st, at) {
  const l = ensure(st);
  const next = REALMS[at + 1];
  if (!next) return 0;
  const root = ROOT_MAP[(st.spirit && st.spirit.gradeName) || '中品'] ?? 0;
  return Math.min(0.85, (next.risk + 0.03 + Math.min(0.12, (l.karma || 0) * 0.01) + root * ROOTMUL) * diffOf(st).risk);
}
/** 与 life.js:7854 同一套判定；只换走火率里的灵根项（ROOTMUL=1 时与原式同值） */
function doBreak(st, b) {
  const l = ensure(st);
  const cur = realmIndex(st);
  if (cur >= REALMS.length - 1) return { ok: false };
  const next = REALMS[cur + 1];
  if (daoOf(st) < (next.dao || 0)) return { ok: false };
  if (next.name === '金丹' && !((l.dsl.done || 0) >= 1)) return { ok: false };
  if (yearsLeft(st) <= next.cost) return { ok: false };
  spend(st, next.cost, true);
  if (rnd() < breakRiskPatched(st, cur)) {
    const lost = Math.round(next.cost * 0.75);
    l.span -= lost;
    l.wu = Math.max(0, (l.wu || 0) - 1);
    return { ok: false };
  }
  l.realm = cur + 1;
  l.realmAt = l.year;
  const half = Math.round((REALMS[cur].span + next.span) / 2);
  const jie = rnd() >= minorTribRisk(st, cur);
  l.span = Math.max(l.span, jie ? next.span : half);
  if (next.name === '筑基' && SPANB) l.span = Math.min(l.span, SPANB);
  return { ok: true };
}

/* ------------------------------ 经济记账 ------------------------------ */
function snap(st) {
  const l = ensure(st);
  return {
    lingshi: l.lingshi || 0,
    herb: l.bag.herb || 0, pill: l.bag.pill || 0, charm: l.bag.charm || 0,
    bone: l.bag.bone || 0, tally: l.bag.tally || 0, jade: l.bag.jade || 0,
    blood: l.bag.blood || 0, hide: l.bag.hide || 0,
  };
}
function acc(st, a, b) {
  const d = snap(st);
  const dk = (k) => d[k] - a[k];
  b.lingshiIn += Math.max(0, d.lingshi - a.lingshi);
  b.lingshiOut += Math.max(0, a.lingshi - d.lingshi);
  b.pillGain += Math.max(0, dk('pill'));
  b.charmGain += Math.max(0, dk('charm'));
  b.charmUse += Math.max(0, -dk('charm'));
  b.boneGain += Math.max(0, dk('bone'));
  return d;
}
function gainM(st, n) { return gainMerit(st, n); }
function markDone(st, id, n) { if (st.done[id]) return 0; st.done[id] = 1; return gainM(st, n); }

/* ------------------------------ 场景（照 scenes.js） ------------------------------ */
const ARTIFACTS = { metal: '青冥剑', wood: '青藤杖', water: '玄水镜', fire: '离火铃', earth: '厚土印' };

function doGate(st, b) {
  const a = snap(st);
  const s = rollSpirit();
  s.artifact = ARTIFACTS[s.element] || '无名器';
  st.spirit = s;
  markDone(st, 'gate', 15); // scenes.js 宗门广场测灵根
  acc(st, a, b);
}

/** 剑冢：一年试一次，约一成白跑；剑品由灵根（剑骨）决定。 */
function doSword(st, b) {
  const a = snap(st);
  for (let i = 0; i < 10; i++) {
    spend(st, 1);
    if (isDead(st)) break;
    if (rnd() < 0.1) continue;
    st.life.bag.sword = effects(st.spirit).swordTier >= 2 ? 'wufeng' : 'duanshui';
    markDone(st, 'sword', 20);
    break;
  }
  acc(st, a, b);
}

/** 迷雾森林：2 年 + 三次听声，听对得药，听错多耗一年。 */
function doForest(st, b, okP = 0.75) {
  const a = snap(st);
  spend(st, 2);
  for (let r = 0; r < 3 && !isDead(st); r++) {
    if (rnd() < okP) addItem(st, 'herb', 1);
    else spend(st, 1);
  }
  if (!isDead(st)) markDone(st, 'forest', 12);
  acc(st, a, b);
}

/** 炼丹房：2 药 + 3 年，三下火候都中才成丹；炸炉留一颗下品残丹（scenes.js:3161）。 */
function doBrew(st, b, hit = 0.85) {
  if (!takeItem(st, 'herb', 2)) return false;
  const a = snap(st);
  spend(st, 3);
  if (isDead(st)) { acc(st, a, b); return false; }
  let ok = false;
  for (let attempt = 0; attempt < 6 && !ok; attempt++) {
    let hits = 0, gold = 0;
    while (hits < 3) {
      if (rnd() >= hit) break;
      hits++;
      if (rnd() < 0.4) gold++;
    }
    if (hits >= 3) {
      addItem(st, 'pill', gold >= 3 ? 2 : 1);
      notePill(st, gold >= 3 ? '上品' : '中品');
      markDone(st, 'alchemy', 22);
      ok = true;
      break;
    }
    if (st.life.wu > 0 && attempt < st.life.wu) continue; // 以悟重来
    // 炸炉：角落一颗下品残丹
    addItem(st, 'pill', 1);
    notePill(st, '下品');
    break;
  }
  acc(st, a, b);
  return ok;
}

/** 秘境：5 年，找齐信物；心魔用符挡，无符五成白折 5 年；出来给信物+功德+灵石。 */
function doRealm(st, b) {
  const a = snap(st);
  spend(st, 5);
  if (!isDead(st)) {
    const need = st.life.bag.sword === 'duanshui' ? 2 : 3;
    const sword = st.life.bag.sword;
    let found = effects(st.spirit).realmHint ? 1 : 0;
    let flips = found, charmUsed = false;
    while (found < need && flips < 9 && !isDead(st)) {
      flips++;
      const r = rnd();
      if (r < 0.33) found++;
      else if (r < 0.55) {
        if (sword === 'wufeng') continue;
        else if (!charmUsed && takeItem(st, 'charm', 1)) charmUsed = true;
        else if (rnd() < 0.5) spend(st, 5);
      }
    }
    if (found >= need) {
      addItem(st, 'tally', 1);
      markDone(st, 'realm', 28);
      addLingshi(st, 6 + ri(4) + (rnd() < 0.2 ? 14 : 0)); // scenes.js:3654
    }
  }
  acc(st, a, b);
}

/** 藏经阁：一卷 3 年，首读 +1 悟 +10 功德。 */
function doLibrary(st, b, n = 1) {
  const a = snap(st);
  for (let i = 0; i < n && !isDead(st); i++) {
    spend(st, 3);
    if (isDead(st)) break;
    const id = ['jingxin', 'yinguo', 'shengsi'][i % 3];
    st.life.flags.scrolls = st.life.flags.scrolls || {};
    if (!st.life.flags.scrolls[id]) {
      st.life.flags.scrolls[id] = 1;
      st.life.wu = (st.life.wu || 0) + 1;
      markDone(st, 'library', 10);
    }
  }
  acc(st, a, b);
}

/** 抽一张场景事件卡，随机点一个条件满足的选项。 */
function tryEvent(st, scene, b, wrap = true) {
  const a = wrap ? snap(st) : null;
  const card = drawEvent(st, scene);
  if (card) {
    const opts = (card.opts || []).filter((o) => !o.cond || o.cond(st));
    if (opts.length) {
      b.cards++;
      applyOption(st, pick(opts));
    }
  }
  if (wrap) acc(st, a, b);
}

/* ------------------------------ 商店（理性小买） ------------------------------ */
function shop(st, b) {
  if (NOSHOP) return;
  const l = ensure(st);
  // 上台前只买三样：药（炼丹）、兽骨（引雷阵）、符（心魔）
  if ((l.bag.herb || 0) < 4 && (l.lingshi || 0) >= 8) {
    const a = snap(st);
    const n = Math.min(4, Math.floor((l.lingshi || 0) / 2));
    for (let i = 0; i < n; i++) { addLingshi(st, -2); addItem(st, 'herb', 1); }
    acc(st, a, b);
  }
  if ((l.bag.bone || 0) < 2 && !l.flags.formation && (l.lingshi || 0) >= 8) {
    const a = snap(st);
    addLingshi(st, -8); addItem(st, 'bone', 2);
    acc(st, a, b);
  }
  if ((l.bag.charm || 0) < 1 && (l.lingshi || 0) >= 6) {
    const a = snap(st);
    addLingshi(st, -6); addItem(st, 'charm', 1);
    acc(st, a, b);
  }
}

/* ------------------------------ 渡劫（照 scenes.js 4050–4283） ------------------------------ */
function bestTribBonus(st) {
  // 三问按「全选最有利」：每问 d 最大项，合计 ×0.5（scenes.js:4168）
  let sum = 0;
  for (const q of questions(st)) sum += Math.max(...q.opts.map((o) => o.d || 0));
  return sum * 0.5;
}
function tribBase(st) {
  if (TRIB_BASE === null) return tribulationRate(st.spirit, st.merit);
  const s = st.spirit;
  if (!s) return TRIB_BASE;
  const e = effects(s);
  return Math.min(0.97, TRIB_BASE + (s.purity || 0) * TRIB_PUREK + e.tribulation / 100 + (st.merit >= 105 ? 0.05 : 0));
}
function attemptTrib(st, b) {
  const l = ensure(st);
  // 登台前服丹（scenes.js:4181）
  if (!l.flags.pillEaten && (l.bag.pill || 0) > 0) {
    const a = snap(st);
    takeItem(st, 'pill', 1);
    l.flags.pillEaten = 1;
    l.flags.pillUsed = l.pillGrade || '中品';
    acc(st, a, b);
  }
  // 引雷阵（scenes.js:5132）：兽骨 ×2 → +8%
  if (!l.flags.formation && (l.bag.bone || 0) >= 2) {
    const a = snap(st);
    takeItem(st, 'bone', 2);
    l.flags.formation = 1;
    spend(st, 2);
    acc(st, a, b);
  }
  const bonus = bestTribBonus(st);
  const rate1 = Math.min(TRIB_CAP, tribChance(st, tribBase(st), bonus + craft.tribBonus(st)));
  b.rates.push(rate1);
  b.tries++;
  let ok = rnd() < rate1;
  let retried = 0;
  if (!ok) {
    const qiyun = (st.spirit?.traits || []).some((t) => t.id === 'qiyun');
    if (qiyun) {
      ok = true; b.qiyun++;
    } else {
      // 失败：折余寿两成，封 20–60 年（scenes.js:4266）
      const cut = Math.max(20, Math.min(60, Math.round(yearsLeft(st) * 0.2)));
      const a0 = snap(st);
      spend(st, cut, true);
      b.failCut += cut;
      if (yearsLeft(st) >= 20 && !l.flags.tribRetryUsed) {
        l.flags.tribRetryUsed = 1;
        spend(st, RETRY, true);
        l.wu = Math.max(0, (l.wu || 0) - 1);
        gainMerit(st, -40);
        retried = 1;
        const bonus2 = bestTribBonus(st);
        const rate2 = Math.min(TRIB_CAP, tribChance(st, tribBase(st), bonus2 + craft.tribBonus(st)) * RETRYMUL);
        b.rates.push(rate2);
        ok = rnd() < rate2;
        b.retries++;
      }
      acc(st, a0, b);
    }
  }
  b.ok += ok ? 1 : 0;
  return { ok, rate: rate1, retried };
}

/* ------------------------------ 一世 ------------------------------ */
function oneLife(detail = null) {
  const st = { merit: 0, done: {}, spirit: null, sword: null, tribulation: null, life: newLife() };
  st.life.difficulty = 'normal';
  const b = {
    cards: 0, lingshiIn: 0, lingshiOut: 0, pillGain: 0, charmGain: 0, charmUse: 0, boneGain: 0,
    pillYears: 0, eatN: 0,
    rates: [], tries: 0, ok: 0, retries: 0, qiyun: 0, failCut: 0,
    secYears: 0, secWaste: 0, breaks: 0, breakFail: 0, roamYears: 0,
  };
  const t0 = { year: st.life.year, dao: 0, lingshi: 0 };

  doGate(st, b);
  doForest(st, b);              // 第一趟采药
  doSword(st, b);
  for (let i = 0; i < 3 && (st.life.bag.herb || 0) < 2 && !isDead(st); i++) doForest(st, b);
  doBrew(st, b);                // 第一炉
  doRealm(st, b);
  doLibrary(st, b, 1);
  if (!isDead(st) && (st.life.bag.herb || 0) < 2) doForest(st, b);
  if (!isDead(st)) doBrew(st, b); // 第二炉（有药就再炼）

  const trace = [];
  let guard = 0;
  while (!isDead(st) && guard++ < 60) {
    const l = ensure(st);
    const dao = daoOf(st), riNow = realmIndex(st);
    const next = REALMS[Math.min(REALMS.length - 1, riNow + 1)];
    const canBreak = riNow < REALMS.length - 1 && dao >= next.dao && yearsLeft(st) > next.cost + 2
      && (next.name !== '金丹' || (l.dsl.done || 0) >= 1)
      && next.name !== '元婴'; // 元婴要台上那道雷先过，第一世只算到金丹
    if (canBreak) {
      // 金丹前必须上过一次大比：模拟里到 22 岁记一次（真人也只能这么走）
      if (next.name === '金丹') l.dsl.done = Math.max(1, l.dsl.done || 0);
      const before = riNow;
      const ab = snap(st);
      const r = doBreak(st, b);
      acc(st, ab, b);
      b.breaks++;
      if (realmIndex(st) === before) b.breakFail++;
      if (detail) trace.push({ y: l.year, act: `破境${next.name}${r.ok ? '成' : '败'}`, dao: daoOf(st), lingshi: l.lingshi || 0 });
      continue;
    }
    if (dao >= 150 && Object.keys(st.done).length >= 4) break; // 够格登台
    if (yearsLeft(st) <= 4) break;
    // 服丹延寿：只在余寿真的紧了才吃（真人不会在 100 年余寿时吃续命丹）
    if (has('eat') && yearsLeft(st) < 45 && (l.bag.pill || 0) > 0) {
      const ae = snap(st);
      const gy = eatPill(st);
      b.eatN++;
      b.pillYears += gy;
      acc(st, ae, b);
    }
    shop(st, b);
    // 到顶还在闭：挂机式闭关会把年全烧光（seclude 不看 cap），这里按真人会去破境/游历
    const atCap = (st.merit || 0) >= meritCap(st) - 1;
    if (!atCap && rnd() < 0.55) {
      const y = Math.min(3 + ri(4), yearsLeft(st) - 2);
      if (y < 1) break;
      const pre = st.merit || 0;
      const cap = meritCap(st);
      const a0 = snap(st);
      const rr = seclude(st, y, 0.75 + ((st.spirit && st.spirit.purity) || 20) * 0.0105);
      acc(st, a0, b);
      b.secYears += rr.used;
      // 一闭就封顶：多出来的年全是白烧（gainMerit 的返回值拿不到，按前后 merit 差估）
      if (pre >= cap - 1) b.secWaste += rr.used;
      if (detail) trace.push({ y: st.life.year, act: `闭关${rr.used}年`, dao: daoOf(st), lingshi: l.lingshi || 0 });
      if (isDead(st)) break;
    } else {
      const step = 1 + (rnd() < 0.35 ? 1 : 0);
      const a1 = snap(st);
      spend(st, step);
      b.roamYears += step;
      tryEvent(st, pick(['plaza', 'gate', 'alchemy', 'sword', 'realm', 'library', 'forest', 'map']), b, false);
      acc(st, a1, b);
      if (detail) trace.push({ y: st.life.year, act: `游历${step}年`, dao: daoOf(st), lingshi: l.lingshi || 0 });
    }
  }

  const reached = !isDead(st) && daoOf(st) >= 150 && Object.keys(st.done).length >= 4;
  // 上台那一刻的快照：渡劫失败会折寿、扣功德，不能用「打完之后」的数冒充上台数
  const L0 = ensure(st);
  const at = {
    age: L0.year, span: L0.span, left: yearsLeft(st), dao: daoOf(st), merit: st.merit || 0,
    wu: L0.wu || 0, karma: L0.karma || 0, realm: realmIndex(st),
    lingshi: L0.lingshi || 0,
    herb: L0.bag.herb || 0, pill: L0.bag.pill || 0, charm: L0.bag.charm || 0,
    bone: L0.bag.bone || 0, tally: L0.bag.tally || 0, jade: L0.bag.jade || 0,
    form: !!L0.flags.formation,
    daoItems: daoOf(st) - (st.merit || 0) - (L0.wu || 0) * 4 + (L0.karma || 0) * 5,
  };
  let ok = null, rate = null;
  if (reached) {
    const r = attemptTrib(st, b);
    ok = r.ok; rate = r.rate;
  }
  const l = ensure(st);
  const spirit = st.spirit || {};
  const row = {
    reached, ok, rate,
    age: at.age, span: at.span, left: at.left, dao: at.dao, merit: at.merit,
    realm: at.realm, wu: at.wu, karma: at.karma,
    daoItems: at.daoItems, form: at.form,
    lingshi: at.lingshi,
    herb: at.herb, pill: at.pill, charm: at.charm,
    bone: at.bone, tally: at.tally, jade: at.jade,
    pillsEaten: l.pillsEaten || 0, pillGrade: l.pillGrade || '',
    eatN: b.eatN, pillYears: b.pillYears,
    purity: spirit.purity || 0, grade: spirit.gradeName || '',
    lingshiIn: b.lingshiIn, lingshiOut: b.lingshiOut,
    pillGain: b.pillGain, charmGain: b.charmGain, charmUse: b.charmUse, boneGain: b.boneGain,
    cards: b.cards, secYears: b.secYears, secWaste: b.secWaste, roamYears: b.roamYears,
    breaks: b.breaks, breakFail: b.breakFail, retries: b.retries, tries: b.tries,
    // 渡劫后的真实余寿/道行，另列，便于看失败代价
    leftAfter: yearsLeft(st), daoAfter: daoOf(st),
  };
  if (detail) {
    detail.row = row;
    detail.trace = trace;
    detail.t0 = t0;
  }
  return row;
}

/* ------------------------------ 统计 ------------------------------ */
function pct(arr, p) {
  if (!arr.length) return NaN;
  const a = arr.slice().sort((x, y) => x - y);
  const i = (a.length - 1) * p;
  const lo = Math.floor(i), hi = Math.ceil(i);
  return lo === hi ? a[lo] : a[lo] + (a[hi] - a[lo]) * (i - lo);
}
const fmt = (v, d = 1) => (Number.isFinite(v) ? v.toFixed(d) : '—');
function line(name, arr, d = 1) {
  const f = (p) => fmt(pct(arr, p), d).padStart(8);
  console.log(`  ${name.padEnd(16)} ${String(arr.length).padStart(5)} ${f(0.1)} ${f(0.5)} ${f(0.9)} ${fmt(Math.min(...arr), d).padStart(8)} ${fmt(Math.max(...arr), d).padStart(8)} ${fmt(arr.reduce((a, x) => a + x, 0) / arr.length, d).padStart(8)}`);
}

/* ------------------------------ 常量敏感度（合成状态，不动 src） ------------------------------ */
function sens() {
  const GR = [
    { key: 'low', name: '下品', purity: 20 },
    { key: 'mid', name: '中品', purity: 50 },
    { key: 'high', name: '上品', purity: 75 },
    { key: 'heaven', name: '天灵根', purity: 90 },
  ];
  console.log('\n=== 常量敏感度：同一副「上台标准配置」只换灵根/业力（筑基、悟2、1 信物、断水、中品丹、未布阵、三问全选最有利） ===');
  console.log('  灵根      业力  渡劫率(裸)  渡劫率(三问+丹)  道行  破境走火率(下一关)  闭关年得');
  for (const g of GR) {
    for (const k of [0, 2, 4, 6]) {
      const st = { merit: 120, done: {}, spirit: null, tribulation: null, life: newLife() };
      ensure(st);
      st.spirit = { ...rollSpirit(), purity: g.purity, gradeKey: g.key, gradeName: g.name, traits: [] };
      st.life.realm = 1;
      st.life.wu = 2;
      st.life.karma = k;
      st.life.bag.sword = 'duanshui';
      st.life.bag.tally = 1;
      st.life.bag.pill = 1;
      st.life.pillGrade = '中品';
      st.life.flags.pillEaten = 1;
      st.life.flags.pillUsed = '中品';
      const bare = tribChance(st, tribulationRate(st.spirit, st.merit), craft.tribBonus(st));
      const withQ = tribChance(st, tribulationRate(st.spirit, st.merit), bestTribBonus(st) + craft.tribBonus(st));
      console.log(`  ${g.name.padEnd(8)} ${String(k).padStart(4)} ${fmt(bare * 100, 1).padStart(10)}% ${fmt(withQ * 100, 1).padStart(15)}% ${String(daoOf(st)).padStart(6)} ${fmt(breakRisk(st) * 100, 1).padStart(18)}% ${fmt(28 * (1 + ((st.life.wu || 0) * 0.3)) * (rootSecludeOf(st)), 0).padStart(7)}`);
    }
  }
  console.log('\n=== 破境链：各境界走火率与寿元（常态，无业力/无伤） ===');
  for (const g of GR) {
    const st = { merit: 0, done: {}, spirit: null, tribulation: null, life: newLife() };
    ensure(st);
    st.spirit = { ...rollSpirit(), purity: g.purity, gradeKey: g.key, gradeName: g.name, traits: [] };
    const arr = REALMS.slice(0, -1).map((r, i) => {
      st.life.realm = i;
      return `${r.name}→${REALMS[i + 1].name} 走火 ${fmt(breakRisk(st) * 100, 0)}%（耗 ${REALMS[i + 1].cost} 年，败再折 ${Math.round(REALMS[i + 1].cost * 0.75)} 年；小劫败寿只到 ${Math.round((r.span + REALMS[i + 1].span) / 2)}）`;
    });
    console.log(`  ${g.name}：${arr.join(' | ')}`);
  }
}

/* ------------------------------ 跑 ------------------------------ */
if (has('sens')) {
  sens();
} else if (TRACE) {
  const N = TRACE;
  console.log(`\n=== ${N} 世抽样（seed=${num('seed', 101)}，寻常难度，四门+两炉+秘境+藏经，之后闭关/游历交替） ===`);
  for (let i = 0; i < N; i++) {
    const det = {};
    const r = oneLife(det);
    console.log(`\n[第 ${i + 1} 世] ${r.reached ? (r.ok ? '登台·过' : '登台·未过') : '未上台'} · ${r.age} 岁 / 寿 ${r.span} · 道行 ${r.dao} · ${RANKS[r.realm].name} · 灵根 ${r.grade}(纯度${r.purity})`);
    console.log(`  灵石 入${r.lingshiIn}/出${r.lingshiOut}/余${r.lingshi} · 丹 炼${r.pillGain}吃${r.pillsEaten}余${r.pill}(${r.pillGrade || '无'}) · 符 得${r.charmGain}用${r.charmUse}余${r.charm} · 骨余${r.bone} · 信物${r.tally} · 玉${r.jade}`);
    console.log(`  悟${r.wu} 业${r.karma} · 闭关${r.secYears}年(白烧${r.secWaste}) 游历${r.roamYears}年 卡${r.cards}张 · 破境${r.breaks}次败${r.breakFail} · 渡劫率 ${r.rate !== null ? fmt(r.rate * 100, 1) + '%' : '—'}`);
    if (det.trace.length) console.log('  流水：' + det.trace.map((x) => `${x.y}岁${x.act}(道${x.dao}/石${x.lingshi})`).join(' → '));
  }
} else {
  const runs = RUNS;
  console.log(`\n=== A-24 大样本：${runs} 世（seed=${num('seed', 7)}，寻常难度，带理性小买：${NOSHOP ? '关' : '开'}） ===`);
  console.log(`  [what-if] 灵根走火倍率=${ROOTMUL} · 渡劫底数=${TRIB_BASE === null ? '原值(0.30)' : TRIB_BASE} · 纯度系数=${TRIB_PUREK} · 渡劫上限=${TRIB_CAP} · 筑基寿元=${SPANB === null ? '原值(200)' : SPANB} · 重考折寿=${RETRY}`);
  const rows = [];
  for (let i = 0; i < runs; i++) rows.push(oneLife());
  const reached = rows.filter((r) => r.reached);
  const passed = reached.filter((r) => r.ok);
  const nr = rows.length - reached.length;

  console.log(`\n上台 ${reached.length}/${rows.length}（${fmt(reached.length / rows.length * 100, 1)}%），其中过劫 ${passed.length}（占上台 ${fmt(passed.length / Math.max(1, reached.length) * 100, 1)}%，占总世 ${fmt(passed.length / rows.length * 100, 1)}%）；未上台 ${nr} 世`);
  const reasons = { 寿尽未够150: 0, 寿尽: 0 };
  console.log('\n【复核表】只统计上台的那批（单位：年 / 点 / 枚 / 张），样本 n=' + reached.length);
  console.log('  指标                 n      p10      p50      p90      min      max     mean');
  line('上台年龄', reached.map((r) => r.age));
  line('寿元上限', reached.map((r) => r.span));
  line('余寿', reached.map((r) => r.left));
  line('道行', reached.map((r) => r.dao), 0);
  line('  · 功德部分', reached.map((r) => r.merit), 0);
  line('  · 悟×4', reached.map((r) => r.wu * 4), 0);
  line('  · 器物', reached.map((r) => r.daoItems), 0);
  line('  · 业力×−5', reached.map((r) => -r.karma * 5), 0);
  line('功德', reached.map((r) => r.merit), 0);
  line('悟', reached.map((r) => r.wu), 0);
  line('业力', reached.map((r) => r.karma), 0);
  line('境界序号', reached.map((r) => r.realm), 2);
  line('灵石余额', reached.map((r) => r.lingshi), 0);
  line('灵石累计入', reached.map((r) => r.lingshiIn), 0);
  line('灵石累计出', reached.map((r) => r.lingshiOut), 0);
  line('丹·炼出', reached.map((r) => r.pillGain), 1);
  line('丹·吃下', reached.map((r) => r.pillsEaten), 1);
  line('丹·余', reached.map((r) => r.pill), 1);
  line('丹·续命服下', reached.map((r) => r.eatN), 1);
  line('丹·延寿年', reached.map((r) => r.pillYears), 1);
  line('符·做/得', reached.map((r) => r.charmGain), 1);
  line('符·用掉', reached.map((r) => r.charmUse), 1);
  line('符·余', reached.map((r) => r.charm), 1);
  line('兽骨·余', reached.map((r) => r.bone), 1);
  line('信物·余', reached.map((r) => r.tally), 1);
  line('玉·余', reached.map((r) => r.jade), 1);
  line('渡劫率%', reached.map((r) => r.rate * 100), 1);
  line('闭关年', reached.map((r) => r.secYears), 0);
  line('闭关白烧年', reached.map((r) => r.secWaste), 0);
  line('游历年', reached.map((r) => r.roamYears), 0);
  line('抽卡数', reached.map((r) => r.cards), 0);
  line('破境次数', reached.map((r) => r.breaks), 2);

  const un = rows.filter((r) => !r.reached);
  console.log('\n【未上台那批】n=' + un.length);
  console.log('  指标                 n      p10      p50      p90      min      max     mean');
  line('死亡年龄', un.map((r) => r.age));
  line('道行', un.map((r) => r.dao), 0);
  line('境界序号', un.map((r) => r.realm), 2);
  line('灵石余额', un.map((r) => r.lingshi), 0);
  line('丹·余', un.map((r) => r.pill), 1);
  line('符·余', un.map((r) => r.charm), 1);
  line('抽卡数', un.map((r) => r.cards), 0);

  // 分布表
  const share = (f) => fmt(rows.filter(f).length / rows.length * 100, 1) + '%';
  console.log('\n【占比 / 失衡刻度】');
  console.log(`  灵石为 0 的世：${share((r) => r.lingshi === 0)}；灵石 <5：${share((r) => r.lingshi < 5)}；灵石 ≥30：${share((r) => r.lingshi >= 30)}；灵石 ≥60：${share((r) => r.lingshi >= 60)}`);
  console.log(`  上台时 0 丹：${fmt(reached.filter((r) => r.pill === 0).length / Math.max(1, reached.length) * 100, 1)}%；0 符：${fmt(reached.filter((r) => r.charm === 0).length / Math.max(1, reached.length) * 100, 1)}%；骨≥2（可布引雷阵）：${fmt(reached.filter((r) => r.bone >= 2).length / Math.max(1, reached.length) * 100, 1)}%`);
  console.log(`  上台时 业力≥3：${fmt(reached.filter((r) => r.karma >= 3).length / Math.max(1, reached.length) * 100, 1)}%；业力≥5：${fmt(reached.filter((r) => r.karma >= 5).length / Math.max(1, reached.length) * 100, 1)}%；业力=0：${fmt(reached.filter((r) => r.karma === 0).length / Math.max(1, reached.length) * 100, 1)}%`);
  console.log(`  境界分布：练气 ${fmt(reached.filter((r) => r.realm === 0).length / Math.max(1, reached.length) * 100, 1)}% / 筑基 ${fmt(reached.filter((r) => r.realm === 1).length / Math.max(1, reached.length) * 100, 1)}% / 金丹 ${fmt(reached.filter((r) => r.realm === 2).length / Math.max(1, reached.length) * 100, 1)}% / 元婴+ ${fmt(reached.filter((r) => r.realm >= 3).length / Math.max(1, reached.length) * 100, 1)}%`);
  console.log(`  上台时行囊道行加成满格（符≥2/信物≥3/玉≥1 同时成立）：${fmt(reached.filter((r) => r.charm >= 2 && r.tally >= 3 && r.jade >= 1).length / Math.max(1, reached.length) * 100, 1)}%`);
  console.log(`  道行溢出（上台道行 −150）：p50 ${fmt(pct(reached.map((r) => r.dao - 150), 0.5), 0)}，p90 ${fmt(pct(reached.map((r) => r.dao - 150), 0.9), 0)}`);
  console.log(`  渡劫率撞顶 75%：${fmt(reached.filter((r) => r.rate >= 0.7499).length / Math.max(1, reached.length) * 100, 1)}%；≤55%：${fmt(reached.filter((r) => r.rate <= 0.55).length / Math.max(1, reached.length) * 100, 1)}%`);
  console.log(`  重考发生率：${fmt(rows.filter((r) => r.retries > 0).length / rows.length * 100, 1)}%；失败折寿均值（发生者）：${fmt(rows.filter((r) => r.tries > 0).reduce((a, r) => a + (r.retries ? 12 : 0), 0) / Math.max(1, rows.filter((r) => r.retries > 0).length), 1)} 年`);
  console.log(`  闭关白烧年 >0 的世：${fmt(reached.filter((r) => r.secWaste > 0).length / Math.max(1, reached.length) * 100, 1)}%；占其闭关年比：${fmt(reached.reduce((a, r) => a + r.secWaste, 0) / Math.max(1, reached.reduce((a, r) => a + r.secYears, 0)) * 100, 1)}%`);
  console.log(`  灵根：天灵根 ${fmt(reached.filter((r) => r.grade === '天灵根').length / Math.max(1, reached.length) * 100, 1)}% / 极品 ${fmt(reached.filter((r) => r.grade === '极品').length / Math.max(1, reached.length) * 100, 1)}% / 上品 ${fmt(reached.filter((r) => r.grade === '上品').length / Math.max(1, reached.length) * 100, 1)}% / 中品 ${fmt(reached.filter((r) => r.grade === '中品').length / Math.max(1, reached.length) * 100, 1)}% / 下品 ${fmt(reached.filter((r) => r.grade === '下品').length / Math.max(1, reached.length) * 100, 1)}% / 杂 ${fmt(reached.filter((r) => r.grade === '杂灵根').length / Math.max(1, reached.length) * 100, 1)}%`);
  const ur = rows.filter((r) => !r.reached);
  const gshare = (g) => fmt(ur.filter((r) => r.grade === g).length / Math.max(1, ur.length) * 100, 1) + '%';
  console.log(`  未上台者的灵根：下品 ${gshare('下品')} / 中品 ${gshare('中品')} / 上品 ${gshare('上品')} / 极品 ${gshare('极品')} / 天灵根 ${gshare('天灵根')} / 杂 ${gshare('杂灵根')}`);
  console.log(`  未上台者的破境：平均破境尝试 ${fmt(un.reduce((a, r) => a + r.breaks, 0) / Math.max(1, un.length), 2)} 次，其中失败 ${fmt(un.reduce((a, r) => a + r.breakFail, 0) / Math.max(1, un.length), 2)} 次；从未破境（realm=0）${fmt(un.filter((r) => r.realm === 0).length / Math.max(1, un.length) * 100, 1)}%`);
  console.log(`  灵石来源结构（上台批）：月俸/事件/秘境合计入 ${fmt(reached.reduce((a, r) => a + r.lingshiIn, 0) / Math.max(1, reached.length), 1)} 枚/世；支出 ${fmt(reached.reduce((a, r) => a + r.lingshiOut, 0) / Math.max(1, reached.length), 1)} 枚/世`);
  if (has('dbg2')) {
    const bad = rows.filter((r) => r.lingshiOut > r.lingshiIn + 0.5);
    console.log('  [dbg] out>in 的世：' + bad.length + ' 例：' + JSON.stringify(bad.slice(0, 5).map((r) => [r.lingshiIn, r.lingshiOut, r.lingshi])));
  }
  console.log(`  上台时灵石 < 一柄无名符价(6)：${fmt(reached.filter((r) => r.lingshi < 6).length / Math.max(1, reached.length) * 100, 1)}%；灵石 < 一枚兽骨价(4)×2：${fmt(reached.filter((r) => r.lingshi < 8).length / Math.max(1, reached.length) * 100, 1)}%`);
}
