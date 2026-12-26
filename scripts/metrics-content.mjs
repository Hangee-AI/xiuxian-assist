/* 灵墟 · 1.0 内容指标门禁（W6-03 / W8-A4 FINAL）
 * ----------------------------------------------------------------------------
 * 只读：不改游戏逻辑、不写 src/，只读取运行时数据并跑既有模拟口径。
 * 一次输出 JSON + Markdown 人读摘要；--gate 时任一「硬门槛」越界退出码 1。
 *
 * 口径来源：
 *   - R-19-01（2026-12-19 最终口径，唯一对外口径；取代 R-18-06 / R-18-08 的旧数）：
 *     事件 755 / 开篇 68 / 回响链 72 / data 中文字 385,679 / 单世 129 卡 /
 *     纯读 77（实读 80）/ 含决策 95（实读 98）/ 重复 0.04% / 开篇覆盖 66/68 = 97.1%
 *   - 节奏硬门槛：卡面（40 世中位卡 ≥80、纯读 60–90、含决策 [70,105]、重复 ≤2%、空档年 0）
 *   - 新卡出现率分层：R-18-01（常规层 40 世单卡 ≥60% 达标率披露；
 *     稀有层 E-14/15/16 = 300 世覆盖 100% + 300 世均值 ≥30% + 40 世覆盖 100%）
 *   - 十二结局：R-18-02（1.0 指标 = 280 世 / 7 seed 12/12；默认 seed 40 世 10/12 不保底，同时披露）
 *   - 开篇覆盖：R-19-01 接受 66/68 = 97.1%（余 2 条为特殊条件卡，定向可触发）
 *
 * 用法：
 *   node scripts/metrics-content.mjs                 # 生成 JSON + MD（报告模式，退出 0）
 *   node scripts/metrics-content.mjs --gate          # 门禁模式：硬门槛越界退出 1
 *   node scripts/metrics-content.mjs --json=out.json --md=out.md
 *   node scripts/metrics-content.mjs --out-dir=docs/handoff
 *
 * 输出默认落：docs/handoff/metrics-0.4.0.{json,md}
 *
 * 硬门槛 vs 只披露（详见输出 JSON 的 gates[].hard）：
 *   硬门槛：R-18-06 内容量 ±0；节奏区间；R-18-01 稀有层三项；R-18-02 280 世 12/12；
 *           账本开头 300 世覆盖 100%。
 *   只披露：300 世全事件卡覆盖（卡面目标 100%，当前 life 口径实测明显低于 100%，见报告待拍板）、
 *           常规层 40 世单卡 ≥60% 达标率、300 世心事叫住率、默认 seed 40 世结局 10/12。
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const fromRoot = (p) => import(pathToFileURL(path.join(ROOT, p)).href);

const life = await fromRoot('src/life.js');
const { rollSpirit } = await fromRoot('src/spirit.js');
const codex = await fromRoot('src/codex.js');
const { EVENTS_EXT12 } = await fromRoot('src/data_events_ext12.js');
const { EVENTS_EXT13 } = await fromRoot('src/data_events_ext13.js');
const { EVENTS_EXT14 } = await fromRoot('src/data_events_ext14.js');
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));

const argv = process.argv.slice(2);
const has = (k) => argv.includes(`--${k}`);
const valOf = (k) => {
  const hit = argv.find((a) => a.startsWith(`--${k}=`));
  return hit ? hit.slice(k.length + 3) : null;
};
const GATE = has('gate');
if (has('help') || argv.includes('-h')) {
  console.log('用法：node scripts/metrics-content.mjs [--gate] [--json=path] [--md=path] [--out-dir=dir]');
  process.exit(0);
}

/* ------------------------------ 常量（R-19-01 FINAL） ------------------------------ */
/* R-19-01 最终对外口径（2026-12-19；旧 687 / 322,508 / 42 / 46 / 118 卡 / 纯读 65 / 含决策 81 全部作废） */
const R1901 = {
  wordCount: 385679,
  legacyWordCountR1808: 322508,
  pureReadPolicy: '实读 ≥60 分、含决策中位 ≥70 分；raw 仅披露；含决策上限 105（R-19-01）',
  endingsPolicy: '1.0 正式版 280 世 12/12 + 合并最高 11.43%；单 seed 最坏 22.5% 如实披露，不承诺每 seed ≤17.5%',
};

/* R-27（2026-12-22）内容增强基线：H-01 首三年 21 张 + H-02 四景 24 张接入后的实测口径。
   旧 R-19-01 口径（R1901/R1806）原样保留，不改历史基线；对外同时披露「旧→新」两套数字。 */
const R27 = {
  events: 801,
  ledgerOpeners: 69,
  echoChains: 73,
  dataCjkChars: 402327,
  note: 'R-27 旧→新：事件 755→801（rc.5 漂移 +1、新卡 +45）· 开篇 68→69（rc.5 漂移 +1）· 回响链 72→73（rc.5 漂移 +1）· data 中文 385,679→402,327（rc.5 漂移 +1,196、新卡 +15,452）',
};

/* R-28（2026-12-22）批 2 内容基线：H-03 暮年/回响 25 张 + H-04 3 条人物账本链 9 卡 + 10 条心事接入后的实测口径。
   历史基线 R1901 / R27 原样保留；对外同时披露「R-19-01 → R-27 → R-28」三组数字。 */
const R28 = {
  events: 829,
  minds: 275,
  ledgerOpeners: 72,
  echoChains: 76,
  dataCjkChars: 413994,
  note: 'R-28 旧→新：R-19-01 755/385,679/68/72 → R-27 801/402,327/69/73 → R-28 829/413,994/72/76（H-03 +25 事件、H-04 +3 账本链 9 卡 +10 心事；R-27→R-28 新增 11,667 字）',
};

/* R-34（2026-12-26）内容减法基线：删 89 张 A 类短填充（EVENT_AUDIT_R34.md）+ H-02 19 张折页文案压缩。
   历史基线 R1901 / R27 / R28 / R1806 原样保留不改；对外披露「R-19-01 → R-27 → R-28 → R-34」旧→新。 */
const R34 = {
  events: 740,
  minds: 275,
  ledgerOpeners: 72,
  echoChains: 76,
  dataCjkChars: 380378,
  note: 'R-34 旧→新：事件 829→740（A 删 89：a2e3 29 / a2e9 18 / a2e6 24 / a2e2 18；稀有层 E-14/15/16 50 张、链/骨架/结局/H 轨 0 删）· 心事 275 / 开篇 72 / 回响链 76 不变 · data 中文 413,994→380,378（删卡 + H-02 19 张折页文案压缩）',
};

const R1806 = {
  events: 755,
  minds: 265,
  people: 44,
  peopleOrder: 27,
  npcs: 11,
  ledgerOpeners: 68,
  echoChains: 72,
  storyChapters: 4,
  storyNodes: 54,
  codexCategories: 10,
  codexTotal: 244,
  codexDedup: 190,
  dataCjkChars: 385679, // R-19-01
  pace40: {
    medianCards: 129,
    pureMinutes: 77,
    inclDecisionMinutes: 95,
    visiblePureMinutes: 80,
    visibleInclDecisionMinutes: 98,
    repeatRatePct: 0.04,
    blankYears: 0,
  },
};

/* 节奏硬门槛（卡面；R-19-01 含决策上限放宽到 105，区间 [70,105]） */
const PACE_LIMITS = {
  medianCardsMin: 80,
  pureMinutes: [60, 90],
  inclDecisionMinutes: [70, 105],
  visiblePureMinutes: [60, 90],
  visibleInclDecisionMinutes: [70, 105],
  repeatRatePctMax: 2,
  blankYears: 0,
};

