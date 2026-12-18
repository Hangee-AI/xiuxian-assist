#!/usr/bin/env node
/* W6-07 音频设置实测探针（CDP，无第三方依赖）
 *
 * 用法：
 *   node docs/handoff/artifacts/W6-07/tools/audio-probe.mjs --base http://127.0.0.1:5391 --out /tmp/audio-probe.json
 *   --browser /opt/google/chrome/chrome   指定浏览器（默认自动找 /opt/google/chrome/chrome）
 *   --only title,scenes,mobile,pano,online
 *
 * 说明：探针在页面脚本执行前注入 window.__audioProbe，只记录
 * AudioContext 创建/增益节点、new Audio、play() 结果、振荡器启动次数与 speechSynthesis.speak，
 * 不改游戏代码、不写 localStorage 到磁盘以外的地方。
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const argv = process.argv.slice(2);
const arg = (k, d = null) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const BASE = arg('--base', 'http://127.0.0.1:5391').replace(/\/$/, '');
const OUT = arg('--out', '/tmp/w607-audio-probe.json');
const ONLY = new Set((arg('--only', 'title,scenes,pano,mobile,online') || '').split(',').filter(Boolean));
const BROWSER = arg('--browser', '/opt/google/chrome/chrome');
const AUTOPLAY = argv.includes('--autoplay');
const SHOTS = arg('--shots', path.join(path.dirname(new URL(import.meta.url).pathname), '..', 'shots'));
const SAVE_SHOTS = argv.includes('--save-shots');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function launch(profileTag, width = 1440, height = 900) {
  const port = 9400 + Math.floor(Math.random() * 300);
  const userDir = path.join(os.tmpdir(), `w607-${profileTag}-${Date.now()}-${port}`);
  const args = [
    '--headless=new', '--disable-gpu', '--enable-unsafe-swiftshader',
    '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
    AUTOPLAY ? '--autoplay-policy=no-user-gesture-required' : '--autoplay-policy=document-user-activation-required',
    `--user-data-dir=${userDir}`, `--remote-debugging-port=${port}`,
    `--window-size=${width},${height}`, '--no-sandbox', '--disable-dev-shm-usage',
    'about:blank',
  ];
  const proc = spawn(BROWSER, args, { stdio: 'ignore' });
  return { proc, port, userDir };
}

async function waitVersion(port) {
  for (let i = 0; i < 80; i += 1) {
    try {
      const r = await fetch(`http://127.0.0.1:${port}/json/version`);
      if (r.ok) return await r.json();
    } catch { /* retry */ }
    await sleep(150);
  }
  throw new Error('CDP 未启动');
}

