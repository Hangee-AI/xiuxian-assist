#!/usr/bin/env node
/* A-21R · 经济平衡审计（只读统计脚本 · 不改 src/ 一行）
 *
 * 目的：在 LX-INT3 基线（G-01 年度行动 / G-02 斗法 / G-03 丹道制符 / G-04 后山寻物 +
 *       百宝阁 / 坊市）上跑 40 世，逐世记录：
 *   1) 灵石曲线：开局 / 第 10 年（26 岁）/ 第 30 年（46 岁）/ 死亡前 分位数，
 *      以及逐年中位曲线、分年龄段净现金流（看前期饿死 / 中期通胀）。
 *   2) 寿元曲线：破境 / 服丹 / 折寿（G-03 猛火失败折寿 1 年等）叠加后，
 *      死亡年龄、寿元上限、死因/必死点分布。
 *   3) 新增来源 vs 花销：炼丹卖丹 / 斗法奖励 / 后山寻物 / 坊市营生 / 月俸 / 奇遇；
 *      丹材 / 符纸 / 礼物 / 还债 / 百宝阁成品 / 宗门罚没 / 斗法罚没。
 *   4) 关键拐点与边界异常（灵石 > 99999、寿元 < 0 仍存活、负灵石、NaN 等）。
 *
 * 口径（与仓库现有 sim-* 保持同源）：
 *   - 判定/结算全部调用 src 的真实导出（resolveAction / drawEvent / drawSideEvent /
 *     applyOption / breakthrough / eatPill / alchemy.craft / alchemy.gather /
 *     explore.createRun+choose+settle / startDuel+duelStep+duelSettleCard /
 *     exchangeShijingTreasure / shop.buy+sell+buyJuan）。
 *   - 种子：BASE + run * 2654435761，逐世替换 Math.random（同种子同结果）。
 *   - 玩家模型 =「正常经营型」：每世随机灵根（rollSpirit）、山门出身、剑修；
 *     每年做一个 G-01 年度行动（或开炉 / 入后山）；主拍 + 年拍余事都抽；
 *     会去百宝阁买符 / 丹材 / 残卷、卖多余丹符；会送礼；会修习破境；
 *     宗门大比到期就赴约（不故意吃缺考罚金）。不叠加旧 yearChoices 年牌，
 *     避免同一年被扣两次寿元；旧 yearChoices 里的卖丹入口另在报告中单列审计。
 *   - 所有灵石变动按「调用前后余额差」归账；月俸（每 5 年 2+地位×2）从跨年年份中拆出。
 *   - 礼物按百宝阁买价计「机会成本」（不直接扣灵石，另记物品账）。
 *
 * 用法：node deliver/F-06/sim-economy.mjs [--runs=40] [--seed=20261216]
 *                                         [--out=deliver/F-06/economy-40lives]
 *                                         [--log=1]  # 逐笔收支流水（pass-2 3 世）
 */
import fs from 'node:fs';
import path from 'node:path';
import * as life from '../../src/life.js';
import * as alchemy from '../../src/alchemy.js';
import * as shop from '../../src/data_shop.js';
import * as explore from '../../src/shijing/explore.js';
import * as items from '../../src/items.js';
import * as vitals from '../../src/vitals.js';
import { RECIPES } from '../../src/data_recipes.js';
import { rollSpirit } from '../../src/spirit.js';

const argv = process.argv.slice(2);
const EQ = {};
for (const a of argv) {
  const m = /^--([\w-]+)=(.*)$/.exec(a);
  if (m) EQ[m[1]] = m[2];
}
const RUNS = Math.max(1, Number(EQ.runs || 40));
const BASE = Number(EQ.seed || 20261216) >>> 0;
const OUT = EQ.out || 'deliver/F-06/economy-40lives';
const SAVE_DETAIL = EQ.detail !== '0';
const SAVE_LOG = EQ.log === '1';

Date.now = () => 1700000000000;

/* ------------------------------ 小工具 ------------------------------ */
const f2 = (n) => (Number.isFinite(n) ? Math.round(n * 100) / 100 : null);
const f1 = (n) => (Number.isFinite(n) ? Math.round(n * 10) / 10 : null);
function quantile(arr, p) {
  if (!arr.length) return null;
  const a = [...arr].sort((x, y) => x - y);
  return a[Math.min(a.length - 1, Math.max(0, Math.floor((a.length - 1) * p)))];
}
const mean = (arr) => (arr.length ? arr.reduce((x, y) => x + y, 0) / arr.length : null);
function stats(arr) {
  const clean = arr.filter((x) => Number.isFinite(x));
  if (!clean.length) return { n: 0, min: null, p10: null, p25: null, p50: null, p75: null, p90: null, max: null, mean: null };
  return {
    n: clean.length,
    min: Math.min(...clean), max: Math.max(...clean),
    p10: quantile(clean, 0.1), p25: quantile(clean, 0.25), p50: quantile(clean, 0.5),
    p75: quantile(clean, 0.75), p90: quantile(clean, 0.9),
    mean: f2(mean(clean)),
  };
}

/* 收入 / 支出分类（键为内部 id，报告里映射中文） */
const INC_KEYS = ['sell_dan', 'duel', 'shijing', 'market_work', 'salary', 'events', 'debt_back', 'quests', 'other_in'];
const EXP_KEYS = ['dan_mats', 'fu_mats', 'gifts', 'debt', 'shop_goods', 'dsl_fine', 'duel_loss', 'mend', 'cave', 'events', 'other_out'];
const CN = {
  sell_dan: '炼丹卖丹', duel: '斗法奖励', shijing: '后山寻物', market_work: '坊市/营生',
  salary: '宗门月俸/长老俸', events: '奇遇事件', debt_back: '因果账回流', quests: '宗门/章节/传承', other_in: '其他收入',
  dan_mats: '丹材', fu_mats: '符纸/符材', gifts: '礼物（机会成本）', debt: '还债/因果账',
  shop_goods: '百宝阁成品/残卷', dsl_fine: '宗门大比缺考罚没', duel_loss: '斗法落败罚没',
  mend: '修器/坐骑', cave: '洞府维护', other_out: '其他支出',
};
const BANDS = [
  ['16-25', 16, 25], ['26-45', 26, 45], ['46-79', 46, 79], ['80-199', 80, 199], ['200+', 200, 99999],
];
function bandKey(year) {
  for (const [k, a, b] of BANDS) if (year >= a && year <= b) return k;
  return '200+';
}
const blankFlow = () => ({
  inc: Object.fromEntries(INC_KEYS.map((k) => [k, 0])),
  exp: Object.fromEntries(EXP_KEYS.map((k) => [k, 0])),
});

/* 寿元变动归因 */
const SPAN_KEYS = ['breakthrough_gain', 'breakthrough_fail_loss', 'pill_gain', 'meng_loss', 'cave_gain', 'events_gain', 'events_loss', 'actions_gain', 'actions_loss', 'shijing_loss', 'other_loss'];
const SPAN_CN = {
  breakthrough_gain: '破境延寿', breakthrough_fail_loss: '破境走火折寿', pill_gain: '服丹延寿',
  meng_loss: 'G-03 猛火/失败折寿', cave_gain: '洞府维护延寿', events_gain: '事件延寿', events_loss: '事件折寿',
  actions_gain: '行动延寿', actions_loss: '行动折寿', shijing_loss: '后山折寿', other_loss: '其他折寿',
};
const blankSpan = () => Object.fromEntries(SPAN_KEYS.map((k) => [k, 0]));

