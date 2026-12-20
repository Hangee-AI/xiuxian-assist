/* W7-J00 触碰标注：新增三机位模式（山门/剑冢/后山）——镜头构图 + 逐机位光照/雾/粒子/色调，
 * 可用 P/顶栏「机位」/ ?shot=gate|sword|backhill 进出；不改移动/技能/落点/回山流程，不改路由与存档 key。 */
/* W7-C3（2026-12-18）：五技能各一条 sound.skill(id)；破坏 sound.breakObj；拾取 sound.pickup；
 * 见闻录展开 sound.insight；同一技能不再叠 whoosh / impact 第二条音效；debug.audio() 暴露实测状态。 */
/* W7-D2（2026-12-19）：三区各 1 个云游斗法点——按提示（空格/左键）命中 3 次（8–12 秒）；
 * 成功 +斗法见闻/灵石，失败可原地重试；reduceMotion/低画质走静态降级；不改移动/技能主循环。 */
/* W7-B5 触碰标注：云游初始化改为异步分段构建（world.onStage 上报真实阶段），
 * 加载页进度只由真实完成事件推进；支持轻量版不拉主视觉。未改路由/存档 key。 */
/* 《灵墟 · 云游》入口：renderer / scene / 主循环 / 输入 / 相机 / 5 技能 / 地形与建筑破坏 /
 * 见闻 6 点 / 落地 CG / 存档 lingxu.yujian.v1 / 调试 API window.__yujian。
 * 不改主游戏任何文件；独立页面 yujian.html。 */
import * as THREE from 'three';
import { createLoader, detectMode } from '../w7b5.js';
import { buildWorld, ROUTE_INFO, INSIGHT_DEFS, LANDING, WATER } from './world.js';
import { Hero } from './hero.js';
import { FX, Sound } from './fx.js';
import { SHOTS, getShot, createShotDirector } from './shots.js';
import {
  YUJIAN_KEY, readYujianSave, writeYujianSave, markYujianLanding, appendYujianReturn,
} from '../yujian-bridge.js';
import {
  YUJIAN_DUELS, DUEL_ROUNDS, DUEL_PREP_MS, DUEL_WINDOW_MS, DUEL_TOTAL_MS,
  createDuelState, duelTap, duelStep, duelRetry, duelRoundInfo,
} from './duel.js';

const BOOT_AT = performance.now();
const SAVE_KEY = YUJIAN_KEY;
const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ------------------------------------------------------------------ */
/* 技能表                                                              */
/* ------------------------------------------------------------------ */
const SKILLS = {
  nine: { key: '1', name: '九剑', cd: 0, cost: 0, gain: 8 },
  slash: { key: '2', name: '斩空诀', cd: 1.5, cost: 0 },
  rain: { key: '3', name: '七十二剑', cd: 6, cost: 0 },
  seal: { key: '4', name: '翻天印', cd: 7, cost: 0 },
  allsword: { key: '5', name: '万剑归一', cd: 10, cost: 100 },
};
const SKILL_ORDER = ['nine', 'slash', 'rain', 'seal', 'allsword'];

/* ------------------------------------------------------------------ */
/* 存档（只写 lingxu.yujian.v1；绝不碰 lingxu.save.v1）                 */
/* ------------------------------------------------------------------ */
let save = readYujianSave();
function persistSave() {
  try {
    save.best = {
      ...save.best,
      seen: Object.keys(save.seen).filter((k) => save.seen[k]).length,
      broken: stats.broken,
      lastZone: state.zone,
    };
    writeYujianSave(save);
  } catch { /* ignore */ }
}

/* ------------------------------------------------------------------ */
/* 启动世界                                                            */
/* ------------------------------------------------------------------ */
const params = new URLSearchParams(location.search);
const canvas = $('stage');
const COARSE = (() => { try { return window.matchMedia('(pointer: coarse)').matches; } catch { return false; } })();
let isMobile = window.innerWidth <= 760 || COARSE;
const wantShadow = !params.has('noshadow');
let renderer, scene, camera, world, fx, hero, sound;
let shadowOn = false;
let booted = false;
let loadMs = 0;
const INIT_PREFS = duelPrefs(); // W7-D2：低画质/减少动效在首帧即生效

const YJ_STAGE_LABELS = {
  terrain: '铺开山门地形',
  env: '点亮云海天光',
  gate: '立起山门牌坊',
  sword: '铸就剑冢万剑',
  backhill: '推开三界门',
  grass: '铺开山间草木',
  batch: '合拢山石画幅',
  points: '点亮六处见闻',
};
let yjLoader = null;

/* W7-B5：加载页真实进度。每一步只在对应资源/构建阶段真正完成后记账。 */
async function initYujian() {
  const mode = detectMode();
  const loadingEl = $('loading');
  const lite = mode.lite || !!loadingEl?.classList.contains('lite');
  const loader = createLoader({
    root: loadingEl, lite,
    bar: $('ld-bar'), pct: $('ld-pct'), phaseEl: $('ld-phase'), tipEl: $('ld-tip'),
  });
  yjLoader = loader;
  loader.register('module', '载入御剑云游卷册', 1);
  loader.complete('module');
  if (!lite) {
    loader.register('keyart', '展开御剑云游主视觉', 1);
    const img = $('ld-img');
    const done = () => loader.complete('keyart');
    if (!img || img.complete) done();
    else {
      img.addEventListener('load', done, { once: true });
      img.addEventListener('error', done, { once: true });
    }
  }
  loader.register('renderer', '唤醒御剑灵台', 1);
  for (const name of Object.keys(YJ_STAGE_LABELS)) loader.register(`world:${name}`, YJ_STAGE_LABELS[name], 1);
  loader.register('first-frame', '落下第一帧云海', 1);

  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: !isMobile && !INIT_PREFS.lowQ, alpha: false, powerPreference: 'high-performance' });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.03;
    shadowOn = wantShadow && !isMobile && !INIT_PREFS.lowQ;
    renderer.shadowMap.enabled = shadowOn;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, INIT_PREFS.lowQ ? 0.7 : 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    loader.complete('renderer');

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(60, window.innerWidth / Math.max(1, window.innerHeight), 0.1, 520);
    camera.rotation.order = 'YXZ';
    scene.add(camera);

    world = await buildWorld({
      renderer, scene, camera, mobile: isMobile, shadow: shadowOn,
      onStage: ({ phase, status }) => {
        if (!YJ_STAGE_LABELS[phase]) return;
        const id = `world:${phase}`;
        if (status === 'start') loader.start(id);
        else loader.complete(id);
      },
    });
    renderer.toneMappingExposure = world.env.expo * 1.1;
    fx = new FX(scene);
    hero = new Hero(scene);
    sound = new Sound();
    booted = true;
    boot();
  } catch (err) {
    console.error('[yujian] 初始化失败', err);
    const fail = $('loading');
    if (fail) {
      fail.classList.add('error');
      fail.classList.remove('done');
      fail.innerHTML = `<div class="ld-error-msg">御剑云游无法呈现：${esc((err && err.message) || err)}</div>`
        + '<div class="ld-links"><a href="./scenes.html?scene=map">回舆图</a><a href="./index.html">回标题</a></div>';
    }
    if (loader) {
      loader.state.error = String((err && err.message) || err);
      window.__lxLoading = loader.state;
    }
  }
}

/* ------------------------------------------------------------------ */
/* 运行态                                                              */
/* ------------------------------------------------------------------ */
const player = {
  pos: new THREE.Vector3(0, 4, 48),
  yaw: 0, pitch: -0.06, roll: 0,
  speed: 0, vy: 0,
  sprint: false, energy: 100,
  turn: 0, firstPerson: false,
};
const cds = { nine: 0, slash: 0, rain: 0, seal: 0, allsword: 0 };
const stats = { broken: 0, craters: 0 };
let lastImpact = null;
let elapsed = 0;
let lastT = 0;
let rawFps = 60, fpsEma = 60, fpsShown = 0, fpsDisplay = 0;
let fpsWinStart = 0, fpsFrames = 0, fpsCurrent = 60;
const lastShadowPos = new THREE.Vector3(9999, 0, 0);
let zone = 'gate';
let paused = false;
let journalOpen = false;
let nearPoint = null;
let nearLanding = false;
let nearDuel = null;
let promptAction = null;
/* W7-D2：斗法状态（独立于移动/技能主循环；active 时只接管 空格/左键 输入）。 */
const duel = {
  active: false,
  state: null,
  def: null,
  finished: false,
  firstWin: false,
  note: '',
  noteUntil: 0,
  viewSig: '',
};

let cardTimer = 0;
let toastTimer = 0;
let shakeAmp = 0;
let ready = false;
let gated = false;

/* W7-J00：三机位状态（独立于移动/技能/落地 CG；退出即还原环境与相机） */
let shotDirector = null;
let shotMode = null;          // null | 'gate' | 'sword' | 'backhill'
let shotAuto = false;
let shotAutoTimer = 0;
let shotClean = false;
let shotStartedAt = 0;
let shotBlend = 1;
let shotFromFov = 60;
let shotExitFov = 0;
let shotExitAt = 0;
const BASE_FOV = 60;
const SHOT_BLEND_MS = 720;
const shotFromPos = new THREE.Vector3();
const shotFromLook = new THREE.Vector3();
const _shotPos = new THREE.Vector3();
const _shotLook = new THREE.Vector3();

const cg = { active: false, phase: '', t: 0, from: new THREE.Vector3(), to: new THREE.Vector3(), navigated: false };
const camPos = new THREE.Vector3();
const camLook = new THREE.Vector3();
const keys = new Set();
const touch = { fwd: false, left: false, right: false, up: false, down: false, sprint: false };
const pending = [];
const temps = [];

const state = {
  ready: false, zone: 'gate', pos: [0, 0, 0], yaw: 0, pitch: 0, speed: 0, energy: 100,
  sprinting: false, firstPerson: false, cooldowns: { ...cds },
  destroyed: 0, broken: 0, breakablesTotal: 0, breakablesAlive: 0,
  seen: {}, seenCount: 0, cgShown: !!save.cgShown, cgPhase: '', fps: 60, loadMs: 0, buildMs: 0,
  landingDist: 0, journalOpen: false, paused: false, shadow: shadowOn, lastImpact: null,
  duelActive: false, duelId: '', duelRound: 0, duelHits: 0, duelOutcome: null, duelWins: [],
  shot: '', shotAuto: false, shotClean: false,
};

/* ------------------------------------------------------------------ */
/* UI 引用                                                             */
/* ------------------------------------------------------------------ */
const elLoading = $('loading');
const elZone = $('zone-pill');
const elSeen = $('hud-seen');
const elBroken = $('hud-broken');
const elFps = $('hud-fps');
const elEnergyFill = $('energy-fill');
const elEnergyNum = $('energy-num');
const elPrompt = $('prompt');
const elToast = $('toast');
const elCard = $('card');
const elCardTitle = $('card-title');
const elCardText = $('card-text');
const elJournal = $('journal');
const elJList = $('j-list');
const elJProg = $('j-prog');
const elCg = $('cg');
const elCgFade = $('cg-fade');
const elCgImg = $('cg-img');
const elSkillbar = $('skillbar');
const elAudioTxt = $('audio-txt');
const elDuel = $('duel');
const elDuelZone = $('duel-zone');
const elDuelRound = $('duel-round');
const elDuelName = $('duel-name');
const elDuelFoe = $('duel-foe');
const elDuelRing = $('duel-ring');
const elDuelCue = $('duel-cue');
const elDuelLine = $('duel-line');
const elDuelPips = $('duel-pips');
const elDuelKeys = $('duel-keys');
const elDuelResult = $('duel-result');
const elDuelResTitle = $('duel-res-title');
const elDuelResText = $('duel-res-text');
const elDuelResReward = $('duel-res-reward');
const elDuelActions = $('duel-actions');
const elDuelRetry = $('duel-retry');
const elDuelExit = $('duel-exit');
const elShotUi = $('shot-ui');
let skillBtns = {};

