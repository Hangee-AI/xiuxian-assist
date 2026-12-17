#!/usr/bin/env node
/* A-21F · G-03 炼丹/制符「做出来卖」的单位经济（只读，口径同 A-21R；复测调配方后结果）
 * 口径：材料按百宝阁全价买入、文火（一阶）/武火（二/三阶）、产量 1（不计 extraOut）、
 *       失败按该火候 failKeep 退料、耗时按 recipe.years + heat.extraYears、
 *       售价按百宝阁 sellPrice（六成回收价）；输出制表符分隔。
 * 用法：node deliver/A-21F/craft-economics.mjs
 */
import { RECIPES, HEAT_BY_ID } from '../../src/data_recipes.js';
import * as alchemy from '../../src/alchemy.js'; // 注册 G-03 产物进 items 表，shop 才能按阶报价
import * as shop from '../../src/data_shop.js';

console.log('recipe\toutput\theat\tsuccPct\tyears\tmatCost\tsellPrice\texpectedProfit\texpectedProfitPerYear');
for (const r of RECIPES) {
  const heat = r.tier === 1 ? 'wen' : 'wu';
  const h = HEAT_BY_ID[heat];
  let cost = 0;
  let missing = false;
  for (const [id, n] of Object.entries(r.need)) {
    const p = shop.buyPrice(id, null);
    if (!p) { missing = true; break; }
    cost += p * n;
  }
  const succ = Math.min(0.95, r.success + h.successDelta);
  const sell = shop.sellPrice(r.out) || 0;
  const years = r.years + h.extraYears;
  if (missing) {
    console.log([r.id, r.out, heat, Math.round(succ * 100), years, 'NA', sell, 'NA', 'NA'].join('\t'));
    continue;
  }
  const expMat = cost * (succ + (1 - succ) * (h.failKeep === 'half' ? 0.5 : 1));
  const profit = succ * sell - expMat;
  console.log([r.id, r.out, heat, Math.round(succ * 100), years, cost, sell,
    profit.toFixed(2), (profit / years).toFixed(2)].join('\t'));
}