/* ------------------------------ 一世 ------------------------------ */
function oneLife(run) {
  const seed = ((BASE + run * 2654435761) >>> 0) || (run + 1);
  let rs = seed;
  const rng = () => { rs = (rs * 1664525 + 1013904223) >>> 0; return rs / 4294967296; };
  const savedRandom = Math.random;
  Math.random = rng;
  const errs = [];
  try {
    const st = {
      merit: 0, done: {}, spirit: rollSpirit(), sword: null, tribulation: null,
      life: life.newLife(),
    };
    const l = life.ensure(st);
    l.seed = seed;
    l.bornAt = 1700000000000 + run;
    try { life.initWorld(st); } catch (e) { errs.push('initWorld:' + e.message); }
    l.origin = 'mountain'; l.originAt = 16;
    l.way = 'sword'; l.wayAt = 18;
    l.bag.sword = l.bag.sword || 'duanshui';
    l.hpYear = l.year;
    // 新玩家不预设旧师承路径（G-12 新法）：l.craft.paths 保持空

    const flow = blankFlow();
    const span = blankSpan();
    const tx = SAVE_LOG ? [] : null;
    const caveBuys = [];
    span.start = l.span;
    const counts = {
      actions: 0, events: 0, ledgerEvents: 0, crafts: 0, craftSuccess: 0, craftFail: 0,
      craftMengFail: 0, mengSpanLoss: 0, gathers: 0, shopBuys: 0, shopSells: 0, shopJuan: 0,
      gifts: 0, duels: 0, duelWins: 0, duelLoses: 0, duelsFled: 0,
      shijingRuns: 0, shijingTokens: 0, treasureBoxes: 0,
      breakthroughTry: 0, breakthroughOK: 0, breakthroughFail: 0,
      pillsEaten: 0, pillSpanGain: 0, sellPillsCalls: 0, sellPillsGot: 0,
      sellDanActionAvail: 0, shopSellByItem: {}, caveKeep: 0,
      breaksTotals: 0, spanPenaltyEvents: 0, duelByFoe: {},
    };
    const itemValue = { dan_mats: 0, fu_mats: 0, gifts: 0, crafted: 0, sold: 0 };
    const produced = {};
    const bought = {};
    const giftItems = {};
    const anomalies = [];
    if (!Number.isFinite(l.lingshi) || l.lingshi !== 0) anomalies.push(`start_lingshi=${l.lingshi}`);
    if (!Number.isFinite(l.span) || l.span <= 0) anomalies.push(`start_span=${l.span}`);
    l.lingshi = 0;

    const row = {
      run, seed,
      root: (st.spirit && st.spirit.gradeName) || '?',
      purity: (st.spirit && st.spirit.purity) || 0,
      element: (st.spirit && st.spirit.element) || '?',
      startLingshi: 0,
      y10: null, y30: null, preDeath: null,
      deathYear: null, deathSpan: null, spanAtDeath: null,
      realm: 0, realmName: life.REALMS[0].name,
      crafts: 0, pillsEaten: 0, shijingRuns: 0, duels: 0, gifts: 0,
      anomalyCount: 0,
    };
    const curve = {}; // age -> lingshi（里程碑首个 >= 年龄）
    const milestones = [16, 20, 26, 30, 36, 46, 56, 66, 76, 86, 106, 126, 156, 196, 246, 306, 406, 506];
    const seenMilestone = new Set();
    const sampleCurve = () => {
      for (const m of milestones) {
        if (l.year >= m && !seenMilestone.has(m)) { seenMilestone.add(m); curve[m] = l.lingshi || 0; }
      }
      if (row.y10 == null && l.year >= 26) row.y10 = l.lingshi || 0;
      if (row.y30 == null && l.year >= 46) row.y30 = l.lingshi || 0;
    };

    const bands = Object.fromEntries(BANDS.map(([k]) => [k, { inc: 0, exp: 0 }]));
    const firstAfford = { 6: null, 14: null, 24: null, 28: null, 48: null };
    const noteAfford = () => {
      for (const k of Object.keys(firstAfford)) {
        if (firstAfford[k] == null && (l.lingshi || 0) >= Number(k)) firstAfford[k] = l.year;
      }
    };
    const addInc = (k, v) => {
      if (!v) return;
      flow.inc[k] = (flow.inc[k] || 0) + v;
      const b = bandKey(l.year); bands[b].inc += v;
      if (tx) tx.push({ year: l.year, kind: 'in', cat: k, amount: v });
      noteAfford();
    };
    const addExp = (k, v) => {
      if (!v) return;
      flow.exp[k] = (flow.exp[k] || 0) + v;
      const b = bandKey(l.year); bands[b].exp += v;
      if (tx) tx.push({ year: l.year, kind: 'out', cat: k, amount: v });
    };

    // A-21F 与 src/life.js 修复后的 spend() 同口径：一年一年走，每年只可能领一次月俸。
    // 区间 (y0, y1] 内每跨过一个 5 的倍数年发一次；起点年若已领过不重复算。
    const salaryOf = (y0, y1) => {
      const a = Math.floor(y0), b = Math.floor(y1);
      const years = Math.max(0, b - a);
      if (!years) return 0;
      const pay = 2 + life.sectStandingOf(st).tier * 2;
      const elderPay = (l.elder && l.elder.bonus && l.elder.bonus.lingshi) || 0;
      let total = elderPay * years;
      let marks = 0;
      for (let y = a + 1; y <= b; y++) if (y > 0 && y % 5 === 0) marks += 1;
      total += pay * marks;
      return total;
    };

    const recordFlow = (incCat, expCat, y0, y1, opts = {}) => {
      const delta = (l.lingshi || 0) - (opts.ls0 == null ? 0 : opts.ls0);
      if (!delta) return;
      let d = delta;
      if (opts.salary) {
        const sal = salaryOf(y0, y1);
        if (sal) { addInc('salary', sal); d -= sal; }
      }
      if (d > 0) addInc(incCat, d);
      else if (d < 0) addExp(expCat, -d);
    };

    const recordSpan = (key, delta) => {
      if (!delta) return;
      span[key] = (span[key] || 0) + delta;
    };

    /* 顶层包装：记录灵石/寿元年内变化与异常 */
    const wrap = (incCat, expCat, fn, opts = {}) => {
      const y0 = l.year;
      const ls0 = l.lingshi || 0;
      const sp0 = l.span;
      const yr0 = l.bag.herb || 0;
      let ret = null;
      try { ret = fn(); } catch (e) { errs.push(`${opts.tag || 'wrap'}:${e.message}`); }
      const y1 = l.year;
      recordFlow(incCat, expCat, y0, y1, { ls0, salary: opts.salary !== false });
      if (opts.spanKey) recordSpan(opts.spanKey, (l.span || 0) - sp0);
      life.takeSpent();
      // 边界异常
      if (!Number.isFinite(l.lingshi)) anomalies.push(`lingshi_nonfinite@${l.year}`);
      if ((l.lingshi || 0) < 0) anomalies.push(`lingshi_negative=${l.lingshi}@${l.year}`);
      if ((l.lingshi || 0) > 99999) anomalies.push(`lingshi_gt_99999=${l.lingshi}@${l.year}`);
      if (!Number.isFinite(l.span)) anomalies.push(`span_nonfinite@${l.year}`);
      if (l.span < 0 && !life.isDead(st)) anomalies.push(`span_negative_alive=${l.span}@${l.year}`);
      if (l.span < 0) anomalies.push(`span_negative=${l.span}@${l.year}`);
      if (!Number.isFinite(l.year)) anomalies.push(`year_nonfinite`);
      return ret;
    };

    /* 斗法（G-02） */
    const syncDuelHp = (d) => {
      const hpAfter = Math.max(1, Math.min(vitals.hpMax(st), Math.round(d.player.hp)));
      const beforeHp = l.hp == null ? hpAfter : l.hp;
      if (hpAfter > beforeHp) vitals.heal(st, hpAfter - beforeHp);
      else if (hpAfter < beforeHp) vitals.hurt(st, beforeHp - hpAfter, '斗法');
      l.hpYear = l.year;
    };
    const playDuel = (key, opts = {}) => {
      const y0 = l.year;
      const ls0 = l.lingshi || 0;
      const d = life.startDuel(st, key, {
        trigger: opts.trigger, title: opts.title, text: opts.text, embedded: !!opts.embedded,
        profileOverrides: { hp: vitals.hpOf(st), hpMax: vitals.hpMax(st), name: l.name || '无名', rankName: life.rankOf(st).name },
      });
      if (!d) return null;
      let guard = 0;
      while (!d.over && guard < 12) {
        const acts = life.duelActions(d);
        const avail = acts.filter((a) => a.available);
        let pick = 'attack';
        // 看得见胜率：胜率太低就收手退开（玩家会做同样的选择）
        if (life.duelWinChance(d) < 25 && avail.find((a) => a.id === 'retreat')) {
          pick = 'retreat';
        } else if (d.player.hp / d.player.hpMax < 0.35) {
          pick = avail.find((a) => a.id === 'pill') ? 'pill' : (avail.find((a) => a.id === 'guard') ? 'guard' : 'attack');
        } else if (guard === 0 && avail.find((a) => a.id === 'borrow')) pick = 'borrow';
        else if (guard === 1 && avail.find((a) => a.id === 'charm')) pick = 'charm';
        const r = life.duelStep(st, d, pick);
        if (!r || !r.ok) life.duelStep(st, d, 'attack');
        guard += 1;
      }
      if (!d.over) { d.over = 'flee'; d.endedRound = d.round; errs.push('duel_stuck'); }
      const res = life.duelSettleCard(st, d, {
        embedded: !!opts.embedded, trigger: opts.trigger || d.trigger || 'manual',
        outcome: d.over,
      });
      syncDuelHp(d);
      counts.duels += 1;
      if (d.over === 'win') counts.duelWins += 1;
      else if (d.over === 'lose') counts.duelLoses += 1;
      else counts.duelsFled += 1;
      const foeKey = (d.foe && d.foe.id) || key || '?';
      if (!counts.duelByFoe[foeKey]) counts.duelByFoe[foeKey] = { n: 0, w: 0, l: 0, f: 0 };
      counts.duelByFoe[foeKey].n += 1;
      if (d.over === 'win') counts.duelByFoe[foeKey].w += 1;
      else if (d.over === 'lose') counts.duelByFoe[foeKey].l += 1;
      else counts.duelByFoe[foeKey].f += 1;
      const y1 = l.year;
      const delta = (l.lingshi || 0) - ls0;
      if (delta) {
        if (delta > 0) addInc('duel', delta);
        else addExp('duel_loss', -delta);
      }
      life.takeSpent();
      return { d, res, delta, y0, y1 };
    };

    /* 事件 / 余拍 */
    const handleCard = (card) => {
      if (!card) return;
      let opts = [];
      try {
        opts = (card.opts || []).filter((o) => {
          if (!o.cond) return true;
          try { return !!o.cond(st); } catch { return false; }
        });
      } catch { opts = []; }
      if (!opts.length) { life.takeSpent(); return; }
      const opt = opts[Math.floor(rng() * opts.length)];
      let y0 = l.year;
      let ls0 = l.lingshi || 0;
      let sp0 = l.span;
      const isLedger = /^lg_/.test(card.id || '');
      counts.events += 1;
      if (isLedger) counts.ledgerEvents += 1;
      if (opt.duel) {
        // 斗法本身的赏罚已在 playDuel 内记账；分支 fx 可能另动灵石，单独记
        const duelRes = playDuel('legacy', { legacyFoe: opt.duel.foe, embedded: true, trigger: 'event' });
        const out = (duelRes && duelRes.d && duelRes.d.outcome) || 'flee';
        const br = opt.duel[out] || opt.duel.flee || {};
        y0 = l.year; ls0 = l.lingshi || 0; sp0 = l.span;
        if (br.fx) {
          try { br.fx(st); } catch (e) { errs.push(`event_duel_fx:${e.message}`); }
        }
        life.takeSpent();
      } else {
        try { life.applyOption(st, opt, card); } catch (e) { errs.push(`applyOption:${e.message}`); }
      }
      const y1 = l.year;
      const delta = (l.lingshi || 0) - ls0;
      if (delta) {
        let d = delta;
        const sal = salaryOf(y0, y1);
        if (sal) { addInc('salary', sal); d -= sal; }
        if (d > 0) addInc(isLedger ? 'debt_back' : 'events', d);
        else if (d < 0) addExp(isLedger ? 'debt' : 'events', -d);
      }
      const spDelta = (l.span || 0) - sp0;
      if (spDelta > 0) recordSpan('events_gain', spDelta);
      else if (spDelta < 0) {
        recordSpan('events_loss', spDelta);
        counts.spanPenaltyEvents += 1;
      }
      if (!Number.isFinite(l.lingshi)) anomalies.push(`lingshi_nonfinite_event@${card.id}`);
      if ((l.lingshi || 0) > 99999) anomalies.push(`lingshi_gt_99999=${l.lingshi}@${l.year}`);
      life.takeSpent();
    };

    /* 后山寻物（G-04）：策略照搬 scripts/test-shijing.mjs autoStrategy */
    const autoDuel = (battle, runRng) => {
      const d = life.startDuel(st, battle.key || battle.foe || 'inner_demon', {
        trigger: 'shijing', embedded: true,
        profile: life.duelProfile(st, { hp: vitals.hpOf(st), hpMax: vitals.hpMax(st), name: l.name || '无名', rankName: life.rankOf(st).name }),
      });
      if (!d) return { duel: null, settle: null };
      let g = 0;
      while (!d.over && g < 12) {
        const acts = life.duelActions(d);
        const avail = acts.filter((a) => a.available);
        let pick = 'attack';
        if (life.duelWinChance(d) < 25 && avail.find((a) => a.id === 'retreat')) pick = 'retreat';
        else if (d.player.hp / d.player.hpMax < 0.35) pick = avail.find((a) => a.id === 'pill') ? 'pill' : (avail.find((a) => a.id === 'guard') ? 'guard' : 'attack');
        else if (g === 0 && avail.find((a) => a.id === 'borrow')) pick = 'borrow';
        else if (g === 1 && avail.find((a) => a.id === 'charm')) pick = 'charm';
        const r = life.duelStep(st, d, pick, { rng: runRng });
        if (!r || !r.ok) life.duelStep(st, d, 'attack', { rng: runRng });
        g += 1;
      }
      if (!d.over) { d.over = 'flee'; d.endedRound = d.round; }
      const settle = life.duelSettleCard(st, d, { embedded: true, outcome: d.over, trigger: 'shijing' });
      syncDuelHp(d);
      counts.duels += 1;
      if (d.over === 'win') counts.duelWins += 1; else if (d.over === 'lose') counts.duelLoses += 1; else counts.duelsFled += 1;
      return { duel: d, settle };
    };

    const runShijing = () => {
      const run = explore.createRun(st, { fresh: true, rng });
      if (!run) return;
      const step = (id) => {
        if (!run || run.done) return null;
        let choices = [];
        try { choices = explore.choiceIds(st, run); } catch { choices = []; }
        if (!choices.includes(id)) return null;
        let out = null;
        try { out = explore.choose(st, run, id, rng); } catch (e) { errs.push(`shijing_choose:${e.message}`); return null; }
        if (out && out.battle) {
          const { duel, settle } = autoDuel(out.battle, rng);
          explore.resolveBattle(st, run, { outcome: (duel && duel.over) || 'flee', duel, settle });
        }
        return out;
      };
      for (const id of ['enter:grove', 'observe', 'token:grove', 'grove:herb', 'back']) step(id);
      if (run.stamina <= 7 && !run.restUsed) step('back:rest');
      for (const id of ['enter:burn', 'burn:lamp', 'burn:lamp', 'burn:lamp', 'back']) step(id);
      for (const id of ['enter:deep', 'observe', 'token:deep', 'back']) step(id);
      if (!run.done) {
        if (!run.tokens.abyss && run.stamina >= 4) {
          step('enter:abyss'); step('demon:duel');
          for (const sc of ['grove', 'burn', 'deep']) {
            if (run.done) break;
            if (!run.tokens[sc] && run.stamina >= 3) {
              step(`enter:${sc}`);
              if (sc === 'deep') step('token:deep');
              else if (sc === 'grove') { step('observe'); step('token:grove'); }
              else if (sc === 'burn') { step('burn:lamp'); step('burn:lamp'); step('burn:lamp'); }
              step('back');
            }
          }
        } else if (!run.tokens.deep && run.stamina >= 2) {
          step('enter:deep'); step('token:deep'); step('back');
        }
      }
      if (!run.done) { run.done = true; run.fail = run.fail || 'stamina'; }
      let sum = null;
      try { sum = explore.settle(st, run); } catch (e) { errs.push(`shijing_settle:${e.message}`); }
      counts.shijingRuns += 1;
      if (sum) counts.shijingTokens += sum.tokenCount || 0;
      return sum;
    };

    const itemValueAt = (id) => {
      const p = shop.buyPrice(id, st);
      if (p) return p;
      // 非卖品（新产物按阶估价）
      const it = items.BY_ID[id];
      if (it && it.kind === 'pill') return { 1: 14, 2: 28, 3: 48 }[it.tier] || 14;
      if (it && it.kind === 'charm') return { 1: 12, 2: 24, 3: 42 }[it.tier] || 12;
      return 2;
    };

    /* 百宝阁买卖 */
    const buy = (id, expCat, intentLine) => {
      const price = shop.buyPrice(id, st);
      if (!price || (l.lingshi || 0) < price) return false;
      const y0 = l.year; const ls0 = l.lingshi;
      const r = shop.buy(st, id);
      if (!r.ok) return false;
      const delta = (l.lingshi || 0) - ls0;
      if (delta < 0) addExp(expCat, -delta);
      counts.shopBuys += 1;
      bought[id] = (bought[id] || 0) + 1;
      {
        const p = Math.abs(delta) || price;
        if (intentLine === 'dan') itemValue.dan_mats += p; else if (intentLine === 'fu') itemValue.fu_mats += p;
      }
      life.takeSpent();
      return true;
    };
    const sell = (id, incCat) => {
      const price = shop.sellPrice(id);
      if (!price) return false;
      const r = shop.sell(st, id);
      if (!r.ok) return false;
      addInc(incCat || 'market_work', price);
      counts.shopSells += 1;
      counts.shopSellByItem[id] = (counts.shopSellByItem[id] || 0) + 1;
      life.takeSpent();
      return true;
    };

    const shopPolicy = () => {
      const purse = l.lingshi || 0;
      // 关键物：一张符（6）；items.count 同时看 bag.charm 与 l.items.charm
      if (items.count(st, 'charm') < 1 && purse >= shop.buyPrice('charm', st) && l.year >= 17) {
        buy('charm', 'fu_mats', 'fu');
      }
      // 丹材：缺药时补 1–2 株（只留够一炉的钱，不做无脑囤货）
      if (l.alchemy.crafts < 16 && (l.bag.herb || 0) < 2 && (l.lingshi || 0) >= shop.buyPrice('herb', st)) {
        const want = Math.min(2 - (l.bag.herb || 0), Math.floor((l.lingshi || 0) / shop.buyPrice('herb', st)));
        for (let i = 0; i < want; i++) buy('herb', 'dan_mats', 'dan');
      }
      // 偶尔补一味丹料 / 符料（够配方用）
      if (l.alchemy.crafts < 16 && (l.bag.herb || 0) >= 1 && rng() < 0.28) {
        const line = rng() < 0.5 ? 'dan' : 'fu';
        const pool = line === 'fu'
          ? ['hide', 'bone', 'm_fu_huangzhi', 'm_fu_yinzhu', 'blood']
          : ['m_yuncao', 'm_zhusha', 'm_chenhui', 'm_tongyou', 'm_han_sui'];
        const id = pool[Math.floor(rng() * pool.length)];
        const p = shop.buyPrice(id, st);
        if (p && (l.lingshi || 0) >= p) buy(id, line === 'fu' ? 'fu_mats' : 'dan_mats', line);
      }
      // 残卷：灵石宽裕时买 1–3 卷（24/40/56）
      if (l.year >= 30 && (l.juan || 0) < 3 && (l.lingshi || 0) >= shop.juanPrice(st)) {
        const y0 = l.year; const ls0 = l.lingshi;
        const r = shop.buyJuan(st);
        if (r.ok) {
          const delta = (l.lingshi || 0) - ls0;
          if (delta < 0) addExp('shop_goods', -delta);
          counts.shopJuan += 1;
          life.takeSpent();
        }
      }
      // 手里没丹、又有点余钱时买一颗回气丹（百宝阁常备 14）
      if (life.pillStock(st) === 0 && (l.lingshi || 0) >= shop.buyPrice('p_huiqi', st) && l.year >= 20 && rng() < 0.3) {
        buy('p_huiqi', 'shop_goods', 'shop');
      }
      // 架上的稀罕货（每六年一换；价 42–48），大钱时才买
      if ((l.lingshi || 0) >= 60 && rng() < 0.2) {
        const shelf = shop.shelfOf(l.year);
        const rare = shelf.find((id) => ['p_xisui', 'p_guyuan', 't_chiyan', 't_jinzhong', 'a_huchen', 'p_pojing'].includes(id));
        if (rare && !bought[rare]) {
          const p = shop.buyPrice(rare, st);
          if (p && (l.lingshi || 0) >= p) buy(rare, 'shop_goods', 'shop');
        }
      }
    };

    const sellPolicy = () => {
      // 换灵石符：做出来就是卖的（百宝阁 14 枚/张）
      while (items.count(st, 't_huanshi') > 0) if (!sell('t_huanshi', 'sell_dan')) break;
      // 灵石见底时，把多余的有名字丹/符折成灵石（保留 1 件自用）
      if ((l.lingshi || 0) < 8) {
        for (const id of Object.keys(items.BY_ID)) {
          if (!(id.startsWith('p_') || id.startsWith('t_')) || !items.BY_ID[id] || items.BY_ID[id].from === '别人给的') continue;
          if (items.count(st, id) > 1) {
            if (!sell(id, 'sell_dan')) break;
          }
        }
      }
    };

    /* 开炉 / 取材（G-03） */
    const craftOrder = RECIPES.map((r) => r.id);
    const reflect = (res) => {
      if (!res || !res.ok) return;
      counts.crafts += 1;
      if (res.success) {
        counts.craftSuccess += 1;
        produced[res.itemId] = (produced[res.itemId] || 0) + (res.n || 1);
      } else {
        counts.craftFail += 1;
        if (res.heat === 'meng') counts.craftMengFail += 1;
        if (res.spanLoss) {
          counts.mengSpanLoss += res.spanLoss;
          recordSpan('meng_loss', -res.spanLoss);
        }
      }
      for (const [id, n] of Object.entries(res.paid || {})) {
        const p = itemValueAt(id) * (n || 0);
        itemValue.crafted += p;
      }
    };
    const tryCraft = () => {
      if (l.alchemy.crafts >= 16) return false;
      const craftable = craftOrder
        .map((id) => RECIPES.find((r) => r.id === id))
        .filter((r) => r && alchemy.canCraft(st, r, 'wu').ok);
      if (!craftable.length) return false;
      // 优先级：换灵石符（换钱）> 高价值可卖丹符 > 低阶丹；避开几乎凑不齐的续命丹
      const prefer = ['r_huanshi', 'r_dujie', 'r_jianyi_dan', 'r_pozhang', 'r_zhenhun', 'r_tishen', 'r_jianyi_fu', 'r_xisui', 'r_juling', 'r_ranxue', 'r_yindun', 'r_hushen', 'r_quhan', 'r_huiqi', 'r_liaoshang', 'r_xuming'];
      let pick = null;
      for (const id of prefer) if (craftable.some((r) => r.id === id)) { pick = craftable.find((r) => r.id === id); break; }
      if (!pick) pick = craftable[0];
      // 火候：低阶稳妥用文火；高阶用武火；少量用猛火（检验折寿风险）
      let heat = 'wu';
      if (pick.tier === 1) heat = 'wen';
      if (rng() < 0.10) heat = 'meng';
      if (pick.id === 'r_huanshi') heat = 'wen';
      const y0 = l.year; const ls0 = l.lingshi || 0; const sp0 = l.span;
      let res = null;
      try { res = alchemy.craft(st, pick.id, heat, { rng }); } catch (e) { errs.push(`craft:${e.message}`); }
      const spD = (l.span || 0) - sp0;
      // res.spanLoss 已单独记；这里只补非 spanLoss 的差异（正常为 0）
      if (spD && !(res && res.spanLoss)) recordSpan('other_loss', spD);
      recordFlow('quests', 'other_out', y0, l.year, { ls0, salary: true });
      reflect(res);
      life.takeSpent();
      return true;
    };
    const tryGather = () => {
      const line = (l.alchemy.byLine.dan || 0) >= (l.alchemy.byLine.fu || 0) ? 'dan' : 'fu';
      const y0 = l.year; const ls0 = l.lingshi || 0; const sp0 = l.span;
      try { alchemy.gather(st, line, { rng }); } catch (e) { errs.push(`gather:${e.message}`); }
      counts.gathers += 1;
      const spD = (l.span || 0) - sp0;
      if (spD) recordSpan('other_loss', spD);
      recordFlow('quests', 'other_out', y0, l.year, { ls0, salary: true });
      life.takeSpent();
    };

    /* 破境（真实 breakthrough；金丹需大比 done≥1，大比按赴约处理） */
    const tryBreak = () => {
      const cur = life.realmIndex ? life.realmIndex(st) : (l.realm || 0);
      const next = life.REALMS[cur + 1];
      if (!next) return false;
      if (next.name === '元婴') return false; // 需渡劫台，不在本模拟（见报告口径）
      if (life.daoOf(st) < (next.dao || 0)) return false;
      if (life.yearsLeft(st) <= (next.cost || 0)) return false;
      counts.breakthroughTry += 1;
      const y0 = l.year; const ls0 = l.lingshi || 0; const sp0 = l.span;
      let res = null;
      try { res = life.breakthrough(st); } catch (e) { errs.push(`break:${e.message}`); }
      const spD = (l.span || 0) - sp0;
      if (res && res.ok) {
        counts.breakthroughOK += 1;
        if (spD > 0) recordSpan('breakthrough_gain', spD);
        else if (spD < 0) recordSpan('breakthrough_fail_loss', spD);
      } else {
        counts.breakthroughFail += 1;
        if (spD < 0) recordSpan('breakthrough_fail_loss', spD);
      }
      recordFlow('other_in', 'other_out', y0, l.year, { ls0, salary: true });
      life.takeSpent();
      return !!res;
    };

    /* 送礼（机会成本） */
    const giftPolicy = () => {
      if (l.year < 20 || l.year % 10 !== 0) return;
      const ids = Object.keys(l.people || {}).filter((id) => l.met && l.met[id]);
      const who = ids[0] || null;
      if (!who) return;
      let item = null;
      if ((l.bag.herb || 0) >= 2) item = 'herb';
      else if ((l.bag.pill || 0) >= 1) item = 'pill';
      else if ((l.bag.charm || 0) >= 1) item = 'charm';
      if (!item) return;
      const val = itemValueAt(item);
      let r = null;
      try { r = life.giveGift(st, who, item); } catch (e) { errs.push(`gift:${e.message}`); }
      if (r && r.ok) {
        counts.gifts += 1;
        giftItems[item] = (giftItems[item] || 0) + 1;
        itemValue.gifts += val;
        // 礼物不是灵石流出，但同口径记在支出表的「机会成本」列
        addExp('gifts', val);
      }
      life.takeSpent();
    };

    /* 年度行动（G-01） */
    const pickAction = () => {
      const year = l.year;
      const left = life.yearsLeft(st);
      const next = life.REALMS[Math.min(life.REALMS.length - 1, (l.realm || 0) + 1)];
      const dao = life.daoOf(st);
      // 余寿将尽：先服丹 / 睡一年
      if (left <= 3) return ['rest', 'sleep'];
      // 伤重：养伤
      if ((l.wounds || []).filter((w) => (w.until || 0) >= year).length >= 2 || (life.woundPenalty(st) >= 0.3 && rng() < 0.6)) {
        const o = life.actionOptions(st, 'rest');
        if (o.some((x) => x.id === 'recover')) return ['rest', 'recover'];
        return ['rest', 'sleep'];
      }
      // 气血见底：先睡一年回满（否则连续斗法会雪崩）
      let hpRatioNow = 1;
      try { hpRatioNow = vitals.hpRatio(st); } catch { hpRatioNow = 1; }
      if (hpRatioNow < 0.5) {
        const o = life.actionOptions(st, 'rest');
        if (o.some((x) => x.id === 'sleep')) return ['rest', 'sleep'];
      }
      const r = rng();
      // 缺钱时优先营生；卖丹有入口就卖丹
      if ((l.lingshi || 0) < 8 && r < 0.45) {
        const opts = life.actionOptions(st, 'work').filter((o) => !o.entry);
        if (opts.some((o) => o.id === 'sell_dan')) { counts.sellDanActionAvail += 1; return ['work', 'sell_dan']; }
        if (opts.some((o) => o.id === 'watch')) return ['work', 'watch'];
        if (opts.some((o) => o.id === 'errand')) return ['work', 'errand'];
        if (opts.length) return ['work', opts[0].id];
      }
      if (r < 0.34) {
        const opts = life.actionOptions(st, 'work').filter((o) => !o.entry);
        if (opts.some((o) => o.id === 'sell_dan')) { counts.sellDanActionAvail += 1; return ['work', 'sell_dan']; }
        // 要破境就攒道行（跑腿 +8 道行），否则守夜/教课挣灵石
        if (dao < (next.dao || 0) && opts.some((o) => o.id === 'errand')) return ['work', 'errand'];
        const rank = ['watch', 'errand', 'teach', 'oddjob'];
        for (const id of rank) if (opts.some((o) => o.id === id)) return ['work', id];
        if (opts.length) return ['work', opts[0].id];
      }
      if (r < 0.58) {
        const opts = life.actionOptions(st, 'seclude').filter((o) => !o.entry);
        const want = ['copy', 'seclude', 'mend'];
        for (const id of want) if (opts.some((o) => o.id === id)) return ['seclude', id];
        if (opts.length) return ['seclude', opts[0].id];
      }
      if (r < 0.78) {
        const opts = life.actionOptions(st, 'travel').filter((o) => !o.entry);
        if (opts.some((o) => o.id === 'trade')) return ['travel', 'trade'];
        if (opts.some((o) => o.id === 'courier')) return ['travel', 'courier'];
        if (opts.length) return ['travel', opts[0].id];
      }
      if (r < 0.88) {
        const opts = life.actionOptions(st, 'explore').filter((o) => !o.entry);
        if (opts.some((o) => o.id === 'herb')) return ['explore', 'herb'];
        if (opts.some((o) => o.id === 'sword_drill')) return ['explore', 'sword_drill'];
        if (opts.length) return ['explore', opts[0].id];
      }
      if (r < 0.95) {
        const opts = life.actionOptions(st, 'visit').filter((o) => !o.entry);
        if (opts.some((o) => o.id === 'visit')) return ['visit', 'visit'];
        if (opts.length) return ['visit', opts[0].id];
      }
      const opts = life.actionOptions(st, 'rest').filter((o) => !o.entry);
      if (life.pillStock(st) > 0 && opts.some((o) => o.id === 'pill')) return ['rest', 'pill'];
      if (opts.some((o) => o.id === 'sleep')) return ['rest', 'sleep'];
      return opts.length ? ['rest', opts[0].id] : null;
    };

    let lastShijing = -99;
    let lastGiftYear = -1;
    let guard = 0;
    const MAX_ACTIONS = 900;

    sampleCurve();
    while (!life.isDead(st) && l.year < l.span && guard++ < MAX_ACTIONS) {
      // 0) 进程/边界检查（vitals.hpOf 会按走过年份结算自然回血，与真实界面读血同源）
      try { vitals.hpOf(st); } catch { /* ignore */ }
      if (l.span < 0 && !life.isDead(st)) anomalies.push(`span_negative_alive=${l.span}@${l.year}`);
      if (!Number.isFinite(l.lingshi)) { anomalies.push(`lingshi_nonfinite_loop@${l.year}`); break; }

      // 1) 宗门大比到期：赴约（不故意吃缺考罚金）
      if (l.dsl && l.dsl.due) {
        try { life.dslFinish(st, Math.floor(rng() * 3), 3); } catch (e) { errs.push(`dsl:${e.message}`); }
      }

      // 2) 破境（道行到门槛就试；走火也照实结算）
      if (tryBreak()) {
        if (life.isDead(st)) break;
        sampleCurve();
        continue;
      }

      // 3) 百宝阁 + 卖多余
      shopPolicy();
      sellPolicy();

      // 3b) 洞府维护（A-21F 后期灵石出口）：200 岁后有余钱就疏浚灵脉，换 1 年寿元
      if (l.year >= 200 && (l.lingshi || 0) >= life.caveKeepCost(st) + 300) {
        const ls0 = l.lingshi || 0; const sp0 = l.span;
        let cr = null;
        try { cr = life.maintainCave(st); } catch (e) { errs.push(`cave:${e.message}`); }
        if (cr && cr.ok) {
          counts.caveKeep += 1;
          caveBuys.push({ year: l.year, cost: cr.cost, balance: l.lingshi || 0 });
          const dd = (l.lingshi || 0) - ls0;
          if (dd < 0) addExp('cave', -dd);
          const spD = (l.span || 0) - sp0;
          if (spD) recordSpan('cave_gain', spD);
          life.takeSpent();
        }
      }

      // 4) 送礼（每十年一次，有东西才送）
      if (l.year % 10 === 0 && l.year !== lastGiftYear) { lastGiftYear = l.year; giftPolicy(); }

      // 5) 临死服丹（余寿 ≤ 12 且有丹）
      if (life.yearsLeft(st) <= 12 && life.pillStock(st) > 0) {
        const y0 = l.year; const sp0 = l.span;
        let got = 0;
        try { got = life.eatPill(st); } catch (e) { errs.push(`eatPill:${e.message}`); }
        if (got) {
          counts.pillsEaten += 1;
          counts.pillSpanGain += got;
          recordSpan('pill_gain', got);
        }
        life.takeSpent();
        if (life.isDead(st)) break;
        sampleCurve();
        continue;
      }

      // 6) 今年主事：开炉 / 后山 / 年度行动
      let acted = false;
      const wantCraft = l.year >= 16 && l.alchemy.crafts < 16 && rng() < 0.5;
      if (wantCraft && tryCraft()) {
        acted = true;
      } else if (wantCraft && l.alchemy.crafts < 16 && rng() < 0.5) {
        // 缺料：去取材（丹房/符山）
        tryGather();
        acted = true;
      }
      if (!acted && l.year >= 20 && l.year - lastShijing >= 9 && l.shijing.runs < 6) {
        lastShijing = l.year;
        const y0 = l.year; const ls0 = l.lingshi; const sp0 = l.span;
        runShijing();
        const sal = salaryOf(y0, l.year);
        if (sal) addInc('salary', sal);
        const delta = ((l.lingshi || 0) - ls0) - sal;
        if (delta > 0) addInc('shijing', delta);
        else if (delta < 0) addExp('other_out', -delta);
        const spD = (l.span || 0) - sp0;
        if (spD) recordSpan('shijing_loss', spD);
        // 三信物换宝（+28 灵石 / 道行 12 / 悟 2 / 药 2 / 丹符）
        while ((l.bag.tally || 0) >= 3) {
          const ls1 = l.lingshi;
          let box = null;
          try { box = life.exchangeShijingTreasure(st, rng); } catch (e) { errs.push(`box:${e.message}`); break; }
          if (!box || !box.ok) break;
          counts.treasureBoxes += 1;
          const dd = (l.lingshi || 0) - ls1;
          if (dd > 0) addInc('shijing', dd);
        }
        life.takeSpent();
        acted = true;
      }
      if (!acted) {
        const pick = pickAction();
        if (pick) {
          const [actionId, optionId] = pick;
          const y0 = l.year; const ls0 = l.lingshi; const sp0 = l.span;
          let res = null;
          try { res = life.resolveAction(st, actionId, optionId); } catch (e) { errs.push(`action:${e.message}`); }
          // 与 scenes.js resolveAnnualOption 同口径：睡一年回满 / 养伤回半
          if (res && res.heal === true) { try { vitals.heal(st, 999); } catch { /* ignore */ } }
          else if (res && res.heal === 'half') { try { vitals.heal(st, Math.round(vitals.hpMax(st) * 0.5)); } catch { /* ignore */ } }
          const y1 = l.year;
          const delta = (l.lingshi || 0) - ls0;
          let incCat = 'other_in'; let expCat = 'other_out';
          if (actionId === 'work') {
            if (optionId === 'sell_dan') { incCat = 'sell_dan'; counts.sellPillsCalls += 1; counts.sellPillsGot += Math.max(0, delta); }
            else incCat = 'market_work';
          } else if (actionId === 'travel' || actionId === 'visit') incCat = 'market_work';
          else if (actionId === 'seclude' && optionId === 'mend') expCat = 'mend';
          if (delta) {
            let d = delta;
            const sal = salaryOf(y0, y1);
            if (sal) { addInc('salary', sal); d -= sal; }
            if (d > 0) addInc(incCat, d); else if (d < 0) addExp(expCat, -d);
          }
          const spD = (l.span || 0) - sp0;
          if (spD > 0) recordSpan('actions_gain', spD);
          else if (spD < 0) recordSpan('actions_loss', spD);
          if (res && res.ok && res.duel) {
            playDuel(res.duel.opponentId, { trigger: res.duel.trigger, title: res.duel.title, text: res.duel.text });
          }
          counts.actions += 1;
          life.takeSpent();
        } else {
          // 没有任何可做行动：直接过一年，避免死循环
          wrap('other_in', 'other_out', () => life.spend(st, 1), { tag: 'idle' });
        }
      }
      if (life.isDead(st)) break;

      // 7) 事件：主拍 + 年拍余事
      const card = life.drawEvent(st, 'map');
      if (card) handleCard(card);
      if (life.isDead(st)) break;
      const side = typeof life.drawSideEvent === 'function' ? life.drawSideEvent(st, 'map') : null;
      if (side) handleCard(side);
      if (life.isDead(st)) break;

      sampleCurve();
    }

    row.y10 = row.y10 == null ? l.lingshi || 0 : row.y10;
    row.y30 = row.y30 == null ? l.lingshi || 0 : row.y30;
    row.preDeath = l.lingshi || 0;
    row.deathYear = l.year;
    row.deathSpan = l.span;
    row.spanAtDeath = l.span;
    row.anomalies = anomalies;
    row.anomalyCount = anomalies.length;
    row.ageAtDeath = l.year;
    row.realm = l.realm || 0;
    row.realmName = (life.REALMS[l.realm || 0] || {}).name || '?';
    row.crafts = counts.crafts;
    row.pillsEaten = counts.pillsEaten;
    row.shijingRuns = counts.shijingRuns;
    row.duels = counts.duels;
    row.gifts = counts.gifts;
    row.curve = curve;
    row.flow = flow;
    row.bands = bands;
    row.firstAfford = firstAfford;
    row.spanLog = span;
    row.counts = counts;
    row.itemValue = itemValue;
    row.caveBuys = caveBuys;
    if (SAVE_LOG) row.tx = tx || [];
    row.produced = produced;
    row.bought = bought;
    row.giftItems = giftItems;
    row.guardHit = guard >= MAX_ACTIONS;
    row.errors = errs;
    if (guard >= MAX_ACTIONS) anomalies.push('guard_hit_900');
    if (row.guardHit) row.anomalyCount = anomalies.length;
    if (!Number.isFinite(l.span) || l.span <= 0) anomalies.push(`end_span=${l.span}`);
    if (l.lingshi > 99999) anomalies.push(`end_lingshi_gt_99999=${l.lingshi}`);
    if (l.lingshi < 0) anomalies.push(`end_lingshi_negative=${l.lingshi}`);
    if (l.span < l.year && !life.isDead(st)) anomalies.push(`end_span_lt_year_but_alive=${l.span}<${l.year}`);
    return row;
  } finally {
    Math.random = savedRandom;
  }
}

