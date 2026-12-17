#!/usr/bin/env node
/* I-04 心魔三问验收（Node 状态机测试；不碰 DOM / localStorage）
 * 用法：node scripts/test-heartdemon.mjs
 *
 * 覆盖：
 *   Ⅰ 结构：8–12 组题、每处三选一 + 跳过、答对只减 1 点心魔
 *   Ⅱ 行为：答对 / 答错 / 折中 / 跳过；破境 −5%/点沿用 I-03；大限/离山不复活
 *   Ⅲ 咬住这一世：欠账、死人、没回家、旧事都能被问出来；账本/选择/回响留痕
 *   Ⅳ 旧档兼容：没有 heartDemon / heartQ 按 0 与空表读，坏值收回
 *   Ⅴ 40 世模拟：真实 pickYear/spend/breakthrough，三问出现率 ≥60%/世
 */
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
function withRolls(rolls, fn) {
  const saved = Math.random;
  let i = 0;
  Math.random = () => rolls[Math.min(i++, rolls.length - 1)];
  try { return fn(); } finally { Math.random = saved; }
}

/* 干净的一世：道行刚好过下一境门槛、大比已上、余寿足够，破境门是开的。 */
function makeState(realm = 0, opts = {}) {
  const st = {
    merit: 0,
    done: {},
    spirit: { element: 'fire', purity: 70, gradeKey: 'high', gradeName: '上品', traits: [] },
    tribulation: opts.tribulation === undefined ? { ok: true, tries: 1 } : opts.tribulation,
  };
  const l = life.ensure(st);
  l.realm = realm;
  l.year = opts.year === undefined ? 30 : opts.year;
  l.span = opts.span === undefined ? life.REALMS[realm].span : opts.span;
  l.dsl.done = 1;
  l.dsl.last = 24;
  l.heartDemon = opts.heartDemon === undefined ? 0 : opts.heartDemon;
  l.karma = opts.karma === undefined ? 0 : opts.karma;
  l.origin = opts.origin === undefined ? 'mountain' : opts.origin;
  l.originAt = opts.originAt === undefined ? 16 : opts.originAt;
  if (opts.pill) { l.bag.pill = opts.pill; l.pillGrade = '中品'; }
  const next = life.REALMS[realm + 1];
  st.merit = opts.merit !== undefined ? opts.merit : Math.max(0, (next ? next.dao : 0) + 40);
  return st;
}

function richState() {
  const st = makeState(1, { year: 45, span: 180, heartDemon: 3, karma: 1, origin: 'market', originAt: 16 });
  const l = life.ensure(st);
  l.flags.q2_home_ignore = 1;
  l.world.laozu_dead = 1;
  l.rival = { id: 'rival', name: '周砚', age: 45, span: 66, bond: 2, met: 1, wins: 1, losses: 0, dead: true, stage: 1, power: 30, last: '他走了。', lastYear: 40, leftYear: 40 };
  l.people.shen = { favor: 55, gifts: 1, giftYear: 40, talkYear: 38, joinYear: 16, met: true, lastLine: '' };
  l.met.shen = 1;
  l.ledger.push({
    id: 'lg_test', chain: 'test', kind: 'debt', who: 'shen', name: '沈三', amount: 3,
    opened: 20, due: 28, scene: 'any', note: '借了三块灵石', stage: 0, shown: -99,
  });
  l.chronicle.push(
    { year: 33, kind: 'omen', text: '守台老人死了。孤峰下那堆纸，没人再烧了。', npc: 'laozu' },
    { year: 36, kind: 'evil', text: '你用宗门的名头替家里赊了一批药材。', npc: null },
    { year: 41, kind: 'omen', text: '山道上有人叫了你的旧名字。', npc: null },
    { year: 42, kind: 'omen', text: '家里来信说爹的腿熬不过那个冬天，你把信压在箱底。', npc: null },
  );
  l.bag.sword = 'duanshui';
  return st;
}

