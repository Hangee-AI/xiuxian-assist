/* W7-B5 · 加载页与场景过场（共享层）
 * ------------------------------------------------------------------
 * 本文件只做两件事：
 *   1. transitionTo()：离页/换景时的「到站」过场——目的地主视觉 + 墨迹展开 +
 *      地名题字；不是整屏盖黑再淡出。正常 0.76s、轻量 0.32s、减少动效 0ms，
 *      任意点击/按键可立即跳过；不写路由、不碰存档 key。
 *   2. createLoader()：加载页的真实进度账本。进度只由实际完成的资源/构建阶段
 *      推进（register/start/complete），没有任何 setInterval 假读条；
 *      window.__lxLoading 暴露可复核的 done/total/tasks/real 状态。
 *
 * 轻量版判定：设置 quality=low / reduceMotion / ?lite=1 / Save-Data / 2G-3G。
 * 轻量版不拉目的地主视觉、不跑模糊与大幅动画，只留短墨迹 + 题字。
 * ------------------------------------------------------------------ */
export const W7B5_VERSION = 'w7-b5.1';

export const W7B5_DESTINATIONS = Object.freeze({
  title: {
    key: 'title', art: 'title', accent: '#e8c98a', ink: '#10202a',
    kicker: '灵墟 · 山门', title: '山门云阶', sub: '石阶自云里下来，人自石阶上进去。',
    tip: '沿石阶往上，宗门在云海尽头。',
  },
  scenes: {
    key: 'scenes', art: 'title', accent: '#e8c98a', ink: '#10202a',
    kicker: '灵墟 · 仙途', title: '山门云阶', sub: '第一笔落在这里，往后各凭灵根。',
    tip: '先看画，再落第一笔。',
  },
  yujian: {
    key: 'yujian', art: 'yujian', accent: '#f0d79a', ink: '#0b1a24',
    kicker: '云游 · 御剑', title: '御剑穿云', sub: '山海在脚下，巨构在云中。',
    tip: '风从剑脊两侧过，别急着落。',
  },
  backhill: {
    key: 'backhill', art: 'backhill', accent: '#f0d79a', ink: '#0d1a18',
    kicker: '后山秘境', title: '三界门 · 心渊塔', sub: '三道门径并立，风从门里各走各的。',
    tip: '走近石坊，推门即入。',
  },
});

const ART_BASE = './assets/art/w7/';

export function artSet(kind) {
  const k = kind === 'yujian' || kind === 'backhill' ? kind : 'title';
  return {
    jpg16: `${ART_BASE}keyart-${k}-16x9.jpg`,
    webp16: `${ART_BASE}keyart-${k}-16x9.webp`,
    jpg9: `${ART_BASE}keyart-${k}-9x16.jpg`,
    webp9: `${ART_BASE}keyart-${k}-9x16.webp`,
  };
}

function readStoredSettings() {
  try {
    const o = JSON.parse(localStorage.getItem('lingxu.settings.v1') || '{}');
    return o && typeof o === 'object' ? o : {};
  } catch { return {}; }
}

/* 轻量/减少动效判定。返回 { lite, reduced, reason }；不改任何设置。 */
export function detectMode(extra) {
  const st = readStoredSettings();
  const root = typeof document !== 'undefined' ? document.documentElement : null;
  let qs = null;
  try { qs = new URLSearchParams(location.search); } catch { /* ignore */ }
  const forcedLite = !!(qs && (qs.get('lite') === '1' || qs.get('lowq') === '1' || qs.get('q') === 'low'));
  const forcedFull = !!(qs && qs.get('full') === '1');
  const reduced = !!(extra && extra.reduced) || !!st.reduceMotion || !!(root && root.dataset.motion === 'reduce')
    || (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches);
  let netLite = false;
  let netReason = '';
  try {
    const c = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (c) {
      if (c.saveData) { netLite = true; netReason = 'save-data'; }
      else if (/^(slow-2g|2g|3g)$/.test(String(c.effectiveType || ''))) {
        netLite = true; netReason = `net-${c.effectiveType}`;
      }
    }
  } catch { /* ignore */ }
  const qualityLow = String(st.quality || '').toLowerCase() === 'low';
  const lite = !forcedFull && (forcedLite || qualityLow || netLite || !!(extra && extra.lite));
  const reason = forcedLite ? 'forced-lite' : qualityLow ? 'quality-low' : netReason || (lite ? 'lite' : '');
  return { lite, reduced, reason };
}

