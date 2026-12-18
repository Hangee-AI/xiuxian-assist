#!/usr/bin/env node
/* W7-A6 · 首小时「惊喜点」40 世模拟
 *
 * 用法：node scripts/sim-first-hour.mjs [--runs=40] [--policy=light|first|ledger] [--json=path] [--verbose]
 *
 * 口径（与 docs/handoff/W7/A6.md / REPORT_W7-A6.md 一致）：
 *   - 窗口：16–22 岁（含 22 岁；从 16 岁起算 6 个完整年头）。
 *   - 走真实 life.js：first-run 首卡 drawEvent('gate')；之后每年 spend(1) 走年度钟，
 *     主拍 drawEvent(scene) + 年拍余事 drawSideEvent(scene)；选项按 policy 选。
 *   - 默认 policy=light：有记账选项先接账，否则优先不耗年头的可点选项（与 sim-pace 的
 *     「最省年头」口径一致），再否则第一个可点项。first=总选第一个可点项（压力口径）。
 *   - 五个惊喜点：
 *       ① 回响/旧事  = 旧事回望卡（echo_* 或 echoYear）或账本回响 lg_lg_*
 *       ② 人物重逢  = 既有再遇/故人回归卡（e_charm_2 / e_fox_2 / e_lib_letter_2 / e_beggar_2 /
 *                      rv_meet_2 / n_xiao3 / a2_old_rival / c_herb_return / c_cat_again / n_*2 等）
 *       ③ 账本选择  = 账本开头/到期卡上出现可选记账项（LEDGER_OPENERS 或 opts 含 ledger）
 *       ④ 试炼/破境  = 22 岁宗门大比被点名（年度钟 dsl due；不靠抽卡）或破境成功
 *       ⑤ 本世高光卡 = a2e15_* 高光事件 30 张池
 *   - 退出码：五项任一项命中率 <90% 或全五项命中率 <90% → 1；否则 0。
 *   - 只 import ../src/life.js；不碰 DOM / localStorage / 网络；不改任何数据文件。
 */
import * as life from '../src/life.js';

const argOf = (k, d) => {
  const hit = process.argv.find((a) => a.startsWith(`--${k}=`));
  return hit ? hit.slice(k.length + 3) : d;
};
const RUNS = Math.max(1, Number(argOf('runs', 40)) || 40);
const POLICY = String(argOf('policy', 'light'));
const JSON_OUT = argOf('json', '');
const NO_GUIDE = process.argv.includes('--no-guide');
const VERBOSE = process.argv.includes('--verbose');
const WINDOW = { from: life.START_YEAR, to: 22 };
const ELEMENTS = ['fire', 'wood', 'water', 'metal', 'earth'];
const ROUTE = ['map', 'plaza', 'forest', 'library', 'alchemy', 'gate', 'sword'];
const BEATS = ['echo', 'reunion', 'ledger', 'trial', 'highlight'];
const BEAT_NAMES = {
  echo: '回响/旧事', reunion: '人物重逢', ledger: '账本选择',
  trial: '试炼/破境', highlight: '本世高光卡',
};
const ECHO_RE = /^(?:echo_(?:evil|bond|omen)\d?_|echo_(?:origin|way|goal|resolve|road)_|lg_lg_)/;
const REUNION_RE = /^(?:e_(?:charm|fox|beggar|lib_letter)_2|rv_meet_2|n_xiao3|a2_old_rival|c_herb_return|c_cat_again|c_zhao_bar|n_shen2|n_chen2|n_zhao2|n_nvzi2|n_laozu2)$/;
const LEDGER_IDS = new Set((life.LEDGER_OPENERS || []).map((e) => e.id));

function withSeed(seed, fn) {
  const saved = Math.random;
  let x = (seed >>> 0) || 1;
  Math.random = () => { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; };
  try { return fn(); } finally { Math.random = saved; }
}

function makeState(seed) {
  const state = {
    merit: 0, done: {},
    spirit: { element: ELEMENTS[seed % ELEMENTS.length], purity: 60, gradeKey: 'up', traits: [] },
  };
  const l = life.ensure(state);
  l.seed = ((seed * 2654435761) >>> 0) || 1;
  l.bornAt = 1700000000000 + (seed % 1000);
  return state;
}

