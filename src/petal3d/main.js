/* 风回原 3D · 主循环
 * 御剑掠过月夜花甸，不为赢，只为把这一口气松开。
 *
 * 手感照 petalwake 的飞帚来：偏航 + 俯仰 + 压弯，速度换高度，
 * 贴地有软垫，俯冲会自己拉平，松手就顺着地势滑。
 * 结果仍然只写两个 localStorage key（见 schema.js）。
 */
import * as THREE from 'three';
import { ensureSerifFont } from '../fonts.js';
ensureSerifFont();
import { createStage } from './scene.js';
import { Land, groundH } from './land.js';
import { Hero } from './hero.js';
import { Props } from './props.js';
import { WakeField } from './wake.js';
import { SwordTrail } from './trail.js';
import { Places } from './places.js';
import { Realms } from './realms.js';
import { REALMS } from './realmData.js';
import { Water } from './water.js';
import { Splash } from './splash.js';
import { FishingZone } from './fishing.js';
import { RouteTrial } from './route.js';
import { FlowerValley } from './flowervalley.js';
import { WestCliffZone } from './westcliff.js';
import { SouthBeachZone } from './southbeach.js';
import { EastReefZone } from './eastreef.js';
import { RiverMidZone } from './rivermid.js';
import { PeakZone } from './peak.js';
import { ChessGrove } from './chessgrove.js';
import { HermitZone } from './hermit.js';
import { AssetLibrary, HeroAssets, HeroZone, GateZone, SwordZone, TribZone } from './assets.js';
import { Anchors, ANCHORS } from './anchors.js';
import { Destruction } from './destruction.js';
import { Skills, SKILLS } from './skills.js';
import { SPAWN, ISLAND_R, PLACES } from './island.js';
import { updateTreeUniforms } from './trees.js';
import { petalTexture, glowTexture } from './tex.js';
import { EGGS } from '../petal/eggs.js';
import { PETAL_VALUE, CHIME_VALUE, CHEST_VALUE } from '../petal/entities.js';
import {
  initAudio,
  setMuted,
  isMuted,
  playChime,
  playWhoosh,
  playBell,
  playClick,
  playCam,
  setAmbient,
  updateWind,
  setHum,
  playThud,
  playSkill,
  audioInfo,
  isLowQualityAudio,
} from './audio.js';
import { readSave, writeSave, settleRun, RES_NAME } from '../petal/schema.js';

const RUN_SECONDS = 90;
const MILE3 = 3.2;

/* 飞得起来的数：巡航、借风、收风、最低、最高 */
const CRUISE = 31;
const BOOST = 64;
const SLOW = 11;
const VMIN = 8;
const VMAX = 96;
const CLEAR = 1.65;      // 贴着草尖的高度
const SEA_Y = -5.5;      // 云海也是地，别扎进云里
const FLARE_RATE = 1.7;  // 俯冲自救最柔的那一档

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const damp = (cur, target, rate, dt) => cur + (target - cur) * (1 - Math.exp(-rate * dt));
const dampAngle = (cur, target, rate, dt) => {
  let d = target - cur;
  d = Math.atan2(Math.sin(d), Math.cos(d));
  return cur + d * (1 - Math.exp(-rate * dt));
};
const smooth01 = (x) => {
  const t = clamp(x, 0, 1);
  return t * t * (3 - 2 * t);
};

/** 脚下是什么：花甸、松岭、断崖，或者云海。 */
function surfaceAt(x, z) {
  const h = groundH(x, z);
  return h > SEA_Y ? h : SEA_Y;
}

/* ------------------------------- DOM ------------------------------- */

const canvas = document.getElementById('game');
const hud = document.getElementById('hud');
const mileEl = document.getElementById('hud-mile');
const speedEl = document.getElementById('hud-speed');
const altEl = document.getElementById('hud-alt');
const petalEl = document.getElementById('hud-petals');
const timeEl = document.getElementById('hud-time');
const timeK = document.getElementById('hud-time-k');
const timeUnit = document.getElementById('hud-time-unit');
const eggCountEl = document.getElementById('hud-eggs');
const whisperEl = document.getElementById('whisper');
const journalEl = document.getElementById('journal');
const journalList = document.getElementById('j-list');
const journalSum = document.getElementById('j-sum');
const journalRealms = document.getElementById('j-realms');
const journalRsum = document.getElementById('j-rsum');
const compassEl = document.getElementById('compass');
const needleEl = document.getElementById('c-needle');
const distEl = document.getElementById('c-dist');
const startEggs = document.getElementById('start-eggs');
const dashFill = document.getElementById('dash-fill');
const dashBox = document.getElementById('dash-box');
const muteEl = document.getElementById('hud-mute');
const miniEl = document.getElementById('minimap');
const mmCtx = miniEl.getContext('2d');
const helpEl = document.getElementById('help');
const eggCard = document.getElementById('egg');
const eggTitle = document.getElementById('egg-title');
const eggLine = document.getElementById('egg-line');
const eggTag = document.getElementById('egg-tag');
const scrStart = document.getElementById('scr-start');
const scrPause = document.getElementById('scr-pause');
const scrEnd = document.getElementById('scr-end');
const startBest = document.getElementById('start-best');
const bootEl = document.getElementById('boot');
const goalBar = document.getElementById('route-goal');
const goalName = document.getElementById('goal-name');
const goalDist = document.getElementById('goal-dist');
const goalProgress = document.getElementById('goal-progress');
const trialIntro = document.getElementById('trial-intro');
const comboEl = document.getElementById('combo');
const comboN = document.getElementById('combo-n');
const endRank = document.getElementById('end-rank');
const endRankLine = document.getElementById('end-rank-line');
const endTrial = document.getElementById('end-trial');
const skillFeedbackEl = document.getElementById('skill-feedback');
const skillFlashEl = document.getElementById('skill-flash');
const cgEl = document.getElementById('cg');
const cgSkipEl = document.getElementById('cg-skip');
const cgFadeEl = document.getElementById('cg-fade');

/* ------------------------------- 舞台 ------------------------------- */

const stage = createStage(canvas);
const wake = new WakeField(stage.renderer);
const land = new Land(stage.scene, wake);
const hero = new Hero(stage.scene);
const trail = new SwordTrail(stage.scene, stage.camera);
const places = new Places(stage.scene);
const realms = new Realms(stage.scene);
const water = new Water(stage.scene);
const splash = new Splash(stage.scene, water);
const fishing = new FishingZone(stage.scene);
const flowerValley = new FlowerValley(stage.scene);
const westCliff = new WestCliffZone(stage.scene);
const southBeach = new SouthBeachZone(stage.scene);
const eastReef = new EastReefZone(stage.scene);
const riverMid = new RiverMidZone(stage.scene);
const peak = new PeakZone(stage.scene);
const chessGrove = new ChessGrove(stage.scene);
const hermit = new HermitZone(stage.scene);
// 外部写实资产：异步加载，加载失败静默回退程序化草木
let heroAssets = null;
let heroZone = null;
let gateZone = null;
let swordZone = null;
let tribZone = null;
const assetLib = new AssetLibrary();
/** 资产加载完（不论成败）就建重点区；缺资产时各区自己回退程序化模型。 */
function ensureZones() {
  if (heroAssets) return;
  heroAssets = new HeroAssets(stage.scene, assetLib);
  heroZone = new HeroZone(stage.scene, assetLib, water);
  gateZone = new GateZone(stage.scene, assetLib);
  swordZone = new SwordZone(stage.scene, assetLib);
  tribZone = new TribZone(stage.scene, assetLib);
}
assetLib.preload().then(ensureZones);
const eggs3 = EGGS.map((e) => ({ ...e, at: e.at * MILE3 }));
const props = new Props(stage.scene, eggs3);

const LOW_Q = new URLSearchParams(location.search).get('q') === 'low';
let dprCap = Math.min(window.devicePixelRatio || 1, LOW_Q ? 1 : 1.5);
// 体积光束只进桌面高画质档；手机档与 ?q=low 保留 LUT，不做这条额外后处理。
const coarsePointer = window.matchMedia?.('(pointer: coarse)').matches || false;
stage.setShafts(!LOW_Q && !coarsePointer && window.innerWidth >= 800);
stage.setAO(!LOW_Q && !coarsePointer && window.innerWidth >= 800);

function applySize() {
  stage.resize(window.innerWidth, window.innerHeight, dprCap);
  land.setPointScale(Math.round(window.innerHeight * dprCap * 0.5));
}
window.addEventListener('resize', applySize);

/* ------------------------------- 状态 ------------------------------- */

const flight = {
  pos: new THREE.Vector3(1.4, 9, 0),
  vel: new THREE.Vector3(0, 0, CRUISE),
  prevVel: new THREE.Vector3(0, 0, CRUISE),
  fwd: new THREE.Vector3(0, 0, 1),
  yaw: 0,
  pitch: 0,
  roll: 0,
  speed: CRUISE,
  turnRate: 0,
  pitchRate: 0,
  gust: 1,
  boosting: 0,
  agl: 6,
  low: 0,
  alt: 0.4,
  flare: 0,
  bob: 0,
  bobV: 0,
  sink: 0,
  air: false,
  holdAgl: -1,
  bump: 0,
  accel: new THREE.Vector3(),
};

let mode = 'start';
let scroll = 0;
let elapsed = 0;
let petals = 0;
let chimeN = 0;
let eggsFound = [];
const seenEggs = new Set();
const eggHinted = new Set();
const foundRealms = new Set();
const realmHinted = new Set();
let foundEver = 0;
let lastDashAt = -99;
let calm = false;
let lastCalm = false;
let journalOpen = false;
let whisperTimer = 0;
let windAcc = 0;
let windTimer = 0;
let audioMode = '';
let fpsAcc = 0;
let fpsN = 0;
let fpsShown = 0;
let eggTimer = 0;
let autoMode = false;
/** 本局和历史的对比，结算页用；每次开局前清掉。 */
let trialRecord = null;
let introTimer = 0;
/** 穿门补的息：只加在倒计时上，elapsed 保持单调，天色不会倒退。 */
let timeBonus = 0;
/** 连铃：4.5 息内接着收就升一阶，音阶跟着走。 */
let sealStreak = 0;
let lastSealAt = -99;
let comboTimer = 0;
/** 线路：初 90 息起补 12；疾 60 息起补 6、只认五枚风印。 */
let routeMode = 'normal';
let activeTime = RUN_SECONDS;
let gateBonus = 12;
let helpPaused = false;
let prevWantBoost = false;
let boostKick = 0;

/* 落地 CG：从风回原落风后 3.6s 过场，落到山门全景；可跳过。 */
const cg = {
  active: false,
  t: 0,
  dur: 3.6,
  prevMode: 'end',
  p0: new THREE.Vector3(),
  p1: new THREE.Vector3(),
  p2: new THREE.Vector3(),
  look0: new THREE.Vector3(),
  look1: new THREE.Vector3(),
  fov0: 60,
};

const keys = { up: false, down: false, left: false, right: false, boost: false, brake: false };
const input = { boost: false, brake: false };
const stick = { x: 0, y: 0 };
let locked = false;
let drag = null;

/* ------------------------------- 镜头 ------------------------------- */

const CAM_MODES = [
  { name: 'chase', dist: 6.0, height: 1.25, look: 1.0, drop: 0.0, fov: 68, roll: 0.66, lag: 7.4, zoom: [0.68, 1.5] },
  // 数字键 1–5：低角度升空 / 俯冲 / 贴壁 / 顶视法阵 / 英雄逆光。
  { name: 'low', dist: 5.2, height: 0.35, look: 0.6, drop: 0.0, fov: 55, roll: 0.35, lag: 7.2, pitchBias: 0.2, pitchFollow: 0.25, heightBias: -0.4 },
  { name: 'dive', dist: 10.0, height: 1.8, look: 1.4, drop: 0.0, fov: 60, roll: 0.7, lag: 7.0, pitchBias: -0.46 },
  { name: 'cliff', dist: 4.0, height: 1.0, side: 5.5, look: 1.2, drop: 0.0, fov: 60, roll: 0.4, lag: 7.0, pitchBias: -0.08, pitchFollow: 0.55 },
  { name: 'top', dist: 46.0, height: 0.0, look: 0.0, drop: 0.0, fov: 45, roll: 0.12, lag: 6.6, pitchBias: -1.35, pitchFollow: 0.0 },
  {
    name: 'hero',
    dist: 10.5,
    height: 0.5,
    look: 1.0,
    drop: 0.0,
    fov: 40,
    roll: 0.25,
    lag: 6.4,
    pitchBias: 0.02,
    heightBias: -1.8,
    backlight: true,
  },
];
let camMode = 0;
let fovBase = CAM_MODES[0].fov;
const cam = { yaw: 0, pitch: 0, roll: 0, dist: 7.2, height: 1.65, side: 0, fov: 70, shake: 0, shift: 4.6 };
const camLook = new THREE.Vector3();
const qTmp = new THREE.Quaternion();
const zAxis = new THREE.Vector3(0, 0, 1);

