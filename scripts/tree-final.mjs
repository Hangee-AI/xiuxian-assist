// 松树验收 · §4 line 191「松树仍像几何锥体」
// 固定机位：花甸谷松林（近景实体 + 中景卡）、单棵近景
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const PORT = Number(process.env.TREE_PORT || 5367);
const DEBUG = Number(process.env.TREE_DEBUG_PORT || 9360);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json',
  '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json', '.bin': 'application/octet-stream',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.mp4': 'video/mp4', '.wasm': 'application/wasm',
};

function resolveBrowser() {
  const cands = [process.env.TREE_BROWSER, process.env.PROBE_BROWSER, process.env.CHROME_PATH, process.env.EDGE_PATH].filter(Boolean);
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
  `--user-data-dir=${path.join(os.tmpdir(), `lx-tree-${Date.now()}`)}`,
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
await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/petal.html?auto` });

let ready = false;
for (let i = 0; i < 400; i++) {
  if (await ev('!!(window.__petal && __petal.state().mode === "fly")')) { ready = true; break; }
  await sleep(300);
}
if (!ready) throw new Error('场景没进入 fly');
await sleep(2000);

// 从当前瓦片里找一个松树最密的簇；避开山门/剑冢/渡劫台等地标，别让建筑抢镜
const best = JSON.parse(await ev(`(() => {
  const trees = [];
  for (const t of __petal.debug.land.tiles) {
    if (!t.trees) continue;
    for (const tr of t.trees) trees.push({ x: t.cx + tr.lx, z: t.cz + tr.lz, y: tr.h, s: tr.scale });
  }
  const avoid = [[-140, 640], [640, -260], [560, 480], [0, -700], [-260, 180], [55, -545]];
  const ok = trees.filter((tr) => Math.min(...avoid.map((a) => Math.hypot(tr.x - a[0], tr.z - a[1]))) > 240);
  let best = null;
  for (const a of ok) {
    let n = 0, cx = 0, cz = 0;
    for (const b of ok) {
      if (Math.hypot(a.x - b.x, a.z - b.z) < 45) { n++; cx += b.x; cz += b.z; }
    }
    if (!best || n > best.n) best = { n, cx: cx / n, cz: cz / n };
  }
  let target = null;
  for (const tr of ok) {
    const d = Math.hypot(tr.x - best.cx, tr.z - best.cz);
    if (!target || d < target.d) target = { x: tr.x, z: tr.z, y: tr.y, d };
  }
  return JSON.stringify({ count: trees.length, ok: ok.length, best, target });
})()`));
console.log('grove', JSON.stringify(best));

const GX = best.best.cx;
const GZ = best.best.cz;
const TX = best.target.x;
const TZ = best.target.z;
const TY = best.target.y;
const GY = await ev(`__petal.surface(${GX.toFixed(2)}, ${GZ.toFixed(2)})`);
const gcamY = await ev(`__petal.surface(${(GX + 22).toFixed(2)}, ${(GZ + 26).toFixed(2)})`);

// 让玩家站到目标树旁，等 LOD 把这棵切到近景实体
await ev(`__petal.debug.flight.pos.set(${TX.toFixed(2)}, ${(TY + 2).toFixed(2)}, ${TZ.toFixed(2)})`);
await sleep(1500);
await ev('(()=>{__petal.pause(true);for(const i of ["scr-pause","hud","boot"])document.getElementById(i)?.classList.add("hidden");document.getElementById("hud")?.classList.add("off");return true;})()');
await ev(`(()=>{const x=${TX.toFixed(2)},z=${TZ.toFixed(2)},l=__petal.debug.land;l.root.position.set(-x,0,-z);return true;})()`);
await sleep(400);

const shoot = async (cx, cy, cz, tx, ty, tz, file, px, pz) => {
  const data = await ev(`(() => {
    const stage = __petal.debug.stage;
    const cam = stage.camera;
    const off = __petal.debug.land.root.position;
    cam.position.set(${cx} + off.x, ${cy}, ${cz} + off.z);
    cam.lookAt(${tx} + off.x, ${ty}, ${tz} + off.z);
    stage.update(0, 0, 8, { x: ${px}, z: ${pz} }, __petal.debug.flight, 0.12);
    stage.render(0);
    return stage.renderer.domElement.toDataURL('image/png');
  })()`);
  fs.writeFileSync(file, Buffer.from(String(data).split(',')[1], 'base64'));
  console.log('shot', path.basename(file), String(data).length);
};

// 树簇中景：看整片松林的三级 LOD 衔接
await shoot(GX + 22, Math.max(gcamY + 7, GY + 9), GZ + 26, GX - 4, GY + 3, GZ - 6, path.join(ROOT, 'shots/pine-grove.png'), TX, TZ);
// 单棵近景：看枝冠轮廓是否还像标准锥
const ncX = TX + 3.2;
const ncZ = TZ + 7.4;
const ncY = Math.max(await ev(`__petal.surface(${ncX.toFixed(2)}, ${ncZ.toFixed(2)})`) + 1.6, TY + 1.9);
await shoot(ncX, ncY, ncZ, TX, TY + 2.6, TZ, path.join(ROOT, 'shots/pine-near.png'), TX, TZ);
// 抬远一点，看中景卡片剪影
await shoot(TX + 24, TY + 7, TZ + 38, TX, TY + 2.4, TZ, path.join(ROOT, 'shots/pine-mid.png'), TX, TZ);

console.log('uncaught', JSON.stringify(uncaught));
ws.close();
chrome.kill();
server.close();
console.log('done');
