import { spawn } from 'node:child_process';
import fs from 'node:fs';
const PORT = Number(process.argv[2] || 9337);
const BASE = 'http://127.0.0.1:5299';
const OUT = process.argv[3] || '/workspace/evidence/sw-offline-visual-k19v.json';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

class CDP {
  constructor(ws) {
    this.ws = ws; this.id = 0; this.pending = new Map(); this.handlers = [];
    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id); this.pending.delete(msg.id);
        if (msg.error) reject(new Error(JSON.stringify(msg.error))); else resolve(msg.result);
      } else if (msg.method) { for (const h of this.handlers) h(msg); }
    });
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => { this.pending.set(id, { resolve, reject }); this.ws.send(JSON.stringify({ id, method, params })); });
  }
  on(fn) { this.handlers.push(fn); }
}

const server = spawn('node', ['/workspace/tools/static-server.mjs', '/workspace/repo/dist', '5299'], { stdio: 'ignore' });
await sleep(800);

const t = await (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' })).json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.addEventListener('open', res); ws.addEventListener('error', rej); });
const cdp = new CDP(ws);
const events = { consoleErrors: [], exceptions: [], failed: [] };
const reqUrls = new Map();
let loadWaiters = [];
cdp.on((msg) => {
  if (msg.method === 'Page.loadEventFired') { const w = loadWaiters; loadWaiters = []; w.forEach((r) => r()); }
  if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') events.consoleErrors.push(msg.params.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 300));
  if (msg.method === 'Runtime.exceptionThrown') events.exceptions.push((msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text || '').slice(0, 300));
  if (msg.method === 'Network.requestWillBeSent') reqUrls.set(msg.params.requestId, msg.params.request.url.replace(BASE, ''));
  if (msg.method === 'Network.loadingFailed') events.failed.push({ url: reqUrls.get(msg.params.requestId) || '?', error: msg.params.errorText, canceled: msg.params.canceled });
});
const waitLoad = (ms = 15000) => Promise.race([new Promise((r) => loadWaiters.push(r)), sleep(ms)]);
const ev = async (expr, awaitPromise = false) => {
  const r = await cdp.send('Runtime.evaluate', { expression: expr, awaitPromise, returnByValue: true });
  return r.result?.value;
};
const clearEvents = () => { events.consoleErrors = []; events.exceptions = []; events.failed = []; };
const snap = () => JSON.parse(JSON.stringify(events));
await cdp.send('Page.enable'); await cdp.send('Runtime.enable'); await cdp.send('Network.enable');
await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });

await cdp.send('Page.navigate', { url: BASE + '/index.html' });
await waitLoad(); await sleep(3500);
await ev(`(async () => { const r = await navigator.serviceWorker.ready; return r.active && r.active.state; })()`, true);
const pr = waitLoad(10000); await cdp.send('Page.reload'); await pr; await sleep(2500);

const cacheInfo = await ev(`(async () => {
  const names = await caches.keys();
  const out = {};
  for (const n of names) {
    const c = await caches.open(n);
    const keys = await c.keys();
    out[n] = keys.map(k => k.url.replace(location.origin, ''));
  }
  return out;
})()`, true);

server.kill('SIGKILL');
await sleep(600);
let serverDead = false;
try { await fetch(BASE + '/index.html'); } catch { serverDead = true; }

// offline index
clearEvents();
const p2 = waitLoad(10000); await cdp.send('Page.reload'); await p2; await sleep(2500);
const offlineIndex = {
  title: await ev('document.title'),
  events: snap(),
  visual: await ev(`(() => {
    const img = document.querySelector('#title-bg img');
    const host = document.getElementById('title-bg');
    return {
      hasHost: !!host,
      hasImg: !!img,
      readyClass: !!(img && img.classList.contains('ready')),
      complete: img ? img.complete : false,
      naturalWidth: img ? img.naturalWidth : 0,
      naturalHeight: img ? img.naturalHeight : 0,
      currentSrc: img ? img.currentSrc.replace(location.origin, '') : null,
      opacity: img ? getComputedStyle(img).opacity : null,
    };
  })()`),
};

// offline shijing
clearEvents();
await cdp.send('Page.addScriptToEvaluateOnNewDocument', {
  source: `window.__k19vShot = null; const __t = setInterval(() => {
    const o = document.getElementById('opening');
    if (o) {
      const bg = getComputedStyle(o).backgroundImage || '';
      if (bg && bg !== 'none' && bg.includes('realm-v3-960')) {
        window.__k19vShot = { bg: bg.slice(0, 300), bgHasRealm: true, at: Date.now() };
        clearInterval(__t);
      }
    }
  }, 20);`,
});
const p3 = waitLoad(10000); await cdp.send('Page.navigate', { url: BASE + '/shijing.html' }); await p3; await sleep(500);
const offlineShijing = {
  title: await ev('document.title'),
  events: snap(),
  visual: await ev(`(() => {
    const shot = window.__k19vShot;
    return { sawOpeningWithRealm: !!(shot && shot.bgHasRealm), bg: shot ? shot.bg : null };
  })()`),
};

// offline yujian
clearEvents();
const p4 = waitLoad(10000); await cdp.send('Page.navigate', { url: BASE + '/yujian.html' }); await p4; await sleep(2500);
const offlineYujian = {
  title: await ev('document.title'),
  events: snap(),
  visual: await ev(`(() => {
    const img = document.getElementById('cg-img');
    const canvas = document.querySelector('canvas');
    return {
      hasImg: !!img,
      complete: img ? img.complete : false,
      naturalWidth: img ? img.naturalWidth : 0,
      naturalHeight: img ? img.naturalHeight : 0,
      currentSrc: img ? img.currentSrc.replace(location.origin, '') : null,
      display: img ? getComputedStyle(img).display : null,
      hasCanvas: !!canvas,
      canvasSize: canvas ? [canvas.width, canvas.height] : null,
    };
  })()`),
};

const out = { serverDead, cacheInfo, offlineIndex, offlineShijing, offlineYujian };
fs.writeFileSync(OUT, JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));
ws.close();
