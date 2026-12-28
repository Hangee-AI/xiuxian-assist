/* R-31 A-02 · 过场等待页（全屏 keyart 轮换 + 进度条 + 跑步小人 + 小提示）
 * 用法：showWait({ href }) 离页跳转；showWait({ onDone }) 站内换景。
 * 最短展示 minMs（默认 2400ms）：资源秒完也走满；点击/空格可跳过。
 * prefers-reduced-motion / data-motion=reduce：不跑动画，只留进度条与提示。 */
export const WAIT_TIPS = [
  '灵根只定起点：五行会影响丹道、符火和渡劫的偏向，但不锁死这一世走哪条路。',
  '每一年先在舆图选一件年度行动，等这一年的账结算完，再翻到下一岁。',
  '测灵石就在宗门广场，按手一次，就能看清灵根、主副五行和本命法器。',
  '立愿之后，「此生所求」的卡会跟着你走：先办第一件，后面它会不时找上门。',
  '道行顶到当前境界边上时，下一步就是准备破境；差最后一两点也算顶到边。',
  '结丹前要先站过一次大比台，元婴前要先应一道雷；这两道门绕不过去。',
  '渡劫没有临时抱佛脚：平时攒下的道行、丹药、灵根和寿元，台上都会算数。',
  '受伤会拖慢闭关。旧伤多的时候，先养伤，再硬修更省年岁。',
  '寿元是沙漏里最不经用的东西：闭关、出门、斗法，花掉的都是年岁。',
  '灵石别只攒着：百宝阁里的药、符纸、材料和消息，关键时能换一条路。',
  '账本里的旧账会到期；躲着不还，利息和业都会自己长。',
  '同门、故人和命里人都记着你选过什么；想亲近谁，就先接他的事。',
  '心事最多同时挂四件。接之前先看期限和缺什么，别留在手里等它长毛。',
  '剑冢的剑只认握剑那只手上的茧；拔剑之前，先想好这一世要不要走剑修。',
  '炼丹先看火，再看炉，最后才看方子；丹方不熟时，先用便宜药练手。',
  '符纸裁边要齐，最后一笔要一口气画完；符火炸炉会伤人。',
  '藏经阁的残卷能补悟性，但抄错一页要自己贴灯油钱。',
  '迷雾森林里能采药，也容易受伤；进去之前，先备好回程的药。',
  '后山秘境三年开一回，每一世的机会都不多；进去前先把状态养好。',
  '每甲子有一次潮汐窗口会开在后山；错过这一回，就要再等六十年。',
  '命格不是称号：它会改你撞见的事、事件卡上的额外抉择和斗法底子。',
  '心魔三问不拦路，答或不答都算过；但答完会留下这一世的脚印。',
  '旧账别拖，利息会自己长；人情也一样，不还就会变成心事。',
  '心事放久了不会自己散，找个机会去问一句。',
  '闭关闭的是门，不是心；心不静，坐十年也白坐。',
  '渡劫台上没有侥幸，只有平时攒下的底子。',
  '同门之间账目要清，人情才长久。',
  '每一年做完事再翻页，账本才不会漏。',
  '后山雾重，进去前先记好回来的路。',
  '卡住了就点底栏的「入门」，它会告诉你现在最该去哪一步。',
  '手机竖屏也能玩：点不到下面的按钮时，先把画面往上滑一滑。',
];
const WAIT_ART = [
  { w: './assets/scenes/title-r33-landscape.webp', p: './assets/scenes/title-r33-portrait.webp' },
  { w: './assets/art/w7/keyart-yujian-16x9.webp', p: './assets/art/w7/keyart-yujian-9x16.webp' },
  { w: './assets/art/w7/keyart-backhill-16x9.webp', p: './assets/art/w7/keyart-backhill-9x16.webp' },
  { w: './assets/art/w7/keyart-title-16x9.webp', p: './assets/art/w7/keyart-title-9x16.webp' },
  { w: './assets/scenes/alchemy-v3.webp' },
  { w: './assets/scenes/cave-v3.webp' },
  { w: './assets/scenes/forest-v3.webp' },
  { w: './assets/scenes/fu-v3.webp' },
  { w: './assets/scenes/gate-v3.webp' },
  { w: './assets/scenes/gate.webp' },
  { w: './assets/scenes/library-v3.webp' },
  { w: './assets/scenes/plaza-v3.webp' },
  { w: './assets/scenes/realm-v3.webp' },
  { w: './assets/scenes/sect-map-v3.webp' },
  { w: './assets/scenes/shop-v3.webp' },
  { w: './assets/scenes/tribulation-v3.webp' },
  { w: './assets/scenes/zhen-v3.webp' },
  { w: './assets/scenes/keyart-v3-b.webp' },
  { w: './assets/scenes/keyart-v3-c.webp' },
  { w: './assets/scenes/gate-v2.jpg' },
  { w: './assets/scenes/plaza.jpg' },
  { w: './assets/scenes/sect-map-hi.jpg' },
  { w: './assets/scenes/keyart-v3-a.jpg' },
  { w: './assets/scenes/tribulation.jpg' },
  { w: './assets/pano/alchemy.jpg' },
  { w: './assets/pano/backhill.jpg' },
  { w: './assets/pano/cave.jpg' },
  { w: './assets/pano/forest.jpg' },
  { w: './assets/pano/forest2.jpg' },
  { w: './assets/pano/forest3.jpg' },
  { w: './assets/pano/forest4.jpg' },
  { w: './assets/pano/forest5.jpg' },
  { w: './assets/pano/forest6.jpg' },
  { w: './assets/pano/forest7.jpg' },
  { w: './assets/pano/fu.jpg' },
  { w: './assets/pano/gate-sphere.jpg' },
  { w: './assets/pano/library-in.jpg' },
  { w: './assets/pano/library.jpg' },
  { w: './assets/pano/plaza.jpg' },
  { w: './assets/pano/realm.jpg' },
  { w: './assets/pano/realm2.jpg' },
  { w: './assets/pano/realm8.jpg' },
  { w: './assets/pano/shop.jpg' },
  { w: './assets/pano/sword.jpg' },
  { w: './assets/pano/tribulation.jpg' },
  { w: './assets/pano/zhen.jpg' },
  { w: './assets/dungeon/bgart/stage_0.webp' },
  { w: './assets/dungeon/bgart/stage_1.webp' },
  { w: './assets/dungeon/bgart/stage_2.webp' },
  { w: './assets/dungeon/bgart/stage_3.webp' },
  { w: './assets/dungeon/bgart/stage_4.webp' },
  { w: './assets/cg/ch1_coal.webp' },
  { w: './assets/cg/ch2_rub.webp' },
  { w: './assets/cg/ch3_boy.webp' },
  { w: './assets/cg/ch4_tea.webp' },
  { w: './assets/cg/death.webp' },
  { w: './assets/cg/end_back.webp' },
  { w: './assets/cg/end_nameless.webp' },
  { w: './assets/cg/end_out.webp' },
  { w: './assets/cg/end_push.webp' },
  { w: './assets/cg/end_return.webp' },
  { w: './assets/cg/end_stele.webp' },
  { w: './assets/cg/end_thunder.webp' },
  { w: './assets/cg/s01_gate.webp' },
  { w: './assets/cg/s02_broom.webp' },
  { w: './assets/cg/s03_refuse.webp' },
  { w: './assets/cg/s04_bigmeet.webp' },
  { w: './assets/cg/s05_oldman.webp' },
  { w: './assets/cg/s06_zhao.webp' },
  { w: './assets/cg/s07_stele.webp' },
  { w: './assets/cg/s08_chen.webp' },
  { w: './assets/cg/s09_seventh.webp' },
  { w: './assets/cg/s10_paper.webp' },
  { w: './assets/cg/s11_book.webp' },
  { w: './assets/cg/s12_cave.webp' },
  { w: './assets/cg/s13_truth.webp' },
  { w: './assets/cg/s14_night.webp' },
  { w: './assets/cg/trib_q.webp' },
  { w: './assets/cg/trib_stage.webp' },
  { w: './assets/cg/w7-e1.webp' },
  { w: './assets/cg/w7-e10.webp' },
  { w: './assets/cg/w7-e11.webp' },
  { w: './assets/cg/w7-e12.webp' },
  { w: './assets/cg/w7-e13.webp' },
  { w: './assets/cg/w7-e14.webp' },
  { w: './assets/cg/w7-e15.webp' },
  { w: './assets/cg/w7-e16.webp' },
  { w: './assets/cg/w7-e17.webp' },
  { w: './assets/cg/w7-e18.webp' },
  { w: './assets/cg/w7-e19.webp' },
  { w: './assets/cg/w7-e2.webp' },
  { w: './assets/cg/w7-e20.webp' },
  { w: './assets/cg/w7-e21.webp' },
  { w: './assets/cg/w7-e22.webp' },
  { w: './assets/cg/w7-e23.webp' },
  { w: './assets/cg/w7-e24.webp' },
  { w: './assets/cg/w7-e25.webp' },
  { w: './assets/cg/w7-e26.webp' },
  { w: './assets/cg/w7-e27.webp' },
  { w: './assets/cg/w7-e28.webp' },
  { w: './assets/cg/w7-e29.webp' },
  { w: './assets/cg/w7-e3.webp' },
  { w: './assets/cg/w7-e30.webp' },
  { w: './assets/cg/w7-e4.webp' },
  { w: './assets/cg/w7-e5.webp' },
  { w: './assets/cg/w7-e6.webp' },
  { w: './assets/cg/w7-e7.webp' },
  { w: './assets/cg/w7-e8.webp' },
  { w: './assets/cg/w7-e9.webp' },
  { w: './assets/endings/ending-ascend-v1.webp', p: './assets/endings/ending-ascend-v1-portrait.webp' },
  { w: './assets/endings/ending-fall-v1.webp', p: './assets/endings/ending-fall-v1-portrait.webp' },
  { w: './assets/endings/ending-passing-v1.webp', p: './assets/endings/ending-passing-v1-portrait.webp' },
  { w: './assets/endings/ending-retire-v1.webp', p: './assets/endings/ending-retire-v1-portrait.webp' },
];

