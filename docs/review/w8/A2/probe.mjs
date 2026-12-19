#!/usr/bin/env node
/* W8-A2 制作名单 + AI 声明验收探针（无头 Chrome CDP）
 * 用法：node docs/review/w8/A2/probe.mjs --out docs/review/w8/A2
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
const OUT = path.resolve(root, argValue('--out', 'docs/review/w8/A2'));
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
    const cdpPort = 9600 + Math.floor(Math.random() * 400);
    const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lx-w8a2-'));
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
        localStorage.setItem('lingxu.notice.v1_0_0', 'hidden');
      } catch {} })();`,
    });
    await c.goto(`${BASE}/`);
    await c.waitFor(`!!document.getElementById('menu-credits')`, 20000);
    await sleep(1200);
    await c.eval(`document.getElementById('menu-credits').click()`);
    await c.waitFor(`!!document.querySelector('#panel-root .credits')`, 10000);
    await sleep(400);
    const info = await c.json(`(() => {
      const root = document.querySelector('#panel-root');
      const panel = root.querySelector('.panel');
      const cr = root.querySelector('.credits');
      const text = cr?.textContent.replace(/\\s+/g, ' ').trim() || '';
      const links = [...(cr?.querySelectorAll('a[href]') || [])].map(a => a.getAttribute('href'));
      const pr = panel?.getBoundingClientRect();
      return {
        title: root.querySelector('.panel-title')?.textContent.trim() || '',
        text,
        hasSections: ['制作分工', 'AI 与素材声明', '致谢'].every(s => text.includes(s)),
        hasRoles: ['内容', '程序', '美术', '音频', '测试'].every(s => text.includes(s)),
        hasAI: text.includes('AI 生成 + 人工筛选修整') && text.includes('不调用任何 AI 模型'),
        hasAudio: /程序化音效/.test(text) && /无真人配音/.test(text),
        hasLicense: text.includes('Noto Serif SC') && text.includes('three.js') && text.includes('pixelfx') && text.includes('MIT'),
        hasThanks: /每一个入墟的人/.test(text),
        badWords: /全手绘|零\\s*AI/.test(text),
        links,
        panelVisible: !!panel && pr.width > 0 && pr.height > 0,
        scrollable: panel ? panel.scrollHeight > panel.clientHeight + 2 : false,
        scrollW: document.documentElement.scrollWidth,
        innerW: innerWidth,
      };
    })()`);
    const shotTop = path.join(OUT, `credits-${vp.tag}.png`);
    const bytesTop = await c.screenshot(shotTop);
    await c.eval(`(() => { const p = document.querySelector('#panel-root .panel'); if (p) p.scrollTop = p.scrollHeight; })()`);
    await sleep(250);
    const shotBottom = path.join(OUT, `credits-${vp.tag}-bottom.png`);
    const bytesBottom = await c.screenshot(shotBottom);
    const shotInfo = { top: shotTop, topBytes: bytesTop, bottom: shotBottom, bottomBytes: bytesBottom };
    check(`${vp.tag} 制作名单面板打开`, info.panelVisible && info.title === '制作名单', info.title);
    check(`${vp.tag} 制作分工五类齐全`, info.hasSections && info.hasRoles, `sections=${info.hasSections} roles=${info.hasRoles}`);
    check(`${vp.tag} AI 声明 = AI 生成 + 人工筛选修整`, info.hasAI);
    check(`${vp.tag} 程序化音效与无真人配音`, info.hasAudio);
    check(`${vp.tag} 字体与第三方许可`, info.hasLicense);
    check(`${vp.tag} 致谢`, info.hasThanks);
    check(`${vp.tag} 无「全手绘 / 零 AI」`, info.badWords === false);
    check(`${vp.tag} credits 面板无外链/无 404 链接`, info.links.length === 0, `hrefs=${info.links.length}`);
    check(`${vp.tag} 截图落盘（顶/底）`, bytesTop > 10000 && bytesBottom > 10000, `${bytesTop}/${bytesBottom} B`);
    check(`${vp.tag} 无横向溢出`, info.scrollW <= info.innerW, `${info.scrollW}/${info.innerW}`);
    await c.eval(`document.querySelector('#panel-root [data-close]')?.click()`);
    await sleep(300);
    await c.eval(`document.getElementById('menu-about').click()`);
    await c.waitFor(`!!document.querySelector('#panel-root .set-rows')`, 8000);
    await sleep(300);
    const about = await c.json(`(() => {
      const root = document.querySelector('#panel-root');
      const text = root.textContent.replace(/\\s+/g, ' ').trim();
      return { hasCredits: text.includes('制作名单') && text.includes('AI 生成 + 人工筛选修整'), hasBtn: !!root.querySelector('#about-credits') };
    })()`);
    check(`${vp.tag} 说明面板同步制作名单入口/AI 声明`, about.hasCredits && about.hasBtn, JSON.stringify(about));
    await c.eval(`document.getElementById('about-credits')?.click()`);
    await c.waitFor(`!!document.querySelector('#panel-root .credits')`, 8000);
    const nav = await c.eval(`document.querySelector('#panel-root .panel-title')?.textContent.trim()`);
    check(`${vp.tag} 说明 → 制作名单可跳转`, nav === '制作名单', nav);
    await c.eval(`document.querySelector('#panel-root [data-close]')?.click()`);
    const errs = c.httpErrors.filter((u) => !/favicon/.test(u));
    check(`${vp.tag} JS pageError = 0`, c.pageErrors.length === 0, c.pageErrors.join(' | '));
    check(`${vp.tag} HTTP 4xx/5xx = 0`, errs.length === 0, errs.slice(0, 3).join(' | '));
    summary.viewports[vp.tag] = { info, about, shots: shotInfo, pageErrors: c.pageErrors, httpErrors: errs };
  } finally { await c.close(); }
}
server.close();
summary.pass = pass; summary.fail = fail; summary.results = results;
fs.writeFileSync(path.join(OUT, 'probe.json'), JSON.stringify(summary, null, 2));
console.log(`\n===== ${pass} PASS / ${fail} FAIL =====`);
process.exit(fail ? 1 : 0);
