#!/usr/bin/env node
/* W7-CX 图鉴数字口径逐项断言：
 * 1) Node 侧实际统计值（与采集脚本相同固定存档）；
 * 2) 读取 docs/review/w7/CX/after/display.json，逐项比对页面显示数字 == 实际统计；
 * 3) 改前含 317/263/331/277，改后不得再出现；退役/未知 id 不计入在用计数。
 * 用法：node docs/review/w7/CX/tools/assert_numbers.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import * as codex from '../../../../../src/codex.js';
import * as life from '../../../../../src/life.js';

const HERE = import.meta.dirname;
const OUT = path.resolve(HERE, '..');
const SEED = {
  v: 2,
  cats: {
    people: { chen: 1, shen: 2, nvzi: 1 },
    close: { chen: 1 },
    beasts: { beast_01: 1, beast_02: 3 },
    recipes: { r_huiqi: 1, r_ninglu: 2 },
    paths: { dan: 1, fu: 1 },
    endings: { stele: 1 },
    minds: { xiaoman_map: 1, baitang_map: 1 },
    duel: { sect_mate: 1, sword_spirit: 2 },
    g3_recipe: { r_liaoshang: 1, r_huiqi: 1 },
    g3_product: { p_liaoshang: 1 },
    scenery: { sj_back_1: 20 },
    relics: { t_grove: 1 },
    treasure: { shijing_box: 1 },
  },
  seeds: { 'cx-seed': 1 },
};

const mem = new Map();
globalThis.localStorage = {
  getItem: (k) => (mem.has(k) ? mem.get(k) : null),
  setItem: (k, v) => mem.set(String(k), String(v)),
  removeItem: (k) => mem.delete(String(k)),
  clear: () => mem.clear(),
};
localStorage.setItem('lingxu.codex.v1', JSON.stringify(SEED));

let pass = 0, fail = 0;
function ok(name, cond, detail = '') {
  if (cond) { pass++; console.log(`PASS ${name}${detail ? ` · ${detail}` : ''}`); }
  else { fail++; console.log(`FAIL ${name}${detail ? ` · ${detail}` : ''}`); }
}
function eq(name, got, want) {
  ok(name, JSON.stringify(got) === JSON.stringify(want), `got=${JSON.stringify(got)} want=${JSON.stringify(want)}`);
}

const t = codex.totals();
const oldRaw = Object.values(codex.CATS).reduce((n, d) => n + d.items.length, 0);
const playRaw = Object.values(codex.GAMEPLAY_CATS).reduce((n, d) => n + d.items.length, 0);
const oldSeen = {};
for (const k of Object.keys(codex.CATS)) {
  const b = SEED.cats[k] || {};
  oldSeen[k] = codex.CATS[k].items.filter((it) => b[it.id]).length;
}
const playSeen = {};
for (const k of Object.keys(codex.GAMEPLAY_CATS)) {
  const b = SEED.cats[k] || {};
  playSeen[k] = codex.GAMEPLAY_CATS[k].items.filter((it) => b[it.id]).length;
}

/* ---------- 1. 实际统计值 ---------- */
console.log('== 1. 实际统计值（固定存档） ==');
eq('A01 旧册明细总数', t.baseAll, 244);
eq('A02 旧册去重总数', t.baseDedupAll, 190);
eq('A03 新玩法总数', t.playAll, 73);
eq('A04 旧册明细已收', t.baseGot, Object.values(oldSeen).reduce((a, b) => a + b, 0));
eq('A05 旧册去重已收', t.baseDedupGot, 12);
eq('A06 新玩法已收', t.playGot, Object.values(playSeen).reduce((a, b) => a + b, 0));
eq('A07 旧册去重差值 = 27×2', t.baseAll - t.baseDedupAll, 27 * 2);
ok('A08 totals 不再返回合计/去重混算字段', !('combinedAll' in t) && !('dedupAll' in t));
eq('A09 旧册各类实际已收', oldSeen, {
  people: 3, close: 1, sworn: 0, beasts: 2, recipes: 2, adv: 0, paths: 2, mounts: 0, endings: 1, minds: 2,
});
eq('A10 新玩法各类实际已收', playSeen, {
  duel: 2, g3_recipe: 2, g3_product: 1, scenery: 1, relics: 1, treasure: 1,
});

/* 历史/重叠审计（口径写清楚用） */
const oldIds = Object.values(codex.CATS).flatMap((d) => d.items.map((x) => x.id));
const playIds = Object.values(codex.GAMEPLAY_CATS).flatMap((d) => d.items.map((x) => x.id));
const oldUniq = new Set(oldIds);
const playUniq = new Set(playIds);
const cross = [...oldUniq].filter((id) => playUniq.has(id));
ok('A11 旧册按全局 id 去重会是 189（people:fu 与 paths:fu 同名不同条）', oldUniq.size === 189,
  `unique=${oldUniq.size}`);
ok('A12 旧册 36 方术与新玩法 16 丹符方有 6 个同 id', cross.length === 6, cross.join(','));
ok('A13 旧册去重口径只折叠 27 人（不按全局 id 合并 paths:fu）', t.baseDedupAll === 190 && oldUniq.size === 189);

