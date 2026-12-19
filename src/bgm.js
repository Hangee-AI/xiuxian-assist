/* R-21 H4（2026-12-19）：BGM 回 0.4.0 旧 8 首 mp3（bgm-1..6 / battle / ending），
 * 撤下 W7-C2 四首 Ogg 与 W7-C1 主题曲；恢复主菜单/场景（日常曲）/战斗（battle）/结局（ending）
 * 的映射与 0.4.0 音量口径（audioLevels().music × 0.85，默认音量档 0.42）。
 * 保留 W7-C2/C4 的兼容 API（setScene/currentScene/isEnding/TRACK_LABELS 等），
 * 文件缺失/自动播放被拦时仍回退现场合成古琴（startSynth）。 */
/**
 * 背景音乐系统（0.4.0 曲库映射）：
 *  - 曲库：assets/voice/bgm/bgm-1..6.mp3（日常/主菜单/舆图）、battle.mp3（斗法/渡劫）、ending.mp3（大限）
 *  - 设置里的 bgmPick：'random' 每次进场随机挑一首，播完自动接下一首（洗牌袋不连着重样）；
 *    '0'~'5' 指定曲目，播完重头再放；战斗曲与结束语不进随机池
 *  - 斗法开始/结束交叉淡入淡出换曲；大限时一切让位给结束语
 *  - 文件放不了（缺失/被浏览器拦）自动回退到现场合成的古琴
 *  - 音量跟随设置里的音量档（由调用方把 level 传进来）
 *  - 场景切换是整页跳转：曲目与进度写 sessionStorage，回来接着放，不从头重放
 *  - 切后台只暂停同一条音轨，回来接着放；不新开音轨
 *  - 文件曲全部走一条 WebAudio 总线（增益淡入淡出 + AnalyserNode），
 *    淡入淡出与并发数都能被测量，而不是只改 element.volume
 */
import { audioLevels, subscribeAudioSettings } from './audio-bus.js';

const DIR = './assets/voice/bgm/';
const TRACKS = ['bgm-1', 'bgm-2', 'bgm-3', 'bgm-4', 'bgm-5', 'bgm-6'];
const BATTLE = 'battle';
const ENDING = 'ending';
const SCENES = ['title', 'gate', 'main', 'backhill', 'tribulation'];

/** 设置里「换一首」的 6 首日常曲标签（与 0.4.0 曲库一致；battle/ending 不进随机池）。 */
export const TRACK_LABELS = Object.freeze(['日常一', '日常二', '日常三', '日常四', '日常五', '日常六']);
export const SCENE_TRACKS = Object.freeze(SCENES.slice());

/** 统一音乐通道；0.85 是曲库相对合成音的标准留白，保持 0.4.0 原听感。 */
export function musicLevel() {
  return audioLevels().music * 0.85;
}

let running = false;
let pick = 'random';     // 'random' | '0'..'5'
let track = null;        // 正在放的曲目 id（bgm-1..6 / battle / ending）
let mode = 'peace';      // peace | battle
let scene = '';
let peaceA = null;       // 日常曲 <audio>（战斗时暂停，回来接着放）
let battleA = null;
let endingA = null;
let level = 0.42;        // 当前音乐通道目标音量（来自统一设置，0..1）
let ending = false;      // 结束语期间别切歌
let switching = false;   // 换曲进行中，防止 ended 重入
let parked = null;       // 切后台时被暂停的那条音轨，回前台原样接上
let wanted = false;
let pendingKick = false; // 自动播放被拦：等首次真实手势再续播
let gestureSeen = false;
let bound = false;
let synthOn = false;

/* —— 文件曲的 WebAudio 总线 ——
 * 每条 <audio> 只挂一次 MediaElementSource，经自己的增益节点汇入 musicBus，
 * musicBus 后面挂 AnalyserNode 再进 destination。
 * 这样淡入淡出是真正的增益包络，也能直接测到输出幅度（rms）。
 * 浏览器不给 AudioContext 时退回 element.volume 的老路。 */
let actx = null;
let musicBus = null;
let analyser = null;
const sourceOf = new WeakMap();
const gainOf = new WeakMap();
const fadeOf = new WeakMap();
let attached = 0;        // 现役的 MediaElementSource 条数（诊断：有没有叠音轨）
const pool = [];         // 现役的曲目元素（换下来的会被 retire 掉，不留在总线上）
const errors = [];
const history = [];

