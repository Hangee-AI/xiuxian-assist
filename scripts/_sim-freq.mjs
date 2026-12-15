/* 只回答一个问题的临时脚本：普通一世里，哪些事件卡被抽到得最多。
 * 每年走一个场景、抽一次卡、随机点一个选项，直到老死。 */
import {
  newLife, ensure, spend, yearsLeft, isDead, drawEvent, applyOption,
} from '../.tmp-copy/life-wrap.mjs';

const argN = Number((process.argv.find((a) => a.startsWith('--runs=')) || '').split('=')[1]) || 500;
const SCENES = ['gate', 'plaza', 'map', 'library', 'alchemy', 'sword', 'realm', 'forest', 'tribulation'];

const pickOne = (a) => a[Math.floor(Math.random() * a.length)];
let lives = 0, cards = 0, years = 0;

for (let i = 0; i < argN; i++) {
  const st = { merit: 0, life: newLife() };
  ensure(st);
  lives++;
  let sceneIdx = Math.floor(Math.random() * SCENES.length);
  for (let guard = 0; guard < 200; guard++) {
    if (isDead(st) || yearsLeft(st) <= 0) break;
    spend(st, 1, true);
    years++;
    const scene = SCENES[sceneIdx++ % SCENES.length];
    const card = drawEvent(st, scene);
    if (!card) continue;
    cards++;
    const opts = (card.opts || []).filter((o) => !o.cond || o.cond(st));
    if (!opts.length) continue;
    applyOption(st, pickOne(opts));
  }
}

const all = globalThis.__EVCOUNT || {};
const rows = Object.entries(all).sort((a, b) => b[1] - a[1]);
const total = rows.reduce((s, r) => s + r[1], 0);
console.log(`lives ${lives} years ${years} draws ${total} unique ${rows.length}`);
console.log('id'.padEnd(26), 'count', 'per-life', 'per-100y');
for (const [k, v] of rows.slice(0, 80)) {
  console.log(k.padEnd(26), String(v).padStart(6), (v / lives).toFixed(2).padStart(8), (v / years * 100).toFixed(2).padStart(8));
}