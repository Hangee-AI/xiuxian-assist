/**
 * 背景音乐系统：
 *  - 曲库：assets/voice/bgm/bgm-1..6.mp3（日常/舆图）、battle.mp3（斗法）、ending.mp3（大限）
 *  - 设置里的 bgmPick：'random' 每次进场随机挑一首，播完自动接下一首（洗牌袋不连着重样）；
 *    '0'~'5' 指定曲目，播完重头再放；战斗曲与结束语不进随机池
 *  - 斗法开始/结束交叉淡入淡出换曲；大限时一切让位给结束语
 *  - 文件放不了（缺失/被浏览器拦）自动回退到现场合成的古琴
 *  - 音量跟随设置里的音量档（由调用方把 level 传进来）
 */
import { audioLevels, subscribeAudioSettings } from './audio-bus.js';

const DIR = './assets/voice/bgm/';
const TRACKS = ['bgm-1', 'bgm-2', 'bgm-3', 'bgm-4', 'bgm-5', 'bgm-6'];
const BATTLE = 'battle';
const ENDING = 'ending';

/** 统一音乐通道；0.85 是曲库相对合成音的标准留白，保持原听感。 */
export function musicLevel() {
  return audioLevels().music * 0.85;
}

let running = false;
let pick = 'random';     // 'random' | '0'..'5'
let track = null;        // 正在放的日常曲目 id
let mode = 'peace';      // peace | battle
let peaceA = null;       // 日常曲 <audio>（战斗时暂停，回来接着放）
let battleA = null;
let endingA = null;
let level = 0.42;        // 当前音乐通道目标音量（来自统一设置，0..1）
let ending = false;      // 结束语期间别切歌
let switching = false;   // 换曲进行中，防止 ended 重入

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

