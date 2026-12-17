#!/usr/bin/env node
/* G-04 后山秘境 · 寻物试炼验收（Node 状态机测试；不碰 DOM / localStorage）
 * 用法：node scripts/test-shijing.mjs
 *
 * 覆盖：
 *   Ⅰ 数据：五景 / 四路 / 20 观景点线索 / 四信物 / 三剑 / 宝匣
 *   Ⅱ 入山与选路：气力、山坳四路、休整、出山、存档恢复、神识/观景录线索
 *   Ⅲ 观景与线索：观景录入账、全景观全奖励、山坳指路
 *   Ⅳ 产出与上限：信物、药、灯、石阵、剑冢拾剑、概率与封顶
 *   Ⅴ 心魔/剑灵斗法联动：G-02 斗法状态机、符/阵镇心、无锋/焚心、胜负落账
 *   Ⅵ 失败代价：气力耗尽、伤重丢信物、气血保底、无负数/NaN
 *   Ⅶ 主账本联动：老档补默认值、三信物换宝、炼丹/斗法/道行/渡劫/旧伤
 *   Ⅷ 模拟：多种子整局跑通、可复现、三信物可达
 */
import * as life from '../src/life.js';
import * as explore from '../src/shijing/explore.js';
import * as vitals from '../src/vitals.js';
import * as alchemy from '../src/alchemy.js';
import * as items from '../src/items.js';
import {
  SHIJING_RULES as R, EXPLORE_SCENES, SCENE_ORDER, POINT_CLUES,
  SWORD_PICKS, SWORD_BY_ID, NAMED_RELIC_POOL, TREASURE_BOX, ARRIVE_OMENS,
} from '../src/shijing/explore_data.js';
import { SCENES, ALL_POINTS } from '../src/shijing/data.js';
import { RECIPES } from '../src/data_recipes.js';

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

function prng(seed) {
  let x = (seed >>> 0) || 1;
  return () => {
    x = (x * 1664525 + 1013904223) >>> 0;
    return x / 4294967296;
  };
}
function seqRng(arr) {
  let i = 0;
  return () => (i < arr.length ? arr[i++] : arr[arr.length - 1]);
}
function withSeed(seed, fn) {
  const saved = Math.random;
  let x = (seed >>> 0) || 1;
  Math.random = () => {
    x = (x * 1664525 + 1013904223) >>> 0;
    return x / 4294967296;
  };
  try { return fn(); } finally { Math.random = saved; }
}
function makeState(seed = 7, opts = {}) {
  const st = {
    merit: opts.merit != null ? opts.merit : 0,
    done: {},
    spirit: {
      element: opts.element || 'fire',
      subElement: 'wood',
      purity: opts.purity != null ? opts.purity : 60,
      gradeKey: 'up',
      gradeHp: 112,
      traits: opts.traits || [],
    },
  };
  life.newLife(st);
  const l = life.ensure(st);
  l.year = opts.year != null ? opts.year : 20;
  l.span = opts.span != null ? opts.span : 80;
  l.seed = seed;
  return st;
}
function finite(st) {
  const l = life.ensure(st);
  const bad = [];
  const check = (path, v) => { if (typeof v === 'number' && !Number.isFinite(v)) bad.push(path); };
  check('year', l.year); check('span', l.span); check('lingshi', l.lingshi);
  check('merit', st.merit); check('wu', l.wu); check('swordIntent', l.swordIntent);
  check('tribBoost', l.tribBoost); check('hp', l.hp); check('tally', l.bag.tally);
  check('herb', l.bag.herb); check('shijing.runs', l.shijing.runs);
  check('shijing.tokens', l.shijing.tokens); check('shijing.lamps', l.shijing.lamps);
  for (const row of l.shijing.history || []) {
    for (const k of ['year', 'tokens', 'lost', 'lamps', 'years', 'merit', 'lingshi']) check(`hist.${k}`, row[k]);
  }
  for (const w of l.wounds || []) check('wound.until', w.until);
  return bad;
}
function runToExit(st, rng, ids) {
  const run = explore.createRun(st, { fresh: true, rng });
  for (const id of ids) {
    if (!run || run.done) break;
    const choices = explore.choiceIds(st, run);
    if (!choices.includes(id)) return { run, error: `missing ${id} in [${choices.join(',')}]` };
    const out = explore.choose(st, run, id, rng);
    if (!out.ok) return { run, error: `${id}: ${out.error}` };
    if (out.battle) return { run, battle: out.battle };
  }
  return { run };
}

/* ============================ Ⅰ. 数据 ============================ */
function partData() {
  section('Ⅰ. 数据：五景 / 四路 / 20 观景点 / 四信物 / 三剑 / 宝匣');
  eq('Ⅰ-1 五景', SCENES.map((s) => s.id), ['back', 'abyss', 'grove', 'burn', 'deep']);
  eq('Ⅰ-2 20 观景点', ALL_POINTS.length, 20);
  ok('Ⅰ-3 20 个点都有线索短句', ALL_POINTS.every((p) => typeof POINT_CLUES[p.id] === 'string' && POINT_CLUES[p.id].length > 6),
    `${Object.keys(POINT_CLUES).length} 条`);
  eq('Ⅰ-4 山坳可走四路', SCENE_ORDER, ['grove', 'abyss', 'burn', 'deep']);
  ok('Ⅰ-5 四路各有信物与线索', SCENE_ORDER.every((sc) => EXPLORE_SCENES[sc].token && EXPLORE_SCENES[sc].tokenName && EXPLORE_SCENES[sc].clueText));
  ok('Ⅰ-6 山坳自身无信物', EXPLORE_SCENES.back.token === null);
  eq('Ⅰ-7 气力上限 / 入山寿元 / 信物门槛', [R.staminaMax, R.entryYears, R.needTokens], [10, 1, 3]);
  eq('Ⅰ-8 烬灯三盏封顶', [R.lampMax, R.burnScaldChance > 0], [3, true]);
  eq('Ⅰ-9 三柄剑', SWORD_PICKS.map((s) => s.id), ['duanshui', 'fenxin', 'wufeng']);
  ok('Ⅰ-10 无锋需剑骨', SWORD_BY_ID.wufeng.needTrait === 'jiangu' && !SWORD_BY_ID.duanshui.needTrait);
  ok('Ⅰ-11 概率都在 0..1', SWORD_PICKS.every((s) => s.baseOdds > 0 && s.matchOdds <= 1 && s.baseOdds <= 1));
  eq('Ⅰ-12 三信物换宝成本', TREASURE_BOX.tallyCost, 3);
  ok('Ⅰ-13 宝匣有灵石/道行/悟/药/有名物', TREASURE_BOX.lingshi > 0 && TREASURE_BOX.merit > 0 && TREASURE_BOX.wu > 0 && TREASURE_BOX.herb > 0 && TREASURE_BOX.namedPool.length >= 3);
  ok('Ⅰ-14 四景入景小意外池齐全', SCENE_ORDER.every((sc) => Array.isArray(ARRIVE_OMENS[sc]) && ARRIVE_OMENS[sc].length >= 3));
  ok('Ⅰ-15 深处旧物池有效', NAMED_RELIC_POOL.every((id) => !!items.BY_ID[id]));
}

