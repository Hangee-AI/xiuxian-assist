/**
 * 全岛树资产铺开验收（第二批）
 * - 固定机位：近林 / 山脊 / 谷地，桌面 1280×800 + 手机 390×844
 * - LOD 交接：同一棵树在 38/44/148/160m 四档截图
 * - 帧时间：自驱 rAF 渲染循环，报 p99（目标 ≤13ms）、draw calls、三角面
 * 输出 shots/tree-island-*.png、shots/tree-lod-*.png
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const PORT = Number(process.env.TREE_PORT || 5374);
const DEBUG = Number(process.env.TREE_DEBUG_PORT || 9390);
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
  '--headless=new', '--no-sandbox', '--use-angle=d3d11',
  '--disable-dev-shm-usage', '--hide-scrollbars',
  '--no-first-run', '--no-default-browser-check', '--force-device-scale-factor=1',
  '--disable-frame-rate-limit', '--disable-gpu-vsync',
  `--remote-debugging-port=${DEBUG}`,
  `--user-data-dir=${path.join(os.tmpdir(), `lx-treeisl-${Date.now()}`)}`,
  '--window-size=1280,800', 'about:blank',
], { stdio: 'ignore' });
process.on('exit', () => {
  try { chrome.kill(); } catch { /* 已退出 */ }
  try { server.close(); } catch { /* 已关闭 */ }
});

let tab;
for (let i = 0; i < 140; i++) {
  try {
    const list = await (await fetch(`http://127.0.0.1:${DEBUG}/json/list`)).json();
    tab = list.find((t) => t.type === 'page');
    if (tab) break;
  } catch { /* retry */ }
  await sleep(250);
}
console.log('cdp tab', tab ? tab.url : 'NONE', 'pid', chrome.pid);
if (!tab) { console.error('✗ CDP 未就绪'); chrome.kill(); process.exit(2); }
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
ws.onclose = () => {
  for (const [, resolve] of pend) resolve({ result: { exceptionDetails: { text: 'CDP 连接已关闭' } } });
  pend.clear();
};
ws.onerror = () => {
  for (const [, resolve] of pend) resolve({ result: { exceptionDetails: { text: 'CDP 连接错误' } } });
  pend.clear();
};
await Promise.race([
  new Promise((r) => { ws.onopen = r; }),
  new Promise((_, rej) => setTimeout(() => rej(new Error('CDP WebSocket 连接超时')), 15000)),
]);
const send = (m, p = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method: m, params: p })); });
const ev = async (x, timeout = 60000) => {
  const r = await Promise.race([
    send('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true }),
    new Promise((_, rej) => setTimeout(() => rej(new Error('CDP eval 超时')), timeout)),
  ]);
  if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text);
  return r.result?.result?.value;
};

await send('Page.enable');
await send('Runtime.enable');