/* ------------------------------ 跑 40 世 ------------------------------ */
const rows = [];
for (let i = 0; i < RUNS; i++) rows.push(oneLife(i));

/* ------------------------------ 聚合 ------------------------------ */
const sumBy = (key) => rows.reduce((a, r) => a + (r[key] || 0), 0);
const aggFlow = blankFlow();
for (const r of rows) {
  for (const k of INC_KEYS) aggFlow.inc[k] += r.flow.inc[k] || 0;
  for (const k of EXP_KEYS) aggFlow.exp[k] += r.flow.exp[k] || 0;
}
const aggSpan = blankSpan();
for (const r of rows) for (const k of SPAN_KEYS) aggSpan[k] += r.spanLog[k] || 0;

// 分年龄段现金流（40 世合计）
const aggBands = Object.fromEntries(BANDS.map(([k]) => [k, { inc: 0, exp: 0 }]));
for (const r of rows) for (const [k] of BANDS) {
  aggBands[k].inc += (r.bands && r.bands[k] && r.bands[k].inc) || 0;
  aggBands[k].exp += (r.bands && r.bands[k] && r.bands[k].exp) || 0;
}
const bandSummary = {};
for (const [k] of BANDS) {
  const x = aggBands[k];
  bandSummary[k] = {
    inc: x.inc, exp: x.exp, net: x.inc - x.exp,
    burnRatePct: x.inc ? f1((x.exp / x.inc) * 100) : null,
  };
}

