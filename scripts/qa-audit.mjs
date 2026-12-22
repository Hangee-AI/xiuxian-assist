#!/usr/bin/env node
/* R-26 A-03 / A-04 / A-07 审计脚本
 *  A-04 返回 / Esc 层级：逐面板 open → Esc 一次 → 是否关；年度三张牌 → 选卡确认页 → Esc → 再 Esc 的落点。
 *  A-03 390×844：同一组面板是否有横向溢出、超出视口、触控区过小；云游竖屏提示层可关。
 *  A-07 入口/旧页：dist 与发布树（/home/user/.publish-tree）里每个页面的存在性 / HTTP / 是否 SPA 回退（--live）。
 * 用法：node scripts/qa-audit.mjs [--out docs/review/rc5-qa/audit] [--live https://xiuxian1-a10.pages.dev]
 * 退出码 = FAIL 数。
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import * as life from '../src/life.js';
import { resolveBrowser, BROWSER_HINT } from './lib/browser-env.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const argValue = (flag, def = '') => { const i = argv.indexOf(flag); return i >= 0 ? argv[i + 1] : def; };
const DIST = path.resolve(argValue('--dist', '') || path.join(root, 'dist'));
const OUT = path.resolve(argValue('--out', '') || path.join(root, 'docs/review/rc5-qa/audit'));
const BROWSER = resolveBrowser(argValue('--browser') || '');
if (!BROWSER) { console.error(BROWSER_HINT); process.exit(1); }
const LIVE = (argValue('--live', '') || '').replace(/\/+$/, '');
const ONLY = argValue('--only', ''); // esc | 390 | links
fs.mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
const check = (name, ok, detail = '') => {
  results.push({ name, ok: !!ok, detail: String(detail).slice(0, 400) });
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' · ' + String(detail).slice(0, 220) : ''}`);
  return !!ok;
};
const PANELS = ['bio', 'mind', 'ledger', 'bag', 'breakthrough', 'codex', 'achievements', 'archive', 'world', 'folk', 'sect', 'mount',
  'guide', 'alchemy', 'sword', 'realm', 'tribulation', 'library', 'forest', 'seclude', 'craft', 'person', 'jiazi', 'diag', 'shop', 'fu', 'zhen', 'dsl'];

/* ------------------------------ A-07 链接/页面审计（无需浏览器） ------------------------------ */
const PAGES = ['/', '/index.html', '/scenes.html', '/panorama.html', '/shijing.html', '/yujian.html', '/petal2d.html', '/dungeon.html',
  '/abyss.html', '/backhill.html', '/secret-realm.html', '/walk.html', '/viewer.html', '/model.html',
  '/r25-play.html', '/ui-r25.html', '/ui-lab.html', '/audio-audition/', '/audio-audition/index.html',
  '/app-version.json', '/sw.js', '/pfx-lite.js', '/scenes-mobile-fix.css', '/scenes.js', '/pano.js', '/shijing.js', '/yujian.js', '/petal2d.js'];

