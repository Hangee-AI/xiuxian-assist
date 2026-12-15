#!/usr/bin/env node
/* 本地 GLB 四视图查看器：用于接素材前检查剪影、比例、朝向、贴图。
 * 产物：dist/glb-viewer.html + dist/glb-viewer.js
 * 用法：node scripts/build-glb-viewer.mjs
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
  entryPoints: [path.join(root, 'tools/glb-viewer.js')],
  outfile: path.join(dist, 'glb-viewer.js'),
  minify: false,
  sourcemap: false,
});

fs.copyFileSync(path.join(root, 'tools/glb-viewer.html'), path.join(dist, 'glb-viewer.html'));

console.log('✓ dist/glb-viewer.html + dist/glb-viewer.js');
