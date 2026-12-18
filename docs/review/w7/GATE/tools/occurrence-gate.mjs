/* W7-GATE · 新卡出现率三口径实测（只读，不改 src）。
 * 口径完全对齐 scripts/metrics-content.mjs / scripts/sim-pace.mjs 的 onePaceLife：
 *   300 世（seed base 20261216，前 40 世 = 40 世口径），主拍 drawEvent + 余拍 drawSideEvent。
 * 输出三种口径（按批次）：
 *   1) 单卡出现率：每张卡在 N 世中出现的世数占比（%）→ 均值 / 最低 / 最高 / ≥60% 张数
 *   2) 批次覆盖率（40 世）：批次内至少出现 1 次的卡数 / 批次卡数；并给「至少见 1 张本批卡的世数 / 40」
 *   3) 300 世覆盖率：300 世内至少出现 1 次的卡数 / 批次卡数；并给 300 世单卡均值
 *
 * 用法：node docs/review/w7/GATE/tools/occurrence-gate.mjs [--json=path] [--txt=path]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as life from '../../../../../src/life.js';
import { rollSpirit } from '../../../../../src/spirit.js';
import { EVENTS_EXT12 } from '../../../../../src/data_events_ext12.js';
import { EVENTS_EXT13 } from '../../../../../src/data_events_ext13.js';
import { EVENTS_EXT14 } from '../../../../../src/data_events_ext14.js';
import { EVENTS_EXT15 } from '../../../../../src/data_events_ext15.js';
import { EVENTS_EXT16 } from '../../../../../src/data_events_ext16.js';
import { LEDGER_OPENERS_EXT26, LEDGER_RETURNS_EXT26 } from '../../../../../src/data_ledger_ext26.js';
import { LEDGER_OPENERS_EXT27, LEDGER_RETURNS_EXT27 } from '../../../../../src/data_ledger_ext27.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const valOf = (k) => {
  const hit = argv.find((a) => a.startsWith(`--${k}=`));
  return hit ? hit.slice(k.length + 3) : null;
};

const PACE_BASE = 20261216;
const RUNS_40 = 40;
const RUNS_300 = 300;
const SCENES = ['map', 'gate', 'plaza', 'library', 'alchemy', 'sword', 'realm', 'forest', 'tribulation'];
const REALM_AT = [[30, 1], [45, 2], [54, 3]];
const REC_FROM = 18;
const SIDE_ON = typeof life.drawSideEvent === 'function';
Date.now = () => 1700000000000;

function costOf(o) {
  const m = /[−-]\s*(\d+)\s*年/.exec(o.t || '');
  return m ? Number(m[1]) : 0;
}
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

function onePaceLife(run, policy = 'costMin') {
  const seed = ((PACE_BASE + run * 2654435761) >>> 0) || (run + 1);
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

    const seen = new Set();
    const ids = [];
    const takeCard = (card, scene, tag) => {
      if (!seen.has(card.id)) { seen.add(card.id); ids.push(card.id); }
      const opts = (card.opts || []).filter((o) => {
        if (!o.cond) return true;
        try { return !!o.cond(st); } catch { return false; }
      });
      if (opts.length) {
        let chosen = null;
        if (policy === 'ledgerFirst') {
          if (/^lg_/.test(card.id || '')) {
            chosen = opts.find((o) => o.ledger) || opts[0];
          } else {
            if (tag === 'side') opts.sort((a, b) => (yearsCostOf(a) + hiddenSpendOf(a)) - (yearsCostOf(b) + hiddenSpendOf(b)) || costOf(a) - costOf(b));
            else opts.sort((a, b) => costOf(a) - costOf(b));
            chosen = opts.find((o) => o.ledger) || opts[0];
          }
        } else {
          if (tag === 'side') {
            opts.sort((a, b) => (yearsCostOf(a) + hiddenSpendOf(a)) - (yearsCostOf(b) + hiddenSpendOf(b)) || costOf(a) - costOf(b));
          } else {
            opts.sort((a, b) => costOf(a) - costOf(b));
          }
          chosen = opts[0];
        }
        try { life.applyOption(st, chosen, card); } catch { /* 与 sim-pace 同口径：选项异常不中断 */ }
      }
    };

    let step = 0;
    let guard = 0;
    while (!life.isDead(st) && guard++ < 500) {
      for (const [y, v] of REALM_AT) if (l.year >= y) l.realm = Math.max(l.realm, v);
      let scene;
      if (step % 3 !== 2) scene = 'map';
      else scene = SCENES[(Math.floor(step / 3) % (SCENES.length - 1)) + 1];
      const card = life.drawEvent(st, scene);
      if (card) takeCard(card, scene, 'main');
      if (SIDE_ON) {
        const side = life.drawSideEvent(st, scene);
        if (side) takeCard(side, scene, 'side');
      }
      if (!life.isDead(st)) life.spend(st, 1, true);
      if (!life.isDead(st)) life.gainMerit(st, 1);
      step += 1;
    }
    return ids;
  } finally {
    Math.random = saved;
  }
}

