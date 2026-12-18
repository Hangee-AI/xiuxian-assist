/* G-06 · 节奏密度 40 世模拟（可复跑）
 *
 * 口径与 scripts/density-report.mjs 一致：
 *   - 取真实 newLife + rollSpirit + initWorld；已走完出身/择路（山门·剑修·断水），
 *     境界按 30/45/54 岁推到 1/2/3 层（与 density-report 的 REALM_AT 一致）。
 *   - 逐年 drawEvent + 选「最省年头」的可点选项 + 年拍余事 drawSideEvent（G-06 新排期，
 *     即 scenes.js 里主拍看完后、年结前那第二拍）+ spend(1, true) + gainMerit(1)，
 *     跑到大限；种子 = 20261216 + run * 2654435761，l.seed 显式写入，Date.now 固定。
 *   - 40 世可复现；改前（父提交）同一脚本跑出中位 58 张 / 17.1 分钟，与 LX-INT 记录一致。
 *
 * 用法：
 *   node scripts/sim-pace.mjs [--runs=40] [--seed=20261216] [--trace=0,1,2]
 *                             [--json=out.json] [--tsv=out.tsv] [--ids=ids.txt]
 *
 * 计时（A-15 统一口径）：450 字/分；含决策/转场每卡 +8 秒（6s 决策 + 2s 转场）。
 * 字数同时给两种：
 *   - density 口径：完全照 scripts/density-report.mjs 的 length 计数（含函数体按函数参数个数，
 *     历史基线 7,749 字即此口径，便于同口径对照）；
 *   - 实读口径：函数型正文按当前存档真算一遍字符串长度，贴近玩家实际读到的字。
 */
import fs from 'node:fs';
import * as life from '../../../src/life.js';
import { rollSpirit } from '../../../src/spirit.js';

const argv = process.argv.slice(2);
const EV = {};
for (const a of argv) {
  const m = /^--([\w-]+)=(.*)$/.exec(a);
  if (m) EV[m[1]] = m[2];
  const b = /^--([\w-]+)$/.exec(a);
  if (b && EV[b[1]] === undefined) EV[b[1]] = '1';
}
const RUNS = Math.max(1, Number(EV.runs || 40));
const BASE = Number(EV.seed || 20261216) >>> 0;
const TRACE = new Set(String(EV.trace || '').split(',').map((x) => Number(x)).filter((x) => Number.isFinite(x)));
const SCENES = ['map', 'gate', 'plaza', 'library', 'alchemy', 'sword', 'realm', 'forest', 'tribulation'];
const REALM_AT = [[30, 1], [45, 2], [54, 3]];
const REC_FROM = 18;
const CPM = 450;
const SEC_PER_CARD = 8; // 6s 决策 + 2s 转场（A-15）
const SIDE_ON = EV['no-side'] !== '1' && typeof life.drawSideEvent === 'function';

Date.now = () => 1700000000000; // 大限/出生戳固定，40 世可复现