function updateCamera(dt, snap = false) {
  const m = CAM_MODES[camMode];
  const f = flight;

  // 英雄机位把镜头放到太阳对面，人物逆光成剪影；其余机位跟着航向
  let yawTarget = f.yaw;
  if (m.backlight) {
    const sd = stage.sunDir;
    // 镜头绕到太阳对面并偏 17°，人物成剪影、太阳留在画面一侧
    if (sd && (sd.x || sd.z)) yawTarget = Math.atan2(sd.x, sd.z) + 0.3;
  }
  const pitchTarget = f.pitch * (m.pitchFollow ?? 0.86) + (m.pitchBias || 0);
  if (snap) {
    cam.yaw = yawTarget;
    cam.pitch = pitchTarget;
    cam.roll = f.roll * m.roll;
  } else {
    cam.yaw = dampAngle(cam.yaw, yawTarget, m.lag, dt);
    cam.pitch = damp(cam.pitch, pitchTarget, m.lag * 0.9, dt);
    cam.roll = damp(cam.roll, f.roll * m.roll, 6.0, dt);
  }

  const sk = Math.max(0, (f.speed - CRUISE) / 30);
  let zoom = 1;
  if (m.zoom) {
    if (f.speed < CRUISE) {
      const t = Math.min(1, (CRUISE - f.speed) / (CRUISE - SLOW));
      zoom = 1 - (1 - m.zoom[0]) * smooth01(t);
    } else {
      zoom = 1 + (m.zoom[1] - 1) * (1 - Math.exp(-(f.speed - CRUISE) / 20)) / (1 - Math.exp(-(BOOST - CRUISE) / 20));
    }
  }
  zoom *= 1 + 0.12 * f.boosting + 0.2 * boostKick;

  const heightTarget = m.height * (0.4 + 0.6 * zoom) + (m.heightBias || 0);
  if (snap) {
    cam.dist = m.dist * zoom;
    cam.height = heightTarget;
    cam.side = m.side || 0;
    cam.fov = m.fov;
    fovBase = m.fov;
    cam.shake = 0;
  } else {
    cam.dist = damp(cam.dist, m.dist * zoom, m.lag, dt);
    cam.height = damp(cam.height, heightTarget, m.lag, dt);
    cam.side = damp(cam.side, m.side || 0, m.lag, dt);
    // 机位参数使用 6–8/s 指数阻尼；基准 FOV 再限速 15°/s，长帧也不跳变。
    const fovNext = damp(fovBase, m.fov, m.lag, dt);
    const fovStep = 15 * dt;
    fovBase += clamp(fovNext - fovBase, -fovStep, fovStep);
    cam.fov = damp(cam.fov, fovBase + 16 * Math.min(sk, 1.4) + 14 * f.boosting + 10 * boostKick, m.lag, dt);
  }

  const cp = Math.cos(cam.pitch);
  const sp = Math.sin(cam.pitch);
  const dx = Math.sin(cam.yaw) * cp;
  const dy = sp;
  const dz = Math.cos(cam.yaw) * cp;
  // 镜头自己抬头时，机位也在竖直平面里跟着抬
  const ux = -Math.sin(cam.yaw) * sp;
  const uy = cp;
  const uz = -Math.cos(cam.yaw) * sp;

  const fy = f.pos.y - f.bob * 0.6;
  // 相机与注视点都在渲染空间（玩家 = 原点），地面高度用世界坐标查
  const sx = Math.cos(cam.yaw) * cam.side;
  const sz = -Math.sin(cam.yaw) * cam.side;
  const wx = f.pos.x - dx * cam.dist + ux * cam.height + sx;
  const wz = f.pos.z - dz * cam.dist + uz * cam.height + sz;
  let py = fy - dy * cam.dist + uy * cam.height;

  // 别让镜头钻进花甸、山脊或云海
  const floor = surfaceAt(wx, wz) + 0.6;
  if (py < floor) py = floor;

  // 速度的一点细颤 + 落地的一点顿
  cam.shake = snap ? 0 : damp(cam.shake, 0.016 * sk + 0.06 * f.boosting + 0.1 * boostKick + f.bump * 0.24, 8, dt);
  const t = elapsed;
  const px = -dx * cam.dist + ux * cam.height + sx + (Math.sin(t * 37.1) + Math.sin(t * 61.7)) * 0.5 * cam.shake;
  py += (Math.sin(t * 43.3 + 1) + Math.sin(t * 71.9)) * 0.5 * cam.shake;
  const pz = -dz * cam.dist + uz * cam.height + sz;

  stage.camera.position.set(px, py, pz);
  // 标题页把注视点往左让一点，人就从卡片右边露出来
  cam.shift = damp(cam.shift, mode === 'start' ? 4.6 : 0, 2.2, dt);
  const rx = Math.cos(cam.yaw);
  const rz = -Math.sin(cam.yaw);
  // 逆光机位是围着人物转的，注视点必须落回人物身上；其余机位看向航向前方
  const lookX = m.backlight ? 0 : f.fwd.x * m.look;
  const lookZ = m.backlight ? 0 : f.fwd.z * m.look;
  const lookY = fy + (m.backlight ? 0.35 : f.fwd.y * m.look - m.drop);
  camLook.set(lookX + rx * cam.shift, lookY, lookZ + rz * cam.shift);
  stage.camera.up.set(0, 1, 0);
  stage.camera.lookAt(camLook);
  qTmp.setFromAxisAngle(zAxis, -cam.roll + Math.sin(t * 29.0) * cam.shake * 0.06);
  stage.camera.quaternion.multiply(qTmp);

  if (Math.abs(stage.camera.fov - cam.fov) > 0.01) {
    stage.camera.fov = cam.fov;
    stage.camera.updateProjectionMatrix();
  }
}

/* 首页专用镜头：不复用飞行追尾机位，人物完整落在右三分点。
 * 慢推镜 + 极轻浮动，背景靠 updateDemo 的小速前进自己产生视差。 */
const titleCam = { fov: 42, x: -4.8, y: 2.2, z: 6.4, lookX: -2.0 };
function updateTitleCamera(dt) {
  const t = elapsed;
  const f = flight;
  // 竖屏把人物往画面中间收，并拉远一点，别让他挂在屏幕边缘
  const portrait = stage.camera.aspect < 0.9;
  const narrow = stage.camera.aspect < 0.6; // 真 390×844 视口比桌面窗口模拟更窄
  const bx = portrait ? (narrow ? -1.2 : -1.6) : titleCam.x;
  const by = portrait ? 2.0 : titleCam.y;
  const bz = portrait ? (narrow ? 14 : 11) : titleCam.z;
  const lx = portrait ? (narrow ? -0.45 : -1.2) : titleCam.lookX;
  const fov = portrait ? (narrow ? 58 : 56) : titleCam.fov;
  const px = bx + Math.sin(t * 0.18) * 0.35;
  const py = f.pos.y + by + Math.sin(t * 0.25) * 0.12;
  const pz = bz + Math.cos(t * 0.16) * 0.25;
  stage.camera.position.set(px, py, pz);
  stage.camera.up.set(0, 1, 0);
  camLook.set(
    lx + Math.sin(t * 0.13) * 0.15,
    f.pos.y + (portrait ? 1.0 : 0.95),
    Math.sin(t * 0.11) * 0.2
  );
  stage.camera.lookAt(camLook);
  if (Math.abs(stage.camera.fov - fov) > 0.01) {
    stage.camera.fov = fov;
    stage.camera.updateProjectionMatrix();
  }
}

/* ------------------------------- 捡的东西 ------------------------------- */

class Pickups {
  constructor(scene) {
    this.items = [];
    this.acc = 0;
    this.scene = scene;

    const N = 320;
    this.ppos = new Float32Array(N * 3);
    this.pcol = new Float32Array(N * 3);
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(this.ppos, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(this.pcol, 3));
    pGeo.setDrawRange(0, 0);
    this.petalGeo = pGeo;
    this.petalPts = new THREE.Points(
      pGeo,
      new THREE.PointsMaterial({
        map: petalTexture(),
        size: 0.7,
        vertexColors: true,
        transparent: true,
        opacity: 0.95,
        alphaTest: 0.06,
        depthWrite: false,
        sizeAttenuation: true,
        blending: THREE.AdditiveBlending,
        fog: true,
      })
    );
    this.petalPts.frustumCulled = false;
    scene.add(this.petalPts);

    const M = 64;
    this.gpos = new Float32Array(M * 3);
    this.gcol = new Float32Array(M * 3);
    const gGeo = new THREE.BufferGeometry();
    gGeo.setAttribute('position', new THREE.BufferAttribute(this.gpos, 3));
    gGeo.setAttribute('color', new THREE.BufferAttribute(this.gcol, 3));
    gGeo.setDrawRange(0, 0);
    this.glowGeo = gGeo;
    this.glowPts = new THREE.Points(
      gGeo,
      new THREE.PointsMaterial({
        map: glowTexture(),
        size: 0.42,
        vertexColors: true,
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        sizeAttenuation: true,
        fog: false,
      })
    );
    this.glowPts.frustumCulled = false;
    scene.add(this.glowPts);

    // 捡到东西时的一小把光
    const B = 260;
    this.bpos = new Float32Array(B * 3);
    this.bcol = new Float32Array(B * 3);
    const bGeo = new THREE.BufferGeometry();
    bGeo.setAttribute('position', new THREE.BufferAttribute(this.bpos, 3));
    bGeo.setAttribute('color', new THREE.BufferAttribute(this.bcol, 3));
    bGeo.setDrawRange(0, 0);
    this.burstGeo = bGeo;
    this.burstPts = new THREE.Points(
      bGeo,
      new THREE.PointsMaterial({
        map: glowTexture(),
        size: 0.85,
        vertexColors: true,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        sizeAttenuation: true,
        fog: false,
      })
    );
    this.burstPts.frustumCulled = false;
    scene.add(this.burstPts);
    this.bursts = [];
  }

  reset() {
    this.items.length = 0;
    this.acc = 0;
    this.bursts.length = 0;
  }

  addBurst(x, y, z, color, n = 14, spread = 3) {
    for (let i = 0; i < n; i++) {
      this.bursts.push({
        x,
        y,
        z,
        vx: (Math.random() - 0.5) * spread,
        vy: Math.random() * spread * 0.8,
        vz: (Math.random() - 0.5) * spread,
        life: 0.7 + Math.random() * 0.6,
        max: 1.3,
        r: color[0],
        g: color[1],
        b: color[2],
      });
    }
    if (this.bursts.length > 240) this.bursts.splice(0, this.bursts.length - 240);
  }

  /** 顺着玩家正在去的方向撒：前面总有一点东西可追。 */
  spawn() {
    const f = flight;
    const hl = Math.hypot(f.fwd.x, f.fwd.z) || 1;
    const dx = f.fwd.x / hl;
    const dz = f.fwd.z / hl;
    const sx = dz;
    const sz = -dx;
    const dist = 72 + Math.random() * 48;
    const ax = f.pos.x + dx * dist;
    const az = f.pos.z + dz * dist;
    const inside = (x, z) => Math.hypot(x, z) < ISLAND_R - 90 && surfaceAt(x, z) > SEA_Y + 1;
    if (!inside(ax, az)) return;
    const roll = Math.random();

    if (roll < 0.17) {
      const type = roll < 0.085 ? 'windseed' : roll < 0.14 ? 'chime' : 'chest';
      const x = ax + sx * (Math.random() - 0.5) * 10;
      const z = az + sz * (Math.random() - 0.5) * 10;
      const ground = surfaceAt(x, z);
      if (!inside(x, z)) return;
      const lowY = ground + 1.6;
      const y =
        type === 'chest'
          ? lowY + Math.random() * 1.4
          : clamp(f.pos.y + (Math.random() - 0.5) * 8, lowY + 1.2, lowY + 34);
      this.items.push({ type, x, y, z, phase: Math.random() * 6.28 });
      return;
    }

    // 一串花瓣，沿着航向铺开，高低有一点起伏
    const n = 5 + Math.floor(Math.random() * 7);
    const baseGround = surfaceAt(ax, az);
    const baseY = clamp(f.pos.y + (Math.random() - 0.5) * 7, baseGround + 1.5, baseGround + 34);
    const lean = (Math.random() - 0.5) * 4.2;
    for (let i = 0; i < n; i++) {
      const x = ax + dx * i * 3.1 + sx * (Math.sin(i * 0.8) * 2.4 + lean);
      const z = az + dz * i * 3.1 + sz * (Math.sin(i * 0.8) * 2.4 + lean);
      const ground = surfaceAt(x, z);
      if (!inside(x, z)) continue;
      const y = clamp(baseY + Math.sin(i * 0.72 + 1) * 1.7, ground + 1.2, ground + 34);
      this.items.push({ type: 'petal', x, y, z, phase: Math.random() * 6.28 });
    }
  }

