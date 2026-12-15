/**
 * 用 CDP 打开页面：抓 console / 未捕获异常 / 截图。
 * 比单纯的 --screenshot 有用得多——能看到 JS 到底报了什么错。
 *
 * 用法：
 *   node scripts/probe.mjs probe.png            → 开场画面 + 报告错误
 *   node scripts/probe.mjs probe.png --auto     → 自动点"入墟"后截图
 *
 * 浏览器：自动找 Edge / Chrome / Chromium（Windows / macOS / Linux）。
 * 可用 --browser <path> 或环境变量 PROBE_BROWSER / CHROME_PATH 指定；
 * 只想确认解析结果时加 --print-browser。
 */
import { spawn, spawnSync } from 'node:child_process';
import { writeFile, readFile } from 'node:fs/promises';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const argv = process.argv.slice(2);
const auto = argv.includes('--auto');
const panelIdx = argv.indexOf('--panel');
const panel = panelIdx >= 0 ? argv[panelIdx + 1] : null;
const VALUE_FLAGS = new Set(['--panel', '--browser', '--url', '--size', '--shot-scale', '--do-file', '--wait', '--seed-file', '--eval-file', '--click', '--record', '--record-dir']);
const outName = argv.find((a, i) => !a.startsWith('--') && !VALUE_FLAGS.has(argv[i - 1])) ?? 'probe.png';
const out = path.resolve(root, outName);
const urlIdx = argv.indexOf('--url');
const url = urlIdx >= 0
  ? argv[urlIdx + 1]
  : pathToFileURL(path.join(root, '灵墟.html')).href + (panel ? '#debug' : '');

const sizeIdx = argv.indexOf('--size');
const windowSize = sizeIdx >= 0 ? argv[sizeIdx + 1] : '1280,800';

/* ---------------- 浏览器路径解析（跨平台） ---------------- */
function which(bin) {
  const r = spawnSync(process.platform === 'win32' ? 'where' : 'which', [bin], { encoding: 'utf8' });
  if (r.status !== 0) return null;
  return (r.stdout || '').split(/\r?\n/).map((s) => s.trim()).find(Boolean) || null;
}
function browserCandidates() {
  const browserArgIdx = argv.indexOf('--browser');
  const list = [
    browserArgIdx >= 0 ? argv[browserArgIdx + 1] : null,
    process.env.PROBE_BROWSER,
    process.env.CHROME_PATH,
    process.env.EDGE_PATH,
  ].filter(Boolean);

  if (process.platform === 'win32') {
    list.push(
      'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
      'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
      'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
      path.join(process.env.LOCALAPPDATA || '', 'Google', 'Chrome', 'Application', 'chrome.exe')
    );
  } else if (process.platform === 'darwin') {
    list.push(
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
      '/Applications/Chromium.app/Contents/MacOS/Chromium'
    );
  } else {
    /* 先给真 Chrome/Chromium 的固定位置，再走 PATH。
       某些云环境会用 /usr/local/bin/chromium 包一层托管浏览器（trae-browser），
       它不认 CDP 启动参数，必须跳过。 */
    list.push(
      '/opt/google/chrome/chrome',
      '/usr/bin/google-chrome-stable',
      '/usr/bin/google-chrome',
      '/usr/bin/chromium',
      '/usr/bin/chromium-browser',
      '/snap/bin/chromium'
    );
    for (const bin of ['chromium-browser', 'google-chrome-stable', 'google-chrome', 'chromium', 'microsoft-edge', 'msedge']) {
      const p = which(bin);
      if (p) list.push(p);
    }
  }
  return [...new Set(list)].filter(Boolean);
}
function isManagedWrapper(p) {
  try {
    return /trae-browser/i.test(fs.realpathSync(p));
  } catch {
    return false;
  }
}
function resolveBrowser() {
  for (const p of browserCandidates()) {
    try {
      if (fs.existsSync(p) && !isManagedWrapper(p)) return p;
    } catch { /* ignore */ }
  }
  return null;
}

