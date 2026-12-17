#!/usr/bin/env node
/* I-04 心魔三问验收（Node 状态机测试；不碰 DOM / localStorage）
 * 用法：node scripts/test-heartdemon.mjs
 *
 * 覆盖：
 *   Ⅰ 结构：3 个落点（破境前 / 大限前 / 离山前）、12 组题池、每题 3 选 1
 *   Ⅱ 三问 × 三种结果：答对减心魔但有折损；答错加心魔或折损；另一答换别的代价与收益
 *   Ⅲ 具体事：谁死了 / 欠了谁 / 哪年没回家，全部咬住这一世的年份、人名、数目
 *   Ⅳ 边界：可跳过、不阻塞；不一键清 0；旧档无 heartDemon 按 0 读不崩；−5%/点不变
 *   Ⅴ 40 世模拟：三问出现率 ≥60%/世，答完入账一行，无 NaN / 负值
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

/* 干净的一世：带足锚点，方便三问都问出具体事。 */
function makeState(opts = {}) {
  const st = {
    merit: opts.merit !== undefined ? opts.merit : 0,
    done: {},
    spirit: { element: 'fire', purity: 70, gradeKey: 'high', gradeName: '上品', traits: [] },
  };
  const l = life.ensure(st);
  l.year = opts.year !== undefined ? opts.year : 30;
  l.span = opts.span !== undefined ? opts.span : 120;
  l.seed = opts.seed !== undefined ? opts.seed : 7;
  l.bornAt = opts.bornAt !== undefined ? opts.bornAt : 1700000000000;
  l.wu = opts.wu !== undefined ? opts.wu : 5;
  l.karma = opts.karma !== undefined ? opts.karma : 2;
  l.lingshi = opts.lingshi !== undefined ? opts.lingshi : 12;
  l.heartDemon = opts.heartDemon !== undefined ? opts.heartDemon : 3;
  l.world = { ...(opts.world || {}) };
  l.flags = { ...(opts.flags || {}) };
  if (opts.disciple) l.disciple = opts.disciple;
  if (opts.loan) l.loan = opts.loan;
  if (opts.rival) l.rival = { ...l.rival, ...opts.rival };
  if (opts.ledger) {
    for (const row of opts.ledger) life.ledgerAdd(st, row);
  }
  if (opts.ledgerLost) Object.assign(l.ledgerLost, opts.ledgerLost);
  if (opts.chronicle) for (const c of opts.chronicle) l.chronicle.push(c);
  if (opts.secludeCount) l.secludeCount = opts.secludeCount;
  if (opts.mind) l.mind = opts.mind;
  return st;
}

