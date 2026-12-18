#!/usr/bin/env node
/* 灵墟 · G-05 命格专项验收
 * 用法：node scripts/test-fates.mjs
 * 覆盖：命格种类与一优一缺 / 开局三选一与推荐 / 刷新与传承点解锁（K-09） /
 *       旧档默认无命格 / 事件权重与同卡不同抉择 / 斗法 / 丹道 / 后山寻物 /
 *       账本 / 结局可达 / 遗泽往返 / 14 命格整世模拟无异常。
 * 只 import src 模块，不碰 DOM；localStorage 用内存桩。
 */
import * as life from '../src/life.js';
import * as alchemy from '../src/alchemy.js';
import * as explore from '../src/shijing/explore.js';
import { RECIPES, RECIPE_BY_ID } from '../src/data_recipes.js';
import { RELIC_KEY } from '../src/save-keys.js';

/* ------------------------------- 内存 localStorage ------------------------------- */
class MemStorage {
  constructor() { this.map = new Map(); }
  getItem(k) { return this.map.has(k) ? this.map.get(k) : null; }
  setItem(k, v) { this.map.set(String(k), String(v)); }
  removeItem(k) { this.map.delete(k); }
  clear() { this.map.clear(); }
}
const store = new MemStorage();
globalThis.localStorage = store;

