#!/usr/bin/env node
/* J-01 · 云游接入主游戏验收（Node，无 DOM）
 * 覆盖：云游存档隔离 / 落地待领 / 见闻奖励只领一次 / 返回原处 / 主游戏入口接线 / 触控前进。
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as life from '../src/life.js';
import {
  YUJIAN_KEY, YUJIAN_INSIGHTS, YUJIAN_LABELS,
  normalizeYujianSave, readYujianSave, writeYujianSave,
  yujianProgress, markYujianLanding, computeYujianClaim, commitYujianClaim,
  appendYujianReturn,
} from '../src/yujian-bridge.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let pass = 0;
let fail = 0;
const fails = [];
function ok(name, cond, detail) {
  if (cond) { pass++; console.log(`PASS ${name}${detail === undefined ? '' : ` · ${detail}`}`); }
  else { fail++; fails.push(name); console.log(`FAIL ${name}${detail === undefined ? '' : ` · ${detail}`}`); }
}
function eq(name, got, want) {
  ok(name, JSON.stringify(got) === JSON.stringify(want), `got=${JSON.stringify(got)}`);
}
function section(t) { console.log(`\n== ${t} ==`); }

class MemStorage {
  constructor() { this.map = new Map(); }
  getItem(k) { return this.map.has(k) ? this.map.get(k) : null; }
  setItem(k, v) { this.map.set(String(k), String(v)); }
  removeItem(k) { this.map.delete(k); }
}

function applyClaimToState(yj, storage) {
  const claim = computeYujianClaim(yj);
  if (!claim) return null;
  const state = {
    merit: 0,
    sentinel: 'keep-me',
    done: {},
    life: { year: 18, chronicle: [], lingshi: 5, wu: 0 },
  };
  life.ensure(state);
  const l = life.ensure(state);
  let gotLingshi = 0;
  let gotMerit = 0;
  let gotWu = 0;
  const labels = claim.fresh.map((id) => YUJIAN_LABELS[id] || id);
  if (claim.fresh.length) {
    if (claim.lingshi) gotLingshi = life.addLingshi(state, claim.lingshi);
    if (claim.merit) gotMerit = life.gainMerit(state, claim.merit);
    if (claim.wu) { l.wu = (Number(l.wu) || 0) + claim.wu; gotWu = claim.wu; }
    life.log(state, 'deed', `第 ${l.year} 年，你御剑云游归来，带回见闻「${labels.join('、')}」（${claim.seenCount}/6）。`);
  }
  writeYujianSave(commitYujianClaim(yj, claim), storage);
  return { claim, state, gotLingshi, gotMerit, gotWu, labels };
}

section('Ⅰ 存档隔离与结构');
{
  const st = new MemStorage();
  st.setItem('lingxu.save.v1', '{"sentinel":"keep-me","life":{"year":18}}');
  const yj = normalizeYujianSave({ v: 1, seen: { gate_arch: true }, routes: ['gate'], cgShown: false });
  ok('只写 lingxu.yujian.v1', writeYujianSave(yj, st));
  eq('主存档原样不动', st.getItem('lingxu.save.v1'), '{"sentinel":"keep-me","life":{"year":18}}');
  ok('云游键存在', st.getItem(YUJIAN_KEY) !== null);
  const back = readYujianSave(st);
  ok('见闻保留', back.seen.gate_arch === true);
  ok('坏 JSON 回退默认', readYujianSave({ getItem: () => '{bad' }).v === 1);
  ok('缺字段归一', normalizeYujianSave({ routes: 'x', landing: 3 }).routes.length === 0);
}

section('Ⅱ 落地 → 主游戏结算（见闻 + 奖励）');
{
  const st = new MemStorage();
  st.setItem('lingxu.save.v1', JSON.stringify({ sentinel: 'keep-me', life: { year: 18 } }));
  let yj = normalizeYujianSave({
    v: 1,
    seen: { gate_arch: true, giant_sword: true, three_gates: true },
    routes: ['gate', 'sword', 'backhill'],
  });
  yj = markYujianLanding(yj, { now: 1700000000000, id: 'yj-test-1', routes: yj.routes, broken: 7 });
  writeYujianSave(yj, st);
  ok('落地后有待领', yujianProgress(yj).pending === true);
  const claim = computeYujianClaim(yj);
  eq('新见闻 3 条', claim.fresh, ['gate_arch', 'giant_sword', 'three_gates']);
  eq('奖励折算', [claim.lingshi, claim.merit, claim.wu], [6, 3, 1]);
  const r = applyClaimToState(yj, st);
  ok('主存档哨兵仍在', r.state.sentinel === 'keep-me');
  ok('编年史记了游历一行', r.state.life.chronicle.some((c) => /御剑云游归来/.test(c.text) && c.kind === 'deed'));
  ok('灵石到账', r.state.life.lingshi >= 5 + 6, `lingshi=${r.state.life.lingshi}`);
  ok('悟到账', r.state.life.wu === 1, `wu=${r.state.life.wu}`);
  const after = readYujianSave(st);
  ok('领取标记写入云游键', after.claimed === 'yj-test-1');
  ok('领取后不再重复待领', computeYujianClaim(after) === null);
  const again = applyClaimToState(after, st);
  ok('重复进入不重复发奖', again === null);
  ok('云游键外主存档哨兵仍在', JSON.parse(st.getItem('lingxu.save.v1')).sentinel === 'keep-me');
  /* 第二次落地但无新见闻：不重复发奖 */
  let yj2 = markYujianLanding(after, { now: 1700000001000, id: 'yj-test-2', routes: after.routes });
  const c2 = computeYujianClaim(yj2);
  ok('二次落地待领存在', !!c2);
  eq('二次落地无新见闻不发奖', [c2.lingshi, c2.merit, c2.wu, c2.fresh.length], [0, 0, 0, 0]);
  /* 新见闻再落地：只发新的一条 */
  yj2.seen.gate_steps = true;
  yj2 = markYujianLanding(yj2, { now: 1700000002000, id: 'yj-test-3', routes: yj2.routes });
  const c3 = computeYujianClaim(yj2);
  eq('只发新增见闻', c3.fresh, ['gate_steps']);
  eq('新增见闻奖励', [c3.lingshi, c3.merit, c3.wu], [2, 1, 0]);
}

