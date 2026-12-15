/* 斗法场：把"你一下我一下"从面板里搬到画面里。
   这一层只做表现，不持有也不修改战斗状态：状态在 duel.js / battle.js 手里，
   数值一律由调用方在「命中」那一帧回调进来（perform 的 at），
   所以顿帧、震屏、飘字、掉血是同一件事，不是先算完再补动画。 */

const ME_X = 20;   // 一左一右的站位（vw）
const FOE_X = 80;

let root = null, cv = null, g = null, onResize = null;
let M = null, F = null;
let anims = [], parts = [];
let lastNow = 0, freezeUntil = 0, raf = 0, dpr = 1, kickMag = 0;
let kind = 'normal'; // 妖兽的种类，决定它怎么动、挨打溅什么颜色

export function setKind(k) { kind = k || 'normal'; }

const easeIn = (k) => k * k;
const easeOut = (k) => 1 - (1 - k) * (1 - k) * (1 - k);
const easeIO = (k) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

/* ---------------- 时钟：顿帧时 dt=0，人和特效一起屏住这一拍 ---------------- */
function tick(now) {
  // 无头验收要能把某一帧钉住截图：探针把 __pauseRender 置上，这一层就停在当前这一拍，
  // 顺带加上 frozen，让飘字那一类 CSS 动效也一起屏住。
  if (window.__pauseRender) {
    if (root) root.classList.add('frozen');
    raf = requestAnimationFrame(tick);
    return;
  }
  const real = Math.min(48, now - lastNow);
  lastNow = now;
  const dt = now < freezeUntil ? 0 : real;
  if (root) root.classList.toggle('frozen', dt === 0);
  for (let i = anims.length - 1; i >= 0; i -= 1) {
    const a = anims[i];
    a.t += dt;
    const k = clamp(a.t / a.ms, 0, 1);
    if (a.frame) a.frame(k);
    if (k >= 1) { anims.splice(i, 1); a.done(); }
  }
  advance(dt);
  if (dt > 0) kickMag *= Math.exp(-dt / 62);
  paint();
  raf = requestAnimationFrame(tick);
}

const wait = (ms) => new Promise((res) => { anims.push({ t: 0, ms, done: res }); });

/* 把位移写成"可冻住"的补间：tx/ty 用 vw/vh，随屏幕缩放 */
const KEYS = ['tx', 'ty', 'sc', 'rot', 'alpha'];
function slide(s, ms, to, e = easeOut, opts = {}) {
  return new Promise((res) => {
    const from = {};
    for (const k of KEYS) from[k] = s[k];
    let nextGhost = 0;
    anims.push({
      t: 0,
      ms,
      done: res,
      frame: (raw) => {
        const kk = e(raw);
        const o = {};
        for (const key of KEYS) if (to[key] !== undefined) o[key] = from[key] + (to[key] - from[key]) * kk;
        if (opts.ghost && raw > nextGhost) { nextGhost = raw + 1 / (opts.ghost + 1); ghost(s); }
        setSlot(s, o);
      },
    });
  });
}

function setSlot(s, o = {}) {
  Object.assign(s, o);
  const st = s.el.style;
  st.setProperty('--tx', `${s.tx}vw`);
  st.setProperty('--ty', `${s.ty}vh`);
  st.setProperty('--sc', s.alpha < 0.99 ? s.sc * (0.7 + 0.3 * s.alpha) : s.sc);
  st.setProperty('--rot', `${s.rot}deg`);
  st.setProperty('--alpha', s.alpha);
}

function slotHtml(id, x, label) {
  return `<div class="ar-slot ${label}" id="${id}" style="left:${x}vw">
    <div class="ar-hud"><b class="ar-name"></b>
      <div class="ar-bar"><i class="lag"></i><i class="fill"></i></div>
      <em class="ar-num"></em><div class="ar-chips"></div></div>
    <div class="ar-body"><div class="ar-fig"></div><div class="ar-shadow"></div></div>
  </div>`;
}

function adopt(el) {
  const s = {
    el,
    fig: el.querySelector('.ar-fig'),
    name: el.querySelector('.ar-name'),
    bar: el.querySelector('.ar-bar'),
    fill: el.querySelector('.ar-bar .fill'),
    lag: el.querySelector('.ar-bar .lag'),
    num: el.querySelector('.ar-num'),
    chips: el.querySelector('.ar-chips'),
    tx: 0, ty: 0, sc: 1, rot: 0, alpha: 1,
  };
  setSlot(s);
  return s;
}