const SESSION_KEY = 'lingxu.bgm.v1';

/* —— 合成古琴回退（文件放不了时用）—— */
let ac = null;
let master = null;
let dry = null;
let convolver = null;
let timer = null;
let nextBeatTime = 0;
let pos = 0;

const BPM = 52;
const SPB = 60 / BPM;
const LOOP_BEATS = 48;

const FREQ = {
  D2: 73.42, A2: 110.0, D3: 146.83, A3: 220.0,
  D4: 293.66, E4: 329.63, 'F#4': 369.99, A4: 440.0, B4: 493.88,
  D5: 587.33, 'F#5': 739.99, A5: 880.0,
};

const MELODY = [
  [0, 'D4'], [0.75, 'E4'], [1.5, 'A4'], [2.5, 'F#4'], [3.5, 'E4'], [4.5, 'D4'],
  [6, 'A3'], [7, 'E4'],
  [8, 'B4'], [9, 'A4'], [9.75, 'F#4'], [11, 'F#4'], [12, 'E4'], [13.5, 'D4'], [15, 'A3'],
  [16, 'D4'], [17, 'E4'], [18, 'F#4'], [19, 'A4'], [19.75, 'B4'], [21, 'B4'],
  [22.5, 'A4'], [24, 'F#4'], [25, 'E4'], [25.75, 'D4'], [27, 'E4'],
  [28, 'A4'], [29, 'B4'], [30, 'D5'], [31, 'B4'], [32.5, 'A4'], [34, 'F#4'],
  [36, 'D5'], [37, 'A4'], [38, 'B4'], [39.5, 'A4'], [41, 'F#4'], [42.5, 'E4'], [43, 'D4'],
  [44, 'D4'], [45, 'A3'], [46, 'E4'], [47, 'D4'],
];

const ROLLS = [
  [27, 'D4', 4, 0.5],
  [35, 'F#4', 5, 0.42],
  [46, 'A3', 4, 0.4],
];

const BASS = [[0, 'D2'], [12, 'A2'], [24, 'D2'], [36, 'A2']];

function now() {
  return ac ? ac.currentTime : 0;
}

function ctxNow() {
  if (ac && ac.state === 'suspended') { try { ac.resume().catch(() => {}); } catch { /* ignore */ } }
  return now();
}

