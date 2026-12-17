#!/usr/bin/env node
/* 灵墟 · G-11 五幕目标验收
 * 用法：node scripts/test-goals.mjs
 * 覆盖：
 *   Ⅰ 五幕定义、条件推导、进度（x/y）、还差什么、达成给什么；
 *   Ⅱ 顺序结算 / 一次性奖励 / 一次性字卡（不新增系统字段，只用既有 l.seen 记账）；
 *   Ⅲ 40 世模拟：每世按目标条行动，输出走到第几幕的分布，验证五幕都能走通。
 * 只 import src/life.js；localStorage 用内存桩。
 */
import * as life from '../src/life.js';

class MemStorage {
  constructor() { this.map = new Map(); }
  getItem(k) { return this.map.has(k) ? this.map.get(k) : null; }
  setItem(k, v) { this.map.set(String(k), String(v)); }
  removeItem(k) { this.map.delete(k); }
  clear() { this.map.clear(); }
}
const store = new MemStorage();
globalThis.localStorage = store;

let passN = 0;
let failN = 0;
const fails = [];
function ok(name, cond, detail) {
  if (cond) { passN += 1; console.log(`PASS ${name}${detail === undefined ? '' : ` · ${detail}`}`); }
  else { failN += 1; fails.push(name); console.log(`FAIL ${name}${detail === undefined ? '' : ` · ${detail}`}`); }
}
function eq(name, got, want) {
  const same = Object.is(got, want) || JSON.stringify(got) === JSON.stringify(want);
  ok(name, same, same ? `got=${fmt(got)}` : `got=${fmt(got)} want=${fmt(want)}`);
}
function fmt(v) {
  if (typeof v === 'string') return v;
  try { return JSON.stringify(v); } catch { return String(v); }
}
function section(t) { console.log(`\n== ${t} ==`); }

function withSeed(seed, fn) {
  const saved = Math.random;
  let x = (seed >>> 0) || 1;
  Math.random = () => { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; };
  try { return fn(); } finally { Math.random = saved; }
}

const ELEMENTS = ['fire', 'wood', 'water', 'metal', 'earth'];
const ROUTE = ['plaza', 'forest', 'library', 'alchemy', 'gate', 'sword', 'plaza', 'map'];

function makeState(seed) {
  const state = {
    merit: 0, done: {},
    spirit: { element: ELEMENTS[seed % ELEMENTS.length], purity: 60, gradeKey: 'up', gradeName: '上品', traits: [] },
  };
  const l = life.ensure(state);
  l.seed = ((seed * 2654435761) >>> 0) || 1;
  l.bornAt = 1700000000000 + (seed % 1000);
  return state;
}

function availableOpts(state, card) {
  return (card.opts || []).filter((o) => !o.cond || o.cond(state));
}
function pickOpt(state, card) {
  const list = availableOpts(state, card);
  if (!list.length) return null;
  return list[Math.floor(Math.random() * list.length)];
}
function applyAndClear(state, opt, card) {
  life.applyOption(state, opt, card);
  life.takeSpent();
}

/* ============================ Ⅰ. 定义与条件 ============================ */
section('Ⅰ. 五幕定义 / 既有字段推导 / 进度与还差什么');
const GOALS = life.ACT_GOALS;
ok('Ⅰ-1 五幕齐全', Array.isArray(GOALS) && GOALS.length === 5, GOALS && GOALS.map((g) => g.name).join('/'));
eq('Ⅰ-2 五幕顺序与名称', GOALS.map((g) => g.name), ['山门', '内门', '山底', '井口', '台上']);
eq('Ⅰ-3 五个既有钩子', GOALS.map((g) => g.hook), ['境', '人情', '账', '图鉴', '结局线']);
ok('Ⅰ-4 每一幕都有标题 / 条件说明 / 奖励 / 达成字卡', GOALS.every((g) => g.title && g.line && g.reward && g.doneTitle && typeof g.doneBody === 'function'));

