#!/usr/bin/env node
/* 结局 P0 回归（F-02）：D1 井/灯 T3 可达、D2 井灯互斥与顺序、D3「传」误判与重复图鉴。
 * G-07 追加：E 十二结局逐条实卡可达、结局预判/选项提示（可读性）、图鉴十二项齐全。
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
import * as craft from '../src/craft.js';
import * as codex from '../src/codex.js';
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
const fresh = (year = 16, span = 80) => {
  const s = { merit: 0, done: {}, spirit: null, sword: null, tribulation: null, life: life.newLife() };
  s.life.year = year;
  s.life.span = span;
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
console.log('\n== E. G-07 十二结局逐条实卡可达 ==');
const storyNodeE = (id) => life.STORY.find((x) => x.id === id);
const storyOptE = (id, needle) => {
  const n = storyNodeE(id);
  const o = n && n.opts.find((x) => (x.t || '').includes(needle));
  if (!o) throw new Error(`找不到选项：${id} / ${needle}`);
  return o;
};
const applyStoryE = (s, id, needle) => {
  const n = storyNodeE(id);
  const o = storyOptE(id, needle);
  if (o.cond && !o.cond(s)) throw new Error(`条件不满足：${id} / ${needle}`);
  life.applyOption(s, o, n);
};
const endKeyE = (d) => (d && (d.key || d.kind)) || null;

{
  // 1 碑：s13_truth「我上去」+ 渡劫成功 + 账净
  resetStore();
  const s = fresh(52);
  s.tribulation = { ok: true, rate: 0.5 };
  applyStoryE(s, 's13_truth', '我上去');
  s.life.year = 80;
  const d = life.settleDeath(s);
  eq('E01 碑 · 实卡可达', d.kind === 'ending' ? d.key : d.kind, 'stele');
  eq('E01 碑写入图鉴', codexKeys(), ['stele']);
}
{
  // 2 还：s07 拓碑 + s11 抄册 + s12 问洞 → s13「地脉能不能不填」
  resetStore();
  const s = fresh(31);
  applyStoryE(s, 's07_stele', '拓下来');
  s.life.year = 45;
  applyStoryE(s, 's11_book', '照他写的路走');
  s.life.year = 47;
  applyStoryE(s, 's12_cave', '问他');
  s.life.year = 52;
  s.tribulation = { ok: true, rate: 0.5 };
  const cutOpt = storyOptE('s13_truth', '地脉');
  eq('E02 还 · 三线索齐备后选项出现', !cutOpt.cond || !!cutOpt.cond(s), true);
  life.applyOption(s, cutOpt, storyNodeE('s13_truth'));
  s.life.year = 80;
  const d = life.settleDeath(s);
  eq('E02 还 · 实卡可达', d.kind === 'ending' ? d.key : d.kind, 'return');
  eq('E02 还写入图鉴', codexKeys(), ['return']);
}
{
  // 3 推：s06 认识赵阈 → s13「换一个人上去」
  resetStore();
  const s = fresh(28);
  applyStoryE(s, 's06_zhao', '问他什么册子');
  eq('E03 推 · 见过赵阈', !!s.life.met.zhao, true);
  s.life.year = 52;
  s.tribulation = { ok: true, rate: 0.5 };
  const swapOpt = storyOptE('s13_truth', '换一个人');
  eq('E03 推 · 选项出现', !swapOpt.cond || !!swapOpt.cond(s), true);
  life.applyOption(s, swapOpt, storyNodeE('s13_truth'));
  s.life.year = 80;
  const d = life.settleDeath(s);
  eq('E03 推 · 实卡可达', d.kind === 'ending' ? d.key : d.kind, 'push');
  eq('E03 推写入图鉴', codexKeys(), ['push']);
}
{
  // 4 回：s13「我不去」+ 渡劫成功
  resetStore();
  const s = fresh(52);
  s.tribulation = { ok: true, rate: 0.5 };
  applyStoryE(s, 's13_truth', '我不去');
  s.life.year = 80;
  const d = life.settleDeath(s);
  eq('E04 回 · 实卡可达', d.kind === 'ending' ? d.key : d.kind, 'back');
  eq('E04 回写入图鉴', codexKeys(), ['back']);
}
{
  // 5 无名：渡劫成功但 resolve 始终未选
  resetStore();
  const s = fresh(80);
  s.tribulation = { ok: true, rate: 0.5 };
  const d = life.settleDeath(s);
  eq('E05 无名 · 实卡可达', d.kind === 'ending' ? d.key : d.kind, 'nameless');
  eq('E05 无名写入图鉴', codexKeys(), ['nameless']);
}
{
  // 6 雷：渡劫失败，重试用尽
  resetStore();
  const s = fresh(80);
  s.tribulation = { ok: false, rate: 0.5 };
  const d = life.settleDeath(s);
  eq('E06 雷 · 实卡可达', d.kind === 'ending' ? d.key : d.kind, 'thunder');
  eq('E06 雷写入图鉴', codexKeys(), ['thunder']);
}
{
  // 7 账：s13「我上去」+ 推掉一笔账
  resetStore();
  const s = fresh(52);
  s.tribulation = { ok: true, rate: 0.5 };
  applyStoryE(s, 's13_truth', '我上去');
  life.ledgerAdd(s, { id: 'e_bound', chain: 'e_bound', kind: 'debt', who: 'shen', name: '沈三', amount: 1, due: 52, scene: 'any' });
  life.ledgerAct(s, 'e_bound', 'refuse');
  s.life.year = 80;
  const d = life.settleDeath(s);
  eq('E07 账 · 实卡可达', d.kind === 'ending' ? d.key : d.kind, 'bound');
  eq('E07 账写入图鉴', codexKeys(), ['bound']);
}
{
  // 8 井：渡劫成功 + s17「守下去」
  resetStore();
  const s = fresh(69);
  s.tribulation = { ok: true, rate: 0.5 };
  s.life.realm = 1;
  applyStoryE(s, 's17_well', '守下去');
  eq('E08 井 · well_guard 写入', getStory(s, 'well_guard'), 1);
  s.life.year = 80;
  const d = life.settleDeath(s);
  eq('E08 井 · 实卡可达', d.kind === 'ending' ? d.key : d.kind, 'well');
  eq('E08 井写入图鉴', codexKeys(), ['well']);
}
{
  // 9 灯：渡劫成功 + s18「把最后一盏灯留给守台老人」
  resetStore();
  const s = fresh(75);
  s.tribulation = { ok: true, rate: 0.5 };
  applyStoryE(s, 's18_last', '守台老人');
  eq('E09 灯 · lamp_keeper 写入', getStory(s, 'lamp_keeper'), 1);
  s.life.year = 80;
  const d = life.settleDeath(s);
  eq('E09 灯 · 实卡可达', d.kind === 'ending' ? d.key : d.kind, 'lamp');
  eq('E09 灯写入图鉴', codexKeys(), ['lamp']);
}
{
  // 10 魔：邪门卡学丹（track=dark）+ 业力 ≥6 + s13「我上去」+ 渡劫成功
  resetStore();
  const s = fresh(52);
  s.spirit = { element: 'fire', gradeName: '中品', purity: 60, traits: [] };
  s.life.karma = 2;
  const darkCard = craft.drawPathCard(s, 'alchemy');
  eq('E10 魔 · 邪门机缘卡出现', darkCard && darkCard.id, 'd_dan');
  darkCard.opts[0].fx(s); // drawPathCard 已包成事件卡，直接走它的选项 fx
  eq('E10 魔 · 丹道走邪门', craft.trackOf(s, 'dan'), 'dark');
  life.karma(s, 3); // 邪门卡 +1 + 业力选项，凑到 ≥6
  eq('E10 魔 · 业力达到门槛', s.life.karma >= 6, true);
  s.tribulation = { ok: true, rate: 0.5 };
  applyStoryE(s, 's13_truth', '我上去');
  s.life.year = 80;
  const d = life.settleDeath(s);
  eq('E10 魔 · 实卡可达', d.kind === 'ending' ? d.key : d.kind, 'demon');
  eq('E10 魔写入图鉴', codexKeys(), ['demon']);
}
{
  // 11 传：从未登台 + s19「写下来」
  resetStore();
  const s = fresh(73);
  applyStoryE(s, 's19_heir', '写下来');
  eq('E11 传 · heir 写入', getStory(s, 'heir'), 1);
  s.life.year = 80;
  const d = life.settleDeath(s);
  eq('E11 传 · 实卡可达', d.kind, 'heir');
  eq('E11 传 · 结局 key', d.key, 'heir');
  eq('E11 传写入图鉴', codexKeys(), ['heir']);
}
{
  // 12 出：化神 + dao≥900 + 心事空 + 图鉴达标 → 门开 → GATE_CARD 走出去
  resetStore();
  const s = fresh(52, 1500);
  s.life.realm = 4;
  s.life.wu = 225; // 道行 = 悟 225×4 = 900
  s.life.mind = [];
  const need = life.gateCodexRatio(s);
  for (const cat of Object.keys(codex.CATS)) {
    if (cat === 'endings') continue;
    for (const it of codex.CATS[cat].items) {
      const t = codex.totals();
      if (t.got / Math.max(1, t.all) >= need) break;
      codex.record(s, cat, it.id);
    }
  }
  const tt = codex.totals();
  eq('E12 出 · 图鉴达到门槛', tt.got / Math.max(1, tt.all) >= need, true);
  eq('E12 出 · gateInner 成立', life.gateInner(s), true);
  eq('E12 出 · gateReady 成立', life.gateReady(s), true);
  const walk = life.GATE_CARD.opts.find((o) => o.t === '走出去');
  life.applyOption(s, walk, life.GATE_CARD);
  eq('E12 出 · 走出去 departed', life.flagOf(s, 'departed'), 1);
  eq('E12 出 · 这一世到此为止', life.isDead(s), true);
  const d = life.settleDeath(s);
  eq('E12 出 · settleDeath 可达', d.kind === 'ending' ? d.key : d.kind, 'out');
  eq('E12 出写入图鉴', codexKeys(), ['out']);
}
{
  // 十二类齐全 + 都有可读路径
  const keys = [...life.ENDING_ORDER].sort();
  eq('E13 结局 key 十二类', keys.length, 12);
  eq('E13 每类都有达成路径', life.ENDING_ORDER.every((k) => life.ENDING_GUIDE[k] && life.ENDING_GUIDE[k].path), true);
  eq('E13 图鉴结局十二项与判定一致', codex.CATS.endings.items.map((x) => x.id).sort(), keys);
}

console.log('\n== F. G-07 结局前可读（预判 / 选项提示 / 图鉴已见未见）==');
{
  const s = fresh(52);
  s.life.story.flags.resolve = 'up';
  const ol = life.endingOutlook(s);
  eq('F01 未登台预判：雷散 → 碑', ol.pass && ol.pass.key, 'stele');
  eq('F01 未登台预判：雷落 → 雷', ol.fail && ol.fail.key, 'thunder');

  const p = fresh(52);
  p.tribulation = { ok: true, rate: 0.5 };
  p.life.story.flags.resolve = 'up';
  const ol2 = life.endingOutlook(p);
  eq('F02 已登台预判：当前 → 碑', ol2.current && ol2.current.key, 'stele');

  const n = fresh(52, 1500);
  n.life.realm = 4; n.life.wu = 225; n.life.mind = [];
  n.life.flags.tribStarted = 1;
  eq('F03 已答三问未引雷：预判为未竟', life.endingOutlook(n).stage, 'unfinished');
}
{
  const s = fresh(52);
  setStory(s, 'stele', 1); setStory(s, 'book', 1); setStory(s, 'cave', 1);
  s.life.met.zhao = 1;
  const n = storyNodeE('s13_truth');
  const caseOf = (needle, want) => {
    const o = n.opts.find((x) => (x.t || '').includes(needle));
    const ep = life.endingOptionPreview(s, n, o);
    eq(`F04 s13「${needle}」选项提示 → ${want}`, ep && ep.key, want);
  };
  caseOf('我上去', 'stele');
  caseOf('换一个人', 'push');
  caseOf('我不去', 'back');
  caseOf('地脉', 'return');
}
{
  const s17 = fresh(69); s17.tribulation = { ok: true, rate: 0.5 };
  const o17 = storyOptE('s17_well', '守下去');
  eq('F05 s17「守下去」选项提示 → 井', (life.endingOptionPreview(s17, storyNodeE('s17_well'), o17) || {}).key, 'well');
  const s18 = fresh(75); s18.tribulation = { ok: true, rate: 0.5 };
  const o18 = storyOptE('s18_last', '守台老人');
  eq('F05 s18「接灯」选项提示 → 灯', (life.endingOptionPreview(s18, storyNodeE('s18_last'), o18) || {}).key, 'lamp');
  const s19 = fresh(73);
  const o19 = storyOptE('s19_heir', '写下来');
  eq('F05 s19「写下来」选项提示 → 传', (life.endingOptionPreview(s19, storyNodeE('s19_heir'), o19) || {}).key, 'heir');
  const sg = fresh(52);
  const og = life.GATE_CARD.opts.find((o) => o.t === '走出去');
  eq('F05 门后「走出去」选项提示 → 出', (life.endingOptionPreview(sg, life.GATE_CARD, og) || {}).key, 'out');
}
{
  const src = readFileSync(new URL('../src/scenes.js', import.meta.url), 'utf8');
  ok('F06 渡劫台/卡片显示结局预判', src.includes('life.endingOutlook(state)'));
  ok('F06 选项带结局提示', src.includes('life.endingOptionPreview(st, card, o)'));
  ok('F06 图鉴有十二结局已见/未见', src.includes('endingCodexSection') && src.includes("seen ? '已见' : '未见'"));
  ok('F06 结局线索提示（还/井/灯/传/出）', src.includes('结局线索「还」') && src.includes('这一步定方向'));
}

/* ================================================================ */
console.log('\n== G. W7-E2 终章页：十二结局「这一世留下了什么」 ==');
{
  const keys = [...life.ENDING_ORDER];
  const missing = keys.filter((k) => {
    const c = life.ENDING_CHAPTERS && life.ENDING_CHAPTERS[k];
    return !c || !c.seal || !c.kicker || !c.inscription || !c.legacy;
  });
  eq('G01 十二结局终章静态落款齐全', missing, []);
  const s = fresh(80);
  const bad = [];
  for (const k of keys) {
    const ch = life.endingChapter(s, k);
    if (!ch) { bad.push(`${k}:null`); continue; }
    if (!ch.inscription || !ch.seal || !ch.kicker) bad.push(`${k}:head`);
    if (!ch.verdict) bad.push(`${k}:verdict`);
    if (!ch.scene || !ch.sceneName) bad.push(`${k}:scene`);
    if (!Array.isArray(ch.legacy) || ch.legacy.length < 3 || ch.legacy.some((x) => !x)) bad.push(`${k}:legacy`);
    if (!Array.isArray(ch.echo) || ch.echo.length < 3 || ch.echo.some((x) => !x)) bad.push(`${k}:echo`);
    if (ch.legacyTitle !== '这一世留下了什么' || ch.echoTitle !== '回响摘要') bad.push(`${k}:title`);
  }
  eq('G02 十二结局终章页字段完整（题字/判词/底图/留世/回响）', bad, []);
  eq('G03 终章页未知 key 返回空', life.endingChapter(s, 'nope'), null);
  const withE = life.endingChapter(s, { key: 'out', title: '出', verdict: '测试判词' });
  eq('G04 终章页接受已结算结局对象并保留判词', withE && withE.verdict, '测试判词');
  eq('G05 终章页十二类都有独立题字句', new Set(keys.map((k) => life.ENDING_CHAPTERS[k].inscription)).size, 12);
  const src = readFileSync(new URL('../src/scenes.js', import.meta.url), 'utf8');
  ok('G06 结局页接入 endingChapterHtml', src.includes('function endingChapterHtml') && src.includes('life.endingChapter('));
  ok('G07 终章页含题字/判词/留世/回响/分享卡', src.includes('这一世留下了什么') || src.includes('legacyTitle')
    ? (src.includes('ec-inscription') && src.includes('ec-verdict') && src.includes('ec-legacy') && src.includes('ec-echo') && src.includes('share-card-chapter'))
    : false);
  const html = readFileSync(new URL('../scenes.html', import.meta.url), 'utf8');
  ok('G08 终章页样式与移动端断点存在', html.includes('.end-chapter') && html.includes('W7-E2 终章页'));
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
