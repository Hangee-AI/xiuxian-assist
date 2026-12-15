/* 用真实 life.js 的「洞府六件事 + 破境」跑一世：看按正常玩法能走到哪个境界、花多少年。
 * 策略：能破就破；道行离下一档还差 → 跑腿（+8）；道行到顶差悟性 → 闭关打坐（+1 悟 = +4 道行）；
 *      余寿不够这一关就停。不模拟战斗/事件（偏乐观，但年份账是真实的）。
 * 用法：node scripts/sim-progress.mjs [--runs=2000] [--root=上品] [--seed=3]
 */
import { newLife, ensure, daoOf, daoCap, rankOf, RANKS, pickYear, breakthrough, yearsLeft, isDead, REALMS, realmIndex, spend, yearFlowOf } from '../src/life.js';

const argv = process.argv.slice(2);
// 允许 --runs=300 与 --runs 300 两种写法（原写法只认后者，传等号会静默回落默认值）
const num = (k, d) => {
  const eq = argv.find((a) => a.startsWith('--' + k + '='));
  if (eq) return Number(eq.slice(k.length + 3));
  const i = argv.indexOf('--' + k);
  return i >= 0 ? Number(argv[i + 1]) : d;
};
const RUNS = num('runs', 2000);
const ROOT = (() => {
  const eq = argv.find((a) => a.startsWith('--root='));
  if (eq) return decodeURIComponent(eq.slice(7));
  const i = argv.indexOf('--root');
  return i >= 0 ? argv[i + 1] : '上品';
})();
// 难度：不传默认「寻常」——之前模拟一直漏了这一项，苦修的走火 ×1.5 / 寿元 −10 都没生效。
// 兼容 --diff=hard 与 --diff hard 两种写法（原写法只认后者，等号会静默回落 normal）
const DIFF = (() => {
  const eq = argv.find((a) => a.startsWith('--diff='));
  if (eq) return eq.slice(7);
  const i = argv.indexOf('--diff');
  return i >= 0 ? argv[i + 1] : 'normal';
})();
let seed = num('seed', 7) >>> 0 || 7;
Math.random = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
};

const stats = { realm: [0, 0, 0, 0, 0], diedBefore: 0, ageAt: [], attempts: 0, wins: 0 };
for (let i = 0; i < RUNS; i++) {
  const st = { merit: 0, done: {}, spirit: { gradeName: ROOT, gradeKey: ROOT }, tribulation: null, life: newLife() };
  st.life.difficulty = DIFF; // 挂在 life 上，ensure 首次调用时会自动扣寿元/加走火
  ensure(st).dsl.done = 1;            // 假设玩家上过大比
  st.tribulation = { ok: true, tries: 1 }; // 假设渡劫台已过（元婴前置）
  const ages = {};
  let guard = 0;
  while (!isDead(st) && guard++ < 4000) {
    const cur = realmIndex(st);
    const next = REALMS[cur + 1];
    if (!next) break;
    const dao = daoOf(st);
    if (dao >= (next.dao || 0) && yearsLeft(st) > next.cost + 2) {
      stats.attempts++;
      const before = realmIndex(st);
      breakthrough(st);
      if (realmIndex(st) > before) { stats.wins++; ages[realmIndex(st)] = st.life.year; }
      continue;
    }
    // 差多少道行：先靠跑腿（每 8），不够再闭关（每 1 悟 = 4 道行）。
    // 注意破境失败会 karma+1（道行 -5），而功德一旦顶到 cap 就加不回去了——
    // 这时候还继续跑腿等于原地打转，真实玩家会改去闭关攒悟。这里按这个思路走。
    const gap = (next.dao || 0) - dao;
    const cap = daoCap(st);
    const canErrand = (st.merit || 0) < cap;
    const flow = yearFlowOf(st);
    spend(st, 1);
    if (isDead(st)) { stats.diedBefore++; break; }
    if (dao < cap && gap > 0 && canErrand) pickYear(st, 'errand', flow);
    else pickYear(st, 'seclude', flow);
  }
  const r = realmIndex(st);
  stats.realm[r]++;
  stats.ageAt.push(ages);
}
const pct = (n) => ((n / RUNS) * 100).toFixed(1) + '%';
console.log(`\n洞府玩法模拟 · ${RUNS} 世 · 灵根 ${ROOT} · 难度 ${DIFF}`);
console.log(`最终境界分布：练气 ${pct(stats.realm[0])} / 筑基 ${pct(stats.realm[1])} / 金丹 ${pct(stats.realm[2])} / 元婴 ${pct(stats.realm[3])} / 化神 ${pct(stats.realm[4])}`);
console.log(`破境尝试 ${stats.attempts} 次，成功 ${stats.wins} 次（${((stats.wins / Math.max(1, stats.attempts)) * 100).toFixed(1)}%）`);
for (let r = 1; r < 5; r++) {
  const yrs = stats.ageAt.filter((a) => a[r]).map((a) => a[r]).sort((x, y) => x - y);
  if (!yrs.length) continue;
  const mid = yrs[Math.floor(yrs.length / 2)];
  console.log(`  到 ${RANKS[r].name}：平均 ${(yrs.reduce((a, b) => a + b, 0) / yrs.length).toFixed(0)} 岁 · 中位 ${mid} 岁 · 最晚 ${yrs[yrs.length - 1]} 岁`);
}
