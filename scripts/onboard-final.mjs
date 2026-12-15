/**
 * §9 第 10 条 · 普通用户 30 秒内能看到一个「值得截图」的区域
 * 原文：「普通用户从首页进入后，30 秒内能看到一个"值得截图"的区域。」
 * 做法：打开首页 → 点击「飞一趟」→ 不操作直飞 30s，
 * 每 0.4s 检查手册点名的重点区域是否进入相机视锥，首次进入即截图。
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const PORT = Number(process.env.ONB_PORT || 5369);
const DEBUG = Number(process.env.ONB_DEBUG_PORT || 9362);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// 手册点名的区域（§4.2 / §4.3 / §5 Step 2 表 / §4 line 195）
const AREAS = [
  ['waterfall', 0, -1320, '北崖瀑布'],
  ['gate', -140, 640, '山门'],
  ['sword', 640, -260, '剑冢'],
  ['trib', 560, 480, '渡劫台'],
  ['peak', 0, -700, '云上钓台'],
  ['flower', -60, 420, '花甸谷心'],
  ['west', -1300, 0, '西海听涛'],
  ['south', 200, 1300, '南屿石滩'],
  ['reef', 1100, 700, '东矶残帆'],
  ['river', -260, 180, '河流中段'],
  ['flank', 55, -545, '主峰峰腰'],
];

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json',
  '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json', '.bin': 'application/octet-stream',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.mp4': 'video/mp4', '.wasm': 'application/wasm',
};

function resolveBrowser() {
  const cands = [process.env.ONB_BROWSER, process.env.PROBE_BROWSER, process.env.CHROME_PATH, process.env.EDGE_PATH].filter(Boolean);
  if (process.platform === 'win32') {
    cands.push(
      'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
      'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
      'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
    );
  } else if (process.platform === 'darwin') {
    cands.push('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome');
  } else {
    cands.push('/opt/google/chrome/chrome', '/usr/bin/google-chrome-stable');
  }
  return cands.find((p) => p && fs.existsSync(p)) || null;
}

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

const CHROME = resolveBrowser();
if (!CHROME) { console.error('✗ 找不到 Edge / Chrome'); process.exit(2); }
console.log('browser:', CHROME);

const chrome = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--disable-dev-shm-usage', '--hide-scrollbars',
  '--no-first-run', '--no-default-browser-check', '--force-device-scale-factor=1',
  '--use-angle=d3d11', `--remote-debugging-port=${DEBUG}`,
  `--user-data-dir=${path.join(os.tmpdir(), `lx-onb-${Date.now()}`)}`,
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
  if (await ev('!!(window.__petal && __petal.assetLib && __petal.assetLib.loaded)')) { ready = true; break; }
  await sleep(250);
}
if (!ready) throw new Error('首页未就绪');

// 普通用户路径：点「飞一趟」
await ev(`document.getElementById('btn-start')?.click()`);
let flying = false;
for (let i = 0; i < 40; i++) {
  if (await ev('__petal.state().mode === "fly"')) { flying = true; break; }
  await sleep(250);
}
if (!flying) { await ev('__petal.start(false)'); await sleep(500); }
console.log('started', await ev('JSON.stringify({mode:__petal.state().mode,pos:[Math.round(__petal.debug.flight.pos.x),Math.round(__petal.debug.flight.pos.z)]})'));

const capture = async (file) => {
  const data = await ev(`(() => {
    const st = __petal.debug.stage;
    st.render(0);
    return st.renderer.domElement.toDataURL('image/png');
  })()`);
  fs.writeFileSync(file, Buffer.from(String(data).split(',')[1], 'base64'));
};

const sample = () => ev(`(() => {
  const P = __petal, cam = P.debug.stage.camera, f = P.debug.flight;
  cam.updateMatrixWorld();
  const seen = [];
  for (const a of ${JSON.stringify(AREAS)}) {
    const y = P.surface(a[1], a[2]) + 8;
    const v = f.pos.clone().set(a[1], y, a[2]).project(cam);
    const d = Math.hypot(a[1] - f.pos.x, a[2] - f.pos.z);
    if (v.z > -1 && v.z < 1 && Math.abs(v.x) < 1 && Math.abs(v.y) < 1) {
      seen.push({ id: a[0], name: a[3], d: Math.round(d), x: +v.x.toFixed(2), y: +v.y.toFixed(2), nz: +v.z.toFixed(3) });
    }
  }
  return JSON.stringify({
    t: +P.state().elapsed.toFixed(1),
    x: +f.pos.x.toFixed(0),
    z: +f.pos.z.toFixed(0),
    speed: Math.round(f.speed),
    seen,
  });
})()`);

const hits = {};
const t0 = Date.now();
let last = null;
let closeShot = false;
let approachShot = false;
while (Date.now() - t0 < 30500) {
  const s = JSON.parse(await sample());
  last = s;
  if (!approachShot && s.t >= 4) {
    approachShot = true;
    await capture(path.join(ROOT, 'shots/onboard-gate-approach.png'));
    console.log(`gate approach @ ${s.t}s`);
  }
  if (!closeShot && s.t >= 5) {
    closeShot = true;
    await capture(path.join(ROOT, 'shots/onboard-gate-close.png'));
    console.log(`gate close-up @ ${s.t}s`);
  }
  for (const a of s.seen) {
    if (hits[a.id] !== undefined) continue;
    if (a.d > 480) continue;
    if (s.t < 2.5) continue; // 跳过标题镜头向跟拍镜头过渡的第一秒
    hits[a.id] = { t: s.t, d: a.d, x: a.x, y: a.y };
    const file = path.join(ROOT, `shots/onboard-first-${a.id}.png`);
    await capture(file);
    console.log(`first-seen ${a.name} @ ${s.t}s dist ${a.d}m ndc(${a.x},${a.y}) → ${path.basename(file)}`);
  }
  await sleep(400);
}

const endFile = path.join(ROOT, 'shots/onboard-30s.png');
await capture(endFile);
console.log('end', JSON.stringify({ t: last.t, x: last.x, z: last.z, seen: last.seen.map((a) => a.name) }));
console.log('hits', JSON.stringify(hits));
console.log('uncaught', JSON.stringify(uncaught));

ws.close();
chrome.kill();
server.close();
console.log('done');
