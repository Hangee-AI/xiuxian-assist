// 近景树资产 A/B：esbuild 打包 labtrees → 本地静态服务 → 无头 Edge 定点截图 + 帧时间
// 用法：node scripts/tree-ab.mjs [--no-wind]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const PORT = Number(process.env.TREE_PORT || 5372);
const DEBUG = Number(process.env.TREE_DEBUG_PORT || 9366);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const SHOTS = path.join(ROOT, 'shots');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.bin': 'application/octet-stream',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.wasm': 'application/wasm',
};

const LAB_HTML = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<title>灵墟 · 树 A/B</title>
<style>
  html,body{margin:0;padding:0;background:#0b1016;overflow:hidden}
  #lab{display:block;width:1280px;height:800px}
</style>
</head>
<body>
<canvas id="lab" width="1280" height="800"></canvas>
<script type="module" src="./labtrees.js"></script>
</body>
</html>`;

function resolveBrowser() {
  const cands = [process.env.TREE_BROWSER, process.env.PROBE_BROWSER, process.env.CHROME_PATH, process.env.EDGE_PATH].filter(Boolean);
  if (process.platform === 'win32') {
    cands.push(
      'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
      'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
      'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
      path.join(process.env.LOCALAPPDATA || '', 'Google', 'Chrome', 'Application', 'chrome.exe')
    );
  } else if (process.platform === 'darwin') {
    cands.push('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge');
  } else {
    cands.push('/opt/google/chrome/chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium');
  }
  return cands.find((p) => p && fs.existsSync(p)) || null;
}

await build({
  bundle: true,
  format: 'esm',
  target: ['es2020'],
  legalComments: 'none',
  define: { 'process.env.NODE_ENV': '"production"' },
  entryPoints: [path.join(ROOT, 'src/petal3d/labtrees.js')],
  outfile: path.join(DIST, 'labtrees.js'),
  minify: false,
  sourcemap: false,
});
fs.writeFileSync(path.join(DIST, 'lab.html'), LAB_HTML);
console.log('✓ lab bundle 完成');

const server = http.createServer((req, res) => {
  const rel = decodeURIComponent(req.url.split('?')[0]);
  const file = path.join(DIST, rel === '/' ? 'lab.html' : rel);
  if (!file.startsWith(DIST)) { res.writeHead(403); res.end('forbidden'); return; }
  fs.readFile(file, (e, data) => {
    if (e) { res.writeHead(404); res.end('not found'); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream' });
    res.end(data);
  });
});
await new Promise((r) => server.listen(PORT, '127.0.0.1', r));

const CHROME = resolveBrowser();
if (!CHROME) {
  console.error('✗ 找不到 Edge / Chrome。用 TREE_BROWSER 指定可执行文件。');
  process.exit(2);
}
console.log('browser:', CHROME);

const chrome = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--disable-dev-shm-usage',
  '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
  '--force-device-scale-factor=1',
  '--disable-background-timer-throttling', '--disable-renderer-backgrounding',
  '--disable-backgrounding-occluded-windows',
  '--disable-frame-rate-limit', '--disable-gpu-vsync',
  '--use-angle=d3d11',
  `--remote-debugging-port=${DEBUG}`,
  `--user-data-dir=${path.join(os.tmpdir(), `lx-tree-${Date.now()}`)}`,
  '--window-size=1280,800', 'about:blank',
], { stdio: 'ignore' });

let code = 0;
try {
  let tab;
  for (let i = 0; i < 160; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${DEBUG}/json/list`)).json();
      tab = list.find((t) => t.type === 'page');
      if (tab) break;
    } catch { /* retry */ }
    await sleep(250);
  }
  if (!tab) throw new Error('找不到浏览器调试页');

  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  let id = 0;
  const pend = new Map();
  const errors = [];
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.method === 'Runtime.exceptionThrown') {
      const d = m.params?.exceptionDetails;
      errors.push(d?.exception?.description || d?.text || 'exception');
    }
    if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); }
  };
  await new Promise((r) => { ws.onopen = r; });
  const send = (method, params = {}, timeout = 240000) => new Promise((r) => {
    const i = ++id;
    const timer = setTimeout(() => { pend.delete(i); r(undefined); }, timeout);
    pend.set(i, (v) => { clearTimeout(timer); r(v); });
    ws.send(JSON.stringify({ id: i, method, params }));
  });
  const ev = async (expr) => {
    const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (!r) throw new Error('CDP 超时');
    const ex = r.result?.exceptionDetails;
    if (ex) throw new Error(ex.exception?.description || ex.text);
    return r.result?.result?.value;
  };

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/lab.html` });

  let up = false;
  for (let i = 0; i < 240; i++) {
    if (await ev('!!window.__lab')) { up = true; break; }
    await sleep(250);
  }
  if (!up) throw new Error('__lab 没挂上');
  await ev('__lab.ready.then(() => true)');
  await sleep(300);
  console.log('stats', JSON.stringify(await ev('__lab.stats()')));

  const savePng = (data, name) => {
    const b64 = String(data).split(',')[1];
    fs.writeFileSync(path.join(SHOTS, name), Buffer.from(b64, 'base64'));
    console.log('shot', name, (b64.length / 1024).toFixed(0) + 'KB');
  };

  for (const key of ['pine', 'broadleaf', 'dead']) {
    const data = await ev(`__lab.compare('${key}')`);
    savePng(data, `tree-ab-${key}.png`);
  }

  if (!process.argv.includes('--no-wind')) {
    for (const key of ['pine', 'broadleaf']) {
      const data = await ev(`__lab.windStrip('${key}')`);
      savePng(data, `tree-wind-${key}.png`);
    }
    const detail = await ev('__lab.detailSheet()');
    savePng(detail, 'tree-detail.png');
  }

  const perf = [];
  if (!process.argv.includes('--no-perf')) {
    for (const key of ['pine', 'broadleaf', 'dead']) {
      perf.push(JSON.parse(await ev(`(async () => JSON.stringify(await __lab.measure('${key}', 120, 'new')))()`)));
    }
    console.log('perf', JSON.stringify(perf, null, 1));
  }

  ws.close();
  console.log('uncaught', errors.length ? JSON.stringify(errors.slice(0, 4)) : '0');
} catch (e) {
  code = 1;
  console.error('✗', e.message);
} finally {
  chrome.kill();
  server.close();
  for (const f of ['lab.html', 'labtrees.js']) {
    try { fs.rmSync(path.join(DIST, f)); } catch { /* ignore */ }
  }
  console.log('done');
}
process.exit(code);