/* ============================ Ⅱ. 入山与选路 ============================ */
function partStartRoutes() {
  section('Ⅱ. 入山与选路：气力 / 四路 / 休整 / 出山 / 存档续行');
  {
    const st = makeState(11);
    const rng = prng(11);
    const run = explore.createRun(st, { fresh: true, rng });
    eq('Ⅱ-1 入山起点在山坳', run.scene, 'back');
    eq('Ⅱ-2 开局气力', [run.stamina, run.maxStamina], [R.staminaMax, R.staminaMax]);
    ok('Ⅱ-3 今日风顺是四条路之一', SCENE_ORDER.includes(run.favored), run.favored);
    ok('Ⅱ-4 开局山坳有 4 路 + 出山', ['enter:grove', 'enter:abyss', 'enter:burn', 'enter:deep', 'exit'].every((id) => explore.choiceIds(st, run).includes(id)));
    eq('Ⅱ-5 满气力时休整不可用', explore.view(st, run).choices.find((c) => c.id === 'back:rest').disabled, true);
    const out = explore.choose(st, run, 'enter:grove', rng);
    ok('Ⅱ-6 入景成功并扣 1 气力', out.ok && run.scene === 'grove' && run.stamina === R.staminaMax - R.enterCost, `stamina=${run.stamina}`);
    ok('Ⅱ-7 雾林有观景/信物/采药/回山/出山', ['observe', 'token:grove', 'grove:herb', 'back', 'exit'].every((id) => explore.choiceIds(st, run).includes(id)));
    const before = run.stamina;
    explore.choose(st, run, 'back', rng);
    eq('Ⅱ-8 转回山坳不耗气力', [run.scene, run.stamina], ['back', before]);
    // 休整：耗气力后再休整，气力 +2、多折 1 年
    run.stamina = 5;
    const restChoices = explore.choiceIds(st, run);
    ok('Ⅱ-9 气力不满时休整可用', restChoices.includes('back:rest'));
    const restOut = explore.choose(st, run, 'back:rest', rng);
    eq('Ⅱ-10 休整 +2 气力 / +1 额外年', [restOut.ok, run.stamina, run.extraYears], [true, 7, 1]);
    ok('Ⅱ-11 休整每趟只能一次', !explore.choiceIds(st, run).includes('back:rest'));
    const exitOut = explore.choose(st, run, 'exit', rng);
    ok('Ⅱ-12 出山结束', exitOut.ok && run.done && !run.fail);
  }
  {
    // 续行：同一趟未收束，再次 createRun 拿到原来的 run；fresh 重开
    const st = makeState(12);
    const rng = prng(12);
    const run1 = explore.createRun(st, { fresh: true, rng });
    explore.choose(st, run1, 'enter:burn', rng);
    const run2 = explore.createRun(st, { rng });
    ok('Ⅱ-13 未收束的趟可续行（同一对象）', run2 === run1 && run2.scene === 'burn');
    const clone = JSON.parse(JSON.stringify(st));
    life.ensure(clone);
    eq('Ⅱ-14 存档往返保留进行中的趟', [clone.life.shijing.run.scene, clone.life.shijing.run.stamina], ['burn', run1.stamina]);
    const run3 = explore.createRun(st, { fresh: true, rng });
    ok('Ⅱ-15 fresh 重开新趟', run3 !== run1 && run3.scene === 'back');
  }
  {
    // 神识：开局自动点破一件信物
    const st = makeState(13, { traits: [{ id: 'shenshi', name: '神识' }] });
    const run = explore.createRun(st, { fresh: true, rng: prng(13) });
    eq('Ⅱ-16 神识开局自动一件信物', Object.keys(run.tokens).filter((k) => run.tokens[k]).length, 1);
    const stTipo = makeState(14, { traits: [{ id: 'tipo', name: '体魄' }] });
    const runT = explore.createRun(stTipo, { fresh: true, rng: prng(14) });
    eq('Ⅱ-17 体魄气力上限 +1', runT.maxStamina, R.staminaMax + 1);
    // 已看全一景 → 下一趟自带该景线索
    const stSeen = makeState(15);
    stSeen.life.obs = {};
    for (const p of SCENES.find((s) => s.id === 'grove').points) stSeen.life.obs[p.id] = 20;
    const runSeen = explore.createRun(stSeen, { fresh: true, rng: prng(15) });
    ok('Ⅱ-18 观景录看全一景 → 下趟自带线索', runSeen.clues.grove === true);
  }
  {
    // 已死 / 气血太虚
    const dead = makeState(16);
    dead.life.year = 99;
    dead.life.span = 80;
    eq('Ⅱ-19 已到寿元尽头不能入山', explore.createRun(dead, { fresh: true }), null);
    const lowHp = makeState(17);
    lowHp.life.hp = 5;
    lowHp.life.hpYear = lowHp.life.year;
    ok('Ⅱ-20 气血过低被视作虚弱', vitals.hpRatio(lowHp) < 0.25, vitals.hpRatio(lowHp).toFixed(2));
  }
  {
    // 山坳观景指路：favoredKnown
    const st = makeState(18);
    const rng = prng(18);
    const run = explore.createRun(st, { fresh: true, rng });
    const out = explore.choose(st, run, 'observe', rng);
    ok('Ⅱ-21 山坳观景会指出今日风顺', out.ok && run.favoredKnown === true && explore.view(st, run).favored === run.favored,
      `${run.favored} / known=${run.favoredKnown}`);
  }
}