class Cdp {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.id = 0;
    this.pending = new Map();
    this.events = [];
    this.logs = [];
    this.errors = [];
    this.netFails = [];
    this.consoleErrors = [];
  }
  async open() {
    this.ws = new WebSocket(this.wsUrl);
    await new Promise((res, rej) => { this.ws.onopen = res; this.ws.onerror = rej; });
    this.ws.onmessage = (ev) => {
      const m = JSON.parse(ev.data);
      if (m.id && this.pending.has(m.id)) {
        const { res, rej } = this.pending.get(m.id);
        this.pending.delete(m.id);
        if (m.error) rej(new Error(JSON.stringify(m.error)));
        else res(m.result);
        return;
      }
      if (m.method === 'Runtime.consoleAPICalled') {
        const text = m.params.args.map((a) => (a.value !== undefined ? a.value : a.description ?? a.type)).join(' ');
        this.logs.push(`[${m.params.type}] ${text}`);
        if (m.params.type === 'error') this.consoleErrors.push(text);
      } else if (m.method === 'Runtime.exceptionThrown') {
        const d = m.params.exceptionDetails;
        this.errors.push(d.exception?.description ?? d.text);
      } else if (m.method === 'Log.entryAdded') {
        const e = m.params.entry;
        if (e.level === 'error') this.consoleErrors.push(e.text);
      } else if (m.method === 'Network.responseReceived') {
        const r = m.params.response;
        if (r.status >= 400) this.netFails.push(`${r.status} ${r.url}`);
      } else if (m.method === 'Network.loadingFailed') {
        this.netFails.push(`failed ${m.params.errorText} ${m.params.requestId}`);
      }
    };
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((res, rej) => {
      this.pending.set(id, { res, rej });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async evaluate(expression, awaitPromise = true) {
    const r = await this.send('Runtime.evaluate', { expression, awaitPromise, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result?.value;
  }
  async close() { try { this.ws.close(); } catch { /* ignore */ } }
}

const INSTRUMENT = `(() => {
  const P = window.__audioProbe = {
    contexts: [], audios: [], plays: [], speech: [],
    oscStarts: 0, bufferStarts: 0, errors: [], createdAt: Date.now(),
  };
  const NativeAC = window.AudioContext || window.webkitAudioContext;
  if (NativeAC) {
    function WrappedAC(...args) {
      const c = new NativeAC(...args);
      const rec = { id: P.contexts.length, state: c.state, gains: [], osc: 0, buf: 0 };
      P.contexts.push(rec);
      const origCG = c.createGain.bind(c);
      c.createGain = function () { const g = origCG(); rec.gains.push(g); return g; };
      const origCO = c.createOscillator.bind(c);
      c.createOscillator = function () {
        const o = origCO();
        const s = o.start.bind(o);
        o.start = function (...a) { rec.osc += 1; P.oscStarts += 1; return s(...a); };
        return o;
      };
      const origCB = c.createBufferSource.bind(c);
      c.createBufferSource = function () {
        const b = origCB();
        const s = b.start.bind(b);
        b.start = function (...a) { rec.buf += 1; P.bufferStarts += 1; return s(...a); };
        return b;
      };
      return c;
    }
    WrappedAC.prototype = NativeAC.prototype;
    window.AudioContext = WrappedAC;
    window.webkitAudioContext = WrappedAC;
  }
  const NativeAudio = window.Audio;
  function WrappedAudio(src) {
    const a = new NativeAudio(src);
    P.audios.push(a);
    return a;
  }
  WrappedAudio.prototype = NativeAudio.prototype;
  window.Audio = WrappedAudio;
  const nativePlay = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
    const rec = { src: this.src || '', at: Date.now(), ok: null, err: '' };
    P.plays.push(rec);
    let p;
    try { p = nativePlay.call(this); } catch (e) { rec.ok = false; rec.err = String(e); throw e; }
    if (p && p.then) p.then(() => { rec.ok = true; }).catch((e) => { rec.ok = false; rec.err = (e && e.name) + ': ' + (e && e.message); });
    return p;
  };
  const nativeSpeak = window.speechSynthesis && window.speechSynthesis.speak;
  if (nativeSpeak) {
    window.speechSynthesis.speak = function (u) {
      P.speech.push({ text: u && u.text, lang: u && u.lang });
      try { return nativeSpeak.call(this, u); } catch { return undefined; }
    };
  }
  window.addEventListener('error', (e) => { if (e && e.message) P.errors.push(String(e.message)); }, true);
  window.addEventListener('unhandledrejection', (e) => { P.errors.push('rejection: ' + String(e.reason)); });
  window.__audioSnap = () => ({
    contexts: P.contexts.map((c) => ({
      id: c.id, state: c.state, osc: c.osc, buf: c.buf,
      gains: c.gains.map((g) => { try { return Math.round(g.gain.value * 10000) / 10000; } catch { return null; } }),
    })),
    audios: P.audios.map((a) => ({
      src: a.src || '', paused: a.paused, volume: Math.round(a.volume * 1000) / 1000,
      loop: a.loop, readyState: a.readyState, currentTime: Math.round((a.currentTime || 0) * 10) / 10,
      error: a.error ? a.error.code : null,
    })),
    plays: P.plays.map((p) => ({ src: p.src, ok: p.ok, err: p.err })),
    speech: P.speech.slice(),
    oscStarts: P.oscStarts, bufferStarts: P.bufferStarts, errors: P.errors.slice(),
  });
})();`;

async function openPage(env, { url, width = 1440, height = 900, mobile = false, touch = false, seed = null }) {
  const info = await (await fetch(`http://127.0.0.1:${env.port}/json/new?about:blank`, { method: 'PUT' })).json();
  const cdp = new Cdp(info.webSocketDebuggerUrl);
  await cdp.open();
  await cdp.send('Runtime.enable');
  await cdp.send('Log.enable');
  await cdp.send('Network.enable');
  await cdp.send('Page.enable');
  await cdp.send('Page.addScriptToEvaluateOnNewDocument', { source: INSTRUMENT });
  if (seed) await cdp.send('Page.addScriptToEvaluateOnNewDocument', { source: `(() => { try { if (!sessionStorage.getItem('__w607_seed')) { sessionStorage.setItem('__w607_seed','1'); ${seed} } } catch {} })();` });
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width, height, deviceScaleFactor: mobile ? 2 : 1, mobile: !!mobile,
  });
  if (touch) await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await cdp.send('Page.navigate', { url });
  await sleep(1800);
  return cdp;
}


async function waitFor(cdp, expr, timeout = 12000) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeout) {
    try { if (await cdp.evaluate(expr)) return true; } catch { /* retry */ }
    await sleep(250);
  }
  return false;
}

async function realClick(cdp, selector) {
  const rect = await cdp.evaluate(`(() => {
    const el = document.querySelector(${JSON.stringify(selector)});
    if (!el) return null;
    el.scrollIntoView({ block: 'center', inline: 'center' });
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height };
  })()`);
  if (!rect) throw new Error(`找不到元素 ${selector}`);
  const x = Math.round(rect.x);
  const y = Math.round(rect.y);
  await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
  await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
  await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
  await sleep(250);
}

async function realTap(cdp, selector) {
  const rect = await cdp.evaluate(`(() => {
    const el = document.querySelector(${JSON.stringify(selector)});
    if (!el) return null;
    el.scrollIntoView({ block: 'center', inline: 'center' });
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  })()`);
  if (!rect) throw new Error(`找不到元素 ${selector}`);
  const x = Math.round(rect.x);
  const y = Math.round(rect.y);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, id: 1, radiusX: 4, radiusY: 4, force: 1 }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await sleep(300);
}



