/* R-31 A-02 · 过场等待页（全屏 keyart 轮换 + 进度条 + 跑步小人 + 小提示）
 * 用法：showWait({ href }) 离页跳转；showWait({ onDone }) 站内换景。
 * 最短展示 minMs（默认 2400ms）：资源秒完也走满；点击/空格可跳过。
 * prefers-reduced-motion / data-motion=reduce：不跑动画，只留进度条与提示。 */
export const WAIT_TIPS = [
  '丹田引气忌贪快，收住比引气更难。',
  '山门石灯亮着，说明夜里有执事巡山。',
  '测灵石认三样：根、骨、心头那口气。',
  '旧账别拖，利息会自己长。',
  '闭关闭的是门，不是心；心不静，坐十年也白坐。',
  '剑冢的剑不认主人，只认握剑那只手上的茧。',
  '藏经阁的灯油按月领，抄错一页要自己贴。',
  '炼丹先看火，再看炉，最后才看方子。',
  '渡劫台上没有侥幸，只有平时攒下的底子。',
  '符纸裁边要齐，最后一笔要一口气画完。',
  '后山雾重，进去前先记好回来的路。',
  '同门之间账目要清，人情才长久。',
  '心事放久了不会自己散，找个机会去问一句。',
  '寿元是沙漏里最不经用的东西，别全花在等上。',
  '每一年做完事再翻页，账本才不会漏。',
  '灵根只定起点，走多远看你怎么用这一世。',
];
const WAIT_ART = [
  { w: './assets/art/w7/keyart-title-16x9.webp', p: './assets/art/w7/keyart-title-9x16.webp', f: './assets/art/w7/keyart-title-16x9.jpg' },
  { w: './assets/art/w7/keyart-yujian-16x9.webp', p: './assets/art/w7/keyart-yujian-9x16.webp', f: './assets/art/w7/keyart-yujian-16x9.jpg' },
  { w: './assets/art/w7/keyart-backhill-16x9.webp', p: './assets/art/w7/keyart-backhill-9x16.webp', f: './assets/art/w7/keyart-backhill-16x9.jpg' },
];
let tipQueue = [];
function nextTip() {
  if (!tipQueue.length) {
    tipQueue = WAIT_TIPS.map((t, i) => ({ t, i }));
    for (let i = tipQueue.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [tipQueue[i], tipQueue[j]] = [tipQueue[j], tipQueue[i]];
    }
    const last = window.__lxWaitLastTip;
    if (last != null && tipQueue.length > 1 && tipQueue[0].i === last) tipQueue.push(tipQueue.shift());
  }
  const x = tipQueue.shift();
  window.__lxWaitLastTip = x.i;
  return x.t;
}
let cssInjected = false;
export function ensureWaitCss() {
  if (cssInjected || typeof document === 'undefined') return;
  if (document.getElementById('lx-wait-css')) { cssInjected = true; return; }
  const st = document.createElement('style');
  st.id = 'lx-wait-css';
  st.textContent = `
  .wx-wait { position: fixed; inset: 0; z-index: 9998; overflow: hidden; background: #070b10; color: #f3ead6;
    font-family: "Lingxu Serif", "Songti SC", "STSong", "Noto Serif SC", serif; cursor: pointer; }
  .wx-wait[hidden] { display: none; }
  .wx-bg { position: absolute; inset: -2%; }
  .wx-frame { position: absolute; inset: 0; opacity: 0; transition: opacity 700ms ease; }
  .wx-frame.on { opacity: 1; animation: wxPush 9s ease-out both; }
  .wx-frame img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .wx-shade { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(3,6,10,.28), transparent 38%, rgba(3,5,9,.86) 100%),
    radial-gradient(ellipse at 50% 42%, transparent 36%, rgba(2,4,8,.58) 100%); }
  .wx-card { position: absolute; left: clamp(20px, 6vw, 74px); right: clamp(20px, 6vw, 74px); bottom: clamp(26px, 6vh, 64px); z-index: 3; }
  .wx-kicker { font-size: 11px; letter-spacing: .38em; color: rgba(232,201,138,.82); text-shadow: 0 2px 12px #000; }
  .wx-title { margin-top: 8px; font-size: clamp(26px, 3.4vw, 44px); letter-spacing: .2em; color: #fbf1d8; text-shadow: 0 4px 24px #000; }
  .wx-tip { margin: 14px 0 12px; min-height: 1.8em; font-family: "PingFang SC", "Microsoft YaHei", sans-serif; font-size: 14px; letter-spacing: .08em; color: rgba(244,235,216,.9); text-shadow: 0 2px 12px #000; transition: opacity 260ms ease; }
  .wx-tip.swap { opacity: 0; }
  .wx-track { position: relative; height: 14px; }
  .wx-bar { position: absolute; left: 0; right: 0; top: 6px; height: 3px; border-radius: 3px; background: rgba(255,255,255,.16); overflow: hidden; }
  .wx-bar i { display: block; height: 100%; width: 0%; background: linear-gradient(90deg, #b98d52, #f4dfae); box-shadow: 0 0 12px rgba(240,215,154,.55); }
  .wx-runner { position: absolute; top: -10px; left: 0%; width: 22px; height: 28px; transform: translateX(-50%); color: #f6e6bf; filter: drop-shadow(0 2px 4px rgba(0,0,0,.7)); animation: wxRun .52s steps(2) infinite; }
  .wx-runner svg { width: 100%; height: 100%; display: block; }
  .wx-meta { display: flex; justify-content: space-between; align-items: center; margin-top: 8px; font-family: "PingFang SC", "Microsoft YaHei", sans-serif; font-size: 11px; letter-spacing: .14em; color: rgba(232,201,138,.72); }
  .wx-skip { position: absolute; right: clamp(16px, 4vw, 36px); top: clamp(14px, 3vh, 28px); z-index: 4; min-width: 44px; min-height: 44px; padding: 0 18px; border: 1px solid rgba(232,201,138,.4); border-radius: 999px; background: rgba(5,8,13,.5); color: #f2e6c9; font: inherit; font-size: 12.5px; letter-spacing: .18em; cursor: pointer; }
  @keyframes wxPush { from { transform: scale(1.02); } to { transform: scale(1.09); } }
  @keyframes wxRun { 0% { transform: translateX(-50%) translateY(0) rotate(-4deg); } 100% { transform: translateX(-50%) translateY(-2px) rotate(5deg); } }
  html[data-motion="reduce"] .wx-frame.on, html[data-motion="reduce"] .wx-runner, .wx-wait.reduced .wx-frame.on, .wx-wait.reduced .wx-runner { animation: none !important; }
  @media (prefers-reduced-motion: reduce) { .wx-frame.on, .wx-runner { animation: none !important; } }
  @media (max-width: 640px) {
    .wx-card { bottom: 24px; }
    .wx-title { font-size: 26px; }
    .wx-tip { font-size: 13px; min-height: 3.2em; }
  }
  `;
  document.head.appendChild(st);
  cssInjected = true;
}
export function isWaitReduced() {
  if (typeof document === 'undefined') return false;
  return document.documentElement.dataset.motion === 'reduce'
    || !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}