/* ============================ Ⅲ. 观景与线索 ============================ */
function partObserve() {
  section('Ⅲ. 观景与线索：观景录入账 / 全景观全 / 线索加概率');
  {
    const st = makeState(21);
    const rng = prng(21);
    const run = explore.createRun(st, { fresh: true, rng });
    explore.choose(st, run, 'enter:grove', rng);
    const meritBefore = st.merit;
    const out = explore.choose(st, run, 'observe', rng);
    ok('Ⅲ-1 观景成功得线索', out.ok && run.clues.grove === true);
    const obs = st.life.obs || {};
    const seenGrove = SCENES.find((s) => s.id === 'grove').points.filter((p) => obs[p.id]).length;
    eq('Ⅲ-2 观景写入命簿 obs', seenGrove, 1);
    ok('Ⅲ-3 观景也给既有的道行/物品入账', st.merit > meritBefore || Object.keys(out.lines).length > 0, `merit ${meritBefore}->${st.merit}`);
    ok('Ⅲ-4 观景后记下观景所得供结算展示', (run.observeNotes || []).length >= 1, (run.observeNotes || []).join(' / '));
    const oddsWith = explore.tokenOdds(st, run, 'grove');
    const oddsNo = explore.tokenOdds(st, { ...run, clues: {}, favored: 'abyss' }, 'grove');
    ok('Ⅲ-5 线索让信物成算更高', oddsWith > oddsNo, `${Math.round(oddsWith * 100)}% > ${Math.round(oddsNo * 100)}%`);
    // 看完剩下三点 → 全景观全奖励悟 +1（只给一次）
    const pts = SCENES.find((s) => s.id === 'grove').points;
    const wuRunBefore = run.rewards.wu;
    for (const p of pts.slice(1)) {
      st.life.obs[p.id] = undefined;
      const o = explore.choose(st, run, 'observe', rng);
      if (!o.ok) break;
    }
    ok('Ⅲ-6 看全一景给一次悟奖励', run.rewards.wu >= wuRunBefore + R.observeSceneBonusWu, `run.wu ${wuRunBefore}->${run.rewards.wu}`);
    const allSeen = pts.every((p) => !!st.life.obs[p.id]);
    ok('Ⅲ-7 四处旧景全入观景录', allSeen);
    const obsChoice = explore.view(st, run).choices.find((c) => c.id === 'observe');
    ok('Ⅲ-8 看全后本趟不再出现观景选项（除非没线索）', !obsChoice);
    // 结算展示观景所得
    explore.choose(st, run, 'exit', rng);
    const sum = explore.settle(st, run);
    ok('Ⅲ-9 结算列出观景所得', sum.lines.some((x) => x.startsWith('观景所得：')), sum.lines.filter((x) => x.startsWith('观景所得')).join(''));
  }
}

