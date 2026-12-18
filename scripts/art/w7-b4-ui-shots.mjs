#!/usr/bin/env node
/* W7-B4 · UI 落位截图与图标渲染检查（headless Chrome + CDP，无第三方依赖）。
 * 前置：
 *   npx esbuild src/scenes.js --bundle --format=esm --target=es2020 --outfile=scenes.js
 *   python3 -m http.server 8123 --bind 127.0.0.1   # 在仓库根目录
 * 用法：node scripts/art/w7-b4-ui-shots.mjs [baseUrl] [outDir]
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';

const BASE = process.argv[2] || 'http://127.0.0.1:8123';
const OUT = path.resolve(process.argv[3] || 'docs/review/w7/B4/shots');
fs.mkdirSync(OUT, { recursive: true });
const PORT = 9333;
const PROFILE = `/tmp/w7-b4-chrome-${process.pid}`;

const chrome = spawn('/opt/google/chrome/chrome', [
  '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
  `--remote-debugging-port=${PORT}`, `--user-data-dir=${PROFILE}`,
  '--window-size=1440,900', 'about:blank',
], { stdio: 'ignore' });

async function waitJson(url, tries = 60) {
  for (let i = 0; i < tries; i += 1) {
    try {
      const r = await fetch(url);
      if (r.ok) return await r.json();
    } catch { /* retry */ }
    await sleep(100);
  }
  throw new Error(`CDP not reachable: ${url}`);
}

const version = await waitJson(`http://127.0.0.1:${PORT}/json/version`);
const pageList = await waitJson(`http://127.0.0.1:${PORT}/json/list`);
const page = pageList.find((x) => x.type === 'page');
if (!page) throw new Error('no page target');
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let mid = 0;
const pending = new Map();
const events = [];
ws.onmessage = (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    const { res, rej } = pending.get(msg.id);
    pending.delete(msg.id);
    if (msg.error) rej(new Error(JSON.stringify(msg.error))); else res(msg.result);
  } else if (msg.method) {
    events.push(msg);
  }
};
function send(method, params = {}) {
  const id = ++mid;
  return new Promise((res, rej) => {
    pending.set(id, { res, rej });
    ws.send(JSON.stringify({ id, method, params }));
  });
}
async function evalJs(expr, awaitPromise = true) {
  const r = await send('Runtime.evaluate', { expression: expr, awaitPromise, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.text || 'eval error');
  return r.result?.value;
}
async function setViewport(w, h, mobile = false) {
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile });
}
async function navigate(url) {
  events.length = 0;
  await send('Page.navigate', { url });
  for (let i = 0; i < 80; i += 1) {
    const ready = await evalJs('document.readyState', true).catch(() => '');
    if (ready === 'complete' || ready === 'interactive') break;
    await sleep(50);
  }
}
async function shot(name, waitMs = 800) {
  await sleep(waitMs);
  const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  const file = path.join(OUT, `${name}.png`);
  fs.writeFileSync(file, Buffer.from(r.data, 'base64'));
  const meta = await evalJs(`(() => ({
    icons: document.querySelectorAll('.w7-ico').length,
    slots: document.querySelectorAll('[data-w7-icon]').length,
    overflowX: document.documentElement.scrollWidth - window.innerWidth,
    title: (document.querySelector('.panel-title') || {}).textContent || '',
    bodyClass: document.body.className,
    contrast: document.documentElement.dataset.contrast || '',
  }))()`);
  console.log(`✓ ${name}.png  icons=${meta.icons} slots=${meta.slots} overflowX=${meta.overflowX} contrast=${meta.contrast || '-'}`);
  return meta;
}

await send('Page.enable');
await send('Runtime.enable');
await send('Log.enable');
await send('Network.enable');

const errors = [];
const badUrls = new Set();
ws.addEventListener('message', (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.method === 'Runtime.exceptionThrown') errors.push(msg.params.exceptionDetails?.text || 'exception');
  if (msg.method === 'Log.entryAdded' && msg.params.entry.level === 'error') errors.push(msg.params.entry.text);
  if (msg.method === 'Network.responseReceived' && msg.params.response.status >= 400) {
    badUrls.add(`${msg.params.response.status} ${msg.params.response.url}`);
  }
});
async function waitForScene() {
  for (let i = 0; i < 80; i += 1) {
    const ok = await evalJs('!!(window.__scene && window.__scene.state)', true).catch(() => false);
    if (ok) return true;
    await sleep(50);
  }
  return false;
}

const results = {};

