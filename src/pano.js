/**
 * 山门全景页
 *  - 入场：两段 AI 视频连播（intro-a 远景 → intro-b 石阶），配旁白
 *  - 之后：4096×2048 全景球，鼠标/手指拖动环视
 *  - 光点：投影到屏幕的 DOM 热点，点「叩门」进入宗门舆图
 */
import * as THREE from 'three';
import { ensureSerifFont } from './fonts.js';
ensureSerifFont();
import { ELEMENTS, TRAITS, effects, rollSpirit } from './spirit.js';
import { ensure as lifeEnsure, addItem, takeItem, spend as lifeSpend, log as lifeLog, daoOf as lifeDaoOf, rankOf as lifeRankOf, realmIndex as lifeRealmIndex, takeSpent as lifeTakeSpent, writeRelic as lifeWriteRelic, mindDo as lifeMindDo, mindReady as lifeMindReady, mindWho as lifeMindWho, mindLeft as lifeMindLeft, mindDef as lifeMindDef, partyOf as lifePartyOf, personDefOf as lifePersonDefOf, partyMood as lifePartyMood, partyReady as lifePartyReady, partyMissing as lifePartyMissing, partyNames as lifePartyNames } from './life.js';
import { NPC_POOL, pickNpc } from './npc_pool.js';
import * as vitals from './vitals.js';
import * as battle from './battle.js';
import { learnPath, hasPath, PATH_NAMES } from './craft.js';
import * as sfx from './sfx.js';
import * as observe from './observe.js';
import * as arts from './arts.js';
import * as arena from './arena.js';
import * as bgm from './bgm.js';
import * as codex from './codex.js';
import { sfx as sharedSfx } from './audio.js';

const qs = new URLSearchParams(location.search);
import { SAVE_KEY, SETTINGS_KEY, SLOTS_KEY, SAVE_VERSION, migrateSave, flushSaveFromDisk } from './save-keys.js';
import { AUDIO_DEFAULTS, audioLevels, saveAudioSettings, readAudioPrefs, saveAudioPrefs, subscribeAudioSettings } from './audio-bus.js';
/* K-28：全景页也吃同一份字号 / 高对比度 / 减少动效设置。 */
import {
  readSettings as readSharedSettings, applyAccessibility, applyTextScale,
  applyContrast, applyReduceMotion, TEXT_SCALES, textScaleName, normalizeTextScale,
} from './settings.js';
let saved = migrateSave(JSON.parse(localStorage.getItem(SAVE_KEY) || '{}')) || {};
// 别的标签页改了命簿，这一页的副本也要跟着换，不能拿旧副本回写。
window.addEventListener('storage', (ev) => {
  if (ev.key !== SAVE_KEY) return;
  try { saved = migrateSave(JSON.parse(ev.newValue || '{}')) || {}; } catch { saved = {}; }
});
let settings = {};
try { settings = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}'); } catch { /* 设置坏了就当默认 */ }

/* K-28：先把本机设置落到 <html>，再建全景；字号 / 高对比度 / 减少动效
   在这里也要生效，否则从主体退回山门会突然变小、变灰、又开始飘。 */
installA11yStyle();
applyAccessibility(readSharedSettings());

function installA11yStyle() {
  if (document.getElementById('k28-a11y-style')) return;
  const st = document.createElement('style');
  st.id = 'k28-a11y-style';
  st.textContent = `
    /* 字号三档：全景页面板与命簿正文跟着 --fs-k 缩放 */
    #panel-root .panel h2 { font-size: calc(23px * var(--fs-k, 1)) !important; }
    #panel-root .panel .lede,
    #panel-root .panel .bk-name,
    #panel-root .panel .bk-note { font-size: calc(13px * var(--fs-k, 1)) !important; }
    #panel-root .panel .bk-sub { font-size: calc(11px * var(--fs-k, 1)) !important; }
    #panel-root .panel .btn { font-size: calc(11.5px * var(--fs-k, 1)) !important; }
    #panel-root .panel textarea { font-size: calc(12px * var(--fs-k, 1)) !important; }

    /* 高对比度：正文纯白、面板纯黑、描边加亮；布局不动 */
    html[data-contrast="high"] body { background: #000 !important; }
    html[data-contrast="high"] #panel-root .panel {
      background: #000 !important; border-color: #ffe7a6 !important;
    }
    html[data-contrast="high"] #panel-root .panel h2,
    html[data-contrast="high"] #panel-root .panel .lede,
    html[data-contrast="high"] #panel-root .panel .bk-name,
    html[data-contrast="high"] #panel-root .panel .bk-note,
    html[data-contrast="high"] #panel-root .panel .bk-sec,
    html[data-contrast="high"] .brand-cn,
    html[data-contrast="high"] .brand-en,
    html[data-contrast="high"] .merit,
    html[data-contrast="high"] .life-line,
    html[data-contrast="high"] #mind-line,
    html[data-contrast="high"] #hint { color: #fff8e8 !important; }
    html[data-contrast="high"] #panel-root .panel .bk-sub,
    html[data-contrast="high"] .life-line em { color: rgba(255,248,232,.86) !important; }
    html[data-contrast="high"] #panel-root .panel .btn {
      background: #0a0a0a !important; color: #fff8e8 !important; border: 1px solid #ffe7a6 !important;
    }
    html[data-contrast="high"] #panel-root .panel .btn.gold { background: #ffe7a6 !important; color: #000 !important; }
    html[data-contrast="high"] #panel-root .panel textarea {
      background: #000 !important; color: #fff8e8 !important; border-color: #ffe7a6 !important;
    }
    html[data-contrast="high"] :focus-visible { outline: 2px solid #fff200 !important; outline-offset: 2px; }

    /* 减少动效：与系统 prefers-reduced-motion 同一套效果 */
    html[data-motion="reduce"] *,
    html[data-motion="reduce"] *::before,
    html[data-motion="reduce"] *::after {
      animation-duration: 1ms !important;
      animation-delay: 0ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 1ms !important;
      transition-delay: 0ms !important;
    }
    html[data-motion="reduce"] .lifefx-num,
    html[data-motion="reduce"] .lifefx-vig { animation: none !important; opacity: .9; }
  `;
  document.head.appendChild(st);
}

/* 与舆图页共用设置与总线：山门热点也走 audio.js，不再自建 AudioContext。 */
function panoSfx(kind) {
  if (audioLevels().sfx <= 0) return;
  sharedSfx(kind === 'enter' ? 'fog' : 'click', true);
}
const meritEl = document.getElementById('merit-value');
function lifeHudText() {
  const cur = readSave();
  try {
    return `${lifeDaoOf(cur)} · ${lifeRankOf(cur).name}`;
  } catch { return String(cur.merit || 0); }
}
meritEl.textContent = lifeHudText();

/* ----------------------------- 全景 ----------------------------- */
const stage = document.getElementById('stage');
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.setSize(innerWidth, innerHeight);
stage.appendChild(renderer.domElement);

/* 视角：经度 lon（左右）、纬度 lat（上下） */
const view = { lon: 0.34, lat: 0.02, tLon: 0.34, tLat: 0.02 };

const scene = new THREE.Scene();
const FOV = Number(qs.get('fov')) || 74;
const camera = new THREE.PerspectiveCamera(FOV, innerWidth / innerHeight, 0.1, 2000);
if (qs.get('look')) {
  const [l1, l2] = qs.get('look').split(',').map(Number);
  view.lon = view.tLon = l1 || 0;
  view.lat = view.tLat = l2 || 0;
}

const sphere = new THREE.Mesh(
  new THREE.SphereGeometry(500, 64, 44),
  new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.BackSide })
);
scene.add(sphere);

/* 通用全景页：?pano=<名字> 读 ./assets/pano/<名字>.jpg（2:1 等距圆柱图） */
/* 与 src/scenes.js 的 ASSET_VER 保持一致：换全景图时两个文件一起 +1 */
const ASSET_VER = 14;
const PANO = (qs.get('pano') || 'gate').replace(/[^\w-]/g, '');
const IS_GATE = PANO === 'gate';
/* R-21 H3：恢复「标题 → 山门全景 → 叩门入宗 → 身份 → 首卡」。
   ?first=1 由标题「新开一世」带入：山下身份/首卡交回 scenes 首局漏斗（避免与全景页身份重复），
   叩门时把 first=1 交回去；?prologue=1 仅作为回看 12.5s 文字序章的显式开关。 */
const FIRST = qs.get('first') === '1';
const REPLAY_PROLOGUE = qs.get('prologue') === '1';
let PANO_FILE = PANO === 'gate' ? 'gate-sphere.jpg' : `${PANO}.jpg`;
/* 森林多图轮换：现有 forest.jpg + forest2..forest7.jpg 共七张。
   每次进森林随机抽一张并避开上一张；新增图片时把 FOREST_VARIANTS 加一即可，
   抽中的那张万一不存在会自动退回 forest.jpg，不会灰屏。
   ?variant=N 可指定看哪一张（调点位/验证用）。 */
const FOREST_VARIANTS = 7;
let FOREST_PICK = 1; // 本轮抽中的森林图编号（1 = 主图），彩蛋点位按它取
if (PANO === 'forest') {
  const forced = Number(qs.get('variant'));
  if (forced >= 1 && forced <= FOREST_VARIANTS) {
    FOREST_PICK = forced;
  } else {
    try {
      const last = Number(sessionStorage.getItem('lingxu.forest.last') || 1);
      const pool = [];
      for (let i = 1; i <= FOREST_VARIANTS; i += 1) if (i !== last) pool.push(i);
      FOREST_PICK = pool[Math.floor(Math.random() * pool.length)];
      sessionStorage.setItem('lingxu.forest.last', String(FOREST_PICK));
    } catch { /* sessionStorage 不可用就固定主图 */ }
  }
  if (FOREST_PICK > 1) PANO_FILE = `forest${FOREST_PICK}.jpg`;
}
/* 秘境两张图轮换：老图（水潭、瀑布）和新图（断柱、积水、长明灯）。
   两张的看头不一样，点位各配一套，不拿旧点位往新图上贴。
   ?variant=2 可指定看新图（调点位用）。 */
const REALM_VARIANTS = 2;
let REALM_PICK = 1;
if (PANO === 'realm') {
  const forcedR = Number(qs.get('variant'));
  if (forcedR >= 1 && forcedR <= REALM_VARIANTS) {
    REALM_PICK = forcedR;
  } else {
    try {
      const lastR = Number(sessionStorage.getItem('lingxu.realm.last') || 1);
      REALM_PICK = lastR === 1 ? 2 : 1;
      sessionStorage.setItem('lingxu.realm.last', String(REALM_PICK));
    } catch { REALM_PICK = 1; }
  }
  if (REALM_PICK === 2) PANO_FILE = 'realm2.jpg';
}
function applyPanoTex(tex) {
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  // 从球体内侧看，贴图左右是反的 → 水平翻转回来，热点的经纬才对得上画面
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.x = -1;
  tex.offset.x = 1;
  sphere.material.map = tex;
  sphere.material.needsUpdate = true;
  renderer.render(scene, camera);
}
function loadPanoFile(file, fallback) {
  new THREE.TextureLoader().load(`./assets/pano/${file}?v=${ASSET_VER}`, applyPanoTex, undefined, () => {
    if (fallback) {
      // 退回主图时，彩蛋点位也换回主图那一套
      if (PANO === 'forest') { FOREST_PICK = 1; refreshSpots(); }
      loadPanoFile(fallback, null);
      return;
    }
    // 图还没生成：给一句提示 + 回舆图，而不是让人对着灰球
    const tip = document.createElement('div');
    tip.className = 'pano-missing';
    tip.innerHTML = `此处的全景还没生成<br><span>把 2:1 的等距圆柱图放到 assets/pano/${PANO}.jpg 即可</span><br><a href="./scenes.html?scene=map">‹ 回舆图</a>`;
    document.body.appendChild(tip);
  });
}
loadPanoFile(PANO_FILE, PANO_FILE !== `${PANO}.jpg` ? `${PANO}.jpg` : null);

const MAX_LAT = 0.95;
/* 拖拽灵敏度：横向、纵向都按"屏幕上这一像素对应多少弧度"算，
   这样同样拖 100 像素，画面跟着走的距离一样（以前纵向 0.0021、横向 0.0026，竖直偏慢） */
let PX_X = 0.0026;
let PX_Y = 0.0021;
function recomputeDrag() {
  const fovY = (camera.fov * Math.PI) / 180;
  const fovX = 2 * Math.atan(Math.tan(fovY / 2) * camera.aspect);
  PX_X = fovX / Math.max(1, innerWidth);
  PX_Y = fovY / Math.max(1, innerHeight);
}
recomputeDrag();
/* 拖到上下限时给一点阻力，松手再自己落回去——比硬顶住好受 */
function softLat(v) {
  const over = Math.abs(v) - MAX_LAT;
  if (over <= 0) return v;
  return Math.sign(v) * (MAX_LAT + Math.min(0.26, over * 0.34));
}

/** 经纬 → 世界方向（与球体贴图的 u/v 对齐：u 随 lon 增加） */
function dirOf(lon, lat) {
  const cl = Math.cos(lat);
  return new THREE.Vector3(Math.sin(lon) * cl, Math.sin(lat), Math.cos(lon) * cl);
}

function applyCamera() {
  const d = dirOf(view.lon, view.lat);
  camera.lookAt(d.x * 10, d.y * 10, d.z * 10);
}