function makeImpulse(sec, decay) {
  const len = Math.floor(ac.sampleRate * sec);
  const buf = ac.createBuffer(2, len, ac.sampleRate);
  for (let ch = 0; ch < 2; ch += 1) {
    const d = buf.getChannelData(ch);
    for (let i = 0; i < len; i += 1) {
      d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
  }
  return buf;
}

function pluck(freq, when, dur, vel, bright) {
  const sr = ac.sampleRate;
  const N = Math.max(2, Math.round(sr / freq));
  const len = Math.max(64, Math.floor(sr * dur));
  const buf = ac.createBuffer(1, len, sr);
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
  const src = ac.createBufferSource();
  src.buffer = buf;
  const lp = ac.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = bright;
  const g = ac.createGain();
  g.gain.value = vel;
  src.connect(lp);
  lp.connect(g);
  g.connect(dry);
  if (convolver) g.connect(convolver);
  src.start(Math.max(when, ctxNow()));
}

function schedule() {
  if (!running || !ac || !synthOn) return;
  const horizon = ctxNow() + 1.5;
  let guard = 0;
  while (nextBeatTime < horizon && guard < 64) {
    guard += 1;
    const b = ((pos % LOOP_BEATS) + LOOP_BEATS) % LOOP_BEATS;

    MELODY.forEach(([beat, name]) => {
      const d = beat - b;
      if (d >= 0 && d < 1) {
        const human = (Math.random() - 0.5) * 0.03;
        pluck(FREQ[name], nextBeatTime + d * SPB + human, 3.4, 0.15 + Math.random() * 0.05, 1900);
      }
    });

    ROLLS.forEach(([beat, name, n, gap]) => {
      const d = beat - b;
      if (d >= 0 && d < 1) {
        for (let i = 0; i < n; i += 1) {
          pluck(FREQ[name], nextBeatTime + d * SPB + i * gap * 0.12, 2.2, 0.09, 2400);
        }
      }
    });

    BASS.forEach(([beat, name]) => {
      const d = beat - b;
      if (d >= 0 && d < 1) {
        pluck(FREQ[name], nextBeatTime + d * SPB, 2.4, 0.11, 620);
      }
    });

    pos += 1;
    nextBeatTime += SPB;
  }
  timer = setTimeout(schedule, 260);
}

function synthGain() {
  return level <= 0 ? 0 : 0.55 * Math.max(0.4, level / 0.42);
}

function startSynth() {
  if (synthOn) return true;
  const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
  if (!AC) return false;
  try {
    ac = ac || new AC();
  } catch { return false; }
  ctxNow();

  master = ac.createGain();
  master.gain.value = 0;
  master.connect(ac.destination);

  dry = ac.createGain();
  dry.gain.value = 0.66;
  dry.connect(master);

  convolver = ac.createConvolver();
  convolver.buffer = makeImpulse(3.0, 2.8);
  const wet = ac.createGain();
  wet.gain.value = 0.42;
  convolver.connect(wet);
  wet.connect(master);

  master.gain.setTargetAtTime(synthGain(), ac.currentTime, 2.0);

  synthOn = true;
  running = true;
  pos = 0;
  nextBeatTime = ac.currentTime + 0.35;
  schedule();
  return true;
}

function stopSynth() {
  clearTimeout(timer);
  timer = null;
  synthOn = false;
  if (ac && master) {
    try {
      master.gain.cancelScheduledValues(ac.currentTime);
      master.gain.setTargetAtTime(0.0001, ac.currentTime, 0.7);
    } catch { /* ignore */ }
  }
  const old = master;
  master = null;
  setTimeout(() => { try { old && old.disconnect(); } catch { /* ignore */ } }, 1600);
}

function saveError(e) {
  const msg = String(e && e.message ? e.message : e);
  errors.push({ at: Date.now(), error: msg });
  if (errors.length > 20) errors.shift();
}

/* ———————————————————— 文件曲库 ———————————————————— */

function ensureGraph() {
  if (actx) return true;
  const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
  if (!AC) return false;
  try {
    actx = new AC();
    musicBus = actx.createGain();
    musicBus.gain.value = 1;
    analyser = actx.createAnalyser();
    analyser.fftSize = 2048;
    analyser.smoothingTimeConstant = 0.55;
    musicBus.connect(analyser);
    analyser.connect(actx.destination);
    return true;
  } catch (e) {
    saveError(e);
    actx = null;
    musicBus = null;
    analyser = null;
    return false;
  }
}

/** 把一条 <audio> 接进音乐总线；失败返回 null（调用方退回 element.volume）。 */
function attach(a) {
  if (!a || !ensureGraph()) return null;
  if (gainOf.has(a)) return gainOf.get(a);
  let src;
  try {
    src = actx.createMediaElementSource(a);
  } catch {
    return null;
  }
  const g = actx.createGain();
  g.gain.value = 0;
  src.connect(g);
  g.connect(musicBus);
  sourceOf.set(a, src);
  gainOf.set(a, g);
  attached += 1;
  a.volume = 1;                    // 音量全交给增益节点，element 保持满幅
  return g;
}

function currentGain(a) {
  const g = gainOf.get(a);
  if (!g) return a ? a.volume : 0;
  const st = fadeOf.get(a);
  if (st && actx) {
    const k = st.ms > 0 ? Math.min(1, Math.max(0, (actx.currentTime - st.at) / (st.ms / 1000))) : 1;
    return st.from + (st.to - st.from) * k;
  }
  return g.gain.value;
}

function mkAudio(name, loop) {
  const el = new Audio(DIR + name + '.mp3');
  el.loop = !!loop;
  el.preload = 'auto';
  attach(el);
  pool.push({ el, name });
  return el;
}

function fadeTo(a, target, ms, done) {
  if (!a) { if (done) done(); return; }
  const to = Math.max(0, Math.min(1, target));
  const g = gainOf.get(a);
  if (g && actx) {
    const from = currentGain(a);
    const t = actx.currentTime;
    fadeOf.set(a, { from, to, at: t, ms });
    try {
      if (actx.state === 'suspended') actx.resume().catch(() => {});
      g.gain.cancelScheduledValues(t);
      g.gain.setValueAtTime(from, t);
      g.gain.linearRampToValueAtTime(to, t + Math.max(1, ms) / 1000);
    } catch {
      g.gain.value = to;
      fadeOf.delete(a);
    }
    if (done) setTimeout(done, ms + 30);
    return;
  }
  const from = a.volume;
  const steps = Math.max(1, Math.round(ms / 50));
  let i = 0;
  const iv = setInterval(() => {
    i += 1;
    a.volume = Math.max(0, Math.min(1, from + (to - from) * (i / steps)));
    if (i >= steps) { clearInterval(iv); a.volume = to; if (done) done(); }
  }, 50);
}

function pauseIt(a) { try { if (a) a.pause(); } catch { /* ignore */ } }

/** 淡出结束的旧曲：断掉总线并移出池子，免得越换越多条停在 destination 上。 */
function retire(a) {
  if (!a || a === peaceA) return;
  pauseIt(a);
  const g = gainOf.get(a);
  const s = sourceOf.get(a);
  try { if (g) g.disconnect(); } catch { /* ignore */ }
  try { if (s) s.disconnect(); } catch { /* ignore */ }
  gainOf.delete(a);
  sourceOf.delete(a);
  fadeOf.delete(a);
  attached = Math.max(0, attached - 1);
  for (let i = pool.length - 1; i >= 0; i -= 1) if (pool[i].el === a) pool.splice(i, 1);
}

/** 起播前把这一条压到 0（有总线时压增益，没有时压 element）。 */
function silent(a) {
  if (!a) return;
  const g = gainOf.get(a);
  if (g && actx) {
    fadeOf.delete(a);
    try {
      g.gain.cancelScheduledValues(actx.currentTime);
      g.gain.value = 0;
    } catch { /* ignore */ }
  } else {
    a.volume = 0;
  }
}

/* —— 同曲不重放：曲目与进度写在 sessionStorage，整页跳场景后接着放 ——
 * 只记日常曲；斗法曲、结束语不跨页，回到场景照旧从日常曲接。 */
function readSession() {
  try {
    const o = JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null');
    return o && typeof o === 'object' ? o : null;
  } catch { return null; }
}

function saveSession() {
  if (!running || !track) return;
  const a = peaceA;
  if (!a) return;
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({
      track,
      pos: Number(a.currentTime) || 0,
      pick,
    }));
  } catch { /* 隐私模式存不了就每次从头，不报错 */ }
}

