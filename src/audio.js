/* R-21 H4（2026-12-19）：W7-C3 的 24 条文件型音效全部下线（文件保留、不再引用）；
 * FILE_SFX 只保留既有 CC0 chest_open.mp3，其余关键音效回退到 SOUND 的 WebAudio 合成配方。 */
/* W7-C4（2026-12-18）：无障碍兜底——首次手势解锁沿用既有 arm；reduceMotion 时音效压低到 60%，
 * 移动端输出上限 70%（安全音量）；文件缺失/解码失败全部回退 SOUND 合成并计数；诊断口补 unlocked/
 * motionScale/safeScale/fallbackPlays。未改路由、存档 key、音量总线与 C1/C2/C3 音频文件。 */
/* W7-C3（2026-12-18）：新增 24 条文件型关键音效映射（FILE_SFX，统一 −16 LUFS），
 * 预载/解码失败/未加载完自动回退既有 SOUND 合成配方；新增 brush_write / ledger_settle /
 * echo / sword_ring / ending_bell / talk_tick / codex_open 回退配方与 __lxAudioDebug 诊断口。 */
/* 灵墟 · 音效（WebAudio 合成，不依赖素材文件）
 * ------------------------------------------------------------
 * 全项目唯一的 WebAudio 音效合成器：主界面、斗法、后山、山门全景页
 * 都走这里。旧的 src/sfx.js 只保留同名导出做兼容，不再自建 AudioContext。
 * 音量/开关仍走同一个 SETTINGS_KEY。
 *
 * 音色约定（与剑狱、心渊统一）：
 *   - 骨架用正弦 / 三角，噪声一律经过滤波器；
 *   - 不用方波、锯齿，避免高频发刺；
 *   - 每声带一点随机音高，连续触发时不机械；
 *   - 金属与钟声走一条轻混响，空间感一致。
 */

import { audioLevels, createAudioBus, subscribeAudioSettings, readAudioPrefs } from './audio-bus.js';
import { AUDIO_CLASSES, audioClassFor, AUDIO_KEY_TO_CLASS } from './audio_map.js';

let ctx = null;
let bus = null;
let master = null;      // 固定音色trim：0.8 → 音效总线，沿用旧音色厚度
let revBus = null;
let sfxAnalyser = null;
let noiseBuf = null;
let lastAt = 0;
let bedUnsub = null;
/* H-06：首载不建 AudioContext；只有真实手势（或显式 initAudio）之后才放行。 */
let gestureSeen = false;

/* W7-C4：减少动效时音效压低；移动端（粗指针/触屏）限制最大输出，避免耳机与扬声器过响。 */
const MOTION_SFX_SCALE = 0.6;
const MOBILE_SAFE_SCALE = 0.7;

function motionReducedNow() {
  try {
    if (typeof document !== 'undefined' && document.documentElement
      && document.documentElement.dataset.motion === 'reduce') return true;
    return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch { return false; }
}

function mobileAudioDevice() {
  try {
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      && window.matchMedia('(pointer: coarse)').matches) return true;
    if (typeof navigator !== 'undefined' && Number(navigator.maxTouchPoints) > 0) return true;
  } catch { /* 忽略环境差异 */ }
  return false;
}

function sfxOutputScale() {
  return (motionReducedNow() ? MOTION_SFX_SCALE : 1) * (mobileAudioDevice() ? MOBILE_SAFE_SCALE : 1);
}

export function audioAccessibility() {
  const motion = motionReducedNow();
  const mobile = mobileAudioDevice();
  return {
    motionReduced: motion,
    mobile,
    motionScale: motion ? MOTION_SFX_SCALE : 1,
    safeScale: mobile ? MOBILE_SAFE_SCALE : 1,
    outputScale: (motion ? MOTION_SFX_SCALE : 1) * (mobile ? MOBILE_SAFE_SCALE : 1),
  };
}

function makeNoise(c) {
  /* 4.5s：结局动机与长雷都要铺得比一次点击久得多 */
  const len = Math.floor(c.sampleRate * 4.5);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  return buf;
}

function makeReverb(c) {
  const len = Math.floor(c.sampleRate * 1.1);
  const buf = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) {
      const k = i / len;
      d[i] = (Math.random() * 2 - 1) * Math.pow(1 - k, 2.8);
    }
  }
  const conv = c.createConvolver();
  conv.buffer = buf;
  const g = c.createGain();
  g.gain.value = 0.3;
  const bus = c.createGain();
  bus.gain.value = 1;
  bus.connect(conv);
  conv.connect(g);
  g.connect(master);
  return bus;
}

function ensure() {
  if (!gestureSeen) return false;
  if (ctx) {
    if (ctx.state === 'suspended') { try { ctx.resume().catch(() => {}); } catch { /* ignore */ } }
    return true;
  }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    bus = createAudioBus(ctx);
    if (!bedUnsub) bedUnsub = subscribeAudioSettings(() => { applyBed(); });
    if (ctx.state === 'suspended') { try { ctx.resume().catch(() => {}); } catch { /* ignore */ } }
    master = ctx.createGain();
    master.gain.value = 0.8;
    /* 连点时 3 条同类音效叠在一起也不该削顶：总线末尾挂一级限制器，
       阈值 -8dB、12:1，只压峰值，不改音色。 */
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -8;
    limiter.knee.value = 0;
    limiter.ratio.value = 12;
    limiter.attack.value = 0.003;
    limiter.release.value = 0.18;
    master.connect(limiter);
    /* 限制器之后再挂一个分析器：连点峰值能直接读出来，证明没有削顶。 */
    sfxAnalyser = ctx.createAnalyser();
    sfxAnalyser.fftSize = 2048;
    limiter.connect(sfxAnalyser);
    sfxAnalyser.connect(bus.sfx);
    noiseBuf = makeNoise(ctx);
    revBus = makeReverb(ctx);
    preloadFileSfx();
    return true;
  } catch {
    ctx = null;
    return false;
  }
}

/* 一次 sfx() 调用内的声像：配方里可能有多个 tone/noise，
 * 它们共用同一个左右位置；调用结束就归零，不污染下一条音效。 */
let pendingPan = 0;

function out(g, opt) {
  let head = g;
  if (Math.abs(pendingPan) > 0.004 && ctx.createStereoPanner) {
    const p = ctx.createStereoPanner();
    p.pan.value = Math.max(-1, Math.min(1, pendingPan));
    g.connect(p);
    head = p;
  }
  head.connect(master);
  if (opt && opt.send && revBus) {
    const s = ctx.createGain();
    s.gain.value = opt.send;
    g.connect(s);
    s.connect(revBus);
  }
}