/* 拖拽环视 */
let dragging = false, lastX = 0, lastY = 0, dragMoved = 0;
const cv = renderer.domElement;
cv.addEventListener('pointerdown', (e) => {
  dragging = true; lastX = e.clientX; lastY = e.clientY; dragMoved = 0;
  try { cv.setPointerCapture(e.pointerId); } catch { /* 合成事件没有真实 pointerId，忽略 */ }
  stage.classList.add('dragging');
});
cv.addEventListener('pointermove', (e) => {
  if (!dragging) return;
  const dx = e.clientX - lastX, dy = e.clientY - lastY;
  lastX = e.clientX; lastY = e.clientY;
  dragMoved += Math.abs(dx) + Math.abs(dy);
  view.tLon += dx * PX_X;
  view.tLat = softLat(view.tLat + dy * PX_Y);
});
const endDrag = (e) => {
  dragging = false;
  stage.classList.remove('dragging');
  view.tLat = Math.max(-MAX_LAT, Math.min(MAX_LAT, view.tLat));
  try { cv.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
};
cv.addEventListener('pointerup', endDrag);
cv.addEventListener('pointercancel', endDrag);
cv.addEventListener('wheel', (e) => {
  view.tLat = Math.max(-MAX_LAT, Math.min(MAX_LAT, view.tLat + e.deltaY * 0.0006));
}, { passive: true });
/* 光点不再自己接 click（原来 .spot.near 会截获 pointerdown，光点恰好悬在
   屏幕中央时，从那里起手拖拽就被吃掉了——森林进场正对着兽迹，一拖就卡）。
   统一在画布上收 click，按屏幕距离命中近处的光点；拖拽过的松手不算点击。 */
cv.addEventListener('click', (e) => {
  if (dragMoved > 8) { dragMoved = 0; return; }
  let best = null;
  let bestD = 34;
  for (const s of spotEls) {
    if (s.tier !== 'near') continue;
    const d = Math.hypot(e.clientX - s.sx, e.clientY - s.sy);
    if (d < bestD) { best = s; bestD = d; }
  }
  if (best) onSpot(best.def);
});

/* ----------------------------- 光点 ----------------------------- */
/** 全景图上的 UV（0–1，u 向右、v 向下）→ 相机经纬（与 three 球面几何一致） */
function uvToLonLat(u, v) {
  const phi = u * Math.PI * 2;
  const theta = v * Math.PI; // 0 = 天顶
  const x = -Math.cos(phi) * Math.sin(theta);
  const z = Math.sin(phi) * Math.sin(theta);
  const y = Math.cos(theta);
  return { lon: Math.atan2(x, z), lat: Math.asin(y) };
}

/* 坐标按实拍校准：lon 左右、lat 上下（弧度）。这张「全景」是 AI 生成图，不像真等距圆柱那么规整，
 * 所以这里直接用肉眼校准的数值，而不是按 UV 公式推。 */
const SPOT_DEF = [
  { id: 'gate', lon: 2.398, lat: 0.0, label: '山门 · 叩门入宗', act: 'enter' },
  { id: 'stair', lon: 2.593, lat: -0.265, label: '石阶 · 回望来路', act: 'lookBack' },
  { id: 'cloud', lon: 3.03, lat: -0.015, label: '云海 · 静观', act: 'cloud' },
  // —— 氛围交互点：点了给一句旁白，攒氛围（越多越好）——
  { id: 'lamp', lon: 2.20, lat: -0.17, label: '石灯 · 点灯', act: 'say', text: '你抬手点亮石灯。火苗抖了一下，稳住了。山风穿堂而过，灯影在石阶上晃了晃。' },
  { id: 'pine', lon: 3.19, lat: 0.02, label: '松林 · 听风', act: 'say', text: '松针在头顶窸窣作响。你听见的不只是风——还有很远的地方，有人在敲钟。' },
  { id: 'stele', lon: 2.40, lat: -0.31, label: '石碑 · 观碑', act: 'say', text: '碑上刻着两个字，被苔遮了一半。你辨了很久，只认出一个「墟」字。' },
  { id: 'peaks', lon: 2.66, lat: 0.20, label: '远山 · 眺望', act: 'say', text: '更远处还有山。一层压着一层，直到雾把天与山缝在一起。你数不清翻过几座了。' },
  { id: 'cloud2', lon: 2.86, lat: -0.10, label: '云海 · 落潮', act: 'say', text: '云在脚下慢慢退去，露出底下极深的绿。像有人把整片森林沉进了海里。' },
  { id: 'gate2', lon: 2.22, lat: 0.30, label: '檐角 · 铜铃', act: 'say', text: '檐角挂着一枚旧铜铃，风一过就响一下。你忽然觉得，这地方是真的有人在住。' },
];
/* 每个地点全景自己的交互点（坐标按图校准；没有就空着） */
const uvSpot = (u, v) => ({ lon: Math.PI * 2 * u - Math.PI / 2, lat: Math.PI / 2 - Math.PI * v });
/* applyPanoTex 为了「从球体内侧看不反」把贴图水平翻了一面，于是 uvSpot 的 u
   与实图左右是反的（实图 u = 1 - uvSpot 的 u）。要按画面里的物件标点位，用下面这个：
   传图上的 u（0 = 最左，1 = 最右），别再自己心算镜像。 */
const uvSpotImg = (u, v) => uvSpot(1 - u, v);
const SPOT_BY_PANO = {
  tribulation: [
    { id: 'altar', lon: 1.60, lat: -0.26, label: '登台 · 引雷', act: 'panel', to: 'tribulation' },
    { id: 'eye', lon: 1.60, lat: 0.26, label: '雷眼 · 劫云', act: 'say', text: '云转成一个眼，眼在看你。它不是天，天没有这么近。' },
    { id: 'pillar', lon: 2.16, lat: -0.30, label: '断柱 · 焦黑', act: 'say', text: '断口是焦的，摸上去还带着一点温。有人试过，没站住。' },
    { id: 'rail', lon: 1.04, lat: -0.34, label: '栏杆 · 望', act: 'say', text: '栏杆外就是云海。往下看不见底，只有闪电在云里一层层亮。' },
    { id: 'cloud', lon: 0.78, lat: 0.02, label: '云海 · 万壑', act: 'say', text: '云在脚下翻，山从云里露出尖。你走过的那些地方，都在这下面。' },
  ],
  realm: [
    { id: 'array', lon: 1.60, lat: -0.30, label: '水心法阵 · 踏上去寻信物', act: 'panel', to: 'realm' },
    { id: 'falls', lon: 1.60, lat: 0.20, label: '瀑布 · 水帘', act: 'say', text: '两条水从崖顶落下，落进潭里没有声音——水声被什么吸走了。' },
    { id: 'flowers', lon: 1.16, lat: -0.41, label: '幽兰 · 自明', act: 'say', text: '苔上的小花自己在亮，凑近看，光是从花瓣里透出来的。' },
    { id: 'moon', lon: 1.27, lat: 0.28, label: '月 · 一线', act: 'say', text: '崖顶破了个口，月光直直落下来，像谁在上面开了扇门。' },
  ],
  'realm-2': [
    { id: 'array', ...uvSpot(0.50, 0.72), label: '水心法阵 · 踏上去寻信物', act: 'panel', to: 'realm' },
    { id: 'lamp', ...uvSpot(0.50, 0.42), label: '长明灯 · 悬空', act: 'say', text: '灯悬在半空，没有线吊着。灯芯烧了三百年，短了一截，还没灭。' },
    { id: 'pillar-l', ...uvSpot(0.06, 0.42), label: '断柱 · 绳痕', act: 'say', text: '柱身上有一圈绳痕，离地一人高。拴过什么，现在看不见了。' },
    { id: 'pillar-r', ...uvSpot(0.93, 0.46), label: '断柱 · 齐腰', act: 'say', text: '这根断在齐腰处，断口是新的。像有人从里侧撞出来的。' },
    { id: 'rubble', ...uvSpot(0.25, 0.63), label: '碎石 · 压着瓦当', act: 'say', text: '碎石下压着半片瓦当，刻的是水纹。这里原先是一座殿。' },
    { id: 'hall', ...uvSpot(0.50, 0.30), label: '殿深处 · 没走到头', act: 'say', text: '灯后面还有路，路面被水漫了一半。你站了一会儿，没往里走。' },
  ],
  sword: [
    { id: 'pull', lon: 1.60, lat: 0.05, label: '拔剑 · 石中剑', act: 'panel', to: 'sword' },
    { id: 'ring', lon: 2.04, lat: -0.17, label: '剑环 · 百柄插地', act: 'say', text: '一圈半截的剑，柄都朝外。像是有人拔过，又插回去，插成了阵。' },
    { id: 'grave', lon: 1.22, lat: -0.45, label: '碑林 · 无字碑', act: 'say', text: '碑上一个字都没有。剑冢里躺着的，多半连名字也没留下。' },
    { id: 'broken', lon: 1.78, lat: -0.49, label: '断剑 · 锈', act: 'say', text: '断口很新，锈是旧的。握上去，掌心发凉。' },
    { id: 'sky', lon: 1.93, lat: 0.37, label: '天 · 低云', act: 'say', text: '云压得比山低。这里的太阳落得比别处慢，像被什么拽着。' },
  ],
  alchemy: [
    { id: 'cauldron', lon: 1.60, lat: -0.10, label: '丹炉 · 炼丹 / 制符', act: 'panel', to: 'alchemy' },
    { id: 'herbs', lon: 2.14, lat: -0.42, label: '药圃 · 采两株', act: 'say', text: '紫花草刚开，叶背有霜。陈执事说采药要看节气，早三天是草，晚三天是柴。' },
    { id: 'gourd', lon: 1.05, lat: 0.02, label: '葫芦架 · 晒药', act: 'say', text: '架上的葫芦晒了不知多少年，摇一摇，里面是空的。' },
    { id: 'hall', lon: 1.60, lat: 0.45, label: '丹房 · 檐下', act: 'say', text: '檐角被炉火熏黑了。炼丹的人，先学会的是被熏。' },
  ],
  library: [
    { id: 'door', lon: -0.20, lat: -0.09, label: '推门入内 · 藏经阁', act: 'goPano', to: 'library-in' },
    { id: 'plaque', lon: -0.31, lat: 0.30, label: '匾额 · 藏经殿', act: 'say', text: '「藏经殿」三个字是旧的，笔画里有金粉补过的痕迹。落款被刮掉了。' },
    { id: 'bell', lon: 0.19, lat: 0.44, label: '檐下风铃', act: 'say', text: '一排气死风灯和铜铃。风从崖下上来，铃只响一声就停，像被人按住了。' },
    { id: 'bridge', lon: 0.49, lat: 0.02, label: '悬空回廊', act: 'say', text: '木栈道下面就是云，走在上面会听见木板互相挤的声音。这条廊子连着七层楼。' },
    { id: 'scroll', lon: -0.02, lat: -0.30, label: '殿内经卷', act: 'say', text: '门里的案上摊着几卷经，光正落在上面。屋里有人住过的样子——但没人在。' },
  ],
  'library-in': [
    { id: 'scroll', lon: -0.26, lat: -0.36, label: '残破卷轴 · 参一悟', act: 'slot' },
    { id: 'jade', lon: 0.38, lat: 0.27, label: '玉简阵 · 抬头', act: 'say', text: '上百枚玉简悬在半空，慢慢转。你看久了会分不清是它们在转，还是你在转。' },
    { id: 'cabinet', lon: -0.08, lat: 0.16, label: '锁链经柜', act: 'say', text: '经柜上缠着铜链，锁是死的。柜门上有几道新抓痕——不像人手。' },
    { id: 'learn', lon: 1.24, lat: -0.30, label: '经案 · 抄经学艺（旧法）', act: 'learn' },
    { id: 'lamp', lon: 1.05, lat: -0.10, label: '长明灯 · 照看', act: 'say', text: '灯芯烧到只剩一指长，火却一直是同一个形状，从没晃过。' },
  ],
  plaza: [
    { id: 'stone', lon: 1.60, lat: 0.10, label: '测灵石 · 按手其上', act: 'spirit' },
    { id: 'rows', lon: 2.18, lat: -0.34, label: '弟子 · 列队候测', act: 'say', text: '白衣弟子跪了一地，没有人抬头。你听见有人在小声念自己的名字，像怕忘了。' },
    { id: 'cloud', lon: 0.35, lat: -0.02, label: '云海 · 崖边', act: 'say', text: '广场尽头就是崖。云在脚下走，比人走得快。' },
  ],
  /* 符山 / 阵眼 / 百宝阁：这三张也是 2:1 全景，进来先环视。
     第一个点是功能案前——点了才回 scenes.html 开面板，玩法不会被环视挤掉。 */
  /* 坐标按实图里的物件标（uvSpotImg 已处理贴图镜像）：符山左半是朱砂崖与黄纸、
     右半是笔架朱砂罐；阵眼正中一道天光、地面是阵纹；百宝阁左多宝阁货架、中窗、右柜台与檐灯。
     主热点的 v 都留在 0.56 附近——球面贴图下这样才是平视入场，不会一进来就低头看地。 */
  fu: [
    { id: 'pano-fu-desk', ...uvSpotImg(0.75, 0.56), label: '石案 · 制符台', act: 'panel', to: 'fu' },
    { id: 'pano-fu-cliff', ...uvSpotImg(0.20, 0.34), label: '崖壁 · 前人笔意', act: 'say', text: '崖壁上有一整片朱砂红，红里压着几道笔锋。没有落款——刻的人显然不打算让谁认出来。' },
    { id: 'pano-fu-paper', ...uvSpotImg(0.16, 0.82), label: '纸堆 · 没裁完的', act: 'say', text: '一堆裁了一半的黄纸，刀口齐齐朝山下。像有人裁到一半，被叫走了，再没回来。' },
    { id: 'pano-fu-wind', ...uvSpotImg(0.52, 0.44), label: '崖口 · 山风', act: 'say', text: '风从崖口上来，把没压住的纸掀起一角。朱砂味被吹散了一点，又回来。' },
  ],
  zhen: [
    { id: 'pano-zhen-core', ...uvSpotImg(0.50, 0.56), label: '窟心 · 踏位落眼', act: 'panel', to: 'zhen' },
    { id: 'pano-zhen-broken', ...uvSpotImg(0.24, 0.68), label: '残阵 · 缺了一角', act: 'say', text: '地上阵纹残了大半，独缺东北一角。缺得整齐，像是被人抠走的。' },
    { id: 'pano-zhen-mag', ...uvSpotImg(0.80, 0.76), label: '石缝 · 磁石响', act: 'say', text: '把磁石凑近石缝，它自己翻了个身。缝里那个方向，风都是斜的。' },
    { id: 'pano-zhen-roof', ...uvSpotImg(0.50, 0.12), label: '窟顶 · 一线天', act: 'say', text: '窟顶裂开一道，光落下来正好照在阵心。阵是人布的，这道缝不是。' },
  ],
  shop: [
    { id: 'pano-shop-counter', ...uvSpotImg(0.82, 0.61), label: '柜台 · 买卖', act: 'panel', to: 'shop' },
    { id: 'pano-shop-box', ...uvSpotImg(0.25, 0.38), label: '架顶 · 落灰的匣子', act: 'say', text: '最上层一只匣子落了灰，灰里有一圈干净的指痕——有人最近碰过，又放回去了。' },
    { id: 'pano-shop-scratch', ...uvSpotImg(0.80, 0.84), label: '柜脚 · 一道刀痕', act: 'say', text: '柜脚上一道刀痕，痕里嵌着一点朱砂。开柜的人手很稳，只划了一下。' },
    { id: 'pano-shop-lamp', ...uvSpotImg(0.79, 0.37), label: '檐灯 · 长夜不熄', act: 'say', text: '百宝阁的灯整夜不灭。掌柜说不是为了照货，是为了让人看清自己掏出多少灵石。' },
  ],
};
/* 森林七张图各自的彩蛋。u/v 是图上的位置（0–1，u 向右、v 向下），换算成经纬；
   坐标是按每张图的构图估的，偏差半屏以内不影响点击。每张至少一个遇兽、一个采药，
   其余是只属于这张图的彩蛋。 */
const FOREST_SPOTS = {
  // 1 · 晨雾巨树（主图，坐标按实图肉眼校准过，别动）
  1: [
    { id: 'beast', lon: 1.30, lat: -0.16, label: '兽迹 · 循着血迹', act: 'beast' },
    { id: 'herbs', lon: 2.10, lat: -0.30, label: '药 · 采一株', act: 'herb' },
    { id: 'path', lon: 1.60, lat: -0.34, label: '石径 · 雾里', act: 'say', text: '石板上都是苔，踩上去会滑。走三步就看不见身后两步的路。' },
    { id: 'lantern', lon: 0.95, lat: -0.05, label: '灯笼 · 幽绿', act: 'say', text: '路边点着绿灯笼。走近了才看清：那不是灯，是一排立着的菌，自己在亮。' },
    { id: 'stele', lon: 2.30, lat: 0.02, label: '碑 · 无名', act: 'say', text: '碑上刻着一个人名，被苔盖住一半。下面一行小字：「采药至此，未归」。' },
    { id: 'someone', lon: 2.62, lat: 0.10, label: '人影 · 雾里有个人', act: 'wander' },
  ],
  // 2 · 夜光妖植林：空心巨树居中偏上，发光的花在左下/右下
  2: [
    { id: 'f2-beast', ...uvSpot(0.46, 0.48), label: '树影 · 后面有东西', act: 'beast' },
    { id: 'f2-herb', ...uvSpot(0.22, 0.72), label: '灯芯花 · 采一株', act: 'herb' },
    { id: 'f2-hole', ...uvSpot(0.37, 0.46), label: '树洞 · 紫光', act: 'say', text: '树是空心的，洞里透出紫光。你探头看了看——里面很深，深处有什么在呼吸。' },
    { id: 'f2-mush', ...uvSpot(0.70, 0.70), label: '幽蓝的菌', act: 'say', text: '一丛菌发着幽蓝的光。你数了数，七朵。再看一遍，八朵。' },
    { id: 'f2-path', ...uvSpot(0.50, 0.64), label: '光径 · 通向雾深处', act: 'say', text: '地上的光连成一条路。路是亮的，你却不太敢踩。' },
    { id: 'f2-someone', ...uvSpot(0.60, 0.50), label: '人影 · 雾里有个人', act: 'wander' },
  ],
  // 3 · 竹海晨雾：石径居中，竹篓在中下偏右，竹节有刀刻记号
  3: [
    { id: 'f3-beast', ...uvSpot(0.36, 0.40), label: '竹影 · 深处有动静', act: 'beast' },
    { id: 'f3-herb', ...uvSpot(0.58, 0.66), label: '竹篓 · 散落的药', act: 'herb' },
    { id: 'f3-marks', ...uvSpot(0.18, 0.44), label: '刀痕 · 竹节', act: 'say', text: '竹节上有刀刻的记号，深浅不一。有人在这里练过刀，练了很多年。' },
    { id: 'f3-light', ...uvSpot(0.50, 0.30), label: '天光 · 一线', act: 'say', text: '竹梢让开一条缝，天光落下来。雾在光里是金的，落回雾里就灰了。' },
    { id: 'f3-water', ...uvSpot(0.80, 0.60), label: '竹根 · 一线细流', act: 'say', text: '竹根下有一线细流，水是凉的。你接了半掌，喝下去像把春天咽了。' },
    { id: 'f3-someone', ...uvSpot(0.66, 0.50), label: '人影 · 竹雾里', act: 'wander' },
  ],
  // 4 · 采药谷：瀑布居中偏上，断桥居中，发光药草在左下巨石上
  4: [
    { id: 'f4-herb', ...uvSpot(0.30, 0.64), label: '石上药 · 发光的那株', act: 'herb' },
    { id: 'f4-beast', ...uvSpot(0.66, 0.56), label: '谷底 · 雾里有动静', act: 'beast' },
    { id: 'f4-bridge', ...uvSpot(0.57, 0.50), label: '断桥 · 半边', act: 'say', text: '木桥塌了一半，剩下的半边还稳。你踩了踩，它没吱声——比人可靠。' },
    { id: 'f4-falls', ...uvSpot(0.55, 0.28), label: '瀑布 · 无声', act: 'say', text: '瀑布从崖口落下来，落进云里。听不见水声，只看见雾往上翻。' },
    { id: 'f4-lingzhi', ...uvSpot(0.80, 0.60), label: '灵芝 · 倒木', act: 'say', text: '倒木上长着一排灵芝。最老的那朵，比你年纪大。' },
    { id: 'f4-someone', ...uvSpot(0.44, 0.44), label: '人影 · 花田里', act: 'wander' },
  ],
  // 5 · 晨光妖兽林：日光卡在正上方，两棵巨树分列左右，兽骨在下方
  5: [
    { id: 'f5-beast', ...uvSpot(0.46, 0.66), label: '兽骨 · 循着血迹', act: 'beast' },
    { id: 'f5-herb', ...uvSpot(0.30, 0.64), label: '蕨丛 · 采一株', act: 'herb' },
    { id: 'f5-sun', ...uvSpot(0.50, 0.26), label: '日光 · 卡在树冠', act: 'say', text: '太阳卡在林子正上方，像被树冠接住了。光落不到地上，地上只有雾。' },
    { id: 'f5-tree', ...uvSpot(0.16, 0.42), label: '巨树 · 爪痕', act: 'say', text: '左边这棵树要五个人才抱得过来。树皮上有爪痕，一道比一道深。' },
    { id: 'f5-sword', ...uvSpot(0.60, 0.72), label: '断剑 · 锈', act: 'say', text: '泥里插着半截剑，锈得看不出年月。你没用它，但它记得用它的人。' },
    { id: 'f5-someone', ...uvSpot(0.68, 0.46), label: '人影 · 雾里有个人', act: 'wander' },
  ],
  // 6 · 白骨林：马头骨绿火在左下，骨径居中，绿火散在林间
  6: [
    { id: 'f6-beast', ...uvSpot(0.56, 0.58), label: '绿火 · 骨堆里有东西', act: 'beast' },
    { id: 'f6-herb', ...uvSpot(0.64, 0.68), label: '骨缝 · 一丛灰草', act: 'herb' },
    { id: 'f6-skull', ...uvSpot(0.26, 0.64), label: '兽头骨 · 绿火', act: 'say', text: '一具巨大的兽头骨半埋在土里，眼窝里燃着绿火。火不烫，也不灭。' },
    { id: 'f6-forest', ...uvSpot(0.78, 0.36), label: '白林 · 剥落的树皮', act: 'say', text: '树皮剥落，露出骨一样的白。这片林子里活着的东西不多——你不是第一个来找的。' },
    { id: 'f6-blades', ...uvSpot(0.40, 0.74), label: '碎骨 · 锈刀', act: 'say', text: '碎骨和锈刀铺了一地。走这条路的人，都把兵器留下了。' },
    { id: 'f6-someone', ...uvSpot(0.50, 0.42), label: '人影 · 白雾里', act: 'wander' },
  ],
  // 7 · 夜路石阶：石阶居中，石灯左右各一，石碑在左，桥拱在上
  7: [
    { id: 'f7-beast', ...uvSpot(0.62, 0.44), label: '雾深处 · 有东西在等', act: 'beast' },
    { id: 'f7-herb', ...uvSpot(0.14, 0.72), label: '幽蓝的菌 · 采一株', act: 'herb' },
    { id: 'f7-lamp', ...uvSpot(0.36, 0.60), label: '石灯 · 绿火', act: 'say', text: '石灯里的火是绿的。灯身刻着「借火者留灯」。你没有火可借。' },
    { id: 'f7-arch', ...uvSpot(0.52, 0.49), label: '桥拱 · 半段', act: 'say', text: '桥拱在雾里只露出一段，像通往什么地方。桥那头看不清，你没过去。' },
    { id: 'f7-stele', ...uvSpot(0.30, 0.54), label: '石碑 · 「回」', act: 'say', text: '碑上的字被苔吃掉了大半，剩下的一个「回」字，笔锋很急。' },
    { id: 'f7-someone', ...uvSpot(0.66, 0.54), label: '人影 · 雾里有个人', act: 'wander' },
  ],
};
function spotsFor(pano) {
  if (pano === 'forest') return FOREST_SPOTS[FOREST_PICK] || FOREST_SPOTS[1];
  if (pano === 'realm' && REALM_PICK === 2) return SPOT_BY_PANO['realm-2'] || SPOT_BY_PANO.realm;
  return SPOT_BY_PANO[pano] || [];
}
let SPOTS = IS_GATE ? SPOT_DEF : spotsFor(PANO);
// 初始视线对准山门（除非用 ?look= 指定）
if (!qs.get('look')) {
  view.lon = view.tLon = SPOTS.length ? SPOTS[0].lon : 0;
  view.lat = view.tLat = SPOTS.length ? SPOTS[0].lat : 0;
}

const spotsLayer = document.getElementById('spots');
let lineTimer = null;
function showLine(text) {
  let el = document.getElementById('pano-line');
  if (!el) {
    el = document.createElement('div');
    el.id = 'pano-line';
    document.body.appendChild(el);
  }
  el.textContent = text;
  el.classList.add('on');
  clearTimeout(lineTimer);
  lineTimer = setTimeout(() => el.classList.remove('on'), 5200);
}

/* ------------------------- 灵根面板（开在全景上） ------------------------- */
/* 面板容器在文件后面统一声明，这里直接用 */

/* ---------------------- 账本面板：盖在全景上的 iframe 覆盖层 ----------------------
 * 从全景点案前（拔剑 / 丹炉 / 登台 / 法阵 / 画符 / 落阵 / 柜台）不再跳去 /scenes 的平面页：
 * 全景留在底下，账本页以 embed=1 盖上来，只显示面板；关掉面板（Esc / 收起 / 点面板外）就回到全景。
 */
let embedFrame = null;
let embedStyleOn = false;
function ensureEmbedStyle() {
  if (embedStyleOn || document.getElementById('embed-panel-style')) return;
  embedStyleOn = true;
  const st = document.createElement('style');
  st.id = 'embed-panel-style';
  st.textContent = '#embed-panel{position:fixed;inset:0;z-index:260;opacity:0;transition:opacity .22s ease;background:rgba(4,6,9,.2);}'
    + '#embed-panel.on{opacity:1;}'
    + '#embed-panel iframe{display:block;width:100%;height:100%;border:0;background:transparent;}';
  document.head.appendChild(st);
}
function openEmbedPanel(pid) {
  if (embedFrame || !pid) return;
  ensureEmbedStyle();
  flushSaveFromDisk();
  const wrap = document.createElement('div');
  wrap.id = 'embed-panel';
  const f = document.createElement('iframe');
  f.src = './scenes.html?panel=' + encodeURIComponent(pid) + '&embed=1';
  f.title = '账本';
  f.setAttribute('allow', 'autoplay');
  f.setAttribute('allowtransparency', 'true');
  wrap.appendChild(f);
  document.body.appendChild(wrap);
  embedFrame = wrap;
  requestAnimationFrame(() => requestAnimationFrame(() => wrap.classList.add('on')));
}
function closeEmbedPanel() {
  if (!embedFrame) return;
  const wrap = embedFrame;
  embedFrame = null;
  wrap.classList.remove('on');
  setTimeout(() => wrap.remove(), 280);
  // 面板里可能改了账：把全景这一侧的存档与仪表都对齐
  try { saved = migrateSave(JSON.parse(localStorage.getItem(SAVE_KEY) || '{}')) || {}; } catch { saved = {}; }
  syncMerit();
  updateYearHud();
  if (typeof refreshSpots === 'function') refreshSpots();
}
window.addEventListener('message', (e) => {
  if (e.data && e.data.type === 'lx-panel-close') closeEmbedPanel();
  // 账本里点了要整页跳的地方（入后山秘境 / 入剑狱…）：收掉覆盖层，父页去跳
  if (e.data && e.data.type === 'lx-goto' && typeof e.data.href === 'string' && e.data.href.startsWith('./')) {
    closeEmbedPanel();
    location.href = e.data.href;
  }
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && embedFrame) {
    e.preventDefault();
    e.stopPropagation();
    closeEmbedPanel();
  }
}, true);

