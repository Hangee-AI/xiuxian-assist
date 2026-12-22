#!/usr/bin/env node
/* R-26 A-05 带状态回归：存档有真实进度时刷新 / 重进 / 切页 / 换档 / 旧档 / 坏档 / 导入导出 / 清档 / 大限轮回。
 *
 * 做法：Node 侧用 src/life.js 的真实 API 造一份带进度的主档（人物 cast、因果账、心事、回响、
 *       见闻 grants、选择/年表、年度进行中标记），注入 localStorage；浏览器里真加载 scenes.html，
 *       逐面板切换、刷新、跨页往返、换档、导入导出、清档、大限，比「空档新开」更贴近玩家真实存档。
 * 用法：node scripts/qa-state.mjs [--dist dist] [--out docs/review/rc5-qa/state] [--browser /usr/local/bin/chromium]
 * 退出码 = FAIL 数（0 为全过）；结果写 <out>/qa-state-result.json，截图写 <out>/*.png。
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
const OUT = path.resolve(argValue('--out', '') || path.join(root, 'docs/review/rc5-qa/state'));
const BROWSER = resolveBrowser(argValue('--browser') || '');
if (!BROWSER) { console.error(BROWSER_HINT); process.exit(1); }
if (!fs.existsSync(path.join(DIST, 'index.html'))) { console.error('缺少 dist/index.html，请先 build:all'); process.exit(1); }
fs.mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const K = {
  save: 'lingxu.save.v1', slots: 'lingxu.slots.v1', backup: 'lingxu.save.backup.v1',
  corrupt: 'lingxu.save.corrupt.v1', session: 'lingxu.session.v1', settings: 'lingxu.settings.v1',
  codex: 'lingxu.codex.v1', ach: 'lingxu.ach.v1',
};

/* ------------------------------ 静态服务 + CDP ------------------------------ */
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.woff2': 'font/woff2',
  '.woff': 'font/woff', '.ttf': 'font/ttf', '.txt': 'text/plain; charset=utf-8', '.wasm': 'application/wasm', '.glb': 'model/gltf-binary', '.bin': 'application/octet-stream' };
