/* 账本 2.0 状态机测试（Node，无 DOM）
 *
 * 用法：node scripts/test-ledger.mjs
 * 依赖：只 import ../src/life.js，不碰浏览器 / localStorage。
 *
 * 149 条是 K-01 的原始用例（A 边界 / B offers / C act / D 到期 /
 * E mood / F tribScore / G endingOf / H eventFor / I 多账 / J 老档迁移），
 * K-01R 又补了 K 组：Q6 推掉 −8、Q7 链账保护、老档与到期边界。
 */
import * as life from '../src/life.js';

let passN = 0;
let failN = 0;
const failures = [];

const show = (v) => {
  if (typeof v === 'string') return v;
  try { return JSON.stringify(v); } catch { return String(v); }
};
function pass(name, detail) {
  passN++;
  console.log(`PASS ${name}${detail === undefined ? '' : ` · ${detail}`}`);
}
function fail(name, detail) {
  failN++;
  failures.push(name);
  console.log(`FAIL ${name}${detail === undefined ? '' : ` · ${detail}`}`);
}
function ok(name, cond, detail) {
  if (cond) pass(name, detail); else fail(name, detail);
}
function eq(name, got, want) {
  const same = Object.is(got, want) || JSON.stringify(got) === JSON.stringify(want);
  if (same) pass(name, `got=${show(got)} want=${show(want)}`);
  else fail(name, `got=${show(got)} want=${show(want)}`);
}
function near(name, got, want, eps = 1e-9) {
  if (Number.isFinite(got) && Math.abs(got - want) <= eps) pass(name, `got=${show(got)} want=${show(want)}`);
  else fail(name, `got=${show(got)} want=${show(want)}`);
}
function has(name, text, part) {
  if (typeof text === 'string' && text.includes(part)) pass(name, text);
  else fail(name, `${show(text)} 不含 ${show(part)}`);
}
/* 干净的一世：newLife + 指定年份。state 外壳与 ensure 的入参一致。 */
const fresh = (year = 20) => {
  const s = { life: life.newLife() };
  s.life.year = year;
  return s;
};
const L = (s) => life.ensure(s);
const add = (s, o) => life.ledgerAdd(s, o);
const favorOf = (s, id) => life.personOf(s, id).favor;
const setFavor = (s, id, n) => { life.personOf(s, id).favor = n; };

console.log('== A. ledgerAdd 边界 ==');
{
  let s = fresh(20);
  eq('A1 amount<=0 → 1', add(s, { id: 'a1', amount: 0 }).amount, 1);
  eq('A2 stage 缺省 → 0', add(s, { id: 'a2' }).stage, 0);
  eq('A3 opened=year', add(s, { id: 'a3' }).opened, 20);
  add(s, { id: 'a4', amount: 2 });
  add(s, { id: 'a4', amount: 9 });
  eq('A4 同 id 不重复挂', L(s).ledger.filter((x) => x.id === 'a4').length, 1);
  eq('A5 无 id → null', add(s, {}), null);
  eq('A6 due 在过去 → 钳到今年', add(s, { id: 'a6', due: 10 }).due, 20);
  eq('A7 due 超过余寿视野 → 钳 horizon', add(s, { id: 'a7', due: 200 }).due, 56);
  eq('A7b due 不越过寿元', add(s, { id: 'a7b', due: 200, amount: 1 }).due <= 80, true);
  eq('A8 非法 kind → favor', add(s, { id: 'a8', kind: 'weird' }).kind, 'favor');
  eq('A9 NaN amount → 1', add(s, { id: 'a9', amount: NaN }).amount, 1);
  eq('A10 NaN due → year+8', add(s, { id: 'a10', due: NaN }).due, 28);
  eq('A11 负 stage → 0', add(s, { id: 'a11', stage: -3 }).stage, 0);
}

console.log('\n== B. ledgerOffers ==');
{
  const base = (extra = {}) => {
    const s = fresh(30);
    L(s).lingshi = 10;
    L(s).bag.herb = 1;
    const e = add(s, { id: extra.id || 'b', chain: 'plain', kind: extra.kind || 'debt', who: 'shen', name: '沈三', amount: extra.amount || 1, due: extra.due || 35, scene: 'gate' });
    return { s, e };
  };
  { const { s, e } = base({ amount: 2 }); eq('B1 debt 未到期 催还 +2', life.ledgerOffers(s, e).settle.label.includes('催还（灵石 +2）'), true); }
  { const { s, e } = base({ due: 25, amount: 2 }); eq('B2 debt 到期 本息 +3', life.ledgerOffers(s, e).settle.label.includes('+3'), true); }
  { const { s, e } = base(); eq('B3 debt 未到期可缓', life.ledgerOffers(s, e).roll.ok, true); }
  { const { s, e } = base({ kind: 'favor', amount: 2 }); eq('B4 favor 收下 灵石 +6', life.ledgerOffers(s, e).settle.label.includes('+6'), true); }
  { const s = fresh(30); L(s).lingshi = 0; const e = add(s, { id: 'b5', chain: 'plain', kind: 'grudge', amount: 2, due: 35 }); eq('B5 grudge 没钱→赔礼不可点', life.ledgerOffers(s, e).settle.ok, false); }
  { const { s, e } = base({ kind: 'grudge', amount: 2 }); eq('B6 grudge 赔礼价 4', life.ledgerOffers(s, e).settle.label.includes('4'), true); }
  { const { s, e } = base({ kind: 'grudge', amount: 2 }); eq('B7 grudge 有钱→可赔礼', life.ledgerOffers(s, e).settle.ok, true); }
  { const { s, e } = base({ kind: 'pact', amount: 1 }); eq('B8 pact 践约价 2', life.ledgerOffers(s, e).settle.label.includes('2'), true); }
  { const { s, e } = base({ kind: 'pact', amount: 1 }); eq('B9 pact 可践约', life.ledgerOffers(s, e).settle.ok, true); }
  { const s = fresh(30); L(s).bag.herb = 0; L(s).bag.charm = 0; const e = add(s, { id: 'b10', chain: 'plain', due: 35 }); eq('B10 袋里无药符→以物抵不可点', life.ledgerOffers(s, e).barter.ok, false); }
  { const { s, e } = base(); eq('B11 有药→以物抵可点', life.ledgerOffers(s, e).barter.ok, true); }
  { const { s, e } = base(); e.rolled = 2; eq('B12 缓几年两次上限', life.ledgerOffers(s, e).roll.ok, false); }
  { const { s, e } = base({ due: 30 }); eq('B13 已到期不能缓', life.ledgerOffers(s, e).roll.ok, false); }
  { const { s, e } = base(); eq('B14 推掉永远可点', life.ledgerOffers(s, e).refuse.ok, true); }
  eq('B15 空账 → null', life.ledgerOffers(fresh(), null), null);
}

