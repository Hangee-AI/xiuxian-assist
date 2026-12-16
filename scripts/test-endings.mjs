#!/usr/bin/env node
/* 结局 P0 回归（F-02）：D1 井/灯 T3 可达、D2 井灯互斥与顺序、D3「传」误判与重复图鉴。
 *
 * 用法：node scripts/test-endings.mjs
 * 依赖：只 import ../src/life.js 与 ../src/save-keys.js；用内存 localStorage 模拟图鉴，
 *       不碰浏览器 / 网络 / 真正存档。
 *
 * 口径：
 *   - T3 定局：结局在生命结束（showDeath → life.settleDeath）时结算，成功的同一年只算预告；
 *     井/灯旗标 69/74-75 岁写入后，死亡时能被看见。
 *   - D2：井/灯都可达；后选的「接灯」会清掉井旗标，结局按灯算；s18_last 在已接灯时不再给无效选项。
 *   - D3：tribStarted 记「上过台」，答完三问未引雷不再落「传」；失败瞬间不写图鉴，
 *     同一世只记一个结局（endingRecorded 防重）。
 */
import { readFileSync } from 'node:fs';
import * as life from '../src/life.js';
import { CODEX_KEY } from '../src/save-keys.js';

/* ------------------------------- 内存 localStorage ------------------------------- */
const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
  clear: () => store.clear(),
  key: (i) => [...store.keys()][i] ?? null,
  get length() { return store.size; },
};
const resetStore = () => store.clear();
const codexEndings = () => {
  const raw = store.get(CODEX_KEY);
  if (!raw) return {};
  const d = JSON.parse(raw);
  return (d && d.cats && d.cats.endings) || {};
};
const codexKeys = () => Object.keys(codexEndings()).sort();

/* ------------------------------- 断言 ------------------------------- */
let passN = 0;
let failN = 0;
const failures = [];
const show = (v) => {
  if (typeof v === 'string') return v;
  try { return JSON.stringify(v); } catch { return String(v); }
};
function pass(name, detail) {
  passN++;
  console.log(`PASS ${name}${detail === undefined ? '' : ` · ${detail}`}`);
}
function fail(name, detail) {
  failN++;
  failures.push(name);
  console.log(`FAIL ${name}${detail === undefined ? '' : ` · ${detail}`}`);
}
function ok(name, cond, detail) {
  if (cond) pass(name, detail); else fail(name, detail);
}
function eq(name, got, want) {
  const same = Object.is(got, want) || JSON.stringify(got) === JSON.stringify(want);
  if (same) pass(name, `got=${show(got)} want=${show(want)}`);
  else fail(name, `got=${show(got)} want=${show(want)}`);
}

/* ------------------------------- 夹具 ------------------------------- */
const fresh = (year = 16) => {
  const s = { merit: 0, done: {}, spirit: null, sword: null, tribulation: null, life: life.newLife() };
  s.life.year = year;
  s.life.span = 80;
  life.ensure(s);
  return s;
};
const storyNode = (id) => life.STORY.find((x) => x.id === id);
const storyOpt = (id, needle) => {
  const n = storyNode(id);
  const o = n && n.opts.find((x) => x.t.includes(needle));
  if (!o) throw new Error(`找不到选项：${id} / ${needle}`);
  return o;
};
const setStory = (s, k, v = 1) => { s.life.story.flags[k] = v; };
const getStory = (s, k) => s.life.story.flags[k];

