/* W-06 松树三级 LOD：每次只跑一个距离、一个浏览器、一个截图。
 * TREE_DISTANCE=39|120|600；输出 shots/w06-pine-{distance}.png 与运行时归属证据。
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST_DIR = path.join(ROOT, 'dist');
const D = Number(process.env.TREE_DISTANCE || 39);
const PORT = Number(process.env.TREE_PORT || 5368);
const DEBUG = Number(process.env.TREE_DEBUG_PORT || 9361);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.glb': 'model/gltf-binary', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  const rel = decodeURIComponent(req.url.split('?')[0]);
  const file = path.join(DIST_DIR, rel === '/' ? 'petal.html' : rel);
  if (!file.startsWith(DIST_DIR)) { res.writeHead(403); res.end(); return; }
  fs.readFile(file, (e, data) => {
    if (e) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
    res.end(data);
  });
});
await new Promise((r) => server.listen(PORT, '127.0.0.1', r));
const browser = [
  process.env.TREE_BROWSER,
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
].find((p) => p && fs.existsSync(p));
const chrome = spawn(browser, [
  '--headless=new', '--no-sandbox', '--disable-dev-shm-usage', '--hide-scrollbars',
  '--no-first-run', '--no-default-browser-check', '--force-device-scale-factor=1',
  '--use-angle=d3d11', `--remote-debugging-port=${DEBUG}`,
  `--user-data-dir=${path.join(os.tmpdir(), `lx-pine-${Date.now()}`)}`,
  '--window-size=1280,800', 'about:blank',
], { stdio: 'ignore' });
let ws;
try {
  let tab;
  for (let i = 0; i < 120; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${DEBUG}/json/list`)).json();
      tab = list.find((t) => t.type === 'page');
      if (tab) break;
    } catch { /* browser starting */ }
    await sleep(250);
  }
  if (!tab) throw new Error('CDP 未就绪');
  ws = new WebSocket(tab.webSocketDebuggerUrl);
  let id = 0;
  const pend = new Map();
  const uncaught = [];
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); }
    if (m.method === 'Runtime.exceptionThrown') uncaught.push(m.params?.exceptionDetails?.exception?.description || m.params?.exceptionDetails?.text);
  };
  await new Promise((r) => { ws.onopen = r; });
  const send = (method, params = {}) => new Promise((resolve) => {
    const i = ++id; pend.set(i, resolve); ws.send(JSON.stringify({ id: i, method, params }));
  });
  const ev = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text);
    return r.result?.result?.value;
  };
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/petal.html?auto` });
  let ready = false;
  for (let i = 0; i < 240; i++) {
    try {
      if (await ev('!!(window.__petal && __petal.assetLib.loaded && __petal.state().mode === "fly" && __petal.debug.land.buildQueue.length === 0)')) { ready = true; break; }
    } catch { /* navigating */ }
    await sleep(250);
  }
  if (!ready) throw new Error('场景未就绪');
  const target = JSON.parse(await ev(`(() => {
    const trees = [];
    for (const t of __petal.debug.land.tiles) {
      if (!t.trees) continue;
      for (const tr of t.trees) trees.push({ x: t.cx + tr.lx, z: t.cz + tr.lz, y: tr.h, s: tr.scale });
    }
    const avoid = [[-140,640],[640,-260],[560,480],[0,-700],[-260,180],[55,-545]];
    const ok = trees.filter((tr) => Math.min(...avoid.map((a) => Math.hypot(tr.x-a[0],tr.z-a[1]))) > 240);
    let best = null;
    for (const a of ok) {
      let n = 0, cx = 0, cz = 0;
      for (const b of ok) if (Math.hypot(a.x-b.x,a.z-b.z) < 45) { n++; cx += b.x; cz += b.z; }
      if (!best || n > best.n) best = { n, cx: cx/n, cz: cz/n };
    }
    let pick = null;
    for (const tr of ok) {
      const d = Math.hypot(tr.x-best.cx,tr.z-best.cz);
      if (!pick || d < pick.d) pick = { ...tr, d };
    }
    return JSON.stringify(pick);
  })()`));
  if (!target) throw new Error('没有找到目标松树');
  const height = D < 50 ? 3 : D < 200 ? 18 : 80;
  await ev(`(() => {
    const P = __petal;
    const x = ${target.x}, z = ${target.z + D};
    P.debug.flight.pos.set(x, P.surface(x,z) + ${height}, z);
    P.debug.flight.vel.set(0,0,0);
    for (const t of P.debug.land.tiles) if (t.trees) for (const tr of t.trees) tr.tier = -1;
    for (const tr of P.debug.land.farTrees) tr.tier = -1;
    P.pause(true);
    return true;
  })()`);
  await ev(`(() => {
    const P = __petal;
    for (let i = 0; i < 140; i++) P.debug.land.update(P.debug.flight.pos.x,P.debug.flight.pos.z,performance.now()/1000+i*0.2);
    return P.debug.land.buildQueue.length;
  })()`);
  const result = await ev(`(() => {
    const P = __petal;
    P.pause(true);
    for (const id of ['scr-pause','hud','boot']) document.getElementById(id)?.classList.add('hidden');
    document.getElementById('hud')?.classList.add('off');
    const f = P.debug.flight;
    const land = P.debug.land;
    const stage = P.debug.stage;
    land.update(f.pos.x, f.pos.z, performance.now()/1000 + 100);
    let targetTier = 'outside-active-grid';
    const counts = { near: 0, mid: 0, farForest: land.farForest.count };
    for (const t of land.tiles) {
      counts.near += t.pinesNear.count;
      counts.mid += t.pinesMid.count;
      if (!t.trees) continue;
      for (const tr of t.trees) {
        if (Math.hypot(t.cx+tr.lx-${target.x},t.cz+tr.lz-${target.z}) < 0.01) targetTier = ['near','mid','far'][tr.tier];
      }
    }
    let farMatch = false;
    const m = land.farForest.instanceMatrix.array;
    for (let i = 0; i < land.farForest.count; i++) {
      if (Math.hypot(m[i*16+12]-${target.x},m[i*16+14]-${target.z}) < 0.01) { farMatch = true; break; }
    }
    const cam = stage.camera;
    cam.position.set(0, f.pos.y, 0);
    cam.lookAt(0, ${target.y + 2}, ${-D});
    cam.fov = ${D > 300 ? 32 : 48};
    cam.updateProjectionMatrix();
    stage.update(0,0,8,{x:f.pos.x,z:f.pos.z},f,0.12);
    stage.renderer.info.autoReset = false;
    stage.renderer.info.reset();
    stage.render(0);
    const info = { calls: stage.renderer.info.render.calls, triangles: stage.renderer.info.render.triangles };
    stage.renderer.info.autoReset = true;
    return {
      distance: ${D}, target: { x: ${target.x}, y: ${target.y}, z: ${target.z} },
      targetTier, farMatch, counts, farTreeCount: land.farTrees.length,
      nearTrianglesPerTree: (land.pineNearGeo.index ? land.pineNearGeo.index.count : land.pineNearGeo.attributes.position.count) / 3,
      info,
      data: stage.renderer.domElement.toDataURL('image/png'),
    };
  })()`);
  const file = path.join(ROOT, 'shots', `w06-pine-${D}.png`);
  fs.writeFileSync(file, Buffer.from(result.data.split(',')[1], 'base64'));
  delete result.data;
  console.log(JSON.stringify(result, null, 2));
  console.log('shot', file);
  console.log('uncaught', JSON.stringify(uncaught));
} finally {
  if (ws) ws.close();
  chrome.kill();
  server.close();
}
