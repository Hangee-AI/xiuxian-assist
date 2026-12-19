#!/usr/bin/env node
/* W6-01F · Service Worker 导航回归用例（真实无头 Chrome）
 *
 * 复现/守住 W6-01 P0-1：
 *   本地静态服务对 `*.html` 返回 308 → 无后缀路径（模拟 Cloudflare Pages 的 pretty URL），
 *   SW 接管后点击标题页「启航」、刷新后再点、以及断网直进标题页/核心页都必须能进入页面。
 *
 * 用法：
 *   node scripts/test-sw-nav.mjs
 *   node scripts/test-sw-nav.mjs --shots docs/review/w6/W6-01F --viewport 1440x900
 *   node scripts/test-sw-nav.mjs --json /tmp/sw-nav.json
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const argValue = (flag, def = '') => {
  const i = argv.indexOf(flag);
  return i >= 0 ? argv[i + 1] : def;
};
const DIST = path.resolve(argValue('--dist', '') || path.join(root, 'dist'));
const SHOTS = argValue('--shots', '');
const JSON_OUT = argValue('--json', '');
const VIEWPORT = argValue('--viewport', '1440x900');
const [VW, VH] = VIEWPORT.split('x').map((n) => Number.parseInt(n, 10));
const BROWSER = argValue('--browser') || process.env.LX_BROWSER || process.env.CHROME_PATH
  || '/opt/google/chrome/chrome';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

if (!fs.existsSync(path.join(DIST, 'index.html')) || !fs.existsSync(path.join(DIST, 'sw.js'))) {
  console.error(`缺少 dist 产物（${DIST}），请先构建：npx vite build && npm run build:all`);
  process.exit(1);
}
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });

/* ------------------------------------------------------------------ *
 * 1. 本地静态服务：模拟 Cloudflare Pages 的 `*.html` → 无后缀 308
 * ------------------------------------------------------------------ */
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.glb': 'model/gltf-binary',
  '.bin': 'application/octet-stream',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.wasm': 'application/wasm',
  '.mp4': 'video/mp4',
  '.mp3': 'audio/mpeg',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};
