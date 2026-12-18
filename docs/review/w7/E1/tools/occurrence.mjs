/* W7-E1 自然出现率探针（口径同 scripts/sim-pace.mjs / E-14 报告附录）
 * 用法：node docs/review/w7/E1/tools/occurrence.mjs [runs=40] [prefix=a2e15] [--json=out.json]
 * 逐年 drawEvent + drawSideEvent，选项取最省年，80 岁大限；固定种子可复跑。
 */
import * as life from '../../../../../src/life.js';
import { rollSpirit } from '../../../../../src/spirit.js';

const args = process.argv.slice(2);
const RUNS = Number(args[0] || 40);
const PREFIX = args[1] || 'a2e15';
const jsonArg = args.find((a) => a.startsWith('--json='));
const JSON_OUT = jsonArg ? jsonArg.slice(7) : '';
const BASE = 20261216 >>> 0;
const SCENES = ['map', 'gate', 'plaza', 'library', 'alchemy', 'sword', 'realm', 'forest', 'tribulation'];
const REALM_AT = [[30, 1], [45, 2], [54, 3]];
Date.now = () => 1700000000000;

const costOf = (o) => { const m = /[−-]\s*(\d+)\s*年/.exec(o.t || ''); return m ? Number(m[1]) : 0; };
const yearsCostOf = (o) => {
  const t = o.t || '';
  if (/[−-]?\s*\d+\s*年/.test(t)) return 1;
  for (let i = 0; i < t.length; i++) {
    if (t[i] !== '年') continue;
    let j = i - 1, has = false;
    while (j >= 0 && /[一二两三四五六七八九十百]/.test(t[j])) { has = true; j--; }
    if (!has) continue;
    const prev = j >= 0 ? t[j] : '', next = t[i + 1] || '';
    if ('几明今当每这那上下前后半'.includes(prev)) continue;
    if (next === '的') continue;
    return 1;
  }
  return 0;
};
const hiddenSpendOf = (o) => (/\bspend\s*\(/.test(String(o.fx || '')) ? 1 : 0);

function oneLife(run) {
  const seed = ((BASE + run * 2654435761) >>> 0) || (run + 1);
  let rs = seed;
  const rnd = () => { rs = (rs * 1664525 + 1013904223) >>> 0; return rs / 4294967296; };
  const saved = Math.random;
  Math.random = rnd;
  try {
    const st = { merit: 0, done: {}, spirit: rollSpirit(), sword: null, tribulation: null, life: life.newLife() };
    const l = life.ensure(st);
    l.seed = seed;
    try { life.initWorld(st); } catch { /* 无世界也照跑 */ }
    l.origin = 'mountain'; l.originAt = 16;
    l.way = 'sword'; l.wayAt = 18;
    if (l.bag) l.bag.sword = l.bag.sword || 'duanshui';
    const ids = new Set();
    const take = (card, tag) => {
      ids.add(card.id);
      const opts = (card.opts || []).filter((o) => {
        if (!o.cond) return true;
        try { return !!o.cond(st); } catch { return false; }
      });
      if (!opts.length) return;
      if (tag === 'side') {
        opts.sort((a, b) => (yearsCostOf(a) + hiddenSpendOf(a)) - (yearsCostOf(b) + hiddenSpendOf(b)) || costOf(a) - costOf(b));
      } else {
        opts.sort((a, b) => costOf(a) - costOf(b));
      }
      try { life.applyOption(st, opts[0], card); } catch { /* 单卡异常不打断探针 */ }
    };
    let step = 0, guard = 0;
    while (!life.isDead(st) && guard++ < 500) {
      for (const [y, v] of REALM_AT) if (l.year >= y) l.realm = Math.max(l.realm, v);
      const scene = step % 3 !== 2 ? 'map' : SCENES[(Math.floor(step / 3) % (SCENES.length - 1)) + 1];
      const card = life.drawEvent(st, scene);
      if (card) take(card, 'main');
      const side = life.drawSideEvent(st, scene);
      if (side) take(side, 'side');
      if (!life.isDead(st)) life.spend(st, 1, true);
      if (!life.isDead(st)) life.gainMerit(st, 1);
      step++;
    }
    return { ids: [...ids] };
  } finally {
    Math.random = saved;
  }
}

const counts = new Map();
const perLife = [];
let livesWithAny = 0;
const events = life.EVENTS.filter((e) => e.id.startsWith(PREFIX));
for (let i = 0; i < RUNS; i++) {
  const { ids } = oneLife(i);
  let n = 0;
  for (const id of ids) {
    if (id.startsWith(PREFIX)) { counts.set(id, (counts.get(id) || 0) + 1); n++; }
  }
  perLife.push(n);
  if (n > 0) livesWithAny++;
}
const all = events.map((e) => e.id);
const rows = all.map((id) => {
  const n = counts.get(id) || 0;
  return { id, n, pct: Math.round((n / RUNS) * 1000) / 10 };
});
const byRate = [...rows].sort((a, b) => b.n - a.n || a.id.localeCompare(b.id));
const median = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
const appeared = rows.filter((r) => r.n > 0).length;
const meanPct = Math.round((rows.reduce((s, r) => s + r.pct, 0) / Math.max(1, rows.length)) * 10) / 10;
const summary = {
  runs: RUNS, prefix: PREFIX, totalCards: all.length,
  livesWithAny, coveragePct: Math.round((appeared / Math.max(1, all.length)) * 1000) / 10,
  perLifeMedian: median(perLife), perLifeMax: Math.max(...perLife),
  meanCardPct: meanPct,
  cardsOver60: rows.filter((r) => r.pct >= 60).length,
  cardsOver50: rows.filter((r) => r.pct >= 50).length,
  cardsOver15: rows.filter((r) => r.pct >= 15).length,
  cardsAtLeast1: appeared,
  top: byRate.slice(0, 10), bottom: byRate.slice(-10),
  rows,
};
console.log(`RUNS=${RUNS} PREFIX=${PREFIX} totalCards=${all.length}`);
console.log(`livesWithAny=${livesWithAny}/${RUNS} (${(livesWithAny / RUNS * 100).toFixed(1)}%) perLife median=${median(perLife)} max=${Math.max(...perLife)}`);
console.log(`batchCoverage=${appeared}/${all.length} (${summary.coveragePct}%) meanCardPct=${meanPct}%`);
console.log('top:', byRate.slice(0, 10).map((x) => `${x.id}:${x.n}/${RUNS}(${x.pct.toFixed(0)}%)`).join(' '));
console.log('bottom:', byRate.slice(-10).map((x) => `${x.id}:${x.n}(${x.pct.toFixed(0)}%)`).join(' '));
console.log(`cards >=60%: ${summary.cardsOver60}/${all.length}; >=50%: ${summary.cardsOver50}/${all.length}; >=15%: ${summary.cardsOver15}/${all.length}; >=1: ${appeared}/${all.length}`);
if (JSON_OUT) {
  const fs = await import('node:fs');
  fs.writeFileSync(JSON_OUT, JSON.stringify(summary, null, 2));
}
