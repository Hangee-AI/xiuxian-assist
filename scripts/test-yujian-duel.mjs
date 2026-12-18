#!/usr/bin/env node
/* W7-D2 · 云游斗法点（三区各 1 个）验收
 * 覆盖：三区斗法定义 / 3 剑 × 8–12 秒状态机 / 破绽窗口 / 失败重试 / 斗法见闻与灵石入桥 /
 *       reduceMotion & 低画质降级 / 静态接线 / 未改移动与技能主循环。
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  YUJIAN_DUELS, DUEL_ROUNDS, DUEL_PREP_MS, DUEL_WINDOW_MS, DUEL_TOTAL_MS,
  DUEL_MIN_MS, DUEL_MAX_MS, DUEL_OCCLUSION_CAP,
  yujianDuelDef, createDuelState, duelTap, duelStep, duelRetry, duelRoundInfo,
} from '../src/yujian/duel.js';
import {
  YUJIAN_KEY, YUJIAN_INSIGHTS, YUJIAN_DUEL_INSIGHTS, YUJIAN_LABELS,
  normalizeYujianSave, readYujianSave, writeYujianSave,
  yujianProgress, yujianDuelSeenList, markYujianLanding, computeYujianClaim, commitYujianClaim,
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

function stepUntil(st, pred, maxMs = 15000, dt = 50) {
  let t = 0;
  while (t < maxMs && !pred(st) && !st.done) {
    duelStep(st, dt);
    t += dt;
  }
  return st;
}

section('Ⅰ 三区斗法定义');
{
  eq('三区各 1 个', YUJIAN_DUELS.map((d) => d.zone).sort(), ['backhill', 'gate', 'sword']);
  ok('三个 id 唯一', new Set(YUJIAN_DUELS.map((d) => d.id)).size === 3);
  ok('三个见闻 id 唯一', new Set(YUJIAN_DUELS.map((d) => d.insightId)).size === 3);
  ok('每个都有名号/对手/见闻/文案/灵石', YUJIAN_DUELS.every((d) => d.name && d.foe && d.insightLabel && d.insightText && d.lingshi > 0 && d.lines && d.lines.prep && d.lines.hit && d.lines.miss));
  ok('斗法点落在各自分区坐标', YUJIAN_DUELS.every((d) => (
    (d.zone === 'gate' && d.spot.z > 40) || (d.zone === 'sword' && d.spot.z > -22 && d.spot.z <= 40) || (d.zone === 'backhill' && d.spot.z <= -22)
  )));
  ok('见闻册仍为 6 条探索见闻（不破坏 test-yujian / J-01 口径）', YUJIAN_INSIGHTS.length === 6);
  eq('斗法见闻与桥一一对应', YUJIAN_DUEL_INSIGHTS.map((d) => d.id), YUJIAN_DUELS.map((d) => d.insightId));
  ok('标签表覆盖 6 + 3', YUJIAN_INSIGHTS.every((d) => YUJIAN_LABELS[d.id]) && YUJIAN_DUELS.every((d) => YUJIAN_LABELS[d.insightId]));
  ok('按分区能查定义', ['gate', 'sword', 'backhill'].every((z) => yujianDuelDef(z) && yujianDuelDef(z).zone === z));
  ok('总时长在 8–12 秒', DUEL_TOTAL_MS >= DUEL_MIN_MS && DUEL_TOTAL_MS <= DUEL_MAX_MS, `${DUEL_TOTAL_MS}ms`);
  eq('三剑 = 3', DUEL_ROUNDS, 3);
  ok('每拍 = 凝势 + 破绽', DUEL_TOTAL_MS === DUEL_ROUNDS * (DUEL_PREP_MS + DUEL_WINDOW_MS));
  ok('遮挡上限口径存在（≤30%）', DUEL_OCCLUSION_CAP > 0 && DUEL_OCCLUSION_CAP <= 0.30, String(DUEL_OCCLUSION_CAP));
  const htmlSrc = fs.readFileSync(path.join(ROOT, 'yujian.html'), 'utf8');
  ok('CSS 面板 max-height 兜底遮挡上限', /max-height: min\(42vh, 324px\)/.test(htmlSrc) && /max-height: min\(28vh, 260px\)/.test(htmlSrc));
}

section('Ⅱ 状态机：凝势 → 破绽 → 三剑定胜');
{
  const def = YUJIAN_DUELS[0];
  const st = createDuelState(def, {});
  eq('起手第 1 剑 / prep', [st.round, st.phase, st.hits, st.misses, st.outcome], [0, 'prep', 0, 0, null]);
  // 凝势期按 = 空招，不计命中
  const early = duelTap(st);
  eq('凝势期按键判空招', [early.ok, early.reason, st.hits, st.whiffs], [false, 'early', 0, 1]);
  // 推进到破绽窗口
  stepUntil(st, (s) => s.phase === 'window', 3000, 50);
  eq('2000ms 进入破绽窗口', [st.phase, Math.round(st.elapsedMs)], ['window', DUEL_PREP_MS]);
  const hit1 = duelTap(st);
  eq('破绽窗口内命中第 1 剑', [hit1.ok, hit1.hits, st.hits], [true, 1, 1]);
  const repeat = duelTap(st);
  eq('同一拍重复按不叠加', [repeat.ok, repeat.reason, st.hits], [false, 'repeat', 1]);
  ok('命中后 hitFlash 置 1', st.hitFlash > 0.9);
  // 自动走完三拍，在每拍窗口内出剑
  let guard = 0;
  while (!st.done && guard++ < 400) {
    if (st.phase === 'window' && !st.hitRounds[st.round]) duelTap(st);
    duelStep(st, 50);
  }
  eq('三剑全中 → 胜', [st.outcome, st.hits, st.misses, st.done], ['win', 3, 0, true]);
  eq('完赛 elapsed = 9600ms（8–12 秒）', Math.round(st.elapsedMs), DUEL_TOTAL_MS);
  ok('胜场时长落在 8–12 秒', st.elapsedMs >= 8000 && st.elapsedMs <= 12000, String(Math.round(st.elapsedMs)));
  const info = duelRoundInfo(st);
  eq('结果摘要', [info.phase, info.outcome, info.hits, info.round, info.done], ['result', 'win', 3, 3, true]);
  const after = duelTap(st);
  eq('结束后再按不改变结果', [after.ok, after.reason, st.hits], [false, 'ended', 3]);
}

section('Ⅲ 失败 / 重试 / 空拍');
{
  const def = YUJIAN_DUELS[1];
  const st = createDuelState(def, {});
  duelStep(st, DUEL_TOTAL_MS + 2000);
  eq('全程不出剑 → 未中', [st.outcome, st.hits, st.misses, st.done], ['lose', 0, 3, true]);
  ok('失败同样走完三拍 8–12 秒', st.elapsedMs >= 8000 && st.elapsedMs <= 12000, String(Math.round(st.elapsedMs)));
  eq('漏拍结果逐拍记录', st.roundResults, ['miss', 'miss', 'miss']);
  // 只中一剑仍判负
  const st2 = createDuelState(def, {});
  let g = 0;
  while (!st2.done && g++ < 400) {
    if (st2.phase === 'window' && st2.round === 0) duelTap(st2);
    duelStep(st2, 50);
  }
  eq('只中一剑 → 未中', [st2.outcome, st2.hits, st2.misses], ['lose', 1, 2]);
  const retry = duelRetry(st2);
  eq('重试重置节拍/命中/尝试数', [retry.phase, retry.round, retry.hits, retry.misses, retry.done, retry.attempts], ['prep', 0, 0, 0, false, 2]);
  ok('重试继承降级位', createDuelState(def, { reduceMotion: true, lowQ: true }) && duelRetry(createDuelState(def, { reduceMotion: true, lowQ: true })).reduceMotion === true);
  // 提前命中最后一拍也按 9600ms 收束
  const st3 = createDuelState(def, {});
  let g3 = 0;
  while (!st3.done && g3++ < 400) {
    if (st3.phase === 'window' && !st3.hitRounds[st3.round]) duelTap(st3);
    duelStep(st3, 50);
  }
  eq('提前命中也在窗口末结算', [st3.outcome, Math.round(st3.elapsedMs)], ['win', 9600]);
}

section('Ⅳ reduceMotion / 低画质：逻辑与时长不变');
{
  const def = YUJIAN_DUELS[2];
  for (const [label, opts] of [['reduceMotion', { reduceMotion: true }], ['低画质', { lowQ: true }]]) {
    const st = createDuelState(def, opts);
    let g = 0;
    while (!st.done && g++ < 400) {
      if (st.phase === 'window' && !st.hitRounds[st.round]) duelTap(st);
      duelStep(st, 50);
    }
    eq(`${label} 仍三剑可胜且 9600ms`, [st.outcome, st.hits, Math.round(st.elapsedMs), duelRoundInfo(st).reduced], ['win', 3, 9600, true]);
  }
}

section('Ⅴ 桥：斗法见闻 / 首次灵石 / 只领一次 / 只写 yujian 键');
{
  const st = new MemStorage();
  st.setItem('lingxu.save.v1', '{"sentinel":"keep-me","life":{"year":18}}');
  let yj = normalizeYujianSave({
    v: 1,
    seen: { gate_arch: true },
    routes: ['gate'],
    duelSeen: { duel_gate: true, duel_sword: true, __proto__: true },
  });
  eq('duelSeen 正常化并防原型键', yujianDuelSeenList(yj), ['duel_gate', 'duel_sword']);
  yj = markYujianLanding(yj, { now: 1700000000000, id: 'yj-duel-1', routes: yj.routes, broken: 3 });
  eq('落地快照含斗法见闻', yj.landing.duel, ['duel_gate', 'duel_sword']);
  writeYujianSave(yj, st);
  ok('只写 lingxu.yujian.v1', st.getItem(YUJIAN_KEY) !== null);
  eq('主存档哨兵不动', st.getItem('lingxu.save.v1'), '{"sentinel":"keep-me","life":{"year":18}}');
  const claim = computeYujianClaim(yj);
  eq('探索见闻折算保持原口径', [claim.fresh, claim.lingshi, claim.merit, claim.wu], [['gate_arch'], 2, 1, 0]);
  eq('斗法见闻首次灵石', [claim.duelFresh, claim.duelLingshi], [['duel_gate', 'duel_sword'], 18]);
  ok('斗法标签在主游戏可读', claim.duelFresh.every((id) => YUJIAN_LABELS[id]));
  const next = commitYujianClaim(yj, claim);
  ok('领取标记写入 claimedSeen', next.claimedSeen.duel_gate === true && next.claimedSeen.duel_sword === true);
  eq('领取后不再待领', computeYujianClaim(next), null);
  // 二次落地同见闻不重复发奖
  const yj2 = markYujianLanding(next, { now: 1700000001000, id: 'yj-duel-2', routes: next.routes });
  const claim2 = computeYujianClaim(yj2);
  eq('二次落地斗法不重复发奖', [claim2.duelFresh, claim2.duelLingshi], [[], 0]);
  // 归一化坏值不崩
  const bad = normalizeYujianSave({ duelSeen: { duel_gate: 1, bad: 0 }, landing: { duel: 'x' } });
  eq('坏 duelSeen 过滤', yujianDuelSeenList(bad), ['duel_gate']);
  eq('坏 landing.duel 归一为空数组', bad.landing.duel, []);
  eq('旧档缺 duelSeen 默认空', normalizeYujianSave({ v: 1 }).duelSeen, {});
  eq('进度 pending 语义不变', yujianProgress(yj2).pending, true);
}

section('Ⅵ 静态接线 / 主循环不变量');
{
  const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
  const html = read('yujian.html');
  const main = read('src/yujian/main.js');
  const world = read('src/yujian/world.js');
  const scenes = read('src/scenes.js');
  ok('斗法 DOM 存在且含 空格/左键 提示', /id="duel"/.test(html) && /<span class="hk">空格<\/span><span class="hk">左键<\/span>/.test(html));
  ok('斗法面板含 3 拍提示与结果重试', /命中 3 次 · 8–12 秒/.test(html) && /id="duel-retry"/.test(html) && /id="duel-exit"/.test(html));
  ok('CSS 有 reduceMotion 降级', /#duel\.reduced \.duel-aim/.test(html) && /prefers-reduced-motion: reduce/.test(html));
  ok('CSS 隐藏底部操作但不动页面布局', /body\.duel-on #bottom/.test(html) && /body\.duel-on #touch-pad/.test(html));
  ok('world 构建三区斗法点并单独管理', /YUJIAN_DUELS/.test(world) && /const duels = YUJIAN_DUELS\.map/.test(world) && /ctx\.points\.pop\(\)/.test(world) && /points, duels, breakables/.test(world));
  ok('main 接入三剑状态机与降级偏好', /createDuelState\(def/.test(main) && /duelPrefs\(\)/.test(main) && /lingxu\.settings\.v1/.test(main) && /prefers-reduced-motion: reduce/.test(main));
  ok('main 输入：空格/左键出剑、Esc 收势', /if \(duel\.active\)[\s\S]{0,400}code === 'Space'/.test(main) && /if \(duel\.active\)[\s\S]{0,400}duelPress\(\)/.test(main) && /duelPress\(\)/.test(main));
  ok('main 成功入账斗法见闻并落盘', /save\.duelSeen\[def\.insightId\] = true/.test(main) && /persistSave\(\)/.test(main) && /sound\.pickup\(\)/.test(main));
  ok('main 失败可原地重试', /function retryDuel\(\)/.test(main) && /再战一场/.test(main) && /if \(st\.outcome === 'lose'\) return retryDuel\(\)/.test(main));
  ok('main 落盘只写 yujian 键', /writeYujianSave\(save\)/.test(main) && !/setItem\([^)]*lingxu\.save\.v1/.test(main));
  ok('hot 文件 scenes.js 合入斗法见闻/灵石', /claim\.duelFresh/.test(scenes) && /claim\.duelLingshi/.test(scenes) && /totalLingshi/.test(scenes));
  ok('主游戏未新增存档 key', !/lingxu\.duel/.test(scenes) && !/lingxu\.duel/.test(main));
  // 不改移动 / 技能主循环：函数体内不含 duel
  const fnBody = (src, name) => {
    const i = src.indexOf(`function ${name}(`);
    if (i < 0) return '';
    const j = src.indexOf('\nfunction ', i + 10);
    return src.slice(i, j < 0 ? src.length : j);
  };
  const moveBody = fnBody(main, 'updateMovement');
  const castBody = fnBody(main, 'cast');
  ok('updateMovement 主循环未含斗法改动', moveBody.length > 500 && !/duel/i.test(moveBody));
  ok('cast 技能主循环未含斗法改动', castBody.length > 500 && !/duel/i.test(castBody));
  ok('调试口暴露斗法状态/传送', /duelInfo\(\)/.test(main) && /duelPoints\(\)/.test(main) && /gotoDuel\(id\)/.test(main));
}

console.log(`\nW7-D2 云游斗法：PASS ${pass} · FAIL ${fail}`);
if (fail) { console.log('FAILS:', fails.join(' / ')); process.exit(1); }
