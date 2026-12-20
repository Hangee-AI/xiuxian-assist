#!/usr/bin/env node
/* 打包《灵墟 · 云游》大世界（R-22 v2 B5）：
 *   yunjian.js      ← src/yunjian/main.js（未压缩，便于本地调试；.gitignore 外，按需生成）
 *   dist/yunjian.js ← 同一入口（压缩）
 *   dist/yunjian.html ← 根 yunjian.html（复制）
 * 入口/发布链由 B6 入口卡接入；本脚本只负责 B5 自己的页面产物。
 */
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
fs.mkdirSync(dist, { recursive: true });

const entry = path.join(root, 'src/yunjian/main.js');
const common = {
  entryPoints: [entry],
  bundle: true,
  format: 'esm',
  target: ['es2020'],
  legalComments: 'none',
  define: { 'process.env.NODE_ENV': '"production"' },
  charset: 'utf8',
  logLevel: 'warning',
};

await build({ ...common, outfile: path.join(root, 'yunjian.js'), minify: false });
await build({ ...common, outfile: path.join(dist, 'yunjian.js'), minify: true });
fs.copyFileSync(path.join(root, 'yunjian.html'), path.join(dist, 'yunjian.html'));

const size = (f) => {
  const n = fs.statSync(path.join(root, f)).size;
  return n >= 1048576 ? `${(n / 1048576).toFixed(2)} MB` : `${(n / 1024).toFixed(0)} KB`;
};
console.log(`✓ 灵墟山云游构建完成：yunjian.js(${size('yunjian.js')}) · dist/yunjian.js(${size('dist/yunjian.js')}) · dist/yunjian.html`);
