/* 灵墟 · 设置与无障碍（K-28）
 * W7-D5 标注段：仅新增 flash 字段（破境演出闪白开关，沿用同一 SETTINGS_KEY，不改 key）。
 * ------------------------------------------------------------------
 * 标题页、山门全景页、2D 主体共用同一份设置，存在 lingxu.settings.v1。
 * 本模块只做三件事：
 *   1. 读 / 写设置（写仍走 audio-bus，旧键与新键一起保留）；
 *   2. 把字号、高对比度、减少动效真正落到 <html> 上；
 *   3. 键位表与数字选卡键的读写、冲突判断。
 *
 * 兼容：K-11 存的 textScale='small'/'normal' 统一折算成 'standard'；
 *       老键位表里缺 interact / digits 时按默认补，不会把人锁在面板里
 *       （Esc 始终能收面板）。
 */
import { SETTINGS_KEY } from './save-keys.js';
import { AUDIO_DEFAULTS, saveAudioSettings } from './audio-bus.js';

export const DEFAULT_SETTINGS = Object.freeze({
  ...AUDIO_DEFAULTS,
  skipIntro: false,
  noNarration: false,
  voiceNarration: true,
  bgmPick: 'random',
  difficulty: 'normal',
  quality: 'auto',
  textScale: 'standard',
  reduceMotion: false,
  flash: true, // W7-D5：破境演出闪白开关（默认开；关掉后不闪白）
  highContrast: false,
  keymap: {},
  digits: null,
});

export const QUALITY_NAMES = Object.freeze({ auto: '自动', high: '高', medium: '中', low: '低' });

/* 字号三档：标准 / 大 / 特大。基准正文 17px（选项 16px），
 * 特大 1.32 在 390 宽仍靠换行兜住，不出横向滚动。 */
export const TEXT_SCALES = Object.freeze([
  { id: 'standard', name: '标准', k: 1 },
  { id: 'large', name: '大', k: 1.15 },
  { id: 'xlarge', name: '特大', k: 1.32 },
]);
const SCALE_IDS = new Set(TEXT_SCALES.map((s) => s.id));

/** 老档 small/normal 折算为 standard；未知值也退回 standard。 */
export function normalizeTextScale(v) {
  if (v === 'small' || v === 'normal') return 'standard';
  return SCALE_IDS.has(v) ? v : 'standard';
}
export function textScaleK(v) {
  const id = normalizeTextScale(v);
  const hit = TEXT_SCALES.find((s) => s.id === id);
  return hit ? hit.k : 1;
}
export function textScaleName(v) {
  const id = normalizeTextScale(v);
  const hit = TEXT_SCALES.find((s) => s.id === id);
  return hit ? hit.name : '标准';
}

/* 可重绑的主要操作。默认键沿用原习惯，code 用 KeyboardEvent.code。
 * 交互 / 推进默认空格：事件卡「继续」、落章后翻页都认它。 */
export const KEY_ACTIONS = Object.freeze([
  { id: 'confirm', name: '确认 / 继续', def: 'Enter' },
  { id: 'cancel', name: '返回 / 取消', def: 'Escape' },
  { id: 'interact', name: '交互 / 推进', def: 'Space' },
  { id: 'map', name: '舆图', def: 'KeyM' },
  { id: 'bio', name: '人物', def: 'KeyC' },
  { id: 'bag', name: '背包', def: 'KeyB' },
  { id: 'break', name: '破境', def: 'KeyK' },
]);
export const KEY_DEFAULTS = Object.freeze(Object.fromEntries(KEY_ACTIONS.map((a) => [a.id, a.def])));

/* 这些键被系统/玩法占着（N 静修、方向键、Tab、空格仍给交互、Esc 永远兜底），
 * 不参与重绑；数字 1–9 不在这里，它们是单独一组可重绑的「数字选卡键」。 */
export const KEY_RESERVED = Object.freeze(new Set([
  'Escape', 'KeyN', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab', 'Space',
]));

export const DIGIT_COUNT = 9;
export const DEFAULT_DIGITS = Object.freeze(
  Array.from({ length: DIGIT_COUNT }, (_, i) => `Digit${i + 1}`),
);

