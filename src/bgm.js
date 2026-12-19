/* W7-C4（2026-12-18）：移动端（粗指针/触屏）BGM 输出上限 70%（安全音量）；文件缺失/解码失败
 * 缓存失败结果并保持 startSynth 合成古琴回退（playing() 计入 synth，不再反复重拉）；诊断口补
 * unlocked/safeScale/failedTracks。未改 C1 主题曲、C2 音频文件、路由与存档 key。 */
/* 灵墟 · 场景 BGM（W7-C2）
 * ------------------------------------------------------------------
 * 四首场景曲（与 W7-C1 主题曲《入墟》同一调性 / 配器 / 授权流程）：
 *   gate        山门        public/assets/voice/bgm/bgm-gate-01.ogg
 *   main        主游戏      public/assets/voice/bgm/bgm-main-01.ogg
 *   backhill    后山        public/assets/voice/bgm/bgm-backhill-01.ogg
 *   tribulation 渡劫 / 结局 public/assets/voice/bgm/bgm-tribulation-01.ogg
 * 均为 D 宫五声 60 BPM，Ogg Vorbis q6，90–120 s 整周期；文件首尾各 2 s 环形 guard，
 * 以 AudioBufferSourceNode.loopStart/loopEnd 精确循环（接缝在码流内部，见
 * docs/review/w7/C2/loop-points.json 与每首 measure.json）。
 *
 * 播放：WebAudio decodeAudioData + loop=true，整周期样本级循环；切场景/结局用
 * 0.7–1.0 s 交叉淡入淡出；音量/静音沿用 audio-bus.js 的 music 通道（×0.85）。
 * 首次交互解锁：pointerdown / mousedown / touchstart / keydown / click 任一手势。
 * 切后台挂起 AudioContext，回前台续播同一条音源。
 * 文件缺失/解码失败时回退到现场合成古琴（startSynth）。
 */
import { audioLevels, subscribeAudioSettings } from './audio-bus.js';

const DIR = './assets/voice/bgm/';
const FADE_IN_MS = 1000;
const FADE_OUT_MS = 800;
const MASTER_FADE_MS = 200;
const SESSION_KEY = 'lingxu.bgm.v2';
const MOBILE_SAFE_SCALE = 0.7;

function mobileAudioDevice() {
  try {
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      && window.matchMedia('(pointer: coarse)').matches) return true;
    if (typeof navigator !== 'undefined' && Number(navigator.maxTouchPoints) > 0) return true;
  } catch { /* 忽略环境差异 */ }
  return false;
}

function mobileSafeScale() {
  return mobileAudioDevice() ? MOBILE_SAFE_SCALE : 1;
}

export const TRACKS = Object.freeze({
  title: { file: 'theme-title-01.ogg', label: '入墟（标题）', loopStart: 0, loopEnd: 72.0, duration: 72.0 },
  gate: { file: 'bgm-gate-01.ogg', label: '山门', loopStart: 2.195057, loopEnd: 98.195057, duration: 96.0 },
  main: { file: 'bgm-main-01.ogg', label: '案上灯（主游戏）', loopStart: 2.211995, loopEnd: 106.211995, duration: 104.0 },
  backhill: { file: 'bgm-backhill-01.ogg', label: '后山灯火', loopStart: 2.332177, loopEnd: 102.332177, duration: 100.0 },
  tribulation: { file: 'bgm-tribulation-01.ogg', label: '渡劫', loopStart: 2.052041, loopEnd: 114.052041, duration: 112.0 },
});

/** 设置里的「换一首」候选（4 首场景曲；random 表示按场景自动）。 */
export const SCENE_TRACKS = Object.freeze(['gate', 'main', 'backhill', 'tribulation']);
export const TRACK_LABELS = Object.freeze(SCENE_TRACKS.map((k) => TRACKS[k].label));

let ctx = null;
let master = null;
let analyser = null;
let timeData = null;
let active = null;          // { name, source, gain, loopStart, loopEnd, startedAt, offset }
let fading = [];            // 正在淡出的旧曲
const buffers = new Map();  // name -> { buffer } | { promise }
const failedBuffers = new Map(); // name -> 最近一次缺失/解码失败原因（会话内不重复重拉）
const errors = [];
const history = [];

