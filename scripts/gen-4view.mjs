// 图生四视图：一张概念图 → 前/后/左/右四张图
// 用法：node scripts/gen-4view.mjs <本地图片> [输出前缀]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Lux3dClient } from '@manycore/aholo-sdk-lux3d';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const KEY_FILES = ['C:/古风/apikey.txt', path.join(ROOT, '.aholo-key'), path.join(ROOT, 'apikey.txt')];

function readKey() {
  if (process.env.AHOLO_API_KEY) return process.env.AHOLO_API_KEY.trim();
  for (const f of KEY_FILES) {
    try { const k = fs.readFileSync(f, 'utf8').trim(); if (k) return k; } catch { /* ignore */ }
  }
  throw new Error('找不到 API Key');
}

const lux = new Lux3dClient({ apiKey: readKey(), region: 'cn' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const file = process.argv[2];
const prefix = process.argv[3] || path.basename(file || 'view', path.extname(file || ''));
if (!file) { console.error('用法: node scripts/gen-4view.mjs <图片路径> [前缀]'); process.exit(1); }

const taskId = await lux.imageToFourView.createFromFile(path.resolve(ROOT, file));
console.log('四视图任务', taskId, '已创建…');

let res = null;
for (let i = 0; i < 120; i++) {
  const r = await lux.tasks.retrieve(taskId).catch((e) => ({ status: -1, err: e.message }));
  if (Number(r.status) === 3) { res = r; break; }
  if (Number(r.status) === 4) { console.error('失败', JSON.stringify(r).slice(0, 500)); process.exit(1); }
  if (i % 5 === 0) console.log('  status=' + r.status);
  await sleep(4000);
}
if (!res) { console.error('超时'); process.exit(1); }

const items = res?.outputs || res?.result?.outputs || res?.result || [];
const urls = [];
const walk = (v) => {
  if (!v) return;
  if (typeof v === 'string') { if (/^https?:\/\//.test(v)) urls.push(v); else if (/^\s*[[{]/.test(v)) { try { walk(JSON.parse(v)); } catch (e) {} } }
  else if (Array.isArray(v)) v.forEach(walk);
  else if (typeof v === 'object') Object.values(v).forEach(walk);
};
walk(items);
const uniq = [...new Set(urls)];
console.log('图片数', uniq.length);

const dir = path.join(ROOT, 'public', 'assets', 'views');
fs.mkdirSync(dir, { recursive: true });
for (let i = 0; i < uniq.length; i++) {
  const buf = Buffer.from(await (await fetch(uniq[i])).arrayBuffer());
  const ext = /\.png(\?|$)/i.test(uniq[i]) ? 'png' : 'jpg';
  const out = path.join(dir, `${prefix}-${i + 1}.${ext}`);
  fs.writeFileSync(out, buf);
  console.log('✓', path.relative(ROOT, out), (buf.length / 1024).toFixed(0), 'KB');
}
