/* 路上的危险有多少：跑 N 世，每年走一趟（fogTo），看「人心」这一层吃掉多少寿元、弄死多少人。
 * 用法：node scripts/sim-danger.mjs [--runs=2000] [--seed=5] [--top=0.16]
 */
import { newLife, ensure, yearsLeft, isDead, drawEvent, applyOption, pickYear, addLingshi, REALMS, spend, yearFlowOf } from '../src/life.js';
import { drawRoad } from '../src/data_road.js';

const argv = process.argv.slice(2);
// 允许 --runs=300 与 --runs 300 两种写法
const num = (k, d) => {
  const eq = argv.find((a) => a.startsWith('--' + k + '='));
  if (eq) return Number(eq.slice(k.length + 3));
  const i = argv.indexOf('--' + k);
  return i >= 0 ? Number(argv[i + 1]) : d;
};
const RUNS = num('runs', 2000);
let seed = num('seed', 5) >>> 0 || 5;
Math.random = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
};

const S = { lives: 0, dead: 0, encounters: 0, yearsLost: 0, lingshiLost: 0, itemsLost: 0, deaths: 0, ageSum: 0, byKind: {} };

for (let i = 0; i < RUNS; i++) {
  S.lives++;
  const st = { merit: 0, done: {}, spirit: { gradeName: '上品', gradeKey: '上品' }, tribulation: null, life: newLife() };
  ensure(st).lingshi = 6;
  let guard = 0;
  while (!isDead(st) && guard++ < 600) {
    // 一年：先做一件洞府的事，再走一趟路
    const pool = ['seclude', 'gather', 'errand', 'copy', 'visit', 'sleep'];
    // 和真实游戏一致：沙漏先按此境光阴倍数走一年，年度牌按这份 flow 结算
    const flow = yearFlowOf(st);
    spend(st, 1);
    if (isDead(st)) break;
    pickYear(st, pool[Math.floor(Math.random() * pool.length)], flow);
    if (isDead(st)) break;
    if (Math.random() < 0.35) addLingshi(st, 2 + Math.floor(Math.random() * 6));
    const before = yearsLeft(st);
    const card = drawRoad(st);
    if (card) {
      S.encounters++;
      S.byKind[card.id] = (S.byKind[card.id] || 0) + 1;
      const opts = card.opts.filter((o) => !o.cond || o.cond(st));
      const o = opts[Math.floor(Math.random() * opts.length)];
      const ls = ensure(st).lingshi || 0;
      try { applyOption(st, o); } catch (e) { /* 不让一条坏卡炸掉整局 */ }
      S.yearsLost += Math.max(0, before - yearsLeft(st));
      S.lingshiLost += Math.max(0, ls - (ensure(st).lingshi || 0));
      // 随机选项偶尔会死
      if (isDead(st)) S.deaths++;
    }
    // 破境（能破就破，模拟正常玩家）
    if (!isDead(st)) {
      const cur = st.life.realm || 0;
      const next = REALMS[cur + 1];
      if (next && (st.merit || 0) >= (next.dao || 0) && yearsLeft(st) > next.cost + 2) {
        if (next.name === '金丹') ensure(st).dsl.done = 1;
        if (next.name === '元婴') st.tribulation = { ok: true };
        try { (await import('../src/life.js')).breakthrough(st); } catch (e) {}
      }
    }
  }
  S.ageSum += st.life.year;
  if (isDead(st)) S.dead++;
}

const n = S.lives;
console.log(`\n路上的危险 · ${n} 世`);
console.log(`  撞上路事的世均次数：${(S.encounters / n).toFixed(1)} 次/世（每年走一趟）`);
console.log(`  平均折寿：${(S.yearsLost / n).toFixed(1)} 年/世；丢灵石 ${(S.lingshiLost / n).toFixed(1)} 枚/世`);
console.log(`  死在路上的世：${((S.deaths / n) * 100).toFixed(1)}%；平均死亡年龄 ${(S.ageSum / n).toFixed(0)} 岁`);
const kinds = Object.entries(S.byKind).sort((a, b) => b[1] - a[1]);
console.log('  路事分布：' + kinds.map(([k, v]) => `${k} ${((v / Math.max(1, S.encounters)) * 100).toFixed(0)}%`).join(' · '));