function readSave() { return migrateSave(JSON.parse(localStorage.getItem(SAVE_KEY) || '{}')) || {}; }
function writeSave(v) { v.saveVersion = SAVE_VERSION; localStorage.setItem(SAVE_KEY, JSON.stringify(v)); }
function syncMerit() {
  meritEl.textContent = lifeHudText();
  syncMindLine();
}

/* 右上角那一行小字：心上还挂着什么。不需要点开面板就知道该去哪儿。 */
function syncMindLine() {
  const el = document.getElementById('mind-line');
  if (!el) return;
  const st = readSave();
  const l = lifeEnsure(st);
  const mins = l.mind || [];
  const party = lifePartyOf(st);
  const mood = lifePartyMood(st);
  const tail = party.length
    ? `　·　同行：${party.map((id) => lifePersonDefOf(st, id).name).join('、')}${mood.tone !== 'plain' ? `（${mood.name}）` : ''}` : '';
  if (!mins.length) { el.innerHTML = `<span style="opacity:.5">去舆图上走走，会有人叫住你</span>${tail}`; return; }
  const m = mins[0];
  const who = lifeMindWho(st, m);
  const def = lifeMindDef(m.id) || {};
  const pairOk = lifePartyReady(st, def);
  const name = def.party ? lifePartyNames(st, def).join('、') : who.name;
  const pairTxt = def.party
    ? (pairOk ? '　·　两人齐了' : `　·　还差${lifePartyMissing(st, def).map((x) => lifePersonDefOf(st, x).name).join('、')}`)
    : '';
  if (lifeMindReady(st, m) && pairOk) {
    el.innerHTML = `<b>${name}</b>托的事，可以去交差了${tail}${pairTxt}`;
    return;
  }
  const left = lifeMindLeft(st, m);
  el.innerHTML = `心上：<b>${name}</b>的事，还剩 ${left} 年${tail}${pairTxt}`;
}

function spiritCardHTML(sp) {
  const e = effects(sp);
  const raw = sp.roots || null;
  const bars = ELEMENTS.map((el, i) => {
    const isMain = el.key === sp.element;
    const pct = raw ? (raw[el.key] || 2)
      : isMain ? 60 + ((sp.purity || 0) % 40)
        : el.key === sp.subElement ? 28 : 6 + i * 3;
    return `<div class="bar"><span>${el.name}</span><i><b style="width:${pct}%;background:linear-gradient(90deg,${el.color}55,${el.color})"></b></i><em>${pct}</em></div>`;
  }).join('');
  const traits = (sp.traits || []).map((t) => {
    const o = typeof t === 'string' ? (TRAITS.find((x) => x.key === t) || { name: t, desc: '' }) : t;
    return `<div class="trait"><b>${o.name}</b><span>${o.desc}</span></div>`;
  }).join('');
  const bonus = [
    e.brewZone ? `炼丹火候 +${e.brewZone}%` : '',
    e.tribulation ? `渡劫成功率 +${e.tribulation}%` : '',
    e.realmHint ? `秘境提示 ${e.realmHint} 处` : '',
  ].filter(Boolean).join(' · ');
  return `<div class="spirit-card">
    <div class="root" style="color:${sp.gradeTone || '#f0e2b4'}">${sp.rootName || '灵根'}</div>
    <div class="meta">${sp.gradeName || '—'} · 主 ${sp.elementName || '—'} · 副 ${sp.subElementName || '—'} · 本命法器 ${sp.artifact || '未定'}</div>
    <div class="bars">${bars}
      <div class="bar"><span>纯度</span><i><b style="width:${sp.purity}%"></b></i><em>${sp.purity}</em></div>
    </div>
    ${traits ? `<div class="traits">${traits}</div>` : ''}
    <div class="meta" style="margin-top:14px">${bonus || '这一副灵根，暂时没给你额外的门。'}</div>
  </div>`;
}

function openSpirit() {
  const st = readSave();
  if (st.spirit && st.spirit.purity) {
    panelBody.innerHTML = `<h2>宗门广场<span>测 灵 根</span></h2>
      <div class="lede">石上余温未散，你的根骨已刻在册上。</div>
      ${spiritCardHTML(st.spirit)}
      <div class="row"><button class="btn" data-close>收起（Esc）</button></div>`;
  } else {
    panelBody.innerHTML = `<h2>宗门广场<span>测 灵 根</span></h2>
      <div class="lede">广场正中一方测灵石，无人看守。将手按上去，探一探你的根骨。</div>
      <div class="lede" style="opacity:.66;margin-top:8px">测出的灵根会成为你的底子：它决定你炼丹的火候、能拔哪柄剑、秘境里看得见什么、渡劫能不能扛住。</div>
      <div class="row">
        <button class="btn gold" id="roll-btn">按手于石上</button>
        <button class="btn" data-close>收起（Esc）</button>
      </div>`;
    panelBody.querySelector('#roll-btn').addEventListener('click', () => {
      const cur = readSave();
      const sp = rollSpirit();
      const ARTIFACT = { metal: '青冥剑', wood: '青藤杖', water: '玄水镜', fire: '离火铃', earth: '厚土印' };
      sp.artifact = ARTIFACT[sp.element] || '无名器';
      cur.spirit = sp;
      cur.merit = (cur.merit || 0) + 15;
      cur.done = cur.done || {};
      cur.done.gate = true;
      writeSave(cur);
      syncMerit();
      openSpirit();
    });
  }
  panelBody.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', closeSpirit));
  panelRoot.classList.add('open');
}

function closeSpirit() { panelRoot.classList.remove('open'); }

/* 藏经阁 · 旧法师承（保留）：丹道/制符的新法正门在炼丹房，阵法仍走这里 */
function openLearn() {
  const st = readSave();
  const lf = lifeEnsure(st);
  const rows = ['dan', 'fu', 'zhen'].map((k) => {
    const learned = hasPath(st, k);
    return `<div class="path-card${learned ? ' done' : ''}" data-p="${k}">
      <b>${PATH_NAMES[k] ? PATH_NAMES[k].name : k}</b>
      <span>${learned ? '已入门' : '未学'}</span>
    </div>`;
  }).join('');
  panelBody.innerHTML = `<h2>藏经阁 · 内殿<span>旧法师承 · 抄经</span></h2>
    <p class="lede">案上摊着几卷旧经。抄一夜，能入一门旧师承——但一夜就是一年。<b>新法</b>（丹道 / 制符）不靠师承，在炼丹房选方、看火候；阵法仍走这里的师承旧法。</p>
    <div class="path-row">${rows}</div>
    <p class="lede" style="opacity:.6">你今年 ${lf.year} 岁，悟 ${lf.wu || 0}。旧法入门要悟 2 点、一年；拜过师新法成算仍 +4%。</p>
    <div id="learn-out" class="lede" style="color:#e8c98a"></div>
    <div class="row" style="margin-top:10px">
      <button class="btn gold" id="learn-to-alchemy">去炼丹房 · 新法</button>
      <button class="btn" id="learn-to-fu">去符山制符台</button>
      <button class="btn" data-close3>收起（Esc）</button>
    </div>`;
  panelRoot.classList.add('open');
  panelBody.querySelector('[data-close3]')?.addEventListener('click', closePanel);
  panelBody.querySelector('#learn-to-alchemy')?.addEventListener('click', () => {
    closePanel();
    openEmbedPanel('alchemy');
  });
  panelBody.querySelector('#learn-to-fu')?.addEventListener('click', () => {
    closePanel();
    openEmbedPanel('fu');
  });
  panelBody.querySelectorAll('.path-card').forEach((el) => {
    el.addEventListener('click', () => {
      const k = el.dataset.p;
      const cur = readSave();
      const out = document.getElementById('learn-out');
      if (hasPath(cur, k)) { if (out) out.textContent = '这一门你已经入过了。'; return; }
      if ((lifeEnsure(cur).wu || 0) < 2) { if (out) out.textContent = '悟性不够（至少 2 点）。多走走、多看看。'; return; }
      saveNow((c) => {
        learnPath(c, k, k);
        lifeEnsure(c).wu -= 2;
        lifeSpend(c, 1);
        lifeLog(c, 'deed', `你在藏经阁抄了一夜经，入了${PATH_NAMES[k] ? PATH_NAMES[k].name : k}的旧师承。`);
      });
      el.classList.add('done');
      const sp = el.querySelector('span'); if (sp) sp.textContent = '已入门';
      if (out) out.textContent = k === 'zhen'
        ? '抄完了。阵法仍走旧法师承，斗法时能当「神通」用。'
        : '抄完了。旧法师承在新法成算里仍 +4%，斗法时也能当「神通」用。';
    });
  });
}

/* --------------------- 残破卷轴 · 抽一签（赌） --------------------- */
const SLOT_SYMS = ['经', '符', '剑', '丹', '空', '烬'];
const SLOT_COST = 8;

function rollSym() { return SLOT_SYMS[Math.floor(Math.random() * SLOT_SYMS.length)]; }

/* 每个字对应一种"物"，抽中了会真的进袋子（和炼丹/渡劫共享同一套物品） */
const SLOT_ITEM = {
  经: { k: 'wu', name: '悟', n: 1, text: '读经得悟' },
  符: { k: 'charm', name: '符', n: 1, text: '得黄符一张' },
  丹: { k: 'pill', name: '丹', n: 1, text: '得丹一枚' },
  剑: { k: 'merit', name: '剑气', n: 15, text: '剑意化力' },
};

function judgeSlot(a, b, c) {
  const all = [a, b, c];
  const jin = all.filter((x) => x === '烬').length;
  const jing = all.filter((x) => x === '经').length;
  const same3 = a === b && b === c;
  const same2 = a === b || b === c || a === c;
  if (jin >= 2) return { delta: -25, text: '烬。卷轴自己烧了半截，你被反噬，功德 -25。' };
  if (same3 && jing === 3) return { delta: 60, text: '三经归一。上品经文自卷中浮起，功德 +60。' };
  if (same3) return { delta: 30, text: '三字同出，算一副好签。功德 +30。' };
  if (jing >= 2) return { delta: 15, text: '两经并出，得残篇一页。功德 +15。' };
  if (same2) return { delta: 8, text: '对上了两个。聊胜于无，功德 +8。' };
  return { delta: 0, text: '空空如也。卷轴上什么都没有，功德未动。' };
}

let slotBusy = false;

function openSlot() {
  const st = readSave();
  const merit = st.merit || 0;
  panelBody.innerHTML = `<h2>残破卷轴<span>抽 一 签</span></h2>
    <div class="lede">殿角地上摊着一卷残卷，边缘焦黑。抽一次要贴 ${SLOT_COST} 功德——上面写着「有缘者得，无缘者偿」。</div>
    <div class="slot" id="slot-reels">
      <div class="reel">卷</div><div class="reel">卷</div><div class="reel">卷</div>
    </div>
    <div class="slot-result" id="slot-result">当前功德 ${merit}。三字成签：三经为吉，双烬为凶。</div>
    <div class="row">
      <button class="btn gold" id="spin-btn" ${merit < SLOT_COST ? 'disabled' : ''}>掷签（−${SLOT_COST} 功德）</button>
      <button class="btn" data-close>收起（Esc）</button>
    </div>`;
  panelBody.querySelector('[data-close]').addEventListener('click', closeSpirit);
  const spinBtn = panelBody.querySelector('#spin-btn');
  if (spinBtn) spinBtn.addEventListener('click', spinSlot);
  panelRoot.classList.add('open');
}

function spinSlot() {
  if (slotBusy) return;
  const st = readSave();
  if ((st.merit || 0) < SLOT_COST) return;
  slotBusy = true;
  st.merit = (st.merit || 0) - SLOT_COST;
  writeSave(st);
  syncMerit();

  const reels = [...panelBody.querySelectorAll('.reel')];
  const resultEl = panelBody.querySelector('#slot-result');
  const btn = panelBody.querySelector('#spin-btn');
  if (btn) btn.disabled = true;
  if (resultEl) resultEl.textContent = '卷轴在手里发烫……';

  let tick = 0;
  const timer = setInterval(() => {
    tick += 1;
    reels.forEach((el, i) => {
      if (tick > 8 + i * 5) return; // 依次停下
      el.textContent = rollSym();
      el.classList.add('spin');
    });
    if (tick > 22) {
      clearInterval(timer);
      const final = [0, 1, 2].map(() => rollSym());
      reels.forEach((el, i) => {
        el.textContent = final[i];
        el.classList.remove('spin');
        el.classList.toggle('bad', final[i] === '烬');
      });
      const r = judgeSlot(final[0], final[1], final[2]);
      const cur = readSave();
      // 同字成对/成三 → 对应之物入袋
      const counts = {};
      final.forEach((x) => { counts[x] = (counts[x] || 0) + 1; });
      const gains = [];
      Object.entries(counts).forEach(([sym, n]) => {
        if (n < 2 || !SLOT_ITEM[sym]) return;
        const it = SLOT_ITEM[sym];
        const num = n >= 3 ? it.n * 2 : it.n;
        const lf = lifeEnsure(cur);
        if (it.k === 'wu') lf.wu = (lf.wu || 0) + num;
        else if (it.k === 'merit') cur.merit = (cur.merit || 0) + num;
        else addItem(cur, it.k, num);
        gains.push(`${it.name} ×${num}`.replace('悟 ×', '悟 +').replace('剑气 ×', '剑气 +'));
      });
      const sp = cur.spirit;
      const mul = sp && effects(sp).meritMul > 1 ? 1.2 : 1;
      const delta = r.delta > 0 ? Math.round(r.delta * mul) : r.delta;
      cur.merit = Math.max(0, (cur.merit || 0) + delta);
      cur.slot = cur.slot || { spins: 0, best: 0 };
      cur.slot.spins += 1;
      cur.slot.best = Math.max(cur.slot.best, delta);
      writeSave(cur);
      syncMerit();
      if (resultEl) {
        resultEl.innerHTML = `${r.text}${mul > 1 ? '（灵犀加成 ×1.2）' : ''}${
          gains.length ? `<br><span style="color:#f0d79a">另得：${gains.join(' · ')}</span>` : ''
        }<br><span style="opacity:.65">当前功德 ${cur.merit} · 已抽 ${cur.slot.spins} 次 · 最佳 ${cur.slot.best >= 0 ? '+' : ''}${cur.slot.best}</span>`;
      }
      slotBusy = false;
      openSlotKeepResult(final);
    }
  }, 70);
}

/* 抽完之后重画面板，但保留结果文字和最后一次的三个字 */
function openSlotKeepResult(final) {
  const prev = panelBody.querySelector('#slot-result')?.innerHTML || '';
  openSlot();
  const el = panelBody.querySelector('#slot-result');
  if (el && prev) el.innerHTML = prev;
  if (final) {
    panelBody.querySelectorAll('.reel').forEach((r, i) => {
      r.textContent = final[i];
      r.classList.toggle('bad', final[i] === '烬');
    });
  }
}

/* --------------------- 残破卷轴 · 参悟（花年 / 花道行，不是街机赌博） --------------------- */
let artsResult = null;

function artsResultHTML(r) {
  if (!r.ok) return `<span class="bad">${r.why}</span>`;
  const cls = r.bad || r.kind === 'burn' ? 'bad' : r.kind === 'none' ? 'dim' : 'good';
  const extra = r.art ? `<i>《${r.art.name}》 · ${r.art.effText}</i>` : r.kind === 'frag' ? '<i>三页能拼成一门一阶。</i>' : '';
  return `<span class="${cls}">${r.why}</span>${extra}`;
}