section('Ⅲ 返回原处');
{
  eq('无来源回舆图', appendYujianReturn(''), './scenes.html?scene=map&yujian=return');
  eq('舆图回原处', appendYujianReturn('./scenes.html?scene=map'), './scenes.html?scene=map&yujian=return');
  eq('秘境面板回原处', appendYujianReturn('./scenes.html?panel=realm'), './scenes.html?panel=realm&yujian=return');
  ok('非 scenes 来源回舆图', appendYujianReturn('./index.html') === './scenes.html?scene=map&yujian=return');
  ok('重复标记不叠加', appendYujianReturn('./scenes.html?scene=map&yujian=return').match(/yujian=/g).length === 1);
}

section('Ⅳ 主游戏 / 云游接线静态检查');
{
  const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
  const index = read('index.html');
  const scenesHtml = read('scenes.html');
  const scenesJs = read('src/scenes.js');
  const mainJs = read('src/main.js');
  const yujianHtml = read('yujian.html');
  const yujianMain = read('src/yujian/main.js');
  ok('标题页有云游入口', /id="menu-yujian"/.test(index) && /openYujianFromTitle/.test(mainJs));
  ok('舆图有御剑云游热点', /label: '御剑云游', act: 'yujian'/.test(scenesJs));
  ok('舆图热点能进云游', /if \(s\.act === 'yujian'\)[\s\S]{0,80}openYujian\('scenes'\)/.test(scenesJs));
  ok('更多面板有御剑云游', /id="btn-yujian"/.test(scenesHtml) && /btn-yujian[\s\S]{0,160}openYujian\('more'\)/.test(scenesJs));
  ok('秘境面板有御剑云游', /id="realm-yujian"/.test(scenesJs) && /realm-yujian[\s\S]{0,220}openYujian\('realm'\)/.test(scenesJs));
  ok('R-22 v2：旧云游页去入口（入口保留占位，不指向 yujian.html）',
    !/yujian\.html/.test(scenesJs) && /function openYujian\([^)]*\)[\s\S]{0,160}云游 · 大世界整备中/.test(scenesJs));
  ok('云游落地可回主游戏', /id="cg-return"/.test(yujianHtml) && /goMainReturn/.test(yujianMain));
  ok('云游落地可进后山（保留）', /id="cg-shijing"/.test(yujianHtml) && /shijing\.html\?from=yujian/.test(yujianMain));
  ok('云游只写 yujian 键', /writeYujianSave\(save\)/.test(yujianMain) && !/setItem\([^)]*lingxu\.save\.v1/.test(yujianMain));
  ok('主游戏有归来结算与面板', /computeYujianClaim/.test(scenesJs) && /id="yujian-return"/.test(scenesHtml));
  ok('390 触控前进存在', /id="touch-pad"/.test(yujianHtml) && /data-touch="fwd"/.test(yujianHtml) && /touch\.fwd/.test(yujianMain));
  ok('首屏/返回兜底链接', /class="ld-links"/.test(yujianHtml) && /<noscript>/.test(yujianHtml) && /ld-error-msg/.test(yujianMain));
  ok('见闻定义与桥一致', YUJIAN_INSIGHTS.length === 6);
}

console.log(`\nJ-01 云游接入：PASS ${pass} · FAIL ${fail}`);
if (fail) { console.log('FAILS:', fails.join(' / ')); process.exit(1); }