async function dismissFate(cdp, tap = false) {
  const exists = await cdp.evaluate(`!!document.querySelector('#fate-pick.on')`);
  if (!exists) return false;
  const rect = await cdp.evaluate(`(() => {
    const btns = [...document.querySelectorAll('#fate-pick button')];
    const b = btns.find((x) => /就定这个命格|先不选/.test(x.textContent || '')) || btns.find((x) => /gold/.test(x.className));
    if (!b) return null;
    b.scrollIntoView({ block: 'center', inline: 'center' });
    const r = b.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  })()`);
  if (!rect) return false;
  const x = Math.round(rect.x), y = Math.round(rect.y);
  if (tap) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, id: 1, radiusX: 4, radiusY: 4, force: 1 }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  } else {
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
    await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
  }
  await sleep(350);
  return true;
}


async function shot(cdp, name) {
  if (!SAVE_SHOTS) return;
  try {
    fs.mkdirSync(SHOTS, { recursive: true });
    const r = await cdp.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(SHOTS, name), Buffer.from(r.data, 'base64'));
  } catch { /* ignore */ }
}

async function openArchive(cdp, tap = false) {
  const click = tap ? realTap : realClick;
  await click(cdp, '#btn-more');
  await sleep(220);
  await click(cdp, '#btn-archive');
  await sleep(450);
}

async function setRange(cdp, selector, value) {
  return cdp.evaluate(`(() => {
    const el = document.querySelector(${JSON.stringify(selector)});
    if (!el) return false;
    el.value = ${JSON.stringify(String(value))};
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  })()`);
}

function summarize(cdp) {
  return {
    consoleErrors: cdp.consoleErrors.slice(),
    exceptions: cdp.errors.slice(),
    netFails: cdp.netFails.slice(),
  };
}

/* ------------------------------------------------------------------ */
const result = { base: BASE, at: new Date().toISOString(), tests: {} };

async function withBrowser(tag, fn, width = 1440, height = 900) {
  const env = launch(tag, width, height);
  try {
    await waitVersion(env.port);
    return await fn(env);
  } finally {
    try { env.proc.kill('SIGKILL'); } catch { /* ignore */ }
    await sleep(150);
    try { fs.rmSync(env.userDir, { recursive: true, force: true }); } catch { /* ignore */ }
  }
}

/* ----------------------------- title ----------------------------- */
if (ONLY.has('title')) {
  result.tests.title = await withBrowser('title', async (env) => {
    const out = {};
    const cdp = await openPage(env, { url: `${BASE}/index.html?nointro=1` });
    try {
      out.beforeGesture = await cdp.evaluate('window.__audioSnap()');
      await realClick(cdp, '#menu-settings');
      await sleep(400);
      out.settingsText = await cdp.evaluate(`document.querySelector('#panel-root').innerText.slice(0, 600)`);
      await setRange(cdp, '#set-volume', 35);
      await setRange(cdp, '#set-music-volume', 40);
      await setRange(cdp, '#set-sfx-volume', 25);
      await sleep(150);
      out.afterRanges = await cdp.evaluate(`({
        settings: JSON.parse(localStorage.getItem('lingxu.settings.v1') || '{}'),
        audio: JSON.parse(localStorage.getItem('lingxu.audio.v1') || '{}'),
        labels: [...document.querySelectorAll('#panel-root .sr-name')].map((x) => x.textContent),
      })`);
      await cdp.send('Page.reload', { ignoreCache: true });
      await sleep(1600);
      out.afterReloadBeforeGesture = await cdp.evaluate('window.__audioSnap()');
      await realClick(cdp, '#menu-settings');
      await sleep(400);
      out.reloadedUi = await cdp.evaluate(`({
        volume: document.querySelector('#set-volume')?.value,
        music: document.querySelector('#set-music-volume')?.value,
        sfx: document.querySelector('#set-sfx-volume')?.value,
        labels: [...document.querySelectorAll('#panel-root .sr-name')].map((x) => x.textContent),
      })`);
      await realClick(cdp, '#panel-root .panel-close');
      await sleep(300);
      out.afterGesture = await cdp.evaluate('window.__audioSnap()');
      // 点菜单按钮，确认 click 音效真的起声
      await realClick(cdp, '#menu-settings');
      await sleep(300);
      out.afterClickSfx = await cdp.evaluate('window.__audioSnap()');
      // 静音
      await realClick(cdp, '[data-audio-mute]');
      await sleep(300);
      out.afterMute = await cdp.evaluate(`({
        snap: window.__audioSnap(),
        audio: JSON.parse(localStorage.getItem('lingxu.audio.v1') || '{}'),
        label: document.querySelector('[data-audio-mute]')?.closest('.set-row')?.querySelector('.sr-name')?.textContent,
      })`);
      const beforeMuteClick = out.afterMute.snap.oscStarts;
      await realClick(cdp, '#panel-root .panel-close');
      await sleep(250);
      out.mutedClickDelta = (await cdp.evaluate('window.__audioSnap().oscStarts')) - beforeMuteClick;
      // 取消静音
      await realClick(cdp, '#menu-settings');
      await sleep(300);
      await realClick(cdp, '[data-audio-mute]');
      await sleep(250);
      out.afterUnmute = await cdp.evaluate('window.__audioSnap()');
      // 新标签页（同一 profile 共享 localStorage）
      const t2 = await (await fetch(`http://127.0.0.1:${env.port}/json/new?about:blank`, { method: 'PUT' })).json();
      const cdp2 = new Cdp(t2.webSocketDebuggerUrl);
      await cdp2.open();
      await cdp2.send('Page.enable');
      await cdp2.send('Page.navigate', { url: `${BASE}/index.html?nointro=1` });
      await sleep(1500);
      out.newTab = await cdp2.evaluate(`({
        settings: JSON.parse(localStorage.getItem('lingxu.settings.v1') || '{}'),
        audio: JSON.parse(localStorage.getItem('lingxu.audio.v1') || '{}'),
        menu: !!document.querySelector('#menu-settings'),
      })`);
      await cdp2.close();
      // 减少动效
      await realClick(cdp, '[data-toggle="reduceMotion"]');
      await sleep(250);
      out.reduceMotion = await cdp.evaluate(`({
        motion: document.documentElement.dataset.motion || '',
        snap: window.__audioSnap(),
        toggle: document.querySelector('[data-toggle="reduceMotion"]')?.textContent,
      })`);
      const beforeMotionClick = out.reduceMotion.snap.oscStarts;
      await realClick(cdp, '#panel-root .panel-close');
      await sleep(250);
      out.reduceMotionClickDelta = (await cdp.evaluate('window.__audioSnap().oscStarts')) - beforeMotionClick;
      // 系统 prefers-reduced-motion
      await cdp.send('Emulation.setEmulatedMedia', {
        features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
      });
      await cdp.send('Page.reload', { ignoreCache: true });
      await sleep(1500);
      await realClick(cdp, '#menu-settings');
      await sleep(300);
      out.systemReduceMotion = await cdp.evaluate(`({
        motion: document.documentElement.dataset.motion || '',
        snap: window.__audioSnap(),
      })`);
      // 坏 localStorage
      await cdp.evaluate(`localStorage.setItem('lingxu.settings.v1', '{bad'); localStorage.setItem('lingxu.audio.v1', '{bad'); true`);
      await cdp.send('Page.reload', { ignoreCache: true });
      await sleep(1500);
      await realClick(cdp, '#menu-settings');
      await sleep(300);
      out.corruptStorage = await cdp.evaluate(`({
        volume: document.querySelector('#set-volume')?.value,
        music: document.querySelector('#set-music-volume')?.value,
        sfx: document.querySelector('#set-sfx-volume')?.value,
        labels: [...document.querySelectorAll('#panel-root .sr-name')].map((x) => x.textContent),
        snap: window.__audioSnap(),
      })`);
      out.diagnostics = summarize(cdp);
    } finally {
      await cdp.close();
    }
    return out;
  });
}

