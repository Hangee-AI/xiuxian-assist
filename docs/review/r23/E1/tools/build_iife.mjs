#!/usr/bin/env node
/**
 * R-23 E1 试玩包：把 fb2852f 基线的各入口打成经典 IIFE 脚本，便于 file:// 双击直接运行。
 * 说明：Vite/ESM 产物在 Chrome file:// 下会被 CORS 拦截（type=module + crossorigin），
 * 这里只改打包产物的模块形态，不改 src/、index.html、scenes.html、vite.config.js。
 *
 * 用法：node build_iife.mjs <stage-dir> [repo-root]
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = process.argv[3] || path.resolve(here, '../../../../../..');
const stage = process.argv[2];
if (!stage) {
  console.error('用法：node build_iife.mjs <stage-dir> [repo-root]');
  process.exit(2);
}
const require = createRequire(path.join(root, 'package.json'));
const { build } = require('esbuild');

const jobs = [
  { entry: 'src/main.js', out: 'assets/app.js', css: 'empty' },
  { entry: 'src/scenes.js', out: 'scenes.js' },
  { entry: 'src/pano.js', out: 'pano.js' },
  { entry: 'src/petal/main.js', out: 'petal2d.js' },
  { entry: 'src/shijing.js', out: 'shijing.js' },
  { entry: 'src/yujian/main.js', out: 'yujian.js' },
];
for (const j of jobs) {
  const t0 = Date.now();
  const r = await build({
    entryPoints: [path.join(root, j.entry)],
    outfile: path.join(stage, j.out),
    bundle: true,
    format: 'iife',
    target: ['es2020'],
    minify: true,
    keepNames: true,
    charset: 'utf8',
    legalComments: 'none',
    define: { 'process.env.NODE_ENV': '"production"' },
    loader: { '.css': j.css || 'empty' },
    logLevel: 'warning',
  });
  console.log(`  built ${j.out} (${Date.now() - t0}ms, errors=${r.errors.length})`);
}
