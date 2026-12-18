#!/usr/bin/env node
/* W7-F6 · 首账 / 旧事回望 / 世界回声 年龄探针（纯 Node，只读模拟）。
 * 用法：node docs/review/w7/F6/tools/probe_f6.mjs
 */
import * as life from '../../../../../src/life.js';

function withSeed(seed, fn) {
  const orig = Math.random;
  let s = seed >>> 0;
  Math.random = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  try { return fn(); } finally { Math.random = orig; }
}
function pickOpt(st, card) {
  const list = (card.opts || []).filter((o) => !o.cond || o.cond(st));
  return list.find((o) => o.ledger) || list[0];
}
function run(seed, draws = 2) {
  return withSeed(seed, () => {
    const st = life.newLife();
    const l = life.ensure(st);
    st.spirit = { element: 'wood', elementName: '木', rootName: '木灵根' };
    l.origin = 'mountain';
    let firstEcho = null, firstWorld = null, firstLedger = null, readyYears = 0;
    const cap = life.START_YEAR + 80;
    let guard = 0;
    while (!life.isDead(st) && l.year < cap && guard < 2000) {
      guard++;
      life.spend(st, 1, true); life.takeSpent();
      if (life.isDead(st)) break;
      for (let i = 0; i < draws; i++) {
        const last = Number(l.echoAt) || 18;
        if (l.year >= last + life.ECHO_GAP && (l.chronicle || []).some((c) => !c.echoed && c.year < l.year - 2 && ['evil', 'bond', 'omen'].includes(c.kind))) readyYears++;
        const card = life.drawEvent(st, i === 0 ? 'map' : 'plaza');
        if (!card) continue;
        if (card.echoYear && !firstEcho) firstEcho = { y: l.year, id: card.id };
        if (/^echo_(origin|way|goal|resolve|road)/.test(card.id) && !firstWorld) firstWorld = { y: l.year, id: card.id };
        if (card.id && /^lg_.*_open$/.test(card.id) && !firstLedger) firstLedger = { y: l.year, id: card.id };
        const opt = pickOpt(st, card);
        if (opt) life.applyOption(st, opt, card);
        if (life.isDead(st)) break;
      }
    }
    return { seed, firstEcho, firstWorld, firstLedger, readyYears, end: l.year, echoAt: l.echoAt || 0 };
  });
}
const seeds = [9001, 9138, 9275, 9412, 9549, 9686, 9823, 9960, 10097, 10234, 10371, 10508];
const rows = seeds.map((s) => run(s));
for (const r of rows) console.log(JSON.stringify(r));
const ages = (k) => rows.filter((r) => r[k]).map((r) => r[k].y);
const fe = ages('firstEcho'), fw = ages('firstWorld'), fl = ages('firstLedger');
console.log(`firstEcho ${fe.length}/${rows.length} ages ${fe.length ? Math.min(...fe) + '-' + Math.max(...fe) : '-'}`);
console.log(`firstWorld ${fw.length}/${rows.length} ages ${fw.length ? Math.min(...fw) + '-' + Math.max(...fw) : '-'}`);
console.log(`firstLedger ${fl.length}/${rows.length} ages ${fl.length ? Math.min(...fl) + '-' + Math.max(...fl) : '-'}`);
