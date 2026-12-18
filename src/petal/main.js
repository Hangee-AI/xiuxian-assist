/* W7-G4F 标注段（碰热点文件）：applyCanvasSize 仅补窄屏命中区变量/紧凑类；未改玩法、路由、存档 key。 */
/* 风回原 · 主循环
 * 低空掠过花甸与海崖，不为赢，只为把这一口气松开。
 *
 * 结果只写两个 localStorage key（见 schema.js）：
 * 一个是自己的最好成绩与见过的彩蛋，一个是回灵墟领的周挂账。
 * 不碰主存档，也不改寿元。
 */
import { ensureSerifFont } from '../fonts.js';
ensureSerifFont();
import { World } from './world.js';
import { Flight, GROUND_Y } from './flight.js';
import { Wake } from './wake.js';
import { Field, PETAL_VALUE, CHIME_VALUE, CHEST_VALUE } from './entities.js';
import { initAudio, setMuted, isMuted, playChime, playWhoosh, playBell, setWindLevel } from './audio.js';
import { readSave, writeSave, settleRun, MILE, RES_NAME } from './schema.js';
import { EGGS } from './eggs.js';
import { drawRider as drawSwordsman } from './rider.js';

const W = 1280;
const H = 720;
const RUN_SECONDS = 90;
const TAU = Math.PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d', { alpha: false });
const hud = document.getElementById('hud');
const mileEl = document.getElementById('hud-mile');
const petalEl = document.getElementById('hud-petals');
const timeEl = document.getElementById('hud-time');
const timeK = document.getElementById('hud-time-k');
const timeUnit = document.getElementById('hud-time-unit');
const eggCountEl = document.getElementById('hud-eggs');
const whisperEl = document.getElementById('whisper');
const journalEl = document.getElementById('journal');
const journalList = document.getElementById('j-list');
const journalSum = document.getElementById('j-sum');
const startEggs = document.getElementById('start-eggs');
const dashFill = document.getElementById('dash-fill');
const dashBox = document.getElementById('dash-box');
const muteEl = document.getElementById('hud-mute');
const eggCard = document.getElementById('egg');
const eggTitle = document.getElementById('egg-title');
const eggLine = document.getElementById('egg-line');
const eggTag = document.getElementById('egg-tag');
const scrStart = document.getElementById('scr-start');
const scrPause = document.getElementById('scr-pause');
const scrEnd = document.getElementById('scr-end');
const startBest = document.getElementById('start-best');

const world = new World();
const flight = new Flight();
const wake = new Wake();
const field = new Field();

const view = { w: 0, h: 0, scale: 1, ox: 0, oy: 0, dpr: 1 };
let dprCap = Math.min(window.devicePixelRatio || 1, 2);

let mode = 'start';
let scroll = 0;
let elapsed = 0;
let petals = 0;
let chimeN = 0;
let eggsFound = [];
const seenEggs = new Set();
const eggHinted = new Set();
let foundEver = 0;
let lastDashAt = -99;
let calm = false;
let lastCalm = false;
let journalOpen = false;
let whisperTimer = 0;
let windAcc = 0;
let windTimer = 0;
let fpsAcc = 0;
let fpsN = 0;
let eggTimer = 0;

const input = { pointerY: null, up: false, down: false, dash: false };
let dragging = false;

/* ------------------------------- 画面尺寸 ------------------------------- */

function applyCanvasSize() {
  const vw = Math.max(320, window.innerWidth);
  const vh = Math.max(240, window.innerHeight);
  view.w = vw;
  view.h = vh;
  view.dpr = dprCap;
  view.scale = Math.min(vw / W, vh / H);
  view.ox = (vw - W * view.scale) / 2;
  view.oy = (vh - H * view.scale) / 2;
  canvas.width = Math.round(vw * dprCap);
  canvas.height = Math.round(vh * dprCap);
  canvas.style.width = vw + 'px';
  canvas.style.height = vh + 'px';
  // HUD 跟画面同一套变换：信箱边上不会留字，缩放也永远贴着游戏区
  hud.style.width = W + 'px';
  hud.style.height = H + 'px';
  hud.style.transformOrigin = '0 0';
  hud.style.transform = `translate(${view.ox}px, ${view.oy}px) scale(${view.scale})`;
  /* W7-G4F：窄屏缩放时把 3 个入口的命中区抬到 ≥44 屏幕像素（视觉尺寸不变） */
  const hitMin = 44 / view.scale + 0.5;
  hud.style.setProperty('--lx-hit-min', hitMin.toFixed(3) + 'px');
  hud.classList.toggle('lx-compact-hit', hitMin > 46.5);
  if (hud.classList.contains('lx-compact-hit')) {
    const jVis = document.querySelector('#btn-journal-start .q-vis');
    if (jVis) {
      hud.style.setProperty('--lx-journal-w', jVis.offsetWidth + 'px');
      hud.style.setProperty('--lx-journal-h', jVis.offsetHeight + 'px');
    }
  }
  world.resize(W, H);
}