let scene = '';
let pick = 'random';
let mode = 'peace';         // peace | battle
let wanted = false;
let running = false;
let ending = false;
let lastError = '';
let switchToken = 0;
let bound = false;
let gestureSeen = false;
let unsubscribe = null;
let hiddenByVisibility = false;

/* —— 现场合成古琴回退（文件缺失/解码失败时用；verify-rights-ledger 要求保留） —— */
let synth = null;
let synthTimer = null;

const SYNTH_BPM = 52;
const SYNTH_SPB = 60 / SYNTH_BPM;
const SYNTH_LOOP_BEATS = 48;
const SYNTH_FREQ = {
  D2: 73.42, A2: 110.0, D3: 146.83, A3: 220.0,
  D4: 293.66, E4: 329.63, 'F#4': 369.99, A4: 440.0, B4: 493.88,
  D5: 587.33, 'F#5': 739.99, A5: 880.0,
};
const SYNTH_MELODY = [
  [0, 'D4'], [0.75, 'E4'], [1.5, 'A4'], [2.5, 'F#4'], [3.5, 'E4'], [4.5, 'D4'],
  [6, 'A3'], [7, 'E4'], [8, 'B4'], [9, 'A4'], [9.75, 'F#4'], [11, 'F#4'], [12, 'E4'], [13.5, 'D4'], [15, 'A3'],
  [16, 'D4'], [17, 'E4'], [18, 'F#4'], [19, 'A4'], [19.75, 'B4'], [21, 'B4'],
  [22.5, 'A4'], [24, 'F#4'], [25, 'E4'], [25.75, 'D4'], [27, 'E4'],
  [28, 'A4'], [29, 'B4'], [30, 'D5'], [31, 'B4'], [32.5, 'A4'], [34, 'F#4'],
  [36, 'D5'], [37, 'A4'], [38, 'B4'], [39.5, 'A4'], [41, 'F#4'], [42.5, 'E4'], [43, 'D4'],
  [44, 'D4'], [45, 'A3'], [46, 'E4'], [47, 'D4'],
];

/* 兼容旧诊断口：musicLevel / setLevel 仍保留。 */
export function musicLevel() {
  return audioLevels().music * 0.85 * mobileSafeScale();
}

function musicTarget() {
  const lv = audioLevels().music;
  return lv <= 0 ? 0 : Math.min(1, lv * 0.85 * mobileSafeScale());
}

function now() {
  return ctx ? ctx.currentTime : 0;
}

function saveError(e) {
  lastError = String(e && e.message ? e.message : e);
  errors.push({ at: Date.now(), error: lastError });
  if (errors.length > 20) errors.shift();
}

function sceneFromLocation() {
  let path = '';
  try { path = String(location.pathname || '').toLowerCase(); } catch { /* ignore */ }
  if (/panorama\.html$/.test(path)) return 'gate';
  if (/backhill\.html$/.test(path) || /shijing\.html$/.test(path)) return 'backhill';
  if (/scenes\.html$/.test(path)) return 'main';
  if (/(^|\/)index\.html$/.test(path) || path.endsWith('/')) return 'title';
  return 'main';
}

function resolveTrackName(sceneName = scene, pickName = pick) {
  if (pickName !== undefined && pickName !== null && pickName !== 'random') {
    const idx = Number(pickName);
    if (Number.isInteger(idx) && idx >= 0) return SCENE_TRACKS[idx % SCENE_TRACKS.length];
  }
  const sc = sceneName || sceneFromLocation();
  return TRACKS[sc] ? sc : 'main';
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
  if (master) return true;
  try {
    master = ctx.createGain();
    master.gain.value = musicTarget();
    analyser = ctx.createAnalyser();
    analyser.fftSize = 2048;
    analyser.smoothingTimeConstant = 0.55;
    timeData = new Float32Array(analyser.fftSize);
    master.connect(analyser);
    analyser.connect(ctx.destination);
    return true;
  } catch (e) {
    saveError(e);
    master = null;
    analyser = null;
    timeData = null;
    return false;
  }
}

function rampMaster(target, seconds = MASTER_FADE_MS / 1000) {
  if (!master || !ctx) return;
  const t = ctx.currentTime;
  const from = master.gain.value;
  try {
    master.gain.cancelScheduledValues(t);
    master.gain.setValueAtTime(from, t);
    master.gain.linearRampToValueAtTime(Math.max(0, Math.min(1, target)), t + Math.max(0.01, seconds));
  } catch {
    master.gain.value = target;
  }
}

