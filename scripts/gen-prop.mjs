/**
 * 灵墟 · 小物件（Lux3D）生成脚本
 * ------------------------------------------------------------
 * 用法：
 *   node scripts/gen-prop.mjs text <节点id> <提示词文件>           # 文生 3D
 *   node scripts/gen-prop.mjs img  <节点id> <参考图>              # 图生 3D
 *   node scripts/gen-prop.mjs status <taskId>                    # 查任务
 *
 * 节点 id：gate | alchemy | sword | realm | tribulation
 * 产物：下载 zip → 解包 → 把里面的 glb 放到 public/assets/<id>.glb
 *      并自动在 assets/manifest.js 里把该节点接上（height 按默认表填）
 *
 * Key 读取顺序：AHOLO_API_KEY → C:\古风\apikey.txt → 项目根 .aholo-key
 */
import { createLux3dClient } from '@manycore/aholo-sdk-lux3d';
import { createAssetClient } from '@manycore/aholo-sdk-asset';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const cmd = argv[0];

const DEFAULT_HEIGHT = { gate: 7, alchemy: 1.4, sword: 2.6, realm: 1.8, tribulation: 3.2 };

function readKey() {
  if (process.env.AHOLO_API_KEY) return process.env.AHOLO_API_KEY.trim();
  for (const p of ['C:\\古风\\apikey.txt', path.join(root, '.aholo-key'), path.join(root, 'apikey.txt')]) {
    if (fs.existsSync(p)) {
      const k = fs.readFileSync(p, 'utf8').trim().split(/\r?\n/)[0].trim();
      if (k) return k;
    }
  }
  console.error('✗ 没找到 API Key（AHOLO_API_KEY / C:\\古风\\apikey.txt / .aholo-key 任选其一）');
  process.exit(1);
}