function ctxNow() {
  if (ac.state === 'suspended') ac.resume();
  return ac.currentTime;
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
  if (!running || !ac) return;
  const now = ctxNow();
  const horizon = now + 1.5;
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

let amb = null;   // 山风+远钟垫底（只在合成回退时用，与入场共用）

function synthGain() {
  return level <= 0 ? 0 : 0.55 * Math.max(0.4, level / 0.42);
}

function startSynth() {
  if (running) return true;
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

  /* 山风与远钟只在入场动画里，进游戏之后留白给曲子本身 */

  running = true;
  pos = 0;
  nextBeatTime = ac.currentTime + 0.35;
  schedule();
  return true;
}

function stopSynth() {
  clearTimeout(timer);
  timer = null;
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

/* ———————————————————— 文件曲库 ———————————————————— */

function mkAudio(name, loop) {
  const el = new Audio(DIR + name + '.mp3');
  el.loop = !!loop;
  el.preload = 'auto';
  return el;
}

function fadeTo(a, target, ms, done) {
  if (!a) { if (done) done(); return; }
  const from = a.volume;
  const steps = Math.max(1, Math.round(ms / 50));
  let i = 0;
  const iv = setInterval(() => {
    i += 1;
    a.volume = Math.max(0, Math.min(1, from + (target - from) * (i / steps)));
    if (i >= steps) { clearInterval(iv); a.volume = target; if (done) done(); }
  }, 50);
}

function pauseIt(a) { try { if (a) a.pause(); } catch { /* ignore */ } }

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

/* 日常曲一律不靠 loop：播完的那一刻再由 onPeaceEnded 决定下一首。
   这样随机模式能一首接一首，固定曲目也能无缝重头，切换设置不用重绑事件。 */
function createPeace(name) {
  const a = mkAudio(name, false);
  a.volume = 0;
  a.addEventListener('ended', onPeaceEnded);
  // 中途出错（文件缺/网络断）也当「播完」处理：接下一首，别让场面静下来
  a.addEventListener('error', () => onPeaceEnded({ target: a }));
  return a;
}

function onPeaceEnded(e) {
  if (!running || ending || mode !== 'peace') return;
  if (e && e.target && e.target !== peaceA) return;   // 换掉之后旧曲才停的，别理它
  const a = peaceA;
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
    fadeTo(old, 0, 900, () => pauseIt(old));
    fadeTo(next, level, 1400);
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

/** 起音乐：文件曲库优先，放不了回退合成古琴。opts: { pick } */
export function start(opts = {}) {
  if (opts.pick !== undefined) pick = opts.pick;
  level = musicLevel();
  if (running) {
    setLevel(level);
    return true;
  }
  ending = false;

  try {
    const name = pickTrack();
    peaceA = createPeace(name);
    peaceA.volume = 0;
    const p = peaceA.play();
    const ok = () => {
      if (!peaceA) return;              // 已经被 stop/setPick 换掉了
      track = name;
      running = true;
      fadeTo(peaceA, level, 1800);
    };
    if (p && p.then) {
      p.then(ok).catch(() => {          // 缺文件或自动播放被拦 → 合成回退
        peaceA = null;
        startSynth();
      });
    } else {
      ok();
    }
    return true;
  } catch {
    peaceA = null;
  }
  return startSynth();
}

/** peace=日常曲，battle=斗法曲；交叉淡接 */
export function setMode(m) {
  if (m !== 'peace' && m !== 'battle') return;
  if (mode === m) return;
  mode = m;
  if (!running || !peaceA) return;      // 合成回退没有分曲，就不换
  if (m === 'battle') {
    try {
      if (!battleA) battleA = mkAudio(BATTLE, true);
      battleA.volume = 0;
      const p = battleA.play();
      if (p && p.catch) p.catch(() => { /* 被拦就继续日常曲 */ });
      fadeTo(peaceA, 0, 900, () => pauseIt(peaceA));
      fadeTo(battleA, Math.min(1, level * 1.1), 900);
    } catch { /* ignore */ }
  } else {
    try {
      if (peaceA) {
        // 淡出期间恰好播完：从这一首的开头接着放，别一回来就立刻跳下一首
        if (peaceA.ended) peaceA.currentTime = 0;
        const p = peaceA.play();
        if (p && p.catch) p.catch(() => { /* ignore */ });
      }
      fadeTo(battleA, 0, 900, () => pauseIt(battleA));
      fadeTo(peaceA, level, 900);
    } catch { /* ignore */ }
  }
}

/** 大限：一切音乐让位给结束语（放一遍，不循环） */
export function playEnding() {
  /* 不管当前有没有曲子（合成回退、静音设置、播放被拦），大限都要把结束语放出来 */
  ending = true;
  fadeTo(peaceA, 0, 1200, () => pauseIt(peaceA));
  fadeTo(battleA, 0, 1200, () => pauseIt(battleA));
  try {
    if (!endingA) { endingA = mkAudio(ENDING, false); endingA.volume = 0; }
    endingA.currentTime = 0;
    const p = endingA.play();
    if (p && p.then) p.then(() => fadeTo(endingA, Math.min(1, level + 0.15), 1500)).catch(() => {});
  } catch { /* ignore */ }
}

/** 设置里换曲目（随机或指定），正在放就交叉换过去 */
export function setPick(p) {
  pick = p;
  if (!running || !peaceA || mode !== 'peace') return;
  const name = pickTrack();
  if (name === track) return;
  try {
    const old = peaceA;
    fadeTo(old, 0, 800, () => pauseIt(old));
    peaceA = createPeace(name);
    peaceA.volume = 0;
    const pr = peaceA.play();
    if (pr && pr.catch) pr.catch(() => { /* ignore */ });
    fadeTo(peaceA, level, 1200);
    track = name;
  } catch { /* ignore */ }
}

/** 音量档位改了：把正在放的那条立刻拉到新音量，不用等换曲 */
export function setLevel(l = musicLevel()) {
  const n = Number(l);
  level = Math.max(0, Math.min(1, Number.isFinite(n) ? n : musicLevel()));
  if (ac && master) master.gain.setTargetAtTime(synthGain(), ac.currentTime, 0.4);
  if (!running) return;
  try {
    if (mode === 'battle') fadeTo(battleA, Math.min(1, level * 1.1), 400);
    else fadeTo(peaceA, level, 400);
  } catch { /* ignore */ }
}

export function stop() {
  running = false;
  mode = 'peace';
  ending = false;
  switching = false;
  fadeTo(peaceA, 0, 700, () => pauseIt(peaceA));
  fadeTo(battleA, 0, 700, () => pauseIt(battleA));
  fadeTo(endingA, 0, 700, () => pauseIt(endingA));
  stopSynth();
}

export function playing() { return running; }

export function trackCount() { return TRACKS.length; }

if (typeof window !== 'undefined') {
  subscribeAudioSettings(() => setLevel(musicLevel()));
}
