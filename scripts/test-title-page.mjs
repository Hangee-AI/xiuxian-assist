/**
 * 灵墟 · W7-A3 标题页 2.0 验收脚本（无第三方依赖，Node 内置 fetch / WebSocket + 无头 Chrome CDP）
 * ------------------------------------------------------------
 * 检查：三帧主视觉（山门/云游/后山）挂载与慢推交叉淡入、标题/副标呼吸、
 *       八项菜单、hover 音效触发、命簿面板内存档入口、旧链接与 ?from= 兼容、
 *       1440 / 390 无横向滚动、首屏可见 ≤1.5s、无 JS error / 资源 404（不含已知缺视频）。
 *
 * 用法：
 *   npx vite build && node scripts/test-title-page.mjs
 *   node scripts/test-title-page.mjs --base http://127.0.0.1:4173 --json
 *   node scripts/test-title-page.mjs --browser /opt/google/chrome/chrome
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const argValue = (flag, def = '') => {
  const i = argv.indexOf(flag);
  return i >= 0 ? argv[i + 1] : def;
};
const AS_JSON = argv.includes('--json');
const DIST = path.resolve(argValue('--dist', '') || path.join(root, 'dist'));
import { resolveBrowser, BROWSER_HINT } from './lib/browser-env.mjs';
const BROWSER = resolveBrowser(argValue('--browser') || '');
if (!BROWSER) { console.error(BROWSER_HINT); process.exit(1); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.webp': 'image/webp', '.woff2': 'font/woff2',
  '.mp4': 'video/mp4', '.txt': 'text/plain; charset=utf-8',
};

let server = null;
let BASE = argValue('--base', '').replace(/\/$/, '');
if (!BASE) {
  if (!fs.existsSync(path.join(DIST, 'index.html'))) {
    console.error('缺少 dist/index.html，请先运行 npx vite build');
    process.exit(1);
  }
  server = http.createServer((req, res) => {
    let rel = decodeURIComponent((req.url || '/').split('?')[0]);
    if (rel === '/' || rel.endsWith('/')) rel += 'index.html';
    const abs = path.resolve(DIST, '.' + rel);
    if (abs !== DIST && !abs.startsWith(DIST + path.sep)) return res.writeHead(403).end();
    fs.stat(abs, (err, st) => {
      if (err || !st.isFile()) return res.writeHead(404).end();
      res.writeHead(200, {
        'content-type': MIME[path.extname(abs).toLowerCase()] || 'application/octet-stream',
        'content-length': st.size,
        'cache-control': 'no-store',
      });
      fs.createReadStream(abs).pipe(res);
    });
  });
  const port = await new Promise((r) => server.listen(0, '127.0.0.1', () => r(server.address().port)));
  BASE = `http://127.0.0.1:${port}`;
}

let pass = 0;
let fail = 0;
const results = [];
const check = (name, ok, note = '') => {
  if (ok) pass += 1; else fail += 1;
  results.push({ name, ok: !!ok, note });
  if (!AS_JSON) console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${note ? ` · ${note}` : ''}`);
};

class Cdp {
  static async launch({ width, height, mobile = false, reducedMotion = false }) {
    const cdpPort = 9600 + Math.floor(Math.random() * 2000);
    const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lx-a3-'));
    const chrome = spawn(BROWSER, [
      '--headless=new', '--disable-gpu', '--enable-unsafe-swiftshader', '--hide-scrollbars',
      '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-sync',
      '--disable-background-networking', '--disable-component-update', '--no-service-autorun',
      '--disable-default-apps', '--disable-dev-shm-usage', '--no-sandbox', '--mute-audio',
      `--user-data-dir=${userDir}`, `--remote-debugging-port=${cdpPort}`,
      `--window-size=${width},${height}`, 'about:blank',
    ], { stdio: 'ignore' });
    let targetWs = null;
    for (let i = 0; i < 100; i++) {
      try {
        const list = await (await fetch(`http://127.0.0.1:${cdpPort}/json/list`)).json();
        const page = list.find((t) => t.type === 'page');
        if (page?.webSocketDebuggerUrl) { targetWs = page.webSocketDebuggerUrl; break; }
      } catch { /* 等 Chrome */ }
      await sleep(120);
    }
    if (!targetWs) { try { chrome.kill('SIGKILL'); } catch {} throw new Error('Chrome CDP 未就绪'); }
    const ws = new WebSocket(targetWs);
    await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
    const ctx = new Cdp(ws, chrome, userDir);
    ctx.pageErrors = [];
    ctx.httpErrors = [];
    ws.onmessage = (ev) => {
      const m = JSON.parse(ev.data);
      if (m.id && ctx.pending.has(m.id)) { ctx.pending.get(m.id)(m.result); ctx.pending.delete(m.id); return; }
      if (m.method === 'Runtime.exceptionThrown') {
        ctx.pageErrors.push(m.params.exceptionDetails?.exception?.description || m.params.exceptionDetails?.text || 'exception');
      } else if (m.method === 'Network.responseReceived') {
        const r = m.params.response;
        if (r.status >= 400) ctx.httpErrors.push(`${r.status} ${r.url.replace(BASE, '')}`);
      }
    };
    await ctx.send('Page.enable');
    await ctx.send('Runtime.enable');
    await ctx.send('Network.enable');
    await ctx.send('Network.setCacheDisabled', { cacheDisabled: true });
    await ctx.send('Network.clearBrowserCache');
    await ctx.send('Emulation.setDeviceMetricsOverride', {
      width, height, deviceScaleFactor: 1, mobile,
    });
    if (mobile) await ctx.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
    if (reducedMotion) {
      await ctx.send('Emulation.setEmulatedMedia', {
        features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
      });
    }
    await ctx.send('Page.addScriptToEvaluateOnNewDocument', {
      source: `(() => {
        try { localStorage.setItem('lingxu.hint.yujian.v1', '1'); } catch {}
        try { localStorage.setItem('lingxu.legal.v1', JSON.stringify({ healthSeen: 1, ageSeen: 1 })); } catch {}
      })();`,
    });
    return ctx;
  }
  constructor(ws, chrome, userDir) {
    this.ws = ws; this.chrome = chrome; this.userDir = userDir;
    this.id = 0; this.pending = new Map();
  }
  send(method, params = {}, timeout = 20000) {
    return new Promise((resolve) => {
      const n = ++this.id;
      const timer = setTimeout(() => { this.pending.delete(n); resolve(undefined); }, timeout);
      this.pending.set(n, (v) => { clearTimeout(timer); resolve(v); });
      this.ws.send(JSON.stringify({ id: n, method, params }));
    });
  }
  async eval(expression) {
    const r = await this.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }, 10000);
    return r?.result?.value;
  }
  async json(expression) {
    const v = await this.eval(`JSON.stringify(${expression})`);
    try { return JSON.parse(v || 'null'); } catch { return null; }
  }
  async goto(url, waitMs = 150) {
    await this.send('Page.navigate', { url });
    await this.waitFor(`document.readyState === 'complete' || document.readyState === 'interactive'`, 10000);
    await sleep(waitMs);
  }
  async waitFor(expr, timeout = 8000) {
    const end = Date.now() + timeout;
    while (Date.now() < end) {
      try { if (await this.eval(`!!(${expr})`)) return true; } catch { /* 跳转中 */ }
      await sleep(60);
    }
    return false;
  }
  async clickAt(x, y) {
    await this.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
    await this.send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
    await this.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
  }
  async waitPaint(timeout = 3000) {
    const end = Date.now() + timeout;
    while (Date.now() < end) {
      try { if (await this.eval(`performance.getEntriesByType('paint').some(p => p.name === 'first-contentful-paint')`)) return true; } catch { /* 跳转中 */ }
      await sleep(80);
    }
    return false;
  }
  async hoverAt(x, y) {
    await this.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x - 2, y: y - 2 });
    await this.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
    await sleep(80);
  }
  async close() {
    try { this.ws.close(); } catch {}
    try { this.chrome.kill('SIGKILL'); } catch {}
    try { fs.rmSync(this.userDir, { recursive: true, force: true }); } catch {}
  }
}

