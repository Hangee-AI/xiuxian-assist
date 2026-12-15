// P3 验收 · 河流中段 (-260,180) + 主峰峰腰 (55,-545) 固定机位
// 依据：手册 §5 line 195「河流中段、剑冢、渡劫台、主峰、西海、南屿都还没做重点提升。」
//（剑冢/渡劫台 P0、西海/南屿已完成，本次补河流中段与主峰）
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const PORT = Number(process.env.P3_PORT || 5365);
const DEBUG = Number(process.env.P3_DEBUG_PORT || 9358);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json',
  '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json', '.bin': 'application/octet-stream',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.mp4': 'video/mp4', '.wasm': 'application/wasm',
};

function resolveBrowser() {
  const cands = [process.env.P3_BROWSER, process.env.PROBE_BROWSER, process.env.CHROME_PATH, process.env.EDGE_PATH].filter(Boolean);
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
  `--user-data-dir=${path.join(os.tmpdir(), `lx-p3-${Date.now()}`)}`,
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
await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/petal.html?auto&pos=-260,180,30` });

let ready = false;
for (let i = 0; i < 400; i++) {
  if (await ev('!!(window.__petal && __petal.state().mode === "fly" && __petal.riverMid && __petal.peak)')) { ready = true; break; }
  await sleep(300);
}
if (!ready) throw new Error('河流中段/主峰未就绪');
console.log('zones', await ev('JSON.stringify({river:!!__petal.riverMid,peak:!!__petal.peak})'));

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

/** 把世界根对齐到区域中心，并刷新本区可见性。 */
const align = async (x, z, y, zone) => {
  await ev(`(()=>{const f=__petal.debug.flight; f.pos.set(${x},${y},${z});
    __petal.debug.land.root.position.set(${-x},0,${-z});
    __petal.${zone}.update(0,0,${x},${z});
    return true;})()`);
  await sleep(900);
};

// 显隐回滞实测：near 380 / far 440
const hysteresis = async (zone) => ev(`(() => {
  const w = __petal.debug.${zone};
  const o = { x: w.x, z: w.z, near: w.near, far: w.far };
  w.update(0, 0, w.x + 500, w.z); o.d500 = Math.round(w.distance); o.v500 = w.visible;
  w.update(0, 0, w.x + 375, w.z); o.d375 = Math.round(w.distance); o.v375 = w.visible;
  w.update(0, 0, w.x + 435, w.z); o.d435 = Math.round(w.distance); o.v435 = w.visible;
  w.update(0, 0, w.x + 445, w.z); o.d445 = Math.round(w.distance); o.v445 = w.visible;
  w.update(0, 0, w.x + 435, w.z); o.d435b = Math.round(w.distance); o.v435b = w.visible;
  w.update(0, 0, w.x + 375, w.z); o.d375b = Math.round(w.distance); o.v375b = w.visible;
  o.restored = w.stats();
  return JSON.stringify(o);
})()`);

/* ------------------------------ 河流中段 ------------------------------ */
const R_X = -260;
const R_Z = 180;
const RY = await ev('__petal.surface(-260,180)');
const WATER = RY + 1.35;
// 河心局部坐标：s 沿河宽、d 沿流向（与 water.js 中心线一致）
const UL = Math.hypot(520, 1600);
const UX = -520 / UL;
const UZ = 1600 / UL;
const NX = -UZ;
const NZ = UX;
const rl = (s, d) => ({ x: R_X + NX * s + UX * d, z: R_Z + NZ * s + UZ * d });
await ev(`__petal.debug.flight.pos.set(${R_X}, 30, ${R_Z}); __petal.riverMid.update(0,0,${R_X},${R_Z});`);
await sleep(1200);
console.log('riverMid stats', JSON.stringify(await ev('__petal.riverMid.stats()')));
console.log('riverMid hysteresis', await hysteresis('riverMid'));

await align(R_X, R_Z, 30, 'riverMid');
const rc = rl(0, 52);
const rt = rl(0, -6);
await shoot(rc.x, WATER + 5.5, rc.z, rt.x, WATER + 0.5, rt.z, path.join(ROOT, 'shots/p3-river-cross.png'));
const rl2 = rl(30, -10);
const rt2 = rl(-4, 6);
await shoot(rl2.x, WATER + 2.8, rl2.z, rt2.x, WATER + 0.6, rt2.z, path.join(ROOT, 'shots/p3-river-reeds.png'));

/* ------------------------------ 主峰峰腰 ------------------------------ */
const P_X = 55;
const P_Z = -545;
const PY = await ev('__petal.surface(55,-545)');
await ev(`__petal.debug.flight.pos.set(${P_X}, ${PY + 30}, ${P_Z}); __petal.peak.update(0,0,${P_X},${P_Z});`);
await sleep(1200);
console.log('peak stats', JSON.stringify(await ev('__petal.peak.stats()')));
console.log('peak hysteresis', await hysteresis('peak'));

await align(P_X, P_Z, PY + 30, 'peak');
await shoot(P_X + 52, PY + 20, P_Z + 68, P_X - 6, PY + 15, P_Z + 2, path.join(ROOT, 'shots/p3-peak-flank.png'));
await shoot(P_X + 20, PY + 24, P_Z + 42, P_X - 2, PY + 16, P_Z - 6, path.join(ROOT, 'shots/p3-peak-pillars.png'));

/* ------------------------------ 普通 URL 无异常 ------------------------------ */
uncaught.length = 0;
await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/petal.html` });
await sleep(5000);
console.log('plain uncaught', JSON.stringify(uncaught));

ws.close();
chrome.kill();
server.close();
console.log('done');
