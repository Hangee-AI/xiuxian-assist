#!/usr/bin/env node
/**
 * W7-K1 · 多入口共享 chunk 构建（dist 瘦身）
 *
 * 把 scenes / pano / shijing / yujian / backhill / abyss / secret-realm 七个 ESM 入口
 * 放进同一次 esbuild 构建，开启 splitting：
 *   - 三份重复的 life.js + 数据包（scenes / pano / shijing）只留一份共享 chunk；
 *   - 六份重复的 three.js（pano / shijing / yujian / backhill / abyss / secret-realm）只留一份。
 *
 * 产物：dist/<entry>.js + dist/chunks/*.js。
 * 同时：
 *   - 把 dist/shijing.html、dist/yujian.html 的入口脚本改成 type="module"；
 *   - 把共享 chunk 列表注入 dist/sw.js 的预缓存清单（标记 /* W7-K1_CHUNKS *\/）。
 *
 * 用法：node scripts/build-split.mjs [--report <json>]
 */
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const argv = process.argv.slice(2);
const argValue = (flag, def = '') => {
  const i = argv.indexOf(flag);
  return i >= 0 ? argv[i + 1] : def;
};
const REPORT = argValue('--report', '');

fs.mkdirSync(dist, { recursive: true });

const entries = {
  scenes: path.join(root, 'src/scenes.js'),
  pano: path.join(root, 'src/pano.js'),
  shijing: path.join(root, 'src/shijing.js'),
  yujian: path.join(root, 'src/yujian/main.js'),
  backhill: path.join(root, 'src/backhill/main.js'),
  abyss: path.join(root, 'src/abyss/main.js'),
  'secret-realm': path.join(root, 'src/secret-realm/main.js'),
  duel3d: path.join(root, 'src/duel3d/main.js'),
};

const chunksDir = path.join(dist, 'chunks');
fs.rmSync(chunksDir, { recursive: true, force: true });

const result = await build({
  entryPoints: entries,
  bundle: true,
  format: 'esm',
  splitting: true,
  outdir: dist,
  entryNames: '[name]',
  chunkNames: 'chunks/[name]-[hash]',
  minify: true,
  keepNames: true,
  charset: 'utf8',
  legalComments: 'none',
  define: { 'process.env.NODE_ENV': '"production"' },
  target: ['es2020'],
  sourcemap: false,
  logLevel: 'warning',
  metafile: true,
});

const outputs = Object.entries(result.metafile.outputs)
  .map(([file, meta]) => ({
    file: path.relative(dist, path.resolve(root, file)).replaceAll('\\', '/'),
    bytes: meta.bytes,
  }))
  .sort((a, b) => b.bytes - a.bytes);
const chunks = outputs.filter((o) => o.file.startsWith('chunks/')).map((o) => o.file);

/* HTML 入口改为 module（ESM 产物里有 import 语句） */
function ensureModuleScript(htmlRel, scriptRel) {
  const file = path.join(dist, htmlRel);
  if (!fs.existsSync(file)) return false;
  let html = fs.readFileSync(file, 'utf8');
  const esc = scriptRel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`<script\\s+(?!type=["']module["'])[^>]*src=["']\\./${esc}["'][^>]*></script>`);
  const next = html.replace(re, (m) => m.replace('<script', '<script type="module"'));
  if (next !== html) {
    fs.writeFileSync(file, next, 'utf8');
    return true;
  }
  return /<script[^>]*type=["']module["'][^>]*src=["']\.\//.test(html);
}
const moduleHtml = {
  'shijing.html': ensureModuleScript('shijing.html', 'shijing.js'),
  'yujian.html': ensureModuleScript('yujian.html', 'yujian.js'),
};
const duel3dHtml = path.join(root, 'duel3d.html');
if (fs.existsSync(duel3dHtml)) {
  fs.copyFileSync(duel3dHtml, path.join(dist, 'duel3d.html'));
}

/* Service Worker 预缓存共享 chunk */
let swInjected = 0;
const swFile = path.join(dist, 'sw.js');
if (fs.existsSync(swFile)) {
  let sw = fs.readFileSync(swFile, 'utf8');
  sw = sw.replace(/\n\s*'\.\/chunks\/[^']+',/g, '');
  const lines = chunks.map((c) => `  './${c}',`).join('\n');
  if (sw.includes('/* W7-K1_CHUNKS */')) {
    sw = sw.replace('/* W7-K1_CHUNKS */', `${lines}\n  /* W7-K1_CHUNKS */`);
  } else if (sw.includes("const CORE_ASSETS = [")) {
    sw = sw.replace(/(const CORE_ASSETS = \[[\s\S]*?)\n\];/, `$1\n${lines}\n];`);
  }
  fs.writeFileSync(swFile, sw, 'utf8');
  swInjected = chunks.length;
}

const total = outputs.reduce((s, o) => s + o.bytes, 0);
const report = {
  generatedAt: new Date().toISOString(),
  entries: entries,
  chunks,
  outputs,
  totalBytes: total,
  moduleHtml,
  swChunksInjected: swInjected,
};
if (REPORT) {
  fs.mkdirSync(path.dirname(path.resolve(root, REPORT)), { recursive: true });
  fs.writeFileSync(path.resolve(root, REPORT), JSON.stringify(report, null, 2));
}
console.log(`✓ 共享 chunk 构建：7 入口 + ${chunks.length} chunk · 共 ${(total / 1048576).toFixed(2)} MB`);
for (const o of outputs.slice(0, 8)) console.log(`  ${(o.bytes / 1024).toFixed(0).padStart(6)} KB  ${o.file}`);