/* ----------------------------- scenes ----------------------------- */
if (ONLY.has('scenes')) {
  result.tests.scenes = await withBrowser('scenes', async (env) => {
    const out = {};
    const cdp = await openPage(env, { url: `${BASE}/scenes.html` });
    try {
      out.beforeGesture = await cdp.evaluate('window.__audioSnap()');
      await dismissFate(cdp);
      await openArchive(cdp, false);
      // 设置页签
      const tab = await cdp.evaluate(`(() => { const b = document.querySelector('[data-atab="settings"]'); if (!b) return false; b.click(); return true; })()`);
      await sleep(400);
      out.settingsTabOpened = tab;
      out.settingsText = await cdp.evaluate(`document.querySelector('#panel-root').innerText.slice(0, 700)`);
      // 点击后应有 AudioContext / BGM 回退
      await sleep(1200);
      out.afterGesture = await cdp.evaluate('window.__audioSnap()');
      await setRange(cdp, '#ar-sfx-volume', 40);
      await sleep(150);
      // 总音量/音乐音量按钮循环档位：0→25→50
      await cdp.evaluate(`(() => {
        const b1 = document.querySelector('[data-volume="volume"]');
        const b2 = document.querySelector('[data-volume="musicVolume"]');
        b1?.click(); b1?.click(); // 70 -> 75 -> 100? 实际 steps 按当前值 indexOf，需按实际值迭代
        b2?.click(); b2?.click();
        return true;
      })()`);
      await sleep(500);
      out.afterVolumeClicks = await cdp.evaluate(`({
        settings: JSON.parse(localStorage.getItem('lingxu.settings.v1') || '{}'),
        audio: JSON.parse(localStorage.getItem('lingxu.audio.v1') || '{}'),
        snap: window.__audioSnap(),
      })`);
      // 直接写入精确值验证总线增益
      await cdp.evaluate(`(() => {
        const s = JSON.parse(localStorage.getItem('lingxu.settings.v1') || '{}');
        s.volume = 50; s.musicVolume = 30; s.sound = true; s.bgm = true;
        localStorage.setItem('lingxu.settings.v1', JSON.stringify(s));
        localStorage.setItem('lingxu.audio.v1', JSON.stringify({ volume: 40, muted: false }));
        window.dispatchEvent(new Event('lingxu:audio-settings'));
        window.dispatchEvent(new StorageEvent('storage', { key: 'lingxu.settings.v1' }));
        return true;
      })()`);
      await sleep(1200);
      out.afterExactLevels = await cdp.evaluate('window.__audioSnap()');
      // 静音
      await realClick(cdp, '[data-audio-mute]');
      await sleep(1200);
      out.afterMute = await cdp.evaluate(`({
        audio: JSON.parse(localStorage.getItem('lingxu.audio.v1') || '{}'),
        snap: window.__audioSnap(),
      })`);
      const beforeMutedClick = out.afterMute.snap.oscStarts;
      await cdp.evaluate(`document.querySelector('#ar-test')?.click()`);
      await sleep(300);
      out.mutedClickDelta = (await cdp.evaluate('window.__audioSnap().oscStarts')) - beforeMutedClick;
      // 取消静音
      await realClick(cdp, '[data-audio-mute]');
      await sleep(800);
      out.afterUnmute = await cdp.evaluate('window.__audioSnap()');
      // 减少动效
      await realClick(cdp, '[data-motion-toggle]');
      await sleep(400);
      out.reduceMotion = await cdp.evaluate(`({
        motion: document.documentElement.dataset.motion || '',
        snap: window.__audioSnap(),
      })`);
      // 切后台（真实第二标签页）
      const t2 = await (await fetch(`http://127.0.0.1:${env.port}/json/new?about:blank`, { method: 'PUT' })).json();
      const cdp2 = new Cdp(t2.webSocketDebuggerUrl);
      await cdp2.open();
      await cdp2.send('Page.enable');
      await cdp2.send('Page.bringToFront');
      await sleep(1500);
      out.hiddenState = await cdp.evaluate('document.hidden');
      const hiddenBefore = await cdp.evaluate('window.__audioSnap()');
      await sleep(1800);
      const hiddenAfter = await cdp.evaluate('window.__audioSnap()');
      out.background = {
        hidden: out.hiddenState,
        bufferDelta: hiddenAfter.bufferStarts - hiddenBefore.bufferStarts,
        oscDelta: hiddenAfter.oscStarts - hiddenBefore.oscStarts,
      };
      await cdp.send('Page.bringToFront');
      await sleep(1200);
      out.foreground = await cdp.evaluate(`({
        hidden: document.hidden,
        snap: window.__audioSnap(),
      })`);
      await cdp2.close();
      out.diagnostics = summarize(cdp);
    } finally {
      await cdp.close();
    }
    return out;
  });
}

