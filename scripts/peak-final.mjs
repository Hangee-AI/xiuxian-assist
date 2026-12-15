// 云上钓台 · 自包含静态服务 + 显隐回滞实测 + 两张固定机位截图（Windows / macOS / Linux）
// 用法：node scripts/peak-final.mjs [--software]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const PORT = Number(process.env.PEAK_PORT || 5362);
const DEBUG = Number(process.env.PEAK_DEBUG_PORT || 9355);
const X = 0;   // 与 fishing.js 的默认中心一致
const Z = -700;
const URL = `http://127.0.0.1:${PORT}/petal.html?auto&pos=${X},${Z},30&yaw=3.1416`;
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
  const cands = [process.env.PEAK_BROWSER, process.env.PROBE_BROWSER, process.env.CHROME_PATH, process.env.EDGE_PATH]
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
  console.error('✗ 找不到 Edge / Chrome。用 PEAK_BROWSER 指定可执行文件。');
  process.exit(2);
}
console.log('browser:', CHROME);

const software = process.argv.includes('--software');
const mobile = process.argv.includes('--mobile');
const WIN = mobile ? '390,844' : '1280,800';
const chrome = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--disable-dev-shm-usage',
  '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
  '--force-device-scale-factor=1',
  ...(software ? ['--disable-gpu', '--enable-unsafe-swiftshader'] : ['--use-angle=d3d11']),
  `--remote-debugging-port=${DEBUG}`,
  `--user-data-dir=${path.join(os.tmpdir(), `lx-peak-${Date.now()}`)}`,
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
  if (await ev('!!(window.__petal && __petal.debug && __petal.debug.fishing && __petal.state().mode === "fly")')) { ready = true; break; }
  await sleep(300);
}
if (!ready) throw new Error('场景没进入 fly（等待超时）');
console.log('stats', JSON.stringify(await ev('__petal.debug.fishing.stats()')));

// 显隐回滞实测：合成坐标直接驱动 update，不动玩家
const probe = await ev(`(() => {
  const w = __petal.debug.fishing;
  const o = { x: w.x, z: w.z, near: w.near, far: w.far };
  w.update(0, 0, w.x, 0);            o.d700 = Math.round(w.distance); o.v700 = w.visible;
  w.update(0, 0, w.x, w.z + 380);    o.d320 = Math.round(w.distance); o.v320 = w.visible;
  w.update(0, 0, w.x, w.z + 460);    o.d240 = Math.round(w.distance); o.v240 = w.visible;
  w.update(0, 0, w.x, 0);            o.d700b = Math.round(w.distance); o.v700b = w.visible;
  w.update(0, 0, w.x, w.z + 410);    o.d410 = Math.round(w.distance); o.v410 = w.visible;
  w.update(0, 0, w.x, w.z + 380);    o.d320b = Math.round(w.distance); o.v320b = w.visible;
  o.restored = w.stats();
  return JSON.stringify(o);
})()`);
console.log('probe', probe);

await ev('(()=>{__petal.pause(true);for(const i of ["scr-pause","hud","boot"])document.getElementById(i)?.classList.add("hidden");document.getElementById("hud")?.classList.add("off");return true;})()');
// 暂停后把玩家与世界根对齐到峰顶，消除巡航漂移带来的机位偏移
await ev(`(()=>{const x=${X},z=${Z},f=__petal.debug.flight,l=__petal.debug.land,r=__petal.debug.realms;
  f.pos.set(x,240,z); l.update(x,z,200); r.root.position.set(-x,0,-z); r.update(0,x,z);
  __petal.debug.fishing.update(0,0,x,z); return true;})()`);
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

// 主峰钓台：桌面近景（石台、碑、孤松、竹竿同框）+ 峰腰机位（钓线横过画面沉入云带）
// 手机竖屏：抬高一点，让松冠和云带一起进画
if (mobile) {
  await shoot(10.5, 235.2, -686, -0.5, 231.4, -700.5, path.join(ROOT, 'shots/p1-peak-mobile.png'), 64);
} else {
  await shoot(14, 234.4, -690, -1.5, 231.2, -700, path.join(ROOT, 'shots/p1-peak-dais.png'), 46);
  await shoot(0, 238, -716, 0, 231.2, -694, path.join(ROOT, 'shots/p1-peak-cloudline.png'), 48);
}

ws.close();
chrome.kill();
server.close();
console.log('uncaught', errors.length ? JSON.stringify(errors.slice(0, 3)) : '0');
console.log('done');