const browser = resolveBrowser();
if (!browser) {
  console.error('✗ 找不到 Chromium/Edge。');
  console.error('  用 --browser <path>，或设置 PROBE_BROWSER / CHROME_PATH 指向可执行文件。');
  console.error('  候选：', browserCandidates().join(' | ') || '(无)');
  process.exit(2);
}
if (argv.includes('--print-browser')) {
  console.log(browser);
  process.exit(0);
}

const PORT = 9339 + Math.floor(Math.random() * 50);
const userDir = path.join(os.tmpdir(), `lx-probe-${PORT}`);

/* --gpu：重场景（高面数角色 + 阴影）用软件光栅会慢到分钟级，
 * 试试交给真实显卡；失败就还是默认的 SwiftShader。 */
const useGpu = argv.includes('--gpu');
const headlessArgs = [
  '--headless=new',
  ...(useGpu
    ? (process.platform === 'win32' ? ['--use-angle=d3d11'] : [])
    : ['--disable-gpu', '--enable-unsafe-swiftshader']),
  '--hide-scrollbars',
  '--no-first-run',
  '--no-default-browser-check',
  `--user-data-dir=${userDir}`,
  `--remote-debugging-port=${PORT}`,
  '--window-size=' + windowSize,
  ...(process.platform === 'linux' ? ['--no-sandbox', '--disable-dev-shm-usage'] : []),
  'about:blank',
];
console.log('browser:', browser);
const edge = spawn(browser, headlessArgs, { stdio: 'ignore' });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getJSON(p) {
  const res = await fetch(`http://127.0.0.1:${PORT}${p}`);
  return res.json();
}

let wsUrl = null;
for (let i = 0; i < 60; i++) {
  try {
    const v = await getJSON('/json/version');
    wsUrl = v.webSocketDebuggerUrl;
    if (wsUrl) break;
  } catch {}
  await sleep(250);
}
if (!wsUrl) {
  edge.kill();
  throw new Error('浏览器 CDP 没起来：' + browser);
}

const created = await (
  await fetch(`http://127.0.0.1:${PORT}/json/new?${encodeURI(url)}`, { method: 'PUT' })
).json();
const targetWs = created.webSocketDebuggerUrl;

const logs = [];
const errors = [];
const frames = [];
const ws = new WebSocket(targetWs);
await new Promise((res, rej) => {
  ws.onopen = res;
  ws.onerror = rej;
});

let id = 0;
const pending = new Map();
function send(method, params = {}) {
  const msgId = ++id;
  /* 先把 pending 挂上再发：页面忙的时候回包可能比 pending.set 先到，
   * 顺序反了就会永久 await（探针偶发卡死的原因）。 */
  return new Promise((res) => {
    pending.set(msgId, res);
    ws.send(JSON.stringify({ id: msgId, method, params }));
  });
}

ws.onmessage = (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    pending.get(msg.id)(msg.result);
    pending.delete(msg.id);
    return;
  }
  if (msg.method === 'Runtime.consoleAPICalled') {
    const text = msg.params.args
      .map((a) => (a.value !== undefined ? a.value : a.description ?? a.type))
      .join(' ');
    logs.push(`[${msg.params.type}] ${text}`);
  }
  if (msg.method === 'Runtime.exceptionThrown') {
    const d = msg.params.exceptionDetails;
    errors.push(d.exception?.description ?? d.text);
  }
  if (msg.method === 'Log.entryAdded') {
    const e = msg.params.entry;
    if (e.level === 'error') logs.push(`[log:error] ${e.text}`);
  }
  if (msg.method === 'Network.responseReceived') {
    const r = msg.params.response;
    if (r.status >= 400) logs.push(`[net:${r.status}] ${r.url}`);
  }
  if (msg.method === 'Network.loadingFailed') {
    logs.push(`[net:failed] ${msg.params.errorText} ${msg.params.requestId}`);
  }
  if (msg.method === 'Page.screencastFrame') {
    frames.push(msg.params.data);
    send('Page.screencastFrameAck', { sessionId: msg.params.sessionId });
  }
};

await send('Runtime.enable');
await send('Log.enable');
await send('Network.enable');
await send('Page.enable');
const [viewportWidth, viewportHeight] = windowSize.split(',').map(Number);
await send('Emulation.setDeviceMetricsOverride', {
  width: viewportWidth,
  height: viewportHeight,
  deviceScaleFactor: 1,
  mobile: false,
});
await send('Page.navigate', { url });
await sleep(1200);