const navigate = async (w, h, dpr, mobile) => {
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: dpr, mobile });
  await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/petal.html?auto` });
  const deadline = Date.now() + 150000;
  let ready = false;
  while (!ready && Date.now() < deadline) {
    try {
      const ok = await ev('!!(window.__petal && __petal.assetLib && __petal.assetLib.loaded && __petal.state().mode === "fly")', 20000);
      if (ok) { ready = true; break; }
    } catch { /* navigating */ }
    await sleep(300);
  }
  if (!ready) throw new Error(`场景未就绪 ${w}×${h}`);
  // 等自适应 DPR 稳定（canvas 宽度 3s 不变），否则采样窗口里会插入 resize 掉帧
  let lastW = -1;
  let stable = 0;
  for (let i = 0; i < 80; i++) {
    const cw = await ev('document.querySelector("canvas").width');
    if (cw === lastW) stable++;
    else { stable = 0; lastW = cw; }
    if (stable >= 6) break;
    await sleep(500);
  }
};

/** 页内：把玩家放到 px,pz，固定相机，渲染一帧并返回 png。 */
const shootAt = async (file, px, pz, camX, camY, camZ, tgtX, tgtY, tgtZ, windT = null) => {
  const data = await ev(`(() => {
    const P = __petal;
    P.pause(true);
    for (const id of ['scr-pause','hud','boot']) document.getElementById(id)?.classList.add('hidden');
    document.getElementById('hud')?.classList.add('off');
    const f = P.debug.flight;
    const land = P.debug.land;
    const stage = P.debug.stage;
    f.pos.set(${px.toFixed(2)}, P.surface(${px.toFixed(2)}, ${pz.toFixed(2)}) + 2, ${pz.toFixed(2)});
    const buildT0 = performance.now() / 1000;
    // 玩家飞行会不停换瓦片；固定机位下把重建队列走完，截图才是完整场景
    for (let i = 0; i < 240 && land.buildQueue.length; i++) land.update(${px.toFixed(2)}, ${pz.toFixed(2)}, buildT0 + i * 0.2);
    land.update(${px.toFixed(2)}, ${pz.toFixed(2)}, buildT0 + 60);
    const off = land.root.position;
    const cam = stage.camera;
    cam.position.set(${camX.toFixed(2)} + off.x, ${camY.toFixed(2)}, ${camZ.toFixed(2)} + off.z);
    cam.lookAt(${tgtX.toFixed(2)} + off.x, ${tgtY.toFixed(2)}, ${tgtZ.toFixed(2)} + off.z);
    cam.fov = 48;
    cam.updateProjectionMatrix();
    stage.update(0, 0, 8, { x: ${px.toFixed(2)}, z: ${pz.toFixed(2)} }, f, 0.12);
    ${windT != null ? `P.debug.updateTreeUniforms(${windT}, stage.sunDir);` : ''}
    stage.render(0);
    return stage.renderer.domElement.toDataURL('image/png');
  })()`);
  fs.writeFileSync(file, Buffer.from(String(data).split(',')[1], 'base64'));
  console.log('shot', path.basename(file));
};

/** 固定相机下自驱 rAF 渲染 3s，量帧时间与 draw call。 */
const measureAt = async (px, pz, camX, camY, camZ, tgtX, tgtY, tgtZ, seconds = 3) => {
  return JSON.parse(await ev(`(() => new Promise((resolve) => {
    const P = __petal;
    const f = P.debug.flight;
    const land = P.debug.land;
    const stage = P.debug.stage;
    f.pos.set(${px.toFixed(2)}, P.surface(${px.toFixed(2)}, ${pz.toFixed(2)}) + 2, ${pz.toFixed(2)});
    const buildT0 = performance.now() / 1000;
    // 玩家飞行会不停换瓦片；固定机位下把重建队列走完，截图才是完整场景
    for (let i = 0; i < 240 && land.buildQueue.length; i++) land.update(${px.toFixed(2)}, ${pz.toFixed(2)}, buildT0 + i * 0.2);
    land.update(${px.toFixed(2)}, ${pz.toFixed(2)}, buildT0 + 60);
    const off = land.root.position;
    const cam = stage.camera;
    cam.position.set(${camX.toFixed(2)} + off.x, ${camY.toFixed(2)}, ${camZ.toFixed(2)} + off.z);
    cam.lookAt(${tgtX.toFixed(2)} + off.x, ${tgtY.toFixed(2)}, ${tgtZ.toFixed(2)} + off.z);
    cam.fov = 48; cam.updateProjectionMatrix();
    stage.update(0, 0, 8, { x: ${px.toFixed(2)}, z: ${pz.toFixed(2)} }, f, 0.12);
    P.pause(true);
    // 暂停态主循环仍会每 160ms 补渲染一帧；采样期间临时把它掐掉，
    // 否则 p99 会落在「双渲染」的那一帧上，量到的是两帧成本。
    const realRender = stage.render.bind(stage);
    stage.render = () => {};
    const done = (result) => { stage.render = realRender; resolve(JSON.stringify(result)); };
    const frame = [];
    const renderMs = [];
    let warm = 0;
    let prev = 0;
    let t0 = 0;
    stage.renderer.info.autoReset = false;
    const loop = () => {
      const now = performance.now();
      // 先空转 50 帧：把首帧着色器编译 / 管线预热排除在采样外
      if (warm < 50) {
        warm++;
        realRender(1 / 60);
        requestAnimationFrame(loop);
        return;
      }
      if (!t0) {
        t0 = now;
        prev = now;
        stage.renderer.info.reset();
        realRender(1 / 60);
        requestAnimationFrame(loop);
        return;
      }
      if (now - t0 >= ${seconds * 1000}) {
        const sorted = frame.slice(2).sort((a, b) => a - b);
        const mean = frame.slice(2).reduce((a, b) => a + b, 0) / Math.max(1, frame.length - 2);
        const rSorted = renderMs.slice(2).sort((a, b) => a - b);
        stage.renderer.info.reset();
        realRender(0);
        done({
          frames: frame.length,
          avgMs: +mean.toFixed(2),
          avgFps: +(1000 / mean).toFixed(1),
          p99: +sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.99))].toFixed(2),
          renderP99: +rSorted[Math.min(rSorted.length - 1, Math.floor(rSorted.length * 0.99))].toFixed(2),
          drawCalls: stage.renderer.info.render.calls,
          triangles: stage.renderer.info.render.triangles,
          gpu: (() => {
            const gl = stage.renderer.getContext();
            const ext = gl.getExtension('WEBGL_debug_renderer_info');
            return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'unknown';
          })(),
        });
        return;
      }
      frame.push(now - prev);
      prev = now;
      stage.renderer.info.reset();
      const rs = performance.now();
      realRender(1 / 60);
      renderMs.push(performance.now() - rs);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }))()`));
};

const treeStats = async (targetX, targetZ) => JSON.parse(await ev(`(() => {
  const P = __petal;
  const land = P.debug.land;
  const by = { pine: { near: 0, mid: 0, far: 0 }, broadleaf: { near: 0, mid: 0, far: 0 }, dead: { near: 0, mid: 0, far: 0 } };
  const variantIndex = [];
  for (const t of land.tiles) {
    if (!t.trees) continue;
    for (const tr of t.trees) {
      const k = tr.species;
      if (tr.tier === 0) by[k].near++;
      else if (tr.tier === 1) by[k].mid++;
    }
  }
  for (const k of ['pine', 'broadleaf', 'dead']) by[k].far = land.farForests[k].count;
  let targetTier = -1;
  for (const t of land.tiles) {
    if (!t.trees) continue;
    for (const tr of t.trees) {
      if (Math.hypot(t.cx + tr.lx - ${targetX}, t.cz + tr.lz - ${targetZ}) < 0.05) targetTier = tr.tier;
    }
  }
  return JSON.stringify({
    by, targetTier,
    variants: land.treeVariants.length,
    farTreeTotal: land.farTrees.length,
  });
})()`));

// ---------- 开场，取树点 ----------
await navigate(1280, 800, 1, false);
// 首页加载时玩家一直在飞，瓦片中心会漂；先钉在一个固定点，树点与机位才可复现
await ev(`(() => {
  const P = __petal;
  P.pause(true);
  P.debug.flight.vel.set(0, 0, 0);
  P.debug.flight.pos.set(0, P.surface(0, 300) + 8, 300);
  const t0 = performance.now() / 1000;
  for (let i = 0; i < 240 && P.debug.land.buildQueue.length; i++) P.debug.land.update(0, 300, t0 + i * 0.2);
  return P.debug.land.buildQueue.length;
})()`);
const treeRaw = await ev(`(() => {
  const out = [];
  for (const t of __petal.debug.land.tiles) {
    if (!t.trees) continue;
    for (const tr of t.trees) out.push({ x: t.cx + tr.lx, z: t.cz + tr.lz, y: tr.h, s: tr.scale, k: tr.species });
  }
  return JSON.stringify(out);
})()`);
const trees = JSON.parse(treeRaw);
const avoid = [[-140, 640], [640, -260], [560, 480], [0, -700], [-260, 180], [55, -545], [1100, 700]];
const clearOf = (t) => Math.min(...avoid.map((a) => Math.hypot(t.x - a[0], t.z - a[1]))) > 220;

function cluster(list, radius = 44) {
  let best = null;
  for (const a of list) {
    let n = 0, sx = 0, sz = 0, sy = 0;
    for (const b of list) {
      if (Math.hypot(a.x - b.x, a.z - b.z) < radius) { n++; sx += b.x; sz += b.z; sy += b.y; }
    }
    if (!best || n > best.n) best = { n, x: sx / n, z: sz / n, y: sy / n };
  }
  return best;
}

const safe = trees.filter(clearOf).sort((a, b) => a.y - b.y);
console.log('trees', trees.length, 'safe', safe.length, 'yRange', safe.length ? [safe[0].y, safe[safe.length - 1].y] : null);
const lowPool = safe.filter((t) => t.y > 8.5 && t.y < 16);
const ridgePool = safe.filter((t) => t.y > 28);
const groveBase = cluster(lowPool.length > 12 ? lowPool : safe);
// 近景机位优先找一棵枯木当主角：保证三种树同框可辨，背景还有松/阔叶。
let hero = null;
for (const a of safe.filter((t) => t.k === 'dead')) {
  let n = 0;
  for (const b of safe) if (Math.hypot(a.x - b.x, a.z - b.z) < 45) n++;
  if (!hero || n > hero.n) hero = { x: a.x, z: a.z, y: a.y, n };
}
const grove = hero || groveBase;
const ridge = cluster(ridgePool.length > 8 ? ridgePool : safe.slice(-60));
const valley = cluster(safe.filter((t) => t.y >= 8.5 && t.y < 12.5));
if (!grove || !ridge || !valley) throw new Error('找不到三个机位的树簇');
console.log('clusters', JSON.stringify({ grove, ridge, valley }));

const ground = (x, z) => ev(`__petal.surface(${x.toFixed(2)}, ${z.toFixed(2)})`);

/** 找到簇中心附近的一棵目标树，作为同机位对照。 */
const nearestTree = (c) => {
  let t = null;
  for (const tr of trees) {
    if (!clearOf(tr)) continue;
    const d = Math.hypot(tr.x - c.x, tr.z - c.z);
    if (!t || d < t.d) t = { ...tr, d };
  }
  return t;
};

const rows = [];
const capture = async (dev, label, c, camOff, lookAt, file) => {
  const gy = await ground(c.x + camOff[0], c.z + camOff[2]);
  const camY = Math.max(gy + camOff[1], c.y + camOff[1]);
  await shootAt(file, c.x, c.z, c.x + camOff[0], camY, c.z + camOff[2], c.x + lookAt[0], c.y + lookAt[1], c.z + lookAt[2]);
  // 同一机位采 3 段取中位，压掉外部进程抢 GPU / 系统调度的孤立尖峰
  const samples = [];
  for (let k = 0; k < 3; k++) {
    samples.push(await measureAt(c.x, c.z, c.x + camOff[0], camY, c.z + camOff[2], c.x + lookAt[0], c.y + lookAt[1], c.z + lookAt[2], 2));
  }
  samples.sort((a, b) => a.p99 - b.p99);
  const m = { ...samples[1], p99max: samples[2].p99, renderP99max: samples[2].renderP99 };  // 中位样本
  rows.push({ dev: dev.id, scene: label, ...m });
  const stats = await treeStats(c.x, c.z);
  console.log(`${dev.id} ${label}: p99 ${m.p99}ms (max ${m.p99max}) · render ${m.renderP99}/${m.renderP99max} · avg ${m.avgFps}fps · calls ${m.drawCalls} · tri ${m.triangles} · near/mid/far ${JSON.stringify(stats.by)}`);
  return { m, stats };
};

// ---------- 桌面三机位 ----------
const desktop = { id: 'desktop', name: '桌面 1280×800' };
// 近景机位：站在枯木前，把最近的松放到背景里，三种树同框。
let nearOff = [11, 3.6, 13];
const pineNear = safe
  .filter((t) => t.k === 'pine')
  .sort((a, b) => Math.hypot(a.x - grove.x, a.z - grove.z) - Math.hypot(b.x - grove.x, b.z - grove.z))[0];
if (pineNear) {
  const dx = pineNear.x - grove.x;
  const dz = pineNear.z - grove.z;
  const l = Math.hypot(dx, dz);
  if (l > 3) nearOff = [-(dx / l) * 14, 3.6, -(dz / l) * 14];
}
const nearLook = [0, 3.6, 0];
const nearCamGround = await ground(grove.x + nearOff[0], grove.z + nearOff[2]);
const nearCamY = Math.max(nearCamGround + nearOff[1], grove.y + nearOff[1]);
const nearShot = await capture(desktop, '近林', grove, nearOff, nearLook, path.join(ROOT, 'shots/tree-island-near.png'));
// 山脊机位：挑一棵周围有空地的松，再找 24 个方向里最不挡镜头的一个机位
let ridgePine = null;
let ridgeScore = -Infinity;
for (const p of safe) {
  if (p.k !== 'pine' || p.y < 16) continue;
  const dRidge = Math.hypot(p.x - ridge.x, p.z - ridge.z);
  if (dRidge > 90) continue;
  let clear = 99;
  for (const b of safe) {
    if (b === p) continue;
    clear = Math.min(clear, Math.hypot(b.x - p.x, b.z - p.z));
  }
  const score = Math.min(clear, 14) * 3 - dRidge * 0.05 + p.s * 2;
  if (score > ridgeScore) { ridgeScore = score; ridgePine = p; }
}
const ridgeAnchor = ridgePine ? { x: ridgePine.x, z: ridgePine.z, y: ridgePine.y } : ridge;
let ridgeOff = [12, 3.2, 14];
let ridgeBest = -1;
for (let i = 0; i < 24; i++) {
  const a = (i / 24) * Math.PI * 2;
  const cx = ridgeAnchor.x + Math.cos(a) * 15;
  const cz = ridgeAnchor.z + Math.sin(a) * 15;
  let minD = 99;
  for (const t of safe) {
    if (Math.hypot(t.x - ridgeAnchor.x, t.z - ridgeAnchor.z) < 1) continue;
    minD = Math.min(minD, Math.hypot(t.x - cx, t.z - cz));
  }
  if (minD > ridgeBest) {
    ridgeBest = minD;
    ridgeOff = [Math.cos(a) * 15, 3.2, Math.sin(a) * 15];
  }
}
const ridgeLook = [0, 4.4, 0];
await capture(desktop, '山脊', ridgeAnchor, ridgeOff, ridgeLook, path.join(ROOT, 'shots/tree-island-ridge.png'));
// 谷地机位：从谷底草甸回望坡上的树线，距离约 55–70m，前景是花海、中景是林
const dvx = valley.x - grove.x;
const dvz = valley.z - grove.z;
const dl = Math.max(1, Math.hypot(dvx, dvz));
const valleyAnchor = {
  x: grove.x + (dvx / dl) * 55,
  z: grove.z + (dvz / dl) * 55,
  y: 0,
};
valleyAnchor.y = await ground(valleyAnchor.x, valleyAnchor.z);
const valleyOff = [(dvx / dl) * 14, 6.5, (dvz / dl) * 14];
const valleyLook = [-(dvx / dl) * 55, 2.5, -(dvz / dl) * 55];
await capture(desktop, '谷地', valleyAnchor, valleyOff, valleyLook, path.join(ROOT, 'shots/tree-island-valley.png'));
// 风动三相：同一机位、同一光照，只改树的 uTime，证明实例化后叶簇仍在摆。
for (let i = 0; i < 3; i++) {
  await shootAt(
    path.join(ROOT, `shots/tree-wind-${i}.png`),
    grove.x, grove.z,
    grove.x + nearOff[0], nearCamY, grove.z + nearOff[2],
    grove.x + nearLook[0], grove.y + nearLook[1], grove.z + nearLook[2],
    0.4 + i * 0.55
  );
}

// ---------- LOD 交接：同一棵树，玩家距离 38/48/148/160 ----------
const target = nearestTree(grove);
const handoff = [];
for (const d of [38, 48, 148, 160]) {
  const px = target.x;
  const pz = target.z + d;
  const py = await ground(px, pz);
  const camY = Math.max(py + 6, target.y + 4);
  const file = path.join(ROOT, `shots/tree-lod-${d}.png`);
  await shootAt(file, px, pz, px, camY, pz - 8, target.x, target.y + 3.4, target.z);
  const stats = await treeStats(target.x, target.z);
  handoff.push({ d, tier: stats.targetTier, stats });
  console.log(`lod ${d}m: targetTier ${stats.targetTier} · ${JSON.stringify(stats.by)}`);
}

// ---------- 手机三机位 ----------
await navigate(390, 844, 2, true);
await ev(`(() => {
  const P = __petal;
  P.pause(true);
  P.debug.flight.vel.set(0, 0, 0);
  P.debug.flight.pos.set(0, P.surface(0, 300) + 8, 300);
  const t0 = performance.now() / 1000;
  for (let i = 0; i < 240 && P.debug.land.buildQueue.length; i++) P.debug.land.update(0, 300, t0 + i * 0.2);
  return true;
})()`);
const mobile = { id: 'mobile', name: '手机 390×844' };
await capture(mobile, '近林', grove, nearOff, nearLook, path.join(ROOT, 'shots/tree-island-near-mobile.png'));
await capture(mobile, '山脊', ridgeAnchor, ridgeOff, ridgeLook, path.join(ROOT, 'shots/tree-island-ridge-mobile.png'));
await capture(mobile, '谷地', valleyAnchor, valleyOff, valleyLook, path.join(ROOT, 'shots/tree-island-valley-mobile.png'));

await send('Emulation.clearDeviceMetricsOverride');
ws.close();
chrome.kill();
server.close();

console.log('\n| 设备 | 机位 | 平均 FPS | p99 帧时间 | p99 最差样本 | 渲染 p99 | draw calls | 三角面 |');
console.log('|---|---|---|---|---|---|---|---|');
for (const r of rows) console.log(`| ${r.dev} | ${r.scene} | ${r.avgFps} | ${r.p99} ms | ${r.p99max} ms | ${r.renderP99} ms | ${r.drawCalls} | ${r.triangles} |`);
const worst = Math.max(...rows.map((r) => r.p99));
console.log(`\nworst p99 ${worst.toFixed(2)} ms（目标 ≤13）· desktop near stats ${JSON.stringify(nearShot.stats.by)}`);
console.log('handoff', JSON.stringify(handoff.map((h) => ({ d: h.d, tier: h.tier }))));
console.log('uncaught', JSON.stringify(uncaught));