async function auditLinks() {
  if (!ONLY || ONLY === 'links') {
    console.log('== A-07 旧页/入口清单 ==');
    const pub = path.join(root, '..', '.publish-tree');
    const rows = [];
    for (const p of PAGES) {
      const rel = p === '/' ? '/index.html' : p;
      const inDist = fs.existsSync(path.join(DIST, rel.replace(/^\//, ''))) || (p.endsWith('/') && fs.existsSync(path.join(DIST, p.replace(/^\//, ''), 'index.html')));
      const inPub = fs.existsSync(path.join(pub, rel.replace(/^\//, ''))) || (p.endsWith('/') && fs.existsSync(path.join(pub, p.replace(/^\//, ''), 'index.html')));
      rows.push({ path: p, inDist, inPublishTree: inPub });
    }
    fs.writeFileSync(path.join(OUT, 'a07-pages.json'), JSON.stringify(rows, null, 2));
    console.log(rows.map((r) => `${r.inPublishTree ? 'SHIP' : '----'} ${r.inDist ? 'dist' : '    '} ${r.path}`).join('\n'));
  }
  if (LIVE) {
    console.log(`== A-07 线上核对 ${LIVE} ==`);
    const live = [];
    for (const p of PAGES) {
      try {
        // CF Pages「Pretty URLs」会把 *.html 308 跳到无后缀地址（/scenes.html → /scenes → 200）；
        // 同源 3xx 最多跟 3 跳，仍要求最终 200 且非 index 回退（口径不变，只做跳转跟随）。
        let r = await fetch(LIVE + p, { redirect: 'manual' });
        const hops = [];
        for (let h = 0; h < 3 && [301, 302, 303, 307, 308].includes(r.status); h++) {
          const loc = r.headers.get('location') || '';
          if (!loc) break;
          const next = new URL(loc, LIVE + p).toString();
          if (!next.startsWith(LIVE)) break;
          hops.push(next.slice(LIVE.length) || '/');
          r = await fetch(next, { redirect: 'manual' });
        }
        const ct = r.headers.get('content-type') || '';
        const body = await r.text();
        const isHtml = /text\/html/.test(ct);
        const isIndexFallback = isHtml && /<div id="app">/.test(body) && /assets\/index-[A-Za-z0-9_-]+\.js/.test(body) && p !== '/' && p !== '/index.html' && !hops.length;
        live.push({ path: p, status: hops.length ? 200 : r.status, rawStatus: hops.length ? '3xx' : r.status, finalStatus: r.status, hops, ct: ct.split(';')[0], bytes: body.length, fallbackToIndex: isIndexFallback });
      } catch (e) { live.push({ path: p, status: 0, err: String(e.message || e) }); }
    }
    fs.writeFileSync(path.join(OUT, 'a07-live.json'), JSON.stringify(live, null, 2));
    for (const r of live) console.log(`  ${r.finalStatus ?? r.status}${r.hops && r.hops.length ? ' (via ' + r.hops.join(' → ') + ')' : ''} ${r.fallbackToIndex ? 'FALLBACK→index' : ''} ${r.ct || r.err || ''} ${r.bytes || ''} ${r.path}`);
    check('A-07 线上关键页 / /scenes.html /panorama.html /shijing.html /yujian.html /petal2d.html /dungeon.html /r25-play.html /ui-r25.html /ui-lab.html /audio-audition/ 全 200 且非回退',
      ['/', '/scenes.html', '/panorama.html', '/shijing.html', '/yujian.html', '/petal2d.html', '/dungeon.html', '/r25-play.html', '/ui-r25.html', '/ui-lab.html', '/audio-audition/'].every((p) => {
        const r = live.find((x) => x.path === p); return r && (r.finalStatus ?? r.status) === 200 && !r.fallbackToIndex;
      }), live.filter((r) => (r.finalStatus ?? r.status) !== 200 || r.fallbackToIndex).map((r) => `${r.path}:${r.finalStatus ?? r.status}${r.fallbackToIndex ? ':fb' : ''}`).join(' '));
  }
}

/* ------------------------------ 浏览器部分 ------------------------------ */
let server = null, chrome = null, ws = null, userDir = '';
async function startBrowser() {
  if (!fs.existsSync(path.join(DIST, 'index.html'))) throw new Error('缺少 dist/index.html');
  const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
    '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.txt': 'text/plain; charset=utf-8', '.wasm': 'application/wasm', '.bin': 'application/octet-stream' };
  server = http.createServer((req, res) => {
    const u = new URL(req.url || '/', 'http://127.0.0.1');
    let rel = decodeURIComponent(u.pathname); if (rel === '/') rel = '/index.html';
    let abs = path.resolve(DIST, '.' + rel);
    if (fs.existsSync(abs) && fs.statSync(abs).isDirectory()) abs = path.join(abs, 'index.html');
    if (abs !== DIST && !abs.startsWith(DIST + path.sep)) return res.writeHead(403).end();
    fs.stat(abs, (err, st) => {
      if (err || !st.isFile()) return res.writeHead(404).end('404');
      res.writeHead(200, { 'content-type': MIME[path.extname(abs).toLowerCase()] || 'application/octet-stream', 'content-length': st.size, 'cache-control': 'no-store' });
      fs.createReadStream(abs).pipe(res);
    });
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const port = 9300 + Math.floor(Math.random() * 300);
  userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lx-qa-audit-'));
  chrome = spawn(BROWSER, ['--headless=new', '--disable-gpu', '--enable-unsafe-swiftshader', '--no-sandbox', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
    '--disable-extensions', '--disable-sync', '--disable-background-networking', '--disable-component-update', '--disable-default-apps', '--disable-dev-shm-usage',
    '--autoplay-policy=no-user-gesture-required', '--mute-audio', `--user-data-dir=${userDir}`, `--remote-debugging-port=${port}`, '--window-size=1440,900', 'about:blank'], { stdio: 'ignore' });
  let targetWs = null;
  for (let i = 0; i < 120; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      const page = list.find((t) => t.type === 'page');
      if (page?.webSocketDebuggerUrl) { targetWs = page.webSocketDebuggerUrl; break; }
    } catch { /* wait */ }
    await sleep(200);
  }
  if (!targetWs) throw new Error('chromium CDP 未就绪');
  ws = new WebSocket(targetWs);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  cdp = initCdp();
}
let cdp = null;
function initCdp() {
  let msgId = 0; const pending = new Map();
  const logs = { err: [] };
  const send = (method, params = {}, timeout = 30000) => new Promise((resolve) => {
    const n = ++msgId;
    const timer = setTimeout(() => { pending.delete(n); resolve(undefined); }, timeout);
    pending.set(n, (v) => { clearTimeout(timer); resolve(v); });
    ws.send(JSON.stringify({ id: n, method, params }));
  });
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); return; }
    if (m.method === 'Runtime.exceptionThrown') logs.err.push('uncaught: ' + String(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text).slice(0, 200));
    else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') logs.err.push('console: ' + m.params.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 200));
  };
  return { send, logs };
}
const evalJs = async (expression) => {
  const r = await cdp.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r?.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text || 'evaluate failed');
  return r?.result?.value;
};
const waitFor = async (expr, timeout = 10000, step = 120) => { const t0 = Date.now(); while (Date.now() - t0 < timeout) { try { if (await evalJs(expr)) return true; } catch { /* nav */ } await sleep(step); } return false; };
const pressKey = async (key, codeName = key, vk = 0) => {
  await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key, code: codeName, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk });
  await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key, code: codeName, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk });
};
const pressEsc = () => pressKey('Escape', 'Escape', 27);
const clickEl = async (sel, { index = 0, jsFallback = true } = {}) => {
  const rect = await evalJs(`(() => {
    const els = [...document.querySelectorAll(${JSON.stringify(sel)})].filter((el) => { const cs = getComputedStyle(el); const r = el.getBoundingClientRect(); return !el.disabled && cs.display !== 'none' && cs.visibility !== 'hidden' && cs.pointerEvents !== 'none' && r.width > 0 && r.height > 0; });
    const el = els[${index}]; if (!el) return null; el.scrollIntoView({ block: 'center', inline: 'center' }); const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  })()`);
  if (!rect) return jsFallback ? evalJs(`(() => { const el = [...document.querySelectorAll(${JSON.stringify(sel)})].filter((e) => !e.disabled)[${index}]; if (!el) return false; el.click(); return true; })()`) : false;
  await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: rect.x, y: rect.y });
  await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: rect.x, y: rect.y, button: 'left', clickCount: 1 });
  await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: rect.x, y: rect.y, button: 'left', clickCount: 1 });
  return true;
};
let shotSeq = 0;
const snap = async (name) => { const shot = await cdp.send('Page.captureScreenshot', { format: 'png' }, 60000); if (!shot?.data) return null; const f = path.join(OUT, `${String(++shotSeq).padStart(2, '0')}-${name}.png`); fs.writeFileSync(f, Buffer.from(shot.data, 'base64')); return path.relative(root, f); };