/* 新卡稀有层（R-18-01）：E-14 / E-15 / E-16 = 50 张 */
const RARE_BATCHES = [
  { key: 'E-14', file: 'src/data_events_ext12.js', list: EVENTS_EXT12 },
  { key: 'E-15', file: 'src/data_events_ext13.js', list: EVENTS_EXT13 },
  { key: 'E-16', file: 'src/data_events_ext14.js', list: EVENTS_EXT14 },
];
const RARE_IDS = new Set(RARE_BATCHES.flatMap((b) => b.list.map((c) => c.id)));
const REGULAR_CATS = new Set(['daily', 'mid', 'other', 'way', 'story', 'ledger', 'chain']);

/* 十二结局（R-18-02） */
const ENDING_KEYS = ['stele', 'return', 'push', 'back', 'nameless', 'thunder', 'out', 'bound', 'well', 'lamp', 'demon', 'heir'];
const ENDING_LABELS = {
  stele: '碑', return: '还', push: '推', back: '回', nameless: '无名', thunder: '雷',
  out: '出', bound: '账', well: '井', lamp: '灯', demon: '魔', heir: '传',
};
const ENDINGS_DEFAULT_SEED = 20261216;
const ENDINGS_MULTI_SEEDS = [1, 2, 3, 4, 5, 100, 999]; // GATE-040 口径：7 seed × 40 = 280 世

/* 模拟常量（与 scripts/sim-pace.mjs / scripts/reachability-report.mjs 对齐） */
const PACE_RUNS_40 = 40;
const PACE_RUNS_300 = 300;
const PACE_BASE = 20261216;
const REACH_RUNS = 300;
const REACH_SEED = 20261216;

/* ------------------------------ 小工具 ------------------------------ */
const r1 = (n) => (Number.isFinite(n) ? Math.round(n * 10) / 10 : null);
const r2 = (n) => (Number.isFinite(n) ? Math.round(n * 100) / 100 : null);
const f1 = (n) => (Number.isFinite(n) ? n.toFixed(1) : '—');
const f2 = (n) => (Number.isFinite(n) ? n.toFixed(2) : '—');
const mean = (arr) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : NaN);
const quantile = (arr, p) => {
  if (!arr.length) return NaN;
  const a = [...arr].sort((x, y) => x - y);
  return a[Math.min(a.length - 1, Math.max(0, Math.floor((a.length - 1) * p)))];
};
const med = (arr) => {
  const a = [...arr].sort((x, y) => x - y);
  if (!a.length) return NaN;
  const m = Math.floor(a.length / 2);
  return a.length % 2 ? a[m] : Math.round((a[m - 1] + a[m]) / 2);
};

function gitInfo() {
  const run = (args) => {
    try { return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); }
    catch { return ''; }
  };
  return { commit: run(['rev-parse', 'HEAD']) || 'unknown', branch: run(['rev-parse', '--abbrev-ref', 'HEAD']) || 'unknown' };
}

function runNode(args, { timeout = 300000 } = {}) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, args, { cwd: ROOT, env: process.env, stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (d) => { stdout += String(d); });
    child.stderr.on('data', (d) => { stderr += String(d); });
    const timer = setTimeout(() => {
      try { child.kill('SIGKILL'); } catch { /* ignore */ }
      resolve({ code: -1, stdout, stderr, timeout: true });
    }, timeout);
    child.on('error', (err) => { clearTimeout(timer); resolve({ code: -1, stdout, stderr: `${stderr}\n${err.message}` }); });
    child.on('close', (code) => { clearTimeout(timer); resolve({ code, stdout, stderr }); });
  });
}

async function mapPool(items, limit, fn) {
  const out = new Array(items.length);
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (true) {
      const i = next++;
      if (i >= items.length) return;
      out[i] = await fn(items[i], i);
    }
  });
  await Promise.all(workers);
  return out;
}

/* ------------------------------ 1. 内容量 ------------------------------ */
function countDataCjk() {
  const dir = path.join(ROOT, 'src');
  const files = fs.readdirSync(dir).filter((f) => /^data_.*\.js$/.test(f)).sort();
  let chars = 0;
  for (const f of files) {
    const s = fs.readFileSync(path.join(dir, f), 'utf8');
    const m = s.match(/[\u4e00-\u9fff]/g);
    chars += m ? m.length : 0;
  }
  return { files: files.length, chars };
}

const cjk = countDataCjk();
const codexTotals = codex.totals();
const content = {
  events: (life.EVENTS || []).length,
  minds: (life.MINDS || []).length,
  people: Object.keys(life.PEOPLE || {}).length,
  people_order: (life.PEOPLE_ORDER || []).length,
  npcs: Object.keys(life.NPCS || {}).length,
  ledger_openers: (life.LEDGER_OPENERS || []).length,
  echo_chains: Object.keys(life.LEDGER_RETURNS || {}).length,
  story_chapters: (life.CHAPTERS || []).length,
  story_nodes: (life.STORY || []).length,
  codex_categories: Object.keys(codex.CATS || {}).length,
  codex_total: codexTotals.all,
  codex_dedup: codexTotals.baseDedupAll,
  codex_play_categories: Object.keys(codex.GAMEPLAY_CATS || {}).length,
  codex_play_total: codexTotals.playAll,
  data_cjk_chars: cjk.chars,
  data_files: cjk.files,
};

/* ------------------------------ 2. 节奏 + 出现率模拟（sim-pace 同口径） ------------------------------ */
const SCENES = ['map', 'gate', 'plaza', 'library', 'alchemy', 'sword', 'realm', 'forest', 'tribulation'];
const REALM_AT = [[30, 1], [45, 2], [54, 3]];
const REC_FROM = 18;
const CPM = 450;
const SEC_PER_CARD = 8; // 6s 决策 + 2s 转场（A-15）
const SIDE_ON = typeof life.drawSideEvent === 'function';
Date.now = () => 1700000000000; // 大限/出生戳固定，结果可复现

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

function onePaceLife(run) {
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
    const row = {
      run, seed, end: 0, main: 0, side: 0, cards: 0, unique: 0, dup: 0, sideDup: 0, blank: 0,
      decisions: 0, multiChoice: 0, yearActions: 0, chars: 0, visChars: 0,
      rawParts: { title: 0, body: 0, opts: 0, res: 0 },
      visParts: { title: 0, body: 0, opts: 0, res: 0 },
    };

    const takeCard = (card, scene, tag) => {
      const year = l.year;
      row.cards += 1;
      if (seen.has(card.id)) {
        row.dup += 1;
        if (tag === 'side') row.sideDup += 1;
      } else {
        seen.add(card.id);
        ids.push(card.id);
      }
      if (tag === 'side') row.side += 1; else row.main += 1;

      const bodyNow = evalBody(card, st);
      const optsAll = card.opts || [];
      const optsLen = optsAll.reduce((a, o) => a + (o.t || '').length, 0);
      if (year >= REC_FROM) {
        row.rawParts.title += (card.title || '').length;
        row.rawParts.body += (card.body || '').length;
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
          opts.sort((a, b) => (yearsCostOf(a) + hiddenSpendOf(a)) - (yearsCostOf(b) + hiddenSpendOf(b)) || costOf(a) - costOf(b));
        } else {
          opts.sort((a, b) => costOf(a) - costOf(b));
        }
        chosen = opts[0];
        try { res = life.applyOption(st, chosen, card) || ''; } catch (e) { res = 'ERR:' + e.message; }
      }
      if (year >= REC_FROM) {
        row.rawParts.res += String(res).length;
        row.visParts.res += String(res).length;
      }
    };

    let step = 0;
    let guard = 0;
    while (!life.isDead(st) && guard++ < 500) {
      for (const [y, v] of REALM_AT) if (l.year >= y) l.realm = Math.max(l.realm, v);
      let scene;
      if (step % 3 !== 2) scene = 'map';
      else scene = SCENES[(Math.floor(step / 3) % (SCENES.length - 1)) + 1];
      const year = l.year;
      const card = life.drawEvent(st, scene);
      if (card) takeCard(card, scene, 'main');
      else row.blank += 1;
      if (SIDE_ON) {
        const side = life.drawSideEvent(st, scene);
        if (side) takeCard(side, scene, 'side');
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
    return row;
  } finally {
    Math.random = saved;
  }
}

