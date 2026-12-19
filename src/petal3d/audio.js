/* 风回原 3D 的声音：首页垫底、随速度/高度变化的风、按钮与镜头反馈。
 * 全部 WebAudio 程序化合成，不加载外部素材；首次用户手势后才起，
 * 符合浏览器自动播放限制。?q=low 默认静音（?audio=1 可强制有声），
 * 静音按钮随时可再打开 —— 低画质下不占音频预算。
 * 音量交给统一音效总线；低画质静音是本页的局部策略，不写回全局设置。
 */
import { createAudioBus } from '../audio-bus.js';

let ac = null;
let bus = null;
let master = null;
let limiter = null;

let ambientGain = null;
let ambientWanted = 1;
let musicBus = null;
let musicTimer = null;
let titleNotes = 0;

let windGain = null;
let windFilter = null;
let windLfo = null;
let hissGain = null;
let hissFilter = null;

/* 剑冢低鸣：两个低频振荡 + 一层带通噪声，靠近才起 */
let humGain = null;
let humFilter = null;
let humLevel = 0;

let muted = false;
let initTried = false;
let noiseBuf = null;

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const QUERY = new URLSearchParams(location.search);
const LOW_Q = QUERY.get('q') === 'low' && QUERY.get('audio') !== '1';
muted = LOW_Q;

/* 宫商角徵羽：捡到东西时按这个走，怎么弹都不难听。 */
const PENTA = [0, 2, 4, 7, 9];
function noteHz(deg, base = 523.25) {
  const oct = Math.floor(deg / 5);
  const step = PENTA[((deg % 5) + 5) % 5];
  return base * Math.pow(2, (step + oct * 12) / 12);
}

export function isMuted() {
  return muted;
}
export function isLowQualityAudio() {
  return LOW_Q;
}

export function setMuted(v) {
  muted = !!v;
  if (master && ac) master.gain.setTargetAtTime(muted ? 0 : 0.5, ac.currentTime, 0.06);
}

function makeNoise(seconds = 2) {
  if (!ac) return null;
  const len = Math.floor(ac.sampleRate * seconds);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = 0.975 * last + 0.025 * white;
    d[i] = last * 3.4;
  }
  return buf;
}