// 首次买得起关键物的年龄分位
const firstAffordStats = {};
for (const k of ['6', '14', '24', '28', '48']) {
  const vals = rows.map((r) => r.firstAfford && r.firstAfford[k]).filter((x) => Number.isFinite(x));
  firstAffordStats[k] = { hitPct: f1((vals.length / RUNS) * 100), ...stats(vals) };
}

const lingshiStats = {
  start: stats(rows.map((r) => r.startLingshi)),
  y10: stats(rows.map((r) => r.y10)),
  y30: stats(rows.map((r) => r.y30)),
  preDeath: stats(rows.map((r) => r.preDeath)),
  maxEver: stats(rows.map((r) => Math.max(...Object.values(r.curve || { 0: 0 }), r.preDeath || 0))),
};
const lifeStats = {
  ageAtDeath: stats(rows.map((r) => r.ageAtDeath)),
  spanAtDeath: stats(rows.map((r) => r.spanAtDeath)),
  realmNo: stats(rows.map((r) => r.realm)),
};

// 死亡年龄直方图（每 10 年桶 + 关键整点 80/200/500）
const deathBuckets = {};
for (const r of rows) {
  const a = r.ageAtDeath;
  const key = a <= 85 ? '≤85（练气 80 段）' : a <= 205 ? '86–205（筑基 200 段）' : a <= 505 ? '206–505（金丹 500 段）' : '>505';
  deathBuckets[key] = (deathBuckets[key] || 0) + 1;
}
const deathExact = {};
for (const r of rows) deathExact[r.ageAtDeath] = (deathExact[r.ageAtDeath] || 0) + 1;
const topDeathAges = Object.entries(deathExact).sort((a, b) => b[1] - a[1]).slice(0, 10);