function runPolicy(policy) {
  const lives = [];
  for (let i = 0; i < RUNS_300; i++) lives.push(onePaceLife(i, policy));
  const countRuns = (idsPerLife, n) => {
    const cnt = {};
    for (let i = 0; i < n; i++) for (const id of idsPerLife[i]) cnt[id] = (cnt[id] || 0) + 1;
    return cnt;
  };
  return { lives, cnt40: countRuns(lives, RUNS_40), cnt300: countRuns(lives, RUNS_300) };
}
const primary = runPolicy('costMin');
const alt = runPolicy('ledgerFirst');
let lives = primary.lives, cnt40 = primary.cnt40, cnt300 = primary.cnt300;
const seenAll = new Set(Object.keys(cnt300));
const chainsOf = (obj) => Object.keys(obj);
const returnPrefixes = (obj) => chainsOf(obj).map((c) => `lg_lg_${c}_`);
const idMatches = (id, prefixes) => prefixes.some((p) => id.startsWith(p));
const matchedReturnIds = (prefixes, seen = seenAll) => [...seen].filter((id) => idMatches(id, prefixes));

const BATCH_DEFS = [
  {
    key: 'rare', label: 'R-18-01 稀有层（E-14/15/16）', source: 'data_events_ext12/13/14.js',
    ids: [...EVENTS_EXT12, ...EVENTS_EXT13, ...EVENTS_EXT14].map((c) => c.id), expected: 50,
  },
  {
    key: 'W7-E1', label: 'W7-E1 高光事件 30 张', source: 'data_events_ext15.js',
    ids: EVENTS_EXT15.map((c) => c.id), expected: 30,
  },
  {
    key: 'W7-E4', label: 'W7-E4 新回响链 14 条 44 张', source: 'data_ledger_ext26.js', kind: 'ledger',
    ids: [...LEDGER_OPENERS_EXT26.map((c) => c.id), ...matchedReturnIds(returnPrefixes(LEDGER_RETURNS_EXT26))],
    expected: LEDGER_OPENERS_EXT26.length + Object.values(LEDGER_RETURNS_EXT26).reduce((a, b) => a + b.length, 0),
  },
  {
    key: 'W7-E5', label: 'W7-E5 核心 12 人 48 张', source: 'data_ledger_ext27.js + data_events_ext16.js', kind: 'ledger',
    ids: [...LEDGER_OPENERS_EXT27.map((c) => c.id), ...matchedReturnIds(returnPrefixes(LEDGER_RETURNS_EXT27)), ...EVENTS_EXT16.map((c) => c.id)],
    expected: LEDGER_OPENERS_EXT27.length + Object.values(LEDGER_RETURNS_EXT27).reduce((a, b) => a + b.length, 0) + EVENTS_EXT16.length,
  },
];

const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
const r1 = (n) => Math.round(n * 10) / 10;
const r2 = (n) => Math.round(n * 100) / 100;

