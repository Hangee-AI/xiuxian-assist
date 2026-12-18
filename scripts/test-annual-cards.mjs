#!/usr/bin/env node
/* W7-D4 年度行动 2.0 展示层验收（Node 纯逻辑；不碰 DOM / localStorage / 网络）
 * 用法：node scripts/test-annual-cards.mjs
 *
 * 覆盖：
 *   Ⅰ 结构：六种行动标签 / 每年 3 张唯一卡 / 每张写清 收益+风险+耗时 / 同年同牌、换年换手
 *   Ⅱ 按境界与状态挑牌：无灵根→历练、有伤→休养+养伤、有牵挂→访友+了结、缺灵石→营生、
 *      高境/道行顶边→修炼、有剑→探后山
 *   Ⅲ 确认「这一年会失去什么」：年限/余寿/耗年倍率/必付代价/风险/入口不占本年
 *   Ⅳ 耗时与降级：正常 340ms 上限；reduceMotion / 低画质 / 系统减少动效 0ms
 *   Ⅴ 不改数值：只读、不写 state；40 世抽样手牌结构合法；不调用 resolveAction
 */
import fs from 'node:fs';
import * as life from '../src/life.js';
import * as ac from '../src/annual-cards.js';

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

function makeState(opts = {}) {
  const st = {
    merit: opts.merit || 0,
    done: {},
    spirit: opts.noSpirit ? null : { element: 'fire', purity: 60, gradeKey: 'up', traits: [] },
  };
  const l = life.ensure(st);
  l.seed = ((opts.seed || 7) * 2654435761) >>> 0 || 1;
  l.year = opts.year === undefined ? 22 : opts.year;
  l.span = opts.span === undefined ? 80 : opts.span;
  l.lingshi = opts.lingshi === undefined ? 50 : opts.lingshi;
  if (opts.realm !== undefined) l.realm = opts.realm;
  if (opts.wounds) l.wounds = opts.wounds;
  if (opts.mind) l.mind = opts.mind;
  if (opts.sword) l.bag.sword = 'duanshui';
  if (opts.pill) {
    l.bag.pill = 1;
    l.items = Object.assign({}, l.items || {}, { p_huoxue: 1 });
  }
  return st;
}

/* ============================ Ⅰ. 结构 ============================ */
function partStructure() {
  section('Ⅰ. 结构：六类标签 · 每年三张唯一卡 · 收益/风险/耗时写全');
  eq('Ⅰ-1 六类行动标签', ac.ANNUAL_CARD_TAGS, {
    seclude: '修炼', travel: '历练', visit: '访友', work: '营生', explore: '探后山', rest: '休养',
  });
  const st = makeState();
  const h = ac.buildAnnualHand(st);
  eq('Ⅰ-2 每年恰好三张', h.cards.length, 3);
  ok('Ⅰ-3 三张卡不重复', new Set(h.cards.map((c) => c.actionId)).size === 3,
    h.cards.map((c) => `${c.actionId}/${c.optionId}`).join(' | '));
  ok('Ⅰ-4 三张卡都在六种行动内', h.cards.every((c) => ac.ANNUAL_CARD_TAGS[c.actionId]),
    h.cards.map((c) => c.actionId).join(','));
  ok('Ⅰ-5 每张卡都有 收益/风险/耗时 三个非空字段',
    h.cards.every((c) => c.tag && c.name && c.optionLabel
      && Array.isArray(c.gain) && c.gain.length && c.gain.every((x) => typeof x === 'string' && x.trim())
      && Array.isArray(c.risk) && c.risk.length && c.risk.every((x) => typeof x === 'string' && x.trim())
      && typeof c.timeLabel === 'string' && c.timeLabel.trim()),
    h.cards.map((c) => `${c.tag}:${c.gain.length}/${c.risk.length}/${c.timeLabel}`).join(' | '));
  ok('Ⅰ-6 非入口卡耗时写清「耗 N 年 · 寿元 -N 年」',
    h.cards.every((c) => c.entry ? /不占本年/.test(c.timeLabel) : /耗\s*\d+\s*年/.test(c.timeLabel) && /寿元\s*-\d+\s*年/.test(c.timeLabel)),
    h.cards.map((c) => c.timeLabel).join(' | '));
  ok('Ⅰ-7 每张卡的 optionId 都是 life.actionOptions 当前可选项',
    h.cards.every((c) => life.actionOptions(st, c.actionId).some((o) => o.id === c.optionId)));
  eq('Ⅰ-8 同年同档同牌（可复现）', ac.cardSignature(ac.buildAnnualHand(st)), ac.cardSignature(h));
  const stYears = makeState();
  const sigs = new Set();
  for (let y = 22; y < 32; y++) {
    life.ensure(stYears).year = y;
    sigs.add(ac.cardSignature(ac.buildAnnualHand(stYears)));
  }
  ok('Ⅰ-9 换年会换手牌（10 年 ≥ 3 种组合）', sigs.size >= 3, `${sigs.size} 种`);
}