function tone(freq, dur, type = 'sine', vol = 0.1, slideTo = null, opt = {}) {
  if (!ctx) return;
  const t = ctx.currentTime + (opt.when || 0);
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(Math.max(20, freq), t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
  const a = Math.min(dur * 0.5, opt.atk == null ? 0.006 : opt.atk);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g);
  out(g, opt);
  o.start(t);
  o.stop(t + dur + 0.04);
  hold((deadline) => {
    g.gain.cancelScheduledValues(deadline);
    g.gain.setTargetAtTime(0.0001, deadline, 0.008);
    o.stop(deadline + 0.05);
  }, t + dur + 0.04);
}

function noise(dur, vol = 0.05, f0 = 1200, f1 = 300, q = 0.9, type = 'bandpass', opt = {}) {
  if (!ctx || !noiseBuf) return;
  const t = ctx.currentTime + (opt.when || 0);
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  src.playbackRate.value = opt.rate || 1;
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.setValueAtTime(Math.max(40, f0), t);
  f.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur);
  f.Q.value = q;
  const g = ctx.createGain();
  const a = Math.min(dur * 0.5, opt.atk == null ? 0.004 : opt.atk);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f);
  f.connect(g);
  out(g, opt);
  src.start(t);
  src.stop(t + dur + 0.04);
  hold((deadline) => {
    g.gain.cancelScheduledValues(deadline);
    g.gain.setTargetAtTime(0.0001, deadline, 0.008);
    src.stop(deadline + 0.05);
  }, t + dur + 0.04);
}

const rand = () => 0.96 + Math.random() * 0.08;

/* —— 同类音效并发上限 ——
 * 点击 / 翻牌 / 结算 三类各自最多 3 条同时发声；第 4 条进来时把这一组
 * 最旧的一条整体掐掉（连同它配方里的所有振荡器），连点、连翻卡不叠成噪音墙。
 * “一条”指一次 sfx() 调用，不是单个振荡器：good 这种双音仍算一条。 */
const GROUP_LIMIT = 3;
const GROUP_OF = {
  click: 'click', open: 'click', close: 'click', card_pick: 'click', talk_tick: 'click',
  page: 'flip', archive: 'flip', thread: 'flip', seal: 'flip', card_in: 'flip', codex_open: 'flip',
  good: 'settle', bad: 'settle', coin: 'settle', wound: 'settle',
  ascend: 'settle', omen: 'settle', bell: 'settle', fog: 'settle', thunder: 'settle',
  victory: 'settle', defeat: 'settle', alchemy_boom: 'settle', alchemy_done: 'settle',
  fu_done: 'settle', break_ok: 'settle', break_fail: 'settle', trib_thunder: 'settle',
  chest: 'settle', brush_write: 'settle', ledger_settle: 'settle', echo: 'settle',
  sword_ring: 'settle', ending_bell: 'settle',
};
const live = { click: [], flip: [], settle: [] };
const peak = { click: 0, flip: 0, settle: 0 };
const dropped = { click: 0, flip: 0, settle: 0 };
let curVoice = null;      // 本次 sfx() 调用正在攒的那一条
const recent = [];        // 最近触发的音效，诊断用

function hold(stopFn, endAt) {
  if (!curVoice) return;
  curVoice.stops.push(stopFn);
  if (endAt > curVoice.end) curVoice.end = endAt;
}

function claim(group, voice) {
  if (!group || !voice || !ctx) return;
  const now = ctx.currentTime;
  const arr = live[group].filter((v) => v.end > now);
  while (arr.length >= GROUP_LIMIT) {
    const old = arr.shift();
    dropped[group] += 1;
    old.stops.forEach((fn) => { try { fn(now); } catch { /* ignore */ } });
  }
  arr.push(voice);
  live[group] = arr;
  if (arr.length > peak[group]) peak[group] = arr.length;
}

/** 诊断口：当前每组在响几条、峰值、被丢掉的条数。 */
export function audioDebug() {
  if (ctx) {
    const now = ctx.currentTime;
    for (const g of Object.keys(live)) live[g] = live[g].filter((v) => v.end > now);
  }
  let peakAmp = 0;
  if (sfxAnalyser) {
    const buf = new Float32Array(sfxAnalyser.fftSize);
    sfxAnalyser.getFloatTimeDomainData(buf);
    for (let i = 0; i < buf.length; i += 1) peakAmp = Math.max(peakAmp, Math.abs(buf[i]));
  }
  const acc = audioAccessibility();
  return {
    ctx: ctx ? ctx.state : 'none',
    unlocked: gestureSeen,
    motionReduced: acc.motionReduced,
    mobile: acc.mobile,
    motionScale: acc.motionScale,
    safeScale: acc.safeScale,
    outputScale: acc.outputScale,
    limit: GROUP_LIMIT,
    peakAmp: Math.round(peakAmp * 1000) / 1000,
    filePlays: filePlayed,
    fallbackPlays: fallbackPlays,
    live: { click: live.click.length, flip: live.flip.length, settle: live.settle.length },
    peak: { ...peak },
    dropped: { ...dropped },
    files: {
      loaded: fileBuffers.size,
      loading: fileLoading.size,
      failed: [...fileFailed],
    },
    last: recent.slice(-10),
  };
}

