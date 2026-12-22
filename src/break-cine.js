/* 灵墟 · W7-D5 破境试炼演出层（可复用）
 * ------------------------------------------------------------
 * 调用点只传「结果 + 文案」，不写任何时长：
 *   - 四境四段编排（练气→筑基 / 筑基→金丹 / 金丹→元婴 / 元婴→化神）
 *   - 每段：天地异象、人物姿态、文案落款、音效与停顿
 *   - 硬上限：任何模式遮挡输入不超过 BREAK_CINE_MAX_BLOCK_MS（5 秒）
 *   - 随时可点 / 空格 / Esc 跳过；自动关闭后立刻归还输入
 *   - reduceMotion / 低画质：等效但克制的静态版本（信息全在、无闪白、无动效）
 *   - 闪白可单独关掉（settings.flash === false），减少动效 / 低画质也会自动跳过闪白
 * 本模块不碰路由、存档 key、判定逻辑。
 */
import { sfx as playSfx } from './audio.js';
import { readSettings, motionReduced } from './settings.js';

export const BREAK_CINE_MAX_BLOCK_MS = 5000;
export const BREAK_CINE_SKIPPABLE = true;

/* 正常节奏：全部按总时长比例落拍，换段只改总时长，不散落魔法数。 */
export const BREAK_CINE_BEATS = Object.freeze({
  omen: 0.05,
  impact: 0.18,
  title: 0.30,
  line: 0.46,
  gains: 0.60,
  seal: 0.74,
  close: 1,
});

/* 克制版本：不闪白、不抖云、不逐拍动画；信息一次给全，只留两次轻音与停顿。 */
export const BREAK_CINE_RESTRAINED_BEATS = Object.freeze({
  impact: 0.06,
  seal: 0.30,
  close: 1,
});

/* 四境编排表。durations 单位 ms；都 ≤ 5000，调用点不再写死时长。 */
export const BREAK_CINE_SEGMENTS = Object.freeze([
  {
    id: 'zhuji',
    from: '练气',
    to: '筑基',
    targetRealm: 1,
    motif: 'dawn',
    pose: 'rise',
    failPose: 'kneel',
    omen: '云开见山，晨光落阶',
    failOmen: '云未开，关未过',
    inscription: '灵墟 · 岁在{year} · 筑基初成',
    failInscription: '灵墟 · 岁在{year} · 此关未开',
    seal: '筑基',
    failSeal: '未成',
    bg: './assets/scenes/cave-v3.webp',
    omenBg: './assets/scenes/keyart-v3-a.jpg',
    sfx: { intro: 'fog', omen: 'ascend', impact: 'break_ok', failImpact: 'break_fail', seal: 'seal' },
    durations: { success: 4000, fail: 4400, restrained: 3000 },
  },
  {
    id: 'jindan',
    from: '筑基',
    to: '金丹',
    targetRealm: 2,
    motif: 'thunder',
    pose: 'point',
    failPose: 'kneel',
    omen: '雷云聚顶，丹光冲霄',
    failOmen: '雷云未散，丹未成',
    inscription: '灵墟 · 岁在{year} · 金丹初结',
    failInscription: '灵墟 · 岁在{year} · 此关未开',
    seal: '金丹',
    failSeal: '未成',
    bg: './assets/scenes/tribulation-v3.webp',
    omenBg: './assets/scenes/keyart-v3-c.webp',
    sfx: { intro: 'fog', omen: 'trib_thunder', impact: 'break_ok', failImpact: 'break_fail', seal: 'seal' },
    durations: { success: 4300, fail: 4700, restrained: 3100 },
  },
  {
    id: 'yuanying',
    from: '金丹',
    to: '元婴',
    targetRealm: 3,
    motif: 'demon',
    pose: 'stand',
    failPose: 'kneel',
    omen: '心魔叩关，婴火照夜',
    failOmen: '心魔未退，婴未出',
    inscription: '灵墟 · 岁在{year} · 元婴出窍',
    failInscription: '灵墟 · 岁在{year} · 此关未开',
    seal: '元婴',
    failSeal: '未成',
    bg: './assets/scenes/realm-v3.webp',
    omenBg: './assets/scenes/keyart-v3-c.webp',
    sfx: { intro: 'fog', omen: 'heart', impact: 'trib_thunder', failImpact: 'break_fail', seal: 'seal' },
    durations: { success: 4500, fail: 4800, restrained: 3200 },
  },
  {
    id: 'huashen',
    from: '元婴',
    to: '化神',
    targetRealm: 4,
    motif: 'sword',
    pose: 'ascend',
    failPose: 'kneel',
    omen: '剑光裂云，神与道合',
    failOmen: '剑光未起，道未合',
    inscription: '灵墟 · 岁在{year} · 化神合道',
    failInscription: '灵墟 · 岁在{year} · 此关未开',
    seal: '化神',
    failSeal: '未成',
    bg: './assets/scenes/keyart-v3-a.jpg',
    omenBg: './assets/scenes/keyart-v3-c.webp',
    sfx: { intro: 'fog', omen: 'slash', impact: 'ascend', failImpact: 'break_fail', seal: 'seal' },
    durations: { success: 4600, fail: 4800, restrained: 3200 },
  },
]);