const RUNNER_SVG = '<svg viewBox="0 0 24 30" aria-hidden="true"><circle cx="12" cy="4.5" r="2.8" fill="currentColor"/><path d="M12 8l-3 6 4 2-1 8M12 8l5 4 3-1M9 14l-4 4M13 16l4 6" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>';
let active = null;
export function hideWait() {
  if (!active) return;
  const a = active; active = null;
  try { clearTimeout(a.cycleT); clearInterval(a.tipT); clearInterval(a.pctT); } catch {}
  try { window.removeEventListener('keydown', a.onKey, true); } catch {}
  a.root.classList.add('leaving');
  a.root.style.opacity = '0';
  a.root.style.transition = 'opacity 260ms ease';
  setTimeout(() => { try { a.root.remove(); } catch {} }, 280);
}
export function showWait(opts = {}) {
  if (typeof document === 'undefined') { if (opts.href) location.href = opts.href; return; }
  ensureWaitCss();
  hideWait();
  const minMs = Math.max(0, Number(opts.minMs ?? 2400));
  const reduced = isWaitReduced();
  const root = document.createElement('div');
  root.className = 'wx-wait' + (reduced ? ' reduced' : '');
  root.id = 'lx-wait-v2';
  root.setAttribute('role', 'status');
  root.setAttribute('aria-live', 'polite');
  root.setAttribute('aria-label', '正在前往下一处');
  root.dataset.minMs = String(minMs);
  root.innerHTML = `
    <div class="wx-bg" aria-hidden="true">${WAIT_ART.map((a, i) => `<div class="wx-frame${i === 0 ? ' on' : ''}" data-i="${i}"><picture><source media="(orientation: portrait)" srcset="${a.p}"><source srcset="${a.w}" type="image/webp"><img src="${a.f}" alt="" decoding="async"${i === 0 ? ' fetchpriority="high"' : ''}></picture></div>`).join('')}</div>
    <div class="wx-shade" aria-hidden="true"></div>
    <button type="button" class="wx-skip" id="wx-skip">跳过 ›</button>
    <div class="wx-card">
      <div class="wx-kicker">${opts.kicker || '灵墟 · 山途'}</div>
      <div class="wx-title">${opts.title || '且向云深处'}</div>
      <div class="wx-tip" id="wx-tip">${nextTip()}</div>
      <div class="wx-track" aria-hidden="true">
        <div class="wx-bar"><i id="wx-bar"></i></div>
        <div class="wx-runner" id="wx-runner">${RUNNER_SVG}</div>
      </div>
      <div class="wx-meta"><span id="wx-phase">${opts.phase || '正在铺开前路'}</span><em id="wx-pct">0%</em></div>
    </div>`;
  document.body.appendChild(root);
  const frames = [...root.querySelectorAll('.wx-frame')];
  const bar = root.querySelector('#wx-bar');
  const pct = root.querySelector('#wx-pct');
  const runner = root.querySelector('#wx-runner');
  const tipEl = root.querySelector('#wx-tip');
  const startedAt = performance.now();
  const stats = { active: true, minMs, reduced, shownAt: startedAt, percent: 0, frame: 0, skipped: false, done: false, endedAt: 0, tip: tipEl.textContent };
  window.__lxWait = stats;
  let idx = 0;
  active = { root, stats, cycleT: 0, tipT: 0, pctT: 0, onKey: null, finish: null };
  if (!reduced && frames.length > 1) {
    active.cycleT = setInterval(() => {
      frames[idx].classList.remove('on');
      idx = (idx + 1) % frames.length;
      frames[idx].classList.add('on');
      stats.frame = idx;
    }, Math.max(1500, Math.round(minMs / 2)));
  }
  const paint = () => {
    const elapsed = performance.now() - startedAt;
    const p = Math.max(0, Math.min(100, Math.round((elapsed / Math.max(1, minMs)) * 100)));
    stats.percent = p;
    bar.style.width = p + '%';
    pct.textContent = p + '%';
    runner.style.left = p + '%';
    if (elapsed >= minMs) finish(false);
  };
  let doneOnce = false;
  const finish = (skipped) => {
    if (doneOnce) return;
    doneOnce = true;
    stats.skipped = !!skipped;
    stats.done = true;
    stats.endedAt = performance.now();
    stats.elapsedMs = Math.round(stats.endedAt - stats.shownAt);
    stats.active = false;
    try { clearInterval(active?.pctT); clearInterval(active?.tipT); clearInterval(active?.cycleT); } catch {}
    try { window.removeEventListener('keydown', onKey, true); } catch {}
    active = null;
    root.style.opacity = '0';
    root.style.transition = 'opacity 240ms ease';
    setTimeout(() => {
      try { root.remove(); } catch {}
      if (opts.href) { if (opts.replace) location.replace(opts.href); else location.href = opts.href; }
      else opts.onDone?.();
    }, 250);
  };
  const onKey = (e) => {
    if ([' ', 'Spacebar'].includes(e.key)) { e.preventDefault(); finish(true); }
    else if (e.key === 'Escape' && opts.skipEscape !== false) finish(true);
  };
  active.finish = finish; active.onKey = onKey;
  root.addEventListener('click', (e) => { e.preventDefault(); finish(true); });
  window.addEventListener('keydown', onKey, true);
  active.pctT = setInterval(paint, 60);
  paint();
  const tips = opts.tips && opts.tips.length ? opts.tips : null;
  if (tips) {
    let ti = 0;
    active.tipT = setInterval(() => {
      if (!tipEl) return;
      tipEl.classList.add('swap');
      setTimeout(() => { ti = (ti + 1) % tips.length; tipEl.textContent = tips[ti]; stats.tip = tips[ti]; tipEl.classList.remove('swap'); }, 240);
    }, 2200);
  }
  return stats;
}
if (typeof window !== 'undefined') {
  window.__lxWaitApi = { showWait, hideWait, WAIT_TIPS };
}

