#!/usr/bin/env node
/* W7-J00 · 云游三机位（山门 / 剑冢 / 后山）验收（Node 静态/参数表，无 DOM）
 * 覆盖：三机位定义与参数完整性 / 逐机位光照·雾·粒子·色调 / 入口接线 / 与移动·落点·回山不冲突 /
 *       不改路由与存档 key / 热点文件标注。
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SHOTS, getShot } from '../src/yujian/shots.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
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
const HEX = /^#[0-9a-fA-F]{6}$/;
const inRange = (v, a, b) => Number.isFinite(v) && v >= a && v <= b;

const shotsSrc = read('src/yujian/shots.js');
const mainJs = read('src/yujian/main.js');
const html = read('yujian.html');

section('Ⅰ 三机位定义与镜头参数');
{
  eq('三机位 id 顺序', SHOTS.map((s) => s.id), ['gate', 'sword', 'backhill']);
  eq('三机位中文标题', SHOTS.map((s) => s.title), ['山门 · 云阶', '剑冢 · 万剑', '后山 · 三界门']);
  for (const s of SHOTS) {
    ok(`${s.id} 有专属机位说明`, /^机位 0[1-3] \/ 03/.test(s.kicker) && !!s.sub);
    ok(`${s.id} 有相机位/目标/fov`,
      Array.isArray(s.camera.pos) && s.camera.pos.length === 3 &&
      Array.isArray(s.camera.target) && s.camera.target.length === 3 &&
      inRange(s.camera.fov, 30, 75),
      `fov=${s.camera.fov}`);
    ok(`${s.id} 有 390 竖屏机位`,
      Array.isArray(s.portrait.pos) && s.portrait.pos.length === 3 &&
      Array.isArray(s.portrait.target) && s.portrait.target.length === 3 &&
      inRange(s.portrait.fov, 30, 90),
      `fov=${s.portrait.fov}`);
    ok(`${s.id} 相机在场景边界内`, s.camera.pos.every((v, i) => i === 1 ? v > 0 && v < 92 : Math.abs(v) <= 160));
    ok(`${s.id} 镜头目标与机位不同`, s.camera.pos.join(',') !== s.camera.target.join(','));
  }
  const keys = SHOTS.map((s) => s.camera.pos.join(',') + '|' + s.camera.target.join(','));
  ok('三机位镜头互不重复', new Set(keys).size === 3);
  const fovs = SHOTS.map((s) => s.camera.fov);
  ok('三机位构图焦段有区分（48 / 55 / 52）', fovs[0] === 48 && fovs[1] === 55 && fovs[2] === 52, fovs.join('/'));
}

section('Ⅱ 逐机位光照 / 雾 / 粒子 / 色调');
{
  for (const s of SHOTS) {
    const e = s.env;
    ok(`${s.id} 有曝光/雾/色调`, inRange(e.exposure, 0.85, 1.35) && HEX.test(e.fogColor) && e.fogDensity > 0 && HEX.test(e.background));
    ok(`${s.id} 有日光/半球光`, HEX.test(e.sunColor) && inRange(e.sunIntensity, 1, 4) &&
      Array.isArray(e.sunOff) && e.sunOff.length === 3 && HEX.test(e.hemiSky) && HEX.test(e.hemiGround) && inRange(e.hemiIntensity, 0.5, 2));
    ok(`${s.id} 有天空配色`, HEX.test(e.sky.top) && HEX.test(e.sky.mid) && HEX.test(e.sky.horizon) && HEX.test(e.sky.bottom) &&
      Array.isArray(e.sky.sunDir) && e.sky.sunDir.length === 3 && inRange(e.sky.sunGlow, 0.5, 1.6) && inRange(e.sky.stars, 0, 1));
    ok(`${s.id} 有专属雾层`, Array.isArray(s.mist) && s.mist.length >= 1 && s.mist.every((m) => m.count > 0 && m.opacity > 0));
    ok(`${s.id} 有专属粒子`, Array.isArray(s.motes) && s.motes.length >= 1 && s.motes.every((m) => m.count > 0 && m.opacity > 0));
    ok(`${s.id} 有灯位焦点（阴影跟随机位）`, Array.isArray(s.lightFocus) && s.lightFocus.length === 3);
  }
  const fog = SHOTS.map((s) => s.env.fogDensity);
  ok('三机位雾浓度各不同（山门薄/剑冢中/后山厚）', fog[0] < fog[1] && fog[1] < fog[2], fog.join(' < '));
  const expo = SHOTS.map((s) => s.env.exposure);
  ok('三机位曝光基准不同', new Set(expo).size === 3, expo.join('/'));
  ok('后山整体最暗（曝光/雾色）', SHOTS[2].env.fogDensity > SHOTS[0].env.fogDensity && SHOTS[2].env.sunIntensity < SHOTS[0].env.sunIntensity);
}

section('Ⅲ 入口接线与调试口');
{
  ok('顶栏有「机位 P」按钮', /id="btn-shot"/.test(html) && /机位 <span class="tb-n">P<\/span>/.test(html));
  ok('机位 UI 与三机位按钮存在', /id="shot-ui"/.test(html) && /id="shot-grade"/.test(html) &&
    (html.match(/<button[^>]*data-shot="/g) || []).length === 3 && /id="btn-shot-exit"/.test(html));
  ok('提示栏含 P 机位', /<span class="hk">P<\/span>机位/.test(html));
  ok('main.js 引入三机位模块', /import \{ SHOTS, getShot, createShotDirector \} from '\.\/shots\.js'/.test(mainJs));
  ok('支持 ?shot=gate|sword|backhill 与 ?ui=0', /params\.get\('shot'\)/.test(mainJs) && /cleanParam/.test(mainJs));
  ok('P 键/方向键/退出键接线', /code === 'KeyP'/.test(mainJs) && /ArrowRight/.test(mainJs) && /exitShot\(\)/.test(mainJs));
  ok('进入机位清空移动输入/拖拽', /keys\.clear\(\)/.test(mainJs) && /drag\.active = false/.test(mainJs));
  ok('调试 API 暴露 shots/shot/shotExit', /shots\(\) \{/.test(mainJs) && /shot\(id, opts = \{\}\)/.test(mainJs) && /shotExit\(\) \{/.test(mainJs));
  ok('三机位不改画质/主循环结构（仅 shotMode 分支）', /if \(shotMode\) \{/.test(mainJs) && /shotDirector\.setFocus/.test(mainJs));
}

section('Ⅳ 与既有操控 / 落点 / 回山不冲突');
{
  ok('云游落地回主游戏保留', /id="cg-return"/.test(html) && /goMainReturn/.test(mainJs));
  ok('云游落地进后山保留', /id="cg-shijing"/.test(html) && /shijing\.html\?from=yujian/.test(mainJs));
  ok('落地 CG 开始会先退出机位', /function beginLandingCG[\s\S]{0,220}if \(shotMode\) exitShot\(\{ instant: true \}\)/.test(mainJs));
  ok('重置/传送/技能会先退出机位', /function resetAll[\s\S]{0,180}if \(shotMode\) exitShot\(/.test(mainJs) &&
    /teleport\(z\) \{[\s\S]{0,180}if \(shotMode\) exitShot\(/.test(mainJs) &&
    /cast\(skill\) \{[\s\S]{0,120}if \(shotMode\) exitShot\(/.test(mainJs));
  ok('机位中输入任意移动键交还操控', /exitShot\(\{ instant: true \}\);\s*\}\s*if \(code === 'KeyP'\)/.test(mainJs));
  ok('回舆图/回标题路由未改', /href="\.\/scenes\.html\?scene=map"/.test(html) && /href="\.\/index\.html"/.test(html) &&
    /savedReturnHref[\s\S]{0,600}scenes\.html\?scene=map/.test(mainJs));
  ok('只写云游存档 key（未改主存档）', /writeYujianSave\(save\)/.test(mainJs) && !/setItem\([^)]*lingxu\.save\.v1/.test(mainJs) &&
    /YUJIAN_KEY/.test(mainJs));
  ok('未改落点/见闻/技能常量', /export const LANDING = \{ x: 0, z: -27, r: 10 \}/.test(read('src/yujian/world.js')) &&
    /export const WATER = \{ x: 0, z: -58, y: -0\.8, rx: 24, rz: 12\.5 \}/.test(read('src/yujian/world.js')));
  ok('机位模式不改移动/技能主循环（只在 frame 分支）', /if \(shotMode\) \{[\s\S]{0,900}\} else \{[\s\S]{0,900}updateMovement\(dt\)/.test(mainJs));
}

section('Ⅴ 热点文件标注与边界');
{
  ok('main.js 顶部 W7-J00 标注', /^\/\* W7-J00 触碰标注/.test(mainJs));
  ok('yujian.html 顶部 W7-J00 标注', /^<!doctype html>\n<!-- W7-J00 触碰标注/.test(html));
  ok('shots.js 顶部 W7-J00 标注', /^\/\* W7-J00 触碰标注/.test(shotsSrc));
  ok('未新增路由/未改 service worker', !/navigator\.serviceWorker/.test(shotsSrc) && !/serviceWorker/.test(mainJs));
  ok('三机位数据可从 getShot 查询', getShot('gate').id === 'gate' && getShot('sword').id === 'sword' && getShot('backhill').id === 'backhill' && getShot('nope') === null);
  ok('shots.js 不改存档/不写 localStorage', !/localStorage|sessionStorage|setItem/.test(shotsSrc));
}

console.log(`\nW7-J00 三机位：PASS ${pass} · FAIL ${fail}`);
if (fail) { console.log('FAILS:', fails.join(' / ')); process.exit(1); }