function clampInt(v, lo, hi, fallback) {
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(lo, Math.min(hi, Math.round(n)));
}

/** 纯数据计划：测试与浏览器共用；不碰 DOM。 */
export function buildBreakCinePlan(opts = {}) {
  const ok = opts.ok !== false;
  const realmIndex = clampInt(
    opts.realmBefore != null ? opts.realmBefore : (Number(opts.targetRealm) || 1) - 1,
    0,
    BREAK_CINE_SEGMENTS.length - 1,
    0
  );
  const seg = BREAK_CINE_SEGMENTS[realmIndex];
  const settings = opts.settings || {};
  const reduced = opts.reduced != null
    ? !!opts.reduced
    : !!(opts.reduceMotion || motionReduced());
  const lowQuality = opts.lowQuality != null
    ? !!opts.lowQuality
    : settings.quality === 'low';
  const flashAllowed = opts.flash != null ? !!opts.flash : settings.flash !== false;
  const restrained = reduced || lowQuality;
  const flash = flashAllowed && !restrained;
  const rawMs = restrained
    ? seg.durations.restrained
    : (ok ? seg.durations.success : seg.durations.fail);
  const totalMs = Math.max(0, Math.min(BREAK_CINE_MAX_BLOCK_MS, Math.round(rawMs)));
  const frac = restrained ? BREAK_CINE_RESTRAINED_BEATS : BREAK_CINE_BEATS;
  const at = (f) => Math.max(0, Math.min(totalMs, Math.round(totalMs * f)));
  const impactSfx = ok ? seg.sfx.impact : seg.sfx.failImpact;
  const beats = restrained
    ? [
        { at: 0, kind: 'enter' },
        { at: at(frac.impact), kind: 'impact', sfx: impactSfx },
        { at: at(frac.seal), kind: 'seal', sfx: seg.sfx.seal },
        { at: totalMs, kind: 'close' },
      ]
    : [
        { at: 0, kind: 'enter', sfx: seg.sfx.intro },
        { at: at(frac.omen), kind: 'omen', sfx: seg.sfx.omen },
        { at: at(frac.impact), kind: 'impact', sfx: impactSfx, flash },
        { at: at(frac.title), kind: 'title', sfx: ok ? 'ascend' : null },
        { at: at(frac.line), kind: 'line' },
        { at: at(frac.gains), kind: 'gains' },
        { at: at(frac.seal), kind: 'seal', sfx: seg.sfx.seal },
        { at: totalMs, kind: 'close' },
      ];
  const year = opts.year != null && Number.isFinite(Number(opts.year)) ? String(Math.round(Number(opts.year))) : '';
  const inscriptionTpl = ok ? seg.inscription : seg.failInscription;
  return {
    ok,
    realmIndex,
    segment: seg,
    reduced,
    lowQuality,
    restrained,
    flash,
    totalMs,
    blockingMs: totalMs,
    skippable: BREAK_CINE_SKIPPABLE,
    pose: ok ? seg.pose : seg.failPose,
    omen: ok ? seg.omen : seg.failOmen,
    inscription: inscriptionTpl.replace('{year}', year),
    seal: ok ? seg.seal : seg.failSeal,
    beats,
  };
}

const ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ESC_MAP[c]);

function figureSvg() {
  const head = (cy = 56) => `<circle class="fig-head" cx="120" cy="${cy}" r="18"/>
    <path class="fig-knot" d="M112 ${cy - 14} Q120 ${cy - 36} 128 ${cy - 14} Z"/>`;
  return `<svg viewBox="0 0 240 380" aria-hidden="true" focusable="false">
    <g class="fig fig-sit">
      <ellipse class="fig-shadow" cx="120" cy="348" rx="74" ry="10"/>
      ${head(82)}
      <path class="fig-robe" d="M108 98 L132 98 L146 136 Q120 146 94 136 Z"/>
      <path class="fig-robe" d="M76 206 Q86 132 120 124 Q154 132 164 206 Z"/>
      <path class="fig-robe" d="M48 246 Q120 214 192 246 Q198 268 174 270 L66 270 Q42 268 48 246 Z"/>
      <path class="fig-line" d="M86 164 Q62 202 88 238"/>
      <path class="fig-line" d="M154 164 Q178 202 152 238"/>
      <path class="fig-line" d="M130 68 Q162 84 186 66"/>
    </g>
    <g class="fig fig-rise">
      <ellipse class="fig-shadow" cx="120" cy="348" rx="62" ry="10"/>
      ${head(56)}
      <path class="fig-robe" d="M108 72 L132 72 L148 130 Q120 142 92 130 Z"/>
      <path class="fig-robe" d="M84 128 Q120 106 156 128 L184 326 Q120 352 56 326 Z"/>
      <path class="fig-line" d="M90 142 Q66 200 80 250"/>
      <path class="fig-line" d="M150 142 Q174 200 160 250"/>
      <path class="fig-line" d="M130 48 Q162 64 186 46"/>
    </g>
    <g class="fig fig-point">
      <ellipse class="fig-shadow" cx="120" cy="348" rx="62" ry="10"/>
      ${head(56)}
      <path class="fig-robe" d="M108 72 L132 72 L148 130 Q120 142 92 130 Z"/>
      <path class="fig-robe" d="M84 128 Q120 106 156 128 L184 326 Q120 352 56 326 Z"/>
      <path class="fig-line" d="M92 144 Q68 204 84 254"/>
      <path class="fig-line" d="M148 140 Q178 108 190 62"/>
      <path class="fig-sword" d="M190 62 L208 4"/>
      <path class="fig-line" d="M178 64 L202 58"/>
      <path class="fig-line" d="M130 48 Q164 62 190 42"/>
    </g>
    <g class="fig fig-stand">
      <ellipse class="fig-shadow" cx="120" cy="348" rx="62" ry="10"/>
      ${head(56)}
      <path class="fig-robe" d="M108 72 L132 72 L148 130 Q120 142 92 130 Z"/>
      <path class="fig-robe" d="M84 128 Q120 106 156 128 L180 326 Q120 350 60 326 Z"/>
      <path class="fig-line" d="M88 146 Q74 204 88 248"/>
      <path class="fig-line" d="M152 146 Q166 204 152 248"/>
      <path class="fig-sword" d="M186 128 L186 326"/>
      <path class="fig-line" d="M176 128 L196 128"/>
      <path class="fig-line" d="M130 48 Q160 64 184 48"/>
    </g>
    <g class="fig fig-ascend">
      <ellipse class="fig-shadow" cx="120" cy="358" rx="76" ry="8" opacity=".45"/>
      ${head(48)}
      <path class="fig-robe" d="M108 64 L132 64 L148 122 Q120 134 92 122 Z"/>
      <path class="fig-robe" d="M82 120 Q120 98 158 120 L206 306 Q120 346 34 306 Z"/>
      <path class="fig-line" d="M84 136 Q52 196 72 250"/>
      <path class="fig-line" d="M156 136 Q188 196 168 250"/>
      <path class="fig-sword" d="M52 334 L188 334"/>
      <path class="fig-line" d="M130 40 Q170 58 204 34"/>
      <path class="fig-line" d="M110 42 Q74 58 38 38"/>
    </g>
    <g class="fig fig-kneel">
      <ellipse class="fig-shadow" cx="120" cy="350" rx="72" ry="10"/>
      ${head(96)}
      <path class="fig-robe" d="M108 112 L132 112 L146 148 Q120 158 94 148 Z"/>
      <path class="fig-robe" d="M76 214 Q90 146 120 138 Q152 146 164 214 L190 330 Q120 356 50 330 Z"/>
      <path class="fig-line" d="M84 174 Q64 238 86 286"/>
      <path class="fig-line" d="M154 176 Q174 240 152 288"/>
      <path class="fig-sword" d="M190 112 L190 330"/>
      <path class="fig-line" d="M130 84 Q158 96 178 82"/>
    </g>
  </svg>`;
}