// 里程碑曲线（每个年龄点的灵石分位）
const curveByAge = {};
for (const m of [16, 20, 26, 30, 36, 46, 56, 66, 76, 86, 106, 126, 156, 196, 246, 306, 406, 506]) {
  const vals = rows.map((r) => (r.curve && r.curve[m] != null ? r.curve[m] : null)).filter((x) => x != null);
  curveByAge[m] = stats(vals);
}

// 分年龄段净现金流（按每次生命内年龄窗口汇总太粗；用 40 世总体的分期：以当前年份所在阶段）
// 这里用逐世「死亡前」资产负债表 + 里程碑差值近似：
const bandFlows = {
  '16–25（前 10 年）': { inc: 0, exp: 0 },
  '26–45（第 10–30 年）': { inc: 0, exp: 0 },
  '46–79（第 30–64 年）': { inc: 0, exp: 0 },
  '80+（筑基后）': { inc: 0, exp: 0 },
};
// 逐世用里程碑余额差分与期间收入/支出无法直接拆；改在报告里用年度采样趋势 + 总收支表。
// 为了让「哪一年开始只涨不花」可量化，记录 40 世中位曲线斜率与各阶段余额中位。

// 关键物可负担率（在各检查点）
const keyPrices = { '符 6': 6, '一阶丹 14': 14, '残卷 24': 24, '二阶丹 28': 28, '三阶丹 48': 48 };
function affordRate(getter, p) {
  const vals = rows.map(getter).filter((x) => Number.isFinite(x));
  if (!vals.length) return null;
  return f1((vals.filter((v) => v >= p).length / vals.length) * 100);
}
const afford = {};
for (const [label, p] of Object.entries(keyPrices)) {
  afford[label] = {
    y10: affordRate((r) => r.y10, p),
    y30: affordRate((r) => r.y30, p),
    preDeath: affordRate((r) => r.preDeath, p),
  };
}

