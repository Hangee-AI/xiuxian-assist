#!/usr/bin/env node
/**
 * 灵墟 · 稳定化全路径 QA（真实无头 Chromium + CDP，零第三方依赖）
 * ------------------------------------------------------------------
 * 目的（rc.4 稳定化）：
 *   1) 从 / 走完整玩家路径：标题（开场 CG 跳过）→ 新开一世 → 山门全景（入场跳过）→ 叩门入宗
 *      → 首局身份 → 命格 → 首卡 → 连续若干年/卡/年度行动 → 大限 → 重入轮回 → 第二世 → 回标题「继续命途」；
 *   2) 走全部入口往返：标题 8 个次入口 + 局内 人物/心事/因果/袋子/破境/更多（入门/天时/世人/宗门/坐骑/
 *      后山秘境/御剑云游/图鉴/成就/命簿）+ 独立页（全景/后山/云游/风回原/剑狱/r25-play/ui-r25/ui-lab/audio-audition）；
 *   3) 1440×900 与 390×844 双视口；每步截图 + console/pageerror/网络(≥400 或失败) 记录 +
 *      横向溢出 / 关键元素被视口裁切 / 遮挡 检查。
 *
 * 用法：
 *   node scripts/qa-fullpath.mjs                       # 双视口全跑（默认）
 *   node scripts/qa-fullpath.mjs --viewport 1440x900   # 只跑一个视口
 *   node scripts/qa-fullpath.mjs --base https://...    # 对线上跑（不启本地服务）
 *   node scripts/qa-fullpath.mjs --shots docs/review/qa-2026-12-22
 *   node scripts/qa-fullpath.mjs --json docs/review/qa-2026-12-22/report.json
 * 环境变量：LX_BROWSER 指定浏览器（默认 /usr/local/bin/chromium 或 /opt/google/chrome/chrome）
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
const SHOTS = argValue('--shots', '') || '';
const JSON_OUT = argValue('--json', '') || '';
const REMOTE_BASE = (argValue('--base', '') || process.env.QA_BASE || '').replace(/\/$/, '');
const VP_ARG = argValue('--viewport', '');
const ONLY = (argValue('--only', 'title,path,life,entries,spots,pages') || '').split(',').map((x) => x.trim()).filter(Boolean);
const BROWSER = argValue('--browser') || process.env.LX_BROWSER || process.env.CHROME_PATH
  || ['/usr/local/bin/chromium', '/usr/local/bin/chromium-browser', '/opt/google/chrome/chrome', '/usr/bin/chromium', '/usr/bin/google-chrome']
    .find((p) => fs.existsSync(p)) || 'chromium';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ALL_VP = [
  { id: '1440x900', width: 1440, height: 900 },
  { id: '390x844', width: 390, height: 844 },
];
const VIEWPORTS = VP_ARG ? ALL_VP.filter((v) => v.id === VP_ARG) : ALL_VP;
if (!VIEWPORTS.length) throw new Error('未知视口：' + VP_ARG);

if (!REMOTE_BASE) {
  if (!fs.existsSync(path.join(DIST, 'index.html')) || !fs.existsSync(path.join(DIST, 'scenes.js'))) {
    console.error(`缺少 dist 产物（${DIST}），先构建：npm run build:all`);
    process.exit(1);
  }
}
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });

/* ------------------------------ 静态服务（支持 Range，给 mp4 用） ------------------------------ */
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff',
  '.ttf': 'font/ttf', '.txt': 'text/plain; charset=utf-8', '.wasm': 'application/wasm', '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json', '.bin': 'application/octet-stream', '.mp4': 'video/mp4', '.webm': 'video/webm',
  '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.xml': 'application/xml', '.ico': 'image/x-icon',
};
let server = null;
let BASE = REMOTE_BASE;
if (!BASE) {
  server = http.createServer((req, res) => {
    const u = new URL(req.url || '/', 'http://127.0.0.1');
    let rel = decodeURIComponent(u.pathname);
    if (rel === '/') rel = '/index.html';
    // /audio-audition/* 在发布树里由 docs/review/audio-audition 拷入（publish.sh），本地预览沿用同一来源
    let baseDir = DIST;
    let abs;
    if (rel === '/audio-audition' || rel.startsWith('/audio-audition/')) {
      baseDir = path.join(root, 'docs/review/audio-audition');
      abs = path.resolve(baseDir, '.' + (rel.replace(/^\/audio-audition/, '') || '/index.html'));
    } else {
      abs = path.resolve(DIST, '.' + rel);
      if (!fs.existsSync(abs) && !path.extname(rel) && fs.existsSync(abs + '.html')) abs += '.html';
    }
    if (abs !== baseDir && !abs.startsWith(baseDir + path.sep)) { res.writeHead(403).end(); return; }
    fs.stat(abs, (err, st) => {
      if (err || !st.isFile()) { res.writeHead(404, { 'content-type': 'text/plain' }).end('404'); return; }
      const type = MIME[path.extname(abs).toLowerCase()] || 'application/octet-stream';
      const range = req.headers.range;
      if (range) {
        const m = /bytes=(\d*)-(\d*)/.exec(range);
        const start = m && m[1] ? Number(m[1]) : 0;
        const end = m && m[2] ? Math.min(Number(m[2]), st.size - 1) : st.size - 1;
        if (start > end || start >= st.size) { res.writeHead(416).end(); return; }
        res.writeHead(206, {
          'content-type': type, 'accept-ranges': 'bytes',
          'content-range': `bytes ${start}-${end}/${st.size}`, 'content-length': end - start + 1, 'cache-control': 'no-store',
        });
        fs.createReadStream(abs, { start, end }).pipe(res);
        return;
      }
      res.writeHead(200, { 'content-type': type, 'content-length': st.size, 'accept-ranges': 'bytes', 'cache-control': 'no-store' });
      fs.createReadStream(abs).pipe(res);
    });
  });
  const port = await new Promise((r) => server.listen(0, '127.0.0.1', () => r(server.address().port)));
  BASE = `http://127.0.0.1:${port}`;
}

/* ------------------------------ 启动无头 Chromium ------------------------------ */
const CDP_PORT = 9500 + Math.floor(Math.random() * 400);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lx-qa-'));
const chrome = spawn(BROWSER, [
  '--headless=new', '--no-sandbox', '--disable-gpu', '--enable-unsafe-swiftshader',
  '--hide-scrollbars', '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-sync',
  '--disable-background-networking', '--disable-component-update', '--no-service-autorun', '--disable-default-apps',
  '--disable-dev-shm-usage', '--mute-audio', '--autoplay-policy=no-user-gesture-required', '--disable-features=Translate',
  `--user-data-dir=${userDir}`, `--remote-debugging-port=${CDP_PORT}`, '--window-size=1440,900', 'about:blank',
], { stdio: 'ignore' });

let ws = null;
function cleanup() {
  try { ws?.close(); } catch { /* ignore */ }
  try { chrome.kill('SIGKILL'); } catch { /* ignore */ }
  try { fs.rmSync(userDir, { recursive: true, force: true }); } catch { /* ignore */ }
  try { server?.closeAllConnections?.(); server?.close(); } catch { /* ignore */ }
}
process.on('unhandledRejection', (err) => { console.error('QA 异常：', err?.stack || err); cleanup(); process.exit(1); });
process.on('SIGINT', () => { cleanup(); process.exit(130); });