function artsRow(a) {
  return `<div class="art-row${a.sect ? ' sect' : ''}"><b>《${a.name}》</b><i>${a.sect ? '师门 · ' + a.kind : arts.TIER_NAME[a.tier] + ' · ' + a.kind}</i>
    <span>${a.effText}</span><em>第 ${a.year} 年得的</em></div>`;
}

function openArts() {
  const st = readSave();
  const l = lifeEnsure(st);
  const b = arts.bonus(st);
  const mine = arts.owned(st);
  const frag = arts.frags(st);
  const dao = lifeDaoOf(st);
  const yr = arts.TIER_YEARS;
  const can = (t) => Math.round((1 - arts.failChance(st, t)) * 100);
  const opt = (t) => `<button class="btn art-btn" data-arts="${t}">
      <b>${arts.TIER_NAME[t]} · 闭 ${yr[t]} 年</b>
      <i>成算 ${can(t)}%</i>
      <em>走火：气血大损 · 折寿 ${Math.round(yr[t] * 2 * b.pen)} 年</em>
    </button>`;
  panelBody.innerHTML = `<h2>残破卷轴<span>参 一 悟</span></h2>
    <div class="lede">边缘焦黑的一卷，字还在，越往后越少。<br>
      一阶一年，二阶三年，三阶五年——闭得越久，读到的东西越沉。</div>
    <div class="art-stats">道行 <b>${dao}</b> · 残篇 <b>${frag}</b>/${arts.FRAG_NEED} · 已得 <b>${mine.length}</b>/${arts.ALL_ARTS.length}${b.n ? ` · 神功在身：闭关 +${Math.round(b.seclude * 100)}% · 渡劫 +${Math.round(b.trib * 100)}% · 战力 +${Math.round(b.power * 100)}%` : ''}</div>
    <div class="art-hint">其中三门残卷上没有，只有拜了师才有。</div>
    <div class="art-sec">参悟</div>
    <div class="art-opts">${[1, 2, 3].map(opt).join('')}</div>
    <div class="art-sec">赌一句</div>
    <div class="row">
      <button class="btn gold" id="art-draw" ${dao < arts.COST_DAO ? 'disabled' : ''}>掷残卷（−${arts.COST_DAO} 道行，不花年）</button>
      <button class="btn ghost" id="art-fuse" ${frag < arts.FRAG_NEED ? 'disabled' : ''}>三页残篇拼一门</button>
    </div>
    ${artsResult ? `<div class="art-res">${artsResult}</div>` : ''}
    <div class="art-sec">手上的神功${mine.length ? `（${mine.length}）` : ''}</div>
    ${mine.length ? mine.map(artsRow).join('') : '<div class="art-empty">还没有。这一卷，你只翻过前两页。</div>'}
    <div class="row"><button class="btn" data-close2>收起（Esc）</button></div>`;
  panelBody.querySelector('[data-close2]').addEventListener('click', closeSpirit);

  panelBody.querySelectorAll('[data-arts]').forEach((el) => {
    el.addEventListener('click', () => {
      const s2 = readSave();
      lifeEnsure(s2);
      const r = arts.attempt(s2, Number(el.dataset.arts));
      artsResult = artsResultHTML(r);
      writeSave(s2);
      syncMerit();
      openArts();
    });
  });
  const dr = panelBody.querySelector('#art-draw');
  if (dr) {
    dr.addEventListener('click', () => {
      const s2 = readSave();
      lifeEnsure(s2);
      const r = arts.draw(s2);
      artsResult = artsResultHTML(r);
      writeSave(s2);
      syncMerit();
      openArts();
    });
  }
  const fu = panelBody.querySelector('#art-fuse');
  if (fu) {
    fu.addEventListener('click', () => {
      const s2 = readSave();
      lifeEnsure(s2);
      const r = arts.fuse(s2);
      artsResult = artsResultHTML(r);
      writeSave(s2);
      syncMerit();
      openArts();
    });
  }
  panelRoot.classList.add('open');
}

/* ------------------------------ 妖兽森林：采药 / 遇兽 ------------------------------ */
const BEASTS = [
  { key: 'beast_01', name: '青面獠', danger: 0.0, desc: '一头青面獠从雾里立起来，比人高一个头。它不叫，只是看你。' },
  { key: 'beast_02', kind: 'mist', name: '雾中影', danger: -0.08, desc: '雾里有个影子跟着你走了很久，现在它停下了，挡在路中间。' },
  { key: 'beast_03', name: '独眼魈', danger: 0.06, desc: '独眼魈蹲在石上，一只眼睛比你的脸还大。它在等你先动。' },
  { key: 'beast_04', file: 'beast_04.cut.png', name: '白额虎', danger: 0.12, desc: '白额虎从树后绕出来，脚步很轻。它知道你在哪，你还没看见它。' },
  { key: 'beast_05', file: 'beast_05.cut.png', kind: 'water', name: '青鳞蛟', danger: 0.04, desc: '潭水里浮出一条青鳞蛟，鳞片泛着水光。它在看你，像在掂量。' },
  { key: 'beast_06', file: 'beast_06.cut.png', kind: 'poison', name: '赤背蟾', danger: -0.10, desc: '一只赤背蟾蹲在石上，背上的脓包泛着紫光。它不追人，只是不让你过。' },
  { key: 'beast_07', file: 'beast_07.cut.png', name: '莲尾狐', danger: -0.14, desc: '莲尾狐站在路当中，尾巴尖上开着一朵莲花。它不咬人，只是看你。' },
  { key: 'beast_08', file: 'beast_08.png', kind: 'heavy', name: '负碑龟', danger: 0.16, desc: '负碑龟慢慢转过身子，背上的碑压得石阶都裂了。它比你想象得快。' },
  { key: 'beast_09', name: '血鸦', danger: 0.02, desc: '枯枝上落着一只巨鸦，三只眼睛同时转过来。雾里的声音停了。' },
  { key: 'beast_10', file: 'beast_10.cut.png', kind: 'bone', name: '骨鹿', danger: 0.08, desc: '一头骨鹿立在雾里，角上挂着铃铛，却一点声音也没有。' },
];

/* 扣寿元的提示：左上角「灵墟」下面飘一个「寿元 −N 年」，屏幕边缘泛红。
   和 scenes 页同一套交互；这里没有人物小卡，飘字直接落在左上角。 */
let lifeFxTimer = 0;
let lifeFxTotal = 0;
function lifeFx(n) {
  lifeFxTotal += n;
  clearTimeout(lifeFxTimer);
  lifeFxTimer = setTimeout(() => {
    const total = lifeFxTotal;
    lifeFxTotal = 0;
    if (!total) return;
    const num = document.createElement('div');
    num.className = 'lifefx-num';
    num.textContent = `寿元 −${total} 年`;
    const vig = document.createElement('div');
    vig.className = 'lifefx-vig';
    document.body.append(num, vig);
    setTimeout(() => { num.remove(); vig.remove(); }, 1750);
  }, 320);
}

function saveNow(mut) {
  const cur = readSave();
  const lf = lifeEnsure(cur);
  mut(cur, lf);
  writeSave(cur);
  syncMerit();
  const spent = lifeTakeSpent();
  if (spent) lifeFx(spent);
  return cur;
}

/* 雾里遇到的人：从图库里抽，每份存档固定同一个 */
/* 随机路人：每个地点自己的台词口袋 + 见面礼 */
const WANDER_PLACES = {
  gate: {
    name: '山门', tag: 'wind',
    lines: [
      '「第一次上山？」他把伞往你这边偏了偏，「台阶三千级，慢慢走。」',
      '「别数台阶。数到一半，人会想回头。」',
      '「我在这等了三十年。等谁，忘了。」',
      '「上山的人多，下山的少。你去吧，别回头看。」',
      '「这块牌子上的字是我写的。写的时候手抖，现在看不出来了。」',
    ],
    effect: (c, l) => { c.merit = (c.merit || 0) + 2; return '你听{pr}说了一路山上的事。<br>功德 +2'; },
  },
  plaza: {
    name: '宗门广场', tag: 'old',
    lines: [
      '「测灵石不会说谎，但它只说一半。」老人敲了敲石头。',
      '「你这根骨……有意思。别急着认命。」',
      '「今年第几个了？我记不清了。」',
      '「手放上去别急着拿开。石头认人，比你认它快。」',
      '「测出什么都不算数。算数的是测完之后你做什么。」',
    ],
    effect: (c, l) => { l.wu = (l.wu || 0) + 1; return '{pr}看了你一眼，说了几句不该说的话。<br>悟 +1'; },
  },
  alchemy: {
    name: '炼丹房', tag: 'old',
    lines: [
      '「火候这东西，教不会。烧废九炉，你自己就懂了。」',
      '「别偷我的药。偷了也用不成。」',
      '「三年前我也在这炉前站着。」',
      '「丹成了别急着吃。先闻，闻出苦味就还差两年。」',
      '「炉子比人诚实。它炸，就是你不配。」',
    ],
    effect: (c, l) => { addItem(c, 'herb', 1); return '{pr}塞给你一株药。<br>药 +1'; },
  },
  sword: {
    name: '剑冢', tag: 'cold',
    lines: [
      '「拔不动就别硬拔。剑会记住拔不出它的人。」',
      '「这里的每一柄，都有人拔过。你没看见他们而已。」',
      '「你要选哪一柄？我劝你选最不顺手的那柄。」',
      '「剑有脾气。你握它的时候，它也在挑你。」',
      '「拔不出来就插回去。这不算丢人，硬拔才丢人。」',
    ],
    effect: (c, l) => { c.merit = (c.merit || 0) + 2; return '{pr}在你手背上按了一下。<br>剑气 +2 功德'; },
  },
  realm: {
    name: '后山秘境', tag: 'dark',
    lines: [
      '「你听见水声了吗？——这里没有水。」',
      '「走到第三格就回头。别问为什么。」',
      '「三件信物里有一件是假的。我只能说这么多。」',
      '「水面上的光是假的，水底的才是真的。」',
      '「别数格子。数到第五格，你的脚就不听你了。」',
    ],
    effect: (c, l) => { l.wu = (l.wu || 0) + 1; return '{pr}讲的每一句都像是谜面。<br>悟 +1'; },
  },
  library: {
    name: '藏经阁', tag: 'gentle',
    lines: [
      '「要抄经，先学会磨墨。急不来。」',
      '「架上的书有一半是假的：抄错的，改过的，还有故意写坏的。」',
      '「你手上这卷，我看过了。别翻开。」',
      '「抄经不是抄字。抄的是它为什么这么写。」',
      '「书架上第三层，空着的那格，从前是放《墟》的。」',
    ],
    effect: (c, l) => { l.wu = (l.wu || 0) + 1; return '{pr}替你抄了半页经。<br>悟 +1'; },
  },
  tribulation: {
    name: '渡劫台', tag: 'cold',
    lines: [
      '「站上去之前，先把想说的话说完。」',
      '「我上去过。你猜我为什么还在这？」',
      '「雷不劈人，雷劈的是你身上多余的东西。」',
      '「上去之前，把想说的说完。说完的人才有资格站上去。」',
      '「我替你数过了。今年这天，不合适。」',
    ],
    effect: (c, l) => { l.wu = (l.wu || 0) + 1; return '{pr}替你看了看天色。<br>悟 +1'; },
  },
  forest: {
    name: '迷雾森林', tag: 'wind',
    lines: [
      '「你也走这条道？」{pr}往旁边让了半步，像是怕挡了谁的路。',
      '「别往里走了。里面那东西，不是你能碰的。」说完，{pr}自己却没退。',
      '「我在这儿等一个人。」你问等多久，他说记不清了。',
      '「药要采三株就够，多采的会枯在你手里。」说完就低头拨草。',
      '「宗门在山上，山在云里。你上了山，才知道云里是什么。」',
    ],
    effect: (c, l) => { l.wu = (l.wu || 0) + 1; return '你记下了{pr}说的半句话。<br>悟 +1'; },
  },
};

/* 子场景（藏经阁内殿等）没有独立的奇遇口袋，归到父场景；
   否则 openWander 会把它们兜底成「迷雾森林」，标题和背景对不上 */
const WANDER_ALIAS = { 'library-in': 'library' };

function openWander(place) {
  const p0 = WANDER_ALIAS[place] || place;
  const key = WANDER_PLACES[p0] ? p0 : 'forest';
  const cfg = WANDER_PLACES[key];
  const cur = readSave();
  const lf = lifeEnsure(cur);
  // 同一处地方，几年内不会一直有人；谈过一次之后要歇一阵
  cur.wanderAt = cur.wanderAt || {};
  if (cur.wanderAt[key] && lf.year - cur.wanderAt[key] < 3) {
    showLine('这里暂时没有别人了。过几年再来看看。');
    return;
  }
  // 每次随机抽，只避开"上一位"，同一存档不再固定
  cur.cast = cur.cast || {};
  cur.lastNpc = cur.lastNpc || {};
  const prev = cur.lastNpc[key] || '';
  // 只抽「图真出了」的人（art:true 与 public/assets/npc 里的文件一一对应），
  // 不然抽到没图的，立绘位置就是一块空白
  const list = NPC_POOL.filter((x) => x.art && x.id !== prev);
  const pick = list.length ? list[Math.floor(Math.random() * list.length)] : null;
  const npc = pick ? { id: pick.id, file: pick.file, name: pick.name, gender: pick.gender } : null;
  if (npc) { cur.lastNpc[key] = npc.id; writeSave(cur); }
  // 代词跟着人物性别走（之前一律用"他"）
  const pr = npc && npc.gender === 'f' ? '她' : '他';
  const fem = (t) => String(t).split('其他').join('@@QITA@@').split('他').join('她').split('@@QITA@@').join('其他').split('{pr}').join('她');
  const lines = cfg.lines;
  cur.lastLine = cur.lastLine || {};
  const pool = lines.filter((x) => x !== cur.lastLine[key]);
  const line0 = (pool.length ? pool : lines)[Math.floor(Math.random() * (pool.length || lines.length))];
  cur.lastLine[key] = line0;
  writeSave(cur);
  const line = pr === '她' ? fem(line0) : line0;
  const img = npc
    ? `<img class="npc-art" src="./assets/npc/${npc.file}" alt="${npc.name}" onerror="this.style.display='none'">`
    : '';
  // R-35：全景里的奇遇也走 RPG 视觉小说层：全屏场景（全景留底）+ 立绘 + 左下对话 + 右下签条，
  // 不再是左上角一块无背景文字面板。
  panelBody.innerHTML = `<div class="wd-vn">
    <div class="wd-shade"></div>
    <div class="wd-tag">${cfg.name} · 奇 遇</div>
    <div class="wd-portrait">${img}<div class="wd-pname">${npc ? npc.name : '看不清的人'}</div></div>
    <div class="wd-dialog">
      <div class="wd-kicker">${cfg.name} · 路上有人</div>
      <div class="wd-body" id="w-body">${line}</div>
      <div class="wd-age">你今年 ${lf.year} 岁。</div>
      <div id="w-out" class="wd-out"></div>
    </div>
    <div class="wd-opts" id="w-opts">
      <button class="wd-opt gold" id="w-talk"><i>1</i><b>与${pr}多待一会儿</b><span>折一年 · 听一段话</span></button>
      <button class="wd-opt" id="w-go"><i>2</i><b>点头走开</b></button>
    </div>
  </div>`;
  panelRoot.classList.add('open', 'wander');
  document.body.classList.add('in-wander');
  let talked = false;
  panelBody.querySelector('#w-go').addEventListener('click', closePanel);
  panelBody.querySelector('#w-talk').addEventListener('click', () => {
    if (talked) return; // 一段话只算一次：点完按钮就换掉，不给重复刷功德
    talked = true;
    let msg = '';
    const c2 = saveNow((c, l) => {
      lifeSpend(c, 1);
      msg = cfg.effect(c, l);
      if (pr === '她') msg = fem(msg);
      else msg = String(msg).replace(/\{pr\}/g, '他');
      // 注意：c 是 saveNow 里新读出来的存档对象，写 cur 上的字段不会落盘
      c.wanderAt = c.wanderAt || {};
      c.wanderAt[key] = l.year;
      lifeLog(c, 'meet', `你在${cfg.name}遇见${npc ? npc.name : '一个人'}，听他说了一段话。`);
    });
    const l2 = lifeEnsure(c2);
    const out = document.getElementById('w-out');
    if (out) out.innerHTML = `${msg}<br>今年 ${l2.year} 岁，悟 ${l2.wu || 0}，功德 ${c2.merit || 0}。`;
    // 这段路走完了：把两个选项收掉，只留一个「收起」，避免一直点一直加
    const optsBox = panelBody.querySelector('#w-opts');
    if (optsBox) {
      optsBox.innerHTML = '<button class="wd-opt gold" data-w-close><b>收起</b></button>';
      optsBox.querySelector('[data-w-close]').addEventListener('click', closePanel);
    }
    syncMerit();
    updateYearHud();
  });
}

function openHerb() {
  const st = readSave();
  const lf = lifeEnsure(st);
  panelBody.innerHTML = `<h2>迷雾森林<span>采 药</span></h2>
    <p class="lede">石缝里的药长得比别处精神。摘一株，要弯腰，要抬头看有没有东西在看你。</p>
    <p class="lede" style="opacity:.6">你今年 ${lf.year} 岁，剩 ${lf.span - lf.year} 年。</p>
    <div class="row">
      <button class="btn gold" id="pick-herb">弯一次腰 · 采一株（折一年）</button>
      <button class="btn" data-close2>收起</button>
    </div>
    <div id="herb-out" class="lede" style="color:#e8c98a"></div>`;
  panelRoot.classList.add('open');
  panelBody.querySelector('[data-close2]').addEventListener('click', closePanel);
  document.getElementById('pick-herb').addEventListener('click', () => {
    const cur = saveNow((c, lf2) => {
      addItem(c, 'herb', 1);
      lifeMindDo(c, 'herb', 1);
      lifeSpend(c, 1);
      lifeLog(c, 'deed', '你在迷雾森林采了一株药，抬头的时候，雾里有什么动了一下。');
    });
    const lf2 = lifeEnsure(cur);
    document.getElementById('herb-out').innerHTML =
      `得药一株。袋子：药 ×${lf2.bag.herb} · 兽血 ×${lf2.bag.blood} · 兽皮 ×${lf2.bag.hide} · 兽骨 ×${lf2.bag.bone}<br>你今年 ${lf2.year} 岁。`;
  });
}

