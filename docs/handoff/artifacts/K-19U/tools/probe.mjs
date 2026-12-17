import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const PORT = Number(process.argv[2] || 9222);
const BASE = process.argv[3] || 'http://127.0.0.1:5299';
const OUT = process.argv[4] || '/workspace/out/k19u/probe-results.json';
const PAGES = (process.argv[5] || 'index.html,灵墟.html,scenes.html,shijing.html,yujian.html,dungeon.html,panorama.html,petal2d.html,abyss.html,backhill.html,secret-realm.html,viewer.html,walk.html,model.html,jindeng.html,petal3d.html').split(',');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function cdpHttp(p) {
  const r = await fetch(`http://127.0.0.1:${PORT}${p}`);
  return await r.json();
}

class CDP {
  constructor(ws) {
    this.ws = ws; this.id = 0; this.pending = new Map(); this.handlers = [];
    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id); this.pending.delete(msg.id);
        if (msg.error) reject(new Error(JSON.stringify(msg.error))); else resolve(msg.result);
      } else if (msg.method) {
        for (const h of this.handlers) h(msg);
      }
    });
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  on(fn) { this.handlers.push(fn); }
}

async function openPage(pageName, opts = {}) {
  const url = BASE + '/' + encodeURIComponent(pageName).replace(/%2F/g, '/');
  const t = await (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' })).json();
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.addEventListener('open', res); ws.addEventListener('error', rej); });
  const cdp = new CDP(ws);
  const rec = {
    page: pageName, url,
    consoleErrors: [], exceptions: [], logErrors: [], httpErrors: [], failedRequests: [],
    mainStatus: null, loadMs: null, fcpMs: null, dclMs: null, result: null, eval: null,
  };
  let loaded = false; let loadResolve = null;
  const loadPromise = new Promise((r) => { loadResolve = r; });
  cdp.on((msg) => {
    if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
      rec.consoleErrors.push(msg.params.args.map((a) => a.value ?? a.description ?? a.type).join(' ').slice(0, 500));
    } else if (msg.method === 'Runtime.exceptionThrown') {
      const d = msg.params.exceptionDetails;
      rec.exceptions.push((d.exception?.description || d.text || '').slice(0, 500));
    } else if (msg.method === 'Log.entryAdded' && msg.params.entry.level === 'error') {
      rec.logErrors.push(`${msg.params.entry.text}${msg.params.entry.url ? ' @ ' + msg.params.entry.url : ''}`.slice(0, 400));
    } else if (msg.method === 'Network.responseReceived') {
      const r = msg.params.response;
      if (r.url.startsWith(BASE)) {
        if (msg.params.type === 'Document') rec.mainStatus = r.status;
        if (r.status >= 400) rec.httpErrors.push({ status: r.status, url: r.url.replace(BASE, ''), type: msg.params.type });
      }
    } else if (msg.method === 'Network.loadingFailed') {
      rec.failedRequests.push({ url: msg.params.requestId, error: msg.params.errorText, canceled: msg.params.canceled });
    } else if (msg.method === 'Page.loadEventFired') {
      loaded = true; rec.loadMs = Date.now() - start;
      if (loadResolve) loadResolve();
    }
  });
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  await cdp.send('Network.enable');
  await cdp.send('Log.enable');
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: opts.width || 1440, height: opts.height || 900, deviceScaleFactor: 1, mobile: false });
  const start = Date.now();
  try { await cdp.send('Page.navigate', { url }); } catch (e) { rec.navError = e.message; }
  await Promise.race([loadPromise, sleep(opts.loadTimeout || 20000)]);
  await sleep(opts.settle || 2500);
  try {
    const ev = await cdp.send('Runtime.evaluate', {
      expression: `(() => {
        const nav = performance.getEntriesByType('navigation')[0];
        const paints = performance.getEntriesByType('paint').map(p => ({ name: p.name, startTime: Math.round(p.startTime * 10) / 10 }));
        const fcp = paints.find(p => p.name === 'first-contentful-paint');
        return {
          title: document.title, readyState: document.readyState, href: location.href,
          paints, fcp: fcp ? fcp.startTime : null,
          nav: nav ? { domInteractive: Math.round(nav.domInteractive), dcl: Math.round(nav.domContentLoadedEventEnd), load: Math.round(nav.loadEventEnd), duration: Math.round(nav.duration), responseStart: Math.round(nav.responseStart), transferSize: nav.transferSize } : null,
          bodyText: ((document.body && document.body.innerText) || '').replace(/\\s+/g, ' ').slice(0, 180),
          hasCanvas: !!document.querySelector('canvas'),
          scripts: [...document.scripts].map(s => s.src).filter(Boolean).map(s => s.replace(location.origin, '')),
          styles: [...document.querySelectorAll('link[rel=stylesheet]')].map(l => l.href).map(s => s.replace(location.origin, '')),
          brokenImgs: [...document.images].filter(i => !i.complete || !i.naturalWidth).map(i => (i.currentSrc || i.src).replace(location.origin, '')).slice(0, 20),
        };
      })()`,
      returnByValue: true,
    });
    rec.eval = ev.result?.value || null;
    rec.result = {
      title: rec.eval?.title, fcpMs: rec.eval?.fcp, dclMs: rec.eval?.nav?.dcl, loadMs: rec.eval?.nav?.load,
      domInteractiveMs: rec.eval?.nav?.domInteractive, hasCanvas: rec.eval?.hasCanvas,
      bodyText: rec.eval?.bodyText, brokenImgs: rec.eval?.brokenImgs,
    };
  } catch (e) { rec.evalError = e.message; }
  rec.wallMs = Date.now() - start;
  try {
    await cdp.send('Runtime.evaluate', { expression: `(async () => { try { const rs = await navigator.serviceWorker.getRegistrations(); await Promise.all(rs.map(r => r.unregister())); } catch (e) {} try { const ks = await caches.keys(); await Promise.all(ks.map(k => caches.delete(k))); } catch (e) {} try { localStorage.clear(); } catch (e) {} })()`, awaitPromise: true });
  } catch {}
  // dedupe
  rec.consoleErrors = [...new Set(rec.consoleErrors)].slice(0, 30);
  rec.exceptions = [...new Set(rec.exceptions)].slice(0, 30);
  rec.logErrors = [...new Set(rec.logErrors)].slice(0, 30);
  const seen = new Set();
  rec.httpErrors = rec.httpErrors.filter((e) => { const k = e.status + ' ' + e.url; if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 80);
  try { ws.close(); } catch {}
  try { await fetch(`http://127.0.0.1:${PORT}/json/close/${t.id}`); } catch {}
  return rec;
}

const results = [];
for (const p of PAGES) {
  const r = await openPage(p);
  results.push(r);
  console.log(`[${p}] status=${r.mainStatus} fcp=${r.result?.fcpMs ?? '-'} load=${r.result?.loadMs ?? '-'} errs=${r.consoleErrors.length}/${r.exceptions.length} http4xx=${r.httpErrors.length} brokenImgs=${r.result?.brokenImgs?.length ?? '-'} title=${JSON.stringify(r.result?.title || '')}`);
}
fs.writeFileSync(OUT, JSON.stringify(results, null, 2));
console.log('WROTE ' + OUT);
