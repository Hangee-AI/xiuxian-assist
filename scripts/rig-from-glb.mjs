// 本地 glb → 上传 → 自动绑骨 → 套 Idle/Walk → 下载带动作的 glb
// 用法：node scripts/rig-from-glb.mjs <本地glb> [输出名]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Lux3dClient } from '@manycore/aholo-sdk-lux3d';
import { createAssetClient } from '@manycore/aholo-sdk-asset';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const KEY_FILES = ['C:/古风/apikey.txt', path.join(ROOT, '.aholo-key'), path.join(ROOT, 'apikey.txt')];
function readKey() {
  if (process.env.AHOLO_API_KEY) return process.env.AHOLO_API_KEY.trim();
  for (const f of KEY_FILES) { try { const k = fs.readFileSync(f, 'utf8').trim(); if (k) return k; } catch (e) {} }
  throw new Error('找不到 API Key');
}
const KEY = readKey();
const lux = new Lux3dClient({ apiKey: KEY, region: 'cn' });
const asset = createAssetClient({ apiKey: KEY, region: 'cn' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const src = process.argv[2];
const outName = process.argv[3] || 'hero-rigged';
if (!src) { console.error('用法: node scripts/rig-from-glb.mjs <本地glb> [输出名]'); process.exit(1); }

function pickUrl(res, prefer = /\.glb(\?|$)/i) {
  const items = res?.outputs || res?.result?.outputs || [];
  const flat = items.flatMap((o) => (Array.isArray(o) ? o : [o]));
  const urls = [];
  for (const o of flat) {
    if (typeof o === 'string') { urls.push(o); continue; }
    if (o?.content) {
      try {
        const p = JSON.parse(o.content);
        for (const a of p?.actions || []) if (a?.animationGlbUrl) urls.push(a.animationGlbUrl);
        if (p?.modelUrl) urls.push(p.modelUrl);
        if (urls.length) continue;
      } catch { if (/^https?:\/\//.test(o.content)) urls.push(o.content); continue; }
    }
    if (o?.url) urls.push(o.url);
  }
  const clean = urls.filter((u) => typeof u === 'string' && u.startsWith('http'));
  return clean.find((u) => prefer.test(u)) || clean[0];
}

async function poll(taskId, label) {
  console.log(`  [${label}] taskId=${taskId}`);
  for (let i = 0; i < 200; i++) {
    const r = await lux.tasks.retrieve(taskId).catch((e) => ({ status: -1, err: e.message }));
    const st = Number(r.status);
    if (st === 3) return r;
    if (st === 4) {
      const raw = JSON.stringify(r).slice(0, 700);
      console.error(`  ✗ ${label} 失败: ${raw}`);
      const m = raw.match(/MODEL_NOT_RIGGABLE|[A-Z_]{6,}/);
      if (m) console.error('  错误码:', m[0]);
      process.exit(4);
    }
    if (i % 8 === 0) console.log(`  [${label}] status=${st} 已等 ${Math.round(i * 6 / 60)} 分钟`);
    await sleep(6000);
  }
  console.error(`  ✗ ${label} 超时`); process.exit(5);
}

console.log('① 上传模型…');
const up = await asset.uploadFile(path.resolve(ROOT, src));
console.log('  ', up.url.slice(0, 100));

console.log('② 自动绑骨 humanoidAutoRig');
const t2 = await lux.humanoidAutoRig.create({ modelUrl: up.url });
const r2 = await poll(t2, 'autoRig');
const rigUrl = pickUrl(r2);
console.log('  绑骨模型:', rigUrl);
if (!rigUrl) { console.error('✗ 没拿到绑骨结果'); process.exit(2); }

console.log('③ 套动作 Idle_Loop + Walk_Loop');
const t3 = await lux.humanoidAnimationRetarget.create({
  rigModelUrl: rigUrl,
  animationIds: ['Idle_Loop', 'Walk_Loop'],
  animationOutputMode: 'combined',
  outFormat: 'glb',
  animateInPlace: true,
});
const r3 = await poll(t3, 'retarget');
const animUrl = pickUrl(r3, /\.(glb)(\?|$)/i);
console.log('  带动作模型:', animUrl);
if (!animUrl || !/\.glb(\?|$)/i.test(animUrl)) { console.error('✗ 没拿到 glb'); process.exit(2); }

const buf = Buffer.from(await (await fetch(animUrl)).arrayBuffer());
const destDir = path.join(ROOT, 'public', 'assets');
fs.mkdirSync(destDir, { recursive: true });
const dest = path.join(destDir, `${outName}.glb`);
fs.writeFileSync(dest, buf);
console.log(`✓ ${path.relative(ROOT, dest)}  ${(buf.length / 1024 / 1024).toFixed(2)} MB`);