function buildSkillbar() {
  const host = $('skills');
  if (!host) return;
  host.innerHTML = SKILL_ORDER.map((id) => {
    const s = SKILLS[id];
    return `<button class="sk" type="button" data-skill="${id}" aria-label="${s.name}">`
      + `<span class="sk-key">${s.key}</span><span class="sk-name">${s.name}</span>`
      + `<span class="sk-cd" aria-hidden="true"></span></button>`;
  }).join('');
  skillBtns = {};
  for (const b of host.querySelectorAll('.sk')) {
    skillBtns[b.dataset.skill] = b;
    b.addEventListener('click', (e) => { e.preventDefault(); if (duel.active) return; sound && sound.enable(); cast(b.dataset.skill); });
  }
}

function zoneInfo(id) { return ROUTE_INFO.find((r) => r.id === id) || ROUTE_INFO[0]; }

function updateHud(force = false) {
  const seenCount = INSIGHT_DEFS.reduce((n, d) => n + (save.seen[d.id] ? 1 : 0), 0);
  if (force || elSeen.textContent !== `${seenCount}/6`) elSeen.textContent = `${seenCount}/6`;
  if (force || elBroken.textContent !== String(stats.broken)) elBroken.textContent = String(stats.broken);
  const zn = zoneInfo(zone);
  elZone.textContent = `${zn.ch} · ${zn.name}`;
  elZone.dataset.zone = zone;

  const ef = `${clamp(player.energy, 0, 100).toFixed(0)}%`;
  elEnergyFill.style.width = ef;
  elEnergyNum.textContent = String(Math.round(player.energy));
  elEnergyFill.classList.toggle('full', player.energy >= 99.5);

  for (const id of SKILL_ORDER) {
    const b = skillBtns[id]; if (!b) continue;
    const cd = cds[id] || 0;
    const cdTxt = cd > 0.05 ? (cd >= 1 ? cd.toFixed(1) : cd.toFixed(1)) : '';
    const cdEl = b.querySelector('.sk-cd');
    if (cdEl && cdEl.textContent !== cdTxt) cdEl.textContent = cdTxt;
    b.classList.toggle('cooling', cd > 0.05);
    b.classList.toggle('need', id === 'allsword' && player.energy < 99.5);
  }
  if (elFps) elFps.textContent = fpsDisplay ? `${Math.round(fpsDisplay)} fps` : '-- fps';
  elJournal.classList.toggle('show', journalOpen);
  state.journalOpen = journalOpen;
  state.paused = paused;
}

function renderJournal() {
  if (!elJList) return;
  const seenCount = INSIGHT_DEFS.reduce((n, d) => n + (save.seen[d.id] ? 1 : 0), 0);
  const duelWon = YUJIAN_DUELS.reduce((n, d) => n + (save.duelSeen && save.duelSeen[d.insightId] ? 1 : 0), 0);
  elJProg.textContent = `已得 ${seenCount} / ${INSIGHT_DEFS.length} · 斗法 ${duelWon} / ${YUJIAN_DUELS.length}`;
  const insightHtml = INSIGHT_DEFS.map((d) => {
    const got = !!save.seen[d.id];
    return `<div class="j-item ${got ? 'got' : ''}">
      <div class="j-mark">${got ? '见' : '隐'}</div>
      <div class="j-body"><div class="j-label">${esc(d.label)}</div><div class="j-text">${got ? esc(d.text) : '尚在云山之中，未曾见到。'}</div></div>
    </div>`;
  }).join('');
  const duelHtml = YUJIAN_DUELS.map((d) => {
    const got = !!(save.duelSeen && save.duelSeen[d.insightId]);
    return `<div class="j-item j-duel ${got ? 'got' : ''}">
      <div class="j-mark">${got ? '胜' : '剑'}</div>
      <div class="j-body"><div class="j-label">${esc(d.insightLabel)} · ${esc(d.name)}</div><div class="j-text">${got ? esc(d.insightText) : `在${esc(zoneInfo(d.zone).name)}寻见${esc(d.name)}，三剑全中可得此录。`}</div></div>
    </div>`;
  }).join('');
  elJList.innerHTML = `${insightHtml}<div class="j-sub">斗法见闻 · 三区各一</div>${duelHtml}`;
}

function toggleJournal(force = null) {
  journalOpen = force === null ? !journalOpen : !!force;
  if (journalOpen) {
    renderJournal();
    sound && sound.enable();
    sound && sound.insight();
  }
  updateHud(true);
  return journalOpen;
}

function showToast(msg, ms = 1600) {
  if (!elToast) return;
  elToast.textContent = msg;
  elToast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => elToast.classList.remove('show'), ms);
}

function showCard(title, text) {
  if (!elCard) return;
  elCardTitle.textContent = title;
  elCardText.textContent = text;
  elCard.classList.add('show');
  clearTimeout(cardTimer);
  cardTimer = setTimeout(() => elCard.classList.remove('show'), 2800);
}

function setPrompt(text, action, key = 'E') {
  promptAction = action || null;
  if (!text) {
    elPrompt.classList.remove('show');
    elPrompt.textContent = '';
    return;
  }
  const wide = String(key).length > 1 ? ' wide' : '';
  elPrompt.innerHTML = `<span class="p-key${wide}">${esc(key)}</span><span>${esc(text)}</span>`;
  elPrompt.classList.add('show');
}

