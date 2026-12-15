/* A-12 · 线上复现「照底栏走」的第一个死路
 * 步骤：干净档案 → ?scene=map 静置到第一张卡 → 选出身 → 测灵根 → 按底栏去藏经阁
 * 目的：记录底栏文字、藏经阁面板里到底有哪些按钮、以及回到舆图后底栏是否变化。
 *
 * 运行：node out/A-12/live-guide.mjs
 * 输出：JSON（stdout）+ live-guide-library.png
 * 退出码：0 = 走完；1 = 页面没起来
 */
import { spawn } from 'node:child_process';
import { writeFileSync, rmSync } from 'node:fs';

const PORT = 9335;
const BASE = `http://127.0.0.1:${PORT}`;
const PROFILE = `/tmp/a12-guide-${Date.now()}`;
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
const click = (sel) => evalJs(`(() => { const b=document.querySelector(${JSON.stringify(sel)}); if(!b) return 'no-element'; b.click(); return 'clicked'; })()`);
const read = () => evalJs(`(() => {
  const q=(s)=>document.querySelector(s);
  const p=document.querySelector('#panel-root');
  return {
    year:(q('#r-age')||{}).textContent||'',
    spirit:(q('#vc-root')||{}).textContent||'',
    dock:(q('#dock-next-label')||{}).textContent||'',
    dockSub:(q('#dock-next-sub')||{}).textContent||'',
    panelPid:p&&p.dataset?p.dataset.pid:null,
    panelTitle:(q('.panel-title')||{}).textContent||'',
    panelButtons:[...document.querySelectorAll('#panel-root button')].map(b=>b.textContent.trim().replace(/\\s+/g,' ')).filter(Boolean),
    hasCraftBtn:!!document.querySelector('#panel-root [data-craft], #panel [data-study], #panel #lib-learn'),
  };
})()`);

await send('Page.enable');
await send('Runtime.enable');

// 1) 等第一张卡（线上实测 62s 翻年）
await wait(65000);
const s1 = await read();
console.log('== 1) 第一张卡 ==');
console.log(JSON.stringify(s1, null, 2));

// 2) 选第一个出身
console.log('click origin#0:', await click('[data-ev="0"]'));
await wait(2500);
const s2 = await read();
console.log('== 2) 选完出身 ==');
console.log(JSON.stringify(s2, null, 2));

// 3) 底栏「去」→ 测灵根
console.log('click #dock-next-go:', await click('#dock-next-go'));
await wait(1500);
const s3 = await read();
console.log('== 3) 打开测灵根面板 ==');
console.log(JSON.stringify(s3, null, 2));

// 4) 按手于石上
console.log('click #roll:', await click('#roll'));
await wait(1800);
const s4 = await read();
console.log('== 4) 测完灵根 ==');
console.log(JSON.stringify(s4, null, 2));

// 5) 收起面板 → 底栏指向哪
console.log('click close:', await click('#panel-root [data-close]'));
await wait(1200);
const s5 = await read();
console.log('== 5) 回舆图 ==');
console.log(JSON.stringify(s5, null, 2));

// 6) 照底栏按「去」→ 藏经阁里有什么
console.log('click #dock-next-go:', await click('#dock-next-go'));
await wait(1500);
const s6 = await read();
await shot(`${OUT}/live-guide-library.png`);
console.log('== 6) 藏经阁面板 ==');
console.log(JSON.stringify(s6, null, 2));

console.log('== 7) 收起后底栏是否变化 ==');
console.log('click close:', await click('#panel-root [data-close]'));
await wait(1000);
console.log(JSON.stringify(await read(), null, 2));

await fetch(`${BASE}/json/close/${tab.id}`);
process.exit(0);