function renderHtml(plan, opts) {
  const seg = plan.segment;
  const ok = plan.ok;
  const gains = Array.isArray(opts.gains) ? opts.gains : [];
  const kicker = opts.kicker || (ok ? '出 关' : '出 关 · 未 成');
  const title = opts.title || (ok ? seg.to : '未成');
  const line = opts.line || '';
  const meta = [];
  if (opts.modeName) meta.push(opts.modeName);
  if (opts.successPct != null && Number.isFinite(Number(opts.successPct))) meta.push(`成算 ${Math.round(Number(opts.successPct))}%`);
  if (opts.year != null && Number.isFinite(Number(opts.year))) meta.push(`第 ${Math.round(Number(opts.year))} 年`);
  if (opts.heartDemon) meta.push(`心魔 ${opts.heartDemon}`);
  const motifLabel = ok ? '天 地 异 象' : '天 地 未 应';
  return `<div class="bc-bg" style="background-image:url('${esc(seg.bg)}')"></div>
    <div class="bc-bg bc-omen-bg" style="background-image:url('${esc(seg.omenBg)}')"></div>
    <div class="bc-sky">
      <div class="bc-cloud-layer"></div>
      <div class="bc-rays"></div>
      <div class="bc-swordlight"></div>
      <div class="bc-demon"><i></i><i></i></div>
      <svg class="bc-bolt bc-bolt-a" viewBox="0 0 400 600" preserveAspectRatio="none" aria-hidden="true"><path d="M214 0 L168 212 L242 196 L142 436 L216 404 L172 600"/></svg>
      <svg class="bc-bolt bc-bolt-b" viewBox="0 0 400 600" preserveAspectRatio="none" aria-hidden="true"><path d="M330 40 L292 196 L346 190 L276 370 L322 360 L294 520"/></svg>
    </div>
    <div class="bc-vignette"></div>
    <div class="bc-figure" data-pose="${plan.restrained ? esc(plan.pose) : 'sit'}">${figureSvg()}</div>
    <div class="bc-flash"></div>
    <div class="bc-inner">
      <div class="bc-omen-label">${motifLabel} · ${esc(plan.omen)}</div>
      <div class="bc-kicker">${esc(kicker)}</div>
      <div class="bc-rank">${esc(title)}</div>
      <div class="bc-line">${esc(line)}</div>
      <div class="bc-gains">${gains.map((g, gi) => `<div class="bc-gain" style="--gi:${gi}">${esc(g[0])}<b>${esc(g[1])}</b></div>`).join('')}</div>
      <div class="bc-meta">${esc(meta.join(' · '))}</div>
    </div>
    <div class="bc-inscription">
      <div class="bc-inscribe">${esc(plan.inscription)}</div>
      <div class="bc-seal">${esc(plan.seal)}</div>
    </div>
    <button class="bc-skip" type="button" aria-label="跳过破境演出">跳过 · 点一下 / 空格</button>`;
}

