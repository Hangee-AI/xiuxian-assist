#!/usr/bin/env node
/* W6-06F 择路保底验收（Node 状态机测试；不碰 DOM / localStorage / 网络）
 * 用法：node scripts/test-way-fallback.mjs
 *
 * 覆盖：
 *   Ⅰ 40 世只走主动年度行动：way 必须在 18–20 岁内被设上，40/40；择路后不再重复出 w_pick。
 *   Ⅱ 折年路径 ≥3：卡选项折 1/2 年、年度行动失败多折年、斗法退避折年。
 *   Ⅲ 挂机路径 ≥3：沙漏逐年推进（3 个种子/起点）、旧档 52 岁未择路时 drawEvent 优先补 w_pick。
 *   Ⅳ 接线：guideWayDue 统一读 life.wayPickDue，不再看引导 skipped；年岁推进收尾走同一道兜底。
 */
import fs from 'node:fs';
import * as life from '../src/life.js';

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
function eq(name, got, want) {
  const same = Object.is(got, want) || JSON.stringify(got) === JSON.stringify(want);
  if (same) pass(name, `got=${fmt(got)}`); else fail(name, `got=${fmt(got)} want=${fmt(want)}`);
}
function fmt(v) {
  if (typeof v === 'string') return v;
  try { return JSON.stringify(v); } catch { return String(v); }
}
function section(t) { console.log(`\n== ${t} ==`); }

function withSeed(seed, fn) {
  const saved = Math.random;
  let x = (seed >>> 0) || 1;
  Math.random = () => {
    x = (x * 1664525 + 1013904223) >>> 0;
    return x / 4294967296;
  };
  try { return fn(); } finally { Math.random = saved; }
}

const ELEMENTS = ['fire', 'wood', 'water', 'metal', 'earth'];
function makeState(seed = 7, opts = {}) {
  const st = {
    merit: 0,
    done: {},
    spirit: { element: ELEMENTS[seed % ELEMENTS.length], purity: 60, gradeKey: 'up', traits: [] },
  };
  const l = life.ensure(st);
  l.seed = ((seed * 2654435761) >>> 0) || 1;
  l.bornAt = 1700000000000 + (seed % 1000);
  if (opts.year) l.year = opts.year;
  return st;
}

function availableOpts(state, card) {
  return (card && card.opts ? card.opts : []).filter((o) => !o.cond || o.cond(state));
}

/* 模拟 UI：玩家点下一张卡的可选项（择路卡会写 l.way） */
function applyCardOption(state, card, seed) {
  const list = availableOpts(state, card);
  if (!list.length) return false;
  const opt = card && card.id === 'w_pick'
    ? list[seed % list.length]
    : list[0];
  life.applyOption(state, opt, card);
  life.takeSpent();
  return true;
}

/* 模拟 UI 的 settleWayDue：年岁推进收尾时若还没择路，补一张 w_pick 并让玩家选 */
function settleWay(state, seed) {
  if (!life.wayPickDue(state)) return null;
  const l = life.ensure(state);
  const opt = life.WAY_PICK.opts[seed % life.WAY_PICK.opts.length];
  life.applyOption(state, opt, life.WAY_PICK);
  life.takeSpent();
  return l.year;
}

