#!/usr/bin/env node
/* G-02 试炼·斗法验收（Node 状态机测试；不碰 DOM / localStorage）
 * 用法：node scripts/test-duel.mjs
 *
 * 覆盖：
 *   Ⅰ 数据：≥12 个对手 / 六种招式 / 触发点齐全 / 字段合法
 *   Ⅱ 状态机：攻 / 守 / 借势 / 用符 / 服丹 / 退、胜负与回合上限、胜率、可复现
 *   Ⅲ 对手：16 个对手都能打完、无卡死 / NaN / 越界
 *   Ⅳ 账：胜奖 / 负伤寿债仇 / 退的代价 / 符丹扣除 / 嵌入事件不重复结算
 *   Ⅴ 触发：年度行动节拍、仇账到期多出斗法选项、剑冢/后山/渡劫/心魔接口
 *   Ⅵ 首世模拟：只用真实 G-01 行动 + drawEvent，首世自然遇到 ≥2 次斗法
 */
import * as life from '../src/life.js';
import * as vitals from '../src/vitals.js';
import { createCardDuel, duelChoose, duelActions, duelWinChance } from '../src/duel_cards.js';
import {
  DUEL_BY_ID, DUEL_OPPONENTS, DUEL_OPPONENT_ORDER, DUEL_ACTIONS, DUEL_TRIGGER_POOLS,
  DUEL_RULES, DUEL_CHARM,
} from '../src/data_duel.js';
import {
  createDuelV2, duelV2Actions, duelV2Choose, duelV2IntentView,
  DUEL_V2_ROUNDS, DUEL_V2_ACTIONS, DUEL_V2_OFFERS, DUEL_V2_SKILLS,
} from '../src/duel_v2.js';

let passN = 0;
let failN = 0;
const fails = [];
function pass(name, detail) {
  passN++;
  console.log(`PASS ${name}${detail === undefined ? '' : ` · ${detail}`}`);
}
function fail(name, detail) {
  failN++;
  fails.push(name);
  console.log(`FAIL ${name}${detail === undefined ? '' : ` · ${detail}`}`);
}
function ok(name, cond, detail) {
  if (cond) pass(name, detail); else fail(name, detail);
}
function eq(name, got, want) {
  const same = Object.is(got, want) || JSON.stringify(got) === JSON.stringify(want);
  if (same) pass(name, `got=${fmt(got)}`); else fail(name, `got=${fmt(got)} want=${fmt(want)}`);
}
function fmt(v) {
  if (typeof v === 'string') return v;
  try { return JSON.stringify(v); } catch { return String(v); }
}
function section(t) { console.log(`\n== ${t} ==`); }

function prng(seed) {
  let x = (seed >>> 0) || 1;
  return () => {
    x = (x * 1664525 + 1013904223) >>> 0;
    return x / 4294967296;
  };
}
function withSeed(seed, fn) {
  const saved = Math.random;
  let x = (seed >>> 0) || 1;
  Math.random = () => {
    x = (x * 1664525 + 1013904223) >>> 0;
    return x / 4294967296;
  };
  try { return fn(); } finally { Math.random = saved; }
}

function mockProfile(o = {}) {
  return {
    name: o.name || '试剑人',
    rankName: o.rankName || '练气',
    hp: o.hp != null ? o.hp : 120,
    hpMax: o.hpMax != null ? o.hpMax : 120,
    dao: o.dao != null ? o.dao : 40,
    swordIntent: o.swordIntent != null ? o.swordIntent : 4,
    rankIdx: o.rankIdx != null ? o.rankIdx : 0,
    purity: o.purity != null ? o.purity : 60,
    element: o.element || 'fire',
    traits: o.traits || [],
    qiyun: !!o.qiyun,
    jiangu: !!o.jiangu,
    charm: o.charm != null ? o.charm : 2,
    pill: o.pill != null ? o.pill : 2,
  };
}
function dummyFoe(o = {}) {
  return {
    id: o.id || 'dummy',
    name: o.name || '木桩',
    sub: o.sub || '演武场',
    kind: o.kind || 'sect',
    hp: o.hp != null ? o.hp : 66,
    atk: o.atk != null ? o.atk : 6,
    pattern: o.pattern || ['strike', 'guard', 'strike'],
    reward: o.reward || { lingshi: 2, swordIntent: 1 },
    penalty: o.penalty || { wound: { name: '木桩磕的伤', years: 1, pen: 0.1, note: '' } },
    fleeCost: o.fleeCost != null ? o.fleeCost : 0,
  };
}
function makeState(seed = 7, opts = {}) {
  const st = {
    merit: 0,
    done: {},
    spirit: opts.noSpirit ? null : {
      element: opts.element || 'fire',
      purity: opts.purity != null ? opts.purity : 60,
      gradeKey: 'up',
      gradeHp: 112,
      traits: opts.traits || [],
    },
  };
  const l = life.ensure(st);
  l.seed = ((seed * 2654435761) >>> 0) || 1;
  l.bornAt = 1700000000000 + (seed % 1000);
  l.hp = vitals.hpMax(st);
  return st;
}
function finiteDuel(d, label) {
  const bad = [];
  const nums = {
    'player.hp': d.player.hp, 'player.hpMax': d.player.hpMax, 'player.momentum': d.player.momentum,
    'foe.hp': d.foe.hp, 'foe.hpMax': d.foe.hpMax, 'foe.momentum': d.foe.momentum,
  };
  for (const [k, v] of Object.entries(nums)) if (!Number.isFinite(v) || v < 0) bad.push(`${k}=${v}`);
  if (d.round < 1 || d.round > d.maxRounds + 1) bad.push(`round=${d.round}`);
  if (d.player.hp > d.player.hpMax + 0.001) bad.push('player.hp>max');
  if (bad.length) fail(`有限性 ${label}`, bad.join(',')); else pass(`有限性 ${label}`, `r${d.round} ${d.over || '进行中'}`);
  return bad.length === 0;
}

/* ============================ Ⅰ. 数据与结构 ============================ */
function partStructure() {
  section('Ⅰ. 数据 / 结构');
  ok('Ⅰ-1 对手 ≥12 个', DUEL_OPPONENTS.length >= 12, `${DUEL_OPPONENTS.length} 个`);
  eq('Ⅰ-2 对手 id 唯一', new Set(DUEL_OPPONENT_ORDER).size, DUEL_OPPONENTS.length);
  const reqIds = ['sword_spirit', 'grudge_avenger', 'sect_mate', 'tower_keeper', 'inner_demon', 'tribulation_guardian', 'realm_guardian', 'robber'];
  ok('Ⅰ-3 卡面点名的对手都在表里', reqIds.every((id) => !!DUEL_BY_ID[id]), reqIds.filter((id) => !DUEL_BY_ID[id]).join(',') || '全在');
  ok('Ⅰ-4 每个对手都有名字 / 副题 / 气血 / 攻击 / 套路 / 台词 / 胜负台词',
    DUEL_OPPONENTS.every((o) => [o.name, o.sub, o.taunt, o.winLine, o.loseLine, o.fleeLine].every((x) => typeof x === 'string' && x.trim())
      && o.hp > 0 && o.atk > 0 && Array.isArray(o.pattern) && o.pattern.length > 0),
    DUEL_OPPONENTS.map((o) => o.id).join(' '));
  ok('Ⅰ-5 每个对手套路都是合法动向',
    DUEL_OPPONENTS.every((o) => o.pattern.every((t) => ['strike', 'heavy', 'guard', 'charge', 'drain', 'feint'].includes(t))));
  eq('Ⅰ-6 六种招式', DUEL_ACTIONS.map((a) => a.id), ['attack', 'guard', 'borrow', 'charm', 'pill', 'retreat']);
  ok('Ⅰ-7 六种招式都有名 / 副题 / 说明', DUEL_ACTIONS.every((a) => a.name && a.sub && a.desc));
  ok('Ⅰ-8 卡面五类触发点都有对手池',
    ['sword', 'grudge', 'road', 'realm', 'tribulation', 'demon'].every((k) => Array.isArray(DUEL_TRIGGER_POOLS[k]) && DUEL_TRIGGER_POOLS[k].length > 0));
  ok('Ⅰ-9 五行用符都有定义',
    ['metal', 'wood', 'water', 'fire', 'earth'].every((e) => DUEL_CHARM[e] && DUEL_CHARM[e].name));
  eq('Ⅰ-10 回合上限 5', DUEL_RULES.maxRounds, 5);
}

