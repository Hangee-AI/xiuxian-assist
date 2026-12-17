#!/usr/bin/env node
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
fs.mkdirSync(dist, { recursive: true });

const entry = path.join(root, 'src/secret-realm/main.js');
const rootJs = path.join(root, 'secret-realm.bundle.js');
const outJs = path.join(dist, 'secret-realm.js');

const common = {
  bundle: true,
  format: 'esm',
  target: ['es2020'],
  legalComments: 'none',
  define: { 'process.env.NODE_ENV': '"production"' },
  entryPoints: [entry],
  charset: 'utf8',
  sourcemap: false,
  logLevel: 'warning',
};
// 根目录保留未压缩版便于调试；dist 用压缩版（K-14 首屏/包体收口）
await build({ ...common, outfile: rootJs, minify: false });
await build({ ...common, outfile: outJs, minify: true });

const stamp = crypto.createHash('sha1').update(fs.readFileSync(outJs)).digest('hex').slice(0, 10);
let html = fs.readFileSync(path.join(root, 'secret-realm.html'), 'utf8');
html = html
  .replace("window.__ASSET_BASE__ = './public/assets/';", "window.__ASSET_BASE__ = './assets/';")
  .replace('./secret-realm.bundle.js', `./secret-realm.js?v=${stamp}`);
fs.writeFileSync(path.join(dist, 'secret-realm.html'), html);

function ensureFile(rel) {
  const src = path.join(root, 'public/assets', rel);
  const dst = path.join(dist, 'assets', rel);
  if (!fs.existsSync(src)) {
    console.warn('missing asset:', rel);
    return;
  }
  const need = !fs.existsSync(dst) || fs.statSync(src).size !== fs.statSync(dst).size || fs.statSync(src).mtimeMs > fs.statSync(dst).mtimeMs;
  if (!need) return;
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.copyFileSync(src, dst);
}
function ensureDir(rel) {
  const src = path.join(root, 'public/assets', rel);
  const dst = path.join(dist, 'assets', rel);
  if (!fs.existsSync(src)) {
    console.warn('missing asset dir:', rel);
    return;
  }
  fs.cpSync(src, dst, { recursive: true, force: true });
}

[
  'models/char1-model.glb',
  'lantern-stone.glb',
  'tower-low.glb',
  'wolf.glb',
  'abyss/shade.glb',
  'gate-ruin.glb', 'stele.glb', 'pillar-broken.glb', 'pillar-fallen.glb',
  'pillar-tall.glb', 'rubble-pile.glb', 'wall-niche.glb', 'wall.glb',
  'banner.glb', 'statue-hand.glb',
  'voice/bgm/bgm-1.mp3', 'voice/bgm/bgm-2.mp3', 'voice/bgm/bgm-3.mp3', 'voice/bgm/bgm-4.mp3',
].forEach(ensureFile);
[
  'mega/Realistic_Beech_Tree_3D_Vegetation-b9989d64',
  'mega/Dead_Tree-32d7481a',
  'mega/Cliff_Rock_Boulder_Field-31a6384e',
  'mega/Forest_Floor-95f47239',
  'mega/Wild_Grass-50d9a417',
  'mega/Grass_Clumps-e6d0a66a',
  'mega/Old_Gravestone-656f0685',
  'mega/Stone_Pillar-15ef9b82',
  'mega/Game_ready_grass-ce4a3934',
  'mega/Dead_Tree_Stump-e74682c8',
  'mega/Ancient_Temple_Stairs-3b79f3b7',
  'mega/Ancient_Temple_Jungle_Roots-b8621abc',
  'mega/Medieval_Sword-c4ebfb22',
  'mega/Grass-2f4c8d27',
  'mega/Granite_Rock_Face-6896fe23',
].forEach(ensureDir);

const mb = (f) => (fs.statSync(path.join(dist, f)).size / 1024 / 1024).toFixed(2);
console.log(`✓ dist/secret-realm.html + secret-realm.js (${mb('secret-realm.js')} MB)`);