console.log('\n== C. ledgerAct ==');
{
  const mk = (o = {}) => {
    const s = fresh(o.year || 20);
    if (o.lingshi !== undefined) L(s).lingshi = o.lingshi;
    if (o.herb !== undefined) L(s).bag.herb = o.herb;
    if (o.charm !== undefined) L(s).bag.charm = o.charm;
    if (o.karma !== undefined) L(s).karma = o.karma;
    const e = add(s, { id: o.id || 'c', chain: 'plain', kind: o.kind || 'debt', who: 'shen', name: '沈三', amount: o.amount || 2, due: o.due || 40, scene: 'gate' });
    return { s, e };
  };
  { const { s } = mk(); const r = life.ledgerAct(s, 'c', 'settle'); eq('C1 debt 提前催 ok', r.msg, '收回了 2 块灵石。'); }
  { const { s } = mk(); life.ledgerAct(s, 'c', 'settle'); eq('C2 debt 提前催 灵石 +2', L(s).lingshi, 2); }
  { const { s } = mk(); setFavor(s, 'shen', 30); life.ledgerAct(s, 'c', 'settle'); eq('C3 debt 提前催 好感 −1', favorOf(s, 'shen'), 29); }
  { const { s } = mk(); life.ledgerAct(s, 'c', 'settle'); eq('C4 debt 了结后离账', L(s).ledger.length, 0); }
  { const { s } = mk(); life.ledgerAct(s, 'c', 'settle'); eq('C5 debt 了结写 ledgerDone', L(s).ledgerDone.c, 20); }
  { const { s } = mk(); life.ledgerAct(s, 'c', 'settle'); eq('C6 已了结的 id 不再挂', add(s, { id: 'c', chain: 'plain' }), null); }
  { const { s } = mk({ due: 20 }); life.ledgerAct(s, 'c', 'settle'); eq('C7 debt 到期本息 +3', L(s).lingshi, 3); }
  { const { s } = mk({ due: 20 }); setFavor(s, 'shen', 30); life.ledgerAct(s, 'c', 'settle'); eq('C8 到期不扣好感', favorOf(s, 'shen'), 30); }
  { const { s } = mk({ kind: 'favor', amount: 2 }); life.ledgerAct(s, 'c', 'settle'); eq('C9 favor 换灵石 +6', L(s).lingshi, 6); }
  { const { s } = mk({ kind: 'favor', amount: 1 }); s.merit = 0; life.ledgerAct(s, 'c', 'settle'); eq('C10 favor 给功德 +2', s.merit, 2); }
  { const { s } = mk({ kind: 'favor' }); setFavor(s, 'shen', 30); life.ledgerAct(s, 'c', 'settle'); eq('C11 favor 好感 +1', favorOf(s, 'shen'), 31); }
  { const { s } = mk({ kind: 'grudge', lingshi: 3, amount: 2 }); const r = life.ledgerAct(s, 'c', 'settle'); eq('C12 grudge 钱不够 → ok:false 且不删账', r.msg, '赔礼要 4 块灵石，你袋里不够。'); }
  { const { s } = mk({ kind: 'grudge', lingshi: 3, amount: 2 }); life.ledgerAct(s, 'c', 'settle'); eq('C13 钱不够不动灵石', L(s).lingshi, 3); }
  { const { s } = mk({ kind: 'grudge', lingshi: 10, amount: 2 }); const r = life.ledgerAct(s, 'c', 'settle'); eq('C14 grudge 赔礼 ok', r.msg, '赔了 4 块灵石，仇揭过去了。'); }
  { const { s } = mk({ kind: 'grudge', lingshi: 10, amount: 2 }); life.ledgerAct(s, 'c', 'settle'); eq('C15 赔礼 −4 灵石', L(s).lingshi, 6); }
  { const { s } = mk({ kind: 'grudge', lingshi: 10, amount: 2, karma: 2 }); life.ledgerAct(s, 'c', 'settle'); eq('C16 赔礼 业 −1', L(s).karma, 1); }
  { const { s } = mk({ kind: 'pact', lingshi: 5, amount: 1 }); life.ledgerAct(s, 'c', 'settle'); eq('C17 pact 践约 −2 灵石', L(s).lingshi, 3); }
  { const { s } = mk({ herb: 1 }); const r = life.ledgerAct(s, 'c', 'barter'); eq('C18 以物抵（药）ok', r.msg, '以物抵账，两清。'); }
  { const { s } = mk({ herb: 1 }); life.ledgerAct(s, 'c', 'barter'); eq('C19 药 −1', L(s).bag.herb, 0); }
  { const { s } = mk({ herb: 0, charm: 1 }); life.ledgerAct(s, 'c', 'barter'); eq('C20 无药有符 → 用符', L(s).bag.charm, 0); }
  { const { s } = mk({ herb: 0, charm: 0 }); const r = life.ledgerAct(s, 'c', 'barter'); eq('C21 药符都没有 → ok:false', r.msg, '袋里没有可抵账的东西（草药 / 符 各 1 件）。'); }
  { const { s } = mk({ herb: 0, charm: 0 }); life.ledgerAct(s, 'c', 'barter'); eq('C22 抵不了账不消失', L(s).ledger.length, 1); }
  { const { s } = mk({ due: 30 }); const r = life.ledgerAct(s, 'c', 'roll'); eq('C23 缓几年 ok', r.msg, '往后推了四年（第 34 年到期）。'); }
  { const { s } = mk({ due: 30 }); life.ledgerAct(s, 'c', 'roll'); eq('C24 due +4', L(s).ledger[0].due, 34); }
  { const { s } = mk({ due: 30 }); life.ledgerAct(s, 'c', 'roll'); eq('C25 rolled=1', L(s).ledger[0].rolled, 1); }
  { const { s } = mk({ due: 30 }); life.ledgerAct(s, 'c', 'roll'); eq('C26 shown 重置', L(s).ledger[0].shown, -99); }
  { const { s } = mk({ due: 30 }); setFavor(s, 'shen', 30); life.ledgerAct(s, 'c', 'roll'); eq('C27 缓账好感 −1', favorOf(s, 'shen'), 29); }
  { const { s } = mk({ due: 30 }); L(s).ledger[0].rolled = 2; const r = life.ledgerAct(s, 'c', 'roll'); eq('C28 第三次不能缓', r.msg, '这条账已经缓过两回了，再缓就成赖了。'); }
  { const { s } = mk({ due: 20 }); const r = life.ledgerAct(s, 'c', 'roll'); eq('C29 到期后不能缓', r.msg, '已经到期了，缓不了。'); }
  { const { s } = mk(); const r = life.ledgerAct(s, 'c', 'refuse'); eq('C30 推掉 ok', r.msg, '推掉了。业 +1，亲疏 −8，问心损了一分。'); }
  { const { s } = mk(); life.ledgerAct(s, 'c', 'refuse'); eq('C31 推掉 业 +1', L(s).karma, 1); }
  { const { s } = mk(); setFavor(s, 'shen', 5); life.ledgerAct(s, 'c', 'refuse'); eq('C32 推掉 好感 −8 且不为负', favorOf(s, 'shen'), 0); }
  { const { s } = mk(); life.ledgerAct(s, 'c', 'refuse'); eq('C33 推掉记 refused', L(s).ledgerLost.c.why, 'refused'); }
  { const { s } = mk(); life.ledgerAct(s, 'c', 'refuse'); eq('C34 推掉后不再挂', L(s).ledger.length, 0); }
  { const { s } = mk(); eq('C35 账不存在 → ok:false', life.ledgerAct(s, 'nope', 'settle').msg, '这条账已经不在了。'); }
  { const { s } = mk(); eq('C36 未知动作 → ok:false', life.ledgerAct(s, 'c', 'pray').msg, '不认得这个动作。'); }
  { const { s } = mk(); life.ledgerAct(s, 'c', 'pray'); eq('C37 未知动作不删账', L(s).ledger.length, 1); }
}

