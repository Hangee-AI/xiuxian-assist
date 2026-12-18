#!/usr/bin/env node
/* W7-D7 · 玩法可达性 40 世模拟（只读，不改 src 数值）
 *
 * 口径（与 docs/handoff/W7/D7.md / REPORT_W7-D7.md 一致）：
 *   - 窗口：首世 16–22 岁（与 W7-A6 的「16–22 岁 6 年窗口」同口径；第 16 岁起算 6 个年度推进）。
 *   - 用真实函数跑：life.js（年度行动 / 事件 / 破境 / 宗门大比）、alchemy.js（炼丹）、
 *     vitals.js（斗法气血回写）、yujian/duel.js（D2 云游斗法状态机）。
 *   - 默认 policy=guided：按开局指引走「测灵根（功德 +15）→ 炼丹房首炉疗伤丹（文火）→
 *     营生·跑腿攒道行 → 能破境就破境」；地图/年拍事件按「轻选项」走（优先不耗年头、
 *     不接会额外跳年的选项），与 A6 的 policy=light 思路一致。
 *     这是「可达性」口径（玩家愿意按指引走时能不能玩到），不是随机乱点的下界。
 *   - policy=random：对照组（年度行动、卡选项全随机、不主动炼丹），用来披露随机乱点时的下界。
 *   - 判定（默认 40 世，阈值按题面）：
 *       D1 斗法 2.0    首世 6 年内 ≥1 次，世占比 ≥85%
 *       D3 丹符手感    首世 6 年内 ≥1 次，世占比 ≥85%
 *       D5 破境试炼    首世 6 年内 ≥1 次，世占比 ≥85%
 *       D2 云游斗法点  18 岁后 ≥1 次，世占比 ≥80%
 *   - 退出码：任一阈值未达、出现异常/卡死、或 seed 不可复现 → 1；否则 0。
 */
import * as life from '../src/life.js';
import * as alchemy from '../src/alchemy.js';
import * as vitals from '../src/vitals.js';
import { rollSpirit } from '../src/spirit.js';
import {
  YUJIAN_DUELS, DUEL_MIN_MS, DUEL_MAX_MS,
  createDuelState, duelTap, duelStep,
} from '../src/yujian/duel.js';

const argOf = (k, d) => {
  const hit = process.argv.find((a) => a.startsWith(`--${k}=`));
  return hit ? hit.slice(k.length + 3) : d;
};
const RUNS = Math.max(1, Number(argOf('runs', 40)) || 40);
const SEED0 = Number(argOf('seed', 9001)) || 9001;
const POLICY = String(argOf('policy', 'guided'));
const JSON_OUT = argOf('json', '');
const VERBOSE = process.argv.includes('--verbose');

const WINDOW = { from: life.START_YEAR, to: 22 };
const THRESHOLDS = { d1: 0.85, d3: 0.85, d5: 0.85, d2: 0.80 };
const ELEMENTS = ['fire', 'wood', 'water', 'metal', 'earth'];

let passN = 0;
let failN = 0;
const fails = [];
function pass(name, detail) {
  passN++;
  console.log(`PASS ${name}${detail === undefined ? '' : ` · ${detail}`}`);
}
function fail(name, detail) {
  failN++;
  fails.push(name);
  console.log(`FAIL ${name}${detail === undefined ? '' : ` · ${detail}`}`);
}
function ok(name, cond, detail) {
  if (cond) pass(name, detail); else fail(name, detail);
}

function withSeed(seed, fn) {
  const saved = Math.random;
  let x = (seed >>> 0) || 1;
  Math.random = () => { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; };
  try { return fn(); } finally { Math.random = saved; }
}

function makeState(seed) {
  const st = { merit: 0, done: {}, spirit: null };
  const l = life.ensure(st);
  l.seed = ((seed * 2654435761) >>> 0) || 1;
  l.bornAt = 1700000000000 + (seed % 1000);
  return st;
}

/* 与 W7-A6 的 costsYears / isLight 同口径：选项文案或 fx 里是否暗中耗年 */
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
function pickLight(state, card) {
  const list = availableOpts(state, card);
  if (!list.length) return null;
  const led = list.find((o) => o.ledger);
  if (led && !led.duel) return led;
  const light = list.find((o) => !o.duel && isLight(o));
  if (light) return light;
  return list.find((o) => !o.duel) || null;
}

