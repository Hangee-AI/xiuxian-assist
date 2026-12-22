#!/usr/bin/env node
/* R-26 F-01 · 一键跑 5 个浏览器依赖测试：test-first-card / test-title-page / test-fate-flip / test-sw-nav / test-w7-b5
 * 每个脚本自己找浏览器（CHROME_BIN / CHROME_PATH / 平台常见路径，见 scripts/lib/browser-env.mjs），
 * 也可以统一用 --browser <path> 或 LX_BROWSER 指定。
 * 用法：node scripts/regress-browser.mjs [--browser <path>] [--only first-card,sw-nav]
 * 退出码 = 失败的脚本数（0 全过）。
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { resolveBrowser, BROWSER_HINT } from './lib/browser-env.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const argValue = (flag, def = '') => { const i = argv.indexOf(flag); return i >= 0 ? argv[i + 1] : def; };
const browser = resolveBrowser(argValue('--browser', '') || '');
if (!browser) { console.error(BROWSER_HINT); process.exit(1); }
const ALL = [
  ['first-card', 'scripts/test-first-card.mjs'],
  ['title-page', 'scripts/test-title-page.mjs'],
  ['fate-flip', 'scripts/test-fate-flip.mjs'],
  ['sw-nav', 'scripts/test-sw-nav.mjs'],
  ['w7-b5', 'scripts/test-w7-b5.mjs'],
];
const only = argValue('--only', '').split(',').map((s) => s.trim()).filter(Boolean);
const list = only.length ? ALL.filter(([k]) => only.includes(k)) : ALL;
const rows = [];
for (const [key, rel] of list) {
  const t0 = Date.now();
  console.log(`\n===== [${key}] node ${rel}`);
  const r = spawnSync(process.execPath, [rel, '--browser', browser], { cwd: root, stdio: 'inherit', env: { ...process.env, LX_BROWSER: browser } });
  const ok = r.status === 0;
  rows.push({ key, ok, code: r.status, ms: Date.now() - t0 });
}
console.log('\n===== regress-browser 汇总 =====');
for (const r of rows) console.log(`${r.ok ? 'PASS' : 'FAIL'} ${r.key} (${r.code}, ${(r.ms / 1000).toFixed(1)}s)`);
const fail = rows.filter((r) => !r.ok).length;
console.log(`合计 ${rows.length - fail}/${rows.length} PASS，失败 ${fail}`);
process.exit(Math.min(fail, 250));