/* ============================ Ⅳ. 产出与上限 ============================ */
function partRewards() {
  section('Ⅳ. 产出与上限：信物 / 药 / 灯 / 石阵 / 剑冢拾剑');
  {
    // 雾林信物成功 + 采集上限 2 + 线索免兽袭
    const st = makeState(31, { element: 'water', purity: 70 });
    const rng = seqRng([0.99, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01]);
    const run = explore.createRun(st, { fresh: true, rng: () => 0.99 });
    run.favored = 'abyss';
    explore.choose(st, run, 'enter:grove', rng);
    explore.choose(st, run, 'observe', rng);
    const tOut = explore.choose(st, run, 'token:grove', rng);
    ok('Ⅳ-1 雾林信物到手', tOut.ok && run.tokens.grove === true);
    ok('Ⅳ-2 采药一次（有线索 +1 药，另有信物附赠 1 药）', explore.choose(st, run, 'grove:herb', rng).ok && run.rewards.herb === 3, run.rewards.herb);
    explore.choose(st, run, 'grove:herb', rng);
    eq('Ⅳ-3 采药每趟封顶 2 次', [run.gathers, run.rewards.herb], [2, 5]);
    ok('Ⅳ-4 采满后不再出采药选项', !explore.view(st, run).choices.some((c) => c.id === 'grove:herb'));
    eq('Ⅳ-5 有线索不触发兽袭', [run.hurt, run.wounds.length], [0, 0]);
  }
  {
    // 无线索采药遇袭 + 雾林信物失手受伤
    const st = makeState(32);
    const rng = seqRng([0.99, 0.01, 0.99, 0.01]);
    const run = explore.createRun(st, { fresh: true, rng: () => 0.99 });
    // 让 favored 不是 grove，确保无 favored 加成
    run.favored = 'abyss';
    explore.choose(st, run, 'enter:grove', rng);
    const herbOut = explore.choose(st, run, 'grove:herb', rng);
    ok('Ⅳ-6 无线索采药可遇袭受伤', herbOut.ok && run.hurt >= R.groveAmbushHurt, `hurt=${run.hurt}`);
    const failRng = seqRng([0.99, 0.999, 0.01]);
    const run2 = explore.createRun(makeState(33), { fresh: true, rng: () => 0.99 });
    run2.favored = 'abyss';
    explore.choose(st, run2, 'enter:grove', failRng);
    const failOut = explore.choose(st, run2, 'token:grove', failRng);
    ok('Ⅳ-7 无线索信物会失手（受伤/可能落伤）', failOut.ok && !run2.tokens.grove && run2.hurt >= R.groveTokenFailHurt, `hurt=${run2.hurt} wounds=${run2.wounds.length}`);
  }
  {
    // 烬灯：3 盏封顶、得灯花、引雷 +3%、之后无点灯选项
    const st = makeState(34);
    const rng = prng(34);
    const run = explore.createRun(st, { fresh: true, rng });
    run.favored = 'abyss';
    explore.choose(st, run, 'enter:burn', rng);
    explore.choose(st, run, 'observe', rng);
    for (let i = 0; i < 3; i += 1) explore.choose(st, run, 'burn:lamp', rng);
    eq('Ⅳ-8 长明灯点满 3 盏', [run.lamps, run.tokens.burn], [3, true]);
    ok('Ⅳ-9 灯花带出引雷加成与悟', run.rewards.tribBoost === R.lampTribBoost && run.rewards.wu >= 1, `trib=${run.rewards.tribBoost} wu=${run.rewards.wu}`);
    ok('Ⅳ-10 灯花到手后不再出现点灯选项', !explore.view(st, run).choices.some((c) => c.id === 'burn:lamp'));
    explore.choose(st, run, 'exit', rng);
    const sum = explore.settle(st, run);
    ok('Ⅳ-11 结算把引雷写进主账本', sum.tribBoost > 0 && st.life.tribBoost >= R.lampTribBoost, `tribBoost=${st.life.tribBoost}`);
    ok('Ⅳ-12 长明灯入本世统计', st.life.shijing.lamps === 3, st.life.shijing.lamps);
  }
  {
    // 深处石阵：一次、成功/失败
    const st = makeState(35);
    const rng = seqRng([0.99, 0.01, 0.01, 0.01, 0.01, 0.01]);
    const run = explore.createRun(st, { fresh: true, rng: () => 0.99 });
    run.favored = 'abyss';
    explore.choose(st, run, 'enter:deep', rng);
    explore.choose(st, run, 'observe', rng);
    const arrOut = explore.choose(st, run, 'deep:array', rng);
    ok('Ⅳ-13 石阵成功给悟与灵石', arrOut.ok && run.arrayDone && run.rewards.wu >= 1 && run.rewards.lingshi >= 3,
      `wu=${run.rewards.wu} lingshi=${run.rewards.lingshi}`);
    ok('Ⅳ-14 石阵每趟只解一次', !explore.view(st, run).choices.some((c) => c.id === 'deep:array'));
    const stFail = makeState(36);
    const rngF = seqRng([0.99, 0.99, 0.99, 0.01, 0.01]);
    const runF = explore.createRun(stFail, { fresh: true, rng: () => 0.99 });
    runF.favored = 'abyss';
    explore.choose(stFail, runF, 'enter:deep', rngF);
    const failArr = explore.choose(stFail, runF, 'deep:array', rngF);
    ok('Ⅳ-15 石阵失手受创', failArr.ok && runF.hurt >= R.deepArrayHurt && !runF.rewards.lingshi, `hurt=${runF.hurt}`);
  }
  {
    // 剑冢拾剑：成功、失败、无锋锁、每趟一次
    const st = makeState(37, { element: 'fire' });
    const rng = seqRng([0.99, 0.01, 0.01, 0.01, 0.01, 0.01]);
    const run = explore.createRun(st, { fresh: true, rng: () => 0.99 });
    run.favored = 'abyss';
    explore.choose(st, run, 'enter:deep', rng);
    const openOut = explore.choose(st, run, 'deep:sword', rng);
    ok('Ⅳ-16 剑冢拾剑先看三柄剑', openOut.ok && run.phase === 'sword_pick');
    const pickChoices = explore.view(st, run).choices;
    ok('Ⅳ-17 无剑骨时无锋被锁', pickChoices.find((c) => c.id === 'sword:pick:wufeng').disabled === true);
    const pickOut = explore.choose(st, run, 'sword:pick:fenxin', rng);
    ok('Ⅳ-18 灵根相合拔剑成功', pickOut.ok && run.swordGained === 'fenxin' && run.phase === null && run.swordTried === true);
    ok('Ⅳ-19 拔剑后本趟不再出现拾剑', !explore.view(st, run).choices.some((c) => c.id === 'deep:sword'));
    explore.choose(st, run, 'exit', rng);
    const sum = explore.settle(st, run);
    eq('Ⅳ-20 结算把剑写进主账本', st.life.bag.sword, 'fenxin');
    ok('Ⅳ-21 主游戏认得这柄剑', life.swordName(st) === '焚心' && sum.sword === 'fenxin');
    ok('Ⅳ-22 剑冢得剑给剑意与道行', sum.swordIntent >= 1 && sum.merit >= 12, `intent=${sum.swordIntent} merit=${sum.merit}`);
    // 失败路径
    const stF = makeState(38, { element: 'fire' });
    const rng2 = seqRng([0.99, 0.99, 0.99, 0.99, 0.99]);
    const runF = explore.createRun(stF, { fresh: true, rng: () => 0.99 });
    runF.favored = 'abyss';
    explore.choose(stF, runF, 'enter:deep', rng2);
    explore.choose(stF, runF, 'deep:sword', rng2);
    const pickF = explore.choose(stF, runF, 'sword:pick:duanshui', rng2);
    ok('Ⅳ-23 拔剑失手受伤落伤、剑未得', pickF.ok && !runF.swordGained && runF.hurt >= R.swordFailHurt && runF.wounds.length === 1 && runF.swordTried === true);
    ok('Ⅳ-24 失手后本趟不能重试（仅剩锁定项）', explore.view(stF, runF).choices.find((c) => c.id === 'deep:sword')?.disabled === true);
    ok('Ⅳ-25 无锋剑骨可解锁', explore.swordUnlocked(makeState(39, { traits: [{ id: 'jiangu', name: '剑骨' }] }), 'wufeng') === true
      && explore.swordUnlocked(makeState(40), 'wufeng') === false);
  }
  {
    // 信物只能拿一次
    const st = makeState(41);
    const rng = seqRng([0.01, 0.01, 0.01, 0.01]);
    const run = explore.createRun(st, { fresh: true, rng });
    run.favored = 'abyss';
    explore.choose(st, run, 'enter:grove', rng);
    explore.choose(st, run, 'observe', rng);
    explore.choose(st, run, 'token:grove', rng);
    ok('Ⅳ-26 同一景信物只取一次', !explore.view(st, run).choices.some((c) => c.id === 'token:grove'));
  }
}