/* 每个音效是一小段“配方”，v 是 0~1 的主音量 */
const SOUND = {
  open(v) {
    tone(420, 0.11, 'sine', v * 0.1, 520, { send: 0.14 });
    noise(0.08, v * 0.02, 1400, 700, 1.0, 'bandpass', { send: 0.06 });
  },
  click(v) {
    tone(650, 0.05, 'triangle', v * 0.05, 610, { atk: 0.002, send: 0.06 });
  },
  good(v) {
    tone(523, 0.18, 'sine', v * 0.08, 660, { send: 0.16 });
    tone(784, 0.3, 'sine', v * 0.055, 800, { when: 0.08, atk: 0.006, send: 0.22 });
  },
  bad(v) {
    tone(220, 0.28, 'sine', v * 0.07, 120, { atk: 0.01, send: 0.06 });
    tone(160, 0.16, 'triangle', v * 0.042, 92, { atk: 0.01, send: 0.04 });
    noise(0.2, v * 0.024, 700, 180, 0.8, 'lowpass', { send: 0.03 });
  },
  fog(v) {
    noise(0.5, v * 0.055, 320, 90, 0.7, 'lowpass', { atk: 0.08, send: 0.12 });
    tone(130, 0.5, 'sine', v * 0.024, 75, { atk: 0.1, send: 0.1 });
  },
  thunder(v) {
    noise(1.0, v * 0.13, 620, 90, 0.6, 'lowpass', { atk: 0.005, send: 0.1 });
    tone(70, 0.9, 'sine', v * 0.07, 34, { atk: 0.01, send: 0.06 });
    tone(120, 0.4, 'triangle', v * 0.02, 60, { atk: 0.01, send: 0.05 });
  },
  /* 开箱：文件音（CC0）优先，缺失时退回这枚合成木盖声 */
  chest(v) {
    noise(0.1, v * 0.05, 900, 260, 0.8, 'bandpass', { atk: 0.004, send: 0.08 });
    tone(140, 0.16, 'triangle', v * 0.04, 92, { atk: 0.004, send: 0.12 });
  },

  /* ---- 卡片与结算 ---- */
  page(v) {
    noise(0.06, v * 0.045, 2200, 900, 1.0, 'bandpass', { send: 0.03 });
    tone(300, 0.06, 'sine', v * 0.016, 220, { atk: 0.002 });
  },
  /* 声音符号：命簿翻页是低而稳的纸声；因果红线是一根弦被拨紧。 */
  archive(v) {
    noise(0.09, v * 0.035, 1500, 620, 0.8, 'bandpass', { atk: 0.01, send: 0.04 });
    tone(196, 0.22, 'sine', v * 0.028, 180, { atk: 0.006, send: 0.08 });
  },
  thread(v) {
    tone(196, 0.42, 'triangle', v * 0.045, 190, { atk: 0.008, send: 0.14 });
    tone(392, 0.28, 'sine', v * 0.022, 390, { when: 0.03, atk: 0.004, send: 0.18 });
    noise(0.12, v * 0.014, 900, 1800, 1.1, 'bandpass', { atk: 0.01, send: 0.08 });
  },
  /* 换章 / 必见卡：一枚印落下去。比翻纸重，比雷轻。 */
  seal(v) {
    noise(0.14, v * 0.06, 900, 220, 0.8, 'lowpass', { atk: 0.002, send: 0.05 });
    tone(150, 0.22, 'sine', v * 0.06, 92, { atk: 0.003, send: 0.1 });
    tone(440, 0.3, 'sine', v * 0.018, 430, { when: 0.03, atk: 0.006, send: 0.18 });
  },
  coin(v) {
    tone(1046, 0.12, 'sine', v * 0.05, 1040, { send: 0.18 });
    tone(1568, 0.1, 'sine', v * 0.028, 1550, { when: 0.045, send: 0.18 });
    noise(0.04, v * 0.017, 3200, 1800, 1.2, 'bandpass', { send: 0.04 });
  },
  wound(v) {
    noise(0.24, v * 0.055, 800, 180, 0.7, 'lowpass', { send: 0.05 });
    tone(200, 0.24, 'sine', v * 0.048, 82, { atk: 0.004, send: 0.05 });
  },
  ascend(v) {
    [330, 494, 660, 990].forEach((f, i) => {
      tone(f, 0.5, 'sine', v * (0.06 - i * 0.008), f * 1.01, {
        when: i * 0.09,
        atk: 0.01,
        send: 0.2,
      });
    });
    noise(0.4, v * 0.017, 700, 1800, 0.9, 'bandpass', { atk: 0.08, send: 0.1 });
  },
  omen(v) {
    tone(700, 0.26, 'sine', v * 0.048, 720, { send: 0.18 });
    tone(1120, 0.3, 'sine', v * 0.028, 1130, { when: 0.06, send: 0.2 });
  },
  /* 风铎：阵风掠过塔檐时的一枚小铜铃，音量压得很低，只做空间提示。 */
  bell(v) {
    tone(1180, 0.9, 'sine', v * 0.018, 1170, { atk: 0.002, send: 0.3 });
    tone(1760, 0.62, 'sine', v * 0.01, 1750, { when: 0.02, atk: 0.003, send: 0.28 });
    tone(2350, 0.4, 'triangle', v * 0.005, 2340, { when: 0.05, atk: 0.004, send: 0.22 });
    noise(0.08, v * 0.007, 4200, 2800, 1.2, 'bandpass', { atk: 0.002, send: 0.1 });
  },

  /* ---- 斗法 ---- */
  /* 心魔起手：一口气从低处提上来，提示“要落刀了”，不抢刀风声。 */
  warn(v) {
    const j = rand();
    noise(0.26, v * 0.03, 780 * j, 1900 * j, 1.35, 'bandpass', { atk: 0.11, send: 0.07 });
    tone(210 * j, 0.22, 'sine', v * 0.017, 156 * j, { atk: 0.07, send: 0.12 });
  },
  swing(v) {
    const j = rand();
    noise(0.12, v * 0.06, 1800 * j, 420 * j, 0.7, 'bandpass', { send: 0.06 });
    tone(300 * j, 0.08, 'sine', v * 0.02, 180, { atk: 0.004, send: 0.05 });
  },
  hit(v) {
    const j = rand();
    noise(0.03, v * 0.05, 2600 * j, 1100 * j, 0.8, 'bandpass', { send: 0.04 });
    tone(280 * j, 0.05, 'triangle', v * 0.022, 150, { atk: 0.002, send: 0.03 });
    tone(140 * j, 0.11, 'sine', v * 0.05, 72, { atk: 0.003, send: 0.04 });
    tone(70 * j, 0.13, 'sine', v * 0.026, 40, { atk: 0.004, send: 0.02 });
  },
  slash(v) {
    const j = rand();
    noise(0.16, v * 0.07, 2400 * j, 650 * j, 0.7, 'bandpass', { send: 0.06 });
    tone(780 * j, 0.12, 'sine', v * 0.016, 700, { atk: 0.006, send: 0.2 });
    tone(100, 0.16, 'sine', v * 0.038, 50, { atk: 0.004, send: 0.04 });
  },
  charge(v) {
    tone(180, 0.34, 'sine', v * 0.045, 460, { atk: 0.06, send: 0.12 });
    noise(0.3, v * 0.019, 600, 1800, 0.9, 'bandpass', { atk: 0.1, send: 0.08 });
  },
  charm(v) {
    noise(0.22, v * 0.038, 1200, 2800, 0.9, 'bandpass', { atk: 0.04, send: 0.08 });
    tone(900, 0.2, 'sine', v * 0.02, 1500, { atk: 0.02, send: 0.14 });
  },
  down(v) {
    tone(120, 0.55, 'sine', v * 0.075, 40, { atk: 0.01, send: 0.12 });
    noise(0.42, v * 0.048, 700, 90, 0.6, 'lowpass', { atk: 0.01, send: 0.06 });
  },
  hurt(v) {
    noise(0.2, v * 0.048, 700, 180, 0.7, 'lowpass', { send: 0.04 });
    tone(130, 0.2, 'sine', v * 0.042, 55, { atk: 0.003, send: 0.04 });
  },
  /* 残血心跳：一下重、一下轻，只垫在最底下，不抢刀声。 */
  heart(v) {
    tone(56, 0.17, 'sine', v * 0.06, 40, { atk: 0.006, send: 0.02 });
    tone(48, 0.12, 'sine', v * 0.036, 36, { when: 0.185, atk: 0.006, send: 0.02 });
    noise(0.09, v * 0.01, 240, 80, 0.8, 'lowpass', { atk: 0.003, send: 0.01 });
  },
  dodge(v) {
    noise(0.22, v * 0.038, 520, 1800, 1.0, 'bandpass', { send: 0.08 });
    tone(190, 0.14, 'sine', v * 0.02, 430, { atk: 0.02, send: 0.06 });
  },
  /* 识破：一短一长两声清亮的钟，像刀锋擦过耳畔后停顿的那一下。 */
  perfect(v) {
    tone(1046, 0.14, 'sine', v * 0.038, 1174, { atk: 0.003, send: 0.22 });
    tone(1568, 0.42, 'sine', v * 0.026, 1560, { when: 0.06, atk: 0.008, send: 0.26 });
    noise(0.3, v * 0.02, 3200, 1200, 1.1, 'bandpass', { atk: 0.02, send: 0.1 });
  },
  /* 破势：甲胄被敲裂，低频下坠 + 金属碎响。 */
  break(v) {
    noise(0.26, v * 0.07, 1400, 220, 0.7, 'lowpass', { atk: 0.002, send: 0.06 });
    tone(96, 0.34, 'sine', v * 0.062, 42, { atk: 0.004, send: 0.08 });
    tone(720, 0.18, 'triangle', v * 0.017, 520, { when: 0.015, atk: 0.002, send: 0.16 });
  },
  /* 斗法里的符、丹、退：都收在既有音色语汇里 */
  talisman(v) { SOUND.charm(v); },
  heal(v) {
    tone(523.25, 0.5, 'sine', v * 0.034, 660, { atk: 0.03, send: 0.16 });
    tone(783.99, 0.44, 'sine', v * 0.02, 800, { when: 0.06, atk: 0.03, send: 0.16 });
  },
  flee(v) {
    noise(0.22, v * 0.034, 560, 1500, 0.9, 'bandpass', { atk: 0.04, send: 0.06 });
    tone(210, 0.18, 'sine', v * 0.02, 360, { atk: 0.02, send: 0.06 });
  },
  /* 格挡：闷住的一下，提示“这一刀没吃满”。 */
  block(v) {
    noise(0.08, v * 0.045, 900, 340, 1.1, 'bandpass', { atk: 0.002, send: 0.04 });
    tone(150, 0.12, 'triangle', v * 0.034, 104, { atk: 0.002, send: 0.05 });
  },

  /* ================= H-06 · 声音景观 =================
   * 克制、古朴：骨架只用正弦 / 三角，噪声一律先过滤波器；
   * 胜在留白与余韵，不做电子尖音。 */

  /* ---- 界面 ---- */
  close(v) {
    tone(520, 0.11, 'sine', v * 0.032, 370, { atk: 0.004, send: 0.08 });
    noise(0.07, v * 0.014, 1000, 520, 0.9, 'bandpass', { atk: 0.003, send: 0.04 });
  },
  /* 卡牌落下：纸页 + 一点气声 */
  card_in(v) {
    noise(0.17, v * 0.04, 1500, 720, 0.9, 'bandpass', { atk: 0.012, send: 0.06 });
    tone(330, 0.14, 'sine', v * 0.018, 300, { atk: 0.01, send: 0.1 });
  },
  /* 卡牌选中：一声清而短的确认 */
  card_pick(v) {
    tone(560, 0.12, 'sine', v * 0.038, 690, { atk: 0.005, send: 0.12 });
    tone(840, 0.09, 'triangle', v * 0.015, 820, { when: 0.025, atk: 0.004, send: 0.12 });
    noise(0.05, v * 0.01, 1800, 1100, 1.0, 'bandpass', { atk: 0.002, send: 0.03 });
  },

  /* ---- 年度行动六音 ---- */
  /* 静修：低缓长音，像入定 */
  act_seclude(v) {
    tone(82, 1.6, 'sine', v * 0.036, 78, { atk: 0.18, send: 0.18 });
    tone(164, 1.45, 'sine', v * 0.016, 160, { atk: 0.22, send: 0.2 });
    noise(1.3, v * 0.012, 240, 110, 0.6, 'lowpass', { atk: 0.2, send: 0.08 });
  },
  /* 游历：三下低柔脚步 */
  act_travel(v) {
    [0, 0.18, 0.36].forEach((when, i) => {
      const j = 0.94 + i * 0.04;
      noise(0.12, v * 0.028 * j, 280, 120, 0.7, 'lowpass', { when, atk: 0.006, send: 0.04 });
      tone(96 * j, 0.13, 'sine', v * 0.018, 68, { when, atk: 0.006, send: 0.04 });
    });
  },
  /* 访友：两声鼻音 + 窄带共振，像有人应了一声 */
  act_visit(v) {
    tone(196, 0.2, 'triangle', v * 0.026, 212, { atk: 0.02, send: 0.12 });
    noise(0.18, v * 0.014, 560, 480, 3.2, 'bandpass', { atk: 0.03, send: 0.08 });
    tone(238, 0.19, 'sine', v * 0.022, 220, { when: 0.24, atk: 0.025, send: 0.14 });
    noise(0.16, v * 0.012, 620, 520, 3.0, 'bandpass', { when: 0.24, atk: 0.03, send: 0.08 });
  },
  /* 营生：两枚小钱相碰 + 落袋 */
  act_work(v) {
    tone(1046, 0.11, 'sine', v * 0.044, 1040, { atk: 0.002, send: 0.18 });
    tone(1568, 0.09, 'sine', v * 0.024, 1550, { when: 0.04, atk: 0.002, send: 0.18 });
    noise(0.045, v * 0.014, 3000, 1700, 1.2, 'bandpass', { when: 0.04, atk: 0.002, send: 0.04 });
    tone(180, 0.09, 'sine', v * 0.02, 130, { when: 0.09, atk: 0.004, send: 0.04 });
  },
  /* 探秘境：低频心跳 + 窄带风 */
  act_explore(v) {
    tone(62, 0.28, 'sine', v * 0.05, 44, { atk: 0.006, send: 0.04 });
    tone(56, 0.22, 'sine', v * 0.034, 40, { when: 0.28, atk: 0.006, send: 0.04 });
    noise(0.62, v * 0.03, 360, 180, 2.2, 'bandpass', { atk: 0.09, send: 0.1 });
  },
  /* 休养：三音暖垫，缓慢呼吸 */
  act_rest(v) {
    [196, 246.94, 293.66].forEach((f, i) => {
      tone(f, 1.42 - i * 0.1, 'sine', v * (0.03 - i * 0.004), f * 1.002, {
        when: i * 0.16, atk: 0.28, send: 0.18,
      });
    });
    noise(1.2, v * 0.01, 300, 160, 0.7, 'lowpass', { atk: 0.25, send: 0.06 });
  },

  /* ---- 玩法 ---- */
  duel_hit(v) {
    const j = rand();
    noise(0.035, v * 0.05, 2400 * j, 1000 * j, 0.8, 'bandpass', { send: 0.04 });
    tone(280 * j, 0.055, 'triangle', v * 0.022, 150, { atk: 0.002, send: 0.03 });
    tone(140 * j, 0.12, 'sine', v * 0.05, 72, { atk: 0.003, send: 0.04 });
    tone(70 * j, 0.14, 'sine', v * 0.026, 40, { atk: 0.004, send: 0.02 });
  },
  victory(v) {
    [392, 523.25, 659.25, 784].forEach((f, i) => {
      tone(f, 0.56 - i * 0.05, 'sine', v * (0.046 - i * 0.004), f * 1.003, {
        when: i * 0.15, atk: 0.012, send: 0.18,
      });
    });
    noise(0.32, v * 0.012, 700, 1500, 0.9, 'bandpass', { when: 0.24, atk: 0.05, send: 0.08 });
  },
  defeat(v) {
    tone(196, 0.72, 'sine', v * 0.054, 74, { atk: 0.02, send: 0.14 });
    tone(98, 0.68, 'triangle', v * 0.03, 49, { when: 0.04, atk: 0.02, send: 0.08 });
    noise(0.6, v * 0.026, 520, 120, 0.7, 'lowpass', { atk: 0.03, send: 0.05 });
  },
  alchemy_start(v) {
    noise(0.42, v * 0.032, 720, 190, 0.8, 'bandpass', { atk: 0.055, send: 0.06 });
    tone(108, 0.4, 'sine', v * 0.024, 88, { atk: 0.05, send: 0.1 });
    noise(0.09, v * 0.016, 1800, 900, 1.2, 'bandpass', { when: 0.16, atk: 0.01, send: 0.03 });
  },
  alchemy_done(v) {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      tone(f, 0.72 - i * 0.06, 'sine', v * (0.05 - i * 0.006), f * 1.003, {
        when: i * 0.1, atk: 0.012, send: 0.22,
      });
    });
    noise(0.4, v * 0.01, 1400, 2600, 1.0, 'bandpass', { when: 0.12, atk: 0.08, send: 0.08 });
  },
  alchemy_boom(v) {
    noise(0.46, v * 0.085, 520, 80, 0.7, 'lowpass', { atk: 0.004, send: 0.05 });
    tone(76, 0.44, 'sine', v * 0.07, 34, { atk: 0.006, send: 0.05 });
    tone(112, 0.26, 'triangle', v * 0.028, 50, { atk: 0.008, send: 0.04 });
  },
  fu_start(v) {
    noise(0.28, v * 0.026, 1900, 820, 1.6, 'bandpass', { atk: 0.02, send: 0.04 });
    noise(0.12, v * 0.012, 900, 420, 1.0, 'bandpass', { when: 0.16, atk: 0.01, send: 0.03 });
    tone(420, 0.2, 'sine', v * 0.01, 380, { atk: 0.02, send: 0.04 });
  },
  fu_done(v) {
    tone(880, 0.36, 'sine', v * 0.03, 882, { atk: 0.008, send: 0.22 });
    tone(1318.5, 0.3, 'sine', v * 0.016, 1320, { when: 0.08, atk: 0.008, send: 0.24 });
    noise(0.24, v * 0.012, 2200, 1100, 1.0, 'bandpass', { when: 0.04, atk: 0.03, send: 0.06 });
  },
  break_ok(v) {
    noise(0.06, v * 0.05, 2200, 760, 0.8, 'bandpass', { atk: 0.002, send: 0.04 });
    tone(330, 0.42, 'sine', v * 0.032, 660, { atk: 0.008, send: 0.18 });
    tone(660, 0.34, 'sine', v * 0.018, 880, { when: 0.07, atk: 0.01, send: 0.2 });
  },
  break_fail(v) {
    tone(204, 0.54, 'sine', v * 0.052, 68, { atk: 0.02, send: 0.12 });
    noise(0.48, v * 0.036, 520, 110, 0.7, 'lowpass', { atk: 0.03, send: 0.05 });
    tone(102, 0.5, 'triangle', v * 0.022, 44, { when: 0.05, atk: 0.03, send: 0.08 });
  },
  trib_thunder(v) {
    noise(0.64, v * 0.125, 520, 76, 0.6, 'lowpass', { atk: 0.004, send: 0.1 });
    tone(66, 0.6, 'sine', v * 0.07, 32, { atk: 0.01, send: 0.06 });
    tone(118, 0.36, 'triangle', v * 0.02, 56, { when: 0.04, atk: 0.01, send: 0.05 });
    noise(0.4, v * 0.05, 300, 60, 0.6, 'lowpass', { when: 0.16, atk: 0.01, send: 0.06 });
  },

  /* ---- 结局动机（3–6 秒） ---- */
  ending_ascend(v) {
    const seq = [220, 329.63, 440, 659.25, 880];
    seq.forEach((f, i) => {
      tone(f, 2.5 - i * 0.1, 'sine', v * (0.038 - i * 0.003), f * 1.003, {
        when: i * 0.5, atk: 0.16, send: 0.26,
      });
    });
    noise(4.3, v * 0.018, 380, 1100, 0.8, 'bandpass', { atk: 0.7, send: 0.1 });
    tone(110, 4.2, 'sine', v * 0.022, 100, { atk: 0.5, send: 0.18 });
  },
  ending_pass(v) {
    /* 木鱼 + 低钟 + 气息收住 */
    tone(130.81, 4.5, 'sine', v * 0.048, 128, { atk: 0.35, send: 0.2 });
    tone(65.41, 4.4, 'sine', v * 0.03, 64, { atk: 0.4, send: 0.18 });
    [0, 0.95, 1.9, 2.85, 3.7].forEach((when, i) => {
      tone(320 - i * 8, 0.2, 'triangle', v * 0.044, 210, { when, atk: 0.004, send: 0.12 });
      noise(0.08, v * 0.018, 1200, 600, 0.9, 'bandpass', { when, atk: 0.004, send: 0.05 });
    });
    noise(4.1, v * 0.016, 240, 90, 0.6, 'lowpass', { atk: 0.7, send: 0.06 });
  },
  ending_fall(v) {
    /* 闷雷压顶 + 下行长音，不用高频刺声 */
    noise(4.0, v * 0.078, 300, 48, 0.6, 'lowpass', { atk: 0.08, send: 0.08 });
    noise(1.8, v * 0.05, 420, 70, 0.6, 'lowpass', { when: 0.9, atk: 0.06, send: 0.06 });
    tone(150, 4.2, 'sine', v * 0.048, 44, { atk: 0.12, send: 0.12 });
    tone(75, 4.1, 'triangle', v * 0.03, 30, { when: 0.2, atk: 0.16, send: 0.1 });
  },

  /* ================= W7-C3 · 关键音效合成配方（R-21 H4 起为唯一路径） =================
   * W7 的文件型音效已下线；以下配方直接作为点击/翻牌/破境/结局等关键音效的兜底声。 */
  /* 落笔：笔锋擦过纸面的一点沙声 */
  brush_write(v) {
    noise(0.46, v * 0.038, 520, 1600, 0.8, 'bandpass', { atk: 0.07, send: 0.06 });
    tone(220, 0.32, 'sine', v * 0.014, 200, { atk: 0.03, send: 0.08 });
  },
  /* 账本结算：木牌一合、铜钱一响 */
  ledger_settle(v) {
    noise(0.08, v * 0.04, 900, 380, 0.9, 'bandpass', { atk: 0.002, send: 0.05 });
    tone(440, 0.18, 'triangle', v * 0.036, 420, { atk: 0.002, send: 0.1 });
    tone(587.33, 0.42, 'sine', v * 0.02, 585, { when: 0.06, atk: 0.008, send: 0.2 });
    tone(293.66, 0.62, 'sine', v * 0.024, 292, { when: 0.03, atk: 0.02, send: 0.2 });
  },
  /* 回响：旧事从远处回来，两声叠影 */
  echo(v) {
    tone(293.66, 1.2, 'sine', v * 0.038, 292, { atk: 0.02, send: 0.3 });
    tone(440, 0.95, 'sine', v * 0.022, 438, { when: 0.22, atk: 0.02, send: 0.32 });
    tone(293.66, 0.9, 'sine', v * 0.012, 292, { when: 0.36, atk: 0.04, send: 0.3 });
  },
  /* 剑鸣：高泛音一颤，像剑锋擦过耳畔 */
  sword_ring(v) {
    tone(1174.66, 0.9, 'sine', v * 0.022, 1170, { atk: 0.002, send: 0.26 });
    tone(1760, 0.68, 'sine', v * 0.012, 1755, { when: 0.02, atk: 0.003, send: 0.26 });
    noise(0.18, v * 0.026, 1800, 6200, 1.0, 'bandpass', { atk: 0.006, send: 0.08 });
  },
  /* 结局钟：一口沉钟收束一世 */
  ending_bell(v) { SOUND.ending_pass(v); },
  /* 人物说话「嗒」：很轻的一下木质齿音 */
  talk_tick(v) {
    tone(760, 0.07, 'triangle', v * 0.03, 620, { atk: 0.001, send: 0.06 });
    noise(0.04, v * 0.012, 1600, 2600, 1.1, 'bandpass', { atk: 0.001, send: 0.03 });
  },
  /* 图鉴开启：卷页展开 + 一枚铜磬 */
  codex_open(v) {
    noise(0.3, v * 0.032, 900, 3600, 0.8, 'bandpass', { atk: 0.03, send: 0.08 });
    tone(587.33, 0.72, 'sine', v * 0.03, 586, { when: 0.08, atk: 0.008, send: 0.24 });
    tone(880, 0.62, 'sine', v * 0.015, 878, { when: 0.15, atk: 0.01, send: 0.26 });
  },
};

