#!/usr/bin/env node
/**
 * W7-K1 视觉回归截图（改前 / 改后同一脚本、同一环境）
 * 用法：node docs/review/w7/K1/tools/capture.mjs --dist <dir> --out <dir>
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';

const argv = process.argv.slice(2);
const argValue = (flag, def = '') => {
  const i = argv.indexOf(flag);
  return i >= 0 ? argv[i + 1] : def;
};
const DIST = path.resolve(argValue('--dist', 'dist'));
const OUT = path.resolve(argValue('--out', 'docs/review/w7/K1/shots'));
const BROWSER = argValue('--browser') || process.env.LX_BROWSER || '/opt/google/chrome/chrome';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(OUT, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.woff2': 'font/woff2', '.mp4': 'video/mp4',
  '.txt': 'text/plain; charset=utf-8', '.glb': 'model/gltf-binary', '.bin': 'application/octet-stream',
  '.wasm': 'application/wasm',
};
const server = http.createServer((req, res) => {
  let rel = decodeURIComponent((req.url || '/').split('?')[0]);
  if (rel === '/' || rel.endsWith('/')) rel += 'index.html';
  const abs = path.resolve(DIST, '.' + rel);
  if (abs !== DIST && !abs.startsWith(DIST + path.sep)) return res.writeHead(403).end();
  fs.stat(abs, (err, st) => {
    if (err || !st.isFile()) return res.writeHead(404).end();
    res.writeHead(200, {
      'content-type': MIME[path.extname(abs).toLowerCase()] || 'application/octet-stream',
      'content-length': st.size, 'cache-control': 'no-store',
    });
    fs.createReadStream(abs).pipe(res);
  });
});
const port = await new Promise((r) => server.listen(0, '127.0.0.1', () => r(server.address().port)));
const BASE = `http://127.0.0.1:${port}`;

const cdpPort = 9300 + Math.floor(Math.random() * 400);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lx-w7-k1-'));
const chrome = spawn(BROWSER, [
  '--headless=new', '--disable-gpu', '--enable-unsafe-swiftshader', '--hide-scrollbars',
  '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-sync',
  '--disable-background-networking', '--disable-component-update', '--no-service-autorun',
  '--disable-default-apps', '--disable-dev-shm-usage', '--no-sandbox',
  '--mute-audio', `--user-data-dir=${userDir}`, `--remote-debugging-port=${cdpPort}`,
  '--window-size=1440,900', 'about:blank',
], { stdio: 'ignore' });

let ws = null;
let targetWs = null;
for (let i = 0; i < 100; i++) {
  try {
    const list = await (await fetch(`http://127.0.0.1:${cdpPort}/json/list`)).json();
    const page = list.find((t) => t.type === 'page');
    if (page?.webSocketDebuggerUrl) { targetWs = page.webSocketDebuggerUrl; break; }
  } catch { /* wait */ }
  await sleep(150);
}
if (!targetWs) throw new Error('Chrome CDP 未就绪');
ws = new WebSocket(targetWs);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let seq = 0;
const pending = new Map();
ws.onmessage = (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); }
};
const send = (method, params = {}, timeout = 20000) => new Promise((resolve) => {
  const n = ++seq;
  const timer = setTimeout(() => { pending.delete(n); resolve(undefined); }, timeout);
  pending.set(n, (v) => { clearTimeout(timer); resolve(v); });
  ws.send(JSON.stringify({ id: n, method, params }));
});
const evalJs = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r?.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text || 'eval failed');
  return r?.result?.value;
};
const waitFor = async (expr, timeout = 15000) => {
  const t0 = Date.now();
  while (Date.now() - t0 < timeout) {
    try { if (await evalJs(`!!(${expr})`)) return true; } catch { /* navigating */ }
    await sleep(100);
  }
  return false;
};
const goto = async (rel, waitMs = 250) => {
  await send('Page.navigate', { url: `${BASE}${rel}` });
  await waitFor("document.readyState === 'complete'", 20000);
  await sleep(waitMs);
};
const click = async (sel) => {
  const r = await evalJs(`(() => { const el = document.querySelector(${JSON.stringify(sel)}); if (!el) return null; const b = el.getBoundingClientRect(); return { x: b.left + b.width/2, y: b.top + b.height/2 }; })()`);
  if (!r) throw new Error('not found: ' + sel);
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: r.x, y: r.y });
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: r.x, y: r.y, button: 'left', clickCount: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: r.x, y: r.y, button: 'left', clickCount: 1 });
};
const clear = async () => {
  await send('Storage.clearDataForOrigin', { origin: BASE, storageTypes: 'all' });
};
const shot = async (name) => {
  try { await evalJs("(() => { try { window.__scene?.inkOff?.(); } catch {} return 'ok'; })()"); } catch { /* ignore */ }
  await sleep(180);
  const r = await send('Page.captureScreenshot', { format: 'jpeg', quality: 88 }, 60000);
  if (!r?.data) throw new Error('screenshot failed: ' + name);
  fs.writeFileSync(path.join(OUT, name), Buffer.from(r.data, 'base64'));
  console.log('  shot', name);
};

