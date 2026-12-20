#!/usr/bin/env node
/* R-22 v2 B6 · before/after 残留引用扫描（基线 d5fd84d vs 当前工作区） */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../../../..');
const OUT = path.join(ROOT, 'docs/review/r22v2/B6');
const BASE = 'd5fd84d';
const FILES = [
  ['index.html', '标题页 HTML'],
  ['src/main.js', '标题页路由/文案'],
  ['scenes.html', '舆图/主游戏 HTML'],
  ['src/scenes.js', '舆图逻辑'],
  ['sw.js', 'Service Worker'],
  ['scripts/publish.sh', '发布脚本 publish.sh'],
  ['scripts/pack.mjs', '发布脚本 pack.mjs'],
  ['scripts/release-check.mjs', '门禁脚本 release-check.mjs'],
];

const count = (txt, re) => (txt.match(re) || []).length;
const baseText = (rel) => {
  try { return execFileSync('git', ['show', `${BASE}:${rel}`], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); }
  catch { return ''; }
};
const nowText = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

const rows = [];
for (const [rel, label] of FILES) {
  const b = baseText(rel);
  const a = nowText(rel);
  rows.push({
    file: rel,
    label,
    petalBefore: count(b, /petal/gi),
    petalAfter: count(a, /petal/gi),
    yujianHtmlBefore: count(b, /yujian\.html/g),
    yujianHtmlAfter: count(a, /yujian\.html/g),
  });
}

const lines = [
  'file\tlabel\tpetal_before\tpetal_after\tyujian_html_before\tyujian_html_after',
  ...rows.map((r) => [r.file, r.label, r.petalBefore, r.petalAfter, r.yujianHtmlBefore, r.yujianHtmlAfter].join('\t')),
];
fs.writeFileSync(path.join(OUT, 'residue-scan.tsv'), lines.join('\n') + '\n');
fs.writeFileSync(path.join(OUT, 'residue-scan.json'), JSON.stringify({ baseline: BASE, generatedAt: new Date().toISOString(), rows }, null, 2) + '\n');
console.log(lines.join('\n'));

/* 构建产物运行期引用（dist 主入口/主游戏 bundle）：旧页名出现次数 */
const built = [];
const dist = path.join(ROOT, 'dist');
if (fs.existsSync(dist)) {
  const scan = (rel) => {
    const p = path.join(dist, rel);
    if (!fs.existsSync(p)) return null;
    const t = fs.readFileSync(p, 'utf8');
    return { petal2dHtml: count(t, /petal2d\.html/g), yujianHtml: count(t, /yujian\.html/g), backhillHtml: count(t, /backhill\.html/g), shijingRaw: count(t, /shijing\.html\?raw=1/g) };
  };
  built.push({ file: 'dist/scenes.js', ...scan('scenes.js') });
  const assetsDir = path.join(dist, 'assets');
  const indexJs = fs.existsSync(assetsDir) ? fs.readdirSync(assetsDir).filter((f) => /^index-.*\.js$/.test(f)) : [];
  for (const f of indexJs) built.push({ file: `dist/assets/${f}`, ...scan(`assets/${f}`) });
  fs.writeFileSync(path.join(OUT, 'residue-scan-dist.json'), JSON.stringify({ generatedAt: new Date().toISOString(), built }, null, 2) + '\n');
  console.log('\n构建产物运行期引用：');
  for (const b of built) console.log(JSON.stringify(b));
}
