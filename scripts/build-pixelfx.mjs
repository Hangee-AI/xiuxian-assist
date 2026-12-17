/* 生成 pixelfx 全量入口并用 esbuild 打包成 window.PFX 普通脚本。
 * 仓库快照不含 vendor/pixelfx 与 esbuild 时，退化为同 API 的最小实现，
 * 保证构建链始终产出合法的 pfx-lite.js（不再缺失 / 不被 SPA 回退成 text/html）。 */
import { readdir, writeFile, rm, copyFile, mkdir } from 'node:fs/promises';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'vendor', 'pixelfx', 'src');
const OUT = join(ROOT, 'pfx-lite.js');
const ENTRY = join(ROOT, 'scripts', '.pfx-entry.build.mjs');

function writeFallback(reason) {
  const stub = `/* pixelfx (https://github.com/patch-gg/pixelfx) — MIT License. Minimal offline fallback for 灵墟-剑狱. */
(function () {
  'use strict';
  if (typeof window === 'undefined') return;
  function noop() {}
  function createFrame(w, h, ox, oy) {
    w = Math.max(0, w | 0); h = Math.max(0, h | 0);
    return { w: w, h: h, ox: ox | 0, oy: oy | 0, color: new Uint32Array(w * h), light: new Uint32Array(w * h) };
  }
  function clearFrame(fr) {
    if (fr && fr.color && fr.color.fill) fr.color.fill(0);
    if (fr && fr.light && fr.light.fill) fr.light.fill(0);
  }
  function painterFor() {
    return { place: noop, rect: noop, pixel: noop, circle: noop, line: noop, noise: noop, gradient: noop };
  }
  function makeFx(mod, o) {
    var opts = o || {};
    var meta = (mod && mod.meta) || {};
    var t = 0;
    return {
      meta: meta,
      options: opts,
      get t() { return t; },
      fade: 1,
      update: function (dt) { t += dt || 0; },
      draw: noop,
      stop: noop,
      done: function () { return true; }
    };
  }
  window.PFX = {
    core: { createFrame: createFrame, clearFrame: clearFrame, painterFor: painterFor },
    fx: {},
    make: makeFx
  };
})();
`;
  writeFileSync(OUT, stub, 'utf8');
  console.log(`✓ pfx-lite.js 生成最小回退实现（${reason}）`);
}

async function tryBundle() {
  if (!existsSync(join(SRC, 'fx')) || !existsSync(join(SRC, 'core'))) {
    return { ok: false, reason: 'vendor/pixelfx/src 缺失' };
  }
  let build;
  try { ({ build } = await import('esbuild')); }
  catch (e) { return { ok: false, reason: 'esbuild 不可用' }; }

  const cats = (await readdir(join(SRC, 'fx'), { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => d.name).sort();
  const fx = [];
  for (const c of cats) {
    const files = (await readdir(join(SRC, 'fx', c))).filter((f) => f.endsWith('.js') && f !== '_lib.js' && f !== 'index.js' && f !== 'categories.js').sort();
    for (const f of files) fx.push({ id: `${c}/${f.replace(/\.js$/, '')}`, rel: `../vendor/pixelfx/src/fx/${c}/${f}` });
  }
  if (!fx.length) return { ok: false, reason: 'vendor/pixelfx 特效为空' };

  let entry = `import * as core from "../vendor/pixelfx/src/core/index.js";\n`;
  fx.forEach((e, i) => { entry += `import * as m${i} from "${e.rel}";\n`; });
  entry += `\nconst fx = {\n`;
  fx.forEach((e, i) => { entry += `  ${JSON.stringify(e.id)}: m${i},\n`; });
  entry += `};\n`;

  entry += `
/* 运行期驱动：update / draw / done / stop，忽略演员编排 */
function makeFx(mod, o) {
  var meta = mod.meta || {};
  /* 与库内 createFx 一致：补默认选项，并给需要演员的特效挂一个默认小人 */
  var opts = core.resolveOptions ? core.resolveOptions(meta, o || {}) : Object.assign({}, meta.options || {}, o || {});
  var impl = mod.create ? mod.create(opts) : mod;
  var D = meta.duration || 1;
  var t = 0, stopAt = Infinity, FADE = 0.3;
  return {
    meta: meta,
    options: opts,
    get t() { return t; },
    get fade() { return stopAt === Infinity ? 1 : Math.max(0, 1 - (t - stopAt) / FADE); },
    update: function (dt) {
      t += dt;
      if (!impl.update) return;
      var n = Math.max(1, Math.ceil(dt * 120 - 1e-9));
      for (var k = 0; k < n; k++) impl.update(dt / n, opts);
    },
    draw: function (p, layer) {
      var tt = meta.loop ? t % D : Math.min(t, D);
      p.fade = stopAt === Infinity ? 1 : Math.max(0, 1 - (t - stopAt) / FADE);
      if (layer !== 'front' && impl.drawBack) impl.drawBack(p, tt, opts);
      if (layer !== 'back' && impl.draw) impl.draw(p, tt, opts);
    },
    stop: function () { if (stopAt === Infinity) stopAt = t; },
    done: function () { return t - stopAt >= FADE || t >= D; }
  };
}
window.PFX = { core: core, fx: fx, make: makeFx };
`;

  await mkdir(dirname(ENTRY), { recursive: true });
  await writeFile(ENTRY, entry);
  try {
    await build({
      entryPoints: [ENTRY],
      bundle: true,
      minify: true,
      format: 'iife',
      target: ['es2018'],
      outfile: OUT,
      legalComments: 'none',
      banner: {
        js: `/* pixelfx (https://github.com/patch-gg/pixelfx) — MIT License. Bundled ${fx.length} effects for 灵墟-剑狱. */`,
      },
      logLevel: 'warning',
    });
  } finally {
    await rm(ENTRY, { force: true });
  }
  return { ok: true, count: fx.length, cats: cats.length };
}

let result;
try { result = await tryBundle(); }
catch (e) { result = { ok: false, reason: '打包失败：' + (e && e.message || e) }; }

if (result.ok) {
  console.log(`✓ pfx-lite.js 打包完成：${result.count} 个特效 / ${result.cats} 个分类`);
} else {
  writeFallback(result.reason);
}

const outText = readFileSync(OUT, 'utf8');
if (!outText.includes('window.PFX') || /^\s*<!doctype html/i.test(outText)) {
  throw new Error('pfx-lite.js 产物校验失败：不是合法 JS / 缺少 window.PFX');
}

/* 构建产物同步：dist 与 dist-share 已存在时一并带上，避免发布目录缺文件 */
for (const dir of ['dist', 'dist-share']) {
  const targetDir = join(ROOT, dir);
  if (existsSync(targetDir)) {
    try { await copyFile(OUT, join(targetDir, 'pfx-lite.js')); } catch { /* ignore */ }
  }
}
