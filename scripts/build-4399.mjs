#!/usr/bin/env node
/* 4399 上传包：根目录 index.html + 相对路径 assets。
 *
 * 4399 的 HTML5 规则（open.4399.cn/docs/#/h5mini/faq）：
 *   - zip 包，主入口必须在根目录，文件名 index.html
 *   - 文件名只允许英文字母、英文括号、数字、下划线、减号
 *   - 只收指定扩展名（html/js/css/json/png/jpg/mp4/txt 等）
 * 所以这里不碰 3D 资源：后山/心渊动辄几十兆一个模型，4399 包只带主游戏和 2D 剑狱。
 *
 * 用法：node scripts/build-4399.mjs
 * 产物：dist-4399/ 与 lingxu-4399.zip
 */
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'dist-4399');
const zipPath = path.join(root, 'lingxu-4399.zip');
const assetsRoot = path.join(root, 'public/assets');
/* music 只给 3D 心渊用，2D 包不带；voice/video 是全景页的入场旁白与环境音 */
const ASSET_DIRS = ['npc', 'pano', 'scenes', 'cg', 'beasts', 'hero', 'voice', 'video', 'dungeon'];
const OK_EXT = new Set([
  'htm', 'html', 'js', 'css', 'jpg', 'jpeg', 'gif', 'png', 'mp3', 'ogg', 'm4a',
  'xml', 'csv', 'dat', 'data', 'json', 'plist', 'wav', 'ttf', 'txt', 'mp4',
  'webp', 'webm', 'wasm', 'atlas', 'fnt',
]);

function copyDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, e.name);
    const d = path.join(dst, e.name);
    if (e.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

fs.mkdirSync(out, { recursive: true });
/* 上一次构建可能留下了已不再使用的资源目录（比如 3D 专用的 music）。
   这里只清 assets 下不在白名单里的目录，不碰任何源码或用户文件。 */
const assetsOut = path.join(out, 'assets');
if (fs.existsSync(assetsOut)) {
  for (const e of fs.readdirSync(assetsOut, { withFileTypes: true })) {
    if (e.isDirectory() && !ASSET_DIRS.includes(e.name)) {
      fs.rmSync(path.join(assetsOut, e.name), { recursive: true, force: true });
    }
  }
}

/* 只打 2D 主游戏；不把 3D 的 glb / 点云带进来 */
const esbuildCommon = {
  bundle: true,
  format: 'esm',
  target: ['es2020'],
  loader: { '.css': 'css' },
  legalComments: 'none',
  define: { 'process.env.NODE_ENV': '"production"' },
};

await build({
  ...esbuildCommon,
  entryPoints: [path.join(root, 'src/scenes.js')],
  outfile: path.join(out, 'scenes.js'),
});
/* 主游戏里点很多地点会进 panorama.html，缺了它整条探索链就断了 */
await build({
  ...esbuildCommon,
  entryPoints: [path.join(root, 'src/pano.js')],
  outfile: path.join(out, 'pano.js'),
});

/* index.html 必须是根入口。先写标记，让 scenes.js 收掉 3D 入口。 */
let html = fs.readFileSync(path.join(root, 'scenes.html'), 'utf8');
/* 入口可能带缓存版本号（src="./scenes.js?v=..."），用宽松匹配兼容两种写法。 */
const markerRe = /(<script type="module" src="\.\/scenes\.js(?:\?[^"]*)?"><\/script>)/;
const found = html.match(markerRe);
if (!found) throw new Error('scenes.html 里找不到 scenes.js 入口');
const marker = found[1];
html = html.replace(
  marker,
  '<script>window.__LINGXU_2D_ONLY=true;</script>\n    ' + marker
);
fs.writeFileSync(path.join(out, 'index.html'), html, 'utf8');
/* panorama.html 回舆图时会跳 scenes.html，这个入口也得在包里 */
fs.writeFileSync(path.join(out, 'scenes.html'), html, 'utf8');
fs.copyFileSync(path.join(root, 'panorama.html'), path.join(out, 'panorama.html'));

/* 2D 剑狱是主游戏同页 iframe，和 index.html 放在同一层 */
fs.copyFileSync(path.join(root, 'dungeon.html'), path.join(out, 'dungeon.html'));
/* dungeon.html 顶部 <script src="pfx-lite.js">：缺了会 404 且特效全废，必须同层带一份。 */
if (fs.existsSync(path.join(root, 'pfx-lite.js'))) {
  fs.copyFileSync(path.join(root, 'pfx-lite.js'), path.join(out, 'pfx-lite.js'));
}
/* 全景页可能单独 import sfx，原样留一份，免得 404 */
if (fs.existsSync(path.join(root, 'src/sfx.js'))) {
  fs.copyFileSync(path.join(root, 'src/sfx.js'), path.join(out, 'sfx.js'));
}

for (const d of ASSET_DIRS) {
  const src = path.join(assetsRoot, d);
  if (!fs.existsSync(src)) continue;
  copyDir(src, path.join(out, 'assets', d));
}

/* 4399 的包要上传，体积太大会让人等到放弃。复用发布目录那套同格式重编码：
   PNG 调色板、JPG 渐进式、MP3 96k，文件名不变，不用改任何引用。 */
if (!process.argv.includes('--no-slim')) {
  execFileSync('python', ['scripts/slim-release.py', '--dir', 'dist-4399/assets'], {
    cwd: root,
    stdio: 'inherit',
    env: { ...process.env, PYTHONIOENCODING: 'utf-8' },
  });
}

/* 4399 会静默过滤不合规文件名，发出去才发现少图就晚了：先在本地拦住。 */
const badName = [];
const badExt = [];
let files = 0;
let bytes = 0;
function check(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      check(p);
      continue;
    }
    files++;
    bytes += fs.statSync(p).size;
    const ext = path.extname(e.name).slice(1).toLowerCase();
    if (!OK_EXT.has(ext)) badExt.push(path.relative(out, p));
    if (!/^[A-Za-z0-9_\-().]+$/.test(e.name)) badName.push(path.relative(out, p));
  }
}
check(out);
if (!fs.existsSync(path.join(out, 'index.html'))) throw new Error('根目录缺少 index.html');
if (badName.length || badExt.length) {
  console.error('文件名不合规（4399 会过滤）:', badName.slice(0, 30));
  console.error('扩展名不在白名单:', badExt.slice(0, 30));
  process.exit(1);
}

/* 打包成根目录就是 index.html 的 zip。
   不用 PowerShell 的 ZipFile：Windows 版会写出反斜杠条目，4399 解包时容易丢图。 */
execFileSync('python', ['scripts/zip-4399.py', 'dist-4399', 'lingxu-4399.zip'], {
  cwd: root,
  stdio: 'inherit',
  env: { ...process.env, PYTHONIOENCODING: 'utf-8' },
});

const mb = (n) => (n / 1048576).toFixed(1);
console.log(`✓ dist-4399: ${files} 个文件，${mb(bytes)} MB`);
console.log(`✓ ${path.basename(zipPath)}: ${mb(fs.statSync(zipPath).size)} MB（根目录 index.html）`);
