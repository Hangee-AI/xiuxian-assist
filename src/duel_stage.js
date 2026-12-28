/* 斗法舞台 · 复用后山遇兽 arena 的出手过程
 * ----------------------------------------------------------------------------
 * 和后山（迷雾森林）遇兽同一套手感：
 *   蓄力 → 冲步（残影）→ 刀光/火星/冲击 → 顿帧 → 震屏 → 飘字 → 受击后仰
 *   → 倒地；敌方用妖兽模型 / 人物立绘，玩家保留同一枚夜行人影。
 * 舞台只读调用方传进来的战斗结果，不持有、不修改任何规则状态。
 * 画布与 DOM 都挂在本层里；渲染后调用 attachDuelStage()，收场 detachDuelStage()。
 */
import { silhouette } from './arena.js';

const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const easeIn = (k) => k * k;
const easeOut = (k) => 1 - (1 - k) * (1 - k) * (1 - k);
const easeIO = (k) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);

let layer = null, wrapEl = null, arenaEl = null, canvas = null, ctx = null;
let me = null, foe = null;
let anims = [], parts = [];
let raf = 0, lastNow = 0, freezeUntil = 0;
let kickMag = 0, kickX = 0, kickY = 0;
let dpr = 1, cw = 0, ch = 0, ox = 0, oy = 0;
let onResize = null;
let destroyed = false;

const speed = () => (window.__duelSlow ? Math.max(.35, Math.min(6, +window.__duelSlow || 1)) : 1);
const wait = (ms) => new Promise((res) => {
  anims.push({ t: 0, ms: Math.max(1, ms * speed()), done: res });
});

function paintSlot(s) {
  if (!s || !s.el) return;
  s.el.style.transform = `translate3d(${s.tx.toFixed(1)}px, ${s.ty.toFixed(1)}px, 0) rotate(${s.rot}deg) scale(${s.sc.toFixed(3)})`;
  s.el.style.opacity = s.alpha < 0.999 ? String(clamp(s.alpha, 0, 1)) : '';
}

const KEYS = ['tx', 'ty', 'rot', 'sc', 'alpha'];
function slide(s, ms, to, ease = easeOut, opts = {}) {
  const from = {};
  for (const k of KEYS) from[k] = s[k];
  let nextGhost = 0;
  return new Promise((res) => {
    anims.push({
      t: 0,
      ms: Math.max(1, ms * speed()),
      done: res,
      frame: (raw) => {
        const k = ease(clamp(raw, 0, 1));
        for (const key of KEYS) {
          if (to[key] !== undefined) s[key] = from[key] + (to[key] - from[key]) * k;
        }
        if (opts.ghost && raw > nextGhost) {
          nextGhost = raw + 1 / (opts.ghost + 1);
          ghostOf(s);
        }
        paintSlot(s);
      },
    });
  });
}

function makeSlot(fig, art) {
  return { fig, el: art, tx: 0, ty: 0, rot: 0, sc: 1, alpha: 1, baseW: 0 };
}

/* ------------------------------ 挂场 / 卸场 ------------------------------ */
export function attachDuelStage(hostLayer, opts = {}) {
  detachDuelStage();
  destroyed = false;
  layer = hostLayer;
  wrapEl = layer.querySelector('.cd-wrap');
  arenaEl = layer.querySelector('.cd-arena');
  if (!wrapEl || !arenaEl) return null;
  const meFig = layer.querySelector('.cd-me-fig');
  const foeFig = layer.querySelector('.cd-foe-fig');
  const meArt = meFig && meFig.querySelector('.cd-fig-art');
  const foeArt = foeFig && foeFig.querySelector('.cd-fig-art');
  if (!meArt || !foeArt) return null;
  me = makeSlot(meFig, meArt);
  foe = makeSlot(foeFig, foeArt);

  const meWrap = meArt.querySelector('.cd-art-wrap');
  if (meWrap && !meWrap.querySelector('canvas.cd-sil')) {
    const cv = silhouette();
    cv.classList.add('cd-sil');
    cv.setAttribute('aria-hidden', 'true');
    meWrap.appendChild(cv);
  }
  if (foeArt.querySelector('img.cd-foe-art')) foeArt.classList.add('has-art');

  canvas = document.createElement('canvas');
  canvas.id = 'cd-fx';
  canvas.className = 'cd-fx';
  canvas.setAttribute('aria-hidden', 'true');
  arenaEl.appendChild(canvas);
  ctx = canvas.getContext('2d');
  anims = [];
  parts = [];
  freezeUntil = 0;
  kickMag = 0;
  kickX = 0;
  kickY = 0;
  layer.classList.remove('cd-frozen');
  resize();
  onResize = () => resize();
  addEventListener('resize', onResize);
  lastNow = performance.now();
  raf = requestAnimationFrame(tick);
  if (opts.entrance) entrance();
  return { layer, me, foe };
}

