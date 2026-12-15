/**
 * §4 line 190「全岛大部分地表还是程序化原型感」改造前后对比
 * 验收口径：同一组固定机位，看三样是否明显减轻——
 *   1) 地面色带断层  2) 纹理重复感  3) 三角面轮廓
 * 用法：TAG=before node scripts/terrain-final.mjs
 *       （改完再 TAG=after 跑同一脚本，机位完全一致）
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const TAG = process.env.TAG || 'before';
const PORT = Number(process.env.TER_PORT || 5373);
const DEBUG = Number(process.env.TER_DEBUG_PORT || 9366);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json',
  '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json', '.bin': 'application/octet-stream',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.mp4': 'video/mp4', '.wasm': 'application/wasm',
};

function resolveBrowser() {
  const cands = [process.env.TER_BROWSER, process.env.PROBE_BROWSER, process.env.CHROME_PATH, process.env.EDGE_PATH].filter(Boolean);
  if (process.platform === 'win32') {
    cands.push(
      'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
      'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
      'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
    );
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
  `--user-data-dir=${path.join(os.tmpdir(), `lx-ter-${Date.now()}`)}`,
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
await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/petal.html?auto&pos=0,480,30` });

let ready = false;
for (let i = 0; i < 400; i++) {
  if (await ev('!!(window.__petal && __petal.state().mode === "fly")')) { ready = true; break; }
  await sleep(300);
}
if (!ready) throw new Error('页面未就绪');

await ev('(()=>{__petal.pause(true);for(const i of ["scr-pause","hud","boot"])document.getElementById(i)?.classList.add("hidden");document.getElementById("hud")?.classList.add("off");return true;})()');

// 三处固定机位：谷地 / 南坡 / 南岸草地（避开雪线以上的高地）
const CAMS = [
  { name: 'valley', x: 0, z: 480, ox: -10, oy: 7, oz: 62, tx: 6, ty: 2, tz: -34, fov: 60 },
  { name: 'slope', x: 180, z: 560, ox: -52, oy: 14, oz: 58, tx: 26, ty: 3, tz: -42, fov: 58 },
  { name: 'coast', x: 450, z: 850, ox: -34, oy: 12, oz: 60, tx: 30, ty: 1, tz: -58, fov: 60 },
];

const prep = async (x, z) => {
  // 瞬移到机位中心，手动把瓦片建完（暂停后主循环不再 update）
  await ev(`(() => {
    const P = __petal, f = P.debug.flight;
    f.pos.set(${x}, P.surface(${x}, ${z}) + 30, ${z});
    for (let i = 0; i < 8; i++) P.debug.land.update(${x}, ${z}, i * 0.016);
    return true;
  })()`);
  await sleep(500);
};

for (const c of CAMS) {
  await prep(c.x, c.z);
  const heights = JSON.parse(await ev(`JSON.stringify({
    at: +__petal.surface(${c.x}, ${c.z}).toFixed(1),
    cam: +__petal.surface(${c.x + c.ox}, ${c.z + c.oz}).toFixed(1),
    target: +__petal.surface(${c.x + c.tx}, ${c.z + c.tz}).toFixed(1)
  })`));
  console.log('height', c.name, JSON.stringify(heights));
  const data = await ev(`(() => {
    const P = __petal, st = P.debug.stage, cam = st.camera, off = P.debug.land.root.position;
    const cx = ${c.x + c.ox}, cz = ${c.z + c.oz};
    const cy = P.surface(cx, cz) + ${c.oy};
    const tx = ${c.x + c.tx}, tz = ${c.z + c.tz};
    const ty = P.surface(tx, tz) + ${c.ty};
    cam.position.set(cx + off.x, cy, cz + off.z);
    cam.fov = ${c.fov}; cam.updateProjectionMatrix();
    cam.lookAt(tx + off.x, ty, tz + off.z);
    st.update(0, 0, 8, P.debug.flight.pos, P.debug.flight, 0.12);
    st.render(0);
    return st.renderer.domElement.toDataURL('image/png');
  })()`);
  const file = path.join(ROOT, `shots/terrain-${TAG}-${c.name}.png`);
  fs.writeFileSync(file, Buffer.from(String(data).split(',')[1], 'base64'));
  const info = JSON.parse(await ev('JSON.stringify({geo:__petal.debug.stage.renderer.info.render})'));
  console.log('shot', path.basename(file), JSON.stringify(info));
}

console.log('uncaught', JSON.stringify(uncaught));
ws.close();
chrome.kill();
server.close();
console.log('done');