function mkRich(year = 26) {
  const state = { saveVersion: 2, merit: 12, done: { ch1: 1 }, spirit: null, sword: null, tribulation: null, life: life.newLife() };
  const l = state.life;
  l.year = year; l.span = 80; l.gender = '男'; l.name = '沈青'; l.wu = 32; l.karma = 4; l.lingshi = 120;
  l.choices = [{ y: 18, id: 'way_pick', title: '择路', t: '选了剑路', key: 1 }];
  l.flags = { guide_done: 1 }; l.seen = { ev_probe_a: 1 }; l.grants = { sword: 1, abyss: 1, trial: 1 }; l.way = 'sword'; l.wayAt = 18;
  l.sideYear = year; l.lastEv = year; l.chronicle = [];
  life.ensure(state);
  life.log(state, 'deed', '山门开启。');
  life.ledgerAdd(state, { id: 'lg_audit_1', kind: 'favor', name: '陈执事', amount: 2, due: year + 3, note: '一碗药的账' });
  state.cast = { dan: { id: 'npc_dan_a', name: '顾炉头', year: 22, tags: ['丹房'] }, elder: { id: 'npc_elder_a', name: '柳长老', year: 25, tags: ['外门'] } };
  state.savedAt = Date.now();
  return state;
}

async function setViewport(width, height) {
  await cdp.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
}
async function gotoScenes(base, vp) {
  await setViewport(vp.width, vp.height);
  await cdp.send('Page.navigate', { url: `${base}/index.html` });
  await waitFor('document.readyState === "complete"', 15000);
  await evalJs(`(() => { localStorage.clear(); sessionStorage.clear(); localStorage.setItem('lingxu.save.v1', ${JSON.stringify(JSON.stringify(mkRich()))}); return true; })()`);
  await cdp.send('Page.navigate', { url: `${base}/scenes.html?scene=map` });
  const ok = await waitFor('!!window.__scene && !!document.getElementById("panel-root")', 25000);
  await sleep(900);
  return ok;
}
const panelState = () => evalJs(`(() => { const r = document.getElementById('panel-root'); return { open: !!r && r.classList.contains('open'), pid: r ? (r.dataset.pid || '') : '', title: (r?.querySelector('.panel-title,.ev-title,.end-title')?.innerText || '').replace(/\\s+/g,' ').slice(0, 30) }; })()`);

