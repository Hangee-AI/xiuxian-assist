/**
 * 一世模拟：不碰玩法代码，只把 life.js / spirit.js 的真实结算函数拉出来跑。
 *
 * 要回答的问题只有一个：
 *   「6 年上台的速通」和「40 年上台的清修」，哪个通过率更高？
 *   如果速通占优，说明「道行」是个不计分的进度条；给 tribScore 加境界项 + 给失败加散功之后，会不会反过来。
 *
 * 用法：
 *   node scripts/sim-life.mjs
 *   node scripts/sim-life.mjs --runs=3000 --seed=7 --hits=0.88 --reserve=2
 *   node scripts/sim-life.mjs --rankw=0.03 --cut=0.5     ← 试别的补丁数值
 *   node scripts/sim-life.mjs --events=gold              ← 事件卡一律点第一个（默认随机）
 *   node scripts/sim-life.mjs --sweep --runs=1500        ← 一次比六种改法（看结论用这个）
 *   node scripts/sim-life.mjs --santu                    ← 再比一条路：走三途·丹（入门 → 照方子取料 → 炼一炉）
 *
 * 说明：
 *   - 判定/结算全部调用真实函数（seclude / tribScore / tribulationRate / daoOf / rankOf / drawEvent）。
 *   - 玩家的「手」是参数化的：炼丹命中率、听声正确率、事件卡选法。
 *   - patched 模式在模拟侧叠加两条建议改动（不改 src）：
 *       ① tribScore += rankw × 境界序号
 *       ② 渡劫失败 → merit ×= cut
 */
import {
  newLife, ensure, spend, yearsLeft, isDead, addItem, takeItem, hasItem, notePill, eatPill,
  daoOf, rankOf, RANKS, seclude, tribScore, questions, drawEvent, applyOption, log, bond,
  breakthrough, realmIndex, REALMS, touch, gainMerit, dslFinish,
} from '../.tmp-copy/life-wrap.mjs';
import { rollSpirit, effects, tribulationRate } from '../src/spirit.js';
import * as craft from '../src/craft.js';
import * as vitals from '../src/vitals.js';
import { powerOf, foePower, foeHpOf, winChance, boutHurt, swing } from '../src/power.js';

const argv = process.argv.slice(2);
const EQ = {};
for (const a of argv) {
  const m = /^--([\w-]+)=(.*)$/.exec(a);
  if (m) EQ[m[1]] = m[2];
}
const nextArg = (k) => {
  const i = argv.indexOf('--' + k);
  return i >= 0 && argv[i + 1] !== undefined && !String(argv[i + 1]).startsWith('--') ? argv[i + 1] : EQ[k];
};
const has = (k) => argv.includes('--' + k) || EQ[k] !== undefined;
const num = (k, d) => (nextArg(k) !== undefined ? Number(nextArg(k)) : d);
const str = (k, d) => (nextArg(k) !== undefined ? String(nextArg(k)) : d);

const RUNS = num('runs', 4000);
const BREW_HIT = num('hits', 0.85);
const FOREST_OK = num('ears', 0.75);
const RESERVE = num('reserve', 2);
// --diff=：难度档（easy/normal/hard）。之前模拟一直没挂难度，苦修的走火 ×1.5/寿元 −10 全没生效
const DIFF = str('diff', 'normal');
const EVENTS = str('events', 'coin');
const RANK_W = num('rankw', 0.03);
const FAIL_CUT = num('cut', 0.5);
const REFILL = num('refill', 1) === 1;
const QPOLICY = str('qpolicy', 'best');
// --vit：把气血也当成一种账（遇兽扣、渡劫失败扣、服丹回、低血进不了丹房/秘境/台）
// --beastp=：每一次进森林，玩家去点全景图上那个兽热点的概率
const VIT = has('vit');
const BEAST_P = num('beastp', 0.5);
// --vitpill=0：血不够时只肯空等，不肯把台上那颗加成丹提前吃掉
const VITPILL = num('vitpill', 1) === 1;
// --beastlose=1：最坏情况压测——每一场遇兽都输。用来量「那道 35% 的门到底够不够得着」。
const BEAST_LOSE = num('beastlose', 0) === 1;
// --beastn=：一次进林遇上几头兽（压测用：看「血」要多少内容才推得开门槛）
const BEAST_N = num('beastn', 1);
// --pow：斗法走 src/power.js 的战力口径（这才是「战力体系」那半件事）
/* 斗法默认走 src/power.js（battle.js 用的就是它）。以前默认用的是 battleFight 那套旧公式，
 * 伤害偏低，跑出来「血条是装饰」——那是模拟机自己的错，不是游戏没牙齿。
 * 想回到旧口径压测，加 --legacybattle。 */
const POW = !has('legacybattle');
/** --hurtmul=：整场斗法的伤害倍率（只用来扫参，不进 src） */
const HMUL = num('hurtmul', 1);
/** --foemul=：敌人血量的倍率，也就是「一场打几个回合」 */
const FOEMUL = num('foemul', 1);
const NEED_PLACES = 4;
const PLACES = ['gate', 'alchemy', 'sword', 'realm', 'library', 'forest'];
/** 渡劫台的真实道行门槛：scenes.js 的 DAO_GATE（本轮 170→150）。
 *  --gate= 可在模拟侧重扫，不动 src。 */
const TRIB_DAO_GATE = num('gate', 150);
/** --pog=1：破境流——走完该走的地方，之后「能破就一路破到底」。
 *  用来量化 breakthrough() 只看余寿、不看道行 这条梯子有多划算（格子上顺带记最终境界）。*/
const POG = num('pog', 0);
/** --roam：把那一格「闭关年」改成「过平常日子」——每 1~2 年走一格、抽一张真事件卡（chores 的功德太小不单列）。
 *  这是「多模拟基础」：真人不是只走四处就登台，而是几十年里靠差事、因果链、早年/中年小事一点点攒道行。
 *  用来回答一个更真的问题：按日常强度活到老，150 那道门槛够不够得着。 */