const IGNORE_HTTP = [/assets\/video\/intro-a-poster\.jpg/, /assets\/hero\/hero_face\.png/];
const realHttpErrors = (list) => list.filter((u) => !IGNORE_HTTP.some((re) => re.test(u)));

const main = async () => {
  const summary = {};

  /* ---------- 1) 桌面 1440：首屏 / 三帧 / 菜单 / hover / 面板 ---------- */
  {
    const c = await Cdp.launch({ width: 1440, height: 900 });
    try {
      await c.goto(`${BASE}/`, 300);
      await c.waitFor(`!!document.getElementById('menu-new')`, 8000);
      await c.waitFor(`window.__titleA3 && window.__titleA3.bgId === 'title-r33'`, 5000);
      /* R-26：first-contentful-paint 条目要等首帧真正画完才由浏览器异步派发；frames 就绪时可能还没派发（读到 0ms 误判）。等条目出现再读，阈值不变。 */
      await c.waitPaint();
      const first = await c.json(`(() => {
        const fcp = performance.getEntriesByType('paint').find(p => p.name === 'first-contentful-paint');
        const t = document.querySelector('.intro-title');
        const rect = t?.getBoundingClientRect();
        const cs = t ? getComputedStyle(t) : null;
        const art = document.querySelector('#title-r33-art');
        const stage = document.querySelector('.title-r33-stage');
        const mists = [...document.querySelectorAll('#title-bg .title-r33-mist')];
        const glow = document.querySelector('#title-bg .title-r33-glow');
        const bgHtml = document.getElementById('title-bg')?.innerHTML || '';
        return {
          fcp: Math.round(fcp?.startTime || 0),
          titleVisible: !!t && !!rect && rect.width > 0 && rect.height > 0 && cs.visibility !== 'hidden' && Number(cs.opacity || 1) > 0,
          titleText: t?.textContent.trim(),
          menu: [...document.querySelectorAll('.title-menu .title-item .ti-cn')].map(x => x.textContent.trim()),
          secondary: [...document.querySelectorAll('.title-secondary button')].map(x => x.textContent.trim()),
          frames: window.__titleA3.frames,
          active: window.__titleA3.active,
          bgSrc: art?.currentSrc || art?.getAttribute('src') || '',
          bgState: art ? {complete:art.complete,nw:art.naturalWidth,ready:art.classList.contains('ready')} : null,
          pictures: document.querySelectorAll('#title-bg picture.title-r33-pic').length,
          tbFrames: document.querySelectorAll('.tb-frame').length,
          mistCount: mists.length,
          mistsLoaded: mists.every(e => (getComputedStyle(e).backgroundImage || '').includes('title-r33-mist')),
          mistAnims: mists.map(e => getComputedStyle(e).animationName),
          mistDurs: mists.map(e => getComputedStyle(e).animationDuration),
          stageAnim: stage ? getComputedStyle(stage).animationName : '',
          stageDur: stage ? getComputedStyle(stage).animationDuration : '',
          glowAnim: glow ? getComputedStyle(glow).animationName : '',
          hasLqip: (stage ? getComputedStyle(stage).backgroundImage : '').includes('data:image/webp;base64,'),
          oldInBg: /gate-v2|gate-lite|keyart-v3-a|keyart-title/.test(bgHtml),
          oldInPage: /gate-v2|gate-lite|keyart-v3-a|keyart-title/.test(document.documentElement.innerHTML),
          titleFont: cs?.fontFamily || '',
          signature: document.querySelector('.title-signature')?.textContent.trim() || '',
          wordmark: t?.dataset.wordmark || '',
          scrollW: document.documentElement.scrollWidth,
          innerW: innerWidth,
          hasSavesMenu: !!document.getElementById('menu-saves'),
          titleAnim: getComputedStyle(t).animationName,
          subtitleAnim: getComputedStyle(document.querySelector('.intro-sub')).animationName,
        };
      })()`);
      summary.desktop = first;
      check('1440 首屏可见 ≤1.5s', first.fcp > 0 && first.fcp <= 1500, `FCP ${first.fcp}ms`);
      check('1440 标题「灵墟」可见', first.titleVisible && first.titleText === '灵墟');
      check('1440 新视角主视觉挂载（title-r33 横版）', JSON.stringify(first.frames) === JSON.stringify(['title-r33']) && /title-r33-landscape\.webp/.test(first.bgSrc) && first.pictures === 1 && first.tbFrames === 0, `${first.frames.join(',')} · ${first.bgSrc}`);
      check('1440 新主视觉加载完成（LQIP 首帧 + 静图 ready）', first.bgState?.complete === true && first.bgState?.nw > 1000 && first.bgState?.ready === true && first.hasLqip === true, `${JSON.stringify(first.bgState)} / lqip=${first.hasLqip}`);
      check('1440 2.5D 动效：镜头缓推 15s + 3 层雾带漂移 + 暖灯呼吸',
        first.stageAnim === 'r33Push' && /^15s$/.test(first.stageDur) && first.mistCount === 3 && first.mistsLoaded === true
        && JSON.stringify(first.mistAnims) === JSON.stringify(['r33DriftL', 'r33DriftR', 'r33DriftL'])
        && first.glowAnim === 'r33Glow',
        `push=${first.stageAnim}/${first.stageDur} mist=${first.mistAnims.join(',')}/${first.mistDurs.join(',')} glow=${first.glowAnim}`);
      check('1440 首页无旧图引用（gate-v2 / gate-lite / keyart-v3-a / keyart-title）', first.oldInBg === false && first.oldInPage === false);
      check('1440 标题用马善政字标，旁注「马善政 题」', /Lingxu Title A|Ma Shan Zheng/i.test(first.titleFont) && first.signature === '马善政 题' && first.wordmark === 'MaShanZheng', `${first.titleFont} / ${first.signature}`);
      check('1440 菜单=继续命途/新开一世 + 八项副菜单（含云游/后山/命簿/存档/设置/说明/制作名单/分享卡）',
        JSON.stringify(first.menu) === JSON.stringify(['继续命途', '新开一世'])
        && JSON.stringify(first.secondary) === JSON.stringify(['存档', '设置', '说明', '制作名单', '分享卡', '命簿', '云游 · 御剑', '后山秘境']),
        `${first.menu.join('/')} | ${first.secondary.join('/')}`);
      check('1440 无横向滚动', first.scrollW === first.innerW, `${first.scrollW}/${first.innerW}`);
      check('1440 标题/副标入场动画仍在', /titleBreath/.test(first.titleAnim) && /titleSubBreath/.test(first.subtitleAnim), `${first.titleAnim}/${first.subtitleAnim}`);

      /* R-33 首页固定单张新主视觉：等一秒仍不换图、不轮换 */
      const before = await c.eval(`window.__titleA3.active`);
      await sleep(1200);
      const after = await c.eval(`window.__titleA3.active`);
      check('首页固定 R-33 新主视觉，不轮换', before === 'title-r33' && after === 'title-r33' && await c.eval(`window.__titleA3.cyclable === false`), `${before} → ${after}`);

      /* hover 音效：先手势解锁音频，再悬停菜单按钮 */
      await c.clickAt(16, 16);
      await c.eval(`document.getElementById('menu-more')?.click()`);
      await sleep(220);
      const box = await c.json(`(() => { const b = document.getElementById('menu-settings').getBoundingClientRect(); return {x: b.left + b.width/2, y: b.top + b.height/2}; })()`);
      const hoverBefore = await c.eval(`window.__titleA3.hoverPlays()`);
      await c.hoverAt(box.x, box.y);
      const hoverAfter = await c.eval(`window.__titleA3.hoverPlays()`);
      check('hover 菜单触发音效（hoverPlays +1）', hoverAfter > hoverBefore, `${hoverBefore} → ${hoverAfter}`);

      /* 面板：命簿内含「存档 · 三档」、设置/说明/制作名单可开 */
      await c.eval(`document.getElementById('menu-ledger').click()`);
      await c.waitFor(`document.querySelector('#panel-root.open .panel')`, 4000);
      const ledgerTitle = await c.eval(`document.querySelector('#panel-root .panel-title')?.textContent.trim()`);
      const ledgerSaves = await c.eval(`!!document.getElementById('ledger-saves')`);
      await c.eval(`document.getElementById('ledger-saves')?.click()`);
      await sleep(300);
      const savesTitle = await c.eval(`document.querySelector('#panel-root .panel-title')?.textContent.trim()`);
      await c.eval(`document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))`);
      await sleep(200);
      const panelClosed = await c.eval(`!document.getElementById('panel-root').classList.contains('open')`);
      check('命簿面板可开且含「存档 · 三档」入口', ledgerTitle === '命簿' && ledgerSaves && /存档/.test(savesTitle || '') && panelClosed,
        `${ledgerTitle} → ${savesTitle} → closed=${panelClosed}`);

      for (const [id, title] of [['menu-settings', '设置'], ['menu-about', '说明'], ['menu-credits', '制作名单']]) {
        await c.eval(`document.getElementById('${id}').click()`);
        await c.waitFor(`document.querySelector('#panel-root.open .panel')`, 4000);
        const got = await c.eval(`document.querySelector('#panel-root .panel-title')?.textContent.trim()`);
        await c.eval(`document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))`);
        await sleep(160);
        check(`${title}面板可开`, got === title, `${got}`);
      }

      check('1440 无 JS 异常', c.pageErrors.length === 0, c.pageErrors.slice(0, 3).join(' | '));
      check('1440 无资源 404（除已知缺视频）', realHttpErrors(c.httpErrors).length === 0, realHttpErrors(c.httpErrors).slice(0, 3).join(' | '));
    } finally { await c.close(); }
  }

  /* ---------- 2) 390：布局 / 无横向滚动 / 触控尺寸 / 首屏 ---------- */
  {
    const c = await Cdp.launch({ width: 390, height: 844, mobile: true });
    try {
      await c.goto(`${BASE}/`, 300);
      await c.waitFor(`window.__titleA3 && window.__titleA3.bgId === 'title-r33'`, 5000);
      await c.eval(`document.getElementById('menu-more')?.click()`);
      await sleep(220);
      await c.waitPaint();
      const m = await c.json(`(() => {
        const fcp = performance.getEntriesByType('paint').find(p => p.name === 'first-contentful-paint');
        const btns = [...document.querySelectorAll('.title-secondary button')].map(b => { const r=b.getBoundingClientRect(); return {id:b.id, w:Math.round(r.width), h:Math.round(r.height)}; });
        const art = document.querySelector('#title-r33-art');
        const mists = [...document.querySelectorAll('#title-bg .title-r33-mist')];
        return {
          fcp: Math.round(fcp?.startTime || 0),
          frames: window.__titleA3.frames,
          bgSrc: art?.currentSrc || art?.getAttribute('src') || '',
          artReady: !!art?.classList.contains('ready'),
          mistsV: mists.every(e => /-v\.webp/.test(getComputedStyle(e).backgroundImage)),
          mistAnims: mists.map(e => getComputedStyle(e).animationName),
          scrollW: document.documentElement.scrollWidth,
          innerW: innerWidth,
          minBtnH: Math.min(...btns.map(b => b.h)),
          titleFs: getComputedStyle(document.querySelector('.intro-title')).fontSize,
          menu: [...document.querySelectorAll('.title-menu .title-item')].map(x => { const r=x.getBoundingClientRect(); return Math.round(r.height); }),
          primaryTextColor: getComputedStyle(document.querySelector('#menu-new .ti-cn')).color,
          primaryBg: getComputedStyle(document.querySelector('#menu-new')).backgroundImage,
        };
      })()`);
      summary.mobile = m;
      check('390 首屏可见 ≤1.5s', m.fcp > 0 && m.fcp <= 1500, `FCP ${m.fcp}ms`);
      check('390 新视角竖版主视觉挂载（title-r33-portrait）', JSON.stringify(m.frames) === JSON.stringify(['title-r33']) && /title-r33-portrait\.webp/.test(m.bgSrc) && m.artReady === true, `${m.frames.join(',')} · ${m.bgSrc}`);
      check('390 三层雾带用竖版贴图且仍在漂移', m.mistsV === true && JSON.stringify(m.mistAnims) === JSON.stringify(['r33DriftL', 'r33DriftR', 'r33DriftL']), `${m.mistsV} / ${m.mistAnims.join(',')}`);
      check('390 无横向滚动', m.scrollW === m.innerW, `${m.scrollW}/${m.innerW}`);
      check('390 触控目标 ≥44px（副菜单 / 主按钮）', m.minBtnH >= 44 && Math.min(...m.menu) >= 44, `sec>${m.minBtnH} main>${Math.min(...m.menu)}`);
      check('390 主按钮字色/底（H2 定稿 A：暖白字 + 暗金渐层底）',
        /rgb\(247, 239, 225\)/.test(m.primaryTextColor) && /linear-gradient/.test(m.primaryBg),
        `${m.primaryTextColor} · ${String(m.primaryBg).slice(0, 64)}`);
      check('390 无 JS 异常', c.pageErrors.length === 0, c.pageErrors.slice(0, 2).join(' | '));
    } finally { await c.close(); }
  }

  /* ---------- 3) 减少动效：不轮换 / 不做慢推 ---------- */
  {
    const c = await Cdp.launch({ width: 1440, height: 900, reducedMotion: true });
    try {
      await c.goto(`${BASE}/`, 300);
      await c.waitFor(`window.__titleA3 && window.__titleA3.bgId === 'title-r33'`, 5000);
      const r = await c.json(`(() => {
        const stage = document.querySelector('.title-r33-stage');
        const mists = [...document.querySelectorAll('#title-bg .title-r33-mist')];
        const glow = document.querySelector('#title-bg .title-r33-glow');
        return {
          active: window.__titleA3.active,
          cyclable: window.__titleA3.cyclable,
          titleAnim: getComputedStyle(document.querySelector('.intro-title')).animationName,
          stageAnim: getComputedStyle(stage).animationName,
          stageTransform: getComputedStyle(stage).transform,
          mistAnims: mists.map(e => getComputedStyle(e).animationName),
          glowAnim: getComputedStyle(glow).animationName,
        };
      })()`);
      await sleep(600);
      const activeLater = await c.eval(`window.__titleA3.active`);
      check('prefers-reduced-motion：镜头/雾带/暖光/标题全部停动，保持静图 scale 1.03',
        r.active === 'title-r33' && activeLater === 'title-r33' && r.cyclable === false && r.titleAnim === 'none'
        && r.stageAnim === 'none' && r.glowAnim === 'none' && r.mistAnims.every(a => a === 'none')
        && String(r.stageTransform || '').startsWith('matrix(1.03, 0, 0, 1.03'),
        JSON.stringify({ ...r, activeLater }));
    } finally { await c.close(); }
  }

  /* ---------- 4) 旧链接与 ?from= 兼容 ---------- */
  {
    const c = await Cdp.launch({ width: 1440, height: 900 });
    try {
      await c.goto(`${BASE}/?from=yujian`, 200);
      const fromVal = await c.eval(`document.documentElement.dataset.from`);
      const menuOk = await c.eval(`!!document.getElementById('menu-new')`);
      check('?from=yujian 兼容：页面正常且记录来源', fromVal === 'yujian' && menuOk, `data-from=${fromVal}`);

      await c.goto(`${BASE}/?intro=1`, 200);
      check('?intro=1 旧链接可打开标题页', await c.eval(`!!document.getElementById('menu-new')`));

      /* 路由检查只关心 URL：拦掉目标页的大 bundle，避免无头环境被 3D 页解析拖慢 */
      await c.send('Network.setBlockedURLs', { urls: ['*shijing.js*', '*yujian.js*', '*scenes.js*', '*pano.js*', '*pfx-lite.js*'] });
      await c.goto(`${BASE}/?from=index#auto`, 100);
      const autoOk = await c.waitFor(`location.pathname.endsWith('/panorama.html')`, 8000);
      check('#auto 旧链接仍自动进入 panorama.html', autoOk, await c.eval(`location.pathname`));
      await c.send('Page.navigate', { url: 'about:blank' });

      /* 云游 / 后山 / 新开一世 入口路由（H3：新开一世先过山门全景 panorama.html?first=1） */
      for (const [id, want, hold] of [
        ['menu-yujian', 'yujian', 240],
        ['menu-shijing', 'shijing', 380],
        ['menu-new', 'panorama', 200],
      ]) {
        await c.goto(`${BASE}/`, 150);
        await c.waitFor(`!!document.getElementById('menu-new')`, 5000);
        await c.eval(`document.getElementById('${id}').click()`);
        const ok = await c.waitFor(`location.pathname.includes('/${want}')`, 8000);
        const href = await c.eval(`location.href`);
        await c.send('Page.navigate', { url: 'about:blank' });
        await sleep(80);
        const suffixOk = id === 'menu-yujian' ? /\?from=index/.test(href || '')
          : id === 'menu-shijing' ? /\?from=index/.test(href || '')
          : /\?first=1/.test(href || '');
        check(`${id} 入口路由正确（${want}${id === 'menu-new' ? '?first=1' : '?from=index'}）`, ok && suffixOk, href);
        void hold;
      }
    } finally { await c.close(); }
  }

  try { server?.close(); } catch {}
  if (AS_JSON) {
    console.log(JSON.stringify({ generatedAt: new Date().toISOString(), base: BASE, pass, fail, results, summary }, null, 2));
  } else {
    console.log(`\n================ 汇总 ================\nPASS ${pass} · FAIL ${fail}`);
    if (!fail) console.log('W7-A3 标题页 2.0 验收通过。');
  }
  process.exit(fail ? 1 : 0);
};

main().catch((e) => {
  console.error(e);
  try { server?.close(); } catch {}
  process.exit(1);
});
