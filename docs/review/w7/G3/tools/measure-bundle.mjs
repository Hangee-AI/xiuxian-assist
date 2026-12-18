#!/usr/bin/env node
/* W7-G3 · dist 包体清单 / 分布 / SW 预缓存体积（只读 dist + sw.js） */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../..');
const DIST = path.join(ROOT, 'dist');
const RAW = path.join(ROOT, 'docs/review/w7/G3/raw');
const walk = (dir, base = dir) => {
  const out = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...walk(p, base));
    else out.push({ rel: path.relative(base, p).replaceAll('\\', '/'), size: fs.statSync(p).size });
  }
  return out;
};
const files = walk(DIST).sort((a, b) => b.size - a.size);
const byType = {};
for (const f of files) {
  const ext = path.extname(f.rel).toLowerCase() || '(none)';
  byType[ext] ??= { files: 0, bytes: 0 };
  byType[ext].files += 1;
  byType[ext].bytes += f.size;
}
const js = files.filter((f) => f.rel.endsWith('.js'));
let jsGz = 0;
for (const f of js) jsGz += zlib.gzipSync(fs.readFileSync(path.join(DIST, f.rel)), { level: 6 }).length;
const inventory = {
  generatedAt: new Date().toISOString(),
  dist: DIST,
  fileCount: files.length,
  totalBytes: files.reduce((a, f) => a + f.size, 0),
  byType,
  js: { files: js.length, rawBytes: js.reduce((a, f) => a + f.size, 0), gzip6Bytes: jsGz },
  top25: files.slice(0, 25),
};
fs.writeFileSync(path.join(RAW, 'dist-inventory.json'), JSON.stringify(inventory, null, 2));

const dirs = {};
for (const f of files) {
  const parts = f.rel.split('/');
  const k = parts.length === 1 ? '(root)' : parts[0] + '/' + (parts.length > 2 ? parts[1] + '/' : '');
  dirs[k] ??= { files: 0, bytes: 0 };
  dirs[k].files += 1;
  dirs[k].bytes += f.size;
}
const textExt = new Set(['.js', '.html', '.css', '.json', '.svg', '.txt']);
let gzTotal = 0;
for (const f of files) {
  const b = fs.readFileSync(path.join(DIST, f.rel));
  if (textExt.has(path.extname(f.rel).toLowerCase())) gzTotal += zlib.gzipSync(b, { level: 6 }).length;
  else gzTotal += b.length;
}
const lines = ['BY DIRECTORY'];
for (const [k, v] of Object.entries(dirs).sort((a, b) => b[1].bytes - a[1].bytes)) {
  lines.push(`${k.padEnd(28)} ${String(v.files).padStart(4)} ${String(v.bytes).padStart(11)} ${(v.bytes / 1048576).toFixed(2)} MiB`);
}
lines.push(`TOTAL ${files.length} files / ${inventory.totalBytes} B = ${(inventory.totalBytes / 1048576).toFixed(2)} MiB`);
lines.push(`EST gzip6 transport total = ${gzTotal} B = ${(gzTotal / 1048576).toFixed(2)} MiB`);

const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
const arr = (name) => {
  const m = sw.match(new RegExp(`const ${name} = \\[([\\s\\S]*?)\\];`));
  return m ? [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1]) : [];
};
const pages = arr('CORE_PAGES');
const assets = arr('CORE_ASSETS');
const imgs = arr('KEY_IMAGES');
const fonts = arr('FONT_ASSETS');
const localRefs = (html) => [...html.matchAll(/(?:src|href)=["']([^"']+)["']/g)]
  .map((m) => m[1])
  .filter((r) => r && !/^(?:[a-z]+:|\/\/|data:|#)/i.test(r))
  .map((r) => r.split('?')[0].split('#')[0])
  .filter((r) => /\.(?:js|css)$/i.test(r))
  .filter((r) => !r.startsWith('/') && !r.includes('..'))
  .map((r) => './' + r.replace(/^\.\//, ''));
const discovered = new Set();
for (const p of pages) {
  const rel = p.replace(/^\.\//, '');
  if (p === './' || rel === 'index.html' || rel === '') {
    for (const r of localRefs(fs.readFileSync(path.join(DIST, 'index.html'), 'utf8'))) discovered.add(r);
  } else if (fs.existsSync(path.join(DIST, rel)) && rel.endsWith('.html')) {
    for (const r of localRefs(fs.readFileSync(path.join(DIST, rel), 'utf8'))) discovered.add(r);
  }
}
const all = new Set([...pages, ...assets, ...imgs, ...fonts, ...discovered]);
let precacheBytes = 0;
let existing = 0;
const missing = [];
for (const u of all) {
  let rel = u.replace(/^\.\//, '');
  if (rel === '') rel = 'index.html';
  const f = path.join(DIST, rel);
  if (fs.existsSync(f)) { precacheBytes += fs.statSync(f).size; existing += 1; }
  else missing.push(u);
}
lines.push(`SW PRECACHE unique=${all.size} existing=${existing} missing=${missing.length} total=${precacheBytes} B = ${(precacheBytes / 1048576).toFixed(2)} MiB`);
lines.push(`SW PRECACHE missing: ${missing.join(', ') || '(none)'}`);
fs.writeFileSync(path.join(RAW, 'bundle-breakdown.txt'), lines.join('\n') + '\n');
fs.writeFileSync(path.join(RAW, 'sw-precache-size.txt'), lines.slice(-2).join('\n') + '\n');
console.log(lines.join('\n'));
