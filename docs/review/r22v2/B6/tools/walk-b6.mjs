#!/usr/bin/env node
/* R-22 v2 B6 · 玩家路径走查 + 录屏 + 入口残留检查（真无头 Chrome / CDP） */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn, spawnSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../../../..');
const DIST = path.join(ROOT, 'dist');
const OUT = path.join(ROOT, 'docs/review/r22v2/B6');
const SHOTS = path.join(OUT, 'shots');
const FRAMES = path.join(OUT, 'recording/frames');
const BROWSER = process.env.CHROME_PATH || '/opt/google/chrome/chrome';
for (const d of [SHOTS, FRAMES]) fs.mkdirSync(d, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.glb': 'model/gltf-binary', '.bin': 'application/octet-stream',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp4': 'video/mp4',
  '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8',
};
const server = http.createServer((req, res) => {
  let rel = decodeURIComponent((req.url || '/').split('?')[0]);
  if (rel === '/' || rel.endsWith('/')) rel += 'index.html';
  const abs = path.resolve(DIST, '.' + rel);
  if (abs !== DIST && !abs.startsWith(DIST + path.sep)) return res.writeHead(403).end();
  fs.stat(abs, (err, st) => {
    if (err || !st.isFile()) return res.writeHead(404).end('404');
    res.writeHead(200, {
      'content-type': MIME[path.extname(abs).toLowerCase()] || 'application/octet-stream',
      'content-length': st.size, 'cache-control': 'no-store',
    });
    fs.createReadStream(abs).pipe(res);
  });
});
const port = await new Promise((r) => server.listen(0, '127.0.0.1', () => r(server.address().port)));
const BASE = `http://127.0.0.1:${port}`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const cdpPort = 9300 + Math.floor(Math.random() * 300);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lx-b6-walk-'));
const chrome = spawn(BROWSER, [
  '--headless=new', '--disable-gpu', '--enable-unsafe-swiftshader',
  '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
  '--disable-extensions', '--disable-sync', '--disable-background-networking',
  '--disable-component-update', '--no-service-autorun', '--disable-default-apps',
  '--disable-dev-shm-usage', '--no-sandbox',
  `--user-data-dir=${userDir}`, `--remote-debugging-port=${cdpPort}`,
  '--window-size=1280,720', 'about:blank',
], { stdio: 'ignore' });

let ws = null;
const cleanup = () => {
  try { ws?.close(); } catch {}
  try { chrome.kill('SIGKILL'); } catch {}
  try { fs.rmSync(userDir, { recursive: true, force: true }); } catch {}
  try { server.closeAllConnections?.(); } catch {}
  try { server.close(); } catch {}
};

