/**
 * 奇遇频率模拟：跑一辈子，看一年能撞上多少事
 *   node scripts/sim-events.mjs [runs]
 */
import * as life from '../src/life.js';

const RUNS = Number(process.argv[2] || 40);

function oneLife(scene = 'map') {
  const st = { merit: 0, done: {}, spirit: { element: 'fire', purity: 60, gradeKey: 'up', traits: [] } };
  life.newLife(st);
  const l = life.ensure(st);
  let n = 0;
  const ids = [];
  while (l.year < l.span && !life.isDead(st)) {
    life.spend(st, 1);
    const card = life.drawEvent(st, scene);
    if (card) {
      n += 1;
      ids.push(card.id);
    }
    if (l.year >= l.span) break;
    if (l.year > 200) break;
  }
  return { n, years: l.year, ids };
}

let total = 0;
let totalYears = 0;
const seen = new Map();
const samples = [];
for (let i = 0; i < RUNS; i++) {
  const r = oneLife(i % 2 ? 'map' : i % 3 ? 'forest' : 'plaza');
  total += r.n;
  totalYears += r.years;
  samples.push(r.n);
  for (const id of r.ids) seen.set(id, (seen.get(id) || 0) + 1);
}
samples.sort((a, b) => a - b);
console.log(`一生 ${totalYears / RUNS} 年平均 ${(total / totalYears).toFixed(2)} 次/年，共 ${(total / RUNS).toFixed(1)} 次`);
console.log(`样本（每世次数）: ${samples.join(' ')}`);
console.log(`事件种类 ${seen.size}，最多：${[...seen.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => `${k}×${v}`).join(' ')}`);