const allEventsIds = (life.EVENTS || []).map((c) => c.id);
const batchResult = (def, state) => {
  const { lives, cnt40, cnt300 } = state;
  const n = def.expected;
  const ids = [...new Set(def.ids)];
  if (def.kind === 'ledger' && state === alt) {
    const extra = matchedReturnIds(returnPrefixes(def.key === 'W7-E4' ? LEDGER_RETURNS_EXT26 : LEDGER_RETURNS_EXT27), new Set(Object.keys(cnt300)));
    for (const id of extra) if (!ids.includes(id)) ids.push(id);
  }
  const rates40 = ids.map((id) => (cnt40[id] || 0) / RUNS_40 * 100);
  const rates300 = ids.map((id) => (cnt300[id] || 0) / RUNS_300 * 100);
  const worlds40 = lives.slice(0, RUNS_40).filter((idsInLife) => idsInLife.some((id) => ids.includes(id))).length;
  const worlds300 = lives.filter((idsInLife) => idsInLife.some((id) => ids.includes(id))).length;
  const seen40 = ids.filter((id) => cnt40[id] > 0).length;
  const seen300 = ids.filter((id) => cnt300[id] > 0).length;
  return {
    key: def.key,
    label: def.label,
    source: def.source,
    cards: n,
    matched_unique_ids: ids.length,
    unresolved_expected: n - ids.length,
    // 口径 1：单卡出现率（% of lives containing this card）
    single_card: {
      rate40_mean_pct: r1(mean(rates40)),
      rate40_min_pct: r1(Math.min(...rates40)),
      rate40_max_pct: r1(Math.max(...rates40)),
      rate40_ge60_count: rates40.filter((x) => x >= 60).length,
      rate40_ge60_pct: r2(rates40.filter((x) => x >= 60).length / n * 100),
      rate300_mean_pct: r1(mean(rates300)),
      rate300_min_pct: r1(Math.min(...rates300)),
      rate300_max_pct: r1(Math.max(...rates300)),
      rate300_ge60_count: rates300.filter((x) => x >= 60).length,
    },
    // 口径 2：批次覆盖率（40 世）
    batch_coverage_40: {
      cards_seen: seen40,
      cards_total: n,
      card_coverage_pct: r1(seen40 / n * 100),
      lives_with_any: worlds40,
      life_coverage_pct: r1(worlds40 / RUNS_40 * 100),
      missing_ids: ids.filter((id) => !(cnt40[id] > 0)),
    },
    // 口径 3：300 世覆盖率
    coverage_300: {
      cards_seen: seen300,
      cards_total: n,
      card_coverage_pct: r1(seen300 / n * 100),
      lives_with_any: worlds300,
      life_coverage_pct: r1(worlds300 / RUNS_300 * 100),
      missing_ids: ids.filter((id) => !(cnt300[id] > 0)),
    },
    per_card_40: ids.map((id) => ({ id, count40: cnt40[id] || 0, rate40_pct: r1((cnt40[id] || 0) / RUNS_40 * 100), count300: cnt300[id] || 0, rate300_pct: r1((cnt300[id] || 0) / RUNS_300 * 100) })),
  };
};

const out = {
  schema: 'lingxu.w7-gate.occurrence/1',
  generated_at: new Date().toISOString(),
  method: 'scripts/metrics-content.mjs onePaceLife 同口径；300 世 seed base 20261216，前 40 世为 40 世口径',
  runs: { n40: RUNS_40, n300: RUNS_300 },
  event_pool_total: (life.EVENTS || []).length,
  all_events: {
    cards_seen_40: allEventsIds.filter((id) => cnt40[id] > 0).length,
    cards_seen_300: allEventsIds.filter((id) => cnt300[id] > 0).length,
    total: allEventsIds.length,
    coverage_40_pct: r1(allEventsIds.filter((id) => cnt40[id] > 0).length / allEventsIds.length * 100),
    coverage_300_pct: r1(allEventsIds.filter((id) => cnt300[id] > 0).length / allEventsIds.length * 100),
  },
  batches: BATCH_DEFS.map((d) => batchResult(d, primary)),
  batches_ledger_first: BATCH_DEFS.map((d) => batchResult(d, alt)),
};

