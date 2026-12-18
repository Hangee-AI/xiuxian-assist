/* W7-E4 回响链出现率探针（口径同 E1 occurrence.mjs：逐年 drawEvent + drawSideEvent，选项取省年/接账）
 * 用法：node docs/review/w7/E4/tools/occurrence.mjs [runs=40] [--json=out.json]
 * 统计对象：W7-E4 新增 14 条链（14 张开头 + 30 张回响，共 44 张卡）。
 * 所有数字来自真实 src/life.js 运行时；不写存档、不改数据。
 */
import * as life from '../../../../../src/life.js';
import { rollSpirit } from '../../../../../src/spirit.js';

const args = process.argv.slice(2);
const RUNS = Number(args[0] || 40);
const jsonArg = args.find((a) => a.startsWith('--json='));
const JSON_OUT = jsonArg ? jsonArg.slice(7) : '';
const BASE = 20261216 >>> 0;
const SCENES = ['map', 'gate', 'plaza', 'library', 'alchemy', 'sword', 'realm', 'forest', 'tribulation'];
const REALM_AT = [[30, 1], [45, 2], [54, 3]];
Date.now = () => 1700000000000;

const CHAINS = ['jiezhi', 'tiepeng', 'yusan', 'zhiye', 'mingtie', 'biaogi', 'shiqing', 'muxia', 'zhusha', 'duanyu', 'luhui', 'shaishu', 'muchi', 'fenli'];
const OPENER_IDS = new Map(CHAINS.map((c) => [`lg_${c}_open`, c]));
const RETURNS = [];
for (const c of CHAINS) {
  const list = life.LEDGER_RETURNS[c] || [];
  list.forEach((card, i) => RETURNS.push({ chain: c, stage: i, title: card.title }));
}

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
    const openers = [];
    const echoes = [];
    const take = (card, tag) => {
      const opts = (card.opts || []).filter((o) => {
        if (!o.cond) return true;
        try { return !!o.cond(st); } catch { return false; }
      });
      if (!opts.length) return;
      const isReturn = /^lg_lg_/.test(card.id || '');
      const openerChain = OPENER_IDS.get(card.id);
      if (openerChain) openers.push({ chain: openerChain, id: card.id, year: l.year });
      if (isReturn) {
        const chain = CHAINS.find((c) => card.id.startsWith(`lg_lg_${c}_`));
        if (chain) echoes.push({ chain, id: card.id, title: card.title, year: l.year });
      }
      let opt;
      if (isReturn || openerChain) {
        opt = opts[0];
      } else {
        if (tag === 'side') opts.sort((a, b) => (yearsCostOf(a) + hiddenSpendOf(a)) - (yearsCostOf(b) + hiddenSpendOf(b)) || costOf(a) - costOf(b));
        else opts.sort((a, b) => costOf(a) - costOf(b));
        opt = opts.find((o) => o.ledger) || opts[0];
      }
      try { life.applyOption(st, opt, card); } catch { /* 单卡异常不打断探针 */ }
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
    return { openers, echoes, start: 16 };
  } finally {
    Math.random = saved;
  }
}

const openerCounts = new Map();
const returnCounts = new Map();
const perLife = [];
let livesWithOpener = 0;
let livesWithEcho = 0;
let livesTwoEchoLife3y = 0; // 首世前 3 个日历年（16–18）≥2 条新链回响
let livesTwoEchoAfterFirstOpen3y = 0; // 首个新链开头后 3 年内 ≥2 条回响
let livesAny3yWindow = 0; // 首世任一 3 年窗口内 ≥2 条不同链回响
let livesChainSelf3y = 0; // 有任何一条新链：开头后 3 年内收齐 2 条回响

for (let i = 0; i < RUNS; i++) {
  const { openers, echoes, start } = oneLife(i);
  const oSet = new Set(openers.map((x) => x.chain));
  const eSet = new Set(echoes.map((x) => x.chain));
  for (const c of oSet) openerCounts.set(c, (openerCounts.get(c) || 0) + 1);
  for (const c of eSet) returnCounts.set(c, (returnCounts.get(c) || 0) + 1);
  if (openers.length) livesWithOpener++;
  if (echoes.length) livesWithEcho++;
  const early = echoes.filter((x) => x.year <= start + 2);
  if (early.length >= 2) livesTwoEchoLife3y++;
  const firstOpen = openers.length ? Math.min(...openers.map((x) => x.year)) : null;
  if (firstOpen != null && echoes.filter((x) => x.year >= firstOpen && x.year <= firstOpen + 3).length >= 2) livesTwoEchoAfterFirstOpen3y++;
  let any3 = false;
  for (const e of echoes) {
    const win = new Set(echoes.filter((x) => x.year >= e.year && x.year <= e.year + 2 && x.id !== e.id).map((x) => x.chain));
    if (win.size >= 1 && win.has(e.chain) === false) { any3 = true; break; }
  }
  if (any3) livesAny3yWindow++;
  let self3 = false;
  for (const c of CHAINS) {
    const op = openers.find((x) => x.chain === c);
    if (!op) continue;
    const r = echoes.filter((x) => x.chain === c && x.year >= op.year && x.year <= op.year + 3);
    const stages = new Set(r.map((x) => x.id));
    if (r.length >= 2 && stages.size >= 2) { self3 = true; break; }
  }
  if (self3) livesChainSelf3y++;
  perLife.push({ openers: openers.length, echoes: echoes.length, yearFirstOpen: firstOpen, early: early.length });
}