/** 播放破境演出；返回 { plan, close }。done 只会调用一次。 */
export function playBreakthroughCine(opts = {}, done) {
  if (typeof document === 'undefined' || !document.body) {
    if (done) done();
    return null;
  }
  const settings = opts.settings || readSettings();
  const plan = buildBreakCinePlan({ ...opts, settings });
  const seg = plan.segment;

  document.getElementById('break-cine')?.remove();
  document.querySelectorAll('.lifefx-num, .lifefx-vig').forEach((x) => x.remove());
  document.getElementById('toast')?.classList.remove('show');

  const el = document.createElement('div');
  el.id = 'break-cine';
  el.className = `bc-motif-${seg.motif}${plan.ok ? '' : ' fail'}${plan.restrained ? ' restrained' : ''}`;
  el.dataset.realm = seg.id;
  el.dataset.motif = seg.motif;
  el.dataset.mode = opts.mode || 'steady';
  el.dataset.flash = plan.flash ? 'on' : 'off';
  el.dataset.reduced = plan.reduced ? '1' : '0';
  el.dataset.low = plan.lowQuality ? '1' : '0';
  el.dataset.blockMs = String(plan.blockingMs);
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-label', plan.ok ? `破境成功 · ${seg.to}` : `破境未成 · ${seg.from}`);
  el.innerHTML = renderHtml(plan, opts);
  document.body.appendChild(el);
  const flashEl = el.querySelector('.bc-flash');
  const figure = el.querySelector('.bc-figure');
  const raf = typeof requestAnimationFrame === 'function'
    ? requestAnimationFrame
    : (fn) => setTimeout(fn, 16);
  raf(() => el.classList.add('on'));

  let closed = false;
  const timers = [];
  const schedule = (fn, ms) => {
    const t = setTimeout(fn, Math.max(0, ms));
    timers.push(t);
    return t;
  };
  const clearTimers = () => {
    while (timers.length) clearTimeout(timers.pop());
  };
  const triggerFlash = () => {
    if (!plan.flash || !flashEl) return;
    flashEl.classList.remove('on');
    void flashEl.offsetWidth;
    flashEl.classList.add('on');
  };
  const showAllContent = () => {
    el.classList.add('omen-on', 'impact-on');
    el.querySelector('.bc-omen-label')?.classList.add('on');
    el.querySelector('.bc-kicker')?.classList.add('on');
    el.querySelector('.bc-rank')?.classList.add('on');
    el.querySelector('.bc-line')?.classList.add('on');
    el.querySelector('.bc-gains')?.classList.add('on');
    el.querySelector('.bc-inscription')?.classList.add('on');
    if (figure) figure.dataset.pose = plan.pose;
  };

  const shut = () => {
    if (closed) return;
    closed = true;
    clearTimers();
    el.style.pointerEvents = 'none';
    el.classList.add('out');
    document.removeEventListener('keydown', onKey, true);
    setTimeout(() => el.remove(), 420);
    if (done) done();
  };
  const onKey = (e) => {
    if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      e.stopPropagation();
      shut();
    }
  };

  if (plan.restrained) showAllContent();
  for (const beat of plan.beats) {
    if (beat.kind === 'close') {
      schedule(shut, beat.at);
      continue;
    }
    schedule(() => {
      if (closed) return;
      if (beat.kind === 'enter') {
        el.querySelector('.bc-kicker')?.classList.add('on');
        if (beat.sfx) playSfx(beat.sfx, true);
      } else if (beat.kind === 'omen') {
        el.classList.add('omen-on');
        el.querySelector('.bc-omen-label')?.classList.add('on');
        if (beat.sfx) playSfx(beat.sfx, true);
      } else if (beat.kind === 'impact') {
        el.classList.add('impact-on');
        if (figure) figure.dataset.pose = plan.pose;
        if (beat.flash) triggerFlash();
        if (beat.sfx) playSfx(beat.sfx, true);
      } else if (beat.kind === 'title') {
        el.querySelector('.bc-rank')?.classList.add('on');
        if (beat.sfx) playSfx(beat.sfx, true);
      } else if (beat.kind === 'line') {
        el.querySelector('.bc-line')?.classList.add('on');
      } else if (beat.kind === 'gains') {
        el.querySelector('.bc-gains')?.classList.add('on');
      } else if (beat.kind === 'seal') {
        el.querySelector('.bc-inscription')?.classList.add('on');
        if (beat.sfx) playSfx(beat.sfx, true);
      }
    }, beat.at);
  }

  el.addEventListener('click', (e) => {
    e.preventDefault();
    shut();
  });
  document.addEventListener('keydown', onKey, true);
  el.querySelector('.bc-skip')?.focus({ preventScroll: true });
  return { plan, close: shut };
}
