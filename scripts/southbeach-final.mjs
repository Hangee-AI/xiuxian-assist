// 南屿石滩 · 自包含静态服务 + 显隐回滞实测 + 两张固定机位截图（Windows / macOS / Linux）
// 用法：node scripts/southbeach-final.mjs [--software]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const PORT = Number(process.env.BEACH_PORT || 5365);
const DEBUG = Number(process.env.BEACH_DEBUG_PORT || 9358);
const X = 200;   // 与 southbeach.js 的默认中心一致
const Z = 1300;
const URL = `http://127.0.0.1:${PORT}/petal.html?auto&pos=${X},${Z},26&yaw=3.1416`;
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
  const cands = [process.env.BEACH_BROWSER, process.env.PROBE_BROWSER, process.env.CHROME_PATH, process.env.EDGE_PATH]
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
  console.error('✗ 找不到 Edge / Chrome。用 BEACH_BROWSER 指定可执行文件。');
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
  `--user-data-dir=${path.join(os.tmpdir(), `lx-beach-${Date.now()}`)}`,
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
  if (await ev('!!(window.__petal && __petal.debug && __petal.debug.southBeach && __petal.state().mode === "fly")')) { ready = true; break; }
  await sleep(300);
}
if (!ready) throw new Error('场景没进入 fly（等待超时）');
console.log('stats', JSON.stringify(await ev('__petal.debug.southBeach.stats()')));

// 显隐回滞实测：合成坐标直接驱动 update，不动玩家
const probe = await ev(`(() => {
  const w = __petal.debug.southBeach;
  const o = { x: w.x, z: w.z, near: w.near, far: w.far };
  w.update(0, 0, w.x, w.z - 500);  o.d500 = Math.round(w.distance); o.v500 = w.visible;
  w.update(0, 0, w.x, w.z - 380);  o.d380 = Math.round(w.distance); o.v380 = w.visible;
  w.update(0, 0, w.x, w.z - 440);  o.d440 = Math.round(w.distance); o.v440 = w.visible;
  w.update(0, 0, w.x, w.z - 480);  o.d480 = Math.round(w.distance); o.v480 = w.visible;
  w.update(0, 0, w.x, w.z - 440);  o.d440b = Math.round(w.distance); o.v440b = w.visible;
  w.update(0, 0, w.x, w.z - 380);  o.d380b = Math.round(w.distance); o.v380b = w.visible;
  o.restored = w.stats();
  return JSON.stringify(o);
})()`);
console.log('probe', probe);

await ev('(()=>{__petal.pause(true);for(const i of ["scr-pause","hud","boot"])document.getElementById(i)?.classList.add("hidden");document.getElementById("hud")?.classList.add("off");return true;})()');
// 暂停后把玩家与世界根对齐到滩心，消除巡航漂移带来的机位偏移
await ev(`(()=>{const x=${X},z=${Z},f=__petal.debug.flight,l=__petal.debug.land;
  f.pos.set(x,8,z); l.root.position.set(-x,0,-z); __petal.debug.southBeach.update(0,0,x,z); return true;})()`);
await sleep(300);

const shoot = async (cx, cy, cz, tx, ty, tz, file, fov) => {
  const data = await ev(`(() => {
    const stage = __petal.debug.stage;
    const cam = stage.camera;
    const off = __petal.debug.land.root.position;
    cam.position.set(${cx} + off.x, ${cy}, ${cz} + off.z);
    cam.lookAt(${tx} + off.x, ${ty}, ${tz} + off.z);
    ${fov ? `cam.fov = ${fov}; cam.updateProjectionMatrix();` : ''}
    stage.update(0, ${Z}, 8, { x: ${X}, z: ${Z} }, __petal.debug.flight, 0.12);
    stage.render(0);
    return stage.renderer.domElement.toDataURL('image/png');
  })()`);
  fs.writeFileSync(file, Buffer.from(String(data).split(',')[1], 'base64'));
  console.log('shot', path.basename(file), String(data).length);
};

// 海上看滩：圆石滩、潮线与贝壳反光
await shoot(X + 30, 10, Z + 45, X - 5, -2, Z + 15, path.join(ROOT, 'shots/p2-beach-pebbles.png'), 55);
// 沿岸低机位：潮线来回、湿石与海风
await shoot(X - 30, 3, Z + 26, X + 35, -1, Z + 16, path.join(ROOT, 'shots/p2-beach-tide.png'), 55);

ws.close();
chrome.kill();
server.close();
console.log('done');
