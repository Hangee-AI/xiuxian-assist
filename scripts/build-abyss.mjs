#!/usr/bin/env node
/* 打包独立小游戏「灵墟 · 心渊」→ dist/abyss.html + dist/abyss.js
 * 注意：产物名保持 abyss，别与主体 scenes 混用。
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
  entryPoints: [path.join(root, 'src/abyss/main.js')],
  outfile: path.join(dist, 'abyss.js'),
  minify: true,
  charset: 'utf8',
  sourcemap: false,
});

fs.copyFileSync(path.join(root, 'abyss.html'), path.join(dist, 'abyss.html'));
// 根入口 abyss.html 引用 ./abyss.js；同步一份，避免根页跑旧 bundle
fs.copyFileSync(path.join(dist, 'abyss.js'), path.join(root, 'abyss.js'));

function copyDir(src, dst, skip = new Set()) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dst, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (skip.has(entry.name)) continue;
    const s = path.join(src, entry.name);
    const d = path.join(dst, entry.name);
    if (entry.isDirectory()) copyDir(s, d, skip);
    else fs.copyFileSync(s, d);
  }
}

const heroSrc = path.join(root, 'public/assets/backhill/char/protagonist.glb');
const heroDst = path.join(dist, 'assets/backhill/char/protagonist.glb');
if (fs.existsSync(heroSrc)) {
  const need =
    !fs.existsSync(heroDst) ||
    fs.statSync(heroSrc).size !== fs.statSync(heroDst).size ||
    fs.statSync(heroSrc).mtimeMs > fs.statSync(heroDst).mtimeMs;
  if (need) {
    fs.mkdirSync(path.dirname(heroDst), { recursive: true });
    fs.copyFileSync(heroSrc, heroDst);
  }
}

// 心渊自己的素材：GLB + 贴图。概念图不参与打包。
copyDir(path.join(root, 'public/assets/abyss'), path.join(dist, 'assets/abyss'), new Set(['concept']));

// 重定向后的动捕片段（Quaternius UAL, CC0）
copyDir(path.join(root, 'public/assets/anim'), path.join(dist, 'assets/anim'));

// 配乐单独放在 assets/music，别打进 JS：探索层 + 战斗层
function copyTrack(srcRel, dstRel = srcRel) {
  const src = path.join(root, srcRel);
  const dst = path.join(dist, dstRel);
  if (!fs.existsSync(src)) return;
  const need =
    !fs.existsSync(dst) ||
    fs.statSync(src).size !== fs.statSync(dst).size ||
    fs.statSync(src).mtimeMs > fs.statSync(dst).mtimeMs;
  if (need) {
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.copyFileSync(src, dst);
  }
}
copyTrack('assets/music/tiyuan-01.mp3');
copyTrack('public/assets/voice/bgm/battle.mp3', 'assets/music/battle.mp3');

const kb = (f) => (fs.statSync(path.join(dist, f)).size / 1024).toFixed(0);
console.log(`✓ dist/abyss.html + dist/abyss.js (${kb('abyss.js')} KB)`);
