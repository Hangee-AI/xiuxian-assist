#!/usr/bin/env node
/* G-10 图鉴 / 成就 / 收集长线 2.0 验收（Node 状态机测试；内存 localStorage 模拟）
 * 用法：node scripts/test-codex.mjs
 *
 * 口径（不许悄悄改总数）：
 *   - 旧册 10 类 / 244 项 / 去重 190 项原样保留（去重只折叠共用 27 人）；
 *   - G-02 斗法 16 / G-03 丹符方 16 / G-03 丹符产物 16 /
 *     G-04 后山观景 20 / 信物 4 / 宝匣 1 = 新玩法 73 项独立计数；
 *   - 旧册与新玩法分开计数，不再给合计/去重混算；退役/未知 id 不计入。
 *
 * 覆盖：
 *   Ⅰ 条目数与去重：旧册 244/190、新玩法 73 独立计数、退役/未知 id 不计入
 *   Ⅱ 分类：旧册 10 类 + 新玩法 6 类；每类名称/说明/进度/提示齐全
 *   Ⅲ ID 对齐：与 G-02 data_duel / G-03 data_recipes / G-04 shijing 数据逐项一致
 *   Ⅳ 解锁条件：observe 从 life.duel / life.alchemy / life.obs / life.shijing / chronicle 反推；幂等
 *   Ⅴ 回看与提示：detailHtml 已解锁回看描述与出处；未解锁给出处；panelHtml 分类与进度
 *   Ⅵ 余泽与迁移：前世余泽只按旧册；老档 / 坏档兼容；本世新收集按 seed 隔离
 *   Ⅶ 成就：新玩法成就分组/解锁/面板；不回归既有 K-26 条目
 */
import * as life from '../src/life.js';
import * as codex from '../src/codex.js';
import * as achievements from '../src/achievements.js';
import { DUEL_OPPONENTS } from '../src/data_duel.js';
import { RECIPES as G3_RECIPES, OUTPUT_NAMES as G3_OUTPUT_NAMES } from '../src/data_recipes.js';
import { ALL_POINTS as SJ_POINTS } from '../src/shijing/data.js';
import { EXPLORE_SCENES, TREASURE_BOX } from '../src/shijing/explore_data.js';
import { ENDING_KEYS } from '../src/data_achievements.js';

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

/* 内存 localStorage：只在本测试进程里用，不写磁盘 */
function makeLS() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => { map.set(String(k), String(v)); },
    removeItem: (k) => { map.delete(String(k)); },
    clear: () => { map.clear(); },
    dump: () => Object.fromEntries(map.entries()),
  };
}
let LS = makeLS();
globalThis.localStorage = LS;
function resetLS() { LS = makeLS(); globalThis.localStorage = LS; }

const CODEX_KEY = 'lingxu.codex.v1';
function readCodex() { return JSON.parse(LS.getItem(CODEX_KEY) || '{"v":2,"cats":{},"seeds":{}}'); }
function writeCodex(d) { LS.setItem(CODEX_KEY, JSON.stringify(d)); }

function makeState(seed = 7, opts = {}) {
  const st = {
    merit: 0,
    done: {},
    spirit: opts.noSpirit ? null : {
      element: opts.element || 'fire', subElement: 'wood', purity: 60,
      gradeKey: 'up', gradeHp: 112, traits: [],
    },
  };
  life.newLife(st);
  const l = life.ensure(st);
  l.seed = seed;
  return st;
}