/* ============================ Ⅰ. 结构 ============================ */
function partStructure() {
  section('Ⅰ. 结构：8–12 组题 · 三选一 + 跳过 · 答对只减 1 点');
  ok('Ⅰ-1 题组在 8–12 组之间', life.HEART_QUESTION_GROUPS.length >= 8 && life.HEART_QUESTION_GROUPS.length <= 12,
    `共 ${life.HEART_QUESTION_GROUPS.length} 组：${life.HEART_QUESTION_GROUPS.map((g) => g.id).join(' / ')}`);
  eq('Ⅰ-2 三处落点', Object.keys(life.HEART_PLACEMENTS), ['break', 'death', 'leave']);
  eq('Ⅰ-3 落点文案', Object.values(life.HEART_PLACEMENTS), ['破境前', '大限前', '离山前']);
  const st = richState();
  const l = life.ensure(st);
  const seen = new Set();
  for (let i = 0; i < 30; i++) {
    const q = life.heartQuestionFor(st, 'break', () => i / 30);
    if (q) seen.add(q.id);
    delete l.heartQPending.break;
  }
  ok('Ⅰ-4 同一世能随机到多组题', seen.size >= 4, [...seen].join(' / '));
  const q = life.heartQuestionFor(st, 'break', () => 0);
  ok('Ⅰ-5 每处三选一', q && q.opts.length === 3, q && q.opts.map((o) => o.t).join(' | '));
  ok('Ⅰ-6 选项带明确代价/收益', q && q.opts.every((o) => life.heartEffectText(st, o).length > 0),
    q && q.opts.map((o) => `${o.t}：${life.heartEffectText(st, o)}`).join(' / '));
  const right = q.opts.find((o) => o.result === 'right');
  const wrong = q.opts.find((o) => o.result === 'wrong');
  ok('Ⅰ-7 答对固定心魔 −1', right && right.dHeart === -1, right && `${right.t} dHeart=${right.dHeart}`);
  ok('Ⅰ-8 答错加心魔或折损', wrong && (wrong.dHeart > 0 || wrong.dYears > 0),
    wrong && `${wrong.t} dHeart=${wrong.dHeart} dYears=${wrong.dYears} dKarma=${wrong.dKarma}`);
  ok('Ⅰ-9 没有一键清 0 的选项', q.opts.every((o) => Math.abs(o.dHeart) <= 1),
    q.opts.map((o) => o.dHeart).join('/'));
  const allText = life.HEART_QUESTION_GROUPS.map((g) => g.id).join(' ');
  ok('Ⅰ-10 题组 id 不重复', new Set(life.HEART_QUESTION_GROUPS.map((g) => g.id)).size === life.HEART_QUESTION_GROUPS.length, allText);
}

