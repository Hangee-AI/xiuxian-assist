/**
 * 把 anim-frames/ 里的序列帧拼成一张对照图。
 * 用法：node scripts/anim-sheet.mjs
 * 输出：abyss-anim-sheet.png
 */
import { spawn } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { pathToFileURL, fileURLToPath } from 'node:url';

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const frameDir = path.join(root, 'anim-frames');

const rows = [
  {
    title: '轻击三连 · 逐帧（0.08s / 帧）',
    cells: [
      ['combo-00', '轻1 起手'],
      ['combo-02', '轻1 命中'],
      ['combo-04', '轻1 收'],
      ['combo-06', '轻2 起手'],
      ['combo-08', '轻2 命中'],
      ['combo-10', '轻3 起手'],
      ['combo-12', '轻3 命中'],
      ['combo-15', '轻3 收'],
    ],
  },
  {
    title: '重击 · 逐帧（0.09s / 帧）',
    cells: [
      ['heavy-00', '起手'],
      ['heavy-01', '蓄力'],
      ['heavy-02', '下劈'],
      ['heavy-03', '加速'],
      ['heavy-04', '命中前'],
      ['heavy-05', '命中'],
      ['heavy-07', '收势'],
      ['heavy-09', '回位'],
    ],
  },
  {
    title: '行走 / 闪避 / 受击',
    cells: [
      ['walk-0', '行走 A'],
      ['walk-2', '行走 B'],
      ['walk-4', '行走 C'],
      ['dodge-0', '闪避 A'],
      ['dodge-1', '闪避 B'],
      ['dodge-2', '闪避 C'],
      ['hurt-1', '受击 A'],
      ['hurt-2', '受击 B'],
    ],
  },
];

const cell = (name, label) => {
  const src = pathToFileURL(path.join(frameDir, name + '.png')).href;
  return `<figure><img src="${src}"><figcaption>${label}</figcaption></figure>`;
};

const html = `<!doctype html>
<html><head><meta charset="utf-8"><style>
  * { box-sizing: border-box; }
  body { margin: 0; background: #06070a; color: #e7e3da; font-family: "Microsoft YaHei", system-ui, sans-serif; }
  header { padding: 22px 26px 8px; }
  h1 { margin: 0; font-size: 26px; font-weight: 600; letter-spacing: .08em; }
  .sub { margin-top: 6px; font-size: 13px; color: #8f8a80; letter-spacing: .04em; }
  section { padding: 10px 26px 6px; }
  h2 { margin: 0 0 10px; font-size: 15px; font-weight: 500; color: #d9b87a; letter-spacing: .1em; }
  .grid { display: grid; grid-template-columns: repeat(8, 1fr); gap: 8px; }
  figure { margin: 0; background: #0b0d12; border: 1px solid #23262e; border-radius: 3px; overflow: hidden; }
  img { display: block; width: 100%; height: auto; }
  figcaption { padding: 5px 4px 6px; font-size: 12px; text-align: center; color: #b9b3a7; letter-spacing: .04em; }
</style></head>
<body>
  <header>
    <h1>灵墟 · 心渊 — 主角动作逐帧对照</h1>
    <div class="sub">冻结游戏后按固定步长手动推进，HUD 已隐藏。观察重点：预备 → 命中 → 过冲 → 收势的连续性，以及剑的滞后与髋腿配合。</div>
  </header>
  ${rows
    .map(
      (r) => `<section><h2>${r.title}</h2><div class="grid">${r.cells
        .map(([n, l]) => cell(n, l))
        .join('')}</div></section>`
    )
    .join('')}
</body></html>`;

const sheetPath = path.join(root, 'anim-sheet.html');
await writeFile(sheetPath, html, 'utf8');

const PORT = 9520 + Math.floor(Math.random() * 50);
const userDir = path.join(os.tmpdir(), `lx-sheet-${PORT}`);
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
    '--window-size=2500,1050',
    'about:blank',
  ],
  { stdio: 'ignore' }
);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let wsUrl = null;
for (let i = 0; i < 80; i++) {
  try {
    const res = await fetch(`http://127.0.0.1:${PORT}/json/version`);
    const v = await res.json();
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
  await fetch(`http://127.0.0.1:${PORT}/json/new?${encodeURI(pathToFileURL(sheetPath).href)}`, {
    method: 'PUT',
  })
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
await send('Page.enable');
await send('Page.navigate', { url: pathToFileURL(sheetPath).href });
await sleep(2500);

// 页面高度自适应内容，动态调整视口后截图
const metrics = await send('Runtime.evaluate', {
  expression: `JSON.stringify({ w: document.documentElement.scrollWidth, h: document.documentElement.scrollHeight })`,
  returnByValue: true,
});
const size = JSON.parse(metrics.result.value);
await send('Emulation.setDeviceMetricsOverride', {
  width: Math.min(2600, size.w),
  height: Math.min(1400, size.h),
  deviceScaleFactor: 1,
  mobile: false,
});
await sleep(500);
const shot = await send('Page.captureScreenshot', { format: 'png' });
await writeFile(path.join(root, 'abyss-anim-sheet.png'), Buffer.from(shot.data, 'base64'));
console.log('sheet:', path.join(root, 'abyss-anim-sheet.png'), size);

ws.close();
edge.kill();
