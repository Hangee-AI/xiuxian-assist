#!/usr/bin/env node
/* W8-D3 本地化检查：扫描运行期 HTML/JS/CSS 的外部资源引用。
 * 仅检测会被浏览器实际拉取的外链（src/href/poster、CSS url()、JS fetch/import/Audio/Image）；
 * 说明性链接、SVG xmlns、meta 元数据单独归入 informational_or_metadata_urls。
 * 用法：node scripts/audit-localize.mjs > docs/review/w8/D3/localize-check.json
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const walk = (d, filter) => {
  if (!fs.existsSync(d)) return [];
  return fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(d, e.name);
    if (e.isDirectory()) return walk(p, filter);
    return filter(p) ? [p] : [];
  });
};
const rootHtml = fs.readdirSync(ROOT).filter((f) => f.endsWith('.html')).map((f) => path.join(ROOT, f));
const srcFiles = walk(path.join(ROOT, 'src'), (p) => /\.(js|css|html)$/.test(p));
const pubFiles = walk(path.join(ROOT, 'public'), (p) => /\.(html|css|js)$/.test(p));
const runtime = [...rootHtml, ...srcFiles, ...pubFiles];

const extResource = [];
const extOther = [];
for (const abs of runtime) {
  const rel = path.relative(ROOT, abs);
  const txt = fs.readFileSync(abs, 'utf8');
  const lines = txt.split('\n');
  lines.forEach((line, i) => {
    const urls = [...line.matchAll(/https?:\/\/[^\s'"`)<>\\]+/g)].map((m) => m[0]);
    if (!urls.length) return;
    const isResourceAttr = /(?:src|href|poster)\s*=\s*["']https?:\/\//.test(line) && !/rel=["'](?:canonical|alternate|license|author)["']/.test(line);
    const isCssUrl = /url\(\s*["']?https?:\/\//.test(line);
    const isJsLoad = /(?:fetch|import|Audio|Image|src)\s*[=(]\s*["'`]https?:\/\//.test(line);
    const isMeta = /<meta[^>]+content=["']https?:\/\//.test(line);
    for (const u of urls) {
      if (isResourceAttr || isCssUrl || isJsLoad) extResource.push({ rel, line: i + 1, url: u, kind: isCssUrl ? 'css-url' : isJsLoad ? 'js-load' : 'html-attr' });
      else extOther.push({ rel, line: i + 1, url: u, kind: isMeta ? 'meta-content' : 'text/link' });
    }
  });
}
console.log(JSON.stringify({
  scanned_files: runtime.length,
  runtime_external_resource_refs: extResource,
  informational_or_metadata_urls: extOther,
}, null, 2));
process.exit(extResource.length ? 1 : 0);