let offline = false;
const redirects = [];
const server = http.createServer((req, res) => {
  if (offline) { try { req.socket.destroy(); } catch { /* ignore */ } return; }
  const parsed = new URL(req.url || '/', 'http://127.0.0.1');
  const pathname = decodeURIComponent(parsed.pathname);
  if (pathname === '/favicon.ico') return res.writeHead(204).end();
  if (/\.html$/i.test(pathname)) {
    const target = pathname === '/index.html' ? '/' : pathname.replace(/\.html$/i, '');
    const loc = target + parsed.search;
    redirects.push({ from: pathname + parsed.search, to: loc });
    res.writeHead(308, { location: loc, 'cache-control': 'no-store' });
    return res.end();
  }
  let rel = pathname;
  if (rel === '/') rel = '/index.html';
  else if (!path.extname(rel)) {
    if (fs.existsSync(path.resolve(DIST, '.' + rel + '.html'))) rel += '.html';
  }
  const abs = path.resolve(DIST, '.' + rel);
  if (abs !== DIST && !abs.startsWith(DIST + path.sep)) return res.writeHead(403).end();
  fs.stat(abs, (err, st) => {
    if (err || !st.isFile()) return res.writeHead(404).end('404');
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

/* ------------------------------------------------------------------ *
 * 2. 起无头 Chrome + CDP
 * ------------------------------------------------------------------ */
const cdpPort = 9700 + Math.floor(Math.random() * 200);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lx-sw-nav-'));
const chrome = spawn(BROWSER, [
  '--headless=new', '--disable-gpu', '--enable-unsafe-swiftshader',
  '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
  '--disable-extensions', '--disable-sync', '--disable-background-networking',
  '--disable-component-update', '--no-service-autorun', '--disable-default-apps',
  '--disable-dev-shm-usage', '--no-sandbox',
  `--user-data-dir=${userDir}`, `--remote-debugging-port=${cdpPort}`,
  `--window-size=${VW || 1440},${VH || 900}`, 'about:blank',
], { stdio: 'ignore' });

let ws = null;
const stop = () => {
  try { ws?.close(); } catch { /* ignore */ }
  try { chrome.kill('SIGKILL'); } catch { /* ignore */ }
  try { fs.rmSync(userDir, { recursive: true, force: true }); } catch { /* ignore */ }
  try { server.closeAllConnections?.(); } catch { /* ignore */ }
  try { server.close(); } catch { /* ignore */ }
};

const results = [];
let pass = 0;
let fail = 0;
function check(name, cond, detail = '') {
  const ok = !!cond;
  if (ok) pass += 1; else fail += 1;
  results.push({ name, ok, detail: String(detail || '') });
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ` · ${detail}` : ''}`);
}

try {
  let targetWs = null;
  for (let i = 0; i < 100; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${cdpPort}/json/list`)).json();
      const page = list.find((t) => t.type === 'page');
      if (page?.webSocketDebuggerUrl) { targetWs = page.webSocketDebuggerUrl; break; }
    } catch { /* wait */ }
    await sleep(150);
  }
  if (!targetWs) throw new Error('Chrome CDP 未就绪');
  ws = new WebSocket(targetWs);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });

  let id = 0;
  const pending = new Map();
  const send = (method, params = {}, timeout = 20000) => new Promise((resolve) => {
    const n = ++id;
    const timer = setTimeout(() => { pending.delete(n); resolve(undefined); }, timeout);
    pending.set(n, (v) => { clearTimeout(timer); resolve(v); });
    ws.send(JSON.stringify({ id: n, method, params }));
  });

  const reqById = new Map();
  let bucket = { failed: [], failedDocs: [], console: [], uncaught: [] };
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); return; }
    if (m.method === 'Network.requestWillBeSent') {
      reqById.set(m.params.requestId, {
        url: m.params.request.url,
        type: m.params.type || '',
      });
    } else if (m.method === 'Network.loadingFailed') {
      if (/ERR_ABORTED/.test(m.params.errorText || '')) return;
      const info = reqById.get(m.params.requestId) || {};
      const rec = {
        url: info.url || '',
        type: m.params.type || info.type || '',
        error: m.params.errorText || '',
      };
      bucket.failed.push(rec);
      if (rec.type === 'Document') bucket.failedDocs.push(rec);
    } else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') {
      bucket.console.push(m.params.args.map((a) => a.value ?? a.description ?? a.type).join(' '));
    } else if (m.method === 'Runtime.exceptionThrown') {
      const d = m.params.exceptionDetails;
      bucket.uncaught.push(d.exception?.description ?? d.text ?? 'exception');
    }
  };

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Network.enable');
  await send('Log.enable');
  await send('Emulation.setDeviceMetricsOverride', {
    width: VW || 1440,
    height: VH || 900,
    deviceScaleFactor: 1,
    mobile: (VW || 1440) <= 500,
  });

  const evalJs = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r?.exceptionDetails) {
      throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text || 'evaluate failed');
    }
    return r?.result?.value;
  };
  const waitFor = async (expr, timeout = 25000) => {
    const t0 = Date.now();
    while (Date.now() - t0 < timeout) {
      try { if (await evalJs(expr)) return true; } catch { /* navigating */ }
      await sleep(150);
    }
    return false;
  };
  const snap = async (name) => {
    if (!SHOTS) return null;
    const shot = await send('Page.captureScreenshot', { format: 'png' }, 60000);
    if (!shot?.data) return null;
    const file = path.join(SHOTS, name);
    fs.writeFileSync(file, Buffer.from(shot.data, 'base64'));
    return file;
  };
  const resetBucket = () => { bucket = { failed: [], failedDocs: [], console: [], uncaught: [] }; };
  /* R-21 H3：新开一世先到山门全景（?first=1），叩门后才进 scenes 首局页。 */
  const enterFromPano = async () => {
    const pano = await waitFor(
      "document.readyState === 'complete' && location.pathname.includes('panorama') && !!window.__pano && !location.href.startsWith('chrome-error://')",
      25000,
    );
    if (!pano) return false;
    await waitFor("!!window.__pano && window.__pano.spots.some((s) => s.id === 'gate')", 8000);
    await evalJs("(() => { const p = window.__pano; const s = p && p.spots.find((x) => x.id === 'gate'); if (!s) return false; p.observe(s); return true; })()");
    return true;
  };
  const clickStart = async () => {
    const clicked = await evalJs(`(() => {
      const btn = document.getElementById('menu-new');
      if (!btn) return 'no-menu-new';
      btn.click();
      return 'clicked';
    })()`);
    if (clicked !== 'clicked') return clicked;
    await sleep(500);
    const confirmVisible = await evalJs(`(() => {
      const m = document.getElementById('title-confirm');
      if (!m || m.hidden) return false;
      const b = document.getElementById('confirm-new');
      if (!b) return false;
      b.click();
      return true;
    })()`);
    return confirmVisible ? 'clicked+confirm' : 'clicked';
  };
  const sceneState = () => evalJs(`(() => JSON.stringify({
    href: location.href,
    title: document.title,
    readyState: document.readyState,
    sceneReady: !!window.__scene,
    firstRun: !!document.getElementById('first-run'),
    firstRunOn: !!document.getElementById('first-run')?.classList.contains('on'),
    errPage: location.href.startsWith('chrome-error://'),
  }))()`).then((s) => JSON.parse(s || '{}'));

  /* 1. 首访：等 SW ready + controller，再等 3 秒后点「启航」 */
  resetBucket();
  await send('Page.navigate', { url: `${BASE}/?nointro=1` });
  const titleLoaded = await waitFor("document.readyState === 'complete' && !!document.getElementById('menu-new')", 20000);
  const swReady = await waitFor(
    `(async () => {
      if (!('serviceWorker' in navigator)) return false;
      const reg = await navigator.serviceWorker.ready;
      return !!reg.active;
    })()`,
    30000,
  );
  const controlled = await waitFor("!!navigator.serviceWorker.controller", 15000);
  await sleep(3000);
  check('首访标题页加载 + SW ready + controller',
    titleLoaded && swReady && controlled,
    `title=${titleLoaded} ready=${swReady} controller=${controlled}`);
  const click1 = await clickStart();
  const pano1 = await enterFromPano();
  const nav1 = await waitFor(
    "document.readyState === 'complete' && !!window.__scene && location.pathname.includes('scenes') && !location.href.startsWith('chrome-error://')",
    25000,
  );
  await sleep(600);
  const st1 = await sceneState();
  check('首访等 SW ready 3 秒后点「启航」经山门全景进入场景页',
    nav1 && pano1 && st1.sceneReady && !st1.errPage && bucket.failedDocs.length === 0,
    `click=${click1} pano=${pano1} href=${st1.href || '?'} sceneReady=${st1.sceneReady} firstRunOn=${st1.firstRunOn} failedDocs=${bucket.failedDocs.map((f) => `${f.url} ${f.error}`).join(' | ') || '0'}`);
  await snap(`01-first-visit-3s-click-${VIEWPORT}.png`);

  /* 2. 刷新标题页后再点「启航」 */
  resetBucket();
  await send('Page.navigate', { url: `${BASE}/?nointro=1` });
  const title2 = await waitFor("document.readyState === 'complete' && !!document.getElementById('menu-new')", 20000);
  const controlled2 = await waitFor("!!navigator.serviceWorker.controller", 8000);
  await sleep(500);
  const click2 = await clickStart();
  const pano2 = await enterFromPano();
  const nav2 = await waitFor(
    "document.readyState === 'complete' && !!window.__scene && location.pathname.includes('scenes') && !location.href.startsWith('chrome-error://')",
    25000,
  );
  await sleep(600);
  const st2 = await sceneState();
  check('刷新标题页后点「启航」经山门全景进入场景页',
    title2 && controlled2 && pano2 && nav2 && st2.sceneReady && !st2.errPage && bucket.failedDocs.length === 0,
    `title=${title2} controller=${controlled2} click=${click2} pano=${pano2} href=${st2.href || '?'} sceneReady=${st2.sceneReady} failedDocs=${bucket.failedDocs.map((f) => `${f.url} ${f.error}`).join(' | ') || '0'}`);
  await snap(`02-refresh-click-${VIEWPORT}.png`);

  /* 缓存诊断：核心页缓存不应是 redirected 响应 */
  const cacheInfo = await evalJs(`(async () => {
    const out = { keys: [], entries: 0, scenes: null, index: null };
    if (typeof caches === 'undefined') return JSON.stringify(out);
    const keys = await caches.keys();
    out.keys = keys;
    if (keys.length) {
      const c = await caches.open(keys[keys.length - 1]);
      const reqs = await c.keys();
      out.entries = reqs.length;
      const a = await c.match('./scenes.html');
      const b = await c.match('./index.html');
      if (a) out.scenes = { status: a.status, redirected: a.redirected };
      if (b) out.index = { status: b.status, redirected: b.redirected };
    }
    return JSON.stringify(out);
  })()`).then((s) => JSON.parse(s || '{}')).catch(() => ({}));
  check('核心页缓存存在且非 redirected 响应',
    !!cacheInfo.scenes && cacheInfo.scenes.status === 200 && cacheInfo.scenes.redirected === false,
    `cache=${(cacheInfo.keys || []).join(',')} entries=${cacheInfo.entries} scenes=${JSON.stringify(cacheInfo.scenes)} index=${JSON.stringify(cacheInfo.index)}`);

  /* 3. 断网：直进标题页与核心页 */
  offline = true;
  try { server.closeAllConnections?.(); } catch { /* ignore */ }

  resetBucket();
  await send('Page.navigate', { url: `${BASE}/` });
  const offTitle = await waitFor("document.readyState === 'complete' && !!document.getElementById('menu-new') && !location.href.startsWith('chrome-error://')", 15000);
  await sleep(500);
  const offTitleInfo = await evalJs(`JSON.stringify({ href: location.href, title: document.title, menu: !!document.getElementById('menu-new') })`).then((s) => JSON.parse(s || '{}'));
  check('离线直进标题页',
    offTitle && offTitleInfo.menu && bucket.failedDocs.length === 0,
    `href=${offTitleInfo.href || '?'} title=${offTitleInfo.title || '?'} failedDocs=${bucket.failedDocs.map((f) => `${f.url} ${f.error}`).join(' | ') || '0'}`);
  await snap(`03-offline-title-${VIEWPORT}.png`);

  resetBucket();
  await send('Page.navigate', { url: `${BASE}/scenes.html?first=1` });
  const offScenes = await waitFor("document.readyState === 'complete' && !!window.__scene && !location.href.startsWith('chrome-error://')", 25000);
  await sleep(600);
  const offScenesInfo = await sceneState();
  check('离线直进核心页 /scenes.html?first=1',
    offScenes && offScenesInfo.sceneReady && !offScenesInfo.errPage && bucket.failedDocs.length === 0,
    `href=${offScenesInfo.href || '?'} sceneReady=${offScenesInfo.sceneReady} failedDocs=${bucket.failedDocs.map((f) => `${f.url} ${f.error}`).join(' | ') || '0'}`);
  await snap(`04-offline-scenes-${VIEWPORT}.png`);

  resetBucket();
  await send('Page.navigate', { url: `${BASE}/scenes?first=1` });
  const offScenes2 = await waitFor("document.readyState === 'complete' && !!window.__scene && !location.href.startsWith('chrome-error://')", 25000);
  await sleep(400);
  const offScenesInfo2 = await sceneState();
  check('离线直进核心页无后缀 /scenes?first=1',
    offScenes2 && offScenesInfo2.sceneReady && !offScenesInfo2.errPage && bucket.failedDocs.length === 0,
    `href=${offScenesInfo2.href || '?'} sceneReady=${offScenesInfo2.sceneReady} failedDocs=${bucket.failedDocs.map((f) => `${f.url} ${f.error}`).join(' | ') || '0'}`);

  /* 其余受影响入口（离线直进同样不能 ERR_FAILED） */
  for (const [name, p, expr] of [
    ['后山秘境', '/shijing.html?from=index', "document.title.includes('后山') || !!window.__shijing"],
    ['云游·风回原', '/petal3d.html?from=index', "document.title.includes('风回原') || !!document.getElementById('game')"],
    ['旧云游入口跳风回原', '/yujian.html?from=index', "document.title.includes('风回原') || !!document.getElementById('game')"],
    ['剑狱', '/dungeon.html?from=index', "document.title.includes('剑狱')"],
  ]) {
    resetBucket();
    await send('Page.navigate', { url: `${BASE}${p}` });
    const ok = await waitFor(`document.readyState === 'complete' && !location.href.startsWith('chrome-error://') && (${expr})`, 20000);
    await sleep(400);
    const info = await evalJs(`JSON.stringify({ href: location.href, title: document.title })`).then((s) => JSON.parse(s || '{}'));
    check(`离线直进${name} ${p}`, ok && bucket.failedDocs.length === 0,
      `href=${info.href || '?'} title=${info.title || '?'} failedDocs=${bucket.failedDocs.map((f) => `${f.url} ${f.error}`).join(' | ') || '0'}`);
  }
} catch (err) {
  check('用例执行完成', false, err?.stack || String(err));
} finally {
  stop();
}

console.log(`\nSW 导航回归：${pass} PASS / ${fail} FAIL（308 重定向 ${redirects.length} 次 · 视口 ${VIEWPORT}）`);
const payload = {
  generatedAt: new Date().toISOString(),
  dist: DIST,
  viewport: VIEWPORT,
  redirects: redirects.slice(0, 20),
  redirectCount: redirects.length,
  pass,
  fail,
  results,
};
if (JSON_OUT) {
  fs.mkdirSync(path.dirname(path.resolve(JSON_OUT)), { recursive: true });
  fs.writeFileSync(JSON_OUT, JSON.stringify(payload, null, 2) + '\n');
}
process.exit(fail ? 1 : 0);
