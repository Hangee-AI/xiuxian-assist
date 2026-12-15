/* W-05 固定机位 A/B：同页同相机，关闭/开启层理各 480 帧。
 * uniform 切换不触发 shader 重编译；主循环 render/update 冻结，避免两组工作量不同。
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const PORT = Number(process.env.AB_PORT || 5412);
const DEBUG = Number(process.env.AB_DEBUG_PORT || 9412);
const FRAMES = Number(process.env.AB_FRAMES || 480);
const SECONDS = Number(process.env.AB_SECONDS || 0);
const WARM_SECONDS = Number(process.env.AB_WARM_SECONDS || (SECONDS > 0 ? 8 : 0));
const WARM_FPS = Number(process.env.AB_WARM_FPS || 30);
const SHADOW = process.env.AB_SHADOW === '1';
const HIT_ARC = process.env.AB_HIT === '1';
const CAMERA = process.env.AB_CAMERA || 'flower';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.glb': 'model/gltf-binary', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  const rel = decodeURIComponent(req.url.split('?')[0]);
  const file = path.join(DIST, rel === '/' ? 'petal.html' : rel);
  if (!file.startsWith(DIST)) { res.writeHead(403); res.end(); return; }
  fs.readFile(file, (e, data) => {
    if (e) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
    res.end(data);
  });
});
await new Promise((r) => server.listen(PORT, '127.0.0.1', r));
const browser = [process.env.AB_BROWSER, 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'].find((p) => p && fs.existsSync(p));
const chrome = spawn(browser, [
  '--headless=new', '--no-sandbox', '--disable-dev-shm-usage', '--hide-scrollbars',
  '--no-first-run', '--no-default-browser-check', '--force-device-scale-factor=1',
  '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows',
  '--disable-frame-rate-limit', '--disable-gpu-vsync', '--use-angle=d3d11',
  `--remote-debugging-port=${DEBUG}`, `--user-data-dir=${path.join(os.tmpdir(), `lx-strata-ab-${Date.now()}`)}`,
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
    } catch { /* starting */ }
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
  const setup = await ev(`(() => {
    const P = __petal;
    P.pause(true);
    const f = P.debug.flight, land = P.debug.land, stage = P.debug.stage;
    window.__abContextEvents = [];
    stage.renderer.domElement.addEventListener('webglcontextlost', () => window.__abContextEvents.push('lost'));
    stage.renderer.domElement.addEventListener('webglcontextrestored', () => window.__abContextEvents.push('restored'));
    stage.setShafts(true);
    stage.renderer.shadowMap.enabled = ${SHADOW};
    stage.renderer.shadowMap.needsUpdate = true;
    stage.moonLight.castShadow = ${SHADOW};
    if (${CAMERA === 'cliff'}) f.pos.set(140.55484417403346,30.468546649647053,-1333.269760053941);
    else f.pos.set(-230, P.surface(-230,180) + 55, 180);
    f.vel.set(0,0,0);
    for (let i = 0; i < 140; i++) land.update(f.pos.x,f.pos.z,performance.now()/1000+i*0.2);
    for (const id of ['scr-pause','hud','boot']) document.getElementById(id)?.classList.add('hidden');
    document.getElementById('hud')?.classList.add('off');
    stage.update(0,0,8,{x:f.pos.x,z:f.pos.z},f,0.12);
    const cam = stage.camera;
    if (${CAMERA === 'cliff'}) {
      cam.position.set(0,30.468546649647053,0);
      cam.lookAt(-4.55484417403346,22.468546649647053,29.269760053941);
      cam.fov = 32;
    } else {
      cam.position.set(35,45,55);
      cam.lookAt(0,5,0);
      cam.fov = 55;
    }
    cam.updateProjectionMatrix();
    const render = stage.render.bind(stage);
    window.__abRender = render;
    stage.render = () => {};
    stage.update = () => {};
    for (let i = 0; i < 4; i++) render(0);
    if (${HIT_ARC}) {
      P.debug.trail.hitT = Infinity;
      P.debug.trail.updateHitArc(performance.now()/1000,f);
    }
    return {
      hitArc: P.debug.trail.arc.visible,
      groundKey: land.tiles[0].terrain.material.customProgramCacheKey(),
      strata: land.strataUniform.value,
      shafts: stage.shafts.enabled,
      shadow: stage.renderer.shadowMap.enabled,
      dpr: stage.renderer.getPixelRatio(),
      programs: stage.renderer.info.programs.length,
      contextLost: stage.renderer.getContext().isContextLost(),
    };
  })()`);
  console.log('setup', JSON.stringify(setup));
  if (setup.contextLost) throw new Error('场景初始化后 WebGL context 已丢失');
  const results = {};
  if (process.env.AB_ALTERNATE === '1') {
    const both = await ev(`(async () => {
      const land = __petal.debug.land, stage = __petal.debug.stage, render = window.__abRender;
      const samples = [ [], [] ];
      for (let i = 0; i < 90; i++) { await new Promise(requestAnimationFrame); render(0); }
      let prev = performance.now();
      stage.renderer.info.autoReset = false;
      for (let i = 0; i < ${FRAMES * 2}; i++) {
        const enabled = i & 1;
        land.strataUniform.value = enabled;
        await new Promise(requestAnimationFrame);
        const now = performance.now();
        samples[enabled].push(now - prev);
        prev = now;
        stage.renderer.info.reset();
        render(1/60);
      }
      const stat = (a, enabled) => {
        const sorted = a.slice().sort((x,y) => x-y);
        const mean = a.reduce((x,y) => x+y,0) / a.length;
        const worst = a.slice().sort((x,y) => y-x).slice(0,Math.max(1,Math.floor(a.length*0.01)));
        land.strataUniform.value = enabled;
        stage.renderer.info.reset();
        render(0);
        return {
          enabled, frames: a.length, avgFps: 1000/mean, avgMs: mean,
          p50: sorted[Math.floor(sorted.length*0.50)], p99: sorted[Math.floor(sorted.length*0.99)],
          max: sorted[sorted.length-1], low1: 1000/(worst.reduce((x,y) => x+y,0)/worst.length),
          calls: stage.renderer.info.render.calls, triangles: stage.renderer.info.render.triangles,
          programs: stage.renderer.info.programs.length, strata: land.strataUniform.value,
          contextLost: stage.renderer.getContext().isContextLost(),
          image: stage.renderer.domElement.toDataURL('image/png'),
        };
      };
      return { off: stat(samples[0],0), on: stat(samples[1],1) };
    })()`);
    for (const key of ['off','on']) {
      const result = both[key];
      const image = result.image;
      delete result.image;
      results[key] = result;
      fs.writeFileSync(path.join(ROOT, 'shots', `strata-${CAMERA}-${key}.png`), Buffer.from(image.split(',')[1], 'base64'));
      console.log(key.toUpperCase(), JSON.stringify(result));
    }
  } else {
    const order = (process.env.AB_ORDER || 'off,on').split(',').map((s) => s.trim() === 'on' ? 1 : 0);
    for (const enabled of order) {
      const result = await ev(`(async () => {
        const land = __petal.debug.land, stage = __petal.debug.stage, render = window.__abRender;
        land.strataUniform.value = ${enabled};
        if (${WARM_SECONDS > 0}) {
          const warmStart = performance.now();
          let warmPrev = 0;
          while (performance.now() - warmStart < ${WARM_SECONDS * 1000}) {
            await new Promise(requestAnimationFrame);
            const warmNow = performance.now();
            if (warmNow - warmPrev < 1000 / ${WARM_FPS}) continue;
            warmPrev = warmNow;
            render(0);
          }
        } else {
          for (let i = 0; i < 90; i++) { await new Promise(requestAnimationFrame); render(0); }
        }
        stage.renderer.info.autoReset = false;
        stage.renderer.info.reset();
        render(0);
        const programsStart = stage.renderer.info.programs.length;
        const callsStart = stage.renderer.info.render.calls;
        const trianglesStart = stage.renderer.info.render.triangles;
        const samples = [];
        const renderSamples = [];
        const longFrames = [];
        let prev = performance.now();
        stage.renderer.info.autoReset = false;
        const measureStart = performance.now();
        for (let i = 0; i < ${SECONDS > 0 ? 'Infinity' : FRAMES}; i++) {
          await new Promise(requestAnimationFrame);
          const now = performance.now();
          if (${SECONDS > 0} && now - measureStart >= ${SECONDS * 1000}) { prev = now; break; }
          const frameMs = now - prev;
          samples.push(frameMs);
          prev = now;
          stage.renderer.info.reset();
          const renderStart = performance.now();
          render(1/60);
          const renderMs = performance.now() - renderStart;
          renderSamples.push(renderMs);
          if (frameMs > 13) longFrames.push({ i, frameMs, renderMs });
        }
        stage.renderer.info.reset();
        render(0);
        const gl = stage.renderer.getContext();
        const centerPixels = new Uint8Array(4 * 64);
        gl.readPixels(Math.floor(gl.drawingBufferWidth / 2) - 4, Math.floor(gl.drawingBufferHeight / 2) - 4, 8, 8, gl.RGBA, gl.UNSIGNED_BYTE, centerPixels);
        let centerLuma = 0;
        for (let i = 0; i < 64; i++) centerLuma += centerPixels[i * 4] + centerPixels[i * 4 + 1] + centerPixels[i * 4 + 2];
        centerLuma /= 64 * 3;
        const sorted = samples.slice().sort((a,b) => a-b);
        const mean = samples.reduce((a,b) => a+b,0) / samples.length;
        const worst = samples.slice().sort((a,b) => b-a).slice(0,Math.max(1,Math.floor(samples.length*0.01)));
        return {
          enabled: ${enabled}, frames: samples.length,
          programsStart, callsStart, trianglesStart,
          avgFps: 1000/mean, avgMs: mean,
          p50: sorted[Math.floor(sorted.length*0.50)], p99: sorted[Math.floor(sorted.length*0.99)],
          renderP99: renderSamples.slice().sort((a,b) => a-b)[Math.floor(renderSamples.length*0.99)],
          topLong: longFrames.sort((a,b) => b.frameMs-a.frameMs).slice(0,12),
          max: sorted[sorted.length-1], low1: 1000/(worst.reduce((a,b) => a+b,0)/worst.length),
          calls: stage.renderer.info.render.calls, triangles: stage.renderer.info.render.triangles,
          programs: stage.renderer.info.programs.length, strata: land.strataUniform.value,
          contextLost: gl.isContextLost(), contextEvents: window.__abContextEvents.slice(), centerLuma,
          image: stage.renderer.domElement.toDataURL('image/png'),
        };
      })()`);
      const image = result.image;
      delete result.image;
      if (result.contextLost || result.contextEvents.length || result.centerLuma < 1 || result.programs !== result.programsStart || result.calls !== result.callsStart || result.triangles !== result.trianglesStart) {
        throw new Error(`无效样本：contextLost=${result.contextLost} events=${result.contextEvents} luma=${result.centerLuma} programs=${result.programsStart}→${result.programs} calls=${result.callsStart}→${result.calls} tri=${result.trianglesStart}→${result.triangles}`);
      }
      results[enabled ? 'on' : 'off'] = result;
      fs.writeFileSync(path.join(ROOT, 'shots', `strata-${CAMERA}-${enabled ? 'on' : 'off'}.png`), Buffer.from(image.split(',')[1], 'base64'));
      console.log(enabled ? 'ON ' : 'OFF', JSON.stringify(result));
    }
  }
  const off = results.off, on = results.on;
  const delta = off && on ? { avgMs: on.avgMs - off.avgMs, p99Ms: on.p99 - off.p99, avgPct: (on.avgMs / off.avgMs - 1) * 100 } : null;
  const report = { camera: CAMERA, alternating: process.env.AB_ALTERNATE === '1', framesPerSide: FRAMES, seconds: SECONDS, setup, off, on, delta, uncaught };
  fs.writeFileSync(path.join(ROOT, 'shots', `strata-ab-${CAMERA}.json`), JSON.stringify(report, null, 2));
  console.log('DELTA', JSON.stringify(delta));
  console.log('uncaught', JSON.stringify(uncaught));
} finally {
  if (ws) ws.close();
  chrome.kill();
  server.close();
}