/* ------------------------------------------------------------------ */
/* W7-D2 · 云游斗法点（三区各 1 个；不改移动/技能主循环）              */
/* ------------------------------------------------------------------ */
function duelPrefs() {
  let s = {};
  try { s = JSON.parse(localStorage.getItem('lingxu.settings.v1') || '{}') || {}; } catch { /* ignore */ }
  let sysReduce = false;
  try {
    sysReduce = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch { /* ignore */ }
  const reduceMotion = !!(s.reduceMotion || sysReduce || params.get('reduce') === '1');
  const lowQ = !!(s.quality === 'low' || params.get('low') === '1');
  return { reduceMotion, lowQ, reduced: reduceMotion || lowQ };
}

function duelPointList() { return world && world.duels ? world.duels : []; }
function duelPointById(id) { return duelPointList().find((p) => p.duel === id) || null; }
function duelDefById(id) {
  return YUJIAN_DUELS.find((d) => d.id === id || d.zone === id || d.insightId === id) || null;
}

function applyDuelView(force = false) {
  if (!elDuel) return;
  if (!duel.active || !duel.state || !duel.def) {
    if (elDuel.classList.contains('show')) {
      elDuel.classList.remove('show', 'prep', 'window', 'result', 'win', 'lose', 'hit', 'reduced');
    }
    return;
  }
  const st = duel.state, def = duel.def;
  const info = duelRoundInfo(st);
  const reduced = !!(st.reduceMotion || st.lowQ);
  const noteOn = !!(duel.note && performance.now() < duel.noteUntil);
  const sig = [info.phase, info.round, info.hits, info.misses, info.outcome, reduced, duel.firstWin, info.attempts, noteOn].join('|');
  const changed = force || sig !== duel.viewSig;
  duel.viewSig = sig;

  elDuel.classList.add('show');
  elDuel.classList.toggle('reduced', reduced);
  elDuel.classList.toggle('prep', info.phase === 'prep');
  elDuel.classList.toggle('window', info.phase === 'window');
  elDuel.classList.toggle('result', info.phase === 'result');
  elDuel.classList.toggle('win', info.outcome === 'win');
  elDuel.classList.toggle('lose', info.outcome === 'lose');
  elDuel.classList.toggle('hit', st.hitFlash > 0.02);
  elDuel.dataset.phase = info.phase;
  elDuel.dataset.zone = def.zone;
  elDuel.dataset.reduced = reduced ? '1' : '0';
  if (elDuelRing) elDuelRing.style.setProperty('--p', (info.phase === 'prep' ? info.progress : 1).toFixed(3));

  if (!changed) return;
  const zn = zoneInfo(def.zone);
  if (elDuelZone) elDuelZone.textContent = `${zn.ch} · ${zn.name}`;
  if (elDuelName) elDuelName.textContent = def.name;
  if (elDuelFoe) elDuelFoe.textContent = `对 · ${def.foe}`;
  if (elDuelPips && (!elDuelPips.children.length || force)) {
    elDuelPips.innerHTML = Array.from({ length: DUEL_ROUNDS }, (_, i) => `<span class="duel-pip" data-i="${i}"></span>`).join('');
  }
  if (info.phase === 'result') {
    if (elDuelRound) elDuelRound.textContent = info.outcome === 'win' ? '胜' : '未中';
    if (elDuelCue) elDuelCue.textContent = info.outcome === 'win' ? '三剑全中' : `三剑中 ${info.hits} 剑`;
    if (elDuelLine) elDuelLine.textContent = info.outcome === 'win' ? def.insightText : `${def.foe}退开一线。${def.lines.miss}`;
    if (elDuelKeys) elDuelKeys.hidden = true;
    if (elDuelResult) elDuelResult.hidden = false;
    if (elDuelActions) elDuelActions.hidden = false;
    if (elDuelResTitle) {
      elDuelResTitle.textContent = info.outcome === 'win'
        ? (duel.firstWin ? '胜 · 斗法见闻已录' : '胜 · 再战已无新赏')
        : '未中 · 可再战';
    }
    if (elDuelResText) {
      elDuelResText.textContent = info.outcome === 'win'
        ? def.insightText
        : `这一场三剑只中 ${info.hits} 剑。${def.foe}不追，原地等你再出剑。`;
    }
    if (elDuelResReward) {
      elDuelResReward.textContent = info.outcome === 'win'
        ? (duel.firstWin ? `见闻「${def.insightLabel}」+1 · 灵石 +${def.lingshi}` : `见闻「${def.insightLabel}」已在册 · 本次不计新赏`)
        : '未损见闻、未扣灵石 · 可原地重试';
    }
    if (elDuelRetry) elDuelRetry.textContent = info.outcome === 'win' ? '再战（不计新赏）' : '再战一场';
  } else {
    if (elDuelRound) elDuelRound.textContent = `第 ${info.round} / ${DUEL_ROUNDS} 剑`;
    if (elDuelCue) elDuelCue.textContent = info.inWindow ? '破绽 · 出剑！' : '凝势 · 看准破绽';
    if (elDuelLine) {
      elDuelLine.textContent = info.inWindow
        ? '按 空格 / 左键 · 命中这一剑'
        : (noteOn ? duel.note : def.lines.prep);
    }
    if (elDuelKeys) elDuelKeys.hidden = false;
    if (elDuelResult) elDuelResult.hidden = true;
    if (elDuelActions) elDuelActions.hidden = true;
  }
  if (elDuelPips) {
    for (const pip of elDuelPips.querySelectorAll('.duel-pip')) {
      const i = Number(pip.dataset.i);
      pip.classList.toggle('hit', !!st.hitRounds[i]);
      pip.classList.toggle('miss', st.roundResults[i] === 'miss');
      pip.classList.toggle('current', info.phase !== 'result' && i === st.round);
    }
  }
}

function startDuel(def, retry = false) {
  if (!def || !ready || cg.active || journalOpen) return false;
  if (duel.active && !retry) return false;
  if (duel.active && retry) return retryDuel();
  const prefs = duelPrefs();
  duel.active = true;
  duel.def = def;
  duel.state = createDuelState(def, { reduceMotion: prefs.reduceMotion, lowQ: prefs.lowQ });
  duel.finished = false;
  duel.firstWin = false;
  duel.note = '';
  duel.noteUntil = 0;
  duel.viewSig = '';
  // 清掉移动输入与拖拽态（不碰 updateMovement / cast 主循环）
  keys.clear();
  for (const k of Object.keys(touch)) touch[k] = false;
  document.querySelectorAll('#touch-pad .on').forEach((b) => b.classList.remove('on'));
  drag.active = false;
  drag.id = -1;
  nearPoint = null;
  nearDuel = null;
  nearLanding = false;
  setPrompt(null);
  document.body.classList.add('duel-on');
  if (elDuelPips) {
    elDuelPips.innerHTML = Array.from({ length: DUEL_ROUNDS }, (_, i) => `<span class="duel-pip" data-i="${i}"></span>`).join('');
  }
  if (elDuelResult) elDuelResult.hidden = true;
  if (elDuelActions) elDuelActions.hidden = true;
  if (elDuelKeys) elDuelKeys.hidden = false;
  applyDuelView(true);
  sound && sound.enable();
  sound && sound.chime();
  syncState();
  return true;
}

function retryDuel() {
  if (!duel.active || !duel.state || !duel.def) return false;
  duel.state = duelRetry(duel.state);
  duel.finished = false;
  duel.firstWin = false;
  duel.note = '';
  duel.noteUntil = 0;
  duel.viewSig = '';
  elDuel && elDuel.classList.remove('win', 'lose', 'hit');
  applyDuelView(true);
  sound && sound.enable();
  sound && sound.seal();
  syncState();
  return true;
}

function closeDuel(showInsight = true) {
  if (!duel.active) return false;
  const def = duel.def;
  const won = duel.finished && duel.state && duel.state.outcome === 'win';
  duel.active = false;
  duel.state = null;
  duel.def = null;
  duel.finished = false;
  duel.firstWin = false;
  duel.note = '';
  duel.viewSig = '';
  document.body.classList.remove('duel-on');
  elDuel && elDuel.classList.remove('show', 'prep', 'window', 'result', 'win', 'lose', 'hit', 'reduced');
  if (won && def && showInsight) showCard(def.insightLabel, def.insightText);
  updateInteraction();
  updateHud(true);
  syncState();
  return true;
}

function onDuelFinished() {
  const st = duel.state, def = duel.def;
  if (!st || !def) return;
  duel.finished = true;
  const reduced = !!(st.reduceMotion || st.lowQ);
  if (st.outcome === 'win') {
    const first = !(save.duelSeen && save.duelSeen[def.insightId]);
    duel.firstWin = first;
    if (!save.duelSeen) save.duelSeen = {};
    if (first) save.duelSeen[def.insightId] = true;
    persistSave();
    sound && sound.enable();
    sound && (first ? sound.pickup() : sound.chime());
    if (!reduced && world) {
      const pt = duelPointById(def.id);
      if (pt) {
        const gy = world.terrain.heightAt(pt.pos.x, pt.pos.z);
        fx.ring(pt.pos.x, gy + 0.25, pt.pos.z, { r0: 1, r1: 11, dur: 0.7, alpha: 0.75, color: 0xffe2a8 });
        fx.flash(pt.pos.x, gy + 2.4, pt.pos.z, { size: 12, dur: 0.3, alpha: 0.65, color: 0xfff0d0 });
        fx.burst(pt.pos.x, gy + 1.6, pt.pos.z, { count: 18, speed: 10, up: 8, size: 3.6, color: [1, 0.87, 0.6], life: 0.8 });
      }
    }
    renderJournal();
    updateHud(true);
  } else {
    sound && sound.enable();
    sound && sound.boom(0.25);
  }
  applyDuelView(true);
  syncState();
}

function updateDuel(dt) {
  if (!duel.active || !duel.state) return;
  const wasDone = duel.state.done;
  duelStep(duel.state, dt * 1000);
  if (!wasDone && duel.state.done && !duel.finished) onDuelFinished();
  applyDuelView(false);
}

function duelPress() {
  if (!duel.active || !duel.state || !duel.def) return false;
  const st = duel.state, def = duel.def;
  if (st.phase === 'result') {
    if (st.outcome === 'lose') return retryDuel();
    return closeDuel();
  }
  sound && sound.enable();
  const r = duelTap(st);
  const reduced = !!(st.reduceMotion || st.lowQ);
  if (r.ok) {
    sound && (reduced ? sound.clink() : sound.slash());
    duel.note = '';
    if (!reduced && world) {
      const pt = duelPointById(def.id);
      if (pt) {
        const gy = world.terrain.heightAt(pt.pos.x, pt.pos.z);
        fx.ring(pt.pos.x, gy + 0.2, pt.pos.z, { r0: 0.5, r1: 4.6, dur: 0.36, alpha: 0.7, color: def.color });
        fx.flash(pt.pos.x, pt.pos.y - 0.5, pt.pos.z, { size: 6, dur: 0.2, alpha: 0.7, color: 0xfff1d4 });
        fx.burst(pt.pos.x, pt.pos.y - 0.4, pt.pos.z, { count: 7, speed: 7, up: 5, size: 3.2, color: [1, 0.88, 0.68], life: 0.45 });
        shakeAmp = Math.max(shakeAmp, 0.22);
      }
    }
  } else {
    sound && sound.clink();
    duel.note = def.lines.miss;
    duel.noteUntil = performance.now() + 900;
  }
  applyDuelView(true);
  syncState();
  return r.ok;
}

/* ------------------------------------------------------------------ */
/* 位置 / 相机                                                         */
/* ------------------------------------------------------------------ */
function placeAt(p) {
  player.pos.set(p.x, p.y, p.z);
  player.yaw = p.yaw || 0;
  player.pitch = p.pitch == null ? -0.06 : p.pitch;
  player.speed = 0;
  player.vy = 0;
  player.roll = 0;
  player.turn = 0;
}

function forwardDir(out = new THREE.Vector3(), withPitch = false) {
  const cp = withPitch ? Math.cos(player.pitch) : 1;
  const sp = withPitch ? Math.sin(player.pitch) : 0;
  return out.set(Math.sin(player.yaw) * cp, sp, -Math.cos(player.yaw) * cp);
}

function computeCamDesired(outPos, outLook) {
  const p = player.pos;
  const cp = Math.cos(player.pitch), sp = Math.sin(player.pitch);
  const fx = Math.sin(player.yaw), fz = -Math.cos(player.yaw);
  const dir = new THREE.Vector3(fx * cp, sp, fz * cp);
  const target = new THREE.Vector3(p.x, p.y + 1.35, p.z);
  if (player.firstPerson) {
    outPos.set(p.x + fx * 0.35, p.y + 1.42, p.z + fz * 0.35);
    outLook.copy(outPos).add(dir);
  } else {
    const dist = 8.0;
    const rx = Math.cos(player.yaw), rz = Math.sin(player.yaw);
    outPos.set(target.x - dir.x * dist + rx * 1.7, target.y - dir.y * dist + 1.15, target.z - dir.z * dist + rz * 1.7);
    const th = world.terrain.heightAt(outPos.x, outPos.z) + 1.4;
    if (outPos.y < th) outPos.y = th;
    outLook.set(target.x + dir.x * 5.0 + rx * 0.35, target.y + dir.y * 5.0, target.z + dir.z * 5.0 + rz * 0.35);
  }
}
function snapCamera() {
  computeCamDesired(camPos, camLook);
  camera.position.copy(camPos);
  camera.lookAt(camLook);
  camera.updateMatrixWorld();
}

/* ------------------------------------------------------------------ */
/* W7-J00 · 三机位（山门 / 剑冢 / 后山）                                */
/* ------------------------------------------------------------------ */
function currentShotCam(def) {
  const portrait = window.innerWidth <= 760 || window.innerHeight > window.innerWidth * 1.15;
  return (portrait && def.portrait) ? def.portrait : def.camera;
}

function updateShotUi(def) {
  if (!elShotUi) return;
  if (elShotUi.querySelectorAll('[data-shot]').length) {
    elShotUi.querySelectorAll('[data-shot]').forEach((b) => {
      const on = !!def && b.dataset.shot === def.id;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  if (!def) return;
  const k = $('shot-kicker'), t = $('shot-title'), s = $('shot-sub');
  if (k) k.textContent = def.kicker;
  if (t) t.textContent = def.title;
  if (s) s.textContent = def.sub;
}

function armShotAuto(ms = 2300) {
  clearTimeout(shotAutoTimer);
  shotAutoTimer = setTimeout(() => {
    if (shotMode && shotAuto) exitShot();
  }, ms);
}

function enterShot(id, opts = {}) {
  if (!world || !renderer) return false;
  const def = getShot(id);
  if (!def) return false;
  if (cg.active && !opts.force) return false;
  if (journalOpen) toggleJournal(false);
  if (shotMode === id && !opts.force) {
    updateShotUi(def);
    return true;
  }
  const now = performance.now();
  shotFromPos.copy(camera.position);
  shotFromLook.copy(camLook);
  shotFromFov = camera.fov;
  shotMode = id;
  shotStartedAt = now;
  shotBlend = opts.instant ? 1 : 0;
  shotAuto = !!opts.auto;
  shotClean = opts.clean != null ? !!opts.clean : (params.get('ui') === '0' || params.get('clean') === '1');
  shotExitFov = 0;
  keys.clear();
  drag.active = false;
  drag.id = -1;
  if (!shotDirector) shotDirector = createShotDirector({ world, renderer, scene });
  if (shotDirector) shotDirector.apply(id);
  document.body.dataset.shot = id;
  document.body.classList.add('shot-on');
  document.body.classList.toggle('shot-clean', shotClean);
  updateShotUi(def);
  setPrompt(null);
  clearTimeout(shotAutoTimer);
  shotAutoTimer = 0;
  if (shotAuto && !opts.hold) armShotAuto(opts.duration || 2300);
  if (renderer.shadowMap) renderer.shadowMap.needsUpdate = true;
  if (opts.instant) {
    if (shotDirector) shotDirector.setFocus(def, 0);
    updateCamera(0);
  }
  syncState();
  return true;
}

function exitShot(opts = {}) {
  if (!shotMode) return false;
  clearTimeout(shotAutoTimer);
  shotAutoTimer = 0;
  const now = performance.now();
  const fromFov = camera.fov;
  shotMode = null;
  shotAuto = false;
  shotClean = false;
  if (shotDirector) shotDirector.restore();
  document.body.classList.remove('shot-on', 'shot-clean');
  delete document.body.dataset.shot;
  updateShotUi(null);
  if (opts.instant) {
    camera.fov = BASE_FOV;
    camera.updateProjectionMatrix();
    shotExitFov = 0;
  } else {
    shotExitFov = fromFov;
    shotExitAt = now;
  }
  if (renderer && renderer.shadowMap) renderer.shadowMap.needsUpdate = true;
  syncState();
  return true;
}

function cycleShot(dir) {
  if (!shotMode) return false;
  const idx = Math.max(0, SHOTS.findIndex((s) => s.id === shotMode));
  const next = SHOTS[(idx + dir + SHOTS.length) % SHOTS.length];
  return enterShot(next.id, { force: true, instant: false, clean: shotClean });
}

function toggleShotForZone() {
  if (shotMode) return exitShot();
  const id = getShot(zone) ? zone : 'gate';
  return enterShot(id, { instant: false });
}

/* ------------------------------------------------------------------ */
/* 见闻 / 落地                                                         */
/* ------------------------------------------------------------------ */
function pointList() { return world ? world.points : []; }
function collectPoint(p) {
  if (!p || save.seen[p.id]) return false;
  save.seen[p.id] = true;
  p.root.visible = false;
  persistSave();
  sound && sound.pickup();
  showCard(p.label, p.text || '');
  updateHud(true);
  setPrompt(null);
  return true;
}

function beginLandingCG(force = false) {
  if (cg.active || !ready) return;
  if (!force && cg.phase) return;
  if (shotMode) exitShot({ instant: true });
  cg.active = true;
  cg.phase = 'dive';
  cg.t = 0;
  cg.navigated = false;
  const wx = LANDING.x, wz = LANDING.z - 4.5;
  cg.from.copy(player.pos);
  cg.to.set(wx, 3.6, wz);
  if (cg.from.distanceTo(cg.to) > 70) {
    // debug 调用可能离落点很远：先落到半空，保证俯冲表演合理
    cg.from.set(wx, 24, wz + 26);
  }
  player.yaw = 0; player.pitch = -0.5;
  player.speed = 0; player.vy = 0;
  journalOpen = false;
  setPrompt(null);
  sound && sound.enable();
  sound && sound.land();
  if (!save.routes.includes('backhill')) { save.routes.push('backhill'); }
  save = markYujianLanding(save, { routes: save.routes, broken: stats.broken });
  persistSave();
  state.cgShown = true;
}

function savedReturnHref() {
  let back = '';
  try { back = sessionStorage.getItem('lingxu.yujian.return') || ''; } catch { /* ignore */ }
  if (back && /(^|\/)scenes\.html(?:[?#]|$)/.test(back)) return appendYujianReturn(back);
  const from = params.get('from') || '';
  if (from === 'scenes' || from === 'realm' || from === 'more') {
    return appendYujianReturn('./scenes.html?scene=map');
  }
  return './scenes.html?scene=map&yujian=return';
}

function goShijing() {
  if (cg.navigated) return;
  cg.navigated = true;
  persistSave();
  window.location.href = './shijing.html?from=yujian';
}

/* 落地后回主游戏：把见闻与奖励带回去（主游戏读 lingxu.yujian.v1 结算）。 */
function goMainReturn() {
  if (cg.navigated) return;
  cg.navigated = true;
  persistSave();
  window.location.href = savedReturnHref();
}

function updateCG(dt) {
  if (!cg.active) return;
  cg.t += dt;
  if (cg.phase === 'dive') {
    const u = Math.min(1, cg.t / 0.8);
    const e = u * u * (3 - 2 * u);
    player.pos.lerpVectors(cg.from, cg.to, e);
    player.pitch = -0.5 - 0.35 * e;
    player.yaw = 0;
    if (u >= 1) {
      cg.phase = 'fade';
      cg.t = 0;
      elCgFade.classList.add('show');
      state.cgPhase = 'fade';
    }
    return;
  }
  if (cg.phase === 'fade') {
    if (cg.t >= 0.4) {
      cg.phase = 'show';
      cg.t = 0;
      save.cgShown = true;
      persistSave();
      elCg.classList.add('show');
      arrivalTitle();
      state.cgPhase = 'show';
      state.cgShown = true;
      sound && sound.land();
    }
    return;
  }
  if (cg.phase === 'show') {
    if (cg.t >= 6.0) goMainReturn();
  }
}
function arrivalTitle() {
  const kicker = document.querySelector('.cg-kicker');
  if (kicker) kicker.textContent = '灵墟 · 后山';
}

/* ------------------------------------------------------------------ */
/* 瞄准 / 破坏 / 技能                                                   */
/* ------------------------------------------------------------------ */
const _aimDir = new THREE.Vector3();
function aimPoint() {
  camera.getWorldDirection(_aimDir);
  const ox = camera.position.x, oy = camera.position.y, oz = camera.position.z;
  let hit = null;
  let prevT = 2.5;
  for (let i = 0; i < 110; i++) {
    const t = prevT + 1.2;
    const x = ox + _aimDir.x * t, y = oy + _aimDir.y * t, z = oz + _aimDir.z * t;
    if (y <= world.terrain.heightAt(x, z)) {
      // 二分细化
      let lo = prevT, hi = t;
      for (let k = 0; k < 6; k++) {
        const m = (lo + hi) / 2;
        const mx = ox + _aimDir.x * m, my = oy + _aimDir.y * m, mz = oz + _aimDir.z * m;
        if (my <= world.terrain.heightAt(mx, mz)) hi = m; else lo = m;
      }
      const ht = (lo + hi) / 2;
      const hx = clamp(ox + _aimDir.x * ht, -HALF_X + 4, HALF_X - 4);
      const hz = clamp(oz + _aimDir.z * ht, -HALF_Z + 4, HALF_Z - 4);
      hit = new THREE.Vector3(hx, world.terrain.heightAt(hx, hz), hz);
      break;
    }
    if (t > 110 || y < -25) break;
    prevT = t;
  }
  if (!hit) {
    const p = clampPoint(player.pos.x + Math.sin(player.yaw) * 22, player.pos.z - Math.cos(player.yaw) * 22);
    hit = new THREE.Vector3(p.x, world.terrain.heightAt(p.x, p.z), p.z);
  }
  return hit;
}
const HALF_X = 160, HALF_Z = 100;
function clampPoint(x, z) {
  return { x: clamp(x, -HALF_X + 5, HALF_X - 5), z: clamp(z, -HALF_Z + 5, HALF_Z - 5) };
}

function waterYAt(x, z) {
  const e = ((x - WATER.x) / WATER.rx) ** 2 + ((z - WATER.z) / WATER.rz) ** 2;
  if (e >= 1) return null;
  if (world.terrain.heightAt(x, z) > WATER.y + 0.15) return null;
  return WATER.y;
}

function applyEvents(ev, px, py, pz) {
  if (!ev || !ev.length) return;
  for (const e of ev) {
    const b = e.b;
    const c = b.center;
    const gy = world.terrain.heightAt(c.x, c.z);
    if (e.type === 'break') {
      fx.debrisAt(c.x, Math.max(c.y - 0.4, gy + 0.3), c.z, {
        count: (b.debris && b.debris.count) || 12, speed: 9, size: (b.debris && b.debris.size) || 0.5, up: 8,
      });
      fx.dustAt(c.x, gy, c.z, { count: 10, size: 14, spread: 2.4 });
      fx.ring(c.x, gy + 0.15, c.z, { r0: 0.6, r1: 5.2, dur: 0.45, alpha: 0.6, color: 0xffe6c0 });
      sound.breakObj(false);
      stats.broken++;
    } else if (e.type === 'hit') {
      fx.debrisAt(c.x, c.y, c.z, { count: 4, speed: 5, size: 0.3, up: 5 });
      sound.clink();
    } else if (e.type === 'shake') {
      fx.debrisAt(px, py + 0.6, pz, { count: 6, speed: 6, size: 0.5, up: 7 });
      fx.dustAt(px, py, pz, { count: 6, size: 15, spread: 2.6 });
    } else if (e.type === 'crack') {
      fx.debrisAt(c.x, Math.min(c.y, gy + 4), c.z, { count: 24, speed: 11, size: 0.85, up: 10 });
      fx.dustAt(c.x, Math.max(gy, py), c.z, { count: 16, size: 22, spread: 4 });
      fx.flash(c.x, c.y, c.z, { size: 14, dur: 0.4, alpha: 0.8 });
      fx.ring(c.x, Math.max(gy, py) + 0.2, c.z, { r0: 1, r1: 12, dur: 0.7, alpha: 0.7, color: 0xffd8a0 });
      sound.breakObj(true);
      stats.broken++;
    }
  }
  updateHud(true);
}

function waterSplash(x, z, r) {
  const wy = waterYAt(x, z);
  if (wy === null) return false;
  fx.ring(x, wy + 0.06, z, { r0: 1, r1: 4 + r * 1.5, dur: 0.9, alpha: 0.85, color: 0xd8f4ff });
  fx.beam(x, wy, wy + 6 + r * 0.6, z, { w: 0.9 + r * 0.14, dur: 0.55, alpha: 0.85, color: 0xcff2ff });
  fx.burst(x, wy + 0.4, z, { count: 22, speed: 8, up: 9, size: 5, color: [0.75, 0.92, 1], life: 0.9 });
  fx.dustAt(x, wy + 0.4, z, { count: 8, size: 14, color: [0.82, 0.9, 0.92], spread: 2.2 });
  sound.splash();
  return true;
}

function terrainImpact(x, z, r, depth, o = {}) {
  const wx = clamp(x, -HALF_X + 4, HALF_X - 4), wz = clamp(z, -HALF_Z + 4, HALF_Z - 4);
  const splash = waterYAt(wx, wz) !== null;
  const gy = world.terrain.heightAt(wx, wz);
  world.terrain.crater(wx, wz, r, depth, o);
  world.grass.relevel(wx, wz, r * 1.15);
  stats.craters++;
  lastImpact = { x: +wx.toFixed(2), z: +wz.toFixed(2), y: +gy.toFixed(2), r, depth };
  if (!splash && o.debris !== false) {
    fx.debrisAt(wx, gy + 0.4, wz, {
      count: o.debrisCount || Math.min(40, Math.round(6 + r * 1.6)),
      speed: 6 + r * 0.55, size: o.debrisSize || Math.min(1.0, 0.36 + r * 0.035), up: 5 + r * 0.35,
    });
  }
  if (o.dust !== false) fx.dustAt(wx, gy, wz, { count: o.dustCount || Math.min(22, Math.round(5 + r * 0.8)), size: 5 + r * 0.55, spread: 1.6 + r * 0.28, color: [0.44, 0.41, 0.36] });
  if (splash) waterSplash(wx, wz, r);
  return { x: wx, z: wz, y: gy };
}

function addTemp(obj, dur, update, onDone) {
  temps.push({ obj, t: 0, dur, update, onDone });
  return obj;
}
function updateTemps(dt) {
  for (let i = temps.length - 1; i >= 0; i--) {
    const tp = temps[i];
    tp.t += dt;
    const u = Math.min(1, tp.t / tp.dur);
    try { tp.update && tp.update(u, tp); } catch { /* ignore */ }
    if (tp.t >= tp.dur) {
      try { tp.onDone && tp.onDone(tp); } catch { /* ignore */ }
      if (tp.obj && tp.obj.parent) tp.obj.parent.remove(tp.obj);
      if (tp.obj && tp.dispose) {
        tp.obj.traverse && tp.obj.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
      }
      temps.splice(i, 1);
    }
  }
}

function sealTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#c9a25a';
  g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#4a2f14';
  g.lineWidth = 12;
  g.strokeRect(16, 16, 224, 224);
  g.fillStyle = '#3a220e';
  g.font = 'bold 168px "Noto Serif SC", "Songti SC", serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('印', 128, 138);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function makeSealMesh() {
  const g = new THREE.Group();
  const tex = sealTexture();
  const mat = new THREE.MeshStandardMaterial({ map: tex, color: 0xffffff, roughness: 0.42, metalness: 0.55, emissive: 0x6a4a1a, emissiveIntensity: 0.65 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(7.2, 2.8, 7.2), mat);
  g.add(body);
  const top = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.8, 3.6), mat);
  top.position.y = 2.2;
  g.add(top);
  const glow = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 16),
    new THREE.MeshBasicMaterial({ map: fxRingTex(), color: 0xffd890, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }),
  );
  glow.rotation.x = -Math.PI / 2;
  glow.position.y = -1.55;
  g.add(glow);
  return g;
}
let _ringTex = null;
function fxRingTex() {
  if (_ringTex) return _ringTex;
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const g = c.getContext('2d');
  const r = g.createRadialGradient(64, 64, 10, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,0)');
  r.addColorStop(0.7, 'rgba(255,255,255,0.2)');
  r.addColorStop(0.86, 'rgba(255,255,255,0.95)');
  r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  _ringTex = new THREE.CanvasTexture(c);
  _ringTex.colorSpace = THREE.SRGBColorSpace;
  return _ringTex;
}
function makeGiantSwordMesh() {
  const g = new THREE.Group();
  const steel = new THREE.MeshStandardMaterial({ color: 0xdff0f4, roughness: 0.22, metalness: 0.88, emissive: 0x6fb4c4, emissiveIntensity: 0.8 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xd8b678, roughness: 0.36, metalness: 0.8, emissive: 0x4a3416, emissiveIntensity: 0.4 });
  const blade = new THREE.Mesh(new THREE.BoxGeometry(2.4, 26, 0.8), steel);
  blade.position.y = 13; g.add(blade);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(1.7, 6, 4), steel);
  tip.position.y = 29; tip.rotation.y = Math.PI / 4; g.add(tip);
  const guard = new THREE.Mesh(new THREE.BoxGeometry(7.4, 1.2, 1.6), gold);
  guard.position.y = -0.6; g.add(guard);
  const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.6, 5, 8), new THREE.MeshStandardMaterial({ color: 0x2a1f1a, roughness: 0.8 }));
  hilt.position.y = -3.8; g.add(hilt);
  const glow = new THREE.Mesh(
    new THREE.PlaneGeometry(20, 20),
    new THREE.MeshBasicMaterial({ map: fxRingTex(), color: 0xffe1a6, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }),
  );
  glow.rotation.x = -Math.PI / 2; glow.position.y = 6;
  g.add(glow);
  return g;
}

