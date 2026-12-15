/* 临时：只重建 dist/scenes.js + dist/scenes.html，
 * 绕开 build-viewer-test（它会用根目录旧版 dungeon.html 覆盖 dist 里的新版本）。 */
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');

await build({
  bundle: true,
  format: 'esm',
  target: ['es2020'],
  loader: { '.css': 'css' },
  legalComments: 'none',
  define: { 'process.env.NODE_ENV': '"production"' },
  entryPoints: [path.join(root, 'src/scenes.js')],
  outfile: path.join(dist, 'scenes.js'),
});
fs.copyFileSync(path.join(root, 'scenes.html'), path.join(dist, 'scenes.html'));
console.log('✓ dist/scenes.js + dist/scenes.html');