function openBeast() {
  const st = readSave();
  const lf = lifeEnsure(st);
  const beast = BEASTS[Math.floor(Math.random() * BEASTS.length)];
  const shenshi = (st.spirit?.traits || []).some((t) => (t.id || t) === 'shenshi');
  const hasSword = !!lf.bag.sword;
  const noEdge = lf.bag.sword === 'wufeng';

  panelBody.innerHTML = `<h2>迷雾森林<span>遇 兽</span></h2>
    <div class="beast-art-wrap"><img class="beast-art${beast.plate ? ' plate' : ''}" src="./assets/beasts/${beast.file || beast.key + '.png'}" onerror="this.style.display='none'" alt="${beast.name}"></div>
    <p class="lede">${beast.desc}</p>
    <p class="lede" style="opacity:.62">你今年 ${lf.year} 岁。身上：符 ×${lf.bag.charm}${hasSword ? ' · 有剑' : ' · 无剑'}。</p>
    <div class="row">
      <button class="btn" id="b-hide">神识躲避 · ${shenshi ? '有神识，更稳' : '五五之数'}</button>
      <button class="btn gold" id="b-sword" ${hasSword ? '' : 'disabled'}>拔剑迎战 · ${hasSword ? (noEdge ? '无锋不杀' : '一剑') : '无剑'}</button>
      ${lf.bag.charm ? '<button class="btn" id="b-charm">掷符退兽 · 耗一张符</button>' : ''}
    </div>
    <div id="beast-out" class="lede" style="color:#e8c98a"></div>`;
  panelRoot.classList.add('open');
  // 兽站进画面里：这一步先让它盯着你，面板只问要不要拔剑
  arena.mount({ meName: lf.name || '无名', foeName: beast.name, kind: beast.kind, portrait: beast.file || `${beast.key}.png`, plate: !!beast.plate, foeText: '它还没动' });
  arena.entrance();
  // 遇兽是强制交互：没做选择之前不能退回舆图
  document.body.classList.add('in-beast', 'modal-lock');

  const roll = (label, ok, text) => {
    const cur = saveNow((c, l) => {
      if (ok) {
        const pool = ['blood', 'hide', 'bone'];
        const it = pool[Math.floor(Math.random() * 3)];
        addItem(c, it, 1 + (Math.random() < 0.35 ? 1 : 0));
        lifeLog(c, 'deed', text);
      } else {
        lifeSpend(c, 2);
      vitals.hurt(c, 12 + Math.round((beast.danger || 0) * 40), `遇${beast.name}`);
        lifeLog(c, 'hurt', text);
      }
    });
    const l2 = lifeEnsure(cur);
    const out = document.getElementById('beast-out');
    if (!out) return;
    out.innerHTML = ok
      ? `${label}成了。你从兽身上取下一份材料。<br>袋子：兽血 ×${l2.bag.blood} · 兽皮 ×${l2.bag.hide} · 兽骨 ×${l2.bag.bone}`
      : `${label}失手了。你被撞下石阶，滚了很远。<br><span style="color:#e0907e">寿元 −2 年</span>，今年 ${l2.year} 岁。`;
  };

  const release = () => {
    document.body.classList.remove('modal-lock');
    const row = document.querySelector('#panel-root .row');
    if (row && !document.getElementById('b-leave')) {
      const b = document.createElement('button');
      b.className = 'btn ghost';
      b.id = 'b-leave';
      b.textContent = '离开';
      b.addEventListener('click', closePanel);
      row.appendChild(b);
    }
  };

  document.getElementById('b-hide').addEventListener('click', () => {
    const p = 0.5 + (shenshi ? 0.25 : 0) + (st.spirit?.purity || 20) * 0.002 - (beast.danger || 0);
    const ok = Math.random() < p;
    roll('躲', ok, '你屏住气，退回雾里。它没有追——或者追了，只是没找到你。');
    if (ok) {
      release();
    } else {
      // 躲不开，只能拔剑
      const out = document.getElementById('beast-out');
      if (out) out.innerHTML += '<br><span style="color:#e0907e">它已经贴上来了——只能拔剑。</span>';
      setTimeout(() => openBattle(beast, { noEdge }), 900);
    }
  });
  document.getElementById('b-charm')?.addEventListener('click', (e) => {
    if (e.currentTarget.disabled) return;
    saveNow((c) => takeItem(c, 'charm', 1));
    roll('掷符', true, '符在半空烧成一张纸灰。它退了。你在灰落下的地方捡到些东西。');
    release();
  });
  document.getElementById('b-sword').addEventListener('click', (e) => {
    if (e.currentTarget.disabled) return;
    openBattle(beast, { noEdge });
  });
}

/* ----------------------------- 斗法（回合制） ----------------------------- */
let B = null;

/* 面板里那一行字：出手当场就写，不等整块重画 */
function say(text) {
  const m = panelBody.querySelector('#bt-msg');
  if (m) m.textContent = text;
}

function pushLog(text) {
  if (!text) return;
  B.log.push(text);
  const box = panelBody.querySelector('#bt-logs');
  if (!box) return;
  box.innerHTML = B.log.slice(-3).map((t) => `<div class="bt-log">${t}</div>`).join('');
}

/* 两个人头顶的血条与随身物：数值口径仍旧是 vitals + battle，这里只搬运 */
function arenaSync(st, lf) {
  const hp = vitals.hpOf(st);
  // 气血见底：整个屏幕边缘开始泛红，提醒"再挨一下就没了"
  const lowRatio = hp / Math.max(1, vitals.hpMax(st));
  document.body.classList.toggle('low-hp', !!B && !B.over && lowRatio <= 0.3);
  arena.sync({
    me: {
      cur: hp,
      max: vitals.hpMax(st),
      text: `气血 ${hp} · 攻 ${battle.playerAtk(st)}`,
      chips: `${B.atkBonus ? `<span>攻 +${B.atkBonus}</span>` : ''}${B.guard ? `<span class="gd">护体 ${B.guard}</span>` : ''}<span>符 ×${lf.bag.charm}</span><span>丹 ×${lf.bag.pill}</span>`,
    },
    foe: {
      cur: B.enemyHp,
      max: B.enemyMax,
      text: `${B.enemyHp} / ${B.enemyMax}`,
      chips: `${B.foe0 > B.foe ? `<span class="gd">它攻 −${B.foe0 - B.foe}</span>` : ''}${B.enemyAtkDown ? `<span class="gd">封灵 −${B.enemyAtkDown}</span>` : ''}${B.enemyMiss ? '<span class="gd">迷踪 · 它必落空</span>' : ''}`,
    },
  });
}

/* battle.act 的神通是按回合轮转的，顺序是 符→阵→丹。
   标签要按同一套顺序算，否则会报出一个这一回合打不出来的名字。 */
function artNow(st) {
  const order = [['fu', '虚符', 'talisman'], ['zhen', '踏阵', 'array'], ['dan', '丹气', 'motes']];
  const learned = order.filter(([id]) => hasPath(st, id));
  if (!learned.length) return null;
  const picked = learned[B.turn % learned.length];
  return { id: picked[0], name: picked[1], variant: picked[2] };
}

/* 袋里掏出来的是哪一类，就用哪一种光效 */
function itemVariant(id) {
  const c = battle.COMBAT_ITEM[id];
  if (!c) return 'talisman';
  if (c.escape) return 'flee';
  if (c.enemyMiss || c.atkDown) return 'array';
  if (c.dmg) return id === 'a_yinlei' ? 'thunder' : 'talisman';
  if (c.heal) return 'motes';
  return 'shield';
}

function beastStat(beast, realm = 0) {
  // 难度曲线：同一个妖兽，境界越高咬得越狠（每境 +0.16 危险度，约 +14 血 / +4 攻）
  const danger = (beast.danger || 0) + realm * 0.16;
  return {
    hp: Math.round(34 + danger * 90),
    atk: Math.round(7 + danger * 26),
  };
}

function openBattle(beast, opt = {}) {
  const st = readSave();
  const lf = lifeEnsure(st);
  const st0 = beastStat(beast, lifeRealmIndex(st));
  B = battle.newBattle({ name: beast.name, hp: st0.hp, atk: st0.atk, portrait: beast.file || `${beast.key}.png`, plate: !!beast.plate, danger: beast.danger || 0 });
  B.beast = beast;
  B.kind = beast.kind;
  B.noEdge = !!opt.noEdge;
  B.foe0 = B.foe; // 记住它原本的战力，好把「踏阵/封灵」削掉的量显示在头顶
  arena.mount({ meName: lf.name || '无名', foeName: beast.name, kind: B.kind, portrait: B.portrait, plate: B.plate });
  arena.entrance();
  document.body.classList.remove('in-beast');
  document.body.classList.add('in-battle', 'modal-lock');
  renderBattle();
}

/* 战斗里可用的东西：从 items 层来，每一件都有具体数值 */
/* 物品小图标：丹一颗、符一张、阵一圈；邪门货偏紫 */
function itemIcon(kind) {
  if (kind === 'pill') {
    return `<svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="8" fill="#b8503c"/>
      <circle cx="12" cy="12" r="8" fill="none" stroke="rgba(255,220,190,.35)" stroke-width="1"/>
      <ellipse cx="9.2" cy="9" rx="2.6" ry="1.9" fill="rgba(255,235,215,.55)"/>
    </svg>`;
  }
  if (kind === 'array') {
    return `<svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="8.4" fill="none" stroke="#c9a86a" stroke-width="1.3"/>
      <circle cx="12" cy="12" r="3.2" fill="none" stroke="rgba(201,168,106,.65)" stroke-width="1"/>
      <path d="M12 3.2v3.4M12 17.4v3.4M3.2 12h3.4M17.4 12h3.4" stroke="#c9a86a" stroke-width="1.1"/>
    </svg>`;
  }
  if (kind === 'dark') {
    return `<svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="6.4" y="3.4" width="11.2" height="17.2" rx="2" fill="#2a1d33" stroke="#8d6bb0" stroke-width="1.2"/>
      <path d="M9.4 7.5h5.2M9.4 12h5.2M9.4 16.5h3.4" stroke="#b98fd6" stroke-width="1.1"/>
    </svg>`;
  }
  if (kind === 'beast') {
    // 兽材：一滴血 + 牙
    return `<svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 4.4c3 4.4 4.6 6.6 4.6 8.6a4.6 4.6 0 0 1-9.2 0c0-2 1.6-4.2 4.6-8.6z" fill="#8f2f2a" stroke="rgba(255,200,180,.35)" stroke-width="1"/>
      <path d="M7.4 19.6l2-2.6 2 2 2-2 2 2.6" fill="none" stroke="#c9a86a" stroke-width="1.2"/>
    </svg>`;
  }
  if (kind === 'spirit') {
    return `<svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="7.4" fill="none" stroke="#c9a86a" stroke-width="1.2"/>
      <circle cx="12" cy="12" r="2.6" fill="#e8c98a" opacity=".85"/>
      <circle cx="12" cy="12" r="11" fill="none" stroke="rgba(232,201,138,.2)" stroke-width="1"/>
    </svg>`;
  }
  // 符
  return `<svg viewBox="0 0 24 24" aria-hidden="true">
    <rect x="6.6" y="3.4" width="10.8" height="17.2" rx="1.6" fill="#e6d5a6" stroke="#b8482f" stroke-width="1.2"/>
    <path d="M10 7.6h4M10 12h4M10 16.4h2.6" stroke="#b8482f" stroke-width="1.1"/>
  </svg>`;
}

function bagRows(st) {
  const list = battle.battleItems(st);
  if (!list.length) return '<div class="bag-row off"><span>袋里没有能在斗法里用的东西。</span></div>';
  return list.map((it) => `<div class="bag-row" data-use="item:${it.id}">
      <i class="bag-ico">${itemIcon(it.kind)}</i>
      <b>${it.name}</b><em>×${it.n}</em><span>${(it.note || '').replace(/^[^：]*：/, '')}</span></div>`).join('');
}

/* 战斗结束的结算画面：赢了/打输/遁走/认输都走这里 */
function renderBattleEnd() {
  // 结算必须写在 saveNow 递进来的那份活存档上：以前是 battle.settle(readSave(), B) + saveNow(()=>{})，
  // 兽血/兽皮/悟+1/折寿三年全落在一个马上被丢掉的临时对象里，一样都存不下来。
  let lines = [];
  saveNow((c) => { lines = battle.settle(c, B); lifeMindDo(c, 'battle', 1); });
  const win = B.over === 'win';
  const stNow = readSave();
  const realmName = (lifeRankOf(stNow) || {}).name || '练气';
  // 同一个结局，不同境界说不同的话——炼气的时候看不到"回首"，化神的时候不该再喊疼
  const WIN_LINES = {
    练气: ['雾散了一点。你站在原地，听自己喘气的声音慢慢平下来。',
           '你把剑在袖子上擦了擦。手还在抖，但已经握得住了。',
           '它倒下去的时候没有声音。山里的夜又合上了。'],
    筑基: ['你收剑的时候，衣角上还挂着一片雾。',
           '这一夜又过去了。山里的东西认得你了，下次会绕开。',
           '你数了数身上的伤，比上回少了两处。'],
    金丹: ['剑没有出鞘。它自己退的。',
           '你站在原地没动，雾先散了。',
           '山里的东西已经学会不挡你的路。'],
  };
  const winLine = (WIN_LINES[realmName] || WIN_LINES.筑基)[B.turn % 3];
  const lfNow = lifeEnsure(stNow);
  const nextHint = !lfNow.bag?.pill && !stNow.done?.alchemy && !(lfNow.alchemy && lfNow.alchemy.crafts > 0)
    ? '炼丹房那边的炉子还温着——药不够的话，先在林子里采两株。'
    : !stNow.done?.sword
      ? '剑冢的石中剑还插着。它动过一下，你没去看。'
      : '雾更浓了。往深处走，会遇到别的东西。';
  const noteRe = /折寿|丢了|丢一件|没取|什么都没/;
  const penal = (lines || []).filter((t) => noteRe.test(t));
  const gains = (lines || []).filter((t) => !noteRe.test(t));
  const loot = gains.map((t) => {
    const m = /^(.*?)\s*[×x]\s*(\d+)$/.exec(t);
    const name = m ? m[1] : t;
    const n = m ? m[2] : '';
    const icon = /药|丹/.test(name) ? 'pill' : /符|阵/.test(name) ? 'charm' : /血|皮|骨|牙|角/.test(name) ? 'beast' : 'spirit';
    return `<div class="bt-loot"><i class="bag-ico">${itemIcon(icon)}</i><b>${name}</b>${n ? `<em>×${n}</em>` : ''}</div>`;
  }).join('');
  panelBody.innerHTML = `<h2>斗 法<span>${B.name}</span></h2>
    <div class="bt-result ${B.over}">
      <div class="bt-verdict">${win ? '它倒了。' : B.over === 'lose' ? '你被抬了回去。' : B.surrender ? '你认了输。' : '你退了出去。'}</div>
      <div class="bt-flavor">${penal.length ? penal.join('　') + '　' : ''}${
        win ? winLine : '这一夜你没能过去。醒来的时候，天已经亮了。'
      }</div>
      <div class="bt-loot-row">${loot || '<div class="bt-loot"><b>什么都没留下</b></div>'}</div>
      <div class="bt-meta">${realmName} · 道行 ${lifeDaoOf(stNow)} · 第 ${lfNow.year} 年</div>
      <div class="bt-hint">${nextHint}</div>
    </div>
    <button class="btn" data-close3>收 起</button>`;
  panelBody.querySelector('[data-close3]').addEventListener('click', () => {
    syncMerit();
    closePanel();
  });
}

function renderBattle(msg) {
  const st = readSave();
  const lf = lifeEnsure(st);
  const art = artNow(st);
  panelBody.innerHTML = `<h2>斗 法<span>${B.name}</span></h2>
    <div id="bt-logs">${B.log.slice(-3).map((t) => `<div class="bt-log">${t}</div>`).join('')}</div>
    <div class="bag-pop" id="bag-pop" hidden>${bagRows(st)}<div class="bag-back" id="bag-back">‹ 返回</div></div>
    <div id="bt-msg" class="lede" style="color:#e8c98a;min-height:20px">${msg || (B.turn === 0 ? '它盯着你。' : '')}</div>
    ${B.over ? '' : `<div class="row bt-acts">
      <button class="btn gold" id="bt-sword">剑击</button>
      ${art
        ? `<button class="btn" id="bt-art">神通 · ${art.name}</button>`
        : '<button class="btn" disabled title="去炼丹房学一门手艺（丹道 / 制符，新法不靠师承）">神通 · 未学</button>'}
      <button class="btn" id="bt-bag">储物袋 · 符${lf.bag.charm} 丹${lf.bag.pill}</button>
      <button class="btn" id="bt-flee" title="成了也得留点东西：袋里有材料丢一件，没有就折寿一年">遁走</button>
    </div>`}
    ${B.over ? `<div class="bt-end">${B.over === 'win' ? '你赢了。' : B.over === 'lose' ? '你倒下了。' : '你退了出去。'}</div>
      <button class="btn gold" id="bt-done">收 起</button>` : ''}
    ${B.over ? '' : '<button class="btn ghost" data-close2 title="弃战：折寿 2 年，袋里有材料再丢一件">认输退出</button>'}`;
  panelRoot.classList.add('open');
  arenaSync(st, lf);

  panelBody.querySelector('[data-close2]')?.addEventListener('click', () => {
    if (!B.over) {
      B.over = 'flee';
      B.surrender = true;
      B.log.push('你弃了这一局。');
    }
    // 认输必须当场结算——以前这里直接关面板，什么都不记，等于白逃
    renderBattleEnd();
  });

  if (B.over) {
    panelBody.querySelector('#bt-done')?.addEventListener('click', renderBattleEnd);
    return;
  }

  const acts = panelBody.querySelector('.bt-acts');
  let busy = false;

  /* 出手：先演动作，把结算压在命中那一帧的 at() 里——
     数字、血条、存档都在撞上的那一刻才变，这才是打击感的全部来源。 */
  const use = async (kind) => {
    if (busy || B.over) return;
    busy = true;
    acts?.classList.add('wait');
    const isItem = kind.startsWith('item:');
    const key = isItem ? kind.slice(5) : kind;
    // 剑击三式轮着来：横斩 / 斜劈 / 突刺（一直同一个动作，三回合就看腻了）
    let variant = ['melee', 'melee2', 'melee3'][(B.turn || 0) % 3];
    if (isItem) variant = itemVariant(key);
    else if (kind === 'art') variant = artNow(readSave())?.variant || 'talisman';
    else if (kind === 'fu') variant = 'talisman';
    else if (kind === 'dan') variant = 'motes';
    else if (kind === 'flee') variant = 'flee';

    try {
      await arena.perform(variant, () => {
        const st2 = readSave();
        const m = isItem ? battle.useBattleItem(st2, B, key) : battle.act(st2, B, kind);
        writeSave(st2);
        arenaSync(st2, lifeEnsure(st2));
        pushLog(m.text);
        if (kind === 'flee') sfx.flee();
        else if (m.heal) sfx.heal();
        else if (m.dmg) sfx.slash();
        else if (kind === 'art') sfx.thud(0.7);
        else sfx.talisman();
        return m;
      });

      if (B.over === 'win') {
        await arena.fall('foe');
        arena.stamp('胜', 'win');
        sfx.victory();
        if (B.beast && B.beast.key) codex.record(readSave(), 'beasts', B.beast.key);
        saveNow(() => {});
        renderBattle();
        return;
      }
      if (B.over) {           // 遁走成功，或用了遁符
        saveNow(() => {});
        renderBattle();
        return;
      }
      if (variant === 'flee') {
        await arena.back();   // 没走脱：人还得转回来，重新面对它
        say('没能走脱。');
      }

      sfx.roar(0.85);
      await arena.foeStrike(() => {
        const st3 = readSave();
        const r = battle.enemyTurn(st3, B);
        writeSave(st3);
        arenaSync(st3, lifeEnsure(st3));
        pushLog(r.text);
        if (r.dmg) sfx.thud(1);
        return {
          dmg: r.dmg,
          dead: r.dead,
          blocked: !r.dmg && /护体/.test(r.text),
          missed: !r.dmg && /扑了个空/.test(r.text),
        };
      }, { combo: (B.turn + 1) % 3 === 0 });

      saveNow(() => {});
      if (B.over === 'lose') {
        await arena.fall('me');
        arena.stamp('败', 'lose');
        sfx.defeat();
        renderBattle('你倒下了。');
        return;
      }
      renderBattle();
    } finally {
      busy = false;
    }
  };

  const actBtn = (id, kind) => {
    panelBody.querySelector(id)?.addEventListener('click', () => use(kind));
  };
  actBtn('#bt-sword', 'sword');
  actBtn('#bt-art', 'art');
  actBtn('#bt-flee', 'flee');
  const bagPop = panelBody.querySelector('#bag-pop');
  const panelEl = panelBody.closest('.panel') || panelBody;
  const toggleBag = (open) => {
    if (!bagPop) return;
    bagPop.hidden = !open;
    panelEl.classList.toggle('bag-open', open);
  };
  panelBody.querySelector('#bt-bag')?.addEventListener('click', () => toggleBag(true));
  panelBody.querySelector('#bag-back')?.addEventListener('click', () => toggleBag(false));
  bagPop?.querySelectorAll('[data-use]').forEach((el) => {
    el.addEventListener('click', () => {
      const kind = el.dataset.use;
      toggleBag(false);
      use(kind);
    });
  });
}