/* ============================ Ⅱ. 状态机 ============================ */
function partEngine() {
  section('Ⅱ. 状态机：六式 / 回合 / 胜率 / 可复现');
  const prof = mockProfile();
  const duel0 = createCardDuel(prof, DUEL_BY_ID.sect_mate, {});
  eq('Ⅱ-1 开局第 1 回合', duel0.round, 1);
  eq('Ⅱ-2 开局双方势 0', `${duel0.player.momentum}/${duel0.foe.momentum}`, '0/0');
  ok('Ⅱ-3 双方气血满值且 >0', duel0.player.hp > 0 && duel0.foe.hp > 0 && duel0.player.hp === prof.hp);
  const acts = duelActions(duel0);
  eq('Ⅱ-4 给出六个招式', acts.length, 6);
  ok('Ⅱ-5 符/丹带数量且可用', acts.find((a) => a.id === 'charm').count === 2 && acts.find((a) => a.id === 'pill').count === 2);
  ok('Ⅱ-6 拒招提示不含未定义字段', acts.every((a) => typeof a.detail === 'string' && a.detail && !/undefined|NaN/.test(a.detail)));

  /* 攻：伤敌、涨势、进回合 */
  {
    const d = createCardDuel(mockProfile(), dummyFoe({ hp: 180 }), {});
    const before = d.foe.hp;
    const r = duelChoose(d, 'attack', prng(3));
    ok('Ⅱ-7 攻命中扣敌气血', r.ok && d.foe.hp < before, `${before}→${d.foe.hp}`);
    ok('Ⅱ-8 攻后自己势 +8', d.player.momentum === 8, d.player.momentum);
    ok('Ⅱ-9 攻后进入下一回合（或已分胜负）', d.round === 2 || !!d.over);
    ok('Ⅱ-10 返回日志句子', Array.isArray(r.lines) && r.lines.length >= 2);
  }
  /* 守：护体 + 势 + 减伤 */
  {
    const d = createCardDuel(mockProfile({ hp: 120 }), dummyFoe({ hp: 180, atk: 9, pattern: ['strike'] }), { rng: prng(1) });
    const r = duelChoose(d, 'guard', prng(1));
    ok('Ⅱ-11 守加护体', d.player.shield > 0 || d.player.hp < 120, `shield=${d.player.shield}`);
    ok('Ⅱ-12 守后势 +10', d.player.momentum >= 10, d.player.momentum);
    ok('Ⅱ-13 守有日志', r.lines.some((x) => /护体/.test(x.text)));
  }
  /* 借势：势涨 + 下一剑更重 */
  {
    const d1 = createCardDuel(mockProfile(), dummyFoe({ hp: 240, atk: 1 }), {});
    const d2 = createCardDuel(mockProfile(), dummyFoe({ hp: 240, atk: 1 }), {});
    duelChoose(d1, 'borrow', prng(2));
    ok('Ⅱ-14 借势涨势', d1.player.momentum > 0, d1.player.momentum);
    ok('Ⅱ-15 借势后下一剑有标记', d1.player.charged === true);
    const hpA = d1.foe.hp;
    const r1 = duelChoose(d1, 'attack', prng(5));
    const hpB = d2.foe.hp;
    duelChoose(d2, 'attack', prng(5));
    const dmgBorrow = hpA - d1.foe.hp;
    const dmgPlain = hpB - d2.foe.hp;
    ok('Ⅱ-16 借势后的攻更重', dmgBorrow > dmgPlain, `${dmgBorrow} > ${dmgPlain}`);
    ok('Ⅱ-17 借势后标记被消耗', d1.player.charged === false);
  }
  /* 用符 / 服丹 / 不可用 */
  {
    const d = createCardDuel(mockProfile({ element: 'fire', charm: 1 }), dummyFoe({ hp: 200 }), {});
    const before = d.foe.hp;
    const r = duelChoose(d, 'charm', prng(6));
    ok('Ⅱ-18 用符消耗 1 张', r.ok && d.player.charm === 0 && d.player.charmUsed === 1);
    ok('Ⅱ-19 火符伤敌并点燃', d.foe.hp < before && d.foe.burn && d.foe.burn.turns >= 1, `hp ${before}→${d.foe.hp} burn=${!!d.foe.burn}`);
    const noCharm = createCardDuel(mockProfile({ charm: 0 }), dummyFoe({ hp: 200 }), {});
    const rc = duelChoose(noCharm, 'charm', prng(6));
    ok('Ⅱ-20 没符时用符被拒', rc.ok === false && /符/.test(rc.error || ''), rc.error);
    ok('Ⅱ-21 没符时按钮不可用', duelActions(noCharm).find((a) => a.id === 'charm').available === false);
  }
  {
    const d = createCardDuel(mockProfile({ hp: 40, hpMax: 120, pill: 1 }), dummyFoe({ hp: 200, atk: 1 }), {});
    const r = duelChoose(d, 'pill', prng(6));
    ok('Ⅱ-22 服丹回血', r.ok && d.player.hp > 40, `${40}→${d.player.hp}`);
    ok('Ⅱ-23 服丹消耗 1 颗', d.player.pill === 0 && d.player.pillUsed === 1);
    const noPill = createCardDuel(mockProfile({ pill: 0 }), dummyFoe({ hp: 200 }), {});
    ok('Ⅱ-24 没丹时按钮不可用', duelActions(noPill).find((a) => a.id === 'pill').available === false);
  }
  /* 退：成 / 败 */
  {
    const d = createCardDuel(mockProfile(), dummyFoe({ hp: 200 }), {});
    const r = duelChoose(d, 'retreat', () => 0);
    ok('Ⅱ-25 退成功收盘', r.ok && r.finished && d.over === 'flee', d.over);
    const r2 = duelChoose(d, 'attack', prng(1));
    ok('Ⅱ-26 已结束不能再出招', r2.ok === false);
  }
  {
    const d = createCardDuel(mockProfile(), dummyFoe({ hp: 200 }), {});
    let n = 0;
    const rng = () => (n++ === 0 ? 0.999 : 0.5);
    const r = duelChoose(d, 'retreat', rng);
    ok('Ⅱ-27 退失败仍留在场', r.ok && !r.finished && d.over === null);
    ok('Ⅱ-28 退失败散 8 点势', d.player.momentum === 0, d.player.momentum);
  }
  /* 胜 / 负 / 回合上限 */
  {
    const d = createCardDuel(mockProfile({ swordIntent: 20 }), dummyFoe({ hp: 40, atk: 1 }), {});
    d.foe.hp = 1;
    const r = duelChoose(d, 'attack', prng(4));
    ok('Ⅱ-29 打空敌气血判胜', r.ok && r.finished && d.over === 'win', d.over);
  }
  {
    const d = createCardDuel(mockProfile({ hp: 20, hpMax: 20 }), dummyFoe({ hp: 200, atk: 999 }), {});
    const r = duelChoose(d, 'attack', prng(4));
    ok('Ⅱ-30 自己气血见底判负', r.ok && r.finished && d.over === 'lose', d.over);
  }
  {
    const d = createCardDuel(mockProfile({ hpMax: 9999, hp: 9999 }), dummyFoe({ hp: 9999, atk: 1 }), {});
    let rounds = 0;
    while (!d.over && rounds < 10) {
      duelChoose(d, 'attack', prng(rounds + 11));
      rounds += 1;
    }
    ok('Ⅱ-31 五回合封顶必分胜负', d.over === 'win' || d.over === 'lose', `${d.over} after ${rounds} rounds`);
    ok('Ⅱ-32 不超过 5 回合', rounds <= 5, `rounds=${rounds}`);
    ok('Ⅱ-33 收场记结束回合', d.endedRound >= 1 && d.endedRound <= 5, d.endedRound);
  }
  /* 胜率 */
  {
    const d = createCardDuel(mockProfile(), dummyFoe({ hp: 160, atk: 1 }), {});
    const c0 = duelWinChance(d);
    ok('Ⅱ-34 胜率在 0–100', c0 >= 0 && c0 <= 100, c0);
    d.foe.hp = Math.round(d.foe.hp * 0.4);
    const c1 = duelWinChance(d);
    ok('Ⅱ-35 敌血下降胜率上升', c1 > c0, `${c0}%→${c1}%`);
    d.over = 'win';
    ok('Ⅱ-36 已胜显示 100%', duelWinChance(d) === 100);
    d.over = 'lose';
    ok('Ⅱ-37 已负显示 0%', duelWinChance(d) === 0);
  }
  /* 可复现 */
  {
    const play = (seed) => {
      const d = createCardDuel(mockProfile(), DUEL_BY_ID.inner_demon, {});
      const rng = prng(seed);
      let n = 0;
      while (!d.over && n < 8) {
        duelChoose(d, ['attack', 'guard', 'borrow', 'attack'][n++ % 4], rng);
      }
      return { over: d.over, hp: d.player.hp, foe: d.foe.hp, round: d.round, log: d.log.length };
    };
    const a = play(77);
    const b = play(77);
    eq('Ⅱ-38 同种子同结果', a, b);
    ok('Ⅱ-39 一局能收场', !!a.over, a.over);
  }
}

