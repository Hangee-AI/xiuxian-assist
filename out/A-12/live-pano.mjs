/* A-12 · 入场（panorama）取证：封面 → 性别/姓名 gate
 * 用干净 profile 打开 panorama.html?nointro=1（跳过视频，直接走命簿），
 * 记录 gate 是否出现、按钮文案、以及「跳过视频」后 gate 的时序。
 *
 * 运行：node out/A-12/live-pano.mjs
 * 输出：JSON（stdout）+ live-gender-gate.png
 */
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const PORT = 9336;
const BASE = `http://127.0.0.1:${PORT}`;
const PROFILE = `/tmp/a12-pano-${Date.now()}`;
const URL0 = 'https://xiuxian1-a10.pages.dev/panorama.html?nointro=1';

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
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
await send('Page.enable');
await send('Runtime.enable');

const snap = () => evalJs(`(() => {
  const q=(s)=>document.querySelector(s);
  const g=q('#gender-gate');
  const cs=g?getComputedStyle(g):null;
  return {
    url: location.href,
    gateExists: !!g,
    gateOn: g ? g.classList.contains('on') : false,
    gateVisible: !!g && cs.display !== 'none' && cs.visibility !== 'hidden' && Number(cs.opacity) > 0.05,
    gateButtons:[...document.querySelectorAll('#gender-gate button')].map(b=>b.textContent.trim().replace(/\\s+/g,' ')),
    coverText:(q('#intro-title')||{}).textContent||'',
    skipVisible: !!q('#intro-skip') && getComputedStyle(q('#intro-skip')).display !== 'none',
    save: (() => { try { const s=JSON.parse(localStorage.getItem('lingxu.save.v1')||'{}'); return { gender: (s.life&&s.life.gender)||null, name:(s.life&&s.life.name)||null, year:(s.life&&s.life.year)||null }; } catch { return null; } })(),
  };
})()`);

for (const t of [1500, 3000, 6000]) {
  await wait(t === 1500 ? 1500 : t - (t === 3000 ? 1500 : 3000));
  console.log(`== T+${t}ms ==`);
  console.log(JSON.stringify(await snap(), null, 2));
}
writeFileSync('out/A-12/live-gender-gate.png', Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).data, 'base64'));

// 选性别 + 名字，看「就此入墟」是否解锁
await evalJs(`(() => { const b=document.querySelector('#gender-gate [data-gender="男"]'); if(b) b.click(); const i=document.querySelector('#gg-input'); if(i){ i.value='阿七'; i.dispatchEvent(new Event('input',{bubbles:true})); } return 1; })()`);
await wait(600);
console.log('== 选男 + 名字后 ==');
console.log(JSON.stringify(await snap(), null, 2));

await fetch(`${BASE}/json/close/${tab.id}`);
process.exit(0);