/* ---------------- 玩家剪影：夜里的人影，靠冷光边和剑脊才认得出四肢 ---------------- */
export function silhouette() {
  const W = 150, H = 240;
  const cv2 = document.createElement('canvas');
  cv2.width = W * 2;
  cv2.height = H * 2;
  const x = cv2.getContext('2d');
  x.scale(2, 2);
  const cx = W / 2;
  // 一身袍从肩收到腰、再从腰放出去：直上直下的梯形只会看成一枚棋子
  const robe = () => {
    x.beginPath();
    x.moveTo(cx - 20, 92);
    x.quadraticCurveTo(cx - 26, 120, cx - 17, 146);
    x.quadraticCurveTo(cx - 26, 190, cx - 32, 228);
    x.lineTo(cx + 32, 228);
    x.quadraticCurveTo(cx + 26, 190, cx + 17, 146);
    x.quadraticCurveTo(cx + 26, 120, cx + 20, 92);
    x.quadraticCurveTo(cx, 82, cx - 20, 92);
    x.closePath();
  };
  const ink = x.createLinearGradient(0, 82, 0, 228);
  ink.addColorStop(0, '#16202e');
  ink.addColorStop(0.42, '#0a1017');
  ink.addColorStop(1, '#04060a');
  x.save();
  x.shadowColor = 'rgba(150,185,225,.2)';
  x.shadowBlur = 14;
  x.fillStyle = ink;
  robe();
  x.fill();
  // 两只袖：左袖垂着，右袖探向剑柄，手上有东西才站得住
  x.beginPath();
  x.moveTo(cx - 19, 96);
  x.quadraticCurveTo(cx - 30, 122, cx - 27, 150);
  x.quadraticCurveTo(cx - 17, 134, cx - 12, 104);
  x.closePath();
  x.fill();
  x.beginPath();
  x.moveTo(cx + 19, 96);
  x.quadraticCurveTo(cx + 32, 116, cx + 31, 142);
  x.quadraticCurveTo(cx + 21, 132, cx + 12, 104);
  x.closePath();
  x.fill();
  x.beginPath();
  x.ellipse(cx, 62, 12, 14, 0, 0, Math.PI * 2);
  x.fill();
  x.beginPath();
  x.arc(cx, 44, 6.5, 0, Math.PI * 2);
  x.fill();
  x.fillRect(cx - 5, 72, 10, 14);
  // 腰带把上下身分开，剪影才有一段一段的结构
  x.fillStyle = '#1b2735';
  x.fillRect(cx - 17, 142, 34, 7);
  x.restore();

  // 光只压左半边：全身描一圈会糊成雾，只有一侧接住天光才像站着的人
  x.save();
  x.lineWidth = 1.3;
  x.lineCap = 'round';
  x.shadowColor = 'rgba(150,190,235,.5)';
  x.shadowBlur = 6;
  x.strokeStyle = 'rgba(158,196,238,.3)';
  robe();
  x.stroke();
  x.strokeStyle = 'rgba(186,216,248,.55)';
  x.lineWidth = 1.5;
  x.beginPath();
  x.moveTo(cx - 20, 92);
  x.quadraticCurveTo(cx - 26, 120, cx - 17, 146);
  x.quadraticCurveTo(cx - 26, 190, cx - 32, 228);
  x.stroke();
  x.beginPath();
  x.moveTo(cx - 12, 52);
  x.quadraticCurveTo(cx - 15, 64, cx - 9, 74);
  x.stroke();
  x.beginPath();
  x.moveTo(cx - 17, 145);
  x.lineTo(cx + 17, 145);
  x.stroke();
  x.restore();

  // 剑在右手上：柄、护手、窄长的身、一截红穗，笔笔连得上
  x.save();
  x.lineCap = 'round';
  x.strokeStyle = '#0d141d';
  x.lineWidth = 4;
  x.beginPath();
  x.moveTo(cx + 28, 150);
  x.lineTo(cx + 35, 133);
  x.stroke();
  x.lineWidth = 3;
  x.beginPath();
  x.moveTo(cx + 28, 132);
  x.lineTo(cx + 41, 138);
  x.stroke();
  x.fillStyle = '#0c1219';
  x.strokeStyle = 'rgba(204,222,244,.46)';
  x.lineWidth = 1;
  x.beginPath();
  x.moveTo(cx + 36, 131);
  x.lineTo(cx + 40, 129);
  x.lineTo(cx + 53, 72);
  x.lineTo(cx + 50, 71);
  x.closePath();
  x.fill();
  x.stroke();
  x.strokeStyle = 'rgba(150,44,36,.7)';
  x.lineWidth = 1.5;
  x.beginPath();
  x.moveTo(cx + 30, 136);
  x.quadraticCurveTo(cx + 27, 150, cx + 32, 162);
  x.stroke();
  x.restore();
  return cv2;
}