function rampGain(node, target, ms) {
  if (!node || !ctx) return;
  const t = ctx.currentTime;
  try {
    node.gain.cancelScheduledValues(t);
    node.gain.setValueAtTime(node.gain.value, t);
    node.gain.linearRampToValueAtTime(Math.max(0, Math.min(1, target)), t + Math.max(0.01, ms / 1000));
  } catch {
    node.gain.value = target;
  }
}

function currentOffset(name) {
  const tr = TRACKS[name];
  if (!active || active.name !== name || !ctx) return 0;
  const loopLen = Math.max(0.05, active.loopEnd - active.loopStart);
  let pos = (active.offset - active.loopStart) + (ctx.currentTime - active.startedAt);
  pos %= loopLen;
  if (pos < 0) pos += loopLen;
  return pos;
}

function readSession() {
  try {
    const o = JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null');
    return o && typeof o === 'object' ? o : null;
  } catch { return null; }
}

function saveSession() {
  if (!active || !ctx) return;
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({
      track: active.name,
      pos: Number(currentOffset(active.name).toFixed(3)),
      at: Date.now(),
    }));
  } catch { /* 隐私模式就不跨页续放 */ }
}

function writeSessionRaw(o) {
  try { sessionStorage.setItem(SESSION_KEY, JSON.stringify(o)); } catch { /* ignore */ }
}

async function loadBuffer(name) {
  const tr = TRACKS[name];
  if (!tr) throw new Error(`unknown track ${name}`);
  if (failedBuffers.has(name)) throw new Error(failedBuffers.get(name));
  const hit = buffers.get(name);
  if (hit && hit.buffer) return hit.buffer;
  if (hit && hit.promise) return hit.promise;
  const promise = (async () => {
    if (!ctx) throw new Error('no AudioContext');
    const res = await fetch(DIR + tr.file);
    if (!res.ok) throw new Error(`HTTP ${res.status} ${tr.file}`);
    const arr = await res.arrayBuffer();
    const buf = await new Promise((resolve, reject) => {
      let done = false;
      const ok = (b) => { if (!done) { done = true; resolve(b); } };
      const fail = (e) => { if (!done) { done = true; reject(e); } };
      try {
        const p = ctx.decodeAudioData(arr, ok, fail);
        if (p && typeof p.then === 'function') p.then(ok).catch(fail);
      } catch (e) { fail(e); }
    });
    buffers.set(name, { buffer: buf });
    return buf;
  })();
  buffers.set(name, { promise });
  try {
    return await promise;
  } catch (e) {
    buffers.delete(name);
    failedBuffers.set(name, String(e && e.message ? e.message : e));
    throw e;
  }
}

function createSource(name, buf, opts = {}) {
  const tr = TRACKS[name];
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  src.loopStart = opts.loopStart !== undefined ? opts.loopStart : tr.loopStart;
  src.loopEnd = opts.loopEnd !== undefined ? opts.loopEnd : tr.loopEnd;
  const g = ctx.createGain();
  g.gain.value = 0;
  src.connect(g);
  g.connect(master);
  const loopLen = Math.max(0.05, tr.loopEnd - tr.loopStart);
  let pos = Number(opts.pos);
  if (!Number.isFinite(pos)) pos = 0;
  pos = ((pos % loopLen) + loopLen) % loopLen;
  const startOffset = tr.loopStart + pos;
  const t = ctx.currentTime;
  try { src.start(t, startOffset); } catch { try { src.start(t); } catch { /* ignore */ } }
  const entry = {
    name, source: src, gain: g,
    loopStart: tr.loopStart, loopEnd: tr.loopEnd,
    startedAt: t, offset: startOffset,
    createdAt: Date.now(),
  };
  rampGain(g, 1, opts.fadeInMs === undefined ? FADE_IN_MS : opts.fadeInMs);
  return entry;
}

function retireEntry(entry, fadeMs = FADE_OUT_MS) {
  if (!entry) return;
  fading.push(entry);
  rampGain(entry.gain, 0, fadeMs);
  setTimeout(() => {
    try { entry.source.stop(); } catch { /* ignore */ }
    try { entry.source.disconnect(); } catch { /* ignore */ }
    try { entry.gain.disconnect(); } catch { /* ignore */ }
    fading = fading.filter((x) => x !== entry);
  }, fadeMs + 80);
}