export function initAudio() {
  if (ac) {
    if (ac.state === 'suspended') ac.resume().catch(() => {});
    return;
  }
  if (initTried) return;
  initTried = true;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  try {
    ac = new AC();
  } catch {
    ac = null;
    return;
  }

  bus = createAudioBus(ac);
  master = ac.createGain();
  master.gain.value = muted ? 0 : 0.5; // 默认克制，比原 2D 版低一半
  limiter = ac.createDynamicsCompressor();
  limiter.threshold.value = -15;
  limiter.knee.value = 18;
  limiter.ratio.value = 6;
  limiter.attack.value = 0.004;
  limiter.release.value = 0.25;
  master.connect(limiter);
  limiter.connect(bus.sfx);

  noiseBuf = makeNoise(2);

  // ---- 首页环境音：两条极轻的低频长音 + 一层空气噪声，慢慢呼吸
  ambientGain = ac.createGain();
  ambientGain.gain.value = 0;
  ambientGain.connect(master);

  const padFilter = ac.createBiquadFilter();
  padFilter.type = 'lowpass';
  padFilter.frequency.value = 320;
  padFilter.Q.value = 0.4;
  const padGain = ac.createGain();
  padGain.gain.value = 0.9;
  padFilter.connect(padGain);
  padGain.connect(ambientGain);
  for (const [hz, g] of [[73.42, 0.05], [110, 0.032], [220, 0.008]]) {
    const osc = ac.createOscillator();
    const gg = ac.createGain();
    osc.type = hz === 220 ? 'triangle' : 'sine';
    osc.frequency.value = hz;
    osc.detune.value = (hz % 7) - 3;
    gg.gain.value = g;
    osc.connect(gg);
    gg.connect(padFilter);
    osc.start();
  }
  // 很慢的呼吸：只调制垫音本身，保证永远为正，不会把总音量拉成负相
  const breath = ac.createOscillator();
  const breathAmt = ac.createGain();
  breath.frequency.value = 0.045;
  breathAmt.gain.value = 0.18;
  breath.connect(breathAmt);
  breathAmt.connect(padGain.gain);
  breath.start();

  const air = ac.createBufferSource();
  air.buffer = noiseBuf;
  air.loop = true;
  const airFilter = ac.createBiquadFilter();
  airFilter.type = 'lowpass';
  airFilter.frequency.value = 280;
  const airGain = ac.createGain();
  airGain.gain.value = 0.05;
  air.connect(airFilter);
  airFilter.connect(airGain);
  airGain.connect(ambientGain);
  air.start();

  // ---- 首页音乐：稀疏的宫商角徵羽短句，只在高环境音（首页）时出现
  musicBus = ac.createGain();
  musicBus.gain.value = 0.85;
  musicBus.connect(master);
  const musicDelay = ac.createDelay(1.2);
  musicDelay.delayTime.value = 0.38;
  const musicFb = ac.createGain();
  musicFb.gain.value = 0.3;
  const musicWet = ac.createGain();
  musicWet.gain.value = 0.4;
  musicBus.connect(musicDelay);
  musicDelay.connect(musicFb);
  musicFb.connect(musicDelay);
  musicDelay.connect(musicWet);
  musicWet.connect(master);

  // ---- 风：棕噪声过低通，速度抬音量、滤波；高度再加一层细嘶声
  const windSrc = ac.createBufferSource();
  windSrc.buffer = noiseBuf;
  windSrc.loop = true;
  windFilter = ac.createBiquadFilter();
  windFilter.type = 'lowpass';
  windFilter.frequency.value = 260;
  windFilter.Q.value = 0.55;
  windGain = ac.createGain();
  windGain.gain.value = 0.05;
  windSrc.connect(windFilter);
  windFilter.connect(windGain);
  windGain.connect(master);
  windSrc.start();

  windLfo = ac.createOscillator();
  const lfoAmt = ac.createGain();
  windLfo.frequency.value = 0.07;
  lfoAmt.gain.value = 110;
  windLfo.connect(lfoAmt);
  lfoAmt.connect(windFilter.frequency);
  windLfo.start();

  const hissSrc = ac.createBufferSource();
  hissSrc.buffer = noiseBuf;
  hissSrc.loop = true;
  hissFilter = ac.createBiquadFilter();
  hissFilter.type = 'bandpass';
  hissFilter.frequency.value = 1500;
  hissFilter.Q.value = 0.7;
  hissGain = ac.createGain();
  hissGain.gain.value = 0;
  hissSrc.connect(hissFilter);
  hissFilter.connect(hissGain);
  hissGain.connect(master);
  hissSrc.start();

  // ---- 剑冢低鸣：55Hz / 82.5Hz 低音 + 窄带噪声，默认静音，靠近由 setHum 抬起
  humGain = ac.createGain();
  humGain.gain.value = 0;
  humFilter = ac.createBiquadFilter();
  humFilter.type = 'lowpass';
  humFilter.frequency.value = 260;
  humFilter.Q.value = 1.6;
  humFilter.connect(humGain);
  humGain.connect(master);
  for (const [hz, g, type] of [[55, 0.16, 'sine'], [82.5, 0.09, 'triangle'], [110.7, 0.045, 'sine']]) {
    const osc = ac.createOscillator();
    const gg = ac.createGain();
    osc.type = type;
    osc.frequency.value = hz;
    gg.gain.value = g;
    osc.connect(gg);
    gg.connect(humFilter);
    osc.start();
  }
  const humNoise = ac.createBufferSource();
  humNoise.buffer = noiseBuf;
  humNoise.loop = true;
  const humBp = ac.createBiquadFilter();
  humBp.type = 'bandpass';
  humBp.frequency.value = 190;
  humBp.Q.value = 2.4;
  const humNg = ac.createGain();
  humNg.gain.value = 0.16;
  humNoise.connect(humBp);
  humBp.connect(humNg);
  humNg.connect(humFilter);
  humNoise.start();

  setAmbient(ambientWanted);
  if (!musicTimer) scheduleTitleMusic();
}

