import { spawn } from 'node:child_process';
import fs from 'node:fs';
const PORT = Number(process.argv[2] || 9335);
const BASE = 'http://127.0.0.1:5299';
const OUT = process.argv[3] || '/workspace/out/k19u/sw-results2.json';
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

const server = spawn('node', ['/workspace/out/k19u/static-server.mjs', '/workspace/repo/repo-tmp/dist', '5299'], { stdio: 'ignore' });
await sleep(800);

const t = await (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' })).json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.addEventListener('open', res); ws.addEventListener('error', rej); });
const cdp = new CDP(ws);
const events = { consoleErrors: [], logErrors: [], exceptions: [], httpErrors: [], failed: [] };
const reqUrls = new Map();
let loadWaiters = [];
cdp.on((msg) => {
  if (msg.method === 'Page.loadEventFired') { const w = loadWaiters; loadWaiters = []; w.forEach((r) => r()); }
  if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') events.consoleErrors.push(msg.params.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 300));
  if (msg.method === 'Runtime.exceptionThrown') events.exceptions.push((msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text || '').slice(0, 300));
  if (msg.method === 'Log.entryAdded' && msg.params.entry.level === 'error') events.logErrors.push(msg.params.entry.text.slice(0, 200));
  if (msg.method === 'Network.responseReceived' && msg.params.response.url.startsWith(BASE) && msg.params.response.status >= 400) events.httpErrors.push({ status: msg.params.response.status, url: msg.params.response.url.replace(BASE, '') });
  if (msg.method === 'Network.requestWillBeSent') reqUrls.set(msg.params.requestId, msg.params.request.url.replace(BASE, ''));
  if (msg.method === 'Network.loadingFailed') events.failed.push({ url: reqUrls.get(msg.params.requestId) || '?', error: msg.params.errorText, canceled: msg.params.canceled });
});
const waitLoad = (ms = 15000) => Promise.race([new Promise((r) => loadWaiters.push(r)), sleep(ms)]);
const ev = async (expr, awaitPromise = false) => {
  const r = await cdp.send('Runtime.evaluate', { expression: expr, awaitPromise, returnByValue: true });
  return r.result?.value;
};
const clearEvents = () => { events.consoleErrors = []; events.logErrors = []; events.exceptions = []; events.httpErrors = []; events.failed = []; };
const snap = () => JSON.parse(JSON.stringify(events));
await cdp.send('Page.enable'); await cdp.send('Runtime.enable'); await cdp.send('Network.enable'); await cdp.send('Log.enable');
await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });

await cdp.send('Page.navigate', { url: BASE + '/index.html' });
await waitLoad(); await sleep(3500);
const swInfo = await ev(`(async () => {
  const supported = 'serviceWorker' in navigator;
  let reg = null, ready = null;
  if (supported) {
    reg = await navigator.serviceWorker.getRegistration();
    ready = await Promise.race([navigator.serviceWorker.ready.then(r => r.active ? r.active.state : 'no-active'), new Promise(r => setTimeout(() => r('timeout'), 8000))]);
  }
  const names = await caches.keys();
  const cached = {};
  for (const n of names) { const c = await caches.open(n); cached[n] = (await c.keys()).map(r => r.url.replace(location.origin, '')); }
  return { supported, controller: !!navigator.serviceWorker.controller, scope: reg?.scope || null, active: reg?.active?.state || null, ready, cacheNames: names, cached };
})()`, true);
const out = { swInfo, eventsOnline: snap() };

// online reload (controlled) -> runtime cache warmed
clearEvents();
const pr = waitLoad(10000); await cdp.send('Page.reload'); await pr; await sleep(2500);
out.swInfoAfterOnlineReload = await ev(`(async () => { const names = await caches.keys(); const cached = {}; for (const n of names) { const c = await caches.open(n); cached[n] = (await c.keys()).map(r => r.url.replace(location.origin, '')); } return cached; })()`, true);
out.reloadOnlineEvents = snap();

// kill server = true offline
server.kill('SIGKILL');
await sleep(600);
let serverDead = false;
try { await fetch(BASE + '/index.html'); } catch { serverDead = true; }
out.serverDead = serverDead;

// reload offline
clearEvents();
const p2 = waitLoad(10000); await cdp.send('Page.reload'); await p2; await sleep(2000);
out.offlineReload = { title: await ev('document.title'), readyState: await ev('document.readyState'), bodyText: await ev(`((document.body && document.body.innerText) || '').replace(/\\s+/g,' ').slice(0,160)`), hasMainScript: await ev(`!!document.querySelector('script[src*="index-"]')`), controller: await ev(`!!navigator.serviceWorker.controller`), events: snap() };

// offline navigate scenes.html (precached)
clearEvents();
const p3 = waitLoad(10000); await cdp.send('Page.navigate', { url: BASE + '/scenes.html' }); await p3; await sleep(1500);
out.offlineScenes = { title: await ev('document.title'), readyState: await ev('document.readyState'), bodyText: await ev(`((document.body && document.body.innerText) || '').replace(/\\s+/g,' ').slice(0,120)`), events: snap() };

// offline navigate shijing.html (not precached)
clearEvents();
const p4 = waitLoad(10000); await cdp.send('Page.navigate', { url: BASE + '/shijing.html' }); await p4; await sleep(1500);
out.offlineShijing = { title: await ev('document.title'), readyState: await ev('document.readyState'), bodyText: await ev(`((document.body && document.body.innerText) || '').replace(/\\s+/g,' ').slice(0,120)`), events: snap() };

// offline navigate yujian.html (not precached)
clearEvents();
const p5 = waitLoad(10000); await cdp.send('Page.navigate', { url: BASE + '/yujian.html' }); await p5; await sleep(1500);
out.offlineYujian = { title: await ev('document.title'), readyState: await ev('document.readyState'), bodyText: await ev(`((document.body && document.body.innerText) || '').replace(/\\s+/g,' ').slice(0,120)`), events: snap() };

fs.writeFileSync(OUT, JSON.stringify(out, null, 2));
console.log(JSON.stringify({ swInfo: out.swInfo, swInfoAfterOnlineReload: out.swInfoAfterOnlineReload, serverDead: out.serverDead, offlineReloadTitle: out.offlineReload.title, offlineReloadBody: out.offlineReload.bodyText.slice(0, 80), offlineScenesTitle: out.offlineScenes.title, offlineShijingTitle: out.offlineShijing.title, offlineYujianTitle: out.offlineYujian.title }, null, 1));
ws.close();