let targetWs = null;
for (let i = 0; i < 120; i++) {
  try {
    const list = await (await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`)).json();
    const page = list.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
    if (page) { targetWs = page.webSocketDebuggerUrl; break; }
  } catch { /* wait */ }
  await sleep(200);
}
if (!targetWs) { cleanup(); throw new Error('Chromium CDP 未就绪'); }
ws = new WebSocket(targetWs);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });

let msgId = 0;
const pending = new Map();
const send = (method, params = {}, timeout = 30000) => new Promise((resolve) => {
  const id = ++msgId;
  const timer = setTimeout(() => { pending.delete(id); resolve(undefined); }, timeout);
  pending.set(id, (v) => { clearTimeout(timer); resolve(v); });
  ws.send(JSON.stringify({ id, method, params }));
});

/* ------------------------------ 日志桶（错误/网络） ------------------------------ */
let bucket = { console: [], page: [], net: [] };
const IGNORE_NET = [
  // 离线 SW / 播放器常见噪音（非 404；404 不会被忽略）
  /favicon\.ico$/,
];
const IGNORE_CONSOLE = [
  /Failed to load resource: the server responded with a status of 404 \(Not Found\)[\s\S]*favicon/i,
];
ws.onmessage = (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); return; }
  if (m.method === 'Runtime.exceptionThrown') {
    const d = m.params.exceptionDetails;
    bucket.page.push((d.exception?.description || d.text || 'exception').split('\n').slice(0, 3).join(' | '));
  } else if (m.method === 'Runtime.consoleAPICalled' && (m.params.type === 'error' || m.params.type === 'assert')) {
    const txt = m.params.args.map((a) => (a.value !== undefined ? String(a.value) : a.description || a.type)).join(' ').slice(0, 400);
    if (!IGNORE_CONSOLE.some((r) => r.test(txt))) bucket.console.push(txt);
  } else if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') {
    const txt = `[log] ${m.params.entry.text || ''} ${m.params.entry.url || ''}`.trim().slice(0, 400);
    if (!IGNORE_CONSOLE.some((r) => r.test(txt))) bucket.console.push(txt);
  } else if (m.method === 'Network.responseReceived') {
    const r = m.params.response;
    if (r.status >= 400 && !IGNORE_NET.some((re) => re.test(r.url))) bucket.net.push(`${r.status} ${r.url}`);
  } else if (m.method === 'Network.loadingFailed') {
    const p = m.params;
    if (p.canceled || p.errorText === 'net::ERR_ABORTED') return;
    bucket.net.push(`FAIL ${p.errorText} ${p.requestId}`);
  }
};
await send('Page.enable');
await send('Runtime.enable');
await send('Network.enable');
await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Log.enable');

/* ------------------------------ 基础工具 ------------------------------ */
const results = [];
let passN = 0;
let failN = 0;
function check(name, cond, detail = '') {
  const ok = !!cond;
  if (ok) passN += 1; else failN += 1;
  results.push({ name, ok, detail: String(detail || '').slice(0, 500) });
  console.log(`  ${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ` · ${String(detail).slice(0, 240)}` : ''}`);
  return ok;
}
const evalJs = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, 30000);
  if (r?.exceptionDetails) {
    throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text || 'evaluate failed');
  }
  return r?.result?.value;
};
const waitFor = async (expr, timeout = 20000, step = 120) => {
  const t0 = Date.now();
  while (Date.now() - t0 < timeout) {
    try { if (await evalJs(expr)) return true; } catch { /* navigating */ }
    await sleep(step);
  }
  return false;
};
let shotIdx = 0;
const snaps = [];
async function snap(vpId, name) {
  if (!SHOTS) return;
  const shot = await send('Page.captureScreenshot', { format: 'png' }, 60000);
  if (shot?.data) {
    shotIdx += 1;
    const file = path.join(SHOTS, `${vpId}-${String(shotIdx).padStart(2, '0')}-${name}.png`);
    fs.writeFileSync(file, Buffer.from(shot.data, 'base64'));
    snaps.push(path.relative(root, file));
  }
}
/** 可视中心点击（必要时滚进视口）；返回是否点到 */
async function click(sel, { scroll = true } = {}) {
  const rect = await evalJs(`(() => {
    const el = document.querySelector(${JSON.stringify(sel)});
    if (!el) return { err: 'missing' };
    const vis = (e) => { const s = getComputedStyle(e); const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && s.display !== 'none' && s.visibility !== 'hidden' && s.pointerEvents !== 'none'; };
    if (!vis(el)) return { err: 'invisible' };
    let r = el.getBoundingClientRect();
    if (${scroll ? 'true' : 'false'} && (r.bottom > innerHeight - 2 || r.top < 2)) { el.scrollIntoView({ block: 'center', inline: 'center' }); r = el.getBoundingClientRect(); }
    const x = Math.min(innerWidth - 1, Math.max(1, r.left + r.width / 2));
    const y = Math.min(innerHeight - 1, Math.max(1, r.top + r.height / 2));
    const top = document.elementFromPoint(x, y);
    const covered = !!(top && top !== el && !el.contains(top) && !top.contains(el));
    return { x, y, w: r.width, h: r.height, covered, top: top ? (top.tagName + (top.id ? '#' + top.id : '') + (top.className && typeof top.className === 'string' ? '.' + top.className.split(' ')[0] : '')) : '' };
  })()`);
  if (!rect || rect.err) return { ok: false, err: rect?.err || 'no-rect', sel };
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: rect.x, y: rect.y });
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: rect.x, y: rect.y, button: 'left', clickCount: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: rect.x, y: rect.y, button: 'left', clickCount: 1 });
  return { ok: true, ...rect, sel };
}
async function pressKey(key, code = key) {
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode: key === 'Escape' ? 27 : key === 'Enter' ? 13 : 0 });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: key === 'Escape' ? 27 : key === 'Enter' ? 13 : 0 });
}
const visible = (sel) => evalJs(`(() => {
  const el = document.querySelector(${JSON.stringify(sel)});
  if (!el) return false;
  if (el.hidden) return false;
  const s = getComputedStyle(el); const r = el.getBoundingClientRect();
  return s.display !== 'none' && s.visibility !== 'hidden' && r.width > 1 && r.height > 1;
})()`);
const textOf = (sel) => evalJs(`(() => { const el = document.querySelector(${JSON.stringify(sel)}); return el ? (el.innerText || el.textContent || '').replace(/\\s+/g, ' ').trim().slice(0, 300) : ''; })()`);
const dumpButtons = () => evalJs(`(() => [...document.querySelectorAll('button, a, [role=button]')]
  .filter((el) => { if (el.hidden) return false; const s = getComputedStyle(el); const r = el.getBoundingClientRect(); return s.display !== 'none' && s.visibility !== 'hidden' && r.width > 4 && r.height > 4 && r.bottom > 0 && r.top < innerHeight; })
  .map((el) => ({ id: el.id || '', cls: (typeof el.className === 'string' ? el.className : '').split(' ').slice(0, 3).join('.'), txt: (el.innerText || '').replace(/\\s+/g, ' ').trim().slice(0, 24), x: Math.round(el.getBoundingClientRect().left), y: Math.round(el.getBoundingClientRect().top), w: Math.round(el.getBoundingClientRect().width), h: Math.round(el.getBoundingClientRect().height) })))()`);
/** 视口/page 体检：横向溢出（只看 body/html 滚动宽度 + 视口内关键可点目标是否出界） */
const metrics = () => evalJs(`(() => ({
  url: location.pathname + location.search,
  title: document.title,
  vw: innerWidth, vh: innerHeight,
  sw: document.documentElement.scrollWidth, sh: document.documentElement.scrollHeight,
  bodySw: document.body ? document.body.scrollWidth : 0,
  overflowX: Math.max(document.documentElement.scrollWidth, document.body ? document.body.scrollWidth : 0) - innerWidth,
  active: (document.activeElement && (document.activeElement.id || document.activeElement.tagName)) || '',
}))()`);

let vpId = '';
const stepLog = [];
function flushBucket(label) {
  const b = bucket;
  bucket = { console: [], page: [], net: [] };
  const rec = { label, console: b.console.slice(0, 8), page: b.page.slice(0, 8), net: [...new Set(b.net)].slice(0, 10) };
  stepLog.push(rec);
  const bad = rec.console.length + rec.page.length + rec.net.length;
  if (bad) {
    console.log(`  [err] ${label}: console=${rec.console.length} page=${rec.page.length} net=${rec.net.length}`);
    rec.console.slice(0, 3).forEach((x) => console.log('        console: ' + x.slice(0, 200)));
    rec.page.slice(0, 3).forEach((x) => console.log('        page: ' + x.slice(0, 200)));
    rec.net.slice(0, 4).forEach((x) => console.log('        net: ' + x.slice(0, 200)));
  }
  return rec;
}
/** 步骤：截图 + 记录错误（options.snap=true 时） */
async function step(label, fn, { snapName = '', settle = 350, expectQuiet = true } = {}) {
  if (fn) await fn();
  await sleep(settle);
  if (snapName) await snap(vpId, snapName);
  const rec = flushBucket(`${vpId}:${label}`);
  if (expectQuiet) check(`[${vpId}] ${label} · 无 console/page/network 错误`, !rec.console.length && !rec.page.length && !rec.net.length,
    (rec.console[0] || rec.page[0] || rec.net[0] || '').slice(0, 200));
  return rec;
}

const report = { at: new Date().toISOString(), base: BASE, browser: BROWSER, viewports: [], results: [], steps: [], snaps: [] };

/* ============================== 状态探针 ============================== */
async function inspect() {
  return evalJs(`(() => {
    const isVis = (el) => { if (!el || el.hidden) return false; const s = getComputedStyle(el); const r = el.getBoundingClientRect(); return s.display !== 'none' && s.visibility !== 'hidden' && r.width > 1 && r.height > 1; };
    const q = (s) => document.querySelector(s);
    const pr = document.getElementById('panel-root');
    const open = !!(pr && pr.classList.contains('open'));
    const txt = (s) => { const e = q(s); return e ? (e.innerText || '').replace(/\\s+/g, ' ').trim().slice(0, 80) : ''; };
    const st = window.__scene ? window.__scene.state() : null;
    const fateEl = document.getElementById('fate-pick');
    const panelElD4 = pr && pr.querySelector('[data-d4-mode]');
    const dec = q('#dec-go');
    const cd = q('[data-cd]');
    const isShown = (sel) => { const e = q(sel); return !!(e && !e.hidden && e.offsetParent !== null); };
    return {
      path: location.pathname, search: location.search.slice(0, 48),
      scene: (() => { const e = document.getElementById('spots'); return e ? (e.dataset.scene || '') : ''; })(), year: st && st.life ? st.life.year : null, merit: st ? st.merit : null,
      spirit: st ? (st.spirit || '') : '',
      panel: open ? {
        pid: pr.dataset.pid || '',
        card: !!pr.querySelector('.ev-panel'),
        done: !!pr.querySelector('.lx-card-done'),
        d4: panelElD4 ? panelElD4.getAttribute('data-d4-mode') : '',
        year: !!pr.querySelector('[data-y]'),
        heartq: !!(pr.querySelector('[data-hq-opt]') || pr.querySelector('#hq-continue')),
        death: !!pr.querySelector('.lx-final'),
        title: txt('#panel-root .ev-title, #panel-root .panel-title, #panel-root .lx-sheet-title, #panel-root .ac-title'),
        btns: [...pr.querySelectorAll('button')].filter(isVis).map((b) => ({ id: b.id || '', cls: (typeof b.className === 'string' ? b.className : '').split(' ').slice(0, 2).join('.'), t: (b.innerText || '').replace(/\\s+/g, ' ').trim().slice(0, 16), dis: !!b.disabled })).slice(0, 14),
      } : null,
      openPanel: open,
      firstRun: isVis(q('#first-run')), firstRunNext: isVis(q('#first-run-next')), fate: isVis(fateEl),
      actCard: isVis(q('#act-card')),
      mindCall: (() => { const e = q('#mind-call'); return !!(e && e.classList.contains('show')); })(),
      yearResult: (() => { const e = q('#year-result'); return !!(e && e.classList.contains('show')); })(),
      ink: (() => { const e = q('#ink-wash'); return !!(e && e.classList.contains('on')); })(),
      moment: !!q('.moment'),
      dec: isShown('#dec-go'), cd: isShown('[data-cd]'),
      toast: txt('#toast'),
    };
  })()`);
}

/** 真实坐标点击任意点（canvas / 热点） */
async function clickAt(x, y) {
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
}

/** 点击某个可见按钮（真鼠标）；失败回退 JS click。返回 {ok, via} */
async function clickSel(sel) {
  const r = await click(sel);
  if (r.ok && !r.covered) return { ok: true, via: 'mouse' };
  if (r.ok && r.covered) {
    const via = await evalJs(`(() => { const el = document.querySelector(${JSON.stringify(sel)}); if (!el) return false; el.click(); return true; })()`);
    return { ok: !!via, via: 'js', covered: true, top: r.top };
  }
  const via = await evalJs(`(() => { const el = document.querySelector(${JSON.stringify(sel)}); if (!el) return false; el.click(); return true; })()`);
  return { ok: !!via, via: 'js', err: r.err };
}

/** 把当前打开的面板/事件卡走完（选选项 → 继续），直到面板关闭 */
async function drainPanels(maxIter = 30) {
  let idle = 0;
  for (let i = 0; i < maxIter; i++) {
    // 斗法浮层（[data-cd]）是盖在面板最上面的模态：不先打完，面板/底栏都点不动（body.in-card-duel）
    const cdDid = await evalJs(`(() => {
      const vis = (el) => { if (!el) return false; const cs = getComputedStyle(el); const r = el.getBoundingClientRect(); return cs.display !== 'none' && cs.visibility !== 'hidden' && r.width > 1 && r.height > 1; };
      const b = document.querySelector('[data-cd-close]'); if (vis(b)) { b.click(); return 'close'; }
      const a = [...document.querySelectorAll('[data-cd]')].find((x) => !x.disabled && vis(x)); if (a) { a.click(); return 'act'; }
      return '';
    })()`);
    if (cdDid) { await sleep(750); idle = 0; continue; }
    const s = await inspect();
    if (!s.panel) {
      const dueling = await evalJs("document.body.classList.contains('in-card-duel')");
      idle += 1;
      if (dueling || idle < 3) { await sleep(450); continue; } // 斗法可能刚排队/收场中：多等两拍再判定清空
      return true;
    }
    idle = 0;
    if (s.panel.d4 === 'confirm') { await clickSel('#panel-root [data-d4-back]'); await sleep(400); continue; }
    if (s.panel.card) {
      if (!s.panel.done) {
        const idx = await evalJs(`(() => { const btns = [...document.querySelectorAll('#panel-root [data-ev]')]; if (!btns.length) return -1; const k = btns.findIndex((b) => !/斗法/.test(b.innerText || '')); return Number(btns[k >= 0 ? k : 0].getAttribute('data-ev')); })()`);
        if (idx >= 0) { await clickSel(`#panel-root [data-ev="${idx}"]`); await sleep(420); continue; }
      } else { await clickSel('#ev-next'); await sleep(600); continue; }
    }
    if (s.panel.year) {
      const first = await evalJs("(() => { const b = document.querySelector('#panel-root [data-y]'); return b ? b.getAttribute('data-y') : null; })()");
      if (first) { await clickSel(`#panel-root [data-y="${first}"]`); await sleep(480); continue; }
    }
    if (s.panel.heartq) {
      const did = await evalJs("(() => { const c = document.querySelector('#hq-continue'); if (c) { c.click(); return 1; } const o = document.querySelector('[data-hq-opt]'); if (o) { o.click(); return 1; } const k = document.querySelector('#hq-skip'); if (k) { k.click(); return 1; } return 0; })()");
      if (did) { await sleep(400); continue; }
    }
    const did = await evalJs("(() => { const pr = document.getElementById('panel-root'); const pick = pr.querySelector('#dsl-out') || pr.querySelector('[data-close]') || pr.querySelector('.panel-close') || pr.querySelector('#ac-ok') || pr.querySelector('#bt-clear') || pr.querySelector('#dec-go'); if (pick && pick.offsetParent !== null && !pick.disabled) { pick.click(); return pick.id || 'close'; } return ''; })()");
    await sleep(420);
    if (!did) { await pressKey('Escape'); await sleep(320); }
  }
  const fin = await inspect();
  return !fin.panel;
}