/* ============================ Ⅰ. 40 世主动年度行动 ============================ */
function partAnnualActions() {
  section('Ⅰ. 40 世只走主动年度行动：way 必须在 18–20 岁内设上（40/40）');
  const ages = [];
  const repeat = [];
  let passLives = 0;
  for (let i = 0; i < 40; i++) {
    const seed = 4101 + i * 131;
    const rec = withSeed(seed, () => {
      const st = makeState(seed);
      const l = life.ensure(st);
      let wayAt = 0;
      let guard = 0;
      // 只点底栏年度行动；年岁推进后的 UI 收尾统一走 settleWay
      while (!life.isDead(st) && l.year <= 24 && !l.way && guard < 30) {
        guard++;
        const actId = life.ANNUAL_ACTION_ORDER[(i + guard) % life.ANNUAL_ACTION_ORDER.length];
        const opts = life.actionOptions(st, actId).filter((o) => !o.entry);
        if (!opts.length) continue;
        const pick = opts[(i + guard) % opts.length];
        const res = life.resolveAction(st, actId, pick.id);
        if (!res || !res.ok) continue;
        // 游历等带主拍的年度行动：UI 会接一张主拍卡；择路卡由收尾兜底补
        if (res.eventPool) {
          const card = life.drawEvent(st, res.eventPool);
          if (card) applyCardOption(st, card, seed + guard);
        }
        if (l.way && !wayAt) wayAt = l.year;
        if (!l.way) {
          const y = settleWay(st, seed + guard);
          if (y) wayAt = y;
        }
      }
      // 择路后继续走两年年度行动，确认不会再重复弹 w_pick
      let repeated = 0;
      for (let k = 0; k < 2 && !life.isDead(st) && l.year < 30; k++) {
        const actId = life.ANNUAL_ACTION_ORDER[(i + k) % life.ANNUAL_ACTION_ORDER.length];
        const opts = life.actionOptions(st, actId).filter((o) => !o.entry);
        const pick = opts[(i + k) % opts.length];
        const res = life.resolveAction(st, actId, pick.id);
        if (res && res.eventPool) {
          const card = life.drawEvent(st, res.eventPool);
          if (card && card.id === 'w_pick') repeated++;
          if (card) applyCardOption(st, card, seed + k);
        }
        if (life.wayPickDue(st)) repeated++;
      }
      return { wayAt, way: l.way, repeated, endYear: l.year };
    });
    ages.push(rec.wayAt);
    if (rec.repeated) repeat.push(`${seed}:${rec.repeated}`);
    if (rec.wayAt >= 18 && rec.wayAt <= 20) passLives++;
  }
  const bad = ages.filter((a) => !(a >= 18 && a <= 20));
  ok('Ⅰ-1 40/40 世 way 在 18–20 岁内设上', passLives === 40,
    `命中 ${passLives}/40 · 年龄分布 ${fmt([...new Set(ages)].sort((a, b) => a - b))}${bad.length ? ` · 越界 ${bad.join(',')}` : ''}`);
  ok('Ⅰ-2 玩家已择路后不再重复触发 w_pick', repeat.length === 0,
    repeat.length ? repeat.join(' / ') : '40 世后续年度行动均未再出 w_pick');
}

