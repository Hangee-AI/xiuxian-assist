/**
 * 打包成"双击就能开"的单文件 HTML，并校验整套运行资源。
 *
 * 产物：
 *   灵墟.html        （项目根目录）
 *   dist/灵墟.html   （部署/本地服务用）
 *   dist/assets/     （运行期资产：GLB / 全景 / 标题图 / 序章视频）
 *   dist/scenes.html + dist/scenes.js （2D 命簿子页，灵墟.html 的后山入口会开它）
 *
 * 资源清单校验：R-33 首页新视角主视觉（title-r33-*）、scenes.html 依赖的 css/js、序章视频、manifest.js
 * 里列出的每个 GLB、主场景 hero.glb、全景图，缺任何一个都报红并以非 0 退出，
 * 不再像以前那样 try/catch 静默跳过。
 *
 * 用法：
 *   node scripts/build-standalone.mjs
 */
import { build } from 'esbuild';
import {
  readFile, writeFile, mkdir, copyFile, stat, readdir,
} from 'node:fs/promises';
import {
  existsSync, statSync, openSync, readSync, closeSync, readFileSync,
} from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');

/* 根 assets/ 与 assets/manifest.js 不在仓库时直接报明确原因（已知不含单文件版）。 */
if (!existsSync(path.join(root, 'assets/manifest.js'))) {
  console.error('✗ build-standalone：根 assets/manifest.js 缺失（已知不含：灵墟.html 单文件版不在发布包内；需先补齐根 assets/ 与素材校验清单）');
  process.exit(1);
}

const kb = (n) => (n / 1024).toFixed(0) + ' KB';
const mb = (n) => (n / 1048576).toFixed(1) + ' MB';
const log = (s = '') => console.log(s);
const ok = (s) => console.log('  \x1b[32m✓\x1b[0m ' + s);
const bad = (s) => console.log('  \x1b[31m✗\x1b[0m ' + s);
const warn = (s) => console.log('  \x1b[33m!\x1b[0m ' + s);

/* ------------------------------------------------------------------ *
 * 1. 打 JS / CSS，生成单文件
 * ------------------------------------------------------------------ */
const result = await build({
  entryPoints: [path.join(root, 'src/main.js')],
  bundle: true,
  format: 'iife',
  target: ['es2020'],
  minify: true,
  write: false,
  outdir: path.join(root, '.build-tmp'),
  legalComments: 'none',
  loader: { '.css': 'css' },
  define: { 'process.env.NODE_ENV': '"production"' },
});

let js = '';
let css = '';
for (const file of result.outputFiles) {
  if (file.path.endsWith('.css')) css = file.text;
  else js = file.text;
}
if (!js) throw new Error('esbuild 没有产出 JS bundle');

const template = await readFile(path.join(root, 'index.html'), 'utf8');

// 注意：replacement 必须用函数形式。
// 压缩后的代码里包含 $& / $' / $` / $$ 之类的序列，用字符串形式会被 String.replace 当成
// 替换模式展开，结果就是把整个 HTML 插进 JS 里（表现为 SyntaxError: Unexpected token '<'）。
const html = template
  .replace(/\s*<script type="module" src="[^"]*"><\/script>\s*/, () => '\n')
  .replace(/<\/head>/, () => `  <style>\n${css}\n  </style>\n  </head>`)
  .replace(/<\/body>/, () => `    <script>\n${js}\n    </script>\n  </body>`);

await writeFile(path.join(root, '灵墟.html'), html, 'utf8');
await mkdir(dist, { recursive: true });
await writeFile(path.join(dist, '灵墟.html'), html, 'utf8');

/* ------------------------------------------------------------------ *
 * 2. 同步资产与子页（只补缺失/更新的文件，避免每次重拷 1 GB）
 * ------------------------------------------------------------------ */
async function syncTree(srcDir, dstDir, { overwrite = true } = {}) {
  if (!existsSync(srcDir)) return { files: 0, bytes: 0 };
  await mkdir(dstDir, { recursive: true });
  let files = 0;
  let bytes = 0;
  for (const ent of await readdir(srcDir, { withFileTypes: true })) {
    const s = path.join(srcDir, ent.name);
    const d = path.join(dstDir, ent.name);
    /* cg/_old 是旧版 CG 备份，代码零引用，不随部署包走（保存在 art-refs/_archive）。 */
    if (ent.isDirectory() && s.replace(/\\/g, '/').endsWith('/dungeon/cg/_old')) continue;
    if (ent.isDirectory()) {
      const sub = await syncTree(s, d, { overwrite });
      files += sub.files;
      bytes += sub.bytes;
    } else if (ent.isFile()) {
      let need = !existsSync(d);
      if (!need && overwrite) {
        const [ss, ds] = await Promise.all([stat(s), stat(d)]);
        need = ss.size !== ds.size || ss.mtimeMs > ds.mtimeMs + 1000;
      }
      if (need) {
        await copyFile(s, d);
        files++;
        bytes += (await stat(d)).size;
      }
    }
  }
  return { files, bytes };
}