const obsKeyOf = (s) => `pano_${PANO}_${s.id}`;
let spotEls = [];
function buildSpots() {
  spotEls.forEach((s) => s.el.remove());
  spotEls = SPOTS.map((s) => {
    const el = document.createElement('div');
    el.className = 'spot';
    el.innerHTML = `<div class="dot"></div><div class="lab">${s.label}</div>`;
    let seen = true;
    if (s.act === 'say') {
      try { seen = !!observe.seenAt(saved, obsKeyOf(s)); } catch { seen = true; }
    }
    return { def: s, el, dir: dirOf(s.lon, s.lat), egg: s.act === 'say', seen, sx: -9999, sy: -9999, tier: '' };
  });
  spotEls.forEach((s) => spotsLayer.appendChild(s.el));
}
buildSpots();
function refreshSpots() { SPOTS = spotsFor(PANO); buildSpots(); }

const v3 = new THREE.Vector3();
const camDir = new THREE.Vector3();
/* 三级：正对（约 16° 内）才可点；偏一些只剩一点微光；再远只有一粒光 */
const NEAR_COS = Math.cos(0.28);
const MID_COS = Math.cos(0.66);
function updateSpots() {
  const w = innerWidth, h = innerHeight;
  camDir.copy(dirOf(view.lon, view.lat));
  for (const s of spotEls) {
    v3.copy(s.dir).multiplyScalar(10).project(camera);
    const behind = v3.z > 1;
    const sx = (v3.x * 0.5 + 0.5) * w;
    const sy = (-v3.y * 0.5 + 0.5) * h;
    s.el.style.left = `${sx}px`;
    s.el.style.top = `${sy}px`;
    s.sx = sx;
    s.sy = sy;
    let tier = '';
    if (!behind) {
      const cos = camDir.dot(s.dir);
      tier = cos > NEAR_COS ? 'near' : cos > MID_COS ? 'mid' : 'far';
    }
    s.tier = tier;
    let cls = tier ? `spot ${tier}` : 'spot';
    if (s.egg) cls += s.seen ? ' seen' : ' unseen';
    if (s.el.className !== cls) s.el.className = cls;
  }
}

/* ----------------------------- 交互动作 ----------------------------- */
const fog = document.getElementById('fog');
function fogTo(fn) {
  fog.classList.add('in');
  setTimeout(fn, 760);
  setTimeout(() => fog.classList.remove('in'), 1600);
}

const panelRoot = document.getElementById('panel-root');
const panelBody = document.getElementById('panel-body');
function closePanel() {
  panelRoot.classList.remove('open', 'wander');
  panelBody.className = 'panel'; // 命簿会把面板改宽，关掉时还原
  document.body.classList.remove('in-battle', 'in-beast', 'modal-lock', 'in-wander');
  arena.unmount();
}
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  // 遇兽/斗法期间不能靠 Esc 逃掉
  if (document.body.classList.contains('modal-lock')) return;
  closePanel();
});

function onSpot(s) {
  panoSfx(s.act === 'enter' ? 'enter' : 'click');
  if (s.act === 'goPano') {
    flushSaveFromDisk();
    location.href = `./panorama.html?pano=${encodeURIComponent(s.to)}`;
    return;
  }
  if (s.act === 'learn') {
    openLearn();
    return;
  }
  if (s.act === 'slot') {
    artsResult = null;
    openArts();
    return;
  }
  if (s.act === 'wander') {
    openWander(PANO);
    return;
  }
  if (s.act === 'beast') {
    openBeast();
    return;
  }
  if (s.act === 'herb') {
    openHerb();
    return;
  }
  if (s.act === 'panel') {
    // 案前的事就地办：全景留在底下，账本面板以覆盖层盖上来，不再跳去平面页
    openEmbedPanel(s.to);
    return;
  }
  if (s.act === 'spirit') {
    openSpirit();
    return;
  }
  if (s.act === 'say') {
    const cur = readSave();
    const r = observe.see(cur, obsKeyOf(s), s.label);
    if (r.first) {
      const hit = spotEls.find((x) => x.def === s); if (hit) hit.seen = true;
      writeSave(cur);
      syncMerit();
      showLine(`${s.text || ''}　　·　　${r.notes.join(' · ')}`);
    } else {
      showLine(s.text || '');
    }
    return;
  }
  if (s.act === 'enter') {
    flushSaveFromDisk();
    const dest = FIRST
      ? `./scenes.html?first=1${REPLAY_PROLOGUE ? '&prologue=1' : ''}`
      : './scenes.html?scene=map';
    fogTo(() => { location.href = dest; });
    return;
  }
  if (s.act === 'lookBack') {
    view.tLon = -0.55; view.tLat = -0.26;
    return;
  }
  if (s.act === 'cloud') {
    view.tLon = 1.5; view.tLat = -0.12;
    return;
  }
}

/* ----------------------------- 入场动画 ----------------------------- */
const introEl = document.getElementById('intro');
const video = document.getElementById('intro-video');
const narrationEl = document.getElementById('narration');
const titleEl = document.getElementById('intro-title');
const skipBtn = document.getElementById('intro-skip');
const genderGate = document.getElementById('gender-gate');
/* 字幕是叙事的一部分，不允许隐藏；只允许关掉配音 */
settings.noNarration = false;

const LINES_A = [
  { t: 150, text: '三年了。' },
  { t: 2620, text: '翻过九十九座山，' },
  { t: 5620, text: '终于站在这条石阶底下。' },
];
const LINES_B = [
  { t: 200, text: '他们都说是假的。' },
  { t: 3950, text: '可山风里，确实有松香与钟声。' },
  { t: 7850, text: '原来世上，真有修仙宗门。' },
];

/* 旁白配音：用系统语音念，压低音高、放慢，听起来像有人在很远的地方说话。
   没有可用语音、或用户关了旁白，就只留字幕（不会报错，也不会卡住动画）。 */
let voice = null;
function pickVoice() {
  try {
    if (!('speechSynthesis' in window)) return null;
    const list = window.speechSynthesis.getVoices() || [];
    const zh = list.filter((v) => /^zh|Chinese|中文/i.test(v.lang || ''));
    const low = zh.find((v) => /(Yunxi|Yunyang|Yunjian|Kangkang|Yunfeng|云希|云扬|云健|云枫)/i.test(v.name || ''));
    return low || zh[0] || null;
  } catch { return null; }
}
function speak(text) {
  if (settings.noNarration || settings.voiceNarration === false) return;
  try {
    if (!('speechSynthesis' in window)) return;
    voice = voice || pickVoice();
    const u = new SpeechSynthesisUtterance(text);
    if (voice) u.voice = voice;
    u.lang = 'zh-CN';
    u.rate = 0.82;     // 慢一点
    u.pitch = 0.55;    // 压低 → 沉
    u.volume = 1;
    window.speechSynthesis.speak(u);
  } catch { /* 没语音就只留字幕 */ }
}

/* 预生成配音（assets/voice/intro-*.mp3，AI 低沉男声）：文件在就播文件，
   缺失/播放失败记住并回退系统语音——线上没传音频时表现与从前一致。 */
let voicing = null;            // 正在播的配音 <audio>
let voiceFilesMissing = false;

/* 浏览器不给手势就不放声音：先记着，等第一下点击再补播，别退回机器人音 */
const voiceRetry = [];
let voiceHintEl = null;
function showVoiceHint() {
  if (voiceHintEl) return;
  voiceHintEl = document.createElement('div');
  voiceHintEl.textContent = '点一下，声音才会出来';
  voiceHintEl.style.cssText = 'position:fixed;left:50%;bottom:64px;transform:translateX(-50%);z-index:9998;font-size:11.5px;letter-spacing:.24em;color:rgba(240,226,200,.62);background:rgba(6,9,14,.62);border:1px solid rgba(232,201,138,.28);border-radius:2px;padding:8px 14px;pointer-events:none;transition:opacity .5s';
  document.body.appendChild(voiceHintEl);
}
function wakeVoice() {
  ambArmed = true;
  if (inIntro()) { try { ambientStart(); } catch { /* ignore */ } }
  const q = voiceRetry.splice(0);
  if (q.length) {
    q.forEach((f) => f());
    if (voiceHintEl) { voiceHintEl.style.opacity = '0'; setTimeout(() => voiceHintEl && voiceHintEl.remove(), 600); voiceHintEl = null; }
  }
}
document.addEventListener('pointerdown', wakeVoice, { once: true });
document.addEventListener('keydown', wakeVoice, { once: true });
 // 404 过一次就不再反复请求
function volMul() {
  return audioLevels().sfx;
}
/* R-21 H3：旁白 0.70 + 环境音 0.30，两条上限相加 ≤ 总音量，避免叠音爆音。 */
const INTRO_VOICE_GAIN = 0.70;
const INTRO_AMB_GAIN = 0.30;
function playVoice(file, fallbackText) {
  if (settings.voiceNarration === false) return; // 用户关了旁白
  if (volMul() <= 0) return;
  if (voiceFilesMissing) { speak(fallbackText); return; }
  try {
    if (voicing) voicing.pause();
    const a = new Audio(`./assets/voice/${file}.mp3`);
    a.volume = Math.min(1, INTRO_VOICE_GAIN * volMul());
    const back = () => {   // 没有这个文件：回退系统语音
      if (a === voicing) voicing = null;
      voiceFilesMissing = true;
      speak(fallbackText);
    };
    const blocked = (err) => {   // 还没有用户手势：先记下，等第一下点击补播
      if (err && err.name === 'NotAllowedError') {
        voiceRetry.length = 0;
        voiceRetry.push(() => playVoice(file, fallbackText));
        showVoiceHint();
        return;
      }
      back();
    };
    a.onerror = back;
    voicing = a;
    const p = a.play();
    if (p && p.catch) p.catch(blocked);
  } catch {
    voiceFilesMissing = true;
    speak(fallbackText);
  }
}

/* 背景环境音（assets/voice/intro-amb.mp3，山风+远钟）：循环、低音量。
   浏览器要用户手势才放声音，所以挂在第一次点击上补启动。 */
let amb = null;
let ambArmed = false;
/* 入场动画还在放吗？山风与钟声只属于这一段路 */
function inIntro() {
  return !ended && !!introEl && introEl.style.display !== 'none';
}

function ambientStart() {
  if (settings.sound === false || audioLevels().sfx <= 0) return;
  if (!inIntro()) return;
  if (!ambArmed) {   // 等第一次交互再真正出声
    const arm = () => {
      document.removeEventListener('pointerdown', arm);
      document.removeEventListener('click', arm);
      ambArmed = true;
      ambientStart();
    };
    document.addEventListener('pointerdown', arm);
    document.addEventListener('click', arm);
    return;
  }
  try {
    if (!amb) { amb = new Audio('./assets/voice/intro-amb.mp3'); amb.loop = true; }
    amb.volume = Math.min(1, INTRO_AMB_GAIN * volMul());
    const p = amb.play();
    if (p && p.catch) p.catch(() => { /* 没文件或被拦就安静 */ });
  } catch { /* 没这个文件就静音开场 */ }
}
function ambientStop() { try { if (amb) amb.pause(); } catch { /* ignore */ } }

/* 设置变化（总音量/音效音量/静音/旁白）时，正在播的环境声与旁白立刻跟随。 */
subscribeAudioSettings(() => {
  const lv = audioLevels();
  if (amb) amb.volume = Math.min(1, INTRO_AMB_GAIN * lv.sfx);
  if (voicing) voicing.volume = Math.min(1, INTRO_VOICE_GAIN * lv.sfx);
});

function hush() {
  try { window.speechSynthesis.cancel(); } catch { /* ignore */ }
  try { if (voicing) { voicing.pause(); voicing = null; } } catch { /* ignore */ }
  ambientStop();
}
try { window.speechSynthesis && (window.speechSynthesis.onvoiceschanged = () => { voice = pickVoice(); }); } catch { /* ignore */ }

let timers = [];
let ended = false;

function clearTimers() { timers.forEach(clearTimeout); timers = []; }

function narrate(lines, offset = 0, vkey = '') {
  clearTimers();
  lines.forEach(({ t, text }, i) => {
    timers.push(setTimeout(() => {
      narrationEl.textContent = text;
      narrationEl.classList.add('on');
      /* 一段只放一条录音（在 playA/playB 里起），字幕只负责显示，避免三句互相压住 */
    }, t + offset));
  });
  timers.push(setTimeout(() => narrationEl.classList.remove('on'), (lines[lines.length - 1].t) + 2600));
}

let watchdog = null;

// 浏览器可能拦截自动播放：卡住就提示点击，别让用户对着黑屏发呆
function ensurePlaying() {
  clearTimeout(watchdog);
  watchdog = setTimeout(() => {
    if (ended) return;
    if (video.currentTime < 0.35) showTap();
  }, 1600);
}

let introTapWaiting = false;

function showTap() {
  clearTimeout(watchdog);
  if (ended) return;
  introTapWaiting = true;
  const tap = document.getElementById('intro-skip');
  if (tap) tap.textContent = '点击开始 ›';
}

function resumeIntroVideo() {
  if (!introTapWaiting || ended) return;
  introTapWaiting = false;
  const p = video.play();
  const ok = () => {
    const tap = document.getElementById('intro-skip');
    if (tap) tap.textContent = '跳过 ›';
    ensurePlaying();
  };
  if (p && p.then) p.then(ok).catch(() => showTap());
  else ok();
}

video.addEventListener('playing', () => {
  introTapWaiting = false;
  const tap = document.getElementById('intro-skip');
  if (tap) tap.textContent = '跳过 ›';
});

function playA() {
  video.src = './assets/video/intro-a.mp4';
  video.currentTime = 0;
  try { video.playbackRate = 0.97; } catch { /* ignore */ }
  const p = video.play();
  if (p && p.catch) p.catch(() => showTap());
  ensurePlaying();
  ambientStart();
  playVoice('intro-a-full', LINES_A.map((l) => l.text).join(''));
  narrate(LINES_A, 0, '');
}

function playB() {
  video.src = './assets/video/intro-b.mp4';
  video.currentTime = 0;
  try { video.playbackRate = 0.835; } catch { /* ignore */ }
  const p = video.play();
  if (p && p.catch) p.catch(() => showTap());
  ensurePlaying();
  ambientStart();
  playVoice('intro-b-full', LINES_B.map((l) => l.text).join(''));
  narrate(LINES_B, 0, '');
  titleEl.classList.remove('on');
}

/* 卡帧守卫：视频解码卡住（低端机/无头浏览器）时也把动画走完，不让用户对着静止画面 */
let lastCT = -1;
let stallTicks = 0;
/* 只有真的开始播了，才允许卡帧守卫推进；否则连一次都没点，守卫会把 A 段直接跳掉 */
let introStarted = false;
const stallGuard = setInterval(() => {
  if (!introStarted) return;
  if (ended || introEl.style.display === 'none') { clearInterval(stallGuard); return; }
  if (genderGate && genderGate.classList.contains('on')) return; // 还没开始播，别把卡帧守卫算上
  const ct = video.currentTime;
  // 慢网还没有可播放数据时继续等，不把“加载中”误判成卡帧。
  if (video.readyState < 3) {
    stallTicks += 1;
    lastCT = ct;
    // 弱网/解码失败也不能永远黑屏：约 10 秒还没可播数据就跳到问名，别把人堵在开场遮罩里
    if (stallTicks >= 12) { stallTicks = 0; endIntro(); }
    return;
  }
  if (Math.abs(ct - lastCT) < 0.02) {
    stallTicks += 1;
    if (stallTicks >= 4) { // 约 3.2 秒没动
      stallTicks = 0;
      if (stageNo === 0) { stageNo = 1; playB(); } else { endIntro(); }
    }
  } else {
    stallTicks = 0;
    lastCT = ct;
  }
}, 800);

let stageNo = 0;
video.addEventListener('ended', () => {
  if (ended) return;
  if (stageNo === 0) { stageNo = 1; playB(); return; }
  endIntro();
});
video.addEventListener('error', () => { if (!ended) endIntro(); });

function endIntro() {
  if (ended) return;
  if (genderGate && genderGate.classList.contains('on')) return; // 还没定下你是谁，不许跳过
  ended = true;
  clearTimeout(watchdog);
  clearTimers();
  hush();
  narrationEl.classList.remove('on');
  introEl.classList.add('gone');
  try { video.pause(); } catch { /* ignore */ }
  setTimeout(() => { introEl.style.display = 'none'; }, 1300);
  kickBgm();
  // 先看路，再写名：视频走完之后才翻开命簿
  if (gateAfterIntro) { gateAfterIntro = false; setTimeout(showGate, 500); return; }
  scheduleMeet();
}

/* 进场起 BGM（浏览器要手势，第一次点屏幕/按键补启动）。
   W7-C2：山门/广场/藏经阁→山门；后山/雾林→后山；渡劫台→渡劫。 */
function panoBgmScene() {
  if (PANO === 'tribulation') return 'tribulation';
  if (PANO === 'forest' || PANO === 'realm' || PANO === 'realm-2') return 'backhill';
  return 'gate';
}
function kickBgm() {
  if (inIntro()) return;   // 入场只留环境音与旁白，CG 结束后再起日常曲
  if (bgm.playing()) return;
  if (audioLevels().music <= 0) return;
  bgm.start({ scene: panoBgmScene(), pick: settings.bgmPick || 'random' });
}
window.addEventListener('pointerdown', kickBgm);
window.addEventListener('touchstart', kickBgm, { passive: true });
window.addEventListener('keydown', kickBgm);

