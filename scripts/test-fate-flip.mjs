#!/usr/bin/env node
/* W7-A4 · 开局命格翻牌验收（真实无头 Chrome，1440×900 与 390×844 两视口）
 *
 * 验什么：
 *   1) 时序仍接在 W7-A2 之后：首卡（出身卡 o_pick）结算完才弹命格翻牌；
 *   2) 演出：发牌（命/运/劫背面）→ 翻面 → 墨迹/朱砂落定；一句白话解释随选中牌切换；
 *   3) 输入锁：翻牌期间卡片/操作不可点（inert + 守卫），锁时长 ≤ 卡面限值 10s（实测 ~1.8s）；
 *   4) 10 秒内完成：从命格浮层出现到「就定这个命格」落定 ≤10s；
 *   5) 减少动效降级：reduceMotion 下不播动画、不锁输入、立即可点，动画运行数 0；
 *   6) 跳过可回看：跳过后从「人物 → 去定命格」仍能回看三张并定下命格；
 *   7) 无 JS pageError。
 *
 * 用法：
 *   node scripts/test-fate-flip.mjs --shots docs/review/w7/A4/shots --json docs/review/w7/A4/timing.json
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { FATES } from '../src/data_fates.js';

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
const LIMIT_SEC = 10; // 卡面限值：10 秒内完成
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

if (!fs.existsSync(path.join(DIST, 'index.html')) || !fs.existsSync(path.join(DIST, 'scenes.js'))) {
  console.error(`缺少 dist 产物（${DIST}），请先构建：ELECTRON_SKIP_BINARY_DOWNLOAD=1 npx vite build && node scripts/_scenes-only.mjs`);
  process.exit(1);
}
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
if (JSON_OUT) fs.mkdirSync(path.dirname(path.resolve(JSON_OUT)), { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2',
  '.woff': 'font/woff', '.ttf': 'font/ttf', '.txt': 'text/plain; charset=utf-8', '.wasm': 'application/wasm',
  '.glb': 'model/gltf-binary', '.bin': 'application/octet-stream', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg',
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
const nchars = (s) => [...String(s || '').replace(/\s+/g, '')].length;

const cdpPort = 9700 + Math.floor(Math.random() * 200);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lx-fate-flip-'));
const chrome = spawn(BROWSER, [
  '--headless=new', '--disable-gpu', '--enable-unsafe-swiftshader',
  '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
  '--disable-extensions', '--disable-sync', '--disable-background-networking',
  '--disable-component-update', '--no-service-autorun', '--disable-default-apps',
  '--disable-dev-shm-usage', '--no-sandbox', '--autoplay-policy=no-user-gesture-required',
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
const timings = [];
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
  const send = (method, params = {}, timeout = 30000) => new Promise((resolve) => {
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
  const waitFor = async (expr, timeout = 20000, step = 30) => {
    const t0 = Date.now();
    while (Date.now() - t0 < timeout) {
      try { if (await evalJs(expr)) return true; } catch { /* navigating */ }
      await sleep(step);
    }
    return false;
  };
  const rectOf = (sel, idx = 0) => evalJs(`(() => {
    const el = document.querySelectorAll(${JSON.stringify(sel)})[${idx}];
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height,
      vis: r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden' && getComputedStyle(el).display !== 'none' };
  })()`);
  const mouseClick = async (sel, idx = 0) => {
    let rect = await rectOf(sel, idx);
    if (!rect || !rect.vis) throw new Error('not visible: ' + sel + '#' + idx + ' ' + JSON.stringify(rect));
    if (rect.y < 2 || rect.y > 892) {
      await evalJs(`(() => { const el = document.querySelectorAll(${JSON.stringify(sel)})[${idx}]; if (el) el.scrollIntoView({block:'center',inline:'center'}); })()`);
      await sleep(120);
      rect = await rectOf(sel, idx);
      if (!rect || !rect.vis) throw new Error('not visible after scroll: ' + sel + '#' + idx);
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
  const clickSel = (sel, idx = 0) => mouseClick(sel, idx);

  const runToFate = async (vp, reduced = false) => {
    errors = [];
    await send('Storage.clearDataForOrigin', { origin: BASE, storageTypes: 'all' });
    await send('Emulation.setDeviceMetricsOverride', {
      width: vp.width, height: vp.height, deviceScaleFactor: 1, mobile: false,
    });
    /* R-21 H3：新开一世默认先过山门全景；本用例只验命格翻牌，用 ?nointro=1 跳过入场视频，
       再从山门叩门进入 scenes 首局身份层。 */
    await send('Page.navigate', { url: `${BASE}/?nointro=1` });
    if (!(await waitFor("document.readyState === 'complete' && !!document.getElementById('menu-new')", 20000))) {
      throw new Error(`${vp.id}: 标题页未加载`);
    }
    if (reduced) {
      await evalJs("localStorage.setItem('lingxu.settings.v1', JSON.stringify({ reduceMotion: true }))");
      await send('Page.reload');
      if (!(await waitFor("document.readyState === 'complete' && !!document.getElementById('menu-new')", 20000))) {
        throw new Error(`${vp.id}: 标题页重载失败`);
      }
    }
    await clickSel('#menu-new');
    if (!(await waitFor("location.pathname.includes('panorama.html') && !!window.__pano", 12000, 50))) {
      throw new Error(`${vp.id}: 未进入山门全景`);
    }
    await waitFor("!!window.__pano && window.__pano.spots.some((s) => s.id === 'gate')", 8000, 50);
    await evalJs("(() => { const p = window.__pano; const s = p && p.spots.find((x) => x.id === 'gate'); if (!s) return false; p.observe(s); return true; })()");
    if (!(await waitFor("!!document.getElementById('first-run') && !document.getElementById('first-run').hidden && document.body.classList.contains('first-run')", 16000, 50))) {
      throw new Error(`${vp.id}: 首局身份层未出现`);
    }
    await clickSel('[data-fr-gender]');
    await evalJs(`(() => { const inp = document.getElementById('fr-name'); if (inp) { inp.focus(); inp.value = '阿青'; inp.dispatchEvent(new Event('input', { bubbles: true })); } })()`);
    await clickSel('#first-run-go');
    if (!(await waitFor("!!document.querySelector('#panel-root .ev-panel')", 20000))) {
      throw new Error(`${vp.id}: 首卡未出现`);
    }
    const cardInfo = await evalJs(`(() => {
      const el = document.querySelector('#panel-root .ev-panel');
      let session = null;
      try { session = JSON.parse(localStorage.getItem('lingxu.session.v1') || 'null'); } catch {}
      return { cardId: session && session.card || '', title: el?.querySelector('.ev-title')?.innerText?.trim() || '' };
    })()`);
    const fateBeforeCard = await evalJs("(() => { const el = document.getElementById('fate-pick'); return !!(el && !el.hidden); })()");
    await waitFor("!document.getElementById('ink-wash')?.classList.contains('on')", 3000, 15);
    await clickSel('#panel-root [data-ev]');
    if (!(await waitFor("!!document.querySelector('#panel-root .lx-card-done')", 15000))) {
      throw new Error(`${vp.id}: 首卡结算未出现`);
    }
    await clickSel('#ev-next');
    if (!(await waitFor("(() => { const el = document.getElementById('fate-pick'); return !!(el && !el.hidden); })()", 15000, 15))) {
      throw new Error(`${vp.id}: 命格翻牌未弹出`);
    }
    /* R-26：命格浮层出现的时刻（文件头口径：「从命格浮层出现到落定 ≤10s」）。原先调用方在 runToFate 之前取 tOpenWall，把进场/首卡整段流程都算进去了。 */
    const openWall = Date.now();
    return { cardInfo, fateBeforeCard, openWall };
  };

  for (const vp of VIEWPORTS) {
    const { cardInfo, fateBeforeCard, openWall } = await runToFate(vp, false);
    const tOpenWall = openWall || Date.now();
    const visible = await evalJs(`(() => {
      const el = document.getElementById('fate-pick');
      const wrap = el?.querySelector('.fp-wrap');
      const grid = el?.querySelector('.fp-grid');
      const acts = el?.querySelector('.fp-actions');
      return {
        now: Math.round(performance.now()),
        flip: el?.dataset.flip || '',
        lockClass: !!el?.classList.contains('fp-locking'),
        busy: wrap?.getAttribute('aria-busy') || '',
        gridInert: !!grid?.hasAttribute('inert'),
        actsInert: !!acts?.hasAttribute('inert'),
        cards: el?.querySelectorAll('[data-fate-pick]').length || 0,
        roles: [...(el?.querySelectorAll('.fc-role') || [])].map((x) => x.textContent.trim()),
        onId: el?.querySelector('.fate-card.on')?.dataset.fatePick || '',
      };
    })()`);
    const lockStart = Date.now();

    // 输入锁：翻牌期间点第二张牌，不应改变选中；同时拍发牌/翻面过程。
    await sleep(160);
    await snap(`${vp.id}-01-deal.png`);
    const lockedClick = await evalJs(`(() => {
      const el = document.getElementById('fate-pick');
      const card = el?.querySelectorAll('.fate-card')[1];
      const before = el?.querySelector('.fate-card.on')?.dataset.fatePick || '';
      if (card) card.click(); // 程序点击也必须被守卫拦住
      return { before, after: el?.querySelector('.fate-card.on')?.dataset.fatePick || '' };
    })()`);
    await sleep(360);
    await snap(`${vp.id}-02-flip.png`);

    const settled = await waitFor("document.querySelector('#fate-pick .fp-wrap')?.classList.contains('fp-settled')", 6000, 20);
    const tSettleWall = Date.now();
    const settleInfo = await evalJs(`(() => {
      const el = document.getElementById('fate-pick');
      const wrap = el?.querySelector('.fp-wrap');
      const on = el?.querySelector('.fate-card.on');
      const inner = on?.querySelector('.fc-inner');
      const seal = on?.querySelector('.fc-seal');
      const explain = el?.querySelector('.fp-explain');
      return {
        flip: el?.dataset.flip || '',
        lockMs: Number(el?.dataset.flipLockMs || -1),
        start: Number(el?.dataset.flipStart || 0),
        lockClass: !!el?.classList.contains('fp-locking'),
        busy: wrap?.getAttribute('aria-busy') || '',
        gridInert: !!el?.querySelector('.fp-grid')?.hasAttribute('inert'),
        actsInert: !!el?.querySelector('.fp-actions')?.hasAttribute('inert'),
        onId: on?.dataset.fatePick || '',
        innerTransform: inner ? getComputedStyle(inner).transform : '',
        sealOpacity: seal ? getComputedStyle(seal).opacity : '',
        explain: explain?.textContent?.trim() || '',
        visibleText: (el?.innerText || '').replace(/\\s+/g, ' ').trim(),
        visibleChars: [...((el?.innerText || '').replace(/\\s+/g, ''))].length,
        roles: [...(el?.querySelectorAll('.fc-role') || [])].map((x) => x.textContent.trim()),
        prompt: el?.querySelector('.fp-sub')?.textContent?.trim() || '',
      };
    })()`);
    await sleep(340); // 等落定印最后一拍收住再截图
    await snap(`${vp.id}-03-settled.png`);
    const settledWallMs = tSettleWall - lockStart + 160;
    const lockPassed = lockedClick.after === lockedClick.before && settleInfo.onId === lockedClick.before;
    const expectedLine = FATES[settleInfo.onId]?.line || '';
    const limitMs = LIMIT_SEC * 1000;

    check(`${vp.id} 首卡仍是 o_pick 且命格翻牌在首卡之后`,
      !fateBeforeCard && cardInfo.cardId === 'o_pick' && settled,
      `card=${cardInfo.cardId || '?'} fateBeforeCard=${fateBeforeCard}`);
    check(`${vp.id} 翻牌三张为 命/运/劫`,
      settleInfo.roles.join('') === '命运劫' && visible.cards === 3,
      `roles=${settleInfo.roles.join('/')} cards=${visible.cards}`);
    check(`${vp.id} 翻面有 3D 旋转终态`,
      /matrix3d/.test(settleInfo.innerTransform) || settleInfo.innerTransform !== 'none',
      `transform=${settleInfo.innerTransform.slice(0, 42)}`);
    check(`${vp.id} 发牌后进入翻牌演出（非纯淡入）`,
      visible.flip === 'playing' && settleInfo.flip === 'settled' && visible.lockClass,
      `flip=${visible.flip}→${settleInfo.flip} class=${visible.lockClass}`);
    check(`${vp.id} 翻牌期间输入锁生效且拍住误点`,
      visible.busy === 'true' && visible.gridInert && visible.actsInert
        && lockedClick.after === lockedClick.before && lockPassed,
      `busy=${visible.busy} inert=${visible.gridInert}/${visible.actsInert} click=${lockedClick.before}→${lockedClick.after}`);
    check(`${vp.id} 落定后解锁且朱砂印可见`,
      settleInfo.busy === 'false' && !settleInfo.gridInert && !settleInfo.actsInert
        && !settleInfo.lockClass && Number(settleInfo.sealOpacity) > 0.9,
      `busy=${settleInfo.busy} sealOpacity=${settleInfo.sealOpacity}`);
    check(`${vp.id} 一句白话解释来自选中命格`,
      settleInfo.explain === expectedLine && expectedLine.length > 0,
      `on=${settleInfo.onId} explain=${settleInfo.explain}`);
    check(`${vp.id} 题眼「这一世，你打算怎么活」在屏`,
      settleInfo.prompt === '这一世，你打算怎么活',
      settleInfo.prompt);
    check(`${vp.id} 输入锁按卡面限值（≤10s）且实测有重量`,
      settleInfo.lockMs > 0 && settleInfo.lockMs <= limitMs,
      `lockMs=${settleInfo.lockMs}（上限 ${limitMs}ms）`);
    check(`${vp.id} 落定后首屏可見文字 ≤80 字`,
      settleInfo.visibleChars > 0 && settleInfo.visibleChars <= 80,
      `${settleInfo.visibleChars}字`);

    // 选另一张牌：解释文案跟着换，再定下命格，测「10 秒内完成」。
    const secondId = await evalJs("(() => { const el = document.getElementById('fate-pick'); return [...el.querySelectorAll('.fate-card')].map((b) => b.dataset.fatePick).find((x) => x !== el.querySelector('.fate-card.on')?.dataset.fatePick) || ''; })()");
    await clickSel('#fate-pick .fate-card', 1);
    await sleep(160);
    const afterPick = await evalJs(`(() => {
      const el = document.getElementById('fate-pick');
      return {
        onId: el?.querySelector('.fate-card.on')?.dataset.fatePick || '',
        explain: el?.querySelector('.fp-explain')?.textContent?.trim() || '',
      };
    })()`);
    check(`${vp.id} 点选另一张牌：朱砂印与解释随之切换`,
      afterPick.onId === secondId && afterPick.explain === (FATES[secondId]?.line || ''),
      `on=${afterPick.onId} explain=${afterPick.explain}`);
    await clickSel('#fate-pick [data-fp-confirm]');
    const chosen = await waitFor("document.getElementById('fate-pick')?.hidden === true", 4000, 20);
    const chooseMs = Date.now() - tOpenWall;
    const saved = await evalJs(`(() => {
      let s = null;
      try { s = JSON.parse(localStorage.getItem('lingxu.save.v1') || 'null'); } catch {}
      return { fateCard: s?.life?.fateCard || '', nextVisible: !document.getElementById('first-run-next')?.hidden };
    })()`);
    check(`${vp.id} 10 秒内完成一次选择并落定`,
      chosen && saved.fateCard === secondId && chooseMs <= limitMs,
      `chooseMs=${chooseMs}ms（含截图/校验；上限 ${limitMs}ms）fateCard=${saved.fateCard}`);
    check(`${vp.id} 命格后进入「第一笔已落」且无 JS pageError`,
      saved.nextVisible && errors.length === 0,
      `next=${saved.nextVisible} errors=${errors.length}${errors.length ? ' · ' + errors.slice(0, 2).join(' | ') : ''}`);

    timings.push({
      viewport: vp.id, reduced: false,
      flipStartPerfMs: settleInfo.start,
      lockMs: settleInfo.lockMs,
      settleWallMs: settledWallMs,
      totalToChooseMs: chooseMs,
      visibleTextChars: settleInfo.visibleChars,
      chosenFate: saved.fateCard,
      prompt: settleInfo.prompt,
      explain: settleInfo.explain,
      roles: settleInfo.roles,
    });
  }

  // 减少动效：1440 视口，立即可点、无动画、不锁。
  {
    const vp = VIEWPORTS[0];
    const { cardInfo, fateBeforeCard } = await runToFate(vp, true);
    await sleep(60); // 让全局 1ms 过渡收尾，再验「无持续动画」
    const reducedInfo = await evalJs(`(() => {
      const el = document.getElementById('fate-pick');
      const wrap = el?.querySelector('.fp-wrap');
      const on = el?.querySelector('.fate-card.on');
      return {
        motion: document.documentElement.dataset.motion || '',
        flip: el?.dataset.flip || '',
        lockMs: Number(el?.dataset.flipLockMs || -1),
        lockClass: !!el?.classList.contains('fp-locking'),
        busy: wrap?.getAttribute('aria-busy') || '',
        settled: !!wrap?.classList.contains('fp-settled'),
        gridInert: !!el?.querySelector('.fp-grid')?.hasAttribute('inert'),
        actsInert: !!el?.querySelector('.fp-actions')?.hasAttribute('inert'),
        running: document.getAnimations().filter((a) => a.playState === 'running'
          && a.effect && a.effect.target && (a.effect.target === el || el?.contains(a.effect.target))
          && Number(a.effect.getTiming().duration) > 10).length,
        runningList: document.getAnimations().filter((a) => a.playState === 'running'
          && a.effect && a.effect.target && (a.effect.target === el || el?.contains(a.effect.target)))
          .map((a) => ({ cls: String(a.effect.target.className || a.effect.target.tagName), name: a.animationName || a.transitionProperty || '', dur: a.effect.getTiming().duration })),
        animNames: [...(el?.querySelectorAll('.fp-slot, .fc-inner, .fp-deck, .fp-inkwash, .fp-inkline, .fc-seal') || [])]
          .map((n) => getComputedStyle(n).animationName).filter((n) => n && n !== 'none'),
        allRunning: document.getAnimations().filter((a) => a.playState === 'running').length,
        onId: on?.dataset.fatePick || '',
        explain: el?.querySelector('.fp-explain')?.textContent?.trim() || '',
        innerTransform: on ? getComputedStyle(on.querySelector('.fc-inner')).transform : '',
        sealOpacity: on ? getComputedStyle(on.querySelector('.fc-seal')).opacity : '',
      };
    })()`);
    await snap(`${vp.id}-04-reduced.png`);
    // 立即点第二张 + 确认，验证不被输入锁挡。
    const secondId = await evalJs("(() => { const el = document.getElementById('fate-pick'); return [...el.querySelectorAll('.fate-card')].map((b) => b.dataset.fatePick).find((x) => x !== el.querySelector('.fate-card.on')?.dataset.fatePick) || ''; })()");
    await clickSel('#fate-pick .fate-card', 1);
    await clickSel('#fate-pick [data-fp-confirm]');
    const chosen = await waitFor("document.getElementById('fate-pick')?.hidden === true", 3000, 20);
    const saved = await evalJs(`(() => {
      let s = null;
      try { s = JSON.parse(localStorage.getItem('lingxu.save.v1') || 'null'); } catch {}
      return s?.life?.fateCard || '';
    })()`);
    const expected = FATES[reducedInfo.onId]?.line || '';
    check('1440x900 reduced 减少动效：跳过翻牌动画且不锁输入',
      reducedInfo.motion === 'reduce' && reducedInfo.flip === 'reduced'
        && reducedInfo.settled && reducedInfo.busy === 'false' && !reducedInfo.lockClass
        && !reducedInfo.gridInert && !reducedInfo.actsInert && reducedInfo.lockMs === 0,
      `motion=${reducedInfo.motion} flip=${reducedInfo.flip} lockMs=${reducedInfo.lockMs} busy=${reducedInfo.busy} inert=${reducedInfo.gridInert}/${reducedInfo.actsInert}`);
    check('1440x900 reduced 立即落定：解释到手、无运行中动画、立即可点确认',
      reducedInfo.explain === expected && reducedInfo.running === 0 && reducedInfo.animNames.length === 0
        && /matrix3d/.test(reducedInfo.innerTransform) && Number(reducedInfo.sealOpacity) > 0.9
        && chosen && saved === secondId,
      `running>10ms=${reducedInfo.running} animNames=${reducedInfo.animNames.join('/') || 'none'} explain=${reducedInfo.explain} chosen=${saved}`);
    check('1440x900 reduced 无 JS pageError',
      errors.length === 0, errors.slice(0, 2).join(' | ') || '0');
    timings.push({
      viewport: vp.id, reduced: true,
      flip: reducedInfo.flip, lockMs: reducedInfo.lockMs,
      runningAnimations: reducedInfo.running, chosenFate: saved,
    });
  }

  // 跳过可回看：1440 视口，跳过后从人物面板回看并定下命格。
  {
    const vp = VIEWPORTS[0];
    await runToFate(vp, false);
    const settled = await waitFor("document.querySelector('#fate-pick .fp-wrap')?.classList.contains('fp-settled')", 6000, 20);
    await clickSel('#fate-pick [data-fp-skip]');
    const skipped = await waitFor("document.getElementById('fate-pick')?.hidden === true", 3000, 20);
    const skipState = await evalJs(`(() => {
      let s = null;
      try { s = JSON.parse(localStorage.getItem('lingxu.save.v1') || 'null'); } catch {}
      return { skipped: !!s?.life?.fateCardSkipped, fateCard: s?.life?.fateCard || '', nextVisible: !document.getElementById('first-run-next')?.hidden };
    })()`);
    await evalJs("document.getElementById('first-run-next-go')?.click()");
    const gateOpened = await waitFor("document.querySelector('#panel-root.open') && /测灵根/.test(document.getElementById('panel-root')?.innerText || '')", 8000, 50);
    await evalJs("document.querySelector('#panel-root [data-close]')?.click()");
    await sleep(450);
    const bioOk = await waitFor("!!document.querySelector('#btn-bio')", 4000, 40);
    if (bioOk) await evalJs("document.getElementById('btn-bio')?.click()");
    const fateBtn = await waitFor("!!document.querySelector('#panel-root [data-open-fate]')", 5000, 40);
    if (fateBtn) await evalJs("document.querySelector('#panel-root [data-open-fate]')?.click()");
    const review = await waitFor("!!document.querySelector('#panel-root .fate-grid .fate-card')", 5000, 40);
    const reviewInfo = await evalJs(`(() => {
      const cards = [...document.querySelectorAll('#panel-root .fate-grid .fate-card')];
      return {
        count: cards.length,
        ids: cards.map((c) => c.dataset.fatePick || ''),
        hasConfirm: !!document.querySelector('#panel-root [data-fate-confirm]'),
        title: document.querySelector('#panel-root .panel-title')?.innerText?.trim() || '',
      };
    })()`);
    if (reviewInfo.hasConfirm) {
      await evalJs("document.querySelector('#panel-root [data-fate-confirm]')?.click()");
      await sleep(250);
    }
    const afterReview = await evalJs(`(() => {
      let s = null;
      try { s = JSON.parse(localStorage.getItem('lingxu.save.v1') || 'null'); } catch {}
      return s?.life?.fateCard || '';
    })()`);
    check('1440x900 跳过可回看：跳过不锁命，人物→去定命格仍可回看三张并定下',
      settled && skipped && skipState.skipped && skipState.fateCard === ''
        && gateOpened && fateBtn && review && reviewInfo.count === 3
        && reviewInfo.hasConfirm && !!afterReview,
      `gate=${gateOpened} skip=${skipState.skipped} reviewCards=${reviewInfo.count} picked=${afterReview}`);
    check('1440x900 跳过回看无 JS pageError',
      errors.length === 0, errors.slice(0, 2).join(' | ') || '0');
  }

  console.log('================ 汇总 ================');
  console.log(`PASS ${pass} · FAIL ${fail}`);
  if (JSON_OUT) {
    fs.writeFileSync(JSON_OUT, JSON.stringify({ pass, fail, limitSec: LIMIT_SEC, results, timings }, null, 2));
  }
  if (fail > 0) process.exitCode = 1;
} catch (err) {
  console.error('FAIL 运行异常：' + (err?.stack || err));
  process.exitCode = 1;
} finally {
  stop();
}