/* ----------------------------- pano ----------------------------- */
if (ONLY.has('pano')) {
  result.tests.pano = await withBrowser('pano', async (env) => {
    const out = {};
    const cdp = await openPage(env, { url: `${BASE}/panorama.html` });
    try {
      out.beforeGesture = await cdp.evaluate('window.__audioSnap()');
      // 跳过入场（若按钮存在）
      const hasSkip = await cdp.evaluate(`!!document.querySelector('#intro-skip')`);
      out.hasSkip = hasSkip;
      if (hasSkip) {
        await realClick(cdp, '#intro-skip');
        await sleep(1800);
      } else {
        await realClick(cdp, 'body');
        await sleep(1500);
      }
      out.afterGesture = await cdp.evaluate('window.__audioSnap()');
      // 打开命簿设置
      const hasBook = await cdp.evaluate(`!!document.querySelector('#btn-book')`);
      out.hasBook = hasBook;
      if (hasBook) {
        await cdp.evaluate(`document.querySelector('#btn-book')?.click()`);
        await sleep(500);
        out.bookText = await cdp.evaluate(`document.querySelector('#panel-root').innerText.slice(0, 900)`);
        // 点两次音效音量“小”看写入哪个键
        await cdp.evaluate(`(() => {
          const b = document.querySelector('[data-vol="-"][data-volume="sfxVolume"]');
          b?.click();
          return true;
        })()`);
        await sleep(300);
        out.afterSfxDown = await cdp.evaluate(`({
          settings: JSON.parse(localStorage.getItem('lingxu.settings.v1') || '{}'),
          audio: JSON.parse(localStorage.getItem('lingxu.audio.v1') || '{}'),
          snap: window.__audioSnap(),
          bookText: document.querySelector('#panel-root').innerText.slice(0, 500),
        })`);
        await cdp.evaluate(`document.querySelector('[data-audio-mute]')?.click()`);
        await sleep(500);
        out.afterMute = await cdp.evaluate(`({
          audio: JSON.parse(localStorage.getItem('lingxu.audio.v1') || '{}'),
          snap: window.__audioSnap(),
          bookText: document.querySelector('#panel-root').innerText.slice(0, 260),
        })`);
      }
      out.diagnostics = summarize(cdp);
    } finally {
      await cdp.close();
    }
    return out;
  });
}

