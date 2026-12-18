/* 灵墟 · 标题页主题曲《入墟》（W7-C1）
 * ------------------------------------------------------------
 * 文件：public/assets/voice/bgm/theme-title-01.ogg
 * 72 s 整文件无缝循环（D 宫五声 / 60 BPM）；WebAudio decodeAudioData + loop=true，
 * 样本级循环，不走 <audio> 的 ended 重播。
 * 授权：项目原创程序化合成（scripts/make-theme-w7c1.py），L-02 台账 CLEAR。
 * 音量：沿用 lingxu.settings.v1 / lingxu.audio.v1（audio-bus.js 的 music 通道 ×0.85）。
 * 自动播放：浏览器拦截时等首次真实手势解锁；切后台暂停，回前台续播（同一音源）。
 */
import { audioLevels, subscribeAudioSettings } from './audio-bus.js';

export const TITLE_THEME_URL = './assets/voice/bgm/theme-title-01.ogg';
const FADE_IN_S = 1.2;
const FADE_S = 0.25;
const FADE_OUT_S = 0.3;

let ctx = null;
let buffer = null;
let source = null;
let gain = null;
let analyser = null;
let timeData = null;
let started = false;
let loading = false;
let unloading = false;
let lastError = '';
let sourceStartedAt = 0;
let unsubscribe = null;
let bound = false;

function musicTarget() {
  const lv = audioLevels().music;
  return lv <= 0 ? 0 : Math.min(1, lv * 0.85);
}

function ensureContext() {
  if (ctx) return ctx;
  const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
  if (!AC) return null;
  try {
    ctx = new AC();
  } catch {
    ctx = null;
  }
  return ctx;
}

function ensureGraph() {
  if (!ctx) return false;
  if (gain) return true;
  try {
    gain = ctx.createGain();
    gain.gain.value = 0;
    analyser = ctx.createAnalyser();
    analyser.fftSize = 2048;
    analyser.smoothingTimeConstant = 0.55;
    gain.connect(analyser);
    analyser.connect(ctx.destination);
    timeData = new Float32Array(analyser.fftSize);
    return true;
  } catch {
    gain = null;
    analyser = null;
    return false;
  }
}

function ramp(target, seconds) {
  if (!gain || !ctx) return;
  const t = ctx.currentTime;
  const from = gain.gain.value;
  try {
    gain.gain.cancelScheduledValues(t);
    gain.gain.setValueAtTime(from, t);
    gain.gain.linearRampToValueAtTime(Math.max(0, Math.min(1, target)), t + Math.max(0.01, seconds));
  } catch {
    gain.gain.value = target;
  }
}

function startSource() {
  if (unloading || source || !ctx || !buffer || !gain) return false;
  const target = musicTarget();
  if (target <= 0) return false;
  try {
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    src.connect(gain);
    const t = ctx.currentTime;
    gain.gain.cancelScheduledValues(t);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(target, t + FADE_IN_S);
    src.start(t);
    source = src;
    sourceStartedAt = t;
    return true;
  } catch (e) {
    lastError = String(e);
    return false;
  }
}

function stopSource() {
  if (!source) return;
  const old = source;
  source = null;
  try { old.stop(); } catch { /* ignore */ }
  try { old.disconnect(); } catch { /* ignore */ }
}

function applyLevel() {
  const target = musicTarget();
  if (!ctx || !gain) return;
  if (target <= 0) {
    ramp(0, FADE_OUT_S);
    return;
  }
  if (ctx.state === 'suspended') {
    try { ctx.resume().catch(() => {}); } catch { /* ignore */ }
  }
  if (source) ramp(target, FADE_S);
  else if (ctx.state === 'running') startSource();
  else if (buffer) {
    /* 允许自动播放的环境（或已有用户激活）：直接排入音源，等 resume 生效即开声 */
    startSource();
  }
}

async function tryResume() {
  if (!ctx) return false;
  if (ctx.state === 'suspended') {
    try { await ctx.resume(); } catch { return false; }
  }
  return ctx.state === 'running';
}

