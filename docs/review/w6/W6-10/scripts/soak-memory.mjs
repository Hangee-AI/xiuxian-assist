/**
 * W6-10 continuous-play memory soak (2D main game loop; headless Chrome + CDP).
 * Cycles event card / bio / archive / codex / mind / achievements / decade card and samples JS heap.
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';

const DIST = '/workspace/dist';
const argv = process.argv.slice(2);
const argValue = (flag, def = '') => {
  const i = argv.indexOf(flag);
  return i >= 0 ? argv[i + 1] : def;
};
const DURATION = Math.max(30, Number(argValue('--duration', '600')) || 600);
const SAMPLE_MS = Math.max(5000, Number(argValue('--sample', '30000')) || 30000);
const OUT = argValue('--out', '/tmp/w6-10/results/soak.json');
const BROWSER = '/opt/google/chrome/chrome';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json', '.bin': 'application/octet-stream',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.svg': 'image/svg+xml', '.wasm': 'application/wasm',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.mp3': 'audio/mpeg',
  '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8',
};
const server = http.createServer((req, res) => {
  let rel = decodeURIComponent((req.url || '/').split('?')[0]);
  if (rel === '/' || rel.endsWith('/')) rel += 'index.html';
  const abs = path.resolve(DIST, '.' + rel);
  if (abs !== DIST && !abs.startsWith(DIST + path.sep)) return res.writeHead(403).end();
  fs.stat(abs, (err, st) => {
    if (err || !st.isFile()) return res.writeHead(404).end();
    res.writeHead(200, {
      'content-type': MIME[path.extname(abs).toLowerCase()] || 'application/octet-stream',
      'content-length': st.size, 'cache-control': 'no-store',
    });
    fs.createReadStream(abs).pipe(res);
  });
});
const port = await new Promise((r) => server.listen(0, '127.0.0.1', () => r(server.address().port)));
const BASE = `http://127.0.0.1:${port}`;

const cdpPort = 9600 + Math.floor(Math.random() * 2000);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lx-soak-'));
const chrome = spawn(BROWSER, [
  '--headless=new', '--disable-gpu', '--enable-unsafe-swiftshader',
  '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
  '--disable-extensions', '--disable-sync', '--disable-background-networking',
  '--disable-component-update', '--no-service-autorun', '--disable-default-apps',
  '--disable-dev-shm-usage', '--no-sandbox', '--mute-audio',
  `--user-data-dir=${userDir}`, `--remote-debugging-port=${cdpPort}`,
  '--window-size=1440,900', 'about:blank',
], { stdio: 'ignore' });

const cleanup = () => {
  try { chrome.kill('SIGKILL'); } catch {}
  try { fs.rmSync(userDir, { recursive: true, force: true }); } catch {}
};

try {
  let targetWs = null;
  for (let i = 0; i < 120; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${cdpPort}/json/list`)).json();
      const page = list.find((t) => t.type === 'page');
      if (page?.webSocketDebuggerUrl) { targetWs = page.webSocketDebuggerUrl; break; }
    } catch {}
    await sleep(150);
  }
  if (!targetWs) throw new Error('Chrome CDP 未就绪');
  const ws = new WebSocket(targetWs);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0;
  const pending = new Map();
  const send = (method, params = {}, timeout = 20000) => new Promise((resolve) => {
    const n = ++id;
    const timer = setTimeout(() => { pending.delete(n); resolve(undefined); }, timeout);
    pending.set(n, (v) => { clearTimeout(timer); resolve(v); });
    ws.send(JSON.stringify({ id: n, method, params }));
  });
  const errors = [];
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); return; }
    if (m.method === 'Runtime.exceptionThrown') {
      if (errors.length < 20) errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text || 'exception');
    }
  };
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Network.enable');
  await send('HeapProfiler.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: `${BASE}/scenes.html?scene=map` });
  const deadline = Date.now() + 30000;
  let ready = false;
  while (Date.now() < deadline) {
    const r = await send('Runtime.evaluate', { expression: `!!window.__scene`, returnByValue: true }, 5000);
    if (r?.result?.value === true) { ready = true; break; }
    await sleep(100);
  }
  if (!ready) throw new Error('scenes 未就绪');
  await send('Runtime.evaluate', {
    expression: `(() => { const s = document.querySelector('#fate-pick [data-fp-skip]'); if (s) s.click(); document.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); try { window.__scene.close(); } catch {} return true; })()`,
    returnByValue: true,
  }, 10000);
  await sleep(800);

  const sampleExpr = `(async () => {
    const perfMem = performance.memory ? performance.memory.usedJSHeapSize : null;
    const nodes = document.querySelectorAll('*').length;
    const panel = document.getElementById('panel-root')?.classList.contains('open') || false;
    return JSON.stringify({ t: Date.now(), perfMem, nodes, panel });
  })()`;
  const actionExpr = `(() => {
    const steps = [
      () => window.__scene.card({ kicker: '连续循环 · 事件卡', title: '炉边那碗药', body: '炉火将熄，药香还温。陈执事把碗推到你面前，没说话。', opts: [{ t: '收下', fx: () => window.__scene.close() }] }),
      () => { window.__scene.close(); window.__scene.open('bio', 'self'); },
      () => { window.__scene.close(); window.__scene.open('archive'); },
      () => { window.__scene.close(); window.__scene.open('codex'); },
      () => { window.__scene.close(); window.__scene.open('mind'); },
      () => { window.__scene.close(); window.__scene.open('achievements'); },
      () => { window.__scene.close(); window.__scene.open('ledger'); },
      () => { window.__scene.close(); window.__scene.open('sect'); },
    ];
    const i = (window.__soakStep = ((window.__soakStep || 0) + 1) % steps.length);
    try { steps[i](); return i; } catch (e) { return String(e); }
  })()`;

  const samples = [];
  const start = Date.now();
  let stepCount = 0;
  let lastSample = 0;
  // initial sample
  const takeSample = async () => {
    const h = await send('Runtime.getHeapUsage');
    const s = await send('Runtime.evaluate', { expression: sampleExpr, awaitPromise: true, returnByValue: true }, 10000);
    let info = {};
    try { info = JSON.parse(s?.result?.value || '{}'); } catch {}
    samples.push({
      elapsedSec: Math.round((Date.now() - start) / 1000),
      usedJSHeapSize: h?.usedSize ?? null,
      totalJSHeapSize: h?.totalSize ?? null,
      embedderHeapUsedSize: h?.embedderHeapUsedSize ?? null,
      backingStorageSize: h?.backingStorageSize ?? null,
      perfMemUsedJSHeapSize: info.perfMem ?? null,
      domNodes: info.nodes ?? null,
      panelOpen: info.panel ?? null,
      stepCount,
    });
    fs.writeFileSync(OUT, JSON.stringify({ startedAt: new Date(start).toISOString(), durationSec: DURATION, samples, errors, finished: false }, null, 2));
  };
  await takeSample();
  lastSample = Date.now();
  while (Date.now() - start < DURATION * 1000) {
    const a = await send('Runtime.evaluate', { expression: actionExpr, returnByValue: true }, 10000);
    if (typeof a?.result?.value === 'number') stepCount++;
    await sleep(2000);
    if (Date.now() - lastSample >= SAMPLE_MS) {
      await takeSample();
      lastSample = Date.now();
    }
  }
  await send('Runtime.evaluate', { expression: `(() => { try { window.__scene.close(); } catch {} return true; })()`, returnByValue: true }, 10000);
  await send('HeapProfiler.collectGarbage');
  await sleep(300);
  await send('HeapProfiler.collectGarbage');
  await sleep(300);
  await takeSample();
  const h = await send('Runtime.getHeapUsage');
  const out = {
    startedAt: new Date(start).toISOString(), durationSec: DURATION, finished: true,
    method: 'headless Chrome --disable-gpu --enable-unsafe-swiftshader; 1440x900; scenes.html map; cycles event card/bio/archive/codex/mind/achievements/ledger/sect every ~2s; samples every 30s without forced GC except final',
    finalAfterGC: { usedJSHeapSize: h?.usedSize ?? null, totalJSHeapSize: h?.totalSize ?? null, embedderHeapUsedSize: h?.embedderHeapUsedSize ?? null, backingStorageSize: h?.backingStorageSize ?? null },
    samples, errors,
  };
  fs.writeFileSync(OUT, JSON.stringify(out, null, 2));
  console.log(JSON.stringify({ finished: true, samples: samples.length, first: samples[0], last: samples[samples.length - 1], finalAfterGC: out.finalAfterGC, errors: errors.slice(0, 5) }, null, 2));
  ws.close();
} finally {
  cleanup();
  server.close();
}