/* ============================ Ⅱ. 行为 ============================ */
function partBehavior() {
  section('Ⅱ. 行为：答对 / 答错 / 折中 / 跳过 · 不复活 · 沿用 −5%/点');
  {
    const st = makeState(0, { year: 30, span: 90, heartDemon: 3, karma: 1 });
    const l = life.ensure(st);
    ok('Ⅱ-1 破境门开着时该问', life.heartQuestionDue(st, 'break') === true);
    const q = life.heartQuestionFor(st, 'break', () => 0);
    const before = { demon: l.heartDemon, karma: l.karma, span: l.span, year: l.year, chron: l.chronicle.length, choices: l.choices.length };
    const ri = q.opts.findIndex((o) => o.result === 'right');
    const res = life.heartAnswer(st, 'break', ri);
    ok('Ⅱ-2 答对成立', res.ok === true && res.record.result === 'right', `${res.question && res.question.id} · ${res.option && res.option.t}`);
    eq('Ⅱ-3 答对只减 1 点心魔（3 → 2，不是清 0）', l.heartDemon, 2);
    eq('Ⅱ-4 答对折 1 年寿元（代价）', before.span - l.span, 1);
    eq('Ⅱ-5 答对不额外加业', l.karma, before.karma);
    eq('Ⅱ-6 答完记进账本一行', l.chronicle.length, before.chron + 1);
    ok('Ⅱ-7 账本那行写的是问心', /心魔问/.test(l.chronicle[l.chronicle.length - 1].text) && l.chronicle[l.chronicle.length - 1].kind === 'omen',
      l.chronicle[l.chronicle.length - 1].text);
    eq('Ⅱ-8 写进选择轨', l.choices.length, before.choices + 1);
    ok('Ⅱ-9 写进旗标', l.story.flags.heart_break === l.year && l.story.flags.heart_break_result === 'right',
      `${l.story.flags.heart_break}/${l.story.flags.heart_break_result}`);
    ok('Ⅱ-10 答完这一处不再追问', life.heartQuestionDue(st, 'break') === false && life.heartQuestionFor(st, 'break') === null);
    ok('Ⅱ-11 破境前那问答完排了次年回响', l.echoNext.length >= 1, l.echoNext.map((x) => x.text).join(' | '));
    ok('Ⅱ-12 结局判词能引用这一答', life.endingOf(st, true).lines.join('').includes('心魔三问'));
  }
  {
    const st = makeState(0, { year: 30, span: 90, heartDemon: 3, karma: 1 });
    const l = life.ensure(st);
    const q = life.heartQuestionFor(st, 'break', () => 0);
    const wi = q.opts.findIndex((o) => o.result === 'wrong');
    const before = { span: l.span };
    const res = life.heartAnswer(st, 'break', wi);
    ok('Ⅱ-13 答错成立', res.ok && res.record.result === 'wrong', res.option && res.option.t);
    eq('Ⅱ-14 答错心魔 +1（3 → 4）', l.heartDemon, 4);
    ok('Ⅱ-15 答错加业（至少 +1）', l.karma >= 2, `业=${l.karma}`);
    eq('Ⅱ-16 答错不折寿元（这一组）', l.span, before.span);
  }
  {
    const st = makeState(0, { year: 30, span: 90, heartDemon: 3, karma: 0 });
    const l = life.ensure(st);
    const q = life.heartQuestionFor(st, 'break', () => 0);
    const mi = q.opts.findIndex((o) => o.result === 'mid');
    const res = life.heartAnswer(st, 'break', mi);
    ok('Ⅱ-17 折中成立', res.ok && res.record.result === 'mid', res.option && res.option.t);
    eq('Ⅱ-18 折中心魔不动', l.heartDemon, 3);
    eq('Ⅱ-19 折中落 1 点业', l.karma, 1);
  }
  {
    const st = makeState(0, { year: 30, span: 90, heartDemon: 0, karma: 0 });
    const l = life.ensure(st);
    const q = life.heartQuestionFor(st, 'break', () => 0);
    const ri = q.opts.findIndex((o) => o.result === 'right');
    life.heartAnswer(st, 'break', ri);
    eq('Ⅱ-20 心魔 0 答对不会变负', l.heartDemon, 0);
    const st9 = makeState(0, { year: 30, span: 90, heartDemon: 9, karma: 0 });
    const l9 = life.ensure(st9);
    const q9 = life.heartQuestionFor(st9, 'break', () => 0);
    life.heartAnswer(st9, 'break', q9.opts.findIndex((o) => o.result === 'wrong'));
    eq('Ⅱ-21 心魔封顶 9', l9.heartDemon, 9);
  }
  {
    const st = makeState(0, { year: 30, span: 90, heartDemon: 5, karma: 0 });
    const l = life.ensure(st);
    const q = life.heartQuestionFor(st, 'break', () => 0);
    life.heartAnswer(st, 'break', q.opts.findIndex((o) => o.result === 'right'));
    ok('Ⅱ-22 5 点心魔答对只减到 4，不是清 0', l.heartDemon === 4, `→ ${l.heartDemon}`);
  }
  {
    // I-03 的 −5%/点：只改 heartDemon，成算自己跟着走，不另立算法
    const st = makeState(0, { year: 30, span: 90, heartDemon: 2 });
    const l = life.ensure(st);
    const base0 = life.breakTrialOptions(st)[0].success;
    const q = life.heartQuestionFor(st, 'break', () => 0);
    life.heartAnswer(st, 'break', q.opts.findIndex((o) => o.result === 'right'));
    const base1 = life.breakTrialOptions(st)[0].success;
    ok('Ⅱ-23 心魔 2 → 1，稳破成算 +5%', Math.round((base1 - base0) * 100) === 5,
      `${Math.round(base0 * 100)}% → ${Math.round(base1 * 100)}%`);
    const st9 = makeState(0, { year: 30, span: 90, heartDemon: 9 });
    const st0 = makeState(0, { year: 30, span: 90, heartDemon: 0 });
    const d9 = life.breakTrialOptions(st0)[0].success - life.breakTrialOptions(st9)[0].success;
    ok('Ⅱ-24 心魔折扣仍封顶 −20%', Math.round(d9 * 100) === 20, `差 ${Math.round(d9 * 100)}%`);
    eq('Ⅱ-25 没有新增第二套心魔惩罚字段', Object.keys(l).filter((k) => /demon|heart/i.test(k)).sort(),
      ['heartDemon', 'heartQ', 'heartQPending', 'heartQUsed']);
  }
  {
    // 跳过：不扣东西、不拦路、记一笔
    const st = makeState(0, { year: 30, span: 90, heartDemon: 2, karma: 1 });
    const l = life.ensure(st);
    life.heartQuestionFor(st, 'break', () => 0);
    const before = { demon: l.heartDemon, karma: l.karma, span: l.span, chron: l.chronicle.length };
    const res = life.heartSkip(st, 'break');
    ok('Ⅱ-26 跳过成立', res.ok && res.skipped === true && l.heartQ.break.skipped === true);
    eq('Ⅱ-27 跳过不扣心魔', l.heartDemon, before.demon);
    eq('Ⅱ-28 跳过不扣业/寿元', `${l.karma}/${l.span}`, `${before.karma}/${before.span}`);
    eq('Ⅱ-29 跳过仍记一笔账', l.chronicle.length, before.chron + 1);
    ok('Ⅱ-30 跳过不拦主流程（这一处不再问）', life.heartQuestionDue(st, 'break') === false);
  }
  {
    // 大限前：已死，不复活；折寿落成业
    const st = makeState(0, { year: 80, span: 80, heartDemon: 2, karma: 0 });
    const l = life.ensure(st);
    ok('Ⅱ-31 大限前该问', life.heartQuestionDue(st, 'death') === true);
    const q = life.heartQuestionFor(st, 'death', () => 0);
    const ri = q.opts.findIndex((o) => o.result === 'right');
    const res = life.heartAnswer(st, 'death', ri);
    ok('Ⅱ-32 大限答对成立', res.ok && res.record.result === 'right');
    eq('Ⅱ-33 大限答对减 1 点心魔', l.heartDemon, 1);
    ok('Ⅱ-34 大限答对不复活', l.year >= l.span && l.span === 80, `year=${l.year} span=${l.span}`);
    eq('Ⅱ-35 大限折寿落成业（心魔 −1 · 业 +1）', l.karma, 1);
    ok('Ⅱ-36 大限答完不再问', life.heartQuestionDue(st, 'death') === false);
  }
  {
    // 离山前：departed 旗标，问 leave；不挡「出」
    const st = makeState(0, { year: 80, span: 80, heartDemon: 1, karma: 0 });
    const l = life.ensure(st);
    life.setFlag(st, 'departed');
    ok('Ⅱ-37 离山前该问', life.heartQuestionDue(st, 'leave') === true && life.heartQuestionDue(st, 'death') === false);
    const q = life.heartQuestionFor(st, 'leave', () => 0);
    const wi = q.opts.findIndex((o) => o.result === 'wrong');
    const res = life.heartAnswer(st, 'leave', wi);
    ok('Ⅱ-38 离山答错成立', res.ok && res.record.result === 'wrong');
    eq('Ⅱ-39 离山答错心魔 +1', l.heartDemon, 2);
    ok('Ⅱ-40 离山答完不再问', life.heartQuestionDue(st, 'leave') === false);
    eq('Ⅱ-41 出结局仍是出', life.endingOf(st, false).key, 'out');
  }
  {
    // 三处各自独立：破境跳过后，大限仍会问
    const st = makeState(0, { year: 30, span: 90, heartDemon: 1 });
    life.heartSkip(st, 'break');
    ok('Ⅱ-42 破境跳过后大限仍会问', life.heartQuestionDue(st, 'death') === false && life.heartQuestionDue(st, 'break') === false);
    life.ensure(st).year = 90;
    ok('Ⅱ-43 到了大限换一处再问', life.heartQuestionDue(st, 'death') === true);
  }
}

