/**
 * 抓取主角动作序列帧：轻击三连 / 重击 / 行走·闪避·受击。
 * 用 CDP 驱动页面，在冻结状态下按固定步长手动 tick，逐帧截图。
 *
 * 用法：node scripts/anim-frames.mjs
 * 输出：anim-frames/*.png
 */
import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'anim-frames');
const url = process.argv[2] || 'http://127.0.0.1:5173/abyss.html';

const PORT = 9400 + Math.floor(Math.random() * 60);
const userDir = path.join(os.tmpdir(), `lx-anim-${PORT}`);

const edge = spawn(
  EDGE,
  [
    '--headless=new',
    '--disable-gpu',
    '--enable-unsafe-swiftshader',
    '--allow-file-access-from-files',
    '--hide-scrollbars',
    '--no-first-run',
    '--no-default-browser-check',
    `--user-data-dir=${userDir}`,
    `--remote-debugging-port=${PORT}`,
    '--window-size=900,720',
    'about:blank',
  ],
  { stdio: 'ignore' }
);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getJSON(p) {
  const res = await fetch(`http://127.0.0.1:${PORT}${p}`);
  return res.json();
}

let wsUrl = null;
for (let i = 0; i < 80; i++) {
  try {
    const v = await getJSON('/json/version');
    wsUrl = v.webSocketDebuggerUrl;
    if (wsUrl) break;
  } catch {}
  await sleep(250);
}
if (!wsUrl) {
  edge.kill();
  throw new Error('Edge CDP 没起来');
}

const created = await (
  await fetch(`http://127.0.0.1:${PORT}/json/new?${encodeURI(url)}`, { method: 'PUT' })
).json();
const ws = new WebSocket(created.webSocketDebuggerUrl);
await new Promise((res, rej) => {
  ws.onopen = res;
  ws.onerror = rej;
});

let id = 0;
const pending = new Map();
function send(method, params = {}) {
  const msgId = ++id;
  ws.send(JSON.stringify({ id: msgId, method, params }));
  return new Promise((res) => pending.set(msgId, res));
}
ws.onmessage = (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    pending.get(msg.id)(msg.result);
    pending.delete(msg.id);
  }
};

await send('Runtime.enable');
await send('Page.enable');
await send('Page.navigate', { url });
await sleep(3500);

async function evaluate(expression) {
  const r = await send('Runtime.evaluate', {
    expression,
    awaitPromise: true,
    returnByValue: true,
  });
  if (r?.exceptionDetails) {
    console.error('eval-error:', JSON.stringify(r.exceptionDetails).slice(0, 600));
  }
  return r?.result?.value;
}

const setup = await evaluate(`(async () => {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const a = window.__abyss;
  for (let i = 0; i < 300 && a.state !== 'menu'; i++) await sleep(100);
  document.querySelector('.diff-btn[data-d="standard"]')?.click();
  a.start();
  a.freeze(true);
  for (let i = 0; i < 300 && !(a.hero && a.hero.ready); i++) await sleep(100);
  a.tick(0.6, 0.02);
  document.getElementById('ui-root').style.display = 'none';
  a.setCamYaw(0);
  return JSON.stringify({ state: a.state, ready: a.hero && a.hero.ready, pos: a.hero.pos.toArray() });
})()`);
console.log('setup:', setup);

await mkdir(outDir, { recursive: true });

const camExpr = `(() => {
  const a = window.__abyss, h = a.hero;
  // 动作对照图不需要杂兵入镜，逐帧临时隐藏（不改变战斗状态）
  a.enemyList().forEach((e) => { if (e.root) e.root.visible = false; });
  const ox = Number(window.__camOX ?? 3.5);
  const oy = Number(window.__camOY ?? 1.55);
  const oz = Number(window.__camOZ ?? 0.75);
  const ty = Number(window.__camTY ?? 1.02);
  a.lookAt(h.pos.x + ox, oy, h.pos.z + oz, h.pos.x, ty, h.pos.z);
})()`;

async function shot(name) {
  const r = await send('Page.captureScreenshot', { format: 'png' });
  const data = r?.data;
  if (!data) throw new Error('no screenshot');
  await writeFile(path.join(outDir, name + '.png'), Buffer.from(data, 'base64'));
}

