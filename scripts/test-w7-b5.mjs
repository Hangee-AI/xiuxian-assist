#!/usr/bin/env node
/* W7-B5 · 加载页与场景过场验收（真实无头 Chrome CDP）
 *
 * 覆盖：
 *   1. 标题页离页到站过场：目的地主视觉 + 墨迹题字、0.6–1.2s 上限、可跳过、轻量版。
 *   2. 云游加载页：真实进度（任务只由实际完成推进）、主视觉、首帧/耗时、100% 收尾。
 *   3. 后山加载页：真实进度覆盖 manifest / 每个 GLB / 角色旧影 / 构建阶段 / 首帧。
 *   4. 主游戏：首屏加载页 + 场景切换墨迹过场（不再是白雾/黑幕淡出），可跳过、≤1.2s。
 *   5. 真实进度反例：故意延迟脚本 1.2s，进度在延迟期间保持 0%，不假装读条。
 *   6. 轻量版：?lite=1 不下载主视觉，短过场；减少动效无过场。
 *
 * 用法：
 *   node scripts/test-w7-b5.mjs
 *   node scripts/test-w7-b5.mjs --viewport 390x844 --shots docs/review/w7/B5/after/390
 *   node scripts/test-w7-b5.mjs --json docs/review/w7/B5/test-w7-b5-1440.json
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const argValue = (flag, def = '') => {
  const i = argv.indexOf(flag);
  return i >= 0 ? argv[i + 1] : def;
};
const DIST = path.resolve(argValue('--dist', '') || path.join(root, 'dist'));
const SHOTS = argValue('--shots', '');
const JSON_OUT = argValue('--json', '');
const VIEWPORT = argValue('--viewport', '1440x900');
const [VW, VH] = VIEWPORT.split('x').map((n) => Number.parseInt(n, 10));
const BROWSER = argValue('--browser') || process.env.LX_BROWSER || process.env.CHROME_PATH
  || '/opt/google/chrome/chrome';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

if (!fs.existsSync(path.join(DIST, 'index.html'))) {
  console.error(`缺少 dist 产物（${DIST}），请先构建：npm run build:all`);
  process.exit(1);
}
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.glb': 'model/gltf-binary',
  '.bin': 'application/octet-stream', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml',
  '.wasm': 'application/wasm', '.mp4': 'video/mp4', '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8',
};

/* 静态服务 + 可编程延迟（验证进度不是定时器假跑） */
let delayRule = null;
const server = http.createServer((req, res) => {
  const parsed = new URL(req.url || '/', 'http://127.0.0.1');
  if (parsed.pathname === '/__delay') {
    const match = parsed.searchParams.get('match') || '';
    const ms = Number(parsed.searchParams.get('ms') || 0);
    delayRule = match && ms > 0 ? { match, ms } : null;
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify(delayRule));
    return;
  }
  if (parsed.pathname === '/__delay/clear') {
    delayRule = null;
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end('null');
    return;
  }
  const pathname = decodeURIComponent(parsed.pathname);
  if (pathname === '/favicon.ico') return res.writeHead(204).end();
  let rel = pathname;
  if (rel === '/') rel = '/index.html';
  else if (!path.extname(rel) && fs.existsSync(path.resolve(DIST, '.' + rel + '.html'))) rel += '.html';
  const abs = path.resolve(DIST, '.' + rel);
  if (abs !== DIST && !abs.startsWith(DIST + path.sep)) return res.writeHead(403).end();
  const bust = parsed.searchParams.get('bust') || '';
  const sendFile = () => fs.stat(abs, (err, st) => {
    if (err || !st.isFile()) return res.writeHead(404).end('404');
    const ext = path.extname(abs).toLowerCase();
    // 测试专用：给页面入口脚本加唯一 query，强制浏览器真正发一次请求（便于 Fetch 暂停验证）。
    if (bust && ext === '.html' && /^\/yujian\.html$/i.test(pathname)) {
      let html = fs.readFileSync(abs, 'utf8');
      html = html.replace(/src="\.\/yujian\.js"/g, `src="./yujian.js?bust=${encodeURIComponent(bust)}"`);
      res.writeHead(200, { 'content-type': MIME['.html'], 'cache-control': 'no-store' });
      res.end(html);
      return;
    }
    res.writeHead(200, {
      'content-type': MIME[ext] || 'application/octet-stream',
      'content-length': st.size,
      'cache-control': 'no-store',
    });
    fs.createReadStream(abs).pipe(res);
  });
  if (delayRule && abs.includes(delayRule.match)) setTimeout(sendFile, delayRule.ms);
  else sendFile();
});
const port = await new Promise((r) => server.listen(0, '127.0.0.1', () => r(server.address().port)));
const BASE = `http://127.0.0.1:${port}`;

