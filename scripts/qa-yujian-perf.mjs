#!/usr/bin/env node
/* R-26 A-06 云游首帧性能测量（headless SwiftShader 软件渲染，只作对照，不代表真机 GPU）
 * 用法：node scripts/qa-yujian-perf.mjs [--out docs/review/rc5-qa/audit]
 * 输出：每个视口/画质的 首帧耗时（ms，自 navigationStart 起）、loadMs（__yujian.loadMs）、加载页阶段数。
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { resolveBrowser, BROWSER_HINT } from './lib/browser-env.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const argValue = (flag, def = '') => { const i = argv.indexOf(flag); return i >= 0 ? argv[i + 1] : def; };
const DIST = path.resolve(argValue('--dist', '') || path.join(root, 'dist'));
const OUT = path.resolve(argValue('--out', '') || path.join(root, 'docs/review/rc5-qa/audit'));
const BROWSER = resolveBrowser(argValue('--browser') || '');
if (!BROWSER) { console.error(BROWSER_HINT); process.exit(1); }
fs.mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.txt': 'text/plain; charset=utf-8', '.wasm': 'application/wasm', '.bin': 'application/octet-stream' };
const server = http.createServer((req, res) => {
  const u = new URL(req.url || '/', 'http://127.0.0.1'); let rel = decodeURIComponent(u.pathname); if (rel === '/') rel = '/index.html';
  const abs = path.resolve(DIST, '.' + rel);
  if (abs !== DIST && !abs.startsWith(DIST + path.sep)) return res.writeHead(403).end();
  fs.stat(abs, (err, st) => {
    if (err || !st.isFile()) return res.writeHead(404).end('404');
    res.writeHead(200, { 'content-type': MIME[path.extname(abs).toLowerCase()] || 'application/octet-stream', 'content-length': st.size, 'cache-control': 'no-store' });
    fs.createReadStream(abs).pipe(res);
  });
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${server.address().port}`;
const port = 9300 + Math.floor(Math.random() * 300);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lx-yj-perf-'));
const chrome = spawn(BROWSER, ['--headless=new', '--disable-gpu', '--enable-unsafe-swiftshader', '--no-sandbox', '--hide-scrollbars', '--no-first-run', '--disable-extensions',
  '--disable-background-networking', '--disable-component-update', '--disable-dev-shm-usage', '--mute-audio', '--autoplay-policy=no-user-gesture-required',
  `--user-data-dir=${userDir}`, `--remote-debugging-port=${port}`, '--window-size=1920,1080', 'about:blank'], { stdio: 'ignore' });
let ws = null;
const rows = [];
try {
  let targetWs = null;
  for (let i = 0; i < 120; i++) {
    try { const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); const p = list.find((t) => t.type === 'page'); if (p?.webSocketDebuggerUrl) { targetWs = p.webSocketDebuggerUrl; break; } } catch { /* */ }
    await sleep(200);
  }
  if (!targetWs) throw new Error('CDP 未就绪');
  ws = new WebSocket(targetWs);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0; const pend = new Map();
  const send = (method, params = {}, timeout = 30000) => new Promise((resolve) => { const n = ++id; const t = setTimeout(() => { pend.delete(n); resolve(undefined); }, timeout); pend.set(n, (v) => { clearTimeout(t); resolve(v); }); ws.send(JSON.stringify({ id: n, method, params })); });
  ws.onmessage = (ev) => { const m = JSON.parse(ev.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m.result); pend.delete(m.id); } };
  await send('Page.enable'); await send('Runtime.enable');
  const evalJs = async (expression) => { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); return r?.result?.value; };

  const cases = [
    { id: '1920x1080-default', w: 1920, h: 1080, q: '' },
    { id: '1440x900-default', w: 1440, h: 900, q: '' },
    { id: '1920x1080-lowq', w: 1920, h: 1080, q: '?lowq=1' },
  ];
  for (const c of cases) {
    await send('Emulation.setDeviceMetricsOverride', { width: c.w, height: c.h, deviceScaleFactor: 1, mobile: false });
    const t0 = Date.now();
    await send('Page.navigate', { url: `${BASE}/yujian.html${c.q}` });
    let ready = false, phases = null, loadMs = null, firstFrameMs = null;
    for (let i = 0; i < 1200; i++) { // up to ~120s
      let st;
      try { st = await evalJs(`(() => ({ y: !!(window.__yujian && window.__yujian.loadMs), loadMs: window.__yujian ? window.__yujian.loadMs : null, lx: window.__lxLoading ? { done: (window.__lxLoading.tasks || []).filter(t => t.done).length, total: (window.__lxLoading.tasks || []).length, pct: window.__lxLoading.pct || 0, phase: window.__lxLoading.phase || '' } : null }))()`); } catch { await sleep(100); continue; }
      if (st && st.y) { ready = true; loadMs = st.loadMs; phases = st.lx; firstFrameMs = Date.now() - t0; break; }
      await sleep(100);
    }
    const fps = ready ? await (async () => { await sleep(1500); return evalJs('window.__yujian ? window.__yujian.fps : null'); })() : null;
    const row = { ...c, ready, wallMs: firstFrameMs, loadMs, fps, phases };
    rows.push(row);
    console.log(JSON.stringify(row));
  }
} catch (e) {
  console.error('qa-yujian-perf 异常：', e && e.stack || e);
  process.exitCode = 1;
} finally {
  try { ws?.close(); } catch { /* */ }
  try { chrome.kill('SIGKILL'); } catch { /* */ }
  try { fs.rmSync(userDir, { recursive: true, force: true }); } catch { /* */ }
  try { server.close(); } catch { /* */ }
  try { fs.writeFileSync(path.join(OUT, 'a06-yujian-perf.json'), JSON.stringify({ at: new Date().toISOString(), note: 'headless Chromium + SwiftShader 软件渲染（--disable-gpu --enable-unsafe-swiftshader），非真机 GPU 数据', rows }, null, 2)); } catch { /* */ }
  process.exit(process.exitCode || 0);
}