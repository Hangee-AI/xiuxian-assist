/**
 * 仙侠美术批量生成：文本生图 / 参考图生图（image-to-image）。
 *
 * 用法：
 *   set AHOLO_API_KEY=xxxx        （只在运行期给，不写进仓库）
 *   node scripts/gen-art.mjs jobs.json
 *
 * jobs.json：
 *   [{ "id": "hero-run", "prompt": "……", "out": "assets/art/hero-run.png", "ref": "可选参考图路径" }]
 *
 * 任务并发 2 个，失败重试 1 次；输出原图，压缩交给后续的 embed 脚本。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Lux3dClient, fileToDataUrl } from '@manycore/aholo-sdk-lux3d';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const KEY = (process.env.AHOLO_API_KEY || '').trim();
if (!KEY) {
  console.error('需要环境变量 AHOLO_API_KEY（只在运行期传入，不要写进仓库）');
  process.exit(1);
}
const lux = new Lux3dClient({ apiKey: KEY, region: 'cn' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const jobsFile = process.argv[2];
if (!jobsFile) {
  console.error('用法: node scripts/gen-art.mjs jobs.json');
  process.exit(1);
}
const jobs = JSON.parse(fs.readFileSync(path.resolve(ROOT, jobsFile), 'utf8'));

function pickUrl(res) {
  const items = res?.outputs || res?.result?.outputs || res?.result || [];
  for (const o of Array.isArray(items) ? items : []) {
    const url = typeof o === 'string' ? o : o?.content || o?.url || o?.imgUrl;
    if (typeof url === 'string' && url.startsWith('http')) return url;
  }
  return null;
}

async function waitTask(id) {
  const t0 = Date.now();
  for (;;) {
    const r = await lux.tasks.retrieve(id).catch((e) => ({ status: -1, error: e.message }));
    if (Number(r.status) === 3) return r;
    if (Number(r.status) === 4) throw new Error('任务失败：' + JSON.stringify(r).slice(0, 300));
    if (Date.now() - t0 > 12 * 60 * 1000) throw new Error('超时');
    await sleep(5000);
  }
}

async function runJob(job) {
  const out = path.resolve(ROOT, job.out);
  if (!job.force && fs.existsSync(out) && fs.statSync(out).size > 4096) {
    console.log(`· 跳过 ${job.id}（已存在）`);
    return;
  }
  const req = { prompt: job.prompt };
  if (job.ref) req.img = await fileToDataUrl(path.resolve(ROOT, job.ref));
  let lastErr = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const taskId = await lux.multimodalToImage.create(req);
      const res = await waitTask(taskId);
      const url = pickUrl(res);
      if (!url) throw new Error('无图输出');
      const buf = Buffer.from(await (await fetch(url)).arrayBuffer());
      fs.mkdirSync(path.dirname(out), { recursive: true });
      fs.writeFileSync(out, buf);
      console.log(`✓ ${job.id} → ${job.out}（${(buf.length / 1024).toFixed(0)}KB）`);
      return;
    } catch (e) {
      lastErr = e;
      console.warn(`! ${job.id} 第 ${attempt + 1} 次失败：${e.message}`);
      await sleep(3000);
    }
  }
  throw lastErr;
}

let cursor = 0;
const fails = [];
async function worker() {
  while (cursor < jobs.length) {
    const job = jobs[cursor++];
    try { await runJob(job); } catch (e) { fails.push(job.id + ' :: ' + e.message); }
  }
}
const t0 = Date.now();
await Promise.all(Array.from({ length: Math.min(2, jobs.length) }, worker));
console.log(`完成 ${jobs.length - fails.length}/${jobs.length}，用时 ${((Date.now() - t0) / 60000).toFixed(1)} 分钟`);
if (fails.length) { console.log(fails.join('\n')); process.exitCode = 1; }