/* ----------------------------- mobile ----------------------------- */
if (ONLY.has('mobile')) {
  result.tests.mobile = await withBrowser('mobile', async (env) => {
    const out = {};
    const cdp = await openPage(env, { url: `${BASE}/index.html?nointro=1`, width: 390, height: 844, mobile: true, touch: true });
    try {
      out.beforeGesture = await cdp.evaluate('window.__audioSnap()');
      await realTap(cdp, '#menu-settings');
      await sleep(500);
      out.titleSettings = await cdp.evaluate(`({
        open: document.querySelector('#panel-root').classList.contains('open'),
        overflow: document.documentElement.scrollWidth - window.innerWidth,
        hasControls: !!document.querySelector('#set-volume') && !!document.querySelector('#set-sfx-volume') && !!document.querySelector('[data-audio-mute]'),
        activation: window.navigator.userActivation ? { active: navigator.userActivation.isActive, been: navigator.userActivation.hasBeenActive } : null,
        touchPoints: navigator.maxTouchPoints,
        snap: window.__audioSnap(),
      })`);
      await realClick(cdp, '#panel-root .panel-close');
      await sleep(500);
      out.titleAfterMouse = await cdp.evaluate('window.__audioSnap()');
      // 主游戏移动端
      await cdp.send('Page.navigate', { url: `${BASE}/scenes.html` });
      await sleep(2000);
      await dismissFate(cdp, true);
      await openArchive(cdp, true);
      await cdp.evaluate(`document.querySelector('[data-atab="settings"]')?.click()`);
      await sleep(400);
      out.scenesSettings = await cdp.evaluate(`({
        open: document.querySelector('#panel-root').classList.contains('open'),
        overflow: document.documentElement.scrollWidth - window.innerWidth,
        hasControls: !!document.querySelector('#ar-sfx-volume') && !!document.querySelector('[data-audio-mute]') && !!document.querySelector('[data-motion-toggle]'),
        activation: window.navigator.userActivation ? { active: navigator.userActivation.isActive, been: navigator.userActivation.hasBeenActive } : null,
        snap: window.__audioSnap(),
      })`);
      await realClick(cdp, '#ar-test');
      await sleep(600);
      out.scenesAfterMouse = await cdp.evaluate('window.__audioSnap()');
      out.diagnostics = summarize(cdp);
    } finally {
      await cdp.close();
    }
    return out;
  });
}


/* ----------------------------- touch (non-mobile-emulation) ----------------------------- */
if (ONLY.has('touch')) {
  result.tests.touch = await withBrowser('touch', async (env) => {
    const out = {};
    const cdp = await openPage(env, { url: `${BASE}/index.html?nointro=1`, width: 390, height: 844, mobile: false, touch: true });
    try {
      out.beforeGesture = await cdp.evaluate('window.__audioSnap()');
      await realTap(cdp, '#menu-settings');
      await sleep(500);
      out.afterTap = await cdp.evaluate(`({
        open: document.querySelector('#panel-root').classList.contains('open'),
        overflow: document.documentElement.scrollWidth - window.innerWidth,
        activation: navigator.userActivation ? { active: navigator.userActivation.isActive, been: navigator.userActivation.hasBeenActive } : null,
        touchPoints: navigator.maxTouchPoints,
        snap: window.__audioSnap(),
      })`);
      out.diagnostics = summarize(cdp);
    } finally { await cdp.close(); }
    return out;
  });
}

/* ----------------------------- viewports ----------------------------- */
if (ONLY.has('viewports')) {
  result.tests.viewports = [];
  for (const vp of [
    { name: '1440x900', w: 1440, h: 900, mobile: false },
    { name: '1024x768', w: 1024, h: 768, mobile: false },
    { name: '768x1024', w: 768, h: 1024, mobile: false },
    { name: '390x844-mobile', w: 390, h: 844, mobile: true },
  ]) {
    const rec = await withBrowser(`vp-${vp.name}`, async (env) => {
      const cdp = await openPage(env, { url: `${BASE}/index.html?nointro=1`, width: vp.w, height: vp.h, mobile: vp.mobile, touch: vp.mobile });
      try {
        await (vp.mobile ? realTap(cdp, '#menu-settings') : realClick(cdp, '#menu-settings'));
        await sleep(450);
        const title = await cdp.evaluate(`({
          overflow: document.documentElement.scrollWidth - window.innerWidth,
          panelOverflow: (() => { const p = document.querySelector('#panel-root .panel'); return p ? p.scrollWidth - p.clientWidth : -1; })(),
          controls: [...document.querySelectorAll('#panel-root input[type=range]')].length,
          snap: window.__audioSnap(),
        })`);
        await shot(cdp, `title-settings-${vp.name}.png`);
        await cdp.send('Page.navigate', { url: `${BASE}/scenes.html` });
        await sleep(1800);
        await dismissFate(cdp, vp.mobile);
        await openArchive(cdp, vp.mobile);
        await cdp.evaluate(`document.querySelector('[data-atab="settings"]')?.click()`);
        await sleep(350);
        const scenes = await cdp.evaluate(`({
          overflow: document.documentElement.scrollWidth - window.innerWidth,
          panelOverflow: (() => { const p = document.querySelector('#panel-root .panel'); return p ? p.scrollWidth - p.clientWidth : -1; })(),
          controls: [...document.querySelectorAll('#panel-root input[type=range]')].length,
          snap: window.__audioSnap(),
        })`);
        await shot(cdp, `scenes-settings-${vp.name}.png`);
        return { viewport: vp.name, title, scenes, diagnostics: summarize(cdp) };
      } finally { await cdp.close(); }
    });
    result.tests.viewports.push(rec);
  }
}


