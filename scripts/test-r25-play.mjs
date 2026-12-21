#!/usr/bin/env node
/* R25-D-1 · 七载命簿原型自检
 * 1) 从 r25-play.html 抽出纯规则核心（#r25-core）在 Node 里跑，不需要浏览器/依赖
 * 2) 校验卡池/债/结局数据完整性，确认不碰主存档 key
 * 3) 用 5 种策略各跑 4000 局，输出胜率、结局分布、卡牌选取率、平均时长代理（决策次数）
 * 用法：node scripts/test-r25-play.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const HTML_PATH = path.join(ROOT, 'r25-play.html');
const html = fs.readFileSync(HTML_PATH, 'utf8');
const m = html.match(/<script id="r25-core">([\s\S]*?)<\/script>/);
if (!m) throw new Error('r25-play.html 里找不到 #r25-core');
const coreSrc = m[1];

const sandbox = {};
vm.createContext(sandbox);
vm.runInContext(coreSrc, sandbox, { filename: 'r25-core.js' });
const C = sandbox.R25Core;
if (!C) throw new Error('核心没有导出 R25Core');

let fail = 0;
function check(cond, msg) {
  if (cond) console.log('PASS ' + msg);
  else { console.log('FAIL ' + msg); fail++; }
}

/* ---------- 1. 数据完整性 ---------- */
check(C.CARD_POOL.length >= 28, `卡池 ${C.CARD_POOL.length} 张（≥28）`);
const ids = new Set();
const debtIds = new Set();
let badCard = [];
for (const card of C.CARD_POOL) {
  if (ids.has(card.id)) badCard.push('重复卡 id ' + card.id);
  ids.add(card.id);
  if (!card.name || !card.tag || !card.flavor) badCard.push('缺字段 ' + card.id);
  for (const f of (card.fx || [])) {
    if (!['life', 'dao', 'stone', 'demon'].includes(f.r) || typeof f.n !== 'number') badCard.push('坏 fx ' + card.id);
  }
  if (card.cond) {
    if (!['life', 'dao', 'stone', 'demon'].includes(card.cond.r)) badCard.push('坏 cond ' + card.id);
    if (!card.cond.text) badCard.push('cond 缺文案 ' + card.id);
  }
  if (card.debt) {
    if (debtIds.has(card.debt.id)) badCard.push('重复债 id ' + card.debt.id);
    debtIds.add(card.debt.id);
    if (!card.debt.name || !card.debt.who || !card.debt.line) badCard.push('债缺字段 ' + card.id);
  }
}
check(badCard.length === 0, '卡池数据完整' + (badCard.length ? '：' + badCard.join('；') : ''));
check(C.DESTINIES.length === 6, `命格 ${C.DESTINIES.length} 种`);
check(C.ENDING_ORDER.length === 6, `结局 ${C.ENDING_ORDER.length} 种`);
check(C.CARD_POOL.some(c => c.debt), '含因果债牌');
check(C.CARD_POOL.some(c => c.cond), '含条件牌');
check(C.CARD_POOL.some(c => c.gamble), '含赌牌');
check(!/lingxu\.save|lingxu\.slot|lingxu\.relic/i.test(html), '未引用主存档 key（lingxu.save / slot / relic）');
check(!/(?:src|href)\s*=\s*["']https?:\/\//i.test(html) && !/@import\s+url\(\s*["']?https?:\/\//i.test(html), '无外链依赖（可离线直开）');
check(/<script id="r25-core">/.test(html) && /<script id="r25-ui">/.test(html), '核心与 UI 分离，核心可离线测试');

/* ---------- 2. 规则小用例 ---------- */
{
  const s = C.newRun({ seed: 1, destinyId: 'sword' });
  check(s.life === 9 && s.dao === 0 && s.stone === 3 && s.demon === 0, '剑骨开局 寿9 道0 石3 魔0');
  const s2 = C.newRun({ seed: 1, destinyId: 'luck' });
  check(s2.stone === 6 && C.rerollCost(s2) === 1, '福缘开局灵石 6、换批 1 石');
  const s3 = C.newRun({ seed: 1, destinyId: 'austere' });
  check(s3.dao === 2 && s3.life === 8, '苦修开局道行 2、寿元 8');
  const s4 = C.newRun({ seed: 1, destinyId: 'miser' });
  const debt = { pay: { stone: 3 } };
  check(C.payCost(s4, debt).stone === 2, '守财：还 3 石变 2 石');
  const s5 = C.newRun({ seed: 1, destinyId: 'rogue' });
  check(s5.destiny.mods.refuseDemon === 1, '浑不吝：赖账心魔 1');
}
{
  // 剑骨对带「道行+」的牌额外 +1
  const s = C.newRun({ seed: 42, destinyId: 'sword' });
  s.hand = ['chenke', 'bigu', 'shouye'];
  C.chooseCard(s, 0);
  check(s.dao === 3, '剑骨：晨课不辍 道行 2 → 3');
}
{
  // 寿元耗尽 → 早夭
  const s = C.newRun({ seed: 7, destinyId: 'sword' });
  s.life = 1;
  s.hand = ['biguan', 'chenke', 'shouye'];
  C.chooseCard(s, 0);
  check(s.phase === 'end' && s.ending.id === 'early', '寿元归零 → 早夭');
}
{
  // 心魔满 → 走火入魔
  const s = C.newRun({ seed: 8, destinyId: 'sword' });
  s.demon = 4;
  s.hand = ['zouhuo', 'chenke', 'shouye'];
  C.chooseCard(s, 0);
  check(s.phase === 'end' && s.ending.id === 'demon', '心魔 ≥6 → 走火入魔');
}
{
  // 清账结局：还清所有债 + 渡劫成功
  const s = C.newRun({ seed: 9, destinyId: 'dan' });
  s.year = 8;
  s.dao = 30;
  s.debts = [];
  s.debtsTaken = 2; s.debtsPaid = 2; s.debtsRefused = 0; s.demon = 0;
  // 直接把年推过 7 触发结算
  s.year = 7;
  s.hand = ['chenke'];
  s.life = 9;
  C.chooseCard(s, 0);
  check(s.phase === 'end' && s.ending.id === 'clean', '还清两笔债、心无魔、过劫 → 一世清账');
}
{
  // 只欠一笔债不触发清账；有债未清也不算
  const s = C.newRun({ seed: 10, destinyId: 'dan' });
  s.year = 7; s.dao = 30; s.life = 9; s.demon = 0;
  s.debts = []; s.debtsTaken = 1; s.debtsPaid = 1; s.debtsRefused = 0;
  s.hand = ['chenke'];
  C.chooseCard(s, 0);
  check(s.phase === 'end' && s.ending.id === 'ascend', '仅一笔债还清 → 按道行给飞升，不给清账');
}

/* ---------- 3. 策略模拟 ---------- */
const RES = ['life', 'dao', 'stone', 'demon'];
function evalCard(s, card) {
  const before = { life: s.life, dao: s.dao, stone: s.stone, demon: s.demon };
  const d = { life: 0, dao: 0, stone: 0, demon: 0 };
  for (const f of (card.fx || [])) d[f.r] += f.n;
  if (card.cond) {
    const v = before[card.cond.r];
    const met = (card.cond.min != null && v >= card.cond.min) || (card.cond.max != null && v <= card.cond.max);
    if (met) for (const f of card.cond.fx) d[f.r] += f.n;
  }
  if (card.gamble) {
    // 期望值
    d[card.gamble.win.r] += card.gamble.p * card.gamble.win.n;
    d[card.gamble.lose.r] += (1 - card.gamble.p) * card.gamble.lose.n;
  }
  if (s.destiny.mods.daoCardBonus) {
    if ((card.fx || []).some(f => f.r === 'dao' && f.n > 0)) d.dao += s.destiny.mods.daoCardBonus;
  }
  const debtPenalty = card.debt ? -3 : 0;
  return d;
}

const policies = {
  random(s, rng) {
    return Math.floor(rng() * s.hand.length);
  },
  greedyDao(s) {
    const cards = C.handCards(s);
    let best = 0, bestV = -1e9;
    cards.forEach((c, i) => {
      const d = evalCard(s, c);
      const v = d.dao * 10 + d.stone * 1.5 + d.life * 2 - d.demon * 8;
      if (v > bestV) { bestV = v; best = i; }
    });
    return best;
  },
  balanced(s) {
    const cards = C.handCards(s);
    let best = 0, bestV = -1e9;
    cards.forEach((c, i) => {
      const d = evalCard(s, c);
      // 留够寿元与心魔余量，再看道行
      const lifeRisk = (s.life + d.life) <= 4 ? -30 : 0;
      const demonRisk = (s.demon + d.demon) >= 5 ? -30 : 0;
      const v = d.dao * 10 + d.stone * 2 + d.life * 5 - d.demon * 12 + lifeRisk + demonRisk + (c.debt ? -2 : 0);
      if (v > bestV) { bestV = v; best = i; }
    });
    return best;
  },
  reckless(s) {
    const cards = C.handCards(s);
    let best = 0, bestV = -1e9;
    cards.forEach((c, i) => {
      const d = evalCard(s, c);
      const v = d.dao * 14 - d.life * 1 - d.demon * 1;
      if (v > bestV) { bestV = v; best = i; }
    });
    return best;
  },
  hoarder(s) {
    const cards = C.handCards(s);
    let best = 0, bestV = -1e9;
    cards.forEach((c, i) => {
      const d = evalCard(s, c);
      const v = d.stone * 8 + d.life * 6 + d.dao * 4 - d.demon * 10;
      if (v > bestV) { bestV = v; best = i; }
    });
    return best;
  }
};

function runOne(policy, seed) {
  const rng = C.mulberry32(seed);
  const s = C.newRun({ seed, rng });
  let steps = 0;
  const picked = [];
  while (s.phase !== 'end' && steps++ < 100) {
    if (s.phase === 'hand') {
      const idx = policies[policy](s, rng);
      picked.push(s.hand[idx]);
      C.chooseCard(s, idx);
    } else if (s.phase === 'debt') {
      const d = s.currentDebt;
      const pay = C.canPay(s, d) && !C.payWouldKill(s, d);
      // 赖账倾向：心魔还扛得住就赖；否则能还就还
      let choice = 'refuse';
      if (pay) {
        if (policy === 'random') choice = rng() < 0.5 ? 'pay' : 'refuse';
        else if (policy === 'reckless') choice = (s.demon + 2 < 6 && s.stone > 4) ? 'pay' : 'refuse';
        else choice = (s.demon + 2 < 6) ? 'pay' : 'refuse';
      }
      C.resolveDebt(s, choice);
    } else break;
  }
  return { ending: s.ending ? s.ending.id : 'none', score: s.score, dao: s.dao, life: s.life, demon: s.demon, stone: s.stone, year: s.year, picked };
}

const N = 4000;
const summary = {};
const allPickCount = {};
for (const policy of Object.keys(policies)) {
  const counts = {};
  let scoreSum = 0, steps = 0, daoSum = 0, yearSum = 0, pass = 0;
  const pickCount = {};
  for (let i = 0; i < N; i++) {
    const r = runOne(policy, 1000 + i);
    counts[r.ending] = (counts[r.ending] || 0) + 1;
    scoreSum += r.score; daoSum += r.dao; yearSum += Math.min(r.year, 8);
    if (['pass', 'ascend', 'clean'].includes(r.ending)) pass++;
    r.picked.forEach(id => {
      pickCount[id] = (pickCount[id] || 0) + 1;
      allPickCount[id] = (allPickCount[id] || 0) + 1;
    });
  }
  const dist = {};
  for (const k of C.ENDING_ORDER) dist[k] = +(((counts[k] || 0) / N) * 100).toFixed(1);
  summary[policy] = {
    passRate: +((pass / N) * 100).toFixed(1),
    avgScore: +(scoreSum / N).toFixed(1),
    avgDao: +(daoSum / N).toFixed(1),
    avgYear: +(yearSum / N).toFixed(1),
    endings: dist,
    pickSpread: Object.keys(pickCount).length
  };
}
console.log('\n=== 策略模拟（各 ' + N + ' 局） ===');
for (const [k, v] of Object.entries(summary)) {
  console.log(k.padEnd(9), 'pass', String(v.passRate).padStart(5) + '%', 'score', String(v.avgScore).padStart(6), 'dao', String(v.avgDao).padStart(4), 'year', String(v.avgYear).padStart(4), 'endings', JSON.stringify(v.endings));
}
const rates = Object.values(summary).map(v => v.passRate);
check(Math.max(...rates) - Math.min(...rates) >= 10, `策略差异 ≥10 个百分点（${Math.min(...rates)}% ~ ${Math.max(...rates)}%）`);
check(summary.balanced.passRate >= 20 && summary.balanced.passRate <= 80, `平衡策略胜率在 20–80%（${summary.balanced.passRate}%）`);
check(summary.greedyDao.passRate >= 20 && summary.greedyDao.passRate <= 85, `贪道行策略胜率在 20–85%（${summary.greedyDao.passRate}%）`);
check(C.ENDING_ORDER.every(id => ['random', 'greedyDao', 'balanced'].some(p => summary[p].endings[id] > 0)), '常见策略能触达全部 6 种结局');
check(summary.balanced.pickSpread >= 25, `平衡策略实际选到 ${summary.balanced.pickSpread} 种牌（≥25）`);

/* 卡牌选取率（平衡策略） */
{
  const pickCount = {};
  for (let i = 0; i < N; i++) {
    const r = runOne('balanced', 1000 + i);
    r.picked.forEach(id => { pickCount[id] = (pickCount[id] || 0) + 1; });
  }
  const total = Object.values(pickCount).reduce((a, b) => a + b, 0);
  const sorted = Object.entries(pickCount).sort((a, b) => b[1] - a[1]);
  console.log('\n平衡策略选牌 Top 8：', sorted.slice(0, 8).map(([id, n]) => id + ' ' + ((n / total) * 100).toFixed(1) + '%').join(' · '));
  console.log('最低 5：', sorted.slice(-5).map(([id, n]) => id + ' ' + ((n / total) * 100).toFixed(1) + '%').join(' · '));
  const maxShare = sorted[0][1] / total;
  check(maxShare < 0.12, `没有单一必选牌（最高 ${(maxShare * 100).toFixed(1)}% < 12%）`);
  check(sorted.length >= 28, `平衡策略实际选到 ${sorted.length} 种牌（≥28）`);
  check(Object.keys(allPickCount).length === C.CARD_POOL.length, `5 种策略合计覆盖全部 ${C.CARD_POOL.length} 张牌（实际 ${Object.keys(allPickCount).length}）`);
}

/* 确定性：同 seed 同结果 */
{
  const a = runOne('balanced', 20261221);
  const b = runOne('balanced', 20261221);
  check(JSON.stringify(a) === JSON.stringify(b), '同 seed 同策略结果可复现');
}

console.log('\n结果：' + (fail === 0 ? '全部 PASS' : fail + ' FAIL'));
process.exit(fail === 0 ? 0 : 1);