const ROAM = has('roam');
const ROAM_SCENES = ['plaza', 'gate', 'alchemy', 'sword', 'realm', 'library', 'forest', 'map'];
function roam(st, years) {
  let spent = 0;
  let i = Math.floor(Math.random() * ROAM_SCENES.length);
  while (spent < years && !isDead(st) && yearsLeft(st) > RESERVE) {
    const step = Math.min(1 + (Math.random() < 0.35 ? 1 : 0), years - spent, yearsLeft(st) - RESERVE);
    if (step < 1) break;
    spend(st, step);
    spent += step;
    if (isDead(st)) break;
    tryEvent(st, ROAM_SCENES[i++ % ROAM_SCENES.length]);
    // 顺带接差事：扫地、教蒙童这类只能靠年头的活，按 chores.js 的实情每两年有机会 +1 功德
    if (Math.random() < 0.25) gainMerit(st, 1);
  }
  return spent;
}

/* 成功率旋钮：base=null 就用 spirit.js 真实的 tribulationRate；
   给了 base 就在模拟侧重写它（试「削 base」这类数值改动，不动 src）。
   rankw / cut 同理：模拟侧复现建议改动 ① ②，用来先验证它到底有没有用。 */
const DEFAULTS = {
  // 登台按钮的真实上限是 scenes.js:3221 的 0.75（三问加成也算在里面）。
  // 以前这里写 0.95，比游戏多放 20 个百分点，所有通过率都被高估。
  base: null, purek: 0.0035, gradek: 1, rollcap: 0.97, finalcap: 0.75, rankw: 0, cut: null,
};
let CUR = { ...DEFAULTS };
const setCfg = (o) => {
  CUR = { ...DEFAULTS };
  for (const k in o) if (o[k] !== undefined) CUR[k] = o[k];
};
const over = (k) => (has(k) ? num(k, 0) : undefined);
setCfg({
  base: has('base') ? num('base', 0.52) : null,
  purek: over('purek'), gradek: over('gradek'), finalcap: over('finalcap'),
  rankw: has('rankw') ? RANK_W : undefined,
  cut: has('cut') ? FAIL_CUT : undefined,
});