/* 与 drawSideEvent 的 costsYears 同口径：选项文本/结算里是否暗中耗年 */
function costsYears(o) {
  const t = o.t || '';
  if (/[−-]?\s*\d+\s*年/.test(t)) return true;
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
    return true;
  }
  return false;
}
function isLight(o) {
  return !costsYears(o) && !/\bspend\s*\(/.test(String(o.fx || ''));
}

function availableOpts(state, card) {
  return (card.opts || []).filter((o) => {
    if (!o.cond) return true;
    try { return !!o.cond(state); } catch { return false; }
  });
}

function pickOpt(state, card) {
  const list = availableOpts(state, card);
  if (!list.length) return null;
  if (POLICY !== 'first') {
    const led = list.find((o) => o.ledger);
    if (led) return led;
  }
  if (POLICY === 'light') {
    const light = list.find(isLight);
    if (light) return light;
  }
  return list[0];
}

function applyAndClear(state, opt, card) {
  life.applyOption(state, opt, card);
  life.takeSpent();
}

function classifyCard(card) {
  const id = String(card && card.id || '');
  const out = [];
  if (ECHO_RE.test(id) || card.echoYear) out.push('echo');
  if (REUNION_RE.test(id)) out.push('reunion');
  if (LEDGER_IDS.has(id) || (card.opts || []).some((o) => o.ledger)) out.push('ledger');
  if (card.trial) out.push('trial');
  if (id.startsWith('a2e15_')) out.push('highlight');
  return out;
}

function isGuided(l, key, y) {
  if (l.flags[`fhGuide_${key}`] === y) return true;
  if (key === 'reunion' && l.flags.fhGuide_reunion === y) return true;
  return false;
}

function runLife(seed) {
  return withSeed(seed, () => {
    const st = makeState(seed);
    const l = life.ensure(st);
    if (NO_GUIDE) l.flags.fhGuideOff = 1;
    const hit = {};
    const cards = [];
    let loops = 0;
    let lastInWindowYear = life.START_YEAR;
    const note = (key, y, via, guided) => {
      if (!hit[key] && Number.isFinite(y) && y <= WINDOW.to && y >= WINDOW.from) {
        hit[key] = { y, via, guided: !!guided, source: guided ? 'guide' : 'natural' };
      }
    };
    const noteCard = (card, y, where) => {
      if (!card) return;
      const keys = classifyCard(card);
      for (const k of BEATS) {
        if (isGuided(l, k, y) && !keys.includes(k)) keys.push(k);
      }
      for (const k of keys) note(k, y, card.id, isGuided(l, k, y));
      if (y <= WINDOW.to) {
        cards.push({
          y, where, id: card.id, title: card.title || '',
          keys, guided: keys.some((k) => isGuided(l, k, y)),
        });
      }
    };
    const noteState = () => {
      const ty = Number(l.flags.fhTrialAt) || 0;
      if (ty && ty <= WINDOW.to) note('trial', ty, 'dsl_due', false);
      if (life.dslIsDue(st) && l.year <= WINDOW.to) note('trial', l.year, 'dsl_due', false);
      if ((l.realm || 0) > 0 && l.realmAt && l.realmAt <= WINDOW.to) note('trial', l.realmAt, 'breakthrough', false);
      if ((l.flags.fhBreakAt || 0) <= WINDOW.to && l.flags.fhBreakAt) note('trial', l.flags.fhBreakAt, 'breakthrough', false);
    };

    // first-run：16 岁第一张卡在 gate
    const c0 = life.drawEvent(st, 'gate');
    if (c0) {
      noteCard(c0, l.year, 'first');
      const opt = pickOpt(st, c0);
      if (opt) applyAndClear(st, opt, c0);
    }
    noteState();
    let guard = 0;
    while (!life.isDead(st) && l.year <= WINDOW.to && guard++ < 30) {
      loops += 1;
      life.spend(st, 1, true);
      life.takeSpent();
      noteState();
      if (life.isDead(st) || l.year > WINDOW.to) break;
      lastInWindowYear = l.year;
      const scene = ROUTE[(l.year + seed) % ROUTE.length];
      const main = life.drawEvent(st, scene);
      if (main) {
        noteCard(main, l.year, 'main');
        const opt = pickOpt(st, main);
        if (opt) applyAndClear(st, opt, main);
        noteState();
      }
      if (life.isDead(st) || l.year > WINDOW.to) break;
      lastInWindowYear = l.year;
      const side = life.drawSideEvent(st, scene);
      if (side) {
        noteCard(side, l.year, 'side');
        const opt = pickOpt(st, side);
        if (opt) applyAndClear(st, opt, side);
        noteState();
      }
    }
    noteState();
    const status = life.firstHourStatus(st);
    // 若某类只在状态里命中（例如扣除选项已推进年岁），按窗口末补记
    for (const k of BEATS) {
      if (!hit[k] && status.items[k].hit) {
        hit[k] = { y: lastInWindowYear, via: status.items[k].via || 'state', guided: false, source: 'natural' };
      }
    }
    return {
      seed,
      endYear: l.year,
      loops,
      lastInWindowYear,
      hit,
      cards,
      allHit: BEATS.every((k) => !!hit[k]),
      hitN: BEATS.filter((k) => !!hit[k]).length,
      fallbackReunion: !!l.flags.fhReunionFallback,
      guideN: Number(l.flags.fhGuideN) || 0,
      status,
    };
  });
}

function pct(n, d) { return d ? `${Math.round((n / d) * 100)}%` : '—'; }
function median(nums) {
  const a = nums.filter(Number.isFinite).sort((x, y) => x - y);
  if (!a.length) return null;
  const m = Math.floor(a.length / 2);
  return a.length % 2 ? a[m] : Math.round((a[m - 1] + a[m]) / 2);
}
function range(nums) {
  const a = nums.filter(Number.isFinite);
  return a.length ? `${Math.min(...a)}–${Math.max(...a)}` : '—';
}

console.log(`W7-A6 首小时 40 世模拟 · runs=${RUNS} · policy=${POLICY}${NO_GUIDE ? ' · guide=off' : ''} · 窗口 ${WINDOW.from}–${WINDOW.to} 岁`);
const rows = [];
for (let i = 0; i < RUNS; i++) rows.push(runLife(9001 + i * 137));

const summary = {
  tool: 'sim-first-hour.mjs', runs: RUNS, policy: POLICY, window: WINDOW,
  beats: {}, allHit: 0, avgGuideN: 0, maxGuideN: 0, fallbackReunion: 0, rows: [],
};
for (const r of rows) {
  const line = [
    r.seed,
    `${WINDOW.from}→${r.endYear}`,
    `${r.hitN}/5`,
    ...BEATS.map((k) => (r.hit[k] ? `${r.hit[k].y}${r.hit[k].guided ? 'g' : ''}` : '—')),
    `guides=${r.guideN}`,
    r.fallbackReunion ? 'fallback' : '',
  ].join(' | ');
  summary.rows.push({
    seed: r.seed, endYear: r.endYear, hitN: r.hitN,
    hit: Object.fromEntries(BEATS.map((k) => [k, r.hit[k] || null])),
    guideN: r.guideN, fallbackReunion: r.fallbackReunion,
    cards: r.cards.map((c) => `${c.y}:${c.id}${c.guided ? '*' : ''}`),
  });
  if (VERBOSE) console.log(line);
}

console.log('\n逐项触发率（40 世，窗口内命中 / 40）：');
console.log('惊喜点 | 命中 | 触发率 | 首见(岁) | 中位 | 引导/自然 | 降级');
for (const k of BEATS) {
  const hs = rows.map((r) => r.hit[k]).filter(Boolean);
  const guided = hs.filter((h) => h.guided).length;
  const fallback = k === 'reunion'
    ? hs.filter((h) => /^n_/.test(String(h.via || '')) || h.via === 'fhReunion').length
    : 0;
  summary.beats[k] = {
    name: BEAT_NAMES[k], hit: hs.length, rate: Math.round((hs.length / RUNS) * 1000) / 10,
    first: range(hs.map((h) => h.y)), median: median(hs.map((h) => h.y)),
    guided, natural: hs.length - guided, fallback,
    via: [...new Set(hs.map((h) => h.via))].slice(0, 8),
  };
  console.log(`${k} ${BEAT_NAMES[k]} | ${hs.length}/${RUNS} | ${pct(hs.length, RUNS)} | ${range(hs.map((h) => h.y))} | ${median(hs.map((h) => h.y)) ?? '—'} | ${guided}/${hs.length - guided} | ${fallback}`);
}
const all = rows.filter((r) => r.allHit).length;
const avgGuide = rows.reduce((s, r) => s + r.guideN, 0) / RUNS;
summary.allHit = all;
summary.avgGuideN = Math.round(avgGuide * 100) / 100;
summary.maxGuideN = Math.max(...rows.map((r) => r.guideN));
summary.fallbackReunion = rows.filter((r) => r.fallbackReunion).length;
console.log(`\n五项全中：${all}/${RUNS}（${pct(all, RUNS)}）`);
console.log(`引导槽占用：平均 ${avgGuide.toFixed(2)} 槽/世 · 最多 ${summary.maxGuideN} 槽/世 · 人物重逢降级 ${summary.fallbackReunion} 世`);

console.log('\n逐世明细：seed | 年岁 | 命中 | echo | reunion | ledger | trial | highlight | guides | 降级');
for (let i = 0; i < rows.length; i++) {
  const r = rows[i];
  console.log([
    r.seed,
    `${WINDOW.from}→${r.endYear}`,
    `${r.hitN}/5`,
    ...BEATS.map((k) => (r.hit[k] ? `${r.hit[k].y}${r.hit[k].guided ? 'g' : ''}` : '—')),
    `guides=${r.guideN}`,
    r.fallbackReunion ? 'fallback' : '',
  ].join(' | '));
}

let bad = 0;
for (const k of BEATS) {
  const n = summary.beats[k].hit;
  if (n / RUNS < 0.9) { console.log(`FAIL ${k} ${BEAT_NAMES[k]} 命中率 ${pct(n, RUNS)} < 90%`); bad += 1; }
  else console.log(`PASS ${k} ${BEAT_NAMES[k]} 命中率 ${pct(n, RUNS)} ≥ 90%`);
}
if (all / RUNS < 0.9) { console.log(`FAIL 五项全中率 ${pct(all, RUNS)} < 90%`); bad += 1; }
else console.log(`PASS 五项全中率 ${pct(all, RUNS)} ≥ 90%`);

if (JSON_OUT) {
  const fs = await import('node:fs');
  const path = await import('node:path');
  fs.mkdirSync(path.dirname(JSON_OUT), { recursive: true });
  fs.writeFileSync(JSON_OUT, JSON.stringify(summary, null, 2));
  console.log(`\nJSON → ${JSON_OUT}`);
}
console.log(`\n================ 汇总 ================\nPASS ${BEATS.length + 1 - bad} · FAIL ${bad}`);
process.exit(bad ? 1 : 0);
