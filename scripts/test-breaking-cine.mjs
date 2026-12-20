#!/usr/bin/env node
/* W7-D5 破境演出层验收（纯 Node，不碰 DOM）
 * 用法：node scripts/test-breaking-cine.mjs
 *
 * 覆盖：
 *   Ⅰ 四境编排表：目标境界 / 天地异象 / 人物姿态 / 落款 / 音效 / 时长
 *   Ⅱ 时长硬上限：任何模式遮挡输入 ≤ 5 秒，且落在 3–5 秒区间
 *   Ⅲ 降级：reduceMotion / 低画质 → 克制版本（信息仍在、无闪白、≤ 3.2s）
 *   Ⅳ 闪白开关：flash=false 不闪白
 *   Ⅴ 跳过：所有计划 skippable=true；调用点不写死时长
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  BREAK_CINE_SEGMENTS, BREAK_CINE_MAX_BLOCK_MS, BREAK_CINE_SKIPPABLE, buildBreakCinePlan,
} from '../src/break-cine.js';
import { DEFAULT_SETTINGS, readSettings } from '../src/settings.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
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

section('Ⅰ. 四境编排表');
eq('Ⅰ-1 四段', BREAK_CINE_SEGMENTS.length, 4);
const NAMES = ['练气→筑基', '筑基→金丹', '金丹→元婴', '元婴→化神'];
const MOTIFS = ['dawn', 'thunder', 'demon', 'sword'];
for (let i = 0; i < 4; i++) {
  const s = BREAK_CINE_SEGMENTS[i];
  eq(`Ⅰ-2 ${NAMES[i]} 目标境界`, s.targetRealm, i + 1);
  eq(`Ⅰ-3 ${NAMES[i]} 天地异象母题`, s.motif, MOTIFS[i]);
  ok(`Ⅰ-4 ${NAMES[i]} 有天地异象文案`, typeof s.omen === 'string' && s.omen.length >= 4, s.omen);
  ok(`Ⅰ-5 ${NAMES[i]} 有人物姿态（成功/失败）`, !!s.pose && !!s.failPose && s.pose !== s.failPose, `${s.pose}/${s.failPose}`);
  ok(`Ⅰ-6 ${NAMES[i]} 有文案落款与印`, s.inscription.includes('{year}') && !!s.seal && !!s.failSeal, `${s.inscription} · ${s.seal}/${s.failSeal}`);
  ok(`Ⅰ-7 ${NAMES[i]} 有音效编排（intro/omen/impact/seal）`,
    ['intro', 'omen', 'impact', 'failImpact', 'seal'].every((k) => typeof s.sfx[k] === 'string' && s.sfx[k].length > 0),
    JSON.stringify(s.sfx));
  /* R-21 H5 收敛：用户裁决 H-03 v3 可作事件 CG / 画廊 / 商店图，仅「场景背景」禁用；
     破境演出属事件 CG 用途，引用 v3 是允许行为。 */
  const LOCAL_ART = /^\.\/assets\/(?:scenes|pano)\/.+\.(?:jpe?g|png|webp)$/i;
  ok(`Ⅰ-8 ${NAMES[i]} 破境背景引用本地既有素材（事件 CG，允许 v3）`,
    LOCAL_ART.test(s.bg) && LOCAL_ART.test(s.omenBg),
    `${s.bg} + ${s.omenBg}`);
}
{
  /* 场景背景仍不得使用 v3：只查 src/scenes.js 的 img 声明（画廊 V3_GALLERY 不在此列，属允许用途）。 */
  const scenesSrc = fs.readFileSync(path.join(ROOT, 'src/scenes.js'), 'utf8');
  const sceneImgs = [...scenesSrc.matchAll(/\bimg:\s*['"]([^'"]+)['"]/g)].map((m) => m[1]);
  const v3SceneImgs = sceneImgs.filter((v) => /-v3\.(?:webp|jpe?g|png)(?:[?#]|$)/i.test(v));
  ok('Ⅰ-9 场景背景（src/scenes.js img）不使用被禁的 v3 场景图',
    sceneImgs.length >= 12 && v3SceneImgs.length === 0,
    v3SceneImgs.length ? `违规：${v3SceneImgs.join(', ')}` : `${sceneImgs.length} 处 img 均为旧图/非场景图`);
}

section('Ⅱ. 时长与遮挡上限');
eq('Ⅱ-1 硬上限 5 秒', BREAK_CINE_MAX_BLOCK_MS, 5000);
ok('Ⅱ-2 可跳过', BREAK_CINE_SKIPPABLE === true);
for (let i = 0; i < 4; i++) {
  for (const okFlag of [true, false]) {
    const p = buildBreakCinePlan({
      ok: okFlag, realmBefore: i, year: 37, modeName: '稳破', successPct: 80,
      settings: { flash: true, quality: 'high' }, reduced: false, lowQuality: false,
    });
    const tag = `${NAMES[i]} ${okFlag ? '成功' : '失败'}`;
    ok(`Ⅱ-3 ${tag} 时长 3–5 秒`, p.totalMs >= 3000 && p.totalMs <= 5000, `${p.totalMs}ms`);
    ok(`Ⅱ-4 ${tag} 遮挡不超过上限`, p.blockingMs <= BREAK_CINE_MAX_BLOCK_MS, `${p.blockingMs}ms`);
    eq(`Ⅱ-5 ${tag} 可跳过`, p.skippable, true);
    eq(`Ⅱ-6 ${tag} 末拍即关闭`, p.beats[p.beats.length - 1].kind, 'close');
    eq(`Ⅱ-7 ${tag} 末拍时间 = 总时长`, p.beats[p.beats.length - 1].at, p.totalMs);
    const ordered = p.beats.every((b, idx) => idx === 0 || b.at >= p.beats[idx - 1].at);
    ok(`Ⅱ-8 ${tag} 节拍有序且不超总时长`, ordered && p.beats.every((b) => b.at <= p.totalMs),
      p.beats.map((b) => `${b.kind}@${b.at}`).join(' '));
    ok(`Ⅱ-9 ${tag} 落款含年份`, p.inscription.includes('37'), p.inscription);
  }
}

section('Ⅲ. reduceMotion / 低画质降级');
for (let i = 0; i < 4; i++) {
  const base = { ok: true, realmBefore: i, year: 50, modeName: '稳破', successPct: 80, settings: { flash: true, quality: 'high' } };
  const reduced = buildBreakCinePlan({ ...base, reduced: true });
  const low = buildBreakCinePlan({ ...base, settings: { flash: true, quality: 'low' }, reduced: false, lowQuality: true });
  for (const [label, p] of [['reduceMotion', reduced], ['低画质', low]]) {
    const tag = `${NAMES[i]} ${label}`;
    ok(`Ⅲ-1 ${tag} 走克制版本`, p.restrained === true, `restrained=${p.restrained}`);
    ok(`Ⅲ-2 ${tag} 不闪白`, p.flash === false, `flash=${p.flash}`);
    ok(`Ⅲ-3 ${tag} 仍在 3–5 秒内`, p.totalMs >= 3000 && p.totalMs <= 5000, `${p.totalMs}ms`);
    ok(`Ⅲ-4 ${tag} 信息等效（异象/落款/印/姿态都在）`,
      !!p.omen && !!p.inscription && !!p.seal && !!p.pose, `${p.omen} · ${p.inscription} · ${p.seal} · ${p.pose}`);
    ok(`Ⅲ-5 ${tag} 只留轻音与停顿`, p.beats.length === 4 && p.beats.some((b) => b.kind === 'impact') && p.beats.some((b) => b.kind === 'seal'),
      p.beats.map((b) => `${b.kind}@${b.at}`).join(' '));
  }
}

section('Ⅳ. 闪白开关');
const noFlash = buildBreakCinePlan({
  ok: true, realmBefore: 1, year: 60, settings: { flash: false, quality: 'high' }, reduced: false, lowQuality: false,
});
eq('Ⅳ-1 flash=false 时 plan.flash=false', noFlash.flash, false);
ok('Ⅳ-2 flash=false 仍走正常演出时长', noFlash.restrained === false && noFlash.totalMs === 4300, `${noFlash.totalMs}ms`);
const defaultSettings = readSettings();
eq('Ⅳ-3 设置默认开闪白', DEFAULT_SETTINGS.flash, true);
eq('Ⅳ-4 读到默认设置 flash=true', defaultSettings.flash, true);

section('Ⅴ. 调用点不写死时长');
const scenesSrc = fs.readFileSync(path.join(ROOT, 'src/scenes.js'), 'utf8');
const m = scenesSrc.match(/function playBreak\(opts, done\) \{[\s\S]*?\n\}/);
ok('Ⅴ-1 playBreak 调用点存在', !!m);
if (m) {
  ok('Ⅴ-2 playBreak 不含 setTimeout / 写死时长', !/setTimeout|\b(?:3000|3400|4000|4300|4400|4500|4600|4800|5000)\b/.test(m[0]), m[0].replace(/\s+/g, ' ').slice(0, 140));
  ok('Ⅴ-3 playBreak 委托演出层', /playBreakthroughCine\(opts, done\)/.test(m[0]));
}
ok('Ⅴ-4 演出层硬上限常量存在', /BREAK_CINE_MAX_BLOCK_MS\s*=\s*5000/.test(fs.readFileSync(path.join(ROOT, 'src/break-cine.js'), 'utf8')));

console.log(`\n===== ${passN} PASS / ${failN} FAIL =====`);
if (failN) {
  console.log('FAILS: ' + fails.join(' | '));
  process.exit(1);
}
