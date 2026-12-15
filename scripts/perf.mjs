/**
 * 灵墟 · 性能两行实测
 * ------------------------------------------------------------
 * 1) 首屏时间：标题页 1440×900，取 FCP / DOMContentLoaded / load
 * 2) 移动端帧率：504 宽视口入墟后跑 5 秒 rAF，统计平均 FPS
 *
 * 用法：node scripts/perf.mjs [--base https://host] [--browser <path>]
 * 注意：无头 Edge 默认走 SwiftShader 软件渲染，FPS 是保守下限；
 *       有独立显卡的真机会更高。
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawn, execFileSync } from 'node:child_process';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(root, 'dist');
const argv = process.argv.slice(2);
const argValue = (flag) => {
  const i = argv.indexOf(flag);
  return i >= 0 ? argv[i + 1] : null;
};
const REMOTE_BASE = argValue('--base') || process.env.QA_BASE || '';
const EDGE = argValue('--browser') || process.env.LX_BROWSER
  || 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.glb': 'model/gltf-binary',
  '.bin': 'application/octet-stream',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.wasm': 'application/wasm',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mp3': 'audio/mpeg',
};
let server = null;
let BASE = (REMOTE_BASE || '').replace(/\/$/, '');
if (!BASE) {
  server = http.createServer((req, res) => {
    const rel = decodeURIComponent((req.url || '/').split('?')[0]);
    const abs = path.resolve(DIST, '.' + rel);
    if (abs !== DIST && !abs.startsWith(DIST + path.sep)) return res.writeHead(403).end();
    fs.stat(abs, (err, st) => {
      if (err || !st.isFile()) return res.writeHead(404).end();
      res.writeHead(200, {
        'content-type': MIME[path.extname(abs).toLowerCase()] || 'application/octet-stream',
        'content-length': st.size,
        'cache-control': 'no-store',
      });
      fs.createReadStream(abs).pipe(res);
    });
  });
  const PORT = await new Promise((r) => server.listen(0, '127.0.0.1', () => r(server.address().port)));
  BASE = `http://127.0.0.1:${PORT}`;
}

const CDP_PORT = 9700 + Math.floor(Math.random() * 200);
const userDir = path.join(os.tmpdir(), `lx-perf-${CDP_PORT}`);
const NO_GPU = process.env.SOFT_GPU === '1';
const edge = spawn(EDGE, [
  '--headless=new', ...(NO_GPU ? ['--disable-gpu'] : []), '--enable-unsafe-swiftshader',
  '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
  '--disable-extensions', '--disable-sync', '--disable-background-networking',
  '--disable-component-update', '--no-service-autorun', '--disable-default-apps',
  `--user-data-dir=${userDir}`, `--remote-debugging-port=${CDP_PORT}`,
  '--window-size=1440,900', 'about:blank',
], { stdio: 'ignore' });

let targetWs = null;
for (let i = 0; i < 80; i++) {
  try {
    const list = await (await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`)).json();
    const page = list.find((t) => t.type === 'page');
    if (page?.webSocketDebuggerUrl) { targetWs = page.webSocketDebuggerUrl; break; }
  } catch { /* 等 Edge */ }
  await sleep(250);
}
if (!targetWs) { edge.kill(); server?.close(); throw new Error('Edge CDP 没起来'); }

const ws = new WebSocket(targetWs);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let id = 0;
const pending = new Map();
// 无头 Edge 可能在 3D 场景里崩掉：每次 CDP 调用都要有超时，否则脚本会永远挂着
const send = (method, params = {}, timeout = 15000) => new Promise((resolve) => {
  const n = ++id;
  const timer = setTimeout(() => { pending.delete(n); resolve(undefined); }, timeout);
  pending.set(n, (v) => { clearTimeout(timer); resolve(v); });
  ws.send(JSON.stringify({ id: n, method, params }));
});
ws.onmessage = (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); }
};
ws.onclose = () => {
  for (const resolve of pending.values()) resolve(undefined);
  pending.clear();
};

function stopEdge() {
  try {
    if (process.platform === 'win32') {
      execFileSync('taskkill', ['/PID', String(edge.pid), '/T', '/F'], { stdio: 'ignore' });
    } else {
      edge.kill('SIGKILL');
    }
  } catch { /* 已经退了 */ }
}
process.on('unhandledRejection', (err) => {
  console.error('性能实测异常：', err?.message || err);
  stopEdge();
  try { server?.close(); } catch { /* ignore */ }
  process.exit(1);
});
await send('Page.enable');
await send('Runtime.enable');