function summarizePace(rows, runs) {
  const rawMin = rows.map((r) => r.chars / CPM);
  const visMin = rows.map((r) => r.visChars / CPM);
  const inclMin = rows.map((r) => r.chars / CPM + r.cards * SEC_PER_CARD / 60);
  const inclVisMin = rows.map((r) => r.visChars / CPM + r.cards * SEC_PER_CARD / 60);
  const totalCards = rows.reduce((a, r) => a + r.cards, 0);
  const totalDup = rows.reduce((a, r) => a + r.dup, 0);
  const distinct = new Set();
  for (const r of rows) for (const id of r.ids) distinct.add(id);
  return {
    runs,
    seed_base: PACE_BASE,
    median_cards: med(rows.map((r) => r.cards)),
    p10_cards: quantile(rows.map((r) => r.cards), 0.1),
    p90_cards: quantile(rows.map((r) => r.cards), 0.9),
    min_cards: Math.min(...rows.map((r) => r.cards)),
    max_cards: Math.max(...rows.map((r) => r.cards)),
    mean_cards: Number(f1(mean(rows.map((r) => r.cards)))),
    main_median: med(rows.map((r) => r.main)),
    side_median: med(rows.map((r) => r.side)),
    pure_minutes: Number(f1(med(rawMin))),
    pure_minutes_p10: Number(f1(quantile(rawMin, 0.1))),
    pure_minutes_p90: Number(f1(quantile(rawMin, 0.9))),
    incl_decision_minutes: Number(f1(med(inclMin))),
    incl_decision_minutes_p10: Number(f1(quantile(inclMin, 0.1))),
    incl_decision_minutes_p90: Number(f1(quantile(inclMin, 0.9))),
    visible_pure_minutes: Number(f1(med(visMin))),
    visible_incl_decision_minutes: Number(f1(med(inclVisMin))),
    density_chars_median: med(rows.map((r) => r.chars)),
    density_chars_mean: Number(f1(mean(rows.map((r) => r.chars)))),
    visible_chars_median: med(rows.map((r) => r.visChars)),
    visible_chars_mean: Number(f1(mean(rows.map((r) => r.visChars)))),
    total_cards: totalCards,
    repeat_total: totalDup,
    repeat_rate_pct: Number(f2(totalCards ? totalDup / totalCards * 100 : 0)),
    dedup_rate_pct: Number(f2(totalCards ? (totalCards - totalDup) / totalCards * 100 : 0)),
    unique_per_life_median: med(rows.map((r) => r.unique)),
    distinct_across_lives: distinct.size,
    blank_years: rows.reduce((a, r) => a + r.blank, 0),
    decisions_card_median: med(rows.map((r) => r.decisions)),
    decisions_multi_median: med(rows.map((r) => r.multiChoice)),
    year_actions_median: med(rows.map((r) => r.yearActions)),
    decisions_total_median: med(rows.map((r) => r.decisions + r.yearActions)),
  };
}

console.error('[metrics-content] 跑 300 世节奏/出现率模拟（前 40 世即 40 世口径）...');
const paceRows = [];
for (let i = 0; i < PACE_RUNS_300; i++) paceRows.push(onePaceLife(i));
const pace40 = summarizePace(paceRows.slice(0, PACE_RUNS_40), PACE_RUNS_40);
const pace300 = summarizePace(paceRows, PACE_RUNS_300);

const lifeCount40 = {};
const lifeCount300 = {};
for (let i = 0; i < paceRows.length; i++) {
  for (const id of paceRows[i].ids) {
    lifeCount300[id] = (lifeCount300[id] || 0) + 1;
    if (i < PACE_RUNS_40) lifeCount40[id] = (lifeCount40[id] || 0) + 1;
  }
}

/* ------------------------------ 3. 出现率 R-18-01 ------------------------------ */
const rate40 = (id) => (lifeCount40[id] || 0) / PACE_RUNS_40 * 100;
const rate300 = (id) => (lifeCount300[id] || 0) / PACE_RUNS_300 * 100;

const rareBatches = RARE_BATCHES.map((b) => {
  const ids = b.list.map((c) => c.id);
  const r40 = ids.map(rate40);
  const r300 = ids.map(rate300);
  return {
    key: b.key,
    file: b.file,
    cards: ids.length,
    coverage_40: r40.filter((x) => x > 0).length,
    coverage_40_pct: r1(r40.filter((x) => x > 0).length / ids.length * 100),
    coverage_300: r300.filter((x) => x > 0).length,
    coverage_300_pct: r1(r300.filter((x) => x > 0).length / ids.length * 100),
    mean_40_pct: r1(mean(r40)),
    mean_300_pct: r1(mean(r300)),
    min_40_pct: r1(Math.min(...r40)),
    max_40_pct: r1(Math.max(...r40)),
    pass_60_40: r40.filter((x) => x >= 60).length,
  };
});
const rareR40 = [...RARE_IDS].map(rate40);
const rareR300 = [...RARE_IDS].map(rate300);
const rareSummary = {
  cards: RARE_IDS.size,
  coverage_40: rareR40.filter((x) => x > 0).length,
  coverage_40_pct: r1(rareR40.filter((x) => x > 0).length / RARE_IDS.size * 100),
  coverage_300: rareR300.filter((x) => x > 0).length,
  coverage_300_pct: r1(rareR300.filter((x) => x > 0).length / RARE_IDS.size * 100),
  mean_40_pct: r1(mean(rareR40)),
  mean_300_pct: r1(mean(rareR300)),
  min_40_pct: r1(Math.min(...rareR40)),
  max_40_pct: r1(Math.max(...rareR40)),
  pass_60_40: rareR40.filter((x) => x >= 60).length,
  batches: rareBatches,
};

const regularCards = [];
const unclassified = [];
for (const c of life.EVENTS || []) {
  if (RARE_IDS.has(c.id)) continue;
  const cat = catOf(c);
  if (REGULAR_CATS.has(cat)) regularCards.push({ id: c.id, cat, rate40: rate40(c.id) });
  else unclassified.push({ id: c.id, cat });
}
const regularByCat = {};
for (const x of regularCards) {
  if (!regularByCat[x.cat]) regularByCat[x.cat] = { cards: 0, pass_60_40: 0, sum_rate40: 0 };
  const b = regularByCat[x.cat];
  b.cards += 1;
  if (x.rate40 >= 60) b.pass_60_40 += 1;
  b.sum_rate40 += x.rate40;
}
for (const b of Object.values(regularByCat)) {
  b.pass_rate_pct = r1(b.pass_60_40 / b.cards * 100);
  b.mean_rate40_pct = r1(b.sum_rate40 / b.cards);
  delete b.sum_rate40;
}
const regularPass = regularCards.filter((x) => x.rate40 >= 60).length;
const regularSummary = {
  definition: 'daily / mid / other / way / story / ledger / chain 既有池（不含 E-14/15/16 稀有层与 pick 排他池）',
  cards: regularCards.length,
  pass_60_40: regularPass,
  pass_rate_pct: r1(regularPass / regularCards.length * 100),
  by_category: regularByCat,
  unclassified_events: unclassified.length,
};

