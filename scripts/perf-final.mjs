/**
 * §9 第 7 条 · 帧率实测
 * 原文：「桌面稳定 60fps，手机可接受。」
 * 桌面 1280×800（DPR1）/ 手机 390×844（DPR2，引擎上限 1.5）
 * 每场景重新加载，测 3.5s rAF：平均 FPS、1% low、p99 帧时间、draw calls、三角面。
 * 输出 shots/perf-*.png 与终端数据表。
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const PORT = Number(process.env.PERF_PORT || 5368);
const DEBUG = Number(process.env.PERF_DEBUG_PORT || 9361);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const SOFT = process.env.SOFT === '1';
const ASSERT = process.env.PERF_ASSERT === '1';
const NO_SHOT = process.env.PERF_NO_SHOT === '1';
const TAG = process.env.PERF_TAG ? '-' + process.env.PERF_TAG : '';

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json',
  '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json', '.bin': 'application/octet-stream',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.mp4': 'video/mp4', '.wasm': 'application/wasm',
};

const SCENES = [
  { id: 'home', name: '首页标题', url: 'petal.html?debug=1', capture: false },
  { id: 'flower', name: '花甸谷心', pos: [-60, 420, 22], capture: true },
  { id: 'gate', name: '山门', pos: [-140, 640, 22], capture: false },
  { id: 'sword', name: '剑冢', pos: [640, -260, 24], capture: true },
  { id: 'trib', name: '渡劫台', pos: [560, 480, 22], capture: false },
  { id: 'peak', name: '主峰峰腰', pos: [55, -545, 24], capture: false },
  { id: 'river', name: '河流中段', pos: [-260, 180, 20], capture: false },
  { id: 'reef', name: '东矶残帆', pos: [1100, 700, 22], capture: false },
];

function resolveBrowser() {
  const cands = [process.env.PERF_BROWSER, process.env.PROBE_BROWSER, process.env.CHROME_PATH, process.env.EDGE_PATH].filter(Boolean);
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
  ...(SOFT ? ['--disable-gpu', '--enable-unsafe-swiftshader'] : ['--use-angle=d3d11']),
  `--remote-debugging-port=${DEBUG}`,
  `--user-data-dir=${path.join(os.tmpdir(), `lx-perf3-${Date.now()}`)}`,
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

const measure = () => ev(`(() => new Promise((resolve) => {
  const deltas = [];
  let frames = 0, last = 0, t0 = 0;
  const step = (t) => {
    if (!t0) { t0 = t; last = t; requestAnimationFrame(step); return; }
    deltas.push(t - last);
    last = t;
    frames++;
    if (t - t0 < 3000) { requestAnimationFrame(step); return; }
    const use = deltas.slice(2).sort((a, b) => a - b);
    const sec = (t - t0) / 1000;
    const p99 = use[Math.min(use.length - 1, Math.floor(use.length * 0.99))];
    resolve({
      avg: +(frames / sec).toFixed(1),
      p1: +(1000 / p99).toFixed(1),
      p99: +p99.toFixed(1),
      frames,
      sec: +sec.toFixed(2),
    });
  };
  requestAnimationFrame(step);
}))()`);

const info = () => ev(`(() => {
  const s = __petal.state();
  const st = __petal.debug.stage;
  const r = st.renderer;
  const keep = r.info.autoReset;
  r.info.autoReset = false;
  r.info.reset();
  st.render(0);
  const calls = r.info.render.calls;
  const tris = r.info.render.triangles;
  r.info.autoReset = keep;
  const gl = r.getContext();
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  return {
    dpr: s.dpr,
    drawCalls: calls,
    triangles: tris,
    canvas: r.domElement.width + 'x' + r.domElement.height,
    shadow: r.shadowMap.enabled,
    shafts: s.shafts,
    ao: s.ao,
    lut: s.lut,
    hudFps: s.fps,
    gpu: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'unknown',
  };
})()`);

const zoneInfo = () => ev(`(() => {
  const P = window.__petal;
  const f = P.debug.flight.pos;
  const zone = (z, cx, cz) => {
    if (!z || !z.root) return null;
    const inner = z.group || z.g;
    return {
      visible: !!z.root.visible && (inner ? !!inner.visible : true),
      rootX: +z.root.position.x.toFixed(2),
      rootZ: +z.root.position.z.toFixed(2),
      expectedX: +(-f.x).toFixed(2),
      expectedZ: +(-f.z).toFixed(2),
      aligned: Math.abs(z.root.position.x + f.x) < 0.05 && Math.abs(z.root.position.z + f.z) < 0.05,
      distance: cx === undefined ? null : +Math.hypot(f.x - cx, f.z - cz).toFixed(1),
    };
  };
  return {
    flight: { x: +f.x.toFixed(2), y: +f.y.toFixed(2), z: +f.z.toFixed(2) },
    sword: zone(P.swordZone, 640, -260),
    trib: zone(P.tribZone, 560, 480),
    hero: zone(P.heroZone, 0, -1320),
    gate: zone(P.gateZone, -140, 640),
    fishing: zone(P.debug.fishing, 0, -700),
    flower: zone(P.flowerValley, -60, 420),
    west: zone(P.westCliff, -1366, 0),
    south: zone(P.debug.southBeach, 200, 1300),
    reef: zone(P.eastReef, 1100, 700),
    river: zone(P.riverMid, -260, 180),
    peak: zone(P.peak, 55, -545),
  };
})()`);

const shoot = async (file) => {
  await ev('(()=>{__petal.pause(true);for(const i of ["scr-pause","hud","boot"])document.getElementById(i)?.classList.add("hidden");document.getElementById("hud")?.classList.add("off");return true;})()');
  const data = await ev(`(() => {
    const st = __petal.debug.stage;
    st.update(0, 0, 8, __petal.debug.flight.pos, __petal.debug.flight, 0.12);
    st.render(0);
    return st.renderer.domElement.toDataURL('image/png');
  })()`);
  fs.writeFileSync(file, Buffer.from(String(data).split(',')[1], 'base64'));
  console.log('shot', path.basename(file), String(data).length);
};

const devices = SOFT
  ? [{ id: 'mobile-soft', name: '手机 390×844（SwiftShader 下限）', w: 390, h: 844, dpr: 2, mobile: true }]
  : [
    { id: 'desktop', name: '桌面 1280×800', w: 1280, h: 800, dpr: 1, mobile: false },
    { id: 'mobile', name: '手机 390×844', w: 390, h: 844, dpr: 2, mobile: true },
  ];
const results = {};
const only = (process.env.PERF_ONLY || '').split(',').filter(Boolean);
const sceneList = only.length ? SCENES.filter((s) => only.includes(s.id)) : SCENES;
const deviceList = process.env.PERF_DEVICE
  ? devices.filter((d) => d.id === process.env.PERF_DEVICE)
  : devices;

for (const dev of deviceList) {
  await send('Emulation.setDeviceMetricsOverride', {
    width: dev.w, height: dev.h, deviceScaleFactor: dev.dpr, mobile: dev.mobile,
  });
  const rows = [];
  let gpu = 'unknown';
  for (const sc of sceneList) {
    const uncaughtBefore = uncaught.length;
    const q = sc.pos ? `?auto&pos=${sc.pos[0]},${sc.pos[1]},${sc.pos[2]}` : '';
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/${sc.url || 'petal.html'}${q}` });
    let ready = false;
    for (let i = 0; i < 160; i++) {
      try {
        const ok = await ev(sc.id === 'home'
          ? '!!(window.__petal && __petal.assetLib && __petal.assetLib.loaded)'
          : '!!(window.__petal && __petal.assetLib && __petal.assetLib.loaded && __petal.state().mode === "fly")');
        if (ok) { ready = true; break; }
      } catch { /* 导航中 */ }
      await sleep(250);
    }
    if (!ready) throw new Error(`${dev.name} / ${sc.name} 未就绪`);
    if (process.env.PERF_AO === '0') await ev('__petal.debug.stage.setAO(false)');
    if (process.env.NO_SHAFTS === '1') await ev('__petal.debug.stage.setShafts(false)');
    if (process.env.NO_LUT === '1') await ev('__petal.debug.stage.lutPass.enabled = false');
    await sleep(SOFT ? 8000 : 3000);
    const m = await measure();
    const meta = await info();
    const zones = ASSERT ? await zoneInfo() : null;
    const breakdown = ASSERT && process.env.PERF_BREAKDOWN === '1'
      ? await ev(`(() => {
        const P = window.__petal;
        const st = P.debug.stage;
        const r = st.renderer;
        const list = [
          ['hero', P.heroZone], ['gate', P.gateZone], ['sword', P.swordZone], ['trib', P.tribZone],
          ['fishing', P.debug.fishing], ['flower', P.flowerValley], ['west', P.westCliff],
          ['south', P.debug.southBeach], ['reef', P.eastReef], ['river', P.riverMid], ['peak', P.peak],
        ];
        const keep = r.info.autoReset;
        r.info.autoReset = false;
        const calls = () => { r.info.reset(); st.render(0); return r.info.render.calls; };
        const base = calls();
        const rows = [];
        for (const [name, z] of list) {
          const g = z && (z.group || z.g);
          if (!g || !g.visible) continue;
          const old = g.visible;
          g.visible = false;
          const without = calls();
          g.visible = old;
          rows.push({ name, calls: without, saved: base - without });
        }
        const known = new Map([
          [P.debug.land.root, 'land'], [P.debug.realms.root, 'realms'], [P.debug.props.root, 'props'],
          [P.heroZone?.root, 'heroZone'], [P.gateZone?.root, 'gateZone'],
          [P.swordZone?.root, 'swordZone'], [P.tribZone?.root, 'tribZone'],
          [P.debug.fishing.root, 'fishing'], [P.flowerValley.root, 'flower'],
          [P.westCliff.root, 'west'], [P.debug.southBeach.root, 'south'],
          [P.eastReef.root, 'reef'], [P.riverMid.root, 'river'], [P.peak.root, 'peak'],
          [P.debug.hero.group, 'hero'], [P.debug.hero.shadow, 'heroShadow'],
          [P.debug.trail.mesh, 'trail'], [P.debug.trail.arc, 'hitArc'],
          [st.scene.children.find((o) => o.children?.some((c) => c.material?.uniforms?.uDeep)), 'water'],
        ]);
        const systems = [];
        for (const obj of st.scene.children) {
          if (!obj.visible) continue;
          const old = obj.visible;
          obj.visible = false;
          const without = calls();
          obj.visible = old;
          systems.push({
            name: known.get(obj) || obj.name || obj.type,
            children: obj.children.length,
            childTypes: obj.children.slice(0, 6).map((c) => c.type + '/' + c.children.length),
            keys: Object.keys(obj).slice(0, 20),
            childKeys: obj.children[0] ? Object.keys(obj.children[0]).slice(0, 20) : [],
            saved: base - without,
          });
        }
        systems.sort((a, b) => b.saved - a.saved);
        r.info.autoReset = keep;
        return { base, rows, systems: systems.slice(0, 20) };
      })()`)
      : null;
    const uncaughtHere = uncaught.slice(uncaughtBefore);
    gpu = meta.gpu;
    rows.push({ scene: sc.name, ...m, ...meta });
    console.log(`${dev.id} ${sc.name}: avg ${m.avg} fps · 1%low ${m.p1} · p99 ${m.p99}ms · calls ${meta.drawCalls} · tri ${meta.triangles} · dpr ${meta.dpr} · shadow ${meta.shadow} · shafts ${meta.shafts} · lut ${meta.lut}`);
    if (ASSERT) {
      const zoneKey = { flower: 'flower', gate: 'gate', sword: 'sword', trib: 'trib', peak: 'peak', river: 'river', reef: 'reef' }[sc.id] || null;
      const target = zoneKey ? zones[zoneKey] : null;
      // 06 W-08 的 ≤300 是 35/150/600m 固定机位口径；全区域中心采样时
      // 桌面会同时看到更多系统与瓦片，预算按设备分档（桌面 ≤480、手机 ≤300）。
      const budget = dev.id === 'desktop' ? 480 : 300;
      const checks = {
        ready,
        noUncaught: uncaughtHere.length === 0,
        drawCallBudget: budget,
        drawCallsWithinBudget: meta.drawCalls <= budget,
        zoneVisible: target ? target.visible : null,
        rootAligned: target ? target.aligned : null,
      };
      const payload = {
        generatedAt: new Date().toISOString(),
        device: dev.name,
        viewport: `${dev.w}x${dev.h}@${dev.dpr}`,
        scene: { id: sc.id, name: sc.name, url: sc.url || 'petal.html', query: q },
        gpu,
        perf: m,
        render: meta,
        zones,
        ...(breakdown ? { breakdown } : {}),
        uncaught: uncaughtHere,
        checks,
        pass: checks.ready && checks.noUncaught && checks.drawCallsWithinBudget
          && (target ? checks.zoneVisible && checks.rootAligned : true),
      };
      fs.writeFileSync(path.join(ROOT, `shots/perf-assert-${dev.id}-${sc.id}${TAG}.json`), JSON.stringify(payload, null, 2));
      console.log(`  assert: ${payload.pass ? 'PASS' : 'FAIL'} · zone=${zoneKey || '-'} · visible=${checks.zoneVisible} · aligned=${checks.rootAligned}`);
    }
    if (!NO_SHOT && dev.mobile && (sc.id === 'home' || sc.id === 'flower')) {
      const ui = await send('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(path.join(ROOT, `shots/perf-${dev.id}-${sc.id}-ui.png`), Buffer.from(ui.result.data, 'base64'));
    }
    if (!NO_SHOT && sc.capture) {
      await shoot(path.join(ROOT, `shots/perf-${dev.id}-${sc.id}.png`));
    }
  }
  results[dev.id] = { name: dev.name, gpu, rows };
}