let styleInjected = false;
export function ensureTransitionStyle() {
  if (styleInjected || typeof document === 'undefined') return;
  if (document.getElementById('lx-w7b5-style')) { styleInjected = true; return; }
  const css = `
  .lx-tr { position: fixed; inset: 0; z-index: 9990; overflow: hidden; background: transparent;
    font-family: "Lingxu Serif", "Songti SC", "STSong", "Noto Serif SC", "SimSun", serif;
    color: #f2e6c9; cursor: pointer; -webkit-tap-highlight-color: transparent;
    --x: 50%; --y: 50%; }
  .lx-tr[hidden] { display: none; }
  .lx-tr-art { position: absolute; inset: -2%; background-size: cover; background-position: center;
    clip-path: circle(0% at var(--x) var(--y));
    animation: lxTrInk 760ms cubic-bezier(.22,.72,.2,1) forwards;
    will-change: clip-path, transform, opacity; }
  .lx-tr-art picture, .lx-tr-art img { display: block; width: 100%; height: 100%; object-fit: cover; }
  .lx-tr-art img { transform: scale(1.06); animation: lxTrPush 1100ms cubic-bezier(.2,.7,.2,1) forwards; }
  .lx-tr.lite { background: radial-gradient(ellipse at 50% 44%, #10202a, #04060a 72%); }
  .lx-tr.lite .lx-tr-art { clip-path: none; opacity: 0; animation: lxTrLiteIn 140ms ease forwards; }
  .lx-tr.lite .lx-tr-art img { animation: none; }
  .lx-tr-wash { position: absolute; inset: 0; pointer-events: none; mix-blend-mode: screen; opacity: 0;
    background:
      radial-gradient(38% 34% at 18% 78%, color-mix(in srgb, var(--lx-accent, #e8c98a) 22%, transparent), transparent 72%),
      radial-gradient(46% 38% at 82% 22%, rgba(120, 196, 190, .18), transparent 74%),
      radial-gradient(58% 46% at 50% 108%, rgba(6, 10, 14, .72), transparent 78%);
    animation: lxTrWash 760ms ease forwards; }
  .lx-tr-shade { position: absolute; inset: 0; pointer-events: none; opacity: 0;
    animation: lxTrShade 760ms ease forwards;
    background:
      radial-gradient(ellipse at 50% 46%, rgba(4,7,11,.08) 0%, rgba(4,7,11,.44) 68%, rgba(3,5,9,.84) 100%),
      linear-gradient(180deg, rgba(3,6,10,.46), transparent 28%, transparent 62%, rgba(3,5,9,.62)); }
  .lx-tr-card { position: absolute; left: clamp(22px, 7vw, 92px); bottom: clamp(44px, 15vh, 150px);
    max-width: min(560px, 82vw); z-index: 2; pointer-events: none;
    animation: lxTrCard 520ms cubic-bezier(.2,.7,.2,1) 120ms both; }
  .lx-tr-kicker { font-size: 11px; letter-spacing: .42em; text-indent: .42em; color: rgba(232,201,138,.82);
    text-shadow: 0 2px 14px rgba(0,0,0,.85); }
  .lx-tr-title { margin-top: 12px; font-size: clamp(34px, 5.4vw, 68px); font-weight: 400;
    letter-spacing: .22em; text-indent: .22em; color: #fbf1d8;
    text-shadow: 0 4px 28px rgba(0,0,0,.8), 0 0 42px rgba(232,201,138,.18); }
  .lx-tr-ink { margin: 16px 0 12px; width: min(220px, 48vw); height: 2px;
    background: linear-gradient(90deg, rgba(232,201,138,.9), rgba(232,201,138,.15) 72%, transparent);
    transform-origin: left center; animation: lxTrInkLine 560ms cubic-bezier(.2,.7,.2,1) 180ms both; }
  .lx-tr-sub { font-family: "PingFang SC", "Microsoft YaHei", "Hiragino Sans GB", sans-serif;
    font-size: 13px; line-height: 1.9; letter-spacing: .14em; color: rgba(238,228,206,.82);
    text-shadow: 0 2px 12px rgba(0,0,0,.9); }
  .lx-tr-hint { margin-top: 16px; font-family: "PingFang SC", "Microsoft YaHei", sans-serif;
    font-size: 10.5px; letter-spacing: .24em; color: rgba(232,201,138,.46); }
  .lx-tr.still .lx-tr-art { clip-path: none !important; animation: none !important; }
  .lx-tr.still .lx-tr-art img { animation: none !important; transform: none !important; }
  .lx-tr.still .lx-tr-wash, .lx-tr.still .lx-tr-shade, .lx-tr.still .lx-tr-card, .lx-tr.still .lx-tr-ink { animation: none !important; }
  .lx-tr.still .lx-tr-wash { opacity: .55; }
  .lx-tr.still .lx-tr-shade { opacity: 1; }
  .lx-tr.still .lx-tr-card { opacity: 1; transform: none; }
  .lx-tr.lite .lx-tr-card { bottom: 50%; transform: translateY(50%); animation: lxTrCardLite 260ms ease both; }
  .lx-tr.lite .lx-tr-title { font-size: clamp(30px, 6vw, 44px); }
  .lx-tr.lite .lx-tr-wash { animation: none; opacity: .5; }
  .lx-tr.lite .lx-tr-ink { animation: none; }
  @keyframes lxTrInk {
    0% { clip-path: circle(0% at var(--x) var(--y)); opacity: .95; }
    55% { clip-path: circle(86% at var(--x) var(--y)); opacity: 1; }
    100% { clip-path: circle(155% at var(--x) var(--y)); opacity: 1; }
  }
  @keyframes lxTrLiteIn { from { opacity: 0; } to { opacity: 1; } }
  @keyframes lxTrShade { from { opacity: 0; } 50% { opacity: .85; } to { opacity: 1; } }
  @keyframes lxTrPush { from { transform: scale(1.08); } to { transform: scale(1.015); } }
  @keyframes lxTrWash { from { opacity: 0; } 40% { opacity: .95; } to { opacity: .55; } }
  @keyframes lxTrCard { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
  @keyframes lxTrCardLite { from { opacity: 0; transform: translateY(calc(50% + 10px)); } to { opacity: 1; transform: translateY(50%); } }
  @media (max-width: 700px) {
    .lx-tr-card { left: 20px; right: 20px; bottom: clamp(34px, 12vh, 96px); max-width: none; }
    .lx-tr-title { font-size: clamp(30px, 9vw, 46px); letter-spacing: .16em; text-indent: .16em; }
    .lx-tr-kicker { font-size: 10px; letter-spacing: .3em; text-indent: .3em; }
    .lx-tr-sub { font-size: 12px; letter-spacing: .08em; }
  }
  @media (prefers-reduced-motion: reduce) {
    .lx-tr-art, .lx-tr-art img, .lx-tr-wash, .lx-tr-card, .lx-tr-ink { animation-duration: 1ms !important; }
  }
  `;
  const el = document.createElement('style');
  el.id = 'lx-w7b5-style';
  el.textContent = css;
  document.head.appendChild(el);
  styleInjected = true;
}