/* ------------------------------ 4. 可达性 300 世（复用 reachability-report） ------------------------------ */
console.error('[metrics-content] 跑 300 世可达性（scripts/reachability-report.mjs life 口径）...');
/* reachability-report 不固定 Date.now（newLife 会用它补 seed），直接跑会跨次漂移；
 * 这里用 -e 包一层固定 Date.now，保证同参数复跑完全一致（不改原脚本）。 */
const reachArgs = [`--runs=${REACH_RUNS}`, `--seed=${REACH_SEED}`, '--mode=life', '--breakLeft=20'];
const reachWrapper = `Date.now=()=>1700000000000; process.argv=${JSON.stringify(['node', 'scripts/reachability-report.mjs', ...reachArgs])}; await import('./scripts/reachability-report.mjs');`;
const reachRun = await runNode(['--input-type=module', '-e', reachWrapper], { timeout: 300000 });
const mPool = /事件池 (\d+) 张 \/ 链开头 (\d+) 条 \/ 心事 (\d+) 件/.exec(reachRun.stdout);
const mEvMissing = /事件未出现 (\d+) 张/.exec(reachRun.stdout);
const mOpenMissing = /链开头未出现 (\d+) 条/.exec(reachRun.stdout);
const mMindMissing = /心事未叫住 (\d+) 件/.exec(reachRun.stdout);
const reachOk = !!(mEvMissing && mOpenMissing && mMindMissing);
const evMissing = reachOk ? Number(mEvMissing[1]) : null;
const openMissing = reachOk ? Number(mOpenMissing[1]) : null;
const mindMissing = reachOk ? Number(mMindMissing[1]) : null;
const reach = {
  source: 'scripts/reachability-report.mjs',
  mode: 'life',
  runs: REACH_RUNS,
  seed_base: REACH_SEED,
  break_left: 20,
  pool_reported: mPool ? { events: Number(mPool[1]), openers: Number(mPool[2]), minds: Number(mPool[3]) } : null,
  events_total: content.events,
  events_missing: evMissing,
  events_covered: reachOk ? content.events - evMissing : null,
  events_coverage_pct: reachOk ? r1((content.events - evMissing) / content.events * 100) : null,
  events_target_pct: 100,
  openers_total: content.ledger_openers,
  openers_missing: openMissing,
  openers_covered: reachOk ? content.ledger_openers - openMissing : null,
  openers_coverage_pct: reachOk ? r1((content.ledger_openers - openMissing) / content.ledger_openers * 100) : null,
  openers_target_pct: 100,
  minds_total: content.minds,
  minds_not_called: mindMissing,
  minds_called: reachOk ? content.minds - mindMissing : null,
  minds_coverage_pct: reachOk ? r1((content.minds - mindMissing) / content.minds * 100) : null,
  minds_policy: 'disclose-only（只披露不设门槛；F-01 3000 世基线 136/265 未叫住）',
  exit_code: reachRun.code,
  error: reachOk ? null : (reachRun.stderr || reachRun.stdout || 'reachability-report 输出无法解析').slice(-500),
};