function costOf(o) {
  const m = /[−-]\s*(\d+)\s*年/.exec(o.t || '');
  return m ? Number(m[1]) : 0;
}
/* 识别中文数字/无减号的耗年写法（余拍选轻选项时用；主拍仍按 density-report 原 costOf 口径） */
function yearsCostOf(o) {
  const t = o.t || '';
  if (/[−-]?\s*\d+\s*年/.test(t)) return 1;
  for (let i = 0; i < t.length; i++) {
    if (t[i] !== '年') continue;
    let j = i - 1;
    let hasNum = false;
    while (j >= 0 && /[一二两三四五六七八九十百]/.test(t[j])) { hasNum = true; j -= 1; }
    if (!hasNum) continue;
    const prev = j >= 0 ? t[j] : '';
    const next = t[i + 1] || '';
    if ('几明今当每这那上下前后半'.includes(prev)) continue;
    if (next === '的') continue;
    return 1;
  }
  return 0;
}
function hiddenSpendOf(o) {
  return /\bspend\s*\(/.test(String(o.fx || '')) ? 1 : 0;
}

function catOf(card) {
  const id = card.id || '';
  if (/^lg_/.test(id)) return 'ledger';
  if (/^s\d|^q2_|^ch\d/.test(id)) return 'story';
  if (/^o_pick|^goal_pick|^w_pick|^fate_pick|^lineage_pick/.test(id)) return 'pick';
  if (/^wx_|^dg_|^dc_|^ts_|^rv_|^w_/.test(id)) return 'way';
  if (/^a2_|^a2e/.test(id)) return 'mid';
  if (/^e_|^m_|^d_|^y_/.test(id) || card.early) return 'daily';
  if (/^c_/.test(id) || card.chain || card.seq > 1 || /_2$/.test(id)) return 'chain';
  return 'other';
}

function evalBody(card, state) {
  try {
    if (typeof card.body === 'function') return String(card.body(state) || '');
    return String(card.body || '');
  } catch { return String(card.body || ''); }
}

function oneLife(run) {
  const seed = ((BASE + run * 2654435761) >>> 0) || (run + 1);
  let rs = seed;
  const rnd = () => { rs = (rs * 1664525 + 1013904223) >>> 0; return rs / 4294967296; };
  const saved = Math.random;
  Math.random = rnd;
  const traceLines = [];
  try {
    const st = { merit: 0, done: {}, spirit: rollSpirit(), sword: null, tribulation: null, life: life.newLife() };
    const l = life.ensure(st);
    l.seed = seed;
    try { life.initWorld(st); } catch { /* 无世界也照跑 */ }
    l.origin = 'mountain'; l.originAt = 16;
    l.way = 'sword'; l.wayAt = 18;
    if (l.bag) l.bag.sword = l.bag.sword || 'duanshui';

    const seen = new Set();
    const ids = [];
    const row = {
      run, seed, end: 0, loops: 0,
      main: 0, side: 0, cards: 0, unique: 0, dup: 0, sideDup: 0, blank: 0,
      decisions: 0, multiChoice: 0, yearActions: 0,
      chars: 0, visChars: 0,
      rawParts: { title: 0, body: 0, opts: 0, res: 0 },
      visParts: { title: 0, body: 0, opts: 0, res: 0 },
      cats: {},
    };
    const bump = (k, n = 1) => { row.cats[k] = (row.cats[k] || 0) + n; };

    const takeCard = (card, scene, tag, step) => {
      const year = l.year;
      row.cards += 1;
      if (seen.has(card.id)) {
        row.dup += 1;
        if (tag === 'side') row.sideDup += 1;
      } else {
        seen.add(card.id);
        ids.push(card.id);
      }
      bump(catOf(card));
      if (tag === 'side') row.side += 1; else row.main += 1;

      const bodyNow = evalBody(card, st);
      const optsAll = card.opts || [];
      const optsLen = optsAll.reduce((a, o) => a + (o.t || '').length, 0);
      if (year >= REC_FROM) {
        row.rawParts.title += (card.title || '').length;
        row.rawParts.body += (card.body || '').length; // 与 density-report 完全同口径
        row.rawParts.opts += optsLen;
        row.visParts.title += (card.title || '').length;
        row.visParts.body += bodyNow.length;
        row.visParts.opts += optsLen;
      }
      const opts = optsAll.filter((o) => {
        if (!o.cond) return true;
        try { return !!o.cond(st); } catch { return false; }
      });
      if (year >= REC_FROM && opts.length) row.decisions += 1;
      if (year >= REC_FROM && opts.length >= 2) row.multiChoice += 1;

      let chosen = null, res = '';
      if (opts.length) {
        if (tag === 'side') {
          // 余拍是轻事：优先挑不耗年（无年数文案、结算里也不藏 spend）的选项
          opts.sort((a, b) => (yearsCostOf(a) + hiddenSpendOf(a)) - (yearsCostOf(b) + hiddenSpendOf(b)) || costOf(a) - costOf(b));
        } else {
          opts.sort((a, b) => costOf(a) - costOf(b)); // 主拍：density-report 原口径
        }
        chosen = opts[0];
        try { res = life.applyOption(st, chosen, card) || ''; } catch (e) { res = 'ERR:' + e.message; }
      } else {
        res = '';
      }
      if (year >= REC_FROM) {
        row.rawParts.res += String(res).length;
        row.visParts.res += String(res).length;
      }
      if (TRACE.has(run)) {
        const bodyLine = bodyNow.replace(/\s+/g, ' ').slice(0, 220);
        traceLines.push(`  [${year}岁 ${scene} ${tag === 'side' ? '余拍' : '主拍'}] ${card.id} · ${card.title || ''}`);
        if (bodyLine) traceLines.push(`      ${bodyLine}${bodyNow.length > 220 ? '…' : ''}`);
        traceLines.push(`      → 选「${chosen ? chosen.t : '（无可点选项）'}」${String(res).replace(/\s+/g, ' ').slice(0, 120)}`);
      }
    };

    let step = 0;
    let guard = 0;
    while (!life.isDead(st) && guard++ < 500) {
      for (const [y, v] of REALM_AT) if (l.year >= y) l.realm = Math.max(l.realm, v);
      let scene;
      if (step % 3 !== 2) scene = 'map';
      else scene = SCENES[(Math.floor(step / 3) % (SCENES.length - 1)) + 1];
      row.loops += 1;
      const year = l.year;
      const card = life.drawEvent(st, scene);
      if (card) takeCard(card, scene, 'main', step);
      else { row.blank += 1; if (TRACE.has(run)) traceLines.push(`  [${year}岁 ${scene}] （主拍空档）`); }
      // G-06 年拍余事：同一年主拍之后补一拍（不耗年；内部保证一年最多一次、只发新卡）
      if (SIDE_ON) {
        const side = life.drawSideEvent(st, scene);
        if (side) takeCard(side, scene, 'side', step);
      }
      if (year >= REC_FROM) row.yearActions += 1;
      if (!life.isDead(st)) life.spend(st, 1, true);
      if (!life.isDead(st)) life.gainMerit(st, 1);
      step += 1;
    }
    row.end = l.year;
    row.unique = seen.size;
    row.chars = row.rawParts.title + row.rawParts.body + row.rawParts.opts + row.rawParts.res;
    row.visChars = row.visParts.title + row.visParts.body + row.visParts.opts + row.visParts.res;
    row.ids = ids;
    return { row, traceLines };
  } finally {
    Math.random = saved;
  }
}

function quantile(arr, p) {
  if (!arr.length) return NaN;
  const a = [...arr].sort((x, y) => x - y);
  return a[Math.min(a.length - 1, Math.max(0, Math.floor((a.length - 1) * p)))];
}
const med = (arr) => {
  const a = [...arr].sort((x, y) => x - y);
  if (!a.length) return NaN;
  const m = Math.floor(a.length / 2);
  return a.length % 2 ? a[m] : Math.round((a[m - 1] + a[m]) / 2);
};
const mean = (arr) => arr.reduce((x, y) => x + y, 0) / (arr.length || 1);
const f1 = (n) => (Number.isFinite(n) ? n.toFixed(1) : '—');
const f2 = (n) => (Number.isFinite(n) ? n.toFixed(2) : '—');

const rows = [];
const traces = new Map();
for (let i = 0; i < RUNS; i++) {
  const { row, traceLines } = oneLife(i);
  rows.push(row);
  if (TRACE.has(i)) traces.set(i, traceLines);
}

const allIds = new Set();
const allCat = {};
const lifeCount = {};
for (const r of rows) {
  for (const id of r.ids) { allIds.add(id); lifeCount[id] = (lifeCount[id] || 0) + 1; }
  for (const [k, v] of Object.entries(r.cats)) allCat[k] = (allCat[k] || 0) + v;
}
fs.writeFileSync(process.env.LIFECOUNT_OUT || '/tmp/sim-pace-lifecount.json', JSON.stringify(lifeCount, null, 2));
const totalCards = rows.reduce((a, r) => a + r.cards, 0);
const totalDup = rows.reduce((a, r) => a + r.dup, 0);
const totalSideDup = rows.reduce((a, r) => a + r.sideDup, 0);
const sideCards = rows.reduce((a, r) => a + r.side, 0);
const rawMin = rows.map((r) => r.chars / CPM);
const visMin = rows.map((r) => r.visChars / CPM);
const inclMin = rows.map((r, i) => r.chars / CPM + r.cards * SEC_PER_CARD / 60);
const inclVisMin = rows.map((r) => r.visChars / CPM + r.cards * SEC_PER_CARD / 60);

const summary = {
  runs: RUNS,
  seedBase: BASE,
  cards: {
    median: med(rows.map((r) => r.cards)), p10: quantile(rows.map((r) => r.cards), 0.1),
    p90: quantile(rows.map((r) => r.cards), 0.9), min: Math.min(...rows.map((r) => r.cards)),
    max: Math.max(...rows.map((r) => r.cards)), mean: Number(f1(mean(rows.map((r) => r.cards)))),
    mainMedian: med(rows.map((r) => r.main)), sideMedian: med(rows.map((r) => r.side)),
  },
  dedup: {
    totalCards, uniquePerLifeMedian: med(rows.map((r) => r.unique)),
    repeatTotal: totalDup,
    repeatRatePct: Number(f2(totalCards ? totalDup / totalCards * 100 : 0)),
    dedupRatePct: Number(f2(totalCards ? (totalCards - totalDup) / totalCards * 100 : 0)),
    sideCards, sideRepeat: totalSideDup,
    distinctAcrossLives: allIds.size,
  },
  blankYears: rows.reduce((a, r) => a + r.blank, 0),
  decisions: {
    cardDecisionsMedian: med(rows.map((r) => r.decisions)),
    multiChoiceMedian: med(rows.map((r) => r.multiChoice)),
    yearActionsMedian: med(rows.map((r) => r.yearActions)),
    totalPerLifeMedian: med(rows.map((r) => r.decisions + r.yearActions)),
  },
  text: {
    densityCharsMedian: med(rows.map((r) => r.chars)),
    densityCharsMean: Number(f1(mean(rows.map((r) => r.chars)))),
    densityCharsTotal: rows.reduce((a, r) => a + r.chars, 0),
    visibleCharsMedian: med(rows.map((r) => r.visChars)),
    visibleCharsMean: Number(f1(mean(rows.map((r) => r.visChars)))),
    pureMinutesMedian: Number(f1(med(rawMin))),
    pureMinutesP10: Number(f1(quantile(rawMin, 0.1))),
    pureMinutesP90: Number(f1(quantile(rawMin, 0.9))),
    inclDecisionMinutesMedian: Number(f1(med(inclMin))),
    inclDecisionMinutesP10: Number(f1(quantile(inclMin, 0.1))),
    inclDecisionMinutesP90: Number(f1(quantile(inclMin, 0.9))),
    visiblePureMinutesMedian: Number(f1(med(visMin))),
    visibleInclDecisionMinutesMedian: Number(f1(med(inclVisMin))),
  },
  items: {
    title: rows.reduce((a, r) => a + r.rawParts.title, 0),
    body: rows.reduce((a, r) => a + r.rawParts.body, 0),
    opts: rows.reduce((a, r) => a + r.rawParts.opts, 0),
    res: rows.reduce((a, r) => a + r.rawParts.res, 0),
  },
  categories: allCat,
};

console.log(`== G-06 节奏密度 ${RUNS} 世（seed base ${BASE}，density-report 同口径 + 年拍余事）==`);
console.log(`每世事件卡：中位 ${summary.cards.median} · p10 ${summary.cards.p10} · p90 ${summary.cards.p90} · min ${summary.cards.min} · max ${summary.cards.max} · mean ${summary.cards.mean}`);
console.log(`  其中主拍中位 ${summary.cards.mainMedian} · 余拍中位 ${summary.cards.sideMedian}`);
console.log(`去重：每世唯一中位 ${summary.dedup.uniquePerLifeMedian} · ${RUNS} 世共抽 ${totalCards} 张，重复 ${totalDup} 张（重复卡占比 ${summary.dedup.repeatRatePct}% / 去重率 ${summary.dedup.dedupRatePct}%）· 余拍重复 ${totalSideDup} 张`);
console.log(`  跨 ${RUNS} 世见过的不同卡 id：${summary.dedup.distinctAcrossLives} 张`);
console.log(`空档年合计：${summary.blankYears}（${RUNS} 世）`);
console.log(`决策：可决策卡中位 ${summary.decisions.cardDecisionsMedian} · 多选卡(≥2 项)中位 ${summary.decisions.multiChoiceMedian} · 年度行动中位 ${summary.decisions.yearActionsMedian} · 决策点合计(卡+行动)中位 ${summary.decisions.totalPerLifeMedian}`);
console.log(`字数（density 口径）：中位 ${summary.text.densityCharsMedian} · 均值 ${summary.text.densityCharsMean} · 合计 ${summary.text.densityCharsTotal} 字（标题 ${summary.items.title} / 正文 ${summary.items.body} / 选项 ${summary.items.opts} / 结算 ${summary.items.res}）`);
console.log(`  时长（450 字/分）：纯阅读中位 ${summary.text.pureMinutesMedian} 分钟（p10 ${summary.text.pureMinutesP10} / p90 ${summary.text.pureMinutesP90}）· 含决策转场(+8s/卡)中位 ${summary.text.inclDecisionMinutesMedian} 分钟（p10 ${summary.text.inclDecisionMinutesP10} / p90 ${summary.text.inclDecisionMinutesP90}）`);
console.log(`字数（实读口径，函数正文代入）：中位 ${summary.text.visibleCharsMedian} 字 → 纯阅读 ${summary.text.visiblePureMinutesMedian} 分钟 · 含决策 ${summary.text.visibleInclDecisionMinutesMedian} 分钟`);
console.log(`分类（40 世合计）：${Object.entries(allCat).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}=${v}`).join(' ')}`);
console.log('');
console.log('RUN\tSEED\tEND\tMAIN\tSIDE\tCARDS\tUNIQ\tREP\tSIDE_REP\tBLANK\tDEC\tMULTI\tCHARS\tPURE_MIN\tINCL_MIN\tVIS_CHARS\tVIS_INCL_MIN\tCATS');
for (const r of rows) {
  const cats = Object.entries(r.cats).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}:${v}`).join(',');
  console.log([
    r.run, r.seed, r.end, r.main, r.side, r.cards, r.unique, r.dup, r.sideDup, r.blank,
    r.decisions, r.multiChoice, r.chars, f1(r.chars / CPM),
    f1(r.chars / CPM + r.cards * SEC_PER_CARD / 60), r.visChars,
    f1(r.visChars / CPM + r.cards * SEC_PER_CARD / 60), cats,
  ].join('\t'));
}