/* ============================ Ⅲ. 对手全量 ============================ */
function partOpponents() {
  section('Ⅲ. 16 个对手都能打完（无卡死 / 无 NaN）');
  const prof = mockProfile({ dao: 60, swordIntent: 6, purity: 64, hp: 126, hpMax: 126, charm: 1, pill: 1 });
  let allOk = true;
  let totalRounds = 0;
  const outcomes = { win: 0, lose: 0, flee: 0 };
  for (const def of DUEL_OPPONENTS) {
    const d = createCardDuel(prof, def, { trigger: def.kind });
    const rng = prng(def.id.length * 97 + 13);
    let n = 0;
    while (!d.over && n < 10) {
      let pickA = 'attack';
      if (d.player.hp / d.player.hpMax < 0.35) pickA = d.player.pill > 0 ? 'pill' : 'guard';
      else if (n % 4 === 2) pickA = 'borrow';
      else if (n % 5 === 3 && d.player.charm > 0) pickA = 'charm';
      const r = duelChoose(d, pickA, rng);
      if (!r.ok) duelChoose(d, 'attack', rng);
      n += 1;
    }
    if (!d.over) { allOk = false; fail(`Ⅲ 对手 ${def.id} 卡死`, `${n} 回合未收场`); }
    else {
      outcomes[d.over] = (outcomes[d.over] || 0) + 1;
      totalRounds += d.endedRound || d.round;
    }
    const bad = [];
    for (const v of [d.player.hp, d.foe.hp, d.player.momentum, d.foe.momentum, d.round]) {
      if (!Number.isFinite(v) || v < 0) bad.push(v);
    }
    if (d.round > d.maxRounds + 1 || d.player.hp > d.player.hpMax) bad.push('bounds');
    if (bad.length) { allOk = false; fail(`Ⅲ 对手 ${def.id} 有限性`, bad.join(',')); }
  }
  ok('Ⅲ-1 16 个对手全部收场', allOk, `平均 ${(totalRounds / DUEL_OPPONENTS.length).toFixed(1)} 回合 · ${JSON.stringify(outcomes)}`);
  ok('Ⅲ-2 认真打（带符丹）大体能稳住', outcomes.win >= 8, JSON.stringify(outcomes));
  ok('Ⅲ-3 单场回合数在 1–5', totalRounds / DUEL_OPPONENTS.length >= 2 && totalRounds / DUEL_OPPONENTS.length <= 5,
    (totalRounds / DUEL_OPPONENTS.length).toFixed(1));

  /* 40 场随机对打：不许崩 / 不许卡 */
  let randomBad = 0;
  let randomRounds = 0;
  const randomOutcomes = { win: 0, lose: 0, flee: 0 };
  for (let i = 0; i < 40; i++) {
    const def = DUEL_OPPONENTS[i % DUEL_OPPONENTS.length];
    const p = mockProfile({
      hp: 70 + (i * 7) % 60, hpMax: 120, dao: (i * 13) % 200, swordIntent: i % 25,
      rankIdx: i % 5, purity: (i * 11) % 100, element: ['metal', 'wood', 'water', 'fire', 'earth'][i % 5],
      charm: i % 3, pill: i % 2, qiyun: i % 7 === 0, jiangu: i % 5 === 0,
    });
    const d = createCardDuel(p, def, {});
    const rng = prng(1000 + i * 31);
    const pick = ['attack', 'guard', 'borrow', 'charm', 'pill', 'retreat'];
    let n = 0;
    while (!d.over && n < 12) {
      const a = pick[Math.floor(rng() * pick.length)];
      const before = d.log.length;
      const r = duelChoose(d, a, rng);
      if (!r.ok) duelChoose(d, 'attack', rng);
      n += 1;
      if (d.log.length < before && !d.over) randomBad += 1;
    }
    randomRounds += d.endedRound || d.round;
    if (d.over) randomOutcomes[d.over] = (randomOutcomes[d.over] || 0) + 1;
    if (!d.over || !Number.isFinite(d.player.hp) || !Number.isFinite(d.foe.hp) || d.round > d.maxRounds + 1) randomBad += 1;
  }
  ok('Ⅲ-4 40 场随机对打无卡死 / 无 NaN', randomBad === 0, `平均 ${(randomRounds / 40).toFixed(1)} 回合`);
  ok('Ⅲ-5 乱打会有输有退，不是必胜', randomOutcomes.win > 0 && (randomOutcomes.lose > 0 || randomOutcomes.flee > 0), JSON.stringify(randomOutcomes));
}