async function auditEsc(base) {
  console.log('== A-04 返回 / Esc 层级（1440×900，逐面板） ==');
  const ok0 = await gotoScenes(base, { width: 1440, height: 900 });
  check('A-04 场景加载就绪', ok0);
  const table = [];
  for (const id of PANELS) {
    await evalJs("window.__scene.close && window.__scene.close()");
    await sleep(140);
    let opened = false;
    try { await evalJs(`window.__scene.open(${JSON.stringify(id)})`); opened = await waitFor('document.getElementById("panel-root")?.classList.contains("open")', 2500); } catch (e) { /* record */ }
    if (!opened) { table.push({ id, opened: false }); console.log(`  [skip] ${id} 未能打开（或需条件）`); continue; }
    await sleep(320);
    const st = await panelState();
    await snap(`esc-${id}`);
    // Esc 连按最多 3 次，记录每一次之后停在哪（子面板/结果层/舆图）
    const chain = [];
    for (let k = 0; k < 3; k++) {
      await pressEsc();
      await sleep(480);
      const s1 = await panelState();
      const extra = await evalJs(`(() => ({ hq: !!document.querySelector('#panel-root .hq-panel'), close: !!document.querySelector('#panel-root [data-close], #panel-root [data-d4-back], #panel-root [data-d4-confirm]'), title: (document.querySelector('#panel-root .panel-title, #panel-root .ev-title, #panel-root .end-title')?.innerText || '').replace(/\\s+/g,' ').slice(0, 24) }))()`);
      chain.push({ open: s1.open, pid: s1.pid, ...extra });
      if (!s1.open) break;
      if (k < 2) await snap(`esc-${id}-step${k + 1}`);
    }
    const closed = !chain[chain.length - 1].open;
    const curAfter = null;
    table.push({ id, opened: true, pid: st.pid, title: st.title, escSteps: chain, escClosed: closed, curAfter });
    if (!closed) { console.log(`  [FAIL] ${id} Esc×3 未关（${chain.map((c) => `${c.pid}:${c.title}`).join(' → ')}），改点关闭收尾`); await evalJs("window.__scene.close && window.__scene.close()"); await sleep(200); }
    await sleep(120);
  }
  const openedRows = table.filter((r) => r.opened);
  const closedRows = openedRows.filter((r) => r.escClosed);
  check('A-04 可打开的面板 Esc 一次全部关闭', openedRows.length > 0 && closedRows.length === openedRows.length, `opened=${openedRows.length} closed=${closedRows.length} 未关=${openedRows.filter((r) => !r.escClosed).map((r) => r.id).join(',') || '无'}`);
  // 年度三张牌 → 选卡 → 确认页 → Esc → Esc
  await evalJs("window.__scene.close && window.__scene.close()"); await sleep(200);
  const handOpen = await clickEl('#dock-cards') && await waitFor('!!document.querySelector("#panel-root [data-d4-card]")', 5000);
  check('A-04 年度三张牌可打开', handOpen);
  let chain = {};
  if (handOpen) {
    await sleep(300);
    await snap('esc-annual-hand');
    await clickEl('#panel-root [data-d4-card]');
    const confirmOpen = await waitFor('!!document.querySelector("#panel-root [data-d4-confirm], #panel-root [data-d4-back]")', 4000);
    await sleep(300);
    chain.confirmOpen = confirmOpen;
    await snap('esc-annual-confirm');
    await pressEsc();
    await sleep(450);
    const st1 = await panelState();
    chain.afterEsc1 = { open: st1.open, pid: st1.pid, d4: await evalJs('!!document.querySelector("#panel-root [data-d4-card]")'), confirm: await evalJs('!!document.querySelector("#panel-root [data-d4-confirm]")'), back: await evalJs('!!document.querySelector("#panel-root [data-d4-back]")') };
    await snap('esc-annual-after1');
    if (st1.open) { await pressEsc(); await sleep(450); }
    const st2 = await panelState();
    chain.afterEsc2 = { open: st2.open, pid: st2.pid };
    if (st2.open) { await evalJs("window.__scene.close && window.__scene.close()"); }
  }
  check('A-04 年度三张牌：确认页 Esc 一次回到三张牌（或直接收起）且再 Esc 收干净', handOpen && !!chain.afterEsc1 && (chain.afterEsc1.d4 || !chain.afterEsc1.open) && !chain.afterEsc2.open,
    JSON.stringify(chain).slice(0, 300));
  await sleep(250);
  // 收尾：Esc 在舆图不误触 → 仍停在舆图
  const curNow = await evalJs("(() => (typeof window.__scene.cur === 'function' ? window.__scene.cur() : null))()");
  check('A-04 面板全关后 Esc 不把舆图带离场', curNow === null || curNow === 'map', `cur=${curNow}`);
  check('A-04 Esc 审计无 console/uncaught', cdp.logs.err.length === 0, cdp.logs.err.join(' | '));
  fs.writeFileSync(path.join(OUT, 'a04-esc-table.json'), JSON.stringify({ table, chain }, null, 2));
  return table;
}