/* ----------------------------- yujian ----------------------------- */
if (ONLY.has('yujian')) {
  result.tests.yujian = await withBrowser('yujian', async (env) => {
    const out = {};
    const cdp = await openPage(env, { url: `${BASE}/yujian.html`, seed: `
      localStorage.setItem('lingxu.settings.v1', JSON.stringify({ sound: false, bgm: false, volume: 0, musicVolume: 0, sfxVolume: 0 }));
      localStorage.setItem('lingxu.audio.v1', JSON.stringify({ volume: 0, muted: true }));
    ` });
    try {
      out.ready = await waitFor(cdp, 'window.__yujian && window.__yujian.ready', 15000);
      out.beforeGesture = await cdp.evaluate('window.__audioSnap()');
      await realClick(cdp, '#stage');
      await sleep(700);
      out.afterGesture = await cdp.evaluate(`({
        globalAudio: JSON.parse(localStorage.getItem('lingxu.audio.v1') || '{}'),
        globalSettings: JSON.parse(localStorage.getItem('lingxu.settings.v1') || '{}'),
        snap: window.__audioSnap(),
        audioTxt: document.querySelector('#audio-txt')?.textContent,
      })`);
      // 默认全局设置（未静音）下的主增益：0.5 × audioLevels().sfx = 0.5 × 0.7 × 0.6 = 0.21
      await cdp.evaluate(`localStorage.clear(); true`);
      await cdp.send('Page.reload', { ignoreCache: true });
      await waitFor(cdp, 'window.__yujian && window.__yujian.ready', 15000);
      await sleep(300);
      await realClick(cdp, '#stage');
      await sleep(600);
      out.afterGestureDefault = await cdp.evaluate(`({
        globalAudio: JSON.parse(localStorage.getItem('lingxu.audio.v1') || '{}'),
        snap: window.__audioSnap(),
      })`);
      out.diagnostics = summarize(cdp);
    } finally { await cdp.close(); }
    return out;
  });
}

/* ----------------------------- backhill ----------------------------- */
if (ONLY.has('backhill')) {
  result.tests.backhill = await withBrowser('backhill', async (env) => {
    const out = {};
    const cdp = await openPage(env, { url: `${BASE}/backhill.html` });
    try {
      await waitFor(cdp, `!!document.querySelector('#stage canvas')`, 20000);
      await sleep(800);
      out.beforeGesture = await cdp.evaluate('window.__audioSnap()');
      out.woke = await cdp.evaluate(`(() => {
        const c = document.querySelector('#stage canvas');
        if (!c) return false;
        c.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: 400, clientY: 300, pointerId: 1, pointerType: 'mouse', button: 0 }));
        return true;
      })()`);
      await sleep(1200);
      out.afterWake = await cdp.evaluate(`({ snap: window.__audioSnap(), btn: document.querySelector('#btn-sound')?.textContent, veil: document.querySelector('#veil')?.className })`);
      await cdp.evaluate(`document.querySelector('#btn-sound')?.click()`);
      await sleep(1300);
      out.afterSoundOff = await cdp.evaluate(`({ snap: window.__audioSnap(), btn: document.querySelector('#btn-sound')?.textContent, settings: JSON.parse(localStorage.getItem('lingxu.settings.v1') || '{}') })`);
      await cdp.evaluate(`document.querySelector('#btn-sound')?.click()`);
      await sleep(1300);
      out.afterSoundOn = await cdp.evaluate(`({ snap: window.__audioSnap(), btn: document.querySelector('#btn-sound')?.textContent })`);
      out.diagnostics = summarize(cdp);
    } finally { await cdp.close(); }
    return out;
  });
}

/* ----------------------------- abyss ----------------------------- */
if (ONLY.has('abyss')) {
  result.tests.abyss = await withBrowser('abyss', async (env) => {
    const out = {};
    const cdp = await openPage(env, { url: `${BASE}/abyss.html` });
    try {
      out.ready = await waitFor(cdp, `window.__abyss && window.__abyss.state === 'menu'`, 20000);
      out.beforeGesture = await cdp.evaluate('window.__audioSnap()');
      await realClick(cdp, '#btn-start');
      await sleep(1800);
      out.afterStart = await cdp.evaluate(`({
        state: window.__abyss?.state,
        snap: window.__audioSnap(),
        musicOn: window.__abyss?.musicOn,
      })`);
      out.diagnostics = summarize(cdp);
    } finally { await cdp.close(); }
    return out;
  });
}

/* ----------------------------- secret ----------------------------- */
if (ONLY.has('secret')) {
  result.tests.secret = await withBrowser('secret', async (env) => {
    const out = {};
    const cdp = await openPage(env, { url: `${BASE}/secret-realm.html` });
    try {
      out.loadingReady = await waitFor(cdp, `document.querySelector('#loading')?.classList.contains('ready')`, 20000);
      out.beforeGesture = await cdp.evaluate('window.__audioSnap()');
      await realClick(cdp, '#loading');
      await sleep(1500);
      out.afterStart = await cdp.evaluate(`({ snap: window.__audioSnap(), loading: document.querySelector('#loading')?.className })`);
      out.diagnostics = summarize(cdp);
    } finally { await cdp.close(); }
    return out;
  });
}