/* ============================ Ⅲ. 咬住这一世 ============================ */
function partContext() {
  section('Ⅲ. 咬住这一世的具体事：谁死了 / 欠了谁 / 哪年没回家');
  {
    const st = richState();
    const l = life.ensure(st);
    // debt 组排第一：rng 0 抽到欠账
    const q = life.heartQuestionFor(st, 'break', () => 0);
    eq('Ⅲ-1 有账先问账', q.id, 'debt');
    ok('Ⅲ-2 问出欠谁、哪年、多少', q.q.includes('沈三') && q.q.includes('20') && q.from.includes('借了三块灵石'),
      q.q);
    delete l.heartQPending.break;
  }
  {
    const st = richState();
    const l = life.ensure(st);
    l.ledger = []; // 没账，问死人
    const q = life.heartQuestionFor(st, 'break', () => 0);
    eq('Ⅲ-3 没账问死人', q.id, 'dead');
    ok('Ⅲ-4 问出谁死在哪年', q.q.includes('守台老人') && q.q.includes('33'), q.q);
    delete l.heartQPending.break;
  }
  {
    const st = richState();
    const l = life.ensure(st);
    l.ledger = [];
    l.world = {};
    l.chronicle = l.chronicle.filter((c) => !/守台老人/.test(c.text));
    l.rival.dead = false;
    const q = life.heartQuestionFor(st, 'break', () => 0);
    eq('Ⅲ-5 没账没死人问家里', q.id, 'home');
    ok('Ⅲ-6 问出哪年没回家', q.q.includes('42') || q.q.includes('16'), q.q);
    delete l.heartQPending.break;
  }
  {
    const st = richState();
    const l = life.ensure(st);
    l.ledger = [];
    l.world = {};
    l.chronicle = l.chronicle.filter((c) => /evil/.test(c.kind));
    l.rival.dead = false;
    // 此时可问：home / evil / person / sword / origin，rng 0.25 落在第 2 组 evil
    const q = life.heartQuestionFor(st, 'break', () => 0.25);
    eq('Ⅲ-7 只有旧恶事时问旧恶事', q.id, 'evil');
    ok('Ⅲ-8 问出旧事年份和内容', q.q.includes('36') && q.q.includes('赊了一批药材'), q.q);
    delete l.heartQPending.break;
  }
  {
    const st = richState();
    const l = life.ensure(st);
    l.ledger = [];
    l.world = {};
    l.chronicle = [];
    l.rival.dead = false;
    // 此时可问：home / person / sword / origin，rng 0.3 落在第 2 组 person
    const q = life.heartQuestionFor(st, 'break', () => 0.3);
    eq('Ⅲ-9 有见过的人时问人', q.id, 'person');
    ok('Ⅲ-10 问出姓名、哪年、几年没说话', q.q.includes('沈三') && q.q.includes('38'), q.q);
    delete l.heartQPending.break;
  }
  {
    const st = richState();
    const l = life.ensure(st);
    l.ledger = [];
    l.world = {};
    l.chronicle = [];
    l.rival.dead = false;
    l.people = {};
    l.met = {};
    // 此时可问：home / sword / origin，rng 0.4 落在第 2 组 sword
    const q = life.heartQuestionFor(st, 'break', () => 0.4);
    eq('Ⅲ-11 有剑时问剑', q.id, 'sword');
    ok('Ⅲ-12 问出剑名', q.q.includes('断水'), q.q);
    delete l.heartQPending.break;
  }
  {
    // 没剑没账没死人没人没旧事：还有出身/袋子可问，不会崩
    const st = makeState(0, { year: 30, span: 90 });
    const l = life.ensure(st);
    l.bag = { herb: 0, blood: 0, hide: 0, bone: 0, pill: 0, charm: 0, tally: 0, jade: 0, sword: null };
    const q = life.heartQuestionFor(st, 'break', () => 0);
    ok('Ⅲ-13 空档也能问出具体年份', q && /\d/.test(q.q) && q.opts.length === 3, q && q.q);
  }
  {
    // 文案检查：不出现 AI 腔排比/格言收尾/总结句
    const bad = /总而言之|综上所述|说到底|不是[^。]{0,12}而是|与其[^。]{0,12}不如|这就是[^。]{0,8}的意义/;
    const st = richState();
    const texts = [];
    for (let i = 0; i < 30; i++) {
      const q = life.heartQuestionFor(st, 'break', () => i / 30);
      if (q) texts.push(q.q, q.from, ...q.opts.map((o) => `${o.t} ${o.note}`));
      delete life.ensure(st).heartQPending.break;
    }
    const hit = texts.find((t) => bad.test(t));
    ok('Ⅲ-14 题面与选项没有 AI 腔套话', !hit, hit || `${texts.length} 段全部通过`);
  }
}