// 首次打开同源目录页（无应用脚本），写入本机设置/已看过开场等，避免应用把测试档案写回覆盖
await setViewport(1440, 900, false);
await navigate(`${BASE}/`);
await evalJs(`(() => {
  localStorage.setItem('lingxu.opened', '1');
  localStorage.setItem('lingxu.guide.seen', '1');
  localStorage.setItem('lingxu.guide.v2', JSON.stringify({ v: 2, skipped: true, done: false, seen: true, step: '', at: Date.now() }));
  localStorage.setItem('lingxu.hour.v1', JSON.stringify({ v: 1, done: { actions: 1, ledger: 1, gift: 1, break: 1, alchemy: 1, yujian: 1 }, introDone: true, earlyClosed: true }));
  localStorage.setItem('lingxu.settings.v1', JSON.stringify({ highContrast: false, reduceMotion: false, textScale: 'standard' }));
  localStorage.setItem('lingxu.ach.v1', JSON.stringify({
    v: 1, codexSeeded: 1,
    unlocked: { root: 1, first_event: 1, first_year: 1, sword: 1, pill: 1, mind: 1, ledger: 1, way: 1, zhuji: 1, jindan: 1, age20: 1, end_stele: 1, duel_first: 1, duel_win: 1 },
    endings: {}, seeds: { demo: 0 }, ended: {},
    stats: { lives: 1, deaths: 0, finished: 0, totalYears: 20, bestYear: 20, bestRank: 1 },
  }));
  return true;
})()`);

// 1) 舆图 / HUD / 底栏（暗色）
await navigate(`${BASE}/scenes.html?scene=map`);
results['map-1440'] = await shot('map-1440', 650);

// 2) 命格面板
await navigate(`${BASE}/scenes.html?panel=fate`);
results['fate-1440'] = await shot('fate-1440', 900);

// 3) 图鉴面板
await navigate(`${BASE}/scenes.html?panel=codex`);
results['codex-1440'] = await shot('codex-1440', 900);

// 4) 成就面板（注入部分已达成，验证旧字形→新图标）
await navigate(`${BASE}/scenes.html?panel=achievements`);
results['ach-1440'] = await shot('ach-1440', 900);

// 5) 本事（技能）面板
await navigate(`${BASE}/scenes.html?panel=bio&tab=skill`);
results['skill-1440'] = await shot('skill-1440', 900);

// 6) 人物页（资源 7 项 + 境界图标）
await navigate(`${BASE}/scenes.html?panel=bio`);
results['bio-1440'] = await shot('bio-1440', 900);

// 7) 因果账（注入 4 类账，验证 4 类图标；拉高视口一次看全 4 类）
await setViewport(1440, 2000, false);
await navigate(`${BASE}/scenes.html?panel=ledger`);
await waitForScene();
const ledgerN = await evalJs(`(() => {
  const st = window.__scene && window.__scene.state && window.__scene.state();
  if (!st || !st.life) return 0;
  const y = st.life.year || 16;
  st.life.ledger = [
    { id: 'w7_debt', kind: 'debt', name: '陈执事借去三枚灵石', amount: 1, due: y + 4, opened: y - 1, note: '说好炼成一炉丹就还。', who: 'chen' },
    { id: 'w7_favor', kind: 'favor', name: '青梧记下的一盏茶', amount: 1, due: y + 6, opened: y, note: '溪边遇雨，她分你半盏。', who: 'qingwu' },
    { id: 'w7_grudge', kind: 'grudge', name: '赵阈没接的那封帖', amount: 1, due: y + 8, opened: y, note: '山门大比之后，他一直记着。', who: 'zhao' },
    { id: 'w7_pact', kind: 'pact', name: '与沈三约好同扫剑冢', amount: 1, due: y + 2, opened: y, note: '落叶时一起去。', who: 'shen' },
  ];
  st.life.ledgerDone = {};
  st.life.ledgerLost = {};
  window.__scene.open('ledger');
  return st.life.ledger.length;
})()`);
console.log(`  ledger injected rows=${ledgerN}`);
results['ledger-1440'] = await shot('ledger-1440', 700);

// 8) 390 移动端
await setViewport(390, 844, true);
await navigate(`${BASE}/scenes.html?scene=map`);
results['map-390'] = await shot('map-390', 650);
await navigate(`${BASE}/scenes.html?panel=fate`);
results['fate-390'] = await shot('fate-390', 900);

// 9) 高对比模式
await setViewport(1440, 900, false);
await evalJs(`localStorage.setItem('lingxu.settings.v1', JSON.stringify({ highContrast: true, reduceMotion: false, textScale: 'standard' }))`);
await navigate(`${BASE}/scenes.html?scene=map`);
results['map-hc-1440'] = await shot('map-hc-1440', 650);
await navigate(`${BASE}/scenes.html?panel=codex`);
results['codex-hc-1440'] = await shot('codex-hc-1440', 900);
await navigate(`${BASE}/scenes.html?panel=fate`);
results['fate-hc-1440'] = await shot('fate-hc-1440', 900);

fs.writeFileSync(path.join(OUT, 'ui-check.json'), JSON.stringify({ base: BASE, results, errors, badUrls: [...badUrls] }, null, 2));
console.log(`✓ UI shots done · errors=${errors.length} badUrls=${badUrls.size}`);
if (errors.length) console.log(errors.slice(0, 5));
console.log([...badUrls].slice(0, 12));

ws.close();
chrome.kill('SIGTERM');
await sleep(200);
try { fs.rmSync(PROFILE, { recursive: true, force: true }); } catch { /* ignore */ }