if (has('seed')) {
  let s = num('seed', 1) >>> 0 || 1;
  Math.random = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const gain = (st, id, n) => {
  if (st.done[id]) return;
  st.done[id] = true;
  st.merit += n;
};

/* ------------------------------- 气血（照 vitals.js / pano.js:637 的实情） ------------------------------- */

const VSTAT = { lives: 0, low: 0, zero: 0, fights: 0, losses: 0, beastWin: 0, beastLose: 0, retreat: 0, dmgSum: 0, waited: 0, diedWaiting: 0, minSum: 0, onStage: 0, pillHeal: 0 };
// pano.js BEASTS 那十行的 danger 字段
const BEAST_DANGER = [0, -0.08, 0.06, 0.12, 0.04, -0.1, -0.14, 0.16, 0.02, 0.08];

function vitHit(st, amount, reason) {
  const r = vitals.hurt(st, amount, reason);
  const ratio = vitals.hpRatio(st);
  st.vmin = Math.min(st.vmin, ratio);
  VSTAT.dmgSum += r.dmg;
  if (ratio < vitals.LOW && !st.vlow) { st.vlow = true; VSTAT.low++; }
  if (vitals.hpOf(st) === 0) VSTAT.zero++;
  return r;
}

/** 血低于 LOW（0.35）时，丹房、秘境、渡劫台都进不去（scenes.js 的 WEAK_BLOCK）。
 *  回血只有两条路：空等（vitals.settleRegen 按走过的年份结算：上限的 5%，体魄 8%），
 *  或服一颗丹（bio 面板那颗：回血、寿元也涨，但袋里就那一颗，台上 +8~18% 的加成是同一条
 *  flags.pillEaten——回过血就没有台上了）。 */
const WEAK_PLACES = new Set(['alchemy', 'realm']);
function vitWait(st) {
  if (!VIT) return 0;
  let w = 0;
  while (vitals.tooWeak(st) && !isDead(st)) {
    if (VITPILL && (st.life.bag.pill || 0) > 0 && eatPill(st) > 0) {
      vitals.heal(st, 18); // scenes.js:1892
      VSTAT.pillHeal++;
      continue;
    }
    // 只花年数：年份一走，vitals 里的 settleRegen 自己会把血补上（照现在的 battle.js/vitals.js）
    spend(st, 1);
    w += 1;
  }
  VSTAT.waited += w;
  if (vitals.tooWeak(st)) VSTAT.diedWaiting++;
  return w;
}

/** 遇兽（pano.js:609）：三个选项——躲（一掷骰子）、掷符（必成、耗一张符）、拔剑（进 battle.js 的回合制斗法）。
 *  --bpol=hide|fight|art：躲 / 打 / 学过丹就一路用「丹气」（回 12 血 + 6+悟·0.4 伤害，不耗任何东西）。
 *  斗法数值全照 battle.js + beastStat：敌血 34+danger·90，敌攻 7+danger·26，每三回合一次连击。 */
const BPOL = str('bpol', 'fight');
const SWORD_ATK = { duanshui: 9, fenxin: 12, wufeng: 16 };

function battleFight(st, d) {
  let ehp = Math.round(34 + d * 90);
  const A = Math.round(7 + d * 26);
  const sword = st.life.bag.sword;
  const P = (sword ? SWORD_ATK[sword] || 8 : 5) + Math.round((st.life.wu || 0) * 0.6);
  const canArt = craft.hasPath(st, 'dan');
  let turn = 0;
  for (let guard = 0; ehp > 0 && guard++ < 80; ) {
    let dmg;
    if (BPOL === 'art' && canArt) {
      dmg = Math.round(6 + (st.life.wu || 0) * 0.4);
      vitals.heal(st, 12);
      ehp = Math.max(0, ehp - dmg);
    } else {
      const crit = Math.random() < 0.18;
      dmg = Math.max(1, Math.round((P + Math.random() * 6) * (crit ? 1.8 : 1)));
      ehp = Math.max(0, ehp - dmg);
    }
    if (ehp <= 0) break;
    turn += 1;
    let total = 0;
    for (let i = 0, hits = turn % 3 === 0 ? 2 : 1; i < hits; i++) total += Math.round(A * (0.75 + Math.random() * 0.5));
    const r = vitHit(st, total, '斗法');
    if (r.dead) { // 血空 = 斗败：折寿三年（battle.settle）
      log(st, 'evil', '被兽打倒');
      spend(st, 3);
      VSTAT.beastLose++;
      return;
    }
  }
  st.life.wu = (st.life.wu || 0) + 1; // 战而胜之：悟 +1
  VSTAT.beastWin++;
}

function doBeast(st) {
  if (!VIT) return;
  for (let i = 0; i < BEAST_N; i++) {
    if (Math.random() >= BEAST_P || isDead(st)) return;
    beastOnce(st);
  }
}

/* ------------------------------- 战力口径（src/power.js，我写的） ------------------------------- */

/** --pow：斗法照现在的 battle.js —— 攻防全部由 power.js 的战力口径推出来。
 *  敌方血 = foeHpOf(foePower(danger))，我一剑 = swing·(0.85~1.2)（暴击 18% ×1.8），
 *  它一下 = boutHurt(my, foe, hpMax)·(0.8~1.2)，每三回合两下。 */
function powerFight(st, d) {
  // --beastlose：最坏情况压测。旧口径只在「无剑」分支生效，拔剑这条一直赢，量不出下限
  if (BEAST_LOSE) {
    log(st, 'evil', '被兽压着打');
    spend(st, 3);
    VSTAT.beastLose++;
    return;
  }
  const my = powerOf(st);
  const foe = foePower({ danger: d });
  let ehp = Math.round(foeHpOf(foe) * FOEMUL);
  for (let round = 0; round < 40; round++) {
    const crit = Math.random() < 0.18;
    ehp = Math.max(0, ehp - Math.round(swing(my) * (0.85 + Math.random() * 0.35) * (crit ? 1.8 : 1)));
    if (ehp <= 0) {
      st.life.wu = (st.life.wu || 0) + 1;
      addItem(st, 'blood', 1);
      VSTAT.beastWin++;
      return;
    }
    const hits = round % 3 === 2 ? 2 : 1;
    let total = 0;
    for (let i = 0; i < hits; i++) total += boutHurt(my, foe, vitals.hpMax(st)) * HMUL * (0.8 + Math.random() * 0.4);
    const r = vitHit(st, total, '斗法');
    if (r.dead || isDead(st)) break;
    // 只有打到残血才想走；走不走得掉，看的是战力差，不是手气
    if (vitals.tooWeak(st) && Math.random() < winChance(my, foe)) { VSTAT.retreat++; return; }
  }
  log(st, 'evil', '被兽压着打');
  spend(st, 3);
  VSTAT.beastLose++;
}

function beastOnce(st) {
  VSTAT.fights++;
  const d = pick(BEAST_DANGER);
  const s = st.spirit || {};
  const sword = st.life.bag.sword;
  if (POW) { powerFight(st, d); return; }
  if ((BPOL === 'fight' || BPOL === 'art') && sword) { battleFight(st, d); return; }
  if (sword === 'wufeng') { addItem(st, 'blood', 1); return; }
  const p = 0.5 + ((s.traits || []).some((t) => t.id === 'shenshi') ? 0.25 : 0) + (s.purity || 20) * 0.002 - d;
  if (Math.random() < p && !BEAST_LOSE) { addItem(st, 'blood', 1); return; }
  VSTAT.losses++;
  log(st, 'hurt', '遇兽失手');
  spend(st, 2);
  vitHit(st, 12 + Math.round(d * 40), '遇兽');
}

/* ------------------------------- 各个地点（照 scenes.js 的结算抄一遍） ------------------------------- */

function doGate(st) {
  const s = rollSpirit();
  s.artifact = { metal: '青冥剑', wood: '青藤杖', water: '玄水镜', fire: '离火铃', earth: '厚土印' }[s.element] || '无名器';
  st.spirit = s;
  gain(st, 'gate', 15);
}

function doSword(st) {
  const tier = effects(st.spirit).swordTier;
  for (;;) {
    spend(st, 1);
    if (alive(st) === false) return;
    if (Math.random() < 0.1) continue; // 白跑一年，再试
    st.life.bag.sword = tier >= 2 ? 'wufeng' : 'duanshui';
    st.sword = st.life.bag.sword;
    log(st, 'deed', '拔剑', 'nvzi');
    gain(st, 'sword', 20);
    return;
  }
}

function doForest(st) {
  spend(st, 2);
  doBeast(st);
  if (alive(st) === false) return;
  for (let r = 0; r < 3; r++) {
    if (Math.random() < FOREST_OK) addItem(st, 'herb', 1);
    else spend(st, 1);
    if (alive(st) === false) return;
  }
  gain(st, 'forest', 12);
}

/** 一炉：2 药 3 年，三下火候；失手炸炉，有「悟」可白重一次
 *  照 scenes.js 的实情：三下都落在带子里才算丹成（+22 功德）；
 *  每下只有四成落在正中间（BREW.gold），三下全中才叫火候全中 = 上品 2 颗，否则中品 1 颗。 */
function doBrew(st) {
  if (!takeItem(st, 'herb', 2)) return;
  spend(st, 3);
  if (alive(st) === false) return;
  let wuTries = 0;
  for (;;) {
    let hits = 0;
    let gold = 0;
    while (hits < 3) {
      if (Math.random() >= BREW_HIT) break;
      hits += 1;
      if (Math.random() < 0.4) gold += 1;
    }
    if (hits >= 3) {
      const perfect = gold >= 3;
      addItem(st, 'pill', perfect ? 2 : 1);
      notePill(st, perfect ? '上品' : '中品');
      gain(st, 'alchemy', 22);
      return;
    }
    if (st.life.wu > 0 && wuTries < st.life.wu) {
      wuTries += 1; // 「以悟重来」：不另花年，但那一炉的药已经没了
      continue;
    }
    return; // 炸炉，药和三年都没了
  }
}

/** 真人不会一炉炸了就放弃渡劫：缺药就再进林，直到成丹或老死 */
function doAlchemy(st) {
  for (let guard = 0; !st.done.alchemy && guard++ < 60; ) {
    while ((st.life.bag.herb || 0) < 2 && !isDead(st)) {
      doForest(st);
      tryEvent(st, 'forest');
    }
    if (isDead(st)) return;
    doBrew(st);
    tryEvent(st, 'alchemy');
    if (isDead(st) || !REFILL) return;
  }
}

function doRealm(st) {
  spend(st, 5);
  if (alive(st) === false) return;
  const slots = new Array(9).fill('e');
  const set = new Set();
  while (set.size < 3) set.add(Math.floor(Math.random() * 9));
  set.forEach((i) => (slots[i] = 'r'));
  const rest = [0, 1, 2, 3, 4, 5, 6, 7, 8].filter((i) => !set.has(i));
  slots[rest.splice(Math.floor(Math.random() * rest.length), 1)[0]] = 'd';
  slots[rest[Math.floor(Math.random() * rest.length)]] = 'd';

  const sword = st.life.bag.sword;
  const need = sword === 'duanshui' ? 2 : 3;
  const flipped = [];
  let found = 0;
  let demons = 0;
  let charmUsed = false;
  if (effects(st.spirit).realmHint) {
    const idx = slots.findIndex((v) => v === 'r');
    flipped.push(idx);
    found += 1;
  }
  while (found < need && flipped.length < 9) {
    const pool = [0, 1, 2, 3, 4, 5, 6, 7, 8].filter((i) => !flipped.includes(i));
    flipped.push(pick(pool));
    const what = slots[flipped[flipped.length - 1]];
    if (what === 'r') found += 1;
    if (what !== 'd') continue;
    demons += 1;
    if (sword === 'wufeng') continue;
    if (sword === 'fenxin') {
      log(st, 'evil', '焚心斩心魔');
      spend(st, 2);
    } else if (!charmUsed && takeItem(st, 'charm', 1)) {
      charmUsed = true;
    } else if (Math.random() < 0.5) {
      log(st, 'omen', '心魔答不上');
      spend(st, 5);
    } else {
      log(st, 'omen', '心魔答上了');
    }
    if (alive(st) === false) return;
  }
  if (found >= need) {
    addItem(st, 'tally', 1);
    gain(st, 'realm', 28);
  }
}

function doLibrary(st, scrolls) {
  const copied = st.life.flags.scrolls || (st.life.flags.scrolls = {});
  for (let i = 0; i < scrolls; i++) {
    spend(st, 3);
    if (alive(st) === false) return;
    const id = ['jingxin', 'yinguo', 'shengsi'][i % 3];
    if (!copied[id]) {
      copied[id] = 1;
      st.life.wu += 1;
      gain(st, 'library', 10);
    }
  }
}

/* ------------------------------- 转场事件卡（真实牌堆） ------------------------------- */
function tryEvent(st, sceneId) {
  const card = drawEvent(st, sceneId);
  if (!card) return;
  const opts = card.opts.filter((o) => !o.cond || o.cond(st));
  if (!opts.length) return;
  const o = EVENTS === 'gold' ? opts[0] : EVENTS === 'last' ? opts[opts.length - 1] : pick(opts);
  applyOption(st, o);
}

const alive = (st) => (isDead(st) ? false : true);

/* ------------------------------- 登台 ------------------------------- */
function askBonus(st) {
  let b = 0;
  for (const q of questions(st)) b += QPOLICY === 'gold' ? q.opts[0].d : Math.max(...q.opts.map((o) => o.d));
  return b;
}

function baseRate(st) {
  // 三途的手艺加成走真实 craft.tribBonus（没入门时是 0，不影响另外两条路）
  const add = craft.tribBonus(st);
  if (CUR.base === null) return tribulationRate(st.spirit, st.merit) + add;
  const s = st.spirit;
  if (!s) return CUR.base;
  return Math.min(CUR.rollcap, CUR.base + s.purity * CUR.purek + (effects(s).tribulation / 100) * CUR.gradek + (st.merit >= 105 ? 0.05 : 0)) + add;
}

/** 真实规则（scenes.js 登台按钮）：一台只上一次，没有第二遍；
 *  「气运」是唯一能把这一次失败买回来的东西，失败 = 折寿二十年 + 这一世的劫就过去了。
 *  以前这里写成循环重试，于是所有路线都测出 98% 通过率——那是脚本自己造的假象。 */
function attemptTrib(st) {
  const bonus = askBonus(st);
  let rate = tribScore(st, baseRate(st)) + bonus;
  if (CUR.rankw) rate += CUR.rankw * RANKS.indexOf(rankOf(st));
  rate = Math.max(0.05, Math.min(CUR.finalcap, rate));
  const qiyun = (st.spirit?.traits || []).some((t) => t.id === 'qiyun');
  if (Math.random() < rate) return { ok: true, tries: 1, rate };
  if (qiyun) return { ok: true, tries: 1, rate, saved: true };
  log(st, 'evil', '雷落了');
  spend(st, 20);
  if (VIT) vitHit(st, 34, '渡劫失败'); // scenes.js:1366
  if (CUR.cut !== null) st.merit = Math.floor(st.merit * CUR.cut);
  return { ok: false, tries: 1, rate };
}

/* ------------------------------- 一世 ------------------------------- */
const PSTAT = { recipe: {}, grade: {}, gate: {}, noPath: 0, tooYoung: 0, lives: 0 };
const GRADE_IDX = { 下品: 0, 中品: 1, 上品: 2, 极品: 3 };

/** 照方取料：认准一炉丹，缺哪味料就去出那味料的地方待一年，最多花 maxYears 年 */
function gatherFor(st, r, maxYears) {
  let spent = 0;
  for (const [id, n] of Object.entries(r.need || {})) {
    for (let tryN = 0; craft.matCount(st, id) < n && tryN < 3 && spent < maxYears; tryN++) {
      const from = (craft.MAT[id] || {}).from || [];
      let place = from[0], bestW = -1;
      for (const p of from) {
        const m = craft.placeMats(p).find((x) => x.id === id);
        if (m && (m.w || 1) > bestW) { bestW = m.w || 1; place = p; }
      }
      if (!place) break;
      const res = craft.gather(st, place);
      if (!res.ok) break;
      spent += 1;
      if (isDead(st)) return;
    }
  }
}

/**
 * 三途·丹：命来了才走的一条路。
 *   上丹峰（p_dan，够条件才收）→ 陈执事给夹页（p_jiaye）→ 渡劫台那一夜给末页（p_leimu）
 *   → 挑手上最好的一炉方子，照方取料（gatherFor）→ 炼，坏了再来一炉。
 * 照 src 的实情：这一轮改过之后，按方炼丹也记功德、也点亮丹房，所以走得通的人不必再补一炉老火候。
 */
function doSanTu(st) {
  PSTAT.lives++;
  // 真人走到丹房这一格时，scenes.renderScene 会先记一次 touch；路径卡 p_dan 的
  // 门槛里就有 touched:['alchemy']。模拟之前漏了这一步，于是 100% 被挡在丹峰外。
  touch(st, 'alchemy');
  const pDan = craft.PATH_CARDS.find((c) => c.id === 'p_dan');
  // 门为什么开：把 req.any 的每一条单独试一遍（在所有人身上试，不只试被挡在外面的）
  for (const sub of pDan.req.any) {
    const key = sub.roots ? '中品火/木灵根' : sub.bond ? '陈执事好感' : sub.knows ? '读过那一页残卷' : '?';
    if (craft.reqOk(st, sub)) PSTAT.gate[key] = (PSTAT.gate[key] || 0) + 1;
  }
  if (craft.reqOk(st, pDan.req)) craft.applyEff(st, pDan.opts[0].eff); // 「上丹峰」
  if (!craft.hasPath(st, 'dan')) {
    PSTAT.noPath++;
    if (pDan.req.yearMin && st.life.year < pDan.req.yearMin) PSTAT.tooYoung++;
    doAlchemy(st); // 这一世没缘分，退回老路子
    return;
  }
  const pBook = craft.PATH_CARDS.find((c) => c.id === 'p_jiaye');
  if (craft.reqOk(st, pBook.req)) craft.applyEff(st, pBook.opts[0].eff); // 「我去蹲一夜」
  const pLei = craft.PATH_CARDS.find((c) => c.id === 'p_leimu');
  if (craft.reqOk(st, pLei.req)) craft.applyEff(st, pLei.opts[0].eff); // 渡劫台那一夜（拿 k_dan_3）

  // 会玩的人不是四个地方各待一年，而是先挑好要炼哪一炉，再照着方子去取料
  const known = craft.recipesFor(st, 'dan').slice()
    .sort((a, b) => b.tier - a.tier || GRADE_IDX[b.out.quality] - GRADE_IDX[a.out.quality]);
  const target = known[0];
  if (target) gatherFor(st, target, 6);
  for (let round = 0; round < 3 && !isDead(st); round++) {
    const r = known.find((x) => craft.canCraft(st, x.id).ok);
    if (!r) break;
    const res = craft.craft(st, r.id);
    PSTAT.recipe[r.name] = (PSTAT.recipe[r.name] || 0) + 1;
    // 同 scenes.js 本轮改动：按方炼成了也算进丹房那一处（+22 功德、点亮 alchemy）
    if (res.ok && !res.bad && r.path === 'dan') gain(st, 'alchemy', 22);
  }
  if (alive(st) !== false) doAlchemy(st); // 丹房还没点亮（一炉都没成）才补一炉老火候
  PSTAT.grade[st.life.pillGrade || '(没丹)'] = (PSTAT.grade[st.life.pillGrade || '(没丹)'] || 0) + 1;
}

const SETS = {
  four: { list: [['sword', doSword], ['forest', doForest], ['alchemy', doAlchemy]], scrolls: 0, label: '速通四处' },
  six: { list: [['sword', doSword], ['forest', doForest], ['alchemy', doAlchemy], ['realm', doRealm], ['library', doLibrary]], scrolls: 3, label: '走遍六处' },
  santu: { list: [['sword', doSword], ['forest', doForest], ['alchemy', doSanTu]], scrolls: 0, label: '三途·丹' },
};

// --door：想进门的人可以先花一年抄经（摸 k_dan_1），再看丹峰收不收
if (has('door')) {
  SETS.santu = {
    list: [['sword', doSword], ['library', null], ['forest', doForest], ['alchemy', doSanTu]],
    scrolls: 1, label: '三途·丹（先抄一年经）',
  };
}

/** 破境到底：只要境界还能往前拱一格就一直拱（走火/顶境即停）。
 *  这一步完全走真实的 life.breakthrough：花寿元、掷走火、抬寿元上限。 */
function pogChain(st) {
  for (let i = 0; i < 6; i++) {
    if (isDead(st)) break;
    // --dsl：要破金丹却没上过大比时，补一次（模拟「够格的玩家会去站台」）
    const next = REALMS[Math.min(REALMS.length - 1, realmIndex(st) + 1)];
    if (has('dsl') && next && next.name === '金丹' && !((st.life.dsl || {}).done >= 1)) dslFinish(st, 1, 1);
    const before = realmIndex(st);
    const r = breakthrough(st);
    if (has('dbg')) console.error('pog try', daoOf(st), realmIndex(st), r.ok, r.line);
    if (realmIndex(st) === before) break;
    st.pog = (st.pog || 0) + 1;
  }
}

function play(setKey, secYears) {
  VSTAT.lives++;
  const st = { merit: 0, done: {}, spirit: null, sword: null, tribulation: null, vmin: 1, life: newLife() };
  st.life.difficulty = DIFF; // ensure 首次调用时会自动扣寿元/加走火
  const set = SETS[setKey];
  doGate(st);
  tryEvent(st, 'plaza');
  if (isDead(st)) return { reached: false, root: st.spirit ? st.spirit.gradeName : '(没测灵根)' };

  for (const [id, fn] of set.list) {
    if (WEAK_PLACES.has(id)) vitWait(st);
    if (id === 'library') doLibrary(st, set.scrolls);
    else fn(st);
    if (!st.done[id]) tryEvent(st, id);
    if (isDead(st)) return { reached: false, root: st.spirit ? st.spirit.gradeName : '(没测灵根)' };
  }

  const left = yearsLeft(st) - RESERVE;
  if (has('dbg')) console.error('after places', { POG, dao: daoOf(st), left, realm: realmIndex(st), year: st.life.year });
  if (POG && !ROAM) pogChain(st);
  if (secYears > 0 && left >= 1) {
    const s = st.spirit;
    const base = s ? 0.75 + (s.purity || 20) * 0.0105 : 0.75;
    const mul = s && effects(s).meritMul > 1 ? Math.min(1.95, base * 1.2) : base;
    if (ROAM) {
      // 这一格改成「过日子」：不闭关硬攒，靠一年年的小事把道行挪到门口
      roam(st, Math.min(secYears, left));
      if (isDead(st)) return { reached: false, root: st.spirit ? st.spirit.gradeName : '(没测灵根)' };
    } else if (!POG) {
      /* 闭关会被「宗门大比」这类事打断：seclude 只关到断点就返回。
       * 以前这里只调用一次，第一年撞上大比（14 岁一期）就出关，后面几十年全成空账，
       * 于是所有方案都跑出 0% 上台——是模拟机的错，不是游戏。 */
      let budget = Math.min(secYears, left);
      for (let guard = 0; budget >= 1 && guard < 40; guard++) {
        if (isDead(st) || yearsLeft(st) <= RESERVE) break;
        const r = seclude(st, Math.min(budget, yearsLeft(st) - RESERVE), mul);
        budget -= r.used;
        if (has('dbg')) console.error('sec', { year: st.life.year, got: r.got, used: r.used, dao: daoOf(st), broke: r.broke, intr: r.interrupted && r.interrupted.kind });
        if (r.used <= 0) break;
        // 大比最简单的过法：上过台，把 due 清掉；world/story 的年份已过，不会重撞
        if (r.interrupted && r.interrupted.kind === 'dsl') dslFinish(st, 1, 1);
        // 走火（broke）不是关完，但人还会重新入定：接着把剩下的年头关掉
        // 道行到顶就得破境，否则后面几十年的功德全被 cap 吃掉（这正是原来 0% 的另一半原因）
        pogChain(st);
        if (isDead(st) || yearsLeft(st) <= RESERVE) break;
      }
      if (isDead(st)) return { reached: false, root: st.spirit ? st.spirit.gradeName : '(没测灵根)' };
    } else {
      /* 破境流的真实打法：道行一顶到下一境的门槛就去敲，敲开了再回来闭。
       * 以前先一口气把 secYears 闭完，道行全被当前境界的 cap 吃掉，
       * 之后才破境——等于白关几十年，根本到不了渡劫台的 150。 */
      const budget = secYears >= 9000 ? left : Math.min(secYears, left);
      let spent = 0;
      for (let guard = 0; spent < budget && guard < 40; guard++) {
        if (isDead(st) || yearsLeft(st) <= RESERVE) break;
        pogChain(st);
        const chunk = Math.min(5, budget - spent, yearsLeft(st) - RESERVE);
        if (chunk < 1) break;
        seclude(st, chunk, mul);
        spent += chunk;
      }
      if (isDead(st)) return { reached: false, root: st.spirit ? st.spirit.gradeName : '(没测灵根)' };
      pogChain(st);
    }
  }

  const doneCount = PLACES.filter((k) => st.done[k]).length;
  if (doneCount < NEED_PLACES) return { reached: false, root: st.spirit ? st.spirit.gradeName : '(没测灵根)' };
  // 真实门槛（scenes.js 的 DAO_GATE）：四处走完还不够，道行要 150 才站得上台。
  // 漏掉这一条，模拟里会出现「道行 75、30 岁、100% 上台」这种游戏里做不到的局面。
  if (daoOf(st) < TRIB_DAO_GATE) return { reached: false, root: st.spirit ? st.spirit.gradeName : '(没测灵根)' };

  // 上台前那一等：血不够只能在台下空耗寿元
  const w = vitWait(st);

  // 照 scenes.js 渡劫台上那颗丹的原路：成色要一起进结算，不然模拟里测不到这一档；
  // 血不够时这颗已经被提前当回血丹吃了（同一条 flags.pillEaten，台上就没有加成）
  if (!st.life.flags.pillEaten && (st.life.bag.pill || 0) > 0 && takeItem(st, 'pill', 1)) {
    st.life.flags.pillEaten = 1;
    st.life.flags.pillUsed = st.life.pillGrade || '中品';
  }
  tryEvent(st, 'tribulation');
  if (isDead(st)) return { reached: false, root: st.spirit ? st.spirit.gradeName : '(没测灵根)' };

  const r = attemptTrib(st);
  VSTAT.minSum += st.vmin;
  VSTAT.onStage++;
  return {
    reached: true, ok: r.ok, saved: !!r.saved, tries: r.tries, rate: r.rate,
    age: st.life.year, dao: daoOf(st), rank: rankOf(st).name, left: yearsLeft(st), vmin: st.vmin, w,
    realm: realmIndex(st), pog: st.pog || 0, span: st.life.span,
    root: st.spirit ? st.spirit.gradeName : '(没测灵根)', gradeKey: st.spirit ? st.spirit.gradeKey : '',
  };
}

/* ------------------------------- 跑表 ------------------------------- */
const GRID = [0, 5, 10, 20, 30, 45];

function batch(setKey) {
  return GRID.map((y) => {
    const rs = [];
    for (let i = 0; i < RUNS; i++) rs.push(play(setKey, y));
    const reached = rs.filter((r) => r.reached);
    const passed = reached.filter((r) => r.ok);
    const mean = (arr, f) => (arr.length ? arr.reduce((a, r) => a + f(r), 0) / arr.length : NaN);
    return {
      y,
      reach: (reached.length / RUNS) * 100,
      age: mean(reached, (r) => r.age),
      pass: (passed.length / RUNS) * 100,
      passAge: mean(passed, (r) => r.age),
      dao: mean(reached, (r) => r.dao),
      tries: mean(passed, (r) => r.tries),
      rate: mean(reached, (r) => r.rate),
      low: (reached.filter((r) => r.vmin < vitals.LOW).length / RUNS) * 100,
      wait: mean(reached, (r) => r.w),
      金丹: (reached.filter((r) => r.dao >= 200).length / Math.max(1, reached.length)) * 100,
    };
  });
}

const f = (n, w, d = 1) => (Number.isFinite(n) ? n.toFixed(d) : '—').padStart(w);
const bestOf = (rows) => rows.reduce((a, b) => (b.pass > a.pass ? b : a));
function table(rows, title) {
  console.log(`\n${title}`);
  console.log(`  闭关年  上台率  上台年龄  通过率  过劫年龄  道行  金丹%  尝试  成功率${VIT ? '  残血%  空等年' : ''}`);
  for (const r of rows) {
    console.log(
      `  ${String(r.y).padStart(5)}年  ${f(r.reach, 5, 0)}%  ${f(r.age, 7)}  ${f(r.pass, 6, 1)}%  ${f(r.passAge, 8)}  ` +
      `${f(r.dao, 5, 0)}  ${f(r['金丹'], 5, 0)}%  ${f(r.tries, 5, 2)}  ${f(r.rate * 100, 5, 1)}%` +
      (VIT ? `  ${f(r.low, 5, 1)}%  ${f(r.wait, 6, 2)}` : '')
    );
  }
  const b = bestOf(rows);
  console.log(`  → 最优：闭关 ${b.y} 年（通过率 ${b.pass.toFixed(1)}%，上台 ${b.age.toFixed(0)} 岁）`);
  return rows;
}

console.log(`灵墟一世模拟 · ${RUNS} 世/格 · 难度 ${DIFF} · 炼丹命中 ${(BREW_HIT * 100).toFixed(0)}% · 听声 ${(FOREST_OK * 100).toFixed(0)}% · 事件选法 ${EVENTS} · 三问 ${QPOLICY} · 炸炉补炉 ${REFILL ? '会' : '不'} · 渡劫前留 ${RESERVE} 年${VIT ? ` · 气血账开着（遇兽概率 ${BEAST_P}，缺血${VITPILL ? '先吃丹' : '只空等'}）` : ''}`);

const spread = (rows) => {
  const p = rows.map((r) => r.pass);
  return Math.max(...p) - Math.min(...p);
};

if (has('grades')) {
  // 灵根样式是不是真样式：同一条路线、同一种打法，只换出生的那副根骨
  const G = {};
  const n = RUNS;
  for (let i = 0; i < n; i++) {
    const r = play('santu', 10);
    const key = r.root || '(没测灵根)';
    const g = (G[key] = G[key] || { n: 0, reached: 0, ok: 0, age: 0, rate: 0 });
    g.n++;
    if (!r.reached) continue;
    g.reached++;
    if (r.ok) g.ok++;
    g.age += r.age;
    g.rate += r.rate;
  }
  console.log('\n  灵根        世数   上台率  通过率  上台年龄  成功率');
  for (const [k, g] of Object.entries(G).sort((a, b) => b[1].ok / Math.max(1, b[1].n) - a[1].ok / Math.max(1, a[1].n))) {
    console.log(`  ${k.padEnd(10)} ${String(g.n).padStart(5)}  ${((g.reached / g.n) * 100).toFixed(1).padStart(6)}%  ${((g.ok / g.n) * 100).toFixed(1).padStart(6)}%  ${(g.age / Math.max(1, g.reached)).toFixed(1).padStart(7)}  ${((g.rate / Math.max(1, g.reached)) * 100).toFixed(1).padStart(6)}%`);
  }
} else if (has('sweep')) {
  const CFGS = [
    ['P0 现状（原样）', {}],
    ['P1 只加 ①②（境界+3%/阶，失败功德×0.5）', { rankw: 0.03, cut: 0.5 }],
    ['P2 只削底数（base 0.34，纯度系数 0.0015）', { base: 0.34, purek: 0.0015 }],
    ['P3 削底数 + ①（境界 +3%/阶）', { base: 0.34, purek: 0.0015, rankw: 0.03 }],
    ['P4 削底数 + ① + ②（失败散功×0.5）', { base: 0.34, purek: 0.0015, rankw: 0.03, cut: 0.5 }],
    ['P5 P4 + 顶到 0.88（让天花板可摸）', { base: 0.34, purek: 0.0015, rankw: 0.03, cut: 0.5, finalcap: 0.88 }],
  ];
  console.log('\n  方案                                  速通0年  速通45年 | 六处0年  六处45年  金丹% | 全局最优格');
  for (const [label, cfg] of CFGS) {
    setCfg(cfg);
    const four = batch('four');
    const six = batch('six');
    const at = (rows, y) => rows.find((r) => r.y === y) || rows[0];
    const b = bestOf([...four, ...six]);
    const which = four.includes(b) ? '速通' : '六处';
    console.log(
      `  ${label.padEnd(36)} ${at(four, 0).pass.toFixed(1).padStart(5)}%  ${at(four, 45).pass.toFixed(1).padStart(6)}% | ` +
      `${at(six, 0).pass.toFixed(1).padStart(5)}%  ${at(six, 45).pass.toFixed(1).padStart(6)}%  ${String(at(six, 45)['金丹'].toFixed(0) + '%').padStart(5)} | ` +
      `${which} 闭${b.y}年 ${b.pass.toFixed(1)}%`
    );
  }
  console.log('\n  读法：0 年 = 不闭关直接上台；45 年 = 把余寿全押在洞里。两列越接近，说明「年」越不像筹码；都 ≈100% = 这局没有失败态。');
} else if (has('pog')) {
  // 破境流：把「能破就一路破到底」当唯一策略，看它把「年」这个预算吃掉多少
  setCfg({});
  console.log('\n  破境流（速通四处 → 破境到底 → 再按格子闭关，单次成败）');
  console.log('  闭关年  上台率  通过率  上台年龄  道行  境界均值  化神%  破境次数  寿元上限  成功率');
  const pmean = (arr, g) => (arr.length ? arr.reduce((a, r) => a + g(r), 0) / arr.length : NaN);
  for (const y of [0, 10, 20, 30, 9000]) {
    const rs = [];
    for (let i = 0; i < RUNS; i++) rs.push(play('four', y));
    const reached = rs.filter((r) => r.reached);
    const passed = reached.filter((r) => r.ok);
    console.log(
      `  ${String(y >= 9000 ? '全押' : y).padStart(5)}  ${f((reached.length / RUNS) * 100, 5, 0)}%  ${f((passed.length / RUNS) * 100, 6, 1)}%  ` +
      `${f(pmean(reached, (r) => r.age), 7)}  ${f(pmean(reached, (r) => r.dao), 5, 0)}  ` +
      `${f(pmean(reached, (r) => r.realm), 5, 2)}  ${f((reached.filter((r) => r.realm >= 4).length / Math.max(1, reached.length)) * 100, 5, 1)}%  ` +
      `${f(pmean(reached, (r) => r.pog), 5, 2)}  ${f(pmean(reached, (r) => r.span), 6, 0)}  ${f(pmean(reached, (r) => r.rate) * 100, 5, 1)}%`
    );
  }
  console.log('  读法：境界均值 = REALMS 下标（0 练气 → 4 化神）；寿元上限破了 200，说明「年」已经不再是预算。');
} else {
  const keys = ['four', 'six', ...(has('santu') ? ['santu'] : [])];
  const res = {};
  for (const setKey of keys) {
    setCfg({});
    res[`${setKey}.now`] = table(batch(setKey), `【${SETS[setKey].label}】现状（境界不进结算，失败只扣 20 年）`);
    setCfg({ rankw: RANK_W, cut: FAIL_CUT });
    res[`${setKey}.patched`] = table(batch(setKey), `【${SETS[setKey].label}】补丁（tribScore +${(RANK_W * 100).toFixed(0)}%/境界，失败功德 ×${FAIL_CUT}）`);
  }
  console.log('\n—— 结论 ——');
  for (const k of keys.flatMap((s) => [`${s}.now`, `${s}.patched`])) {
    const b = bestOf(res[k]);
    console.log(`${k.padEnd(14)} 最优 = 闭关 ${String(b.y).padStart(2)} 年 → 通过率 ${b.pass.toFixed(1)}%，${b.age.toFixed(0)} 岁上台，道行 ${b.dao.toFixed(0)}${res[k][0].rate >= 0 ? `，成功率均值 ${(res[k].reduce((a, r) => a + r.rate, 0) / res[k].length * 100).toFixed(1)}%` : ''}`);
  }
  console.log(`通过率跨度（越大＝「年」越是筹码）：速通 ${spread(res['four.now']).toFixed(1)}pp → ${spread(res['four.patched']).toFixed(1)}pp；六处 ${spread(res['six.now']).toFixed(1)}pp → ${spread(res['six.patched']).toFixed(1)}pp`);
  console.log('注：金丹% 只在「上台的那批」里算；上台率 ≠ 通过率，前者是「凑够 4 处 / 没死在路上」。');
  if (has('santu')) {
    const g = PSTAT.grade;
    const took = PSTAT.lives - PSTAT.noPath; // 进了丹峰的那批
    const gp = (k) => ((g[k] || 0) / Math.max(1, took) * 100).toFixed(1) + '%';
    const rc = Object.entries(PSTAT.recipe).sort((a, b) => b[1] - a[1]);
    console.log(`三途这一世到底炼了什么：${PSTAT.lives} 世里 ${(PSTAT.noPath / Math.max(1, PSTAT.lives) * 100).toFixed(1)}% 没被丹峰收走；` +
      `进了丹峰的 ${took} 世里，下山时袋里最好的一颗 = 上品 ${gp('上品')} / 中品 ${gp('中品')} / 下品 ${gp('下品')} / 极品 ${gp('极品')} / 空 ${gp('(没丹)')}`);
    console.log(`  平均每世动手 ${(Object.values(PSTAT.recipe).reduce((a, b) => a + b, 0) / Math.max(1, took)).toFixed(2)} 炉：` +
      `${rc.map(([n, c]) => `${n}×${(c / Math.max(1, took)).toFixed(2)}`).join('、') || '（一次都没炼成）'}`);
    const gt = Object.entries(PSTAT.gate).sort((a, b) => b[1] - a[1])
      .map(([k, v]) => `${k} ${(v / Math.max(1, PSTAT.lives) * 100).toFixed(1)}%`);
    console.log(`  门槛各自达到的比例（全部 ${PSTAT.lives} 世）：${gt.join('、') || '全部为 0'}；` +
      `其中 ${(PSTAT.tooYoung / Math.max(1, PSTAT.lives) * 100).toFixed(1)}% 是年纪未到 18，${((PSTAT.noPath - PSTAT.tooYoung) / Math.max(1, PSTAT.lives) * 100).toFixed(1)}% 是三条全都没到`);
  }
  if (VIT) {
    const pc = (n) => `${(n / Math.max(1, VSTAT.lives) * 100).toFixed(2)}%`;
    console.log(`气血这一层（${VSTAT.lives} 世，策略 ${BPOL}）：遇兽 ${VSTAT.fights} 次（平均每世 ${(VSTAT.fights / Math.max(1, VSTAT.lives)).toFixed(2)}）` +
      `——斗法胜 ${VSTAT.beastWin}、败 ${VSTAT.beastLose}、躲失手 ${VSTAT.losses}；` +
      `一场斗法平均掉血 ${f(VSTAT.dmgSum / Math.max(1, VSTAT.beastWin + VSTAT.beastLose), 0, 0)}（最大气血见下）；` +
      `一世中曾经低于 ${Math.round(vitals.LOW * 100)}% 血的世 = ${pc(VSTAT.low)}；血空过（hp=0，只 +1 业力、不会死）的世 = ${pc(VSTAT.zero)}；` +
      `因缺血在门外空等累计 ${VSTAT.waited} 年（平均每世 ${(VSTAT.waited / Math.max(1, VSTAT.lives)).toFixed(2)} 年），` +
      `等到寿尽还没缓过来的世 = ${pc(VSTAT.diedWaiting)}；提前把台上那颗丹当回血丹吃掉 = ${VSTAT.pillHeal} 次；` +
      `上台那一批「一世里最低的那格血」平均 = ${(VSTAT.minSum / Math.max(1, VSTAT.onStage) * 100).toFixed(1)}%（门槛在 ${Math.round(vitals.LOW * 100)}%）`);
    console.log('  读法：残血% 近乎 0 = 血条只是装饰；血空了也只是 +1 业力，命簿里不死人。');
  }
  console.log('想一次看六种方案：node scripts/sim-life.mjs --sweep --runs=1200');
}

process.on('exit', () => {
  const all = globalThis.__EVCOUNT || {};
  const total = Object.values(all).reduce((a,b)=>a+b,0);
  const rows = Object.entries(all).sort((a,b)=>b[1]-a[1]).slice(0,60);
  console.log('=== EVCOUNT === draws', total, 'unique', Object.keys(all).length);
  for (const [k,v] of rows) console.log(String(v).padStart(7), k);
});
