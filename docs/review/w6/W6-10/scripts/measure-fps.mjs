/**
 * W6-10 independent FPS sampling (headless Chrome + CDP, software rendering in this env).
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
const OUT = argValue('--out', '/tmp/w6-10/results/fps.json');
const ONLY = argValue('--targets', '');
const VIEWPORTS = (argValue('--viewports', '1440x900,1920x1080') || '').split(',').map((s) => {
  const [w, h] = s.split('x').map(Number);
  return { w, h, label: `${w}x${h}` };
}).filter((v) => v.w && v.h);
const DUR_2D = Number(argValue('--dur2d', '5000')) || 5000;
const DUR_3D = Number(argValue('--dur3d', '10000')) || 10000;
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

const skipPrelude = `(() => {
  const s = document.querySelector('#fate-pick [data-fp-skip]'); if (s) s.click();
  document.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
  try { window.__scene.close(); } catch {}
  return true;
})()`;

const TARGETS = {
  event_card: {
    path: '/scenes.html?scene=map', wait: `!!window.__scene`, setup: `${skipPrelude}; (() => { try { window.__scene.card({ kicker: '事件卡 · FPS 抽样', title: '炉边那碗药', body: '炉火将熄，药香还温。陈执事把碗推到你面前，没说话。', opts: [{ t: '收下', fx: () => window.__scene.close() }] }); } catch (e) { return String(e); } return 'card'; })()`,
    after: `!!document.querySelector('.lx-card, .ev-card, #ev-card')`, dur: DUR_2D, moveKey: null,
  },
  character_panel: {
    path: '/scenes.html?scene=map', wait: `!!window.__scene`, setup: `${skipPrelude}; (() => { try { window.__scene.open('bio', 'self'); } catch (e) { return String(e); } return 'bio'; })()`,
    after: `!!document.getElementById('panel-root')?.classList.contains('open')`, dur: DUR_2D, moveKey: null,
  },
  yujian_flight: {
    path: '/yujian.html', wait: `!!(window.__yujian && window.__yujian.ready)`,
    setup: `(() => { try { window.__yujian.teleport('gate'); } catch {} return 'gate'; })()`,
    after: `true`, dur: DUR_3D, moveKey: 'KeyW',
  },
  shijing_move: {
    path: '/shijing.html', wait: `!!(window.__shijing && window.__shijing.state && window.__shijing.state().started)`,
    setup: `(() => { return window.__shijing.scene(); })()`,
    after: `true`, dur: DUR_3D, moveKey: 'KeyW',
  },
  battle_play: {
    path: '/dungeon.html?test=1', wait: `!!window.__lxTest`,
    setup: `(() => { try { window.__lxTest.startSword(); } catch (e) { return String(e); } return 'started'; })()`,
    after: `!!(window.__lxTest && window.__lxTest.mode === 'play')`,
    post: `(() => { try { return JSON.stringify(window.__lxTest.stageShot(0, 'group', 0)); } catch (e) { return String(e); } })()`,
    dur: DUR_2D, moveKey: 'KeyJ',
  },
};
const targetKeys = ONLY ? ONLY.split(',').map((s) => s.trim()).filter((k) => TARGETS[k]) : Object.keys(TARGETS);

async function runOnce(target, vp) {
  const def = TARGETS[target];
  const cdpPort = 9600 + Math.floor(Math.random() * 2000);
  const userDir = fs.mkdtempSync(path.join(os.tmpdir(), `lx-fps-${target}-`));
  const chrome = spawn(BROWSER, [
    '--headless=new', '--disable-gpu', '--enable-unsafe-swiftshader',
    '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
    '--disable-extensions', '--disable-sync', '--disable-background-networking',
    '--disable-component-update', '--no-service-autorun', '--disable-default-apps',
    '--disable-dev-shm-usage', '--no-sandbox', '--mute-audio',
    `--user-data-dir=${userDir}`, `--remote-debugging-port=${cdpPort}`,
    `--window-size=${vp.w},${vp.h}`, 'about:blank',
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
    const send = (method, params = {}, timeout = 30000) => new Promise((resolve) => {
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
        if (errors.length < 5) errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text || 'exception');
      }
    };
    await send('Page.enable');
    await send('Runtime.enable');
    await send('Network.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: vp.w, height: vp.h, deviceScaleFactor: 1, mobile: false });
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
    if (ready && def.post) {
      await sleep(500);
      await send('Runtime.evaluate', { expression: def.post, returnByValue: true }, 10000);
    }
    await sleep(target === 'event_card' || target === 'character_panel' ? 800 : 1500);
    if (def.moveKey) {
      await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'w', code: def.moveKey, windowsVirtualKeyCode: 87, nativeVirtualKeyCode: 87 });
    }
    const fpsExpr = `new Promise((resolve) => {
      let frames = 0; const start = performance.now(); let last = start; let maxGap = 0;
      function tick(t) {
        frames++;
        const gap = t - last; if (gap > maxGap) maxGap = gap; last = t;
        const elapsed = t - start;
        if (elapsed >= ${def.dur}) {
          resolve(JSON.stringify({ frames, elapsedMs: Math.round(elapsed), fps: +(frames * 1000 / elapsed).toFixed(2), maxGapMs: Math.round(maxGap), rafTs: Math.round(t) }));
        } else requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    })`;
    const fpsRes = await send('Runtime.evaluate', { expression: fpsExpr, awaitPromise: true, returnByValue: true }, def.dur + 45000);
    if (def.moveKey) {
      await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'w', code: def.moveKey, windowsVirtualKeyCode: 87, nativeVirtualKeyCode: 87 });
    }
    let raf = {};
    try { raf = JSON.parse(fpsRes?.result?.value || '{}'); } catch {}
    const infoRes = await send('Runtime.evaluate', {
      expression: `(() => {
        const out = { href: location.href, domNodes: document.querySelectorAll('*').length };
        try {
          const c = document.createElement('canvas');
          const gl = c.getContext('webgl2') || c.getContext('webgl');
          if (gl) {
            const ext = gl.getExtension('WEBGL_debug_renderer_info');
            out.webglRenderer = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
            out.webglVendor = ext ? gl.getParameter(ext.UNMASKED_VENDOR_WEBGL) : gl.getParameter(gl.VENDOR);
          }
        } catch {}
        try { if (window.__yujian) out.yujian = { fps: window.__yujian.fps, state: window.__yujian.state }; } catch {}
        try { if (window.__shijing) out.shijing = { scene: window.__shijing.scene, state: window.__shijing.state() }; } catch {}
        try { if (window.__lxTest) out.battle = window.__lxTest.state(); } catch {}
        try { if (window.__scene) out.scene = { panel: document.getElementById('panel-root')?.classList.contains('open'), card: !!document.querySelector('.lx-card, .ev-card, #ev-card') }; } catch {}
        return JSON.stringify(out);
      })()`,
      returnByValue: true,
    }, 10000);
    let info = {};
    try { info = JSON.parse(infoRes?.result?.value || '{}'); } catch {}
    return { target, viewport: vp.label, ok: ready, raf, info, setup, errors };
  } finally {
    cleanup();
  }
}

const results = {};
for (const vp of VIEWPORTS) {
  results[vp.label] = {};
  for (const target of targetKeys) {
    const r = await runOnce(target, vp);
    results[vp.label][target] = r;
    console.error(`  ${vp.label} ${target}: ok=${r.ok} fps=${r.raf.fps ?? 'n/a'} frames=${r.raf.frames ?? 0} errors=${r.errors.length}`);
  }
}
server.close();
const out = {
  generatedAt: new Date().toISOString(),
  browser: BROWSER,
  runsPerCell: 1,
  method: 'headless Chrome --disable-gpu --enable-unsafe-swiftshader; rAF frame count over duration in real page (1440x900 & 1920x1080)',
  durations: { '2d': DUR_2D, '3d': DUR_3D },
  results,
};
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));