function cast(id) {
  if (!ready || cg.active) return false;
  const sk = SKILLS[id];
  if (!sk) return false;
  if (cds[id] > 0) return false;
  if (sk.cost && player.energy < 99.5) { showToast('剑意未满'); return false; }
  sound && sound.enable();
  // 冷却与消耗
  cds[id] = sk.cd;
  if (sk.cost) player.energy = Math.max(0, player.energy - sk.cost);
  if (sk.gain) player.energy = Math.min(100, player.energy + sk.gain);

  const aim = aimPoint();
  const fxDirX = Math.sin(player.yaw), fxDirZ = -Math.cos(player.yaw);

  if (id === 'nine') {
    cds.nine = 0;
    const p = aim;
    const imp = terrainImpact(p.x, p.z, 2.6, 1.2, { tint: 'gold', debrisCount: 5, debrisSize: 0.34, dustCount: 4 });
    const ev = world.damageAt(p.x, p.y + 1, p.z, 3.4, 2);
    applyEvents(ev, p.x, p.y, p.z);
    const from = new THREE.Vector3(player.pos.x + fxDirX * 1.4, player.pos.y + 0.7, player.pos.z + fxDirZ * 1.4);
    fx.line(from, new THREE.Vector3(p.x, p.y + 1.1, p.z), { w: 0.2, h: 0.2, dur: 0.16, color: 0xdaf4ff });
    fx.flash(p.x, p.y + 1, p.z, { size: 4.5, dur: 0.2, color: 0xeaf6ff });
    fx.ring(p.x, p.y + 0.15, p.z, { r0: 0.4, r1: 4.2, dur: 0.34, alpha: 0.7, color: 0xcfeaff });
    fx.burst(p.x, p.y + 0.6, p.z, { count: 10, speed: 7, size: 4, color: [0.72, 0.9, 1] });
    sound.skill('nine');
    void imp;
    return true;
  }

  if (id === 'slash') {
    // 沿玩家面向（或镜头瞄准方向）斩出一条线
    let dx = aim.x - player.pos.x, dz = aim.z - player.pos.z;
    let len = Math.hypot(dx, dz);
    if (len < 6) { dx = fxDirX; dz = fxDirZ; len = 26; }
    dx /= len; dz /= len;
    len = clamp(len + 6, 18, 40);
    const ax = player.pos.x + dx * 2.5, az = player.pos.z + dz * 2.5;
    const bx = ax + dx * len, bz = az + dz * len;
    const yAt = (x, z) => world.terrain.heightAt(clamp(x, -HALF_X + 4, HALF_X - 4), clamp(z, -HALF_Z + 4, HALF_Z - 4));
    const events = [];
    const steps = 7;
    for (let i = 0; i < steps; i++) {
      const u = (i + 0.6) / steps;
      const x = ax + dx * len * u, z = az + dz * len * u;
      const gy = terrainImpact(x, z, 1.65, 1.55, { tint: 'gold', debris: i % 2 === 0, debrisCount: 3, debrisSize: 0.3, dustCount: 4 });
      const ev = world.damageAt(x, gy.y + 1, z, 2.4, 3);
      events.push(...ev);
    }
    // 线性判定：斩断铁链 / 剑碑 / 枯松
    const evLine = world.damageLine(ax, az, bx, bz, 2.8, 3);
    applyEvents([...events, ...evLine], bx, yAt(bx, bz), bz);
    // 视觉刀刃
    const y0 = yAt(ax, az) + 1.0, y1 = yAt(bx, bz) + 1.2;
    fx.line(new THREE.Vector3(ax, y0, az), new THREE.Vector3(bx, y1, bz), { w: 0.95, h: 0.95, dur: 0.36, color: 0xd9f6ff });
    fx.line(new THREE.Vector3(ax, y0 + 0.35, az), new THREE.Vector3(bx, y1 + 0.35, bz), { w: 0.4, h: 0.4, dur: 0.28, color: 0xffffff });
    fx.flash((ax + bx) / 2, (y0 + y1) / 2 + 0.6, (az + bz) / 2, { size: 8, dur: 0.26, alpha: 0.7, color: 0xd8f4ff });
    for (let i = 1; i < 5; i++) {
      const u = i / 5;
      const x = ax + dx * len * u, z = az + dz * len * u;
      fx.burst(x, yAt(x, z) + 0.6, z, { count: 4, speed: 5, up: 4, size: 3.4, color: [0.75, 0.92, 1], life: 0.5 });
    }
    sound.skill('slash');
    shakeAmp = Math.max(shakeAmp, 0.35);
    return true;
  }

  if (id === 'rain') {
    const cx = aim.x, cz = aim.z;
    fx.ring(cx, aim.y + 0.2, cz, { r0: 1, r1: 15, dur: 0.8, alpha: 0.35, color: 0xbfe4ff });
    sound.skill('rain');
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + Math.random() * 0.5;
      const rr = Math.sqrt((i + 0.5) / 12) * 13.5;
      const cp = clampPoint(cx + Math.cos(a) * rr, cz + Math.sin(a) * rr);
      const delay = 0.12 + Math.random() * 0.72;
      schedule(delay, () => {
        const gy = world.terrain.heightAt(cp.x, cp.z);
        terrainImpact(cp.x, cp.z, 4, 2, { tint: 'cyan', debrisCount: 8, debrisSize: 0.5, dustCount: 6 });
        const ev = world.damageAt(cp.x, gy + 1, cp.z, 5, 2);
        applyEvents(ev, cp.x, gy, cp.z);
        fx.beam(cp.x, gy + 1, gy + 32, cp.z, { w: 0.75, dur: 0.32, alpha: 0.85, color: 0xd6f0ff });
        fx.rainSword(cp.x, gy + 18, cp.z, { dur: 0.42, alpha: 0.95, color: 0xe2f6ff });
        fx.flash(cp.x, gy + 1.4, cp.z, { size: 6, dur: 0.22, alpha: 0.8, color: 0xdff4ff });
        fx.ring(cp.x, gy + 0.18, cp.z, { r0: 0.6, r1: 6, dur: 0.45, alpha: 0.65, color: 0xcfeaff });
        fx.burst(cp.x, gy + 0.8, cp.z, { count: 8, speed: 7, up: 5, size: 4, color: [0.74, 0.9, 1], life: 0.5 });
        shakeAmp = Math.max(shakeAmp, 0.2);
      });
    }
    return true;
  }

  if (id === 'seal') {
    const tx = aim.x, tz = aim.z, gy = world.terrain.heightAt(tx, tz);
    const seal = makeSealMesh();
    const y0 = gy + 62;
    seal.position.set(tx, y0, tz);
    scene.add(seal);
    fx.ring(tx, gy + 0.3, tz, { r0: 4, r1: 14, dur: 0.55, alpha: 0.5, color: 0xffd18a });
    fx.flash(tx, gy + 3, tz, { size: 12, dur: 0.2, alpha: 0.5, color: 0xffe2b0 });
    sound.skill('seal');
    addTemp(seal, 0.55, (u) => {
      seal.position.set(tx, y0 + (gy + 1.5 - y0) * (u * u), tz);
      seal.rotation.y = u * 1.6;
      const sc = 0.8 + u * 0.5;
      seal.scale.setScalar(sc);
    }, () => {
      sealImpact(tx, tz);
    });
    return true;
  }

  if (id === 'allsword') {
    const tx = aim.x, tz = aim.z, gy = world.terrain.heightAt(tx, tz);
    const sword = makeGiantSwordMesh();
    const y0 = gy + 70;
    sword.position.set(tx, y0, tz);
    sword.rotation.set(-0.28, 0.4, 0.18);
    scene.add(sword);
    fx.ring(tx, gy + 0.3, tz, { r0: 6, r1: 22, dur: 0.6, alpha: 0.55, color: 0xffd9a0 });
    fx.flash(tx, gy + 8, tz, { size: 20, dur: 0.3, alpha: 0.6, color: 0xffe8c0 });
    sound.skill('allsword');
    addTemp(sword, 0.6, (u) => {
      const e = u * u;
      sword.position.set(tx, y0 + (gy + 10 - y0) * e, tz);
      sword.rotation.y = 0.4 + u * 0.8;
    }, () => {
      allSwordImpact(tx, tz);
    });
    return true;
  }
  return false;
}