/* 首页短句：五声音阶里挑四个音，慢起、留白，不做循环鼓点。 */
const TITLE_PHRASES = [
  [0, 2, 4, 7],
  [7, 4, 2, 0],
  [0, 4, 7, 4],
  [0, 2, 7, 4],
];

function playPluck(deg, gain) {
  if (!ac || !musicBus) return;
  const t0 = ac.currentTime + 0.01;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = 'triangle';
  osc.frequency.value = noteHz(deg);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.018);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.9);
  osc.connect(g);
  g.connect(musicBus);
  osc.start(t0);
  osc.stop(t0 + 2.0);
  titleNotes++;
}

function scheduleTitleMusic() {
  const wait = 6500 + Math.random() * 6000;
  musicTimer = setTimeout(() => {
    if (ac && ac.state === 'running' && !muted && ambientWanted >= 0.9) {
      const phrase = TITLE_PHRASES[Math.floor(Math.random() * TITLE_PHRASES.length)];
      phrase.forEach((deg, i) => {
        setTimeout(() => {
          if (!ac || muted || ambientWanted < 0.9) return;
          playPluck(deg - 5, 0.042 - i * 0.004);
        }, i * 560);
      });
    }
    scheduleTitleMusic();
  }, wait);
}

/** 首页/结算垫底音量 0..1；飞行时给 0，让位给风。 */
export function setAmbient(level) {
  ambientWanted = clamp(level, 0, 1);
  if (!ambientGain || !ac) return;
  ambientGain.gain.setTargetAtTime(ambientWanted * 0.85, ac.currentTime, muted ? 0.25 : 1.1);
}

/** 飞行中每 0.3–0.5s 调一次：速度 0..96、离地高度 agl（米）。 */
export function updateWind(speed = 31, agl = 6) {
  if (!ac || !windGain) return;
  const t = ac.currentTime;
  const sp = clamp((speed - 8) / (96 - 8), 0, 1);
  const alt = clamp(agl / 240, 0, 1);
  const gain = 0.04 + sp * 0.105 + alt * 0.03;
  const cut = 230 + sp * 700 + alt * 520;
  windGain.gain.setTargetAtTime(gain, t, 0.35);
  windFilter.frequency.setTargetAtTime(cut, t, 0.5);
  hissGain.gain.setTargetAtTime(0.012 * alt * (0.25 + 0.75 * sp), t, 0.6);
  hissFilter.frequency.setTargetAtTime(900 + alt * 1700, t, 0.6);
}

function env(g, t, peak, attack, decay) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
}

/** 按钮：一声很轻的木鱼/玉磬短点，不抢画面。 */
export function playClick() {
  if (!ac || muted) return;
  const t = ac.currentTime;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(760, t);
  osc.frequency.exponentialRampToValueAtTime(540, t + 0.06);
  env(g, t, 0.055, 0.004, 0.075);
  osc.connect(g);
  g.connect(master);
  osc.start(t);
  osc.stop(t + 0.12);
}