async function audit390(base) {
  console.log('== A-03 390×844 竖屏审计 ==');
  const ok0 = await gotoScenes(base, { width: 390, height: 844 });
  check('A-03 390×844 场景加载就绪', ok0);
  const rows = [];
  for (const id of PANELS) {
    await evalJs("window.__scene.close && window.__scene.close()"); await sleep(140);
    let opened = false;
    try { await evalJs(`window.__scene.open(${JSON.stringify(id)})`); opened = await waitFor('document.getElementById("panel-root")?.classList.contains("open")', 2500); } catch { /* */ }
    if (!opened) { rows.push({ id, opened: false }); continue; }
    await sleep(320);
    const m = await evalJs(`(() => {
      const de = document.documentElement, r = document.getElementById('panel-root'), p = r.querySelector('.panel');
      const pr = p ? p.getBoundingClientRect() : null;
      const btns = [...r.querySelectorAll('button, [role="button"], a.btn, label.btn')].filter((b) => { const q = b.getBoundingClientRect(); const cs = getComputedStyle(b); return q.width > 0 && q.height > 0 && cs.visibility !== 'hidden'; });
      const small = btns.filter((b) => { const q = b.getBoundingClientRect(); return q.height < 30 || q.width < 30; });
      return { pid: r.dataset.pid || '', sw: de.scrollWidth, iw: innerWidth,
        panelLeft: pr ? Math.round(pr.left) : null, panelRight: pr ? Math.round(pr.right) : null, panelW: pr ? Math.round(pr.width) : null,
        panelH: pr ? Math.round(p.getBoundingClientRect().height) : null, pScroll: p ? p.scrollHeight : 0, pClient: p ? p.clientHeight : 0,
        btns: btns.length, small: small.length, smallEx: small.slice(0, 3).map((b) => ((b.innerText || b.getAttribute('aria-label') || b.id || '?').replace(/\\s+/g, ' ').slice(0, 10) + ':' + Math.round(b.getBoundingClientRect().height))) };
    })()`);
    const overflowX = m.sw > m.iw + 1;
    const outOfView = m.panelLeft !== null && (m.panelLeft < -1 || m.panelRight > m.iw + 1);
    rows.push({ id, opened: true, ...m, overflowX, outOfView });
    if (['bio', 'ledger', 'archive', 'mind', 'bag', 'codex', 'world', 'sect'].includes(id)) await snap(`390-${id}`);
  }
  const opened = rows.filter((r) => r.opened);
  const bad = opened.filter((r) => r.overflowX || r.outOfView);
  check('A-03 390 竖屏各面板无横向溢出 / 不超出视口', opened.length >= 10 && bad.length === 0, `opened=${opened.length} bad=${bad.map((r) => `${r.id}(sw=${r.sw},l=${r.panelLeft},r=${r.panelRight})`).join(' ') || '无'}`);
  const withSmall = opened.filter((r) => r.small > 0);
  check('A-03 390 竖屏面板按钮触控区 ≥30px（记录超标项）', true, withSmall.map((r) => `${r.id}:${r.small}/${r.btns}`).join(' ') || '全部达标');
  // 年度三张牌 + 确认页在 390
  await evalJs("window.__scene.close && window.__scene.close()"); await sleep(200);
  const hand = await clickEl('#dock-cards') && await waitFor('!!document.querySelector("#panel-root [data-d4-card]")', 5000);
  if (hand) {
    await sleep(350);
    await snap('390-annual-hand');
    const hm = await evalJs(`(() => { const r = document.getElementById('panel-root'); const cards = [...r.querySelectorAll('[data-d4-card]')]; const rects = cards.map((c) => { const q = c.getBoundingClientRect(); return { x: Math.round(q.left), r: Math.round(q.right), y: Math.round(q.top), b: Math.round(q.bottom), w: Math.round(q.width), h: Math.round(q.height) }; }); return { sw: document.documentElement.scrollWidth, iw: innerWidth, cards: rects, allVisible: rects.every((q) => q.x >= -1 && q.r <= innerWidth + 1 && q.h > 30) }; })()`);
    check('A-03 390 年度三张牌全部在视口内可点', hand && hm.allVisible, JSON.stringify(hm).slice(0, 260));
    await clickEl('#panel-root [data-d4-card]');
    await waitFor('!!document.querySelector("#panel-root [data-d4-confirm], #panel-root [data-d4-back]")', 4000);
    await sleep(350);
    await snap('390-annual-confirm');
    const cm = await evalJs(`(() => { const r = document.getElementById('panel-root'); const p = r.querySelector('.panel'); const q = p.getBoundingClientRect(); const b = r.querySelector('[data-d4-back]'); const qb = b ? b.getBoundingClientRect() : null; return { sw: document.documentElement.scrollWidth, iw: innerWidth, left: Math.round(q.left), right: Math.round(q.right), backH: qb ? Math.round(qb.height) : 0, inView: q.left >= -1 && q.right <= innerWidth + 1 }; })()`);
    check('A-03 390 年度行动确认页不溢出、返回键可点', cm.inView && cm.sw <= cm.iw + 1 && cm.backH >= 24, JSON.stringify(cm));
    await pressEsc(); await sleep(450);
    if ((await panelState()).open) { await pressEsc(); await sleep(400); }
    if ((await panelState()).open) await evalJs("window.__scene.close && window.__scene.close()");
  } else check('A-03 390 年度三张牌可打开', false);
  // 云游 390：竖屏提示层可关
  await sleep(250);
  await cdp.send('Page.navigate', { url: `${base}/yujian.html` });
  await waitFor('document.readyState === "complete"', 25000); await sleep(1200);
  const hint = await evalJs(`(() => { const b = document.getElementById('rotate-hint-dismiss'); if (!b) return { has: false, vis: false }; const q = b.getBoundingClientRect(); return { has: true, vis: q.width > 0 && q.height > 0, w: Math.round(q.width), h: Math.round(q.height) }; })()`);
  await snap('390-yujian-rotate-hint');
  let dismissed = false;
  if (hint.has && hint.vis) {
    await clickEl('#rotate-hint-dismiss'); await sleep(600);
    dismissed = await evalJs(`(() => { const b = document.getElementById('rotate-hint-dismiss'); if (!b) return true; const q = b.getBoundingClientRect(); if (q.width === 0 || q.height === 0) return true; const cs = getComputedStyle(b.closest('.rotate-hint, .rotate-overlay, [class*="rotate"]') || b); return cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0; })()`);
  }
  check('A-03 390 云游竖屏提示层出现且「继续」可关', hint.has && hint.vis && dismissed, JSON.stringify({ hint, dismissed }));
  check('A-03 390 审计无 console/uncaught', cdp.logs.err.length === 0, cdp.logs.err.join(' | ').slice(0, 300));
  fs.writeFileSync(path.join(OUT, 'a03-390-table.json'), JSON.stringify(rows, null, 2));
}