await send('Page.enable');
await send('Runtime.enable');
await send('Network.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });

const ENDED_SAVE = {
  saveVersion: 2, merit: 420, done: {},
  spirit: { element: 'fire', subElement: 'wood', quality: '上品', grade: 2, purity: 68, traits: [] },
  life: {
    bornAt: 1700000000000, year: 88, span: 96, seed: 20261219,
    gender: 'f', name: '阿青', origin: 'mountain', realm: 3,
    flags: { endingRecorded: 1 },
    story: { seen: { s01_gate: 1, s13_truth: 1 }, flags: { departed: 1 } },
    choices: [
      { y: 18, id: 'o_pick', title: '山门之前', t: '留下来', key: 1 },
      { y: 47, id: 's07_sword', title: '剑冢问心', t: '拔出断水', key: 1 },
      { y: 88, id: 'end_out', title: '门后', t: '走出去', key: 1 },
    ],
    ledger: [{ id: 'lg_med_chen', chain: 'med', kind: 'favor', who: 'chen', name: '陈执事', amount: 1, due: 50, scene: 'alchemy', note: '一碗药' }],
    ledgerDone: { lg_med_chen: 1, lg_coal: 1 },
    ledgerLost: { lg_rain: 1 },
    chronicle: [], mindDone: {}, mindLost: {}, mind: [],
    bag: { herb: 4, blood: 1, hide: 2, bone: 3, pill: 1, charm: 1, tally: 2, jade: 0, sword: 'duanshui' },
    dsl: { last: 16, due: 0, dueYear: 0, best: 0, done: 0 },
  },
};
const BASE_SAVE = {
  saveVersion: 2, merit: 120, done: { gate: 1 },
  spirit: { element: 'fire', subElement: 'wood', quality: '上品', grade: 2, purity: 68, traits: [] },
  life: {
    bornAt: 1700000000000, year: 24, span: 80, seed: 20261219,
    gender: 'f', name: '阿青', origin: 'mountain', realm: 2, way: 'sword', wayAt: 18, fateSkipped: 1,
    flags: { hintTime: 1, everything: 1 }, story: { seen: { s01_gate: 1 }, flags: { everything: 1 } },
    dsl: { last: 16, due: 0, dueYear: 0, best: 0, done: 0 },
    choices: [{ y: 18, id: 'o_pick', title: '山门之前', t: '留下来', key: 1 }],
    chronicle: [], ledger: [], ledgerDone: {}, ledgerLost: {}, mind: [], mindDone: {}, mindLost: {},
    met: { qingwu: 1 }, people: { qingwu: { favor: 58, met: true } },
    bag: { herb: 4, blood: 1, hide: 2, bone: 3, pill: 1, charm: 1, tally: 2, jade: 0, sword: null },
    cgSeen: { w7_e1: 1, w7_e5: 1, w7_e12: 1, w7_e20: 1, w7_e30: 1, ending_ascend: 1, ending_fall: 1, ending_passing: 1, ending_retire: 1 },
  },
};
const dismissPopups = async () => {
  for (let i = 0; i < 5; i += 1) {
    const hit = await evalJs(`(() => {
      const a = document.getElementById('act-card');
      if (a && !a.hidden) { document.getElementById('ac-ok')?.click(); return 'act'; }
      const f = document.getElementById('fate-pick');
      if (f && !f.hidden) { document.querySelector('[data-fp-confirm]')?.click(); return 'fate'; }
      return '';
    })()`);
    if (!hit) break;
    await sleep(280);
  }
};
const seedScenes = async () => {
  await goto('/index.html', 120);
  await evalJs(`(() => {
    try { sessionStorage.clear(); } catch {}
    try { localStorage.removeItem('lingxu.session.v1'); } catch {}
    localStorage.setItem('lingxu.save.v1', ${JSON.stringify(JSON.stringify(BASE_SAVE))});
    localStorage.setItem('lingxu.opened', '1');
    localStorage.setItem('lingxu.guide.seen', '1');
    localStorage.setItem('lingxu.guide.v2', JSON.stringify({ skipped: true, seen: true }));
    localStorage.setItem('lingxu.hour.v1', JSON.stringify({ v: 1, done: { actions:1, ledger:1, gift:1, break:1, alchemy:1, yujian:1 }, introDone: true, earlyClosed: true }));
    localStorage.setItem('lingxu.hint.yujian.v1', '1');
    localStorage.setItem('lingxu.legal.v1', JSON.stringify({ healthSeen: 1, ageSeen: 1 }));
    return 'seeded';
  })()`);
};

const SHOT_PLAN = [
  ['01-title-desktop', async () => {
    await clear(); await goto('/', 300);
    await waitFor("document.getElementById('menu-new') && window.__titleA3 && window.__titleA3.frames.length === 3", 12000);
    await waitFor("[...document.querySelectorAll('.tb-frame img')].every(i => i.complete && i.naturalWidth > 0)", 8000);
    await sleep(700);
  }],
  ['02-title-mobile', async () => {
    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await clear(); await goto('/', 300);
    await waitFor("document.getElementById('menu-new') && window.__titleA3 && window.__titleA3.frames.length === 3", 12000);
    await waitFor("[...document.querySelectorAll('.tb-frame img')].every(i => i.complete && i.naturalWidth > 0)", 8000);
    await sleep(600);
  }, () => send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false })],
  ['03-first-card', async () => {
    await clear(); await goto('/', 300);
    await waitFor("document.getElementById('menu-new')", 8000);
    await click('#menu-new');
    if (await waitFor("document.getElementById('lx-pg-skip')", 4000)) await click('#lx-pg-skip');
    await waitFor("document.getElementById('first-run') && !document.getElementById('first-run').hidden", 12000);
    await click('[data-fr-gender]');
    await evalJs(`(() => { const i=document.getElementById('fr-name'); if(i){i.value='阿青'; i.dispatchEvent(new Event('input',{bubbles:true}));} })()`);
    await click('#first-run-go');
    await waitFor("!document.getElementById('fate-pick')?.hidden || !!document.querySelector('#panel-root .ev-panel')", 10000);
    if (await evalJs("!!document.getElementById('fate-pick') && !document.getElementById('fate-pick').hidden")) {
      await click('[data-fp-confirm]');
      await sleep(300);
    }
    await waitFor("!!document.querySelector('#panel-root .ev-panel')", 8000);
    await sleep(900);
  }],
  ['04-scene-map', async () => {
    await clear(); await seedScenes(); await goto('/scenes.html?scene=gate', 400);
    await waitFor("!!window.__scene", 10000);
    await dismissPopups();
    await evalJs("window.__scene.render('map', true)");
    await waitFor("document.getElementById('bg-img')?.complete && document.getElementById('bg-img').naturalWidth > 0", 8000);
    await sleep(700);
  }],
  ['05-event-card-cg', async () => {
    await clear(); await seedScenes(); await goto('/scenes.html?scene=gate', 400);
    await waitFor("!!window.__scene", 10000);
    await dismissPopups();
    await evalJs(`window.__scene.card({ id:'demo_cg', debug:true, kicker:'高光 · 演示', title:'雷云下的旧约', body:'山雨压在瓦上。你把那半张旧契推回去，说：这一笔，我还。', cg:'w7-e12', opts:[{t:'收下'}] })`);
    await waitFor("document.querySelector('.ev-cg')?.complete && document.querySelector('.ev-cg').naturalWidth > 0", 8000);
    await sleep(500);
  }],
  ['06-event-card-portrait', async () => {
    await clear(); await seedScenes(); await goto('/scenes.html?scene=gate', 400);
    await waitFor("!!window.__scene", 10000);
    await dismissPopups();
    await evalJs(`window.__scene.card({ id:'demo_portrait', debug:true, kicker:'人物 · 演示', title:'灯下问剑', who:'阿蘅', body:'灯芯短了一截。她把剑横在膝上，问你：这一式，你练给谁看？', cg:'w7-e7', art:'aheng', opts:[{t:'答她'}] })`);
    await waitFor("document.querySelector('.ev-cg')?.complete && document.querySelector('.ev-cg').naturalWidth > 0", 8000);
    await waitFor("[...document.querySelectorAll('#panel-root img')].some(i => /aheng/.test(i.src) && i.complete && i.naturalWidth > 0)", 8000);
    await sleep(500);
  }],
  ['07-codex-cg', async () => {
    await clear(); await seedScenes(); await goto('/scenes.html?scene=gate', 400);
    await waitFor("!!window.__scene", 10000);
    await dismissPopups();
    await evalJs(`(() => { const s=window.__scene.state(); s.life = s.life || {}; s.life.cgSeen = { w7_e1:1, w7_e5:1, w7_e12:1, w7_e20:1, w7_e30:1, ending_ascend:1, ending_fall:1, ending_passing:1, ending_retire:1 }; window.__scene.open('codex'); })()`);
    await waitFor("document.querySelector('#panel-root.open .panel')", 6000);
    await evalJs("document.querySelector('[data-cx-cg]')?.click(); 'ok'");
    await waitFor("!!document.querySelector('#panel-root .cg-end-grid, #panel-root .cg-cell')", 8000);
    await waitFor("[...document.querySelectorAll('#panel-root img')].filter(i=>i.offsetParent!==null).every(i => i.complete && i.naturalWidth > 0)", 10000);
    await sleep(700);
  }],
  ['08-bio-self', async () => {
    await clear(); await seedScenes(); await goto('/scenes.html?scene=gate', 400);
    await waitFor("!!window.__scene", 10000);
    await dismissPopups();
    await evalJs(`(() => { const s=window.__scene.state(); s.life = s.life || {}; s.life.name='阿青'; s.life.gender='f'; s.life.year=24; s.life.span=80; s.spirit = s.spirit || { element:'fire', subElement:'wood', quality:'上品', grade:2, purity:68, traits:[] }; window.__scene.open('bio','self'); })()`);
    await waitFor("document.querySelector('#panel-root.open .panel')", 6000);
    await waitFor("[...document.querySelectorAll('#panel-root img')].filter(i=>i.offsetParent!==null).every(i => i.complete && i.naturalWidth > 0)", 10000);
    await sleep(700);
  }],
  ['09-person-qingwu', async () => {
    await clear(); await seedScenes(); await goto('/scenes.html?scene=gate', 400);
    await waitFor("!!window.__scene", 10000);
    await dismissPopups();
    await evalJs(`(() => { const s=window.__scene.state(); s.life = s.life || {}; s.life.met = s.life.met || {}; s.life.met.qingwu = 1; s.life.people = s.life.people || {}; s.life.people.qingwu = { favor: 58, met: true }; window.__scene.open('person','qingwu'); })()`);
    await waitFor("document.querySelector('#panel-root.open .panel')", 6000);
    await waitFor("[...document.querySelectorAll('#panel-root img')].filter(i=>i.offsetParent!==null).every(i => i.complete && i.naturalWidth > 0)", 10000);
    await sleep(700);
  }],
  ['10-death-ending', async () => {
    await clear(); await seedScenes(); await goto('/scenes.html?scene=gate', 400);
    await waitFor("!!window.__scene", 10000);
    await dismissPopups();
    await evalJs(`(() => { const s=window.__scene.state(); const l=s.life||(s.life={}); l.year=120; l.span=120; l.seed=l.seed||20261219; l.heartDemonQ=l.heartDemonQ||{done:{},skipped:{},history:[]}; l.heartDemonQ.done=l.heartDemonQ.done||{}; l.heartDemonQ.skipped=l.heartDemonQ.skipped||{}; l.heartDemonQ.done.death=1; l.heartDemonQ.skipped.death=1; l.heartDemonQ.done.leave=1; l.heartDemonQ.skipped.leave=1; s.tribulation={ ok:true }; window.__scene.death(); })()`);
    await waitFor("document.querySelector('#panel-root.open .panel')", 6000);
    await waitFor("[...document.querySelectorAll('#panel-root img')].filter(i=>i.offsetParent!==null).every(i => i.complete && i.naturalWidth > 0)", 10000);
    await sleep(800);
  }],
  ['11-share-card', async () => {
    await clear(); await goto('/', 300);
    await evalJs(`try { sessionStorage.clear(); } catch {} try { localStorage.removeItem('lingxu.session.v1'); } catch {} localStorage.setItem('lingxu.save.v1', ${JSON.stringify(JSON.stringify(ENDED_SAVE))}); localStorage.setItem('lingxu.codex.v1', JSON.stringify({v:2,cats:{},seeds:{20261219:1}})); localStorage.setItem('lingxu.legal.v1', JSON.stringify({healthSeen:1,ageSeen:1})); localStorage.setItem('lingxu.opened','1'); localStorage.setItem('lingxu.hint.yujian.v1','1'); 'seeded'`);
    await send('Page.reload');
    await waitFor("document.getElementById('menu-share') && document.readyState === 'complete'", 12000);
    await sleep(300);
    await click('#menu-share');
    await waitFor("!!document.querySelector('.lx-share-overlay canvas')", 12000);
    await sleep(900);
  }],
  ['12-panel-archive', async () => {
    await clear(); await seedScenes(); await goto('/scenes.html?scene=gate', 400);
    await waitFor("!!window.__scene", 10000);
    await dismissPopups();
    await evalJs("window.__scene.open('archive')");
    await waitFor("document.querySelector('#panel-root.open .panel')", 6000);
    await sleep(700);
  }],
  ['13-scene-forest', async () => {
    await clear(); await seedScenes(); await goto('/scenes.html?scene=gate', 400);
    await waitFor("!!window.__scene", 10000);
    await dismissPopups();
    await evalJs("window.__scene.render('forest', true)");
    await waitFor("document.getElementById('bg-img')?.complete && document.getElementById('bg-img').naturalWidth > 0", 8000);
    await sleep(700);
  }],
];

const results = [];
for (const [name, fn, after] of SHOT_PLAN) {
  try {
    await fn();
    await shot(name + '.jpg');
    results.push({ name, ok: true });
  } catch (e) {
    console.log('  FAIL', name, e?.message || e);
    results.push({ name, ok: false, error: String(e?.message || e) });
  } finally {
    if (after) await after();
  }
}
fs.writeFileSync(path.join(OUT, '_capture.json'), JSON.stringify({ dist: DIST, base: BASE, results }, null, 2));
try { ws.close(); } catch { /* ignore */ }
try { chrome.kill('SIGKILL'); } catch { /* ignore */ }
try { fs.rmSync(userDir, { recursive: true, force: true }); } catch { /* ignore */ }
server.close();
console.log(`done: ${results.filter((r) => r.ok).length}/${results.length}`);
if (results.some((r) => !r.ok)) process.exitCode = 1;
