/**
 * 灵墟 · K-14 首屏冷启可交互耗时实测
 * ------------------------------------------------------------
 * 本地静态服务（no-store）+ 无头 Chrome + 每次全新 profile + Cache disabled，
 * 用页面内 performance.now() 记录「导航开始 → 入口真正可交互」的耗时。
 *
 * 用法：
 *   node scripts/perf-k14.mjs                 # 默认目标各跑 5 次取中位
 *   node scripts/perf-k14.mjs --runs 3 --json
 *   node scripts/perf-k14.mjs --base http://127.0.0.1:4173
 *   node scripts/perf-k14.mjs --targets title,scenes
 *
 * 说明：无头 Chrome 走 SwiftShader 软渲染，3D 入口（yujian / shijing）的耗时
 * 是保守下限；标题 / 2D 主体主要受脚本解析与网络影响，与真机趋势一致。
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../..');
const argv = process.argv.slice(2);
const argValue = (flag, def = '') => {
  const i = argv.indexOf(flag);
  return i >= 0 ? argv[i + 1] : def;
};
const DIST = path.resolve(argValue('--dist', '') || path.join(root, 'dist'));
const RUNS = Math.max(1, Number(argValue('--runs', '5')) || 5);
const AS_JSON = argv.includes('--json');
const REMOTE_BASE = argValue('--base') || process.env.QA_BASE || '';
const BROWSER = argValue('--browser') || process.env.LX_BROWSER || process.env.CHROME_PATH
  || '/opt/google/chrome/chrome';
const VW = Math.max(240, Number(argValue('--width', '1440')) || 1440);
const VH = Math.max(240, Number(argValue('--height', '900')) || 900);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.bin': 'application/octet-stream',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.wasm': 'application/wasm',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mp3': 'audio/mpeg',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

let server = null;
let BASE = REMOTE_BASE.replace(/\/$/, '');
if (!BASE) {
  server = http.createServer((req, res) => {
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
  BASE = `http://127.0.0.1:${port}`;
}

const TARGETS = {
  title: { path: '/', waitFor: `!!document.getElementById('menu-new') && document.getElementById('menu-continue')?.disabled === true` },
  scenes: { path: '/scenes.html', waitFor: `!!window.__scene` },
  yujian: { path: '/yujian.html', waitFor: `!!window.__yujian` },
  yujianFrame: { path: '/yujian.html', waitFor: `!!(window.__yujian && window.__yujian.loadMs > 0)` },
  shijing: { path: '/shijing.html', waitFor: `!!window.__shijing` },
};
const targetKeys = (argValue('--targets', Object.keys(TARGETS).join(',')) || '')
  .split(',').map((s) => s.trim()).filter((k) => TARGETS[k]);

const median = (arr) => {
  const a = [...arr].sort((x, y) => x - y);
  if (!a.length) return 0;
  const m = Math.floor(a.length / 2);
  return a.length % 2 ? a[m] : Math.round((a[m - 1] + a[m]) / 2);
};
const round = (n, digits = 0) => {
  const p = 10 ** digits;
  return Math.round((Number(n) || 0) * p) / p;
};

/* ------------------------------------------------------------------ *
 * 单次冷启测量：每次新 profile + 新浏览器进程，Cache disabled
 * ------------------------------------------------------------------ */