/** 镜头切换：一层短气声 + 一点低频闷响，像风从耳边换了个方向。 */
export function playCam() {
  if (!ac || muted) return;
  const t = ac.currentTime;
  const len = Math.floor(ac.sampleRate * 0.26);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    const k = 1 - i / len;
    d[i] = (Math.random() * 2 - 1) * k * k;
  }
  const src = ac.createBufferSource();
  src.buffer = buf;
  const bp = ac.createBiquadFilter();
  bp.type = 'bandpass';
  bp.Q.value = 1.2;
  bp.frequency.setValueAtTime(320, t);
  bp.frequency.exponentialRampToValueAtTime(1150, t + 0.22);
  const g = ac.createGain();
  env(g, t, 0.06, 0.02, 0.2);
  src.connect(bp);
  bp.connect(g);
  g.connect(master);
  src.start(t);

  const thump = ac.createOscillator();
  const tg = ac.createGain();
  thump.type = 'sine';
  thump.frequency.setValueAtTime(170, t);
  thump.frequency.exponentialRampToValueAtTime(110, t + 0.12);
  env(tg, t, 0.03, 0.006, 0.1);
  thump.connect(tg);
  tg.connect(master);
  thump.start(t);
  thump.stop(t + 0.16);
}

/** 捡到花瓣/风铃：deg 越高越亮。 */
export function playChime(deg = 0, gain = 0.11) {
  if (!ac || muted) return;
  const t0 = ac.currentTime;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(noteHz(deg), t0);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.9);
  osc.connect(g);
  g.connect(master);
  osc.start(t0);
  osc.stop(t0 + 1);

  const osc2 = ac.createOscillator();
  const g2 = ac.createGain();
  osc2.type = 'sine';
  osc2.frequency.setValueAtTime(noteHz(deg + 5), t0);
  g2.gain.setValueAtTime(0, t0);
  g2.gain.linearRampToValueAtTime(gain * 0.32, t0 + 0.02);
  g2.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.7);
  osc2.connect(g2);
  g2.connect(master);
  osc2.start(t0);
  osc2.stop(t0 + 0.8);
}

/** 借风：一段短促的带通噪声。 */
export function playWhoosh() {
  if (!ac || muted) return;
  const t0 = ac.currentTime;
  const len = Math.floor(ac.sampleRate * 0.5);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    const k = 1 - i / len;
    data[i] = (Math.random() * 2 - 1) * k * k;
  }
  const src = ac.createBufferSource();
  src.buffer = buf;
  const bp = ac.createBiquadFilter();
  bp.type = 'bandpass';
  bp.Q.value = 1.1;
  bp.frequency.setValueAtTime(420, t0);
  bp.frequency.exponentialRampToValueAtTime(1500, t0 + 0.34);
  const g = ac.createGain();
  g.gain.value = 0.2;
  src.connect(bp);
  bp.connect(g);
  g.connect(master);
  src.start(t0);
}

/** 撞见彩蛋：一声低而长的钟。 */
export function playBell() {
  if (!ac || muted) return;
  const t0 = ac.currentTime;
  [196, 294, 392].forEach((hz, i) => {
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = 'sine';
    osc.frequency.value = hz;
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(0.1 / (i + 1), t0 + 0.03 + i * 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.4);
    osc.connect(g);
    g.connect(master);
    osc.start(t0);
    osc.stop(t0 + 2.6);
  });
}

/** 剑冢低鸣强度 0..1（靠近巨型断剑时抬起）。 */
export function setHum(level) {
  humLevel = clamp(level, 0, 1);
  if (!ac || !humGain) return;
  humGain.gain.setTargetAtTime(humLevel * 0.34, ac.currentTime, 0.25);
  if (humFilter) humFilter.frequency.setTargetAtTime(220 + humLevel * 140, ac.currentTime, 0.4);
}