  /** 世界里按真实距离捡，画的时候再换到跟着风走的画面坐标。 */
  update(dt, got) {
    this.acc += dt;
    if (this.acc > 0.58) {
      this.acc = 0;
      this.spawn();
    }

    const px = flight.pos.x;
    const py = flight.pos.y;
    const pz = flight.pos.z;

    for (let i = this.items.length - 1; i >= 0; i--) {
      const it = this.items[i];
      const dx = it.x - px;
      const dy = it.y - py;
      const dz = it.z - pz;
      const d2 = dx * dx + dy * dy + dz * dz;
      const reach = it.type === 'chest' ? 4.4 : it.type === 'petal' ? 2.9 : 4.0;
      // 近身吸附：擦过去就能吸到，追花瓣更爽
      const mag = it.type === 'chest' ? 7.5 : it.type === 'petal' ? 9.5 : 15;
      if (d2 < mag * mag && d2 > reach * reach) {
        const d = Math.sqrt(d2) || 1;
        const pull = (1 - d / mag) * (flight.speed * 0.09 + 7) * dt;
        it.x -= (dx / d) * pull;
        it.y -= (dy / d) * pull;
        it.z -= (dz / d) * pull;
      }
      if (d2 < reach * reach) {
        got(it);
        this.items.splice(i, 1);
        continue;
      }
      if (d2 > 190 * 190) this.items.splice(i, 1);
    }

    // 花瓣点
    let np = 0;
    for (const it of this.items) {
      if (it.type !== 'petal') continue;
      if (np >= 320) break;
      this.ppos[np * 3] = it.x - flight.pos.x;
      this.ppos[np * 3 + 1] = it.y;
      this.ppos[np * 3 + 2] = it.z - flight.pos.z;
      const warm = it.phase > 2.6;
      this.pcol[np * 3] = warm ? 1.0 : 0.86;
      this.pcol[np * 3 + 1] = warm ? 0.84 : 0.92;
      this.pcol[np * 3 + 2] = warm ? 0.55 : 1.0;
      np++;
    }
    this.petalGeo.setDrawRange(0, np);
    this.petalGeo.attributes.position.needsUpdate = true;
    this.petalGeo.attributes.color.needsUpdate = true;

    // 风种 / 铃 / 宝箱
    let ng = 0;
    for (const it of this.items) {
      if (it.type === 'petal') continue;
      if (ng >= 64) break;
      this.gpos[ng * 3] = it.x - flight.pos.x;
      this.gpos[ng * 3 + 1] = it.y;
      this.gpos[ng * 3 + 2] = it.z - flight.pos.z;
      if (it.type === 'windseed') {
        this.gcol[ng * 3] = 0.62;
        this.gcol[ng * 3 + 1] = 0.95;
        this.gcol[ng * 3 + 2] = 0.78;
      } else if (it.type === 'chime') {
        this.gcol[ng * 3] = 1.0;
        this.gcol[ng * 3 + 1] = 0.86;
        this.gcol[ng * 3 + 2] = 0.5;
      } else {
        this.gcol[ng * 3] = 1.0;
        this.gcol[ng * 3 + 1] = 0.72;
        this.gcol[ng * 3 + 2] = 0.42;
      }
      ng++;
    }
    this.glowGeo.setDrawRange(0, ng);
    this.glowGeo.attributes.position.needsUpdate = true;
    this.glowGeo.attributes.color.needsUpdate = true;

    // 光屑
    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const b = this.bursts[i];
      b.life -= dt;
      if (b.life <= 0) {
        this.bursts.splice(i, 1);
        continue;
      }
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.z += b.vz * dt;
      b.vy -= 3.2 * dt;
      b.vx *= 0.98;
      b.vz *= 0.98;
    }
    const nb = Math.min(260, this.bursts.length);
    for (let i = 0; i < nb; i++) {
      const b = this.bursts[i];
      const a = Math.max(0, Math.min(1, b.life / b.max));
      this.bpos[i * 3] = b.x - flight.pos.x;
      this.bpos[i * 3 + 1] = b.y;
      this.bpos[i * 3 + 2] = b.z - flight.pos.z;
      this.bcol[i * 3] = b.r * a;
      this.bcol[i * 3 + 1] = b.g * a;
      this.bcol[i * 3 + 2] = b.b * a;
    }
    this.burstGeo.setDrawRange(0, nb);
    this.burstGeo.attributes.position.needsUpdate = true;
    this.burstGeo.attributes.color.needsUpdate = true;
  }
}

const pickups = new Pickups(stage.scene);
const route = new RouteTrial(stage.scene);
const anchors = new Anchors(stage.scene, { low: LOW_Q });
const destruction = new Destruction(stage.scene, {
  low: LOW_Q,
  onFx: (x, y, z, type, power) => {
    const col =
      type === 'tree'
        ? [0.55, 0.82, 0.46]
        : type === 'rock'
          ? [0.74, 0.74, 0.68]
          : type === 'sword'
            ? [0.7, 0.86, 1.0]
            : [0.78, 0.58, 0.34];
    pickups.addBurst(x, y, z, col, 16, 4.4 * power);
    playThud(0.65 + power * 0.45);
  },
});

let skillFeedbackT = 0;
let flashT = 0;
function setSkillFeedback(text, strong = false) {
  if (!skillFeedbackEl) return;
  skillFeedbackEl.textContent = text;
  skillFeedbackEl.classList.toggle('hit', strong);
  skillFeedbackEl.classList.add('show');
  skillFeedbackT = 2.4;
}
function flashScreen(strong = false) {
  if (!skillFlashEl) return;
  skillFlashEl.classList.toggle('strong', strong);
  skillFlashEl.classList.add('show');
  flashT = 0.22;
}
function updateFeedbackTimers(dt) {
  if (skillFeedbackT > 0) {
    skillFeedbackT -= dt;
    if (skillFeedbackT <= 0 && skillFeedbackEl) skillFeedbackEl.classList.remove('show');
  }
  if (flashT > 0) {
    flashT -= dt;
    if (flashT <= 0 && skillFlashEl) skillFlashEl.classList.remove('show', 'strong');
  }
}
const skills = new Skills(stage.scene, {
  destruction,
  surfaceAt,
  low: LOW_Q,
  canCast: () => mode === 'fly' && !journalOpen && !helpPaused,
  onCast: (def) => {
    initAudio();
    playSkill(def.id);
    setSkillFeedback(def.name, false);
    flight.bump = Math.max(flight.bump, def.id === 'seal' || def.id === 'rain' ? 0.35 : 0.14);
    if (def.id === 'rain' || def.id === 'seal') flashScreen(def.id === 'rain');
  },
  onHit: ({ def, hits, x, y, z }) => {
    playThud(def.id === 'rain' || def.id === 'seal' ? 1.6 : 0.9);
    playChime(def.id === 'rain' ? 9 : 5, 0.12);
    setSkillFeedback(`${def.name} · 命中 ${hits.length}`, true);
    flight.bump = Math.max(flight.bump, def.id === 'rain' ? 0.5 : def.id === 'seal' ? 0.42 : 0.22);
    const c = new THREE.Color(def.color);
    const n = Math.min(6, hits.length);
    for (let i = 0; i < n; i++) {
      const h = hits[i];
      pickups.addBurst(h.x, h.y + 1.2, h.z, [c.r, c.g, c.b], 14, 4.2);
    }
    if (def.id === 'rain' || def.id === 'seal') flashScreen(def.id === 'rain');
  },
});

/* 炮击：直线飞行的灵光弹，撞角之外的第二个破坏触发器（F / 触屏「炮」）。 */
const cannon = { cd: 0, shots: [] };
const cannonGeo = new THREE.SphereGeometry(0.55, 8, 6);
const cannonMat = new THREE.MeshBasicMaterial({ color: 0xffe2a0 });
const cannonGlowTex = glowTexture();
function fireCannon() {
  if (mode !== 'fly' || cannon.cd > 0) return false;
  initAudio();
  cannon.cd = 0.55;
  const f = flight;
  const p = f.pos.clone().addScaledVector(f.fwd, 2.8);
  const vel = f.fwd.clone().multiplyScalar(92);
  const g = new THREE.Group();
  const ball = new THREE.Mesh(cannonGeo, cannonMat);
  g.add(ball);
  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: cannonGlowTex,
      color: 0xffd48a,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    })
  );
  glow.scale.set(3.4, 3.4, 1);
  g.add(glow);
  stage.scene.add(g);
  cannon.shots.push({ p, vel, life: 1.8, g, glow });
  if (cannon.shots.length > 6) {
    const old = cannon.shots.shift();
    stage.scene.remove(old.g);
  }
  playWhoosh();
  pickups.addBurst(p.x, p.y, p.z, [1.0, 0.86, 0.55], 6, 1.6);
  return true;
}
function updateCannon(dt) {
  if (cannon.cd > 0) cannon.cd = Math.max(0, cannon.cd - dt);
  for (let i = cannon.shots.length - 1; i >= 0; i--) {
    const s = cannon.shots[i];
    s.life -= dt;
    s.p.addScaledVector(s.vel, dt);
    const hit = destruction.hitSphere(s.p.x, s.p.y, s.p.z, 3.4, 2, {
      vertical: 6,
      max: 4,
      dir: { x: s.vel.x, y: 0.15, z: s.vel.z },
    });
    const ground = surfaceAt(s.p.x, s.p.z);
    const dead = hit.length > 0 || s.life <= 0 || s.p.y < ground - 0.5 || Math.hypot(s.p.x, s.p.z) > ISLAND_R + 200;
    if (dead) {
      if (hit.length) {
        flight.bump = Math.max(flight.bump, 0.12);
        pickups.addBurst(s.p.x, s.p.y, s.p.z, [1.0, 0.82, 0.5], 18, 4.2);
      }
      stage.scene.remove(s.g);
      cannon.shots.splice(i, 1);
    } else {
      s.g.position.set(s.p.x - flight.pos.x, s.p.y, s.p.z - flight.pos.z);
      const k = 0.8 + Math.sin(worldTime * 22 + i) * 0.15;
      s.glow.scale.set(3.4 * k, 3.4 * k, 1);
    }
  }
}
/** 试炼提示走同一条低语带，但比见闻短一些。 */
const say = (text) => {
  whisperEl.textContent = text;
  whisperEl.classList.add('show');
  clearTimeout(whisperTimer);
  whisperTimer = setTimeout(() => whisperEl.classList.remove('show'), 2400);
};
function handleAnchorEvents(events) {
  for (const ev of events) {
    const c = new THREE.Color(ev.def.color);
    playBell();
    say(`入 · ${ev.def.name}（${ev.def.temp}）`);
    pickups.addBurst(flight.pos.x, flight.pos.y, flight.pos.z, [c.r, c.g, c.b], 26, 4.4);
    flight.bump = Math.max(flight.bump, 0.1);
  }
}
/** 后山三界门：穿过后的色温/雾气覆盖（stage.update 每帧重算日落后再叠）。 */
function applyAnchorAtmosphere() {
  const atmo = anchors.atmoStrength;
  if (atmo > 0.002) {
    stage.scene.fog.color.lerp(anchors.atmoColor, Math.min(0.75, atmo));
    stage.scene.fog.near = 260 + (anchors.atmoFogNear - 260) * atmo;
    stage.scene.fog.far = 1250 + (anchors.atmoFogFar - 1250) * atmo;
    stage.renderer.toneMappingExposure = 0.96 * (1 + anchors.atmoExposure * atmo);
  } else {
    stage.scene.fog.near = 260;
    stage.scene.fog.far = 1250;
    stage.renderer.toneMappingExposure = 0.96;
  }
}

/* ------------------------------- 流程 ------------------------------- */

function startRun(calmRun = false, line = 'normal') {
  initAudio();
  toggleHelp(false);
  toggleJournal(false);
  calm = !!calmRun;
  lastCalm = calm;
  routeMode = line === 'swift' ? 'swift' : 'normal';
  activeTime = routeMode === 'swift' ? 60 : RUN_SECONDS;
  gateBonus = routeMode === 'swift' ? 6 : 12;
  mode = 'fly';
  scroll = 0;
  elapsed = 0;
  timeBonus = 0;
  sealStreak = 0;
  lastSealAt = -99;
  clearTimeout(comboTimer);
  comboEl.classList.remove('show');
  petals = 0;
  chimeN = 0;
  eggsFound = [];
  seenEggs.clear();
  eggHinted.clear();
  foundRealms.clear();
  realmHinted.clear();
  // 跨世见过的洞天：碑还在，光柱是灭的
  realms.syncSeen(new Set(readSave().realms));
  lastDashAt = -99;
  eggTimer = 0;
  whisperTimer = 0;
  whisperEl.classList.remove('show');
  eggCard.classList.remove('show');
  input.boost = false;
  input.brake = false;
  keys.up = keys.down = keys.left = keys.right = keys.boost = keys.brake = false;
  stick.x = 0;
  stick.y = 0;

  flight.pos.set(SPAWN.x, surfaceAt(SPAWN.x, SPAWN.z) + 6.5, SPAWN.z);
  // 开局顺花甸朝山门飞：§9-10，30 秒内先看到一处值得截图的重点区
  const openYaw = -0.7;
  flight.fwd.set(Math.sin(openYaw), 0, Math.cos(openYaw));
  flight.vel.set(flight.fwd.x * CRUISE, 0, flight.fwd.z * CRUISE);
  flight.prevVel.copy(flight.vel);
  flight.yaw = openYaw;
  flight.pitch = -0.02;
  flight.roll = 0;
  flight.speed = CRUISE;
  flight.turnRate = 0;
  flight.pitchRate = 0;
  flight.gust = 1;
  flight.boosting = 0;
  flight.agl = 6.5;
  flight.low = 0;
  flight.alt = 0.4;
  flight.flare = 0;
  flight.bob = 0;
  flight.bobV = 0;
  flight.sink = 0;
  flight.air = false;
  flight.holdAgl = -1;
  flight.bump = 0;
  flight.accel.set(0, 0, 0);
  flight.boostKick = 0;
  boostKick = 0;
  prevWantBoost = false;

  if (!calmRun && !autoMode) {
    try {
      canvas.requestPointerLock?.()?.catch?.(() => {});
    } catch {
      /* 某些环境不支持指针锁定，退回拖动操作 */
    }
  }

  pickups.reset();
  route.reset(!calm, routeMode === 'swift');
  anchors.reset();
  destruction.reset();
  skills.reset();
  if (cg.active) {
    cg.active = false;
    if (hero.group) hero.group.visible = true;
    if (hero.shadow) hero.shadow.visible = true;
    if (trail.mesh) trail.mesh.visible = true;
    if (cgEl) { cgEl.classList.remove('show'); cgEl.classList.add('hidden'); }
    if (cgFadeEl) cgFadeEl.style.opacity = '0';
  }
  skillFeedbackT = 0;
  flashT = 0;
  if (skillFeedbackEl) skillFeedbackEl.classList.remove('show', 'hit');
  if (skillFlashEl) skillFlashEl.classList.remove('show', 'strong');
  cannon.cd = 0;
  for (const s of cannon.shots) stage.scene.remove(s.g);
  cannon.shots.length = 0;
  lastHum = -1;
  wake.clear();
  trail.reset();
  splash.reset();
  for (const id of Object.keys(props.items)) {
    props.setSeen(id, false);
    props.setReady(id, false);
  }

  cam.shift = 0;
  updateCamera(1 / 60, true);

  hud.classList.toggle('calm', calm);
  goalBar.classList.toggle('show', !calm);
  clearTimeout(introTimer);
  trialIntro.classList.toggle('show', !calm);
  if (!calm) introTimer = setTimeout(() => trialIntro.classList.remove('show'), 4200);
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
  if (on) document.exitPointerLock?.();
}

