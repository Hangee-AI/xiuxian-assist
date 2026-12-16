#!/usr/bin/env node
/* 首小时脚本化验收（K-21）
 *
 * 用法：node scripts/test-first-hour.mjs [--runs=12] [--draws=2] [--years=60] [--verbose]
 * 依赖：只 import ../src/life.js 与 ../src/scenes.js 的常量口径；不碰 DOM / localStorage / 网络。
 *
 * 口径（写在报告里，验收时按这条读）：
 *   - 前 60 分钟 = 沙漏 60 秒 1 年（scenes.js MS_PER_YEAR，S-14 §0），纯沙漏上限 60 年：
 *     16 岁开局 → 最多走到 76 岁（寿元 80 封顶）。读卡会暂停沙漏，所以真实首小时
 *     推进的年数更少；本脚本按「沙漏上限」跑，偏宽松，宁可放过也不冤枉。
 *   - 三个记忆点取自 S-12 §0.1：陈执事的一碗药（lg_med_open）、裴七替他守一夜
 *     （lg_night_open）、第一章炭房回响（ch1_coal → lg_coal_sun_give）。
 *   - 两组用例：
 *     Ⅰ 结构接线：卡在不在、字段对不对（静态）。
 *     Ⅱ 定向验收：用真实函数按 S-12 §5.1/§5.2 的 Demo 口径把三笔账走通（跳岁用
 *        spend，账用 ledgerAdd/ledgerSettle，回响卡用 ledgerEventFor），断言账 id、
 *        到期年、回响卡正文、了结结果。
 *     Ⅲ 自然首世切片：不跳卡、按真实 drawEvent 排期跑 N 个种子，记录 S-12 §8.2
 *        要求的六项观测，并对 HUD 关键状态逐拍断言。
 *   - 退出码：有 FAIL → 1；只有 WARN / 观测不到 → 0。
 *
 * 不改 src/、不写存档、不联网。
 */
import * as life from '../src/life.js';

/* ------------------------------- 常量 ------------------------------- */

/* 沙漏：scenes.js 的 MS_PER_YEAR 是 60000，这里照抄口径，不从 DOM 读 */
const MS_PER_YEAR = 60000;
/* 前 60 分钟（纯沙漏上限）：60 分钟 × 60 秒 ÷ 60 秒/年 = 60 年 */
const FIRST_HOUR = { minutes: 60, years: 60 };
/* 首小时路线：S-14 的「广场测灵根 → 森林采药 → 藏经阁」，其余时间在舆图 */
const ROUTE = ['plaza', 'forest', 'library', 'alchemy', 'gate', 'sword', 'plaza', 'map'];
const ELEMENTS = ['fire', 'wood', 'water', 'metal', 'earth'];

/* 三个记忆点：卡 id / 链 / 期待写进账本的 id / 期待第一次回响的卡 id */
const MEMORY = {
  coal: {
    name: '第一章炭房回响',
    card: 'ch1_coal',
    ledgerId: 'lg_coal_sun_give',
    echoId: 'lg_lg_coal_sun_give_0',
    echoYears: 12,
  },
  med: {
    name: '陈执事的一碗药',
    card: 'lg_med_open',
    ledgerId: 'lg_med_chen',
    echoId: 'lg_lg_med_chen_0',
    echoYears: 8,
  },
  night: {
    name: '裴七替他守一夜',
    card: 'lg_night_open',
    ledgerId: 'lg_night_peiqi',
    echoId: 'lg_lg_night_peiqi_0',
    echoYears: 6,
  },
};

/* ------------------------------- 参数 ------------------------------- */

function argOf(key, dflt) {
  const hit = process.argv.find((a) => a.startsWith(`--${key}=`));
  return hit ? hit.slice(key.length + 3) : dflt;
}
const RUNS = Math.max(1, Number(argOf('runs', 12)) || 12);
const DRAWS = Math.max(1, Number(argOf('draws', 2)) || 2);
const YEARS = Math.max(1, Number(argOf('years', FIRST_HOUR.years)) || FIRST_HOUR.years);
const VERBOSE = process.argv.includes('--verbose');

/* ------------------------------- 记账 ------------------------------- */

let passN = 0;
let failN = 0;
let warnN = 0;
const fails = [];
const warns = [];

