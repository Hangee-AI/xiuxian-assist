#!/usr/bin/env node
/* W8-A5 · 1.0 QA 回归矩阵浏览器探针（三视口 + 触屏）
 * 覆盖：标题页 / 首卡入口 / 过场 / 音乐音效 / 图鉴 / 成就 / 后山五景 / 云游 / 风回原 / 剑狱 / 触屏 / 404 / 溢出
 * 用法：node docs/review/w8/qa/qa-probe.mjs --out docs/review/w8/qa
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../../../..');
const argv = process.argv.slice(2);
const argValue = (flag, def = '') => { const i = argv.indexOf(flag); return i >= 0 ? argv[i + 1] : def; };
const DIST = path.join(root, 'dist');
const OUT = path.resolve(root, argValue('--out', 'docs/review/w8/qa'));
const BROWSER = process.env.LX_BROWSER || '/opt/google/chrome/chrome';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp',
  '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.mp4': 'video/mp4', '.txt': 'text/plain' };

const results = [];
let pass = 0; let fail = 0;
const check = (name, ok, note = '') => {
  if (ok) pass += 1; else fail += 1;
  results.push({ name, ok: !!ok, note: String(note || '') });
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${note ? ` · ${note}` : ''}`);
};

class Cdp {
  static async launch({ width, height, mobile = false }) {
    const cdpPort = 9100 + Math.floor(Math.random() * 600);
    const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lx-w8qa-'));
    const chrome = spawn(BROWSER, [
      '--headless=new', '--disable-gpu', '--enable-unsafe-swiftshader', '--hide-scrollbars',
      '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-sync',
      '--disable-background-networking', '--no-service-autorun', '--disable-default-apps',
      '--disable-dev-shm-usage', '--no-sandbox', '--mute-audio', '--autoplay-policy=no-user-gesture-required',
      `--user-data-dir=${userDir}`, `--remote-debugging-port=${cdpPort}`,
      `--window-size=${width},${height}`, 'about:blank',
    ], { stdio: 'ignore' });
    let targetWs = null;
    for (let i = 0; i < 120; i++) {
      try {
        const list = await (await fetch(`http://127.0.0.1:${cdpPort}/json/list`)).json();
        const page = list.find((t) => t.type === 'page');
        if (page?.webSocketDebuggerUrl) { targetWs = page.webSocketDebuggerUrl; break; }
      } catch {}
      await sleep(100);
    }
    if (!targetWs) throw new Error('Chrome CDP 未就绪');
    const ws = new WebSocket(targetWs);
    await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
    const ctx = new Cdp(ws, chrome, userDir);
    ctx.httpErrors = []; ctx.pageErrors = [];
    ws.onmessage = (ev) => {
      const m = JSON.parse(ev.data);
      if (m.id && ctx.pending.has(m.id)) { ctx.pending.get(m.id)(m.result); ctx.pending.delete(m.id); return; }
      if (m.method === 'Runtime.exceptionThrown') ctx.pageErrors.push(m.params.exceptionDetails?.exception?.description || m.params.exceptionDetails?.text || 'exception');
      else if (m.method === 'Network.responseReceived' && m.params.response.status >= 400) ctx.httpErrors.push(`${m.params.response.status} ${m.params.response.url}`);
    };
    await ctx.send('Page.enable'); await ctx.send('Runtime.enable'); await ctx.send('Network.enable');
    await ctx.send('Network.setCacheDisabled', { cacheDisabled: true });
    await ctx.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
    if (mobile) await ctx.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
    return ctx;
  }
  constructor(ws, chrome, userDir) { this.ws = ws; this.chrome = chrome; this.userDir = userDir; this.id = 0; this.pending = new Map(); }
  send(method, params = {}, timeout = 30000) {
    return new Promise((resolve) => {
      const n = ++this.id;
      const timer = setTimeout(() => { this.pending.delete(n); resolve(undefined); }, timeout);
      this.pending.set(n, (v) => { clearTimeout(timer); resolve(v); });
      this.ws.send(JSON.stringify({ id: n, method, params }));
    });
  }
  async eval(expression) {
    const r = await this.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }, 20000);
    return r?.result?.value;
  }
  async json(expression) {
    const v = await this.eval(`JSON.stringify(${expression})`);
    try { return JSON.parse(v || 'null'); } catch { return null; }
  }
  async goto(url) { await this.send('Page.navigate', { url }); }
  async waitFor(expr, timeout = 20000) {
    const end = Date.now() + timeout;
    while (Date.now() < end) {
      try { if (await this.eval(`!!(${expr})`)) return true; } catch {}
      await sleep(150);
    }
    return false;
  }
  async tap(x, y) {
    await this.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    await sleep(60);
    await this.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }
  async click(x, y) {
    await this.send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
    await this.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
  }
  async close() {
    try { this.ws.close(); } catch {}
    try { this.chrome.kill('SIGKILL'); } catch {}
    try { fs.rmSync(this.userDir, { recursive: true, force: true }); } catch {}
  }
}

const server = http.createServer((req, res) => {
  let rel = decodeURIComponent((req.url || '/').split('?')[0]);
  if (rel === '/' || rel.endsWith('/')) rel += 'index.html';
  const abs = path.resolve(DIST, '.' + rel);
  if (abs !== DIST && !abs.startsWith(DIST + path.sep)) return res.writeHead(403).end();
  fs.stat(abs, (err, st) => {
    if (err || !st.isFile()) return res.writeHead(404).end();
    res.writeHead(200, { 'content-type': MIME[path.extname(abs).toLowerCase()] || 'application/octet-stream', 'content-length': st.size, 'cache-control': 'no-store' });
    fs.createReadStream(abs).pipe(res);
  });
});
const port = await new Promise((r) => server.listen(0, '127.0.0.1', () => r(server.address().port)));
const BASE = `http://127.0.0.1:${port}`;
fs.mkdirSync(OUT, { recursive: true });

const viewports = [
  { w: 1920, h: 1080, mobile: false, tag: '1920x1080' },
  { w: 1440, h: 900, mobile: false, tag: '1440x900' },
  { w: 390, h: 844, mobile: true, tag: '390x844' },
];
const summary = { viewports: {}, files: {} };

/* 静态素材存在性（高光 CG / 音乐 / 音效） */
for (const f of [
  'assets/endings/ending-ascend-v1.webp', 'assets/endings/ending-fall-v1.webp',
  'assets/voice/bgm/theme-title-01.ogg', 'assets/voice/bgm/bgm-main-01.ogg',
  'assets/voice/bgm/bgm-gate-01.ogg', 'assets/voice/bgm/bgm-backhill-01.ogg',
  'assets/voice/bgm/bgm-tribulation-01.ogg', 'assets/voice/sfx/sfx-ending-bell.ogg',
  'assets/voice/sfx/sfx-btn-click.ogg',
]) {
  const ok = fs.existsSync(path.join(DIST, f)) && fs.statSync(path.join(DIST, f)).size > 1000;
  summary.files[f] = ok;
  check(`静态素材存在 · ${f}`, ok);
}