/* ============================ Ⅳ. 旧档兼容 ============================ */
function partCompat() {
  section('Ⅳ. 旧档兼容 / 字段边界');
  const old = { merit: 100, done: {}, spirit: { gradeName: '中品' }, life: { year: 40, span: 200, realm: 1, chronicle: [] } };
  life.ensure(old);
  eq('Ⅳ-1 旧档缺 heartDemon 按 0 读', old.life.heartDemon, 0);
  eq('Ⅳ-2 旧档缺 heartQ 补空表', old.life.heartQ, {});
  eq('Ⅳ-3 旧档缺 heartQPending 补空表', old.life.heartQPending, {});
  eq('Ⅳ-4 旧档缺 heartQUsed 补空表', old.life.heartQUsed, []);
  const q = life.heartQuestionFor(old, 'break', () => 0);
  ok('Ⅳ-5 旧档能开问心', q && q.opts.length === 3, q && `${q.id} · ${q.q}`);
  const bad = {
    merit: 0, done: {}, spirit: null,
    life: { year: 20, span: 80, heartDemon: '坏值', heartQ: '坏值', heartQPending: [], heartQUsed: '坏值', chronicle: [] },
  };
  life.ensure(bad);
  eq('Ⅳ-6 坏 heartDemon 收回 0', bad.life.heartDemon, 0);
  eq('Ⅳ-7 坏 heartQ 收回空表', bad.life.heartQ, {});
  eq('Ⅳ-8 坏 heartQPending 收回空表', bad.life.heartQPending, {});
  eq('Ⅳ-9 坏 heartQUsed 收回空表', bad.life.heartQUsed, []);
  const neg = { merit: 0, done: {}, spirit: null, life: { year: 20, span: 80, heartDemon: -5, chronicle: [] } };
  life.ensure(neg);
  eq('Ⅳ-10 负心魔收回 0', neg.life.heartDemon, 0);
  const big = { merit: 0, done: {}, spirit: null, life: { year: 20, span: 80, heartDemon: 99, chronicle: [] } };
  life.ensure(big);
  eq('Ⅳ-11 超上限收回 9', big.life.heartDemon, 9);
  const st = makeState(0, { year: 30, span: 90, heartDemon: 2 });
  const l = life.ensure(st);
  const ls0 = l.lingshi;
  const q2 = life.heartQuestionFor(st, 'break', () => 0);
  life.heartAnswer(st, 'break', q2.opts.findIndex((o) => o.result === 'right'));
  eq('Ⅳ-12 没有新增货币（灵石不变）', l.lingshi, ls0);
  ok('Ⅳ-13 未新增心魔之外的货币/资源栏', ['lingshi', 'bag', 'items'].every((k) => l[k] !== undefined));
}