async function switchTo(name, opts = {}) {
  if (!TRACKS[name]) return false;
  if (!wanted || !ctx || !master) return false;
  if (active && active.name === name && !opts.force) {
    /* 已在放同一首：仅补一次音量/保活，不重新起播 */
    applyLevel();
    return true;
  }
  const token = ++switchToken;
  const priorFail = failedBuffers.has(name);
  let buf;
  try {
    buf = await loadBuffer(name);
  } catch (e) {
    if (!priorFail) {
      saveError(e);
      history.push({ at: Date.now(), event: 'load_failed', track: name, error: lastError });
      if (history.length > 20) history.shift();
    }
    if (active) {
      retireEntry(active, 300);
      active = null;
    }
    startSynth();
    return false;
  }
  if (token !== switchToken || !wanted) return false;
  if (active && active.name === name && !opts.force) return true;

  if (active) {
    retireEntry(active, FADE_OUT_MS);
    active = null;
  }
  if (synth) stopSynth();

  let pos = 0;
  const saved = opts.resume ? readSession() : null;
  if (saved && saved.track === name && Number.isFinite(Number(saved.pos)) && Date.now() - Number(saved.at || 0) < 60000) {
    pos = Number(saved.pos);
  }
  const tr = TRACKS[name];
  try {
    active = createSource(name, buf, {
      loopStart: tr.loopStart,
      loopEnd: tr.loopEnd,
      pos,
      fadeInMs: opts.fadeInMs === undefined ? FADE_IN_MS : opts.fadeInMs,
    });
  } catch (e) {
    saveError(e);
    startSynth();
    return false;
  }
  running = true;
  history.push({ at: Date.now(), event: 'play', track: name, pos: Math.round(pos * 100) / 100 });
  if (history.length > 20) history.shift();
  saveSession();
  return true;
}

function applyLevel() {
  const target = musicTarget();
  if (!ctx || !master) return;
  rampMaster(target, MASTER_FADE_MS / 1000);
  if (target > 0) {
    if (ctx.state === 'suspended' && gestureSeen) {
      try { ctx.resume().catch(() => {}); } catch { /* ignore */ }
    }
    if (!active && wanted) {
      if (!synth) {
        const name = resolveTrackName();
        switchTo(name).catch(() => {});
      }
    } else if (active) {
      rampGain(active.gain, 1, 250);
    }
  }
}

function tryResume() {
  if (!ctx) return Promise.resolve(false);
  if (ctx.state === 'suspended') {
    try {
      return ctx.resume().then(() => ctx.state === 'running').catch(() => false);
    } catch { return Promise.resolve(false); }
  }
  return Promise.resolve(ctx.state === 'running');
}

function onGesture() {
  gestureSeen = true;
  ensureContext();
  if (!ctx) return;
  if (ensureGraph()) rampMaster(musicTarget(), 0.25);
  tryResume().then((ok) => {
    if (!ok) return;
    if (wanted) applyLevel();
  });
}

function onVisibility() {
  if (!ctx) return;
  if (document.hidden) {
    hiddenByVisibility = true;
    saveSession();
    try { ctx.suspend().catch(() => {}); } catch { /* ignore */ }
    return;
  }
  if (!hiddenByVisibility) return;
  hiddenByVisibility = false;
  if (!wanted) return;
  tryResume().then((ok) => { if (ok) applyLevel(); });
}

function bindEvents() {
  if (bound || typeof window === 'undefined') return;
  bound = true;
  ['pointerdown', 'mousedown', 'touchstart', 'keydown', 'click'].forEach((ev) => {
    window.addEventListener(ev, onGesture, { capture: true, passive: true });
  });
  if (typeof document !== 'undefined' && document.addEventListener) {
    document.addEventListener('visibilitychange', onVisibility);
  }
  unsubscribe = subscribeAudioSettings(() => {
    if (!wanted) return;
    ensureGraph();
    applyLevel();
  });
  window.addEventListener('pagehide', () => { saveSession(); }, { once: false });
}

/* —— 现场合成回退：文件不可用时不静音、不报错 —— */

