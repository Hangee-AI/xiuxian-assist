/**
 * §4 「首页没有动态声音和音乐」验收
 * 做法：首页点空白处解锁 AudioContext，等 22s 看 titleNotes 是否增长；
 * 再点「飞一趟」确认首页短句停播（不进入飞行场景）。
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const PORT = Number(process.env.MUS_PORT || 5371);
const DEBUG = Number(process.env.MUS_DEBUG_PORT || 9364);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json',
  '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json', '.bin': 'application/octet-stream',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.mp4': 'video/mp4', '.wasm': 'application/wasm',
};

const server = http.createServer((req, res) => {
  const rel = decodeURIComponent(req.url.split('?')[0]);
  const file = path.join(DIST, rel === '/' ? 'petal.html' : rel);
  if (!file.startsWith(DIST)) { res.writeHead(403); res.end('forbidden'); return; }
  fs.readFile(file, (e, data) => {
    if (e) { res.writeHead(404); res.end('not found'); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream' });
    res.end(data);
  });
});
await new Promise((r) => server.listen(PORT, '127.0.0.1', r));

const CHROME = [
  process.env.MUS_BROWSER, process.env.PROBE_BROWSER, process.env.CHROME_PATH,
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
].filter(Boolean).find((p) => fs.existsSync(p));
if (!CHROME) { console.error('✗ 找不到 Edge / Chrome'); process.exit(2); }

const chrome = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--disable-dev-shm-usage', '--hide-scrollbars',
  '--no-first-run', '--no-default-browser-check', '--force-device-scale-factor=1',
  '--autoplay-policy=no-user-gesture-required',
  '--use-angle=d3d11', `--remote-debugging-port=${DEBUG}`,
  `--user-data-dir=${path.join(os.tmpdir(), `lx-mus-${Date.now()}`)}`,
  '--window-size=1280,800', 'about:blank',
], { stdio: 'ignore' });

let tab;
for (let i = 0; i < 120; i++) {
  try {
    const list = await (await fetch(`http://127.0.0.1:${DEBUG}/json/list`)).json();
    tab = list.find((t) => t.type === 'page');
    if (tab) break;
  } catch { /* retry */ }
  await sleep(250);
}
const ws = new WebSocket(tab.webSocketDebuggerUrl);
let id = 0;
const pend = new Map();
const uncaught = [];
ws.onmessage = (ev) => {
  const m = JSON.parse(ev.data);
  if (m.method === 'Runtime.exceptionThrown') {
    uncaught.push(m.params?.exceptionDetails?.exception?.description || m.params?.exceptionDetails?.text || 'unknown');
  }
  if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); }
};
await new Promise((r) => { ws.onopen = r; });
const send = (m, p = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method: m, params: p })); });
const ev = async (x) => {
  const r = await send('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true });
  if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text);
  return r.result?.result?.value;
};

await send('Page.enable');
await send('Runtime.enable');
await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/petal.html?debug=1` });

let ready = false;
for (let i = 0; i < 160; i++) {
  if (await ev('!!window.__petal')) { ready = true; break; }
  await sleep(250);
}
if (!ready) throw new Error('页面未就绪');

// 首页点空白处：解锁 AudioContext，但不进入飞行
const click = async (x, y) => {
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
};
await click(1060, 700);
await sleep(1200);

const info0 = JSON.parse(await ev('JSON.stringify(__petal.audio())'));
console.log('title audio', JSON.stringify(info0));

let firstAt = -1;
let maxNotes = 0;
const t0 = Date.now();
while (Date.now() - t0 < 22000) {
  const a = JSON.parse(await ev('JSON.stringify(__petal.audio())'));
  maxNotes = Math.max(maxNotes, a.titleNotes);
  if (firstAt < 0 && a.titleNotes > 0) firstAt = +((Date.now() - t0) / 1000).toFixed(1);
  await sleep(400);
}
console.log('title music', JSON.stringify({ firstNoteAt: firstAt, notes: maxNotes }));

// 进入飞行：首页短句应停
await ev('__petal.start(false)');
await sleep(1000);
const beforeFly = JSON.parse(await ev('JSON.stringify(__petal.audio())')).titleNotes;
await sleep(8000);
const afterFly = JSON.parse(await ev('JSON.stringify(__petal.audio())'));
console.log('fly gate', JSON.stringify({ beforeFly, afterFly: afterFly.titleNotes, ambient: afterFly.ambient, state: afterFly.state }));
console.log('uncaught', JSON.stringify(uncaught));

ws.close();
chrome.kill();
server.close();
console.log('done');