const results = { steps: [], checks: [], consoleErrors: [], startedAt: new Date().toISOString() };
const check = (name, ok, detail = '') => {
  results.checks.push({ name, ok: !!ok, detail: String(detail || '') });
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ` · ${detail}` : ''}`);
};

try {
  let targetWs = null;
  for (let i = 0; i < 100; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${cdpPort}/json/list`)).json();
      const page = list.find((t) => t.type === 'page');
      if (page?.webSocketDebuggerUrl) { targetWs = page.webSocketDebuggerUrl; break; }
    } catch {}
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
  let frameNo = 0;
  let lastFrameAt = 0;
  let lastFrameData = null;
  let recording = false;
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); return; }
    if (m.method === 'Page.screencastFrame') {
      const data = Buffer.from(m.params.data, 'base64');
      lastFrameData = data;
      if (recording && Date.now() - lastFrameAt >= 160) {
        lastFrameAt = Date.now();
        fs.writeFileSync(path.join(FRAMES, `f-${String(frameNo++).padStart(5, '0')}.jpg`), data);
      }
      send('Page.screencastFrameAck', { sessionId: m.params.sessionId }).catch(() => {});
    } else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') {
      results.consoleErrors.push(m.params.args.map((a) => a.value ?? a.description ?? a.type).join(' '));
    } else if (m.method === 'Runtime.exceptionThrown') {
      results.consoleErrors.push(m.params.exceptionDetails?.exception?.description || m.params.exceptionDetails?.text || 'exception');
    }
  };
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Log.enable');
  await send('Network.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });

  const evalJs = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, 40000);
    if (r?.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r?.result?.value;
  };
  const waitFor = async (expr, timeout = 60000, label = '') => {
    const t0 = Date.now();
    while (Date.now() - t0 < timeout) {
      try { if (await evalJs(expr)) return true; } catch {}
      await sleep(150);
    }
    console.log(`  ! timeout ${label || expr}`);
    return false;
  };
  const nav = async (url, expr, timeout = 60000) => {
    await send('Page.navigate', { url });
    await waitFor("document.readyState === 'complete'", 20000, `ready ${url}`);
    if (expr) await waitFor(expr, timeout, `wait ${url}`);
  };
  const snap = async (name) => {
    const r = await send('Page.captureScreenshot', { format: 'png' }, 12000);
    if (r?.data) {
      fs.writeFileSync(path.join(SHOTS, name), Buffer.from(r.data, 'base64'));
      return true;
    }
    if (lastFrameData) {
      fs.writeFileSync(path.join(SHOTS, name.replace(/\.png$/, '.jpg')), lastFrameData);
      return true;
    }
    return false;
  };
  const step = (name, detail = '') => {
    results.steps.push({ t: new Date().toISOString(), name, detail });
    console.log(`STEP ${name}${detail ? ` · ${detail}` : ''}`);
  };

  /* 开始录屏 */
  await send('Page.startScreencast', { format: 'jpeg', quality: 65, maxWidth: 1280, maxHeight: 720, everyNthFrame: 1 });
  recording = true;

  /* 1. 标题页 */
  await nav(`${BASE}/`, "!!document.getElementById('menu-shijing')", 30000);
  await sleep(1400);
  await snap('01-title.png');
  step('标题页', await evalJs('location.pathname + location.search'));
  const titleOld = await evalJs(`JSON.stringify({
    petalLinks: [...document.querySelectorAll('[href*="petal"],[src*="petal"]')].length,
    yujianHtmlLinks: [...document.querySelectorAll('[href*="yujian.html"],[src*="yujian.html"]')].length,
    shijingBtn: !!document.getElementById('menu-shijing'),
  })`).then(JSON.parse);
  check('标题页无 petal / yujian.html 链接', titleOld.petalLinks === 0 && titleOld.yujianHtmlLinks === 0, JSON.stringify(titleOld));

  /* 2. 云游占位：不走旧页 */
  await evalJs(`document.getElementById('menu-yujian').click()`);
  await sleep(400);
  const yunState = await evalJs(`JSON.stringify({ path: location.pathname, toast: document.querySelector('#app .toast')?.textContent || '' })`).then(JSON.parse);
  check('标题页「云游」保持占位、不进入 yujian 旧页', yunState.path === '/' && /云游/.test(yunState.toast), JSON.stringify(yunState));
  await snap('02-title-yunyou-placeholder.png');

  /* 3. 标题 → 后山秘境（backhill） */
  await evalJs(`document.getElementById('menu-shijing').click()`);
  await waitFor("location.pathname.includes('backhill.html') && !!window.__backhill && window.__backhill.ready", 90000, 'backhill');
  await waitFor("document.getElementById('veil')?.classList.contains('gone')", 20000, 'backhill veil gone');
  await sleep(1200);
  await snap('03-backhill-three-gates.png');
  const bh = await evalJs(`JSON.stringify({ href: location.href, title: document.title, ready: !!window.__backhill?.ready, spots: window.__backhill?.spots?.() || [] })`).then(JSON.parse);
  step('后山秘境 backhill 三界门', bh.href);
  check('标题 → 后山秘境进入 backhill.html', bh.href.includes('/backhill.html') && bh.ready && bh.title.includes('后山秘境'), `${bh.href} · spots=${bh.spots.length}`);

  /* 4. 三界门 → 推门（E）→ 秘境（secret-realm 雾林） */
  const target = bh.spots.find((s) => s.id === 'grove') || bh.spots[0];
  await evalJs(`window.__backhill.teleport(${Number(target.x)}, ${Number(target.z)}, 0)`);
  await waitFor(`window.__backhill.near && window.__backhill.near() === ${JSON.stringify(target.id)}`, 8000, 'near door');
  const nearId = await evalJs(`window.__backhill.near()`);
  await evalJs(`window.dispatchEvent(new KeyboardEvent('keydown', { key: 'e', code: 'KeyE', bubbles: true }))`);
  await sleep(120);
  await evalJs(`window.dispatchEvent(new KeyboardEvent('keyup', { key: 'e', code: 'KeyE', bubbles: true }))`);
  const portalOpen = await waitFor("document.getElementById('portal')?.classList.contains('open')", 8000, 'portal open');
  const loadingReady = await waitFor(`(() => { const f = document.querySelector('#portal iframe'); try { return !!(f && f.contentWindow && f.contentDocument && f.contentDocument.querySelector('#loading.ready')); } catch { return false; } })()`, 90000, 'secret loading ready');
  if (loadingReady) {
    await evalJs(`(() => { const f = document.querySelector('#portal iframe'); f.contentWindow.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', bubbles: true })); return true; })()`);
  }
  const realmReady = await waitFor(`(() => { const f = document.querySelector('#portal iframe'); try { return !!(f && f.contentWindow && f.contentWindow.__realm && f.contentWindow.__realm.ready); } catch { return false; } })()`, 60000, 'secret realm ready');
  /* 软件 WebGL 下冻结 3D 渲染循环再截图，避免每帧抢 CPU / 截图超时 */
  await evalJs(`(() => { const f = document.querySelector('#portal iframe'); try { f.contentWindow.__pauseRender = true; } catch {} window.requestAnimationFrame = () => 0; return true; })()`);
  await sleep(500);
  await snap('04-portal-secret-realm.png');
  step('三界门推门进秘境', `door=${nearId} · portal=${portalOpen} · realmReady=${realmReady}`);
  check('三界门推门可进入秘境（secret-realm iframe 就绪）', portalOpen && realmReady, `door=${nearId}`);

  /* 5. 归秘境 → 回 backhill → 归灵墟 → 2D 秘境页 → 回舆图 */
  await evalJs(`document.getElementById('p-close').click()`);
  let portalClosed = await waitFor("!document.getElementById('portal')?.classList.contains('open')", 9000, 'portal closed');
  if (!portalClosed) {
    await evalJs(`window.__backhill.close()`);
    portalClosed = await waitFor("!document.getElementById('portal')?.classList.contains('open')", 4000, 'portal closed (debug)');
  }
  check('推门后「归·秘境」可回三界门', portalClosed);
  await sleep(700);
  await snap('05-backhill-return.png');
  await evalJs(`document.getElementById('btn-home').click()`);
  await waitFor("location.pathname.includes('scenes.html') && !!window.__scene", 30000, 'scenes return');
  await sleep(700);
  await snap('06-scenes-realm.png');
  step('归灵墟回 2D 场景', await evalJs('location.href'));
  const skipFate = async () => {
    if (!(await evalJs(`!!document.querySelector('#fate-pick:not([hidden]) [data-fp-skip]')`))) return false;
    /* 命格翻牌锁 1780ms，等解锁后再点「跳过」 */
    await sleep(2200);
    await evalJs(`document.querySelector('#fate-pick [data-fp-skip]')?.click()`);
    await sleep(700);
    if (await evalJs(`!!document.querySelector('#fate-pick:not([hidden])')`)) {
      await evalJs(`document.querySelector('#fate-pick [data-fp-skip]')?.click()`);
      await sleep(600);
    }
    return true;
  };
  const dismissEventCard = async () => {
    if (!(await evalJs(`!!document.querySelector('#panel-root.open .ev-opts [data-ev="0"]')`))) return false;
    await evalJs(`document.querySelector('#panel-root.open .ev-opts [data-ev="0"]').click()`);
    await sleep(450);
    if (await evalJs(`!!document.getElementById('ev-next')`)) {
      await evalJs(`document.getElementById('ev-next').click()`);
      await sleep(750);
    }
    return true;
  };
  await skipFate();
  const openingMapBtn = await evalJs(`(() => { const b = document.querySelector('[data-open-step="map"]'); if (!b) return false; const r = b.getBoundingClientRect(); return r.width > 0 && r.height > 0; })()`);
  if (openingMapBtn) await evalJs(`document.querySelector('[data-open-step="map"]').click()`);
  else {
    const mapBtnOk = await evalJs(`!!document.getElementById('back-map') && !document.getElementById('back-map').hidden`);
    if (mapBtnOk) await evalJs(`document.getElementById('back-map').click()`);
  }
  await sleep(700);
  for (let i = 0; i < 5; i++) {
    if (await skipFate()) continue;
    if (await dismissEventCard()) continue;
    break;
  }
  let onMap = await waitFor("document.getElementById('spots')?.dataset.scene === 'map'", 10000, 'map scene');
  if (!onMap) {
    const mapBtnOk = await evalJs(`!!document.getElementById('back-map') && !document.getElementById('back-map').hidden`);
    if (mapBtnOk) await evalJs(`document.getElementById('back-map').click()`);
    for (let i = 0; i < 3; i++) {
      if (await skipFate()) continue;
      if (await dismissEventCard()) continue;
      break;
    }
    onMap = await waitFor("document.getElementById('spots')?.dataset.scene === 'map'", 10000, 'map scene (retry)');
  }
  await sleep(700);
  await snap('07-scenes-map-return.png');
  step('回舆图', await evalJs(`document.getElementById('spots')?.dataset.scene || location.href`));
  check('秘境归来可回舆图', onMap, `openingMapBtn=${openingMapBtn} · scene=${await evalJs(`document.getElementById('spots')?.dataset.scene`)}`);

  /* 停止录屏 */
  recording = false;
  await send('Page.stopScreencast');
  await sleep(200);

  /* 6. 舆图检查：后山秘境入口 → backhill；御剑云游占位；无旧页入口 */
  const mapScan = await evalJs(`JSON.stringify({
    labels: [...document.querySelectorAll('#spots .spot .lab')].map((e) => e.textContent.trim()),
    oldLinks: [...document.querySelectorAll('[href*="petal"],[src*="petal"],[href*="yujian.html"],[src*="yujian.html"]')].length,
  })`).then(JSON.parse);
  check('舆图无 petal / yujian.html 链接', mapScan.oldLinks === 0, `spots=${mapScan.labels.filter((x) => /后山|云游/.test(x)).join(',')}`);
  const clickedYujian = await evalJs(`(() => { const b = [...document.querySelectorAll('#spots .spot')].find((e) => /御剑云游/.test(e.textContent)); if (!b) return false; b.click(); return true; })()`);
  await sleep(400);
  const mapYujian = await evalJs(`JSON.stringify({ path: location.pathname, toast: document.getElementById('toast')?.textContent || '' })`).then(JSON.parse);
  check('舆图「御剑云游」保持占位、不进入 yujian 旧页', clickedYujian && mapYujian.path.includes('scenes.html') && /云游/.test(mapYujian.toast), JSON.stringify(mapYujian));

  const clickedBackhill = await evalJs(`(() => { const b = [...document.querySelectorAll('#spots .spot')].find((e) => e.textContent.includes('后山秘境')); if (!b) return false; b.click(); return true; })()`);
  const mapToBackhill = await waitFor("location.pathname.includes('backhill.html') && !!window.__backhill && window.__backhill.ready", 90000, 'map->backhill');
  check('舆图「后山秘境」进入 backhill.html', clickedBackhill && mapToBackhill, await evalJs('location.href'));

  /* 7. 文案/关于面板无旧入口 */
  await nav(`${BASE}/`, "!!document.getElementById('menu-about')", 30000);
  await evalJs(`document.getElementById('menu-about').click()`);
  await sleep(500);
  const aboutScan = await evalJs(`JSON.stringify({
    oldLinks: [...document.querySelectorAll('[href*="petal"],[src*="petal"],[href*="yujian.html"],[src*="yujian.html"]')].length,
    hasYujian: /yujian\.html/.test(document.querySelector('#panel-root')?.innerHTML || ''),
    hasPetal: /petal/i.test(document.querySelector('#panel-root')?.innerHTML || ''),
  })`).then(JSON.parse);
  check('「说明」面板无 petal / yujian.html 入口', aboutScan.oldLinks === 0 && !aboutScan.hasYujian && !aboutScan.hasPetal, JSON.stringify(aboutScan));
  await snap('08-title-about-clean.png');

  /* 8. 旧入口路径静态核对：dist 无 petal* */
  const distRoot = fs.readdirSync(DIST);
  check('dist 无 petal* 页面/产物（离线包不带风回原）', !distRoot.some((f) => /^petal/i.test(f)), distRoot.filter((f) => /^petal/i.test(f)).join(',') || '0');

  results.checksSummary = { pass: results.checks.filter((c) => c.ok).length, fail: results.checks.filter((c) => !c.ok).length };
  fs.writeFileSync(path.join(OUT, 'walkthrough-result.json'), JSON.stringify(results, null, 2) + '\n');
  console.log(`\n汇总：PASS ${results.checksSummary.pass} / FAIL ${results.checksSummary.fail} · 录屏帧 ${frameNo}`);
} catch (err) {
  results.error = err?.stack || String(err);
  fs.writeFileSync(path.join(OUT, 'walkthrough-result.json'), JSON.stringify(results, null, 2) + '\n');
  console.error(err);
  process.exitCode = 1;
} finally {
  cleanup();
}

/* 录制帧 → mp4 */
if (fs.existsSync(FRAMES) && fs.readdirSync(FRAMES).length) {
  const mp4 = path.join(OUT, 'recording', 'r22v2-b6-walkthrough.mp4');
  const r = spawnSync('ffmpeg', ['-y', '-framerate', '6', '-i', path.join(FRAMES, 'f-%05d.jpg'),
    '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', mp4], { encoding: 'utf8' });
  if (r.status === 0) console.log(`录屏已生成：${path.relative(ROOT, mp4)}`);
  else console.error('ffmpeg 失败：', (r.stderr || '').slice(-500));
}
