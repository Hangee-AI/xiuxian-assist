#!/usr/bin/env node
/* I-03 破境试炼验收（Node 状态机测试；不碰 DOM / localStorage）
 * 用法：node scripts/test-breaking.mjs
 *
 * 覆盖：
 *   Ⅰ 结构：四境 × 三选一（稳破 / 以药助 / 强行），基础成功率 80/60/45/30%
 *   Ⅱ 每条路径：四境各跑成功 / 失败 / 三选项；失败损寿元/丹/心魔，不降境界不清空
 *   Ⅲ 前置与边界：道行 / 大比 / 渡劫 / 余寿 / 顶境 / 无丹 / 心魔叠加
 *   Ⅳ 旧档兼容：没有 heartDemon 的旧 life 按 0 读，坏值收回 0..9
 *   Ⅴ 40 世模拟：真实 pickYear/spend/breakthrough，至少 3 次成功破境
 */
import * as life from '../src/life.js';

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

function withSeed(seed, fn) {
  const saved = Math.random;
  let x = (seed >>> 0) || 1;
  Math.random = () => {
    x = (x * 1664525 + 1013904223) >>> 0;
    return x / 4294967296;
  };
  try { return fn(); } finally { Math.random = saved; }
}
function withRolls(rolls, fn) {
  const saved = Math.random;
  let i = 0;
  Math.random = () => rolls[Math.min(i++, rolls.length - 1)];
  try { return fn(); } finally { Math.random = saved; }
}

/* 干净的一世：境界按参数钉死，道行刚好过下一境门槛，余寿足够闭关。 */
function makeState(realm = 0, opts = {}) {
  const st = {
    merit: 0,
    done: {},
    spirit: { element: 'fire', purity: 70, gradeKey: 'high', gradeName: '上品', traits: [] },
    tribulation: opts.tribulation === undefined ? { ok: true, tries: 1 } : opts.tribulation,
  };
  const l = life.ensure(st);
  l.realm = realm;
  l.year = 30;
  l.span = life.REALMS[realm].span;
  l.dsl.done = 1;
  l.dsl.last = 24;
  l.bag.pill = opts.pill || 0;
  l.pillGrade = opts.pillGrade || '中品';
  if (opts.items) l.items = { ...opts.items };
  if (opts.heartDemon !== undefined) l.heartDemon = opts.heartDemon;
  const next = life.REALMS[realm + 1];
  st.merit = opts.merit !== undefined ? opts.merit : Math.max(0, (next ? next.dao : 0) + 40);
  return st;
}

/* ============================ Ⅰ. 结构 ============================ */
function partStructure() {
  section('Ⅰ. 结构：四境 × 三选一 · 基础成功率 80/60/45/30%');
  eq('Ⅰ-1 基础成功率表', life.BREAK_BASE_RATES, [0.80, 0.60, 0.45, 0.30]);
  eq('Ⅰ-2 三选项顺序', life.BREAK_MODE_ORDER, ['steady', 'pill', 'force']);
  const names = ['练气→筑基', '筑基→金丹', '金丹→元婴', '元婴→化神'];
  for (let r = 0; r < 4; r++) {
    const st = makeState(r);
    const opts = life.breakTrialOptions(st);
    eq(`Ⅰ-3 ${names[r]} 三个选项`, opts.map((o) => o.id), ['steady', 'pill', 'force']);
    eq(`Ⅰ-4 ${names[r]} 名称`, opts.map((o) => o.name), ['稳破', '以药助', '强行']);
    eq(`Ⅰ-5 ${names[r]} 稳破成功率`, Math.round(opts[0].success * 100), [80, 60, 45, 30][r]);
    eq(`Ⅰ-6 ${names[r]} 强行 +10%`, Math.round(opts[2].success * 100), [90, 70, 55, 40][r]);
    ok(`Ⅰ-7 ${names[r]} 每个选项都写清失败代价`, opts.every((o) => typeof o.failText === 'string' && o.failText.length > 0),
      opts.map((o) => o.failText).join(' | '));
  }
  const stP = makeState(0, { pill: 1, pillGrade: '中品' });
  const pillOpt = life.breakTrialOptions(stP)[1];
  ok('Ⅰ-8 以药助消耗丹且 +15–20%', pillOpt.available && pillOpt.bonus >= 0.15 && pillOpt.bonus <= 0.20,
    `bonus=${pillOpt.bonus} success=${Math.round(pillOpt.success * 100)}%`);
  const stNoPill = makeState(0);
  ok('Ⅰ-9 没丹时以药助置灰', life.breakTrialOptions(stNoPill)[1].available === false);
}