export function detachDuelStage() {
  destroyed = true;
  if (raf) cancelAnimationFrame(raf);
  raf = 0;
  if (onResize) { removeEventListener('resize', onResize); onResize = null; }
  anims = [];
  parts = [];
  if (layer) layer.classList.remove('cd-frozen');
  if (arenaEl) arenaEl.style.transform = '';
  if (ctx && canvas) {
    try { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height); } catch {}
  }
  me = null; foe = null;
  layer = null; wrapEl = null; arenaEl = null; canvas = null; ctx = null;
}

function resize() {
  if (!arenaEl || !canvas) return;
  const r = arenaEl.getBoundingClientRect();
  cw = Math.max(1, Math.round(r.width));
  ch = Math.max(1, Math.round(r.height));
  ox = r.left;
  oy = r.top;
  dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(cw * dpr);
  canvas.height = Math.round(ch * dpr);
  canvas.style.width = `${cw}px`;
  canvas.style.height = `${ch}px`;
}

const unit = () => clamp(Math.min(window.innerWidth / 1440, window.innerHeight / 900), 0.62, 1.25);

/* ------------------------------- 时钟与震屏 ------------------------------- */
function tick(now) {
  if (!layer || destroyed) return;
  if (window.__pauseRender) {
    layer.classList.add('cd-frozen');
    raf = requestAnimationFrame(tick);
    return;
  }
  const real = Math.min(48, Math.max(0, now - lastNow));
  lastNow = now;
  const dt = now < freezeUntil ? 0 : real;
  layer.classList.toggle('cd-frozen', dt === 0);
  for (let i = anims.length - 1; i >= 0; i -= 1) {
    const a = anims[i];
    a.t += dt;
    const k = clamp(a.t / a.ms, 0, 1);
    if (a.frame) a.frame(k);
    if (k >= 1) { anims.splice(i, 1); a.done(); }
  }
  advance(dt);
  if (dt > 0) {
    kickMag *= Math.exp(-dt / 58);
    if (kickMag < 0.15) kickMag = 0;
    const a = Math.random() * Math.PI * 2;
    kickX = Math.cos(a) * kickMag;
    kickY = Math.sin(a) * kickMag * 0.55;
  }
  if (arenaEl) {
    arenaEl.style.transform = kickMag > 0.2 ? `translate3d(${kickX.toFixed(1)}px, ${kickY.toFixed(1)}px, 0)` : '';
  }
  paint();
  raf = requestAnimationFrame(tick);
}

/* -------------------------------- 位置与命中点 -------------------------------- */
function pointOf(s, yRatio = 0.42) {
  const el = s && s.el;
  if (!el) return { x: window.innerWidth / 2, y: window.innerHeight * 0.45 };
  const b = el.getBoundingClientRect();
  return { x: b.left + b.width * 0.5, y: b.top + b.height * yRatio };
}

function gapToFoe() {
  if (!me || !foe) return 0;
  const m = me.el.getBoundingClientRect();
  const f = foe.el.getBoundingClientRect();
  return (f.left + f.width * 0.30) - (m.left + m.width * 0.56);
}

function gapToMe() {
  if (!me || !foe) return 0;
  const m = me.el.getBoundingClientRect();
  const f = foe.el.getBoundingClientRect();
  return (m.left + m.width * 0.68) - (f.left + f.width * 0.42);
}

/* -------------------------------- 浮字 / 命中反馈 -------------------------------- */
function markBleed(s) {
  if (!s || !s.fig) return;
  s.fig.classList.add('cd-bleed');
  setTimeout(() => { if (s.fig) s.fig.classList.remove('cd-bleed'); }, 900);
}

function hurtVignette() {
  const v = layer && layer.querySelector('#cd-vig');
  if (!v) return;
  v.classList.remove('on');
  void v.offsetWidth;
  v.classList.add('on');
  setTimeout(() => v.classList.remove('on'), 380);
}

function kick(mag) { kickMag = Math.max(kickMag, mag * unit()); }
function freezeFor(ms) { freezeUntil = performance.now() + ms; }

/* -------------------------------- 敌方命中我 -------------------------------- */
function woundMe(info) {
  const p = pointOf(me, 0.42);
  if (info.blocked) {
    ring(me, { r0: 8, r1: 26, color: '160,205,235', life: 430, width: 2.4 });
    windFx(p.x, p.y);
    number(me, '护体挡下', 'soft');
    dust(p.x, p.y + 46 * unit(), 6);
    kick(7);
    freezeFor(55);
    return;
  }
  const dmg = info.meDmg || 0;
  spark(p.x, p.y, { n: 12, color: '255,110,90', speed: 1 });
  burst(p.x, p.y, 0.95 * unit());
  dust(p.x, p.y + 44 * unit(), 7);
  kick(dmg > 0 ? 19 : 12);
  freezeFor(dmg > 0 ? 110 : 60);
  if (dmg > 0) number(me, `−${dmg}`, 'hurt');
  reel(me, false);
  markBleed(me);
  hurtVignette();
}