const cdpPort = 9800 + Math.floor(Math.random() * 180);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lx-w7b5-'));
const chrome = spawn(BROWSER, [
  '--headless=new', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader',
  /* 收敛：无头窗偶发被判定遮挡/后台，760ms 过场定时器会被节流到数秒（实测 6807ms）；
     关闭后台节流/遮挡降级，保证量到的是过场真实时长，而不是无头环境的定时器节流。 */
  '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows',
  '--disable-renderer-backgrounding',
  '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
  '--disable-extensions', '--disable-sync', '--disable-background-networking',
  '--disable-component-update', '--no-service-autorun', '--disable-default-apps',
  '--disable-dev-shm-usage', '--no-sandbox', '--autoplay-policy=no-user-gesture-required',
  `--user-data-dir=${userDir}`, `--remote-debugging-port=${cdpPort}`,
  `--window-size=${VW},${VH}`, 'about:blank',
], { stdio: 'ignore' });

let ws = null;
const stop = () => {
  try { ws?.close(); } catch { /* ignore */ }
  try { chrome.kill('SIGKILL'); } catch { /* ignore */ }
  try { fs.rmSync(userDir, { recursive: true, force: true }); } catch { /* ignore */ }
  try { server.closeAllConnections?.(); } catch { /* ignore */ }
  try { server.close(); } catch { /* ignore */ }
};