async function step(code, dt, name) {
  const r = await evaluate(`(() => {
    const a = window.__abyss, h = a.hero;
    ${code || ''}
    a.tick(${dt}, 0.02);
    ${camExpr}
    return JSON.stringify({ act: h.act && h.act.type, t: h.act && +h.act.t.toFixed(2), z: +h.pos.z.toFixed(2) });
  })()`);
  await shot(name);
  return r;
}

// 纯动作组直接驱动 hero.update，不推进游戏时间，避免波次刷怪入镜
async function heroStep(code, dt, name, move = '{ x: 0, y: 0 }') {
  const r = await evaluate(`(() => {
    const a = window.__abyss, h = a.hero;
    ${code || ''}
    h.update(${dt}, ${move}, Math.PI);
    ${camExpr}
    return JSON.stringify({ act: h.act && h.act.type, t: h.act && +h.act.t.toFixed(2), z: +h.pos.z.toFixed(2), walk: +h._walkW.toFixed(2) });
  })()`);
  await shot(name);
  return r;
}

// ---- 第一组：行走 / 闪避 / 受击（放在最前，场上还没有怪） ----
await evaluate(`(() => {
  const a = window.__abyss, h = a.hero;
  h.pos.set(0, 0, 6);
  h.facing = Math.PI;
  h.root.rotation.y = Math.PI;
  h.hurtT = 0;
  h._walkW = 0;
  h.update(0.2, { x: 0, y: 0 }, Math.PI);
  return true;
})()`);
const miscSeq = [];
for (let i = 0; i < 5; i++) {
  const info = await heroStep('', 0.14, `walk-${i}`, '{ x: 0, y: 1 }');
  miscSeq.push('walk ' + info);
}
await evaluate(`window.__abyss.hero.tryDodge({ x: 1, y: 0 }, 0); true`);
for (let i = 0; i < 4; i++) {
  const info = await heroStep('', 0.07, `dodge-${i}`);
  miscSeq.push('dodge ' + info);
}
await evaluate(`(() => {
  const h = window.__abyss.hero;
  for (let i = 0; i < 20 && h.act; i++) h.update(0.08, { x: 0, y: 0 }, Math.PI);
  return true;
})()`);
await evaluate(`window.__abyss.hero.takeDamage(8, { x: 0.4, z: -0.6 }); true`);
for (let i = 0; i < 4; i++) {
  const info = await heroStep('', 0.06, `hurt-${i}`);
  miscSeq.push('hurt ' + info);
}
console.log('misc:', miscSeq.join(' | '));

// ---- 第二组：轻击三连（自动在动作结束时接下一段） ----
await evaluate(`(() => {
  const a = window.__abyss, h = a.hero;
  h.pos.set(0, 0, 6);
  h.facing = Math.PI;
  h.root.rotation.y = Math.PI;
  h.hurtT = 0;
  h._walkW = 0;
  a.tick(0.4, 0.02);
  return true;
})()`);
const comboSeq = [];
await evaluate('window.__atk = 0; true');
for (let i = 0; i < 16; i++) {
  const code = `if (window.__atk < 3 && (!h.act || (h.act.type.startsWith('light') && h.act.t > h.act.dur * 0.72))) { h.tryLight(); window.__atk += 1; }`;
  const info = await step(code, 0.08, `combo-${String(i).padStart(2, '0')}`);
  comboSeq.push(info);
}
console.log('combo:', comboSeq.join(' | '));

// ---- 第三组：重击（先等上一组彻底收势，再复位） ----
await evaluate(`(() => {
  const a = window.__abyss, h = a.hero;
  for (let i = 0; i < 60 && h.act; i++) a.tick(0.1, 0.02);
  h.pos.set(0, 0, 6);
  h.facing = Math.PI;
  h.root.rotation.y = Math.PI;
  a.tick(0.35, 0.02);
  return true;
})()`);
const heavySeq = [];
for (let i = 0; i < 13; i++) {
  const code = i === 0 ? 'h.tryHeavy();' : '';
  const info = await step(code, 0.09, `heavy-${String(i).padStart(2, '0')}`);
  heavySeq.push(info);
}
console.log('heavy:', heavySeq.join(' | '));

// 末尾补一张待机，作为对照
await evaluate(`(() => {
  const a = window.__abyss, h = a.hero;
  h.takeDamage(0, { x: 0, z: 1 });
  a.tick(1.2, 0.02);
  return true;
})()`);
await evaluate(camExpr);
await shot('idle');

console.log('frames saved to', outDir);
ws.close();
edge.kill();