/** 接着上次的进度放。
 *  不能在 play() 刚 resolve 时改 currentTime——这时管线还没真正开声，
 *  Chrome 会把这次 seek 冲掉，于是又从 0 开始。等 playing 事件（真开声）
 *  再跳，并用一个短兜底覆盖「playing 没来」的情况。 */
const seekLog = [];
function seekTo(a, sec) {
  const at = Number(sec);
  const rec = { want: Math.round(at * 10) / 10, ready: a.readyState, dur: Number.isFinite(a.duration) ? Math.round(a.duration * 10) / 10 : String(a.duration), applied: false };
  seekLog.push(rec);
  if (seekLog.length > 10) seekLog.shift();
  if (!(at > 0.5)) return;
  let done = false;
  const apply = () => {
    if (done) return;
    rec.ready = a.readyState;
    rec.dur = Number.isFinite(a.duration) ? Math.round(a.duration * 10) / 10 : String(a.duration);
    if (!Number.isFinite(a.duration)) return;      // 时长未知，再等一次
    done = true;
    a.removeEventListener('playing', apply);
    a.removeEventListener('loadedmetadata', apply);
    if (at >= a.duration - 1.5) return;            // 太靠片尾就从头放
    try { a.currentTime = at; rec.applied = true; } catch { /* ignore */ }
  };
  a.addEventListener('playing', apply);
  a.addEventListener('loadedmetadata', apply);
  setTimeout(apply, 400);
}

/* 洗牌袋：一轮里每首都放到，才谈得上"随机"；纯 Math.random 会连着同一首 */
let bag = [];
let bagLast = -1;
function nextRandomTrack() {
  if (!bag.length) {
    bag = TRACKS.map((_, k) => k);
    for (let i = bag.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = bag[i]; bag[i] = bag[j]; bag[j] = t;
    }
    if (bag.length > 1 && bag[bag.length - 1] === bagLast) {
      const t = bag[bag.length - 1]; bag[bag.length - 1] = bag[0]; bag[0] = t;
    }
  }
  const idx = bag.pop();
  bagLast = idx;
  return idx;
}