/* ================================================================ */
console.log('== D1. 井 / 灯在 T3（死亡）可达 ==');
{
  resetStore();
  const s = fresh(52);
  s.tribulation = { ok: true, rate: 0.5 };
  setStory(s, 'resolve', 'up');
  eq('D1a 52 岁成功页预览（未死）', life.endingOf(s, true).key, 'stele');
  eq('D1a 图鉴不在成功瞬间记账', codexKeys(), []);

  // 69 岁「守下去」→ 井旗标；活到 80 岁死亡才定局
  s.life.year = 69;
  storyOpt('s17_well', '守下去').fx(s);
  eq('D1b s17「守下去」写入 well_guard', getStory(s, 'well_guard'), 1);
  s.life.year = 80;
  const well = life.settleDeath(s);
  eq('D1b 80 岁大限落「井」', well.kind === 'ending' ? well.key : well.kind, 'well');
  eq('D1b 图鉴记到 well', codexKeys(), ['well']);
  eq('D1b 同一世只记一条', codexEndings().well, 1);
}
{
  resetStore();
  const s = fresh(52);
  s.tribulation = { ok: true, rate: 0.5 };
  setStory(s, 'resolve', 'up');
  s.life.year = 74;
  storyOpt('q2_73_lastlight', '送到孤峰下').fx(s);
  eq('D1c q2_73「送到孤峰下」写入 lamp_keeper', getStory(s, 'lamp_keeper'), 1);
  s.life.year = 80;
  const lamp = life.settleDeath(s);
  eq('D1c 80 岁大限落「灯」', lamp.kind === 'ending' ? lamp.key : lamp.kind, 'lamp');
  eq('D1c 图鉴记到 lamp', codexKeys(), ['lamp']);
}
{
  resetStore();
  const s = fresh(52);
  s.tribulation = { ok: true, rate: 0.5 };
  setStory(s, 'resolve', 'up');
  s.life.year = 75;
  storyOpt('s18_last', '守台老人').fx(s);
  s.life.year = 80;
  const lamp = life.settleDeath(s);
  eq('D1d s18_last「接灯」在 80 岁落「灯」', lamp.kind === 'ending' ? lamp.key : lamp.kind, 'lamp');
  eq('D1d 图鉴记到 lamp', codexKeys(), ['lamp']);
}

/* ================================================================ */
console.log('\n== D2. 井 / 灯都可达、顺序不互吃 ==');
{
  resetStore();
  const s = fresh(80);
  s.tribulation = { ok: true, rate: 0.5 };
  setStory(s, 'well_guard', 1);
  const d = life.settleDeath(s);
  eq('D2a 只守井 → 井', d.key, 'well');
}
{
  resetStore();
  const s = fresh(80);
  s.tribulation = { ok: true, rate: 0.5 };
  setStory(s, 'lamp_keeper', 1);
  const d = life.settleDeath(s);
  eq('D2b 只接灯 → 灯', d.key, 'lamp');
}
{
  resetStore();
  const s = fresh(69);
  s.tribulation = { ok: true, rate: 0.5 };
  storyOpt('s17_well', '守下去').fx(s);
  eq('D2c 69 岁先守井', getStory(s, 'well_guard'), 1);
  s.life.year = 75;
  storyOpt('s18_last', '守台老人').fx(s);
  eq('D2c 75 岁接灯后清掉井旗标', getStory(s, 'well_guard'), undefined);
  eq('D2c 75 岁接灯后 lamp_keeper=1', getStory(s, 'lamp_keeper'), 1);
  s.life.year = 80;
  const d = life.settleDeath(s);
  eq('D2c 井后接灯 → 灯（不互吃）', d.key, 'lamp');
  eq('D2c 图鉴只记 lamp', codexKeys(), ['lamp']);
}
{
  const s = fresh(75);
  const opt = storyOpt('s18_last', '守台老人');
  setStory(s, 'well_guard', 1);
  eq('D2d 只守井时 s18「接灯」可见', opt.cond ? opt.cond(s) : true, true);
  setStory(s, 'lamp_keeper', 1);
  eq('D2d 已接灯时 s18「接灯」不再给出', opt.cond ? opt.cond(s) : true, false);
}
{
  // 旧档两个旗标同时存在：按更晚的「接灯」算（D2 的新口径）
  resetStore();
  const s = fresh(80);
  s.tribulation = { ok: true, rate: 0.5 };
  setStory(s, 'well_guard', 1);
  setStory(s, 'lamp_keeper', 1);
  eq('D2e 旧档双旗标 → 灯优先', life.endingOf(s, true).key, 'lamp');
}