// public/assets 是权威资产树；根 assets/ 只用来补齐 public 里没有的（如 hdri）
const a1 = await syncTree(path.join(root, 'public/assets'), path.join(dist, 'assets'), { overwrite: true });
const a2 = await syncTree(path.join(root, 'assets'), path.join(dist, 'assets'), { overwrite: false });
ok(`资产同步：新增/更新 ${a1.files + a2.files} 个文件 · ${mb(a1.bytes + a2.bytes)}`);

// 2D 命簿子页：灵墟.html 的后山入口会打开 ./scenes.html
// scenes.js 必须从 src/ 现场打包：根目录那份是历史产物，会落后于 src（旧档补 life.dungeon 就在 src/life.js 里）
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
ok(`子页打包：dist/scenes.js（${kb(statSync(path.join(dist, 'scenes.js')).size)}）`);

// 根入口 panorama.html / scenes.html 引用根目录 bundle；同步一份最新产物
for (const f of ['pano.js', 'scenes.js']) {
  const src = path.join(dist, f);
  if (existsSync(src)) {
    await copyFile(src, path.join(root, f));
    ok(`根入口同步：${f}`);
  }
}
{
  const src = path.join(root, 'scenes.html');
  const dst = path.join(dist, 'scenes.html');
  if (existsSync(src)) {
    const changed = !existsSync(dst) || readFileSync(src, 'utf8') !== readFileSync(dst, 'utf8');
    if (changed) await copyFile(src, dst);
    ok(`子页同步：dist/scenes.html${changed ? '（已更新）' : '（无变化）'}`);
  }
}

/* ------------------------------------------------------------------ *
 * 3. 资源清单校验
 * ------------------------------------------------------------------ */
const checks = [];

/** 读文件头，验证魔数 */
function headOf(abs, n = 12) {
  const buf = Buffer.alloc(n);
  const fd = openSync(abs, 'r');
  try {
    readSync(fd, buf, 0, n, 0);
  } finally {
    closeSync(fd);
  }
  return buf;
}

/**
 * @param {string} rel        dist 下的相对路径
 * @param {object} opt
 * @param {number} opt.min    最小字节数，低于它视为"疑似空文件"
 * @param {'glb'|'jpg'|'mp4'|''} opt.kind  魔数类型
 * @param {string} opt.label  展示名，默认就是 rel
 */
function need(rel, { min = 1, kind = '', label = '' } = {}) {
  const name = label || rel;
  const abs = path.join(dist, rel);
  const row = { rel, name, ok: false, detail: '' };
  try {
    const st = statSync(abs);
    if (!st.isFile()) {
      row.detail = '不是文件';
    } else if (st.size < min) {
      row.detail = `仅 ${kb(st.size)}（< ${kb(min)}），疑似缺内容`;
    } else {
      const head = headOf(abs);
      if (kind === 'glb' && head.toString('ascii', 0, 4) !== 'glTF') {
        row.detail = '不是 GLB（魔数不是 glTF）';
      } else if (kind === 'jpg' && !(head[0] === 0xff && head[1] === 0xd8)) {
        row.detail = '不是 JPG（缺 FFD8）';
      } else if (kind === 'mp4' && head.toString('ascii', 4, 8) !== 'ftyp') {
        row.detail = '不是 MP4（缺 ftyp）';
      } else {
        row.ok = true;
        row.detail = kb(st.size);
      }
    }
  } catch {
    row.detail = '缺失';
  }
  checks.push(row);
  return row;
}

// 3.1 单文件本体
// 标题页已改为纯 2D 菜单，单文件从 ~700 KB 降到 ~46 KB，不能再按 500 KB 卡；
// 体积下限只防"空壳"，真正校验内联脚本里有没有 main.js 的存档逻辑。
{
  const row = need('灵墟.html', { min: 20 * 1024, label: '灵墟.html（单文件）' });
  if (row.ok) {
    const raw = readFileSync(path.join(dist, '灵墟.html'), 'utf8');
    if (!raw.includes('lingxu.save.v1') || !/<script[\s>]/.test(raw)) {
      row.ok = false;
      row.detail = '内联脚本里找不到 main.js 存档逻辑';
    }
  }
}