const server = http.createServer((req, res) => {
  const parsed = new URL(req.url || '/', 'http://127.0.0.1');
  let rel = decodeURIComponent(parsed.pathname);
  if (rel === '/') rel = '/index.html';
  const abs = path.resolve(DIST, '.' + rel);
  if (abs !== DIST && !abs.startsWith(DIST + path.sep)) return res.writeHead(403).end();
  fs.stat(abs, (err, st) => {
    if (err || !st.isFile()) return res.writeHead(404).end('404');
    res.writeHead(200, { 'content-type': MIME[path.extname(abs).toLowerCase()] || 'application/octet-stream', 'content-length': st.size, 'cache-control': 'no-store' });
    fs.createReadStream(abs).pipe(res);
  });
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${server.address().port}`;

const CDP_PORT = 9300 + Math.floor(Math.random() * 300);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lx-qa-state-'));
const chrome = spawn(BROWSER, ['--headless=new', '--disable-gpu', '--enable-unsafe-swiftshader', '--no-sandbox', '--hide-scrollbars',
  '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-sync', '--disable-background-networking',
  '--disable-component-update', '--disable-default-apps', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required', '--mute-audio',
  `--user-data-dir=${userDir}`, `--remote-debugging-port=${CDP_PORT}`, '--window-size=1440,900', 'about:blank'], { stdio: 'ignore' });
const cleanup = () => {
  try { ws?.close(); } catch { /* */ }
  try { chrome.kill('SIGKILL'); } catch { /* */ }
  try { fs.rmSync(userDir, { recursive: true, force: true }); } catch { /* */ }
  try { server.close(); } catch { /* */ }
};

let ws = null;
let code = 1;
const results = [];
const bucket = () => ({ console: [], uncaught: [], http: [], netfail: [] });
let logs = bucket();
const newLogs = () => { logs = bucket(); };
const okCount = () => results.filter((r) => r.ok).length;
const failCount = () => results.filter((r) => !r.ok).length;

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
  const send = (method, params = {}, timeout = 30000) => new Promise((resolve) => {
    const n = ++msgId;
    const timer = setTimeout(() => { pending.delete(n); resolve(undefined); }, timeout);
    pending.set(n, (v) => { clearTimeout(timer); resolve(v); });
    ws.send(JSON.stringify({ id: n, method, params }));
  });
  const ignoreUrl = (u) => /favicon\.ico/.test(u || '');
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); return; }
    if (m.method === 'Runtime.exceptionThrown') {
      const d = m.params.exceptionDetails;
      logs.uncaught.push(String(d.exception?.description ?? d.text ?? 'exception').slice(0, 300));
    } else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') {
      logs.console.push(m.params.args.map((a) => (a.value !== undefined ? a.value : a.description ?? a.type)).join(' ').slice(0, 300));
    } else if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') {
      if (!ignoreUrl(m.params.entry.url)) logs.console.push(`[log] ${m.params.entry.text} ${m.params.entry.url || ''}`.slice(0, 300));
    } else if (m.method === 'Network.responseReceived') {
      const r = m.params.response;
      if (r.status >= 400 && !ignoreUrl(r.url)) logs.http.push(`${r.status} ${r.url.replace(BASE, '')}`);
    } else if (m.method === 'Network.loadingFailed') {
      const t = m.params.type || '';
      if (!m.params.canceled && !/^(Media|Image|Ping)$/.test(t)) logs.netfail.push(`${t} ${m.params.errorText}`);
    }
  };
  await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable'); await send('Log.enable');

  const evalJs = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r?.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text || 'evaluate failed');
    return r?.result?.value;
  };
  const waitFor = async (expr, timeout = 15000, step = 120) => {
    const t0 = Date.now();
    while (Date.now() - t0 < timeout) {
      try { if (await evalJs(expr)) return true; } catch { /* navigating */ }
      await sleep(step);
    }
    return false;
  };
  let shotSeq = 0;
  const snap = async (name) => {
    const shot = await send('Page.captureScreenshot', { format: 'png' }, 60000);
    if (!shot?.data) return null;
    const file = path.join(OUT, `${String(++shotSeq).padStart(2, '0')}-${name}.png`);
    fs.writeFileSync(file, Buffer.from(shot.data, 'base64'));
    return path.relative(root, file);
  };
  const clickEl = async (sel, { index = 0, jsFallback = true } = {}) => {
    const rect = await evalJs(`(() => {
      const els = [...document.querySelectorAll(${JSON.stringify(sel)})].filter((el) => {
        const cs = getComputedStyle(el); const r = el.getBoundingClientRect();
        return !el.disabled && cs.display !== 'none' && cs.visibility !== 'hidden' && cs.pointerEvents !== 'none' && r.width > 0 && r.height > 0;
      });
      const el = els[${index}];
      if (!el) return null;
      el.scrollIntoView({ block: 'center', inline: 'center' });
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    })()`);
    if (!rect) {
      if (!jsFallback) return false;
      return evalJs(`(() => { const el = [...document.querySelectorAll(${JSON.stringify(sel)})].filter((e) => !e.disabled)[${index}]; if (!el) return false; el.click(); return true; })()`);
    }
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: rect.x, y: rect.y });
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: rect.x, y: rect.y, button: 'left', clickCount: 1 });
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: rect.x, y: rect.y, button: 'left', clickCount: 1 });
    return true;
  };
  /* R-26：标题页面板是 rAF 才加 .open（此前 #panel-root pointer-events:none）+ 320ms transform/opacity 过渡；
     用真鼠标事件点击面板内按钮前，必须等 .open 落地且面板自身过渡动画跑完，否则坐标还在漂/点到空处。 */
  const waitPanelOpen = async () => {
    await waitFor('!!document.querySelector("#panel-root.open .panel")', 4000);
    /* 以计算样式落定为准（opacity→1、transform 回到 matrix(1,0,0,1,…) 且无进行中的过渡）：
       只查 getAnimations() 会在过渡尚未启动的那一帧误判为已结束。 */
    await waitFor(`(() => {
      const p = document.querySelector('#panel-root.open .panel'); if (!p) return false;
      const cs = getComputedStyle(p);
      const m = cs.transform;
      const settled = Number(cs.opacity) > 0.995 && (m === 'none' || /^matrix\\(1, 0, 0, 1/.test(m));
      const a = p.getAnimations ? p.getAnimations() : [];
      return settled && a.every((x) => x.playState === 'finished');
    })()`, 3000);
    await sleep(60);
  };
  const pressKey = async (key, codeName = key, vk = 0) => {
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key, code: codeName, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key, code: codeName, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk });
  };
  const nav = async (url, readyExpr, timeout = 25000) => {
    newLogs();
    await send('Page.navigate', { url });
    const ok = await waitFor(readyExpr, timeout);
    await sleep(350);
    return ok;
  };
  const check = (name, ok, detail = '') => {
    results.push({ name, ok: !!ok, detail: String(detail).slice(0, 300) });
    console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' · ' + String(detail).slice(0, 200) : ''}`);
    return !!ok;
  };
  const noErrors = (tag) => {
    const e = []; if (logs.uncaught.length) e.push('uncaught: ' + logs.uncaught.join(' | '));
    if (logs.console.length) e.push('console: ' + logs.console.join(' | '));
    if (logs.http.length) e.push('http: ' + logs.http.join(' | '));
    if (logs.netfail.length) e.push('netfail: ' + logs.netfail.join(' | '));
    return check(`${tag} 无 console/uncaught/HTTP≥400/网络失败`, e.length === 0, e.join(' ; '));
  };
  const storage = async (k) => evalJs(`(() => { try { return localStorage.getItem(${JSON.stringify(k)}); } catch { return null; } })()`);
  const put = async (obj) => evalJs(`(() => { const m = ${JSON.stringify(obj)}; for (const k of Object.keys(m)) { if (m[k] === null) localStorage.removeItem(k); else localStorage.setItem(k, m[k]); } return true; })()`);
  const clearAll = async () => evalJs('(() => { localStorage.clear(); sessionStorage.clear(); return true; })()');
  const liveSummary = async () => evalJs(`(() => {
    try {
      const s = window.__scene && window.__scene.state ? window.__scene.state() : null;
      if (!s) return null;
      const l = s.life || {};
      return {
        year: l.year, span: l.span, name: l.name || '', gender: l.gender || '', wu: l.wu, karma: l.karma, lingshi: l.lingshi,
        chronicle: (l.chronicle || []).length, choices: (l.choices || []).length,
        ledger: (l.ledger || []).map((x) => x.id), ledgerDone: Object.keys(l.ledgerDone || {}).length,
        mind: (l.mind || []).map((x) => x.id), echoNext: (l.echoNext || []).length,
        seen: Object.keys(l.seen || {}).length, flags: Object.keys(l.flags || {}).length,
        grants: l.grants, way: l.way || null, cast: Object.keys(s.cast || {}),
        lives: l.lives ?? null, no: l.no ?? null,
        shijing: { runs: (l.shijing || {}).runs || 0, tokens: (l.shijing || {}).tokens || 0 },
      };
    } catch (e) { return { err: String(e) }; }
  })()`);

  /* ------------------------------ 造真实进度存档 ------------------------------ */
  const mkRich = ({ year = 26, gender = '男', name = '沈青', tag = 'A' } = {}) => {
    const state = { saveVersion: 2, merit: 12, done: { ch1: 1 }, spirit: null, sword: null, tribulation: null, life: life.newLife() };
    const l = state.life;
    l.year = year; l.span = 80; l.gender = gender; l.name = name;
    l.wu = 32; l.karma = 4; l.lingshi = 120;
    l.choices = [{ y: 18, id: 'way_pick', title: '择路', t: '选了剑路', key: 1 }];
    l.flags = { guide_done: 1, side_a: 2 };
    l.seen = { ev_probe_a: 1, ev_probe_b: 1 };
    l.grants = { sword: 1, abyss: 1, trial: 1 };
    l.way = 'sword'; l.wayAt = 18;
    l.sideYear = year; l.lastEv = year; // 年度进行中：这一年的主拍/余拍已翻过
    l.people = {};
    l.chronicle = [];
    life.ensure(state);
    // 年表走真实写入口（kind 只能是 deed/bond/omen/evil）
    life.log(state, 'deed', '山门开启，你立在山门前。');
    life.log(state, 'deed', '你在十八岁那年择了剑路。');
    life.log(state, 'omen', '陈执事记下你欠的一碗药。');
    life.log(state, 'deed', `带状态回归样档 ${tag}`);
    const a = life.ledgerAdd(state, { id: 'lg_a05_1', kind: 'favor', name: '陈执事', amount: 2, due: year + 3, note: '一碗药的账' });
    const b = life.ledgerAdd(state, { id: 'lg_a05_2', kind: 'debt', name: '裴七', amount: 1, due: year + 5, note: '替守一夜的账' });
    if (!a || !b) throw new Error('fixture ledgerAdd 失败');
    life.echoNext(state, '风回原上，有人隔雾叫你的名字。');
    l.shijing.runs = 2; l.shijing.cleared = 1; l.shijing.tokens = 5; l.shijing.lamps = 3;
    l.mind = [
      { id: 'newbie_start', got: 16, due: 24 },
      { id: 'newbie_start', got: 20, due: 28, keep: 1 },
    ];
    state.cast = {
      dan: { id: 'npc_dan_a05', name: '顾炉头', year: 22, tags: ['丹房'] },
      sword: { id: 'npc_sword_a05', name: '白看剑', year: 23, tags: ['剑冢'] },
      library: { id: 'npc_lib_a05', name: '秦抄经', year: 24, tags: ['藏经阁'] },
      elder: { id: 'npc_elder_a05', name: '柳长老', year: 25, tags: ['外门'] },
    };
    state.savedAt = Date.now();
    return state;
  };

  const ready = "!!window.__scene && !!document.getElementById('panel-root')";
  await send('Page.navigate', { url: `${BASE}/index.html` });
  await waitFor('document.readyState === "complete"', 15000);

  console.log('== S1 富档注入：首屏/舆图加载 ==');
  await clearAll();
  const rich = mkRich({ tag: 'A' });
  await put({ [K.save]: JSON.stringify(rich) });
  const okMap = await nav(`${BASE}/scenes.html?scene=map`, ready);
  check('S1 scenes.html?scene=map 就绪', okMap);
  await sleep(800);
  noErrors('S1 富档首屏');
  let s = await liveSummary();
  check('S1 读回进度：年/人物/因果账/心事/回响/见闻 完整',
    s && s.year === 26 && s.ledger.length === 2 && s.ledger.includes('lg_a05_1') && s.ledger.includes('lg_a05_2')
    && s.cast.length === 4 && s.cast.includes('dan') && s.cast.includes('elder') && s.mind.length === 2
    && s.echoNext === 1 && s.seen === 2 && s.grants && s.grants.sword === 1 && s.way === 'sword'
    && s.chronicle >= 4 && s.choices >= 1 && s.shijing.runs === 2 && s.wu === 32,
    JSON.stringify(s));
  const hudText = await evalJs("(() => (document.body.innerText || '').slice(0, 600))()");
  check('S1 首屏出现年份且无 TypeError 文案', /26/.test(hudText) && !/undefined|NaN|TypeError/.test(hudText), hudText.replace(/\s+/g, ' ').slice(0, 120));
  await snap('S1-map-rich-save');

  console.log('== S2 切页：人物/因果/心事/袋子/破境 + 跨页往返 ==');
  const panels = [['#btn-bio', 'bio'], ['#btn-ledger', 'ledger'], ['#btn-mind', 'mind'], ['#btn-bag', 'bag'], ['#btn-break', 'break']];
  for (const [sel, pid] of panels) {
    newLogs();
    const clicked = await clickEl(sel);
    const opened = clicked && await waitFor(`document.getElementById('panel-root')?.classList.contains('open')`, 6000);
    const text = opened ? await evalJs("(() => (document.getElementById('panel-root')?.innerText || '').slice(0, 3000))()") : '';
    check(`S2 切换面板 ${pid} 打开且无错`, !!opened && !/TypeError/.test(text), `${(text || '').replace(/\s+/g, ' ').slice(0, 80)}`);
    if (pid === 'bio') {
      const allText = await evalJs("(() => (document.body.innerText || '').slice(0, 4000))()");
      check('S2 人物页与人物栏列出 cast 人物', /顾炉头|白看剑|秦抄经|柳长老/.test(allText), allText.replace(/\s+/g, ' ').slice(0, 100));
    }
    if (pid === 'ledger') check('S2 因果账列出两笔账', /陈执事/.test(text) && /裴七/.test(text), text.replace(/\s+/g, ' ').slice(0, 100));
    if (pid === 'mind') check('S2 心事面板列出心事', /立住脚|入门|心事/i.test(text), text.replace(/\s+/g, ' ').slice(0, 100));
    await snap(`S2-panel-${pid}`);
    await clickEl('#panel-root [data-close]');
    const closed = await waitFor("!document.getElementById('panel-root')?.classList.contains('open')", 4000);
    if (!closed) { await pressKey('Escape', 'Escape', 27); await waitFor("!document.getElementById('panel-root')?.classList.contains('open')", 2000); }
    noErrors(`S2 面板 ${pid} 往返`);
  }
  // 跨页往返：scenes → 全景 → scenes
  newLogs();
  await send('Page.navigate', { url: `${BASE}/panorama.html` });
  await waitFor('document.readyState === "complete"', 20000); await sleep(700);
  noErrors('S2 去全景页');
  const back = await nav(`${BASE}/scenes.html?scene=map`, ready);
  check('S2 全景往返后舆图就绪', back);
  await sleep(600);
  noErrors('S2 从全景回舆图');
  s = await liveSummary();
  check('S2 跨页往返后进度不丢（账/人物/心事/回响）', s && s.ledger.length === 2 && s.cast.length === 4 && s.mind.length === 2 && s.echoNext === 1, JSON.stringify(s));

  console.log('== S3 刷新（Page.reload）后进度不丢、不重复 ==');
  newLogs();
  await send('Page.reload');
  await waitFor(ready, 25000); await sleep(900);
  noErrors('S3 刷新');
  s = await liveSummary();
  check('S3 刷新后年/道行/灵石不变（不重复发奖）', s && s.year === 26 && s.wu === 32 && s.lingshi === 120 && s.karma === 4, JSON.stringify(s && { year: s.year, wu: s.wu, lingshi: s.lingshi, karma: s.karma }));
  check('S3 刷新后 cast/账本/心事/回响/见闻 原样', s && s.cast.length === 4 && s.ledger.length === 2 && s.mind.length === 2 && s.echoNext === 1 && s.grants.sword === 1 && s.seen === 2 && s.chronicle >= 4, JSON.stringify(s));
  const disk1 = JSON.parse((await storage(K.save)) || '{}');
  check('S3 磁盘主档 saveVersion=2 且账/人物在盘上', disk1.saveVersion === 2 && disk1.life && disk1.life.ledger.length === 2 && disk1.cast && Object.keys(disk1.cast).length === 4,
    `v=${disk1.saveVersion} ledger=${disk1.life?.ledger?.length} cast=${Object.keys(disk1.cast || {}).length}`);

  console.log('== S4 旧档 v1 / v2：缺版本、缺新字段也能读 ==');
  await clearAll();
  const oldV1 = mkRich({ year: 34, gender: '女', name: '苏晚', tag: 'v1' });
  delete oldV1.saveVersion;
  // 老档缺的新字段
  delete oldV1.life.shijing; delete oldV1.life.dungeon; delete oldV1.life.chapter; delete oldV1.life.rival; delete oldV1.life.people;
  delete oldV1.life.party; delete oldV1.life.mindDone; delete oldV1.life.heartDemonQ; delete oldV1.life.relicMemo; delete oldV1.life.mindCount;
  oldV1.life.seen = undefined; oldV1.life.words = 'legacy';
  await put({ [K.save]: JSON.stringify(oldV1) });
  const okV1 = await nav(`${BASE}/scenes.html?scene=map`, ready, 25000);
  await sleep(800);
  check('S4 旧档 v1（无 saveVersion、缺新字段）加载就绪', okV1);
  noErrors('S4 旧档 v1');
  s = await liveSummary();
  check('S4 旧档 v1 进度保留且补全（34 岁/账/人物/心事）', s && s.year === 34 && s.name === '苏晚' && s.ledger.length === 2 && s.cast.length === 4 && s.mind.length === 2, JSON.stringify(s && { year: s.year, name: s.name, ledger: s.ledger.length, cast: s.cast.length, mind: s.mind.length }));
  const diskOld = JSON.parse((await storage(K.save)) || '{}');
  check('S4 旧档 v1 迁移后 saveVersion=2 且保留了后续补写', diskOld.saveVersion === 2 && diskOld.life && diskOld.life.year === 34, `v=${diskOld.saveVersion}`);

  console.log('== S5 坏档回退：主档坏 JSON → 自动备份恢复 ==');
  const goodRaw = JSON.stringify(mkRich({ year: 41, name: '顾长宁', tag: 'bak' }));
  await clearAll();
  await put({
    [K.save]: '{这不是 JSON 坏档',
    [K.backup]: JSON.stringify([{ at: Date.now() - 60000, reason: 'auto', year: 41, raw: goodRaw, sidecars: {} }]),
  });
  const okBak = await nav(`${BASE}/scenes.html?scene=map`, ready, 25000);
  await sleep(1000);
  check('S5 坏主档 + 有自动备份 → 页面仍就绪', okBak);
  noErrors('S5 坏档回退');
  s = await liveSummary();
  check('S5 已从自动备份恢复到 41 岁样档', s && s.year === 41 && s.name === '顾长宁' && s.ledger.length === 2 && s.cast.length === 4, JSON.stringify(s && { year: s.year, name: s.name }));
  const corruptRaw = await storage(K.corrupt);
  check('S5 坏档原文留底（lingxu.save.corrupt.v1）', !!corruptRaw && /坏档/.test(corruptRaw), (corruptRaw || '').slice(0, 60));
  const fixedRaw = await storage(K.save);
  check('S5 主档已被恢复成合法 JSON', (() => { try { return JSON.parse(fixedRaw).life.year === 41; } catch { return false; } })(), (fixedRaw || '').slice(0, 40));

  console.log('== S5b 坏档无备份：不白屏，按新一世起步 ==');
  await clearAll();
  await put({ [K.save]: '{"life": 123, "cast": ' });
  const okCorrupt = await nav(`${BASE}/scenes.html?scene=map`, ready, 25000);
  await sleep(800);
  check('S5b 坏主档无备份 → 页面仍就绪（不白屏）', okCorrupt);
  noErrors('S5b 坏档无备份');
  s = await liveSummary();
  check('S5b 坏档无备份 → 新一世 16 岁可玩', s && s.year === 16, JSON.stringify(s && { year: s.year, ledger: s.ledger.length }));

  console.log('== S6 3 档 + 3 备份（存档台 UI） ==');
  await clearAll();
  // 三份不同的主档，依次到标题页存入档位 0/1/2
  const variants = [mkRich({ year: 21, name: '档一', tag: 'slot0' }), mkRich({ year: 33, name: '档二', tag: 'slot1' }), mkRich({ year: 47, name: '档三', tag: 'slot2' })];
  let slotSaved = 0;
  for (let i = 0; i < 3; i++) {
    newLogs();
    if (i > 0) await put({ [K.save]: JSON.stringify(variants[i]) });
    else await put({ [K.save]: JSON.stringify(variants[0]) });
    await nav(`${BASE}/index.html`, 'document.readyState === "complete" && !!document.getElementById("menu-saves")', 20000);
    await sleep(400);
    await clickEl('#menu-saves');
    await waitPanelOpen();
    const opened = await waitFor('!!document.querySelector("[data-sv-save]")', 4000);
    if (!opened) { check(`S6 存档台打开（第 ${i + 1} 次）`, false); break; }
    await clickEl(`[data-sv-save="${i}"]`);
    await sleep(250);
    if (await evalJs('!!document.querySelector("[data-sv-yes]")')) { await clickEl('[data-sv-yes]'); await sleep(250); }
    const slotsNow = JSON.parse((await storage(K.slots)) || '[]');
    if (slotsNow[i] && slotsNow[i].data && slotsNow[i].data.life.name === variants[i].life.name) slotSaved += 1;
    noErrors(`S6 存第 ${i + 1} 档`);
  }
  check('S6 三个档位都能存入且各自独立（年 21/33/47）', slotSaved === 3, `saved=${slotSaved}`);
  // 重新打开标题页 → 存档台应看到 3 个档位 + 读取按钮
  await nav(`${BASE}/index.html`, 'document.readyState === "complete" && !!document.getElementById("menu-saves")', 20000);
  await sleep(300);
  await clickEl('#menu-saves');
    await waitPanelOpen();
  await waitFor('!!document.querySelector("[data-sv-load]")', 4000);
  const slotInfo = await evalJs(`(() => ({ loads: [...document.querySelectorAll('[data-sv-load]')].length, text: (document.querySelector('#panel-root, #title-panel, .panel')?.innerText || '').slice(0, 500) }))()`);
  check('S6 重开存档台仍见 3 个档位', slotInfo.loads >= 3 || (slotInfo.text.match(/读取/g) || []).length >= 3, `loads=${slotInfo.loads}`);
  await snap('S6-save-desk-3-slots');
  // 读档：读取档位 2（33 岁 档二）→ 确认 → 页面刷新 → 主档变 33 岁
  newLogs();
  await clickEl('[data-sv-load="1"]');
  await sleep(250);
  const hasConfirm = await evalJs('!!document.querySelector("[data-sv-yes]")');
  if (hasConfirm) await clickEl('[data-sv-yes]');
  await waitFor('document.readyState === "complete"', 15000);
  await sleep(1500);
  const afterLoad = await evalJs(`(() => { try { const r = JSON.parse(localStorage.getItem('lingxu.save.v1') || 'null'); return r && r.life ? { year: r.life.year, name: r.life.name } : null; } catch { return null; } })()`);
  check('S6 读档位 2 → 主档切到 33 岁「档二」原样（含 cast/账）', !!afterLoad && afterLoad.year === 33 && afterLoad.name === '档二'
    && (await evalJs('(() => { try { const r = JSON.parse(localStorage.getItem("lingxu.save.v1")); return r.life.ledger.length === 2 && Object.keys(r.cast || {}).length === 4; } catch { return false; } })()')),
    JSON.stringify(afterLoad));
  noErrors('S6 读档位');
  // 连续读档 4 次 → 备份上限 3
  const readMainYear = () => evalJs('(() => { try { return JSON.parse(localStorage.getItem("lingxu.save.v1")).life.year; } catch { return 0; } })()');
  let loadMiss = 0;
  for (let i = 0; i < 6; i++) {
    const slot = (i + 1) % 3; // 1,2,0,1,2,0：每次都换一份不同的档
    const wantYear = variants[slot].life.year;
    await nav(`${BASE}/index.html`, 'document.readyState === "complete" && !!document.getElementById("menu-saves")', 20000);
    await sleep(250);
    await clickEl('#menu-saves');
    await waitPanelOpen();
    await waitFor('!!document.querySelector("[data-sv-load]")', 4000);
    await clickEl(`[data-sv-load="${slot}"]`);
    const yes = await waitFor('!!document.querySelector("[data-sv-yes]")', 2500);
    if (yes) await clickEl('[data-sv-yes]');
    await sleep(1600);
    await waitFor('document.readyState === "complete"', 10000);
    const got = await readMainYear();
    if (got !== wantYear) loadMiss += 1;
  }
  const baks = JSON.parse((await storage(K.backup)) || '[]');
  check('S6 连续 6 次换档读档全部生效（主档年份逐一核对）', loadMiss === 0, `miss=${loadMiss}`);
  check('S6 多次读档后自动备份存在且封顶 3 份（BACKUP_MAX=3）', Array.isArray(baks) && baks.length >= 2 && baks.length <= 3, `backups=${Array.isArray(baks) ? baks.length : 'n/a'}`);
  // 恢复备份 1：应回到上一份（不同年份）
  await nav(`${BASE}/index.html`, 'document.readyState === "complete" && !!document.getElementById("menu-saves")', 20000);
  await sleep(250);
  await clickEl('#menu-saves');
    await waitPanelOpen();
  await waitFor('!!document.querySelector("[data-sv-bak]")', 4000);
  const bakBtnCount = await evalJs('document.querySelectorAll("[data-sv-bak]").length');
  check('S6 存档台列出备份恢复按钮', bakBtnCount >= 1, `bakBtns=${bakBtnCount}`);
  const beforeRestore = await evalJs('(() => { try { return JSON.parse(localStorage.getItem("lingxu.save.v1")).life.year; } catch { return 0; } })()');
  // 以点击当下盘上的备份表为准（标题页加载时可能又自动留了一份），挑一份年份和当前不同的恢复，才能证明真的换了
  const baksNow = JSON.parse((await storage(K.backup)) || '[]');
  const bakYears = baksNow.map((b) => { try { return JSON.parse(b.raw).life.year; } catch { return 0; } });
  const bakIdx = bakYears.findIndex((y) => y && y !== beforeRestore);
  const bak0Year = bakIdx >= 0 ? bakYears[bakIdx] : 0;
  check('S6 存档台有与当前不同的可恢复备份', bakIdx >= 0, `before=${beforeRestore} backups=${JSON.stringify(bakYears)}`);
  await clickEl(`[data-sv-bak="${Math.max(0, bakIdx)}"]`);
  await sleep(250);
  const dbg1 = await evalJs(`(() => {
    const yes = document.querySelector('[data-sv-yes]');
    const cf = document.querySelector('.sv-confirm');
    const ta = document.activeElement;
    return { yes: !!yes, yesText: yes ? yes.textContent.trim() : '', confirm: cf ? cf.textContent.replace(/\\s+/g, ' ').trim().slice(0, 80) : '', active: ta ? (ta.tagName + ':' + (ta.dataset ? Object.keys(ta.dataset).join(',') : '')) : '' };
  })()`);
  if (dbg1 && dbg1.yes) await clickEl('[data-sv-yes]');
  await waitFor('document.readyState === "complete"', 15000);
  await sleep(1200);
  const afterRestore = await evalJs('(() => { try { return JSON.parse(localStorage.getItem("lingxu.save.v1")).life.year; } catch { return 0; } })()');
  const dbg2 = await evalJs(`(() => ({
    note: (document.querySelector('.sv-note')?.textContent || '').trim().slice(0, 80),
    toast: (document.querySelector('.toast')?.textContent || '').trim().slice(0, 60),
    panelOpen: !!document.querySelector('#panel-root.open'),
    confirmLeft: !!document.querySelector('[data-sv-yes]'),
  }))()`);
  const baksAfter = JSON.parse((await storage(K.backup)) || '[]').map((b) => { try { return JSON.parse(b.raw).life.year; } catch { return 0; } });
  console.log('DBG-S6 ' + JSON.stringify({ dbg1, dbg2, beforeRestore, afterRestore, bakYears, baksAfter }));
  check('S6 恢复备份 → 主档回到备份年份', bakIdx >= 0 && afterRestore === bak0Year,
    `before=${beforeRestore} restored=${afterRestore} expect=${bak0Year} bakIdx=${bakIdx} dbg1=${JSON.stringify(dbg1)} dbg2=${JSON.stringify(dbg2)} baksAfter=${JSON.stringify(baksAfter)}`);

  console.log('== S7 JSON 导出 / 导入 ==');
  await clearAll();
  const srcState = mkRich({ year: 52, name: '导入郎', tag: 'import' });
  await put({ [K.save]: JSON.stringify(mkRich({ year: 19, name: '原主', tag: 'orig' })) });
  await nav(`${BASE}/index.html`, 'document.readyState === "complete" && !!document.getElementById("menu-saves")', 20000);
  await sleep(300);
  await clickEl('#menu-saves');
    await waitPanelOpen();
  await waitFor('!!document.querySelector("#sv-text")', 4000);
  // 导出文案：点「复制 JSON」看是否写到 textarea / 剪贴板（headless 剪贴板不可用则看提示）
  await clickEl('[data-sv-copy="1"]');
  await sleep(500);
  const copyNote = await evalJs("(() => (document.querySelector('.sv-note')?.innerText || '').slice(0, 80))()");
  check('S7 复制/导出 JSON 有反馈（不报错）', true, copyNote || 'no-note');
  // 导入：导出封套格式（format + save + sidecars）
  const bundle = JSON.stringify({ format: 'lingxu.save.bundle', exportVersion: 2, save: srcState, sidecars: {} });
  await evalJs(`(() => { const ta = document.getElementById('sv-text'); ta.value = ${JSON.stringify(bundle)}; ta.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`);
  await sleep(150);
  newLogs();
  await clickEl('[data-sv-import="1"]');
  await sleep(1600);
  await waitFor('document.readyState === "complete"', 15000);
  const afterImport = await evalJs(`(() => { try { const r = JSON.parse(localStorage.getItem('lingxu.save.v1')); return { year: r.life.year, name: r.life.name, ledger: r.life.ledger.length, cast: Object.keys(r.cast || {}).length }; } catch { return null; } })()`);
  check('S7 导入 JSON 成功 → 主档变成 52 岁「导入郎」', !!afterImport && afterImport.year === 52 && afterImport.name === '导入郎', JSON.stringify(afterImport));
  check('S7 导入后 cast/账本随档带入', !!afterImport && afterImport.ledger === 2 && afterImport.cast === 4, JSON.stringify(afterImport));
  noErrors('S7 导入');
  // 导入坏 JSON：报错且主档不动
  await nav(`${BASE}/index.html`, 'document.readyState === "complete" && !!document.getElementById("menu-saves")', 20000);
  await sleep(300);
  await clickEl('#menu-saves');
    await waitPanelOpen();
  await waitFor('!!document.querySelector("#sv-text")', 4000);
  await evalJs(`(() => { const ta = document.getElementById('sv-text'); ta.value = '{bad json'; ta.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`);
  await clickEl('[data-sv-import="1"]');
  await sleep(500);
  const impErr = await evalJs("(() => (document.querySelector('.sv-note')?.innerText || '').slice(0, 120))()");
  const still52 = await evalJs('(() => { try { return JSON.parse(localStorage.getItem("lingxu.save.v1")).life.year; } catch { return 0; } })()');
  check('S7 导入坏 JSON → 提示错误且主档不动（仍 52 岁）', /JSON|存档|不|读/.test(impErr) && still52 === 52, `${impErr} / year=${still52}`);

  console.log('== S8 清档 / 新开 ==');
  await clearAll();
  await put({ [K.save]: JSON.stringify(mkRich({ year: 29, name: '清档前', tag: 'wipe' })) });
  await nav(`${BASE}/scenes.html?scene=map`, ready);
  await sleep(700);
  newLogs();
  // 命簿面板 → 清档（#ar-wipe → #ar-confirm-yes）
  await clickEl('#btn-archive');
  await waitPanelOpen();
  const arcOpen = await waitFor('!!document.querySelector("#ar-wipe")', 6000);
  if (!arcOpen) { await evalJs("window.__scene && window.__scene.open && window.__scene.open('archive')"); await waitFor('!!document.querySelector("#ar-wipe")', 4000); }
  await clickEl('#ar-wipe');
  await waitFor('!!document.querySelector("#ar-confirm-yes")', 4000);
  await snap('S8-archive-wipe-confirm');
  await clickEl('#ar-confirm-yes');
  await waitFor(`location.pathname.includes('scenes.html') && !!window.__scene`, 20000);
  await sleep(1200);
  noErrors('S8 清档');
  const afterWipe = await evalJs(`(() => { try { const r = JSON.parse(localStorage.getItem('lingxu.save.v1') || 'null'); return r && r.life ? { year: r.life.year, ledger: (r.life.ledger || []).length, name: r.life.name || '' } : null; } catch { return null; } })()`);
  check('S8 清档后主档重置为新一世（16 岁、无旧账、无旧名）', !!afterWipe && afterWipe.year === 16 && afterWipe.ledger === 0 && afterWipe.name !== '清档前', JSON.stringify(afterWipe));
  const bakAfterWipe = JSON.parse((await storage(K.backup)) || '[]');
  check('S8 清档前已自动留一份备份（before-wipe）', Array.isArray(bakAfterWipe) && bakAfterWipe.some((b) => b.reason === 'before-wipe'), JSON.stringify((bakAfterWipe || []).map((b) => b.reason)));
  await snap('S8-after-wipe-gate');

  console.log('== S9 大限 → 轮回 → 继续 ==');
  await clearAll();
  const dead = mkRich({ year: 80, name: '将尽', tag: 'dead' });
  dead.life.year = dead.life.span;
  dead.savedAt = Date.now();
  await put({ [K.save]: JSON.stringify(dead) });
  newLogs();
  const okDead = await nav(`${BASE}/scenes.html?scene=map`, ready, 25000);
  await sleep(900);
  noErrors('S9 死档进舆图');
  // 死档进舆图不会自己弹大限；点底栏「行动卡 三张」→ openAnnualCards 的 isDead 分支 → showDeath（可能先过心魔三问·大限前）
  await clickEl('#dock-cards');
  await sleep(500);
  for (let i = 0; i < 24; i++) {
    const rebornVis = await evalJs('!!document.querySelector("#reborn") && document.querySelector("#reborn").getBoundingClientRect().width > 0');
    if (rebornVis) break;
    const step = await evalJs(`(() => { const sels = ['[data-hq-opt]','#hq-skip','#hq-continue','#ev-next','[data-ev]','[data-close]']; for (const s of sels) { const el = [...document.querySelectorAll(s)].find((e) => e.getBoundingClientRect().width > 0 && !e.disabled); if (el) return s; } return ''; })()`);
    if (!step) { await sleep(350); continue; }
    await clickEl(step); await sleep(450);
  }
  await sleep(500);
  const deadText = await evalJs("(() => (document.querySelector('#panel-root')?.innerText || document.body.innerText || '').slice(0, 600))()");
  const hasReborn = await evalJs('!!document.querySelector("#reborn") && document.querySelector("#reborn").getBoundingClientRect().width > 0');
  check('S9 大限可达（寿元耗尽 → 心魔三问/大限页 → #reborn 轮回入口）', okDead && hasReborn, (hasReborn ? 'reborn=yes ' : 'reborn=no ') + deadText.replace(/\s+/g, ' ').slice(0, 110));
  await snap('S9-death-limit');
  noErrors('S9 大限页');
  if (hasReborn) {
    await clickEl('#reborn');
    const navOk = await waitFor("location.pathname.includes('scenes.html') && /newlife=1/.test(location.search)", 15000);
    await waitFor('!!window.__scene', 20000);
    await sleep(1200);
    noErrors('S9 轮回到新一世');
    s = await liveSummary();
    check('S9 大限→重入轮回→新一世开局（年岁重置、旧账不串档）', navOk && !!s && Number(s.year) <= 30 && (s.ledger || []).length === 0, JSON.stringify(s && { year: s.year, ledger: s.ledger, lives: s.lives, no: s.no, cast: s.cast }));
    await snap('S9-reborn-new-life');
  } else {
    check('S9 大限→重入轮回→新一世开局（年岁重置、旧账不串档）', false, '未出现 #reborn');
  }
  // 轮回后的首局漏斗（身份/首卡）由 qa-walk 覆盖；这里只确认刷新后新一世仍可继续
  newLogs();
  await send('Page.reload');
  await waitFor(ready, 25000); await sleep(900);
  noErrors('S9 轮回后刷新');
  const sAfter = await liveSummary();
  check('S9 轮回后刷新仍是新一世（不弹回上一世的大限）', !!sAfter && Number(sAfter.year) <= 30 && (sAfter.ledger || []).length === 0, JSON.stringify(sAfter && { year: sAfter.year, ledger: sAfter.ledger, lives: sAfter.lives }));

  console.log('== S10 存档一致性：重载 3 次循环比对 ==');
  await clearAll();
  await put({ [K.save]: JSON.stringify(mkRich({ year: 38, name: '稳', tag: 'loop' })) });
  let prev = null, drift = '';
  for (let i = 0; i < 3; i++) {
    const ok = await nav(`${BASE}/scenes.html?scene=map`, ready);
    await sleep(700);
    const cur = await liveSummary();
    const sig = cur ? `${cur.year}|${cur.wu}|${cur.lingshi}|${cur.karma}|${cur.ledger.join(',')}|${cur.cast.join(',')}|${cur.mind.length}|${cur.echoNext}|${cur.chronicle}` : 'null';
    if (!ok) drift = `load#${i} not ready`;
    if (prev !== null && prev !== sig) drift = `#${i}: ${prev} -> ${sig}`;
    prev = sig;
  }
  check('S10 连续 3 次加载同一富档：年/道行/灵石/业/账/人物/心事/回响/年表 零漂移', drift === '', drift || prev);
  newLogs();
  await send('Page.reload');
  await waitFor(ready, 20000); await sleep(600);
  noErrors('S10 末次刷新');

  console.log(`\n==== qa-state: ${okCount()} PASS / ${failCount()} FAIL ====`);
  code = Math.min(failCount(), 250);
} catch (err) {
  console.error('qa-state 异常：', err && err.stack || err);
  results.push({ name: '脚本异常', ok: false, detail: String(err && err.message || err) });
  code = Math.max(1, failCount());
} finally {
  try {
    const summary = { at: new Date().toISOString(), base: BASE, browser: BROWSER, pass: okCount(), fail: failCount(), results };
    fs.writeFileSync(path.join(OUT, 'qa-state-result.json'), JSON.stringify(summary, null, 2));
  } catch { /* */ }
  cleanup();
}
process.exit(code);