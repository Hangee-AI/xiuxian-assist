#!/usr/bin/env node
/* W7-D3 丹道 · 制符手感 —— 规则不变量（Node 状态机测试；不碰 DOM / localStorage）
 * 用法：node scripts/test-alchemy-feel.mjs
 *
 * 手感层只读 alchemy.craft 的返回（roll / rollPct / marginPct / nearMiss）：
 *   - 不增加、不减少随机调用次数；成算 / 产出 / 失败代价与既有规则一致。
 *   - 失败也能算出「差多少分」、是否属于「差一点」。
 */
import * as life from '../src/life.js';
import * as alchemy from '../src/alchemy.js';
import { RECIPES, HEAT_BY_ID } from '../src/data_recipes.js';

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
function makeState(seed = 7) {
  const st = { merit: 0, done: {}, spirit: { element: 'earth', subElement: 'wood', purity: 60, gradeKey: 'up', gradeHp: 112, traits: [] } };
  const l = life.ensure(st);
  l.seed = ((seed * 2654435761) >>> 0) || 1;
  l.bornAt = 1700000000000 + (seed % 1000);
  l.bag.herb = 20;
  l.bag.blood = 10;
  l.bag.hide = 10;
  l.bag.bone = 10;
  l.craft = { paths: {}, tries: {}, mats: { m_fu_huangzhi: 20, m_fu_yinzhu: 20 } };
  return st;
}
function seqRng(arr) {
  const calls = [];
  let i = 0;
  const fn = () => {
    const v = i < arr.length ? arr[i++] : arr[arr.length - 1];
    calls.push(v);
    return v;
  };
  fn.calls = calls;
  return fn;
}

/* Ⅰ. 成功：落点字段与既有判定一致 */
{
  const st = makeState(1);
  const pre = alchemy.successParts(st, RECIPES.find((r) => r.id === 'r_liaoshang'), 'san');
  const rng = seqRng([0.01, 0.9]);
  const r = alchemy.craft(st, 'r_liaoshang', 'san', { rng });
  ok('Ⅰ-1 成功仍按 roll < 成算 判定', r.success === (0.01 < pre.total), `roll=${r.roll} total=${pre.total}`);
  eq('Ⅰ-2 成功返回 roll/rollPct/marginPct/nearMiss', [r.roll, r.rollPct, r.marginPct, r.nearMiss], [0.01, 1, 90, false]);
  eq('Ⅰ-3 成功仍抬成色、不计 nearMiss', [r.quality, r.success, r.n], ['中品', true, 1]);
  eq('Ⅰ-4 成才只多调一次 extraOutChance', rng.calls.length, 2);
}

/* Ⅱ. 失败：差多少、是否差一点；既有代价不变 */
{
  const st = makeState(2);
  const pre = alchemy.successParts(st, RECIPES.find((r) => r.id === 'r_liaoshang'), 'wu');
  const rng = seqRng([0.90, 0.9]);
  const r = alchemy.craft(st, 'r_liaoshang', 'wu', { rng });
  ok('Ⅱ-1 失败仍按 roll >= 成算 判定', r.success === false && 0.90 >= pre.total, `chance=${r.chancePct}% roll=${r.rollPct}%`);
  eq('Ⅱ-2 差一点：marginPct / nearMiss 精确', [r.marginPct, r.nearMiss], [4, true]);
  ok('Ⅱ-3 失败文案与代价仍走既有字段', /火没压住/.test(r.msg) && /草汁/.test(r.failText) && r.refunded && Object.keys(r.paid).length === 1, r.msg);
  eq('Ⅱ-4 武火失败两次随机（成败 + 炸炉）', rng.calls.length, 2);
  eq('Ⅱ-5 失败仍记 failed / 炉次', [st.life.alchemy.failed.r_liaoshang, st.life.alchemy.crafts], [1, 1]);

  const st2 = makeState(3);
  const rng2 = seqRng([0.999, 0.5]);
  const r2 = alchemy.craft(st2, 'r_jianyi_fu', 'wen', { rng: rng2 });
  eq('Ⅱ-6 文火失败只调一次随机（不炸炉）', rng2.calls.length, 1);
  ok('Ⅱ-7 远失不标「差一点」但仍给出差多少', r2.success === false && r2.nearMiss === false && r2.marginPct > 10,
    `chance=${r2.chancePct}% roll=${r2.rollPct}% margin=${r2.marginPct}`);
}

/* Ⅲ. 不增随机调用：同序列结果与手算一致（矩阵抽样） */
{
  let bad = 0;
  let checked = 0;
  for (const seed of [11, 12, 13, 14]) {
    for (const r of RECIPES.slice(0, 8)) {
      for (const h of ['wen', 'wu', 'meng', 'san']) {
        const st = makeState(seed);
        const l = life.ensure(st);
        l.bag.herb = 99; l.bag.blood = 99; l.bag.hide = 99; l.bag.bone = 99; l.bag.pill = 99;
        l.craft = { paths: {}, tries: {}, mats: {} };
        for (const rr of RECIPES) for (const k of Object.keys(rr.need || {})) if (k.startsWith('m_')) l.craft.mats[k] = 99;
        const total = alchemy.successParts(st, r, h).total;
        const roll = ((seed * 31 + checked * 17) % 1000) / 1000;
        const second = HEAT_BY_ID[h].failWound > 0 || HEAT_BY_ID[h].extraOutChance > 0 ? 0.95 : 0.5;
        const rng = seqRng([roll, second]);
        const res = alchemy.craft(st, r.id, h, { rng });
        if (res.roll !== roll || res.success !== (roll < total)) bad += 1;
        checked += 1;
      }
    }
  }
  eq('Ⅲ-1 32×4 抽样：roll 原样保留、成败仍取决于原成算', bad, 0);
  ok('Ⅲ-2 抽样覆盖 ≥100 次开炉', checked >= 100, `${checked} 次`);
}

/* Ⅳ. 制符线同样成立 */
{
  const st = makeState(21);
  const rng = seqRng([0.90, 0.9]);
  const r = alchemy.craft(st, 'r_hushen', 'wu', { rng });
  ok('Ⅳ-1 符失败仍有差多少与差一点', r.success === false && r.marginPct === 6 && r.nearMiss === true,
    `chance=${r.chancePct}% roll=${r.rollPct}% margin=${r.marginPct}`);
}

console.log(`\n===== ${passN} PASS / ${failN} FAIL =====`);
if (failN) {
  console.log('FAILED:', fails.join(' | '));
  process.exit(1);
}