function synthPluck(freq, when, dur, vel, bright, bus, dry, conv) {
  if (!ctx) return;
  const sr = ctx.sampleRate;
  const N = Math.max(2, Math.round(sr / freq));
  const len = Math.max(64, Math.floor(sr * dur));
  const buf = ctx.createBuffer(1, len, sr);
  const d = buf.getChannelData(0);
  const ring = new Float32Array(N);
  for (let i = 0; i < N; i += 1) ring[i] = Math.random() * 2 - 1;
  let idx = 0;
  const damp = 0.9955 + Math.random() * 0.0025;
  for (let i = 0; i < len; i += 1) {
    const cur = ring[idx];
    const nxt = ring[(idx + 1) % N];
    d[i] = cur;
    ring[idx] = (cur * 0.5 + nxt * 0.5) * damp;
    idx = (idx + 1) % N;
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = bright;
  const g = ctx.createGain();
  g.gain.value = vel;
  src.connect(lp);
  lp.connect(g);
  g.connect(dry);
  if (conv) g.connect(conv);
  try { src.start(Math.max(when, ctx.currentTime)); } catch { /* ignore */ }
}

function synthSchedule() {
  if (!synth || !ctx) return;
  const horizon = ctx.currentTime + 1.5;
  let guard = 0;
  while (synth.next < horizon && guard < 64) {
    guard += 1;
    synth.pos += 1;
    const b = ((synth.pos % SYNTH_LOOP_BEATS) + SYNTH_LOOP_BEATS) % SYNTH_LOOP_BEATS;
    for (const [beat, name] of SYNTH_MELODY) {
      const d = beat - b;
      if (d >= 0 && d < 1) {
        const hum = (Math.random() - 0.5) * 0.03;
        synthPluck(SYNTH_FREQ[name], synth.next + d * SYNTH_SPB + hum, 3.4,
          0.15 + Math.random() * 0.05, 1900, synth.bus, synth.dry, synth.conv);
      }
    }
    synth.next += SYNTH_SPB;
  }
  synthTimer = setTimeout(synthSchedule, 260);
}

/** 缺文件/解码失败时的程序化古琴回退（保留 startSynth 供授权校验脚本检查）。 */
function startSynth() {
  if (!ctx || !master) return false;
  if (synth) return true;
  try {
    const bus = ctx.createGain();
    bus.gain.value = 1;
    bus.connect(master);
    const dry = ctx.createGain();
    dry.gain.value = 0.66;
    dry.connect(bus);
    const conv = ctx.createConvolver();
    const len = Math.floor(ctx.sampleRate * 3.0);
    const ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch += 1) {
      const d = ir.getChannelData(ch);
      for (let i = 0; i < len; i += 1) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.8);
    }
    conv.buffer = ir;
    const wet = ctx.createGain();
    wet.gain.value = 0.42;
    conv.connect(wet);
    wet.connect(bus);
    synth = { bus, dry, conv };
    synth.pos = 0;
    synth.next = ctx.currentTime + 0.35;
    synthTimer = setTimeout(synthSchedule, 120);
    running = true;
    return true;
  } catch (e) {
    saveError(e);
    synth = null;
    return false;
  }
}

function stopSynth() {
  clearTimeout(synthTimer);
  synthTimer = null;
  if (synth) {
    try { synth.bus.disconnect(); } catch { /* ignore */ }
    synth = null;
  }
}

/* —— 对外 API —— */

/** 起播当前场景 BGM。opts: { scene, pick, resume } */
export function start(opts = {}) {
  if (typeof window === 'undefined') return false;
  wanted = true;
  ending = false;
  if (opts.pick !== undefined) pick = opts.pick;
  if (opts.scene && TRACKS[opts.scene]) scene = opts.scene;
  else if (!scene) scene = sceneFromLocation();
  ensureContext();
  ensureGraph();
  bindEvents();
  if (!ctx) return false;
  rampMaster(musicTarget(), 0.25);
  const name = resolveTrackName();
  switchTo(name, { resume: opts.resume !== false }).catch(() => {});
  return true;
}

/** 场景切换（山门/主游戏/后山/渡劫；传 title 也可放 C1 主题曲）。 */
export function setScene(next, opts = {}) {
  if (!TRACKS[next]) return false;
  const changed = scene !== next;
  scene = next;
  if (!wanted) return true;
  if (!changed && active && active.name === resolveTrackName() && !opts.force) return true;
  if (ending && next !== 'tribulation') ending = false;
  mode = 'peace';
  return switchTo(resolveTrackName(), opts).then(Boolean).catch(() => false);
}

