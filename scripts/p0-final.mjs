// P0 欠账验收 · 剑冢 (640,-260) + 渡劫台 (560,480) 固定机位
// 依据：手册 §5 Step 3「每次区域改造都要有固定机位」；P0 行见 §5 Step 2 表。
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const PORT = Number(process.env.P0_PORT || 5364);
const DEBUG = Number(process.env.P0_DEBUG_PORT || 9357);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json',
  '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json', '.bin': 'application/octet-stream',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.mp4': 'video/mp4', '.wasm': 'application/wasm',
};

function resolveBrowser() {
  const cands = [process.env.P0_BROWSER, process.env.PROBE_BROWSER, process.env.CHROME_PATH, process.env.EDGE_PATH].filter(Boolean);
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
  `--user-data-dir=${path.join(os.tmpdir(), `lx-p0-${Date.now()}`)}`,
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
await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/petal.html?auto&pos=640,0,-260` });

let ready = false;
for (let i = 0; i < 400; i++) {
  if (await ev('!!(window.__petal && __petal.state().mode === "fly" && __petal.swordZone && __petal.tribZone)')) { ready = true; break; }
  await sleep(300);
}
if (!ready) throw new Error('剑冢/渡劫台未就绪');
console.log('zones', await ev('JSON.stringify({sword:!!__petal.swordZone,trib:!!__petal.tribZone})'));

await ev('(()=>{__petal.pause(true);for(const i of ["scr-pause","hud","boot"])document.getElementById(i)?.classList.add("hidden");document.getElementById("hud")?.classList.add("off");return true;})()');

const shoot = async (cx, cy, cz, tx, ty, tz, file) => {
  const data = await ev(`(() => {
    const stage = __petal.debug.stage;
    const cam = stage.camera;
    const off = __petal.debug.land.root.position;
    cam.position.set(${cx} + off.x, ${cy}, ${cz} + off.z);
    cam.lookAt(${tx} + off.x, ${ty}, ${tz} + off.z);
    stage.update(0, 0, 8, __petal.debug.flight.pos, __petal.debug.flight, 0.12);
    stage.render(0);
    return stage.renderer.domElement.toDataURL('image/png');
  })()`);
  fs.writeFileSync(file, Buffer.from(String(data).split(',')[1], 'base64'));
  console.log('shot', path.basename(file), String(data).length);
};

/** 把世界根对齐到某个区域中心，并刷新两个重点区的可见性。 */
const align = async (x, z, y) => {
  await ev(`(()=>{const f=__petal.debug.flight; f.pos.set(${x},${y},${z});
    __petal.debug.land.root.position.set(${-x},0,${-z});
    __petal.swordZone.update(0,${x},${z}); __petal.tribZone.update(0,${x},${z});
    return true;})()`);
  await sleep(900);
};

// —— 剑冢：正面残碑 + 侧后全景 ——
await align(640, -260, 160);
await shoot(672, 166, -300, 640, 150, -260, path.join(ROOT, 'shots/p0-sword-stele.png'));
await shoot(700, 176, -334, 642, 150, -256, path.join(ROOT, 'shots/p0-sword-wide.png'));
await shoot(702, 160, -276, 642, 150, -260, path.join(ROOT, 'shots/p0-sword-side.png'));

// —— 渡劫台：正面雷柱 + 高机位全景 ——
await align(560, 480, 100);
await shoot(560, 95, 443, 560, 92, 480, path.join(ROOT, 'shots/p0-trib-altar.png'));
await shoot(606, 103, 428, 560, 92, 480, path.join(ROOT, 'shots/p0-trib-wide.png'));

ws.close();
chrome.kill();
server.close();
console.log('done');
