#!/usr/bin/env node
/**
 * 灵墟 · A-18 性能 / 兼容 / 移动 / 长时审计测量脚本（只读，不修改任何源码）
 * ----------------------------------------------------------------------
 * 依赖：Node >= 22（内置 WebSocket）、本机 Chrome/Edge/Chromium。
 * 用法：
 *   node deliver/A-18/audit-a18.mjs --base https://xiuxian1-a10.pages.dev \
 *        --browser "/path/to/chrome" --out deliver/A-18 --task all
 *
 * 任务：
 *   static   仓库静态表（无 dist/素材时明确标 BLOCKED）
 *   first    首屏：1440x900 / 1920x1080 / 390x844 × 标题/主游戏，冷缓存 2 次 + 热缓存 1 次
 *   bundle   包体：6 个入口页实载流量 + 引用资产清单（去重）
 *   fps      帧率：rAF 采样（1440/1920/390 × 标题/主游戏/后山秘境）
 *   matrix   分辨率/移动：溢出、HUD 重叠、<44px 触控目标、面板溢出 + 截图
 *   network  离线 / 弱网（4G / Fast 3G / Slow 3G）
 *   soak     长时内存：--soak-min 60 --soak-interval 60（默认不随 all 跑）
 *
 * 说明：
 *   - 无头浏览器走 SwiftShader 时 FPS 是保守下限；页面 WebGL renderer 会写进 JSON。
 *   - 本脚本只发 GET 请求，不写任何远端数据；本地只写 --out 下的 results/ 与 shots/。
 *   - 线上页面若更新了 hashed 文件名，脚本按入口 URL 重新发现资源，不硬编码 hash。
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import http from 'node:http';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ------------------------------ 参数 ------------------------------ */
function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) continue;
    const k = a.slice(2);
    const next = argv[i + 1];
    if (next === undefined || next.startsWith('--')) out[k] = true;
    else { out[k] = next; i++; }
  }
  return out;
}
const ARGS = parseArgs(process.argv.slice(2));
const BASE = String(ARGS.base || process.env.QA_BASE || 'https://xiuxian1-a10.pages.dev').replace(/\/+$/, '');
const OUT = path.resolve(ARGS.out || __dirname);
const RESULTS = path.join(OUT, 'results');
const SHOTS = path.join(OUT, 'shots');
const TASK = String(ARGS.task || 'all');
const NO_SHOTS = !!ARGS['no-shots'];
const SOAK_MIN = Number(ARGS['soak-min'] || 60);
const SOAK_INTERVAL = Number(ARGS['soak-interval'] || 60);
const SOAK_ACTION_MS = Number(ARGS['soak-action-ms'] || 3000);
const ONLY_VIEWPORTS = ARGS.viewports ? String(ARGS.viewports).split(',').map((s) => s.trim()) : null;

fs.mkdirSync(RESULTS, { recursive: true });
fs.mkdirSync(SHOTS, { recursive: true });

const VIEWPORTS = [
  { name: '1440x900', width: 1440, height: 900, mobile: false },
  { name: '1920x1080', width: 1920, height: 1080, mobile: false },
  { name: '390x844', width: 390, height: 844, mobile: true },
].filter((v) => !ONLY_VIEWPORTS || ONLY_VIEWPORTS.includes(v.name));
const MATRIX_VIEWPORTS = [
  ...VIEWPORTS,
  { name: '2560x1440', width: 2560, height: 1440, mobile: false },
].filter((v) => !ONLY_VIEWPORTS || ONLY_VIEWPORTS.includes(v.name));

/* ------------------------------ 工具 ------------------------------ */
function findBrowser() {
  if (ARGS.browser && fs.existsSync(ARGS.browser)) return ARGS.browser;
  if (process.env.LX_BROWSER && fs.existsSync(process.env.LX_BROWSER)) return process.env.LX_BROWSER;
  const cands = [];
  if (process.platform === 'win32') {
    cands.push(
      'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
      'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
      path.join(process.env.LOCALAPPDATA || '', 'Google\\Chrome\\Application\\chrome.exe'),
    );
  } else if (process.platform === 'darwin') {
    cands.push(
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
      '/Applications/Chromium.app/Contents/MacOS/Chromium',
    );
  } else {
    cands.push(
      '/opt/google/chrome/chrome',
      '/usr/bin/google-chrome',
      '/usr/bin/google-chrome-stable',
      '/usr/bin/chromium',
      '/usr/bin/chromium-browser',
      '/snap/bin/chromium',
    );
  }
  const hit = cands.find((p) => p && fs.existsSync(p));
  if (!hit) throw new Error('未找到 Chrome/Chromium/Edge，请用 --browser 指定可执行文件路径');
  return hit;
}
function which(cmd) {
  try {
    const r = execFileSync(process.platform === 'win32' ? 'where' : 'which', [cmd], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim().split(/\r?\n/)[0];
    return r || null;
  } catch { return null; }
}
function httpGetJSON(url) {
  return new Promise((resolve, reject) => {
    const u = new URL(url);
    const req = http.get({ hostname: u.hostname, port: u.port, path: u.pathname + u.search, timeout: 3000 }, (res) => {
      let b = '';
      res.on('data', (c) => (b += c));
      res.on('end', () => { try { resolve(JSON.parse(b)); } catch (e) { reject(e); } });
    });
    req.on('timeout', () => req.destroy(new Error('timeout')));
    req.on('error', reject);
  });
}
function median(arr) {
  const a = arr.filter((x) => typeof x === 'number' && Number.isFinite(x)).sort((x, y) => x - y);
  if (!a.length) return null;
  const m = Math.floor(a.length / 2);
  return a.length % 2 ? a[m] : Math.round(((a[m - 1] + a[m]) / 2) * 10) / 10;
}
function csvEscape(v) {
  if (v === null || v === undefined) return '';
  const s = typeof v === 'object' ? JSON.stringify(v) : String(v);
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}
function writeCSV(file, rows, fields) {
  const cols = fields || (rows[0] ? Object.keys(rows[0]) : []);
  const text = [cols.join(','), ...rows.map((r) => cols.map((c) => csvEscape(r[c])).join(','))].join('\n') + '\n';
  fs.writeFileSync(file, text, 'utf8');
}
function writeJSON(file, obj) {
  fs.writeFileSync(file, JSON.stringify(obj, null, 2), 'utf8');
}
function mb(bytes) { return Math.round((bytes || 0) / 1024) / 1024; }

/* ------------------------------ CDP ------------------------------ */
class CDP {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.seq = 0;
    this.pending = new Map();
    this.handlers = new Map();
    this.closed = false;
  }
  async open() {
    await new Promise((res, rej) => {
      this.ws.addEventListener('open', res, { once: true });
      this.ws.addEventListener('error', (e) => rej(new Error('WebSocket error: ' + (e?.message || 'unknown'))), { once: true });
    });
    this.ws.addEventListener('message', (ev) => {
      let m;
      try { m = JSON.parse(ev.data); } catch { return; }
      if (m.id && this.pending.has(m.id)) {
        const { resolve, timer } = this.pending.get(m.id);
        clearTimeout(timer);
        this.pending.delete(m.id);
        resolve(m.result !== undefined ? m.result : m.error);
      } else if (m.method) {
        for (const fn of this.handlers.get(m.method) || []) {
          try { fn(m.params); } catch { /* ignore */ }
        }
      }
    });
    this.ws.addEventListener('close', () => {
      this.closed = true;
      for (const { resolve, timer } of this.pending.values()) {
        clearTimeout(timer);
        resolve(undefined);
      }
      this.pending.clear();
    });
  }
  send(method, params = {}, timeout = 30000) {
    if (this.closed) return Promise.resolve(undefined);
    return new Promise((resolve) => {
      const id = ++this.seq;
      const timer = setTimeout(() => { this.pending.delete(id); resolve(undefined); }, timeout);
      this.pending.set(id, { resolve, timer });
      try { this.ws.send(JSON.stringify({ id, method, params })); }
      catch { clearTimeout(timer); this.pending.delete(id); resolve(undefined); }
    });
  }
  on(method, fn) {
    if (!this.handlers.has(method)) this.handlers.set(method, []);
    this.handlers.get(method).push(fn);
  }
  waitForEvent(method, timeout = 30000) {
    return new Promise((resolve) => {
      const list = this.handlers.get(method) || [];
      let done = false;
      const fn = (params) => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        const i = list.indexOf(fn);
        if (i >= 0) list.splice(i, 1);
        resolve({ ok: true, params });
      };
      list.push(fn);
      this.handlers.set(method, list);
      const timer = setTimeout(() => {
        if (done) return;
        done = true;
        const i = list.indexOf(fn);
        if (i >= 0) list.splice(i, 1);
        resolve({ ok: false });
      }, timeout);
    });
  }
}

