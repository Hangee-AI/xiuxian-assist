/* 灵墟 · 统一音频设置与总线
 * ------------------------------------------------------------
 * 设置仍存在 lingxu.settings.v1，旧存档的 volume/sound/bgm 继续有效。
 * 新增 musicVolume / sfxVolume 分别控制音乐与音效；master 由 volume + sound 决定。
 * 各子系统只提供自己的基础音色，音量统一交给三条总线，避免每页各算一遍。
 */
import { SETTINGS_KEY } from './save-keys.js';

export const AUDIO_SETTINGS_EVENT = 'lingxu:audio-settings';
export const AUDIO_DEFAULTS = Object.freeze({
  sound: true,
  bgm: true,
  volume: 70,
  musicVolume: 100,
  sfxVolume: 100,
});
/* H-06：音效音量与静音独立存一个键，不碰 lingxu.save.v1，也不混进 settings。 */
export const AUDIO_PREFS_KEY = 'lingxu.audio.v1';
export const AUDIO_PREFS_DEFAULT = Object.freeze({ volume: 60, muted: false, mode: 'real' });
/* R-35 T1：mode = 'real'（24 类真音效，默认）| 'classic'（旧 WebAudio 合成）*/

export function readAudioPrefs() {
  let raw = {};
  try {
    const o = JSON.parse(localStorage.getItem(AUDIO_PREFS_KEY) || '{}');
    if (o && typeof o === 'object' && !Array.isArray(o)) raw = o;
  } catch { /* 坏偏好按默认处理 */ }
  return {
    volume: pct(raw.volume ?? AUDIO_PREFS_DEFAULT.volume, AUDIO_PREFS_DEFAULT.volume),
    muted: raw.muted === true,
    mode: raw.mode === 'classic' ? 'classic' : 'real',
  };
}

export function saveAudioPrefs(next = {}) {
  const cur = readAudioPrefs();
  const merged = {
    volume: pct(next.volume ?? cur.volume, cur.volume),
    muted: next.muted == null ? cur.muted : next.muted === true,
    mode: next.mode == null ? cur.mode : (next.mode === 'classic' ? 'classic' : 'real'),
  };
  try { localStorage.setItem(AUDIO_PREFS_KEY, JSON.stringify(merged)); } catch { /* 隐私模式仍让本次会话生效 */ }
  emitChange();
  return merged;
}

function pct(v, fallback) {
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(0, Math.min(100, n));
}

export function readAudioSettings() {
  let raw = {};
  try {
    const o = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}');
    if (o && typeof o === 'object') raw = o;
  } catch { /* 坏设置按默认处理 */ }
  return {
    ...raw,
    sound: raw.sound !== false,
    bgm: raw.bgm !== false,
    volume: pct(raw.volume ?? AUDIO_DEFAULTS.volume, AUDIO_DEFAULTS.volume),
    musicVolume: pct(raw.musicVolume ?? AUDIO_DEFAULTS.musicVolume, AUDIO_DEFAULTS.musicVolume),
    sfxVolume: pct(raw.sfxVolume ?? AUDIO_DEFAULTS.sfxVolume, AUDIO_DEFAULTS.sfxVolume),
  };
}

/** music/sfx 已经乘过 master；返回三者都是 0..1。
 *  H-06：音效通道走独立偏好 lingxu.audio.v1（默认 60）；静音时整条总线归零。 */
export function audioLevels(s = readAudioSettings(), p = readAudioPrefs()) {
  const master = p.muted ? 0 : (s.sound ? pct(s.volume, AUDIO_DEFAULTS.volume) / 100 : 0);
  return {
    master,
    music: s.bgm ? (master * pct(s.musicVolume, AUDIO_DEFAULTS.musicVolume)) / 100 : 0,
    sfx: (master * pct(p.volume, AUDIO_PREFS_DEFAULT.volume)) / 100,
  };
}

function emitChange() {
  if (typeof window === 'undefined' || !window.dispatchEvent) return;
  const evt = typeof CustomEvent === 'function'
    ? new CustomEvent(AUDIO_SETTINGS_EVENT)
    : new Event(AUDIO_SETTINGS_EVENT);
  window.dispatchEvent(evt);
}

export function saveAudioSettings(next) {
  const merged = { ...readAudioSettings(), ...next };
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(merged)); } catch { /* 隐私模式仍让本次会话生效 */ }
  emitChange();
  return merged;
}

export function subscribeAudioSettings(fn) {
  if (typeof window === 'undefined') return () => {};
  const onStorage = (ev) => {
    if (!ev || ev.key === SETTINGS_KEY || ev.key === AUDIO_PREFS_KEY || ev.key == null) fn();
  };
  window.addEventListener(AUDIO_SETTINGS_EVENT, fn);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(AUDIO_SETTINGS_EVENT, fn);
    window.removeEventListener('storage', onStorage);
  };
}

/** 每个 AudioContext 一套 master → music/sfx；设置变化自动同步增益。 */
export function createAudioBus(ctx) {
  const master = ctx.createGain();
  const music = ctx.createGain();
  const sfx = ctx.createGain();
  music.connect(master);
  sfx.connect(master);
  master.connect(ctx.destination);

  const apply = (smooth) => {
    const lv = audioLevels();
    const t = ctx.currentTime;
    const channel = (v) => (lv.master > 0 ? v / lv.master : 0);
    const set = (node, value) => {
      if (!smooth) node.gain.value = value;
      else node.gain.setTargetAtTime(value, t, 0.03);
    };
    set(master, lv.master);
    set(music, channel(lv.music));
    set(sfx, channel(lv.sfx));
  };
  apply(false);

  const bus = {
    ctx,
    master,
    music,
    sfx,
    sync: () => apply(true),
  };
  bus.unsubscribe = subscribeAudioSettings(bus.sync);
  return bus;
}
