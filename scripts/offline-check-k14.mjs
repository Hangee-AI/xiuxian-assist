/**
 * 灵墟 · 断网入口探针（K-14 / K-16 回归用）
 * ------------------------------------------------------------
 * 流程：在线首访 → 等服务安装完成 → 服务端真断网（socket destroy）
 *      → 依次打开 标题 / 后山秘境(backhill) / 五景归档(shijing?raw=1) / scenes，
 *        记录标题、console error、未捕获异常、失败请求与关键视觉是否落位。
 *
 * 用法：node scripts/offline-check-k14.mjs [--dist <dir>] [--json]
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
const BROWSER = argValue('--browser') || process.env.LX_BROWSER || process.env.CHROME_PATH
  || '/opt/google/chrome/chrome';
const AS_JSON = argv.includes('--json');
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
const server = http.createServer((req, res) => {
  if (offline) { try { req.socket.destroy(); } catch { /* ignore */ } return; }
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

const cdpPort = 9900 + Math.floor(Math.random() * 200);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lx-offline-k14-'));
const chrome = spawn(BROWSER, [
  '--headless=new', '--disable-gpu', '--enable-unsafe-swiftshader',
  '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
  '--disable-extensions', '--disable-sync', '--disable-background-networking',
  '--disable-component-update', '--no-service-autorun', '--disable-default-apps',
  '--disable-dev-shm-usage', '--no-sandbox',
  `--user-data-dir=${userDir}`, `--remote-debugging-port=${cdpPort}`,
  '--window-size=1440,900', 'about:blank',
], { stdio: 'ignore' });

let ws = null;
const stop = () => {
  try { ws?.close(); } catch { /* ignore */ }
  try { chrome.kill('SIGKILL'); } catch { /* ignore */ }
  try { fs.rmSync(userDir, { recursive: true, force: true }); } catch { /* ignore */ }
  try { server.closeAllConnections?.(); } catch { /* ignore */ }
  try { server.close(); } catch { /* ignore */ }
};