/* 随机奇遇：进入一个地点后，有一定概率遇到一个从图库里随机抽的路人 */
let meetDone = false;
function scheduleMeet() {
  if (meetDone) return;
  meetDone = true;
  const delay = 2600 + Math.random() * 4200;
  setTimeout(() => {
    // 没有独立奇遇口袋的地点（百宝阁/符山/阵眼等）不刷随机路人：
    // 否则 openWander 会兜底成「迷雾森林」，在店里弹出森林奇遇
    if (!WANDER_PLACES[PANO]) return;
    if (document.getElementById('panel-root')?.classList.contains('open')) { meetDone = false; return; }
    if (Math.random() > 0.5) return;            // 约一半概率
    openWander(PANO);
  }, delay);
}

skipBtn.addEventListener('click', () => {
  if (introTapWaiting) { resumeIntroVideo(); return; }
  endIntro();
});
document.addEventListener('click', () => { if (introTapWaiting) resumeIntroVideo(); });
document.addEventListener('keydown', (e) => {
  if (!ended && ['Escape', ' ', 'Enter'].includes(e.key)) endIntro();
});

/* 开场标题的计时挪进 startIntro()：定下性别之前，动画不排期 */

if (!IS_GATE) {
  introEl.style.display = 'none';
  ended = true;
  const hint = document.getElementById('hint');
  if (hint) hint.textContent = '拖动 · 环视此景';
  // 全景也是「去过那儿」：让 visit_* 的心事在走全景时也能推进（只对已有存档生效）
  try {
    const pv = PANO === 'library-in' ? 'library' : PANO === 'realm-2' ? 'realm' : PANO;
    if (pv && pv !== 'gate' && localStorage.getItem(SAVE_KEY)) {
      saveNow((c) => { lifeMindDo(c, 'visit_' + pv, 1); });
    }
  } catch { /* 没存档/隐私模式：不拦着看景 */ }
  // 顶部小字改成这个地点的名字
  const NAMES = {
    plaza: '宗门广场', alchemy: '炼丹房', sword: '剑冢', realm: '后山秘境',
    tribulation: '渡劫台', library: '藏经阁', 'library-in': '藏经阁 · 内殿',
    forest: '迷雾森林', fu: '符山 · 朱砂崖', zhen: '阵眼 · 旧阵窟', shop: '百宝阁',
  };
  const sub = document.querySelector('#hud .brand-en, #hud .hud-sub, header .sub');
  const cn = NAMES[PANO];
  if (cn) {
    document.querySelectorAll('.brand-en').forEach((el) => { el.textContent = 'LINGXU · ' + cn; });
  }
  // 加一个「回舆图」入口，方便从地图进来再回去
  const back = document.createElement('a');
  back.href = './scenes.html?scene=map';
  back.className = 'back-map';
  back.textContent = '‹ 回舆图';
  document.body.appendChild(back);
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    // 面板开着就先关面板
    const pr = document.getElementById('panel-root');
    if (pr && pr.classList.contains('open')) { pr.classList.remove('open'); return; }
    location.href = './scenes.html?scene=map';
  });
}
function startIntro() {
  introStarted = true;
  setTimeout(() => titleEl.classList.add('on'), 1200);
  setTimeout(() => { if (!ended && stageNo === 1) titleEl.classList.remove('on'); }, 11500);
  playA();
}

/** 入场第一道门：写进命簿，一世不改。用 lifeEnsure 补全存档，别把不完整的 life 写回去 */
function setNameGender(name, g) {
  try {
    const st = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
    const lf = lifeEnsure(st);
    lf.gender = g;
    lf.name = (name || '').trim().slice(0, 6) || (g === '女' ? '无名' : '无名');
    writeSave(st);
    saved = st;
  } catch { /* 隐私模式忽略 */ }
}

function needGender() {
  /* R-31 A-04：性别+昵称提前到进宗之前——新开一世（?first=1）也在全景页的入场之后问，
     写完存进命簿再叩门入宗；scenes 首局漏斗看到已有性别/名字就不再弹身份层。 */
  if (!IS_GATE || !genderGate) return false;
  const lf = saved && saved.life;
  const g = lf && lf.gender;
  return g !== '男' && g !== '女';
}

/* 重来一世（?intro=1）：无视"跳过开场"的设置，从第一段动画重走一遍 */
const FORCE_INTRO = qs.get('intro') === '1';
/* ?intro=1：这一遍必须能看到字幕、听到旁白——别让设置里的开关把重看也关掉 */
if (FORCE_INTRO) {
  introStarted = false;
  settings.noNarration = false;
  settings.voiceNarration = true;
  settings.skipIntro = false;
  if (narrationEl) narrationEl.style.display = '';
  /* 重看入场：命簿要重新出现，所以把上一次写下的名字与性别清空 */
  try {
    const st0 = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
    const lf0 = lifeEnsure(st0);
    lf0.gender = '';
    lf0.name = '';
    writeSave(st0);
    saved = st0;
  } catch { /* ignore */ }
  writeSettingsNow(settings);
  try { console.log('[灵墟] 入场重看：字幕', !settings.noNarration, '旁白', settings.voiceNarration); } catch { /* ignore */ }
}

/* 重置入口：?reset=1 —— 清掉这一世的存档（不回滚遗物），再看一遍完整的入场 */
if (qs.get('reset') === '1') {
  try { localStorage.removeItem('lingxu.save.v1'); } catch { /* ignore */ }
  const clean = location.pathname + (qs.get('reset') === '1' && location.hash ? location.hash : '');
  location.replace(clean || './panorama.html');
}

const skipVideo = !FORCE_INTRO && (qs.get('nointro') === '1' || !IS_GATE || !!settings.skipIntro);

/* 命簿挪到入场视频之后：先让人看见山门，再问他是谁。
   顺序反了会让人以为"没有入场视频"——这正是玩家报上来的问题。 */
let gateAfterIntro = false;
function showGate() {
  if (!genderGate) { finishIntroAll(); return; }
  /* 命簿原本挂在 #intro 里面，入场结束把 #intro 一藏，它跟着一起消失（只闪一下）。
     挪到 body 上、改成 fixed，入场收不收都盖在屏幕上。 */
  if (genderGate.parentElement !== document.body) {
    genderGate.style.position = 'fixed';
    genderGate.style.zIndex = '9998';
    document.body.appendChild(genderGate);
  }
  genderGate.classList.add('on');
  const input = genderGate.querySelector('#gg-input');
  const go = genderGate.querySelector('#gg-go');
  let picked = '';
  /* 上一次写在命簿上的，先填回来 */
  try {
    const lf0 = (saved && saved.life) || {};
    if (lf0.gender === '男' || lf0.gender === '女') {
      picked = lf0.gender;
      genderGate.querySelectorAll('[data-gender]').forEach((b) => b.classList.toggle('on', b.dataset.gender === picked));
    }
    if (input && lf0.name && lf0.name !== '无名') input.value = lf0.name;
  } catch { /* ignore */ }
  const refresh = () => { if (go) go.disabled = !picked; };
  refresh();
  genderGate.querySelectorAll('[data-gender]').forEach((btn) => {
    btn.addEventListener('click', () => {
      picked = btn.dataset.gender;
      genderGate.querySelectorAll('[data-gender]').forEach((b) => b.classList.toggle('on', b === btn));
      refresh();
    });
  });
  if (input) {
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && picked) go?.click(); });
  }
  go?.addEventListener('click', () => {
    if (!picked) return;
    setNameGender(input ? input.value : '', picked);
    finishIntroAll();
  });

  // 重来一世：抹掉这一世的存档，回到入场动画，从头再走
  const again = genderGate.querySelector('#gg-again');
  again?.addEventListener('click', () => {
    const yes = window.confirm('重来一世？\n这一世的存档会被抹掉，入场动画从第一段重新开始。');
    if (!yes) return;
    hush();
    try { localStorage.removeItem(SAVE_KEY); } catch { /* 隐私模式忽略 */ }
    location.href = './index.html?intro=1';
  });
}

function finishIntroAll() {
  if (genderGate) genderGate.classList.remove('on');
  introEl.style.display = 'none';
  ended = true;
  clearTimeout(watchdog);
  clearTimers();
  hush();
  narrationEl.classList.remove('on');
  try { video.pause(); } catch { /* ignore */ }
  kickBgm();
  scheduleMeet();
}

/* 第一下点击再起：带声音的自动播放会被浏览器拦，别人打开就是一片黑 */
function introTapGate(start) {
  const tap = document.createElement('div');
  tap.id = 'intro-tap-gate';
  tap.setAttribute('role', 'button');
  tap.setAttribute('tabindex', '0');
  tap.setAttribute('aria-label', '灵墟 · 点击入墟');
  tap.style.cssText = 'position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;flex-direction:column;background:radial-gradient(circle at 50% 45%,rgba(8,12,18,.84),rgba(2,3,6,.97));cursor:pointer;opacity:1;transition:opacity .55s ease';
  tap.innerHTML = '<div style="font-size:30px;letter-spacing:.62em;color:#f2dfb2;text-indent:.62em">灵 墟</div>' +
    '<div style="margin-top:22px;font-size:12.5px;letter-spacing:.42em;color:rgba(226,217,200,.55);text-indent:.42em">点 击 · 入 墟</div>' +
    '<div style="margin-top:12px;font-size:10.5px;letter-spacing:.2em;color:rgba(226,217,200,.32)">点按任意处开始</div>' +
    '<button type="button" id="intro-tap-skip" style="position:absolute;right:max(20px,env(safe-area-inset-right,0px));bottom:max(20px,env(safe-area-inset-bottom,0px));min-width:44px;min-height:44px;padding:10px 18px;border:1px solid rgba(232,201,138,.36);border-radius:999px;background:rgba(4,7,12,.52);color:rgba(240,231,212,.82);font-family:var(--serif);font-size:12.5px;letter-spacing:.18em;cursor:pointer">跳过 ›</button>';
  document.body.appendChild(tap);
  let gone = false;
  const dismissTap = (skip) => {
    if (gone) return; gone = true;
    tap.removeEventListener('pointerdown', onDown);
    tap.removeEventListener('click', onClick);
    tap.removeEventListener('keydown', onKey);
    tap.style.opacity = '0';
    tap.style.pointerEvents = 'none';
    ambArmed = true;   // 这一下点击已经算手势了，环境音直接起
    start();
    setTimeout(() => { if (skip && !ended) endIntro(); tap.remove(); }, skip ? 80 : 260);
  };
  const onDown = (e) => {
    if (e.target && e.target.closest && e.target.closest('#intro-tap-skip')) return;
    dismissTap(false);
  };
  const onClick = (e) => {
    if (e.target && e.target.closest && e.target.closest('#intro-tap-skip')) return;
    dismissTap(false);
  };
  const onKey = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); dismissTap(false); } };
  tap.addEventListener('pointerdown', onDown);
  tap.addEventListener('click', onClick);
  tap.addEventListener('keydown', onKey);
  /* 跳过按钮：pointerdown / click 都接，避免某些触屏合成事件只来一种 */
  const skipTap = tap.querySelector('#intro-tap-skip');
  if (skipTap) {
    const skipNow = (e) => {
      e.stopPropagation();
      e.preventDefault();
      dismissTap(true);
    };
    skipTap.addEventListener('pointerdown', skipNow);
    skipTap.addEventListener('click', skipNow);
  }
}

if (skipVideo) {
  introEl.style.display = 'none';
  ended = true;
  if (needGender()) showGate(); else scheduleMeet();
} else {
  /* 看过入场就翻一次命簿：没有名字就写，有名字就预填着让你确认或改。
     新开一世（FIRST）不在全景页问身份，而是叩门后交给 scenes 首局漏斗。 */
  gateAfterIntro = true; // R-31 A-04：身份在进宗前问
  introTapGate(startIntro);
}

/* ----------------------------- 渲染循环 ----------------------------- */
function tick() {
  // 平滑到目标角度（0.16：跟手但不抖；原来 0.09 拖起来像在水里）
  view.lon += (view.tLon - view.lon) * 0.16;
  view.lat += (view.tLat - view.lat) * 0.16;
  applyCamera();
  renderer.render(scene, camera);
  updateSpots();
  requestAnimationFrame(tick);
}
applyCamera();
tick();

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  recomputeDrag();
});

/* 供无头截图/调试 */
window.__pano = {
  look(lon, lat) { view.tLon = lon; view.tLat = lat; view.lon = lon; view.lat = lat; },
  endIntro,
  get spots() { return SPOTS; },
  get view() { return view; },
  wander: (p) => openWander(p || PANO),
  observe: (s) => onSpot(s),
  battle: (i = 0) => openBattle(BEASTS[i] || BEASTS[0], { noEdge: true }),
  win: () => arena.stamp('胜', 'win'),
  endCard: (over = 'win') => { if (B) { B.over = over; renderBattleEnd(); } },
  hp: (n) => { saveNow((c) => vitals.hurt(c, Math.max(1, vitals.hpOf(c) - n), '调试')); if (B && !B.over) arenaSync(readSave(), lifeEnsure(readSave())); },
  lose: () => arena.stamp('败', 'lose'),
  book: (note) => openBook(note),
  age: () => readSave().life && lifeEnsure(readSave()).year,
  pass: () => panoYearPass(),
};

/* ==================================================================
 * 现实时间沙漏 + 命簿（存档 / 设置）
 * 以前全景页只能靠"走一步"推进年份，也没地方存档、换曲。
 * 这一块补上：站在这里不动，寿元也在掉；任何时候都能存档、读档、换音乐。
 * ================================================================== */
const SLOT_COUNT = 9;
const DEFAULT_SETTINGS = {
  skipIntro: false, noNarration: false, voiceNarration: true, bgmPick: 'random',
  difficulty: 'normal', textScale: 'standard', reduceMotion: false, highContrast: false,
  ...AUDIO_DEFAULTS,
};
const PICK_NAMES = bgm.TRACK_LABELS || ['山门', '案上灯（主游戏）', '后山灯火', '渡劫'];
const PANO_CHEERS = [
  '这一世到这里为止了。别灰心——山还在，石阶还在，月亮也还在。下一世，从第零年重新走。',
  '死不是结束，是存档。你攒下的每一分悟性，轮回都替你记着。',
  '凡人怕死，修士怕的是没活透。你这一世活透了，去下一世接着走。',
  '大道漫漫，谁没有倒在半路上？歇一歇，重入轮回，再来。',
];

function readSettingsNow() {
  try {
    const st = Object.assign({}, DEFAULT_SETTINGS, JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}'));
    st.textScale = normalizeTextScale(st.textScale);
    st.highContrast = !!st.highContrast;
    st.reduceMotion = !!st.reduceMotion;
    return st;
  } catch { return Object.assign({}, DEFAULT_SETTINGS); }
}
function writeSettingsNow(o) {
  settings = saveAudioSettings(o);
}
function pickName(p) { return p === 'random' || p === undefined ? '自动（按场景）' : PICK_NAMES[Number(p)] || '自动'; }
function readSlots() {
  try {
    const a = JSON.parse(localStorage.getItem(SLOTS_KEY) || '[]');
    const arr = Array.isArray(a) ? a.slice(0, SLOT_COUNT) : [];
    while (arr.length < SLOT_COUNT) arr.push(null);
    return arr;
  } catch { return Array(SLOT_COUNT).fill(null); }
}
function writeSlots(a) {
  try { localStorage.setItem(SLOTS_KEY, JSON.stringify(a)); return true; }
  catch { return false; }
}

/* ---- 顶上一条寿元、底下一步一年 ---- */
let panoYearBar = null;
let panoLifeBar = null;
let panoAcc = 0;
let panoLast = 0;
let panoDead = false;
const MS_PER_YEAR_PANO = Number(qs.get('yearms')) || 60000;

function panoLifeBarEl() {
  if (panoLifeBar) return panoLifeBar;
  panoLifeBar = document.createElement('div');
  panoLifeBar.style.cssText =
    'position:fixed;left:0;top:0;height:2px;width:0;z-index:99;pointer-events:none;transition:width .6s ease,background .6s ease';
  document.body.appendChild(panoLifeBar);
  return panoLifeBar;
}
function panoYearBarEl() {
  if (panoYearBar) return panoYearBar;
  panoYearBar = document.createElement('div');
  panoYearBar.style.cssText =
    'position:fixed;left:0;bottom:0;height:3px;width:0;background:linear-gradient(90deg,rgba(255,236,192,.45),rgba(255,224,150,.95));box-shadow:0 0 10px rgba(255,220,150,.7);z-index:120;pointer-events:none;transition:width .15s linear';
  document.body.appendChild(panoYearBar);
  return panoYearBar;
}

function updateYearHud() {
  const cur = readSave();
  const lf = lifeEnsure(cur);
  const left = Math.max(0, lf.span - lf.year);
  const ageEl = document.getElementById('pano-age');
  const leftEl = document.getElementById('pano-left');
  if (ageEl) ageEl.textContent = `年 ${lf.year}`;
  if (leftEl) {
    leftEl.textContent = `寿元 ${left}`;
    leftEl.classList.toggle('warn', left <= 20 && left > 10);
    leftEl.classList.toggle('crit', left <= 10);
  }
  const bar = panoLifeBarEl();
  bar.style.width = `${Math.max(0, Math.min(100, (left / (lf.span || 80)) * 100))}%`;
  bar.style.background = left <= 20
    ? 'linear-gradient(90deg,#7c352b,#e07a5f)'
    : 'linear-gradient(90deg,#6c5432,#e0c17a)';
}

function panoPaused() {
  if (document.hidden || panoDead) return true;
  if (!ended) return true;                                             // 入场视频还没走完
  if (genderGate && genderGate.classList.contains('on')) return true;   // 还没定下你是谁
  if (panelRoot.classList.contains('open')) return true;               // 在读一件事
  if (embedFrame) return true;                                         // 账本覆盖层开着
  if (document.body.classList.contains('in-battle')) return true;
  if (document.body.classList.contains('in-beast')) return true;
  return false;
}

function panoYearPass() {
  const cur = readSave();
  const lf = lifeEnsure(cur);
  if (!lf.span || lf.year >= lf.span) {
    panoDead = true;
    panoAcc = 0;
    showPanoDeath();
    return;
  }
  lifeSpend(cur, 1);
  writeSave(cur);
  const l2 = lifeEnsure(readSave());
  syncMerit();
  updateYearHud();
  if (l2.year >= l2.span) {
    panoDead = true;
    panoAcc = 0;
    showPanoDeath();
    return;
  }
  showLine(`又过一年 · 第 ${l2.year} 岁 · 寿元剩 ${Math.max(0, l2.span - l2.year)} 年`);
}

