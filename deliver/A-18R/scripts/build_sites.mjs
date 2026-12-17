#!/usr/bin/env node
/**
 * A-18R 复跑脚本 1/2：从 git 引用构建两套只读静态测量站点（不改仓库源码）
 *
 * 用法（需要 esbuild 0.28.x；3D 附属页需要 three 0.170.x）：
 *   cd /tmp && mkdir -p a18r-deps && cd a18r-deps && npm init -y && npm i esbuild@0.28.2 three@0.170.0
 *   node deliver/A-18R/scripts/build_sites.mjs \
 *     --repo /workspace/repo --before-ref 8f0f71f --after-ref HEAD \
 *     --out /tmp/a18r --deps /tmp/a18r-deps/node_modules
 * 产物：
 *   /tmp/a18r/site-before（8f0f71f 基线）
 *   /tmp/a18r/site-after （integration + deliver/I-01，即当前 merge 分支 HEAD）
 * 只读：只从 repo 执行 git archive，绝不改动 repo 源码。
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';

function arg(k, def) {
  const i = process.argv.indexOf('--' + k);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : def;
}
const REPO = path.resolve(arg('repo', '/workspace/repo'));
const BEFORE_REF = arg('before-ref', '8f0f71f');
const AFTER_REF = arg('after-ref', 'HEAD');
const OUT = path.resolve(arg('out', '/tmp/a18r'));
const DEPS = path.resolve(arg('deps', path.join(REPO, 'node_modules')));

let esbuild;
try {
  const req = createRequire(path.join(DEPS, '_resolve.cjs'));
  esbuild = req(path.join(DEPS, 'esbuild'));
} catch (e) {
  console.error('找不到 esbuild。请先按脚本顶部注释安装 esbuild@0.28.2（以及 three@0.170.0）。');
  console.error(String(e.message || e));
  process.exit(1);
}

function extract(ref, dst) {
  fs.rmSync(dst, { recursive: true, force: true });
  fs.mkdirSync(dst, { recursive: true });
  const r = spawnSync('bash', ['-lc', `git -C "${REPO}" archive "${ref}" | tar -x -C "${dst}"`], { stdio: 'pipe' });
  if (r.status !== 0) throw new Error('git archive failed: ' + r.stderr.toString());
}

async function buildOne(ref, label, outDir) {
  const src = path.join(OUT, 'src-' + label);
  extract(ref, src);
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });
  const htmls = ['index.html', 'scenes.html', 'panorama.html', 'shijing.html', 'yujian.html', 'petal2d.html'];
  for (const h of htmls) {
    const p = path.join(src, h);
    if (fs.existsSync(p)) fs.copyFileSync(p, path.join(outDir, h));
  }
  // title：src/main.js -> app.js + app.css，并改写 index.html
  await esbuild.build({
    entryPoints: [path.join(src, 'src/main.js')],
    bundle: true, format: 'iife', target: ['es2020'], loader: { '.css': 'css' },
    outdir: outDir, entryNames: 'app', logLevel: 'error',
  });
  let idx = fs.readFileSync(path.join(outDir, 'index.html'), 'utf8');
  idx = idx.replace(/<script[^>]*src="\/src\/main\.js"[^>]*><\/script>/, '<script src="./app.js"></script>');
  idx = idx.replace('</head>', '  <link rel="stylesheet" href="./app.css">\n</head>');
  fs.writeFileSync(path.join(outDir, 'index.html'), idx);

  // scenes：src/scenes.js -> scenes.js，并改写 scenes.html 的入口（去掉 ?v=）
  await esbuild.build({
    entryPoints: [path.join(src, 'src/scenes.js')],
    bundle: true, format: 'iife', target: ['es2020'],
    outfile: path.join(outDir, 'scenes.js'), logLevel: 'error',
  });
  let sc = fs.readFileSync(path.join(outDir, 'scenes.html'), 'utf8');
  sc = sc.replace(/\.\/scenes\.js\?v=\d+/, './scenes.js');
  fs.writeFileSync(path.join(outDir, 'scenes.html'), sc);

  // 附属页（I-01 未改动；为全站触控清点一并构建）
  const extra = [
    ['src/pano.js', 'pano.js'],
    ['src/shijing.js', 'shijing.js'],
    ['src/yujian/main.js', 'yujian.js'],
    ['src/petal/main.js', 'petal2d.js'],
  ];
  for (const [entry, outfile] of extra) {
    const ep = path.join(src, entry);
    if (!fs.existsSync(ep)) continue;
    try {
      await esbuild.build({
        entryPoints: [ep], bundle: true, format: 'iife', target: ['es2020'],
        outfile: path.join(outDir, outfile), nodePaths: [DEPS], logLevel: 'error',
      });
    } catch (e) {
      console.warn(`  [warn] ${outfile} 构建失败（可能缺 three）：${String(e.message || e).slice(0, 160)}`);
    }
  }
  // 素材（clone 可能不全，能拷多少拷多少；测量不依赖缺失美术）
  for (const rel of ['assets', 'public/assets']) {
    const from = path.join(src, rel);
    if (fs.existsSync(from)) {
      const name = rel === 'assets' ? 'assets' : 'assets';
      // public/assets 与 assets 合并到 out/assets
      fs.cpSync(from, path.join(outDir, name), { recursive: true, force: false });
    }
  }
  console.log(`built ${label} (${ref}) -> ${outDir}`);
}

const beforeRef = execFileSync('git', ['-C', REPO, 'rev-parse', BEFORE_REF], { encoding: 'utf8' }).trim();
const afterRef = execFileSync('git', ['-C', REPO, 'rev-parse', AFTER_REF], { encoding: 'utf8' }).trim();
await buildOne(beforeRef, 'before', path.join(OUT, 'site-before'));
await buildOne(afterRef, 'after', path.join(OUT, 'site-after'));
console.log('OK. 现在分别起静态服务（例如 python3 -m http.server 8813/8812）后运行 audit_a18r.py');