/* ---------------- 环境底噪（后山秘境） ----------------
 * 一次性音效走 sfx()；这里只负责“一直在响”的那层：
 * 风、雨、檐口滴水。天气切换时用 setTargetAtTime 慢慢推，
 * 不做硬切，免得开关一瞬间像拔了电源。
 */
const bed = {
  on: false,
  gain: null,
  wind: null,
  windGain: null,
  windFilter: null,
  rain: null,
  rainGain: null,
  mode: 'dawn',
  timer: 0,
};

function bedLevel() {
  return audioLevels().sfx > 0 ? 0.55 * sfxOutputScale() : 0;
}

function applyBed() {
  if (!ctx || !bed.on) return;
  const t = ctx.currentTime;
  const rainy = bed.mode === 'rain';
  bed.gain.gain.setTargetAtTime(bedLevel(), t, 0.35);
  bed.rainGain.gain.setTargetAtTime(rainy ? 0.14 : 0, t, 0.9);
  bed.windGain.gain.setTargetAtTime(rainy ? 0.026 : 0.05, t, 0.9);
  bed.windFilter.frequency.setTargetAtTime(rainy ? 240 : 340, t, 0.9);
}

/** 首次用户手势后调用：建立环境底噪。重复调用无副作用。 */
export function ambienceInit() {
  if (audioLevels().sfx <= 0) return false;
  if (!ensure()) return false;
  if (bed.on) {
    if (ctx.state === 'suspended') ctx.resume();
    applyBed();
    return true;
  }
  try {
    const c = ctx;
    bed.gain = c.createGain();
    bed.gain.gain.value = 0;
    bed.gain.connect(master);

    /* 风：带通白噪 + 两条慢 LFO，一条推音量、一条推中心频率 */
    const wind = c.createBufferSource();
    wind.buffer = noiseBuf;
    wind.loop = true;
    const wf = c.createBiquadFilter();
    wf.type = 'bandpass';
    wf.frequency.value = 340;
    wf.Q.value = 0.55;
    const wg = c.createGain();
    wg.gain.value = 0.05;
    wind.connect(wf);
    wf.connect(wg);
    wg.connect(bed.gain);
    wind.start();
    const lfoA = c.createOscillator();
    lfoA.frequency.value = 0.06;
    const lgA = c.createGain();
    lgA.gain.value = 0.016;
    lfoA.connect(lgA);
    lgA.connect(wg.gain);
    lfoA.start();
    const lfoB = c.createOscillator();
    lfoB.frequency.value = 0.031;
    const lgB = c.createGain();
    lgB.gain.value = 80;
    lfoB.connect(lgB);
    lgB.connect(wf.frequency);
    lfoB.start();

    /* 雨：高频白噪，平时增益为 0 */
    const rain = c.createBufferSource();
    rain.buffer = noiseBuf;
    rain.loop = true;
    const hp = c.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 850;
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 6000;
    const rg = c.createGain();
    rg.gain.value = 0;
    rain.connect(hp);
    hp.connect(lp);
    lp.connect(rg);
    rg.connect(bed.gain);
    rain.start();
    const lfoC = c.createOscillator();
    lfoC.frequency.value = 0.19;
    const lgC = c.createGain();
    lgC.gain.value = 0.012;
    lfoC.connect(lgC);
    lgC.connect(rg.gain);
    lfoC.start();

    bed.wind = wind;
    bed.windGain = wg;
    bed.windFilter = wf;
    bed.rain = rain;
    bed.rainGain = rg;
    bed.on = true;
    applyBed();
    bed.timer = setInterval(bedTick, 380);
    return true;
  } catch {
    bed.on = false;
    return false;
  }
}

