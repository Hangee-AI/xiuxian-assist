/**
 * A-17 定点探针：只回答“断在哪”，不改任何东西。
 * 用法：node docs/handoff/A-17/a17-probe.mjs
 * 输出：docs/handoff/A-17/out/probe.txt
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as life from '../../../src/life.js';
import * as craft from '../../../src/craft.js';
import { rollSpirit } from '../../../src/spirit.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, 'raw');
fs.mkdirSync(OUT, { recursive: true });
const lines = [];
const L = (s = '') => lines.push(s);

let S = 20261218;
const rnd = () => { S = (S * 1664525 + 1013904223) >>> 0; return S / 4294967296; };
Math.random = rnd;

/* ------------------------------------------------------------------
 * 1) check-chain 为什么 6/9 FAIL：夹具停在“立愿 / 择路”门口
 * ------------------------------------------------------------------ */
function mkBase() {
  return { spirit: { element: 'water', subElement: 'metal', quality: '中品', grade: 1, traits: [] }, life: life.newLife() };
}
function passGates(s) {
  const l = life.ensure(s);
  l.year = 20;
  l.origin = 'mountain'; l.way = 'sword'; l.wayAt = 18;
  l.run = { key: 'jindan', stage: 0, resolved: false, at: 18 };
  l.fateSkipped = 1;
  l.story.flags.lend_herb = 20;
  return l;
}
function scanChain(s, scene, years) {
  const l = life.ensure(s);
  const hit = [];
  for (const y of years) {
    l.year = y; l.lastEv = y - 5;
    for (let k = 0; k < 8; k++) {
      const c = life.drawEvent(s, scene, true);
      if (c && c.chain) { if (!hit.includes(c.id)) hit.push(c.id); l.seen[c.id] = 1; }
    }
  }
  return hit;
}
{
  const bare = mkBase();
  life.ensure(bare).story.flags.lend_herb = 20;
  const bareHit = scanChain(bare, 'map', Array.from({ length: 12 }, (_, i) => 21 + i));
  const fixed = mkBase();
  passGates(fixed);
  const fixedHit = scanChain(fixed, 'map', Array.from({ length: 12 }, (_, i) => 21 + i));
  L(`## 1. check-chain 夹具（借药链，2026-12-18 种子）`);
  L(`原夹具（无 origin/way/run）命中：${bareHit.length ? bareHit.join(',') : '0 张'}`);
  L(`补齐 origin/way/run 后命中：${fixedHit.length ? fixedHit.join(',') : '0 张'}`);
  L(`→ drawEvent 的 0.0 goal_pick / 0.25 w_pick 是硬门；夹具不满足就一直卡在门口，链回响永远轮不到。`);
  L(`   源码：src/life.js:4885（goal_pick）、src/life.js:5094（w_pick）、src/life.js:5118（ledger due）、src/life.js:5127（opener）`);
  L('');
}

/* ------------------------------------------------------------------
 * 2) 链开头排期：22 + 5N，寿元 80 只放得下 12 条 / 34 条
 * ------------------------------------------------------------------ */
{
  const openers = life.LEDGER_OPENERS;
  L(`## 2. 链开头排期（LEDGER_OPENER_GAP=${life.LEDGER_OPENER_GAP}，寿元 80）`);
  const spanFit = (span) => openers.filter((_, i) => 22 + i * life.LEDGER_OPENER_GAP <= span).length;
  L(`理论上限：寿元 80 → ${spanFit(80)} 条；寿元 200 → ${spanFit(200)} 条；总条数 ${openers.length}`);
  L(`前 12 条 due：${openers.slice(0, 12).map((e, i) => `${e.id}@${22 + i * 5}`).join(' ')}`);
  L(`第 13 条起 due：${openers.slice(12, 16).map((e, i) => `${e.id}@${22 + (i + 12) * 5}`).join(' ')} …`);
  L('→ 寿元 80 的“正常一世”最多排到 lg_duelstand_open@77；从第 13 条 lg_parcel_open@82 起，后面 22 条结构上排不进。');
  L('');
}

