/* W7-A1 · 序章 30 秒「入墟」
 * ------------------------------------------------------------------
 * R-21 H3：12.5s 文字序章默认停用（进场 CG 回旧版：标题 → 山门全景 intro-a/b + 旁白 + amb
 *   → 叩门入宗 → 身份 → 首卡）；保留 ?prologue=1 开关可回看，且与 opening-cg 二选一。
 * 点「启航 / 新开一世」进 scenes.html?first=1&prologue=1 时才走这一段：
 *   水墨卷轴展开 → 山门主视觉 → 旁白字幕（纯字幕 + WebAudio 合成音，不依赖被禁音频）
 *   → 交回既有首局「你是谁」面板（第一个可点选择）。
 * 可随时跳过；尊重 skipIntro / reduceMotion / ?nointro=1。
 * 只做演出层，不碰判定、存档与路由；不改任何既有存档 key。
 */
import { sfx, initAudio, audioDebug } from './audio.js';
import { readSettings } from './settings.js';

const STYLE_ID = 'lx-prologue-style';
const ROOT_ID = 'lx-prologue';

const LINES = [
  { at: 2400, text: '三年了。' },
  { at: 3850, text: '翻过九十九座山，' },
  { at: 5300, text: '终于站在这条石阶底下。' },
  { at: 6750, text: '他们都说是假的。' },
  { at: 8200, text: '可山风里，确实有松香与钟声。' },
  { at: 9650, text: '原来世上，真有修仙宗门。' },
];
const LINE_HOLD = 1230;
const END_LINE_AT = 10950;
const FINISH_AT = 12500;
const LEAVE_MS = 420;
const REDUCED_FINISH_AT = 1800;
const REDUCED_LEAVE_MS = 120;