const txt = [];
txt.push('== W7-GATE 新卡出现率三口径（onePaceLife，300 世，前 40 世=40 世）==');
txt.push(`事件池 ${out.event_pool_total} 张：40 世覆盖 ${out.all_events.cards_seen_40}/${out.all_events.total}（${out.all_events.coverage_40_pct}%）· 300 世覆盖 ${out.all_events.cards_seen_300}/${out.all_events.total}（${out.all_events.coverage_300_pct}%）`);
for (const b of out.batches) {
  txt.push('');
  txt.push(`[${b.key}] ${b.label} · ${b.cards} 张（${b.source}）`);
  txt.push(`  口径1 单卡出现率：40 世均值 ${b.single_card.rate40_mean_pct}%（${b.single_card.rate40_min_pct}%–${b.single_card.rate40_max_pct}%），≥60% 的卡 ${b.single_card.rate40_ge60_count}/${b.cards}（${b.single_card.rate40_ge60_pct}%）；300 世均值 ${b.single_card.rate300_mean_pct}%（${b.single_card.rate300_min_pct}%–${b.single_card.rate300_max_pct}%），≥60% ${b.single_card.rate300_ge60_count}/${b.cards}`);
  txt.push(`  口径2 批次覆盖率（40 世）：卡片覆盖 ${b.batch_coverage_40.cards_seen}/${b.cards}（${b.batch_coverage_40.card_coverage_pct}%）；有卡世 ${b.batch_coverage_40.lives_with_any}/40（${b.batch_coverage_40.life_coverage_pct}%）${b.batch_coverage_40.missing_ids.length ? `；缺 ${b.batch_coverage_40.missing_ids.join(',')}` : ''}`);
  txt.push(`  口径3 300 世覆盖率：卡片覆盖 ${b.coverage_300.cards_seen}/${b.cards}（${b.coverage_300.card_coverage_pct}%）；有卡世 ${b.coverage_300.lives_with_any}/300（${b.coverage_300.life_coverage_pct}%）${b.coverage_300.missing_ids.length ? `；缺 ${b.coverage_300.missing_ids.join(',')}` : ''}`);
}
txt.push('');
txt.push('== 对照口径：接账优先（选项优先带 ledger 标记；E1/E4/E5 探针口径，非 metrics:gate/sim-pace 口径）==');
for (const b of out.batches_ledger_first) {
  const p = out.batches.find((x) => x.key === b.key);
  txt.push(`[${b.key}] 单卡40世均值 ${b.single_card.rate40_mean_pct}%（${b.single_card.rate40_min_pct}%–${b.single_card.rate40_max_pct}%，≥60% ${b.single_card.rate40_ge60_count}/${b.cards}）· 批次覆盖40 ${b.batch_coverage_40.cards_seen}/${b.cards}（${b.batch_coverage_40.card_coverage_pct}%）· 300世覆盖 ${b.coverage_300.cards_seen}/${b.cards}（${b.coverage_300.card_coverage_pct}%）· 300世均值 ${b.single_card.rate300_mean_pct}% | 主口径: 40均值 ${p.single_card.rate40_mean_pct}% / 40覆盖 ${p.batch_coverage_40.card_coverage_pct}% / 300覆盖 ${p.coverage_300.card_coverage_pct}%`);
}
const jsonPath = valOf('json') || path.join(ROOT, 'json', 'occurrence-gate.json');
const txtPath = valOf('txt') || path.join(ROOT, 'logs', 'occurrence-gate.log');
fs.mkdirSync(path.dirname(jsonPath), { recursive: true });
fs.mkdirSync(path.dirname(txtPath), { recursive: true });
fs.writeFileSync(jsonPath, JSON.stringify(out, null, 2) + '\n');
fs.writeFileSync(txtPath, txt.join('\n') + '\n');
console.log(txt.join('\n'));