/* ============================ Ⅱ. 折年路径 ============================ */
function partFoldYears() {
  section('Ⅱ. 折年路径（≥3 个用例）：折年后补择路，且不打断当前卡');
  const cases = [];

  // 1) 账本开头卡选项折 1 年：17 → 18
  {
    const st = makeState(11, { year: 17 });
    cases.push(withSeed(11, () => {
      const l = life.ensure(st);
      const card = life.LEDGER_OPENERS.find((e) => e.id === 'lg_night_open');
      const opt = card.opts[0]; // 替他守到天亮（−1 年）
      life.applyOption(st, opt, card);
      life.takeSpent();
      return { name: 'lg_night_open 折 1 年', y0: 17, y: l.year, due: life.wayPickDue(st), wayAt: settleWay(st, 11) };
    }));
  }

  // 2) 奇遇卡选项折 2 年：17 → 19
  {
    const st = makeState(12, { year: 17 });
    cases.push(withSeed(12, () => {
      const l = life.ensure(st);
      const card = life.EVENTS.find((e) => e.id === 'e_cliff');
      const opt = (card.opts || []).find((o) => /攀下去/.test(o.t || ''));
      life.applyOption(st, opt, card);
      life.takeSpent();
      return { name: 'e_cliff 折 2 年', y0: 17, y: l.year, due: life.wayPickDue(st), wayAt: settleWay(st, 12) };
    }));
  }

  // 3) 年度行动检定失败多折 1 年：16 → 18（替人捎信遇雨）
  {
    const st = makeState(10);
    cases.push(withSeed(7, () => {
      const l = life.ensure(st);
      const r = life.resolveAction(st, 'travel', 'courier');
      life.takeSpent();
      return { name: '游历·替人捎信失败折年', y0: 16, y: l.year, due: life.wayPickDue(st), wayAt: settleWay(st, 13), paid: r.paid.join(' · ') };
    }));
  }

  // 4) 年度行动检定失败多折 2 年：16 → 19（后山采药遇袭）
  {
    const st = makeState(10);
    cases.push(withSeed(1456, () => {
      const l = life.ensure(st);
      const r = life.resolveAction(st, 'explore', 'herb');
      life.takeSpent();
      return { name: '探秘境·后山采药失败折年', y0: 16, y: l.year, due: life.wayPickDue(st), wayAt: settleWay(st, 14), paid: r.paid.join(' · ') };
    }));
  }

  // 5) 斗法退避折 1 年：17 → 18（仇家）
  {
    const st = makeState(15, { year: 17 });
    cases.push(withSeed(15, () => {
      const l = life.ensure(st);
      const duel = life.startDuel(st, 'grudge_avenger', { trigger: 'event' });
      const r = life.duelSettleCard(st, duel, { outcome: 'flee' });
      life.takeSpent();
      return { name: '斗法退避折 1 年', y0: 17, y: l.year, due: life.wayPickDue(st), wayAt: settleWay(st, 15), bits: r.bits.join(' · ') };
    }));
  }

  for (const c of cases) {
    ok(`Ⅱ-${cases.indexOf(c) + 1} ${c.name}`, c.y > c.y0 && c.due && c.wayAt >= 18 && c.wayAt <= 20,
      `year ${c.y0}→${c.y} · wayDue=${c.due} · wayAt=${c.wayAt}${c.paid ? ` · ${c.paid}` : ''}${c.bits ? ` · ${c.bits}` : ''}`);
  }
  ok('Ⅱ-6 折年用例 ≥3', cases.length >= 3, `${cases.length} 个`);
}

/* ============================ Ⅲ. 挂机路径 ============================ */
function partIdle() {
  section('Ⅲ. 挂机路径（≥3 个用例）：沙漏翻年 / 旧档补择路');
  const cases = [];

  // 3 个种子：16 岁开局，逐年沙漏 spend + drawEvent('map') + 收尾 settleWay
  for (const seed of [101, 202, 303]) {
    cases.push(withSeed(seed, () => {
      const st = makeState(seed);
      const l = life.ensure(st);
      let wayAt = 0;
      let guard = 0;
      while (!life.isDead(st) && l.year <= 24 && !l.way && guard < 20) {
        guard++;
        life.spend(st, 1);
        life.takeSpent();
        const card = life.drawEvent(st, 'map');
        if (card) applyCardOption(st, card, seed + guard);
        if (l.way && !wayAt) wayAt = l.year;
        if (!l.way) {
          const y = settleWay(st, seed + guard);
          if (y) wayAt = y;
        }
      }
      return { name: `沙漏挂机 seed=${seed}`, y0: 16, y: l.year, wayAt };
    }));
  }

  // 旧档 52 岁还没择路：drawEvent 必须直接补 w_pick（不再被主线/账本/日常挤掉）
  {
    const st = makeState(404, { year: 52 });
    cases.push(withSeed(404, () => {
      const l = life.ensure(st);
      const card = life.drawEvent(st, 'map');
      const id = card && card.id;
      if (card && id === 'w_pick') applyCardOption(st, card, 404);
      return { name: '旧档 52 岁未择路（drawEvent 优先槽）', y0: 52, y: l.year, wayAt: l.way ? l.year : 0, cardId: id };
    }));
  }

  for (const c of cases) {
    ok(`Ⅲ-${cases.indexOf(c) + 1} ${c.name}`,
      c.wayAt >= 18 && c.wayAt <= 20 || (c.name.startsWith('旧档') && c.wayAt === 52 && c.cardId === 'w_pick'),
      `year ${c.y0}→${c.y} · wayAt=${c.wayAt}${c.cardId ? ` · draw=${c.cardId}` : ''}`);
  }
  ok('Ⅲ-5 挂机用例 ≥3', cases.length >= 3, `${cases.length} 个`);
}

