/** 清理 dist/assets 里不再被首页引用的历史 hash 产物（只清理明确命名的 hash 文件）。 */
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dist = path.join(root, 'dist');
const indexFile = path.join(dist, 'index.html');
if (!fs.existsSync(indexFile)) {
  console.log('dist/index.html 不存在，跳过清理');
  process.exit(0);
}

const html = fs.readFileSync(indexFile, 'utf8');
const refs = new Set(
  [...html.matchAll(/(?:src|href)="\.\/assets\/([^"]+)"/g)].map((m) => m[1]),
);

const patterns = [
  /^index-[A-Za-z0-9_-]+\.(?:js|css)$/,
  /^gate-v2-[A-Za-z0-9_-]+\.jpg$/,
  /^gate-lite-[A-Za-z0-9_-]+\.webp$/,
];
const assets = path.join(dist, 'assets');
let removed = 0;
let bytes = 0;
for (const name of fs.readdirSync(assets)) {
  if (refs.has(name) || !patterns.some((re) => re.test(name))) continue;
  const file = path.join(assets, name);
  if (!fs.statSync(file).isFile()) continue;
  bytes += fs.statSync(file).size;
  fs.unlinkSync(file);
  removed += 1;
  console.log(`- ${name}`);
}
console.log(`清理历史 hash 产物：${removed} 个 · ${(bytes / 1024).toFixed(1)} KB`);