const pct = (n) => Math.round((n / RUNS) * 1000) / 10;
const median = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)] ?? 0; };
const openerRows = CHAINS.map((c) => ({ chain: c, n: openerCounts.get(c) || 0, pct: pct(openerCounts.get(c) || 0) }));
const returnRows = CHAINS.map((c) => ({ chain: c, n: returnCounts.get(c) || 0, pct: pct(returnCounts.get(c) || 0) }));
const summary = {
  runs: RUNS,
  chains: CHAINS.length,
  openers: CHAINS.length,
  returnCards: RETURNS.length,
  livesWithAnyOpener: livesWithOpener,
  livesWithAnyOpenerPct: pct(livesWithOpener),
  livesWithAnyReturn: livesWithEcho,
  livesWithAnyReturnPct: pct(livesWithEcho),
  openerCoverage: openerRows.filter((r) => r.n > 0).length,
  openerCoveragePct: Math.round((openerRows.filter((r) => r.n > 0).length / CHAINS.length) * 1000) / 10,
  returnChainCoverage: returnRows.filter((r) => r.n > 0).length,
  returnChainCoveragePct: Math.round((returnRows.filter((r) => r.n > 0).length / CHAINS.length) * 1000) / 10,
  openerMeanPct: pct(openerRows.reduce((s, r) => s + r.n, 0) / CHAINS.length),
  returnMeanPct: pct(returnRows.reduce((s, r) => s + r.n, 0) / CHAINS.length),
  livesTwoEchoLife3y,
  livesTwoEchoLife3yPct: pct(livesTwoEchoLife3y),
  livesTwoEchoAfterFirstOpen3y,
  livesTwoEchoAfterFirstOpen3yPct: pct(livesTwoEchoAfterFirstOpen3y),
  livesAny3yWindow,
  livesAny3yWindowPct: pct(livesAny3yWindow),
  livesChainSelf3y,
  livesChainSelf3yPct: pct(livesChainSelf3y),
  perLifeEchoMedian: median(perLife.map((x) => x.echoes)),
  openerRows,
  returnRows,
};
if (JSON_OUT) {
  const fs = await import('node:fs');
  fs.writeFileSync(JSON_OUT, JSON.stringify(summary, null, 2));
}
console.log(`RUNS=${RUNS} chains=${CHAINS.length} openers=${CHAINS.length} returnCards=${RETURNS.length}`);
console.log(`livesWithOpener=${livesWithOpener}/${RUNS} (${summary.livesWithAnyOpenerPct}%) livesWithReturn=${livesWithEcho}/${RUNS} (${summary.livesWithAnyReturnPct}%) perLifeEchoMedian=${summary.perLifeEchoMedian}`);
console.log(`openerCoverage=${summary.openerCoverage}/${CHAINS.length} (${summary.openerCoveragePct}%) meanOpenerPct=${summary.openerMeanPct}%`);
console.log(`returnChainCoverage=${summary.returnChainCoverage}/${CHAINS.length} (${summary.returnChainCoveragePct}%) meanReturnPct=${summary.returnMeanPct}%`);
console.log(`首世前3年(16-18)≥2条新链回响: ${livesTwoEchoLife3y}/${RUNS} (${summary.livesTwoEchoLife3yPct}%)`);
console.log(`首个新链开头后3年内≥2条回响: ${livesTwoEchoAfterFirstOpen3y}/${RUNS} (${summary.livesTwoEchoAfterFirstOpen3yPct}%)`);
console.log(`首世任一3年窗口≥2条不同新链回响: ${livesAny3yWindow}/${RUNS} (${summary.livesAny3yWindowPct}%)`);
console.log(`单链开头后3年内收齐2幕: ${livesChainSelf3y}/${RUNS} (${summary.livesChainSelf3yPct}%)`);
console.log('openers:', openerRows.map((x) => `${x.chain}:${x.n}/${RUNS}(${x.pct}%)`).join(' '));
console.log('returns:', returnRows.map((x) => `${x.chain}:${x.n}/${RUNS}(${x.pct}%)`).join(' '));