/* ============================ Ⅳ. life 落账 ============================ */
function partLife() {
  section('Ⅳ. life 落账：奖励 / 伤寿债仇 / 资源扣除 / 老档兼容');
  {
    const old = { life: { ...life.newLife() } };
    delete old.life.duel;
    const l = life.ensure(old);
    ok('Ⅳ-1 老档无 duel 字段自动补白纸', !!l.duel && l.duel.runs === 0 && l.duel.wins === 0 && typeof l.duel.seen === 'object', fmt(l.duel));
    const bad = { life: { ...life.newLife(), duel: { runs: 'x', wins: -3, losses: null, fled: NaN, lastAt: 'oops', seen: [] } } };
    const lb = life.ensure(bad).duel;
    ok('Ⅳ-2 坏值收回 0 / 对象', lb.runs === 0 && lb.wins === 0 && lb.losses === 0 && lb.fled === 0 && lb.lastAt === 0 && !Array.isArray(lb.seen), fmt(lb));
  }
  {
    const st = makeState(5, { purity: 72, traits: [{ id: 'qiyun' }, { id: 'jiangu' }] });
    const l = life.ensure(st);
    l.name = '林照';
    l.bag.charm = 2;
    l.bag.pill = 1;
    l.items = { p_huiqi: 2 };
    l.swordIntent = 5;
    const p = life.duelProfile(st);
    ok('Ⅳ-3 档案读到名字 / 灵根 / 天赋', p.name === '林照' && p.purity === 72 && p.qiyun && p.jiangu);
    ok('Ⅳ-4 档案读到符 / 丹（袋 + 有名丹）', p.charm === 2 && p.pill === 3, `符${p.charm} 丹${p.pill}`);
    ok('Ⅳ-5 档案读到道行 / 剑意 / 境界序号', p.dao === life.daoOf(st) && p.swordIntent === 5 && p.rankIdx === 0, `dao=${p.dao} si=${p.swordIntent} r=${p.rankIdx}`);
  }
  {
    const st = makeState(6);
    const d = life.startDuel(st, 'sword_spirit');
    eq('Ⅳ-6 按 id 开斗法', d.foe.id, 'sword_spirit');
    eq('Ⅳ-7 触发点从对手 kind 推出', d.trigger, 'sword');
    const dt = life.startDuel(st, 'tribulation');
    eq('Ⅳ-8 按触发点开斗法', dt.foe.id, 'tribulation_guardian');
    const dl = life.startDuel(st, 'legacy', { legacyFoe: { name: '两个劫修', sub: '拦路', kind: 'bandit' } });
    eq('Ⅳ-9 旧事件 foe 翻成新对手', `${dl.foe.id}/${dl.foe.name}`, 'robber/两个劫修');
  }
  /* 胜：奖励 + 符丹扣除 + 一年成本 */
  {
    const st = makeState(7);
    const l = life.ensure(st);
    l.hp = 40;
    l.bag.pill = 1;
    l.bag.charm = 1;
    l.swordIntent = 0;
    l.lingshi = 0;
    const d = life.startDuel(st, 'sect_mate', { profileOverrides: { hp: 40 } });
    const rp = life.duelStep(st, d, 'pill');
    ok('Ⅳ-10 斗法服丹入账前先扣在 duel 里', rp.ok && d.player.pill === 0 && d.player.pillUsed === 1);
    d.foe.hp = 1;
    const r = life.duelStep(st, d, 'attack');
    ok('Ⅳ-11 打空收场', r.finished && d.over === 'win', d.over);
    const res = life.duelSettleCard(st, d, { costYears: 1 });
    ok('Ⅳ-12 胜场战绩 +1', l.duel.runs === 1 && l.duel.wins === 1 && l.duel.losses === 0 && l.duel.fled === 0);
    ok('Ⅳ-13 胜场进 battle 战绩', l.battle.wins === 1);
    ok('Ⅳ-14 胜场奖励灵石 / 剑意 / 道行', l.lingshi === 3 && l.swordIntent === 1 && st.merit >= 5, `灵石${l.lingshi} 剑意${l.swordIntent} 道行${st.merit}`);
    ok('Ⅳ-15 服丹扣掉 1 颗', l.bag.pill === 0, l.bag.pill);
    ok('Ⅳ-16 一年成本扣到年岁', l.year === life.START_YEAR + 1, l.year);
    ok('Ⅳ-17 结算返回可读清单', res.ok && res.bits.some((b) => /剑意/.test(b)) && res.bits.some((b) => /丹 −1/.test(b)), res.bits.join(' / '));
    ok('Ⅳ-18 写进命簿', l.chronicle.some((c) => /剑|试剑|同门|赢了/.test(c.text)));
    const again = life.duelSettleCard(st, d, { costYears: 1 });
    ok('Ⅳ-19 同一场重复结账不翻倍', again === res && l.duel.runs === 1 && l.lingshi === 3, `runs=${l.duel.runs} 灵石=${l.lingshi}`);
  }
  /* 负：伤 / 寿元 / 债 / 仇 */
  {
    const st = makeState(8);
    const l = life.ensure(st);
    l.ledger = [];
    l.wounds = [];
    l.year = 30;
    l.span = 80;
    const d = life.startDuel(st, 'grudge_avenger');
    d.player.hp = 1;
    d.player.hpMax = 1;
    d.player.shield = 0;
    d.foe.atk = 999;
    d.foe.intent = { type: 'heavy' };
    const r = life.duelStep(st, d, 'attack');
    ok('Ⅳ-20 负场收场', r.finished && d.over === 'lose', d.over);
    const y0 = l.year;
    const res = life.duelSettleCard(st, d, {});
    ok('Ⅳ-21 负场战绩 +1', l.duel.losses === 1 && l.battle.losses === 1);
    ok('Ⅳ-22 负场落旧伤', l.wounds.length >= 1 && l.wounds.some((w) => /仇家/.test(w.name)), l.wounds.map((w) => w.name).join(','));
    ok('Ⅳ-23 负场折寿元年', l.year > y0, `${y0}→${l.year}`);
    ok('Ⅳ-24 负场挂上一笔仇账', l.ledger.length === 1 && l.ledger[0].kind === 'grudge', fmt(l.ledger[0] && { id: l.ledger[0].id, kind: l.ledger[0].kind }));
    ok('Ⅳ-25 负场清单有伤与寿元', res.bits.some((b) => /寿元/.test(b)) && res.bits.some((b) => /伤/.test(b)), res.bits.join(' / '));
  }
  /* 退 × 嵌入事件 */
  {
    const st = makeState(9);
    const l = life.ensure(st);
    l.year = 25;
    l.span = 80;
    const d = life.startDuel(st, 'robber');
    const r = life.duelStep(st, d, 'retreat', { rng: () => 0 });
    ok('Ⅳ-26 退场收场', r.finished && d.over === 'flee', d.over);
    const res = life.duelSettleCard(st, d, {});
    ok('Ⅳ-27 退场记 fled 且不记胜负', l.duel.fled === 1 && l.duel.wins === 0 && l.duel.losses === 0, fmt(l.duel));
    ok('Ⅳ-28 退场按对手收退场费', res.bits.some((b) => /寿元 -1/.test(b)) && l.year === 26, res.bits.join(' / '));
  }
  {
    const st = makeState(10);
    const l = life.ensure(st);
    l.lingshi = 0;
    l.wounds = [];
    l.swordIntent = 0;
    const d = life.startDuel(st, 'sect_mate');
    d.foe.hp = 1;
    const r = life.duelStep(st, d, 'attack');
    const res = life.duelSettleCard(st, d, { embedded: true, intent: 1 });
    ok('Ⅳ-29 嵌入事件只记战绩 + 剑意', l.duel.wins === 1 && l.battle.wins === 1 && l.swordIntent === 1, `胜${l.duel.wins} 意${l.swordIntent}`);
    ok('Ⅳ-30 嵌入事件不重复发对手奖励', l.lingshi === 0 && st.merit === 0 && l.wounds.length === 0, `灵石${l.lingshi} 道行${st.merit}`);
    ok('Ⅳ-31 嵌入事件仍返回清单', res.ok && res.bits.some((b) => /剑意/.test(b)));
  }
  /* 符 / 丹消耗落到袋里（含有名丹） */
  {
    const st = makeState(11);
    const l = life.ensure(st);
    l.bag.charm = 1;
    l.bag.pill = 0;
    l.items = { p_huiqi: 1 };
    const d = life.startDuel(st, 'sect_mate', { profileOverrides: { hp: 40, hpMax: 120 } });
    ok('Ⅳ-32 有名丹计入可用丹', d.player.pill === 1, d.player.pill);
    life.duelStep(st, d, 'charm');
    life.duelStep(st, d, 'pill');
    d.foe.hp = 1;
    const r = life.duelStep(st, d, 'attack');
    if (!r.finished) d.foe.hp = 0;
    life.duelSettleCard(st, d, { embedded: true });
    ok('Ⅳ-33 收场后符与有名丹从袋里扣掉', l.bag.charm === 0 && !l.items.p_huiqi, `符${l.bag.charm} 丹${fmt(l.items)}`);
  }
  /* 仇账到期卡多一条斗法选项 */
  {
    const st = makeState(12);
    const l = life.ensure(st);
    l.year = 30;
    l.karma = 2;
    life.ledgerAdd(st, { id: 'lg_test_grudge', chain: 'testg', kind: 'grudge', who: null, name: '旧仇', amount: 1, due: 30, scene: 'any', note: '那年的旧事' });
    // 用一张临时回响卡兜住（不依赖内容文件）
    life.LEDGER_RETURNS.testg = [{ title: '旧仇找上门', body: '他站在门外。', opts: [{ t: '赔礼', res: '你赔了礼。' }] }];
    const card = life.ledgerEventFor(st, 'map');
    ok('Ⅳ-34 仇账回响仍能出卡', !!card && card.id === 'lg_lg_test_grudge_0', card && card.id);
    const duelOpt = card && card.opts.find((o) => o.duel);
    ok('Ⅳ-35 仇账卡多一条斗法选项', !!duelOpt && !!duelOpt.duel.foe && duelOpt.duel.foe.kind === 'grudge', duelOpt && duelOpt.t);
    ok('Ⅳ-36 斗法选项带胜/负/退三分支', !!(duelOpt && duelOpt.duel.win && duelOpt.duel.lose && duelOpt.duel.flee));
    if (duelOpt) {
      duelOpt.duel.win.fx(st);
      ok('Ⅳ-37 仇账斗法胜 → 账清 + 业减', l.ledger.length === 0 && l.karma === 1, `账${l.ledger.length} 业${l.karma}`);
    }
    delete life.LEDGER_RETURNS.testg;
  }
  {
    const st = makeState(13);
    const l = life.ensure(st);
    l.year = 30;
    life.ledgerAdd(st, { id: 'lg_test_grudge2', chain: 'testg2', kind: 'grudge', name: '旧仇', amount: 1, due: 30, scene: 'any' });
    life.LEDGER_RETURNS.testg2 = [{ title: '旧仇找上门', body: 'b', opts: [{ t: '赔礼', res: 'r' }] }];
    const card = life.ledgerEventFor(st, 'map');
    const opt = card && card.opts.find((o) => o.duel);
    if (opt) opt.duel.lose.fx(st);
    ok('Ⅳ-38 仇账斗法负 → 账仍挂着 + 落伤', l.ledger.length === 1 && l.wounds.length === 1, `账${l.ledger.length} 伤${l.wounds.length}`);
    delete life.LEDGER_RETURNS.testg2;
  }
}

