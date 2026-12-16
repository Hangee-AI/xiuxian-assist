#!/usr/bin/env node
/* A-19F2 · 390×844 触控 <44px 复测（只读；Chrome CDP，零外部依赖）
 * 与 A-19F 的 scan44 同口径：button, a, [role=button], input, select, textarea；
 * display!=none && visibility!=hidden && opacity!=0 且 rect > 0；宽<44 或 高<44 记一处。
 * 用法：node deliver/A-19F2/evidence/scan44-cdp.mjs [--out=deliver/A-19F2/evidence/scan44-after.json]
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

const ROOT = path.resolve(process.cwd());
const OUT = (process.argv.find((a) => a.startsWith('--out=')) || '--out=deliver/A-19F2/evidence/scan44-after.json').split('=')[1];
const PORT = 5410;
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2' };

const server = http.createServer((req, res) => {
  try {
    const url = new URL(req.url, 'http://x');
    let p = decodeURIComponent(url.pathname);
    if (p === '/') p = '/index.html';
    if (p === '/scenes.html') {
      let html = fs.readFileSync(path.join(ROOT, 'scenes.html'), 'utf8');
      html = html.replace('./scenes.js?v=20261124', './src/scenes.js');
      html = html.replace('</head>', '  <link rel="stylesheet" href="./src/scenes-mobile-fix.css" />\n</head>');
      res.writeHead(200, { 'Content-Type': MIME['.html'] });
      res.end(html);
      return;
    }
    const fp = path.join(ROOT, p.replace(/^\/+/, ''));
    if (!fp.startsWith(ROOT) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
      res.writeHead(404); res.end('not found'); return;
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(fp)] || 'application/octet-stream' });
    fs.createReadStream(fp).pipe(res);
  } catch (e) { res.writeHead(500); res.end(String(e)); }
});

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await new Promise((r) => server.listen(PORT, '127.0.0.1', r));

const userDir = `/tmp/a19f2-chrome-${Date.now()}`;
const CHROME = fs.existsSync('/opt/google/chrome/chrome') ? '/opt/google/chrome/chrome' : 'chromium';
const chrome = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage',
  `--remote-debugging-port=9223`, `--user-data-dir=${userDir}`, '--window-size=390,844', 'about:blank',
], { stdio: 'ignore' });

let wsUrl = '';
for (let i = 0; i < 40; i++) {
  await sleep(250);
  try {
    const r = await fetch('http://127.0.0.1:9223/json/list');
    const list = await r.json();
    const page = list.find((x) => x.type === 'page');
    if (page && page.webSocketDebuggerUrl) { wsUrl = page.webSocketDebuggerUrl; break; }
  } catch { /* wait */ }
}
if (!wsUrl) { console.error('Chrome CDP not ready'); chrome.kill(); server.close(); process.exit(1); }

const ws = new WebSocket(wsUrl);
await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
let msgId = 0;
const pending = new Map();
const events = [];
ws.onmessage = (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) {
    const { resolve, reject } = pending.get(m.id); pending.delete(m.id);
    if (m.error) reject(new Error(m.error.message)); else resolve(m.result);
  } else if (m.method) events.push(m);
};
function send(method, params = {}) {
  const id = ++msgId;
  return new Promise((resolve, reject) => { pending.set(id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params })); });
}
async function evalJS(expression) {
  const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.text || 'eval error');
  return r.result && r.result.value;
}

await send('Page.enable');
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });

const SCAN = `(() => {
  const els = [...document.querySelectorAll('button, a, [role=button], input, select, textarea')];
  const small = [];
  let total = 0;
  for (const el of els) {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) continue;
    if (el.disabled) { /* 仍计：可见即算 */ }
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) continue;
    total += 1;
    if (r.width < 44 || r.height < 44) {
      small.push({ tag: el.tagName.toLowerCase(), id: el.id || '', cls: el.className || '', text: (el.textContent || '').trim().slice(0, 24), w: Math.round(r.width), h: Math.round(r.height), x: Math.round(r.x), y: Math.round(r.y) });
    }
  }
  return { total, smallCount: small.length, small };
})()`;

const results = [];
async function scan(state, url, prep, extraExpr) {
  events.length = 0;
  await send('Page.navigate', { url });
  await sleep(1800);
  if (prep) { try { await evalJS(prep); await sleep(600); } catch (e) { /* ignore */ } }
  let data = { total: 0, smallCount: 0, small: [] };
  try { data = await evalJS(SCAN); } catch { /* ignore */ }
  let extra = null;
  if (extraExpr) { try { extra = await evalJS(extraExpr); } catch { /* ignore */ } }
  const errors = events.filter((e) => e.method === 'Runtime.exceptionThrown').length;
  const entry = { state, url, ...data, ...(extra ? { extra } : {}), errors, errorMsgs: events.filter((e) => e.method === 'Runtime.exceptionThrown').slice(0, 3).map((e) => (e.params.exceptionDetails && e.params.exceptionDetails.text) || '') };
  results.push(entry);
  console.log(`${state.padEnd(18)} total=${String(data.total).padStart(3)} small=${String(data.smallCount).padStart(3)} errors=${errors}` + (data.smallCount ? ' · ' + data.small.slice(0, 3).map((s) => `${s.cls || s.id || s.tag}:${s.w}x${s.h}`).join(', ') : ''));
  return entry;
}

const BASE = `http://127.0.0.1:${PORT}`;
await scan('scenes-map', `${BASE}/scenes.html?scene=map`);
await scan('scenes-firstrun', `${BASE}/scenes.html?first=1`);
await scan('scenes-fate-overlay', `${BASE}/scenes.html?first=1`,
  `(() => { document.querySelector('[data-fr-gender]')?.click(); document.getElementById('first-run-go')?.click(); })()`,
  `(() => { const w = document.querySelector('.fp-wrap'); if (!w) return null; const r = w.getBoundingClientRect(); return { clientH: w.clientHeight, scrollH: w.scrollHeight, top: Math.round(r.top), bottom: Math.round(r.bottom), vh: innerHeight, btns: [...w.querySelectorAll('.btn')].map((x) => { const b = x.getBoundingClientRect(); return { t: (x.textContent || '').trim().slice(0, 10), y: Math.round(b.y), h: Math.round(b.height) }; }) }; })()`);
for (const id of ['gate', 'alchemy', 'realm', 'seclude', 'craft', 'codex', 'fu', 'fu-old', 'shop', 'tribulation', 'fate', 'achievements', 'mind', 'ledger']) {
  await scan(`panel:${id}`, `${BASE}/scenes.html?scene=map`, `(() => { try { window.__scene.close(); } catch(e){} try { window.__scene.open('${id}'); } catch(e){ console.error('open', e.message); } })()`);
}
await scan('yujian', `${BASE}/yujian.html`);
await scan('shijing', `${BASE}/shijing.html#back`);

fs.writeFileSync(OUT, JSON.stringify(results, null, 2) + '\n');
console.log(`\nwrote ${OUT}`);
try { ws.close(); } catch {}
chrome.kill();
server.close();
