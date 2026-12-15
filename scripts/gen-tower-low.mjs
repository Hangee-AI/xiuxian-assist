// 塔降面重出：单张概念图 → imgTo3d(G1, 150000 面) → public/assets/tower-low.glb
// 用法：node scripts/gen-tower-low.mjs [图片路径] [输出名] [面数]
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

const imgPath = process.argv[2] || 'C:/古风/concepts/tower.png';
const outName = process.argv[3] || 'tower-low';
const faces = Number(process.argv[4] || 150000);

if (!fs.existsSync(imgPath)) { console.error('图片不存在:', imgPath); process.exit(1); }

const up = await asset.uploadFile(imgPath);
console.log('↑ 已上传', path.basename(imgPath), '→', up.url.slice(0, 100));

const taskId = await lux.imgTo3d.create({
  img: up.url,
  version: 'G1',
  faceCount: Math.min(300000, Math.max(10000, faces)),
  outputFormat: ['glb'],
  enablePbr: true,
  aiPredictSize: true,
});
console.log('降面任务', taskId, '已创建（', faces, '面）…');

let res = null;
for (let i = 0; i < 240; i++) {
  const r = await lux.tasks.retrieve(taskId).catch((e) => ({ status: -1, err: e.message }));
  const st = Number(r.status);
  if (st === 3) { res = r; break; }
  if (st === 4) { console.error('失败', JSON.stringify(r).slice(0, 600)); process.exit(1); }
  if (i % 6 === 0) console.log('  status=' + st + ' 已等 ' + Math.round(i * 5 / 60) + ' 分钟');
  await sleep(5000);
}
if (!res) { console.error('超时'); process.exit(1); }

const urls = [];
const walk = (v) => {
  if (!v) return;
  if (typeof v === 'string') {
    if (/^https?:\/\//.test(v)) urls.push(v);
    else if (/^\s*[[{]/.test(v)) { try { walk(JSON.parse(v)); } catch (e) { /* ignore */ } }
  } else if (Array.isArray(v)) v.forEach(walk);
  else if (typeof v === 'object') Object.values(v).forEach(walk);
};
walk(res?.outputs || res?.result?.outputs || res?.result || []);
console.log('输出链接:', urls.length);

const glb = urls.find((u) => /\.glb(\?|$)/i.test(u));
if (!glb) { urls.forEach((u) => console.log('  ' + u)); console.error('没找到 glb'); process.exit(2); }

const buf = Buffer.from(await (await fetch(glb)).arrayBuffer());
const out = path.join(ROOT, 'public', 'assets', `${outName}.glb`);
fs.writeFileSync(out, buf);
console.log(`✓ public/assets/${outName}.glb  ${(buf.length / 1024 / 1024).toFixed(2)} MB`);
