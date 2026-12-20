#!/usr/bin/env node
/* R-22 v2 B6 · 离线包实测：SW 缓存后真断网，点入口不 404、不空白 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn, spawnSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../../../..');
const DIST = path.join(ROOT, 'dist');
const OUT = path.join(ROOT, 'docs/review/r22v2/B6');
const SHOTS = path.join(OUT, 'shots');
fs.mkdirSync(SHOTS, { recursive: true });
const BROWSER = process.env.CHROME_PATH || '/opt/google/chrome/chrome';
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.glb': 'model/gltf-binary', '.bin': 'application/octet-stream', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8',
};
let offline = false;
const server = http.createServer((req, res) => {
  if (offline) { try { req.socket.destroy(); } catch {} return; }
  let rel = decodeURIComponent((req.url || '/').split('?')[0]);
  if (rel === '/' || rel.endsWith('/')) rel += 'index.html';
  const abs = path.resolve(DIST, '.' + rel);
  if (abs !== DIST && !abs.startsWith(DIST + path.sep)) return res.writeHead(403).end();
  fs.stat(abs, (err, st) => {
    if (err || !st.isFile()) return res.writeHead(404).end('404');
    res.writeHead(200, { 'content-type': MIME[path.extname(abs).toLowerCase()] || 'application/octet-stream', 'content-length': st.size, 'cache-control': 'no-store' });
    fs.createReadStream(abs).pipe(res);
  });
});
const port = await new Promise((r) => server.listen(0, '127.0.0.1', () => r(server.address().port)));
const BASE = `http://127.0.0.1:${port}`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const cdpPort = 9600 + Math.floor(Math.random() * 200);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lx-b6-offline-'));
const chrome = spawn(BROWSER, [
  '--headless=new', '--disable-gpu', '--enable-unsafe-swiftshader', '--hide-scrollbars',
  '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-sync',
  '--disable-background-networking', '--disable-component-update', '--no-service-autorun',
  '--disable-default-apps', '--disable-dev-shm-usage', '--no-sandbox',
  `--user-data-dir=${userDir}`, `--remote-debugging-port=${cdpPort}`, '--window-size=1280,720', 'about:blank',
], { stdio: 'ignore' });
let ws = null;
const cleanup = () => {
  try { ws?.close(); } catch {}
  try { chrome.kill('SIGKILL'); } catch {}
  try { fs.rmSync(userDir, { recursive: true, force: true }); } catch {}
  try { server.closeAllConnections?.(); } catch {}
  try { server.close(); } catch {}
};
const results = { checks: [], shots: [] };
const check = (name, ok, detail = '') => {
  results.checks.push({ name, ok: !!ok, detail: String(detail || '') });
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ` · ${detail}` : ''}`);
};
try {
  let targetWs = null;
  for (let i = 0; i < 100; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${cdpPort}/json/list`)).json();
      const page = list.find((t) => t.type === 'page');
      if (page?.webSocketDebuggerUrl) { targetWs = page.webSocketDebuggerUrl; break; }
    } catch {}
    await sleep(150);
  }
  if (!targetWs) throw new Error('Chrome CDP 未就绪');
  ws = new WebSocket(targetWs);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0;
  const pending = new Map();
  const send = (method, params = {}, timeout = 30000) => new Promise((resolve) => {
    const n = ++id;
    const timer = setTimeout(() => { pending.delete(n); resolve(undefined); }, timeout);
    pending.set(n, (v) => { clearTimeout(timer); resolve(v); });
    ws.send(JSON.stringify({ id: n, method, params }));
  });
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); }
  };
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Network.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
  const evalJs = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, 40000);
    if (r?.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r?.result?.value;
  };
  const waitFor = async (expr, timeout = 60000, label = '') => {
    const t0 = Date.now();
    while (Date.now() - t0 < timeout) {
      try { if (await evalJs(expr)) return true; } catch {}
      await sleep(150);
    }
    console.log(`  ! timeout ${label || expr}`);
    return false;
  };
  const snap = async (name) => {
    const r = await send('Page.captureScreenshot', { format: 'png' }, 20000);
    let file = path.join(SHOTS, name);
    if (r?.data) fs.writeFileSync(file, Buffer.from(r.data, 'base64'));
    else return null;
    results.shots.push(path.relative(OUT, file));
    return file;
  };
  const pixelStats = (file) => {
    if (!file) return null;
    const py = spawnSync('python3', ['-c', `from PIL import Image,ImageStat;import sys;im=Image.open(sys.argv[1]).convert('RGB');st=ImageStat.Stat(im);print('%.2f %.2f'%(sum(st.stddev)/3,sum(st.mean)/3))`, file], { encoding: 'utf8' });
    if (py.status !== 0) return null;
    const [std, mean] = py.stdout.trim().split(' ').map(Number);
    return { stddev: std, mean };
  };

  /* 在线首访：等 SW ready/controller 并把核心页缓存齐 */
  await send('Page.navigate', { url: `${BASE}/` });
  await waitFor("document.readyState === 'complete' && !!document.getElementById('menu-new')", 30000, 'title online');
  await waitFor(`(async () => { if (!('serviceWorker' in navigator)) return false; const reg = await navigator.serviceWorker.ready; return !!reg.active; })()`, 30000, 'sw ready');
  if (!(await evalJs('!!navigator.serviceWorker.controller'))) {
    await send('Page.navigate', { url: `${BASE}/` });
    await waitFor("document.readyState === 'complete' && !!document.getElementById('menu-new')", 20000);
    await waitFor('!!navigator.serviceWorker.controller', 15000);
  }
  const cached = await waitFor(`(async () => {
    const keys = await caches.keys();
    if (!keys.length) return false;
    const c = await caches.open(keys[0]);
    const urls = (await c.keys()).map((r) => new URL(r.url).pathname);
    return ['/index.html','/scenes.html','/backhill.html','/shijing.html','/dungeon.html'].every((p) => urls.includes(p));
  })()`, 30000, 'precache pages');
  const cacheInfo = await evalJs(`(async () => { const keys = await caches.keys(); const c = await caches.open(keys[0]); const urls = (await c.keys()).map((r) => new URL(r.url).pathname); return JSON.stringify({ keys, entries: urls.length, has: ['/index.html','/scenes.html','/backhill.html','/shijing.html','/dungeon.html'].filter((p) => urls.includes(p)) }); })()`).then(JSON.parse);
  check('SW 预缓存核心页（含 backhill / shijing）', cached, JSON.stringify(cacheInfo));

  /* 真断网 */
  offline = true;
  try { server.closeAllConnections?.(); } catch {}

  /* 1. 标题页离线 → 点「后山秘境」→ backhill 就绪、非空白 */
  await send('Page.navigate', { url: `${BASE}/` });
  const offTitle = await waitFor("document.readyState === 'complete' && !!document.getElementById('menu-shijing')", 25000, 'offline title');
  await evalJs(`document.getElementById('menu-shijing').click()`);
  const bhReady = await waitFor("location.pathname.includes('backhill.html') && !!window.__backhill && window.__backhill.ready", 90000, 'offline backhill');
  await waitFor("document.getElementById('veil')?.classList.contains('gone')", 20000, 'offline backhill veil');
  await sleep(1200);
  /* 软件 WebGL 下冻结 rAF 再截图，避免截图超时 */
  await evalJs(`window.requestAnimationFrame = () => 0; true`);
  await sleep(300);
  const bhShot = await snap('09-offline-title-to-backhill.png');
  const bhStats = pixelStats(bhShot);
  const bhInfo = await evalJs(`JSON.stringify({ href: location.href, title: document.title, ready: !!window.__backhill?.ready, canvas: !!document.querySelector('canvas') })`).then(JSON.parse);
  check('离线：标题页点「后山秘境」进入 backhill 且不空白',
    offTitle && bhReady && bhInfo.canvas && !!bhStats && bhStats.stddev > 8,
    `${JSON.stringify(bhInfo)} · shot=${bhShot ? path.basename(bhShot) : 'none'} · std=${bhStats?.stddev ?? '?'}`);

  /* 2. 离线直进五景归档（图鉴/?raw=1） */
  await send('Page.navigate', { url: `${BASE}/shijing.html?raw=1` });
  const sjReady = await waitFor("!!window.__shijing", 60000, 'offline shijing');
  await sleep(1000);
  const sjShot = await snap('10-offline-shijing-raw.png');
  const sjStats = pixelStats(sjShot);
  const sjInfo = await evalJs(`JSON.stringify({ title: document.title, ready: !!window.__shijing, canvas: !!document.querySelector('canvas') })`).then(JSON.parse);
  check('离线：五景归档 shijing.html?raw=1 就绪且不空白',
    sjReady && sjInfo.canvas && !!sjStats && sjStats.stddev > 8,
    `${JSON.stringify(sjInfo)} · std=${sjStats?.stddev ?? '?'}`);

  /* 3. 离线舆图点「后山秘境」也能进 backhill */
  await send('Page.navigate', { url: `${BASE}/scenes.html?scene=map` });
  const offMap = await waitFor("!!window.__scene && document.getElementById('spots')?.dataset.scene === 'map'", 40000, 'offline map');
  await sleep(500);
  const mapLabels = await evalJs(`JSON.stringify([...document.querySelectorAll('#spots .spot .lab')].map((e) => e.textContent.trim()))`).then(JSON.parse);
  const clicked = await evalJs(`(() => { const b = [...document.querySelectorAll('#spots .spot')].find((e) => e.textContent.includes('后山秘境')); if (!b) return false; b.click(); return true; })()`);
  const mapBh = await waitFor("location.pathname.includes('backhill.html') && !!window.__backhill && window.__backhill.ready", 90000, 'offline map->backhill');
  check('离线：舆图点「后山秘境」进入 backhill 且不空白',
    offMap && clicked && mapBh, `labels=${mapLabels.filter((x) => /后山|云游/.test(x)).join(',')} · href=${await evalJs('location.href')}`);

  /* 4. 旧页离线不再冒充标题页 */
  await send('Page.navigate', { url: `${BASE}/petal2d.html` });
  const oldOk = await waitFor(`/未随本版交付/.test(document.body?.innerText || '')`, 10000, 'offline old page 503');
  const oldInfo = await evalJs(`JSON.stringify({ title: document.title, body: (document.body?.innerText || '').slice(0, 60) })`).then(JSON.parse);
  check('离线：已下线旧页不回落标题页（返回 503 提示而非标题页）',
    oldOk && !/灵墟/.test(oldInfo.body), JSON.stringify(oldInfo));

  results.summary = { pass: results.checks.filter((c) => c.ok).length, fail: results.checks.filter((c) => !c.ok).length };
  fs.writeFileSync(path.join(OUT, 'offline-result.json'), JSON.stringify(results, null, 2) + '\n');
  console.log(`\n离线汇总：PASS ${results.summary.pass} / FAIL ${results.summary.fail}`);
} catch (err) {
  results.error = err?.stack || String(err);
  fs.writeFileSync(path.join(OUT, 'offline-result.json'), JSON.stringify(results, null, 2) + '\n');
  console.error(err);
  process.exitCode = 1;
} finally {
  cleanup();
}