function finish() {
  if (mode !== 'fly' && mode !== 'pause') return;
  mode = 'end';
  if (!calm) route.settleOnTimeout(elapsed);
  scrPause.classList.add('hidden');
  hud.classList.add('off');
  goalBar.classList.remove('show');
  clearTimeout(introTimer);
  trialIntro.classList.remove('show');
  clearTimeout(comboTimer);
  comboEl.classList.remove('show');
  document.exitPointerLock?.();

  const save = readSave();
  const miles = Math.max(0, Math.floor(scroll / MILE3));
  const first = eggsFound.filter((id) => !save.eggs.includes(id));
  const res = calm ? null : settleRun({ petals, miles, firstEggs: first.length });

  // 问山一趟：只沉淀最好的一笔，和"这一局破没破"分开记
  const progForSave = route.getProgress(elapsed);
  trialRecord = null;
  if (!calm && progForSave.active) {
    const prev = { ...(save.trial || { bestTime: 0, bestSeals: 0 }) };
    const tr = save.trial || (save.trial = { bestTime: 0, bestRank: '', bestSeals: 0, clears: 0, runs: 0 });
    const cleared = progForSave.gates >= progForSave.gateTotal;
    tr.runs = (tr.runs || 0) + 1;
    if (cleared) {
      tr.clears = (tr.clears || 0) + 1;
    }
    const newBest = cleared && (!(prev.bestTime > 0) || progForSave.time < prev.bestTime);
    if (newBest) {
      tr.bestTime = progForSave.time;
      tr.bestRank = progForSave.rank?.name || '';
    }
    const newSeals = progForSave.seals > (prev.bestSeals || 0);
    if (newSeals) tr.bestSeals = progForSave.seals;
    trialRecord = {
      prevBestTime: prev.bestTime || 0,
      prevBestRank: prev.bestRank || '',
      prevBestSeals: prev.bestSeals || 0,
      cleared,
      newBest,
      newSeals,
      time: progForSave.time,
      seals: progForSave.seals,
      rank: progForSave.rank?.name || '',
    };
  }

  save.eggs = [...new Set([...save.eggs, ...eggsFound])];
  save.news = [...new Set([...save.news, ...first])];
  save.realms = [...new Set([...(save.realms || []), ...foundRealms])];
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
  const autoCG = autoMode || new URLSearchParams(location.search).get('cg') === 'auto';
  if (autoCG) {
    setTimeout(() => {
      if (mode === 'end' && !cg.active) playLandingCG();
    }, 700);
  }
}

function renderEnd(res, miles, first) {
  const prog = route.getProgress(elapsed);
  if (!calm && prog.active) {
    const rk = prog.rank || { key: 'none', name: '未成', line: '风路还在，随时可以再走一趟。' };
    endTrial.classList.remove('hidden');
    endTrial.className = `trial-result ${rk.key}`;
    setText(document.getElementById('end-mode'), routeMode === 'swift' ? '问山 · 疾' : '问山 · 初');
    setText(endRank, rk.name);
    setText(endRankLine, rk.line);
    setText(document.getElementById('end-time'), `${prog.time.toFixed(1)} 息`);
    setText(document.getElementById('end-gates'), `${prog.gates}/${prog.gateTotal}`);
    setText(document.getElementById('end-seals'), `${prog.seals}/${prog.sealTotal}`);
    const bestEl = document.getElementById('end-best');
    if (trialRecord?.newBest) {
      bestEl.textContent = trialRecord.prevBestTime > 0
        ? `破纪录 · 比上次快 ${(trialRecord.prevBestTime - trialRecord.time).toFixed(1)} 息`
        : `首次记档 · ${trialRecord.time.toFixed(1)} 息`;
      bestEl.classList.add('record');
    } else if (trialRecord?.newSeals) {
      bestEl.textContent = `风印新纪录 · ${trialRecord.seals}/${prog.sealTotal}`;
      bestEl.classList.add('record');
    } else if (trialRecord?.prevBestTime > 0) {
      bestEl.textContent = `历史最佳 ${trialRecord.prevBestTime.toFixed(1)} 息 · ${trialRecord.prevBestRank || '成'} · 风印 ${trialRecord.prevBestSeals}/9`;
      bestEl.classList.remove('record');
    } else {
      bestEl.textContent = '第一趟。风还没记下你的数。';
      bestEl.classList.remove('record');
    }
  } else {
    endTrial.classList.add('hidden');
  }
  document.getElementById('end-mile').textContent = String(miles);
  document.getElementById('end-petals').textContent = String(petals);
  document.getElementById('end-eggs').textContent = String(eggsFound.length);
  document.getElementById('end-realms').textContent = String(foundRealms.size);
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
  const namesOf = (ids) =>
    ids
      .map((id) => (EGGS.find((e) => e.id === id) || {}).title)
      .filter(Boolean)
      .join(' · ');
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
      /* ignore */
    }
  } else {
    const from = new URLSearchParams(location.search).get('from') || '';
    if (from === 'scenes' || from === 'realm' || from === 'more') location.href = './scenes.html?scene=map';
    else location.href = './index.html';
  }
}

/* ------------------------------- 落地 CG ------------------------------- */

function playLandingCG() {
  if (cg.active) return false;
  if (mode !== 'end' && mode !== 'fly' && mode !== 'pause') return false;
  initAudio();
  cg.active = true;
  cg.t = 0;
  cg.prevMode = mode;
  cg.p0.set(stage.camera.position.x + flight.pos.x, stage.camera.position.y, stage.camera.position.z + flight.pos.z);
  cg.look0.set(camLook.x + flight.pos.x, camLook.y, camLook.z + flight.pos.z);
  const gx = -133;
  const gz = 596;
  const gy = surfaceAt(gx, gz);
  cg.look1.set(gx, gy + 152, gz);
  cg.p1.set((cg.p0.x + gx) / 2 + 42, Math.max(cg.p0.y, gy + 78) + 48, (cg.p0.z + gz) / 2 + 58);
  cg.p2.set(gx - 30, gy + 166, gz + 108);
  cg.fov0 = stage.camera.fov;
  mode = 'cg';
  scrEnd.classList.add('hidden');
  scrPause.classList.add('hidden');
  hud.classList.add('off');
  document.exitPointerLock?.();
  if (hero.group) hero.group.visible = false;
  if (hero.shadow) hero.shadow.visible = false;
  if (trail.mesh) trail.mesh.visible = false;
  if (cgEl) {
    cgEl.classList.remove('hidden');
    cgEl.classList.add('show');
  }
  if (cgFadeEl) cgFadeEl.style.opacity = '0';
  playBell();
  return true;
}

function updateCG(dt) {
  if (!cg.active) return;
  cg.t = Math.min(cg.dur, cg.t + dt);
  const k = cg.t / cg.dur;
  const e = k * k * (3 - 2 * k);
  const a = (1 - e) * (1 - e);
  const b = 2 * (1 - e) * e;
  const c = e * e;
  const wx = a * cg.p0.x + b * cg.p1.x + c * cg.p2.x;
  const wy = a * cg.p0.y + b * cg.p1.y + c * cg.p2.y;
  const wz = a * cg.p0.z + b * cg.p1.z + c * cg.p2.z;
  stage.camera.position.set(wx - flight.pos.x, wy, wz - flight.pos.z);
  const lx = cg.look0.x + (cg.look1.x - cg.look0.x) * e;
  const ly = cg.look0.y + (cg.look1.y - cg.look0.y) * e;
  const lz = cg.look0.z + (cg.look1.z - cg.look0.z) * e;
  stage.camera.up.set(0, 1, 0);
  stage.camera.lookAt(lx - flight.pos.x, ly, lz - flight.pos.z);
  const fov = cg.fov0 + (52 - cg.fov0) * e;
  if (Math.abs(stage.camera.fov - fov) > 0.01) {
    stage.camera.fov = fov;
    stage.camera.updateProjectionMatrix();
  }
  if (cgFadeEl) cgFadeEl.style.opacity = k > 0.82 ? String(((k - 0.82) / 0.18) * 0.92) : '0';
  if (cg.t >= cg.dur) finishLandingCG(false);
}

function finishLandingCG(skipped = false) {
  if (!cg.active) return;
  cg.active = false;
  mode = 'end';
  if (hero.group) hero.group.visible = true;
  if (hero.shadow) hero.shadow.visible = true;
  if (trail.mesh) trail.mesh.visible = true;
  if (cgEl) {
    cgEl.classList.remove('show');
    cgEl.classList.add('hidden');
  }
  if (cgFadeEl) cgFadeEl.style.opacity = '0';
  const embedded = window.parent && window.parent !== window;
  if (embedded) {
    scrEnd.classList.remove('hidden');
    hud.classList.add('off');
    try {
      window.parent.postMessage({ type: 'lingxu:petal-return' }, '*');
    } catch {
      /* ignore */
    }
    return;
  }
  // 落到山门全景（H3 链路），再由「叩门入宗」接回主流程
  location.href = './panorama.html?pano=gate&nointro=1';
}
cgSkipEl?.addEventListener('click', (e) => {
  e.preventDefault();
  e.stopPropagation();
  finishLandingCG(true);
});

/* ------------------------------- 输入 ------------------------------- */

document.addEventListener('pointerlockchange', () => {
  locked = document.pointerLockElement === canvas;
});

canvas.addEventListener('pointerdown', (e) => {
  if (journalOpen || mode !== 'fly') return;
  initAudio();
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
  try { canvas.setPointerCapture?.(e.pointerId); } catch { /* 合成指针或某些浏览器无活动捕获 */ }
  if (e.pointerType === 'mouse' && !locked) canvas.requestPointerLock?.()?.catch?.(() => {});
});

canvas.addEventListener('pointermove', (e) => {
  if (journalOpen || mode !== 'fly') return;
  if (locked) {
    stick.x = clamp(stick.x + e.movementX * 0.0034, -1, 1);
    stick.y = clamp(stick.y + e.movementY * 0.0028, -1, 1);
  } else if (drag && e.pointerId === drag.id) {
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    drag.x = e.clientX;
    drag.y = e.clientY;
    stick.x = clamp(stick.x + dx * 0.0078, -1, 1);
    stick.y = clamp(stick.y + dy * 0.0068, -1, 1);
  }
});

function endDrag(e) {
  if (drag && e.pointerId === drag.id) drag = null;
}
canvas.addEventListener('pointerup', endDrag);
canvas.addEventListener('pointercancel', endDrag);

window.addEventListener('mousedown', (e) => {
  if (mode !== 'fly') return;
  if (e.button === 0) input.boost = true;
  else if (e.button === 2) input.brake = true;
});
window.addEventListener('mouseup', (e) => {
  if (e.button === 0) input.boost = false;
  else if (e.button === 2) input.brake = false;
});
window.addEventListener('contextmenu', (e) => {
  if (mode === 'fly' || mode === 'pause') e.preventDefault();
});

