#!/usr/bin/env node
/* G-03 丹道 · 制符验收（Node 状态机测试；不碰 DOM / localStorage）
 * 用法：node scripts/test-alchemy.mjs
 *
 * 覆盖：
 *   Ⅰ 数据：≥10 张方子、≥12 种产物、两条线、4 档火候、新产物注册进 items
 *   Ⅱ 开炉成功：投料 / 耗年 / 产出品质与件数 / 心事计数 / 记账 / 炉次
 *   Ⅲ 失败代价：文火半损不炸炉 / 武火全损+概率炸炉 / 猛火必伤+折寿 / 三煨多耗一年
 *   Ⅳ 成算与品质：火候/熟手/师承/灵根/业力拆项清楚、可复现
 *   Ⅴ 上限与缺料：16 炉封顶、缺料/上限不扣料；取材补料
 *   Ⅵ 用途联动：储物袋用、渡劫、斗法（丹/符/护身/剑意）、还债、送礼、百宝阁、年度行动
 *   Ⅶ 首世模拟：5 个种子都能炼 ≥2 次
 */
import * as life from '../src/life.js';
import * as alchemy from '../src/alchemy.js';
import * as items from '../src/items.js';
import * as shop from '../src/data_shop.js';
import {
  RECIPES, RECIPE_BY_ID, RECIPE_LINES, HEAT_LEVELS, HEAT_BY_ID, MAX_CRAFTS_PER_LIFE,
  ALCHEMY_ITEMS, OUTPUT_NAMES, LINE_BAG_MATS,
} from '../src/data_recipes.js';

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
function seqRng(arr) {
  let i = 0;
  return () => (i < arr.length ? arr[i++] : arr[arr.length - 1]);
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

function makeState(seed = 7, opts = {}) {
  const st = {
    merit: 0,
    done: {},
    spirit: {
      element: opts.element || 'fire',
      subElement: 'wood',
      purity: opts.purity != null ? opts.purity : 60,
      gradeKey: 'up',
      gradeHp: 112,
      traits: opts.traits || [],
    },
  };
  const l = life.ensure(st);
  l.seed = ((seed * 2654435761) >>> 0) || 1;
  l.bornAt = 1700000000000 + (seed % 1000);
  l.bag.herb = opts.herb != null ? opts.herb : 0;
  l.bag.blood = opts.blood != null ? opts.blood : 0;
  l.bag.hide = opts.hide != null ? opts.hide : 0;
  l.bag.bone = opts.bone != null ? opts.bone : 0;
  l.bag.pill = opts.pill != null ? opts.pill : 0;
  return st;
}
function addMats(st, mats = {}) {
  const l = life.ensure(st);
  for (const [k, v] of Object.entries(mats)) {
    if (k.startsWith('m_')) craftAdd(st, k, v);
    else l.bag[k] = (l.bag[k] || 0) + v;
  }
  return st;
}
function craftAdd(st, id, n) {
  if (!st.life.craft) st.life.craft = {};
  if (!st.life.craft.mats) st.life.craft.mats = {};
  st.life.craft.mats[id] = (st.life.craft.mats[id] || 0) + n;
  return st.life.craft.mats[id];
}
function finite(st) {
  const l = life.ensure(st);
  const bad = [];
  for (const [k, v] of Object.entries({
    year: l.year, span: l.span, lingshi: l.lingshi, wu: l.wu, karma: l.karma,
    swordIntent: l.swordIntent, merit: st.merit, crafts: l.alchemy.crafts,
  })) if (!Number.isFinite(v) || v < 0) bad.push(`${k}=${v}`);
  return bad;
}

/* ============================ Ⅰ. 数据 ============================ */
function partData() {
  section('Ⅰ. 数据：方子 / 产物 / 火候 / 物品注册');
  eq('Ⅰ-1 方子数 ≥10', RECIPES.length >= 10, true);
  pass('Ⅰ-1b 方子数', `${RECIPES.length} 张`);
  const outs = new Set(RECIPES.map((r) => r.out));
  ok('Ⅰ-2 产物 ≥12 种', outs.size >= 12, `${outs.size} 种`);
  eq('Ⅰ-3 两条线都有', [...new Set(RECIPES.map((r) => r.line))].sort(), ['dan', 'fu']);
  eq('Ⅰ-4 丹道 ≥6 张', RECIPES.filter((r) => r.line === 'dan').length >= 6, true);
  eq('Ⅰ-5 制符 ≥6 张', RECIPES.filter((r) => r.line === 'fu').length >= 6, true);
  eq('Ⅰ-6 火候四档', HEAT_LEVELS.map((h) => h.name), ['文火', '武火', '猛火', '三煨']);
  ok('Ⅰ-7 每张方子的 need 都能对上现有材料键', RECIPES.every((r) =>
    Object.keys(r.need).every((k) => life.ITEMS[k] || k.startsWith('m_'))));
  ok('Ⅰ-8 每档火候都写清成算/品质/耗时/失败字段', HEAT_LEVELS.every((h) =>
    Number.isFinite(h.successDelta) && Number.isFinite(h.qualityDelta)
    && Number.isFinite(h.extraYears) && ['half', 'all'].includes(h.failKeep)
    && Number.isFinite(h.failWound) && typeof h.desc === 'string' && h.desc.length > 8));
  ok('Ⅰ-9 产物 id 全部有中文名', [...outs].every((id) => !!OUTPUT_NAMES[id] || (items.BY_ID[id] && items.BY_ID[id].name)),
    [...outs].join(','));
  ok('Ⅰ-10 新增 7 件产物已注册进 items（储物袋/百宝阁能看见）', ALCHEMY_ITEMS.every((it) => items.BY_ID[it.id] && items.ALL_ITEMS.includes(it)),
    ALCHEMY_ITEMS.map((x) => x.id).join(','));
  eq('Ⅰ-11 每世开炉上限 16', MAX_CRAFTS_PER_LIFE, 16);
  ok('Ⅰ-12 文火/三煨失败只损一半，武火/猛火全损', HEAT_BY_ID.wen.failKeep === 'half'
    && HEAT_BY_ID.san.failKeep === 'half' && HEAT_BY_ID.wu.failKeep === 'all' && HEAT_BY_ID.meng.failKeep === 'all');
  ok('Ⅰ-13 猛火必炸炉伤且折寿 4 年', HEAT_BY_ID.meng.failWound === 1 && HEAT_BY_ID.meng.failSpan === 4);
  ok('Ⅰ-14 制符产物带「换灵石符」「护身符」「剑意符」', ['t_huanshi', 't_hushen', 't_jianyi'].every((id) => outs.has(id)));
  ok('Ⅰ-15 丹道产物带「疗伤丹」「聚灵丹」「渡劫丹」', ['p_liaoshang', 'p_juling', 'p_dujie'].every((id) => outs.has(id)));
}

/* ============================ Ⅱ. 成功路径 ============================ */
function partSuccess() {
  section('Ⅱ. 开炉成功：投料 / 耗年 / 产出 / 记账');
  const st = makeState(1, { herb: 2 });
  const r = alchemy.craft(st, 'r_huiqi', 'wu', { rng: seqRng([0.01, 0.99]) });
  ok('Ⅱ-1 成炉 ok & success', r.ok && r.success === true, `${r.recipeName} ×${r.n}`);
  eq('Ⅱ-2 材料扣光', st.life.bag.herb, 0);
  eq('Ⅱ-3 耗 1 年', st.life.year, 17);
  eq('Ⅱ-4 产出回气丹 1 件', items.count(st, 'p_huiqi'), 1);
  eq('Ⅱ-5 品质下品写入 itemQ', st.life.itemQ.p_huiqi, '下品');
  eq('Ⅱ-6 炉次 +1', st.life.alchemy.crafts, 1);
  eq('Ⅱ-7 丹道炉次 +1', st.life.alchemy.byLine.dan, 1);
  eq('Ⅱ-8 心事 brew 计数 +1', st.life.mindCount.brew, 1);
  ok('Ⅱ-9 日志记了第 17 年成丹', st.life.chronicle.some((c) => /你开炉成了回气丹/.test(c.text)), st.life.chronicle.at(-1)?.text);
  eq('Ⅱ-10 面板剩余炉次 15', r.left, 15);

  const st2 = makeState(2, { herb: 2 });
  let x = 1;
  const rng = () => { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; };
  const r2a = alchemy.craft(st2, 'r_liaoshang', 'wen', { rng });
  const st3 = makeState(2, { herb: 2 });
  const r2b = alchemy.craft(st3, 'r_liaoshang', 'wen', { rng: (() => { let y = 1; return () => { y = (y * 1664525 + 1013904223) >>> 0; return y / 4294967296; }; })() });
  eq('Ⅱ-11 同种子同结果', [r2a.success, r2a.quality], [r2b.success, r2b.quality]);

  // 制符线
  const stf = makeState(3);
  addMats(stf, { herb: 1, m_fu_huangzhi: 1 });
  const rf = alchemy.craft(stf, 'r_hushen', 'wu', { rng: seqRng([0.01, 0.99]) });
  ok('Ⅱ-12 制符成符', rf.ok && rf.success && rf.line === 'fu' && rf.itemId === 't_hushen');
  eq('Ⅱ-13 符耗材清空', [alchemy.matCount(stf, 'herb'), alchemy.matCount(stf, 'm_fu_huangzhi')], [0, 0]);
  eq('Ⅱ-14 符心事计数 craft_fu +1', stf.life.mindCount.craft_fu, 1);
  eq('Ⅱ-15 制符炉次 +1', stf.life.alchemy.byLine.fu, 1);

  // 猛火多出一件（extraOutChance 0.25；rng 第二次给 0.1 触发）
  const stm = makeState(4, { herb: 1 });
  const rm = alchemy.craft(stm, 'r_liaoshang', 'meng', { rng: seqRng([0.0, 0.1]) });
  ok('Ⅱ-16 猛火成功可多出一件', rm.ok && rm.success && rm.n === 2 && rm.extra === true, `n=${rm.n} q=${rm.quality}`);
  eq('Ⅱ-17 猛火品质抬一档（下品→中品）', rm.quality, '中品');
  eq('Ⅱ-18 多出的件数真的进袋', items.count(stm, 'p_liaoshang'), 2);

  // 三煨多耗一年
  const sts = makeState(5);
  addMats(sts, { herb: 2, m_yuncao: 1 });
  const rs = alchemy.craft(sts, 'r_juling', 'san', { rng: seqRng([0.01, 0.99]) });
  eq('Ⅱ-19 三煨耗时 = 方 2 年 + 1 年', rs.years, 3);
  eq('Ⅱ-20 三煨品质 +1（中品→上品）', rs.quality, '上品');
}

/* ============================ Ⅲ. 失败代价 ============================ */
function partFailure() {
  section('Ⅲ. 失败代价：损料 / 炸炉伤 / 折寿');
  // 文火失败：半损、不炸炉
  const st1 = makeState(11, { herb: 2 });
  const r1 = alchemy.craft(st1, 'r_huiqi', 'wen', { rng: seqRng([0.999, 0.999]) });
  ok('Ⅲ-1 文火失败', r1.ok && r1.success === false, r1.msg);
  eq('Ⅲ-2 文火失败退一半（2→收回1）', [st1.life.bag.herb, r1.refunded.herb], [1, 1]);
  eq('Ⅲ-3 文火失败不炸炉伤', [r1.wound, st1.life.wounds.length], [null, 0]);
  eq('Ⅲ-4 文火失败不折寿', r1.spanLoss, 0);
  eq('Ⅲ-5 失败仍记炉次', st1.life.alchemy.crafts, 1);
  eq('Ⅲ-6 失败记 failed', st1.life.alchemy.failed.r_huiqi, 1);

  // 单件材料：不足一份按一份损
  const st1b = makeState(12, { herb: 1 });
  const r1b = alchemy.craft(st1b, 'r_liaoshang', 'wen', { rng: seqRng([0.999, 0.999]) });
  eq('Ⅲ-7 1 份材料失败不退（仍有损耗）', [st1b.life.bag.herb, r1b.refunded.herb || 0], [0, 0]);

  // 武火失败：全损 + 20% 炸炉伤（rng 0.5 不触发 / 0.05 触发）
  const st2 = makeState(13, { herb: 2 });
  const r2 = alchemy.craft(st2, 'r_huiqi', 'wu', { rng: seqRng([0.999, 0.5]) });
  eq('Ⅲ-8 武火失败材料全损', [st2.life.bag.herb, Object.keys(r2.refunded).length], [0, 0]);
  eq('Ⅲ-9 武火 20% 未掷中→不炸炉', r2.wound, null);
  const st2b = makeState(13, { herb: 2 });
  const r2b = alchemy.craft(st2b, 'r_huiqi', 'wu', { rng: seqRng([0.999, 0.05]) });
  ok('Ⅲ-10 武火掷中→炸炉伤', r2b.wound && /炸炉|灼伤/.test(r2b.wound.name), r2b.wound?.name);
  eq('Ⅲ-11 炸炉伤真的挂上 wounds', st2b.life.wounds.length, 1);

  // 猛火失败：必炸炉 + 折寿 4 年 + 全损
  const st3 = makeState(14, { herb: 2 });
  const span0 = st3.life.span;
  const r3 = alchemy.craft(st3, 'r_huiqi', 'meng', { rng: seqRng([0.999, 0.5]) });
  ok('Ⅲ-12 猛火失败必炸炉伤', !!r3.wound, r3.wound?.name);
  eq('Ⅲ-13 猛火失败折寿 4 年', [r3.spanLoss, st3.life.span], [4, span0 - 4]);
  eq('Ⅲ-14 猛火失败材料全损', st3.life.bag.herb, 0);

  // 三煨失败：半损、不炸炉、多耗一年
  const st4 = makeState(15, { herb: 2 });
  const r4 = alchemy.craft(st4, 'r_huiqi', 'san', { rng: seqRng([0.999, 0.999]) });
  eq('Ⅲ-15 三煨失败退一半', [st4.life.bag.herb, r4.refunded.herb], [1, 1]);
  eq('Ⅲ-16 三煨失败不炸炉', r4.wound, null);
  eq('Ⅲ-17 三煨失败仍多耗 1 年', r4.years, 2);

  // 失败不产出、不增加成功计数
  eq('Ⅲ-18 失败不产出成品', items.count(st1, 'p_huiqi'), 0);
  eq('Ⅲ-19 失败不增加 made', st1.life.alchemy.made.r_huiqi || 0, 0);
  // 失败日志有代价明细
  ok('Ⅲ-20 失败日志写清损失', st1.life.chronicle.some((c) => /没成：回气丹/.test(c.text) && /药 −1/.test(c.text)), st1.life.chronicle.at(-1)?.text);
}

/* ============================ Ⅳ. 成算 / 品质 ============================ */
function partOdds() {
  section('Ⅳ. 成算与品质：拆项可追、火候有取舍');
  const st = makeState(21, { element: 'earth' });
  const r = RECIPE_BY_ID.r_liaoshang;
  const pWen = alchemy.successParts(st, r, 'wen');
  const pWu = alchemy.successParts(st, r, 'wu');
  const pMeng = alchemy.successParts(st, r, 'meng');
  const pSan = alchemy.successParts(st, r, 'san');
  ok('Ⅳ-1 文火成算比武火高 8%', Math.abs((pWen.total - pWu.total) - 0.08) < 1e-9, `${pWen.pct}% / ${pWu.pct}%`);
  ok('Ⅳ-2 猛火成算比武火低 15%', Math.abs((pWu.total - pMeng.total) - 0.15) < 1e-9, `${pWu.pct}% / ${pMeng.pct}%`);
  ok('Ⅳ-3 三煨成算比武火高 5%', Math.abs((pSan.total - pWu.total) - 0.05) < 1e-9, `${pWu.pct}% / ${pSan.pct}%`);
  ok('Ⅳ-4 火灵根 +4%', alchemy.successParts(makeState(21), r, 'wu').spirit === 0.04, alchemy.successParts(makeState(21), r, 'wu').spirit);
  const stMetal = makeState(22, { element: 'metal', traits: [] });
  eq('Ⅳ-5 金灵根对丹道无加成', alchemy.successParts(stMetal, r, 'wu').spirit, 0);
  const stFu = makeState(23, { element: 'metal', traits: [] });
  eq('Ⅳ-6 金灵根对制符 +3%', alchemy.successParts(stFu, RECIPE_BY_ID.r_hushen, 'wu').spirit, 0.03);
  const stDanxin = makeState(24, { element: 'earth', traits: [{ id: 'danxin' }] });
  eq('Ⅳ-7 丹心天赋 +4%', alchemy.successParts(stDanxin, r, 'wu').spirit, 0.04);
  const stKarma = makeState(25);
  stKarma.life.karma = 2;
  ok('Ⅳ-8 业力扣成算（2 业 → −3%）', alchemy.successParts(stKarma, r, 'wu').karma === -0.03, alchemy.successParts(stKarma, r, 'wu').karma);
  // 熟手：同一张方子成过 3 次 +6%
  const stMaster = makeState(26);
  stMaster.life.alchemy.made.r_liaoshang = 3;
  eq('Ⅳ-9 同方成过 3 次 → 熟手 +6%', alchemy.successParts(stMaster, r, 'wu').mastery, 0.06);
  // 师承
  const stPath = makeState(27);
  stPath.life.craft = { paths: { dan: { at: 18, teacher: 'dan' } }, mats: {} };
  eq('Ⅳ-10 学过丹途 → 师承 +4%', alchemy.successParts(stPath, r, 'wu').path, 0.04);

  // 品质：上品方子四档
  const top = RECIPE_BY_ID.r_dujie; // outQuality 上品
  eq('Ⅳ-11 上品方：文火→中品', alchemy.qualityFor(st, top, 'wen'), '中品');
  eq('Ⅳ-12 上品方：武火→上品', alchemy.qualityFor(st, top, 'wu'), '上品');
  eq('Ⅳ-13 上品方：猛火→极品', alchemy.qualityFor(st, top, 'meng'), '极品');
  eq('Ⅳ-14 上品方：三煨→极品', alchemy.qualityFor(st, top, 'san'), '极品');
  // 同方成过 5 次再抬一档
  const stQ = makeState(28);
  stQ.life.alchemy.made.r_dujie = 5;
  eq('Ⅳ-15 同方成 5 次后手熟抬一档（武火 上品→极品）', alchemy.qualityFor(stQ, top, 'wu'), '极品');
  // 成算边界 5%–95%
  const fake = { ...r, success: 0.99 };
  ok('Ⅳ-16 成算封顶 95%', alchemy.successParts(makeState(29), fake, 'wen').total <= 0.95);
  const fakeLow = { ...r, success: 0.01 };
  ok('Ⅳ-17 成算保底 5%', alchemy.successParts(makeState(29), fakeLow, 'meng').total >= 0.05);
}

/* ============================ Ⅴ. 上限 / 缺料 / 取材 ============================ */
function partLimits() {
  section('Ⅴ. 次数上限 / 缺料不扣料 / 取材');
  const st = makeState(31, { herb: 10 });
  const g = alchemy.canCraft(st, 'r_liaoshang', 'wu');
  ok('Ⅴ-1 有料可开', g.ok, g.why || 'ok');
  st.life.alchemy.crafts = MAX_CRAFTS_PER_LIFE;
  const g2 = alchemy.canCraft(st, 'r_liaoshang', 'wu');
  eq('Ⅴ-2 满 16 炉→不可开', [g2.ok, g2.code], [false, 'limit']);
  const r2 = alchemy.craft(st, 'r_liaoshang', 'wu', { rng: () => 0.01 });
  ok('Ⅴ-3 上限拦截时不开炉不扣料', !r2.ok && st.life.bag.herb === 10 && st.life.year === 16, r2.why);
  eq('Ⅴ-4 上限提示写明 16', /16/.test(r2.why), true);

  const st2 = makeState(32, { herb: 0 });
  const r3 = alchemy.craft(st2, 'r_huiqi', 'wu', { rng: () => 0.01 });
  ok('Ⅴ-5 缺料不扣年不开炉', !r3.ok && r3.code === 'mats' && st2.life.year === 16, r3.why);
  eq('Ⅴ-6 缺料详情给出差多少', r3.lack[0].id === 'herb' && r3.lack[0].need === 2 && r3.lack[0].have === 0, true);
  eq('Ⅴ-7 缺料/上限都不计炉次', st2.life.alchemy.crafts, 0);

  // 取材：丹道
  const sd = makeState(33);
  const gd = alchemy.gather(sd, 'dan', { rng: () => 0.1 });
  eq('Ⅴ-8 丹房取材耗 1 年', sd.life.year, 17);
  ok('Ⅴ-9 丹房取材得药 2 + 丹材 1', sd.life.bag.herb === 2 && gd.got.some((x) => x.id.startsWith('m_')), gd.names);
  // 取材：制符
  const sf = makeState(34);
  const gf = alchemy.gather(sf, 'fu', { rng: () => 0.1 });
  eq('Ⅴ-10 符山取材：药1/皮1/血1/符料1', [sf.life.bag.herb, sf.life.bag.hide, sf.life.bag.blood, gf.got.some((x) => x.id.startsWith('m_fu_'))], [1, 1, 1, true]);
  eq('Ⅴ-11 符山取材耗 1 年', sf.life.year, 17);
  ok('Ⅴ-12 取材日志可读', sf.life.chronicle.some((c) => /你在符山取了/.test(c.text)), sf.life.chronicle.at(-1)?.text);

  // 老档 / 坏值兜底
  const old = makeState(35);
  delete old.life.alchemy;
  const a = alchemy.ensureAlchemy(old);
  eq('Ⅴ-13 老档无 alchemy → 补白', [a.crafts, a.byLine.dan, a.byLine.fu], [0, 0, 0]);
  old.life.alchemy = { crafts: 'x', byLine: { dan: -3, fu: '2' }, made: { bad: -1 }, failed: 'oops', tries: [] };
  const a2 = alchemy.ensureAlchemy(old);
  eq('Ⅴ-14 坏值收回合法值', [a2.crafts, a2.byLine.dan, a2.byLine.fu, Object.keys(a2.made).length], [0, 0, 2, 0]);
}

/* ============================ Ⅵ. 用途联动 ============================ */
function partUses() {
  section('Ⅵ. 用途联动：储物袋 / 渡劫 / 斗法 / 还债 / 送礼 / 百宝阁 / 行动');

  // 1) 储物袋里「用」+ 特殊效果
  const st = makeState(41);
  life.addWound(st, { name: '旧伤', years: 2, pen: 0.12, note: '' });
  st.life.items.p_liaoshang = 1;
  const u1 = alchemy.useItem(st, 'p_liaoshang', 'any');
  ok('Ⅵ-1 疗伤丹能服，伤口好了', u1.ok && st.life.wounds.length === 0, (u1.notes || []).join(' / '));
  st.life.items.p_juling = 1;
  const wu0 = st.life.wu;
  const u2 = alchemy.useItem(st, 'p_juling', 'any');
  ok('Ⅵ-2 聚灵丹服下 悟 +1', u2.ok && st.life.wu === wu0 + 1, `悟 ${wu0}→${st.life.wu}`);
  st.life.items.t_jianyi = 1;
  const si0 = st.life.swordIntent;
  const u3 = alchemy.useItem(st, 't_jianyi', 'any');
  ok('Ⅵ-3 剑意符用后 剑意 +1', u3.ok && st.life.swordIntent === si0 + 1, `剑意 ${si0}→${st.life.swordIntent}`);

  // 2) 渡劫：items.use ctx trib + eatPill 都接得上
  const stT = makeState(42);
  stT.life.items.p_dujie = 1;
  stT.life.itemQ = { p_dujie: '上品' };
  const tb0 = stT.life.tribBoost || 0;
  const ut = alchemy.useItem(stT, 'p_dujie', 'trib');
  ok('Ⅵ-4 渡劫丹在渡劫台上用 → tribBoost 上涨', ut.ok && (stT.life.tribBoost || 0) > tb0, `${tb0}→${stT.life.tribBoost}`);
  eq('Ⅵ-5 渡劫丹用掉', items.count(stT, 'p_dujie'), 0);
  const chanceBase = life.tribChance(stT, 0.3);
  ok('Ⅵ-6 用过渡劫丹 → 渡劫成算上涨', chanceBase > 0.3, `${Math.round(0.3 * 100)}%→${Math.round(chanceBase * 100)}%`);
  const stT2 = makeState(43);
  stT2.life.items.p_dujie = 1;
  stT2.life.itemQ = { p_dujie: '极品' };
  const span0 = stT2.life.span;
  const gained = life.eatPill(stT2);
  ok('Ⅵ-6b 有名丹也能在休养里当丹吞（成色生效）', gained > 0 && stT2.life.span > span0 && items.count(stT2, 'p_dujie') === 0,
    `寿元 +${gained} · 成色 ${stT2.life.flags.pillUsed}`);

  // 3) 斗法：有名丹/符计入、消耗与特殊效果
  const stD = makeState(44);
  stD.life.items.p_huiqi = 1;
  stD.life.items.t_hushen = 1;
  stD.life.items.t_jianyi = 1;
  const prof = life.duelProfile(stD);
  eq('Ⅵ-7 斗法档案计入有名丹与有名符', [prof.pill, prof.charm], [1, 2]);
  const d1 = life.startDuel(stD, { id: 'dummy', name: '木桩', hp: 999, atk: 99, pattern: ['strike'], penalty: { wound: { name: '木桩伤', years: 2, pen: 0.1, note: '' } } });
  d1.player.charmUsed = 2;
  d1.player.pillUsed = 1;
  d1.over = 'lose';
  const s1 = life.duelSettleCard(stD, d1, { outcome: 'lose', silent: true });
  ok('Ⅵ-8 斗法收场真有符/丹被扣', s1.charmUsed === 2 && s1.pillUsed === 1, `符${s1.charmUsed} 丹${s1.pillUsed}`);
  eq('Ⅵ-9 有名丹符从 items 扣净', [items.count(stD, 'p_huiqi'), items.count(stD, 't_hushen'), items.count(stD, 't_jianyi')], [0, 0, 0]);
  ok('Ⅵ-10 剑意符在斗法里烧掉 → 剑意 +1', (stD.life.swordIntent || 0) === 1, stD.life.swordIntent);
  eq('Ⅵ-11 护身符替你挡下败阵的伤', stD.life.wounds.length, 0);

  // 4) 还债：药/符/丹之外的炼成品也能以物抵
  const stL = makeState(45);
  stL.life.items.p_dujie = 1;
  const row = life.ledgerAdd(stL, { id: 'g3_debt', chain: 'plain', kind: 'pact', due: 30, name: '陈执事', amount: 1 });
  const off = life.ledgerOffers(stL, row);
  ok('Ⅵ-12 有一颗炼好的丹 → 账本「以物抵」可点', off.barter.ok === true, off.barter.note);
  const act = life.ledgerAct(stL, 'g3_debt', 'barter');
  ok('Ⅵ-13 拿丹抵账 → 两清', act.ok && stL.life.ledger.length === 0 && items.count(stL, 'p_dujie') === 0, act.msg);
  // 无药无符无丹仍报原文案
  const stL2 = makeState(46);
  const row2 = life.ledgerAdd(stL2, { id: 'g3_debt2', chain: 'plain', kind: 'pact', due: 30, amount: 1 });
  const act2 = life.ledgerAct(stL2, 'g3_debt2', 'barter');
  eq('Ⅵ-14 三样都没有 → 仍是旧文案', [act2.ok, act2.msg], [false, '袋里没有可抵账的东西（草药 / 符 各 1 件）。']);

  // 5) 送礼：有名字丹符能送、亲疏上涨
  const stG = makeState(47);
  stG.life.items.t_hushen = 1;
  const fav0 = life.favorOf(stG, 'shen');
  const g1 = life.giveGift(stG, 'shen', 't_hushen');
  ok('Ⅵ-15 护身符能送出，亲疏上涨', g1.ok && life.favorOf(stG, 'shen') > fav0 && items.count(stG, 't_hushen') === 0,
    `${fav0}→${life.favorOf(stG, 'shen')} delta=${g1.delta}`);
  const stG2 = makeState(48);
  stG2.life.items.p_liaoshang = 1;
  ok('Ⅵ-16 丹送给喜欢丹的人 → 大涨（喜）', life.giveGift(stG2, 'shen', 'p_liaoshang').delta >= 1);

  // 6) 卖百宝阁 + 山下卖丹
  const stS = makeState(49);
  stS.life.items.t_huanshi = 1;
  stS.life.itemQ = { t_huanshi: '中品' };
  const list = shop.sellList(stS);
  const rowS = list.find((x) => x.id === 't_huanshi');
  ok('Ⅵ-17 百宝阁收换灵石符', rowS && rowS.price === 14, rowS ? `价 ${rowS.price}` : '无');
  const before = stS.life.lingshi;
  const sale = shop.sell(stS, 't_huanshi');
  ok('Ⅵ-18 卖进百宝阁得 14 灵石', sale.ok && stS.life.lingshi - before === 14 && items.count(stS, 't_huanshi') === 0,
    `灵石 ${before}→${stS.life.lingshi}`);
  const stS2 = makeState(50);
  stS2.life.items.p_dujie = 1;
  stS2.life.itemQ = { p_dujie: '上品' };
  stS2.life.pillGrade = '上品';
  stS2.life.craft = { paths: { dan: { at: 18, teacher: 'dan' } }, tries: { dan: 4 }, mats: {} };
  eq('Ⅵ-19 山下卖丹把有名丹算进库存', life.pillStock(stS2), 1);
  const sold = life.sellPills(stS2);
  ok('Ⅵ-20 卖丹得灵石且丹扣掉', sold.ok && sold.got === (sold.haggled ? 8 : 13) && items.count(stS2, 'p_dujie') === 0, `${sold.n}颗 ${sold.quality} +${sold.got}${sold.haggled ? '（压价）' : ''}`);

  // 7) 年度行动：休养·服丹吃的是炼出来的丹；营生·卖丹出现
  const stA = makeState(51);
  stA.life.year = 24;
  stA.life.craft = { paths: { dan: { at: 18, teacher: 'dan' } }, tries: { dan: 2 }, mats: {} };
  stA.life.items.p_liaoshang = 1;
  life.addWound(stA, { name: '旧伤', years: 2, pen: 0.1, note: '' });
  ok('Ⅵ-21 有炼好的丹 → 休养出现「服丹养身」', life.actionOptions(stA, 'rest').some((o) => o.id === 'pill'),
    life.actionOptions(stA, 'rest').map((o) => o.id).join(','));
  ok('Ⅵ-22 有炼好的丹 → 营生出现「卖丹」', life.actionOptions(stA, 'work').some((o) => o.id === 'sell_dan'),
    life.actionOptions(stA, 'work').map((o) => o.id).join(','));
  const rRest = life.resolveAction(stA, 'rest', 'pill');
  ok('Ⅵ-23 休养服丹消耗了有名丹并治好旧伤', rRest.ok !== false && items.count(stA, 'p_liaoshang') === 0 && stA.life.wounds.length === 0,
    (rRest.lines || []).join(' / '));
}

/* ============================ Ⅶ. 首世模拟 ============================ */
function partFirstLife() {
  section('Ⅶ. 首世模拟：5 个种子都能炼 ≥2 次');
  const seeds = [9001, 9138, 9275, 9412, 9549];
  const results = [];
  for (const seed of seeds) {
    const st = makeState(seed);
    life.ensure(st).seed = seed;
    let attempts = 0;
    let made = 0;
    let fu = 0;
    withSeed(seed, () => {
      for (let guard = 0; guard < 60 && attempts < 3; guard++) {
        // 先尝试手上够料的方子
        const pick = RECIPES.find((r) => alchemy.canCraft(st, r, 'wu').ok);
        if (pick) {
          const res = alchemy.craft(st, pick.id, guard % 2 ? 'wen' : 'wu');
          attempts += 1;
          if (res.ok && res.success) made += 1;
          if (pick.line === 'fu') fu += 1;
          continue;
        }
        // 不够料就按真实年度行动采药 / 就地取材
        const herbs = st.life.bag.herb || 0;
        if (herbs < 2) life.resolveAction(st, 'explore', 'herb');
        else alchemy.gather(st, 'dan');
        if (life.isDead(st)) break;
      }
    });
    const bad = finite(st);
    const line = `seed ${seed} · 开炉 ${attempts} 次（成 ${made}）· 年 ${st.life.year} · 丹道 ${st.life.alchemy.byLine.dan} 制符 ${st.life.alchemy.byLine.fu}`;
    ok(`Ⅶ seed ${seed} 首世可炼 ≥2 次`, attempts >= 2, line);
    eq(`Ⅶ seed ${seed} 数值健康`, bad, []);
    results.push({ seed, attempts, made, year: st.life.year });
  }
  ok('Ⅶ-1 五个种子全都 ≥2 次', results.every((x) => x.attempts >= 2), results.map((x) => x.attempts).join('/'));
  ok('Ⅶ-2 首世有炼成（不是全炸）', results.some((x) => x.made >= 1), results.map((x) => x.made).join('/'));
  pass('Ⅶ-3 首世炉次区间', `最少 ${Math.min(...results.map((x) => x.attempts))} · 最多 ${Math.max(...results.map((x) => x.attempts))}`);

  // 上限真的会在长跑里生效
  const stCap = makeState(99, { herb: 99 });
  stCap.life.alchemy.crafts = MAX_CRAFTS_PER_LIFE - 1;
  withSeed(99, () => {
    alchemy.craft(stCap, 'r_liaoshang', 'wen');
    alchemy.craft(stCap, 'r_liaoshang', 'wen');
  });
  eq('Ⅶ-4 第 16 炉后第 17 炉被拦', [stCap.life.alchemy.crafts, alchemy.limitInfo(stCap).left], [16, 0]);
}

partData();
partSuccess();
partFailure();
partOdds();
partLimits();
partUses();
partFirstLife();

console.log(`\n===== ${passN} PASS / ${failN} FAIL =====`);
if (failN) {
  console.log('FAILED:', fails.join(' | '));
  process.exit(1);
}
