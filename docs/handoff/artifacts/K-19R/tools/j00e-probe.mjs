import fs from 'node:fs';
const PORT = Number(process.argv[2] || 9336);
const BASE = process.argv[3] || 'http://127.0.0.1:5299';
const OUT = process.argv[4] || '/tmp/k19r/j00e-yujian.json';
const SHOT = process.argv[5] || '/tmp/k19r/j00e-yujian.png';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

class CDP {
  constructor(ws) {
    this.ws = ws; this.id = 0; this.pending = new Map(); this.handlers = [];
    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id); this.pending.delete(msg.id);
        if (msg.error) reject(new Error(JSON.stringify(msg.error))); else resolve(msg.result);
      } else if (msg.method) { for (const h of this.handlers) h(msg); }
    });
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => { this.pending.set(id, { resolve, reject }); this.ws.send(JSON.stringify({ id, method, params })); });
  }
  on(fn) { this.handlers.push(fn); }
}

const t = await (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' })).json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.addEventListener('open', res); ws.addEventListener('error', rej); });
const cdp = new CDP(ws);
const rec = { consoleErrors: [], exceptions: [], logErrors: [], httpErrors: [], failed: [] };
const reqUrls = new Map();
let loadWaiters = [];
cdp.on((msg) => {
  if (msg.method === 'Page.loadEventFired') { const w = loadWaiters; loadWaiters = []; w.forEach((r) => r()); }
  if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') rec.consoleErrors.push(msg.params.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 300));
  if (msg.method === 'Runtime.exceptionThrown') rec.exceptions.push((msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text || '').slice(0, 300));
  if (msg.method === 'Log.entryAdded' && msg.params.entry.level === 'error') rec.logErrors.push(msg.params.entry.text.slice(0, 200));
  if (msg.method === 'Network.requestWillBeSent') reqUrls.set(msg.params.requestId, msg.params.request.url.replace(BASE, ''));
  if (msg.method === 'Network.responseReceived' && msg.params.response.url.startsWith(BASE) && msg.params.response.status >= 400) rec.httpErrors.push({ status: msg.params.response.status, url: msg.params.response.url.replace(BASE, '') });
  if (msg.method === 'Network.loadingFailed') rec.failed.push({ url: reqUrls.get(msg.params.requestId) || '?', error: msg.params.errorText });
});
const waitLoad = (ms = 30000) => Promise.race([new Promise((r) => loadWaiters.push(r)), sleep(ms)]);
const ev = async (expr, awaitPromise = false) => {
  const r = await cdp.send('Runtime.evaluate', { expression: expr, awaitPromise, returnByValue: true });
  if (r.exceptionDetails) return { __error: r.exceptionDetails.text || r.exceptionDetails.exception?.description };
  return r.result?.value;
};
await cdp.send('Page.enable'); await cdp.send('Runtime.enable'); await cdp.send('Network.enable'); await cdp.send('Log.enable');
await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });

const t0 = Date.now();
await cdp.send('Page.navigate', { url: BASE + '/yujian.html' });
await waitLoad(30000);
let ready = false;
for (let i = 0; i < 120; i++) {
  const r = await ev(`!!(window.__yujian && window.__yujian.ready)`);
  if (r) { ready = true; break; }
  await sleep(500);
}
rec.ready = ready; rec.readyWallMs = Date.now() - t0;
rec.stateAtReady = await ev(`window.__yujian ? JSON.parse(JSON.stringify(window.__yujian.state)) : null`);
try {
  const shot0 = await cdp.send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(SHOT, Buffer.from(shot0.data, 'base64'));
  rec.screenshot = SHOT;
} catch (e) { rec.screenshotError = e.message; }
await ev(`localStorage.setItem('lingxu.save.v1', JSON.stringify({sentinel:'keep-me', year: 16, hp: 100}))`);
rec.sentinelBefore = await ev(`localStorage.getItem('lingxu.save.v1')`);
// interactions
rec.teleports = [];
for (const z of ['gate', 'sword', 'backhill']) {
  rec.teleports.push({ z, ret: await ev(`window.__yujian.teleport(${JSON.stringify(z)})`), zone: await ev(`window.__yujian.state.zone`) });
}
rec.cast = {};
for (const [skill, secs] of [['nine', 0.4], ['slash', 0.6], ['rain', 1.2], ['seal', 1.4], ['allsword', 1.6]]) {
  await ev(`window.__yujian.setEnergy(100)`);
  const ret = await ev(`window.__yujian.cast(${JSON.stringify(skill)})`);
  await ev(`window.__yujian.sim(${secs})`);
  rec.cast[skill] = { ret, state: await ev(`(() => { const s = window.__yujian.state; return { destroyed: s.destroyed, broken: s.broken, energy: s.energy, lastImpact: s.lastImpact, cooldowns: s.cooldowns }; })()`) };
}
rec.spot = { gate_arch: await ev(`window.__yujian.spot('gate_arch')`), giant_sword: await ev(`window.__yujian.spot('giant_sword')`), three_gates: await ev(`window.__yujian.spot('three_gates')`), seenCount: await ev(`window.__yujian.state.seenCount`) };
rec.journal = { open: await ev(`window.__yujian.journal(true)`), close: await ev(`window.__yujian.journal(false)`) };
rec.firstPerson = await ev(`window.__yujian.firstPerson(true)`); await ev(`window.__yujian.firstPerson(false)`);
// landing CG
rec.landBefore = await ev(`window.__yujian.state.cgPhase`);
await ev(`window.__yujian.landNow()`);
await ev(`window.__yujian.sim(0.5)`);
rec.landingDive = await ev(`(() => { const s = window.__yujian.state; return { cgPhase: s.cgPhase, cgShown: s.cgShown }; })()`);
await ev(`window.__yujian.sim(2.2)`);
rec.landing = await ev(`(() => { const s = window.__yujian.state; return { cgPhase: s.cgPhase, cgShown: s.cgShown, cgClass: document.getElementById('cg')?.className, cgTitle: document.querySelector('#cg .cg-title, #cg h1, #cg')?.innerText?.slice(0,120) }; })()`);
if (rec.landing.cgPhase === 'show') {
  const pNav = new Promise((r) => { const h = () => { setTimeout(r, 800); }; setTimeout(h, 1200); });
  await ev(`document.getElementById('cg')?.click()`);
  await pNav;
  rec.navAfterLanding = await ev('location.href');
}
rec.sentinelAfter = await ev(`localStorage.getItem('lingxu.save.v1')`);
rec.sentinelUnchanged = rec.sentinelBefore === rec.sentinelAfter;
rec.yujianSave = await ev(`localStorage.getItem('lingxu.yujian.v1')`);
rec.saveKeys = await ev(`Object.keys(localStorage)`);
rec.finalState = await ev(`JSON.parse(JSON.stringify(window.__yujian.state))`);
try {
  const shot = await cdp.send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(SHOT, Buffer.from(shot.data, 'base64'));
  rec.screenshot = SHOT;
} catch (e) { rec.screenshotError = e.message; }
fs.writeFileSync(OUT, JSON.stringify(rec, null, 2));
console.log(JSON.stringify({ ready: rec.ready, readyWallMs: rec.readyWallMs, stateAtReady: rec.stateAtReady, cast: rec.cast, spot: rec.spot, sentinelUnchanged: rec.sentinelUnchanged, landing: rec.landing, consoleErrors: rec.consoleErrors, exceptions: rec.exceptions, httpErrors: rec.httpErrors, saveKeys: rec.saveKeys }, null, 1).slice(0, 5000));
ws.close();
