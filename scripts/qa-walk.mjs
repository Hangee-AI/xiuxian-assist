#!/usr/bin/env node
/* rc.4 稳定化回归 · 整局玩家路径 + 全部入口往返（1440×900 / 390×844 双视口）
 *
 * 走法：从 / 开始（真实点击）→ 标题菜单往返 → 新开一世 → 山门全景（跳过开场）→ 叩门
 *       → 首局身份 → 首卡 → 命格 → 落第一笔 → 舆图 → 六入口往返 → 年度行动卡确认页返回文案
 *       → 加速沙漏（?yearms）连续玩多年（事件卡/年牌/余事/斗法/心魔三问/大限）
 *       → 大限 → 重入轮回 → 新一世继续。
 * 每步截图 + console error / uncaught / HTTP>=400 / 请求失败 统计，结果写 json。
 *
 * 用法：node scripts/qa-walk.mjs [--vp 1440,390] [--yearms 900] [--maxiter 600] [--maxms 420000]
 *                              [--out docs/review/rc4-qa] [--dist dist] [--browser /usr/local/bin/chromium]
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import crypto from 'node:crypto';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const argValue = (flag, def = '') => { const i = argv.indexOf(flag); return i >= 0 ? argv[i + 1] : def; };
const DIST = path.resolve(argValue('--dist', '') || path.join(root, 'dist'));
const OUT = path.resolve(argValue('--out', '') || path.join(root, 'docs/review/rc4-qa'));
import { resolveBrowser, BROWSER_HINT } from './lib/browser-env.mjs';
const BROWSER = resolveBrowser(argValue('--browser') || '');
if (!BROWSER) { console.error(BROWSER_HINT); process.exit(1); }
const VP_IDS = (argValue('--vp', '1440,390')).split(',').map((s) => s.trim()).filter(Boolean);
const YEARMS = Number(argValue('--yearms', '900')) || 900;
const MAXITER = Number(argValue('--maxiter', '600')) || 600;
const MAXMS = Number(argValue('--maxms', '420000')) || 420000;
const STOP_AFTER = argValue('--stop-after', '');
const VIEWPORTS = {
  1440: { id: '1440x900', width: 1440, height: 900 },
  390: { id: '390x844', width: 390, height: 844 },
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// --live <url>：不本地起静态服务，直接对线上跑（线上复验用）；默认读本地 dist/
const LIVE = (argValue('--live', '') || '').replace(/\/+$/, '');
if (!LIVE && !fs.existsSync(path.join(DIST, 'index.html'))) { console.error('缺少 dist/index.html，请先 build:all'); process.exit(1); }
fs.mkdirSync(OUT, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.txt': 'text/plain; charset=utf-8',
  '.wasm': 'application/wasm', '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json', '.bin': 'application/octet-stream',
};
const server = LIVE ? null : http.createServer((req, res) => {
  const parsed = new URL(req.url || '/', 'http://127.0.0.1');
  let rel = decodeURIComponent(parsed.pathname);
  if (rel === '/') rel = '/index.html';
  const abs = path.resolve(DIST, '.' + rel);
  if (abs !== DIST && !abs.startsWith(DIST + path.sep)) return res.writeHead(403).end();
  fs.stat(abs, (err, st) => {
    if (err || !st.isFile()) return res.writeHead(404).end('404');
    res.writeHead(200, {
      'content-type': MIME[path.extname(abs).toLowerCase()] || 'application/octet-stream',
      'content-length': st.size, 'cache-control': 'no-store',
    });
    fs.createReadStream(abs).pipe(res);
  });
});
const PORT = server ? await new Promise((r) => server.listen(0, '127.0.0.1', () => r(server.address().port))) : 0;
const BASE = LIVE || `http://127.0.0.1:${PORT}`;
if (LIVE) console.log(`线上复验：${LIVE}（不起本地静态服务）`);
const sha1File = (f) => { try { return crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex'); } catch { return ''; } };
const BUILD = (() => {
  try {
    if (LIVE) return { live: LIVE };
    const html = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
    const mj = html.match(/assets\/index-[A-Za-z0-9_-]+\.js/);
    const mc = html.match(/assets\/index-[A-Za-z0-9_-]+\.css/);
    let av = {};
    try { av = JSON.parse(fs.readFileSync(path.join(DIST, 'app-version.json'), 'utf8')); } catch { /* */ }
    const sj = path.join(DIST, 'scenes.js');
    return { indexJs: mj ? mj[0] : '', indexCss: mc ? mc[0] : '', webVersion: av.webVersion || '', scenesSha1: sha1File(sj), scenesBytes: fs.existsSync(sj) ? fs.statSync(sj).size : 0 };
  } catch { return {}; }
})();
console.log('构建：' + JSON.stringify(BUILD));

const CDP_PORT = 9300 + Math.floor(Math.random() * 300);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lx-qa-walk-'));
const chrome = spawn(BROWSER, [
  '--headless=new', '--disable-gpu', '--enable-unsafe-swiftshader', '--no-sandbox',
  '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
  '--disable-extensions', '--disable-sync', '--disable-background-networking',
  '--disable-component-update', '--no-service-autorun', '--disable-default-apps',
  '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required', '--mute-audio',
  `--user-data-dir=${userDir}`, `--remote-debugging-port=${CDP_PORT}`,
  '--window-size=1440,900', 'about:blank',
], { stdio: 'ignore' });

const cleanup = () => {
  try { ws?.close(); } catch { /* */ }
  try { chrome.kill('SIGKILL'); } catch { /* */ }
  try { fs.rmSync(userDir, { recursive: true, force: true }); } catch { /* */ }
  try { if (server) { server.closeAllConnections?.(); server.close(); } } catch { /* */ }
};