/* ============================== 标题页 ============================== */
async function scenarioTitle(vp) {
  await send('Emulation.setDeviceMetricsOverride', { width: vp.width, height: vp.height, deviceScaleFactor: 1, mobile: false });
  await evalJs('try { localStorage.clear(); sessionStorage.clear(); } catch {}');
  await send('Page.navigate', { url: `${BASE}/` });
  await waitFor("document.readyState === 'complete'", 30000);
  const titleReady = await waitFor("!!document.getElementById('menu-new')", 15000);
  check(`[${vp.id}] 标题页加载（#menu-new 可见）`, titleReady);
  await sleep(900);
  await snap(vp.id, 'title-01-opening');
  flushBucket(`${vp.id}:标题页初始`);
  const openingOn = await visible('#opening-cg');
  // rc.3 回滚口径：进场 CG 由山门全景 intro-a/b 承担；标题页 #opening-cg 是遗留 DOM（playOpening 无调用点，已摇树）。
  const menuOn = await visible('#menu-new');
  check(`[${vp.id}] 标题页首屏就绪（#menu-new 可见；开场 CG：${openingOn ? '出现可跳过' : '停用·按 rc.3 回滚口径走山门全景 intro'}）`, openingOn || menuOn, openingOn ? '' : 'opening-cg 未启用（遗留 DOM）');
  if (openingOn) {
    const skip = await clickSel('#opening-skip');
    await sleep(1400);
    check(`[${vp.id}] 开场 CG「跳过」可点`, skip.ok, skip.err || skip.via);
  }
  await waitFor("(() => { const el = document.getElementById('opening-cg'); return !el || el.hidden || getComputedStyle(el).display === 'none' || el.classList.contains('gone'); })()", 6000);
  await sleep(500);
  await snap(vp.id, 'title-02-menu');
  await step('标题页就绪（开场跳过）', null, { expectQuiet: true });
  const ver = await textOf('#title-version');
  check(`[${vp.id}] 标题页版本号可见`, /v?1\.0\.0/.test(ver), ver);
  const m = await metrics();
  check(`[${vp.id}] 标题页无横向溢出`, m.overflowX <= 1, `overflowX=${m.overflowX} sw=${m.sw} vw=${m.vw}`);
  const btns = await dumpButtons();
  const need = ['menu-new', 'menu-yujian', 'menu-shijing', 'menu-ledger', 'menu-share', 'menu-saves', 'menu-settings', 'menu-about', 'menu-credits'];
  const missing = need.filter((id) => !btns.some((b) => b.id === id));
  check(`[${vp.id}] 标题页菜单齐全（9 项）`, !missing.length, missing.join(','));
  const offscreen = btns.filter((b) => b.x < -1 || b.x + b.w > vp.width + 1);
  check(`[${vp.id}] 标题页按钮都在视口内`, !offscreen.length, offscreen.map((b) => `${b.id || b.txt}@${b.x}+${b.w}`).join(' '));
  const panels = [
    ['menu-about', '说明'], ['menu-credits', '制作名单'], ['menu-settings', '设置'], ['menu-saves', '存档'], ['menu-ledger', '命簿'],
  ];
  for (const [id, label] of panels) {
    const r = await clickSel('#' + id);
    await sleep(700);
    const open = await evalJs("(() => { const pr = document.getElementById('panel-root'); return !!(pr && pr.classList.contains('open') && pr.querySelector('.panel')); })()");
    const title = await textOf('#panel-root .panel-title');
    await snap(vp.id, `title-panel-${id.replace('menu-', '')}`);
    check(`[${vp.id}] 标题「${label}」可打开`, r.ok && open, `${r.err || r.via || ''} ${title}`.trim());
    const pm = await metrics();
    check(`[${vp.id}] 标题「${label}」面板无横向溢出`, pm.overflowX <= 1, `overflowX=${pm.overflowX}`);
    const cl = await clickSel('#panel-root .panel-close');
    await sleep(450);
    const closed = await evalJs("(() => { const pr = document.getElementById('panel-root'); return !pr.classList.contains('open'); })()");
    check(`[${vp.id}] 标题「${label}」可关闭`, cl.ok && closed, cl.err || '');
    await step(`标题面板 ${label} 开关`, null, { expectQuiet: true });
  }
  {
    await clickSel('#menu-share');
    await sleep(500);
    const toastTxt = await evalJs("(() => [...document.querySelectorAll('.toast')].map((e) => e.textContent).join(' | '))()");
    const st = await inspect();
    check(`[${vp.id}] 空档点「分享卡」有提示且不报错`, /尚白|没有|结局/.test(toastTxt) || !!st.panel, toastTxt);
    await snap(vp.id, 'title-share-empty');
    if (st.panel) { await clickSel('#panel-root .panel-close'); await sleep(400); }
    await step('标题「分享卡」空档提示', null, { expectQuiet: true });
  }
}

