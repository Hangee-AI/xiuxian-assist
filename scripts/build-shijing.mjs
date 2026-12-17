#!/usr/bin/env node
/* 打包《灵墟 · 后山秘境》（纯代码 three.js 第一人称五景）：
 *   根 shijing.js      ← src/shijing.js（未压缩，便于本地调试）
 *   dist/shijing.js    ← 同一入口（压缩）
 *   dist/shijing.html  ← 根 shijing.html（仅同步入口脚本路径；字体走 dist/assets/fonts，缺省回退系统衬线）
 * 只动这四个文件 + 不改任何既有页面；接线由发布脚本 / 构建脚本另行负责。
 */
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
fs.mkdirSync(dist, { recursive: true });

const entry = path.join(root, 'src/shijing.js');
const common = {
  entryPoints: [entry],
  bundle: true,
  format: 'iife',
  target: ['es2020'],
  legalComments: 'none',
  define: { 'process.env.NODE_ENV': '"production"' },
  charset: 'utf8',
  logLevel: 'warning',
};

await build({ ...common, outfile: path.join(root, 'shijing.js'), minify: false });
await build({ ...common, outfile: path.join(dist, 'shijing.js'), minify: true });

// dist 页面：入口脚本与根页一致（./shijing.js）；若有 ./src/shijing.js 之类写法一并替换
const htmlSrc = fs.readFileSync(path.join(root, 'shijing.html'), 'utf8');
const htmlDist = htmlSrc.replace(/(["'])\.\/src\/shijing\.js\1/g, '$1./shijing.js$1');
fs.writeFileSync(path.join(dist, 'shijing.html'), htmlDist);

const size = (f) => `${(fs.statSync(path.join(root, f)).size / 1024).toFixed(0)} KB`;
const fontInDist = fs.existsSync(path.join(dist, 'assets/fonts/NotoSerifSC-subset.woff2'));
console.log(`✓ 后山秘境构建完成：shijing.js(${size('shijing.js')}) · dist/shijing.js(${size('dist/shijing.js')}) · dist/shijing.html(${size('dist/shijing.html')})`);
if (!fontInDist) console.log('  · 提示：dist/assets/fonts/NotoSerifSC-subset.woff2 不存在，dist 版将回退系统衬线字体（不影响功能）');


