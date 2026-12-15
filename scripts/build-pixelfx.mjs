/* 生成 pixelfx 全量入口并用 esbuild 打包成 window.PFX 普通脚本 */
import { readdir, writeFile, mkdir } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { build } from 'esbuild';

const ROOT = 'C:\\Users\\18007\\Documents\\deepseek-harness\\default-workspace\\lingxu';
const SRC = join(ROOT, 'vendor', 'pixelfx', 'src');
const OUT = join(ROOT, 'pfx-lite.js');
const ENTRY = join(ROOT, 'scripts', '.pfx-entry.mjs');

const cats = (await readdir(join(SRC, 'fx'), { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => d.name).sort();
const fx = [];
for (const c of cats) {
  const files = (await readdir(join(SRC, 'fx', c))).filter((f) => f.endsWith('.js') && f !== '_lib.js' && f !== 'index.js' && f !== 'categories.js').sort();
  for (const f of files) fx.push({ id: `${c}/${f.replace(/\.js$/, '')}`, rel: `../vendor/pixelfx/src/fx/${c}/${f}` });
}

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

await build({
  entryPoints: [ENTRY],
  bundle: true,
  format: 'iife',
  target: ['es2018'],
  outfile: OUT,
  legalComments: 'none',
  banner: {
    js: `/* pixelfx (https://github.com/patch-gg/pixelfx) — MIT License. Bundled ${fx.length} effects for 灵墟-剑狱. */`,
  },
  logLevel: 'warning',
});
console.log(`✓ pfx-lite.js 打包完成：${fx.length} 个特效 / ${cats.length} 个分类`);