/* 真实走一场 D1 斗法 2.0（与 scripts/test-duel.mjs 的 simulateFirstLifeV2 同口径） */
function playCardDuel(st, key, opts, rec) {
  const l = life.ensure(st);
  const d = life.startDuel(st, key, { ...(opts || {}), mode: 'v2' });
  let guard = 0;
  while (!d.over && guard < 8) {
    const acts = life.duelActions(d).filter((a) => a.available);
    const pick = acts.find((a) => a.counter) || acts[0];
    const r = life.duelStep(st, d, pick.id);
    if (!r.ok) rec.errors.push(`duel-step:${r.error}`);
    guard += 1;
  }
  if (!d.over) rec.errors.push('duel-stuck');
  life.duelSettleCard(st, d, { trigger: opts && opts.trigger });
  // UI applyCardDuelHp：斗法里掉的血 / 回的血写回主档
  const hpAfter = Math.max(1, Math.min(vitals.hpMax(st), Math.round(d.player.hp)));
  const before = l.hp == null ? hpAfter : l.hp;
  if (hpAfter > before) vitals.heal(st, hpAfter - before);
  else if (hpAfter < before) vitals.hurt(st, before - hpAfter, '斗法');
  l.hpYear = l.year;
  return d;
}

/* D2 云游斗法点：真实状态机走三区各 1 个，三剑全中胜；返回三区是否都 8–12 秒内可胜 */
function probeYujianDuel() {
  let wins = 0;
  const ms = [];
  for (const def of YUJIAN_DUELS) {
    const st = createDuelState(def, {});
    let guard = 0;
    while (!st.done && guard++ < 400) {
      if (st.phase === 'window' && !st.hitRounds[st.round]) duelTap(st);
      duelStep(st, 50);
    }
    if (st.outcome === 'win' && st.hits === 3) wins += 1;
    ms.push(Math.round(st.elapsedMs));
  }
  const allOk = wins === YUJIAN_DUELS.length && ms.every((x) => x >= DUEL_MIN_MS && x <= DUEL_MAX_MS);
  return { zones: YUJIAN_DUELS.length, wins, ms, allOk };
}

function runLife(seed) {
  return withSeed(seed, () => {
    const st = makeState(seed);
    const l = life.ensure(st);
    const rec = {
      seed, policy: POLICY, d1: null, d3: null, d5: null, d2: null,
      alchAttempts: 0, dslAt: null, errors: [], endYear: null,
    };

    // 开局：测灵根（真实 rollSpirit；场景 gain('gate', 15) → life.gainMerit）
    const s = rollSpirit();
    s.artifact = { metal: '青冥剑', wood: '青藤杖', water: '玄水镜', fire: '离火铃', earth: '厚土印' }[s.element] || '无名器';
    st.spirit = s;
    st.done.gate = true;
    life.gainMerit(st, 15);

    const probeD2 = () => {
      if (rec.d2 || l.year < 18) return;
      const p = probeYujianDuel();
      if (p.allOk) rec.d2 = { y: l.year, ...p };
    };
    const probeD5 = () => {
      if (rec.d5 || l.year > WINDOW.to) return;
      const gate = life.breakGate(st);
      if (!gate.ok) return;
      const y = l.year;
      const dao = life.daoOf(st);
      const r = life.breakthrough(st, 'steady');
      rec.d5 = { y, dao, success: !!r.ok, code: r.code || (r.ok ? 'ok' : 'failed') };
    };

    let alchDone = false;
    let guard = 0;
    while (!life.isDead(st) && l.year <= WINDOW.to && guard++ < 24) {
      // D3：首炉疗伤丹（文火，药 ×1；真实 alchemy.canCraft / alchemy.craft）
      if (POLICY === 'guided' && !alchDone && l.year <= 21) {
        const r = alchemy.RECIPE_BY_ID.r_liaoshang;
        if (alchemy.canCraft(st, r.id, 'wen').ok) {
          const y = l.year;
          const res = alchemy.craft(st, r.id, 'wen');
          rec.alchAttempts += 1;
          if (res.ok) {
            if (!rec.d3) rec.d3 = { y, success: !!res.success, recipe: r.id };
            if (res.success) {
              if (!st.done.alchemy) { st.done.alchemy = true; life.gainMerit(st, 22); }
              alchDone = true;
            }
          }
          life.takeSpent();
          if (l.year > WINDOW.to || life.isDead(st)) break;
        } else {
          alchDone = true;
        }
      }

      // D1：年度行动（真实 resolveAction；UI 固定传 { mode:'v2' }）
      let aid = 'work';
      let oid = 'errand';
      if (POLICY !== 'guided') {
        aid = life.ANNUAL_ACTION_ORDER[Math.floor(Math.random() * life.ANNUAL_ACTION_ORDER.length)];
        const opts = life.actionOptions(st, aid).filter((o) => !o.entry);
        if (!opts.length) { life.spend(st, 1); life.takeSpent(); continue; }
        oid = opts[Math.floor(Math.random() * opts.length)].id;
      } else {
        const opts = life.actionOptions(st, aid).filter((o) => !o.entry);
        if (!opts.find((o) => o.id === oid)) {
          aid = 'seclude';
          const alt = life.actionOptions(st, aid).filter((o) => !o.entry);
          if (!alt.length) break;
          oid = alt[0].id;
        }
      }
      const res = life.resolveAction(st, aid, oid, { mode: 'v2' });
      if (res.ok) life.takeSpent();
      if (res.ok && res.duel && !rec.d1) {
        rec.d1 = { y: l.year, opponent: res.duel.opponentId, trigger: res.duel.trigger };
        try { playCardDuel(st, res.duel.opponentId, { trigger: res.duel.trigger }, rec); }
        catch (e) { rec.errors.push(`duel:${e.message}`); }
      }
      probeD2();

      // 22 岁宗门大比（真实 annualTick 会置 l.dsl.due；按 2 场 1 胜保守折算彩头道行）
      if (POLICY === 'guided' && l.year >= 22 && l.dsl && l.dsl.due && !rec.dslAt) {
        life.dslFinish(st, 1, 2);
        life.gainMerit(st, 6 + 1 * 2);
        rec.dslAt = l.year;
      }
      probeD5();
      if (rec.d5 || l.year > WINDOW.to || life.isDead(st)) break;

      // 年度主拍 / 年拍余事：真实 drawEvent + drawSideEvent，按轻选项吃
      for (const draw of [() => life.drawEvent(st, 'map'), () => life.drawSideEvent(st, 'map')]) {
        if (l.year > WINDOW.to || life.isDead(st)) break;
        let card = null;
        try { card = draw(); } catch (e) { rec.errors.push(`draw:${e.message}`); }
        if (!card) continue;
        const opt = pickLight(st, card);
        if (!opt || opt.duel) continue;
        try {
          life.applyOption(st, opt, card);
          life.takeSpent();
        } catch (e) { rec.errors.push(`opt:${e.message}`); }
        probeD2();
        probeD5();
        if (rec.d5) break;
      }
    }
    probeD2();
    probeD5();
    rec.endYear = l.year;
    rec.endDao = life.daoOf(st);
    return rec;
  });
}