/* ============================ Ⅴ. 斗法联动 ============================ */
function autoDuel(st, battle, rng) {
  const duel = life.startDuel(st, battle.key, {
    trigger: battle.trigger,
    title: battle.title,
    text: battle.text,
    profile: life.duelProfile(st, { hp: vitals.hpOf(st), hpMax: vitals.hpMax(st), name: 'T', rankName: life.rankOf(st).name }),
  });
  if (battle.boon) {
    if (battle.boon.shield) duel.player.shield += battle.boon.shield;
    if (battle.boon.momentum) duel.player.momentum = Math.min(100, duel.player.momentum + battle.boon.momentum);
  }
  let guard = 0;
  while (!duel.over && guard < 10) {
    const acts = life.duelActions(duel);
    const pick = acts.find((a) => a.id === 'attack' && a.available) || acts.find((a) => a.available);
    life.duelStep(st, duel, pick ? pick.id : 'attack', { rng });
    guard += 1;
  }
  const settle = life.duelSettleCard(st, duel, { trigger: battle.trigger, embedded: true, skipIntent: true, silent: true });
  return { duel, settle };
}

function partBattle() {
  section('Ⅴ. 心魔/剑灵斗法联动：G-02 状态机 / 符阵镇心 / 无锋焚心');
  {
    // 心魔胜：token + 剑意 + 悟 + 道行 + 斗法统计
    const st = makeState(51, { purity: 95 });
    const rng = seqRng([0.01, 0.01, 0.01, 0.01]);
    const run = explore.createRun(st, { fresh: true, rng });
    run.favored = 'abyss';
    explore.choose(st, run, 'enter:abyss', rng);
    const out = explore.choose(st, run, 'demon:duel', rng);
    ok('Ⅴ-1 下潭触发心魔斗法', out.ok && out.battle && out.battle.key === 'inner_demon' && run.pending && run.pending.key === 'inner_demon');
    const duelRng = prng(51);
    const { duel, settle } = autoDuel(st, out.battle, duelRng);
    ok('Ⅴ-2 G-02 斗法真的打完了', !!duel.over && !!settle && settle.ok, `outcome=${duel.over} rounds=${duel.endedRound || duel.round}`);
    const res = explore.resolveBattle(st, run, { outcome: duel.over, duel, settle });
    ok('Ⅴ-3 心魔胜回填信物与剑意', res.ok && run.demonCleared && run.tokens.abyss === true && run.rewards.swordIntent >= R.demonWinIntent, res.lines.join(' / '));
    ok('Ⅴ-4 斗法计入本世斗法账', st.life.duel.runs >= 1 && st.life.duel.wins + st.life.duel.losses + st.life.duel.fled >= 1, fmt(st.life.duel));
    ok('Ⅴ-5 待了结斗法已清', run.pending === null);
  }
  {
    // 心魔负：落伤、hurt、不能再试；再一伤触发伤重
    const st = makeState(52, { purity: 5 });
    st.life.hp = 50;
    const rng = seqRng([0.99, 0.99]);
    const run = explore.createRun(st, { fresh: true, rng: () => 0.99 });
    run.favored = 'abyss';
    explore.choose(st, run, 'enter:abyss', rng);
    const out = explore.choose(st, run, 'demon:duel', rng);
    const res = explore.resolveBattle(st, run, { outcome: 'lose', duel: { over: 'lose' }, settle: null });
    ok('Ⅴ-6 心魔负落伤受创', res.ok && run.wounds.length === 1 && run.hurt === 10 && run.demonCleared === false);
    ok('Ⅴ-7 心魔未破本趟不可再试', !explore.choiceIds(st, run).includes('demon:duel')
      && explore.view(st, run).choices.find((c) => c.id === 'demon:duel').disabled === true);
    // 再添一伤后，任何了结都会触发伤重退出
    run.wounds.push({ name: '旧伤', years: 2, pen: 0.1 });
    run.pending = { type: 'battle', key: 'inner_demon', trigger: 'demon' };
    const res2 = explore.resolveBattle(st, run, { outcome: 'flee' });
    ok('Ⅴ-8 第二处伤触发伤重退出', res2.ok && run.done && run.fail === 'wound', `fail=${run.fail}`);
  }
  {
    // 符 / 阵镇心：耗一件免斗法
    const st = makeState(53);
    st.life.bag.charm = 1;
    const rng = seqRng([0.01]);
    const run = explore.createRun(st, { fresh: true, rng });
    run.favored = 'abyss';
    explore.choose(st, run, 'enter:abyss', rng);
    const choices = explore.choiceIds(st, run);
    ok('Ⅴ-9 有符时出现镇心选项', choices.includes('demon:charm'));
    const out = explore.choose(st, run, 'demon:charm', rng);
    ok('Ⅴ-10 镇心耗符免斗法得信物', out.ok && st.life.bag.charm === 0 && run.demonCleared && run.tokens.abyss === true);
    // 有名字符
    const st2 = makeState(54);
    st2.life.items = { t_zhenhun: 1 };
    const run2 = explore.createRun(st2, { fresh: true, rng: seqRng([0.01]) });
    explore.choose(st2, run2, 'enter:abyss', seqRng([0.01]));
    const out2 = explore.choose(st2, run2, 'demon:charm', seqRng([0.01]));
    ok('Ⅴ-11 镇魂符也能镇心并被消耗', out2.ok && !st2.life.items.t_zhenhun && run2.tokens.abyss === true);
  }
  {
    // 线索心魔：先守一息 boon；无锋直入；焚心折寿
    const st = makeState(55);
    const rng = prng(55);
    const run = explore.createRun(st, { fresh: true, rng });
    run.favored = 'abyss';
    explore.choose(st, run, 'enter:abyss', rng);
    explore.choose(st, run, 'observe', rng);
    const out = explore.choose(st, run, 'demon:duel', rng);
    ok('Ⅴ-12 心渊线索给斗法开场护体', out.battle && out.battle.boon && out.battle.boon.shield > 0, fmt(out.battle && out.battle.boon));
    const stW = makeState(56);
    stW.life.bag.sword = 'wufeng';
    const rngW = prng(56);
    const runW = explore.createRun(stW, { fresh: true, rng: rngW });
    runW.favored = 'abyss';
    explore.choose(stW, runW, 'enter:abyss', rngW);
    const outW = explore.choose(stW, runW, 'demon:wufeng', rngW);
    ok('Ⅴ-13 无锋直入深潭免斗法', outW.ok && runW.demonCleared && runW.tokens.abyss === true);
    const stF = makeState(57);
    stF.life.bag.sword = 'fenxin';
    const rngF = prng(57);
    const runF = explore.createRun(stF, { fresh: true, rng: rngF });
    runF.favored = 'abyss';
    explore.choose(stF, runF, 'enter:abyss', rngF);
    explore.choose(stF, runF, 'demon:fenxin', rngF);
    ok('Ⅴ-14 焚心斩魔折寿 2 年', runF.tokens.abyss === true && runF.extraYears === 2);
  }
  {
    // 有剑时剑冢试剑（斗法）
    const st = makeState(58, { purity: 95 });
    st.life.bag.sword = 'duanshui';
    const rng = seqRng([0.01]);
    const run = explore.createRun(st, { fresh: true, rng });
    run.favored = 'abyss';
    explore.choose(st, run, 'enter:deep', rng);
    const choices = explore.choiceIds(st, run);
    ok('Ⅴ-15 有剑时深处出现剑冢试剑', choices.includes('sword:trial') && !choices.includes('deep:sword'));
    const out = explore.choose(st, run, 'sword:trial', rng);
    ok('Ⅴ-16 试剑触发剑灵斗法', out.ok && out.battle && out.battle.key === 'sword_spirit');
    const { duel, settle } = autoDuel(st, out.battle, prng(58));
    const res = explore.resolveBattle(st, run, { outcome: duel.over, duel, settle });
    ok('Ⅴ-17 试剑收场回填', res.ok && (duel.over !== 'win' || run.rewards.swordIntent >= R.swordTrialWinIntent), `outcome=${duel.over} lines=${res.lines.join(' / ')}`);
  }
  {
    // 剑意 → G-02 斗法攻击力
    const st = makeState(59);
    const d0 = life.startDuel(st, 'sect_mate');
    st.life.swordIntent = 10;
    const d1 = life.startDuel(st, 'sect_mate');
    ok('Ⅴ-18 后山剑意直接抬高斗法攻击', d1.player.atk > d0.player.atk, `${d0.player.atk} -> ${d1.player.atk}`);
  }
}