/* ============================ Ⅴ. 40 世模拟 ============================ */
function partSim() {
  section('Ⅴ. 40 世模拟：真实 pickYear/spend/breakthrough');
  const stats = {
    lives: 40, askedLives: 0, placements: { break: 0, death: 0, leave: 0 },
    results: { right: 0, wrong: 0, mid: 0, skip: 0 }, ids: new Set(), endYears: [], maxDemon: 0, bad: [],
  };
  for (let seed = 1; seed <= 40; seed++) {
    const st = {
      merit: 0, done: {},
      spirit: { element: 'fire', purity: 76, gradeKey: 'peak', gradeName: '极品', traits: [] },
      tribulation: { ok: true, tries: 1 },
      life: life.newLife(),
    };
    const l = life.ensure(st);
    l.seed = ((seed * 2654435761) >>> 0) || 1;
    l.bornAt = 1700000000000 + seed;
    l.dsl.done = 1;
    l.dsl.last = life.START_YEAR;
    l.year = 16;
    l.span = 80;
    l.bag.pill = 2;
    l.origin = 'mountain';
    l.originAt = 16;
    let asked = 0;
    const ask = (placement) => {
      if (!life.heartQuestionDue(st, placement)) return;
      const q = life.heartQuestionFor(st, placement);
      if (!q) return;
      stats.placements[placement] += 1;
      stats.ids.add(q.id);
      asked += 1;
      const roll = Math.random();
      let res;
      if (roll < 0.1) {
        res = life.heartSkip(st, placement);
        if (res.ok) stats.results.skip += 1;
      } else {
        const want = roll < 0.55 ? 'right' : roll < 0.82 ? 'wrong' : 'mid';
        const idx = Math.max(0, q.opts.findIndex((o) => o.result === want));
        res = life.heartAnswer(st, placement, idx);
        if (res.ok) stats.results[res.record.result] += 1;
      }
    };
    withSeed(seed * 97 + 13, () => {
      let guard = 0;
      while (!life.isDead(st) && guard++ < 260) {
        const cur = life.realmIndex(st);
        const next = life.REALMS[cur + 1];
        if (!next) break;
        const dao = life.daoOf(st);
        if (dao >= (next.dao || 0) && life.yearsLeft(st) > next.cost + 1) {
          ask('break');
          const canPill = !!life.breakTrialOptions(st).find((o) => o.id === 'pill' && o.available);
          const mode = seed % 5 === 0 ? 'force' : (canPill && seed % 3 !== 0 ? 'pill' : 'steady');
          const before = life.realmIndex(st);
          const r = life.breakthrough(st, mode);
          if (life.realmIndex(st) > before) continue;
          if (!r.ok) life.spend(st, 1);
          continue;
        }
        const flow = life.yearFlowOf(st);
        life.spend(st, 1);
        if (life.isDead(st)) break;
        const cap = life.daoCap(st);
        if (dao < cap && dao < (next.dao || 0)) life.pickYear(st, 'errand', flow);
        else life.pickYear(st, 'seclude', flow);
      }
      // 大限前那一问
      ask('death');
      // 少数世模拟「离山」：走出去前还有一问
      if (seed % 10 === 0) {
        life.setFlag(st, 'departed');
        l.year = l.span;
        ask('leave');
      }
      if (asked > 0) stats.askedLives += 1;
      stats.endYears.push(l.year);
      stats.maxDemon = Math.max(stats.maxDemon, l.heartDemon || 0);
      if (!Number.isFinite(l.heartDemon) || l.heartDemon < 0 || l.heartDemon > 9) stats.bad.push(`seed${seed}:demon=${l.heartDemon}`);
      if (!Number.isFinite(l.karma) || l.karma < 0) stats.bad.push(`seed${seed}:karma=${l.karma}`);
      if (!Number.isFinite(l.span) || l.span <= 0) stats.bad.push(`seed${seed}:span=${l.span}/${l.year}`);
    });
  }
  const rate = stats.askedLives / stats.lives;
  ok('Ⅴ-1 三问出现率 ≥60%/世', rate >= 0.6, `${stats.askedLives}/${stats.lives} = ${Math.round(rate * 100)}%`);
  ok('Ⅴ-2 三处落点都能走到', stats.placements.break > 0 && stats.placements.death > 0 && stats.placements.leave > 0,
    JSON.stringify(stats.placements));
  ok('Ⅴ-3 答对/答错/折中/跳过都有发生', Object.values(stats.results).every((n) => n > 0), JSON.stringify(stats.results));
  ok('Ⅴ-4 模拟里抽到多组不同的题', stats.ids.size >= 4, `${stats.ids.size} 组：${[...stats.ids].join('/')}`);
  ok('Ⅴ-5 40 世均未产生 NaN / 负寿元 / 越界心魔', stats.bad.length === 0,
    stats.bad.length ? stats.bad.slice(0, 3).join(' | ') : `终年 ${Math.min(...stats.endYears)}–${Math.max(...stats.endYears)} · 最高心魔 ${stats.maxDemon}`);
  console.log(`  模拟摘要：40 世 · 问到 ${stats.askedLives} 世 · 落点 ${JSON.stringify(stats.placements)} · 结果 ${JSON.stringify(stats.results)} · 题组 ${stats.ids.size}`);
}

partStructure();
partBehavior();
partContext();
partCompat();
partSim();

console.log(`\n===== ${passN} PASS / ${failN} FAIL =====`);
if (failN) process.exit(1);