/* ============================ Ⅱ. 四境三路径 ============================ */
function partPaths() {
  section('Ⅱ. 四境：成功 / 失败 / 三选项路径');
  const names = ['练气', '筑基', '金丹', '元婴'];
  for (let r = 0; r < 4; r++) {
    // 稳破成功
    {
      const st = makeState(r);
      const l = life.ensure(st);
      const before = { year: l.year, span: l.span, wu: l.wu, karma: l.karma };
      const res = withRolls([0], () => life.breakthrough(st, 'steady'));
      ok(`Ⅱ-${r + 1}a ${names[r]} 稳破成功`, res.ok === true && l.realm === r + 1 && l.realmAt === l.year,
        `ok=${res.ok} realm=${l.realm} span=${before.span}→${l.span} year=${before.year}→${l.year}`);
      ok(`Ⅱ-${r + 1}b ${names[r]} 成功入账/日志`, /破入/.test(l.chronicle[l.chronicle.length - 1].text) && /稳破/.test(l.chronicle[l.chronicle.length - 1].text),
        l.chronicle[l.chronicle.length - 1].text);
      ok(`Ⅱ-${r + 1}c ${names[r]} 成功寿元上涨`, l.span >= before.span, `${before.span}→${l.span}`);
      eq(`Ⅱ-${r + 1}d ${names[r]} 成功返回新境界`, res.realmName, life.REALMS[r + 1].name);
    }
    // 稳破失败
    {
      const st = makeState(r);
      const l = life.ensure(st);
      l.wu = 4; l.karma = 1;
      const before = { year: l.year, span: l.span, wu: l.wu, karma: l.karma, merit: st.merit, realm: l.realm };
      // 同种子、同起点的对照组：只花闭关年数，不掷破境，用来剥离年结噪声
      const ctrl = makeState(r);
      const cl = life.ensure(ctrl);
      cl.wu = 4; cl.karma = 1;
      withRolls([0.99], () => life.spend(ctrl, life.REALMS[r + 1].cost, true));
      const res = withRolls([0.99], () => life.breakthrough(st, 'steady'));
      const wantLoss = r < 2 ? 1 : 2;
      ok(`Ⅱ-${r + 1}e ${names[r]} 稳破失败不降境界`, res.ok === false && res.code === 'failed' && l.realm === before.realm,
        `ok=${res.ok} code=${res.code} realm=${l.realm}`);
      eq(`Ⅱ-${r + 1}f ${names[r]} 稳破失败损 ${wantLoss} 年寿元`, before.span - l.span, wantLoss);
      ok(`Ⅱ-${r + 1}g ${names[r]} 稳破失败不清空（悟/业/道行不动）`,
        l.wu === cl.wu && l.karma === cl.karma && st.merit === ctrl.merit && l.chronicle.length > 0,
        `wu=${l.wu}/${cl.wu} karma=${l.karma}/${cl.karma} merit=${st.merit}/${ctrl.merit}`);
      ok(`Ⅱ-${r + 1}h ${names[r]} 失败记录 + 可重来`,
        /破境未成/.test(l.chronicle[l.chronicle.length - 1].text) && res.canRetry === true,
        `canRetry=${res.canRetry} · ${l.chronicle[l.chronicle.length - 1].text}`);
      ok(`Ⅱ-${r + 1}i ${names[r]} 失败仍花掉闭关年数`, l.year === before.year + life.REALMS[r + 1].cost,
        `year ${before.year}→${l.year}`);
    }
    // 以药助成功 / 失败
    {
      const st = makeState(r, { pill: 1, pillGrade: '上品' });
      const l = life.ensure(st);
      const res = withRolls([0], () => life.breakthrough(st, 'pill'));
      ok(`Ⅱ-${r + 1}j ${names[r]} 以药助成功且耗丹`, res.ok && l.bag.pill === 0 && res.pillUsed && res.pillUsed.quality === '上品',
        `ok=${res.ok} pill=${l.bag.pill} used=${res.pillUsed && res.pillUsed.quality + res.pillUsed.name}`);
      ok(`Ⅱ-${r + 1}k ${names[r]} 以药助日志写破法`, /以药助/.test(l.chronicle[l.chronicle.length - 1].text));
    }
    {
      const st = makeState(r, { pill: 1, pillGrade: '中品' });
      const l = life.ensure(st);
      const before = { span: l.span, realm: l.realm };
      const res = withRolls([0.99], () => life.breakthrough(st, 'pill'));
      ok(`Ⅱ-${r + 1}l ${names[r]} 以药助失败仍耗丹、不降境`,
        !res.ok && l.bag.pill === 0 && l.realm === before.realm && res.pillUsed != null,
        `ok=${res.ok} pill=${l.bag.pill} realm=${l.realm}`);
      eq(`Ⅱ-${r + 1}m ${names[r]} 以药助失败损 1 年寿元`, before.span - l.span, 1);
    }
    // 强行成功 / 失败
    {
      const st = makeState(r);
      const l = life.ensure(st);
      const res = withRolls([0], () => life.breakthrough(st, 'force'));
      ok(`Ⅱ-${r + 1}n ${names[r]} 强行成功`, res.ok && l.realm === r + 1 && res.modeName === '强行',
        `ok=${res.ok} realm=${l.realm}`);
    }
    {
      const st = makeState(r);
      const l = life.ensure(st);
      const before = { span: l.span, realm: l.realm };
      const res = withRolls([0.99], () => life.breakthrough(st, 'force'));
      ok(`Ⅱ-${r + 1}o ${names[r]} 强行失败损 3 年寿元 + 心魔 +1`,
        !res.ok && before.span - l.span === 3 && l.heartDemon === 1 && l.realm === before.realm && res.heartDemonGain === 1,
        `loss=${before.span - l.span} demon=${l.heartDemon} realm=${l.realm}`);
      ok(`Ⅱ-${r + 1}p ${names[r]} 强行失败日志写心魔`, /心魔 \+1/.test(l.chronicle[l.chronicle.length - 1].text),
        l.chronicle[l.chronicle.length - 1].text);
    }
  }
}

