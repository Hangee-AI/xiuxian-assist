/**
 * W6-10 independent memory probe (headless Chrome + CDP, real Chromium engine).
 * Measures JS heap (Runtime.getHeapUsage after forced GC) on title/map/yujian/shijing/battle.
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';

const root = '/workspace';
const DIST = path.join(root, 'dist');
const argv = process.argv.slice(2);
const argValue = (flag, def = '') => {
  const i = argv.indexOf(flag);
  return i >= 0 ? argv[i + 1] : def;
};
const RUNS = Math.max(1, Number(argValue('--runs', '3')) || 3);
const ONLY = argValue('--targets', '');
const OUT = argValue('--out', '/tmp/w6-10/results/memory.json');
const SHOTS = argValue('--shots', '/tmp/w6-10/results/shots');
const BROWSER = '/opt/google/chrome/chrome';
const BASE_ARG = argValue('--base', '');
const WIDTH = Number(argValue('--width', '1440')) || 1440;
const HEIGHT = Number(argValue('--height', '900')) || 900;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(SHOTS, { recursive: true });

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

const server = BASE_ARG ? null : http.createServer((req, res) => {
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
const port = server ? await new Promise((r) => server.listen(0, '127.0.0.1', () => r(server.address().port))) : 0;
const BASE = BASE_ARG ? BASE_ARG.replace(/\/$/, '') : `http://127.0.0.1:${port}`;

const TARGETS = {
  title: { path: '/', wait: `!!document.getElementById('menu-new') && document.getElementById('menu-continue')?.disabled === true` },
  map: {
    path: '/scenes.html?scene=map', wait: `!!window.__scene`,
    setup: `(() => { try { window.__scene.go('map'); } catch {} const s = document.querySelector('#fate-pick [data-fp-skip]'); if (s) s.click(); document.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); return true; })()`,
    after: `(() => { const f = document.getElementById('fate-pick'); return !f || f.hidden; })()`,
    post: `(() => { try { window.__scene.close(); } catch {} return true; })()`,
  },
  yujian: { path: '/yujian.html', wait: `!!(window.__yujian && window.__yujian.ready)` },
  shijing: { path: '/shijing.html', wait: `!!(window.__shijing && window.__shijing.state && window.__shijing.state().started)` },
  battle: {
    path: '/dungeon.html?test=1', wait: `!!window.__lxTest`,
    setup: `(() => { try { window.__lxTest.startSword(); } catch (e) { return String(e); } return 'started'; })()`,
    after: `!!(window.__lxTest && window.__lxTest.mode === 'play')`,
    postAfter: `(() => { try { return JSON.stringify(window.__lxTest.stageShot(0, 'group', 0)); } catch (e) { return String(e); } })()`,
  },
  duel: {
    path: '/scenes.html?scene=map', wait: `!!window.__scene`,
    setup: `(() => { const s = document.querySelector('#fate-pick [data-fp-skip]'); if (s) s.click(); document.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); try { window.__scene.close(); } catch {} try { window.__scene.cardDuel({ key: 'sect_mate', title: '斗法 · 内存抽样', trigger: 'sect_mate' }); } catch (e) { return String(e); } return 'opened'; })()`,
    after: `!!document.querySelector('#card-duel.on')`,
  },
};
const keys = ONLY ? ONLY.split(',').map((s) => s.trim()).filter((k) => TARGETS[k]) : Object.keys(TARGETS);

async function measureOnce(target, index) {
  const def = TARGETS[target];
  const cdpPort = 9600 + Math.floor(Math.random() * 2000);
  const userDir = fs.mkdtempSync(path.join(os.tmpdir(), `lx-mem-${target}-${index}-`));
  const chrome = spawn(BROWSER, [
    '--headless=new', '--disable-gpu', '--enable-unsafe-swiftshader',
    '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
    '--disable-extensions', '--disable-sync', '--disable-background-networking',
    '--disable-component-update', '--no-service-autorun', '--disable-default-apps',
    '--disable-dev-shm-usage', '--no-sandbox', '--mute-audio',
    `--user-data-dir=${userDir}`, `--remote-debugging-port=${cdpPort}`,
    `--window-size=${WIDTH},${HEIGHT}`, 'about:blank',
  ], { stdio: 'ignore' });
  let ws = null;
  const cleanup = () => {
    try { ws?.close(); } catch {}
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
    const errors = [];
    const failedReqs = [];
    ws.onmessage = (ev) => {
      const m = JSON.parse(ev.data);
      if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); return; }
      if (m.method === 'Runtime.exceptionThrown') {
        if (errors.length < 10) errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text || 'exception');
      } else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') {
        if (errors.length < 10) errors.push('console.error: ' + (m.params.args || []).map((a) => a.value || a.description || '').join(' ').slice(0, 200));
      } else if (m.method === 'Network.responseReceived' && m.params.response.status >= 400) {
        if (failedReqs.length < 10) failedReqs.push(`${m.params.response.status} ${m.params.response.url}`);
      }
    };
    await send('Page.enable');
    await send('Runtime.enable');
    await send('Network.enable');
    await send('Performance.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: WIDTH, height: HEIGHT, deviceScaleFactor: 1, mobile: false });
    const navStart = Date.now();
    await send('Page.navigate', { url: `${BASE}${def.path}` });
    let ready = false;
    const deadline = Date.now() + 45000;
    while (Date.now() < deadline) {
      const r = await send('Runtime.evaluate', { expression: `(() => { try { return !!(${def.wait}); } catch { return false; } })()`, returnByValue: true }, 5000);
      if (r?.result?.value === true) { ready = true; break; }
      await sleep(100);
    }
    let setup = '';
    if (ready && def.setup) {
      const r = await send('Runtime.evaluate', { expression: def.setup, returnByValue: true }, 10000);
      setup = r?.result?.value;
    }
    if (ready && def.after) {
      const ad = Date.now() + 30000;
      while (Date.now() < ad) {
        const r = await send('Runtime.evaluate', { expression: `(() => { try { return !!(${def.after}); } catch { return false; } })()`, returnByValue: true }, 5000);
        if (r?.result?.value === true) break;
        await sleep(150);
      }
    }
    if (ready && def.postAfter) {
      await sleep(400);
      const r = await send('Runtime.evaluate', { expression: def.postAfter, returnByValue: true }, 10000);
      setup = `${setup || ''}; postAfter=${r?.result?.value ?? ''}`;
    }
    if (ready && def.post) {
      await sleep(600);
      await send('Runtime.evaluate', { expression: def.post, returnByValue: true }, 10000);
    }
    // Let the page settle (3D init / panels / first render)
    await sleep(target === 'title' ? 1500 : 3000);
    // Force GC twice for a stable live-heap reading
    await send('HeapProfiler.enable');
    await send('HeapProfiler.collectGarbage');
    await sleep(250);
    await send('HeapProfiler.collectGarbage');
    await sleep(250);
    const heap = await send('Runtime.getHeapUsage');
    const perf = await send('Performance.getMetrics');
    const metrics = Object.fromEntries((perf?.metrics || []).map((m) => [m.name, m.value]));
    const infoRes = await send('Runtime.evaluate', {
      expression: `(() => {
        const mem = performance.memory || null;
        const out = {
          href: location.href,
          domNodes: document.querySelectorAll('*').length,
          bodyClass: document.body ? document.body.className : '',
          perfMemory: mem ? { usedJSHeapSize: mem.usedJSHeapSize, totalJSHeapSize: mem.totalJSHeapSize } : null,
        };
        try { if (window.__scene) out.scene = { panelOpen: document.getElementById('panel-root')?.classList.contains('open'), spots: document.querySelectorAll('#spots .spot').length }; } catch {}
        try { if (window.__yujian) out.yujian = { ready: window.__yujian.ready, state: window.__yujian.state, fps: window.__yujian.fps }; } catch {}
        try { if (window.__shijing) { const s = window.__shijing.state(); out.shijing = { scene: s.scene, ready: s.ready, quality: s.quality, render: s.render, player: s.player }; } } catch {}
        try { if (window.__lxTest) out.battle = window.__lxTest.state(); } catch {}
        try { if (document.querySelector('#card-duel.on')) out.duelOpen = true; } catch {}
        return JSON.stringify(out);
      })()`,
      returnByValue: true,
    }, 10000);
    let info = {};
    try { info = JSON.parse(infoRes?.result?.value || '{}'); } catch {}
    const shot = await send('Page.captureScreenshot', { format: 'png' }, 15000);
    if (shot?.data) fs.writeFileSync(path.join(SHOTS, `${target}-${index}.png`), Buffer.from(shot.data, 'base64'));
    return {
      target, ok: ready, wallMs: Date.now() - navStart,
      usedJSHeapSize: heap?.usedSize ?? null,
      totalJSHeapSize: heap?.totalSize ?? null,
      embedderHeapUsedSize: heap?.embedderHeapUsedSize ?? null,
      backingStorageSize: heap?.backingStorageSize ?? null,
      metricsJSHeapUsedSize: metrics.JSHeapUsedSize ?? null,
      metricsJSHeapTotalSize: metrics.JSHeapTotalSize ?? null,
      info, setup, errors, failedReqs,
    };
  } finally {
    cleanup();
  }
}

const results = {};
for (const target of keys) {
  const runs = [];
  for (let i = 0; i < RUNS; i++) {
    const r = await measureOnce(target, i);
    runs.push(r);
    console.error(`  ${target} run ${i + 1}/${RUNS}: ok=${r.ok} heap=${r.usedJSHeapSize} B (${(r.usedJSHeapSize / 1048576).toFixed(2)} MiB) errors=${r.errors.length}`);
  }
  const okRuns = runs.filter((r) => r.ok);
  const vals = okRuns.map((r) => r.usedJSHeapSize).filter((v) => typeof v === 'number').sort((a, b) => a - b);
  const med = vals.length ? (vals.length % 2 ? vals[Math.floor(vals.length / 2)] : Math.round((vals[vals.length / 2 - 1] + vals[vals.length / 2]) / 2)) : null;
  results[target] = {
    runs: runs.length, ok: okRuns.length,
    usedJSHeapBytes: { median: med, min: vals[0] ?? null, max: vals[vals.length - 1] ?? null, raw: okRuns.map((r) => r.usedJSHeapSize) },
    totalJSHeapBytes: { raw: okRuns.map((r) => r.totalJSHeapSize) },
    metricsJSHeapUsedSize: { raw: okRuns.map((r) => r.metricsJSHeapUsedSize) },
    raw: runs,
  };
}
try { server?.close(); } catch {}
const out = {
  generatedAt: new Date().toISOString(),
  browser: BROWSER,
  base: BASE_ARG ? 'online' : 'local dist',
  viewport: `${WIDTH}x${HEIGHT}`,
  runsPerTarget: RUNS,
  method: 'CDP Runtime.getHeapUsage after 2x HeapProfiler.collectGarbage; fresh profile per run; headless Chrome with --disable-gpu --enable-unsafe-swiftshader',
  results,
};
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(out, null, 2));
console.log(JSON.stringify({
  generatedAt: out.generatedAt, viewport: out.viewport, runsPerTarget: RUNS,
  summary: Object.fromEntries(Object.entries(results).map(([k, v]) => [k, {
    ok: v.ok, runs: v.runs, medianBytes: v.usedJSHeapBytes.median,
    medianMiB: v.usedJSHeapBytes.median != null ? +(v.usedJSHeapBytes.median / 1048576).toFixed(2) : null,
    minBytes: v.usedJSHeapBytes.min, maxBytes: v.usedJSHeapBytes.max,
    sampleInfo: v.raw.find((r) => r.ok)?.info || null,
    sampleErrors: [...new Set(v.raw.flatMap((r) => r.errors))].slice(0, 5),
    sampleFailedReqs: [...new Set(v.raw.flatMap((r) => r.failedReqs))].slice(0, 8),
  }])),
}, null, 2));
