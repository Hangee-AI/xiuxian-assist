/**
 * 三处小游戏（丹房 / 符山 / 阵眼）对「这一世能活多久、走到哪一境」的影响。
 *
 * 口径：时间、道行、寿元、破境、渡劫、服丹全部调用 src/life.js 的真实函数；
 * 只有三个小游戏的「手上功夫」是参数化的（命中率），因为它们本身在 scenes.js 里是 DOM 交互。
 * 数值照 scenes.js 抄：
 *   炼丹：2 药 + 3 年；三中成丹 1 颗，三中且三落正中 2 颗；炸炉返 1 颗下品残丹；首通功德 22
 *   画符：2 药 + 2 年；成则 1 张，三笔全正中 2 张；首通功德 20
 *   布阵：2 骨 + 2 年；成则 1 枚玉，三踏全中 2 枚；首通功德 20
 *   采药：迷雾森林 3 轮，每对 1 株，每错 1 年；首通功德 12
 *
 * 用法（项目里没有 node，用 Electron 当 node）：
 *   $env:ELECTRON_RUN_AS_NODE="1"; & "...\DeepSeek Harness.exe" scripts/sim-survival.mjs --runs=1500
 */
import {
  newLife, ensure, spend, yearsLeft, isDead, addItem, takeItem, notePill, eatPill,
  daoOf, daoCap, gainMerit, seclude, tribScore, RANKS, REALMS, realmIndex, initWorld,
  dslFinish, questions, breakthrough,
} from '../src/life.js';
import { rollSpirit, effects, tribulationRate } from '../src/spirit.js';

const argv = process.argv.slice(2);
const numArg = (k, d) => {
  const i = argv.indexOf('--' + k);
  if (i >= 0 && argv[i + 1] !== undefined) return Number(argv[i + 1]);
  const m = argv.find((a) => a.startsWith('--' + k + '='));
  return m ? Number(m.split('=')[1]) : d;
};
const RUNS = numArg('runs', 1500);
const SEED = numArg('seed', 20261122);

let S = SEED >>> 0 || 1;
const rand = () => { S = (S * 1664525 + 1013904223) >>> 0; return S / 4294967296; };

const SKILL = {
  pro:    { brewHit: 0.97, brewGold: 0.85, inkHit: 0.94, knot: 0.97, gather: 0.90 },
  normal: { brewHit: 0.88, brewGold: 0.60, inkHit: 0.80, knot: 0.90, gather: 0.78 },
  casual: { brewHit: 0.62, brewGold: 0.35, inkHit: 0.55, knot: 0.70, gather: 0.60 },
};

const ARMS = [
  { id: 'none',      name: '不碰三处小游戏',     brew: false, fu: false, zhen: false, skill: 'normal' },
  { id: 'brew-normal', name: '只炼丹 · 普通手',  brew: true,  fu: false, zhen: false, skill: 'normal' },
  { id: 'brew-pro',    name: '只炼丹 · 熟练手',  brew: true,  fu: false, zhen: false, skill: 'pro' },
  { id: 'fz-normal',   name: '只画符+布阵',      brew: false, fu: true,  zhen: true,  skill: 'normal' },
  { id: 'all-normal',  name: '三处全玩 · 普通手', brew: true,  fu: true,  zhen: true,  skill: 'normal' },
  { id: 'all-pro',     name: '三处全玩 · 熟练手', brew: true,  fu: true,  zhen: true,  skill: 'pro' },
  { id: 'all-casual',  name: '三处全玩 · 手残',   brew: true,  fu: true,  zhen: true,  skill: 'casual' },
];

const PLACES = ['gate', 'alchemy', 'sword', 'realm', 'library', 'forest'];
const doneN = (st) => PLACES.filter((k) => st.done[k]).length;

function mkState() {
  const st = { merit: 0, done: {}, spirit: rollSpirit(), sword: null, tribulation: null, life: newLife() };
  ensure(st);
  st.life.difficulty = 'normal';
  st.done.gate = true;
  gainMerit(st, 15); // 测灵根：gate 首通
  initWorld(st);
  return st;
}