/* ------------------------------- 断言记账 ------------------------------- */
let passN = 0;
let failN = 0;
const fails = [];
function ok(name, cond, detail) {
  if (cond) {
    passN += 1;
    console.log(`PASS ${name}${detail === undefined ? '' : ` · ${detail}`}`);
  } else {
    failN += 1;
    fails.push(name);
    console.log(`FAIL ${name}${detail === undefined ? '' : ` · ${detail}`}`);
  }
}
function eq(name, got, want) {
  const same = Object.is(got, want) || JSON.stringify(got) === JSON.stringify(want);
  ok(name, same, same ? `got=${fmt(got)}` : `got=${fmt(got)} want=${fmt(want)}`);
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

/* ------------------------------- 状态工具 ------------------------------- */
function mkSpirit() {
  return {
    element: 'fire', elementName: '火', subElement: 'earth', subElementName: '土',
    purity: 60, gradeKey: 'high', gradeName: '上品', gradeHp: 124,
    traits: [], roots: { metal: 8, wood: 12, water: 10, fire: 58, earth: 12 },
  };
}
function mkState(opts = {}) {
  const st = {
    merit: 0, done: {}, spirit: opts.spirit === null ? null : mkSpirit(),
    life: life.newLife(),
  };
  life.ensure(st);
  const l = st.life;
  l.seed = opts.seed || 12345;
  l.bornAt = 1700000000000 + (opts.seed || 1);
  if (opts.year) l.year = opts.year;
  return st;
}
function pick(id, mutate) {
  const st = mkState();
  if (mutate) mutate(st);
  const l = st.life;
  if (life.FATES[id] && life.FATES[id].tier === 'rare') l.fateUnlocked[id] = 1;
  const r = life.fates.chooseFate(st, id, { force: true });
  if (!r.ok) throw new Error(`choose ${id} failed: ${r.why}`);
  life.fates.sync(st);
  return st;
}
const card = (id, title, body = '', extra = {}) => ({
  id, title, body, opts: [{ t: '看看', res: '你看了看。', fx: () => {} }], ...extra,
});

/* ============================ Ⅰ. 数据层 ============================ */
section('Ⅰ. 命格数据');
ok('Ⅰ-1 命格数 ≥12（14 个）', life.FATE_ORDER.length >= 12, `got=${life.FATE_ORDER.length} · ${life.FATE_ORDER.join('/')}`);
ok('Ⅰ-2 id 与 FATES 键一一对应且无重名', life.FATE_ORDER.every((id) => life.FATES[id] && life.FATES[id].id === id)
  && new Set(life.FATE_ORDER.map((id) => life.FATES[id].name)).size === life.FATE_ORDER.length);
ok('Ⅰ-3 每个命格都有一优一缺（标题与文案不为空且不同）', life.FATE_ORDER.every((id) => {
  const f = life.FATES[id];
  return f.good && f.bad && f.good.title && f.good.text && f.bad.title && f.bad.text && f.good.title !== f.bad.title;
}));
ok('Ⅰ-4 每个命格都有真实机制（bias / start / mods / combat / trait 至少两项）', life.FATE_ORDER.every((id) => {
  const f = life.FATES[id];
  return [f.bias, f.start, f.mods, f.combat, f.trait].filter((x) => x && Object.keys(x).length).length >= 2;
}));
ok('Ⅰ-5 首世推荐存在且是常命', life.FATE_RECOMMEND && life.FATES[life.FATE_RECOMMEND]
  && life.FATES[life.FATE_RECOMMEND].tier === 'common', life.FATE_RECOMMEND);
const rares = life.FATE_ORDER.filter((id) => life.FATES[id].tier === 'rare');
ok('Ⅰ-6 有传承命格（多周目解锁）', rares.length >= 1, rares.join('/'));
ok('Ⅰ-7 每个命格都有结局落款', life.FATE_ORDER.every((id) => !!life.FATES[id].endingLine));

/* ============================ Ⅱ. 老档默认 ============================ */
section('Ⅱ. 老档兼容与无命格 no-op');
const old = { life: { year: 30, span: 80, wu: 0, lingshi: 0, bag: { herb: 3 }, ledger: [], ledgerDone: {}, ledgerLost: {}, chronicle: [], people: {}, npc: {}, party: { ids: [] } } };
life.ensure(old);
ok('Ⅱ-1 老档没有命格字段 → fateCard=null，不追认', old.life.fateCard === null && old.life.fateOffers.length === 0, old.life.fateCard);
ok('Ⅱ-2 老档无命格时 fates.sync 是 no-op', life.fates.sync(old) === false);
const bad = mkState();
bad.life.fateCard = 'not_a_fate';
bad.life.fateOffers = ['jiangu', 'bogus', 42];
bad.life.fateSeen = 'oops';
bad.life.fateUnlocked = [];
bad.life.fateBank = 'NaN';
bad.life.fateActs = null;
life.ensure(bad);
ok('Ⅱ-3 坏档坏值被收回', bad.life.fateCard === null && bad.life.fateSeen && typeof bad.life.fateSeen === 'object'
  && bad.life.fateOffers.length === 1 && bad.life.fateOffers[0] === 'jiangu'
  && bad.life.fateUnlocked && typeof bad.life.fateUnlocked === 'object' && bad.life.fateBank === 0, bad.life.fateOffers.join(','));

const baseA = mkState(); const baseB = mkState();
baseA.life.fateCard = null; baseB.life.fateCard = null;
const f1 = life.addFavor(baseA, 'shen', 6);
const f2 = life.addFavor(baseB, 'shen', 6);
const l1 = life.addLingshi(baseA, 10);
const l2 = life.addLingshi(baseB, 10);
const m1 = life.gainMerit(baseA, 10);
const m2 = life.gainMerit(baseB, 10);
ok('Ⅱ-4 无命格：亲疏 / 灵石 / 道行与原版一致', f1 === f2 && l1 === l2 && m1 === m2, `${f1}/${l1}/${m1}`);

/* ============================ Ⅲ. 三选一 / 刷新 / 解锁 ============================ */
section('Ⅲ. 开局三选一、刷新、传承点与解锁');
const s1 = mkState();
const r1 = withSeed(101, () => life.fates.rollFates(s1));
ok('Ⅲ-1 第一世摇三张，含推荐「福缘深厚」且不重复', r1.ok && r1.firstLife && r1.offers.length === 3
  && new Set(r1.offers).size === 3 && r1.offers.includes(life.FATE_RECOMMEND), r1.offers.join('/'));
const notOffered = life.FATE_ORDER.find((id) => !s1.life.fateOffers.includes(id) && life.FATES[id].tier === 'common');
const badPick = life.fates.chooseFate(s1, notOffered);
ok('Ⅲ-2 只能从三张里选（不在候选里被拦）', !badPick.ok, badPick.why);
const chooseOk = life.fates.chooseFate(s1, life.FATE_RECOMMEND);
ok('Ⅲ-3 定下命格：写入 fateCard / 见过 1 次 / 第二次拦', chooseOk.ok && s1.life.fateCard === life.FATE_RECOMMEND
  && s1.life.fateSeen[life.FATE_RECOMMEND] === 1 && !life.fates.chooseFate(s1, 'jiangu').ok, s1.life.fateCard);

const sSkip = mkState();
const rSkip = withSeed(202, () => life.fates.rollFates(sSkip));
life.fates.skipFate(sSkip);
ok('Ⅲ-4 先不选（不强制）：标记跳过，仍可从三张里后补', sSkip.life.fateCardSkipped === true
  && life.fates.summary(sSkip).skipped === true && life.fates.chooseFate(sSkip, rSkip.offers[1]).ok, sSkip.life.fateCard);

const sReroll = mkState();
withSeed(303, () => life.fates.rollFates(sReroll));
const rr0 = life.fates.rollFates(sReroll, { reroll: true });
ok('Ⅲ-5 无传承点时不能刷新', !rr0.ok, rr0.why);
sReroll.life.fateBank = 1; sReroll.life.fateBaseBank = 1;
const rr1 = withSeed(404, () => life.fates.rollFates(sReroll, { reroll: true }));
ok('Ⅲ-6 有传承点：刷新扣 1 点并重出三张', rr1.ok && sReroll.life.fateBank === 0 && sReroll.life.fateSpent === 1
  && rr1.offers.length === 3 && new Set(rr1.offers).size === 3, `${rr1.offers.join('/')} bank=${sReroll.life.fateBank}`);

const sUnlock = mkState();
sUnlock.life.fateBank = 1; sUnlock.life.fateBaseBank = 1;
const u1 = life.fates.unlockFate(sUnlock, 'wuzi');
ok('Ⅲ-7 用 1 点传承点解锁传承命格', u1.ok && sUnlock.life.fateUnlocked.wuzi === 1 && sUnlock.life.fateBank === 0
  && sUnlock.life.fateSpent === 1, `bank=${sUnlock.life.fateBank}`);
const u2 = life.fates.chooseFate(sUnlock, 'wuzi', { force: true });
ok('Ⅲ-8 解锁后的传承命格可被选中并生效', u2.ok && sUnlock.life.fateCard === 'wuzi' && sUnlock.life.span === 76, `span=${sUnlock.life.span}`);
const sLocked = mkState();
const ul0 = life.fates.chooseFate(sLocked, 'wuzi', { force: true });
ok('Ⅲ-9 未解锁的传承命格即使 force 也不能选', !ul0.ok, ul0.why);

/* ============================ Ⅳ. 14 命格开局与规则 ============================ */
section('Ⅳ. 14 命格开局差异（属性 / 规则钩子）');
const jg = pick('jiangu');
ok('Ⅳ-1 剑骨：寿元 -2、剑意 +2、得 jiangu 天赋', jg.life.span === 78 && jg.life.swordIntent === 2
  && jg.spirit.traits.some((t) => t.id === 'jiangu' && t.fate === 'jiangu'));
ok('Ⅳ-2 剑骨：丹药续命打七五折', life.fates.pillSpanMul(jg) === 0.75);
const yr = pick('yaoren');
ok('Ⅳ-3 药人之体：起手药 +3、得丹心类天赋（自定义名）', yr.life.bag.herb === 6
  && yr.spirit.traits.some((t) => t.id === 'danxin' && t.name === '药人之体'));
const ts = pick('tiansha');
ts.life.people.shen = { favor: 0 };
const tsFav = life.addFavor(ts, 'shen', 6);
ok('Ⅳ-4 天煞孤星：+6 亲疏只到 +4（六五折）', tsFav === 4, tsFav);
ts.life.year = 20;
const tsMeritSolo = life.gainMerit(ts, 10);
ts.life.party.ids = ['shen'];
const tsMeritParty = life.gainMerit(ts, 10);
ok('Ⅳ-4c 天煞孤星：独行道行高于同行', tsMeritSolo > tsMeritParty, `${tsMeritSolo} vs ${tsMeritParty}`);
const fy = pick('fuyuan');
ok('Ⅳ-5 福缘深厚：起手灵石 +8、渡劫 +6%', fy.life.lingshi === 8 && Math.abs(life.fates.tribAdd(fy) - 0.06) < 1e-9);
const sc = pick('shoucai');
const scGain = life.addLingshi(sc, 10);
ok('Ⅳ-6 守财奴：起手 12 灵石、进项 +40%', sc.life.lingshi === 12 + 14 && scGain === 14, `${sc.life.lingshi}/${scGain}`);
const cj = pick('canjuan');
ok('Ⅳ-7 残卷命格：悟 +2、寿元 -5、门后命簿门槛 0.25', cj.life.wu === 2 && cj.life.span === 75 && life.gateCodexRatio(cj) === 0.25);
const zh = pick('zaohui');
zh.life.year = 20; const zhEarly = life.gainMerit(zh, 10);
zh.life.year = 45; const zhLate = life.gainMerit(zh, 10);
ok('Ⅳ-8 早慧：早段道行 +15%、晚段 -10%', zhEarly === 12 && zhLate === 9, `${zhEarly}/${zhLate}`);
const wc = pick('wancheng');
wc.life.year = 20; const wcEarly = life.gainMerit(wc, 10);
wc.life.year = 45; const wcLate = life.gainMerit(wc, 10);
ok('Ⅳ-9 晚成：寿元 +8、早段 -15%、晚段 +20%', wc.life.span === 88 && wcEarly === 9 && wcLate === 12, `${wcEarly}/${wcLate}`);
const qz = pick('qingzhong');
qz.life.people.shen = { favor: 0 };
const qzFav = life.addFavor(qz, 'shen', 5);
qz.life.people.shen.favor = 86;
ok('Ⅳ-10 情种：亲疏 +40%、可由生死之交续「传」', qzFav === 7 && !!life.fates.heirViaSworn(qz), `favor+${qzFav}`);
const dx = pick('danxin');
ok('Ⅳ-11 丹心：丹心天赋 + 服丹衰减减半', dx.spirit.traits.some((t) => t.id === 'danxin')
  && life.fates.pillDiminishHalf(dx) && life.fates.pillDiminishHalf(dx));
const jh = pick('jianghu');
ok('Ⅳ-12 江湖客：灵石 +10、历练省 1 年、得神识天赋、道行 -10%', jh.life.lingshi === 10
  && jh.life.expSave === 1 && jh.spirit.traits.some((t) => t.id === 'shenshi') && life.fates.meritMul(jh) === 0.9);
const kx = pick('kuxiu');
ok('Ⅳ-13 苦修者：闭关/静修 +25%、亲疏 -30%', life.fates.secludeMul(kx) === 1.25 && life.fates.favorMul(kx) === 0.7);
const wz = pick('wuzi');
ok('Ⅳ-14 无字命：寿元 -4、亲疏 -40%、传不可达、门后门槛 0.3', wz.life.span === 76
  && life.fates.favorMul(wz) === 0.6 && life.fates.heirAllowed(wz) === false && life.gateCodexRatio(wz) === 0.3);
const cy = pick('chengye');
ok('Ⅳ-15 承业：开局自带前世旧账、清账 +2 道行', cy.life.ledger.some((e) => e.id === 'fate_old_debt')
  && life.fates.settleMerit(cy) === 2 && life.fates.moodUpMul(cy) === 1.5);

/* ============================ Ⅴ. 事件权重与同卡不同抉择 ============================ */
section('Ⅴ. 事件权重与「同一张卡不同命格不同选择」');
const swordCard = card('o_test_sword', '剑冢试剑', '剑意与拔剑', { scenes: ['sword'] });
const alchCard = card('o_test_alch', '丹炉边的药圃', '炼丹采药', { scenes: ['alchemy'] });
const socialCard = card('o_test_social', '同门夜话', '同门与朋友', { scenes: ['plaza'] });
const grudgeCard = card('o_test_grudge', '仇家上门', '旧仇寻上门来', { scenes: ['map'] });
ok('Ⅴ-1 权重：剑骨更常遇剑冢/斗法，药人更常遇丹炉，天煞压低人情', life.fates.weightOf(jg, swordCard) > life.fates.weightOf(yr, swordCard)
  && life.fates.weightOf(yr, alchCard) > life.fates.weightOf(jg, alchCard)
  && life.fates.weightOf(ts, socialCard) < 1 && life.fates.weightOf(ts, grudgeCard) > 1);

const pickCount = (st, seed) => withSeed(seed, () => {
  let s = 0;
  for (let i = 0; i < 200; i += 1) if (life.fates.weightedPick(st, [swordCard, alchCard]).id === 'o_test_sword') s += 1;
  return s;
});
const jgSwordN = pickCount(jg, 7001);
const yrSwordN = pickCount(yr, 7001);
ok('Ⅴ-2 同种子 200 次加权抽卡：剑骨偏剑（>120）、药人偏药（<80）', jgSwordN > 120 && yrSwordN < 80, `剑骨=${jgSwordN} 药人=${yrSwordN}`);

const multi = card('o_multi', '丹炉边一把旧剑与一页账本', '药圃旁记着旧账', { scenes: ['forest'] });
const oJg = life.fates.fateOptionFor(jg, multi);
const oYr = life.fates.fateOptionFor(yr, multi);
const oSc = life.fates.fateOptionFor(sc, multi);
const oCj = life.fates.fateOptionFor(pick('canjuan'), card('sp_multi', '藏经阁残卷抄本', '经卷与书页', { scenes: ['library'] }));
ok('Ⅴ-3 同一张卡：剑骨/药人/守财奴多出三条不同的命格抉择', oJg && oYr && oSc
  && oJg.fate === 'jiangu' && oYr.fate === 'yaoren' && oSc.fate === 'shoucai'
  && new Set([oJg.t, oYr.t, oSc.t]).size === 3
  && !life.fates.fateOptionFor(mkState(), multi), [oJg && oJg.t, oYr && oYr.t, oSc && oSc.t].join(' | '));
ok('Ⅴ-4 主线幕与换章卡不注入命格选项', life.fates.fateOptionFor(jg, { id: 's01_gate', act: 1, title: '山门', opts: [{ t: 'a' }] }) === null
  && life.fates.fateOptionFor(jg, { id: 'ch1', chapterIntro: 1, title: '第一章', opts: [{ t: 'a' }] }) === null);

/* 逐命格应用一次命格抉择，验后果确实不同 */
const applyCase = (st, c, before) => {
  const opt = life.fates.fateOptionFor(st, c);
  if (!opt) return { opt: null };
  const snap = before ? before(st) : null;
  life.applyOption(st, opt, c);
  return { opt, snap };
};
const sJg = pick('jiangu');
const cJg = card('o_sword', '剑冢试剑', '剑意');
const jgBefore = { year: sJg.life.year, intent: sJg.life.swordIntent };
const jgOpt = life.fates.fateOptionFor(sJg, cJg);
life.applyOption(sJg, jgOpt, cJg);
ok('Ⅴ-5 剑骨抉择：−1 年、剑意 +2、记命格抉择 1 次', sJg.life.year === jgBefore.year + 1
  && sJg.life.swordIntent === jgBefore.intent + 2 && sJg.life.fateActs.choice === 1, `${jgOpt && jgOpt.t}`);

const sYr = pick('yaoren');
sYr.life.wounds.push({ id: 'wold', name: '旧伤', at: 10, until: 99, pen: 0.2, note: '' });
const yrOpt = life.fates.fateOptionFor(sYr, card('o_herb', '药圃采药', '草药与药圃'));
life.applyOption(sYr, yrOpt, card('o_herb', '药圃采药', '草药与药圃'));
ok('Ⅴ-6 药人抉择：−1 年、药 +2、顺带养好一处旧伤', sYr.life.year === 17 && sYr.life.bag.herb === 8 && sYr.life.wounds.length === 0, yrOpt && yrOpt.t);

const sTs = pick('tiansha');
sTs.life.people.shen = { favor: 50 };
const tsOpt = life.fates.fateOptionFor(sTs, socialCard);
life.applyOption(sTs, tsOpt, socialCard);
ok('Ⅴ-7 天煞抉择（人情卡）：断这一缘（亲疏 −10、剑意 +2）', sTs.life.people.shen.favor === 40 && sTs.life.swordIntent === 2, tsOpt && tsOpt.t);

const sFy = pick('fuyuan');
const fyOpt = life.fates.fateOptionFor(sFy, card('o_luck', '山路拾遗', '机缘与旧物'));
life.applyOption(sFy, fyOpt, card('o_luck', '山路拾遗', '机缘与旧物'));
ok('Ⅴ-8 福缘抉择：−1 年、灵石 +12、悟 +1', sFy.life.year === 17 && sFy.life.lingshi === 20 && sFy.life.wu === 1, fyOpt && fyOpt.t);

const sSc = pick('shoucai');
sSc.life.people.shen = { favor: 20 };
const scOpt = life.fates.fateOptionFor(sSc, card('o_money', '坊市买卖', '灵石与账'));
life.applyOption(sSc, scOpt, card('o_money', '坊市买卖', '灵石与账'));
ok('Ⅴ-9 守财奴抉择：灵石 +11（+8×1.4 取整）、亲疏 −2', sSc.life.lingshi === 23 && sSc.life.people.shen.favor === 18, `${sSc.life.lingshi}/${sSc.life.people.shen.favor}`);

const sCj = pick('canjuan');
const cjOpt = life.fates.fateOptionFor(sCj, card('o_lore', '藏经阁残卷', '经卷抄本'));
life.applyOption(sCj, cjOpt, card('o_lore', '藏经阁残卷', '经卷抄本'));
ok('Ⅴ-10 残卷抉择：−1 年、悟 +2、道行 +4', sCj.life.year === 17 && sCj.life.wu === 4 && sCj.merit === 4, cjOpt && cjOpt.t);

const sZh = pick('zaohui');
const zhOpt = life.fates.fateOptionFor(sZh, card('o_early', '晨读', '早年读书', { early: true }));
life.applyOption(sZh, zhOpt, card('o_early', '晨读', '早年读书', { early: true }));
ok('Ⅴ-11 早慧抉择：道行 +5（4×1.15 取整）、悟 +1', sZh.merit === 5 && sZh.life.wu === 4, `${sZh.merit}/${sZh.life.wu}`);

const sWc = pick('wancheng');
sWc.life.year = 45;
const wcOpt = life.fates.fateOptionFor(sWc, card('o_late', '晚年旧事', '旧事重提', { ageMin: 40 }));
life.applyOption(sWc, wcOpt, card('o_late', '晚年旧事', '旧事重提', { ageMin: 40 }));
ok('Ⅴ-12 晚成抉择：−2 年、寿元 +4、道行 +7（6×1.2）', sWc.life.year === 47 && sWc.life.span === 92 && sWc.merit === 7, `${sWc.life.year}/${sWc.life.span}/${sWc.merit}`);

const sQz = pick('qingzhong');
sQz.life.people.shen = { favor: 10 };
const qzOpt = life.fates.fateOptionFor(sQz, socialCard);
life.applyOption(sQz, qzOpt, socialCard);
ok('Ⅴ-13 情种抉择：−1 年、亲疏 +14（10×1.4）', sQz.life.year === 17 && sQz.life.people.shen.favor === 24, qzOpt && qzOpt.t);

const sDx = pick('danxin');
const dxOpt = life.fates.fateOptionFor(sDx, alchCard);
life.applyOption(sDx, dxOpt, alchCard);
ok('Ⅴ-14 丹心抉择：−1 年、悟 +2、道行 +3', sDx.life.year === 17 && sDx.life.wu === 3 && sDx.merit === 3, dxOpt && dxOpt.t);

const sJh = pick('jianghu');
sJh.life.people.shen = { favor: 20 };
const jhOpt = life.fates.fateOptionFor(sJh, card('o_road', '山道远行', '出门游历'));
life.applyOption(sJh, jhOpt, card('o_road', '山道远行', '出门游历'));
ok('Ⅴ-15 江湖客抉择：灵石 +6、亲疏 −2', sJh.life.lingshi === 16 && sJh.life.people.shen.favor === 18, `${sJh.life.lingshi}/${sJh.life.people.shen.favor}`);

const sKx = pick('kuxiu');
const kxOpt = life.fates.fateOptionFor(sKx, card('o_sit', '洞府闭关', '静修闭关', { scenes: ['map'] }));
life.applyOption(sKx, kxOpt, card('o_sit', '洞府闭关', '静修闭关', { scenes: ['map'] }));
ok('Ⅴ-16 苦修者抉择：−2 年、道行 +10、悟 +1', sKx.life.year === 18 && sKx.merit === 10 && sKx.life.wu === 1, kxOpt && kxOpt.t);

const sWz = pick('wuzi');
sWz.life.karma = 1; sWz.life.people.shen = { favor: 20 };
const wzOpt = life.fates.fateOptionFor(sWz, card('o_lore2', '旧卷抄本', '经卷'));
life.applyOption(sWz, wzOpt, card('o_lore2', '旧卷抄本', '经卷'));
ok('Ⅴ-17 无字命抉择：业 −1、亲疏 −4', sWz.life.karma === 0 && sWz.life.people.shen.favor === 16, `${sWz.life.karma}/${sWz.life.people.shen.favor}`);

const sCy = pick('chengye');
const cyOpt = life.fates.fateOptionFor(sCy, card('o_money2', '旧账一页', '灵石与账'));
life.applyOption(sCy, cyOpt, card('o_money2', '旧账一页', '灵石与账'));
ok('Ⅴ-18 承业抉择：接一笔账（账 +1，道行 +8）', sCy.life.ledger.length === 2 && sCy.merit === 8, `${sCy.life.ledger.length}/${sCy.merit}`);

/* ============================ Ⅵ. 斗法联动 ============================ */
section('Ⅵ. 斗法联动');
const dBase = mkState();
const dBaseDuel = life.startDuel(dBase, 'sect_mate');
const dJg = mkState(); life.fates.chooseFate(dJg, 'jiangu', { force: true }); life.fates.sync(dJg);
const dJgDuel = life.startDuel(dJg, 'sect_mate');
ok('Ⅵ-1 剑骨：斗法攻击 +18%、暴击 +6%、duel 带命格标识', dJgDuel.player.atk > dBaseDuel.player.atk
  && dJgDuel.player.critRate > dBaseDuel.player.critRate && dJgDuel.fate && dJgDuel.fate.id === 'jiangu',
  `atk ${dBaseDuel.player.atk}→${dJgDuel.player.atk}`);

const dTsSolo = mkState(); life.fates.chooseFate(dTsSolo, 'tiansha', { force: true });
const dTsSoloDuel = life.startDuel(dTsSolo, 'sect_mate');
const dTsParty = mkState(); life.fates.chooseFate(dTsParty, 'tiansha', { force: true });
dTsParty.life.party.ids = ['shen'];
const dTsPartyDuel = life.startDuel(dTsParty, 'sect_mate');
ok('Ⅵ-2 天煞孤星：独行攻击高于原版、带同行者低于原版', dTsSoloDuel.player.atk > dBaseDuel.player.atk
  && dTsPartyDuel.player.atk < dBaseDuel.player.atk, `${dTsSoloDuel.player.atk} / ${dTsPartyDuel.player.atk} vs ${dBaseDuel.player.atk}`);

const sTsWin = mkState(); life.fates.chooseFate(sTsWin, 'tiansha', { force: true });
const duelTsWin = life.startDuel(sTsWin, 'sect_mate');
duelTsWin.over = 'win';
const resTsWin = life.duelSettleCard(sTsWin, duelTsWin, {});
ok('Ⅵ-3 天煞孤星：独行胜场另得剑意', resTsWin.bits.some((b) => b.includes('孤星')) && sTsWin.life.swordIntent >= 1, resTsWin.bits.join('，'));

const sFyWard = mkState(); life.fates.chooseFate(sFyWard, 'fuyuan', { force: true });
const duelFy = life.startDuel(sFyWard, 'sect_mate');
duelFy.over = 'lose';
const savedRng = Math.random; Math.random = () => 0.1;
const resFy = life.duelSettleCard(sFyWard, duelFy, {});
Math.random = savedRng;
ok('Ⅵ-4 福缘深厚：斗法落败 35% 化险为夷（免罚则 / 免伤）', resFy.bits.some((b) => b.includes('福缘化险'))
  && resFy.wound === null && sFyWard.life.wounds.length === 0 && sFyWard.life.year === 16, resFy.bits.join('，'));

const sBaseFlee = mkState();
const duelBF = life.startDuel(sBaseFlee, 'sect_mate'); duelBF.over = 'flee';
const resBF = life.duelSettleCard(sBaseFlee, duelBF, { fleeCost: 3, trigger: 'road' });
const sJhFlee = mkState(); life.fates.chooseFate(sJhFlee, 'jianghu', { force: true });
const duelJF = life.startDuel(sJhFlee, 'sect_mate'); duelJF.over = 'flee';
const resJF = life.duelSettleCard(sJhFlee, duelJF, { fleeCost: 3, trigger: 'road' });
ok('Ⅵ-5 江湖客：败退少折 1 年（3→2）', sBaseFlee.life.year === 19 && sJhFlee.life.year === 18, `${sBaseFlee.life.year} vs ${sJhFlee.life.year}`);

/* ============================ Ⅶ. 丹道联动 ============================ */
section('Ⅶ. 丹道联动');
const rec = RECIPE_BY_ID.r_liaoshang || RECIPES[0];
const aBase = mkState();
const sDan = mkState(); life.fates.chooseFate(sDan, 'danxin', { force: true }); life.fates.sync(sDan);
const sYao = mkState(); life.fates.chooseFate(sYao, 'yaoren', { force: true }); life.fates.sync(sYao);
const pBase = alchemy.successParts(aBase, rec, 'wu').total;
const pDan = alchemy.successParts(sDan, rec, 'wu').total;
const pYao = alchemy.successParts(sYao, rec, 'wu').total;
ok('Ⅶ-1 丹心/药人之体：丹道成算高于原版（+4%）', pDan > pBase && pYao === pDan, `${pBase.toFixed(3)}→${pDan.toFixed(3)}`);

const wBase = mkState();
const wBaseWound = life.addWound(wBase, { name: '炸炉烫伤', years: 2, pen: 0.14 });
const wYao = pick('yaoren');
const wYaoWound = life.addWound(wYao, { name: '炸炉烫伤', years: 2, pen: 0.14 });
ok('Ⅶ-2 药人之体：炸炉烫伤年数 -1、惩罚更轻', (wBaseWound.until - wBaseWound.at) === 2
  && (wYaoWound.until - wYaoWound.at) === 1 && wYaoWound.pen < wBaseWound.pen, `${wBaseWound.pen}→${wYaoWound.pen}`);

const eBase = mkState(); eBase.life.bag.pill = 4;
const eDan = pick('danxin'); eDan.life.bag.pill = 4;
const eJg = pick('jiangu'); eJg.life.bag.pill = 4;
let yBase = 0; let yDan = 0; let yJg = 0;
for (let i = 0; i < 3; i += 1) { yBase += life.eatPill(eBase); yDan += life.eatPill(eDan); yJg += life.eatPill(eJg); }
ok('Ⅶ-3 丹心服丹衰减减半（三颗续命更多）、剑骨丹药难化（更少）', yDan > yBase && yJg < yBase, `base=${yBase} danxin=${yDan} jiangu=${yJg}`);

const eYao = pick('yaoren');
eYao.life.wounds.push({ id: 'w_y', name: '旧伤', at: 10, until: 99, pen: 0.2, note: '' });
eYao.life.bag.pill = 1;
life.eatPill(eYao);
ok('Ⅶ-4 药人之体：服丹顺带养好一处旧伤', eYao.life.wounds.length === 0);

/* ============================ Ⅷ. 后山寻物联动 ============================ */
section('Ⅷ. 后山寻物联动');
const runBase = explore.createRun(mkState(), { fresh: true, rng: () => 0.2 });
const jhRunState = pick('jianghu');
const runJh = explore.createRun(jhRunState, { fresh: true, rng: () => 0.2 });
ok('Ⅷ-1 江湖客：入山自带「神识」自动点破一件信物', !runBase.autoToken && !!runJh.autoToken
  && Object.values(runJh.tokens).filter(Boolean).length === 1, runJh.autoToken || '');
ok('Ⅷ-2 剑骨：后山可拔「无锋」；无命格不可', explore.swordUnlocked(jg, 'wufeng') === true
  && explore.swordUnlocked(mkState(), 'wufeng') === false);
const tBase = mkState(); tBase.life.bag.tally = 3;
const tSc = pick('shoucai'); tSc.life.bag.tally = 3;
const beforeBase = tBase.life.lingshi; const beforeSc = tSc.life.lingshi;
const exBase = life.exchangeShijingTreasure(tBase, () => 0.1);
const exSc = life.exchangeShijingTreasure(tSc, () => 0.1);
ok('Ⅷ-3 守财奴：三信物换宝灵石更多', exSc.lingshi > exBase.lingshi, `${exBase.lingshi}→${exSc.lingshi}`);

/* ============================ Ⅸ. 账本联动 ============================ */
section('Ⅸ. 账本联动');
const mkLedger = (st, id = 'test_debt') => {
  life.ledgerAdd(st, { id, chain: 'test', kind: 'debt', who: 'shen', name: '沈三', amount: 2, due: st.life.year + 5, scene: 'any', note: '借了 2 块灵石' });
};
const lgBase = mkState(); mkLedger(lgBase);
const lgSc = pick('shoucai'); mkLedger(lgSc);
const lbBase = life.ledgerOffers(lgBase, lgBase.life.ledger[0]);
const lbSc = life.ledgerOffers(lgSc, lgSc.life.ledger[0]);
const settleBase = life.ledgerAct(lgBase, 'test_debt', 'settle');
const settleSc = life.ledgerAct(lgSc, 'test_debt', 'settle');
ok('Ⅸ-1 守财奴：账本多「加收利钱」动作，普通收债灵石 ×1.5', !!lbSc.fate && lbSc.fate.key === 'fate'
  && settleSc.ok && lgSc.life.lingshi > lgBase.life.lingshi, `base=${lgBase.life.lingshi} sc=${lgSc.life.lingshi} · ${lbSc.fate && lbSc.fate.label}`);

const lgSc2 = pick('shoucai'); mkLedger(lgSc2);
const fSc = life.ledgerAct(lgSc2, 'test_debt', 'fate');
ok('Ⅸ-2 守财奴：命格动作「加收利钱」清账并多拿灵石、亲疏 −4', fSc.ok && lgSc2.life.ledger.length === 0
  && lgSc2.life.lingshi > 0, fSc.msg);

const lgCj = pick('canjuan'); mkLedger(lgCj);
const fCj = life.ledgerAct(lgCj, 'test_debt', 'fate');
ok('Ⅸ-3 残卷命格：翻旧账背面（−1 年、悟 +1、道行 +3，账还挂着）', fCj.ok && lgCj.life.year === 17
  && lgCj.life.wu === 3 && lgCj.merit === 3 && lgCj.life.ledger.length === 1, fCj.msg);

const lgFy = pick('fuyuan'); mkLedger(lgFy);
lgFy.life.people.shen = { favor: 10 };
const fFy = life.ledgerAct(lgFy, 'test_debt', 'fate');
ok('Ⅸ-4 福缘深厚：账本可先帮一把（灵石 −2、亲疏 +5、道行 +2）', fFy.ok && lgFy.life.lingshi === 6
  && lgFy.life.people.shen.favor === 15 && lgFy.life.ledger.length === 1, fFy.msg);

const lgQz = pick('qingzhong'); mkLedger(lgQz);
lgQz.life.people.shen = { favor: 10 };
const fQz = life.ledgerAct(lgQz, 'test_debt', 'fate');
ok('Ⅸ-5 情种：账本可把话说开（−1 年、亲疏 +10）', fQz.ok && lgQz.life.year === 17 && lgQz.life.people.shen.favor >= 24, fQz.msg);

const lgTs = pick('tiansha');
life.ledgerAdd(lgTs, { id: 'test_grudge', chain: 'test', kind: 'grudge', who: 'robber', name: '劫修', amount: 1, due: lgTs.life.year + 5, scene: 'any', note: '记恨' });
const fTs = life.ledgerAct(lgTs, 'test_grudge', 'fate');
ok('Ⅸ-6 天煞孤星：仇账可一刀两断（剑意 +2、业 +1、账清）', fTs.ok && lgTs.life.swordIntent === 2
  && lgTs.life.karma === 1 && lgTs.life.ledger.length === 0, fTs.msg);

const lgFyR = pick('fuyuan'); mkLedger(lgFyR, 'test_refuse_fy');
const fyRef = life.ledgerAct(lgFyR, 'test_refuse_fy', 'refuse');
ok('Ⅸ-7 福缘深厚：推掉账多背 1 业（合计 2）、多伤 4 亲疏', fyRef.ok && lgFyR.life.karma === 2
  && (lgFyR.life.people.shen ? lgFyR.life.people.shen.favor : 0) === 0 && lgFyR.life.ledgerLost.test_refuse_fy.why === 'refused', fyRef.msg);

const lgWz = pick('wuzi'); mkLedger(lgWz, 'test_refuse_wz');
const wzRef = life.ledgerAct(lgWz, 'test_refuse_wz', 'refuse');
ok('Ⅸ-8 无字命：推掉账记作「散了」，不增业、不计问心', wzRef.ok && lgWz.life.karma === 0
  && lgWz.life.ledgerLost.test_refuse_wz.why === 'void' && life.ledgerMood(lgWz).refused === 0, wzRef.msg);

const lgCy = mkState(); lgCy.life.fateUnlocked.chengye = 1; life.fates.chooseFate(lgCy, 'chengye', { force: true });
const mBefore = lgCy.merit;
life.ledgerAdd(lgCy, { id: 'test_cy', chain: 'test', kind: 'favor', who: 'shen', name: '沈三', amount: 1, due: 20, scene: 'any', note: '人情' });
life.ledgerAct(lgCy, 'test_cy', 'settle');
ok('Ⅸ-9 承业：清账额外道行 +2、问心加成 ×1.5', lgCy.life.fateCard === 'chengye' && lgCy.life.ledgerDone.test_cy && lgCy.merit >= mBefore + 2, `merit ${mBefore}→${lgCy.merit}`);
const moodCy = life.ledgerMood(lgCy);
life.ledgerAdd(lgCy, { id: 'test_cy2', chain: 'test', kind: 'favor', who: 'shen', name: '沈三', amount: 1, due: 20, scene: 'any', note: '人情' });
life.ledgerAct(lgCy, 'test_cy2', 'settle');
const moodCy2 = life.ledgerMood(lgCy);
ok('Ⅸ-10 承业：问心 up 高于基准 0.01/笔', moodCy2.done === 2 && Math.abs(moodCy2.up - Math.min(0.08, 0.02 * 1.5)) < 1e-9, `up=${moodCy2.up}`);

/* ============================ Ⅹ. 结局可达联动 ============================ */
section('Ⅹ. 结局可达联动');
const endBase = mkState(); endBase.life.disciple = { alive: true };
endBase.life.story.flags.heir = 16;
ok('Ⅹ-1 基准：有徒弟可走「传」', life.heirEnding(endBase) && life.heirEnding(endBase).key === 'heir');
const endTs = pick('tiansha'); endTs.life.disciple = { alive: true }; endTs.life.story.flags.heir = 16;
const endWz = pick('wuzi'); endWz.life.disciple = { alive: true }; endWz.life.story.flags.heir = 16;
ok('Ⅹ-2 天煞孤星 / 无字命：走不到「传」', life.heirEnding(endTs) === null && life.heirEnding(endWz) === null);
const endQz = pick('qingzhong');
endQz.life.people.shen = { favor: 90 };
endQz.life.story.flags = {};
const hQz = life.heirEnding(endQz);
ok('Ⅹ-3 情种：没有徒弟，生死之交接续「传」', hQz && hQz.key === 'heir' && hQz.lines.join('').includes('沈三'), hQz && hQz.lines[0]);
const endLine = pick('jiangu'); endLine.life.story.flags.resolve = 'up';
const eo = life.endingOf(endLine, true);
ok('Ⅹ-4 命格落款写进结局判词', eo.lines.some((x) => x.includes('剑还在鞘里响')), eo.lines[eo.lines.length - 1]);
ok('Ⅹ-5 门后命簿门槛：基准 0.4 / 残卷 0.25 / 无字 0.3', life.gateCodexRatio(mkState()) === 0.4
  && life.gateCodexRatio(cj) === 0.25 && life.gateCodexRatio(wz) === 0.3);

/* ============================ Ⅺ. K-09 遗泽往返 ============================ */
section('Ⅺ. K-09 遗泽（传承点 / 跨世见过 / 解锁）');
store.clear();
const linState = mkState();
life.fates.chooseFate(linState, 'jiangu', { force: true });
linState.life.year = 30;
linState.life.realm = 2;
linState.tribulation = { ok: true };
linState.life.fateBaseBank = 1;
linState.life.fateBank = 1;
linState.life.fateSpent = 1;
linState.life.fateUnlocked = { wuzi: 1 };
linState.life.fateSeen = { jiangu: 1, wuzi: 1 };
const recRelic = life.relicOf(linState);
ok('Ⅺ-1 relicOf 写入 fates：key/seen/unlocked/bank/earned', recRelic.fates && recRelic.fates.key === 'jiangu'
  && recRelic.fates.seen.jiangu === 1 && recRelic.fates.unlocked.wuzi === 1 && recRelic.fates.bank >= 2
  && recRelic.fates.earned >= 2, JSON.stringify(recRelic.fates));
life.writeRelic(linState);
ok('Ⅺ-2 writeRelic 落到 lingxu.relic.v1', !!store.getItem(RELIC_KEY) && JSON.parse(store.getItem(RELIC_KEY)).fates.key === 'jiangu');
const next = mkState();
life.applyLineage(next.life);
life.ensure(next);
ok('Ⅺ-3 applyLineage 把传承点/旧命格/解锁带进下一世', next.life.fateBank === recRelic.fates.bank
  && next.life.fateBaseBank === recRelic.fates.bank && next.life.fateSeen.jiangu === 1
  && next.life.fateUnlocked.wuzi === 1 && next.life.fateLast === 'jiangu',
  `bank=${next.life.fateBank} seen=${Object.keys(next.life.fateSeen).join('/')}`);
ok('Ⅺ-4 第一世（无遗泽）不算多周目', life.fates.isFirstLife(mkState()) === true
  && life.fates.isFirstLife(next) === false);

/* ============================ Ⅻ. 整世模拟（14 命格无异常、不同命格走不同路） ============================ */
section('Ⅻ. 14 命格整世模拟');
function lifeRun(fateId, seed) {
  store.clear();
  return withSeed(seed, () => {
    const st = mkState({ seed });
    const l = st.life;
    if (life.FATES[fateId].tier === 'rare') l.fateUnlocked[fateId] = 1;
    const r = life.fates.chooseFate(st, fateId, { force: true });
    if (!r.ok) return { err: r.why };
    life.fates.sync(st);
    const ids = [];
    let choices = 0;
    let guard = 0;
    while (!life.isDead(st) && l.year < 60 && guard < 200) {
      guard += 1;
      life.spend(st, 1, true);
      life.takeSpent();
      if (life.isDead(st)) break;
      const c = life.drawEvent(st, 'map');
      if (!c) continue;
      ids.push(c.id);
      // 必答卡（出身/立愿/择路/命里人）不选就会年年返回同一张，把命格权重抽卡全挡住。
      // 整世模拟要按真实玩法先把必答卡答掉，才走得到后面的命格权重事件池；
      // 两个命格用同一个选项，差异只来自命格本身的权重与机制。
      if (c.originPick || c.wayPick || c.id === 'goal_pick' || c.id === 'fate_pick') {
        if (Array.isArray(c.opts) && c.opts.length) {
          life.applyOption(st, c.opts[0], c);
          choices += 1;
        }
        continue;
      }
      const fo = life.fates.fateOptionFor(st, c);
      if (fo && !l.seen[`fate_used_${c.id}`]) {
        l.seen[`fate_used_${c.id}`] = 1;
        life.applyOption(st, fo, c);
        choices += 1;
      }
      const nums = [l.year, l.span, l.lingshi, l.wu, l.karma, st.merit, l.swordIntent];
      if (nums.some((v) => !Number.isFinite(v))) return { err: `nonfinite ${nums.join(',')}` };
    }
    return { ids, choices, year: l.year, merit: st.merit, span: l.span, card: l.fateCard };
  });
}
let allOk = true;
const detail = [];
for (const id of life.FATE_ORDER) {
  const r = lifeRun(id, 5000 + life.FATE_ORDER.indexOf(id) * 31);
  if (r.err || r.card !== id || !(r.ids || []).length) { allOk = false; detail.push(`${id}:${r.err || 'no card'}`); }
  else detail.push(`${id}(${r.ids.length}卡/${r.year}岁)`);
}
ok('Ⅻ-1 14 个命格各开一世（60 岁）均无异常、数值有限、有事件', allOk, detail.join(' '));
const runJg = lifeRun('jiangu', 8801);
const runYr = lifeRun('yaoren', 8801);
const diffAt = runJg.ids.findIndex((id, i) => id !== runYr.ids[i]);
const diffText = diffAt >= 0
  ? `首个差异 @${diffAt + 1}：剑骨=${runJg.ids[diffAt] || '—'} / 药人=${runYr.ids[diffAt] || '—'}`
  : `长度不同：${runJg.ids.length} vs ${runYr.ids.length}`;
ok('Ⅻ-2 同种子下不同命格撞见的事件序列不同', runJg.ids.join(',') !== runYr.ids.join(','),
  `${diffText} · 前 6 张：剑骨=${runJg.ids.slice(0, 6).join('>')} / 药人=${runYr.ids.slice(0, 6).join('>')}`);

/* ============================ 收尾 ============================ */
console.log(`\n===== ${passN} PASS / ${failN} FAIL =====`);
if (failN) {
  console.log('FAILED:', fails.join('; '));
  process.exit(1);
}
console.log('命格验收通过。');