/** 破坏/撞击：低频闷响 + 短噪声，strength 越大越沉。 */
export function playThud(strength = 1) {
  if (!ac || muted) return;
  const t = ac.currentTime;
  const k = clamp(strength, 0.4, 2.5);
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(150 / Math.sqrt(k), t);
  osc.frequency.exponentialRampToValueAtTime(48, t + 0.16);
  env(g, t, 0.14 * Math.min(1.4, k), 0.004, 0.22);
  osc.connect(g);
  g.connect(master);
  osc.start(t);
  osc.stop(t + 0.3);

  const len = Math.floor(ac.sampleRate * 0.22);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    const e = 1 - i / len;
    d[i] = (Math.random() * 2 - 1) * e * e;
  }
  const src = ac.createBufferSource();
  src.buffer = buf;
  const lp = ac.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 900;
  const ng = ac.createGain();
  env(ng, t, 0.07 * Math.min(1.3, k), 0.003, 0.2);
  src.connect(lp);
  lp.connect(ng);
  ng.connect(master);
  src.start(t);
}

/** 五技能起手音：九剑连珠 / 斩空长啸 / 剑阵和鸣 / 翻天印沉钟 / 万剑归一升阶。 */
export function playSkill(kind) {
  if (!ac || muted) return;
  const t0 = ac.currentTime;
  const blip = (hz, peak, attack, decay, delay = 0, type = 'triangle') => {
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(hz, t0 + delay);
    env(g, t0 + delay, peak, attack, decay);
    osc.connect(g);
    g.connect(master);
    osc.start(t0 + delay);
    osc.stop(t0 + delay + attack + decay + 0.05);
  };
  const sweep = (f1, f2, peak, dur, delay = 0, type = 'sawtooth') => {
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f1, t0 + delay);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, f2), t0 + delay + dur);
    env(g, t0 + delay, peak, 0.01, dur);
    osc.connect(g);
    g.connect(master);
    osc.start(t0 + delay);
    osc.stop(t0 + delay + dur + 0.08);
  };
  if (kind === 'nine') {
    for (let i = 0; i < 9; i++) blip(noteHz(2 + (i % 5), 620), 0.055, 0.004, 0.22, i * 0.026, 'triangle');
  } else if (kind === 'slash') {
    sweep(1500, 180, 0.12, 0.3, 0, 'sawtooth');
    blip(880, 0.05, 0.005, 0.25, 0.02, 'sine');
  } else if (kind === 'orbit') {
    [0, 2, 4, 7].forEach((d, i) => blip(noteHz(d, 392), 0.05, 0.05, 1.1, i * 0.06, 'sine'));
  } else if (kind === 'seal') {
    sweep(110, 42, 0.2, 0.45, 0, 'sine');
    blip(196, 0.09, 0.01, 1.2, 0.28, 'sine');
    blip(294, 0.05, 0.02, 1.0, 0.3, 'triangle');
  } else if (kind === 'rain') {
    sweep(220, 1320, 0.1, 0.9, 0, 'sawtooth');
    for (let i = 0; i < 4; i++) blip(noteHz(i * 2, 523), 0.06, 0.02, 1.2, 0.75 + i * 0.18, 'triangle');
  }
}

/** 调试/验收：不读音频输出，只读节点状态。 */
export function audioInfo() {
  return {
    ready: !!ac,
    state: ac ? ac.state : 'none',
    muted,
    lowQuality: LOW_Q,
    master: master ? +master.gain.value.toFixed(2) : -1,
    bus: {
      master: bus ? +bus.master.gain.value.toFixed(2) : -1,
      music: bus ? +bus.music.gain.value.toFixed(2) : -1,
      sfx: bus ? +bus.sfx.gain.value.toFixed(2) : -1,
    },
    ambient: ambientGain ? +ambientGain.gain.value.toFixed(3) : -1,
    wind: windGain ? +windGain.gain.value.toFixed(3) : -1,
    windCut: windFilter ? Math.round(windFilter.frequency.value) : -1,
    hiss: hissGain ? +hissGain.gain.value.toFixed(4) : -1,
    hum: humGain ? +humGain.gain.value.toFixed(4) : -1,
    humLevel: +humLevel.toFixed(2),
    music: musicBus ? +musicBus.gain.value.toFixed(2) : -1,
    titleNotes,
  };
}