/* ---------------- 挂场 / 卸场 ---------------- */
export function mount(opts = {}) {
  unmount();
  root = document.createElement('div');
  root.id = 'bt-arena';
  root.innerHTML = `<div class="ar-floor"></div>${slotHtml('ar-me', ME_X, 'me')}${slotHtml('ar-foe', FOE_X, 'foe')}<canvas id="ar-fx"></canvas>`;
  document.body.appendChild(root);
  cv = root.querySelector('#ar-fx');
  g = cv.getContext('2d');
  M = adopt(root.querySelector('#ar-me'));
  F = adopt(root.querySelector('#ar-foe'));
  root.classList.add('no-hp'); // 血条等第一次 sync 再亮：遇兽那一步还没有数
  resize();
  onResize = () => resize();
  addEventListener('resize', onResize);
  setMe({ name: opts.meName });
  setKind(opts.kind);
  setFoe({ name: opts.foeName, portrait: opts.portrait, plate: opts.plate, foeText: opts.foeText });
  lastNow = performance.now();
  raf = requestAnimationFrame(tick);
}

export function unmount() {
  if (!root) return;
  cancelAnimationFrame(raf);
  if (onResize) removeEventListener('resize', onResize);
  const de = document.documentElement.style;
  de.removeProperty('--kx');
  de.removeProperty('--ky');
  root.remove();
  root = null; cv = null; g = null; M = null; F = null;
  anims = []; parts = []; kickMag = 0;
}

/* 遇兽那一步：场里先只站它一个人，面板问你要不要拔剑 */
export function setFoe(o = {}) {
  if (!F) return;
  F.name.textContent = o.name || '';
  if (o.foeText !== undefined) F.num.textContent = o.foeText;
  const src = o.portrait ? `./assets/beasts/${o.portrait}` : '';
  if (src && (!F.img || F.img.dataset.src !== src)) {
    F.fig.innerHTML = `<img class="ar-art${o.plate ? ' plate' : ''}" src="${src}" data-src="${src}" alt="${o.name || '兽'}" onerror="this.style.display='none'">`;
    F.img = F.fig.querySelector('img');
    F.el.classList.toggle('plate', !!o.plate);
  }
}

export function setMe(o = {}) {
  if (!M) return;
  M.name.textContent = o.name || '无名';
  if (!M.fig.firstChild) M.fig.appendChild(silhouette());
}

/* ---------------- 血条 / 数值同步 ---------------- */
export function sync(o = {}) {
  if (!root) return;
  if (o.me) side(M, o.me);
  if (o.foe) side(F, o.foe);
}

function side(s, d) {
  root.classList.remove('no-hp');
  const pct = d.max > 0 ? clamp((d.cur / d.max) * 100, 0, 100) : 0;
  s.fill.style.width = `${pct}%`;
  s.lag.style.width = `${pct}%`;
  if (d.text !== undefined) s.num.textContent = d.text;
  s.chips.innerHTML = d.chips || '';
  if (d.name !== undefined) s.name.textContent = d.name;
}