window.addEventListener('keydown', (e) => {
  const k = e.code;
  if (mode === 'cg') {
    if (k === 'Escape' || k === 'Space' || k === 'Enter') {
      e.preventDefault();
      finishLandingCG(true);
    }
    return;
  }
  // 只对方向/加速/收风接受按键重复；切换类按键按住不重复触发
  if (e.repeat && !/^(Arrow|Key[WSAD]$|Shift)/.test(k)) return;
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
    keys.up = true;
    e.preventDefault();
  } else if (k === 'ArrowDown' || k === 'KeyS') {
    keys.down = true;
    e.preventDefault();
  } else if (k === 'ArrowLeft' || k === 'KeyA') {
    keys.left = true;
    e.preventDefault();
  } else if (k === 'ArrowRight' || k === 'KeyD') {
    keys.right = true;
    e.preventDefault();
  } else if (k === 'ShiftLeft' || k === 'ShiftRight') {
    keys.boost = true;
  } else if (k === 'Space') {
    e.preventDefault();
    if (mode === 'start') startRun(false);
    else if (mode === 'fly') keys.brake = true;
    else if (mode === 'end') startRun(lastCalm);
  } else if (k === 'Enter' && (mode === 'start' || mode === 'end')) {
    startRun(mode === 'end' ? lastCalm : false);
  } else if (/^Digit[1-5]$/.test(k) && (mode === 'fly' || mode === 'pause')) {
    e.preventDefault();
    camMode = Number(k.slice(5));
    playCam();
  } else if (k === 'KeyC' && (mode === 'fly' || mode === 'pause')) {
    camMode = (camMode + 1) % CAM_MODES.length;
    playCam();
  } else if (k === 'KeyQ') {
    if (mode === 'fly') finish();
  } else if (k === 'KeyF') {
    if (mode === 'fly') fireCannon();
  } else if (mode === 'fly' && !helpPaused) {
    const sd = SKILLS.find((s) => s.key === k);
    if (sd) {
      e.preventDefault();
      initAudio();
      skills.trigger(sd.id, flight);
      return;
    }
  } else if (k === 'KeyR' && (mode === 'end' || mode === 'pause')) {
    startRun(lastCalm);
  } else if (k === 'Escape' || k === 'KeyP') {
    if (mode === 'fly') setPause(true);
    else if (mode === 'pause') setPause(false);
  } else if (k === 'KeyH') {
    toggleHelp();
  } else if (k === 'KeyM') {
    setMuted(!isMuted());
    updateMute();
  }
});

window.addEventListener('keyup', (e) => {
  const k = e.code;
  if (k === 'ArrowUp' || k === 'KeyW') keys.up = false;
  if (k === 'ArrowDown' || k === 'KeyS') keys.down = false;
  if (k === 'ArrowLeft' || k === 'KeyA') keys.left = false;
  if (k === 'ArrowRight' || k === 'KeyD') keys.right = false;
  if (k === 'ShiftLeft' || k === 'ShiftRight') keys.boost = false;
  if (k === 'Space') keys.brake = false;
});

function clearTouchInputs() {
  input.boost = false;
  input.brake = false;
  for (const btn of document.querySelectorAll('.touch-btn.active')) btn.classList.remove('active');
}

window.addEventListener('blur', () => {
  clearTouchInputs();
  keys.up = keys.down = keys.left = keys.right = keys.boost = keys.brake = false;
  stick.x = 0;
  stick.y = 0;
  drag = null;
  if (mode === 'fly' && !autoMode) setPause(true);
});

// 触屏：拖动负责转向，两只动作按钮负责借风/收风，系统按钮负责视角、见闻和暂停。
for (const btn of document.querySelectorAll('[data-touch]')) {
  const action = btn.dataset.touch;
  const held = action === 'boost' || action === 'brake';
  btn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    initAudio();
    try {
      btn.setPointerCapture?.(e.pointerId);
    } catch {
      /* 合成指针测试或某些浏览器无活动捕获 */
    }
    if (action === 'boost') input.boost = true;
    else if (action === 'brake') input.brake = true;
    else if (action === 'cannon') fireCannon();
    else if (action === 'camera' && (mode === 'fly' || mode === 'pause')) {
      camMode = (camMode + 1) % CAM_MODES.length;
      playCam();
    }
    else if (action === 'journal') toggleJournal(true);
    else if (action === 'pause') setPause(mode !== 'pause');
    btn.classList.add('active');
  });
  const release = (e) => {
    e.preventDefault();
    if (action === 'boost') input.boost = false;
    else if (action === 'brake') input.brake = false;
    btn.classList.remove('active');
  };
  btn.addEventListener('pointerup', release);
  btn.addEventListener('pointercancel', release);
  if (!held) btn.addEventListener('pointerleave', () => btn.classList.remove('active'));
}

document.getElementById('btn-start').addEventListener('click', () => startRun(false));
document.getElementById('btn-calm').addEventListener('click', () => startRun(true));
document.getElementById('btn-swift').addEventListener('click', () => {
  if (!(readSave().trial?.clears > 0)) return;
  startRun(false, 'swift');
});
document.getElementById('btn-again').addEventListener('click', () => startRun(lastCalm));
document.getElementById('btn-home').addEventListener('click', () => playLandingCG());
document.getElementById('btn-resume').addEventListener('click', () => setPause(false));
document.getElementById('btn-restart').addEventListener('click', () => startRun(calm));
document.getElementById('btn-pause-finish').addEventListener('click', () => finish());
document.getElementById('btn-pause-home').addEventListener('click', goHome);
document.getElementById('btn-journal-start').addEventListener('click', () => toggleJournal(true));
document.getElementById('btn-help-start').addEventListener('click', (e) => {
  e.stopPropagation();
  toggleHelp(true);
});
document.getElementById('btn-journal-end').addEventListener('click', () => toggleJournal(true));
document.getElementById('btn-journal-close').addEventListener('click', () => toggleJournal(false));

/* 首次手势才起 AudioContext（浏览器策略）；首页环境音随即淡入。
 * 所有按钮统一补一声极轻的点击，长按动作与镜头键走各自的声音。 */
for (const ev of ['pointerdown', 'keydown']) {
  window.addEventListener(ev, initAudio, { once: true, capture: true });
}
document.addEventListener(
  'pointerdown',
  (e) => {
    const el = e.target?.closest?.('button, [data-touch], #hud-mute');
    if (!el) return;
    const act = el.dataset?.touch;
    if (act === 'boost' || act === 'brake' || act === 'camera') return;
    initAudio();
    playClick();
  },
  true
);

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

/* ------------------------------- 飞行 ------------------------------- */

/** 俯冲自救：算出最柔的一档抬头角速度，刚好能在这段弧里离地。 */
function needPullOut() {
  const g0 = flight.pitch;
  if (g0 > -0.1) return 0;
  const V = flight.speed;
  const dx = Math.sin(flight.yaw);
  const dz = Math.cos(flight.yaw);
  const sg = Math.sin(g0);
  const cg = Math.cos(g0);
  const margin = CLEAR + 1.1;
  const px = flight.pos.x;
  const py = flight.pos.y;
  const pz = flight.pos.z;

  const clears = (w) => {
    const R = Math.max(V / w, 3.5);
    for (let i = 1; i <= 6; i++) {
      const g = g0 * (1 - i / 6);
      const ax = R * (Math.sin(g) - sg);
      const ay = -R * (Math.cos(g) - cg);
      if (py + ay - surfaceAt(px + dx * ax, pz + dz * ax) < margin) return false;
    }
    return true;
  };

  let lo = 0.3;
  let hi = 4.0;
  if (clears(lo)) return 0;
  if (!clears(hi)) return hi;
  for (let i = 0; i < 6; i++) {
    const mid = 0.5 * (lo + hi);
    if (clears(mid)) hi = mid;
    else lo = mid;
  }
  return hi;
}

function updateDemo(dt) {
  elapsed += dt;
  const t = elapsed;
  // 首页是静态悬停亮相：不压弯、不俯冲，只留一点风里的呼吸
  flight.yaw = 0.12 + Math.sin(t * 0.1) * 0.06;
  flight.pitch = 0;
  flight.roll = 0;
  flight.speed = 1.2;
  flight.boosting = 0;
  flight.boostKick = 0;
  flight.turnRate = 0;
  flight.pitchRate = 0;
  const cp = Math.cos(flight.pitch);
  flight.fwd.set(Math.sin(flight.yaw) * cp, Math.sin(flight.pitch), Math.cos(flight.yaw) * cp);
  flight.pos.x += flight.fwd.x * flight.speed * dt;
  flight.pos.z += flight.fwd.z * flight.speed * dt;
  const gy = surfaceAt(flight.pos.x, flight.pos.z) + 7.2 + Math.sin(t * 0.3) * 0.35;
  flight.pos.y += (gy - flight.pos.y) * Math.min(1, dt * 1.2);
  flight.agl = flight.pos.y - surfaceAt(flight.pos.x, flight.pos.z);
  flight.low = clamp(1 - (flight.agl - CLEAR) / 5.5, 0, 1);
  flight.alt = clamp(1 - (flight.agl - CLEAR) / 10, 0, 1);
  flight.bob = 0;
  flight.bobV = 0;
  flight.bump = 0;
}

function updateEnd(dt) {
  flight.speed = 7;
  flight.boosting = 0;
  flight.pitch = damp(flight.pitch, 0, 1.4, dt);
  flight.roll = damp(flight.roll, 0, 1.4, dt);
  flight.pitchRate = 0;
  flight.turnRate = 0;
  const cp = Math.cos(flight.pitch);
  flight.fwd.set(Math.sin(flight.yaw) * cp, Math.sin(flight.pitch), Math.cos(flight.yaw) * cp);
  flight.pos.x += flight.fwd.x * flight.speed * dt;
  flight.pos.z += flight.fwd.z * flight.speed * dt;
  const gy = surfaceAt(flight.pos.x, flight.pos.z) + 8;
  flight.pos.y += (gy - flight.pos.y) * Math.min(1, dt * 0.9);
  flight.agl = flight.pos.y - surfaceAt(flight.pos.x, flight.pos.z);
  flight.low = clamp(1 - (flight.agl - CLEAR) / 5.5, 0, 1);
  flight.alt = clamp(1 - (flight.agl - CLEAR) / 10, 0, 1);
}