function pickTrack() {
  const i = pick === 'random' ? nextRandomTrack() : Number(pick) % TRACKS.length;
  return TRACKS[i] || TRACKS[0];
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

function normalizeScene(s) {
  return SCENES.includes(s) ? s : '';
}

function targetTrack() {
  if (ending) return ENDING;
  if (mode === 'battle' || scene === 'tribulation') return BATTLE;
  return pickTrack();
}

/* 日常曲一律不靠 loop：播完的那一刻再由 onPeaceEnded 决定下一首。
   这样随机模式能一首接一首，固定曲目也能无缝重头，切换设置不用重绑事件。 */
function createPeace(name) {
  const a = mkAudio(name, false);
  silent(a);
  a.addEventListener('ended', onPeaceEnded);
  // 中途出错（文件缺/网络断）也当「播完」处理：接下一首，别让场面静下来
  a.addEventListener('error', () => onPeaceEnded({ target: a }));
  return a;
}

function onPeaceEnded(e) {
  if (!running || ending || mode !== 'peace') return;
  if (e && e.target && e.target !== peaceA) return;   // 换掉之后旧曲才停的，别理它
  const a = peaceA;
  if (!a) return;
  if (pick !== 'random') {
    // 指定曲目：重头再放，等价于原来的单曲循环
    try { a.currentTime = 0; const pr = a.play(); if (pr && pr.catch) pr.catch(() => {}); } catch { /* ignore */ }
    return;
  }
  if (switching) return;
  switching = true;
  const old = peaceA;
  const name = pickTrack();                            // 洗牌袋：一轮里每首都放到
  let next;
  try { next = createPeace(name); } catch { switching = false; return; }
  peaceA = next;
  const pr = next.play();
  const ok = () => {
    switching = false;
    track = name;
    // 换曲交叉 0.7s 出 / 0.9s 入：在 0.5–1s 之间，两首有一段重叠
    fadeTo(old, 0, 700, () => retire(old));
    fadeTo(next, level, 900);
  };
  const fail = () => {
    // 下一首放不出来（缺文件/被拦）：别让场面静下来，把原来那首接回去
    switching = false;
    peaceA = old;
    pauseIt(next);
    try {
      old.currentTime = 0;
      const q = old.play();
      if (q && q.catch) q.catch(() => {});
      fadeTo(old, level, 600);
    } catch { /* ignore */ }
  };
  if (pr && pr.then) pr.then(ok).catch(fail); else ok();
}

/* 看门狗：ended 被吞、switching 卡死、后台标签页把换曲 promise 弄丢——
   不管哪种原因，只要日常曲该放却停着，就把它接上（随机模式播完即换下一首） */
setInterval(() => {
  if (!running || ending || switching || mode !== 'peace') return;
  if (typeof document !== 'undefined' && document.hidden) return;
  const a = peaceA;
  if (!a) return;
  if (a.ended) { onPeaceEnded({ target: a }); return; }
  if (a.paused) {
    try { const p = a.play(); if (p && p.catch) p.catch(() => { /* 等下一轮 */ }); } catch { /* ignore */ }
  }
}, 4000);

function startDaily(opts = {}) {
  if (!wanted) return false;
  ensureGraph();
  if (!actx) return startSynth();
  try {
    /* 整页跳场景回来：同一首从上次的位置接着放，不要从头重来。
       指定曲目时以设置为准；随机模式沿用上一页那首。 */
    const saved = readSession();
    const fixed = pick === 'random' ? null : TRACKS[Number(pick) % TRACKS.length];
    const same = saved && TRACKS.includes(saved.track) && (!fixed || fixed === saved.track);
    const name = fixed || (same ? saved.track : pickTrack());
    const resumeAt = same ? Math.max(0, Number(saved.pos) || 0) : 0;

    const old = peaceA;
    if (old && track === name && !old.paused) {
      running = true;
      pendingKick = false;
      fadeTo(old, level, 300);
      return true;
    }

    const a = createPeace(name);
    peaceA = a;
    track = name;
    silent(a);
    const p = a.play();
    const ok = () => {
      if (peaceA !== a) return;
      running = true;
      pendingKick = false;
      if (old && old !== a) fadeTo(old, 0, 700, () => retire(old));
      seekTo(a, resumeAt);         // 接上进度（同曲不重放）
      fadeTo(a, level, 900);
      saveSession();
    };
    const fail = (e) => {
      saveError(e);
      if (!gestureSeen) { pendingKick = true; return; } // 等首次真实手势再续播
      peaceA = old || null;
      if (!peaceA) startSynth();
    };
    if (p && p.then) p.then(ok).catch(fail); else ok();
    return true;
  } catch (e) {
    saveError(e);
    peaceA = null;
  }
  return startSynth();
}

function switchToBattle() {
  if (!wanted) return false;
  if (ending) return true;
  mode = 'battle';
  ensureGraph();
  if (!actx) return startSynth();
  try {
    if (!battleA) battleA = mkAudio(BATTLE, true);
    silent(battleA);
    const p = battleA.play();
    const ok = () => {
      pendingKick = false;
      running = true;
      track = BATTLE;
      fadeTo(peaceA, 0, 700, () => pauseIt(peaceA));
      fadeTo(battleA, Math.min(1, level * 1.1), 700);
    };
    const fail = (e) => {
      saveError(e);
      if (!gestureSeen) { pendingKick = true; return; }
      startSynth();
    };
    if (p && p.then) p.then(ok).catch(fail); else ok();
    return true;
  } catch (e) {
    saveError(e);
    return startSynth();
  }
}

function switchToPeace() {
  mode = 'peace';
  if (ending || !wanted) return true;
  if (!running && !peaceA && !battleA) return startDaily();
  fadeTo(battleA, 0, 700, () => pauseIt(battleA));
  if (peaceA) {
    if (peaceA.ended) peaceA.currentTime = 0;
    try {
      const p = peaceA.play();
      if (p && p.catch) p.catch(() => {});
    } catch { /* ignore */ }
    fadeTo(peaceA, level, 700);
  } else {
    return startDaily();
  }
  return true;
}

/* —— 首次真实手势解锁 / 自动播放被拦后续播 —— */
function retryPending() {
  if (!wanted) return;
  if (ending) {
    if (endingA && endingA.paused) {
      const p = endingA.play();
      if (p && p.then) p.then(() => {
        pendingKick = false;
        running = true;
        track = ENDING;
        fadeTo(endingA, Math.min(1, level + 0.15), 900);
      }).catch((e) => saveError(e));
      else { pendingKick = false; running = true; fadeTo(endingA, Math.min(1, level + 0.15), 900); }
    }
    return;
  }
  if (mode === 'battle' || scene === 'tribulation') {
    if (battleA && battleA.paused) {
      const p = battleA.play();
      if (p && p.then) p.then(() => {
        pendingKick = false;
        running = true;
        track = BATTLE;
        fadeTo(peaceA, 0, 700, () => pauseIt(peaceA));
        fadeTo(battleA, Math.min(1, level * 1.1), 700);
      }).catch((e) => saveError(e));
      else { pendingKick = false; running = true; track = BATTLE; fadeTo(battleA, Math.min(1, level * 1.1), 700); }
    } else if (!running) {
      pendingKick = false;
      switchToBattle();
    }
    return;
  }
  if (peaceA && peaceA.paused) {
    const a = peaceA;
    const p = a.play();
    const ok = () => {
      pendingKick = false;
      running = true;
      fadeTo(a, level, 900);
      saveSession();
    };
    if (p && p.then) p.then(ok).catch((e) => { saveError(e); pendingKick = true; }); else ok();
    return;
  }
  if (!running) {
    pendingKick = false;
    startDaily();
  }
}

function onGesture() {
  gestureSeen = true;
  if (actx && actx.state === 'suspended') {
    try { actx.resume().catch(() => {}); } catch { /* ignore */ }
  }
  if (!wanted) return;
  if (pendingKick || !running) {
    retryPending();
    return;
  }
  if (typeof document !== 'undefined' && document.hidden) return;
  const active = ending ? endingA : (mode === 'battle' ? battleA : peaceA);
  if (active && active.paused) {
    try { const p = active.play(); if (p && p.catch) p.catch(() => {}); } catch { /* ignore */ }
  }
}

function bindEvents() {
  if (bound || typeof window === 'undefined') return;
  bound = true;
  ['pointerdown', 'mousedown', 'touchstart', 'keydown', 'click'].forEach((ev) => {
    window.addEventListener(ev, onGesture, { capture: true, passive: true });
  });
  subscribeAudioSettings(() => {
    if (!wanted) return;
    ensureGraph();
    setLevel(musicLevel());
  });
}

/* —— 对外 API —— */

/** 起播当前场景 BGM。opts: { scene, pick, resume } */
export function start(opts = {}) {
  if (typeof window === 'undefined') return false;
  wanted = true;
  ending = false;
  if (opts.pick !== undefined) pick = opts.pick;
  const sc = normalizeScene(opts.scene);
  if (sc) scene = sc;
  else if (!scene) scene = sceneFromLocation();
  level = musicLevel();
  bindEvents();
  ensureGraph();
  if (!actx) return startSynth();
  if (running) {
    setLevel(level);
    if (scene === 'tribulation') switchToBattle();
    return true;
  }
  if (scene === 'tribulation') return switchToBattle();
  return startDaily({ resume: opts.resume !== false });
}

/** 场景切换：日常场景共用旧 8 首曲库（bgm-1..6）；渡劫/战斗→battle.mp3；结局由 playEnding 切 ending.mp3。 */
export function setScene(next, opts = {}) {
  if (!SCENES.includes(next)) return false;
  const changed = scene !== next;
  scene = next;
  if (!wanted) return true;
  if (ending) return true;
  if (next === 'tribulation') {
    if (mode === 'battle' && running && !opts.force) return true;
    return switchToBattle();
  }
  if (mode === 'battle') return switchToPeace();
  if (!running) return startDaily();
  return true;
}

/** peace=日常曲，battle=斗法曲（battle.mp3）；交叉淡接 */
export function setMode(m) {
  if (m !== 'peace' && m !== 'battle') return;
  if (ending) return;
  if (m === 'battle') {
    if (mode === 'battle' && running) return;
    switchToBattle();
  } else {
    if (mode === 'peace' && running) return;
    switchToPeace();
  }
}

/** 大限/结局：切到旧 ending.mp3（放一遍，不循环） */
export function playEnding() {
  wanted = true;
  ending = true;
  mode = 'battle';
  bindEvents();
  ensureGraph();
  if (!actx) return startSynth();
  fadeTo(peaceA, 0, 900, () => pauseIt(peaceA));
  fadeTo(battleA, 0, 900, () => pauseIt(battleA));
  try {
    if (!endingA) { endingA = mkAudio(ENDING, false); silent(endingA); }
    endingA.currentTime = 0;
    const p = endingA.play();
    if (p && p.then) {
      p.then(() => {
        if (!ending) return;
        pendingKick = false;
        running = true;
        track = ENDING;
        fadeTo(endingA, Math.min(1, level + 0.15), 900);
      }).catch((e) => {
        saveError(e);
        if (!gestureSeen) { pendingKick = true; return; }
        startSynth();
      });
    } else {
      pendingKick = false;
      running = true;
      track = ENDING;
      fadeTo(endingA, Math.min(1, level + 0.15), 900);
    }
  } catch (e) {
    saveError(e);
    return startSynth();
  }
  return true;
}

/** 设置里换曲目（随机或指定），正在放就交叉换过去 */
export function setPick(p) {
  pick = p;
  if (!wanted || !running || ending || mode !== 'peace' || scene === 'tribulation') return;
  const name = pickTrack();
  if (name === track && peaceA) return;
  try {
    const old = peaceA;
    peaceA = createPeace(name);
    track = name;
    silent(peaceA);
    const pr = peaceA.play();
    if (pr && pr.catch) pr.catch(() => { /* ignore */ });
    if (old) fadeTo(old, 0, 700, () => retire(old));
    fadeTo(peaceA, level, 900);
    saveSession();
  } catch (e) { saveError(e); }
}

/** 音量档位改了：把正在放的那条立刻拉到新音量，不用等换曲 */
export function setLevel(l = musicLevel()) {
  const n = Number(l);
  level = Math.max(0, Math.min(1, Number.isFinite(n) ? n : musicLevel()));
  if (ac && master) master.gain.setTargetAtTime(synthGain(), ac.currentTime, 0.4);
  if (!running) return;
  try {
    if (ending) fadeTo(endingA, Math.min(1, level + 0.15), 400);
    else if (mode === 'battle') fadeTo(battleA, Math.min(1, level * 1.1), 400);
    else fadeTo(peaceA, level, 400);
  } catch { /* ignore */ }
}

export function stop() {
  wanted = false;
  running = false;
  mode = 'peace';
  ending = false;
  switching = false;
  pendingKick = false;
  const all = [peaceA, battleA, endingA];
  peaceA = null;
  battleA = null;
  endingA = null;
  all.forEach((a) => { if (a) fadeTo(a, 0, 700, () => retire(a)); });
  stopSynth();
}

export function playing() { return running || synthOn; }
export function isEnding() { return ending; }
export function trackCount() { return TRACKS.length; }
export function currentScene() { return scene || sceneFromLocation(); }

/* 切后台：只把当前这条暂停，回前台原样接上。
   不新建音轨、不重放，也不让看门狗在后台把第二条接起来。 */
if (typeof document !== 'undefined' && document.addEventListener) {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      saveSession();
      const a = ending ? endingA : (mode === 'battle' ? battleA : peaceA);
      if (a && !a.paused) { parked = a; pauseIt(a); }
      return;
    }
    if (!parked) return;
    const a = parked;
    parked = null;
    if (!wanted || ending) return;
    try {
      const p = a.play();
      if (p && p.catch) p.catch(() => { /* 等下一次交互 */ });
    } catch { /* ignore */ }
  });
}