/* ============================ Ⅵ. 失败代价 ============================ */
function partFailure() {
  section('Ⅵ. 失败代价：力竭 / 伤重丢信物 / 气血保底');
  {
    const st = makeState(61);
    const rng = seqRng([0.01, 0.01, 0.01, 0.01, 0.01]);
    const run = explore.createRun(st, { fresh: true, rng });
    run.favored = 'abyss';
    explore.choose(st, run, 'enter:grove', rng);
    explore.choose(st, run, 'token:grove', rng);
    run.stamina = 1;
    const out = explore.choose(st, run, 'observe', rng);
    ok('Ⅵ-1 气力耗尽被迫出山', out.ok && run.done && run.fail === 'stamina' && run.stamina === 0);
    const year0 = st.life.year;
    const sum = explore.settle(st, run);
    eq('Ⅵ-2 力竭多折 1 年（入山 1 + 力竭 1）', [sum.fail, sum.years, st.life.year - year0], ['stamina', 2, 2]);
    ok('Ⅵ-3 力竭仍保住所取信物', sum.tokenCount === 1 && st.life.bag.tally >= 1);
  }
  {
    const st = makeState(62);
    const rng = seqRng([0.99, 0.99, 0.99, 0.99, 0.99]);
    const run = explore.createRun(st, { fresh: true, rng });
    run.favored = 'abyss';
    explore.choose(st, run, 'enter:grove', rng);
    explore.choose(st, run, 'observe', rng);
    explore.choose(st, run, 'token:grove', rng); // 成功？seq 0.99 可能失败，直接手动给信物确保有
    if (!run.tokens.grove) run.tokens.grove = true;
    run.wounds = [{ name: '旧伤一', years: 2, pen: 0.1 }];
    run.phase = 'sword_pick';
    run.scene = 'deep';
    const out = explore.choose(st, run, 'sword:pick:duanshui', seqRng([0.999]));
    ok('Ⅵ-4 第二处伤触发伤重退出', out.ok && run.done && run.fail === 'wound' && run.wounds.length >= 2, `fail=${run.fail}`);
    const sum = explore.settle(st, run);
    ok('Ⅵ-5 伤重掉一枚信物并多折 1 年', sum.fail === 'wound' && sum.tokensLostCount === 1 && sum.tokenCount === 0 && sum.years === 2,
      `lost=${sum.tokensLost} years=${sum.years}`);
    ok('Ⅵ-6 掉落的信物不会进袋', st.life.bag.tally === 0, st.life.bag.tally);
    ok('Ⅵ-7 伤重落伤进主账本', st.life.wounds.length >= 1 && life.woundPenalty(st) > 0, `${st.life.wounds.length} 处 / ${life.woundPenalty(st)}`);
  }
  {
    // 气血保底：巨额 hurt 不会把气血打成 0 或负数
    const st = makeState(63);
    const rng = prng(63);
    const run = explore.createRun(st, { fresh: true, rng });
    run.hurt = 9999;
    run.tokens.deep = true;
    explore.choose(st, run, 'exit', rng);
    const sum = explore.settle(st, run);
    ok('Ⅵ-8 气血结算保底至少 1', vitals.hpOf(st) >= 1 && sum.hurt < 9999, `hp=${vitals.hpOf(st)} hurt=${sum.hurt}`);
    ok('Ⅵ-9 资源不出负数、无 NaN', finite(st).length === 0 && st.life.bag.tally >= 0 && st.life.lingshi >= 0, finite(st).join(','));
  }
  {
    // 寿元不够：记录 dead 标记但不崩
    const st = makeState(64);
    st.life.year = 79; st.life.span = 80;
    const rng = prng(64);
    const run = explore.createRun(st, { fresh: true, rng });
    explore.choose(st, run, 'enter:burn', rng);
    explore.choose(st, run, 'exit', rng);
    const sum = explore.settle(st, run);
    ok('Ⅵ-10 结算跨过寿元尽头会标记 dead', sum.dead === true && life.isDead(st), `year=${st.life.year} span=${st.life.span}`);
  }
}