const KEY = readKey();
const lux = createLux3dClient({ apiKey: KEY, region: 'cn' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function poll(taskId) {
  const t0 = Date.now();
  let last = '';
  while (Date.now() - t0 < 20 * 60 * 1000) {
    const r = await lux.tasks.retrieve(taskId).catch(() => null);
    const st = r?.status;
    if (st !== last && st !== undefined) {
      console.log(`  [${new Date().toLocaleTimeString()}] status=${st}`);
      last = st;
    }
    if (st === 3) return r;
    if (st === 4) {
      console.error('✗ 任务失败', JSON.stringify(r).slice(0, 800));
      process.exit(1);
    }
    await sleep(6000);
  }
  console.error('✗ 轮询超时', taskId);
  process.exit(1);
}

function pickOutputUrl(res) {
  const items = res?.outputs || res?.result?.outputs || [];
  const flat = items.flatMap((o) => (Array.isArray(o) ? o : [o]));
  const urls = flat
    .map((o) => (typeof o === 'string' ? o : o?.content || o?.url))
    .filter((u) => typeof u === 'string' && u.startsWith('http'));
  return urls.find((u) => /\.zip(\?|$)/i.test(u)) || urls[0];
}

async function fetchBuf(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error('下载失败 ' + res.status);
  return Buffer.from(await res.arrayBuffer());
}

function findGlb(dir) {
  const stack = [dir];
  while (stack.length) {
    const d = stack.pop();
    for (const f of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, f.name);
      if (f.isDirectory()) stack.push(p);
      else if (f.name.toLowerCase().endsWith('.glb')) return p;
    }
  }
  return null;
}

/** 把节点接进 manifest：保持文件格式一致，只改 model / height */
function wireManifest(id, file, height) {
  const p = path.join(root, 'assets', 'manifest.js');
  let src = fs.readFileSync(p, 'utf8');
  const re = new RegExp(`(${id}:\\s*\\{)([^}]*)(\\})`);
  if (!re.test(src)) {
    console.warn('⚠ manifest 里没找到节点', id);
    return;
  }
  src = src.replace(re, (m, a, body, c) => {
    let b = body.replace(/model:\s*'[^']*'/, `model: '${file}'`);
    if (/height:\s*[\d.]+/.test(b)) b = b.replace(/height:\s*[\d.]+/, `height: ${height}`);
    else b = b.replace(/scale:\s*[\d.]+/, `scale: 1, height: ${height}`);
    return a + b + c;
  });
  fs.writeFileSync(p, src, 'utf8');
  console.log('✓ manifest 已更新：', id, '→', file, 'height', height);
}

const asset = createAssetClient({ apiKey: KEY, region: 'cn' });

if (cmd === 'text') {
  const id = argv[1];
  const promptFile = argv[2];
  const prompt = fs.readFileSync(path.resolve(root, promptFile), 'utf8').trim();
  console.log('→ 文生 3D：', id);
  const taskId = await lux.textTo3d.create({
    prompt,
    version: 'G1-Turbo',
    style: 'fantasy',
    faceCount: 40000,
    outputFormat: ['glb', 'zip'],
    enablePbr: true,
  });
  console.log('  taskId =', taskId);
  const res = await poll(taskId);
  const url = pickOutputUrl(res);
  console.log('  产物:', url);
  const buf = await fetchBuf(url);
  const tmp = path.join(root, '.tmp-assets');
  fs.mkdirSync(tmp, { recursive: true });
  const zipPath = path.join(tmp, id + '.zip');
  fs.writeFileSync(zipPath, buf);
  execFileSync('tar', ['-xf', zipPath, '-C', tmp], { stdio: 'inherit' });
  const glb = findGlb(tmp);
  if (!glb) {
    console.error('✗ 解包里没找到 glb');
    process.exit(1);
  }
  const dest = path.join(root, 'public', 'assets', id + '.glb');
  fs.copyFileSync(glb, dest);
  console.log('✓ 已放入', path.relative(root, dest), (fs.statSync(dest).size / 1024 / 1024).toFixed(2) + ' MB');
  wireManifest(id, id + '.glb', DEFAULT_HEIGHT[id] ?? 2);
} else if (cmd === 'img') {
  const id = argv[1];
  const imgPath = argv[2];
  const up = await asset.uploadFile(path.resolve(root, imgPath));
  console.log('参考图已上传:', up.url);
  console.log('→ 图生 3D：', id);
  const taskId = await lux.imgTo3d.create({
    img: up.url,
    version: 'G1-Turbo',
    faceCount: 40000,
    outputFormat: ['glb', 'zip'],
    enablePbr: true,
    aiPredictSize: true,
  });
  console.log('  taskId =', taskId);
  const res = await poll(taskId);
  const url = pickOutputUrl(res);
  console.log('  产物:', url);
  const buf = await fetchBuf(url);
  const tmp = path.join(root, '.tmp-assets');
  fs.mkdirSync(tmp, { recursive: true });
  const zipPath = path.join(tmp, id + '.zip');
  fs.writeFileSync(zipPath, buf);
  execFileSync('tar', ['-xf', zipPath, '-C', tmp], { stdio: 'inherit' });
  const glb = findGlb(tmp);
  if (!glb) {
    console.error('✗ 解包里没找到 glb');
    process.exit(1);
  }
  const destDir = path.join(root, 'public', 'assets', id);
  fs.mkdirSync(destDir, { recursive: true });
  // glb 和贴图一起放（保持相对路径）
  const glbDir = path.dirname(glb);
  for (const f of fs.readdirSync(glbDir, { withFileTypes: true })) {
    fs.cpSync(path.join(glbDir, f.name), path.join(destDir, f.name), { recursive: true });
  }
  console.log('✓ 已放入', path.relative(root, destDir));
  wireManifest(id, id + '/' + path.basename(glb), DEFAULT_HEIGHT[id] ?? 2);
} else if (cmd === 'status') {
  const r = await lux.tasks.retrieve(argv[1]);
  console.log(JSON.stringify(r, null, 2));
} else {
  console.error('用法: node scripts/gen-prop.mjs <text|img|status> ...');
}