class BrowserSession {
  constructor(cdp, child, userDir) {
    this.cdp = cdp;
    this.child = child;
    this.userDir = userDir;
    this.consoleErrors = [];
    this.pageErrors = [];
    this.failedRequests = [];
    this.logErrors = [];
    this.lastResponseStatus = new Map();
  }
  async init() {
    const c = this.cdp;
    await c.send('Page.enable');
    await c.send('Runtime.enable');
    await c.send('Network.enable');
    await c.send('Log.enable');
    await c.send('Performance.enable');
    c.on('Runtime.consoleAPICalled', (p) => {
      if (p.type === 'error') this.consoleErrors.push((p.args || []).map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 300));
    });
    c.on('Runtime.exceptionThrown', (p) => {
      this.pageErrors.push((p.exceptionDetails?.exception?.description || p.exceptionDetails?.text || '').slice(0, 300));
    });
    c.on('Log.entryAdded', (p) => {
      if (p.entry?.level === 'error') this.logErrors.push(String(p.entry.text || '').slice(0, 300));
    });
    c.on('Network.loadingFailed', (p) => {
      if (!p.canceled) this.failedRequests.push({ errorText: p.errorText, type: p.type });
    });
    c.on('Network.responseReceived', (p) => {
      this.lastResponseStatus.set(p.response.url, p.response.status);
    });
    await c.send('Page.addScriptToEvaluateOnNewDocument', {
      source: `(() => {
        window.__a18 = { lcp: 0, cls: 0, longtasks: [] };
        try { new PerformanceObserver((l) => {
          for (const e of l.getEntries()) window.__a18.lcp = Math.max(window.__a18.lcp, e.startTime || 0);
        }).observe({ type: 'largest-contentful-paint', buffered: true }); } catch (e) {}
        try { new PerformanceObserver((l) => {
          for (const e of l.getEntries()) { if (!e.hadRecentInput) window.__a18.cls += e.value || 0; }
        }).observe({ type: 'layout-shift', buffered: true }); } catch (e) {}
        try { new PerformanceObserver((l) => {
          for (const e of l.getEntries()) window.__a18.longtasks.push({ start: Math.round(e.startTime || 0), dur: Math.round(e.duration || 0) });
        }).observe({ type: 'longtask', buffered: true }); } catch (e) {}
      })();`,
    });
  }
  resetErrors() {
    this.consoleErrors = [];
    this.pageErrors = [];
    this.failedRequests = [];
    this.logErrors = [];
    this.lastResponseStatus.clear();
  }
  async evaluate(expression, timeout = 30000) {
    const r = await this.cdp.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, timeout);
    if (!r) return undefined;
    if (r.exceptionDetails) {
      // 离线错误页 / 上下文切换时可能拿不到值
      return undefined;
    }
    return r.result?.value;
  }
  async setViewport(v) {
    await this.cdp.send('Emulation.setDeviceMetricsOverride', {
      width: v.width, height: v.height, deviceScaleFactor: 1, mobile: !!v.mobile,
      screenWidth: v.width, screenHeight: v.height, screenOrientation: v.width > v.height ? { type: 'landscapePrimary', angle: 90 } : { type: 'portraitPrimary', angle: 0 },
    });
    await this.cdp.send('Emulation.setTouchEmulationEnabled', { enabled: !!v.mobile, maxTouchPoints: v.mobile ? 5 : 0 });
  }
  async setCache(disabled) {
    await this.cdp.send('Network.setCacheDisabled', { cacheDisabled: !!disabled });
  }
  async clearCacheAndStorage(origin) {
    await this.cdp.send('Network.clearBrowserCache');
    try { await this.cdp.send('Storage.clearDataForOrigin', { origin, storageTypes: 'all' }); } catch { /* ignore */ }
    await this.cdp.send('Network.setExtraHTTPHeaders', { headers: {} });
  }
  async setNetwork(profile) {
    const offline = !!profile.offline;
    const params = {
      offline,
      latency: profile.latency || 0,
      downloadThroughput: profile.down != null ? profile.down : -1,
      uploadThroughput: profile.up != null ? profile.up : -1,
    };
    await this.cdp.send('Network.emulateNetworkConditions', params);
  }
  async goto(url, { timeoutMs = 60000, settleMs = 1500 } = {}) {
    this.resetErrors();
    const t0 = Date.now();
    const loadP = this.cdp.waitForEvent('Page.loadEventFired', timeoutMs);
    const nav = await this.cdp.send('Page.navigate', { url }, timeoutMs + 5000);
    const loadRes = await loadP;
    let ready = loadRes.ok;
    // 兜底：部分错误页/跳转不触发 loadEventFired，用 readyState + 目标 URL 再确认
    if (!ready) {
      while (Date.now() - t0 < timeoutMs) {
        if (this.cdp.closed) break;
        const st = await this.evaluate(`({ rs: document.readyState, href: location.href })`);
        if (st && st.rs === 'complete' && st.href !== 'about:blank') { ready = true; break; }
        await sleep(150);
      }
    }
    if (settleMs > 0) await sleep(settleMs);
    return { ready, timedOut: !ready, ms: Date.now() - t0, navError: nav?.errorText || null };
  }
  async reload(opts = {}) {
    this.resetErrors();
    const timeoutMs = opts.timeoutMs || 60000;
    const t0 = Date.now();
    const loadP = this.cdp.waitForEvent('Page.loadEventFired', timeoutMs);
    await this.cdp.send('Page.reload', { ignoreCache: false }, timeoutMs + 5000);
    const loadRes = await loadP;
    let ready = loadRes.ok;
    if (!ready) {
      await sleep(300);
      while (Date.now() - t0 < timeoutMs) {
        if (this.cdp.closed) break;
        const rs = await this.evaluate('document.readyState');
        if (rs === 'complete') { ready = true; break; }
        await sleep(150);
      }
    }
    if (opts.settleMs !== 0) await sleep(opts.settleMs ?? 1500);
    return { ready, timedOut: !ready, ms: Date.now() - t0 };
  }
  async firstScreenMetrics() {
    return await this.evaluate(`(() => {
      const nav = performance.getEntriesByType('navigation')[0] || {};
      const paints = performance.getEntriesByType('paint') || [];
      const fcpEntry = paints.find(p => p.name === 'first-contentful-paint');
      const res = performance.getEntriesByType('resource').map(r => ({
        name: r.name, initiatorType: r.initiatorType,
        transferSize: r.transferSize || 0, encodedBodySize: r.encodedBodySize || 0,
        decodedBodySize: r.decodedBodySize || 0,
        startTime: Math.round(r.startTime || 0), responseEnd: Math.round(r.responseEnd || 0),
        duration: Math.round(r.duration || 0),
      }));
      const sum = (k) => res.reduce((a, r) => a + (r[k] || 0), 0);
      let swRegs = 0, swController = false;
      try {
        swController = !!(navigator.serviceWorker && navigator.serviceWorker.controller);
        if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) {
          // 同步返回数量拿不到；用全局标记由异步补齐（这里只记录 API 是否存在）
          swRegs = -1;
        }
      } catch (e) {}
      return {
        url: location.href, title: document.title,
        viewport: { w: innerWidth, h: innerHeight, dpr: devicePixelRatio },
        ttfb: Math.round((nav.responseStart || 0) - (nav.startTime || 0)),
        dcl: Math.round(nav.domContentLoadedEventEnd || 0),
        domInteractive: Math.round(nav.domInteractive || 0),
        load: Math.round(nav.loadEventEnd || 0),
        fcp: Math.round(fcpEntry ? fcpEntry.startTime : 0),
        lcp: Math.round((window.__a18 && window.__a18.lcp) || 0),
        cls: +(((window.__a18 && window.__a18.cls) || 0).toFixed(4)),
        longtaskCount: (window.__a18 && window.__a18.longtasks || []).length,
        longtaskTotal: (window.__a18 && window.__a18.longtasks || []).reduce((a, x) => a + x.dur, 0),
        resourceCount: res.length,
        transferSize: sum('transferSize'),
        encodedBodySize: sum('encodedBodySize'),
        decodedBodySize: sum('decodedBodySize'),
        resources: res,
        swController: swController,
        swApi: !!(navigator.serviceWorker),
        overflowX: document.documentElement.scrollWidth - innerWidth,
        overflowY: document.documentElement.scrollHeight - innerHeight,
      };
    })()`, 20000);
  }
  async screenshot(file, quality = 65) {
    if (NO_SHOTS) return null;
    const r = await this.cdp.send('Page.captureScreenshot', { format: 'jpeg', quality }, 20000);
    if (!r?.data) return null;
    fs.writeFileSync(file, Buffer.from(r.data, 'base64'));
    return file;
  }
  kill() {
    try { this.cdp.ws.close(); } catch { /* ignore */ }
    try { this.child.kill('SIGKILL'); } catch { /* ignore */ }
    try { fs.rmSync(this.userDir, { recursive: true, force: true }); } catch { /* ignore */ }
  }
}