/* ------------------------------ 5. 结局 R-18-02（sim-endings 复用） ------------------------------ */
console.error('[metrics-content] 跑结局模拟（默认 40 世 + 7 seed × 40 世 = 280 世）...');
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lx-metrics-'));
let endings;
try {
  const seeds = [ENDINGS_DEFAULT_SEED, ...ENDINGS_MULTI_SEEDS];
  const results = await mapPool(seeds, 5, async (seed) => {
    const out = path.join(tmpDir, `end-${seed}.json`);
    const r = await runNode(['scripts/sim-endings.mjs', '--runs=40', `--seed=${seed}`, `--json=${out}`], { timeout: 180000 });
    if (!fs.existsSync(out)) {
      return { seed, error: (r.stderr || r.stdout || `exit ${r.code}`).slice(-400) };
    }
    const j = JSON.parse(fs.readFileSync(out, 'utf8'));
    return { seed, runs: j.runs, counts: j.counts, shares: j.shares };
  });
  const bySeed = new Map(results.map((r) => [r.seed, r]));
  const def = bySeed.get(ENDINGS_DEFAULT_SEED);
  const defaultEndings = {
    seed: ENDINGS_DEFAULT_SEED,
    runs: def && def.runs ? def.runs : 40,
    kinds: def && def.counts ? ENDING_KEYS.filter((k) => (def.counts[k] || 0) > 0).length : null,
    kinds_expected: ENDING_KEYS.length,
    missing: def && def.counts ? ENDING_KEYS.filter((k) => !(def.counts[k] || 0)) : null,
    counts: def && def.counts ? def.counts : null,
    none_total: def && def.counts ? Object.entries(def.counts).filter(([k]) => k.startsWith('none_')).reduce((a, [, v]) => a + v, 0) : null,
    error: def ? def.error || null : 'missing result',
  };
  const multiResults = ENDINGS_MULTI_SEEDS.map((s) => bySeed.get(s)).filter(Boolean);
  const multiCounts = {};
  for (const r of multiResults) {
    for (const [k, v] of Object.entries(r.counts || {})) multiCounts[k] = (multiCounts[k] || 0) + v;
  }
  const multiKinds = ENDING_KEYS.filter((k) => (multiCounts[k] || 0) > 0);
  const total280 = multiResults.reduce((a, r) => a + (r.runs || 0), 0) || 280;
  const shares = Object.fromEntries(ENDING_KEYS.map((k) => [k, r1((multiCounts[k] || 0) / total280 * 100)]));
  const perSeedMaxShares = multiResults.map((r) => Math.max(...Object.values(r.shares || { 0: 0 })));
  const multiEndings = {
    seeds: ENDINGS_MULTI_SEEDS,
    runs_per_seed: 40,
    runs_total: total280,
    kinds: multiKinds.length,
    kinds_expected: ENDING_KEYS.length,
    missing: ENDING_KEYS.filter((k) => !(multiCounts[k] || 0)),
    counts: Object.fromEntries(ENDING_KEYS.map((k) => [k, multiCounts[k] || 0])),
    none_total: Object.entries(multiCounts).filter(([k]) => k.startsWith('none_')).reduce((a, [, v]) => a + v, 0),
    shares_pct: shares,
    max_share_pct: Math.max(...Object.values(shares)),
    max_share_per_seed_pct: perSeedMaxShares.length ? Math.max(...perSeedMaxShares) : null,
    per_seed: multiResults.map((r) => ({
      seed: r.seed,
      kinds: ENDING_KEYS.filter((k) => (r.counts || {})[k] > 0).length,
      max_share_pct: r.shares ? Math.max(...Object.values(r.shares)) : null,
      error: r.error || null,
    })),
    error: multiResults.some((r) => r.error) ? multiResults.filter((r) => r.error).map((r) => `${r.seed}: ${r.error}`).join(' | ') : null,
  };
  endings = { default_40: defaultEndings, multi_seed_280: multiEndings };
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

/* ------------------------------ 6. 断言（硬门槛 / 披露） ------------------------------ */
const gates = [];
function addGate(id, group, label, value, target, op, hard, scope, note = '') {
  let pass = null;
  if (op === '==') pass = value === target;
  else if (op === '>=') pass = Number.isFinite(value) && value >= target;
  else if (op === '<=') pass = Number.isFinite(value) && value <= target;
  else if (op === 'range') pass = Number.isFinite(value) && value >= target[0] && value <= target[1];
  else if (op === 'disclose') pass = null;
  const g = { id, group, label, value, target, op, hard, pass, scope, note };
  gates.push(g);
  return g;
}

/* 6.1 R-19-01 内容量（±0） */
addGate('content.events', 'content', '事件卡数', content.events, R34.events, '==', true, 'R-34', 'R-34 旧→新：R-19-01 755 → R-27 801 → R-28 829 → R-34 740（EVENT_AUDIT_R34.md：A 删 89，稀有层/链/骨架/结局/H 轨 0 删）；旧 687 作废');
addGate('content.minds', 'content', '心事数', content.minds, R34.minds, '==', true, 'R-34', 'R-34 沿用 R-28：R-19-01 265 → R-28 275 → R-34 275（R-34 未删心事）');
addGate('content.people', 'content', '人物数', content.people, R1806.people, '==', true, 'R-19-01');
addGate('content.people_order', 'content', '人物栏（PEOPLE_ORDER）', content.people_order, R1806.peopleOrder, '==', true, 'R-19-01');
addGate('content.npcs', 'content', 'NPCS', content.npcs, R1806.npcs, '==', true, 'R-19-01');
addGate('content.ledger_openers', 'content', '账本开头（开篇）', content.ledger_openers, R34.ledgerOpeners, '==', true, 'R-34', 'R-34 沿用 R-28：R-19-01 68 → R-27 69 → R-28 72 → R-34 72（未删开篇）；旧 42 作废');
addGate('content.echo_chains', 'content', '回响链', content.echo_chains, R34.echoChains, '==', true, 'R-34', 'R-34 沿用 R-28：R-19-01 72 → R-27 73 → R-28 76 → R-34 76（未删回响链）；旧 46 作废');
addGate('content.story_chapters', 'content', '主线章数', content.story_chapters, R1806.storyChapters, '==', true, 'R-19-01');
addGate('content.story_nodes', 'content', '主线节点（STORY）', content.story_nodes, R1806.storyNodes, '==', true, 'R-19-01');
addGate('content.codex_categories', 'content', '图鉴类别数', content.codex_categories, R1806.codexCategories, '==', true, 'R-19-01');
addGate('content.codex_total', 'content', '图鉴旧册总数', content.codex_total, R1806.codexTotal, '==', true, 'R-19-01');
addGate('content.codex_dedup', 'content', '图鉴旧册去重', content.codex_dedup, R1806.codexDedup, '==', true, 'R-19-01');
addGate('content.data_cjk_chars', 'content', 'data_*.js 中文字符数', content.data_cjk_chars, R34.dataCjkChars, '==', true, 'R-34', `R-34 旧→新：R-19-01 中文 ${R1901.wordCount} → R-27 ${R27.dataCjkChars} → R-28 ${R28.dataCjkChars} → R-34 ${R34.dataCjkChars}（删 89 卡 + H-02 19 张折页压缩；旧 322,508 作废）`);

/* 6.2 节奏（卡面硬门槛 + R-19-01 参照） */
addGate('pace.median_cards', 'pace', '40 世中位卡数', pace40.median_cards, PACE_LIMITS.medianCardsMin, '>=', true, 'R-19-01');
addGate('pace.pure_minutes', 'pace', '40 世纯读分钟（中位，raw）', pace40.pure_minutes, PACE_LIMITS.pureMinutes, 'range', false, 'R-19-01', 'R-19-01：raw 只披露；门槛按实读 ≥60 / 含决策 [70,105]');
addGate('pace.incl_decision_minutes', 'pace', '40 世含决策分钟（中位）', pace40.incl_decision_minutes, PACE_LIMITS.inclDecisionMinutes, 'range', true, 'R-19-01');
addGate('pace.visible_pure_minutes', 'pace', '40 世实读纯读分钟（中位）', pace40.visible_pure_minutes, PACE_LIMITS.visiblePureMinutes, 'range', true, 'R-19-01');
addGate('pace.visible_incl_decision_minutes', 'pace', '40 世实读含决策分钟（中位）', pace40.visible_incl_decision_minutes, PACE_LIMITS.visibleInclDecisionMinutes, 'range', true, 'R-19-01');
addGate('pace.repeat_rate_pct', 'pace', '40 世重复率 %', pace40.repeat_rate_pct, PACE_LIMITS.repeatRatePctMax, '<=', true, 'R-19-01');
addGate('pace.blank_years', 'pace', '40 世空档年', pace40.blank_years, PACE_LIMITS.blankYears, '==', true, 'R-19-01');
/* R-19-01 精确参照：披露是否与 FINAL 口径一致，不替代卡面区间门槛 */
addGate('r1806.median_cards', 'r1806', 'R-19-01 参照 · 中位卡数', pace40.median_cards, R1806.pace40.medianCards, '==', false, 'R-19-01');
addGate('r1806.pure_minutes', 'r1806', 'R-19-01 参照 · 纯读分钟', pace40.pure_minutes, R1806.pace40.pureMinutes, '==', false, 'R-19-01');
addGate('r1806.incl_decision_minutes', 'r1806', 'R-19-01 参照 · 含决策分钟', pace40.incl_decision_minutes, R1806.pace40.inclDecisionMinutes, '==', false, 'R-19-01');
addGate('r1806.visible_pure_minutes', 'r1806', 'R-19-01 参照 · 实读纯读', pace40.visible_pure_minutes, R1806.pace40.visiblePureMinutes, '==', false, 'R-19-01');
addGate('r1806.visible_incl_decision_minutes', 'r1806', 'R-19-01 参照 · 实读含决策', pace40.visible_incl_decision_minutes, R1806.pace40.visibleInclDecisionMinutes, '==', false, 'R-19-01');
addGate('r1806.repeat_rate_pct', 'r1806', 'R-19-01 参照 · 重复率 %', pace40.repeat_rate_pct, R1806.pace40.repeatRatePct, '==', false, 'R-19-01');

/* 6.3 可达性（300 世 life 口径） */
addGate('reach.openers_coverage_pct', 'reachability', '300 世账本开头覆盖率 %', reach.openers_coverage_pct, 97.1, '>=', true, 'R-19-01', `R-19-01 FINAL：${reach.openers_covered}/${reach.openers_total} = ${reach.openers_coverage_pct}%（余 2 条为特殊条件卡，定向可触发），对外如实写 97.1%`);
addGate(
  'reach.events_coverage_pct', 'reachability', '300 世全部事件卡覆盖率 %',
  reach.events_coverage_pct, 100, '==', false, '卡面 W6-03',
  `卡面目标 100%；life 口径 300 世实测 ${reach.events_covered}/${reach.events_total}（${reach.events_coverage_pct}%），缺 ${reach.events_missing} 张；F-01 已记录 3000 世仍有 383/588 未出现，W6-03 只读不改排期，保留目标值不凑数，列待 lead 拍板`
);
addGate(
  'reach.minds_coverage_pct', 'reachability', '300 世心事叫住覆盖率 %',
  reach.minds_coverage_pct, '—', 'disclose', false, '卡面 W6-03',
  `只披露不设门槛：300 世未叫住 ${reach.minds_not_called}/${reach.minds_total}（已叫住 ${reach.minds_called}）；F-01 3000 世基线未叫住 136/265`
);

/* 6.4 R-18-01 新卡出现率分层 */
addGate('r1801.rare.coverage_40_pct', 'occurrence', '稀有层 40 世覆盖 %', rareSummary.coverage_40_pct, 100, '==', true, 'R-18-01');
addGate('r1801.rare.coverage_300_pct', 'occurrence', '稀有层 300 世覆盖 %', rareSummary.coverage_300_pct, 100, '==', true, 'R-18-01');
addGate('r1801.rare.mean_300_pct', 'occurrence', '稀有层 300 世单卡均值 %', rareSummary.mean_300_pct, 30, '>=', true, 'R-18-01');
addGate(
  'r1801.regular.pass_rate_pct', 'occurrence', '常规层 40 世单卡 ≥60% 达标率 %',
  regularSummary.pass_rate_pct, '—', 'disclose', false, 'R-18-01',
  `披露：${regularSummary.pass_60_40}/${regularSummary.cards} 张达标（${regularSummary.pass_rate_pct}%）；R-18-01 只明确常规层维持单卡 ≥60%，卡面未给达标率门槛`
);

/* 6.5 R-18-02 十二结局 */
addGate('r1802.multi_seed_280.kinds', 'endings', '280 世（7 seed）结局类数', endings.multi_seed_280.kinds, 12, '==', true, 'R-18-02 / R-19-01', 'R-19-01：1.0 正式版 280 世 12/12，合并最高 11.43%；单 seed 最坏 22.5% 如实披露，不承诺每 seed ≤17.5%');
addGate(
  'r1802.default_40.kinds', 'endings', '默认 seed 40 世结局类数（披露）',
  endings.default_40.kinds, '—', 'disclose', false, 'R-18-02',
  `R-18-02 明确默认 seed 40 世 10/12 不保底；缺 ${(endings.default_40.missing || []).map((k) => `${k}(${ENDING_LABELS[k] || k})`).join('、') || '—'}`
);

const hardGates = gates.filter((g) => g.hard);
const hardFailed = hardGates.filter((g) => g.pass === false);
const advisoryFailed = gates.filter((g) => !g.hard && g.pass === false);
const disclosures = gates.filter((g) => g.op === 'disclose');
const r1806Ref = gates.filter((g) => g.group === 'r1806');
const report = {
  schema: 'lingxu.metrics-content/1',
  generated_at: new Date().toISOString(),
  baseline: { ...gitInfo(), package_version: pkg.version },
  targets: { source: 'R-34', note: 'R-19-01（2026-12-19 FINAL）、R-27、R-28 保留为历史基线不改；R-34 起内容量硬门槛按新基线，同时披露旧→新数字。' + R27.note + '；' + R28.note + '；' + R34.note, r34: R34, r28: R28, r27: R27, r1806: R1806, r1901: R1901 },
  content,
  pace: { forty_lives: pace40, three_hundred_lives: pace300 },
  reachability: reach,
  occurrence: { r1801: { regular: regularSummary, rare: rareSummary } },
  endings: { r1802: endings },
  r1806_reference: {
    all_match: r1806Ref.every((g) => g.pass === true),
    checks: r1806Ref,
  },
  gates,
  summary: {
    hard_total: hardGates.length,
    hard_passed: hardGates.length - hardFailed.length,
    hard_failed: hardFailed.map((g) => ({ id: g.id, label: g.label, value: g.value, target: g.target, op: g.op, note: g.note })),
    advisory_failed: advisoryFailed.map((g) => ({ id: g.id, label: g.label, value: g.value, target: g.target, op: g.op, note: g.note })),
    disclosure: disclosures.map((g) => ({ id: g.id, label: g.label, value: g.value, note: g.note })),
    ok: hardFailed.length === 0,
  },
};

/* ------------------------------ 7. 输出路径 ------------------------------ */
const outDir = valOf('out-dir') ? path.resolve(process.cwd(), valOf('out-dir')) : path.join(ROOT, 'docs', 'handoff');
const jsonPath = valOf('json') ? path.resolve(process.cwd(), valOf('json')) : path.join(outDir, `metrics-${pkg.version}.json`);
const mdPath = valOf('md') ? path.resolve(process.cwd(), valOf('md')) : path.join(outDir, `metrics-${pkg.version}.md`);
fs.mkdirSync(path.dirname(jsonPath), { recursive: true });
fs.mkdirSync(path.dirname(mdPath), { recursive: true });
fs.writeFileSync(jsonPath, JSON.stringify(report, null, 2) + '\n');

/* ------------------------------ 8. Markdown 人读摘要 ------------------------------ */
function statusMark(g) {
  if (g.op === 'disclose') return '披露';
  if (g.pass === true) return 'PASS';
  if (g.pass === false) return g.hard ? 'FAIL' : 'FAIL（披露）';
  return '—';
}
function fmtVal(v) {
  if (v == null) return '—';
  if (Array.isArray(v)) return `${v[0]}–${v[1]}`;
  return String(v);
}
function renderMd(rep) {
  const L = [];
  const p = rep.pace.forty_lives;
  const p300 = rep.pace.three_hundred_lives;
  const rr = rep.reachability;
  const occ = rep.occurrence.r1801;
  const end = rep.endings.r1802;
  L.push('# 灵墟 · 1.0 内容指标门禁输出（W6-03 / R-19-01 FINAL）');
  L.push('');
  L.push(`- 生成时间：${rep.generated_at}`);
  L.push(`- 基线：\`${rep.baseline.branch}\` @ \`${rep.baseline.commit}\` · package.json \`${rep.baseline.package_version}\``);
  L.push(`- 口径：R-19-01（2026-12-19 唯一对外口径，旧 687 / 322,508 / 42 / 46 / 118 卡 / 纯读 65 / 含决策 81 全部作废）、R-18-01（新卡出现率分层）、R-18-02（十二结局）`);
  L.push(`- 硬门槛：**${rep.summary.ok ? 'PASS' : 'FAIL'}**（${rep.summary.hard_passed}/${rep.summary.hard_total} 通过）`);
  if (rep.summary.hard_failed.length) {
    L.push(`- 硬门槛未过：${rep.summary.hard_failed.map((g) => `\`${g.id}\`=${g.value}（目标 ${g.op}${fmtVal(g.target)}）`).join('；')}`);
  }
  if (rep.summary.advisory_failed.length) {
    L.push(`- 披露项未达卡面目标：${rep.summary.advisory_failed.map((g) => `\`${g.id}\`=${g.value}（目标 ${g.op}${fmtVal(g.target)}）`).join('；')}（不计入 --gate 退出码，见报告待拍板）`);
  }
  L.push('');
  L.push('## 1. 内容量（R-28 口径，硬门槛 ±0；R-19-01 → R-27 → R-28 对照）');
  L.push('');
  L.push(`> ${R27.note}；${R28.note}；${R34.note}`);
  L.push('');
  L.push('| 指标 | 实测 | 目标 | 差 | 状态 |');
  L.push('|---|---:|---:|---:|---|');
  const contentRows = [
    ['事件卡数（R-19-01 755 → R-27 801 → R-28 829 → R-34 740）', rep.content.events, R34.events],
    ['心事数（R-19-01 265 → R-28 275 → R-34 275）', rep.content.minds, R34.minds],
    ['人物数', rep.content.people, R1806.people],
    ['人物栏（PEOPLE_ORDER）', rep.content.people_order, R1806.peopleOrder],
    ['NPCS', rep.content.npcs, R1806.npcs],
    ['账本开头（开篇，68 → 69 → 72 → 72）', rep.content.ledger_openers, R34.ledgerOpeners],
    ['回响链（72 → 73 → 76 → 76）', rep.content.echo_chains, R34.echoChains],
    ['主线章数', rep.content.story_chapters, R1806.storyChapters],
    ['主线节点（STORY）', rep.content.story_nodes, R1806.storyNodes],
    ['图鉴类别数', rep.content.codex_categories, R1806.codexCategories],
    ['图鉴旧册总数', rep.content.codex_total, R1806.codexTotal],
    ['图鉴旧册去重', rep.content.codex_dedup, R1806.codexDedup],
    ['data_*.js 中文字符数（385,679 → 402,327 → 413,994 → 380,378）', rep.content.data_cjk_chars, R34.dataCjkChars],
  ];
  for (const [label, val, tgt] of contentRows) {
    L.push(`| ${label} | ${val} | ${tgt} | ${val - tgt >= 0 ? '+' : ''}${val - tgt} | ${val === tgt ? 'PASS' : 'FAIL'} |`);
  }
  L.push('');
  L.push(`> 补充披露：图鉴旧册 10 类 ${rep.content.codex_total} / 去重 ${rep.content.codex_dedup}；新玩法 ${rep.content.codex_play_categories} 类 ${rep.content.codex_play_total} 项单列（不计入旧册、不计余泽与门后）；data 文件数 ${rep.content.data_files}。`);
  L.push('');
  L.push('## 2. 节奏（40 世，seed 20261216）');
  L.push('');
  L.push('| 指标 | 实测 | 卡面门槛 | R-19-01 参照 | 状态 |');
  L.push('|---|---:|---|---:|---|');
  L.push(`| 中位卡数 | ${p.median_cards}（p10 ${p.p10_cards} / p90 ${p.p90_cards}） | ≥${PACE_LIMITS.medianCardsMin} | ${R1806.pace40.medianCards} | ${p.median_cards >= PACE_LIMITS.medianCardsMin ? 'PASS' : 'FAIL'} |`);
  L.push(`| 纯读分钟（中位，raw） | ${p.pure_minutes} | 仅披露（R-19-01） | ${R1806.pace40.pureMinutes} | ${p.pure_minutes >= PACE_LIMITS.pureMinutes[0] && p.pure_minutes <= PACE_LIMITS.pureMinutes[1] ? 'PASS（披露）' : 'FAIL（披露）'} |`);
  L.push(`| 含决策分钟（中位） | ${p.incl_decision_minutes} | ${PACE_LIMITS.inclDecisionMinutes[0]}–${PACE_LIMITS.inclDecisionMinutes[1]} | ${R1806.pace40.inclDecisionMinutes} | ${p.incl_decision_minutes >= PACE_LIMITS.inclDecisionMinutes[0] && p.incl_decision_minutes <= PACE_LIMITS.inclDecisionMinutes[1] ? 'PASS' : 'FAIL'} |`);
  L.push(`| 实读纯读分钟（中位） | ${p.visible_pure_minutes} | ${PACE_LIMITS.visiblePureMinutes[0]}–${PACE_LIMITS.visiblePureMinutes[1]} | ${R1806.pace40.visiblePureMinutes} | ${p.visible_pure_minutes >= PACE_LIMITS.visiblePureMinutes[0] && p.visible_pure_minutes <= PACE_LIMITS.visiblePureMinutes[1] ? 'PASS' : 'FAIL'} |`);
  L.push(`| 实读含决策分钟（中位） | ${p.visible_incl_decision_minutes} | ${PACE_LIMITS.visibleInclDecisionMinutes[0]}–${PACE_LIMITS.visibleInclDecisionMinutes[1]} | ${R1806.pace40.visibleInclDecisionMinutes} | ${p.visible_incl_decision_minutes >= PACE_LIMITS.visibleInclDecisionMinutes[0] && p.visible_incl_decision_minutes <= PACE_LIMITS.visibleInclDecisionMinutes[1] ? 'PASS' : 'FAIL'} |`);
  L.push(`| 重复率 % | ${p.repeat_rate_pct}（${p.repeat_total}/${p.total_cards}） | ≤${PACE_LIMITS.repeatRatePctMax} | ${R1806.pace40.repeatRatePct} | ${p.repeat_rate_pct <= 2 ? 'PASS' : 'FAIL'} |`);
  L.push(`| 空档年 | ${p.blank_years} | =${PACE_LIMITS.blankYears} | ${R1806.pace40.blankYears} | ${p.blank_years === 0 ? 'PASS' : 'FAIL'} |`);
  L.push('');
  L.push(`> 300 世加跑（seed 20261216）：中位 ${p300.median_cards} 卡 · 纯读 ${p300.pure_minutes} 分 · 含决策 ${p300.incl_decision_minutes} 分 · 实读 ${p300.visible_pure_minutes}/${p300.visible_incl_decision_minutes} · 重复率 ${p300.repeat_rate_pct}% · 空档年 ${p300.blank_years}。`);
  L.push(`> 40 世字数：density 中位 ${p.density_chars_median} 字 / 实读中位 ${p.visible_chars_median} 字；决策点合计中位 ${p.decisions_total_median}。`);
  L.push('');
  L.push('## 3. 可达性（300 世，life 口径）');
  L.push('');
  L.push('| 指标 | 实测 | 目标 | 状态 | 说明 |');
  L.push('|---|---:|---:|---|---|');
  L.push(`| 事件卡覆盖 | ${rr.events_covered}/${rr.events_total}（${rr.events_coverage_pct}%） | 100% | ${rr.events_coverage_pct === 100 ? 'PASS' : 'FAIL（披露）'} | 缺 ${rr.events_missing} 张；卡面目标 100%，当前未达，保留目标不凑数 |`);
  L.push(`| 账本开头覆盖 | ${rr.openers_covered}/${rr.openers_total}（${rr.openers_coverage_pct}%） | ≥97.1% | ${rr.openers_coverage_pct >= 97.1 ? 'PASS' : 'FAIL'} | 硬门槛（R-19-01：66/68 = 97.1%，余 2 条为特殊条件卡） |`);
  L.push(`| 心事叫住覆盖 | ${rr.minds_called}/${rr.minds_total}（${rr.minds_coverage_pct}%） | 披露 | 披露 | 未叫住 ${rr.minds_not_called}/${rr.minds_total}；F-01 3000 世基线 136/265 未叫住 |`);
  L.push('');
  L.push('## 4. 出现率（R-18-01 分层）');
  L.push('');
  L.push(`- 常规层（${occ.regular.definition}）：${occ.regular.pass_60_40}/${occ.regular.cards} 张在 40 世单卡出现率 ≥60%，达标率 **${occ.regular.pass_rate_pct}%**（披露；未分类事件 ${occ.regular.unclassified_events} 张）。`);
  L.push('');
  L.push('| 常规层分类 | 卡数 | ≥60% 张数 | 达标率 % | 40 世均值 % |');
  L.push('|---|---:|---:|---:|---:|');
  for (const [k, v] of Object.entries(occ.regular.by_category).sort((a, b) => b[1].cards - a[1].cards)) {
    L.push(`| ${k} | ${v.cards} | ${v.pass_60_40} | ${v.pass_rate_pct} | ${v.mean_rate40_pct} |`);
  }
  L.push('');
  L.push(`- 稀有层（E-14/15/16，${occ.rare.cards} 张）：40 世覆盖 ${occ.rare.coverage_40}/${occ.rare.cards}（${occ.rare.coverage_40_pct}%）· 300 世覆盖 ${occ.rare.coverage_300}/${occ.rare.cards}（${occ.rare.coverage_300_pct}%）· 300 世单卡均值 ${occ.rare.mean_300_pct}%（40 世 ${occ.rare.mean_40_pct}%，区间 ${occ.rare.min_40_pct}%–${occ.rare.max_40_pct}%）· 状态 **${occ.rare.coverage_300_pct === 100 && occ.rare.mean_300_pct >= 30 && occ.rare.coverage_40_pct === 100 ? 'PASS' : 'FAIL'}**。`);
  L.push('');
  L.push('| 批次 | 卡数 | 40 世覆盖 | 300 世覆盖 | 40 世均值 % | 300 世均值 % | 40 世区间 % |');
  L.push('|---|---:|---:|---:|---:|---:|---|');
  for (const b of occ.rare.batches) {
    L.push(`| ${b.key} | ${b.cards} | ${b.coverage_40}/${b.cards}（${b.coverage_40_pct}%） | ${b.coverage_300}/${b.cards}（${b.coverage_300_pct}%） | ${b.mean_40_pct} | ${b.mean_300_pct} | ${b.min_40_pct}–${b.max_40_pct} |`);
  }
  L.push('');
  L.push('## 5. 十二结局（R-18-02）');
  L.push('');
  L.push(`- 默认 seed ${end.default_40.seed} · ${end.default_40.runs} 世：**${end.default_40.kinds}/${end.default_40.kinds_expected}** 类（${Object.entries(end.default_40.counts || {}).filter(([k]) => !k.startsWith('none_')).map(([k, v]) => `${k}(${ENDING_LABELS[k] || k})=${v}`).join(' · ')}${end.default_40.none_total ? ` · 无结局=${end.default_40.none_total}` : ''}）· 缺 ${(end.default_40.missing || []).map((k) => `${k}(${ENDING_LABELS[k] || k})`).join('、') || '—'}（R-18-02 不保底，披露）。`);
  L.push(`- ${end.multi_seed_280.seeds.length} seed（${end.multi_seed_280.seeds.join(', ')}）× ${end.multi_seed_280.runs_per_seed} 世 = ${end.multi_seed_280.runs_total} 世：**${end.multi_seed_280.kinds}/${end.multi_seed_280.kinds_expected}** 类 · 单 seed 最高单类占比 ${end.multi_seed_280.max_share_per_seed_pct}%（合并最高 ${end.multi_seed_280.max_share_pct}%；单 seed 最坏 22.5% 属随机方差，如实披露，不承诺每 seed ≤17.5%）· 状态 **${end.multi_seed_280.kinds === 12 ? 'PASS' : 'FAIL'}**。`);
  L.push(`- 280 世分布：${ENDING_KEYS.map((k) => `${k}(${ENDING_LABELS[k]})=${end.multi_seed_280.counts[k]}(${end.multi_seed_280.shares_pct[k]}%)`).join(' · ')}${end.multi_seed_280.none_total ? ` · 无结局=${end.multi_seed_280.none_total}` : ''}。`);
  L.push('');
  L.push('## 6. 硬门槛 / 披露清单');
  L.push('');
  L.push('| id | 指标 | 实测 | 目标 | 状态 | 类型 | 依据 |');
  L.push('|---|---|---:|---|---|---|---|');
  for (const g of rep.gates) {
    L.push(`| \`${g.id}\` | ${g.label} | ${fmtVal(g.value)} | ${g.op === 'disclose' ? '披露' : `${g.op} ${fmtVal(g.target)}`} | ${statusMark(g)} | ${g.hard ? '硬门槛' : (g.op === 'disclose' ? '只披露' : '参照/披露')} | ${g.scope} |`);
  }
  L.push('');
  if (rep.summary.advisory_failed.length) {
    L.push('### 披露项未达卡面目标（待拍板）');
    L.push('');
    for (const g of rep.summary.advisory_failed) L.push(`- \`${g.id}\`：${g.label} = ${fmtVal(g.value)}（目标 ${g.op}${fmtVal(g.target)}）。${g.note}`);
    L.push('');
  }
  L.push('---');
  L.push(`机器可读 JSON：\`${path.relative(ROOT, jsonPath).replace(/\\/g, '/')}\``);
  return L.join('\n') + '\n';
}

