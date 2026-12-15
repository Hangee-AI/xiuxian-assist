// 西海听涛 · 自包含静态服务 + 显隐回滞探针 + 两张海侧机位截图（Windows / macOS / Linux）
// 用法：node scripts/west-final.mjs [--software]
//   --software  强制 SwiftShader 软件光栅（无显卡环境兜底）
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const PORT = Number(process.env.WEST_PORT || 5361);
const DEBUG = Number(process.env.WEST_DEBUG_PORT || 9354);
const X = -1366; // 与 westcliff.js 的 X 保持一致
const Z = 0;
const URL = `http://127.0.0.1:${PORT}/petal.html?auto&pos=${X},0,26&yaw=-1.5708`;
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
  const cands = [process.env.WEST_BROWSER, process.env.PROBE_BROWSER, process.env.CHROME_PATH, process.env.EDGE_PATH]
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
  console.error('✗ 找不到 Edge / Chrome。用 WEST_BROWSER 指定可执行文件。');
  process.exit(2);
}
console.log('browser:', CHROME);

const software = process.argv.includes('--software');
const mobile = process.argv.includes('--mobile');
const diag = process.env.WEST_DIAG === '1';
const WIN = mobile ? '390,844' : '1280,800';
const chrome = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--disable-dev-shm-usage',
  '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
  '--force-device-scale-factor=1',
  ...(software ? ['--disable-gpu', '--enable-unsafe-swiftshader'] : ['--use-angle=d3d11']),
  `--remote-debugging-port=${DEBUG}`,
  `--user-data-dir=${path.join(os.tmpdir(), `lx-west-${Date.now()}`)}`,
  `--window-size=${WIN}`, 'about:blank',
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
const errors = [];
ws.onmessage = (ev) => {
  const m = JSON.parse(ev.data);
  if (m.method === 'Runtime.exceptionThrown') {
    const d = m.params?.exceptionDetails;
    errors.push(d?.exception?.description || d?.text || 'exception');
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
await send('Page.navigate', { url: URL });
let ready = false;
for (let i = 0; i < 400; i++) {
  if (await ev('!!(window.__petal && __petal.debug && __petal.debug.westCliff && __petal.state().mode === "fly")')) { ready = true; break; }
  await sleep(300);
}
if (!ready) {
  console.log('errors', JSON.stringify(errors.slice(0, 5)));
  throw new Error('场景没进入 fly（等待超时）');
}
await ev(`__petal.debug.flight.pos.set(${X}, 26, 0)`);
await sleep(1200);
console.log('stats', JSON.stringify(await ev('__petal.debug.westCliff.stats()')));

// 显隐回滞实测：直接驱动 update 的合成坐标，不动玩家
const probe = await ev(`(() => {
  const w = __petal.debug.westCliff;
  const o = { x: w.x, z: w.z, near: w.near, far: w.far };
  w.update(0, 0, -700, 0);   o.d720 = Math.round(w.distance); o.v720 = w.visible;
  w.update(0, 0, -1200, 0);  o.d220 = Math.round(w.distance); o.v220 = w.visible;
  w.update(0, 0, w.x + 480, 0); o.d480a = Math.round(w.distance); o.v480a = w.visible;
  w.update(0, 0, -700, 0);   o.d720b = Math.round(w.distance); o.v720b = w.visible;
  w.update(0, 0, w.x + 480, 0); o.d480b = Math.round(w.distance); o.v480b = w.visible;
  w.update(0, 0, w.x + 430, 0); o.d430 = Math.round(w.distance); o.v430 = w.visible;
  w.update(0, 0, w.x, 0);    o.restored = w.stats();
  return JSON.stringify(o);
})()`);
console.log('probe', probe);

await ev('(()=>{__petal.pause(true);for(const i of ["scr-pause","hud","boot"])document.getElementById(i)?.classList.add("hidden");document.getElementById("hud")?.classList.add("off");return true;})()');
// 暂停后把玩家与世界根对齐到海岬中心，强制松树 LOD，消除巡航漂移带来的机位偏移
await ev(`(()=>{const x=${X},l=__petal.debug.land,r=__petal.debug.realms,f=__petal.debug.flight;
  f.pos.set(x,26,0); l.update(x,0,200); r.root.position.set(-x,0,0); r.update(0,x,0);
  __petal.debug.westCliff.update(0,0,x,0); return true;})()`);
await sleep(300);
const GY = await ev('__petal.debug.westCliff.gy');
console.log('ground', GY);

const shoot = async (cx, cy, cz, tx, ty, tz, file, fov) => {
  const data = await ev(`(() => {
    const stage = __petal.debug.stage;
    const cam = stage.camera;
    const off = __petal.debug.land.root.position;
    cam.position.set(${cx} + off.x, ${cy}, ${cz} + off.z);
    cam.lookAt(${tx} + off.x, ${ty}, ${tz} + off.z);
    ${fov ? `cam.fov = ${fov}; cam.updateProjectionMatrix();` : ''}
    stage.update(0, 0, 8, { x: ${X}, z: 0 }, __petal.debug.flight, 0.12);
    stage.render(0);
    return stage.renderer.domElement.toDataURL('image/png');
  })()`);
  fs.writeFileSync(file, Buffer.from(String(data).split(',')[1], 'base64'));
  console.log('shot', path.basename(file), String(data).length);
};

if (diag) {
  await shoot(X - 10, GY + 6.5, Z + 28, X - 30, GY + 2.2, Z - 2, path.join(ROOT, 'shots/_w-a.png'), 58);
  await shoot(X + 26, 16, Z - 22, X + 2, 10, Z, path.join(ROOT, 'shots/_w-b.png'), 55);
  await shoot(X - 105, -7, Z + 60, X - 55, 2, Z - 5, path.join(ROOT, 'shots/_w-c.png'), 52);
  await shoot(X - 90, 12, Z + 110, X - 20, 2, Z - 10, path.join(ROOT, 'shots/_w-d.png'), 50);
} else if (mobile) {
  await shoot(X - 8, GY + 7, Z + 26, X - 30, GY + 2.2, Z - 2, path.join(ROOT, 'shots/p1-west-mobile.png'), 64);
} else {
  await shoot(X - 10, GY + 6.5, Z + 28, X - 30, GY + 2.2, Z - 2, path.join(ROOT, 'shots/p1-west-platform.png'), 58);
  await shoot(X - 105, -7, Z + 60, X - 55, 2, Z - 5, path.join(ROOT, 'shots/p1-west-cliff-face.png'), 52);
}

ws.close();
chrome.kill();
server.close();
console.log('uncaught', errors.length ? JSON.stringify(errors.slice(0, 3)) : '0');
console.log('done');