/* 把已有 #lx-boot（scenes 加载页）装扮成同款等待页：轮换三张 keyart、跑步小人、小提示。
 * 不改 #lx-boot 的 ID / 进度账本（createLoader 仍走 #lx-boot-bar/#lx-boot-pct）。 */
export function decorateBoot(el) {
  if (typeof document === 'undefined' || !el) return;
  ensureWaitCss();
  el.classList.add('wx-boot');
  const art = el.querySelector('.lb-art');
  if (art && !art.dataset.wx) {
    art.dataset.wx = '1';
    const im = art.querySelector('img');
    if (im) { im.src = WAIT_ART[0].f; im.removeAttribute('srcset'); }
  }
  const barWrap = el.querySelector('.lb-bar');
  if (barWrap && !el.querySelector('.wx-runner')) {
    barWrap.style.height = '16px'; barWrap.style.overflow = 'visible'; barWrap.style.marginTop = '22px';
    barWrap.style.position = 'relative'; barWrap.style.width = '100%';
    const r = document.createElement('span');
    r.className = 'wx-runner';
    r.id = 'lx-boot-runner';
    r.innerHTML = RUNNER_SVG;
    barWrap.appendChild(r);
  }
  const tip = el.querySelector('#lx-boot-tip');
  if (tip && !tip.dataset.wx) {
    tip.dataset.wx = '1';
    tip.textContent = nextTip();
    let ti = setInterval(() => {
      if (!document.body.contains(el) || el.classList.contains('done')) { clearInterval(ti); return; }
      tip.style.opacity = '0';
      setTimeout(() => { tip.textContent = nextTip(); tip.style.opacity = '1'; }, 240);
    }, 2400);
  }
  const bar = el.querySelector('#lx-boot-bar');
  if (bar) {
    const runner = el.querySelector('.wx-runner');
    const sync = () => { if (runner) runner.style.left = Math.max(0, Math.min(100, parseFloat(el.dataset.percent || '0'))) + '%'; };
    const mo = new MutationObserver(sync); mo.observe(el, { attributes: true, attributeFilter: ['data-percent'] }); sync();
    const pct = el.querySelector('#lx-boot-pct');
    if (pct) pct.style.position = 'relative';
  }
  const artEl = el.querySelector('.lb-art');
  const reduced = isWaitReduced();
  if (artEl && !reduced) {
    let bi = 0, bt = 0;
    el.__wxCycle = setInterval(() => {
      if (!document.body.contains(el) || el.classList.contains('done')) { clearInterval(el.__wxCycle); return; }
      bi = (bi + 1) % WAIT_ART.length;
      const a = WAIT_ART[bi];
      const im = artEl.querySelector('img');
      if (!im) return;
      im.src = a.f;
      im.style.transition = 'opacity 360ms ease';
      im.style.opacity = '0.4';
      setTimeout(() => { im.style.opacity = '1'; }, 180);
      bt += 1;
    }, 1800);
  }
}