async function measureOnce(target, index) {
  const def = TARGETS[target];
  const cdpPort = 9600 + Math.floor(Math.random() * 2000);
  const userDir = fs.mkdtempSync(path.join(os.tmpdir(), `lx-k14-${target}-${index}-`));
  const chrome = spawn(BROWSER, [
    '--headless=new', '--disable-gpu', '--enable-unsafe-swiftshader',
    '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
    '--disable-extensions', '--disable-sync', '--disable-background-networking',
    '--disable-component-update', '--no-service-autorun', '--disable-default-apps',
    '--disable-dev-shm-usage', '--no-sandbox',
    `--user-data-dir=${userDir}`, `--remote-debugging-port=${cdpPort}`,
    `--window-size=${VW},${VH}`, 'about:blank',
  ], { stdio: 'ignore' });

  let ws = null;
  const cleanup = () => {
    try { ws?.close(); } catch { /* ignore */ }
    try { chrome.kill('SIGKILL'); } catch { /* ignore */ }
    try { fs.rmSync(userDir, { recursive: true, force: true }); } catch { /* ignore */ }
  };
  try {
    let targetWs = null;
    for (let i = 0; i < 100; i++) {
      try {
        const list = await (await fetch(`http://127.0.0.1:${cdpPort}/json/list`)).json();
        const page = list.find((t) => t.type === 'page');
        if (page?.webSocketDebuggerUrl) { targetWs = page.webSocketDebuggerUrl; break; }
      } catch { /* 等 Chrome */ }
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
    const stats = { requests: 0, bytes: 0, failed: 0, errors: [], resources: [], byReq: new Map() };
    ws.onmessage = (ev) => {
      const m = JSON.parse(ev.data);
      if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); return; }
      if (m.method === 'Network.responseReceived') {
        stats.requests += 1;
        stats.byReq.set(m.params.requestId, { url: m.params.response.url, status: m.params.response.status, bytes: 0 });
        if (m.params.response.status >= 400) {
          stats.failed += 1;
          if (stats.errors.length < 5) stats.errors.push(`${m.params.response.status} ${m.params.response.url}`);
        }
      } else if (m.method === 'Network.loadingFinished') {
        stats.bytes += m.params.encodedDataLength || 0;
        const rec = stats.byReq.get(m.params.requestId);
        if (rec) rec.bytes = m.params.encodedDataLength || 0;
      } else if (m.method === 'Runtime.exceptionThrown') {
        if (stats.errors.length < 5) {
          stats.errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text || 'exception');
        }
      }
    };

    await send('Emulation.setDeviceMetricsOverride', {
      width: VW, height: VH, deviceScaleFactor: 1, mobile: false,
    });
    await send('Page.enable');
    await send('Runtime.enable');
    await send('Network.enable');
    await send('Network.setCacheDisabled', { cacheDisabled: true });
    await send('Network.clearBrowserCache');
    await send('Page.addScriptToEvaluateOnNewDocument', {
      source: `(() => {
        const target = ${JSON.stringify(target)};
        const stopAfterReady = target === 'yujianFrame';
        window.__k14 = { ready: false, at: 0 };
        if (stopAfterReady) {
          const origRAF = window.requestAnimationFrame.bind(window);
          window.__k14StopRAF = false;
          window.requestAnimationFrame = (cb) => origRAF((t) => {
            if (window.__k14StopRAF) return;
            return cb(t);
          });
          // 精确捕获 yujian 首帧完成：debug.loadMs 在第一次 rAF 的 frame(t) 渲染完后写入
          let yj = null;
          try {
            Object.defineProperty(window, '__yujian', {
              configurable: true,
              get() { return yj; },
              set(v) {
                yj = v;
                if (!v || typeof v !== 'object') return;
                let lm = v.loadMs || 0;
                try {
                  Object.defineProperty(v, 'loadMs', {
                    configurable: true,
                    get() { return lm; },
                    set(x) {
                      lm = x;
                      if (!window.__k14.ready && Number(x) > 0) {
                        window.__k14.ready = true;
                        window.__k14.at = performance.now();
                        window.__k14StopRAF = true;
                      }
                    },
                  });
                } catch (e) { /* ignore */ }
              },
            });
          } catch (e) { /* ignore */ }
        } else {
          const cond = () => { try { return !!(${def.waitFor}); } catch { return false; } };
          const mark = () => {
            if (window.__k14.ready) return true;
            if (cond()) {
              window.__k14.ready = true;
              window.__k14.at = performance.now();
              return true;
            }
            return false;
          };
          const loop = () => {
            if (mark()) return;
            if (document.readyState === 'loading') requestAnimationFrame(loop);
            else setTimeout(loop, 5);
          };
          requestAnimationFrame(loop);
          setTimeout(loop, 0);
        }
      })();`,
    });

    const url = `${BASE}${def.path}`;
    const navStart = Date.now();
    if (process.env.G3_DEBUG) console.error(`[dbg ${target}] navigate`, url);
    await send('Page.navigate', { url });
    let ready = false;
    const deadline = Date.now() + 45000;
    while (Date.now() < deadline) {
      const r = await send('Runtime.evaluate', {
        expression: process.env.G3_DEBUG
          ? `JSON.stringify({...(window.__k14||{}), url:location.href, rs:document.readyState, mn:!!document.getElementById('menu-new'), mc:document.getElementById('menu-continue')?.disabled})`
          : `JSON.stringify(window.__k14 || null)`,
        returnByValue: true,
      }, 5000);
      try {
        const v = JSON.parse(r?.result?.value || 'null');
        if (process.env.G3_DEBUG && Date.now() - navStart < 40000 && Math.round((Date.now() - navStart) / 1000) % 5 === 0 && !ready) {
          console.error(`[dbg ${target}] t=${Date.now() - navStart}ms v=${JSON.stringify(v)}`);
        }
        if (v?.ready) { ready = true; break; }
      } catch { /* 跳转中 */ }
      await sleep(50);
    }
    await sleep(120);
    const detail = await send('Runtime.evaluate', {
      expression: `(() => {
        const nav = performance.getEntriesByType('navigation')[0] || {};
        const fcp = performance.getEntriesByType('paint').find((p) => p.name === 'first-contentful-paint');
        const k = window.__k14 || {};
        return JSON.stringify({
          interactive: k.ready ? Math.round(k.at) : Math.round(performance.now()),
          fcp: Math.round(fcp?.startTime || 0),
          dcl: Math.round(nav.domContentLoadedEventEnd || 0),
          load: Math.round(nav.loadEventEnd || 0),
          ready: !!k.ready,
          yujianBuildMs: window.__yujian?.buildMs ?? null,
          yujianLoadMs: window.__yujian?.loadMs ?? null,
        });
      })()`,
      returnByValue: true,
    }, 5000);
    let metrics = {};
    try { metrics = JSON.parse(detail?.result?.value || '{}'); } catch { /* ignore */ }
    return {
      target,
      ok: ready && metrics.ready !== false,
      wallMs: Date.now() - navStart,
      interactive: metrics.interactive || 0,
      fcp: metrics.fcp || 0,
      dcl: metrics.dcl || 0,
      load: metrics.load || 0,
      yujianBuildMs: metrics.yujianBuildMs ?? null,
      yujianLoadMs: metrics.yujianLoadMs ?? null,
      requests: stats.requests,
      bytes: stats.bytes,
      failed: stats.failed,
      errors: stats.errors,
      resources: [...stats.byReq.values()].map((r) => ({ url: r.url.replace(BASE, ''), status: r.status, bytes: r.bytes })),
    };
  } finally {
    cleanup();
  }
}