/* 进度每 2 秒落一次盘；整页跳场景时靠它接着放。 */
setInterval(saveSession, 2000);

/** 场景跳转前由页面调一次，把当前曲目与进度落盘。 */
export function savePosition() { saveSession(); }

/** 测量口：淡入淡出是否真的在变、同曲是否只有一条音轨，都从这里读。 */
export function debugState() {
  let rms = 0;
  let peak = 0;
  if (analyser) {
    const buf = new Float32Array(analyser.fftSize);
    analyser.getFloatTimeDomainData(buf);
    let s = 0;
    for (let i = 0; i < buf.length; i += 1) {
      const v = buf[i];
      s += v * v;
      const a = v < 0 ? -v : v;
      if (a > peak) peak = a;
    }
    rms = Math.sqrt(s / buf.length);
  }
  const active = ending ? endingA : (mode === 'battle' ? battleA : peaceA);
  const name = track || (ending ? ENDING : (mode === 'battle' ? BATTLE : null));
  return {
    running,
    playing: playing(),
    unlocked: gestureSeen,
    mobile: false,
    safeScale: 1,
    failedTracks: errors.filter((e) => /play\(\)|decode|not allowed|failed/i.test(e.error || '')).length
      ? [name || 'unknown']
      : [],
    mode,
    ending,
    scene: currentScene(),
    track: active ? (ending ? ENDING : (active === battleA ? BATTLE : track)) : (running && synthOn ? 'synth' : null),
    targetTrack: targetTrack(),
    pick,
    url: active && active.src ? active.src : '',
    loaded: !!(active && active.readyState >= 2),
    duration: active && Number.isFinite(active.duration) ? Math.round(active.duration * 1000) / 1000 : 0,
    loop: active ? !!active.loop : false,
    loopStart: 0,
    loopEnd: active && Number.isFinite(active.duration) ? Math.round(active.duration * 1000) / 1000 : 0,
    loopDuration: active && Number.isFinite(active.duration) ? Math.round(active.duration * 1000) / 1000 : 0,
    currentTime: active ? Math.round((active.currentTime || 0) * 1000) / 1000 : 0,
    contextState: actx ? actx.state : (ac ? ac.state : 'none'),
    level: Math.round(level * 1000) / 1000,
    masterGain: musicBus ? Math.round(musicBus.gain.value * 1000) / 1000 : 0,
    activeGain: active ? Math.round(currentGain(active) * 1000) / 1000 : 0,
    rms: Math.round(rms * 10000) / 10000,
    peak: Math.round(peak * 10000) / 10000,
    errors: errors.slice(),
    history: history.slice(),
    voices: pool.map(({ el, name: n }) => ({
      name: n,
      ended: el.ended,
      paused: el.paused,
      at: Math.round((el.currentTime || 0) * 10) / 10,
      gain: Math.round(currentGain(el) * 1000) / 1000,
    })),
    attached,
    seekLog: seekLog.slice(),
    synthFallback: synthOn,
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
    labels: TRACK_LABELS,
  };
  subscribeAudioSettings(() => setLevel(musicLevel()));
}