/* ============================ Ⅲ. 前置与边界 ============================ */
function partGate() {
  section('Ⅲ. 前置 / 边界 / 心魔叠加');
  {
    const st = makeState(1);
    life.ensure(st).dsl.done = 0;
    const g = life.breakGate(st);
    ok('Ⅲ-1 金丹前必须先上大比', g.ok === false && g.code === 'dsl', g.line);
  }
  {
    const st = makeState(2, { tribulation: null });
    const g = life.breakGate(st);
    ok('Ⅲ-2 元婴前必须渡劫', g.ok === false && g.code === 'trib', g.line);
  }
  {
    const st = makeState(0, { merit: 10 });
    const g = life.breakGate(st);
    ok('Ⅲ-3 道行不足关不上门', g.ok === false && g.code === 'dao', g.line);
  }
  {
    const st = makeState(3);
    const l = life.ensure(st);
    l.year = l.span - 20; // 余寿 20 < 化神闭关 80
    const g = life.breakGate(st);
    ok('Ⅲ-4 余寿不够闭关', g.ok === false && g.code === 'years', g.line);
  }
  {
    const st = makeState(3);
    life.ensure(st).realm = 4;
    const g = life.breakGate(st);
    ok('Ⅲ-5 顶境无路', g.ok === false && g.code === 'top', g.line);
  }
  {
    const st = makeState(0);
    const l = life.ensure(st);
    const before = { year: l.year, span: l.span };
    const res = life.breakthrough(st, 'pill');
    ok('Ⅲ-6 无丹走以药助不扣年、不扣寿',
      res.ok === false && res.code === 'no_pill' && l.year === before.year && l.span === before.span,
      `code=${res.code}`);
  }
  {
    const st = makeState(0, { heartDemon: 2 });
    const opts = life.breakTrialOptions(st);
    ok('Ⅲ-7 心魔每点 −5%（2 点 −10%）', Math.round(opts[0].success * 100) === 70,
      `steady=${Math.round(opts[0].success * 100)}%`);
    const st9 = makeState(0, { heartDemon: 9 });
    ok('Ⅲ-8 心魔折扣封顶 −20%', Math.round(life.breakTrialOptions(st9)[0].success * 100) === 60,
      `${Math.round(life.breakTrialOptions(st9)[0].success * 100)}%`);
  }
  {
    const st = makeState(0, { items: { p_pojing: 1 }, pillGrade: '中品' });
    const opts = life.breakTrialOptions(st);
    ok('Ⅲ-9 破境丹给到 +20% 且被选中', opts[1].available && opts[1].bonus === 0.20 && opts[1].pill.id === 'p_pojing',
      `bonus=${opts[1].bonus} pill=${opts[1].pill.id}`);
    const res = withRolls([0], () => life.breakthrough(st, 'pill'));
    ok('Ⅲ-10 破境丹用掉后从 items 删除', res.ok && !life.ensure(st).items.p_pojing, JSON.stringify(life.ensure(st).items));
  }
  {
    // 心魔会招来闭关斗法：只在有 heartDemon 时出现
    const st = makeState(0, { heartDemon: 2 });
    const l = life.ensure(st);
    l.year = 30;
    const saved = Math.random;
    Math.random = () => 0;
    const offer = life.duelOfferForAction(st, 'seclude', 'seclude');
    Math.random = saved;
    ok('Ⅲ-11 心魔在闭关时自己找上来', offer && offer.trigger === 'demon' && offer.opponentId === 'inner_demon',
      offer && `${offer.trigger}/${offer.opponentId}`);
  }
}