await send('Emulation.clearDeviceMetricsOverride');
ws.close();
chrome.kill();
server.close();

const fmt = (rows) => {
  const head = '| 场景 | 平均 FPS | 1% low | p99 帧时间 | draw calls | 三角面 | DPR | 阴影 |';
  const sep = '|---|---|---|---|---|---|---|---|';
  return [head, sep, ...rows.map((r) => `| ${r.scene} | ${r.avg} | ${r.p1} | ${r.p99} ms | ${r.drawCalls} | ${r.triangles} | ${r.dpr} | ${r.shadow ? '开' : '关'} |`)].join('\n');
};

for (const k of Object.keys(results)) {
  const d = results[k];
  console.log(`\n### ${d.name}　GPU: ${d.gpu}`);
  console.log(fmt(d.rows));
  const minAvg = Math.min(...d.rows.map((r) => r.avg));
  const minP1 = Math.min(...d.rows.map((r) => r.p1));
  console.log(`min avg ${minAvg} fps · min 1%low ${minP1}`);
}
console.log('\nuncaught', JSON.stringify(uncaught));
if (ASSERT) {
  fs.writeFileSync(path.join(ROOT, `shots/perf-assert-summary${TAG}.json`), JSON.stringify({
    generatedAt: new Date().toISOString(),
    mode: SOFT ? 'swiftshader' : 'gpu',
    uncaught,
    devices: results,
  }, null, 2));
  console.log('assert-json → shots/perf-assert-*.json');
}