function pct(n, d) { return d ? `${((n / d) * 100).toFixed(1)}%` : '—'; }
function median(nums) {
  const a = nums.filter(Number.isFinite).sort((x, y) => x - y);
  if (!a.length) return null;
  const m = Math.floor(a.length / 2);
  return a.length % 2 ? a[m] : Math.round((a[m - 1] + a[m]) / 2);
}
function yearsOf(rows, key) {
  return rows.map((r) => (r[key] ? r[key].y : null)).filter((x) => x != null);
}
function range(nums) {
  return nums.length ? `${Math.min(...nums)}–${Math.max(...nums)}` : '—';
}

console.log(`W7-D7 玩法可达性 40 世模拟 · runs=${RUNS} · policy=${POLICY} · seed=${SEED0}+137·i · 窗口 ${WINDOW.from}–${WINDOW.to} 岁`);
const rows = [];
for (let i = 0; i < RUNS; i++) rows.push(runLife(SEED0 + i * 137));

const hit = {
  d1: rows.filter((r) => r.d1 && r.d1.y >= WINDOW.from && r.d1.y <= WINDOW.to),
  d3: rows.filter((r) => r.d3 && r.d3.y >= WINDOW.from && r.d3.y <= WINDOW.to),
  d5: rows.filter((r) => r.d5 && r.d5.y >= WINDOW.from && r.d5.y <= WINDOW.to),
  d2: rows.filter((r) => r.d2 && r.d2.y >= 18),
};
const rate = {
  d1: hit.d1.length / RUNS,
  d3: hit.d3.length / RUNS,
  d5: hit.d5.length / RUNS,
  d2: hit.d2.length / RUNS,
};

const labels = {
  d1: 'D1 斗法 2.0',
  d3: 'D3 丹符手感',
  d5: 'D5 破境试炼',
  d2: 'D2 云游斗法点（18 岁后）',
};
for (const k of ['d1', 'd3', 'd5', 'd2']) {
  const ys = yearsOf(hit[k], k);
  console.log(`${labels[k]}：${hit[k].length}/${RUNS}（${pct(hit[k].length, RUNS)}）· 首见 ${range(ys)} 岁 · 中位 ${median(ys) ?? '—'} 岁`);
}
console.log(`逐世：seed | 年岁 | D1 | D3 | D5 | D2 | dao | alch | dsl`);
for (const r of rows) {
  const f = (x) => (x ? `${x.y}${x.success === false ? 'x' : ''}` : '—');
  const line = [
    r.seed, `${WINDOW.from}→${r.endYear}`,
    f(r.d1), f(r.d3), f(r.d5), r.d2 ? `${r.d2.y}(w${r.d2.wins},${r.d2.ms[0]}ms)` : '—',
    r.endDao, r.alchAttempts, r.dslAt || '—',
  ].join(' | ');
  if (VERBOSE || rows.length <= 40) console.log(line);
}

