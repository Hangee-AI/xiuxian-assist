/* 只重建 dist 里的 Vue/主页面产物，不碰已经打包好的小游戏和 1.4G 素材。
 * 用法：npx vite build --config scripts/vite.dist.config.mjs
 */
import { defineConfig } from 'vite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export default defineConfig({
  root,
  publicDir: false,
  build: {
    outDir: path.join(root, 'dist'),
    emptyOutDir: false,
  },
});