function panoTick(ts) {
  const dt = panoLast ? Math.min(ts - panoLast, 1000) : 0;
  panoLast = ts;
  if (!panoPaused()) {
    panoAcc += dt;
    if (panoAcc >= MS_PER_YEAR_PANO) {
      panoAcc -= MS_PER_YEAR_PANO;
      panoYearPass();
    }
  }
  panoYearBarEl().style.width = ((panoAcc / MS_PER_YEAR_PANO) * 100).toFixed(1) + '%';
  requestAnimationFrame(panoTick);
}
requestAnimationFrame(panoTick);
syncMerit();
updateYearHud();

/* ---- 大限 ---- */
function showPanoDeath() {
  const cur = readSave();
  const lf = lifeEnsure(cur);
  const cheer = PANO_CHEERS[Math.floor(Math.random() * PANO_CHEERS.length)];
  bgm.playEnding();
  panelBody.className = 'panel';
  panelBody.innerHTML = `<h2>大限<span>寿 元 尽 了</span></h2>
    <p class="lede">第 ${lf.year} 年。你死在山上，没有渡劫。</p>
    <p class="lede" style="opacity:.6">${lifeRankOf(cur).name} · 道行 ${lifeDaoOf(cur)} · 账上 ${(lf.chronicle || []).length} 行</p>
    <div class="bk-note">${cheer}</div>
    <div class="row"><button class="btn gold" id="pk-reborn">重入轮回</button></div>`;
  panelRoot.classList.add('open');
  document.getElementById('pk-reborn').addEventListener('click', () => {
    lifeWriteRelic(readSave());
    localStorage.removeItem(SAVE_KEY);
    location.href = './index.html?intro=1'; // 重来一世：从入场动画第一段重新开始
  });
}

/* ---- 百册：跨世图鉴 ---- */
function openCodex() {
  const cur = readSave();
  panelBody.className = 'panel book';
  panelBody.innerHTML = codex.panelHtml(cur);
  panelRoot.classList.add('open');
  panelBody.querySelector('[data-close]')?.addEventListener('click', closePanel);
  panelBody.querySelector('#cx-claim')?.addEventListener('click', () => {
    const st = readSave();
    const gain = codex.claimWu(st);
    if (!gain) return;
    lifeLog(st, 'omen', `你翻了一遍百册，前世见过的东西都还在。这一世多悟了 ${gain} 点。`);
    writeSave(st);
    syncMerit();
    showLine(`前世余泽：悟 +${gain}`);
    openCodex();
  });
}

/* ---- 命簿：存档 / 导出导入 / 音乐设置 ---- */
let bookConfirm = '';

function openBook(note) {
  const st = readSettingsNow();
  const ap = readAudioPrefs();
  const cur = readSave();
  const lf = lifeEnsure(cur);
  const left = Math.max(0, lf.span - lf.year);
  const slots = readSlots();
  const ask = bookConfirm === 'wipe'
    ? '确定清空这一世？槽位留着，这一世的年岁、账本、同行者都会重来。'
    : bookConfirm
      ? `确定读取槽位 ${Number(String(bookConfirm).split(':')[1]) + 1}？当前这一世会被覆盖。`
      : '';
  const slotRows = slots.map((s, i) => `<div class="bk-row">
      <div class="bk-name">槽位 ${i + 1} · ${s ? (s.label || '已存') : '空'}
        <span class="bk-sub">${s ? new Date(s.at).toLocaleString('zh-CN') : '还没存过'}</span></div>
      <div class="bk-act">
        <button class="btn" data-slot-save="${i}">${s ? '覆盖' : '存入'}</button>
        ${s ? `<button class="btn" data-slot-load="${i}">读取</button><button class="btn" data-slot-del="${i}">删除</button>` : ''}
      </div></div>`).join('');
  panelBody.className = 'panel book';
  panelBody.innerHTML = `<h2>命簿<span>存 档 与 设 置</span></h2>
    ${note ? `<div class="bk-note">${note}</div>` : ''}
    ${ask ? `<div class="bk-note">${ask}
      <div class="row" style="margin-top:10px"><button class="btn gold" id="bk-yes">确定</button><button class="btn" id="bk-no">取消</button></div></div>` : ''}
    <div class="lede">${lf.name || '无名'} · ${lifeRankOf(cur).name} · 道行 ${lifeDaoOf(cur)}</div>
    <div class="lede" style="opacity:.6">今年 ${lf.year} 岁 · 寿元剩 ${left} 年 · 账本 ${(lf.chronicle || []).length} 行</div>
    <div class="bk-sec">存档槽位</div>
    ${slotRows}
    <div class="bk-sec">导出与导入</div>
    <div class="row" style="margin-top:14px">
      <button class="btn" id="bk-dl">下载 .json</button>
      <button class="btn" id="bk-copy">复制存档</button>
      <button class="btn" id="bk-file-btn">从文件导入</button>
      <input type="file" id="bk-file" accept=".json,application/json" style="display:none">
    </div>
    <textarea id="bk-text" rows="3" placeholder="也可以把存档 JSON 粘在这里"></textarea>
    <div class="row" style="margin-top:10px"><button class="btn" id="bk-import">导入这段 JSON</button></div>
    <div class="bk-sec">声音</div>
    <div class="bk-row">
      <div class="bk-name">背景音乐 · ${pickName(st.bgmPick)}<span class="bk-sub">按场景自动（山门/主游戏/后山/渡劫·结局）；可临时指定</span></div>
      <div class="bk-act"><button class="btn" data-bgm-pick>换一首</button></div>
    </div>
    <div class="bk-row">
      <div class="bk-name">总音量 · ${st.volume}%<span class="bk-sub">音乐和音效一起调</span></div>
      <div class="bk-act"><button class="btn" data-vol="-" data-volume="volume">小</button><button class="btn" data-vol="+" data-volume="volume">大</button></div>
    </div>
    <div class="bk-row">
      <div class="bk-name">音乐音量 · ${st.musicVolume}%<span class="bk-sub">日常曲、战斗曲与结束语</span></div>
      <div class="bk-act"><button class="btn" data-vol="-" data-volume="musicVolume">小</button><button class="btn" data-vol="+" data-volume="musicVolume">大</button></div>
    </div>
    <div class="bk-row">
      <div class="bk-name">音效音量 · ${ap.volume}%<span class="bk-sub">合成音、旁白与环境声；独立存 lingxu.audio.v1，默认 60</span></div>
      <div class="bk-act"><button class="btn" data-vol="-" data-volume="sfxVolume">小</button><button class="btn" data-vol="+" data-volume="sfxVolume">大</button></div>
    </div>
    <div class="bk-row">
      <div class="bk-name">静音 · ${ap.muted ? '开' : '关'}<span class="bk-sub">一键收掉全部合成音</span></div>
      <div class="bk-act"><button class="btn${ap.muted ? ' gold' : ''}" data-audio-mute>${ap.muted ? '开' : '关'}</button></div>
    </div>
    <div class="bk-row">
      <div class="bk-name">音效<span class="bk-sub">面板、结算的合成音</span></div>
      <div class="bk-act"><button class="btn" data-toggle="sound">${st.sound ? '开' : '关'}</button></div>
    </div>
    <div class="bk-row">
      <div class="bk-name">背景音乐<span class="bk-sub">关掉就只剩风声</span></div>
      <div class="bk-act"><button class="btn" data-toggle="bgm">${st.bgm ? '开' : '关'}</button></div>
    </div>
    <div class="bk-sec">显示与无障碍</div>
    <div class="bk-row">
      <div class="bk-name">字号 · ${textScaleName(st.textScale)}<span class="bk-sub">标准 / 大 / 特大；只换字，不动布局</span></div>
      <div class="bk-act">${TEXT_SCALES.map((s) => `<button class="btn${st.textScale === s.id ? ' gold' : ''}" data-pano-scale="${s.id}">${s.name}</button>`).join('')}</div>
    </div>
    <div class="bk-row">
      <div class="bk-name">高对比度<span class="bk-sub">正文纯白、面板纯黑、描边加亮</span></div>
      <div class="bk-act"><button class="btn${st.highContrast ? ' gold' : ''}" data-pano-contrast>${st.highContrast ? '开' : '关'}</button></div>
    </div>
    <div class="bk-row">
      <div class="bk-name">减少动效<span class="bk-sub">停掉雾、呼吸光与过场淡入</span></div>
      <div class="bk-act"><button class="btn${st.reduceMotion ? ' gold' : ''}" data-pano-motion>${st.reduceMotion ? '开' : '关'}</button></div>
    </div>
    <div class="bk-sec">这一世</div>
    <div class="row" style="margin-top:14px">
      <button class="btn" id="bk-wipe">重入轮回（清空存档）</button>
      <button class="btn gold" data-close2>收起（Esc）</button>
    </div>`;
  panelRoot.classList.add('open');

  panelBody.querySelector('[data-close2]').addEventListener('click', closePanel);

  panelBody.querySelectorAll('[data-slot-save]').forEach((b) => b.addEventListener('click', () => {
    const i = Number(b.dataset.slotSave);
    const c0 = readSave();
    const l0 = lifeEnsure(c0);
    const arr = readSlots();
    arr[i] = {
      at: Date.now(),
      label: `${l0.year} 岁 · ${lifeRankOf(c0).name} · 道行 ${lifeDaoOf(c0)}`,
      data: c0,
    };
    openBook(writeSlots(arr) ? `已存入槽位 ${i + 1}。` : '槽位写不进去，先删几个旧的。');
  }));
  panelBody.querySelectorAll('[data-slot-load]').forEach((b) => b.addEventListener('click', () => {
    bookConfirm = 'load:' + b.dataset.slotLoad;
    openBook();
  }));
  panelBody.querySelectorAll('[data-slot-del]').forEach((b) => b.addEventListener('click', () => {
    const i = Number(b.dataset.slotDel);
    const arr = readSlots();
    arr[i] = null;
    writeSlots(arr);
    openBook(`槽位 ${i + 1} 已删。`);
  }));

  document.getElementById('bk-yes')?.addEventListener('click', () => {
    if (bookConfirm === 'wipe') {
      try { localStorage.removeItem(SAVE_KEY); } catch { /* ignore */ }
      location.href = './index.html?intro=1'; // 命簿里清档：也回到入场动画
      return;
    }
    const i = Number(String(bookConfirm).split(':')[1]);
    const s = readSlots()[i];
    if (s && s.data) {
      writeSave(s.data);
      syncMerit();
      updateYearHud();
    }
    bookConfirm = '';
    openBook(`已读取槽位 ${i + 1}。`);
  });
  document.getElementById('bk-no')?.addEventListener('click', () => {
    bookConfirm = '';
    openBook();
  });

  document.getElementById('bk-dl')?.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(readSave())], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `lingxu-${lifeEnsure(readSave()).year}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    openBook('已下载。');
  });
  document.getElementById('bk-copy')?.addEventListener('click', () => {
    const t = JSON.stringify(readSave());
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(t).then(() => openBook('已复制到剪贴板。')).catch(() => openBook('复制被浏览器拦了，用下载吧。'));
    } else {
      openBook('这个浏览器不给剪贴板，用下载吧。');
    }
  });
  document.getElementById('bk-file-btn')?.addEventListener('click', () => {
    document.getElementById('bk-file')?.click();
  });
  document.getElementById('bk-file')?.addEventListener('change', (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const rd = new FileReader();
    rd.onload = () => {
      try {
        const o = JSON.parse(String(rd.result));
        if (!o || typeof o !== 'object' || !o.life) throw new Error('bad');
        writeSave(o);
        syncMerit();
        updateYearHud();
        openBook('已从文件导入。');
      } catch { openBook('这个文件不像存档。'); }
    };
    rd.readAsText(f, 'utf-8');
  });
  document.getElementById('bk-import')?.addEventListener('click', () => {
    const t = (document.getElementById('bk-text')?.value || '').trim();
    if (!t) { openBook('先把 JSON 粘进来。'); return; }
    try {
      const o = JSON.parse(t);
      if (!o || typeof o !== 'object' || !o.life) throw new Error('bad');
      writeSave(o);
      syncMerit();
      updateYearHud();
      openBook('已导入。');
    } catch { openBook('这段 JSON 读不了。'); }
  });

  panelBody.querySelectorAll('[data-bgm-pick]').forEach((b) => b.addEventListener('click', () => {
    const s = readSettingsNow();
    const order = ['random'].concat(Array.from({ length: bgm.trackCount() }, (_, i) => String(i)));
    s.bgmPick = order[(order.indexOf(s.bgmPick || 'random') + 1) % order.length];
    writeSettingsNow(s);
    if (s.bgm && s.sound) {
      if (bgm.playing()) bgm.setPick(s.bgmPick);
      else kickBgm();
    }
    openBook(`背景音乐：${pickName(s.bgmPick)}。`);
  }));
  const VOL_LABELS = { volume: '总音量', musicVolume: '音乐音量', sfxVolume: '音效音量' };
  panelBody.querySelectorAll('[data-vol]').forEach((b) => b.addEventListener('click', () => {
    const key = b.dataset.volume || 'volume';
    const delta = b.dataset.vol === '+' ? 25 : -25;
    if (key === 'sfxVolume') {
      const p = readAudioPrefs();
      const next = saveAudioPrefs({ volume: Math.max(0, Math.min(100, p.volume + delta)) });
      openBook(`${VOL_LABELS[key]}：${next.volume}%。`);
      return;
    }
    const s = readSettingsNow();
    s[key] = Math.max(0, Math.min(100, (Number(s[key]) || 0) + delta));
    writeSettingsNow(s);
    if (audioLevels().music <= 0) bgm.stop();
    else if (!bgm.playing()) kickBgm();
    openBook(`${VOL_LABELS[key]}：${s[key]}%。`);
  }));
  panelBody.querySelector('[data-audio-mute]')?.addEventListener('click', () => {
    const p = readAudioPrefs();
    const next = saveAudioPrefs({ muted: !p.muted });
    openBook(`静音：${next.muted ? '开' : '关'}。`);
  });
  panelBody.querySelectorAll('[data-toggle]').forEach((b) => b.addEventListener('click', () => {
    const s = readSettingsNow();
    const k = b.dataset.toggle;
    s[k] = !s[k];
    writeSettingsNow(s);
    if (k === 'bgm') {
      if (s.bgm && s.sound) { if (!bgm.playing()) kickBgm(); } else bgm.stop();
    }
    openBook(`${k === 'bgm' ? '背景音乐' : '音效'}：${s[k] ? '开' : '关'}。`);
  }));
  panelBody.querySelectorAll('[data-pano-scale]').forEach((b) => b.addEventListener('click', () => {
    const s = readSettingsNow();
    s.textScale = b.dataset.panoScale;
    writeSettingsNow(s);
    applyTextScale(s.textScale);
    openBook(`字号调到「${textScaleName(s.textScale)}」。`);
  }));
  panelBody.querySelector('[data-pano-contrast]')?.addEventListener('click', () => {
    const s = readSettingsNow();
    s.highContrast = !s.highContrast;
    writeSettingsNow(s);
    applyContrast(s.highContrast);
    openBook(s.highContrast ? '高对比度已打开。' : '高对比度已关闭。');
  });
  panelBody.querySelector('[data-pano-motion]')?.addEventListener('click', () => {
    const s = readSettingsNow();
    s.reduceMotion = !s.reduceMotion;
    writeSettingsNow(s);
    applyReduceMotion(s.reduceMotion);
    openBook(s.reduceMotion ? '已关掉非必要动效。' : '动效已恢复。');
  });
  document.getElementById('bk-wipe')?.addEventListener('click', () => {
    bookConfirm = 'wipe';
    openBook();
  });
}

document.getElementById('btn-book')?.addEventListener('click', () => {
  if (document.body.classList.contains('modal-lock')) return;
  bookConfirm = '';
  openBook();
});

document.getElementById('btn-codex')?.addEventListener('click', () => {
  if (document.body.classList.contains('modal-lock')) return;
  openCodex();
});

/* 心事挂在舆图那一页，全景页只是给个入口和一行的提醒 */
document.getElementById('btn-mind')?.addEventListener('click', () => {
  if (document.body.classList.contains('modal-lock')) return;
  location.href = './scenes.html?panel=mind';
});

/* R-32：全景「更多」八项可见文字入口 —— 云游御剑 / 后山秘境 / 命簿 / 存档 / 设置 / 说明 / 制作名单 / 分享卡 */
function openPanoSheet(title, bodyHtml) {
  document.getElementById('pano-sheet')?.remove();
  const el = document.createElement('div');
  el.id = 'pano-sheet';
  el.innerHTML = `<div class="ps-card" role="dialog" aria-modal="true" aria-label="${title}"><h3>${title}</h3>${bodyHtml}<div style="margin-top:12px;text-align:right"><button class="btn ghost" type="button" data-ps-close>收起</button></div></div>`;
  el.addEventListener('click', (e) => { if (e.target === el || e.target.closest('[data-ps-close]')) el.remove(); });
  document.body.appendChild(el);
}
const panoMore = document.getElementById('pano-more');
const panoMoreBtn = document.getElementById('btn-more');
function setPanoMore(open) {
  if (!panoMore) return;
  panoMore.hidden = !open;
  if (panoMoreBtn) panoMoreBtn.setAttribute('aria-expanded', String(open));
}
panoMoreBtn?.addEventListener('click', (e) => { e.stopPropagation(); setPanoMore(panoMore.hidden); });
panoMore?.querySelectorAll('button').forEach((b) => b.addEventListener('click', (e) => {
  e.stopPropagation();
  setPanoMore(false);
  const k = b.dataset.pm;
  if (k === 'yujian') location.href = './yujian.html?from=pano';
  else if (k === 'shijing') location.href = './shijing.html?from=pano';
  else if (k === 'ledger') { bookConfirm = ''; openBook(); }
  else if (k === 'saves') { bookConfirm = ''; openBook('存档槽位在下面：可下载「带走命簿」，也可导入 JSON 接回。'); }
  else if (k === 'settings') { bookConfirm = ''; openBook('音乐与音量设置都在下面。'); }
  else if (k === 'about') openPanoSheet('说明', '<p>灵墟 · 一世一簿，因果自记。主线从山门入宗，先定「你是谁」，落第一笔后落到宗门舆图；七大区热点可点，显示当前位置、可做之事、谁在与待办计数。</p><p>存档只写在本机浏览器，不上传服务器；换设备前可在「命簿 → 存档」带走 JSON。适龄提示 12+。</p>');
  else if (k === 'credits') openPanoSheet('制作名单', '<p>制作：灵墟小组 · 内容 / 程序 / 美术 / 音频 / 测试。</p><p>美术为 AI 辅助生成 + 人工筛选修整；程序化音效与原创文本；标题书法：马善政（OFL 1.1 本地子集）。</p><p>字体：Noto Serif SC（SIL OFL 1.1）；第三方组件：three.js（MIT）等。</p>');
  else if (k === 'share') openPanoSheet('分享卡', '<p>这一世还没收场。走到结局页时，那里会生成这一世的分享卡；也可以先在「命簿 → 存档」带走这一世。</p>');
}));
document.addEventListener('click', (e) => { if (panoMore && !panoMore.hidden && !e.target.closest('#hud')) setPanoMore(false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { setPanoMore(false); document.getElementById('pano-sheet')?.remove(); } });