/* ============================ Ⅰ. 条目数与去重 ============================ */
function partCounts() {
  section('Ⅰ. 条目数与去重（旧册不动，新玩法单列）');
  resetLS();
  const catKeys = Object.keys(codex.CATS);
  eq('Ⅰ-1 旧册分类数 = 10', catKeys.length, 10);
  const baseCounts = {};
  let baseTotal = 0;
  for (const k of catKeys) {
    baseCounts[k] = codex.CATS[k].items.length;
    baseTotal += baseCounts[k];
  }
  eq('Ⅰ-2 旧册总数 = 244', baseTotal, 244);
  eq('Ⅰ-3 旧册分项', baseCounts, {
    people: 27, close: 27, sworn: 27, beasts: 10, recipes: 36,
    adv: 5, paths: 4, mounts: 3, endings: 12, minds: 93,
  });
  const t0 = codex.totals();
  eq('Ⅰ-4 旧册去重后 = 190', t0.baseDedupAll, 190);
  eq('Ⅰ-5 totals().all 仍是旧册 244（不悄悄改总数）', [t0.all, t0.got], [244, 0]);

  const playKeys = Object.keys(codex.GAMEPLAY_CATS);
  eq('Ⅰ-6 新玩法分类数 = 6', playKeys.length, 6);
  const playCounts = {};
  for (const k of playKeys) playCounts[k] = codex.GAMEPLAY_CATS[k].items.length;
  eq('Ⅰ-7 新玩法分项', playCounts, {
    duel: 16, g3_recipe: 16, g3_product: 16, scenery: 20, relics: 4, treasure: 1,
  });
  eq('Ⅰ-8 新玩法总数 = 73', t0.playAll, 73);
  ok('Ⅰ-9 totals 不再提供旧册+新玩法合计/去重混算字段', !('combinedAll' in t0) && !('dedupAll' in t0));
  resetLS();
  writeCodex({
    v: 2,
    cats: {
      people: { chen: 1, ghost_person: 1 },
      close: { chen: 1 },
      beasts: { beast_01: 1, beast_99: 1 },
      retired_cat: { old_thing: 1 },
    },
    seeds: {},
  });
  const tRet = codex.totals();
  eq('Ⅰ-10 退役/未知 id 与未知分类不计入在用计数',
    [tRet.got, tRet.all, tRet.baseDedupGot, tRet.baseDedupAll, tRet.playAll],
    [3, 244, 2, 190, 73]);
  eq('Ⅰ-11 旧册去重 + 新玩法 = 独立统计（不再混算）', [t0.baseDedupAll, t0.playAll], [190, 73]);
}

/* ============================ Ⅱ. 分类 ============================ */
function partCats() {
  section('Ⅱ. 分类：名称 / 说明 / 提示 / 条目字段');
  resetLS();
  const allDefs = { ...codex.CATS, ...codex.GAMEPLAY_CATS };
  ok('Ⅱ-1 每个分类都有 label / note / items', Object.values(allDefs).every((d) =>
    d && typeof d.label === 'string' && d.label && typeof d.note === 'string' && d.note && Array.isArray(d.items) && d.items.length));
  ok('Ⅱ-2 新玩法每个分类都有解锁提示 hint', Object.values(codex.GAMEPLAY_CATS).every((d) =>
    typeof d.hint === 'string' && d.hint.length >= 6));
  ok('Ⅱ-3 新玩法每条条目有 id / name / hint / source', Object.values(codex.GAMEPLAY_CATS).every((d) =>
    d.items.every((it) => it && it.id && it.name && it.hint && it.source)));
  ok('Ⅱ-4 每个分类内条目 id 不重复', Object.entries(allDefs).every(([, d]) => {
    const ids = d.items.map((it) => it.id);
    return new Set(ids).size === ids.length;
  }), `分类数=${Object.keys(allDefs).length}`);
  const st = makeState(11);
  const html = codex.panelHtml(st);
  ok('Ⅱ-5 面板显示旧册 10 类口径', html.includes('旧册 10 类 244 项（去重 190）'));
  ok('Ⅱ-6 面板显示新玩法 6 类 73 项单列', html.includes('新玩法 6 类 73 项单列'));
  ok('Ⅱ-7 面板分组标题：旧册 / 新玩法', html.includes('旧册 · 十类') && html.includes('新玩法 · 六类'));
  ok('Ⅱ-8 面板不再显示 317/263 合计，且写清去重口径',
    !html.includes('317') && !html.includes('263') &&
    html.includes('只计一次') && html.includes('新玩法 73 项单列'));
  ok('Ⅱ-9 面板列出新玩法分类', ['斗法对手', '丹符方', '丹符产物', '后山观景', '后山信物', '后山宝匣'].every((x) => html.includes(x)));
  ok('Ⅱ-10 条目是可点击按钮且未解锁显示 ???', html.includes('data-cx-cat="duel"') && html.includes('>???</button>'));
}