/* ---------------- 三处小游戏（照 scenes.js 的结算） ---------------- */
function brew(st, sk, M) {
  if (!takeItem(st, 'herb', 2)) return false;
  spend(st, 3);
  M.gameYears += 3;
  M.brews++;
  if (isDead(st)) return true;
  let gold = 0;
  for (let i = 0; i < 3; i++) {
    if (rand() >= sk.brewHit) {
      // 炸炉：两株药 + 三年没了，角落捡回一颗下品残丹
      addItem(st, 'pill', 1);
      notePill(st, '下品');
      M.brewBombs++;
      return true;
    }
    if (rand() < sk.brewGold) gold++;
  }
  const perfect = gold >= 3;
  addItem(st, 'pill', perfect ? 2 : 1);
  notePill(st, perfect ? '上品' : '中品');
  M.pillsMade += perfect ? 2 : 1;
  if (!st.done.alchemy) { st.done.alchemy = true; gainMerit(st, 22); }
  return true;
}

function drawFu(st, sk, M) {
  if (!takeItem(st, 'herb', 2)) return false;
  spend(st, 2);
  M.gameYears += 2;
  M.fus++;
  if (isDead(st)) return true;
  let gold = 0;
  for (let i = 0; i < 3; i++) {
    if (rand() >= sk.inkHit) { M.fuFails++; return true; }
    if (rand() < sk.brewGold) gold++;
  }
  const perfect = gold >= 3;
  addItem(st, 'charm', perfect ? 2 : 1);
  M.charmsMade += perfect ? 2 : 1;
  if (!st.done.fu) { st.done.fu = true; gainMerit(st, 20); }
  return true;
}

function layZhen(st, sk, M) {
  if (!takeItem(st, 'bone', 2)) return false;
  spend(st, 2);
  M.gameYears += 2;
  M.zhens++;
  if (isDead(st)) return true;
  let gold = 0;
  for (let i = 0; i < 5; i++) {
    if (rand() >= sk.knot) { M.zhenFails++; return true; }
    if (rand() < 0.4) gold++;
  }
  const perfect = gold >= 5;
  addItem(st, 'jade', perfect ? 2 : 1);
  M.jadesMade += perfect ? 2 : 1;
  if (!st.done.zhen) { st.done.zhen = true; gainMerit(st, 20); }
  return true;
}

function gatherHerbs(st, sk, M) {
  // 迷雾森林：3 轮，每对 1 株，每错 1 年
  let herbs = 0;
  for (let i = 0; i < 3; i++) {
    if (rand() < sk.gather) herbs++;
    else { spend(st, 1); M.gameYears += 1; }
    if (isDead(st)) break;
  }
  addItem(st, 'herb', herbs);
  M.herbGathered += herbs;
  if (!st.done.forest) { st.done.forest = true; gainMerit(st, 12); }
}

/* ---------------- 主线四处 ---------------- */
function doSword(st, M) {
  spend(st, 1);
  M.gameYears += 1;
  if (isDead(st)) return;
  const sp = st.spirit || {};
  const hasJiangu = (sp.traits || []).some((t) => t.id === 'jiangu');
  const pickWufeng = hasJiangu;
  const id = pickWufeng ? 'wufeng' : 'duanshui';
  const p = pickWufeng ? 0.9 : (sp.element === 'water' ? 0.95 : 0.75);
  if (rand() < p) {
    st.life.bag.sword = id;
    st.sword = id;
    if (!st.done.sword) { st.done.sword = true; gainMerit(st, 20); }
  }
}

function doLibrary(st) {
  if (st.done.library) { spend(st, 1); gainMerit(st, 3); return; }
  spend(st, 3);
  st.life.wu = (st.life.wu || 0) + 1;
  st.done.library = true;
  gainMerit(st, 10);
}

function doRealm(st, M) {
  spend(st, 5);
  if (isDead(st)) return;
  const p = 0.42 + 0.12 * realmIndex(st) + (st.life.bag.sword ? 0.08 : 0);
  if (rand() < p) {
    addItem(st, 'tally', 1);
    M.tallies++;
    if (!st.done.realm) { st.done.realm = true; gainMerit(st, 28); }
    else gainMerit(st, 10);
    // 秘境里斩妖的骨：布阵要两截
    addItem(st, 'bone', rand() < 0.45 ? 2 : 1);
  } else {
    M.realmLosses++;
    spend(st, 5); // 倒下：门外醒来，折五年
    M.gameYears += 5;
  }
}