async function evaluate(expression) {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r?.exceptionDetails) throw new Error(r.exceptionDetails.text);
  return r?.result?.value;
}
async function waitFor(expr, timeout = 30000) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeout) {
    try { if (await evaluate(expr)) return true; } catch { /* 跳转中 */ }
    await sleep(250);
  }
  return false;
}

/* ---------------- 1. 首屏 ---------------- */
// 无头 Edge 的 GPU 进程冷启动会把 first-paint 拖到 1.9s：先热身一次，再重新导航取数
await send('Page.navigate', { url: `${BASE}/灵墟.html` });
await waitFor("document.readyState === 'complete'", 30000);
await sleep(800);
await send('Page.navigate', { url: `${BASE}/灵墟.html` });
await waitFor("document.readyState === 'complete'", 30000);
await sleep(1500);
const perf = await evaluate(`(() => {
  const nav = performance.getEntriesByType('navigation')[0] || {};
  const paint = performance.getEntriesByType('paint').find((p) => p.name === 'first-contentful-paint');
  return {
    fcp: Math.round(paint?.startTime || 0),
    dcl: Math.round(nav.domContentLoadedEventEnd || 0),
    load: Math.round(nav.loadEventEnd || 0),
    paints: performance.getEntriesByType('paint').map((p) => p.name + '=' + Math.round(p.startTime)).join(' '),
  };
})()`) || { fcp: '—', dcl: '—', load: '—' };

/* ---------------- 2. 移动端 FPS：504×896 + 390×844 ---------------- */
const mobile = [];
for (const [width, height] of [[504, 896], [390, 844]]) {
  await send('Emulation.setDeviceMetricsOverride', {
    width, height, deviceScaleFactor: 2, mobile: true,
  });
  await send('Page.navigate', { url: `${BASE}/灵墟.html` });
  await waitFor("document.readyState === 'complete'", 30000);
  await waitFor("!!(document.getElementById('menu-new') || document.getElementById('menu-continue'))", 8000);
  // 不绑死 #enter-btn：有档点「继续命途」，无档点「新开一世」
  await evaluate(`(() => {
    const c = document.getElementById('menu-continue');
    if (c && !c.disabled) { c.click(); return 'continue'; }
    const n = document.getElementById('menu-new');
    if (n) { n.click(); return 'new'; }
    return 'no-entry';
  })()`);
  await waitFor("location.pathname.includes('scenes.html')", 15000);
  await waitFor("document.readyState === 'complete'", 15000);
  await sleep(8000); // 等 2D 主体首屏与素材落位，再测帧率
  const info = await evaluate(`(() => {
    const c = document.querySelector('canvas');
    const gl = c && (c.getContext('webgl2') || c.getContext('webgl'));
    const ext = gl && gl.getExtension('WEBGL_debug_renderer_info');
    return {
      canvas: c ? c.width + '×' + c.height : '无 canvas',
      gpu: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : '未知',
    };
  })()`) || { canvas: '?', gpu: '?' };
  const fps = await evaluate(`new Promise((resolve) => {
    let frames = 0;
    const t0 = performance.now();
    const step = (t) => {
      frames++;
      if (t - t0 < 5000) requestAnimationFrame(step);
      else resolve({ fps: +(frames / ((t - t0) / 1000)).toFixed(1), sec: +((t - t0) / 1000).toFixed(2) });
    };
    requestAnimationFrame(step);
  })`);
  const entered = await evaluate("!document.body.classList.contains('title-mode')");
  mobile.push({ width, height, info, fps, entered });
}

console.log('');
console.log(`首屏（标题页 1440×900）：FCP ${perf.fcp} ms · DOMContentLoaded ${perf.dcl} ms · load ${perf.load} ms${perf.paints ? '' : '　[paints 为空]'}`);
if (perf.paints) console.log(`  paint: ${perf.paints}`);
for (const m of mobile) {
  console.log(
    m.fps
      ? `移动端（${m.width}×${m.height} 入墟）：rAF ${m.fps.sec} s 平均 ${m.fps.fps} FPS（${m.info.canvas} / ${m.info.gpu}）${m.entered ? '' : '　[警告：自动入墟未生效]'}`
      : `移动端（${m.width}×${m.height} 入墟）：未测到（无头浏览器在 3D 场景里退出了）`
  );
}
console.log('');

ws.close();
stopEdge();
server?.close();
await sleep(300);
process.exit(0);
