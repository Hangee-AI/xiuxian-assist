/* 风回原的声音：一层风、几声铃、一下借风。
 * 全部用 WebAudio 现搓，不加载外部素材；首次点击后才起，符合浏览器的自动播放限制。
 * 音量交给统一音效总线，这里只留场景自己的静音开关与音色 trim。
 */
import { createAudioBus } from '../audio-bus.js';

let ac = null;
let bus = null;
let master = null;
let wind = null;
let windFilter = null;
let muted = false;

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

export function setMuted(v) {
  muted = !!v;
  if (master && ac) master.gain.setTargetAtTime(muted ? 0 : 0.9, ac.currentTime, 0.08);
}

export function initAudio() {
  if (ac) {
    if (ac.state === 'suspended') ac.resume().catch(() => {});
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  try {
    ac = new AC();
  } catch {
    return;
  }
  bus = createAudioBus(ac);
  master = ac.createGain();
  master.gain.value = muted ? 0 : 0.9;
  master.connect(bus.sfx);

  // 风：一段循环的棕噪声，过低通。滤波频率由一条很慢的 LFO 推着走
  const len = Math.floor(ac.sampleRate * 2);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = 0.975 * last + 0.025 * white;
    data[i] = last * 3.4;
  }
  const src = ac.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  windFilter = ac.createBiquadFilter();
  windFilter.type = 'lowpass';
  windFilter.frequency.value = 380;
  windFilter.Q.value = 0.55;
  wind = ac.createGain();
  wind.gain.value = 0;
  src.connect(windFilter);
  windFilter.connect(wind);
  wind.connect(master);
  src.start();

  const lfo = ac.createOscillator();
  const lfoGain = ac.createGain();
  lfo.frequency.value = 0.07;
  lfoGain.gain.value = 130;
  lfo.connect(lfoGain);
  lfoGain.connect(windFilter.frequency);
  lfo.start();

  wind.gain.setTargetAtTime(0.13, ac.currentTime, 1.6);
}

/** 速度越快，风声越满一点。level 0..1 */
export function setWindLevel(level) {
  if (!ac || !wind) return;
  const v = 0.11 + Math.max(0, Math.min(1, level)) * 0.1;
  wind.gain.setTargetAtTime(v, ac.currentTime, 0.35);
}

/** 捡到花瓣/风铃：deg 越高越亮。 */
export function playChime(deg = 0, gain = 0.14) {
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

  // 轻轻叠一个八度，让铃声有点空气感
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
  g.gain.value = 0.3;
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
    g.gain.linearRampToValueAtTime(0.11 / (i + 1), t0 + 0.03 + i * 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.4);
    osc.connect(g);
    g.connect(master);
    osc.start(t0);
    osc.stop(t0 + 2.6);
  });
}