/* ============================ Ⅰ. 结构 ============================ */
function partStructure() {
  section('Ⅰ. 结构：3 落点 × 12 组题池 × 3 选 1');
  eq('Ⅰ-1 三个落点', life.HEART_POINTS, ['break', 'death', 'leave']);
  eq('Ⅰ-2 落点名称', life.HEART_POINT_NAMES, { break: '破境前', death: '大限前', leave: '离山前' });
  for (const p of life.HEART_POINTS) {
    const st = makeState({ seed: 3 });
    const q = life.heartDemonQuestion(st, p);
    ok(`Ⅰ-3 ${life.HEART_POINT_NAMES[p]} 出题`, !!q && q.point === p && q.pointName === life.HEART_POINT_NAMES[p],
      q && `${q.qid} · ${q.q}`);
    eq(`Ⅰ-4 ${life.HEART_POINT_NAMES[p]} 三选一`, q && q.opts.map((o) => o.id), ['a', 'b', 'c']);
    ok(`Ⅰ-5 ${life.HEART_POINT_NAMES[p]} 每项都有代价与收益`,
      q && q.opts.every((o) => o.gain && o.cost && o.effectText && o.t && o.res),
      q && q.opts.map((o) => o.effectText).join(' | '));
    const right = q && q.opts.filter((o) => o.verdict === 'right');
    const wrong = q && q.opts.filter((o) => o.verdict === 'wrong');
    const other = q && q.opts.filter((o) => o.verdict === 'other');
    ok(`Ⅰ-6 ${life.HEART_POINT_NAMES[p]} 恰有一项答对（心魔 −1）`,
      right && right.length === 1 && right[0].delta.heartDemon === -1,
      right && JSON.stringify(right[0].delta));
    ok(`Ⅰ-7 ${life.HEART_POINT_NAMES[p]} 恰有一项答错（加心魔或折损）`,
      wrong && wrong.length === 1 && (
        (wrong[0].delta.heartDemon || 0) > 0 || (wrong[0].delta.span || 0) < 0 ||
        (wrong[0].delta.wu || 0) < 0 || (wrong[0].delta.karma || 0) > 0
      ), wrong && JSON.stringify(wrong[0].delta));
    ok(`Ⅰ-8 ${life.HEART_POINT_NAMES[p]} 恰有一项另一答`, other && other.length === 1);
    ok(`Ⅰ-9 ${life.HEART_POINT_NAMES[p]} 没有任何一项一次减超过 1 点心魔`,
      q && q.opts.every((o) => (o.delta.heartDemon || 0) >= -1),
      q && q.opts.map((o) => o.delta.heartDemon || 0).join('/'));
  }
  // 12 组题池：换锚点与种子，能摇出 ≥8 组不同题目
  const qids = new Set();
  const variants = [
    { world: { laozu_dead: 1, zhao_leave: 1, chen_new: 1 }, flags: { q2_home_ignore: 1 } },
    { ledger: [{ id: 'lg_t1', kind: 'pact', name: '陈执事', amount: 2, due: 36, note: '答应替他看炉' }] },
    { ledgerLost: { lg_t2: { year: 28, why: 'shelved', name: '赵阈', note: '欠他一次', kind: 'favor' } } },
    { mind: [{ id: 'newbie_start', got: 16, due: 24 }] },
    { disciple: { id: 'd1', name: '阿拾', at: 22, stage: 1, stageNames: ['才刚入门', '能握稳剑'], alive: true } },
    { chronicle: [{ year: 24, kind: 'evil', text: '有人上门讨旧账。你说不认。' }, { year: 26, kind: 'omen', text: '第 26 年，破境未成（强行）。折了 3 年寿元，心魔 +1。' }, { year: 27, kind: 'deed', text: '你闭了 4 年关。出来的时候，外面的树高了。' }], secludeCount: 2 },
    { loan: { folk: 'f0', due: 35 }, rival: { dead: true, leftYear: 33, wins: 2 } },
  ];
  for (const v of variants) {
    for (let seed = 1; seed <= 24; seed++) {
      for (const p of life.HEART_POINTS) {
        const q = life.heartDemonQuestion(makeState({ ...v, seed }), p);
        if (q) qids.add(q.qid);
      }
    }
  }
  ok('Ⅰ-10 题池可摇出 ≥8 组不同题目', qids.size >= 8, `${qids.size} 组 · ${[...qids].join(' / ')}`);
  ok('Ⅰ-11 题池不超过 12 组', qids.size <= 12, `${qids.size} 组`);
}