window.addEventListener('resize', applyCanvasSize);

function toLogicalY(clientY) {
  return (clientY - view.oy) / view.scale;
}

/* ------------------------------- 输入 ------------------------------- */

canvas.addEventListener('pointermove', (e) => {
  if (journalOpen) return;
  if (e.pointerType === 'touch' && !dragging) return;
  if (mode !== 'fly') return;
  input.pointerY = toLogicalY(e.clientY);
});

canvas.addEventListener('pointerdown', (e) => {
  if (journalOpen) return;
  dragging = true;
  if (mode === 'fly') {
    input.pointerY = toLogicalY(e.clientY);
    input.dash = true;
    initAudio();
  }
  canvas.setPointerCapture?.(e.pointerId);
});

function endPointer() {
  dragging = false;
  input.dash = false;
  if (matchMedia('(pointer: coarse)').matches) input.pointerY = null;
}

canvas.addEventListener('pointerup', endPointer);
canvas.addEventListener('pointercancel', endPointer);
canvas.addEventListener('pointerleave', () => {
  if (!dragging) input.pointerY = null;
});

window.addEventListener('keydown', (e) => {
  const k = e.code;
  if (k === 'KeyJ') {
    e.preventDefault();
    toggleJournal(!journalOpen);
    return;
  }
  if (journalOpen) {
    if (k === 'Escape') {
      e.preventDefault();
      toggleJournal(false);
    }
    return;
  }
  if (k === 'ArrowUp' || k === 'KeyW') {
    input.up = true;
    e.preventDefault();
  } else if (k === 'ArrowDown' || k === 'KeyS') {
    input.down = true;
    e.preventDefault();
  } else if (k === 'Space') {
    e.preventDefault();
    if (mode === 'start') startRun(false);
    else if (mode === 'fly') input.dash = true;
    else if (mode === 'end') startRun(lastCalm);
  } else if (k === 'Enter' && (mode === 'start' || mode === 'end')) {
    startRun(mode === 'end' ? lastCalm : false);
  } else if (k === 'KeyQ') {
    if (mode === 'fly') finish();
  } else if (k === 'Escape' || k === 'KeyP') {
    if (mode === 'fly') setPause(true);
    else if (mode === 'pause') setPause(false);
  } else if (k === 'KeyM') {
    setMuted(!isMuted());
    updateMute();
  }
});

window.addEventListener('keyup', (e) => {
  const k = e.code;
  if (k === 'ArrowUp' || k === 'KeyW') input.up = false;
  if (k === 'ArrowDown' || k === 'KeyS') input.down = false;
  if (k === 'Space') input.dash = false;
});

window.addEventListener('blur', () => {
  input.up = input.down = input.dash = false;
  if (mode === 'fly') setPause(true);
});

/* ------------------------------- 流程 ------------------------------- */

function startRun(calmRun = false) {
  initAudio();
  toggleJournal(false);
  calm = !!calmRun;
  lastCalm = calm;
  mode = 'fly';
  scroll = 0;
  elapsed = 0;
  petals = 0;
  chimeN = 0;
  eggsFound = [];
  seenEggs.clear();
  eggHinted.clear();
  lastDashAt = -99;
  eggTimer = 0;
  whisperTimer = 0;
  whisperEl.classList.remove('show');
  input.pointerY = null;
  input.dash = false;
  flight.reset();
  flight.calm = calm;
  wake.reset();
  field.reset();
  world.clearPlucks();
  hud.classList.toggle('calm', calm);
  scrStart.classList.add('hidden');
  scrEnd.classList.add('hidden');
  scrPause.classList.add('hidden');
  hud.classList.remove('off');
  dashBox.classList.remove('ready');
}