async function launchBrowser() {
  const browserPath = findBrowser();
  const port = 9400 + Math.floor(Math.random() * 400);
  const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lx-a18-'));
  const args = [
    '--headless=new', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
    '--disable-extensions', '--disable-sync', '--disable-background-networking',
    '--disable-component-update', '--disable-default-apps', '--no-service-autorun',
    '--enable-unsafe-swiftshader', '--mute-audio', '--autoplay-policy=no-user-gesture-required',
    `--user-data-dir=${userDir}`, `--remote-debugging-port=${port}`, '--window-size=1440,900', 'about:blank',
  ];
  if (process.platform === 'linux') args.unshift('--no-sandbox');
  const child = spawn(browserPath, args, { stdio: 'ignore' });
  let wsUrl = null;
  for (let i = 0; i < 120; i++) {
    try {
      const list = await httpGetJSON(`http://127.0.0.1:${port}/json/list`);
      const page = (list || []).find((t) => t.type === 'page');
      if (page?.webSocketDebuggerUrl) { wsUrl = page.webSocketDebuggerUrl; break; }
    } catch { /* wait */ }
    await sleep(200);
  }
  if (!wsUrl) { try { child.kill('SIGKILL'); } catch { /* ignore */ } throw new Error('浏览器 CDP 未启动'); }
  const cdp = new CDP(wsUrl);
  await cdp.open();
  const sess = new BrowserSession(cdp, child, userDir);
  await sess.init();
  sess.browserPath = browserPath;
  return sess;
}

function originOf(url) { const u = new URL(url); return u.origin; }
async function getBrowserVersion(sess) {
  const v = await sess.cdp.send('Browser.getVersion', {}, 5000);
  return v ? { product: v.product, revision: v.revision, userAgent: v.userAgent, jsVersion: v.jsVersion } : null;
}

/* ------------------------------ T1 静态仓库 ------------------------------ */
function dirSize(dir) {
  let bytes = 0, files = 0;
  if (!fs.existsSync(dir)) return { bytes: 0, files: 0, exists: false };
  const st0 = fs.statSync(dir);
  if (st0.isFile()) return { bytes: st0.size, files: 1, exists: true };
  const walk = (d) => {
    for (const ent of fs.readdirSync(d, { withFileTypes: true })) {
      if (ent.name === '.git' || ent.name === 'node_modules') continue;
      const p = path.join(d, ent.name);
      if (ent.isDirectory()) walk(p);
      else if (ent.isFile()) { bytes += fs.statSync(p).size; files++; }
    }
  };
  walk(dir);
  return { bytes, files, exists: true };
}
function runJSON(cmd, args) {
  try { return execFileSync(cmd, args, { cwd: REPO_ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 10000 }).trim(); }
  catch { return null; }
}
async function taskStatic(sess) {
  const head = runJSON('git', ['rev-parse', 'HEAD']);
  const branch = runJSON('git', ['rev-parse', '--abbrev-ref', 'HEAD']);
  const lastLog = runJSON('git', ['log', '-1', '--format=%h %ad %s', '--date=iso']);
  const dist = dirSize(path.join(REPO_ROOT, 'dist'));
  const distShare = dirSize(path.join(REPO_ROOT, 'dist-share'));
  const publicAssets = dirSize(path.join(REPO_ROOT, 'public', 'assets'));
  const publicDir = dirSize(path.join(REPO_ROOT, 'public'));
  const assetsDir = dirSize(path.join(REPO_ROOT, 'assets'));
  const nodeModules = fs.existsSync(path.join(REPO_ROOT, 'node_modules'));
  const src = dirSize(path.join(REPO_ROOT, 'src'));
  const docs = dirSize(path.join(REPO_ROOT, 'docs'));
  const scripts = dirSize(path.join(REPO_ROOT, 'scripts'));
  const desktop = dirSize(path.join(REPO_ROOT, 'desktop'));
  const deliver = dirSize(path.join(REPO_ROOT, 'deliver'));
  const htmlFiles = fs.readdirSync(REPO_ROOT).filter((f) => f.endsWith('.html')).sort().map((f) => ({ name: f, bytes: fs.statSync(path.join(REPO_ROOT, f)).size }));
  const keySrc = ['src/scenes.js', 'src/life.js', 'src/pano.js', 'src/shijing', 'src/abyss', 'src/backhill', 'src/petal', 'src/petal3d', 'src/jindeng', 'src/secret-realm', 'src/style.css']
    .map((p) => { const s = dirSize(path.join(REPO_ROOT, p)); return { path: p, bytes: s.bytes, files: s.files, exists: s.exists }; });
  // src 文件扩展名统计
  const ext = {};
  const walkExt = (d) => {
    for (const ent of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, ent.name);
      if (ent.isDirectory()) walkExt(p);
      else { const e = path.extname(ent.name) || '(none)'; ext[e] = (ext[e] || 0) + 1; }
    }
  };
  if (src.exists) walkExt(path.join(REPO_ROOT, 'src'));
  const vite = fs.existsSync(path.join(REPO_ROOT, 'vite.config.js')) ? fs.readFileSync(path.join(REPO_ROOT, 'vite.config.js'), 'utf8') : null;
  const res = {
    checkedAt: new Date().toISOString(),
    base: BASE,
    git: { head, branch, lastLog },
    env: {
      platform: process.platform, arch: process.arch, node: process.version,
      browserPath: sess.browserPath,
      browserVersion: await getBrowserVersion(sess),
      webglRenderer: await readWebglRenderer(sess),
    },
    buildArtifacts: {
      dist, distShare, publicDir, publicAssets, assetsDir, nodeModules,
      distPresent: dist.exists && dist.files > 0,
      assetsPresent: (publicAssets.exists && publicAssets.files > 0) || (assetsDir.exists && assetsDir.files > 0),
      statusNote: (dist.exists && dist.files > 0) ? 'dist 存在，可量静态包体' : 'BLOCKED：clone 无 dist/、无 public/assets/、无 assets/、无 node_modules；静态 dist 包体无法在本快照测量（按任务卡标 BLOCKED，不编造数值；需在完整工作区 npm run build:all 后复测）',
    },
    repoDirs: { src, docs, scripts, desktop, deliver },
    htmlFiles,
    keySrc,
    srcExt: ext,
    viteConfig: vite,
    scanCommands: [
      'du -sb dist dist/assets dist-share 2>/dev/null',
      'find dist -type f | wc -l',
      'find dist -type f -printf "%s %p\\n" | sort -nr | head -20',
      'du -sh dist/assets/* dist-share/assets/* 2>/dev/null | sort -h',
    ],
  };
  writeJSON(path.join(RESULTS, 'static-repo.json'), res);
  return res;
}
async function readWebglRenderer(sess) {
  try {
    return await sess.evaluate(`(() => {
      try {
        const c = document.createElement('canvas');
        const gl = c.getContext('webgl2') || c.getContext('webgl');
        if (!gl) return 'no-webgl';
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
      } catch (e) { return 'err:' + e.message; }
    })()`, 5000);
  } catch { return null; }
}