/* ============================ Ⅶ. 主账本联动 ============================ */
function partIntegration() {
  section('Ⅶ. 主账本联动：老档 / 换宝 / 炼丹 / 道行 / 渡劫 / 存档');
  {
    // 老档：没有 shijing 字段；坏值修复；旧 obs/年份保留
    const old = {
      merit: 7,
      done: {},
      spirit: { element: 'wood', purity: 50, gradeKey: 'mid', gradeHp: 112, traits: [] },
      life: { year: 33, span: 80, obs: { sj_grove_1: 22 }, bag: { herb: 1, tally: 1 } },
    };
    const l = life.ensure(old);
    ok('Ⅶ-1 老档补出 shijing 白纸', l.shijing && l.shijing.runs === 0 && l.shijing.run === null && Array.isArray(l.shijing.history));
    eq('Ⅶ-2 老档原有年份/观景录不动', [l.year, l.obs.sj_grove_1, l.bag.herb], [33, 22, 1]);
    const bad = {
      merit: 0, done: {}, spirit: null,
      life: { year: 20, span: 80, shijing: { runs: 'x', tokens: -5, lamps: 99, history: 'bad', run: { scene: 'nowhere', v: 1 } } },
    };
    life.ensure(bad);
    ok('Ⅶ-3 坏 shijing 字段收回合法值', bad.life.shijing.runs === 0 && bad.life.shijing.lamps === R.lampMax && Array.isArray(bad.life.shijing.history) && bad.life.shijing.run === null, fmt(bad.life.shijing));
  }
  {
    // 三信物换宝
    const st = makeState(71);
    st.life.bag.tally = 2;
    const r0 = life.exchangeShijingTreasure(st);
    ok('Ⅶ-4 不足 3 信物换不了且不扣', r0.ok === false && st.life.bag.tally === 2);
    st.life.bag.tally = 5;
    const before = { lingshi: st.life.lingshi, merit: st.merit, wu: st.life.wu, herb: st.life.bag.herb };
    const r1 = life.exchangeShijingTreasure(st, () => 0.1);
    ok('Ⅶ-5 3 信物换宝成功', r1.ok && st.life.bag.tally === 2 && r1.namedId && st.life.shijing.extras === 1, fmt(r1));
    ok('Ⅶ-6 宝匣资源到账', st.life.lingshi === before.lingshi + TREASURE_BOX.lingshi
      && st.merit === before.merit + TREASURE_BOX.merit
      && st.life.wu === before.wu + TREASURE_BOX.wu
      && st.life.bag.herb >= before.herb + TREASURE_BOX.herb);
    ok('Ⅶ-7 宝匣有名物进 items 且主系统认得', items.count(st, r1.namedId) >= 1 && !!items.BY_ID[r1.namedId], `${r1.namedId} ×${items.count(st, r1.namedId)}`);
    const r2 = life.exchangeShijingTreasure(st);
    ok('Ⅶ-8 余 2 件不能再换', r2.ok === false && st.life.shijing.extras === 1);
  }
  {
    // 药 → G-03 炼丹
    const st = makeState(72);
    st.life.bag.herb = 0;
    const rng = seqRng([0.01, 0.01, 0.01]);
    const run = explore.createRun(st, { fresh: true, rng });
    run.favored = 'grove';
    explore.choose(st, run, 'enter:grove', rng);
    explore.choose(st, run, 'observe', rng);
    explore.choose(st, run, 'grove:herb', rng);
    explore.choose(st, run, 'exit', rng);
    explore.settle(st, run);
    const recipe = RECIPES.find((r) => r.id === 'r_liaoshang');
    const can = alchemy.canCraft(st, recipe, 'wen');
    ok('Ⅶ-9 后山采的药能直接进炼丹房开炉', st.life.bag.herb >= 2 && can.ok, `herb=${st.life.bag.herb} can=${can.ok} ${can.why || ''}`);
  }
  {
    // 信物折道行/渡劫
    const st = makeState(73);
    const base = life.daoOf(st);
    st.life.bag.tally = 3;
    const withTally = life.daoOf(st);
    ok('Ⅶ-10 信物折进主账本道行', withTally > base, `${base} -> ${withTally}`);
    ok('Ⅶ-11 信物进渡劫成功率', life.tribScore(st, 0.4) > life.tribScore(makeState(73), 0.4));
  }
  {
    // 失败落伤影响闭关/渡劫（woundPenalty）
    const st = makeState(74);
    const before = life.woundPenalty(st);
    life.addWound(st, { name: '测试旧伤', years: 2, pen: 0.15 });
    ok('Ⅶ-12 后山落伤拖慢主账本', life.woundPenalty(st) > before && life.woundPenalty(st) >= 0.15, `${before} -> ${life.woundPenalty(st)}`);
  }
  {
    // 存档写入/恢复：持久化进行中一趟，再读出继续结算
    const st = makeState(75);
    const rng = seqRng([0.01, 0.01, 0.01]);
    const run = explore.createRun(st, { fresh: true, rng });
    explore.choose(st, run, 'enter:grove', rng);
    explore.choose(st, run, 'observe', rng);
    const raw = JSON.stringify(st);
    const back = JSON.parse(raw);
    life.ensure(back);
    eq('Ⅶ-13 读档恢复进行中的趟', [back.life.shijing.run.scene, back.life.shijing.run.stamina], ['grove', run.stamina]);
    const res = explore.choose(back, back.life.shijing.run, 'exit', seqRng([0.01]));
    const sum = explore.settle(back, back.life.shijing.run);
    ok('Ⅶ-14 读档后能直接出山结算', res.ok && sum.ok && sum.years === 1 && back.life.shijing.run === null && back.life.shijing.runs === 1);
  }
  {
    // 构筑/首世：生活里的道行与 summary
    const st = makeState(76);
    const s0 = life.shijingSummary(st);
    ok('Ⅶ-15 shijingSummary 给主面板只读数据', s0.runs === 0 && s0.tally === 0 && s0.active === false && s0.lamps === 0);
  }
}