const CSS = `
#lx-prologue {
  position: fixed; inset: 0; z-index: 300; overflow: hidden;
  background: #04060a; color: #f2e6c9;
  font-family: var(--serif, "Lingxu Serif", "Songti SC", "STSong", "Noto Serif SC", serif);
  user-select: none; -webkit-user-select: none;
  opacity: 1; transition: opacity ${LEAVE_MS}ms ease;
}
#lx-prologue.lx-pg-leave { opacity: 0; pointer-events: none; }
#lx-prologue .lx-pg-scroll {
  position: absolute; inset: 0; overflow: hidden;
  background: #d9c9a7 url("./assets/textures/paper.jpg") center / cover no-repeat;
  -webkit-clip-path: inset(0 50% 0 50%); clip-path: inset(0 50% 0 50%);
  animation: lxPgScroll 1.5s cubic-bezier(.22,.82,.26,1) both;
}
@keyframes lxPgScroll {
  from { -webkit-clip-path: inset(0 50% 0 50%); clip-path: inset(0 50% 0 50%); }
  to { -webkit-clip-path: inset(0 0 0 0); clip-path: inset(0 0 0 0); }
}
#lx-prologue .lx-pg-art {
  position: absolute; inset: 0; width: 100%; height: 100%;
  display: block; object-fit: cover; object-position: center 44%;
  filter: brightness(.78) contrast(1.06) saturate(.92);
  transform-origin: 55% 46%;
  opacity: 0;
  animation: lxPgArtIn 1.7s ease .35s both, lxPgDrift 15s ease-out .35s both;
}
@keyframes lxPgArtIn { from { opacity: 0; } to { opacity: 1; } }
@keyframes lxPgDrift {
  from { transform: scale(1.075); }
  to { transform: scale(1.015); }
}
#lx-prologue .lx-pg-paper {
  position: absolute; inset: 0; pointer-events: none; opacity: .26;
  background: url("./assets/textures/paper.jpg") center / cover no-repeat;
  mix-blend-mode: soft-light;
}
#lx-prologue .lx-pg-wash {
  position: absolute; inset: 0; pointer-events: none;
  background:
    radial-gradient(ellipse at 50% 44%, transparent 30%, rgba(2,4,9,.54) 78%, rgba(1,2,4,.92) 100%),
    linear-gradient(180deg, rgba(2,4,8,.48), transparent 24%, transparent 58%, rgba(2,3,6,.82));
}
#lx-prologue .lx-pg-mist {
  position: absolute; inset: -14%; pointer-events: none; opacity: .7;
  background:
    radial-gradient(38% 22% at 24% 68%, rgba(205,228,230,.15), transparent 72%),
    radial-gradient(42% 24% at 76% 48%, rgba(195,222,226,.11), transparent 74%),
    radial-gradient(48% 26% at 42% 84%, rgba(190,214,220,.12), transparent 76%);
  animation: lxPgMist 19s ease-in-out infinite alternate;
}
@keyframes lxPgMist {
  from { transform: translate3d(-1.2%, .4%, 0) scale(1.02); }
  to { transform: translate3d(1.4%, -.8%, 0) scale(1.07); }
}
#lx-prologue .lx-pg-head {
  position: absolute; left: 50%; top: 34%; width: min(900px, 90vw);
  transform: translate(-50%, -50%); text-align: center; pointer-events: none;
  animation: lxPgHeadIn 1.2s cubic-bezier(.2,.8,.2,1) .95s both, lxPgHeadOut .8s ease 3.9s both;
}
@keyframes lxPgHeadIn {
  from { opacity: 0; transform: translate(-50%, calc(-50% + 14px)); }
  to { opacity: 1; transform: translate(-50%, -50%); }
}
@keyframes lxPgHeadOut { from { opacity: 1; } to { opacity: 0; } }
.lx-pg-kicker {
  font-size: 12px; letter-spacing: .52em; text-indent: .52em;
  color: rgba(232,201,138,.78); text-shadow: 0 2px 16px rgba(0,0,0,.9);
}
.lx-pg-title {
  margin: 14px 0 0; font-weight: 400;
  font-size: clamp(50px, 8.2vw, 104px); letter-spacing: .34em; text-indent: .34em;
  color: #f7ebcd;
  text-shadow: 0 6px 46px rgba(0,0,0,.95), 0 0 70px rgba(232,201,138,.16);
}
.lx-pg-sub {
  margin: 18px 0 0; font-size: clamp(12px, 1.3vw, 15px);
  letter-spacing: .36em; text-indent: .36em; color: rgba(238,222,184,.76);
  text-shadow: 0 2px 18px rgba(0,0,0,.92);
}
#lx-prologue .lx-pg-line {
  position: absolute; left: 50%; bottom: 15%; width: min(900px, 86vw);
  transform: translateX(-50%); text-align: center; pointer-events: none;
  font-size: calc(clamp(20px, 2.5vw, 31px) * var(--fs-k, 1)); line-height: 1.75;
  letter-spacing: .2em; text-indent: .2em; color: #f5ecd8;
  text-shadow: 0 2px 22px rgba(0,0,0,.98), 0 0 42px rgba(0,0,0,.85);
  opacity: 0; transition: opacity .34s ease;
}
#lx-prologue .lx-pg-line.on { opacity: 1; }
#lx-prologue .lx-pg-line::after {
  content: ""; display: block; width: 92px; height: 1px; margin: 15px auto 0;
  background: linear-gradient(90deg, transparent, rgba(232,201,138,.62), transparent);
}
#lx-prologue .lx-pg-roll {
  position: absolute; top: -2%; bottom: -2%; width: 15px; z-index: 4;
  pointer-events: none; opacity: 0;
  background: linear-gradient(90deg, #1b0f09 0%, #5d3a20 26%, #c6975a 50%, #5a361d 74%, #160c07 100%);
  box-shadow: 0 0 22px rgba(0,0,0,.78), inset 0 0 3px rgba(255,232,180,.55);
  animation: lxPgRollL 1.5s cubic-bezier(.22,.82,.26,1) both, lxPgRollOut .55s ease 1.55s both;
}
#lx-prologue .lx-pg-roll.l { left: 50%; }
#lx-prologue .lx-pg-roll.r { right: 50%; animation-name: lxPgRollR, lxPgRollOut; }
@keyframes lxPgRollL {
  0% { left: 50%; opacity: 1; }
  86% { left: 0; opacity: 1; }
  100% { left: 0; opacity: 0; }
}
@keyframes lxPgRollR {
  0% { right: 50%; opacity: 1; }
  86% { right: 0; opacity: 1; }
  100% { right: 0; opacity: 0; }
}
@keyframes lxPgRollOut { from { opacity: 1; } to { opacity: 0; } }
#lx-prologue .lx-pg-seal {
  position: absolute; left: max(20px, env(safe-area-inset-left, 0px));
  top: max(18px, env(safe-area-inset-top, 0px)); z-index: 6;
  width: 38px; height: 38px; display: grid; place-items: center;
  border: 1px solid rgba(232,201,138,.46); border-radius: 3px;
  color: rgba(244,228,192,.86); font-size: 19px; line-height: 1;
  background: rgba(4,7,11,.42); backdrop-filter: blur(3px);
  box-shadow: 0 8px 24px rgba(0,0,0,.42);
}
#lx-prologue .lx-pg-skip {
  position: absolute; z-index: 7;
  right: max(20px, env(safe-area-inset-right, 0px));
  bottom: max(20px, env(safe-area-inset-bottom, 0px));
  min-width: 44px; min-height: 44px; padding: 10px 19px;
  border: 1px solid rgba(232,201,138,.36); border-radius: 999px;
  background: rgba(4,7,12,.52); color: rgba(240,231,212,.82);
  font-family: inherit; font-size: 13px; letter-spacing: .18em;
  cursor: pointer; backdrop-filter: blur(4px);
  transition: color .18s ease, border-color .18s ease, background .18s ease;
}
#lx-prologue .lx-pg-skip:hover, #lx-prologue .lx-pg-skip:focus-visible {
  color: #fff4dc; border-color: rgba(244,214,154,.82); background: rgba(10,14,20,.68);
}
#lx-prologue .lx-pg-hint {
  position: absolute; z-index: 6; left: max(20px, env(safe-area-inset-left, 0px));
  bottom: max(30px, calc(env(safe-area-inset-bottom, 0px) + 10px));
  font-size: 11px; letter-spacing: .2em; color: rgba(232,224,206,.46);
  pointer-events: none;
}
body.prologue-on #hud,
body.prologue-on #vitalcard,
body.prologue-on #people-toggle,
body.prologue-on #people-rail,
body.prologue-on #map-dock,
body.prologue-on #back-map,
body.prologue-on #mind-call,
body.prologue-on #prompt,
body.prologue-on #spots,
body.prologue-on #opening,
body.prologue-on #year-result,
body.prologue-on #life-bar,
body.prologue-on #life-goal {
  opacity: 0 !important; pointer-events: none !important; transition: none !important;
}
#lx-prologue.lx-pg-static .lx-pg-scroll {
  -webkit-clip-path: inset(0); clip-path: inset(0); animation: none;
}
#lx-prologue.lx-pg-static .lx-pg-art { opacity: 1; transform: none; animation: none; }
#lx-prologue.lx-pg-static .lx-pg-mist { animation: none; }
#lx-prologue.lx-pg-static .lx-pg-roll { display: none; }
#lx-prologue.lx-pg-static .lx-pg-head {
  top: 38%; animation: none; opacity: 1; transform: translate(-50%, -50%);
}
#lx-prologue.lx-pg-static .lx-pg-line { transition: none; }
@media (max-width: 700px) {
  #lx-prologue .lx-pg-head { top: 31%; }
  .lx-pg-title { letter-spacing: .26em; text-indent: .26em; }
  .lx-pg-sub { letter-spacing: .22em; text-indent: .22em; }
  #lx-prologue .lx-pg-line {
    bottom: 17%; letter-spacing: .12em; text-indent: .12em;
    font-size: calc(clamp(18px, 5.6vw, 24px) * var(--fs-k, 1));
  }
  #lx-prologue .lx-pg-skip { font-size: 12px; padding: 9px 15px; letter-spacing: .12em; }
  #lx-prologue .lx-pg-hint { display: none; }
  #lx-prologue .lx-pg-seal { width: 34px; height: 34px; font-size: 17px; }
}
#lx-prologue.lx-pg-fallback .lx-pg-scroll {
  background: radial-gradient(ellipse at 58% 46%, #12202a 0%, #0a1017 52%, #05070b 100%);
}
#lx-prologue.lx-pg-fallback .lx-pg-paper { opacity: .1; }
html[data-motion="reduce"] #lx-prologue *,
html[data-motion="reduce"] #lx-prologue *::after {
  animation: none !important; transition: none !important;
}
html[data-motion="reduce"] #lx-prologue .lx-pg-scroll { -webkit-clip-path: inset(0) !important; clip-path: inset(0) !important; }
html[data-motion="reduce"] #lx-prologue .lx-pg-art { opacity: 1 !important; transform: none !important; }
html[data-motion="reduce"] #lx-prologue .lx-pg-head { opacity: 1 !important; transform: translate(-50%, -50%) !important; }
html[data-motion="reduce"] #lx-prologue .lx-pg-roll { display: none !important; }
@media (prefers-reduced-motion: reduce) {
  #lx-prologue *, #lx-prologue *::after {
    animation: none !important; transition: none !important;
  }
  #lx-prologue .lx-pg-scroll { -webkit-clip-path: inset(0) !important; clip-path: inset(0) !important; }
  #lx-prologue .lx-pg-art { opacity: 1 !important; transform: none !important; }
  #lx-prologue .lx-pg-head { opacity: 1 !important; transform: translate(-50%, -50%) !important; }
  #lx-prologue .lx-pg-roll { display: none !important; }
}
`;