const s0 = makeState(11);
const g0 = life.actGoalInfo(s0);
eq('Ⅰ-5 开局当前幕 = 第一幕 · 山门', g0.actLabel, '第一幕 · 山门');
eq('Ⅰ-6 开局进度 道行 0/80', [g0.current.cur, g0.current.max], [0, 80]);
ok('Ⅰ-7 开局「还差什么」有具体数字', /还差 80 道行/.test(g0.current.remaining), g0.current.remaining);
ok('Ⅰ-8 开局「达成给什么」非空', /寿元 \+3/.test(g0.current.reward) && /道行 \+12/.test(g0.current.reward), g0.current.reward);

/* 逐幕用既有字段把条件拨亮 */
{
  const st = makeState(12);
  const l = life.ensure(st);
  st.merit = 41;
  eq('Ⅰ-9 山门进度跟道行走', life.actGoalInfo(st).current.cur, 41);
  l.realm = 1;
  ok('Ⅰ-10 境：筑基后第一幕达成', life.actGoalInfo(st).items[0].met);
}
{
  const st = makeState(13);
  const l = life.ensure(st);
  life.addFavor(st, 'chen', 59);
  const half = life.actGoalInfo(st).items[1];
  ok('Ⅰ-11 人情：亲疏 59 还没到 60', !half.met);
  ok('Ⅰ-13 人情「还差什么」指向具体的人和差额', /陈执事 亲疏 59\/60/.test(half.remaining), half.remaining);
  life.addFavor(st, 'chen', 1);
  ok('Ⅰ-12 人情：亲疏 60 达成', life.actGoalInfo(st).items[1].met);
}
{
  const st = makeState(14);
  const l = life.ensure(st);
  l.ledgerDone = { a: 20 };
  ok('Ⅰ-14 账：1 笔未成', !life.actGoalInfo(st).items[2].met);
  l.ledgerDone = { a: 20, b: 24 };
  ok('Ⅰ-15 账：2 笔达成', life.actGoalInfo(st).items[2].met);
  eq('Ⅰ-16 账进度 2/2', [life.actGoalInfo(st).items[2].cur, life.actGoalInfo(st).items[2].max], [2, 2]);
}
{
  const st = makeState(15);
  const l = life.ensure(st);
  const ids = life.EVENTS.slice(0, 20).map((e) => e.id);
  for (const id of ids.slice(0, 19)) l.seen[id] = 1;
  ok('Ⅰ-17 图鉴：19 张奇遇未成', !life.actGoalInfo(st).items[3].met);
  l.seen[ids[19]] = 1;
  ok('Ⅰ-18 图鉴：20 张奇遇达成', life.actGoalInfo(st).items[3].met);
  eq('Ⅰ-19 图鉴只数 EVENTS，不数标记键', life.actGoalInfo(st).items[3].cur, 20);
}
{
  const st = makeState(16);
  const l = life.ensure(st);
  ok('Ⅰ-20 结局线：未答话未成', !life.actGoalInfo(st).items[4].met);
  l.story.flags.resolve = 'cut';
  ok('Ⅰ-21 结局线：resolve 写入即达成', life.actGoalInfo(st).items[4].met);
  ok('Ⅰ-22 结局线「还差什么」在 52 岁前给年数', /52/.test(life.actGoalInfo(makeState(17)).items[4].remaining), life.actGoalInfo(makeState(17)).items[4].remaining);
}

/* ============================ Ⅱ. 结算与字卡 ============================ */
section('Ⅱ. 顺序结算 / 一次性奖励 / 一次性字卡 / 不新增字段');