/* ----------------------------- shijing ----------------------------- */
if (ONLY.has('shijing')) {
  result.tests.shijing = await withBrowser('shijing', async (env) => {
    const out = {};
    const cdp = await openPage(env, { url: `${BASE}/shijing.html`, seed: `
      localStorage.setItem('lingxu.settings.v1', JSON.stringify({ sound: false, bgm: false, volume: 0 }));
      localStorage.setItem('lingxu.audio.v1', JSON.stringify({ volume: 0, muted: true }));
    ` });
    try {
      out.ready = await waitFor(cdp, `!!document.querySelector('#btn-audio')`, 15000);
      await sleep(1200);
      out.beforeToggle = await cdp.evaluate('window.__audioSnap()');
      await realClick(cdp, '#btn-audio');
      await sleep(1200);
      out.afterToggleOn = await cdp.evaluate(`({ snap: window.__audioSnap(), txt: document.querySelector('#audio-txt')?.textContent, globalAudio: JSON.parse(localStorage.getItem('lingxu.audio.v1') || '{}') })`);
      await cdp.evaluate(`localStorage.clear(); true`);
      await cdp.send('Page.reload', { ignoreCache: true });
      await waitFor(cdp, `!!document.querySelector('#btn-audio')`, 15000);
      await sleep(800);
      await realClick(cdp, '#btn-audio');
      await sleep(900);
      out.afterToggleDefault = await cdp.evaluate(`({ snap: window.__audioSnap(), txt: document.querySelector('#audio-txt')?.textContent })`);
      out.diagnostics = summarize(cdp);
    } finally { await cdp.close(); }
    return out;
  });
}

/* ----------------------------- online ----------------------------- */
if (ONLY.has('online')) {
  result.tests.online = await withBrowser('online', async (env) => {
    const out = {};
    const cdp = await openPage(env, { url: 'https://xiuxian1-a10.pages.dev/scenes.html', width: 1440, height: 900 });
    try {
      out.beforeGesture = await cdp.evaluate('window.__audioSnap()');
      await dismissFate(cdp);
      await openArchive(cdp, false);
      await sleep(800);
      out.afterGesture = await cdp.evaluate('window.__audioSnap()');
      out.audios = await cdp.evaluate(`window.__audioSnap().audios`);
      // 保留方案：文件 BGM 跟随总音量/音乐音量/静音
      await cdp.evaluate(`(() => {
        const s = JSON.parse(localStorage.getItem('lingxu.settings.v1') || '{}');
        s.volume = 50; s.musicVolume = 30; s.sound = true; s.bgm = true;
        localStorage.setItem('lingxu.settings.v1', JSON.stringify(s));
        window.dispatchEvent(new Event('lingxu:audio-settings'));
        return true;
      })()`);
      await sleep(900);
      out.afterLevels = await cdp.evaluate(`({
        contexts: window.__audioSnap().contexts.map((c) => ({ id: c.id, state: c.state, gains: c.gains.slice(0, 4) })),
        audios: window.__audioSnap().audios,
      })`);
      await cdp.evaluate(`(() => {
        localStorage.setItem('lingxu.audio.v1', JSON.stringify({ volume: 60, muted: true }));
        window.dispatchEvent(new Event('lingxu:audio-settings'));
        return true;
      })()`);
      await sleep(900);
      out.afterMute = await cdp.evaluate(`({
        contexts: window.__audioSnap().contexts.map((c) => ({ id: c.id, state: c.state, gains: c.gains.slice(0, 4) })),
        audios: window.__audioSnap().audios,
      })`);
      await cdp.evaluate(`(() => {
        localStorage.setItem('lingxu.audio.v1', JSON.stringify({ volume: 60, muted: false }));
        window.dispatchEvent(new Event('lingxu:audio-settings'));
        return true;
      })()`);
      await sleep(900);
      out.afterUnmute = await cdp.evaluate(`({
        contexts: window.__audioSnap().contexts.map((c) => ({ id: c.id, state: c.state, gains: c.gains.slice(0, 4) })),
        audios: window.__audioSnap().audios,
      })`);
      // 切后台真实第二标签页
      const t2 = await (await fetch(`http://127.0.0.1:${env.port}/json/new?about:blank`, { method: 'PUT' })).json();
      const cdp2 = new Cdp(t2.webSocketDebuggerUrl);
      await cdp2.open();
      await cdp2.send('Page.enable');
      await cdp2.send('Page.bringToFront');
      await sleep(1500);
      out.hiddenState = await cdp.evaluate('document.hidden');
      out.hiddenSnap = await cdp.evaluate('window.__audioSnap()');
      await cdp.send('Page.bringToFront');
      await sleep(1500);
      out.foreground = await cdp.evaluate(`({ hidden: document.hidden, snap: window.__audioSnap() })`);
      await cdp2.close();
      out.diagnostics = summarize(cdp);
    } finally { await cdp.close(); }
    return out;
  });
}

fs.writeFileSync(OUT, JSON.stringify(result, null, 2));
console.log(`written ${OUT}`);