/* -------------------------------- 我命中敌 -------------------------------- */
function contactFoe(hit, ctx = {}) {
  const foeTint = { beast: '255,150,100', realm: '205,205,215', undead: '228,222,200', tribulation: '190,215,250', demon: '255,120,140' }[ctx.kind] || '255,150,100';
  const p = pointOf(foe, 0.40);
  const crit = !!hit.crit;
  const color = ctx.color || foeTint;
  if (hit.foeDmg > 0 || hit.foeShieldLoss > 0) {
    const rot = ctx.rot !== undefined ? ctx.rot : -0.32;
    slash(p.x, p.y, { crit, rot, color: ctx.slashColor });
    if (crit) slash(p.x, p.y, { crit: true, rot: rot + 1.05, color: '255,205,150' });
    spark(p.x, p.y, { n: crit ? 26 : 15, color, speed: crit ? 1.35 : 1 });
    burst(p.x, p.y, (crit ? 1.5 : 1) * unit(), color);
    kick(crit ? 24 : 13);
    freezeFor(crit ? 145 : 95);
    if (hit.foeDmg > 0) number(foe, `−${hit.foeDmg}`, crit ? 'crit' : '');
    else number(foe, `护体 −${hit.foeShieldLoss}`, 'soft');
    reel(foe, crit);
    markBleed(foe);
    if (!ctx.quiet) sinkFoe(hit);
  } else if (ctx.counter) {
    burst(p.x, p.y, 1.1 * unit(), '160,226,180');
    number(foe, '拆招', 'soft');
    kick(14);
    freezeFor(90);
  }
}

function sinkFoe(hit) {
  if (!foe || !foe.fig) return;
  foe.fig.classList.add('cd-bleed');
  setTimeout(() => { if (foe && foe.fig) foe.fig.classList.remove('cd-bleed'); }, 650);
}

function number(s, text, cls = '') {
  const p = pointOf(s, 0.40);
  if (!wrapEl) return;
  const d = document.createElement('div');
  d.className = `cd-num-fly ${cls}`;
  d.textContent = text;
  d.style.left = `${p.x}px`;
  d.style.top = `${p.y}px`;
  wrapEl.appendChild(d);
  setTimeout(() => d.remove(), 1050);
}

/* -------------------------------- 粒子系统 -------------------------------- */
function P(o) {
  o.t = 0;
  parts.push(o);
  if (parts.length > 420) parts.splice(0, parts.length - 420);
}

function spark(x, y, o = {}) {
  const n = o.n || 12;
  const sp = o.speed || 1;
  for (let i = 0; i < n; i += 1) {
    const a = Math.random() * Math.PI * 2;
    const v = (130 + Math.random() * (o.fast ? 460 : 320)) * sp * unit();
    P({ k: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90 * unit(), life: 320 + Math.random() * 280, c: o.color || '255,170,120', w: 1 + Math.random() * 1.8 });
  }
}

function dust(x, y, n = 10) {
  const u = unit();
  for (let i = 0; i < n; i += 1) {
    P({
      k: 'dust', x: x + (Math.random() - 0.5) * 90 * u, y: y + Math.random() * 24 * u,
      r: (8 + Math.random() * 24) * u, life: 420 + Math.random() * 320, a: 0.14 + Math.random() * 0.16,
      vx: (Math.random() - 0.5) * 60 * u, vy: -(8 + Math.random() * 20) * u,
    });
  }
}

function slash(x, y, o = {}) {
  const u = unit();
  P({ k: 'slash', x, y, rot: o.rot || -0.32, life: o.crit ? 390 : 310, big: !!o.crit, c: o.color || (o.crit ? '255,236,206' : '255,250,238'), u });
}

function ring(s, o = {}) {
  const p = pointOf(s, 0.6);
  P({
    k: 'ring', x: p.x, y: o.y || p.y + 20 * unit(), r0: (o.r0 || 8) * unit(), r1: (o.r1 || 26) * unit(),
    life: o.life || 520, c: o.color || '216,184,119', w: o.width || 1.8, ticks: o.ticks || 0, sink: !!o.sink,
  });
}

function burst(x, y, scale = 1, color = '255,220,170') {
  P({ k: 'burst', x, y, life: 240, s: scale, c: color });
}

function windFx(x, y) {
  P({ k: 'wind', x, y, life: 240 });
}

function ghostOf(s) {
  if (!s || !s.el) return;
  const inner = s.el.querySelector('.cd-sil') || s.el.querySelector('.cd-foe-art');
  if (!inner) return;
  const b = inner.getBoundingClientRect();
  if (b.width < 2 || b.height < 2) return;
  if (inner.tagName === 'IMG' && (!inner.complete || !inner.naturalWidth)) return;
  P({ k: 'ghost', src: inner, x: b.left, y: b.top, w: b.width, h: b.height, life: s === me ? 200 : 170, rot: s.rot, me: s === me });
}