/* ============================ Ⅴ. 年度行动触发 ============================ */
function partTriggers() {
  section('Ⅴ. 年度行动触发节拍');
  {
    const st = makeState(21);
    const l = life.ensure(st);
    l.year = 18;
    eq('Ⅴ-1 十九岁前不安排斗法', life.duelOfferForAction(st, 'travel', 'wander'), null);
    l.year = 20;
    const off = life.duelOfferForAction(st, 'rest', 'sleep');
    ok('Ⅴ-2 二十岁首世自然触发一次节拍', !!off && !!off.trigger && !!off.opponentId, fmt(off));
    l.duel.runs = 0;
    l.duel.lastAt = 0;
    l.year = 21;
    const off2 = life.duelOfferForAction(st, 'explore', 'sword_drill');
    ok('Ⅴ-3 剑冢练剑优先给试剑', !!off2 && off2.trigger === 'sword', fmt(off2));
  }
  {
    const st = makeState(22);
    const l = life.ensure(st);
    l.year = 25;
    life.startDuel(st, 'travel'); // 占位无意义；直接设 lastAt
    l.duel.lastAt = 25;
    eq('Ⅴ-4 刚打过四年内不再触发', life.duelOfferForAction(st, 'travel', 'wander'), null);
    l.year = 35;
    const off = life.duelOfferForAction(st, 'travel', 'wander');
    ok('Ⅴ-5 间隔十年后再触发', !!off, fmt(off));
  }
  {
    const st = makeState(23);
    const l = life.ensure(st);
    l.year = 20;
    const r = life.resolveAction(st, 'explore', 'realm_gate', { noDuel: true });
    ok('Ⅴ-6 小玩法入口不占本年、不塞斗法', r.ok && r.entry && !r.duel);
    const r2 = life.resolveAction(st, 'rest', 'sleep', { noDuel: true });
    ok('Ⅴ-7 noDuel 关掉斗法触发', r2.ok && !r2.duel);
  }
  {
    const st = makeState(24);
    const l = life.ensure(st);
    l.year = 20;
    l.span = 80;
    const r = life.resolveAction(st, 'rest', 'sleep');
    ok('Ⅴ-8 真实行动结算会带出 duel 触发', r.ok && !!r.duel && typeof r.duel.opponentId === 'string', r.duel && r.duel.opponentId);
    ok('Ⅴ-9 触发文案写清场合', !!(r.duel && r.duel.title && r.duel.text), r.duel && `${r.duel.title}：${r.duel.text}`);
  }
}

/* ============================ Ⅵ. 首世模拟 ============================ */
function simulateFirstLife(seed) {
  return withSeed(seed, () => {
    const st = makeState(seed);
    const l = life.ensure(st);
    l.hpYear = l.year;
    const rec = { seed, duels: 0, offers: 0, outcomes: { win: 0, lose: 0, flee: 0 }, opponents: new Set(), rounds: [], errors: [], years: [] };
    const actions = [...life.ANNUAL_ACTION_ORDER];
    const playDuel = (key, opts) => {
      const d = life.startDuel(st, key, opts || {});
      let guard = 0;
      while (!d.over && guard < 12) {
        const acts = life.duelActions(d);
        const avail = acts.filter((a) => a.available);
        let pickA = 'attack';
        if (d.player.hp / d.player.hpMax < 0.35) {
          pickA = avail.find((a) => a.id === 'pill') ? 'pill' : (avail.find((a) => a.id === 'guard') ? 'guard' : 'attack');
        } else if (guard === 0 && avail.find((a) => a.id === 'borrow')) pickA = 'borrow';
        else if (guard === 1 && avail.find((a) => a.id === 'charm')) pickA = 'charm';
        const r = life.duelStep(st, d, pickA);
        if (!r.ok) life.duelStep(st, d, 'attack');
        guard += 1;
      }
      if (!d.over) rec.errors.push('duel stuck');
      const res = life.duelSettleCard(st, d, { embedded: !!opts.embedded, trigger: d.trigger });
      const hpAfter = Math.max(1, Math.min(vitals.hpMax(st), Math.round(d.player.hp)));
      const beforeHp = l.hp == null ? hpAfter : l.hp;
      if (hpAfter > beforeHp) vitals.heal(st, hpAfter - beforeHp);
      else if (hpAfter < beforeHp) vitals.hurt(st, beforeHp - hpAfter, '斗法');
      l.hpYear = l.year;
      rec.duels += 1;
      rec.opponents.add(d.foe.id);
      rec.rounds.push(d.endedRound || d.round);
      if (d.over) rec.outcomes[d.over] = (rec.outcomes[d.over] || 0) + 1;
      return { d, res };
    };
    const handleCard = (card) => {
      if (!card) return;
      const opts = (card.opts || []).filter((o) => !o.cond || o.cond(st));
      if (!opts.length) return;
      const opt = opts[Math.floor(Math.random() * opts.length)];
      if (opt.duel) {
        rec.offers += 1;
        const dr = playDuel('legacy', { legacyFoe: opt.duel.foe, embedded: true, trigger: 'event' });
        const out = dr.d.outcome || 'flee';
        const br = opt.duel[out] || opt.duel.flee || {};
        if (br.fx) br.fx(st);
      } else {
        life.applyOption(st, opt, card);
      }
      life.takeSpent();
    };
    let guard = 0;
    while (!life.isDead(st) && l.year < l.span && guard < 240) {
      guard += 1;
      vitals.hpOf(st); // 年份走过的自然回血，和真实界面读血同一套
      const actionId = actions[Math.floor(Math.random() * actions.length)];
      const opts = life.actionOptions(st, actionId).filter((o) => !o.entry);
      if (!opts.length) continue;
      const opt = opts[Math.floor(Math.random() * opts.length)];
      const res = life.resolveAction(st, actionId, opt.id);
      if (res.ok && res.duel) {
        rec.offers += 1;
        rec.years.push(l.year);
        playDuel(res.duel.opponentId, { trigger: res.duel.trigger, embedded: false });
      }
      if (res.ok && res.eventPool) {
        life.takeSpent();
        handleCard(life.drawEvent(st, 'map'));
      } else if (res.ok) {
        life.takeSpent();
      }
      if (Math.random() < 0.55) {
        const card = life.drawEvent(st, 'map');
        handleCard(card);
      }
      for (const v of [l.year, l.span, l.lingshi, l.wu, l.karma, l.swordIntent, l.duel.runs]) {
        if (!Number.isFinite(v)) { rec.errors.push(`nonfinite:${v}`); break; }
      }
    }
    rec.endYear = l.year;
    rec.duel = { ...l.duel };
    rec.state = st;
    return rec;
  });
}

function partFirstLife() {
  section('Ⅵ. 首世自然模拟（只用 G-01 年度行动 + drawEvent）');
  const seeds = [9001, 9138, 9275, 9412, 9549];
  const rows = seeds.map(simulateFirstLife);
  for (const r of rows) {
    ok(`Ⅵ 首世 seed ${r.seed} 自然遇到 ≥2 次斗法`, r.duels >= 2, `${r.duels} 场 · 对手 ${[...r.opponents].join('、') || '—'} · 年岁 ${r.years.join(',')} · 结局 ${JSON.stringify(r.outcomes)}`);
    ok(`Ⅵ 首世 seed ${r.seed} 无异常`, r.errors.length === 0, r.errors.join(';') || 'clean');
  }
  const minDuels = Math.min(...rows.map((r) => r.duels));
  const avgRounds = rows.flatMap((r) => r.rounds);
  const avg = avgRounds.reduce((a, b) => a + b, 0) / Math.max(1, avgRounds.length);
  ok('Ⅵ-1 五个种子都 ≥2 场', minDuels >= 2, `最少 ${minDuels} 场`);
  ok('Ⅵ-2 单场回合数在 1–5', avgRounds.every((x) => x >= 1 && x <= 5), `均 ${avg.toFixed(1)} 回合（${avgRounds.length} 场）`);
  const totalWins = rows.reduce((a, r) => a + (r.outcomes.win || 0), 0);
  const totalLoss = rows.reduce((a, r) => a + (r.outcomes.lose || 0), 0);
  ok('Ⅵ-3 首世斗法有胜有负或能收场', totalWins + totalLoss + rows.reduce((a, r) => a + (r.outcomes.flee || 0), 0) > 0,
    `胜${totalWins} 负${totalLoss}`);
  const kinds = new Set(rows.flatMap((r) => [...r.opponents]));
  ok('Ⅵ-4 首世见过的对手种类 ≥2', kinds.size >= 2, [...kinds].join('、'));
}