/* ------------------------------------------------------------------
 * 3) K-21 交叉验证：自然 80 年一世的 ch1_coal / lg_med_open / lg_night_open
 * ------------------------------------------------------------------ */
function naturalLife(seedShift) {
  S = (20261218 + seedShift * 7919) >>> 0;
  const st = { merit: 0, done: {}, spirit: null, sword: null, tribulation: null, life: life.newLife() };
  life.ensure(st);
  life.initWorld(st);
  const l = life.ensure(st);
  const spirit = rollSpirit();
  st.spirit = spirit;
  st.done.gate = true;
  const seen = new Map();
  let guard = 0;
  while (!life.isDead(st) && guard++ < 200) {
    const scene = ['gate', 'plaza', 'map', 'library', 'alchemy', 'sword', 'realm', 'forest'][guard % 8];
    const card = life.drawEvent(st, scene);
    if (card) {
      if (!seen.has(card.id)) seen.set(card.id, l.year);
      const opts = (card.opts || []).filter((o) => !o.cond || o.cond(st));
      if (opts.length) life.applyOption(st, opts[0], card);
    }
    life.spend(st, 1);
  }
  return { seen, span: l.span, year: l.year };
}
{
  const N = 200;
  const first = { ch1_coal: [], lg_med_open: [], lg_night_open: [], lg_lend_open: [] };
  let hitMed = 0; let hitNight = 0; let hitCh1 = 0;
  for (let i = 0; i < N; i++) {
    const r = naturalLife(i);
    for (const k of Object.keys(first)) if (r.seen.has(k)) first[k].push(r.seen.get(k));
    if (r.seen.has('lg_med_open')) hitMed += 1;
    if (r.seen.has('lg_night_open')) hitNight += 1;
    if (r.seen.has('ch1_coal')) hitCh1 += 1;
  }
  const q = (a, p) => { if (!a.length) return '—'; const b = [...a].sort((x, y) => x - y); return b[Math.floor((b.length - 1) * p)]; };
  L(`## 3. K-21 交叉验证：${N} 世“自然 80 年”（不破境，只抽卡）`);
  L(`ch1_coal 命中 ${hitCh1}/${N}；首见 min=${first.ch1_coal.length ? Math.min(...first.ch1_coal) : '—'} p50=${q(first.ch1_coal, 0.5)} max=${first.ch1_coal.length ? Math.max(...first.ch1_coal) : '—'}`);
  L(`lg_med_open 命中 ${hitMed}/${N}（首见：${first.lg_med_open.slice(0, 5).join(',') || '—'}）`);
  L(`lg_night_open 命中 ${hitNight}/${N}（首见：${first.lg_night_open.slice(0, 5).join(',') || '—'}）`);
  L(`lg_lend_open 首见：${first.lg_lend_open.slice(0, 5).join(',') || '—'}`);
  L(`→ 与 K-21「lg_med_open / lg_night_open 自然切片 0/12」一致；ch1_coal 的窗口被主线挤到寿元后段（本探针 p50=${q(first.ch1_coal, 0.5)}）。`);
  L('');
}

