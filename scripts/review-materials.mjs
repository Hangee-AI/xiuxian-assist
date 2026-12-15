/* 生成人工复核素材：120fps 逐帧片段 + 5 张混战截图 + 暂停页截图。
   前置：dungeon.html 在 8124 端口、Edge 调试口 CDP_BASE（默认 9335）。
   用法：node scripts/review-materials.mjs */
import fs from 'node:fs';
import path from 'node:path';

const BASE = process.env.CDP_BASE || 'http://127.0.0.1:9335';
const URL0 = process.env.PAGE_URL || 'http://127.0.0.1:8124/dungeon.html?test=1';
const OUT = path.resolve(process.env.OUT_DIR || 'art-refs/verify/review-2026-12-02');
const FRAMES = path.join(OUT, '_frames');
const SHOTS = path.join(OUT, 'screenshots');
for (const d of [OUT, FRAMES, SHOTS]) fs.mkdirSync(d, { recursive: true });

const pageUrl = URL0 + '&v=' + Date.now();
const t = await (await fetch(BASE + '/json/new?' + encodeURIComponent(pageUrl), { method: 'PUT' })).json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
let id = 0; const pend = new Map();
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async x => {
  const r = await send('Runtime.evaluate', { expression: x, returnByValue: true, timeout: 120000 });
  if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text);
  return r.result?.result?.value;
};
const sleep = ms => new Promise(r => setTimeout(r, ms));
const writeData = (p, dataUrl) => fs.writeFileSync(p, Buffer.from(dataUrl.slice(dataUrl.indexOf(',') + 1), 'base64'));

await new Promise(r => ws.onopen = r);
await send('Runtime.enable');
/* 画布跟随窗口；固定 1120×600，截图/放大图才不会被缩到 750×402。 */
await send('Emulation.setDeviceMetricsOverride', { width: 1120, height: 600, deviceScaleFactor: 1, mobile: false });
await send('Page.reload', { ignoreCache: true });
await sleep(9000);
console.log('canvas', await ev("document.getElementById('c').width+'x'+document.getElementById('c').height"));
await ev('__lxTest.startSword()');
await sleep(5000);
await ev('__lxTest.freeze(true)');
/* 为了数清停帧，录屏时关掉震屏与瞬闪；闪白本身另有截图/代码验收。 */
await ev('__lxTest.tapSetting(3)');
await ev('__lxTest.tapSetting(5)');
console.log('settings', await ev('JSON.stringify(__lxTest.settings())'));
console.log('videoScene', await ev('JSON.stringify(__lxTest.videoScene())'));

const clips = [
  { id: 'light', label: '轻击', action: '__lxTest.hit(0,0)' },
  { id: 'heavy', label: '重击', action: '__lxTest.hit(1,0)' },
  { id: 'crit', label: '暴击', action: '__lxTest.hit(1,1)' },
  { id: 'break', label: '破防', action: '__lxTest.breakFoe()' },
];
const meta = { fps: 120, clips: {} };
for (const c of clips) {
  const dir = path.join(FRAMES, c.id); fs.mkdirSync(dir, { recursive: true });
  await ev('__lxTest.videoScene()');
  await ev('__lxTest.resetJuice()');
  const frames = [];
  for (let i = 0; i < 12; i++) {
    const f = await ev('__lxTest.frameShot(1/120)');
    frames.push(f); writeData(path.join(dir, `f${String(i).padStart(3, '0')}.jpg`), f.data);
  }
  await ev('__lxTest.probeMain(1)');
  await ev(c.action);
  const f0 = await ev('__lxTest.frameShot(0)');
  frames.push(f0); writeData(path.join(dir, 'f012.jpg'), f0.data);
  for (let i = 13; i < 72; i++) {
    const f = await ev('__lxTest.frameShot(1/120)');
    frames.push(f); writeData(path.join(dir, `f${String(i).padStart(3, '0')}.jpg`), f.data);
  }
  const frozen = frames.filter(f => f.hitstop > 0).length;
  const first = frames.findIndex(f => f.hitstop > 0);
  const last = frames.length - 1 - [...frames].reverse().findIndex(f => f.hitstop > 0);
  meta.clips[c.id] = { label: c.label, frames: frames.length, triggerFrame: 12, frozenFrames: frozen, firstFrame: first, lastFrame: last,
    peak: Math.max(...frames.map(f => f.hitstop)), trace: frames.map((f, i) => ({ i, hitstop: f.hitstop, slowT: f.slowT })) };
  console.log(c.id, meta.clips[c.id]);
}

for (let n = 0; n < 5; n++) {
  await ev(`__lxTest.stageShot(${n},'group',0)`);
  await ev('__lxTest.videoScene()');
  if (n === 0) await ev('__lxTest.dummy(3)');
  await ev('__lxTest.probeMain(1)');
  await ev('__lxTest.hit(0,0)');
  const png = await ev('__lxTest.shotPng()');
  writeData(path.join(SHOTS, `combat-${n + 1}.png`), png);
}
await ev('__lxTest.pause()');
writeData(path.join(SHOTS, 'ui-pause.png'), await ev('__lxTest.shotPng()'));
fs.writeFileSync(path.join(OUT, 'capture-meta.json'), JSON.stringify(meta, null, 2));

console.log('captured', OUT);
await send('Page.close');
ws.close();