const prewarmed = new Set();
export function prewarmDestination(key) {
  if (typeof document === 'undefined' || !key) return;
  const d = W7B5_DESTINATIONS[key];
  if (!d) return;
  const mode = detectMode();
  if (mode.lite || mode.reduced) return;
  const art = artSet(d.art);
  const id = art.webp16;
  if (prewarmed.has(id)) return;
  prewarmed.add(id);
  try {
    const img = new Image();
    img.decoding = 'async';
    img.src = art.webp16;
  } catch { /* ignore */ }
}

let trState = {
  active: false, key: '', startedAt: 0, duration: 0, lite: false, skipped: false, done: false,
};
let trCancel = null;

function buildArtHtml(art, lite) {
  if (lite) return '';
  return `<picture>`
    + `<source media="(max-aspect-ratio: 3/4)" srcset="${art.webp9}" type="image/webp">`
    + `<source media="(max-aspect-ratio: 3/4)" srcset="${art.jpg9}" type="image/jpeg">`
    + `<source srcset="${art.webp16}" type="image/webp">`
    + `<img src="${art.jpg16}" alt="" decoding="async">`
    + `</picture>`;
}

/* 离页到站过场。href 必填；key 取 W7B5_DESTINATIONS。 */
export function transitionTo(href, key, opts = {}) {
  if (typeof document === 'undefined') { location.href = href; return; }
  const dest = W7B5_DESTINATIONS[key] || W7B5_DESTINATIONS.title;
  const mode = detectMode(opts);
  if (mode.reduced) {
    trState = { active: false, key: dest.key, startedAt: performance.now(), duration: 0, lite: true, skipped: false, done: true };
    window.__lxTransition = trState;
    if (opts.replace) location.replace(href); else location.href = href;
    return;
  }
  if (trState.active) return;
  ensureTransitionStyle();
  const lite = mode.lite || !!opts.lite;
  const preview = !!opts.preview;
  const dur = preview
    ? Math.max(600, Math.min(5000, Number(opts.duration) || 1600))
    : (lite ? 320 : Math.max(600, Math.min(1100, Number(opts.duration) || 760)));
  const root = document.createElement('div');
  root.className = 'lx-tr' + (lite ? ' lite' : '') + (opts.still ? ' still' : '');
  root.setAttribute('role', 'status');
  root.setAttribute('aria-live', 'polite');
  root.setAttribute('aria-label', `前往 ${dest.title}`);
  root.style.setProperty('--lx-accent', dest.accent);
  root.style.setProperty('--x', opts.x != null ? `${Math.round(opts.x)}px` : '50%');
  root.style.setProperty('--y', opts.y != null ? `${Math.round(opts.y)}px` : '50%');
  const art = artSet(dest.art);
  root.innerHTML = `
    <div class="lx-tr-art" style="background:${lite ? `radial-gradient(ellipse at 50% 44%, ${dest.ink}, #04060a 72%)` : `#0a1016`}">${buildArtHtml(art, lite)}</div>
    <div class="lx-tr-wash"></div>
    <div class="lx-tr-shade"></div>
    <div class="lx-tr-card">
      <div class="lx-tr-kicker">${dest.kicker}</div>
      <div class="lx-tr-title">${dest.title}</div>
      <div class="lx-tr-ink"></div>
      <div class="lx-tr-sub">${dest.sub}</div>
      <div class="lx-tr-hint">${lite ? '轻量过场 · 轻点即达' : '轻点任意处 · 立即前往'}</div>
    </div>`;
  document.body.appendChild(root);

  const startedAt = performance.now();
  trState = { active: true, key: dest.key, startedAt, duration: dur, lite, skipped: false, done: false };
  window.__lxTransition = trState;
  try { document.dispatchEvent(new CustomEvent('lx:transition-start', { detail: { ...trState } })); } catch { /* ignore */ }

  let finished = false;
  let timer = 0;
  const cleanup = () => {
    window.removeEventListener('keydown', onKey, true);
    root.removeEventListener('pointerdown', onSkip, true);
    clearTimeout(timer);
  };
  const finish = (skipped) => {
    if (finished) return;
    finished = true;
    trState.skipped = !!skipped;
    trState.done = true;
    trState.active = false;
    trState.endedAt = performance.now();
    cleanup();
    try { document.dispatchEvent(new CustomEvent('lx:transition-end', { detail: { ...trState } })); } catch { /* ignore */ }
    trCancel = null;
    if (opts.onDone) opts.onDone();
    if (preview) {
      try { root.remove(); } catch { /* ignore */ }
      return;
    }
    if (opts.replace) location.replace(href); else location.href = href;
  };
  trCancel = () => finish(true);
  const onSkip = (e) => {
    if (e && e.type === 'keydown' && e.key === 'Tab') return;
    if (e && e.preventDefault && e.type === 'pointerdown') e.preventDefault();
    finish(true);
  };
  const onKey = (e) => { if (e.key !== 'Tab') finish(true); };
  root.addEventListener('pointerdown', onSkip, true);
  window.addEventListener('keydown', onKey, true);
  if (!opts.hold) timer = setTimeout(() => finish(false), dur);
}

/* ---------------------------- 真实进度账本 ----------------------------
 * 只允许由 complete(id) 推进进度；start(id) 只更新阶段文字。
 * totalWeight 可预先给出，也可在资源清单到手后通过 register 增加；
 * 但调用方应保证在 percent 升高前完成登记，避免进度回跳。
 */
export function createLoader(opts = {}) {
  const prior = typeof window !== 'undefined' ? window.__lxLoading : null;
  const startedAt = prior && prior.real && Number.isFinite(prior.startedAt) ? prior.startedAt : performance.now();
  const state = {
    real: true, version: W7B5_VERSION, startedAt, finishedAt: 0,
    doneWeight: 0, totalWeight: 0, percent: 0, phase: opts.phase || '', lite: !!opts.lite,
    tasks: [], finished: false,
  };
  const byId = new Map();
  const els = {
    root: opts.root || null,
    bar: opts.bar || null,
    pct: opts.pct || null,
    phase: opts.phaseEl || null,
    tip: opts.tipEl || null,
  };
  function paint() {
    const pct = state.totalWeight > 0
      ? Math.max(0, Math.min(100, Math.round((state.doneWeight / state.totalWeight) * 100)))
      : 0;
    state.percent = pct;
    if (els.bar) els.bar.style.width = `${pct}%`;
    if (els.pct) els.pct.textContent = `${pct}%`;
    if (els.phase && state.phase) els.phase.textContent = state.phase;
    if (els.root) els.root.dataset.percent = String(pct);
  }
  function register(id, label, weight = 1) {
    if (byId.has(id)) return byId.get(id);
    const t = { id, label: label || id, weight: Math.max(0.01, Number(weight) || 1), done: false, started: false };
    byId.set(id, t);
    state.tasks.push(t);
    state.totalWeight += t.weight;
    paint();
    return t;
  }
  function start(id) {
    const t = byId.get(id);
    if (!t) return;
    t.started = true;
    state.phase = t.label;
    paint();
  }
  function complete(id) {
    const t = byId.get(id);
    if (!t || t.done) return;
    t.done = true;
    t.doneAt = performance.now();
    state.doneWeight += t.weight;
    state.phase = t.label;
    paint();
  }
  function fail(id) {
    const t = byId.get(id);
    if (!t || t.done) return;
    t.failed = true;
    complete(id);
  }
  function setPhase(text) {
    state.phase = String(text || '');
    paint();
  }
  function finish() {
    if (state.finished) return;
    // 未完成的收尾任务（例如可选主视觉超时）不谎报完成：只有真正完成的才计入；
    // 调用方在 finish 前应 complete 所有必要任务。
    state.finished = true;
    state.finishedAt = performance.now();
    state.elapsedMs = Math.round(state.finishedAt - state.startedAt);
    paint();
    if (els.root) els.root.classList.add('done');
    window.__lxLoading = state;
  }
  paint();
  window.__lxLoading = state;
  return { state, register, start, complete, fail, setPhase, finish, paint };
}

/* 证据/调试用：只展示到站过场、不跳页；用于截图与录屏定帧。 */
export function previewTransition(key, opts = {}) {
  return transitionTo('#', key, Object.assign({ still: true }, opts, { preview: true, hold: true }));
}
export function cancelTransition() {
  if (trCancel) trCancel();
}

/* ---------------------------- 场景内换景过场 ----------------------------
 * 与 transitionTo 同源，但目的地是主游戏里的某一处场景：
 * 用目的地场景图做墨迹圆形展开 + 地名题字；旧白雾/黑幕淡出不再使用。
 * 正常 0.76s（≤1.2s 卡面上限）、轻量 0.30s、减少动效 0ms；任意点击/按键跳过。
 */
export function playSceneTransition(opts = {}) {
  if (typeof document === 'undefined') { opts.onSwap?.(); opts.onDone?.(); return; }
  const mode = detectMode(opts);
  const lite = mode.lite || !!opts.lite;
  const reduced = mode.reduced || !!opts.reduced;
  if (reduced) {
    opts.onSwap?.();
    opts.onDone?.();
    window.__lxSceneTransition = { active: false, lite: true, reduced: true, duration: 0, skipped: false };
    return;
  }
  ensureTransitionStyle();
  const dur = lite ? 300 : 760;
  const swapAt = lite ? 150 : 500;
  const name = opts.name || '';
  const sub = opts.sub || '';
  const kicker = opts.kicker || '灵墟 · 仙途';
  const root = document.createElement('div');
  root.className = 'lx-tr scene-tr' + (lite ? ' lite' : '') + (opts.still ? ' still' : '');
  root.setAttribute('role', 'status');
  root.setAttribute('aria-live', 'polite');
  root.setAttribute('aria-label', `前往 ${name || kicker}`);
  root.style.setProperty('--lx-accent', opts.accent || '#e8c98a');
  root.style.setProperty('--x', opts.x != null ? `${Math.round(opts.x)}px` : '50%');
  root.style.setProperty('--y', opts.y != null ? `${Math.round(opts.y)}px` : '50%');
  let artHtml = '';
  if (!lite) {
    const src = opts.img || '';
    const srcset = opts.srcset || '';
    const img = src
      ? `<img src="${src}"${srcset ? ` srcset="${srcset}" sizes="100vw"` : ''} alt="" decoding="async">`
      : '';
    artHtml = `<div class="lx-tr-art" style="background:radial-gradient(ellipse at 50% 44%, ${opts.ink || '#10202a'}, #04060a 72%)">${img}</div>`;
  } else {
    artHtml = `<div class="lx-tr-art" style="background:radial-gradient(ellipse at 50% 44%, ${opts.ink || '#10202a'}, #04060a 72%)"></div>`;
  }
  root.innerHTML = `
    ${artHtml}
    <div class="lx-tr-wash"></div>
    <div class="lx-tr-shade"></div>
    <div class="lx-tr-card">
      <div class="lx-tr-kicker">${kicker}</div>
      <div class="lx-tr-title">${name}</div>
      <div class="lx-tr-ink"></div>
      <div class="lx-tr-sub">${sub}</div>
      <div class="lx-tr-hint">${lite ? '轻量过场 · 轻点即达' : '轻点任意处 · 立即抵达'}</div>
    </div>`;
  document.body.appendChild(root);
  const startedAt = performance.now();
  const st = { active: true, lite, reduced: false, duration: dur, name, startedAt, swapped: false, skipped: false, done: false };
  window.__lxSceneTransition = st;
  try { document.dispatchEvent(new CustomEvent('lx:scene-transition-start', { detail: { ...st } })); } catch { /* ignore */ }
  let finished = false;
  let swapped = false;
  let swapTimer = 0;
  let endTimer = 0;
  const doSwap = () => {
    if (swapped) return;
    swapped = true;
    st.swapped = true;
    try { opts.onSwap?.(); } catch (e) { console.error('[w7b5] onSwap', e); }
  };
  const cleanup = () => {
    window.removeEventListener('keydown', onKey, true);
    root.removeEventListener('pointerdown', onSkip, true);
    clearTimeout(swapTimer);
    clearTimeout(endTimer);
  };
  const finish = (skipped) => {
    if (finished) return;
    finished = true;
    st.skipped = !!skipped;
    st.done = true;
    st.active = false;
    st.endedAt = performance.now();
    cleanup();
    doSwap();
    try { root.remove(); } catch { /* ignore */ }
    try { document.dispatchEvent(new CustomEvent('lx:scene-transition-end', { detail: { ...st } })); } catch { /* ignore */ }
    try { opts.onDone?.(); } catch (e) { console.error('[w7b5] onDone', e); }
  };
  const onSkip = (e) => { if (e && e.preventDefault) e.preventDefault(); finish(true); };
  const onKey = (e) => { if (e.key !== 'Tab') finish(true); };
  root.addEventListener('pointerdown', onSkip, true);
  window.addEventListener('keydown', onKey, true);
  swapTimer = setTimeout(doSwap, swapAt);
  if (!opts.hold && !(typeof window !== 'undefined' && window.__lxSceneHold)) {
    endTimer = setTimeout(() => finish(false), dur);
  }
}

/* 只读诊断口：验收脚本与证据采集用，不改变业务行为。 */
if (typeof window !== 'undefined') {
  window.__lxW7B5 = Object.assign(window.__lxW7B5 || {}, {
    version: W7B5_VERSION,
    destinations: W7B5_DESTINATIONS,
    detectMode,
    createLoader,
    transitionTo,
    previewTransition,
    cancelTransition,
    playSceneTransition,
    prewarmDestination,
  });
}