/* ------------------------------ T2 首屏 ------------------------------ */
const PAGES_FIRST = [
  { key: 'title', path: '/', label: '标题页' },
  { key: 'scenes', path: '/scenes?first=1', label: '主游戏首屏' },
];
async function taskFirst(sess) {
  const origin = originOf(BASE);
  const rows = [];
  const details = [];
  for (const vp of VIEWPORTS) {
    for (const page of PAGES_FIRST) {
      await sess.setViewport(vp);
      const url = BASE + page.path;
      // 2 次冷缓存
      for (let run = 1; run <= 2; run++) {
        await sess.goto('about:blank', { settleMs: 0 });
        await sess.clearCacheAndStorage(origin);
        await sess.setCache(true);
        await sess.setNetwork({});
        const r = await sess.goto(url, { timeoutMs: 60000, settleMs: 1600 });
        const m = await sess.firstScreenMetrics();
        console.log('[first]', page.key, vp.name, 'cold', run, 'ready=' + r.ready, 'ms=' + r.ms, 'fcp=' + (m?.fcp ?? '?'));
        if (!m) continue;
        const row = {
          page: page.key, label: page.label, viewport: vp.name, mode: 'cold', run,
          ready: r.ready, timedOut: r.timedOut, navMs: r.ms,
          ttfb: m.ttfb, fcp: m.fcp, lcp: m.lcp, dcl: m.dcl, load: m.load, domInteractive: m.domInteractive,
          cls: m.cls, longtaskCount: m.longtaskCount, longtaskTotal: m.longtaskTotal,
          resourceCount: m.resourceCount, transferKB: Math.round(m.transferSize / 1024), decodedKB: Math.round(m.decodedBodySize / 1024),
          transferBytes: m.transferSize, decodedBytes: m.decodedBodySize,
          errors: sess.consoleErrors.length + sess.pageErrors.length + sess.logErrors.length,
          failedRequests: sess.failedRequests.length,
          overflowX: m.overflowX,
        };
        rows.push(row);
        details.push({
          ...row, errorsList: [...sess.consoleErrors, ...sess.pageErrors, ...sess.logErrors].slice(0, 8),
          failedList: sess.failedRequests.slice(0, 8),
          topResources: (m.resources || []).sort((a, b) => b.transferSize - a.transferSize).slice(0, 10),
        });
      }
      // 1 次热缓存（紧接着冷缓存后的页面重载，cache 开启）
      await sess.setCache(false);
      await sess.setNetwork({});
      const warm = await sess.reload({ timeoutMs: 30000, settleMs: 1500 });
      const wm = await sess.firstScreenMetrics();
      console.log('[first]', page.key, vp.name, 'warm', 'ready=' + warm.ready, 'ms=' + warm.ms, 'fcp=' + (wm?.fcp ?? '?'));
      if (wm) {
        const row = {
          page: page.key, label: page.label, viewport: vp.name, mode: 'warm', run: 1,
          ready: warm.ready, timedOut: warm.timedOut, navMs: warm.ms,
          ttfb: wm.ttfb, fcp: wm.fcp, lcp: wm.lcp, dcl: wm.dcl, load: wm.load, domInteractive: wm.domInteractive,
          cls: wm.cls, longtaskCount: wm.longtaskCount, longtaskTotal: wm.longtaskTotal,
          resourceCount: wm.resourceCount, transferKB: Math.round(wm.transferSize / 1024), decodedKB: Math.round(wm.decodedBodySize / 1024),
          transferBytes: wm.transferSize, decodedBytes: wm.decodedBodySize,
          errors: sess.consoleErrors.length + sess.pageErrors.length + sess.logErrors.length,
          failedRequests: sess.failedRequests.length,
          overflowX: wm.overflowX,
        };
        rows.push(row);
        details.push({ ...row, explicitCacheStateNote: '热缓存：transferSize 可能为 0（磁盘/内存缓存命中）' });
      }
    }
  }
  // 汇总中位数（冷缓存）
  const summary = {};
  for (const page of PAGES_FIRST) {
    for (const vp of VIEWPORTS) {
      const c = rows.filter((r) => r.page === page.key && r.viewport === vp.name && r.mode === 'cold');
      const w = rows.filter((r) => r.page === page.key && r.viewport === vp.name && r.mode === 'warm');
      if (!c.length) continue;
      summary[`${page.key}@${vp.name}`] = {
        cold_runs: c.length,
        fcp_median: median(c.map((x) => x.fcp)), fcp_min: Math.min(...c.map((x) => x.fcp)), fcp_max: Math.max(...c.map((x) => x.fcp)),
        lcp_median: median(c.map((x) => x.lcp)),
        dcl_median: median(c.map((x) => x.dcl)), load_median: median(c.map((x) => x.load)),
        transferKB_median: median(c.map((x) => x.transferKB)), decodedKB_median: median(c.map((x) => x.decodedKB)),
        resourceCount_median: median(c.map((x) => x.resourceCount)),
        warm_fcp: w.length ? median(w.map((x) => x.fcp)) : null,
        warm_dcl: w.length ? median(w.map((x) => x.dcl)) : null,
        warm_load: w.length ? median(w.map((x) => x.load)) : null,
        error_runs: c.filter((x) => x.errors > 0).length,
      };
    }
  }
  const out = {
    measuredAt: new Date().toISOString(),
    base: BASE,
    envNote: `Chrome headless / ${process.platform} ${process.arch}；容器 egress 实测约 0.1–0.3MB/s（≈1.6Mbps），冷缓存时间受网络支配；真实宽带/真机需 lead 用本脚本 --base 复跑`,
    rows, summary, details,
  };
  writeJSON(path.join(RESULTS, 'first-screen.json'), out);
  writeCSV(path.join(RESULTS, 'first-screen.csv'), rows, ['page', 'label', 'viewport', 'mode', 'run', 'ready', 'timedOut', 'navMs', 'ttfb', 'fcp', 'lcp', 'dcl', 'load', 'domInteractive', 'cls', 'longtaskCount', 'longtaskTotal', 'resourceCount', 'transferKB', 'decodedKB', 'errors', 'failedRequests', 'overflowX']);
  return out;
}