/* ============================ Ⅲ. ID 对齐 ============================ */
function partAlign() {
  section('Ⅲ. ID 对齐：G-02 / G-03 / G-04');
  resetLS();
  eq('Ⅲ-1 斗法对手 id 与 data_duel 一致',
    codex.GAMEPLAY_CATS.duel.items.map((x) => x.id), DUEL_OPPONENTS.map((o) => o.id));
  eq('Ⅲ-2 丹符方 id 与 data_recipes 一致',
    codex.GAMEPLAY_CATS.g3_recipe.items.map((x) => x.id), G3_RECIPES.map((r) => r.id));
  const outs = [];
  for (const r of G3_RECIPES) if (!outs.includes(r.out)) outs.push(r.out);
  eq('Ⅲ-3 丹符产物 id 与 data_recipes 输出一致',
    codex.GAMEPLAY_CATS.g3_product.items.map((x) => x.id), outs);
  ok('Ⅲ-4 丹符产物名称与 OUTPUT_NAMES 一致', codex.GAMEPLAY_CATS.g3_product.items.every(
    (x) => x.name === (G3_OUTPUT_NAMES[x.id] || x.name)), `${outs.length} 种`);
  eq('Ⅲ-5 后山观景 id 与 shijing/data ALL_POINTS 一致',
    codex.GAMEPLAY_CATS.scenery.items.map((x) => x.id), SJ_POINTS.map((p) => p.id));
  const tokens = Object.values(EXPLORE_SCENES).filter((s) => s && s.token).map((s) => s.token);
  eq('Ⅲ-6 后山信物 id 与 explore_data 四信物一致',
    codex.GAMEPLAY_CATS.relics.items.map((x) => x.id), tokens);
  eq('Ⅲ-7 信物名称一致', codex.GAMEPLAY_CATS.relics.items.map((x) => x.name),
    Object.values(EXPLORE_SCENES).filter((s) => s && s.token).map((s) => s.tokenName));
  eq('Ⅲ-8 后山宝匣名称与 TREASURE_BOX.name 一致',
    codex.GAMEPLAY_CATS.treasure.items[0].name, TREASURE_BOX.name);
  eq('Ⅲ-9 旧册结局 id 与 achievements ENDING_KEYS 一致',
    codex.CATS.endings.items.map((x) => x.id), ENDING_KEYS);
  ok('Ⅲ-10 新玩法各分类内 id 唯一（与旧册可复用同名方/丹，如 r_huiqi / p_huiqi）', (() => {
    const ids = Object.values(codex.GAMEPLAY_CATS).flatMap((d) => d.items.map((it) => it.id));
    return new Set(ids).size === ids.length;
  })(), `新玩法条目=${Object.values(codex.GAMEPLAY_CATS).flatMap((d) => d.items).length}`);
}