/* ============================== 主流程：新开一世 ============================== */
async function scenarioPath(vp) {
  console.log(`\n--- [${vp.id}] 玩家主路径 ---`);
  await evalJs('try { localStorage.clear(); sessionStorage.clear(); } catch {}');
  await send('Page.navigate', { url: `${BASE}/` });
  await waitFor("document.readyState === 'complete'", 30000);
  check(`[${vp.id}] 主路径起点：标题页`, await waitFor("!!document.getElementById('menu-new')", 15000));
  await sleep(500);
  if (await visible('#opening-cg')) { await clickSel('#opening-skip'); await sleep(1300); }
  await waitFor("(() => { const el = document.getElementById('opening-cg'); return !el || el.hidden || getComputedStyle(el).display === 'none' || el.classList.contains('gone'); })()", 6000);
  flushBucket(`${vp.id}:主路径-标题`);

  const r1 = await clickSel('#menu-new');
  const panoOk = await waitFor("location.pathname.includes('panorama') && !!window.__pano", 15000);
  check(`[${vp.id}] 标题「新开一世」→ 山门全景`, r1.ok && panoOk, `${r1.err || r1.via || ''} ${await evalJs('location.pathname + location.search')}`.trim());
  await sleep(700);
  await snap(vp.id, 'path-01-pano-intro');
  const introVis = await visible('#intro-skip');
  if (introVis) {
    // 无头浏览器里 video.play() 可能被拦：第一次点只是「点击开始 ›」，要点到入场层真的收起为止
    let skOk = false; let skLabel = '';
    for (let k = 0; k < 8; k++) {
      const sk = await clickSel('#intro-skip');
      skOk = skOk || sk.ok;
      skLabel = await textOf('#intro-skip');
      await sleep(900);
      if (!(await visible('#intro-skip'))) break;
    }
    check(`[${vp.id}] 全景开场可点「跳过」`, skOk && !(await visible('#intro-skip')), `btn=${skLabel}`);
  } else {
    await clickAt(vp.width / 2, vp.height / 2);
    await sleep(1200);
    if (await visible('#intro-tap-skip')) { await clickSel('#intro-tap-skip'); await sleep(900); }
  }
  await waitFor("(() => { const el = document.getElementById('intro'); return !el || el.hidden || getComputedStyle(el).display === 'none' || el.style.display === 'none' || el.classList.contains('gone') || getComputedStyle(el).opacity === '0'; })()", 8000);
  await sleep(600);
  await snap(vp.id, 'path-02-pano');
  await step('山门全景（入场跳过）', null, { expectQuiet: true });
  const pano = await metrics();
  check(`[${vp.id}] 山门全景无横向溢出`, pano.overflowX <= 1, `overflowX=${pano.overflowX}`);
  const spot = await evalJs(`(() => {
    const els = [...document.querySelectorAll('.spot')];
    const s = els.find((e) => /山门|叩门/.test(e.textContent || '')) || els.find((e) => e.classList.contains('near'));
    if (!s) return null;
    const r = s.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, cls: s.className, txt: (s.textContent || '').trim() };
  })()`);
  check(`[${vp.id}] 全景出现「山门·叩门入宗」光点`, !!spot, spot ? `${spot.cls} ${spot.txt}` : '未找到光点');
  if (spot) {
    await clickAt(spot.x, spot.y);
    let toScenes = await waitFor("location.pathname.includes('scenes')", 2500);
    if (!toScenes) {
      // 偶发：开场跳过后的头几拍里点光点没吃上 → 等一拍再点一次（真实玩家也会再点一下）
      const retry = await evalJs(`(() => { const s = [...document.querySelectorAll('.spot')].find((e) => /山门|叩门/.test(e.textContent || '')); if (!s) return null; const r = s.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, cls: s.className }; })()`);
      const dbg1 = await evalJs(`(() => { const el = document.elementFromPoint(${spot.x}, ${spot.y}); return { at: el ? (el.id || el.className || el.tagName) : 'null', near: document.querySelectorAll('.spot.near').length, fog: (document.getElementById('fog') || {}).className || '', panel: document.getElementById('panel-root') ? document.getElementById('panel-root').className : '', intro: (document.getElementById('intro') || {}).className || '' }; })()`);
      console.log('    [dbg path] first click missed:', JSON.stringify({ spot, dbg1 }));
      await sleep(900);
      const r2 = await evalJs(`(() => { const s = [...document.querySelectorAll('.spot.near')].find((e) => /山门|叩门/.test(e.textContent || '')); if (!s) return null; const r = s.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
      if (r2) await clickAt(r2.x, r2.y);
      toScenes = await waitFor("location.pathname.includes('scenes')", 8000);
      console.log('    [dbg path] second click:', JSON.stringify({ retry, r2, toScenes }));
    }
    check(`[${vp.id}] 点「叩门入宗」→ 进入主游戏 scenes`, toScenes, await evalJs('location.pathname + location.search'));
  }
  flushBucket(`${vp.id}:主路径-全景`);
  await waitFor("!!window.__scene", 30000);
  const frOk = await waitFor("(() => { const el = document.getElementById('first-run'); return !!(el && !el.hidden && el.classList.contains('on')); })()", 15000);
  check(`[${vp.id}] 首局身份层出现（第一世 · 启航）`, frOk);
  await sleep(400);
  await snap(vp.id, 'path-03-identity');
  const idTxt = await textOf('#first-run');
  check(`[${vp.id}] 身份层文案「第一世 · 启航」`, /第一世/.test(idTxt), idTxt.slice(0, 40));
  const im = await metrics();
  check(`[${vp.id}] 身份层无横向溢出`, im.overflowX <= 1, `overflowX=${im.overflowX}`);
  const g = await clickSel('#first-run [data-fr-gender="男"]');
  check(`[${vp.id}] 可选身份（少年）`, g.ok, g.err || g.via);
  await evalJs(`(() => { const inp = document.getElementById('fr-name'); if (!inp) return; inp.focus(); inp.value = '阿青'; inp.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  await sleep(200);
  const goEnabled = await evalJs("(() => { const b = document.getElementById('first-run-go'); return !!(b && !b.disabled); })()");
  check(`[${vp.id}] 选身份后「启航·落第一笔」可点`, goEnabled);
  const go = await clickSel('#first-run-go');
  check(`[${vp.id}] 点「启航·落第一笔」`, go.ok, go.err || go.via);
  const cardOk = await waitFor("!!document.querySelector('#panel-root .ev-panel')", 12000);
  check(`[${vp.id}] 首卡（出身卡）出现`, cardOk);
  await sleep(700);
  await snap(vp.id, 'path-04-first-card');
  const cardTitle = await textOf('#panel-root .ev-title');
  check(`[${vp.id}] 首卡有标题`, !!cardTitle, cardTitle);
  const cm = await metrics();
  check(`[${vp.id}] 首卡无横向溢出`, cm.overflowX <= 1, `overflowX=${cm.overflowX}`);
  await step('首卡出现', null, { expectQuiet: true });
  const pick = await evalJs(`(() => { const btns = [...document.querySelectorAll('#panel-root [data-ev]')]; const i = btns.findIndex((b) => !/斗法/.test(b.innerText || '')); const b = btns[i >= 0 ? i : 0]; if (!b) return -1; return Number(b.getAttribute('data-ev')); })()`);
  check(`[${vp.id}] 首卡有可选项`, pick >= 0, `pick=${pick}`);
  if (pick >= 0) {
    const p = await clickSel(`#panel-root [data-ev="${pick}"]`);
    check(`[${vp.id}] 可点首卡选项`, p.ok, p.err || p.via);
    const doneOk = await waitFor("!!document.querySelector('#panel-root .lx-card-done')", 8000);
    check(`[${vp.id}] 选后出现「已录」落章`, doneOk);
    await sleep(500);
    await snap(vp.id, 'path-05-first-card-done');
    const n = await clickSel('#ev-next');
    check(`[${vp.id}] 点「继续」收起首卡`, n.ok, n.err || n.via);
  }
  const fateShown = await waitFor("(() => { const el = document.getElementById('fate-pick'); return !!(el && !el.hidden); })()", 10000);
  check(`[${vp.id}] 首卡后弹出命格三选一`, fateShown);
  if (fateShown) {
    await sleep(1200);
    await snap(vp.id, 'path-06-fate');
    const fm = await metrics();
    check(`[${vp.id}] 命格浮层无横向溢出`, fm.overflowX <= 1, `overflowX=${fm.overflowX}`);
    await clickSel('#fate-pick [data-fate-pick]');
    await sleep(600);
    const confOk = await waitFor("(() => { const b = document.querySelector('#fate-pick [data-fp-confirm]'); return !!(b && !b.disabled); })()", 5000);
    check(`[${vp.id}] 选一张命格后「就定这个命格」可点`, confOk);
    const cf = await clickSel('#fate-pick [data-fp-confirm]');
    check(`[${vp.id}] 点「就定这个命格」`, cf.ok, cf.err || cf.via);
  }
  const nextShown = await waitFor("(() => { const el = document.getElementById('first-run-next'); return !!(el && !el.hidden); })()", 8000);
  check(`[${vp.id}] 出现「第一笔·已落」层`, nextShown);
  await sleep(500);
  await snap(vp.id, 'path-07-first-run-next');
  if (nextShown) {
    const ng = await clickSel('#first-run-next-go');
    check(`[${vp.id}] 点「去广场 · 测灵根」`, ng.ok, ng.err || ng.via);
  }
  const rollShown = await waitFor("!!document.getElementById('roll')", 12000);
  check(`[${vp.id}] 广场「测灵根」面板出现`, rollShown);
  await sleep(500);
  await snap(vp.id, 'path-08-spirit-roll');
  if (rollShown) {
    const rl = await clickSel('#roll');
    check(`[${vp.id}] 点「测灵根」按钮`, rl.ok, rl.err || rl.via);
    await sleep(1500);
    await snap(vp.id, 'path-09-spirit-result');
    await evalJs(`(() => { const b = [...document.querySelectorAll('#panel-root [data-close], #panel-root .panel-close, #panel-root .btn')].find((x) => /收起|知道了|关闭|收下|继续/.test(x.innerText || '')); if (b) b.click(); return !!b; })()`);
    await sleep(600);
  }
  await step('测灵根面板', null, { expectQuiet: true });
  const st = await inspect();
  check(`[${vp.id}] 首局漏斗结束（first-run 已释放）`, !(await evalJs("document.body.classList.contains('first-run')")));
  check(`[${vp.id}] 测出灵根（spirit 已写入）`, !!st.spirit, st.spirit || '空');
  await snap(vp.id, 'path-10-map');
  const mm = await metrics();
  check(`[${vp.id}] 舆图无横向溢出`, mm.overflowX <= 1, `overflowX=${mm.overflowX}`);
  await step('回到舆图', null, { expectQuiet: true });
  return true;
}

/* ============================== 自动游玩循环 ============================== */
async function autoplayFor(vp, { maxMs = 240000, untilDead = false, label = '' } = {}) {
  const t0 = Date.now();
  const stat = { years: 0, cards: 0, yearPicks: 0, heartq: 0, actCards: 0, unknown: {}, shots: 0, deaths: 0, lastYear: null, handled: 0, acts: {} };
  const bump = (k) => { stat.acts[k] = (stat.acts[k] || 0) + 1; if (process.env.QA_TRACE) console.log(`    [act ${stat.handled}] ${k} y=${stat.lastYear}`); };
  const unknownShots = new Set();
  while (Date.now() - t0 < maxMs) {
    let s;
    try { s = await inspect(); } catch { await sleep(250); continue; }
    if (s.year !== null && s.year !== stat.lastYear) { stat.lastYear = s.year; stat.years += 1; }
    if (s.panel && s.panel.death) { stat.deaths += 1; break; }
    if (s.ink) { await sleep(260); continue; }
    if (s.yearResult) { await clickAt(vp.width / 2, vp.height - 80); await sleep(150); continue; }
    if (!s.panel && s.scene && s.scene !== 'map') {
      const bk = await evalJs("(() => { const b = document.getElementById('back-map'); if (b && !b.hidden && b.offsetParent !== null) { b.click(); return true; } return false; })()");
      if (bk) { await sleep(1200); bump('back-map:' + s.scene); continue; }
    }
    if (s.mindCall) { await clickSel('#mc-acts [data-mc]'); await sleep(250); continue; }
    if (s.actCard) { await clickSel('#ac-ok'); await sleep(350); stat.actCards += 1; continue; }
    if (s.dec) { await clickSel('#dec-go'); await sleep(250); stat.handled += 1; bump('dec'); continue; }
    if (s.cd) {
      const cdDid = await evalJs("(() => { const b = document.querySelector('[data-cd-close]'); if (b && b.offsetParent !== null) { b.click(); return 'close'; } const a = [...document.querySelectorAll('[data-cd]')].find((x) => !x.disabled); if (a) { a.click(); return 'act'; } return ''; })()");
      await sleep(450); stat.handled += 1; bump('cd:' + cdDid); continue;
    }
    if (s.panel && s.panel.heartq) {
      const did = await evalJs("(() => { const c = document.querySelector('#hq-continue'); if (c) { c.click(); return 'continue'; } const o = document.querySelector('[data-hq-opt]'); if (o) { o.click(); return 'opt'; } const k = document.querySelector('#hq-skip'); if (k) { k.click(); return 'skip'; } return ''; })()");
      if (did) { stat.heartq += 1; bump('hq:' + did); await sleep(400); continue; }
    }
    if (s.panel) {
      if (s.panel.death) break;
      if (s.panel.card) {
        if (!s.panel.done) {
          const idx = await evalJs(`(() => { const btns = [...document.querySelectorAll('#panel-root [data-ev]')]; if (!btns.length) return -1; const i = btns.findIndex((b) => !/斗法/.test(b.innerText || '')); const b = btns[i >= 0 ? i : 0]; return Number(b.getAttribute('data-ev')); })()`);
          if (idx >= 0) {
            await clickSel(`#panel-root [data-ev="${idx}"]`);
            stat.cards += 1; bump('card:' + (s.panel.title || '').slice(0, 8));
            await sleep(350);
            continue;
          }
        } else {
          await clickSel('#ev-next');
          await sleep(450);
          stat.handled += 1; bump('card-next');
          continue;
        }
      }
      if (s.panel.year) {
        const first = await evalJs("(() => { const b = document.querySelector('#panel-root [data-y]'); if (!b) return null; return b.getAttribute('data-y'); })()");
        if (first) { await clickSel(`#panel-root [data-y="${first}"]`); stat.yearPicks += 1; bump('year:' + first); await sleep(500); continue; }
      }
      const quick = await evalJs(`(() => {
        const pick = (sel) => { const b = document.querySelector(sel); if (b && b.offsetParent !== null && !b.disabled) { b.click(); return sel; } return ''; };
        return pick('#dsl-out') || pick('#dsl-yield') || pick('#dsl-next') || pick('#dsl-go') || pick('#ev-next') || pick('#ac-ok') || pick('#bt-clear') || pick('[data-cd-close]') || pick('[data-d4-confirm]');
      })()`);
      if (quick) { await sleep(450); stat.handled += 1; bump('quick:' + quick + '|' + (s.panel.title || '').slice(0, 8)); continue; }
      const opt = await evalJs(`(() => { const sels = ['[data-dsl]', '[data-cd]', '[data-d4-card]', '[data-aopt]', '[data-chore]']; for (const s of sels) { const b = [...document.querySelectorAll('#panel-root ' + s)].find((x) => !x.disabled && x.offsetParent !== null); if (b) { b.click(); return s; } } return ''; })()`);
      if (opt) { await sleep(450); stat.handled += 1; bump('opt:' + opt + '|' + (s.panel.title || '').slice(0, 8)); continue; }
      const sig = (s.panel.pid || '') + '|' + (s.panel.title || '').slice(0, 12) + '|' + s.panel.btns.map((b) => b.id || b.cls).join(',');
      if (!stat.unknown[sig]) {
        stat.unknown[sig] = 1;
        if (!unknownShots.has(sig) && shotsEnabled) { unknownShots.add(sig); stat.shots += 1; await snap(vpId, `unknown-${stat.shots}`); }
      } else stat.unknown[sig] += 1;
      const fb = await evalJs(`(() => {
        const pr = document.getElementById('panel-root');
        const btns = [...pr.querySelectorAll('button')].filter((b) => b.offsetParent !== null && !b.disabled);
        const pick = btns.find((b) => b.classList.contains('gold')) || btns.find((b) => /继续|知道了|收起|返回|跳过|关闭|走|好/.test(b.innerText || '')) || btns[0];
        if (pick) { pick.click(); return (pick.id || pick.innerText || '').trim().slice(0, 20); }
        return '';
      })()`);
      await sleep(500);
      bump('fallback:' + fb + '|' + (s.panel.title || '').slice(0, 8));
      if (!fb) { await pressKey('Escape'); await sleep(300); }
      continue;
    }
    await sleep(140);
  }
  console.log(`  [autoplay${label ? ' ' + label : ''}] years=${stat.years} cards=${stat.cards} yearPicks=${stat.yearPicks} heartq=${stat.heartq} handled=${stat.handled} unknown=${JSON.stringify(stat.unknown).slice(0, 300)} acts=${JSON.stringify(stat.acts).slice(0, 700)}`);
  return stat;
}

/* ============================== 场景：整局路径（第二段） ============================== */
let shotsEnabled = true;
async function scenarioFullLife(vp) {
  console.log(`\n--- [${vp.id}] 年度行动往返 → 加速整局（yearms=120）→ 大限 → 轮回 ---`);
  // 先在常速（60s/年）下测年度行动手牌/底栏往返，避免沙漏抢跑
  await send('Page.navigate', { url: `${BASE}/scenes.html?scene=map` });
  await waitFor("document.readyState === 'complete'", 30000);
  const ok0 = await waitFor("!!window.__scene", 30000);
  check(`[${vp.id}] 常速续玩加载（scenes?scene=map）`, ok0);
  await sleep(800);
  await snap(vp.id, 'life-01-map-start');
  flushBucket(`${vp.id}:续玩加载`);
  const st0 = await inspect();
  check(`[${vp.id}] 续玩保留本世存档（年岁/灵根）`, st0.year !== null && !!st0.spirit, `year=${st0.year} spirit=${st0.spirit}`);

  const hand = await clickSel('#dock-cards');
  await sleep(900);
  let s = await inspect();
  const handOpen = !!(s.panel && s.panel.d4 === 'hand');
  check(`[${vp.id}] 底栏「行动卡」打开三张年度行动卡`, hand.ok && handOpen, `${hand.err || hand.via || ''} pid=${s.panel && s.panel.pid} d4=${s.panel && s.panel.d4}`);
  if (handOpen) {
    await snap(vp.id, 'life-02-annual-hand');
    const hm = await metrics();
    check(`[${vp.id}] 年度行动手牌无横向溢出`, hm.overflowX <= 1, `overflowX=${hm.overflowX}`);
    await clickSel('#panel-root [data-d4-card="0"]');
    await sleep(700);
    s = await inspect();
    const confText = await textOf('#panel-root [data-d4-back]');
    check(`[${vp.id}] 手牌→确认页返回键文案「再想想 · 返回三张卡」`, s.panel && s.panel.d4 === 'confirm' && /返回三张卡/.test(confText), confText);
    await snap(vp.id, 'life-03-annual-confirm-from-hand');
    const bm = await metrics();
    check(`[${vp.id}] 年度确认页无横向溢出`, bm.overflowX <= 1, `overflowX=${bm.overflowX}`);
    const back = await clickSel('#panel-root [data-d4-back]');
    await sleep(600);
    s = await inspect();
    check(`[${vp.id}] 确认页「再想想」返回三张卡`, back.ok && s.panel && s.panel.d4 === 'hand', `d4=${s.panel && s.panel.d4}`);
    await clickSel('#panel-root [data-d4-card="0"]');
    await sleep(600);
    const cf = await clickSel('#panel-root [data-d4-confirm]');
    await sleep(1200);
    await snap(vp.id, 'life-04-annual-resolved');
    await step('年度行动（手牌→确认→去做）', null, { expectQuiet: true });
    s = await inspect();
    check(`[${vp.id}] 年度行动确认后回到可玩状态`, cf.ok && (!s.panel || s.panel.done || s.panel.card), `panel=${JSON.stringify(s.panel && s.panel.title)}`);
  }
  {
    await drainPanels();
    s = await inspect();
    check(`[${vp.id}] 年度行动后事件卡能走完（面板已清空）`, !s.panel, s.panel ? s.panel.title : '');
    await step('清掉年度行动后的事件卡', null, { expectQuiet: true });
    const actSel = await evalJs("(() => { const b = [...document.querySelectorAll('#dock-actions [data-action]')].find((x) => x.offsetParent !== null && !x.disabled); return b ? b.getAttribute('data-action') : ''; })()");
    check(`[${vp.id}] 底栏有可直接点的年度行动`, !!actSel, actSel);
    if (actSel) {
      let optSel = ''; let viaInfo = '';
      for (let k = 0; k < 4 && !optSel; k++) {
        const cur = await evalJs("(() => { const b = [...document.querySelectorAll('#dock-actions [data-action]')].find((x) => x.offsetParent !== null && !x.disabled); return b ? b.getAttribute('data-action') : ''; })()");
        const r = await clickSel(`#dock-actions [data-action="${cur || actSel}"]`);
        viaInfo = `${r.via || ''}${r.err ? ':' + r.err : ''}`;
        await sleep(900);
        optSel = await evalJs("(() => { const b = document.querySelector('#panel-root [data-aopt]'); return b ? b.getAttribute('data-aopt') : ''; })()");
        s = await inspect();
        if (optSel || s.panel) break;
      }
      const dbgToast = await textOf('#toast');
      const dbgFlags = await evalJs("(() => ({ open: document.getElementById('panel-root').classList.contains('open'), d4: document.getElementById('panel-root').dataset.pid || '', ink: document.getElementById('ink-wash')?.classList.contains('on') || false, moment: !!document.querySelector('.moment'), busy: document.body.className.slice(0, 120) }))()");
      check(`[${vp.id}] 底栏行动打开选项页`, !!optSel, `pid=${s.panel && s.panel.pid} opt=${optSel} via=${viaInfo} toast=${dbgToast} flags=${JSON.stringify(dbgFlags)}`);
      if (optSel) {
        await snap(vp.id, 'life-05-annual-action-opts');
        const hasClose = await visible('#panel-root [data-close]');
        check(`[${vp.id}] 年度行动选项页有「返回 · 收起」`, hasClose);
        await clickSel('#panel-root [data-aopt]');
        await sleep(600);
        const confText2 = await textOf('#panel-root [data-d4-back]');
        check(`[${vp.id}] 行动选项→确认页返回键文案「再想想 · 返回」`, confText2.includes('再想想') && !confText2.includes('三张卡'), confText2);
        await snap(vp.id, 'life-06-annual-confirm-from-act');
        const bk = await clickSel('#panel-root [data-d4-back]');
        await sleep(500);
        const backToOpts = !!(await inspect()).panel;
        check(`[${vp.id}] 确认页「再想想」返回行动选项页`, bk.ok && backToOpts);
        await clickSel('#panel-root [data-close]');
        await sleep(500);
        const closed = !(await inspect()).panel;
        check(`[${vp.id}] 行动选项页「返回 · 收起」可收起`, closed);
        await step('年度行动（底栏直点往返）', null, { expectQuiet: true });
      }
    }
  }
  await drainPanels();
  // 切到加速沙漏（游戏内置调试参数 yearms）跑完这一世
  await send('Page.navigate', { url: `${BASE}/scenes.html?scene=map&yearms=120` });
  await waitFor("document.readyState === 'complete'", 30000);
  check(`[${vp.id}] 带 yearms 续玩加载`, await waitFor("!!window.__scene", 30000));
  await sleep(800);
  flushBucket(`${vp.id}:切加速加载`);
  await snap(vp.id, 'life-07-autoplay-start');
  const stat = await autoplayFor(vp, { maxMs: Number(process.env.QA_LIFE_MS || 5 * 60 * 1000), untilDead: true, label: '→大限' });
  await sleep(600);
  await snap(vp.id, 'life-08-death');
  let sd = await inspect();
  let dead = !!(sd.panel && sd.panel.death);
  if (!dead && sd.year !== null) {
    const stat2 = await autoplayFor(vp, { maxMs: 4 * 60 * 1000, untilDead: true, label: '→大限(续)' });
    stat.years += stat2.years; stat.cards += stat2.cards;
    await sleep(500);
    sd = await inspect();
    dead = !!(sd.panel && sd.panel.death);
    await snap(vp.id, 'life-08b-death');
  }
  check(`[${vp.id}] 走到大限结算页（.lx-final）`, dead, `year=${sd.year} panelTitle=${sd.panel && sd.panel.title}`);
  if (dead) {
    const deathText = await textOf('#panel-root .lx-sheet-title');
    check(`[${vp.id}] 大限页有标题`, !!deathText, deathText);
    const dm = await metrics();
    check(`[${vp.id}] 大限页无横向溢出`, dm.overflowX <= 1, `overflowX=${dm.overflowX}`);
    await sleep(1500); // 结束页 .end-sec 入场延迟最长 .86s
    await snap(vp.id, 'life-08c-death-ready');
    const dbMiss = [];
    for (const id of ['share-card', 'save-chronicle', 'reborn']) { if (!(await visible('#' + id))) dbMiss.push(id); }
    check(`[${vp.id}] 大限页三按钮在（分享卡 / 抄下来 / 重入轮回）`, !dbMiss.length, dbMiss.join(','));
    await step('大限页', null, { expectQuiet: true });
    // 生成分享卡 → 结局分享卡浮层
    const sc = await clickSel('#share-card');
    await sleep(1100);
    const shareOpen = await evalJs("!!document.querySelector('.lx-share-overlay .lx-share-dialog')");
    const shareTitle = await textOf('.lx-share-dialog .lx-share-title');
    check(`[${vp.id}] 大限页「生成分享卡」→ 打开结局分享卡浮层`, sc.ok && shareOpen, `${sc.err || sc.via || ''} ${shareTitle}`.trim());
    if (shareOpen) {
      await snap(vp.id, 'life-09-death-share');
      const sm = await metrics();
      check(`[${vp.id}] 结局分享卡浮层无横向溢出`, sm.overflowX <= 1, `overflowX=${sm.overflowX}`);
      const hasPreview = await evalJs("(() => { const p = document.querySelector('.lx-share-preview'); return !!(p && (p.querySelector('canvas') || p.children.length)); })()");
      check(`[${vp.id}] 结局分享卡有预览`, hasPreview);
      await step('结局分享卡', null, { expectQuiet: true });
      const shc = await clickSel('.lx-share-close');
      await sleep(600);
      const shareClosed = await evalJs("!document.querySelector('.lx-share-overlay')");
      check(`[${vp.id}] 结局分享卡可关闭`, shc.ok && shareClosed, shc.err || shc.via || '');
      await sleep(400);
    }
    await snap(vp.id, 'life-10-death-again');
    const rebornVis = await visible('#reborn');
    check(`[${vp.id}] 关闭分享卡后回到大限页（重入轮回可见）`, rebornVis);
    const rb = await clickSel('#reborn');
    await sleep(900);
    check(`[${vp.id}] 点「重入轮回」`, rb.ok, rb.err || rb.via);
    const newLife = await waitFor("location.search.includes('newlife=1') && !!window.__scene", 20000);
    check(`[${vp.id}] 轮回到新一世（scenes?scene=gate&newlife=1）`, newLife, await evalJs('location.pathname + location.search'));
    await sleep(1500);
    await snap(vp.id, 'life-11-newlife');
    await step('轮回新一世加载', null, { expectQuiet: true });
    const fate2 = await waitFor("(() => { const el = document.getElementById('fate-pick'); return !!(el && !el.hidden); })()", 8000);
    if (fate2) {
      await sleep(1000);
      await snap(vp.id, 'life-12-newlife-fate');
      await clickSel('#fate-pick [data-fate-pick]');
      await sleep(500);
      await clickSel('#fate-pick [data-fp-confirm]');
      await sleep(900);
    }
    // 第二世从山门（gate 场景）开局：玩家点「回舆图」回舆图后年份才走
    const s1 = await inspect();
    if (s1.scene && s1.scene !== 'map') {
      const bk = await clickSel('#back-map');
      await sleep(1200);
      // 回舆图路上可能插一张事件卡：走完它
      if ((await inspect()).panel) await drainPanels();
      const mapOk = await waitFor("(document.getElementById('spots') || {}).dataset && document.getElementById('spots').dataset.scene === 'map' && !document.getElementById('panel-root').classList.contains('open')", 6000);
      check(`[${vp.id}] 第二世「回舆图」可从山门回舆图`, bk.ok && mapOk, `scene=${(await inspect()).scene}`);
    }
    // 切加速沙漏跑第二世几秒（验证第二世逻辑可跑）
    await send('Page.navigate', { url: `${BASE}/scenes.html?scene=map&yearms=120` });
    await waitFor("document.readyState === 'complete'", 30000);
    await waitFor("!!window.__scene", 30000);
    await sleep(700);
    flushBucket(`${vp.id}:第二世加速加载`);
    const stat3 = await autoplayFor(vp, { maxMs: 30000, untilDead: false, label: '第二世' });
    const s2 = await inspect();
    check(`[${vp.id}] 第二世可继续游玩（年份推进）`, s2.year !== null && s2.year > 16, `year=${s2.year} handled=${stat3.handled}`);
    await snap(vp.id, 'life-13-second-life');
    await step('第二世游玩', null, { expectQuiet: true });

    // 回标题 → 「继续命途」→ 全景 → 叩门 → 续档
    const yearBefore = s2.year;
    await send('Page.navigate', { url: `${BASE}/` });
    await waitFor("document.readyState === 'complete'", 30000);
    check(`[${vp.id}] 回标题页（带档）`, await waitFor("!!document.getElementById('menu-new')", 15000));
    await sleep(500);
    if (await visible('#opening-cg')) { await clickSel('#opening-skip'); await sleep(1300); }
    await waitFor("(() => { const el = document.getElementById('opening-cg'); return !el || el.hidden || getComputedStyle(el).display === 'none' || el.classList.contains('gone'); })()", 6000);
    const contEnabled = await evalJs("(() => { const b = document.getElementById('menu-continue'); return !!(b && !b.disabled); })()");
    const saveTxt = await textOf('#title-save-text');
    check(`[${vp.id}] 标题页「继续命途」可用且摘要可见`, contEnabled && !!saveTxt, saveTxt.slice(0, 50));
    await snap(vp.id, 'life-14-title-with-save');
    await flushBucket(`${vp.id}:回标题`);
    if (contEnabled) {
      const c = await clickSel('#menu-continue');
      const pOk = await waitFor("location.pathname.includes('panorama') && !!window.__pano", 15000);
      check(`[${vp.id}] 「继续命途」→ 山门全景（非 first）`, c.ok && pOk, await evalJs('location.pathname + location.search'));
      await sleep(600);
      const iv = await visible('#intro-skip');
      if (iv) { await clickSel('#intro-skip'); await sleep(900); }
      await waitFor("(() => { const el = document.getElementById('intro'); return !el || el.hidden || getComputedStyle(el).display === 'none' || el.classList.contains('gone'); })()", 6000);
      await sleep(500);
      // 第二世还没有写名/性别：全景会先问「你是谁」（性别门）→ 填上再叩门
      await sleep(700);
      const gateOn = await evalJs("(() => { const g = document.getElementById('gender-gate'); return !!(g && g.classList.contains('on')); })()");
      if (gateOn) {
        await snap(vp.id, 'life-14b-gender-gate');
        await clickSel('#gender-gate [data-gender="男"]');
        await evalJs(`(() => { const i = document.getElementById('gg-input'); if (i) { i.value = '阿青'; i.dispatchEvent(new Event('input', { bubbles: true })); } })()`);
        await sleep(200);
        const gg = await clickSel('#gg-go');
        await sleep(700);
        check(`[${vp.id}] 续玩时「你是谁」性别门可完成`, gg.ok, gg.err || gg.via || '');
      }
      const sp = await evalJs(`(() => { const s=[...document.querySelectorAll('.spot')].find((e) => /山门/.test(e.textContent || '')) || document.querySelector('.spot.near'); if (!s) return null; const r = s.getBoundingClientRect(); return { x: r.left + r.width/2, y: r.top + r.height/2 }; })()`);
      check(`[${vp.id}] 继续命途全景里「山门·叩门入宗」光点可见`, !!sp);
      if (sp) await clickAt(sp.x, sp.y);
      const scOk = await waitFor("location.pathname.includes('scenes') && !!window.__scene", 20000);
      await sleep(900);
      const cont = await inspect();
      check(`[${vp.id}] 继续存档进入主游戏且年份续上`, scOk && !String(cont.search).includes('first=1') && cont.year === yearBefore, `search=${cont.search} year=${cont.year} before=${yearBefore}`);
      await snap(vp.id, 'life-15-continued');
      await step('继续命途续档', null, { expectQuiet: true });
    }
  }
}

/* ============================== 场景：入口往返 ============================== */
async function scenarioEntries(vp) {
  console.log(`\n--- [${vp.id}] 入口往返 ---`);
  await send('Page.navigate', { url: `${BASE}/scenes.html?scene=map` });
  await waitFor("document.readyState === 'complete'", 30000);
  const ok = await waitFor("!!window.__scene", 30000);
  check(`[${vp.id}] 入口测试：scenes 加载`, ok);
  await sleep(800);
  flushBucket(`${vp.id}:入口-加载`);
  const hudIds = ['btn-bio', 'btn-mind', 'btn-ledger', 'btn-bag', 'btn-break', 'btn-more'];
  const hudBtns = await dumpButtons();
  const noHud = hudIds.filter((id) => !hudBtns.some((b) => b.id === id));
  check(`[${vp.id}] 局内 HUD 按钮齐全`, !noHud.length, noHud.join(','));
  for (const [id, label] of [['btn-bio', '人物'], ['btn-mind', '心事'], ['btn-ledger', '因果'], ['btn-bag', '袋子'], ['btn-break', '破境']]) {
    const r = await clickSel('#' + id);
    await sleep(700);
    let s = await inspect();
    const opened = !!s.panel;
    const title = (s.panel && s.panel.title) || '';
    await snap(vp.id, `entry-panel-${id.replace('btn-', '')}`);
    check(`[${vp.id}] 局内「${label}」面板可打开`, r.ok && opened, `${r.err || r.via || ''} ${title}`.trim());
    if (opened) {
      const pm = await metrics();
      check(`[${vp.id}] 「${label}」面板无横向溢出`, pm.overflowX <= 1, `overflowX=${pm.overflowX}`);
      await pressKey('Escape');
      await sleep(450);
      s = await inspect();
      check(`[${vp.id}] 「${label}」Esc 可关闭`, !s.panel, s.panel ? s.panel.title : '');
    }
    await step(`局内面板 ${label}`, null, { expectQuiet: true });
  }
  {
    const m = await clickSel('#btn-more');
    await sleep(450);
    const open = await evalJs("(() => { const e = document.getElementById('hud-more'); return !!(e && !e.hidden); })()");
    check(`[${vp.id}] 「更多」抽屉可展开`, m.ok && open, m.err || m.via || '');
    // btn-sect（宗门）结丹后才显示，练气期 display:none 属正常；其余 9 项常显
    const moreIds = ['btn-guide', 'btn-world', 'btn-folk', 'btn-mount', 'btn-shijing', 'btn-yujian', 'btn-codex', 'btn-achievements', 'btn-archive'];
    const sectInDom = await evalJs("(() => !!document.getElementById('btn-sect'))()");
    const miss = [];
    for (const id of moreIds) { if (!(await visible('#' + id))) miss.push(id); }
    check(`[${vp.id}] 「更多」抽屉 9 项常显齐全（+宗门按钮已挂 DOM，结丹后显示）`, !miss.length && sectInDom, miss.join(',') + (sectInDom ? '' : ' btn-sect缺'));
    await snap(vp.id, 'entry-more-drawer');
    for (const [id, label] of [['btn-guide', '入门'], ['btn-world', '天时'], ['btn-folk', '世人'], ['btn-sect', '宗门'], ['btn-mount', '坐骑'], ['btn-codex', '图鉴'], ['btn-achievements', '成就'], ['btn-archive', '命簿']]) {
      const isOpen = await evalJs("(() => { const e = document.getElementById('hud-more'); return !!(e && !e.hidden); })()");
      if (!isOpen) { await clickSel('#btn-more'); await sleep(350); }
      const r = await clickSel('#' + id);
      await sleep(800);
      const s = await inspect();
      const opened = !!s.panel;
      check(`[${vp.id}] 更多→「${label}」可打开`, r.ok && opened, `${r.err || r.via || ''} ${s.panel && s.panel.title}`.trim());
      if (opened) {
        await snap(vp.id, `entry-more-${id.replace('btn-', '')}`);
        const pm = await metrics();
        check(`[${vp.id}] 更多「${label}」无横向溢出`, pm.overflowX <= 1, `overflowX=${pm.overflowX}`);
        await pressKey('Escape'); await sleep(450);
        const closed = !(await inspect()).panel;
        check(`[${vp.id}] 更多「${label}」Esc 可关闭`, closed);
      }
      await step(`更多面板 ${label}`, null, { expectQuiet: true });
    }
    for (const [id, label, pathKey] of [['btn-shijing', '后山秘境', 'shijing'], ['btn-yujian', '御剑云游', 'yujian']]) {
      const isOpen = await evalJs("(() => { const e = document.getElementById('hud-more'); return !!(e && !e.hidden); })()");
      if (!isOpen) { await clickSel('#btn-more'); await sleep(350); }
      await clickSel('#' + id);
      const nav = await waitFor(`location.pathname.includes('${pathKey}')`, 12000);
      check(`[${vp.id}] 更多→「${label}」跳转 ${pathKey}.html`, nav, await evalJs('location.pathname'));
      await sleep(1500);
      await snap(vp.id, `entry-${pathKey}`);
      const em = await metrics();
      check(`[${vp.id}] ${label} 页无横向溢出`, em.overflowX <= 1, `overflowX=${em.overflowX}`);
      const hasTitle = await evalJs('document.title');
      check(`[${vp.id}] ${label} 页有标题`, !!hasTitle, hasTitle);
      await step(`${label} 页`, null, { expectQuiet: false });
      await send('Page.navigate', { url: `${BASE}/scenes.html?scene=map` });
      await waitFor("document.readyState === 'complete'", 30000);
      await waitFor("!!window.__scene", 30000);
      await sleep(500);
      flushBucket(`${vp.id}:回舆图-${pathKey}`);
    }
  }
}

/* ============================== 场景：舆图热点往返 ============================== */
async function scenarioSpots(vp) {
  console.log(`\n--- [${vp.id}] 舆图热点往返 ---`);
  const loadMap = async () => {
    await send('Page.navigate', { url: `${BASE}/scenes.html?scene=map` });
    await waitFor("document.readyState === 'complete'", 30000);
    await waitFor("!!window.__scene", 30000);
    await sleep(1000);
  };
  const listSpots = () => evalJs(`(() => [...document.querySelectorAll('#spots .spot')].filter((e) => e.offsetParent !== null).map((e) => { const r = e.getBoundingClientRect(); return { label: ((e.querySelector('.lab') || e).textContent || '').trim().slice(0, 14), x: r.left + r.width / 2, y: r.top + r.height / 2 }; }))()`);
  await loadMap();
  flushBucket(`${vp.id}:热点-加载`);
  const spots = await listSpots();
  check(`[${vp.id}] 舆图热点 >= 4 个`, spots.length >= 4, `n=${spots.length} ${spots.map((x) => x.label).join(' / ').slice(0, 120)}`);
  const off = spots.filter((x) => x.x < 2 || x.x > vp.width - 2 || x.y < 2 || x.y > vp.height - 2);
  check(`[${vp.id}] 舆图热点都在视口内`, !off.length, off.map((x) => x.label).join(','));
  const labels = spots.slice(0, 8).map((x) => x.label);
  for (const label of labels) {
    const cur = (await listSpots()).find((x) => x.label === label);
    if (!cur) { check(`[${vp.id}] 热点「${label}」仍在舆图上`, false); continue; }
    await clickAt(cur.x, cur.y);
    await sleep(1600);
    let st = null;
    let href = '';
    try { st = await inspect(); href = await evalJs('location.pathname + location.search'); } catch { st = null; }
    if (!st || !href.includes('scenes.html')) {
      const jumped = /shijing|yujian|dungeon|petal|panorama\.html\?pano=/.test(href);
      let jumpTitle = '';
      if (jumped) { try { jumpTitle = await evalJs('document.title'); } catch { jumpTitle = ''; } }
      check(`[${vp.id}] 热点「${label}」跳转对应页`, jumped && !!jumpTitle, `${href} title=${jumpTitle}`);
      flushBucket(`${vp.id}:热点 ${label} 跳转`);
      await loadMap();
    } else if (st.scene && st.scene !== 'map') {
      await snap(vp.id, `spot-scene-${st.scene}`);
      const m = await metrics();
      check(`[${vp.id}] 热点「${label}」→ 场景 ${st.scene}`, true, `scene=${st.scene}`);
      check(`[${vp.id}] 场景 ${st.scene} 无横向溢出`, m.overflowX <= 1, `overflowX=${m.overflowX}`);
      const bk = await clickSel('#back-map');
      await sleep(1500);
      const back = await inspect();
      check(`[${vp.id}] 场景 ${st.scene} 点「回舆图」返回舆图`, bk.ok && back.scene === 'map', `scene=${back.scene}`);
      flushBucket(`${vp.id}:热点 ${label} 场景往返`);
      if (back.scene !== 'map' || back.panel) await loadMap();
    } else if (st.panel) {
      const title = st.panel.title || '';
      await snap(vp.id, 'spot-panel');
      check(`[${vp.id}] 热点「${label}」打开面板`, true, title.slice(0, 30));
      await pressKey('Escape'); await sleep(450);
      if ((await inspect()).panel) await drainPanels(6);
      flushBucket(`${vp.id}:热点 ${label} 面板`);
      if ((await inspect()).scene !== 'map' || (await inspect()).panel) await loadMap();
    } else {
      check(`[${vp.id}] 热点「${label}」有响应`, false, '无面板/无场景切换/无跳转');
      flushBucket(`${vp.id}:热点 ${label}`);
    }
    if ((await inspect()).panel) await loadMap();
  }
}

/* ============================== 独立页 & 线上直达 ============================== */
async function scenarioPages(vp) {
  console.log(`\n--- [${vp.id}] 独立页 / 直达 ---`);
  const pages = [
    ['panorama.html', '山门全景', 2500],
    ['shijing.html', '后山秘境', 3000],
    ['yujian.html', '云游 3D', 3500],
    ['petal2d.html', '风回原', 2000],
    ['dungeon.html', '剑狱', 2500],
    ['r25-play.html', '七载命簿 R25', 1500],
    ['ui-r25.html', 'UI 原型 R25', 1500],
    ['ui-lab.html', 'UI lab', 1500],
    ['audio-audition/index.html', '音效试听', 1500],
  ];
  for (const [rel, label, settle] of pages) {
    await send('Page.navigate', { url: `${BASE}/${rel}` });
    await waitFor("document.readyState === 'complete'", 30000);
    await sleep(settle);
    await snap(vp.id, `page-${rel.replace(/[\/.]/g, '-')}`);
    const m = await metrics();
    check(`[${vp.id}] ${label} 页面加载（${rel}）`, !!m.title && m.sw > 0, `title=${m.title}`);
    check(`[${vp.id}] ${label} 无横向溢出`, m.overflowX <= 1, `overflowX=${m.overflowX} sw=${m.sw} vw=${m.vw}`);
    const rec = flushBucket(`${vp.id}:页面 ${label}`);
    check(`[${vp.id}] ${label} 无 console/page/network 错误`, !rec.console.length && !rec.page.length && !rec.net.length, (rec.console[0] || rec.page[0] || rec.net[0] || '').slice(0, 160));
  }
}

/* ============================== 运行 ============================== */
for (const vp of VIEWPORTS) {
  vpId = vp.id;
  console.log(`\n========== 视口 ${vp.id} ==========`);
  if (ONLY.includes('title')) await scenarioTitle(vp);
  if (ONLY.includes('path')) await scenarioPath(vp);
  if (ONLY.includes('life')) await scenarioFullLife(vp);
  if (ONLY.includes('entries')) await scenarioEntries(vp);
  if (ONLY.includes('spots')) await scenarioSpots(vp);
  if (ONLY.includes('pages')) await scenarioPages(vp);
}

report.results = results;
report.steps = stepLog;
report.snaps = snaps;
report.summary = { pass: passN, fail: failN };
if (JSON_OUT) {
  fs.mkdirSync(path.dirname(JSON_OUT), { recursive: true });
  fs.writeFileSync(JSON_OUT, JSON.stringify(report, null, 2));
}
console.log(`\n结果：PASS ${passN} / FAIL ${failN}`);
cleanup();
process.exit(failN ? 1 : 0);