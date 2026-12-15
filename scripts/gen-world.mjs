/**
 * 灵墟 · 大环境（SpatialGen / Aholo World）生成脚本
 * ------------------------------------------------------------
 * 用法：
 *   node scripts/gen-world.mjs list                       # 验证 Key 是否可用，列出历史任务
 *   node scripts/gen-world.mjs world <提示词文件> [参考图]  # 文生空间（可选 1 张参考图）
 *   node scripts/gen-world.mjs show <worldId>             # 查一个任务的结果
 *
 * Key 读取顺序：环境变量 AHOLO_API_KEY
 *   → AHOLO_KEY_FILE 指定的文件
 *   → AHOLO_KEY_DIR/apikey.txt（以及用户目录/古风/apikey.txt）
 *   → 项目根 .aholo-key / apikey.txt
 * 产物下载到：public/assets/world/<worldId>/
 *
 * 注意：生成会消耗账号积分，一次 generation 就是一次真实任务。
 */
import { createWorldClient } from '@manycore/aholo-sdk-world';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const cmd = argv[0] || 'list';

/* Key 文件位置全部可配置：不再写死某个盘符。
   AHOLO_KEY_FILE 优先；AHOLO_KEY_DIR 放 apikey.txt；
   其余是本地惯例目录，Windows 下仍会找 SystemDrive:\古风。 */
function keyCandidates() {
  const dirs = [
    process.env.AHOLO_KEY_DIR,
    process.platform === 'win32' && process.env.SystemDrive
      ? path.join(process.env.SystemDrive + path.sep, '古风')
      : null,
    process.env.USERPROFILE ? path.join(process.env.USERPROFILE, '古风') : null,
    process.env.HOME ? path.join(process.env.HOME, '古风') : null,
  ].filter(Boolean);
  return [
    process.env.AHOLO_KEY_FILE,
    ...dirs.map((d) => path.join(d, 'apikey.txt')),
    path.join(root, '.aholo-key'),
    path.join(root, 'apikey.txt'),
  ].filter(Boolean);
}

function readKey() {
  if (process.env.AHOLO_API_KEY) return process.env.AHOLO_API_KEY.trim();
  for (const p of keyCandidates()) {
    if (fs.existsSync(p)) {
      const k = fs.readFileSync(p, 'utf8').trim().split(/\r?\n/)[0].trim();
      if (k) return k;
    }
  }
  console.error('✗ 没找到 API Key。任选一种：');
  console.error('  1) 环境变量 AHOLO_API_KEY');
  console.error('  2) 环境变量 AHOLO_KEY_FILE 指向 key 文件');
  console.error('  3) 环境变量 AHOLO_KEY_DIR 指向目录，里面放 apikey.txt');
  console.error('  4) 项目根建 .aholo-key，里面只写 Key 一行');
  process.exit(1);
}