/* ---------------- 出手：变体 → 时间轴；at() 在命中那一帧跑 ---------------- */
export async function perform(variant, at) {
  if (!root) return at ? at() : {};
  let r = {};
  if (variant === 'melee') {
    await slide(M, 165, { tx: -3.4, ty: 0.5, rot: -4, sc: 0.985 }, easeIn);
    await slide(M, 120, { tx: 42 }, easeOut, { ghost: 3 });
    r = at ? at() : {};
    contact(F, r);
    await wait(60);
    await slide(M, 250, { tx: 0, ty: 0, rot: 0, sc: 1 }, easeIO);
  } else if (variant === 'melee2') {
    // 斜劈：先退半步把剑拉高，再压下去
    await slide(M, 130, { tx: -2.2, ty: -1.2, rot: -7, sc: 0.99 }, easeIn);
    await slide(M, 130, { tx: 38, ty: 2.2, rot: 6 }, easeOut, { ghost: 3 });
    r = at ? at() : {};
    contact(F, r, { rot: 0.46 });
    await wait(70);
    await slide(M, 260, { tx: 0, ty: 0, rot: 0, sc: 1 }, easeIO);
  } else if (variant === 'melee3') {
    // 突刺：人不动，剑先过去
    await slide(M, 110, { sc: 0.97, rot: -2 }, easeIn);
    await slide(M, 90, { tx: 56 }, easeOut, { ghost: 5 });
    r = at ? at() : {};
    contact(F, r, { rot: -1.45 });
    await wait(50);
    await slide(M, 240, { tx: 0, sc: 1, rot: 0 }, easeIO);
  } else if (variant === 'talisman') {
    await slide(M, 150, { ty: -0.9, sc: 1.02, rot: -2 }, easeIn);
    projectile(M, F, 'paper');
    await wait(230);
    r = at ? at() : {};
    contact(F, r, { burn: true });
    await slide(M, 190, { tx: 0, ty: 0, sc: 1, rot: 0 }, easeOut);
  } else if (variant === 'thunder') {
    aim(F);
    r = at ? at() : {};
    await wait(260);
    bolt(point(F).x);
    await wait(60);
    contact(F, r, { thunder: true });
  } else if (variant === 'array') {
    await slide(M, 130, { ty: 1.1, sc: 0.97 }, easeIn);
    ring(M, { r0: 6, r1: 30, color: '216,184,119', ticks: 8 });
    await wait(170);
    wave(M, F);
    await wait(160);
    r = at ? at() : {};
    bind(F);
    await slide(M, 220, { ty: 0, sc: 1 }, easeOut);
  } else if (variant === 'motes') {
    r = at ? at() : {};
    healBurst(M, r);
    await wait(250);
    if (r.dmg) contact(F, r, { burn: true, quiet: true });
  } else if (variant === 'shield') {
    r = at ? at() : {};
    guard(M, r);
    await wait(220);
  } else if (variant === 'flee') {
    await slide(M, 110, { tx: -9, rot: 5 }, easeIn);
    await slide(M, 300, { tx: -ME_X - 20, sc: 0.92, rot: 9, alpha: 0 }, easeIn, { ghost: 4 });
    r = at ? at() : {};
  } else {
    r = at ? at() : {};
  }
  return r;
}

/* 入场：先在雾里亮起两点眼睛，再把身子显出来——比直接滑进来更像"它本来就在那里" */
export async function entrance() {
  if (!root || !F) return;
  const p = point(F);
  F.el.classList.add('entering');
  for (let i = 0; i < 2; i += 1) {
    P({ k: 'mote', x: p.x + (i ? 10 : -10), y: p.y - 46, r: 2.4, life: 900, c: '214,96,72' });
  }
  dust(p.x, p.y + 44, 8);
  await wait(860);
  F.el.classList.remove('entering');
}

/* 它扑过来：combo 那一下先擦身、第二下才结算 */
export async function foeStrike(at, o = {}) {
  if (!root) return at ? at() : {};
  const hits = o.combo ? 2 : 1;
  let r = {};
  for (let i = 0; i < hits; i += 1) {
    // 蓄力：先往后一沉、肩压低，给玩家一眼预兆（不然它就是"突然"贴脸）
    F.el.classList.add('telegraph');
    if (i === 0) {
      ring(F, { r0: 8, r1: 26, c: '200,90,64', life: 420, width: 1.4 });
      dust(point(F).x, point(F).y + 42, 8);
    }
    // 重量级（负碑龟）蓄力明显更慢，给你"要出事"的时间；雾中影则快得像一阵风
    const windup = kind === 'heavy' ? 260 : kind === 'mist' ? 130 : 170;
    if (kind === 'heavy') ring(F, { r0: 10, r1: 34, c: '120,120,130', life: 520, width: 1.2 });
    await slide(F, windup, { tx: -7, ty: 1.6, rot: 4, sc: 1.05 }, easeIn);
    F.el.classList.remove('telegraph');
    await slide(F, 130, { tx: 3, ty: 0.4, rot: 3, sc: 1.02 }, easeIn);
    await slide(F, 105, { tx: -38 }, easeOut, { ghost: 3 });
    if (i + 1 < hits) {
      graze(M);
      await wait(70);
      await slide(F, 190, { tx: 0, rot: 0, sc: 1 }, easeIO);
      await wait(80);
    } else {
      r = at ? at() : {};
      wound(M, r);
      await wait(80);
      await slide(F, 250, { tx: 0, rot: 0, sc: 1 }, easeIO);
    }
  }
  return r;
}

/* 遁走没走脱：它还站在原地，你得回身 */
export async function back() {
  if (!root) return;
  M.el.classList.remove('gone');
  await slide(M, 300, { tx: 0, rot: 0, sc: 1, alpha: 1 }, easeOut);
}

