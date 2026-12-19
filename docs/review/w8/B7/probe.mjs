#!/usr/bin/env node
/* W8-B7 终章致谢卡验收探针（无头 Chrome CDP，无第三方依赖）
 * 用法：node docs/review/w8/B7/probe.mjs --out docs/review/w8/B7
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import * as life from '../../../../src/life.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../../../..');
const argv = process.argv.slice(2);
const argValue = (flag, def = '') => { const i = argv.indexOf(flag); return i >= 0 ? argv[i + 1] : def; };
const DIST = path.join(root, 'dist');
const OUT = path.resolve(root, argValue('--out', 'docs/review/w8/B7'));
const BROWSER = process.env.LX_BROWSER || '/opt/google/chrome/chrome';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp',
  '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.mp4': 'video/mp4' };

function makeDeadSave() {
  const l = life.newLife();
  l.year = 80; l.span = 80; l.gender = '男';
  const s = { saveVersion: 2, merit: 60, done: {}, spirit: { name: '金', grade: '上品', root: '金' }, sword: null, tribulation: null, life: l };
  life.ensure(s);
  return JSON.stringify(s);
}

let pass = 0; let fail = 0;
const results = [];
const check = (name, ok, note = '') => {
  if (ok) pass += 1; else fail += 1;
  results.push({ name, ok: !!ok, note });
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${note ? ` · ${note}` : ''}`);
};

class Cdp {
  static async launch({ width, height, mobile = false }) {
    const cdpPort = 9700 + Math.floor(Math.random() * 1500);
    const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lx-w8b7-'));
    const chrome = spawn(BROWSER, [
      '--headless=new', '--disable-gpu', '--enable-unsafe-swiftshader', '--hide-scrollbars',
      '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-sync',
      '--disable-background-networking', '--no-service-autorun', '--disable-default-apps',
      '--disable-dev-shm-usage', '--no-sandbox', '--mute-audio',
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
  send(method, params = {}, timeout = 20000) {
    return new Promise((resolve) => {
      const n = ++this.id;
      const timer = setTimeout(() => { this.pending.delete(n); resolve(undefined); }, timeout);
      this.pending.set(n, (v) => { clearTimeout(timer); resolve(v); });
      this.ws.send(JSON.stringify({ id: n, method, params }));
    });
  }
  async eval(expression) {
    const r = await this.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }, 12000);
    return r?.result?.value;
  }
  async json(expression) {
    const v = await this.eval(`JSON.stringify(${expression})`);
    try { return JSON.parse(v || 'null'); } catch { return null; }
  }
  async goto(url) { await this.send('Page.navigate', { url }); await this.waitFor(`document.readyState === 'complete'`, 15000); }
  async waitFor(expr, timeout = 12000) {
    const end = Date.now() + timeout;
    while (Date.now() < end) {
      try { if (await this.eval(`!!(${expr})`)) return true; } catch {}
      await sleep(120);
    }
    return false;
  }
  async screenshot(file) {
    const r = await this.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false }, 30000);
    if (r?.data) fs.writeFileSync(file, Buffer.from(r.data, 'base64'));
    return r?.data ? fs.statSync(file).size : 0;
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

const deadSave = makeDeadSave();
const summary = { viewports: {} };
for (const vp of [{ w: 1440, h: 900, mobile: false, tag: '1440' }, { w: 390, h: 844, mobile: true, tag: '390' }]) {
  const c = await Cdp.launch({ width: vp.w, height: vp.h, mobile: vp.mobile });
  try {
    await c.send('Page.addScriptToEvaluateOnNewDocument', {
      source: `(() => { try {
        localStorage.setItem('lingxu.save.v1', ${JSON.stringify(deadSave)});
        localStorage.setItem('lingxu.hint.yujian.v1', '1');
        localStorage.setItem('lingxu.legal.v1', JSON.stringify({ healthSeen: 1, ageSeen: 1 }));
      } catch {} })();`,
    });
    await c.goto(`${BASE}/scenes.html`);
    await c.waitFor(`window.__scene && document.querySelector('#lx-boot')?.hidden !== false || document.readyState === 'complete'`, 20000);
    await c.waitFor(`!!window.__scene`, 20000);
    await sleep(1200);
    await c.eval(`window.__scene.death()`);
    await sleep(400);
    if (await c.eval(`!!document.querySelector('#hq-skip')`)) {
      await c.eval(`document.querySelector('#hq-skip').click()`);
    }
    const shown = await c.waitFor(`document.querySelector('#ending-thanks') && document.querySelector('#panel-root.open')`, 20000);
    await sleep(2500);
    const info = await c.json(`(() => {
      const box = document.querySelector('#ending-thanks');
      const r = box?.getBoundingClientRect();
      box?.scrollIntoView({ block: 'center' });
      return {
        shown: !!box,
        title: box?.querySelector('.et-title')?.textContent.trim() || '',
        tagline: box?.querySelector('.et-tagline')?.textContent.trim() || '',
        creditsEntry: box?.querySelector('.et-credits summary')?.textContent.trim() || '',
        skip: box?.querySelector('#thanks-skip')?.textContent.trim() || '',
        boxHeight: Math.round(r?.height || 0),
        scrollW: document.documentElement.scrollWidth,
        innerW: innerWidth,
        pageError: null,
      };
    })()`);
    await sleep(300);
    const shot = path.join(OUT, `ending-thanks-${vp.tag}.png`);
    const bytes = await c.screenshot(shot);
    const before = info;
    await c.eval(`document.getElementById('thanks-skip')?.click()`);
    await sleep(200);
    const afterSkip = await c.json(`({ hidden: document.getElementById('ending-thanks')?.hidden === true, skip: document.getElementById('thanks-skip')?.textContent.trim(), reborn: !!document.getElementById('reborn') })`);
    const errs = c.httpErrors.filter((u) => !/favicon/.test(u));
    check(`${vp.tag} 致谢段出现在大限结算页`, shown && before.shown, `title=${before.title}`);
    check(`${vp.tag} 标题/宣传语/制作名单入口/跳过齐全`,
      before.title === '谢谢你玩到这里' && /讲给朋友听/.test(before.tagline) && /制作名单/.test(before.creditsEntry) && /跳过/.test(before.skip));
    check(`${vp.tag} 无横向溢出`, before.scrollW <= before.innerW, `${before.scrollW}/${before.innerW}`);
    check(`${vp.tag} 截图已落盘`, bytes > 10000, `${bytes} B`);
    check(`${vp.tag} 可跳过且不挡重入轮回`, afterSkip?.hidden === true && afterSkip?.reborn === true, JSON.stringify(afterSkip));
    check(`${vp.tag} JS pageError = 0`, c.pageErrors.length === 0, c.pageErrors.join(' | '));
    check(`${vp.tag} 关键路径 HTTP 4xx/5xx = 0`, errs.length === 0, errs.slice(0, 3).join(' | '));
    summary.viewports[vp.tag] = { info: before, afterSkip, shot, bytes, pageErrors: c.pageErrors, httpErrors: errs };
  } finally { await c.close(); }
}
server.close();
summary.pass = pass; summary.fail = fail; summary.results = results;
fs.writeFileSync(path.join(OUT, 'probe.json'), JSON.stringify(summary, null, 2));
console.log(`\n===== ${pass} PASS / ${fail} FAIL =====`);
process.exit(fail ? 1 : 0);