function updateFly(dt, clockDt = dt) {
  elapsed += clockDt;
  const prevPos = flight.pos.clone();

  // ---- 手里的方向
  let turnIn = (keys.right ? 1 : 0) - (keys.left ? 1 : 0) + stick.x;
  let pitchIn = (keys.up ? 1 : 0) - (keys.down ? 1 : 0) - stick.y;
  turnIn = clamp(turnIn, -1, 1);
  pitchIn = clamp(pitchIn, -1, 1);
  // 松手后快速回中，但保留一点惯性，不像开关
  const relax = Math.exp(-dt * 6.2);
  stick.x *= relax;
  stick.y *= relax;
  if (Math.abs(stick.x) < 0.035) stick.x = 0;
  if (Math.abs(stick.y) < 0.035) stick.y = 0;

  const speedK = clamp((flight.speed - VMIN) / (CRUISE - VMIN), 0.35, 1.7);
  const maxTurn = 1.85 / Math.pow(speedK, 0.34);
  flight.turnRate = damp(flight.turnRate, turnIn * maxTurn, 7.8, dt);
  flight.yaw += flight.turnRate * dt;

  // ---- 抬头 / 低头
  const maxPitchRate = 1.85;
  let wantRate = pitchIn * maxPitchRate;
  const need = needPullOut();
  let pull = need * smooth01((need - FLARE_RATE * 0.5) / (FLARE_RATE * 0.5));
  // 快拉平时收手，别把头抬过头
  pull = Math.min(pull, Math.max(-flight.pitch, 0) * 7 + 0.15);
  const flaring = pull > 0.01 && pull > wantRate;
  if (flaring) wantRate = pull;
  flight.pitchRate = damp(flight.pitchRate, wantRate, flaring || flight.flare > 0.1 ? 15 : 8.0, dt);
  flight.flare = damp(flight.flare, flaring ? 1 : 0, 8, dt);
  flight.pitch += flight.pitchRate * dt;

  // 松手时：高处自己回平，低处顺着地势，贴着草滑不用使劲
  if (Math.abs(pitchIn) < 0.06) {
    if (flight.holdAgl < 0) flight.holdAgl = Math.max(flight.agl, 2.3);
    const look = Math.max(flight.speed * 0.55, 8);
    const hl = Math.hypot(flight.fwd.x, flight.fwd.z) || 1;
    const sHere = surfaceAt(flight.pos.x, flight.pos.z);
    const sAhead = surfaceAt(
      flight.pos.x + (flight.fwd.x / hl) * look,
      flight.pos.z + (flight.fwd.z / hl) * look
    );
    const follow = clamp(1 - (flight.agl - 10) / 10, 0, 1);
    const slope = Math.atan2(sAhead - sHere, look);
    const corr = clamp((flight.holdAgl - flight.agl) * 0.06, -0.22, 0.22);
    flight.pitch = damp(flight.pitch, (slope + corr) * follow, 0.8 + 2.4 * follow, dt);
  } else {
    flight.holdAgl = -1;
  }

  // 软顶棚：主峰有两百多米，飞到云上头也不拦
  const ceil = clamp((flight.pos.y - 260) / 80, 0, 1);
  if (ceil > 0 && flight.pitch > 0) flight.pitch = damp(flight.pitch, 0, 3 * ceil, dt);
  flight.pitch = clamp(flight.pitch, -1.35, 1.1);

  // ---- 压弯
  flight.roll = damp(flight.roll, clamp(flight.turnRate / maxTurn, -1, 1) * 0.82, 6.4, dt);

  // ---- 速度
  const braking = keys.brake || input.brake;
  const wantBoost = !braking && (keys.boost || input.boost) && flight.gust > 0.02;
  if (wantBoost && !prevWantBoost && flight.gust > 0.12) {
    boostKick = 1;
    trail.hit(); // 借风起手 = 命中帧，刀光与这一帧同亮
  }
  prevWantBoost = wantBoost;
  boostKick = Math.max(0, boostKick - dt * 2.0);
  flight.boostKick = boostKick;
  flight.boosting = damp(flight.boosting, wantBoost ? 1 : 0, wantBoost ? 6.5 : 2.8, dt);
  let target = CRUISE + (BOOST - CRUISE) * flight.boosting;
  if (braking) target = SLOW;
  // 高度换速度：低头就快，抬头就慢
  const grav = -Math.sin(flight.pitch) * 18;
  const accelRate = braking ? 1.7 : flight.boosting > 0.3 ? 1.15 : 0.55;
  flight.speed += ((target - flight.speed) * accelRate + grav) * dt;
  flight.speed = clamp(flight.speed, VMIN, VMAX);
  if (wantBoost) {
    flight.gust = Math.max(0, flight.gust - dt * 0.125);
    lastDashAt = elapsed;
  }

  // ---- 往前
  const cp = Math.cos(flight.pitch);
  flight.fwd.set(Math.sin(flight.yaw) * cp, Math.sin(flight.pitch), Math.cos(flight.yaw) * cp);
  flight.prevVel.copy(flight.vel);
  flight.vel.copy(flight.fwd).multiplyScalar(flight.speed);
  flight.pos.addScaledVector(flight.vel, dt);
  // 撞角：贴着残剑/木桩/树石掠过去直接撞碎（有速度门槛，不会慢慢蹭）
  const ramHits = destruction.ram(flight.pos, flight.speed, dt, flight.fwd);
  if (ramHits.length) {
    flight.bump = Math.max(flight.bump, 0.18);
    boostKick = Math.max(boostKick, 0.18);
  }
  // 里程是实际飞过的水平路径，不是世界 Z 坐标；转弯和回头都正确累计。
  scroll += Math.hypot(flight.vel.x, flight.vel.z) * dt;

  // ---- 地面的软垫
  const hl = Math.hypot(flight.fwd.x, flight.fwd.z) || 1;
  const hx = flight.fwd.x / hl;
  const hz = flight.fwd.z / hl;
  const hs = hl * flight.speed;
  const la = 0.22;
  const ground = surfaceAt(flight.pos.x, flight.pos.z);
  const maxRise = hs * la * 1.3 + 0.9;
  let ahead = surfaceAt(flight.pos.x + hx * hs * la, flight.pos.z + hz * hs * la);
  if (ahead - ground > maxRise) ahead = ground;
  const hard = Math.max(ground, ahead - 0.4);

  // 从俯冲落到草面：先陷一下，再弹回来
  flight.sink = Math.max(flight.sink * Math.exp(-dt / 1.2), -flight.fwd.y * flight.speed);
  let h = flight.pos.y - hard;
  if (h > CLEAR + 3.4) flight.air = true;
  else if (flight.air && h < CLEAR + 1.0) {
    flight.air = false;
    const hit = clamp((flight.sink - 4.5) * 0.2, 0, 6);
    if (hit > 0.3) {
      flight.bobV -= hit;
      flight.bump = Math.max(flight.bump, hit * 0.06);
      trail.hit(); // 落地砸草也是一次命中
      if (Math.abs(pitchIn) < 0.06) flight.holdAgl = CLEAR + 0.3;
    }
    flight.sink = 0;
  }
  // 一根轻轻阻尼的弹簧
  const wb = 7.2;
  const zb = 0.19;
  flight.bobV += (-wb * wb * flight.bob - 2 * zb * wb * flight.bobV) * dt;
  const nb = flight.bob + flight.bobV * dt;
  flight.pos.y += nb - flight.bob;
  flight.bob = nb;
  h = flight.pos.y - hard;

  const ride = CLEAR + Math.min(flight.bob, 0);
  const cushion = 2.6;
  if (h < cushion) {
    const k = 1 - clamp((h - CLEAR) / (cushion - CLEAR), 0, 1);
    const slopeAhead = Math.atan2(ahead - ground, Math.max(hs * la, 0.55));
    if (flight.pitch < slopeAhead) flight.pitch = damp(flight.pitch, slopeAhead, 12 * k * k, dt);
    if (h < ride) {
      flight.pos.y = damp(flight.pos.y, hard + ride, 16, dt);
      if (flight.pos.y < hard + 0.55) flight.pos.y = hard + 0.55;
    }
  }
  flight.bump = Math.max(0, flight.bump - dt * 2.4);

  // ---- 记一笔：离地多高、贴得多近
  flight.agl = flight.pos.y - surfaceAt(flight.pos.x, flight.pos.z);
  flight.alt = clamp(1 - (flight.agl - CLEAR) / 10, 0, 1);
  flight.low = clamp(1 - (flight.agl - CLEAR) / 5.5, 0, 1);
  flight.accel.copy(flight.vel).sub(flight.prevVel).multiplyScalar(1 / Math.max(dt, 1e-4));

  // 贴着草掠过去，风就回一口气
  const near = clamp(1 - (flight.agl - 1.2) / 8, 0, 1);
  if (!wantBoost) flight.gust = Math.min(1, flight.gust + dt * (0.035 + 0.18 * near * near));

  // ---- 尾流场由主循环统一喂（wake.update），这里只管贴草时卷起花瓣
  if (flight.low > 0.45 && flight.speed > 10) {
    windAcc += dt * (10 + flight.low * 20);
    while (windAcc >= 1) {
      windAcc -= 1;
      const back = 2 + Math.random() * 4;
      pickups.addBurst(
        flight.pos.x - flight.fwd.x * back + (Math.random() - 0.5) * 3,
        surfaceAt(flight.pos.x, flight.pos.z) + 0.4 + Math.random() * 0.6,
        flight.pos.z - flight.fwd.z * back,
        [1.0, 0.84, 0.86],
        1,
        1.2
      );
    }
  }

  // ---- 捡东西
  pickups.update(dt, (it) => {
    if (it.type === 'petal') {
      petals += PETAL_VALUE;
      playChime(chimeN % 5, 0.07);
      chimeN++;
      pickups.addBurst(it.x, it.y, it.z, [1.0, 0.86, 0.82], 8, 2.2);
    } else if (it.type === 'chime') {
      petals += CHIME_VALUE;
      playChime(3 + (chimeN % 5), 0.16);
      chimeN += 2;
      pickups.addBurst(it.x, it.y, it.z, [1.0, 0.88, 0.55], 16, 3.2);
    } else if (it.type === 'windseed') {
      petals += CHIME_VALUE;
      flight.gust = Math.min(1, flight.gust + 0.55);
      playChime(6 + (chimeN % 4), 0.15);
      chimeN += 1;
      pickups.addBurst(it.x, it.y, it.z, [0.62, 1.0, 0.8], 18, 3.6);
    } else {
      petals += CHEST_VALUE;
      playChime(7, 0.2);
      playBell();
      pickups.addBurst(it.x, it.y, it.z, [1.0, 0.76, 0.42], 26, 4.4);
    }
  });

  // ---- 问山一趟：过门、收风印、成了就落风
  for (const ev of route.update(dt, flight.pos, prevPos, elapsed)) {
    if (ev.type === 'seal') {
      petals += CHIME_VALUE;
      sealStreak = elapsed - lastSealAt < 4.5 ? sealStreak + 1 : 1;
      lastSealAt = elapsed;
      setText(comboN, String(sealStreak));
      comboEl.classList.toggle('show', sealStreak >= 2);
      clearTimeout(comboTimer);
      comboTimer = setTimeout(() => comboEl.classList.remove('show'), 2600);
      playChime(8 + Math.min(6, sealStreak - 1), 0.16 + Math.min(0.12, sealStreak * 0.015));
      chimeN++;
      pickups.addBurst(ev.x, ev.y, ev.z, [1.0, 0.9, 0.6], 18, 3.4);
    } else if (ev.type === 'gate') {
      playBell();
      timeBonus += gateBonus;
      boostKick = Math.max(boostKick, 0.55); // 借现有的 FOV/抖动通道，穿门有一记轻推
      say(`过 · ${ev.name} +${gateBonus} 息`);
      pickups.addBurst(ev.x, ev.y, ev.z, [1.0, 0.86, 0.55], 26, 4.2);
    } else if (ev.type === 'complete') {
      playBell();
      say(`问山已成 · ${ev.rank.name}`);
      finish();
    }
  }
  if (sealStreak && elapsed - lastSealAt > 4.5) {
    sealStreak = 0;
    comboEl.classList.remove('show');
  }

  // ---- 风物认不认这一趟的飞法
  for (const egg of EGGS) {
    const it = props.items[egg.id];
    if (!it) continue;
    const dx = flight.pos.x - it.x;
    const dz = flight.pos.z - it.z;
    const dy = flight.pos.y - it.focusY;
    const horiz = Math.hypot(dx, dz);
    const d3 = Math.hypot(dx, dy, dz);
    const met = eggMet(egg);
    props.setReady(egg.id, !seenEggs.has(egg.id) && horiz < 170 && met);
    if (seenEggs.has(egg.id)) {
      props.setSeen(egg.id, true);
      continue;
    }
    if (horiz < 24 && d3 < 26) {
      if (met) showEgg(egg);
      else if (d3 < 13 && !eggHinted.has(egg.id)) missEgg(egg);
    }
  }

  // ---- 十二洞天：只认路，不认飞法，飞到跟前就亮
  for (const r of REALMS) {
    if (foundRealms.has(r.id)) continue;
    const dx = flight.pos.x - r.x;
    const dz = flight.pos.z - r.z;
    const dy = flight.pos.y - surfaceAt(r.x, r.z) - 2;
    const d3 = Math.hypot(dx, dy, dz);
    if (d3 < 17) showRealm(r);
    else if (d3 < 70 && !realmHinted.has(r.id)) missRealm(r);
  }

  if (!calm && elapsed >= activeTime + timeBonus) finish();

  windTimer += dt;
  if (windTimer > 0.5) {
    windTimer = 0;
    updateWind(flight.speed, flight.agl);
  }
}

function eggMet(egg) {
  switch (egg.cond) {
    case 'low':
      return flight.low > 0.55;
    case 'verylow':
      return flight.agl < 2.15;
    case 'dash':
      return flight.boosting > 0.4;
    case 'calm':
      return elapsed - lastDashAt >= 6;
    case 'high':
      return flight.agl > 9.5;
    default:
      return true;
  }
}