export async function fall(who) {
  const s = who === 'me' ? M : F;
  if (!s) return;
  const p = point(s);
  dust(p.x, p.y + 10, 16);
  await slide(s, 460, { ty: 7, rot: who === 'me' ? -13 : 11, sc: 0.94 }, easeOut);
  s.el.classList.add('down');
}

/* ---------------- 命中的那一帧 ---------------- */
function contact(s, r, o = {}) {
  if (!root) return;
  const p = point(s);
  if (r.dmg) {
    if (o.thunder) { bolt(p.x); }
    slash(p.x, p.y, { crit: r.crit, rot: o.rot !== undefined ? o.rot : (o.burn ? 0.5 : -0.32) });
    const foeTint = { water: '160,215,240', mist: '205,205,215', bone: '228,222,200', poison: '165,210,150' }[kind];
    spark(p.x, p.y, { n: r.crit ? 26 : 14, color: o.thunder ? '190,225,255' : r.crit ? '255,215,150' : (s === F && foeTint) || '255,150,100' });
    burst(p.x, p.y, r.crit ? 1.5 : 1);
    kick(r.crit ? 24 : 13);
    freezeFor(r.crit ? 145 : 95);
    number(s, `−${r.dmg}`, r.crit ? 'crit' : '');
    if (s === F) {
      if (kind === 'mist') dust(p.x, p.y, 10);   // 雾中影挨一刀会散一阵
      s.el.classList.add('bleed');
      setTimeout(() => s.el && s.el.classList.remove('bleed'), r.crit ? 620 : 420);
    }
    reel(s, r.crit);
    if (r.crit) flashEl('crit-flash');
    if (!o.quiet && s === F) sink(s, r);
  }
}

/* 自己挨打 */
function wound(s, r) {
  if (!root) return;
  const p = point(s);
  if (r.missed) {
    P({ k: 'wind', x: p.x, y: p.y, life: 240 });
    dust(p.x, p.y + 46, 6);
    number(s, '落空', 'soft');
    return;
  }
  if (r.dmg) {
    spark(p.x, p.y, { n: 12, color: '255,110,90' });
    burst(p.x, p.y, 0.9);
    dust(p.x, p.y + 40, 7);
    kick(r.dead ? 30 : 18);
    freezeFor(r.dead ? 170 : 110);
    number(s, `−${r.dmg}`, 'hurt');
    reel(s, true);
    flashEl('hurt-flash');
    const vc = document.getElementById('vitalcard');
    if (vc) { vc.classList.remove('shake'); void vc.offsetWidth; vc.classList.add('shake'); }
    // 挨打的时候整块画面前压一下，比单纯闪红更像被撞到
    document.body.classList.remove('got-hit'); void document.body.offsetWidth;
    document.body.classList.add('got-hit');
    setTimeout(() => document.body.classList.remove('got-hit'), 360);
    sink(s, r);
  } else if (r.blocked) {
    guard(s, r);
  }
}

function healBurst(s, r) {
  if (!root) return;
  const p = point(s);
  motes(p.x, p.y + 30, { n: r.heal ? 16 : 6, color: '150,220,150' });
  if (r.heal) number(s, `+${r.heal}`, 'heal');
  ring(s, { r0: 4, r1: 18, color: '150,215,160', life: 480 });
}

function guard(s, r) {
  const p = point(s);
  ring(s, { r0: 8, r1: 22, color: '160,205,235', life: 420, width: 2.4 });
  if (r && r.blocked) number(s, '护体挡下', 'soft');
}

/* ---------------- 粒子 ---------------- */
function P(o) {
  o.t = 0;
  parts.push(o);
  if (parts.length > 460) parts.splice(0, parts.length - 460);
}

function point(s) {
  const b = s.fig.getBoundingClientRect();
  return { x: b.left + b.width / 2, y: b.top + b.height * 0.44 };
}

function spark(x, y, o = {}) {
  const n = o.n || 12;
  for (let i = 0; i < n; i += 1) {
    const a = Math.random() * Math.PI * 2;
    const v = 130 + Math.random() * (o.fast ? 460 : 300);
    P({ k: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90, life: 320 + Math.random() * 300, c: o.color || '255,170,120', w: 1 + Math.random() * 1.8 });
  }
}

function dust(x, y, n = 10) {
  for (let i = 0; i < n; i += 1) {
    P({ k: 'dust', x: x + (Math.random() - 0.5) * 90, y: y + Math.random() * 24, r: 8 + Math.random() * 26, life: 420 + Math.random() * 340, a: 0.16 + Math.random() * 0.2, vx: (Math.random() - 0.5) * 60, vy: -8 - Math.random() * 20 });
  }
}