for (const vp of viewports) {
  const c = await Cdp.launch({ width: vp.w, height: vp.h, mobile: vp.mobile });
  const tag = vp.tag;
  const vpOut = { pages: {}, errors: [] };
  const resetErrs = () => { c.httpErrors.length = 0; c.pageErrors.length = 0; };
  try {
    await c.send('Page.addScriptToEvaluateOnNewDocument', { source: `try { localStorage.setItem('lingxu.hint.yujian.v1','1'); localStorage.setItem('lingxu.legal.v1', JSON.stringify({ healthSeen: 1, ageSeen: 1 })); } catch {}` });

    /* 1) 标题页：版本 / 公告 / 触屏 / 音乐音效 API */
    resetErrs();
    await c.goto(`${BASE}/`);
    await c.waitFor(`!!document.getElementById('menu-new') && !!document.getElementById('title-version')`, 25000);
    await sleep(900);
    const title = await c.json(`(() => {
      const ver = document.getElementById('title-version')?.textContent.trim() || '';
      const notice = document.getElementById('title-notice');
      const audible = !!(window.__lxAudioDebug && window.__lingxuTitleTheme);
      let sfxOk = false, themeState = null;
      try { window.__lxAudioDebug?.sfx?.('click'); sfxOk = true; } catch {}
      try { themeState = window.__lingxuTitleTheme?.state?.() || null; } catch {}
      const target = document.getElementById('menu-credits');
      const r = target?.getBoundingClientRect();
      return { ver, noticeVisible: !!notice && !notice.hidden, audible, sfxOk, themeState,
        scrollW: document.documentElement.scrollWidth, innerW: innerWidth,
        tapRect: r ? { x: r.left + r.width / 2, y: r.top + r.height / 2, h: r.height } : null };
    })()`);
    vpOut.pages.title = title;
    check(`${tag} 标题页页脚 v1.0.0`, / v1\.0\.0 · /.test(` ${title.ver} `), title.ver);
    check(`${tag} 无横向溢出（标题页）`, title.scrollW <= title.innerW, `${title.scrollW}/${title.innerW}`);
    check(`${tag} 音乐/音效 API 可用（主题曲 + 音效）`, title.audible && title.sfxOk, `audible=${title.audible} sfx=${title.sfxOk} theme=${JSON.stringify(title.themeState)}`);
    check(`${tag} 标题页无 JS pageError`, c.pageErrors.length === 0, c.pageErrors.join(' | '));
    check(`${tag} 标题页 404=0`, c.httpErrors.length === 0, c.httpErrors.slice(0, 2).join(' | '));

    /* 触屏：390 视口用 touch 点开「制作名单」 */
    if (vp.mobile && title.tapRect) {
      if (vp.mobile) await c.tap(title.tapRect.x, title.tapRect.y); else await c.click(title.tapRect.x, title.tapRect.y);
      const opened = await c.waitFor(`!!document.querySelector('#panel-root .credits')`, 8000);
      check(`${tag} 触屏可点开面板（制作名单）`, opened, `targetH=${Math.round(title.tapRect.h)}`);
      await c.eval(`document.querySelector('#panel-root [data-close]')?.click()`);
      await sleep(250);
    }

    /* 2) 主游戏：首屏 / 过场 / 图鉴 / 成就 / 404 */
    resetErrs();
    await c.goto(`${BASE}/scenes.html?scene=map`);
    const sceneReady = await c.waitFor(`!!window.__scene && !!document.getElementById('lx-boot')?.classList.contains('done')`, 45000);
    await sleep(400);
    const sceneInfo = await c.json(`(() => ({
      ready: !!window.__scene,
      spots: document.querySelectorAll('.spot').length,
      scrollW: document.documentElement.scrollWidth, innerW: innerWidth,
    }))()`);
    check(`${tag} 主游戏首屏可操作`, sceneReady && sceneInfo.ready, `spots=${sceneInfo.spots}`);
    check(`${tag} 无横向溢出（主游戏）`, sceneInfo.scrollW <= sceneInfo.innerW, `${sceneInfo.scrollW}/${sceneInfo.innerW}`);
    // 图鉴
    await c.eval(`window.__scene.open('codex')`);
    const codexOk = await c.waitFor(`/图鉴|百册/.test(document.querySelector('#panel-root .panel-title')?.textContent || '')`, 8000);
    const codexText = await c.eval(`document.querySelector('#panel-root .panel-title')?.textContent || ''`);
    check(`${tag} 图鉴面板可开`, codexOk, codexText.slice(0, 30));
    await c.eval(`window.__scene.close()`); await sleep(250);
    // 成就
    await c.eval(`window.__scene.open('achievements')`);
    const achOk = await c.waitFor(`/成就/.test(document.querySelector('#panel-root .panel-title')?.textContent || '')`, 8000);
    const achText = await c.eval(`document.querySelector('#panel-root .panel-title')?.textContent || ''`);
    check(`${tag} 成就面板可开`, achOk, achText.slice(0, 30));
    await c.eval(`window.__scene.close()`); await sleep(250);
    // 过场
    const trBefore = await c.eval(`performance.now()`);
    await c.eval(`window.__scene.go('library', '藏经阁', true)`);
    await sleep(200);
    const trSeen = await c.json(`(() => { const el = document.querySelector('.lx-tr.scene-tr'); return el ? { title: el.querySelector('.lx-tr-title')?.textContent || '', hasImg: !!el.querySelector('.lx-tr-art img') } : null; })()`);
    const trDone = await c.waitFor(`window.__lxSceneTransition && window.__lxSceneTransition.done`, 8000);
    const trState = await c.json(`window.__lxSceneTransition || null`);
    const trMs = trState && trState.endedAt ? Math.round(trState.endedAt - trState.startedAt) : -1;
    check(`${tag} 场景过场出现`, !!trSeen && /藏经阁/.test(trSeen.title) && trSeen.hasImg, JSON.stringify(trSeen));
    check(`${tag} 场景过场收束 ≤1.2s`, trDone && trMs > 0 && trMs <= 1200, `real=${trMs}ms duration=${trState?.duration}`);
    vpOut.pages.scenes = { sceneInfo, codexText, achText, trSeen, trState, trMs };
    check(`${tag} 主游戏无 JS pageError`, c.pageErrors.length === 0, c.pageErrors.join(' | '));
    check(`${tag} 主游戏 404=0`, c.httpErrors.length === 0, c.httpErrors.slice(0, 3).join(' | '));

    /* 3) 后山秘境 */
    resetErrs();
    await c.goto(`${BASE}/shijing.html`);
    const sjReady = await c.waitFor(`!!window.__shijing`, 45000);
    await sleep(600);
    const sj = await c.json(`(() => ({ ready: !!window.__shijing, scene: window.__shijing?.scene?.() || '', canvas: !!document.querySelector('canvas'), scrollW: document.documentElement.scrollWidth, innerW: innerWidth }))()`);
    check(`${tag} 后山秘境页可开（五景）`, sjReady && sj.ready && sj.canvas, `scene=${sj.scene}`);
    check(`${tag} 后山无横向溢出`, sj.scrollW <= sj.innerW, `${sj.scrollW}/${sj.innerW}`);
    check(`${tag} 后山无 JS pageError`, c.pageErrors.length === 0, c.pageErrors.join(' | ').slice(0, 200));
    check(`${tag} 后山 404=0`, c.httpErrors.length === 0, c.httpErrors.slice(0, 3).join(' | '));
    vpOut.pages.shijing = sj;

    /* 4) 云游 */
    resetErrs();
    await c.goto(`${BASE}/yujian.html?lite=1`);
    const yjReady = await c.waitFor(`!!window.__yujian`, 45000);
    await sleep(600);
    const yj = await c.json(`(() => ({ ready: !!window.__yujian, canvas: !!document.querySelector('canvas'), scrollW: document.documentElement.scrollWidth, innerW: innerWidth }))()`);
    check(`${tag} 云游页可开`, yjReady && yj.ready && yj.canvas);
    check(`${tag} 云游无横向溢出`, yj.scrollW <= yj.innerW, `${yj.scrollW}/${yj.innerW}`);
    check(`${tag} 云游无 JS pageError`, c.pageErrors.length === 0, c.pageErrors.join(' | ').slice(0, 200));
    check(`${tag} 云游 404=0`, c.httpErrors.length === 0, c.httpErrors.slice(0, 3).join(' | '));
    vpOut.pages.yujian = yj;

    /* 5) 风回原 2D */
    resetErrs();
    await c.goto(`${BASE}/petal2d.html`);
    const ptReady = await c.waitFor(`!!window.__petal || !!document.querySelector('#game')`, 30000);
    await sleep(800);
    const pt = await c.json(`(() => ({ ready: !!(window.__petal || document.querySelector('#game')), canvas: !!document.querySelector('canvas'), bodyLen: (document.body.textContent || '').length, scrollW: document.documentElement.scrollWidth, innerW: innerWidth }))()`);
    check(`${tag} 风回原页可开`, ptReady && pt.ready && pt.canvas, `bodyLen=${pt.bodyLen}`);
    check(`${tag} 风回原无横向溢出`, pt.scrollW <= pt.innerW, `${pt.scrollW}/${pt.innerW}`);
    check(`${tag} 风回原无 JS pageError`, c.pageErrors.length === 0, c.pageErrors.join(' | ').slice(0, 200));
    check(`${tag} 风回原 404=0`, c.httpErrors.length === 0, c.httpErrors.slice(0, 3).join(' | '));
    vpOut.pages.petal2d = pt;

    /* 6) 剑狱 */
    resetErrs();
    await c.goto(`${BASE}/dungeon.html?test=1`);
    const dnReady = await c.waitFor(`!!document.querySelector('canvas#c') && !!window.__lxTest`, 20000);
    await sleep(800);
    const dn = await c.json(`(() => ({ ready: !!(document.querySelector('canvas#c') && window.__lxTest), canvas: !!document.querySelector('canvas#c'), scrollW: document.documentElement.scrollWidth, innerW: innerWidth }))()`);
    check(`${tag} 剑狱页可开`, dnReady && dn.ready && dn.canvas);
    check(`${tag} 剑狱无横向溢出`, dn.scrollW <= dn.innerW, `${dn.scrollW}/${dn.innerW}`);
    check(`${tag} 剑狱无 JS pageError`, c.pageErrors.length === 0, c.pageErrors.join(' | ').slice(0, 200));
    check(`${tag} 剑狱 404=0`, c.httpErrors.length === 0, c.httpErrors.slice(0, 3).join(' | '));
    vpOut.pages.dungeon = dn;

    vpOut.httpErrorsAll = [...new Set([...c.httpErrors])];
    summary.viewports[tag] = vpOut;
  } catch (e) {
    check(`${tag} 探针异常`, false, String(e && e.stack || e).slice(0, 300));
  } finally { await c.close(); }
}

server.close();
summary.pass = pass; summary.fail = fail; summary.results = results;
fs.writeFileSync(path.join(OUT, 'qa-probe.json'), JSON.stringify(summary, null, 2));
console.log(`\n===== ${pass} PASS / ${fail} FAIL =====`);
process.exit(fail ? 1 : 0);