function showEgg(egg) {
  if (seenEggs.has(egg.id)) return;
  seenEggs.add(egg.id);
  eggsFound.push(egg.id);
  props.setSeen(egg.id, true);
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

function missEgg(egg) {
  eggHinted.add(egg.id);
  if (!egg.miss) return;
  whisperEl.textContent = egg.miss;
  whisperEl.classList.add('show');
  clearTimeout(whisperTimer);
  whisperTimer = setTimeout(() => whisperEl.classList.remove('show'), 3200);
}

/** 洞天立于眼前。首次遇见多给一把花瓣，落风自然折进挂账。 */
function showRealm(r) {
  if (foundRealms.has(r.id)) return;
  foundRealms.add(r.id);
  realms.setSeen(r.id);
  const save = readSave();
  const first = !save.realms.includes(r.id);
  if (first) {
    petals += 120;
    save.realms = [...save.realms, r.id];
    writeSave(save);
    playBell();
  } else {
    playChime(5, 0.14);
  }
  eggTag.textContent = first ? '洞天' : '又见';
  eggTitle.textContent = r.title;
  eggLine.textContent = r.line;
  eggCard.classList.add('show');
  clearTimeout(eggTimer);
  eggTimer = setTimeout(() => eggCard.classList.remove('show'), 4600);
}

function missRealm(r) {
  realmHinted.add(r.id);
  whisperEl.textContent = r.hint;
  whisperEl.classList.add('show');
  clearTimeout(whisperTimer);
  whisperTimer = setTimeout(() => whisperEl.classList.remove('show'), 3200);
}

/** 罗盘：替你记着最近一处还没去过的地方。 */
function updateCompass() {
  if (mode !== 'fly' || journalOpen) {
    compassEl.classList.remove('show');
    return;
  }
  let best = null;
  let bestD = Infinity;
  let bestLabel = '';
  // 试炼时罗盘在风门与最近风印之间切，不再被见闻分散；
  // 只有风印明显更近且在前方时才改指风印，免得把人从门上带偏。
  const target = route.getTarget();
  if (target) {
    const gateD = Math.hypot(flight.pos.x - target.x, flight.pos.z - target.z);
    let seal = null;
    let sealD = Infinity;
    for (const s of route.seals) {
      if (s.got) continue;
      const d = Math.hypot(flight.pos.x - s.group.position.x, flight.pos.z - s.group.position.z);
      if (d < sealD) {
        sealD = d;
        seal = s;
      }
    }
    if (seal && sealD < gateD * 0.7 && sealD < 220) {
      best = { x: seal.group.position.x, z: seal.group.position.z };
      bestD = sealD;
      bestLabel = '铃 ';
    } else {
      best = target;
      bestD = gateD;
      bestLabel = '门 ';
    }
  }
  if (!target) for (const e of EGGS) {
    if (seenEggs.has(e.id)) continue;
    const it = props.items[e.id];
    if (!it) continue;
    const d = Math.hypot(flight.pos.x - it.x, flight.pos.z - it.z);
    if (d < bestD) {
      bestD = d;
      best = { x: it.x, z: it.z };
    }
  }
  if (!target) for (const r of REALMS) {
    if (foundRealms.has(r.id)) continue;
    const d = Math.hypot(flight.pos.x - r.x, flight.pos.z - r.z);
    if (d < bestD) {
      bestD = d;
      best = { x: r.x, z: r.z };
    }
  }
  if (!best) {
    compassEl.classList.remove('show');
    return;
  }
  compassEl.classList.add('show');
  const rel = Math.atan2(best.x - flight.pos.x, best.z - flight.pos.z) - flight.yaw;
  needleEl.style.transform = `rotate(${((rel * 180) / Math.PI).toFixed(1)}deg)`;
  const distText = bestD >= 1000 ? `${(bestD / 1000).toFixed(1)} 千步` : `${Math.round(bestD)} 步`;
  distEl.textContent = bestLabel + distText;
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

  // 洞天：见过的记下碑文，没见过的留一句谜
  const rFound = new Set([...(save.realms || []), ...foundRealms]);
  journalRsum.textContent = `${rFound.size} / ${REALMS.length}`;
  journalRealms.innerHTML = REALMS.map((r) => {
    const on = rFound.has(r.id);
    return (
      `<article class="j-entry${on ? ' found' : ''}">` +
      `<div class="j-mark">${on ? '至' : '遥'}</div>` +
      `<div class="j-body"><h3>${on ? r.title : '还没走到'}</h3>` +
      `<p>${on ? r.line : r.hint}</p></div>` +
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
    document.exitPointerLock?.();
  } else {
    journalEl.classList.remove('show');
    setTimeout(() => {
      if (!journalOpen) journalEl.classList.add('hidden');
    }, 260);
  }
}

/* ------------------------------- HUD ------------------------------- */

function setText(el, v) {
  if (el && el.textContent !== v) el.textContent = v;
}

function updateHud() {
  if (mode !== 'fly' && mode !== 'pause') return;
  setText(mileEl, String(Math.max(0, Math.floor(scroll / MILE3))));
  setText(speedEl, String(Math.max(0, Math.round(flight.speed))));
  setText(altEl, String(Math.max(0, Math.round(flight.agl))));
  setText(petalEl, String(petals));
  setText(eggCountEl, String(foundEver));
  if (calm) {
    setText(timeK, '风');
    setText(timeEl, '闲');
    setText(timeUnit, '');
  } else {
    setText(timeK, '余息');
    setText(timeEl, String(Math.max(0, Math.ceil(activeTime + timeBonus - elapsed))));
    setText(timeUnit, '息');
  }
  const p = clamp(flight.gust, 0, 1);
  dashFill.style.transform = `scaleX(${p.toFixed(3)})`;
  dashBox.classList.toggle('ready', p > 0.3);
  const target = route.getTarget();
  const prog = route.getProgress(elapsed);
  if (!calm && target) {
    goalBar.classList.add('show');
    const rel = Math.atan2(target.x - flight.pos.x, target.z - flight.pos.z) - flight.yaw;
    const a = (((rel * 180) / Math.PI) % 360 + 360) % 360;
    const arrow = ['↑', '↗', '→', '↘', '↓', '↙', '←', '↖'][Math.round(a / 45) % 8];
    setText(goalName, `${arrow} 穿过${target.name}`);
    const d = Math.hypot(flight.pos.x - target.x, flight.pos.z - target.z);
    setText(goalDist, d >= 1000 ? `${(d / 1000).toFixed(1)} 千步` : `${Math.round(d)} 步`);
    setText(goalProgress, `风门 ${prog.gates}/${prog.gateTotal} · 风印 ${prog.seals}/${prog.sealTotal}`);
  } else if (!calm && route.complete) {
    setText(goalName, '问山已成');
    setText(goalDist, prog.rank ? prog.rank.name : '成');
    setText(goalProgress, `风门 ${prog.gates}/${prog.gateTotal} · 风印 ${prog.seals}/${prog.sealTotal}`);
  } else {
    goalBar.classList.remove('show');
  }
  drawMinimap();
}

/* 左下小地图：北朝上，玩家在中央，显示附近地标、洞天与拾取。 */
const MM_R = 260;
const MM_SC = 64 / MM_R;
function drawMinimap() {
  const W = 128;
  const H = 128;
  const cx = 64;
  const cy = 64;
  const px = flight.pos.x;
  const pz = flight.pos.z;
  mmCtx.clearRect(0, 0, W, H);
  mmCtx.fillStyle = 'rgba(8,12,18,0.35)';
  mmCtx.fillRect(0, 0, W, H);
  mmCtx.save();
  mmCtx.translate(cx, cy);
  const toMap = (x, z) => [(x - px) * MM_SC, (pz - z) * MM_SC];

  // 岛界
  mmCtx.strokeStyle = 'rgba(232,201,138,0.22)';
  mmCtx.lineWidth = 1;
  mmCtx.beginPath();
  mmCtx.arc(-px * MM_SC, pz * MM_SC, ISLAND_R * MM_SC, 0, Math.PI * 2);
  mmCtx.stroke();

  // 地标
  for (const place of PLACES) {
    const [mx, my] = toMap(place.x, place.z);
    if (Math.hypot(mx, my) > 70) continue;
    mmCtx.fillStyle = 'rgba(232,201,138,0.85)';
    mmCtx.fillRect(mx - 2, my - 2, 4, 4);
  }
  // 三锚点巨构：小地图上用不同图标认出来（云阶/万剑/三界门）
  for (const a of ANCHORS) {
    const [mx, my] = toMap(a.x, a.z);
    if (Math.hypot(mx, my) > 72) continue;
    mmCtx.save();
    mmCtx.translate(mx, my);
    mmCtx.strokeStyle = a.color;
    mmCtx.fillStyle = a.color;
    mmCtx.lineWidth = 1.4;
    if (a.icon === 'stair') {
      for (let k = 0; k < 3; k++) {
        mmCtx.beginPath();
        mmCtx.moveTo(-4 + k * 1.6, 3 - k * 2.4);
        mmCtx.lineTo(4 + k * 1.6, 3 - k * 2.4);
        mmCtx.stroke();
      }
    } else if (a.icon === 'sword') {
      mmCtx.beginPath();
      mmCtx.moveTo(0, -5);
      mmCtx.lineTo(0, 5);
      mmCtx.moveTo(-2.4, -1.6);
      mmCtx.lineTo(2.4, -1.6);
      mmCtx.stroke();
    } else {
      for (let k = -1; k <= 1; k++) {
        mmCtx.strokeRect(k * 2.6 - 1, -3.4, 2, 6.8);
      }
    }
    mmCtx.restore();
  }
  // 洞天
  for (const r of REALMS) {
    const [mx, my] = toMap(r.x, r.z);
    if (Math.hypot(mx, my) > 70) continue;
    mmCtx.beginPath();
    mmCtx.arc(mx, my, 2.4, 0, Math.PI * 2);
    if (foundRealms.has(r.id)) {
      mmCtx.fillStyle = 'rgba(232,201,138,0.9)';
      mmCtx.fill();
    } else {
      mmCtx.strokeStyle = 'rgba(175,240,208,0.8)';
      mmCtx.lineWidth = 1;
      mmCtx.stroke();
    }
  }
  // 拾取
  for (const it of pickups.items) {
    const [mx, my] = toMap(it.x, it.z);
    if (Math.hypot(mx, my) > 70) continue;
    if (it.type === 'petal') mmCtx.fillStyle = 'rgba(255,180,210,0.7)';
    else if (it.type === 'windseed') mmCtx.fillStyle = 'rgba(120,235,170,0.9)';
    else if (it.type === 'chime') mmCtx.fillStyle = 'rgba(255,210,120,0.9)';
    else mmCtx.fillStyle = 'rgba(255,170,90,0.95)';
    mmCtx.fillRect(mx - 1, my - 1, 2, 2);
  }
  // 玩家箭头
  mmCtx.rotate(flight.yaw);
  mmCtx.fillStyle = 'rgba(255,255,255,0.95)';
  mmCtx.beginPath();
  mmCtx.moveTo(0, -7);
  mmCtx.lineTo(4, 5);
  mmCtx.lineTo(0, 2);
  mmCtx.lineTo(-4, 5);
  mmCtx.closePath();
  mmCtx.fill();
  mmCtx.restore();
  mmCtx.fillStyle = 'rgba(232,201,138,0.7)';
  mmCtx.font = '10px sans-serif';
  mmCtx.textAlign = 'center';
  mmCtx.fillText('北', 64, 12);
}

function updateMute() {
  muteEl.textContent = isMuted() ? '风 · 静' : '风 · 鸣';
  muteEl.classList.toggle('off', isMuted());
  muteEl.title = isLowQualityAudio()
    ? '低画质默认静音，点一下可开；?audio=1 可直接有声'
    : '声音开关（M）';
}

function toggleHelp(on) {
  const show = on === undefined ? !helpEl.classList.contains('show') : !!on;
  helpEl.classList.toggle('show', show);
  if (show && mode === 'fly' && !journalOpen) {
    helpPaused = true;
    setPause(true);
  } else if (!show && helpPaused) {
    helpPaused = false;
    if (mode === 'pause') setPause(false);
  }
}
document.getElementById('btn-help').addEventListener('click', (e) => {
  e.stopPropagation();
  toggleHelp();
});
document.getElementById('btn-help-close').addEventListener('click', () => toggleHelp(false));
document.getElementById('hud-mute').addEventListener('click', (e) => {
  e.stopPropagation();
  setMuted(!isMuted());
  updateMute();
});

/* ------------------------------- 主循环 ------------------------------- */

let last = performance.now();
let worldTime = 0;
let lastHum = -1;
let debugFreeze = false;
let lastIdleRender = 0;
let goodFpsWindows = 0;
let fpsWarmup = 4;
const dprMax = dprCap;

function loop(now) {
  if (debugFreeze) {
    last = now;
    requestAnimationFrame(loop);
    return;
  }
  let rawDt = (now - last) / 1000;
  last = now;
  if (!Number.isFinite(rawDt) || rawDt < 0) rawDt = 0;
  const dt = Math.min(rawDt, 0.05);
  const frozen = mode === 'pause' || journalOpen || document.hidden;

  // 首页/结算留环境垫音，飞行让位给风；暂停保留一点底噪
  if (mode !== audioMode) {
    audioMode = mode;
    setAmbient(mode === 'start' ? 1 : mode === 'end' || mode === 'cg' ? 0.55 : mode === 'pause' ? 0.3 : 0);
  }

  if (frozen) {
    // 暂停/见闻/后台只保一帧静止画面，不继续推进模拟和全速渲染。
    if (now - lastIdleRender > 160) {
      stage.render(0);
      lastIdleRender = now;
    }
    requestAnimationFrame(loop);
    return;
  }

  worldTime += dt;
  if (mode === 'fly') updateFly(dt, rawDt);
  else if (mode === 'start') updateDemo(dt);
  else if (mode === 'end') updateEnd(dt);
  else if (mode === 'cg') updateCG(dt);

  land.update(flight.pos.x, flight.pos.z, worldTime);
  updateTreeUniforms(worldTime, stage.sunDir);
  land.setFog(stage.scene.fog.color);
  water.setFog(stage.scene.fog.color);
  water.setSun(stage.sunColor);
  water.update(dt, flight.pos.x, flight.pos.z);
  splash.update(dt, worldTime, flight, flight.pos.x, flight.pos.z);
  props.update(worldTime, flight.pos.x, flight.pos.z);
  places.update(flight.pos.x, flight.pos.z);
  realms.update(worldTime, flight.pos.x, flight.pos.z);
  fishing.update(dt, worldTime, flight.pos.x, flight.pos.z);
  flowerValley.update(dt, worldTime, flight.pos.x, flight.pos.z);
  westCliff.update(dt, worldTime, flight.pos.x, flight.pos.z);
  southBeach.update(dt, worldTime, flight.pos.x, flight.pos.z);
  eastReef.update(dt, worldTime, flight.pos.x, flight.pos.z);
  riverMid.update(dt, worldTime, flight.pos.x, flight.pos.z);
  peak.update(dt, worldTime, flight.pos.x, flight.pos.z);
  chessGrove.update(dt, flight.pos.x, flight.pos.z);
  hermit.update(dt, flight.pos.x, flight.pos.z);
  const anchorEvents = anchors.update(dt, flight.pos.x, flight.pos.z, flight.pos.y, worldTime);
  handleAnchorEvents(anchorEvents);
  if (Math.abs(anchors.hum - lastHum) > 0.015) {
    lastHum = anchors.hum;
    setHum(anchors.hum);
  }
  destruction.update(dt, flight.pos.x, flight.pos.z);
  updateCannon(dt);
  skills.update(dt, flight, worldTime);
  updateFeedbackTimers(dt);
  // 资产异步完成的兜底：load 完但初始化没跑（页面被重置）时补建
  if (!heroAssets && assetLib.loaded) ensureZones();
  if (heroAssets) heroAssets.update(flight.pos.x, flight.pos.z, land);
  if (heroZone) heroZone.update(dt, flight.pos.x, flight.pos.z);
  if (gateZone) gateZone.update(dt, flight.pos.x, flight.pos.z);
  if (swordZone) swordZone.update(dt, flight.pos.x, flight.pos.z);
  if (tribZone) tribZone.update(dt, flight.pos.x, flight.pos.z);
  updateCompass();
  hero.update(dt, flight, worldTime, stage.camera);
  hero.setShadow(0, surfaceAt(flight.pos.x, flight.pos.z), flight.agl);
  trail.update(dt, worldTime, flight, flight.pos.x, flight.pos.z);
  const dk = clamp((Math.min(1, elapsed / 90) - 0.52) / 0.48, 0, 1);
  trail.setDusk(dk * dk * (3 - 2 * dk));
  if (mode === 'start') updateTitleCamera(dt);
  else if (mode === 'cg') {
    /* 落地 CG 自己摆镜头 */
  } else updateCamera(dt);

  // 云海外的风：飞得太远，把你温柔地送回来（直接推位置——vel 每帧会被航向重置）
  const dHome = Math.hypot(flight.pos.x, flight.pos.z);
  if (dHome > ISLAND_R - 80) {
    const k = Math.min(1, (dHome - (ISLAND_R - 80)) / 140) * 9;
    flight.pos.x -= (flight.pos.x / dHome) * k * dt;
    flight.pos.z -= (flight.pos.z / dHome) * k * dt;
  }

  stage.update(dt, flight.pos.z, mode === 'fly' ? flight.speed : 8, {
    x: flight.pos.x,
    z: flight.pos.z,
  }, flight, Math.min(1, elapsed / 90));
  applyAnchorAtmosphere();

  const gk = clamp(1 - (flight.agl - CLEAR) / 8, 0, 1);
  wake.setPlayer(
    flight.pos.x,
    flight.pos.z,
    gk * (0.4 + 0.5 * clamp(flight.speed / BOOST, 0, 1) + flight.boosting * 0.3),
    clamp(1 - (flight.agl - CLEAR) / 4.2, 0, 1) * (0.3 + 0.7 * flight.low),
    1.3 + flight.speed * 0.022
  );
  wake.update(dt);
  if (mode === 'fly') updateHud();
  stage.render(dt);
  if (!window.__petalFirstFrameAt) window.__petalFirstFrameAt = Math.round(performance.now());

  fpsAcc += rawDt;
  fpsN += 1;
  if (fpsAcc > 2.4) {
    const fps = fpsN / fpsAcc;
    fpsShown = Math.round(fps);
    if (fps < 40 && dprCap > 1.0 && fpsWarmup <= 0) {
      dprCap = Math.max(1.0, dprCap - 0.2);
      goodFpsWindows = 0;
      applySize();
    } else if (fps < 38 && fpsWarmup <= 0 && stage.aoPass.enabled) {
      // 先退屏幕空间 AO，深度附件仍留给云海软边
      stage.setAO(false);
    } else if (fps < 38 && fpsWarmup <= 0 && stage.shafts.enabled) {
      // 分辨率降到底还卡：再退桌面高画质光束，最后才关阴影
      stage.setShafts(false);
    } else if (fps < 32 && fpsWarmup <= 0 && stage.renderer.shadowMap.enabled) {
      // 分辨率降到底还卡：关掉阴影映射，保住飞行手感
      stage.renderer.shadowMap.enabled = false;
      stage.moonLight.castShadow = false;
    } else if (fps > 55 && dprCap < dprMax && ++goodFpsWindows >= 2) {
      dprCap = Math.min(dprMax, dprCap + 0.15);
      goodFpsWindows = 0;
      applySize();
    }
    if (fpsWarmup > 0) fpsWarmup -= fpsAcc;
    fpsAcc = 0;
    fpsN = 0;
  }

  requestAnimationFrame(loop);
}

document.addEventListener('visibilitychange', () => {
  last = performance.now();
  if (document.hidden) clearTouchInputs();
});

/* ------------------------------- 启动 ------------------------------- */

applySize();
updateMute();
setAmbient(1); // 首页垫音的目标值先记下，首次手势起 AudioContext 后淡入

flight.pos.set(SPAWN.x, surfaceAt(SPAWN.x, SPAWN.z) + 7, SPAWN.z);
flight.agl = 7;
updateCamera(1 / 60, true);

const bootSave = readSave();
foundEver = bootSave.eggs.length;
startEggs.textContent = `${foundEver}/${EGGS.length}`;
const bootTrial = bootSave.trial;
const swiftUnlocked = (bootTrial?.clears || 0) > 0;
const swiftBtn = document.getElementById('btn-swift');
swiftBtn.classList.toggle('locked', !swiftUnlocked);
setText(document.getElementById('swift-lock'), swiftUnlocked ? '已解锁' : '通关后解锁');
if (bootTrial?.bestTime > 0) {
  startBest.textContent =
    `问山最佳 ${bootTrial.bestTime.toFixed(1)} 息 · ${bootTrial.bestRank || '成'} · ` +
    `风印 ${bootTrial.bestSeals}/9 · 通关 ${bootTrial.clears} 次`;
} else if (bootSave.best > 0) {
  startBest.textContent =
    `最好的一趟：${bootSave.best} 里 · 花瓣 ${bootSave.bestPetals} · 遇见过 ${foundEver}/${EGGS.length}`;
} else {
  startBest.textContent = '第一次来。风不认人，也不赶人。';
}

hero.ready.then(() => {
  if (bootEl) bootEl.classList.add('hide');
  window.__petalReadyAt = Math.round(performance.now());
  window.__petalReady = true;
});

requestAnimationFrame(loop);

/* 调试口子：?debug=1 才挂出来 */
const qs = new URLSearchParams(location.search);
autoMode = qs.has('auto');
if (qs.has('debug') || qs.has('auto')) {
  window.__petal = {
    start: (calmRun = false) => startRun(calmRun),
    finish,
    pause: (on) => setPause(!!on),
    journal: (on) => toggleJournal(on !== undefined ? !!on : undefined),
    egg: (id) => {
      const e = EGGS.find((x) => x.id === id);
      if (e && !seenEggs.has(e.id)) showEgg(e);
    },
    realm: (id) => {
      const r = REALMS.find((x) => x.id === id);
      if (r && !foundRealms.has(r.id)) showRealm(r);
    },
    fly: (sec) => {
      const step = 1 / 60;
      for (let i = 0; i < sec * 60 && mode === 'fly'; i++) {
        updateFly(step);
        updateCamera(step);
      }
    },
    steer: (o, sec) => {
      keys.up = !!o.up;
      keys.down = !!o.down;
      keys.left = !!o.left;
      keys.right = !!o.right;
      keys.boost = !!o.boost;
      keys.brake = !!o.brake;
      const step = 1 / 60;
      for (let i = 0; i < sec * 60 && mode === 'fly'; i++) {
        updateFly(step);
        updateCamera(step);
      }
      keys.up = keys.down = keys.left = keys.right = keys.boost = keys.brake = false;
    },
    warp: (li) => {
      const d = Math.max(0, li) * MILE3;
      const f = flight;
      const hl = Math.hypot(f.fwd.x, f.fwd.z) || 1;
      f.pos.x += (f.fwd.x / hl) * d;
      f.pos.z += (f.fwd.z / hl) * d;
      scroll += d;
    },
    setCam: (i, snap = true, dt = 1 / 60) => {
      camMode = clamp(Number(i) || 0, 0, CAM_MODES.length - 1);
      updateCamera(dt, snap);
    },
    surface: (x, z) => surfaceAt(x, z),
    state: () => ({
      mode,
      calm,
      journalOpen,
      scroll,
      petals,
      eggsFound,
      elapsed,
      timeBonus,
      timeLeft: Math.max(0, Math.ceil(activeTime + timeBonus - elapsed)),
      routeMode,
      activeTime,
      gateBonus,
      mile: Math.floor(scroll / MILE3),
      agl: flight.agl,
      alt: flight.alt,
      speed: flight.speed,
      boosting: flight.boosting,
      gust: flight.gust,
      yaw: flight.yaw,
      pitch: flight.pitch,
      roll: flight.roll,
      hud: hud.className,
      heroReady: !!hero.model,
      realms: foundRealms.size,
      route: route.getProgress(elapsed),
      goal: route.getTarget(),
      camMode,
      camName: CAM_MODES[camMode].name,
      dpr: stage.dpr,
      shafts: stage.shafts.enabled,
      ao: stage.aoPass.enabled,
      lut: stage.lutPass.enabled,
      drawCalls: stage.renderer.info.render.calls,
      triangles: stage.renderer.info.render.triangles,
      fps: fpsAcc > 0.3 ? Math.round(fpsN / fpsAcc) : fpsShown,
      anchors: {
        hum: +anchors.hum.toFixed(2),
        atmoStrength: +anchors.atmoStrength.toFixed(2),
        gateTint: anchors.gates.tintIdx,
      },
      destruction: { ...destruction.stats },
      cannonCd: +cannon.cd.toFixed(2),
      skills: skills.state(),
      cg: { active: cg.active, t: +cg.t.toFixed(2), dur: cg.dur },
    }),
    fireCannon,
    skill: (id) => skills.trigger(id, flight),
    playCG: () => playLandingCG(),
    skipCG: () => finishLandingCG(true),
    freeze: (on = true) => { debugFreeze = !!on; last = performance.now(); },
    /** 无 rAF 环境（无头验收/自动化）按固定步长推进模拟；render=true 时补一帧渲染。 */
    tick: (sec = 1 / 60, render = false) => {
      const step = 1 / 60;
      const n = Math.max(1, Math.round(sec / step));
      for (let i = 0; i < n; i++) {
        worldTime += step;
        if (mode === 'fly') updateFly(step, step);
        else if (mode === 'start') updateDemo(step);
        else if (mode === 'end') updateEnd(step);
        else if (mode === 'cg') updateCG(step);
        const evs = anchors.update(step, flight.pos.x, flight.pos.z, flight.pos.y, worldTime);
        handleAnchorEvents(evs);
        destruction.update(step, flight.pos.x, flight.pos.z);
        updateCannon(step);
        skills.update(step, flight, worldTime);
        updateFeedbackTimers(step);
        if (mode !== 'cg') updateCamera(step);
      }
      if (mode !== 'start') {
        const px = flight.pos.x;
        const pz = flight.pos.z;
        land.update(px, pz, worldTime);
        updateTreeUniforms(worldTime, stage.sunDir);
        water.update(step, px, pz);
        props.update(worldTime, px, pz);
        places.update(px, pz);
        realms.update(worldTime, px, pz);
        flowerValley.update(step, worldTime, px, pz);
        westCliff.update(step, worldTime, px, pz);
        southBeach.update(step, worldTime, px, pz);
        eastReef.update(step, worldTime, px, pz);
        riverMid.update(step, worldTime, px, pz);
        peak.update(step, worldTime, px, pz);
        chessGrove.update(px, pz);
        hermit.update(step, px, pz);
        if (heroAssets) heroAssets.update(px, pz, land);
        if (heroZone) heroZone.update(step, px, pz);
        if (gateZone) gateZone.update(step, px, pz);
        if (swordZone) swordZone.update(step, px, pz);
        if (tribZone) tribZone.update(step, px, pz);
        hero.update(step, flight, worldTime, stage.camera);
        trail.update(step, worldTime, flight, px, pz);
        stage.update(step, pz, flight.speed, { x: px, z: pz }, flight, Math.min(1, elapsed / 90));
        applyAnchorAtmosphere();
        updateHud();
      }
      if (render) stage.render(0);
      return mode;
    },
    teleport: (x, z, alt = 8, yaw) => {
      flight.pos.set(x, surfaceAt(x, z) + alt, z);
      if (Number.isFinite(yaw)) {
        flight.yaw = yaw;
        flight.fwd.set(Math.sin(yaw), 0, Math.cos(yaw));
        flight.vel.set(Math.sin(yaw), 0, Math.cos(yaw)).multiplyScalar(CRUISE);
      }
      flight.agl = alt;
      anchors.lastPx = x;
      anchors.lastPz = z;
      updateCamera(1 / 60, true);
      stage.render(0);
    },
    get anchors() { return anchors; },
    get destruction() { return destruction; },
    get skills() { return skills; },
    setMuted: (v) => {
      setMuted(v);
      updateMute();
    },
    audio: () => audioInfo(),
    get heroAssets() { return heroAssets; },
    get heroZone() { return heroZone; },
    get gateZone() { return gateZone; },
    get swordZone() { return swordZone; },
    get tribZone() { return tribZone; },
    get flowerValley() { return flowerValley; },
    get westCliff() { return westCliff; },
    get eastReef() { return eastReef; },
    get riverMid() { return riverMid; },
    get peak() { return peak; },
    get chessGrove() { return chessGrove; },
    get hermit() { return hermit; },
    assetLib,
    debug: { hero, stage, land, props, flight, cam, wake, trail, realms, route, fishing, flowerValley, westCliff, southBeach, eastReef, riverMid, peak, chessGrove, hermit, anchors, destruction, skills, updateTreeUniforms },
  };

  if (autoMode) {
    hero.ready.then(() => {
      scrStart.classList.add('hidden');
      startRun(false);
      const warp = Number(qs.get('warp') || 0);
      if (warp) window.__petal.warp(warp);
      // ?pos=x,z[,离地高]&yaw=弧度：调试瞬移
      const posQ = qs.get('pos');
      if (posQ) {
        const [qx2, qz2, qa2] = posQ.split(',').map(Number);
        const ya = Number(qs.get('yaw') || 0);
        flight.pos.set(qx2, surfaceAt(qx2, qz2) + (Number.isFinite(qa2) ? qa2 : 8), qz2);
        flight.yaw = ya;
        flight.fwd.set(Math.sin(ya), 0, Math.cos(ya));
        flight.vel.set(Math.sin(ya), 0, Math.cos(ya)).multiplyScalar(CRUISE);
        flight.agl = Number.isFinite(qa2) ? qa2 : 8;
      }
      const fly = Number(qs.get('fly') || 0);
      for (let i = 0; i < fly * 60; i++) updateFly(1 / 60);
      const egg = qs.get('egg');
      if (egg) window.__petal.egg(egg);
      updateHud();
    });
  }
}