function slash(x, y, o = {}) {
  P({ k: 'slash', x, y, rot: o.rot || -0.32, life: o.crit ? 380 : 300, big: !!o.crit, c: o.crit ? '255,236,206' : '255,250,238' });
  if (o.crit) P({ k: 'slash', x, y, rot: (o.rot || -0.32) + 1.1, life: 420, big: true, c: '255,200,150' });
}

function ring(s, o = {}) {
  const p = point(s);
  P({ k: 'ring', x: p.x, y: o.y || p.y + 26, r0: o.r0 || 6, r1: o.r1 || 22, life: o.life || 620, c: o.color || '216,184,119', w: o.width || 1.8, ticks: o.ticks || 0, spin: Math.random() });
}

function bind(s) {
  const p = point(s);
  P({ k: 'ring', x: p.x, y: p.y + 44, r0: 18, r1: 6, life: 620, c: '180,150,220', w: 2, ticks: 6, sink: true });
  s.el.classList.add('bound');
  setTimeout(() => s.el.classList.remove('bound'), 1400);
}

function aim(s) {
  const p = point(s);
  P({ k: 'ring', x: p.x, y: p.y + 46, r0: 8, r1: 30, life: 320, c: '170,205,245', w: 1.4 });
  P({ k: 'dim', life: 320 });
}

function bolt(x) {
  P({ k: 'bolt', x, life: 200, w: 2.6, c: '205,230,255' });
  P({ k: 'bolt', x: x + 26, life: 160, w: 1.4, c: '180,215,250' });
}

function motes(x, y, o = {}) {
  for (let i = 0; i < (o.n || 10); i += 1) {
    P({ k: 'mote', x: x + (Math.random() - 0.5) * 120, y: y + Math.random() * 60, life: 700 + Math.random() * 500, r: 1.4 + Math.random() * 2.6, c: o.color || '150,220,150', vy: -34 - Math.random() * 40, wob: Math.random() * 6 });
  }
}

function burst(x, y, scale = 1) {
  P({ k: 'burst', x, y, life: 210, s: scale });
}

function wave(from, to) {
  const a = point(from), b = point(to);
  P({ k: 'wave', x1: a.x, x2: b.x, y: a.y + 48, life: 420, c: '216,184,119' });
}

function projectile(from, to, kind) {
  const a = point(from), b = point(to);
  P({ k: 'proj', kind, x: a.x, y: a.y - 10, x1: a.x, y1: a.y - 10, x2: b.x, y2: b.y - 6, ms: 250, life: 250, rot: 0, c: '255,200,140' });
}

function graze(s) {
  const p = point(s);
  P({ k: 'wind', x: p.x, y: p.y, life: 220 });
  dust(p.x, p.y + 46, 5);
}

function ghost(s) {
  if (s === M) {
    const s2 = s.fig.firstChild;
    if (s2 && s2.tagName === 'CANVAS') {
      const b = s2.getBoundingClientRect();
      P({ k: 'ghost', src: s2, x: b.left, y: b.top, w: b.width, h: b.height, life: 200, rot: s.rot });
    }
  } else if (s.img && s.img.complete && s.img.naturalWidth && !s.el.classList.contains('plate')) {
    const b = s.img.getBoundingClientRect();
    P({ k: 'ghost', src: s.img, x: b.left, y: b.top, w: b.width, h: b.height, life: 170, rot: s.rot });
  }
}

function number(s, text, cls) {
  if (!root) return;
  const p = point(s);
  const d = document.createElement('div');
  d.className = `ar-num-fly ${cls || ''}`;
  d.textContent = text;
  d.style.left = `${p.x}px`;
  d.style.top = `${p.y - 34}px`;
  root.appendChild(d);
  setTimeout(() => d.remove(), 1000);
}

function reel(s, big) {
  s.el.classList.remove('hit', 'hit-big');
  void s.el.offsetWidth;
  s.el.classList.add(big ? 'hit-big' : 'hit');
  setTimeout(() => s.el.classList.remove('hit', 'hit-big'), 460);
}

function sink(s) {
  s.el.classList.add('bleed');
}

function kick(mag) {
  kickMag = Math.max(kickMag, mag);
}

function freezeFor(ms) {
  freezeUntil = performance.now() + ms;
}

function flashEl(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.remove('on');
  void el.offsetWidth;
  el.classList.add('on');
  setTimeout(() => el.classList.remove('on'), 300);
}