// 分类净现金流排序
const netGroups = [
  ['坊市/营生（G-01 行动）', aggFlow.inc.market_work, 0],
  ['后山寻物（G-04 结算+宝匣）', aggFlow.inc.shijing, 0],
  ['宗门月俸', aggFlow.inc.salary, 0],
  ['炼丹卖丹（G-03 产物/山下）', aggFlow.inc.sell_dan, 0],
  ['斗法（G-02 奖励−罚没）', aggFlow.inc.duel, aggFlow.exp.duel_loss],
  ['奇遇事件（净）', aggFlow.inc.events, aggFlow.exp.events],
  ['因果账（回流−还债）', aggFlow.inc.debt_back, aggFlow.exp.debt],
  ['宗门/章节/传承', aggFlow.inc.quests, 0],
  ['其他收入−其他支出', aggFlow.inc.other_in, aggFlow.exp.other_out],
  ['百宝阁成品/残卷', 0, aggFlow.exp.shop_goods],
  ['符纸/符材（含买符）', 0, aggFlow.exp.fu_mats],
  ['丹材（含药/血/皮/骨/丹料）', 0, aggFlow.exp.dan_mats],
  ['礼物（机会成本）', 0, aggFlow.exp.gifts],
  ['宗门大比缺考罚没', 0, aggFlow.exp.dsl_fine],
  ['修器/坐骑', 0, aggFlow.exp.mend],
  ['洞府维护', 0, aggFlow.exp.cave],
];
const netRanked = netGroups
  .map(([name, inc, exp]) => ({ name, inc, exp, net: inc - exp }))
  .sort((a, b) => Math.abs(b.net) - Math.abs(a.net));

