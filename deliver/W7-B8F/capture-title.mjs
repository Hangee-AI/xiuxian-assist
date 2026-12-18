/* W7-B8F · 标题页 1920×1080（或指定视口）截图脚本（无第三方依赖，Node + 无头 Chrome CDP）
 * 用法：
 *   node deliver/W7-B8F/capture-title.mjs --out docs/review/w7/B8F/after-1920x1080.png --frame gate
 *   node deliver/W7-B8F/capture-title.mjs --out /tmp/t.png --frame yun --width 1920 --height 1080
 * 需先构建 dist（npm run build:all / npx vite build）。
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const argv = process.argv.slice(2);
const arg = (flag, def = '') => {
  const i = argv.indexOf(flag);
  return i >= 0 ? argv[i + 1] : def;
};
const DIST = path.resolve(arg('--dist', path.join(root, 'dist')));
const OUT = path.resolve(arg('--out', path.join(root, 'docs/review/w7/B8F/after-1920x1080.png')));
const FRAME = arg('--frame', 'gate');
const WIDTH = Number(arg('--width', '1920'));
const HEIGHT = Number(arg('--height', '1080'));
const BROWSER = arg('--browser') || process.env.LX_BROWSER || process.env.CHROME_PATH
  || (fs.existsSync('/opt/google/chrome/chrome') ? '/opt/google/chrome/chrome' : 'google-chrome');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.woff2': 'font/woff2', '.mp4': 'video/mp4',
  '.txt': 'text/plain; charset=utf-8',
};

if (!fs.existsSync(path.join(DIST, 'index.html'))) {
  console.error('缺少 dist/index.html，请先构建');
  process.exit(1);
}
const server = http.createServer((req, res) => {
  let rel = decodeURIComponent((req.url || '/').split('?')[0]);
  if (rel === '/' || rel.endsWith('/')) rel += 'index.html';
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
const port = await new Promise((r) => server.listen(0, '127.0.0.1', () => r(server.address().port)));
const BASE = `http://127.0.0.1:${port}`;

const cdpPort = 9600 + Math.floor(Math.random() * 2000);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lx-b8f-'));
const chrome = spawn(BROWSER, [
  '--headless=new', '--disable-gpu', '--enable-unsafe-swiftshader', '--hide-scrollbars',
  '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-sync',
  '--disable-background-networking', '--disable-component-update', '--no-service-autorun',
  '--disable-default-apps', '--disable-dev-shm-usage', '--no-sandbox', '--mute-audio',
  `--user-data-dir=${userDir}`, `--remote-debugging-port=${cdpPort}`,
  `--window-size=${WIDTH},${HEIGHT}`, 'about:blank',
], { stdio: 'ignore' });
let targetWs = null;
for (let i = 0; i < 120; i++) {
  try {
    const list = await (await fetch(`http://127.0.0.1:${cdpPort}/json/list`)).json();
    const page = list.find((t) => t.type === 'page');
    if (page?.webSocketDebuggerUrl) { targetWs = page.webSocketDebuggerUrl; break; }
  } catch { /* 等 Chrome */ }
  await sleep(120);
}
if (!targetWs) throw new Error('Chrome CDP 未就绪');
const ws = new WebSocket(targetWs);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let id = 0;
const pending = new Map();
ws.onmessage = (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); }
};
const send = (method, params = {}) => new Promise((resolve) => {
  const n = ++id;
  const timer = setTimeout(() => { pending.delete(n); resolve(undefined); }, 20000);
  pending.set(n, (v) => { clearTimeout(timer); resolve(v); });
  ws.send(JSON.stringify({ id: n, method, params }));
});
const evalJs = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  return r?.result?.value;
};
const waitFor = async (expr, timeout = 8000) => {
  const end = Date.now() + timeout;
  while (Date.now() < end) {
    try { if (await evalJs(`!!(${expr})`)) return true; } catch { /* 跳转中 */ }
    await sleep(60);
  }
  return false;
};

try {
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Network.enable');
  await send('Network.setCacheDisabled', { cacheDisabled: true });
  await send('Emulation.setDeviceMetricsOverride', {
    width: WIDTH, height: HEIGHT, deviceScaleFactor: 1, mobile: WIDTH <= 500,
  });
  if (WIDTH <= 500) await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
  await send('Page.addScriptToEvaluateOnNewDocument', {
    source: `(() => {
      try { localStorage.setItem('lingxu.hint.yujian.v1', '1'); } catch {}
      try { localStorage.setItem('lingxu.legal.v1', JSON.stringify({ healthSeen: 1, ageSeen: 1 })); } catch {}
    })();`,
  });
  await send('Page.navigate', { url: `${BASE}/` });
  await waitFor(`window.__titleA3 && window.__titleA3.frames.length === 3`, 8000);
  await waitFor(`[...document.querySelectorAll('.tb-frame img')].every(i => i.complete && i.naturalWidth > 0)`, 8000);
  if (FRAME !== 'gate') {
    const steps = FRAME === 'yun' ? ['yun'] : ['yun', 'back'];
    await evalJs(`(() => { for (const f of ${JSON.stringify(steps)}) window.__titleA3.next(); return window.__titleA3.active; })()`);
  }
  await sleep(600);
  const meta = await evalJs(`JSON.stringify({
    active: window.__titleA3.active,
    frames: window.__titleA3.frames,
    imgs: [...document.querySelectorAll('.tb-frame img')].map(i => ({src: i.currentSrc || i.src, w: i.naturalWidth, h: i.naturalHeight, complete: i.complete})),
    scrollW: document.documentElement.scrollWidth,
    innerW: innerWidth,
  })`);
  const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, Buffer.from(shot.data, 'base64'));
  console.log(JSON.stringify({ out: OUT, ...JSON.parse(meta) }, null, 2));
} finally {
  try { ws.close(); } catch { /* ignore */ }
  try { chrome.kill('SIGKILL'); } catch { /* ignore */ }
  try { fs.rmSync(userDir, { recursive: true, force: true }); } catch { /* ignore */ }
  try { server.close(); } catch { /* ignore */ }
}