/* ------------------------------------------------------------------
 * 4) a2 第二幕窗口：154 张卡挤 26–52 岁，实际只抽到几次
 * ------------------------------------------------------------------ */
{
  const ACT2 = life.EVENTS.filter((e) => /^a2/.test(e.id));
  const a2 = ACT2.filter((e) => e.ageMin || e.ageMax);
  const byMax = {};
  for (const e of a2) {
    const k = e.ageMax || 999;
    byMax[k] = (byMax[k] || 0) + 1;
  }
  L(`## 4. 第二幕（a2_*）窗口压力`);
  L(`第二幕家族（a2 / a2_ext / a2e）总 ${ACT2.length} 张；带年龄窗 ${a2.length} 张；ageMax 分布：${Object.entries(byMax).sort((a, b) => a[0] - b[0]).map(([k, v]) => `${k}:${v}`).join(' ')}`);
  L(`drawEvent 的 a2 专口：src/life.js:5162（26–52 岁，55%），仅在前面所有门都没出牌时才轮到。`);
  const dLife = JSON.parse(fs.readFileSync(path.join(OUT, 'life-3000-20261216.json'), 'utf8'));
  const band = dLife.ageBand['26-52'] || 0;
  L(`实测 life-3000：26–52 岁这一段一共抽到 ${band} 张卡 / 3000 世 = ${(band / 3000).toFixed(1)} 张/世；要分给 ${ACT2.length} 张候选（约每 ${Math.round(ACT2.length / (band / 3000))} 世才轮到一张）。`);
  L('');
}

/* ------------------------------------------------------------------
 * 5) 结局分支可达性：s13_truth 的四个选项各自需要什么
 * ------------------------------------------------------------------ */
{
  const s13 = life.STORY.find((b) => b.id === 's13_truth');
  L(`## 5. s13_truth（决定结局分支）`);
  L(`at=${s13.at} noStale=${!!s13.noStale}`);
  for (const o of s13.opts) {
    L(`  · ${o.t}${o.cond ? ' ← cond 有门' : '（无条件）'}`);
  }
  L(`→ 不点「我上去」就落不到 stele/bound；换人需要 met.zhao，封井需要 stele+book+cave 三个旗标。`);
  L('');
}

/* ------------------------------------------------------------------
 * 6) 挂到一半的链：链开头见到、回响见不到
 * ------------------------------------------------------------------ */
{
  const d = JSON.parse(fs.readFileSync(path.join(OUT, 'life-3000-20261216.json'), 'utf8'));
  const seenSet = new Set(d.seen.map((x) => x[0]));
  const retIds = d.chainRates.returnIds.map(([id]) => id);
  const chainOf = (e) => e.id.replace(/^lg_/, '').replace(/_open$/, '');
  const neverReturn = life.LEDGER_OPENERS
    .filter((e) => seenSet.has(e.id))
    .filter((e) => !retIds.some((id) => id.startsWith(`lg_lg_${chainOf(e)}_`)));
  L(`## 6. 开到一半的链`);
  L(`life-3000 里见过的链开头 ${life.LEDGER_OPENERS.filter((e) => seenSet.has(e.id)).length} 条；其中回响从未出现：${neverReturn.length} 条`);
  L(neverReturn.map((e) => `${e.id}(chain=${chainOf(e)})`).join(' ') || '（无）');
  L('');

  /* 7) 经济极值：得得到、用不掉；或根本得不到 */
  L(`## 7. 经济极值（life-3000）`);
  const eco = d.eco;
  const names = Object.keys(eco);
  const neverUse = names.filter((k) => eco[k].gain > 0 && eco[k].spend === 0);
  const neverGet = names.filter((k) => eco[k].gain === 0);
  L(`得得到但 3000 世一次没消耗：${neverUse.join(' ') || '（无）'}`);
  L(`3000 世一次没得到：${neverGet.join(' ') || '（无）'}`);
  for (const k of ['lingshi', 'pill', 'charm', 'array', 'herb', 'blood', 'tally', 'jade']) {
    const e = eco[k];
    L(`${k.padEnd(7)} 累计得 ${String(e.gain).padStart(7)} / 耗 ${String(e.spend).padStart(7)}；期末 p50=${e.endP50} p90=${e.endP90} max=${e.endMax}；有得世 ${(e.livesGot / 3000 * 100).toFixed(1)}% / 有耗世 ${(e.livesSpent / 3000 * 100).toFixed(1)}%`);
  }
  L('');
}

const text = lines.join('\n');
console.log(text);
fs.writeFileSync(path.join(OUT, 'probe.txt'), `${text}\n`);