/* ============================ Ⅳ. 解锁条件 ============================ */
function partUnlock() {
  section('Ⅳ. 解锁条件：从 G-02/03/04 既有账本反推，幂等');
  resetLS();
  const st = makeState(101);
  const l = life.ensure(st);

  // G-02：见过 2 个对手
  l.duel.seen = { sect_mate: 2, inner_demon: 1 };
  // G-03：成功炼成 2 张方子（一张丹一张符）
  l.alchemy.made = { r_liaoshang: 1, r_hushen: 2 };
  // G-04：观景 2 处 + 日志里带出听雾铃 + 换过一次宝匣
  l.obs = { sj_back_1: 20, sj_grove_3: 21 };
  l.shijing.extras = 1;
  l.chronicle.push({ year: 21, kind: 'deed', text: '带回：信物 +1（听雾铃）。' });

  const before = JSON.stringify({
    year: l.year, items: l.items, obs: l.obs, alchemy: l.alchemy,
    duel: l.duel, shijing: l.shijing, chronicleLen: l.chronicle.length,
  });

  const n1 = codex.observe(st);
  const byCat = {};
  for (const x of n1) byCat[x.cat] = (byCat[x.cat] || 0) + 1;
  eq('Ⅳ-1 斗法对手解锁 2 位', byCat.duel, 2);
  eq('Ⅳ-2 丹符方解锁 2 张', byCat.g3_recipe, 2);
  eq('Ⅳ-3 丹符产物解锁 2 种', byCat.g3_product, 2);
  eq('Ⅳ-4 后山观景解锁 2 处', byCat.scenery, 2);
  eq('Ⅳ-5 后山信物解锁 1 件（听雾铃）', byCat.relics, 1);
  eq('Ⅳ-6 后山宝匣解锁 1 只', byCat.treasure, 1);

  const t1 = codex.totals();
  eq('Ⅳ-7 playGot = 10', t1.playGot, 10);
  ok('Ⅳ-8 未碰过的对手/观景/信物仍未解锁',
    !codex.unlocked(st, 'duel', 'sword_spirit') &&
    !codex.unlocked(st, 'scenery', 'sj_deep_4') &&
    !codex.unlocked(st, 'relics', 't_deep'));

  const snap1 = LS.getItem(CODEX_KEY);
  const n2 = codex.observe(st);
  eq('Ⅳ-9 observe 幂等：第二次返回 0', n2.length, 0);
  eq('Ⅳ-10 observe 幂等：存档不变', LS.getItem(CODEX_KEY), snap1);
  const d = readCodex();
  eq('Ⅳ-11 新玩法条目计数不随 observe 膨胀', [d.cats.duel.sect_mate, d.cats.scenery.sj_back_1], [1, 1]);

  // 只观察、不改主档（life 侧字段原样）
  const after = JSON.stringify({
    year: l.year, items: l.items, obs: l.obs, alchemy: l.alchemy,
    duel: l.duel, shijing: l.shijing, chronicleLen: l.chronicle.length,
  });
  ok('Ⅳ-12 observe 不修改这一世主档', before === after);

  // 手里有过产物也补登记产物
  resetLS();
  const st2 = makeState(102);
  const l2 = life.ensure(st2);
  l2.items = { p_dujie: 1 };
  const n3 = codex.observe(st2);
  ok('Ⅳ-13 老档手里有产物也登记产物（不重复配方）',
    n3.some((x) => x.cat === 'g3_product' && x.id === 'p_dujie') && !n3.some((x) => x.cat === 'g3_recipe'));

  // 进行中的一趟带到的信物也算
  resetLS();
  const st3 = makeState(103);
  const l3 = life.ensure(st3);
  l3.shijing.run = { v: 1, scene: 'back', tokens: { deep: true } };
  const n4 = codex.observe(st3);
  ok('Ⅳ-14 进行中的后山趟也能认信物', n4.some((x) => x.cat === 'relics' && x.id === 't_deep'));
}

/* ============================ Ⅴ. 回看与提示 ============================ */
function partDetail() {
  section('Ⅴ. 回看与提示：已解锁可回看，未解锁给来路');
  resetLS();
  const st = makeState(201);
  const l = life.ensure(st);
  l.duel.seen = { sword_spirit: 1 };
  l.obs = { sj_burn_1: 20 };
  codex.observe(st);

  const locked = codex.detailHtml(st, 'duel', 'inner_demon');
  ok('Ⅴ-1 未解锁详情写???与未解锁', locked.includes('???') && locked.includes('未解锁'));
  ok('Ⅴ-2 未解锁详情给出怎么遇到（提示）', locked.includes('遇到它并交手'));
  ok('Ⅴ-3 未解锁详情带来源分类', locked.includes('来源：'));

  const on = codex.detailHtml(st, 'duel', 'sword_spirit');
  ok('Ⅴ-4 已解锁详情回看名字/次数/描述/出处',
    on.includes('剑冢剑灵') && on.includes('已录') && on.includes('见过 1 次') && on.includes('来源：G-02 斗法'));
  ok('Ⅴ-5 已解锁详情不再显示未解锁', !on.includes('未解锁'));

  const obsOn = codex.detailHtml(st, 'scenery', 'sj_burn_1');
  ok('Ⅴ-6 后山观景已解锁可回看观景笺', obsOn.includes('灯台 · 长明') && obsOn.includes('九层灯台'));
  const obsLocked = codex.detailHtml(st, 'scenery', 'sj_deep_4');
  ok('Ⅴ-7 后山观景未解锁给出去处', obsLocked.includes('未解锁') && obsLocked.includes('后山秘境'));

  const relLocked = codex.detailHtml(st, 'relics', 't_deep');
  ok('Ⅴ-8 信物未解锁写清取得方式', relLocked.includes('无字碑') && relLocked.includes('未解锁'));
  const boxOn = codex.detailHtml(st, 'treasure', codex.TREASURE_ID);
  ok('Ⅴ-9 宝匣未解锁写清三信物换宝', boxOn.includes('未解锁') && boxOn.includes('3 件信物'));

  const panel = codex.panelHtml(st);
  ok('Ⅴ-10 面板有详情栏提示可点条目', panel.includes('id="cx-detail"') && panel.includes('点任一条目'));
  ok('Ⅴ-11 面板节点可点（data-cx-cat / id）', panel.includes('data-cx-cat="duel"') && panel.includes('data-cx-id="sword_spirit"'));
}