/* ============================ Ⅶ. 斗法 2.0 ============================ */
function partV2Engine() {
  section('Ⅶ. 斗法 2.0：3 回合 × 每回合 2 选 1（攻/守/术）');
  const baseDuel = () => createDuelV2(mockProfile(), dummyFoe({ hp: 200, atk: 8, pattern: ['strike', 'guard', 'heavy', 'feint'] }), {});
  {
    const d = baseDuel();
    eq('Ⅶ-1 2.0 回合上限 3', d.maxRounds, 3);
    ok('Ⅶ-2 2.0 标记与旧版可区分', d.v === 2 && !d.v1, `v=${d.v}`);
    eq('Ⅶ-3 2.0 开局第 1 回合', d.round, 1);
    eq('Ⅶ-4 2.0 开局意图取套路第一式', d.foe.intent.type, 'strike');
    eq('Ⅶ-5 2.0 常量回合数 3', DUEL_V2_ROUNDS, 3);
    eq('Ⅶ-6 2.0 三式齐备', Object.keys(DUEL_V2_ACTIONS).sort(), ['attack', 'guard', 'skill']);
    eq('Ⅶ-7 2.0 每回合固定二选一', DUEL_V2_OFFERS.map((x) => x.length), [2, 2, 2]);
    eq('Ⅶ-8 2.0 三回合覆盖攻/守/术', [...new Set(DUEL_V2_OFFERS.flat())].sort(), ['attack', 'guard', 'skill']);
    const seenIds = [];
    let allTwo = true;
    for (let r = 1; r <= 3; r++) {
      const d2 = baseDuel();
      d2.round = r;
      d2.foe.intent = { type: ['strike', 'guard', 'heavy'][r - 1] };
      const acts = duelV2Actions(d2);
      if (acts.length !== 2 || new Set(acts.map((a) => a.id)).size !== 2) allTwo = false;
      seenIds.push(...acts.map((a) => a.id));
      ok(`Ⅶ-9.${r} 第 ${r} 回合恰好 2 个不同选项`, acts.length === 2 && new Set(acts.map((a) => a.id)).size === 2, acts.map((a) => a.id).join('/'));
    }
    ok('Ⅶ-10 2.0 每回合都是两选一', allTwo && seenIds.length === 6);
    ok('Ⅶ-11 2.0 选项全在攻/守/术内', seenIds.every((id) => !!DUEL_V2_ACTIONS[id]), [...new Set(seenIds)].join(','));
    const iv = duelV2IntentView(d);
    ok('Ⅶ-12 2.0 明示敌方意图（名/提示/拆招）',
      !!iv.name && !!iv.hint && !!iv.counterName && !!iv.counterHint && iv.counterAction === 'guard',
      `${iv.name} · ${iv.counterHint}`);
    ok('Ⅶ-13 2.0 意图带预计伤害', Number.isFinite(iv.power) && iv.power >= 0, iv.power);
  }
  {
    const d = baseDuel();
    const intents = [d.foe.intent.type];
    d.round = 2; d.foe.intent = { type: d.foe.pattern[1] }; intents.push(d.foe.intent.type);
    d.round = 3; d.foe.intent = { type: d.foe.pattern[2] }; intents.push(d.foe.intent.type);
    eq('Ⅶ-14 2.0 三回合意图按套路推进', intents, ['strike', 'guard', 'heavy']);
  }
  /* 拆招：攻克蓄势 / 汲血，守克出招 / 重击，术克守势 / 虚招 */
  {
    const d = createDuelV2(mockProfile(), dummyFoe({ hp: 200, atk: 10, pattern: ['charge'] }), {});
    const r = duelV2Choose(d, 'attack', prng(3));
    ok('Ⅶ-15 攻克蓄势：判为拆招', r.ok && r.counter === true);
    ok('Ⅶ-16 攻克蓄势：打断蓄势', d.foe.charged === false && d.foe.momentum === 0, `charged=${d.foe.charged} mom=${d.foe.momentum}`);
    ok('Ⅶ-17 攻克蓄势：照常伤敌', d.foe.hp < 200, `hp=${d.foe.hp}`);
  }
  {
    const d1 = createDuelV2(mockProfile({ hp: 120, hpMax: 120 }), dummyFoe({ hp: 500, atk: 10, pattern: ['heavy'] }), {});
    const d2 = createDuelV2(mockProfile({ hp: 120, hpMax: 120 }), dummyFoe({ hp: 500, atk: 10, pattern: ['heavy'] }), {});
    const r1 = duelV2Choose(d1, 'guard', prng(9));
    duelV2Choose(d2, 'attack', prng(9));
    ok('Ⅶ-18 守克重击：判为拆招', r1.ok && r1.counter === true);
    ok('Ⅶ-19 守克重击：比硬吃更省血', (120 - d1.player.hp) < (120 - d2.player.hp), `守掉${120 - d1.player.hp} / 攻掉${120 - d2.player.hp}`);
    ok('Ⅶ-20 守克重击：顺手反击', d1.foe.hp < d1.foe.hpMax, `foe=${d1.foe.hp}/${d1.foe.hpMax}`);
    ok('Ⅶ-21 守克重击：护体先挡', d1.player.shield >= 0 && d1.player.hp > 0, `hp=${d1.player.hp} shield=${d1.player.shield}`);
  }
  {
    const d = createDuelV2(mockProfile({ element: 'metal' }), dummyFoe({ hp: 200, atk: 1, pattern: ['guard'] }), {});
    d.round = 2;
    d.foe.intent = { type: 'guard' };
    const r = duelV2Choose(d, 'skill', prng(4));
    ok('Ⅶ-22 术克守势：判为拆招', r.ok && r.counter === true);
    ok('Ⅶ-23 术克守势：照常伤敌', d.foe.hp < 200, `hp=${d.foe.hp}`);
    ok('Ⅶ-24 术克守势：对方没能再护体', d.foe.shield === 0, d.foe.shield);
  }
  {
    const d = createDuelV2(mockProfile(), dummyFoe({ hp: 200, atk: 10, pattern: ['feint'] }), {});
    d.round = 2;
    d.foe.intent = { type: 'feint' };
    const r = duelV2Choose(d, 'skill', prng(5));
    ok('Ⅶ-25 术克虚招：判为拆招', r.ok && r.counter === true);
    ok('Ⅶ-26 术克虚招：势不被削', d.player.momentum === 5, d.player.momentum);
  }
  {
    const d = createDuelV2(mockProfile(), dummyFoe({ hp: 200, atk: 10, pattern: ['drain'] }), {});
    const r = duelV2Choose(d, 'attack', prng(6));
    ok('Ⅶ-27 攻克汲血：判为拆招', r.ok && r.counter === true);
    ok('Ⅶ-28 攻克汲血：对方没回上气', d.foe.hp < 200, `foe=${d.foe.hp}`);
  }
  /* 五行术法各有其效 */
  {
    const cases = [
      ['metal', '庚金剑诀', 'pierce'],
      ['wood', '青木回春', 'heal'],
      ['water', '玄水护身', 'shield'],
      ['fire', '离火灼心', 'burn'],
      ['earth', '厚土镇岳', 'guard'],
    ];
    for (const [elem, name, kind] of cases) {
      ok(`Ⅶ-29.${elem} 五行术式定义`, DUEL_V2_SKILLS[elem] && DUEL_V2_SKILLS[elem].name === name && DUEL_V2_SKILLS[elem].kind === kind);
    }
    const mk = (elem, extra = {}) => {
      const d = createDuelV2(mockProfile({ element: elem, ...extra }), dummyFoe({ hp: 200, atk: 1, pattern: ['strike'] }), {});
      d.round = 2;
      d.foe.intent = { type: 'strike' };
      return d;
    };
    {
      const d = mk('metal');
      d.foe.shield = 12;
      duelV2Choose(d, 'skill', prng(7));
      ok('Ⅶ-30 金术破护体', d.foe.shield === 12 && d.foe.hp < 200, `shield=${d.foe.shield} hp=${d.foe.hp}`);
    }
    {
      const d = mk('wood', { hp: 40, hpMax: 120 });
      duelV2Choose(d, 'skill', prng(7));
      ok('Ⅶ-31 木术回气血', d.player.hp > 40, d.player.hp);
    }
    {
      const d = mk('water');
      duelV2Choose(d, 'skill', prng(7));
      ok('Ⅶ-32 水术凝护体', d.player.shield > 0, d.player.shield);
    }
    {
      const d = mk('fire');
      duelV2Choose(d, 'skill', prng(7));
      ok('Ⅶ-33 火术留灼烧', !!d.foe.burn && d.foe.burn.turns >= 1, d.foe.burn && d.foe.burn.turns);
    }
    {
      const d = mk('earth');
      duelV2Choose(d, 'skill', prng(7));
      ok('Ⅶ-34 土术厚护体', d.player.shield > 0, d.player.shield);
    }
  }
  /* 3 回合定胜负 / 边界 */
  {
    const d = createDuelV2(mockProfile({ hp: 9999, hpMax: 9999 }), dummyFoe({ hp: 9999, atk: 1, pattern: ['strike'] }), {});
    let rounds = 0;
    while (!d.over && rounds < 6) {
      const acts = duelV2Actions(d);
      duelV2Choose(d, acts[0].id, prng(rounds + 11));
      rounds += 1;
    }
    ok('Ⅶ-35 2.0 三回合封顶必分胜负', d.over === 'win' || d.over === 'lose', `${d.over} after ${rounds}`);
    ok('Ⅶ-36 2.0 不超过 3 回合', rounds <= 3, `rounds=${rounds}`);
    ok('Ⅶ-37 2.0 收场记结束回合', d.endedRound >= 1 && d.endedRound <= 3, d.endedRound);
  }
  {
    const d = baseDuel();
    d.foe.hp = 1;
    const r = duelV2Choose(d, 'attack', prng(4));
    ok('Ⅶ-38 2.0 打空敌气血判胜', r.ok && r.finished && d.over === 'win', d.over);
  }
  {
    const d = createDuelV2(mockProfile({ hp: 1, hpMax: 1 }), dummyFoe({ hp: 9999, atk: 999, pattern: ['strike'] }), {});
    const r = duelV2Choose(d, 'attack', prng(4));
    ok('Ⅶ-39 2.0 自己气血见底判负', r.ok && r.finished && d.over === 'lose', d.over);
  }
  {
    const d = baseDuel();
    const r = duelV2Choose(d, 'skill', prng(4));
    ok('Ⅶ-40 2.0 未提供的招式被拒', r.ok === false && /二选一/.test(r.error || ''), r.error);
    ok('Ⅶ-41 2.0 被拒后仍留场', !d.over && d.round === 1);
  }
  {
    const d = baseDuel();
    const r = duelV2Choose(d, 'retreat', () => 0);
    ok('Ⅶ-42 2.0 退场仍可用', r.ok && r.finished && d.over === 'flee', d.over);
    const d2 = baseDuel();
    const r2 = duelV2Choose(d2, 'retreat', () => 0.999);
    ok('Ⅶ-43 2.0 退失败仍留在场', r2.ok && !r2.finished && !d2.over, d2.over);
  }
  {
    const d = createDuelV2(mockProfile({ charm: 0, pill: 0 }), dummyFoe({ hp: 200, atk: 1, pattern: ['strike'] }), {});
    let allAvail = true;
    for (let r = 1; r <= 3; r++) {
      d.round = r;
      const acts = duelV2Actions(d);
      if (acts.length !== 2 || acts.some((a) => !a.available || a.count != null)) allAvail = false;
    }
    ok('Ⅶ-44 2.0 无符无丹也永远两式可选（保底）', allAvail);
  }
  {
    const play = (seed) => {
      const d = createDuelV2(mockProfile(), DUEL_BY_ID.inner_demon, {});
      const rng = prng(seed);
      let n = 0;
      while (!d.over && n < 8) {
        const acts = duelV2Actions(d);
        duelV2Choose(d, acts[n % acts.length].id, rng);
        n += 1;
      }
      return { over: d.over, hp: d.player.hp, foe: d.foe.hp, round: d.round, log: d.log.length };
    };
    const a = play(77);
    const b = play(77);
    eq('Ⅶ-45 2.0 同种子同结果', a, b);
    ok('Ⅶ-46 2.0 一局能收场', !!a.over, a.over);
  }
  {
    const prof = mockProfile({ dao: 60, swordIntent: 6, purity: 64, hp: 126, hpMax: 126, charm: 1, pill: 1 });
    let allOk = true;
    let totalRounds = 0;
    const outcomes = { win: 0, lose: 0, flee: 0 };
    for (const def of DUEL_OPPONENTS) {
      const d = createDuelV2(prof, def, { trigger: def.kind });
      const rng = prng(def.id.length * 97 + 13);
      let n = 0;
      while (!d.over && n < 8) {
        const acts = duelV2Actions(d);
        const pick = acts.find((a) => a.counter) || acts[0];
        const r = duelV2Choose(d, pick.id, rng);
        if (!r.ok) { allOk = false; fail(`Ⅶ 对手 ${def.id} 出招被拒`, r.error); break; }
        n += 1;
      }
      if (!d.over) { allOk = false; fail(`Ⅶ 对手 ${def.id} 卡死`, `${n} 回合未收场`); }
      else {
        outcomes[d.over] = (outcomes[d.over] || 0) + 1;
        totalRounds += d.endedRound || d.round;
      }
      if (d.round > 4 || !Number.isFinite(d.player.hp) || !Number.isFinite(d.foe.hp)) {
        allOk = false; fail(`Ⅶ 对手 ${def.id} 有限性`, `${d.round}/${d.player.hp}/${d.foe.hp}`);
      }
    }
    ok('Ⅶ-47 2.0 十六对手三回合内全部收场', allOk, `均 ${(totalRounds / DUEL_OPPONENTS.length).toFixed(1)} 回合 · ${JSON.stringify(outcomes)}`);
    ok('Ⅶ-48 2.0 认真拆招大体能稳住', outcomes.win >= 8, JSON.stringify(outcomes));
    ok('Ⅶ-49 2.0 单场回合数 1–3', totalRounds / DUEL_OPPONENTS.length >= 1 && totalRounds / DUEL_OPPONENTS.length <= 3,
      (totalRounds / DUEL_OPPONENTS.length).toFixed(1));
  }
  {
    let randomBad = 0;
    let randomRounds = 0;
    const randomOutcomes = { win: 0, lose: 0, flee: 0 };
    for (let i = 0; i < 40; i++) {
      const def = DUEL_OPPONENTS[i % DUEL_OPPONENTS.length];
      const p = mockProfile({
        hp: 70 + (i * 7) % 60, hpMax: 120, dao: (i * 13) % 200, swordIntent: i % 25,
        rankIdx: i % 5, purity: (i * 11) % 100, element: ['metal', 'wood', 'water', 'fire', 'earth'][i % 5],
        charm: i % 3, pill: i % 2, qiyun: i % 7 === 0, jiangu: i % 5 === 0,
      });
      const d = createDuelV2(p, def, {});
      const rng = prng(1000 + i * 31);
      let n = 0;
      while (!d.over && n < 8) {
        const acts = duelV2Actions(d);
        const a = acts[Math.floor(rng() * acts.length)];
        const r = duelV2Choose(d, a.id, rng);
        if (!r.ok) randomBad += 1;
        n += 1;
      }
      randomRounds += d.endedRound || d.round;
      if (d.over) randomOutcomes[d.over] = (randomOutcomes[d.over] || 0) + 1;
      if (!d.over || !Number.isFinite(d.player.hp) || !Number.isFinite(d.foe.hp) || d.round > 4) randomBad += 1;
    }
    ok('Ⅶ-50 2.0 四十场随机无卡死 / 无 NaN', randomBad === 0, `均 ${(randomRounds / 40).toFixed(1)} 回合`);
    ok('Ⅶ-51 2.0 乱打会有输有赢', randomOutcomes.win > 0 && randomOutcomes.lose > 0, JSON.stringify(randomOutcomes));
  }
}