/* ============================ Ⅱ. 三问 × 三种结果 ============================ */
function partThreeResults() {
  section('Ⅱ. 三问 × 三种结果：答对 / 答错 / 另一答');
  for (const p of life.HEART_POINTS) {
    const name = life.HEART_POINT_NAMES[p];
    // 答对
    {
      const st = makeState({ heartDemon: 4, wu: 5, year: 30, span: 120, seed: 11 });
      const l = life.ensure(st);
      const q = life.heartDemonQuestion(st, p);
      const opt = q.opts.find((o) => o.verdict === 'right');
      const before = { heartDemon: l.heartDemon, span: l.span, wu: l.wu, chronicle: l.chronicle.length };
      const res = life.heartDemonAnswer(st, p, opt.id);
      ok(`Ⅱ-1 ${name} 答对成功且心魔 −1`, res.ok && res.verdict === 'right' && l.heartDemon === before.heartDemon - 1,
        `心魔 ${before.heartDemon}→${l.heartDemon}`);
      const costApplied = p === 'death' ? l.wu < before.wu : l.span < before.span;
      ok(`Ⅱ-2 ${name} 答对也有折损`, costApplied, p === 'death' ? `悟 ${before.wu}→${l.wu}` : `寿元 ${before.span}→${l.span}`);
      ok(`Ⅱ-3 ${name} 答案写入账本一行`,
        l.chronicle.length === before.chronicle + 1 && /心魔三问/.test(l.chronicle[l.chronicle.length - 1].text),
        l.chronicle[l.chronicle.length - 1].text);
      ok(`Ⅱ-4 ${name} 答完记入 history 且不再追问`,
        l.heartDemonQ.history.length === 1 && life.heartDemonQuestion(st, p) === null && res.qid === q.qid);
      ok(`Ⅱ-5 ${name} 答完写入 done`, !!l.heartDemonQ.done[p] && l.heartDemonQ.done[p].verdict === 'right');
    }
    // 答错
    {
      const st = makeState({ heartDemon: 4, wu: 5, year: 30, span: 120, seed: 13 });
      const l = life.ensure(st);
      const q = life.heartDemonQuestion(st, p);
      const opt = q.opts.find((o) => o.verdict === 'wrong');
      const before = { heartDemon: l.heartDemon, span: l.span, wu: l.wu, karma: l.karma };
      const res = life.heartDemonAnswer(st, p, opt.id);
      const hurt = l.heartDemon > before.heartDemon || l.span < before.span || l.wu < before.wu || l.karma > before.karma;
      ok(`Ⅱ-6 ${name} 答错加心魔或折损`, res.ok && res.verdict === 'wrong' && hurt,
        `心魔 ${before.heartDemon}→${l.heartDemon} · 寿元 ${before.span}→${l.span} · 悟 ${before.wu}→${l.wu} · 业 ${before.karma}→${l.karma}`);
      ok(`Ⅱ-7 ${name} 答错也入账`, /心魔三问/.test(l.chronicle[l.chronicle.length - 1].text),
        l.chronicle[l.chronicle.length - 1].text);
    }
    // 另一答
    {
      const st = makeState({ heartDemon: 4, wu: 5, year: 30, span: 120, seed: 17 });
      const l = life.ensure(st);
      const q = life.heartDemonQuestion(st, p);
      const opt = q.opts.find((o) => o.verdict === 'other');
      const before = { heartDemon: l.heartDemon, span: l.span, wu: l.wu, karma: l.karma, lingshi: l.lingshi };
      const res = life.heartDemonAnswer(st, p, opt.id);
      const changed = ['span', 'wu', 'karma', 'lingshi'].some((k) => l[k] !== before[k]);
      ok(`Ⅱ-8 ${name} 另一答有代价也有收益`, res.ok && res.verdict === 'other' && changed && l.heartDemon === before.heartDemon,
        `${res.effectText} · 实际 寿元${l.span - before.span} 悟${l.wu - before.wu} 业${l.karma - before.karma} 灵石${l.lingshi - before.lingshi}`);
    }
  }
}

