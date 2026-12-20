#!/usr/bin/env node
/* 打包后山秘境枢纽 →
 *   dist/backhill.html + dist/backhill.js
 *   dist/dungeon.html
 *   dist/jindeng.html + dist-share/jindeng.html（court 门依赖的独立包）
 * 并把页面需要的 GLB 素材补齐到 dist/assets。
 */
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildJindeng } from './build-jindeng.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
fs.mkdirSync(dist, { recursive: true });

async function bundle(entry, outfile, minify) {
  await build({
    bundle: true,
    format: 'esm',
    target: ['es2020'],
    legalComments: 'none',
    define: { 'process.env.NODE_ENV': '"production"' },
    entryPoints: [path.join(root, entry)],
    outfile: path.join(dist, outfile),
    minify,
    charset: 'utf8',
    sourcemap: false,
    logLevel: 'warning',
  });
}

await bundle('src/backhill/main.js', 'backhill.js', true);

function copyHtml(src, dst, rewrite) {
  let html = fs.readFileSync(path.join(root, src), 'utf8');
  if (rewrite) html = rewrite(html);
  fs.writeFileSync(path.join(dist, dst), html, 'utf8');
}

copyHtml('backhill.html', 'backhill.html', (s) =>
  s.replace('./dist/backhill.js?v=20261123e', './backhill.js?v=20261123e')
);
fs.copyFileSync(path.join(root, 'dungeon.html'), path.join(dist, 'dungeon.html'));
// dungeon.html 顶部同步引 pfx-lite.js，dist / dist-share 都要带上，否则一进剑狱就 404。
const pfx = path.join(root, 'pfx-lite.js');
if (fs.existsSync(pfx)) {
  fs.copyFileSync(pfx, path.join(dist, 'pfx-lite.js'));
  const shareDir = path.join(root, 'dist-share');
  if (fs.existsSync(shareDir)) fs.copyFileSync(pfx, path.join(shareDir, 'pfx-lite.js'));
}

/* court 门指向 jindeng.html：由独立构建脚本产出小 HTML + 外链资源。
   根 jindeng.html（62MB 历史归档）缺失时明确跳过，不阻塞后山/剑狱构建；
   jindeng.html 不在本次发布包内，补齐归档后重跑 npm run build:jindeng。 */
const jindengLegacy = path.join(root, 'jindeng.html');
let jindengBuilt = false;
if (fs.existsSync(jindengLegacy)) {
  await buildJindeng();
  jindengBuilt = true;
} else {
  console.warn('! 跳过烬灯（jindeng.html）：根 jindeng.html 缺失，烬灯页面不在本次发布包内');
}

/* 素材：按大小 + 时间判断，避免每次整包重拷。 */
function ensureFile(rel) {
  const src = path.join(root, 'public/assets', rel);
  const dst = path.join(dist, 'assets', rel);
  if (!fs.existsSync(src)) return false;
  const need =
    !fs.existsSync(dst) ||
    fs.statSync(src).size !== fs.statSync(dst).size ||
    fs.statSync(src).mtimeMs > fs.statSync(dst).mtimeMs;
  if (need) {
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.copyFileSync(src, dst);
  }
  return true;
}

['tower.glb', 'hero-ink.glb', 'hero-v1.glb', 'hero-char1.glb', 'hero.glb', 'sword-giant.glb', 'beast-bone.glb', 'anim/baked-char1/run.glb'].forEach(ensureFile);

function ensureDir(rel, skip = new Set()) {
  const src = path.join(root, 'public/assets', rel);
  if (!fs.existsSync(src)) return;
  const walk = (s, d) => {
    fs.mkdirSync(d, { recursive: true });
    for (const e of fs.readdirSync(s, { withFileTypes: true })) {
      if (skip.has(e.name)) continue;
      const sp = path.join(s, e.name);
      const dp = path.join(d, e.name);
      if (e.isDirectory()) walk(sp, dp);
      else if (
        !fs.existsSync(dp) ||
        fs.statSync(sp).size !== fs.statSync(dp).size ||
        fs.statSync(sp).mtimeMs > fs.statSync(dp).mtimeMs
      ) {
        fs.copyFileSync(sp, dp);
      }
    }
  };
  walk(src, path.join(dist, 'assets', rel));
}

ensureDir('mega');
ensureDir('dungeon');
ensureDir('anim');
ensureDir('abyss', new Set(['concept']));
// R-22 v2 · B2：后山五角色新模型（public/assets/backhill/char/*.glb）
ensureDir('backhill', new Set(['_backup']));

const kb = (f) => (fs.statSync(path.join(dist, f)).size / 1024).toFixed(0);
console.log(`✓ dist/backhill.html + backhill.js (${kb('backhill.js')} KB)`);
console.log('✓ dist/dungeon.html');
if (jindengBuilt) console.log('✓ dist/jindeng.html + dist-share/jindeng.html');
else console.log('· dist/jindeng.html 未生成（已知不含：缺根 jindeng.html）');