function pass(name, detail) {
  passN++;
  console.log(`PASS ${name}${detail === undefined ? '' : ` · ${detail}`}`);
}
function warn(name, detail) {
  warnN++;
  warns.push(name);
  console.log(`WARN ${name}${detail === undefined ? '' : ` · ${detail}`}`);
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
function section(title) {
  console.log(`\n== ${title} ==`);
}

/* ------------------------------- 工具 ------------------------------- */

/* 可复现的随机数：life.js 全程用 Math.random，换掉它，跑完还原。
   同一 seed 两次结果必须完全一致（Ⅳ 会验）。 */
function withSeed(seed, fn) {
  const saved = Math.random;
  let x = (seed >>> 0) || 1;
  Math.random = () => {
    x = (x * 1664525 + 1013904223) >>> 0;
    return x / 4294967296;
  };
  try {
    return fn();
  } finally {
    Math.random = saved;
  }
}

/* 干净的一世：灵根按 seed 轮流给，避免「同一行灵根专属卡」把样本带偏。
   l.seed / bornAt 也钉死：initWorld 默认拿 Date.now() 拌随机数当世界种子，
   不钉的话同一 seed 跑两次会走出两个世界（Ⅳ 会挂）。 */
function makeState(seed) {
  const state = {
    merit: 0,
    done: {},
    spirit: { element: ELEMENTS[seed % ELEMENTS.length], purity: 60, gradeKey: 'up', traits: [] },
  };
  const l = life.ensure(state);
  l.seed = ((seed * 2654435761) >>> 0) || 1;
  l.bornAt = 1700000000000 + (seed % 1000);
  return state;
}

/* 选项过滤：cond 由数据自己判，脚本不替它开门 */
function availableOpts(state, card) {
  return (card.opts || []).filter((o) => !o.cond || o.cond(state));
}

/* 选卡策略：
   ledger  —— 有记账选项就选它（记忆点要的就是「玩家把账接了下来」），否则第一个可点项
   natural —— 在可点项里均匀抽（自然玩家） */
function pickOpt(state, card, policy) {
  const list = availableOpts(state, card);
  if (!list.length) return null;
  if (policy === 'ledger') {
    const led = list.find((o) => o.ledger);
    if (led) return led;
    return list[0];
  }
  return list[Math.floor(Math.random() * list.length)];
}

function applyAndClear(state, opt, card) {
  life.applyOption(state, opt, card);
  life.takeSpent();
}

/* 回响卡分类：账本回响 / 旧事回望 / 世界回声；不是回响返回 null */
function echoKind(id) {
  if (/^lg_lg_/.test(id)) return '账本回响';
  if (/^echo_(evil|bond|omen)_/.test(id)) return '旧事回望';
  if (/^echo_(origin|way|goal|resolve|road)_/.test(id)) return '世界回声';
  return null;
}

/* HUD 关键状态：scenes.js syncHud 读的就是这些字段。
   文案按 syncHud 的拼法复刻，只为了断言「不会拼出 NaN / undefined」。 */
function hudSnapshot(state) {
  const l = life.ensure(state);
  const left = life.yearsLeft(state);
  const dao = life.daoOf(state);
  const rank = life.rankOf(state);
  const way = life.wayOf(state);
  const lg = life.ledgerSummary(state);
  const mind = Array.isArray(l.mind) ? l.mind : [];
  const readyN = mind.filter((m) => life.mindReady(state, m)).length;
  const ch = life.chapterInfo(state);
  return {
    year: l.year,
    span: l.span,
    left,
    dao,
    rank: rank && rank.name,
    way: way && way.name,
    lingshi: l.lingshi || 0,
    ledgerN: lg.n,
    ledgerDueN: lg.dueN,
    ledgerListN: (l.ledger || []).length,
    mindN: mind.length,
    mindReadyN: readyN,
    chapterN: ch.n,
    chapterGoal: ch.goal || '',
    hudMerit: `道行 ${dao} · ${rank && rank.name}${way ? ` · ${way.name}` : ''} · 灵石 ${l.lingshi || 0}`,
    hudAge: `年 ${l.year}`,
    hudLeft: `寿元剩 ${left}`,
    hudLedger: lg.n ? `因果${lg.n}` : '因果',
    hudMind: mind.length ? `心事${readyN || mind.length}` : '心事',
  };
}

/* 逐拍校验 HUD 关键状态；返回问题清单（空 = 合法） */
function hudProblems(state) {
  const s = hudSnapshot(state);
  const out = [];
  const num = (k, v) => { if (!Number.isFinite(v)) out.push(`${k}=${v} 不是数`); };
  num('year', s.year);
  num('span', s.span);
  num('left', s.left);
  num('dao', s.dao);
  num('lingshi', s.lingshi);
  if (!(s.year >= life.START_YEAR)) out.push(`year=${s.year} 小于开局 ${life.START_YEAR}`);
  if (!(s.year <= s.span)) out.push(`year=${s.year} 越过寿元 ${s.span}`);
  /* 寿元上限会被事件改（续寿丹 +、折寿 −），只要还是个人能活的数就行 */
  if (!(s.span > 0 && s.span <= 200)) out.push(`span=${s.span} 不是合法寿元`);
  if (s.left !== s.span - s.year) out.push(`寿元剩 ${s.left} ≠ span−year ${s.span - s.year}`);
  if (s.left < 0) out.push(`寿元剩 ${s.left} 为负`);
  if (s.dao < 0) out.push(`道行 ${s.dao} 为负`);
  if (!life.RANKS.some((r) => r.name === s.rank)) out.push(`境界「${s.rank}」不在 RANKS`);
  if (s.lingshi < 0) out.push(`灵石 ${s.lingshi} 为负`);
  if (s.ledgerN !== s.ledgerListN) out.push(`因果计数 ${s.ledgerN} ≠ 账面 ${s.ledgerListN} 条`);
  if (s.ledgerDueN > s.ledgerN) out.push(`到期 ${s.ledgerDueN} 多于总账 ${s.ledgerN}`);
  if (s.mindReadyN > s.mindN) out.push(`心事可交 ${s.mindReadyN} 多于心事 ${s.mindN}`);
  if (!(s.chapterN >= 0 && s.chapterN <= 4)) out.push(`章号 ${s.chapterN} 越界`);
  for (const k of ['hudMerit', 'hudAge', 'hudLeft', 'hudLedger', 'hudMind']) {
    if (/NaN|undefined|null|Infinity/.test(String(s[k]))) out.push(`${k} 文案异常：${s[k]}`);
  }
  return { snap: s, problems: out };
}

/* 逐年后跳到 target 年；每跳一步都走真实 spend（含世界钟、账到期、章结算） */
function jumpTo(state, target, guard = 400) {
  const l = life.ensure(state);
  let n = 0;
  while (l.year < target && !life.isDead(state) && n < guard) {
    life.spend(state, 1, true);
    life.takeSpent();
    n++;
  }
  return l.year;
}

/* ============================ Ⅰ. 结构接线 ============================ */

function partStructure() {
  section('Ⅰ. 结构接线（三个记忆点 / 回响表 / 开场状态）');

  /* 开局 HUD：16 岁 / 寿元 80 / 练气 / 道行 0 / 灵石 0 / 因果空 / 心事 1 条 */
  const s0 = makeState(7);
  const h0 = hudSnapshot(s0);
  eq('Ⅰ-1 开局年岁 16', h0.year, life.START_YEAR);
  eq('Ⅰ-2 开局寿元上限 80', h0.span, life.START_SPAN);
  eq('Ⅰ-3 开局寿元剩 64', h0.left, 64);
  eq('Ⅰ-4 开局境界练气', h0.rank, '练气');
  eq('Ⅰ-5 开局道行 0', h0.dao, 0);
  eq('Ⅰ-6 开局灵石 0', h0.lingshi, 0);
  eq('Ⅰ-7 开局因果为空', h0.ledgerN, 0);
  eq('Ⅰ-8 开局心事 1 条（先立住脚）', h0.mindN, 1);
  ok('Ⅰ-9 开局 HUD 文案无 NaN/undefined', hudProblems(s0).problems.length === 0, hudProblems(s0).problems.join('；'));

  /* 炭房：19 岁签名卡，选项 0 记 lg_coal_sun_give，12 年后回响 */
  const coal = withSeed(11, () => {
    const st = makeState(11);
    jumpTo(st, 19);
    return { st, card: life.chapterCardFor(st) };
  });
  ok('Ⅰ-10 19 岁一定摆出 ch1_coal', !!coal.card && coal.card.id === 'ch1_coal', coal.card && coal.card.id);
  eq('Ⅰ-11 ch1_coal 三个选项', (coal.card && coal.card.opts || []).length, 3);
  eq('Ⅰ-12 ch1_coal 第一项带真实 fx（会写账）', typeof (coal.card && coal.card.opts[0] && coal.card.opts[0].fx), 'function');
  ok('Ⅰ-13 ch1_coal 选项 0 是「把炭留给他」', /把炭留给他/.test(coal.card?.opts?.[0]?.t || ''), coal.card?.opts?.[0]?.t);

  /* 陈执事：LEDGER_OPENERS 第 2 条，18 岁起，丹房优先 */
  const med = life.LEDGER_OPENERS.find((e) => e.id === 'lg_med_open');
  ok('Ⅰ-14 lg_med_open 在 LEDGER_OPENERS 里', !!med, med && `ageMin=${med.ageMin} ageMax=${med.ageMax}`);
  ok('Ⅰ-15 lg_med_open 丹房可开（scenes 含 alchemy）', !!med && med.scenes.includes('alchemy'), med && med.scenes.join('/'));
  ok('Ⅰ-16 lg_med_open 选项 0 记账', !!med?.opts?.[0]?.ledger, med?.opts?.[0]?.t);
  ok('Ⅰ-17 med 回响表有两幕', (life.LEDGER_RETURNS.med || []).length === 2, (life.LEDGER_RETURNS.med || []).length);
  ok('Ⅰ-18 med 第一幕标题是「陈执事把账本翻到那一页」', /账本翻到那一页/.test(life.LEDGER_RETURNS.med?.[0]?.title || ''), life.LEDGER_RETURNS.med?.[0]?.title);

  /* 裴七：守夜开头 → 来还那一夜 → 旧铜钱 */
  const night = life.LEDGER_OPENERS.find((e) => e.id === 'lg_night_open');
  ok('Ⅰ-19 lg_night_open 在 LEDGER_OPENERS 里', !!night, night && `ageMin=${night.ageMin}`);
  ok('Ⅰ-20 lg_night_open 林子可开（scenes 含 forest）', !!night && night.scenes.includes('forest'), night && night.scenes.join('/'));
  ok('Ⅰ-21 night 回响表两幕：来还 / 旧铜钱', (life.LEDGER_RETURNS.night || []).length === 2
    && /来还那一夜/.test(life.LEDGER_RETURNS.night[0]?.title || '')
    && /旧铜钱/.test(life.LEDGER_RETURNS.night[1]?.title || ''),
  (life.LEDGER_RETURNS.night || []).map((c) => c.title).join(' → '));

  /* 炭房回响要按账 id 分岔：give / promise / take 三段正文不同 */
  const coalReturn = life.LEDGER_RETURNS.coal?.[0];
  const bodyOf = (id) => {
    const e = { id, chain: 'coal', kind: 'favor', name: '炭房老孙', amount: 1, due: 31, stage: 0 };
    return typeof coalReturn?.body === 'function' ? coalReturn.body({}, e) : String(coalReturn?.body || '');
  };
  ok('Ⅰ-22 炭房回响按 give/promise/take 分岔', bodyOf('lg_coal_sun_give') !== bodyOf('lg_coal_sun_promise')
    && bodyOf('lg_coal_sun_give') !== bodyOf('lg_coal_sun_take'), '三段正文互不相同');
  ok('Ⅰ-23 give 支正文写「一包炭」与「老孙」', /一包炭/.test(bodyOf('lg_coal_sun_give')) && /老孙/.test(bodyOf('lg_coal_sun_give')), bodyOf('lg_coal_sun_give').slice(0, 40));

  /* 主线入口：第一幕必须是 16 岁的山门卡 */
  const st = makeState(3);
  const beat = life.nextBeat(st);
  ok('Ⅰ-24 主线第一幕是 s01_gate', !!beat && beat.id === 's01_gate', beat && `${beat.id}@${beat.at}`);
  eq('Ⅰ-25 主线第一幕在 16 岁', beat && beat.at, life.START_YEAR);
  const first = life.drawEvent(st, 'gate');
  eq('Ⅰ-26 首张卡先问出身（o_pick）', first && first.id, 'o_pick');
  const oOpt = availableOpts(st, first)[0];
  ok('Ⅰ-27 o_pick 至少一个可点选项', !!oOpt, oOpt && oOpt.t);
  if (oOpt) applyAndClear(st, oOpt, first);
  const second = life.drawEvent(st, 'gate');
  ok('Ⅰ-28 选完出身，下一年是主线入口', !!second && /^(s01_|q2_)/.test(second.id), second && second.id);
  ok('Ⅰ-29 出身已定（origin 非空）', !!life.ensure(st).origin, life.ensure(st).origin);
}

/* ============================ Ⅱ. 定向验收 ============================ */

/* 2.1 主线入口：开局第一次抽卡起，主线第一幕在头两年内摆到面前 */
function partMainEntry() {
  section('Ⅱ-1. 主线入口（真实 drawEvent 顺序）');
  const st = makeState(5);
  const l = life.ensure(st);
  const seen = [];
  for (let i = 0; i < 4; i++) {
    const card = life.drawEvent(st, 'gate');
    if (!card) { seen.push('(空)'); continue; }
    seen.push(`${card.id}@${l.year}`);
    const opt = pickOpt(st, card, 'ledger');
    if (opt) applyAndClear(st, opt, card);
    if (/^(s01_|q2_)/.test(card.id)) break;
  }
  ok('Ⅱ-1 头几次抽卡内出现主线幕', seen.some((x) => /^(s01_|q2_)/.test(x)), seen.join(' → '));
  ok('Ⅱ-2 s01_gate 已记入 story.seen', !!l.story.seen.s01_gate, Object.keys(l.story.seen).join(',') || '（空）');
  const firstBeatAge = seen.map((x) => /^(s01_|q2_)/.test(x) ? Number(String(x).split('@')[1].replace(')', '')) : NaN).find((n) => Number.isFinite(n));
  ok('Ⅱ-3 主线入口在 16–18 岁之间', firstBeatAge >= 16 && firstBeatAge <= 18, `首幕@${firstBeatAge}`);
  ok('Ⅱ-4 换章卡按境界推进（练气仍是第 1 章）', life.chapterInfo(st).n === 0, `章号 ${life.chapterInfo(st).n}`);
}

/* 2.2 炭房：19 岁给炭 → 31 岁「一包炭」→ 了结 */
function partCoal() {
  section('Ⅱ-2. 记忆点一：第一章炭房回响（ch1_coal → lg_coal_sun_give → 一包炭）');
  const st = makeState(21);
  const l = life.ensure(st);
  jumpTo(st, 19);
  const card = life.chapterCardFor(st);
  ok('Ⅱ-5 19 岁拿到 ch1_coal', card && card.id === 'ch1_coal', card && `Y${l.year} ${card.id}`);
  applyAndClear(st, card.opts[0], card);
  const acc = l.ledger.find((e) => e.id === MEMORY.coal.ledgerId);
  ok('Ⅱ-6 选项 0 写下 lg_coal_sun_give', !!acc, acc && `kind=${acc.kind} amount=${acc.amount}`);
  eq('Ⅱ-7 账期 12 年（19 → 31）', acc && acc.due, 31);
  eq('Ⅱ-8 炭账挂在山门（gate）', acc && acc.scene, 'gate');

  jumpTo(st, acc.due);
  const echo = life.ledgerEventFor(st, 'gate');
  eq('Ⅱ-9 31 岁账本回响是 lg_lg_coal_sun_give_0', echo && echo.id, MEMORY.coal.echoId);
  const echoBody = typeof echo?.body === 'function' ? String(echo.body(st)) : String(echo?.body || '');
  ok('Ⅱ-10 回响正文是「一包炭」这一支', /一包炭/.test(echoBody) && /老孙/.test(echoBody), echoBody.slice(0, 46) + '…');
  ok('Ⅱ-11 回响卡带因果样式与账主名', echo && echo.ledger === 1 && echo.ledgerWho === '炭房老孙', echo && `${echo.ledgerWho} / ${echo.ledgerKindName}`);
  applyAndClear(st, echo.opts[1], echo); // 收下，什么也没说
  ok('Ⅱ-12 了结后离账', !l.ledger.some((e) => e.id === MEMORY.coal.ledgerId), `剩 ${l.ledger.length} 条`);
  ok('Ⅱ-13 ledgerDone 记下 lg_coal_sun_give', !!l.ledgerDone[MEMORY.coal.ledgerId], `Y${l.ledgerDone[MEMORY.coal.ledgerId]}`);
  ok('Ⅱ-14 功德按真账累加（开头 +8、收炭 +4）', (st.merit || 0) >= 12, `merit=${st.merit || 0}`);
}

/* 2.3 陈执事：22 岁一碗药 → 30 岁账本翻页 → 40 岁旧药盒（41 岁离山前结清） */
function partMed() {
  section('Ⅱ-3. 记忆点二：陈执事的一碗药（lg_med_open → lg_med_chen → 账本/旧药盒）');
  const st = makeState(31);
  const l = life.ensure(st);
  jumpTo(st, 22);
  const open = life.ledgerOpenerFor(st, 'alchemy');
  ok('Ⅱ-15 22 岁丹房开出 lg_med_open', open && open.id === 'lg_med_open', open && `Y${l.year} ${open.id}`);
  eq('Ⅱ-16 开头卡挂丹房头图', open && open.scene, 'alchemy');
  ok('Ⅱ-17 开头卡三个选项', (open.opts || []).length === 3, (open.opts || []).length);

  /* 选项 1/2 的 cond 是真实判定：身上没有 3 块灵石就点不亮 */
  const payOpt = open.opts[1];
  eq('Ⅱ-18 付灵石那一项：没钱不可点（cond 真实生效）', !!payOpt.cond && payOpt.cond(st), false);

  applyAndClear(st, open.opts[0], open);
  const acc = l.ledger.find((e) => e.id === MEMORY.med.ledgerId);
  ok('Ⅱ-19 选项 0 写下 lg_med_chen（约 · 欠陈执事一碗药）', !!acc, acc && `kind=${acc.kind} stage=${acc.stage}`);
  eq('Ⅱ-20 账期 8 年（22 → 30）', acc && acc.due, 30);
  eq('Ⅱ-21 药账挂在丹房（alchemy）', acc && acc.scene, 'alchemy');

  jumpTo(st, acc.due);
  ok('Ⅱ-22 30 岁陈执事还在山上（41 岁才离场）', !life.isGone(l, 'chen'), `chen_new=${!!l.world.chen_new}`);
  const echo = life.ledgerEventFor(st, 'alchemy');
  eq('Ⅱ-23 30 岁账本回响是 lg_lg_med_chen_0', echo && echo.id, MEMORY.med.echoId);
  ok('Ⅱ-24 回响卡标题与 med 第一幕一致', echo && /账本翻到那一页/.test(echo.title || ''), echo && echo.title);
  eq('Ⅱ-25 持丹前「递上一炉丹」不可点', !!echo.opts[0].cond && echo.opts[0].cond(st), false);
  life.addItem(st, 'pill', 1); // 导演只按 §5.1 给状态，不给数值
  eq('Ⅱ-26 持丹后同一选项可点', !!echo.opts[0].cond && echo.opts[0].cond(st), true);
  applyAndClear(st, echo.opts[0], echo);
  ok('Ⅱ-27 第一幕结清，续账 lg_med_chen_2 挂上', !!l.ledgerDone[MEMORY.med.ledgerId]
    && !!l.ledger.find((e) => e.id === 'lg_med_chen_2'), `done=${l.ledgerDone[MEMORY.med.ledgerId]}`);

  const acc2 = l.ledger.find((e) => e.id === 'lg_med_chen_2');
  jumpTo(st, acc2.due);
  ok('Ⅱ-28 第二幕回响仍在 41 岁之前', l.year < 41, `Y${l.year}`);
  const echo2 = life.ledgerEventFor(st, 'alchemy');
  ok('Ⅱ-29 第二幕是「陈执事留下一只旧药盒」', echo2 && /旧药盒/.test(echo2.title || ''), echo2 && echo2.title);
  applyAndClear(st, echo2.opts[0], echo2);
  ok('Ⅱ-30 陈执事这条链在离山前走完（没被搁账）', !l.ledgerLost[MEMORY.med.ledgerId] && !l.ledgerLost['lg_med_chen_2'],
    `lost=${Object.keys(l.ledgerLost).join(',') || '无'}`);
}

/* 2.4 裴七：22 岁守夜 → 还一夜 → 旧铜钱 → 了结 */
function partNight() {
  section('Ⅱ-4. 记忆点三：裴七替他守一夜（lg_night_open → 来还 → 旧铜钱）');
  const st = makeState(41);
  const l = life.ensure(st);
  jumpTo(st, 22);
  const open = life.ledgerOpenerFor(st, 'forest');
  ok('Ⅱ-31 22 岁林子开出 lg_night_open', open && open.id === 'lg_night_open', open && `Y${l.year} ${open.id}`);
  eq('Ⅱ-32 开头卡挂林子头图', open && open.scene, 'forest');
  applyAndClear(st, open.opts[0], open); // 替他守到天亮（−1 年）
  const acc = l.ledger.find((e) => e.id === MEMORY.night.ledgerId);
  ok('Ⅱ-33 选项 0 写下 lg_night_peiqi（恩 · 他说回来还）', !!acc, acc && `kind=${acc.kind} amount=${acc.amount}`);
  eq('Ⅱ-34 守夜花掉 1 年（选项里的 spend 真的走）', l.year, 23);
  eq('Ⅱ-35 账期 6 年（23 → 29）', acc && acc.due, 29);
  eq('Ⅱ-36 恩账挂在林子（forest）', acc && acc.scene, 'forest');

  jumpTo(st, acc.due);
  const echo = life.ledgerEventFor(st, 'forest');
  eq('Ⅱ-37 第一幕「裴七来还那一夜」', echo && echo.id, MEMORY.night.echoId);
  ok('Ⅱ-38 标题对得上夜链第一幕', echo && /来还那一夜/.test(echo.title || ''), echo && echo.title);
  applyAndClear(st, echo.opts[0], echo); // 让他守（寿元 +1）
  const acc2 = l.ledger.find((e) => e.id === 'lg_night_peiqi_2');
  ok('Ⅱ-39 第一幕结清 + 续账 lg_night_peiqi_2 挂上', !!l.ledgerDone[MEMORY.night.ledgerId] && !!acc2,
    `done=${l.ledgerDone[MEMORY.night.ledgerId]} / 续账 due=${acc2 && acc2.due}`);
  eq('Ⅱ-40 续账再等 10 年', acc2 && acc2.due - l.year, 10);
  ok('Ⅱ-41 没有误接裴七的仇账（grudge）', !l.ledger.some((e) => e.id === 'lg_grudge_peiqi') && !l.ledgerDone.lg_grudge_peiqi, 'night ≠ grudge');

  jumpTo(st, acc2.due);
  const echo2 = life.ledgerEventFor(st, 'forest');
  ok('Ⅱ-42 第二幕是「裴七的一枚旧铜钱」', echo2 && /旧铜钱/.test(echo2.title || ''), echo2 && echo2.title);
  applyAndClear(st, echo2.opts[1], echo2); // 把铜钱推回去（功德 +12）
  ok('Ⅱ-43 夜链两笔都了结', !!l.ledgerDone['lg_night_peiqi_2'] && !l.ledger.some((e) => e.id === 'lg_night_peiqi_2'),
    `done=${Object.keys(l.ledgerDone).filter((k) => k.startsWith('lg_night')).join(',')}`);
  ok('Ⅱ-44 推回铜钱得功德 +12', (st.merit || 0) >= 12, `merit=${st.merit || 0}`);
}

/* 2.5 跳岁合法性：年龄、离场、到期、章结算都跟着跑 */
function partJump() {
  section('Ⅱ-5. 跳岁合法性（S-12 §5.2：不能只把 year 改成 31）');
  const st = makeState(51);
  const l = life.ensure(st);
  life.ledgerAdd(st, { id: 'k21_gap', chain: 'plain', kind: 'pact', who: 'chen', name: '陈执事', amount: 1, due: 30, scene: 'alchemy', note: '验收用' });
  const before = l.year;
  jumpTo(st, 41);
  ok('Ⅱ-45 跳岁后年岁按真年推进', l.year > before, `${before} → ${l.year}`);
  ok('Ⅱ-46 41 岁陈执事离场被世界钟记下', !!l.world.chen_new, `world.chen_new=${!!l.world.chen_new}`);
  ok('Ⅱ-47 离场后 namesGone 拦掉写着他名字的卡', life.namesGone(l, { title: '陈执事', body: '' }), 'namesGone=true');
  ok('Ⅱ-48 人走了的账被搁账（ledgerLost.shelved）', !!l.ledgerLost.k21_gap && l.ledgerLost.k21_gap.why === 'shelved',
    l.ledgerLost.k21_gap && `${l.ledgerLost.k21_gap.why}@${l.ledgerLost.k21_gap.year}`);
  ok('Ⅱ-49 章结算跟着跳岁跑（章号/进度是数）', Number.isFinite(life.chapterInfo(st).n) && Number.isFinite(l.chapter.since),
    `章号 ${life.chapterInfo(st).n} · 自 ${l.chapter.since} 年`);
}

/* ============================ Ⅲ. 自然首世切片 ============================ */

/* 跑一辈子到前 60 分钟上限；记录 S-12 §8.2 那六项 */
function runSlice(seed, draws) {
  return withSeed(seed, () => {
    const st = makeState(seed);
    const l = life.ensure(st);
    const rec = {
      seed,
      draws,
      cards: 0,
      distinct: new Set(),
      firstEcho: null,
      firstStory: null,
      med: null,
      night: null,
      coal: null,
      hudBad: [],
      ledgerSeen: new Set(),
      ledgerDoneN: 0,
      ledgerLost: [],
      endYear: 0,
      endRank: '',
    };
    const cap = life.START_YEAR + YEARS;
    let guard = 0;
    while (!life.isDead(st) && l.year < cap && guard < 2000) {
      guard++;
      life.spend(st, 1, true);
      life.takeSpent();
      if (life.isDead(st)) break;
      for (let i = 0; i < draws; i++) {
        const scene = i === 0 ? 'map' : ROUTE[(rec.cards + i + seed) % ROUTE.length];
        const card = life.drawEvent(st, scene);
        if (!card) continue;
        rec.cards++;
        rec.distinct.add(card.id);
        if (!rec.coal && card.id === 'ch1_coal') rec.coal = l.year;
        if (!rec.med && card.id === 'lg_med_open') rec.med = l.year;
        if (!rec.night && card.id === 'lg_night_open') rec.night = l.year;
        if (!rec.firstStory && /^(s\d\d_|q2_)/.test(card.id)) rec.firstStory = { id: card.id, y: l.year };
        for (const e of l.ledger || []) rec.ledgerSeen.add(e.id);
        const kind = echoKind(card.id);
        if (kind && !rec.firstEcho) rec.firstEcho = { kind, id: card.id, y: l.year };
        const hud = hudProblems(st);
        if (hud.problems.length && rec.hudBad.length < 3) rec.hudBad.push(`Y${l.year} ${hud.problems.join('/')}`);
        const opt = pickOpt(st, card, 'ledger');
        if (!opt) continue;
        applyAndClear(st, opt, card);
        if (life.isDead(st)) break;
      }
    }
    rec.endYear = l.year;
    rec.endRank = life.rankOf(st).name;
    rec.ledgerDoneN = Object.keys(l.ledgerDone || {}).length;
    rec.ledgerLost = Object.keys(l.ledgerLost || {}).map((k) => `${k}:${l.ledgerLost[k].why}`);
    rec.hud = hudSnapshot(st);
    rec.state = st;
    return rec;
  });
}

function pct(n, d) {
  return d ? `${Math.round((n / d) * 100)}%` : '—';
}
function median(nums) {
  const a = nums.filter((x) => Number.isFinite(x)).sort((x, y) => x - y);
  if (!a.length) return null;
  const m = Math.floor(a.length / 2);
  return a.length % 2 ? a[m] : Math.round((a[m - 1] + a[m]) / 2);
}
function range(nums) {
  const a = nums.filter((x) => Number.isFinite(x));
  return a.length ? `${Math.min(...a)}–${Math.max(...a)}` : '—';
}

function partNatural() {
  section(`Ⅲ. 自然首世切片（${RUNS} 个种子 × ${DRAWS} 次抽卡/年，上限 ${YEARS} 年 = 前 ${FIRST_HOUR.minutes} 分钟纯沙漏）`);
  console.log('口径：每年 1 次沙漏抽卡 + 每年 DRAWS−1 次转场/静修抽卡；选卡策略＝有记账选项就接账，否则第一个可点项。');

  const rows = [];
  for (let i = 0; i < RUNS; i++) rows.push(runSlice(9001 + i * 137, DRAWS));

  /* 逐世断言：不许有 HUD 违规；主线 / 回响 / 账 / 卡量都要有 */
  const hudBad = rows.filter((r) => r.hudBad.length);
  ok('Ⅲ-1 全程 HUD 关键状态合法（无 NaN / 越界 / 账目不一致）', hudBad.length === 0,
    hudBad.length ? hudBad.map((r) => `seed ${r.seed}: ${r.hudBad.join(' | ')}`).join(' ／ ') : `${RUNS} 世逐拍校验通过`);

  const noStory = rows.filter((r) => !r.firstStory);
  ok('Ⅲ-2 每世都撞上主线入口', noStory.length === 0, noStory.length ? `缺 ${noStory.length} 世` : `首幕 ${range(rows.map((r) => r.firstStory.y))} 岁`);

  const noEcho = rows.filter((r) => !r.firstEcho);
  const echoRate = (RUNS - noEcho.length) / RUNS;
  if (echoRate >= 0.9) pass(`Ⅲ-3 首次回响 ≥90% 世间面（${pct(RUNS - noEcho.length, RUNS)}）`, `首次 ${range(rows.map((r) => r.firstEcho && r.firstEcho.y))} 岁`);
  else warn('Ⅲ-3 首次回响不是每世都露面', `${pct(RUNS - noEcho.length, RUNS)} 世有回响；没抽到的 seed：${noEcho.map((r) => r.seed).join(',')}`
    + `（首次回响 ${range(rows.map((r) => r.firstEcho && r.firstEcho.y))} 岁，中位 ${median(rows.map((r) => r.firstEcho && r.firstEcho.y)) ?? '—'}）`);

  const noLedger = rows.filter((r) => r.ledgerSeen.size === 0);
  ok('Ⅲ-4 每世至少开出一笔账', noLedger.length === 0, noLedger.length ? `缺 ${noLedger.length} 世` : `账面 ${range(rows.map((r) => r.ledgerSeen.size))} 笔`);

  const fewCards = rows.filter((r) => r.distinct.size < 20);
  ok('Ⅲ-5 单世见过 ≥20 张不同事件卡（D-3 目标是 45）', fewCards.length === 0,
    `distinct ${range(rows.map((r) => r.distinct.size))} · 中位 ${median(rows.map((r) => r.distinct.size))}`);

  /* S-12 §8.2 六项观测量 */
  console.log('\n逐世观测：seed | 年岁 | 卡数/不同 | 主线首幕 | 首次回响 | ch1_coal | med | night | 账(开/了/失)');
  for (const r of rows) {
    console.log([
      r.seed,
      `${life.START_YEAR}→${r.endYear}`,
      `${r.cards}/${r.distinct.size}`,
      r.firstStory ? `${r.firstStory.id}@${r.firstStory.y}` : '—',
      r.firstEcho ? `${r.firstEcho.kind}@${r.firstEcho.y}` : '—',
      r.coal || '—',
      r.med || '—',
      r.night || '—',
      `${r.ledgerSeen.size}/${r.ledgerDoneN}/${r.ledgerLost.length}`,
    ].join(' | '));
  }

  const coalN = rows.filter((r) => r.coal).length;
  const medN = rows.filter((r) => r.med).length;
  const nightN = rows.filter((r) => r.night).length;
  console.log(`\n三个记忆点命中：ch1_coal ${coalN}/${RUNS}（${pct(coalN, RUNS)}，首见 ${range(rows.map((r) => r.coal))} 岁）`
    + `；lg_med_open ${medN}/${RUNS}（${pct(medN, RUNS)}，首见 ${range(rows.map((r) => r.med))} 岁，中位 ${median(rows.map((r) => r.med)) ?? '—'}）`
    + `；lg_night_open ${nightN}/${RUNS}（${pct(nightN, RUNS)}，首见 ${range(rows.map((r) => r.night))} 岁，中位 ${median(rows.map((r) => r.night)) ?? '—'}）`);

  const medLost = rows.filter((r) => r.ledgerLost.some((x) => x.startsWith('lg_med_chen'))).length;
  const medAfter = rows.filter((r) => r.med && r.med > 33).length;
  console.log(`med 账在 41 岁陈执事离山后被搁账：${medLost}/${RUNS} 世；开链晚于 33 岁（注定赶不上 41 岁前的回响）：${medAfter}/${RUNS} 世`);

  /* 软断言：记忆点不是「稳出」就必须报 WARN，不许静默 */
  if (coalN / RUNS >= 0.8) pass(`Ⅲ-6 炭房记忆点 ≥80% 世界面（${pct(coalN, RUNS)}）`, `首见 ${range(rows.map((r) => r.coal))} 岁`);
  else warn(`Ⅲ-6 炭房记忆点只有 ${pct(coalN, RUNS)} 世界面`, `首见 ${range(rows.map((r) => r.coal))} 岁（S-12 §8.2 要求首小时可见）`);

  if (medN / RUNS >= 0.8 && medLost === 0) pass(`Ⅲ-7 陈执事记忆点 ≥80% 世可走完（${pct(medN, RUNS)}）`, '无搁账');
  else warn('Ⅲ-7 陈执事记忆点在自然排期里不可靠', `${pct(medN, RUNS)} 世见到开头，其中 ${medLost} 世在 41 岁离山后被搁账；开场年岁 ${range(rows.map((r) => r.med))}`);

  if (nightN / RUNS >= 0.8) pass(`Ⅲ-8 裴七记忆点 ≥80% 世界面（${pct(nightN, RUNS)}）`, `首见 ${range(rows.map((r) => r.night))} 岁`);
  else warn('Ⅲ-8 裴七记忆点在自然排期里不可靠', `${pct(nightN, RUNS)} 世见到开头，首见 ${range(rows.map((r) => r.night))} 岁`);

  /* 首次回响的类型分布（S-12 §8.2 第三项） */
  const kindN = {};
  for (const r of rows) if (r.firstEcho) kindN[r.firstEcho.kind] = (kindN[r.firstEcho.kind] || 0) + 1;
  console.log(`首次回响类型：${Object.entries(kindN).map(([k, v]) => `${k} ${v}`).join(' · ') || '无'}`);

  /* 敏感度：1 / 2 / 3 次抽卡每年（静修不出门 ↔ 每个去处都点一遍）。
     排期被必答卡挤占的程度直接决定记忆点能不能露面，先把这条曲线给 lead。 */
  const sens = [];
  for (const d of [1, 2, 3]) {
    const list = [];
    for (let i = 0; i < Math.min(RUNS, 6); i++) list.push(runSlice(9001 + i * 137, d));
    sens.push({
      d,
      rows: list,
      coal: list.filter((r) => r.coal).length,
      med: list.filter((r) => r.med).length,
      night: list.filter((r) => r.night).length,
      medMed: median(list.map((r) => r.med)),
      nightMed: median(list.map((r) => r.night)),
      echoMed: median(list.map((r) => r.firstEcho && r.firstEcho.y)),
      medLost: list.filter((r) => r.ledgerLost.some((x) => x.startsWith('lg_med_chen'))).length,
    });
  }
  console.log('\n抽卡次数/年 | ch1_coal | med 首见(中位) | night 首见(中位) | 首次回响中位 | med 搁账');
  for (const s of sens) {
    console.log(`${s.d} 次 | ${s.coal}/${s.rows.length} | ${s.med}/${s.rows.length} (${s.medMed ?? '—'})`
      + ` | ${s.night}/${s.rows.length} (${s.nightMed ?? '—'}) | ${s.echoMed ?? '—'} 岁 | ${s.medLost} 世`);
  }

  /* 结论行：不藏结论，直接给 lead 看「首小时到底看不看得见三个记忆点」 */
  const best = sens.reduce((a, b) => (b.med + b.night > a.med + a.night ? b : a), sens[0]);
  console.log(`\n结论：ch1_coal 在 1–3 次抽卡/年都见得到（首见 ${range(rows.map((r) => r.coal))} 岁）；`
    + `lg_med_open / lg_night_open 只在抽卡次数最多的口径下才稳定（${best.d} 次/年：med ${best.med}/${best.rows.length}、`
    + `night ${best.night}/${best.rows.length}，首见中位 ${best.medMed ?? '—'} / ${best.nightMed ?? '—'} 岁）。`);
  console.log('按 S-12 §8.2：自然首世切片里三个记忆点不能同时落在前 20–30 分钟；Demo 需 K-18 的导演跳岁，'
    + '正式版要不要提排期属 D-1/D-3，交 lead 定（本脚本只报不改）。');
  return rows;
}

/* ============================ Ⅳ. 可复现性 ============================ */

function partDeterminism() {
  section('Ⅳ. 可复现性（同 seed 两次跑必须一模一样）');
  const sig = (r) => [r.endYear, r.cards, r.distinct.size, r.coal, r.med, r.night,
    r.firstEcho ? `${r.firstEcho.id}@${r.firstEcho.y}` : '-', r.ledgerDoneN, r.ledgerLost.join(',')].join('|');
  const a = runSlice(777, DRAWS);
  const b = runSlice(777, DRAWS);
  ok('Ⅳ-1 同 seed 两次结果一致', sig(a) === sig(b), sig(a));
  const c = runSlice(778, DRAWS);
  ok('Ⅳ-2 换 seed 结果不同（随机数真的在起作用）', sig(a) !== sig(c), `777 ≠ 778`);
  ok('Ⅳ-3 跑完 Math.random 已还原', Math.random !== undefined && /native code/.test(String(Math.random)), String(Math.random).slice(0, 40));
}

/* ============================ 汇总 ============================ */

partStructure();
partMainEntry();
partCoal();
partMed();
partNight();
partJump();
partNatural();
partDeterminism();

console.log('\n================ 汇总 ================');
console.log(`PASS ${passN} · FAIL ${failN} · WARN ${warnN}`);
if (warns.length) console.log(`WARN 项：${warns.join(' / ')}`);
if (fails.length) {
  console.log(`FAIL 项：${fails.join(' / ')}`);
  process.exit(1);
}
console.log('首小时脚本化验收通过（WARN 项按报告口径交 lead 定，不算 FAIL）。');
