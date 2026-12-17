#!/usr/bin/env node
/* A-21F · 经济修复回归测试（Node，无 DOM）
 * 覆盖：① 月俸跨年不重复发（一次行动跨 3 年只发 1 次）；② G-03 卖丹入口（新法/老档）；
 *       ③ 洞府维护（后期灵石出口，扣灵石 + 寿元 +1，价格递增）。
 */
import * as life from '../src/life.js';
import * as alchemy from '../src/alchemy.js';
import * as items from '../src/items.js';

let pass = 0; let fail = 0;
function ok(name, cond, extra = '') {
  if (cond) { pass += 1; console.log(`PASS ${name}${extra ? ' · ' + extra : ''}`); }
  else { fail += 1; console.log(`FAIL ${name}${extra ? ' · ' + extra : ''}`); }
}
function makeState(seed = 1) {
  const st = {
    merit: 0, done: {},
    spirit: { element: 'fire', subElement: 'wood', purity: 60, gradeName: '中品', traits: [] },
  };
  const l = life.ensure(st);
  l.seed = (seed * 2654435761) >>> 0;
  l.year = 16; l.span = 500;
  return st;
}

/* ① 月俸回归：金丹 1 格 = 3 年；267 岁做一次 3 年行动，270 岁只发 1 次月俸 */
{
  const st = makeState(201);
  const l = life.ensure(st);
  l.realm = 2; // 金丹：flow = 3
  l.year = 267; l.span = 500; l.lingshi = 0;
  l.chapter = { n: 2, done: { 0: 1, 1: 1 }, missed: {}, since: l.year }; // 跳过章节惩罚，隔离月俸
  const pay = 2 + life.sectStandingOf(st).tier * 2;
  const r = life.resolveAction(st, 'rest', 'sleep');
  ok('①-1 一次行动跨 3 年（267→270）', r.ok !== false && l.year === 270, `year=${l.year} pay=${pay}`);
  ok('①-2 只发 1 次月俸（不是 3 次）', l.lingshi === pay, `lingshi=${l.lingshi} want=${pay}（旧 bug 应为 ${pay * 3}）`);

  const st2 = makeState(202);
  const l2 = life.ensure(st2);
  l2.year = 265; l2.span = 500; l2.lingshi = 0;
  const pay2 = 2 + life.sectStandingOf(st2).tier * 2;
  life.spend(st2, 10, true); // 265→275：跨两个五年点（270、275）
  ok('①-3 跨 10 年只发 2 个五年点', l2.year === 275 && l2.lingshi === pay2 * 2, `year=${l2.year} lingshi=${l2.lingshi} want=${pay2 * 2}`);
}

/* ② 卖丹入口：G-03 新法（不拜师）与旧师承老档都能出现；无丹道权限不出现 */
{
  const st = makeState(203);
  const l = life.ensure(st);
  l.year = 24; l.bag.herb = 1;
  l.craft = { paths: {}, tries: {}, mats: {} }; // 新法：无旧师承
  let rr = 1;
  const seq = (arr) => () => arr.shift();
  const made = alchemy.craft(st, 'r_liaoshang', 'wu', { rng: seq([0.01, 0.99]) });
  const opts = life.actionOptions(st, 'work').map((o) => o.id);
  ok('②-1 G-03 新法炼过丹后出现卖丹', made.ok && made.success && life.hasDanAccess(st) && opts.includes('sell_dan'), opts.join(','));
  const savedRng = Math.random;
  Math.random = () => 0.5; // 不压价
  const sold = life.sellPills(st);
  Math.random = savedRng;
  ok('②-2 G-03 新法能真的卖出丹', sold.ok && sold.n >= 1 && sold.got > 0 && life.pillStock(st) === 0, `${sold.n}颗 ${sold.quality} +${sold.got}`);

  const stOld = makeState(204);
  const lOld = life.ensure(stOld);
  lOld.year = 24; lOld.bag.pill = 2;
  lOld.craft = { paths: { dan: { at: 18, teacher: 'dan' } }, tries: { dan: 5 }, mats: {} };
  ok('②-3 旧师承老档仍能卖丹（熟手 2 颗）', life.hasDanAccess(stOld)
    && life.actionOptions(stOld, 'work').some((o) => o.id === 'sell_dan')
    && life.sellPillCount(stOld) === 2, `count=${life.sellPillCount(stOld)}`);

  const stNone = makeState(205);
  const lNone = life.ensure(stNone);
  lNone.year = 24; lNone.bag.pill = 2;
  ok('②-4 无旧师承且未炼过丹 → 不出现卖丹', !life.hasDanAccess(stNone)
    && !life.actionOptions(stNone, 'work').some((o) => o.id === 'sell_dan'));
}

/* ③ 洞府维护（后期灵石出口） */
{
  const st = makeState(206);
  const l = life.ensure(st);
  l.year = 200; l.span = 500; l.lingshi = 1000;
  const c0 = life.caveKeepCost(st);
  const r1 = life.maintainCave(st);
  const c1 = life.caveKeepCost(st);
  ok('③-1 维护洞府扣灵石、寿元 +1', r1.ok && r1.cost === c0 && l.lingshi === 1000 - c0 && l.span === 501 && l.caveKeep === 1,
    `cost=${c0}→${c1} 余${l.lingshi} span=${l.span}`);
  ok('③-2 越修越贵（递增）', c1 > c0, `${c0}→${c1}`);
  l.lingshi = 0;
  const r2 = life.maintainCave(st);
  ok('③-3 灵石不够时不扣不加', !r2.ok && l.span === 501 && l.caveKeep === 1, r2.why || '');
}

console.log(`\n===== ${pass} PASS / ${fail} FAIL =====`);
process.exit(fail ? 1 : 0);
