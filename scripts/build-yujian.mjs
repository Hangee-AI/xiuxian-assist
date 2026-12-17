#!/usr/bin/env node
/* 打包《灵墟 · 云游》（纯代码 three.js 3D 御剑外景）：
 *   根 yujian.js      ← src/yujian/main.js（未压缩，便于本地调试）
 *   dist/yujian.js    ← 同一入口（压缩）
 *   dist/yujian.html  ← 根 yujian.html（仅同步入口脚本路径 ./src/yujian/main.js → ./yujian.js）
 * 不改主游戏任何文件；three 从 node_modules/three 打进 bundle。
 */
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
fs.mkdirSync(dist, { recursive: true });

const entry = path.join(root, 'src/yujian/main.js');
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

await build({ ...common, outfile: path.join(root, 'yujian.js'), minify: false });
await build({ ...common, outfile: path.join(dist, 'yujian.js'), minify: true });

const htmlSrc = fs.readFileSync(path.join(root, 'yujian.html'), 'utf8');
const htmlDist = htmlSrc
  .replace(/(["'])\.\/src\/yujian\/main\.js\1/g, '$1./yujian.js$1')
  .replace('<script type="module" src="./yujian.js"></script>', '<script src="./yujian.js"></script>');
fs.writeFileSync(path.join(dist, 'yujian.html'), htmlDist);

const size = (f) => {
  const n = fs.statSync(path.join(root, f)).size;
  return n >= 1048576 ? `${(n / 1048576).toFixed(2)} MB` : `${(n / 1024).toFixed(0)} KB`;
};
console.log(`✓ 云游构建完成：yujian.js(${size('yujian.js')}) · dist/yujian.js(${size('dist/yujian.js')}) · dist/yujian.html(${size('dist/yujian.html')})`);
if (!/\.\/yujian\.js/.test(htmlDist)) console.warn('  ! dist/yujian.html 未替换入口脚本，请检查 yujian.html 的脚本标签');