// 只改 hash 属于同文档导航，boot 不会重跑；面板模式需要真正 reload 一次
if (panel) {
  await send('Runtime.evaluate', { expression: `location.hash = 'debug'` });
  await send('Page.reload', { ignoreCache: true });
}

await sleep(2500);

// 3DGS 软件渲染很慢：先冻结渲染循环，后续动作手动触发一帧，再截图
const pausable = argv.includes('--pause');
if (pausable) {
  await send('Runtime.evaluate', { expression: 'window.__pauseRender = true' });
  await sleep(600);
}

if (auto) {
  // 不绑死 #enter-btn：有档点「继续命途」，无档点「新开一世」
  const click = await send('Runtime.evaluate', {
    expression: `(() => {
      const c = document.getElementById('menu-continue');
      if (c && !c.disabled) { c.click(); return 'continue'; }
      const n = document.getElementById('menu-new');
      if (n) { n.click(); return 'new'; }
      return 'no-entry';
    })()`,
    returnByValue: true,
  });
  console.log('enter:', click?.result?.value);
  await sleep(5000);
}

const recIdx = argv.indexOf('--record');
const recSec = recIdx >= 0 ? Number(argv[recIdx + 1]) : 0;
const recDirIdx = argv.indexOf('--record-dir');
const recDir = recDirIdx >= 0 ? path.resolve(root, argv[recDirIdx + 1]) : path.join(root, 'art-shots', 'tmp-rec');
const recReady = argv.includes('--record-ready');
let recStarted = false;
let recStart = 0;
let recDone = false;
async function startRec() {
  fs.mkdirSync(recDir, { recursive: true });
  await send('Page.startScreencast', { format: 'jpeg', quality: 80, everyNthFrame: 1 });
  recStart = Date.now();
  recStarted = true;
}
async function stopRec() {
  if (recDone) return;
  recDone = true;
  await send('Page.stopScreencast');
  for (let i = 0; i < frames.length; i++) {
    await writeFile(path.join(recDir, `frame-${String(i).padStart(4, '0')}.jpg`), Buffer.from(frames[i], 'base64'));
  }
  console.log(`record-frames: ${frames.length} → ${recDir}`);
}
if (recSec > 0 && !recReady) await startRec();

const doIdx = argv.indexOf('--do-file');
if (doIdx >= 0) {
  const code = await readFile(path.resolve(root, argv[doIdx + 1]), 'utf8');
  const doPromise = send('Runtime.evaluate', {
    expression: code,
    awaitPromise: true,
    returnByValue: true,
  });
  if (recSec > 0 && recReady) {
    const t0 = Date.now();
    while (Date.now() - t0 < 90000) {
      const rr = await send('Runtime.evaluate', { expression: 'window.__recGo === true', returnByValue: true });
      if (rr?.result?.value) break;
      await sleep(150);
    }
    await startRec();
    await sleep(recSec * 1000);
    await stopRec();
  }
  const r = await doPromise;
  console.log('do:', r?.result?.value);
  if (r?.exceptionDetails) console.log('do-error:', JSON.stringify(r.exceptionDetails).slice(0, 500));
  await sleep(Number(argv[argv.indexOf('--wait') + 1]) || 1600);
}

if (recSec > 0 && recStarted) {
  await sleep(Math.max(0, recSec * 1000 - (Date.now() - recStart)));
  await stopRec();
}