function sealImpact(tx, tz) {
  const gy = world.terrain.heightAt(tx, tz);
  terrainImpact(tx, tz, 11, 3.5, { tint: 'gold', debrisCount: 30, debrisSize: 0.85, dustCount: 22 });
  const ev = world.damageAt(tx, gy + 1, tz, 12, 5);
  applyEvents(ev, tx, gy + 1, tz);
  fx.flash(tx, gy + 4, tz, { size: 26, dur: 0.42, alpha: 0.95, color: 0xffe6b8 });
  fx.ring(tx, gy + 0.3, tz, { r0: 2, r1: 20, dur: 0.75, alpha: 0.9, color: 0xffd79a });
  fx.ring(tx, gy + 0.45, tz, { r0: 1, r1: 12, dur: 0.55, alpha: 0.7, color: 0xffffff });
  fx.beam(tx, gy + 1, gy + 18, tz, { w: 2.2, dur: 0.42, alpha: 0.6, color: 0xffe0a8 });
  fx.burst(tx, gy + 1.5, tz, { count: 28, speed: 16, up: 10, size: 4.2, color: [1, 0.82, 0.5], life: 0.9 });
  fx.burst(tx, gy + 1.2, tz, { count: 12, speed: 9, up: 5, size: 3, color: [1, 0.95, 0.8], life: 0.6 });
  shakeAmp = Math.max(shakeAmp, 1.8);
  persistSave();
}