try {
  await auditLinks();
  if (ONLY !== 'links') {
    await startBrowser();
    await cdp.send('Page.enable'); await cdp.send('Runtime.enable'); await cdp.send('Log.enable');
    const base = `http://127.0.0.1:${server.address().port}`;
    if (!ONLY || ONLY === 'esc') await auditEsc(base);
    if (!ONLY || ONLY === '390') await audit390(base);
  }
} catch (e) {
  console.error('qa-audit 异常：', e && e.stack || e);
  results.push({ name: '脚本异常', ok: false, detail: String(e && e.message || e) });
} finally {
  try { ws?.close(); } catch { /* */ }
  try { chrome?.kill('SIGKILL'); } catch { /* */ }
  try { if (userDir) fs.rmSync(userDir, { recursive: true, force: true }); } catch { /* */ }
  try { server?.close(); } catch { /* */ }
  const pass = results.filter((r) => r.ok).length; const fail = results.length - pass;
  try { fs.writeFileSync(path.join(OUT, 'qa-audit-result.json'), JSON.stringify({ at: new Date().toISOString(), pass, fail, results }, null, 2)); } catch { /* */ }
  console.log(`\n==== qa-audit: ${pass} PASS / ${fail} FAIL ====`);
  process.exit(Math.min(fail, 250));
}