/** 兼容旧 API：peace=当前场景曲，battle=渡劫曲（交叉淡接）。 */
export function setMode(m) {
  if (m !== 'peace' && m !== 'battle') return;
  if (mode === m) return;
  mode = m;
  if (!wanted) return;
  if (m === 'battle') {
    ending = false;
    switchTo('tribulation').catch(() => {});
  } else if (!ending) {
    switchTo(resolveTrackName()).catch(() => {});
  }
}

/** 大限/结局：切到第 4 首《渡劫》的收束段循环（不再放旧 ending.mp3）。 */
export function playEnding() {
  wanted = true;
  ending = true;
  mode = 'battle';
  ensureContext();
  ensureGraph();
  bindEvents();
  if (!ctx) return false;
  rampMaster(musicTarget(), 0.25);
  switchTo('tribulation', { force: true }).catch(() => {});
  return true;
}

/** 设置里换一首：'random' 按场景自动；0–3 指定四首之一。 */
export function setPick(p) {
  pick = p;
  if (!wanted || ending) return;
  const name = resolveTrackName();
  if (active && active.name === name) return;
  switchTo(name).catch(() => {});
}

/** 停掉场景 BGM（标题页另有 C1 主题曲）。 */
export function stop() {
  wanted = false;
  running = false;
  ending = false;
  mode = 'peace';
  switchToken += 1;
  stopSynth();
  if (active) {
    retireEntry(active, 700);
    active = null;
  }
  fading.slice().forEach((e) => retireEntry(e, 400));
  rampMaster(0, 0.25);
}

export function setLevel(l = musicLevel()) {
  if (!master || !ctx) return;
  const target = Math.max(0, Math.min(1, Number.isFinite(Number(l)) ? Number(l) : musicTarget()));
  rampMaster(target, 0.2);
}

export function playing() { return running && (!!active || !!synth); }
export function isEnding() { return ending; }
export function trackCount() { return SCENE_TRACKS.length; }
export function currentScene() { return scene || sceneFromLocation(); }
export function savePosition() { saveSession(); }

/** 诊断/验收用（不参与玩法逻辑）。 */
export function debugState() {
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
  const name = active ? active.name : resolveTrackName();
  const tr = TRACKS[name] || null;
  const buf = buffers.get(name);
  const duration = buf && buf.buffer ? buf.buffer.duration : (tr ? tr.loopEnd : 0);
  const pos = active ? currentOffset(active.name) : 0;
  return {
    running,
    playing: playing(),
    unlocked: gestureSeen,
    mobile: mobileAudioDevice(),
    safeScale: mobileSafeScale(),
    failedTracks: [...failedBuffers.keys()],
    mode,
    ending,
    scene: currentScene(),
    track: active ? active.name : null,
    targetTrack: name,
    pick,
    url: tr ? DIR + tr.file : '',
    loaded: !!(buf && buf.buffer),
    duration,
    loop: active ? !!active.source.loop : false,
    loopStart: active ? active.loopStart : (tr ? tr.loopStart : 0),
    loopEnd: active ? active.loopEnd : (tr ? tr.loopEnd : 0),
    loopDuration: tr ? (tr.loopEnd - tr.loopStart) : 0,
    currentTime: Math.round(pos * 1000) / 1000,
    contextState: ctx ? ctx.state : 'none',
    level: Math.round(musicTarget() * 1000) / 1000,
    masterGain: master ? Math.round(master.gain.value * 1000) / 1000 : 0,
    activeGain: active ? Math.round(active.gain.gain.value * 1000) / 1000 : 0,
    rms: Math.round(rms * 10000) / 10000,
    peak: Math.round(peak * 10000) / 10000,
    errors: errors.slice(),
    history: history.slice(),
    voices: [active, ...fading].filter(Boolean).map((e) => ({
      name: e.name,
      gain: Math.round(e.gain.gain.value * 1000) / 1000,
      pos: Math.round((((e.offset - e.loopStart) + (ctx ? ctx.currentTime - e.startedAt : 0)) % Math.max(0.05, e.loopEnd - e.loopStart)) * 10) / 10,
    })),
    synthFallback: !!synth,
  };
}

/* 证据 / 自动化测试钩子（只读诊断 + 手动解锁） */
if (typeof window !== 'undefined') {
  window.__lingxuBgm = {
    start,
    stop,
    setScene,
    setMode,
    playEnding,
    setPick,
    state: debugState,
    unlock: onGesture,
    tracks: TRACKS,
  };
}