export const KEY_NAMES = Object.freeze({
  Enter: 'Enter', NumpadEnter: '小键盘 Enter', Escape: 'Esc', Space: '空格', Tab: 'Tab',
  KeyM: 'M', KeyC: 'C', KeyB: 'B', KeyK: 'K', KeyJ: 'J', KeyQ: 'Q', KeyE: 'E', KeyR: 'R',
  KeyF: 'F', KeyG: 'G', KeyH: 'H', KeyL: 'L', KeyP: 'P', KeyT: 'T', KeyU: 'U', KeyV: 'V',
  KeyW: 'W', KeyX: 'X', KeyY: 'Y', KeyZ: 'Z', KeyA: 'A', KeyD: 'D', KeyI: 'I', KeyO: 'O',
  KeyS: 'S',
  Digit1: '1', Digit2: '2', Digit3: '3', Digit4: '4', Digit5: '5',
  Digit6: '6', Digit7: '7', Digit8: '8', Digit9: '9',
  Numpad1: '小键盘 1', Numpad2: '小键盘 2', Numpad3: '小键盘 3',
  Numpad4: '小键盘 4', Numpad5: '小键盘 5', Numpad6: '小键盘 6',
  Numpad7: '小键盘 7', Numpad8: '小键盘 8', Numpad9: '小键盘 9',
  F1: 'F1', F2: 'F2', F3: 'F3', F4: 'F4', F5: 'F5', F6: 'F6', F7: 'F7', F8: 'F8', F9: 'F9',
  F10: 'F10', F11: 'F11', F12: 'F12',
});
export const keyName = (code) => KEY_NAMES[code] || String(code || '').replace(/^(Key|Digit|Numpad)/, '');

/* ------------------------------- 读 / 写 ------------------------------- */

export function readSettings() {
  let raw = {};
  try {
    const o = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}');
    if (o && typeof o === 'object' && !Array.isArray(o)) raw = o;
  } catch { /* 坏设置按默认处理 */ }
  const st = Object.assign({}, DEFAULT_SETTINGS, raw);
  st.textScale = normalizeTextScale(st.textScale);
  st.reduceMotion = !!st.reduceMotion;
  st.flash = st.flash !== false;
  st.highContrast = !!st.highContrast;
  if (!st.keymap || typeof st.keymap !== 'object' || Array.isArray(st.keymap)) st.keymap = {};
  if (st.digits != null && !Array.isArray(st.digits)) st.digits = null;
  return st;
}

/** 写设置：保留 audio-bus 的合并语义，未知字段不会被吃掉。 */
export function writeSettings(o) {
  return saveAudioSettings(o);
}

/* ------------------------------- 键位 ------------------------------- */

/** 有效键位：默认值 + 存档里改过的；非法值（被系统占用、与数字键冲突）退回默认。 */
export function readKeymap(settings = null) {
  const st = settings || readSettings();
  const saved = st.keymap;
  const out = Object.assign({}, KEY_DEFAULTS);
  if (!saved || typeof saved !== 'object') return out;
  const used = new Set(Object.values(out));
  for (const a of KEY_ACTIONS) {
    const v = saved[a.id];
    if (typeof v !== 'string' || !v) continue;
    if (KEY_RESERVED.has(v)) continue;
    if (DEFAULT_DIGITS.includes(v)) continue; // 数字留给选卡
    if (used.has(v) && v !== out[a.id]) continue; // 与已生效键冲突
    used.add(v);
    out[a.id] = v;
  }
  return out;
}

/** 自定义数字键；null 表示默认（主键盘 1–9 与小键盘 1–9 都认，靠 e.key 判）。 */
export function readDigitKeys(settings = null) {
  const st = settings || readSettings();
  if (!Array.isArray(st.digits)) return null;
  const map = readKeymap(st);
  const actionCodes = new Set(Object.values(map));
  const out = DEFAULT_DIGITS.slice();
  for (let i = 0; i < DIGIT_COUNT; i += 1) {
    const v = st.digits[i];
    if (typeof v !== 'string' || !v) continue;
    if (KEY_RESERVED.has(v) || actionCodes.has(v)) continue;
    if (out.some((x, j) => j !== i && x === v)) continue;
    out[i] = v;
  }
  return out;
}