function setPause(on) {
  if (on && mode !== 'fly') return;
  if (!on && mode !== 'pause') return;
  mode = on ? 'pause' : 'fly';
  scrPause.classList.toggle('hidden', !on);
}

function finish() {
  if (mode !== 'fly' && mode !== 'pause') return;
  mode = 'end';
  scrPause.classList.add('hidden');
  hud.classList.add('off');

  const save = readSave();
  const miles = Math.floor(scroll / MILE);
  const first = eggsFound.filter((id) => !save.eggs.includes(id));
  const res = calm ? null : settleRun({ petals, miles, firstEggs: first.length });

  save.eggs = [...new Set([...save.eggs, ...eggsFound])];
  save.news = [...new Set([...save.news, ...first])];
  if (!calm) {
    save.best = Math.max(save.best, miles);
    save.bestPetals = Math.max(save.bestPetals, petals);
  }
  save.totalPetals += petals;
  save.runs += 1;
  save.lastAt = Date.now();
  writeSave(save);
  foundEver = save.eggs.length;

  renderEnd(res, miles, first);
  scrEnd.classList.remove('hidden');
}

function renderEnd(res, miles, first) {
  document.getElementById('end-mile').textContent = String(miles);
  document.getElementById('end-petals').textContent = String(petals);
  document.getElementById('end-eggs').textContent = String(eggsFound.length);
  scrEnd.classList.toggle('calm', calm);

  if (calm) {
    document.getElementById('end-take').innerHTML =
      '<span class="none">闲飞不计账。花瓣和里数，风自己收着。</span>';
    document.getElementById('end-week').classList.add('hidden');
  } else {
    const bits = [];
    for (const k of ['lingshi', 'herb', 'wu', 'charm']) {
      if (res.got[k] > 0) bits.push(`<span>${RES_NAME[k]} <b>+${res.got[k]}</b></span>`);
    }
    document.getElementById('end-take').innerHTML = bits.length
      ? bits.join('')
      : '<span class="none">这一趟什么也没带回来。风还是好的。</span>';

    const w = res.weekly;
    document.getElementById('end-week').classList.remove('hidden');
    document.getElementById('end-week').textContent =
      `本周已取：灵石 ${w.earned.lingshi}/${w.cap.lingshi} · 悟 ${w.earned.wu}/${w.cap.wu}` +
      ` · 药材 ${w.earned.herb}/${w.cap.herb} · 符 ${w.earned.charm}/${w.cap.charm}` +
      (res.capped ? '（到顶了，多出来的留在风里）' : '');
  }

  const firstEl = document.getElementById('end-first');
  const namesOf = (ids) => ids.map((id) => (EGGS.find((e) => e.id === id) || {}).title).filter(Boolean).join(' · ');
  if (first.length) firstEl.textContent = `初见：${namesOf(first)}`;
  else if (eggsFound.length) firstEl.textContent = `又见：${namesOf(eggsFound)}`;
  else firstEl.textContent = '再往前飞一点，路边有东西。';
}

function goHome() {
  const embedded = window.parent && window.parent !== window;
  if (embedded) {
    try {
      window.parent.postMessage({ type: 'lingxu:petal-return' }, '*');
    } catch {
      /* 老浏览器没有 postMessage 也不能把人卡在这里 */
    }
  } else {
    location.href = './scenes.html?scene=realm';
  }
}

document.getElementById('btn-start').addEventListener('click', () => startRun(false));
document.getElementById('btn-calm').addEventListener('click', () => startRun(true));
document.getElementById('btn-again').addEventListener('click', () => startRun(lastCalm));
document.getElementById('btn-home').addEventListener('click', goHome);
document.getElementById('btn-resume').addEventListener('click', () => setPause(false));
document.getElementById('btn-restart').addEventListener('click', () => startRun(calm));
document.getElementById('btn-pause-home').addEventListener('click', goHome);
document.getElementById('btn-journal-start').addEventListener('click', () => toggleJournal(true));
document.getElementById('btn-journal-end').addEventListener('click', () => toggleJournal(true));
document.getElementById('btn-journal-close').addEventListener('click', () => toggleJournal(false));

// 主游戏那层「归」发来消息：先把这一趟结掉，再回话让它关窗
window.addEventListener('message', (ev) => {
  if (ev.data?.type !== 'lingxu:petal-end') return;
  finish();
  setTimeout(() => {
    try {
      window.parent.postMessage({ type: 'lingxu:petal-return' }, '*');
    } catch {
      /* ignore */
    }
  }, 60);
});

