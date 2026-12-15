// 用 Lux3D 的 multimodal-to-image（纯 prompt 文生图）生成仙侠场景图
// 用法：node scripts/gen-image.mjs <提示词文件> [输出名]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Lux3dClient } from '@manycore/aholo-sdk-lux3d';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const KEY_FILES = [
  'C:/古风/apikey.txt',
  path.join(ROOT, '.aholo-key'),
  path.join(ROOT, 'apikey.txt'),
];

function readKey() {
  if (process.env.AHOLO_API_KEY) return process.env.AHOLO_API_KEY.trim();
  for (const f of KEY_FILES) {
    try {
      const k = fs.readFileSync(f, 'utf8').trim();
      if (k) return k;
    } catch {
      /* ignore */
    }
  }
  throw new Error('找不到 API Key');
}

const key = readKey();
const lux = new Lux3dClient({ apiKey: key, region: 'cn' });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function poll(taskId) {
  const started = Date.now();
  let last = '';
  for (;;) {
    const r = await lux.tasks.retrieve(taskId).catch((e) => ({ status: -1, error: e.message }));
    if (String(r.status) !== last) {
      last = String(r.status);
      console.log(`  status=${last}`);
    }
    if (Number(r.status) === 3) return r;
    if (Number(r.status) === 4) throw new Error('任务失败：' + JSON.stringify(r).slice(0, 400));
    if (Date.now() - started > 15 * 60 * 1000) throw new Error('超时');
    await sleep(6000);
  }
}

function pickUrl(res) {
  const items = res?.outputs || res?.result?.outputs || res?.result || [];
  for (const o of Array.isArray(items) ? items : []) {
    const url = typeof o === 'string' ? o : o?.content || o?.url || o?.imgUrl;
    if (typeof url === 'string' && url.startsWith('http')) return url;
  }
  return null;
}

const promptFile = process.argv[2];
const outName = process.argv[3] || 'scene';
if (!promptFile) {
  console.error('用法: node scripts/gen-image.mjs <提示词文件> [输出名]');
  process.exit(1);
}
const prompt = fs.readFileSync(path.resolve(ROOT, promptFile), 'utf8').trim();
console.log(`提示词 ${prompt.length} 字：${prompt.slice(0, 60)}...`);

const taskId = await lux.multimodalToImage.create({ prompt });
console.log(`任务 ${taskId} 已创建，等待出图…`);

const res = await poll(taskId);
const url = pickUrl(res);
if (!url) {
  console.error('❌ 没找到图片输出：', JSON.stringify(res).slice(0, 800));
  process.exit(1);
}
console.log('图片：' + url);

const dir = path.join(ROOT, 'public', 'assets', 'scenes');
fs.mkdirSync(dir, { recursive: true });
const out = path.join(dir, `${outName}.png`);
const buf = Buffer.from(await (await fetch(url)).arrayBuffer());
fs.writeFileSync(out, buf);
console.log(`✓ 保存 ${path.relative(ROOT, out)}（${(buf.length / 1024 / 1024).toFixed(2)} MB）`);
