/* W7-E6 全事件池出现率探针（口径同 docs/review/w7/E1/tools/occurrence.mjs / sim-pace.mjs）
 * 用法：node docs/review/w7/E6/tools/occurrence-all.mjs [runs=40] [--json=out.json] [--txt=out.txt]
 * 逐年 drawEvent + drawSideEvent，选项取最省年；固定种子可复跑。
 */
import fs from 'node:fs';
import * as life from '../../../../../src/life.js';
import { rollSpirit } from '../../../../../src/spirit.js';

const args = process.argv.slice(2);
const RUNS = Math.max(1, Number(args.find((a) => /^\d+$/.test(a)) || 40));
const val = (k) => { const a = args.find((x) => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : ''; };
const JSON_OUT = val('json');
const TXT_OUT = val('txt');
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
    const dup = { n: 0 };
    const take = (card, tag) => {
      if (ids.has(card.id)) dup.n += 1;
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
    return { ids: [...ids], dup: dup.n };
  } finally {
    Math.random = saved;
  }
}

const events = life.EVENTS;
const counts = new Map();
const perLife = [];
let livesWithAny = 0;
let dupTotal = 0;
for (let i = 0; i < RUNS; i++) {
  const { ids, dup } = oneLife(i);
  dupTotal += dup;
  perLife.push(ids.length);
  if (ids.length) livesWithAny++;
  for (const id of ids) counts.set(id, (counts.get(id) || 0) + 1);
}
const rows = events.map((e) => {
  const n = counts.get(e.id) || 0;
  return { id: e.id, title: e.title || '', n, pct: Math.round((n / RUNS) * 1000) / 10 };
});
const appeared = rows.filter((r) => r.n > 0).length;
const meanPct = Math.round((rows.reduce((s, r) => s + r.pct, 0) / Math.max(1, rows.length)) * 10) / 10;
const prefOf = (id) => {
  if (/^a2e15_/.test(id)) return 'a2e15';
  if (/^a2e14_/.test(id)) return 'a2e14';
  if (/^a2e13_/.test(id)) return 'a2e13';
  if (/^a2e12_/.test(id)) return 'a2e12';
  if (/^a2e\d+_/.test(id)) return 'a2e*';
  if (/^a2e_/.test(id)) return 'a2e_';
  if (/^a2_ext_/.test(id)) return 'a2_ext';
  if (/^a2_/.test(id)) return 'a2_';
  if (/^e12_/.test(id)) return 'e12';
  if (/^e13_/.test(id)) return 'e13';
  if (/^e_/.test(id)) return 'e';
  if (/^m_/.test(id)) return 'm';
  if (/^d_/.test(id)) return 'd';
  if (/^y_/.test(id)) return 'y';
  if (/^c_/.test(id)) return 'c';
  if (/^lg_/.test(id)) return 'lg';
  if (/^wx_/.test(id)) return 'wx';
  if (/^rv_/.test(id)) return 'rv';
  if (/^ts_|^ta_|^tt_|^dg_|^dc_/.test(id)) return 'dun';
  if (/^o_|^sp_|^g_|^w_|^lineage_/.test(id)) return 'sys';
  return id.split('_')[0];
};
const byPref = {};
for (const r of rows) {
  const k = prefOf(r.id);
  if (!byPref[k]) byPref[k] = { seen: 0, total: 0 };
  byPref[k].total += 1;
  if (r.n > 0) byPref[k].seen += 1;
}
const byRate = [...rows].sort((a, b) => b.n - a.n || a.id.localeCompare(b.id));
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
const summary = {
  runs: RUNS,
  seedBase: BASE,
  eventsTotal: events.length,
  covered: appeared,
  coveragePct: Math.round((appeared / Math.max(1, events.length)) * 1000) / 10,
  meanCardPct: meanPct,
  perLifeCardsMedian: med(perLife),
  perLifeCardsMin: Math.min(...perLife),
  perLifeCardsMax: Math.max(...perLife),
  livesWithAny,
  dupTotal,
  byPrefix: byPref,
  top: byRate.slice(0, 15),
  bottom: byRate.slice(-15),
  rows,
};
const L = [];
L.push(`RUNS=${RUNS} SEED_BASE=${BASE} events=${events.length}`);
L.push(`300/40世事件池覆盖：${appeared}/${events.length} = ${summary.coveragePct}% · 单卡均值 ${meanPct}% · 每世不同卡中位 ${summary.perLifeCardsMedian}（${summary.perLifeCardsMin}–${summary.perLifeCardsMax}）`);
L.push(`重复统计：dupTotal=${dupTotal}（本探针按每世去重后的不同卡；重复率见 sim-pace）`);
L.push(`前缀覆盖：${Object.entries(byPref).sort((a, b) => b[1].total - a[1].total).map(([k, v]) => `${k}:${v.seen}/${v.total}`).join(' ')}`);
L.push(`TOP15：${byRate.slice(0, 15).map((r) => `${r.id}:${r.n}(${r.pct}%)`).join(' ')}`);
L.push(`BOTTOM15：${byRate.slice(-15).map((r) => `${r.id}:${r.n}(${r.pct}%)`).join(' ')}`);
const text = L.join('\n');
console.log(text);
if (JSON_OUT) fs.writeFileSync(JSON_OUT, JSON.stringify(summary, null, 2) + '\n');
if (TXT_OUT) fs.writeFileSync(TXT_OUT, text + '\n');