/* ------------------------------ T3 包体 ------------------------------ */
const PAGES_BUNDLE = [
  { key: 'title', path: '/', label: '标题页' },
  { key: 'scenes', path: '/scenes?first=1', label: '主游戏首屏' },
  { key: 'shijing', path: '/shijing', label: '后山秘境' },
  { key: 'panorama', path: '/panorama', label: '山门全景' },
  { key: 'dungeon', path: '/dungeon', label: '剑狱' },
  { key: 'petal2d', path: '/petal2d', label: '风回原' },
];
async function taskBundle(sess) {
  const origin = originOf(BASE);
  const perPage = [];
  const union = new Map();
  const errorsByPage = {};
  for (const page of PAGES_BUNDLE) {
    await sess.setViewport(VIEWPORTS[0]);
    await sess.clearCacheAndStorage(origin);
    await sess.setCache(true);
    await sess.setNetwork({});
    const r = await sess.goto(BASE + page.path, { timeoutMs: 60000, settleMs: page.key === 'shijing' ? 4500 : page.key === 'dungeon' ? 8000 : 2500 });
    const m = await sess.firstScreenMetrics();
    if (!m) { perPage.push({ page: page.key, label: page.label, error: 'no metrics' }); continue; }
    const res = m.resources || [];
    const sumT = res.reduce((a, x) => a + x.transferSize, 0);
    const sumD = res.reduce((a, x) => a + x.decodedBodySize, 0);
    const byType = {};
    for (const x of res) {
      byType[x.initiatorType] = byType[x.initiatorType] || { count: 0, transferBytes: 0, decodedBytes: 0 };
      byType[x.initiatorType].count++;
      byType[x.initiatorType].transferBytes += x.transferSize || 0;
      byType[x.initiatorType].decodedBytes += x.decodedBodySize || 0;
    }
    perPage.push({
      page: page.key, label: page.label, url: BASE + page.path, ready: r.ready, timedOut: r.timedOut,
      resourceCount: res.length, transferBytes: sumT, decodedBytes: sumD,
      transferKB: Math.round(sumT / 1024), decodedKB: Math.round(sumD / 1024),
      byType, errors: [...sess.consoleErrors, ...sess.pageErrors, ...sess.logErrors].slice(0, 10),
      failedRequests: sess.failedRequests.slice(0, 10),
      top: res.sort((a, b) => b.transferSize - a.transferSize).slice(0, 12),
    });
    errorsByPage[page.key] = [...sess.consoleErrors, ...sess.pageErrors, ...sess.logErrors].slice(0, 10);
    for (const x of res) {
      const prev = union.get(x.name);
      if (!prev || (x.transferSize || 0) > (prev.transferSize || 0)) {
        union.set(x.name, { url: x.name, initiatorType: x.initiatorType, transferSize: x.transferSize || 0, decodedBodySize: x.decodedBodySize || 0, pages: prev ? prev.pages : page.key });
      } else if (!prev.pages.includes(page.key)) prev.pages += ',' + page.key;
    }
  }
  // 发现入口脚本/CSS 里引用的 assets 路径（仅在页面内 fetch，避免 Node 直连在代理环境失败）
  await sess.setViewport(VIEWPORTS[0]);
  await sess.setCache(false);
  await sess.setNetwork({});
  await sess.goto(BASE + '/scenes?first=1', { timeoutMs: 60000, settleMs: 2000 });
  const discovered = await sess.evaluate(`(async () => {
    const rx = /assets\\/[A-Za-z0-9_@%()+.\\-/]+?\\.(?:png|jpe?g|webp|gif|svg|mp3|ogg|wav|woff2?|glb|gltf|json|bin|mp4|webm)/g;
    const scripts = [...new Set(performance.getEntriesByType('resource').map(r => r.name).filter(n => /\\.(js|css)(\\?|$)/.test(n)))];
    const found = new Set();
    for (const u of scripts) {
      try {
        const t = await (await fetch(u)).text();
        for (const m of t.match(rx) || []) found.add(m.startsWith('/') ? m : '/assets/' + m.replace(/^assets\\//, ''));
      } catch (e) {}
    }
    const out = [];
    for (const rel of [...found]) {
      try {
        const r = await fetch(rel, { method: 'HEAD' });
        if (r.ok) {
          let n = Number(r.headers.get('content-length') || 0);
          if (!n) {
            const g = await fetch(rel);
            n = (await g.arrayBuffer()).byteLength;
          }
          out.push({ path: rel, status: r.status, bytes: n });
        } else out.push({ path: rel, status: r.status, bytes: 0 });
      } catch (e) { out.push({ path: rel, status: 0, bytes: 0, err: e.message }); }
    }
    return { scripts, refs: [...found], assets: out.sort((a, b) => b.bytes - a.bytes) };
  })()`, 120000);
  const unionRows = [...union.values()].sort((a, b) => b.transferSize - a.transferSize);
  const unionTransfer = unionRows.reduce((a, x) => a + x.transferSize, 0);
  const unionDecoded = unionRows.reduce((a, x) => a + x.decodedBodySize, 0);
  const out = {
    measuredAt: new Date().toISOString(),
    base: BASE,
    perPage,
    union: { count: unionRows.length, transferBytes: unionTransfer, decodedBytes: unionDecoded, transferKB: Math.round(unionTransfer / 1024), decodedKB: Math.round(unionDecoded / 1024), resources: unionRows },
    discoveredAssets: discovered ? { scripts: discovered.scripts, count: discovered.refs.length, assets: discovered.assets, missing: discovered.assets.filter((a) => !a.status || a.status >= 400), totalBytes: discovered.assets.reduce((a, x) => a + (x.bytes || 0), 0) } : null,
    errorsByPage,
  };
  writeJSON(path.join(RESULTS, 'bundle.json'), out);
  const pageRows = perPage.map((p) => ({ page: p.page, label: p.label, ready: p.ready, timedOut: p.timedOut, resourceCount: p.resourceCount, transferKB: p.transferKB, decodedKB: p.decodedKB, transferBytes: p.transferBytes, decodedBytes: p.decodedBytes, errors: (p.errors || []).length, failedRequests: (p.failedRequests || []).length }));
  writeCSV(path.join(RESULTS, 'bundle-pages.csv'), pageRows, ['page', 'label', 'ready', 'timedOut', 'resourceCount', 'transferKB', 'decodedKB', 'transferBytes', 'decodedBytes', 'errors', 'failedRequests']);
  writeCSV(path.join(RESULTS, 'bundle-resources.csv'), unionRows, ['url', 'initiatorType', 'transferSize', 'decodedBodySize', 'pages']);
  return out;
}

/* ------------------------------ T4 FPS ------------------------------ */
const PAGES_FPS = [
  { key: 'title', path: '/', label: '标题页' },
  { key: 'scenes', path: '/scenes?first=1', label: '主游戏首屏' },
  { key: 'shijing', path: '/shijing', label: '后山秘境 3D' },
];
async function measureFps(sess, durationMs = 8000) {
  return await sess.evaluate(`new Promise((resolve) => {
    const t0 = performance.now();
    let last = t0;
    const deltas = [];
    function tick(now) {
      if (now > last + 0.5) deltas.push(now - last);
      last = now;
      if (now - t0 < ${durationMs}) requestAnimationFrame(tick);
      else {
        deltas.sort((a, b) => a - b);
        const n = deltas.length;
        const sum = deltas.reduce((a, b) => a + b, 0);
        const avg = n ? sum / n : 0;
        const pct = (p) => n ? deltas[Math.min(n - 1, Math.floor(n * p))] : 0;
        resolve({
          frames: n, durationMs: Math.round(performance.now() - t0),
          avgFps: +(1000 / avg).toFixed(1), avgFrameMs: +avg.toFixed(2),
          p50: +pct(0.5).toFixed(2), p95: +pct(0.95).toFixed(2), p99: +pct(0.99).toFixed(2),
          maxFrameMs: n ? +deltas[n - 1].toFixed(2) : 0,
          over33ms: deltas.filter((d) => d > 33.4).length,
          over50ms: deltas.filter((d) => d > 50).length,
          longtasks: (window.__a18 && window.__a18.longtasks || []).slice(-20),
          webglRenderer: (() => { try { const c = document.createElement('canvas'); const gl = c.getContext('webgl2') || c.getContext('webgl'); if (!gl) return 'no-webgl'; const e = gl.getExtension('WEBGL_debug_renderer_info'); return e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER); } catch (e) { return 'err'; } })(),
          viewport: { w: innerWidth, h: innerHeight, dpr: devicePixelRatio },
        });
      }
    }
    requestAnimationFrame(tick);
  })`, durationMs + 15000);
}
async function taskFps(sess) {
  const origin = originOf(BASE);
  const rows = [];
  for (const vp of VIEWPORTS) {
    for (const page of PAGES_FPS) {
      await sess.setViewport(vp);
      await sess.clearCacheAndStorage(origin);
      await sess.setCache(true);
      await sess.setNetwork({});
      const r = await sess.goto(BASE + page.path, { timeoutMs: 60000, settleMs: page.key === 'shijing' ? 5500 : 2500 });
      const f = await measureFps(sess, page.key === 'shijing' ? 10000 : 7000);
      if (!f) { rows.push({ page: page.key, viewport: vp.name, error: 'no fps' }); continue; }
      rows.push({
        page: page.key, label: page.label, viewport: vp.name, ready: r.ready, timedOut: r.timedOut,
        frames: f.frames, durationMs: f.durationMs, avgFps: f.avgFps, avgFrameMs: f.avgFrameMs,
        p50: f.p50, p95: f.p95, p99: f.p99, maxFrameMs: f.maxFrameMs,
        over33ms: f.over33ms, over50ms: f.over50ms,
        longtaskCount: (f.longtasks || []).length,
        webglRenderer: f.webglRenderer,
        errors: sess.consoleErrors.length + sess.pageErrors.length + sess.logErrors.length,
      });
    }
  }
  const out = {
    measuredAt: new Date().toISOString(),
    base: BASE,
    note: '无头 Chrome 默认 SwiftShader/软件渲染（或容器虚拟 GPU），FPS 为保守下限；真机 1080p ≥60fps 需在 Win10/11 真机复测（检查表见 REPORT_A-18.md）',
    rows,
  };
  writeJSON(path.join(RESULTS, 'fps.json'), out);
  writeCSV(path.join(RESULTS, 'fps.csv'), rows, ['page', 'label', 'viewport', 'ready', 'timedOut', 'frames', 'durationMs', 'avgFps', 'avgFrameMs', 'p50', 'p95', 'p99', 'maxFrameMs', 'over33ms', 'over50ms', 'longtaskCount', 'webglRenderer', 'errors']);
  return out;
}