for (const [run, lines] of traces) {
  console.log(`\n== 逐世通读 · run ${run}（seed ${rows[run] ? rows[run].seed : ''}）==`);
  for (const ln of lines) console.log(ln);
}

if (EV.json) fs.writeFileSync(EV.json, JSON.stringify({ summary, lives: rows.map(({ ids, ...r }) => r) }, null, 2) + '\n');
if (EV.tsv) {
  const head = 'run\tseed\tend\tmain\tside\tcards\tunique\trepeat\tsideRepeat\tblank\tdecisions\tmultiChoice\tcharsRaw\tpureMin\tinclMin\tcharsVisible\tvisInclMin\tcats\n';
  const body = rows.map((r) => [
    r.run, r.seed, r.end, r.main, r.side, r.cards, r.unique, r.dup, r.sideDup, r.blank,
    r.decisions, r.multiChoice, r.chars, f1(r.chars / CPM),
    f1(r.chars / CPM + r.cards * SEC_PER_CARD / 60), r.visChars,
    f1(r.visChars / CPM + r.cards * SEC_PER_CARD / 60),
    Object.entries(r.cats).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}:${v}`).join(','),
  ].join('\t')).join('\n');
  fs.writeFileSync(EV.tsv, head + body + '\n');
}
if (EV.ids) fs.writeFileSync(EV.ids, [...allIds].sort().join('\n') + '\n');