/* ============================ Ⅱ. 按境界 / 状态挑牌 ============================ */
function partSelect() {
  section('Ⅱ. 按境界 / 状态：六类行动都能按处境浮上来');
  const has = (hand, id) => hand.cards.some((c) => c.actionId === id);
  {
    const st = makeState({ noSpirit: true, year: 16 });
    const h = ac.buildAnnualHand(st);
    ok('Ⅱ-1 无灵根 / 首年 → 历练（游历）在手里', has(h, 'travel'), h.cards.map((c) => c.actionId).join(','));
  }
  {
    const st = makeState({ wounds: [{ name: '旧伤', until: 40, pen: 0.12 }] });
    const h = ac.buildAnnualHand(st);
    const rest = h.cards.find((c) => c.actionId === 'rest');
    ok('Ⅱ-2 有旧伤 → 休养在手里且默认「养伤调息」', has(h, 'rest') && rest && rest.optionId === 'recover',
      h.cards.map((c) => `${c.actionId}:${c.optionId}`).join(','));
  }
  {
    const st = makeState({ mind: [{ id: 'xiaoman_map', got: 16, due: 30 }], year: 20 });
    const h = ac.buildAnnualHand(st);
    const visit = h.cards.find((c) => c.actionId === 'visit');
    ok('Ⅱ-3 有牵挂 → 访友在手里且默认「同某人了结心事」', has(h, 'visit') && visit && visit.optionId === 'together',
      h.cards.map((c) => `${c.actionId}:${c.optionId}`).join(','));
  }
  {
    const st = makeState({ lingshi: 0, year: 22 });
    const h = ac.buildAnnualHand(st);
    ok('Ⅱ-4 缺灵石（0）→ 营生在手里', has(h, 'work'), h.cards.map((c) => c.actionId).join(','));
  }
  {
    const st = makeState({ realm: 2, year: 60, span: 320 });
    const h = ac.buildAnnualHand(st);
    ok('Ⅱ-5 高境（元婴）→ 修炼（静修）在手里', has(h, 'seclude'), h.cards.map((c) => c.actionId).join(','));
  }
  {
    const st = makeState({ realm: 1, year: 45, span: 200, sword: true });
    const h = ac.buildAnnualHand(st);
    ok('Ⅱ-6 有剑 + 中境 → 探后山（探秘境）在手里', has(h, 'explore'), h.cards.map((c) => c.actionId).join(','));
  }
  {
    const st = makeState({ merit: 9999, year: 40 });
    const h = ac.buildAnnualHand(st);
    ok('Ⅱ-7 道行顶到境界边 → 修炼（静修）在手里', has(h, 'seclude'), h.cards.map((c) => c.actionId).join(','));
  }
  {
    const sets = new Set();
    for (let realm = 0; realm <= 3; realm++) {
      const st = makeState({ realm, year: 20 + realm * 15, span: 80 + realm * 120 });
      const h = ac.buildAnnualHand(st);
      ok(`Ⅱ-8 境 ${realm} 仍恰好三张唯一卡`, h.cards.length === 3 && new Set(h.cards.map((c) => c.actionId)).size === 3,
        h.cards.map((c) => c.actionId).join(','));
      sets.add(ac.cardSignature(h));
    }
    ok('Ⅱ-9 不同境界手牌不同（≥ 2 种组合）', sets.size >= 2, `${sets.size} 种`);
  }
}