/* ============================ Ⅷ. 模拟 ============================ */
function autoStrategy(st, seed) {
  const rng = prng(seed);
  const run = explore.createRun(st, { fresh: true, rng });
  const log = [];
  const step = (id) => {
    if (!run || run.done) return null;
    if (!explore.choiceIds(st, run).includes(id)) return null;
    const out = explore.choose(st, run, id, rng);
    log.push({ id, ok: out.ok });
    if (out.battle) {
      const { duel, settle } = autoDuel(st, out.battle, rng);
      explore.resolveBattle(st, run, { outcome: duel.over, duel, settle });
    }
    return out;
  };
  // 三步：取雾林、点灯、拓碑；气力不够就歇一次；目标 3 信物
  for (const id of ['enter:grove', 'observe', 'token:grove', 'grove:herb', 'back']) step(id);
  if (run.stamina <= 7 && !run.restUsed) step('back:rest');
  for (const id of ['enter:burn', 'burn:lamp', 'burn:lamp', 'burn:lamp', 'back']) step(id);
  for (const id of ['enter:deep', 'observe', 'token:deep', 'back']) step(id);
  // 若还缺一件，试心渊（斗法）或再入深处补拓
  if (!run.done) {
    if (!run.tokens.abyss && run.stamina >= 4) {
      step('enter:abyss'); step('demon:duel');
      for (const sc of SCENE_ORDER) {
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
  if (run && !run.done) step('exit');
  if (!run.done) { run.done = true; run.fail = run.fail || 'stamina'; }
  const sum = explore.settle(st, run);
  return { sum, steps: log.length, tokens: sum.tokenCount };
}

function partSim() {
  section('Ⅷ. 模拟：多种子整局 / 可复现 / 三信物可达');
  const seeds = [901, 1777, 4093, 8017, 12011];
  const rows = [];
  for (const seed of seeds) {
    const st = makeState(seed);
    const r = withSeed(seed, () => autoStrategy(st, seed));
    const bad = finite(st);
    rows.push({ seed, tokens: r.tokens, fail: r.sum.fail, years: r.sum.years, merit: r.sum.merit, lingshi: r.sum.lingshi, steps: r.steps, bad: bad.length });
    ok(`Ⅷ seed ${seed} 整局可跑完`, r.sum.ok && bad.length === 0,
      `信物 ${r.tokens} · 步 ${r.steps} · 年 ${r.sum.years} · 道行 +${r.sum.merit} · 灵石 +${r.sum.lingshi} · fail=${r.sum.fail || '无'}`);
  }
  ok('Ⅷ-1 五个种子都结算成功', rows.every((r) => r.tokens >= 1 && r.years >= 1), rows.map((r) => r.tokens).join('/'));
  ok('Ⅷ-2 至少两个种子凑齐 3 信物', rows.filter((r) => r.tokens >= 3).length >= 2, rows.map((r) => r.tokens).join('/'));
  ok('Ⅷ-3 结算数值健康（无 NaN/负数）', rows.every((r) => r.bad === 0));
  ok('Ⅷ-4 入山次数统计正确', seeds.every((seed) => {
    const st = makeState(seed);
    withSeed(seed, () => autoStrategy(st, seed));
    return st.life.shijing.runs === 1 && st.life.shijing.history.length === 1;
  }));
  // 可复现：同一 seed 两次结果一致
  const a = makeState(4321);
  const b = makeState(4321);
  const ra = withSeed(4321, () => autoStrategy(a, 4321));
  const rb = withSeed(4321, () => autoStrategy(b, 4321));
  eq('Ⅷ-5 同种子结果可复现', [ra.tokens, ra.sum.fail, ra.sum.merit, ra.sum.lingshi], [rb.tokens, rb.sum.fail, rb.sum.merit, rb.sum.lingshi]);
  // 今日风顺随种子变化（不是写死）
  const favoreds = new Set([101, 7919, 12011, 31337, 65537].map((seed) => {
    const st = makeState(seed);
    return explore.createRun(st, { fresh: true, rng: prng(seed) }).favored;
  }));
  ok('Ⅷ-6 今日风顺不是写死一条路', favoreds.size >= 2, [...favoreds].join('/'));
}

partData();
partStartRoutes();
partObserve();
partRewards();
partBattle();
partFailure();
partIntegration();
partSim();

console.log(`\n===== ${passN} PASS / ${failN} FAIL =====`);
if (failN) {
  console.log('FAILED:', fails.join(' | '));
  process.exit(1);
}