{
  const st = makeState(21);
  const l = life.ensure(st);
  const keysBefore = Object.keys(l).sort();
  // 先只把第二幕条件拨亮：不该越过第一幕结算
  life.addFavor(st, 'chen', 60);
  eq('Ⅱ-1 第一幕未成时，第二幕条件到了也不越级结算', life.actGoalsTick(st), []);
  eq('Ⅱ-2 当前幕仍是第一幕', life.actGoalInfo(st).actLabel, '第一幕 · 山门');

  // 第一幕达成：一次结算 + 奖励一次
  l.realm = 1;
  const spanBefore = l.span;
  const meritBefore = st.merit || 0;
  const fresh = life.actGoalsTick(st);
  eq('Ⅱ-3 第一幕先结算，第二幕条件已满足随后补上', fresh.map((x) => x.id), ['gate', 'inner']);
  eq('Ⅱ-4 山门奖励：寿元 +3', l.span - spanBefore, 3);
  ok('Ⅱ-5 山门奖励：道行 +12', (st.merit || 0) - meritBefore >= 12, `${meritBefore}→${st.merit || 0}`);
  eq('Ⅱ-6 当前幕切到第三幕 · 山底', life.actGoalInfo(st).actLabel, '第三幕 · 山底');
  const again = life.actGoalsTick(st);
  eq('Ⅱ-7 再次结算不重复发奖', again, []);

  // 字卡一次只看一张；看过就翻页，不会重来
  const c1 = life.actCardFor(st);
  eq('Ⅱ-8 第一张字卡是山门', c1 && c1.id, 'gate');
  ok('Ⅱ-9 字卡有标题/正文/奖励', c1 && c1.title && c1.body && c1.reward, c1 && c1.title);
  life.markActCardShown(st, c1.id);
  const c2 = life.actCardFor(st);
  eq('Ⅱ-10 看过山门字卡，下一张是内门', c2 && c2.id, 'inner');
  life.markActCardShown(st, c2.id);
  eq('Ⅱ-11 两张都看过就翻页', life.actCardFor(st), null);

  // 结算只写 l.seen，不新增系统字段
  l.ledgerDone = { a: 20, b: 24 };
  for (const e of life.EVENTS.slice(0, 20)) l.seen[e.id] = 1;
  l.story.flags.resolve = 'up';
  const rest = life.actGoalsTick(st);
  eq('Ⅱ-12 余下三幕按顺序补齐', rest.map((x) => x.id), ['abyss', 'well', 'stage']);
  ok('Ⅱ-13 全五幕结算完成', life.actGoalInfo(st).allDone);
  eq('Ⅱ-14 没有新增 life 顶层字段', Object.keys(l).sort(), keysBefore);
  const markerKeys = Object.keys(l.seen).filter((k) => k.startsWith('actgoal_'));
  ok('Ⅱ-15 一次性标记只落在既有 l.seen 里', markerKeys.length >= 5, markerKeys.slice(0, 6).join(','));
}

/* ============================ Ⅲ. 40 世模拟 ============================ */
section('Ⅲ. 40 世模拟（每世按目标条行动：提示什么就做什么）');

const EV_IDS = new Set((life.EVENTS || []).map((e) => e.id).filter(Boolean));
function evSeenOf(l) {
  let n = 0;
  for (const id of Object.keys(l.seen || {})) if (EV_IDS.has(id)) n += 1;
  return n;
}

