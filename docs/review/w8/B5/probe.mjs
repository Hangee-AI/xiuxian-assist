#!/usr/bin/env node
/* W8-B5 标题页「1.0 正式版」公告条验收探针（无头 Chrome CDP）
 * 用法：node docs/review/w8/B5/probe.mjs --out docs/review/w8/B5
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
const OUT = path.resolve(root, argValue('--out', 'docs/review/w8/B5'));
const BROWSER = process.env.LX_BROWSER || '/opt/google/chrome/chrome';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp',
  '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.mp4': 'video/mp4', '.txt': 'text/plain' };

let pass = 0; let fail = 0; const results = [];
const check = (name, ok, note = '') => {
  if (ok) pass += 1; else fail += 1;
  results.push({ name, ok: !!ok, note });
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${note ? ` · ${note}` : ''}`);
};

class Cdp {
  static async launch({ width, height, mobile = false }) {
    const cdpPort = 9400 + Math.floor(Math.random() * 1500);
    const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lx-w8b5-'));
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
      await sleep(100);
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
const summary = { viewports: {} };

for (const vp of [{ w: 1440, h: 900, mobile: false, tag: '1440' }, { w: 390, h: 844, mobile: true, tag: '390' }]) {
  const c = await Cdp.launch({ width: vp.w, height: vp.h, mobile: vp.mobile });
  try {
    await c.send('Page.addScriptToEvaluateOnNewDocument', {
      source: `(() => { try {
        localStorage.setItem('lingxu.hint.yujian.v1', '1');
        localStorage.setItem('lingxu.legal.v1', JSON.stringify({ healthSeen: 1, ageSeen: 1 }));
      } catch {} })();`,
    });
    await c.goto(`${BASE}/`);
    const ready = await c.waitFor(`!!document.getElementById('menu-new') && !!document.getElementById('title-notice')`, 20000);
    await sleep(1600);
    const info = await c.json(`(() => {
      const bar = document.getElementById('title-notice');
      const r = bar?.getBoundingClientRect();
      const btn = document.getElementById('menu-new');
      const br = btn?.getBoundingClientRect();
      const hit = br ? document.elementFromPoint(br.left + br.width / 2, br.top + br.height / 2) : null;
      return {
        ready: !!bar,
        visible: !!bar && !bar.hidden && r.width > 0 && r.height > 0,
        text: bar?.textContent.replace(/\\s+/g, ' ').trim() || '',
        tag: bar?.querySelector('.tn-tag')?.textContent.trim() || '',
        tagline: bar?.querySelector('.tn-text')?.textContent.trim() || '',
        links: [...bar?.querySelectorAll('.tn-link') || []].map(b => b.textContent.trim()),
        noticeRect: r ? { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } : null,
        newBtnVisible: !!btn && br.width > 0 && br.height > 0,
        newBtnHitOk: !!hit && (hit === btn || btn.contains(hit)),
        scrollW: document.documentElement.scrollWidth,
        innerW: innerWidth,
      };
    })()`);
    const shot = path.join(OUT, `title-notice-${vp.tag}.png`);
    const bytes = await c.screenshot(shot);
    check(`${vp.tag} 标题页公告条可见`, ready && info.visible, info.tag);
    check(`${vp.tag} 公告文案=1.0 正式版 · 新结局/CG/音乐`, info.tag === '1.0 正式版' && /新结局 \/ CG \/ 音乐/.test(info.tagline), `${info.tag} | ${info.tagline}`);
    check(`${vp.tag} 制作名单/更新说明入口`, info.links.includes('制作名单') && info.links.includes('更新说明'), info.links.join('/'));
    check(`${vp.tag} 不挡首卡（新开一世可点）`, info.newBtnVisible && info.newBtnHitOk, `hitOk=${info.newBtnHitOk}`);
    check(`${vp.tag} 无横向溢出`, info.scrollW <= info.innerW, `${info.scrollW}/${info.innerW}`);
    check(`${vp.tag} 截图落盘`, bytes > 10000, `${bytes} B`);
    await c.eval(`document.getElementById('notice-notes')?.click()`);
    await sleep(300);
    const notes = await c.json(`(() => {
      const n = document.getElementById('title-notes');
      return { visible: !!n && !n.hidden, text: n?.textContent.replace(/\\s+/g, ' ').trim() || '', scrollW: document.documentElement.scrollWidth, innerW: innerWidth };
    })()`);
    check(`${vp.tag} 更新说明可展开且含 R-19-01 口径`, notes.visible && /1\.0 正式版/.test(notes.text) && /755/.test(notes.text) && /38\.6/.test(notes.text) && /280 世 12\/12/.test(notes.text), notes.text.slice(0, 60));
    check(`${vp.tag} 更新说明展开后无横向溢出`, notes.scrollW <= notes.innerW, `${notes.scrollW}/${notes.innerW}`);
    await c.eval(`document.getElementById('notes-credits')?.click()`);
    await sleep(500);
    const panel = await c.json(`(() => ({ title: document.querySelector('#panel-root .panel-title')?.textContent.trim() || '', open: !!document.querySelector('#panel-root .panel') }))()`);
    check(`${vp.tag} 制作名单入口可打开面板`, panel.open && /制作名单/.test(panel.title), panel.title);
    await c.eval(`document.querySelector('#panel-root [data-close]')?.click()`);
    await sleep(300);
    await c.eval(`document.getElementById('notice-close')?.click()`);
    await sleep(200);
    const hiddenNow = await c.eval(`document.getElementById('title-notice')?.hidden === true`);
    await c.send('Page.reload');
    await c.waitFor(`document.readyState === 'complete'`, 15000);
    await sleep(800);
    const hiddenAfter = await c.eval(`document.getElementById('title-notice')?.hidden === true`);
    check(`${vp.tag} 可关闭且刷新保持关闭`, hiddenNow === true && hiddenAfter === true, `now=${hiddenNow} after=${hiddenAfter}`);
    const errs = c.httpErrors.filter((u) => !/favicon/.test(u));
    check(`${vp.tag} JS pageError = 0`, c.pageErrors.length === 0, c.pageErrors.join(' | '));
    check(`${vp.tag} HTTP 4xx/5xx = 0`, errs.length === 0, errs.slice(0, 3).join(' | '));
    summary.viewports[vp.tag] = { info, notes, panel, shot, bytes, hiddenNow, hiddenAfter, pageErrors: c.pageErrors, httpErrors: errs };
  } finally { await c.close(); }
}
server.close();
summary.pass = pass; summary.fail = fail; summary.results = results;
fs.writeFileSync(path.join(OUT, 'probe.json'), JSON.stringify(summary, null, 2));
console.log(`\n===== ${pass} PASS / ${fail} FAIL =====`);
process.exit(fail ? 1 : 0);