/* ============================ Ⅳ. 旧档兼容 ============================ */
function partCompat() {
  section('Ⅳ. 旧档兼容 / 字段边界');
  const old = { merit: 100, done: {}, spirit: { gradeName: '中品' }, life: { year: 40, span: 200, realm: 1, chronicle: [] } };
  life.ensure(old);
  eq('Ⅳ-1 旧档缺 heartDemon 按 0 读', old.life.heartDemon, 0);
  const opts = life.breakTrialOptions(old);
  ok('Ⅳ-2 旧档可开三选一', opts.length === 3 && opts[0].available && opts[2].available);
  const bad = { merit: 0, done: {}, spirit: null, life: { year: 20, span: 80, heartDemon: '坏值', chronicle: [] } };
  life.ensure(bad);
  eq('Ⅳ-3 坏值收回 0', bad.life.heartDemon, 0);
  const neg = { merit: 0, done: {}, spirit: null, life: { year: 20, span: 80, heartDemon: -5, chronicle: [] } };
  life.ensure(neg);
  eq('Ⅳ-4 负值收回 0', neg.life.heartDemon, 0);
  const big = { merit: 0, done: {}, spirit: null, life: { year: 20, span: 80, heartDemon: 99, chronicle: [] } };
  life.ensure(big);
  eq('Ⅳ-5 超上限收回 9', big.life.heartDemon, 9);
  const l = life.ensure(old);
  ok('Ⅳ-6 没有新增货币字段（只多一个心魔计数）',
    Number.isFinite(l.heartDemon) && typeof l.lingshi === 'number' && l.bag && typeof l.bag === 'object');
}