console.log('\n== D. 到期与过期 ==');
{
  // 晚开的账会被 ledgerAdd 把 due 钳回今年；这几条要测「早就到期」，
  // 记账后再把 due/opened 摆回过去，模拟一笔挂了很多年的账。
  const aged = (s, o) => { const e = add(s, o); e.due = o.due; e.opened = o.due; return e; };
  { const s = fresh(20); add(s, { id: 'd1', chain: 'plain', due: 21 }); eq('D1 到期计数 0', life.ledgerSummary(s).dueN, 0); }
  { const s = fresh(20); add(s, { id: 'd2', chain: 'plain', due: 20 }); eq('D2 到期计数 1', life.ledgerSummary(s).dueN, 1); }
  { const s = fresh(20); const e = add(s, { id: 'd3', chain: 'plain', due: 20 }); eq('D3 ledgerLeft 归零', life.ledgerLeft(s, e), 0); }
  { const s = fresh(32); aged(s, { id: 'd4', chain: 'plain', due: 20 }); L(s).ledger[0].waited = 2; L(s).drawN = 1; life.ledgerTick(s); eq('D4 宽限最后一年不散', L(s).ledger.length, 1); }
  { const s = fresh(33); aged(s, { id: 'd5', chain: 'plain', kind: 'debt', due: 20 }); L(s).drawN = 1; life.ledgerTick(s); L(s).drawN = 2; life.ledgerTick(s); L(s).drawN = 3; life.ledgerTick(s); eq('D5 三次抽卡后散账', L(s).ledger.length, 0); }
  { const s = fresh(33); aged(s, { id: 'd6', chain: 'plain', kind: 'debt', due: 20 }); L(s).drawN = 1; life.ledgerTick(s); L(s).drawN = 2; life.ledgerTick(s); L(s).drawN = 3; life.ledgerTick(s); eq('D6 散账记 lapsed', L(s).ledgerLost.d6.why, 'lapsed'); }
  { const s = fresh(33); aged(s, { id: 'd7', chain: 'plain', kind: 'debt', due: 20 }); L(s).drawN = 1; life.ledgerTick(s); L(s).drawN = 2; life.ledgerTick(s); L(s).drawN = 3; life.ledgerTick(s); has('D7 散账日志有字', L(s).chronicle.at(-1).text, '没还上'); }
  { const s = fresh(33); aged(s, { id: 'd8', chain: 'plain', due: 20 }); L(s).drawN = 9; life.ledgerTick(s); life.ledgerTick(s); life.ledgerTick(s); eq('D8 同一次抽卡里连走三次结算不算三次过期', L(s).ledger.length, 1); }
  { const s = fresh(20); add(s, { id: 'd9', chain: 'plain', kind: 'favor', who: 'chen', name: '陈执事', due: 30 }); L(s).world.chen_new = 1; life.ledgerTick(s); eq('D9 人走了 → shelved', L(s).ledgerLost.d9.why, 'shelved'); }
  { const s = fresh(20); add(s, { id: 'd10', chain: 'plain', kind: 'favor', who: 'chen', name: '陈执事', due: 30 }); L(s).world.chen_new = 1; life.ledgerTick(s); eq('D10 shelved 不算过期', life.ledgerMood(s).lapsed, 0); }
  {
    const s = fresh(21);
    const e = add(s, { id: 'lg_night_peiqi', chain: 'night', kind: 'favor', who: 'peiqi', name: '裴七', amount: 1, due: 21, scene: 'forest' });
    const card = life.ledgerEventFor(s, 'forest');
    eq('D11 到期弹出第一幕', card && card.id, 'lg_lg_night_peiqi_0');
    card.opts[0].fx(s);
    ok('D12 第一幕收账', !L(s).ledger.some((x) => x.id === e.id), `剩余 ${L(s).ledger.length} 条`);
    const n = L(s).ledger.find((x) => x.stage === 1);
    eq('D13 挂上第二笔 stage1', n && { id: n.id, stage: n.stage, due: n.due }, { id: 'lg_night_peiqi_2', stage: 1, due: 31 });
    eq('D14 第二笔 due 十年后', n && n.due, 31);
    s.life.year = 31;
    const card2 = life.ledgerEventFor(s, 'forest');
    eq('D15 第二幕能弹', card2 && card2.id, 'lg_lg_night_peiqi_2_1');
    card2.opts[0].fx(s);
    eq('D16 第二幕收束不再挂账', L(s).ledger.length, 0);
    eq('D17 第二幕记 ledgerDone', L(s).ledgerDone.lg_night_peiqi_2, 31);
  }
}