/** 冲突检查：返回 null 表示可用。 */
export function findKeyConflict(code, opts = {}) {
  if (!code) return { type: 'reserved', code };
  if (KEY_RESERVED.has(code)) return { type: 'reserved', code };
  const st = opts.settings || readSettings();
  const map = readKeymap(st);
  for (const a of KEY_ACTIONS) {
    if (a.id === opts.ignoreAction) continue;
    if (map[a.id] === code) return { type: 'action', code, action: a };
  }
  const digits = readDigitKeys(st) || DEFAULT_DIGITS;
  for (let i = 0; i < DIGIT_COUNT; i += 1) {
    if (i === opts.ignoreDigit) continue;
    if (digits[i] === code) return { type: 'digit', code, index: i };
  }
  // 默认数字键还认小键盘，避免把「小键盘 1」抢去当别的操作
  if (!Array.isArray(st.digits) && !opts.ignoreDigit) {
    const m = /^Numpad([1-9])$/.exec(code);
    if (m) return { type: 'digit', code, index: Number(m[1]) - 1 };
  }
  return null;
}

/** 操作键：返回动作 id；Esc 永远是取消（无障碍兜底，重绑了也留着）。 */
export function keyActionOf(e, settings = null) {
  if (!e || e.repeat || e.altKey || e.ctrlKey || e.metaKey) return null;
  const map = readKeymap(settings);
  for (const a of KEY_ACTIONS) if (map[a.id] === e.code) return a.id;
  if (e.key === 'Escape') return 'cancel';
  return null;
}

/** 数字选卡：返回 0–8；不是选卡键返回 -1。 */
export function digitIndexOf(e, settings = null) {
  if (!e || e.repeat || e.altKey || e.ctrlKey || e.metaKey) return -1;
  const tag = (e.target && e.target.tagName) || '';
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag)) return -1;
  const custom = readDigitKeys(settings);
  if (custom) return custom.indexOf(e.code);
  const n = Number(e.key);
  return Number.isInteger(n) && n >= 1 && n <= 9 ? n - 1 : -1;
}

/* ------------------------------- 应用 ------------------------------- */

function rootEl() {
  return typeof document !== 'undefined' ? document.documentElement : null;
}

/* 字号：同时写 data-fs（CSS 兜底）与 --fs-k / --panel-fs（实际缩放）。 */
export function applyTextScale(v) {
  const root = rootEl();
  if (!root) return;
  const id = normalizeTextScale(v);
  const k = textScaleK(id);
  root.dataset.fs = id;
  root.style.setProperty('--fs-k', String(k));
  root.style.setProperty('--panel-fs', String(k));
}

/* 减少动效：html[data-motion]，与系统 prefers-reduced-motion 同一套 CSS 效果。 */
export function applyReduceMotion(on) {
  const root = rootEl();
  if (!root) return;
  if (on) root.dataset.motion = 'reduce';
  else delete root.dataset.motion;
}
export function motionReduced() {
  const root = rootEl();
  if (root && root.dataset.motion === 'reduce') return true;
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;
}

/* 高对比度：html[data-contrast="high"]，只换颜色/描边，不动布局。 */
export function applyContrast(on) {
  const root = rootEl();
  if (!root) return;
  if (on) root.dataset.contrast = 'high';
  else delete root.dataset.contrast;
}

/* 画质档位（沿用 K-11）：低档关掉大部分界面动效。 */
export function applyQuality(v) {
  const root = rootEl();
  if (!root) return;
  if (QUALITY_NAMES[v]) root.dataset.quality = v;
  else delete root.dataset.quality;
  const body = typeof document !== 'undefined' ? document.body : null;
  if (body) {
    body.classList.toggle('q-low', v === 'low');
    body.classList.toggle('q-mid', v === 'medium');
  }
}

/** 一次把无障碍相关设置落到页面。 */
export function applyAccessibility(st = readSettings()) {
  applyTextScale(st.textScale);
  applyReduceMotion(st.reduceMotion);
  applyContrast(st.highContrast);
  applyQuality(st.quality);
}