function allSwordImpact(tx, tz) {
  const gy = world.terrain.heightAt(tx, tz);
  terrainImpact(tx, tz, 16, 5, { tint: 'gold', debrisCount: 40, debrisSize: 1.0, dustCount: 28 });
  // 裂谷：沿剑劈方向延伸
  const dx = Math.sin(player.yaw), dz = -Math.cos(player.yaw);
  for (let i = 1; i <= 3; i++) {
    const x = tx + dx * i * 5.2, z = tz + dz * i * 5.2;
    terrainImpact(x, z, 6.2 - i * 0.8, 3.2 - i * 0.45, { tint: 'gold', debris: i < 3, debrisCount: 12, dustCount: 10 });
  }
  const ev = world.damageAt(tx, gy + 1, tz, 18, 10);
  applyEvents(ev, tx, gy + 1, tz);
  fx.flash(tx, gy + 6, tz, { size: 38, dur: 0.5, alpha: 1, color: 0xfff0d0 });
  fx.ring(tx, gy + 0.35, tz, { r0: 3, r1: 30, dur: 0.95, alpha: 1, color: 0xffd9a0 });
  fx.ring(tx, gy + 0.5, tz, { r0: 2, r1: 18, dur: 0.7, alpha: 0.8, color: 0xffffff });
  fx.beam(tx, gy + 2, gy + 44, tz, { w: 4.2, dur: 0.55, alpha: 0.85, color: 0xffedc8 });
  fx.beam(tx, gy + 2, gy + 30, tz, { w: 1.6, dur: 0.4, alpha: 0.9, color: 0xffffff });
  fx.burst(tx, gy + 2, tz, { count: 42, speed: 22, up: 14, size: 4.6, color: [1, 0.84, 0.55], life: 1.1 });
  fx.burst(tx, gy + 1, tz, { count: 18, speed: 12, up: 19, size: 3.4, color: [1, 0.97, 0.86], life: 0.9 });
  shakeAmp = Math.max(shakeAmp, 2.6);
  persistSave();
}

function schedule(delay, fn) { pending.push({ t: elapsed + delay, fn }); }
function updatePending() {
  for (let i = pending.length - 1; i >= 0; i--) {
    if (elapsed >= pending[i].t) {
      const fn = pending[i].fn;
      pending.splice(i, 1);
      try { fn(); } catch (e) { console.warn('[yujian] scheduled failed', e); }
    }
  }
}

/* ------------------------------------------------------------------ */
/* 交互                                                                */
/* ------------------------------------------------------------------ */
function interact() {
  if (cg.active || !ready || duel.active) return false;
  sound && sound.enable();
  if (nearPoint) return collectPoint(nearPoint);
  if (nearLanding) { beginLandingCG(); return true; }
  if (nearDuel) { const d = duelDefById(nearDuel.duel); return startDuel(d); }
  return false;
}
function toggleFirstPerson() {
  player.firstPerson = !player.firstPerson;
  hero.root.visible = !player.firstPerson;
  showToast(player.firstPerson ? '第一人称观景 · V 切回' : '第三人称御剑 · V 切第一人称');
  snapCamera();
  return player.firstPerson;
}

/* ------------------------------------------------------------------ */
/* 输入                                                                */
/* ------------------------------------------------------------------ */
function pointerDown(e) {
  sound && sound.enable();
  if (duel.active) {
    const t = e.target;
    if (t && t.closest && t.closest('button')) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    duelPress();
    return;
  }
  if (cg.active) { if (cg.phase === 'show') goMainReturn(); return; }
  const t = e.target;
  if (t && t.closest && (t.closest('button') || t.closest('a') || t.closest('#journal') || t.closest('#shot-ui'))) return;
  if (shotMode) { exitShot({ instant: true }); return; }
  if (e.pointerType === 'mouse' && e.button === 2) { cast('slash'); return; }
  drag.active = true;
  drag.id = e.pointerId;
  drag.x = e.clientX; drag.y = e.clientY;
  drag.moved = 0; drag.startedAt = performance.now();
  drag.button = e.button;
  try { canvas.setPointerCapture(e.pointerId); } catch { /* ignore */ }
}
const drag = { active: false, id: -1, x: 0, y: 0, moved: 0, startedAt: 0, button: 0 };
function pointerMove(e) {
  if (duel.active) return;
  if (!drag.active || e.pointerId !== drag.id) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  drag.x = e.clientX; drag.y = e.clientY;
  drag.moved += Math.abs(dx) + Math.abs(dy);
  const sens = e.pointerType === 'touch' ? 0.0042 : 0.0026;
  player.yaw += dx * sens;
  player.pitch = clamp(player.pitch - dy * sens * 0.82, -0.95, 0.72);
}
function pointerUp(e) {
  if (duel.active) { drag.active = false; drag.id = -1; return; }
  if (!drag.active || e.pointerId !== drag.id) return;
  const wasDrag = drag.moved > 6;
  const dur = performance.now() - drag.startedAt;
  drag.active = false;
  drag.id = -1;
  if (cg.active) { if (cg.phase === 'show') goMainReturn(); return; }
  if (!wasDrag && dur < 450 && e.pointerType === 'mouse' && drag.button === 0) cast('nine');
}
function onKeyDown(e) {
  if (duel.active) {
    const code = e.code;
    if (code === 'Space') {
      e.preventDefault();
      if (!e.repeat) duelPress();
      return;
    }
    if (code === 'Escape') {
      e.preventDefault();
      if (!e.repeat) closeDuel(false);
      return;
    }
    return;
  }
  if (cg.active) {
    if (cg.phase === 'show') { e.preventDefault(); goMainReturn(); }
    return;
  }
  const code = e.code;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) e.preventDefault();
  if (e.repeat) { return; }
  sound && sound.enable();
  if (shotMode) {
    if (code === 'KeyP' || code === 'Escape') { e.preventDefault(); exitShot(); return; }
    if (code === 'KeyH') {
      shotClean = !shotClean;
      document.body.classList.toggle('shot-clean', shotClean);
      syncState();
      return;
    }
    if (code === 'ArrowLeft') { cycleShot(-1); return; }
    if (code === 'ArrowRight') { cycleShot(1); return; }
    if (code === 'Digit1') { enterShot('gate', { force: true, instant: false, clean: shotClean }); return; }
    if (code === 'Digit2') { enterShot('sword', { force: true, instant: false, clean: shotClean }); return; }
    if (code === 'Digit3') { enterShot('backhill', { force: true, instant: false, clean: shotClean }); return; }
    // 其余按键：立刻交还操控，并按原逻辑处理（W/A/S/D/Space/C/技能/E…）
    exitShot({ instant: true });
  }
  if (code === 'KeyP') {
    if (toggleShotForZone()) return;
  }
  // 站在斗法点提示前，空格也可直接开战（优先于升降）
  if (code === 'Space' && nearDuel && !nearPoint && !nearLanding) {
    const d = duelDefById(nearDuel.duel) || nearDuel.duelDef;
    if (d && startDuel(d)) return;
  }
  keys.add(code);
  if (code === 'Digit1') cast('nine');
  else if (code === 'Digit2') cast('slash');
  else if (code === 'Digit3') cast('rain');
  else if (code === 'Digit4') cast('seal');
  else if (code === 'Digit5') cast('allsword');
  else if (code === 'KeyE') interact();
  else if (code === 'KeyJ') { toggleJournal(); }
  else if (code === 'KeyV') toggleFirstPerson();
  else if (code === 'Escape') {
    if (journalOpen) toggleJournal(false);
  } else if (code === 'KeyR' && e.shiftKey) {
    resetAll();
  }
}
function onKeyUp(e) { keys.delete(e.code); }

/* ------------------------------------------------------------------ */
/* 主循环                                                              */
/* ------------------------------------------------------------------ */
function updateMovement(dt) {
  if (!ready) return;
  if (cg.active) return;
  if (journalOpen) {
    player.speed *= Math.exp(-6 * dt);
    player.turn = 0;
    return;
  }
  const W = keys.has('KeyW') || keys.has('ArrowUp') || touch.fwd;
  const S = keys.has('KeyS') || keys.has('ArrowDown');
  const A = keys.has('KeyA') || keys.has('ArrowLeft') || touch.left;
  const D = keys.has('KeyD') || keys.has('ArrowRight') || touch.right;
  const Space = keys.has('Space') || touch.up;
  const C = keys.has('KeyC') || touch.down;
  const Shift = keys.has('ShiftLeft') || keys.has('ShiftRight') || touch.sprint;

  // 转向：A/D 左右转（同时轻微横移）
  const turnIn = (D ? 1 : 0) - (A ? 1 : 0);
  player.turn += (turnIn - player.turn) * Math.min(1, dt * 8);
  player.yaw += turnIn * 1.65 * dt;
  player.roll += (-turnIn * 0.34 - player.roll) * Math.min(1, dt * 6);

  // 冲刺 + 剑意消耗
  const wantSprint = Shift && player.energy > 0.5 && !S;
  player.sprint = wantSprint;
  if (player.sprint) player.energy = Math.max(0, player.energy - 22 * dt);
  else player.energy = Math.min(100, player.energy + 7 * dt);

  // 前进 / 减速 / 冲刺
  let target = 0;
  if (player.sprint) target = 38;
  else if (W) target = 21;
  else if (S) target = -7;
  const acc = target - player.speed;
  player.speed += acc * Math.min(1, dt * 3.2);
  if (Math.abs(player.speed) < 0.02) player.speed = 0;

  // 升降
  const vyTarget = (Space ? 11 : 0) - (C ? 11 : 0);
  player.vy += (vyTarget - player.vy) * Math.min(1, dt * 5);
  if (Math.abs(player.vy) < 0.02) player.vy = 0;

  const fwdX = Math.sin(player.yaw), fwdZ = -Math.cos(player.yaw);
  const strafe = turnIn * 0.25 * Math.max(0, Math.abs(player.speed));
  player.pos.x += (fwdX * player.speed + Math.cos(player.yaw) * strafe) * dt;
  player.pos.z += (fwdZ * player.speed + Math.sin(player.yaw) * strafe) * dt;
  player.pos.y += player.vy * dt;

  // 边界 + 贴地
  player.pos.x = clamp(player.pos.x, -HALF_X + 5, HALF_X - 5);
  player.pos.z = clamp(player.pos.z, -HALF_Z + 5, HALF_Z - 5);
  const ground = world.terrain.heightAt(player.pos.x, player.pos.z);
  const minY = Math.max(ground, WATER.y) + 1.35;
  if (player.pos.y < minY) {
    if (player.pos.y < minY - 0.6) { fx.dustAt(player.pos.x, minY, player.pos.z, { count: 4, size: 10 }); }
    player.pos.y = minY;
    if (player.vy < 0) player.vy = 0;
  }
  if (player.pos.y > 92) { player.pos.y = 92; player.vy = Math.min(0, player.vy); }

  // 相机跟随
  const dz = player.pos.z;
  const nz = dz > 40 ? 'gate' : dz > -22 ? 'sword' : 'backhill';
  if (nz !== zone) {
    zone = nz;
    if (!save.routes.includes(zone)) { save.routes.push(zone); persistSave(); }
    state.zone = zone;
    updateHud(true);
  }
}

function updateCooldowns(dt) {
  for (const id of SKILL_ORDER) {
    if (cds[id] > 0) cds[id] = Math.max(0, cds[id] - dt);
  }
}