console.log('\n== E. ledgerMood ==');
{
  const mk = (done = 0, refused = 0, lapsed = 0, shelved = 0) => {
    const s = fresh(30);
    for (let i = 0; i < done; i++) L(s).ledgerDone[`e_d${i}`] = 20;
    for (let i = 0; i < refused; i++) L(s).ledgerLost[`e_r${i}`] = { year: 20, why: 'refused' };
    for (let i = 0; i < lapsed; i++) L(s).ledgerLost[`e_l${i}`] = { year: 20, why: 'lapsed' };
    for (let i = 0; i < shelved; i++) L(s).ledgerLost[`e_s${i}`] = { year: 20, why: 'shelved' };
    return s;
  };
  eq('E1 空账 0', life.ledgerMood(mk()).delta, 0);
  eq('E2 清 3 笔 +3%', life.ledgerMood(mk(3)).up, 0.03);
  eq('E3 清账加成封顶 +5%', life.ledgerMood(mk(9)).up, 0.05);
  eq('E4 推 2 笔 −4%', life.ledgerMood(mk(0, 2)).down, 0.04);
  eq('E5 推+过期封底 −6%', life.ledgerMood(mk(0, 2, 2)).down, 0.06);
  eq('E6 总 delta = up − down', life.ledgerMood(mk(0, 3, 3)).delta, -0.06);
  { const s = fresh(30); L(s).ledgerLost.e_old = 20; eq('E7 老档数值型 lost 记在过期', life.ledgerMood(s).lapsed, 1); }
  eq('E8 清 2 推 1 = +2% −2% = 0', life.ledgerMood(mk(2, 1)).delta, 0);
  eq('E9 shelved 不计问心', life.ledgerMood(mk(1, 0, 0, 3)).up, 0.01);
}

console.log('\n== F. tribScore ==');
{
  { const s = fresh(30); L(s).karma = 5; near('F1 业 5 → −0.2', life.tribScore(s, 0.5) - 0.5, -0.2); }
  { const s = fresh(30); L(s).karma = 100; eq('F2 下限 0.05 不被击穿', life.tribScore(s, 0), 0.05); }
  { const s = fresh(30); for (let i = 0; i < 5; i++) L(s).ledgerDone[`f${i}`] = 20; near('F3 清账进了渡劫率 +5%', life.tribScore(s, 0.5), 0.55); }
  { const s = fresh(30); for (let i = 0; i < 3; i++) L(s).ledgerLost[`f${i}`] = { why: 'refused' }; near('F4 推掉进了渡劫率 −6%', life.tribScore(s, 0.5), 0.44); }
  { const s = fresh(30); eq('F5 上限 0.75', life.tribScore(s, 0.9), 0.75); }
}

console.log('\n== G. endingOf ==');
{
  const end = (flags = {}, ok = true) => { const s = fresh(40); L(s).story.flags = { ...flags }; return life.endingOf(s, ok); };
  eq('G1 渡劫失败 → 雷', end({}, false).key, 'thunder');
  eq('G2 门后走出 → 出', end({ departed: true }, false).key, 'out');
  eq('G3 还剑 → 还', end({ resolve: 'cut' }).key, 'return');
  eq('G4 换命 → 推', end({ resolve: 'swap' }).key, 'push');
  eq('G5 回头 → 回', end({ resolve: 'flee' }).key, 'back');
  eq('G6 登台 → 碑', end({ resolve: 'up' }).key, 'stele');
  eq('G7 默认 → 无名', end({}).key, 'nameless');
  { const s = fresh(40); L(s).story.flags = { resolve: 'up' }; s.tribulation = { ok: true, retried: true }; has('G8 二次登台有专句', life.endingOf(s, true).lines.join(''), '两次'); }
  { const s = fresh(40); L(s).story.flags = { resolve: 'up' }; add(s, { id: 'g9', chain: 'plain', due: 30 }); add(s, { id: 'g9b', chain: 'plain', due: 30 }); has('G9 到期账进判词', life.endingOf(s, true).lines.join(''), '上的台'); }
  { const s = fresh(40); L(s).story.flags = { resolve: 'up' }; L(s).ledgerLost.g10 = { why: 'refused' }; has('G10 推掉账进判词', life.endingOf(s, true).lines.join(''), '推掉过'); }
  { let r; try { r = life.endingOf({}, false); } catch { r = null; } eq('G11 空 state 不抛错', r && r.key, 'thunder'); }
  {
    const keys = ['cut', 'swap', 'flee', 'up', 'none'];
    const bad = keys.map((k) => life.endingOf(fresh(40), true)).filter((r) => !Array.isArray(r.lines) || !r.lines.length);
    eq('G12 判词都是非空数组', bad.length, 0);
  }
}