const results = {};
for (const target of targetKeys) {
  const runs = [];
  for (let i = 0; i < RUNS; i++) {
    const r = await measureOnce(target, i);
    runs.push(r);
    if (!AS_JSON) {
      console.error(`  ${target} run ${i + 1}/${RUNS}: interactive=${r.interactive}ms fcp=${r.fcp}ms dcl=${r.dcl}ms req=${r.requests} ${(r.bytes / 1024).toFixed(0)}KB${r.ok ? '' : ' [FAIL]'}`);
    }
  }
  const okRuns = runs.filter((r) => r.ok);
  const pick = (key) => okRuns.map((r) => r[key]);
  results[target] = {
    runs: runs.length,
    ok: okRuns.length,
    interactive: { median: median(pick('interactive')), min: Math.min(...pick('interactive')), max: Math.max(...pick('interactive')), raw: pick('interactive') },
    fcp: { median: median(pick('fcp')), raw: pick('fcp') },
    dcl: { median: median(pick('dcl')), raw: pick('dcl') },
    load: { median: median(pick('load')), raw: pick('load') },
    yujianBuildMs: { median: median(pick('yujianBuildMs')), raw: pick('yujianBuildMs') },
    yujianLoadMs: { median: median(pick('yujianLoadMs')), raw: pick('yujianLoadMs') },
    requests: { median: median(pick('requests')), raw: pick('requests') },
    bytes: { median: median(pick('bytes')), raw: pick('bytes') },
    failed: runs.reduce((a, r) => a + r.failed, 0),
    errors: [...new Set(runs.flatMap((r) => r.errors))].slice(0, 8),
    lastResources: runs[0]?.resources || [],
  };
}

try { server?.close(); } catch { /* ignore */ }

if (AS_JSON) {
  console.log(JSON.stringify({
    generatedAt: new Date().toISOString(),
    base: REMOTE_BASE ? REMOTE_BASE : 'local dist http server (no-store)',
    browser: BROWSER,
    viewport: `${VW}x${VH}`,
    cache: 'disabled (fresh profile per run)',
    runsPerTarget: RUNS,
    results,
  }, null, 2));
} else {
  console.log('\nK-14 冷启可交互（无头 Chrome · 1440×900 · Cache disabled · 每次全新 profile）');
  console.log('目标      中位(ms)   FCP(ms)   DCL(ms)   Load(ms)   请求数   传输量(KB)  失败');
  for (const [k, v] of Object.entries(results)) {
    console.log(
      `${k.padEnd(8)}  ${String(v.interactive.median).padStart(7)}  ${String(v.fcp.median).padStart(7)}  ${String(v.dcl.median).padStart(7)}  ${String(v.load.median).padStart(8)}  ${String(v.requests.median).padStart(6)}  ${(v.bytes.median / 1024).toFixed(1).padStart(10)}  ${String(v.failed).padStart(4)}`
    );
  }
  console.log(`\n复跑：node scripts/perf-k14.mjs --runs ${RUNS}   （或 --json 输出原始数据）`);
}