/* ============================ Ⅲ. 具体事 ============================ */
function partConcrete() {
  section('Ⅲ. 问题咬住这一世的具体事');
  // 谁死了 / 谁走了
  {
    const st = makeState({
      seed: 2,
      world: { laozu_dead: 1, zhao_leave: 1 },
      chronicle: [{ year: 49, kind: 'omen', text: '守台老人死了。孤峰下那堆纸，没人再烧了。', npc: 'laozu' }],
    });
    const qs = life.HEART_POINTS.map((p) => life.heartDemonQuestion(st, p)).filter(Boolean);
    const all = qs.map((q) => q.q).join(' ');
    ok('Ⅲ-1 出现死去/离开的人名与年份', /守台老人|赵阈|周砚/.test(all) && /第 \d+ 年/.test(all), all);
  }
  // 欠了谁
  {
    const st = makeState({
      seed: 5,
      ledger: [{ id: 'lg_owed', kind: 'pact', name: '陈执事', amount: 2, due: 36, note: '答应替他看炉' }],
    });
    const qs = life.HEART_POINTS.map((p) => life.heartDemonQuestion(st, p)).filter(Boolean);
    const all = qs.map((q) => `${q.q} ${q.from}`).join(' ');
    ok('Ⅲ-2 欠了谁：点名 + 到期年 + 事由', /陈执事/.test(all) && /第 36 年/.test(all) && /看炉/.test(all), all);
  }
  // 哪年没回家：换种子直到摇出 home_year 这一组
  {
    let found = null;
    for (let seed = 1; seed <= 80 && !found; seed++) {
      const st = makeState({ seed, flags: { q2_home_ignore: 1 }, chronicle: [{ year: 22, kind: 'omen', text: '家里来信，你压在箱底，没有回。' }] });
      for (const p of life.HEART_POINTS) {
        const q = life.heartDemonQuestion(st, p);
        if (q && q.qid === 'home_year') { found = q; break; }
      }
    }
    const all = found ? `${found.q} ${found.from}` : '';
    ok('Ⅲ-3 哪年没回家：年份 + 家信', !!found && /第 22 年/.test(all) && /家/.test(all), all);
  }
  // 没有留档时，也按上山年（第 16 年）算，不编年份
  {
    const st = makeState({ seed: 4 });
    const qs = life.HEART_POINTS.map((p) => life.heartDemonQuestion(st, p)).filter(Boolean);
    const all = qs.map((q) => q.q).join(' ');
    ok('Ⅲ-4 没有家信时用上山年（第 16 年）', /第 16 年/.test(all), all);
  }
  // 每个问题都带具体锚点（年份 / 人名 / 数目），不是抽象道德题
  {
    const st = makeState({
      seed: 6,
      world: { laozu_dead: 1 },
      flags: { q2_home_return: 26 },
      chronicle: [
        { year: 26, kind: 'bond', text: '你下山两年，办了亲事，也送了爹。' },
        { year: 49, kind: 'omen', text: '守台老人死了。孤峰下那堆纸，没人再烧了。', npc: 'laozu' },
        { year: 27, kind: 'deed', text: '你闭了 4 年关。出来的时候，外面的树高了。' },
      ],
      secludeCount: 1,
    });
    const qs = life.HEART_POINTS.map((p) => life.heartDemonQuestion(st, p)).filter(Boolean);
    ok('Ⅲ-5 三问都带年份/人名/数目', qs.length === 3 && qs.every((q) => /\d|守台老人|赵阈|陈执事|周砚|陈执事|沈三/.test(q.q)),
      qs.map((q) => q.q).join(' | '));
  }
}

