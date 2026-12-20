#!/usr/bin/env node
/* W7-D6 · 后山/云游入口前置验收（Node；不碰 DOM / localStorage / 网络）
 * 覆盖：年龄门槛（16 后山 / 18 云游）、一次性已读、宗门广场面板引导、更多常驻入口、无新入口页、无新存档 key。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  BACKHILL_GUIDE, YUJIAN_HINT,
  backhillGuideDue, yujianHintDue, entryGuideFlags,
} from '../src/entry-guides.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let pass = 0;
let fail = 0;
const fails = [];
function ok(name, cond, detail) {
  if (cond) { pass++; console.log(`PASS ${name}${detail === undefined ? '' : ` · ${detail}`}`); }
  else { fail++; fails.push(name); console.log(`FAIL ${name}${detail === undefined ? '' : ` · ${detail}`}`); }
}
function eq(name, got, want) {
  ok(name, JSON.stringify(got) === JSON.stringify(want), `got=${JSON.stringify(got)} want=${JSON.stringify(want)}`);
}
function section(t) { console.log(`\n== ${t} ==`); }

section('Ⅰ 年龄门槛与一次性规则');
{
  eq('后山门槛 16 岁', BACKHILL_GUIDE.minYear, 16);
  eq('云游门槛 18 岁', YUJIAN_HINT.year, 18);
  ok('15 岁不显示后山引导', !backhillGuideDue({ year: 15, done: {}, hasSpirit: true }));
  ok('16 岁未测灵根不显示（先测灵根）', !backhillGuideDue({ year: 16, done: {}, hasSpirit: false }));
  ok('16 岁测过灵根显示后山引导', backhillGuideDue({ year: 16, done: {}, hasSpirit: true }));
  ok('18 岁仍可能显示（老档/未看过）', backhillGuideDue({ year: 18, done: {}, hasSpirit: true }));
  ok('看过 done.backhill 后不再显示', !backhillGuideDue({ year: 20, done: { backhill: 1 }, hasSpirit: true }));
  ok('其他提示已读不影响后山引导', backhillGuideDue({ year: 16, done: { yujian: 1, ledger: 1 }, hasSpirit: true }));

  ok('17 岁不显示云游提示', !yujianHintDue({ year: 17, done: {} }));
  ok('18 岁显示云游提示', yujianHintDue({ year: 18, done: {} }));
  ok('20 岁未看过仍补一次（老档）', yujianHintDue({ year: 20, done: {} }));
  ok('看过 done.yujian 后不再显示', !yujianHintDue({ year: 18, done: { yujian: 1 } }));
  ok('其他提示已读不影响云游提示', yujianHintDue({ year: 18, done: { backhill: 1, actions: 1 } }));

  eq('已读标志归一', entryGuideFlags({ backhill: 1 }), { backhillSeen: true, yujianSeen: false });
  eq('坏 done 表安全回退', entryGuideFlags(null), { backhillSeen: false, yujianSeen: false });
  eq('坏年份不误触发', [backhillGuideDue({ year: 'x', done: {}, hasSpirit: true }), yujianHintDue({ year: null, done: {} })], [false, false]);
}

section('Ⅱ 接线与既有入口');
{
  const scenesJs = fs.readFileSync(path.join(ROOT, 'src/scenes.js'), 'utf8');
  const scenesHtml = fs.readFileSync(path.join(ROOT, 'scenes.html'), 'utf8');
  const guideMod = fs.readFileSync(path.join(ROOT, 'src/entry-guides.js'), 'utf8');

  ok('scenes.js 引入 entry-guides 规则与文案',
    /from '\.\/entry-guides\.js'/.test(scenesJs) && /BACKHILL_GUIDE/.test(scenesJs) && /YUJIAN_HINT/.test(scenesJs));
  ok('宗门广场面板按 16 岁+灵根+未读挂后山引导（排在灵根卡前，390 首屏可见）',
    /function panelGate\(\)[\s\S]{0,1500}backhillGuideDue\(\{ year: l\.year, done: readHour\(\)\.done, hasSpirit: !!\(state\.spirit && state\.spirit\.purity\) \}\)[\s\S]{0,160}hourTipHtml\(BACKHILL_GUIDE\.key\)[\s\S]{0,80}spiritCard\(s\)/.test(scenesJs));
  ok('后山引导可关（沿用 hour-tip × 标记已读）',
    /data-hour-tip-close="\$\{key\}"/.test(scenesJs) && /hourMarkDone\(el\.dataset\.hourTip\)/.test(scenesJs));
  ok('后山引导带「去后山」行动并走既有入口',
    /hourTipHtml[\s\S]{0,700}data-hour-tip-go/.test(scenesJs) &&
    /key === BACKHILL_GUIDE\.key\)[\s\S]{0,80}closePanel\(\); openBackhill\(true\)/.test(scenesJs));
  ok('云游提示 18 岁触发（走既有日期判断）',
    /if \(has\('yujian'\) && yujianHintDue\(\{ year: l\.year, done: h\.done \}\)\) return 'yujian'/.test(scenesJs));
  ok('云游提示沿用 HOUR_TIPS.yujian 与 14 秒自收',
    /key: YUJIAN_HINT\.key, title: YUJIAN_HINT\.title, text: YUJIAN_HINT\.text/.test(scenesJs) &&
    /setTimeout\(\(\) => dismissHourTip\(k\), 14000\)/.test(scenesJs));
  ok('后山引导文案指向舆图与「更多」两处入口',
    /舆图北边「后山秘境」/.test(BACKHILL_GUIDE.text) && /更多 → 后山秘境 · 寻物/.test(BACKHILL_GUIDE.text));
  ok('云游提示文案指向舆图与「更多」两处入口',
    /舆图东边「御剑云游」/.test(YUJIAN_HINT.text) && /更多 → 御剑云游/.test(YUJIAN_HINT.text));

  ok('「更多」抽屉常驻后山入口（无隐藏/年龄门槛，指向 backhill）',
    /id="hud-more"[\s\S]{0,900}id="btn-shijing"/.test(scenesHtml) &&
    /btn-shijing'\)\?\.addEventListener\('click', \(\) => \{[\s\S]{0,180}openBackhill\(true\)/.test(scenesJs) &&
    /'\.\/backhill\.html\?from=lingxu2d'/.test(scenesJs) &&
    !/btn-shijing[\s\S]{0,80}\.style\.display\s*=/.test(scenesJs) &&
    !/btn-shijing[\s\S]{0,80}\.hidden\s*=/.test(scenesJs));
  ok('「更多」抽屉常驻云游入口占位（不指向 yujian.html）',
    /id="hud-more"[\s\S]{0,900}id="btn-yujian"/.test(scenesHtml) &&
    /btn-yujian'\)\?\.addEventListener\('click', \(\) => \{[\s\S]{0,120}openYujian\('more'\)/.test(scenesJs) &&
    !/yujian\.html/.test(scenesJs) &&
    !/btn-yujian[\s\S]{0,80}\.style\.display\s*=/.test(scenesJs) &&
    !/btn-yujian[\s\S]{0,80}\.hidden\s*=/.test(scenesJs));

  ok('不新增独立入口页（复用既有 openBackhill/openYujian 占位）',
    !/location\.href\s*=\s*['"]\.\/[^'"]*(backhill|entry|guide)[^'"]*\.html/.test(guideMod) &&
    !/src\/entry-guides\.js[\s\S]*location\.href/.test(guideMod) &&
    /transitionTo\(href, 'backhill'\)/.test(scenesJs) &&
    /'\.\/backhill\.html\?from=lingxu2d'/.test(scenesJs) &&
    !/yujian\.html/.test(scenesJs));
  ok('不新增/不改存档 key（模块不读写存储，沿用 lingxu.hour.v1）',
    !/localStorage|sessionStorage/.test(guideMod) &&
    !/\blocalStorage\.setItem\b/.test(guideMod) &&
    /const HOUR_KEY = 'lingxu\.hour\.v1'/.test(scenesJs));
  ok('面板内按钮样式与 390 触控 ≥44px',
    /\.hour-tip-go\s*\{[\s\S]{0,240}min-height:\s*36px/.test(scenesHtml) &&
    /@media \(max-width: 820px\)\s*\{\s*\.hour-tip-go\s*\{[^}]*min-height:\s*44px/.test(scenesHtml));
  ok('减少动效/低画质沿用全局降级（引导本身无动画）',
    /html\[data-motion="reduce"\] \*[\s\S]{0,220}transition-duration: \.01ms|html\[data-motion="reduce"\] \*[\s\S]{0,220}transition-duration: 1ms/.test(scenesHtml) &&
    /body\.q-low \*[\s\S]{0,220}transition-duration: \.01ms/.test(scenesHtml));
}

console.log(`\nW7-D6 入口引导：PASS ${pass} · FAIL ${fail}`);
if (fail) { console.log('FAILS:', fails.join(' / ')); process.exit(1); }