// 逐世净现金流（总入 - 总出）
const perLifeNet = rows.map((r) => {
  const inc = Object.values(r.flow.inc).reduce((a, b) => a + b, 0);
  const exp = Object.values(r.flow.exp).reduce((a, b) => a + b, 0);
  return inc - exp;
});

// 汇总计数器
const aggCounts = {};
for (const r of rows) for (const [k, v] of Object.entries(r.counts)) {
  if (typeof v !== 'number') continue;
  aggCounts[k] = (aggCounts[k] || 0) + v;
}
const duelByFoe = {};
for (const r of rows) for (const [k, v] of Object.entries(r.counts.duelByFoe || {})) {
  if (!duelByFoe[k]) duelByFoe[k] = { n: 0, w: 0, l: 0, f: 0 };
  duelByFoe[k].n += v.n; duelByFoe[k].w += v.w; duelByFoe[k].l += v.l; duelByFoe[k].f += v.f;
}
const prodTotals = {};
const buyTotals = {};
const sellItems = {};
for (const r of rows) {
  for (const [k, v] of Object.entries(r.produced || {})) prodTotals[k] = (prodTotals[k] || 0) + v;
  for (const [k, v] of Object.entries(r.bought || {})) buyTotals[k] = (buyTotals[k] || 0) + v;
  for (const [k, v] of Object.entries(r.counts.shopSellByItem || {})) sellItems[k] = (sellItems[k] || 0) + v;
}

// 异常汇总
const anomalyRows = rows.filter((r) => r.anomalyCount > 0);
const anomalyTypes = {};
for (const r of rows) for (const a of r.anomalies) {
  const t = a.split('=')[0].split('@')[0];
  anomalyTypes[t] = (anomalyTypes[t] || 0) + 1;
}
const errorTypes = {};
for (const r of rows) for (const e of r.errors) errorTypes[e.split(':')[0]] = (errorTypes[e.split(':')[0]] || 0) + 1;

const summary = {
  meta: {
    runs: RUNS, seedBase: BASE,
    baseline: 'lingxu/integration @ 8f0f71f + F-06（口径沿用 A-21F，含 W5 合入）',
    generatedAt: new Date().toISOString(),
    policy: '正常经营型：G-01 年度行动 + 主拍/余拍 + G-03 开炉/取材 + G-04 后山每 9 年 + G-02 斗法 + 百宝阁买符/丹材/残卷 + 卖丹符 + 洞府维护(200+余钱) + 送礼',
  },
  lingshiStats,
  lifeStats,
  deathBuckets,
  topDeathAges,
  curveByAge,
  afford,
  firstAffordStats,
  bandSummary,
  aggFlow,
  aggSpan,
  netRanked,
  perLifeNet: stats(perLifeNet),
  aggCounts,
  duelByFoe,
  prodTotals,
  buyTotals,
  sellItems,
  anomalies: { rowsWithAny: anomalyRows.length, types: anomalyTypes, details: anomalyRows.map((r) => ({ run: r.run, seed: r.seed, anomalies: r.anomalies })) },
  errors: { rowsWithAny: rows.filter((r) => r.errors.length).length, types: errorTypes },
};

