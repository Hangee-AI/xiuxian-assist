/* A-12 · 线上首分钟取证（无依赖，Node>=22 内置 WebSocket）
 * 用干净 profile 直接打开「叩门入宗」实际跳转的 URL（?scene=map），
 * 复现新档首分钟：是否有开场/引导、第一个事件卡何时来、HUD 有多少入口。
 *
 * 运行：node out/A-12/live-probe.mjs
 * 输出：JSON（stdout）+ live-deeplink-t3.png / live-deeplink-62s.png
 * 退出码：0 = 两个采样点都拿到；1 = 页面没起来
 */
import { spawn } from 'node:child_process';
import { writeFileSync, rmSync } from 'node:fs';

const PORT = 9334;
const BASE = `http://127.0.0.1:${PORT}`;
const PROFILE = `/tmp/a12-probe-${Date.now()}`;
const URL0 = 'https://xiuxian1-a10.pages.dev/scenes.html?scene=map';
const OUT = 'out/A-12';

try { rmSync(PROFILE, { recursive: true, force: true }); } catch { /* ignore */ }
const proc = spawn('/opt/google/chrome/chrome', [
  '--headless=new', `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${PROFILE}`, '--no-sandbox', '--disable-gpu',
  '--disable-dev-shm-usage', '--hide-scrollbars', '--window-size=1440,900', 'about:blank',
], { stdio: 'ignore', detached: true });
proc.unref();

for (let i = 0; i < 80; i++) {
  try { const r = await fetch(`${BASE}/json/version`); if (r.ok) break; } catch { /* retry */ }
  await new Promise((r) => setTimeout(r, 250));
}

const tab = await (await fetch(`${BASE}/json/new?${encodeURIComponent(URL0)}`, { method: 'PUT' })).json();
const ws = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let id = 0;
const pending = new Map();
ws.onmessage = (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.rej(new Error(JSON.stringify(m.error))) : p.res(m.result); }
};
const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
const evalJs = async (expr) => {
  const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) return { __err: r.exceptionDetails.text };
  return r.result.value;
};
const shot = async (p) => writeFileSync(p, Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

await send('Page.enable');
await send('Runtime.enable');
await wait(4000);

const snap = () => evalJs(`(() => {
  const q = (s) => document.querySelector(s);
  const panel = q('#panel') || q('.panel-root') || document.getElementById('panel');
  const ev = q('.ev-panel');
  const opts = document.querySelectorAll('.ev-opts .lx-opt, .ev-opts .btn');
  const guideOpen = !!q('[data-pid="guide"]') || (panel && panel.dataset && panel.dataset.pid === 'guide');
  return {
    url: location.href,
    year: (q('#r-age') || {}).textContent || '',
    left: (q('#r-left') || {}).textContent || '',
    dockLabel: (q('#dock-next-label') || {}).textContent || '',
    dockSub: (q('#dock-next-sub') || {}).textContent || '',
    openingClass: document.body.classList.contains('opening'),
    guideOpen,
    panelPid: panel && panel.dataset ? panel.dataset.pid : null,
    hasCard: !!ev,
    cardTitle: (q('.ev-title') || {}).textContent || '',
    cardKicker: (q('.ev-kicker') || {}).textContent || '',
    cardOpts: opts.length,
    optTexts: [...opts].map((b) => b.textContent.trim().replace(/\\s+/g, ' ').slice(0, 24)),
    hudButtons: document.querySelectorAll('#hud-btns button').length,
    hudMore: document.querySelectorAll('#hud-more button').length,
    localKeys: Object.keys(localStorage).sort(),
    openedFlag: localStorage.getItem('lingxu.opened'),
    guideSeen: localStorage.getItem('lingxu.guide.seen'),
    hasOpenCss: !!q('#opening'),
    guidePanelExists: !!q('#btn-guide'),
  };
})()`);

const t3 = await snap();
await shot(`${OUT}/live-deeplink-t3.png`);
console.log('== T+4s ==');
console.log(JSON.stringify(t3, null, 2));

await wait(60000);
const t64 = await snap();
await shot(`${OUT}/live-deeplink-62s.png`);
console.log('== T+64s ==');
console.log(JSON.stringify(t64, null, 2));

// 眼下一分钟里弹出的是哪张卡：把正文开头也记下来
const body = await evalJs(`(() => { const b=document.querySelector('.ev-body'); return b ? b.textContent.trim().replace(/\\s+/g,' ').slice(0,80) : ''; })()`);
console.log('cardBody80:', body);

await fetch(`${BASE}/json/close/${tab.id}`);
process.exit(0);
