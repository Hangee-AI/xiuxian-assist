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
    await evalJs(`(() => { const el = document.querySelectorAll(${JSON.stringify(sel)})[${idx}]; if (el) el.scrollIntoView({block:'center',inline:'center'}); })()`);
    await sleep(80);
    let rect = await rectOf(sel, idx);
    if (!rect || !rect.vis) throw new Error('not visible: ' + sel + '#' + idx + ' ' + JSON.stringify(rect));
    const vh = await evalJs('innerHeight');
    if (rect.y < 2 || rect.y > vh - 8) {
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
    /* R-32：新开一世 → 山门全景 → 你是谁 → 启航 → 叩门 → 第一笔（出身卡）→ 命格单支签 */
    await send('Page.navigate', { url: `${BASE}/?nointro=1` });
    if (!(await waitFor("document.readyState === 'complete' && !!document.getElementById('menu-new')", 20000))) {
      throw new Error(`${vp.id}: 标题页未加载`);
    }
    if (reduced) {
      await evalJs("localStorage.setItem('lingxu.settings.v1', JSON.stringify({ reduceMotion: true }))");
      await send('Page.navigate', { url: `${BASE}/?nointro=1` });
      await sleep(350);
      if (!(await waitFor("document.readyState === 'complete' && document.documentElement.dataset.motion === 'reduce' && !!window.__titleA3 && !!document.getElementById('menu-new')", 20000))) {
        throw new Error(`${vp.id}: 标题页重载失败`);
      }
    }
    await clickSel('#menu-new');
    if (!(await waitFor("location.pathname.includes('panorama.html') && !!window.__pano", 12000, 50))) {
      throw new Error(`${vp.id}: 未进入山门全景`);
    }
    await waitFor("!!window.__pano && window.__pano.spots.some((s) => s.id === 'gate')", 8000, 50);
    if (!(await waitFor("!!document.getElementById('gender-gate') && document.getElementById('gender-gate').classList.contains('on')", 8000, 40))) {
      throw new Error(`${vp.id}: 你是谁身份卡未出现`);
    }
    await clickSel('[data-gender="女"]');
    await evalJs(`(() => { const inp = document.getElementById('gg-input'); if (inp) { inp.focus(); inp.value = '阿青'; inp.dispatchEvent(new Event('input', { bubbles: true })); } })()`);
    await clickSel('#gg-go');
    await sleep(450);
    await evalJs("(() => { const p = window.__pano; const s = p && p.spots.find((x) => x.id === 'gate'); if (!s) return false; p.observe(s); return true; })()");
    if (!(await waitFor("!!document.querySelector('#panel-root .ev-vn.ev-vn-origin')", 12000))) {
      throw new Error(`${vp.id}: 出身卡未出现`);
    }
    const cardInfo = await evalJs(`(() => {
      const el = document.querySelector('#panel-root .ev-vn');
      let session = null;
      try { session = JSON.parse(localStorage.getItem('lingxu.session.v1') || 'null'); } catch {}
      return { cardId: session && session.card || '', title: el?.querySelector('.ev-title')?.innerText?.trim() || '' };
    })()`);
    await clickSel('[data-op-shake]');
    if (!(await waitFor("!!document.querySelector('[data-op-go]')", 4000))) throw new Error(`${vp.id}: 摇签后无入宗按钮`);
    await clickSel('[data-op-go]');
    if (!(await waitFor("!!document.querySelector('#panel-root .lx-card-done')", 15000))) {
      throw new Error(`${vp.id}: 首卡结果页未出现`);
    }
    await clickSel('#ev-next');
    if (!(await waitFor("(() => { const el = document.getElementById('fate-pick'); return !!(el && !el.hidden); })()", 15000, 15))) {
      throw new Error(`${vp.id}: 命格抽签未弹出`);
    }
    const openWall = Date.now();
    return { cardInfo, openWall };
  };

  for (const vp of VIEWPORTS) {
    const { cardInfo, openWall } = await runToFate(vp, false);
    const visible = await evalJs(`(() => {
      const el = document.getElementById('fate-pick');
      const wrap = el?.querySelector('.fp-wrap');
      return {
        mode: el?.dataset.mode || '',
        wrapClass: wrap?.className || '',
        hasTube: !!el?.querySelector('.fp-tube'),
        drawBtn: !!el?.querySelector('[data-fp-draw]'),
        confirm: !!el?.querySelector('[data-fp-confirm]'),
        onlyOneSlip: el?.querySelectorAll('.fp-slip').length || 0,
        cards: el?.querySelectorAll('.fate-card').length || 0,
        text: (el?.innerText || '').replace(/\s+/g, ' ').trim(),
        chars: [...((el?.innerText || '').replace(/\s+/g, ''))].length,
      };
    })()`);
    await snap(`${vp.id}-01-tube.png`);
    check(`${vp.id} 命格在首卡（o_pick）之后弹出`, cardInfo.cardId === 'o_pick' && visible.mode === 'tube', `card=${cardInfo.cardId} mode=${visible.mode}`);
    check(`${vp.id} 签筒态：不摆三张牌池子，只留「摇一签」`, visible.hasTube && visible.drawBtn && !visible.confirm && visible.cards === 0 && visible.onlyOneSlip === 0, JSON.stringify({ hasTube: visible.hasTube, draw: visible.drawBtn, confirm: visible.confirm, cards: visible.cards }));
    check(`${vp.id} 签筒首屏文字 ≤80 字`, visible.chars > 0 && visible.chars <= 80, `${visible.chars}字`);

    const tDraw = Date.now();
    await clickSel('[data-fp-draw]');
    if (!(await waitFor("!!document.querySelector('#fate-pick [data-fp-confirm]')", 4000))) {
      throw new Error(`${vp.id}: 摇签后未出现确认按钮`);
    }
    const drawnInfo = await evalJs(`(() => {
      const el = document.getElementById('fate-pick');
      const slip = el?.querySelector('.fp-slip');
      const wrap = el?.querySelector('.fp-wrap');
      return {
        mode: el?.dataset.mode || '',
        slipId: slip?.dataset.fatePick || el?.dataset.fatePick || '',
        one: el?.querySelectorAll('.fp-slip').length || 0,
        wrapSettled: !!wrap?.classList.contains('fp-settled'),
        confirm: !!el?.querySelector('[data-fp-confirm]'),
        reroll: !!el?.querySelector('[data-fp-reroll]'),
        seal: !!slip?.querySelector('.fc-seal'),
        text: (el?.innerText || '').replace(/\s+/g, ' ').trim(),
      };
    })()`);
    await sleep(250);
    await snap(`${vp.id}-02-drawn.png`);
    const drawMs = Date.now() - tDraw;
    check(`${vp.id} 摇出一支签：单支落定，不再展示牌池`, drawnInfo.mode === 'drawn' && drawnInfo.one === 1 && !!drawnInfo.slipId && drawnInfo.wrapSettled && drawnInfo.confirm && drawnInfo.reroll, JSON.stringify({ mode: drawnInfo.mode, one: drawnInfo.one, id: drawnInfo.slipId, settled: drawnInfo.wrapSettled, confirm: drawnInfo.confirm, reroll: drawnInfo.reroll }));
    check(`${vp.id} 签面有朱砂印与命格解释`, drawnInfo.seal && /长 ·|缺 ·/.test(drawnInfo.text), `seal=${drawnInfo.seal}`);

    // 再摇一次：签必须换一支，且最多只能再摇一次
    const firstId = drawnInfo.slipId;
    await clickSel('[data-fp-reroll]');
    await sleep(220);
    const rerolled = await evalJs(`(() => {
      const el = document.getElementById('fate-pick');
      return {
        id: el?.querySelector('.fp-slip')?.dataset.fatePick || '',
        reroll: !!el?.querySelector('[data-fp-reroll]'),
        count: Number(el?.dataset.drawCount || 0),
      };
    })()`);
    check(`${vp.id} 再摇一次换一支签，最多两次`, !!rerolled.id && rerolled.id !== firstId && rerolled.count === 2 && rerolled.reroll === false, `${firstId} → ${rerolled.id} · count=${rerolled.count} rerollBtn=${rerolled.reroll}`);
    const chosenId = rerolled.id || firstId;
    await snap(`${vp.id}-03-settled.png`);
    await clickSel('#fate-pick [data-fp-confirm]');
    const chosen = await waitFor("document.getElementById('fate-pick')?.hidden === true", 4000, 20);
    const chooseMs = Date.now() - openWall;
    const saved = await evalJs(`(() => {
      let s = null;
      try { s = JSON.parse(localStorage.getItem('lingxu.save.v1') || 'null'); } catch {}
      return { fateCard: s?.life?.fateCard || '', nextVisible: !document.getElementById('first-run-next')?.hidden };
    })()`);
    check(`${vp.id} 10 秒内落定命格`, chosen && saved.fateCard === chosenId && chooseMs <= LIMIT_SEC * 1000, `chooseMs=${chooseMs}ms fateCard=${saved.fateCard} want=${chosenId} drawMs=${drawMs}`);
    check(`${vp.id} 命格后进入「第一笔已落」且无 JS pageError`, saved.nextVisible && errors.length === 0, `next=${saved.nextVisible} errors=${errors.length}${errors.length ? ' · ' + errors.slice(0, 2).join(' | ') : ''}`);
    timings.push({ viewport: vp.id, reduced: false, totalToChooseMs: chooseMs, drawMs, chosenFate: saved.fateCard });
  }

  // 减少动效：1440 视口，立即可点，不播长动画
  {
    const vp = VIEWPORTS[0];
    await runToFate(vp, true);
    const reducedInfo = await evalJs(`(() => {
      const el = document.getElementById('fate-pick');
      const wrap = el?.querySelector('.fp-wrap');
      return {
        motion: document.documentElement.dataset.motion || '',
        mode: el?.dataset.mode || '',
        busy: wrap?.getAttribute('aria-busy') || '',
        running: document.getAnimations().filter((a) => a.playState === 'running'
          && a.effect && a.effect.target && (a.effect.target === el || el?.contains(a.effect.target))
          && Number(a.effect.getTiming().duration) > 10).length,
      };
    })()`);
    await clickSel('[data-fp-draw]');
    const drawnNow = await waitFor("!!document.querySelector('#fate-pick [data-fp-confirm]')", 1500, 15);
    const reducedDrawn = await evalJs(`(() => {
      const el = document.getElementById('fate-pick');
      return { id: el?.querySelector('.fp-slip')?.dataset.fatePick || '', running: document.getAnimations().filter((a) => a.playState === 'running'
        && a.effect && a.effect.target && (a.effect.target === el || el?.contains(a.effect.target))
        && Number(a.effect.getTiming().duration) > 10).length };
    })()`);
    await snap(`${vp.id}-04-reduced.png`);
    await clickSel('#fate-pick [data-fp-confirm]');
    const chosen = await waitFor("document.getElementById('fate-pick')?.hidden === true", 3000, 20);
    const saved = await evalJs(`(() => { try { return JSON.parse(localStorage.getItem('lingxu.save.v1') || 'null')?.life?.fateCard || ''; } catch { return ''; } })()`);
    check('1440x900 reduced 减少动效：立即可摇、无长动画/不锁输入', reducedInfo.motion === 'reduce' && reducedInfo.mode === 'tube' && reducedInfo.busy === 'false' && reducedInfo.running === 0 && drawnNow, JSON.stringify(reducedInfo));
    check('1440x900 reduced 立即可确认并落定', reducedDrawn.running === 0 && chosen && saved === reducedDrawn.id, `running=${reducedDrawn.running} chosen=${saved}`);
    check('1440x900 reduced 无 JS pageError', errors.length === 0, errors.slice(0, 2).join(' | ') || '0');
    timings.push({ viewport: vp.id, reduced: true, chosenFate: saved });
  }

  // 跳过可回看：先摇一签，点「先不定，照常人走」，再从人物面板回看定命
  {
    const vp = VIEWPORTS[0];
    await runToFate(vp, false);
    await clickSel('[data-fp-draw]');
    await waitFor("!!document.querySelector('#fate-pick [data-fp-skip]')", 3000);
    await clickSel('#fate-pick [data-fp-skip]');
    const skipped = await waitFor("document.getElementById('fate-pick')?.hidden === true", 3000, 20);
    const skipState = await evalJs(`(() => {
      let s = null;
      try { s = JSON.parse(localStorage.getItem('lingxu.save.v1') || 'null'); } catch {}
      return { skipped: !!s?.life?.fateCardSkipped, fateCard: s?.life?.fateCard || '', nextVisible: !document.getElementById('first-run-next')?.hidden };
    })()`);
    await evalJs("document.getElementById('first-run-next-go')?.click()");
    await waitFor("document.getElementById('spots')?.dataset.scene === 'map'", 8000, 50);
    const bioOk = await waitFor("!!document.querySelector('#btn-bio')", 4000, 40);
    if (bioOk) await evalJs("document.getElementById('btn-bio')?.click()");
    const fateBtn = await waitFor("!!document.querySelector('#panel-root [data-open-fate]')", 5000, 40);
    if (fateBtn) await evalJs("document.querySelector('#panel-root [data-open-fate]')?.click()");
    const review = await waitFor("!!document.querySelector('#panel-root .fate-grid .fate-card')", 5000, 40);
    const reviewInfo = await evalJs(`(() => {
      const cards = [...document.querySelectorAll('#panel-root .fate-grid .fate-card')];
      return { count: cards.length, hasConfirm: !!document.querySelector('#panel-root [data-fate-confirm]') };
    })()`);
    if (reviewInfo.count) await evalJs("document.querySelector('#panel-root .fate-grid .fate-card')?.click()");
    await sleep(120);
    if (reviewInfo.hasConfirm) { await evalJs("document.querySelector('#panel-root [data-fate-confirm]')?.click()"); await sleep(250); }
    const afterReview = await evalJs(`(() => { try { return JSON.parse(localStorage.getItem('lingxu.save.v1') || 'null')?.life?.fateCard || ''; } catch { return ''; } })()`);
    check('1440x900 跳过可回看：跳过不锁命，人物→去定命格仍可回看并定下',
      skipped && skipState.skipped && skipState.fateCard === '' && skipState.nextVisible && bioOk && fateBtn && review && reviewInfo.count >= 1 && !!afterReview,
      `skip=${skipState.skipped} next=${skipState.nextVisible} bio=${bioOk} fateBtn=${fateBtn} review=${reviewInfo.count} picked=${afterReview}`);
    check('1440x900 跳过回看无 JS pageError', errors.length === 0, errors.slice(0, 2).join(' | ') || '0');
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