console.log('\n== H. ledgerEventFor ==');
{
  const H = (title) => ({ title, body: () => 'b', opts: [{ t: '甲', res: 'r' }, { t: '乙', res: 'r' }, { t: '丙', res: 'r' }] });
  life.LEDGER_RETURNS.h = [H('H·第一幕'), H('H·第二幕'), H('H·第三幕')];
  const hrow = (s, o = {}) => add(s, { id: o.id || 'h_1', chain: 'h', kind: 'favor', amount: o.amount, due: o.due || 23, scene: o.scene || 'gate', stage: o.stage });
  { const s = fresh(20); hrow(s); eq('H1 未到 due+2 不跨场景', life.ledgerEventFor(s, 'map'), null); }
  { const s = fresh(20); hrow(s); life.ledgerEventFor(s, 'map'); eq('H2 没弹过不写 shown', L(s).ledger[0].shown, -99); }
  { const s = fresh(23); hrow(s); const c = life.ledgerEventFor(s, 'gate'); eq('H3 对的场景弹出', c && c.id, 'lg_h_1_0'); }
  { const s = fresh(23); hrow(s); life.ledgerEventFor(s, 'gate'); eq('H4 弹过写 shown=今年', L(s).ledger[0].shown, 23); }
  { const s = fresh(23); hrow(s); life.ledgerEventFor(s, 'gate'); eq('H5 同年不重复弹', life.ledgerEventFor(s, 'gate'), null); }
  { const s = fresh(25); const e = hrow(s, { due: 23 }); e.due = 23; e.opened = 23; const c = life.ledgerEventFor(s, 'map'); eq('H6 迟到两年→哪儿都算数', c && c.id, 'lg_h_1_0'); }
  { const s = fresh(23); hrow(s, { id: 'h_2', stage: 1 }); const c = life.ledgerEventFor(s, 'gate'); eq('H7 stage1 取第二条回响', c && c.id, 'lg_h_2_1'); }
  { const s = fresh(23); hrow(s, { id: 'h_2b', stage: 1 }); const c = life.ledgerEventFor(s, 'gate'); eq('H8 stage1 标题是第二条', c && c.title, 'H·第二幕'); }
  { const s = fresh(23); hrow(s, { id: 'h_3', stage: 99 }); const c = life.ledgerEventFor(s, 'gate'); eq('H9 stage 越界钳到最后一幕', c && c.title, 'H·第三幕'); }
  { const s = fresh(23); add(s, { id: 'h_4', chain: 'noecho', due: 23, scene: 'gate' }); eq('H10 没有回响的链 → null 不抛错', life.ledgerEventFor(s, 'gate'), null); }
  {
    const s = { life: { ...life.newLife(), year: 21, ledger: [{ id: 'h_5', chain: 'h', kind: 'favor', due: 20, scene: 'gate' }] } };
    const c = life.ledgerEventFor(s, 'gate');
    eq('H11 老档缺 amount/stage 仍能弹', c && c.id, 'lg_h_5_0');
    eq('H12 老档 stage 归一为 0', L(s).ledger[0].stage, 0);
  }
  {
    life.LEDGER_RETURNS.hb = [
      { title: '剑没还回来', branch: 'keep', body: 'b', opts: [{ t: '甲', res: 'r' }] },
      { title: '剑还回来了', branch: 'give', body: 'b', opts: [{ t: '甲', res: 'r' }] },
    ];
    const s = fresh(23);
    add(s, { id: 'h_6', chain: 'hb', branch: 'give', due: 23, scene: 'gate' });
    const c = life.ledgerEventFor(s, 'gate');
    eq('H13 分岔链取对应支', c && c.title, '剑还回来了');
  }
}

console.log('\n== I. 汇总与多账 ==');
{
  life.LEDGER_RETURNS.i = [{ title: 'I·第一幕', body: 'b', opts: [{ t: '甲', res: 'r' }, { t: '乙', res: 'r' }, { t: '丙', res: 'r' }] }];
  const s = fresh(20);
  add(s, { id: 'i_3', chain: 'i', due: 23, scene: 'gate' });
  add(s, { id: 'i_1', chain: 'i', due: 20, scene: 'gate' });
  add(s, { id: 'i_2', chain: 'plain', due: 30, scene: 'gate' });
  const sum = life.ledgerSummary(s);
  eq('I1 总数 3', sum.n, 3);
  eq('I2 到期 1', sum.dueN, 1);
  eq('I3 三年内 1', sum.soonN, 1);
  eq('I4 下一条取最早到期', sum.next && sum.next.id, 'i_1');
  eq('I5 排序按 due', life.ledgerActive(s).map((x) => x.id), ['i_1', 'i_3', 'i_2']);
  s.life.year = 23;
  const c = life.ledgerEventFor(s, 'gate');
  eq('I6 多账时只弹最早一笔', c && c.id, 'lg_i_1_0');
  eq('I7 弹出卡带账本样式字段', c && c.ledgerKindName, '恩');
  eq('I8 卡上选项数与数据一致', c && c.opts.length, 3);
}