let send = null;
const errors = [];
let bucket = { console: [], uncaught: [], failed: [], status: [] };
const results = {};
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
  send = (method, params = {}, timeout = 20000) => new Promise((resolve) => {
    const n = ++id;
    const timer = setTimeout(() => { pending.delete(n); resolve(undefined); }, timeout);
    pending.set(n, (v) => { clearTimeout(timer); resolve(v); });
    ws.send(JSON.stringify({ id: n, method, params }));
  });
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); return; }
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') {
      bucket.console.push(m.params.args.map((a) => a.value ?? a.description ?? a.type).join(' '));
    } else if (m.method === 'Runtime.exceptionThrown') {
      const d = m.params.exceptionDetails;
      bucket.uncaught.push(d.exception?.description ?? d.text ?? 'exception');
    } else if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') {
      bucket.console.push(`[log] ${m.params.entry.text}`);
    } else if (m.method === 'Network.loadingFailed') {
      // 主动取消的探针流不算失败
      if (!/ERR_ABORTED/.test(m.params.errorText || '')) {
        bucket.failed.push({ id: m.params.requestId, error: m.params.errorText });
      }
    } else if (m.method === 'Network.requestWillBeSent') {
      bucket.status.push({ id: m.params.requestId, url: m.params.request.url });
    }
  };
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Log.enable');
  await send('Network.enable');

  const evalJs = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r?.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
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

  /* 1. 在线首访，安装 SW */
  await send('Page.navigate', { url: `${BASE}/` });
  await waitFor("document.readyState === 'complete'", 20000);
  const swReady = await waitFor("!!navigator.serviceWorker && navigator.serviceWorker.ready.then(() => true).catch(() => false)", 25000);
  await sleep(1200);
  if (!(await evalJs("!!navigator.serviceWorker.controller"))) {
    await send('Page.navigate', { url: `${BASE}/` });
    await waitFor("document.readyState === 'complete'", 20000);
    await sleep(500);
  }
  const cacheInfo = await evalJs(`(async () => {
    const keys = await caches.keys();
    const out = { keys, entries: 0, hasPages: {}, hasKeyImage: false };
    if (keys.length) {
      const c = await caches.open(keys[0]);
      const reqs = await c.keys();
      out.entries = reqs.length;
      const urls = reqs.map((r) => new URL(r.url).pathname);
      for (const p of ['/index.html', '/scenes.html', '/shijing.html', '/dungeon.html', '/backhill.html']) {
        out.hasPages[p] = urls.includes(p);
      }
      out.hasKeyImage = urls.some((u) => /keyart-v3-a-1600\.webp$/.test(u));
    }
    out.controller = !!navigator.serviceWorker.controller;
    return JSON.stringify(out);
  })()`).then((s) => JSON.parse(s || '{}'));

  /* 2. 真断网 */
  offline = true;
  try { server.closeAllConnections?.(); } catch { /* ignore */ }

  /* 3. 逐页离线打开 */
  const pages = [
    ['title', '/', "!!document.getElementById('menu-new')", `(() => {
      const img = document.querySelector('.title-bg picture img');
      return JSON.stringify({
        title: document.title,
        menu: !!document.getElementById('menu-new'),
        art: img ? { complete: img.complete, w: img.naturalWidth, h: img.naturalHeight } : null,
      });
    })()`],
    ['backhill', '/backhill.html?from=lingxu2d', "!!(window.__backhill && window.__backhill.ready)", `(() => JSON.stringify({
      title: document.title,
      ready: !!(window.__backhill && window.__backhill.ready),
      canvas: !!document.querySelector('canvas'),
    }))()`],
    ['shijing', '/shijing.html?raw=1', "!!window.__shijing", `(() => JSON.stringify({
      title: document.title,
      ready: !!window.__shijing,
      canvas: !!document.querySelector('canvas'),
    }))()`],
    ['scenes', '/scenes.html', "!!window.__scene", `(() => JSON.stringify({
      title: document.title,
      ready: !!window.__scene,
    }))()`],
  ];
  for (const [name, p, readyExpr, detailExpr] of pages) {
    bucket = { console: [], uncaught: [], failed: [], status: [] };
    await send('Page.navigate', { url: `${BASE}${p}` });
    const ok = await waitFor(readyExpr, name === 'title' ? 12000 : 25000);
    await sleep(2000); // 给延迟探针/懒图暴露时间
    let detail = {};
    try { detail = JSON.parse((await evalJs(detailExpr)) || '{}'); } catch { /* ignore */ }
    const urlById = new Map(bucket.status.map((r) => [r.id, r.url]));
    const failedUrls = bucket.failed.map((f) => {
      const u = urlById.get(f.id) || '';
      return u.replace(BASE, '') || f.error;
    });
    results[name] = {
      ok,
      ...detail,
      consoleErrors: bucket.console.length,
      uncaught: bucket.uncaught.length,
      failedRequests: bucket.failed.length,
      failedUrls: failedUrls.slice(0, 30),
      errorSamples: [...bucket.console, ...bucket.uncaught].slice(0, 5),
    };
  }
  results._sw = { ready: swReady, ...cacheInfo };
  results._offline = offline;
} finally {
  stop();
}

if (AS_JSON) {
  console.log(JSON.stringify({ generatedAt: new Date().toISOString(), dist: DIST, results }, null, 2));
} else {
  console.log('\n断网三入口探针（SW ' + (results._sw?.keys?.[0] || '—') + ' · 缓存 ' + (results._sw?.entries ?? '?') + ' 条 · controller=' + results._sw?.controller + '）');
  for (const k of ['title', 'backhill', 'shijing', 'scenes']) {
    const v = results[k];
    if (!v) continue;
    console.log(`${k.padEnd(8)} ok=${v.ok} title="${v.title || ''}" console=${v.consoleErrors} uncaught=${v.uncaught} failed=${v.failedRequests} ${v.failedUrls?.length ? '(' + v.failedUrls.slice(0, 3).join(', ') + ')' : ''}`);
  }
}