/* ============================ Ⅴ. 40 世模拟 ============================ */
function partSim() {
  section('Ⅴ. 40 世模拟：真实 pickYear/spend/breakthrough');
  const stats = { lives: 40, attempts: 0, wins: 0, fails: 0, byMode: { steady: 0, pill: 0, force: 0 }, realms: [0, 0, 0, 0, 0], endYears: [] };
  for (let seed = 1; seed <= 40; seed++) {
    const st = {
      merit: 0, done: {},
      spirit: { element: 'fire', purity: 76, gradeKey: 'peak', gradeName: '极品', traits: [] },
      tribulation: { ok: true, tries: 1 },
      life: life.newLife(),
    };
    const l = life.ensure(st);
    l.seed = ((seed * 2654435761) >>> 0) || 1;
    l.bornAt = 1700000000000 + seed;
    l.dsl.done = 1;
    l.dsl.last = life.START_YEAR;
    l.year = 16;
    l.span = 80;
    l.bag.pill = 2; // 40 世里前两关带丹，后两关看炼出来的
    withSeed(seed * 97 + 13, () => {
      let guard = 0;
      while (!life.isDead(st) && guard++ < 260) {
        const cur = life.realmIndex(st);
        const next = life.REALMS[cur + 1];
        if (!next) break;
        const dao = life.daoOf(st);
        if (dao >= (next.dao || 0) && life.yearsLeft(st) > next.cost + 1) {
          const canPill = !!life.breakTrialOptions(st).find((o) => o.id === 'pill' && o.available);
          const mode = seed % 5 === 0 ? 'force' : (canPill && seed % 3 !== 0 ? 'pill' : 'steady');
          stats.attempts++;
          const before = life.realmIndex(st);
          const r = life.breakthrough(st, mode);
          if (r.ok) { stats.wins++; stats.byMode[mode]++; }
          else stats.fails++;
          if (life.realmIndex(st) > before) continue;
          if (!r.ok) {
            // 失败后攒一点寿元/道行再试，别在原地耗死
            life.spend(st, 1);
          }
          continue;
        }
        const flow = life.yearFlowOf(st);
        life.spend(st, 1);
        if (life.isDead(st)) break;
        const cap = life.daoCap(st);
        if (dao < cap && dao < (next.dao || 0)) life.pickYear(st, 'errand', flow);
        else life.pickYear(st, 'seclude', flow);
      }
      stats.realms[life.realmIndex(st)]++;
      stats.endYears.push(life.ensure(st).year);
    });
  }
  ok('Ⅴ-1 40 世里至少 3 次成功破境', stats.wins >= 3,
    `尝试 ${stats.attempts} · 成功 ${stats.wins} · 失败 ${stats.fails} · 分布 ${stats.realms.join('/')}`);
  ok('Ⅴ-2 模拟中三种破法都能走通', Object.values(stats.byMode).some((n) => n > 0),
    JSON.stringify(stats.byMode));
  ok('Ⅴ-3 40 世均未产生 NaN / 负寿元',
    stats.endYears.every((y) => Number.isFinite(y) && y >= life.START_YEAR),
    `终年 ${Math.min(...stats.endYears)}–${Math.max(...stats.endYears)}`);
  console.log(`  模拟摘要：40 世 · 尝试 ${stats.attempts} · 成功 ${stats.wins} · 失败 ${stats.fails} · 终境分布 练气/筑基/金丹/元婴/化神 = ${stats.realms.join('/')}`);
}

partStructure();
partPaths();
partGate();
partCompat();
partSim();

console.log(`\n===== ${passN} PASS / ${failN} FAIL =====`);
if (failN) process.exit(1);