/* 檐口滴水：只在雨天，隔一阵来一滴，给雨幕一点“落点” */
function bedTick() {
  if (!ctx || bed.mode !== 'rain' || audioLevels().sfx <= 0) return;
  if (Math.random() > 0.42) return;
  const f = 1100 + Math.random() * 900;
  const k = sfxOutputScale();
  tone(f, 0.1, 'sine', 0.011 * k, f * 0.55, { atk: 0.002, send: 0.22 });
  tone(f * 1.5, 0.05, 'sine', 0.005 * k, f, { atk: 0.001, send: 0.16 });
}

/** 切换底噪形态：'dawn' | 'rain' */
export function ambienceSet(mode) {
  bed.mode = mode === 'rain' ? 'rain' : 'dawn';
  applyBed();
}

/** 设置项变化后同步音量（静音/恢复） */
export function ambienceSync() {
  applyBed();
}

/** 脚步：按速度和地面给踩地声；雨天再叠一层浅水 */
export function ambienceStep(speed = 1, surface = 'stone') {
  if (!ctx || !bed.on || audioLevels().sfx <= 0) return;
  const v = Math.min(1, 0.3 + speed / 6) * sfxOutputScale();
  const j = 0.95 + Math.random() * 0.1;
  if (surface === 'grass') {
    /* 草地：高频的沙沙，低频只留一点踩实的闷响。 */
    noise(0.06, 0.018 * v, 2100 * j, 620, 0.7, 'bandpass', { send: 0.015 });
    noise(0.045, 0.012 * v, 380, 140, 0.8, 'lowpass', { send: 0.01 });
  } else {
    noise(0.045, 0.03 * v, 520 * j, 170, 0.8, 'lowpass', { send: 0.02 });
    /* 石板：叠一颗很短的高频“嗒”，把鞋底和石面钉在一起。 */
    noise(0.018, 0.008 * v, 2600 * j, 1500, 1.2, 'bandpass', { send: 0.012 });
  }
  if (bed.mode === 'rain') noise(0.035, 0.014 * v, 2600, 1200, 1.1, 'bandpass', { send: 0.05 });
}

