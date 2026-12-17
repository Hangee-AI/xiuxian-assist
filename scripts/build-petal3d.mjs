#!/usr/bin/env node
/* 打包 3D 版「灵墟 · 风回原」→ dist/petal3d.html + dist/petal3d.js
 * 骑手是程序建模的御剑剑修（src/petal3d/hero.js），不再带 rider.glb。
 * 2D 版源码仍在 src/petal/，由 build-petal.mjs 产出 dist/petal.html。
 */
import { build } from 'esbuild';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
fs.mkdirSync(dist, { recursive: true });

const htmlEntry = path.join(root, 'petal3d.html');
if (!fs.existsSync(htmlEntry)) {
  console.error('✗ build-petal3d：根 petal3d.html 缺失（已知不含：petal3d.html 不在发布包内，2D 正式入口为 petal2d.html）');
  process.exit(1);
}

await build({
  bundle: true,
  format: 'esm',
  target: ['es2020'],
  legalComments: 'none',
  define: { 'process.env.NODE_ENV': '"production"' },
  entryPoints: [path.join(root, 'src/petal3d/main.js')],
  outfile: path.join(dist, 'petal3d.js'),
  minify: false,
  sourcemap: false,
});

// 根入口 petal3d.html 引用 ./petal3d.js；同步一份，避免根页跑旧 bundle
fs.copyFileSync(path.join(dist, 'petal3d.js'), path.join(root, 'petal3d.js'));

// 给脚本带上内容指纹，免得改完代码浏览器还吃旧缓存
const js = fs.readFileSync(path.join(dist, 'petal3d.js'));
const tag = crypto.createHash('sha1').update(js).digest('hex').slice(0, 8);
const html = fs
  .readFileSync(htmlEntry, 'utf8')
  .replace('./petal3d.js', `./petal3d.js?v=${tag}`);
fs.writeFileSync(path.join(dist, 'petal3d.html'), html);

// 旧 petal.html 链接保留为跳转页，避免外链/书签拿到自跳转或 2D 残留。
const redirect = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>灵墟 · 风回原</title>
<meta http-equiv="refresh" content="0; url=./petal3d.html" />
<style>html,body{margin:0;height:100%;background:#cfe4ef}</style>
</head>
<body>
<script>location.replace('./petal3d.html' + location.search + location.hash);</script>
</body>
</html>
`;
fs.writeFileSync(path.join(dist, 'petal.html'), redirect);

const shareDir = path.join(root, 'dist-share');
if (fs.existsSync(shareDir)) {
  fs.copyFileSync(path.join(dist, 'petal3d.html'), path.join(shareDir, 'petal3d.html'));
  fs.copyFileSync(path.join(dist, 'petal3d.js'), path.join(shareDir, 'petal3d.js'));
  fs.writeFileSync(path.join(shareDir, 'petal.html'), redirect);
}

const kb = (f) => (fs.statSync(path.join(dist, f)).size / 1024).toFixed(0);
console.log(`✓ dist/petal3d.html + dist/petal3d.js (${kb('petal3d.js')} KB)`);