/* ============================ Ⅲ. 确认「这一年会失去什么」 ============================ */
function partConfirm() {
  section('Ⅲ. 确认页：这一年会失去什么（只展示，不结算）');
  const st = makeState({ year: 22, lingshi: 50 });
  const conf = ac.buildAnnualConfirm(st, 'seclude', 'seclude');
  ok('Ⅲ-1 标题就是「这一年会失去什么」', conf && conf.title === '这一年会失去什么', conf && conf.title);
  ok('Ⅲ-2 失去清单含寿元与光阴机会',
    conf.loses.some((x) => x.kind === 'time' && /-1 年/.test(x.text))
    && conf.loses.some((x) => x.kind === 'chance'),
    conf.loses.map((x) => `${x.label}:${x.text}`).join(' || '));
  eq('Ⅲ-3 年岁与余寿算对（22→23，余寿 58→57）',
    [conf.yearFrom, conf.yearTo, conf.leftBefore, conf.leftAfter], [22, 23, 58, 57]);
  ok('Ⅲ-4 写清换来的与仍要担的', conf.gainSummary.length > 0 && conf.riskSummary.length > 0,
    `${conf.gainSummary} / ${conf.riskSummary}`);

  // 高境光阴倍率：金丹 flow=3（realm=2）
  const hi = makeState({ realm: 2, year: 60, span: 320, lingshi: 50 });
  const hc = ac.buildAnnualConfirm(hi, 'seclude', 'seclude');
  eq('Ⅲ-5 高境按光阴倍率 3 年计（60→63，余寿 260→257）',
    [hc.flow, hc.yearFrom, hc.yearTo, hc.leftBefore, hc.leftAfter], [3, 60, 63, 260, 257]);
  ok('Ⅲ-6 高境确认文案写 寿元 -3 年', hc.loses.some((x) => x.kind === 'time' && /-3 年/.test(x.text)),
    hc.loses.map((x) => x.text).join(' || '));

  // 入口类：不占本年
  const entries = life.actionOptions(st, 'explore').filter((o) => o.entry);
  ok('Ⅲ-7 探后山有入口类选项', entries.length >= 1, entries.map((o) => o.id).join(','));
  if (entries.length) {
    const ec = ac.buildAnnualConfirm(st, 'explore', entries[0].id);
    ok('Ⅲ-8 入口确认不占本年（年岁/余寿不变）',
      ec.entry && ec.flow === 0 && ec.yearTo === ec.yearFrom && ec.leftAfter === ec.leftBefore
      && ec.loses.some((x) => x.kind === 'entry'),
      ec.loses.map((x) => `${x.label}:${x.text}`).join(' || '));
  }

  // 必付代价：修器 灵石 -6（材料够）/ 不足时按现有灵石
  const mend = ac.buildAnnualConfirm(st, 'seclude', 'mend');
  ok('Ⅲ-9 修器确认写清必付 灵石 -6', mend.loses.some((x) => x.kind === 'pay' && /灵石 -6/.test(x.text)),
    mend.loses.map((x) => x.text).join(' || '));
  const poor = makeState({ lingshi: 2 });
  const mendPoor = ac.buildAnnualConfirm(poor, 'seclude', 'mend');
  ok('Ⅲ-10 灵石不足 6 时按现有 2 写（不虚报）',
    mendPoor.loses.some((x) => x.kind === 'pay' && /灵石 -2/.test(x.text)),
    mendPoor.loses.map((x) => x.text).join(' || '));

  // 有丹：休养服丹写丹 -1；营生卖丹写卖掉
  const pillSt = makeState({ pill: true });
  const pillC = ac.buildAnnualConfirm(pillSt, 'rest', 'pill');
  ok('Ⅲ-11 服丹确认写清 丹 -1', pillC.loses.some((x) => x.kind === 'pay' && /丹 -1/.test(x.text)),
    pillC.loses.map((x) => x.text).join(' || '));

  // 风险：采药写清检定/受伤/再折年
  const herbC = ac.buildAnnualConfirm(st, 'explore', 'herb');
  ok('Ⅲ-12 采药确认写清风险（检定/受伤/再折年）',
    /检定|成算/.test(herbC.riskSummary) && /受伤/.test(herbC.riskSummary) && /再折/.test(herbC.riskSummary),
    herbC.riskSummary);

  // 非法行动/选项返回 null
  ok('Ⅲ-13 非法行动/选项不崩、返回 null',
    ac.buildAnnualConfirm(st, 'nope', 'x') === null && ac.buildAnnualConfirm(st, 'seclude', 'nope') === null);
}

