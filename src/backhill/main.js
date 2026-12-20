/* W7-B5 触碰标注：后山加载页接入 createLoader 真实进度（manifest/每个 GLB/角色旧影/
 * 场景构建阶段/首帧全部计入，失败也记账）；传送门过场改墨迹题字；路由/存档 key 未改。 */
/* 灵墟 · 后山秘境
 * ------------------------------------------------------------
 * 一座可以走进去的 3D 枢纽：
 *   心渊塔（tower.glb）    → abyss.html        心渊 · 试炼塔
 *   雾林石门（3D 雾门）    → secret-realm.html 雾林石灯道
 *   烬灯（3D 独立包）      → jindeng.html      《烬灯 · 夜叩山门》
 *
 * 剑狱（2D 残卷）已迁往标题页 index.html 的独立入口，不再属于后山。
 * 场景走「清晨山雾 + 暖阳光柱 + 大草地」的调子，和入口灵墟的夜色
 * 形成前后山的区分。玩家用第三人称在草地里走，走近三处任意一个，
 * 按 E 推门；小游戏在整屏 iframe 里运行，结束或点「归秘境」回到这里。
 */

import * as THREE from 'three';
import { createLoader, detectMode } from '../w7b5.js';
import { ensureSerifFont } from '../fonts.js';
ensureSerifFont();
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as skeletonClone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { queueOuterReward, lootFromKills } from '../reward/index.js';
import { powerOfSave } from '../power_wire.js';
import { recordMark, markFromTrial, marksOfSave } from '../trial_marks.js';
import {
  sfx,
  ambienceInit,
  ambienceSet,
  ambienceStep,
  ambienceSync,
} from '../audio.js';
import { readAudioSettings, saveAudioSettings } from '../audio-bus.js';
import * as bgm from '../bgm.js';
import { createEnvController } from '../render/quality.js';
import { BACKHILL_ENV } from '../yunjian/farmount.js';

/* ------------------------------ 基础 ------------------------------ */

const $ = (s) => document.querySelector(s);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;

/* 后山秘境可以被灵墟用 iframe / 新页签两种方式打开。
 * embed 时「归」不跳页面，改为通知父页面收口；?gate= 则直接推开对应门径。 */
const QUERY = new URLSearchParams(location.search);
const EMBED = (() => {
  try {
    return !!window.parent && window.parent !== window;
  } catch {
    return false;
  }
})();
const FROM_QUERY = QUERY.get('from') || '';
const START_GATE = QUERY.get('gate') || '';
const BOOT_T0 = performance.now();
let readyMs = 0;
const bootMarks = {};
const markBoot = (k) => { bootMarks[k] = Math.round(performance.now()); };

/* R-22 v2 B4 · 画质档：?q=high|mid|low 显式指定并锁定；
 * 未指定时桌面默认高、移动端默认中，帧率过低再自动降档兜底。
 * 档位只改像素比/泛光/阴影/雾与散布密度/倒影，不重建场景。 */
const Q_NAME = String(QUERY.get('q') || '').toLowerCase();
const Q_INDEX = Q_NAME === 'high' ? 0 : Q_NAME === 'mid' ? 1 : Q_NAME === 'low' ? 2 : -1;
const MOBILE_VIEW = innerWidth <= 720 || /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
const INITIAL_TIER = Q_INDEX >= 0 ? Q_INDEX : (MOBILE_VIEW ? 1 : 0);
const BH_TIERS = Object.freeze([
  Object.freeze({ name: '高', pixel: 1.6, bloom: 1, shadow: 2048, rain: 1, env: 0.55, grass: 1, mist: 1, shafts: 1, reflect: 1, petals: 1, fireflies: 1, stars: 1, flowers: 1, detail: 1 }),
  Object.freeze({ name: '中', pixel: 1.15, bloom: 0.88, shadow: 1024, rain: 0.72, env: 0.35, grass: 0.52, mist: 0.72, shafts: 0.7, reflect: 0.55, petals: 0.68, fireflies: 0.68, stars: 0.75, flowers: 0.7, detail: 0.7 }),
  Object.freeze({ name: '低', pixel: 0.78, bloom: 0.7, shadow: 512, rain: 0.5, env: 0, grass: 0.22, mist: 0.4, shafts: 0.35, reflect: 0, petals: 0.38, fireflies: 0.4, stars: 0.5, flowers: 0.4, detail: 0.4 }),
]);
const tierConf = (i) => BH_TIERS[clamp(Math.round(i ?? 0), 0, BH_TIERS.length - 1)];

const stage = $('#stage');
const labelLayer = $('#labels');
const veil = $('#veil');
const barEl = $('#bar');
const vnote = $('#vnote');
/* W7-B5：后山加载页真实进度账本；所有任务由 boot() 登记并只在实际完成后记账。 */
const bhMode = detectMode();
const bhLite = bhMode.lite || !!veil?.classList.contains('lite');
const bhLoader = veil ? createLoader({
  root: veil, lite: bhLite, bar: barEl,
  pct: $('#vpct'), phaseEl: $('#vphase'), tipEl: vnote,
}) : null;
let bhKeyartDone = false;
function bhMarkKeyart() {
  bhKeyartDone = true;
  if (bhLoader && bhLoader.state.tasks.some((t) => t.id === 'keyart')) bhLoader.complete('keyart');
}
if (bhLoader && !bhLite) {
  const img = $('#v-img');
  if (!img || img.complete) bhMarkKeyart();
  else {
    img.addEventListener('load', bhMarkKeyart, { once: true });
    img.addEventListener('error', bhMarkKeyart, { once: true });
  }
}
const promptEl = $('#prompt');
const promptText = $('#prompt-text');
const titleCard = $('#titlecard');
const portal = $('#portal');
const frameWrap = $('#p-frame');
const pvKicker = $('#pv-kicker');
const pvTitle = $('#pv-title');
const pvSub = $('#pv-sub');
const pbKicker = $('#pb-kicker');
const pbName = $('#pb-name');
const pbNote = $('#pb-note');
const toastWrap = $('#toasts');
const errBox = $('#err');
const pKey = $('#p-key');
const dialogueEl = $('#dialogue');
const dlgKicker = $('#dlg-kicker');
const dlgName = $('#dlg-name');
const dlgText = $('#dlg-text');
const hurtEl = $('#hurt');
const dangerEl = $('#danger');
const hurtDirEl = $('#hurt-dir');
const combatUI = $('#combat-ui');
const vitalsEl = $('#player-vitals');
const hpFill = $('#hp-fill');
const hpText = $('#hp-text');
const qiFill = $('#qi-fill');
const qiText = $('#qi-text');
const enemyBarsEl = $('#enemy-bars');
const combatTip = $('#combat-tip');
const perfectChipEl = $('#perfect-chip');
const perfectFillEl = $('#perfect-fill');
const intentChipEl = $('#intent-chip');
const intentNEl = $('#intent-n');
const pactEl = $('#pact');
const pactNameEl = $('#pk-name');
const pactDescEl = $('#pk-desc');
const pactTagEl = $('#pk-tag');
const pactKickerEl = $('#pk-kicker');
const pactTitleEl = $('#pk-title');
const pactDailyBtn = $('#pk-daily');
const pactDailyNoteEl = $('#pk-daily-note');
const resultEl = $('#result');
const rsLetterEl = $('#rs-letter');
const rsTitleEl = $('#rs-title');
const rsTotalEl = $('#rs-total');
const rsTimeSecEl = $('#rs-time-sec');
const rsTimeEl = $('#rs-time');
const rsNohitEl = $('#rs-nohit');
const rsChainNEl = $('#rs-chain-n');
const rsChainEl = $('#rs-chain');
const rsMulEl = $('#rs-mul');
const rsMulNoteEl = $('#rs-mul-note');
const rsDailyEl = $('#rs-daily');
const rsTitlesEl = $('#rs-titles');
const rsBestEl = $('#rs-best');
const codexEl = $('#codex');
const cxDiffsEl = $('#cx-diffs');
const cxQuestsEl = $('#cx-quests');
const cxScarsEl = $('#cx-scars');
const boonEl = $('#boon');
const boonCardsEl = $('#bn-cards');
const boonChipsEl = $('#boon-chips');
const steleEl = $('#stele');
const stMarkEl = $('#st-mark');
const stBestEl = $('#st-best');
const stRankEl = $('#st-rank');
const stBonusEl = $('#st-bonus');
const stBoonsEl = $('#st-boons');
const stNextEl = $('#st-next');
const stDiffEl = $('#st-diff');
const stScarsEl = $('#st-scars');
const stDailyEl = $('#st-daily');
const steleLampEls = Array.from(document.querySelectorAll('#stele .st-lamp'));
const skillEls = new Map(
  [...document.querySelectorAll('#skill-bar .skill')].map((el) => [el.dataset.skill, el])
);

window.addEventListener('error', (e) => {
  errBox.textContent += String(e.message || e) + '\n';
});

/* 素材基址按脚本自身位置推：
 *   dist/backhill.js       → /assets/
 *   根目录引 ./dist/backhill.js → /dist/assets/
 * 根目录的 assets 只有一部分文件，按页面地址取会 404，人物退回 T-pose、
 * 塔和幡也整片消失。按脚本目录取，两个入口都能拿到完整素材。 */
function assetBase() {
  try {
    return new URL('./', import.meta.url).href;
  } catch (e) {
    return new URL('./', document.baseURI).href;
  }
}
const BASE = assetBase() + 'assets/mega/';
const ASSET = assetBase() + 'assets/';

/* ------------------------------ 渲染器 ------------------------------ */

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, tierConf(INITIAL_TIER).pixel));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
/* 清晨这一版把曝光抬回 1.04：低角度主光大部分被山挡住，
 * 石坪落在长阴影里，原来 1.0 的曝光把地面压成一片发黑的棕。
 * 只抬一点点，靠冷天光维持暗部的色相，不把明暗关系冲掉。 */
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.domElement.style.width = '100%';
renderer.domElement.style.height = '100%';
stage.appendChild(renderer.domElement);

const MAXANISO = renderer.capabilities.getMaxAnisotropy();

const scene = new THREE.Scene();
/* B4 二版：阴冷幽森。雾更重、更低，远处只剩轮廓，雾色压到近黑的冷青。 */
scene.fog = new THREE.FogExp2(BACKHILL_ENV.fogColor, BACKHILL_ENV.fogDensity);

const camera = new THREE.PerspectiveCamera(52, innerWidth / innerHeight, 0.08, 2200);
const camPos = new THREE.Vector3(0, 26, 64);
camera.position.copy(camPos);
camera.lookAt(new THREE.Vector3(0, 8, -22));

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
/* 泛光：二版把阈值抬高、强度压低，只让极少数关键灯火和刀锋微微起晕，
 * 不再把暖光晕成整片夜市。 */
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.2, 0.62, 0.92);
composer.addPass(bloom);
composer.addPass(new OutputPass());

/* 调色。OutputPass 之后在显示空间里做：S 曲线压一点灰、暗部偏青、
 * 高光偏暖、轻微提饱和、四角压暗、细颗粒。成本是一次全屏采样。 */
const grade = new ShaderPass({
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uVignette: { value: 0.86 },
    uGrain: { value: 0.032 },
  },
  vertexShader:
    'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: [
    'uniform sampler2D tDiffuse;',
    'uniform float uTime;',
    'uniform float uVignette;',
    'uniform float uGrain;',
    'varying vec2 vUv;',
    'float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }',
    'void main(){',
    '  vec4 c = texture2D(tDiffuse, vUv);',
    '  vec3 col = c.rgb;',
    '  col = mix(col, col * col * (3.0 - 2.0 * col), 0.26);',
    '  float l = dot(col, vec3(0.299, 0.587, 0.114));',
    '  /* 阴冷幽森：暗部压冷青，高光去暖降饱和，整体再收一点亮度。 */',
    '  col += vec3(-0.032, 0.008, 0.036) * (1.0 - smoothstep(0.08, 0.62, l));',
    '  col += vec3(0.018, 0.010, -0.004) * smoothstep(0.56, 1.0, l);',
    '  col = mix(vec3(l), col, 0.86);',
    '  col *= 0.93;',
    '  col = clamp(col, 0.0, 1.0);',
    '  vec2 d = vUv - 0.5;',
    '  col *= 1.0 - dot(d, d) * 1.55 * uVignette;',
    '  float gr = hash(vUv * vec2(1920.0, 1080.0) + fract(uTime) * 97.0);',
    '  col += (gr - 0.5) * uGrain;',
    '  gl_FragColor = vec4(col, c.a);',
    '}',
  ].join('\n'),
});
composer.addPass(grade);

/* ------------------------------ 天空与光 ------------------------------ */

/* 太阳往左前压：原来几乎在塔的正后方，整座庭院都是逆光平剪影。
 * 仰角从 0.32 压到 0.27：既让影子更长，也把日轮拉回超广角取景框内——
 * 上一版太阳在宽景里顶出了画幅，暖光只剩天边一抹。 */
/* 主光：阴冷天光从塔后斜切进来，只做背光剪影与冷轮廓，不把建筑打成暖色块。 */
const SUN_DIR = new THREE.Vector3(-0.62, 0.30, -0.76).normalize();
/* 夜雨没有日轮，天色靠云层散射。月光放在右后上方，
 * 让塔和牌坊的轮廓有一条从背后来的冷边。 */
const MOON_DIR = new THREE.Vector3(0.34, 0.52, -0.78).normalize();

/* 天空的几层颜色、地平线暖带、日晕强度全部走 uniform：
 * 晴晨和夜雨共用一套 shader，切天气只改参数，不重建材质。 */
const skyUniforms = {
  sunDir: { value: SUN_DIR },
  uLow: { value: new THREE.Color(0.018, 0.052, 0.064) },
  uMid: { value: new THREE.Color(0.010, 0.030, 0.044) },
  uHigh: { value: new THREE.Color(0.003, 0.010, 0.020) },
  uHorizon: { value: new THREE.Color(0.055, 0.115, 0.13) },
  uHorizonAmt: { value: 0.18 },
  uGlow: { value: new THREE.Color(0.45, 0.62, 0.68) },
  uGlowAmt: { value: 0.12 },
  uSunTint: { value: new THREE.Color(0.62, 0.74, 0.82) },
  uSunDisc: { value: 1.0 },
};

/* 天空材质单独留个引用：主场景和 PMREM 探针共用同一套 uniform，
 * 切天气只需要改一处，环境反光会跟着一起变。 */
let skyMat = null;
{
  skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: skyUniforms,
      vertexShader:
        'varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: [
        'varying vec3 vDir; uniform vec3 sunDir;',
        'uniform vec3 uLow; uniform vec3 uMid; uniform vec3 uHigh;',
        'uniform vec3 uHorizon; uniform vec3 uGlow; uniform vec3 uSunTint;',
        'uniform float uHorizonAmt; uniform float uGlowAmt; uniform float uSunDisc;',
        'void main(){',
        '  float h = clamp(vDir.y, -1.0, 1.0);',
        '  vec3 col = mix(uLow, uMid, smoothstep(-0.02, 0.17, h));',
        '  col = mix(col, uHigh, smoothstep(0.16, 0.78, h));',
        '  float d = max(dot(normalize(vDir), sunDir), 0.0);',
        '  float horizon = pow(1.0 - clamp(abs(h), 0.0, 1.0), 6.0);',
        '  col = mix(col, uHorizon, horizon * uHorizonAmt);',
        '  col += uSunTint * pow(d, 700.0) * uSunDisc;',
        '  col += uGlow * pow(d, 9.0) * uGlowAmt * 0.5;',
        '  /* 只在贴近地平线处铺一层暖雾霭，别把整片天冲成灰。 */',
        '  col += uGlow * pow(d, 3.0) * uGlowAmt * 0.10 * (1.0 - smoothstep(0.0, 0.32, h));',
        '  gl_FragColor = vec4(col, 1.0);',
        '}',
      ].join('\n'),
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1600, 48, 32), skyMat);
  scene.add(sky);
}

/* 环境光探针（IBL）：用同一套天空参数渲一张低分辨率立方图，走 PMREM。
 * 石块、剑刃、湿地面第一次有了真正的反射层次。晴天/夜雨各缓存一张，
 * 生成只发生在切天气时，运行时只是一次环境贴图采样。 */
const envCache = { dawn: null, rain: null };
let pmrem = null;
let envScene = null;
let envSun = null;
let envBroken = false;

function ensureEnv(night) {
  const key = night ? 'rain' : 'dawn';
  if (envCache[key] || envBroken) return envCache[key];
  try {
    if (!pmrem) {
      pmrem = new THREE.PMREMGenerator(renderer);
      envScene = new THREE.Scene();
      envScene.add(new THREE.Mesh(new THREE.SphereGeometry(60, 32, 16), skyMat));
      /* 天空 shader 的日轮太窄，立方图分辨率不一定吃得到；
       * 单独放一颗亮球，给刀刃和湿石面一个明确的方向高光。 */
      envSun = new THREE.Mesh(
        new THREE.SphereGeometry(4.4, 12, 8),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 1, 1), fog: false })
      );
      envScene.add(envSun);
    }
    const dir = night ? MOON_DIR : SUN_DIR;
    envSun.position.copy(dir).multiplyScalar(34);
    envSun.material.color.setRGB(...(night ? [0.5, 0.62, 0.9] : [0.9, 1.12, 1.3]));
    envCache[key] = pmrem.fromScene(envScene, 0.015, 0.1, 200);
  } catch (e) {
    envBroken = true;
    console.warn('[backhill] env probe unavailable', e);
  }
  return envCache[key];
}

/* 环境探针跟着过渡量走：过半才换贴图，避免一帧内两套反射互相打架。
 * 状态与档位表都收进 shared quality.js，这里只提供场景上下文。 */
const envController = createEnvController({
  scene,
  ensureEnv,
  isNight: () => weatherK >= 0.5,
});
/* 环境探针（PMREM）放到首帧之后生成：软件渲染/低配机上它会把启动
 * 卡住好几秒；先让场景可进、可走，下一帧再补环境反射。 */
let envDeferred = true;
function applyEnv() {
  if (envDeferred) return;
  envController.apply(perf.tier);
}

/* 日轮 / 月轮。夜雨时整体隐掉，只留天色。 */
let sunSprite = null;
{
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(128, 128, 4, 128, 128, 126);
  gr.addColorStop(0, 'rgba(225,238,244,0.9)');
  gr.addColorStop(0.16, 'rgba(190,214,224,0.62)');
  gr.addColorStop(0.4, 'rgba(130,164,178,0.18)');
  gr.addColorStop(1, 'rgba(80,110,124,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  sunSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: tex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
      opacity: 0.34,
    })
  );
  sunSprite.scale.set(95, 95, 1);
  sunSprite.material.opacity = 0.34;
  sunSprite.position.copy(SUN_DIR).multiplyScalar(900);
  scene.add(sunSprite);
}

const sun = new THREE.DirectionalLight(0x9ab6c8, 2.6);
sun.position.copy(SUN_DIR).multiplyScalar(180);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.near = 20;
sun.shadow.camera.far = 340;
sun.shadow.camera.left = -58;
sun.shadow.camera.right = 58;
sun.shadow.camera.top = 58;
sun.shadow.camera.bottom = -58;
sun.shadow.bias = -0.0007;
sun.shadow.normalBias = 0.025;
scene.add(sun);

/* 主光是左后方 11° 的暖阳，庭院大半在崖壁的长影里。
 * 这盏冷天光负责把暗部从「脏棕」拉回「清晨的青灰」：
 * 亮度 1.45 刚好托住石坪和牌坊正面，色温仍明显偏冷。 */
const fill = new THREE.DirectionalLight(0x5f95a8, 1.1);
fill.position.set(30, 34, 72);
scene.add(fill);

/* 半球光给一点地面反弹，但压住强度——阴影里要能看清砖缝，
 * 又不能把灯笼和窗洞的亮压平。地面色从土棕往灰褐收，少一点脏黄。 */
const hemi = new THREE.HemisphereLight(0x4f8795, 0x0a1513, 0.5);
scene.add(hemi);
const amb = new THREE.AmbientLight(0x0d222c, 0.28);
scene.add(amb);

/* ------------------------------ 天气 ------------------------------ */
/* 两套预设共用同一批灯光和材质：
 *   dawn：清晨低角度暖阳（当前默认）
 *   rain：夜雨，冷月光 + 湿地面 + 雨丝 + 偶尔的远雷
 * 切换只改参数和可见性，不重建场景。 */

let weatherMode = 'dawn';
const wetMats = [];
const dimBasics = [];
const lampLights = [];
const weatherHide = [];
/* 贴塔基和塔门的灯本来就亮，夜雨不能跟着提：单独给一套日夜强度。 */
const nightLights = [];
function registerNightLight(light, nightIntensity) {
  light.userData.noWeatherBoost = true;
  nightLights.push({ light, day: light.intensity, night: nightIntensity });
}
/* 加法混合的光晕不走 dimBasics（那里只压普通混合），
 * 用固有色压暗，避开 glowNodes 每帧改透明度的脉冲。 */
const nightTints = [];
function registerNightTint(mat, nightColor) {
  if (!mat || !mat.color) return;
  nightTints.push({ mat, day: mat.color.clone(), night: new THREE.Color(nightColor) });
}

/* 地面类材质登记：夜雨时压低粗糙度、加深固有色，让石面吃住灯光。 */
function registerWet(mat, wetRough, wetMetal, wetShade = 0.72) {
  if (!mat || !mat.color) return;
  wetMats.push({
    mat,
    dryColor: mat.color.clone(),
    dryRough: mat.roughness,
    dryMetal: mat.metalness,
    wetRough,
    wetMetal,
    wetShade,
  });
}

/* 雨丝：一圈跟着相机走的线，落在 34×26×34 的盒子里。 */
const RAIN_N = 1500;
const RAIN_W = 34;
const RAIN_H = 26;
const RAIN_D = 34;
const RAIN_WIND_X = -3.2;
const RAIN_WIND_Z = -1.4;
const rainDrop = new Float32Array(RAIN_N * 4);
const rainLen = new Float32Array(RAIN_N);
let rainGroup = null;
let rainGeo = null;
/* 保留材质引用，天气过渡时按雨量线性改透明度，不再硬切显隐。 */
let rainMat = null;

function writeRain(dt) {
  if (!rainGeo) return;
  const pos = rainGeo.attributes.position.array;
  const n = Math.max(2, Math.floor(RAIN_N * rainDraw));
  for (let i = 0; i < n; i++) {
    const o = i * 4;
    let x = rainDrop[o];
    let y = rainDrop[o + 1];
    let z = rainDrop[o + 2];
    const v = rainDrop[o + 3];
    if (dt > 0) {
      y -= v * dt;
      x += RAIN_WIND_X * dt;
      z += RAIN_WIND_Z * dt;
      if (y < 0) {
        y += RAIN_H;
        x = (Math.random() - 0.5) * RAIN_W;
        z = (Math.random() - 0.5) * RAIN_D;
      }
      if (x < -RAIN_W / 2) x += RAIN_W;
      else if (x > RAIN_W / 2) x -= RAIN_W;
      if (z < -RAIN_D / 2) z += RAIN_D;
      else if (z > RAIN_D / 2) z -= RAIN_D;
      rainDrop[o] = x;
      rainDrop[o + 1] = y;
      rainDrop[o + 2] = z;
    }
    const len = rainLen[i];
    const b = i * 6;
    pos[b] = x;
    pos[b + 1] = y;
    pos[b + 2] = z;
    pos[b + 3] = x + (RAIN_WIND_X / v) * len * 0.9;
    pos[b + 4] = y - len;
    pos[b + 5] = z + (RAIN_WIND_Z / v) * len * 0.9;
  }
  rainGeo.attributes.position.needsUpdate = true;
}

function syncRain() {
  if (!rainGroup) return;
  /* 雨盒底部贴地：相机抬到 18 米看远景时，雨丝仍然从地面往上铺满画面，
   * 而不是整块浮在半空。 */
  rainGroup.position.set(camera.position.x, 0, camera.position.z);
}

function buildRain() {
  for (let i = 0; i < RAIN_N; i++) {
    rainDrop[i * 4] = (Math.random() - 0.5) * RAIN_W;
    rainDrop[i * 4 + 1] = Math.random() * RAIN_H;
    rainDrop[i * 4 + 2] = (Math.random() - 0.5) * RAIN_D;
    rainDrop[i * 4 + 3] = 12 + Math.random() * 9;
    rainLen[i] = 0.55 + Math.random() * 0.6;
  }
  rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(RAIN_N * 6), 3));
  rainGeo.setDrawRange(0, RAIN_N * 2);
  const mat = new THREE.LineBasicMaterial({
    color: 0x9fb6ca,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
  });
  rainMat = mat;
  const lines = new THREE.LineSegments(rainGeo, mat);
  lines.frustumCulled = false;
  rainGroup = new THREE.Group();
  rainGroup.add(lines);
  rainGroup.visible = false;
  scene.add(rainGroup);
  writeRain(0);
  syncRain();
}

/* 水洼：夜雨才出现。用软边椭圆贴片，低粗糙度吃灯笼的高光。 */
let puddleGroup = null;
let puddleMat = null;
function buildPuddles() {
  const tex = canvasTexture(128, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const gr = g.createRadialGradient(w / 2, h / 2, 3, w / 2, h / 2, w / 2);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.6, 'rgba(255,255,255,.9)');
    gr.addColorStop(0.85, 'rgba(255,255,255,.38)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    g.beginPath();
    g.ellipse(w * 0.5, h * 0.52, w * 0.4, h * 0.33, 0.2, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.ellipse(w * 0.36, h * 0.44, w * 0.2, h * 0.15, -0.5, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.ellipse(w * 0.64, h * 0.62, w * 0.17, h * 0.13, 0.7, 0, Math.PI * 2);
    g.fill();
  });
  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    color: 0x101a24,
    roughness: 0.16,
    metalness: 0.12,
    opacity: 0.42,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });
  puddleMat = mat;
  puddleGroup = new THREE.Group();
  puddleGroup.visible = false;
  [
    [-1.3, 22.6, 1.35, 0.2], [1.9, 20.2, 0.9, 1.1], [-2.2, 16.4, 1.1, 0.6],
    [1.2, 12.8, 0.8, 2.2], [-1.0, 8.6, 1.45, 0.35], [2.4, 4.2, 0.95, 1.7],
    [-2.6, 0.4, 1.0, 0.9], [6.8, 3.4, 0.75, 2.6],
  ].forEach(([x, z, s, rot]) => {
    const m = new THREE.Mesh(new THREE.CircleGeometry(1, 28), mat);
    m.rotation.x = -Math.PI / 2;
    m.rotation.z = rot;
    m.scale.set(s * 1.55, s * 0.78, 1);
    m.position.set(x, 0.055, z);
    puddleGroup.add(m);
  });
  scene.add(puddleGroup);
}

/* ------------------------------ 画质档位 ------------------------------ */
/* 三档只动最吃 GPU 的四项：像素比、泛光强度、阴影贴图、雨丝条数。
 * 不重建场景、不关特效，切档只掉一点锐度和雨密度，观感不断层。
 * 自动升降带滞回：降档看 42 fps 以下持续 1.8 秒，升档看 55 fps 以上持续 7 秒，
 * 中间留出锁定期，避免在阈值附近来回抖。 */
const perf = {
  /* ?q= 指定时锁档；未指定时桌面高、移动中，并保留自动降档兜底。 */
  tier: INITIAL_TIER,
  auto: Q_INDEX < 0,
  ema: 1 / 60,
  badT: 0,
  goodT: 0,
  lockT: 3,
  changes: 0,
};
let bloomBase = 0.36;
let rainDraw = 1;
let firstFrameMs = 0;

function applyBloom() {
  bloom.strength = bloomBase * tierConf(perf.tier).bloom;
}

function applyShadowSize(size) {
  if (sun.shadow.mapSize.x === size) return;
  if (sun.shadow.map) {
    sun.shadow.map.dispose();
    sun.shadow.map = null;
  }
  sun.shadow.mapSize.set(size, size);
}

function applyRainDraw(k) {
  rainDraw = k;
  if (rainGeo) rainGeo.setDrawRange(0, Math.max(2, Math.floor(RAIN_N * k) * 2));
}

function applyQualityTier(i) {
  perf.tier = clamp(Math.round(i), 0, BH_TIERS.length - 1);
  const q = tierConf(perf.tier);
  const ratio = Math.min(window.devicePixelRatio || 1, q.pixel);
  if (Math.abs(renderer.getPixelRatio() - ratio) > 0.001) renderer.setPixelRatio(ratio);
  applyBloom();
  applyShadowSize(q.shadow);
  applyRainDraw(q.rain);
  applyEnv();
  applyTierExtras();
  shadowDirty = true;
  resize();
}

/* 手动切档会关掉自动；自动切档只改档位，不动开关。 */
function setQualityIndex(i, opts = {}) {
  const before = perf.tier;
  applyQualityTier(i);
  perf.lockT = 2.2;
  perf.badT = 0;
  perf.goodT = 0;
  if (opts.manual) perf.auto = false;
  if (perf.tier !== before) perf.changes++;
  return perf.tier;
}

function samplePerf(rawDt) {
  if (!perf.auto || !(rawDt > 0) || rawDt > 0.5) return;
  perf.ema += (rawDt - perf.ema) * 0.08;
  if (perf.lockT > 0) {
    perf.lockT -= rawDt;
    perf.badT = 0;
    perf.goodT = 0;
    return;
  }
  if (perf.ema > 1 / 42) {
    perf.badT += rawDt;
    perf.goodT = Math.max(0, perf.goodT - rawDt * 0.5);
  } else if (perf.ema < 1 / 55) {
    perf.goodT += rawDt;
    perf.badT = Math.max(0, perf.badT - rawDt * 0.5);
  } else {
    perf.badT = Math.max(0, perf.badT - rawDt);
    perf.goodT = Math.max(0, perf.goodT - rawDt);
  }
  if (perf.badT > 1.8 && perf.tier < BH_TIERS.length - 1) setQualityIndex(perf.tier + 1);
  else if (perf.goodT > 7 && perf.tier > 0) setQualityIndex(perf.tier - 1);
}

/* 远雷：一闪即收，不配声音。 */
const flashLight = new THREE.DirectionalLight(0xd6e4ff, 0);
flashLight.position.set(40, 90, 30);
scene.add(flashLight);
let nextFlash = 8;
let flashT = 0;
let puddleRippleT = 0.2;

/* 建完场景后收一次：灯笼、可压暗的无光材质、需要随天气隐藏的粒子。 */
function collectWeatherTargets() {
  const heroLights = new Set([heroFill, heroFaceFill, heroKey, heroRim]);
  scene.traverse((o) => {
    if (o.isPointLight && !heroLights.has(o) && o !== flashLight) {
      if (o.userData.noWeatherBoost) return;
      lampLights.push({ light: o, intensity: o.intensity, distance: o.distance });
    }
    const mats = o.material
      ? Array.isArray(o.material) ? o.material : [o.material]
      : [];
    mats.forEach((m) => {
      if (!m || (!m.isMeshBasicMaterial && !m.isSpriteMaterial)) return;
      if (m.blending !== THREE.NormalBlending) return;
      if (m.userData.weatherDim) return;
      m.userData.weatherDim = true;
      dimBasics.push({ mat: m, color: m.color.clone(), opacity: m.opacity });
    });
  });
}

const DAWN_SKY = {
  low: [0.018, 0.052, 0.064], mid: [0.010, 0.030, 0.044], high: [0.003, 0.010, 0.020],
  horizon: [0.055, 0.115, 0.13], horizonAmt: 0.18,
  glow: [0.45, 0.62, 0.68], glowAmt: 0.12,
  sunTint: [0.62, 0.74, 0.82], sunDisc: 1.0,
};
const RAIN_SKY = {
  low: [0.042, 0.056, 0.080], mid: [0.018, 0.026, 0.042], high: [0.008, 0.012, 0.022],
  horizon: [0.10, 0.12, 0.16], horizonAmt: 0.18,
  glow: [0.40, 0.48, 0.62], glowAmt: 0.06,
  sunTint: [0.62, 0.70, 0.85], sunDisc: 0.12,
};

function updateWeatherButton() {
  const b = document.querySelector('#btn-weather');
  if (b) {
    b.textContent = weatherMode === 'rain' ? '晨 · 晴' : '夜 · 雨';
    b.classList.toggle('night', weatherMode === 'rain');
  }
}

/* 天气过渡：切换前抓一份观感快照，把目标预设先写进场景，
 * 再在「旧快照 → 新快照」之间插值 1.15 秒。
 * 灯光、雾、天空、湿材质、泛光、人物边缘光都走这条通道；
 * 雨幕/水洼/日轮用 weatherK 单独控制透明度与显隐。 */
const WEATHER_FADE = 1.15;
let weatherK = 0; /* 0 = 清晨，1 = 夜雨 */
let weatherFading = false;
let weatherFadeT = 0;
let weatherFrom = null;
let weatherTo = null;

function weatherSnapshot() {
  return {
    k: weatherK,
    fogColor: scene.fog.color.clone(),
    fogDensity: scene.fog.density,
    exposure: renderer.toneMappingExposure,
    sunColor: sun.color.clone(),
    sunInt: sun.intensity,
    sunPos: sun.position.clone(),
    fillColor: fill.color.clone(),
    fillInt: fill.intensity,
    hemiSky: hemi.color.clone(),
    hemiGround: hemi.groundColor.clone(),
    hemiInt: hemi.intensity,
    ambColor: amb.color.clone(),
    ambInt: amb.intensity,
    bloomBase,
    bloomRadius: bloom.radius,
    bloomThreshold: bloom.threshold,
    vignette: grade.uniforms.uVignette.value,
    grain: grade.uniforms.uGrain.value,
    skySunDir: skyUniforms.sunDir.value.clone(),
    skyLow: skyUniforms.uLow.value.clone(),
    skyMid: skyUniforms.uMid.value.clone(),
    skyHigh: skyUniforms.uHigh.value.clone(),
    skyHorizon: skyUniforms.uHorizon.value.clone(),
    skyHorizonAmt: skyUniforms.uHorizonAmt.value,
    skyGlow: skyUniforms.uGlow.value.clone(),
    skyGlowAmt: skyUniforms.uGlowAmt.value,
    skySunTint: skyUniforms.uSunTint.value.clone(),
    skySunDisc: skyUniforms.uSunDisc.value,
    wet: wetMats.map((w) => [w.mat.roughness, w.mat.metalness, w.mat.color.clone()]),
    dim: dimBasics.map((d) => [d.mat.color.clone(), d.mat.transparent ? d.mat.opacity : null]),
    lamp: lampLights.map((l) => [l.light.intensity, l.light.distance]),
    night: nightLights.map((n) => n.light.intensity),
    tints: nightTints.map((t) => t.mat.color.clone()),
    rim: [
      heroRimFx.color.value.clone(), heroRimFx.strength.value,
      foeRimFx.color.value.clone(), foeRimFx.strength.value,
      bossRimFx.color.value.clone(), bossRimFx.strength.value,
      npcRimFx.color.value.clone(), npcRimFx.strength.value,
    ],
  };
}

function weatherApplyScreen(k) {
  if (rainMat) rainMat.opacity = 0.22 * k;
  if (rainGroup) rainGroup.visible = k > 0.004;
  if (puddleMat) puddleMat.opacity = 0.42 * k;
  if (puddleGroup) puddleGroup.visible = k > 0.004;
  if (sunSprite) {
    sunSprite.material.opacity = 0.95 * (1 - k);
    sunSprite.visible = k < 0.996;
  }
  /* 白天才看的粒子（光柱、尘埃、萤火）过半就收，晚了会和雨丝打架。 */
  weatherHide.forEach((o) => { o.visible = k < 0.5; });
}

function weatherBlendApply(a, b, t) {
  if (!a || !b) return;
  const L = THREE.MathUtils.lerp;
  scene.fog.color.copy(a.fogColor).lerp(b.fogColor, t);
  scene.fog.density = L(a.fogDensity, b.fogDensity, t);
  renderer.toneMappingExposure = L(a.exposure, b.exposure, t);

  sun.color.copy(a.sunColor).lerp(b.sunColor, t);
  sun.intensity = L(a.sunInt, b.sunInt, t);
  /* 光源方向也要跟着转：只在颜色上过渡、影子却瞬间甩到另一边会很跳。 */
  sun.position.copy(a.sunPos).lerp(b.sunPos, t).normalize().multiplyScalar(180);
  fill.color.copy(a.fillColor).lerp(b.fillColor, t);
  fill.intensity = L(a.fillInt, b.fillInt, t);
  hemi.color.copy(a.hemiSky).lerp(b.hemiSky, t);
  hemi.groundColor.copy(a.hemiGround).lerp(b.hemiGround, t);
  hemi.intensity = L(a.hemiInt, b.hemiInt, t);
  amb.color.copy(a.ambColor).lerp(b.ambColor, t);
  amb.intensity = L(a.ambInt, b.ambInt, t);

  bloomBase = L(a.bloomBase, b.bloomBase, t);
  bloom.radius = L(a.bloomRadius, b.bloomRadius, t);
  bloom.threshold = L(a.bloomThreshold, b.bloomThreshold, t);
  applyBloom();
  grade.uniforms.uVignette.value = L(a.vignette, b.vignette, t);
  grade.uniforms.uGrain.value = L(a.grain, b.grain, t);

  skyUniforms.sunDir.value.copy(a.skySunDir).lerp(b.skySunDir, t).normalize();
  skyUniforms.uLow.value.copy(a.skyLow).lerp(b.skyLow, t);
  skyUniforms.uMid.value.copy(a.skyMid).lerp(b.skyMid, t);
  skyUniforms.uHigh.value.copy(a.skyHigh).lerp(b.skyHigh, t);
  skyUniforms.uHorizon.value.copy(a.skyHorizon).lerp(b.skyHorizon, t);
  skyUniforms.uHorizonAmt.value = L(a.skyHorizonAmt, b.skyHorizonAmt, t);
  skyUniforms.uGlow.value.copy(a.skyGlow).lerp(b.skyGlow, t);
  skyUniforms.uGlowAmt.value = L(a.skyGlowAmt, b.skyGlowAmt, t);
  skyUniforms.uSunTint.value.copy(a.skySunTint).lerp(b.skySunTint, t);
  skyUniforms.uSunDisc.value = L(a.skySunDisc, b.skySunDisc, t);

  wetMats.forEach((w, i) => {
    const A = a.wet[i];
    const B = b.wet[i];
    if (!A || !B) return;
    w.mat.roughness = L(A[0], B[0], t);
    w.mat.metalness = L(A[1], B[1], t);
    w.mat.color.copy(A[2]).lerp(B[2], t);
  });
  dimBasics.forEach((d, i) => {
    const A = a.dim[i];
    const B = b.dim[i];
    if (!A || !B) return;
    d.mat.color.copy(A[0]).lerp(B[0], t);
    if (d.mat.transparent && A[1] != null && B[1] != null) d.mat.opacity = L(A[1], B[1], t);
  });
  lampLights.forEach((l, i) => {
    const A = a.lamp[i];
    const B = b.lamp[i];
    if (!A || !B) return;
    l.light.intensity = L(A[0], B[0], t);
    l.light.distance = L(A[1], B[1], t);
  });
  nightLights.forEach((n, i) => {
    if (a.night[i] == null || b.night[i] == null) return;
    n.light.intensity = L(a.night[i], b.night[i], t);
  });
  nightTints.forEach((c, i) => {
    if (!a.tints[i] || !b.tints[i]) return;
    c.mat.color.copy(a.tints[i]).lerp(b.tints[i], t);
  });
  heroRimFx.color.value.copy(a.rim[0]).lerp(b.rim[0], t);
  heroRimFx.strength.value = L(a.rim[1], b.rim[1], t);
  foeRimFx.color.value.copy(a.rim[2]).lerp(b.rim[2], t);
  foeRimFx.strength.value = L(a.rim[3], b.rim[3], t);
  bossRimFx.color.value.copy(a.rim[4]).lerp(b.rim[4], t);
  bossRimFx.strength.value = L(a.rim[5], b.rim[5], t);
  npcRimFx.color.value.copy(a.rim[6]).lerp(b.rim[6], t);
  npcRimFx.strength.value = L(a.rim[7], b.rim[7], t);

  weatherK = L(a.k, b.k, t);
  weatherApplyScreen(weatherK);
  applyEnv();
}

function updateWeatherBlend(dt) {
  if (!weatherFading) return;
  weatherFadeT += dt;
  const raw = clamp(weatherFadeT / WEATHER_FADE, 0, 1);
  /* easeInOutQuad：前段先动雾和灯，中段换色，尾巴收稳。 */
  const t = raw < 0.5 ? 2 * raw * raw : 1 - Math.pow(-2 * raw + 2, 2) / 2;
  weatherBlendApply(weatherFrom, weatherTo, t);
  if (raw >= 1) {
    weatherFading = false;
    weatherBlendApply(weatherFrom, weatherTo, 1);
  }
}

function applyWeather(name, instant = false) {
  const before = instant ? null : weatherSnapshot();
  weatherMode = name === 'rain' ? 'rain' : 'dawn';
  const night = weatherMode === 'rain';

  scene.fog.color.setHex(night ? 0x0b1620 : BACKHILL_ENV.fogColor);
  scene.fog.density = night ? 0.0062 : BACKHILL_ENV.fogDensity;
  renderer.toneMappingExposure = night ? 1.04 : 1.0;

  if (night) {
    sun.color.setHex(0x93a9cc);
    sun.intensity = 0.72;
    sun.position.copy(MOON_DIR).multiplyScalar(180);
    fill.color.setHex(0x5f7fa0);
    fill.intensity = 0.7;
    hemi.color.setHex(0x3d5267);
    hemi.groundColor.setHex(0x0d1214);
    hemi.intensity = 0.42;
    amb.color.setHex(0x1b2a3c);
    amb.intensity = 0.18;
    bloomBase = 0.22;
    applyBloom();
    bloom.radius = 0.7;
    bloom.threshold = 0.92;
    grade.uniforms.uVignette.value = 0.88;
    grade.uniforms.uGrain.value = 0.04;
  } else {
    sun.color.setHex(0x9ab6c8);
    sun.intensity = 2.6;
    sun.position.copy(SUN_DIR).multiplyScalar(180);
    fill.color.setHex(0x5f95a8);
    fill.intensity = 1.1;
    hemi.color.setHex(0x4f8795);
    hemi.groundColor.setHex(0x0a1513);
    hemi.intensity = 0.5;
    amb.color.setHex(0x0d222c);
    amb.intensity = 0.28;
    bloomBase = 0.20;
    applyBloom();
    bloom.radius = 0.62;
    bloom.threshold = 0.92;
    grade.uniforms.uVignette.value = 0.86;
    grade.uniforms.uGrain.value = 0.032;
  }

  const s = night ? RAIN_SKY : DAWN_SKY;
  skyUniforms.sunDir.value = night ? MOON_DIR : SUN_DIR;
  skyUniforms.uLow.value.setRGB(...s.low);
  skyUniforms.uMid.value.setRGB(...s.mid);
  skyUniforms.uHigh.value.setRGB(...s.high);
  skyUniforms.uHorizon.value.setRGB(...s.horizon);
  skyUniforms.uHorizonAmt.value = s.horizonAmt;
  skyUniforms.uGlow.value.setRGB(...s.glow);
  skyUniforms.uGlowAmt.value = s.glowAmt;
  skyUniforms.uSunTint.value.setRGB(...s.sunTint);
  skyUniforms.uSunDisc.value = s.sunDisc;

  if (sunSprite) sunSprite.visible = !night;

  wetMats.forEach((w) => {
    if (night) {
      w.mat.roughness = w.wetRough;
      w.mat.metalness = w.wetMetal;
      w.mat.color.copy(w.dryColor).multiplyScalar(w.wetShade);
    } else {
      w.mat.roughness = w.dryRough;
      w.mat.metalness = w.dryMetal;
      w.mat.color.copy(w.dryColor);
    }
  });

  dimBasics.forEach((d) => {
    if (night) {
      d.mat.color.copy(d.color).multiplyScalar(0.34);
      if (d.mat.transparent) d.mat.opacity = d.opacity * 0.8;
    } else {
      d.mat.color.copy(d.color);
      if (d.mat.transparent) d.mat.opacity = d.opacity;
    }
  });

  lampLights.forEach((l) => {
    l.light.intensity = l.intensity * (night ? 1.35 : 1);
    l.light.distance = l.distance * (night ? 1.15 : 1);
  });
  nightLights.forEach((n) => { n.light.intensity = night ? n.night : n.day; });
  nightTints.forEach((t) => { t.mat.color.copy(night ? t.night : t.day); });

  flashLight.intensity = 0;
  flashT = 0;
  nextFlash = performance.now() / 1000 + 6 + Math.random() * 10;
  shadowDirty = true;

  /* 人物边缘光跟天候换色：二版白天也走冷青轮廓，不再给暖边。 */
  heroRimFx.color.value.setHex(night ? 0x9fc6ff : 0xbfe0ea);
  heroRimFx.strength.value = night ? 0.52 : 0.36;
  foeRimFx.color.value.setHex(night ? 0x9fc0ff : 0xd07a6a);
  foeRimFx.strength.value = night ? 0.58 : 0.4;
  bossRimFx.color.value.setHex(night ? 0xb8a0ff : 0xc06a5a);
  npcRimFx.color.value.setHex(night ? 0xa8c8ff : 0x9fc0c8);

  updateWeatherButton();
  /* 声音跟天气走：雨声在切换时慢慢推上来，不硬切。 */
  ambienceSet(weatherMode);

  if (instant) {
    weatherFading = false;
    weatherK = night ? 1 : 0;
    weatherApplyScreen(weatherK);
    applyEnv();
    return;
  }

  /* 目标预设已经写进场景，抓下这份终值，再从旧快照起步慢慢追过去。
   * k 不能从 weatherSnapshot 里取（那里还是旧值），按目标天候显式写。 */
  weatherTo = weatherSnapshot();
  weatherTo.k = night ? 1 : 0;
  weatherFrom = before;
  weatherFadeT = 0;
  weatherFading = true;
  weatherBlendApply(weatherFrom, weatherTo, 0);
}

function toggleWeather() {
  /* 天候是入坪前的构筑选择，打到一半再切会两边占便宜。 */
  if (trial.active || trial.choosing || pactOpen || resultOpen) {
    toast('天候入坪前定下');
    return;
  }
  sfx('click');
  applyWeather(weatherMode === 'rain' ? 'dawn' : 'rain');
}

function updateWeather(t, dt) {
  /* 过渡尾巴也要继续推雨：k 没到 0 之前，雨幕还在慢慢收。 */
  if (weatherK <= 0.004) return;
  syncRain();
  writeRain(dt);
  /* 积水自己也要有雨点：隔半拍随机在某块水面扩一圈。 */
  puddleRippleT -= dt;
  if (puddleRippleT <= 0) {
    puddleRippleT = 0.22 + Math.random() * 0.34;
    if (puddleGroup && puddleGroup.visible && puddleGroup.children.length) {
      const m = puddleGroup.children[(Math.random() * puddleGroup.children.length) | 0];
      spawnRipple(
        m.position.x + (Math.random() - 0.5) * m.scale.x * 0.7,
        m.position.z + (Math.random() - 0.5) * m.scale.y * 1.1,
        0.5 + Math.random() * 0.5
      );
    }
  }
  /* 远雷只在雨势到位时打：刚开始转雨就劈一道会露馅。 */
  if (weatherMode === 'rain' && weatherK > 0.45) {
    if (flashT > 0) {
      flashT = Math.max(0, flashT - dt);
      flashLight.intensity = 26 * Math.pow(flashT / 0.18, 2);
    } else if (t > nextFlash) {
      flashT = 0.18;
      flashLight.intensity = 26;
      nextFlash = t + 10 + Math.random() * 16;
      /* 先见闪、后闻雷：按距离随机压后 0.3~0.7 秒。 */
      setTimeout(() => sfx('thunder'), 300 + Math.random() * 400);
    }
  } else if (flashLight.intensity !== 0) {
    flashLight.intensity = 0;
    flashT = 0;
  }
}

/* ------------------------------ 工具贴图 ------------------------------ */

function canvasTexture(size, draw, opts = {}) {
  const c = document.createElement('canvas');
  c.width = opts.w || size;
  c.height = opts.h || size;
  const g = c.getContext('2d');
  draw(g, c.width, c.height);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = opts.srgb === false ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  if (opts.repeat) {
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(opts.repeat[0], opts.repeat[1]);
  }
  tex.anisotropy = Math.min(16, MAXANISO);
  return tex;
}

function stoneTexture(repeat = 4) {
  return canvasTexture(512, (g, w, h) => {
    g.fillStyle = '#77766b';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 5200; i++) {
      const v = 38 + Math.random() * 40;
      g.fillStyle = `rgba(${v + 26},${v + 24},${v + 18},${0.05 + Math.random() * 0.1})`;
      g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 4, 1 + Math.random() * 3);
    }
    // 石缝
    g.strokeStyle = 'rgba(32,34,30,.38)';
    g.lineWidth = 1.4;
    for (let i = 0; i < 18; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      g.beginPath();
      g.moveTo(x, y);
      let px = x;
      let py = y;
      for (let k = 0; k < 4; k++) {
        px += (Math.random() - 0.5) * 90;
        py += (Math.random() - 0.5) * 90;
        g.lineTo(px, py);
      }
      g.stroke();
    }
    // 青苔
    for (let i = 0; i < 130; i++) {
      g.fillStyle = `rgba(48,72,42,${0.03 + Math.random() * 0.09})`;
      g.beginPath();
      g.arc(Math.random() * w, Math.random() * h, 3 + Math.random() * 14, 0, Math.PI * 2);
      g.fill();
    }
  }, { repeat: [repeat, repeat] });
}

/* 石面起伏：灰度图喂给 bumpMap。石缝刻深、板面有细颗粒和大块起伏，
 * 近看不再是一张平贴图，侧光扫过时能看见石板的厚度。 */
function stoneBumpTexture(repeat = 8) {
  return canvasTexture(512, (g, w, h) => {
    g.fillStyle = '#808080';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) {
      const v = 92 + Math.random() * 68;
      g.fillStyle = `rgb(${v},${v},${v})`;
      g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 1 + Math.random() * 3);
    }
    // 大块起伏：有的鼓、有的陷，打散机械感
    for (let i = 0; i < 72; i++) {
      const r = 8 + Math.random() * 38;
      const cx = Math.random() * w;
      const cy = Math.random() * h;
      const gr = g.createRadialGradient(cx, cy, 1, cx, cy, r);
      gr.addColorStop(0, Math.random() > 0.5 ? 'rgba(38,38,38,.5)' : 'rgba(214,214,214,.42)');
      gr.addColorStop(1, 'rgba(128,128,128,0)');
      g.fillStyle = gr;
      g.beginPath();
      g.arc(cx, cy, r, 0, Math.PI * 2);
      g.fill();
    }
    // 石缝：与主贴图同向的直缝，压深一点
    g.strokeStyle = 'rgba(20,20,20,.8)';
    g.lineWidth = 2.4;
    for (let i = 1; i < 4; i++) {
      g.beginPath();
      g.moveTo((i * w) / 4, 0);
      g.lineTo((i * w) / 4 + (Math.random() - 0.5) * 6, h);
      g.stroke();
    }
    for (let i = 1; i < 6; i++) {
      g.beginPath();
      g.moveTo(0, (i * h) / 6);
      g.lineTo(w, (i * h) / 6 + (Math.random() - 0.5) * 6);
      g.stroke();
    }
  }, { repeat: [repeat, repeat], srgb: false });
}

/* 粗糙度：石面大多涩，积水与苔痕处更滑，侧光下才有干湿变化。 */
function stoneRoughTexture(repeat = 8) {
  return canvasTexture(512, (g, w, h) => {
    g.fillStyle = '#d6d6d6';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 46; i++) {
      const r = 10 + Math.random() * 42;
      const cx = Math.random() * w;
      const cy = Math.random() * h;
      const gr = g.createRadialGradient(cx, cy, 1, cx, cy, r);
      const wet = Math.random() > 0.45;
      gr.addColorStop(0, wet ? 'rgba(92,92,92,.55)' : 'rgba(246,246,246,.5)');
      gr.addColorStop(1, 'rgba(214,214,214,0)');
      g.fillStyle = gr;
      g.beginPath();
      g.arc(cx, cy, r, 0, Math.PI * 2);
      g.fill();
    }
  }, { repeat: [repeat, repeat], srgb: false });
}

/* 石坪外沿的土/苔过渡圈：内侧透明，到石边突然变暗，再向外散开。
 * 专门用来吃掉“圆形石板直接切进草地”的那条硬边。 */
function plazaEdgeTexture() {
  return canvasTexture(512, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const cx = w / 2;
    const cy = h / 2;
    // 石坪半径 24 / 过渡圈半径 30 = 0.8，对应画布半径的 0.4。
    const gr = g.createRadialGradient(cx, cy, w * 0.3, cx, cy, w * 0.5);
    gr.addColorStop(0, 'rgba(52,58,36,0)');
    gr.addColorStop(0.73, 'rgba(52,58,36,0)');
    gr.addColorStop(0.8, 'rgba(48,52,32,.78)');
    gr.addColorStop(0.9, 'rgba(58,62,40,.5)');
    gr.addColorStop(1, 'rgba(64,68,44,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 300; i++) {
      const a = Math.random() * Math.PI * 2;
      const rr = w * (0.39 + Math.random() * 0.1);
      const x = cx + Math.cos(a) * rr;
      const y = cy + Math.sin(a) * rr;
      g.fillStyle = Math.random() > 0.5 ? 'rgba(64,88,42,.12)' : 'rgba(40,38,28,.14)';
      g.beginPath();
      g.arc(x, y, 2 + Math.random() * 11, 0, Math.PI * 2);
      g.fill();
    }
  });
}

/* 石坪整体 AO：中心亮、外沿暗，边缘再压一圈苔色。
 * 没有这一层，圆形石坪像一块悬空贴片，接不住草地。 */
function plazaAOTexture() {
  return canvasTexture(512, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, w * 0.08, w / 2, h / 2, w * 0.5);
    gr.addColorStop(0, 'rgba(235,235,235,1)');
    gr.addColorStop(0.55, 'rgba(208,208,208,1)');
    gr.addColorStop(0.86, 'rgba(150,150,150,1)');
    gr.addColorStop(1, 'rgba(96,96,96,1)');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {
      const v = 150 + Math.random() * 90;
      g.fillStyle = `rgba(${v},${v},${v},.2)`;
      g.beginPath();
      g.arc(Math.random() * w, Math.random() * h, 4 + Math.random() * 26, 0, Math.PI * 2);
      g.fill();
    }
  }, { srgb: false });
}

/* 草地底色：不是 UE 那张干草扫描，自己画一层带苔痕与草根的绿。
 * 大平面靠高 repeat 撑细节，远看是成片青绿，近看有草屑和土斑。 */
function meadowTexture(repeat = 150) {
  return canvasTexture(512, (g, w, h) => {
    const base = g.createLinearGradient(0, 0, w, h);
    base.addColorStop(0, '#7c8d55');
    base.addColorStop(0.45, '#8c9b64');
    base.addColorStop(1, '#6a7c4c');
    g.fillStyle = base;
    g.fillRect(0, 0, w, h);
    // 土斑与枯草
    for (let i = 0; i < 240; i++) {
      const r = 4 + Math.random() * 26;
      g.fillStyle = `rgba(${86 + Math.random() * 34},${74 + Math.random() * 26},${44 + Math.random() * 22},${0.04 + Math.random() * 0.1})`;
      g.beginPath();
      g.arc(Math.random() * w, Math.random() * h, r, 0, Math.PI * 2);
      g.fill();
    }
    // 草根与短叶
    for (let i = 0; i < 6400; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const len = 2 + Math.random() * 7;
      const v = Math.random();
      g.strokeStyle =
        v > 0.6
          ? `rgba(${126 + Math.random() * 42},${146 + Math.random() * 38},${76 + Math.random() * 24},.32)`
          : `rgba(${48 + Math.random() * 26},${66 + Math.random() * 26},${34 + Math.random() * 18},.22)`;
      g.lineWidth = 0.7 + Math.random() * 0.9;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + (Math.random() - 0.5) * 3, y - len);
      g.stroke();
    }
    // 零星小花
    for (let i = 0; i < 70; i++) {
      g.fillStyle = `rgba(${200 + Math.random() * 45},${196 + Math.random() * 40},${150 + Math.random() * 60},${0.22 + Math.random() * 0.28})`;
      g.beginPath();
      g.arc(Math.random() * w, Math.random() * h, 0.8 + Math.random() * 1.5, 0, Math.PI * 2);
      g.fill();
    }
  }, { repeat: [repeat, repeat] });
}

/* 主路：青石板，带缝、苔与磨损。每段路单独定 repeat，不拉成一整片泥。 */
function pathTexture() {
  return canvasTexture(512, (g, w, h) => {
    g.fillStyle = '#8b8a79';
    g.fillRect(0, 0, w, h);
    // 不规则石板
    const rows = 6;
    const cols = 3;
    for (let ry = 0; ry < rows; ry++) {
      for (let cx = 0; cx < cols; cx++) {
        const x = (cx + (ry % 2 ? 0.5 : 0)) * (w / cols) - 4;
        const y = ry * (h / rows) - 4;
        const ww = w / cols + 8;
        const hh = h / rows + 8;
        const v = 118 + Math.random() * 34;
        g.fillStyle = `rgb(${v},${v - 4},${v - 16})`;
        g.beginPath();
        g.moveTo(x + 6, y + 4);
        g.lineTo(x + ww - 8, y + 2 + Math.random() * 6);
        g.lineTo(x + ww - 3, y + hh - 8);
        g.lineTo(x + 5 + Math.random() * 6, y + hh - 4);
        g.closePath();
        g.fill();
        g.strokeStyle = 'rgba(52,52,44,.5)';
        g.lineWidth = 2;
        g.stroke();
      }
    }
    // 磨损与苔
    for (let i = 0; i < 2600; i++) {
      const v = Math.random();
      g.fillStyle = v > 0.65
        ? `rgba(${150 + Math.random() * 30},${146 + Math.random() * 26},${122 + Math.random() * 20},.08)`
        : `rgba(${40 + Math.random() * 30},${58 + Math.random() * 30},${34 + Math.random() * 20},.09)`;
      g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 1 + Math.random() * 2);
    }
    for (let i = 0; i < 90; i++) {
      g.fillStyle = `rgba(56,82,44,${0.05 + Math.random() * 0.12})`;
      g.beginPath();
      g.arc(Math.random() * w, Math.random() * h, 3 + Math.random() * 14, 0, Math.PI * 2);
      g.fill();
    }
  }, { repeat: [1, 1] });
}

/* 神道：庭院正中一条比两侧更深的整石带。
 * 不是再铺一层贴图，而是三列大石、每 1.6m 一道横缝、中间一条浅浮雕回纹，
 * 让玩家一进牌坊就有一条明确的视线轴，而不是踩在一块均匀的大饼上。 */
function spiritPathTexture() {
  return canvasTexture(512, (g, w, h) => {
    g.fillStyle = '#5f5d50';
    g.fillRect(0, 0, w, h);
    const cols = 3;
    for (let cx = 0; cx < cols; cx++) {
      const x = (cx * w) / cols;
      const v = 84 + Math.random() * 22;
      g.fillStyle = `rgb(${v},${v - 3},${v - 12})`;
      g.fillRect(x + 5, 4, w / cols - 10, h - 8);
      g.strokeStyle = 'rgba(34,34,28,.75)';
      g.lineWidth = 4;
      g.strokeRect(x + 5, 4, w / cols - 10, h - 8);
    }
    /* 中央浮雕带：两道边线夹一串方折回纹。 */
    const bx = w * 0.36;
    const bw = w * 0.28;
    g.strokeStyle = 'rgba(150,144,120,.5)';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(bx, 0); g.lineTo(bx, h);
    g.moveTo(bx + bw, 0); g.lineTo(bx + bw, h);
    g.stroke();
    g.strokeStyle = 'rgba(168,160,132,.34)';
    g.lineWidth = 4;
    for (let y = 18; y < h - 18; y += 64) {
      g.beginPath();
      g.moveTo(bx + 14, y);
      g.lineTo(bx + bw - 14, y);
      g.lineTo(bx + bw - 14, y + 30);
      g.lineTo(bx + 30, y + 30);
      g.lineTo(bx + 30, y + 52);
      g.stroke();
    }
    /* 每块石面再压一层苔与雨痕。 */
    for (let i = 0; i < 900; i++) {
      const a = Math.random();
      g.fillStyle = a > 0.6
        ? `rgba(${150 + Math.random() * 24},${148 + Math.random() * 20},${120 + Math.random() * 18},.07)`
        : `rgba(${34 + Math.random() * 22},${48 + Math.random() * 22},${30 + Math.random() * 16},.09)`;
      g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 1 + Math.random() * 2);
    }
  }, { repeat: [1, 15] });
}

/* 草叶贴图：透明底上的稀疏草叶。叶片刻意留空，避免每簇糊成一块绿板；
 * 颜色从根部深青过渡到叶尖偏黄，远景逆光时不会整片发黑。 */
function grassBladeTexture() {
  return canvasTexture(128, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    for (let i = 0; i < 11; i++) {
      const x0 = 14 + Math.random() * (w - 28);
      const lean = (Math.random() - 0.5) * 54;
      const tipX = x0 + lean;
      const tipY = 8 + Math.random() * 92;
      const wd = 0.9 + Math.random() * 1.3;
      const grd = g.createLinearGradient(x0, h, tipX, tipY);
      const dry = Math.random() > 0.72;
      if (dry) {
        grd.addColorStop(0, '#56672f');
        grd.addColorStop(0.5, '#909f48');
        grd.addColorStop(1, '#d6d187');
      } else {
        grd.addColorStop(0, '#48642a');
        grd.addColorStop(0.5, '#7d9b45');
        grd.addColorStop(1, '#c9da85');
      }
      g.fillStyle = grd;
      g.beginPath();
      g.moveTo(x0 - wd, h);
      g.quadraticCurveTo(x0 + lean * 0.3 - wd * 0.4, h * 0.46, tipX, tipY);
      g.quadraticCurveTo(x0 + lean * 0.3 + wd * 0.4, h * 0.46, x0 + wd, h);
      g.closePath();
      g.fill();
    }
  }, { w: 128, h: 256 });
}

function sigilTexture(sub = '渊') {
  return canvasTexture(1024, (g, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    g.clearRect(0, 0, w, h);
    g.strokeStyle = 'rgba(230,201,141,.92)';
    g.fillStyle = 'rgba(230,201,141,.9)';
    g.lineWidth = 3;
    const rings = [0.48, 0.36, 0.235];
    rings.forEach((r, i) => {
      g.beginPath();
      g.arc(cx, cy, w * r, 0, Math.PI * 2);
      g.globalAlpha = i === 0 ? 0.9 : 0.55;
      g.stroke();
    });
    g.globalAlpha = 0.55;
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const r1 = w * 0.372;
      const r2 = w * 0.465;
      g.lineWidth = i % 3 === 0 ? 3 : 1.2;
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      g.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
      g.stroke();
    }
    // 八卦爻线
    const tri = [7, 3, 5, 1, 6, 2, 4, 0];
    g.globalAlpha = 0.78;
    g.lineWidth = 5;
    tri.forEach((bits, i) => {
      const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
      const rr = w * 0.418;
      const cx2 = cx + Math.cos(a) * rr;
      const cy2 = cy + Math.sin(a) * rr;
      g.save();
      g.translate(cx2, cy2);
      g.rotate(a + Math.PI / 2);
      for (let b = 0; b < 3; b++) {
        const y = (b - 1) * 13;
        if (bits & (1 << b)) {
          g.beginPath();
          g.moveTo(-20, y);
          g.lineTo(20, y);
          g.stroke();
        } else {
          g.beginPath();
          g.moveTo(-20, y);
          g.lineTo(-4, y);
          g.moveTo(4, y);
          g.lineTo(20, y);
          g.stroke();
        }
      }
      g.restore();
    });
    // 中央字
    g.globalAlpha = 0.9;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = '210px "Lingxu Serif","Songti SC","STSong",serif';
    g.fillText(sub, cx, cy + 8);
  }, { srgb: true });
}

function runeTexture(glyph) {
  return canvasTexture(256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.strokeStyle = 'rgba(230,201,141,.8)';
    g.lineWidth = 2;
    g.strokeRect(16, 10, w - 32, h - 20);
    g.strokeStyle = 'rgba(230,201,141,.28)';
    g.strokeRect(24, 18, w - 48, h - 36);
    g.fillStyle = 'rgba(238,220,178,.92)';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = '100px "Lingxu Serif","Songti SC","STSong",serif';
    g.fillText(glyph, w / 2, h / 2 + 6);
  });
}

function scrollTexture() {
  return canvasTexture(1024, (g, w, h) => {
    // 纸
    const paper = g.createLinearGradient(0, 0, 0, h);
    paper.addColorStop(0, '#efe6cd');
    paper.addColorStop(0.5, '#e7dcc0');
    paper.addColorStop(1, '#d8cba9');
    g.fillStyle = paper;
    g.fillRect(0, 0, w, h);
    // 纸纤维
    for (let i = 0; i < 900; i++) {
      g.strokeStyle = `rgba(110,94,66,${0.015 + Math.random() * 0.035})`;
      g.lineWidth = 0.6 + Math.random();
      const x = Math.random() * w;
      const y = Math.random() * h;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + Math.random() * 34 - 17, y + Math.random() * 6 - 3);
      g.stroke();
    }
    // 墨山
    const ink = (alpha, color) => {
      g.globalAlpha = alpha;
      g.fillStyle = color;
    };
    ink(0.16, '#26302e');
    g.beginPath();
    g.moveTo(0, h * 0.62);
    g.bezierCurveTo(w * 0.12, h * 0.38, w * 0.22, h * 0.56, w * 0.34, h * 0.47);
    g.bezierCurveTo(w * 0.46, h * 0.34, w * 0.56, h * 0.55, w * 0.7, h * 0.44);
    g.bezierCurveTo(w * 0.82, h * 0.34, w * 0.92, h * 0.5, w, h * 0.45);
    g.lineTo(w, h);
    g.lineTo(0, h);
    g.closePath();
    g.fill();
    ink(0.3, '#1f2827');
    g.beginPath();
    g.moveTo(0, h * 0.78);
    g.bezierCurveTo(w * 0.14, h * 0.62, w * 0.26, h * 0.76, w * 0.4, h * 0.68);
    g.bezierCurveTo(w * 0.55, h * 0.58, w * 0.64, h * 0.74, w * 0.78, h * 0.66);
    g.bezierCurveTo(w * 0.9, h * 0.6, w * 0.96, h * 0.7, w, h * 0.68);
    g.lineTo(w, h);
    g.lineTo(0, h);
    g.closePath();
    g.fill();
    // 红日
    g.globalAlpha = 0.8;
    g.fillStyle = '#a8422f';
    g.beginPath();
    g.arc(w * 0.68, h * 0.3, 44, 0, Math.PI * 2);
    g.fill();
    // 剑光
    g.globalAlpha = 0.75;
    g.strokeStyle = '#f3ead4';
    g.lineWidth = 9;
    g.beginPath();
    g.moveTo(w * 0.14, h * 0.84);
    g.quadraticCurveTo(w * 0.38, h * 0.46, w * 0.58, h * 0.2);
    g.stroke();
    g.strokeStyle = 'rgba(70,92,96,.65)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(w * 0.15, h * 0.86);
    g.quadraticCurveTo(w * 0.39, h * 0.48, w * 0.6, h * 0.22);
    g.stroke();
    // 题字
    g.globalAlpha = 0.86;
    g.fillStyle = '#1b2424';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = '120px "Lingxu Serif","Songti SC","STSong",serif';
    g.fillText('剑', w * 0.87, h * 0.34);
    g.fillText('狱', w * 0.87, h * 0.56);
    g.font = '26px "Lingxu Serif","Songti SC","STSong",serif';
    g.globalAlpha = 0.45;
    const col = '一刀断尽前尘事，半卷残图照旧心。';
    for (let i = 0; i < col.length; i++) {
      g.fillText(col[i], w * 0.08, h * 0.16 + i * 34);
    }
    // 印章
    g.globalAlpha = 0.8;
    g.fillStyle = '#9e3529';
    g.fillRect(w * 0.78, h * 0.72, 74, 74);
    g.globalAlpha = 0.9;
    g.fillStyle = '#efe6cd';
    g.font = '30px "Lingxu Serif","Songti SC",serif';
    g.fillText('剑', w * 0.78 + 37, h * 0.72 + 26);
    g.fillText('狱', w * 0.78 + 37, h * 0.72 + 56);
    // 边缘做旧
    g.globalAlpha = 1;
    const edge = g.createRadialGradient(w / 2, h / 2, h * 0.2, w / 2, h / 2, w * 0.7);
    edge.addColorStop(0, 'rgba(60,44,24,0)');
    edge.addColorStop(0.8, 'rgba(60,44,24,.08)');
    edge.addColorStop(1, 'rgba(42,30,16,.38)');
    g.fillStyle = edge;
    g.fillRect(0, 0, w, h);
  }, { w: 1024, h: 640 });
}

function tabletTexture() {
  return canvasTexture(256, (g, w, h) => {
    g.fillStyle = '#3b3d37';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1800; i++) {
      const v = 34 + Math.random() * 32;
      g.fillStyle = `rgba(${v},${v + 2},${v - 2},${0.06 + Math.random() * 0.08})`;
      g.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }
    g.strokeStyle = 'rgba(210,196,158,.55)';
    g.lineWidth = 2;
    g.strokeRect(16, 16, w - 32, h - 32);
    g.fillStyle = 'rgba(230,216,178,.9)';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = '76px "Lingxu Serif","Songti SC","STSong",serif';
    g.fillText('烬', w / 2, h * 0.34);
    g.fillText('灯', w / 2, h * 0.52);
    g.font = '22px "Lingxu Serif","Songti SC",serif';
    g.globalAlpha = 0.55;
    g.fillText('夜叩山门', w / 2, h * 0.7);
  }, { w: 256, h: 512 });
}

function mistTexture() {
  return canvasTexture(256, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 6, w / 2, h / 2, w / 2);
    gr.addColorStop(0, 'rgba(226,234,230,0.5)');
    gr.addColorStop(0.55, 'rgba(216,226,222,0.17)');
    gr.addColorStop(1, 'rgba(210,222,218,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
  });
}

function shadowTexture() {
  return canvasTexture(256, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
    gr.addColorStop(0, 'rgba(0,0,0,0.52)');
    gr.addColorStop(0.45, 'rgba(0,0,0,0.28)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
  });
}

/* 幡旗：暗红底、金边、竖排字。比纯色面片多一层织物层次。 */
function bannerTexture(title, glyph) {
  return canvasTexture(256, (g, w, h) => {
    const base = g.createLinearGradient(0, 0, w, 0);
    base.addColorStop(0, '#4a1216');
    base.addColorStop(0.35, '#711d22');
    base.addColorStop(0.7, '#5a171b');
    base.addColorStop(1, '#3a0e11');
    g.fillStyle = base;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1200; i++) {
      g.fillStyle = `rgba(20,4,5,${0.02 + Math.random() * 0.05})`;
      g.fillRect(Math.random() * w, Math.random() * h, 2, 5 + Math.random() * 16);
    }
    g.strokeStyle = 'rgba(214,176,108,.7)';
    g.lineWidth = 5;
    g.strokeRect(14, 14, w - 28, h - 28);
    g.strokeStyle = 'rgba(214,176,108,.28)';
    g.lineWidth = 2;
    g.strokeRect(26, 26, w - 52, h - 52);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = 'rgba(238,214,160,.92)';
    g.font = '86px "Lingxu Serif","Songti SC","STSong",serif';
    if (glyph) g.fillText(glyph, w / 2, h * 0.24);
    g.font = '40px "Lingxu Serif","Songti SC","STSong",serif';
    const chars = (title || '').split('');
    chars.forEach((c, i) => g.fillText(c, w / 2, h * (0.46 + i * 0.095)));
    g.fillStyle = 'rgba(160,36,34,.9)';
    g.fillRect(w / 2 - 26, h * 0.83, 52, 52);
    g.fillStyle = 'rgba(233,210,160,.9)';
    g.font = '22px "Lingxu Serif","Songti SC",serif';
    g.fillText('墟', w / 2, h * 0.83 + 26);
  }, { w: 256, h: 1024 });
}

/* 匾额：深红黑漆底 + 内凹字板 + 描金刻字。
 * 上一版是一块平木板加一行字，正面又正好背光，远看就是一条黑牌。
 * 现在把字做成「刻」的：漆面、字口、金箔分三层，
 * 配合下面的 plaqueBump 吃侧光，正面才有浮雕感。 */
function plaqueTexture(text) {
  return canvasTexture(512, (g, w, h) => {
    const lac = g.createLinearGradient(0, 0, 0, h);
    lac.addColorStop(0, '#2b1410');
    lac.addColorStop(0.4, '#421f16');
    lac.addColorStop(1, '#1d0e0b');
    g.fillStyle = lac;
    g.fillRect(0, 0, w, h);
    /* 漆下木纹：只在暗部露一点，别做成木牌。 */
    for (let i = 0; i < 220; i++) {
      g.strokeStyle = `rgba(10,4,3,${0.04 + Math.random() * 0.08})`;
      g.lineWidth = 0.8 + Math.random() * 1.4;
      const y = Math.random() * h;
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(w, y + (Math.random() - 0.5) * 6);
      g.stroke();
    }
    /* 上半部一道极淡的方向光，让漆面不是纯色块。 */
    const sheen = g.createLinearGradient(0, 0, 0, h * 0.6);
    sheen.addColorStop(0, 'rgba(255,222,180,.10)');
    sheen.addColorStop(1, 'rgba(255,222,180,0)');
    g.fillStyle = sheen;
    g.fillRect(0, 0, w, h * 0.6);

    /* 内凹字板：比外框暗一档，四边压内阴影，下沿留一道受光。 */
    const pad = 30;
    g.fillStyle = 'rgba(9,3,2,.5)';
    g.fillRect(pad, pad, w - pad * 2, h - pad * 2);
    g.strokeStyle = 'rgba(0,0,0,.6)';
    g.lineWidth = 9;
    g.strokeRect(pad + 3, pad + 3, w - pad * 2 - 6, h - pad * 2 - 6);
    g.strokeStyle = 'rgba(255,206,150,.09)';
    g.lineWidth = 2;
    g.strokeRect(pad + 9, pad + 9, w - pad * 2 - 18, h - pad * 2 - 18);

    /* 外框：暗木边 + 双道金线 + 高光，替代原来两条等粗金框。 */
    g.strokeStyle = 'rgba(12,6,4,.9)';
    g.lineWidth = 16;
    g.strokeRect(8, 8, w - 16, h - 16);
    g.strokeStyle = 'rgba(198,156,94,.9)';
    g.lineWidth = 6;
    g.strokeRect(15, 15, w - 30, h - 30);
    g.strokeStyle = 'rgba(255,232,186,.5)';
    g.lineWidth = 1.6;
    g.strokeRect(20, 20, w - 40, h - 40);
    g.strokeStyle = 'rgba(150,108,58,.55)';
    g.lineWidth = 2;
    g.strokeRect(27, 27, w - 54, h - 54);

    /* 字：先落字口阴影，再压金箔。字口比金面低一档。 */
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    if ('letterSpacing' in g) g.letterSpacing = '6px';
    g.font = '700 104px "Lingxu Serif","Songti SC","STSong","SimSun",serif';
    g.fillStyle = 'rgba(6,2,1,.95)';
    g.fillText(text, w / 2, h / 2 + 7);
    const gold = g.createLinearGradient(0, h * 0.26, 0, h * 0.74);
    gold.addColorStop(0, 'rgba(250,228,176,1)');
    gold.addColorStop(0.46, 'rgba(218,176,108,1)');
    gold.addColorStop(1, 'rgba(152,106,52,1)');
    g.fillStyle = gold;
    g.fillText(text, w / 2, h / 2 + 2);
    g.fillStyle = 'rgba(255,248,220,.42)';
    g.fillText(text, w / 2, h / 2 - 1);

    /* 右下角小印：一方朱漆，别让整块牌只有正文。 */
    g.fillStyle = 'rgba(150,34,30,.82)';
    g.fillRect(w - 58, h - 54, 26, 26);
    g.fillStyle = 'rgba(240,214,164,.85)';
    g.font = '600 15px "Lingxu Serif","Songti SC","STSong",serif';
    g.fillText('墟', w - 45, h - 40);

    /* 边角旧痕：水渍 + 细裂，避免漆面太新。 */
    [[0, h, 90], [w, h, 110]].forEach(([cx, cy, r]) => {
      const st = g.createRadialGradient(cx, cy, 2, cx, cy, r);
      st.addColorStop(0, 'rgba(8,4,3,.34)');
      st.addColorStop(1, 'rgba(8,4,3,0)');
      g.fillStyle = st;
      g.fillRect(0, 0, w, h);
    });
    g.strokeStyle = 'rgba(8,4,3,.45)';
    g.lineWidth = 1;
    [[372, 30, 398, 96], [40, 110, 74, 150]].forEach(([x1, y1, x2, y2]) => {
      g.beginPath();
      g.moveTo(x1, y1);
      g.quadraticCurveTo((x1 + x2) / 2 + 6, (y1 + y2) / 2, x2, y2);
      g.stroke();
    });
  }, { w: 512, h: 160 });
}

/* 与 plaqueTexture 同一版式的灰度图，只给 bumpMap 用。
 * 亮＝凸起：外框、字面、印章；黑＝凹槽。 */
function plaqueBump(text) {
  return canvasTexture(512, (g, w, h) => {
    g.fillStyle = '#000';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#8a8a8a';
    g.fillRect(10, 10, w - 20, h - 20);
    g.fillStyle = '#1c1c1c';
    g.fillRect(30, 30, w - 60, h - 60);
    g.strokeStyle = '#b4b4b4';
    g.lineWidth = 6;
    g.strokeRect(17, 17, w - 34, h - 34);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    if ('letterSpacing' in g) g.letterSpacing = '6px';
    g.font = '700 104px "Lingxu Serif","Songti SC","STSong","SimSun",serif';
    /* 一圈略灰的边 + 中心纯白，模拟字口斜坡。 */
    g.save();
    g.shadowColor = '#ffffff';
    g.shadowBlur = 3;
    g.fillStyle = '#e8e8e8';
    g.fillText(text, w / 2, h / 2 + 2);
    g.restore();
    g.fillStyle = '#ffffff';
    g.fillText(text, w / 2, h / 2 + 2);
    g.fillStyle = '#c8c8c8';
    g.fillRect(w - 58, h - 54, 26, 26);
  }, { w: 512, h: 160, srgb: false });
}

/* 牌坊横梁：深青底 + 金线 + 旋子彩画。
 * 之前是纯石材方块，仰视时底面完全吃不到光，只剩一条死黑的板。
 * 现在横梁自带一点自发光，仰头也能看见木纹、金边和彩画。 */
function paintedBeamTexture() {
  return canvasTexture(1024, (g, w, h) => {
    const base = g.createLinearGradient(0, 0, 0, h);
    base.addColorStop(0, '#33505a');
    base.addColorStop(0.5, '#274249');
    base.addColorStop(1, '#1a323a');
    g.fillStyle = base;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) {
      g.strokeStyle = `rgba(8, 12, 14, ${0.03 + Math.random() * 0.05})`;
      g.lineWidth = 0.8 + Math.random();
      const y = Math.random() * h;
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(w, y + (Math.random() - 0.5) * 4);
      g.stroke();
    }
    // 上下金线
    g.fillStyle = 'rgba(203,166,101,.9)';
    g.fillRect(0, 7, w, 3);
    g.fillRect(0, h - 11, w, 3);
    g.fillStyle = 'rgba(203,166,101,.28)';
    g.fillRect(0, 14, w, 1);
    g.fillRect(0, h - 16, w, 1);
    // 旋子彩画：外金环、内青环、六瓣花心，两侧卷云
    const n = 12;
    for (let i = 0; i < n; i++) {
      const cx = (i + 0.5) * (w / n);
      const cy = h * 0.52;
      const r = h * 0.17;
      g.strokeStyle = 'rgba(206,170,104,.44)';
      g.lineWidth = 2;
      g.beginPath();
      g.arc(cx, cy, r, 0, Math.PI * 2);
      g.stroke();
      g.strokeStyle = 'rgba(120,166,160,.34)';
      g.lineWidth = 4;
      g.beginPath();
      g.arc(cx, cy, r * 0.68, 0, Math.PI * 2);
      g.stroke();
      g.fillStyle = 'rgba(206,170,104,.42)';
      g.beginPath();
      g.arc(cx, cy, r * 0.13, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = 'rgba(206,170,104,.32)';
      g.lineWidth = 1.6;
      for (let k = 0; k < 6; k++) {
        const a0 = (k / 6) * Math.PI * 2;
        const px = cx + Math.cos(a0) * r * 0.56;
        const py = cy + Math.sin(a0) * r * 0.56;
        g.beginPath();
        g.arc(px, py, r * 0.2, a0 + Math.PI * 0.5, a0 + Math.PI * 1.5);
        g.stroke();
      }
      g.strokeStyle = 'rgba(206,170,104,.24)';
      g.beginPath();
      g.arc(cx - r * 1.5, cy, r * 0.55, 0.6, Math.PI * 1.55);
      g.stroke();
      g.beginPath();
      g.arc(cx + r * 1.5, cy, r * 0.55, -Math.PI * 0.55, Math.PI * 0.4);
      g.stroke();
    }
  }, { w: 1024, h: 128 });
}

/* 门檐瓦：深灰青瓦，竖向瓦垄 + 横向瓦当，给横梁压一层屋顶。 */
function roofTileTexture() {
  return canvasTexture(256, (g, w, h) => {
    g.fillStyle = '#3c4341';
    g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 32) {
      const gr = g.createLinearGradient(x, 0, x + 32, 0);
      gr.addColorStop(0, 'rgba(12,16,15,.55)');
      gr.addColorStop(0.42, 'rgba(120,128,120,.28)');
      gr.addColorStop(0.62, 'rgba(78,86,80,.12)');
      gr.addColorStop(1, 'rgba(12,16,15,.55)');
      g.fillStyle = gr;
      g.fillRect(x, 0, 32, h);
    }
    for (let y = 0; y < h; y += 26) {
      g.fillStyle = 'rgba(10,14,13,.42)';
      g.fillRect(0, y, w, 3);
      g.fillStyle = 'rgba(150,156,146,.16)';
      g.fillRect(0, y + 3, w, 1);
    }
    for (let i = 0; i < 700; i++) {
      const v = 40 + Math.random() * 36;
      g.fillStyle = `rgba(${v},${v + 4},${v},${0.04 + Math.random() * 0.06})`;
      g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 1 + Math.random() * 2);
    }
  }, { repeat: [4, 1] });
}

/* 门幡：整块深青布，金边、金字符，顶端留穿杆的暗色布套。
 * 不再用透明符文面片，避免远看像两张漂在空中的白卡片。 */
function gateBannerTexture(glyph) {
  return canvasTexture(420, (g, w, h) => {
    const base = g.createLinearGradient(0, 0, w, 0);
    base.addColorStop(0, '#162a33');
    base.addColorStop(0.28, '#2b4a55');
    base.addColorStop(0.55, '#213d47');
    base.addColorStop(1, '#12242c');
    g.fillStyle = base;
    g.fillRect(0, 0, w, h);
    // 布褶：几道很淡的竖向明暗，远看才像织物而不是一块塑料板
    for (let x = 0; x < w; x += 72) {
      const fold = g.createLinearGradient(x, 0, x + 72, 0);
      fold.addColorStop(0, 'rgba(0,0,0,.18)');
      fold.addColorStop(0.45, 'rgba(190,220,225,.07)');
      fold.addColorStop(1, 'rgba(0,0,0,.16)');
      g.fillStyle = fold;
      g.fillRect(x, 62, 72, h - 62);
    }
    for (let i = 0; i < 1400; i++) {
      g.fillStyle = `rgba(210,230,230,${0.012 + Math.random() * 0.022})`;
      g.fillRect(Math.random() * w, Math.random() * h, 1, 3 + Math.random() * 10);
    }
    // 穿杆布套
    g.fillStyle = 'rgba(6,10,12,.82)';
    g.fillRect(0, 0, w, 62);
    g.fillStyle = 'rgba(203,166,101,.34)';
    g.fillRect(0, 62, w, 2);
    // 金边
    g.strokeStyle = 'rgba(206,170,104,.78)';
    g.lineWidth = 4;
    g.strokeRect(20, 78, w - 40, h - 116);
    g.strokeStyle = 'rgba(206,170,104,.26)';
    g.lineWidth = 2;
    g.strokeRect(32, 90, w - 64, h - 140);
    // 字
    g.fillStyle = 'rgba(240,219,173,.95)';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = '196px "Lingxu Serif","Songti SC","STSong",serif';
    g.fillText(glyph, w / 2, h * 0.52);
    // 底下的小结
    g.fillStyle = 'rgba(206,170,104,.7)';
    g.beginPath();
    g.moveTo(w / 2 - 18, h - 38);
    g.lineTo(w / 2 + 18, h - 38);
    g.lineTo(w / 2, h - 16);
    g.closePath();
    g.fill();
  }, { w: 420, h: 1024 });
}

function petalTexture() {
  return canvasTexture(64, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const gr = g.createRadialGradient(w / 2, h * 0.42, 2, w / 2, h / 2, w * 0.46);
    gr.addColorStop(0, 'rgba(255,250,244,.98)');
    gr.addColorStop(0.45, 'rgba(250,220,226,.92)');
    gr.addColorStop(1, 'rgba(238,180,196,0)');
    g.fillStyle = gr;
    g.beginPath();
    g.ellipse(w / 2, h / 2, w * 0.24, h * 0.44, 0.2, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = 'rgba(255,255,255,.55)';
    g.beginPath();
    g.ellipse(w * 0.46, h * 0.36, w * 0.08, h * 0.2, 0.2, 0, Math.PI * 2);
    g.fill();
  });
}

function leafTexture() {
  return canvasTexture(64, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const gr = g.createLinearGradient(0, 0, w, h);
    gr.addColorStop(0, 'rgba(140,154,86,1)');
    gr.addColorStop(0.55, 'rgba(96,116,58,1)');
    gr.addColorStop(1, 'rgba(60,78,40,1)');
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(w / 2, 4);
    g.quadraticCurveTo(w * 0.92, h * 0.38, w / 2, h * 0.94);
    g.quadraticCurveTo(w * 0.08, h * 0.38, w / 2, 4);
    g.fill();
    g.strokeStyle = 'rgba(38,52,28,.55)';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(w / 2, 8);
    g.lineTo(w / 2, h * 0.9);
    g.stroke();
  });
}

function waterTexture() {
  return canvasTexture(256, (g, w, h) => {
    g.fillStyle = '#173c39';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 34; i++) {
      const y = Math.random() * h;
      g.strokeStyle = `rgba(${140 + Math.random() * 40},${190 + Math.random() * 30},${180 + Math.random() * 30},${0.05 + Math.random() * 0.12})`;
      g.lineWidth = 0.8 + Math.random() * 2.2;
      g.beginPath();
      for (let x = 0; x <= w; x += 8) {
        const yy = y + Math.sin((x / w) * Math.PI * (2 + (i % 4)) + i) * (2 + (i % 5));
        if (x === 0) g.moveTo(x, yy);
        else g.lineTo(x, yy);
      }
      g.stroke();
    }
    for (let i = 0; i < 26; i++) {
      g.strokeStyle = `rgba(210,235,225,${0.03 + Math.random() * 0.06})`;
      g.lineWidth = 1;
      g.beginPath();
      g.ellipse(Math.random() * w, Math.random() * h, 6 + Math.random() * 22, 1.5 + Math.random() * 3, 0, 0, Math.PI * 2);
      g.stroke();
    }
  }, { repeat: [2.4, 2.4] });
}

function glowTexture() {
  return canvasTexture(128, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 1, w / 2, h / 2, w / 2);
    gr.addColorStop(0, 'rgba(255,248,224,1)');
    gr.addColorStop(0.28, 'rgba(255,214,148,.72)');
    gr.addColorStop(1, 'rgba(255,180,96,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
  });
}

function bambooTexture() {
  return canvasTexture(64, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, 0);
    gr.addColorStop(0, '#2f4c2a');
    gr.addColorStop(0.4, '#5d7f45');
    gr.addColorStop(0.65, '#4a6d3a');
    gr.addColorStop(1, '#253d20');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    for (let y = 24; y < h; y += 36) {
      g.fillStyle = 'rgba(25,40,20,.65)';
      g.fillRect(0, y, w, 3);
      g.fillStyle = 'rgba(190,210,150,.18)';
      g.fillRect(0, y + 3, w, 1);
    }
    for (let i = 0; i < 40; i++) {
      g.fillStyle = `rgba(220,235,180,${0.02 + Math.random() * 0.05})`;
      g.fillRect(Math.random() * w, Math.random() * h, 1, 4 + Math.random() * 10);
    }
  }, { repeat: [1, 3] });
}

/* ------------------------------ 资产 ------------------------------ */

const loader = new GLTFLoader();
const MAN = {};
const RES = {};
const cache = {};

/* W7-B5：真实进度由 bhLoader 记账（不再用本地 done/total 估算）。 */
const bhTask = (id) => (bhLoader ? `pkg:${id}` : '');
function bhStart(id) { if (bhLoader && id) bhLoader.start(id); }
function bhDone(id, failed) {
  if (!bhLoader || !id) return;
  if (failed) bhLoader.fail(id); else bhLoader.complete(id);
}

function loadPkg(pkg) {
  if (cache[pkg]) return cache[pkg];
  const tid = bhTask(pkg);
  bhStart(tid);
  const file = MAN[pkg];
  cache[pkg] = new Promise((res) => {
    if (!file) {
      bhDone(tid, true);
      return res(null);
    }
    loader.load(
      BASE + pkg + '/' + file,
      (g) => {
        RES[pkg] = g;
        bhDone(tid, false);
        res(g);
      },
      undefined,
      () => {
        errBox.textContent += 'FAIL ' + pkg + '\n';
        bhDone(tid, true);
        res(null);
      }
    );
  });
  return cache[pkg];
}

function prepMaterials(root, opts = {}) {
  root.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = opts.noShadow !== true;
    o.receiveShadow = true;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    mats.forEach((m) => {
      if (!m) return;
      if ('metalness' in m) m.metalness = 0;
      if ('roughness' in m) m.roughness = Math.max(0.74, m.roughness == null ? 1 : m.roughness);
      /* 树冠这类暗部很重的贴图，单靠环境光会糊成一团黑；留一点自发光把体积提出来。 */
      if (opts.lift != null && m.emissive) {
        m.emissive.setHex(opts.lift);
        m.emissiveIntensity = opts.liftI != null ? opts.liftI : 0.4;
      }
      if (opts.tint != null && m.color) {
        m.color.multiply(new THREE.Color(opts.tint));
      }
      m.envMapIntensity = 0.24;
      ['map', 'normalMap', 'roughnessMap', 'aoMap'].forEach((k) => {
        const t = m[k];
        if (t) {
          t.anisotropy = Math.min(16, MAXANISO);
          t.needsUpdate = true;
        }
      });
      m.needsUpdate = true;
    });
  });
}

function measure(obj) {
  obj.updateWorldMatrix(true, true);
  const b = new THREE.Box3().setFromObject(obj);
  const s = new THREE.Vector3();
  b.getSize(s);
  return { box: b, size: s };
}

function mountModel(pkg, height, x, z, yawDeg, opts = {}) {
  const g = RES[pkg];
  if (!g) return null;
  const obj = g.scene.clone(true);
  prepMaterials(obj, opts);
  let m = measure(obj);
  const horiz = Math.max(m.size.x, m.size.z);
  if (m.size.y < 0.3 * horiz && opts.stand !== true) {
    obj.rotation.x = -Math.PI / 2;
    m = measure(obj);
  }
  const sy = Math.max(1e-4, m.size.y);
  obj.scale.setScalar(height / sy);
  /* 牌坊柱这类模型原始横截面偏粗，等比放大后像两堵黑墙。
   * slim 只压 XZ，不动高度，缩放发生在重新测包围盒之前，柱子仍会落在指定坐标上。 */
  if (opts.slim) {
    obj.scale.x *= opts.slim;
    obj.scale.z *= opts.slim;
  }
  obj.rotation.y = THREE.MathUtils.degToRad(yawDeg || 0);
  const m2 = measure(obj);
  const cx = (m2.box.min.x + m2.box.max.x) / 2;
  const cz = (m2.box.min.z + m2.box.max.z) / 2;
  obj.position.set(x - cx, (opts.y || 0) - m2.box.min.y + (opts.sink || 0), z - cz);
  obj.userData.pkg = pkg;
  (opts.parent || scene).add(obj);
  return obj;
}

function mountModelLocal(parent, pkg, height, x, z, yawDeg, opts = {}) {
  return mountModel(pkg, height, x, z, yawDeg, { ...opts, parent });
}

function groundMat(pkg, repeat, tint = 0xffffff) {
  const g = RES[pkg];
  let mat = new THREE.MeshStandardMaterial({ color: tint, roughness: 1 });
  if (g) {
    let src = null;
    g.scene.traverse((o) => {
      if (!src && o.isMesh && o.material && o.material.map) src = o.material;
    });
    if (src) {
      mat = src.clone();
      mat.metalness = 0;
      mat.roughness = 0.96;
      mat.color = new THREE.Color(tint);
      ['map', 'normalMap', 'roughnessMap', 'aoMap'].forEach((k) => {
        const t = mat[k];
        if (t) {
          t.wrapS = t.wrapT = THREE.RepeatWrapping;
          t.repeat.set(repeat, repeat);
          t.anisotropy = Math.min(16, MAXANISO);
          t.needsUpdate = true;
        }
      });
    }
  }
  return mat;
}

function addPlane(mat, size, y, x = 0, z = 0, opts = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat);
  m.rotation.x = -Math.PI / 2;
  m.rotation.z = opts.rot || 0;
  m.position.set(x, y, z);
  m.receiveShadow = true;
  scene.add(m);
  return m;
}

/* 贴地接触阴影：给门柱、香炉这类大件脚下压一层软影，
 * 定向光在低角度下照不到底面，没有这层会像浮在地上。 */
let _blobTex = null;
function addBlobShadow(x, z, size, opacity = 0.34, y = 0.028) {
  if (!_blobTex) _blobTex = shadowTexture();
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(size, size),
    new THREE.MeshBasicMaterial({
      map: _blobTex,
      transparent: true,
      opacity,
      depthWrite: false,
    })
  );
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, y, z);
  scene.add(m);
  return m;
}

/* ------------------------------ 随机 ------------------------------ */

let seed = 20261120;
function rnd() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}

/* ------------------------------ 场景 ------------------------------ */

const P = {
  ground: 'Tundra_Rocky_Ground-642477e8',
  forest: 'Forest_Floor-95f47239',
  sand: 'Sandstone_Rocky_Ground-0315400f',
  wall1: 'Ancient_Temple_Wall-b7085ced',
  wall2: 'Ancient_Temple_Wall-dd4bde93',
  lintel: 'Ancient_Temple_Lintel-8d54fd6b',
  stairs: 'Ancient_Temple_Stairs-3b79f3b7',
  roots: 'Ancient_Temple_Jungle_Roots-b8621abc',
  pillar: 'Stone_Pillar-15ef9b82',
  grave: 'Old_Gravestone-656f0685',
  deadTree: 'Dead_Tree-32d7481a',
  stump: 'Dead_Tree_Stump-e74682c8',
  beech: 'Realistic_Beech_Tree_3D_Vegetation-b9989d64',
  sword: 'Medieval_Sword-c4ebfb22',
  torch: 'Medieval_Torch-bc56af8f',
  rockFace: 'Granite_Rock_Face-6896fe23',
  graniteCliff: 'Granite_Cliff-9253e224',
  coastalCliff: 'Huge_Nordic_Coastal_Cliff-b8f36286',
  massiveCliff: 'Massive_Nordic_Coastal_Cliff-fea6c4dd',
  boulders: 'Cliff_Rock_Boulder_Field-31a6384e',
  moss: 'Nordic_Forest_Ledge_Moss_Small_02-aa3c1bba',
  leaves: 'Autumn_Leaves__free_-ffd37eae',
  grass1: 'Grass-2f4c8d27',
  grass3: 'Grass_Clumps-e6d0a66a',
  grass5: 'Wild_Grass-50d9a417',
};

const KEEP = new Set(Object.values(P));
KEEP.add('Grass-5de49921');

const player = new THREE.Group();
/* 出生点落在灵道石板上，脚下不再是半人高的草丛，
 * 第一步就是"踏上石道"，镜头前景也干净。 */
player.position.set(-1.1, 0, 23.6);
player.rotation.y = Math.PI;
scene.add(player);

/* 跟随镜头构图：比旧版近 1.2 m、低 0.11 m，
 * 人物在画面里从两成提到近三成，庭院仍然收得住。 */
const CAM_DIST = 5.4;
const CAM_HEIGHT = 1.72;
const CAM_LOOK_Y = 1.38;
const CAM_FOV = 52;

// 一盏跟着主角的柔光，避免黑红袍在背光处糊成一团黑
const heroFill = new THREE.PointLight(0xcfe0dc, 3.4, 6.0, 2);
heroFill.position.set(0, 2.5, 0);
player.add(heroFill);

// 正面柔光，专门照脸和胸前的红衣，背光时也不至于只剩剪影
const heroFaceFill = new THREE.PointLight(0xd6d8cc, 1.3, 3.6, 2);
heroFaceFill.position.set(0, 1.55, 1.15);
player.add(heroFaceFill);

// 相机侧补光：黑红袍在逆光里容易糊成剪影，按镜头方向给一层柔光。
const heroKey = new THREE.PointLight(0xd6e4e0, 7.5, 7.5, 2);
heroKey.position.set(0, 2.3, 8);
scene.add(heroKey);

// 背侧冷轮廓光：从人物斜后方打一道冷边，
// 把玄衣从暗色石板和深色树影里剥出来（每帧跟随镜头方向）。
const heroRim = new THREE.PointLight(0xa8c8e0, 4.2, 4.0, 2);
scene.add(heroRim);

const colliders = [];
const flames = [];
const glowNodes = [];
const spots = [];
const flowRibbons = [];
const bannerCloths = [];
const bambooGroups = [];
const windBells = [];
const koiFish = [];
const smokePuffs = [];
const mistPlanes = [];
const birds = [];
/* B4 档位联动：散布实例、雾/光柱材质、萤火/星/花、水倒影都登记在这里，
 * 切档只改 count / opacity / 倒影开关，不重建几何。 */
const tierScaled = [];
const tierMistMats = [];
const tierShaftMats = [];
const tierPoints = [];
const tierDetail = [];
const optionalLights = [];
const waterMeshes = [];
/* 装饰性点光登记：低档关掉，只留人物/塔门/尼阶等核心光。 */
function markOptionalLight(light, min = 0.5) {
  optionalLights.push({ light, min });
  return light;
}
let petalMesh = null;
let petalData = [];
let leafMesh = null;
let leafData = [];
let heroSword = null;
let heroAura = null;
let heroSwirl = null;
let heroCape = null;
const heroClothMats = [];
/* 衣摆用顶点级微位移补一层风：骨骼只到髋，下摆是刚体跟着腿走，
 * 跑起来会像一块硬布。幅度压在厘米级，只负责破掉“整片布料一起平移”。 */
const clothTimeU = { value: 0 };
const clothSpeedU = { value: 0 };
let waterMats = [];
/* 水面共用一套倒影矩阵（水平面 y=0.06），只渲染一次镜像场景，
 * 所有水池/塔基映池共用。高/中档开，低档退回纯水面。 */
const REFLECT_Y = 0.06;
const waterReflection = {
  rt: null,
  cam: null,
  matrix: new THREE.Matrix4(),
  enabled: false,
  frame: 0,
  lastAt: 0,
  size: 0,
};
let waterShaderUniforms = null;
/* 风场：草、幡、花叶、薄雾、竹、衣摆、风铎都从这一份 gust 取强度与方向。
 * t 只负责相位，真正让它们同时“伏一下”的是 windField.gust。 */
const windUniform = { value: 0 };
const windGustU = { value: 0 };
const windDirU = { value: new THREE.Vector2(0.34, 0.94) };
const windField = {
  t: 0,
  gust: 0,
  strength: 0,
  dx: 0.34,
  dz: 0.94,
  bellT: 0,
  prevGust: 0,
};
let heroModel = null;
let heroGltf = null;
const heroAnim = {
  ready: false, mixer: null, idle: null, walk: null, jog: null, sprint: null, run: null,
  walkW: 0, runW: 0, gaitW: 0, gaitPhase: 0, jogK: 0, sprintK: 0, gaitRunK: 0,
  walkDur: 1.333, jogDur: 0.933, sprintDur: 0.667, src: 'abyss', bakedLoco: false,
};
window.__heroAnimRefs = heroAnim;
/* 转向/加速惯性：只补在模型根上，幅度很小，用来把“骨骼动、身体木”的
 * 瞬间缝住。转身时上身先侧倾一点，起步时前压一点，落地时再收回来。 */
let heroTurnK = 0;
let heroAccelK = 0;
let heroSpeedPrev = 0;
/* 跑姿是从另一套骨架重定向过来的，腿部正常，但颈部和上臂保留着源骨架的
 * 前倾/抱臂姿态。这里缓存需要用到的骨骼，在 mixer 之后做一次局部修正。 */
let heroNeck = null;
let heroHead = null;
let heroArmL = null;
let heroArmR = null;
let heroForeL = null;
let heroForeR = null;
let heroHandR = null;
/* 战斗架势要接管下半身：左脚在前、右脚在后、屈膝沉胯，
 * 否则待机动画里并脚直立的姿势会让出招像根木桩。 */
let heroUpLegL = null;
let heroUpLegR = null;
let heroLegL = null;
let heroLegR = null;
let heroFootL = null;
let heroFootR = null;
/* 战斗时剑要离开后背、握进右手。这里只缓存骨骼和原挂点，
 * 是否在手上由 heroSword.userData.inHand 决定。 */
let heroSpineBone = null;
/* UAL 片段不带手指轨道，手会停在绑定姿势：五指张开像爪子。
 * 缓存手骨和绑定旋转，每帧叠一层半握；右手持剑时收成拳。 */
let heroFingerBones = [];
/* 长袍下摆的三层裙摆骨：动画片段的烘焙轨之外，再叠一层程序化摆动。 */
let heroSkirtBones = [];
const heroSkirtQ = new THREE.Quaternion();
let heroSkinnedMesh = null;
let combatBlend = 0;
/* 姿态层自己的时间轴：暂停或定格时不会跟着 performance.now 乱跳。 */
let poseT = 0;
let towerGroup = null;
let mistMesh = null;
let mistBase = null;
let mistGateMat = null;
let gatePortalMat = null;
let entered = false;
let enterT = 0;
let hubActive = true;
let prev = performance.now();

/* ------------------------------ 主角 ------------------------------ */

/* 心渊用的是 Quaternius UAL 重定向到 Mixamo 骨架的局部旋转轨道。
 * 走路/待机沿用 hero.glb 自带片段，慢跑和冲刺从这里取，
 * 时间由步态相位驱动，脚落地和身体起伏能对上。 */
function buildUalClips(data) {
  const fps = data.fps || 30;
  const out = {};
  for (const [name, raw] of Object.entries(data.clips || {})) {
    const frames = Math.max(2, Math.round(raw.dur * fps) + 1);
    const times = new Float32Array(frames);
    for (let i = 0; i < frames; i++) times[i] = i / fps;
    const tracks = [];
    for (const [bone, arr] of Object.entries(raw.bones || {})) {
      const n = bone.replace(/:/g, '');
      tracks.push(new THREE.QuaternionKeyframeTrack(`${n}.quaternion`, times, new Float32Array(arr)));
    }
    if (raw.hips && raw.hips.length >= frames * 3) {
      tracks.push(new THREE.VectorKeyframeTrack('mixamorigHips.position', times, new Float32Array(raw.hips)));
    }
    out[name] = new THREE.AnimationClip(name, raw.dur, tracks);
  }
  return out;
}

async function upgradeHeroClips() {
  if (!heroAnim.mixer) return;
  /* 两套片段一起取：UAL 剑术 + hero-ink 自己烘焙的移动四段。
   * 走路不再用重定向的 UAL（肩颈和手肘会保留源骨架的抱臂姿态），
   * 改用和《烬灯 · 夜叩山门》同一份 hero-anim.json，走姿就是那边的样子。 */
  const [ualData, baked] = await Promise.all([
    fetch(new URL(ASSET + 'anim/ualanim.json', document.baseURI).href)
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null),
    fetch(new URL(ASSET + 'anim/hero-anim.json', document.baseURI).href)
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null),
  ]);
  if (!ualData) return;
  const clips = buildUalClips(ualData);
  if (baked && baked.clips && baked.clips.walk) {
    const mkLoco = (def, weight) => {
      const tracks = def.tracks.map((t) =>
        t.type === 'quaternion'
          ? new THREE.QuaternionKeyframeTrack(t.name, t.times, t.values)
          : new THREE.VectorKeyframeTrack(t.name, t.times, t.values)
      );
      const clip = new THREE.AnimationClip(def.name, def.dur, tracks);
      const a = heroAnim.mixer.clipAction(clip);
      a.setLoop(THREE.LoopRepeat, Infinity);
      a.play();
      a.setEffectiveWeight(weight);
      a.timeScale = 1;
      return a;
    };
    const locoPairs = [
      ['idle', 'idle', 1],
      ['walk', 'walk', 0],
      ['run', 'jog', 0],
      ['sprint', 'sprint', 0],
    ];
    for (const [clipName, key, weight] of locoPairs) {
      const def = baked.clips[clipName];
      if (!def) continue;
      const old = heroAnim[key];
      if (old) old.stop();
      heroAnim[key] = mkLoco(def, weight);
      heroAnim[key + 'Dur'] = def.dur || 1;
    }
    heroAnim.bakedLoco = true;
  } else {
    /* 没有烘焙片段时退回 UAL 步态，至少不会 T-pose。 */
    const gaitPairs = [
      ['Idle_Loop', 'idle'],
      ['Walk_Loop', 'walk'],
      ['Jog_Fwd_Loop', 'jog'],
      ['Sprint_Loop', 'sprint'],
    ];
    for (const [clipName, key] of gaitPairs) {
      const clip = clips[clipName];
      if (!clip) continue;
      const old = heroAnim[key];
      if (old && old.getClip() !== clip) old.stop();
      const a = heroAnim.mixer.clipAction(clip);
      a.setLoop(THREE.LoopRepeat, Infinity);
      a.play();
      a.setEffectiveWeight(key === 'idle' ? 1 : 0);
      /* 步态动作的时间由 gaitPhase 直接钉住；待机让片段自己慢慢走。 */
      a.timeScale = key === 'idle' ? 1 : 0;
      heroAnim[key] = a;
      heroAnim[key + 'Dur'] = clip.duration || 1;
    }
  }
  /* 挥剑动作直接用 UAL 的整套剑术片段，不再靠自制手臂 IK 摆姿势。
   * 出招时按招式时长压 playback，命中帧仍落在 pose.hitAt 附近。 */
  const swordMap = {
    idle: 'Sword_Idle',
    A: 'Sword_Regular_A',
    B: 'Sword_Regular_B',
    C: 'Sword_Regular_C',
    attack: 'Sword_Attack',
    heavy: 'Sword_Heavy_Combo',
    combo: 'Sword_Regular_Combo',
    rm: 'Sword_Attack_RM',
    dash: 'Sword_Dash',
    roll: 'Roll',
  };
  const sword = {};
  for (const [key, clipName] of Object.entries(swordMap)) {
    const clip = clips[clipName];
    if (!clip) continue;
    const a = heroAnim.mixer.clipAction(clip);
    if (key === 'idle') {
      a.setLoop(THREE.LoopRepeat, Infinity);
      a.play();
      a.setEffectiveWeight(0);
    } else {
      a.setLoop(THREE.LoopOnce, 1);
      a.clampWhenFinished = true;
    }
    sword[key] = a;
  }
  heroAnim.sword = sword;
  heroAnim.run = heroAnim.sprint;
  heroAnim.src = heroAnim.bakedLoco ? 'abyss+ual+hero-anim' : 'abyss+ual';
  window.__heroAnim = {
    src: heroAnim.src,
    bakedLoco: heroAnim.bakedLoco,
    idle: !!heroAnim.idle,
    walk: !!heroAnim.walk,
    jog: !!heroAnim.jog,
    sprint: !!heroAnim.sprint,
    sword: !!sword.idle,
  };
  heroAnim.mixer.update(0);
}

const contactShadow = new THREE.Mesh(
  new THREE.PlaneGeometry(1.5, 1.5),
  new THREE.MeshBasicMaterial({
    map: shadowTexture(),
    transparent: true,
    depthWrite: false,
    opacity: 0.4,
    color: 0x000000,
  })
);
contactShadow.rotation.x = -Math.PI / 2;
contactShadow.position.set(0, 0.055, 0);
contactShadow.userData.contact = true;
scene.add(contactShadow);

/* 通用的软接触影：心魔、首领踩的也是同一张径向渐变。
 * 共用几何与贴图，只有不透明度分开；站在背光里也不会像纸片一样浮起来。 */
const contactShadowGeo = new THREE.PlaneGeometry(1, 1);
const contactShadowTex = shadowTexture();
function addContactShadow(parent, size = 1.32, opacity = 0.32) {
  const mesh = new THREE.Mesh(
    contactShadowGeo,
    new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity,
      color: 0x000000,
    })
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.042;
  mesh.scale.setScalar(size);
  mesh.renderOrder = 1;
  mesh.userData.contact = true;
  parent.add(mesh);
  return mesh;
}

/* 角色边缘光：往 Standard 材质里塞一段菲涅尔。点光 rim 一换机位就没了，
 * 这个不管从哪看都有一条边；不增加 draw call，只多几次标量运算。 */
const heroRimFx = {
  color: { value: new THREE.Color(0xffd2a1) },
  strength: { value: 0.42 },
  power: { value: 2.7 },
};
const foeRimFx = {
  color: { value: new THREE.Color(0xff7a5c) },
  strength: { value: 0.5 },
  power: { value: 2.4 },
};
const bossRimFx = {
  color: { value: new THREE.Color(0xff6a4a) },
  strength: { value: 0.62 },
  power: { value: 2.2 },
};
const npcRimFx = {
  color: { value: new THREE.Color(0xffc79a) },
  strength: { value: 0.3 },
  power: { value: 2.8 },
};
let rimMatCount = 0;

function addRim(m, fx, key) {
  if (!m || !m.isMeshStandardMaterial || m.userData.rimFx) return false;
  m.userData.rimFx = fx;
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = (shader, r) => {
    if (prev) prev(shader, r);
    shader.uniforms.uRimColor = fx.color;
    shader.uniforms.uRimStrength = fx.strength;
    shader.uniforms.uRimPower = fx.power;
    shader.vertexShader = 'varying vec3 vRimView;\n' + shader.vertexShader;
    shader.vertexShader = shader.vertexShader.replace(
      '#include <project_vertex>',
      '#include <project_vertex>\nvRimView = -mvPosition.xyz;'
    );
    shader.fragmentShader =
      'uniform vec3 uRimColor;\nuniform float uRimStrength;\nuniform float uRimPower;\n' +
      'varying vec3 vRimView;\n' +
      shader.fragmentShader;
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      '#include <opaque_fragment>\n' +
        'float lxRim = 1.0 - clamp(dot(normalize(vRimView), normal), 0.0, 1.0);\n' +
        'lxRim = pow(lxRim, uRimPower);\n' +
        'gl_FragColor.rgb += uRimColor * lxRim * uRimStrength;'
    );
  };
  m.customProgramCacheKey = () => key;
  m.needsUpdate = true;
  rimMatCount++;
  return true;
}

/* 受击闪白：不改贴图，只在克隆出来的自发色上叠一层冷白，
 * 打击瞬间整个人亮一下，半秒内退回本色。 */
const HIT_FLASH_COLOR = new THREE.Color(0.86, 0.94, 1.0);

/* 闪白别把整个人烧成一团白：自发色只掺六成，强度抬一档就够。
 * 0.16 秒的短促一亮，包浆和轮廓都还在。 */
function applyEnemyFlash(e) {
  if (!e.hitMats) return;
  const fk = e.flash > 0 ? e.flash / 0.16 : 0;
  for (const h of e.hitMats) {
    if (!h.emissive) continue;
    h.mat.emissive.copy(h.emissive).lerp(HIT_FLASH_COLOR, fk * 0.3);
    h.mat.emissiveIntensity = h.intensity + fk * 0.35;
  }
}

/* 死亡溶解：用 3D 值噪声把身体一格格吃掉，边缘留一圈余烬色。
 * 噪声走对象空间，模型怎么转身都不影响咬合。 */
function addDissolve(m, fx) {
  if (!m || !m.isMeshStandardMaterial) return false;
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = (shader, r) => {
    if (prev) prev(shader, r);
    shader.uniforms.uDissolve = fx.value;
    shader.uniforms.uDissolveSeed = fx.seed;
    shader.vertexShader = 'varying vec3 vDisPos;\n' + shader.vertexShader;
    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\nvDisPos = position;'
    );
    shader.fragmentShader =
      'uniform float uDissolve;\n' +
      'uniform float uDissolveSeed;\n' +
      'varying vec3 vDisPos;\n' +
      'float lxDisHash(vec3 p) {\n' +
      '  p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));\n' +
      '  p *= 17.0;\n' +
      '  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));\n' +
      '}\n' +
      'float lxDisNoise(vec3 p) {\n' +
      '  vec3 i = floor(p);\n' +
      '  vec3 f = fract(p);\n' +
      '  f = f * f * (3.0 - 2.0 * f);\n' +
      '  return mix(\n' +
      '    mix(mix(lxDisHash(i), lxDisHash(i + vec3(1.0, 0.0, 0.0)), f.x),\n' +
      '        mix(lxDisHash(i + vec3(0.0, 1.0, 0.0)), lxDisHash(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),\n' +
      '    mix(mix(lxDisHash(i + vec3(0.0, 0.0, 1.0)), lxDisHash(i + vec3(1.0, 0.0, 1.0)), f.x),\n' +
      '        mix(lxDisHash(i + vec3(0.0, 1.0, 1.0)), lxDisHash(i + vec3(1.0, 1.0, 1.0)), f.x), f.y), f.z);\n' +
      '}\n' +
      shader.fragmentShader;
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <clipping_planes_fragment>',
      '#include <clipping_planes_fragment>\n' +
        'float lxDisN = lxDisNoise(vDisPos * 2.4 + uDissolveSeed);\n' +
        'float lxDisCut = uDissolve * 1.1;\n' +
        'if (lxDisN < lxDisCut) discard;\n' +
        'float lxDisEdge = uDissolve > 0.002 ? smoothstep(lxDisCut + 0.1, lxDisCut, lxDisN) : 0.0;'
    );
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      '#include <opaque_fragment>\n' +
        'gl_FragColor.rgb += vec3(1.0, 0.52, 0.24) * lxDisEdge * 1.15;'
    );
  };
  m.customProgramCacheKey = () => 'lx-rim-foe-dis';
  m.needsUpdate = true;
  return true;
}

function loadHero() {
  bhStart('hero');
  return new Promise((res) => {
    const onHeroErr = (err) => {
      errBox.textContent += 'HERO ' + String(err?.message || err) + '\n';
      bhDone('hero', true);
      res(null);
    };
    /* R-22 v2 · B2/B3 主角新模：public/assets/backhill/char/protagonist.glb
     * （同一套 Mixamo 22 主干骨 / 同一 rest pose，重定向 ualanim 与 hero-anim 均可直接绑定）。
     * 若新模加载失败，回退到旧 heromask-lite.glb（旧文件保留，不删）。 */
    const onHeroGltf = (gltf) => {
        const model = gltf.scene;
        heroGltf = gltf;
        const box = new THREE.Box3().setFromObject(model);
        const h0 = Math.max(0.001, box.max.y - box.min.y);
        /* 心渊的角色比例：统一 1.78 米、脚底贴地。 */
        const s = 1.78 / h0;
        model.scale.setScalar(s);
        model.position.y = -box.min.y * s;
        heroModel = model;
        heroModel.userData.baseY = model.position.y;
        model.traverse((o) => {
          if (!o.isMesh) return;
          if (o.isSkinnedMesh && (!heroSkinnedMesh || o.geometry.attributes.position.count > heroSkinnedMesh.geometry.attributes.position.count)) {
            heroSkinnedMesh = o;
          }
          o.frustumCulled = false;
          o.castShadow = true;
          /* 不接收阴影：刘海和发髻的投影会盖住眼窝，远看像闭着眼。 */
          o.receiveShadow = false;
          const mats = Array.isArray(o.material) ? o.material : [o.material];
          for (const m of mats) {
            if (!m) continue;
            if (m.map) m.map.colorSpace = THREE.SRGBColorSpace;
            /* 人物贴图只有 768 见方，侧光和低机位会把衣料纹理抹平；
             * 各向异性开满，斜看袖口和腰封时还能保住织纹。 */
            for (const key of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap']) {
              const tex = m[key];
              if (!tex) continue;
              tex.anisotropy = Math.min(16, MAXANISO);
              tex.needsUpdate = true;
            }
            m.envMapIntensity = 0.92;
            if (m.isMeshStandardMaterial && !m.emissiveMap) {
              /* 心渊里给角色的自发光底，近处不会糊成黑块。 */
              m.emissive = new THREE.Color(0x0a0d12);
              m.emissiveIntensity = 0.55;
            }
            if (m.isMeshStandardMaterial) {
              m.onBeforeCompile = (shader) => {
                shader.uniforms.uClothTime = clothTimeU;
                shader.uniforms.uClothSpeed = clothSpeedU;
                shader.vertexShader =
                  'uniform float uClothTime;\nuniform float uClothSpeed;\n' + shader.vertexShader;
                shader.vertexShader = shader.vertexShader.replace(
                  '#include <skinning_vertex>',
                  '#include <skinning_vertex>\n' +
                    'float clothW = smoothstep(-0.10, -0.84, transformed.y);\n' +
                    'float clothPh = uClothTime * (1.15 + uClothSpeed * 2.2) + transformed.y * 5.5 + transformed.x * 1.8;\n' +
                    'transformed.x += sin(clothPh) * (0.003 + 0.010 * uClothSpeed) * clothW;\n' +
                    'transformed.z += cos(clothPh * 0.83 + 1.7) * (0.002 + 0.008 * uClothSpeed) * clothW;'
                );
                m.userData.clothShader = shader;
              };
              m.customProgramCacheKey = () => 'hero-cloth';
              heroClothMats.push(m);
            }
            addRim(m, heroRimFx, 'hero-cloth-rim');
            m.side = THREE.FrontSide;
            m.needsUpdate = true;
          }
        });
        /* 黑手套（美术方案）：模型手部细节不足，用顶点色把袖内手部压成近黑，
         * 既遮住指缝，也比重建手指便宜。 */
        if (heroSkinnedMesh?.geometry?.attributes.skinIndex && heroSkinnedMesh.skeleton) {
          const geo = heroSkinnedMesh.geometry;
          const jA = geo.attributes.skinIndex;
          const wA = geo.attributes.skinWeight;
          const handIdx = new Set();
          heroSkinnedMesh.skeleton.bones.forEach((b, i) => {
            if (/Hand|Thumb|Index|Middle|Ring|Pinky/.test(b.name)) handIdx.add(i);
          });
          const n = geo.attributes.position.count;
          const colors = new Float32Array(n * 3).fill(1);
          let dyed = 0;
          for (let i = 0; i < n; i++) {
            let hw = 0;
            for (let k = 0; k < 4; k++) {
              if (handIdx.has(jA.getComponent(i, k))) hw += wA.getComponent(i, k);
            }
            if (hw > .3) {
              colors[i * 3] = .045;
              colors[i * 3 + 1] = .05;
              colors[i * 3 + 2] = .06;
              dyed++;
            }
          }
          if (dyed) {
            geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
            const mats = Array.isArray(heroSkinnedMesh.material) ? heroSkinnedMesh.material : [heroSkinnedMesh.material];
            mats.forEach((m) => { if (m) { m.vertexColors = true; m.needsUpdate = true; } });
          }
        }
        player.add(model);
        const findBone = (n) =>
          model.getObjectByName('mixamorig' + n) ||
          model.getObjectByName('mixamorig:' + n) ||
          model.getObjectByName(n);
        heroNeck = findBone('Neck');
        heroHead = findBone('Head');
        heroArmL = findBone('LeftArm');
        heroArmR = findBone('RightArm');
        heroForeL = findBone('LeftForeArm');
        heroForeR = findBone('RightForeArm');
        heroHandR = findBone('RightHand');
        heroUpLegL = findBone('LeftUpLeg');
        heroUpLegR = findBone('RightUpLeg');
        heroLegL = findBone('LeftLeg');
        heroLegR = findBone('RightLeg');
        heroFootL = findBone('LeftFoot');
        heroFootR = findBone('RightFoot');
        heroSpineBone = findBone('Spine1') || findBone('Spine2') || findBone('Spine');
        collectHeroFingers(findBone);
        const clips = gltf.animations || [];
        heroAnim.mixer = new THREE.AnimationMixer(model);
        if (clips[0]) {
          heroAnim.idle = heroAnim.mixer.clipAction(clips[0]);
          heroAnim.idle.play();
          heroAnim.idle.setEffectiveWeight(1);
        }
        if (clips[1]) {
          heroAnim.walk = heroAnim.mixer.clipAction(clips[1]);
          heroAnim.walk.play();
          heroAnim.walk.setEffectiveWeight(0);
          heroAnim.walk.timeScale = 1.3;
          heroAnim.walkDur = clips[1].duration || 1.333;
        }
        heroAnim.ready = true;
        /* 先挂好待机/走路；冲刺跑姿在 upgradeHeroClips 里异步补上，
         * 加载失败就继续用走路加速，不会卡住进场。 */
        heroAnim.src = 'glb';
        window.__heroAnim = { src: 'glb', idle: !!heroAnim.idle, walk: !!heroAnim.walk, run: !!heroAnim.run };
        /* 冲刺用 Blender 重定向到本骨架的 Mixamo 跑姿；加载失败会自动退回走路加速。 */
        upgradeHeroClips();
        /* 右手骨这时才找到，把心渊同款佩剑挂上去。 */
        attachSwordToHand();
        bhDone('hero', false);
        res(gltf);
    };
    loader.load(
      new URL(ASSET + 'backhill/char/protagonist.glb', document.baseURI).href,
      onHeroGltf,
      undefined,
      () => {
        loader.load(
          new URL(ASSET + 'models/heromask-lite.glb', document.baseURI).href,
          onHeroGltf,
          undefined,
          onHeroErr
        );
      }
    );
  });
}

function collectHeroFingers(findBone) {
  heroFingerBones = [];
  /* 食指最松、小指最紧，拇指单独一套角度，握起来才像手而不是一把叉子。 */
  const fingers = [
    ['Index', 0.92],
    ['Middle', 1],
    ['Ring', 1.04],
    ['Pinky', 1.12],
    ['Thumb', 0.6],
  ];
  for (const side of ['Left', 'Right']) {
    for (const [name, k] of fingers) {
      for (let seg = 1; seg <= 3; seg++) {
        const bone = findBone(side + 'Hand' + name + seg);
        if (!bone) continue;
        bone.userData.restQ = bone.quaternion.clone();
        bone.userData.fingerName = name;
        bone.userData.fingerSide = side;
        bone.userData.fingerSeg = seg;
        bone.userData.fingerScale = k;
        heroFingerBones.push(bone);
      }
    }
  }
}

/* 心渊同款佩剑：不再往背上挂 5m 的巨剑。
 * 一把 1.4m 的直剑直接握在右手，待机时自然垂在身侧，
 * 出招时由动作带着走，轮廓和心渊里保持一致。 */
function buildHeroSword() {
  const g = new THREE.Group();
  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0x18202c,
    metalness: 0.96,
    roughness: 0.24,
    emissive: 0x3f6f9c,
    emissiveIntensity: 1.15,
  });
  const edgeMat = new THREE.MeshBasicMaterial({ color: 0xbfe8ff });
  /* 本地 +Y 是剑尖，握点在原点下方一点；尺寸照搬心渊。 */
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.055, 1.12, 0.014), bladeMat);
  blade.position.y = 0.56;
  const edge = new THREE.Mesh(new THREE.BoxGeometry(0.012, 1.06, 0.02), edgeMat);
  edge.position.y = 0.58;
  const guard = new THREE.Mesh(
    new THREE.BoxGeometry(0.26, 0.035, 0.05),
    new THREE.MeshStandardMaterial({ color: 0x8c6a3a, metalness: 0.9, roughness: 0.35 })
  );
  const grip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.024, 0.024, 0.24, 6),
    new THREE.MeshStandardMaterial({ color: 0x1b1512, roughness: 0.9 })
  );
  grip.position.y = -0.13;
  const pommel = new THREE.Mesh(
    new THREE.SphereGeometry(0.04, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0x8c6a3a, metalness: 0.9, roughness: 0.4 })
  );
  pommel.position.y = -0.27;
  g.add(blade, edge, guard, grip, pommel);
  /* 照 lingxu-alt 的持剑比例缩到 0.82：整剑从手心算起约 1.0 米，
   * 垂手时剑尖刚好落在脚踝上方，不会插进地里。 */
  g.scale.setScalar(0.82);
  g.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = true;
    o.frustumCulled = false;
  });
  return g;
}

function loadHeroGear() {
  bhStart('heroGear');
  return new Promise((res) => {
    heroSword = buildHeroSword();
    heroSword.userData.tipLocal = 1.12;
    attachSwordToHand();
    bhDone('heroGear', false);
    res(heroSword);
  });
}

/* 剑直接握在右手骨上：位置和朝向照搬心渊，
 * 不再有背上的剑鞘、皮扣和那柄会把人物挡住的巨剑。 */
function attachSwordToHand() {
  if (!heroSword || !heroHandR) return false;
  if (heroSword.parent !== heroHandR) heroHandR.add(heroSword);
  heroSword.position.set(0, 0, 0);
  /* 这个局部角度只是挂上瞬间的占位；保持待机时每帧由 setHandSwordDir
   * 按世界方向反解，挥剑时则直接跟手骨走。 */
  heroSword.quaternion.setFromEuler(new THREE.Euler(Math.PI * 0.5, 0, -Math.PI * 0.5));
  heroSword.userData.onSpine = false;
  heroSword.userData.inHand = true;
  heroSword.visible = true;
  return true;
}

/* 剑统一在 heroSword 的局部坐标里：剑尖在 +Y，剑柄在原点下方，
 * 握点取剑柄中段（心渊同款）。 */
const SWORD_GRIP = -0.13;
const _handSwordDir = new THREE.Vector3();
const _handSwordUp = new THREE.Vector3(0, 1, 0);
const _handSwordX = new THREE.Vector3();
const _handSwordY = new THREE.Vector3();
const _handSwordZ = new THREE.Vector3();
const _handSwordM = new THREE.Matrix4();
const _handSwordQ = new THREE.Quaternion();
const _handSwordParentQ = new THREE.Quaternion();
const _handSwordGrip = new THREE.Vector3();
const _idleSwordDir = new THREE.Vector3();
const _idleSwordUp = new THREE.Vector3(1, 0, 0);

function drawSword() {
  if (!heroSword) return;
  attachSwordToHand();
  heroSword.userData.drawT = 0;
  resetBladeTrail();
}

function sheatheSword() {
  /* 心渊里的剑一直握在手里；「收剑」只是确认它还挂在右手。 */
  attachSwordToHand();
  resetBladeTrail();
}

/* 非战斗时给剑一个世界方向：剑尖朝下、略向前，垂在右腿外侧。
 * hero-ink 的手骨绑定朝向和旧模型不同，直接套固定局部角度会横出去。 */
function setHandSwordDir(dir, upHint) {
  if (!heroSword || !heroSword.userData.inHand || !heroSword.parent) return;
  _handSwordDir.copy(dir);
  if (_handSwordDir.lengthSq() < 1e-6) _handSwordDir.set(0, -1, 0);
  _handSwordDir.normalize();
  _handSwordY.copy(_handSwordDir);
  _handSwordUp.copy(upHint || _handSwordUp).normalize();
  if (Math.abs(_handSwordUp.dot(_handSwordY)) > 0.97) _handSwordUp.set(1, 0, 0);
  _handSwordX.crossVectors(_handSwordUp, _handSwordY);
  if (_handSwordX.lengthSq() < 1e-5) _handSwordX.set(1, 0, 0);
  _handSwordX.normalize();
  _handSwordZ.crossVectors(_handSwordX, _handSwordY).normalize();
  _handSwordM.makeBasis(_handSwordX, _handSwordY, _handSwordZ);
  _handSwordQ.setFromRotationMatrix(_handSwordM);

  const parent = heroSword.parent;
  parent.updateWorldMatrix(true, false);
  parent.getWorldQuaternion(_handSwordParentQ).invert();
  heroSword.quaternion.copy(_handSwordParentQ.multiply(_handSwordQ));

  _handSwordGrip.set(0, SWORD_GRIP, 0).applyQuaternion(heroSword.quaternion);
  heroSword.position.copy(_handSwordGrip).multiplyScalar(-1);
}

/* 塔檐风铎：按塔自身的八角定位，挂在最低两层出檐的转角下。
 * 模型没有檐下细节，正面看只是一层层挑出的板；
 * 这几枚小铜铃能把「檐角」这个结构点出来，晨光扫过时会亮一下。 */
function addTowerBells(tower) {
  const gold = new THREE.MeshStandardMaterial({
    color: 0xb8905a,
    roughness: 0.4,
    metalness: 0.75,
    emissive: 0x3a2208,
    emissiveIntensity: 0.45,
  });
  const iron = new THREE.MeshStandardMaterial({
    color: 0x2e2419,
    roughness: 0.78,
    metalness: 0.25,
  });
  const rodGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.26, 6);
  /* 开口锥壳就是钟形：尖朝上挂在檐下。 */
  const bellGeo = new THREE.ConeGeometry(0.135, 0.24, 10, 1, true);
  const clapGeo = new THREE.SphereGeometry(0.038, 6, 5);
  /* 塔檐风铎：按塔自身的八角定位，挂在最低两层出檐的转角下。
 * 檐底实测在 y≈-7.55 / -5.15，铃铛必须吊在这条线下面，
 * 否则会被檐板整片吃掉。 */
  [[-7.58, 4.66], [-5.18, 4.56]].forEach(([ly, lr]) => {
    [0, 45, 90, 135, 180].forEach((deg) => {
      const a = (deg * Math.PI) / 180;
      const g = new THREE.Group();
      g.position.set(Math.cos(a) * lr, ly, Math.sin(a) * lr);
      const rod = new THREE.Mesh(rodGeo, iron);
      rod.position.y = -0.13;
      g.add(rod);
      const bell = new THREE.Mesh(bellGeo, gold);
      bell.position.y = -0.37;
      g.add(bell);
      const clapper = new THREE.Mesh(clapGeo, gold);
      clapper.position.y = -0.5;
      g.add(clapper);
      tower.add(g);
      windBells.push({ g, phase: Math.random() * Math.PI * 2 });
    });
  });
}

/* 塔模型缺失兜底：不少克隆/发布包把 public/assets/*.glb 当大件忽略，
 * tower.glb 不在时不能只剩一块空台。用九层八角塔剪影 + 暖窗/檐灯补回
 * 22.5m 的心渊塔锚点；模型在时仍优先用 tower.glb，不删任何旧资源。 */
function buildTowerFallback() {
  const g = new THREE.Group();
  g.position.set(0, 1.72, -30);
  g.rotation.y = 0.22;
  const stoneTex = stoneTexture(2);
  stoneTex.repeat.set(2, 3);
  const wallMat = new THREE.MeshStandardMaterial({
    map: stoneTex, color: 0x3d5154, roughness: 0.9, metalness: 0.05,
    emissive: 0x07161a, emissiveIntensity: 0.4,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    color: 0x112327, roughness: 0.74, metalness: 0.28,
    emissive: 0x061216, emissiveIntensity: 0.35,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x9c7a44, roughness: 0.46, metalness: 0.55,
    emissive: 0x2c1c08, emissiveIntensity: 0.5,
  });
  /* 阴冷版：塔窗/檐灯压成灰绿微光，不再把整座塔照成暖色。 */
  const warmMat = new THREE.MeshStandardMaterial({
    color: 0x879993, emissive: 0x6a5638, emissiveIntensity: 0.55, roughness: 0.65,
  });
  const tiers = [
    { r0: 5.0, r1: 4.5, h: 3.1 },
    { r0: 4.5, r1: 4.0, h: 2.7 },
    { r0: 4.0, r1: 3.55, h: 2.5 },
    { r0: 3.55, r1: 3.15, h: 2.3 },
    { r0: 3.15, r1: 2.8, h: 2.1 },
    { r0: 2.8, r1: 2.45, h: 1.9 },
    { r0: 2.45, r1: 2.1, h: 1.75 },
    { r0: 2.1, r1: 1.72, h: 1.55 },
    { r0: 1.72, r1: 1.2, h: 1.4 },
  ];
  /* 批量实例化：塔身/檐/窗/檐灯各一个 InstancedMesh，把 180 个 draw call
   * 压到 10 个出头，低配与移动端也能稳住。 */
  const bodyInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.9, 1.0, 1, 8), wallMat, tiers.length);
  const eaveInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.88, 1.1, 1, 8), roofMat, tiers.length);
  const lipInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(1.0, 1.01, 1, 8), trimMat, tiers.length);
  let winN = 0;
  const winInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), warmMat, tiers.length * 4);
  let lampN = 0;
  const lampInst = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 5), warmMat, 4 * 8);
  const glowPos = [];
  const d = new THREE.Object3D();
  let y = 0;
  tiers.forEach((t, i) => {
    const avgR = (t.r0 + t.r1) * 0.5;
    d.rotation.set(0, 0, 0);
    d.position.set(0, y + t.h / 2, 0);
    d.scale.set(avgR, t.h, avgR);
    d.updateMatrix();
    bodyInst.setMatrixAt(i, d.matrix);
    const ew = (t.r0 + t.r1) * 0.5 + 0.85;
    d.position.set(0, y + t.h + 0.02, 0);
    d.scale.set(ew, 0.24, ew);
    d.updateMatrix();
    eaveInst.setMatrixAt(i, d.matrix);
    d.position.set(0, y + t.h - 0.1, 0);
    d.scale.set(ew * 1.005, 0.07, ew * 1.005);
    d.updateMatrix();
    lipInst.setMatrixAt(i, d.matrix);
    /* 暖窗：四面各一扇。 */
    const ww = Math.max(0.42, t.r1 * 0.34);
    const wh = Math.min(0.62, t.h * 0.34);
    const off = t.r1 * 0.78;
    [[0, off, 0], [0, -off, 0], [off, 0, Math.PI / 2], [-off, 0, Math.PI / 2]].forEach(([wx, wz, ry]) => {
      d.position.set(wx, y + t.h * 0.56, wz);
      d.rotation.set(0, ry, 0);
      d.scale.set(ww, wh, 0.08);
      d.updateMatrix();
      winInst.setMatrixAt(winN++, d.matrix);
    });
    /* 下四层檐角挂红灯，每层 8 盏；隔一盏进光晕点列。 */
    if (i < 4) {
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
        const rr = t.r0 + 1.02;
        const lx = Math.cos(a) * rr;
        const lz = Math.sin(a) * rr;
        d.position.set(lx, y + t.h - 0.24, lz);
        d.rotation.set(0, 0, 0);
        d.scale.setScalar(0.085);
        d.updateMatrix();
        lampInst.setMatrixAt(lampN++, d.matrix);
        if (k % 2 === 0) glowPos.push(lx, y + t.h - 0.24, lz);
      }
    }
    y += t.h + 0.14;
  });
  [bodyInst, eaveInst, lipInst, winInst, lampInst].forEach((m) => {
    m.count = m === winInst ? winN : m === lampInst ? lampN : tiers.length;
    m.instanceMatrix.needsUpdate = true;
    m.castShadow = m === bodyInst || m === eaveInst;
    m.receiveShadow = m === bodyInst;
    g.add(m);
  });
  if (glowPos.length) {
    const gg = new THREE.BufferGeometry();
    gg.setAttribute('position', new THREE.Float32BufferAttribute(glowPos, 3));
    const gp = new THREE.Points(gg, new THREE.PointsMaterial({
      map: glowTexture(), color: 0x9fb6b2, size: 0.48, transparent: true, opacity: 0.22,
      depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true,
    }));
    g.add(gp);
    weatherHide.push(gp);
  }
  /* 塔刹 */
  const spireBase = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 1.15, 0.5, 8), roofMat);
  spireBase.position.y = y + 0.25;
  g.add(spireBase);
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.3, 2.3, 8), trimMat);
  spire.position.y = y + 1.65;
  g.add(spire);
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24 - i * 0.05, 0.035, 6, 16), trimMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = y + 0.95 + i * 0.42;
    g.add(ring);
  }
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), warmMat);
  orb.position.y = y + 2.8;
  g.add(orb);
  const spOrb = glowSprite(0xa8c4c2, 0.24, 2.2, 2.2);
  spOrb.position.set(0, y + 2.8, 0);
  g.add(spOrb);
  return g;
}

function loadTower() {
  bhStart('tower');
  return new Promise((res) => {
    loader.load(
      new URL(ASSET + 'tower.glb', document.baseURI).href,
      (gltf) => {
        const obj = gltf.scene;
        prepMaterials(obj, { noShadow: false });
        obj.traverse((o) => {
          if (!o.isMesh) return;
          const mats = Array.isArray(o.material) ? o.material : [o.material];
          mats.forEach((m) => {
            if (!m) return;
            m.envMapIntensity = 0.5;
            /* 塔身原本是浅米色，逆光下和远山、雾糊成同一个明度。
             * 压 16% 的固有色，塔的轮廓才从背景里退出来。 */
            if (m.color) m.color.multiplyScalar(0.84);
            if (m.map) {
              m.map.anisotropy = Math.min(16, MAXANISO);
              /* 模型只有一张 baseColor，没有法线贴图。同一张图兼作 bumpMap，
               * 强度压得很低：砖缝和斗拱有点起伏即可，压高了整座塔会起皱。 */
              m.bumpMap = m.map;
              m.bumpScale = 0.008;
            }
          });
        });
        const box = new THREE.Box3().setFromObject(obj);
        const size = new THREE.Vector3();
        box.getSize(size);
        const scale = 22.5 / Math.max(0.001, size.y);
        obj.scale.setScalar(scale);
        obj.rotation.y = 0.22;
        obj.position.set(0, 1.72 + 12.5 * scale, -30);
        towerGroup = obj;
        scene.add(obj);
        addTowerBells(obj);
        colliders.push({ x: 0, z: -30, r: 12.1 });
        bhDone('tower', false);
        res(gltf);
      },
      undefined,
      (err) => {
        /* tower.glb 缺失时落回程序化九层塔，保住心渊塔锚点与塔基倒影。 */
        const obj = buildTowerFallback();
        towerGroup = obj;
        scene.add(obj);
        colliders.push({ x: 0, z: -30, r: 12.1 });
        bhDone('tower', false);
        res(null);
      }
    );
  });
}

/* ------------------------------ 静态场景 ------------------------------ */

function buildGround() {
  // 一整片青草地。UE 里的地面扫描偏干草，这里改用程序化苔绿，
  // 远处交给山雾，近处靠草叶实例撑层次。
  const meadow = new THREE.MeshStandardMaterial({
    map: meadowTexture(180),
    color: 0x9fb4a4,
    roughness: 1,
    metalness: 0,
  });
  registerWet(meadow, 0.72, 0.05, 0.84);
  addPlane(meadow, 900, 0);

  /* 石面的起伏/粗糙贴图只画一次，石坪和各段路按需要 clone 出自己的 repeat。
   * clone 共享 image，GPU 只上传一份，不至于为三段路各画一张 512²。 */
  const stoneBumpBase = stoneBumpTexture(1);
  const stoneRoughBase = stoneRoughTexture(1);
  const plazaBump = stoneBumpBase.clone();
  plazaBump.repeat.set(8, 8);
  const plazaRough = stoneRoughBase.clone();
  plazaRough.repeat.set(8, 8);

  // 中心石坪：用程序化石纹，避免大纹理在脚下糊成一片
  const plazaMat = new THREE.MeshStandardMaterial({
    map: stoneTexture(8),
    bumpMap: plazaBump,
    bumpScale: 0.34,
    roughnessMap: plazaRough,
    roughness: 1,
    aoMap: plazaAOTexture(),
    aoMapIntensity: 0.82,
    metalness: 0,
    color: 0x87978f,
  });
  registerWet(plazaMat, 0.4, 0.2, 0.7);
  const plazaGeo = new THREE.CircleGeometry(24, 96);
  // AO 走 uv1，CircleGeometry 自带的 uv 直接复制一份即可。
  plazaGeo.setAttribute('uv1', plazaGeo.getAttribute('uv').clone());
  const plaza = new THREE.Mesh(plazaGeo, plazaMat);
  plaza.rotation.x = -Math.PI / 2;
  plaza.position.set(0, 0.022, -2);
  plaza.receiveShadow = true;
  scene.add(plaza);

  const rim = new THREE.Mesh(
    new THREE.RingGeometry(23.4, 24.6, 96),
    new THREE.MeshStandardMaterial({ color: 0x6b6b5c, roughness: 1, side: THREE.DoubleSide })
  );
  rim.rotation.x = -Math.PI / 2;
  rim.position.set(0, 0.028, -2);
  rim.receiveShadow = true;
  scene.add(rim);

  /* 石坪外的土/苔过渡圈：把圆形石边和草地之间的硬切口吃掉。 */
  const edge = new THREE.Mesh(
    new THREE.CircleGeometry(30, 96),
    new THREE.MeshBasicMaterial({
      map: plazaEdgeTexture(),
      transparent: true,
      depthWrite: false,
    })
  );
  edge.rotation.x = -Math.PI / 2;
  edge.position.set(0, 0.012, -2);
  scene.add(edge);

  // 石坪外沿的苔斑：用软边贴片打散石面与草地的硬交界。
  const mossTex = mistTexture();
  const mossMat = new THREE.MeshBasicMaterial({
    map: mossTex,
    color: 0x66753f,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  for (let i = 0; i < 46; i++) {
    const a = rnd() * Math.PI * 2;
    const rr = 22.6 + rnd() * 3.4;
    const s = 1.6 + rnd() * 3.6;
    const patch = new THREE.Mesh(new THREE.PlaneGeometry(s, s * (0.7 + rnd() * 0.6)), mossMat);
    patch.rotation.x = -Math.PI / 2;
    patch.rotation.z = rnd() * Math.PI * 2;
    patch.position.set(Math.cos(a) * rr, 0.034 + rnd() * 0.006, Math.sin(a) * rr - 2);
    scene.add(patch);
  }

  // 主路：从出生点一直铺到塔前。每段单独一张青石板，按长度定 repeat。
  const mkPath = (w, len, x, z, rot) => {
    const tex = pathTexture();
    const rx = Math.max(1, Math.round(w / 3.2));
    const rz = Math.max(1, Math.round(len / 3.2));
    tex.repeat.set(rx, rz);
    const bumpTex = stoneBumpBase.clone();
    bumpTex.repeat.set(rx, rz);
    const roughTex = stoneRoughBase.clone();
    roughTex.repeat.set(rx, rz);
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      bumpMap: bumpTex,
      bumpScale: 0.28,
      roughnessMap: roughTex,
      roughness: 1,
      metalness: 0,
      color: 0x8d9b92,
    });
    registerWet(mat, 0.4, 0.2, 0.68);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, len), mat);
    m.rotation.x = -Math.PI / 2;
    m.rotation.z = rot || 0;
    m.position.set(x, 0.03, z);
    m.receiveShadow = true;
    scene.add(m);
  };
  mkPath(6.6, 34, 0, 6, 0);
  mkPath(5.2, 22, -8.4, 1, 0.48);
  mkPath(5.2, 22, 8.4, 1, -0.48);

  /* 神道：贯穿牌坊到塔前石阶的一条整石轴线。
   * 上一版中央是一整块同色石坪，镜头进来没有方向；这条深色带把视线直接送到塔门。 */
  const spiritBump = stoneBumpBase.clone();
  spiritBump.repeat.set(1, 15);
  const spiritRough = stoneRoughBase.clone();
  spiritRough.repeat.set(1, 15);
  const spiritMat = new THREE.MeshStandardMaterial({
    map: spiritPathTexture(),
    bumpMap: spiritBump,
    bumpScale: 0.24,
    roughnessMap: spiritRough,
    roughness: 1,
    metalness: 0,
    color: 0x85948d,
  });
  registerWet(spiritMat, 0.4, 0.2, 0.7);
  const spirit = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 49.0), spiritMat);
  spirit.rotation.x = -Math.PI / 2;
  spirit.position.set(0, 0.036, 6.0);
  spirit.receiveShadow = true;
  scene.add(spirit);

  /* 神道两侧的石牙子：一条实线，把路面从石坪上“切”出来。 */
  const kerbMat = new THREE.MeshStandardMaterial({
    map: stoneTexture(1),
    color: 0x6f7f78,
    roughness: 0.96,
    metalness: 0,
  });
  registerWet(kerbMat, 0.5, 0.12, 0.74);
  [-1.78, 1.78].forEach((x) => {
    const kerb = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.1, 49.0), kerbMat);
    kerb.position.set(x, 0.05, 6.0);
    kerb.castShadow = true;
    kerb.receiveShadow = true;
    scene.add(kerb);
  });

  /* 门槛：牌坊下一条横向整石，给正面机位一个近景压边。 */
  const sill = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.055, 0.95), kerbMat);
  sill.position.set(0, 0.045, 19.35);
  sill.receiveShadow = true;
  scene.add(sill);

  // 中心三岔印记
  const medallion = new THREE.Mesh(
    new THREE.CircleGeometry(4.4, 48),
    new THREE.MeshBasicMaterial({
      map: sigilTexture('墟'),
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  medallion.rotation.x = -Math.PI / 2;
  medallion.position.set(0, 0.04, 5.5);
  scene.add(medallion);
  glowNodes.push({ mesh: medallion, spin: 0.03, pulse: 0.05 });

  /* 草地色差：一片均匀的绿会像贴图台面，撒一层大而软的深绿/枯黄斑，
   * 远看才有坡地的明暗变化。 */
  const patchTex = mistTexture();
  for (let i = 0; i < 34; i++) {
    const a = rnd() * Math.PI * 2;
    const rr = 26 + rnd() * 36;
    const x = Math.cos(a) * rr;
    const z = Math.sin(a) * rr - 2;
    if (z > 14 && Math.abs(x) < 22) continue;
    const s = 9 + rnd() * 20;
    const warm = rnd() > 0.62;
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(s, s * (0.55 + rnd() * 0.9)),
      new THREE.MeshBasicMaterial({
        map: patchTex,
        color: warm ? 0x6d5f3f : 0x3c5730,
        transparent: true,
        opacity: 0.1 + rnd() * 0.12,
        depthWrite: false,
      })
    );
    m.rotation.x = -Math.PI / 2;
    m.rotation.z = rnd() * Math.PI * 2;
    m.position.set(x, 0.006, z);
    scene.add(m);
  }
}

/* 塔基台面：放射石缝 + 三圈同心缝，给这块十几米宽的黑盘子一个尺度。
 * 台面大半落在塔影里，所以底色比石坪亮一档，再压一点自发光托底。 */
function daisTopTexture() {
  return canvasTexture(1024, (g, w, h) => {
    g.fillStyle = '#9d998a';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 16000; i++) {
      const v = 0.16 + Math.random() * 0.14;
      g.fillStyle = Math.random() < 0.5
        ? `rgba(255,250,232,${v * 0.35})`
        : `rgba(24,20,14,${v * 0.42})`;
      const s = 1 + Math.random() * 3;
      g.fillRect(Math.random() * w, Math.random() * h, s, s);
    }
    const cx = w / 2, cy = h / 2;
    /* 24 道放射石缝。内圈被塔身压住，只从 0.1 半径起笔，外圈才露出来。 */
    g.strokeStyle = 'rgba(28,24,18,.5)';
    g.lineWidth = 3;
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2 + 0.07;
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * w * 0.1, cy + Math.sin(a) * w * 0.1);
      g.lineTo(cx + Math.cos(a) * w * 0.5, cy + Math.sin(a) * w * 0.5);
      g.stroke();
    }
    [0.3, 0.4, 0.48].forEach((r) => {
      g.beginPath();
      g.arc(cx, cy, w * r, 0, Math.PI * 2);
      g.stroke();
    });
    g.lineWidth = 6;
    g.strokeStyle = 'rgba(30,26,20,.62)';
    g.beginPath();
    g.arc(cx, cy, w * 0.485, 0, Math.PI * 2);
    g.stroke();
    g.lineWidth = 2;
    g.strokeStyle = 'rgba(240,232,210,.26)';
    g.beginPath();
    g.arc(cx, cy, w * 0.468, 0, Math.PI * 2);
    g.stroke();
    /* 苔痕与水渍：从外圈往里渗，别铺到塔脚。 */
    for (let i = 0; i < 26; i++) {
      const a = Math.random() * Math.PI * 2;
      const rr = w * (0.34 + Math.random() * 0.15);
      const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
      const rad = 12 + Math.random() * 46;
      const gr = g.createRadialGradient(x, y, 1, x, y, rad);
      gr.addColorStop(0, `rgba(50,58,32,${0.1 + Math.random() * 0.12})`);
      gr.addColorStop(1, 'rgba(50,58,32,0)');
      g.fillStyle = gr;
      g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
  });
}

function buildTowerDais() {
  /* 台面在塔影里，原来的 0x8f9084 加暗纹理整个掉成黑盘。
   * 提亮固有色、补石面起伏，再叠一层放射石缝的台面。 */
  const daisBump = stoneBumpTexture(1);
  daisBump.repeat.set(6, 3);
  const daisRough = stoneRoughTexture(1);
  daisRough.repeat.set(6, 3);
  const stone = new THREE.MeshStandardMaterial({
    map: stoneTexture(4),
    bumpMap: daisBump,
    bumpScale: 0.26,
    roughnessMap: daisRough,
    roughness: 0.96,
    metalness: 0,
    color: 0xb4ae99,
    emissive: 0x0b0a08,
    emissiveIntensity: 0.45,
  });
  registerWet(stone, 0.5, 0.14, 0.55);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(12.4, 13.1, 1.25, 64), stone);
  base.position.set(0, 0.625, -30);
  base.castShadow = true;
  base.receiveShadow = true;
  scene.add(base);

  const upper = new THREE.Mesh(new THREE.CylinderGeometry(10.4, 11.0, 0.5, 64), stone);
  upper.position.set(0, 1.5, -30);
  upper.castShadow = true;
  upper.receiveShadow = true;
  scene.add(upper);

  /* 台面铺装：上层台面 + 下层环形台面各盖一片。 */
  const topTex = daisTopTexture();
  topTex.anisotropy = Math.min(16, MAXANISO);
  const topMat = new THREE.MeshStandardMaterial({
    map: topTex,
    color: 0xc7c2ac,
    roughness: 0.97,
    metalness: 0,
    emissive: 0x0e0d0a,
    emissiveIntensity: 0.4,
  });
  registerWet(topMat, 0.5, 0.14, 0.5);
  const cap = new THREE.Mesh(new THREE.CircleGeometry(10.38, 96), topMat);
  cap.rotation.x = -Math.PI / 2;
  cap.position.set(0, 1.758, -30);
  cap.receiveShadow = true;
  scene.add(cap);
  const ringCap = new THREE.Mesh(new THREE.CircleGeometry(12.38, 96), topMat);
  ringCap.rotation.x = -Math.PI / 2;
  ringCap.position.set(0, 1.258, -30);
  ringCap.receiveShadow = true;
  scene.add(ringCap);

  /* 两道压边石圈：把圆柱的软边收成一条清楚的线。 */
  const rimMat = new THREE.MeshStandardMaterial({ color: 0x6f6b5c, roughness: 0.95 });
  [[10.36, 1.752], [12.36, 1.252]].forEach(([r, y]) => {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.05, 8, 96), rimMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(0, y, -30);
    rim.receiveShadow = true;
    scene.add(rim);
  });

  /* 台阶：原来六步全埋进基座里（基座顶 1.25，最高一步 1.22），
   * 正面看就是一圈光板。改成从台沿往门外落五步，真正接上灵道。 */
  for (let i = 0; i < 5; i++) {
    const h = 1.25 - i * 0.25;
    const step = new THREE.Mesh(new THREE.BoxGeometry(7.6, h, 0.75), stone);
    step.position.set(0, h / 2, -17.25 + i * 0.75);
    step.castShadow = true;
    step.receiveShadow = true;
    scene.add(step);
  }
  /* 阴冷版：台阶只留很弱的冷青补光，靠雾和轮廓读台阶。 */
  const stepLight = new THREE.PointLight(0x8fb0b8, 2.4, 12, 2);
  stepLight.position.set(0, 2.8, -15.6);
  registerNightLight(stepLight, 1.4);
  scene.add(stepLight);

  // 塔基法阵
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(8.4, 10.1, 80),
    new THREE.MeshBasicMaterial({
      map: sigilTexture('渊'),
      transparent: true,
      opacity: 0.4,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(0, 1.76, -30);
  scene.add(ring);
  glowNodes.push({ mesh: ring, spin: 0.02, pulse: 0.06 });

  // 塔门只保留一点将熄的暖色对比光（从 32 压到 6.5）
  const doorLight = new THREE.PointLight(0xff8a55, 6.5, 12, 2);
  doorLight.position.set(0, 4.2, -23.4);
  registerNightLight(doorLight, 3.2);
  scene.add(doorLight);

  const doorGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: canvasTexture(128, (g, w, h) => {
        const gr = g.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
        gr.addColorStop(0, 'rgba(255,225,170,0.95)');
        gr.addColorStop(0.3, 'rgba(255,120,60,0.55)');
        gr.addColorStop(1, 'rgba(180,40,20,0)');
        g.fillStyle = gr;
        g.fillRect(0, 0, w, h);
      }),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0.26,
    })
  );
  doorGlow.scale.set(2.8, 3.6, 1);
  doorGlow.position.set(0, 4.4, -23.2);
  registerNightTint(doorGlow.material, 0x8a8a8a);
  scene.add(doorGlow);
  glowNodes.push({ mesh: doorGlow, pulse: 0.12 });

  // 塔身向上的光柱，远处也能看见
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0x8fb4c2,
    transparent: true,
    opacity: 0.032,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 5.4, 34, 20, 1, true), beamMat);
  beam.position.set(0, 18.5, -30);
  scene.add(beam);
  weatherHide.push(beam);

  // 塔周浮尘
  const dotsGeo = new THREE.BufferGeometry();
  const arr = [];
  for (let i = 0; i < 240; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 3 + Math.random() * 11;
    arr.push(Math.cos(a) * r, 1.5 + Math.random() * 22, -30 + Math.sin(a) * r);
  }
  dotsGeo.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
  const dots = new THREE.Points(
    dotsGeo,
    new THREE.PointsMaterial({
      map: sparkSprite(),
      color: 0xb8d0d4,
      size: 0.11,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    })
  );
  scene.add(dots);
  glowNodes.push({ mesh: dots, drift: 0.002 });
  weatherHide.push(dots);

  /* 塔基细部：外环八盏矮石灯 + 阶脚一对火盆，暖光压在石阶边缘，
   * 低角度对着水面时还能在塔基映池里留下一串灯影。 */
  const lampStone = new THREE.MeshStandardMaterial({ map: stoneTexture(2), color: 0x6d7268, roughness: 0.95 });
  const lampCore = new THREE.MeshStandardMaterial({
    color: 0x7c908c, emissive: 0x47554c, emissiveIntensity: 0.35, roughness: 0.75,
  });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const x = Math.cos(a) * 11.85;
    const z = -30 + Math.sin(a) * 11.85;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.52, 6), lampStone);
    post.position.set(x, 1.258 + 0.26, z);
    post.castShadow = true;
    scene.add(post);
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.26, 0.3), lampCore);
    box.position.set(x, 1.258 + 0.66, z);
    scene.add(box);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.18, 4), lampStone);
    cap.position.set(x, 1.258 + 0.89, z);
    cap.rotation.y = Math.PI / 4;
    scene.add(cap);
    const sp = glowSprite(0x9fb8b8, 0.1, 0.8, 0.8);
    sp.position.set(x, 1.258 + 0.67, z);
    scene.add(sp);
  }
  [-4.4, 4.4].forEach((x) => {
    const brazier = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.18, 0.62, 8), lampStone);
    brazier.position.set(x, 0.42, -15.2);
    brazier.castShadow = true;
    scene.add(brazier);
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.2, 0.16, 10), lampStone);
    bowl.position.set(x, 0.8, -15.2);
    scene.add(bowl);
    const ember = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), lampCore);
    ember.position.set(x, 0.92, -15.2);
    scene.add(ember);
    const sp = glowSprite(0x8fb0b0, 0.12, 1.0, 1.0);
    sp.position.set(x, 0.96, -15.2);
    scene.add(sp);
    colliders.push({ x, z: -15.2, r: 0.32, low: true });
  });
}

function buildRuins() {
  // 两侧残墙，把视线收拢到塔上
  mountModel(P.wall1, 6.4, -18.5, -24, 74);
  mountModel(P.wall2, 6.9, 18.5, -25, -74);
  mountModel(P.wall1, 5.2, -24, -12, 106);
  mountModel(P.wall2, 5.4, 24.5, -13, -104);
  mountModel(P.lintel, 1.6, -19.8, -20.6, 74, { y: 5.2, stand: true });
  mountModel(P.lintel, 1.7, 19.8, -21.4, -74, { y: 5.5, stand: true });

  // 塔后更高的阶梯与门楣，制造纵深
  mountModel(P.stairs, 4.2, 0, -42, 180, { sink: 0.1 });
  mountModel(P.lintel, 2.4, 0, -38.4, 0, { y: 7.4, stand: true });

  // 环形石柱（避开三处入口）
  const angles = [0.55, 1.25, 2.45, 3.45, 4.25, 5.75];
  angles.forEach((a) => {
    const r = 22.5;
    const x = Math.cos(a) * r;
    const z = -2 + Math.sin(a) * r;
    const h = 4.4 + rnd() * 1.1;
    mountModel(P.pillar, h, x, z, (rnd() - 0.5) * 16);
    colliders.push({ x, z, r: 0.85 });
  });

  // 断柱、根须、坟石
  mountModel(P.roots, 3.2, -13.5, -16, 40);
  mountModel(P.roots, 2.8, 13.8, -17, -46);
  mountModel(P.roots, 2.2, 7.4, 5.5, 120);
  [[-12.6, 2.2], [-14.2, 4.6], [-11.2, 5.8], [12.4, 3.1], [14.6, 5.2]].forEach((p) => {
    mountModel(P.grave, 1.25 + rnd() * 0.3, p[0], p[1], (rnd() - 0.5) * 34);
  });

  // 远处的断崖
  mountModel(P.rockFace, 11, -27, -26, 118);
  mountModel(P.rockFace, 13, 28, -27, -112);
  mountModel(P.graniteCliff, 34, -46, -52, 68);
  mountModel(P.graniteCliff, 38, 48, -56, -62);
  const coastL = mountModel(P.coastalCliff, 62, -86, -92, 38);
  const coastR = mountModel(P.coastalCliff, 68, 90, -98, -34);
  const massif = mountModel(P.massiveCliff, 96, 0, -150, 0);
  [coastL, coastR, massif].forEach((o) => { if (o) tierDetail.push({ obj: o, min: 0.5 }); });
  /* 这块岩石模型偏冷蓝，往暖灰里拉一点，别在暖光庭院旁边像一块冰。 */
  mountModel(P.boulders, 7.5, 25, 10, 200, { tint: 0xd6c6a6 });
  mountModel(P.boulders, 6.2, -26, 11, 30, { tint: 0xd6c6a6 });

  // 树：近处林缘要密，否则一圈空地直接接到天上
  /* 原来最近的两棵阔叶树压在出生点两侧，叶子一张张铺满画面下半截，
 * 近看全是纸片。往外挪到牌坊外侧，只留作画框，不挡庭院。 */
/* 最前面两棵压近镜头，给宽景一个前景框；其余留在林缘。
 * 只做画框，不抢主体：高度收在 13m 上下，位置再往外让一步。 */
[[-27, 35], [28, 37], [-34, -1], [35, 3], [-38, -24], [39, -26], [-40, 33], [40, 32]].forEach((p, ti) => {
    /* 最前排两棵原来是阔叶团块，逆光下就是一坨黑叶子，压住半边天。
     * 换成枯枝剪影：枝干清楚，晨光从枝缝里透过来，前景才有骨相。 */
    const near = p[1] >= 35;
    /* 门前水池两侧那两棵也一起换掉：这是平视时最先糊到脸上的两团叶子。 */
    const flank = Math.abs(p[0]) > 30 && Math.abs(p[1]) < 6;
    const obj = near || flank
      ? mountModel(P.deadTree, (flank ? 17 : 15) + rnd() * 3, p[0], p[1], rnd() * 360, { lift: 0x3f3527, liftI: 0.5 })
      : mountModel(P.beech, 12 + rnd() * 3, p[0], p[1], rnd() * 360, { lift: 0x1f2d15, liftI: 0.4 });
    if (obj && ti >= 4) tierDetail.push({ obj, min: 0.5 });
    colliders.push({ x: p[0], z: p[1], r: 1.3 });
  });
  /* 枯树在中景是剪影，但不能黑成一块墨。抬一点暖灰自发光、压一点高度。 */
  [[-22, 8], [22, 10], [-31, 22], [31, 22], [-17, -34], [17, -35]].forEach((p, ti) => {
    const obj = mountModel(P.deadTree, 7.5 + rnd() * 2.5, p[0], p[1], rnd() * 360, { lift: 0x3c3526, liftI: 0.55 });
    if (obj && ti >= 1) tierDetail.push({ obj, min: 0.5 });
    colliders.push({ x: p[0], z: p[1], r: 0.8 });
  });
  [[-15, 14], [16, 15], [-26, 2]].forEach((p) => mountModel(P.stump, 1.2, p[0], p[1], rnd() * 90));

  // 外圈杂树：中景一圈高矮错落的阔叶/枯树，把地平线压住。
  // B4 性能：远层树只在高/中档显示，低档交给实例化针叶林兜住地平线。
  let outerTree = 0;
  for (let i = 0; i < 64 && outerTree < 22; i++) {
    const a = rnd() * Math.PI * 2;
    const r = 38 + rnd() * 26;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r - 4;
    // 主路与三处入口前不挡视线
    if (Math.abs(x) < 10 && z > -52) continue;
    // 门前到镜头之间留出走廊，近景不再被一团树叶糊住
    if (z > 10 && Math.abs(x) < 30) continue;
    if (Math.hypot(x + 17.5, z + 4.5) < 10 || Math.hypot(x - 18.5, z + 6.5) < 10) continue;
    const beech = rnd() > 0.38;
    const h = (beech ? 11 : 8) + rnd() * (beech ? 9 : 6);
    const obj = mountModel(beech ? P.beech : P.deadTree, h, x, z, rnd() * 360,
      beech ? { lift: 0x1f2d15, liftI: 0.4 } : { lift: 0x2a2216, liftI: 0.28 });
    if (obj) {
      if (outerTree >= 2) tierDetail.push({ obj, min: 0.5 });
      if (outerTree >= 15) tierDetail.push({ obj, min: 0.75 });
    }
    outerTree++;
    if (r < 54) colliders.push({ x, z, r: beech ? 1.4 : 0.85 });
  }

  // 再往外一层真树，接住远景针叶林，别让两种树之间出现断带
  let farTree = 0;
  for (let i = 0; i < 44 && farTree < 14; i++) {
    const a = rnd() * Math.PI * 2;
    const r = 56 + rnd() * 34;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r - 4;
    if (Math.abs(x) < 13 && z < -6) continue;
    const beech = rnd() > 0.45;
    const h = (beech ? 13 : 9) + rnd() * (beech ? 8 : 7);
    const obj = mountModel(beech ? P.beech : P.deadTree, h, x, z, rnd() * 360,
      beech ? { lift: 0x1f2d15, liftI: 0.4 } : { lift: 0x2a2216, liftI: 0.28 });
    if (obj) {
      if (farTree >= 1) tierDetail.push({ obj, min: 0.5 });
      if (farTree >= 9) tierDetail.push({ obj, min: 0.75 });
    }
    farTree++;
  }

  // 草间的旧剑
  mountModel(P.sword, 1.15, -7.5, 12.4, 24);
  mountModel(P.sword, 1.1, 6.8, 13.1, -38);
  mountModel(P.sword, 1.05, 27, -2, 62);
}

/* 远景针叶林：用实例化圆锥拼出成片树线，成本低，
 * 雾里只留剪影，专门补地平线。 */
function buildTreeLine() {
  /* 远山针叶林线参数与 B5 灵墟山大世界共用 BACKHILL_ENV.treeline。
   * 这里保留 298 株（共享口径 300）：无 GPU 的 SwiftShader 在 390 竖屏
   * 特定机位下，300 实例的圆锥层曾触发整屏黑帧，收两株规避，观感无差。 */
  const TL = BACKHILL_ENV.treeline;
  const N = Math.min(TL.count, 298);
  const trunkGeo = new THREE.CylinderGeometry(0.5, 0.72, 1, 6);
  const coneGeo = new THREE.ConeGeometry(1, 1, 7, 1);
  const trunkMat = new THREE.MeshStandardMaterial({ color: TL.trunk, roughness: 1 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, flatShading: true });
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, N);
  const layers = [0, 1, 2, 3].map(() => new THREE.InstancedMesh(coneGeo, leafMat, N));
  const dummy = new THREE.Object3D();
  const col = new THREE.Color();
  let n = 0;
  for (let i = 0; i < N * 4 && n < N; i++) {
    const a = rnd() * Math.PI * 2;
    const r = TL.rMin + Math.pow(rnd(), 0.72) * (TL.rMax - TL.rMin);
    const x = TL.center.x + Math.cos(a) * r;
    const z = TL.center.z + Math.sin(a) * r;
    if (Math.abs(x - TL.center.x) < TL.gap.halfW && z < TL.gap.zMax) continue; // 塔正后方留一线天光
    const h = TL.hMin + rnd() * (TL.hMax - TL.hMin);
    const rad = h * (0.13 + rnd() * 0.05);

    dummy.rotation.set(0, 0, 0);
    dummy.position.set(x, h * 0.22, z);
    dummy.scale.set(rad * 0.16, h * 0.44, rad * 0.16);
    dummy.updateMatrix();
    trunks.setMatrixAt(n, dummy.matrix);

    [[0.08, 0.46, 1], [0.3, 0.44, 0.78], [0.49, 0.42, 0.56], [0.64, 0.36, 0.36]].forEach((sp, li) => {
      dummy.position.set(x, h * sp[0] + (h * sp[1]) / 2, z);
      dummy.scale.set(rad * sp[2], h * sp[1], rad * sp[2]);
      dummy.updateMatrix();
      layers[li].setMatrixAt(n, dummy.matrix);
    });
    col.setHSL(
      TL.leafHue[0] + rnd() * (TL.leafHue[1] - TL.leafHue[0]),
      TL.leafSat[0] + rnd() * (TL.leafSat[1] - TL.leafSat[0]),
      TL.leafLight[0] + rnd() * (TL.leafLight[1] - TL.leafLight[0])
    );
    layers.forEach((l) => l.setColorAt(n, col));
    n++;
  }
  [trunks, ...layers].forEach((m) => {
    m.count = n;
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    scene.add(m);
  });
  window.__treeline = n;
}

/* ------------------------------ 塔后的第三层 ------------------------------ */
/* 塔身后原来只有一根远峰，塔基和峰脚之间是一整片亮雾，
 * 塔看着像悬在雾里。这里补一层更矮的中景崖壁，崖脚压一条云海，
 * 右侧挂一道细瀑，塔就有了「近庭院－中崖－远峰」三层。
 * 中崖压低到 20 米上下，不抢塔的轮廓，只把空档填住。 */
function buildBackdrop() {
  /* 中崖 / 云海 / 细瀑：尺寸与坐标直接读 BACKHILL_ENV（B5 大世界同一套）。 */
  const S = BACKHILL_ENV;
  S.cliffs.forEach((c, i) => {
    const obj = mountModel(c.kind === 'cliff' ? P.graniteCliff : P.rockFace, c.h, c.x, c.z, c.yaw);
    if (i < 2 && obj) tierDetail.push({ obj, min: 0.5 });
  });

  /* 云海：一排不翻转的竖雾片，贴着中崖的脚。
   * 每片只给 0.16 的透明度，叠在一起才是一条能托住塔基的白带。 */
  const seaTex = mistTexture();
  const seaMat = new THREE.MeshBasicMaterial({
    map: seaTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.14,
    color: 0xf4e6cf,
    fog: false,
  });
  /* 云海压在崖脚，不往上翻：太高会变成一条横在塔腰的白带。 */
  S.cloudSeaStrips.forEach(([x, z, w, h]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), seaMat);
    m.position.set(x, S.cloudStripY, z);
    scene.add(m);
  });

  /* 细瀑：中崖右侧一道窄水线。远处看不需要动画，
   * 关键是顶部接崖、底部化开，别做成一根发光竖条。 */
  const fallTex = canvasTexture(64, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const grd = g.createLinearGradient(0, 0, 0, h);
    grd.addColorStop(0, 'rgba(255,255,255,0)');
    grd.addColorStop(0.12, 'rgba(246,252,250,0.78)');
    grd.addColorStop(0.6, 'rgba(226,240,238,0.52)');
    grd.addColorStop(1, 'rgba(214,232,230,0)');
    g.fillStyle = grd;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 24; i++) {
      g.fillStyle = `rgba(255,255,255,${0.05 + Math.random() * 0.13})`;
      g.fillRect(Math.random() * w, h * 0.08, 0.6 + Math.random() * 1.4, h * 0.86);
    }
  }, { w: 64, h: 256 });
  const fall = new THREE.Mesh(
    new THREE.PlaneGeometry(S.fall.w, S.fall.h),
    new THREE.MeshBasicMaterial({
      map: fallTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.46,
      color: 0xe6f0ec,
      fog: false,
    })
  );
  fall.position.set(S.fall.x, S.fall.y, S.fall.z);
  scene.add(fall);
  const fallMist = new THREE.Mesh(
    new THREE.PlaneGeometry(S.fallMist.w, S.fallMist.h),
    new THREE.MeshBasicMaterial({
      map: mistTexture(),
      transparent: true,
      depthWrite: false,
      opacity: 0.3,
      color: 0xe9f2ee,
      fog: false,
    })
  );
  fallMist.position.set(S.fallMist.x, S.fallMist.y, S.fallMist.z);
  scene.add(fallMist);
}

/* 远山巨构剪影：后山三界门 14m / 心渊塔 24m / 深潭 / 烬灯四锚点的远景尺度，
 * 与 B5 灵墟山大世界共用 BACKHILL_ENV.farMega 同一套坐标与体量口径。 */
const FM = BACKHILL_ENV.farMega;
export const BACKHILL_MEGA_SILHOUETTES = Object.freeze([
  Object.freeze({ id: 'gate', name: '三界门', baseHeight: FM.gate.baseHeight, x: FM.gate.x, z: FM.gate.z, scale: FM.gate.scale }),
  Object.freeze({ id: 'tower', name: '心渊塔', baseHeight: FM.tower.baseHeight, x: FM.tower.x, z: FM.tower.z, scale: FM.tower.scale }),
  Object.freeze({ id: 'deep-pool', name: '深潭', baseHeight: 0, x: FM.deepPool.x, z: FM.deepPool.z, scale: 1 }),
  Object.freeze({ id: 'ember', name: '烬灯', baseHeight: 4, x: FM.ember.x, z: FM.ember.z, scale: 1 }),
]);
function buildFarMegastructure() {
  let n = 0;
  const matFar = new THREE.MeshBasicMaterial({ color: FM.color, fog: false, transparent: true, opacity: FM.opacity });
  const matBack = new THREE.MeshBasicMaterial({ color: FM.backColor, fog: false, transparent: true, opacity: 0.72 });
  const add = (geo, mat, x, y, z, ry = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.rotation.y = ry;
    scene.add(m);
    n++;
    return m;
  };
  /* 最远一层山脉：几座巨峰把地平线压出高低错落。 */
  FM.ridges.forEach(([x, h, r, z], i) => {
    const peak = add(new THREE.ConeGeometry(r, h, 7), matBack, x, h / 2 - 4, z, i * 0.7);
    peak.scale.z = 0.42;
  });
  /* 左侧三界门巨构剪影：整片三孔牌坊 + 重檐，洞口挖空成半圆拱。 */
  {
    const gx = FM.gate.x, gz = FM.gate.z;
    const g = new THREE.Group();
    g.position.set(gx, 0, gz);
    g.scale.setScalar(FM.gate.scale);
    scene.add(g);
    const shape = new THREE.Shape();
    shape.moveTo(-62, 0);
    shape.lineTo(62, 0);
    shape.lineTo(62, 66);
    shape.lineTo(72, 70);
    shape.lineTo(72, 78);
    shape.lineTo(-72, 78);
    shape.lineTo(-72, 70);
    shape.lineTo(-62, 66);
    shape.closePath();
    [-32, 0, 32].forEach((cx) => {
      const hole = new THREE.Path();
      hole.moveTo(cx - 11, 0);
      hole.lineTo(cx - 11, 36);
      hole.absarc(cx, 36, 11, Math.PI, 0, true);
      hole.lineTo(cx + 11, 0);
      hole.closePath();
      shape.holes.push(hole);
    });
    const gate = new THREE.Mesh(new THREE.ShapeGeometry(shape, 10), matFar);
    gate.material.side = THREE.DoubleSide;
    g.add(gate);
    /* 上层重檐与翘角，压出牌坊的横向轮廓。 */
    [[80, 150, 10], [94, 126, 8]].forEach(([py, span, h]) => {
      const roof = new THREE.Mesh(new THREE.BoxGeometry(span, h, 14), matFar);
      roof.position.set(0, py, 0);
      g.add(roof);
      const body = new THREE.Mesh(new THREE.BoxGeometry(span * 0.72, 8, 12), matFar);
      body.position.set(0, py - 8, 0);
      g.add(body);
      [-1, 1].forEach((s) => {
        const tip = new THREE.Mesh(new THREE.BoxGeometry(30, 5, 14), matFar);
        tip.position.set(s * (span / 2 + 10), py + 6, 0);
        tip.rotation.z = -s * 0.24;
        g.add(tip);
      });
    });
    n++;
  }
  /* 右侧心渊塔巨构剪影：九层塔身与塔刹。 */
  {
    const tx = FM.tower.x, tz = FM.tower.z;
    const g = new THREE.Group();
    g.position.set(tx, 0, tz);
    g.scale.setScalar(FM.tower.scale / 5.4);
    scene.add(g);
    let y = 0;
    for (let i = 0; i < 9; i++) {
      const rt = 17 - i * 1.45;
      const rb = rt + 1.3;
      const h = 12 - i * 0.55;
      const body = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, 8), matFar);
      body.position.y = y + h / 2;
      g.add(body);
      const eave = new THREE.Mesh(new THREE.CylinderGeometry(rt + 3.8, rt + 4.6, 2.2, 8), matFar);
      eave.position.y = y + h + 0.4;
      g.add(eave);
      y += h + 2.4;
    }
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 2.6, 26, 6), matFar);
    spire.position.y = y + 13;
    g.add(spire);
    n++;
  }
  /* 剪影脚下压一层青色云带，让巨构像从雾里长出来。 */
  const bandMat = new THREE.MeshBasicMaterial({
    map: mistTexture(), color: 0x6f9fa2, transparent: true, opacity: 0.2,
    depthWrite: false, fog: false, side: THREE.DoubleSide,
  });
  tierMistMats.push({ mat: bandMat, base: 0.2 });
  [[-110, 18, -300, 330, 70], [100, 22, -326, 280, 60], [0, 14, -360, 520, 80]].forEach(([x, y, z, w, h]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), bandMat);
    m.position.set(x, y, z);
    scene.add(m);
  });
  /* 巨构上的零星暖灯，远看是山门与塔窗里没熄的灯（位置跟随共享远山坐标）。 */
  const gx = FM.gate.x, gz = FM.gate.z + 2, gs = FM.gate.scale;
  const tx = FM.tower.x, tz = FM.tower.z + 2, ts = FM.tower.scale / 5.4;
  const pts = [
    [gx - 38 * gs, 62 * gs, gz], [gx - 16 * gs, 86 * gs, gz], [gx, 70 * gs, gz],
    [gx + 16 * gs, 86 * gs, gz], [gx + 38 * gs, 62 * gs, gz],
    [tx, 6 * ts, tz], [tx, 12 * ts, tz], [tx, 18 * ts, tz], [tx, 23 * ts, tz],
  ];
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3));
  const starLamps = new THREE.Points(geo, new THREE.PointsMaterial({
    map: glowTexture(), color: 0x8fb0b8, size: 3.6, sizeAttenuation: false,
    transparent: true, opacity: 0.28, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
  }));
  scene.add(starLamps);
  window.__megastructure = n;
}

/* ------------------------------ 地面的生活痕迹 ------------------------------ */
/* 石坪铺得很整，但太「干净」就像刚渲出来的展示台。
 * 这一层只做四件小事：车辙压过的灵道、碎石堆、石沿上的苔、树下的落叶。
 * 全是贴地和低矮的物件，不挡路，也不抢主体的光。 */
function buildGroundStory() {
  /* 车辙：两条很淡的磨损线，压在灵道石板上。
   * 不做深色沟槽，只让石板中间比两侧旧一点。 */
  const rutTex = canvasTexture(64, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {
      g.fillStyle = `rgba(38,30,22,${0.08 + Math.random() * 0.16})`;
      g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 3 + Math.random() * 10);
    }
    const grd = g.createLinearGradient(0, 0, w, 0);
    grd.addColorStop(0, 'rgba(0,0,0,0)');
    grd.addColorStop(0.5, 'rgba(0,0,0,1)');
    grd.addColorStop(1, 'rgba(0,0,0,0)');
    g.globalCompositeOperation = 'destination-in';
    g.fillStyle = grd;
    g.fillRect(0, 0, w, h);
  }, { w: 64, h: 256 });
  const rutMat = new THREE.MeshBasicMaterial({
    map: rutTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.5,
    color: 0x2a2118,
    fog: true,
  });
  [-0.92, 0.92].forEach((x) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 8.6), rutMat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, 0.041, 26.6);
    scene.add(m);
  });

  // 碎石堆：贴着灯座、墙脚和路肩，别落在中轴
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x8e8779, roughness: 1, flatShading: true });
  const chipGeo = new THREE.DodecahedronGeometry(1, 0);
  const chipMesh = new THREE.InstancedMesh(chipGeo, stoneMat, 80);
  const cd = new THREE.Object3D();
  let cn = 0;
  [[-5.3, 24.0], [5.1, 23.4], [-4.8, 13.4], [5.2, 12.6], [-14.2, 3.8], [15.0, 2.6], [-3.9, 29.4], [4.1, 28.8], [-8.4, 18.4], [9.0, 17.6]]
    .forEach(([cx, cz]) => {
      const n = 3 + Math.floor(rnd() * 4);
      for (let i = 0; i < n; i++) {
        const r = 0.12 + rnd() * 0.3;
        cd.position.set(cx + (rnd() - 0.5) * 1.1, r * 0.55, cz + (rnd() - 0.5) * 1.1);
        cd.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3);
        cd.scale.setScalar(r);
        cd.updateMatrix();
        chipMesh.setMatrixAt(cn++, cd.matrix);
      }
    });
  chipMesh.count = cn;
  chipMesh.instanceMatrix.needsUpdate = true;
  chipMesh.castShadow = true;
  chipMesh.receiveShadow = true;
  scene.add(chipMesh);

  /* 苔：现成的苔石模型压到地面会变成一摊黑块，改用贴地的斑驳贴片。
   * 只在水池石沿、柱脚和路肩这些常年阴湿的地方铺几块，不往路心爬。 */
  const mossTex = canvasTexture(128, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    for (let i = 0; i < 170; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const dx = (x - w / 2) / (w / 2);
      const dy = (y - h / 2) / (h / 2);
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > 1) continue;
      const r = 2 + Math.random() * 8;
      g.fillStyle = `rgba(${64 + Math.random() * 42},${84 + Math.random() * 46},${44 + Math.random() * 28},${(1 - dist) * (0.14 + Math.random() * 0.22)})`;
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    }
  });
  const mossMat = new THREE.MeshBasicMaterial({
    map: mossTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.72,
  });
  [[-10.9, -1.8, 1.4], [10.7, -2.2, 1.3], [-7.6, -7.2, 1.1], [8.2, -7.0, 1.0],
    [-5.5, 1.2, 1.2], [5.7, 1.0, 1.15], [-2.9, 18.7, 0.8], [3.3, 18.0, 0.85],
    [-1.86, 25.0, 0.5], [1.9, 22.6, 0.45], [-1.94, 20.4, 0.5], [2.0, 17.2, 0.42]]
    .forEach(([x, z, s]) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5 * s, 1.5 * s), mossMat);
      m.rotation.x = -Math.PI / 2;
      m.rotation.z = rnd() * Math.PI * 2;
      m.position.set(x, 0.047, z);
      scene.add(m);
    });

  /* 落叶：整块的落叶模型在夜里会糊成一摊黑，改用贴地小面片自己堆。
   * 每堆十几片，颜色在同一档橙褐里抖，远看是一层积叶，近看有单片轮廓。 */
  const leafTex = canvasTexture(64, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.translate(w / 2, h / 2);
    g.rotate(0.55);
    g.fillStyle = 'rgba(196,168,126,0.96)';
    g.beginPath();
    g.ellipse(0, 0, w * 0.21, h * 0.36, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = 'rgba(118,80,42,0.55)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(0, -h * 0.3);
    g.lineTo(0, h * 0.3);
    g.stroke();
  });
  const leafMat = new THREE.MeshStandardMaterial({
    map: leafTex,
    transparent: true,
    alphaTest: 0.32,
    roughness: 0.96,
    side: THREE.DoubleSide,
    emissive: new THREE.Color(0x2a1305),
    emissiveIntensity: 0.32,
  });
  const leafGeo = new THREE.PlaneGeometry(0.2, 0.28);
  const piles = [
    [-2.6, 27.4, 1.0], [2.5, 26.0, 0.9], [-2.5, 23.0, 1.1], [3.2, 22.2, 0.85],
    [-3.5, 18.8, 1.0], [3.7, 18.0, 0.9], [-4.6, 15.6, 0.8], [4.6, 14.4, 1.05],
    [-6.4, 2.2, 1.15], [7.5, 3.0, 1.0], [-31.6, 3.6, 1.5], [32.6, 4.4, 1.4], [-9.2, 20.8, 0.9],
  ];
  let leafCount = 0;
  piles.forEach((p) => { leafCount += Math.round(9 + p[2] * 8); });
  const leafMesh = new THREE.InstancedMesh(leafGeo, leafMat, leafCount);
  const d = new THREE.Object3D();
  const lc = new THREE.Color();
  let ln = 0;
  piles.forEach(([cx, cz, s]) => {
    const n = Math.round(9 + s * 8);
    for (let i = 0; i < n; i++) {
      const a = rnd() * Math.PI * 2;
      const r = Math.pow(rnd(), 0.62) * 1.05 * s;
      d.position.set(cx + Math.cos(a) * r, 0.046 + rnd() * 0.012, cz + Math.sin(a) * r);
      d.rotation.set(-Math.PI / 2 + (rnd() - 0.5) * 0.22, 0, rnd() * Math.PI * 2);
      d.scale.setScalar(0.8 + rnd() * 0.5);
      d.updateMatrix();
      leafMesh.setMatrixAt(ln, d.matrix);
      lc.setHSL(0.06 + rnd() * 0.05, 0.32 + rnd() * 0.22, 0.36 + rnd() * 0.18);
      leafMesh.setColorAt(ln, lc);
      ln++;
    }
  });
  leafMesh.count = ln;
  leafMesh.instanceMatrix.needsUpdate = true;
  if (leafMesh.instanceColor) leafMesh.instanceColor.needsUpdate = true;
  leafMesh.receiveShadow = true;
  scene.add(leafMesh);
}

/* 石坪外圈的低矮灌木与碎石：上一版石坪直接坐在一片均匀草地上，
 * 四周空得像模型展示台。这一圈把石坪、草坡和树线接上，玩家往两侧看也有东西。 */
function buildUndergrowth() {
  const bushGeo = new THREE.IcosahedronGeometry(1, 1);
  const bushMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 1,
    flatShading: true,
  });
  const N = 130;
  const bushes = new THREE.InstancedMesh(bushGeo, bushMat, N);
  const d = new THREE.Object3D();
  const col = new THREE.Color();
  let n = 0;
  for (let i = 0; i < N * 4 && n < N; i++) {
    const a = rnd() * Math.PI * 2;
    const r = 25.0 + Math.pow(rnd(), 0.8) * 14;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r - 2;
    // 正门到镜头之间保持通透
    if (z > 14 && Math.abs(x) < 20) continue;
    const sx = 0.6 + rnd() * 1.25;
    const sy = 0.7 + rnd() * 1.1;
    d.position.set(x, sy * 0.5 + 0.08, z);
    d.rotation.set(0, rnd() * Math.PI * 2, 0);
    d.scale.set(sx, sy, sx * (0.7 + rnd() * 0.6));
    d.updateMatrix();
    bushes.setMatrixAt(n, d.matrix);
    col.setHSL(0.23 + rnd() * 0.07, 0.25 + rnd() * 0.22, 0.12 + rnd() * 0.09);
    bushes.setColorAt(n, col);
    n++;
  }
  bushes.count = n;
  bushes.instanceMatrix.needsUpdate = true;
  if (bushes.instanceColor) bushes.instanceColor.needsUpdate = true;
  bushes.castShadow = true;
  bushes.receiveShadow = true;
  scene.add(bushes);

  const rockGeo = new THREE.DodecahedronGeometry(1, 0);
  const rockMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, flatShading: true });
  const RN = 26;
  const rocks = new THREE.InstancedMesh(rockGeo, rockMat, RN);
  let rn = 0;
  for (let i = 0; i < RN * 4 && rn < RN; i++) {
    const a = rnd() * Math.PI * 2;
    const r = 26 + rnd() * 12;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r - 2;
    if (z > 14 && Math.abs(x) < 22) continue;
    const s = 0.5 + Math.pow(rnd(), 1.6) * 2.2;
    d.position.set(x, s * 0.42, z);
    d.rotation.set(rnd() * 0.4, rnd() * Math.PI * 2, rnd() * 0.4);
    d.scale.set(s * (0.8 + rnd() * 0.6), s * (0.5 + rnd() * 0.5), s * (0.8 + rnd() * 0.6));
    d.updateMatrix();
    rocks.setMatrixAt(rn, d.matrix);
    col.setHSL(0.14 + rnd() * 0.06, 0.06 + rnd() * 0.06, 0.24 + rnd() * 0.12);
    rocks.setColorAt(rn, col);
    rn++;
  }
  rocks.count = rn;
  rocks.instanceMatrix.needsUpdate = true;
  if (rocks.instanceColor) rocks.instanceColor.needsUpdate = true;
  rocks.castShadow = true;
  rocks.receiveShadow = true;
  scene.add(rocks);
  window.__undergrowth = n + rn;
}

function buildGroveShrine() {
  const group = new THREE.Group();
  group.position.set(-17.5, 0, -4.5);
  group.rotation.y = 0.88;
  scene.add(group);

  // 两根石柱 + 横梁
  mountModelLocal(group, P.pillar, 4.9, -3.5, 0, 0);
  mountModelLocal(group, P.pillar, 4.9, 3.5, 0, 0);
  mountModelLocal(group, P.lintel, 1.1, 0, 0, 0, { y: 4.78, stand: true });

  // 雾门：石柱之间一片流动的冷雾，雾心只留一点将熄的灯色（关键暖光 1/3）
  mistGateMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uT: { value: 0 },
      uMist: { value: new THREE.Color(0x4f6f6c) },
      uLamp: { value: new THREE.Color(0x9a6a3a) },
    },
    vertexShader:
      'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: [
      'varying vec2 vUv; uniform float uT; uniform vec3 uMist; uniform vec3 uLamp;',
      'float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453123); }',
      'float noise(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.0-2.0*f);',
      '  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x), u.y); }',
      'void main(){',
      '  vec2 p = vUv * 2.0 - 1.0;',
      '  float r = length(p * vec2(1.0, 0.92));',
      '  float n = noise(vec2(vUv.x * 3.0 + uT * 0.08, vUv.y * 2.4 - uT * 0.05));',
      '  n += 0.5 * noise(vec2(vUv.x * 7.0 - uT * 0.06, vUv.y * 5.2 + uT * 0.04));',
      '  float drift = noise(vec2(uT * 0.05, vUv.y * 1.6));',
      '  float body = smoothstep(1.05, 0.1, r) * (0.10 + 0.22 * n);',
      '  float edge = smoothstep(0.0, 0.3, r) * smoothstep(1.05, 0.6, r) * 0.22;',
      '  float lamp = pow(max(0.0, 1.0 - length(p * vec2(1.35, 2.0))), 3.0) * (0.5 + 0.3 * sin(uT * 1.4));',
      '  vec3 col = mix(uMist * 0.5, vec3(0.28, 0.38, 0.39), n * 0.45 + 0.10);',
      '  col += uLamp * lamp * 0.14;',
      '  float alpha = clamp(body + edge + lamp * 0.12 + drift * 0.05, 0.0, 0.4);',
      '  gl_FragColor = vec4(col, alpha);',
      '}',
    ].join('\n'),
  });
  mistMesh = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 4.4), mistGateMat);
  mistMesh.position.set(0, 2.5, 0.06);
  group.add(mistMesh);

  // 雾门内一盏引路的石灯
  const lampGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(7.2, 4.6),
    new THREE.MeshBasicMaterial({
      map: canvasTexture(512, (g, w, h) => {
        const gr = g.createRadialGradient(w / 2, h / 2 + 40, 20, w / 2, h / 2 + 40, w / 2);
        gr.addColorStop(0, 'rgba(190,170,140,.14)');
        gr.addColorStop(0.62, 'rgba(120,120,100,.04)');
        gr.addColorStop(1, 'rgba(70,80,70,0)');
        g.fillStyle = gr;
        g.fillRect(0, 0, w, h);
      }),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0.16,
    })
  );
  lampGlow.position.set(0, 2.6, -0.14);
  group.add(lampGlow);
  glowNodes.push({ mesh: lampGlow, pulse: 0.08 });

  // 供案与烛火
  const altar = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 0.62, 1.1),
    new THREE.MeshStandardMaterial({ map: stoneTexture(2), roughness: 0.95, color: 0x8a8a79 })
  );
  altar.position.set(0, 0.31, 2.15);
  altar.castShadow = true;
  altar.receiveShadow = true;
  group.add(altar);

  const flameTex = canvasTexture(64, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h * 0.68, 2, w / 2, h * 0.55, w * 0.55);
    gr.addColorStop(0, 'rgba(255,246,214,1)');
    gr.addColorStop(0.28, 'rgba(255,178,80,.9)');
    gr.addColorStop(1, 'rgba(190,50,20,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
  });
  [-1.0, 1.0].forEach((x) => {
    const f = new THREE.Mesh(
      new THREE.PlaneGeometry(0.42, 0.62),
      new THREE.MeshBasicMaterial({
        map: flameTex,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        opacity: 0.55,
      })
    );
    f.position.set(x, 0.92, 2.15);
    group.add(f);
    flames.push(f);
  });
  /* 关键暖光 1/3：雾林灵龛两支残烛，18 → 4.2。 */
  const light = markOptionalLight(new THREE.PointLight(0xffa35a, 4.2, 10, 2));
  light.position.set(0, 1.4, 2.2);
  group.add(light);

  // 悬浮符纸
  const runes = ['雾', '灯', '道', '引', '龛', '归'];
  for (let i = 0; i < 6; i++) {
    const t = runeTexture(runes[i]);
    const card = new THREE.Mesh(
      new THREE.PlaneGeometry(0.42, 0.9),
      new THREE.MeshBasicMaterial({
        map: t,
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
        opacity: 0.55,
      })
    );
    const a = (i / 6) * Math.PI * 2;
    card.position.set(Math.cos(a) * 3.4, 3.0 + Math.sin(a * 2) * 0.8, 0.6 + Math.sin(a) * 1.5);
    card.userData.a = a;
    card.userData.h = card.position.y;
    group.add(card);
    glowNodes.push({ mesh: card, orbit: true, base: card.position.clone(), a, phase: i });
  }

  const spot = {
    id: 'grove',
    name: '雾 林',
    sub: '石灯道 · 灵龛引路',
    glyph: '雾',
    pos: new THREE.Vector3(-13.7, 0, -1.8),
    anchor: new THREE.Vector3(-17.3, 5.6, -4.5),
    radius: 3.4,
  };
  spots.push(spot);
  colliders.push({ x: -17.5, z: -4.5, r: 3.4 });
}

function buildStoneCourt() {
  const group = new THREE.Group();
  group.position.set(18.5, 0, -6.5);
  group.rotation.y = -0.9;
  scene.add(group);

  mountModelLocal(group, P.pillar, 5.4, -3.5, 0, 0);
  mountModelLocal(group, P.pillar, 5.4, 3.5, 0, 0);
  mountModelLocal(group, P.lintel, 1.3, 0, 0, 0, { y: 5.35, stand: true });

  // 门内的蓝色剑影
  gatePortalMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uT: { value: 0 },
      uColor: { value: new THREE.Color(0x5f8fa8) },
    },
    vertexShader:
      'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: [
      'varying vec2 vUv; uniform float uT; uniform vec3 uColor;',
      'float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453123); }',
      'float noise(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.0-2.0*f);',
      '  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x), u.y); }',
      'void main(){',
      '  vec2 p = vUv * 2.0 - 1.0;',
      '  float r = length(p);',
      '  float a = atan(p.y, p.x);',
      '  float n = noise(vec2(a * 2.0 + uT * 0.25, r * 4.0 - uT * 0.4));',
      '  float swirl = sin(a * 6.0 + uT * 1.1 + r * 10.0 + n * 2.2) * 0.5 + 0.5;',
      '  float body = smoothstep(1.02, 0.12, r);',
      '  float edge = smoothstep(0.05, 0.35, r) * smoothstep(1.02, 0.62, r);',
      '  float alpha = body * (0.09 + 0.18 * swirl) + edge * 0.2 + pow(1.0 - r, 6.0) * 0.12;',
      '  vec3 col = mix(uColor * 0.4, vec3(0.3,0.42,0.5), swirl * 0.45 + 0.1);',
      '  gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.46));',
      '}',
    ].join('\n'),
  });
  const portalPlane = new THREE.Mesh(new THREE.PlaneGeometry(5.0, 4.7), gatePortalMat);
  portalPlane.position.set(0, 2.55, -0.18);
  group.add(portalPlane);

  // 门前三柄剑
  [-1.75, 0, 1.75].forEach((x, i) => {
    const sw = mountModelLocal(group, P.sword, 2.5 + (i === 1 ? 0.5 : 0), x, 2.1, 0, { y: 0.05 });
    if (sw) sw.rotation.z = (i - 1) * 0.17;
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.5, 0.78, 32),
      new THREE.MeshBasicMaterial({
        color: 0x8fc8ff,
        transparent: true,
        opacity: 0.35,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(x, 0.04, 2.1);
    group.add(ring);
    glowNodes.push({ mesh: ring, pulse: 0.12, phase: i });
  });

  // 石碑
  const tablet = new THREE.Mesh(
    new THREE.PlaneGeometry(0.92, 1.84),
    new THREE.MeshBasicMaterial({ map: tabletTexture(), side: THREE.DoubleSide })
  );
  tablet.position.set(0, 1.25, 3.9);
  tablet.rotation.x = -0.06;
  group.add(tablet);

  const pl = markOptionalLight(new THREE.PointLight(0x6f9fb8, 5.5, 14, 2));
  pl.position.set(0, 2.8, 0.8);
  group.add(pl);

  // 悬浮碎剑
  for (let i = 0; i < 9; i++) {
    const shard = new THREE.Mesh(
      new THREE.TetrahedronGeometry(0.16 + Math.random() * 0.16),
      new THREE.MeshBasicMaterial({
        color: 0xbfe2ff,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const a = (i / 9) * Math.PI * 2;
    shard.position.set(Math.cos(a) * 3.4, 1.6 + Math.random() * 3.4, 0.4 + Math.sin(a) * 2.0);
    shard.userData.a = a;
    shard.userData.h = shard.position.y;
    group.add(shard);
    glowNodes.push({ mesh: shard, orbit: true, base: shard.position.clone(), a, phase: i * 0.7, r: 3.4 });
  }

  const spot = {
    id: 'court',
    name: '烬 灯',
    sub: '夜叩山门 · 七阵白骨',
    glyph: '灯',
    pos: new THREE.Vector3(15.4, 0, -3.0),
    anchor: new THREE.Vector3(18.3, 6.2, -5.6),
    radius: 3.2,
  };
  spots.push(spot);
  colliders.push({ x: 18.5, z: -6.5, r: 3.2 });
}

function buildExtraGate(id, name, sub, glyph, x, z, yaw, color) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.rotation.y = yaw;
  scene.add(group);
  const stone = P.pillar || null;
  if (stone?.scene) {
    for (const side of [-1, 1]) {
      const p = mountModelLocal(group, stone, 2.9, side * 2.6, 0, 0);
      if (p) p.scale.multiplyScalar(.74);
    }
  }
  if (P.lintel?.scene) {
    const l = mountModelLocal(group, P.lintel, 1.1, 0, 0, 0, { y: 4.5, stand: true });
    if (l) l.scale.multiplyScalar(.86);
  }
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const grd = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  grd.addColorStop(0, '#ffffff');
  grd.addColorStop(.35, '#cfd8d0');
  grd.addColorStop(1, 'rgba(120,140,130,0)');
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  const mat = new THREE.MeshBasicMaterial({
    map: tex, color: new THREE.Color(color), transparent: true, opacity: .24,
    side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(4.3, 4.1), mat);
  plane.position.set(0, 2.5, .15);
  group.add(plane);
  glowNodes.push({ mesh: plane, orbit: true, base: plane.position.clone(), a: 0, phase: x });
  spots.push({
    id, name, sub, glyph,
    pos: new THREE.Vector3(x, 0, z + .8),
    anchor: new THREE.Vector3(x, 4.2, z + .6),
    radius: 2.8,
  });
  colliders.push({ x, z, r: 2.4 });
}

function buildLanterns() {
  const positions = [
    [-6.6, 14.5],
    [6.6, 14.5],
    [-10.6, 4.2],
    [10.6, 4.2],
  ];
  positions.forEach((p) => {
    /* 阴冷版：四支火炬只保留熄灭的暗色灯架，不再点 18 强度的暖光。 */
    mountModel(P.torch, 2.35, p[0], p[1], 0);
  });
}

/* --------------------------- 庭院密度补足 --------------------------- */

const spinGroups = [];

function glowSprite(color, opacity, scaleX, scaleY) {
  const sp = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTexture(),
      color,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity,
    })
  );
  sp.scale.set(scaleX, scaleY, 1);
  return sp;
}

/* 十四盏石灯沿主路排开：灯箱发光 + 一盏 Sprite，少量点光源。 */
function buildStoneLanterns() {
  const stone = new THREE.MeshStandardMaterial({
    map: stoneTexture(2),
    color: 0x8b8b7c,
    roughness: 0.95,
    metalness: 0,
  });
  /* 阴冷版：石灯全部改成未点亮的冷石色，只做雾中石径的轮廓。 */
  const light = new THREE.MeshStandardMaterial({
    color: 0x667a74,
    emissive: 0x0a1412,
    emissiveIntensity: 0.25,
    roughness: 0.9,
    metalness: 0,
  });
  const pos = [];
  for (const z of [20.5, 14.5, 8.5, 2.5, -3.5, -9.5, -15.5]) {
    pos.push([-4.5, z, 0.95 + rnd() * 0.1]);
    pos.push([4.5, z, 0.95 + rnd() * 0.1]);
  }
  const parts = [
    { geo: new THREE.BoxGeometry(0.6, 0.18, 0.6), y: 0.09, mat: stone },
    { geo: new THREE.CylinderGeometry(0.11, 0.16, 0.78, 8), y: 0.55, mat: stone },
    { geo: new THREE.BoxGeometry(0.4, 0.36, 0.4), y: 1.05, mat: light },
    { geo: new THREE.ConeGeometry(0.46, 0.27, 4), y: 1.36, mat: stone, ry: Math.PI / 4 },
    { geo: new THREE.SphereGeometry(0.1, 8, 6), y: 1.55, mat: stone },
  ];
  parts.forEach((part) => {
    const inst = new THREE.InstancedMesh(part.geo, part.mat, pos.length);
    const d = new THREE.Object3D();
    pos.forEach(([x, z, s], i) => {
      d.position.set(x, part.y * s, z);
      d.rotation.set(0, part.ry || 0, 0);
      d.scale.setScalar(s);
      d.updateMatrix();
      inst.setMatrixAt(i, d.matrix);
    });
    inst.instanceMatrix.needsUpdate = true;
    inst.castShadow = true;
    inst.receiveShadow = true;
    scene.add(inst);
  });
  pos.forEach(([x, z]) => {
    colliders.push({ x, z, r: 0.3 });
  });
  window.__stoneLanterns = pos.length;
}

/* 灯串：两点之间一根下垂的绳，串上若干暖灯芯 + 一圈加法光晕。
 * 所有灯串最后合并成 1 组线 + 2 个实例化灯芯 + 1 组光晕点，减少 draw call。 */
const garlandData = { segs: [], bulbs: [], glows: [] };
function addLanternGarland(ax, ay, az, bx, by, bz, sag, count, opts = {}) {
  const seg = 14;
  let prev = null;
  for (let i = 0; i <= seg; i++) {
    const t = i / seg;
    const p = [
      lerp(ax, bx, t),
      lerp(ay, by, t) - Math.sin(t * Math.PI) * sag,
      lerp(az, bz, t),
    ];
    if (prev) garlandData.segs.push(prev[0], prev[1], prev[2], p[0], p[1], p[2]);
    prev = p;
  }
  const size = opts.bulb ?? 0.085;
  const red = opts.emissive === 0xff5a24;
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : i / (count - 1);
    const x = lerp(ax, bx, t);
    const y = lerp(ay, by, t) - Math.sin(t * Math.PI) * sag - 0.07;
    const z = lerp(az, bz, t);
    garlandData.bulbs.push({ x, y, z, size, red });
    garlandData.glows.push(x, y, z, opts.glow ?? 0xffb066, opts.glowSize ?? 0.55);
  }
}
function flushLanternGarlands() {
  if (!garlandData.segs.length) return;
  const lgeo = new THREE.BufferGeometry();
  lgeo.setAttribute('position', new THREE.Float32BufferAttribute(garlandData.segs, 3));
  scene.add(new THREE.LineSegments(
    lgeo,
    new THREE.LineBasicMaterial({ color: 0x1a1410, transparent: true, opacity: 0.82 })
  ));
  const warmMat = new THREE.MeshStandardMaterial({
    color: 0xffd39a, emissive: 0xff8a32, emissiveIntensity: 2.5, roughness: 0.5,
  });
  const redMat = new THREE.MeshStandardMaterial({
    color: 0xffa06a, emissive: 0xff4a1c, emissiveIntensity: 2.5, roughness: 0.5,
  });
  const warm = garlandData.bulbs.filter((b) => !b.red);
  const reds = garlandData.bulbs.filter((b) => b.red);
  const unit = new THREE.SphereGeometry(1, 8, 6);
  const d = new THREE.Object3D();
  [[warm, warmMat], [reds, redMat]].forEach(([list, mat]) => {
    if (!list.length) return;
    const inst = new THREE.InstancedMesh(unit, mat, list.length);
    list.forEach((b, i) => {
      d.position.set(b.x, b.y, b.z);
      d.scale.setScalar(b.size);
      d.updateMatrix();
      inst.setMatrixAt(i, d.matrix);
    });
    inst.instanceMatrix.needsUpdate = true;
    scene.add(inst);
  });
  const pos = [];
  const col = [];
  const c = new THREE.Color();
  for (let i = 0; i < garlandData.glows.length; i += 5) {
    pos.push(garlandData.glows[i], garlandData.glows[i + 1], garlandData.glows[i + 2]);
    c.setHex(garlandData.glows[i + 3]);
    col.push(c.r, c.g, c.b);
  }
  const gGeo = new THREE.BufferGeometry();
  gGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  gGeo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const gp = new THREE.Points(gGeo, new THREE.PointsMaterial({
    map: glowTexture(), vertexColors: true, size: 0.55, transparent: true, opacity: 0.78,
    depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true,
  }));
  scene.add(gp);
  weatherHide.push(gp);
  tierPoints.push({ points: gp, base: 0.78, kind: 'mist' });
}

/* 雾林石灯道：从石坪西缘拐向雾林石门的引路石磴 + 木桩灯串，
 * 再加主路石灯之间的横串灯，让雾里一眼能看见「灯亮到哪里，路就到哪里」。 */
function buildMistLanternPath() {
  /* 阴冷版：不再沿路铺灯串。只留引路石磴 + 两根无灯木桩做雾中指向。 */
  const path = [
    [-5.6, 2.4], [-7.8, 1.4], [-10.0, 0.2], [-12.1, -1.2], [-14.0, -2.5], [-15.6, -3.5],
  ];
  const stepMat = new THREE.MeshStandardMaterial({
    map: stoneTexture(2), color: 0x6d7c74, roughness: 0.94, metalness: 0,
    emissive: 0x071310, emissiveIntensity: 0.25,
  });
  for (let i = 0; i < path.length - 1; i++) {
    const [x0, z0] = path[i];
    const [x1, z1] = path[i + 1];
    const mx = (x0 + x1) / 2;
    const mz = (z0 + z1) / 2;
    const len = Math.hypot(x1 - x0, z1 - z0);
    const rot = Math.atan2(x1 - x0, z1 - z0);
    const slab = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.055, len + 0.18), stepMat);
    slab.position.set(mx, 0.04, mz);
    slab.rotation.y = rot;
    slab.receiveShadow = true;
    scene.add(slab);
  }
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x1c2520, roughness: 0.9, metalness: 0.03 });
  [[-7.7, 0.75, 2.45], [-12.1, -1.75, 2.6]].forEach(([x, z, h]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.095, h, 7), woodMat);
    post.position.set(x, h / 2, z);
    post.castShadow = true;
    scene.add(post);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.07, 0.3), woodMat);
    cap.position.set(x, h + 0.035, z);
    scene.add(cap);
    colliders.push({ x, z, r: 0.18 });
  });
  window.__garlands = 0;
}

/* 烬灯阵：二版只保留门前 1 座将熄的灰烬火盆作冷暗里的一点余温。 */
function buildEmberArray() {
  const cx = 18.5;
  const cz = -6.5;
  const gateDir = Math.atan2(-3.0 - cz, 15.4 - cx);
  const x = cx + Math.cos(gateDir + 1.45) * 4.4;
  const z = cz + Math.sin(gateDir + 1.45) * 4.4;
  const stoneMat = new THREE.MeshStandardMaterial({ map: stoneTexture(2), color: 0x3b4640, roughness: 0.95 });
  const bronzeMat = new THREE.MeshStandardMaterial({ color: 0x3f3a2c, metalness: 0.5, roughness: 0.55, emissive: 0x120c06, emissiveIntensity: 0.35 });
  const emberMat = new THREE.MeshStandardMaterial({ color: 0x8a5a36, emissive: 0x7a2e10, emissiveIntensity: 0.85, roughness: 0.7 });
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.26, 0.92, 6), stoneMat);
  post.position.set(x, 0.46, z);
  post.castShadow = true;
  post.receiveShadow = true;
  scene.add(post);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.18, 0.26, 10), bronzeMat);
  bowl.position.set(x, 1.03, z);
  scene.add(bowl);
  const coal = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 6), emberMat);
  coal.scale.set(1.1, 0.7, 1.1);
  coal.position.set(x, 1.17, z);
  scene.add(coal);
  const sp = glowSprite(0xff8a50, 0.18, 0.9, 0.9);
  sp.position.set(x, 1.22, z);
  scene.add(sp);
  const pl = markOptionalLight(new THREE.PointLight(0xff8a50, 2.2, 6.5, 2));
  pl.position.set(x, 1.3, z);
  scene.add(pl);
  colliders.push({ x, z, r: 0.32, low: true });
  window.__embers = 1;
}

/* 散落烛火：二版全部撤掉（原先 34 支烛火是夜市感来源之一）。 */
function buildCandles() {
  window.__candles = 0;
}

/* 幡旗：布面逐帧轻摆，给中景一条条竖线。 */
function buildBanners() {
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x3d2b1f, roughness: 0.86 });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xc9a25d,
    metalness: 0.35,
    roughness: 0.46,
    emissive: 0x4a3412,
    emissiveIntensity: 0.35,
  });
  const baseMat = new THREE.MeshStandardMaterial({ map: stoneTexture(2), color: 0x77776b, roughness: 0.95 });
  const clothGeos = [];
  const defs = [
    [-8.2, 19.5, '后山', '山'],
    [8.2, 19.5, '灵墟', '墟'],
    [-10.2, -13.2, '雾林', '雾'],
    [10.2, -13.2, '烬灯', '灯'],
    [-20.5, 6.5, '心渊', '渊'],
    [20.5, 4.5, '试剑', '剑'],
  ];
  defs.forEach(([x, z, title, glyph], idx) => {
    const yaw = Math.atan2(-x, -z);
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = yaw;
    scene.add(g);

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.42, 0.22, 10), baseMat);
    base.position.y = 0.11;
    base.castShadow = true;
    base.receiveShadow = true;
    g.add(base);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 4.6, 8), poleMat);
    pole.position.y = 2.3;
    pole.castShadow = true;
    g.add(pole);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.055, 0.055), poleMat);
    arm.position.set(0.48, 4.34, 0);
    arm.castShadow = true;
    g.add(arm);

    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), goldMat);
    finial.position.y = 4.63;
    g.add(finial);

    const clothGeo = new THREE.PlaneGeometry(0.9, 2.7, 6, 18);
    const clothMat = new THREE.MeshStandardMaterial({
      map: bannerTexture(title, glyph),
      side: THREE.DoubleSide,
      roughness: 0.9,
      metalness: 0,
    });
    const cloth = new THREE.Mesh(clothGeo, clothMat);
    cloth.position.set(0.54, 2.9, 0.03);
    cloth.castShadow = true;
    g.add(cloth);
    clothGeos.push({
      mesh: cloth,
      base: Float32Array.from(clothGeo.attributes.position.array),
      phase: idx * 1.3,
    });

    colliders.push({ x, z, r: 0.35 });
  });
  bannerCloths.push(...clothGeos);
}

/* 竹丛：一根根竹竿 + 顶部叶片，六丛把石坪边缘撑起来。 */
function buildBambooGroves() {
  const stalkGeo = new THREE.CylinderGeometry(0.045, 0.075, 1, 6);
  const stalkMat = new THREE.MeshStandardMaterial({
    map: bambooTexture(),
    color: 0xdde7c9,
    roughness: 0.95,
    metalness: 0,
  });
  const leafGeo = new THREE.PlaneGeometry(0.16, 0.55);
  const leafMat = new THREE.MeshStandardMaterial({
    map: leafTexture(),
    transparent: true,
    alphaTest: 0.32,
    side: THREE.DoubleSide,
    roughness: 1,
    metalness: 0,
    color: 0xffffff,
  });
  const clusters = [
    [-16.0, 8.5, 18, 1.7],
    [-15.0, 17.5, 16, 1.5],
    [15.5, 9.0, 18, 1.7],
    [16.6, 17.0, 15, 1.5],
    [-14.0, -11.0, 14, 1.4],
    [14.0, -12.0, 14, 1.4],
  ];
  clusters.forEach(([cx, cz, count, radius], ci) => {
    const group = new THREE.Group();
    group.position.set(cx, 0, cz);
    scene.add(group);
    const stalks = new THREE.InstancedMesh(stalkGeo, stalkMat, count);
    const leaves = new THREE.InstancedMesh(leafGeo, leafMat, count * 12);
    const d = new THREE.Object3D();
    const col = new THREE.Color();
    const tops = [];
    for (let i = 0; i < count; i++) {
      const a = rnd() * Math.PI * 2;
      const r = Math.pow(rnd(), 0.7) * radius;
      const px = Math.cos(a) * r;
      const pz = Math.sin(a) * r;
      const h = 4.6 + rnd() * 3.2;
      const tilt = (rnd() - 0.5) * 0.09;
      d.position.set(px, h / 2, pz);
      d.rotation.set((rnd() - 0.5) * 0.06, rnd() * Math.PI, tilt);
      d.scale.set(0.8 + rnd() * 0.5, h, 0.8 + rnd() * 0.5);
      d.updateMatrix();
      stalks.setMatrixAt(i, d.matrix);
      tops.push({ x: px, z: pz, h, tilt });
    }
    let li = 0;
    for (let i = 0; i < count; i++) {
      const t = tops[i];
      for (let k = 0; k < 12; k++) {
        const a = rnd() * Math.PI * 2;
        const rr = 0.12 + rnd() * 0.65;
        d.position.set(t.x + Math.cos(a) * rr + t.tilt * t.h * 0.5, t.h * (0.42 + rnd() * 0.58), t.z + Math.sin(a) * rr);
        d.rotation.set((rnd() - 0.5) * 1.7, rnd() * Math.PI * 2, (rnd() - 0.5) * 1.2);
        d.scale.set(0.75 + rnd() * 0.8, 0.75 + rnd() * 0.8, 0.75 + rnd() * 0.8);
        d.updateMatrix();
        leaves.setMatrixAt(li, d.matrix);
        col.setHSL(0.24 + rnd() * 0.05, 0.24 + rnd() * 0.2, 0.28 + rnd() * 0.18);
        leaves.setColorAt(li, col);
        li++;
      }
    }
    stalks.instanceMatrix.needsUpdate = true;
    leaves.instanceMatrix.needsUpdate = true;
    if (leaves.instanceColor) leaves.instanceColor.needsUpdate = true;
    stalks.castShadow = true;
    leaves.castShadow = false;
    group.add(stalks, leaves);
    bambooGroups.push({ group, phase: ci * 1.7 });
    colliders.push({ x: cx, z: cz, r: Math.max(1.3, radius * 0.85), low: true });
  });
}

/* ------------------------------ 水面与倒影 ------------------------------ */
/* 所有水面共用同一张平面倒影 RT：镜像相机只渲染一次，
 * 通过斜截投影裁掉水下几何，水池/深潭/塔基映池都能看到塔、灯与天光。 */

function makeWaterMaterial(opts = {}) {
  if (!waterShaderUniforms) {
    const dummy = new THREE.DataTexture(new Uint8Array([4, 10, 12, 255]), 1, 1);
    dummy.needsUpdate = true;
    waterShaderUniforms = {
      tWater: { value: waterTexture() },
      tReflect: { value: dummy },
      uTexMatrix: { value: waterReflection.matrix },
      uTime: { value: 0 },
      uReflect: { value: 0 },
    };
  }
  const mat = new THREE.ShaderMaterial({
    transparent: false,
    depthWrite: true,
    side: THREE.DoubleSide,
    uniforms: {
      tWater: waterShaderUniforms.tWater,
      tReflect: waterShaderUniforms.tReflect,
      uTexMatrix: waterShaderUniforms.uTexMatrix,
      uTime: waterShaderUniforms.uTime,
      uReflect: waterShaderUniforms.uReflect,
      uTint: { value: new THREE.Color(opts.tint ?? 0x2b625c) },
      uDeep: { value: new THREE.Color(opts.deep ?? 0x041014) },
      uOpacity: { value: opts.opacity ?? 1 },
    },
    vertexShader: [
      'uniform mat4 uTexMatrix;',
      'varying vec2 vUv;',
      'varying vec4 vRefl;',
      'varying vec3 vWorld;',
      'void main(){',
      '  vUv = uv;',
      '  vec4 wp = modelMatrix * vec4(position, 1.0);',
      '  vWorld = wp.xyz;',
      '  vRefl = uTexMatrix * wp;',
      '  gl_Position = projectionMatrix * viewMatrix * wp;',
      '}',
    ].join('\n'),
    fragmentShader: [
      'uniform sampler2D tWater;',
      'uniform sampler2D tReflect;',
      'uniform vec3 uTint;',
      'uniform vec3 uDeep;',
      'uniform float uTime;',
      'uniform float uReflect;',
      'uniform float uOpacity;',
      'varying vec2 vUv;',
      'varying vec4 vRefl;',
      'varying vec3 vWorld;',
      'float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }',
      'float noise(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.0-2.0*f);',
      '  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x), u.y); }',
      'void main(){',
      '  vec2 p = vUv * 2.0 - 1.0;',
      '  float n1 = noise(vec2(vUv.x * 14.0, vUv.y * 10.0) + vec2(uTime * 0.12, uTime * 0.07));',
      '  float n2 = noise(vec2(vUv.x * 33.0, vUv.y * 25.0) - vec2(uTime * 0.17, uTime * 0.05));',
      '  vec2 dist = vec2(n1 - 0.5, n2 - 0.5) * 0.018;',
      '  vec3 tex = texture2D(tWater, vUv * vec2(1.7, 1.3) + vec2(uTime * 0.007, uTime * 0.004)).rgb;',
      '  vec3 base = mix(uDeep, uTint, 0.32 + n1 * 0.34);',
      '  base *= 0.32 + tex.g * 0.52;',
      '  vec2 rUv = vRefl.xy / max(0.0001, vRefl.w);',
      '  rUv += dist;',
      '  float rAmt = clamp(uReflect, 0.0, 1.0);',
      '  vec3 refl = rAmt > 0.001 ? texture2D(tReflect, clamp(rUv, vec2(0.002), vec2(0.998))).rgb * 0.46 : vec3(0.0);',
      '  vec3 V = normalize(cameraPosition - vWorld);',
      '  float fres = pow(1.0 - clamp(V.y, 0.0, 1.0), 2.0);',
      '  vec3 col = mix(base, refl, rAmt * (0.30 + 0.22 * fres));',
      '  float glint = pow(max(0.0, noise(vUv * 38.0 + uTime * 0.28) - 0.72) * 3.0, 2.0);',
      '  col += vec3(0.55, 0.65, 0.68) * glint * 0.12;',
      '  gl_FragColor = vec4(col, uOpacity);',
      '}',
    ].join('\n'),
  });
  waterMats.push(mat);
  return mat;
}

/* 水平面镜像相机 + 斜截近平面（同 Three Reflector 的做法），全场景只渲一次。 */
function updatePlanarReflection(force = false) {
  const q = tierConf(perf.tier);
  if (waterShaderUniforms) waterShaderUniforms.uReflect.value = q.reflect;
  if (!(q.reflect > 0)) {
    waterReflection.enabled = false;
    return;
  }
  const wantSize = perf.tier === 0 ? 640 : 448;
  if (!waterReflection.rt) {
    waterReflection.rt = new THREE.WebGLRenderTarget(wantSize, wantSize, {
      type: THREE.HalfFloatType,
      depthBuffer: true,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
    });
    waterReflection.rt.texture.generateMipmaps = false;
    waterReflection.size = wantSize;
    waterReflection.cam = new THREE.PerspectiveCamera();
    if (waterShaderUniforms) waterShaderUniforms.tReflect.value = waterReflection.rt.texture;
  } else if (waterReflection.size !== wantSize) {
    waterReflection.rt.setSize(wantSize, wantSize);
    waterReflection.size = wantSize;
  }
  const now = performance.now();
  if (!force && now - waterReflection.lastAt < (perf.tier === 0 ? 33 : 66)) return;
  waterReflection.lastAt = now;

  const normal = _reflNormal.set(0, 1, 0);
  const rp = _reflPos.set(0, REFLECT_Y, 0);
  const camPos = _reflCamPos.setFromMatrixPosition(camera.matrixWorld);
  const view = _reflView.copy(rp).sub(camPos).reflect(normal).negate().add(rp);
  const rot = _reflRot.extractRotation(camera.matrixWorld);
  const look = _reflLook.set(0, 0, -1).applyMatrix4(rot).add(camPos);
  const target = _reflTarget.copy(rp).sub(look).reflect(normal).negate().add(rp);
  const vc = waterReflection.cam;
  vc.position.copy(view);
  vc.up.set(0, 1, 0).applyMatrix4(rot).reflect(normal);
  vc.lookAt(target);
  vc.near = camera.near;
  vc.far = camera.far;
  vc.updateMatrixWorld();
  vc.projectionMatrix.copy(camera.projectionMatrix);

  waterReflection.matrix.set(
    0.5, 0.0, 0.0, 0.5,
    0.0, 0.5, 0.0, 0.5,
    0.0, 0.0, 0.5, 0.5,
    0.0, 0.0, 0.0, 1.0
  );
  waterReflection.matrix.multiply(vc.projectionMatrix);
  waterReflection.matrix.multiply(vc.matrixWorldInverse);

  const plane = _reflPlane.setFromNormalAndCoplanarPoint(normal, rp);
  plane.applyMatrix4(vc.matrixWorldInverse);
  const clip = _reflClip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
  const pm = vc.projectionMatrix;
  const qv = _reflQ.set(
    (Math.sign(clip.x) + pm.elements[8]) / pm.elements[0],
    (Math.sign(clip.y) + pm.elements[9]) / pm.elements[5],
    -1.0,
    (1.0 + pm.elements[10]) / pm.elements[14]
  );
  clip.multiplyScalar(2.0 / clip.dot(qv));
  pm.elements[2] = clip.x;
  pm.elements[6] = clip.y;
  pm.elements[10] = clip.z + 1.0 - 0.003;
  pm.elements[14] = clip.w;

  const vis = waterMeshes.map((m) => m.visible);
  waterMeshes.forEach((m) => { m.visible = false; });
  const prevRT = renderer.getRenderTarget();
  const prevShadow = renderer.shadowMap.autoUpdate;
  renderer.shadowMap.autoUpdate = false;
  renderer.setRenderTarget(waterReflection.rt);
  renderer.state.buffers.depth.setMask(true);
  if (renderer.autoClear === false) renderer.clear();
  renderer.render(scene, vc);
  renderer.setRenderTarget(prevRT);
  renderer.shadowMap.autoUpdate = prevShadow;
  waterMeshes.forEach((m, i) => { m.visible = vis[i]; });
  waterReflection.enabled = true;
  waterReflection.frame++;
}
const _reflNormal = new THREE.Vector3();
const _reflPos = new THREE.Vector3();
const _reflCamPos = new THREE.Vector3();
const _reflView = new THREE.Vector3();
const _reflRot = new THREE.Matrix4();
const _reflLook = new THREE.Vector3();
const _reflTarget = new THREE.Vector3();
const _reflPlane = new THREE.Plane();
const _reflClip = new THREE.Vector4();
const _reflQ = new THREE.Vector4();

/* 档位切换：只改实例 count、雾/光柱透明度、倒影开关与细节可见性。 */
function applyTierExtras() {
  const q = tierConf(perf.tier);
  for (const r of tierScaled) {
    const k = q[r.kind] ?? 1;
    r.mesh.count = Math.max(r.min ?? 0, Math.floor(r.base * k));
  }
  for (const m of tierMistMats) m.mat.opacity = m.base * q.mist;
  for (const s of tierShaftMats) s.mat.uniforms.uOpacity.value = s.base * q.shafts;
  for (const p of tierPoints) p.points.material.opacity = p.base * (q[p.kind] ?? 1);
  for (const d of tierDetail) d.obj.visible = q.detail >= d.min;
  for (const l of optionalLights) l.light.visible = q.detail >= l.min;
  if (waterShaderUniforms) waterShaderUniforms.uReflect.value = q.reflect;
  if (!(q.reflect > 0)) waterReflection.enabled = false;
}

/* 场景统一出口：先更新倒影再走 composer（调色/泛光在最后）。
 * 中/低档把阴影图当静态缓存，只在切档/换天候时重烘一次，
 * 省掉每帧上千个投影体的重绘；人物脚下仍有接触影跟随。 */
let shadowDirty = true;
function renderFrame(forceReflect = false) {
  const staticShadow = perf.tier >= 1;
  renderer.shadowMap.autoUpdate = !staticShadow;
  if (staticShadow && shadowDirty) renderer.shadowMap.needsUpdate = true;
  updatePlanarReflection(forceReflect);
  composer.render();
  if (staticShadow) shadowDirty = false;
}

/* 两泓浅水 + 荷叶、锦鲤、石沿；水面接入平面倒影。 */
function buildPonds() {
  const waterMat = makeWaterMaterial({ tint: 0x183a3c, deep: 0x02080a, opacity: 1 });
  const rimMat = new THREE.MeshStandardMaterial({ map: stoneTexture(3), color: 0x5c635c, roughness: 0.95 });
  const depthMat = new THREE.MeshBasicMaterial({
    color: 0x041214,
    transparent: true,
    opacity: 0.46,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const padMat = new THREE.MeshStandardMaterial({ color: 0x35623a, roughness: 0.9, side: THREE.DoubleSide });
  const lotusMat = new THREE.MeshStandardMaterial({ color: 0xaeb8b8, roughness: 0.85, emissive: 0x222c2a, emissiveIntensity: 0.2 });
  const centerMat = new THREE.MeshStandardMaterial({ color: 0x9aa29a, roughness: 0.8, emissive: 0x20261f, emissiveIntensity: 0.25 });
  const mistMat = new THREE.MeshBasicMaterial({
    map: mistTexture(),
    transparent: true,
    depthWrite: false,
    opacity: 0.055,
    side: THREE.DoubleSide,
  });
  tierMistMats.push({ mat: mistMat, base: 0.055 });
  [[-11.7, 14.2], [11.7, 14.2]].forEach(([cx, cz], pi) => {
    const g = new THREE.Group();
    g.position.set(cx, 0, cz);
    scene.add(g);
    const rx = 3.45;
    const rz = 4.4;

    const water = new THREE.Mesh(new THREE.CircleGeometry(1, 64), waterMat);
    water.rotation.x = -Math.PI / 2;
    water.scale.set(rx, rz, 1);
    water.position.y = REFLECT_Y;
    water.renderOrder = 1;
    g.add(water);
    waterMeshes.push(water);

    /* 水沿一圈压暗，中心留亮，平面才有“往下沉”的错觉。 */
    const depth = new THREE.Mesh(new THREE.RingGeometry(0.66, 0.96, 64), depthMat);
    depth.rotation.x = -Math.PI / 2;
    depth.scale.set(rx, rz, 1);
    depth.position.y = 0.064;
    g.add(depth);

    const rim = new THREE.Mesh(new THREE.RingGeometry(0.93, 1.14, 64), rimMat);
    rim.rotation.x = -Math.PI / 2;
    rim.scale.set(rx, rz, 1);
    rim.position.y = 0.07;
    rim.receiveShadow = true;
    g.add(rim);

    const lip = new THREE.Mesh(new THREE.TorusGeometry(1.03, 0.035, 8, 64), rimMat);
    lip.rotation.x = -Math.PI / 2;
    lip.scale.set(rx, rz, 1.2);
    lip.position.y = 0.11;
    lip.receiveShadow = true;
    g.add(lip);

    const pads = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 14), padMat, 15);
    const d = new THREE.Object3D();
    for (let i = 0; i < 15; i++) {
      const a = rnd() * Math.PI * 2;
      const r = Math.pow(rnd(), 0.55) * 0.78;
      d.position.set(Math.cos(a) * rx * r, 0.085, Math.sin(a) * rz * r);
      d.rotation.set(-Math.PI / 2, 0, rnd() * Math.PI * 2);
      d.scale.setScalar(0.22 + rnd() * 0.3);
      d.updateMatrix();
      pads.setMatrixAt(i, d.matrix);
    }
    pads.instanceMatrix.needsUpdate = true;
    g.add(pads);

    for (let i = 0; i < 5; i++) {
      const a = rnd() * Math.PI * 2;
      const r = Math.pow(rnd(), 0.5) * 0.62;
      const fx = Math.cos(a) * rx * r;
      const fz = Math.sin(a) * rz * r;
      const flower = new THREE.Mesh(new THREE.IcosahedronGeometry(0.15 + rnd() * 0.05, 0), lotusMat);
      flower.scale.set(1, 0.55, 1);
      flower.position.set(fx, 0.14, fz);
      g.add(flower);
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 5), centerMat);
      core.position.set(fx, 0.21, fz);
      g.add(core);
    }

    for (let i = 0; i < 3; i++) {
      const koi = new THREE.Group();
      const bodyMat = new THREE.MeshStandardMaterial({
        color: i === 1 ? 0xaeb8ae : 0x6f5a48,
        roughness: 0.55,
        metalness: 0,
        emissive: 0x3a1206,
        emissiveIntensity: 0.35,
      });
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 6), bodyMat);
      body.scale.set(1.7, 0.5, 0.75);
      koi.add(body);
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.22, 5), bodyMat);
      tail.rotation.z = Math.PI / 2;
      tail.position.x = -0.26;
      tail.scale.set(0.5, 1, 1);
      koi.add(tail);
      koi.position.y = 0.11;
      g.add(koi);
      koiFish.push({
        group: koi,
        cx,
        cz,
        rx: rx * 0.62,
        rz: rz * 0.62,
        phase: (i / 3) * Math.PI * 2 + pi,
        speed: 0.16 + rnd() * 0.1,
      });
    }

    for (let i = 0; i < 2; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 7.5), mistMat);
      m.rotation.x = -Math.PI / 2;
      m.position.set(0, 0.28 + i * 0.22, 0);
      g.add(m);
    }

    colliders.push({ x: cx, z: cz, r: Math.max(rx, rz) + 0.15 });
  });
}

/* 心渊塔基映池（深潭）：塔阶两侧两泓深水，倒映塔身与暖灯。
 * 低档自动关掉倒影采样，只留暗青水面与暖光边。 */
function buildTowerPools() {
  const waterMat = makeWaterMaterial({ tint: 0x142e34, deep: 0x010507, opacity: 1 });
  const rimMat = new THREE.MeshStandardMaterial({ map: stoneTexture(2), color: 0x58635f, roughness: 0.94 });
  const lampMat = new THREE.MeshStandardMaterial({
    color: 0x7f908c,
    emissive: 0x5a4a32,
    emissiveIntensity: 0.35,
    roughness: 0.75,
  });
  const stoneMat = new THREE.MeshStandardMaterial({ map: stoneTexture(2), color: 0x72776c, roughness: 0.96 });
  [[-12.4, -19.8], [12.4, -19.8]].forEach(([cx, cz], pi) => {
    const g = new THREE.Group();
    g.position.set(cx, 0, cz);
    scene.add(g);
    const rx = 3.25;
    const rz = 4.55;
    const water = new THREE.Mesh(new THREE.CircleGeometry(1, 56), waterMat);
    water.rotation.x = -Math.PI / 2;
    water.scale.set(rx, rz, 1);
    water.position.y = REFLECT_Y;
    water.renderOrder = 1;
    g.add(water);
    waterMeshes.push(water);

    const rim = new THREE.Mesh(new THREE.RingGeometry(0.92, 1.12, 56), rimMat);
    rim.rotation.x = -Math.PI / 2;
    rim.scale.set(rx, rz, 1);
    rim.position.y = 0.068;
    rim.receiveShadow = true;
    g.add(rim);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.04, 8, 56), rimMat);
    lip.rotation.x = -Math.PI / 2;
    lip.scale.set(rx, rz, 1.15);
    lip.position.y = 0.105;
    g.add(lip);

    /* 池沿四盏小石灯：暖光点在水面，倒影里也有一串灯。 */
    const corners = [
      [-rx * 0.86, -rz * 0.42], [rx * 0.86, -rz * 0.42],
      [-rx * 0.86, rz * 0.46], [rx * 0.86, rz * 0.46],
    ];
    corners.forEach(([lx, lz], ci) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 0.72, 7), stoneMat);
      post.position.set(lx, 0.36, lz);
      post.castShadow = true;
      g.add(post);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.28), stoneMat);
      cap.position.set(lx, 0.75, lz);
      g.add(cap);
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.18), lampMat);
      lamp.position.set(lx, 0.89, lz);
      g.add(lamp);
      const sp = glowSprite(0x9fb8b8, 0.15, 0.7, 0.7);
      sp.position.set(lx, 0.9, lz);
      g.add(sp);
      tierDetail.push({ obj: sp, min: 0.65 });
      if (ci === 0 && pi === 0) {
        const pl = markOptionalLight(new THREE.PointLight(0x8fb4b8, 1.4, 7, 2));
        pl.position.set(lx, 1.2, lz);
        scene.add(pl);
      }
    });

    /* 水面浮灯：几点暖金，给深潭一个近景焦点。 */
    for (let i = 0; i < 4; i++) {
      const a = rnd() * Math.PI * 2;
      const r = 0.18 + rnd() * 0.48;
      const fx = Math.cos(a) * rx * r;
      const fz = Math.sin(a) * rz * r;
      const float = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), lampMat);
      float.position.set(fx, 0.09, fz);
      g.add(float);
      const sp = glowSprite(0x9fb8b8, 0.12, 0.4, 0.4);
      sp.position.set(fx, 0.16, fz);
      g.add(sp);
    }
    /* 池边两丛水草 */
    for (let i = 0; i < 2; i++) {
      const a = Math.PI * (0.15 + i * 0.7);
      const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.55, 5), new THREE.MeshStandardMaterial({ color: 0x2c4a30, roughness: 1 }));
      tuft.position.set(Math.cos(a) * rx * 0.9, 0.26, Math.sin(a) * rz * 0.9);
      g.add(tuft);
    }
    colliders.push({ x: cx, z: cz, r: Math.max(rx, rz) + 0.2, low: true });
  });
}

/* 低矮花坛与灌木，填石坪两侧的空地。 */
function buildPlanters() {
  const borderMat = new THREE.MeshStandardMaterial({ map: stoneTexture(2), color: 0x7f8072, roughness: 0.95 });
  const soilMat = new THREE.MeshStandardMaterial({ color: 0x3d3324, roughness: 1 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x405f36, roughness: 0.95, flatShading: true });
  const leafMat2 = new THREE.MeshStandardMaterial({ color: 0x557a45, roughness: 0.95, flatShading: true });
  const flowerMat = new THREE.MeshStandardMaterial({ color: 0xe8b4c4, roughness: 0.8, emissive: 0x3a1420, emissiveIntensity: 0.2 });
  const spots2 = [
    [-7.8, 12.4],
    [7.8, 12.4],
    [-17.0, 1.5],
    [17.0, 1.0],
  ];
  spots2.forEach(([x, z], idx) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = idx < 2 ? 0 : 0.5;
    scene.add(g);
    const border = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.28, 1.7), borderMat);
    border.position.y = 0.14;
    border.castShadow = true;
    border.receiveShadow = true;
    g.add(border);
    const soil = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.06, 1.4), soilMat);
    soil.position.y = 0.29;
    g.add(soil);
    for (let i = 0; i < 5; i++) {
      const sx = (rnd() - 0.5) * 2.1;
      const sz = (rnd() - 0.5) * 1.0;
      const s = 0.22 + rnd() * 0.22;
      const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 0), rnd() > 0.45 ? leafMat : leafMat2);
      bush.position.set(sx, 0.32 + s * 0.6, sz);
      bush.scale.set(1, 0.8 + rnd() * 0.4, 1);
      bush.castShadow = true;
      g.add(bush);
      if (i % 2 === 0) {
        const fl = new THREE.Mesh(new THREE.IcosahedronGeometry(s * 0.34, 0), flowerMat);
        fl.position.set(sx + (rnd() - 0.5) * 0.2, 0.32 + s * 1.1, sz + (rnd() - 0.5) * 0.2);
        g.add(fl);
      }
    }
    if (idx < 2) colliders.push({ x, z, r: 1.75, low: true });
  });
}

/* 香炉：两只，青烟慢慢升起。 */
function buildCensers() {
  const bronze = new THREE.MeshStandardMaterial({
    color: 0x6b5637,
    metalness: 0.55,
    roughness: 0.48,
    emissive: 0x1a0f04,
    emissiveIntensity: 0.3,
  });
  const dark = new THREE.MeshStandardMaterial({ color: 0x352a1d, roughness: 0.9 });
  const emberMat = new THREE.MeshBasicMaterial({ color: 0xb8865a });
  const smokeMat = new THREE.MeshBasicMaterial({
    map: mistTexture(),
    transparent: true,
    depthWrite: false,
    opacity: 0.22,
    side: THREE.DoubleSide,
  });
  [[-3.6, 2.0], [3.6, 2.0]].forEach(([x, z], ci) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    scene.add(g);
    addBlobShadow(x, z, 2.4, 0.28, 0.03);
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.28, 0.42, 16), bronze);
    bowl.position.y = 0.66;
    bowl.castShadow = true;
    g.add(bowl);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.045, 8, 20), bronze);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.87;
    g.add(rim);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.55, 6), bronze);
      leg.position.set(Math.cos(a) * 0.2, 0.29, Math.sin(a) * 0.2);
      leg.rotation.z = Math.cos(a) * 0.16;
      leg.rotation.x = Math.sin(a) * 0.16;
      g.add(leg);
    }
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.1, 12), dark);
    foot.position.y = 0.05;
    g.add(foot);
    for (let i = 0; i < 3; i++) {
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.55, 5), dark);
      stick.position.set((rnd() - 0.5) * 0.2, 1.15, (rnd() - 0.5) * 0.2);
      g.add(stick);
      const ember = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 4), emberMat);
      ember.position.set(stick.position.x, 1.43, stick.position.z);
      g.add(ember);
    }
    const glow = glowSprite(0x9fb8b8, 0.12, 0.55, 0.55);
    glow.position.set(0, 1.35, 0);
    g.add(glow);
    for (let i = 0; i < 4; i++) {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: mistTexture(),
          transparent: true,
          depthWrite: false,
          opacity: 0.16,
          color: 0xd9ddd2,
        })
      );
      sp.scale.set(0.8 + i * 0.25, 0.8 + i * 0.25, 1);
      sp.position.set((rnd() - 0.5) * 0.2, 1.45 + i * 0.35, (rnd() - 0.5) * 0.2);
      g.add(sp);
      smokePuffs.push({ sprite: sp, baseY: sp.position.y, phase: ci * 1.4 + i * 0.9, x: sp.position.x, z: sp.position.z });
    }
    const pl = markOptionalLight(new THREE.PointLight(0x8fb0b0, 0.9, 5, 2));
    pl.position.set(0, 1.3, 0);
    g.add(pl);
    colliders.push({ x, z, r: 0.55 });
  });
}

/* 剑冢：一抔土、八柄旧剑，带一点蓝色剑光。 */
function buildSwordMound() {
  const cx = -12.0;
  const cz = -9.8;
  const earth = new THREE.Mesh(
    new THREE.SphereGeometry(1.9, 20, 10),
    new THREE.MeshStandardMaterial({ color: 0x3d4030, roughness: 1 })
  );
  earth.scale.set(1, 0.24, 1);
  earth.position.set(cx, 0.02, cz);
  earth.receiveShadow = true;
  scene.add(earth);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + rnd() * 0.35;
    const r = 0.35 + rnd() * 1.0;
    const x = cx + Math.cos(a) * r;
    const z = cz + Math.sin(a) * r;
    const pivot = new THREE.Group();
    pivot.position.set(x, 0.1, z);
    pivot.rotation.z = (rnd() - 0.5) * 0.24;
    pivot.rotation.x = (rnd() - 0.5) * 0.18;
    scene.add(pivot);
    mountModel(P.sword, 1.45 + rnd() * 0.6, 0, 0, rnd() * 360, { parent: pivot, sink: 0 });
  }
  mountModel(P.grave, 2.0, cx, cz, 22, { parent: scene });
  mountModel(P.moss, 0.28, cx - 1.2, cz + 0.9, 40);
  mountModel(P.moss, 0.24, cx + 1.4, cz - 0.7, 130);
  const shards = new THREE.Group();
  shards.position.set(cx, 0, cz);
  scene.add(shards);
  for (let i = 0; i < 7; i++) {
    const sh = new THREE.Mesh(
      new THREE.TetrahedronGeometry(0.09 + rnd() * 0.08),
      new THREE.MeshBasicMaterial({
        color: 0xbfe6ff,
        transparent: true,
        opacity: 0.7,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const a = (i / 7) * Math.PI * 2;
    sh.position.set(Math.cos(a) * (1.2 + rnd() * 0.6), 1.4 + rnd() * 1.2, Math.sin(a) * (1.2 + rnd() * 0.6));
    shards.add(sh);
  }
  spinGroups.push({ group: shards, speed: 0.16 });
  const pl = markOptionalLight(new THREE.PointLight(0x8fc8ff, 8, 7, 2));
  pl.position.set(cx, 1.8, cz);
  scene.add(pl);
  colliders.push({ x: cx, z: cz, r: 2.1 });
}

/* 碑林：几块旧碑挤在一起，和剑冢形成左右对景。 */
function buildSteleGrove() {
  const cx = 12.4;
  const cz = -10.8;
  const defs = [
    [-1.0, -0.4, 1.5, 18],
    [0.6, -0.9, 1.9, -26],
    [1.2, 0.6, 1.35, 42],
    [-0.5, 0.9, 2.15, 4],
    [0.1, 0.1, 2.5, -8],
  ];
  defs.forEach(([dx, dz, h, yaw]) => {
    mountModel(P.grave, h, cx + dx, cz + dz, yaw);
  });
  mountModel(P.moss, 0.3, cx - 1.2, cz + 0.5, 20);
  mountModel(P.moss, 0.26, cx + 1.0, cz - 0.2, 90);
  mountModel(P.boulders, 0.6, cx + 1.5, cz - 1.2, 20);
  colliders.push({ x: cx, z: cz, r: 2.2 });
}

/* 两座门：入口一座、塔前一座，把主路收出层次。 */
function buildArches() {
  /* 匾额：漆面 + 刻字 bump。牌面正对 +z，正好背主光，
   * 靠 bump 吃正面那点冷天光和金边的斜掠，才有厚度。 */
  const plaqueMat1 = new THREE.MeshStandardMaterial({
    map: plaqueTexture('后山秘境'),
    bumpMap: plaqueBump('后山秘境'),
    bumpScale: 0.075,
    roughness: 0.5,
    metalness: 0.18,
    emissive: 0x162024,
    emissiveIntensity: 0.32,
    side: THREE.DoubleSide,
  });
  const plaqueMat2 = new THREE.MeshStandardMaterial({
    map: plaqueTexture('心渊'),
    bumpMap: plaqueBump('心渊'),
    bumpScale: 0.075,
    roughness: 0.5,
    metalness: 0.18,
    emissive: 0x162024,
    emissiveIntensity: 0.32,
    side: THREE.DoubleSide,
  });
  const stringMat = new THREE.MeshStandardMaterial({
    color: 0x8fa4a4,
    emissive: 0x3a4c4c,
    emissiveIntensity: 0.4,
    roughness: 0.7,
  });
  const beamMat = new THREE.MeshStandardMaterial({
    map: paintedBeamTexture(),
    color: 0x9fb0aa,
    roughness: 0.78,
    metalness: 0.04,
    emissive: 0x14282c,
    emissiveIntensity: 0.5,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x7c8a82,
    roughness: 0.55,
    metalness: 0.4,
    emissive: 0x151f1c,
    emissiveIntensity: 0.3,
  });
  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x1c2420,
    roughness: 0.88,
    metalness: 0.05,
  });
  const bracketMat = new THREE.MeshStandardMaterial({
    map: stoneTexture(1),
    color: 0x6a766c,
    roughness: 0.92,
    metalness: 0,
    /* 梁底和斗拱朝下，冷暗环境里只留一点冷灰托底，不发光。 */
    emissive: 0x18221f,
    emissiveIntensity: 0.55,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    map: roofTileTexture(),
    color: 0xa4b0aa,
    roughness: 0.94,
    metalness: 0,
    /* 檐底逆光靠冷灰托底，改成阴湿的深灰绿。 */
    emissive: 0x141e1c,
    emissiveIntensity: 0.6,
  });
  const plinthMat = new THREE.MeshStandardMaterial({
    map: stoneTexture(2),
    color: 0x71807a,
    roughness: 0.97,
    metalness: 0,
  });
  const bandMat = new THREE.MeshStandardMaterial({
    map: stoneTexture(1),
    color: 0x708079,
    roughness: 0.94,
    metalness: 0,
    emissive: 0x0f0e0a,
    emissiveIntensity: 0.32,
  });

  /* 柱身石箍：三道细圆柱套环，只做砌筑分节。
   * 不另加柱头/柱脚——模型本身已经有收分，再加会变成一圈圈蘑菇。 */
  function pillarCourses(x, z, h, width) {
    const r = width * 0.5;
    /* 柱子是上细下粗的，石箍半径要跟着收，否则高处会像套了个桶箍。 */
    [[0.26, 0.97], [0.52, 0.9], [0.78, 0.84]].forEach(([t, k]) => {
      const rr = r * k;
      const c = new THREE.Mesh(new THREE.CylinderGeometry(rr, rr, 0.06, 22), bandMat);
      c.position.set(x, h * t, z);
      c.castShadow = true;
      c.receiveShadow = true;
      scene.add(c);
    });
  }

  function mountGatePillar(x, z, h, slim) {
    const obj = mountModel(P.pillar, h, x, z, 0, { slim, lift: 0x2a2820, liftI: 0.55 });
    if (!obj) return;
    const bb = new THREE.Box3().setFromObject(obj);
    const width = Math.max(1.1, bb.max.x - bb.min.x + 0.08);
    pillarCourses(x, z, h, width);
  }
  const clothEdgeMat = new THREE.MeshStandardMaterial({
    color: 0x142128,
    roughness: 0.92,
    metalness: 0,
  });
  const ropeMat = new THREE.MeshStandardMaterial({
    color: 0x5e4a2e,
    roughness: 0.92,
  });
  const lanternMat = new THREE.MeshStandardMaterial({
    color: 0x7e2b1d,
    emissive: 0xff5a1a,
    emissiveIntensity: 0.95,
    roughness: 0.62,
  });
  const bannerMats = new Map();
  function bannerMat(glyph) {
    if (!bannerMats.has(glyph)) {
      bannerMats.set(glyph, new THREE.MeshStandardMaterial({
        map: gateBannerTexture(glyph),
        roughness: 0.88,
        metalness: 0,
        emissive: 0x142830,
        emissiveIntensity: 0.65,
      }));
    }
    return bannerMats.get(glyph);
  }

  /* 横梁：彩画梁身 + 上下金边 + 梁下垫板与七组斗拱。
   * 仰视时不再是一整块无光的黑板。 */
  function archBeam(span, height, y, z, depth) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(span, height, depth), beamMat);
    beam.position.set(0, y, z);
    scene.add(beam);
    const bottom = y - height / 2;
    [bottom + 0.028, y + height / 2 - 0.028].forEach((ty) => {
      const trim = new THREE.Mesh(new THREE.BoxGeometry(span + 0.06, 0.055, depth + 0.06), trimMat);
      trim.position.set(0, ty, z);
      scene.add(trim);
    });
    const sill = new THREE.Mesh(new THREE.BoxGeometry(span + 0.08, 0.08, depth + 0.22), bracketMat);
    sill.position.set(0, bottom - 0.035, z);
    scene.add(sill);
    const n = 7;
    for (let i = 0; i < n; i++) {
      const x = -span / 2 + (i + 0.5) * (span / n);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.13, depth + 0.34), bracketMat);
      arm.position.set(x, bottom - 0.14, z);
      scene.add(arm);
      const pin = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.05, depth + 0.4), trimMat);
      pin.position.set(x, bottom - 0.215, z);
      scene.add(pin);
    }
    return bottom;
  }

  /* 梁上一道瓦檐，两侧起翘，让门从“门框”变成“牌坊”。 */
  function archRoof(span, beamTop, z, depth) {
    const eave = new THREE.Mesh(new THREE.BoxGeometry(span + 1.15, 0.1, depth + 0.92), roofMat);
    eave.position.set(0, beamTop + 0.1, z);
    scene.add(eave);
    /* 檐底露明椽头：一排小方木，逆光仰视时把整块黑檐底拆成有节奏的线。 */
    const rafterN = Math.max(10, Math.round(span * 1.7));
    const rafters = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.085, 0.1, 0.46), bracketMat, rafterN
    );
    const rd = new THREE.Object3D();
    for (let i = 0; i < rafterN; i++) {
      rd.position.set(
        -span / 2 + (i + 0.5) * (span / rafterN),
        beamTop + 0.03,
        z + (depth + 0.92) / 2 - 0.2
      );
      rd.updateMatrix();
      rafters.setMatrixAt(i, rd.matrix);
    }
    rafters.instanceMatrix.needsUpdate = true;
    scene.add(rafters);
    const fascia = new THREE.Mesh(new THREE.BoxGeometry(span + 1.17, 0.045, 0.04), trimMat);
    fascia.position.set(0, beamTop + 0.055, z + (depth + 0.92) / 2 + 0.004);
    scene.add(fascia);
    const ridge = new THREE.Mesh(new THREE.BoxGeometry(span * 0.52, 0.16, 0.28), roofMat);
    ridge.position.set(0, beamTop + 0.23, z);
    scene.add(ridge);
    /* 檐口瓦当：一排小圆头，正面一眼就能认出是瓦檐，不是一块黑条。 */
    const tileN = Math.max(14, Math.round(span * 2.4));
    const tileGeo = new THREE.CylinderGeometry(0.075, 0.075, 0.14, 8);
    const tiles = new THREE.InstancedMesh(tileGeo, roofMat, tileN);
    const td = new THREE.Object3D();
    for (let i = 0; i < tileN; i++) {
      td.position.set(
        -span / 2 + (i + 0.5) * (span / tileN),
        beamTop + 0.058,
        z + (depth + 0.92) / 2 + 0.075
      );
      td.rotation.set(Math.PI / 2, 0, 0);
      td.updateMatrix();
      tiles.setMatrixAt(i, td.matrix);
    }
    tiles.instanceMatrix.needsUpdate = true;
    scene.add(tiles);
    [-1, 1].forEach((s) => {
      const tip = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.075, depth + 0.86), roofMat);
      tip.position.set(s * (span / 2 + 0.48), beamTop + 0.18, z);
      tip.rotation.z = -s * 0.18;
      scene.add(tip);
      const finial = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.18, 6), trimMat);
      finial.position.set(s * (span / 2 + 0.93), beamTop + 0.28, z);
      scene.add(finial);
    });
  }

  /* 匾额：四边起线脚，正面压一道金边，再钉两颗铁钉。
   * 原来只有一块背板和一张平面，侧看是一条薄片；
   * 现在框体是真盒子，投影会落在梁面上。 */
  function mountPlaque(w, h, y, zFace, mat) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.24, h + 0.22, 0.09), frameMat);
    frame.position.set(0, y, zFace + 0.045);
    frame.castShadow = true;
    frame.receiveShadow = true;
    scene.add(frame);

    const barZ = zFace + 0.095;
    const bw = 0.085;
    [
      [w + 0.34, bw, 0, y + h / 2 + 0.055],
      [w + 0.34, bw, 0, y - h / 2 - 0.055],
      [bw, h + 0.14, -w / 2 - 0.075, y],
      [bw, h + 0.14, w / 2 + 0.075, y],
    ].forEach(([bx, by, px, py]) => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(bx, by, 0.11), frameMat);
      bar.position.set(px, py, barZ);
      bar.castShadow = true;
      scene.add(bar);
    });

    /* 金线压在内圈，比木框再往前一点，正面看是一道亮边。 */
    const tw = 0.022;
    const trimZ = zFace + 0.152;
    [
      [w + 0.1, tw, 0, y + h / 2 + 0.008],
      [w + 0.1, tw, 0, y - h / 2 - 0.008],
      [tw, h + 0.02, -w / 2 - 0.008, y],
      [tw, h + 0.02, w / 2 + 0.008, y],
    ].forEach(([bx, by, px, py]) => {
      const trim = new THREE.Mesh(new THREE.BoxGeometry(bx, by, 0.014), trimMat);
      trim.position.set(px, py, trimZ);
      scene.add(trim);
    });

    /* 上框两颗铁钉。 */
    [-1, 1].forEach((s) => {
      const stud = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.02, 10), trimMat);
      stud.rotation.x = Math.PI / 2;
      stud.position.set(s * (w / 2 - 0.1), y + h / 2 + 0.055, zFace + 0.154);
      scene.add(stud);
    });

    const plaque = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    plaque.position.set(0, y, zFace + 0.145);
    scene.add(plaque);
    return plaque;
  }

  /* 门幡：有厚度的布面，正反两面字都正着；顶端穿杆、吊绳、底端金坠。 */
  function hangBanner(glyph, x, yTop, z, w, h, phase) {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, 0.012, 4, 12, 1),
      [clothEdgeMat, clothEdgeMat, clothEdgeMat, clothEdgeMat, bannerMat(glyph), bannerMat(glyph)]
    );
    mesh.position.set(x, yTop - h / 2, z);
    scene.add(mesh);
    bannerCloths.push({
      mesh,
      base: Float32Array.from(mesh.geometry.attributes.position.array),
      phase,
    });
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, w + 0.18, 8), trimMat);
    rod.rotation.z = Math.PI / 2;
    rod.position.set(x, yTop + 0.02, z);
    scene.add(rod);
    [-w * 0.34, w * 0.34].forEach((dx) => {
      const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 6), ropeMat);
      rope.position.set(x + dx, yTop + 0.13, z);
      scene.add(rope);
    });
    const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.16, 6), trimMat);
    tassel.position.set(x, yTop - h - 0.07, z);
    scene.add(tassel);
  }

  /* 梁下吊一盏小灯，给门洞一点暖光来源。 */
  function hangLantern(x, y, z, topY) {
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), lanternMat);
    body.scale.set(1, 1.2, 1);
    body.position.set(x, y, z);
    scene.add(body);
    [0.2, -0.2].forEach((dy) => {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.105, 0.05, 10), trimMat);
      cap.position.set(x, y + dy, z);
      scene.add(cap);
    });
    const cordH = Math.max(0.06, topY - (y + 0.22));
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, cordH, 6), ropeMat);
    cord.position.set(x, y + 0.22 + cordH / 2, z);
    scene.add(cord);
    const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.22, 6), trimMat);
    tassel.position.set(x, y - 0.36, z);
    scene.add(tassel);
    /* 阴冷版：门楼檐下不再挂暖光晕。 */
  }

  // 入口
  /* 柱距拉到 ±6、横截面压到 0.78：上一版两根黑方柱几乎堵住整个门洞。
   * 现在它们是画框，庭院、石灯和塔留在中间。 */
  mountGatePillar(-6.0, 17.3, 4.5, 0.78);
  mountGatePillar(6.0, 17.3, 4.5, 0.78);
  /* 门柱脚下补石础：柱子直接插进石板，会像浮在地上。 */
  [[-6.0, 17.3, 2.0], [6.0, 17.3, 2.0], [-5.2, -10.3, 1.75], [5.2, -10.3, 1.75]].forEach(([x, z, w]) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(w, 0.36, w), plinthMat);
    p.position.set(x, 0.18, z);
    p.castShadow = true;
    p.receiveShadow = true;
    scene.add(p);
    addBlobShadow(x, z, 3.9, 0.3, 0.032);
  });
  const b1 = archBeam(12.4, 0.7, 4.02, 17.3, 0.62);
  archRoof(12.4, 4.02 + 0.35, 17.3, 0.62);

  /* 上层小楼：主檐上再起一层收分的瓦顶。只多这一层，牌坊的剪影
   * 就从“一根横梁加两块瓦”变成有主次的高门楼。 */
  const upperBeam = new THREE.Mesh(new THREE.BoxGeometry(5.9, 0.4, 0.64), beamMat);
  upperBeam.position.set(0, 4.84, 17.03);
  scene.add(upperBeam);
  [4.66, 5.02].forEach((ty) => {
    const trim = new THREE.Mesh(new THREE.BoxGeometry(5.96, 0.05, 0.7), trimMat);
    trim.position.set(0, ty, 17.03);
    scene.add(trim);
  });
  [-2.45, 2.45].forEach((x) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.5, 0.28), bracketMat);
    post.position.set(x, 4.55, 17.03);
    post.castShadow = true;
    scene.add(post);
  });
  archRoof(5.7, 5.04, 17.03, 0.68);

  mountPlaque(2.3, 0.72, 4.02, 17.3 + 0.31, plaqueMat1);
  hangBanner('心', -3.3, b1 - 0.2, 17.66, 0.46, 1.16, 2.2);
  hangBanner('静', 3.3, b1 - 0.2, 17.66, 0.46, 1.16, 3.3);
  /* 门楼前三级宽石阶：低矮不出台阶感，但给牌坊正面压出「进门」的层次。 */
  [[18.15, 13.6, 0.07], [18.85, 14.4, 0.045], [19.55, 15.2, 0.028]].forEach(([z, w, h]) => {
    const tread = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.62), plinthMat);
    tread.position.set(0, h / 2, z);
    tread.receiveShadow = true;
    scene.add(tread);
    const edge = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.025, 0.07), trimMat);
    edge.position.set(0, h + 0.008, z + 0.32);
    scene.add(edge);
  });
  /* 阴冷版：撤掉入口 9 盏排灯与两盏门灯、柱顶暖晕，门楼只用剪影立住。 */
  /* 柱脚外一对石鼓，给牌坊正面添一层低处的横向节奏。 */
  [-7.35, 7.35].forEach((x) => {
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.44, 0.7, 18), bandMat);
    drum.position.set(x, 0.36, 17.95);
    drum.castShadow = true;
    drum.receiveShadow = true;
    scene.add(drum);
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.028, 6, 18), trimMat);
    hoop.rotation.x = Math.PI / 2;
    hoop.position.set(x, 0.52, 17.95);
    scene.add(hoop);
  });
  colliders.push({ x: -6.0, z: 17.3, r: 0.6 }, { x: 6.0, z: 17.3, r: 0.6 });

  // 塔前
  mountGatePillar(-5.2, -10.3, 4.0, 0.86);
  mountGatePillar(5.2, -10.3, 4.0, 0.86);
  const b2 = archBeam(10.4, 0.66, 3.9, -10.3, 0.58);
  archRoof(10.4, 3.9 + 0.33, -10.3, 0.58);
  mountPlaque(1.7, 0.62, 3.9, -10.3 + 0.29, plaqueMat2);
  hangBanner('云', -2.9, b2 - 0.2, -9.99, 0.46, 1.16, 4.4);
  hangBanner('风', 2.9, b2 - 0.2, -9.99, 0.46, 1.16, 5.3);
  /* 阴冷版：塔前门楼不挂暖门灯，交给背光与雾中轮廓。 */
  colliders.push({ x: -5.2, z: -10.3, r: 0.55 }, { x: 5.2, z: -10.3, r: 0.55 });
}

/* 石坪上空缓慢绕行的符纸。 */
function buildTalismans() {
  const glyphs = ['风', '云', '剑', '心', '静', '虚', '灵', '渊'];
  const ring = [
    [-10.5, 7.5], [10.5, 7.5], [-14, 1.0], [14, -1.0],
    [-8.5, -5.5], [8.5, -5.5], [-6.5, 12.5], [6.5, 12.5],
  ];
  glyphs.forEach((glyph, i) => {
    const card = new THREE.Mesh(
      new THREE.PlaneGeometry(0.44, 0.92),
      new THREE.MeshBasicMaterial({
        map: runeTexture(glyph),
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
        opacity: 0.72,
      })
    );
    const [cx, cz] = ring[i];
    card.position.set(cx, 2.8 + (i % 3) * 0.4, cz);
    scene.add(card);
    glowNodes.push({
      mesh: card,
      plazaOrbit: true,
      cx,
      cz,
      r: 1.1,
      y: card.position.y,
      a: (i / glyphs.length) * Math.PI * 2,
      phase: i * 0.8,
    });
  });
}

/* 落花与落叶：用实例化面片，成本低，但能把“空”填起来。 */
function buildPetalField() {
  const count = 840;
  /* 花瓣贴着镜头飞过来时会有巴掌大，像飘纸片；缩小一号、压一点透明度。 */
  const geo = new THREE.PlaneGeometry(0.06, 0.115);
  const mat = new THREE.MeshBasicMaterial({
    map: petalTexture(),
    transparent: true,
    alphaTest: 0.12,
    depthWrite: false,
    side: THREE.DoubleSide,
    opacity: 0.75,
  });
  petalMesh = new THREE.InstancedMesh(geo, mat, count);
  petalMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  petalMesh.frustumCulled = false;
  const col = new THREE.Color();
  petalData = [];
  for (let i = 0; i < count; i++) {
    petalData.push({
      x: (rnd() - 0.5) * 90,
      y: 0.5 + rnd() * 16,
      z: (rnd() - 0.5) * 80 - 4,
      vy: 0.2 + rnd() * 0.35,
      phase: rnd() * Math.PI * 2,
      spin: 0.6 + rnd() * 1.4,
      scale: 0.7 + rnd() * 0.9,
    });
    col.setHSL(0.96 + rnd() * 0.06, 0.35 + rnd() * 0.35, 0.78 + rnd() * 0.16);
    petalMesh.setColorAt(i, col);
  }
  if (petalMesh.instanceColor) petalMesh.instanceColor.needsUpdate = true;
  scene.add(petalMesh);
  tierScaled.push({ mesh: petalMesh, base: count, kind: 'petals' });
  window.__petals = count;
}

function buildLeafField() {
  const count = 520;
  const geo = new THREE.PlaneGeometry(0.13, 0.24);
  const mat = new THREE.MeshBasicMaterial({
    map: leafTexture(),
    transparent: true,
    alphaTest: 0.2,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  leafMesh = new THREE.InstancedMesh(geo, mat, count);
  leafMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  leafMesh.frustumCulled = false;
  const col = new THREE.Color();
  leafData = [];
  for (let i = 0; i < count; i++) {
    leafData.push({
      x: (rnd() - 0.5) * 80,
      y: 0.4 + rnd() * 9,
      z: (rnd() - 0.5) * 70 - 4,
      vy: 0.12 + rnd() * 0.22,
      phase: rnd() * Math.PI * 2,
      spin: 0.4 + rnd() * 1.1,
      scale: 0.8 + rnd() * 1.0,
    });
    col.setHSL(0.18 + rnd() * 0.12, 0.25 + rnd() * 0.25, 0.28 + rnd() * 0.2);
    leafMesh.setColorAt(i, col);
  }
  if (leafMesh.instanceColor) leafMesh.instanceColor.needsUpdate = true;
  scene.add(leafMesh);
  tierScaled.push({ mesh: leafMesh, base: count, kind: 'petals' });
}

/* 主角脚边的灵气与绕身花瓣；衣服交给 hero-char1 自带的布料。 */
/* 飘带用的柔边贴图：中间实、两侧和末端渐隐，避免看起来像硬塑料条。 */
function ribbonAlphaTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 256;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(64, 256);
  for (let y = 0; y < 256; y++) {
    const v = y / 255;
    const tail = v < 0.72 ? 1 : Math.max(0, 1 - (v - 0.72) / 0.28);
    for (let x = 0; x < 64; x++) {
      const u = x / 63;
      const edge = Math.sin(Math.PI * u);
      const val = Math.pow(edge, 0.55) * (0.35 + 0.65 * tail);
      const i = (y * 64 + x) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = Math.round(val * 255);
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

function buildHeroFlow() {
  const ribbonAlpha = ribbonAlphaTexture();
  function addRibbon(anchor, width, length, opts) {
    const segs = 22;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array((segs + 1) * 2 * 3);
    const uv = new Float32Array((segs + 1) * 2 * 2);
    const idx = [];
    for (let i = 0; i <= segs; i++) {
      uv[i * 4] = 0;
      uv[i * 4 + 1] = i / segs;
      uv[i * 4 + 2] = 1;
      uv[i * 4 + 3] = i / segs;
      if (i < segs) {
        const a = i * 2;
        idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const mat = opts.additive
      ? new THREE.MeshBasicMaterial({
          color: opts.color,
          transparent: true,
          opacity: opts.opacity || 0.35,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide,
        })
      : new THREE.MeshStandardMaterial({
          color: opts.color,
          emissive: opts.emissive || 0x000000,
          emissiveIntensity: opts.emissiveIntensity || 0,
          roughness: opts.roughness ?? 0.82,
          metalness: opts.metalness ?? 0,
          transparent: !!opts.transparent,
          opacity: opts.opacity ?? 1,
          alphaMap: opts.alphaMap || null,
          depthWrite: !opts.transparent,
          side: THREE.DoubleSide,
        });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false;
    player.add(mesh);
    flowRibbons.push({
      mesh,
      geo,
      segs,
      width,
      length,
      anchor,
      phase: opts.phase || 0,
      lift: opts.lift ?? 0.82,
      grow: opts.grow ?? -0.35,
      trail: opts.trail ?? 1.0,
    });
  }
  /* 不再额外补飘带：心渊的角色靠动画和骨骼带动衣摆，
   * 多加几条固定锚点的缎带反而会像拖在地上的绳子。 */

  // 脚下灵气环
  heroAura = new THREE.Group();
  const auraMat = new THREE.MeshBasicMaterial({
    color: 0xa9dff0,
    transparent: true,
    opacity: 0.2,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const ring1 = new THREE.Mesh(new THREE.RingGeometry(0.62, 1.02, 64), auraMat);
  ring1.rotation.x = -Math.PI / 2;
  ring1.position.y = 0.03;
  heroAura.add(ring1);
  const ring2 = new THREE.Mesh(new THREE.RingGeometry(1.12, 1.2, 64), auraMat.clone());
  ring2.material.opacity = 0.1;
  ring2.rotation.x = -Math.PI / 2;
  ring2.position.y = 0.028;
  heroAura.add(ring2);
  player.add(heroAura);

  // 身边绕飞的花瓣
  heroSwirl = new THREE.Group();
  const pmat = new THREE.MeshBasicMaterial({
    map: petalTexture(),
    transparent: true,
    alphaTest: 0.12,
    depthWrite: false,
    side: THREE.DoubleSide,
    opacity: 0.85,
  });
  for (let i = 0; i < 12; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.17), pmat);
    const r = 0.45 + rnd() * 0.55;
    m.userData = {
      r,
      y: 0.7 + rnd() * 1.1,
      phase: (i / 12) * Math.PI * 2 + rnd() * 0.5,
      speed: 0.45 + rnd() * 0.45,
      scale: 0.7 + rnd() * 0.7,
    };
    m.scale.setScalar(m.userData.scale);
    heroSwirl.add(m);
  }
  player.add(heroSwirl);
}

function buildCourtyardDetail() {
  buildStoneLanterns();
  buildMistLanternPath();
  buildEmberArray();
  buildCandles();
  buildBanners();
  buildBambooGroves();
  buildPonds();
  buildTowerPools();
  buildPlanters();
  buildCensers();
  buildSwordMound();
  buildSteleGrove();
  buildArches();
  buildTalismans();
  buildPetalField();
  buildLeafField();
  buildHeroFlow();
}

/* 三片交叉的草叶面片。比扫描模型轻，也能自己控制颜色。 */
function tuftGeometry() {
  const pos = [];
  const uv = [];
  const col = [];
  const idx = [];
  let v = 0;
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI;
    const dx = Math.cos(a) * 0.58;
    const dz = Math.sin(a) * 0.58;
    pos.push(-dx, 0, -dz, dx, 0, dz, dx, 1, dz, -dx, 1, -dz);
    uv.push(0, 0, 1, 0, 1, 1, 0, 1);
    /* 根部压暗、叶尖提亮，让每一簇草有从土里长出来的体积感。 */
    const base = 0.68;
    const tip = 1.1;
    col.push(base, base, base, base, base, base, tip, tip, tip, tip, tip, tip);
    idx.push(v, v + 1, v + 2, v, v + 2, v + 3);
    v += 4;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

function buildGrass() {
  const tex = grassBladeTexture();
  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    alphaTest: 0.28,
    vertexColors: true,
    side: THREE.DoubleSide,
    roughness: 0.94,
    metalness: 0,
    emissive: 0x2c3d1e,
    emissiveIntensity: 0.22,
  });
  /* 顶点风摆：只动草尖，根部保持贴地。按实例位置取相位，整片草地不会同步晃。 */
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uWind = windUniform;
    shader.uniforms.uGust = windGustU;
    shader.uniforms.uWindDir = windDirU;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uWind;\nuniform float uGust;\nuniform vec2 uWindDir;')
      .replace(
        '#include <begin_vertex>',
        [
          '#include <begin_vertex>',
          '#ifdef USE_INSTANCING',
          '  float wp = instanceMatrix[3].x * 0.42 + instanceMatrix[3].z * 0.31;',
          '  float wg = 0.45 + uGust * 0.9;',
          '  float ws = (sin(uWind * 1.45 + wp) * 0.62 + sin(uWind * 2.6 + wp * 1.7) * 0.22) * wg;',
          '  float wh = clamp(position.y, 0.0, 1.0);',
          '  transformed.x += (ws * 0.085 + uWindDir.x * uGust * 0.13) * wh;',
          '  transformed.z += (ws * 0.05 + uWindDir.y * uGust * 0.09) * wh;',
          '#endif',
        ].join('\n')
      );
  };
  const geo = tuftGeometry();
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();

  function blocked(x, z) {
    if (Math.hypot(x, z + 2) < 24.4) return true; // 石坪上不长草
    if (Math.abs(x) < 4.6 && z > -12 && z < 23.5) return true; // 主路（贴着实际石板长度）
    if (Math.abs(x) < 1.95 && z >= 23.5 && z < 31) return true; // 门外引道：镜头不再埋在草丛里
    if (Math.hypot(x, z - 5.5) < 6.4) return true; // 三岔印记
    if (Math.hypot(x + 8.4, z - 1) < 5.0) return true;
    if (Math.hypot(x - 8.4, z - 1) < 5.0) return true;
    if (Math.hypot(x + 17.5, z + 4.5) < 6.6) return true; // 雾林
    if (Math.hypot(x - 18.5, z + 6.5) < 6.6) return true; // 烬灯
    if (Math.hypot(x, z + 30) < 14.6) return true; // 塔基
    return false;
  }

  function scatter(count, minR, maxR, hMin, hMax, lightMin, lightMax) {
    const inst = new THREE.InstancedMesh(geo, mat, count);
    inst.castShadow = false;
    inst.receiveShadow = false;
    let n = 0;
    for (let i = 0; i < count * 6 && n < count; i++) {
      const a = rnd() * Math.PI * 2;
      const r = minR + Math.pow(rnd(), 0.66) * (maxR - minR);
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r - 4;
      if (blocked(x, z)) continue;
      const sc = hMin + rnd() * (hMax - hMin);
      dummy.position.set(x, 0, z);
      /* 轻微歪斜，避免整片草像同模复制。 */
      dummy.rotation.set((rnd() - 0.5) * 0.14, rnd() * Math.PI * 2, (rnd() - 0.5) * 0.14);
      dummy.scale.set(sc * (0.8 + rnd() * 0.55), sc, sc * (0.8 + rnd() * 0.55));
      dummy.updateMatrix();
      inst.setMatrixAt(n, dummy.matrix);
      /* 实例色只做明暗与冷暖微调，不能再乘一遍深绿，否则逆光下会发黑。
       * 再叠一层大尺度起伏，让草地有黄绿斑块，不是一整片均匀色。 */
      const patch = Math.sin(x * 0.11) * Math.cos(z * 0.13);
      const l = clamp(lightMin + rnd() * (lightMax - lightMin) + patch * 0.05, 0.46, 1);
      color.setHSL(0.21 + rnd() * 0.09 + patch * 0.015, 0.16 + rnd() * 0.18, l);
      inst.setColorAt(n, color);
      n++;
    }
    inst.count = n;
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    scene.add(inst);
    tierScaled.push({ mesh: inst, base: n, kind: 'grass' });
    return n;
  }

  /* B4：高档约 3.1 万丛，中档 0.55、低档 0.28；近景仍然密，
   * 远层减量优先，保证移动端 30fps 与低配兜底。 */
  const near = scatter(14000, 23.9, 52, 0.32, 0.62, 0.74, 0.98);
  const carpet = scatter(6000, 24.8, 50, 0.12, 0.26, 0.68, 0.92);
  const far = scatter(6500, 40, 72, 0.32, 0.66, 0.66, 0.92);
  const tall = scatter(1500, 27, 62, 0.58, 0.95, 0.62, 0.86);
  /* 外围一圈渐远的草，把草地和雾里的树林接上，不留一圈生硬的地平线。 */
  const outer = scatter(3200, 66, 118, 0.24, 0.52, 0.58, 0.82);

  /* 石坪外沿的几丛高草：给出生点附近一点前景遮挡，避免脚下只剩光石板。 */
  const clumpDefs = [
    [-9.6, 21.6, 34], [9.9, 22.4, 32], [-15.2, 16.2, 26],
    [15.6, 17.4, 24], [-20.4, 6.2, 22], [20.6, 5.0, 22],
    [-12.8, 24.6, 20], [13.2, 25.2, 20],
    /* 石坪外沿再补一圈，草叶从石板缝里探进来，硬边就不那么像贴片。 */
    [-22.8, 8.0, 18], [22.8, 8.0, 18], [-19.8, 14.5, 16], [19.8, 14.5, 16],
    [-14.5, 19.5, 14], [14.5, 19.5, 14], [-8.2, 22.8, 14], [8.2, 22.8, 14],
    [-24.5, -6.0, 16], [24.5, -6.0, 16],
  ];
  let clumpCount = 0;
  for (const [cx, cz, cnt] of clumpDefs) {
    const inst = new THREE.InstancedMesh(geo, mat, cnt);
    inst.castShadow = false;
    let n = 0;
    for (let i = 0; i < cnt * 5 && n < cnt; i++) {
      const a = rnd() * Math.PI * 2;
      const rr = Math.pow(rnd(), 0.6) * 2.7;
      const x = cx + Math.cos(a) * rr;
      const z = cz + Math.sin(a) * rr * 0.8;
      if (blocked(x, z)) continue;
      const sc = 0.6 + rnd() * 0.48;
      dummy.position.set(x, 0, z);
      dummy.rotation.set((rnd() - 0.5) * 0.2, rnd() * Math.PI * 2, (rnd() - 0.5) * 0.2);
      dummy.scale.set(sc * (0.85 + rnd() * 0.4), sc, sc * (0.85 + rnd() * 0.4));
      dummy.updateMatrix();
      inst.setMatrixAt(n, dummy.matrix);
      color.setHSL(0.2 + rnd() * 0.1, 0.2 + rnd() * 0.2, 0.66 + rnd() * 0.2);
      inst.setColorAt(n, color);
      n++;
    }
    inst.count = n;
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    scene.add(inst);
    tierScaled.push({ mesh: inst, base: n, kind: 'grass' });
    clumpCount += n;
  }
  /* 草间小花：远看只是碎色点，近看能让草地不只剩一种绿。 */
  const flowerGeo = new THREE.PlaneGeometry(0.1, 0.14);
  const flowerMat = new THREE.MeshBasicMaterial({
    map: petalTexture(),
    transparent: true,
    alphaTest: 0.24,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const flowerCount = 900;
  const flowers = new THREE.InstancedMesh(flowerGeo, flowerMat, flowerCount);
  let fn = 0;
  for (let i = 0; i < flowerCount * 3 && fn < flowerCount; i++) {
    const a = rnd() * Math.PI * 2;
    const r = 24.2 + Math.pow(rnd(), 0.7) * 30;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r - 4;
    if (blocked(x, z)) continue;
    const s = 0.7 + rnd() * 0.8;
    dummy.position.set(x, 0.12 + rnd() * 0.22, z);
    dummy.rotation.set(0, rnd() * Math.PI * 2, 0);
    dummy.scale.setScalar(s);
    dummy.updateMatrix();
    flowers.setMatrixAt(fn, dummy.matrix);
    const pick = rnd();
    if (pick < 0.44) color.setHSL(0.95 + rnd() * 0.06, 0.45, 0.86);
    else if (pick < 0.78) color.setHSL(0.14, 0.55, 0.82);
    else color.setHSL(0.62, 0.35, 0.9);
    flowers.setColorAt(fn, color);
    fn++;
  }
  flowers.count = fn;
  flowers.instanceMatrix.needsUpdate = true;
  if (flowers.instanceColor) flowers.instanceColor.needsUpdate = true;
  scene.add(flowers);
  tierScaled.push({ mesh: flowers, base: fn, kind: 'flowers' });

  window.__grassCount = near + carpet + far + tall + outer + clumpCount;
}

/* 塔周围绕几圈飞鸟：远景里唯一的活物，给尺度一个参照。 */
function buildBirds() {
  const wingMat = new THREE.MeshBasicMaterial({
    color: 0x30342c,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute([
    -0.75, 0, 0, 0, 0.14, 0, 0, 0, 0,
    0.75, 0, 0, 0, 0.14, 0, 0, 0, 0,
  ], 3));
  geo.computeVertexNormals();
  for (let i = 0; i < 8; i++) {
    const group = new THREE.Group();
    const body = new THREE.Mesh(geo, wingMat);
    group.add(body);
    const r = 20 + rnd() * 26;
    const h = 24 + rnd() * 16;
    group.position.set(Math.cos(i) * r, h, -30 + Math.sin(i) * r);
    group.scale.setScalar(0.7 + rnd() * 0.6);
    scene.add(group);
    birds.push({ group, body, r, h, phase: rnd() * Math.PI * 2, speed: 0.14 + rnd() * 0.14, flap: 3.5 + rnd() * 3 });
  }
}

function buildAtmosphere() {
  /* 体积雾：贴地大雾片 + 低雾带 + 中景竖向雾幕三层。
   * 颜色统一偏青灰绿而不是米白，避免把庭院糊成一张灰纸。 */
  const mistTex = mistTexture();
  /* 阴冷版：雾更重、更低，颜色压到灰绿冷青。贴地雾片改为 24 张更大更厚。 */
  const mistMat = new THREE.MeshBasicMaterial({
    map: mistTex,
    color: 0x3f625f,
    transparent: true,
    depthWrite: false,
    opacity: 0.28,
    fog: false,
  });
  tierMistMats.push({ mat: mistMat, base: 0.28 });
  for (let i = 0; i < 24; i++) {
    const s = 34 + rnd() * 38;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s * (0.7 + rnd() * 0.5)), mistMat);
    m.rotation.x = -Math.PI / 2;
    m.rotation.z = rnd() * Math.PI * 2;
    m.position.set((rnd() - 0.5) * 100, 0.25 + rnd() * 0.95, -12 - rnd() * 76);
    scene.add(m);
    mistPlanes.push({ mesh: m, baseX: m.position.x, baseZ: m.position.z, phase: rnd() * Math.PI * 2, amp: 0.8 + rnd() * 1.6 });
  }
  const lowMat = new THREE.MeshBasicMaterial({
    map: mistTex,
    color: 0x567571,
    transparent: true,
    depthWrite: false,
    opacity: 0.32,
    fog: false,
  });
  tierMistMats.push({ mat: lowMat, base: 0.32 });
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + rnd() * 0.5;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(34 + rnd() * 16, 18 + rnd() * 10), lowMat);
    m.rotation.x = -Math.PI / 2;
    m.rotation.z = a;
    m.position.set(Math.cos(a) * (30 + rnd() * 8), 0.16 + rnd() * 0.24, Math.sin(a) * (30 + rnd() * 8) - 2);
    scene.add(m);
    mistPlanes.push({ mesh: m, baseX: m.position.x, baseZ: m.position.z, phase: rnd() * Math.PI * 2, amp: 0.35 + rnd() * 0.5 });
  }
  /* 竖向雾幕：压得更低、更冷，远处建筑只从雾里露轮廓。 */
  const curtainMat = new THREE.MeshBasicMaterial({
    map: mistTex,
    color: 0x33504f,
    transparent: true,
    depthWrite: false,
    opacity: 0.26,
    fog: false,
    side: THREE.DoubleSide,
  });
  tierMistMats.push({ mat: curtainMat, base: 0.26 });
  for (let i = 0; i < 12; i++) {
    const w = 18 + rnd() * 22;
    const h = 4 + rnd() * 5.5;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), curtainMat);
    const a = rnd() * Math.PI * 2;
    const r = 24 + rnd() * 32;
    m.position.set(Math.cos(a) * r, h * 0.34, Math.sin(a) * r - 8);
    m.rotation.y = -a + Math.PI / 2 + (rnd() - 0.5) * 0.7;
    scene.add(m);
    mistPlanes.push({ mesh: m, baseX: m.position.x, baseZ: m.position.z, phase: rnd() * Math.PI * 2, amp: 0.25 + rnd() * 0.6 });
  }

  /* 体积光柱：低角度暖阳穿过树冠与塔檐，叠一层流动噪声和上下渐变。 */
  const shaftGeo = new THREE.CylinderGeometry(0.7, 5.2, 42, 18, 1, true);
  const makeShaftMat = (color, base) => {
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      fog: false,
      uniforms: {
        uColor: { value: new THREE.Color(color) },
        uTime: { value: 0 },
        uOpacity: { value: base },
      },
      vertexShader:
        'varying float vY; varying vec2 vUv; void main(){ vY = uv.y; vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: [
        'varying float vY; varying vec2 vUv;',
        'uniform vec3 uColor; uniform float uTime; uniform float uOpacity;',
        'float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }',
        'float noise(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.0-2.0*f);',
        '  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x), u.y); }',
        'void main(){',
        '  float edge = smoothstep(0.0, 0.44, vUv.x) * smoothstep(1.0, 0.56, vUv.x);',
        '  float streak = 0.65 + 0.55 * noise(vec2(vUv.x * 8.0 + uTime * 0.05, vUv.y * 2.0 - uTime * 0.03));',
        '  float a = smoothstep(0.02, 0.24, vY) * smoothstep(0.94, 0.38, vY) * edge * streak * uOpacity;',
        '  gl_FragColor = vec4(uColor, a);',
        '}',
      ].join('\n'),
    });
    tierShaftMats.push({ mat, base });
    return mat;
  };
  /* 阴冷版：9 根暖光柱砍到 3 根，全部调冷，只从雾里透一点天光。 */
  const shaft = makeShaftMat(0x7fa6b4, 0.032);
  const shaftDefs = [
    [-13, -26, 0.18], [10, -34, -0.15], [-4, -48, 0.08],
  ];
  shaftDefs.forEach(([x, z, rz]) => {
    const m = new THREE.Mesh(shaftGeo, shaft);
    m.position.set(x, 20, z);
    m.rotation.z = rz;
    m.rotation.x = 0.08;
    m.scale.setScalar(0.7 + (Math.abs(rz) % 0.2) * 1.8);
    scene.add(m);
    weatherHide.push(m);
  });

  /* 浮尘 */
  const motesGeo = new THREE.BufferGeometry();
  const arr = [];
  for (let i = 0; i < 260; i++) {
    arr.push((rnd() - 0.5) * 80, 0.5 + rnd() * 15, (rnd() - 0.5) * 80 - 4);
  }
  motesGeo.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
  const motes = new THREE.Points(
    motesGeo,
    new THREE.PointsMaterial({
      map: glowTexture(),
      color: 0xa8c2c6,
      size: 0.058,
      transparent: true,
      opacity: 0.28,
      alphaTest: 0.02,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    })
  );
  scene.add(motes);
  glowNodes.push({ mesh: motes, drift: 0.006 });
  weatherHide.push(motes);
  tierPoints.push({ points: motes, base: 0.28, kind: 'fireflies' });

  /* 阴气颗粒：贴着低处缓慢游走的冷灰怨气/湿尘，一两百点就够。 */
  const grudgeGeo = new THREE.BufferGeometry();
  const garr = [];
  for (let i = 0; i < 110; i++) {
    const a = rnd() * Math.PI * 2;
    const r = 8 + Math.pow(rnd(), 0.7) * 34;
    garr.push(Math.cos(a) * r, 0.5 + Math.pow(rnd(), 1.6) * 4.2, Math.sin(a) * r - 6);
  }
  grudgeGeo.setAttribute('position', new THREE.Float32BufferAttribute(garr, 3));
  const grudge = new THREE.Points(
    grudgeGeo,
    new THREE.PointsMaterial({
      map: glowTexture(),
      color: 0x6f9298,
      size: 0.12,
      transparent: true,
      opacity: 0.24,
      alphaTest: 0.02,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    })
  );
  scene.add(grudge);
  glowNodes.push({ mesh: grudge, drift: 0.004 });
  weatherHide.push(grudge);
  tierPoints.push({ points: grudge, base: 0.24, kind: 'mist' });
  window.__grudge = 110;

  /* 萤火：240 只砍到 22 只，只留在雾林西侧一处，颜色改冷青绿。 */
  const fireGeo = new THREE.BufferGeometry();
  const farr = [];
  for (let i = 0; i < 22; i++) {
    const a = rnd() * Math.PI * 2;
    const r = Math.pow(rnd(), 0.6) * 5.5;
    farr.push(-13 + Math.cos(a) * r, 0.3 + rnd() * 2.0, -1 + Math.sin(a) * r);
  }
  fireGeo.setAttribute('position', new THREE.Float32BufferAttribute(farr, 3));
  const fireflies = new THREE.Points(
    fireGeo,
    new THREE.PointsMaterial({
      map: glowTexture(),
      color: 0x9fd8c0,
      size: 0.09,
      transparent: true,
      opacity: 0.42,
      alphaTest: 0.02,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    })
  );
  scene.add(fireflies);
  glowNodes.push({ mesh: fireflies, flicker: true });
  weatherHide.push(fireflies);
  tierPoints.push({ points: fireflies, base: 0.42, kind: 'fireflies' });
  window.__fireflies = 22;

  /* 星：阴云天幕只留一点很淡的冷星，低档减量。 */
  const starGeo = new THREE.BufferGeometry();
  const sarr = [];
  for (let i = 0; i < 520; i++) {
    const az = rnd() * Math.PI * 2;
    const el = 0.12 + Math.pow(rnd(), 0.7) * 1.35;
    const r = 1150;
    sarr.push(Math.cos(az) * Math.cos(el) * r, Math.sin(el) * r, Math.sin(az) * Math.cos(el) * r);
  }
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(sarr, 3));
  const stars = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({
      map: glowTexture(),
      color: 0xa8c0c8,
      size: 1.5,
      sizeAttenuation: false,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
    })
  );
  scene.add(stars);
  weatherHide.push(stars);
  tierPoints.push({ points: stars, base: 0.45, kind: 'stars' });
  window.__stars = 520;
}

function buildSpots() {
  const abyssSpot = {
    id: 'abyss',
    name: '心 渊',
    sub: '试炼塔 · 择路而下',
    glyph: '渊',
    pos: new THREE.Vector3(0, 0, -15.4),
    anchor: new THREE.Vector3(0, 5.2, -15.4),
    radius: 3.6,
  };
  spots.push(abyssSpot);

  spots.forEach((s, i) => {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.55, 2.25, 48),
      new THREE.MeshBasicMaterial({
        map: sigilTexture(s.glyph),
        transparent: true,
        opacity: 0.2,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(s.pos.x, 0.052, s.pos.z);
    scene.add(ring);
    s.ring = ring;

    const el = document.createElement('div');
    el.className = 'wlabel';
    el.innerHTML = `<div class="wl-inner">
      <div class="wl-glyph">${s.glyph}</div>
      <div class="wl-name">${s.name}</div>
      <div class="wl-sub">${s.sub}</div>
      <div class="wl-key">按 E 进入</div>
    </div>`;
    labelLayer.appendChild(el);
    s.label = el;
    s.dist = 1e9;
  });
}

/* ======================================================================
 * 三界故人 · 试剑坪
 * ----------------------------------------------------------------------
 * 后山秘境不再只是三扇门：
 *   1. 心渊、雾林、烬灯各来一位故人，站在自己的入口附近，可以交谈；
 *   2. 中央铺一座试剑坪，按 T 应战三叠心魔，J/K/Q/F/R/空格 出招。
 * 所有人物都克隆自 hero-char1 这一版骨架，换色区分身份。
 * ==================================================================== */

const KINDS = {
  abyss: { tint: 0x6d86ad, emissive: 0x0a1730, spirit: 0x9cc8ff, glyph: '渊' },
  grove: { tint: 0x9aae9d, emissive: 0x0c1a14, spirit: 0xbfe9c8, glyph: '雾' },
  court: { tint: 0x7fa9a2, emissive: 0x0a2420, spirit: 0x8ff2df, glyph: '灯' },
};

function tintFigure(root, tint, emissive, glow = 0.55) {
  root.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = false;
    o.receiveShadow = false;
    o.frustumCulled = false;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    const out = mats.map((m) => {
      if (!m) return m;
      const c = m.clone();
      if (c.color) c.color.multiply(new THREE.Color(tint));
      if (c.emissive) {
        c.emissive = new THREE.Color(emissive);
        c.emissiveIntensity = glow;
      }
      c.envMapIntensity = 0.5;
      c.side = THREE.DoubleSide;
      return c;
    });
    o.material = Array.isArray(o.material) ? out : out[0];
  });
}

function cloneHeroFigure(tint, emissive, scale = 1, glow = 0.55) {
  if (!heroGltf) return null;
  const root = skeletonClone(heroGltf.scene);
  /* heroGltf.scene 就是场上的主角模型，帧循环会往上写前倾/拧身。
   * 克隆后先把根变换清零，只保留模型自身的落地高度与缩放，
   * 否则战斗中召出的心魔会继承主角当前歪着的姿态。 */
  root.rotation.set(0, 0, 0);
  root.position.set(0, (heroModel && heroModel.userData.baseY) || 0, 0);
  tintFigure(root, tint, emissive, glow);
  if (scale !== 1) {
    root.scale.multiplyScalar(scale);
    root.position.y *= scale;
  }
  const mixer = new THREE.AnimationMixer(root);
  const clips = heroGltf.animations || [];
  const idle = clips[0] ? mixer.clipAction(clips[0]) : null;
  const walk = clips[1] ? mixer.clipAction(clips[1]) : null;
  if (idle) {
    idle.play();
    idle.setEffectiveWeight(1);
    idle.time = Math.random() * Math.max(0.01, clips[0].duration || 1);
  }
  if (walk) {
    walk.play();
    walk.setEffectiveWeight(0);
    walk.timeScale = 1.35;
  }
  return { root, mixer, idle, walk };
}

/* ---- 三界旧影：改成没用过的人形素材，不再拿怪物模型顶替 ---- */
const ACTORS = {
  shade: { path: 'abyss/shade.glb', h: 2.02 },
  bone: { path: 'beast-bone.glb', h: 2.16 },
  boss: { path: 'abyss/boss.glb', h: 2.48 },
  spider: { path: 'abyss/spider.glb', h: 1.5 },
  /* R-22 v2 · B2/B3 后山五角色新模（同骨架，带 idle/look/salute/guide 等片段） */
  towerKeeper: { path: 'backhill/char/tower-keeper.glb', h: 2.16 },
  oldShadow: { path: 'backhill/char/gatekeeper.glb', h: 2.14 },
  lanternMaiden: { path: 'backhill/char/lantern-maiden.glb', h: 1.38 },
  emberKeeper: { path: 'backhill/char/ember-keeper.glb', h: 2.56 },
};
const actorCache = new Map();
const actorLoading = new Map();

function loadActorModel(key) {
  if (actorCache.has(key)) return Promise.resolve(actorCache.get(key));
  if (actorLoading.has(key)) return actorLoading.get(key);
  const def = ACTORS[key];
  if (!def) return Promise.resolve(null);
  const tid = `actor:${key}`;
  bhStart(tid);
  const p = new Promise((res) => {
    loader.load(
      new URL(ASSET + def.path, document.baseURI).href,
      (gltf) => {
        const root = gltf.scene;
        root.updateWorldMatrix(true, true);
        const box = new THREE.Box3().setFromObject(root);
        const size = box.getSize(new THREE.Vector3());
        const s = def.h / Math.max(0.0001, size.y);
        root.scale.setScalar(s);
        root.updateWorldMatrix(true, true);
        const b2 = new THREE.Box3().setFromObject(root);
        root.position.x = -(b2.min.x + b2.max.x) * 0.5;
        root.position.z = -(b2.min.z + b2.max.z) * 0.5;
        root.position.y = -b2.min.y;
        root.traverse((o) => {
          if (!o.isMesh) return;
          o.frustumCulled = false;
          o.castShadow = true;
          o.receiveShadow = true;
          const mats = Array.isArray(o.material) ? o.material : [o.material];
          for (const m of mats) {
            if (!m) continue;
            if (m.map) m.map.colorSpace = THREE.SRGBColorSpace;
            m.envMapIntensity = 0.62;
            m.side = THREE.DoubleSide;
          }
        });
        const rec = { root, height: def.h, key, anims: gltf.animations || [] };
        actorCache.set(key, rec);
        bhDone(tid, false);
        res(rec);
      },
      undefined,
      () => { bhDone(tid, true); res(null); }
    );
  });
  actorLoading.set(key, p);
  return p;
}

function cloneActor(key, opts = {}) {
  const rec = actorCache.get(key);
  if (!rec) return null;
  const root = skeletonClone(rec.root);
  const tint = opts.tint == null ? 0xffffff : opts.tint;
  root.traverse((o) => {
    if (!o.isMesh) return;
    o.frustumCulled = false;
    /* 站桩的故人必须落影，否则整个人像贴图一样浮在石板上。
     * 战斗中的心魔仍不投影，避免多影子糊成一团。 */
    o.castShadow = !!opts.castShadow;
    o.receiveShadow = false;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    const out = mats.map((m) => {
      if (!m) return m;
      const c = m.clone();
      if (c.color && tint !== 0xffffff) c.color.multiply(new THREE.Color(tint));
      if (c.emissive && opts.emissive != null) {
        c.emissive = new THREE.Color(opts.emissive);
        c.emissiveIntensity = opts.glow == null ? 0.45 : opts.glow;
      } else if (c.isMeshStandardMaterial && !c.emissiveMap) {
        /* 背光下给一层极低自发光托底，人物不再糊成黑影。 */
        c.emissive = new THREE.Color(0x0a0d12);
        c.emissiveIntensity = 0.35;
      }
      c.envMapIntensity = 0.6;
      c.side = THREE.DoubleSide;
      return c;
    });
    o.material = Array.isArray(o.material) ? out : out[0];
  });
  /* 人形素材自带待机；给克隆体单独建 mixer，站位时不是木头人。 */
  const anims = rec.anims || [];
  const mixer = new THREE.AnimationMixer(root);
  const actions = {};
  for (const c of anims) {
    if (!c || !c.name) continue;
    actions[c.name] = mixer.clipAction(c);
  }
  const idleClip = anims.find((c) => c && c.name === 'idle') || anims[0];
  let idle = null;
  if (idleClip) {
    idle = mixer.clipAction(idleClip);
    idle.setLoop(THREE.LoopRepeat, Infinity);
    idle.play();
    idle.time = Math.random() * Math.max(0.01, idleClip.duration || 1);
    if (idleClip.name) actions[idleClip.name] = idle;
  }
  return { root, height: rec.height, mixer, idle, actions, actionName: idleClip && idleClip.name || 'idle', currentAction: idle, actionT: 0 };
}

/* R-22 v2 · B3：按 clip 名切换人物动作（idle / look / salute / guide / Sword_*）。 */
function figPlay(fig, name, { once = false, fade = 0.22 } = {}) {
  if (!fig || !fig.actions) return false;
  const act = fig.actions[name];
  if (!act) return false;
  if (fig.actionName === name && fig.currentAction === act) return true;
  const prev = fig.currentAction;
  act.reset();
  act.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, once ? 1 : Infinity);
  act.clampWhenFinished = once;
  act.enabled = true;
  act.setEffectiveTimeScale(1);
  act.setEffectiveWeight(1);
  act.play();
  if (prev && prev !== act) prev.crossFadeTo(act, fade, false);
  fig.currentAction = act;
  fig.actionName = name;
  fig.actionT = 0;
  return true;
}

function npcSalute(n) {
  if (!n || !n.fig) return false;
  if (figPlay(n.fig, 'salute', { once: true, fade: 0.16 })) {
    n.actionName = 'salute';
    n.actionT = 0;
    n.saluteDur = 1.9;
    n.actionHold = 1.9;
    return true;
  }
  return false;
}

/* 画一张带描边的字，用作人物头顶名牌。 */
function makeTextSprite(main, sub, color = '#e6c98d') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 192;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 512, 192);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.shadowColor = 'rgba(0,0,0,.95)';
  g.shadowBlur = 18;
  g.fillStyle = color;
  g.font = '500 58px "Lingxu Serif","Songti SC", "STSong", "Noto Serif SC", serif';
  g.fillText(main, 256, 76);
  g.shadowBlur = 10;
  g.fillStyle = 'rgba(238,230,212,.62)';
  g.font = '400 25px "PingFang SC", "Microsoft YaHei", sans-serif';
  g.fillText(sub, 256, 132);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, MAXANISO);
  const sp = new THREE.Sprite(
    /* 名牌参与深度测试：挡在柱子后面就老老实实被挡住，
     * 否则远看像把名字印在了石头上。 */
    new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true, depthWrite: false })
  );
  sp.scale.set(2.35, 0.88, 1);
  sp.renderOrder = 30;
  return sp;
}

/* 故人的灵剑：一柄悬在身后的半透明剑影，呼吸一样上下浮动。 */
function makeSpiritBlade(color, len = 1.25) {
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity: 0.5,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.045, len, 0.014), mat);
  blade.position.y = len * 0.5;
  g.add(blade);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.2, 4), mat);
  tip.position.y = len + 0.09;
  g.add(tip);
  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.035, 0.04), mat);
  guard.position.y = 0.02;
  g.add(guard);
  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTexture(),
      color,
      transparent: true,
      opacity: 0.24,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  glow.scale.set(0.7, len * 1.4, 1);
  glow.position.y = len * 0.55;
  g.add(glow);
  return g;
}

/* 三个故人共用一套骨架，远看容易像同一个人换色。
 * 给每人手里加一件身份道具，靠剪影就能分清谁是谁。 */
function makeNpcProp(kindId) {
  const g = new THREE.Group();
  if (kindId === 'abyss') {
    /* 守塔人的长杖：一根旧木杖，杖首悬一枚冷青色玉环。 */
    const wood = new THREE.MeshStandardMaterial({ color: 0x241f18, roughness: 0.86 });
    const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.036, 1.94, 8), wood);
    staff.position.y = 0.97;
    staff.castShadow = true;
    g.add(staff);
    const jade = new THREE.MeshBasicMaterial({
      color: 0x9cc8ff,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.016, 8, 20), jade);
    ring.position.y = 1.99;
    g.add(ring);
    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTexture(),
        color: 0x9cc8ff,
        transparent: true,
        opacity: 0.3,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    glow.scale.set(0.5, 0.5, 1);
    glow.position.y = 1.99;
    g.add(glow);
    g.position.set(0.46, 0, 0.05);
  } else if (kindId === 'grove') {
    /* 引灯人手中的石灯：一盏罩着暖金灯焰的小石灯。 */
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x7e7a6d, roughness: 0.9 });
    const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.095, 0.26, 8), stoneMat);
    lantern.position.y = 1.05;
    lantern.castShadow = true;
    g.add(lantern);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.07, 8), stoneMat);
    cap.position.y = 1.21;
    g.add(cap);
    const flameMat = new THREE.MeshBasicMaterial({
      color: 0x9fb8b0,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const flame = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), flameMat);
    flame.position.y = 1.06;
    g.add(flame);
    glowNodes.push({ mesh: flame, pulse: 0.4, phase: 3 });
    g.position.set(0.34, 0, 0.15);
    g.rotation.y = 0.42;
  } else {
    /* 剑侍的佩剑：腰间一柄入鞘的长剑。 */
    const scabbardMat = new THREE.MeshStandardMaterial({ color: 0x26241f, roughness: 0.72 });
    const guardMat = new THREE.MeshStandardMaterial({
      color: 0xb99154,
      roughness: 0.42,
      metalness: 0.5,
      emissive: 0x2a1c08,
      emissiveIntensity: 0.35,
    });
    const scabbard = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.92, 0.028), scabbardMat);
    scabbard.position.y = 0.6;
    scabbard.castShadow = true;
    g.add(scabbard);
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.032, 0.05), guardMat);
    guard.position.y = 1.08;
    g.add(guard);
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.17, 8), scabbardMat);
    grip.position.y = 1.18;
    g.add(grip);
    g.position.set(-0.34, 0, 0.06);
    g.rotation.z = 0.3;
  }
  return g;
}

const NPC_DEFS = [
  {
    id: 'abyss',
    name: '无 相',
    title: '心渊 · 守塔人',
    actor: 'towerKeeper',
    tint: 0xffffff,
    noProp: true,
    noBlade: true,
    pos: [5.8, -8.6],
    yaw: -0.2,
    kind: 'abyss',
    intro: [
      '你身上有塔里的回声。刚下去的时候，别把每一层都当成敌人。',
      '心渊照见的从来不是妖物，是你自己不肯看的那一面。',
      '若真撑不住，就回后山来。试剑坪上，剑意不会怪你。',
    ],
    after: [
      '三叠心魔都过了？那塔里的雾，对你该薄了一层。',
      '记住：先看它的肩，再看它的刀。出招的破绽永远在起手，不在落点。',
    ],
    tip: '心渊的层数会记住你走得最深的一次。',
  },
  {
    id: 'grove',
    name: '柳无咎',
    title: '雾林 · 引灯人',
    actor: 'lanternMaiden',
    tint: 0xffffff,
    noProp: true,
    noBlade: true,
    pos: [-9.6, -6.4],
    yaw: 0.65,
    kind: 'grove',
    intro: [
      '雾林里只有一条石灯道。灯亮到哪里，路就到哪里。',
      '路上有灵龛：走近按 E 点亮它。休整、存档、往来传送，都在龛前。',
      '存档别嫌多。雾林不认命簿，只认你亲手点过的灯。',
    ],
    after: [
      '你身上的雾气还没散尽。塔前的灯，替你留着。',
      '灵龛记得你走过的每一步。下次回来，还从灯下走。',
    ],
    tip: '雾林的灵龛会记住你点亮的位置，可随时传送。',
  },
  {
    id: 'court',
    name: '照 微',
    title: '烬灯 · 守灯人',
    actor: 'emberKeeper',
    tint: 0xffffff,
    noProp: true,
    noBlade: true,
    pos: [9.8, -7.2],
    yaw: -0.8,
    kind: 'court',
    intro: [
      '烬灯只剩一盏。灯灭之前，白骨会一阵接一阵从山门里涌出来。',
      '你背上那柄剑挂正了。去灯下走一趟——七阵斩尽，灯才肯再亮。',
      '别贪刀。它们出招都留着半拍，等那半拍过去，再还手。',
    ],
    after: [
      '灯亮了。烬灯里的旧影，应该也看见你了。',
      '下次再点灯，先记白骨出手的路数。阵数只会多，不会少。',
    ],
    tip: '烬灯只认剑，不认人。',
  },
];

const npcs = [];
let nearNpc = null;
let dialogueOpen = false;
let dlgNpc = null;
let dlgIndex = 0;

function loadNpcProgress() {
  try {
    const ids = JSON.parse(localStorage.getItem('lingxu.backhill.npc.v1') || '[]');
    return Array.isArray(ids) ? ids : [];
  } catch {
    return [];
  }
}

function saveNpcProgress() {
  try {
    localStorage.setItem(
      'lingxu.backhill.npc.v1',
      JSON.stringify(npcs.filter((n) => n.talked).map((n) => n.id))
    );
  } catch {}
}

function spawnNpcs() {
  if (npcs.length) return;
  const talked = loadNpcProgress();
  NPC_DEFS.forEach((def, i) => {
    const kind = KINDS[def.kind];
    /* 人形素材保留本来肤色与衣料，只轻轻压一点色调区分身份；
     * 不再给全身自发光，否则近看还是一团鬼影。 */
    const fig = cloneActor(def.actor, { tint: def.tint || 0xffffff, castShadow: true });
    if (!fig) return;
    /* 头和脖子单独拿出来：玩家远远走近时，先转头，再转身。 */
    const findBone = (n) =>
      fig.root.getObjectByName('mixamorig' + n) ||
      fig.root.getObjectByName('mixamorig:' + n) ||
      fig.root.getObjectByName(n);
    const neckBone = findBone('Neck');
    const headBone = findBone('Head');

    const holder = new THREE.Group();
    holder.position.set(def.pos[0], 0, def.pos[1]);
    holder.rotation.y = def.yaw;
    scene.add(holder);
    holder.add(fig.root);

    /* 故人也补一圈边缘光，逆光站着时轮廓不会糊进背景。 */
    fig.root.traverse((o) => {
      if (!o.isMesh) return;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of mats) addRim(m, npcRimFx, 'lx-rim-foe');
    });

    /* 石板上的软接触阴影：即使站进门楼的背光里，人也踩在地上。 */
    const groundShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.4, 1.4),
      new THREE.MeshBasicMaterial({
        map: shadowTexture(),
        transparent: true,
        depthWrite: false,
        opacity: 0.32,
        color: 0x000000,
      })
    );
    groundShadow.rotation.x = -Math.PI / 2;
    groundShadow.position.y = 0.055;
    groundShadow.userData.contact = true;
    holder.add(groundShadow);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.7, 0.88, 40),
      new THREE.MeshBasicMaterial({
        map: sigilTexture(kind.glyph),
        color: kind.spirit,
        transparent: true,
        opacity: 0.34,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.045;
    holder.add(ring);

    const blade = makeSpiritBlade(kind.spirit, 1.22);
    blade.position.set(0.62, 0.8, -0.34);
    blade.rotation.z = -0.52;
    if (!def.noBlade) holder.add(blade);

    if (!def.noProp) holder.add(makeNpcProp(def.kind));

    const label = makeTextSprite(def.name, def.title, '#e6c98d');
    label.position.set(0, Math.max(def.noProp ? 1.7 : 2.16, fig.height + (def.noProp ? 0.2 : 0.28)), 0);
    holder.add(label);
    colliders.push({ x: def.pos[0], z: def.pos[1], r: 0.55 });

    npcs.push({
      ...def,
      kindData: kind,
      holder,
      fig,
      body: fig.root,
      baseY: fig.root.position.y,
      baseYaw: def.yaw,
      neckBone,
      headBone,
      headYaw: 0,
      ring,
      blade,
      bladeY: blade.position.y,
      phase: i * 1.9,
      label,
      dist: 1e9,
      talked: talked.includes(def.id),
      actionName: 'idle',
      actionT: 0,
      saluteDur: 0,
      actionHold: 0,
    });
  });
  window.__npcs = npcs;
  trial.empowered = npcs.length === NPC_DEFS.length && npcs.every((n) => n.talked);
  updateStatus();
}

/* ---- R-22 v2 · B3 三界门守门「旧影」：独立站位 + idle/look/salute/guide 动作 ---- */
let gateShadow = null;

function spawnGateShadow() {
  const fig = cloneActor('oldShadow', { tint: 0xffffff, castShadow: true });
  if (!fig) return;
  const holder = new THREE.Group();
  const gx = -4.0, gz = 20.8;
  holder.position.set(gx, 0, gz);
  holder.rotation.y = 0.35;
  scene.add(holder);
  holder.add(fig.root);
  fig.root.traverse((o) => {
    if (!o.isMesh) return;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of mats) addRim(m, npcRimFx, 'lx-rim-foe');
  });
  const groundShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 1.5),
    new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false, opacity: 0.34, color: 0x000000 })
  );
  groundShadow.rotation.x = -Math.PI / 2;
  groundShadow.position.y = 0.055;
  groundShadow.userData.contact = true;
  holder.add(groundShadow);
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.72, 0.9, 40),
    new THREE.MeshBasicMaterial({
      map: sigilTexture('门'), color: 0xbcd8d6, transparent: true, opacity: 0.32,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.045;
  holder.add(ring);
  const label = makeTextSprite('旧 影', '三界门 · 守门残影', '#cfd9d7');
  label.position.set(0, Math.max(1.95, fig.height + 0.24), 0);
  holder.add(label);
  colliders.push({ x: gx, z: gz, r: 0.5 });
  gateShadow = {
    fig, holder, baseY: fig.root.position.y, phase: 0.6, dist: 1e9,
    actionName: 'idle', actionT: 0, saluteCd: 0, actionDur: 0, actionHold: 0, label, ring,
    x: gx, z: gz,
  };
  if (fig.actions && fig.actions.idle) {
    fig.actionName = 'idle';
    fig.currentAction = fig.actions.idle;
  }
  window.__gateShadow = gateShadow;
}

function playGateAction(name, once = false, dur = 1.9) {
  if (!gateShadow) return false;
  const ok = figPlay(gateShadow.fig, name, { once, fade: 0.2 });
  if (ok) {
    gateShadow.actionName = name;
    gateShadow.actionT = 0;
    gateShadow.actionDur = dur;
    gateShadow.actionHold = dur;
  }
  return ok;
}

function updateGateShadow(t, dt) {
  const gs = gateShadow;
  if (!gs) return;
  const d = Math.hypot(player.position.x - gs.holder.position.x, player.position.z - gs.holder.position.z);
  gs.dist = d;
  if (gs.fig && gs.fig.mixer) gs.fig.mixer.update(dt);
  /* 漂浮而非重步：身体随呼吸上下轻浮，贴地影仍留在地面。 */
  gs.holder.position.y = Math.sin(t * 0.72 + gs.phase) * 0.028;
  const faceYaw = Math.atan2(player.position.x - gs.holder.position.x, player.position.z - gs.holder.position.z);
  const close = d < 6.2;
  let dy = (close ? faceYaw : 0.35) - gs.holder.rotation.y;
  dy = Math.atan2(Math.sin(dy), Math.cos(dy));
  gs.holder.rotation.y += dy * (1 - Math.exp(-(close ? 2.2 : 0.8) * dt));
  gs.actionT += dt;
  gs.saluteCd = Math.max(0, gs.saluteCd - dt);
  gs.actionHold = Math.max(0, (gs.actionHold || 0) - dt);
  gs.ring.material.opacity = 0.24 + Math.sin(t * 1.3 + gs.phase) * 0.08;
  if (gs.actionName !== 'idle' && gs.actionName !== 'look') {
    if (gs.actionT < Math.max(gs.actionHold || 0, gs.actionDur || 1.9)) return;
  }
  if (d < 2.7 && gs.saluteCd <= 0 && gs.actionName !== 'salute') {
    playGateAction('salute', true, 2.0);
    gs.saluteCd = 9;
    return;
  }
  const want = d < 6.2 ? 'look' : 'idle';
  if (want !== gs.actionName) playGateAction(want, false);
}

function updateNpcs(t, dt) {
  let best = null;
  let bestD = 2.9;
  for (const n of npcs) {
    const d = Math.hypot(player.position.x - n.holder.position.x, player.position.z - n.holder.position.z);
    n.dist = d;
    if (n.fig && n.fig.mixer) n.fig.mixer.update(dt);
    /* R-22 v2 · B3：NPC 动作状态机（idle / look 注目 / salute 行礼 / guide 引路） */
    n.actionT = (n.actionT || 0) + dt;
    n.actionHold = Math.max(0, (n.actionHold || 0) - dt);
    if (n.fig && n.fig.actions) {
      const custom = n.actionName !== 'idle' && n.actionName !== 'look';
      const holding = custom && (n.actionHold > 0 || (n.actionName === 'salute' && n.actionT < (n.saluteDur || 1.9)));
      const want = holding ? n.actionName : d < 6.5 ? 'look' : 'idle';
      if (want !== n.actionName) {
        const ok = figPlay(n.fig, want, { fade: want === 'salute' ? 0.16 : 0.28 });
        if (ok) { n.actionName = want; n.actionT = 0; }
      }
    }
    if (n.body) {
      /* 已经有人物自带的待机呼吸，这里只留一丝重心浮动。 */
      n.body.position.y = n.baseY + Math.sin(t * 1.05 + n.phase) * 0.008;
      n.body.rotation.z = Math.sin(t * 0.82 + n.phase) * 0.006;
    }
    /* 身体只有走近到 4.6 m 才转向玩家；再远只让头颈先动。
     * 这样人是“注意到你”，而不是隔着十米就原地打转。 */
    const faceYaw = Math.atan2(
      player.position.x - n.holder.position.x,
      player.position.z - n.holder.position.z
    );
    const close = d < 4.6;
    let dy = (close ? faceYaw : n.baseYaw) - n.holder.rotation.y;
    dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    n.holder.rotation.y += dy * (1 - Math.exp(-(close ? 3.4 : 1.5) * dt));

    /* 头颈跟随：11 m 内先看人，离开或背对时慢慢回正。 */
    if (n.neckBone || n.headBone) {
      let rel = d < 11 ? faceYaw - n.holder.rotation.y : 0;
      rel = Math.atan2(Math.sin(rel), Math.cos(rel));
      const want = clamp(rel, -0.8, 0.8);
      n.headYaw += (want - n.headYaw) * (1 - Math.exp(-5.2 * dt));
      const hs = n.actionName === 'look' ? 0.22 : 1;
      if (n.neckBone) n.neckBone.rotation.y += n.headYaw * 0.55 * hs;
      if (n.headBone) n.headBone.rotation.y += n.headYaw * 0.45 * hs;
    }
    n.label.material.opacity = clamp(1.25 - d / 12, 0.42, 0.96);
    n.ring.material.opacity = 0.24 + Math.sin(t * 1.5 + n.phase) * 0.07;
    n.blade.position.y = n.bladeY + Math.sin(t * 1.35 + n.phase) * 0.055;
    n.blade.rotation.y += dt * 0.42;
    if (d < bestD) {
      best = n;
      bestD = d;
    }
  }
  nearNpc = !trial.active && !dialogueOpen && !portalOpen ? best : null;
}

function npcLines(n) {
  if (!n) return [];
  const base = trial.cleared && n.talked ? n.after : n.talked ? n.after : n.intro;
  const q = QUESTS.find((x) => x.npc === n.id);
  if (!q) return base;
  const done = questsDone.has(q.id);
  const line = done
    ? `「${q.title}」已是你的。剑谱上记着这一笔。`
    : `你若愿意，替我办件小事：${q.cond}。成了，我以「${q.title}」相赠，再传你一式「${q.boonName}」。`;
  return [...base, line];
}

function openDialogue(n) {
  if (!n || dialogueOpen || trial.active) return;
  npcSalute(n);
  sfx('page');
  dialogueOpen = true;
  dlgNpc = n;
  dlgIndex = 0;
  keys.w = keys.a = keys.s = keys.d = keys.shift = false;
  dialogueEl.classList.add('show');
  dialogueEl.setAttribute('aria-hidden', 'false');
  renderDialogue();
}

function renderDialogue() {
  if (!dlgNpc) return;
  const lines = npcLines(dlgNpc);
  dlgKicker.textContent = dlgNpc.title;
  dlgName.textContent = dlgNpc.name.replace(/\s/g, '');
  dlgText.textContent = lines[dlgIndex] || '';
  setPrompt('');
}

function advanceDialogue() {
  if (!dialogueOpen || !dlgNpc) return;
  const lines = npcLines(dlgNpc);
  if (dlgIndex < lines.length - 1) {
    sfx('click');
    dlgIndex++;
    renderDialogue();
  } else {
    closeDialogue(true);
  }
}

function closeDialogue(reward) {
  if (!dialogueOpen) return;
  sfx('click');
  const n = dlgNpc;
  dialogueOpen = false;
  dlgNpc = null;
  dialogueEl.classList.remove('show');
  dialogueEl.setAttribute('aria-hidden', 'true');
  if (reward && n && !n.talked) {
    n.talked = true;
    saveNpcProgress();
    addQi(25);
    toast(`得 ${n.name.replace(/\s/g, '')} 指点 · 剑意 +25`);
    const count = npcs.filter((q) => q.talked).length;
    if (count === npcs.length) {
      toast('三界故人已聚 · 试剑坪剑意更盛');
      trial.empowered = true;
    }
    updateStatus();
  }
}

/* ------------------------------ 试剑坪 ------------------------------ */

/* 试剑坪同样吃主体的账：门外练得越扎实，三叠心魔定标越高、出手越重。
   只做温和缩放，不能让回灵墟练几年就回来无脑碾压。 */
function readOuterPower() {
  try {
    return powerOfSave(JSON.parse(localStorage.getItem('lingxu.save.v1') || 'null'));
  } catch {
    return 0;
  }
}

const trial = {
  center: new THREE.Vector3(0, 0, 16),
  radius: 5.2,
  active: false,
  power: 0,
  powerScale: 1,
  cleared: false,
  empowered: false,
  wave: 0,
  waves: 3,
  hp: 120,
  hpMax: 120,
  qi: 0,
  qiMax: 100,
  cd: { J: 0, K: 0, Q: 0, F: 0, R: 0, SPACE: 0 },
  cdMax: { J: 0.36, K: 3.2, Q: 4.5, F: 6.5, R: 20, SPACE: 1.3 },
  enemies: [],
  vfx: [],
  bolts: [],
  numbers: [],
  falling: [],
  shades: [],
  pose: null,
  dashT: 0,
  dashDir: new THREE.Vector3(0, 0, 1),
  dashEmit: 0,
  /* 出招软锁定：起手瞬间把朝向掰向最近的心魔，0.5 秒内不被移动输入盖掉。 */
  aimT: 0,
  aimYaw: 0,
  invuln: 0,
  downT: 0,
  waveGap: 0,
  tipT: 0,
  tipText: '',
  shake: 0,
  hitStop: 0,
  kills: 0,
  startedAt: 0,
  /* 三选一：每破一叠停一次，选完再开下一叠。 */
  choosing: false,
  choices: null,
  boons: [],
  bonusTime: 0,
  chooseAt: 0,
  /* 本轮词条倍率：开坪时归位，词条只在本轮生效。 */
  cdScale: 1,
  critMul: 1,
  qMul: 1,
  dmgTaken: 1,
  qiKill: 0,
  killHeal: 0,
  combo3Mul: 1,
  dashInvuln: 0,
  /* 识破：完美闪避后给一段短窗口，下一记伤害必中要害。 */
  perfectT: 0,
  perfectMax: 1.15,
  perfectCount: 0,
  /* 构筑与重玩：剑意层、留锋影子、受击/连斩统计、签与评分系数。 */
  intent: 0,
  intentMax: 5,
  shadows: [],
  hitsTaken: 0,
  chain: 0,
  chainMax: 0,
  enemySpeed: 1,
  scoreMul: 1,
  pact: null,
  /* 第三批：每日种子、故人约与剑痕进度。 */
  daily: false,
  dailySeed: 0,
  rng: null,
  dashThisWave: false,
  rainBreaks: 0,
  bossBreaks: 0,
  stillT: 0,
  ringMat: null,
  boundaryMat: null,
  light: null,
};

function loadTrialProgress() {
  try {
    const s = JSON.parse(localStorage.getItem('lingxu.backhill.trial.v1') || 'null');
    if (s && s.cleared) {
      trial.cleared = true;
      return s;
    }
  } catch {}
  return null;
}

function saveTrialProgress(time, score = null) {
  const out = {
    prevBest: 0, best: +time.toFixed(1), improved: true, first: true,
    prevBestScore: 0, bestScore: 0, bestRank: '', bestTitle: '', newBestScore: false,
  };
  try {
    const prev = JSON.parse(localStorage.getItem('lingxu.backhill.trial.v1') || 'null');
    const prevBest = Number(prev && prev.bestTime) || 0;
    const prevScore = Number(prev && prev.bestScore) || 0;
    const best = Math.min(prevBest || 9999, time);
    out.prevBest = prevBest;
    out.first = !prevBest;
    out.improved = !prevBest || time < prevBest - 0.05;
    out.best = +best.toFixed(1);
    out.prevBestScore = prevScore;
    if (score) {
      out.newBestScore = score.total > prevScore;
      out.bestScore = out.newBestScore ? score.total : prevScore;
      out.bestRank = out.newBestScore ? score.rank : (prev && prev.bestRank) || '';
      out.bestTitle = out.newBestScore ? score.title : (prev && prev.bestTitle) || '';
    } else {
      out.bestScore = prevScore;
      out.bestRank = (prev && prev.bestRank) || '';
      out.bestTitle = (prev && prev.bestTitle) || '';
    }
    const rec = { cleared: true, bestTime: +best.toFixed(1), lastTime: +time.toFixed(1) };
    if (out.bestScore) {
      rec.bestScore = out.bestScore;
      rec.bestRank = out.bestRank;
      rec.bestTitle = out.bestTitle;
    }
    localStorage.setItem('lingxu.backhill.trial.v1', JSON.stringify(rec));
  } catch {}
  return out;
}

function buildTrialGround() {
  const stone = new THREE.MeshStandardMaterial({
    map: stoneTexture(3),
    color: 0x9b9c8d,
    roughness: 0.96,
    metalness: 0,
  });
  const ring = new THREE.Mesh(new THREE.RingGeometry(5.0, 5.5, 80), stone);
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(trial.center.x, 0.042, trial.center.z);
  ring.receiveShadow = true;
  scene.add(ring);

  trial.ringMat = new THREE.MeshBasicMaterial({
    map: sigilTexture('剑'),
    color: 0xd8c48c,
    transparent: true,
    opacity: 0.16,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const rune = new THREE.Mesh(new THREE.CircleGeometry(4.85, 64), trial.ringMat);
  rune.rotation.x = -Math.PI / 2;
  rune.position.set(trial.center.x, 0.045, trial.center.z);
  scene.add(rune);

  trial.boundaryMat = new THREE.MeshBasicMaterial({
    color: 0x9fc4cc,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const boundary = new THREE.Mesh(new THREE.RingGeometry(5.2, 5.32, 96), trial.boundaryMat);
  boundary.rotation.x = -Math.PI / 2;
  boundary.position.set(trial.center.x, 0.06, trial.center.z);
  scene.add(boundary);
  trial.boundary = boundary;

  /* 四柄试剑石剑退到四个角上，围住坪口但把中间的灵道让出来：
   * 原来的正南那柄正好插在入口路心，出生点一抬头就是一柄剑戳在脸上。 */
  const spots4 = [
    [-5.8, 22.0, Math.PI * 0.75],
    [5.8, 22.0, -Math.PI * 0.75],
    [-4.4, 11.6, Math.PI * 0.28],
    [4.4, 11.6, -Math.PI * 0.28],
  ];
  spots4.forEach(([x, z, yaw], i) => {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.64, 0.36, 4), stone);
    base.position.set(x, 0.18, z);
    base.rotation.y = yaw + Math.PI / 4;
    base.castShadow = true;
    base.receiveShadow = true;
    scene.add(base);
    const sw = mountModel(P.sword, 1.55 + (i === 0 ? 0.25 : 0), x, z, (yaw * 180) / Math.PI, { y: 0.35 });
    if (sw) sw.rotation.z = (i - 1.5) * 0.05;
    const glow = new THREE.Mesh(
      new THREE.RingGeometry(0.55, 0.8, 32),
      new THREE.MeshBasicMaterial({
        color: 0x9cc8ff,
        transparent: true,
        opacity: 0.2,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    glow.rotation.x = -Math.PI / 2;
    glow.position.set(x, 0.045, z);
    scene.add(glow);
    glowNodes.push({ mesh: glow, pulse: 0.06, phase: i });
    colliders.push({ x, z, r: 0.62 });
  });

  // 坪名石碑
  const plaque = new THREE.Mesh(
    new THREE.PlaneGeometry(2.4, 0.86),
    new THREE.MeshBasicMaterial({
      map: canvasTexture(512, (g, w, h) => {
        g.clearRect(0, 0, w, h);
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillStyle = 'rgba(8,10,12,.72)';
        g.fillRect(24, 28, w - 48, h - 56);
        g.strokeStyle = 'rgba(230,201,141,.55)';
        g.lineWidth = 3;
        g.strokeRect(32, 36, w - 64, h - 72);
        g.fillStyle = '#e6c98d';
        g.font = '500 74px "Lingxu Serif","Songti SC", serif';
        g.fillText('试 剑 坪', w / 2, h / 2 - 12);
        g.fillStyle = 'rgba(232,225,210,.5)';
        g.font = '400 26px "PingFang SC", sans-serif';
        g.fillText('T · 三 叠 心 魔', w / 2, h / 2 + 50);
      }),
      transparent: true,
      side: THREE.DoubleSide,
    })
  );
  plaque.position.set(0, 2.55, 9.55);
  plaque.rotation.y = 0;
  scene.add(plaque);

  const light = new THREE.PointLight(0x9cc8ff, 0, 18, 2);
  light.position.set(trial.center.x, 3.2, trial.center.z);
  scene.add(light);
  trial.light = light;
}

/* 试剑碑：立在坪东南，三盏灯对应试剑坪印记 0~3。
 * 印记来自用时（60 秒内三盏），碑不只是装饰，也是“下次还能更快”的提醒。 */
const STELE_POS = new THREE.Vector3(2.9, 0, 23.2);
let steleGroup = null;
let steleLampLight = null;
const steleLamps = [];
let nearStele = false;
let steleOpen = false;
/* 心魔签与结算面板：都只在非战斗态出现，共用一套输入锁。 */
let pactOpen = false;
let pactOffer = null;
let resultOpen = false;
/* 第三批：剑谱、故人约、剑痕与每日心魔。 */
let codexOpen = false;
let pactDaily = false;
let pactRng = null;

const DIFFS = [
  {
    id: 0, name: '试剑', hp: 0.8, dmg: 0.75, speed: 0.92, poise: 0.9, score: 0.9,
    note: '心魔气血 -20% · 伤害 -25% · 评分 ×0.90',
  },
  {
    id: 1, name: '问心', hp: 1, dmg: 1, speed: 1, poise: 1, score: 1,
    note: '标准心魔 · 评分 ×1.00',
  },
  {
    id: 2, name: '无相', hp: 1.25, dmg: 1.25, speed: 1.1, poise: 1.15, score: 1.3,
    note: '心魔气血 +25% · 伤害 +25% · 评分 ×1.30',
  },
];

function loadDifficulty() {
  try {
    const raw = localStorage.getItem('lingxu.backhill.diff.v1');
    /* 没存过时问心为准；Number(null) 是 0，不能直接拿去判档。 */
    if (raw == null || raw === '') return 1;
    const n = Number(raw);
    return clamp(Number.isFinite(n) ? Math.round(n) : 1, 0, DIFFS.length - 1);
  } catch {
    return 1;
  }
}
let difficulty = loadDifficulty();

const QUEST_KEY = 'lingxu.backhill.quests.v1';
const SCAR_KEY = 'lingxu.backhill.scars.v1';

function loadIdSet(key) {
  try {
    const ids = JSON.parse(localStorage.getItem(key) || '[]');
    return new Set(Array.isArray(ids) ? ids : []);
  } catch {
    return new Set();
  }
}

function saveIdSet(key, set) {
  try {
    localStorage.setItem(key, JSON.stringify([...set]));
  } catch {}
}

/* 三位故人的小条件：只在本局内判定，完成一次就永久留下称号与专属词条。 */
const QUESTS = [
  {
    id: 'noDash', npc: 'abyss', npcName: '无相',
    name: '不踏影', cond: '一叠之内不踏影而过', title: '无痕',
    boonId: 'stillwater', boonName: '静水',
  },
  {
    id: 'rainBreak', npc: 'grove', npcName: '柳无咎',
    name: '雨夜破三势', cond: '雨夜中破势三次', title: '听雨',
    boonId: 'rainbreak', boonName: '听雨',
  },
  {
    id: 'bossBreak', npc: 'court', npcName: '照微',
    name: '破相', cond: '一局内破首领势两次', title: '破相',
    boonId: 'bossbane', boonName: '破相',
  },
];

const questsDone = loadIdSet(QUEST_KEY);
const scarsFound = loadIdSet(SCAR_KEY);

/* 首局情境引导：只提醒一次，记在本地。
   剑谱是随时可翻的底稿，这里负责在心魔真正起手时把话说对时机。 */
const COACH_KEY = 'lingxu.backhill.coach.v1';
const coachSeen = loadIdSet(COACH_KEY);

function coach(key, text, dur = 3.2) {
  if (coachSeen.has(key)) return false;
  coachSeen.add(key);
  saveIdSet(COACH_KEY, coachSeen);
  if (trial.active) showTip(text, dur, true);
  return true;
}

function questById(id) {
  return QUESTS.find((q) => q.id === id) || null;
}

function completeQuest(id) {
  if (questsDone.has(id)) return false;
  const q = questById(id);
  if (!q) return false;
  questsDone.add(id);
  saveIdSet(QUEST_KEY, questsDone);
  sfx('ascend', true);
  toast(`故人约成 · ${q.name} · 得称号「${q.title}」`);
  if (trial.active) showTip(`故人约成 · 解锁奇品「${q.boonName}」`, 3.4);
  else toast(`解锁奇品「${q.boonName}」· 入坪后可选`);
  refreshCodex();
  refreshStele();
  updateStatus();
  return true;
}

/* 三处剑痕：藏在灯下、碑背与幡影，走到跟前按 E 才看得见。 */
const SCARS = [
  {
    id: 'lamp', name: '灯下', pos: [-3.55, 2.15], yaw: 0.55,
    hint: '主路西侧的石灯脚下',
    lore: '灯座背阴处有一道旧痕，像是有人在这里收过一剑。',
  },
  {
    id: 'stele', name: '碑背', pos: [1.95, 24.6], yaw: -0.9,
    hint: '试剑碑背后',
    lore: '碑背刻着一行小字：胜人者力，胜己者心。',
  },
  {
    id: 'banner', name: '幡影', pos: [7.15, 20.45], yaw: 1.15,
    hint: '东侧“灵墟”幡下',
    lore: '幡布下压着一截断刃，刃口还朝着山门外。',
  },
];
const scarMeshes = [];
let nearScar = null;

/* 剑痕贴地：两道旧刃口，带一点冷光。走近才亮，找到后转为暖色。 */
const scarTexture = (() =>
  canvasTexture(512, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.translate(w / 2, h / 2);
    g.lineCap = 'round';
    const cuts = [
      { x0: -w * 0.34, y0: h * 0.16, x1: w * 0.24, y1: -h * 0.2, lw: 5 },
      { x0: -w * 0.18, y0: -h * 0.22, x1: w * 0.32, y1: h * 0.18, lw: 3 },
      { x0: -w * 0.06, y0: h * 0.28, x1: w * 0.08, y1: -h * 0.3, lw: 2 },
    ];
    for (const c of cuts) {
      g.beginPath();
      g.moveTo(c.x0, c.y0);
      g.lineTo(c.x1, c.y1);
      g.strokeStyle = 'rgba(190,232,255,.9)';
      g.shadowColor = 'rgba(150,210,255,.95)';
      g.shadowBlur = 24;
      g.lineWidth = c.lw;
      g.stroke();
    }
    g.shadowBlur = 0;
    g.strokeStyle = 'rgba(245,252,255,.9)';
    g.lineWidth = 1.2;
    for (const c of cuts) {
      g.beginPath();
      g.moveTo(c.x0, c.y0);
      g.lineTo(c.x1, c.y1);
      g.stroke();
    }
  }, { w: 512, h: 256 }))();

function buildScars() {
  if (scarMeshes.length) return;
  for (const def of SCARS) {
    const group = new THREE.Group();
    group.position.set(def.pos[0], 0.072, def.pos[1]);
    group.rotation.y = def.yaw || 0;
    const found = scarsFound.has(def.id);
    const mat = new THREE.MeshBasicMaterial({
      map: scarTexture,
      color: found ? 0xffd899 : 0x9cc8ff,
      transparent: true,
      opacity: found ? 0.34 : 0.14,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const decal = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.82), mat);
    decal.rotation.x = -Math.PI / 2;
    group.add(decal);
    const ringMat = new THREE.MeshBasicMaterial({
      color: found ? 0xffd899 : 0x9cc8ff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.56, 0.68, 36), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.012;
    group.add(ring);
    scene.add(group);
    scarMeshes.push({ def, group, mat, ringMat, phase: scarMeshes.length * 1.7 });
  }
}

function updateScars(t) {
  let best = null;
  let bestD = 2.35;
  const locked = trial.active || dialogueOpen || portalOpen || steleOpen || codexOpen || pactOpen || resultOpen;
  for (const s of scarMeshes) {
    const found = scarsFound.has(s.def.id);
    const pulse = 0.5 + 0.5 * Math.sin(t * 1.6 + s.phase);
    s.mat.opacity = found ? 0.34 : 0.11 + pulse * 0.06;
    s.ringMat.opacity = found ? 0.16 : 0.03 + pulse * 0.05;
    if (locked) continue;
    const d = Math.hypot(player.position.x - s.group.position.x, player.position.z - s.group.position.z);
    if (d < bestD) {
      bestD = d;
      best = s.def;
    }
  }
  nearScar = best;
}

/* 找到剑痕：给一段旧事，也留一点剑意。重复查看只重读旧事。 */
function inspectScar(scar) {
  if (!scar || trial.active || dialogueOpen) return;
  const first = !scarsFound.has(scar.id);
  if (first) {
    scarsFound.add(scar.id);
    saveIdSet(SCAR_KEY, scarsFound);
    addQi(6);
    spawnRing(0xffe3a6, 0.4, 2.6, 0.36, new THREE.Vector3(scar.pos[0], 0.13, scar.pos[1]));
    spawnBurst(new THREE.Vector3(scar.pos[0], 0.8, scar.pos[1]), 0xffe3a6, 18);
    spawnSparks(new THREE.Vector3(scar.pos[0], 1.0, scar.pos[1]), '#ffe3a6', 14, { x: 0, z: 0 });
    sfx('perfect', true);
    toast(`剑痕 · ${scar.name} · 剑意 +6 · 已记 ${scarsFound.size} / ${SCARS.length}`);
    refreshCodex();
    refreshStele();
    updateStatus();
  } else {
    sfx('page');
  }
  const fake = {
    name: '剑 痕',
    title: `后山 · ${scar.name}`,
    talked: true,
    intro: [scar.lore],
    after: [scar.lore],
  };
  openDialogue(fake);
  setPrompt('');
}

function buildStele() {
  const stone = new THREE.MeshStandardMaterial({
    map: stoneTexture(2),
    color: 0x8e9086,
    roughness: 0.94,
    metalness: 0,
  });
  const dark = new THREE.MeshStandardMaterial({ color: 0x4a4c45, roughness: 0.9 });
  const group = new THREE.Group();
  group.position.copy(STELE_POS);
  /* 碑面朝院门：从后山走进来先看见字与三盏灯，再进坪试剑。 */
  group.rotation.y = Math.atan2(STELE_POS.x - trial.center.x, STELE_POS.z - trial.center.z);

  const base = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.2, 0.8), dark);
  base.position.y = 0.1;
  base.castShadow = base.receiveShadow = true;
  group.add(base);

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.92, 2.0, 0.34), stone);
  body.position.y = 1.15;
  body.castShadow = body.receiveShadow = true;
  group.add(body);

  const cap = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.14, 0.46), dark);
  cap.position.y = 2.2;
  cap.castShadow = true;
  group.add(cap);

  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(0.62, 0.26),
    new THREE.MeshBasicMaterial({
      map: canvasTexture(256, (g, w, h) => {
        g.clearRect(0, 0, w, h);
        g.fillStyle = 'rgba(10,12,12,.82)';
        g.fillRect(0, 0, w, h);
        g.strokeStyle = 'rgba(230,201,141,.5)';
        g.lineWidth = 3;
        g.strokeRect(6, 6, w - 12, h - 12);
        g.fillStyle = '#e6c98d';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.font = '500 92px "Lingxu Serif","Songti SC", serif';
        g.fillText('试剑碑', w / 2, h / 2 + 4);
      }),
      transparent: true,
    })
  );
  face.position.set(0, 1.82, 0.176);
  group.add(face);

  const glowTex = glowTexture();
  [-0.24, 0, 0.24].forEach((x) => {
    const mat = new THREE.MeshStandardMaterial({
      color: 0x2b2d29,
      emissive: 0x000000,
      emissiveIntensity: 0,
      roughness: 0.45,
    });
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), mat);
    orb.position.set(x, 1.32, 0.2);
    group.add(orb);
    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: 0xffcf8a,
        transparent: true,
        opacity: 0.05,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    halo.position.copy(orb.position);
    halo.scale.setScalar(0.5);
    group.add(halo);
    steleLamps.push({ mat, halo });
  });

  steleLampLight = new THREE.PointLight(0x9fb8c0, 0, 6, 2);
  steleLampLight.position.set(0, 1.35, 0.55);
  group.add(steleLampLight);

  scene.add(group);
  steleGroup = group;
  colliders.push({ x: STELE_POS.x, z: STELE_POS.z, r: 0.62 });
  refreshStele();
}

/* 接地 AO：石柱、牌坊、碑座和剑座脚下压一圈软影。
 * 共享一张径向贴图和一套材质，不参与动态光照，
 * 只负责把道具和地面之间的「亮缝」吃掉。 */
let groundAOCount = 0;
function buildGroundAO() {
  const tex = canvasTexture(128, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const gr = g.createRadialGradient(w / 2, h / 2, w * 0.08, w / 2, h / 2, w * 0.5);
    gr.addColorStop(0, 'rgba(0,0,0,0.82)');
    gr.addColorStop(0.42, 'rgba(0,0,0,0.52)');
    gr.addColorStop(0.74, 'rgba(0,0,0,0.18)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
  });
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    opacity: 0.55,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  const geo = new THREE.PlaneGeometry(1, 1);
  const put = (x, z, sx, sz = sx) => {
    const m = new THREE.Mesh(geo, mat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, 0.036, z);
    m.scale.set(sx, sz, 1);
    m.renderOrder = 1;
    m.userData.groundAo = true;
    scene.add(m);
    groundAOCount++;
  };

  /* 环形石柱：底径比柱身宽，贴片给到 2.7m。 */
  [0.55, 1.25, 2.45, 3.45, 4.25, 5.75].forEach((a) => {
    put(Math.cos(a) * 22.5, -2 + Math.sin(a) * 22.5, 2.7);
  });
  /* 四根牌坊柱。 */
  [[-6.0, 17.3], [6.0, 17.3], [-5.2, -10.3], [5.2, -10.3]].forEach(([x, z]) => put(x, z, 2.9));
  /* 试剑碑底座偏长，给一个略扁的椭圆。 */
  put(STELE_POS.x, STELE_POS.z, 2.0, 1.6);
  /* 四柄试剑石剑的方座。 */
  [[-5.8, 22.0], [5.8, 22.0], [-4.4, 11.6], [4.4, 11.6]].forEach(([x, z]) => put(x, z, 1.7));
}

function steleInfo() {
  let marks = 0;
  let bonus = 0;
  let best = 0;
  let bestScore = 0;
  let bestRank = '';
  let bestTitle = '';
  try {
    const r = marksOfSave(JSON.parse(localStorage.getItem('lingxu.save.v1') || 'null'));
    marks = r.marks.trial || 0;
    bonus = r.bonus || 0;
  } catch {}
  try {
    const s = JSON.parse(localStorage.getItem('lingxu.backhill.trial.v1') || 'null');
    best = Number(s && s.bestTime) || 0;
    bestScore = Number(s && s.bestScore) || 0;
    bestRank = (s && s.bestRank) || '';
    bestTitle = (s && s.bestTitle) || '';
  } catch {}
  /* 印记线：三印 60 秒内、二印 90 秒内。差多少秒直接报给玩家，
   * 不用自己去猜“再快一点”是快多少。 */
  let next = '首过三叠即留一印';
  if (best > 0) {
    if (marks >= 3) next = '三印已满';
    else {
      const target = marks >= 2 ? 60 : 90;
      const gap = best - target;
      next = gap > 0.05 ? `还差 ${gap.toFixed(1)} 秒` : '已达 · 再破一次';
    }
  }
  return { marks, bonus, best, next, bestScore, bestRank, bestTitle };
}

function refreshStele() {
  const info = steleInfo();
  steleLamps.forEach((l, i) => {
    const on = i < info.marks;
    l.mat.color.setHex(on ? 0xa8c8cc : 0x232a28);
    l.mat.emissive.setHex(on ? 0x5f9aa8 : 0x000000);
    l.mat.emissiveIntensity = on ? 1.0 : 0;
    l.halo.material.opacity = on ? 0.22 : 0.04;
  });
  if (steleLampLight) steleLampLight.intensity = info.marks * 0.9;
  if (stDiffEl) stDiffEl.textContent = (DIFFS[difficulty] || DIFFS[1]).name;
  if (stScarsEl) stScarsEl.textContent = `${scarsFound.size} / ${SCARS.length}`;
  if (stDailyEl) {
    const d = loadDaily();
    const streak = d.streak ? ` · 连 ${d.streak} 天` : '';
    stDailyEl.textContent = d.bestScore ? `${d.bestScore} 分 · ${d.bestRank || '—'}${streak}` : `未试${streak}`;
  }
}

function openStele() {
  if (trial.active || dialogueOpen || portalOpen || steleOpen || codexOpen) return;
  /* 结算面板还开着时直接开碑（调试或手柄连按），让结算先让位。 */
  if (resultOpen) closeResult();
  refreshStele();
  steleOpen = true;
  keys.w = keys.a = keys.s = keys.d = keys.shift = false;
  const info = steleInfo();
  steleLampEls.forEach((el, i) => el.classList.toggle('on', i < info.marks));
  stMarkEl.textContent = `${info.marks} / 3`;
  stBestEl.textContent = info.best ? `${info.best.toFixed(1)} 秒` : '未留名';
  if (stRankEl) {
    stRankEl.textContent = info.bestScore
      ? `${info.bestRank || '—'} · ${info.bestScore} 分`
      : '未留名';
  }
  if (stNextEl) stNextEl.textContent = info.next;
  stBonusEl.textContent = `+${info.bonus}`;
  const lastPicks = trial.boons.map((b) => b.name);
  if (trial.pact) lastPicks.unshift(`签·${trial.pact.name}`);
  stBoonsEl.textContent = lastPicks.length ? lastPicks.join(' · ') : '尚未入坪';
  steleEl.classList.add('show');
  steleEl.setAttribute('aria-hidden', 'false');
  setPrompt('');
  sfx('page');
}

function closeStele() {
  if (!steleOpen) return;
  steleOpen = false;
  steleEl.classList.remove('show');
  steleEl.setAttribute('aria-hidden', 'true');
  sfx('click');
}

/* ------------------------------ 剑谱 ------------------------------ */

function setDifficulty(id) {
  const n = clamp(Math.round(Number(id) || 0), 0, DIFFS.length - 1);
  if (n === difficulty) {
    sfx('click');
    return;
  }
  difficulty = n;
  try {
    localStorage.setItem('lingxu.backhill.diff.v1', String(n));
  } catch {}
  refreshCodex();
  refreshStele();
  updateStatus();
  sfx('click');
  toast(`难度 · ${DIFFS[n].name} · 下一局入坪生效`);
}

function refreshCodex() {
  if (cxDiffsEl) {
    cxDiffsEl.innerHTML = '';
    DIFFS.forEach((d) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'cx-diff' + (d.id === difficulty ? ' on' : '');
      b.innerHTML = `<b>${d.name}</b><span>${d.note}</span>`;
      b.addEventListener('click', () => setDifficulty(d.id));
      cxDiffsEl.appendChild(b);
    });
  }
  if (cxQuestsEl) {
    cxQuestsEl.innerHTML = QUESTS.map((q) => {
      const done = questsDone.has(q.id);
      return (
        `<div class="${done ? 'done' : ''}"><b>${q.npcName} · ${q.name}</b>` +
        `<span>${q.cond} · ${done ? `已得称号「${q.title}」与奇品「${q.boonName}」` : '未成'}</span></div>`
      );
    }).join('');
  }
  if (cxScarsEl) {
    cxScarsEl.innerHTML = SCARS.map((s) => {
      const found = scarsFound.has(s.id);
      return (
        `<div class="${found ? 'done' : ''}"><b>${s.name}</b>` +
        `<span>${found ? s.lore : `未寻得 · ${s.hint}`}</span></div>`
      );
    }).join('');
  }
}

function openCodex() {
  if (trial.active || dialogueOpen || portalOpen || steleOpen || pactOpen || resultOpen) return;
  codexOpen = true;
  keys.w = keys.a = keys.s = keys.d = keys.shift = false;
  refreshCodex();
  codexEl?.classList.add('show');
  codexEl?.setAttribute('aria-hidden', 'false');
  setPrompt('');
  sfx('page');
}

function closeCodex() {
  if (!codexOpen) return;
  codexOpen = false;
  codexEl?.classList.remove('show');
  codexEl?.setAttribute('aria-hidden', 'true');
  sfx('click');
}

/* 每破一叠给三选一。词条只在本轮生效，不写档：
 * 试剑坪练的是这一趟的手感，不是永久数值。 */
const BOONS = [
  /* 凡品：小幅但稳定，标签决定能跟哪些奇品滚在一起。 */
  { id: 'swift', tier: 'common', tag: '身法', glyph: '轻', name: '轻身', desc: '所有招式冷却 -12%', apply() { trial.cdScale *= 0.88; } },
  { id: 'breath', tier: 'common', tag: '守心', glyph: '息', name: '归元', desc: '每次击杀额外回气 +4', apply() { trial.qiKill += 4; } },
  { id: 'edge', tier: 'common', tag: '剑势', glyph: '锋', name: '锋意', desc: '暴击伤害 +18%', apply() { trial.critMul += 0.18; } },
  { id: 'guard', tier: 'common', tag: '守心', glyph: '守', name: '守心', desc: '受到的伤害 -12%', apply() { trial.dmgTaken *= 0.88; } },
  { id: 'wind', tier: 'common', tag: '身法', glyph: '风', name: '听风', desc: '踏影无敌时间 +0.1 秒', apply() { trial.dashInvuln += 0.1; } },
  { id: 'thunder', tier: 'common', tag: '剑势', glyph: '雷', name: '引雷', desc: '剑气（Q）伤害 +35%', apply() { trial.qMul += 0.35; } },
  { id: 'siphon', tier: 'common', tag: '守心', glyph: '露', name: '饮露', desc: '每次击杀回复 4 点气血', apply() { trial.killHeal += 4; } },
  { id: 'combo', tier: 'common', tag: '剑势', glyph: '连', name: '连势', desc: '连斩第三段伤害 +25%', apply() { trial.combo3Mul += 0.25; } },
  /* 奇品：改打法，不再只加小倍率。 */
  {
    id: 'detonate', tier: 'rare', tag: '剑势', glyph: '爆', name: '引爆',
    desc: '连斩前两段攒剑意，第三段尽数引爆：每层伤害 +10%',
    apply() { trial.intent = Math.min(trial.intent, trial.intentMax); },
  },
  {
    id: 'shadow', tier: 'rare', tag: '身法', glyph: '影', name: '留锋',
    desc: '踏影在原地留一道剑影，半息后回斩周围敌人',
    apply() {},
  },
  {
    id: 'rainult', tier: 'rare', tag: '剑势', glyph: '雨', name: '化雨',
    desc: '剑意满时，R 万剑化为满天剑雨，覆盖面更广',
    apply() {},
  },
  {
    id: 'breaktide', tier: 'rare', tag: '守心', glyph: '荡', name: '余烬',
    desc: '破势时震开周围心魔，并回复 6 点气血',
    apply() {},
  },
  /* 故人约专属：完成对应条件后才进池。 */
  {
    id: 'stillwater', tier: 'rare', tag: '守心', glyph: '止', name: '静水', quest: 'noDash',
    desc: '不踏影时每秒回气 +2，受到的伤害 -15%',
    apply() {},
  },
  {
    id: 'rainbreak', tier: 'rare', tag: '剑势', glyph: '听', name: '听雨', quest: 'rainBreak',
    desc: '雨夜破势时回气 +10，并溅伤周围心魔',
    apply() {},
  },
  {
    id: 'bossbane', tier: 'rare', tag: '剑势', glyph: '相', name: '破相', quest: 'bossBreak',
    desc: '对首领伤害 +20%，破势削韧 +10',
    apply() {},
  },
];

/* 心魔签：入坪前抽一张，接了就加风险也加评分。 */
const PACTS = [
  { id: 'haste', name: '疾行签', tag: '险', desc: '心魔步速 +12%', mul: 1.15 },
  { id: 'frail', name: '薄命签', tag: '险', desc: '气血上限 -15%', mul: 1.15 },
  { id: 'rain', name: '雨夜签', tag: '险', desc: '雨夜提前落下', mul: 1.18 },
];

function hasBoon(id) {
  return trial.boons.some((b) => b.id === id);
}

function drawPact(rng = Math.random) {
  return PACTS[Math.min(PACTS.length - 1, Math.floor(rng() * PACTS.length))];
}

/* ------------------------------ 每日心魔 ------------------------------ */

const DAILY_KEY = 'lingxu.backhill.daily.v1';

function todayKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/* mulberry32：同一天进来，签、词条与敌人站位都从这里出。 */
function makeRng(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function trialRnd() {
  return trial.rng ? trial.rng() : Math.random();
}

function dayOffsetKey(offset) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return todayKey(d);
}

function readDailyStore() {
  try {
    const s = JSON.parse(localStorage.getItem(DAILY_KEY) || 'null');
    return s && typeof s === 'object' ? s : null;
  } catch {
    return null;
  }
}

function loadDaily() {
  const s = readDailyStore();
  const today = todayKey();
  if (s && s.date === today) {
    return {
      date: today,
      bestScore: Number(s.bestScore) || 0,
      bestRank: s.bestRank || '',
      bestTime: Number(s.bestTime) || 0,
      attempts: Number(s.attempts) || 0,
      streak: Number(s.streak) || 0,
      lastDay: s.lastDay || '',
    };
  }
  /* 换日：当天成绩归零；昨天来过才续上连续天数，断一天就重新计。 */
  const streak = s && s.lastDay === dayOffsetKey(-1) ? Number(s.streak) || 0 : 0;
  return {
    date: today,
    bestScore: 0,
    bestRank: '',
    bestTime: 0,
    attempts: 0,
    streak,
    lastDay: s?.lastDay || '',
  };
}

function saveDaily(score, secs) {
  const d = loadDaily();
  const today = todayKey();
  if (d.lastDay !== today) {
    d.streak = d.lastDay === dayOffsetKey(-1) ? (Number(d.streak) || 0) + 1 : 1;
    d.lastDay = today;
  }
  d.date = today;
  d.attempts += 1;
  if (score.total > d.bestScore) {
    d.bestScore = score.total;
    d.bestRank = score.rank;
    d.bestTime = +secs.toFixed(1);
  }
  try {
    localStorage.setItem(DAILY_KEY, JSON.stringify(d));
  } catch {}
  return d;
}

function updatePactPanel() {
  if (!pactOffer) return;
  if (pactKickerEl) {
    pactKickerEl.textContent = pactDaily
      ? '今 日 心 魔 · 一 日 一 局'
      : '入 坪 之 前 · 心 魔 递 签';
  }
  if (pactTitleEl) pactTitleEl.textContent = pactDaily ? '今 日 心 魔' : '心 魔 签';
  if (pactNameEl) pactNameEl.textContent = pactOffer.name;
  if (pactDescEl) {
    pactDescEl.textContent = pactOffer.desc + ` · 评分 ×${pactOffer.mul.toFixed(2)}`;
  }
  if (pactTagEl) pactTagEl.textContent = pactOffer.tag;
  if (pactDailyBtn) {
    pactDailyBtn.classList.toggle('on', pactDaily);
    pactDailyBtn.textContent = pactDaily ? '今日 · 已选' : '今日心魔';
  }
  if (pactDailyNoteEl) {
    const d = loadDaily();
    const best = d.bestScore ? `最高 ${d.bestScore} 分 · ${d.bestRank}` : '未试';
    const streak = d.streak ? `连续 ${d.streak} 天` : '今日首局';
    pactDailyNoteEl.innerHTML =
      `今日心魔 · <b>${best}</b> · ${streak} · 固定签与词条 · ${pactDaily ? '本局计入今日' : '按 3 切到今日'}`;
  }
}

function setPactDaily(on) {
  if (!pactOpen) return;
  pactDaily = !!on;
  if (pactDaily) {
    pactRng = makeRng(hashSeed('lingxu-daily-' + todayKey()));
    pactOffer = drawPact(pactRng);
  } else {
    pactRng = null;
    pactOffer = drawPact();
  }
  updatePactPanel();
  sfx('click');
}

function pickBoons() {
  const owned = new Set(trial.boons.map((b) => b.id));
  /* 故人约解锁的奇品只在完成对应条件后进池。 */
  const unlocked = BOONS.filter((b) => !b.quest || questsDone.has(b.quest));
  const left = unlocked.filter((b) => !owned.has(b.id));
  const pool = (left.length >= 3 ? left : unlocked).slice();
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(trialRnd() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const chosen = pool.slice(0, 3);
  /* 同标签保底：手里已有流派时，至少给一张能接上的牌。
   * 只换第三张，前两张仍保留随机性。 */
  const tags = new Set(trial.boons.map((b) => b.tag));
  if (tags.size && chosen.length === 3 && !chosen.some((b) => tags.has(b.tag))) {
    const swap = pool.slice(3).find((b) => tags.has(b.tag));
    if (swap) chosen[2] = swap;
  }
  return chosen;
}

function openBoonChoice() {
  if (!trial.active || trial.choosing) return;
  trial.choosing = true;
  trial.chooseAt = performance.now();
  trial.choices = pickBoons();
  keys.w = keys.a = keys.s = keys.d = keys.shift = false;
  boonCardsEl.innerHTML = '';
  trial.choices.forEach((b, i) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'bn-card' + (b.tier === 'rare' ? ' rare' : '');
    card.innerHTML =
      `<span class="bn-index">${i + 1}</span>` +
      `<span class="bn-meta"><i class="bn-tag">${b.tag}</i>` +
      `<i class="bn-tier ${b.tier}">${b.tier === 'rare' ? '奇品' : '凡品'}</i></span>` +
      `<span class="bn-glyph">${b.glyph}</span>` +
      `<span class="bn-name">${b.name}</span>` +
      `<span class="bn-desc">${b.desc}</span>`;
    card.addEventListener('click', () => pickBoon(i));
    boonCardsEl.appendChild(card);
  });
  boonEl.classList.add('show');
  boonEl.setAttribute('aria-hidden', 'false');
  sfx('omen', true);
}

function pickBoon(i) {
  if (!trial.choosing) return;
  const b = trial.choices && trial.choices[i];
  if (!b) return;
  b.apply();
  trial.boons.push(b);
  trial.bonusTime += performance.now() - trial.chooseAt;
  trial.choosing = false;
  trial.choices = null;
  boonEl.classList.remove('show');
  boonEl.setAttribute('aria-hidden', 'true');
  sfx('good', true);
  toast(`得「${b.name}」· ${b.desc}`);
  updateBoonChips();
  advanceWave();
}

function advanceWave() {
  trial.wave++;
  if (trial.wave >= trial.waves) {
    endTrial(true);
    return;
  }
  trial.hp = Math.min(trial.hpMax, trial.hp + 26);
  showTip(trial.wave === 1 ? '第二叠 · 心魔聚形' : '第三叠 · 无相剑影', 2.2);
  spawnWave(trial.wave);
  updateCombatUI();
}

function updateBoonChips() {
  if (!boonChipsEl) return;
  if (!trial.active || (!trial.boons.length && !trial.pact)) {
    boonChipsEl.classList.remove('show');
    return;
  }
  const items = trial.boons.map((b) => `<i>${b.name}</i>`);
  if (trial.pact) items.unshift(`<i class="pact">签 · ${trial.pact.name}</i>`);
  boonChipsEl.innerHTML = items.join('');
  boonChipsEl.classList.add('show');
}

/* 剑意层挂在识破下方：只有拿到「引爆」才出现，别让普通局多一条 HUD。 */
function updateIntentChip() {
  if (!intentChipEl) return;
  const show = trial.active && hasBoon('detonate') && trial.intent > 0;
  intentChipEl.classList.toggle('show', show);
  if (show && intentNEl) intentNEl.textContent = String(trial.intent);
}

/* 入坪前抽签：一张牌，接或不接。接了就按签上的风险开这一局。
 * daily=true 时用当天种子固定签与后续词条。 */
function requestTrial(daily = false) {
  if (
    trial.active || dialogueOpen || portalOpen || steleOpen || codexOpen ||
    trial.choosing || pactOpen || resultOpen
  ) return;
  if (!inTrialRange()) {
    toast('先走到试剑坪中央');
    return;
  }
  pactDaily = !!daily;
  pactRng = pactDaily ? makeRng(hashSeed('lingxu-daily-' + todayKey())) : null;
  pactOffer = drawPact(pactDaily ? pactRng : Math.random);
  pactOpen = true;
  keys.w = keys.a = keys.s = keys.d = keys.shift = false;
  updatePactPanel();
  pactEl?.classList.add('show');
  pactEl?.setAttribute('aria-hidden', 'false');
  sfx('omen', true);
}

function acceptPact(yes) {
  if (!pactOpen) return;
  const p = yes ? pactOffer : null;
  const daily = pactDaily;
  const rng = pactRng;
  pactOpen = false;
  pactOffer = null;
  pactDaily = false;
  pactRng = null;
  pactEl?.classList.remove('show');
  pactEl?.setAttribute('aria-hidden', 'true');
  startTrial(p, daily, rng);
}

/* 结算：用时 + 无伤 + 连斩，再乘天候与心魔签。印记仍只看用时。 */
function scoreRun(secs) {
  const timePart = Math.max(0, Math.round((120 - secs) * 8));
  const ratio = trial.hpMax ? clamp(trial.hp / trial.hpMax, 0, 1) : 1;
  const noHit = trial.hitsTaken === 0;
  const noHitPart = noHit ? 320 : Math.round(160 * ratio);
  const chainPart = Math.min(200, trial.chainMax * 20);
  const weatherMul = weatherMode === 'rain' ? 1.12 : 1;
  const pactMul = trial.pact ? trial.pact.mul : 1;
  const diff = DIFFS[difficulty] || DIFFS[1];
  const diffMul = diff.score;
  const mul = weatherMul * pactMul * diffMul;
  const total = Math.round((timePart + noHitPart + chainPart) * mul);
  let rank = 'C';
  let title = '再练一趟';
  if (total >= 1000) { rank = 'S'; title = '剑心通明'; }
  else if (total >= 780) { rank = 'A'; title = '心有锋芒'; }
  else if (total >= 560) { rank = 'B'; title = '初窥门径'; }
  return {
    secs, timePart, noHitPart, chainPart, noHit,
    chainMax: trial.chainMax, weatherMul, pactMul, diffMul,
    diffName: diff.name, mul, total, rank, title,
  };
}

function showResult(score, saved, daily = null) {
  if (!resultEl) return;
  resultOpen = true;
  keys.w = keys.a = keys.s = keys.d = keys.shift = false;
  if (rsLetterEl) rsLetterEl.textContent = score.rank;
  if (rsTitleEl) rsTitleEl.textContent = score.title;
  if (rsTotalEl) rsTotalEl.textContent = String(score.total);
  if (rsTimeSecEl) rsTimeSecEl.textContent = `${score.secs.toFixed(1)} 秒`;
  if (rsTimeEl) rsTimeEl.textContent = String(score.timePart);
  if (rsNohitEl) rsNohitEl.textContent = score.noHit ? '无伤 +320' : String(score.noHitPart);
  if (rsChainNEl) rsChainNEl.textContent = String(score.chainMax);
  if (rsChainEl) rsChainEl.textContent = String(score.chainPart);
  if (rsMulEl) rsMulEl.textContent = `×${score.mul.toFixed(2)}`;
  if (rsMulNoteEl) {
    const notes = [];
    if (score.weatherMul > 1) notes.push(`雨夜 ×${score.weatherMul.toFixed(2)}`);
    if (score.pactMul > 1) notes.push(`${trial.pact?.name || '心魔签'} ×${score.pactMul.toFixed(2)}`);
    if (score.diffMul !== 1) notes.push(`难度·${score.diffName} ×${score.diffMul.toFixed(2)}`);
    rsMulNoteEl.textContent = notes.length ? notes.join(' · ') : '无额外加成';
  }
  if (rsDailyEl) {
    rsDailyEl.textContent = daily
      ? `今日心魔 · 本局 ${score.total} 分 · 今日最高 ${daily.bestScore} 分（${daily.bestRank || '—'}）` +
        (daily.streak ? ` · 连续 ${daily.streak} 天` : '')
      : '';
  }
  if (rsTitlesEl) {
    const titles = QUESTS.filter((q) => questsDone.has(q.id)).map((q) => q.title);
    rsTitlesEl.textContent = titles.length ? `故人赠号 · ${titles.join(' · ')}` : '';
  }
  if (rsBestEl) {
    if (!saved || saved.first) rsBestEl.textContent = '首次留名 · 试剑碑记下这一笔';
    else if (saved.newBestScore) rsBestEl.textContent = `刷新最佳 · ${saved.bestScore} 分 · ${saved.bestRank}`;
    else rsBestEl.textContent = `最佳 ${saved.bestScore} 分 · ${saved.bestRank} · 本局 ${score.total} 分`;
  }
  resultEl.classList.add('show');
  resultEl.setAttribute('aria-hidden', 'false');
}

function closeResult() {
  if (!resultOpen) return;
  resultOpen = false;
  resultEl?.classList.remove('show');
  resultEl?.setAttribute('aria-hidden', 'true');
  sfx('click');
}

function inTrialRange() {
  return Math.hypot(player.position.x - trial.center.x, player.position.z - trial.center.z) < trial.radius + 1.6;
}

function addQi(v) {
  /* 雨夜是构筑条件，不只是画面：回气更快，换敌人也更凶。 */
  const gain = v > 0 && weatherMode === 'rain' ? v * 1.15 : v;
  trial.qi = clamp(trial.qi + gain, 0, trial.qiMax);
  if (trial.active) updateCombatUI();
}

function showTip(text, dur = 2.2, isCoach = false) {
  trial.tipText = text;
  trial.tipT = dur;
  combatTip.textContent = text;
  combatTip.classList.toggle('coach', !!isCoach);
  combatTip.classList.add('show');
}

function startTrial(pact = null, daily = false, rng = null) {
  if (pactOpen) return;
  if (resultOpen) closeResult();
  if (trial.active || dialogueOpen || portalOpen || steleOpen || codexOpen || trial.choosing) return;
  if (!inTrialRange()) {
    toast('先走到试剑坪中央');
    return;
  }
  trial.active = true;
  trial.wave = 0;
  sfx('open', true);
  trial.daily = !!daily;
  trial.dailySeed = daily ? hashSeed('lingxu-daily-' + todayKey()) : 0;
  trial.rng = daily ? (rng || makeRng(trial.dailySeed)) : null;
  trial.dashThisWave = false;
  trial.rainBreaks = 0;
  trial.bossBreaks = 0;
  trial.stillT = 0;
  trial.power = readOuterPower();
  trial.powerScale = Math.max(0.6, Math.min(1.8, trial.power / 60));
  trial.hpMax = Math.round(120 * (0.8 + 0.2 * trial.powerScale));
  trial.hp = trial.hpMax;
  /* 剑痕里的旧剑意会一直带到每一局：找到一处，起手多 6 点气。 */
  trial.qi = clamp((trial.cleared ? Math.max(trial.qi, 40) : 0) + scarsFound.size * 6, 0, trial.qiMax);
  trial.kills = 0;
  trial.downT = 0;
  trial.waveGap = 0;
  trial.startedAt = performance.now();
  /* 本轮词条与三选一状态归位 */
  trial.choosing = false;
  trial.choices = null;
  trial.boons = [];
  trial.bonusTime = 0;
  trial.aimT = 0;
  trial.cdScale = 1;
  trial.critMul = 1;
  trial.qMul = 1;
  trial.dmgTaken = 1;
  trial.qiKill = 0;
  trial.killHeal = 0;
  trial.combo3Mul = 1;
  trial.dashInvuln = 0;
  trial.perfectT = 0;
  trial.perfectCount = 0;
  trial.intent = 0;
  trial.shadows.length = 0;
  trial.hitsTaken = 0;
  trial.chain = 0;
  trial.chainMax = 0;
  trial.enemySpeed = 1;
  trial.scoreMul = 1;
  trial.pact = null;
  perfectChipEl?.classList.remove('show');
  updateIntentChip();
  for (const k of Object.keys(trial.cd)) trial.cd[k] = 0;
  /* 签上的代价在基础值落定后再扣，薄命签不会把上限越叠越低。 */
  if (pact) {
    trial.pact = pact;
    trial.scoreMul = pact.mul;
    if (pact.id === 'haste') trial.enemySpeed = 1.12;
    else if (pact.id === 'frail') {
      trial.hpMax = Math.max(70, Math.round(trial.hpMax * 0.85));
      trial.hp = trial.hpMax;
    } else if (pact.id === 'rain' && weatherMode !== 'rain') {
      applyWeather('rain');
    }
  }
  updateBoonChips();
  document.body.classList.add('combat');
  combatUI.classList.add('show');
  combatUI.setAttribute('aria-hidden', 'false');
  trial.ringMat.opacity = 0.42;
  trial.light.intensity = 16;
  setPrompt('');
  showTip(
    `试剑坪 · 三叠心魔 · 灵墟战力 ${trial.power} · 难度 ${DIFFS[difficulty].name}` +
      (weatherMode === 'rain' ? ' · 雨夜 · 心魔疾行' : '') +
      (trial.pact ? ` · 签 · ${trial.pact.name}` : '') +
      (trial.daily ? ' · 今日心魔' : ''),
    2.6
  );
  toast(trial.daily ? `今日心魔 · ${todayKey()} · 签与词条已定` : '心魔应念而来');
  /* 第一次入坪：等开场那句提示让位，再把三叠/择式/计时的规则说一遍。 */
  if (!trial.cleared) {
    setTimeout(() => {
      if (trial.active) showTip('三叠 · 每叠过后择一式 · 用时越短，印记越高', 3.8);
    }, 2900);
    setTimeout(() => {
      if (trial.active && !trial.choosing) showTip('敌起手将落时踏影 · 识破 · 削空韧条 · 破势', 3.6);
    }, 7000);
  }
  combatBlend = 0;
  drawSword();
  spawnWave(0);
  updateCombatUI();
  updateStatus();
}

function endTrial(win) {
  if (!trial.active) return;
  trial.active = false;
  trial.perfectT = 0;
  trial.shadows.length = 0;
  perfectChipEl?.classList.remove('show');
  trial.boundaryMat.opacity = 0;
  trial.light.intensity = 0;
  trial.ringMat.opacity = trial.cleared ? 0.3 : 0.16;
  document.body.classList.remove('combat');
  combatUI.classList.remove('show');
  combatUI.setAttribute('aria-hidden', 'true');
  clearEnemies();
  trial.pose = null;
  combatBlend = 0;
  sheatheSword();
  heroModel && (heroModel.rotation.y = 0);
  if (win) {
    trial.cleared = true;
    sfx('ascend', true);
    /* 选招停表的时间不算进成绩，别让“看词条”拖慢印记。 */
    const secs = (performance.now() - trial.startedAt - trial.bonusTime) / 1000;
    const score = scoreRun(secs);
    const saved = saveTrialProgress(secs, score);
    const daily = trial.daily ? saveDaily(score, secs) : null;
    /* 过了三叠就留一枚试剑坪印记：用时越短，折回主体的战力越多。 */
    const tMark = recordMark('trial', markFromTrial({ cleared: true, seconds: secs }));
    trial.hp = trial.hpMax;
    trial.qi = trial.qiMax;
    /* 试剑坪的战利品也挂进灵墟账：回秘境门口领，能在百宝阁折成灵石。 */
    try {
      queueOuterReward({
        victory: true,
        diff: { outer: { lingshi: 1, wu: 1 } },
        kills: trial.kills,
        items: lootFromKills({ victory: true, kills: trial.kills }),
      });
    } catch (e) {}
    /* 结算把“这一趟比上次如何”说清楚：首次留名、刷新、还是差几秒。 */
    let delta = ' · 首次留名';
    if (!saved.first) {
      const d = secs - saved.prevBest;
      delta =
        Math.abs(d) < 0.05
          ? ' · 与最佳持平'
          : d < 0
            ? ` · 比最佳快 ${(-d).toFixed(1)} 秒`
            : ` · 比最佳慢 ${d.toFixed(1)} 秒`;
    }
    const gained = tMark && tMark.gain > 0 ? ` · 新印 +${tMark.gain}` : '';
    const perfectStr = trial.perfectCount ? ` · 识破 ${trial.perfectCount}` : '';
    toast(
      `三叠已过 · 评级 ${score.rank} · ${score.total} 分 · 用时 ${secs.toFixed(1)} 秒${delta}${gained}${perfectStr}` +
        (tMark ? ` · 印记 ${tMark.marks.trial}/3 · 战力 +${tMark.bonus}` : '')
    );
    showTip(saved.improved && !saved.first ? '心魔散尽 · 再快一线' : '心魔散尽 · 试剑碑记下一笔', 3.4);
    showResult(score, saved, daily);
    addQi(0);
    refreshStele();
  } else {
    sfx('click');
  }
  trial.choosing = false;
  trial.choices = null;
  trial.aimT = 0;
  boonEl.classList.remove('show');
  boonEl.setAttribute('aria-hidden', 'true');
  updateBoonChips();
  updateIntentChip();
  updateStatus();
  updateCombatUI();
}

/* 心魔分工：同一套状态机，换的是距离、起手速度、受击方式。
 * 影是基准；蛛远跃近咬；盾正面减伤、韧高；引念者拉远放矢、召念影；
 * 首领三阶段，血线一过就换打法。 */
const ROLE_INFO = {
  shade: {
    name: '心魔·影',
    actor: 'shade',
    hpK: 1,
    speed: 1.12,
    poise: 46,
    poiseRegen: 16,
    guard: 0,
    scale: 1,
    tint: 0xa88080,
    reach: 3.05,
  },
  spider: {
    name: '蚀念蛛',
    actor: 'spider',
    hpK: 0.92,
    speed: 1.3,
    poise: 38,
    poiseRegen: 18,
    guard: 0,
    scale: 1,
    tint: 0xa88080,
    reach: 3.05,
  },
  guard: {
    name: '执盾影',
    actor: 'bone',
    hpK: 1.45,
    speed: 0.92,
    poise: 82,
    poiseRegen: 14,
    guard: 0.38,
    scale: 1.02,
    tint: 0xb8ad92,
    reach: 3.2,
  },
  caller: {
    name: '引念者',
    actor: 'shade',
    hpK: 1.05,
    speed: 1.02,
    poise: 54,
    poiseRegen: 16,
    guard: 0,
    scale: 0.98,
    tint: 0x8fa8b8,
    reach: 3.05,
  },
  boss: {
    name: '无相剑影',
    actor: 'boss',
    hpK: 1.55,
    speed: 1.0,
    poise: 170,
    poiseRegen: 20,
    guard: 0.12,
    scale: 1,
    tint: 0xc08f8f,
    reach: 3.3,
  },
  add: {
    name: '念影',
    actor: 'shade',
    hpK: 0.36,
    speed: 1.18,
    poise: 22,
    poiseRegen: 20,
    guard: 0,
    scale: 0.72,
    tint: 0x9a8a9a,
    reach: 3.0,
  },
};

const WAVE_RECIPES = [
  ['shade', 'shade'],
  ['guard', 'spider', 'shade'],
  ['boss', 'caller', 'shade'],
];

function spawnWave(index) {
  const hps = [90, 125, 160];
  const recipe = WAVE_RECIPES[index] || WAVE_RECIPES[0];
  const boss = index === trial.waves - 1;
  const n = recipe.length;
  const baseAngle = trialRnd() * Math.PI * 2;
  const diff = DIFFS[difficulty] || DIFFS[1];
  trial.dashThisWave = false;
  for (let i = 0; i < n; i++) {
    const role = recipe[i];
    const info = ROLE_INFO[role] || ROLE_INFO.shade;
    const a = baseAngle + (i / n) * Math.PI * 2;
    const r = role === 'caller' ? 4.4 : role === 'boss' ? 3.8 : 3.5;
    const hp = Math.round((hps[index] || 90) * info.hpK * (0.85 + 0.15 * trial.powerScale) * diff.hp);
    spawnEnemy(
      trial.center.x + Math.cos(a) * r,
      trial.center.z + Math.sin(a) * r,
      hp,
      info.actor,
      info.name,
      role
    );
  }
  sfx('omen');
  if (boss) showTip('第三叠 · 无相剑影', 2.4);
  else if (index > 0) showTip('第二叠 · 执盾与蚀念', 2.2);
  toast(index === 0 ? '第一叠 · 心魔二影' : index === 1 ? '第二叠 · 执盾与蚀念' : '第三叠 · 无相剑影');
  trial.waveGap = 0;
  updateStatus();
}

/* 心魔起手的地面预警：身前一块扇面 + 触及距离的细圈。
 * 用普通混合，白天石板上也看得见；挂在 holder 下，随敌人转向。 */
function makeEnemyTelegraph(reach) {
  const mat = new THREE.MeshBasicMaterial({
    color: 0xff4a32,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const group = new THREE.Group();
  const arcGeo = new THREE.RingGeometry(0.5, reach, 48, 1, -Math.PI / 2 - 0.95, 1.9);
  arcGeo.rotateX(-Math.PI / 2);
  const arc = new THREE.Mesh(arcGeo, mat);
  arc.position.y = 0.135;
  group.add(arc);
  /* 外圈只标触及距离，压得比扇面淡，三只心魔同时起手也不糊成一片。 */
  const rimMat = mat.clone();
  const rimGeo = new THREE.RingGeometry(reach - 0.07, reach, 64);
  rimGeo.rotateX(-Math.PI / 2);
  const rim = new THREE.Mesh(rimGeo, rimMat);
  rim.position.y = 0.136;
  group.add(rim);
  group.visible = false;
  return { group, mat, rimMat };
}

/* 蚀念蛛的落点：圈在玩家脚下亮起来，越接近落点越亮。 */
function makeLeapMark(color = 0xff6a4a) {
  const mat = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const mark = new THREE.Mesh(new THREE.RingGeometry(0.86, 1.08, 48), mat);
  mark.rotation.x = -Math.PI / 2;
  mark.position.y = 0.14;
  scene.add(mark);
  return mark;
}

function spawnEnemy(x, z, hp, actorKey, name, role = 'shade') {
  const info = ROLE_INFO[role] || ROLE_INFO.shade;
  const diff = DIFFS[difficulty] || DIFFS[1];
  const rr = trialRnd;
  const poise = Math.round((info.poise || 46) * diff.poise);
  const tint = info.tint == null ? 0xa88080 : info.tint;
  const fig = cloneActor(actorKey || 'shade', {
    tint,
    emissive: role === 'caller' ? 0x0a1a22 : role === 'guard' ? 0x1c1608 : 0x2a0303,
    glow: 0.5,
  });
  if (!fig) return null;
  const holder = new THREE.Group();
  holder.position.set(x, 0, z);
  holder.scale.setScalar(info.scale || 1);
  scene.add(holder);
  const body = new THREE.Group();
  holder.add(body);
  body.add(fig.root);

  /* 战斗里不投影（多影子会糊成一团），但脚下要有接触影：
   * 黄昏逆光时人和地面之间不留一条亮缝。 */
  const contact = addContactShadow(holder, role === 'boss' ? 1.56 : 1.32, role === 'boss' ? 0.38 : 0.32);
  /* 受击闪白 + 死亡溶解共用这批克隆材质：每个心魔自己一套，
   * 互不影响，也不会改到故人身上的同一份材质。 */
  const dissolve = { value: 0, seed: { value: rr() * 12.0 } };
  const hitMats = [];
  fig.root.traverse((o) => {
    if (!o.isMesh) return;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of mats) {
      if (!m) continue;
      addRim(m, role === 'boss' ? bossRimFx : foeRimFx, 'lx-rim-foe');
      if (m.isMeshStandardMaterial) {
        hitMats.push({
          mat: m,
          emissive: m.emissive ? m.emissive.clone() : null,
          intensity: m.emissiveIntensity == null ? 1 : m.emissiveIntensity,
        });
        addDissolve(m, dissolve);
      }
    }
  });

  const auraColor = role === 'caller' ? 0x5aa8c8 : role === 'guard' ? 0xd8b06a : 0xff5a4a;
  const aura = new THREE.Mesh(
    new THREE.RingGeometry(0.62, 0.98, 36),
    new THREE.MeshBasicMaterial({
      color: auraColor,
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  aura.rotation.x = -Math.PI / 2;
  aura.position.y = 0.05;
  holder.add(aura);

  const tele = makeEnemyTelegraph(info.reach || 3.05);
  holder.add(tele.group);

  const blade = makeSpiritBlade(role === 'caller' ? 0x7ad8f0 : 0xff6a5a, role === 'boss' ? 1.65 : 1.18);
  blade.position.set(0.5, Math.min(1.55, fig.height * 0.42), 0.12);
  blade.rotation.z = -0.62;
  holder.add(blade);

  /* 执盾影正面挂一块半透明盾面：不挡视线，但让人一眼知道该绕后。 */
  let shield = null;
  if (role === 'guard') {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xe0c07a,
      transparent: true,
      opacity: 0.26,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    shield = new THREE.Mesh(new THREE.CircleGeometry(0.52, 6), mat);
    shield.position.set(0, Math.min(1.45, fig.height * 0.42), 0.46);
    shield.rotation.z = Math.PI / 6;
    holder.add(shield);
  }

  const bar = document.createElement('div');
  bar.className = 'ebar role-' + role;
  bar.innerHTML =
    `<div class="eb-name">${name}</div>` +
    `<div class="eb-track"><i class="eb-fill"></i></div>` +
    `<div class="eb-poise"><i></i></div>`;
  enemyBarsEl.appendChild(bar);
  const fill = bar.querySelector('.eb-fill');
  const poiseFill = bar.querySelector('.eb-poise i');

  const e = {
    holder,
    body,
    fig,
    aura,
    blade,
    shield,
    telegraph: tele.group,
    teleMat: tele.mat,
    teleRimMat: tele.rimMat,
    bar,
    fill,
    poiseFill,
    name,
    actorKey,
    role,
    info,
    height: fig.height,
    barH: fig.height * (info.scale || 1) + 0.28,
    hp,
    hpMax: hp,
    speed: ((info.speed || 1.12) + trial.wave * 0.14) * diff.speed,
    state: 'chase',
    stateT: 0,
    cd: 0.7 + rr() * 0.9,
    alive: true,
    deadT: 0,
    flash: 0,
    hitMats,
    dissolve,
    contact,
    phase: rr() * 6.28,
    baseRotX: fig.root.rotation.x || 0,
    baseScale: info.scale || 1,
    /* 破势：受击削韧，停手一段时间后回满。 */
    poise,
    poiseMax: poise,
    poiseRegen: info.poiseRegen || 16,
    poiseT: 0,
    staggerT: 0,
    /* 角色独有：蛛的落点、引念者的召唤计时、首领的阶段与技能计时。 */
    leapMark: null,
    leapTx: 0,
    leapTz: 0,
    summonT: 4.5 + rr() * 2,
    blinkT: 5.5,
    rainT: 7.5,
    bossPhase: 1,
    phaseLock: 0,
    pairDone: false,
  };
  trial.enemies.push(e);
  updateEnemyBar(e);
  return e;
}

function clearEnemies() {
  for (const e of trial.enemies) {
    clearEnemyExtras(e);
    if (e.holder) scene.remove(e.holder);
    if (e.bar) e.bar.remove();
  }
  trial.enemies.length = 0;
  for (const v of trial.vfx) scene.remove(v.obj);
  trial.vfx.length = 0;
  for (const b of trial.bolts) scene.remove(b.sp);
  trial.bolts.length = 0;
  for (const s of trial.falling) {
    scene.remove(s.mesh);
    if (s.mark) scene.remove(s.mark);
  }
  trial.falling.length = 0;
  for (const n of trial.numbers) scene.remove(n.sp);
  trial.numbers.length = 0;
  for (const s of trial.shades) {
    scene.remove(s.fig);
    if (s.lane) scene.remove(s.lane);
  }
  trial.shades.length = 0;
}

function clearEnemyExtras(e) {
  if (e.leapMark) {
    scene.remove(e.leapMark);
    e.leapMark = null;
  }
}

function updateEnemyBar(e) {
  if (!e.alive) {
    e.bar.classList.remove('show');
    return;
  }
  e.fill.style.width = `${clamp((e.hp / e.hpMax) * 100, 0, 100)}%`;
  if (e.poiseFill) {
    e.poiseFill.style.width = `${clamp((e.poise / e.poiseMax) * 100, 0, 100)}%`;
  }
  e.bar.classList.toggle('broken', e.staggerT > 0);
}

/* ------------------------------ 玩家招式 ------------------------------ */

function fwdVec(out = new THREE.Vector3()) {
  return out.set(Math.sin(playerYaw), 0, Math.cos(playerYaw));
}

function skillDeny(id) {
  sfx('bad');
  const el = skillEls.get(id);
  if (!el) return;
  el.classList.remove('deny');
  void el.offsetWidth;
  el.classList.add('deny');
}

function canCast(id) {
  if (!trial.active || trial.downT > 0 || trial.choosing) return false;
  if (trial.cd[id] > 0) {
    skillDeny(id);
    return false;
  }
  if (id === 'R' && trial.qi < trial.qiMax) {
    showTip('剑意未满 · 再蓄一息', 1.2);
    skillDeny(id);
    return false;
  }
  return true;
}

/* 出刀软锁定：只掰朝向，不改移动。范围按招式实际触及距离给，
 * 身后和太远的目标不吸，避免抢玩家自己的方向。 */
function softAim(maxDist, maxAngle = Math.PI * 0.45, preferShades = false) {
  const pick = (x, z) => {
    const dx = x - player.position.x;
    const dz = z - player.position.z;
    const d = Math.hypot(dx, dz);
    if (d < 0.001 || d > maxDist) return null;
    let a = Math.atan2(dx, dz) - playerYaw;
    a = Math.atan2(Math.sin(a), Math.cos(a));
    if (Math.abs(a) > maxAngle) return null;
    return { yaw: Math.atan2(dx, dz), score: d * (1 + Math.abs(a) * 1.05) };
  };
  let best = null;
  let shadeBest = null;
  /* 剑影也是要打断的目标：Q 的软锁定不能只认首领。 */
  for (const s of trial.shades) {
    if (s.dead || s.state === 'dash') continue;
    const c = pick(s.fig.position.x, s.fig.position.z);
    if (c && (!shadeBest || c.score < shadeBest.score)) shadeBest = c;
  }
  /* 剑气优先锁剑影，其余招式仍旧先认真正的敌人。 */
  if (preferShades && shadeBest) best = shadeBest;
  if (!best) {
    for (const e of trial.enemies) {
      if (!e.alive) continue;
      const c = pick(e.holder.position.x, e.holder.position.z);
      if (c && (!best || c.score < best.score)) best = c;
    }
  }
  if (!best) best = shadeBest;
  if (!best) return false;
  playerYaw = best.yaw;
  trial.aimYaw = best.yaw;
  trial.aimT = 0.5;
  return true;
}

function updatePerfectChip() {
  if (!perfectChipEl) return;
  const on = trial.active && trial.perfectT > 0;
  perfectChipEl.classList.toggle('show', on);
  if (on && perfectFillEl) {
    perfectFillEl.style.width = `${clamp((trial.perfectT / trial.perfectMax) * 100, 0, 100)}%`;
  }
}

/* 在敌人起手将落未落的一瞬踏影：判定只看“正在起手”和剩余时间，
 * 不看玩家朝向，奖励的是读招而不是反应速度。 */
function tryPerfectDodge() {
  if (trial.perfectT > 0) return false;
  let best = null;
  for (const e of trial.enemies) {
    if (!e.alive || e.staggerT > 0) continue;
    const winding = e.state === 'windup' || e.state === 'leapWind';
    if (!winding) continue;
    const dx = e.holder.position.x - player.position.x;
    const dz = e.holder.position.z - player.position.z;
    const d = Math.hypot(dx, dz);
    if (d > (e.role === 'boss' ? 4.1 : 3.5)) continue;
    if (e.stateT > (e.role === 'boss' ? 0.42 : 0.36)) continue;
    if (!best || e.stateT < best.remain) best = { e, remain: e.stateT };
  }
  if (!best) return false;
  trial.perfectT = trial.perfectMax;
  trial.perfectCount++;
  const pos = new THREE.Vector3(player.position.x, 2.0, player.position.z);
  spawnDamage('识破', '#fff4d6', pos, 1.15);
  spawnRing(0xffe3a6, 0.4, 3.0, 0.34, new THREE.Vector3(player.position.x, 0.13, player.position.z));
  spawnBurst(new THREE.Vector3(player.position.x, 0.9, player.position.z), 0xffe3a6, 18);
  sfx('perfect', true);
  showTip('识破 · 下一式必中', 1.25);
  addQi(8);
  updatePerfectChip();
  return true;
}

function castSkill(id) {
  if (!canCast(id)) return;
  /* 识破窗口里出招：这一式必中要害，整段伤害都吃加成。 */
  let perfectStrike = false;
  if (id === 'J' || id === 'K' || id === 'Q' || id === 'F' || id === 'R') {
    if (trial.perfectT > 0) {
      perfectStrike = true;
      trial.perfectT = 0;
      updatePerfectChip();
    }
  }
  trial.cd[id] = trial.cdMax[id] * trial.cdScale;
  /* 识破后常是穿身而过：出招时自动回身找最近的敌人，奖励才落得到实处。 */
  if (perfectStrike) {
    let best = null;
    let bestD = Infinity;
    for (const e of trial.enemies) {
      if (!e.alive) continue;
      const d = Math.hypot(e.holder.position.x - player.position.x, e.holder.position.z - player.position.z);
      if (d < bestD) {
        bestD = d;
        best = e;
      }
    }
    if (best) {
      playerYaw = Math.atan2(best.holder.position.x - player.position.x, best.holder.position.z - player.position.z);
      player.rotation.y = playerYaw;
      trial.aimYaw = playerYaw;
      trial.aimT = 0.4;
    }
  }
  if (id === 'J' || id === 'K' || id === 'F' || id === 'Q') {
    softAim(id === 'J' ? 3.8 : id === 'K' ? 4.6 : id === 'F' ? 5.2 : 8.0, Math.PI * 0.45, id === 'Q');
  }
  /* 起手音：出招先给耳朵一个锚点，命中声再叠上去。 */
  if (id === 'K' || id === 'F') sfx('slash');
  else if (id === 'R' || id === 'Q') sfx('charge', id === 'R');
  else if (id === 'SPACE') sfx('dodge');
  else sfx('swing');
  const fwd = fwdVec();
  if (id === 'J') {
    const combo = trial.combo && trial.comboT > 0 ? (trial.combo % 3) + 1 : 1;
    trial.combo = combo;
    trial.comboT = 0.9;
    trial.chain = combo === 1 ? 1 : trial.chain + 1;
    trial.chainMax = Math.max(trial.chainMax, trial.chain);
    const detonate = hasBoon('detonate');
    const dmg = Math.round(
      (combo === 3 ? 26 : combo === 2 ? 18 : 14) *
        (0.9 + 0.1 * trial.powerScale) *
        (combo === 3 ? trial.combo3Mul : 1)
    );
    const dur = combo === 3 ? 0.5 : 0.36;
    const pose = { kind: 'J', combo, t: 0, dur, hitAt: dur * 0.42, fired: false, perfect: perfectStrike };
    pose.fire = () => {
      const rot = combo === 1 ? -0.42 : combo === 2 ? 0.46 : -1.05;
      const color = combo === 3 ? '#ffe3a6' : '#c8ecff';
      const scale = combo === 3 ? 1.55 : 1.18;
      const tip = new THREE.Vector3();
      currentSwordTip(tip);
      if (combo === 3) {
        /* 引爆：前两段攒的剑意在这里一次兑现，层数越高刀越重。 */
        const stacks = detonate ? trial.intent : 0;
        const hitDmg = Math.round(dmg * (1 + 0.1 * stacks));
        const hits = hitEnemies(3.0, 2.0, hitDmg, 2.6, {
          crit: true,
          poise: 20 + stacks * 2,
          perfect: pose.perfect,
        });
        if (detonate && hits) {
          trial.intent = 0;
          updateIntentChip();
          if (stacks) {
            spawnDamage(`剑意 ×${stacks}`, '#ffe3a6', new THREE.Vector3(player.position.x, 2.1, player.position.z), 1.05);
            spawnRing(0xffd27a, 0.45, 3.2 + stacks * 0.16, 0.24);
          }
        }
        spawnSlash(scale, color, rot, 0.98, { origin: tip.clone(), flat: true, spark: tip.clone() });
        spawnSlash(scale * 0.8, '#fff4d6', rot + 0.5, 0.86, { origin: tip.clone(), flat: true });
        sfx('slash', true);
        spawnRing(0xffd27a, 0.5, 3.4, 0.24);
        trial.shake = Math.max(trial.shake, 0.16);
        trial.hitStop = Math.max(trial.hitStop, 0.055);
      } else {
        const hits = hitEnemies(2.8, 1.9, dmg, 0.9, {
          crit: false,
          poise: combo === 2 ? 9 : 7,
          perfect: pose.perfect,
        });
        if (detonate && hits) {
          trial.intent = Math.min(trial.intentMax, trial.intent + 1);
          updateIntentChip();
        }
        spawnSlash(scale, color, rot, 0.86, { origin: tip.clone(), flat: true, spark: tip.clone() });
        spawnSlash(scale * 0.55, '#ffffff', rot + 0.36, 0.82, { origin: tip.clone(), flat: true });
      }
      velX += fwd.x * 2.1;
      velZ += fwd.z * 2.1;
      addQi(6);
    };
    trial.pose = pose;
  } else if (id === 'K') {
    const dur = 0.64;
    const pose = { kind: 'K', t: 0, dur, hitAt: dur * 0.52, fired: false, perfect: perfectStrike };
    pose.fire = () => {
      const tip = new THREE.Vector3();
      currentSwordTip(tip);
      hitEnemies(3.2, 2.5, 40 * trial.qMul, 3.4, {
        crit: true,
        poise: 34,
        perfect: pose.perfect,
        ignoreGuard: true,
      });
      spawnSlash(1.9, '#ffd27a', -0.12, 1.0, { origin: tip.clone(), flat: true, spark: tip.clone() });
      spawnSlash(1.3, '#fff4d6', 0.4, 0.9, { origin: tip.clone(), flat: true });
      spawnRing(0xffcf8a, 0.5, 4.4, 0.3, new THREE.Vector3(player.position.x, 0.13, player.position.z));
      spawnDust(new THREE.Vector3(player.position.x + fwd.x * 1.4, 0.1, player.position.z + fwd.z * 1.4), 18);
      trial.shake = Math.max(trial.shake, 0.34);
      trial.hitStop = Math.max(trial.hitStop, 0.085);
      addQi(10);
    };
    trial.pose = pose;
  } else if (id === 'Q') {
    const dur = 0.48;
    const pose = { kind: 'Q', t: 0, dur, hitAt: dur * 0.42, fired: false, perfect: perfectStrike };
    pose.fire = () => {
      sfx('charm', true);
      spawnBolt(fwd, 36, pose.perfect);
      const tip = new THREE.Vector3();
      currentSwordTip(tip);
      spawnSlash(1.35, '#9fe2ff', Math.PI * 0.5, 1.12, { origin: tip.clone(), flat: true, spark: tip.clone() });
      addQi(5);
    };
    trial.pose = pose;
  } else if (id === 'F') {
    const dur = 0.82;
    const pose = { kind: 'F', t: 0, dur, hitAt: dur * 0.38, fired: false, perfect: perfectStrike };
    pose.fire = () => {
      hitEnemies(3.6, Math.PI * 2, 28, 3.6, {
        crit: false,
        poise: 26,
        perfect: pose.perfect,
        ignoreGuard: true,
      });
      spawnRing(0xffd27a, 0.6, 5.0, 0.34, new THREE.Vector3(player.position.x, 0.13, player.position.z));
      const tip = new THREE.Vector3();
      currentSwordTip(tip);
      for (let i = 0; i < 3; i++) {
        spawnSlash(1.55 - i * 0.18, i === 0 ? '#ffe8b0' : '#c8ecff', -0.4 + i * 1.9, 0.92, {
          origin: new THREE.Vector3(player.position.x, 0.95 + i * 0.12, player.position.z),
          flat: true,
          spark: i === 0 ? tip.clone() : null,
        });
      }
      spawnBurst(new THREE.Vector3(player.position.x, 0.9, player.position.z), 0xffd27a, 22);
      trial.shake = Math.max(trial.shake, 0.2);
      addQi(12);
    };
    trial.pose = pose;
  } else if (id === 'R') {
    /* 化雨：满气时万剑散成雨，覆盖更宽，单落剑略轻。 */
    const rainUlt = hasBoon('rainult') && trial.qi >= trial.qiMax - 0.001;
    trial.qi = 0;
    const dur = 1.9;
    const pose = { kind: 'R', t: 0, dur, hitAt: dur * 0.66, fired: false, perfect: perfectStrike };
    pose.fire = () => {
      sfx('ascend', true);
      const tip = new THREE.Vector3();
      currentSwordTip(tip);
      spawnSlash(2.3, '#ffe3a6', 0, 1.0, { origin: tip.clone(), flat: true, spark: tip.clone() });
      spawnRing(0xffd27a, 0.8, 7.2, 0.55, new THREE.Vector3(trial.center.x, 0.13, trial.center.z));
      spawnDust(new THREE.Vector3(player.position.x, 0.1, player.position.z), 36);
      trial.shake = Math.max(trial.shake, 0.5);
      trial.hitStop = Math.max(trial.hitStop, 0.11);
      addQi(0);
    };
    trial.pose = pose;
    trial.shake = Math.max(trial.shake, 0.22);
    spawnUltimate(perfectStrike, rainUlt);
    if (rainUlt) {
      showTip('剑意化雨 · 满坪皆锋', 1.8);
      spawnRing(0xffe3a6, 0.6, 6.6, 0.55, new THREE.Vector3(trial.center.x, 0.13, trial.center.z));
    }
  } else if (id === 'SPACE') {
    const perfect = tryPerfectDodge();
    if (trial.active) trial.dashThisWave = true;
    trial.dashT = 0.2;
    trial.dashDir.copy(fwd);
    trial.invuln = 0.45 + trial.dashInvuln;
    trial.dashEmit = 0;
    trial.pose = { kind: 'D', t: 0, dur: 0.34 };
    spawnRing(perfect ? 0xffe3a6 : 0x9cc8ff, 0.4, perfect ? 2.6 : 1.8, perfect ? 0.3 : 0.2);
    spawnBurst(new THREE.Vector3(player.position.x, 0.9, player.position.z), perfect ? 0xffe3a6 : 0x9cc8ff, perfect ? 20 : 12);
    /* 留锋：踏影的落点埋一道剑影，半息后自己回斩。识破踏影留下的更重。 */
    if (hasBoon('shadow')) {
      trial.shadows.push({
        x: player.position.x,
        z: player.position.z,
        t: 0.5,
        r: perfect ? 3.0 : 2.4,
        dmg: Math.round((perfect ? 27 : 18) * (0.9 + 0.1 * trial.powerScale)),
        poise: perfect ? 18 : 12,
        perfect,
      });
      spawnRing(perfect ? 0xffe3a6 : 0x9cc8ff, 0.3, 1.2, 0.2, new THREE.Vector3(player.position.x, 0.13, player.position.z));
    }
    if (weatherMode === 'rain') {
      spawnSplash(player.position.x, player.position.z, groundSurfaceAt(player.position.x, player.position.z) === 'stone');
      spawnRipple(player.position.x, player.position.z, 1.2);
    }
  }
  updateCombatUI();
}

function currentSwordTip(out) {
  if (heroSword && heroSword.userData.inHand) {
    heroSword.updateWorldMatrix(true, true);
    out.set(0, heroSword.userData.tipLocal || 1.12, 0);
    heroSword.localToWorld(out);
  } else {
    fwdVec(out);
    out.multiplyScalar(1.2).add(player.position);
    out.y = 1.1;
  }
  return out;
}

function hitEnemies(range, arc, dmg, knock, opts = {}) {
  const fwd = fwdVec();
  /* 识破后的这一式：落刀瞬间再找一次最近的敌人，踏影穿身也能回身砍中。 */
  if (opts.perfect) {
    let best = null;
    let bestD = Infinity;
    for (const e of trial.enemies) {
      if (!e.alive) continue;
      const d = Math.hypot(e.holder.position.x - player.position.x, e.holder.position.z - player.position.z);
      if (d <= range + 0.6 && d < bestD) {
        bestD = d;
        best = e;
      }
    }
    if (best) {
      playerYaw = Math.atan2(best.holder.position.x - player.position.x, best.holder.position.z - player.position.z);
      player.rotation.y = playerYaw;
      fwdVec(fwd);
    }
  }
  let hits = 0;
  for (const e of trial.enemies) {
    if (!e.alive) continue;
    const dx = e.holder.position.x - player.position.x;
    const dz = e.holder.position.z - player.position.z;
    const d = Math.hypot(dx, dz);
    if (d > range || d < 0.001) continue;
    const dot = (dx * fwd.x + dz * fwd.z) / d;
    if (dot < Math.cos(arc / 2)) continue;
    damageEnemy(e, dmg, knock, dx / d, dz / d, opts);
    hits++;
  }
  if (hits) {
    trial.hitStop = Math.max(trial.hitStop, opts.crit ? 0.07 : 0.035);
    trial.shake = Math.max(trial.shake, opts.crit ? 0.22 : 0.1);
  }
  return hits;
}

/* 敌人正面朝向玩家的程度：1 是正对，-1 是背对。执盾影只挡正面。 */
function frontness(e) {
  const fx = Math.sin(e.holder.rotation.y);
  const fz = Math.cos(e.holder.rotation.y);
  const dx = player.position.x - e.holder.position.x;
  const dz = player.position.z - e.holder.position.z;
  const d = Math.hypot(dx, dz) || 1;
  return (dx * fx + dz * fz) / d;
}

function damagePoise(e, amount) {
  if (!e.alive || amount <= 0 || e.staggerT > 0) return false;
  e.poiseT = 1.6;
  e.poise -= amount;
  if (e.poise <= 0) {
    breakPoise(e);
    return true;
  }
  return false;
}

/* 韧条削空：短暂跪伏，期间吃伤害更多，也给玩家一个明确的追斩窗口。 */
function breakPoise(e) {
  const dur = e.role === 'boss' ? 0.75 : e.role === 'guard' ? 0.95 : 1.12;
  e.staggerT = dur;
  e.stateT = dur;
  e.state = 'stagger';
  e.poise = 0;
  e.poiseT = 0;
  e.cd = Math.max(e.cd, 0.55);
  e.telegraph.visible = false;
  if (e.leapMark) {
    scene.remove(e.leapMark);
    e.leapMark = null;
  }
  const pos = new THREE.Vector3(e.holder.position.x, 1.72, e.holder.position.z);
  spawnDamage('破势', '#ffe3a6', pos, 1.2);
  spawnBurst(pos, 0xffd27a, 20);
  spawnSparks(new THREE.Vector3(pos.x, 1.5, pos.z), '#ffe3a6', 18, { x: 0, z: 0 });
  spawnRing(0xffd27a, 0.5, 2.7, 0.32, new THREE.Vector3(pos.x, 0.13, pos.z));
  sfx('break', true, panAt(e.holder.position.x, e.holder.position.z));
  trial.shake = Math.max(trial.shake, 0.24);
  trial.hitStop = Math.max(trial.hitStop, 0.05);
  coach('break', '破势 · 心魔跪伏 · 此刻追斩伤害更高', 3.0);
  addQi(4);
  /* 故人约：首领破势两次、雨夜破势三次。 */
  if (trial.active) {
    if (e.role === 'boss') {
      trial.bossBreaks++;
      if (trial.bossBreaks >= 2) completeQuest('bossBreak');
    }
    if (weatherMode === 'rain') {
      trial.rainBreaks++;
      if (trial.rainBreaks >= 3) completeQuest('rainBreak');
      /* 听雨：雨夜破势多回一口气，并把雨意溅到周围。 */
      if (hasBoon('rainbreak')) {
        const bx = e.holder.position.x;
        const bz = e.holder.position.z;
        spawnRing(0x9cc8ff, 0.55, 3.8, 0.38, new THREE.Vector3(bx, 0.13, bz));
        for (const o of trial.enemies) {
          if (!o.alive || o === e) continue;
          const dx = o.holder.position.x - bx;
          const dz = o.holder.position.z - bz;
          const d = Math.hypot(dx, dz);
          if (d > 3.2) continue;
          const nx = d > 0.001 ? dx / d : 0;
          const nz = d > 0.001 ? dz / d : 0;
          damageEnemy(o, 20 * (0.9 + 0.1 * trial.powerScale), 1.4, nx, nz, { crit: false, poise: 0 });
        }
        addQi(10);
        spawnDamage('听雨', '#bfe8ff', new THREE.Vector3(player.position.x, 2.0, player.position.z), 0.95);
        updateCombatUI();
      }
    }
  }
  /* 余烬：破势本身变成一次小爆发，震开围上来的心魔并回一点血。 */
  if (hasBoon('breaktide')) {
    const bx = e.holder.position.x;
    const bz = e.holder.position.z;
    spawnRing(0xffd27a, 0.6, 4.2, 0.4, new THREE.Vector3(bx, 0.13, bz));
    for (const o of trial.enemies) {
      if (!o.alive || o === e) continue;
      const dx = o.holder.position.x - bx;
      const dz = o.holder.position.z - bz;
      const d = Math.hypot(dx, dz);
      if (d > 3.4) continue;
      const nx = d > 0.001 ? dx / d : 0;
      const nz = d > 0.001 ? dz / d : 0;
      damageEnemy(o, 18 * (0.9 + 0.1 * trial.powerScale), 1.8, nx, nz, { crit: false, poise: 0 });
    }
    trial.hp = Math.min(trial.hpMax, trial.hp + 6);
    addQi(2);
    spawnDamage('余烬 +6', '#bfe8ff', new THREE.Vector3(player.position.x, 1.9, player.position.z), 0.95);
    updateCombatUI();
  }
  updateEnemyBar(e);
}

function damageEnemy(e, dmg, knock, nx, nz, opts = {}) {
  if (!e.alive) return;
  const perfect = !!opts.perfect;
  const ignoreGuard = perfect || !!opts.ignoreGuard;
  const blocked =
    (e.info?.guard || 0) > 0 && !ignoreGuard && e.staggerT <= 0 && frontness(e) > 0.15;
  let mul = 0.92 + Math.random() * 0.16;
  if (blocked) mul *= 1 - e.info.guard;
  if (perfect) mul *= 1.35;
  if (e.staggerT > 0) mul *= 1.3;
  if (e.role === 'boss' && hasBoon('bossbane')) mul *= 1.2;
  const crit = !!opts.crit || perfect;
  const amount = Math.round(dmg * mul * (crit ? trial.critMul : 1));
  const pan = panAt(e.holder.position.x, e.holder.position.z);
  if (blocked) sfx('block', false, pan);
  else sfx('hit', !!crit, pan);
  e.hp -= amount;
  e.flash = 0.16;
  /* 刀势带镜头：命中越重，镜头沿出手方向顶得越明显；格挡只给一点。 */
  addCamKick(nx, nz, blocked ? 0.035 : perfect ? 0.15 : crit ? 0.115 : 0.075);
  e.holder.position.x += nx * knock;
  e.holder.position.z += nz * knock;
  e.holder.position.x = clamp(e.holder.position.x, trial.center.x - trial.radius + 0.6, trial.center.x + trial.radius - 0.6);
  e.holder.position.z = clamp(e.holder.position.z, trial.center.z - trial.radius + 0.6, trial.center.z + trial.radius - 0.6);
  const p = new THREE.Vector3(e.holder.position.x, 1.55, e.holder.position.z);
  if (blocked) {
    spawnDamage(`挡 ${amount}`, '#cfe0d8', p, 0.95);
  } else {
    spawnDamage(String(amount), perfect ? '#fff4d6' : crit ? '#ffe08a' : '#ffd4c2', p, perfect ? 1.35 : crit ? 1.25 : 1);
  }
  spawnBurst(p, perfect ? 0xfff4d6 : crit ? 0xffd27a : 0x9cc8ff, perfect ? 22 : crit ? 16 : 10);
  const hp = new THREE.Vector3(e.holder.position.x, 1.1 + Math.random() * 0.4, e.holder.position.z);
  spawnSparks(hp, blocked ? '#e8e2c8' : crit ? '#ffd27a' : '#bfe9ff', crit ? 20 : 10, { x: nx, z: nz });
  spawnCutFlash(hp, perfect ? '#fff4d6' : crit ? '#fff1c4' : '#e8f8ff', perfect ? 2.8 : crit ? 2.4 : 1.7, Math.random() * 3.14);
  if (opts.poise) {
    const bane = e.role === 'boss' && hasBoon('bossbane') ? 10 : 0;
    damagePoise(e, (opts.poise + bane) * (perfect ? 1.7 : 1));
  }
  if (e.hp > 0 && e.role === 'boss') checkBossPhase(e);
  addQi(blocked ? 0 : 1 + (perfect ? 3 : 0));
  updateEnemyBar(e);
  if (e.hp <= 0) {
    killEnemy(e, nx, nz);
  }
}

function killEnemy(e, nx = 0, nz = 0) {
  if (!e.alive) return;
  e.alive = false;
  addCamKick(nx, nz, 0.16);
  e.deadT = 0;
  clearEnemyExtras(e);
  if (e.telegraph) e.telegraph.visible = false;
  e.bar.classList.remove('show');
  e.bar.classList.remove('broken');
  trial.kills++;
  if (e.role === 'boss') {
    fadeShades();
    showTip('无相剑影 · 三相俱破', 1.8);
  }
  sfx('down', true, panAt(e.holder.position.x, e.holder.position.z));
  const p = new THREE.Vector3(e.holder.position.x, 1.0, e.holder.position.z);
  spawnBurst(p, 0xff7a5a, 24);
  spawnSparks(new THREE.Vector3(p.x, 1.4, p.z), '#ff9a7a', 26, { x: 0, z: 0 });
  spawnDust(p, 12);
  spawnRing(0xff8a6a, 0.5, 3.2, 0.3, new THREE.Vector3(p.x, 0.13, p.z));
  /* 身体化灰时从地面升起一簇余烬，接住闪白之后的收势。 */
  spawnEmbers(new THREE.Vector3(p.x, 0.55, p.z), 14);
  spawnQiOrb(e.holder.position);
  trial.shake = Math.max(trial.shake, 0.18);
  /* 雨夜心魔更凶，但斩掉它回的气也更多：风险与收益一起抬。 */
  addQi((trial.empowered ? 18 : 10) + (weatherMode === 'rain' ? 3 : 0) + trial.qiKill);
  if (trial.killHeal) {
    trial.hp = Math.min(trial.hpMax, trial.hp + trial.killHeal);
    updateCombatUI();
  }
}

/* 听者是相机：把世界坐标投到相机的右向量上，得到 -1..1 的声像。 */
function panAt(x, z, amount = 0.72) {
  const dx = x - camera.position.x;
  const dz = z - camera.position.z;
  const d = Math.hypot(dx, dz);
  if (d < 0.001) return 0;
  const p = (dx * Math.cos(camYaw) - dz * Math.sin(camYaw)) / d;
  return clamp(p, -1, 1) * amount;
}

let hurtDirTimer = 0;
/* 受击方向贴在屏幕边缘：前方在上、后方在下，左右跟着相机右向量。
 * 只给方位感，不画箭头，免得和血条抢注意力。 */
function flashHurtDir(x, z) {
  if (!hurtDirEl) return;
  const dx = x - camera.position.x;
  const dz = z - camera.position.z;
  const d = Math.hypot(dx, dz);
  if (d < 0.001) return;
  const fx = -Math.sin(camYaw);
  const fz = -Math.cos(camYaw);
  const rx = Math.cos(camYaw);
  const rz = -Math.sin(camYaw);
  const fwd = (dx * fx + dz * fz) / d;
  const right = (dx * rx + dz * rz) / d;
  const ang = Math.atan2(right, fwd);
  const px = 50 + Math.sin(ang) * 54;
  const py = 50 - Math.cos(ang) * 54;
  hurtDirEl.style.setProperty('--hx', px.toFixed(1) + '%');
  hurtDirEl.style.setProperty('--hy', py.toFixed(1) + '%');
  hurtDirEl.classList.add('show');
  clearTimeout(hurtDirTimer);
  hurtDirTimer = setTimeout(() => hurtDirEl.classList.remove('show'), 420);
}

/* 残血：血量低于 36% 开始压边，越低越红、心跳越快。
 * dangerLevel 是平滑后的 0..1，dangerPhase 只负责脉冲相位。 */
let dangerLevel = 0;
let dangerPhase = 0;
let heartT = 0.9;
function updateDanger(dt) {
  const on = trial.active && !resultOpen && trial.downT <= 0 && trial.hp > 0;
  const frac = trial.hpMax > 0 ? trial.hp / trial.hpMax : 1;
  const target = on ? clamp((0.36 - frac) / 0.3, 0, 1) : 0;
  dangerLevel += (target - dangerLevel) * (1 - Math.exp(-4.2 * dt));
  if (dangerLevel < 0.003) dangerLevel = 0;
  if (!dangerEl) return;
  if (dangerLevel > 0.01) {
    dangerPhase += dt * (0.85 + dangerLevel * 1.5);
    const pulse = 0.5 + 0.5 * Math.sin(dangerPhase * Math.PI * 2);
    /* 收缩期比舒张期短：幂次把正弦压成“一下重、一下轻”。 */
    const shape = Math.pow(pulse, 1.8);
    dangerEl.style.opacity = (dangerLevel * (0.12 + 0.5 * shape)).toFixed(3);
    heartT -= dt;
    if (heartT <= 0) {
      heartT = 1.02 - dangerLevel * 0.4;
      sfx('heart', true, 0);
    }
    if (vitalsEl) vitalsEl.classList.add('danger');
  } else {
    dangerEl.style.opacity = '0';
    if (vitalsEl) vitalsEl.classList.remove('danger');
    heartT = 0.9;
  }
}

/* 方向性镜头冲击：比随机震屏更“有来向”。
 * 命中时镜头沿刀势轻轻一顶，受伤时朝远离伤害源的方向退半步，指数回弹。 */
const camKick = { x: 0, z: 0, k: 0 };
function addCamKick(dx, dz, amount) {
  const d = Math.hypot(dx, dz);
  if (d < 0.0001 || amount <= 0) return;
  const nx = dx / d;
  const nz = dz / d;
  /* 和现有冲量按向量叠加，连续命中不会互相抵消。 */
  const cx = camKick.x * camKick.k + nx * amount;
  const cz = camKick.z * camKick.k + nz * amount;
  const ck = Math.hypot(cx, cz);
  camKick.x = cx / ck;
  camKick.z = cz / ck;
  camKick.k = Math.min(0.36, ck);
}
function stepCamKick(dt) {
  if (camKick.k <= 0.0005) {
    camKick.k = 0;
    return;
  }
  camKick.k *= Math.exp(-9 * dt);
  if (camKick.k < 0.0005) camKick.k = 0;
}

function damagePlayer(amount, from = null) {
  if (!trial.active || trial.downT > 0) return;
  if (trial.invuln > 0) {
    spawnDamage('闪', '#bfe8ff', new THREE.Vector3(player.position.x, 1.8, player.position.z), 0.9);
    return;
  }
  const diff = DIFFS[difficulty] || DIFFS[1];
  const still = hasBoon('stillwater') && trial.dashT <= 0 ? 0.85 : 1;
  const dmg = Math.round(amount * (0.9 + Math.random() * 0.2) * trial.dmgTaken * diff.dmg * still);
  sfx('hurt', true, from ? panAt(from.x, from.z) : 0);
  if (from) {
    flashHurtDir(from.x, from.z);
    /* 镜头朝远离伤害源的方向退半步，来向比纯随机震屏更清楚。 */
    addCamKick(player.position.x - from.x, player.position.z - from.z, 0.2);
  }
  trial.hp = Math.max(0, trial.hp - dmg);
  trial.hitsTaken++;
  trial.shake = Math.max(trial.shake, 0.34);
  trial.hitStop = Math.max(trial.hitStop, 0.05);
  hurtEl.classList.add('show');
  setTimeout(() => hurtEl.classList.remove('show'), 160);
  spawnDamage(`-${dmg}`, '#ff8f7a', new THREE.Vector3(player.position.x, 1.8, player.position.z), 1.1);
  spawnBurst(new THREE.Vector3(player.position.x, 1.2, player.position.z), 0xff5a4a, 10);
  updateCombatUI();
  if (trial.hp <= 0) {
    trial.downT = 1.7;
    showTip('剑心受创 · 心魔散去', 1.8);
    for (const e of trial.enemies) {
      e.alive = false;
      e.bar.classList.remove('show');
      e.deadT = 0;
    }
    toast('剑心未折 · 回坪再试');
  }
}

/* ------------------------------ 特效 ------------------------------ */

const slashTextures = new Map();
function slashTexture(color) {
  if (slashTextures.has(color)) return slashTextures.get(color);
  const tex = canvasTexture(512, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.translate(w / 2, h / 2);
    g.lineCap = 'round';
    /* 由外到内叠三层：外层是扩散的辉光，中层是剑气，内层是高亮刃线。
     * 每一层再拆成小段，两头渐隐，弧线才不是一根均匀的圆环。 */
    const layers = [
      { r: w * 0.34, lw: 26, a: 0.18, blur: 34, span: [-2.32, -0.12] },
      { r: w * 0.315, lw: 14, a: 0.55, blur: 20, span: [-2.28, -0.16] },
      { r: w * 0.3, lw: 4, a: 1, blur: 12, span: [-2.2, -0.24] },
    ];
    for (const L of layers) {
      const steps = 34;
      for (let i = 0; i < steps; i++) {
        const t0 = i / steps;
        const t1 = (i + 1.02) / steps;
        const fade = Math.sin(Math.PI * t0) ** 0.65;
        const a0 = L.span[0] + (L.span[1] - L.span[0]) * t0;
        const a1 = L.span[0] + (L.span[1] - L.span[0]) * t1;
        g.beginPath();
        g.arc(0, 0, L.r + Math.sin(t0 * Math.PI) * 8, a0, a1);
        g.strokeStyle = color;
        g.globalAlpha = L.a * fade;
        g.lineWidth = L.lw * (0.55 + 0.45 * fade);
        g.shadowColor = color;
        g.shadowBlur = L.blur;
        g.stroke();
      }
    }
    g.globalAlpha = 1;
  });
  slashTextures.set(color, tex);
  return tex;
}

const cutTex = (() =>
  canvasTexture(256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const gr = g.createLinearGradient(0, 0, w, 0);
    gr.addColorStop(0, 'rgba(255,255,255,0)');
    gr.addColorStop(0.18, 'rgba(255,255,255,.8)');
    gr.addColorStop(0.5, 'rgba(255,255,255,1)');
    gr.addColorStop(0.82, 'rgba(255,255,255,.8)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    g.fillRect(0, h * 0.42, w, h * 0.16);
    g.globalAlpha = 0.5;
    g.filter = 'blur(6px)';
    g.fillRect(0, h * 0.35, w, h * 0.3);
  }, { w: 256, h: 48 }))();

function spawnSlash(scale = 1, color = '#bfe8ff', rot = -0.5, y = 0.9, opts = {}) {
  const fwd = fwdVec();
  const origin = opts.origin
    ? opts.origin.clone()
    : new THREE.Vector3(player.position.x + fwd.x * 1.05, y, player.position.z + fwd.z * 1.05);
  const sp = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: slashTexture(color),
      transparent: true,
      depthWrite: false,
      depthTest: true,
      blending: THREE.AdditiveBlending,
      opacity: 1,
    })
  );
  sp.position.copy(origin);
  sp.material.rotation = rot;
  sp.scale.setScalar(2.9 * scale);
  scene.add(sp);
  trial.vfx.push({ kind: 'slash', obj: sp, t: 0, life: 0.3, base: 2.9 * scale, rot, spin: opts.spin ?? 1.2, y: sp.position.y });

  /* 内层高亮刃线：跟着主弧一起扫过去，中间才有“刀口”的亮度。 */
  const core = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: slashTexture('#ffffff'),
      transparent: true,
      depthWrite: false,
      depthTest: true,
      blending: THREE.AdditiveBlending,
      opacity: 0.85,
    })
  );
  core.position.copy(origin);
  core.position.y += 0.015;
  core.material.rotation = rot + 0.04;
  core.scale.setScalar(1.55 * scale);
  scene.add(core);
  trial.vfx.push({ kind: 'slash', obj: core, t: 0, life: 0.2, base: 1.55 * scale, rot: rot + 0.04, spin: (opts.spin ?? 1.2) * 1.15, y: core.position.y });

  if (opts.spark) {
    spawnSparks(opts.spark, color, 16);
    spawnCutFlash(opts.spark, '#ffffff', 2.2 * scale, rot);
  }
}

function spawnCutFlash(pos, color, size, rot) {
  const sp = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: cutTex,
      color,
      transparent: true,
      depthWrite: false,
      depthTest: true,
      blending: THREE.AdditiveBlending,
      opacity: 0.95,
    })
  );
  sp.position.copy(pos);
  sp.material.rotation = rot - 1.57;
  sp.scale.set(size, size * 0.28, 1);
  scene.add(sp);
  trial.vfx.push({ kind: 'cut', obj: sp, t: 0, life: 0.17, baseX: size, baseY: size * 0.28, rot });
}

function spawnRing(color, r0, r1, life, pos) {
  const mat = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.72, 1, 64), mat);
  ring.rotation.x = -Math.PI / 2;
  const at = pos || player.position;
  ring.position.set(at.x, 0.12, at.z);
  ring.scale.setScalar(r0);
  scene.add(ring);
  trial.vfx.push({ kind: 'ring', obj: ring, t: 0, life, from: r0, to: r1 });
}

function spawnSparks(pos, color, n, dir) {
  const geo = new THREE.BufferGeometry();
  const arr = [];
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const b = Math.random() * Math.PI - Math.PI / 2;
    const s = 3.5 + Math.random() * 7.5;
    let vx = Math.cos(a) * Math.cos(b) * s;
    let vy = Math.abs(Math.sin(b)) * s * 0.9 + 1.4;
    let vz = Math.sin(a) * Math.cos(b) * s;
    if (dir) {
      vx += dir.x * 3.2;
      vz += dir.z * 3.2;
    }
    arr.push(vx, vy, vz);
  }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(new Array(n * 3).fill(0), 3));
  const mat = new THREE.PointsMaterial({
    map: sparkSprite(),
    color,
    size: 0.14,
    transparent: true,
    opacity: 1,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });
  const pts = new THREE.Points(geo, mat);
  pts.position.copy(pos);
  scene.add(pts);
  trial.vfx.push({ kind: 'spark', obj: pts, t: 0, life: 0.42, vel: arr });
}

function spawnDust(pos, n) {
  const geo = new THREE.BufferGeometry();
  const arr = [];
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const s = 0.7 + Math.random() * 2.1;
    arr.push(Math.cos(a) * s, 0.25 + Math.random() * 1.1, Math.sin(a) * s);
  }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(new Array(n * 3).fill(0), 3));
  const mat = new THREE.PointsMaterial({
    map: sparkSprite(),
    color: 0xb7aa92,
    size: 0.24,
    transparent: true,
    opacity: 0.5,
    depthWrite: false,
    sizeAttenuation: true,
  });
  const pts = new THREE.Points(geo, mat);
  pts.position.copy(pos);
  scene.add(pts);
  trial.vfx.push({ kind: 'dust', obj: pts, t: 0, life: 0.85, vel: arr });
}

/* 雨天地面的两种反馈：脚下溅起的水珠，和石板上扩开的一圈涟漪。 */
function spawnSplash(x, z, onStone) {
  rainSplashCount++;
  const n = onStone ? 14 : 8;
  const geo = new THREE.BufferGeometry();
  const arr = [];
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const s = 0.6 + Math.random() * 1.8;
    arr.push(Math.cos(a) * s, 1.0 + Math.random() * 2.2, Math.sin(a) * s);
  }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(new Array(n * 3).fill(0), 3));
  const mat = new THREE.PointsMaterial({
    map: sparkSprite(),
    color: onStone ? 0xd9efff : 0xcfe8d8,
    size: onStone ? 0.13 : 0.1,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });
  const pts = new THREE.Points(geo, mat);
  pts.position.set(x, 0.075, z);
  scene.add(pts);
  trial.vfx.push({ kind: 'splash', obj: pts, t: 0, life: 0.45, vel: arr, grav: 12 });
}

function spawnRipple(x, z, size = 1) {
  rainRippleCount++;
  const mat = new THREE.MeshBasicMaterial({
    color: 0xaedcf2,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.72, 1, 32), mat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(x, 0.07, z);
  ring.scale.setScalar(0.08 * size);
  scene.add(ring);
  trial.vfx.push({
    kind: 'ripple',
    obj: ring,
    t: 0,
    life: 0.62,
    from: 0.08 * size,
    to: 0.55 * size,
  });
}

/* 粒子贴图：不加贴图的 Points 会渲染成硬边方块，被 bloom 一放格外扎眼。
 * 这里共用一张 64px 的径向柔光，中心偏白、边缘透明，叠色后就是一团光点。 */
let sparkTex = null;
function sparkSprite() {
  if (sparkTex) return sparkTex;
  sparkTex = canvasTexture(64, (g, w) => {
    const r = w / 2;
    const grd = g.createRadialGradient(r, r, 0, r, r, r);
    grd.addColorStop(0, 'rgba(255, 252, 236, 1)');
    grd.addColorStop(0.3, 'rgba(255, 214, 160, .92)');
    grd.addColorStop(0.62, 'rgba(255, 160, 100, .34)');
    grd.addColorStop(1, 'rgba(255, 120, 60, 0)');
    g.fillStyle = grd;
    g.fillRect(0, 0, w, w);
  });
  sparkTex.minFilter = THREE.LinearFilter;
  sparkTex.generateMipmaps = false;
  return sparkTex;
}

function spawnBurst(pos, color, n) {
  const geo = new THREE.BufferGeometry();
  const arr = [];
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const b = Math.random() * Math.PI - Math.PI / 2;
    const s = 2.2 + Math.random() * 4.4;
    arr.push(Math.cos(a) * Math.cos(b) * s, Math.sin(b) * s + 1.2, Math.sin(a) * Math.cos(b) * s);
  }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
  const mat = new THREE.PointsMaterial({
    color,
    size: 0.16,
    map: sparkSprite(),
    transparent: true,
    opacity: 1,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });
  const pts = new THREE.Points(geo, mat);
  pts.position.copy(pos);
  scene.add(pts);
  trial.vfx.push({ kind: 'burst', obj: pts, t: 0, life: 0.5, vel: arr });
}

/* 心魔化灰：一簇慢慢上浮、越升越快的余烬。
 * 和爆点用的 burst 不同，这里不往下掉，只负责把视线从尸体引向夜空。 */
let emberCount = 0;
function spawnEmbers(pos, n = 14) {
  emberCount += n;
  const geo = new THREE.BufferGeometry();
  const arr = [];
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 0.12 + Math.random() * 0.42;
    arr.push(Math.cos(a) * r, 0.35 + Math.random() * 0.9, Math.sin(a) * r);
  }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(new Array(n * 3).fill(0), 3));
  const mat = new THREE.PointsMaterial({
    color: 0xff9457,
    size: 0.13,
    map: sparkSprite(),
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });
  const pts = new THREE.Points(geo, mat);
  pts.position.copy(pos);
  scene.add(pts);
  trial.vfx.push({ kind: 'ember', obj: pts, t: 0, life: 1.15, vel: arr });
}

function spawnDamage(text, color, pos, scale) {
  const c = document.createElement('canvas');
  c.width = 192;
  c.height = 96;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 192, 96);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `600 ${text.length > 2 ? 44 : 56}px "PingFang SC", sans-serif`;
  g.lineWidth = 8;
  g.strokeStyle = 'rgba(0,0,0,.85)';
  g.strokeText(text, 96, 46);
  g.fillStyle = color;
  g.shadowColor = color;
  g.shadowBlur = 16;
  g.fillText(text, 96, 46);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false })
  );
  sp.position.copy(pos);
  sp.scale.set(0.96 * scale, 0.48 * scale, 1);
  sp.renderOrder = 31;
  scene.add(sp);
  trial.numbers.push({ sp, t: 0, life: 0.9, vy: 1.3 });
}

function spawnQiOrb(pos) {
  const sp = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTexture(),
      color: 0x9cc8ff,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  sp.position.set(pos.x, 1.1, pos.z);
  sp.scale.setScalar(0.5);
  scene.add(sp);
  trial.vfx.push({ kind: 'orb', obj: sp, t: 0, life: 0.75 });
}

const boltTex = (() => {
  const tex = canvasTexture(128, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, 'rgba(190,235,255,0)');
    gr.addColorStop(0.2, 'rgba(190,235,255,.9)');
    gr.addColorStop(0.7, 'rgba(120,200,255,.95)');
    gr.addColorStop(1, 'rgba(120,200,255,0)');
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(w / 2 - 9, h * 0.06);
    g.lineTo(w / 2 + 9, h * 0.06);
    g.lineTo(w / 2 + 4, h * 0.92);
    g.lineTo(w / 2, h);
    g.lineTo(w / 2 - 4, h * 0.92);
    g.closePath();
    g.fill();
  });
  return tex;
})();

function spawnBolt(fwd, dmg, perfect = false) {
  let fx = fwd.x;
  let fz = fwd.z;
  if (perfect) {
    let best = null;
    let bestD = Infinity;
    for (const e of trial.enemies) {
      if (!e.alive) continue;
      const d = Math.hypot(e.holder.position.x - player.position.x, e.holder.position.z - player.position.z);
      if (d < 10 && d < bestD) {
        bestD = d;
        best = e;
      }
    }
    if (best) {
      const dx = best.holder.position.x - player.position.x;
      const dz = best.holder.position.z - player.position.z;
      const d = Math.hypot(dx, dz) || 1;
      fx = dx / d;
      fz = dz / d;
    }
  }
  const sp = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: boltTex,
      color: perfect ? 0xffe3a6 : 0xbfe8ff,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTexture(),
      color: perfect ? 0xffd27a : 0x8fd6ff,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  glow.scale.set(1.6, 3.6, 1);
  sp.add(glow);
  sp.position.copy(player.position);
  sp.position.x += fx * 0.9;
  sp.position.z += fz * 0.9;
  sp.position.y = 1.18;
  sp.scale.set(0.7, 2.6, 1);
  scene.add(sp);
  trial.bolts.push({
    sp,
    glow,
    vx: fx * 16,
    vz: fz * 16,
    dmg,
    perfect,
    poise: 14,
    t: 0,
    life: 1.15,
    hit: new Set(),
    trailT: 0,
    hostile: false,
  });
  spawnBurst(sp.position.clone(), 0x9cc8ff, 8);
}

/* 引念者的念矢：慢、直、看得见，逼玩家横向走位而不是硬扛。 */
function spawnHostileBolt(from) {
  const dx = player.position.x - from.x;
  const dz = player.position.z - from.z;
  const d = Math.hypot(dx, dz) || 1;
  const fwd = { x: dx / d, z: dz / d };
  const sp = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTexture(),
      color: 0xff6a4a,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  sp.position.set(from.x + fwd.x * 0.9, 1.12, from.z + fwd.z * 0.9);
  sp.scale.set(0.5, 1.25, 1);
  scene.add(sp);
  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTexture(),
      color: 0xff3a2a,
      transparent: true,
      opacity: 0.4,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  glow.scale.set(1.1, 2.2, 1);
  sp.add(glow);
  trial.bolts.push({
    sp,
    glow,
    vx: fwd.x * 9.2,
    vz: fwd.z * 9.2,
    dmg: 8 + trial.wave * 2.5,
    perfect: false,
    poise: 0,
    t: 0,
    life: 2.4,
    hit: null,
    trailT: 0,
    hostile: true,
  });
  spawnBurst(sp.position.clone(), 0xff5a4a, 7);
}

function spawnUltimate(perfect = false, rain = false) {
  const bladeColor = rain ? 0xffe3a6 : perfect ? 0xfff4d6 : 0xbfe8ff;
  const sealMat = new THREE.MeshBasicMaterial({
    color: rain || perfect ? 0xfff4d6 : 0xffd27a,
    transparent: true,
    opacity: 0.4,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const seal = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 72), sealMat);
  seal.rotation.x = -Math.PI / 2;
  seal.position.set(trial.center.x, 0.14, trial.center.z);
  seal.scale.setScalar(5.2);
  scene.add(seal);
  trial.vfx.push({ kind: 'seal', obj: seal, t: 0, life: 1.9 });

  const n = rain ? 22 : 14;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + Math.random() * 0.3;
    const r = rain ? 1.0 + Math.random() * 4.9 : 1.2 + Math.random() * 4.2;
    const tx = trial.center.x + Math.cos(a) * r;
    const tz = trial.center.z + Math.sin(a) * r;
    const mat = new THREE.MeshBasicMaterial({
      color: bladeColor,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.7, 0.025), mat);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.3, 4), mat);
    tip.position.y = -0.98;
    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTexture(),
        color: bladeColor,
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    glow.scale.set(0.8, 2.6, 1);
    const g = new THREE.Group();
    g.add(blade, tip, glow);
    g.position.set(tx, 7.5 + i * 0.13, tz);
    g.rotation.z = Math.PI;
    scene.add(g);

    const mark = new THREE.Mesh(
      new THREE.RingGeometry(0.5, 0.72, 40),
      new THREE.MeshBasicMaterial({
        color: bladeColor,
        transparent: true,
        opacity: 0.35,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    mark.rotation.x = -Math.PI / 2;
    mark.position.set(tx, 0.13, tz);
    scene.add(mark);

    trial.falling.push({
      mesh: g,
      t: -i * 0.075,
      tx,
      tz,
      dmg: rain ? 15 : 20,
      perfect,
      poise: rain ? 10 : 16,
      hostile: false,
      hit: false,
      mark,
    });
  }
  trial.tipT = Math.max(trial.tipT, 2.2);
}

/* 首领的剑雨：先在地上点亮红圈，再从天上落剑。跟玩家的万剑共用 falling 队列，
 * 靠 hostile 字段区分打谁。 */
function spawnHostileRain(n = 3, spread = 2.6) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = Math.random() * spread;
    let tx = player.position.x + Math.cos(a) * r;
    let tz = player.position.z + Math.sin(a) * r;
    const rr = Math.hypot(tx - trial.center.x, tz - trial.center.z);
    if (rr > trial.radius - 0.4) {
      tx = trial.center.x + ((tx - trial.center.x) / rr) * (trial.radius - 0.4);
      tz = trial.center.z + ((tz - trial.center.z) / rr) * (trial.radius - 0.4);
    }
    const mat = new THREE.MeshBasicMaterial({
      color: 0xff5a3a,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.85, 0.03), mat);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.34, 4), mat);
    tip.position.y = -1.06;
    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTexture(),
        color: 0xff3a2a,
        transparent: true,
        opacity: 0.6,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    glow.scale.set(0.9, 2.8, 1);
    const g = new THREE.Group();
    g.add(blade, tip, glow);
    g.position.set(tx, 8.2 + i * 0.16, tz);
    g.rotation.z = Math.PI;
    scene.add(g);

    const mark = new THREE.Mesh(
      new THREE.RingGeometry(0.62, 0.9, 40),
      new THREE.MeshBasicMaterial({
        color: 0xff4a32,
        transparent: true,
        opacity: 0.4,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    mark.rotation.x = -Math.PI / 2;
    mark.position.set(tx, 0.14, tz);
    scene.add(mark);

    trial.falling.push({
      mesh: g,
      t: -0.72 - i * 0.13,
      tx,
      tz,
      dmg: 9 + trial.wave * 2,
      perfect: false,
      poise: 0,
      hostile: true,
      hit: false,
      mark,
    });
  }
  sfx('warn', true);
}

function setBossPhase(e, p) {
  if (e.bossPhase >= p) return;
  e.bossPhase = p;
  e.phaseLock = 0.55;
  e.state = 'chase';
  e.stateT = 0;
  e.telegraph.visible = false;
  const nameEl = e.bar.querySelector('.eb-name');
  if (p === 2) {
    e.aura.material.color.setHex(0xff8a4a);
    e.speed += 0.1;
    e.rainT = 0.7;
    e.blinkT = 2.8;
    if (nameEl) nameEl.textContent = '无相剑影 · 二相';
    showTip('二相 · 瞬影与剑雨', 1.8);
  } else {
    e.aura.material.color.setHex(0xff3a2a);
    e.speed += 0.14;
    e.rainT = 0.4;
    e.blinkT = 2.1;
    if (nameEl) nameEl.textContent = '无相剑影 · 三相';
    showTip('三相 · 剑雨无歇', 1.8);
  }
  const p0 = new THREE.Vector3(e.holder.position.x, 1.2, e.holder.position.z);
  spawnBurst(p0, p === 2 ? 0xff8a4a : 0xff3a2a, 28);
  spawnRing(p === 2 ? 0xff8a4a : 0xff3a2a, 0.6, 4.2, 0.42, new THREE.Vector3(p0.x, 0.13, p0.z));
  spawnSparks(new THREE.Vector3(p0.x, 1.8, p0.z), '#ff9a7a', 22, { x: 0, z: 0 });
  sfx('omen', true, panAt(p0.x, p0.z));
  trial.shake = Math.max(trial.shake, 0.36);
  trial.hitStop = Math.max(trial.hitStop, 0.09);
  if (p === 2) spawnHostileRain(3, 2.8);
  else spawnHostileRain(5, 3.4);
}

function checkBossPhase(e) {
  const f = e.hp / e.hpMax;
  if (f <= 0.35) setBossPhase(e, 3);
  else if (f <= 0.7) setBossPhase(e, 2);
  /* 半血式：只在血线落过一半时召一次，和换相的爆发错开。 */
  if (f <= 0.5 && !e.pairDone) {
    e.pairDone = true;
    spawnBossPair(e);
  }
}

/* ------------------------------ 战斗更新 ------------------------------ */

function updateCombatUI() {
  hpFill.style.width = `${clamp((trial.hp / trial.hpMax) * 100, 0, 100)}%`;
  hpText.textContent = `${Math.ceil(trial.hp)} / ${trial.hpMax}`;
  qiFill.style.width = `${clamp((trial.qi / trial.qiMax) * 100, 0, 100)}%`;
  qiText.textContent = `${Math.floor(trial.qi)} / ${trial.qiMax}`;
  for (const [id, el] of skillEls) {
    const remain = trial.cd[id] || 0;
    const max = (trial.cdMax[id] || 1) * trial.cdScale;
    el.querySelector('.sk-cd').style.height = `${clamp((remain / max) * 100, 0, 100)}%`;
    el.classList.toggle('ready', remain <= 0 && !(id === 'R' && trial.qi < trial.qiMax));
  }
  enemyBarsEl.style.display = trial.active ? 'block' : 'none';
}

function countAlive() {
  let n = 0;
  for (const e of trial.enemies) if (e.alive) n++;
  return n;
}

/* 留锋的影子到点回斩：位置固定在踏影起点，不追人。 */
function detonateShadow(s) {
  const at = new THREE.Vector3(s.x, 0.13, s.z);
  spawnRing(s.perfect ? 0xffe3a6 : 0x9cc8ff, 0.4, s.r, 0.3, at);
  spawnSlash(
    s.perfect ? 1.5 : 1.1,
    s.perfect ? '#ffe3a6' : '#bfe8ff',
    Math.random() * 6.28,
    0.95,
    { origin: new THREE.Vector3(s.x, 1.1, s.z), flat: true }
  );
  spawnBurst(new THREE.Vector3(s.x, 0.9, s.z), s.perfect ? 0xffe3a6 : 0x9cc8ff, 14);
  sfx('slash', true);
  let hits = 0;
  for (const e of trial.enemies) {
    if (!e.alive) continue;
    const dx = e.holder.position.x - s.x;
    const dz = e.holder.position.z - s.z;
    const d = Math.hypot(dx, dz);
    if (d > s.r) continue;
    const nx = d > 0.001 ? dx / d : 0;
    const nz = d > 0.001 ? dz / d : 0;
    damageEnemy(e, s.dmg, 1.4, nx, nz, { crit: false, poise: s.poise, perfect: false });
    hits++;
  }
  if (hits) {
    trial.hitStop = Math.max(trial.hitStop, 0.045);
    spawnDamage('剑影', '#bfe8ff', new THREE.Vector3(s.x, 1.9, s.z), 0.95);
  }
}

function updateTrial(dt, t) {
  // 冷却
  for (const k of Object.keys(trial.cd)) {
    if (trial.cd[k] > 0) trial.cd[k] = Math.max(0, trial.cd[k] - dt);
  }
  if (trial.invuln > 0) trial.invuln = Math.max(0, trial.invuln - dt);
  if (trial.perfectT > 0) {
    trial.perfectT = Math.max(0, trial.perfectT - dt);
    updatePerfectChip();
    if (trial.perfectT <= 0) perfectChipEl?.classList.remove('show');
  }
  if (trial.hitStop > 0) trial.hitStop = Math.max(0, trial.hitStop - dt);
  if (trial.comboT > 0) trial.comboT = Math.max(0, trial.comboT - dt);
  if (trial.shake > 0.001) trial.shake *= Math.exp(-8 * dt);
  if (trial.tipT > 0) {
    trial.tipT -= dt;
    if (trial.tipT <= 0) {
      combatTip.classList.remove('show');
      combatTip.classList.remove('coach');
    }
  }
  /* 静水：整叠不踏影时，每秒自己回一点气。 */
  if (trial.active && hasBoon('stillwater') && trial.dashT <= 0) {
    trial.qi = clamp(trial.qi + 2 * dt, 0, trial.qiMax);
  }
  if (trial.dashT > 0) {
    trial.dashT -= dt;
    const step = 4.6 * (dt / 0.2);
    let nx = player.position.x + trial.dashDir.x * step;
    let nz = player.position.z + trial.dashDir.z * step;
    [nx, nz] = resolveCollisions(nx, nz);
    player.position.x = nx;
    player.position.z = nz;
    trial.dashEmit -= dt;
    if (trial.dashEmit <= 0) {
      trial.dashEmit = 0.055;
      spawnSlash(0.5, '#bfe8ff', Math.random() * 6.28, 0.8);
    }
  }
  if (trial.pose) {
    const pose = trial.pose;
    pose.t += dt;
    if (!pose.fired && pose.fire && pose.t >= (pose.hitAt ?? 0)) {
      pose.fired = true;
      pose.fire();
    }
    if (pose.t >= pose.dur) trial.pose = null;
  }
  if (trial.shadows.length) {
    for (let i = trial.shadows.length - 1; i >= 0; i--) {
      const s = trial.shadows[i];
      s.t -= dt;
      if (s.t <= 0) {
        trial.shadows.splice(i, 1);
        if (trial.active) detonateShadow(s);
      }
    }
  }
  if (trial.downT > 0) {
    trial.downT -= dt;
    if (trial.downT <= 0) {
      trial.downT = 0;
      trial.hp = trial.hpMax;
      trial.qi = Math.max(trial.qi, 30);
      clearEnemies();
      endTrial(false);
      updateCombatUI();
    }
  }
  if (trial.active) {
    const dist = Math.hypot(player.position.x - trial.center.x, player.position.z - trial.center.z);
    if (dist > trial.radius + 4.2 && trial.downT <= 0) {
      endTrial(false);
      toast('离坪 · 心魔自散');
      return;
    }
    trial.boundaryMat.opacity = 0.18 + Math.sin(t * 2.2) * 0.06;
    trial.ringMat.opacity = 0.38 + Math.sin(t * 1.7) * 0.05;
    updateEnemies(dt, t);
    updateShades(dt, t);
    if (trial.choosing) {
      /* 选词条时锁住叠数推进：敌人已清空，等玩家落子再开下一叠。 */
    } else if (trial.waveGap > 0) {
      trial.waveGap -= dt;
      if (trial.waveGap <= 0) {
        if (trial.wave >= trial.waves - 1) {
          trial.wave++;
          endTrial(true);
        } else {
          openBoonChoice();
        }
      }
    } else if (!countAlive() && trial.downT <= 0) {
      /* 故人约·不踏影：整叠没按过空格踏影，就算过了这一条。 */
      if (!trial.dashThisWave) completeQuest('noDash');
      /* 最后一叠留一点收势时间；其余叠先停半息，再弹出三选一。 */
      trial.waveGap = trial.wave >= trial.waves - 1 ? 1.1 : 0.55;
    }
  }
  updateVfx(dt, t);
  updateBolts(dt);
  updateNumbers(dt);
  updateFalling(dt, t);
  updateEnemyBars();
  if (trial.active) updateCombatUI();
  else combatUI.classList.remove('show');
  updateDanger(dt);
}

function keepInRing(e) {
  const r = Math.hypot(e.holder.position.x - trial.center.x, e.holder.position.z - trial.center.z);
  const lim = trial.radius - 0.55;
  if (r > lim) {
    e.holder.position.x = trial.center.x + ((e.holder.position.x - trial.center.x) / r) * lim;
    e.holder.position.z = trial.center.z + ((e.holder.position.z - trial.center.z) / r) * lim;
  }
}

/* 首领瞬影：两团烟散开，人已经贴到玩家身侧。 */
function blinkBoss(e) {
  const old = e.holder.position.clone();
  const a = Math.random() * Math.PI * 2;
  const r = 2.3 + Math.random() * 0.7;
  e.holder.position.x = player.position.x + Math.cos(a) * r;
  e.holder.position.z = player.position.z + Math.sin(a) * r;
  keepInRing(e);
  e.state = 'windup';
  e.windT = e.bossPhase >= 3 ? 0.34 : 0.44;
  e.stateT = e.windT;
  e.cd = 0.5;
  spawnBurst(new THREE.Vector3(old.x, 1.0, old.z), 0xff5a3a, 16);
  spawnDust(new THREE.Vector3(old.x, 0.1, old.z), 8);
  spawnBurst(new THREE.Vector3(e.holder.position.x, 1.0, e.holder.position.z), 0xff8a4a, 16);
  sfx('dodge', true, panAt(e.holder.position.x, e.holder.position.z));
}

/* 半相召影：两道剑影在玩家两侧凝形，沿交叉剑路对冲。
 * 剑路先在地上亮出来；剑气（Q）碰到剑影即可斩断，来不及就踏出剑路。 */
function spawnBossPair(e) {
  /* 交叉点跟着玩家，但夹在坪内，贴边时剑路也不会落到圈外。 */
  let px = player.position.x;
  let pz = player.position.z;
  let bx = px - trial.center.x;
  let bz = pz - trial.center.z;
  const bd = Math.hypot(bx, bz);
  const crossLim = trial.radius - 0.9;
  if (bd > crossLim) {
    px = trial.center.x + (bx / bd) * crossLim;
    pz = trial.center.z + (bz / bd) * crossLim;
    bx /= bd;
    bz /= bd;
  } else if (bd < 0.6) {
    bx = Math.sin(playerYaw);
    bz = Math.cos(playerYaw);
  } else {
    bx /= bd;
    bz /= bd;
  }
  const base = Math.atan2(bx, bz);
  const lim = trial.radius - 0.3;
  const clampPt = (x, z) => {
    const d = Math.hypot(x - trial.center.x, z - trial.center.z);
    if (d <= lim) return [x, z];
    return [trial.center.x + ((x - trial.center.x) / d) * lim, trial.center.z + ((z - trial.center.z) / d) * lim];
  };
  const span = 6.4;
  for (let i = 0; i < 2; i++) {
    const a = base + (i === 0 ? 0.36 : -0.36);
    const dx = Math.sin(a);
    const dz = Math.cos(a);
    const [x0, z0] = clampPt(px - dx * span, pz - dz * span);
    const [x1, z1] = clampPt(px + dx * span, pz + dz * span);
    const len = Math.hypot(x1 - x0, z1 - z0) || 0.1;
    const yaw = Math.atan2(x1 - x0, z1 - z0);

    /* 地面剑路：长条红芒，起手时由暗到亮，冲出去的一瞬收掉。 */
    const lane = new THREE.Group();
    lane.position.set((x0 + x1) / 2, 0.145, (z0 + z1) / 2);
    lane.rotation.y = yaw;
    const laneMat = new THREE.MeshBasicMaterial({
      color: 0xff4a32,
      transparent: true,
      opacity: 0.08,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const laneMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.35, len), laneMat);
    laneMesh.rotation.x = -Math.PI / 2;
    lane.add(laneMesh);
    scene.add(lane);

    /* 剑影本体：一把立着的大剑，起手时悬停发亮，冲刺时横过来贴地掠走。 */
    const fig = new THREE.Group();
    const blade = makeSpiritBlade(0xff6a4a, 2.5);
    blade.position.y = 0.18;
    fig.add(blade);
    const aura = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTexture(),
        color: 0xff5a3a,
        transparent: true,
        opacity: 0.3,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    aura.scale.set(1.8, 3.4, 1);
    aura.position.y = 1.25;
    fig.add(aura);
    fig.position.set(x0, 0.05, z0);
    fig.rotation.y = yaw;
    scene.add(fig);
    const mats = [];
    fig.traverse((o) => {
      if (o.material && 'opacity' in o.material) mats.push({ m: o.material, base: o.material.opacity });
    });

    trial.shades.push({
      fig,
      blade,
      aura,
      lane,
      laneMat,
      mats,
      x0,
      z0,
      x1,
      z1,
      len,
      yaw,
      state: 'wind',
      t: 0,
      wind: 1.6,
      dur: 0.55,
      trailT: 0,
      hitPlayer: false,
      dead: false,
      fade: 0,
      warned: false,
      phase: Math.random() * 6.28,
      dmg: 12 + trial.wave * 2 + ((e.bossPhase || 1) - 1) * 2,
    });
  }
  if (!coach('pair', '双影交斩 · 剑气（Q）斩影，或踏出剑路', 3.4)) showTip('双影交斩 · 剑气可断', 2.2);
  sfx('omen', true);
  trial.shake = Math.max(trial.shake, 0.14);
}

/* 剑气碰到剑影：直接斩断，回一点气作为读懂这招的奖励。 */
function breakShade(s) {
  if (!s || s.dead) return;
  s.dead = true;
  s.state = 'break';
  s.fade = 0;
  if (s.lane) {
    scene.remove(s.lane);
    s.lane = null;
  }
  const p = s.fig.position;
  spawnBurst(new THREE.Vector3(p.x, 1.1, p.z), 0xbfe8ff, 20);
  spawnSparks(new THREE.Vector3(p.x, 1.2, p.z), '#d6f4ff', 18, { x: 0, z: 0 });
  spawnRing(0x9cc8ff, 0.4, 2.0, 0.24, new THREE.Vector3(p.x, 0.13, p.z));
  spawnDamage('剑影破', '#bfe8ff', new THREE.Vector3(p.x, 1.95, p.z), 1.0);
  addQi(6);
  trial.shake = Math.max(trial.shake, 0.1);
  trial.hitStop = Math.max(trial.hitStop, 0.03);
  sfx('block', false, panAt(p.x, p.z));
}

/* 首领倒下：已凝形的剑影直接散掉，不再追着玩家砍。 */
function fadeShades() {
  for (const s of trial.shades) {
    if (s.dead) continue;
    s.dead = true;
    s.state = 'break';
    s.fade = 0;
    if (s.lane) {
      scene.remove(s.lane);
      s.lane = null;
    }
  }
}

function updateShades(dt, t) {
  for (let i = trial.shades.length - 1; i >= 0; i--) {
    const s = trial.shades[i];
    if (s.dead) {
      s.fade += dt;
      const k = clamp(1 - s.fade / 0.42, 0, 1);
      for (const o of s.mats) o.m.opacity = o.base * k;
      s.fig.rotation.z += dt * 5;
      s.fig.position.y += dt * 2.4;
      if (s.fade >= 0.42) {
        scene.remove(s.fig);
        trial.shades.splice(i, 1);
      }
      continue;
    }
    s.t += dt;
    if (s.state === 'wind') {
      const k = clamp(s.t / s.wind, 0, 1);
      s.laneMat.opacity = 0.1 + (0.24 + Math.sin(t * 9 + s.phase) * 0.06) * k;
      s.laneMat.color.setHex(k > 0.75 ? 0xff2a1a : 0xff4a32);
      const appear = clamp(s.t / 0.32, 0, 1);
      for (const o of s.mats) o.m.opacity = o.base * appear;
      s.fig.position.set(s.x0, 0.05 + Math.sin(t * 2.6 + s.phase) * 0.06, s.z0);
      s.fig.rotation.y = s.yaw;
      s.blade.rotation.x = 0;
      s.blade.rotation.z = Math.sin(t * 2.2 + s.phase) * 0.06;
      s.aura.scale.set(1.8 + k * 0.5, 3.4 + k * 0.9, 1);
      if (!s.warned) {
        s.warned = true;
        sfx('warn', false, panAt(s.x0, s.z0));
      }
      if (s.t >= s.wind) {
        s.state = 'dash';
        s.t = 0;
        if (s.lane) {
          scene.remove(s.lane);
          s.lane = null;
        }
        spawnRing(0xff5a3a, 0.4, 2.2, 0.22, new THREE.Vector3(s.x0, 0.13, s.z0));
        spawnBurst(new THREE.Vector3(s.x0, 1.0, s.z0), 0xff6a4a, 10);
        sfx('slash', true, panAt(s.x0, s.z0));
      }
    } else if (s.state === 'dash') {
      const k = clamp(s.t / s.dur, 0, 1);
      const ease = k * k;
      const x = s.x0 + (s.x1 - s.x0) * ease;
      const z = s.z0 + (s.z1 - s.z0) * ease;
      s.fig.position.set(x, 1.0, z);
      s.fig.rotation.y = s.yaw;
      s.blade.rotation.x = Math.PI * 0.5;
      s.blade.rotation.z = 0;
      s.trailT -= dt;
      if (s.trailT <= 0) {
        s.trailT = 0.06;
        spawnSlash(0.85, '#ff8a6a', s.yaw + Math.PI * 0.5, 0, {
          origin: new THREE.Vector3(x, 1.0, z),
          flat: true,
        });
      }
      if (!s.hitPlayer) {
        const d = Math.hypot(player.position.x - x, player.position.z - z);
        if (d < 1.05) {
          s.hitPlayer = true;
          if (trial.downT <= 0) damagePlayer(s.dmg, { x, z });
          trial.shake = Math.max(trial.shake, 0.18);
        }
      }
      if (s.t >= s.dur) {
        s.dead = true;
        s.state = 'break';
        s.fade = 0;
        spawnBurst(new THREE.Vector3(s.x1, 1.0, s.z1), 0xff5a3a, 18);
        spawnDust(new THREE.Vector3(s.x1, 0.1, s.z1), 10);
        spawnRing(0xff5a3a, 0.4, 2.4, 0.3, new THREE.Vector3(s.x1, 0.13, s.z1));
        sfx('hit', true, panAt(s.x1, s.z1));
      }
    }
  }
}

function spawnCallerAdd(e) {
  const a = Math.random() * Math.PI * 2;
  const x = e.holder.position.x + Math.cos(a) * 1.1;
  const z = e.holder.position.z + Math.sin(a) * 1.1;
  const add = spawnEnemy(x, z, Math.round(26 + trial.wave * 12), 'shade', '念影', 'add');
  if (!add) return;
  keepInRing(add);
  spawnRing(0x5aa8c8, 0.3, 1.5, 0.3, new THREE.Vector3(add.holder.position.x, 0.13, add.holder.position.z));
  spawnBurst(new THREE.Vector3(add.holder.position.x, 0.9, add.holder.position.z), 0x5aa8c8, 10);
}

function updateEnemies(dt, t) {
  const slow = trial.hitStop > 0 ? 0.22 : 1;
  for (const e of trial.enemies) {
    if (!e.alive) {
      e.deadT += dt;
      /* 死前最后一下闪白也要退干净，否则溶解时整个人是一团白。 */
      if (e.flash > 0) e.flash = Math.max(0, e.flash - dt);
      applyEnemyFlash(e);
      const p = clamp(e.deadT / 0.9, 0, 1);
      /* 噪声溶解为主、收缩为辅。纯缩放像气球泄气，
       * 让身体从边缘一格格被吃掉，收势才像散成灰。 */
      if (e.dissolve) e.dissolve.value = Math.min(1, p * 1.12);
      e.holder.scale.setScalar((e.baseScale || 1) * (1 - p * 0.3));
      e.holder.rotation.y += dt * 2.4;
      e.holder.position.y = -p * 0.1;
      if (e.contact) e.contact.material.opacity = (e.role === 'boss' ? 0.38 : 0.32) * (1 - p);
      if (e.aura) {
        e.aura.material.opacity = 0.26 * (1 - p);
        e.aura.visible = p < 0.6;
      }
      if (e.blade) e.blade.visible = p < 0.55;
      if (p >= 1) {
        scene.remove(e.holder);
        e.bar.remove();
      }
      continue;
    }
    const dx = player.position.x - e.holder.position.x;
    const dz = player.position.z - e.holder.position.z;
    const dist = Math.hypot(dx, dz) || 0.001;
    const want = Math.atan2(dx, dz);
    let dy = want - e.holder.rotation.y;
    dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    const turn = e.state === 'leapWind' ? 3 : e.role === 'guard' ? 5 : 7;
    e.holder.rotation.y += dy * (1 - Math.exp(-turn * dt));

    if (e.flash > 0) e.flash = Math.max(0, e.flash - dt);
    /* 受击闪白：0.16 秒内从冷白退回自发色。材质是每个心魔自己的克隆，
     * 不会串到故人身上，也不受首领阶段改色影响。 */
    applyEnemyFlash(e);
    /* 韧条：停手 1.6 秒后慢慢回。 */
    if (e.staggerT <= 0) {
      if (e.poiseT > 0) e.poiseT -= dt;
      else if (e.poise < e.poiseMax) {
        e.poise = Math.min(e.poiseMax, e.poise + e.poiseRegen * dt);
      }
    }
    if (e.phaseLock > 0) e.phaseLock -= dt;

    const winding = e.state === 'windup' || e.state === 'leapWind';
    e.aura.material.opacity =
      0.26 + Math.sin(t * 3 + e.phase) * 0.1 + (winding ? 0.2 : 0) + (e.role === 'boss' ? 0.08 : 0);
    e.aura.scale.setScalar(1 + Math.sin(t * 3 + e.phase) * 0.08 + (winding ? 0.16 : 0));
    e.blade.rotation.z = -0.62 + (winding ? -0.9 : e.state === 'strike' ? 0.9 : 0);
    e.blade.rotation.y += dt * 0.7;
    if (e.shield) e.shield.material.opacity = 0.2 + Math.sin(t * 2.2 + e.phase) * 0.05;

    /* 跪伏：不移动、不起手，只把身体压下去。 */
    if (e.staggerT > 0) {
      e.staggerT -= dt;
      e.state = 'stagger';
      e.telegraph.visible = false;
      if (e.leapMark) {
        scene.remove(e.leapMark);
        e.leapMark = null;
      }
      e.aura.material.opacity = 0.1;
      if (e.body) {
        e.body.rotation.x = e.baseRotX - 0.28;
        e.body.rotation.z = Math.sin(t * 6 + e.phase) * 0.16;
        e.body.position.y = -0.08;
        e.body.position.z = 0;
      }
      if (e.staggerT <= 0) {
        e.staggerT = 0;
        e.state = 'chase';
        e.cd = Math.max(e.cd, 0.45);
        e.poise = e.poiseMax;
        e.poiseT = 0;
        updateEnemyBar(e);
      }
      if (e.mixer) e.mixer.update(dt * slow * 0.5);
      continue;
    }

    /* 起手时地面预警由暗到亮，落刀后 0.16 秒内收掉。 */
    const windT = e.windT || 0.62;
    const teleK =
      e.state === 'windup'
        ? 1 - clamp(e.stateT / windT, 0, 1)
        : e.state === 'strike'
          ? clamp(e.stateT / 0.16, 0, 1)
          : 0;
    e.telegraph.visible = teleK > 0.01;
    if (e.telegraph.visible) {
      e.teleMat.opacity = 0.06 + teleK * 0.28;
      e.teleRimMat.opacity = 0.04 + teleK * 0.16;
      e.telegraph.scale.setScalar(1 - 0.05 * (1 - teleK));
    }
    if (e.leapMark) {
      const lk = 1 - clamp(e.stateT / windT, 0, 1);
      e.leapMark.material.opacity = 0.12 + lk * 0.5;
      e.leapMark.scale.setScalar(0.85 + lk * 0.4);
      e.leapMark.position.set(e.leapTx, 0.14, e.leapTz);
    }

    /* 这些模型没有骨骼，用整体俯仰/浮动把起手、落刀和漂浮做出来。 */
    if (e.body) {
      const hover = e.actorKey === 'spider' ? 0.02 : 0.06;
      const lunge = winding ? -0.2 : e.state === 'strike' ? 0.24 : 0;
      const punch = e.flash > 0 ? e.flash / 0.16 : 0;
      e.body.position.y = Math.sin(t * 1.9 + e.phase) * hover;
      e.body.position.z =
        (e.state === 'strike' ? e.height * 0.1 : 0) - punch * e.height * 0.05;
      e.body.rotation.x = e.baseRotX + lunge - punch * 0.2 + Math.sin(t * 1.2 + e.phase) * 0.018;
      const sway = winding ? 0.12 : e.state === 'strike' ? -0.08 : Math.sin(t * 0.9 + e.phase) * 0.02;
      e.body.rotation.z = sway;
    }

    let walkW = 0;
    const moveStep = (k = 1) => {
      const step = e.speed * dt * slow * k * (weatherMode === 'rain' ? 1.12 : 1) * (trial.enemySpeed || 1);
      e.holder.position.x += (dx / dist) * step;
      e.holder.position.z += (dz / dist) * step;
      walkW = 1;
      keepInRing(e);
    };

    /* ---------- 首领：阶段计时 ---------- */
    if (e.role === 'boss') {
      if (e.phaseLock > 0) {
        /* 换相的一瞬停半拍，让红光和提示先落进眼里。 */
        if (e.mixer) e.mixer.update(dt);
        continue;
      }
      e.rainT -= dt;
      e.blinkT -= dt;
      if (e.rainT <= 0 && e.state === 'chase') {
        const hot = e.bossPhase >= 3;
        spawnHostileRain(hot ? 5 : 3, hot ? 3.4 : 2.8);
        e.rainT = hot ? 5.4 : 7.6;
      }
      if (e.bossPhase >= 2 && e.blinkT <= 0 && e.state === 'chase' && dist > 3.6) {
        blinkBoss(e);
        e.blinkT = e.bossPhase >= 3 ? 4.2 : 5.8;
        if (e.mixer) e.mixer.update(dt);
        continue;
      }
    }

    /* ---------- 引念者：拉距、放矢、召影 ---------- */
    if (e.role === 'caller') {
      e.summonT -= dt;
      if (e.summonT <= 0) {
        if (countAlive() < 5) {
          spawnCallerAdd(e);
          e.summonT = 8.4 + Math.random() * 1.6;
        } else {
          e.summonT = 3;
        }
      }
      let mx = 0;
      let mz = 0;
      if (dist < 3.6) {
        mx = -dx / dist;
        mz = -dz / dist;
      } else if (dist > 6.2) {
        mx = dx / dist;
        mz = dz / dist;
      } else {
        const s = Math.sin(t * 0.7 + e.phase) >= 0 ? 1 : -1;
        mx = (-dz / dist) * s;
        mz = (dx / dist) * s;
      }
      const step = e.speed * 0.85 * dt * slow;
      e.holder.position.x += mx * step;
      e.holder.position.z += mz * step;
      keepInRing(e);
      if (e.cd > 0) e.cd -= dt;
      if (e.cd <= 0 && dist < 9.5) {
        e.cd = 3.4 + Math.random() * 1.2;
        spawnHostileBolt(e.holder.position);
        spawnSlash(0.7, '#ff7a5a', Math.atan2(dx, dz) + Math.PI * 0.5, 0.9, {
          origin: new THREE.Vector3(e.holder.position.x, 1.0, e.holder.position.z),
          flat: true,
        });
        sfx('charm', false, panAt(e.holder.position.x, e.holder.position.z));
      }
      if (e.mixer) e.mixer.update(dt * slow);
      continue;
    }

    /* ---------- 蚀念蛛：远距跃击 ---------- */
    if (e.role === 'spider') {
      if (e.state === 'chase') {
        if (e.cd > 0) e.cd -= dt;
        if (dist <= 2.35 && e.cd <= 0) {
          e.state = 'windup';
          e.windT = 0.4;
          e.stateT = 0.4;
          sfx('warn', false, panAt(e.holder.position.x, e.holder.position.z));
        } else if (dist > 3.0 && dist < 6.4 && e.cd <= 0) {
          e.state = 'leapWind';
          e.windT = 0.64;
          e.stateT = 0.64;
          e.leapTx = player.position.x;
          e.leapTz = player.position.z;
          const rr = Math.hypot(e.leapTx - trial.center.x, e.leapTz - trial.center.z);
          if (rr > trial.radius - 0.6) {
            e.leapTx = trial.center.x + ((e.leapTx - trial.center.x) / rr) * (trial.radius - 0.6);
            e.leapTz = trial.center.z + ((e.leapTz - trial.center.z) / rr) * (trial.radius - 0.6);
          }
          e.leapMark = makeLeapMark();
          sfx('warn', false, panAt(e.holder.position.x, e.holder.position.z));
        } else if (dist > 2.35) {
          moveStep(1);
        }
      } else if (e.state === 'leapWind') {
        e.stateT -= dt * slow;
        if (e.stateT <= 0) {
          if (e.leapMark) {
            scene.remove(e.leapMark);
            e.leapMark = null;
          }
          e.holder.position.x = e.leapTx;
          e.holder.position.z = e.leapTz;
          e.state = 'strike';
          e.stateT = 0.24;
          sfx('slash', false, panAt(e.holder.position.x, e.holder.position.z));
          spawnDust(new THREE.Vector3(e.holder.position.x, 0.1, e.holder.position.z), 16);
          spawnRing(0xff6a4a, 0.4, 2.6, 0.3, new THREE.Vector3(e.holder.position.x, 0.13, e.holder.position.z));
          spawnSlash(1.5, '#ff7a5a', Math.PI * 0.5, 0.8, {
            origin: new THREE.Vector3(e.holder.position.x, 0.8, e.holder.position.z),
            flat: true,
          });
          const landed = Math.hypot(
            player.position.x - e.holder.position.x,
            player.position.z - e.holder.position.z
          );
          if (landed < 2.2) {
            damagePlayer(9 + trial.wave * 2 + Math.random() * 3, {
              x: e.holder.position.x,
              z: e.holder.position.z,
            });
          }
          trial.shake = Math.max(trial.shake, 0.18);
        }
      } else if (e.state === 'windup') {
        e.stateT -= dt * slow;
        if (e.stateT <= 0) {
          e.state = 'strike';
          e.stateT = 0.16;
          sfx('slash', false, panAt(e.holder.position.x, e.holder.position.z));
          const dot = (dx * Math.sin(playerYaw) + dz * Math.cos(playerYaw)) / dist;
          if (dist < 2.9 && dot > -0.2) {
            damagePlayer(8 + trial.wave * 1.8 + Math.random() * 3, {
              x: e.holder.position.x,
              z: e.holder.position.z,
            });
          }
          spawnSlash(1.2, '#ff7a5a', Math.atan2(dx, dz) + Math.PI * 0.5, 0.8, {
            origin: new THREE.Vector3(e.holder.position.x, 0.8, e.holder.position.z),
            flat: true,
          });
        }
      } else if (e.state === 'strike') {
        e.stateT -= dt;
        if (e.stateT <= 0) {
          e.state = 'cool';
          e.stateT = 0.34 + Math.random() * 0.25;
          e.cd = 1.7 + Math.random() * 0.7;
        }
      } else if (e.state === 'cool') {
        e.stateT -= dt;
        if (e.stateT <= 0) e.state = 'chase';
      }
      if (e.mixer) e.mixer.update(dt * slow);
      continue;
    }

    /* ---------- 影 / 执盾影 / 首领近战 ---------- */
    if (e.state === 'chase') {
      if (dist > 1.95) moveStep(1);
      if (e.cd > 0) e.cd -= dt;
      if (dist <= (e.role === 'guard' ? 2.25 : e.role === 'boss' ? 2.35 : 2.15) && e.cd <= 0) {
        e.state = 'windup';
        e.windT =
          e.role === 'boss' ? (e.bossPhase >= 3 ? 0.4 : e.bossPhase >= 2 ? 0.5 : 0.62) : e.role === 'guard' ? 0.72 : 0.62;
        e.stateT = e.windT;
        walkW = 0;
        sfx('warn', false, panAt(e.holder.position.x, e.holder.position.z));
        coach('dodge', '心魔起手 · 空格 踏影识破 · 下一式必中', 3.0);
      }
    } else if (e.state === 'windup') {
      e.stateT -= dt * slow;
      if (e.stateT <= 0) {
        e.state = 'strike';
        e.stateT = 0.16;
        sfx('slash', false, panAt(e.holder.position.x, e.holder.position.z));
        const reach = e.role === 'boss' ? 3.35 : e.role === 'guard' ? 3.15 : 3.0;
        const dot = (dx * Math.sin(playerYaw) + dz * Math.cos(playerYaw)) / dist;
        if (dist < reach && dot > -0.2) {
          const base =
            e.role === 'boss'
              ? 14 + trial.wave * 2 + (e.bossPhase - 1) * 3
              : e.role === 'guard'
                ? 12 + trial.wave * 2
                : 9 + trial.wave * 2;
          damagePlayer(base + Math.random() * 4, {
            x: e.holder.position.x,
            z: e.holder.position.z,
          });
        }
        const yaw = Math.atan2(dx, dz);
        const ox = e.holder.position.x + Math.sin(yaw) * 0.72;
        const oz = e.holder.position.z + Math.cos(yaw) * 0.72;
        spawnSlash(e.role === 'boss' ? 1.55 : 1.3, '#ff7a5a', yaw + Math.PI * 0.5, 0.82, {
          origin: new THREE.Vector3(ox, 0.82, oz),
          flat: true,
          spark: new THREE.Vector3(e.holder.position.x, 1.15, e.holder.position.z),
        });
        trial.shake = Math.max(trial.shake, e.role === 'boss' ? 0.22 : 0.16);
      }
    } else if (e.state === 'strike') {
      e.stateT -= dt;
      if (e.stateT <= 0) {
        e.state = 'cool';
        e.stateT = 0.4 + Math.random() * 0.35;
        e.cd =
          e.role === 'boss'
            ? e.bossPhase >= 3
              ? 0.95
              : e.bossPhase >= 2
                ? 1.15
                : 1.4
            : e.role === 'guard'
              ? 1.7 + Math.random() * 0.7
              : 1.45 + Math.random() * 0.8;
      }
    } else if (e.state === 'cool') {
      e.stateT -= dt;
      if (e.stateT <= 0) e.state = 'chase';
    }

    if (e.mixer) e.mixer.update(dt * slow);
  }
}

function updateVfx(dt, t) {
  for (let i = trial.vfx.length - 1; i >= 0; i--) {
    const v = trial.vfx[i];
    v.t += dt;
    const p = v.t / v.life;
    if (v.kind === 'slash') {
      v.obj.material.opacity = Math.max(0, 1 - p);
      v.obj.scale.setScalar(v.base * (0.82 + p * 0.34));
      v.obj.material.rotation = v.rot + p * v.spin;
    } else if (v.kind === 'cut') {
      v.obj.material.opacity = Math.max(0, 0.95 * (1 - p) * (1 - p));
      const k = 1 + p * 0.9;
      v.obj.scale.set(v.baseX * k, v.baseY * (1 + p * 0.3), 1);
    } else if (v.kind === 'spark' || v.kind === 'dust') {
      v.obj.material.opacity = Math.max(0, (v.kind === 'spark' ? 1 : 0.5) * (1 - p));
      const pos = v.obj.geometry.attributes.position;
      const grav = v.kind === 'spark' ? 9.5 : 0.6;
      for (let j = 0; j < pos.count; j++) {
        const vx = v.vel[j * 3];
        const vy = v.vel[j * 3 + 1];
        const vz = v.vel[j * 3 + 2];
        pos.setX(j, pos.getX(j) + vx * dt);
        pos.setY(j, pos.getY(j) + vy * dt);
        pos.setZ(j, pos.getZ(j) + vz * dt);
        v.vel[j * 3] = vx * (1 - dt * 2.2);
        v.vel[j * 3 + 1] = vy - grav * dt;
        v.vel[j * 3 + 2] = vz * (1 - dt * 2.2);
      }
      pos.needsUpdate = true;
    } else if (v.kind === 'seal') {
      v.obj.material.opacity = Math.max(0, 0.45 * (1 - p) * (0.4 + 0.6 * Math.min(1, p * 5)));
      v.obj.rotation.z += dt * 0.7;
      v.obj.scale.setScalar(5.2 * (0.7 + 0.3 * Math.min(1, p * 4)));
    } else if (v.kind === 'ring') {
      v.obj.material.opacity = Math.max(0, 0.85 * (1 - p));
      const s = v.from + (v.to - v.from) * Math.min(1, p * 1.3);
      v.obj.scale.setScalar(s);
    } else if (v.kind === 'splash') {
      v.obj.material.opacity = Math.max(0, 0.8 * (1 - p));
      const pos = v.obj.geometry.attributes.position;
      for (let j = 0; j < pos.count; j++) {
        const vx = v.vel[j * 3];
        const vy = v.vel[j * 3 + 1];
        const vz = v.vel[j * 3 + 2];
        pos.setX(j, pos.getX(j) + vx * dt);
        pos.setY(j, pos.getY(j) + vy * dt);
        pos.setZ(j, pos.getZ(j) + vz * dt);
        v.vel[j * 3] = vx * (1 - dt * 1.4);
        v.vel[j * 3 + 1] = vy - v.grav * dt;
        v.vel[j * 3 + 2] = vz * (1 - dt * 1.4);
      }
      pos.needsUpdate = true;
    } else if (v.kind === 'ripple') {
      v.obj.material.opacity = Math.max(0, 0.42 * (1 - p) * (1 - p));
      v.obj.scale.setScalar(v.from + (v.to - v.from) * Math.min(1, p * 1.25));
    } else if (v.kind === 'burst') {
      v.obj.material.opacity = Math.max(0, 1 - p);
      const pos = v.obj.geometry.attributes.position;
      for (let j = 0; j < pos.count; j++) {
        pos.setX(j, pos.getX(j) * (1 - dt * 2.4));
        pos.setY(j, pos.getY(j) - dt * 4.5);
        pos.setZ(j, pos.getZ(j) * (1 - dt * 2.4));
      }
      pos.needsUpdate = true;
    } else if (v.kind === 'ember') {
      v.obj.material.opacity = Math.max(0, 0.9 * Math.pow(1 - p, 1.5));
      const pos = v.obj.geometry.attributes.position;
      for (let j = 0; j < pos.count; j++) {
        const vx = v.vel[j * 3];
        const vy = v.vel[j * 3 + 1];
        const vz = v.vel[j * 3 + 2];
        pos.setX(j, pos.getX(j) + vx * dt);
        pos.setY(j, pos.getY(j) + vy * dt);
        pos.setZ(j, pos.getZ(j) + vz * dt);
        v.vel[j * 3] = vx * (1 - dt * 1.4);
        /* 越往上越轻，慢慢加速到 2.2m/s 封顶，像被热气托着。 */
        v.vel[j * 3 + 1] = Math.min(2.2, vy + 0.55 * dt);
        v.vel[j * 3 + 2] = vz * (1 - dt * 1.4);
      }
      pos.needsUpdate = true;
    } else if (v.kind === 'orb') {
      const dirX = player.position.x - v.obj.position.x;
      const dirZ = player.position.z - v.obj.position.z;
      const d = Math.hypot(dirX, dirZ) || 1;
      v.obj.position.x += (dirX / d) * dt * 4.2;
      v.obj.position.z += (dirZ / d) * dt * 4.2;
      v.obj.position.y += dt * 0.7;
      v.obj.material.opacity = Math.max(0, 0.85 * (1 - p));
    }
    if (v.t >= v.life) {
      scene.remove(v.obj);
      if (v.obj.geometry) v.obj.geometry.dispose?.();
      if (v.kind === 'splash' || v.kind === 'ripple') v.obj.material.dispose?.();
      if (v.kind === 'ember') v.obj.material.dispose?.();
      trial.vfx.splice(i, 1);
    }
  }
}

function updateBolts(dt) {
  for (let i = trial.bolts.length - 1; i >= 0; i--) {
    const b = trial.bolts[i];
    b.t += dt;
    b.sp.position.x += b.vx * dt;
    b.sp.position.z += b.vz * dt;
    if (b.hostile) {
      b.trailT -= dt;
      if (b.trailT <= 0) {
        b.trailT = 0.09;
        spawnSlash(0.45, '#ff6a4a', Math.atan2(b.vx, b.vz) + Math.PI * 0.5, 0, {
          origin: new THREE.Vector3(b.sp.position.x, b.sp.position.y, b.sp.position.z),
          spin: 1.6,
        });
      }
      const d = Math.hypot(player.position.x - b.sp.position.x, player.position.z - b.sp.position.z);
      if (d < 0.9 && trial.downT <= 0) {
        damagePlayer(b.dmg, { x: b.sp.position.x, z: b.sp.position.z });
        spawnBurst(new THREE.Vector3(b.sp.position.x, 1.1, b.sp.position.z), 0xff5a4a, 12);
        b.t = b.life;
      }
      const fadeH = Math.max(0, 0.9 * (1 - b.t / b.life));
      b.sp.material.opacity = fadeH;
      if (b.glow) b.glow.material.opacity = fadeH * 0.45;
      if (b.t >= b.life) {
        scene.remove(b.sp);
        trial.bolts.splice(i, 1);
      }
      continue;
    }
    b.trailT -= dt;
    if (b.trailT <= 0) {
      b.trailT = 0.07;
      spawnSlash(0.85, '#9fe2ff', Math.atan2(b.vx, b.vz) + Math.PI * 0.5, 0, {
        origin: new THREE.Vector3(b.sp.position.x, b.sp.position.y, b.sp.position.z),
        spin: 2.4,
      });
    }
    for (const e of trial.enemies) {
      if (!e.alive || b.hit.has(e)) continue;
      const d = Math.hypot(e.holder.position.x - b.sp.position.x, e.holder.position.z - b.sp.position.z);
      if (d < 1.35) {
        b.hit.add(e);
        damageEnemy(e, b.dmg, 1.5, b.vx / 16, b.vz / 16, { crit: true, poise: b.poise || 14, perfect: !!b.perfect });
        spawnBurst(new THREE.Vector3(e.holder.position.x, 1.35, e.holder.position.z), 0x9cc8ff, 16);
        spawnRing(0x9cc8ff, 0.3, 1.8, 0.2, new THREE.Vector3(e.holder.position.x, 0.13, e.holder.position.z));
      }
    }
    /* 剑气斩剑影：只断目标，不让整道剑气就此消失。 */
    for (const s of trial.shades) {
      if (s.dead || b.hit.has(s)) continue;
      const d = Math.hypot(s.fig.position.x - b.sp.position.x, s.fig.position.z - b.sp.position.z);
      if (d < 1.3) {
        b.hit.add(s);
        breakShade(s);
      }
    }
    const fade = Math.max(0, 0.95 * (1 - b.t / b.life));
    b.sp.material.opacity = fade;
    if (b.glow) b.glow.material.opacity = fade * 0.55;
    b.sp.scale.x = 0.7 * (1 + Math.sin(b.t * 40) * 0.12);
    if (b.t >= b.life) {
      scene.remove(b.sp);
      trial.bolts.splice(i, 1);
    }
  }
}

function updateNumbers(dt) {
  for (let i = trial.numbers.length - 1; i >= 0; i--) {
    const n = trial.numbers[i];
    n.t += dt;
    n.sp.position.y += n.vy * dt;
    n.vy *= 1 - dt * 1.4;
    const p = n.t / n.life;
    n.sp.material.opacity = Math.max(0, 1 - p);
    n.sp.scale.setScalar(1 + p * 0.22);
    if (n.t >= n.life) {
      scene.remove(n.sp);
      trial.numbers.splice(i, 1);
    }
  }
}

function updateFalling(dt, t) {
  for (let i = trial.falling.length - 1; i >= 0; i--) {
    const s = trial.falling[i];
    s.t += dt;
    if (s.mark && !s.hit) {
      const k = clamp((s.t + 1.4) / 1.6, 0, 1);
      s.mark.material.opacity = 0.18 + 0.32 * k;
      s.mark.scale.setScalar(0.8 + k * 0.5);
    }
    if (s.t < 0) continue;
    if (!s.hit) {
      s.mesh.position.y -= dt * 28;
      s.mesh.rotation.y += dt * 9;
      if (s.mesh.position.y <= 0.35) {
        s.hit = true;
        s.mesh.visible = false;
        if (s.mark) {
          scene.remove(s.mark);
          s.mark = null;
        }
        const p = new THREE.Vector3(s.tx, 0.3, s.tz);
        if (s.hostile) {
          spawnBurst(p, 0xff5a3a, 18);
          spawnSparks(new THREE.Vector3(s.tx, 0.4, s.tz), '#ff8a6a', 16, { x: 0, z: 0 });
          spawnDust(p, 12);
          spawnRing(0xff3a2a, 0.4, 2.8, 0.32, new THREE.Vector3(s.tx, 0.13, s.tz));
          trial.shake = Math.max(trial.shake, 0.16);
          const d = Math.hypot(player.position.x - s.tx, player.position.z - s.tz);
          if (d < 1.45 && trial.downT <= 0) damagePlayer(s.dmg, { x: s.tx, z: s.tz });
        } else {
          spawnBurst(p, s.perfect ? 0xfff4d6 : 0xbfe8ff, 18);
          spawnSparks(new THREE.Vector3(s.tx, 0.4, s.tz), s.perfect ? '#fff4d6' : '#d6f4ff', 12, { x: 0, z: 0 });
          spawnDust(p, 10);
          spawnRing(s.perfect ? 0xffe3a6 : 0x9cc8ff, 0.4, 2.4, 0.3, new THREE.Vector3(s.tx, 0.13, s.tz));
          trial.shake = Math.max(trial.shake, 0.12);
          for (const e of trial.enemies) {
            if (!e.alive) continue;
            const d = Math.hypot(e.holder.position.x - s.tx, e.holder.position.z - s.tz);
            if (d < 1.35)
              damageEnemy(
                e,
                s.dmg,
                1.2,
                (e.holder.position.x - s.tx) / (d || 1),
                (e.holder.position.z - s.tz) / (d || 1),
                { crit: true, poise: s.poise || 16, perfect: s.perfect, ignoreGuard: true }
              );
          }
        }
      }
    } else {
      scene.remove(s.mesh);
      if (s.mark) scene.remove(s.mark);
      trial.falling.splice(i, 1);
    }
  }
}

function updateEnemyBars() {
  const v = new THREE.Vector3();
  for (const e of trial.enemies) {
    if (!e.alive) continue;
    if (e.poiseFill) e.poiseFill.style.width = `${clamp((e.poise / e.poiseMax) * 100, 0, 100)}%`;
    v.set(e.holder.position.x, e.barH || 2.08, e.holder.position.z).project(camera);
    const on = v.z < 1 && v.z > -1 && v.x > -0.92 && v.x < 0.92 && v.y > -0.9 && v.y < 0.9;
    if (on) {
      e.bar.classList.add('show');
      e.bar.style.left = `${(v.x * 0.5 + 0.5) * innerWidth}px`;
      e.bar.style.top = `${(-v.y * 0.5 + 0.5) * innerHeight}px`;
    } else {
      e.bar.classList.remove('show');
    }
  }
}


/* ------------------------------ 控制 ------------------------------ */

let camYaw = 0;
let camPitch = 0.27;
let zoom = 1;
let playerYaw = Math.PI;
let velX = 0;
let velZ = 0;
let bobT = 0;
let stepDist = 0;
let nearSpot = null;
const keys = { w: false, a: false, s: false, d: false, shift: false };

/* 浏览器要求先有用户手势才允许出声：第一次按键/点击时把底噪与 W7-C2 后山曲建起来。 */
let audioAwake = false;
let bgmKicked = false;
function wakeAudio() {
  if (!bgmKicked) {
    bgmKicked = true;
    try { bgm.start({ scene: 'backhill' }); } catch { /* ignore */ }
  }
  if (audioAwake) return;
  audioAwake = ambienceInit();
}

function soundEnabled() {
  return readAudioSettings().sound;
}

function updateSoundButton() {
  const b = $('#btn-sound');
  if (!b) return;
  const on = soundEnabled();
  b.textContent = on ? '声 · 开' : '声 · 静';
  b.classList.toggle('off', !on);
}

function toggleSound() {
  saveAudioSettings({ sound: !soundEnabled() });
  updateSoundButton();
  if (soundEnabled()) {
    audioAwake = false;
    wakeAudio();
    sfx('click', true);
  } else {
    ambienceSync();
  }
}

/* R-22 v2 B5/B6 联动：三界门回大世界出口（query 契约）
 *   入口：backhill.html?from=yunjian（自大世界后山锚点落风而来）
 *   出口：回 · 大世界 → yunjian.html?spawn=backhill（盖层 460ms，总转场 ≤1.2s）
 * 不改后山环境/推门/存档代码；B4 改 backhill 环境时按本 query 契约保留此出口。 */
const YUNJIAN_TRANSITION_MS = 380;
const YUNJIAN_TRANSITION_SKIP_MS = 60;
const HOME_TRANSITION_MS = 380;
const TO_YUNJIAN_URL = './yunjian.html?spawn=backhill';
let yunjianLeaving = false;
let homeLeaving = false;
let leaveJumped = false;
let leaveTimer = 0;
let leaveTarget = '';

/* R-23 C1/C2：盖层转场统一入口（时长/缓动在 backhill.html #yj-transition，
 * 160ms 淡入；任意键或点击可立即跳；页内不发黑屏等待）。 */
function showCoverAndGo(target, kicker, title, sub, marker) {
  leaveTarget = target;
  leaveJumped = false;
  const tr = document.getElementById('yj-transition');
  if (tr) {
    const k = tr.querySelector('.yj-tr-kicker');
    const t = tr.querySelector('.yj-tr-title');
    const s = tr.querySelector('.yj-tr-sub');
    if (k && kicker) k.textContent = kicker;
    if (t && title) t.textContent = title;
    if (s && sub) s.textContent = sub;
    tr.classList.add('show');
    tr.setAttribute('aria-hidden', 'false');
  }
  window[marker] = performance.now();
  clearTimeout(leaveTimer);
  leaveTimer = setTimeout(jumpLeave, HOME_TRANSITION_MS);
}
function jumpLeave() {
  if (leaveJumped || !leaveTarget) return false;
  leaveJumped = true;
  clearTimeout(leaveTimer);
  location.href = leaveTarget;
  return true;
}
window.addEventListener('keydown', (e) => {
  if (!leaveTarget || leaveJumped) return;
  if (e.repeat) return;
  if (!['Escape', 'Enter', 'Space', 'KeyE', 'KeyR'].includes(e.code)) return;
  e.preventDefault();
  jumpLeave();
}, { capture: true });
document.getElementById('yj-transition')?.addEventListener('pointerdown', (e) => {
  if (!leaveTarget || leaveJumped) return;
  e.preventDefault();
  jumpLeave();
});

function goYunjian() {
  if (yunjianLeaving || homeLeaving) return false;
  yunjianLeaving = true;
  sfx('click');
  showCoverAndGo(TO_YUNJIAN_URL, '御 剑 · 回 灵 墟 山', '云 游 · 大 世 界', '后山三界门 · 落风处 · 任意键跳过', '__backhillYunjianLeaveAt');
  return true;
}

function goHome() {
  if (homeLeaving) return false;
  sfx('click');
  /* 嵌在灵墟里：把「归」交还给父页面，由它关闭 iframe 并结算信物。 */
  if (EMBED) {
    try {
      window.parent.postMessage({ type: 'lingxu:backhill-return' }, location.origin);
    } catch {}
    return;
  }
  /* 另开一页时也通知一声，原来的灵墟页签能立刻刷新状态。 */
  try {
    if (window.opener && !window.opener.closed) {
      window.opener.postMessage({ type: 'lingxu:backhill-return' }, location.origin);
    }
  } catch {}
  const from = QUERY.get('from') || '';
  /* R-23 C2：自舆图 / 大世界落风而来 → 回舆图（scenes.html?scene=map），带盖层不黑屏。 */
  if (from === 'lingxu2d' || from === 'yunjian') {
    homeLeaving = true;
    /* 若是从 2D 另开页进来的，原页还在；通知后在本页回舆图，避免 window.close 后空窗。 */
    if (from === 'lingxu2d') {
      try {
        if (window.opener && !window.opener.closed) {
          window.opener.postMessage({ type: 'lingxu:backhill-return' }, location.origin);
        }
      } catch {}
    }
    showCoverAndGo('./scenes.html?scene=map', '归 · 灵 墟', '舆 图', '山门风歇 · 任意键跳过', '__backhillHomeLeaveAt');
    return true;
  }
  if (from === 'realm') {
    homeLeaving = true;
    showCoverAndGo('./scenes.html?scene=realm', '归 · 灵 墟', '后 山', '秘境灯还亮着 · 任意键跳过', '__backhillHomeLeaveAt');
    return true;
  }
  homeLeaving = true;
  showCoverAndGo('./index.html?from=backhill#auto', '归 · 灵 墟', '山 门', '风把你送回山门外 · 任意键跳过', '__backhillHomeLeaveAt');
  return true;
}

function onKeyDown(e) {
  wakeAudio();
  /* 心魔签：1 接、2 或 Esc 不接。 */
  if (pactOpen) {
    const ck = e.key.toLowerCase();
    if (ck === '1' || e.key === 'Enter') acceptPact(true);
    else if (ck === '2' || e.key === 'Escape') acceptPact(false);
    else if (ck === '3') setPactDaily(!pactDaily);
    e.preventDefault();
    return;
  }
  if (resultOpen) {
    if (e.key === 'Escape' || e.key === 'e' || e.key === 'E' || e.key === ' ' || e.key === 'Enter') {
      closeResult();
    }
    e.preventDefault();
    return;
  }
  /* 选词条时只认 1/2/3，其他输入一律不往下走，免得误触把试炼关掉。 */
  if (trial.choosing) {
    const ck = e.key.toLowerCase();
    if (ck === '1' || ck === '2' || ck === '3') pickBoon(Number(ck) - 1);
    else if (e.key === 'Escape') toast('先择一式，再续下一叠');
    e.preventDefault();
    return;
  }
  if (codexOpen) {
    const ck = e.key.toLowerCase();
    if (ck === '1' || ck === '2' || ck === '3') setDifficulty(Number(ck) - 1);
    else if (e.key === 'Escape' || ck === 'h' || e.key === ' ') closeCodex();
    e.preventDefault();
    return;
  }
  if (steleOpen) {
    if (e.key === 'Escape' || e.key === 'e' || e.key === 'E' || e.key === ' ') closeStele();
    e.preventDefault();
    return;
  }
  if (portalOpen) {
    if (e.key === 'Escape') { closePortal(); e.preventDefault(); }
    else if (e.key === 'Enter' || e.key === ' ' || e.key === 'e' || e.key === 'E') {
      const skip = portal.__skipReveal;
      if (skip && !portal.classList.contains('reveal')) { skip(); e.preventDefault(); }
    }
    return;
  }
  if (dialogueOpen) {
    if (e.key === 'Escape') {
      closeDialogue(false);
      e.preventDefault();
    } else if (e.key === 'e' || e.key === 'E' || e.key === ' ' || e.key === 'Enter') {
      if (!e.repeat) advanceDialogue();
      e.preventDefault();
    }
    return;
  }
  if (e.key === 'Escape') {
    if (trial.active) {
      endTrial(false);
      toast('收剑 · 心魔自散');
      return;
    }
    goHome();
    return;
  }
  const k = e.key.toLowerCase();
  if (trial.active) {
    /* 出招用 e.code 判空格，避免 e.key 在不同键盘布局下变成别的字符。 */
    const skillKey =
      e.code === 'Space' ? 'SPACE' :
      k === 'j' ? 'J' :
      k === 'k' ? 'K' :
      k === 'q' ? 'Q' :
      k === 'f' ? 'F' :
      k === 'r' ? 'R' : null;
    if (skillKey) {
      if (!e.repeat) castSkill(skillKey);
      e.preventDefault();
      return;
    }
  }
  if (k === 'w' || k === 'arrowup') keys.w = true;
  else if (k === 's' || k === 'arrowdown') keys.s = true;
  else if (k === 'a' || k === 'arrowleft') keys.a = true;
  else if (k === 'd' || k === 'arrowright') keys.d = true;
  else if (k === 'shift') keys.shift = true;
  else if (k === 'e') {
    if (nearNpc) openDialogue(nearNpc);
    else if (nearScar) inspectScar(nearScar);
    else if (nearStele) openStele();
    else if (nearSpot) openPortal(nearSpot.id);
  } else if (k === 't') {
    requestTrial();
  } else if (k === 'n') {
    toggleWeather();
  } else if (k === 'h') {
    openCodex();
  }
}

function onKeyUp(e) {
  const k = e.key.toLowerCase();
  if (k === 'w' || k === 'arrowup') keys.w = false;
  else if (k === 's' || k === 'arrowdown') keys.s = false;
  else if (k === 'a' || k === 'arrowleft') keys.a = false;
  else if (k === 'd' || k === 'arrowright') keys.d = false;
  else if (k === 'shift') keys.shift = false;
}
window.addEventListener('keydown', onKeyDown);
window.addEventListener('keyup', onKeyUp);

/* 触屏：左摇杆走位，右侧四个按钮复用键盘通道。
   桌面端 #touch-ui 不显示，这段监听挂了也不会触发。 */
(() => {
  const stick = document.getElementById('touch-stick');
  const knob = stick && stick.querySelector('i');
  if (stick && knob) {
    let stickId = null;
    const setStick = (x, y) => {
      const r = stick.getBoundingClientRect();
      let dx = x - (r.left + r.width / 2);
      let dy = y - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy) || 1;
      const m = Math.min(1, 42 / d);
      dx *= m; dy *= m;
      knob.style.transform = `translate(${dx}px, ${dy}px)`;
      keys.a = dx < -12;
      keys.d = dx > 12;
      keys.w = dy < -12;
      keys.s = dy > 12;
    };
    const clearStick = () => {
      stickId = null;
      knob.style.transform = '';
      keys.a = keys.d = keys.w = keys.s = false;
    };
    stick.addEventListener('pointerdown', (e) => {
      wakeAudio();
      stickId = e.pointerId;
      stick.setPointerCapture(e.pointerId);
      setStick(e.clientX, e.clientY);
      e.preventDefault();
    });
    stick.addEventListener('pointermove', (e) => {
      if (e.pointerId === stickId) setStick(e.clientX, e.clientY);
    });
    stick.addEventListener('pointerup', clearStick);
    stick.addEventListener('pointercancel', clearStick);
  }

  const fireKey = (type, key, code) => {
    window.dispatchEvent(new KeyboardEvent(type, { key, code: code || '', bubbles: true }));
  };
  document.querySelectorAll('#touch-actions [data-touch]').forEach((b) => {
    const k = b.dataset.touch;
    if (k === 'e') {
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault(); wakeAudio();
        fireKey('keydown', 'e', 'KeyE');
        setTimeout(() => fireKey('keyup', 'e', 'KeyE'), 30);
      });
    } else if (k === 'shift') {
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); wakeAudio(); fireKey('keydown', 'Shift', 'ShiftLeft'); });
      b.addEventListener('pointerup', () => fireKey('keyup', 'Shift', 'ShiftLeft'));
      b.addEventListener('pointerleave', () => fireKey('keyup', 'Shift', 'ShiftLeft'));
    } else if (k === 'space') {
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); wakeAudio(); fireKey('keydown', ' ', 'Space'); });
      b.addEventListener('pointerup', () => fireKey('keyup', ' ', 'Space'));
      b.addEventListener('pointerleave', () => fireKey('keyup', ' ', 'Space'));
    } else {
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); wakeAudio(); fireKey('keydown', k, `Key${k.toUpperCase()}`); });
      b.addEventListener('pointerup', () => fireKey('keyup', k, `Key${k.toUpperCase()}`));
      b.addEventListener('pointerleave', () => fireKey('keyup', k, `Key${k.toUpperCase()}`));
    }
  });
})();

let dragging = false;
let lastX = 0;
let lastY = 0;
let downX = 0;
let downY = 0;

renderer.domElement.addEventListener('pointerdown', (e) => {
  wakeAudio();
  if (portalOpen || pactOpen || resultOpen || codexOpen) return;
  dragging = true;
  lastX = e.clientX;
  lastY = e.clientY;
  downX = e.clientX;
  downY = e.clientY;
});
renderer.domElement.addEventListener('pointermove', (e) => {
  if (!dragging || portalOpen || codexOpen) return;
  camYaw -= (e.clientX - lastX) * 0.0052;
  camPitch = clamp(camPitch + (e.clientY - lastY) * 0.0031, -0.06, 0.92);
  lastX = e.clientX;
  lastY = e.clientY;
});
renderer.domElement.addEventListener('pointerup', (e) => {
  dragging = false;
  if (portalOpen || codexOpen) return;
  if (Math.hypot(e.clientX - downX, e.clientY - downY) > 10) return;
  // 轻点画面里离得最近的入口，也直接进
  if (nearSpot) openPortal(nearSpot.id);
});
renderer.domElement.addEventListener('wheel', (e) => {
  if (portalOpen || codexOpen) return;
  zoom = clamp(zoom + e.deltaY * 0.0011, 0.62, 1.65);
}, { passive: true });
renderer.domElement.addEventListener('pointerleave', () => {
  dragging = false;
});
promptEl.addEventListener('click', () => {
  wakeAudio();
  if (nearNpc) openDialogue(nearNpc);
  else if (nearScar) inspectScar(nearScar);
  else if (nearStele) openStele();
  else if (nearSpot) openPortal(nearSpot.id);
});

function resolveCollisions(x, z) {
  for (const c of colliders) {
    const dx = x - c.x;
    const dz = z - c.z;
    const d = Math.hypot(dx, dz);
    if (d < c.r && d > 1e-4) {
      x = c.x + (dx / d) * c.r;
      z = c.z + (dz / d) * c.r;
    }
  }
  const r = Math.hypot(x, z - 2);
  if (r > 54) {
    x = (x / r) * 54;
    z = 2 + ((z - 2) / r) * 54;
  }
  return [x, z];
}

/* 地面材质：石坪、灵道、两条斜路算石板，其余算草地。
 * 只给脚步音色和雨天溅水用，不参与碰撞。 */
const STONE_PATHS = [
  { ax: -13.48, az: 10.76, bx: -3.32, bz: -8.76 },
  { ax: 3.32, az: 10.76, bx: 13.48, bz: -8.76 },
];
let lastStepSurface = 'stone';
let rainSplashCount = 0;
let rainRippleCount = 0;
function groundSurfaceAt(x, z) {
  if (Math.hypot(x, z + 2) <= 24.4) return 'stone';
  /* 出生点这段主路铺到石坪外，最后几步仍是石板。 */
  if (Math.abs(x) < 3.75 && z > -11 && z < 24.9) return 'stone';
  for (const p of STONE_PATHS) {
    const vx = p.bx - p.ax;
    const vz = p.bz - p.az;
    const t = clamp(((x - p.ax) * vx + (z - p.az) * vz) / (vx * vx + vz * vz), 0, 1);
    if (Math.hypot(x - (p.ax + vx * t), z - (p.az + vz * t)) < 2.8) return 'stone';
  }
  return 'grass';
}

/* 镜头遮挡：把树、石、塔当成竖直圆柱，检查人物到理想机位这条线段。
 * 半径小的灯柱、竹竿不参与，避免镜头贴边时一直抽动。 */
function cameraBlockedFraction(px, pz, tx, tz) {
  const dx = tx - px;
  const dz = tz - pz;
  const len2 = dx * dx + dz * dz;
  if (len2 < 1e-6) return 1;
  let best = 1;
  for (const c of colliders) {
    if (c.r < 0.75 || c.low) continue;
    const fx = px - c.x;
    const fz = pz - c.z;
    const rr = c.r + 0.25;
    const cc = fx * fx + fz * fz - rr * rr;
    if (cc <= 0) continue;
    const b = fx * dx + fz * dz;
    const disc = b * b - len2 * cc;
    if (disc <= 0) continue;
    const t = (-b - Math.sqrt(disc)) / len2;
    if (t > 0.02 && t < best) best = t;
  }
  return best;
}

/* ------------------------------ 传送门 ------------------------------ */

const PORTALS = {
  abyss: {
    kicker: 'ABYSS · 试炼塔',
    title: '心 渊',
    barKicker: 'ABYSS · 试炼塔',
    name: '心渊',
    sub: '推门而下 · 每一层由你选路',
    note: '战 · 缘 · 宝 · 息 · 市 · 渊',
    url: './abyss.html?from=backhill&embed=1',
  },
  grove: {
    kicker: 'GROVE · 雾林外径',
    title: '雾 林',
    barKicker: 'GROVE · 后山第一程',
    name: '雾林',
    sub: '雾门开启 · 循灯而行，灵龛为凭',
    note: 'WASD 行走 · Shift 疾行 · Space 跳跃 · E 灵龛 · J 斩',
    url: './secret-realm.html?from=backhill&embed=1&map=wuling',
  },
  court: {
    kicker: 'JINDENG · 夜叩山门',
    title: '烬 灯',
    barKicker: 'JINDENG · 夜叩山门',
    name: '烬灯',
    sub: '灯下赴死 · 七阵白骨，斩尽才肯亮',
    note: 'WASD 移动 · 左键连斩 · K 格挡 · 空格闪避',
    url: './jindeng.html?from=backhill&embed=1',
  },
  dungeon: {
    kicker: 'BARROWS · 剑冢崖',
    title: '剑 冢',
    barKicker: 'BARROWS · 万剑归土',
    name: '剑冢',
    sub: '白骨剑冢 · 剑意还活着',
    note: '探索剑冢 · 斩白骨剑士 · 收剑魂剑意',
    url: './secret-realm.html?from=backhill&embed=1&map=jianzhong',
  },
  yaogu: {
    kicker: 'HERB VALLEY · 药谷',
    title: '药 谷',
    barKicker: 'HERB VALLEY · 后山第二程',
    name: '药谷',
    sub: '瘴气封门 · 采灵草净化',
    note: 'WASD 行走 · E 采药 / 灵龛 · J 斩 · K 闪',
    url: './secret-realm.html?from=backhill&embed=1&map=yaogu',
  },
  leize: {
    kicker: 'THUNDER MARSH · 雷泽',
    title: '雷 泽',
    barKicker: 'THUNDER MARSH · 断雷道',
    name: '雷泽',
    sub: '雨幕与断雷 · 机关后的残像',
    note: 'WASD 行走 · E 机关 / 灵龛 · J 斩 · K 闪 · L 剑气',
    url: './secret-realm.html?from=backhill&embed=1&map=leize',
  },
  scenes: {
    kicker: 'SCENES · 仙途',
    title: '仙 途',
    barKicker: 'SCENES · 山海旧梦',
    name: '仙途',
    sub: '云上钓台 · 山海旧梦',
    note: '浏览场景 · 寻十二洞天线索',
    url: './scenes.html?from=backhill&embed=1',
  },
};

let portalOpen = false;
let currentGame = null;
let closeTimer = null;
let portalOpenAt = 0;
let portalRevealAt = 0;
let portalCloseAt = 0;
const PORTAL_REVEAL_DELAY = 60;
const PORTAL_REVEAL_FALLBACK = 1200;
const PORTAL_CLOSE_MS = 300;

function setHubActive(on) {
  hubActive = on;
  if (on) prev = performance.now();
}

function openPortal(id) {
  if (portalOpen) return;
  const def = PORTALS[id];
  if (!def) return;
  sfx('open', true);
  if (dialogueOpen) closeDialogue(false);
  if (trial.active) endTrial(false);
  const spot = spots.find((s) => s.id === id);
  portalOpen = true;
  currentGame = id;
  portalOpenAt = performance.now();
  portalRevealAt = 0;
  setHubActive(false);
  setPrompt('');
  window.__backhillPortalAt = portalOpenAt;

  // 从入口在屏幕上的位置展开
  if (spot) {
    const p = spot.anchor.clone().project(camera);
    const px = (p.x * 0.5 + 0.5) * innerWidth;
    const py = (-p.y * 0.5 + 0.5) * innerHeight;
    portal.style.setProperty('--px', `${px}px`);
    portal.style.setProperty('--py', `${py}px`);
  } else {
    portal.style.setProperty('--px', '50%');
    portal.style.setProperty('--py', '50%');
  }

  pvKicker.textContent = def.kicker;
  pvTitle.textContent = def.title;
  pvSub.textContent = `${def.sub} · 点击跳过`;
  pbKicker.textContent = def.barKicker;
  pbName.textContent = def.name;
  pbNote.textContent = def.note;

  portal.classList.remove('reveal');
  portal.classList.add('open');
  portal.setAttribute('aria-hidden', 'false');
  clearTimeout(closeTimer);
  window.__backhillPortalOpenClsMs = Math.round(performance.now() - portalOpenAt);

  frameWrap.innerHTML = '';
  let iframe = null;
  let revealed = false;
  const reveal = () => {
    if (revealed || !portalOpen) return;
    revealed = true;
    portalRevealAt = performance.now();
    window.__backhillPortalRevealAt = portalRevealAt;
    portal.dataset.revealMs = String(Math.round(portalRevealAt - portalOpenAt));
    portal.classList.add('reveal');
    try {
      iframe?.focus?.();
    } catch {}
  };
  /* 推门可跳过点：等待 iframe 时点盖层/按 Enter/Space 立即揭开；Esc 取消关闭。 */
  const skipOnce = () => {
    if (portalOpen && !revealed) reveal();
  };
  portal.__skipReveal = skipOnce;
  /* 先让推门盖层落一帧（有按下去的即时反馈），再挂 iframe；
   * 兜底 1.2s 从挂 iframe 之前就开始计时，子页慢也不会一直卡在「正在推门」。 */
  setTimeout(reveal, PORTAL_REVEAL_FALLBACK);
  setTimeout(() => {
    if (!portalOpen) return;
    iframe = document.createElement('iframe');
    iframe.title = def.name;
    iframe.allow = 'fullscreen; autoplay; gamepad; pointer-lock; accelerometer; gyroscope';
    iframe.setAttribute('allowfullscreen', '');
    iframe.src = def.url;
    frameWrap.appendChild(iframe);
    iframe.addEventListener('load', () => setTimeout(reveal, PORTAL_REVEAL_DELAY));
  }, 60);
}

function closePortal() {
  if (!portalOpen) return;
  sfx('click');
  portalOpen = false;
  portalCloseAt = performance.now();
  portal.__skipReveal = null;
  /* 烬灯是独立的整包小游戏，不写后山存档；只记一笔"进去过"。 */
  if (currentGame === 'court') {
    try {
      localStorage.setItem('backhill.jindeng.visited.v1', '1');
    } catch {}
  }
  portal.classList.remove('reveal');
  clearTimeout(closeTimer);
  const frameEl = frameWrap.firstElementChild;
  /* R-23 C1：先把子页卸下，别让重 iframe 拖住归秘境的盖层定时器。 */
  if (frameEl) {
    try {
      frameEl.src = 'about:blank';
    } catch {}
  }
  frameWrap.innerHTML = '';
  closeTimer = setTimeout(() => {
    portal.classList.remove('open');
    portal.setAttribute('aria-hidden', 'true');
    window.__backhillPortalClosedAt = performance.now();
    setHubActive(true);
    updateStatus();
  }, PORTAL_CLOSE_MS);
  currentGame = null;
}

function toast(text) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = text;
  toastWrap.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  setTimeout(() => {
    el.classList.remove('show');
    setTimeout(() => el.remove(), 400);
  }, 2600);
}

function gameReturn(game, summary = null) {
  if (game === 'dungeon') game = 'grove';
  if (!portalOpen) {
    // 子页面可能已经自己关了，补一条回声
  }
  closePortal();
  setTimeout(() => {
    let line = '';
    if (game === 'abyss') {
      try {
        const last = JSON.parse(localStorage.getItem('lingxu.abyss.lastrun.v1') || 'null');
        if (last) {
          line = `自心渊归来 · ${last.victory ? '破渊' : '道陨'} · 第 ${Math.max(1, last.layer)} / ${last.floorCount} 层`;
        } else {
          line = '自心渊归来 · 回声已记下';
        }
      } catch {
        line = '自心渊归来 · 回声已记下';
      }
    } else if (game === 'grove') {
      if (summary && (summary.kills || summary.herbs || summary.intent)) {
        const bits = [];
        if (summary.herbs) bits.push(`灵草 ${summary.herbs}`);
        if (summary.kills) bits.push(`斩妖 ${summary.kills}`);
        if (summary.intent) bits.push(`剑意 +${summary.intent}`);
        line = `自后山归来 · ${bits.join(' · ')}`;
      } else {
        let shrines = 0;
        try {
          const realm = JSON.parse(localStorage.getItem('lingxu.secret-realm.v2') || 'null');
          for (const k of Object.keys(realm?.lit || {})) shrines += (realm.lit[k] || []).length;
        } catch {}
        line = shrines
          ? `自后山归来 · 灵龛 ${shrines} 处已亮`
          : '自后山归来 · 雾气还缠在剑上';
      }
    } else if (game === 'court') {
      const s = summary || null;
      if (s?.dead) {
        line = '自烬灯归来 · 道陨';
      } else if (s?.defeated) {
        line = `自烬灯归来 · 力竭${s.kills ? ` · 斩妖 ${s.kills}` : ''}`;
      } else if (s && (s.relics || s.bossDone || s.kills)) {
        const bits = [];
        if (s.relics) bits.push(`信物 ${s.relics} 件`);
        if (s.bossDone) bits.push('内殿已破');
        if (s.kills) bits.push(`斩妖 ${s.kills}`);
        line = `自烬灯归来 · ${bits.join(' · ')}`;
      } else {
        line = '自烬灯归来 · 灯还亮着';
      }
    }
    if (line) toast(line);
    updateStatus();
  }, 340);
}

window.addEventListener('message', (e) => {
  if (e.origin !== location.origin) return;
  const type = e.data?.type;
  if (type === 'backhill:game-return') {
    gameReturn(e.data.game || currentGame || '', e.data.summary || null);
  } else if (type === 'lingxu:abyss-return') {
    gameReturn('abyss');
  } else if (type === 'backhill:open-portal') {
    /* 子地图（如雾林塔前）请求推开另一扇门：先收掉当前子页再开门。 */
    const target = e.data.portal;
    if (!portalOpen) return;
    closePortal();
    setTimeout(() => openPortal(target), 900);
  }
});

$('#p-close').addEventListener('click', () => {
  closePortal();
  setTimeout(updateStatus, 300);
});
/* R-23 C1：推门盖层可点击跳过等待（只在尚未揭开时生效）。 */
document.querySelector('#portal .p-veil')?.addEventListener('pointerdown', (e) => {
  if (!portalOpen || portal.classList.contains('reveal')) return;
  e.preventDefault();
  const skip = portal.__skipReveal;
  if (skip) skip();
});
$('#btn-home').addEventListener('click', goHome);
const yunjianBtn = document.getElementById('btn-yunjian');
if (yunjianBtn) yunjianBtn.addEventListener('click', goYunjian);
const weatherBtn = document.querySelector('#btn-weather');
if (weatherBtn) {
  weatherBtn.addEventListener('click', () => {
    wakeAudio();
    toggleWeather();
  });
}
const soundBtn = document.querySelector('#btn-sound');
if (soundBtn) soundBtn.addEventListener('click', toggleSound);
updateSoundButton();
const stCloseBtn = document.querySelector('#st-close');
if (stCloseBtn) stCloseBtn.addEventListener('click', closeStele);
const codexBtn = document.querySelector('#btn-codex');
if (codexBtn) codexBtn.addEventListener('click', () => (codexOpen ? closeCodex() : openCodex()));
$('#cx-close')?.addEventListener('click', closeCodex);
$('#pk-accept')?.addEventListener('click', () => acceptPact(true));
$('#pk-decline')?.addEventListener('click', () => acceptPact(false));
$('#pk-daily')?.addEventListener('click', () => setPactDaily(!pactDaily));
$('#rs-close')?.addEventListener('click', closeResult);
$('#dlg-close').addEventListener('click', () => closeDialogue(true));

/* ------------------------------ 状态 ------------------------------ */

function readAbyssBest() {
  try {
    const raw = JSON.parse(localStorage.getItem('lingxu.abyss.save.v1') || '{}');
    const bests = raw.bests || {};
    return Math.max(0, Number(bests.short) || 0, Number(bests.standard) || 0, Number(bests.deep) || 0);
  } catch {
    return 0;
  }
}

function updateStatus() {
  /* 后山是灵墟的后山：把门外那本 2D 存档里的名字与境界读进来，
     这里只读不写，免得两边各存一份主角。 */
  const outerEl = $('#st-outer');
  if (outerEl) {
    try {
      const save = JSON.parse(localStorage.getItem('lingxu.save.v1') || 'null');
      const l = save?.life || {};
      const ranks = ['练气', '筑基', '金丹', '元婴', '化神'];
      const rank = ranks[Math.max(0, Math.min(ranks.length - 1, Number(l.realm) || 0))];
      /* 后山四处练的东西都折在同一个数里：这里的战力就是门外那个人的战力。
         印记以盘上为准——刚从小游戏回来时，存档里的 trial 可能还没同步。 */
      const trial = marksOfSave(save).bonus;
      l.trial = trial;
      outerEl.textContent = `灵 墟 · ${l.name || '未名'} · ${rank} · 战力 ${powerOfSave(save)}${
        trial ? `（试炼 +${trial}）` : ''
      }`;
    } catch {
      outerEl.textContent = '灵 墟 · 未 名';
    }
  }
  /* 三处门径 + 试剑坪各留了几枚印记，柜台上一眼能看全：
     练到哪一层不是只换一句文案，是实实在在折进外面的战力。 */
  let marks = { sword: 0, abyss: 0, trial: 0 };
  try {
    marks = marksOfSave(JSON.parse(localStorage.getItem('lingxu.save.v1') || 'null')).marks;
  } catch {}
  const best = readAbyssBest();
  $('#st-abyss').textContent = (best ? `最深 ${best} 层` : '未入') + ` · 印 ${marks.abyss}/6`;
  {
    let lit = 0;
    let total = 3;
    try {
      const realm = JSON.parse(localStorage.getItem('lingxu.secret-realm.v1') || 'null');
      lit = Array.isArray(realm?.lit) ? realm.lit.length : 0;
    } catch {}
    $('#st-grove').textContent = (lit ? `灵龛 ${lit} / ${total}` : '未入') + ` · 印 ${marks.sword}/6`;
  }
  let court = '未入';
  try {
    if (localStorage.getItem('backhill.jindeng.visited.v1')) court = '已访';
  } catch {}
  $('#st-court').textContent = court;

  const npcEl = $('#st-npc');
  if (npcEl) {
    const talked = npcs.filter((n) => n.talked).length;
    npcEl.textContent = `${talked} / ${npcs.length || NPC_DEFS.length}`;
  }
  const trialEl = $('#st-trial');
  if (trialEl) {
    if (trial.active) trialEl.textContent = `应战 ${trial.wave + 1} / ${trial.waves}`;
    else if (trial.cleared) {
      let best = 0;
      try {
        best = JSON.parse(localStorage.getItem('lingxu.backhill.trial.v1') || 'null')?.bestTime || 0;
      } catch {}
      trialEl.textContent = (best ? `已过 ${best}s` : '已过') + ` · 印 ${marks.trial}/3`;
    } else trialEl.textContent = '未试';
  }
}

/* ------------------------------ 提示与标签 ------------------------------ */

function setPrompt(text, sub, key = 'E') {
  if (!text) {
    promptEl.classList.remove('show');
    return;
  }
  if (promptText.dataset.main !== text || promptText.dataset.sub !== sub) {
    promptText.dataset.main = text;
    promptText.dataset.sub = sub || '';
    promptText.innerHTML = `${text}${sub ? `<small>${sub}</small>` : ''}`;
  }
  if (pKey) pKey.textContent = key;
  promptEl.classList.add('show');
}

function updateLabels(t) {
  const w = innerWidth;
  const h = innerHeight;
  let best = null;
  let bestD = 1e9;
  const v = new THREE.Vector3();
  spots.forEach((s) => {
    const d = Math.hypot(player.position.x - s.pos.x, player.position.z - s.pos.z);
    s.dist = d;
    if (d < bestD) {
      bestD = d;
      best = s;
    }
    const near = d < 9.5;
    const hot = d < s.radius + 3.4;
    const target = hot ? 1 : near ? 0.45 : 0;
    s.op = (s.op || 0) + (target - (s.op || 0)) * 0.14;
    s.label.style.opacity = String(s.op);
    v.copy(s.anchor).project(camera);
    const onScreen = v.z < 1 && v.z > -1;
    const sx = (v.x * 0.5 + 0.5) * w;
    const sy = (-v.y * 0.5 + 0.5) * h;
    s.label.style.transform = `translate(${sx}px, ${sy}px)`;
    s.label.style.display = onScreen && d < 46 ? 'block' : 'none';
    s.label.classList.toggle('near', hot);
    if (s.ring) {
      s.ring.material.opacity = (hot ? 0.52 : 0.13) + Math.sin(t * 2.1 + s.pos.x) * (hot ? 0.08 : 0.03);
      s.ring.rotation.z += 0.0025;
    }
  });
  nearSpot = best && bestD < best.radius + 2.6 ? best : null;
  /* 试剑碑单独算距离：它在坪外一步，别抢试剑坪的 T 提示。 */
  nearStele =
    !trial.active &&
    !portalOpen &&
    !dialogueOpen &&
    !steleOpen &&
    !codexOpen &&
    !pactOpen &&
    !resultOpen &&
    Math.hypot(player.position.x - STELE_POS.x, player.position.z - STELE_POS.z) < 2.9;
  if (portalOpen || dialogueOpen || steleOpen || codexOpen || pactOpen || resultOpen) {
    setPrompt('');
  } else if (nearNpc) {
    setPrompt(`与 ${nearNpc.name.replace(/\s/g, '')} 交谈`, '听一叙三界旧事', 'E');
  } else if (nearScar) {
    setPrompt(
      scarsFound.has(nearScar.id) ? `再看 剑 痕 · ${nearScar.name}` : `察 剑 痕 · ${nearScar.name}`,
      scarsFound.has(nearScar.id) ? '旧痕 · 重读旧事' : '后山旧痕 · 剑意 +6',
      'E'
    );
  } else if (nearStele) {
    setPrompt('观 试 剑 碑', '三盏灯 · 印记与往绩', 'E');
  } else if (!trial.active && inTrialRange()) {
    setPrompt(trial.cleared ? '再 试 剑 坪' : '试 剑 坪', '三叠心魔 · 应战', 'T');
  } else if (nearSpot) {
    setPrompt(`入 ${nearSpot.name.replace(/\s/g, '')}`, nearSpot.sub);
  } else {
    setPrompt('');
  }
  return nearSpot;
}

/* ------------------------------ 循环 ------------------------------ */

/* --------------------------- 动态细节 --------------------------- */

const _flowDummy = new THREE.Object3D();

/* 一个阵风包络：慢风托底，两条不同周期的阵风叠上来。
 * 同一帧里所有风动对象都读 windField，草伏、幡甩、叶加速、铃响是同一口气。 */
function windAt(t) {
  const g1 = Math.pow(Math.max(0, Math.sin(t * 0.37 + 0.4)), 5);
  const g2 = Math.pow(Math.max(0, Math.sin(t * 0.13 + 2.4)), 7);
  const gust = clamp(g1 * 0.75 + g2 * 0.55, 0, 1);
  const base = 0.3 + 0.06 * Math.sin(t * 0.21 + 0.5);
  const ang = 0.42 + Math.sin(t * 0.047) * 0.34;
  return { gust, strength: base + gust * 0.95, dx: Math.sin(ang), dz: Math.cos(ang) };
}

function updateWindField(t, dt) {
  const w = windAt(t);
  windField.t = t;
  windField.gust = w.gust;
  windField.strength = w.strength;
  windField.dx = w.dx;
  windField.dz = w.dz;
  windUniform.value = t;
  windGustU.value = w.gust;
  windDirU.value.set(w.dx, w.dz);
  windField.bellT = Math.max(0, windField.bellT - dt);
  /* 阵风越过阈值时，塔檐风铎响一次；有冷却，不会连续叮。 */
  if (windField.bellT <= 0 && w.gust >= 0.56 && windField.prevGust < 0.56) {
    sfx('bell', false, 0);
    windField.bellT = 7.5;
  }
  windField.prevGust = w.gust;
}

function updateBanners(t) {
  const gust = windField.gust;
  const speed = 1 + gust * 0.85;
  const ampX = 0.018 + gust * 0.034;
  const ampZ = 0.075 + gust * 0.14;
  const pushX = windField.dx * gust * 0.1;
  const pushZ = windField.dz * gust * 0.2;
  for (const b of bannerCloths) {
    const geo = b.mesh.geometry;
    const pos = geo.attributes.position.array;
    if (b.minY === undefined) {
      let mn = 1e9;
      let mx = -1e9;
      for (let i = 0; i < b.base.length; i += 3) {
        mn = Math.min(mn, b.base[i + 1]);
        mx = Math.max(mx, b.base[i + 1]);
      }
      b.minY = mn;
      b.maxY = mx;
    }
    const span = Math.max(0.001, b.maxY - b.minY);
    for (let i = 0; i < b.base.length; i += 3) {
      const y = b.base[i + 1];
      const k = clamp((b.maxY - y) / span, 0, 1);
      pos[i] = b.base[i] + Math.sin(t * 1.5 * speed + b.phase + y * 1.1) * ampX * k + pushX * k;
      pos[i + 2] = b.base[i + 2] + Math.sin(t * 2.2 * speed + b.phase + y * 2.0) * ampZ * k + pushZ * k;
    }
    geo.attributes.position.needsUpdate = true;
    geo.computeVertexNormals();
  }
}

function updatePetalFields(t, dt) {
  const gust = windField.gust;
  const wx = windField.dx * (0.08 + gust * 1.35);
  const wz = windField.dz * (0.08 + gust * 1.35);
  if (petalMesh) {
    const pn = Math.min(petalData.length, petalMesh.count || petalData.length);
    for (let i = 0; i < pn; i++) {
      const p = petalData[i];
      p.y -= p.vy * dt * (1 + gust * 0.35);
      p.x += (Math.sin(t * 0.9 + p.phase) * 0.42 * (0.7 + gust * 0.6) + wx) * dt;
      p.z += (Math.cos(t * 0.75 + p.phase * 1.3) * 0.3 * (0.7 + gust * 0.6) + wz) * dt;
      if (p.y < 0.12) {
        p.y = 7 + rnd() * 10;
        if (rnd() < 0.62) {
          p.x = player.position.x + (rnd() - 0.5) * 30;
          p.z = player.position.z + (rnd() - 0.5) * 30;
        } else {
          p.x = (rnd() - 0.5) * 86;
          p.z = (rnd() - 0.5) * 76 - 4;
        }
      }
      _flowDummy.position.set(p.x, p.y, p.z);
      _flowDummy.rotation.set(t * p.spin + p.phase, t * p.spin * 0.7 + p.phase, Math.sin(t * 0.8 + p.phase) * 0.6);
      _flowDummy.scale.setScalar(p.scale);
      _flowDummy.updateMatrix();
      petalMesh.setMatrixAt(i, _flowDummy.matrix);
    }
    petalMesh.instanceMatrix.needsUpdate = true;
  }
  if (leafMesh) {
    const ln = Math.min(leafData.length, leafMesh.count || leafData.length);
    for (let i = 0; i < ln; i++) {
      const p = leafData[i];
      p.y -= p.vy * dt * (1 + gust * 0.3);
      p.x += (Math.sin(t * 0.6 + p.phase) * 0.5 * (0.7 + gust * 0.6) + wx * 0.85) * dt;
      p.z += (Math.cos(t * 0.5 + p.phase) * 0.35 * (0.7 + gust * 0.6) + wz * 0.85) * dt;
      if (p.y < 0.08) {
        p.y = 5 + rnd() * 7;
        p.x = player.position.x + (rnd() - 0.5) * 34;
        p.z = player.position.z + (rnd() - 0.5) * 34;
      }
      _flowDummy.position.set(p.x, p.y, p.z);
      _flowDummy.rotation.set(t * p.spin + p.phase, t * p.spin * 0.5 + p.phase, Math.sin(t * 0.7 + p.phase) * 0.8);
      _flowDummy.scale.setScalar(p.scale);
      _flowDummy.updateMatrix();
      leafMesh.setMatrixAt(i, _flowDummy.matrix);
    }
    leafMesh.instanceMatrix.needsUpdate = true;
  }
}

/* 风场驱动的场景动效集中在这里：主循环与无头调试都走同一条路径，
 * 保证草、幡、花叶、竹、薄雾、风铎拿到的是同一帧的 gust。 */
function updateWindScene(t, dt) {
  const gust = windField.gust;
  updateBanners(t);
  updatePetalFields(t, dt);
  for (const b of bambooGroups) {
    const bend = 1 + gust * 2.4;
    b.group.rotation.z = Math.sin(t * 0.6 + b.phase) * 0.006 * bend + windField.dx * gust * 0.008;
    b.group.rotation.x = Math.sin(t * 0.45 + b.phase * 1.3) * 0.005 * bend + windField.dz * gust * 0.006;
  }
  for (const b of windBells) {
    const k = 0.018 + gust * 0.13;
    b.g.rotation.z = Math.sin(t * 2.3 + b.phase) * k;
    b.g.rotation.x = Math.cos(t * 1.7 + b.phase * 1.3) * k * 0.65;
  }
  for (const m of mistPlanes) {
    m.mesh.position.x = m.baseX + Math.sin(t * 0.055 + m.phase) * m.amp + windField.dx * gust * m.amp * 0.9;
    m.mesh.position.z = m.baseZ + Math.cos(t * 0.042 + m.phase) * m.amp * 0.6 + windField.dz * gust * m.amp * 0.55;
    m.mesh.rotation.z += dt * 0.006;
  }
}

function updateHeroFlow(t, dt, moveSpeed) {
  /* 出招时衣袖也要有风：把招式进度折成一个短促的“风压”，
   * 平时站着则保留一点自然摆动，避免布料像冻住。 */
  const poseKick = trial.pose
    ? Math.sin(clamp(trial.pose.t / Math.max(0.001, trial.pose.dur), 0, 1) * Math.PI) * 0.6
    : 0;
  const windK = windField.gust;
  const sp = Math.min(1, Math.max(moveSpeed / 4.6, poseKick, trial.active ? 0.16 : 0, 0.14 + windK * 0.26));
  for (const r of flowRibbons) {
    const pos = r.geo.attributes.position.array;
    for (let i = 0; i <= r.segs; i++) {
      const f = i / r.segs;
      const wave = Math.sin(t * 2.35 + r.phase + f * 4.2);
      const wave2 = Math.sin(t * 1.55 + r.phase * 1.4 + f * 3.1);
      const cx = r.anchor.x + wave * (0.05 + 0.18 * sp) * f + Math.sin(t * 1.1 + r.phase) * 0.02 * f + windField.dx * windK * 0.1 * f;
      const cy = r.anchor.y - r.length * f * (1 - 0.16 * sp) + wave2 * 0.035 * f;
      const cz = r.anchor.z - r.length * f * (1 - r.lift + r.lift * sp) + Math.sin(t * 3.0 + r.phase + f * 5.5) * (0.035 + 0.14 * sp) * f + windField.dz * windK * 0.1 * f;
      const half = r.width * (1 + f * r.grow) * 0.5;
      /* 沿长度加一点扭转，让窄带看起来是翻卷的绸子而不是一块平板。 */
      const tw = Math.sin(t * 1.8 + r.phase * 1.3 + f * 4.4) * (0.018 + 0.05 * sp) * f;
      pos[i * 6] = cx - half;
      pos[i * 6 + 1] = cy + tw * 0.25;
      pos[i * 6 + 2] = cz + tw;
      pos[i * 6 + 3] = cx + half;
      pos[i * 6 + 4] = cy - tw * 0.25;
      pos[i * 6 + 5] = cz - tw;
    }
    r.geo.attributes.position.needsUpdate = true;
    r.geo.computeVertexNormals();
  }
  for (const m of heroClothMats) {
    const sh = m.userData.clothShader;
    if (!sh) continue;
    sh.uniforms.uClothTime.value = t;
    sh.uniforms.uClothSpeed.value = sp;
  }
  if (heroCape) {
    const g = heroCape.geometry;
    const pos = g.attributes.position.array;
    const base = heroCape.userData.base;
    const cols = heroCape.userData.cols;
    const rows = heroCape.userData.rows;
    for (let rr = 0; rr < rows; rr++) {
      const v = rr / (rows - 1);
      for (let cc = 0; cc < cols; cc++) {
        const u = -1 + (2 * cc) / (cols - 1);
        const i = (rr * cols + cc) * 3;
        const sway = Math.sin(u * 3.1 + t * 1.9 + v * 2.4) * (0.02 + 0.07 * v) * (1 + sp * 0.8 + windK * 0.5);
        pos[i] = base[i] + sway * Math.cos(u * 1.2) + windField.dx * windK * 0.05 * v;
        pos[i + 1] = base[i + 1] + Math.sin(t * 1.3 + u * 2 + v * 3) * 0.012 * v;
        pos[i + 2] = base[i + 2] + sway * 0.5 - sp * 0.22 * v + windField.dz * windK * 0.05 * v;
      }
    }
    g.attributes.position.needsUpdate = true;
    g.computeVertexNormals();
  }
  if (heroAura) {
    heroAura.rotation.y += dt * 0.25;
    const s = 1 + Math.sin(t * 1.4) * 0.04;
    heroAura.scale.set(s, 1, s);
    heroAura.children.forEach((m, i) => {
      m.material.opacity = (i ? 0.045 : 0.085) + Math.sin(t * 1.6 + i) * 0.025;
    });
  }
  if (heroSwirl) {
    for (const m of heroSwirl.children) {
      const u = m.userData;
      const a = t * u.speed + u.phase;
      m.position.set(Math.cos(a) * u.r, u.y + Math.sin(t * 1.2 + u.phase) * 0.14, Math.sin(a) * u.r * 0.75 - 0.05);
      m.rotation.set(t * 0.9 + u.phase, t * 0.6 + u.phase, Math.sin(t * 1.1 + u.phase));
    }
  }
}

/* ------------------------------ 姿态修正 ------------------------------ */

const _fixDir = new THREE.Vector3();
const _fixQ = new THREE.Quaternion();
const _fixQ2 = new THREE.Quaternion();
const _fixParentQ = new THREE.Quaternion();

/* 把骨骼的局部 +Y 方向（Mixamo 骨骼沿肢体指向）转到给定的世界方向。
 * blend 用于在跑动权重上来时渐进接管，避免和原片段硬切。 */
function aimBoneDown(bone, targetWorld, blend) {
  if (!bone || !bone.parent || blend <= 0.001) return;
  const worldQ = bone.getWorldQuaternion(_fixQ);
  _fixDir.set(0, 1, 0).applyQuaternion(worldQ);
  if (_fixDir.lengthSq() < 1e-6) return;
  _fixDir.normalize();
  _fixQ2.setFromUnitVectors(_fixDir, targetWorld);
  _fixQ2.multiply(worldQ);
  bone.parent.getWorldQuaternion(_fixParentQ).invert();
  _fixQ2.premultiply(_fixParentQ);
  bone.quaternion.slerp(_fixQ2, blend);
  bone.updateMatrixWorld(true);
}

const _lifeQ = new THREE.Quaternion();
const _AXIS_X = new THREE.Vector3(1, 0, 0);
const _AXIS_Y = new THREE.Vector3(0, 1, 0);
const _AXIS_Z = new THREE.Vector3(0, 0, 1);

function applyHeroPoseFix() {
  /* 待机时补一层极轻的呼吸和视线游移。心渊的角色不是站桩，
   * 这点幅度能让站着说话时不至于像被暂停。战斗时让位给出招。 */
  const life = 1 - combatBlend;
  if (life > 0.01 && heroSpineBone) {
    _lifeQ.setFromAxisAngle(_AXIS_Y, (Math.sin(poseT * 0.42 + 0.6) * 0.022 - heroTurnK * 0.03) * life);
    heroSpineBone.quaternion.multiply(_lifeQ);
    _lifeQ.setFromAxisAngle(_AXIS_X, (0.5 + 0.5 * Math.sin(poseT * 1.32)) * 0.021 * life);
    heroSpineBone.quaternion.multiply(_lifeQ);
    /* 重心在两只脚之间慢慢换：幅度只有一度出头，但静止时最容易被看到。 */
    _lifeQ.setFromAxisAngle(_AXIS_Z, Math.sin(poseT * 0.31 + 1.7) * 0.014 * life);
    heroSpineBone.quaternion.multiply(_lifeQ);
  }
  if (life > 0.01 && heroHead) {
    /* 头比身体晚半拍：转身时先由身体带，视线再追过去。 */
    _lifeQ.setFromAxisAngle(_AXIS_Y, (Math.sin(poseT * 0.27 + 2.0) * 0.05 - heroTurnK * 0.075) * life);
    heroHead.quaternion.multiply(_lifeQ);
  }
  if (life > 0.01) {
    /* 手肘微屈，别让两条胳膊像木棍一样直垂；下巴收一点、视线抬平。 */
    const bend = 0.15 * life;
    if (heroForeL) heroForeL.quaternion.multiply(_lifeQ.setFromAxisAngle(_AXIS_X, bend));
    if (heroForeR) heroForeR.quaternion.multiply(_lifeQ.setFromAxisAngle(_AXIS_X, bend));
    if (heroNeck) heroNeck.quaternion.multiply(_lifeQ.setFromAxisAngle(_AXIS_X, -0.03 * life));
    if (heroHead) heroHead.quaternion.multiply(_lifeQ.setFromAxisAngle(_AXIS_X, -0.1 * life));
  }
  applyFingerPose();
  /* 非战斗时剑尖压向地面，垂在右腿外侧，只有很小的向前分量。
   * hero-ink 右手骨的绑定朝向套固定局部角度一定是横的，只能按世界方向反解；
   * 战斗层（剑术片段）完全交给手骨，手腕怎么转剑就怎么走，这里不插手。 */
  if (
    heroSword &&
    heroSword.userData.inHand &&
    !trial.active &&
    trial.downT <= 0 &&
    combatBlend < 0.06
  ) {
    /* 方向照 alt 的持剑姿态：向下 0.84、向右侧 0.26、向前 0.46。
     * 角色本地 +Z 是正面，右是 -X，换算到世界后每帧反解手骨的局部四元数。
     * 走/跑时再往前压一点、抬高剑尖，免得垂着的手一摆剑就扫地。 */
    const gait = heroAnim.gaitW || 0;
    const ry = player.rotation.y;
    const fx = Math.sin(ry);
    const fz = Math.cos(ry);
    const rx = -Math.cos(ry);
    const rz = Math.sin(ry);
    /* 剑不焊死在手上：呼吸带着剑尖起落，转身时剑身再慢一拍。 */
    const sway = Math.sin(poseT * 0.9 + 0.4) * 0.016 + Math.sin(poseT * 0.37) * 0.01;
    const fwd = 0.46 + gait * 0.12 + sway - heroTurnK * 0.03;
    const down = -0.84 + gait * 0.12 + Math.sin(poseT * 1.25 + 1.1) * 0.013;
    const side = 0.26 - heroTurnK * 0.045;
    _idleSwordDir.set(rx * side + fx * fwd, down, rz * side + fz * fwd).normalize();
    _idleSwordUp.set(rx, 0, rz);
    setHandSwordDir(_idleSwordDir, _idleSwordUp);
  }
}

const _fingerQ = new THREE.Quaternion();
function applyFingerPose() {
  if (!heroFingerBones.length) return;
  const grip = !!(heroSword && heroSword.userData.inHand);
  for (const bone of heroFingerBones) {
    const u = bone.userData;
    let curl;
    if (u.fingerName === 'Thumb') {
      curl = u.fingerSeg === 1 ? 0.16 : u.fingerSeg === 2 ? 0.22 : 0.26;
    } else {
      const base = u.fingerSeg === 1 ? 0.44 : u.fingerSeg === 2 ? 0.5 : 0.36;
      curl = base * u.fingerScale;
    }
    /* 握剑的右手收成拳，左手略收紧；空手时是放松的半握。 */
    if (grip && u.fingerSide === 'Right') curl *= 2.15;
    else if (grip && u.fingerSide === 'Left') curl *= 1.12;
    _fingerQ.setFromAxisAngle(_AXIS_X, curl);
    bone.quaternion.copy(u.restQ).multiply(_fingerQ);
  }
}

const desired = new THREE.Vector3();
const lookTarget = new THREE.Vector3();
const v3 = new THREE.Vector3();
let lookInit = false;
let paused = false;
/* 镜头遮挡的回缩量（1=完整距离）与冲刺 FOV 的当前值。 */
let camObstructK = 1;
let camFov = CAM_FOV;

/* ------------------------------ 持剑战斗姿态 ------------------------------ */

function smooth01(x) {
  x = clamp(x, 0, 1);
  return x * x * (3 - 2 * x);
}

const _cpF = new THREE.Vector3();
const _cpR = new THREE.Vector3();
const _cpU = new THREE.Vector3(0, 1, 0);
const _cpSword = new THREE.Vector3();
const _cpGuardSword = new THREE.Vector3();
const _cpUpA = new THREE.Vector3();
const _cpForeA = new THREE.Vector3();
const _cpUpB = new THREE.Vector3();
const _cpForeB = new THREE.Vector3();
const _cpWUp = new THREE.Vector3();
const _cpWFore = new THREE.Vector3();
const _cpLUp = new THREE.Vector3();
const _cpLFore = new THREE.Vector3();
const _cpGuardLUp = new THREE.Vector3();
const _cpGuardLFore = new THREE.Vector3();
const _cpT1 = new THREE.Vector3();
const _cpT2 = new THREE.Vector3();
const _cpT3 = new THREE.Vector3();
const _cpT4 = new THREE.Vector3();

function cpDir(out, x, y, z) {
  out.set(0, 0, 0).addScaledVector(_cpR, x).addScaledVector(_cpU, y).addScaledVector(_cpF, z);
  if (out.lengthSq() < 1e-6) out.copy(_cpF);
  return out.normalize();
}

function cpTimeline(out, k, guard, windup, end, tA = 0.16, tB = 0.56) {
  if (k < tA) {
    out.copy(guard).lerp(windup, smooth01(k / Math.max(0.001, tA)));
  } else if (k < tB) {
    out.copy(windup).lerp(end, smooth01((k - tA) / Math.max(0.001, tB - tA)));
  } else {
    out.copy(end).lerp(guard, smooth01((k - tB) / Math.max(0.001, 1 - tB)));
  }
  if (out.lengthSq() < 1e-6) out.copy(guard);
  return out.normalize();
}

/* 战斗架势的下半身。待机片段是并脚直立，接上持剑架势会显得像木桩：
 * 这里把左脚送到前、右脚留在后，膝盖微屈，再让重心极缓慢地左右换。
 * 腿脚方向按玩家朝向计算，躯干转身时脚仍钉在地上。 */
const _stD = new THREE.Vector3(0, -1, 0);
const _stF = new THREE.Vector3();
const _stR = new THREE.Vector3();
const _stT = new THREE.Vector3();
const _stQ = new THREE.Quaternion();
const _twQ = new THREE.Quaternion();

function applyCombatStance(blend) {
  if (blend <= 0.001 || !heroUpLegL || !heroLegL) return;
  player.getWorldQuaternion(_stQ);
  _stF.set(0, 0, 1).applyQuaternion(_stQ).normalize();
  _stR.set(1, 0, 0).applyQuaternion(_stQ).normalize();
  const shift = Math.sin(poseT * 0.85) * 0.018;
  /* 出招时前脚顺势踩出去，后腿蹬直；只让模型根往前滑会像溜冰。 */
  let lunge = 0;
  const p = trial.pose;
  if (p) {
    const q = clamp(p.t / Math.max(0.001, p.dur), 0, 1);
    const k = Math.sin(q * Math.PI);
    if (p.kind === 'J' || p.kind === 'Q') lunge = 0.16 * k;
    else if (p.kind === 'K') lunge = 0.11 * k;
    else if (p.kind === 'D') lunge = -0.12 * k;
  }

  _stT.copy(_stD).addScaledVector(_stF, 0.24 + shift + lunge).addScaledVector(_stR, -0.17).normalize();
  aimBoneDown(heroUpLegL, _stT, blend);
  _stT.copy(_stD).addScaledVector(_stF, -0.18 - shift + lunge * 0.4).addScaledVector(_stR, 0.15).normalize();
  aimBoneDown(heroUpLegR, _stT, blend);

  _stT.copy(_stD).addScaledVector(_stF, -0.12).normalize();
  aimBoneDown(heroLegL, _stT, blend * 0.96);
  _stT.copy(_stD).addScaledVector(_stF, 0.14).normalize();
  aimBoneDown(heroLegR, _stT, blend * 0.96);

  _stT.copy(_stF).addScaledVector(_stD, 0.30).addScaledVector(_stR, -0.12).normalize();
  aimBoneDown(heroFootL, _stT, blend * 0.9);
  _stT.copy(_stF).addScaledVector(_stD, 0.30).addScaledVector(_stR, 0.10).normalize();
  aimBoneDown(heroFootR, _stT, blend * 0.9);
}

/* 战斗动作全部交给 UAL 剑术片段：待机是 Sword_Idle，出招按招式切 A/B/C、
 * 重击、突进、回旋和翻滚。不再用自制手臂 IK 摆“端枪”姿势。 */
let combatAction = null;

function pickCombatAction(p) {
  const s = heroAnim.sword;
  if (!s) return null;
  if (!p) return s.idle || null;
  if (p.kind === 'J') return (p.combo === 2 ? s.B : p.combo === 3 ? s.C : s.A) || s.idle;
  if (p.kind === 'K') return s.attack || s.heavy || s.idle;
  if (p.kind === 'Q') return s.rm || s.dash || s.attack || s.idle;
  if (p.kind === 'F') return s.combo || s.C || s.idle;
  if (p.kind === 'R') return s.heavy || s.attack || s.idle;
  if (p.kind === 'D') return s.roll || s.dash || s.idle;
  return s.idle || null;
}

function applyCombatPose(dt) {
  const want = trial.active && trial.downT <= 0 ? 1 : 0;
  combatBlend += (want - combatBlend) * (1 - Math.exp(-11 * dt));
  const S = heroAnim.sword;
  if (!S || !S.idle) return;

  /* 收势后剑已回鞘，把剑术层全部压到 0，走路/待机立刻接管。 */
  if (combatBlend < 0.004) {
    for (const a of Object.values(S)) a.setEffectiveWeight(0);
    combatAction = null;
    return;
  }

  const p = trial.pose;
  const target = pickCombatAction(p) || S.idle;
  if (target !== combatAction) {
    combatAction = target;
    if (target !== S.idle) {
      target.reset();
      target.setLoop(THREE.LoopOnce, 1);
      target.clampWhenFinished = true;
      /* 片段按招式时长放：重击、回旋的原片更长，快放才跟得上判定。 */
      const rate = target.getClip().duration / Math.max(0.08, p?.dur || 1);
      target.timeScale = rate;
      target.play();
    }
  }

  /* 剑术层与步态层互补：一边淡入，另一边就淡出，不会两套骨架抢权重。 */
  const k = 1 - Math.exp(-22 * dt);
  for (const a of Object.values(S)) {
    const tw = a === target ? combatBlend : 0;
    const w = a.getEffectiveWeight();
    a.setEffectiveWeight(w + (tw - w) * k);
  }
}

/* 剑尖拖尾：只跟随剑尖，生成一条窄光带，越旧越淡越细。 */
const TRAIL_MAX = 48;
const TRAIL_LIFE = 0.22;
const trailPts = [];
let bladeTrail = null;
let trailGeo = null;
let trailPos = null;
let trailAlpha = null;
let trailSide = null;
let trailColor = new THREE.Color(0xbfe9ff);

function initBladeTrail() {
  if (bladeTrail) return;
  trailGeo = new THREE.BufferGeometry();
  trailPos = new Float32Array(TRAIL_MAX * 2 * 3);
  trailAlpha = new Float32Array(TRAIL_MAX * 2);
  trailSide = new Float32Array(TRAIL_MAX * 2);
  for (let i = 0; i < TRAIL_MAX; i++) {
    trailSide[i * 2] = 0;
    trailSide[i * 2 + 1] = 1;
  }
  trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPos, 3));
  trailGeo.setAttribute('aAlpha', new THREE.BufferAttribute(trailAlpha, 1));
  trailGeo.setAttribute('aSide', new THREE.BufferAttribute(trailSide, 1));
  const idx = [];
  for (let i = 0; i < TRAIL_MAX - 1; i++) {
    const a = i * 2;
    idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  trailGeo.setIndex(idx);
  trailGeo.setDrawRange(0, 0);
  const mat = new THREE.ShaderMaterial({
    uniforms: { uColor: { value: trailColor } },
    vertexShader:
      'attribute float aAlpha; attribute float aSide; varying float vA; varying float vS;' +
      'void main(){ vA = aAlpha; vS = aSide; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader:
      'uniform vec3 uColor; varying float vA; varying float vS;' +
      'void main(){ float e = sin(3.14159265 * clamp(vS, 0.0, 1.0)); gl_FragColor = vec4(uColor, vA * e * e); }',
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  bladeTrail = new THREE.Mesh(trailGeo, mat);
  bladeTrail.frustumCulled = false;
  bladeTrail.renderOrder = 22;
  bladeTrail.visible = false;
  scene.add(bladeTrail);
}

function resetBladeTrail() {
  trailPts.length = 0;
  trailLastT = -1;
  if (bladeTrail) bladeTrail.visible = false;
}

const _trailTip = new THREE.Vector3();
const _trailLast = new THREE.Vector3();
const _trailTan = new THREE.Vector3();
const _trailView = new THREE.Vector3();
const _trailSide = new THREE.Vector3();
const _trailUp = new THREE.Vector3(0, 1, 0);
let trailLastT = -1;

function updateBladeTrail(t, dt) {
  if (!bladeTrail) return;
  const p = trial.pose;
  const hot = trial.active && heroSword && heroSword.userData.inHand && (p || combatBlend > 0.6);
  if (hot) {
    heroSword.updateWorldMatrix(true, true);
    _trailTip.set(0, heroSword.userData.tipLocal || 1.12, 0);
    heroSword.localToWorld(_trailTip);
    const last = trailPts[trailPts.length - 1];
    /* 剑不动时不采样，避免定格姿态下糊成一片白。 */
    const moved = !last || _trailTip.distanceToSquared(_trailLast.set(last.x, last.y, last.z)) > 0.0009;
    if (moved) {
      trailLastT = t;
      trailPts.push({ t, x: _trailTip.x, y: _trailTip.y, z: _trailTip.z });
    }
  }
  while (trailPts.length && (t - trailPts[0].t > TRAIL_LIFE || trailPts.length > TRAIL_MAX)) trailPts.shift();
  if (trailPts.length < 2) {
    bladeTrail.visible = false;
    return;
  }
  const kind = p ? p.kind : 'J';
  if (kind === 'K' || kind === 'F' || kind === 'R') trailColor.setHex(0xffd28a);
  else if (kind === 'D') trailColor.setHex(0x9fe8ff);
  else trailColor.setHex(0xcdeeff);
  const n = trailPts.length;
  for (let i = 0; i < n; i++) {
    const s = trailPts[i];
    const a0 = trailPts[Math.max(0, i - 1)];
    const a1 = trailPts[Math.min(n - 1, i + 1)];
    _trailTan.set(a1.x - a0.x, a1.y - a0.y, a1.z - a0.z);
    if (_trailTan.lengthSq() < 1e-8) _trailTan.set(0, 1, 0);
    _trailTan.normalize();
    _trailView.set(camera.position.x - s.x, camera.position.y - s.y, camera.position.z - s.z);
    if (_trailView.lengthSq() < 1e-6) _trailView.set(0, 0, 1);
    _trailView.normalize();
    _trailSide.crossVectors(_trailTan, _trailView);
    if (_trailSide.lengthSq() < 1e-6) _trailSide.crossVectors(_trailTan, _trailUp);
    _trailSide.normalize();
    const age = 1 - clamp((t - s.t) / TRAIL_LIFE, 0, 1);
    const w = 0.062 * (0.15 + 0.85 * age);
    const o = i * 6;
    trailPos[o] = s.x + _trailSide.x * w;
    trailPos[o + 1] = s.y + _trailSide.y * w;
    trailPos[o + 2] = s.z + _trailSide.z * w;
    trailPos[o + 3] = s.x - _trailSide.x * w;
    trailPos[o + 4] = s.y - _trailSide.y * w;
    trailPos[o + 5] = s.z - _trailSide.z * w;
    const a = age * age * 0.62;
    trailAlpha[i * 2] = a;
    trailAlpha[i * 2 + 1] = a;
  }
  trailGeo.attributes.position.needsUpdate = true;
  trailGeo.attributes.aAlpha.needsUpdate = true;
  trailGeo.setDrawRange(0, (n - 1) * 6);
  bladeTrail.visible = true;
}

function resize() {
  const w = innerWidth;
  const h = innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  composer.setSize(w, h);
}
window.addEventListener('resize', resize);

function tick(now) {
  requestAnimationFrame(tick);
  /* R-23 C1/C2：盖层已落下，停止重渲染，让 380ms 跳转定时器不被软件渲染卡住。 */
  if (leaveTarget) return;
  if (!hubActive || paused) return;
  const rawDt = (now - prev) / 1000;
  const dt = Math.min(rawDt, 0.08);
  prev = now;
  const t = now / 1000;
  samplePerf(rawDt);

  if (entered) enterT = Math.min(1, enterT + dt / 2.4);
  const ease = 1 - Math.pow(1 - enterT, 3);

  // 移动
  const fx = -Math.sin(camYaw);
  const fz = -Math.cos(camYaw);
  const rx = Math.cos(camYaw);
  const rz = -Math.sin(camYaw);
  let mx = 0;
  let mz = 0;
  if (keys.w) {
    mx += fx;
    mz += fz;
  }
  if (keys.s) {
    mx -= fx;
    mz -= fz;
  }
  if (keys.d) {
    mx += rx;
    mz += rz;
  }
  if (keys.a) {
    mx -= rx;
    mz -= rz;
  }
  /* 对话、观碑、择词条与倒地时锁住移动，避免人在看面板时滑走。 */
  if (dialogueOpen || steleOpen || trial.choosing || pactOpen || resultOpen || trial.downT > 0) {
    mx = 0;
    mz = 0;
  }
  const moving = mx !== 0 || mz !== 0;
  if (moving) {
    const len = Math.hypot(mx, mz) || 1;
    mx /= len;
    mz /= len;
    playerYaw = Math.atan2(mx, mz);
    bobT += dt * 9.5;
  } else {
    bobT += dt * 2.2;
  }
  /* 出招软锁定期间，模型保持朝目标；移动方向仍由输入决定。 */
  if (trial.aimT > 0) {
    trial.aimT = Math.max(0, trial.aimT - dt);
    if (trial.aimT > 0) playerYaw = trial.aimYaw;
  }
  /* 持剑时步子收小：剑术片段是原地架势，跑太快会像滑冰。 */
  const speed = (keys.shift ? 5.0 : 2.95) * (1 - 0.45 * combatBlend);
  const tvx = moving ? mx * speed : 0;
  const tvz = moving ? mz * speed : 0;
  const accel = 1 - Math.exp(-(moving ? 11 : 14) * dt);
  velX += (tvx - velX) * accel;
  velZ += (tvz - velZ) * accel;
  const moveSpeed = Math.hypot(velX, velZ);
  /* 脚步按“走过的距离”触发，和步态相位解耦：
   * 慢走约 1.55 米一步，疾走约 2 米一步，跑起来自然更密。 */
  stepDist += moveSpeed * dt;
  if (moveSpeed > 0.4 && stepDist > (keys.shift ? 2.0 : 1.55)) {
    stepDist = 0;
    const surface = groundSurfaceAt(player.position.x, player.position.z);
    lastStepSurface = surface;
    ambienceStep(moveSpeed, surface);
    /* 雨天地面先给一脚水花；石板再叠一圈短涟漪，草里只溅不扩。 */
    if (weatherMode === 'rain') {
      spawnSplash(player.position.x, player.position.z, surface === 'stone');
      if (surface === 'stone') spawnRipple(player.position.x, player.position.z, 1);
    }
  }
  if (moveSpeed > 0.02) {
    let nx = player.position.x + velX * dt;
    let nz = player.position.z + velZ * dt;
    [nx, nz] = resolveCollisions(nx, nz);
    player.position.x = nx;
    player.position.z = nz;
  }
  let dyaw = playerYaw - player.rotation.y;
  dyaw = Math.atan2(Math.sin(dyaw), Math.cos(dyaw));
  const turnRate = dt > 1e-4 ? dyaw / dt : 0;
  const turnTarget = clamp(turnRate * 0.075, -1, 1);
  heroTurnK += (turnTarget - heroTurnK) * (1 - Math.exp(-9 * dt));
  const accelTarget = clamp(((moveSpeed - heroSpeedPrev) / Math.max(dt, 1e-3)) * 0.035, -1, 1);
  heroAccelK += (accelTarget - heroAccelK) * (1 - Math.exp(-10 * dt));
  heroSpeedPrev = moveSpeed;
  player.rotation.y += dyaw * (1 - Math.exp(-12 * dt));

  if (heroAnim.mixer) {
    /* 先定战斗层：combatBlend 与剑术权重都在这里更新，
     * 下面的步态权重再用它把走路/待机让出去。 */
    applyCombatPose(dt);
    const combatLock = 1 - combatBlend;
    /* 心渊的步态：走路/慢跑/冲刺共用一条相位，片段时间钉在相位上，
     * 脚落地和身体起伏同步，不会因为速度变化换拍。 */
    const spd = moveSpeed;
    const targetW = clamp((spd - 0.18) / 1.25, 0, 1);
    heroAnim.gaitW += (targetW - heroAnim.gaitW) * (1 - Math.exp(-11 * dt));
    if (heroAnim.bakedLoco) {
      /* 和《烬灯 · 夜叩山门》同一条路子：四段烘焙动作各自按速度播，
       * 走/跑/冲刺只做权重过渡，不把时间钉在相位上，手臂和肩颈就是
       * 原片段的自然摆动。 */
      const runMix = THREE.MathUtils.smoothstep(spd, 2.0, 4.4);
      const sprintMix = THREE.MathUtils.smoothstep(spd, 5.2, 6.4);
      heroAnim.jogK = runMix;
      heroAnim.sprintK = sprintMix;
      heroAnim.gaitRunK += (runMix - heroAnim.gaitRunK) * (1 - Math.exp(-9 * dt));
      const gaitLayer = heroAnim.gaitW;
      const walkW = gaitLayer * (1 - runMix);
      const runW = gaitLayer * runMix * (1 - sprintMix);
      const sprintW = gaitLayer * sprintMix;
      /* 影子还要跟着落地节奏呼吸，这里按速度推一个假的步相位。 */
      if (spd > 0.12) heroAnim.gaitPhase = (heroAnim.gaitPhase + dt * (0.8 + spd * 0.7)) % 1;
      if (heroAnim.idle) heroAnim.idle.setEffectiveWeight(Math.max(0, 1 - gaitLayer) * combatLock);
      if (heroAnim.walk) {
        heroAnim.walk.setEffectiveWeight(walkW * combatLock);
        heroAnim.walk.timeScale = clamp(spd / 1.7, 0.6, 1.9);
      }
      if (heroAnim.jog) {
        heroAnim.jog.setEffectiveWeight(runW * combatLock);
        heroAnim.jog.timeScale = clamp(spd / 4.1, 0.75, 1.7);
      }
      if (heroAnim.sprint) {
        heroAnim.sprint.setEffectiveWeight(sprintW * combatLock);
        heroAnim.sprint.timeScale = clamp(spd / 6.0, 0.85, 1.5);
      }
      heroAnim.walkW = walkW;
      heroAnim.runW = runW + sprintW;
      heroAnim.mixer.update(dt);
    } else {
    const runK = clamp((spd - 1.2) / 3.0, 0, 1);
    heroAnim.gaitRunK += (runK - heroAnim.gaitRunK) * (1 - Math.exp(-9 * dt));
    /* 默认移速用 Jog_Fwd_Loop：Walk_Loop 的自然步速只有 0.97m/s，
     * 硬拉到 2.95m/s 会像踩在冰上滑。慢走留到低速，Shift 才切冲刺。 */
    heroAnim.jogK += (clamp((spd - 1.45) / 1.0, 0, 1) - heroAnim.jogK) * (1 - Math.exp(-7 * dt));
    heroAnim.sprintK += (clamp((spd - 4.35) / 0.65, 0, 1) - heroAnim.sprintK) * (1 - Math.exp(-7 * dt));

    const cycle =
      heroAnim.walkDur * (1 - heroAnim.jogK) +
      heroAnim.jogDur * heroAnim.jogK * (1 - heroAnim.sprintK) +
      heroAnim.sprintDur * heroAnim.sprintK;
    /* 三段动作各自有自然地面速度（实测步幅/周期）。移速偏离时按比例改步频，
     * 让脚落地速度和地面速度对上，而不是让角色在草地上滑行。 */
    const naturalSpeed =
      0.97 * (1 - heroAnim.jogK) +
      2.33 * heroAnim.jogK * (1 - heroAnim.sprintK) +
      3.04 * heroAnim.sprintK;
    const gaitCycle = Math.max(
      0.15,
      cycle * clamp(naturalSpeed / Math.max(0.2, spd), 0.72, 1.7)
    );
    if (heroAnim.gaitW > 0.02 && spd > 0.12) {
      heroAnim.gaitPhase = (heroAnim.gaitPhase + dt / gaitCycle) % 1;
    }
    /* 走动时步态层满权重，别把待机动作混进来（会削掉迈步幅度、脚下打滑）。 */
    const gaitLayer = heroAnim.gaitW;
    if (heroAnim.idle) heroAnim.idle.setEffectiveWeight(Math.max(0, 1 - gaitLayer) * combatLock);
    if (heroAnim.walk) {
      heroAnim.walk.setEffectiveWeight(gaitLayer * (1 - heroAnim.jogK) * combatLock);
      heroAnim.walk.timeScale = 0;
      heroAnim.walk.time = ((heroAnim.gaitPhase + 0.5) % 1) * heroAnim.walkDur;
    }
    if (heroAnim.jog) {
      heroAnim.jog.setEffectiveWeight(gaitLayer * heroAnim.jogK * (1 - heroAnim.sprintK) * combatLock);
      heroAnim.jog.timeScale = 0;
      heroAnim.jog.time = ((heroAnim.gaitPhase + 0.5) % 1) * heroAnim.jogDur;
    }
    if (heroAnim.sprint) {
      heroAnim.sprint.setEffectiveWeight(gaitLayer * heroAnim.sprintK * combatLock);
      heroAnim.sprint.timeScale = 0;
      heroAnim.sprint.time = ((heroAnim.gaitPhase + 0.5) % 1) * heroAnim.sprintDur;
    }
    heroAnim.walkW = gaitLayer;
    heroAnim.runW = gaitLayer * heroAnim.sprintK;
    heroAnim.mixer.update(dt);
    }
  }
  poseT += dt;
  applyHeroPoseFix();
  if (heroModel) {
    const baseY = heroModel.userData.baseY ?? 0;
    /* 片段自带前倾和起伏，模型根只补一点点重心下沉。 */
    const lean = 0.012 * heroAnim.gaitRunK;
    heroModel.position.y =
      baseY -
      0.02 * heroAnim.gaitRunK -
      0.042 * combatBlend -
      Math.abs(heroAccelK) * 0.012 +
      Math.sin(poseT * 1.5) * 0.008 * combatBlend;

    /* 出招姿态：骨骼动作由 UAL 片段负责，模型根只补一点前压和跨步，
     * 不再额外拧身上身，否则会和片段本身的转胯打架。 */
    let wantX = lean + 0.06 * combatBlend + heroAccelK * 0.028;
    let wantY = Math.sin(poseT * 0.5) * 0.03 * combatBlend;
    /* 转身时上身朝弯里侧倾一点；低速原地调头也有一点，跑起来更明显。 */
    let wantZ = -heroTurnK * 0.085 * (0.55 + 0.45 * heroAnim.gaitW);
    let wantShift = 0;
    const p = trial.pose;
    if (p) {
      const q = clamp(p.t / p.dur, 0, 1);
      const k = Math.sin(q * Math.PI);
      if (p.kind === 'J') {
        wantX += 0.06 * k;
        wantShift = 0.09 * k;
      } else if (p.kind === 'K') {
        wantX += 0.12 * k;
        wantShift = 0.14 * k;
      } else if (p.kind === 'Q') {
        wantX += 0.08 * k;
        wantShift = 0.12 * k;
      } else if (p.kind === 'F') {
        wantShift = 0.08 * k;
      } else if (p.kind === 'R') {
        wantX += 0.1 * k;
        wantShift = 0.11 * k;
      } else if (p.kind === 'D') {
        wantX += 0.2 * k;
        wantShift = 0.16 * k;
      }
    }
    const lerp = 1 - Math.exp(-16 * dt);
    heroModel.rotation.y += (wantY - heroModel.rotation.y) * lerp;
    heroModel.rotation.z += (wantZ - heroModel.rotation.z) * lerp;
    heroModel.rotation.x += (wantX - heroModel.rotation.x) * lerp;
    heroModel.position.z += (wantShift - heroModel.position.z) * lerp;
  }
  updateWindField(t, dt);
  updateBladeTrail(t, dt);
  /* 跑姿会把脊柱整体前压。剑直接握在右手，跟着手臂走。 */
  updateHeroFlow(t, dt, moveSpeed);
  contactShadow.position.set(player.position.x, 0.055, player.position.z);
  /* 影子跟着步频轻轻呼吸：落地时稍实、抬脚时稍散，人物不会像贴纸。 */
  const shadowGait = heroAnim.gaitW || 0;
  contactShadow.scale.setScalar(
    0.94 + 0.1 * shadowGait + Math.sin(heroAnim.gaitPhase * Math.PI * 4) * 0.025 * shadowGait
  );
  contactShadow.material.opacity = 0.34 + 0.06 * shadowGait;

  // 相机
  const dist = CAM_DIST * zoom * (0.72 + 0.28 * ease);
  const lift = CAM_HEIGHT + (1 - ease) * 8.5;
  v3.set(Math.sin(camYaw) * Math.cos(camPitch), Math.sin(camPitch), Math.cos(camYaw) * Math.cos(camPitch)).multiplyScalar(dist);
  desired.copy(player.position).add(v3);
  desired.y += lift;
  /* 树、石、塔挡住人物时把机位往回收；收得快、放得慢，
   * 绕过障碍后镜头不会突然弹回，入场飞行阶段不参与。 */
  let camRate = 6.2;
  if (ease > 0.985) {
    const hit = cameraBlockedFraction(player.position.x, player.position.z, desired.x, desired.z);
    const wantK = clamp(hit, 0.14, 1);
    if (wantK < camObstructK) camObstructK = wantK;
    else camObstructK += (wantK - camObstructK) * (1 - Math.exp(-3.4 * dt));
    if (camObstructK < 0.995) {
      v3.multiplyScalar(camObstructK);
      desired.copy(player.position).add(v3);
      desired.y += lift;
      camRate += 9 * (1 - camObstructK);
    }
  } else {
    camObstructK += (1 - camObstructK) * (1 - Math.exp(-2 * dt));
  }
  camPos.lerp(desired, 1 - Math.exp(-camRate * dt));
  camera.position.copy(camPos);
  /* 冲刺和翻滚时视角外扩一点，速度感不只来自位移。 */
  const fovTarget = CAM_FOV + (moveSpeed > 4.2 ? 2.3 : 0) + (trial.dashT > 0 ? 3.0 : 0);
  camFov += (fovTarget - camFov) * (1 - Math.exp(-7 * dt));
  if (Math.abs(camera.fov - camFov) > 0.005) {
    camera.fov = camFov;
    camera.updateProjectionMatrix();
  }
  /* 视线目标单独做一层阻尼，并顺着速度往前看一点：
   * 人物急停、贴墙滑动时镜头不会跟着一顿一顿地抖。 */
  const lx = player.position.x + velX * 0.08;
  const ly = player.position.y + CAM_LOOK_Y;
  const lz = player.position.z + velZ * 0.08;
  if (!lookInit) {
    lookTarget.set(lx, ly, lz);
    lookInit = true;
  }
  const lookK = 1 - Math.exp(-10 * dt);
  lookTarget.x += (lx - lookTarget.x) * lookK;
  lookTarget.y += (ly - lookTarget.y) * lookK;
  lookTarget.z += (lz - lookTarget.z) * lookK;
  camera.lookAt(lookTarget);
  /* 方向性冲击先叠上去，随机震屏再盖一层；两者都只动机位、
   * 最后重新对准目标，所以画面会抖，但视线不会真的被甩歪。 */
  let camJolt = false;
  if (camKick.k > 0.0005) {
    camera.position.x += camKick.x * camKick.k;
    camera.position.z += camKick.z * camKick.k;
    stepCamKick(dt);
    camJolt = true;
  }
  if (trial.shake > 0.001) {
    /* 打击震屏：位置做小幅随机偏移，再重新对准目标，避免镜头真的甩偏。 */
    const s = trial.shake;
    camera.position.x += (Math.random() - 0.5) * s;
    camera.position.y += (Math.random() - 0.5) * s * 0.7;
    camera.position.z += (Math.random() - 0.5) * s;
    camera.lookAt(lookTarget);
  } else if (camJolt) {
    camera.lookAt(lookTarget);
  }

  heroKey.position.set(
    camera.position.x + (player.position.x - camera.position.x) * 0.24,
    2.25,
    camera.position.z + (player.position.z - camera.position.z) * 0.24
  );
  /* 轮廓光放在人物斜后侧（偏一点肩线），随镜头绕转，始终勾边不照脸。 */
  const rdx = player.position.x - camera.position.x;
  const rdz = player.position.z - camera.position.z;
  const rlen = Math.hypot(rdx, rdz) || 1;
  heroRim.position.set(
    player.position.x + (rdx / rlen) * 0.95 + Math.cos(camYaw) * 0.85,
    1.85,
    player.position.z + (rdz / rlen) * 0.95 - Math.sin(camYaw) * 0.85
  );

  // 场景动效
  flames.forEach((f, i) => {
    f.scale.setScalar(0.9 + Math.sin(t * 11 + i) * 0.13);
    f.material.opacity = 0.7 + Math.sin(t * 17 + i * 2) * 0.2;
  });
  if (mistGateMat) mistGateMat.uniforms.uT.value = t;
  if (gatePortalMat) gatePortalMat.uniforms.uT.value = t;

  updateWindScene(t, dt);
  const gust = windField.gust;
  for (const k of koiFish) {
    const a = t * k.speed + k.phase;
    k.group.position.set(k.cx + Math.cos(a) * k.rx, 0.11, k.cz + Math.sin(a) * k.rz);
    k.group.rotation.y = -a - Math.PI / 2;
  }
  for (const s of smokePuffs) {
    const p = (t * 0.16 + s.phase) % 1;
    s.sprite.position.set(
      s.x + Math.sin(t * 0.7 + s.phase) * 0.14 * p + windField.dx * gust * 0.5 * p,
      s.baseY + p * 2.0,
      s.z + Math.cos(t * 0.5 + s.phase) * 0.1 * p + windField.dz * gust * 0.5 * p
    );
    s.sprite.material.opacity = 0.18 * (1 - p);
  }
  for (const m of waterMats) {
    if (m.map) {
      m.map.offset.x = t * 0.012;
      m.map.offset.y = t * 0.008;
    } else if (m.uniforms?.uTime) {
      m.uniforms.uTime.value = t;
    }
  }
  if (waterShaderUniforms) waterShaderUniforms.uTime.value = t;
  for (const s of tierShaftMats) {
    if (s.mat.uniforms?.uTime) s.mat.uniforms.uTime.value = t;
  }
  for (const s of spinGroups) s.group.rotation.y += s.speed * dt;

  glowNodes.forEach((g, i) => {
    if (g.spin) g.mesh.rotation.z += g.spin * dt;
    if (g.pulse) {
      const base = g.mesh.material.opacity ?? 0.6;
      g.mesh.material.opacity = clamp(base + Math.sin(t * 1.7 + i) * g.pulse, 0.02, 1);
    }
    if (g.orbit) {
      const a = g.a + t * 0.22;
      if (g.r) {
        g.mesh.position.x = Math.cos(a) * g.r;
        g.mesh.position.z = 0.4 + Math.sin(a) * 2.0;
      } else {
        g.mesh.position.x = Math.cos(a) * 3.4;
        g.mesh.position.z = 0.6 + Math.sin(a) * 1.5;
      }
      g.mesh.position.y = g.base.y + Math.sin(t * 1.3 + g.phase) * 0.24;
      g.mesh.rotation.y = Math.sin(t * 0.7 + g.phase) * 0.5;
    }
    if (g.plazaOrbit) {
      const a = g.a + t * 0.12;
      g.mesh.position.set(
        g.cx + Math.cos(a) * g.r,
        g.y + Math.sin(t * 1.1 + g.phase) * 0.22,
        g.cz + Math.sin(a) * g.r
      );
      g.mesh.rotation.y = Math.sin(t * 0.6 + g.phase) * 0.35;
    }
    if (g.flicker) {
      g.mesh.material.opacity = 0.45 + Math.sin(t * 2.6 + i) * 0.16;
    }
    if (g.drift) {
      g.mesh.rotation.y += g.drift * dt;
    }
  });

  birds.forEach((b, i) => {
    const a = t * b.speed + b.phase;
    b.group.position.set(Math.cos(a) * b.r, b.h + Math.sin(t * 0.6 + i) * 1.6, -30 + Math.sin(a) * b.r);
    b.group.rotation.y = -a - Math.PI / 2;
    b.body.scale.y = 0.45 + Math.abs(Math.sin(t * b.flap + b.phase)) * 1.15;
  });

  updateNpcs(t, dt);
  updateGateShadow(t, dt);
  updateScars(t);
  updateTrial(dt, t);
  updateLabels(t);
  updateWeatherBlend(dt);
  updateWeather(t, dt);
  grade.uniforms.uTime.value = t;
  renderFrame();
  if (!firstFrameMs) {
    firstFrameMs = performance.now();
    if (window.__backhill) window.__backhill.firstFrameMs = Math.round(firstFrameMs);
  }
  if (envDeferred) {
    envDeferred = false;
    applyEnv();
    shadowDirty = true;
  }
}

/* ------------------------------ 启动 ------------------------------ */

async function boot() {
  markBoot('boot');
  updateStatus();
  if (bhLoader) {
    bhLoader.register('manifest', '读取后山山志', 1);
    bhLoader.start('manifest');
  }
  Object.assign(MAN, await fetch(BASE + 'manifest.json').then((r) => r.json()).catch(() => ({})));
  const pkgs = Object.keys(MAN).filter((k) => KEEP.has(k));
  if (bhLoader) {
    if (!bhLite) {
      bhLoader.register('keyart', '展开后山主视觉', 1);
      if (bhKeyartDone) bhLoader.complete('keyart');
    }
    for (const pkg of pkgs) bhLoader.register(`pkg:${pkg}`, `铺开山景 · ${pkg}`, 1);
    bhLoader.register('hero', '请来提灯人', 1);
    bhLoader.register('heroGear', '系上佩剑', 0.5);
    bhLoader.register('tower', '点亮心渊塔', 1);
    for (const key of Object.keys(ACTORS)) bhLoader.register(`actor:${key}`, `召来旧影 · ${key}`, 1);
    bhLoader.register('build:ground', '铺开山坳地面', 2);
    bhLoader.register('build:props', '立起石坊与旧影', 2);
    bhLoader.register('build:atmosphere', '铺开草色与雨雾', 2);
    bhLoader.register('first-frame', '落下第一帧后山', 1);
    bhLoader.complete('manifest');
  }

  await Promise.all([
    ...pkgs.map(loadPkg),
    loadHero(),
    loadHeroGear(),
    loadTower(),
    loadActorModel('shade'),
    loadActorModel('bone'),
    loadActorModel('boss'),
    loadActorModel('spider'),
    loadActorModel('towerKeeper'),
    loadActorModel('oldShadow'),
    loadActorModel('lanternMaiden'),
    loadActorModel('emberKeeper'),
  ]);
  markBoot('assets');

  if (bhLoader) bhLoader.start('build:ground');
  buildGround();
  buildTowerDais();
  buildRuins();
  buildBackdrop();
  buildFarMegastructure();
  buildTreeLine();
  buildUndergrowth();
  buildBirds();
  if (bhLoader) bhLoader.complete('build:ground');
  await new Promise((r) => setTimeout(r, 0));
  if (bhLoader) bhLoader.start('build:props');
  buildGroveShrine();
  buildStoneCourt();
  buildExtraGate('dungeon', '剑 冢', '白骨剑冢 · 剑意未散', '剑', 24, 9, -.55, 0x9fb8c8);
  buildExtraGate('yaogu', '药 谷', '瘴气封门 · 采灵草净化', '药', -24, 12, .55, 0x7fb8a8);
  buildExtraGate('leize', '雷 泽', '雨幕与断雷 · 机关后的残像', '雷', 24, 16, -.35, 0x8fb8ff);
  buildExtraGate('scenes', '仙 途', '山海旧梦 · 云上钓台', '云', 0, 24, Math.PI, 0x9fd8ff);
  buildLanterns();
  buildCourtyardDetail();
  buildGroundStory();
  markBoot('props');
  if (bhLoader) bhLoader.complete('build:props');
  await new Promise((r) => setTimeout(r, 0));
  if (bhLoader) bhLoader.start('build:atmosphere');
  buildGrass();
  buildAtmosphere();
  buildSpots();
  loadTrialProgress();
  buildTrialGround();
  buildStele();
  buildGroundAO();
  buildScars();
  spawnNpcs();
  spawnGateShadow();
  initBladeTrail();

  /* 气象层：雨幕、水洼、灯光/材质名录都在场景建完之后收集。 */
  buildRain();
  buildPuddles();
  collectWeatherTargets();
  applyQualityTier(INITIAL_TIER);
  /* 首帧直接落到目标天候，不从清晨慢慢转过去。 */
  applyWeather(QUERY.get('weather') === 'rain' ? 'rain' : 'dawn', true);
  markBoot('atmosphere');
  if (bhLoader) bhLoader.complete('build:atmosphere');

  // 把主角放到光里。试剑石剑退到坪口的四个角，路心空出来，
  // 出生点回到灵道中轴偏左，正前方就是牌坊和远处的塔。
  player.position.set(-1.1, 0, 23.6);
  player.rotation.y = Math.PI;

  resize();
  markBoot('resize');
  renderer.compile(scene, camera);
  markBoot('compile');
  readyMs = Math.round(performance.now());
  window.__bhReadyMs = readyMs;
  if (bhLoader) bhLoader.complete('first-frame');
  if (bhLoader) bhLoader.finish();
  setTimeout(() => veil.classList.add('gone'), 200);

  window.__backhill = {
    ready: true,
    readyMs,
    firstFrameMs: 0,
    /* R-22 v2 B5/B6：query 契约与回大世界出口（B4 重做环境时原样保留） */
    fromYunjian: () => FROM_QUERY === 'yunjian',
    query: () => ({ from: FROM_QUERY, spawn: QUERY.get('spawn') || '' }),
    yunjianOut: () => goYunjian(),
    yunjianUrl: TO_YUNJIAN_URL,
    yunjianTransitionMs: YUNJIAN_TRANSITION_MS,
    homeOut: () => goHome(),
    portalTiming: () => ({
      openAt: Math.round(portalOpenAt),
      revealAt: Math.round(portalRevealAt),
      revealMs: portalRevealAt ? Math.round(portalRevealAt - portalOpenAt) : null,
      closedAt: Math.round(portalCloseAt),
      closeMs: portalCloseAt && window.__backhillPortalClosedAt ? Math.round(window.__backhillPortalClosedAt - portalCloseAt) : null,
      revealDelay: PORTAL_REVEAL_DELAY,
      revealFallback: PORTAL_REVEAL_FALLBACK,
      closeAnimMs: PORTAL_CLOSE_MS,
    }),
    transitionTiming: () => ({
      yunjianMs: YUNJIAN_TRANSITION_MS,
      homeMs: HOME_TRANSITION_MS,
      skipMs: YUNJIAN_TRANSITION_SKIP_MS,
    }),
    scene,
    camera,
    renderer,
    composer,
    player,
    render: () => renderFrame(true),
    spots: () => spots.map((s) => ({ id: s.id, name: s.name, x: s.pos.x, z: s.pos.z })),
    teleport(x, z, yaw) {
      player.position.set(x, 0, z);
      if (typeof yaw === 'number') {
        camYaw = yaw;
        player.rotation.y = yaw + Math.PI;
        playerYaw = player.rotation.y;
      }
      camPos.set(x + Math.sin(camYaw) * CAM_DIST, 3.2, z + Math.cos(camYaw) * CAM_DIST);
    },
    look(yaw, pitch, z) {
      if (typeof yaw === 'number') camYaw = yaw;
      if (typeof pitch === 'number') camPitch = pitch;
      if (typeof z === 'number') zoom = z;
    },
    open: (id) => openPortal(id),
    close: () => closePortal(),
    tryRun: () => upgradeHeroClips(),
    sword: () => heroSword,
    swordInfo: () => {
      const tip = new THREE.Vector3();
      currentSwordTip(tip);
      const root = new THREE.Vector3(0, SWORD_GRIP, 0);
      if (heroSword) heroSword.localToWorld(root);
      return {
        inHand: !!heroSword?.userData.inHand,
        onSpine: !!heroSword?.userData.onSpine,
        tip: { x: +tip.x.toFixed(2), y: +tip.y.toFixed(2), z: +tip.z.toFixed(2) },
        grip: { x: +root.x.toFixed(2), y: +root.y.toFixed(2), z: +root.z.toFixed(2) },
        pose: trial.pose ? { kind: trial.pose.kind, t: +trial.pose.t.toFixed(2), dur: trial.pose.dur } : null,
        trail: trailPts.length,
      };
    },
    near: () => (nearSpot ? nearSpot.id : null),
    npcs: () =>
      npcs.map((n) => ({
        id: n.id,
        name: n.name.replace(/\s/g, ''),
        x: +n.holder.position.x.toFixed(2),
        z: +n.holder.position.z.toFixed(2),
        talked: !!n.talked,
        dist: +n.dist.toFixed(2),
        yaw: +n.holder.rotation.y.toFixed(2),
        head: +(n.headYaw || 0).toFixed(2),
      })),
    /* 调试/截图：headless 里 rAF 不稳，手动推试剑坪战斗逻辑。 */
    trialTick: (dt = 1 / 30, steps = 30) => {
      for (let i = 0; i < steps; i++) updateTrial(dt, performance.now() / 1000 + i * dt);
      composer.render();
      return JSON.stringify({
        active: trial.active, hp: Math.round(trial.hp), hpMax: trial.hpMax,
        hitsTaken: trial.hitsTaken, kills: trial.kills,
        pose: trial.pose ? { kind: trial.pose.kind, t: +trial.pose.t.toFixed(2), dur: trial.pose.dur } : null,
        enemies: trial.enemies.filter((e) => e.alive).length,
      });
    },
    /* 调试/截图：headless 里 rAF 不稳，手动推几步转头逻辑。 */
    npcTick: (dt = 1 / 30, steps = 30) => {
      for (let i = 0; i < steps; i++) {
        const tt = performance.now() / 1000 + i * dt;
        updateNpcs(tt, dt);
        updateGateShadow(tt, dt);
      }
      renderFrame(true);
      return JSON.stringify(npcs.map((n) => ({ id: n.id, action: n.actionName, head: +n.headYaw.toFixed(2) })));
    },
    /* R-22 v2 · B3：五角色新模 / 动作核对 + 动作触发 */
    characters: () => {
      const heroActs = Object.keys(heroAnim.sword || {});
      const glbClips = (heroGltf && heroGltf.animations || []).map((c) => c.name);
      const bones = [];
      if (heroModel) heroModel.traverse((o) => { if (o.isBone) bones.push(o.name.replace(/^mixamorig:?/i, '')); });
      return {
        hero: {
          model: heroModel ? (heroModel.userData && heroModel.userData.src || 'backhill/char/protagonist.glb') : null,
          bones: bones.length,
          boneNames: bones.slice(0, 22),
          glbClips,
          actionKeys: heroActs,
          animSrc: heroAnim.src || null,
        },
        npcs: npcs.map((n) => ({
          id: n.id, actor: n.actor, height: n.fig ? n.fig.height : null,
          clips: n.fig ? Object.keys(n.fig.actions || {}) : [],
          action: n.fig ? n.fig.actionName : null,
          bones: (() => { let c = 0; if (n.fig) n.fig.root.traverse((o) => { if (o.isBone) c++; }); return c; })(),
        })),
        gateShadow: gateShadow ? {
          actor: 'oldShadow', height: gateShadow.fig ? gateShadow.fig.height : null,
          clips: Object.keys(gateShadow.fig.actions || {}),
          action: gateShadow.actionName,
          x: gateShadow.x, z: gateShadow.z,
          bones: (() => { let c = 0; gateShadow.fig.root.traverse((o) => { if (o.isBone) c++; }); return c; })(),
        } : null,
      };
    },
    playNpcAction: (i = 0, name = 'salute', dur = 1.9) => {
      const n = npcs[i];
      if (!n || !n.fig) return false;
      const once = name === 'salute';
      const ok = figPlay(n.fig, name, { once, fade: 0.18 });
      if (ok) { n.actionName = name; n.actionT = 0; n.saluteDur = dur; n.actionHold = dur; }
      return ok;
    },
    playGateAction: (name = 'salute', dur = 1.9) => playGateAction(name, name === 'salute', dur),
    gateState: () => gateShadow ? {
      action: gateShadow.actionName, dist: +gateShadow.dist.toFixed(2),
      x: gateShadow.x, z: gateShadow.z,
    } : null,
    talk: (i = 0) => openDialogue(npcs[i] || nearNpc),
    dialog: () => ({
      open: dialogueOpen,
      name: dlgNpc ? dlgNpc.name.replace(/\s/g, '') : '',
      index: dlgIndex,
      text: dlgText ? dlgText.textContent : '',
    }),
    advance: () => advanceDialogue(),
    closeDialog: () => closeDialogue(true),
    trial: () => ({
      active: trial.active,
      cleared: trial.cleared,
      empowered: trial.empowered,
      wave: trial.wave,
      waves: trial.waves,
      hp: Math.round(trial.hp),
      hpMax: trial.hpMax,
      qi: Math.round(trial.qi),
      kills: trial.kills,
      waveGap: +trial.waveGap.toFixed(2),
      downT: +trial.downT.toFixed(2),
      enemies: trial.enemies
        .filter((e) => e.alive)
        .map((e) => ({
          x: +e.holder.position.x.toFixed(2),
          z: +e.holder.position.z.toFixed(2),
          hp: Math.round(e.hp),
          role: e.role,
          poise: Math.round(e.poise),
          poiseMax: e.poiseMax,
          stagger: +e.staggerT.toFixed(2),
          state: e.state,
          phase: e.role === 'boss' ? e.bossPhase : 0,
          pairDone: e.role === 'boss' ? !!e.pairDone : false,
          tele: !!e.telegraph?.visible,
          leap: !!e.leapMark,
          shield: !!e.shield,
        })),
      perfect: {
        t: +trial.perfectT.toFixed(2),
        count: trial.perfectCount,
      },
      intent: trial.intent,
      chainMax: trial.chainMax,
      hitsTaken: trial.hitsTaken,
      enemySpeed: +trial.enemySpeed.toFixed(2),
      pact: trial.pact ? trial.pact.id : null,
      shadows: trial.shadows.length,
      shades: trial.shades.length,
      daily: !!trial.daily,
      dashThisWave: !!trial.dashThisWave,
      rainBreaks: trial.rainBreaks,
      bossBreaks: trial.bossBreaks,
      difficulty: difficulty,
    }),
    startTrial,
    cast: (id) => castSkill(id),
    /* 试剑碑 / 三选一 的调试口 */
    stele: () => ({ ...steleInfo(), lamps: steleLamps.length }),
    steleOpen: () => steleOpen,
    openStele,
    closeStele,
    /* 第三批调试口：难度、剑谱、故人约、剑痕与每日心魔。 */
    difficulty: () => ({ id: difficulty, ...DIFFS[difficulty] }),
    setDifficulty: (id) => {
      setDifficulty(id);
      return difficulty;
    },
    codexOpen: () => codexOpen,
    openCodex,
    closeCodex,
    /* 不经过 UI，直接看剑谱当前渲染出的文字，便于无头验收。 */
    codex: () => ({
      open: codexOpen,
      diffs: [...(cxDiffsEl?.querySelectorAll('.cx-diff') || [])].map((el) => ({
        text: el.textContent,
        on: el.classList.contains('on'),
      })),
      quests: cxQuestsEl?.textContent || '',
      scars: cxScarsEl?.textContent || '',
    }),
    quests: () =>
      QUESTS.map((q) => ({
        id: q.id,
        npc: q.npc,
        name: q.name,
        cond: q.cond,
        title: q.title,
        boon: q.boonId,
        done: questsDone.has(q.id),
      })),
    completeQuest: (id) => completeQuest(id),
    scars: () =>
      SCARS.map((s) => ({
        id: s.id,
        name: s.name,
        x: s.pos[0],
        z: s.pos[1],
        found: scarsFound.has(s.id),
        visible: scarMeshes.some((m) => m.def.id === s.id),
      })),
    nearScar: () => (nearScar ? nearScar.id : null),
    /* headless 里 rAF 会被挂起：手动推一次剑痕与提示距离。 */
    scarTick: () => {
      const t = performance.now() / 1000;
      updateScars(t);
      updateLabels(t);
      return {
        near: nearScar ? nearScar.id : null,
        prompt: promptText.textContent,
        show: promptEl.classList.contains('show'),
      };
    },
    inspectScar: (id) => {
      const s = SCARS.find((x) => x.id === id);
      if (!s) return null;
      inspectScar(s);
      return { found: scarsFound.has(s.id), open: dialogueOpen, text: dlgText?.textContent || '' };
    },
    daily: () => loadDaily(),
    coach: () => [...coachSeen],
    wind: () => ({
      t: +windField.t.toFixed(2),
      gust: +windField.gust.toFixed(3),
      strength: +windField.strength.toFixed(3),
      dx: +windField.dx.toFixed(3),
      dz: +windField.dz.toFixed(3),
      bells: windBells.length,
      grass: +windUniform.value.toFixed(2),
      gustU: +windGustU.value.toFixed(3),
    }),
    windAt: (t) => {
      const w = windAt(Number(t) || 0);
      return {
        gust: +w.gust.toFixed(3),
        strength: +w.strength.toFixed(3),
        dx: +w.dx.toFixed(3),
        dz: +w.dz.toFixed(3),
      };
    },
    /* 无头里 rAF 会被挂起：按指定时间推一帧风场并渲染，截图与断言共用。 */
    windStep: (t = windField.t, dt = 1 / 60) => {
      const tt = Number.isFinite(Number(t)) ? Number(t) : windField.t;
      updateWindField(tt, dt);
      updateWindScene(tt, dt);
      updateHeroFlow(tt, dt, 0);
      renderFrame(true);
      return {
        t: +windField.t.toFixed(2),
        gust: +windField.gust.toFixed(3),
        grass: +windUniform.value.toFixed(2),
        gustU: +windGustU.value.toFixed(3),
        bells: windBells.length,
      };
    },
    startDaily: () => {
      requestTrial(true);
      return { open: pactOpen, daily: pactDaily, pact: pactOffer ? pactOffer.id : null };
    },
    boons: () => trial.boons.map((b) => ({ id: b.id, name: b.name, tier: b.tier, tag: b.tag })),
    choosing: () => trial.choosing,
    choices: () => (trial.choices || []).map((b) => ({ id: b.id, name: b.name, tier: b.tier, tag: b.tag })),
    pickBoon: (i) => {
      pickBoon(i);
      return trial.wave;
    },
    /* 第二批调试口：心魔签、直接发词条、评分预览。 */
    pact: () => (pactOffer ? { id: pactOffer.id, name: pactOffer.name, mul: pactOffer.mul } : null),
    pactOpen: () => pactOpen,
    startPact: () => {
      requestTrial();
      return pactOffer ? pactOffer.id : null;
    },
    acceptPact: (yes = true) => {
      const id = pactOffer ? pactOffer.id : null;
      acceptPact(!!yes);
      return id;
    },
    startWithPact: (id) => {
      const p = PACTS.find((x) => x.id === id) || null;
      startTrial(p);
      return trial.pact ? trial.pact.id : null;
    },
    groupEnemies: (r = 1.6) => {
      const alive = trial.enemies.filter((e) => e.alive);
      alive.forEach((e, i) => {
        const a = playerYaw + (i / Math.max(1, alive.length)) * Math.PI * 2;
        e.holder.position.x = player.position.x + Math.sin(a) * r;
        e.holder.position.z = player.position.z + Math.cos(a) * r;
        keepInRing(e);
      });
      return alive.length;
    },
    grantBoon: (id) => {
      const b = BOONS.find((x) => x.id === id);
      if (!b) return null;
      if (!hasBoon(id)) {
        b.apply();
        trial.boons.push(b);
      }
      updateBoonChips();
      updateIntentChip();
      return trial.boons.map((x) => x.id);
    },
    scorePreview: (secs = 45) => scoreRun(secs),
    settleNow: (secs = 45) => {
      if (!trial.active) return null;
      trial.startedAt = performance.now() - secs * 1000 - trial.bonusTime;
      endTrial(true);
      return {
        active: trial.active,
        resultOpen,
        bestScore: steleInfo().bestScore,
        bestRank: steleInfo().bestRank,
      };
    },
    resultOpen: () => resultOpen,
    closeResult,
    /* 调试：直接切到第 n 叠，便于单独检查某一类敌人。 */
    forceWave(n = 2) {
      if (!trial.active) startTrial();
      if (!trial.active) return 'not-in-trial';
      clearEnemies();
      trial.wave = clamp(n, 0, trial.waves - 1);
      spawnWave(trial.wave);
      return trial.wave;
    },
    /* 截图调试：把某一招定格在指定进度，便于检查持剑与姿态。 */
    hold(kind = 'J', q = 0.45, combo = 1) {
      if (!trial.active) startTrial();
      paused = true;
      combatBlend = 1;
      drawSword();
      const dur = kind === 'R' ? 1.9 : kind === 'K' ? 0.64 : kind === 'F' ? 0.82 : kind === 'Q' ? 0.48 : 0.5;
      trial.pose = { kind, combo, t: q * dur, dur, fired: true };
      const now = performance.now() / 1000;
      for (let i = 0; i < 10; i++) {
        trial.pose.t = Math.max(0, q * dur - (9 - i) * 0.011);
        applyCombatPose(0.011);
        if (heroAnim.mixer) heroAnim.mixer.update(0.011);
        updateBladeTrail(now - (9 - i) * 0.011, 0.011);
      }
      trial.pose.t = q * dur;
      applyCombatPose(1 / 60);
      if (heroAnim.mixer) heroAnim.mixer.update(1 / 60);
      updateBladeTrail(now, 1 / 60);
      renderFrame(true);
      return JSON.stringify(this.swordInfo());
    },
    resume: () => {
      paused = false;
      prev = performance.now();
    },
    hurt: (d = 10, x, z) =>
      damagePlayer(d, typeof x === 'number' && typeof z === 'number' ? { x, z } : null),
    hurtDir: () =>
      hurtDirEl
        ? {
            show: hurtDirEl.classList.contains('show'),
            x: hurtDirEl.style.getPropertyValue('--hx'),
            y: hurtDirEl.style.getPropertyValue('--hy'),
          }
        : null,
    qi: (v = 100) => {
      trial.qi = clamp(v, 0, trial.qiMax);
      updateCombatUI();
      return trial.qi;
    },
    hp: (v = 120) => {
      trial.hpMax = Math.max(trial.hpMax, v);
      trial.hp = clamp(v, 0, trial.hpMax);
      updateCombatUI();
      return trial.hp;
    },
    smite: (dmg = 999) => {
      for (const e of trial.enemies) if (e.alive) damageEnemy(e, dmg, 0, 0, 0, { crit: true });
    },
    /* 识破 / 破势 / 首领阶段的确定性调试口。 */
    forcePerfect: () => {
      trial.perfectT = trial.perfectMax;
      trial.perfectCount++;
      updatePerfectChip();
      return trial.perfectT;
    },
    perfectSetup: () => {
      if (!trial.active) startTrial();
      let e = trial.enemies.find((x) => x.alive);
      if (!e) {
        spawnWave(trial.wave);
        e = trial.enemies.find((x) => x.alive);
      }
      if (!e) return null;
      const f = fwdVec();
      e.holder.position.set(player.position.x + f.x * 2.2, 0, player.position.z + f.z * 2.2);
      keepInRing(e);
      e.state = 'windup';
      e.windT = 0.6;
      e.stateT = 0.18;
      e.cd = 2;
      e.telegraph.visible = true;
      return { role: e.role, state: e.state, stateT: +e.stateT.toFixed(2) };
    },
    breakPoiseNow: (i = 0) => {
      const e = trial.enemies.filter((x) => x.alive)[i];
      if (!e) return null;
      breakPoise(e);
      return { role: e.role, stagger: +e.staggerT.toFixed(2) };
    },
    bossPhase: (k = 2) => {
      if (!trial.active) startTrial();
      let e = trial.enemies.find((x) => x.alive && x.role === 'boss');
      if (!e) {
        clearEnemies();
        trial.wave = trial.waves - 1;
        spawnWave(trial.wave);
        e = trial.enemies.find((x) => x.alive && x.role === 'boss');
      }
      if (!e) return null;
      setBossPhase(e, clamp(k, 2, 3));
      return { phase: e.bossPhase, hp: Math.round(e.hp) };
    },
    bossRain: (n = 3) => {
      spawnHostileRain(n, 2.8);
      return trial.falling.filter((s) => s.hostile).length;
    },
    /* 半相召影：直接触发一次，或读当前剑影状态。 */
    bossPair: () => {
      if (!trial.active) startTrial();
      let e = trial.enemies.find((x) => x.alive && x.role === 'boss');
      if (!e) {
        clearEnemies();
        trial.wave = trial.waves - 1;
        spawnWave(trial.wave);
        e = trial.enemies.find((x) => x.alive && x.role === 'boss');
      }
      if (!e) return null;
      spawnBossPair(e);
      return trial.shades.length;
    },
    shadeInfo: () =>
      trial.shades.map((s) => ({
        state: s.state,
        dead: s.dead,
        t: +s.t.toFixed(2),
        x: +s.fig.position.x.toFixed(2),
        z: +s.fig.position.z.toFixed(2),
        x0: +s.x0.toFixed(2),
        z0: +s.z0.toFixed(2),
        x1: +s.x1.toFixed(2),
        z1: +s.z1.toFixed(2),
        len: +s.len.toFixed(2),
        dmg: s.dmg,
        lane: !!s.lane,
        hit: s.hitPlayer,
      })),
    falling: () => ({
      all: trial.falling.length,
      hostile: trial.falling.filter((s) => s.hostile).length,
      marks: trial.falling.filter((s) => !!s.mark).length,
    }),
    pause: (on) => {
      paused = !!on;
      if (!paused) prev = performance.now();
    },
    /* 确定性推进：headless 里帧率很低，测试用它按固定步长跑战斗逻辑。 */
    sim: (dt = 1 / 60, steps = 1) => {
      let n = 0;
      for (let i = 0; i < steps; i++) {
        if (!trial.active) break;
        updateTrial(dt, performance.now() / 1000 + i * dt);
        n++;
      }
      updatePerfectChip();
      return n;
    },
    /* 截图/调试用：自由相机，直接看向某个点。 */
    cam(x, y, z, tx, ty, tz) {
      paused = true;
      entered = true;
      enterT = 1;
      camera.position.set(x, y, z);
      lookTarget.set(tx, ty, tz);
      camera.lookAt(lookTarget);
      syncRain();
      renderFrame(true);
      return camera.position.toArray().map((v) => +v.toFixed(2));
    },
    /* 截图/调试用：跳过入场缓动，直接把相机放到目标位。 */
    snap(x, z, yaw, pitch, zm) {
      if (typeof x === 'number') player.position.x = x;
      if (typeof z === 'number') player.position.z = z;
      if (typeof yaw === 'number') camYaw = yaw;
      if (typeof pitch === 'number') camPitch = pitch;
      if (typeof zm === 'number') zoom = zm;
      entered = true;
      enterT = 1;
      const dist = CAM_DIST * zoom;
      v3.set(
        Math.sin(camYaw) * Math.cos(camPitch),
        Math.sin(camPitch),
        Math.cos(camYaw) * Math.cos(camPitch)
      ).multiplyScalar(dist);
      camPos.copy(player.position).add(v3).add(new THREE.Vector3(0, CAM_HEIGHT, 0));
      camera.position.copy(camPos);
      lookTarget.copy(player.position).add(new THREE.Vector3(0, CAM_LOOK_Y, 0));
      camera.lookAt(lookTarget);
      updateLabels(performance.now() / 1000);
      syncRain();
      renderFrame(true);
      return camera.position.toArray().map((v) => +v.toFixed(2));
    },
    state: () => ({
      towers: !!towerGroup,
      hero: heroAnim.ready,
      anim: heroAnim.src,
      grass: window.__grassCount || 0,
      spots: spots.length,
      portal: portalOpen,
    }),
    /* 动作细节的调试口：确认转身侧倾、起步前压和贴图各向异性都上来了。 */
    heroMotion: () => {
      let mapAniso = 0;
      if (heroModel) {
        heroModel.traverse((o) => {
          if (!o.isMesh) return;
          const mats = Array.isArray(o.material) ? o.material : [o.material];
          for (const m of mats) if (m && m.map) mapAniso = Math.max(mapAniso, m.map.anisotropy || 0);
        });
      }
      return {
        gaitW: +heroAnim.gaitW.toFixed(3),
        phase: +heroAnim.gaitPhase.toFixed(3),
        turn: +heroTurnK.toFixed(3),
        accel: +heroAccelK.toFixed(3),
        leanZ: +(heroModel ? heroModel.rotation.z : 0).toFixed(3),
        leanX: +(heroModel ? heroModel.rotation.x : 0).toFixed(3),
        mapAniso,
        clothMats: heroClothMats.length,
      };
    },
    /* 本轮体验优化的调试口：地面材质、镜头遮挡/FOV、软锁定与雨天粒子。 */
    surface: () => ({
      at: groundSurfaceAt(player.position.x, player.position.z),
      last: lastStepSurface,
      x: +player.position.x.toFixed(2),
      z: +player.position.z.toFixed(2),
    }),
    camInfo: () => ({
      obstruct: +camObstructK.toFixed(3),
      fov: +camera.fov.toFixed(2),
      dist: +Math.hypot(camera.position.x - player.position.x, camera.position.z - player.position.z).toFixed(2),
    }),
    dangerInfo: () => ({
      level: +dangerLevel.toFixed(3),
      opacity: +(parseFloat(dangerEl?.style.opacity || '0') || 0).toFixed(3),
      heart: +heartT.toFixed(2),
      cls: !!(vitalsEl && vitalsEl.classList.contains('danger')),
      active: trial.active && !resultOpen && trial.downT <= 0 && trial.hp > 0,
    }),
    camKick: () => ({ k: +camKick.k.toFixed(4), x: +camKick.x.toFixed(3), z: +camKick.z.toFixed(3) }),
    camKickStep: (dt = 1 / 60, n = 1) => {
      for (let i = 0; i < n; i++) stepCamKick(dt);
      renderFrame(true);
      return { k: +camKick.k.toFixed(4), x: +camKick.x.toFixed(3), z: +camKick.z.toFixed(3) };
    },
    aimInfo: () => ({ yaw: +playerYaw.toFixed(3), t: +trial.aimT.toFixed(3) }),
    face: (yaw) => {
      playerYaw = yaw;
      player.rotation.y = yaw;
      trial.aimT = 0;
      return yaw;
    },
    rainFx: () => ({
      splash: rainSplashCount,
      ripple: rainRippleCount,
      live: trial.vfx.filter((v) => v.kind === 'splash' || v.kind === 'ripple').length,
    }),
    /* 画质档位：手动切档会关掉自动；autoQuality(true) 重新交给帧时决定。 */
    quality: () => {
      const q = tierConf(perf.tier);
      return {
        tier: perf.tier,
        name: q.name,
        q: Q_NAME || 'auto',
        mobile: MOBILE_VIEW,
        auto: perf.auto,
        pixel: +renderer.getPixelRatio().toFixed(2),
        bloom: +bloom.strength.toFixed(3),
        shadow: sun.shadow.mapSize.x,
        rain: rainDraw,
        env: q.env,
        grass: q.grass,
        mist: q.mist,
        shafts: q.shafts,
        reflect: q.reflect,
        petals: q.petals,
        fireflies: q.fireflies,
        stars: q.stars,
        reflection: !!waterReflection.enabled,
        ema: +perf.ema.toFixed(4),
        changes: perf.changes,
      };
    },
    setQuality: (i) => setQualityIndex(i, { manual: true }),
    autoQuality: (on) => {
      perf.auto = !!on;
      perf.badT = 0;
      perf.goodT = 0;
      perf.lockT = 1.5;
      return perf.auto;
    },
    qualityPoke: (dt = 1 / 60, n = 60) => {
      for (let i = 0; i < n; i++) samplePerf(dt);
      return {
        tier: perf.tier,
        changes: perf.changes,
        ema: +perf.ema.toFixed(4),
        pixel: +renderer.getPixelRatio().toFixed(2),
      };
    },
    setWeather: (m, instant = true) => {
      applyWeather(m, instant);
      syncRain();
      renderFrame(true);
      return weatherMode;
    },
    weather: () => weatherMode,
    weatherBlend: () => ({
      k: +weatherK.toFixed(3),
      fading: weatherFading,
      mode: weatherMode,
      exposure: +renderer.toneMappingExposure.toFixed(3),
      rainOpacity: rainMat ? +rainMat.opacity.toFixed(3) : 0,
    }),
    /* headless 里 rAF 会被挂起，手动把过渡推 n 步并渲染一次。 */
    weatherStep: (dt = 1 / 60, n = 1) => {
      for (let i = 0; i < n; i++) updateWeatherBlend(dt);
      syncRain();
      renderFrame(true);
      return { k: +weatherK.toFixed(3), fading: weatherFading };
    },
    weatherAnim: (m) => {
      applyWeather(m, false);
      return { k: +weatherK.toFixed(3), fading: weatherFading };
    },
    /* 外观层自检：环境探针、边缘光材质数、接触影数量。 */
    lookInfo: () => {
      let contact = 0;
      let groundAo = 0;
      const rimMats = new Set();
      scene.traverse((o) => {
        if (o.userData.contact) contact++;
        if (o.userData.groundAo) groundAo++;
        if (!o.isMesh) return;
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        for (const m of mats) if (m && m.userData.rimFx) rimMats.add(m);
      });
      return {
        env: !!scene.environment,
        envIntensity: +scene.environmentIntensity.toFixed(2),
        envReady: !!envCache[weatherMode],
        rimMats: rimMats.size,
        rimAll: rimMatCount,
        contactShadows: contact,
        groundAo,
        groundAoAll: groundAOCount,
        tier: perf.tier,
        tierName: tierConf(perf.tier).name,
        exposure: +renderer.toneMappingExposure.toFixed(2),
        waterMeshes: waterMeshes.length,
        reflection: !!waterReflection.enabled,
        reflectionRt: waterReflection.size,
        megastructure: window.__megastructure || 0,
        candles: window.__candles || 0,
        stars: window.__stars || 0,
        petals: window.__petals || 0,
        grass: window.__grassCount || 0,
        activeInstances: tierScaled.reduce((s, r) => s + r.mesh.count, 0),
        atmosphere: {
          embers: window.__embers || 0,
          candles: window.__candles || 0,
          garlands: window.__garlands || 0,
          stoneLanterns: window.__stoneLanterns || 0,
          fireflies: window.__fireflies || 0,
          grudge: window.__grudge || 0,
          stars: window.__stars || 0,
        },
      };
    },
    combatFx: () => {
      let flashMats = 0;
      let dissolveMats = 0;
      let maxFlash = 0;
      let maxDis = 0;
      let gone = 0;
      for (const e of trial.enemies) {
        if (e.hitMats) flashMats += e.hitMats.length;
        if (e.dissolve) {
          dissolveMats++;
          maxDis = Math.max(maxDis, e.dissolve.value);
        }
        if (e.flash > maxFlash) maxFlash = e.flash;
        if (!e.alive && !e.holder.parent) gone++;
      }
      return {
        enemies: trial.enemies.length,
        alive: trial.enemies.filter((e) => e.alive).length,
        flashMats,
        dissolveMats,
        gone,
        maxFlash: +maxFlash.toFixed(3),
        maxDissolve: +maxDis.toFixed(3),
        embers: emberCount,
        liveEmbers: trial.vfx.filter((v) => v.kind === 'ember').length,
      };
    },
    /* 截图用：headless 里 rAF 会被挂起，手动跑一帧姿态修正。 */
    poseCheck: () => {
      if (heroAnim.mixer) heroAnim.mixer.update(0);
      applyHeroPoseFix();
      renderFrame(true);
      return heroFingerBones.length;
    },
    firstFrame: () => ({
      readyMs: Math.round(readyMs),
      firstFrameMs: Math.round(firstFrameMs || 0),
      sinceBootMs: Math.round(performance.now() - BOOT_T0),
      dclMs: Math.round(performance.timing ? performance.timing.domContentLoadedEventEnd - performance.timing.navigationStart : 0),
      marks: { ...bootMarks },
    }),
  };

  setTimeout(() => {
    entered = true;
    titleCard.classList.add('show');
    setTimeout(() => titleCard.classList.remove('show'), 4200);
  }, 500);

  setTimeout(() => {
    const hint = $('#hint');
    if (hint) hint.style.opacity = '0';
  }, 12000);

  /* 嵌在灵墟里时，归灵墟按钮由外层负责；这里再留一个会叠在一起。 */
  if (EMBED) {
    const homeBtn = $('#btn-home');
    if (homeBtn) homeBtn.style.display = 'none';
    const yjBtn = $('#btn-yunjian');
    if (yjBtn) yjBtn.style.display = 'none';
    const wBtn = document.querySelector('#btn-weather');
    if (wBtn) wBtn.style.display = 'none';
  }

  /* R-22 v2 B5/B6：?from=yunjian → 自大世界后山锚点落风而来 */
  if (FROM_QUERY === 'yunjian') {
    document.body.classList.add('from-yunjian');
    setTimeout(() => { try { toast('自灵墟山御剑而来 · 三界门在望'); } catch {} }, 900);
  }

  /* 从主游戏的某张门径卡直接进来：落到那扇门前并推开它。 */
  if (START_GATE && PORTALS[START_GATE]) {
    setTimeout(() => {
      if (portalOpen) return;
      const spot = spots.find((s) => s.id === START_GATE);
      if (spot) {
        const len = Math.hypot(spot.pos.x, spot.pos.z) || 1;
        player.position.set(spot.pos.x - (spot.pos.x / len) * 3.6, 0, spot.pos.z - (spot.pos.z / len) * 3.6);
        camYaw = Math.atan2(-spot.pos.x / len, -spot.pos.z / len);
        playerYaw = Math.atan2(spot.pos.x - player.position.x, spot.pos.z - player.position.z);
        entered = true;
        enterT = 1;
      }
      openPortal(START_GATE);
    }, 1500);
  }

  requestAnimationFrame(tick);
}

boot().catch((e) => {
  errBox.textContent += 'BOOT ' + (e?.message || e) + '\n';
  vnote.innerHTML = `秘境未能展开：${String(e?.message || e).replace(/[<>&]/g, '')}　<a href="./scenes.html?scene=map" style="color:#e8c98a">回舆图</a> · <a href="./index.html" style="color:#e8c98a">回标题</a>`;
  if (bhLoader) {
    bhLoader.state.error = String((e && e.message) || e);
    window.__lxLoading = bhLoader.state;
  }
});
