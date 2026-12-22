#!/usr/bin/env node
/* R-27 C-03 可访问性回归：字号三档 × 高对比/减动效 × 8 关键页 × 双视口 + Tab 焦点。
 * 用法：node scripts/qa-a11y.mjs [--out docs/review/rc7-qa/audit/qa-a11y.json] */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { resolveBrowser } from './lib/browser-env.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(root, 'dist');
const argv = process.argv.slice(2);
const argValue = (flag, def = '') => { const i = argv.indexOf(flag); return i >= 0 ? argv[i + 1] : def; };
const OUT = path.resolve(argValue('--out', '') || path.join(root, 'docs/review/rc7-qa/audit/qa-a11y.json'));
const BROWSER = resolveBrowser(argValue('--browser') || '');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const PAGES = ['/', '/scenes.html', '/panorama.html', '/shijing.html', '/yujian.html', '/petal2d.html', '/dungeon.html', '/backhill.html'];
const SETTINGS_PAGES = new Set(['/', '/scenes.html', '/panorama.html']);
const MODES = [
  { id: 'standard', st: { textScale: 'standard', highContrast: false, reduceMotion: false }, fs: 'standard' },
  { id: 'large', st: { textScale: 'large', highContrast: false, reduceMotion: false }, fs: 'large' },
  { id: 'xlarge', st: { textScale: 'xlarge', highContrast: false, reduceMotion: false }, fs: 'xlarge' },
  { id: 'contrast-reduce', st: { textScale: 'standard', highContrast: true, reduceMotion: true }, fs: 'standard', contrast: 'high', motion: 'reduce' },
];
const VPS = [{ id: '1440x900', w: 1440, h: 900, mobile: false }, { id: '390x844', w: 390, h: 844, mobile: true }];
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.glb': 'model/gltf-binary', '.ply': 'application/octet-stream', '.spz': 'application/octet-stream', '.bin': 'application/octet-stream', '.wasm': 'application/wasm' };
const server = http.createServer((req, res) => {
  const u = new URL(req.url || '/', 'http://x'); let rel = decodeURIComponent(u.pathname); if (rel === '/') rel = '/index.html';
  const abs = path.resolve(DIST, '.' + rel);
  if (abs !== DIST && !abs.startsWith(DIST + path.sep)) return res.writeHead(403).end();
  fs.stat(abs, (e, st) => {
    if (e || !st.isFile()) return res.writeHead(404).end('404');
    res.writeHead(200, { 'content-type': MIME[path.extname(abs).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-store' });
    fs.createReadStream(abs).pipe(res);
  });
});
const port = await new Promise((r) => server.listen(0, '127.0.0.1', () => r(server.address().port)));
const BASE = `http://127.0.0.1:${port}`;
const cdpPort = 9950 + Math.floor(Math.random() * 40);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lx-a11y-'));
const chrome = spawn(BROWSER, ['--headless=new', '--disable-gpu', '--enable-unsafe-swiftshader', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-sync', '--disable-background-networking', '--disable-dev-shm-usage', '--no-sandbox', `--user-data-dir=${userDir}`, `--remote-debugging-port=${cdpPort}`, '--window-size=1440,900', 'about:blank'], { stdio: 'ignore' });

let ws; let id = 0; const pending = new Map(); const results = []; let pass = 0, fail = 0;
const check = (name, ok, detail = '') => { ok = !!ok; if (ok) pass++; else fail++; results.push({ name, ok, detail: String(detail).slice(0, 300) }); if (!ok) console.log(`FAIL ${name} · ${detail}`); };
const send = (method, params = {}, timeout = 30000) => new Promise((resolve) => { const n = ++id; const t = setTimeout(() => { pending.delete(n); resolve(undefined); }, timeout); pending.set(n, (v) => { clearTimeout(t); resolve(v); }); ws.send(JSON.stringify({ id: n, method, params })); });
const evalJs = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); return r?.result?.value; };
try {
  let tw = null;
  for (let i = 0; i < 80; i++) { try { const l = await (await fetch(`http://127.0.0.1:${cdpPort}/json/list`)).json(); const p = l.find((t) => t.type === 'page'); if (p?.webSocketDebuggerUrl) { tw = p.webSocketDebuggerUrl; break; } } catch { /* wait */ } await sleep(150); }
  ws = new WebSocket(tw); await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  ws.onmessage = (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); } };
  await send('Page.enable'); await send('Runtime.enable');
  await send('Page.navigate', { url: BASE + '/index.html' }); await sleep(1600);
  for (const vp of VPS) {
    await send('Emulation.setDeviceMetricsOverride', { width: vp.w, height: vp.h, deviceScaleFactor: 1, mobile: vp.mobile });
    for (const mode of MODES) {
      await evalJs(`localStorage.setItem('lingxu.settings.v1', ${JSON.stringify(JSON.stringify(mode.st))})`);
      for (const pg of PAGES) {
        await send('Page.navigate', { url: BASE + pg }); await sleep(pg === '/yujian.html' || pg === '/shijing.html' ? 2200 : 1200);
        const r = await evalJs(`(() => {
          const h = document.documentElement;
          const over = Math.max(0, h.scrollWidth - window.innerWidth);
          return { fs: h.dataset.fs || '', contrast: h.dataset.contrast || '', motion: h.dataset.motion || '', over, w: window.innerWidth };
        })()`);
        const tag = `${vp.id} ${mode.id} ${pg}`;
        if (!r) { check(`${tag} 可读取`, false, 'eval failed'); continue; }
        if (SETTINGS_PAGES.has(pg)) {
          if (mode.fs === 'standard' && mode.id !== 'contrast-reduce') {
            check(`${tag} 默认字号 data-fs 已应用`, r.fs === 'standard', `fs=${r.fs}`);
          } else if (mode.id !== 'contrast-reduce') {
            check(`${tag} 字号 data-fs=${mode.fs}`, r.fs === mode.fs, `fs=${r.fs}`);
          }
          if (mode.contrast) check(`${tag} 高对比 data-contrast=high`, r.contrast === 'high', r.contrast);
          if (mode.motion) check(`${tag} 减动效 data-motion=reduce`, r.motion === 'reduce', r.motion);
        } else {
          check(`${tag} 独立 3D 页不崩（可渲染视口）`, r.w === vp.w, `w=${r.w}`);
        }
        check(`${tag} 无横向溢出`, r.over <= 2, `overflow=${r.over}px`);
        if (mode.id === 'contrast-reduce' && SETTINGS_PAGES.has(pg)) {
          await evalJs('document.body.focus(); document.activeElement && document.activeElement.blur && document.activeElement.blur()');
          await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
          await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
          await sleep(80);
          const f = await evalJs(`(() => { const a = document.activeElement; if (!a || a === document.body) return { ok: false }; const s = getComputedStyle(a); return { ok: true, tag: a.tagName, outline: s.outlineStyle !== 'none' && parseFloat(s.outlineWidth || '0') > 0, id: a.id || a.className || '' }; })()`);
          check(`${tag} Tab 焦点可落且可见`, f && f.ok && f.outline, JSON.stringify(f));
        }
      }
    }
  }
} catch (e) { check('qa-a11y 运行异常', false, e?.message || String(e)); }
finally { try { ws?.close(); } catch {} try { chrome.kill('SIGKILL'); } catch {} try { fs.rmSync(userDir, { recursive: true, force: true }); } catch {} try { server.close(); } catch {} }
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify({ generated_at: new Date().toISOString(), pass, fail, results }, null, 2));
console.log(`qa-a11y: ${pass} PASS / ${fail} FAIL`);
process.exit(fail ? 1 : 0);