if (panel) {
  const seedIdx = argv.indexOf('--seed-file');  if (seedIdx >= 0) {
    const seed = (await readFile(path.resolve(root, argv[seedIdx + 1]), 'utf8')).trim();
    await send('Runtime.evaluate', {
      expression: `localStorage.setItem('lingxu.save.v1', ${JSON.stringify(seed)}); location.reload();`,
    });
    await sleep(2800);
    // reload 之后开头页会回来，再点一次「继续命途 / 新开一世」
    await send('Runtime.evaluate', {
      expression: `(() => {
        const c = document.getElementById('menu-continue');
        if (c && !c.disabled) { c.click(); return 'continue'; }
        document.getElementById('menu-new')?.click();
      })()`,
    });
    await sleep(2600);
  }

  const hook = await send('Runtime.evaluate', {
    expression: 'String(window.__lingxu) + " @ " + location.href',
    returnByValue: true,
  });
  console.log('hook:', hook?.result?.value);
  const opened = await send('Runtime.evaluate', {
    expression: `window.__lingxu && window.__lingxu.open('${panel}')`,
    returnByValue: true,
  });
  if (opened?.exceptionDetails) console.log('open-error:', JSON.stringify(opened.exceptionDetails).slice(0, 500));
  await sleep(900);
  const info = await send('Runtime.evaluate', {
    expression: `JSON.stringify({
      text: document.querySelector('#panel-root').innerText.slice(0, 900),
      btns: [...document.querySelectorAll('#panel-root button')].map(
        (b) => (b.id ? '#' + b.id + ' ' : '') + b.className + ' | ' + b.innerText.trim()
      ),
      tiles: document.querySelectorAll('.tile').length,
      save: localStorage.getItem('lingxu.save.v1'),
    })`,
    returnByValue: true,
  });
  console.log('panel:', info?.result?.value);

  const evalIdx = argv.indexOf('--eval-file');
  if (evalIdx >= 0) {
    const code = await readFile(path.resolve(root, argv[evalIdx + 1]), 'utf8');
    const r = await send('Runtime.evaluate', {
      expression: code,
      awaitPromise: true,
      returnByValue: true,
    });
    console.log('eval:', r?.result?.value);
    if (r?.exceptionDetails) console.log('eval-error:', JSON.stringify(r.exceptionDetails).slice(0, 400));
    await sleep(Number(argv[argv.indexOf('--wait') + 1]) || 1200);
    const after2 = await send('Runtime.evaluate', {
      expression: `document.querySelector('#panel-root').innerText.slice(0, 700)`,
      returnByValue: true,
    });
    console.log('after:', after2?.result?.value);
  }

  const clickIdx = argv.indexOf('--click');
  if (clickIdx >= 0) {
    const sel = argv[clickIdx + 1];
    const r = await send('Runtime.evaluate', {
      expression: `(() => { const el = document.querySelector(${JSON.stringify(sel)}); if (!el) return 'not-found'; el.click(); return 'ok'; })()`,
      returnByValue: true,
    });
    console.log('click', sel, '→', r?.result?.value);
    await sleep(Number(argv[argv.indexOf('--wait') + 1]) || 4000);
    const after = await send('Runtime.evaluate', {
      expression: `document.querySelector('#panel-root').innerText.slice(0, 700)`,
      returnByValue: true,
    });
    console.log('after:', after?.result?.value);
  }
  await sleep(500);
}

// 无头 + 软件渲染下，持续动画会让截图一直等不到稳定帧：
// 先让页面暂停渲染推进，截图后再恢复。
// --no-shot：只取日志，不截图（重场景下截图会卡很久）。
if (!argv.includes('--no-shot')) {
  await send('Runtime.evaluate', { expression: 'window.__pauseRender = true' });
  await sleep(1500);
  const scaleIdx = argv.indexOf('--shot-scale');
  const shotScale = scaleIdx >= 0 ? Number(argv[scaleIdx + 1]) : 1;
  const shot = await send('Page.captureScreenshot', {
    format: 'png',
    ...(shotScale && shotScale !== 1
      ? { clip: { x: 0, y: 0, width: viewportWidth, height: viewportHeight, scale: shotScale } }
      : {}),
  });
  await writeFile(out, Buffer.from(shot.data, 'base64'));
  await send('Runtime.evaluate', { expression: 'window.__pauseRender = false' });
}

console.log('--- console ---');
console.log(logs.length ? logs.join('\n') : '(无)');
console.log('--- uncaught ---');
console.log(errors.length ? errors.join('\n\n') : '(无)');
console.log('--- shot ---');
if (argv.includes('--no-shot')) console.log('(skipped)');
else console.log(out);

ws.close();
edge.kill();
process.exit(0);