/* R-21 H4：W7-C3 的 24 条文件型音效已全部下线（不在这里映射）；
 * 仅保留既有 CC0 开箱音 chest_open.mp3。其余所有关键音效直接走 SOUND 合成配方，
 * 不再请求任何 W7 文件音效，避免包内 0 文件时出现 404 或静音空洞。 */
const FILE_SFX = {
  chest: './assets/voice/sfx/chest_open.mp3',
  /* R-35 T1：24 类真音效（class:<id>）；普通 kind 经 audio_map.js 映射到 class:<id> */
  ...Object.fromEntries(AUDIO_CLASSES.map((c) => ['class:' + c.id, c.file])),
};
const fileBuffers = new Map();
const fileLoading = new Set();
const fileFailed = new Set();
let filePlayed = 0;
let fallbackPlays = 0;

function loadFileSfx(kind) {
  const src = FILE_SFX[kind];
  if (!ctx || !src || fileBuffers.has(kind) || fileLoading.has(kind) || fileFailed.has(kind)) return;
  if (typeof fetch !== 'function') { fileFailed.add(kind); return; }
  fileLoading.add(kind);
  fetch(src, { cache: 'force-cache' })
    .then((r) => {
      if (!r.ok) throw new Error('http ' + r.status);
      return r.arrayBuffer();
    })
    .then((ab) => new Promise((resolve, reject) => {
      try {
        const p = ctx.decodeAudioData(ab, resolve, reject);
        if (p && p.then) p.then(resolve, reject);
      } catch (e) { reject(e); }
    }))
    .then((buf) => { fileBuffers.set(kind, buf); })
    .catch(() => { fileFailed.add(kind); })
    .finally(() => { fileLoading.delete(kind); });
}

