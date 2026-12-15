#!/usr/bin/env node
/* 打包 2D 版「风回原」遗留源码 → dist/petal-2d.js。
 * 2D 版的可运行 HTML 源已不存在，根 petal.html 只是跳转页；
 * 正式入口由 build-petal3d.mjs 产出 dist/petal3d.html。
 * 这里只保留 JS 产物，不再写 petal.html，避免覆盖 3D 版或自跳转。
 */
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
fs.mkdirSync(dist, { recursive: true });

await build({
  bundle: true,
  format: 'esm',
  target: ['es2020'],
  legalComments: 'none',
  define: { 'process.env.NODE_ENV': '"production"' },
  entryPoints: [path.join(root, 'src/petal/main.js')],
  outfile: path.join(dist, 'petal-2d.js'),
  minify: false,
  sourcemap: false,
});

const shareDir = path.join(root, 'dist-share');
if (fs.existsSync(shareDir)) {
  fs.copyFileSync(path.join(dist, 'petal-2d.js'), path.join(shareDir, 'petal-2d.js'));
}

const kb = (f) => (fs.statSync(path.join(dist, f)).size / 1024).toFixed(0);
console.log(`✓ dist/petal-2d.js (${kb('petal-2d.js')} KB) · 2D 版仅保留 JS，入口跳 3D`);