/* ------------------------------- 每帧 ------------------------------- */

function updateDemo(dt) {
  scroll += 62 * dt;
  elapsed += dt;
  flight.y = 372 + Math.sin(elapsed * 0.55) * 30;
  flight.target = flight.y;
  flight.bank = Math.cos(elapsed * 0.55) * 0.05;
  flight.low = 0.2;
  world.update(dt, scroll, 62);
  wake.update(dt, { x: flight.x, y: flight.y, speed: 62, low: 0.15, dash: false });
}

function updateFly(dt) {
  elapsed += dt;
  if (flight.update(dt, input, elapsed)) {
    playWhoosh();
    lastDashAt = elapsed;
  }

  scroll += flight.speed * dt;
  world.update(dt, scroll, flight.speed, { x: flight.x, low: flight.low, dash: flight.dash > 0 });
  wake.update(dt, {
    x: flight.x,
    y: flight.y,
    speed: flight.speed,
    low: flight.low,
    dash: flight.dash > 0,
  });

  const got = field.update(dt, {
    speed: flight.speed,
    px: flight.x,
    py: flight.y,
    w: W,
    t: elapsed,
  });
  for (const g of got) {
    if (g.type === 'petal') {
      petals += PETAL_VALUE;
      playChime(chimeN % 5, 0.07);
      chimeN++;
    } else if (g.type === 'chime') {
      petals += CHIME_VALUE;
      playChime(3 + (chimeN % 5), 0.16);
      chimeN += 2;
    } else if (g.type === 'windseed') {
      petals += CHIME_VALUE;
      flight.refill();
      playChime(6 + (chimeN % 4), 0.15);
      chimeN += 1;
    } else {
      petals += CHEST_VALUE;
      playChime(7, 0.2);
      playBell();
    }
  }

  // 贴地时草尖被扫弯
  if (flight.alt > 0.62) {
    windAcc += dt * (14 + flight.alt * 22);
    while (windAcc >= 1) {
      windAcc -= 1;
      world.bump(flight.x + (Math.random() * 120 - 40), 9 + flight.alt * 16);
    }
  }

  // 风物：落在某一段里，用某种飞法才够得着
  for (const egg of EGGS) {
    if (seenEggs.has(egg.id)) continue;
    const ex = egg.at * MILE - scroll + W * 0.72;
    if (ex > W + 260 || ex < -60) continue;
    if (ex < W * 0.92 && ex > 30 && eggMet(egg)) showEgg(egg);
    else if (ex < 140 && !eggHinted.has(egg.id)) missEgg(egg);
  }

  if (!calm && elapsed >= RUN_SECONDS) finish();

  // 风声跟速度挂钩，半秒调一次就够
  windTimer += dt;
  if (windTimer > 0.5) {
    windTimer = 0;
    setWindLevel(flight.speed / 560);
  }
}

function showEgg(egg) {
  if (seenEggs.has(egg.id)) return;
  seenEggs.add(egg.id);
  eggsFound.push(egg.id);
  const save = readSave();
  const first = !save.eggs.includes(egg.id);
  if (first) foundEver += 1;
  eggTitle.textContent = egg.title;
  eggLine.textContent = egg.line;
  eggTag.textContent = first ? '记下了' : '又见';
  eggCard.classList.add('show');
  playBell();
  clearTimeout(eggTimer);
  eggTimer = setTimeout(() => eggCard.classList.remove('show'), 4600);
  updateHud();
}

/** 这一处风物认不认你，看你是怎么飞过来的 */
function eggMet(egg) {
  switch (egg.cond) {
    case 'low':
      return flight.alt >= 0.5;
    case 'verylow':
      return flight.alt >= 0.78;
    case 'dash':
      return flight.dash > 0;
    case 'calm':
      return elapsed - lastDashAt >= 6;
    case 'high':
      return flight.alt <= 0.28;
    default:
      return true;
  }
}

/** 没够着：只说一句，不拦这一趟 */
function missEgg(egg) {
  eggHinted.add(egg.id);
  if (!egg.miss) return;
  whisperEl.textContent = egg.miss;
  whisperEl.classList.add('show');
  clearTimeout(whisperTimer);
  whisperTimer = setTimeout(() => whisperEl.classList.remove('show'), 3200);
}

/* ------------------------------- 见闻 ------------------------------- */