const md = renderMd(report);
fs.writeFileSync(mdPath, md);

/* ------------------------------ 9. 控制台摘要 + 退出码 ------------------------------ */
console.log('== 灵墟 1.0 内容指标门禁（W6-03 / R-19-01 FINAL）==');
console.log(`基线：${report.baseline.branch} @ ${report.baseline.commit} · package ${report.baseline.package_version}`);
console.log(`内容量：事件 ${content.events} · 心事 ${content.minds} · 人物 ${content.people}（栏 ${content.people_order}/NPCS ${content.npcs}）· 开篇 ${content.ledger_openers} · 回响链 ${content.echo_chains} · 主线 ${content.story_chapters} 章 ${content.story_nodes} 节点 · 图鉴 ${content.codex_categories} 类 ${content.codex_total}/去重 ${content.codex_dedup} · data 中文 ${content.data_cjk_chars}`);
console.log(`口径旧→新：R-19-01 事件 755 / 中文 385,679 / 开篇 68 / 回响链 72 → R-27 事件 ${R27.events} / 中文 ${R27.dataCjkChars} / 开篇 ${R27.ledgerOpeners} / 回响链 ${R27.echoChains} → R-28 事件 ${R28.events} / 中文 ${R28.dataCjkChars} / 开篇 ${R28.ledgerOpeners} / 回响链 ${R28.echoChains} → R-34 事件 ${R34.events} / 中文 ${R34.dataCjkChars} / 开篇 ${R34.ledgerOpeners} / 回响链 ${R34.echoChains}`);
console.log(`节奏 40 世：中位 ${pace40.median_cards} 卡 · 纯读 ${pace40.pure_minutes} 分 · 含决策 ${pace40.incl_decision_minutes} 分（实读 ${pace40.visible_pure_minutes}/${pace40.visible_incl_decision_minutes}）· 重复 ${pace40.repeat_rate_pct}% · 空档年 ${pace40.blank_years}`);
console.log(`可达性 300 世：事件 ${reach.events_covered}/${reach.events_total}（${reach.events_coverage_pct}%，目标 100%${reach.events_coverage_pct === 100 ? '' : ' 未达/披露'}）· 开篇 ${reach.openers_covered}/${reach.openers_total}（${reach.openers_coverage_pct}%）· 心事叫住 ${reach.minds_called}/${reach.minds_total}（未叫住 ${reach.minds_not_called}，披露）`);
console.log(`出现率 R-18-01：常规层 ${regularSummary.pass_60_40}/${regularSummary.cards}（${regularSummary.pass_rate_pct}%，披露）· 稀有层 40 世覆盖 ${rareSummary.coverage_40_pct}% / 300 世覆盖 ${rareSummary.coverage_300_pct}% / 300 世均值 ${rareSummary.mean_300_pct}%`);
console.log(`结局 R-18-02：默认 40 世 ${endings.default_40.kinds}/${endings.default_40.kinds_expected}（披露）· 280 世 ${endings.multi_seed_280.kinds}/${endings.multi_seed_280.kinds_expected}（单 seed 最高单类 ${endings.multi_seed_280.max_share_per_seed_pct}%）`);
console.log(`硬门槛：${report.summary.ok ? 'PASS' : 'FAIL'}（${report.summary.hard_passed}/${report.summary.hard_total}）`);
if (report.summary.hard_failed.length) {
  for (const g of report.summary.hard_failed) console.log(`  FAIL ${g.id}：${g.value}（目标 ${g.op}${fmtVal(g.target)}）${g.note ? ` · ${g.note}` : ''}`);
}
if (report.summary.advisory_failed.length) {
  for (const g of report.summary.advisory_failed) console.log(`  披露未达 ${g.id}：${g.value}（目标 ${g.op}${fmtVal(g.target)}）`);
}
console.log(`输出：${path.relative(ROOT, jsonPath).replace(/\\/g, '/')} · ${path.relative(ROOT, mdPath).replace(/\\/g, '/')}`);

if (GATE && !report.summary.ok) process.exitCode = 1;