function runLife(seed) {
  return withSeed(seed, () => {
    const st = makeState(seed);
    const l = life.ensure(st);
    let cards = 0;
    let guard = 0;
    const hit = {};
    const check = () => {
      life.actGoalsTick(st);
      const info = life.actGoalInfo(st);
      for (const it of info.items) if (it.done && !hit[it.no]) hit[it.no] = l.year;
    };
    while (!life.isDead(st) && l.year < l.span && guard < 400) {
      guard += 1;
      life.spend(st, 1, true);
      life.takeSpent();
      if (life.isDead(st)) break;
      const info = life.actGoalInfo(st);
      if (info.no === 1 && life.realmIndex(st) === 0) {
        if (life.daoOf(st) < 80) life.pickYear(st, 'errand', 1);
        else life.pickYear(st, 'seclude', 1);
        if (life.breakGate(st).ok) life.breakthrough(st, 'steady');
      } else if (info.no === 2) {
        life.pickYear(st, 'visit', 1);
      } else {
        life.pickYear(st, 'seclude', 1);
      }
      if (life.isDead(st)) break;
      for (let k = 0; k < 2; k++) {
        const scene = k === 0 ? 'map' : ROUTE[(cards + k + seed) % ROUTE.length];
        const card = life.drawEvent(st, scene);
        if (!card) continue;
        cards += 1;
        const opt = pickOpt(st, card);
        if (!opt) continue;
        applyAndClear(st, opt, card);
        if (life.isDead(st)) break;
      }
      if (life.isDead(st)) break;
      if (life.realmIndex(st) === 0 && life.breakGate(st).ok) life.breakthrough(st, 'steady');
      check();
    }
    check();
    let shown = 0;
    let card = null;
    while ((card = life.actCardFor(st)) && shown < 8) {
      life.markActCardShown(st, card.id);
      shown += 1;
    }
    const info = life.actGoalInfo(st);
    return {
      seed,
      act: info.doneCount,
      allDone: info.allDone,
      hit,
      year: l.year,
      span: l.span,
      rank: life.rankOf(st).name,
      cards,
      shown,
      ev: evSeenOf(l),
      ledger: Object.keys(l.ledgerDone || {}).length,
      favor: Math.max(0, ...Object.values(l.people || {}).map((p) => (p && p.favor) || 0)),
      resolve: (l.story.flags && l.story.flags.resolve) || '-',
    };
  });
}

const rows = [];
for (let i = 0; i < 40; i++) rows.push(runLife(9001 + i * 137));

console.log('逐世：seed | 走到第几幕 | 达成岁数（1/2/3/4/5） | 年岁/寿元 | 境界 | 奇遇/账/最高亲疏 | 结局线 | 字卡');
for (const r of rows) {
  console.log([
    r.seed,
    `${r.act}/5`,
    [1, 2, 3, 4, 5].map((n) => (r.hit[n] ? `${n}@${r.hit[n]}` : `${n}@—`)).join(' '),
    `${r.year}/${r.span}`,
    r.rank,
    `${r.ev}/${r.ledger}/${r.favor}`,
    r.resolve,
    r.shown,
  ].join(' | '));
}
const dist = {};
for (const r of rows) dist[r.act] = (dist[r.act] || 0) + 1;
console.log('\n分布（每世走到第几幕）：');
for (let n = 1; n <= 5; n++) console.log(`  第${n}幕：${dist[n] || 0} 世`);
console.log(`  未过第一幕：${dist[0] || 0} 世`);
for (let n = 1; n <= 5; n++) {
  const ys = rows.map((r) => r.hit[n]).filter(Boolean).sort((a, b) => a - b);
  const median = ys.length ? ys[Math.floor(ys.length / 2)] : '—';
  console.log(`  第${n}幕达成：${ys.length}/40 世 · 最早 ${ys[0] ?? '—'} 岁 · 中位 ${median} 岁 · 最晚 ${ys[ys.length - 1] ?? '—'} 岁`);
}

ok('Ⅲ-1 40 世里五幕全部可达', [1, 2, 3, 4, 5].every((n) => rows.every((r) => r.hit[n])));
ok('Ⅲ-2 40 世全部走到第五幕', rows.every((r) => r.allDone && r.act === 5));
ok('Ⅲ-3 每世五张达成字卡都发全', rows.every((r) => r.shown === 5), `min=${Math.min(...rows.map((r) => r.shown))}`);
ok('Ⅲ-4 没有「永远差一格」：每世各幕进度都到满值', rows.every((r) => r.hit[1] && r.hit[2] && r.hit[3] && r.hit[4] && r.hit[5]));

console.log('\n================ 汇总 ================');
console.log(`PASS ${passN} · FAIL ${failN}`);
if (fails.length) {
  console.log(`FAIL 项：${fails.join(' / ')}`);
  process.exit(1);
}
console.log('五幕目标验收通过。');
