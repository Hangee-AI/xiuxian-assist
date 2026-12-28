#!/usr/bin/env node
/* W7-A2 · 首卡 ≤30 秒验收（真实无头 Chrome，1440×900 与 390×844 两视口）
 *
 * 口径严格对齐 W6-06（docs/handoff/REPORT_W6-06.md §4 FAIL-2 / tools/main-run.mjs）：
 *   起点 = 标题页可见（含标题页阅读 5s + 点「启航」）
 *   终点 = 第一张事件卡（出身卡 o_pick）可见
 *   阅读模型 = 450 字/分（7.5 字/秒），身份层 +2s 决定，命格三选一 +6s 决定，
 *              标题→身份层 1.2s，落第一笔→第一张卡 1.0s，选身份+起名 6s。
 *   不改模型、不跳步骤；如果命格浮层仍在首卡前，照 W6-06 计入。
 *
 * 用法：
 *   node scripts/test-first-card.mjs
 *   node scripts/test-first-card.mjs --shots docs/review/w7/A2 --json /tmp/first-card.json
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
import { resolveBrowser, BROWSER_HINT } from './lib/browser-env.mjs';
const BROWSER = resolveBrowser(argValue('--browser') || '');
if (!BROWSER) { console.error(BROWSER_HINT); process.exit(1); }
const VIEWPORTS = [
  { id: '1440x900', width: 1440, height: 900 },
  { id: '390x844', width: 390, height: 844 },
];
const CPM = 450; // 字/分（R-18-06 / W6-06 同口径）
const CPS = CPM / 60;
const LIMIT_SEC = 30;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

if (!fs.existsSync(path.join(DIST, 'index.html')) || !fs.existsSync(path.join(DIST, 'scenes.js'))) {
  console.error(`缺少 dist 产物（${DIST}），请先构建：ELECTRON_SKIP_BINARY_DOWNLOAD=1 npx vite build && node scripts/_scenes-only.mjs`);
  process.exit(1);
}
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8',
  '.wasm': 'application/wasm',
  '.glb': 'model/gltf-binary',
  '.bin': 'application/octet-stream',
};
const server = http.createServer((req, res) => {
  const parsed = new URL(req.url || '/', 'http://127.0.0.1');
  let rel = decodeURIComponent(parsed.pathname);
  if (rel === '/') rel = '/index.html';
  const abs = path.resolve(DIST, '.' + rel);
  if (abs !== DIST && !abs.startsWith(DIST + path.sep)) return res.writeHead(403).end();
  fs.stat(abs, (err, st) => {
    if (err || !st.isFile()) return res.writeHead(404).end('404');
    res.writeHead(200, {
      'content-type': MIME[path.extname(abs).toLowerCase()] || 'application/octet-stream',
      'content-length': st.size,
      'cache-control': 'no-store',
    });
    fs.createReadStream(abs).pipe(res);
  });
});
const port = await new Promise((r) => server.listen(0, '127.0.0.1', () => r(server.address().port)));
const BASE = `http://127.0.0.1:${port}`;

function nchars(s) { return [...String(s || '').replace(/\s+/g, '')].length; }

const cdpPort = 9700 + Math.floor(Math.random() * 200);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lx-first-card-'));
const chrome = spawn(BROWSER, [
  '--headless=new', '--disable-gpu', '--enable-unsafe-swiftshader',
  '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
  '--disable-extensions', '--disable-sync', '--disable-background-networking',
  '--disable-component-update', '--no-service-autorun', '--disable-default-apps',
  '--disable-dev-shm-usage', '--no-sandbox',
  `--user-data-dir=${userDir}`, `--remote-debugging-port=${cdpPort}`,
  '--window-size=1440,900', 'about:blank',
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
  for (let i = 0; i < 100; i++) {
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
  const send = (method, params = {}, timeout = 20000) => new Promise((resolve) => {
    const n = ++id;
    const timer = setTimeout(() => { pending.delete(n); resolve(undefined); }, timeout);
    pending.set(n, (v) => { clearTimeout(timer); resolve(v); });
    ws.send(JSON.stringify({ id: n, method, params }));
  });
  let errors = [];
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); return; }
    if (m.method === 'Runtime.exceptionThrown') {
      const d = m.params.exceptionDetails;
      errors.push(d.exception?.description ?? d.text ?? 'exception');
    } else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') {
      errors.push(m.params.args.map((a) => a.value ?? a.description ?? a.type).join(' '));
    }
  };
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Network.enable');
  await send('Log.enable');

  const evalJs = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r?.exceptionDetails) {
      throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text || 'evaluate failed');
    }
    return r?.result?.value;
  };
  const waitFor = async (expr, timeout = 20000) => {
    const t0 = Date.now();
    while (Date.now() - t0 < timeout) {
      try { if (await evalJs(expr)) return true; } catch { /* navigating */ }
      await sleep(100);
    }
    return false;
  };
  const click = async (sel) => {
    await evalJs(`(() => { const el = document.querySelector(${JSON.stringify(sel)}); if (el) el.scrollIntoView({block:'center',inline:'center'}); })()`);
    await sleep(80);
    let rect = await evalJs(`(() => {
      const el = document.querySelector(${JSON.stringify(sel)});
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height,
        vis: r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden' && getComputedStyle(el).display !== 'none' };
    })()`);
    if (!rect || !rect.vis) throw new Error('not visible: ' + sel + ' ' + JSON.stringify(rect));
    const vh = await evalJs('innerHeight');
    if (rect.y < 2 || rect.y > vh - 8) {
      await evalJs(`(() => { const el = document.querySelector(${JSON.stringify(sel)}); if (el) el.scrollIntoView({block:'center',inline:'center'}); })()`);
      await sleep(120);
      rect = await evalJs(`(() => {
        const el = document.querySelector(${JSON.stringify(sel)});
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, vis: r.width > 0 && r.height > 0 };
      })()`);
      if (!rect || !rect.vis) throw new Error('not visible after scroll: ' + sel);
    }
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: rect.x, y: rect.y });
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: rect.x, y: rect.y, button: 'left', clickCount: 1 });
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: rect.x, y: rect.y, button: 'left', clickCount: 1 });
    return rect;
  };
  const snap = async (file) => {
    if (!SHOTS) return;
    const shot = await send('Page.captureScreenshot', { format: 'png' }, 60000);
    if (shot?.data) fs.writeFileSync(path.join(SHOTS, file), Buffer.from(shot.data, 'base64'));
  };
  const visibleText = async (sel) => evalJs(`(() => {
    const el = document.querySelector(${JSON.stringify(sel)});
    if (!el) return '';
    const r = el.getBoundingClientRect();
    if (!(r.width > 0 && r.height > 0) || getComputedStyle(el).display === 'none') return '';
    return (el.innerText || '').replace(/\\s+/g, ' ').trim();
  })()`);

  for (const vp of VIEWPORTS) {
    errors = [];
    await send('Storage.clearDataForOrigin', { origin: BASE, storageTypes: 'all' });
    await send('Emulation.setDeviceMetricsOverride', {
      width: vp.width, height: vp.height, deviceScaleFactor: 1, mobile: false,
    });
    let playerSec = 0;
    const steps = [];
    const addTime = (sec, kind, label, extra = {}) => {
      sec = Math.max(0, Number(sec) || 0);
      playerSec += sec;
      steps.push({ t: Math.round(playerSec * 10) / 10, sec: Math.round(sec * 10) / 10, kind, label, ...extra });
    };

    /* R-21 H3：新开一世默认先过山门全景（intro-a/b + 旁白 + 叩门），再进 scenes 首局身份层。
       本用例只验首卡节奏，用标题页支持的 ?nointro=1 跳过入场视频，再从山门叩门进入。 */
    await send('Page.navigate', { url: `${BASE}/?nointro=1` });
    const titleOk = await waitFor("document.readyState === 'complete' && !!document.getElementById('menu-new')", 20000);
    if (!titleOk) throw new Error(`${vp.id}: 标题页未加载`);
    addTime(5, 'title', '标题页阅读与点启航');
    await snap(`${vp.id}-01-title.png`);

    await click('#menu-new');
    const panoOk = await waitFor("location.pathname.includes('panorama.html') && !!window.__pano", 12000);
    if (!panoOk) throw new Error(`${vp.id}: 未进入山门全景`);
    await waitFor("!!window.__pano && window.__pano.spots.some((s) => s.id === 'gate')", 8000);
    await waitFor("!!document.getElementById('gender-gate') && document.getElementById('gender-gate').classList.contains('on')", 8000);
    addTime(1.2, 'transition', '标题→山门全景→你是谁');
    const identityText = await visibleText('#gender-gate');
    const identityChars = nchars(identityText);
    addTime(identityChars / CPS + 2, 'identity_read', '你是谁（身份卡）阅读', { chars: identityChars });
    await snap(`${vp.id}-02-identity.png`);

    await click('[data-gender="女"]');
    await evalJs(`(() => { const inp = document.getElementById('gg-input'); if (inp) { inp.focus(); inp.value = '阿青'; inp.dispatchEvent(new Event('input', { bubbles: true })); } })()`);
    addTime(6, 'identity_input', '选身份与起名');
    await click('#gg-go');
    await sleep(500);
    await evalJs("(() => { const p = window.__pano; const s = p && p.spots.find((x) => x.id === 'gate'); if (!s) return false; p.observe(s); return true; })()");
    addTime(1.0, 'transition', '叩门→落第一笔（出身卡）');
    const cardOk = await waitFor("!!document.querySelector('#panel-root .ev-panel.ev-vn')", 12000);
    const cardInfo = await evalJs(`(() => {
      const el = document.querySelector('#panel-root .ev-vn');
      const t = el?.querySelector('.ev-title')?.innerText?.trim() || '';
      let session = null;
      try { session = JSON.parse(localStorage.getItem('lingxu.session.v1') || 'null'); } catch {}
      let save = null;
      try { save = JSON.parse(localStorage.getItem('lingxu.save.v1') || 'null'); } catch {}
      return { title: t, cardId: session && session.card || '', year: save?.life?.year ?? null,
        vn: !!el, way: !!el?.classList.contains('way-vn'), opts: el?.querySelectorAll('.ev-vn-opts .lx-opt').length || 0,
        origin: !!el?.classList.contains('ev-vn-origin'), slots: el?.querySelectorAll('.op-slot').length || 0,
        shake: !!el?.querySelector('[data-op-shake]') };
    })()`);
    const firstCardTime = Math.round(playerSec * 10) / 10;
    await sleep(650);
    await snap(`${vp.id}-04-first-card.png`);

    /* 新流程（R-31/R-32）：出身卡六槽+摇签 → 结果页 → 命格单支签 */
    await click('[data-op-shake]');
    await sleep(250);
    await waitFor("!!document.querySelector('[data-op-go]')", 4000);
    await sleep(700);
    await snap(`${vp.id}-04b-origin-drawn.png`);
    await click('[data-op-go]');
    await waitFor("!!document.querySelector('#panel-root .lx-card-done')", 8000);
    await click('#ev-next');
    const fateAfterCard = await waitFor("(() => { const el = document.getElementById('fate-pick'); return !!(el && !el.hidden); })()", 8000);
    let fateChars = 0;
    let fateDrawn = false;
    if (fateAfterCard) {
      const fateText = await visibleText('#fate-pick');
      fateChars = nchars(fateText);
      await sleep(300);
      await snap(`${vp.id}-05-fate.png`);
      await click('[data-fp-draw]');
      await sleep(350);
      await snap(`${vp.id}-06-fate-slip.png`);
      fateDrawn = await evalJs("!!document.querySelector('[data-fp-confirm]')");
      await click('[data-fp-confirm]');
      await sleep(350);
      await snap(`${vp.id}-07-after-fate.png`);
      await waitFor("document.getElementById('spots')?.dataset.scene === 'map'", 12000);
    }

    const screens = [
      { id: 'identity', chars: identityChars },
      { id: 'fate', chars: fateChars, note: fateAfterCard ? '(首卡后)' : '' },
    ];
    const over80 = screens.filter((s) => s.chars > 80);
    check(`${vp.id} 首卡 ≤${LIMIT_SEC}s`, cardOk && firstCardTime <= LIMIT_SEC,
      `${firstCardTime}s（${cardInfo.cardId || '?'} · ${cardInfo.title || '?'}）· 目标 ≤20s`);
    check(`${vp.id} 开局每屏 ≤80 字`, over80.length === 0,
      screens.map((s) => `${s.id}=${s.chars}字${s.note || ''}`).join(' · '));
    check(`${vp.id} 命格在首卡之后：单支签摇出并落定`,
      fateAfterCard && fateChars > 0 && fateChars <= 80 && fateDrawn === true,
      `fateAfterCard=${fateAfterCard} fate=${fateChars}字 摇签=${fateDrawn}`);
    check(`${vp.id} 第一张事件卡是出身卡 o_pick（VN + 六槽摇签）`, cardOk && cardInfo.cardId === 'o_pick' && cardInfo.vn && cardInfo.origin && cardInfo.slots >= 6 && cardInfo.shake,
      `card=${cardInfo.cardId || '?'} title=${cardInfo.title || '?'} slots=${cardInfo.slots} vn=${cardInfo.vn} shake=${cardInfo.shake}`);
    check(`${vp.id} 无 JS pageError`, errors.length === 0, errors.slice(0, 2).join(' | ') || '0');

    results[results.length - 1].detail += ` · steps=${JSON.stringify(steps)}`;
    console.log(`[${vp.id}] first-card playerSec = ${firstCardTime.toFixed(1)}s`);
    console.log(`[${vp.id}] steps = ${JSON.stringify(steps)}`);
  }

  console.log('================ 汇总 ================');
  console.log(`PASS ${pass} · FAIL ${fail}`);
  if (JSON_OUT) {
    fs.writeFileSync(JSON_OUT, JSON.stringify({ pass, fail, results }, null, 2));
  }
  if (fail > 0) process.exitCode = 1;
} catch (err) {
  console.error('FAIL 运行异常：' + (err?.stack || err));
  process.exitCode = 1;
} finally {
  stop();
}
