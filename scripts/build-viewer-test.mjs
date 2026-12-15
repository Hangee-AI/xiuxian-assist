#!/usr/bin/env node
/* 打包 Aholo Viewer 相关页面到 dist/：
 *   viewer.html  ← src/viewer-test.js（3DGS 画质对比页）
 *   walk.html    ← src/walk.js（3DGS + 第三人称行走）
 * 同时复制 Aholo Viewer 的 worker 文件（必须，否则 worker 里 new URL 失败）。
 */
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const pkgDist = path.join(root, 'node_modules/@manycore/aholo-viewer/dist');

fs.mkdirSync(dist, { recursive: true });

const common = {
  bundle: true,
  format: 'esm',
  target: ['es2020'],
  loader: { '.css': 'css' },
  legalComments: 'none',
  define: { 'process.env.NODE_ENV': '"production"' },
};

await build({
  ...common,
  entryPoints: [path.join(root, 'src/viewer-test.js')],
  outfile: path.join(dist, 'viewer.js'),
});
await build({
  ...common,
  entryPoints: [path.join(root, 'src/walk.js')],
  outfile: path.join(dist, 'walk.js'),
});
// 根 walk.html 仍直接引 ./walk.js，同步更新，避免调试入口跑旧逻辑。
await build({
  ...common,
  entryPoints: [path.join(root, 'src/walk.js')],
  outfile: path.join(root, 'walk.js'),
});
// 图集版（2.5D）：无 three.js，纯 DOM
await build({
  ...common,
  entryPoints: [path.join(root, 'src/scenes.js')],
  outfile: path.join(dist, 'scenes.js'),
});
// 全景版（山门外环视 + 光点交互 + 入场动画）
await build({
  ...common,
  entryPoints: [path.join(root, 'src/pano.js')],
  outfile: path.join(dist, 'pano.js'),
});

// 单模型检视页（调参用）
await build({
  ...common,
  entryPoints: [path.join(root, 'src/model.js')],
  outfile: path.join(dist, 'model.js'),
});

// 入墟·第三人称石庭 pages removed (石庭 已废弃)

for (const f of ['splat-worker.js', 'splat-sort-worker.js', 'transcoder-worker.js']) {
  const src = path.join(pkgDist, f);
  if (fs.existsSync(src)) fs.copyFileSync(src, path.join(dist, f));
}
// panorama.html 内联脚本里有 `import './sfx.js'`（没走打包），原样拷过去，别让浏览器 404
const sfxSrc = path.join(root, 'src/sfx.js');
if (fs.existsSync(sfxSrc)) fs.copyFileSync(sfxSrc, path.join(dist, 'sfx.js'));
for (const page of ['viewer.html', 'walk.html', 'scenes.html', 'panorama.html', 'model.html', 'dungeon.html']) {
  fs.copyFileSync(path.join(root, page), path.join(dist, page));
}
// dungeon.html 结算时会动态 import 灵虚的挂账模块，dist 里也得留一份同路径副本
const rewardSrc = path.join(root, 'src/abyss/outerReward.js');
if (fs.existsSync(rewardSrc)) {
  fs.mkdirSync(path.join(dist, 'src/abyss'), { recursive: true });
  fs.copyFileSync(rewardSrc, path.join(dist, 'src/abyss/outerReward.js'));
}
// dist 里的页面要把源码入口换成打包产物
const modelPage = path.join(dist, 'model.html');
if (fs.existsSync(modelPage)) {
  fs.writeFileSync(modelPage, fs.readFileSync(modelPage, 'utf8').replace('./src/model.js', './model.js'));
}

// 把 public/assets 里新增的文件同步到 dist/assets（已存在的跳过，避免每次重拷 28MB 的 ply）
function syncAssets(srcDir, dstDir) {
  if (!fs.existsSync(srcDir)) return;
  fs.mkdirSync(dstDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const src = path.join(srcDir, entry.name);
    const dst = path.join(dstDir, entry.name);
    if (entry.isDirectory()) syncAssets(src, dst);
    else if (!fs.existsSync(dst) || fs.statSync(src).mtimeMs > fs.statSync(dst).mtimeMs) {
      fs.copyFileSync(src, dst);
    }
  }
}
syncAssets(path.join(root, 'public/assets'), path.join(dist, 'assets'));

const kb = (f) => (fs.statSync(path.join(dist, f)).size / 1024).toFixed(0) + ' KB';
console.log(`✓ dist/viewer.html(${kb('viewer.js')}) + dist/walk.html(${kb('walk.js')}) + dist/model.js(${kb('model.js')}) + workers`);
