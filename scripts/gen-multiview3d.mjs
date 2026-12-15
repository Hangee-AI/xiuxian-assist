// 多视图图生 3D：读 public/assets/views/<前缀>-*.png（4 张）→ imgTo3d(imgs) → glb
// 用法：node scripts/gen-multiview3d.mjs <视图前缀> [输出名] [面数]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Lux3dClient } from '@manycore/aholo-sdk-lux3d';
import { createAssetClient } from '@manycore/aholo-sdk-asset';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const KEY_FILES = ['C:/古风/apikey.txt', path.join(ROOT, '.aholo-key'), path.join(ROOT, 'apikey.txt')];
function readKey() {
  if (process.env.AHOLO_API_KEY) return process.env.AHOLO_API_KEY.trim();
  for (const f of KEY_FILES) {
    try { const k = fs.readFileSync(f, 'utf8').trim(); if (k) return k; } catch { /* ignore */ }
  }
  throw new Error('找不到 API Key');
}
const KEY = readKey();
const lux = new Lux3dClient({ apiKey: KEY, region: 'cn' });
const asset = createAssetClient({ apiKey: KEY, region: 'cn' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const prefix = process.argv[2];
const outName = process.argv[3] || prefix;
const faces = Number(process.argv[4] || 300000);
if (!prefix) { console.error('用法: node scripts/gen-multiview3d.mjs <视图前缀> [输出名] [面数]'); process.exit(1); }

const dir = path.join(ROOT, 'public', 'assets', 'views');
const files = fs.readdirSync(dir)
  .filter((f) => f.startsWith(prefix + '-') && /\.(png|jpg|jpeg)$/i.test(f))
  .sort((a, b) => {
    const na = Number((a.match(/-(\d+)\./) || [])[1] || 0);
    const nb = Number((b.match(/-(\d+)\./) || [])[1] || 0);
    return na - nb;
  })
  .map((f) => path.join(dir, f));

if (files.length < 2) { console.error('至少需要 2 张视图，找到', files.length); process.exit(1); }
console.log('视图顺序（第一张为主参考）:');
files.forEach((f, i) => console.log(`  ${i + 1}. ${path.basename(f)}`));

// 先用 Asset 服务把 4 张图传成公网 URL（直接 data URL 会 413 请求体过大）
const imgUrls = [];
for (const f of files) {
  const r = await asset.uploadFile(f);
  console.log('↑ 上传', path.basename(f), '→', r.url.slice(0, 90));
  imgUrls.push(r.url);
}

const taskId = await lux.imgTo3d.create({
  imgs: imgUrls,
  version: 'G1',
  faceCount: Math.min(300000, Math.max(10000, faces)),
  outputFormat: ['glb', 'zip'],
  enablePbr: true,
  aiPredictSize: true,
});
console.log('多视图任务', taskId, '已创建…');

let res = null;
for (let i = 0; i < 240; i++) {
  const r = await lux.tasks.retrieve(taskId).catch((e) => ({ status: -1, err: e.message }));
  const st = Number(r.status);
  if (st === 3) { res = r; break; }
  if (st === 4) { console.error('失败', JSON.stringify(r).slice(0, 500)); process.exit(1); }
  if (i % 8 === 0) console.log('  status=' + st + ' 已等 ' + Math.round(i * 5 / 60) + ' 分钟');
  await sleep(5000);
}
if (!res) { console.error('超时'); process.exit(1); }

const items = res?.outputs || res?.result?.outputs || res?.result || [];
const urls = [];
const walk = (v) => {
  if (!v) return;
  if (typeof v === 'string') {
    if (/^https?:\/\//.test(v)) urls.push(v);
    else if (/^\s*[[{]/.test(v)) { try { walk(JSON.parse(v)); } catch (e) {} }
  } else if (Array.isArray(v)) v.forEach(walk);
  else if (typeof v === 'object') Object.values(v).forEach(walk);
};
walk(items);
console.log('输出链接:', urls.length);
urls.forEach((u) => console.log('  ' + u.slice(0, 120)));

const glb = urls.find((u) => /\.glb(\?|$)/i.test(u));
const outDir = path.join(ROOT, 'public', 'assets', 'models');
fs.mkdirSync(outDir, { recursive: true });

if (glb) {
  const buf = Buffer.from(await (await fetch(glb)).arrayBuffer());
  const out = path.join(outDir, `${outName}.glb`);
  fs.writeFileSync(out, buf);
  console.log(`✓ ${path.relative(ROOT, out)}  ${(buf.length / 1024 / 1024).toFixed(2)} MB`);
} else {
  console.error('没找到 .glb，输出里只有：');
  urls.forEach((u) => console.log('  ' + u));
  process.exit(2);
}