/** 每次过场从全部场景图里随机抽 3 张，首张不与上一次重复，也不固定从同一张开始。 */
function pickWaitArt(n = 3) {
  const pool = WAIT_ART.slice();
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const last = window.__lxWaitLastStart || '';
  if (pool.length > 1 && pool[0].w === last) {
    const sw = 1 + Math.floor(Math.random() * (pool.length - 1));
    [pool[0], pool[sw]] = [pool[sw], pool[0]];
  }
  window.__lxWaitLastStart = pool[0].w;
  return pool.slice(0, Math.min(n, pool.length));
}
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
  .wx-tip { margin: 14px 0 12px; min-height: 1.8em; font-family: "PingFang SC", "Microsoft YaHei", sans-serif; font-size: 14px; letter-spacing: .06em; line-height: 1.65; color: rgba(244,235,216,.92); text-shadow: 0 2px 12px #000; transition: opacity 260ms ease; }
  .wx-tip::before { content: '小提示 · '; color: rgba(232,201,138,.86); letter-spacing: .14em; }
  .wx-tip.swap { opacity: 0; }
  .wx-track { position: relative; height: 14px; }
  .wx-bar { position: absolute; left: 0; right: 0; top: 6px; height: 3px; border-radius: 3px; background: rgba(255,255,255,.16); overflow: hidden; }
  .wx-bar i { display: block; height: 100%; width: 0%; background: linear-gradient(90deg, #b98d52, #f4dfae); box-shadow: 0 0 12px rgba(240,215,154,.55); }
  .wx-runner { position: absolute; top: -10px; left: 0%; width: 22px; height: 28px; transform: translateX(-50%); color: #f6e6bf; filter: drop-shadow(0 2px 4px rgba(0,0,0,.7)); animation: wxRun .52s steps(2) infinite; }
  .wx-runner svg { width: 100%; height: 100%; display: block; }
  .wx-meta { display: flex; justify-content: space-between; align-items: center; margin-top: 8px; font-family: "PingFang SC", "Microsoft YaHei", sans-serif; font-size: 11px; letter-spacing: .14em; color: rgba(232,201,138,.72); }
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
  const art = pickWaitArt(3);
  const frameHtml = art.map((a, i) => {
    const portrait = a.p ? `<source media="(orientation: portrait)" srcset="${a.p}">` : '';
    return `<div class="wx-frame${i === 0 ? ' on' : ''}" data-i="${i}"><picture>${portrait}<img src="${a.w}" alt="" decoding="async"${i === 0 ? ' fetchpriority="high"' : ''} loading="${i === 0 ? 'eager' : 'lazy'}"></picture></div>`;
  }).join('');
  root.innerHTML = `
    <div class="wx-bg" aria-hidden="true">${frameHtml}</div>
    <div class="wx-shade" aria-hidden="true"></div>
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
  const customTips = opts.tips && opts.tips.length ? opts.tips : null;
  let ti = 0;
  active.tipT = setInterval(() => {
    if (!tipEl) return;
    let next = '';
    if (customTips) { ti = (ti + 1) % customTips.length; next = customTips[ti]; }
    else next = nextTip();
    if (next === tipEl.textContent) return;
    tipEl.classList.add('swap');
    setTimeout(() => { tipEl.textContent = next; stats.tip = next; tipEl.classList.remove('swap'); }, 240);
  }, 3200);
  return stats;
}
if (typeof window !== 'undefined') {
  window.__lxWaitApi = { showWait, hideWait, WAIT_TIPS, WAIT_ART };
}

/* 把已有 #lx-boot（scenes 加载页）装扮成同款等待页：进度条与跑步小人、小提示；主视觉保持 R-33 新视角图。
 * 不改 #lx-boot 的 ID / 进度账本（createLoader 仍走 #lx-boot-bar/#lx-boot-pct）。 */
export function decorateBoot(el) {
  if (typeof document === 'undefined' || !el) return;
  ensureWaitCss();
  el.classList.add('wx-boot');
  const art = el.querySelector('.lb-art');
  if (art && !art.dataset.wx) {
    /* R-33：启动屏保持 HTML 里的新视角横/竖主视觉，不再改写成 W7 keyart */
    art.dataset.wx = '1';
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
  /* R-33：启动屏（#lx-boot）现在固定用新视角图，不再轮换旧 W7 keyart；过场等待页 showWait 仍用 WAIT_ART。 */
}