/* 退役/未知 id */
localStorage.setItem('lingxu.codex.v1', JSON.stringify({
  v: 2,
  cats: {
    people: { chen: 1, ghost_person: 1 },
    close: { chen: 1 },
    beasts: { beast_01: 1, beast_99: 1 },
    retired_cat: { old_thing: 1 },
    duel: { sect_mate: 1, retired_foe: 1 },
  },
  seeds: {},
}));
const tr = codex.totals();
eq('A14 退役/未知 id + 未知分类均不计入在用计数',
  [tr.baseGot, tr.baseAll, tr.baseDedupGot, tr.baseDedupAll, tr.playGot, tr.playAll],
  [3, 244, 2, 190, 1, 73]);
localStorage.setItem('lingxu.codex.v1', JSON.stringify(SEED));

/* ---------- 2. 页面显示 == 实际统计 ---------- */
console.log('\n== 2. 页面显示 == 实际统计（改后 1440 / 390） ==');
const after = JSON.parse(fs.readFileSync(path.join(OUT, 'after/display.json'), 'utf8'));
const before = JSON.parse(fs.readFileSync(path.join(OUT, 'before/display.json'), 'utf8'));
const wantTitleSuffix = `旧册 10 类 244 项（去重 190）· 新玩法 6 类 73 项单列`;
const wantPbarOld = `旧册 ${t.baseGot} / ${t.baseAll} · 去重 ${t.baseDedupGot} / ${t.baseDedupAll}`;
const wantPbarPlay = `新玩法 ${t.playGot} / ${t.playAll} · 独立计数`;
const wantGroupOld = `旧册 · 十类 244 项 · 去重 190`;
const wantGroupPlay = `新玩法 · 六类 73 项 · G-02 斗法 / G-03 丹符 / G-04 后山`;
const wantEnding = `结局 · 十二类 G-07 · 与旧册「结局」同一组 12 项 · 已见 1 / 12`;
const wantFate = `命格 · 十四项单列 G-05 · 已见 0 / 14 · 不计入旧册 244 / 去重 190`;

for (const vp of ['1440x900', '390x844']) {
  const v = after.viewports[vp];
  ok(`${vp} 标题口径与固定文案一致`, v.title.endsWith(wantTitleSuffix), v.title);
  eq(`${vp} 旧册进度 = 实际 ${t.baseGot}/${t.baseAll} · 去重 ${t.baseDedupGot}/${t.baseDedupAll}`, v.pbars[0], wantPbarOld);
  eq(`${vp} 新玩法进度 = 实际 ${t.playGot}/${t.playAll} 独立计数`, v.pbars[1], wantPbarPlay);
  ok(`${vp} 口径说明含明细244/去重190/27人/新玩法73单列`,
    v.total.includes('旧册明细 244 项') && v.total.includes('去重 190 项') &&
    v.total.includes('27 人') && v.total.includes('新玩法 73 项单列'), v.total);
  eq(`${vp} 分组标题旧册`, v.groups[0], wantGroupOld);
  eq(`${vp} 分组标题新玩法`, v.groups[1], wantGroupPlay);
  eq(`${vp} 分组标题结局（同旧册结局 12 项）`, v.groups[2], wantEnding);
  eq(`${vp} 分组标题命格（不计入旧册）`, v.groups[3], wantFate);

  const allDefs = { ...codex.CATS, ...codex.GAMEPLAY_CATS };
  const gotMap = { ...oldSeen, ...playSeen };
  for (const sec of v.sections) {
    if (sec.sec === 'fates') {
      eq(`${vp} 分类命格 ${sec.count}`, [sec.count, sec.label], ['0 / 14', '命格']);
      continue;
    }
    const def = allDefs[sec.sec];
    if (!def) { ok(`${vp} 未知分类 ${sec.sec}`, false); continue; }
    const want = `${gotMap[sec.sec]} / ${def.items.length}`;
    eq(`${vp} 分类 ${def.label} 显示 == 实际`, [sec.count, sec.label], [want, def.label]);
  }

  const blob = JSON.stringify(v);
  ok(`${vp} 改后面板不再出现 317 / 263 / 331 / 277`,
    !/\b317\b/.test(blob) && !/\b263\b/.test(blob) && !/\b331\b/.test(blob) && !/\b277\b/.test(blob));
  ok(`${vp} 无横向溢出`, v.overflowX === false && v.scrollW === v.innerW, `scrollW=${v.scrollW} innerW=${v.innerW}`);
  eq(`${vp} 无页面/控制台错误`, v.errors, { page: [], console: [] });
}

/* ---------- 3. 改前基线确有混算 ---------- */
console.log('\n== 3. 改前基线对照 ==');
const b1440 = JSON.stringify(before.viewports['1440x900']);
ok('B01 改前显示 317 与 263 同屏', b1440.includes('317') && b1440.includes('263'));
ok('B02 改前显示与 G-10 合计 331 / 277', b1440.includes('331') && b1440.includes('277'));

/* ---------- 4. 附加：命格/结局分类数来自实际导出 ---------- */
eq('C01 FATE_ORDER = 14', life.FATE_ORDER.length, 14);
eq('C02 ENDING_ORDER = 12 = 旧册结局分类', [life.ENDING_ORDER.length, codex.CATS.endings.items.length], [12, 12]);

console.log(`\n===== ${pass} PASS / ${fail} FAIL =====`);
if (fail) process.exit(1);
