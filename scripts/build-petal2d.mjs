#!/usr/bin/env node
/* 打包「风回原 · 御风长卷」（2D/2.5D 夜飞长卷）→ 根 petal2d.js / dist/petal2d.js / dist/petal2d.html
 * 源：src/petal/main.js + world/flight/wake/entities/rider/eggs/audio/schema。
 * 壳：根 petal2d.html（1280×720 逻辑舞台，纯 CSS 重制）。
 * 不打进发布：petal3d.html（旧 3D 骑剑版）与 petal-2d.js（旧无壳产物）保持不动。
 */
import { build } from 'esbuild';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
fs.mkdirSync(dist, { recursive: true });

const entry = path.join(root, 'src/petal/main.js');
const common = {
  bundle: true,
  format: 'esm',
  target: ['es2020'],
  legalComments: 'none',
  define: { 'process.env.NODE_ENV': '"production"' },
  entryPoints: [entry],
  charset: 'utf8',
  sourcemap: false,
};

// 根入口用未压缩版，方便本地调试；dist 用压缩版
await build({ ...common, outfile: path.join(root, 'petal2d.js'), minify: false });
await build({ ...common, outfile: path.join(dist, 'petal2d.js'), minify: true });

const js = fs.readFileSync(path.join(dist, 'petal2d.js'));
const tag = crypto.createHash('sha1').update(js).digest('hex').slice(0, 8);
const html = fs
  .readFileSync(path.join(root, 'petal2d.html'), 'utf8')
  .replace('./petal2d.js', `./petal2d.js?v=${tag}`);
fs.writeFileSync(path.join(dist, 'petal2d.html'), html);

const shareDir = path.join(root, 'dist-share');
if (fs.existsSync(shareDir)) {
  fs.copyFileSync(path.join(dist, 'petal2d.html'), path.join(shareDir, 'petal2d.html'));
  fs.copyFileSync(path.join(dist, 'petal2d.js'), path.join(shareDir, 'petal2d.js'));
}

const kb = (f) => (fs.statSync(path.join(dist, f)).size / 1024).toFixed(0);
console.log(`✓ dist/petal2d.html + dist/petal2d.js (${kb('petal2d.js')} KB) · 根 petal2d.js (${(fs.statSync(path.join(root, 'petal2d.js')).size / 1024).toFixed(0)} KB)`);