/* ---------------- 推进与绘制 ---------------- */
function advance(dt) {
  const s = dt / 1000;
  for (let i = parts.length - 1; i >= 0; i -= 1) {
    const p = parts[i];
    p.t += dt;
    if (p.t >= p.life) { parts.splice(i, 1); continue; }
    if (p.k === 'spark') { p.x += p.vx * s; p.y += p.vy * s; p.vy += 900 * s; }
    else if (p.k === 'dust') { p.x += p.vx * s; p.y += p.vy * s; p.r += 26 * s; }
    else if (p.k === 'mote') { p.y += p.vy * s; p.x += Math.sin((p.t / 1000) * 6 + p.wob) * 12 * s; }
    else if (p.k === 'proj') {
      const k = clamp(p.t / p.ms, 0, 1);
      p.x = p.x1 + (p.x2 - p.x1) * k;
      p.y = p.y1 + (p.y2 - p.y1) * k - Math.sin(k * Math.PI) * 26;
      p.rot += 12 * s;
      if (p.t % 40 < dt) P({ k: 'spark', x: p.x, y: p.y, vx: (Math.random() - 0.5) * 60, vy: 20 + Math.random() * 40, life: 260, c: p.c, w: 1.2 });
    }
  }
}

function paint() {
  if (!g) return;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, cv.clientWidth, cv.clientHeight);
  const kx = kickMag > 0.4 ? (Math.random() * 2 - 1) * kickMag : 0;
  const ky = kickMag > 0.4 ? (Math.random() * 2 - 1) * kickMag * 0.7 : 0;
  if (root) {
    root.style.setProperty('--kx', `${kx.toFixed(1)}px`);
    root.style.setProperty('--ky', `${ky.toFixed(1)}px`);
  }
  g.save();
  g.translate(kx, ky);
  g.globalCompositeOperation = 'source-over';
  for (const p of parts) {
    const k = p.t / p.life;
    if (p.k === 'dust') dustPaint(p, k);
    else if (p.k === 'ghost') ghostPaint(p, k);
  }
  g.globalCompositeOperation = 'lighter';
  for (const p of parts) {
    const k = p.t / p.life;
    if (p.k !== 'dust' && p.k !== 'ghost') lightPaint(p, k);
  }
  g.restore();
}

function dustPaint(p, k) {
  g.beginPath();
  g.fillStyle = `rgba(26,24,22,${p.a * (1 - k)})`;
  g.ellipse(p.x, p.y, p.r * (1 + k * 0.5), p.r * 0.42, 0, 0, Math.PI * 2);
  g.fill();
}

function ghostPaint(p, k) {
  g.save();
  g.globalAlpha = 0.3 * (1 - k);
  g.translate(p.x, p.y);
  if (p.rot) g.rotate((p.rot * Math.PI) / 180);
  try { g.drawImage(p.src, 0, 0, p.w, p.h); } catch { /* 图还没解码，跳过这一影 */ }
  g.restore();
}