function motes(x, y, o = {}) {
  const u = unit();
  for (let i = 0; i < (o.n || 10); i += 1) {
    P({
      k: 'mote', x: x + (Math.random() - 0.5) * 120 * u, y: y + Math.random() * 60 * u,
      life: 700 + Math.random() * 480, r: (1.4 + Math.random() * 2.4) * u,
      c: o.color || '150,220,150', vy: -(34 + Math.random() * 40) * u, wob: Math.random() * 6,
    });
  }
}

function projectile(from, to, kind = 'paper') {
  const a = pointOf(from, 0.34);
  const b = pointOf(to, 0.38);
  P({ k: 'proj', kind, x: a.x, y: a.y - 12 * unit(), x1: a.x, y1: a.y - 12 * unit(), x2: b.x, y2: b.y, ms: 260, life: 280, c: kind === 'fire' ? '255,150,90' : '255,200,140' });
}

function wave(from, to, color = '216,184,119') {
  const a = pointOf(from, 0.42);
  const b = pointOf(to, 0.42);
  P({ k: 'wave', x1: a.x, x2: b.x, y: a.y + 26 * unit(), life: 360, c: color });
}

function bolt(x) {
  P({ k: 'bolt', x, life: 210, w: 2.8, c: '205,230,255', seed: Math.random() * 100 });
  P({ k: 'bolt', x: x + 26 * unit(), life: 160, w: 1.4, c: '180,215,250', seed: Math.random() * 100 });
}

function advance(dt) {
  if (dt <= 0) return;
  const u = unit();
  for (let i = parts.length - 1; i >= 0; i -= 1) {
    const p = parts[i];
    p.t += dt;
    if (p.k === 'spark') {
      p.x += (p.vx * dt) / 1000;
      p.y += (p.vy * dt) / 1000;
      p.vy += 880 * u * (dt / 1000);
    } else if (p.k === 'dust') {
      p.x += (p.vx * dt) / 1000;
      p.y += (p.vy * dt) / 1000;
    } else if (p.k === 'mote') {
      p.y += (p.vy * dt) / 1000;
      p.x += Math.sin((p.t / 240) + p.wob) * 0.18 * u;
      p.vy *= Math.exp(-dt / 1800);
    } else if (p.k === 'proj') {
      p.rot += dt * 0.012;
    }
    if (p.t >= p.life) parts.splice(i, 1);
  }
}