function renderJournal() {
  const save = readSave();
  const found = new Set([...save.eggs, ...eggsFound]);
  journalSum.textContent = `${found.size} / ${EGGS.length}`;
  startEggs.textContent = `${found.size}/${EGGS.length}`;
  journalList.innerHTML = EGGS.map((egg) => {
    const on = found.has(egg.id);
    return (
      `<article class="j-entry${on ? ' found' : ''}">` +
      `<div class="j-mark">${on ? '见' : '未'}</div>` +
      `<div class="j-body"><h3>${on ? egg.title : '还没遇见'}</h3>` +
      `<p>${on ? egg.line : egg.hint}</p></div>` +
      `</article>`
    );
  }).join('');
}

function toggleJournal(on = !journalOpen) {
  if (on === journalOpen) return;
  journalOpen = on;
  if (on) {
    renderJournal();
    journalEl.classList.remove('hidden');
    requestAnimationFrame(() => journalEl.classList.add('show'));
  } else {
    journalEl.classList.remove('show');
    setTimeout(() => {
      if (!journalOpen) journalEl.classList.add('hidden');
    }, 260);
  }
}

/* ------------------------------- 画 ------------------------------- */

function drawEggs(t) {
  for (const egg of EGGS) {
    const x = egg.at * MILE - scroll + W * 0.72;
    if (x < -320 || x > W + 360) continue;
    const seen = seenEggs.has(egg.id);
    const ready = !seen && eggMet(egg);
    if (!seen) drawEggBeacon(x, egg.y, t, ready);
    if (egg.id === 'cliff') drawCliffEgg(x, t, ready);
    else if (egg.id === 'lamp') drawLampEgg(x, t, seen || ready);
    else if (egg.id === 'sheath') drawSheathEgg(x, t, seen || ready);
    else if (egg.id === 'qin') drawQinEgg(x, t, seen || ready);
    else if (egg.id === 'gourd') drawGourdEgg(x, t, seen || ready);
    else drawNoteEgg(x, t, seen || ready);
  }
}

/** 还没遇见的风物，会在风里留一线光；飞法对了，光就亮一些 */
function drawEggBeacon(x, y, t, ready) {
  const pulse = 0.5 + 0.5 * Math.sin(t * 1.9);
  const a = ready ? 0.3 + pulse * 0.2 : 0.1 + pulse * 0.06;
  const g = ctx.createLinearGradient(x, y - 150, x, y + 16);
  g.addColorStop(0, 'rgba(255,228,176,0)');
  g.addColorStop(0.6, `rgba(255,228,176,${(a * 0.45).toFixed(3)})`);
  g.addColorStop(1, `rgba(255,228,176,${a.toFixed(3)})`);
  ctx.save();
  ctx.fillStyle = g;
  ctx.fillRect(x - 13, y - 150, 26, 166);

  ctx.fillStyle = `rgba(255,243,206,${(0.45 + pulse * 0.3).toFixed(3)})`;
  ctx.beginPath();
  ctx.arc(x, y - 4, 2.2, 0, TAU);
  ctx.fill();

  if (ready) {
    const halo = ctx.createRadialGradient(x, y - 8, 2, x, y - 8, 74);
    halo.addColorStop(0, 'rgba(255,225,166,0.22)');
    halo.addColorStop(1, 'rgba(255,210,150,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(x, y - 8, 74, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = `rgba(255,236,192,${(0.18 + pulse * 0.14).toFixed(3)})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(x, y - 8, 26 + pulse * 10, 0, TAU);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCliffEgg(x, t, ready) {
  ctx.save();
  if (ready) {
    const glow = ctx.createRadialGradient(x - 8, 445, 4, x - 8, 445, 110);
    glow.addColorStop(0, 'rgba(255,230,176,0.16)');
    glow.addColorStop(1, 'rgba(255,220,160,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x - 8, 445, 110, 0, TAU);
    ctx.fill();
  }
  const base = GROUND_Y + 40;
  ctx.beginPath();
  ctx.moveTo(x - 96, base);
  ctx.lineTo(x - 78, 452);
  ctx.lineTo(x - 52, 402);
  ctx.lineTo(x - 22, 424);
  ctx.lineTo(x + 6, 382);
  ctx.lineTo(x + 32, 414);
  ctx.lineTo(x + 56, 444);
  ctx.lineTo(x + 82, base);
  ctx.closePath();
  ctx.fillStyle = '#0b1312';
  ctx.fill();

  ctx.strokeStyle = 'rgba(148,170,168,0.13)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(x - 60 + i * 26, 470 + i * 22);
    ctx.lineTo(x - 34 + i * 26, 500 + i * 22);
    ctx.stroke();
  }

  // 那道剑痕
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(255,236,186,0.13)';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(x - 40, 492);
  ctx.lineTo(x + 22, 398);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,247,218,0.72)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 40, 492);
  ctx.lineTo(x + 22, 398);
  ctx.stroke();
  ctx.restore();
  ctx.restore();
}

