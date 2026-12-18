#!/usr/bin/env node
/* W7-D3 · 丹道/制符手感验收（真实无头 Chrome CDP，1440×900 / 1920×1080 / 390×844）
 * 用法（先有 bundle：项目正式路径是 npm run build 后的 dist/scenes.js；本卡证据用 esbuild 0.28.2
 *       按 scripts/_scenes-only.mjs 同参数把 src/scenes.js 打包到 /tmp/lx-build/scenes.js）：
 *   node docs/review/w7/D3/tools/feeltest.mjs --bundle dist/scenes.js \
 *        --shots docs/review/w7/D3 --json docs/review/w7/D3/feel-measure-1920.json --width 1920 --height 1080
 *
 * 覆盖：炼丹投料/火候条按住松手/开炉/成丹成功、差一点失败、手感失误原地重试不扣料不扣年；
 *       制符投料/一笔画按住轨迹/落笔/成符成功、短松失误差一点重试；全程计时、点击次数、无 JS error。
 * 仅测试脚手架：会直接改内存里的 state（补料/忽略命格引导）并覆写 Math.random 固定成/败；
 * 不改任何游戏文件、不写 localStorage 之外的状态。
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';

const ROOT = '/workspace';
const argv = process.argv.slice(2);
const argVal = (flag, def = '') => { const i = argv.indexOf(flag); return i >= 0 ? argv[i + 1] : def; };
const DIST_JS = argVal('--bundle', '') || (fs.existsSync(path.join(ROOT, 'dist/scenes.js')) ? path.join(ROOT, 'dist/scenes.js') : '/tmp/lx-build/scenes.js');
const SHOTS = argVal('--shots', '');
const JSON_OUT = argVal('--json', '');
const WIDTH = Number(argVal('--width', '1440'));
const HEIGHT = Number(argVal('--height', '900'));
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const MIME = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.mjs':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.json':'application/json', '.png':'image/png', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.webp':'image/webp', '.svg':'image/svg+xml', '.woff2':'font/woff2', '.woff':'font/woff', '.ttf':'font/ttf', '.mp3':'audio/mpeg', '.ogg':'audio/ogg' };
const server = http.createServer((req, res) => {
  const parsed = new URL(req.url || '/', 'http://127.0.0.1');
  let rel = decodeURIComponent(parsed.pathname);
  if (rel === '/') rel = '/scenes.html';
  if (rel === '/scenes.js' || rel === '/scenes.js/') {
    const st0 = fs.statSync(DIST_JS);
    res.writeHead(200, { 'content-type':'text/javascript; charset=utf-8','content-length':st0.size,'cache-control':'no-store' });
    return fs.createReadStream(DIST_JS).pipe(res);
  }
  const abs = path.resolve(ROOT, '.' + rel);
  if (!abs.startsWith(ROOT + path.sep) && abs !== ROOT) return res.writeHead(403).end();
  fs.stat(abs, (err, st) => {
    if (err || !st.isFile()) return res.writeHead(404).end('404');
    res.writeHead(200, { 'content-type': MIME[path.extname(abs).toLowerCase()] || 'application/octet-stream', 'content-length': st.size, 'cache-control': 'no-store' });
    fs.createReadStream(abs).pipe(res);
  });
});
const port = await new Promise((r) => server.listen(0, '127.0.0.1', () => r(server.address().port)));
const BASE = `http://127.0.0.1:${port}`;
const cdpPort = 9900 + Math.floor(Math.random() * 80);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'feeltest-'));
const chrome = spawn('/opt/google/chrome/chrome', [
  '--headless=new', '--disable-gpu', '--enable-unsafe-swiftshader', '--hide-scrollbars',
  '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-sync',
  '--disable-background-networking', '--disable-dev-shm-usage', '--no-sandbox',
  '--autoplay-policy=no-user-gesture-required',
  `--user-data-dir=${userDir}`, `--remote-debugging-port=${cdpPort}`,
  `--window-size=${WIDTH},${HEIGHT}`, 'about:blank',
], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let ws;
let seqId = 0;
const pending = new Map();
const send = (method, params = {}, timeout = 20000) => new Promise((resolve) => {
  const n = ++seqId;
  const timer = setTimeout(() => { pending.delete(n); resolve(undefined); }, timeout);
  pending.set(n, (v) => { clearTimeout(timer); resolve(v); });
  ws.send(JSON.stringify({ id: n, method, params }));
});

let clk = 0;
function check(name, cond, detail = '') {
  const ok = !!cond;
  if (ok) clk += 1; else clk += 0;
  results.push({ name, ok, detail: String(detail || '') });
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ` · ${detail}` : ''}`);
  if (!ok) failN += 1;
  return ok;
}
let failN = 0;
const results = [];
const sleepFn = sleep;

try {
  let targetWs = null;
  for (let i = 0; i < 120; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${cdpPort}/json/list`)).json();
      const page = list.find((t) => t.type === 'page');
      if (page?.webSocketDebuggerUrl) { targetWs = page.webSocketDebuggerUrl; break; }
    } catch { /* wait */ }
    await sleep(120);
  }
  if (!targetWs) throw new Error('Chrome CDP 未就绪');
  ws = new WebSocket(targetWs);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });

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
  await send('Storage.clearDataForOrigin', { origin: BASE, storageTypes: 'all' });
  await send('Emulation.setDeviceMetricsOverride', { width: WIDTH, height: HEIGHT, deviceScaleFactor: 1, mobile: false });

  const evalJs = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r?.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text || 'evaluate failed');
    return r?.result?.value;
  };
  const waitFor = async (expr, timeout = 20000, step = 25) => {
    const t0 = Date.now();
    while (Date.now() - t0 < timeout) {
      try { if (await evalJs(expr)) return true; } catch { /* navigating */ }
      await sleep(step);
    }
    return false;
  };
  const rectOf = async (sel) => {
    await evalJs(`(() => { const el = document.querySelector(${JSON.stringify(sel)}); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'center', inline: 'center' }); return true; })()`);
    await sleep(40);
    return evalJs(`(() => {
      const el = document.querySelector(${JSON.stringify(sel)});
      if (!el) return null;
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height,
        vis: r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && !el.disabled };
    })()`);
  };
  const mouse = (type, x, y, extra = {}) => send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: type === 'mouseMoved' ? 0 : 1, ...extra });
  const click = async (sel) => {
    const rc = await rectOf(sel);
    if (!rc || !rc.vis) throw new Error('not visible/clickable: ' + sel + ' ' + JSON.stringify(rc));
    await mouse('mouseMoved', rc.x, rc.y, { button: 'none' });
    await mouse('mousePressed', rc.x, rc.y);
    await mouse('mouseReleased', rc.x, rc.y);
    return rc;
  };
  const snap = async (file) => {
    if (!SHOTS) return;
    const shot = await send('Page.captureScreenshot', { format: 'png' }, 60000);
    if (shot?.data) fs.writeFileSync(path.join(SHOTS, file), Buffer.from(shot.data, 'base64'));
  };
  const setRng = async (val) => evalJs(`(() => { if (!window.__origRand) window.__origRand = Math.random; Math.random = () => ${Number(val)}; return true; })()`);
  const resetRng = async () => evalJs(`(() => { if (window.__origRand) Math.random = window.__origRand; return true; })()`);
  const resetData = async () => {
    await evalJs(`(() => {
      const st = window.__scene.state();
      const l = st.life;
      l.bag.herb = 30; l.bag.blood = 10; l.bag.hide = 10; l.bag.bone = 10;
      if (!l.craft) l.craft = { paths: {}, tries: {}, mats: {} };
      if (!l.craft.mats) l.craft.mats = {};
      l.craft.mats.m_fu_huangzhi = 10; l.craft.mats.m_fu_yinzhu = 10;
      st.spirit = { element: 'earth', subElement: 'wood', purity: 60, gradeKey: 'up', gradeHp: 112, traits: [] };
      l.year = 16;
      l.fateCardSkipped = 1;
      l.alchemy = { crafts: 0, byLine: { dan: 0, fu: 0 }, made: {}, failed: {}, tries: {} };
      if (l.items) { l.items.p_liaoshang = 0; l.items.t_hushen = 0; l.items.t_jianyi = 0; }
      const fp = document.getElementById('fate-pick'); if (fp) fp.remove();
      return { year: l.year, herb: l.bag.herb };
    })()`);
  };
  const startTimeline = async () => evalJs(`(() => {
    if (window.__tlTimer) clearInterval(window.__tlTimer);
    window.__tl = []; window.__tlKey = '';
    window.__tlTimer = setInterval(() => {
      const a = window.__scene.alch();
      if (!a) return;
      const key = a.stage + '|' + (a.result ? (a.result.success ? 'ok' : 'bad') : '');
      if (key !== window.__tlKey) {
        window.__tlKey = key;
        window.__tl.push({ t: Math.round(performance.now() * 10) / 10, stage: a.stage,
          result: a.result ? { ok: a.result.success, quality: a.result.quality, nearMiss: a.result.nearMiss,
            chancePct: a.result.chancePct, rollPct: a.result.rollPct, marginPct: a.result.marginPct } : null,
          beats: a.feel && a.feel.beats ? { ...a.feel.beats } : null });
      }
    }, 5);
    return true;
  })()`);
  const stopTimeline = async () => evalJs(`(() => { if (window.__tlTimer) { clearInterval(window.__tlTimer); window.__tlTimer = 0; } return window.__tl || []; })()`);

  const waitStage = async (stage, timeout = 8000) => waitFor(`window.__scene.alch() && window.__scene.alch().stage === ${JSON.stringify(stage)}`, timeout, 15);

  const holdHeatToZone = async () => {
    const rc = await rectOf('#alch-firebar');
    if (!rc || !rc.vis) throw new Error('firebar not visible');
    await mouse('mouseMoved', rc.x, rc.y, { button: 'none' });
    await mouse('mousePressed', rc.x, rc.y);
    const t0 = Date.now();
    let released = false;
    let posAtRelease = 0;
    while (Date.now() - t0 < 5000) {
      const pos = Number(await evalJs(`(() => { const m = document.getElementById('alch-fire-marker'); return m ? parseFloat(m.style.left) || 0 : 0; })()`));
      if (pos >= 63 && pos <= 71) {
        posAtRelease = pos;
        await mouse('mouseReleased', rc.x, rc.y);
        released = true;
        break;
      }
      await sleep(15);
    }
    if (!released) throw new Error('failed to release in green zone');
    return { posAtRelease, holdMs: Date.now() - t0 };
  };

  const traceStroke = async () => {
    const pts = await evalJs(`(() => {
      const svg = document.getElementById('alch-stroke-svg');
      const path = svg.querySelector('.alch-stroke-guide');
      const len = path.getTotalLength();
      const r = svg.getBoundingClientRect();
      const out = [];
      for (let i = 0; i <= 40; i++) {
        const p = path.getPointAtLength(len * i / 40);
        out.push({ x: r.left + (p.x / 420) * r.width, y: r.top + (p.y / 220) * r.height });
      }
      return out;
    })()`);
    if (!pts || pts.length < 2) throw new Error('stroke points failed');
    await mouse('mouseMoved', pts[0].x, pts[0].y, { button: 'none' });
    await mouse('mousePressed', pts[0].x, pts[0].y);
    const t0 = Date.now();
    for (let i = 1; i < pts.length; i++) {
      await mouse('mouseMoved', pts[i].x, pts[i].y, { buttons: 1 });
      await sleep(6);
    }
    const last = pts[pts.length - 1];
    await mouse('mouseMoved', last.x, last.y, { buttons: 1 });
    await mouse('mouseReleased', last.x, last.y);
    return { points: pts.length, drawMs: Date.now() - t0 };
  };

  await send('Page.enable');
  await send('Page.navigate', { url: `${BASE}/scenes.html` });
  const bootOk = await waitFor('!!window.__scene && !!window.__scene.alch', 20000);
  check('页面冷启动 __scene 就绪', bootOk, `errors=${errors.length}`);
  await sleep(300);
  await evalJs(`(() => { if (!window.__gInit) { window.__gInit = true; window.__g = []; document.addEventListener('pointerdown', (e) => { window.__g.push({ t: Math.round(performance.now() * 10) / 10, tag: e.target.tagName, id: e.target.id || '', cls: typeof e.target.className === 'string' ? e.target.className : '' }); }, true); } return true; })()`);

  const runDan = async ({ label, recipeId, heatId, rng, expectSuccess, near }) => {
    errors = [];
    await evalJs(`(() => { window.__scene.open('alchemy', 'dan'); return true; })()`);
    await sleep(120);
    await resetData();
    await evalJs(`(() => { window.__scene.open('alchemy', 'dan'); return true; })()`);
    await sleep(120);
    await evalJs(`(() => { const b = document.querySelector('[data-alch-pick="${recipeId}"]'); return !!b; })()`);
    await startTimeline();
    const tFlow0 = await evalJs('performance.now()');
    const g0 = await evalJs('(window.__g || []).length');
    await click(`[data-alch-pick="${recipeId}"]`);
    await waitFor(`!!document.querySelector('[data-alch-craft="${heatId}"]')`, 5000, 15);
    const tPick = await evalJs('performance.now()');
    await click(`[data-alch-craft="${heatId}"]`);
    const feedOk = await waitFor(`window.__scene.alch().stage === 'feed' && !!document.getElementById('alch-feed-btn')`, 5000, 15);
    check(`${label} · 进入投料段`, feedOk);
    await sleep(120);
    const year0 = await evalJs('window.__scene.state().life.year');
    const herb0 = await evalJs('window.__scene.state().life.bag.herb');
    await click('#alch-feed-btn');
    const tFeedClick = await evalJs('performance.now()');
    const heatOk = await waitStage('heat', 5000);
    check(`${label} · 投料后进入火候段`, heatOk);
    const tHeatReady = await evalJs('performance.now()');
    const hold = await holdHeatToZone();
    const fireOk = await waitStage('fire', 3000);
    check(`${label} · 火候落绿区进入开炉段`, fireOk, `pos=${hold.posAtRelease.toFixed(1)}% hold=${hold.holdMs}ms`);
    const tFireReady = await evalJs('performance.now()');
    await setRng(rng);
    await click('#alch-fire-btn');
    const tFireClick = await evalJs('performance.now()');
    const resOk = await waitStage('result', 5000);
    check(`${label} · 开炉后出结果`, resOk);
    const tResult = await evalJs('performance.now()');
    const dom = await evalJs(`(() => {
      const el = document.querySelector('.alch-result');
      const res = window.__scene.alch().result;
      return { cls: el ? el.className : '', text: el ? el.innerText.replace(/\\s+/g, ' ').trim() : '',
        hasNear: !!document.querySelector('.alch-near'), nearCls: document.querySelector('.alch-near')?.className || '',
        sealText: document.querySelector('.alch-res-seal')?.innerText || '',
        result: res ? { ok: res.success, quality: res.quality, n: res.n, chancePct: res.chancePct, rollPct: res.rollPct, marginPct: res.marginPct, nearMiss: res.nearMiss } : null,
        year: window.__scene.state().life.year, herb: window.__scene.state().life.bag.herb };
    })()`);
    const tl = await stopTimeline();
    const gestures = await evalJs(`(window.__g || []).slice(${g0})`);
    await resetRng();
    check(`${label} · 成败与既有规则一致`, dom.result && dom.result.ok === expectSuccess, JSON.stringify(dom.result));
    if (expectSuccess) {
      check(`${label} · 成丹页有火候手感文案`, /火候 · (正中|正好)/.test(dom.text), dom.text.slice(0, 120));
    } else {
      check(`${label} · 失败页有差一点/差多少表达`, dom.hasNear && /差 \d+(\.\d+)? 分/.test(dom.text), dom.text.slice(0, 160));
      if (near) check(`${label} · 近失标记为「差一点」`, /差一点/.test(dom.text) && dom.cls.includes('near'), dom.cls);
      check(`${label} · 失败仍按既有规则耗年扣料`, dom.year > year0 && dom.herb < herb0, `year ${year0}->${dom.year}, herb ${herb0}->${dom.herb}`);
    }
    const beats = dom.result ? tl.map((x) => `${x.stage}@${Math.round(x.t - tFlow0)}ms`) : [];
    console.log('  timeline:', beats.join(' | '));
    const stagesMs = {
      selectRecipe: Math.round(tPick - tFlow0),
      feedStage: Math.round(tHeatReady - tFeedClick),
      heatStage: Math.round(tFireReady - tHeatReady),
      fireReveal: Math.round(tResult - tFireClick),
      total: Math.round(tResult - tFlow0),
      holdMs: hold.holdMs,
      clicks: gestures.length,
    };
    return { label, rng, expectSuccess, near, tFlow0, tPick, tFeedClick, tHeatReady, tFireReady, tFireClick, tResult, hold, tl, dom, gestures, stagesMs };
  };

  // A. 炼丹成功（三煨，中品成色；rng 恒 0.01）
  const A = await runDan({ label: '丹·成', recipeId: 'r_liaoshang', heatId: 'san', rng: 0.01, expectSuccess: true, near: false });
  await sleep(2100);
  await snap('01-dan-success.png');
  const totalA = A.tResult - A.tFlow0;
  check('丹·成 · 完整流程 ≤10 秒', totalA <= 10000, `${Math.round(totalA)}ms（选方→成丹页）`);
  check('丹·成 · 三煨抬一档成色（下品→中品）', A.dom.result.quality === '中品', `quality=${A.dom.result.quality}`);

  // B. 炼丹失败·差一点（武火，rng=0.90，成算 86%，差 4 分）
  await evalJs(`(() => { window.__scene.close(); return true; })()`);
  await sleep(80);
  const B = await runDan({ label: '丹·差一点', recipeId: 'r_liaoshang', heatId: 'wu', rng: 0.90, expectSuccess: false, near: true });
  await sleep(2100);
  await snap('02-dan-near-miss.png');
  const totalB = B.tResult - B.tFlow0;
  check('丹·差一点 · 完整流程 ≤10 秒', totalB <= 10000, `${Math.round(totalB)}ms`);

  // C. 炼丹小游戏失误可重试、不扣料不扣年
  await evalJs(`(() => { window.__scene.close(); return true; })()`);
  await sleep(80);
  await evalJs(`(() => { window.__scene.open('alchemy', 'dan'); return true; })()`);
  await sleep(100);
  await resetData();
  await evalJs(`(() => { window.__scene.open('alchemy', 'dan'); return true; })()`);
  await sleep(100);
  await click('[data-alch-pick="r_liaoshang"]');
  await waitFor(`!!document.querySelector('[data-alch-craft="wen"]')`, 4000, 15);
  await click('[data-alch-craft="wen"]');
  await waitFor(`window.__scene.alch().stage === 'feed'`, 4000, 15);
  const beforeMiss = await evalJs(`(() => { const l = window.__scene.state().life; return { year: l.year, herb: l.bag.herb }; })()`);
  await click('#alch-feed-btn');
  await waitStage('heat', 4000);
  const fb = await rectOf('#alch-firebar');
  await mouse('mouseMoved', fb.x, fb.y, { button: 'none' });
  await mouse('mousePressed', fb.x, fb.y);
  await sleep(120);
  await mouse('mouseReleased', fb.x, fb.y);
  const missOk = await waitStage('miss', 3000);
  check('丹·手感失误进入「差一点」重试页', missOk);
  await sleep(100);
  const missText = await evalJs(`document.querySelector('.alch-miss-card')?.innerText.replace(/\\s+/g, ' ').trim() || ''`);
  check('丹·手感失误有差一点文案', /差一点/.test(missText), missText.slice(0, 100));
  const afterMiss = await evalJs(`(() => { const l = window.__scene.state().life; return { year: l.year, herb: l.bag.herb }; })()`);
  check('丹·手感失误不扣料不扣年', afterMiss.year === beforeMiss.year && afterMiss.herb === beforeMiss.herb, JSON.stringify({ beforeMiss, afterMiss }));
  await snap('04-dan-miss-retry.png');
  await click('#alch-retry-feel');
  const retryOk = await waitStage('heat', 3000);
  check('丹·手感失误可原地重试', retryOk);

  // D. 制符成功（护身符，武火；一笔画走轨迹）
  await evalJs(`(() => { window.__scene.close(); return true; })()`);
  await sleep(80);
  await evalJs(`(() => { window.__scene.open('fu'); return true; })()`);
  await sleep(120);
  await resetData();
  await evalJs(`(() => { window.__scene.open('fu'); return true; })()`);
  await sleep(120);
  await startTimeline();
  const tFu0 = await evalJs('performance.now()');
  const gFu0 = await evalJs('(window.__g || []).length');
  await click('[data-alch-pick="r_hushen"]');
  await waitFor(`!!document.querySelector('[data-alch-craft="wu"]')`, 4000, 15);
  const tFuPick = await evalJs('performance.now()');
  await click('[data-alch-craft="wu"]');
  const fuFeedOk = await waitFor(`window.__scene.alch().stage === 'feed' && !!document.getElementById('alch-feed-btn')`, 4000, 15);
  check('符·进入投料段', fuFeedOk);
  await sleep(100);
  await click('#alch-feed-btn');
  const tFuFeedClick = await evalJs('performance.now()');
  const strokeOk = await waitStage('stroke', 4000);
  check('符·投料后进入一笔画段', strokeOk);
  const tStrokeReady = await evalJs('performance.now()');
  await sleep(100);
  await snap('03-fu-stroke.png');
  const trace = await traceStroke();
  const fuFireOk = await waitStage('fire', 3000);
  const tFuFireReady = await evalJs('performance.now()');
  check('符·一笔画到底进入落笔段', fuFireOk, `points=${trace.points} draw=${trace.drawMs}ms`);
  const fuFeel = await evalJs(`window.__scene.alch().feel && window.__scene.alch().feel.stroke`);
  check('符·一笔画手感评分生成', !!(fuFeel && fuFeel.hit), JSON.stringify(fuFeel));
  await setRng(0.01);
  await click('#alch-fire-btn');
  const tFuFireClick = await evalJs('performance.now()');
  const fuResOk = await waitStage('result', 5000);
  check('符·落笔后出结果', fuResOk);
  const tFuRes = await evalJs('performance.now()');
  const fuDom = await evalJs(`(() => {
    const el = document.querySelector('.alch-result');
    const res = window.__scene.alch().result;
    return { cls: el ? el.className : '', text: el ? el.innerText.replace(/\\s+/g, ' ').trim() : '',
      result: res ? { ok: res.success, quality: res.quality, n: res.n, chancePct: res.chancePct, rollPct: res.rollPct, marginPct: res.marginPct } : null };
  })()`);
  const fuTl = await stopTimeline();
  const fuGestures = await evalJs(`(window.__g || []).slice(${gFu0})`);
  await resetRng();
  check('符·成符与既有规则一致', fuDom.result && fuDom.result.ok === true, JSON.stringify(fuDom.result));
  check('符·成符页有笔意文案', /笔意 · /.test(fuDom.text), fuDom.text.slice(0, 140));
  check('符·完整流程 ≤10 秒', tFuRes - tFu0 <= 10000, `${Math.round(tFuRes - tFu0)}ms`);
  await sleep(2100);
  await snap('05-fu-success.png');

  // E. 制符一笔画失误（短按松手）可重试、不扣料不扣年
  await evalJs(`(() => { window.__scene.close(); return true; })()`);
  await sleep(80);
  await evalJs(`(() => { window.__scene.open('fu'); return true; })()`);
  await sleep(100);
  await resetData();
  await evalJs(`(() => { window.__scene.open('fu'); return true; })()`);
  await sleep(100);
  await click('[data-alch-pick="r_hushen"]');
  await waitFor(`!!document.querySelector('[data-alch-craft="wu"]')`, 4000, 15);
  await click('[data-alch-craft="wu"]');
  await waitFor(`window.__scene.alch().stage === 'feed'`, 4000, 15);
  const beforeFuMiss = await evalJs(`(() => { const l = window.__scene.state().life; return { year: l.year, herb: l.bag.herb }; })()`);
  await click('#alch-feed-btn');
  await waitStage('stroke', 4000);
  const pts = await evalJs(`(() => {
    const svg = document.getElementById('alch-stroke-svg');
    const path = svg.querySelector('.alch-stroke-guide');
    const len = path.getTotalLength();
    const r = svg.getBoundingClientRect();
    const out = [];
    for (let i = 0; i <= 12; i++) { const p = path.getPointAtLength(len * i / 40); out.push({ x: r.left + (p.x / 420) * r.width, y: r.top + (p.y / 220) * r.height }); }
    return out;
  })()`);
  await mouse('mouseMoved', pts[0].x, pts[0].y, { button: 'none' });
  await mouse('mousePressed', pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) { await mouse('mouseMoved', pts[i].x, pts[i].y, { buttons: 1 }); await sleep(12); }
  await mouse('mouseReleased', pts[pts.length - 1].x, pts[pts.length - 1].y);
  const fuMissOk = await waitStage('miss', 3000);
  check('符·一笔画短松进入差一点重试页', fuMissOk);
  await sleep(100);
  const fuMissText = await evalJs(`document.querySelector('.alch-miss-card')?.innerText.replace(/\\s+/g, ' ').trim() || ''`);
  check('符·一笔画失误有差一点文案', /差一点/.test(fuMissText), fuMissText.slice(0, 120));
  const afterFuMiss = await evalJs(`(() => { const l = window.__scene.state().life; return { year: l.year, herb: l.bag.herb }; })()`);
  check('符·一笔画失误不扣料不扣年', afterFuMiss.year === beforeFuMiss.year && afterFuMiss.herb === beforeFuMiss.herb, JSON.stringify({ beforeFuMiss, afterFuMiss }));
  await snap('06-fu-miss-retry.png');

  // 汇总
  check('全程无 JS error', errors.length === 0, errors.slice(0, 3).join(' | '));
  const fuStagesMs = {
    selectRecipe: Math.round(tFuPick - tFu0),
    feedStage: Math.round(tStrokeReady - tFuFeedClick),
    strokeStage: Math.round(tFuFireReady - tStrokeReady),
    fireReveal: Math.round(tFuRes - tFuFireClick),
    total: Math.round(tFuRes - tFu0),
    drawMs: trace.drawMs,
    clicks: fuGestures.length,
  };
  const summary = { viewport: `${WIDTH}x${HEIGHT}`, pass: clk, fail: failN,
    danSuccess: { stagesMs: A.stagesMs, timeline: A.tl, hold: A.hold, gestures: A.gestures, dom: A.dom.result, text: A.dom.text },
    danNearMiss: { stagesMs: B.stagesMs, timeline: B.tl, hold: B.hold, gestures: B.gestures, dom: B.dom.result, text: B.dom.text },
    fuSuccess: { stagesMs: fuStagesMs, timeline: fuTl, gestures: fuGestures, trace, feel: fuFeel, dom: fuDom.result, text: fuDom.text },
    missRetry: { danMissText: missText, fuMissText } };
  console.log(`\n===== ${clk} PASS / ${failN} FAIL =====`);
  if (JSON_OUT) fs.writeFileSync(JSON_OUT, JSON.stringify(summary, null, 2));
  if (failN) process.exitCode = 1;
} finally {
  try { ws?.close(); } catch { /* ignore */ }
  try { chrome.kill('SIGKILL'); } catch { /* ignore */ }
  try { fs.rmSync(userDir, { recursive: true, force: true }); } catch { /* ignore */ }
  try { server.closeAllConnections?.(); } catch { /* ignore */ }
  try { server.close(); } catch { /* ignore */ }
}