console.log('\n== J. 老档迁移 ==');
{
  const old = (ledger, year = 30) => ({ life: { ...life.newLife(), year, ledger } });
  {
    const s = old([null, {}, { id: 'j_good', chain: 'plain', kind: 'debt', due: 40, amount: 1, opened: 30, scene: 'any' }]);
    eq('J1 坏行被丢掉', L(s).ledger.length, 1);
  }
  { const s = old([{ id: 'j2', chain: 'plain', due: 40 }]); eq('J2 stage 补 0', L(s).ledger[0].stage, 0); }
  { const s = old([{ id: 'j3', chain: 'plain', due: 40 }]); eq('J3 amount 补 1', L(s).ledger[0].amount, 1); }
  { const s = old([{ id: 'j4', chain: 'plain', due: 28 }]); eq('J4 opened 不晚于 due', L(s).ledger[0].opened, 28); }
  { const s = old([{ id: 'j5', chain: 'plain', due: '40' }]); eq('J5 字符串 due 收回数字', L(s).ledger[0].due, 40); }
  { const s = old([{ id: 'j6', chain: 'plain', due: 40, amount: '2' }]); eq('J6 字符串 amount 收回数字', L(s).ledger[0].amount, 2); }
  { const s = old([{ id: 'j7', chain: 'plain', kind: 'weird', due: 40 }]); eq('J7 未知 kind 收回 favor', L(s).ledger[0].kind, 'favor'); }
  { const s = old([{ id: 'j8', kind: 'pact', due: 40 }]); eq('J8 chain 缺省用 id', L(s).ledger[0].chain, 'j8'); }
  { const s = old([{ id: 'j9', chain: 'plain', due: 40 }]); eq('J9 scene 缺省 any', L(s).ledger[0].scene, 'any'); }
  { const s = old([{ id: 'j10', chain: 'plain', due: '' }]); eq('J10 due 为空回落今年', L(s).ledger[0].due, 30); }
  { const s = old([{ id: 'j11', chain: 'plain', due: 40, opened: 'x' }]); eq('J11 opened 坏值回落', L(s).ledger[0].opened, 30); }
  { const s = old([{ id: 'j12', chain: 'plain', due: 40 }]); eq('J12 shown 补 -99', L(s).ledger[0].shown, -99); }
  life.LEDGER_RETURNS.j = [{ title: 'J·回响', body: 'b', opts: [{ t: '甲', res: 'r' }] }];
  {
    const s = old([{ id: 'j_old1', chain: 'j', kind: 'favor', due: 30, scene: 'any' }]);
    const c = life.ledgerEventFor(s, 'gate');
    eq('J13 老档那笔到期能弹', c && c.id, 'lg_j_old1_0');
    const e = L(s).ledger[0];
    const off = life.ledgerOffers(s, e);
    eq('J14 老档账能出按钮组', !!(off.settle && off.barter && off.roll && off.refuse), true);
    const r = life.ledgerAct(s, 'j_old1', 'settle');
    eq('J15 老档账能了结不抛错', r.msg, '人情换成了 4 块灵石。');
  }
  {
    const keep = { id: 'j_keep', chain: 'med', kind: 'pact', who: 'chen', name: '陈执事', amount: 3, opened: 18, due: 28, scene: 'alchemy', note: 'n', stage: 1, branch: 'b', shown: 19 };
    const s = old([{ ...keep }]);
    eq('J16 合法账逐字段不变', L(s).ledger[0], keep);
  }
  { const s = fresh(30); L(s).wu = 'x'; eq('J17 悟为坏值时 tribScore 不出 NaN', life.tribScore(s, 0), 0.05); }
  { const s = fresh(30); L(s).bag.tally = 'x'; eq('J18 信物为坏值时 tribScore 不出 NaN', life.tribScore(s, 0), 0.05); }
  { const s = fresh(40); L(s).story.flags = { departed: true }; eq('J19 出结局仍是 出', life.endingOf(s, false).key, 'out'); }
  {
    const s = fresh(40);
    L(s).story.flags = { departed: true };
    const t = life.endingOf(s, false).lines.join(' / ');
    ok('J20 出结局不写上台/雷记得', !t.includes('上台') && !t.includes('雷记得'), t);
  }
  { const s = fresh(40); L(s).story.flags = { resolve: 'up' }; add(s, { id: 'j21', chain: 'plain', due: 30 }); add(s, { id: 'j21b', chain: 'plain', due: 30 }); has('J21 渡劫结局仍写上台', life.endingOf(s, true).lines.join(''), '上的台'); }
}