// 3.2 标题页背景
need('assets/scenes/title-r33-landscape.webp', { min: 50 * 1024, kind: 'webp', label: 'R-33 标题横版主视觉 assets/scenes/title-r33-landscape.webp' });
need('assets/scenes/title-r33-portrait.webp', { min: 30 * 1024, kind: 'webp', label: 'R-33 标题竖版主视觉 assets/scenes/title-r33-portrait.webp' });

// 3.3 序章视频
need('assets/video/intro-a.mp4', { min: 100 * 1024, kind: 'mp4', label: '序章视频 intro-a.mp4' });
need('assets/video/intro-b.mp4', { min: 100 * 1024, kind: 'mp4', label: '序章视频 intro-b.mp4' });

// 3.4 主场景 GLB（hero + manifest.js 里每个节点）
const manifestUrl = pathToFileURL(path.join(root, 'assets/manifest.js')).href;
const { default: ASSETS } = await import(manifestUrl);
const glbs = new Set(['hero.glb']);
for (const node of Object.values(ASSETS?.nodes || {})) {
  if (node?.model) glbs.add(node.model);
}
for (const f of glbs) {
  need(`assets/${f}`, { min: 100 * 1024, kind: 'glb', label: `GLB assets/${f}` });
}

// 3.5 全景图（world.pano）
if (ASSETS?.world?.pano) {
  need(`assets/${ASSETS.world.pano}`, { min: 100 * 1024, kind: 'jpg', label: `全景 assets/${ASSETS.world.pano}` });
}

// 3.6 scenes.html 依赖的 css/js：解析页面里所有本地 src/href
const scenesRel = 'scenes.html';
if (existsSync(path.join(dist, scenesRel))) {
  const htmlText = readFileSync(path.join(dist, scenesRel), 'utf8');
  const refs = [...htmlText.matchAll(/(?:src|href)=["']([^"']+)["']/g)]
    .map((m) => m[1])
    .filter((u) => !/^(?:[a-z]+:|\/\/|data:|#)/i.test(u));
  const seen = new Set();
  for (const u of refs) {
    const rel = decodeURIComponent(u.split('?')[0].split('#')[0]);
    if (!rel || rel.startsWith('/') || seen.has(rel)) continue;
    seen.add(rel);
    const r = need(rel, { min: 1024, label: `scenes.html 依赖 ${rel}` });
    if (r.ok && /\.js$/i.test(rel)) {
      const head = readFileSync(path.join(dist, rel), 'utf8').slice(0, 400);
      if (/<html/i.test(head)) {
        r.ok = false;
        r.detail = '内容像 HTML，不是 JS bundle';
      }
    }
  }
} else {
  checks.push({ rel: scenesRel, name: 'scenes.html（2D 命簿子页）', ok: false, detail: '缺失' });
}

// 3.7 附加提示：入墟后山/剑狱要用到，缺了不阻塞单文件构建，但会亮黄灯
for (const f of ['backhill.html', 'abyss.html', 'dungeon.html']) {
  if (!existsSync(path.join(dist, f))) {
    warn(`附属页 dist/${f} 不在（后山/剑狱入口会 404，请先跑对应的构建脚本）`);
  }
}

/* ------------------------------------------------------------------ *
 * 4. 报告
 * ------------------------------------------------------------------ */
const failed = checks.filter((c) => !c.ok);
log('');
log('资源清单校验（dist/）');
const pad = (s) => (s.length >= 44 ? s + ' ' : s.padEnd(44, ' '));
for (const c of checks) {
  if (c.ok) ok(pad(c.name) + c.detail);
  else bad(pad(c.name) + c.detail);
}
log('');

const outKb = kb(Buffer.byteLength(html, 'utf8'));
log('✓ 单文件已生成');
log(`  灵墟.html        ${outKb}`);
log(`  dist/灵墟.html   ${outKb}`);
log(`  (js ${kb(Buffer.byteLength(js, 'utf8'))} / css ${kb(Buffer.byteLength(css, 'utf8'))})`);

if (failed.length) {
  log('');
  bad(`构建失败：${failed.length} 项资源缺失/异常（见上），不要带着残缺包去验收。`);
  process.exitCode = 1;
} else {
  ok(`资源清单 ${checks.length} 项全部通过`);
}