function injectStyle() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = CSS;
  document.head.appendChild(style);
}

/**
 * 播放序章。完成后调用 onDone，且只调用一次。
 * 无 DOM / 跳过条件命中时直接交回 onDone（异步一拍，保持与画面切换同序）。
 */
export function runPrologue({ onDone } = {}) {
  const done = typeof onDone === 'function' ? onDone : () => {};
  if (typeof document === 'undefined' || !document.body) {
    done();
    return null;
  }
  const qs = new URLSearchParams(location.search);
  const st = readSettings();
  if (qs.get('nointro') === '1' || st.skipIntro) {
    setTimeout(done, 0);
    return null;
  }
  /* R-21 H3：默认停用；只有显式 ?prologue=1 才回看这段文字序章。 */
  if (qs.get('prologue') !== '1') {
    window.__prologue = { active: false, disabled: true };
    setTimeout(done, 0);
    return null;
  }
  if (document.getElementById(ROOT_ID)) return null;

  const reduced = !!st.reduceMotion ||
    (typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  injectStyle();
  const root = document.createElement('div');
  root.id = ROOT_ID;
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.setAttribute('aria-label', '序章 · 入墟');
  if (reduced) root.classList.add('lx-pg-static');
  root.innerHTML = `
    <div class="lx-pg-scroll">
      <picture class="lx-pg-art">
        <source type="image/webp" srcset="./assets/scenes/resp/keyart-v3-a-960.webp 960w, ./assets/scenes/resp/keyart-v3-a-1600.webp 1600w" sizes="100vw" />
        <img src="./assets/scenes/resp/keyart-v3-a-1600.jpg" srcset="./assets/scenes/resp/keyart-v3-a-960.jpg 960w, ./assets/scenes/resp/keyart-v3-a-1600.jpg 1600w" sizes="100vw" width="2560" height="1440" alt="" decoding="async" />
      </picture>
      <div class="lx-pg-paper" aria-hidden="true"></div>
      <div class="lx-pg-mist" aria-hidden="true"></div>
      <div class="lx-pg-wash" aria-hidden="true"></div>
      <div class="lx-pg-head" aria-hidden="true">
        <div class="lx-pg-kicker">序 章 · 入 墟</div>
        <h1 class="lx-pg-title">灵墟</h1>
        <p class="lx-pg-sub">入此墟者 · 各凭灵根 · 各结因果</p>
      </div>
      <div class="lx-pg-line" id="lx-pg-line" aria-live="polite"></div>
    </div>
    <div class="lx-pg-roll l" aria-hidden="true"></div>
    <div class="lx-pg-roll r" aria-hidden="true"></div>
    <div class="lx-pg-seal" aria-hidden="true">墟</div>
    <button class="lx-pg-skip" id="lx-pg-skip" type="button">跳过序章 ›</button>
    <div class="lx-pg-hint" aria-hidden="true">Esc / 空格 跳过</div>
  `;
  document.body.appendChild(root);
  document.body.classList.add('prologue-on');

  const lineEl = root.querySelector('#lx-pg-line');
  const skipBtn = root.querySelector('#lx-pg-skip');
  root.querySelector('.lx-pg-art img')?.addEventListener('error', () => root.classList.add('lx-pg-fallback'));
  const startedAt = performance.now();
  let finished = false;
  let timers = [];
  const later = (fn, ms) => { timers.push(window.setTimeout(fn, ms)); };

  const cue = (kind) => {
    try { sfx(kind, true); } catch { /* 音频不可用不影响画面 */ }
  };
  const armAudio = () => {
    try {
      initAudio();
      sfx('click', true);
    } catch { /* ignore */ }
  };

  const showLine = (text) => {
    if (!lineEl) return;
    lineEl.textContent = text;
    lineEl.classList.add('on');
  };

  function finish(bySkip = false) {
    if (finished) return;
    finished = true;
    timers.forEach(clearTimeout);
    timers = [];
    window.removeEventListener('keydown', onKey, true);
    root.removeEventListener('pointerdown', armAudio, true);
    if (bySkip) cue('close');
    root.classList.add('lx-pg-leave');
    const wait = reduced ? REDUCED_LEAVE_MS : LEAVE_MS;
    window.setTimeout(() => {
      root.remove();
      document.body.classList.remove('prologue-on');
      if (window.__prologue) window.__prologue.active = false;
      done();
    }, wait);
  }

  const onKey = (e) => {
    if (finished) return;
    if (e.key === 'Tab') {
      // 序章期间焦点只留在「跳过」这一枚按钮上，别漏到背后被盖住的主界面。
      e.preventDefault();
      try { skipBtn.focus({ preventScroll: true }); } catch { /* ignore */ }
      return;
    }
    if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      e.preventDefault();
      e.stopPropagation();
      finish(true);
    }
  };

  root.addEventListener('pointerdown', armAudio, { once: true, capture: true });
  window.addEventListener('keydown', onKey, true);
  skipBtn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    finish(true);
  });

  window.__prologue = {
    active: true,
    reduced,
    startedAt,
    totalMs: reduced ? REDUCED_FINISH_AT : FINISH_AT,
    skip: () => finish(true),
    lines: LINES.map((l) => l.text),
    audio: () => { try { return audioDebug(); } catch { return null; } },
  };

  // 首帧就试着解锁音频：若浏览器要求手势，上面 pointerdown/keydown 会补上。
  try { initAudio(); } catch { /* ignore */ }

  if (reduced) {
    showLine('入此墟者 · 各凭灵根 · 各结因果');
    cue('seal');
    later(() => finish(false), REDUCED_FINISH_AT);
    return window.__prologue;
  }

  // 卷轴展开 + 标题落定
  later(() => cue('archive'), 40);
  later(() => cue('fog'), 260);
  later(() => cue('seal'), 900);

  // 旁白字幕：一句一行，字幕本身完整可读；合成音只作底。
  const cueKinds = ['bell', 'omen', 'bell', 'omen', 'bell', 'omen'];
  LINES.forEach((line, i) => {
    later(() => {
      showLine(line.text);
      cue(cueKinds[i % cueKinds.length]);
    }, line.at);
    later(() => {
      if (lineEl && lineEl.textContent === line.text) lineEl.classList.remove('on');
    }, line.at + LINE_HOLD);
  });
  later(() => {
    showLine('命簿尚白，第一笔由你落。');
    cue('seal');
  }, END_LINE_AT);
  later(() => finish(false), FINISH_AT);

  return window.__prologue;
}

export default runPrologue;