/* ============================ Ⅳ. 耗时与降级 ============================ */
function partTiming() {
  section('Ⅳ. 耗时与降级路径（reduceMotion / 低画质）');
  const n = ac.timingFor({});
  eq('Ⅳ-1 正常动效预算', n, { revealMs: 340, cardInMs: 220, staggerMs: 60, confirmMs: 180, blockMs: 500 });
  ok('Ⅳ-2 正常遮挡/阻塞上限 ≤ 500ms', n.blockMs <= 500 && n.revealMs <= 400, `block=${n.blockMs} reveal=${n.revealMs}`);
  const r = ac.timingFor({ reduceMotion: true });
  const q = ac.timingFor({ lowQuality: true });
  const s = ac.timingFor({ systemReduced: true });
  const zero = { revealMs: 0, cardInMs: 0, staggerMs: 0, confirmMs: 0, blockMs: 0 };
  eq('Ⅳ-3 reduceMotion → 动效 0ms', r, zero);
  eq('Ⅳ-4 低画质 → 动效 0ms', q, zero);
  eq('Ⅳ-5 系统 prefers-reduced-motion → 动效 0ms', s, zero);
  ok('Ⅳ-6 降级判定', ac.isDegradedEnv({ reduceMotion: true })
    && ac.isDegradedEnv({ lowQuality: true })
    && ac.isDegradedEnv({ systemReduced: true })
    && !ac.isDegradedEnv({}));
}

/* ============================ Ⅴ. 只读 / 不改数值 ============================ */
function partReadonly() {
  section('Ⅴ. 只读：不改 state、不调用 resolveAction、40 世抽样合法');
  const src = fs.readFileSync(new URL('../src/annual-cards.js', import.meta.url), 'utf8');
  const code = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  ok('Ⅴ-1 展示层不调用 resolveAction / spend / save', !/resolveAction\s*\(/.test(code) && !/\bspend\s*\(/.test(code) && !/\bsave\s*\(/.test(code));
  const states = [
    makeState(),
    makeState({ noSpirit: true }),
    makeState({ wounds: [{ name: '旧伤', until: 40, pen: 0.12 }] }),
    makeState({ mind: [{ id: 'xiaoman_map', got: 16, due: 30 }], year: 20 }),
    makeState({ realm: 2, year: 60, span: 320, sword: true, pill: true, lingshi: 0 }),
  ];
  let pure = true;
  let detail = '';
  for (const st of states) {
    // life.actionOptions 自己的读路径会补 lazy 字段；先预热，再验证 annual-cards 不写档。
    life.actionList(st);
    for (const a of life.ANNUAL_ACTION_ORDER) life.actionOptions(st, a);
    const before = JSON.stringify(st);
    const h = ac.buildAnnualHand(st);
    for (const c of h.cards) {
      describeCheck: {
        const con = ac.buildAnnualConfirm(st, c.actionId, c.optionId);
        if (!con || con.title !== '这一年会失去什么') { pure = false; detail = `${c.actionId}/${c.optionId}`; break describeCheck; }
      }
    }
    if (JSON.stringify(st) !== before) { pure = false; detail = 'state mutated'; break; }
  }
  ok('Ⅴ-2 buildAnnualHand / buildAnnualConfirm 不改 state', pure, detail || '5 组状态前后 JSON 完全一致');

  // 40 世抽样：结构、数值合法、无 NaN / 负数
  let bad = 0;
  let badDetail = '';
  let runs = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const st = makeState({
      seed,
      year: 16 + (seed % 50),
      span: 80 + (seed % 5) * 60,
      lingshi: (seed * 7) % 60,
      realm: seed % 4,
      sword: seed % 3 === 0,
      pill: seed % 4 === 0,
    });
    const h = ac.buildAnnualHand(st);
    runs++;
    if (h.cards.length !== 3 || new Set(h.cards.map((c) => c.actionId)).size !== 3) {
      bad++; badDetail = `seed ${seed} hand`; continue;
    }
    for (const c of h.cards) {
      if (!Number.isFinite(c.flow) || c.flow < 0) { bad++; badDetail = `seed ${seed} flow`; break; }
      const con = ac.buildAnnualConfirm(st, c.actionId, c.optionId);
      if (!con || !Number.isFinite(con.yearTo) || con.leftAfter < 0 || con.leftAfter > con.leftBefore) {
        bad++; badDetail = `seed ${seed} ${c.actionId}/${c.optionId}`; break;
      }
      if (!con.loses.length || !con.gainSummary || !con.riskSummary) {
        bad++; badDetail = `seed ${seed} empty confirm`; break;
      }
    }
  }
  ok('Ⅴ-3 40 世抽样手牌/确认全部合法', bad === 0, badDetail || `${runs} 组全部 3 张唯一卡、余寿非负`);
}

partStructure();
partSelect();
partConfirm();
partTiming();
partReadonly();

console.log('\n================ 汇总 ================');
console.log(`===== ${passN} PASS / ${failN} FAIL =====`);
if (fails.length) {
  console.log(`FAIL 项：${fails.join(' / ')}`);
  process.exit(1);
}
console.log('W7-D4 年度行动卡展示层验收通过。');
