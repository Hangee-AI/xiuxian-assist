// 《灵墟 · 实景》程序化环境音：山风底噪 + 发现光点时的磬/铃。默认关闭，点「音」才开。
// 全部 WebAudio 现场合成，不加载任何音频文件。
import { createAudioBus } from '../audio-bus.js';

const PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];

function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i += 1) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

export function createAudio() {
  let ac = null;
  let bus = null;
  let master = null;
  let windGain = null;
  let on = false;
  let ready = false;

  function build() {
    if (ac) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { ac = new AC(); } catch { ac = null; return; }
    /* 音量/静音统一走主游戏总线（lingxu.settings.v1 + lingxu.audio.v1）。 */
    bus = createAudioBus(ac);
    master = ac.createGain();
    master.gain.value = 0.0001;
    master.connect(bus.sfx);

    // 风：2 秒白噪 → 低频隆隆 + 中频风声，两个慢 LFO 让风有起伏
    const len = Math.floor(ac.sampleRate * 2);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const d = buf.getChannelData(0);
    let b0 = 0; let b1 = 0; let b2 = 0;
    for (let i = 0; i < len; i += 1) {
      const w = Math.random() * 2 - 1;
      // 简单粉化，听感更柔
      b0 = 0.99765 * b0 + w * 0.099046;
      b1 = 0.963 * b1 + w * 0.2965164;
      b2 = 0.57 * b2 + w * 1.0526913;
      d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.18;
    }
    const src = ac.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 240;
    lp.Q.value = 0.4;
    const lpGain = ac.createGain();
    lpGain.gain.value = 0.75;

    const bp = ac.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 620;
    bp.Q.value = 0.55;
    const bpGain = ac.createGain();
    bpGain.gain.value = 0.22;

    const lfo1 = ac.createOscillator();
    lfo1.frequency.value = 0.06;
    const lfo1Gain = ac.createGain();
    lfo1Gain.gain.value = 0.3;
    lfo1.connect(lfo1Gain);
    lfo1Gain.connect(bpGain.gain);

    const lfo2 = ac.createOscillator();
    lfo2.frequency.value = 0.11;
    const lfo2Gain = ac.createGain();
    lfo2Gain.gain.value = 0.006;
    lfo2.connect(lfo2Gain);
    lfo2Gain.connect(lpGain.gain);

    windGain = ac.createGain();
    windGain.gain.value = 0.55;

    src.connect(lp); lp.connect(lpGain); lpGain.connect(windGain);
    src.connect(bp); bp.connect(bpGain); bpGain.connect(windGain);
    windGain.connect(master);
    src.start(0);
    lfo1.start(0);
    lfo2.start(0);
    ready = true;
  }

  function fadeTo(v, sec = 0.9) {
    if (!ac || !master) return;
    const t = ac.currentTime;
    master.gain.cancelScheduledValues(t);
    master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), t);
    master.gain.linearRampToValueAtTime(Math.max(0.0001, v), t + sec);
  }

  async function enable() {
    build();
    if (!ac) return false;
    try { if (ac.state === 'suspended') await ac.resume(); } catch { /* ignore */ }
    on = true;
    fadeTo(0.8, 0.8);
    return true;
  }

  function disable() {
    on = false;
    fadeTo(0.0001, 0.35);
  }

  function toggle() {
    if (on) { disable(); return Promise.resolve(false); }
    return enable();
  }

  // 磬 / 铃：发现光点时响一声。同一处每次都一样，不同处音高不同。
  function chime(id = '') {
    if (!on || !ac || !ready) return;
    const h = hashStr(String(id) || 'lingxu');
    const freq = PENTA[h % PENTA.length];
    const now = ac.currentTime + 0.01;
    const pan = ac.createStereoPanner ? ac.createStereoPanner() : null;
    if (pan) { pan.pan.value = ((h >> 5) % 100) / 100 * 0.7 - 0.35; pan.connect(master); }
    const out = pan || master;
    const parts = [
      [1, 0.1, 2.4], [2.0, 0.032, 1.7], [2.76, 0.02, 1.15], [5.4, 0.008, 0.6],
    ];
    for (const [mul, amp, dec] of parts) {
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = 'sine';
      o.frequency.value = freq * mul;
      const t0 = now + (mul > 2 ? 0.012 : 0);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(amp, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dec);
      o.connect(g); g.connect(out);
      o.start(t0);
      o.stop(t0 + dec + 0.05);
    }
    // 一点低音钟体
    const o2 = ac.createOscillator();
    const g2 = ac.createGain();
    o2.type = 'sine';
    o2.frequency.value = freq * 0.5;
    g2.gain.setValueAtTime(0.0001, now);
    g2.gain.exponentialRampToValueAtTime(0.035, now + 0.02);
    g2.gain.exponentialRampToValueAtTime(0.0001, now + 2.0);
    o2.connect(g2); g2.connect(out);
    o2.start(now);
    o2.stop(now + 2.1);
  }

  // 轻翻纸页 / 入景的一声气息（切换场景时，若有开音）
  function breath() {
    if (!on || !ac || !ready) return;
    const now = ac.currentTime + 0.01;
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(196, now);
    o.frequency.exponentialRampToValueAtTime(146.8, now + 0.8);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.035, now + 0.12);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.0);
    o.connect(g); g.connect(master);
    o.start(now);
    o.stop(now + 1.05);
  }

  function isOn() { return on; }

  return { toggle, enable, disable, chime, breath, isOn };
}