function updateInteraction() {
  if (!ready || cg.active || duel.active) {
    setPrompt(null); nearPoint = null; nearLanding = false; nearDuel = null;
    return;
  }
  let best = null, bestD = 999;
  for (const p of pointList()) {
    if (save.seen[p.id]) continue;
    const dx = p.pos.x - player.pos.x, dy = p.pos.y - player.pos.y, dz = p.pos.z - player.pos.z;
    const hd = Math.hypot(dx, dz);
    if (hd < 6.6 && Math.abs(dy) < 12 && hd < bestD) { best = p; bestD = hd; }
  }
  nearPoint = best;
  const ldx = LANDING.x - player.pos.x, ldz = LANDING.z - player.pos.z;
  const ld = Math.hypot(ldx, ldz);
  state.landingDist = ld;
  nearLanding = ld < LANDING.r;
  let bestDuel = null, bestDuelD = 999;
  for (const p of duelPointList()) {
    const dx = p.pos.x - player.pos.x, dy = p.pos.y - player.pos.y, dz = p.pos.z - player.pos.z;
    const hd = Math.hypot(dx, dz);
    if (hd < 7.2 && Math.abs(dy) < 14 && hd < bestDuelD) { bestDuel = p; bestDuelD = hd; }
  }
  nearDuel = bestDuel;
  if (best) setPrompt(`收集见闻 · ${best.label}`, () => collectPoint(best));
  else if (nearLanding) setPrompt('落地 · 进后山秘境', () => beginLandingCG());
  else if (bestDuel) {
    const d = duelDefById(bestDuel.duel) || bestDuel.duelDef;
    const won = !!(save.duelSeen && d && save.duelSeen[d.insightId]);
    setPrompt(`御剑云游斗法 · ${d ? d.name : bestDuel.label}${won ? ' · 已胜可再战' : ' · 三剑定胜'}`, () => startDuel(d), '空格');
  } else setPrompt(null);
}

function updateCamera(dt) {
  let desiredPos = new THREE.Vector3(), desiredLook = new THREE.Vector3();
  if (shotMode) {
    const def = getShot(shotMode);
    const cfg = currentShotCam(def);
    _shotPos.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
    _shotLook.set(cfg.target[0], cfg.target[1], cfg.target[2]);
    const now = performance.now();
    if (shotBlend < 1) {
      shotBlend = Math.min(1, (now - shotStartedAt) / SHOT_BLEND_MS);
    }
    const u = shotBlend;
    const e = u * u * (3 - 2 * u);
    if (u < 1) {
      camera.position.lerpVectors(shotFromPos, _shotPos, e);
      camLook.lerpVectors(shotFromLook, _shotLook, e);
      const fov = shotFromFov + (cfg.fov - shotFromFov) * e;
      if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
    } else {
      camera.position.copy(_shotPos);
      camLook.copy(_shotLook);
      if (camera.fov !== cfg.fov) { camera.fov = cfg.fov; camera.updateProjectionMatrix(); }
    }
    camPos.copy(camera.position);
    camera.lookAt(camLook);
    camera.updateMatrixWorld();
    return;
  }
  if (cg.active && cg.phase === 'dive') {
    // 俯冲镜头：拉远一点看人物坠向落点
    computeCamDesired(desiredPos, desiredLook);
    camPos.lerp(desiredPos, 1 - Math.exp(-dt * 7));
    camera.position.copy(camPos);
    camera.lookAt(camLook.lerp(desiredLook, 1 - Math.exp(-dt * 7)));
  } else if (cg.active) {
    return;
  } else {
    computeCamDesired(desiredPos, desiredLook);
    const k = 1 - Math.exp(-dt * 7.5);
    camPos.lerp(desiredPos, k);
    camLook.lerp(desiredLook, k);
    camera.position.copy(camPos);
    camera.lookAt(camLook);
  }
  if (shotExitFov > 0) {
    const u = Math.min(1, (performance.now() - shotExitAt) / 620);
    const e = u * u * (3 - 2 * u);
    const fov = shotExitFov + (BASE_FOV - shotExitFov) * e;
    if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix(); }
    if (u >= 1) shotExitFov = 0;
  }
  if (shakeAmp > 0.002) {
    const s = shakeAmp * 0.18;
    camera.position.x += (Math.random() - 0.5) * s;
    camera.position.y += (Math.random() - 0.5) * s * 0.7;
    camera.position.z += (Math.random() - 0.5) * s;
    camera.rotation.z += (Math.random() - 0.5) * shakeAmp * 0.012;
    shakeAmp = Math.max(0, shakeAmp - dt * 4.2);
  }
  camera.updateMatrixWorld();
}

function syncState() {
  if (!world) return;
  state.ready = ready;
  state.zone = zone;
  state.pos[0] = +player.pos.x.toFixed(2);
  state.pos[1] = +player.pos.y.toFixed(2);
  state.pos[2] = +player.pos.z.toFixed(2);
  state.yaw = +player.yaw.toFixed(3);
  state.pitch = +player.pitch.toFixed(3);
  state.speed = +player.speed.toFixed(2);
  state.energy = +player.energy.toFixed(1);
  state.sprinting = player.sprint;
  state.firstPerson = player.firstPerson;
  for (const id of SKILL_ORDER) state.cooldowns[id] = +cds[id].toFixed(2);
  state.destroyed = stats.craters;
  state.broken = stats.broken;
  state.breakablesTotal = world.breakables.length;
  state.breakablesAlive = world.breakables.reduce((n, b) => n + (b.alive ? 1 : 0), 0);
  state.seen = { ...save.seen };
  state.seenCount = INSIGHT_DEFS.reduce((n, d) => n + (save.seen[d.id] ? 1 : 0), 0);
  state.cgShown = !!save.cgShown;
  state.cgPhase = cg.phase;
  state.lastImpact = lastImpact ? { ...lastImpact } : null;
  state.duelActive = !!duel.active;
  state.duelId = duel.active && duel.def ? duel.def.id : '';
  state.duelRound = duel.active && duel.state ? (duel.state.phase === 'result' ? DUEL_ROUNDS : duel.state.round + 1) : 0;
  state.duelHits = duel.active && duel.state ? duel.state.hits : 0;
  state.duelOutcome = duel.active && duel.state ? duel.state.outcome : null;
  state.duelWins = Object.keys(save.duelSeen || {}).filter((k) => save.duelSeen[k]);
  state.fps = +fpsCurrent.toFixed(1);
  state.loadMs = loadMs;
  state.shot = shotMode || '';
  state.shotAuto = shotAuto;
  state.shotClean = shotClean;
  if (window.__yujian) { window.__yujian.fps = +fpsCurrent.toFixed(1); }
}

function frame(now) {
  requestAnimationFrame(frame);
  if (!lastT) lastT = now;
  let rawDt = (now - lastT) / 1000;
  lastT = now;
  if (!(rawDt > 0)) rawDt = 0.016;
  rawFps = 1 / Math.min(1, rawDt);
  fpsEma = fpsEma * 0.9 + rawFps * 0.1;
  if (!fpsWinStart) fpsWinStart = now;
  fpsFrames++;
  if (now - fpsWinStart >= 420) {
    fpsCurrent = (fpsFrames * 1000) / (now - fpsWinStart);
    fpsFrames = 0;
    fpsWinStart = now;
  }
  const dt = Math.min(0.05, rawDt);
  elapsed += dt;
  if (!ready) return;
  if (!paused) {
    if (shotMode) {
      hero.update(dt, elapsed, {
        pos: player.pos, yaw: player.yaw, pitch: player.pitch, roll: 0,
        speed: 0, sprint: false, trailOn: false, trailColor: null, turn: 0,
      });
      if (player.firstPerson) hero.root.visible = false;
      world.update(dt, elapsed, camera, player.pos);
      if (shotDirector) shotDirector.setFocus(getShot(shotMode), dt);
      fx.update(dt, camera);
      updateTemps(dt);
      updatePending();
      updateCamera(dt);
      setPrompt(null);
    } else {
      if (cg.active) updateCG(dt);
      else {
        updateMovement(dt);
        updateCooldowns(dt);
      }
      hero.update(dt, elapsed, {
        pos: player.pos, yaw: player.yaw, pitch: player.pitch, roll: player.roll,
        speed: player.speed, sprint: player.sprint,
        trailOn: player.sprint || Math.abs(player.speed) > 3,
        trailColor: player.sprint ? 'gold' : null,
        turn: player.turn,
      });
      if (player.firstPerson) hero.root.visible = false;
      world.update(dt, elapsed, camera, player.pos);
      fx.update(dt, camera);
      updateTemps(dt);
      updatePending();
      if (duel.active) updateDuel(dt);
      updateCamera(dt);
      updateInteraction();
    }
  }
  // 阴影图按角色移动节流刷新（静止/缓冲时不重画 1024 阴影图）
  if (shadowOn) {
    if (player.pos.distanceToSquared(lastShadowPos) > 6.25) {
      lastShadowPos.copy(player.pos);
      renderer.shadowMap.needsUpdate = true;
    }
  }
  renderer.render(scene, camera);

  // HUD（每 0.45s 采样一次 fps 显示；冷却/剑意实时）
  updateHud();
  fpsDisplay = fpsCurrent;
  syncState();
}

/* ------------------------------------------------------------------ */
/* 重置 / 调试 API                                                     */
/* ------------------------------------------------------------------ */
function resetAll() {
  if (!world) return false;
  if (duel.active) closeDuel(false);
  if (shotMode) exitShot({ instant: true });
  world.resetWorld();
  stats.broken = 0; stats.craters = 0;
  for (const id of SKILL_ORDER) cds[id] = 0;
  pending.length = 0;
  for (const tp of temps) { if (tp.obj && tp.obj.parent) tp.obj.parent.remove(tp.obj); }
  temps.length = 0;
  player.energy = 100;
  player.firstPerson = false;
  hero.root.visible = true;
  cg.active = false; cg.phase = ''; cg.t = 0; cg.navigated = false;
  elCg.classList.remove('show');
  elCgFade.classList.remove('show');
  for (const p of pointList()) p.root.visible = !save.seen[p.id];
  journalOpen = false;
  zone = 'gate';
  placeAt(world.spawn);
  snapCamera();
  updateHud(true);
  renderJournal();
  syncState();
  showToast('一程重开');
  return true;
}