function drawLampEgg(x, t, lit) {
  ctx.save();
  const halo = 0.18 + (lit ? 0.24 : 0) + Math.sin(t * 2) * 0.03;

  // 石台
  ctx.fillStyle = '#0d1615';
  ctx.beginPath();
  ctx.moveTo(x - 52, GROUND_Y + 40);
  ctx.lineTo(x - 34, 602);
  ctx.lineTo(x + 28, 596);
  ctx.lineTo(x + 46, GROUND_Y + 40);
  ctx.closePath();
  ctx.fill();

  // 灯柱
  ctx.fillStyle = '#131e1c';
  ctx.fillRect(x - 9, 546, 18, 56);

  // 灯箱
  if (lit) {
    const g = ctx.createRadialGradient(x, 526, 0, x, 526, 96);
    g.addColorStop(0, `rgba(255,214,150,${halo + 0.3})`);
    g.addColorStop(0.5, `rgba(255,196,120,${halo * 0.5})`);
    g.addColorStop(1, 'rgba(255,180,100,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, 526, 96, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = '#182321';
  ctx.fillRect(x - 18, 512, 36, 34);
  ctx.fillStyle = lit ? 'rgba(255,220,158,0.9)' : 'rgba(126,138,128,0.16)';
  ctx.fillRect(x - 11, 518, 22, 22);
  ctx.fillStyle = '#0f1716';
  ctx.beginPath();
  ctx.moveTo(x - 24, 512);
  ctx.lineTo(x, 496);
  ctx.lineTo(x + 24, 512);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawSheathEgg(x, t, lit) {
  ctx.save();
  ctx.translate(x, GROUND_Y + 8);
  ctx.rotate(-0.07 + Math.sin(t * 0.8) * 0.01);

  const g = ctx.createLinearGradient(-8, 0, 8, 0);
  g.addColorStop(0, '#0f1918');
  g.addColorStop(0.5, '#26332f');
  g.addColorStop(1, '#0b1413');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-7, 4);
  ctx.lineTo(-6.5, -88);
  ctx.lineTo(6.5, -92);
  ctx.lineTo(7.5, 4);
  ctx.closePath();
  ctx.fill();

  // 鞘口朝东
  ctx.strokeStyle = lit ? 'rgba(246,219,160,0.92)' : 'rgba(214,188,132,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-6.5, -86);
  ctx.lineTo(6.5, -90);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(214,188,132,0.4)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-7, -40);
  ctx.lineTo(7, -43);
  ctx.stroke();

  // 红穗
  ctx.strokeStyle = 'rgba(186,78,68,0.72)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(6, -88);
  ctx.bezierCurveTo(16 + Math.sin(t * 1.4) * 4, -76, 12, -62, 18, -52);
  ctx.stroke();
  ctx.restore();
}

function drawQinEgg(x, t, lit) {
  ctx.save();
  const base = GROUND_Y + 10;

  // 平石
  ctx.fillStyle = '#0b1312';
  ctx.beginPath();
  ctx.ellipse(x + 4, base, 96, 26, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#121c1a';
  ctx.beginPath();
  ctx.ellipse(x, base - 7, 76, 20, 0, 0, TAU);
  ctx.fill();

  if (lit) {
    const glow = ctx.createRadialGradient(x, base - 24, 4, x, base - 24, 90);
    glow.addColorStop(0, 'rgba(255,222,164,0.16)');
    glow.addColorStop(1, 'rgba(255,212,150,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, base - 24, 90, 0, TAU);
    ctx.fill();
  }

  // 琴
  ctx.save();
  ctx.translate(x, base - 18);
  ctx.rotate(-0.03 + Math.sin(t * 0.7) * 0.006);
  const g = ctx.createLinearGradient(0, -10, 0, 10);
  g.addColorStop(0, '#3d2c23');
  g.addColorStop(1, '#181110');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-54, -9);
  ctx.quadraticCurveTo(-60, 0, -54, 9);
  ctx.lineTo(54, 9);
  ctx.quadraticCurveTo(60, 0, 54, -9);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(211,178,128,0.3)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-54, -9);
  ctx.quadraticCurveTo(-60, 0, -54, 9);
  ctx.stroke();

  // 七弦，断了一根
  for (let i = 0; i < 7; i++) {
    const y = -5.4 + i * 1.9;
    ctx.strokeStyle = i === 3 ? 'rgba(205,190,158,0.22)' : 'rgba(240,226,192,0.55)';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(-46, y);
    ctx.lineTo(i === 3 ? 6 : 46, y);
    ctx.stroke();
  }
  // 断下来的那截
  ctx.strokeStyle = 'rgba(240,226,192,0.35)';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(6, -0.1);
  ctx.quadraticCurveTo(12, 8, 8, 14 + Math.sin(t * 1.2) * 2);
  ctx.stroke();
  ctx.restore();
  ctx.restore();
}

function drawGourdEgg(x, t, lit) {
  ctx.save();
  const sway = Math.sin(t * 0.9) * 0.06;
  const baseY = 188;

  // 从画面上沿垂下来的松枝
  ctx.strokeStyle = '#0a1110';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x - 150, 96);
  ctx.bezierCurveTo(x - 90, 150, x - 20, 158, x + 54, baseY - 4);
  ctx.stroke();
  ctx.strokeStyle = '#101917';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 9; i++) {
    const u = i / 8;
    const px = x - 150 + u * 204;
    const py = 96 + u * 88 + Math.sin(u * 3) * 10;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px - 16 - (i % 3) * 6, py + 18 + (i % 2) * 8);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px + 12 + (i % 2) * 8, py + 22 + (i % 3) * 6);
    ctx.stroke();
  }

  // 葫芦
  ctx.save();
  ctx.translate(x + 42, baseY + 24);
  ctx.rotate(sway);
  if (lit) {
    const glow = ctx.createRadialGradient(0, 6, 2, 0, 6, 76);
    glow.addColorStop(0, 'rgba(255,220,158,0.2)');
    glow.addColorStop(1, 'rgba(255,210,150,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 6, 76, 0, TAU);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(200,182,142,0.55)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(0, -30);
  ctx.lineTo(0, -16);
  ctx.stroke();
  const g = ctx.createLinearGradient(-9, -14, 9, 16);
  g.addColorStop(0, '#d8b878');
  g.addColorStop(0.55, '#a8813f');
  g.addColorStop(1, '#6d5128');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, -6, 7.2, 9.4, 0, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, 8, 10.4, 12.6, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,244,208,0.5)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-4, -11);
  ctx.quadraticCurveTo(-7, -5, -4, 0);
  ctx.stroke();
  // 塞子
  ctx.fillStyle = '#4a3924';
  ctx.fillRect(-2.6, -18, 5.2, 4);
  ctx.restore();
  ctx.restore();
}

