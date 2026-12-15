/**
 * 剑狱切片 · 主角/敌人 3D→2D 烘焙器
 *
 * 用 headless Edge 打开 tmpframes/bake-slice.html，在页面里用正交相机
 * 逐帧渲染 GLB + 动捕 clip，再回传透明 PNG 条带。
 *
 * 用法：
 *   node scripts/bake-slice.mjs                    # 烘主角四动作 → public/assets/slice/hero/
 *   node scripts/bake-slice.mjs --contact=Sword_Dash,Roll
 *                                                  # 整段动作对照图 → tmpframes/slice-contact/
 *   node scripts/bake-slice.mjs --gpu              # 重场景渲染卡时改用真实显卡
 *
 * 依赖：scripts/serve-root.mjs（5191 没起会自动拉起）、Edge、three（已有依赖）。
 */
import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const HTTP_PORT = 5191;

const args = process.argv.slice(2);
const contactArg = args.find((a) => a.startsWith('--contact='));
const contact = contactArg ? contactArg.slice('--contact='.length).trim() : '';
const stillArg = args.find((a) => a.startsWith('--still='));
const still = stillArg ? stillArg.slice('--still='.length).trim() : '';
const stillsArg = args.find((a) => a.startsWith('--stills='));
const stills = stillsArg ? stillsArg.slice('--stills='.length).trim() : '';
const stillT = (args.find((a) => a.startsWith('--t=')) || '--t=0').slice('--t='.length);
const uprightArg = args.find((a) => a.startsWith('--upright='));
const upright = uprightArg ? uprightArg.slice('--upright='.length) : '';
const useGpu = args.includes('--gpu');
const enemy = args.includes('--enemy');
const outDir = still || stills
  ? path.join(root, 'tmpframes', 'slice-stills')
  : enemy
    ? path.join(root, 'public', 'assets', 'slice', 'enemy')
    : contact
      ? path.join(root, 'tmpframes', 'slice-contact')
      : path.join(root, 'public', 'assets', 'slice', 'hero');
const statsName = still || stills
  ? 'slice-still-stats.json'
  : enemy ? 'slice-enemy-stats.json' : contact ? 'slice-contact-stats.json' : 'slice-hero-stats.json';
console.log('· 参数', args.length ? args.join(' ') : '(默认：主角四动作)');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function pageUp() {
  try {
    const r = await fetch(`http://127.0.0.1:${HTTP_PORT}/tmpframes/bake-slice.html`);
    return r.ok;
  } catch {
    return false;
  }
}

let serverProc = null;
const edge = { proc: null };

try {
  await main();
} catch (e) {
  console.error('✗ 烘焙失败:', e && e.stack ? e.stack : e);
  process.exitCode = 1;
} finally {
  try { edge.ws && edge.ws.close(); } catch {}
  try { edge.proc && edge.proc.kill(); } catch {}
  try { serverProc && serverProc.kill(); } catch {}
}