function lightPaint(p, k) {
  const a = 1 - k;
  if (p.k === 'spark') {
    g.strokeStyle = `rgba(${p.c},${a})`;
    g.lineWidth = p.w;
    g.beginPath();
    g.moveTo(p.x, p.y);
    g.lineTo(p.x - p.vx * 0.012, p.y - p.vy * 0.012);
    g.stroke();
  } else if (p.k === 'ring') {
    const r = p.sink ? p.r1 + (p.r0 - p.r1) * easeOut(k) : p.r0 + (p.r1 - p.r0) * easeOut(k);
    const rad = r * 3.4;
    g.strokeStyle = `rgba(${p.c},${a * 0.85})`;
    g.lineWidth = p.w * (1 - k * 0.5);
    g.beginPath();
    g.ellipse(p.x, p.y, rad, rad * 0.3, 0, 0, Math.PI * 2);
    g.stroke();
    if (p.ticks) {
      g.save();
      g.translate(p.x, p.y);
      g.rotate((p.spin + k * 0.6) * Math.PI);
      g.strokeStyle = `rgba(${p.c},${a * 0.6})`;
      for (let i = 0; i < p.ticks; i += 1) {
        const ang = (i / p.ticks) * Math.PI * 2;
        g.beginPath();
        g.moveTo(Math.cos(ang) * rad * 0.55, Math.sin(ang) * rad * 0.17);
        g.lineTo(Math.cos(ang) * rad * 0.95, Math.sin(ang) * rad * 0.29);
        g.stroke();
      }
      g.restore();
    }
  } else if (p.k === 'slash') {
    const rise = k < 0.22 ? k / 0.22 : a / 0.78;
    const sc = (p.big ? 1.5 : 1) * (0.7 + 0.5 * easeOut(k));
    g.save();
    g.translate(p.x, p.y);
    g.rotate(p.rot);
    g.scale(sc, sc);
    g.strokeStyle = `rgba(${p.c},${clamp(rise, 0, 1)})`;
    g.lineWidth = p.big ? 5 : 3;
    g.shadowColor = `rgba(${p.c},.9)`;
    g.shadowBlur = 22;
    g.beginPath();
    g.arc(0, 0, 52, -0.9, 0.9);
    g.stroke();
    g.lineWidth = 1.4;
    g.beginPath();
    g.arc(0, 0, 66, -0.6, 0.7);
    g.stroke();
    g.restore();
  } else if (p.k === 'bolt') {
    const h = cv.clientHeight * 0.72;
    g.strokeStyle = `rgba(${p.c},${a})`;
    g.lineWidth = p.w;
    g.shadowColor = `rgba(${p.c},.9)`;
    g.shadowBlur = 18;
    g.beginPath();
    let x = p.x + (Math.random() - 0.5) * 6;
    g.moveTo(x, cv.clientHeight - h);
    for (let y = cv.clientHeight - h; y < cv.clientHeight * 0.78; y += 34) {
      x += (Math.random() - 0.5) * 34;
      g.lineTo(x, y);
    }
    g.stroke();
    g.shadowBlur = 0;
  } else if (p.k === 'mote') {
    g.fillStyle = `rgba(${p.c},${a * 0.9})`;
    g.beginPath();
    g.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    g.fill();
  } else if (p.k === 'burst') {
    const rad = (p.s || 1) * (26 + 70 * easeOut(k));
    const grd = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad);
    grd.addColorStop(0, `rgba(255,248,235,${a})`);
    grd.addColorStop(0.4, `rgba(255,170,110,${a * 0.55})`);
    grd.addColorStop(1, 'rgba(255,120,80,0)');
    g.fillStyle = grd;
    g.beginPath();
    g.arc(p.x, p.y, rad, 0, Math.PI * 2);
    g.fill();
  } else if (p.k === 'wave') {
    const x = p.x1 + (p.x2 - p.x1) * easeOut(k);
    g.strokeStyle = `rgba(${p.c},${a * 0.8})`;
    g.lineWidth = 2;
    g.beginPath();
    g.ellipse(x, p.y, 26 * (1 - k * 0.4), 8, 0, 0, Math.PI * 2);
    g.stroke();
  } else if (p.k === 'proj') {
    g.save();
    g.translate(p.x, p.y);
    g.rotate(p.rot);
    g.fillStyle = `rgba(232,213,166,${0.85 + a * 0.15})`;
    g.fillRect(-5, -9, 10, 18);
    g.strokeStyle = `rgba(184,72,47,.9)`;
    g.lineWidth = 1;
    g.strokeRect(-5, -9, 10, 18);
    g.restore();
    const grd = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, 22);
    grd.addColorStop(0, `rgba(255,190,120,${a * 0.5})`);
    grd.addColorStop(1, 'rgba(255,120,60,0)');
    g.fillStyle = grd;
    g.beginPath();
    g.arc(p.x, p.y, 22, 0, Math.PI * 2);
    g.fill();
  } else if (p.k === 'wind') {
    g.strokeStyle = `rgba(255,220,190,${a * 0.5})`;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(p.x - 40, p.y - 20);
    g.quadraticCurveTo(p.x, p.y, p.x + 40, p.y - 14);
    g.stroke();
  } else if (p.k === 'dim') {
    g.fillStyle = `rgba(6,10,18,${(k < 0.4 ? k / 0.4 : a) * 0.35})`;
    g.fillRect(-40, -40, cv.clientWidth + 80, cv.clientHeight + 80);
  }
}

function resize() {
  if (!cv) return;
  dpr = Math.min(2, devicePixelRatio || 1);
  cv.width = Math.round(cv.clientWidth * dpr);
  cv.height = Math.round(cv.clientHeight * dpr);
}

/* 胜负印章：像盖在雾里的一枚印 */
export function stamp(text, kind = 'win') {
  let el = document.getElementById('ar-stamp');
  if (!el) {
    el = document.createElement('div');
    el.id = 'ar-stamp';
    document.body.appendChild(el);
  }
  el.className = kind;
  el.textContent = text;
  void el.offsetWidth;
  el.classList.add('on');
  setTimeout(() => el.classList.remove('on'), 3300);
}