function drawNoteEgg(x, t, lit) {
  ctx.save();
  const bob = Math.sin(t * 1.2) * 6;
  ctx.translate(x, 300 + bob);
  ctx.rotate(Math.sin(t * 0.9) * 0.12);
  if (lit) {
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 66);
    glow.addColorStop(0, 'rgba(255,232,184,0.24)');
    glow.addColorStop(1, 'rgba(255,220,160,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 66, 0, TAU);
    ctx.fill();
  }
  // 一张被风托住的纸
  ctx.fillStyle = 'rgba(242,234,211,0.92)';
  ctx.beginPath();
  ctx.moveTo(-15, -18);
  ctx.quadraticCurveTo(2, -22, 15, -14);
  ctx.lineTo(13, 17);
  ctx.quadraticCurveTo(-2, 21, -14, 14);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(92,80,62,0.22)';
  ctx.lineWidth = 0.7;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(-8, -7 + i * 7);
    ctx.lineTo(9, -9 + i * 7);
    ctx.stroke();
  }
  // 系着它的那根红线
  ctx.strokeStyle = 'rgba(184,80,68,0.6)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(14, 12);
  ctx.bezierCurveTo(28 + Math.sin(t * 1.5) * 4, 22, 22, 36, 34, 44);
  ctx.stroke();
  ctx.restore();
}