/* ------------------------------ 输出 ------------------------------ */
const outDir = path.dirname(OUT);
if (outDir && !fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

const lines = [];
const P = (s = '') => lines.push(s);
P(`== F-06 数值调平 · 经济 40 世复测（seed base ${BASE}，基线 8f0f71f，口径同 A-21F）==`);
P('');
P(`【1. 灵石曲线（${RUNS} 世分位，单位：枚）】`);
for (const [label, s] of Object.entries(lingshiStats)) {
  P(`${label.padEnd(10)} n=${s.n} min=${s.min} p10=${s.p10} p25=${s.p25} p50=${s.p50} p75=${s.p75} p90=${s.p90} max=${s.max} mean=${s.mean}`);
}
P('');
P('  年份里程碑（存活到该岁者的余额分位）：');
for (const [age, s] of Object.entries(curveByAge)) {
  if (!s.n) continue;
  P(`  ${String(age).padStart(3)} 岁  n=${String(s.n).padStart(2)}  p50=${s.p50}  p90=${s.p90}  max=${s.max}  mean=${s.mean}`);
}
P('');
P('【2. 寿元曲线】');
P(`死亡年龄：min=${lifeStats.ageAtDeath.min} p10=${lifeStats.ageAtDeath.p10} p50=${lifeStats.ageAtDeath.p50} p90=${lifeStats.ageAtDeath.p90} max=${lifeStats.ageAtDeath.max} mean=${lifeStats.ageAtDeath.mean}`);
P(`寿元上限：min=${lifeStats.spanAtDeath.min} p10=${lifeStats.spanAtDeath.p10} p50=${lifeStats.spanAtDeath.p50} p90=${lifeStats.spanAtDeath.p90} max=${lifeStats.spanAtDeath.max}`);
P(`死亡年龄分布：${JSON.stringify(deathBuckets)}`);
P(`最高频死亡年龄：${topDeathAges.map(([a, n]) => `${a}岁×${n}`).join(' ') || '—'}`);
P(`寿元变动归因（${RUNS} 世合计，年）：`);
for (const k of SPAN_KEYS) if (aggSpan[k]) P(`  ${SPAN_CN[k].padEnd(18)} ${aggSpan[k]}`);
P('');
P(`【3. 来源 vs 花销（${RUNS} 世合计，灵石）】`);
P(`总收入：${Object.values(aggFlow.inc).reduce((a, b) => a + b, 0)} · 总支出：${Object.values(aggFlow.exp).reduce((a, b) => a + b, 0)} · 净：${Object.values(aggFlow.inc).reduce((a, b) => a + b, 0) - Object.values(aggFlow.exp).reduce((a, b) => a + b, 0)}`);
P('  收入来源：');
for (const k of [...INC_KEYS].sort((a, b) => aggFlow.inc[b] - aggFlow.inc[a])) {
  P(`  ${(CN[k] || k).padEnd(14)} ${String(aggFlow.inc[k]).padStart(7)}  均 ${f1(aggFlow.inc[k] / RUNS)}/世`);
}
P('  支出花销：');
for (const k of [...EXP_KEYS].sort((a, b) => aggFlow.exp[b] - aggFlow.exp[a])) {
  P(`  ${(CN[k] || k).padEnd(14)} ${String(aggFlow.exp[k]).padStart(7)}  均 ${f1(aggFlow.exp[k] / RUNS)}/世`);
}
P('  净现金流排序（净额 |值| 降序，正=净流入 / 负=净流出）：');
for (const x of netRanked) {
  P(`  ${x.name.padEnd(26)} 净 ${x.net >= 0 ? '+' : ''}${String(x.net).padStart(6)}   (入 ${x.inc} / 出 ${x.exp})`);
}
P('');
P('  分年龄段现金流（40 世合计；burn=支出/收入）：');
for (const [k, x] of Object.entries(bandSummary)) {
  P(`  ${k.padEnd(8)} 入 ${String(x.inc).padStart(6)} · 出 ${String(x.exp).padStart(6)} · 净 ${String(x.net).padStart(6)} · burn ${x.burnRatePct == null ? '—' : x.burnRatePct + '%'}`);
}
P('');
P('【4. 关键物可负担率（%）】');
for (const [label, x] of Object.entries(afford)) {
  P(`  ${label.padEnd(10)} 第10年 ${x.y10}% · 第30年 ${x.y30}% · 死亡前 ${x.preDeath}%`);
}
P('  首次买得起年龄（40 世中位数 / 达成年占比）：');
for (const [price, x] of Object.entries(firstAffordStats)) {
  P(`  价 ${String(price).padStart(2)} 枚  p50=${x.p50 == null ? '—' : x.p50}岁  p90=${x.p90 == null ? '—' : x.p90}岁  达成 ${x.hitPct}%`);
}
P('');
P('【5. 行为/系统触达（40 世合计）】');
P(Object.entries(aggCounts).filter(([, v]) => typeof v === 'number').map(([k, v]) => `${k}=${v}`).join(' '));
P(`斗法对手（场/胜/负）：${Object.entries(duelByFoe).sort((a, b) => b[1].n - a[1].n).map(([k, v]) => `${k}:${v.n}/${v.w}/${v.l}`).join(' ')}`);
P(`生产（G-03）：${JSON.stringify(prodTotals)}`);
P(`百宝阁购买：${JSON.stringify(buyTotals)}`);
P(`百宝阁卖出（件）：${JSON.stringify(sellItems)}`);
P('');
P('【6. 边界异常】');
{
  const totInc = Object.values(aggFlow.inc).reduce((a, b) => a + b, 0);
  const totExp = Object.values(aggFlow.exp).reduce((a, b) => a + b, 0);
  const cashNet = totInc - (totExp - aggFlow.exp.gifts);
  const preSum = rows.reduce((a, r) => a + (r.preDeath || 0), 0);
  P(`对账：现金净流 ${cashNet}（总收入 ${totInc} − 现金支出 ${totExp - aggFlow.exp.gifts}）vs 死亡前余额合计 ${preSum}（差 ${cashNet - preSum}；礼物机会成本 ${aggFlow.exp.gifts} 非现金，单列）`);
}
P(`有异常世数：${anomalyRows.length}/${RUNS} · 类型：${JSON.stringify(anomalyTypes)}`);
P(`运行错误世数：${rows.filter((r) => r.errors.length).length}/${RUNS} · 类型：${JSON.stringify(errorTypes)}`);
for (const r of anomalyRows.slice(0, 12)) P(`  run ${r.run} seed ${r.seed}: ${r.anomalies.join('; ')}`);
P('');
P('【7. 逐世明细】');
P('RUN\tSEED\tROOT\tAGE\tSPAN\tREALM\tY10\tY30\tPREDEATH\tNET\tIN\tOUT\tCRAFTS\tPILLS\tSHIJING\tDUELS\tGIFTS');
for (const r of rows) {
  const inc = Object.values(r.flow.inc).reduce((a, b) => a + b, 0);
  const exp = Object.values(r.flow.exp).reduce((a, b) => a + b, 0);
  P([r.run, r.seed, r.root, r.ageAtDeath, r.spanAtDeath, r.realmName, r.y10, r.y30, r.preDeath,
    inc - exp, inc, exp, r.crafts, r.pillsEaten, r.shijingRuns, r.duels, r.gifts].join('\t'));
}

/* 可选：pass-2 逐笔流水（按十年汇总；礼物机会成本不计现金余额） */
if (SAVE_LOG) {
  P('');
  P(`【8. ${RUNS} 世收支流水（按十年；现金余额从 0 起算，礼物非现金不计）】`);
  const CATCN = CN;
  for (const r of rows) {
    P('');
    P(`— 第 ${r.run} 世 · seed ${r.seed} · ${r.root}/${r.element} · 终年 ${r.ageAtDeath}（${r.realmName}）· y10=${r.y10} · y30=${r.y30} · 死前=${r.preDeath}`);
    P(`  卖丹：可用 ${r.counts.sellDanActionAvail} 次 / 实际卖出 ${r.counts.sellPillsCalls} 次 / 得 ${r.counts.sellPillsGot} 枚 · 洞府维护 ${r.counts.caveKeep} 次`);
    if (r.caveBuys && r.caveBuys.length) {
      P(`  洞府维护明细：${r.caveBuys.map((x) => `${x.year}岁 ${x.cost}枚(余${x.balance})`).join(' · ')}`);
    }
    const buckets = new Map();
    for (const e of r.tx || []) {
      const b = Math.floor((e.year - 16) / 10) * 10 + 16;
      if (!buckets.has(b)) buckets.set(b, { inc: 0, exp: 0, inCats: {}, outCats: {} });
      const x = buckets.get(b);
      if (e.kind === 'in') { x.inc += e.amount; x.inCats[e.cat] = (x.inCats[e.cat] || 0) + e.amount; }
      else if (e.cat !== 'gifts') { x.exp += e.amount; x.outCats[e.cat] = (x.outCats[e.cat] || 0) + e.amount; }
    }
    let cash = 0;
    for (const b of [...buckets.keys()].sort((a, b2) => a - b2)) {
      const x = buckets.get(b);
      cash += x.inc - x.exp;
      const top = (o, n = 2) => Object.entries(o).sort((a, b2) => b2[1] - a[1]).slice(0, n).map(([k, v]) => `${CATCN[k] || k} ${v}`).join('、') || '—';
      P(`  ${String(b).padStart(3)}–${String(Math.min(999, b + 9)).padEnd(3)} 入 ${String(x.inc).padStart(5)} 出 ${String(x.exp).padStart(5)} 净 ${String(x.inc - x.exp).padStart(6)} 余 ${String(cash).padStart(5)} | 入:${top(x.inCats)} | 出:${top(x.outCats)}`);
    }
  }
}

const text = lines.join('\n') + '\n';
process.stdout.write(text);
fs.writeFileSync(`${OUT}.out`, text);
fs.writeFileSync(`${OUT}.json`, JSON.stringify({ summary, lives: SAVE_DETAIL ? rows : rows.map(({ flow, spanLog, counts, curve, ...x }) => x) }, null, 2) + '\n');

// TSV：逐世
const tsvHead = [
  'run', 'seed', 'root', 'purity', 'element', 'ageAtDeath', 'spanAtDeath', 'realmName',
  'startLingshi', 'y10', 'y30', 'preDeath', 'maxCurve',
  ...INC_KEYS.map((k) => `in_${k}`), ...EXP_KEYS.map((k) => `out_${k}`),
  'net', ...SPAN_KEYS.map((k) => `span_${k}`),
  'crafts', 'craftSuccess', 'craftFail', 'craftMengFail', 'gathers', 'pillsEaten',
  'shijingRuns', 'duels', 'duelWins', 'duelLoses', 'gifts', 'shopBuys', 'shopSells', 'shopJuan',
  'breakthroughTry', 'breakthroughOK', 'breakthroughFail', 'anomalyCount',
].join('\t');
const tsvBody = rows.map((r) => {
  const inc = Object.values(r.flow.inc).reduce((a, b) => a + b, 0);
  const exp = Object.values(r.flow.exp).reduce((a, b) => a + b, 0);
  const maxCurve = Math.max(...Object.values(r.curve || { 0: 0 }), r.preDeath || 0);
  return [
    r.run, r.seed, r.root, r.purity, r.element, r.ageAtDeath, r.spanAtDeath, r.realmName,
    r.startLingshi, r.y10, r.y30, r.preDeath, maxCurve,
    ...INC_KEYS.map((k) => r.flow.inc[k] || 0), ...EXP_KEYS.map((k) => r.flow.exp[k] || 0),
    inc - exp, ...SPAN_KEYS.map((k) => r.spanLog[k] || 0),
    r.crafts, r.counts.craftSuccess, r.counts.craftFail, r.counts.craftMengFail, r.counts.gathers, r.pillsEaten,
    r.shijingRuns, r.duels, r.counts.duelWins, r.counts.duelLoses, r.gifts, r.counts.shopBuys, r.counts.shopSells, r.counts.shopJuan,
    r.counts.breakthroughTry, r.counts.breakthroughOK, r.counts.breakthroughFail, r.anomalyCount,
  ].join('\t');
}).join('\n');
fs.writeFileSync(`${OUT}.tsv`, tsvHead + '\n' + tsvBody + '\n');