/* ------------------------------ T5 分辨率/移动矩阵 ------------------------------ */
async function layoutMetrics(sess) {
  return await sess.evaluate(`(() => {
    const isVisible = (el) => {
      if (!el) return false;
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') return false;
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    };
    const rectOf = (sel) => {
      const el = document.querySelector(sel);
      if (!el || !isVisible(el)) return null;
      const r = el.getBoundingClientRect();
      return { sel, x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), right: Math.round(r.right), bottom: Math.round(r.bottom) };
    };
    const overlap = (a, b) => {
      if (!a || !b) return null;
      const x = Math.max(0, Math.min(a.right, b.right) - Math.max(a.x, b.x));
      const y = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.y, b.y));
      return x > 1 && y > 1 ? { w: Math.round(x), h: Math.round(y), area: Math.round(x * y) } : null;
    };
    const hudSelectors = ['#vitalcard', '#hud', '#hud-right', '#hud-line', '#hud-btns', '#hud-more', '#btn-more', '#btn-year', '#dock-left', '#dock-next', '#vc-res', '#people-rail', '#map-dock', '#opening', '#first-run'];
    const rects = {};
    const elems = {};
    for (const s of hudSelectors) { rects[s] = rectOf(s); elems[s] = document.querySelector(s); }
    // 只比较内容块：排除背景容器 #hud 与父子包含关系，避免把「父 div 包含子按钮」误报成重叠
    const overlapSelectors = ['#vitalcard', '#hud-right', '#hud-line', '#hud-btns', '#hud-more', '#btn-more', '#btn-year', '#dock-left', '#dock-next', '#vc-res', '#people-rail', '#map-dock', '#opening', '#first-run'];
    const overlaps = [];
    const present = overlapSelectors.map((s) => ({ s, r: rects[s], el: elems[s] })).filter((x) => x.r);
    for (let i = 0; i < present.length; i++) for (let j = i + 1; j < present.length; j++) {
      const A = present[i], B = present[j];
      if (A.el && B.el && (A.el.contains(B.el) || B.el.contains(A.el))) continue;
      const ov = overlap(A.r, B.r);
      if (ov) overlaps.push({ a: A.s, b: B.s, ...ov });
    }
    const interactives = [...document.querySelectorAll('button, a, [role="button"], input, select, textarea')].filter(isVisible).map((el) => {
      const r = el.getBoundingClientRect();
      return { tag: el.tagName.toLowerCase(), id: el.id || '', cls: (typeof el.className === 'string' ? el.className : '').slice(0, 40), text: (el.innerText || el.getAttribute('aria-label') || '').trim().slice(0, 24), w: Math.round(r.width), h: Math.round(r.height), x: Math.round(r.x), y: Math.round(r.y) };
    });
    const small = interactives.filter((e) => e.w < 44 || e.h < 44);
    const offscreen = interactives.filter((e) => e.x < -1 || e.y < -1 || e.x + e.w > innerWidth + 1 || e.y + e.h > innerHeight + 1);
    return {
      url: location.href, title: document.title,
      viewport: { w: innerWidth, h: innerHeight, dpr: devicePixelRatio },
      doc: { scrollWidth: document.documentElement.scrollWidth, scrollHeight: document.documentElement.scrollHeight, clientWidth: document.documentElement.clientWidth, clientHeight: document.documentElement.clientHeight, overflowX: document.documentElement.scrollWidth - innerWidth, overflowY: document.documentElement.scrollHeight - innerHeight },
      bodyClass: document.body.className,
      rects, overlaps,
      interactiveCount: interactives.length,
      smallTapCount: small.length,
      smallTapExamples: small.slice(0, 12),
      offscreenCount: offscreen.length,
      offscreenExamples: offscreen.slice(0, 8),
      hasFirstRun: isVisible(document.querySelector('#first-run')),
      hasOpening: isVisible(document.querySelector('#opening')),
    };
  })()`, 15000);
}
const PAGES_MATRIX = [
  { key: 'title', path: '/', label: '标题页' },
  { key: 'scenes', path: '/scenes', label: '主游戏 HUD' },
  { key: 'shijing', path: '/shijing', label: '后山秘境' },
];
async function taskMatrix(sess) {
  const origin = originOf(BASE);
  const rows = [];
  const details = [];
  let firstScenesWarm = false;
  for (const vp of MATRIX_VIEWPORTS) {
    for (const page of PAGES_MATRIX) {
      await sess.setViewport(vp);
      if (!firstScenesWarm) { await sess.clearCacheAndStorage(origin); firstScenesWarm = true; }
      await sess.setCache(false);
      await sess.setNetwork({});
      const r = await sess.goto(BASE + page.path, { timeoutMs: 60000, settleMs: 3000 });
      const m = await layoutMetrics(sess);
      if (!m) { rows.push({ page: page.key, viewport: vp.name, error: 'no layout' }); continue; }
      const shot = page.key === 'scenes' || page.key === 'title'
        ? await sess.screenshot(path.join(SHOTS, `${page.key}-${vp.name}.jpg`), 62)
        : null;
      const row = {
        page: page.key, label: page.label, viewport: vp.name,
        ready: r.ready, timedOut: r.timedOut,
        overflowX: m.doc.overflowX, overflowY: m.doc.overflowY,
        scrollWidth: m.doc.scrollWidth, innerWidth: m.viewport.w,
        interactiveCount: m.interactiveCount, smallTapCount: m.smallTapCount, offscreenCount: m.offscreenCount,
        overlapCount: m.overlaps.length,
        overlaps: m.overlaps,
        smallTapExamples: m.smallTapExamples,
        rects: m.rects,
        hasFirstRun: m.hasFirstRun, hasOpening: m.hasOpening,
        screenshot: shot ? path.relative(OUT, shot) : null,
        errors: sess.consoleErrors.length + sess.pageErrors.length + sess.logErrors.length,
      };
      rows.push(row);
      // 390×844 额外：主游戏打开常用面板，检查面板溢出/横向滚动
      if (vp.name === '390x844' && page.key === 'scenes') {
        const panelChecks = [];
        for (const sel of ['#btn-bio', '#btn-mind', '#btn-ledger', '#btn-bag', '#btn-more']) {
          const vis = await sess.evaluate(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return false; const r = e.getBoundingClientRect(); if (r.width <= 0 || r.height <= 0) return false; e.click(); return true; })()`);
          if (!vis) continue;
          await sleep(700);
          const pm = await sess.evaluate(`(() => {
            const p = document.querySelector('#panel-root');
            const m = document.querySelector('#hud-more');
            const pick = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return { visible: cs.display !== 'none' && cs.visibility !== 'hidden' && r.width > 0 && r.height > 0, x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), right: Math.round(r.right), bottom: Math.round(r.bottom), overflowX: el.scrollWidth - el.clientWidth }; };
            return { docOverflowX: document.documentElement.scrollWidth - innerWidth, panel: pick(p), hudMore: pick(m), bodyClass: document.body.className };
          })()`);
          panelChecks.push({ opened: sel, ...pm });
          await sess.evaluate(`document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));`);
          await sleep(450);
          await sess.evaluate(`(() => { const c = document.querySelector('#panel-root [data-close]'); if (c) c.click(); })()`);
          await sleep(300);
        }
        details.push({ viewport: vp.name, page: page.key, panelChecks });
      }
    }
  }
  const out = { measuredAt: new Date().toISOString(), base: BASE, rows, details };
  writeJSON(path.join(RESULTS, 'matrix.json'), out);
  writeCSV(path.join(RESULTS, 'matrix.csv'), rows, ['page', 'label', 'viewport', 'ready', 'timedOut', 'overflowX', 'scrollWidth', 'innerWidth', 'interactiveCount', 'smallTapCount', 'offscreenCount', 'overlapCount', 'overlaps', 'hasFirstRun', 'hasOpening', 'screenshot', 'errors']);
  return out;
}

/* ------------------------------ T6 离线/弱网 ------------------------------ */
async function taskNetwork(sess) {
  const origin = originOf(BASE);
  const rows = [];
  const detail = {};
  await sess.setViewport(VIEWPORTS[0]);

  // 6.1 在线加载后断网 reload（检测 SW / 离线缓存）
  await sess.clearCacheAndStorage(origin);
  await sess.setCache(false);
  await sess.setNetwork({});
  await sess.goto(BASE + '/', { timeoutMs: 60000, settleMs: 1500 });
  const pre = await sess.evaluate(`(async () => {
    let regs = [];
    try { regs = await navigator.serviceWorker.getRegistrations(); } catch (e) {}
    let cacheKeys = [];
    try { cacheKeys = await caches.keys(); } catch (e) {}
    return { title: document.title, url: location.href, swController: !!(navigator.serviceWorker && navigator.serviceWorker.controller), swRegistrations: regs.length, cacheStorageKeys: cacheKeys };
  })()`);
  detail.preOffline = pre;
  // 断网 reload
  await sess.setNetwork({ offline: true });
  const offReload = await sess.reload({ timeoutMs: 12000, settleMs: 1000 });
  const offState = await sess.evaluate(`(() => ({ url: location.href, title: document.title, readyState: document.readyState, bodyText: (document.body && document.body.innerText || '').slice(0, 180), hasApp: !!document.querySelector('#menu-new, #first-run, #hud') }))()`);
  rows.push({
    scenario: 'offline_title_reload', profile: 'offline', page: 'title',
    ready: offReload.ready, timedOut: offReload.timedOut,
    fcp: null, dcl: null, load: null, transferKB: null,
    result: offState?.hasApp ? 'OK' : 'FAIL', detail: JSON.stringify({ swRegistrations: pre?.swRegistrations, swController: pre?.swController, cacheKeys: pre?.cacheStorageKeys, offUrl: offState?.url, offTitle: offState?.title, offBody: offState?.bodyText }).slice(0, 500),
  });
  detail.offlineReload = offState;
  // 恢复在线，测试：在线加载标题后断网点击「启航」→ 跳转 /scenes 是否可用
  await sess.setNetwork({});
  await sess.clearCacheAndStorage(origin);
  await sess.setCache(false);
  await sess.goto(BASE + '/', { timeoutMs: 60000, settleMs: 1200 });
  await sess.setNetwork({ offline: true });
  const offNav = await sess.evaluate(`(() => { const b = document.querySelector('#menu-new'); if (!b) return { clicked: false }; b.click(); return { clicked: true }; })()`);
  await sleep(3500);
  const offNavState = await sess.evaluate(`(() => ({ url: location.href, title: document.title, bodyText: (document.body && document.body.innerText || '').slice(0, 180), hasHud: !!document.querySelector('#hud'), hasFirstRun: !!document.querySelector('#first-run') }))()`);
  rows.push({
    scenario: 'offline_click_start', profile: 'offline', page: 'title→scenes',
    ready: true, timedOut: false, fcp: null, dcl: null, load: null, transferKB: null,
    result: offNavState?.hasFirstRun || offNavState?.hasHud ? 'OK' : 'FAIL', detail: JSON.stringify({ clicked: offNav?.clicked, ...offNavState }).slice(0, 500),
  });
  detail.offlineNav = offNavState;
  await sess.setNetwork({});

  // 6.2 弱网档位（标题页，冷缓存）
  const profiles = [
    { name: '4g', label: '常规 4G（20ms / 4Mbps / 3Mbps）', latency: 20, down: 4 * 1024 * 1024 / 8, up: 3 * 1024 * 1024 / 8, timeoutMs: 60000 },
    { name: 'fast3g', label: 'Fast 3G（562.5ms / 1.6Mbps / 750kbps）', latency: 562.5, down: 1.6 * 1024 * 1024 / 8, up: 750 * 1024 / 8, timeoutMs: 45000 },
    { name: 'slow3g', label: 'Slow 3G（2000ms / 400kbps / 400kbps）', latency: 2000, down: 400 * 1024 / 8, up: 400 * 1024 / 8, timeoutMs: 25000 },
  ];
  detail.weakProfiles = {};
  for (const prof of profiles) {
    for (const page of [{ key: 'title', path: '/' }, { key: 'scenes', path: '/scenes?first=1' }]) {
      if (prof.name === 'slow3g' && page.key === 'scenes') continue; // slow3g 只测标题页
      await sess.goto('about:blank', { settleMs: 0 });
      await sess.clearCacheAndStorage(origin);
      await sess.setCache(true);
      await sess.setNetwork({ latency: prof.latency, down: prof.down, up: prof.up });
      const t0 = Date.now();
      const r = await sess.goto(BASE + page.path, { timeoutMs: prof.timeoutMs, settleMs: 2500 });
      const m = await sess.firstScreenMetrics();
      const elapsed = Date.now() - t0;
      rows.push({
        scenario: `weak_${prof.name}`, profile: prof.name, page: page.key,
        ready: r.ready, timedOut: r.timedOut,
        fcp: m?.fcp ?? null, lcp: m?.lcp ?? null, dcl: m?.dcl ?? null, load: m?.load ?? null,
        transferKB: m ? Math.round(m.transferSize / 1024) : null,
        result: r.timedOut ? 'TIMEOUT' : (m && m.fcp > 0 ? (m.fcp <= 3000 ? 'PASS(≤3s)' : 'WARN(>3s)') : 'FAIL'),
        detail: JSON.stringify({ label: prof.label, elapsedMs: elapsed, resourceCount: m?.resourceCount, errors: sess.consoleErrors.length + sess.pageErrors.length + sess.logErrors.length }).slice(0, 500),
      });
      if (!detail.weakProfiles[prof.name]) detail.weakProfiles[prof.name] = {};
      detail.weakProfiles[prof.name][page.key] = { ...r, fcp: m?.fcp, dcl: m?.dcl, load: m?.load, transferKB: m ? Math.round(m.transferSize / 1024) : null, errors: [...sess.consoleErrors, ...sess.pageErrors, ...sess.logErrors].slice(0, 5) };
    }
  }
  await sess.setNetwork({});
  const out = { measuredAt: new Date().toISOString(), base: BASE, note: 'Weak network 用 CDP Network.emulateNetworkConditions；本容器基线 egress 约 0.1–0.3MB/s，4G 档也受容器出口带宽上限约束；离线判定看 SW/Cache Storage 与重载结果。', rows, detail };
  writeJSON(path.join(RESULTS, 'network.json'), out);
  writeCSV(path.join(RESULTS, 'network.csv'), rows, ['scenario', 'profile', 'page', 'ready', 'timedOut', 'fcp', 'lcp', 'dcl', 'load', 'transferKB', 'result', 'detail']);
  return out;
}

/* ------------------------------ T7 长时内存 ------------------------------ */
const SOAK_FIELDS = ['elapsed_min', 'ts_utc', 'heap_used_mb', 'heap_total_mb', 'js_heap_cdp_mb', 'nodes', 'listeners', 'documents', 'layouts', 'layout_dur_ms', 'recalc_styles', 'year', 'actions', 'errors'];
async function taskSoak(sess) {
  const outCsv = path.join(RESULTS, 'soak-memory.csv');
  const outMeta = path.join(RESULTS, 'soak-meta.json');
  fs.writeFileSync(outCsv, SOAK_FIELDS.join(',') + '\n', 'utf8');
  await sess.setViewport(VIEWPORTS[0]);
  await sess.clearCacheAndStorage(originOf(BASE));
  await sess.setCache(false);
  await sess.setNetwork({});
  const start = Date.now();
  const url = BASE + '/scenes?first=1';
  await sess.goto(url, { timeoutMs: 90000, settleMs: 1500 });
  // 进入第一世
  await sess.evaluate(`(async () => {
    const sleep = (ms) => new Promise(r => setTimeout(r, ms));
    const q = (s) => document.querySelector(s);
    const click = (s) => { const e = q(s); if (e && e.getClientRects().length) { e.click(); return true; } return false; };
    const vis = (s) => { const e = q(s); return !!(e && e.getClientRects().length); };
    if (vis('#first-run')) {
      const g = document.querySelector('[data-fr-gender="男"]'); if (g) g.click(); await sleep(150);
      click('#first-run-go'); await sleep(1000);
      const opt = q('.lx-opt'); if (opt) { opt.click(); await sleep(600); }
      if (vis('#ev-next')) { click('#ev-next'); await sleep(500); }
      if (vis('#first-run-next')) { click('#first-run-next-go'); await sleep(2200); }
      if (q('#panel-root [data-close]')) document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    }
  })()`, 30000);
  let actions = 0;
  let errors = 0;
  const rows = [];
  const sample = async () => {
    const elapsed = (Date.now() - start) / 1000;
    let perf = {};
    const pm = await sess.cdp.send('Performance.getMetrics', {}, 8000);
    for (const m of pm?.metrics || []) perf[m.name] = m.value;
    const mem = await sess.evaluate(`(() => ({ used: (performance.memory && performance.memory.usedJSHeapSize) || 0, total: (performance.memory && performance.memory.totalJSHeapSize) || 0, year: (() => { try { const s = window.__scene && window.__scene.state && window.__scene.state(); return s?.life?.year ?? s?.year ?? null; } catch(e) { return null; } })() }))()`, 8000) || {};
    const row = {
      elapsed_min: Math.round(elapsed / 6) / 10,
      ts_utc: new Date().toISOString().replace(/\.\d+Z$/, 'Z'),
      heap_used_mb: +(mem.used / 1048576).toFixed(2),
      heap_total_mb: +(mem.total / 1048576).toFixed(2),
      js_heap_cdp_mb: +((perf.JSHeapUsedSize || 0) / 1048576).toFixed(2),
      nodes: Math.round(perf.Nodes || 0),
      listeners: Math.round(perf.JSEventListeners || 0),
      documents: Math.round(perf.Documents || 0),
      layouts: Math.round(perf.LayoutCount || 0),
      layout_dur_ms: Math.round((perf.LayoutDuration || 0) * 1000 * 10) / 10,
      recalc_styles: Math.round(perf.RecalcStyleCount || 0),
      year: mem.year,
      actions,
      errors,
    };
    rows.push(row);
    fs.appendFileSync(outCsv, SOAK_FIELDS.map((c) => csvEscape(row[c])).join(',') + '\n', 'utf8');
    console.log('[soak]', JSON.stringify(row));
    writeJSON(outMeta, { url, startUtc: new Date(start).toISOString(), elapsedSec: Math.round(elapsed), samples: rows.length, actions, errors, last: row });
    return row;
  };
  const doAction = async () => {
    const r = await sess.evaluate(`(() => {
      const q = (s) => document.querySelector(s);
      const vis = (s) => { const e = q(s); if (!e) return false; const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
      const click = (s) => { const e = q(s); if (e && e.getClientRects().length) { e.click(); return true; } return false; };
      if (vis('#first-run')) {
        if (q('#first-run-go') && !q('#first-run-go').disabled) return click('#first-run-go') ? 'fr-go' : null;
        const g = document.querySelector('[data-fr-gender="男"]'); if (g) { g.click(); return 'gender'; }
      }
      if (vis('#first-run-next')) return click('#first-run-next-go') ? 'fr-next' : null;
      if (vis('#ev-next')) return click('#ev-next') ? 'ev-next' : null;
      const opts = [...document.querySelectorAll('.lx-opt')].filter(e => e.getClientRects().length);
      if (opts.length) { opts[Math.floor(Math.random() * Math.min(opts.length, 4))].click(); return 'opt'; }
      const pr = q('#panel-root');
      const panelOpen = pr && pr.getBoundingClientRect().height > 20 && pr.children.length > 0;
      if (panelOpen) {
        const btns = [...pr.querySelectorAll('button, .btn')].filter(e => e.getClientRects().length);
        if (btns.length && Math.random() < 0.7) { btns[Math.floor(Math.random() * Math.min(btns.length, 5))].click(); return 'panel-btn'; }
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        return 'esc';
      }
      const m = Math.floor(Math.random() * 12);
      if (m < 3) {
        for (const s of ['#btn-mind', '#btn-ledger', '#btn-bio', '#btn-bag', '#btn-break']) if (vis(s)) return click(s) ? 'open ' + s : null;
      }
      if (m === 3) {
        const spots = [...document.querySelectorAll('.spot')].filter(e => e.getClientRects().length);
        if (spots.length) { spots[Math.floor(Math.random() * Math.min(spots.length, 4))].click(); return 'spot'; }
      }
      if (vis('#btn-year')) return click('#btn-year') ? 'year' : null;
      return null;
    })()`, 6000);
    if (r) actions++;
  };
  await sample();
  let lastSample = Date.now();
  while (Date.now() - start < SOAK_MIN * 60 * 1000) {
    if (sess.cdp.closed) break;
    try { await doAction(); } catch { errors++; }
    await sleep(SOAK_ACTION_MS);
    if (Date.now() - lastSample >= SOAK_INTERVAL * 1000) {
      try { await sample(); } catch { errors++; }
      lastSample = Date.now();
    }
  }
  await sample();
  return { url, samples: rows.length, actions, errors, csv: outCsv, meta: outMeta };
}

/* ------------------------------ 主流程 ------------------------------ */
async function main() {
  const startedAt = new Date().toISOString();
  const summary = { startedAt, base: BASE, task: TASK, out: OUT };
  let sess = null;
  const needBrowser = ['all', 'first', 'bundle', 'fps', 'matrix', 'network', 'soak'].includes(TASK);
  if (needBrowser) sess = await launchBrowser();
  try {
    if (TASK === 'static' || TASK === 'all') {
      if (!sess) sess = await launchBrowser();
      const s = await taskStatic(sess);
      summary.static = { distPresent: s.buildArtifacts.distPresent, assetsPresent: s.buildArtifacts.assetsPresent, head: s.git.head };
    }
    if (TASK === 'first' || TASK === 'all') {
      console.log('== first screen ==');
      const o = await taskFirst(sess);
      summary.first = o.summary;
    }
    if (TASK === 'bundle' || TASK === 'all') {
      console.log('== bundle ==');
      const o = await taskBundle(sess);
      summary.bundle = { perPage: o.perPage.map((p) => ({ page: p.page, resourceCount: p.resourceCount, transferKB: p.transferKB, decodedKB: p.decodedKB, errors: (p.errors || []).length })), union: { count: o.union.count, transferKB: o.union.transferKB, decodedKB: o.union.decodedKB }, discoveredAssets: o.discoveredAssets ? { count: o.discoveredAssets.count, totalBytes: o.discoveredAssets.totalBytes, missing: o.discoveredAssets.missing.length } : null };
    }
    if (TASK === 'fps' || TASK === 'all') {
      console.log('== fps ==');
      const o = await taskFps(sess);
      summary.fps = o.rows;
    }
    if (TASK === 'matrix' || TASK === 'all') {
      console.log('== matrix ==');
      const o = await taskMatrix(sess);
      summary.matrix = o.rows.map((r) => ({ page: r.page, viewport: r.viewport, overflowX: r.overflowX, overlapCount: r.overlapCount, overlaps: r.overlaps, smallTapCount: r.smallTapCount, offscreenCount: r.offscreenCount }));
    }
    if (TASK === 'network' || TASK === 'all') {
      console.log('== network ==');
      const o = await taskNetwork(sess);
      summary.network = o.rows;
    }
    if (TASK === 'soak') {
      console.log('== soak ==');
      const o = await taskSoak(sess);
      summary.soak = o;
    }
  } finally {
    if (sess) sess.kill();
  }
  summary.finishedAt = new Date().toISOString();
  writeJSON(path.join(RESULTS, 'summary.json'), summary);
  console.log('DONE', JSON.stringify({ task: TASK, results: RESULTS }));
}
main().catch((e) => {
  console.error('A18_FATAL', e?.stack || e);
  process.exit(1);
});