console.log('\n== K. K-01R：Q6 推掉 −8 / Q7 链账保护 ==');
{
  // Q6
  {
    const s = fresh(30);
    setFavor(s, 'shen', 50);
    add(s, { id: 'k1', chain: 'plain', kind: 'debt', who: 'shen', name: '沈三', due: 40 });
    life.ledgerAct(s, 'k1', 'refuse');
    eq('K1 Q6 推掉 好感 50 → 42', favorOf(s, 'shen'), 42);
  }
  {
    const s = fresh(30);
    const e = add(s, { id: 'k2', chain: 'plain', due: 40 });
    has('K2 Q6 推掉 note 写亲疏 −8', life.ledgerOffers(s, e).refuse.note, '亲疏 −8');
  }
  {
    const s = fresh(30);
    add(s, { id: 'k3', chain: 'plain', who: 'shen', name: '沈三', due: 40 });
    has('K3 Q6 推掉 toast 写亲疏 −8', life.ledgerAct(s, 'k3', 'refuse').msg, '亲疏 −8');
  }

  // Q7：链账在第一次回响露面之前
  const chainRow = (s, o = {}) => add(s, {
    id: o.id || 'lg_night_peiqi', chain: 'night', kind: 'favor', who: 'peiqi', name: '裴七',
    amount: 1, due: o.due || 40, scene: 'forest',
  });
  { const s = fresh(30); const e = chainRow(s); eq('K4 Q7 链账未露面 了结置灰', life.ledgerOffers(s, e).settle.ok, false); }
  { const s = fresh(30); L(s).bag.herb = 1; const e = chainRow(s); eq('K5 Q7 链账未露面 以物抵置灰', life.ledgerOffers(s, e).barter.ok, false); }
  { const s = fresh(30); const e = chainRow(s); const off = life.ledgerOffers(s, e); eq('K6 Q7 缓/推仍可用', `${off.roll.ok}/${off.refuse.ok}`, 'true/true'); }
  {
    const s = fresh(30);
    setFavor(s, 'peiqi', 50);
    chainRow(s);
    const r = life.ledgerAct(s, 'lg_night_peiqi', 'settle');
    eq('K7 Q7 绕过按钮了结被拦', r.ok, false);
    eq('K7b Q7 拦下后账还在', L(s).ledger.length, 1);
    eq('K7c Q7 拦下后好感不动', favorOf(s, 'peiqi'), 50);
  }
  {
    const s = fresh(30);
    L(s).bag.herb = 1;
    chainRow(s);
    const r = life.ledgerAct(s, 'lg_night_peiqi', 'barter');
    eq('K8 Q7 绕过按钮以物抵被拦', r.ok, false);
    eq('K8b Q7 拦下后药还在', L(s).bag.herb, 1);
  }
  { const s = fresh(30); const e = chainRow(s, { due: 30 }); eq('K9 Q7 到期后按常规可结', life.ledgerOffers(s, e).settle.ok, true); }
  { const s = fresh(30); const e = chainRow(s); e.shown = 29; eq('K10 Q7 回响露过面可结', life.ledgerOffers(s, e).settle.ok, true); }
  { const s = fresh(30); const e = chainRow(s); e.chainSeen = 25; e.shown = -99; eq('K11 Q7 chainSeen 标记可结', life.ledgerOffers(s, e).settle.ok, true); }
  {
    const s = fresh(30);
    const e = chainRow(s);
    e.chainSeen = 25;
    life.ledgerAct(s, 'lg_night_peiqi', 'roll');
    eq('K12 Q7 缓过之后不再锁回去', `${life.ledgerOffers(s, e).settle.ok}/${e.shown}`, 'true/-99');
  }
  { const s = fresh(30); const e = add(s, { id: 'k13', chain: 'plain', kind: 'debt', due: 40 }); eq('K13 Q7 非链账不受影响', life.ledgerOffers(s, e).settle.ok, true); }
  {
    const s = { life: { ...life.newLife(), year: 30, ledger: [{ id: 'lg_night_peiqi', chain: 'night', kind: 'favor', who: 'peiqi', name: '裴七', amount: 1, due: 40, scene: 'forest', note: '旧档' }] } };
    const e = L(s).ledger[0];
    eq('K14 Q7 老档缺 shown/stage 仍受保护', life.ledgerOffers(s, e).settle.ok, false);
    s.life.year = 40;
    const c = life.ledgerEventFor(s, 'forest');
    eq('K14b Q7 老档到期仍能弹回响', c && c.id, 'lg_lg_night_peiqi_0');
    eq('K14c Q7 露面后老档解锁', life.ledgerOffers(s, e).settle.ok, true);
  }
  { const s = fresh(30); const e = chainRow(s, { id: 'lg_night_peiqi_2' }); e.stage = 1; eq('K15 Q7 第二笔链账不再锁', life.ledgerOffers(s, e).settle.ok, true); }
}

