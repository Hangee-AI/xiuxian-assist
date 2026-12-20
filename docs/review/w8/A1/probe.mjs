#!/usr/bin/env node
/* W8-A1 版本断言探针：标题页页脚 / 设置 / 说明均显示 v1.0.0，无 JS/HTTP 错误。 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../../../..');
const DIST = path.join(root, 'dist');
const OUT = path.join(root, 'docs/review/w8/A1');
const BROWSER = process.env.LX_BROWSER || '/opt/google/chrome/chrome';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.mp4': 'video/mp4' };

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
const cdpPort = 9800 + Math.floor(Math.random() * 300);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lx-w8a1-'));
const chrome = spawn(BROWSER, ['--headless=new', '--disable-gpu', '--enable-unsafe-swiftshader', '--hide-scrollbars',
  '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-sync', '--disable-background-networking',
  '--no-service-autorun', '--disable-default-apps', '--disable-dev-shm-usage', '--no-sandbox', '--mute-audio',
  `--user-data-dir=${userDir}`, `--remote-debugging-port=${cdpPort}`, '--window-size=1440,900', 'about:blank'], { stdio: 'ignore' });
let targetWs = null;
for (let i = 0; i < 120 && !targetWs; i++) {
  try {
    const list = await (await fetch(`http://127.0.0.1:${cdpPort}/json/list`)).json();
    const page = list.find((t) => t.type === 'page');
    if (page?.webSocketDebuggerUrl) targetWs = page.webSocketDebuggerUrl;
  } catch {}
  if (!targetWs) await sleep(100);
}
const ws = new WebSocket(targetWs);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let id = 0; const pending = new Map(); const pageErrors = []; const httpErrors = [];
ws.onmessage = (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); return; }
  if (m.method === 'Runtime.exceptionThrown') pageErrors.push(m.params.exceptionDetails?.text || 'exception');
  else if (m.method === 'Network.responseReceived' && m.params.response.status >= 400) httpErrors.push(`${m.params.response.status} ${m.params.response.url}`);
};
const send = (method, params = {}) => new Promise((resolve) => {
  const n = ++id; pending.set(n, resolve); ws.send(JSON.stringify({ id: n, method, params }));
});
const ev = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  return r?.result?.value;
};
const json = async (e) => { try { return JSON.parse(await ev(`JSON.stringify(${e})`) || 'null'); } catch { return null; } };
const waitFor = async (expr, timeout = 15000) => {
  const end = Date.now() + timeout;
  while (Date.now() < end) {
    try { if (await ev(`!!(${expr})`)) return true; } catch {}
    await sleep(100);
  }
  return false;
};
await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
await send('Page.addScriptToEvaluateOnNewDocument', { source: `try { localStorage.setItem('lingxu.hint.yujian.v1','1'); localStorage.setItem('lingxu.legal.v1', JSON.stringify({healthSeen:1,ageSeen:1})); localStorage.setItem('lingxu.notice.v1_0_0','hidden'); } catch {}` });
await send('Page.navigate', { url: `http://127.0.0.1:${port}/` });
await waitFor(`!!document.getElementById('title-version')?.textContent.includes('v1.0.0')`, 20000);
await sleep(600);
const footer = await ev(`document.getElementById('title-version')?.textContent.trim()`);
await ev(`document.getElementById('menu-settings')?.click()`);
await waitFor(`!!document.querySelector('#panel-root .set-rows')`, 8000);
const settings = await json(`({ text: document.querySelector('#panel-root')?.textContent.replace(/\\s+/g,' ').trim() || '' })`);
await ev(`document.querySelector('#panel-root [data-close]')?.click()`);
await sleep(250);
await ev(`document.getElementById('menu-about')?.click()`);
await waitFor(`!!document.querySelector('#panel-root .set-rows')`, 8000);
const about = await json(`({ text: document.querySelector('#panel-root')?.textContent.replace(/\\s+/g,' ').trim() || '' })`);
const summary = {
  footer, settingsHasV100: /v1\.0\.0/.test(settings?.text || ''), aboutHasV100: /v1\.0\.0/.test(about?.text || ''),
  pageErrors, httpErrors: httpErrors.filter((u) => !/favicon/.test(u)),
};
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'probe.json'), JSON.stringify(summary, null, 2));
console.log(JSON.stringify(summary, null, 2));
try { ws.close(); } catch {}
try { chrome.kill('SIGKILL'); } catch {}
try { fs.rmSync(userDir, { recursive: true, force: true }); } catch {}
server.close();
process.exit(footer === 'v1.0.0 · 存档只留本机' && summary.settingsHasV100 && summary.aboutHasV100 && pageErrors.length === 0 && summary.httpErrors.length === 0 ? 0 : 1);