/* ================================================================ */
console.log('\n== D3. 「传」误判与重复图鉴 ==');
{
  const s = fresh(80);
  const qs = life.questions(s);
  eq('D3a 三问仍是 3 条', qs.length, 3);
  const q3 = qs[2];
  const xiu = q3.opts.find((o) => o.t === '修');
  eq('D3a Q3「修」折 1 年', xiu && xiu.years, 1);
}
{
  resetStore();
  const s = fresh(80);
  setStory(s, 'heir', 1);
  const d = life.settleDeath(s);
  eq('D3b 没上过台 + heir → 传', d.kind, 'heir');
  eq('D3b 图鉴记 heir', codexKeys(), ['heir']);
}
{
  resetStore();
  const s = fresh(80);
  setStory(s, 'heir', 1);
  s.life.flags.tribStarted = 1; // 答完三问、没点引雷
  const d = life.settleDeath(s);
  eq('D3c 答完三问未引雷 → 不算传', d.kind, 'unfinished');
  eq('D3c 不写 heir 图鉴', codexKeys(), []);
}
{
  resetStore();
  const s = fresh(80);
  s.tribulation = { ok: true, rate: 0.5 };
  setStory(s, 'resolve', 'up');
  life.settleDeath(s);
  life.settleDeath(s); // 大限页重开/重复调用
  eq('D3d 同一世重复结算仍只记一条', codexEndings().stele, 1);
  eq('D3d 图鉴只有一个结局 key', codexKeys(), ['stele']);
}
{
  resetStore();
  const s = fresh(52);
  s.life.flags.tribStarted = 1;
  s.tribulation = { ok: false, rate: 0.5 }; // 失败，但还能重试：此刻不应写图鉴
  eq('D3e 失败瞬间不写「雷」', codexKeys(), []);
  s.tribulation = { ok: true, rate: 0.5, retried: true }; // 重试成功
  s.life.year = 80;
  setStory(s, 'resolve', 'up');
  const d = life.settleDeath(s);
  eq('D3e 重试成功只落最终结局', d.key, 'stele');
  eq('D3e 图鉴没有 thunder', codexEndings().thunder, undefined);
  eq('D3e 图鉴只记 stele', codexKeys(), ['stele']);
}
{
  // 源码回归：失败瞬间 / 成功瞬间都不再直接 codex.record（旧实现 D3/D8 的双记点）
  const src = readFileSync(new URL('../src/scenes.js', import.meta.url), 'utf8');
  ok('D3f 失败分支已移除 codex.record(thunder)',
    !src.includes("codex.record(state, 'endings', 'thunder')"));
  ok('D3f 成功分支已移除 codex.record(endingOf(...))',
    !src.includes("codex.record(state, 'endings', life.endingOf(state, true).key)"));
  ok('D3f 大限页走 settleDeath', src.includes('life.settleDeath(state)'));
}

/* ================================================================ */
console.log('\n== 旧档兼容 ==');
{
  resetStore();
  const s = fresh(72);
  s.life.story = { seen: {}, flags: {} }; // 极简旧档：没有 tribStarted / endingRecorded
  setStory(s, 'heir', 1);
  const d = life.settleDeath(s);
  eq('O1 旧档无新字段 + heir → 传', d.kind, 'heir');
}
{
  resetStore();
  const s = fresh(72);
  s.life.story = { seen: {}, flags: {} };
  s.tribulation = { ok: true, rate: 0.5 };
  const d = life.settleDeath(s);
  eq('O2 旧档渡过劫、无井灯 → 仍按 resolve 兜底', d.kind, 'ending');
  eq('O2 兜底为无名', d.key, 'nameless');
}
{
  resetStore();
  const s = fresh(80);
  s.life.story = { seen: {}, flags: {} };
  s.tribulation = { ok: true, rate: 0.5 };
  setStory(s, 'resolve', 'cut');
  setStory(s, 'lamp_keeper', 1);
  setStory(s, 'well_guard', 1);
  eq('O3 旧档双旗标（灯更晚）→ 灯', life.endingOf(s, true).key, 'lamp');
}
{
  // relicOf 与死亡页同源：上过台但没引来雷，不该在遗泽里补一个「传」
  resetStore();
  const s = fresh(80);
  setStory(s, 'heir', 1);
  s.life.flags.tribStarted = 1;
  const rec = life.relicOf(s);
  eq('O4 遗泽不把「答完三问未引雷」写成传', rec.ending, null);
}

/* ================================================================ */
console.log(`\n===== ${passN} PASS / ${failN} FAIL =====`);
if (failN) {
  console.log('失败用例：');
  failures.forEach((x) => console.log(`  - ${x}`));
  process.exit(1);
}