console.log('\n== L. K-17 账本二阶段：转 / 替还 / 以命抵 / 背业清账 ==');
{
  const met = (s, id, favor = 40) => { life.addFavor(s, id, favor); };
  const base = (o = {}) => {
    const s = fresh(30);
    L(s).lingshi = 10;
    L(s).bag.herb = 1;
    const e = add(s, { id: o.id || 'l1', chain: 'plain', kind: o.kind || 'debt', who: o.who || 'shen', name: o.name || '沈三', amount: o.amount || 1, due: o.due || 35, scene: 'gate', note: o.note || '' });
    return { s, e };
  };
  // L1 转成情（债→情）
  {
    const { s, e } = base({ amount: 2 });
    eq('L1 债可转成情', life.ledgerOffers(s, e).turn && life.ledgerOffers(s, e).turn.label, '转成情');
    const r = life.ledgerAct(s, e.id, 'turn');
    eq('L1b 转成情后 kind=favor', `${r.ok}/${e.kind}`, 'true/favor');
    eq('L1c 转成情对象亲疏 +2', favorOf(s, 'shen'), 2);
    eq('L1d 转类不算清账', life.ledgerMood(s).done, 0);
    eq('L1e 账仍在账上', L(s).ledger.length, 1);
  }
  // L2 转成约（仇→约）
  {
    const { s, e } = base({ kind: 'grudge', who: 'baitang', name: '白棠', amount: 1 });
    const r = life.ledgerAct(s, e.id, 'turn');
    eq('L2 仇转成约', `${r.ok}/${e.kind}`, 'true/pact');
    eq('L2b 转成约对象亲疏 +1', favorOf(s, 'baitang'), 1);
  }
  // L3 情/约没有转类
  {
    const { s, e } = base({ kind: 'favor' });
    eq('L3 情没有转类', life.ledgerOffers(s, e).turn, null);
    eq('L3b 直接调 turn 被拒', life.ledgerAct(s, e.id, 'turn').ok, false);
  }
  // L4 链账不参与转
  {
    const s = fresh(30);
    const e = add(s, { id: 'lg_night_peiqi', chain: 'night', kind: 'favor', who: 'peiqi', name: '裴七', amount: 1, due: 40, scene: 'forest' });
    const off = life.ledgerOffers(s, e);
    eq('L4 链账无转类/转手', `${off.turn}/${off.transfer}`, 'null/null');
    eq('L4b 链账 turn 被拒', life.ledgerAct(s, e.id, 'turn').ok, false);
    eq('L4c 链账 transfer 被拒', life.ledgerAct(s, e.id, 'transfer').ok, false);
  }
  // L5 转给别人（债）
  {
    const { s, e } = base({ amount: 2 });
    met(s, 'qingwu', 40);
    eq('L5 债可转给青梧', life.ledgerOffers(s, e).transfer && life.ledgerOffers(s, e).transfer.label, '转给青梧');
    const r = life.ledgerAct(s, e.id, 'transfer');
    eq('L5b 转手成功', `${r.ok}/${e.who}/${e.name}`, 'true/qingwu/青梧');
    eq('L5c 接手人亲疏 +2', favorOf(s, 'qingwu'), 42);
    eq('L5d 转手不算清账', life.ledgerMood(s).done, 0);
  }
  // L5e 只有账主本人熟识时不能转
  {
    const s = fresh(30);
    met(s, 'shen', 40);
    const e = add(s, { id: 'l5e', chain: 'plain', kind: 'debt', who: 'shen', name: '沈三', amount: 1, due: 35, scene: 'gate' });
    eq('L5e 只有账主熟人时不转手', life.ledgerOffers(s, e).transfer, null);
    eq('L5f 无接手人直接调被拒', life.ledgerAct(s, e.id, 'transfer').ok, false);
  }
  // L6 转手只限债/情
  {
    const { s, e } = base({ kind: 'grudge', who: 'baitang', name: '白棠', amount: 1 });
    met(s, 'qingwu', 40);
    eq('L6 仇不能转手', life.ledgerOffers(s, e).transfer, null);
    eq('L6b 仇 transfer 被拒', life.ledgerAct(s, e.id, 'transfer').ok, false);
  }
  // L7 替还：亲疏 10 不算信得过
  {
    const { s, e } = base({ kind: 'grudge', who: 'baitang', name: '白棠', amount: 1 });
    met(s, 'qingwu', 10);
    eq('L7 亲疏 10 不算信得过', life.ledgerOffers(s, e).standin, null);
    eq('L7b 无代还人直接调被拒', life.ledgerAct(s, e.id, 'standin').ok, false);
  }
  // L8 替还：自己没钱也能托人赔礼
  {
    const { s, e } = base({ kind: 'grudge', who: 'baitang', name: '白棠', amount: 2 });
    L(s).lingshi = 0;
    met(s, 'qingwu', 40);
    eq('L8 自己没钱了结置灰', life.ledgerOffers(s, e).settle.ok, false);
    eq('L8b 替还可点', life.ledgerOffers(s, e).standin.ok, true);
    const r = life.ledgerAct(s, e.id, 'standin');
    eq('L8c 替还成功且账清', `${r.ok}/${L(s).ledger.length}`, 'true/0');
    eq('L8d 对方亲疏 +3', favorOf(s, 'baitang'), 3);
    eq('L8e 代还人亲疏 +4', favorOf(s, 'qingwu'), 44);
    eq('L8f 自己灵石不动', L(s).lingshi, 0);
    eq('L8g 替还算清账', life.ledgerMood(s).done, 1);
  }
  // L9 替还：债代收抽 2
  {
    const { s, e } = base({ kind: 'debt', amount: 3, due: 35 });
    met(s, 'qingwu', 40);
    L(s).lingshi = 10;
    const r = life.ledgerAct(s, e.id, 'standin');
    eq('L9 债替还收益 3−2=1', L(s).lingshi, 11);
    eq('L9b 代还人亲疏 +4', favorOf(s, 'qingwu'), 44);
    eq('L9c 成功', r.ok, true);
  }
  // L10 替还 / 以命抵 / 背业 的链账闸
  {
    const s = fresh(30);
    met(s, 'qingwu', 40);
    const e = add(s, { id: 'lg_night_peiqi', chain: 'night', kind: 'favor', who: 'peiqi', name: '裴七', amount: 1, due: 40, scene: 'forest' });
    const off = life.ledgerOffers(s, e);
    eq('L10 链账未露面 替还置灰', off.standin && off.standin.ok, false);
    eq('L10b 链账未露面 以命抵/背业置灰', `${off.life.ok}/${off.karma.ok}`, 'false/false');
    eq('L10c 链账 standin 被拒', life.ledgerAct(s, e.id, 'standin').ok, false);
    e.chainSeen = 25;
    eq('L10d 露面后替还可点', life.ledgerOffers(s, e).standin.ok, true);
  }
  // L11 以命抵
  {
    const { s, e } = base({ amount: 2 });
    eq('L11 以命抵价 = 2+amount', life.ledgerOffers(s, e).life.label, '以命抵（寿 −4 年）');
    const r = life.ledgerAct(s, e.id, 'life');
    eq('L11b 折寿 4 年', L(s).span, 76);
    eq('L11c 账两清', L(s).ledger.length, 0);
    eq('L11d 清账 +1% 问心', life.ledgerMood(s).delta, 0.01);
    eq('L11e 成功', r.ok, true);
  }
  // L12 余寿不够
  {
    const { s, e } = base({ amount: 2 });
    L(s).span = 34;
    eq('L12 余寿 4 年不够折 4 年', life.ledgerOffers(s, e).life.ok, false);
    eq('L12b 直接调被拒', life.ledgerAct(s, e.id, 'life').ok, false);
    eq('L12c 寿元不动', L(s).span, 34);
  }
  // L13 背业清账
  {
    const { s, e } = base({ amount: 1 });
    eq('L13 背业按钮', life.ledgerOffers(s, e).karma.label, '背业清账（业 +2）');
    const r = life.ledgerAct(s, e.id, 'karma');
    eq('L13b 业 +2', L(s).karma, 2);
    eq('L13c 账两清', L(s).ledger.length, 0);
    eq('L13d 成功', r.ok, true);
  }
  // L14 老档账缺新字段照常
  {
    const s = { life: { ...life.newLife(), year: 30, ledger: [{ id: 'lg_night_peiqi', chain: 'night', kind: 'favor', who: 'peiqi', name: '裴七', amount: 1, due: 40, scene: 'forest' }] } };
    const e = L(s).ledger[0];
    const off = life.ledgerOffers(s, e);
    eq('L14 老档拿得到新动作', !!(off.life && off.karma), true);
    eq('L14b 老档未露面 新动作置灰', off.life.ok, false);
    eq('L14c 老档原四动作不变', `${off.settle.ok}/${off.barter.ok}/${off.roll.ok}/${off.refuse.ok}`, 'false/false/true/true');
  }
  // L15 转手后的对象
  {
    const { s, e } = base({ kind: 'favor', who: 'baitang', name: '白棠', amount: 1 });
    met(s, 'qingwu', 40);
    life.ledgerAct(s, e.id, 'transfer');
    eq('L15 情转手后 who=青梧', e.who, 'qingwu');
    eq('L15b 转手不算清账', life.ledgerMood(s).done, 0);
  }
}

console.log(`\n===== ${passN} PASS / ${failN} FAIL =====`);
if (failN) {
  console.log(`失败用例：${failures.join('、')}`);
  process.exit(1);
}