function preloadFileSfx() {
  for (const k of Object.keys(FILE_SFX)) loadFileSfx(k);
}

function playFileSfx(kind, pan, group) {
  const buf = fileBuffers.get(kind);
  if (!buf) { loadFileSfx(kind); return false; }
  try {
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const g = ctx.createGain();
    g.gain.value = sfxOutputScale();
    src.connect(g);
    let head = g;
    if (Math.abs(pan) > 0.004 && ctx.createStereoPanner) {
      const p = ctx.createStereoPanner();
      p.pan.value = Math.max(-1, Math.min(1, pan));
      g.connect(p);
      head = p;
    }
    head.connect(master);
    if (group) {
      const voice = {
        end: t + buf.duration,
        stops: [() => {
          try { src.stop(); } catch { /* already stopped */ }
        }],
      };
      claim(group, voice);
    }
    src.start(t);
    src.stop(t + buf.duration + 0.02);
    filePlayed += 1;
    return true;
  } catch {
    return false;
  }
}

/**
 * 播一个音效。
 * @param {string} kind SOUND 里的键
 * @param {boolean} force 忽略 110ms 节流（多个音同时来的时候用）
 * @param {number} pan 左右声像 -1..1，0 为居中
 */
export function sfx(kind, force = false, pan = 0) {
  if (audioLevels().sfx <= 0) return;
  const now = performance.now();
  if (!force && now - lastAt < 110) return;
  lastAt = now;
  if (!ensure()) return;
  const group = GROUP_OF[kind] || null;
  recent.push({ kind, group, at: Math.round(now) });
  if (recent.length > 40) recent.shift();
  const p = Number.isFinite(pan) ? Math.max(-1, Math.min(1, pan)) : 0;
  /* R-35 T1：默认播放 24 类真音效；设置里切「经典合成」则走旧 SOUND 配方；文件未就绪/失败回退合成并计数。 */
  const isClassPreview = String(kind).startsWith('class:');
  const fileKey = isClassPreview ? kind : (audioClassFor(kind) ? 'class:' + audioClassFor(kind) : (FILE_SFX[kind] ? kind : ''));
  const useFile = !!fileKey && (isClassPreview || readAudioPrefs().mode !== 'classic');
  if (useFile && playFileSfx(fileKey, p, group)) return;
  if (useFile) fallbackPlays += 1;
  const recipeKind = isClassPreview ? 'click' : kind;
  const recipe = SOUND[recipeKind] || SOUND.click;
  pendingPan = p;
  curVoice = group ? { end: 0, stops: [] } : null;
  try {
    recipe(sfxOutputScale());
  } catch {
    /* 音频不可用就静音 */
  } finally {
    pendingPan = 0;
    const v = curVoice;
    curVoice = null;
    if (group && v && v.end > 0) claim(group, v);
  }
}

