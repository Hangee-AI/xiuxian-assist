/**
 * 灵墟 · 开发预览构建
 * ------------------------------------------------------------
 * 把 src/ 打包成浏览器能直接跑的 dist/app.js + dist/app.css，
 * 生成 dist/index.html，并把 public/assets/ 的模型一起拷进去。
 *
 * 为什么需要它：index.html 里的源码是 ES module，其中 `import './style.css'`
 * 浏览器原生不支持（会报 MIME type 错误），所以必须先用 esbuild 打一遍。
 *
 * 用法：node scripts/build-dev.mjs
 * 结果：dist/ 就是一个能直接部署的静态站点（Netlify Drop 拖这个文件夹）。
 */
import * as esbuild from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const assetsSrc = path.join(root, 'public', 'assets');

fs.mkdirSync(dist, { recursive: true });
// 只清掉「经典版」自己的产物，保留 dist/walk.* 与 dist/viewer.*（3DGS 行走版）
for (const f of ['app.js', 'app.css', 'index.html']) {
  fs.rmSync(path.join(dist, f), { force: true });
}

const result = await esbuild.build({
  entryPoints: [path.join(root, 'src', 'main.js')],
  bundle: true,
  format: 'iife',
  target: ['es2020'],
  minify: false,
  sourcemap: false,
  outdir: dist,
  entryNames: 'app',
  loader: { '.css': 'css' },
  legalComments: 'none',
  logLevel: 'error',
});

if (result.errors.length) {
  console.error(result.errors);
  process.exit(1);
}

// 生成 dist/index.html：复用根目录 index.html 的骨架，换掉 script/style 引用
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const outHtml = html
  .replace(
    /<script[^>]*src="\/src\/main\.js"[^>]*><\/script>/,
    () => '<script src="./app.js"></script>'
  )
  .replace(/<\/head>/, () => '  <link rel="stylesheet" href="./app.css">\n</head>');
fs.writeFileSync(path.join(dist, 'index.html'), outHtml, 'utf8');

// 拷贝模型（已存在的跳过，避免每次都重拷 50 MB）
let copied = 0;
if (fs.existsSync(assetsSrc)) {
  const dst = path.join(dist, 'assets');
  fs.mkdirSync(dst, { recursive: true });
  for (const f of fs.readdirSync(assetsSrc, { withFileTypes: true })) {
    const target = path.join(dst, f.name);
    if (fs.existsSync(target)) continue;
    fs.cpSync(path.join(assetsSrc, f.name), target, { recursive: true });
    copied++;
  }
}

const kb = (p) => (fs.statSync(p).size / 1024).toFixed(0) + ' KB';
console.log('✓ 预览构建完成');
console.log('  dist/index.html');
console.log('  dist/app.js      ' + kb(path.join(dist, 'app.js')));
console.log('  dist/app.css     ' + kb(path.join(dist, 'app.css')));
console.log('  dist/assets/     ' + copied + ' 项');