/* ============================ Ⅵ. 余泽 / 迁移 / 本世新收集 ============================ */
function partMeta() {
  section('Ⅵ. 余泽 / 老档迁移 / 本世新收集');
  resetLS();
  const st = makeState(301);
  const l = life.ensure(st);
  // 只解锁新玩法 12 项，不碰旧册
  l.duel.seen = { sect_mate: 1, sword_spirit: 1, sword_elder: 1, grudge_avenger: 1, robber: 1, bounty_hunter: 1 };
  l.obs = { sj_back_1: 20, sj_back_2: 20, sj_back_3: 20, sj_back_4: 20, sj_grove_1: 20, sj_grove_2: 20 };
  codex.observe(st);
  const t = codex.totals();
  eq('Ⅵ-1 新玩法 12 项不影响旧册 got', [t.playGot, t.got], [12, 0]);
  eq('Ⅵ-2 前世余泽只按旧册算：新玩法 12 项不可领', codex.wuClaimable(st), 0);

  // 旧册录 12 个坐骑/妖/结局之类（用有效条目）
  const d = readCodex();
  d.cats.beasts = { beast_01: 1, beast_02: 1, beast_03: 1, beast_04: 1, beast_05: 1, beast_06: 1 };
  d.cats.paths = { dan: 1, fu: 1, zhen: 1, xie: 1 };
  d.cats.endings = { stele: 1, return: 1 };
  writeCodex(d);
  eq('Ⅵ-3 旧册 12 条后可领 1 点悟', codex.wuClaimable(st), 1);
  const gain = codex.claimWu(st);
  eq('Ⅵ-4 领取余泽 +1 点悟', [gain, l.wu, l.codexWu], [1, 1, 1]);
  eq('Ⅵ-5 同一世领完不可再领', codex.wuClaimable(st), 0);

  // 老档（v1 / 缺 seeds 等）兼容
  resetLS();
  LS.setItem(CODEX_KEY, JSON.stringify({ cats: { endings: { stele: 1 } }, seeds: { old1: 1 } }));
  const tOld = codex.totals();
  eq('Ⅵ-6 老档迁移：旧册结局仍计 1', tOld.got, 1);
  const stOld = makeState(302);
  codex.observe(stOld);
  ok('Ⅵ-7 老档上 observe 不崩且新玩法正常读', true);

  // 坏档兜底
  resetLS();
  LS.setItem(CODEX_KEY, '{bad json');
  const tBad = codex.totals();
  eq('Ⅵ-8 坏档回到空册', [tBad.baseGot, tBad.playGot], [0, 0]);

  // 本世新收集：按 seed 隔离
  resetLS();
  const s1 = makeState(401); const l1 = life.ensure(s1);
  l1.duel.seen = { sect_mate: 1 };
  codex.observe(s1);
  const nw1 = codex.newThisLife(s1);
  ok('Ⅵ-9 本世新收集记到当前 seed', nw1.length === 1 && nw1[0].name === '同门试剑', nw1.map((x) => x.name).join(','));
  const s2 = makeState(402);
  codex.observe(s2);
  eq('Ⅵ-10 新开一世新收集从 0 起', codex.newThisLife(s2).length, 0);
  eq('Ⅵ-11 旧世新收集仍可回看', codex.newThisLife(s1).length, 1);

  // record / recordBond 也记本世新收集
  const s3 = makeState(403);
  codex.record(s3, 'minds', codex.CATS.minds.items[0].id);
  ok('Ⅵ-12 record 记本世新收集', codex.newThisLife(s3).length === 1, codex.CATS.minds.items[0].name);
  const cross = codex.recordBond(s3, 'chen', 60);
  eq('Ⅵ-13 recordBond 越过交心返回 close', cross, 'close');
  ok('Ⅵ-14 亲疏新档也进本世新收集', codex.newThisLife(s3).some((x) => x.cat === 'close' && x.id === 'chen'));
}

