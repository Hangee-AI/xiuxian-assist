// 东矶残帆 · 自包含静态服务 + 显隐回滞探针 + 两张固定机位截图（Windows / macOS / Linux）
// 用法：node scripts/eastreef-final.mjs [--software]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const PORT = Number(process.env.EAST_PORT || 5363);
const DEBUG = Number(process.env.EAST_DEBUG_PORT || 9356);
const X = 1100;
const Z = 700;
const URL = `http://127.0.0.1:${PORT}/petal.html?auto&pos=${X},0,26&yaw=0`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.bin': 'application/octet-stream',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.mp4': 'video/mp4',
  '.wasm': 'application/wasm',
};

function resolveBrowser() {
  const cands = [process.env.EAST_BROWSER, process.env.PROBE_BROWSER, process.env.CHROME_PATH, process.env.EDGE_PATH]
    .filter(Boolean);
  if (process.platform === 'win32') {
    cands.push(
      'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
      'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
      'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
      path.join(process.env.LOCALAPPDATA || '', 'Google', 'Chrome', 'Application', 'chrome.exe')
    );
  } else if (process.platform === 'darwin') {
    cands.push(
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'
    );
  } else {
    cands.push('/opt/google/chrome/chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium');
  }
  return cands.find((p) => p && fs.existsSync(p)) || null;
}

const server = http.createServer((req, res) => {
  const rel = decodeURIComponent(req.url.split('?')[0]);
  const file = path.join(DIST, rel === '/' ? 'petal.html' : rel);
  if (!file.startsWith(DIST)) { res.writeHead(403); res.end('forbidden'); return; }
  fs.readFile(file, (e, data) => {
    if (e) { res.writeHead(404); res.end('not found'); return; }
    const type = MIME[path.extname(file).toLowerCase()] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': type });
    res.end(data);
  });
});
await new Promise((r) => server.listen(PORT, '127.0.0.1', r));

const CHROME = resolveBrowser();
if (!CHROME) {
  console.error('✗ 找不到 Edge / Chrome。用 EAST_BROWSER 指定可执行文件。');
  process.exit(2);
}
console.log('browser:', CHROME);

const software = process.argv.includes('--software');
const chrome = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--disable-dev-shm-usage',
  '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
  '--force-device-scale-factor=1',
  ...(software ? ['--disable-gpu', '--enable-unsafe-swiftshader'] : ['--use-angle=d3d11']),
  `--remote-debugging-port=${DEBUG}`,
  `--user-data-dir=${path.join(os.tmpdir(), `lx-east-${Date.now()}`)}`,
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
ws.onmessage = (ev) => {
  const m = JSON.parse(ev.data);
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
await send('Page.navigate', { url: URL });
let ready = false;
for (let i = 0; i < 400; i++) {
  if (await ev('!!(window.__petal && __petal.debug && __petal.debug.eastReef && __petal.state().mode === "fly")')) { ready = true; break; }
  await sleep(300);
}
if (!ready) throw new Error('场景没进入 fly（等待超时）');
await ev(`__petal.debug.flight.pos.set(${X}, 30, ${Z})`);
await sleep(1200);
console.log('stats', JSON.stringify(await ev('__petal.debug.eastReef.stats()')));

// 显隐回滞实测：near 400 / far 460
const probe = await ev(`(() => {
  const w = __petal.debug.eastReef;
  const o = { x: w.x, z: w.z, near: w.near, far: w.far };
  w.update(0, 0, w.x + 500, w.z); o.d500 = Math.round(w.distance); o.v500 = w.visible;
  w.update(0, 0, w.x + 380, w.z); o.d380 = Math.round(w.distance); o.v380 = w.visible;
  w.update(0, 0, w.x + 440, w.z); o.d440 = Math.round(w.distance); o.v440 = w.visible;
  w.update(0, 0, w.x + 480, w.z); o.d480 = Math.round(w.distance); o.v480 = w.visible;
  w.update(0, 0, w.x + 440, w.z); o.d440b = Math.round(w.distance); o.v440b = w.visible;
  w.update(0, 0, w.x + 380, w.z); o.d380b = Math.round(w.distance); o.v380b = w.visible;
  o.restored = w.stats();
  return JSON.stringify(o);
})()`);
console.log('probe', probe);

await ev('(()=>{__petal.pause(true);for(const i of ["scr-pause","hud","boot"])document.getElementById(i)?.classList.add("hidden");document.getElementById("hud")?.classList.add("off");return true;})()');
await ev(`(()=>{const x=${X},z=${Z},f=__petal.debug.flight,l=__petal.debug.land,w=__petal.debug.eastReef;
  f.pos.set(x,26,z); l.root.position.set(-x,0,-z); w.update(0,0,x,z); return true;})()`);
await sleep(300);

const shoot = async (cx, cy, cz, tx, ty, tz, file) => {
  const data = await ev(`(() => {
    const stage = __petal.debug.stage;
    const cam = stage.camera;
    const off = __petal.debug.land.root.position;
    cam.position.set(${cx} + off.x, ${cy}, ${cz} + off.z);
    cam.lookAt(${tx} + off.x, ${ty}, ${tz} + off.z);
    stage.update(0, 0, 8, { x: ${X}, z: ${Z} }, __petal.debug.flight, 0.12);
    stage.render(0);
    return stage.renderer.domElement.toDataURL('image/png');
  })()`);
  fs.writeFileSync(file, Buffer.from(String(data).split(',')[1], 'base64'));
  console.log('shot', path.basename(file), String(data).length);
};

// 海上回望：石矶、断桅与破帆剪影
await shoot(X + 100, 2.5, Z + 70, X + 38, 5, Z + 22, path.join(ROOT, 'shots/p2-east-reef.png'));
// 矶头近景：从岸侧沿石矶看桅与帆
await shoot(X + 6, 8, Z - 12, X + 30, 6, Z + 20, path.join(ROOT, 'shots/p2-east-sail.png'));

ws.close();
chrome.kill();
server.close();
console.log('done');