function paint() {
  if (!ctx || !canvas) return;
  ctx.setTransform(dpr, 0, 0, dpr, -ox * dpr, -oy * dpr);
  ctx.clearRect(ox, oy, cw, ch);
  if (!parts.length) return;
  const u = unit();
  for (const p of parts) {
    const k = clamp(p.t / p.life, 0, 1);
    const alpha = 1 - k;
    ctx.save();
    if (p.k === 'dust') {
      ctx.globalAlpha = p.a * alpha;
      ctx.fillStyle = 'rgba(190,170,140,1)';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * (0.6 + k * 0.9), 0, Math.PI * 2);
      ctx.fill();
    } else if (p.k === 'spark') {
      const a = alpha * 0.95;
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = `rgba(${p.c},${a.toFixed(3)})`;
      ctx.shadowColor = `rgba(${p.c},${a.toFixed(3)})`;
      ctx.shadowBlur = 8 * u;
      ctx.lineWidth = p.w * u;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - (p.vx * 0.022), p.y - (p.vy * 0.022));
      ctx.stroke();
    } else if (p.k === 'slash') {
      const a = Math.pow(1 - k, 0.65);
      const r = (p.big ? 128 : 96) * u * (0.84 + k * 0.3);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.lineCap = 'round';
      // 先压一层暗边，白闪/亮底上也看得见刀光
      ctx.strokeStyle = `rgba(28,12,6,${(a * 0.62).toFixed(3)})`;
      ctx.lineWidth = (p.big ? 15 : 11) * u * (1 - k * 0.3);
      ctx.beginPath();
      ctx.arc(-8 * u, 8 * u, r, -1.24, 0.34);
      ctx.stroke();
      ctx.globalCompositeOperation = 'lighter';
      ctx.shadowColor = `rgba(${p.c},${(a * 0.95).toFixed(3)})`;
      ctx.shadowBlur = (p.big ? 30 : 20) * u;
      ctx.strokeStyle = `rgba(${p.c},${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(-8 * u, 8 * u, r, -1.24, 0.34);
      ctx.lineWidth = (p.big ? 9 : 6) * u * (1 - k * 0.3);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-8 * u, 8 * u, r * 0.74, -1.18, 0.26);
      ctx.lineWidth = (p.big ? 3 : 2) * u;
      ctx.globalAlpha = a * 0.8;
      ctx.stroke();
      // 一道穿过目标的斜切亮线
      const len = (p.big ? 210 : 164) * u;
      const lg = ctx.createLinearGradient(-len, 0, len, 0);
      lg.addColorStop(0, 'rgba(255,246,224,0)');
      lg.addColorStop(0.42, `rgba(255,246,224,${(a * 0.85).toFixed(3)})`);
      lg.addColorStop(0.58, `rgba(255,255,255,${a.toFixed(3)})`);
      lg.addColorStop(1, 'rgba(255,220,160,0)');
      ctx.globalAlpha = a;
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.moveTo(-len, 0);
      ctx.lineTo(-len * 0.5, -3.5 * u);
      ctx.lineTo(len, 1.5 * u);
      ctx.lineTo(len * 0.5, 3.5 * u);
      ctx.closePath();
      ctx.fill();
    } else if (p.k === 'ring') {
      const rr = p.sink ? p.r0 + (p.r1 - p.r0) * k : p.r0 + (p.r1 - p.r0) * easeOut(k);
      ctx.translate(p.x, p.y);
      ctx.scale(1, 0.36);
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = alpha * 0.9;
      ctx.strokeStyle = `rgba(${p.c},1)`;
      ctx.shadowColor = `rgba(${p.c},.8)`;
      ctx.shadowBlur = 12 * u;
      ctx.lineWidth = p.w * u;
      ctx.beginPath();
      ctx.arc(0, 0, rr, 0, Math.PI * 2);
      ctx.stroke();
      if (p.ticks) {
        ctx.lineWidth = Math.max(1, p.w * 0.7) * u;
        for (let i = 0; i < p.ticks; i += 1) {
          const ang = (i / p.ticks) * Math.PI * 2 + k * 0.8;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang) * rr * 0.72, Math.sin(ang) * rr * 0.72);
          ctx.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
          ctx.stroke();
        }
      }
    } else if (p.k === 'burst') {
      const r = (18 + 86 * easeOut(k)) * u * p.s;
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
      g.addColorStop(0, `rgba(255,248,228,${(alpha * 0.95).toFixed(3)})`);
      g.addColorStop(0.32, `rgba(${p.c},${(alpha * 0.55).toFixed(3)})`);
      g.addColorStop(1, 'rgba(255,200,130,0)');
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(${p.c},${(alpha * 0.8).toFixed(3)})`;
      ctx.lineWidth = 1.6 * u;
      for (let i = 0; i < 10; i += 1) {
        const a = (i / 10) * Math.PI * 2 + k * 0.6;
        const r0 = r * 0.35, r1 = r * (0.9 + (i % 2) * 0.35);
        ctx.beginPath();
        ctx.moveTo(p.x + Math.cos(a) * r0, p.y + Math.sin(a) * r0);
        ctx.lineTo(p.x + Math.cos(a) * r1, p.y + Math.sin(a) * r1);
        ctx.stroke();
      }
    } else if (p.k === 'ghost') {
      try {
        ctx.globalAlpha = 0.16 * Math.pow(1 - k, 0.75);
        ctx.translate(p.x + p.w / 2, p.y + p.h / 2);
        ctx.rotate((p.rot * Math.PI) / 180);
        ctx.drawImage(p.src, -p.w / 2, -p.h / 2, p.w, p.h);
        if (p.me) {
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha *= 0.25;
          ctx.fillStyle = 'rgba(140,185,235,1)';
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        }
      } catch {}
    } else if (p.k === 'bolt') {
      const x = p.x;
      const y1 = p.y;
      const y0 = (oy || 0) - 10;
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = `rgba(${p.c},1)`;
      ctx.shadowColor = `rgba(${p.c},.95)`;
      ctx.shadowBlur = 20 * u;
      ctx.lineWidth = p.w * u;
      ctx.beginPath();
      let yy = y0;
      let first = true;
      let idx = 0;
      while (yy < y1) {
        const seg = (y1 - y0) / 7;
        const xx = x + Math.sin((idx * 2.3) + p.seed) * 26 * u * (0.4 + 0.6 * Math.sin(k * Math.PI));
        if (first) { ctx.moveTo(xx, yy); first = false; } else ctx.lineTo(xx, yy);
        yy += seg;
        idx += 1;
      }
      ctx.lineTo(x, y1);
      ctx.stroke();
    } else if (p.k === 'proj') {
      const e = easeIn(k);
      p.x = p.x1 + (p.x2 - p.x1) * e;
      p.y = p.y1 + (p.y2 - p.y1) * e - Math.sin(k * Math.PI) * 18 * u;
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = alpha;
      ctx.fillStyle = `rgba(${p.c},1)`;
      ctx.shadowColor = `rgba(${p.c},.95)`;
      ctx.shadowBlur = 22 * u;
      if (p.kind === 'fire') {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 12 * u * (0.8 + 0.3 * Math.sin(k * Math.PI)), 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillRect(-7 * u, -11 * u, 14 * u, 22 * u);
        ctx.globalAlpha = alpha * 0.5;
        ctx.fillRect(-4 * u, -9 * u + 26 * u * (1 - k), 8 * u, 18 * u);
      }
    } else if (p.k === 'wave') {
      const x = p.x1 + (p.x2 - p.x1) * easeOut(k);
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = alpha * 0.9;
      ctx.strokeStyle = `rgba(${p.c},1)`;
      ctx.shadowColor = `rgba(${p.c},.8)`;
      ctx.shadowBlur = 18 * u;
      ctx.lineWidth = 5 * u * alpha;
      ctx.beginPath();
      ctx.ellipse(x, p.y, 12 * u, 62 * u, 0, -1.2, 1.2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(x - 22 * u, p.y, 8 * u, 46 * u, 0, -1.1, 1.1);
      ctx.lineWidth = 2.5 * u * alpha;
      ctx.stroke();
    } else if (p.k === 'wind') {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = alpha * 0.65;
      ctx.strokeStyle = `rgba(190,220,245,${(alpha * 0.8).toFixed(3)})`;
      ctx.lineWidth = 1.6 * u;
      for (let i = 0; i < 3; i += 1) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, (28 + i * 14) * u + k * 20 * u, -0.75 + i * 0.14, 0.45 + i * 0.12);
        ctx.stroke();
      }
    } else if (p.k === 'mote') {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = alpha;
      ctx.fillStyle = `rgba(${p.c},1)`;
      ctx.shadowColor = `rgba(${p.c},.9)`;
      ctx.shadowBlur = 10 * u;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

/* -------------------------------- 动作编排 -------------------------------- */
function raise(s) {
  if (me && me.fig) me.fig.style.zIndex = '';
  if (foe && foe.fig) foe.fig.style.zIndex = '';
  if (s && s.fig) s.fig.style.zIndex = '3';
}

function resetSlots() {
  anims = [];
  parts = [];
  freezeUntil = 0;
  kickMag = 0;
  if (me) { me.fig.style.zIndex = ''; me.tx = me.ty = me.rot = 0; me.sc = me.alpha = 1; paintSlot(me); me.fig.classList.remove('cd-down', 'cd-bleed', 'cd-hit', 'cd-hit-big', 'cd-telegraph'); }
  if (foe) { foe.fig.style.zIndex = ''; foe.tx = foe.ty = foe.rot = 0; foe.sc = foe.alpha = 1; paintSlot(foe); foe.fig.classList.remove('cd-down', 'cd-bleed', 'cd-hit', 'cd-hit-big', 'cd-telegraph'); }
  if (arenaEl) arenaEl.style.transform = '';
}

function reel(s, big) {
  if (!s || !s.fig) return;
  s.fig.classList.remove('cd-hit', 'cd-hit-big');
  void s.fig.offsetWidth;
  s.fig.classList.add(big ? 'cd-hit-big' : 'cd-hit');
  setTimeout(() => { if (s.fig) s.fig.classList.remove('cd-hit', 'cd-hit-big'); }, big ? 620 : 460);
}

async function entrance() {
  if (!foe) return;
  const g = gapToMe();
  foe.tx = Math.max(80, Math.abs(g) * 0.26);
  foe.alpha = 0;
  foe.sc = 0.97;
  paintSlot(foe);
  const p = pointOf(foe, 0.55);
  ring(foe, { r0: 10, r1: 34, color: '200,90,64', life: 620, width: 1.4 });
  dust(p.x, p.y, 8);
  await slide(foe, 420, { tx: 0, alpha: 1, sc: 1 }, easeOut);
}

async function melee(variant, hit, ctx) {
  raise(me);
  const gap = gapToFoe();
  const u = unit();
  if (variant === 'melee2') {
    await slide(me, 120, { tx: -9 * u, ty: -7 * u, rot: -7, sc: 0.99 }, easeIn);
    await slide(me, 135, { tx: gap, ty: 4 * u, rot: 6, sc: 1.02 }, easeOut, { ghost: 2 });
    contactFoe(hit, { ...ctx, rot: 0.44 });
    await wait(hit.crit ? 120 : 80);
    await slide(me, 240, { tx: 0, ty: 0, rot: 0, sc: 1 }, easeIO);
  } else if (variant === 'melee3') {
    const g2 = gap * 1.18;
    await slide(me, 100, { sc: 0.97, rot: -2 }, easeIn);
    await slide(me, 100, { tx: g2 }, easeOut, { ghost: 2 });
    contactFoe(hit, { ...ctx, rot: -1.35 });
    await wait(55);
    await slide(me, 230, { tx: 0, sc: 1, rot: 0 }, easeIO);
  } else {
    await slide(me, 150, { tx: -12 * u, ty: 4 * u, rot: -4, sc: 0.985 }, easeIn);
    await slide(me, 135, { tx: gap, ty: -2 * u, rot: 5, sc: 1.03 }, easeOut, { ghost: 2 });
    contactFoe(hit, ctx);
    await wait(hit.crit ? 120 : 70);
    await slide(me, 240, { tx: 0, ty: 0, rot: 0, sc: 1 }, easeIO);
  }
}

async function castSkill(element, hit, ctx) {
  raise(me);
  const u = unit();
  const p = pointOf(me, 0.44);
  const f = pointOf(foe, 0.42);
  if (element === 'metal') {
    await melee('melee3', hit, { ...ctx, slashColor: '255,244,214' });
    return;
  }
  if (element === 'fire') {
    await slide(me, 130, { ty: -6 * u, sc: 1.02, rot: -2 }, easeIn);
    ring(me, { r0: 6, r1: 28, color: '255,150,90', life: 420 });
    motes(p.x, p.y + 20 * u, { n: 8, color: '255,160,100' });
    projectile(me, foe, 'fire');
    await wait(250);
    contactFoe(hit, { ...ctx, color: '255,140,90', rot: 0.4, slashColor: '255,190,130' });
    burst(f.x, f.y, 1.25 * u, '255,130,80');
    await slide(me, 190, { ty: 0, sc: 1, rot: 0 }, easeOut);
    return;
  }
  if (element === 'water') {
    await slide(me, 130, { ty: 6 * u, sc: 0.98 }, easeIn);
    ring(me, { r0: 7, r1: 30, color: '150,205,240', life: 460, width: 2 });
    wave(me, foe, '150,205,240');
    await wait(190);
    contactFoe(hit, { ...ctx, color: '160,215,240', rot: 0.2, slashColor: '200,232,255' });
    ring(me, { r0: 10, r1: 36, color: '170,215,245', life: 600, width: 2.4 });
    await slide(me, 200, { ty: 0, sc: 1 }, easeOut);
    return;
  }
  if (element === 'wood') {
    await slide(me, 130, { ty: -4 * u, sc: 1.015 }, easeIn);
    motes(p.x, p.y + 22 * u, { n: 14, color: '150,220,150' });
    ring(me, { r0: 6, r1: 24, color: '150,215,160', life: 460 });
    if (ctx.hit && ctx.hit.meHeal > 0) number(me, `+${ctx.hit.meHeal}`, 'heal');
    await wait(160);
    wave(me, foe, '150,220,150');
    await wait(150);
    contactFoe(hit, { ...ctx, color: '170,225,155', rot: 0.28, slashColor: '196,238,178' });
    await slide(me, 190, { ty: 0, sc: 1 }, easeOut);
    return;
  }
  // earth
  await slide(me, 130, { ty: 6 * u, sc: 0.97 }, easeIn);
  ring(me, { r0: 6, r1: 34, color: '216,184,119', life: 520, width: 2, ticks: 8 });
  dust(p.x, p.y + 44 * u, 8);
  await wait(170);
  wave(me, foe, '216,184,119');
  await wait(150);
  contactFoe(hit, { ...ctx, color: '222,188,120', rot: 0.18, slashColor: '244,220,160' });
  ring(foe, { r0: 32, r1: 10, color: '180,150,220', life: 620, width: 2, ticks: 6, sink: true });
  await slide(me, 210, { ty: 0, sc: 1 }, easeOut);
}

async function guardAction(hit, ctx) {
  raise(me);
  const u = unit();
  const p = pointOf(me, 0.48);
  ring(me, { r0: 8, r1: 30, color: '160,205,235', life: 520, width: 2.6 });
  if (hit && hit.meGuardGain > 0) number(me, `护体 +${hit.meGuardGain}`, 'soft');
  await slide(me, 130, { ty: 5 * u, sc: 0.97, rot: -1 }, easeIn);
  await wait(110);
  // 对面撞上来（拆招时由 foeStrike 结算；这里只是架势与挡光）
  windFx(p.x, p.y);
  await slide(me, 180, { ty: 0, sc: 1, rot: 0 }, easeIO);
}

async function charmAction(hit, ctx) {
  raise(me);
  const u = unit();
  await slide(me, 120, { ty: -5 * u, sc: 1.02, rot: -2 }, easeIn);
  ring(me, { r0: 5, r1: 22, color: '255,200,140', life: 380 });
  projectile(me, foe, 'paper');
  await wait(220);
  contactFoe(hit, { ...ctx, color: '255,170,110', rot: 0.42, quiet: true });
  burst(pointOf(foe, 0.42).x, pointOf(foe, 0.42).y, 1.05 * u, '255,170,110');
  await slide(me, 170, { ty: 0, sc: 1, rot: 0 }, easeOut);
}

async function pillAction(hit) {
  const p = pointOf(me, 0.44);
  motes(p.x, p.y + 26 * unit(), { n: 16, color: '150,220,150' });
  ring(me, { r0: 4, r1: 22, color: '150,215,160', life: 520, width: 1.8 });
  if (hit && hit.meHeal > 0) number(me, `+${hit.meHeal}`, 'heal');
}

async function borrowAction() {
  const u = unit();
  const p = pointOf(me, 0.46);
  ring(me, { r0: 8, r1: 34, color: '232,201,138', life: 620, width: 2, ticks: 8 });
  motes(p.x, p.y + 24 * u, { n: 10, color: '232,201,138' });
  number(me, '势起', 'soft');
  await slide(me, 160, { ty: -4 * u, sc: 1.025 }, easeOut);
  await slide(me, 180, { ty: 0, sc: 1 }, easeIO);
}

async function retreatAction(duel) {
  await slide(me, 110, { tx: -10 * unit(), rot: 4 }, easeIn);
  if (duel && duel.over === 'flee') {
    await slide(me, 300, { tx: -Math.abs(me.el.getBoundingClientRect().left) - 260, sc: 0.92, rot: 8, alpha: 0.12 }, easeIn, { ghost: 4 });
  } else {
    await slide(me, 220, { tx: 0, rot: 0, sc: 1 }, easeIO);
  }
}

export async function foeStrike(info, ctx = {}) {
  if (!foe || !me) return;
  raise(foe);
  const u = unit();
  const g = gapToMe();
  const kind = ctx.kind || '';
  foe.fig.classList.add('cd-telegraph');
  const p = pointOf(foe, 0.6);
  ring(foe, { r0: 8, r1: 26, color: '200,90,64', life: 420, width: 1.4 });
  dust(p.x, p.y, 8);
  const windup = kind === 'heavy' ? 220 : kind === 'mist' ? 120 : 160;
  await slide(foe, windup, { tx: -Math.abs(g) * 0.16, ty: 6 * u, rot: 4, sc: 1.04 }, easeIn);
  foe.fig.classList.remove('cd-telegraph');
  await slide(foe, 135, { tx: g, ty: -2 * u, rot: 3, sc: 1.02 }, easeOut, { ghost: 2 });
  woundMe(info);
  await wait(90);
  await slide(foe, 250, { tx: 0, ty: 0, rot: 0, sc: 1 }, easeIO);
}

export async function fall(who) {
  const s = who === 'me' ? me : foe;
  if (!s) return;
  const p = pointOf(s, 0.62);
  dust(p.x, p.y, 14);
  if (s.fig) s.fig.classList.add('cd-down');
  await slide(s, 460, {
    tx: s.tx, ty: s.ty + 22 * unit(), rot: who === 'me' ? -68 : 10, sc: 0.95, alpha: 0.35,
  }, easeOut);
}

/* 出招结束：把对手还站在原地、还活着的情况收回原位（防止残余位移） */
export async function settleBack() {
  if (foe && foe.tx !== 0) await slide(foe, 180, { tx: 0, ty: 0, rot: 0, sc: 1 }, easeIO);
}

/**
 * 完整演出一回合：玩家出手 → (拆招/反击) → 敌方反击 → 倒地。
 * info = { actionId, hit: { meDmg, foeDmg, meHeal, foeHeal, meShieldLoss, foeShieldLoss, crit, blocked, foeActed, counter }, duel }
 */
export async function performDuelAction(info) {
  if (!me || !foe) return;
  const { actionId, hit = {}, duel = {}, r = {} } = info || {};
  resetSlots();
  const ctx = {
    kind: (duel.foe && duel.foe.kind) || '',
    color: undefined, slashColor: undefined, counter: !!(r.counter || hit.counter),
  };
  const gap = gapToFoe();
  const hitInfo = {
    ...hit,
    crit: !!hit.crit,
    counter: ctx.counter,
  };
  const foeAlive = !!(duel.foe && duel.foe.hp > 0);
  const meAlive = !!(duel.player && duel.player.hp > 0);

  if (actionId === 'attack') {
    const round = ((duel.used && duel.used.attack) || 0) + 1;
    const variant = hit.crit ? 'melee2' : (round % 3 === 2 ? 'melee3' : 'melee');
    await melee(variant, hitInfo, ctx);
  } else if (actionId === 'skill') {
    await castSkill((duel.player && duel.player.element) || 'metal', hitInfo, ctx);
  } else if (actionId === 'guard') {
    await guardAction(hitInfo, ctx);
  } else if (actionId === 'charm') {
    await charmAction(hitInfo, ctx);
  } else if (actionId === 'pill') {
    await pillAction(hitInfo);
  } else if (actionId === 'borrow') {
    await borrowAction();
  } else if (actionId === 'retreat') {
    await retreatAction(duel);
  }

  // 敌方反击：守势时也会撞上来；其余情况是挨了打之后的反手
  if (foeAlive && actionId !== 'retreat' && (hit.meDmg > 0 || hit.blocked || hit.foeActed)) {
    await wait(40);
    await foeStrike({ meDmg: hit.meDmg || 0, blocked: !hit.meDmg || !!hit.blocked }, ctx);
    // 守势拆招反击：挡下/卸开后顺手回剑
    if (actionId === 'guard' && (hit.foeDmg > 0 || hit.counter) && duel.foe && duel.foe.hp > 0) {
      await wait(50);
      await slide(me, 110, { tx: gap * 0.92, ty: -2 * unit(), rot: 4, sc: 1.02 }, easeOut, { ghost: 2 });
      contactFoe(hitInfo, { ...ctx, rot: 0.3 });
      await wait(70);
      await slide(me, 220, { tx: 0, ty: 0, rot: 0, sc: 1 }, easeIO);
    }
  }

  if (duel && duel.over === 'win' && duel.foe && duel.foe.hp <= 0) await fall('foe');
  if (duel && duel.over === 'lose' && duel.player && duel.player.hp <= 0) await fall('me');
  await wait(100);
  if (!duel || !duel.over) await settleBack();
}