const errors = rows.flatMap((r) => r.errors.map((e) => `seed ${r.seed}: ${e}`));
ok('D1 斗法 2.0 首世 6 年内 ≥1 次 ≥85%', rate.d1 >= THRESHOLDS.d1,
  `${hit.d1.length}/${RUNS} = ${pct(hit.d1.length, RUNS)}（阈值 ${Math.round(THRESHOLDS.d1 * 100)}%）· ${range(yearsOf(hit.d1, 'd1'))} 岁`);
ok('D3 丹符手感 首世 6 年内 ≥1 次 ≥85%', rate.d3 >= THRESHOLDS.d3,
  `${hit.d3.length}/${RUNS} = ${pct(hit.d3.length, RUNS)}（阈值 ${Math.round(THRESHOLDS.d3 * 100)}%）· ${range(yearsOf(hit.d3, 'd3'))} 岁`);
ok('D5 破境试炼 首世 6 年内 ≥1 次 ≥85%', rate.d5 >= THRESHOLDS.d5,
  `${hit.d5.length}/${RUNS} = ${pct(hit.d5.length, RUNS)}（阈值 ${Math.round(THRESHOLDS.d5 * 100)}%）· ${range(yearsOf(hit.d5, 'd5'))} 岁`);
ok('D2 云游斗法点 18 岁后 ≥1 次 ≥80%', rate.d2 >= THRESHOLDS.d2,
  `${hit.d2.length}/${RUNS} = ${pct(hit.d2.length, RUNS)}（阈值 ${Math.round(THRESHOLDS.d2 * 100)}%）· ${range(yearsOf(hit.d2, 'd2'))} 岁`);
ok('40 世全程无异常 / 无卡死', errors.length === 0, errors.slice(0, 5).join('；') || `${RUNS} 世 clean`);
ok('D2 三区斗法点均三剑可胜且 8–12 秒', hit.d2.every((r) => r.d2.allOk && r.d2.wins === 3 && r.d2.ms.every((x) => x >= DUEL_MIN_MS && x <= DUEL_MAX_MS)),
  `样本 ${hit.d2.length} · 时长 ${[...new Set(hit.d2.flatMap((r) => r.d2.ms))].join(',')}ms`);

/* 可复现性：同 seed 跑两次必须完全一致 */
{
  const a = runLife(SEED0);
  const b = runLife(SEED0);
  ok('同 seed 两次结果完全一致', JSON.stringify(a) === JSON.stringify(b), `seed ${SEED0}`);
}

const summary = {
  tool: 'sim-reach-d7.mjs', runs: RUNS, seed: SEED0, policy: POLICY, window: WINDOW,
  thresholds: THRESHOLDS,
  rates: { d1: rate.d1, d3: rate.d3, d5: rate.d5, d2: rate.d2 },
  hit: { d1: hit.d1.length, d3: hit.d3.length, d5: hit.d5.length, d2: hit.d2.length },
  years: {
    d1: range(yearsOf(hit.d1, 'd1')), d3: range(yearsOf(hit.d3, 'd3')),
    d5: range(yearsOf(hit.d5, 'd5')), d2: range(yearsOf(hit.d2, 'd2')),
  },
  errors,
  rows: rows.map((r) => ({
    seed: r.seed, endYear: r.endYear, endDao: r.endDao, dslAt: r.dslAt,
    d1: r.d1, d3: r.d3, d5: r.d5,
    d2: r.d2 ? { y: r.d2.y, zones: r.d2.zones, wins: r.d2.wins, ms: r.d2.ms, allOk: r.d2.allOk } : null,
    alchAttempts: r.alchAttempts,
    errors: r.errors,
  })),
};
if (JSON_OUT) {
  const fs = await import('node:fs');
  const path = await import('node:path');
  fs.mkdirSync(path.dirname(JSON_OUT), { recursive: true });
  fs.writeFileSync(JSON_OUT, JSON.stringify(summary, null, 2));
  console.log(`JSON → ${JSON_OUT}`);
}

console.log(`\n================ 汇总 ================`);
console.log(`PASS ${passN} · FAIL ${failN}`);
if (failN) { console.log('FAILS:', fails.join(' / ')); process.exit(1); }