function attendDsl(st, M) {
  const p = Math.min(0.88, 0.42 + 0.04 * (st.life.wu || 0) + 0.06 * realmIndex(st));
  let won = 0;
  for (let i = 0; i < 3; i++) if (rand() < p) won++;
  gainMerit(st, 6 + won * 2);
  dslFinish(st, won, 3);
  M.dsl++;
}

/* ---------------- 渡劫 ---------------- */
function doTrib(st, M) {
  const qs = questions(st);
  let bonus = 0;
  for (const q of qs) {
    let best = 0;
    for (const o of q.opts) if (o.d > best) best = o.d;
    bonus += best * 0.5; // scenes.js: TRIB.bonus += o.d * 0.5
  }
  const base = tribulationRate(st.spirit, st.merit);
  const rate = Math.max(0.05, Math.min(0.75, tribScore(st, base) + bonus));
  M.tribTried++;
  M.tribRateSum += rate;
  if (rand() < rate) {
    st.tribulation = { ok: true, rate };
    M.tribOK++;
  } else {
    st.tribulation = { ok: false, rate };
    const cut = Math.max(20, Math.min(60, Math.round(yearsLeft(st) * 0.2)));
    spend(st, cut, true);
    M.tribCut += cut;
  }
}

/* ---------------- 一世 ---------------- */
function runLife(arm) {
  const st = mkState();
  const sk = SKILL[arm.skill];
  const M = {
    gameYears: 0, brews: 0, brewBombs: 0, pillsMade: 0, pillYears: 0, pillsEaten: 0,
    fus: 0, fuFails: 0, charmsMade: 0, zhens: 0, zhenFails: 0, jadesMade: 0,
    herbGathered: 0, dsl: 0, tallies: 0, realmLosses: 0,
    tribTried: 0, tribOK: 0, tribCut: 0, tribRateSum: 0,
  };
  let guard = 0;
  while (!isDead(st) && guard++ < 400) {
    const l = ensure(st);
    if (l.dsl.due) { attendDsl(st, M); continue; }

    // 1) 有丹就吃（续命越早越划算：多活的那些年还能拿去闭关/破境；前 6 颗收益最高）
    if ((l.bag.pill || 0) > 0 && (l.pillsEaten || 0) < 7) {
      const y = eatPill(st);
      if (y) { M.pillYears += y; M.pillsEaten++; }
      continue;
    }

    // 2) 破境（能把这一境的门槛跨过去，寿元天花板就抬上去了）
    if (l.realm < RANKS.length - 1) {
      const next = REALMS[l.realm + 1];
      const d = daoOf(st);
      if (d >= (next.dao || 0) && yearsLeft(st) > next.cost && !(next.name === '金丹' && !(l.dsl.done >= 1))) {
        if (next.name === '元婴' && !(st.tribulation && st.tribulation.ok)) {
          // 先去渡劫台；没渡成这一世就到金丹为止
        } else {
          breakthrough(st);
          continue;
        }
      }
    }

    // 3) 渡劫：走完四处、道行够 170
    if (!st.tribulation && doneN(st) >= 4 && daoOf(st) >= 170) { doTrib(st, M); continue; }

    // 4) 主线四处（先补齐渡劫要的 4 处）
    if (arm.brew && (l.bag.herb || 0) >= 2 && M.brews < 9) { if (brew(st, sk, M)) continue; }
    if (!st.done.library) { doLibrary(st); continue; }
    if (!st.done.sword) { doSword(st, M); continue; }
    if (arm.fu && !st.done.fu) {
      if ((l.bag.herb || 0) >= 2) { if (drawFu(st, sk, M)) continue; }
      else { gatherHerbs(st, sk, M); continue; }
    }
    if (arm.zhen && !st.done.zhen) {
      if ((l.bag.bone || 0) >= 2) { if (layZhen(st, sk, M)) continue; }
      else if (!st.done.realm) { doRealm(st, M); continue; }
    }
    if (!st.done.realm) { doRealm(st, M); continue; }
    if (arm.brew && (l.bag.herb || 0) < 2 && M.brews < 9) { gatherHerbs(st, sk, M); continue; }

    // 5) 闭关攒道行
    const wish = yearsLeft(st) > 25 ? 6 : Math.max(1, Math.min(6, yearsLeft(st) - 1));
    seclude(st, wish);
  }
  const l = ensure(st);
  return {
    age: l.span,
    year: l.year,
    realm: realmIndex(st),
    dao: daoOf(st),
    merit: st.merit || 0,
    doneN: doneN(st),
    tribTried: M.tribTried,
    tribOK: M.tribOK,
    tribRate: M.tribTried ? M.tribRateSum / M.tribTried : 0,
    ...M,
  };
}