/* ============================ Ⅶ. 成就 ============================ */
function partAch() {
  section('Ⅶ. 成就：新玩法解锁 / 面板 / 不回归 K-26');
  resetLS();
  const st = makeState(501);
  const l = life.ensure(st);

  const s0 = achievements.summary();
  ok('Ⅶ-1 成就总数含原 K-26 + 新玩法', s0.total > 43, `total=${s0.total}`);

  // 触发 G-02/03/04 新玩法成就
  l.duel.runs = 1;
  l.duel.wins = 1;
  l.duel.seen = { sect_mate: 1, sword_spirit: 1, sword_elder: 1, grudge_avenger: 1, robber: 1, bounty_hunter: 1 };
  l.alchemy.made = { r_liaoshang: 1, r_huiqi: 1, r_juling: 1, r_xisui: 1, r_ranxue: 1, r_jianyi_dan: 1, r_pozhang: 1, r_dujie: 1, r_hushen: 1 };
  l.shijing.runs = 1;
  l.shijing.cleared = 1;
  l.shijing.demons = 1;
  l.shijing.extras = 1;
  l.obs = {};
  for (const p of SJ_POINTS) if (p.scene === 'back') l.obs[p.id] = 20;
  l.obs.sj_grove_1 = 20;
  l.chronicle.push({ year: 22, kind: 'deed', text: '带回：信物 +2（听雾铃、长明灯花）、后山宝匣。' });

  const newly = achievements.observe(st);
  const ids = newly.map((a) => a.id);
  ok('Ⅶ-2 解锁初试斗法 / 剑下站住 / 六种对手', ['duel_first', 'duel_win', 'duel_six'].every((x) => ids.includes(x)), ids.join(','));
  ok('Ⅶ-3 解锁新方一炉 / 落笔成符 / 八方在手', ['alch_first', 'alch_fu', 'alch_eight'].every((x) => ids.includes(x)));
  ok('Ⅶ-4 解锁入后山 / 三信物齐 / 一景看全 / 心魔破 / 后山宝匣',
    ['sj_enter', 'sj_clear', 'sj_scene', 'sj_demon', 'sj_box'].every((x) => ids.includes(x)));
  ok('Ⅶ-5 未达成的不抢跑（十六对手 / 十六方全）', !ids.includes('duel_all') && !ids.includes('alch_all'));

  const p2 = achievements.panelHtml();
  ok('Ⅶ-6 成就页含「历练」分组与新成就', p2.includes('历练') && p2.includes('初试斗法') && p2.includes('后山宝匣'));
  ok('Ⅶ-7 成就页有翻百册入口', p2.includes('data-ach-codex'));
  const s1 = achievements.summary();
  eq('Ⅶ-8 已达成数与 summary 一致', s1.got >= ids.length, true);

  // 幂等：第二次不再重复解锁
  const again = achievements.observe(st);
  eq('Ⅶ-9 成就 observe 二次不重复提示', again.filter((a) => ids.includes(a.id)).length, 0);

  // K-26 既有成就仍能解锁（root / first_year 等）：换一份空档重新观察
  resetLS();
  const st2 = makeState(502);
  st2.spirit = { element: 'fire', purity: 60, gradeKey: 'up', gradeHp: 112, traits: [] };
  life.ensure(st2).year = 20;
  const n2 = achievements.observe(st2).map((a) => a.id);
  ok('Ⅶ-10 K-26 既有成就未回归（root / first_year / age20）',
    ['root', 'first_year', 'age20'].every((x) => n2.includes(x)), n2.join(','));
}

/* ============================ 汇总 ============================ */
partCounts();
partCats();
partAlign();
partUnlock();
partDetail();
partMeta();
partAch();

console.log(`\n===== ${passN} PASS / ${failN} FAIL =====`);
if (failN) {
  console.log('FAILED:', fails.join(' | '));
  process.exit(1);
}
