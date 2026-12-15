/* 帧时间尖峰取证：同机位 × 三档后处理 × 多轮。
 * 不改游戏源码；在页面里包装 rAF / land.update / stage.render，并抓 CDP trace。
 * 输出 shots/frame-spikes/*.json：逐帧分布、CPU callback、GC/编译/上传/长任务。
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const OUT = path.join(ROOT, 'shots', 'frame-spikes');
fs.mkdirSync(OUT, { recursive: true });
const PORT = Number(process.env.SPIKE_PORT || 5410);
const DEBUG = Number(process.env.SPIKE_DEBUG_PORT || 9410);
const DURATION = Number(process.env.DURATION || 8000);
const RUNS = Number(process.env.RUNS || 3);
const SCENES = (process.env.SCENES || 'flower,sword').split(',');
const MODES = (process.env.MODES || 'off,lut,full').split(',');
const POS = { flower: [-60, 420, 22], sword: [640, -260, 24] };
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

const browser = [
  process.env.SPIKE_BROWSER,
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
].find((p) => p && fs.existsSync(p));
const chrome = spawn(browser, [
  '--headless=new', '--no-sandbox', '--disable-dev-shm-usage', '--hide-scrollbars',
  '--no-first-run', '--no-default-browser-check', '--force-device-scale-factor=1',
  '--use-angle=d3d11', `--remote-debugging-port=${DEBUG}`,
  `--user-data-dir=${path.join(os.tmpdir(), `lx-spike-${Date.now()}`)}`,
  '--window-size=1280,800', 'about:blank',
], { stdio: 'ignore' });

let ws;
const trace = [];
const eventWaiters = new Map();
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
    if (m.method === 'Tracing.dataCollected') trace.push(...m.params.value);
    if (m.method === 'Tracing.tracingComplete' || m.method === 'Tracing.bufferUsage') {
      const list = eventWaiters.get(m.method);
      if (list) { for (const r of list) r(m.params); eventWaiters.delete(m.method); }
    }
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
  const waitEvent = (name) => new Promise((resolve) => {
    const list = eventWaiters.get(name) || []; list.push(resolve); eventWaiters.set(name, list);
  });
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Performance.enable');

  const stats = (frames) => {
    const ds = frames.map((f) => f.dt).slice(2).sort((a, b) => a - b);
    const pick = (p) => ds[Math.min(ds.length - 1, Math.floor(ds.length * p))] || 0;
    const mean = ds.reduce((a, b) => a + b, 0) / Math.max(1, ds.length);
    return {
      frames: ds.length, avgMs: +mean.toFixed(2), avgFps: +(1000 / mean).toFixed(1),
      p95Ms: +pick(0.95).toFixed(2), p99Ms: +pick(0.99).toFixed(2),
      low1Fps: +(1000 / pick(0.99)).toFixed(1), maxMs: +(ds.at(-1) || 0).toFixed(2),
      over33: ds.filter((d) => d > 33.3).length,
    };
  };
  const metricMap = (m) => Object.fromEntries((m.result?.metrics || []).map((x) => [x.name, x.value]));
  const summarizeTrace = (all) => {
    const byName = {};
    const long = [];
    const gc = [];
    const compileUpload = [];
    for (const e of all) {
      if (!e.dur) continue;
      const b = byName[e.name] || (byName[e.name] = { name: e.name, count: 0, totalMs: 0, maxMs: 0 });
      b.count++; b.totalMs += e.dur / 1000; b.maxMs = Math.max(b.maxMs, e.dur / 1000);
      const item = { name: e.name, tsMs: +(e.ts / 1000).toFixed(2), durMs: +(e.dur / 1000).toFixed(2), cat: e.cat, pid: e.pid, tid: e.tid };
      if (e.dur >= 2000) long.push(item);
      if (/gc/i.test(e.name)) gc.push(item);
      if (/shader|program|compile|link|texture|teximage|upload/i.test(e.name)) compileUpload.push(item);
    }
    for (const b of Object.values(byName)) { b.totalMs = +b.totalMs.toFixed(2); b.maxMs = +b.maxMs.toFixed(2); }
    return {
      topTotal: Object.values(byName).sort((a, b) => b.totalMs - a.totalMs).slice(0, 30),
      topLong: long.sort((a, b) => b.durMs - a.durMs).slice(0, 80),
      gc: { count: gc.length, totalMs: +gc.reduce((a, b) => a + b.durMs, 0).toFixed(2), events: gc.slice(0, 80) },
      compileUpload: { count: compileUpload.length, events: compileUpload.slice(0, 100) },
    };
  };

  const allResults = [];
  for (const scene of SCENES) {
    for (const mode of MODES) {
      for (let run = 1; run <= RUNS; run++) {
        const p = POS[scene];
        await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/petal.html?auto&pos=${p.join(',')}` });
        let ready = false;
        for (let i = 0; i < 160; i++) {
          try { if (await ev('!!(window.__petal && __petal.assetLib.loaded && __petal.state().mode === "fly")')) { ready = true; break; } } catch { /* navigating */ }
          await sleep(250);
        }
        if (!ready) throw new Error(`${scene}/${mode}/r${run} 未就绪`);
        await ev(`(() => {
          const st = __petal.debug.stage;
          st.lutPass.enabled = ${mode !== 'off'};
          st.setShafts(${mode === 'full'});
          return true;
        })()`);
        await sleep(3000);
        await ev(`(() => {
          const P = window.__spikeProbe = { raf: [], render: [], land: [], build: [] };
          const st = __petal.debug.stage;
          const land = __petal.debug.land;
          const origRaf = window.requestAnimationFrame.bind(window);
          window.requestAnimationFrame = (cb) => origRaf((t) => {
            const s = performance.now();
            try { return cb(t); }
            finally { P.raf.push({ name: cb.name || 'anonymous', start: s, cost: performance.now() - s }); }
          });
          const origRender = st.render.bind(st);
          st.render = (...args) => { const s = performance.now(); try { return origRender(...args); } finally { P.render.push({ start: s, cost: performance.now() - s }); } };
          if (land) {
            const origLand = land.update.bind(land);
            land.update = (...args) => { const s = performance.now(); try { return origLand(...args); } finally { P.land.push({ start: s, cost: performance.now() - s }); } };
            const origBuild = land.build.bind(land);
            land.build = (...args) => { const s = performance.now(); try { return origBuild(...args); } finally { P.build.push({ start: s, cost: performance.now() - s, cx: args[1], cz: args[2] }); } };
          }
          return true;
        })()`);
        const m0 = metricMap(await send('Performance.getMetrics'));
        trace.length = 0;
        await send('Tracing.start', {
          transferMode: 'ReportEvents',
          traceConfig: { recordMode: 'recordAsMuchAsPossible', includedCategories: [
            'devtools.timeline', 'disabled-by-default-devtools.timeline', 'disabled-by-default-devtools.timeline.frame',
            'blink.user_timing', 'gpu', 'v8', 'disabled-by-default-v8.gc',
          ] },
        });
        const frames = await ev(`(() => new Promise((resolve) => {
          const frames = [];
          let t0 = 0, last = 0;
          const step = (t) => {
            if (!t0) { t0 = t; last = t; requestAnimationFrame(step); return; }
            const st = __petal.debug.stage;
            frames.push({
              t, dt: t - last,
              heap: performance.memory ? performance.memory.usedJSHeapSize : 0,
              programs: st.renderer.info.programs.length,
              textures: st.renderer.info.memory.textures,
              geometries: st.renderer.info.memory.geometries,
            });
            if (t - last > 33.3) performance.mark('frame-spike');
            last = t;
            if (t - t0 < ${DURATION}) requestAnimationFrame(step);
            else resolve(frames);
          };
          requestAnimationFrame(step);
        }))()`);
        const m1 = metricMap(await send('Performance.getMetrics'));
        const complete = waitEvent('Tracing.tracingComplete');
        await send('Tracing.end');
        await complete;
        const probe = await ev('({ raf: __spikeProbe.raf, render: __spikeProbe.render, land: __spikeProbe.land, build: __spikeProbe.build })');
        const traceSummary = summarizeTrace(trace);
        const spikes = frames.filter((f) => f.dt > 33.3).map((f) => {
          const near = (arr) => arr.filter((x) => x.start >= f.t - f.dt - 4 && x.start <= f.t + 4).sort((a, b) => b.cost - a.cost).slice(0, 4);
          const traceNear = traceSummary.topLong.filter((e) => e.tsMs >= f.t - f.dt - 10 && e.tsMs <= f.t + 10).slice(0, 10);
          return { ...f, raf: near(probe.raf), render: near(probe.render), land: near(probe.land), build: near(probe.build), traceNear };
        });
        const result = {
          scene, mode, run, stats: stats(frames), spikes,
          metricsDelta: {
            TaskDuration: +((m1.TaskDuration || 0) - (m0.TaskDuration || 0)).toFixed(3),
            ScriptDuration: +((m1.ScriptDuration || 0) - (m0.ScriptDuration || 0)).toFixed(3),
            LayoutDuration: +((m1.LayoutDuration || 0) - (m0.LayoutDuration || 0)).toFixed(3),
            RecalcStyleDuration: +((m1.RecalcStyleDuration || 0) - (m0.RecalcStyleDuration || 0)).toFixed(3),
            JSHeapUsedSize: m1.JSHeapUsedSize,
          },
          cpuTotals: {
            rafMs: +probe.raf.reduce((a, b) => a + b.cost, 0).toFixed(1),
            renderMs: +probe.render.reduce((a, b) => a + b.cost, 0).toFixed(1),
            landMs: +probe.land.reduce((a, b) => a + b.cost, 0).toFixed(1),
            buildMs: +probe.build.reduce((a, b) => a + b.cost, 0).toFixed(1),
            buildCount: probe.build.length,
            buildMaxMs: +Math.max(0, ...probe.build.map((b) => b.cost)).toFixed(1),
          },
          trace: traceSummary,
          frames,
        };
        const file = path.join(OUT, `${scene}-${mode}-r${run}.json`);
        fs.writeFileSync(file, JSON.stringify(result));
        allResults.push({ scene, mode, run, ...result.stats, spikes: result.spikes.length, trace: file });
        console.log(`${scene} ${mode} r${run}: avg ${result.stats.avgFps}fps · 1%low ${result.stats.low1Fps} · p99 ${result.stats.p99Ms}ms · max ${result.stats.maxMs}ms · spikes ${spikes.length} · build ${result.cpuTotals.buildCount}/max${result.cpuTotals.buildMaxMs}ms · GC ${result.trace.gc.count}/${result.trace.gc.totalMs}ms · shader/upload events ${result.trace.compileUpload.count}`);
        for (const s of spikes.slice(0, 3)) console.log(`  spike ${s.dt.toFixed(1)}ms @${s.t.toFixed(0)} raf=${s.raf.map((x) => x.name + ':' + x.cost.toFixed(1)).join(',') || '-'} land=${s.land.map((x) => x.cost.toFixed(1)).join(',') || '-'} trace=${s.traceNear.map((x) => x.name + ':' + x.durMs).join(',') || '-'}`);
      }
    }
  }
  fs.writeFileSync(path.join(OUT, 'summary.json'), JSON.stringify(allResults, null, 2));
  console.log('\nuncaught', JSON.stringify(uncaught));
  console.log('summary', path.join(OUT, 'summary.json'));
} finally {
  if (ws) ws.close();
  chrome.kill();
  server.close();
}
