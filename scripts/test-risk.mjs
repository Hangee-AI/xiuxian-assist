#!/usr/bin/env node
/* G-08 检定与风险验收（Node 状态机测试；不碰 DOM / localStorage）
 * 用法：node scripts/test-risk.mjs [--json]
 *
 * 覆盖：
 *   Ⅰ 结构：四类检定（秘境/险行/人情/抵偿）、既有属性推导、不新增字段与物品
 *   Ⅱ 15 张现有事件卡各加一条风险选项（旧选项不动，2 选变 3 选），成/败都真扣
 *   Ⅲ 5 个破境外高风险行动：牌面写成算与败果，失败走原有替代分支
 *   Ⅳ 秘境探路 / 人情豪赌 / 账本抵偿：成/败、结仇、心魔、寿元、亲疏、灵石
 *   Ⅴ 40 世模拟：各类检定成/败分布与失败代价统计；无死锁、无 NaN/负值
 */
import * as life from '../src/life.js';

let passN = 0;
let failN = 0;
const fails = [];
const JSON_OUT = process.argv.includes('--json');
function pass(name, detail) {
  passN++;
  if (!JSON_OUT) console.log(`PASS ${name}${detail === undefined ? '' : ` · ${detail}`}`);
}
function fail(name, detail) {
  failN++;
  fails.push(name);
  if (!JSON_OUT) console.log(`FAIL ${name}${detail === undefined ? '' : ` · ${detail}`}`);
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
function section(t) { if (!JSON_OUT) console.log(`\n== ${t} ==`); }

function withSeed(seed, fn) {
  const saved = Math.random;
  let x = (seed >>> 0) || 1;
  Math.random = () => {
    x = (x * 1664525 + 1013904223) >>> 0;
    return x / 4294967296;
  };
  try { return fn(); } finally { Math.random = saved; }
}
function withRoll(roll, fn) {
  const saved = Math.random;
  Math.random = () => roll;
  try { return fn(); } finally { Math.random = saved; }
}

const ELEMENTS = ['fire', 'wood', 'water', 'metal', 'earth'];

function makeState(seed = 1, opts = {}) {
  const st = {
    merit: opts.merit !== undefined ? opts.merit : 60,
    done: {},
    spirit: { element: ELEMENTS[seed % ELEMENTS.length], purity: 60, gradeKey: 'up', traits: [] },
  };
  const l = life.ensure(st);
  l.seed = ((seed * 2654435761) >>> 0) || 1;
  l.bornAt = 1700000000000 + seed;
  l.year = opts.year !== undefined ? opts.year : 30;
  l.span = opts.span !== undefined ? opts.span : 200;
  l.wu = opts.wu !== undefined ? opts.wu : 4;
  l.lingshi = opts.lingshi !== undefined ? opts.lingshi : 30;
  l.realm = opts.realm !== undefined ? opts.realm : 1;
  l.heartDemon = opts.heartDemon !== undefined ? opts.heartDemon : 0;
  l.bag.herb = 3;
  l.people.shen = { favor: opts.favor !== undefined ? opts.favor : 50, gifts: 0, giftYear: -1, talkYear: -1, joinYear: -1, met: true, lastLine: '' };
  l.people.chen = { favor: 30, gifts: 0, giftYear: -1, talkYear: -1, joinYear: -1, met: true, lastLine: '' };
  l.met.shen = 1;
  l.met.chen = 1;
  if (opts.world) {
    life.initWorld(st);
    const f = l.folk && l.folk[0];
    if (f) { f.state = '在山里'; f.bond = 3; }
  }
  return st;
}

function snapshot(st) {
  const l = life.ensure(st);
  let favor = 0;
  for (const p of Object.values(l.people || {})) favor += Number(p.favor) || 0;
  return {
    year: l.year, span: l.span, lingshi: l.lingshi || 0, wu: l.wu || 0,
    karma: l.karma || 0, heartDemon: l.heartDemon || 0, favor,
    ledger: (l.ledger || []).length, wounds: (l.wounds || []).length,
    merit: Number(st.merit) || 0,
  };
}
function failCost(before, after, baseYears = 0) {
  return {
    extraYears: Math.max(0, after.year - before.year - baseYears),
    span: Math.max(0, before.span - after.span),
    lingshi: Math.max(0, before.lingshi - after.lingshi),
    favor: Math.max(0, before.favor - after.favor),
    heartDemon: Math.max(0, after.heartDemon - before.heartDemon),
    karma: Math.max(0, after.karma - before.karma),
    ledger: Math.max(0, after.ledger - before.ledger),
    wounds: Math.max(0, after.wounds - before.wounds),
  };
}
const costSum = (c) => Object.values(c).reduce((a, n) => a + n, 0);

/* ============================ Ⅰ. 结构与属性推导 ============================ */
function partStructure() {
  section('Ⅰ. 结构：四类检定、既有属性推导、不新增字段与物品');
  eq('Ⅰ-1 四类检定', Object.keys(life.RISK_KINDS), ['realm', 'action', 'favor', 'ledger']);
  const st = makeState(7, { realm: 1, merit: 120, wu: 6, favor: 40, heartDemon: 2 });
  for (const k of ['realm', 'action', 'favor', 'ledger']) {
    const p = life.riskRateParts(st, k, { who: 'shen' });
    ok(`Ⅰ-2 ${k} 成算由五类既有属性推导`, p.factors.some((f) => f.label === '境') && p.factors.some((f) => f.label === '道行')
      && p.factors.some((f) => f.label === '悟') && p.factors.some((f) => f.label === '心魔') && p.factors.some((f) => f.label === '人情'),
      `${p.pct}% · ${p.factorText}`);
    ok(`Ⅰ-3 ${k} 成算在 5%..95%`, p.rate >= 0.05 && p.rate <= 0.95, `${p.rate}`);
  }

  // 属性逐项抬升：境 / 道行 / 悟 / 人情 → 成算升；心魔 → 成算降（沿用 breakDemonPenalty）
  {
    const base = life.riskRateParts(makeState(1, { realm: 0, merit: 0, wu: 0, favor: 0, heartDemon: 0 }), 'realm', { who: 'shen' }).rate;
    const hiRealm = life.riskRateParts(makeState(1, { realm: 3, merit: 0, wu: 0, favor: 0, heartDemon: 0 }), 'realm', { who: 'shen' }).rate;
    const hiDao = life.riskRateParts(makeState(1, { realm: 0, merit: 400, wu: 0, favor: 0, heartDemon: 0 }), 'realm', { who: 'shen' }).rate;
    const hiWu = life.riskRateParts(makeState(1, { realm: 0, merit: 0, wu: 10, favor: 0, heartDemon: 0 }), 'realm', { who: 'shen' }).rate;
    const hiFavor = life.riskRateParts(makeState(1, { realm: 0, merit: 0, wu: 0, favor: 80, heartDemon: 0 }), 'realm', { who: 'shen' }).rate;
    const hiDemon = life.riskRateParts(makeState(1, { realm: 0, merit: 0, wu: 0, favor: 0, heartDemon: 4 }), 'realm', { who: 'shen' }).rate;
    ok('Ⅰ-4 境越高成算越高', hiRealm > base, `${base}→${hiRealm}`);
    ok('Ⅰ-5 道行越高成算越高', hiDao > base, `${base}→${hiDao}`);
    ok('Ⅰ-6 悟越高成算越高', hiWu > base, `${base}→${hiWu}`);
    ok('Ⅰ-7 人情越厚成算越高', hiFavor > base, `${base}→${hiFavor}`);
    ok('Ⅰ-8 心魔越高成算越低', hiDemon < base, `${base}→${hiDemon}`);
    const stD = makeState(1, { realm: 0, merit: 0, wu: 0, favor: 0, heartDemon: 9 });
    const partsD = life.riskRateParts(stD, 'realm', { who: 'shen' });
    eq('Ⅰ-9 心魔惩罚沿用 breakDemonPenalty 封顶 20%', Math.round(life.breakDemonPenalty(stD) * 100), 20);
    eq('Ⅰ-10 心魔因子与 breakDemonPenalty 同值', Math.round(Math.abs(partsD.factors.find((f) => f.k === 'demon').delta) * 100), 20);
    const stD1 = makeState(1, { realm: 0, merit: 0, wu: 0, favor: 0, heartDemon: 1 });
    eq('Ⅰ-11 1 点心魔 −5%', Math.round(life.breakDemonPenalty(stD1) * 100), 5);
  }

  // 人情豪赌里人情权重大；账本抵偿也吃人情
  {
    const lo = life.riskRateParts(makeState(3, { wu: 0, realm: 0, merit: 0, favor: 10 }), 'favor', { who: 'shen' }).rate;
    const hi = life.riskRateParts(makeState(3, { wu: 0, realm: 0, merit: 0, favor: 80 }), 'favor', { who: 'shen' }).rate;
    ok('Ⅰ-12 人情豪赌：亲疏 80 比 10 成算高出一截', hi - lo > 0.2, `${lo}→${hi}`);
    const whoLo = life.riskRateParts(makeState(3, { favor: 10 }), 'ledger', { who: 'shen' }).rate;
    const whoHi = life.riskRateParts(makeState(3, { favor: 80 }), 'ledger', { who: 'shen' }).rate;
    ok('Ⅰ-13 账本抵偿：账主亲疏也进成算', whoHi > whoLo, `${whoLo}→${whoHi}`);
  }

  // 不新增系统字段 / 人物 / 物品
  {
    const l = life.newLife();
    ok('Ⅰ-14 newLife 没有新增 risk/check 系统字段', !Object.keys(l).some((k) => /^(risk|check|g08)/i.test(k)),
      Object.keys(l).filter((k) => /^(risk|check|g08)/i.test(k)).join(',') || '无');
    const old = { merit: 0, done: {}, spirit: null, life: { year: 31, span: 80, wu: 2 } };
    const lOld = life.ensure(old);
    ok('Ⅰ-15 老档 ensure 不补新字段', !Object.keys(lOld).some((k) => /^(risk|check|g08)/i.test(k)),
      Object.keys(lOld).filter((k) => /risk|check|g08/i.test(k)).join(',') || '无');
    eq('Ⅰ-16 物品表未新增', Object.keys(life.ITEMS), ['herb', 'blood', 'hide', 'bone', 'pill', 'charm', 'tally', 'jade', 'yaogu_core', 'leize_core']);
    eq('Ⅰ-17 人物数未新增（PEOPLE 44 / ORDER 27）', [Object.keys(life.PEOPLE).length, life.PEOPLE_ORDER.length], [44, 27]);
  }

  // 反馈不暗箱
  {
    const st2 = makeState(5);
    const chk = withRoll(0.01, () => life.riskCheck(st2, 'realm', { label: '测试' }));
    ok('Ⅰ-18 检定结果带成算/因子/掷点', chk.ok && chk.pct > 0 && /成算/.test(chk.reason) && chk.factors.length === 6, chk.reason);
    const line = life.checkLineText(chk, '成了');
    ok('Ⅰ-19 统一结果行含【检定·成】与原因', /^【检定·成】/.test(line) && /成算/.test(line), line);
  }
}

/* ============================ Ⅱ. 15 张事件卡 ============================ */
const RISK_CARD_IDS = ['e_mirror', 'e_oldgate', 'e_hc3', 'e_sword_stone', 'e_cliff', 'e_flood', 'e_nameless', 'e_daoke', 'e_wager', 'e_loan', 'e_betray', 'e_beggar_2', 'm_creditor', 'm_stall', 'e_borrow'];
const cardById = (id) => life.EVENTS.find((e) => e.id === id);

function prepCardState(id, seed = 9) {
  const st = makeState(seed, {
    year: 32, span: 200, lingshi: 30, wu: 4, realm: 1, merit: 120, favor: 55, heartDemon: 0, world: true,
  });
  const l = life.ensure(st);
  l.dsl.last = l.year;
  l.dsl.due = 0;
  if (id === 'e_loan') {
    l.loan = null;
    l.lingshi = Math.max(l.lingshi, 20);
    life.initWorld(st);
    const f = (l.folk || []).find((x) => x.state === '在山里');
    if (f) {
      f.bond = 3;
      l.people[f.id] = Object.assign(l.people[f.id] || {}, { favor: 45, met: true });
    }
  }
  if (id === 'e_flood' || id === 'e_daoke') l.lingshi = 30;
  return st;
}

function runEventRisk(id, roll) {
  const st = prepCardState(id, roll === 0 ? 11 : 13);
  const card = cardById(id);
  const opt = card.opts.find((o) => o.g08Risk);
  const before = snapshot(st);
  life.clearLastCheck();
  const res = withRoll(roll, () => life.applyOption(st, opt, card));
  const after = snapshot(st);
  const chk = life.lastCheckResult();
  return { st, card, opt, res, chk, cost: failCost(before, after, 0), before, after };
}

function partEvents() {
  section('Ⅱ. 15 张现有事件卡：每条风险选项 + 成/败真后果');
  eq('Ⅱ-1 风险事件恰为 15 张', RISK_CARD_IDS.length, 15);
  let allGood = true;
  for (const id of RISK_CARD_IDS) {
    const card = cardById(id);
    const good = !!card && card.opts.length === 3 && card.opts[0].g08Risk !== true && card.opts[1].g08Risk !== true
      && card.opts[2].g08Risk === true && typeof card.opts[0].fx === 'function' && typeof card.opts[1].fx === 'function'
      && typeof card.opts[2].fx === 'function' && typeof card.opts[2].res === 'function';
    if (!good) { allGood = false; fail(`Ⅱ-2 ${id} 结构：原 2 选保留 + 1 条风险选项`); }
  }
  ok('Ⅱ-2 15 张均为原 2 选 + 1 条风险选项（旧语义不动）', allGood);
  ok('Ⅱ-3 每条风险选项的牌面都写成算与败果',
    RISK_CARD_IDS.every((id) => {
      const opt = cardById(id).opts.find((o) => o.g08Risk);
      const chip = life.riskChipText(prepCardState(id), opt.risk);
      return /检定 成算 \d+%/.test(chip) && /败：/.test(chip) && /检定/.test(opt.t);
    }),
    RISK_CARD_IDS.map((id) => `${id}:${life.riskChipText(prepCardState(id), cardById(id).opts.find((o) => o.g08Risk).risk)}`).slice(0, 3).join(' | '));

  let okN = 0, failN2 = 0;
  for (const id of RISK_CARD_IDS) {
    const s = runEventRisk(id, 0);
    const f = runEventRisk(id, 0.999);
    const sOk = s.chk && s.chk.ok && /^【检定·成】/.test(s.res) && s.card && s.opt;
    const fOk = f.chk && !f.chk.ok && /^【检定·败】/.test(f.res) && costSum(f.cost) > 0
      && life.ensure(f.st).chronicle.some((c) => /检定败/.test(c.text) && /成算/.test(c.text));
    if (sOk) okN++; else fail(`Ⅱ-4 ${id} 成功分支`); 
    if (fOk) failN2++; else fail(`Ⅱ-5 ${id} 失败分支有真实代价`, fmt(f.cost));
    if (sOk) pass(`Ⅱ-4 ${id} 成功分支`, s.res);
    if (fOk) pass(`Ⅱ-5 ${id} 失败分支真扣 · ${JSON.stringify(f.cost)}`);
  }
  ok('Ⅱ-6 15 张事件全部成/败双通', okN === 15 && failN2 === 15, `成 ${okN}/15 · 败 ${failN2}/15`);
}

/* ============================ Ⅲ. 破境外高风险行动 ============================ */
function runAction(actionId, optionId, roll, seed = 21, extra = {}) {
  const st = makeState(seed, { year: 24, span: 200, lingshi: 30, wu: 4, realm: 0, merit: 20, heartDemon: 0 });
  const l0 = life.ensure(st);
  l0.dsl.last = l0.year;
  l0.dsl.due = 0;
  if (optionId === 'sword_drill') l0.bag.sword = 'duanshui';
  if (optionId === 'oddjob') st.spirit = null;
  Object.assign(l0, extra);
  const before = snapshot(st);
  life.clearLastCheck();
  const res = withRoll(roll, () => life.resolveAction(st, actionId, optionId, { noDuel: true }));
  const after = snapshot(st);
  return { st, res, cost: failCost(before, after, 1), before, after };
}

function partActions() {
  section('Ⅲ. 5 个破境外高风险行动：牌面写清成算与败果');
  const list = [
    ['explore', 'herb', '遇袭'],
    ['work', 'watch', '守夜出事'],
    ['work', 'oddjob', '只拿一半'],
    ['travel', 'courier', '只拿一半'],
    ['explore', 'sword_drill', '受伤'],
  ];
  for (const [actionId, optionId, word] of list) {
    const st = makeState(17, { year: 24, span: 200, lingshi: 30, wu: 4, realm: 0 });
    const l0 = life.ensure(st);
    l0.dsl.last = l0.year;
    l0.dsl.due = 0;
    if (optionId === 'sword_drill') l0.bag.sword = 'duanshui';
    if (optionId === 'oddjob') st.spirit = null;
    const opts = life.actionOptions(st, actionId);
    const opt = opts.find((o) => o.id === optionId);
    ok(`Ⅲ-1 ${actionId}/${optionId} 牌面写成算与败果`,
      !!opt && /耗 \d+ 年/.test(opt.preview) && /检定 成算 \d+%/.test(opt.preview) && /败：/.test(opt.preview), opt && opt.preview);
    const suc = runAction(actionId, optionId, 0);
    const bad = runAction(actionId, optionId, 0.999);
    const sLines = (suc.res.lines || []).join(' / ');
    ok(`Ⅲ-2 ${actionId}/${optionId} 成：有检定反馈且无额外失败`,
      suc.res.ok && suc.res.check && suc.res.check.ok && (suc.res.lines || []).some((x) => /【检定·成】/.test(x)), sLines);
    const bText = (bad.res.lines || []).join('') + (bad.res.did || '');
    const wantWord = word === '只拿一半' ? '一半' : word === '遇袭' ? '撞见' : word === '受伤' ? '开了' : '有人来过';
    const failTrig = bad.res.ok && bad.res.check && !bad.res.check.ok
      && (bad.res.lines || []).some((x) => /【检定·败】/.test(x)) && costSum(bad.cost) > 0
      && bText.includes(wantWord);
    ok(`Ⅲ-3 ${actionId}/${optionId} 败：走原替代分支且有真实代价`, failTrig, `${bad.res.did} · ${JSON.stringify(bad.cost)}`);
  }
}

/* ============================ Ⅳ. 秘境 / 人情 / 抵偿 ============================ */
function partSpecial() {
  section('Ⅳ. 秘境探路 / 人情豪赌 / 账本抵偿');

  // 秘境探路
  {
    const stS = makeState(31, { year: 30, span: 120, lingshi: 0, wu: 2, realm: 1, heartDemon: 0 });
    const bS = snapshot(stS);
    life.clearLastCheck();
    const rS = withRoll(0, () => life.riskRealmProbe(stS));
    ok('Ⅳ-1 秘境探路·成：道行/灵石/悟入账 + 成算可见',
      rS.ok && rS.check.ok && /成算/.test(rS.check.reason || '') && rS.check.pct > 0
      && rS.got.some((x) => /道行 \+/.test(x)) && rS.got.some((x) => /灵石 \+/.test(x)) && life.ensure(stS).wu === 3,
      `${rS.got.join(' · ')} · ${rS.check.reason}`);
    const stF = makeState(32, { year: 30, span: 120, lingshi: 0, wu: 2, realm: 1, heartDemon: 0 });
    const bF = snapshot(stF);
    life.clearLastCheck();
    const rF = withRoll(0.999, () => life.riskRealmProbe(stF));
    const cF = failCost(bF, snapshot(stF), 1);
    ok('Ⅳ-2 秘境探路·败：再折 1 年 + 心魔 +1，入账写清',
      !rF.ok && !rF.check.ok && cF.extraYears === 1 && cF.heartDemon === 1
      && life.ensure(stF).chronicle.some((c) => /秘境探路（检定败）/.test(c.text)),
      JSON.stringify(cF));
  }

  // 人情豪赌
  {
    const stS = makeState(41, { year: 30, span: 120, lingshi: 20, wu: 4, realm: 1, favor: 50 });
    const rS = withRoll(0, () => life.riskFavorGamble(stS, 'shen'));
    const lS = life.ensure(stS);
    ok('Ⅳ-3 人情豪赌·成：亲疏 +6 · 道行 +5 · 灵石 +4 · 悟 +1',
      rS.ok && rS.check.ok && lS.people.shen.favor === 56 && (stS.merit - 60) === 5 && lS.lingshi === 24 && lS.wu === 5,
      rS.text);
    const stF = makeState(42, { year: 30, span: 120, lingshi: 20, wu: 4, realm: 1, favor: 50 });
    const rF = withRoll(0.999, () => life.riskFavorGamble(stF, 'shen'));
    const lF = life.ensure(stF);
    const grudge = lF.ledger.find((e) => e.id === 'risk_grudge_shen');
    ok('Ⅳ-4 人情豪赌·败：亲疏 −10 · 灵石 −4 · 结仇一笔',
      !rF.ok && !rF.check.ok && lF.people.shen.favor === 40 && lF.lingshi === 16 && !!grudge && grudge.kind === 'grudge',
      `${rF.text} · favor=${lF.people.shen.favor} lingshi=${lF.lingshi} grudge=${!!grudge}`);
  }

  // 账本抵偿
  {
    const mk = (seed) => {
      const st = makeState(seed, { year: 30, span: 120, lingshi: 20, wu: 4, realm: 1, favor: 50 });
      const l = life.ensure(st);
      const row = life.ledgerAdd(st, { id: 'g08_debt', chain: 'plain', kind: 'debt', who: 'shen', name: '沈三', amount: 2, due: 35, scene: 'any', note: '借了两块灵石' });
      return { st, l, row };
    };
    {
      const { st, l, row } = mk(51);
      const off = life.ledgerOffers(st, row);
      ok('Ⅳ-5 账本抵偿牌面：写成算/代价/败果',
        !!off.risk && /成算 \d+%/.test(off.risk.label) && /成：不耗物两清/.test(off.risk.note) && /败：灵石 −2/.test(off.risk.note) && /结仇/.test(off.risk.note),
        `${off.risk.label} · ${off.risk.note}`);
      const r = withRoll(0, () => life.ledgerAct(st, 'g08_debt', 'risk'));
      ok('Ⅳ-6 账本抵偿·成：不耗物两清 + 成算可见',
        r.ok && r.check && r.check.ok && l.ledger.length === 0 && !!l.ledgerDone.g08_debt && l.people.shen.favor === 51 && l.lingshi === 20,
        r.msg);
    }
    {
      const { st, l } = mk(52);
      const r = withRoll(0.999, () => life.ledgerAct(st, 'g08_debt', 'risk'));
      const still = l.ledger.find((e) => e.id === 'g08_debt');
      const grudge = l.ledger.find((e) => e.id === 'risk_grudge_g08_debt');
      ok('Ⅳ-7 账本抵偿·败：账还在 · 灵石 −2 · 亲疏 −6 · 另记仇账',
        r.ok && r.check && !r.check.ok && !!still && l.lingshi === 18 && l.people.shen.favor === 44 && !!grudge && grudge.kind === 'grudge',
        `${r.msg} · lingshi=${l.lingshi} favor=${l.people.shen.favor} grudge=${!!grudge}`);
    }
    {
      // 链账未露面：抵偿检定也受链保护，避免提前吃掉回响
      const st = makeState(53, { year: 30, span: 120 });
      const l = life.ensure(st);
      const row = life.ledgerAdd(st, { id: 'lg_night_peiqi', chain: 'night', kind: 'favor', who: 'peiqi', name: '裴七', amount: 1, due: 40, scene: 'forest' });
      const off = life.ledgerOffers(st, row);
      const r = life.ledgerAct(st, 'lg_night_peiqi', 'risk');
      ok('Ⅳ-8 链账未露面：抵偿检定置灰且拒绝', off.risk.ok === false && r.ok === false && l.ledger.length === 1, r.msg);
    }
  }
}

/* ============================ Ⅴ. 40 世模拟 ============================ */
function partSim() {
  section('Ⅴ. 40 世模拟：各类检定成/败分布与失败代价统计');
  const kinds = ['realm', 'action', 'favor', 'ledger'];
  const stats = {};
  for (const k of kinds) {
    stats[k] = {
      attempts: 0, success: 0, fail: 0,
      failCost: { extraYears: 0, span: 0, lingshi: 0, favor: 0, heartDemon: 0, karma: 0, ledger: 0, wounds: 0 },
      failWithCost: 0,
    };
  }
  const record = (kind, chk, cost, baseYears = 0) => {
    const s = stats[kind];
    s.attempts++;
    if (chk && chk.ok) { s.success++; return; }
    s.fail++;
    if (costSum(cost) > 0) s.failWithCost++;
    for (const k of Object.keys(s.failCost)) s.failCost[k] += cost[k] || 0;
  };

  let deadLocks = 0;
  let badStates = 0;
  let totalChecks = 0;
  const actionPairs = [['explore', 'herb'], ['work', 'watch'], ['work', 'oddjob'], ['travel', 'courier'], ['explore', 'sword_drill']];
  const endYears = [];

  for (let lifeN = 1; lifeN <= 40; lifeN++) {
    withSeed(1000 + lifeN * 97, () => {
      const st = makeState(lifeN, {
        year: 22, span: 600, lingshi: 40, wu: 6, realm: lifeN % 3,
        merit: 40 + (lifeN % 5) * 60, favor: 20 + (lifeN % 7) * 8,
        heartDemon: lifeN % 4, world: true,
      });
      const l = life.ensure(st);
      l.origin = 'mountain';
      l.way = 'sword';
      l.wayAt = 20;
      l.fateSkipped = 1;
      l.run = { key: 'jindan', stage: 0, resolved: false, at: 20 };
      l.bag.sword = 'duanshui';
      l.tribulation = { ok: true, tries: 1 };
      l.dsl.done = 1;
      l.dsl.last = 20;
      life.initWorld(st);
      const f0 = (l.folk || []).find((x) => x.state === '在山里');
      if (f0) f0.bond = 3;

      for (let step = 0; step < 45; step++) {
        if (l.year >= l.span - 40) break;
        const mode = step % 5;
        if (mode === 0) {
          // 高风险行动（真实 resolveAction；只挑当前确实露在 3 选 1 里的那几项）
          const riskIds = ['herb', 'sword_drill', 'watch', 'oddjob', 'courier'];
          const avail = [];
          for (const aid of ['explore', 'work', 'travel']) {
            for (const o of life.actionOptions(st, aid)) if (riskIds.includes(o.id)) avail.push([aid, o.id]);
          }
          if (avail.length) {
            const [aid, oid] = avail[(step + lifeN) % avail.length];
            const before = snapshot(st);
            life.clearLastCheck();
            const res = life.resolveAction(st, aid, oid, { noDuel: true });
            const after = snapshot(st);
            const chk = res.check || life.lastCheckResult();
            if (!res.ok) deadLocks++;
            if (chk && !res.dead) {
              totalChecks++;
              record('action', chk, failCost(before, after, 1), 1);
            }
          }
        } else if (mode === 1 || mode === 2) {
          // 事件卡风险选项（轮转 15 张，真实 applyOption）
          const id = RISK_CARD_IDS[(step * 2 + lifeN) % RISK_CARD_IDS.length];
          if (id === 'e_loan') {
            l.loan = null;
            l.lingshi = Math.max(l.lingshi, 12);
            const ff = (l.folk || []).find((x) => x.state === '在山里');
            if (ff) ff.bond = 3;
          }
          const card = cardById(id);
          const opt = card && card.opts.find((o) => o.g08Risk);
          if (opt) {
            const before = snapshot(st);
            life.clearLastCheck();
            withRoll((step + lifeN) % 2 ? 0.11 : 0.87, () => life.applyOption(st, opt, card));
            const after = snapshot(st);
            const chk = life.lastCheckResult();
            const kindName = opt.risk.kind;
            totalChecks++;
            record(kindName, chk, failCost(before, after, 0), 0);
          }
        } else if (mode === 3) {
          // 秘境探路（真实面板函数）
          const before = snapshot(st);
          life.clearLastCheck();
          const r = life.riskRealmProbe(st);
          const after = snapshot(st);
          totalChecks++;
          record('realm', r.check, failCost(before, after, 1), 1);
          if (r.dead) break;
        } else {
          // 账本抵偿 + 人情豪赌交替
          if (step % 10 === 3) {
            let row = (l.ledger || []).find((e) => e.chain === 'plain' || !e.chain);
            if (!row) {
              life.ledgerAdd(st, { id: `sim_lg_${lifeN}_${step}`, chain: 'plain', kind: 'debt', who: 'shen', name: '沈三', amount: 1, due: l.year + 20, scene: 'any', note: '模拟账' });
              row = (l.ledger || []).find((e) => e.id === `sim_lg_${lifeN}_${step}`);
            }
            if (row) {
              const before = snapshot(st);
              life.clearLastCheck();
              const r = life.ledgerAct(st, row.id, 'risk');
              const after = snapshot(st);
              totalChecks++;
              record('ledger', r.check, failCost(before, after, 0), 0);
              if (l.lingshi < 15) l.lingshi += 4;
            }
          } else {
            const ids = Object.keys(l.people || {}).filter((id) => !life.isGone(l, id));
            const who = ids.length ? ids.slice().sort((a, b) => (l.people[b].favor || 0) - (l.people[a].favor || 0))[0] : 'shen';
            const before = snapshot(st);
            life.clearLastCheck();
            const r = life.riskFavorGamble(st, who);
            const after = snapshot(st);
            if (r.check) {
              totalChecks++;
              record('favor', r.check, failCost(before, after, 0), 0);
            }
            if ((l.people[who]?.favor || 0) < 15) l.people[who].favor = 35;
          }
        }
        // 状态合法性
        const bad = ['year', 'span', 'wu', 'karma', 'lingshi', 'heartDemon'].filter((k) => !Number.isFinite(+l[k]) || +l[k] < 0);
        if (bad.length || !Number.isFinite(stateMeritOf(st))) { badStates++; }
        // 推进一点时间，别让 45 步全卡在同一年；顺手把大比罚钱的噪声从检定统计里隔开
        l.year = Math.min(l.span - 1, l.year + 1);
        l.dsl.last = l.year;
        l.dsl.due = 0;
      }
      endYears.push(l.year);
    });
  }
  function stateMeritOf(s) { return Number(s.merit); }

  if (!JSON_OUT) {
    console.log(`  模拟摘要：40 世 · 检定 ${totalChecks} 次 · 无死锁=${deadLocks === 0} · 非法状态=${badStates}`);
    for (const k of kinds) {
      const s = stats[k];
      const pct = s.attempts ? Math.round((s.success / s.attempts) * 100) : 0;
      console.log(`  ${k.padEnd(6)} 尝试 ${String(s.attempts).padStart(3)} · 成 ${String(s.success).padStart(3)} / 败 ${String(s.fail).padStart(3)}（成率 ${pct}%）· 失败有代价 ${s.failWithCost}/${s.fail} · 败果累计 ${JSON.stringify(s.failCost)}`);
    }
  }
  for (const k of kinds) {
    const s = stats[k];
    ok(`Ⅴ-1 ${k} 检定 40 世有成有败`, s.attempts > 0 && s.success > 0 && s.fail > 0, `尝试 ${s.attempts} · 成 ${s.success} · 败 ${s.fail}`);
    ok(`Ⅴ-2 ${k} 每次失败都有真实代价`, s.fail > 0 && s.failWithCost === s.fail, `${s.failWithCost}/${s.fail} · 累计 ${JSON.stringify(s.failCost)}`);
    ok(`Ⅴ-3 ${k} 失败代价类型可读（寿元/灵石/亲疏/心魔/业/结仇/伤）`, costSum(s.failCost) > 0, JSON.stringify(s.failCost));
  }
  ok('Ⅴ-4 40 世模拟无死锁', deadLocks === 0, `死锁 ${deadLocks}`);
  ok('Ⅴ-5 40 世模拟无 NaN / 负值', badStates === 0, `非法状态 ${badStates}`);
  ok('Ⅴ-6 40 世都跑到了年岁区间内', endYears.length === 40 && endYears.every((y) => y >= 22 && y < 320), `${Math.min(...endYears)}–${Math.max(...endYears)}`);
  if (JSON_OUT) {
    console.log(JSON.stringify({ lives: 40, checks: totalChecks, deadLocks, badStates, stats }, null, 2));
  }
}

partStructure();
partEvents();
partActions();
partSpecial();
partSim();

if (!JSON_OUT) {
  console.log('\n================ 汇总 ================');
  console.log(`===== ${passN} PASS / ${failN} FAIL =====`);
  if (fails.length) console.log(`FAIL 项：${fails.join(' / ')}`);
}
if (failN) process.exit(1);