const debug = {
  ready: false,
  state,
  fps: 60,
  _scene: null,
  _world: null,
  _renderer: null,
  teleport(z) {
    if (!world) return null;
    if (shotMode) exitShot({ instant: true });
    const key = (z === 'sword' || z === 'backhill' || z === 'gate') ? z : 'gate';
    const t = world.teleports[key];
    if (!t) return null;
    placeAt(t);
    zone = key;
    if (!save.routes.includes(key)) { save.routes.push(key); persistSave(); }
    cg.active = false; cg.phase = '';
    elCg.classList.remove('show');
    elCgFade.classList.remove('show');
    snapCamera();
    updateHud(true);
    syncState();
    return { zone, pos: state.pos };
  },
  cast(skill) {
    if (shotMode) exitShot({ instant: true });
    if (skill === 'allsword' && player.energy < 99.5) player.energy = 100;
    return cast(skill);
  },
  spot(id) {
    const p = pointList().find((q) => q.id === id);
    if (!p) return false;
    if (!save.seen[id]) collectPoint(p);
    syncState();
    return true;
  },
  landNow() {
    if (!world) return false;
    if (shotMode) exitShot({ instant: true });
    const d = Math.hypot(player.pos.x - LANDING.x, player.pos.z - LANDING.z);
    if (d > 40) { placeAt({ x: 0, y: 13, z: -18, yaw: 0, pitch: -0.2 }); snapCamera(); }
    beginLandingCG(true);
    return true;
  },
  reset() { return resetAll(); },
  firstPerson(v) { if (shotMode) exitShot({ instant: true }); if (!!v !== player.firstPerson) toggleFirstPerson(); return player.firstPerson; },
  pause(v) { paused = !!v; return paused; },
  journal(v) { if (shotMode) exitShot({ instant: true }); return toggleJournal(v == null ? !journalOpen : !!v); },
  audio() { return sound ? sound.debugState() : null; },
  interact() { return interact(); },
  duelInfo() {
    if (!duel.active || !duel.state || !duel.def) return null;
    const info = duelRoundInfo(duel.state);
    return {
      ...info,
      id: duel.def.id,
      zone: duel.def.zone,
      name: duel.def.name,
      insightId: duel.def.insightId,
      firstWin: duel.firstWin,
      hitRounds: duel.state.hitRounds.slice(),
      roundResults: duel.state.roundResults.slice(),
      totalMs: DUEL_TOTAL_MS,
      prepMs: DUEL_PREP_MS,
      windowMs: DUEL_WINDOW_MS,
    };
  },
  duelPoints() {
    return duelPointList().map((p) => ({
      id: p.duel,
      zone: p.zone,
      pos: [+p.pos.x.toFixed(2), +p.pos.y.toFixed(2), +p.pos.z.toFixed(2)],
      name: p.duelDef ? p.duelDef.name : p.label,
      won: !!(save.duelSeen && p.duelDef && save.duelSeen[p.duelDef.insightId]),
    }));
  },
  duelWins() { return { ...(save.duelSeen || {}) }; },
  startDuel(id) {
    const d = duelDefById(id);
    return d ? startDuel(d) : false;
  },
  duelHit() { return duelPress(); },
  duelRetry() { return retryDuel(); },
  closeDuel() { return closeDuel(false); },
  gotoDuel(id) {
    if (!world) return null;
    const d = duelDefById(id);
    const pt = duelPointList().find((p) => p.duel === (d ? d.id : id));
    if (!d || !pt) return null;
    if (duel.active) closeDuel(false);
    const px = pt.pos.x, pz = pt.pos.z + 5.2;
    player.pos.set(px, world.terrain.heightAt(px, pz) + 1.35, pz);
    player.yaw = 0; player.pitch = -0.04; player.speed = 0; player.vy = 0;
    zone = d.zone;
    cg.active = false; cg.phase = '';
    if (!save.routes.includes(zone)) { save.routes.push(zone); persistSave(); }
    snapCamera();
    updateHud(true);
    updateInteraction();
    syncState();
    return { id: d.id, zone, pos: state.pos, prompt: elPrompt ? elPrompt.textContent : '' };
  },
  shots() {
    return SHOTS.map((s) => ({
      id: s.id, index: s.index, zone: s.zone, kicker: s.kicker, title: s.title, sub: s.sub,
      camera: s.camera, portrait: s.portrait, lightFocus: s.lightFocus, env: s.env, mist: s.mist, motes: s.motes,
    }));
  },
  shot(id, opts = {}) {
    if (!id) return { active: shotMode || '', def: shotMode ? getShot(shotMode) : null };
    const ok = enterShot(id, { force: true, instant: opts.instant !== false, clean: opts.clean });
    if (!ok) return false;
    const cfg = currentShotCam(getShot(shotMode));
    return {
      active: shotMode, zone, clean: shotClean,
      camera: { pos: camera.position.toArray().map((v) => +v.toFixed(2)), fov: +camera.fov.toFixed(1), target: cfg.target },
    };
  },
  shotExit() { exitShot({ instant: true }); return { active: shotMode || '' }; },
  touch(name, on) {
    if (!(name in touch)) return false;
    touch[name] = on == null ? !touch[name] : !!on;
    return touch[name];
  },
  returnHref() { return savedReturnHref(); },
  goReturn() { goMainReturn(); return savedReturnHref(); },
  setEnergy(v) { player.energy = clamp(Number(v) || 0, 0, 100); return player.energy; },
  look(yaw, pitch) {
    if (shotMode) exitShot({ instant: true });
    if (yaw != null && Number.isFinite(Number(yaw))) player.yaw = Number(yaw);
    if (pitch != null && Number.isFinite(Number(pitch))) player.pitch = clamp(Number(pitch), -0.95, 0.72);
    snapCamera();
    return { yaw: +player.yaw.toFixed(3), pitch: +player.pitch.toFixed(3) };
  },
  sim(seconds, opts = {}) {
    // 无头测试用：以固定步长推进运动/冷却（不渲染），返回状态摘要
    if (shotMode) exitShot({ instant: true });
    const steps = Math.max(1, Math.round((Number(seconds) || 1) * 30));
    for (let i = 0; i < steps; i++) {
      elapsed += 1 / 30;
      if (cg.active) {
        updateCG(1 / 30);
      } else {
        if (opts.keys) { for (const k of opts.keys) keys.add(k); }
        updateMovement(1 / 30);
        updateCooldowns(1 / 30);
      }
      hero.update(1 / 30, elapsed, { pos: player.pos, yaw: player.yaw, pitch: player.pitch, roll: player.roll, speed: player.speed, sprint: player.sprint });
      world.update(1 / 30, elapsed, camera, player.pos);
      fx.update(1 / 30, camera);
      updateTemps(1 / 30);
      updatePending();
      if (duel.active) updateDuel(1 / 30);
      updateCamera(1 / 30);
      updateInteraction();
    }
    if (opts.keys) { for (const k of opts.keys) keys.delete(k); }
    updateHud(true);
    syncState();
    return { zone, pos: player.pos.toArray().map((v) => +v.toFixed(2)), energy: +player.energy.toFixed(1) };
  },
};

/* ------------------------------------------------------------------ */
/* 事件绑定 / 启动                                                     */
/* ------------------------------------------------------------------ */
function bindUI() {
  buildSkillbar();
  $('btn-journal')?.addEventListener('click', () => { if (duel.active) return; toggleJournal(); });
  $('btn-journal-close')?.addEventListener('click', () => toggleJournal(false));
  $('btn-audio')?.addEventListener('click', () => {
    sound && sound.enable();
    const on = sound ? sound.toggle() : false;
    if (elAudioTxt) elAudioTxt.textContent = on ? '开' : '关';
    $('btn-audio')?.classList.toggle('on', on);
  });
  $('btn-restart')?.addEventListener('click', () => resetAll());
  $('btn-shot')?.addEventListener('click', () => {
    sound && sound.enable();
    toggleShotForZone();
  });
  elShotUi?.querySelectorAll('[data-shot]').forEach((b) => {
    b.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      sound && sound.enable();
      enterShot(b.dataset.shot, { force: true, instant: false, clean: shotClean });
    });
  });
  $('btn-shot-exit')?.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    exitShot();
  });
  elPrompt?.addEventListener('click', (e) => { e.preventDefault(); interact(); });
  elDuelRetry?.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); retryDuel(); });
  elDuelExit?.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); closeDuel(); });
  elDuel?.addEventListener('contextmenu', (e) => e.preventDefault());
  elCg?.addEventListener('click', (e) => {
    if (cg.phase !== 'show') return;
    if (e.target && e.target.closest && e.target.closest('#cg-shijing')) { e.stopPropagation(); goShijing(); return; }
    if (e.target && e.target.closest && e.target.closest('#cg-return')) { e.stopPropagation(); goMainReturn(); return; }
    goMainReturn();
  });
  $('cg-shijing')?.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); goShijing(); });
  $('cg-return')?.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); goMainReturn(); });
  elJournal?.addEventListener('click', (e) => { if (e.target === elJournal) toggleJournal(false); });
  /* 触控移动：390 没有键盘也能前进/转向/升降/冲刺 */
  document.querySelectorAll('#touch-pad [data-touch]').forEach((b) => {
    const k = b.dataset.touch;
    if (!(k in touch)) return;
    const on = (e) => {
      e.preventDefault();
      e.stopPropagation();
      sound && sound.enable();
      touch[k] = true;
      b.classList.add('on');
      try { b.setPointerCapture && b.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    };
    const off = (e) => {
      if (e) { e.preventDefault(); e.stopPropagation(); }
      touch[k] = false;
      b.classList.remove('on');
    };
    b.addEventListener('pointerdown', on);
    b.addEventListener('pointerup', off);
    b.addEventListener('pointercancel', off);
    b.addEventListener('lostpointercapture', off);
    b.addEventListener('contextmenu', (e) => e.preventDefault());
  });
  const cgImg = elCgImg;
  if (cgImg) {
    cgImg.addEventListener('error', () => { cgImg.style.display = 'none'; });
    if (cgImg.complete && cgImg.naturalWidth === 0) cgImg.style.display = 'none';
  }
  canvas.addEventListener('pointerdown', pointerDown);
  window.addEventListener('pointermove', pointerMove);
  window.addEventListener('pointerup', pointerUp);
  window.addEventListener('pointercancel', pointerUp);
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', () => {
    keys.clear();
    for (const k of Object.keys(touch)) touch[k] = false;
    document.querySelectorAll('#touch-pad .on').forEach((b) => b.classList.remove('on'));
  });
  window.addEventListener('resize', onResize);
  window.addEventListener('pagehide', persistSave);
  document.addEventListener('visibilitychange', () => { if (document.hidden) persistSave(); });
  applyReturnLinks();
}

function applyReturnLinks() {
  let back = '';
  try { back = sessionStorage.getItem('lingxu.yujian.return') || ''; } catch { /* ignore */ }
  const mapBtn = $('btn-map');
  if (mapBtn && back && /(^|\/)scenes\.html(?:[?#]|$)/.test(back)) {
    mapBtn.setAttribute('href', back);
  }
  const titleBtn = $('btn-title');
  if (titleBtn) titleBtn.setAttribute('href', './index.html');
}
function onResize() {
  if (!renderer || !camera) return;
  const w = window.innerWidth, h = window.innerHeight;
  isMobile = w <= 760 || COARSE;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, duelPrefs().lowQ ? 0.7 : 1.5));
  renderer.setSize(w, h, false);
  camera.aspect = w / Math.max(1, h);
  camera.updateProjectionMatrix();
}

function boot() {
  if (!world || !renderer) return;
  bindUI();
  window.__yujian = debug;
  debug._scene = scene;
  debug._world = world;
  debug._renderer = renderer;
  placeAt(world.spawn);
  snapCamera();
  // 已收集的见闻光点不再显示
  for (const p of pointList()) p.root.visible = !save.seen[p.id];
  if (!save.routes.includes('gate')) { save.routes.push('gate'); persistSave(); }
  zone = 'gate';
  renderJournal();
  updateHud(true);
  ready = true;
  debug.ready = true;
  state.ready = true;
  debug.buildMs = Math.round(performance.now() - BOOT_AT);
  state.buildMs = debug.buildMs;
  /* W7-J00：三机位入口。?shot=gate|sword|backhill 直接进对应机位；
   * 普通进入先给 2.3s 山门初始机位（任意按键/点击即交还操控，?nointro=1 可关）。 */
  shotDirector = createShotDirector({ world, renderer, scene });
  const shotParam = params.get('shot');
  const cleanParam = params.get('ui') === '0' || params.get('clean') === '1';
  if (shotParam && getShot(shotParam)) {
    enterShot(shotParam, { instant: true, clean: cleanParam });
  } else if (!params.has('shot') && !params.has('nointro')) {
    enterShot('gate', { auto: true, instant: true, hold: true });
  }
  requestAnimationFrame((t) => {
    lastT = t;
    frame(t);
    loadMs = Math.round(performance.now() - BOOT_AT);
    state.loadMs = loadMs;
    debug.loadMs = loadMs;
    if (yjLoader) {
      yjLoader.complete('first-frame');
      yjLoader.finish();
    }
    elLoading?.classList.add('done');
    state.fps = +fpsEma.toFixed(1);
    state.breakablesTotal = world.breakables.length;
    if (shotMode && shotAuto && !shotAutoTimer) armShotAuto(2300);
  });
}

initYujian();
window.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  showToast('WebGL 上下文丢失，请刷新页面', 4000);
}, false);
void booted;