/* ============================ Ⅳ. 边界与旧档 ============================ */
function partCompat() {
  section('Ⅳ. 可跳过 / 不一键清 0 / 旧档兼容 / −5% 不变');
  // 跳过
  {
    const st = makeState({ heartDemon: 3, seed: 21 });
    const l = life.ensure(st);
    const before = { heartDemon: l.heartDemon, span: l.span, chronicle: l.chronicle.length };
    const q = life.heartDemonQuestion(st, 'break');
    const r = life.heartDemonSkip(st, 'break');
    ok('Ⅳ-1 可跳过，不罚不奖', r.ok && r.skipped && l.heartDemon === before.heartDemon && l.span === before.span && l.chronicle.length === before.chronicle,
      `q=${q && q.qid} skip=${JSON.stringify(r)}`);
    ok('Ⅳ-2 跳过后不再追问，不阻塞', life.heartDemonQuestion(st, 'break') === null && l.heartDemonQ.skipped.break.year === l.year);
  }
  // 不一键清 0：三问全答对，最多减 3 点；9 点还剩 6
  {
    const st = makeState({ heartDemon: 9, wu: 5, seed: 31 });
    const l = life.ensure(st);
    for (const p of life.HEART_POINTS) {
      const q = life.heartDemonQuestion(st, p);
      ok(`Ⅳ-3 ${life.HEART_POINT_NAMES[p]} 9 点心魔时仍可出题`, !!q);
      const opt = q.opts.find((o) => o.verdict === 'right');
      life.heartDemonAnswer(st, p, opt.id);
    }
    ok('Ⅳ-4 三问全对也清不到 0', l.heartDemon === 6, `9 → ${l.heartDemon}`);
  }
  // 0 点心魔时答对不变成负数
  {
    const st = makeState({ heartDemon: 0, seed: 33 });
    const l = life.ensure(st);
    const q = life.heartDemonQuestion(st, 'break');
    const opt = q.opts.find((o) => o.verdict === 'right');
    life.heartDemonAnswer(st, 'break', opt.id);
    ok('Ⅳ-5 心魔为 0 时答对不越界', l.heartDemon === 0, `got=${l.heartDemon}`);
  }
  // 旧档：没有 heartDemon / heartDemonQ
  {
    const old = { merit: 100, done: {}, spirit: { gradeName: '中品' }, life: { year: 40, span: 200, realm: 1, chronicle: [] } };
    life.ensure(old);
    eq('Ⅳ-6 旧档缺 heartDemon 按 0 读', old.life.heartDemon, 0);
    ok('Ⅳ-7 旧档缺 heartDemonQ 自动补空', old.life.heartDemonQ && typeof old.life.heartDemonQ === 'object' &&
      Array.isArray(old.life.heartDemonQ.history) && old.life.heartDemonQ.done && old.life.heartDemonQ.skipped);
    const q = life.heartDemonQuestion(old, 'death');
    ok('Ⅳ-8 旧档可直接进心魔三问', !!q && q.opts.length === 3, q && q.q);
    const r = life.heartDemonAnswer(old, 'death', q.opts[0].id);
    ok('Ⅳ-9 旧档答问不崩', r.ok === true);
  }
  // 坏值
  {
    const bad = { merit: 0, done: {}, spirit: null, life: { year: 20, span: 80, heartDemon: '坏值', heartDemonQ: '坏值', chronicle: [] } };
    life.ensure(bad);
    ok('Ⅳ-10 坏 heartDemon 收回 0、坏 heartDemonQ 收回空账', bad.life.heartDemon === 0 && typeof bad.life.heartDemonQ === 'object' && Array.isArray(bad.life.heartDemonQ.history));
    const neg = { merit: 0, done: {}, spirit: null, life: { year: 20, span: 80, heartDemon: -5, chronicle: [] } };
    life.ensure(neg);
    eq('Ⅳ-11 负 heartDemon 收回 0', neg.life.heartDemon, 0);
    const big = { merit: 0, done: {}, spirit: null, life: { year: 20, span: 80, heartDemon: 99, chronicle: [] } };
    life.ensure(big);
    eq('Ⅳ-12 超上限 heartDemon 收回 9', big.life.heartDemon, 9);
  }
  // 惩罚沿用 −5%/点，封顶 −20%
  {
    const base = { merit: 120, done: {}, spirit: { element: 'fire', purity: 70, gradeKey: 'high', gradeName: '上品', traits: [] } };
    const mk = (demon) => {
      const st = { ...base, life: life.newLife() };
      const l = life.ensure(st);
      l.year = 30; l.span = 200; l.heartDemon = demon;
      l.dsl.done = 1; l.dsl.last = 24;
      st.merit = 120;
      return life.breakTrialOptions(st)[0].success;
    };
    const s0 = mk(0);
    ok('Ⅳ-13 每点心魔使破境成算 −5%', Math.round((s0 - mk(1)) * 100) === 5 && Math.round((s0 - mk(2)) * 100) === 10,
      `0=${s0} 1=${mk(1)} 2=${mk(2)}`);
    ok('Ⅳ-14 心魔折扣仍封顶 −20%', Math.round((s0 - mk(9)) * 100) === 20, `0=${s0} 9=${mk(9)}`);
    // 答对减 1 点心魔，破境成算相应 +5%
    const st = { ...base, life: life.newLife() };
    const l = life.ensure(st);
    l.year = 30; l.span = 200; l.heartDemon = 2; l.dsl.done = 1; l.dsl.last = 24; st.merit = 120;
    const before = life.breakTrialOptions(st)[0].success;
    const q = life.heartDemonQuestion(st, 'break');
    life.heartDemonAnswer(st, 'break', q.opts.find((o) => o.verdict === 'right').id);
    const after = life.breakTrialOptions(st)[0].success;
    ok('Ⅳ-15 答对减 1 点心魔 → 破境成算 +5%', l.heartDemon === 1 && Math.round((after - before) * 100) === 5,
      `心魔 2→${l.heartDemon} · 成算 ${before}→${after}`);
  }
}