function onGesture() {
  if (!bound) return;
  ensureContext();
  if (!ctx) return;
  tryResume().then((ok) => {
    if (!ok) return;
    if (buffer) applyLevel();
  });
}

function onVisibility() {
  if (!ctx) return;
  if (document.hidden) {
    try { ctx.suspend().catch(() => {}); } catch { /* ignore */ }
  } else {
    tryResume().then((ok) => { if (ok && source) ramp(musicTarget(), FADE_S); });
  }
}

function bindEvents() {
  if (bound) return;
  bound = true;
  ['pointerdown', 'mousedown', 'touchstart', 'keydown', 'click'].forEach((ev) => {
    window.addEventListener(ev, onGesture, { capture: true, passive: true });
  });
  document.addEventListener('visibilitychange', onVisibility);
  unsubscribe = subscribeAudioSettings(() => {
    if (!unloading) applyLevel();
  });
  window.addEventListener('pagehide', () => {
    unloading = true;
    stopSource();
    try { if (unsubscribe) unsubscribe(); } catch { /* ignore */ }
    unsubscribe = null;
  }, { once: true });
}

function decode(ctxRef, arr) {
  return new Promise((resolve, reject) => {
    let settled = false;
    const ok = (b) => { if (!settled) { settled = true; resolve(b); } };
    const fail = (e) => { if (!settled) { settled = true; reject(e); } };
    try {
      const p = ctxRef.decodeAudioData(arr, ok, fail);
      if (p && typeof p.then === 'function') p.then(ok).catch(fail);
    } catch (e) {
      fail(e);
    }
  });
}

async function load() {
  if (started || loading) return;
  loading = true;
  lastError = '';
  ensureContext();
  if (!ctx || !ensureGraph()) { loading = false; return; }
  try {
    const res = await fetch(TITLE_THEME_URL);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const arr = await res.arrayBuffer();
    buffer = await decode(ctx, arr);
    started = true;
    if (!document.hidden) {
      if (ctx.state === 'running') applyLevel();
      else tryResume().then((ok) => { if (ok) applyLevel(); });
    }
  } catch (e) {
    lastError = String(e && e.message ? e.message : e);
  } finally {
    loading = false;
  }
}

/** 启动标题页主题曲：加载文件、绑定首次手势解锁、跟随音量/静音设置。 */
export function startTitleTheme() {
  if (typeof window === 'undefined') return;
  bindEvents();
  if (!ctx) ensureContext();
  load();
}

/** 诊断/验收用：当前播放与循环状态（不参与玩法逻辑）。 */
export function titleThemeState() {
  let rms = 0;
  let peak = 0;
  if (analyser && timeData) {
    try {
      analyser.getFloatTimeDomainData(timeData);
      for (let i = 0; i < timeData.length; i += 1) {
        const v = timeData[i];
        rms += v * v;
        const a = v < 0 ? -v : v;
        if (a > peak) peak = a;
      }
      rms = Math.sqrt(rms / timeData.length);
    } catch { /* ignore */ }
  }
  const dur = buffer ? buffer.duration : 0;
  const elapsed = source && ctx ? Math.max(0, ctx.currentTime - sourceStartedAt) : 0;
  return {
    url: TITLE_THEME_URL,
    loaded: !!buffer,
    duration: dur,
    started: !!source,
    loop: !!source && source.loop,
    contextState: ctx ? ctx.state : 'none',
    level: musicTarget(),
    gain: gain ? gain.gain.value : 0,
    currentTime: dur > 0 ? elapsed % dur : 0,
    rms,
    peak,
    error: lastError,
  };
}

/* 证据 / 自动化测试钩子（只读诊断 + 手动解锁） */
if (typeof window !== 'undefined') {
  window.__lingxuTitleTheme = {
    start: startTitleTheme,
    state: titleThemeState,
    unlock: onGesture,
  };
}