/* ============================ Ⅷ. 2.0 接线 ============================ */
function partV2Integration() {
  section('Ⅷ. 斗法 2.0 接线：模式 / 落账 / 首世 17–19 岁可遇');
  {
    const st = makeState(14);
    const dl = life.startDuel(st, 'sect_mate');
    ok('Ⅷ-1 默认仍是旧 5 回合六式（兼容既有 115）', dl.maxRounds === 5 && life.duelActions(dl).length === 6 && !dl.v,
      `maxRounds=${dl.maxRounds} acts=${life.duelActions(dl).length}`);
    const dv = life.startDuel(st, 'sect_mate', { mode: 'v2' });
    ok('Ⅷ-2 mode=v2 开三回合二选一', dv.v === 2 && dv.maxRounds === 3 && life.duelActions(dv).length === 2,
      `maxRounds=${dv.maxRounds} acts=${life.duelActions(dv).length}`);
    ok('Ⅷ-3 2.0 意图视图走 v2', !!life.duelIntentView(dv).counterName, life.duelIntentView(dv).counterHint);
  }
  {
    const st = makeState(7);
    const l = life.ensure(st);
    l.lingshi = 0;
    l.swordIntent = 0;
    l.bag.pill = 0;
    l.bag.charm = 0;
    const d = life.startDuel(st, 'sect_mate', { mode: 'v2', profileOverrides: { hp: 80, hpMax: 120 } });
    d.foe.hp = 1;
    const r = life.duelStep(st, d, 'attack', { rng: prng(1) });
    ok('Ⅷ-4 2.0 打空收场', r.ok && r.finished && d.over === 'win', d.over);
    const res = life.duelSettleCard(st, d, { costYears: 1 });
    ok('Ⅷ-5 2.0 胜场奖励照旧', l.lingshi === 3 && l.swordIntent === 1 && st.merit >= 5 && l.duel.wins === 1 && l.battle.wins === 1,
      `灵石${l.lingshi} 剑意${l.swordIntent} 道行${st.merit}`);
    ok('Ⅷ-6 2.0 胜场清单可读', res.ok && res.bits.some((b) => /剑意/.test(b)), res.bits.join(' / '));
  }
  {
    const st = makeState(8);
    const l = life.ensure(st);
    l.lingshi = 7;
    l.swordIntent = 3;
    l.bag.herb = 2;
    l.ledger = [];
    l.wounds = [];
    l.year = 30;
    l.span = 80;
    const d = life.startDuel(st, 'grudge_avenger', { mode: 'v2' });
    d.player.hp = 1;
    d.player.hpMax = 1;
    d.player.shield = 0;
    d.foe.hp = 9999;
    d.foe.hpMax = 9999;
    d.foe.atk = 999;
    d.foe.pattern = ['heavy'];
    d.foe.intent = { type: 'heavy' };
    const r = life.duelStep(st, d, 'attack', { rng: prng(2) });
    ok('Ⅷ-7 2.0 负场收场', r.ok && r.finished && d.over === 'lose', d.over);
    const y0 = l.year;
    life.duelSettleCard(st, d, {});
    ok('Ⅷ-8 2.0 负场落旧伤 / 折寿 / 挂账', l.wounds.length >= 1 && l.year > y0 && l.ledger.length === 1 && l.ledger[0].kind === 'grudge',
      `伤${l.wounds.length} 年${y0}→${l.year} 账${l.ledger.length}`);
    ok('Ⅷ-9 2.0 失败不清空已有进度', l.lingshi === 7 && l.swordIntent === 3 && l.bag.herb === 2 && l.duel.losses === 1,
      `灵石${l.lingshi} 剑意${l.swordIntent} 草${l.bag.herb}`);
  }
  {
    const mk = (year) => {
      const st = makeState(21);
      life.ensure(st).year = year;
      return st;
    };
    eq('Ⅷ-10 2.0 十六岁不触发', life.duelOfferForAction(mk(16), 'travel', 'wander', { mode: 'v2' }), null);
    const off17 = life.duelOfferForAction(mk(17), 'travel', 'wander', { mode: 'v2' });
    ok('Ⅷ-11 2.0 十七岁可遇', !!off17 && off17.mode === 'v2' && !!off17.opponentId, off17 && `${off17.trigger}/${off17.opponentId}`);
    const off18 = life.duelOfferForAction(mk(18), 'rest', 'sleep', { mode: 'v2' });
    const off19 = life.duelOfferForAction(mk(19), 'rest', 'sleep', { mode: 'v2' });
    ok('Ⅷ-12 2.0 十八、十九岁可遇', !!off18 && !!off19, `${off18 && off18.trigger}/${off19 && off19.trigger}`);
    eq('Ⅷ-13 旧口径十八岁仍不触发（默认路径不变）', life.duelOfferForAction(mk(18), 'travel', 'wander'), null);
  }
  {
    const st = makeState(31);
    const l = life.ensure(st);
    l.year = 16;
    const r = life.resolveAction(st, 'rest', 'sleep', { mode: 'v2' });
    ok('Ⅷ-14 2.0 首次年度行动十七岁自然遇到', r.ok && !!r.duel && l.year === 17 && r.duel.mode === 'v2',
      `year=${l.year} duel=${r.duel && r.duel.opponentId}`);
  }
  {
    const seeds = [9001, 9138, 9275, 9412, 9549];
    for (const seed of seeds) {
      const r = simulateFirstLifeV2(seed);
      const annualFirst = r.annualYears.filter((y) => y >= 17 && y <= 19);
      ok(`Ⅷ 2.0 首世 seed ${seed} 17–19 岁遇到斗法`, annualFirst.length >= 1,
        `年岁 ${r.annualYears.join(',')} · ${r.duels} 场 · 对手 ${[...r.opponents].join('、')}`);
      ok(`Ⅷ 2.0 首世 seed ${seed} 无异常`, r.errors.length === 0, r.errors.join(';') || 'clean');
    }
    const rows = seeds.map(simulateFirstLifeV2);
    const minDuels = Math.min(...rows.map((r) => r.duels));
    const allRounds = rows.flatMap((r) => r.rounds);
    const avg = allRounds.reduce((a, b) => a + b, 0) / Math.max(1, allRounds.length);
    ok('Ⅷ-15 2.0 首世五个种子都 ≥2 场', minDuels >= 2, `最少 ${minDuels} 场`);
    ok('Ⅷ-16 2.0 首世单场回合数 1–3', allRounds.every((x) => x >= 1 && x <= 3), `均 ${avg.toFixed(1)} 回合（${allRounds.length} 场）`);
    ok('Ⅷ-17 2.0 首世能收场', allRounds.length > 0 && rows.every((r) => r.errors.length === 0));
  }
}

