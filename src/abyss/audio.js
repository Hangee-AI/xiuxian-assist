/* 程序化音效 + 双层配乐：首次点击后启动。
 * 声音只服务于手感：挥剑、命中、施法、受击、Boss 咆哮。
 * 音色约定：以正弦 / 三角为骨架，噪声一律先过滤波器；
 * 不用方波与锯齿，避免长时间游玩后高频发刺。
 */
import { audioLevels, createAudioBus, subscribeAudioSettings } from '../audio-bus.js';

const PHASES = new Set(['explore', 'combat', 'boss']);

export class GameAudio {
  constructor() {
    this.ctx = null;
    this.bus = null;
    this.master = null;
    this.sfxBus = null;
    this.noiseBuf = null;
    this.revBus = null;
    this.muted = false;
    this.music = null;        // 探索层：tiyuan-01
    this.music2 = null;       // 战斗层：battle
    this.phase = 'explore';   // explore | combat | boss
    this._musicStarted = false;
    this._musicTimer = null;
    this._musicK = 0;
    this._mix = { explore: 0, battle: 0 };
    this._target = { explore: 0, battle: 0 };
    this._intensity = 0;
    this._pulseTimer = null;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      this._syncMaster();
      this._startMusic();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      this.ctx = new AC();
      this.bus = createAudioBus(this.ctx);
      this.master = this.bus.master;
      this.sfxBus = this.bus.sfx;
      this._syncMaster();
      this._makeNoise();
      this._makeReverb();
      this._ambient();
      this._startMusic();
      this._combatPulse();
      subscribeAudioSettings(() => {
        this._syncMaster();
        this._tickMusic();
      });
    } catch {
      this.ctx = null;
      this.bus = null;
    }
  }

  _masterLevel() {
    return this.muted ? 0 : audioLevels().master;
  }

  _syncMaster() {
    if (!this.ctx || !this.master || !this.bus) return;
    this.bus.sync();
    const t = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(t);
    this.master.gain.setValueAtTime(this._masterLevel(), t);
  }

  _addTrack(key, src) {
    try {
      const a = new Audio(src);
      a.loop = true;
      a.preload = 'auto';
      a.volume = 0;
      a.muted = false;
      this[key] = a;
      const p = a.play();
      if (p && p.catch) p.catch(() => {});
    } catch {
      this[key] = null;
    }
  }

  _resumeTrack(a) {
    if (a && a.paused) {
      const p = a.play();
      if (p && p.catch) p.catch(() => {});
    }
  }

  /** 双层配乐：常驻探索底噪，接敌后战斗层淡入，Boss 再把战斗层推满。 */
  _startMusic() {
    if (this._musicStarted) {
      this._resumeTrack(this.music);
      this._resumeTrack(this.music2);
      return;
    }
    this._musicStarted = true;
    this._addTrack('music', 'assets/music/tiyuan-01.mp3');
    this._addTrack('music2', 'assets/music/battle.mp3');
    const t0 = performance.now();
    this._musicTimer = setInterval(() => {
      this._musicK = Math.min(1, (performance.now() - t0) / 4000);
      this._tickMusic();
    }, 120);
    this._tickMusic();
  }

  /** 目标音量只在这里算；实际音量以固定步长靠近目标，避免阶段切换时跳变。 */
  _tickMusic() {
    const vol = this.muted ? 0 : audioLevels().music;
    const active = vol > 0;
    const n = this._intensity;
    let explore = 0.045 + n * 0.012;
    let battle = 0;
    if (this.phase === 'combat') {
      explore = 0.035 + n * 0.012;
      battle = 0.05 + n * 0.04;
    } else if (this.phase === 'boss') {
      explore = 0.028;
      battle = 0.07 + n * 0.05;
    }
    this._target.explore = active ? explore * vol : 0;
    this._target.battle = active ? battle * vol : 0;
    for (const k of ['explore', 'battle']) {
      // 关声/静音立即断；阶段变化才走渐进，避免“已经点了静音还在响”。
      this._mix[k] = active ? this._mix[k] + (this._target[k] - this._mix[k]) * 0.18 : 0;
      if (Math.abs(this._target[k] - this._mix[k]) < 0.0001) this._mix[k] = this._target[k];
    }
    const fade = Math.max(0.2, this._musicK);
    const clamp = (v) => Math.max(0, Math.min(1, v));
    if (this.music) this.music.volume = clamp(this._mix.explore * fade);
    if (this.music2) this.music2.volume = clamp(this._mix.battle * fade);
  }

  setPhase(phase) {
    const next = PHASES.has(phase) ? phase : 'explore';
    if (next === this.phase) return;
    this.phase = next;
    this._tickMusic();
  }

  setMuted(v) {
    this.muted = !!v;
    this._syncMaster();
    this._tickMusic();
  }

  /**
   * 战斗强度 0~1：战斗层音量跟随抬升，同时叠一层心跳般的鼓点。
   * 平时是空的，进战才逐渐“有人在你耳边数拍子”。
   */
  setIntensity(v) {
    const n = Math.max(0, Math.min(1, Number(v) || 0));
    if (Math.abs(n - this._intensity) < 0.012) return;
    this._intensity = n;
    this._tickMusic();
  }

  _combatPulse() {
    const beat = () => {
      const n = this._intensity || 0;
      if (n > 0.05 && !this.muted && this.ctx) {
        this._tone(62, 0.16, 'sine', 0.04 + n * 0.04, 40, { atk: 0.008, send: 0.05 });
        this._noise(0.05, 0.014 + n * 0.018, 900, 380, 1.1, 'bandpass', { send: 0.03 });
        if (n > 0.62) {
          setTimeout(() => {
            if (!this.muted && (this._intensity || 0) > 0.55) {
              this._tone(92, 0.08, 'triangle', 0.016 + n * 0.014, 66, { atk: 0.008, send: 0.04 });
            }
          }, 118);
        }
      }
      this._pulseTimer = setTimeout(beat, 620 - (this._intensity || 0) * 250);
    };
    beat();
  }

  _makeNoise() {
    const ctx = this.ctx;
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.noiseBuf = buf;
  }

  /** 短混响：给金属与钟声一点空间，不抢主体 */
  _makeReverb() {
    const ctx = this.ctx;
    const len = Math.floor(ctx.sampleRate * 1.3);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        const k = i / len;
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - k, 2.8);
      }
    }
    const conv = ctx.createConvolver();
    conv.buffer = buf;
    const g = ctx.createGain();
    g.gain.value = 0.34;
    this.revBus = ctx.createGain();
    this.revBus.gain.value = 1;
    this.revBus.connect(conv);
    conv.connect(g);
    g.connect(this.sfxBus);
  }

  _ambient() {
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const g = ctx.createGain();
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(0.055, t + 4);
    g.connect(this.sfxBus);

    const LP = ctx.createBiquadFilter();
    LP.type = 'lowpass';
    LP.frequency.value = 220;
    LP.connect(g);

    for (const [f, type, v] of [[55, 'sine', 0.55], [82.5, 'sine', 0.3], [110, 'triangle', 0.12]]) {
      const o = ctx.createOscillator();
      o.type = type;
      o.frequency.value = f;
      const og = ctx.createGain();
      og.gain.value = v;
      o.connect(og);
      og.connect(LP);
      o.start(t);
    }

    // 风声
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    src.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 420;
    bp.Q.value = 0.7;
    const ng = ctx.createGain();
    ng.gain.value = 0.18;
    src.connect(bp);
    bp.connect(ng);
    ng.connect(g);
    src.start(t);

    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const lg = ctx.createGain();
    lg.gain.value = 0.09;
    lfo.connect(lg);
    lg.connect(ng.gain);
    lfo.start(t);
  }

  _out(g, opt) {
    let dest = this.sfxBus;
    if (opt && opt.pan) {
      const p = this.ctx.createStereoPanner();
      p.pan.value = Math.max(-1, Math.min(1, opt.pan));
      p.connect(this.sfxBus);
      dest = p;
    }
    g.connect(dest);
    if (opt && opt.send && this.revBus) {
      const s = this.ctx.createGain();
      s.gain.value = opt.send;
      g.connect(s);
      s.connect(this.revBus);
    }
  }

  _tone(freq, dur, type = 'sine', vol = 0.2, slideTo = null, opt = {}) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(Math.max(20, freq), t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    const a = Math.min(dur * 0.5, opt.atk == null ? 0.004 : opt.atk);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    this._out(g, opt);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  _noise(dur, vol = 0.2, f0 = 1200, f1 = 300, q = 0.9, type = 'bandpass', opt = {}) {
    if (!this.ctx || !this.noiseBuf) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    src.playbackRate.value = opt.rate || 1;
    const f = this.ctx.createBiquadFilter();
    f.type = type;
    f.frequency.setValueAtTime(Math.max(40, f0), t);
    f.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur);
    f.Q.value = q;
    const g = this.ctx.createGain();
    const a = Math.min(dur * 0.5, opt.atk == null ? 0.003 : opt.atk);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f);
    f.connect(g);
    this._out(g, opt);
    src.start(t);
    src.stop(t + dur + 0.05);
  }

  /* ---------------- 挥砍 ---------------- */
  slash() {
    const j = 0.95 + Math.random() * 0.1;
    this._noise(0.13, 0.075, 2400 * j, 650 * j, 0.7, 'bandpass', { send: 0.06 });
    this._noise(0.09, 0.028, 3000 * j, 1400 * j, 1.15, 'bandpass', { send: 0.1 });
    this._tone(330 * j, 0.09, 'sine', 0.028, 190, { atk: 0.004, send: 0.08 });
  }

  heavy() {
    const j = 0.95 + Math.random() * 0.1;
    this._noise(0.3, 0.12, 1500 * j, 150, 0.6, 'lowpass', { send: 0.05 });
    this._noise(0.16, 0.045, 900 * j, 260, 0.5, 'bandpass', { send: 0.03 });
    this._tone(110 * j, 0.28, 'sine', 0.07, 46, { atk: 0.005, send: 0.06 });
    this._tone(64 * j, 0.3, 'sine', 0.042, 30, { atk: 0.008, send: 0.03 });
  }

  /* ---------------- 命中 ---------------- */
  hit(crit = false) {
    const j = 0.96 + Math.random() * 0.08;
    this._noise(0.032, 0.085, 2600 * j, 1100 * j, 0.8, 'bandpass', { send: 0.05 });
    this._tone(1750 * j, 0.014, 'sine', 0.012, 1050, { atk: 0.001, send: 0.02 });
    this._tone(280 * j, 0.05, 'triangle', 0.03, 150, { atk: 0.002, send: 0.03 });
    this._tone(140 * j, 0.11, 'sine', crit ? 0.092 : 0.072, 72, { atk: 0.003, send: 0.04 });
    this._tone(70 * j, 0.14, 'sine', crit ? 0.052 : 0.04, 40, { atk: 0.004, send: 0.02 });
    this._noise(0.07, 0.04, 900 * j, 260 * j, 1.0, 'bandpass', { send: 0.05 });
    const ring = crit ? 980 : 780;
    this._tone(ring, 0.12, 'sine', crit ? 0.014 : 0.01, ring * 0.9, { atk: 0.008, send: 0.18 });
  }

  /** 重击/破招：在普通命中上再垫一层低频，手感从“响”变成“砸进去” */
  hitHeavy() {
    const j = 0.96 + Math.random() * 0.08;
    this._noise(0.05, 0.085, 1900 * j, 850 * j, 0.8, 'bandpass', { send: 0.05 });
    this._tone(300 * j, 0.07, 'triangle', 0.038, 130, { atk: 0.002, send: 0.04 });
    this._tone(95 * j, 0.22, 'sine', 0.1, 45, { atk: 0.004, send: 0.05 });
    this._tone(62 * j, 0.26, 'sine', 0.06, 32, { atk: 0.006, send: 0.03 });
    this._noise(0.2, 0.05, 620 * j, 120, 0.7, 'lowpass', { send: 0.04 });
    this._tone(880 * j, 0.14, 'sine', 0.009, 760, { atk: 0.008, send: 0.2 });
  }

  dodge() {
    this._noise(0.24, 0.07, 480, 1900, 1.0, 'bandpass', { send: 0.08 });
    this._tone(190, 0.16, 'sine', 0.028, 420, { atk: 0.02, send: 0.06 });
  }

  /* ---------------- 格挡 / 弹反 ---------------- */
  guardStart() {
    this._noise(0.12, 0.028, 900, 380, 1.1, 'bandpass', { send: 0.04 });
    this._tone(520, 0.12, 'triangle', 0.017, 700, { atk: 0.01, send: 0.08 });
  }

  /** 普通格挡：金石相击，短、亮、不拖尾 */
  guardBlock() {
    this._tone(1180, 0.18, 'sine', 0.055, 820, { atk: 0.002, send: 0.16 });
    this._tone(1760, 0.14, 'sine', 0.024, 1320, { atk: 0.002, send: 0.16 });
    this._noise(0.12, 0.045, 2800, 1000, 1.3, 'bandpass', { send: 0.08 });
    this._tone(120, 0.1, 'sine', 0.028, 62, { atk: 0.003, send: 0.02 });
  }

  /** 完美弹反：比格挡更高更亮，尾音带一点金属拉长 */
  parry() {
    this._tone(1480, 0.36, 'sine', 0.065, 860, { atk: 0.002, send: 0.26 });
    this._tone(2220, 0.26, 'sine', 0.03, 1350, { atk: 0.002, send: 0.24 });
    this._noise(0.24, 0.05, 3000, 1300, 1.1, 'bandpass', { send: 0.14 });
    this._tone(80, 0.3, 'sine', 0.065, 40, { atk: 0.005, send: 0.04 });
  }

  guardBreak() {
    this._tone(230, 0.32, 'triangle', 0.048, 90, { atk: 0.003, send: 0.1 });
    this._noise(0.3, 0.085, 1200, 190, 0.8, 'bandpass', { send: 0.06 });
    this._tone(92, 0.4, 'sine', 0.046, 42, { atk: 0.006, send: 0.04 });
  }

  // 脚步：很短的布鞋摩擦声，音量压得很低，只负责把步频“钉”在地上
  step() {
    this._noise(0.05, 0.035, 480, 180, 0.8, 'lowpass', { send: 0.02 });
  }

  cast(level = 1) {
    const base = level >= 3 ? 180 : level === 2 ? 280 : 380;
    this._tone(base, 0.42, 'sine', 0.05, base * 1.8, { atk: 0.03, send: 0.14 });
    this._tone(base * 1.5, 0.46, 'triangle', 0.021, base * 2.2, { atk: 0.04, send: 0.12 });
    this._noise(0.32, 0.028, 800, 2400, 0.9, 'bandpass', { atk: 0.05, send: 0.1 });
  }

  /** 灵砂入袋：敲钟式多泛音，必须能盖过战斗声 */
  shard(tier = 1) {
    if (!this.ctx) return;
    const base = (tier > 1 ? 1040 : 880) + Math.random() * 70;
    this._tone(base, 0.5, 'sine', 0.044, base * 0.995, { atk: 0.004, send: 0.22 });
    this._tone(base * 2.01, 0.4, 'sine', 0.019, base * 2, { atk: 0.004, send: 0.2 });
    this._tone(base * 3.03, 0.26, 'triangle', 0.009, base * 3, { atk: 0.004, send: 0.16 });
    this._tone(base * 0.5, 0.56, 'sine', 0.017, base * 0.5, { atk: 0.008, send: 0.1 });
    this._noise(0.14, 0.014, 3000, 1500, 1.2, 'bandpass', { send: 0.06 });
  }

  hurt() {
    this._tone(135, 0.2, 'sine', 0.058, 62, { atk: 0.004, send: 0.04 });
    this._tone(190, 0.12, 'triangle', 0.026, 95, { atk: 0.004, send: 0.04 });
    this._noise(0.11, 0.058, 850, 220, 0.7, 'lowpass', { send: 0.03 });
  }

  /** 残血心跳：两下低频闷响，越虚越重 */
  heartbeat(intensity = 1) {
    this._tone(54, 0.16, 'sine', 0.09 * intensity, 34, { atk: 0.006, send: 0.03 });
    this._tone(46, 0.2, 'sine', 0.05 * intensity, 30, { atk: 0.008, send: 0.02 });
    setTimeout(() => this._tone(50, 0.12, 'sine', 0.05 * intensity, 32, { atk: 0.006, send: 0.02 }), 175);
  }

  death() {
    this._tone(160, 1.3, 'sine', 0.08, 38, { atk: 0.01, send: 0.16 });
    this._noise(1.0, 0.07, 800, 70, 0.6, 'lowpass', { send: 0.08 });
  }

  kill(boss = false) {
    this._tone(boss ? 88 : 238, boss ? 2 : 0.42, 'sine', boss ? 0.1 : 0.05, boss ? 26 : 78, {
      atk: boss ? 0.02 : 0.004,
      send: boss ? 0.2 : 0.08,
    });
    this._noise(boss ? 1.6 : 0.26, boss ? 0.09 : 0.035, 1300, 90, 0.6, 'lowpass', { send: 0.05 });
  }

  enemySlash() {
    this._noise(0.1, 0.06, 1400, 480, 1.0, 'bandpass', { send: 0.04 });
  }

  /** 敌人起手：短促的上扬气声，提示“这一下要来了” */
  enemyWarn() {
    this._tone(700, 0.09, 'triangle', 0.024, 480, { atk: 0.006, send: 0.04 });
    this._noise(0.09, 0.03, 2200, 900, 1.15, 'bandpass', { send: 0.03 });
  }

  spawn() {
    this._tone(320, 0.32, 'triangle', 0.022, 500, { atk: 0.02, send: 0.12 });
  }

  bossRoar() {
    if (!this.ctx) return;
    this._tone(62, 1.5, 'sine', 0.11, 30, { atk: 0.03, send: 0.16 });
    this._tone(96, 1.2, 'triangle', 0.038, 45, { atk: 0.04, send: 0.12 });
    this._tone(44, 1.3, 'sine', 0.04, 27, { atk: 0.04, send: 0.08 });
    this._noise(1.3, 0.12, 500, 60, 0.5, 'lowpass', { atk: 0.03, send: 0.1 });
  }

  bossCast() {
    this._tone(150, 0.55, 'sine', 0.055, 68, { atk: 0.02, send: 0.12 });
    this._noise(0.48, 0.06, 850, 170, 0.7, 'bandpass', { atk: 0.01, send: 0.06 });
  }

  bossSlam() {
    const j = 0.97 + Math.random() * 0.06;
    this._tone(58 * j, 0.68, 'sine', 0.12, 26, { atk: 0.004, send: 0.12 });
    this._tone(92 * j, 0.4, 'triangle', 0.04, 40, { atk: 0.005, send: 0.08 });
    this._noise(0.5, 0.12, 700, 50, 0.5, 'lowpass', { send: 0.08 });
  }

  deny() {
    this._tone(175, 0.12, 'sine', 0.022, 128, { atk: 0.004, send: 0.03 });
    this._tone(120, 0.14, 'triangle', 0.016, 98, { atk: 0.004, send: 0.02 });
  }

  ui() {
    this._tone(740, 0.07, 'sine', 0.022, 920, { atk: 0.004, send: 0.05 });
  }

  wave() {
    this._tone(320, 0.5, 'sine', 0.03, 620, { atk: 0.02, send: 0.14 });
    this._tone(480, 0.6, 'sine', 0.021, 940, { atk: 0.03, send: 0.12 });
  }

  victory() {
    [261, 329, 392, 523].forEach((f, i) => {
      setTimeout(() => this._tone(f, 0.9, 'sine', 0.05, f * 1.01, { atk: 0.01, send: 0.2 }), i * 160);
    });
  }

  defeat() {
    this._tone(196, 1.5, 'sine', 0.055, 94, { atk: 0.02, send: 0.14 });
    this._tone(147, 1.7, 'triangle', 0.026, 72, { atk: 0.03, send: 0.1 });
  }
}