async function main() {
  /* ① 静态服务：5191 已经有就复用，没有就自己起一个 */
  if (!(await pageUp())) {
    console.log('· 5191 未监听，拉起 scripts/serve-root.mjs');
    serverProc = spawn(process.execPath, ['scripts/serve-root.mjs'], { cwd: root, stdio: 'ignore' });
    let ok = false;
    for (let i = 0; i < 60; i++) {
      await sleep(250);
      if (await pageUp()) { ok = true; break; }
    }
    if (!ok) throw new Error('5191 静态服务起不来');
  }

  /* ② headless Edge + CDP */
  const port = 9420 + Math.floor(Math.random() * 60);
  const userDir = path.join(os.tmpdir(), `lx-bake-${port}`);
  const flags = [
    '--headless=new',
    ...(useGpu ? ['--use-angle=d3d11'] : ['--disable-gpu', '--enable-unsafe-swiftshader']),
    '--hide-scrollbars',
    '--no-first-run',
    '--no-default-browser-check',
    `--user-data-dir=${userDir}`,
    `--remote-debugging-port=${port}`,
    '--window-size=900,900',
    'about:blank',
  ];
  console.log('· 启动 Edge headless', useGpu ? '(GPU)' : '(SwiftShader)');
  edge.proc = spawn(EDGE, flags, { stdio: 'ignore' });

  let wsUrl = null;
  for (let i = 0; i < 80; i++) {
    try {
      const v = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json();
      wsUrl = v.webSocketDebuggerUrl;
      if (wsUrl) break;
    } catch {}
    await sleep(250);
  }
  if (!wsUrl) throw new Error('Edge CDP 没起来');

  const qs = [];
  if (enemy) qs.push('enemy=1');
  if (stills) {
    qs.push('stills=' + encodeURIComponent(stills), 'detail=3');
    if (upright) qs.push('upright=' + upright);
  } else if (still) {
    qs.push('still=' + encodeURIComponent(still), 't=' + encodeURIComponent(stillT), 'detail=3');
    if (upright) qs.push('upright=' + upright);
  } else if (contact) {
    qs.push('contact=' + encodeURIComponent(contact));
  }
  const pageUrl =
    `http://127.0.0.1:${HTTP_PORT}/tmpframes/bake-slice.html` +
    (qs.length ? '?' + qs.join('&') : '');
  // 直接用启动时带的 about:blank 页签导航；/json/new 会把 URL 里的 & 截断
  const pages = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const target = pages.find((p) => p.type === 'page' && p.webSocketDebuggerUrl) || pages[0];
  if (!target?.webSocketDebuggerUrl) throw new Error('找不到可用的页面 target');
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  edge.ws = ws;
  await new Promise((res, rej) => {
    ws.onopen = res;
    ws.onerror = rej;
  });

  let id = 0;
  const pending = new Map();
  function send(method, params = {}) {
    const msgId = ++id;
    ws.send(JSON.stringify({ id: msgId, method, params }));
    return new Promise((res) => pending.set(msgId, res));
  }
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      pending.get(msg.id)(msg.result);
      pending.delete(msg.id);
    }
  };
  await send('Runtime.enable');
  await send('Page.enable');
  await send('Page.navigate', { url: pageUrl });

  async function evaluate(expression) {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r?.exceptionDetails) {
      throw new Error('页面执行出错: ' + JSON.stringify(r.exceptionDetails).slice(0, 800));
    }
    return r?.result?.value;
  }

  /* ③ 等页面把帧烘完（大模型加载 + 逐帧渲染） */
  console.log(enemy ? '· 页面加载 shade.glb，等待烘焙…' : '· 页面加载 hero-char1.glb，等待烘焙…');
  let lastProgress = '';
  let finished = false;
  for (let i = 0; i < 900; i++) {
    const st = await evaluate('window.__bake && window.__bake.status');
    if (st === 'ok') { finished = true; break; }
    if (st === 'error') {
      const msg = await evaluate('window.__bake && window.__bake.error');
      throw new Error('烘焙页报错: ' + msg);
    }
    const p = await evaluate('JSON.stringify(window.__bakeProgress || null)');
    if (p && p !== 'null' && p !== lastProgress) {
      lastProgress = p;
      const o = JSON.parse(p);
      console.log(`  ${o.done}/${o.total} · ${o.action}`);
    }
    await sleep(1000);
  }
  if (!finished) throw new Error('等待烘焙超时');

  /* ④ 取回 manifest 量级的元数据 + 每张条带 */
  const meta = JSON.parse(await evaluate('JSON.stringify(window.__bakeResult.meta)'));
  const stats = JSON.parse(await evaluate('JSON.stringify(window.__bakeResult.stats)'));
  const keys = JSON.parse(await evaluate('JSON.stringify(Object.keys(window.__bakeResult.sheets))'));

  await mkdir(outDir, { recursive: true });
  for (const key of keys) {
    const dataUrl = await evaluate(`window.__bakeResult.sheets[${JSON.stringify(key)}]`);
    const b64 = String(dataUrl).split(',')[1];
    if (!b64) throw new Error('条带为空: ' + key);
    const file = path.join(outDir, key + '.png');
    const buf = Buffer.from(b64, 'base64');
    await writeFile(file, buf);
    console.log(`  ✓ ${path.relative(root, file)}  ${(buf.length / 1024).toFixed(1)}KB`);
  }

  const statsPath = path.join(root, 'tmpframes', statsName);
  await writeFile(
    statsPath,
    JSON.stringify({ meta, stats, generatedAt: new Date().toISOString() }, null, 2),
    'utf8'
  );

  /* ⑤ 检查：出血 / 脚底锚点 / 帧高一致性 */
  console.log(`\n检查（帧 ${meta.frameW}×${meta.frameH}，${meta.fps}fps，锚点 ${meta.anchor.x},${meta.anchor.y}，${meta.pixelsPerMeter}px/m）`);
  let warnings = 0;
  for (const [key, s] of Object.entries(stats)) {
    const b = s.bbox;
    if (!b || b.empty) { console.log(`  ! ${key}: 全透明`); warnings++; continue; }
    const bleed = b.x0 <= 0 || b.y0 <= 0 || b.x1 >= meta.frameW - 1 || b.y1 >= meta.frameH - 1;
    const actor = meta.actor || 'hero';
    const grounded = actor === 'hero' && (key === 'idle' || key === 'run' || key === 'attack' || key === 'dash');
    const fr = grounded && s.footRowMin != null
      ? `脚骨行[${s.footRowMin.toFixed(1)},${s.footRowMax.toFixed(1)}]`
      : '';
    const baseFoot = meta.footRowBaseline ?? meta.anchor.y;
    const footOk = !grounded || !s.footRowMin
      || (Math.abs(s.footRowMin - baseFoot) <= 2 && Math.abs(s.footRowMax - baseFoot) <= 2);
    const line = `  ${bleed ? '!' : '✓'} ${key}: ${s.frames ?? 1}f  bbox x[${b.x0},${b.x1}] y[${b.y0},${b.y1}] ${fr}`;
    console.log(line);
    if (bleed) { console.log('    出血：贴到帧边，需加大取景或调整动作区间'); warnings++; }
    if (!footOk) { console.log(`    脚骨偏离校准基线 ${baseFoot.toFixed(1)} 行`); warnings++; }
  }
  console.log(warnings ? `\n完成，${warnings} 条需要复查。` : '\n完成，无越界/锚点告警。');
  console.log('统计:', path.relative(root, statsPath));
}