function simulateFirstLifeV2(seed) {
  return withSeed(seed, () => {
    const st = makeState(seed);
    const l = life.ensure(st);
    l.hpYear = l.year;
    const rec = { seed, duels: 0, offers: 0, outcomes: { win: 0, lose: 0, flee: 0 }, opponents: new Set(), rounds: [], annualYears: [], errors: [] };
    const playDuel = (key, opts) => {
      const d = life.startDuel(st, key, { ...(opts || {}), mode: 'v2' });
      let guard = 0;
      while (!d.over && guard < 8) {
        const acts = life.duelActions(d).filter((a) => a.available);
        const pick = acts.find((a) => a.counter) || acts[0];
        const r = life.duelStep(st, d, pick.id);
        if (!r.ok) rec.errors.push(`step:${r.error}`);
        guard += 1;
      }
      if (!d.over) rec.errors.push('duel stuck');
      life.duelSettleCard(st, d, { embedded: !!opts.embedded, trigger: d.trigger });
      const hpAfter = Math.max(1, Math.min(vitals.hpMax(st), Math.round(d.player.hp)));
      const beforeHp = l.hp == null ? hpAfter : l.hp;
      if (hpAfter > beforeHp) vitals.heal(st, hpAfter - beforeHp);
      else if (hpAfter < beforeHp) vitals.hurt(st, beforeHp - hpAfter, '斗法');
      l.hpYear = l.year;
      rec.duels += 1;
      rec.opponents.add(d.foe.id);
      rec.rounds.push(d.endedRound || d.round);
      if (d.over) rec.outcomes[d.over] = (rec.outcomes[d.over] || 0) + 1;
      return { d };
    };
    const handleCard = (card) => {
      if (!card) return;
      const opts = (card.opts || []).filter((o) => !o.cond || o.cond(st));
      if (!opts.length) return;
      const opt = opts[Math.floor(Math.random() * opts.length)];
      if (opt.duel) {
        rec.offers += 1;
        const dr = playDuel('legacy', { legacyFoe: opt.duel.foe, embedded: true, trigger: 'event' });
        const out = dr.d.outcome || 'flee';
        const br = opt.duel[out] || opt.duel.flee || {};
        if (br.fx) br.fx(st);
      } else {
        life.applyOption(st, opt, card);
      }
      life.takeSpent();
    };
    let guard = 0;
    while (!life.isDead(st) && l.year < l.span && guard < 240) {
      guard += 1;
      vitals.hpOf(st);
      const actions = [...life.ANNUAL_ACTION_ORDER];
      const actionId = actions[Math.floor(Math.random() * actions.length)];
      const opts = life.actionOptions(st, actionId).filter((o) => !o.entry);
      if (!opts.length) continue;
      const opt = opts[Math.floor(Math.random() * opts.length)];
      const res = life.resolveAction(st, actionId, opt.id, { mode: 'v2' });
      if (res.ok && res.duel) {
        rec.offers += 1;
        rec.annualYears.push(l.year);
        playDuel(res.duel.opponentId, { trigger: res.duel.trigger, embedded: false });
      }
      if (res.ok && res.eventPool) {
        life.takeSpent();
        handleCard(life.drawEvent(st, 'map'));
      } else if (res.ok) {
        life.takeSpent();
      }
      if (Math.random() < 0.55) handleCard(life.drawEvent(st, 'map'));
    }
    rec.endYear = l.year;
    rec.state = st;
    return rec;
  });
}

/* ============================ 跑 ============================ */
partStructure();
partEngine();
partOpponents();
partLife();
partTriggers();
partFirstLife();
partV2Engine();
partV2Integration();

console.log(`\n===== ${passN} PASS / ${failN} FAIL =====`);
if (failN) {
  console.log('FAILED:', fails.join('; '));
  process.exit(1);
}