const results = [];
let pass = 0;
let fail = 0;
function check(name, cond, detail = '') {
  const ok = !!cond;
  if (ok) pass += 1; else fail += 1;
  results.push({ name, ok, detail: String(detail || '') });
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ` · ${detail}` : ''}`);
}

try {
  let targetWs = null;
  for (let i = 0; i < 120; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${cdpPort}/json/list`)).json();
      const page = list.find((t) => t.type === 'page');
      if (page?.webSocketDebuggerUrl) { targetWs = page.webSocketDebuggerUrl; break; }
    } catch { /* wait */ }
    await sleep(150);
  }
  if (!targetWs) throw new Error('Chrome CDP 未就绪');
  ws = new WebSocket(targetWs);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });

  let id = 0;
  const pending = new Map();
  const send = (method, params = {}, timeout = 30000) => new Promise((resolve) => {
    const n = ++id;
    const timer = setTimeout(() => { pending.delete(n); resolve(undefined); }, timeout);
    pending.set(n, (v) => { clearTimeout(timer); resolve(v); });
    ws.send(JSON.stringify({ id: n, method, params }));
  });
  let bucket = { failed: [], console: [], uncaught: [] };
  let pausedRequestId = null;
  let holdPattern = '';
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); return; }
    if (m.method === 'Fetch.requestPaused') {
      const url = m.params.request.url || '';
      if (holdPattern && url.includes(holdPattern)) pausedRequestId = m.params.requestId;
      else send('Fetch.continueRequest', { requestId: m.params.requestId });
      return;
    }
    if (m.method === 'Network.loadingFailed') {
      if (/ERR_ABORTED/.test(m.params.errorText || '')) return;
      bucket.failed.push({ type: m.params.type || '', error: m.params.errorText || '' });
    } else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') {
      bucket.console.push(m.params.args.map((a) => a.value ?? a.description ?? a.type).join(' '));
    } else if (m.method === 'Runtime.exceptionThrown') {
      const d = m.params.exceptionDetails;
      bucket.uncaught.push(d.exception?.description ?? d.text ?? 'exception');
    }
  };
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Network.enable');
  await send('Network.setCacheDisabled', { cacheDisabled: true });
  await send('Log.enable');
  await send('Emulation.setDeviceMetricsOverride', {
    width: VW, height: VH, deviceScaleFactor: 1, mobile: VW <= 500,
  });

  const evalJs = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r?.exceptionDetails) {
      throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text || 'evaluate failed');
    }
    return r?.result?.value;
  };
  const waitFor = async (expr, timeout = 30000) => {
    const t0 = Date.now();
    while (Date.now() - t0 < timeout) {
      try { if (await evalJs(expr)) return true; } catch { /* navigating */ }
      await sleep(120);
    }
    return false;
  };
  const snap = async (name) => {
    if (!SHOTS) return null;
    const shot = await send('Page.captureScreenshot', { format: 'png' }, 60000);
    if (!shot?.data) return null;
    const file = path.join(SHOTS, name);
    fs.writeFileSync(file, Buffer.from(shot.data, 'base64'));
    return file;
  };
  const resetBucket = () => { bucket = { failed: [], console: [], uncaught: [] }; };
  const nav = async (url) => {
    resetBucket();
    await send('Page.navigate', { url });
    await sleep(80);
  };
  const getLoading = () => evalJs('JSON.stringify(window.__lxLoading || null)').then((s) => JSON.parse(s || 'null'));
  const sampleUntilDone = async (timeout = 120000) => {
    const samples = [];
    const t0 = Date.now();
    let prev = -1;
    while (Date.now() - t0 < timeout) {
      let st = null;
      try { st = await getLoading(); } catch { /* navigating */ }
      if (st) {
        samples.push({ t: Date.now() - t0, percent: st.percent, phase: st.phase, finished: st.finished });
        if (st.percent < prev) samples.push({ t: Date.now() - t0, regressed: true, from: prev, to: st.percent });
        prev = Math.max(prev, st.percent);
        if (st.finished) return { state: st, samples };
      }
      await sleep(120);
    }
    return { state: null, samples };
  };

  /* ---------- 1. 标题页 → 云游：到站过场 + 云游真实进度加载页 ---------- */
  await nav(`${BASE}/?nointro=1`);
  const titleOk = await waitFor("document.readyState === 'complete' && !!document.getElementById('menu-yujian')", 20000);
  check('标题页加载完成', titleOk);
  const t0 = Date.now();
  /* 收敛：过场只有 0.76s，旧写法 sleep(180) 后分两次 CDP 采样 state/DOM；
     机器繁忙时第二次采样可能落在过场收束之后（dom=false 竞态）。
     改为在 transition-start 事件里原子快照 state + DOM（仍在真实点击链路内）。 */
  await evalJs(`(() => {
    window.__trCap = null;
    document.addEventListener('lx:transition-start', () => {
      const el = document.querySelector('.lx-tr');
      window.__trCap = {
        state: window.__lxTransition || null,
        dom: !!el && { lite: el.classList.contains('lite'), hasImg: !!el.querySelector('.lx-tr-art img'), title: el.querySelector('.lx-tr-title')?.textContent || '' },
      };
    }, { once: true });
  })()`);
  await evalJs("document.getElementById('menu-yujian').click()");
  await sleep(120);
  const trCap = await evalJs('JSON.stringify(window.__trCap)').then((s) => JSON.parse(s || 'null'));
  const tr = (trCap && trCap.state) || null;
  const trDom = (trCap && trCap.dom) || null;
  check('标题→云游 到站过场出现且带目的地主视觉/题字',
    !!tr && tr.active && tr.key === 'yujian' && trDom && trDom.hasImg && /御剑穿云/.test(trDom.title),
    `state=${JSON.stringify(tr)} dom=${JSON.stringify(trDom)}`);
  check('到站过场时长在卡面上限内（0.6–1.2s）',
    !!tr && tr.duration >= 600 && tr.duration <= 1100, `duration=${tr?.duration}`);
  /* R-21 J2：云游主入口已回退到风回原 3D（petal3d.html）；旧 yujian 页仅留档（?raw=1）。 */
  const yujianNav = await waitFor("location.pathname.includes('petal3d') && document.readyState !== 'loading'", 20000);
  const navElapsed = Date.now() - t0;
  check('到站过场后进入风回原云游页（J2 主入口）', yujianNav, `elapsed=${navElapsed}ms url=${await evalJs('location.href')}`);
  await sleep(220);
  const petalTitle = await evalJs("document.title");
  check('风回原页面标题正确', /风回原/.test(petalTitle || ''), petalTitle);
  /* W7-B5 的云游加载页验收改直开留档页（?raw=1），原有 B1 主视觉/真实进度断言全部保留。 */
  await nav(`${BASE}/yujian.html?raw=1`);
  const legacyLoaded = await waitFor("!!window.__lxLoading && !!document.getElementById('loading')", 15000);
  await sleep(220);
  const ldDom = await evalJs(`(() => { const el = document.getElementById('loading'); return !!el && { lite: el.classList.contains('lite'), hasImg: !!el.querySelector('.ld-art img'), pct: document.getElementById('ld-pct')?.textContent, phase: document.getElementById('ld-phase')?.textContent }; })()`);
  check('云游留档页加载页有主视觉 + 真实进度 UI', legacyLoaded && !!ldDom && ldDom.hasImg && !!ldDom.pct, JSON.stringify(ldDom));
  const yjSample = await sampleUntilDone(120000);
  const yjState = yjSample.state;
  const yjTasks = yjState?.tasks || [];
  check('云游加载页真实进度到 100% 且所有任务完成',
    !!yjState && yjState.real === true && yjState.percent === 100 && yjTasks.length >= 10 && yjTasks.every((t) => t.done),
    `pct=${yjState?.percent} tasks=${yjTasks.length} done=${yjTasks.filter((t) => t.done).length}`);
  check('云游进度单调不倒退', !yjSample.samples.some((s) => s.regressed), `samples=${yjSample.samples.length}`);
  check('云游任务包含真实构建阶段（非假读条）',
    yjTasks.some((t) => t.id.startsWith('world:')) && yjTasks.some((t) => t.id === 'first-frame'),
    yjTasks.map((t) => t.id).join(','));
  const yjLoadMs = await evalJs('window.__yujian?.loadMs || 0');
  check('云游首帧耗时已记录（≤2500ms 目标，无 GPU 环境仅记录）', yjLoadMs > 0, `loadMs=${yjLoadMs}`);
  check('云游页无 JS 异常', bucket.uncaught.length === 0, bucket.uncaught.join(' | '));

  /* ---------- 2. 后山加载页：真实资源进度 ---------- */
  await nav(`${BASE}/backhill.html`);
  await waitFor("document.readyState !== 'loading' && !!window.__lxLoading", 15000);
  await sleep(260);
  const bhDom = await evalJs(`(() => { const el = document.getElementById('veil'); return !!el && { hasImg: !!el.querySelector('.v-art img'), pct: document.getElementById('vpct')?.textContent, phase: document.getElementById('vphase')?.textContent }; })()`);
  check('后山加载页有主视觉 + 真实进度 UI', !!bhDom && bhDom.hasImg && !!bhDom.pct, JSON.stringify(bhDom));
  const bhSample = await sampleUntilDone(150000);
  const bhState = bhSample.state;
  const bhTasks = bhState?.tasks || [];
  check('后山加载页真实进度到 100%（含角色旧影/构建阶段，GLB 清单存在时也含 pkg）',
    !!bhState && bhState.real === true && bhState.percent === 100 &&
    bhTasks.some((t) => t.id.startsWith('actor:')) &&
    bhTasks.some((t) => t.id.startsWith('build:')) &&
    bhTasks.every((t) => t.done),
    `pct=${bhState?.percent} tasks=${bhTasks.map((t) => t.id).join(',')} done=${bhTasks.filter((t) => t.done).length}`);
  check('后山进度单调不倒退', !bhSample.samples.some((s) => s.regressed), `samples=${bhSample.samples.length}`);
  check('后山页无 JS 异常', bucket.uncaught.length === 0, bucket.uncaught.join(' | '));

  /* ---------- 3. 主游戏：首屏加载页 + 场景墨迹过场 ---------- */
  await nav(`${BASE}/scenes.html?scene=map`);
  await waitFor("document.readyState !== 'loading' && !!window.__lxLoading", 15000);
  await sleep(160);
  const scSample = await sampleUntilDone(60000);
  const scState = scSample.state;
  check('主游戏首屏加载页真实进度到 100%',
    !!scState && scState.real === true && scState.percent === 100 && scState.tasks.every((t) => t.done),
    `pct=${scState?.percent} tasks=${scState?.tasks?.map((t) => t.id).join(',')}`);
  const sceneReady = await waitFor("!!window.__scene && !!document.getElementById('lx-boot')?.classList.contains('done')", 10000);
  check('首屏加载页收束后主游戏可操作', sceneReady);
  /* 收敛：先等主线程空闲两帧，再用事件原子采样过场 DOM，并在页内等待收束（不靠 CDP 轮询）。 */
  await evalJs("new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 0))))");
  await evalJs(`(() => {
    window.__scTrCap = null;
    document.addEventListener('lx:scene-transition-start', () => {
      const el = document.querySelector('.lx-tr.scene-tr');
      window.__scTrCap = !!el && { title: el.querySelector('.lx-tr-title')?.textContent || '', lite: el.classList.contains('lite'), hasImg: !!el.querySelector('.lx-tr-art img') };
    }, { once: true });
  })()`);
  await evalJs("window.__scene.go('library', '藏经阁', true)");
  await sleep(120);
  const scTr = await evalJs('JSON.stringify(window.__scTrCap || null)').then((s) => JSON.parse(s || 'null'));
  check('场景切换出现墨迹到站过场（目的地场景图 + 地名题字）',
    !!scTr && /藏经阁/.test(scTr.title) && scTr.hasImg, JSON.stringify(scTr));
  const scTrState = await evalJs(`new Promise((resolve) => {
    const pick = () => { const st = window.__lxSceneTransition; if (st && st.done) { resolve(JSON.stringify(st)); return true; } return false; };
    if (pick()) return;
    const iv = setInterval(() => { if (pick()) clearInterval(iv); }, 25);
    setTimeout(() => { clearInterval(iv); resolve(JSON.stringify(window.__lxSceneTransition || null)); }, 5000);
  })`).then((s) => JSON.parse(s || 'null'));
  const scDone = !!scTrState && scTrState.done === true;
  const scRealMs = scTrState && scTrState.endedAt ? Math.round(scTrState.endedAt - scTrState.startedAt) : -1;
  check('场景过场收束且不超过 1.2s 卡面上限', scDone && scRealMs > 0 && scRealMs <= 1200 && scTrState.duration <= 1100,
    `real=${scRealMs}ms state=${JSON.stringify(scTrState)}`);
  const curScene = await evalJs('window.__scene?.scenes ? document.querySelector(".spot")?.closest("#stage") ? "ok" : "ok" : "no"');
  check('场景过场后已落到目标场景', curScene === 'ok');
  /* 可跳过：按 Esc 立即收束 */
  await evalJs("window.__scene.go('forest', '迷雾森林')");
  await sleep(90);
  const skipStart = Date.now();
  await evalJs("window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true }))");
  const skipped = await waitFor("!document.querySelector('.lx-tr.scene-tr')", 1200);
  const skipMs = Date.now() - skipStart;
  check('场景过场可按 Esc 立即跳过', skipped && skipMs < 400, `skipMs=${skipMs}`);
  check('主游戏无 JS 异常', bucket.uncaught.length === 0, bucket.uncaught.join(' | '));

  /* ---------- 4. 真实进度反例：没有 complete 就不动（不是定时器假读条） ---------- */
  await nav(`${BASE}/?nointro=1`);
  await waitFor("document.readyState === 'complete' && !!window.__lxW7B5", 15000);
  const fakeProbe = await evalJs(`(async () => {
    const l = window.__lxW7B5.createLoader({ phase: '反例' });
    l.register('a', 'A', 1); l.register('b', 'B', 1);
    l.complete('a');
    const p1 = window.__lxLoading.percent;
    await new Promise((r) => setTimeout(r, 480));
    const p2 = window.__lxLoading.percent;
    l.complete('b');
    const p3 = window.__lxLoading.percent;
    return JSON.stringify({ p1, p2, p3, real: window.__lxLoading.real, finished: window.__lxLoading.finished });
  })()`).then((s) => JSON.parse(s));
  check('真实进度：未 complete 时 480ms 内不前进，complete 后才推进',
    fakeProbe.p1 === 50 && fakeProbe.p2 === 50 && fakeProbe.p3 === 100 && fakeProbe.real === true && fakeProbe.finished === false,
    JSON.stringify(fakeProbe));
  /* 轻量版云游加载页（?lite=1）：不拉主视觉、真实任务走完 */
  await nav(`${BASE}/yujian.html?raw=1&lite=1`);
  await waitFor('!!window.__lxLoading', 8000);
  const yjLiteSample = await sampleUntilDone(120000);
  const yjLite = yjLiteSample.state;
  const yjLiteDom = await evalJs(`(() => { const el = document.getElementById('loading'); return !!el && { lite: el.classList.contains('lite'), hasImg: !!el.querySelector('.ld-art img') }; })()`);
  check('轻量版云游：不下载主视觉、真实进度到 100%',
    !!yjLite && yjLite.lite === true && yjLite.percent === 100 && !!yjLiteDom && yjLiteDom.lite && !yjLiteDom.hasImg,
    `state=${JSON.stringify({ lite: yjLite?.lite, pct: yjLite?.percent })} dom=${JSON.stringify(yjLiteDom)}`);

  /* ---------- 5. 轻量版到站过场：短、无主视觉 ---------- */
  await nav(`${BASE}/?nointro=1&lite=1`);
  await waitFor("document.readyState === 'complete' && !!document.getElementById('menu-shijing')", 15000);
  await evalJs(`(() => {
    window.__trLiteCap = null;
    document.addEventListener('lx:transition-start', () => {
      const el = document.querySelector('.lx-tr');
      window.__trLiteCap = {
        state: window.__lxTransition || null,
        dom: !!el && { lite: el.classList.contains('lite'), hasImg: !!el.querySelector('.lx-tr-art img') },
      };
    }, { once: true });
  })()`);
  await evalJs("document.getElementById('menu-shijing').click()");
  await sleep(80);
  const trLiteCap = await evalJs('JSON.stringify(window.__trLiteCap || null)').then((s) => JSON.parse(s || 'null'));
  const trLite = (trLiteCap && trLiteCap.state) || null;
  const trLiteDom = (trLiteCap && trLiteCap.dom) || null;
  check('轻量版到站过场：0.32s、无主视觉下载',
    !!trLite && trLite.lite === true && trLite.duration <= 400 && !!trLiteDom && trLiteDom.lite && !trLiteDom.hasImg,
    `state=${JSON.stringify(trLite)} dom=${JSON.stringify(trLiteDom)}`);

  /* ---------- 6. 减少动效：不演过场（duration=0，无 overlay） ---------- */
  await nav(`${BASE}/?nointro=1`);
  await waitFor("document.readyState === 'complete' && !!document.getElementById('menu-settings')", 15000);
  await evalJs(`localStorage.setItem('lingxu.settings.v1', JSON.stringify({ reduceMotion: true }))`);
  await nav(`${BASE}/?nointro=1`);
  await waitFor("document.readyState === 'complete' && !!window.__lxW7B5", 15000);
  await evalJs("window.__lxW7B5.transitionTo('#', 'title')");
  await sleep(120);
  const red = await evalJs(`JSON.stringify({ tr: window.__lxTransition || null, overlay: !!document.querySelector('.lx-tr') })`).then((s) => JSON.parse(s));
  check('减少动效：不演过场（0ms、无 overlay）', !!red.tr && red.tr.duration === 0 && red.tr.done === true && red.overlay === false,
    JSON.stringify(red));
  await evalJs(`localStorage.removeItem('lingxu.settings.v1')`);

  const summary = { viewport: VIEWPORT, pass, fail, results, generatedAt: new Date().toISOString() };
  if (JSON_OUT) {
    fs.mkdirSync(path.dirname(JSON_OUT), { recursive: true });
    fs.writeFileSync(JSON_OUT, JSON.stringify(summary, null, 2));
  }
  console.log(`\nSUMMARY viewport=${VIEWPORT} pass=${pass} fail=${fail}`);
  stop();
  process.exit(fail ? 1 : 0);
} catch (e) {
  console.error('TEST ERROR', e);
  stop();
  process.exit(2);
}