let ws = null;
try {
  let targetWs = null;
  for (let i = 0; i < 120; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`)).json();
      const page = list.find((t) => t.type === 'page');
      if (page?.webSocketDebuggerUrl) { targetWs = page.webSocketDebuggerUrl; break; }
    } catch { /* wait */ }
    await sleep(200);
  }
  if (!targetWs) throw new Error('chromium CDP 未就绪');
  ws = new WebSocket(targetWs);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });

  let msgId = 0;
  const pending = new Map();
  const send = (method, params = {}, timeout = 25000) => new Promise((resolve) => {
    const n = ++msgId;
    const timer = setTimeout(() => { pending.delete(n); resolve(undefined); }, timeout);
    pending.set(n, (v) => { clearTimeout(timer); resolve(v); });
    ws.send(JSON.stringify({ id: n, method, params }));
  });

  // 当前步骤的日志桶
  let bucket = { console: [], uncaught: [], http: [], netfail: [] };
  const newBucket = () => { bucket = { console: [], uncaught: [], http: [], netfail: [] }; };
  const ignoreUrl = (u) => /favicon\.ico/.test(u || '');
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); return; }
    if (m.method === 'Runtime.exceptionThrown') {
      const d = m.params.exceptionDetails;
      bucket.uncaught.push(String(d.exception?.description ?? d.text ?? 'exception').slice(0, 300));
    } else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') {
      bucket.console.push(m.params.args.map((a) => (a.value !== undefined ? a.value : a.description ?? a.type)).join(' ').slice(0, 300));
    } else if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') {
      if (!ignoreUrl(m.params.entry.url)) bucket.console.push(`[log] ${m.params.entry.text} ${m.params.entry.url || ''}`.slice(0, 300));
    } else if (m.method === 'Network.responseReceived') {
      const r = m.params.response;
      if (r.status >= 400 && !ignoreUrl(r.url)) bucket.http.push(`${r.status} ${r.url.replace(BASE, '')}`);
    } else if (m.method === 'Network.loadingFailed') {
      const t = m.params.type || '';
      if (!m.params.canceled && !/^(Media|Image|Ping)$/.test(t)) bucket.netfail.push(`${t} ${m.params.errorText} ${m.params.requestId}`);
    }
  };
  await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable'); await send('Log.enable');

  const evalJs = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r?.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text || 'evaluate failed');
    return r?.result?.value;
  };
  const waitFor = async (expr, timeout = 12000, step = 120) => {
    const t0 = Date.now();
    while (Date.now() - t0 < timeout) {
      try { if (await evalJs(expr)) return true; } catch { /* navigating */ }
      await sleep(step);
    }
    return false;
  };

  let vp = VIEWPORTS[1440];
  let shotSeq = 0;
  let vpDir = OUT;
  const snap = async (name) => {
    const shot = await send('Page.captureScreenshot', { format: 'png' }, 60000);
    if (!shot?.data) return null;
    const file = path.join(vpDir, `${String(++shotSeq).padStart(2, '0')}-${name}.png`);
    fs.writeFileSync(file, Buffer.from(shot.data, 'base64'));
    return file;
  };

  const clickEl = async (sel, { index = 0, real = true, jsFallback = true } = {}) => {
    const rect = await evalJs(`(() => {
      const els = [...document.querySelectorAll(${JSON.stringify(sel)})].filter((el) => {
        const cs = getComputedStyle(el); const r = el.getBoundingClientRect();
        return !el.disabled && cs.display !== 'none' && cs.visibility !== 'hidden' && cs.pointerEvents !== 'none' && r.width > 0 && r.height > 0;
      });
      const el = els[${index}];
      if (!el) return null;
      el.scrollIntoView({ block: 'center', inline: 'center' });
      const r = el.getBoundingClientRect();
      const x = r.left + r.width / 2, y = r.top + r.height / 2;
      const hit = document.elementFromPoint(x, y);
      const ok = !!hit && (hit === el || el.contains(hit) || hit.contains(el));
      return { x, y, w: r.width, h: r.height, ok, hit: hit ? (hit.id ? '#' + hit.id : (String(hit.className || hit.tagName).slice(0, 40))) : '' };
    })()`);
    if (!rect) {
      if (!jsFallback) return false;
      return evalJs(`(() => { const els = [...document.querySelectorAll(${JSON.stringify(sel)})].filter((el) => !el.disabled); const el = els[${index}]; if (!el) return false; el.click(); return true; })()`);
    }
    if (!rect.ok) console.log(`    [click] 目标被遮挡 ${sel} → ${rect.hit} @${Math.round(rect.x)},${Math.round(rect.y)}`);
    if (real) {
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: rect.x, y: rect.y });
      await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: rect.x, y: rect.y, button: 'left', clickCount: 1 });
      await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: rect.x, y: rect.y, button: 'left', clickCount: 1 });
      return true;
    }
    return evalJs(`(() => { const els = [...document.querySelectorAll(${JSON.stringify(sel)})].filter((el) => !el.disabled); const el = els[${index}]; if (!el) return false; el.click(); return true; })()`);
  };

  const pressKey = async (key, code = key, vk = 0) => {
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode: vk });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: vk });
  };
  const pressEsc = () => pressKey('Escape', 'Escape', 27);
  const pressEnter = () => pressKey('Enter', 'Enter', 13);

  const checks = [];
  let step = null;
  const begin = (id, name) => {
    newBucket();
    step = { id, name, ok: true, notes: [], console: [], uncaught: [], http: [], netfail: [], shots: [] };
  };
  const note = (s) => { if (step) step.notes.push(String(s)); };
  const check = (name, ok, detail = '') => {
    const rec = { name, ok: !!ok, detail: String(detail || '') };
    checks.push(rec);
    if (!ok) { if (step) { step.ok = false; step.notes.push(`FAIL ${name} ${detail}`); } }
    console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' · ' + detail : ''}`);
    return rec;
  };
  const end = () => {
    if (!step) return;
    step.console = bucket.console.slice(0, 8);
    step.uncaught = bucket.uncaught.slice(0, 8);
    step.http = bucket.http.slice(0, 12);
    step.netfail = bucket.netfail.slice(0, 8);
    if (step.console.length || step.uncaught.length || step.http.length) step.ok = false;
    if (step.ok === false && step.notes.every((n) => !n.startsWith('FAIL'))) step.notes.push('step 有 console/HTTP 错误');
    results.push(step);
    step = null;
  };
  const results = [];

  const snapStep = async (name) => { const f = await snap(name); if (f && step) step.shots.push(path.relative(OUT, f)); };

  const stateInfo = async () => evalJs(`(() => {
    try {
      const s = window.__scene && window.__scene.state ? window.__scene.state() : null;
      if (!s) return null;
      const l = s.life || {};
      return { year: l.year ?? null, span: l.span ?? null, merit: s.merit ?? null, realm: l.realm ?? null,
        gender: l.gender || '', name: l.name || '', flags: Object.keys(l.flags || {}).slice(0, 12),
        no: l.no ?? null, lives: l.lives ?? null };
    } catch (e) { return { err: String(e) }; }
  })()`);

  const overflow = async () => evalJs(`({ sw: document.documentElement.scrollWidth, iw: innerWidth, over: document.documentElement.scrollWidth > innerWidth + 1 })`);

  /* 页面内探测：下一步该点什么（只读，不改状态） */
  const PROBE = `(() => {
    const q = (s) => document.querySelector(s);
    const vis = (el) => {
      if (!el || el.hidden) return false;
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden') return false;
      const r = el.getBoundingClientRect();
      return r.width > 1 && r.height > 1;
    };
    const panel = q('#panel-root');
    const open = !!(panel && panel.classList.contains('open') && (panel.innerHTML || '').trim());
    const pid = open ? (panel.dataset.pid || '') : '';
    const base = { open: open, pid: pid };
    const reborn = q('#reborn');
    if (vis(reborn)) return Object.assign(base, { kind: 'death' });
    // 过场层优先：换景过场（.lx-tr，可点任意处跳过）或墨幕（#ink-wash.on）盖着时，
    // 点面板/按钮只会点到过场上——先等它演完（≤1.2s）。
    const trEl = q('.lx-tr');
    if (trEl) return Object.assign(base, { kind: 'busy', why: 'scene-transition' });
    if (q('#ink-wash.on')) return Object.assign(base, { kind: 'busy', why: 'ink' });
    const duel = q('#card-duel.on');
    if (duel) {
      const cdClose = q('#card-duel [data-cd-close]');
      if (vis(cdClose)) return Object.assign(base, { kind: 'duel-close', sel: '#card-duel [data-cd-close]' });
      const cds = [...document.querySelectorAll('#card-duel [data-cd]')].filter((b) => !b.disabled && vis(b));
      if (cds.length) return Object.assign(base, { kind: 'duel-act', sel: '#card-duel [data-cd]:not([disabled])' });
      return Object.assign(base, { kind: 'busy' });
    }
    const fpTop = q('#fate-pick');
    if (fpTop && !fpTop.hidden && vis(fpTop)) {
      if (fpTop.dataset.mode === 'drawn' && vis(q('#fate-pick [data-fp-confirm]'))) return Object.assign(base, { kind: 'click', sel: '#fate-pick [data-fp-confirm]', why: 'fate-confirm' });
      if (vis(q('#fate-pick [data-fp-draw]'))) return Object.assign(base, { kind: 'click', sel: '#fate-pick [data-fp-draw]', why: 'fate-draw' });
      return Object.assign(base, { kind: 'busy', why: 'fate-settling' });
    }
    const msc = q('#map-spot-card.on');
    if (msc && vis(msc)) return Object.assign(base, { kind: 'click', sel: '#map-spot-card [data-map-close]', why: 'map-spot-close' });
    if (open) {
      if (vis(q('#hq-continue'))) return Object.assign(base, { kind: 'click', sel: '#hq-continue', why: 'heartq-continue' });
      if (vis(q('#hq-skip'))) return Object.assign(base, { kind: 'click', sel: '#hq-skip', why: 'heartq-skip' });
      if (vis(q('[data-hq-opt]'))) return Object.assign(base, { kind: 'click', sel: '[data-hq-opt]', why: 'heartq-opt' });
      if (panel.classList.contains('lx-card-done') && vis(q('#ev-next'))) return Object.assign(base, { kind: 'click', sel: '#ev-next', why: 'card-done-next' });
      if (vis(q('#ev-next'))) return Object.assign(base, { kind: 'click', sel: '#ev-next', why: 'ev-next' });
      if (vis(q('#panel-root [data-op-shake]'))) return Object.assign(base, { kind: 'click', sel: '#panel-root [data-op-shake]', why: 'origin-shake' });
      if (vis(q('#panel-root [data-op-go]'))) return Object.assign(base, { kind: 'click', sel: '#panel-root [data-op-go]', why: 'origin-go' });
      const evBtns = [...panel.querySelectorAll('[data-ev]')].filter((b) => vis(b) && !b.disabled && !b.closest('.op-pool') && !b.closest('[hidden]'));
      if (evBtns.length) return Object.assign(base, { kind: 'click', sel: '#panel-root [data-ev]', why: 'ev-opt', n: evBtns.length });
      if (vis(q('#panel-root [data-vn-next]'))) return Object.assign(base, { kind: 'click', sel: '#panel-root [data-vn-next]', why: 'vn-next' });
      if (vis(q('[data-d4-card]'))) return Object.assign(base, { kind: 'click', sel: '[data-d4-card]', why: 'd4-card' });
      if (vis(q('[data-y]'))) return Object.assign(base, { kind: 'click', sel: '[data-y]', why: 'year-choice' });
      if (vis(q('[data-aopt]'))) return Object.assign(base, { kind: 'click', sel: '[data-aopt]', why: 'action-opt' });
      if (vis(q('[data-d4-confirm]'))) return Object.assign(base, { kind: 'click', sel: '[data-d4-confirm]', why: 'd4-confirm' });
      if (vis(q('#bt-clear'))) return Object.assign(base, { kind: 'click', sel: '#bt-clear', why: 'bt-clear' });
      if (vis(q('#again'))) return Object.assign(base, { kind: 'click', sel: '#again', why: 'again' });
      const closeBtn = [...panel.querySelectorAll('[data-close]')].find((b) => vis(b));
      if (closeBtn) return Object.assign(base, { kind: 'click', sel: '#panel-root [data-close]', why: 'panel-close' });
      const wants = ['继续', '收下', '知道了', '好的', '下一步', '收起（Esc）', '收起', '关闭', '离开'];
      const gbtn = [...panel.querySelectorAll('button')].find((b) => vis(b) && !b.disabled && wants.includes((b.innerText || '').replace(/\\s+/g, '')));
      if (gbtn) return Object.assign(base, { kind: 'click', sel: '#panel-root button', why: 'generic', text: (gbtn.innerText || '').trim().slice(0, 20) });
      return Object.assign(base, { kind: 'unknown-panel', title: (panel.querySelector('.panel-title')?.innerText || '').replace(/\\s+/g, ' ').trim().slice(0, 60) });
    }
    const ac = q('#act-card');
    if (ac && !ac.hidden) return Object.assign(base, { kind: 'click', sel: '#ac-ok', why: 'act-card' });
    const yj = q('#yujian-return');
    if (yj && !yj.hidden) return Object.assign(base, { kind: 'click', sel: '#yr-close', why: 'yujian-return' });
    const mc = q('#mind-call');
    // 叫住卡收起后只是去掉 .show（opacity:0 + pointer-events:none，仍占着布局盒）——只认 .show
    if (mc && mc.classList.contains('show') && vis(mc)) {
      const b = [...mc.querySelectorAll('#mc-acts button')].find((x) => vis(x) && !x.disabled);
      if (b) return Object.assign(base, { kind: 'click', sel: '#mc-acts button', why: 'mind-call' });
    }
    const yr = q('#year-result');
    if (yr && yr.classList.contains('show')) return Object.assign(base, { kind: 'click', sel: '#year-result', why: 'year-result' });
    const rtd = q('#rotate-hint-dismiss');
    if (rtd && vis(rtd)) return Object.assign(base, { kind: 'click', sel: '#rotate-hint-dismiss', why: 'rotate-hint' });
    const hg = q('#hour-guide');
    if (hg && !hg.hidden && vis(hg)) {
      for (const s of ['#hg-x', '#hg-ok', '#hg-cta']) { const b = q(s); if (b && vis(b)) return Object.assign(base, { kind: 'click', sel: s, why: 'hour-guide' }); }
      return Object.assign(base, { kind: 'click', sel: '#hour-guide', why: 'hour-guide-any' });
    }
    const op = q('#opening');
    if (op && document.body.classList.contains('opening') && vis(op)) return Object.assign(base, { kind: 'click-body', why: 'opening' });
    const fr = q('#first-run');
    if (fr && !fr.hidden) return Object.assign(base, { kind: 'first-run' });
    const fnext = q('#first-run-next');
    if (fnext && !fnext.hidden) return Object.assign(base, { kind: 'click', sel: '#first-run-next-go', why: 'first-run-next' });
    const ink = q('#ink-wash');
    if (ink && ink.classList.contains('on')) return Object.assign(base, { kind: 'busy', why: 'ink' });
    return Object.assign(base, { kind: 'idle' });
  })()`;

  /* 把当前挡路的浮层/卡/年牌一路点完，直到回到可点的舆图。
     返回 'idle' | 'death' | 'unknown-panel' | 'timeout'。 */
  const settle = async (maxMs = 15000) => {
    const t0 = Date.now();
    let idleSince = 0;
    let guideLast = '';
    let guideLoops = 0;
    let lastCk = '';
    let sameCk = 0;
    // 空闲要连续保持 IDLE_MS 才收工：年底余事/年牌/余事卡之间隔了几百毫秒才弹下一层，不能一看空就走
    const IDLE_MS = 800;
    while (Date.now() - t0 < maxMs) {
      let a;
      try { a = await evalJs(PROBE); } catch { await sleep(150); continue; }
      if (!a) { await sleep(150); continue; }
      if (a.kind === 'idle') {
        if (!idleSince) idleSince = Date.now();
        if (Date.now() - idleSince >= IDLE_MS) { return 'idle'; }
        await sleep(120); continue;
      }
      idleSince = 0;
      if (a.kind === 'death') { console.log(`    [settle] exit=death (${Date.now() - t0}ms)`); return 'death'; }
      if (a.kind === 'unknown-panel') { console.log(`    [settle] exit=unknown-panel title=${a.title || ''}`); return 'unknown-panel'; }
      if (a.kind === 'busy') { await sleep(180); continue; }
      if (a.kind === 'click-body') {
        await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: vp.width / 2, y: vp.height / 2, button: 'left', clickCount: 1 });
        await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: vp.width / 2, y: vp.height / 2, button: 'left', clickCount: 1 });
        await sleep(200); continue;
      }
      if (a.kind === 'first-run') {
        if (await evalJs("!document.querySelector('#first-run')?.hidden")) {
          await clickEl('[data-fr-gender]');
          await evalJs(`(() => { const inp = document.getElementById('fr-name'); if (inp) { inp.value = '阿青'; inp.dispatchEvent(new Event('input', { bubbles: true })); } })()`);
          await sleep(120);
          await clickEl('#first-run-go');
        } else { await evalJs("window.__firstRun && window.__firstRun.start && window.__firstRun.start()"); }
        await sleep(350); continue;
      }
      if (a.kind === 'click' || a.kind === 'duel-close' || a.kind === 'duel-act') {
        // 窄屏「入门 N/7 · 下一步」常驻条（no #hg-x/#hg-ok，只有 #hg-cta）：
        // 带我去→开面板→关掉→又弹同一条；两轮没变化就按玩家路径打开入门面板点「跳过引导」。
        if (a.why === 'hour-guide' && a.sel === '#hg-cta') {
          const hgTxt = await evalJs("(document.querySelector('#hour-guide')?.innerText || '').replace(/\\s+/g, ' ').slice(0, 48)");
          if (hgTxt === guideLast) guideLoops += 1; else { guideLoops = 0; guideLast = hgTxt; }
          if (guideLoops >= 2) {
            console.log(`    [settle] 窄屏入门下一步常驻条循环 → 打开入门面板跳过引导：${hgTxt}`);
            await evalJs("window.__scene && window.__scene.open && window.__scene.open('guide')");
            await sleep(500);
            await clickEl('#panel-root [data-guide-skip]');
            await sleep(500);
            guideLast = ''; guideLoops = 0;
            continue;
          }
        }
        // A-02 稳定化：同一种点击连点 5 次还弹回来（例如 #hour-guide 引导条关了又起），继续点只是空转 → 记 stuck 退出
        const ck = `${a.why || a.kind}|${a.sel}`;
        if (ck === lastCk) sameCk += 1; else { lastCk = ck; sameCk = 1; }
        if (sameCk >= 5) { console.log(`    [settle] exit=stuck (${Date.now() - t0}ms) 连点 ${sameCk} 次仍是 ${ck}`); return 'stuck'; }
        console.log(`    [settle] ${a.why || a.kind} → ${a.sel}${a.text ? ` (${a.text})` : ''}`);
        await clickEl(a.sel);
        await sleep(120); continue;
      }
      await sleep(150);
    }
    console.log(`    [settle] exit=timeout (${Date.now() - t0}ms)`);
    return 'timeout';
  };

  /* ---------- 单视口整局走查 ---------- */
  async function runViewport(vpKey) {
    vp = VIEWPORTS[vpKey];
    vpDir = path.join(OUT, `vp-${vp.width}`);
    fs.mkdirSync(vpDir, { recursive: true });
    shotSeq = 0;
    results.length = 0;
    checks.length = 0;
    console.log(`\n========== 视口 ${vp.id} ==========`);

    await send('Storage.clearDataForOrigin', { origin: BASE, storageTypes: 'all' });
    await send('Emulation.setDeviceMetricsOverride', { width: vp.width, height: vp.height, deviceScaleFactor: 1, mobile: false });

    /* --- A. 标题页 --- */
    begin('A1', '标题页加载');
    await send('Page.navigate', { url: `${BASE}/` });
    const titleOk = await waitFor("document.readyState === 'complete' && !!document.getElementById('menu-new')", 25000);
    await sleep(1500);
    check(`${vp.id} 标题页加载`, titleOk);
    await snapStep('title');
    const ov = await overflow();
    check(`${vp.id} 标题页无横向溢出`, !ov.over, `scrollW=${ov.sw} innerW=${ov.iw}`);
    const titleInfo = await evalJs(`({
      version: document.getElementById('title-version')?.textContent || '',
      continueDisabled: !!document.getElementById('menu-continue')?.disabled,
      introHidden: !!document.getElementById('intro')?.hidden,
      bgOn: !!document.getElementById('title-bg'),
      menuVisible: (() => { const b = document.getElementById('menu-new'); const r = b.getBoundingClientRect(); return r.width > 0 && r.height > 0; })(),
    })`);
    note(JSON.stringify(titleInfo));
    check(`${vp.id} 标题页版本号显示`, /1\.0\.0-rc\./.test(titleInfo.version), titleInfo.version);
    check(`${vp.id} 无存档时 继续命途 禁用、新开一世 可见`, titleInfo.continueDisabled && titleInfo.menuVisible);
    end();

    /* --- B. 标题页菜单往返 --- */
    const titleEntries = [
      ['menu-settings', /设置/], ['menu-saves', /存档/], ['menu-about', /说明|关于/],
      ['menu-credits', /制作名单|制作/], ['menu-share', /分享卡/], ['menu-ledger', /命簿/],
    ];
    for (const [id, re] of titleEntries) {
      begin(`B-${id}`, `标题 ${id}`);
      // R-31/R-32：二级入口收在「更多 ▾」里，先展开。
      const needMore = await evalJs("(() => { const s = document.getElementById('title-secondary'); return !!s && s.hidden; })()");
      if (needMore) { await clickEl('#menu-more'); await sleep(250); }
      const clicked = await clickEl(`#${id}`);
      let earlyToast = '';
      if (id === 'menu-share') {
        await sleep(180);
        earlyToast = await evalJs("[...document.querySelectorAll('.toast')].map((t) => t.textContent || '').join(' | ')");
        note('share@180ms toast=' + JSON.stringify(earlyToast) + ' panelOpen=' + await evalJs("document.getElementById('panel-root')?.classList.contains('open')") + ' active=' + await evalJs("document.activeElement && (document.activeElement.id || document.activeElement.tagName)"));
      }
      const opened = clicked && await waitFor("document.getElementById('panel-root')?.classList.contains('open')", 8000);
      await sleep(500);
      await snapStep(`title-${id}`);
      const pInfo = await evalJs(`(() => {
        const p = document.querySelector('#panel-root .panel');
        if (!p) return null;
        return { title: (p.querySelector('.panel-title')?.innerText || '').replace(/\\s+/g, ' ').trim(),
          w: Math.round(p.getBoundingClientRect().width), vw: innerWidth,
          over: document.documentElement.scrollWidth > innerWidth + 1 };
      })()`);
      if (!pInfo && id === 'menu-share') {
        // 白簿时分享卡只给一句提示，不开面板（设计如此）
        const toastText = earlyToast || await evalJs("[...document.querySelectorAll('.toast')].map((t) => t.textContent || '').join(' | ').replace(/\\s+/g, ' ').trim()");
        check(`${vp.id} 白簿点分享卡给提示（不弹空面板）`, /尚白|还没有/.test(toastText), toastText.slice(0, 60));
      } else {
        check(`${vp.id} 标题 ${id} 打开面板`, opened && !!pInfo, pInfo ? `title=${pInfo.title} w=${pInfo.w}/${pInfo.vw}` : 'no panel');
        if (pInfo) check(`${vp.id} 标题 ${id} 面板标题`, re.test(pInfo.title), pInfo.title);
      }
      // 关闭：点 .panel-close
      if (pInfo) {
        await clickEl('#panel-root .panel-close');
        const closed = await waitFor("!document.getElementById('panel-root')?.classList.contains('open')", 4000);
        check(`${vp.id} 标题 ${id} 可关闭`, closed);
        await sleep(500); // 等关闭过渡收完，避免下一击落在残影遮罩上
      }
      end();
    }

    if (STOP_AFTER === 'B') return { viewport: vp.id, at: new Date().toISOString(), checks, results, ageStats: {}, endState: null, ageMs: 0 };

    /* --- C. 新开一世 → 山门全景 → 跳过开场 → 叩门 --- */
    begin('C1', '新开一世→山门全景');
    newBucket();
    const c1ok = await clickEl('#menu-new');
    const panoOk = c1ok && await waitFor("/^\\/panorama(\\.html)?$/.test(location.pathname) && !!window.__pano", 90000);
    check(`${vp.id} 新开一世进山门全景`, panoOk, await evalJs('location.pathname + location.search'));
    await sleep(2200);
    await snapStep('panorama-intro');
    // 跳过开场（#intro-skip 或动态 #intro-tap-skip；或 Esc）
    let skipSel = null;
    for (const s of ['#intro-tap-skip', '#intro-skip']) {
      const vis = await evalJs(`(() => { const el = document.querySelector(${JSON.stringify(s)}); if (!el) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && !el.hidden; })()`);
      if (vis) { skipSel = s; break; }
    }
    if (skipSel) await clickEl(skipSel);
    else { note('未找到跳过按钮，用 Esc'); await pressEsc(); }
    const gateReady = await waitFor("document.getElementById('spots') && document.querySelectorAll('#spots .spot').length > 0", 25000);
    await sleep(700);
    check(`${vp.id} 跳过开场后到山门全景热点`, gateReady, skipSel ? `skip=${skipSel}` : 'Esc');
    const ggOn = await waitFor("!!document.getElementById('gender-gate') && document.getElementById('gender-gate').classList.contains('on')", 6000, 40);
    if (ggOn) {
      await clickEl('[data-gender="男"]');
      await evalJs(`(() => { const inp = document.getElementById('gg-input'); if (inp) { inp.focus(); inp.value = '阿青'; inp.dispatchEvent(new Event('input', { bubbles: true })); } })()`);
      await clickEl('#gg-go');
      await waitFor("!document.getElementById('gender-gate')?.classList.contains('on')", 5000, 40);
      await sleep(350);
    }
    check(`${vp.id} 山门全景问身份（性别+昵称）`, ggOn, 'gender-gate.on');
    await snapStep('panorama-gate');
    // 点山门热点（真实点击；点不到再用 __pano.observe）
    let spotClicked = await evalJs(`(() => {
      const els = [...document.querySelectorAll('#spots .spot')];
      const el = els.find((x) => /山门|叩门/.test(x.innerText || ''));
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height };
    })()`);
    if (spotClicked && spotClicked.w > 0 && spotClicked.x > 2 && spotClicked.x < vp.width - 2 && spotClicked.y > 2 && spotClicked.y < vp.height - 2) {
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: spotClicked.x, y: spotClicked.y });
      await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: spotClicked.x, y: spotClicked.y, button: 'left', clickCount: 1 });
      await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: spotClicked.x, y: spotClicked.y, button: 'left', clickCount: 1 });
      note(`山门热点真实点击 (${Math.round(spotClicked.x)},${Math.round(spotClicked.y)}) ${Math.round(spotClicked.w)}x${Math.round(spotClicked.h)}`);
    } else {
      note(`山门热点不在视口内或不可点：${JSON.stringify(spotClicked)} → 用 __pano.observe`);
    }
    let toScenes = await waitFor("/^\\/scenes(\\.html)?$/.test(location.pathname)", 10000);
    if (!toScenes) {
      await evalJs("(() => { const p = window.__pano; const s = p && p.spots.find((x) => x.id === 'gate'); if (s) p.observe(s); return !!s; })()");
      toScenes = await waitFor("/^\\/scenes(\\.html)?$/.test(location.pathname)", 45000);
    }
    check(`${vp.id} 叩门进入主游戏 scenes`, toScenes, await evalJs('location.pathname + location.search'));
    end();

    /* --- D. 首局：出身卡（VN 摇签）→ 命格单支签 → 落第一笔 --- */
    begin('D1', '首局出身卡');
    const sceneReady = await waitFor('!!window.__scene', 25000);
    check(`${vp.id} 主游戏 __scene 就绪`, sceneReady);
    const originOk = await waitFor("!!document.querySelector('#panel-root .ev-panel.ev-vn.ev-vn-origin')", 15000);
    const bootGone = await waitFor("(() => { const b = document.getElementById('lx-boot'); return !b || b.classList.contains('done'); })()", 90000);
    if (!bootGone) note('boot overlay 90s 未 done');
    await sleep(650);
    await snapStep('first-card');
    const cardInfo = await evalJs(`(() => {
      let session = null; try { session = JSON.parse(localStorage.getItem('lingxu.session.v1') || 'null'); } catch {}
      const el = document.querySelector('#panel-root .ev-vn');
      return { cardId: session && session.card || '', title: el?.querySelector('.ev-title')?.innerText?.trim() || '',
        vn: !!el, origin: !!el?.classList.contains('ev-vn-origin'), opts: el ? el.querySelectorAll('[data-ev]').length : 0 };
    })()`);
    check(`${vp.id} 第一张卡 o_pick 以 VN 出身卡出现`, originOk && cardInfo.cardId === 'o_pick' && cardInfo.vn && cardInfo.origin && cardInfo.opts > 0, JSON.stringify(cardInfo));
    end();

    begin('D2', '出身卡→命格单支签→落第一笔');
    await clickEl('#panel-root [data-op-shake]');
    const opGoOk = await waitFor("!!document.querySelector('#panel-root [data-op-go]')", 4000);
    await snapStep('origin-drawn');
    await clickEl('#panel-root [data-op-go]');
    const doneOk = await waitFor("!!document.querySelector('#panel-root .lx-card-done')", 8000);
    await sleep(350);
    await snapStep('first-card-done');
    check(`${vp.id} 出身卡摇签→选后出结算卡`, opGoOk && doneOk);
    await clickEl('#ev-next');
    const fateOk = await waitFor("(() => { const el = document.getElementById('fate-pick'); return !!(el && !el.hidden && el.dataset.mode === 'tube'); })()", 8000);
    await sleep(350);
    await snapStep('fate-pick');
    check(`${vp.id} 命格签筒浮层弹出（单支签）`, fateOk);
    await clickEl('#fate-pick [data-fp-draw]');
    const fateDrawnOk = await waitFor("document.getElementById('fate-pick')?.dataset.mode === 'drawn' && !!document.querySelector('#fate-pick [data-fp-confirm]')", 5000);
    await sleep(350);
    await snapStep('fate-drawn');
    const fc = await evalJs("({ slip: document.querySelectorAll('#fate-pick .fp-slip').length, id: document.querySelector('#fate-pick .fp-slip')?.dataset.fatePick || '' })");
    check(`${vp.id} 摇一签后单支落定`, fateDrawnOk && fc.slip === 1 && !!fc.id, JSON.stringify(fc));
    await clickEl('#fate-pick [data-fp-confirm]');
    const nextOk = await waitFor("(() => { const el = document.getElementById('first-run-next'); return !!(el && !el.hidden); })()", 6000);
    await sleep(300);
    await snapStep('first-run-next');
    check(`${vp.id} 命格落定→第一笔已落`, nextOk);
    await clickEl('#first-run-next-go');
    const mapOk = await waitFor("document.getElementById('spots')?.dataset.scene === 'map' && (() => { const d = document.getElementById('map-dock'); const r = d?.getBoundingClientRect(); return !!d && !d.hidden && r.width > 0 && r.height > 0; })()", 10000);
    await sleep(1800);
    await snapStep('map-after-first-run');
    check(`${vp.id} 进入舆图`, mapOk);
    const s0 = await stateInfo();
    note('state=' + JSON.stringify(s0));
    check(`${vp.id} 新一世状态（姓名/性别/年岁）`, !!s0 && s0.name === '阿青' && s0.gender === '男' && s0.year >= 16, JSON.stringify(s0));
    end();

    /* --- D3. 宗门广场：测灵石 → 测灵根 → 回舆图 --- */
    begin('D3', '广场测灵石→测灵根→回舆图');
    const plazaSpot = await evalJs(`(() => {
      const el = document.querySelector('#spots .spot[data-act="plaza"]') || [...document.querySelectorAll('#spots .spot')].find((x) => /广场/.test(x.innerText || ''));
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, txt: (el.innerText || '').trim() };
    })()`);
    let mapCardInfo = null;
    if (plazaSpot && plazaSpot.w > 0) {
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: plazaSpot.x, y: plazaSpot.y });
      await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: plazaSpot.x, y: plazaSpot.y, button: 'left', clickCount: 1 });
      await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: plazaSpot.x, y: plazaSpot.y, button: 'left', clickCount: 1 });
      const cardOn = await waitFor("!!document.querySelector('#map-spot-card.on [data-map-go]')", 3000, 30);
      if (cardOn) {
        mapCardInfo = await evalJs(`(() => { const c = document.getElementById('map-spot-card'); return { txt: (c.innerText || '').replace(/\\s+/g, ' ').trim().slice(0, 160), rows: c.querySelectorAll('.msc-row').length, badge: c.querySelector('.msc-count')?.innerText || '', title: c.querySelector('.msc-title')?.innerText?.trim() || '' }; })()`);
        await snapStep('map-spot-card');
        await clickEl('#map-spot-card [data-map-close]');
        await waitFor("!document.getElementById('map-spot-card')?.classList.contains('on')", 2000, 30);
      }
    }
    check(`${vp.id} 点击舆图热点先出信息纸页（当前位置/可做/谁在/待办）`, !!mapCardInfo && mapCardInfo.rows === 4 && /当前位置/.test(mapCardInfo.txt) && /可做之事/.test(mapCardInfo.txt) && /谁在/.test(mapCardInfo.txt) && /待办计数/.test(mapCardInfo.txt) && /\d+ 件/.test(mapCardInfo.txt), mapCardInfo ? `${mapCardInfo.title} · rows=${mapCardInfo.rows} · badge=${mapCardInfo.badge}` : 'no card');
    await evalJs("window.__scene && window.__scene.open('gate')");
    const spiritOpen = await waitFor("!!document.querySelector('#panel-root.open #roll')", 5000);
    await sleep(450);
    await snapStep('spirit-panel');
    check(`${vp.id} 测灵石→测灵根面板`, spiritOpen);
    if (spiritOpen) {
      await clickEl('#roll');
      await sleep(700);
      // R-31 A-12 测灵根仪式 6.4s；测试用玩家也能点的「跳过仪式」，避免遮罩压着后续按钮。
      if (await evalJs("!!document.getElementById('spirit-cine')")) {
        await clickEl('#spirit-cine-skip');
        await waitFor("!document.getElementById('spirit-cine')", 4000, 40);
        await sleep(250);
      }
      await snapStep('spirit-result');
      const sp = await evalJs("(() => { const p = document.querySelector('#panel-root .panel, #panel-root'); return { txt: (p?.innerText || '').replace(/\\s+/g, ' ').slice(0, 120), hasClose: !!document.querySelector('#panel-root [data-close]') }; })()");
      const stS = await stateInfo();
      note('spirit=' + JSON.stringify(sp));
      check(`${vp.id} 测灵根出结果（有灵根）`, /灵根|根骨|测灵/.test(sp.txt) && !/还没测/.test(sp.txt), sp.txt.slice(0, 60));
      const hasClose = await evalJs("!!document.querySelector('#panel-root [data-close]')");
      if (hasClose) await clickEl('#panel-root [data-close]'); else await pressEsc();
      const closedSp = await waitFor("!document.getElementById('panel-root')?.classList.contains('open')", 3000);
      check(`${vp.id} 灵根面板可关闭`, closedSp);
    }
    const backBtn = await evalJs("(() => { const b = document.getElementById('back-map'); if (!b) return null; const r = b.getBoundingClientRect(); return { w: r.width, h: r.height, hidden: b.hidden }; })()");
    note('back-map=' + JSON.stringify(backBtn));
    await clickEl('#back-map');
    // 回舆图后可能立刻弹出“山门只收三个人”等剧情事件卡（设计如此，底栏被面板让位）：
    // 底栏可见 或 已有事件卡/面板 都算回到舆图。
    const toMap = await waitFor("(() => { const d = document.getElementById('map-dock'); const r = d?.getBoundingClientRect(); const dock = !!d && !d.hidden && r.width > 0 && r.height > 0; const ev = !!document.querySelector('.ev-panel, #panel-root.open .panel'); return dock || ev; })()", 8000);
    await sleep(700);
    await snapStep('map-dock');
    const mapBack = await evalJs("(() => { const d = document.getElementById('map-dock'); const r = d?.getBoundingClientRect(); return { dock: !!d && !d.hidden && r.width > 0 && r.height > 0, ev: !!document.querySelector('.ev-panel'), evTitle: (document.querySelector('.ev-panel .ev-title')?.innerText || '').slice(0, 30), scene: window.__scene ? 'ok' : 'none' }; })()");
    note('map-back=' + JSON.stringify(mapBack));
    check(`${vp.id} 回舆图→舆图已就绪（底栏或剧情卡在）`, toMap && mapBack.scene === 'ok', JSON.stringify(mapBack));
    end();

    /* --- 清掉开场/引导浮层 --- */
    begin('E0', '清理开场浮层');
    const settleRes0 = await settle(30000);
    note('settle=' + settleRes0);
    await sleep(400);
    await snapStep('map-clean');
    const mapReady = await evalJs("(() => { const d = document.getElementById('map-dock'); const r = d?.getBoundingClientRect(); return !!d && !d.hidden && r.width > 0 && r.height > 0; })()");
    check(`${vp.id} 舆图底栏可见`, mapReady);
    const ov2 = await overflow();
    check(`${vp.id} 舆图无横向溢出`, !ov2.over, `scrollW=${ov2.sw} innerW=${ov2.iw}`);
    end();

    /* --- F. 主游戏入口往返 --- */
    const closeAnyPanel = async () => {
      await pressEsc();
      let closed = await waitFor("!document.getElementById('panel-root')?.classList.contains('open')", 1500);
      if (!closed) { await evalJs("window.__scene && window.__scene.close && window.__scene.close()"); closed = await waitFor("!document.getElementById('panel-root')?.classList.contains('open')", 1500); }
      return closed;
    };
    const entryByButton = async (id, sel, re, { viaMore = false } = {}) => {
      begin(`F-${id}`, `入口 ${id}`);
      const pre = await settle(35000); // 先清掉随时可能冒出来的奇遇卡/年牌/引导（R-30：17–22 岁有 H-01 副卡，清场需多留一点时间）
      if (pre !== 'idle') { note('settle=' + pre); console.log(`    [entry ${id}] settle=${pre}`); }
      if (viaMore) {
        await clickEl('#btn-more');
        await sleep(250);
      }
      const clicked = await clickEl(sel);
      const opened = clicked && await waitFor("document.getElementById('panel-root')?.classList.contains('open')", 8000);
      await sleep(450);
      await snapStep(`entry-${id}`);
      const pInfo = await evalJs(`(() => {
        const p = document.querySelector('#panel-root .panel, #panel-root .ev-panel');
        if (!p) return null;
        const t = (p.querySelector('.panel-title, .ev-title')?.innerText || '').replace(/\\s+/g, ' ').trim();
        const r = p.getBoundingClientRect();
        return { title: t, w: Math.round(r.width), vw: innerWidth, over: document.documentElement.scrollWidth > innerWidth + 1 };
      })()`);
      check(`${vp.id} 入口 ${id} 打开`, opened && !!pInfo, pInfo ? `title=${pInfo.title}` : '未打开');
      if (pInfo && re) check(`${vp.id} 入口 ${id} 标题`, re.test(pInfo.title), pInfo.title);
      // 破境/心魔三问：如果有 #hq-skip 先跳过再看
      if (await evalJs("!!document.querySelector('#panel-root #hq-skip')")) {
        await clickEl('#hq-skip');
        await sleep(500);
        const t2 = await evalJs("(document.querySelector('#panel-root .panel-title')?.innerText || '').replace(/\\s+/g, ' ').trim()");
        check(`${vp.id} 入口 ${id} 跳过心魔三问后见面板`, !!t2, t2);
      }
      const closed = await closeAnyPanel();
      check(`${vp.id} 入口 ${id} 可关闭返回舆图`, closed);
      await sleep(400);
      end();
    };
    await entryByButton('bio', '#btn-bio', /人物|本事/);
    await entryByButton('mind', '#btn-mind', /心事/);
    await entryByButton('ledger', '#btn-ledger', /因果/);
    await entryByButton('bag', '#btn-bag', /储物袋|本事/);
    await entryByButton('break', '#btn-break', /破境|渡劫台|出关/);
    await entryByButton('guide', '#btn-guide', /入门/, { viaMore: true });
    await entryByButton('world', '#btn-world', /天时/);
    await entryByButton('folk', '#btn-folk', /世人|这一世的人/);
    await entryByButton('sect', '#btn-sect', /宗门/);
    await entryByButton('mount', '#btn-mount', /坐骑/);
    await entryByButton('codex', '#btn-codex', /图鉴/);
    await entryByButton('achievements', '#btn-achievements', /成就/);
    await entryByButton('archive', '#btn-archive', /命簿/);

    /* 命簿 → 设置 / 存档 tab（命簿面板内 tab） */
    begin('F-archive-tabs', '命簿内设置/存档页签');
    await settle(10000);
    await clickEl('#btn-more'); await sleep(200);
    await clickEl('#btn-archive');
    await waitFor("document.getElementById('panel-root')?.classList.contains('open')", 6000);
    await sleep(400);
    const tabClick = await clickEl('[data-atab="settings"]');
    await sleep(500);
    const stTitle = await evalJs("(document.querySelector('#panel-root .panel-title')?.innerText || '').replace(/\\s+/g, ' ').trim()");
    await snapStep('archive-settings');
    check(`${vp.id} 命簿→设置页签`, tabClick && /设置/.test(stTitle), stTitle);
    await clickEl('[data-atab="save"]');
    await sleep(400);
    const tabBack = await evalJs("(document.querySelector('#panel-root .panel-title')?.innerText || '').replace(/\\s+/g, ' ').trim()");
    check(`${vp.id} 设置→命簿页签切回`, /命簿/.test(tabBack), tabBack);
    await closeAnyPanel();
    end();

    /* 后山秘境 / 云游 页面往返 */
    for (const [id, sel, pathRe, backSel] of [
      ['shijing', '#btn-shijing', /shijing\.html/, '#btn-title'],
      ['yujian', '#btn-yujian', /yujian\.html/, '#btn-title'],
    ]) {
      begin(`F-${id}-page`, `入口 ${id} 页面`);
      await clickEl('#btn-more'); await sleep(200);
      const clicked = await clickEl(sel);
      const fileRe = id === 'shijing' ? 'shijing.html' : 'yujian.html';
      const okNav = clicked && await waitFor(`location.pathname.includes(${JSON.stringify(fileRe)})`, 20000);
      await sleep(3500);
      await snapStep(`${id}-page`);
      check(`${vp.id} 入口 ${id} 打开页面`, okNav, await evalJs('location.pathname'));
      // 回到标题
      if (okNav) {
        // 云游是横屏构图：390 竖屏会先弹「请横屏游玩」提示层，按「仍要竖屏游玩」再返回（设计如此）
        if (await evalJs("(() => { const b = document.getElementById('rotate-hint-dismiss'); if (!b) return false; const r = b.getBoundingClientRect(); return r.width > 0 && r.height > 0; })()")) {
          await clickEl('#rotate-hint-dismiss');
          await sleep(500);
        }
        await clickEl(backSel);
        const backOk = await waitFor("/index\\.html$|^\\/$/.test(location.pathname)", 12000);
        await sleep(800);
        check(`${vp.id} 入口 ${id} 可返回标题`, backOk, await evalJs('location.pathname'));
      }
      end();
      if (await evalJs("/index\\.html$|^\\/$/.test(location.pathname)")) {
        // 从标题「继续命途」回主游戏（标题→全景→叩门→舆图）
        begin(`F-${id}-back`, `从标题回主游戏（${id}）`);
        await sleep(600);
        const hasCont = await evalJs("(() => { const c = document.getElementById('menu-continue'); return !!c && !c.disabled; })()");
        if (hasCont) await clickEl('#menu-continue'); else await clickEl('#menu-new');
        let nowPath = '';
        for (let i = 0; i < 60; i++) {
          nowPath = await evalJs('location.pathname');
          if (/\/scenes(\.html)?$/.test(nowPath) || /\/panorama(\.html)?$/.test(nowPath)) break;
          const confirmVis = await evalJs("(() => { const m = document.getElementById('title-confirm'); return !!m && !m.hidden; })()");
          if (confirmVis) { await clickEl('#confirm-new'); }
          await sleep(250);
        }
        if (/\/panorama(\.html)?$/.test(nowPath)) {
          await waitFor('!!window.__pano', 15000);
          await sleep(800);
          // 已不是 first 开局：直接点山门热点（失败用 observe）
          await evalJs("(() => { const p = window.__pano; const s = p && p.spots.find((x) => x.id === 'gate'); if (s) p.observe(s); return !!s; })()");
        }
        await waitFor("/^\\/scenes(\\.html)?$/.test(location.pathname)", 45000);
        await waitFor('!!window.__scene', 20000);
        await sleep(1500);
        check(`${vp.id} 从标题回到主游戏（${id} 往返）`, await evalJs("/^\\/scenes(\\.html)?$/.test(location.pathname) && !!window.__scene"));
        end();
      }
    }

    /* 全景（舆图点「宗门广场」热点 → 全景 → 「‹ 回舆图」） */
    begin('F-panorama', '全景往返');
    const spotRect = await evalJs(`(() => {
      const els = [...document.querySelectorAll('#spots .spot')];
      const el = els.find((x) => /广场/.test(x.innerText || ''));
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, txt: (el.innerText || '').trim() };
    })()`);
    let panoOk2 = false;
    if (spotRect && spotRect.w > 0 && spotRect.x > 1 && spotRect.x < vp.width - 1 && spotRect.y > 1 && spotRect.y < vp.height - 1) {
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: spotRect.x, y: spotRect.y });
      await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: spotRect.x, y: spotRect.y, button: 'left', clickCount: 1 });
      await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: spotRect.x, y: spotRect.y, button: 'left', clickCount: 1 });
      note(`点舆图热点 ${spotRect.txt} @(${Math.round(spotRect.x)},${Math.round(spotRect.y)})`);
      const cardOn2 = await waitFor("!!document.querySelector('#map-spot-card.on [data-map-go]')", 3000, 30);
      if (cardOn2) await clickEl('#map-spot-card [data-map-go]');
      panoOk2 = await waitFor("/\/panorama(\.html)?$/.test(location.pathname)", 8000);
    } else note(`舆图广场热点不在视口内：${JSON.stringify(spotRect)}`);
    if (!panoOk2) {
      note('改用直接导航 panorama.html?pano=plaza&nointro=1');
      await send('Page.navigate', { url: `${BASE}/panorama.html?pano=plaza&nointro=1` });
      panoOk2 = await waitFor('!!window.__pano', 15000);
    }
    await sleep(2200);
    await snapStep('panorama-plaza');
    check(`${vp.id} 全景页（宗门广场）加载`, panoOk2, await evalJs('location.pathname + location.search'));
    const backLink = await evalJs("(() => { const a = document.querySelector('a.back-map'); if (!a) return null; const r = a.getBoundingClientRect(); return { t: a.innerText, w: r.width, h: r.height, x: r.left + r.width/2, y: r.top + r.height/2 }; })()");
    check(`${vp.id} 全景页有「回舆图」入口`, !!backLink && backLink.w > 0, JSON.stringify(backLink));
    await clickEl('a.back-map');
    const backMap = await waitFor("/^\\/scenes(\\.html)?$/.test(location.pathname)", 45000);
    await waitFor('!!window.__scene', 20000);
    await sleep(1500);
    check(`${vp.id} 全景→回舆图`, backMap);
    end();

    /* --- G. 年度行动卡确认页返回文案（rc.4 改动） --- */
    begin('G1', '年度行动卡（三张卡）往返');
    const settleG1 = await settle(10000);
    if (settleG1 !== 'idle') note('settle=' + settleG1);
    await sleep(300);
    const clickCards = await clickEl('#dock-cards');
    const handOk = clickCards && await waitFor("!!document.querySelector('#panel-root [data-d4-mode=\"hand\"]')", 8000);
    await sleep(500);
    await snapStep('annual-hand');
    const handInfo = await evalJs("({ n: document.querySelectorAll('#panel-root [data-d4-card]').length, title: document.querySelector('#panel-root .ev-title')?.innerText?.trim() || '' })");
    check(`${vp.id} 三张行动卡面板出现`, handOk && handInfo.n === 3, JSON.stringify(handInfo));
    await clickEl('[data-d4-card="0"]');
    const confOk = await waitFor("!!document.querySelector('#panel-root [data-d4-mode=\"confirm\"]')", 5000);
    await sleep(450);
    await snapStep('annual-confirm-from-hand');
    const backText1 = await evalJs("document.querySelector('#panel-root [data-d4-back]')?.innerText?.trim() || ''");
    check(`${vp.id} 三张卡→确认页 返回键文案=返回三张卡`, confOk && /返回三张卡/.test(backText1), backText1);
    await clickEl('#panel-root [data-d4-back]');
    const backHand = await waitFor("!!document.querySelector('#panel-root [data-d4-mode=\"hand\"]')", 4000);
    check(`${vp.id} 确认页 返回三张卡 回到手牌`, backHand);
    end();

    begin('G2', '年度行动（底栏直入）确认页返回');
    // 关掉手牌，从底栏六种行动直入
    await pressEsc();
    await waitFor("!document.getElementById('panel-root')?.classList.contains('open')", 3000);
    const settleG2 = await settle(8000);
    if (settleG2 !== 'idle') note('settle=' + settleG2);
    await sleep(300);
    const actBtn = await evalJs("(() => { const b = document.querySelector('#dock-actions [data-action]'); return b ? b.dataset.action : ''; })()");
    await clickEl('#dock-actions [data-action]');
    const actOk = await waitFor("!!document.querySelector('#panel-root [data-aopt]')", 4000);
    if (!actOk) note('diag=' + JSON.stringify(await evalJs("({ cls: document.getElementById('panel-root')?.className, open: document.getElementById('panel-root')?.classList.contains('open'), toast: (document.getElementById('toast')?.innerText||'').slice(0,80), btns: [...document.querySelectorAll('#dock-actions [data-action]')].map(b=>b.dataset.action), dockHidden: document.getElementById('map-dock')?.hidden })")));
    await sleep(450);
    await snapStep('annual-action-options');
    check(`${vp.id} 底栏行动选项页`, actOk, actBtn);
    if (actOk) {
      await clickEl('#panel-root [data-aopt]');
      await waitFor("!!document.querySelector('#panel-root [data-d4-mode=\"confirm\"]')", 5000);
      await sleep(400);
      const backText2 = await evalJs("document.querySelector('#panel-root [data-d4-back]')?.innerText?.trim() || ''");
      await snapStep('annual-confirm-from-action');
      check(`${vp.id} 直入行动→确认页 返回键文案=返回`, /^再想想 ?· ?返回$/.test(backText2), backText2);
      await clickEl('#panel-root [data-d4-back]');
      const backOpts = await waitFor("!!document.querySelector('#panel-root [data-aopt]')", 4000);
      check(`${vp.id} 确认页 返回 回到选项页`, backOpts);
      // 真做这一年
      await clickEl('#panel-root [data-aopt]');
      await waitFor("!!document.querySelector('#panel-root [data-d4-confirm]')", 5000);
      await sleep(300);
      await clickEl('#panel-root [data-d4-confirm]');
      await sleep(700);
      await snapStep('annual-action-result');
    }
    end();

    /* --- H. 加速沙漏连续游玩（前 30 分钟 → 大限 → 轮回 → 继续） --- */
    begin('H1', '加速沙漏连续游玩');
    await send('Page.navigate', { url: `${BASE}/scenes.html?scene=map&yearms=${YEARMS}` });
    await waitFor('!!window.__scene', 25000);
    await sleep(1200);
    end();

    const ageStats = { iters: 0, clicks: 0, deaths: 0, events: 0, yearChoices: 0, annualCards: 0, sideBeats: 0, duels: 0, unknown: [], snapShots: 0, startYear: null, endYear: null };
    const tStart = Date.now();
    let lastKind = '';
    let idleStreak = 0;
    let firstDeathShot = false;
    let milestone = new Set();
    let rebornAt = null;
    let afterRebornYear = null;
    for (let iter = 0; iter < MAXITER && Date.now() - tStart < MAXMS; iter++) {
      ageStats.iters += 1;
      if (rebornAt && Date.now() - rebornAt > 20000) break; // 轮回后已继续 20s
      let a;
      try { a = await evalJs(PROBE); } catch { await sleep(200); continue; }
      if (!a) { await sleep(150); continue; }
      if (a.kind === 'death') {
        ageStats.deaths += 1;
        newBucket();
        if (!firstDeathShot) {
          firstDeathShot = true;
          await sleep(700);
          await snap('death-screen');
          const dInfo = await evalJs("({ title: (document.querySelector('#panel-root .end-title, #panel-root .panel-title')?.innerText || '').replace(/\\s+/g,' ').trim().slice(0,40), hasReborn: !!document.querySelector('#reborn'), hasShare: !!document.querySelector('#share-card') })");
          note('death ' + JSON.stringify(dInfo));
          await snap('death-screen-2').catch(() => {});
          await clickEl('#reborn');
          const navOk = await waitFor("/^\\/scenes(\\.html)?$/.test(location.pathname) && /newlife=1/.test(location.search)", 15000);
          await waitFor('!!window.__scene', 25000);
          await sleep(1200);
          await snap('after-reborn');
          check(`${vp.id} 大限→重入轮回`, navOk, await evalJs('location.pathname + location.search'));
          end(); // flush H1 bucket as H1-death? step is null now
          begin('H2', '轮回后继续新一世');
          rebornAt = Date.now();
          const s1 = await stateInfo();
          note('reborn state=' + JSON.stringify(s1));
          check(`${vp.id} 轮回后新一世开局（年岁重置）`, !!s1 && Number(s1.year) <= 30, JSON.stringify(s1));
        }
        await sleep(300);
        continue;
      }
      if (a.kind === 'idle') {
        idleStreak += 1;
        // 每隔一段时间做一次主动年度行动，把「三张卡」也走一遍
        if (idleStreak % 10 === 0) {
          await clickEl('#dock-cards');
          await sleep(350);
          const hand = await evalJs("!!document.querySelector('#panel-root [data-d4-card]')");
          if (hand) { ageStats.annualCards += 1; }
        }
        await sleep(140);
        continue;
      }
      idleStreak = 0;
      if (a.kind === 'click') {
        ageStats.clicks += 1;
        if (a.why === 'year-choice') ageStats.yearChoices += 1;
        if (a.why === 'd4-card' || a.why === 'd4-confirm') ageStats.annualCards += 1;
        if (a.why === 'duel-act' || a.why === 'duel-close') ageStats.duels += 1;
        if (a.why === 'card-done-next' || a.why === 'ev-next') ageStats.events += 1;
        await clickEl(a.sel);
        if (a.why === 'd4-card' && !milestone.has('d4')) { milestone.add('d4'); await sleep(350); await snap('annual-hand-fast'); }
        if (a.why === 'year-choice' && !milestone.has('yc')) { milestone.add('yc'); await sleep(300); await snap('year-choice'); }
        if (a.why === 'fate-confirm' && !milestone.has('fate2')) { milestone.add('fate2'); await sleep(400); await snap('fate-confirm-newlife'); }
        await sleep(110);
        continue;
      }
      if (a.kind === 'click-body') {
        await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: vp.width / 2, y: vp.height / 2, button: 'left', clickCount: 1 });
        await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: vp.width / 2, y: vp.height / 2, button: 'left', clickCount: 1 });
        await sleep(200);
        continue;
      }
      if (a.kind === 'first-run') {
        // 新一世首局身份层（若渲染；R-31 后身份多半已在山门写下）
        if (await evalJs("!document.querySelector('#first-run')?.hidden")) {
          await clickEl('[data-fr-gender]');
          await evalJs(`(() => { const inp = document.getElementById('fr-name'); if (inp) { inp.value = '阿青'; inp.dispatchEvent(new Event('input', { bubbles: true })); } })()`);
          await sleep(150);
          await clickEl('#first-run-go');
        } else { await evalJs("window.__firstRun && window.__firstRun.start && window.__firstRun.start()"); }
        await sleep(400);
        continue;
      }
      if (a.kind === 'busy') { await sleep(120); continue; }
      if (a.kind === 'unknown-panel') {
        ageStats.unknown.push({ pid: a.pid, title: a.title });
        await snap(`unknown-${ageStats.unknown.length}`);
        note(`unknown panel pid=${a.pid} title=${a.title}`);
        // 尝试退出：Esc 或 __scene.close
        await pressEsc();
        await sleep(200);
        if (await evalJs("document.getElementById('panel-root')?.classList.contains('open')")) {
          await evalJs("window.__scene && window.__scene.close && window.__scene.close()");
          await sleep(200);
        }
        if (ageStats.unknown.length >= 6) break;
        continue;
      }
      await sleep(120);
    }
    const endState = await stateInfo();
    await snap('age-end');
    const ageMs = Date.now() - tStart;
    check(`${vp.id} 连续游玩无未知面板`, ageStats.unknown.length === 0, JSON.stringify(ageStats.unknown.slice(0, 4)));
    check(`${vp.id} 连续游玩推进了年份`, (ageStats.events + ageStats.yearChoices + ageStats.annualCards) > 5, JSON.stringify({ ...ageStats, endState, ageMs }));
    if (step) end();
    if (rebornAt) { await sleep(1000); if (step) end(); }

    return {
      viewport: vp.id, width: vp.width, height: vp.height, at: new Date().toISOString(),
      checks: [...checks], results: [...results], ageStats, endState, ageMs,
    };
  }

  const all = [];
  for (const key of VP_IDS) {
    if (!VIEWPORTS[key]) { console.error('未知视口 ' + key); continue; }
    const r = await runViewport(key);
    all.push(r);
  }
  const summary = {
    at: new Date().toISOString(),
    base: BASE, live: LIVE || null, yearms: YEARMS, build: BUILD,
    pass: all.reduce((n, r) => n + r.checks.filter((c) => c.ok).length, 0),
    fail: all.reduce((n, r) => n + r.checks.filter((c) => !c.ok).length, 0),
    failed: all.flatMap((r) => r.checks.filter((c) => !c.ok).map((c) => `${r.viewport} · ${c.name}${c.detail ? ' · ' + c.detail : ''}`)),
    viewports: all,
  };
  const jsonFile = path.join(OUT, 'qa-walk-result.json');
  fs.writeFileSync(jsonFile, JSON.stringify(summary, null, 2));
  console.log(`\n==== 汇总 PASS ${summary.pass} / FAIL ${summary.fail} ====`);
  for (const f of summary.failed) console.log('FAIL ' + f);
  console.log('写入 ' + jsonFile);
  cleanup();
  process.exit(Math.min(summary.fail, 250));
} catch (err) {
  console.error('qa-walk 异常：', err?.stack || err);
  cleanup();
  process.exit(2);
}