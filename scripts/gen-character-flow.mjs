/**
 * 灵墟 · 主角（Lux3D 文生 3D + 自动绑骨 + 动作重定向）
 * ------------------------------------------------------------
 * 用法：
 *   node scripts/gen-character.mjs [提示词文件]      # 默认 docs/prompts/character-flow.txt
 *   node scripts/gen-character.mjs --rig <glbUrl>    # 已有模型，直接绑骨+动作
 *
 * 三步：
 *   1) textTo3d 生成「白衣修士」全身模型（glb）
 *   2) humanoidAutoRig 自动绑骨骼
 *   3) humanoidAnimationRetarget 套 Idle_Loop + Walk_Loop（合成一个 glb）
 * 产物：public/assets/hero-flow.glb（含骨骼与两段动画）
 */
import { createLux3dClient } from '@manycore/aholo-sdk-lux3d';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const rigOnly = argv[0] === '--rig';
const promptFile = rigOnly ? null : argv[0] || 'docs/prompts/character-flow.txt';

function readKey() {
  if (process.env.AHOLO_API_KEY) return process.env.AHOLO_API_KEY.trim();
  for (const p of ['C:\\古风\\apikey.txt', path.join(root, '.aholo-key'), path.join(root, 'apikey.txt')]) {
    if (fs.existsSync(p)) {
      const k = fs.readFileSync(p, 'utf8').trim().split(/\r?\n/)[0].trim();
      if (k) return k;
    }
  }
  console.error('✗ 没找到 API Key');
  process.exit(1);
}

const lux = createLux3dClient({ apiKey: readKey(), region: 'cn' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function poll(taskId, label) {
  const t0 = Date.now();
  let last = '';
  while (Date.now() - t0 < 30 * 60 * 1000) {
    const r = await lux.tasks.retrieve(taskId).catch(() => null);
    const st = r?.status;
    if (st !== last && st !== undefined) {
      console.log(`  [${label}] ${new Date().toLocaleTimeString()} status=${st}`);
      last = st;
    }
    if (st === 3) return r;
    if (st === 4) {
      console.error('✗ 任务失败', JSON.stringify(r).slice(0, 900));
      process.exit(1);
    }
    await sleep(6000);
  }
  console.error('✗ 轮询超时', taskId);
  process.exit(1);
}

function pickUrl(res, prefer = /\.glb(\?|$)/i) {
  const items = res?.outputs || res?.result?.outputs || [];
  const flat = items.flatMap((o) => (Array.isArray(o) ? o : [o]));
  const urls = [];
  for (const o of flat) {
    if (typeof o === 'string') {
      urls.push(o);
      continue;
    }
    if (o?.content) {
      // 动作重定向：content 是一段 JSON 字符串，里面是 actions[].animationGlbUrl
      try {
        const parsed = JSON.parse(o.content);
        const acts = parsed?.actions || [];
        for (const a of acts) {
          if (a?.animationGlbUrl) urls.push(a.animationGlbUrl);
        }
        if (parsed?.modelUrl) urls.push(parsed.modelUrl);
        if (urls.length) continue;
      } catch {
        if (/^https?:\/\//.test(o.content)) urls.push(o.content);
        continue;
      }
    }
    if (o?.url) urls.push(o.url);
  }
  const clean = urls.filter((u) => typeof u === 'string' && u.startsWith('http'));
  return clean.find((u) => prefer.test(u)) || clean[0];
}

async function download(url, destFile) {
  const res = await fetch(url);
  if (!res.ok) throw new Error('下载失败 ' + res.status);
  fs.mkdirSync(path.dirname(destFile), { recursive: true });
  fs.writeFileSync(destFile, Buffer.from(await res.arrayBuffer()));
  console.log('✓ 已保存', path.relative(root, destFile), (fs.statSync(destFile).size / 1024 / 1024).toFixed(2), 'MB');
}

async function main() {
  if (argv[0] === '--dump') {
    const r = await lux.tasks.retrieve(argv[1]);
    console.log(JSON.stringify(r, null, 2).slice(0, 4000));
    return;
  }
  if (argv[0] === '--anim') {
    // 直接下载已生成好的（含骨骼+动作）glb
    await download(argv[1], path.join(root, 'public', 'assets', 'hero-flow.glb'));
    return;
  }
  let modelUrl = rigOnly ? argv[1] : null;

  if (!modelUrl) {
    const prompt = fs.readFileSync(path.resolve(root, promptFile), 'utf8').trim();
    console.log('① 文生 3D · 白衣修士');
    const t1 = await lux.textTo3d.create({
      prompt,
      version: process.env.LUX_VERSION || 'G1',
      style: process.env.LUX_STYLE || 'photorealistic',
      faceCount: Number(process.env.LUX_FACES || 300000),
      outputFormat: ['glb', 'zip'],
      enablePbr: true,
    });
    console.log('  taskId =', t1);
    const r1 = await poll(t1, 'textTo3d');
    modelUrl = pickUrl(r1);
    console.log('  模型:', modelUrl);
  } else {
    console.log('① 跳过生成，直接用模型:', modelUrl);
  }

  console.log('② 自动绑骨骼 humanoidAutoRig');
  const t2 = await lux.humanoidAutoRig.create({ modelUrl });
  console.log('  taskId =', t2);
  const r2 = await poll(t2, 'autoRig');
  const rigUrl = pickUrl(r2);
  console.log('  绑骨模型:', rigUrl);

  console.log('③ 套动作 Idle_Loop + Walk_Loop');
  const t3 = await lux.humanoidAnimationRetarget.create({
    rigModelUrl: rigUrl,
    animationIds: ['Idle_Loop', 'Walk_Loop'],
    animationOutputMode: 'combined',
    outFormat: 'glb',
    animateInPlace: true,
  });
  console.log('  taskId =', t3);
  const r3 = await poll(t3, 'retarget');
  const animUrl = pickUrl(r3, /\.(glb|zip)(\?|$)/i);
  console.log('  带动作模型:', animUrl);

  if (/\.zip(\?|$)/i.test(animUrl)) {
    const tmp = path.join(root, '.tmp-assets');
    fs.mkdirSync(tmp, { recursive: true });
    const zipPath = path.join(tmp, 'hero.zip');
    const res = await fetch(animUrl);
    fs.writeFileSync(zipPath, Buffer.from(await res.arrayBuffer()));
    execFileSync('tar', ['-xf', zipPath, '-C', tmp], { stdio: 'inherit' });
    const stack = [tmp];
    let glb = null;
    while (stack.length && !glb) {
      const d = stack.pop();
      for (const f of fs.readdirSync(d, { withFileTypes: true })) {
        const p = path.join(d, f.name);
        if (f.isDirectory()) stack.push(p);
        else if (f.name.toLowerCase().endsWith('.glb') && /hero|rig|anim|combined/i.test(f.name)) glb = p;
      }
    }
    if (!glb) {
      console.error('✗ 解包里没找到 glb');
      process.exit(1);
    }
    const dest = path.join(root, 'public', 'assets', 'hero-flow.glb');
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(glb, dest);
    console.log('✓ 已保存 public/assets/hero-flow.glb', (fs.statSync(dest).size / 1024 / 1024).toFixed(2), 'MB');
  } else {
    await download(animUrl, path.join(root, 'public', 'assets', 'hero-flow.glb'));
  }
  console.log('\n完成：public/assets/hero-flow.glb（含 Idle_Loop / Walk_Loop）');
}

main().catch((e) => {
  console.error('✗ 失败:', e && e.message ? e.message : e);
  process.exit(1);
});