/* ============================ Ⅳ. 接线 ============================ */
function partWiring() {
  section('Ⅳ. 接线：统一兜底入口 · 引导跳过不再取消保底');
  const scenesSrc = fs.readFileSync(new URL('../src/scenes.js', import.meta.url), 'utf8');
  const guideFn = (scenesSrc.match(/function guideWayDue\(\) \{[\s\S]*?\n\}/) || [''])[0];
  ok('Ⅳ-1 guideWayDue 统一读 life.wayPickDue', /life\.wayPickDue\(state\)/.test(guideFn), guideFn.split('\n').slice(0, 4).join(' '));
  ok('Ⅳ-2 guideWayDue 不读 guide.skipped（跳过引导仍保底）', !/skipped|readGuide/.test(guideFn), '无 skipped / readGuide');
  ok('Ⅳ-3 单一兜底入口 settleWayDue / scheduleWayDue 存在',
    /function settleWayDue\(/.test(scenesSrc) && /function scheduleWayDue\(/.test(scenesSrc)
    && /function wayUiBusy\(/.test(scenesSrc), 'settleWayDue + scheduleWayDue + wayUiBusy');
  ok('Ⅳ-4 年岁推进收尾已接同一道兜底（沙漏/年度行动/卡片/面板）',
    /settleWayDue\(finishYear\)/.test(scenesSrc)
    && /showFeedback[\s\S]{0,200}scheduleWayDue\(\)/.test(scenesSrc)
    && /done && done\(\);[\s\S]{0,160}scheduleWayDue\(\);/.test(scenesSrc)
    && /if \(!cancel\) scheduleWayDue\(\);/.test(scenesSrc),
    'loop / annual / showEventCard / closePanel');
  ok('Ⅳ-5 不打断正在进行的卡：busy 检查面板/斗法/开场/命格/演出',
    /panelRoot\.classList\.contains\('open'\)/.test(scenesSrc)
    && /cardDuelOpen\(\) \|\| battleActive\(\) \|\| fogBusy/.test(scenesSrc)
    && /first-run/.test(scenesSrc) && /opening/.test(scenesSrc) && /fate-pick/.test(scenesSrc),
    'wayUiBusy 守卫齐全');
  ok('Ⅳ-6 同一时间只弹一张择路卡（wayCardOpen）',
    /let wayCardOpen = false/.test(scenesSrc) && /if \(wayCardOpen\) return;/.test(scenesSrc),
    'guideWayCard 防重入');
  const lifeSrc = fs.readFileSync(new URL('../src/life.js', import.meta.url), 'utf8');
  ok('Ⅳ-7 引擎唯一口径 WAY_DUE_YEAR=18 / wayPickDue',
    /export const WAY_DUE_YEAR = 18/.test(lifeSrc) && /export function wayPickDue\(state\)/.test(lifeSrc),
    'life.wayPickDue');
  ok('Ⅳ-8 drawEvent 的 WAY_PICK 已前移到立愿之后、其它必见卡之前',
    lifeSrc.indexOf('if (wayPickDue(state))') > 0
    && lifeSrc.indexOf('if (wayPickDue(state))') < lifeSrc.indexOf('const fe = fateEvent(state, sceneId);'),
    'WAY_PICK 优先槽');
}

partAnnualActions();
partFoldYears();
partIdle();
partWiring();

console.log('\n================ 汇总 ================');
console.log(`PASS ${passN} · FAIL ${failN}`);
if (failN) {
  console.log(`FAIL 项：${fails.join(' / ')}`);
  process.exit(1);
}
console.log('W6-06F 择路保底验收通过。');