function render() {
  const dpr = view.dpr;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#06090d';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.setTransform(dpr * view.scale, 0, 0, dpr * view.scale, view.ox * dpr, view.oy * dpr);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  ctx.clip();

  world.draw(ctx, scroll);
  drawEggs(world.t);
  wake.drawRibbon(ctx);
  field.draw(ctx);
  drawSwordsman(ctx, flight, world.t);
  wake.drawPetals(ctx);
  world.drawBlades(ctx, scroll);
  world.drawGrade(ctx);
  world.drawGrain(ctx);

  ctx.restore();
}

/* ------------------------------- HUD ------------------------------- */

function setText(el, v) {
  if (el && el.textContent !== v) el.textContent = v;
}

function updateHud() {
  if (mode !== 'fly' && mode !== 'pause') return;
  setText(mileEl, String(Math.floor(scroll / MILE)));
  setText(petalEl, String(petals));
  setText(eggCountEl, String(foundEver));
  if (calm) {
    setText(timeK, '风');
    setText(timeEl, '闲');
    setText(timeUnit, '');
  } else {
    setText(timeK, '余息');
    setText(timeEl, String(Math.max(0, Math.ceil(RUN_SECONDS - elapsed))));
    setText(timeUnit, '息');
  }
  const p = flight.dashReady;
  dashFill.style.transform = `scaleX(${clamp(p, 0, 1).toFixed(3)})`;
  dashBox.classList.toggle('ready', p >= 1);
}

function updateMute() {
  muteEl.textContent = isMuted() ? '风 · 静' : '风 · 鸣';
  muteEl.classList.toggle('off', isMuted());
}

/* ------------------------------- 主循环 ------------------------------- */

let last = performance.now();

function loop(now) {
  let dt = (now - last) / 1000;
  last = now;
  if (!Number.isFinite(dt) || dt < 0) dt = 0;
  dt = Math.min(dt, 0.05);

  if (journalOpen) {
    // 见闻摊开的时候，风也停一停
  } else if (mode === 'fly') updateFly(dt);
  else if (mode === 'start') updateDemo(dt);
  else if (mode === 'end') {
    scroll += 48 * dt;
    world.update(dt, scroll, 48);
    wake.update(dt, { x: flight.x, y: flight.y, speed: 48, low: 0.1, dash: false });
  }

  render();
  if (mode === 'fly' || mode === 'pause') updateHud();

  // 帧率掉得厉害就把像素比降一档，先保住顺滑
  fpsAcc += dt;
  fpsN += 1;
  if (fpsAcc > 2.2) {
    const fps = fpsN / fpsAcc;
    if (fps < 46 && dprCap > 1) {
      dprCap = Math.max(1, dprCap - 0.5);
      applyCanvasSize();
    }
    fpsAcc = 0;
    fpsN = 0;
  }

  requestAnimationFrame(loop);
}

/* ------------------------------- 启动 ------------------------------- */

applyCanvasSize();
updateMute();
flight.y = flight.target = 372;

const bootSave = readSave();
foundEver = bootSave.eggs.length;
startEggs.textContent = `${foundEver}/${EGGS.length}`;
if (bootSave.best > 0) {
  startBest.textContent =
    `最好的一趟：${bootSave.best} 里 · 花瓣 ${bootSave.bestPetals} · 遇见过 ${foundEver}/${EGGS.length}`;
} else {
  startBest.textContent = '第一次来。风不认人，也不赶人。';
}

requestAnimationFrame(loop);

/* 调试口子：只有带 ?debug=1 才挂出来，方便本地把一趟快进到落风 */
if (new URLSearchParams(location.search).has('debug')) {
  window.__petal = {
    start: (calmRun = false) => startRun(calmRun),
    finish,
    egg: (id) => {
      const e = EGGS.find((x) => x.id === id);
      if (e && !seenEggs.has(e.id)) showEgg(e);
    },
    fly: (sec) => {
      const step = 1 / 60;
      for (let i = 0; i < sec * 60 && mode === 'fly'; i++) updateFly(step);
    },
    warp: (li) => {
      scroll = Math.max(0, li * MILE - 620);
    },
    state: () => ({
      mode, calm, journalOpen, scroll, petals, eggsFound, elapsed,
      mile: Math.floor(scroll / MILE), alt: flight.alt, dash: flight.dash, cd: flight.cd,
    }),
    setMuted: (v) => {
      setMuted(v);
      updateMute();
    },
  };
}