/* ---------------- 汇总 ---------------- */
function pct(a, b) { return b ? ((a / b) * 100).toFixed(1) + '%' : '—'; }
function mean(a) { return a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0; }
function median(a) { const b = [...a].sort((x, y) => x - y); return b.length ? b[Math.floor(b.length / 2)] : 0; }

const results = [];
for (const arm of ARMS) {
  S = SEED >>> 0 || 1; // 每条 arm 用同一条随机流：灵根、命中、事件全部配对比较
  const rows = [];
  for (let i = 0; i < RUNS; i++) rows.push(runLife(arm));
  const ages = rows.map((r) => r.age);
  const res = {
    arm: arm.id,
    name: arm.name,
    n: RUNS,
    age: mean(ages),
    ageMed: median(ages),
    zhu: rows.filter((r) => r.realm >= 1).length,
    jin: rows.filter((r) => r.realm >= 2).length,
    yuan: rows.filter((r) => r.realm >= 3).length,
    tribTry: rows.filter((r) => r.tribTried > 0).length,
    tribOk: rows.filter((r) => r.tribOK > 0).length,
    tribCut: mean(rows.map((r) => r.tribCut)),
    pills: mean(rows.map((r) => r.pillsEaten)),
    pillYears: mean(rows.map((r) => r.pillYears)),
    gameYears: mean(rows.map((r) => r.gameYears)),
    brews: mean(rows.map((r) => r.brews)),
    bombs: mean(rows.map((r) => r.brewBombs)),
    fus: mean(rows.map((r) => r.fus)),
    zhens: mean(rows.map((r) => r.zhens)),
    dao: mean(rows.map((r) => r.dao)),
    doneN: mean(rows.map((r) => r.doneN)),
  };
  results.push(res);
}

const pad = (s, n) => String(s).padEnd(n, ' ');
const rpad = (v, n) => String(v).padStart(n, ' ');
console.log(`\n灵墟 · 三处小游戏生存影响模拟（每臂 ${RUNS} 世，同一条随机流配对比较）\n`);
console.log(pad('玩法', 18) + rpad('平均寿终', 9) + rpad('中位', 7) + rpad('筑基率', 8) + rpad('金丹率', 8) + rpad('元婴率', 8) + rpad('上台率', 8) + rpad('渡劫成', 8) + rpad('服丹数', 8) + rpad('丹续年', 8) + rpad('游戏耗年', 9));
for (const r of results) {
  console.log(
    pad(r.name, 18) +
    rpad(r.age.toFixed(1), 9) + rpad(r.ageMed.toFixed(0), 7) +
    rpad(pct(r.zhu, r.n), 8) + rpad(pct(r.jin, r.n), 8) + rpad(pct(r.yuan, r.n), 8) +
    rpad(pct(r.tribTry, r.n), 8) + rpad(pct(r.tribOk, r.n), 8) +
    rpad(r.pills.toFixed(1), 8) + rpad(r.pillYears.toFixed(1), 8) + rpad(r.gameYears.toFixed(1), 9)
  );
}
console.log('\n明细（每世平均）：');
for (const r of results) {
  console.log(`  ${pad(r.name, 18)} 炼丹 ${r.brews.toFixed(1)} 炉（炸 ${r.bombs.toFixed(1)}）· 画符 ${r.fus.toFixed(1)} 次 · 布阵 ${r.zhens.toFixed(1)} 次 · 终局道行 ${r.dao.toFixed(0)} · 走完 ${r.doneN.toFixed(1)}/6 处 · 渡劫折寿 ${r.tribCut.toFixed(1)} 年`);
}