/* ============================ Ⅴ. 40 世模拟 ============================ */
function partSim() {
  section('Ⅴ. 40 世模拟：三问出现率与落账');
  const stats = { lives: 40, appear: { break: 0, death: 0, leave: 0 }, answered: 0, skipped: 0, verdicts: { right: 0, wrong: 0, other: 0 }, endDemon: [], lines: 0, bad: 0 };
  for (let seed = 1; seed <= 40; seed++) {
    const st = { merit: 0, done: {}, spirit: { element: 'fire', purity: 76, gradeKey: 'peak', gradeName: '极品', traits: [] }, life: life.newLife() };
    const l = life.ensure(st);
    l.seed = seed * 7919;
    l.bornAt = 1700000000000 + seed;
    l.year = 16;
    l.span = 160;
    l.heartDemon = seed % 5; // 0..4
    withSeed(seed * 53 + 7, () => {
      // 摆一点这一世的真事：有人死、有账、有家信
      l.world.laozu_dead = seed % 2 === 0 ? 1 : l.world.laozu_dead;
      l.flags.q2_home_ignore = seed % 3 === 0 ? 1 : l.flags.q2_home_ignore;
      if (seed % 4 === 0) life.ledgerAdd(st, { id: `lg_sim_${seed}`, kind: 'pact', name: '陈执事', amount: 1, due: l.year + 6, note: '答应替他看炉' });
      l.chronicle.push({ year: 22, kind: 'omen', text: '家里来信，你压在箱底，没有回。' });
      for (const p of life.HEART_POINTS) {
        const q = life.heartDemonQuestion(st, p);
        if (!q) continue;
        stats.appear[p]++;
        // 三种结果轮着走：答对 / 答错 / 跳过
        const pick = (seed + stats.answered) % 3;
        if (pick === 2) {
          life.heartDemonSkip(st, p);
          stats.skipped++;
          continue;
        }
        const opt = q.opts.find((o) => o.verdict === (pick === 0 ? 'right' : 'wrong'));
        const r = life.heartDemonAnswer(st, p, opt.id);
        if (r.ok) { stats.answered++; stats.verdicts[r.verdict]++; }
      }
      stats.endDemon.push(l.heartDemon);
      stats.lines += l.chronicle.filter((c) => /心魔三问/.test(c.text || '')).length;
      if (!Number.isFinite(l.heartDemon) || l.heartDemon < 0 || l.heartDemon > 9 || !Number.isFinite(l.span)) stats.bad++;
    });
  }
  const rates = Object.fromEntries(Object.entries(stats.appear).map(([k, v]) => [k, v / stats.lives]));
  ok('Ⅴ-1 三问各落点出现率 ≥60%/世', Object.values(rates).every((r) => r >= 0.6),
    `破境前 ${(rates.break * 100).toFixed(0)}% · 大限前 ${(rates.death * 100).toFixed(0)}% · 离山前 ${(rates.leave * 100).toFixed(0)}%`);
  ok('Ⅴ-2 答对/答错/跳过三种走法都跑到', stats.verdicts.right > 0 && stats.verdicts.wrong > 0 && stats.skipped > 0,
    `答对 ${stats.verdicts.right} · 答错 ${stats.verdicts.wrong} · 跳过 ${stats.skipped}`);
  ok('Ⅴ-3 答案都落进账本一行', stats.lines === stats.answered, `落账 ${stats.lines} 行 / 作答 ${stats.answered}`);
  ok('Ⅴ-4 40 世无 NaN / 越界心魔', stats.bad === 0, `终局心魔 ${Math.min(...stats.endDemon)}–${Math.max(...stats.endDemon)}`);
  console.log(`  模拟摘要：40 世 · 出现率 破境前 ${stats.appear.break}/40 · 大限前 ${stats.appear.death}/40 · 离山前 ${stats.appear.leave}/40 · 作答 ${stats.answered} · 跳过 ${stats.skipped}`);
}

partStructure();
partThreeResults();
partConcrete();
partCompat();
partSim();

console.log(`\n===== ${passN} PASS / ${failN} FAIL =====`);
if (failN) process.exit(1);