/* ---------------- 山门斗法音效（原 sfx.js 合并进来） ----------------
 * 旧 sfx.js 自带一套 AudioContext 与固定 master=0.32，既绕开音量设置，
 * 又会在山门页重复建音频上下文。这里复用上面的 ctx/master/settings，
 * 只把旧调用名映射到同一套合成器。0.4 是把旧 master 0.32 折算到共享 master 0.8。
 */
const COMBAT_GAIN = 0.4;

function combatLevel(gain) {
  if (audioLevels().sfx <= 0) return 0;
  return COMBAT_GAIN * Math.max(0, Math.min(2, Number(gain) || 1)) * sfxOutputScale();
}

/** 供 sfx.js 兼容层调用；不套 sfx() 的 110ms 节流，斗法连击照常出声。 */
export function combatSfx(kind, gain = 1) {
  const v = combatLevel(gain);
  if (!v || !ensure()) return;
  try {
    const j = rand();
    switch (kind) {
      case 'thud':
        tone(150, 0.34, 'sine', v * 0.9, 46, { atk: 0.012 });
        noise(0.13, v * 0.35, 900, 180, 0.7, 'lowpass');
        break;
      case 'roar':
        tone(74, 0.62, 'triangle', v * 0.5, 52, { atk: 0.06, send: 0.08 });
        noise(0.55, v * 0.28, 260 * j, 180 * j, 1.1, 'bandpass', { when: 0.04 });
        break;
      case 'slash':
        noise(0.25, v * 0.5, 2600 * j, 700 * j, 2.2, 'bandpass', { atk: 0.02 });
        tone(780 * j, 0.22, 'sine', v * 0.05, 700, { atk: 0.01 });
        break;
      case 'crit':
        combatSfx('slash', 1.3);
        tone(1750, 0.3, 'triangle', v * 0.34, 980, { atk: 0.008 });
        combatSfx('thud', 0.8);
        break;
      case 'heal':
        [523.25, 784].forEach((f, i) => {
          tone(f, 0.9, 'sine', v * 0.26, f, { when: i * 0.05, atk: 0.02, send: 0.1 });
        });
        break;
      case 'talisman':
        noise(0.4, v * 0.3, 1200, 2400, 0.9, 'highpass', { atk: 0.05 });
        setTimeout(() => combatSfx('thud', 0.7), 120);
        break;
      case 'defeat':
        tone(180, 1.2, 'triangle', v * 0.32, 38, { atk: 0.05 });
        break;
      case 'victory':
        [392, 523.25, 659.25].forEach((f, i) => {
          tone(f, 0.7, 'triangle', v * 0.22, f, { when: i * 0.12, atk: 0.02, send: 0.1 });
        });
        break;
      case 'flee':
        combatSfx('thud', 0.35);
        break;
      default:
        break;
    }
  } catch {
    /* 音频不可用就静音 */
  }
}

/** 首次用户手势后调用；sfx.js 的旧 unlock() 也指向这里。 */
/** R-35 T1：设置页 24 类试听入口（不受经典合成开关影响，总播放 24 类默认真音效）。 */
export function sfxClass(classId) {
  return sfx('class:' + classId, true, 0);
}

export function unlock() {
  gestureSeen = true;
  ensure();
}

/** H-06 统一入口：仅在首次真实手势后建立 / 唤醒 AudioContext；重复调用无副作用。 */
export function initAudio() {
  gestureSeen = true;
  return ensure();
}
if (typeof window !== 'undefined') {
  /* 诊断口：页面可直接读文件加载/并发/峰值状态（W7-C3/C4 实测用）。 */
  window.__lxAudioDebug = audioDebug;
  window.__lxAudioDebug.sfx = (kind, force = true, pan = 0) => { sfx(kind, force, pan); return audioDebug(); };
  window.__lxAudioDebug.previewClass = (id) => { sfx('class:' + id, true, 0); return audioDebug(); };
  window.__lxAudioDebug.classes = () => AUDIO_CLASSES.map((c) => ({ id: c.id, name: c.name, choice: c.choice, loaded: fileBuffers.has('class:' + c.id), failed: fileFailed.has('class:' + c.id) }));
  window.__lxAudioDebug.keyMap = () => AUDIO_KEY_TO_CLASS;
  window.__lxAudioDebug.unlock = unlock;
  const arm = () => {
    gestureSeen = true;
    ensure();
    window.removeEventListener('pointerdown', arm);
    window.removeEventListener('keydown', arm);
    window.removeEventListener('click', arm, true);
    window.removeEventListener('touchstart', arm, true);
  };
  window.addEventListener('pointerdown', arm);
  window.addEventListener('keydown', arm);
  window.addEventListener('click', arm, true);
  window.addEventListener('touchstart', arm, true);
}