const apiKey = readKey();
const world = createWorldClient({ apiKey, region: 'cn' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function download(url, dest) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`下载失败 ${res.status} ${url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, buf);
  return (buf.length / 1024 / 1024).toFixed(2) + ' MB';
}

async function poll(worldId, { interval = 8000, timeout = 40 * 60 * 1000 } = {}) {
  const t0 = Date.now();
  let last = '';
  while (Date.now() - t0 < timeout) {
    const d = await world.retrieve(worldId);
    if (d.status !== last) {
      console.log(`  [${new Date().toLocaleTimeString()}] ${d.status}`);
      last = d.status;
    }
    if (d.status === 'SUCCEEDED') return d;
    if (['FAILED', 'CANCELED', 'TIMEOUT', 'REJECTED'].includes(d.status)) {
      console.error('✗ 任务失败：', d.status, JSON.stringify(d).slice(0, 500));
      process.exit(1);
    }
    await sleep(interval);
  }
  console.error('✗ 轮询超时，任务可能还在跑，用 show ' + worldId + ' 再查');
  process.exit(1);
}

async function saveAssets(d) {
  const id = d.worldId;
  const dir = path.join(root, 'public', 'assets', 'world', id);
  const urls = d.assets?.splats?.urls || {};
  const out = { worldId: id, name: d.name, status: d.status, files: {} };

  if (urls.spzPath) out.files.spz = `${id}.spz`, await download(urls.spzPath, path.join(dir, `${id}.spz`)).then((s) => (out.files.spzSize = s));
  if (urls.plyPath) out.files.ply = `${id}.ply`, await download(urls.plyPath, path.join(dir, `${id}.ply`)).then((s) => (out.files.plySize = s));
  if (d.assets?.imagery?.panoUrl) {
    out.files.pano = `${id}-pano.jpg`;
    out.files.panoSize = await download(d.assets.imagery.panoUrl, path.join(dir, `${id}-pano.jpg`));
  }
  out.upAxis = d.assets?.semanticsMetadata?.upAxis || null;

  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'info.json'), JSON.stringify({ ...d, downloadedAt: new Date().toISOString() }, null, 2));
  fs.writeFileSync(path.join(root, 'public', 'assets', 'world', 'latest.json'), JSON.stringify(out, null, 2));

  console.log('✓ 产物已下载到', path.relative(root, dir));
  console.log(JSON.stringify(out, null, 2));
  return out;
}

if (cmd === 'list') {
  const page = await world.list({ pageNum: 1, pageSize: 10 });
  if (!page.result?.length) console.log('Key 可用，但还没有历史任务。');
  page.result?.forEach((w) => console.log(`${w.worldId}  ${w.status}  ${w.name || ''}`));
} else if (cmd === 'world') {
  const promptFile = argv[1];
  const refImage = argv[2];
  if (!promptFile) {
    console.error('用法: node scripts/gen-world.mjs world <提示词.txt> [参考图路径]');
    process.exit(1);
  }
  const prompt = fs.readFileSync(path.resolve(root, promptFile), 'utf8').trim();
  const name = path.basename(promptFile, '.txt');
  let resources;
  if (refImage) {
    const asset = await import('@manycore/aholo-sdk-asset').then((m) =>
      m.createAssetClient({ apiKey, region: 'cn' })
    );
    const up = await asset.uploadFile(path.resolve(root, refImage));
    resources = [{ url: up.url, type: 'image' }];
    console.log('参考图已上传:', up.url);
  }
  console.log('→ 提交生成任务 …');
  const { worldId } = await world.generations.create({ name, prompt, resources });
  console.log('  worldId =', worldId, '（几分钟到几十分钟，耐心等）');
  const d = await poll(worldId);
  await saveAssets(d);
} else if (cmd === 'video') {
  // 用一段视频做重建（Aholo Reality）：node scripts/gen-world.mjs video <视频.mp4> [名字]
  const file = argv[1];
  if (!file) {
    console.error('用法: node scripts/gen-world.mjs video <视频.mp4> [输出名]');
    process.exit(1);
  }
  const abs = path.resolve(root, file);
  if (!fs.existsSync(abs)) {
    console.error('✗ 找不到视频:', abs);
    process.exit(1);
  }
  const name = argv[2] || path.basename(file, path.extname(file));
  const asset = await import('@manycore/aholo-sdk-asset').then((m) => m.createAssetClient({ apiKey, region: 'cn' }));
  const mb = (fs.statSync(abs).size / 1024 / 1024).toFixed(1);
  console.log(`→ 上传视频 ${path.basename(abs)}（${mb} MB）…`);
  const up = await asset.uploadFile(abs);
  console.log('  已上传:', up.url);
  console.log('→ 提交重建任务 …');
  const { worldId } = await world.reconstructions.create({
    name,
    resources: [{ url: up.url, type: 'video' }],
  });
  console.log('  worldId =', worldId, '（10–40 分钟）');
  const d = await poll(worldId);
  await saveAssets(d);
} else if (cmd === 'show') {
  const d = await world.retrieve(argv[1]);
  console.log(JSON.stringify(d, null, 2));
} else {
  console.error('未知命令:', cmd);
}
