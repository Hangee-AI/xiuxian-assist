/* ============================================================================
 * W7-CLEAN 标注段（2026-12-19 · 基线 lingxu/integration @ 746dfc6）
 * 本卡只做 404 缺图收口：CG 缺图走墨迹兜底（CG_SHIPPED / cgBanner / 图鉴 CG / 实机掠影占位）、
 * 立绘只请求已落盘的 w7/h04r 映射（缺失走首字 /「立绘暂缺」占位）、portraitFbAttr 不再指向缺失旧图。
 * 未改路由、存档 key、数值、卡池与排期权重；CG 字段与图鉴条目全部保留。
 * 回滚：恢复 portraitUrl 末尾 ./assets/npc/${art}、portraitFbAttr 旧链、cgBanner 直接请求、
 *       图鉴 CG/掠影直接 <img>、事件卡无条件 <img>；并还原 index.html / panorama.html 的 poster。
 * ============================================================================ */
/* W7-C4（2026-12-18）：音画与无障碍兜底——renderScene / fogTo 在 reduceMotion 下直接换画面不等过场；
 * 设置文案补「减少动效时音效压低 60%」「移动端最高 70%」；音频解锁/合成回退仍由 audio.js/bgm.js 承担。
 * 未改路由、存档 key、数值与 C1/C2/C3 音频文件。 */
/* ============================================================================
 * W7-D2 标注段（碰热文件 · 2026-12-19）：云游斗法见闻/灵石归来结算——
 *   仅 tryClaimYujianReturn / showYujianReturn 合并 claim.duelFresh / claim.duelLingshi；
 *   未改路由、存档 key、主游戏数值公式与既有 6 条见闻折算。
 * ============================================================================ */
/* ============================================================================
 * W7-D4 标注段（2026-12-19 · 基线 lingxu/integration @ d769fbb）
 * 本卡只加「年度行动 2.0」展示层：每年 3 张行动卡（收益 / 风险 / 耗时）→ 点选后
 * 确认「这一年会失去什么」；选择逻辑与文案在新增 src/annual-cards.js（只读 life）。
 * 不改数值公式、不改 life.js 结算、不改路由与存档 key；D1 / D3 / D5 原样保留。
 * 回滚：删本段 + annual-cards.js + openAnnualCards / openAnnualConfirmForAction /
 *       d4* / .d4-* 样式 / #dock-cards。
 * ========================================================================== */
/* ============================================================================
 * W7-E2 触碰标注段（2026-12-19 · 基线 lingxu/integration @ b00c2f2）
 * 本卡只加大限 / 离山页的「终章页」呈现层 endingChapterHtml()（题字 / 判词 / 底图 /
 * 这一世留下了什么 / 回响摘要 / 分享卡入口），数据读 life.endingChapter()；
 * 不改结局判定、结算、路由与存档 key。回滚：删 endingChapterHtml 与两处调用。
 * ========================================================================== */
/* W7-E3（2026-12-19）：心事「未了之事」提醒（侧栏 toast 快到期/新失约 + 心事面板顶部提醒）；
 * 不改路由、不改存档 key、不改判定；只读 life.mind* 状态。 */
/* ============================================================================
 * W7-B3 触碰标注段（2026-12-19 · 基线 lingxu/integration @ 2d1fa4f）
 * 本卡只加立绘层：W7B3_PORTRAITS（public/assets/npc/w7/ 16 张透明 PNG）、
 * 阿蘅 4 表情切换（人物面板 · 仅内存态，不写存档）、人物面板/事件卡/结局登场复用。
 * 不改路由、不改存档 key、不改数值；原 H-04R / 旧立绘回退链保持。
 * 回滚：删除 W7B3_PORTRAITS 段、移除 portrait* 与 heroFace* 的 hint 参数、删 w7 目录。
 * ========================================================================== */
/* W7-C3（2026-12-18）：关键音效接线——回响 echo / 账本结算 ledger_settle / 图鉴开启 codex_open /
 * 落笔 brush_write / 结局钟 ending_bell / 剑鸣 sword_ring / 人物说话 talk_tick；
 * 同一事件只保留一条主音效（面板重绘不重播 open、事件选项不叠 card_pick、破境/渡劫/落印不重复）。 */
/* W7-C5（2026-12-19）：声音走查修复——斗法收场音 victory/defeat/flee 加 force，避免被同拍出招音
 * 的 110ms 节流吞掉；制符成功统一走 alchemy_done（−16 LUFS 文件优先，缺失回退合成）。
 * 不改路由、存档 key 与数值。 */
/* 灵墟 · 图集版（2.5D）：一张 AI 场景图 + 视差 + 热点 + 2D 小游戏
 * 没有 three.js、没有点云，纯 DOM + CSS，加载快、画面稳、不晕。
 *
 * W7-D5 标注段（碰热文件）：
 *   - 顶部新增 break-cine 演出层接线；
 *   - 破境演出改走 src/break-cine.js（调用点不再写死时长）；
 *   - 设置面板新增「破境闪白」开关；
 *   未改破境判定、路由与存档 key。
 *
 * W7-D6 标注段（碰热文件）：
 *   - 16 岁起在宗门广场（测灵根后）挂 1 次后山引导 .hour-tip（可关/可去后山）；
 *   - 18 岁起在舆图挂 1 次云游提示（沿用 HOUR_TIPS.yujian，14 秒自收）；
 *   - 「更多」抽屉既有的后山秘境/御剑云游入口保持常驻、不设年龄门槛；
 *   引导已读状态复用 lingxu.hour.v1 的 done 表，不新增/不改存档 key、不改路由。
 *
 * W7-B5 触碰标注：新增真实进度加载页（createLoader / #lx-boot）；场景切换改走
 * playSceneTransition 墨迹换景（不再白雾/黑幕淡出）；离页入口接 transitionTo；
 * 路由、存档 key 与事件判定均未改。
 */
import { ensureSerifFont } from './fonts.js';
import { decorateBoot } from './wait-screen.js';
import { BACKHILL_GUIDE, YUJIAN_HINT, backhillGuideDue, yujianHintDue, entryGuideFlags } from './entry-guides.js';
import { playBreakthroughCine } from './break-cine.js';
ensureSerifFont();
import {
  createLoader, detectMode, playSceneTransition, transitionTo,
} from './w7b5.js';
import { rollSpirit, effects, tribulationRate, ELEMENTS, GRADES, TRAITS, MIXED } from './spirit.js';
import * as life from './life.js';
import {
  buildAnnualHand, buildAnnualConfirm, describeAnnualOption,
  timingFor as annualCardTiming, isDegradedEnv as annualCardDegraded,
} from './annual-cards.js';
import { duel } from './duel.js';
import { attachDuelStage, detachDuelStage, performDuelAction } from './duel_stage.js';
import { sfx as playSfx, sfxClass } from './audio.js';
import { runPrologue } from './prologue.js';
import { drawRoad } from './data_road.js';
import { WAY_FLAVOR } from './data_wayflavor.js';
import { NPC_POOL, pickNpc } from './npc_pool.js';
import { PEOPLE } from './data_people.js';
import * as vitals from './vitals.js';
import * as craft from './craft.js';
import * as alchemy from './alchemy.js';
import * as arts from './arts.js';
import * as items from './items.js';
import * as observe from './observe.js';
import * as sect from './sect.js';
import * as bgm from './bgm.js';
import { installDiag, diagSummary, diagEntries, diagExport, diagClear } from './diag.js';
installDiag();
import * as codex from './codex.js';
import { buildShareCardModel } from './share-card-model.js';
import { openShareCardDialog } from './share-card.js';
import * as achievements from './achievements.js';
import * as shop from './data_shop.js';
import * as dsl from './dsl.js';
import * as chores from './chores.js';
import * as realmMap from './realm_map.js';
import { powerOf } from './power.js';
import { syncLifeTrial, marksOfSave, grantsOf } from './trial_marks.js';
import { openBattle, battleActive } from './realm_battle.js';
import { GALLERY } from './gallery-data.js';
import { BOSS } from './realm_content.js';
import { claimOuterReward, readOuterReward, WEEKLY_CAP } from './reward/index.js';
import { claimPetalReward, petalRewardSummary, petalEggProgress } from './petalReward.js';
import { LEGAL_CONFIG } from './legal-config.js';
import { legalSettingsHtml } from './legal.js';
import {
  w7Icon, w7FateIcon, w7RealmIcon, w7ActionIcon, w7LedgerIcon, w7SkillIcon,
  w7ResourceIcon, w7CodexIcon,
} from './icons-w7.js';
import {
  readYujianSave, writeYujianSave, computeYujianClaim, commitYujianClaim,
  yujianProgress, YUJIAN_LABELS, YUJIAN_ROUTE_NAMES,
} from './yujian-bridge.js';

/* 4399 这类 2D 平台上只发主游戏 + 剑狱，3D 后山/心渊不带。
   scripts/build-4399.mjs 会在生成的 scenes.html 里、加载模块前写
   window.__LINGXU_2D_ONLY = true；这里据此收掉 3D 入口，
   免得玩家点开一个必然打不开的门。Steam/Web 正常包不注入，保持完整入口。 */
const PORTAL_2D = typeof window !== 'undefined' && !!window.__LINGXU_2D_ONLY;

/* W7-B4：把静态 HTML 里的 data-w7-icon 占位补成统一 SVG 图标（dock / HUD 按钮）。 */
function hydrateW7Icons(root = document) {
  root.querySelectorAll('[data-w7-icon]').forEach((el) => {
    const name = el.getAttribute('data-w7-icon');
    const size = Number(el.getAttribute('data-w7-size')) || 16;
    const html = w7Icon(name, size);
    if (html) el.innerHTML = html;
  });
}
hydrateW7Icons();

/* 从全景页里用 iframe 叠上来的账本（?embed=1）：只显示面板，不显示 HUD / 舞台；
   面板一收，就告诉父页把覆盖层收回去，全景还在底下。 */
const EMBED = new URLSearchParams(location.search).get('embed') === '1';
if (EMBED) {
  document.documentElement.classList.add('embed');
  document.body.classList.add('embed');
}
function notifyEmbedClose() {
  if (!EMBED) return;
  try { parent.postMessage({ type: 'lx-panel-close' }, '*'); } catch { /* 顶层页面忽略 */ }
}

/* ------------------------------- 场景配置 ------------------------------- */
/* R-21 H1：12 个主场景回到旧图（public/assets/scenes/*.jpg 与 public/assets/pano/*.jpg，
   0.3.1/0.4.0 线上基线）。H-03W 的 *-v3 场景图被用户否决，不得再作场景背景；
   文件保留在包内，去向见 docs/packaging/ASSET-PURPOSE-v3 与 docs/handoff/ASSET-VETO 文档。
   旧图直出，加载失败时用 oldImg（同样是旧图）兜底，再失败才回渐变占位。 */
const SCENE_DIR = './assets/scenes/';

function sceneArtMeta(sc) {
  const img = (sc && sc.img) || '';
  return { src: img, srcset: '', thumb: img, thumbSet: '', fallback: (sc && sc.oldImg) || '' };
}

const SCENES = {
  gate: {
    name: '山门',
    sub: '入宗门',
    img: './assets/scenes/gate-v2.jpg',
    // build:all 的 slim-dist 会把 dist 里 scenes/*.jpg 转 WebP 并删掉 jpg：兜底指同一张旧图的 WebP 派生
    oldImg: './assets/scenes/gate-v2.webp',
    // 热点坐标用百分比（相对图片），x 向右、y 向下
    // 山门只负责"进宗门"；测灵根在宗门广场
    spots: [
      { x: 82, y: 62, label: '山门 · 叩门入宗', act: 'enterSect' },
      { x: 79, y: 83, label: '石阶 · 回望来路', act: 'look', id: 'gate_stairs', text: '一条石阶没入雾里，看不见尽头。你数了数，走到这里，正好九十九级。' },
      { x: 70, y: 68, label: '门柱 · 苔痕', act: 'look', labRight: true, id: 'gate_pillar', text: '门柱上的苔是顺着雨水长的，长到一半停了。那一年之后，雨就少了。' },
      { x: 84, y: 47, label: '匾额 · 一个「墟」字', act: 'look', id: 'gate_plaque', text: '匾上的字被刮过，只剩一个「墟」。刮得很急，笔画边上还留着木刺。' },
    ],
  },
  map: {
    name: '宗门',
    sub: '舆图',
    img: './assets/scenes/sect-map-hi.jpg',
    oldImg: './assets/scenes/sect-map-hi.webp',
    // 你在宗门大门（起点），一个可点的小圈标出当前位置
    you: { x: 34.2, y: 74.2, label: '你在这里 · 宗门大门' },
    spots: [
      // 山门本身要一直挂在舆图上：它是出入口，不该只在"你站在这儿"的时候才有名字
      { x: 34.2, y: 74.2, label: '山门 · 出宗门', act: 'backgate', plaque: true },
      { x: 47.8, y: 62, label: '宗门广场 · 测灵根', act: 'plaza', plaque: true },
      { x: 69, y: 54.5, label: '藏经阁', act: 'library', plaque: true },
      { x: 28.5, y: 52, label: '炼丹房', act: 'alchemy', plaque: true },
      { x: 48.7, y: 41.8, label: '剑冢', act: 'sword', plaque: true },
      { x: 57.5, y: 22, label: '后山秘境', act: 'realm', plaque: true },
      { x: 78, y: 18, label: '渡劫台', act: 'tribulation', plaque: true },
      { x: 9, y: 84, label: '外围迷雾森林', act: 'forest', plaque: true },
      { x: 88, y: 77, label: '洞府 · 你的地方', act: 'cave', plaque: true },
      { x: 60, y: 66, label: '宗门百宝阁', act: 'shop', plaque: true },
      { x: 15, y: 26, label: '符山 · 朱砂崖', act: 'fu', plaque: true },
      { x: 84, y: 40, label: '阵眼 · 旧阵窟', act: 'zhen', plaque: true },
      { x: 92, y: 58, label: '御剑云游', act: 'yujian', plaque: true },
    ],
  },
  plaza: {
    name: '宗门广场', sub: '测灵根', img: './assets/scenes/plaza.jpg', oldImg: './assets/scenes/plaza.webp',
    spots: [
      { x: 50, y: 58, label: '测灵石 · 按手其上', act: 'gate' },
      { x: 21, y: 31, label: '石栏 · 刻字', act: 'look', id: 'plaza_rail', text: '栏上刻了一排名字，从下往上，越往上越浅。最上面那几个几乎摸不出来了。' },
      { x: 72, y: 30, label: '大比 · 名册', act: 'dsl' },
    ],
  },
  library: {
    name: '藏经阁', sub: '抄一卷经', img: './assets/pano/library.jpg',
    spots: [
      { x: 50, y: 58, label: '取一卷经', act: 'readlib' },
      { x: 78, y: 24, label: '窗 · 一线天光', act: 'look', id: 'library_window', text: '窗开在很高的地方，光只在正午落下来一小片。他们说，抄经要看这一片光走到哪儿。' },
    ],
  },
  forest: {
    name: '迷雾森林', sub: '采药', img: './assets/pano/forest.jpg',
    spots: [
      { x: 50, y: 60, label: '循声深入', act: 'listen' },
      { x: 19, y: 76, label: '界石 · 入者自慎', act: 'look', id: 'forest_stone', text: '界石上刻着「入者自慎」四个字。下面有人用炭添了一句：「不敢。」' },
    ],
  },
  alchemy: {
    name: '丹房', sub: '炼丹 · 制符', img: './assets/pano/alchemy.jpg',
    spots: [
      { x: 50, y: 60, label: '炉前 · 落药', act: 'alchemy' },
      { x: 20, y: 72, label: '药圃 · 断锄', act: 'look', id: 'alchemy_hoe', text: '一把断锄插在垄边，柄上缠着布。布已经烂了，缠了不止一道——有人在这儿种了很多年。' },
    ],
  },
  sword: {
    name: '剑冢', sub: '择一柄剑', img: './assets/pano/sword.jpg',
    spots: [
      { x: 50, y: 62, label: '拔剑', act: 'sword' },
      { x: 16, y: 44, label: '剑碑 · 磨平的名字', act: 'look', id: 'sword_stele', text: '碑上的名字被人一刀一刀磨过，只剩一片凹。磨得很慢、很整齐——不是恨，是不想让人知道。' },
      { x: 85, y: 67, label: '断剑 · 新断口', act: 'look', id: 'sword_broken', text: '断口很新，锈是旧的。断掉的那半截不在附近——有人带走了。' },
    ],
  },
  realm: {
    name: '秘境', sub: '寻三信物', img: './assets/pano/realm.jpg',
    spots: [
      { x: 50, y: 58, label: '推门而入', act: 'realm' },
      /* 后山三界门径是另一套 3D 试炼，别让人先绕进秘境面板才找得到入口。 */
      { x: 74, y: 30, label: '后山 · 三界门径', act: 'backhill' },
      { x: 24, y: 29, label: '门 · 半开着', act: 'look', id: 'realm_door', text: '门半开着，门内没有光，却看得见东西。你伸手试了试风——风是往里吹的。' },
      { x: 77, y: 76, label: '石阶 · 没有落灰', act: 'look', id: 'realm_step', text: '石阶很旧，却一点灰也没有。像每天都有人走，可你没看见人。' },
    ],
  },
  tribulation: {
    name: '渡劫台', sub: '结算功德', img: './assets/scenes/tribulation.jpg', oldImg: './assets/scenes/tribulation.webp',
    spots: [
      { x: 50, y: 55, label: '登台', act: 'tribulation' },
      { x: 25, y: 68, label: '断柱 · 焦黑', act: 'look', id: 'trib_pillar', text: '断柱的断口是焦的，摸上去还带着一点温。有人试过，没站住。' },
    ],
  },
  /* 下面三处的点位按各自实图里的物件摆：符山左朱砂崖、右下笔架朱砂罐；
     阵眼中天光、地面阵纹；百宝阁左货架、右柜台。别再让「石案」飘在云海上。 */
  fu: {
    name: '符山 · 朱砂崖', sub: '制符台 · 画符', img: './assets/pano/fu.jpg',
    spots: [
      { x: 72, y: 72, label: '石案 · 铺纸画符', act: 'drawfu' },
      { x: 30, y: 58, label: '崖壁 · 前人笔意', act: 'look', id: 'fu_cliff', text: '崖壁上有一整片朱砂红，红里压着几道笔锋。没有落款——刻的人显然不打算让谁认出来。' },
      { x: 16, y: 84, label: '纸堆 · 没裁完的', act: 'look', id: 'fu_paper', text: '一堆裁了一半的黄纸，刀口齐齐朝山下。像有人裁到一半，被叫走了，再没回来。' },
      { x: 88, y: 12, label: '转一圈 · 环视', act: 'lookAround' },
    ],
  },
  zhen: {
    name: '阵眼 · 旧阵窟', sub: '落一座阵', img: './assets/pano/zhen.jpg',
    spots: [
      { x: 50, y: 74, label: '窟心 · 踏位落眼', act: 'setzhen' },
      { x: 24, y: 66, label: '残阵 · 缺了一角', act: 'look', id: 'zhen_broken', text: '地上阵纹残了大半，独缺东北一角。缺得整齐，像是被人抠走的。' },
      { x: 80, y: 78, label: '石缝 · 磁石响', act: 'look', id: 'zhen_mag', text: '把磁石凑近石缝，它自己翻了个身。缝里那个方向，风都是斜的。' },
      { x: 88, y: 12, label: '转一圈 · 环视', act: 'lookAround' },
    ],
  },
  shop: {
    name: '百宝阁', sub: '灵石买卖', img: './assets/pano/shop.jpg',
    spots: [
      { x: 74, y: 66, label: '柜台 · 买卖', act: 'shop' },
      { x: 77, y: 36, label: '架顶 · 落灰的匣子', act: 'look', id: 'shop_box', text: '最上层一只匣子落了灰，灰里有一圈干净的指痕——有人最近碰过，又放回去了。' },
      { x: 86, y: 82, label: '柜脚 · 一道刀痕', act: 'look', id: 'shop_scratch', text: '柜脚上一道刀痕，痕里嵌着一点朱砂。开柜的人手很稳，只划了一下。' },
      { x: 88, y: 12, label: '转一圈 · 环视', act: 'lookAround' },
    ],
  },
};
/* ------------------------------- H-04R 立绘接入点 -------------------------------
 * H-04W 已把 H-04C 的 5 张头像（陈执事 / 守剑人 / 青梧 / 白棠 / 宗主）和 3 个图标
 * （丹药 / 符箓 / 剑意）落到 public/assets/npc/h04r/，命名 h04r-<key>.jpg / h04r-icon-<key>.png，
 * 派生档 -256 / -40 与原图 1024 同目录。本处是唯一开关：ready=false 时整层退回旧立绘。
 * 图没到 / 某张缺失 / 加载失败：h04r → 旧立绘 → 现有占位（立绘暂缺 / 首字 / 图标字形），
 * 不会出现空框或裂图。列表/缩略图只走 256/40 档，别把 1024 原图塞进列表。 */
const H04R_PORTRAITS = {
  dir: './assets/npc/h04r/',
  ext: '.webp',
  ready: false, // R-31 A-10：默认全部回旧立绘；文件与映射保留可回滚
  sizes: [40, 256, 1024],
  slots: {
    hero: { file: '', label: '主角 · 头像 / 半身', legacy: './assets/hero/hero_face.png', art: [] },
    chen: { file: 'h04r-chen', label: '陈执事 · 丹房守炉人', art: ['elder_danfeng.png'] },
    shen: { file: '', label: '沈三 · 同期外门', art: ['b_01.png'] },
    nvzi: { file: 'h04r-nvzi', label: '守剑人 · 剑冢', art: ['b_06.png', 'sword_keeper.png'] },
    zhao: { file: '', label: '赵阈 · 内门', art: ['a_01.png'] },
    qingwu: { file: 'h04r-qingwu', label: '青梧 · 溪边', art: ['c_01.png'] },
    baitang: { file: 'h04r-baitang', label: '白棠 · 剑修', art: ['c_03.png'] },
    zongzhu: { file: 'h04r-zongzhu', label: '宗主 · 掌门', art: ['zongzhu.png'] },
  },
};
const H04R_ICONS = {
  dir: './assets/npc/h04r/',
  ext: '.png',
  /* W7-K1：W7-B4 起图标统一走内联 SVG；H-04R 位图图标不再随包（excl. dist 剪枝），保留定义作旧档兜底。 */
  ready: false,
  sizes: [40, 256, 1024],
  items: {
    pill: { file: 'h04r-icon-pill', label: '丹药', glyph: '丹' },
    talisman: { file: 'h04r-icon-talisman', label: '符箓', glyph: '符' },
    sword: { file: 'h04r-icon-sword', label: '剑意', glyph: '剑' },
  },
};
const H04R_ART_MAP = {};
for (const [key, slot] of Object.entries(H04R_PORTRAITS.slots)) {
  for (const a of slot.art || []) H04R_ART_MAP[a] = key;
}
/* ------------------------------- W7-B3 立绘层 -------------------------------
 * 12 人立绘 + 阿蘅四表情落在 public/assets/npc/w7/，统一 768×1024 透明底 PNG8
 * （≤200KB/张）。单档复用，不另造 256/40 派生；列表/卡片/面板按 URL 缓存复用。
 * 命名：aheng / shen / qingwu / baitang / xiaoman / peiqi / zhouyan / zhaoyu /
 *       jiangyi / swordmaid / lib_clerk / zongzhu + aheng-{jing,xiao,shang,jue}.png。
 * 周砚与沈三在旧数据里共用 art=b_01.png，故按人物 id/姓名 hint 优先区分。 */
const W7B3_PORTRAITS = {
  dir: './assets/npc/w7/',
  ext: '.webp',
  ready: false, // R-31 A-10：默认全部回旧立绘；文件与映射保留可回滚
  files: {
    aheng: 'aheng', shen: 'shen', qingwu: 'qingwu', baitang: 'baitang',
    xiaoman: 'xiaoman', peiqi: 'peiqi', zhouyan: 'zhouyan', zhaoyu: 'zhaoyu',
    jiangyi: 'jiangyi', swordmaid: 'swordmaid', lib_clerk: 'lib_clerk', zongzhu: 'zongzhu',
    'aheng-jing': 'aheng-jing', 'aheng-xiao': 'aheng-xiao',
    'aheng-shang': 'aheng-shang', 'aheng-jue': 'aheng-jue',
  },
  artMap: {
    'b_01.png': 'shen',
    'c_01.png': 'qingwu',
    'c_03.png': 'baitang',
    'w_herb_girl.png': 'xiaoman',
    'b_05.png': 'peiqi',
    'a_01.png': 'zhaoyu',
    'c_04.png': 'jiangyi',
    'sword_girl.png': 'swordmaid',
    'lib_old_clerk.png': 'lib_clerk',
    'zongzhu.png': 'zongzhu',
    'dao_lv_wenrou.png': 'qingwu',
    'dao_lv_swordgirl.png': 'baitang',
    'aheng.png': 'aheng',
    'aheng-jing.png': 'aheng-jing',
    'aheng-xiao.png': 'aheng-xiao',
    'aheng-shang.png': 'aheng-shang',
    'aheng-jue.png': 'aheng-jue',
  },
  hintMap: { zhouyan: 'zhouyan', '周砚': 'zhouyan', '小满': 'xiaoman', '赵阈': 'zhaoyu' },
  heroExpr: { jing: 'aheng-jing', xiao: 'aheng-xiao', shang: 'aheng-shang', jue: 'aheng-jue' },
};
let heroExpr = 'jing';
function w7b3Key(art, hint = '') {
  if (!W7B3_PORTRAITS.ready) return '';
  const h = String(hint || '').trim();
  if (h && W7B3_PORTRAITS.hintMap[h]) return W7B3_PORTRAITS.hintMap[h];
  if (art && W7B3_PORTRAITS.files[art]) return art;
  return W7B3_PORTRAITS.artMap[art] || '';
}
function w7b3SlotUrl(key) {
  if (!key || !W7B3_PORTRAITS.ready || !W7B3_PORTRAITS.files[key]) return '';
  return `${W7B3_PORTRAITS.dir}${W7B3_PORTRAITS.files[key]}${W7B3_PORTRAITS.ext}`;
}
function w7b3HeroUrl(expr = heroExpr) {
  const key = W7B3_PORTRAITS.heroExpr[expr] || W7B3_PORTRAITS.heroExpr.jing;
  return w7b3SlotUrl(key);
}
function w7b3HeroExprBar() {
  if (!W7B3_PORTRAITS.ready) return '';
  const items = [['jing', '静'], ['xiao', '笑'], ['shang', '伤'], ['jue', '决']];
  return `<div style="display:flex;align-items:center;gap:6px;margin-top:7px;font-size:11px;letter-spacing:.1em;color:rgba(232,201,138,.65)">
    <span>立绘表情</span>${items.map(([k, label]) => `<button type="button" data-hero-expr="${k}" style="padding:2px 9px;border-radius:999px;border:1px solid rgba(232,201,138,.28);background:${k === heroExpr ? 'rgba(232,201,138,.18)' : 'transparent'};color:${k === heroExpr ? '#f5e7c6' : 'rgba(232,201,138,.72)'};font-size:11px;line-height:1.5;cursor:pointer">${label}</button>`).join('')}
  </div>`;
}
function h04rSlotUrl(key, size = 1024) {
  const slot = H04R_PORTRAITS.slots[key];
  if (!slot || !H04R_PORTRAITS.ready || !slot.file) return '';
  const suf = size === 40 || size === 256 ? `-${size}` : '';
  return `${H04R_PORTRAITS.dir}${slot.file}${suf}${H04R_PORTRAITS.ext}`;
}
function h04rSlotSrcset(key) {
  if (!h04rSlotUrl(key, 1024)) return '';
  return H04R_PORTRAITS.sizes.map((w) => `${h04rSlotUrl(key, w)} ${w}w`).join(', ');
}
function portraitUrl(art, size = 1024, hint = '') {
  if (!art) return '';
  const w7 = w7b3Key(art, hint);
  const w7url = w7 ? w7b3SlotUrl(w7) : '';
  if (w7url) return w7url;
  if (H04R_PORTRAITS.ready) {
    const key = H04R_ART_MAP[art];
    const url = key ? h04rSlotUrl(key, size) : '';
    if (url) return url;
  }
  // R-31 A-10：恢复旧立绘库兜底——85 张旧图全在 public/assets/npc/，不删不撤。
  const a = String(art).trim();
  if (!a) return '';
  if (/^w7\/[A-Za-z0-9._-]+\.png$/i.test(a)) return './assets/npc/' + a.replace(/\.png$/i, '.webp');
  return /^(\.\/|\/|https?:)/.test(a) ? a : './assets/npc/' + a;
}
function portraitSrcset(art, hint = '') {
  if (!art || w7b3Key(art, hint) || !H04R_PORTRAITS.ready) return '';
  const key = H04R_ART_MAP[art];
  return key ? h04rSlotSrcset(key) : '';
}
function portraitIsH04r(art, hint = '') {
  if (!art) return false;
  const w7 = w7b3Key(art, hint);
  if (w7 && w7b3SlotUrl(w7)) return true;
  if (!H04R_PORTRAITS.ready) return false;
  const key = H04R_ART_MAP[art];
  return !!(key && h04rSlotUrl(key, 1024));
}
function portraitFbAttr(art, hint = '') {
  if (!art) return '';
  const w7 = w7b3Key(art, hint);
  if (w7) {
    const key = H04R_PORTRAITS.ready ? H04R_ART_MAP[art] : '';
    const fb = key && h04rSlotUrl(key, 1024) ? h04rSlotUrl(key, 1024) : '';
    return fb ? ` data-fb="${fb}"` : '';
  }
  return '';
}
/* tier：panel=面板原图 1024；list=列表 256；thumb=40px 缩略图；card=事件卡立绘位（256 起步） */
function portraitAttrs(art, tier = 'list', sizes = '', hint = '') {
  const width = tier === 'panel' ? 1024 : tier === 'thumb' ? 40 : 256;
  const set = portraitSrcset(art, hint);
  const sz = sizes || (tier === 'panel' ? '116px' : tier === 'thumb' ? '40px' : '128px');
  return ` src="${portraitUrl(art, width, hint)}"${set ? ` srcset="${set}" sizes="${sz}"` : ''}${portraitFbAttr(art, hint)} loading="lazy" decoding="async"`;
}
function h04rIconUrl(name, size = 1024) {
  const it = H04R_ICONS.items[name];
  if (!it || !H04R_ICONS.ready) return '';
  const suf = size === 40 || size === 256 ? `-${size}` : '';
  return `${H04R_ICONS.dir}${it.file}${suf}${H04R_ICONS.ext}`;
}
function h04rIconSrcset(name) {
  if (!h04rIconUrl(name, 1024)) return '';
  return H04R_ICONS.sizes.map((w) => `${h04rIconUrl(name, w)} ${w}w`).join(', ');
}
/* W7-B4：旧 H-04R 位图图标（丹/符/剑）统一换成线性+填色 SVG；保留 lx-ico 类兼容布局。 */
function iconHtml(name, size = 24, cls = '') {
  const it = H04R_ICONS.items[name];
  if (!it) return '';
  return w7SkillIcon(name, size, `lx-ico${cls ? ` ${cls}` : ''}`);
}
function heroFaceUrl(expr = heroExpr) {
  return w7b3HeroUrl(expr) || h04rSlotUrl('hero', 256) || './assets/hero/hero_face.png';
}
function heroFaceHasH04r(expr = heroExpr) {
  return !!w7b3HeroUrl(expr) || !!h04rSlotUrl('hero', 256);
}
/* 立绘失败：先回旧图；没有旧图就交给现有占位（keepPlaceholder 只摘图，其余替换成首字占位）。 */
if (typeof window !== 'undefined') {
  window.__lxPortraitFail = function (img) {
    const fb = img.dataset && img.dataset.fb;
    if (fb && img.getAttribute('src') !== fb) {
      img.dataset.fb = '';
      img.removeAttribute('srcset');
      img.src = fb;
      return;
    }
    if (img.dataset && img.dataset.keepPlaceholder) { img.remove(); return; }
    const name = (img.dataset && img.dataset.name) || img.alt || '？';
    const div = document.createElement('div');
    div.className = `${img.className || ''} noart`.trim();
    div.textContent = String(name).trim().slice(0, 1) || '？';
    img.replaceWith(div);
  };
}
const attrEsc = (x) => String(x == null ? '' : x).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ------------------------------- H-04Y 结局 CG 接入点 -------------------------------
 * H-04X 四族结局 CG 落在 public/assets/endings/ending-<key>-v1.webp（1920×1080）
 * 与 ending-<key>-v1-portrait.jpg（1080×1920）。本处是唯一开关：ready=false 时整层
 * 退回渐变 + 文案占位，不出现空框或裂图。竖屏（≤640px）走 portrait，横屏走 1920×1080，
 * srcset + loading="lazy" decoding="async" 同 H-04W 口径。 */
const ENDING_CGS = {
  dir: './assets/endings/',
  ready: true,
  families: {
    ascend: { file: 'ending-ascend-v1', label: '飞升 · 破境成功', line: '雷散了。你站在台上，没有倒。' },
    passing: { file: 'ending-passing-v1', label: '寿尽 · 坐化', line: '灯还亮着，油只剩一夜。' },
    fall: { file: 'ending-fall-v1', label: '陨落 · 身死', line: '剑断在石阶上，风从断口吹过去。' },
    retire: { file: 'ending-retire-v1', label: '归隐 · 寻常一世', line: '山脚下有一扇窗，黄昏时亮着。' },
  },
};
const ENDING_CG_KEYS = ['ascend', 'passing', 'fall', 'retire'];
/* 结局 key（life.js endingOf / heirEnding / 非结局大限）→ 四族。
   现有 12 结局多于四族，先按「这一世的答案」归到最近一族；未覆盖的子族列在报告里。 */
const ENDING_FAMILY = {
  // 飞升 / 破境成功：渡过雷劫、名字上山，或门后走出去
  out: 'ascend', stele: 'ascend', back: 'ascend', nameless: 'ascend', bound: 'ascend', demon: 'ascend',
  // 寿尽坐化：没登台/未竟而终、留下后学，或守井/守灯到老
  heir: 'passing', well: 'passing', lamp: 'passing',
  // 陨落 / 身死：雷没站住；山道身死在 showDeath 里按 fall 分流
  thunder: 'fall',
  // 归隐 / 寻常一世：把道行还回去，或让别人上去，自己留在山下/桌边
  return: 'retire', push: 'retire',
};
function endingFamilyOfKey(key) {
  return ENDING_FAMILY[key] || '';
}
function endingCgFile(family, portrait = false) {
  const f = ENDING_CGS.families[family];
  if (!f || !ENDING_CGS.ready) return '';
  return `${ENDING_CGS.dir}${f.file}${portrait ? '-portrait' : ''}.webp`;
}
function endingCgSrcset(family, portrait = false) {
  const url = endingCgFile(family, portrait);
  if (!url) return '';
  return `${url}?v=${ASSET_VER} ${portrait ? 1080 : 1920}w`;
}
/* 结局 / 大限页头图。picture 做横竖画幅切换（≤640 竖屏走 portrait），
   图片失败时摘掉 picture，露出底下的渐变 + 文案（不出现裂图或空框）。 */
function endingBanner(family, compact = false) {
  const f = ENDING_CGS.families[family];
  if (!f) return '';
  const land = endingCgFile(family, false);
  const portrait = endingCgFile(family, true);
  const fb = `<div class="end-cg-fb"><b>${f.label}</b><i>${f.line}</i></div>`;
  if (!land) return `<figure class="end-cg end-cg-fallback${compact ? ' compact' : ''}" data-family="${family}">${fb}</figure>`;
  const setL = endingCgSrcset(family, false);
  const setP = endingCgSrcset(family, true);
  return `<figure class="end-cg${compact ? ' compact' : ''}" data-family="${family}">
    ${fb}
    <picture>
      <source media="(max-width: 640px)" srcset="${setP}" sizes="100vw">
      <img src="${land}?v=${ASSET_VER}" srcset="${setL}" sizes="(max-width: 640px) 100vw, 620px" alt="${attrEsc(f.label)}" loading="lazy" decoding="async" onerror="var p=this.closest('picture');if(p)p.remove();">
    </picture>
  </figure>`;
}
function markEndingCg(l, family) {
  if (!l || !family) return;
  (l.cgSeen || (l.cgSeen = {}))[`ending_${family}`] = 1;
}

/* W6-05：十二结局各配一张既有场景图做「尾景」，与四族 CG 叠用，不新增素材。
   R-21 H1：尾景同主流程回旧图（不再用被否的 *-v3 场景图）；缺图自摘，不留空框。 */
const ENDING_SCENE_ART = {
  tribulation: { img: './assets/scenes/tribulation.jpg', label: '渡劫台' },
  realm: { img: './assets/pano/realm.jpg', label: '后山井口' },
  plaza: { img: './assets/scenes/plaza.jpg', label: '宗门广场' },
  gate: { img: './assets/scenes/gate-v2.jpg', label: '山门' },
  alchemy: { img: './assets/pano/alchemy.jpg', label: '丹房' },
  library: { img: './assets/pano/library.jpg', label: '藏经阁' },
  forest: { img: './assets/pano/forest.jpg', label: '后山' },
  'keyart-c': { img: './assets/scenes/tribulation.jpg', label: '孤峰雷云' },
  'keyart-a': { img: './assets/scenes/sect-map-hi.jpg', label: '山外云海' },
  'keyart-b': { img: './assets/pano/library.jpg', label: '灯下旧册' },
};
function endingSceneStrip(sceneId) {
  const art = sceneId && ENDING_SCENE_ART[sceneId];
  if (!art) return '';
  const meta = sceneArtMeta(art);
  const srcset = meta.thumbSet ? ` srcset="${meta.thumbSet}" sizes="(max-width: 640px) 92vw, 560px"` : '';
  return `<figure class="end-scene" data-ending-scene="${attrEsc(sceneId)}">
    <img src="${meta.thumb}?v=${ASSET_VER}"${srcset} alt="" loading="lazy" decoding="async" onerror="var f=this.closest('figure');if(f)f.remove();">
    <figcaption>尾景 · ${attrEsc(art.label || '')}</figcaption>
  </figure>`;
}
/* 结局页的判词 / 尾景 / 后日谈；compact 时省掉尾景（渡劫雷落定局页已有横幅）。
   skipHead 供终章页复用：判词与底图已放进终章卡，旧页只留后日谈。 */
function endingTaleHtml(e, compact = false, skipHead = false) {
  if (!e || !e.key) return '';
  const parts = [];
  if (!skipHead && e.verdict) parts.push(`<div class="end-verdict"><span>判词</span>${attrEsc(e.verdict)}</div>`);
  if (!compact && !skipHead) {
    const strip = endingSceneStrip(e.scene);
    if (strip) parts.push(strip);
  }
  if (e.epilogue) parts.push(`<div class="end-after"><b>后日谈</b><p>${attrEsc(e.epilogue)}</p></div>`);
  return parts.length ? `<div class="end-tale">${parts.join('')}</div>` : '';
}

/* W7-E2 终章页：十二结局各有一页可截图的留世内容。
   题字 / 判词 / 底图 / 这一世留下了什么 / 回响摘要 / 分享卡入口；只读 life.endingChapter()。 */
function endingChapterHtml(st, e) {
  const ch = life.endingChapter(st, e);
  if (!ch) return '';
  const strip = endingSceneStrip(ch.scene);
  return `<section class="end-chapter" data-ending-chapter="${attrEsc(ch.key)}" data-ending-scene="${attrEsc(ch.scene || '')}">
    <header class="ec-head">
      <div class="ec-head-main">
        <div class="ec-kicker">${attrEsc(ch.kicker)}</div>
        <h3 class="ec-inscription">${attrEsc(ch.inscription)}</h3>
      </div>
      <div class="ec-seal" aria-label="结局 ${attrEsc(ch.title)}">${attrEsc(ch.seal)}</div>
    </header>
    ${strip}
    <div class="ec-verdict"><span>判词</span>${attrEsc(ch.verdict)}</div>
    <div class="ec-block ec-legacy"><b>${attrEsc(ch.legacyTitle)}</b><ul>${ch.legacy
      .map((x) => `<li>${attrEsc(x)}</li>`)
      .join('')}</ul></div>
    <div class="ec-block ec-echo"><b>${attrEsc(ch.echoTitle)}</b><ul>${ch.echo
      .map((x) => `<li>${attrEsc(x)}</li>`)
      .join('')}</ul></div>
    <div class="ec-foot">
      <button class="btn ghost" id="share-card-chapter" type="button">生成分享卡</button>
      <span class="ec-foot-note">这一页可以截图带走</span>
    </div>
  </section>`;
}

/* ------------------------------- 存档 / 设置 / 槽位 ------------------------------- */
import {
  SAVE_KEY, SETTINGS_KEY, SESSION_KEY, SAVE_VERSION, SLOT_MAX, BACKUP_MAX, migrateSave,
  backupCurrentSave, listBackups, removeBackup, recoverSaveIfNeeded, readCorrupt, clearCorrupt,
  parseSaveJSON, exportSaveText, tryWriteSave, collectSidecars, mergeSidecars,
} from './save-keys.js';
import {
  SLOT_COUNT, readVisibleSlots, writeVisibleSlots,
} from './saves.js';
import { audioLevels, subscribeAudioSettings, readAudioPrefs, saveAudioPrefs } from './audio-bus.js';
/* K-28：设置与无障碍统一到 src/settings.js，标题页 / 全景页 / 主体三处共用一份。 */
import {
  QUALITY_NAMES, TEXT_SCALES, textScaleName, textScaleK, readSettings, writeSettings,
  applyAccessibility, applyTextScale, applyReduceMotion, applyContrast, applyQuality, motionReduced,
  KEY_ACTIONS, keyName, readKeymap, keyActionOf, digitIndexOf, readDigitKeys,
  DEFAULT_DIGITS, findKeyConflict, DIGIT_COUNT,
} from './settings.js';
/* K-27：玩家只见前 3 档；存储层仍保留第 4–9 项，兼容全景页旧槽位。 */
function readSlots() { return readVisibleSlots(); }
function writeSlots(a) {
  const ok = writeVisibleSlots(a);
  if (!ok) console.warn('槽位写不进去，可能是空间不足。');
  return ok;
}

/* 存档链接：整份存档压进 URL，换设备打开即恢复；零后端、零账号 */
function toB64(s) {
  const bytes = new TextEncoder().encode(s);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 1) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function fromB64(b) {
  const bin = atob(b.replace(/-/g, '+').replace(/_/g, '/'));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}
function restoreFromLink() {
  const q = new URLSearchParams(location.search);
  const raw = q.get('save');
  if (!raw) return;
  try {
    const parsed = parseSaveJSON(fromB64(raw));
    const data = parsed && !parsed.error ? parsed.data : null;
    if (data && data.life && typeof data.life === 'object') {
      life.ensure(data);
      localStorage.setItem(SAVE_KEY, JSON.stringify(migrateSave(data) || data));
      mergeSidecars(parsed.sidecars, data);
    }
  } catch (err) { console.warn('存档链接读不出来，这一世照旧。', err); }
  q.delete('save');
  try { history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q.toString() : '')); } catch { /* ignore */ }
}

/* 存档坏了不能让整个游戏白屏：读不出来就当新的一世 */
function loadSave() {
  try {
    const raw = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
    return migrateSave(raw) || {};
  } catch (err) {
    console.warn('存档读不出来，这一世从头开始。', err);
    return {};
  }
}
restoreFromLink();
/* K-05：开场先验主档。坏 JSON / 缺结构时，依次试自动备份、槽位；
   救回来会写回主档，救不回来把原文留底并移走主键，让这一世能正常重开。 */
const SAVE_RECOVERY = recoverSaveIfNeeded();
if (SAVE_RECOVERY.status === 'recovered') {
  const where = SAVE_RECOVERY.from === 'slot' ? `槽位 ${Number(SAVE_RECOVERY.slot) + 1}` : '自动备份';
  setTimeout(() => toast(`命簿读不出来，已从${where}恢复。`), 900);
} else if (SAVE_RECOVERY.status === 'corrupt') {
  setTimeout(() => toast('命簿损坏，原文已留底；这一世从头开始。'), 900);
}
const NEW_LIFE = !localStorage.getItem(SAVE_KEY);
/* 首局直达：标题页「启航」带 ?first=1 进来。
   只有真正的新档才走漏斗；带旧档误入时按正常续玩，不清任何东西。 */
const FIRST_RUN_QS = new URLSearchParams(location.search).get('first') === '1';
let FIRST_RUN = FIRST_RUN_QS && NEW_LIFE;
const state = Object.assign(
  { merit: 0, done: {}, spirit: null, sword: null, tribulation: null, life: life.newLife() },
  loadSave()
);
life.ensure(state);
// G-05：命格天赋写进灵根（老档/先选命格后测灵根都幂等；无命格就是空操作）
try { life.fates.sync(state); } catch { /* 命格模块异常不挡进山 */ }
// 首局漏斗刷新兜底：scenes 一加载就会落一次存档，刷新后 NEW_LIFE 变 false。
// 只要还是「16 岁、没出身、没记事、性别未定」，?first=1 仍算首局，不把人丢回旧开场。
if (FIRST_RUN_QS && !FIRST_RUN) {
  const l0 = state.life || {};
  const untouched = (Number(l0.year) || 16) === 16 && !l0.origin && !l0.firstRunBegun &&
    !(Array.isArray(l0.chronicle) && l0.chronicle.length);
  if (untouched) FIRST_RUN = true;
}
/* K-28：字号 / 高对比度 / 减少动效 / 画质一次性落盘，
   早于第一帧渲染，避免先按默认档闪一下。 */
applyAccessibility(readSettings());
// 难度只在一世开头定死；中途在命簿改的是「下一世」的难度，不能临渡劫前换
if (NEW_LIFE) {
  state.life.difficulty = readSettings().difficulty;
  // 新的一世：上一世的残念要真的落在这一世身上（寿元/悟/道行底子 + 剑狱记认）。
  // state.life 是先 newLife() 造好的，ensure 不会替我们再调 applyLineage。
  try { life.applyLineage(state.life); } catch (err) { console.warn('前世残念没接上。', err); }
}
// 老存档里 selected 的剑，同步进袋子（袋子的剑占一格）
if (state.sword && !state.life.bag.sword) state.life.bag.sword = state.sword;
let lastAutoBackup = 0;
const save = () => {
  // 自动备份最多每 60 秒一次；只留 3 份，配额紧时先丢备份保主档。
  const now = Date.now();
  if (now - lastAutoBackup >= 60000) {
    lastAutoBackup = now;
    try { backupCurrentSave('auto'); } catch { /* 备份失败不挡存档 */ }
  }
  state.saveVersion = SAVE_VERSION;
  let r = tryWriteSave(state);
  if (!r.ok) {
    // 配额满了：账本是唯一无限增长的东西，丢掉前面几行再试一次
    const c = state.life && state.life.chronicle;
    if (Array.isArray(c) && c.length > 60) {
      state.life.chronicle = c.slice(-60);
      r = tryWriteSave(state);
    }
  }
  if (!r.ok) console.warn('存档写不进去。', r.error);
};

/* ------------------------------- 新手引导（K-13） -------------------------------
   首 10 分钟只做一件事：让玩家知道「现在该做什么」，不弹窗、不拦路。
   步骤不存布尔，每次从存档现状算（灵根 / 愿 / 师承 / 账本 / 命里人 / 路）；
   localStorage 只记「跳过 / 完成 / 上次走到哪 / 是否自动展开过」。
   可跳过：面板里「跳过引导」；可重看：「更多 → 入门」→「重新开始引导」。 */
const GUIDE_KEY = 'lingxu.guide.v2';
const OPEN_KEY = 'lingxu.opened';
const GUIDE_SEEN_KEY = 'lingxu.guide.seen';

function readGuide() {
  let g = null;
  try { g = JSON.parse(localStorage.getItem(GUIDE_KEY) || 'null'); } catch { /* 隐私模式忽略 */ }
  if (!g || typeof g !== 'object') {
    // 老档：K-04 之前的「入门」已经看过一次，不再被重新教一遍；要回看可点「重新开始引导」。
    let oldSeen = false;
    try { oldSeen = localStorage.getItem(GUIDE_SEEN_KEY) === '1'; } catch { /* 忽略 */ }
    g = { v: 2, skipped: !!oldSeen, done: false, seen: !!oldSeen, step: '', at: 0 };
    writeGuide(g);
  }
  return {
    v: 2,
    skipped: !!g.skipped,
    done: !!g.done,
    seen: !!g.seen,
    step: typeof g.step === 'string' ? g.step : '',
    at: Number(g.at) || 0,
  };
}
function writeGuide(g) {
  try {
    localStorage.setItem(GUIDE_KEY, JSON.stringify({
      v: 2, skipped: !!g.skipped, done: !!g.done, seen: !!g.seen,
      step: g.step || '', at: Number(g.at) || Date.now(),
    }));
  } catch { /* 隐私模式忽略 */ }
}

/* G-12：丹道/制符的新法正门是炼丹房（G-03），旧师承只作「旧法」保留；
   底栏与入门不再把新玩家支去藏经阁拜师，学手艺统一由 life.nextStep → 炼丹房。 */

function guideWayDue() {
  // F-05 / A-16 P0-1：跳过引导只收起提示，不取消「年岁推进后补择路卡」的规则保底。
  // 口径统一在 life.wayPickDue()：十八岁后、还没择路。
  return life.wayPickDue(state);
}

/* 择路兜底唯一入口（W6-06F）：
   - 不再只挂在沙漏 loop 上；年度行动 / 折年 / 挂机 / 面板 / 引导跳过都走这里；
   - 正在开卡、面板、斗法、开场、命格层时不抢（不打断正在进行的卡）；
   - 同一时间只弹一张（wayCardOpen），玩家已择路立即放行。 */
let wayCardOpen = false;
let wayGateTimer = 0;

function guideWayCard(after, onCancel) {
  if (wayCardOpen) return;
  wayCardOpen = true;
  showEventCard(life.WAY_PICK, () => {
    wayCardOpen = false;
    save();
    syncHud();
    if (life.isDead(state)) { showDeath(); return; }
    if (typeof after === 'function') after();
  }, () => {
    wayCardOpen = false;
    if (typeof onCancel === 'function') onCancel();
  });
}

function settleWayDue(after) {
  if (wayCardOpen || life.isDead(state) || !guideWayDue()) {
    if (typeof after === 'function') after();
    return;
  }
  guideWayCard(after);
}

function wayUiBusy() {
  if (panelRoot.classList.contains('open')) return true;
  if (cardDuelOpen() || battleActive() || fogBusy) return true;
  if (document.body.classList.contains('first-run') || document.body.classList.contains('opening')) return true;
  const fateEl = document.getElementById('fate-pick');
  if (fateEl && !fateEl.hidden) return true;
  const actEl = document.getElementById('act-card');
  if (actEl && !actEl.hidden) return true;
  if (document.querySelector('.moment')) return true;
  return false;
}

function scheduleWayDue() {
  if (wayGateTimer || wayCardOpen) return;
  wayGateTimer = setTimeout(() => {
    wayGateTimer = 0;
    if (wayCardOpen || life.isDead(state) || !guideWayDue()) return;
    if (wayUiBusy()) return;
    settleWayDue();
  }, 0);
}

function guideSteps() {
  const l = life.ensure(state);
  const paths = Object.keys((l.craft || {}).paths || {});
  const didCraft = !!(state.done && state.done.alchemy) || !!(l.alchemy && l.alchemy.crafts > 0);
  return [
    { k: 'who', name: '定下身份', hint: '点这里填性别与名字，后面称呼都按它来', done: !!(l.gender && l.gender !== '未定'),
      act: () => openPanel('bio', 'self') },
    { k: 'spirit', name: '测灵根', hint: '去广场点测灵石：五行灵根决定后面学什么、走哪条路', done: !!state.spirit,
      act: () => openPanel('gate') },
    { k: 'goal', name: '立下这一世的愿', hint: '长到 18 岁会弹出四愿，选一项（结丹 / 报仇 / 护山 / 寻人）', done: !!(l.run && l.run.key), act: null },
    { k: 'craft', name: '学一门手艺', hint: '去炼丹房选丹道 / 制符：选方、投料、看火候，一炉一炉练',
      done: paths.length > 0 || didCraft,
      act: () => openPanel('alchemy') },
    { k: 'ledger', name: '记下第一笔因果', hint: '别人开口求你时答应或拒绝都会入账；点顶部「因果」能翻，到期记得了结', done: (l.ledger || []).length > 0,
      act: () => openPanel('ledger') },
    { k: 'fate', name: '遇见命里人', hint: '22 岁后会弹出命里人卡，选一个把这一世牵连起来', done: !!l.fate, act: null },
    { k: 'way', name: '养成自己的道', hint: '不再让你四选一：多去炼丹房、剑冢、藏经阁做事，倾向会自己长出来。', done: true,
      act: () => {
        if (life.ensure(state).year < 18) { toast('再长两岁，教习会问你。'); return; }
        if (life.ensure(state).way) return;
        closePanel();
        setTimeout(() => guideWayCard(() => { save(); syncHud(); }), 80);
      } },
  ];
}

/** HUD 上只留一句「现在该做什么」；做完或跳过后收起，仍可从「更多 → 入门」重看。 */
function syncGuide() {
  const btn = document.getElementById('btn-guide-step');
  const g = readGuide();
  const steps = guideSteps();
  const doneN = steps.filter((s) => s.done).length;
  const cur = steps.find((s) => !s.done) || null;
  if (btn) {
    const show = !!cur && !g.skipped;
    btn.hidden = !show;
    if (show) {
      btn.textContent = `入门 ${doneN}/${steps.length} · ${cur.name}`;
      btn.title = `入门 ${doneN}/${steps.length} · ${cur.name}`;
    }
  }
  // 窄屏 HUD 放不下，入门移到舆图底栏，和「静修一年」并排。
  const dockBtn = document.getElementById('dock-guide');
  if (dockBtn) {
    const show = !!cur && !g.skipped;
    dockBtn.hidden = !show;
    if (show) dockBtn.textContent = `入门 ${doneN}/${steps.length}`;
  }
  const doneNow = !cur;
  if (g.step !== (cur ? cur.k : 'done') || g.done !== doneNow) {
    writeGuide({ ...g, step: cur ? cur.k : 'done', done: doneNow, at: Date.now() });
  }
}

/** 首启只记一次「看过入门」；F-05 起不再自动摊开模态面板，
    下一步改由 HUD / 窄屏引导条常驻，避免和首小时引导层叠成两层弹窗。 */
function guideAutoOpen() {
  const g = readGuide();
  if (g.seen) return;
  writeGuide({ ...g, seen: true, at: Date.now() });
  try { localStorage.setItem(GUIDE_SEEN_KEY, '1'); } catch { /* 忽略 */ }
  if (typeof syncHud === 'function') syncHud();
}

/* ------------------------------- F-05 · 首小时引导 -------------------------------
   规则：同一时间只显示 1 个引导层（浮层 #hour-guide 或面板内一条 .hour-tip）；
   浮层不挡操作区（卡片 pointer-events:none，只有按钮可点，面板/卡开着就收起）；
   6 件事各一条一次性提示，关掉或自收后写 localStorage（lingxu.hour.v1），以后不再出现。 */
const HOUR_KEY = 'lingxu.hour.v1';
const HOUR_TIPS = {
  actions: {
    key: 'actions', title: '六行动',
    text: '底栏六种年度行动各花一年：静修、游历、访友、营生、探秘境、休养。点开先看这一年能换来什么，再定。',
  },
  ledger: {
    key: 'ledger', title: '因果账',
    text: '账上每条都写着哪年到期：点「了结」拿问心，点「缓几年」往后推，点「推掉」业 +1、问心 −2%。到期后还有 12 年宽限。',
  },
  gift: {
    key: 'gift', title: '人情 · 送礼',
    text: '人物页里「赠礼」一年能送 3 回；他喜欢的在送礼区下面写着「喜」，送对亲疏 +6，不收的 −5。「说说话」一年一次，+2。',
  },
  break: {
    key: 'break', title: '破境',
    text: '道行到 80 就能冲筑基：先闭关 15 年，再选一张牌。稳破 80%，失败损 1 年；有丹选「以药助」加 15–20%；「强行」加 10%，失败损 3 年、心魔 +1。',
  },
  alchemy: {
    key: 'alchemy', title: '丹道',
    text: '炼丹房「疗伤丹」要 1 株草药，一炉一年：武火成算 86%，文火再加 8% 但品质降一档，失败损料。凑够 2 株可炼「回气丹」。',
  },
  yujian: {
    key: YUJIAN_HINT.key, title: YUJIAN_HINT.title, text: YUJIAN_HINT.text,
  },
  /* W7-D6：只在宗门广场面板内用 hourTipHtml 出现，不进舆情浮层队列。 */
  backhill: {
    key: BACKHILL_GUIDE.key, title: BACKHILL_GUIDE.title, text: BACKHILL_GUIDE.text, cta: BACKHILL_GUIDE.cta,
  },
};

let hourCache = null;
function readHour() {
  if (hourCache) return hourCache;
  let o = null;
  try { o = JSON.parse(localStorage.getItem(HOUR_KEY) || 'null'); } catch { /* 隐私模式忽略 */ }
  hourCache = {
    v: 1,
    done: o && o.done && typeof o.done === 'object' ? { ...o.done } : {},
    introDone: !!(o && o.introDone),
    earlyClosed: !!(o && o.earlyClosed),
  };
  return hourCache;
}
function writeHour(patch) {
  const h = Object.assign({}, readHour(), patch);
  hourCache = { v: 1, done: h.done || {}, introDone: !!h.introDone, earlyClosed: !!h.earlyClosed };
  try {
    localStorage.setItem(HOUR_KEY, JSON.stringify({
      v: 1, done: hourCache.done, introDone: hourCache.introDone, earlyClosed: hourCache.earlyClosed,
    }));
  } catch { /* 隐私模式忽略 */ }
}
function hourDone(key) { return !!readHour().done[key]; }
function hourMarkDone(key) {
  const h = readHour();
  if (h.done[key]) return;
  writeHour({ done: { ...h.done, [key]: 1 } });
}
function resetHour() {
  hourCache = { v: 1, done: {}, introDone: false, earlyClosed: false };
  try { localStorage.removeItem(HOUR_KEY); } catch { /* 忽略 */ }
}
function hourIsFirstLife() {
  try { return !life.readRelic(); } catch { return true; }
}
function hourMetCount() {
  const l = life.ensure(state);
  return Object.keys(l.met || {}).length;
}

function hourTipHtml(key) {
  const tip = HOUR_TIPS[key];
  if (!tip || hourDone(key)) return '';
  const cta = tip.cta
    ? `<div class="hour-tip-acts"><button type="button" class="hour-tip-go" data-hour-tip-go="${key}">${tip.cta}</button></div>`
    : '';
  return `<div class="hour-tip" data-hour-tip="${key}">
    <div class="hour-tip-h"><b>新手指引 · ${tip.title}</b><button type="button" class="hour-tip-x" data-hour-tip-close="${key}" aria-label="关掉这条提示">×</button></div>
    <div class="hour-tip-t">${tip.text}</div>
    ${cta}
  </div>`;
}

/* 面板内一次性提示：出现即留在当前面板；点 × 或离开面板后记「已看过」。 */
function syncPanelHourTips() {
  if (!panelRoot || !panelRoot.classList.contains('open')) return;
  panelRoot.querySelectorAll('[data-hour-tip]').forEach((el) => {
    const btn = el.querySelector('[data-hour-tip-close]');
    if (btn && !btn.dataset.bound) {
      btn.dataset.bound = '1';
      btn.addEventListener('click', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        sfx('click');
        hourMarkDone(el.dataset.hourTip);
        el.remove();
      });
    }
    const go = el.querySelector('[data-hour-tip-go]');
    if (go && !go.dataset.bound) {
      go.dataset.bound = '1';
      go.addEventListener('click', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        sfx('click');
        const key = go.dataset.hourTipGo;
        hourMarkDone(key);
        if (key === BACKHILL_GUIDE.key) { closePanel(); openBackhill(true); }
        else if (key === YUJIAN_HINT.key) { closePanel(); openYujian('guide'); }
      });
    }
  });
}
function hourFlushPanelTips() {
  if (!panelRoot) return;
  panelRoot.querySelectorAll('[data-hour-tip]').forEach((el) => hourMarkDone(el.dataset.hourTip));
}

let hourFloatShownKey = '';
let hourFloatDes = null;
let hourTipTimer = 0;
let hourPauseUntil = 0;
let hourForceTip = '';

function hourModalOpen() {
  if (!panelRoot || panelRoot.classList.contains('open')) return true;
  if (document.body.classList.contains('first-run') || document.body.classList.contains('opening')) return true;
  // R-28：人物叫住卡与引导浮层都停在底栏正上方，会叠在同一处（#hour-guide z14 会压住叫住卡）；
  // 叫住卡开着时引导浮层先让位，收起后 syncHourGuide 再摆回来。
  const mcEl = document.getElementById('mind-call');
  if (mcEl && mcEl.classList.contains('show')) return true;
  for (const id of ['fate-pick', 'act-card', 'yujian-return']) {
    const el = document.getElementById(id);
    if (el && !el.hidden) return true;
  }
  if (typeof cardDuelOpen === 'function' && cardDuelOpen()) return true;
  if (typeof battleActive === 'function' && battleActive()) return true;
  return false;
}

/* R-31 A-12：开局安静窗口（首次进入 30 分钟内）：只留 3 条必要引导，不再连续弹路遇/时机/词条提示。 */
function introQuietActive() {
  try {
    if (document.body.classList.contains('first-run') || document.body.classList.contains('opening')) return true;
    const l = state && state.life;
    if (!l || !hourIsFirstLife()) return false;
    let t0 = Number(sessionStorage.getItem('lingxu.r31.introAt') || 0);
    if (!t0) { t0 = Date.now(); sessionStorage.setItem('lingxu.r31.introAt', String(t0)); }
    return Date.now() - t0 < 30 * 60 * 1000 && l.year <= life.START_YEAR + 1 && (l.evCount || 0) <= 4;
  } catch { return false; }
}
function hourDueFloatTip() {
  if (hourForceTip) return hourForceTip;
  if (introQuietActive()) return null; // 安静窗口内不主动弹提示卡
  if (cur !== 'map') return null;
  const l = life.ensure(state);
  const h = readHour();
  const has = (k) => !h.done[k];
  const cap = life.daoCap(state);
  const atCap = cap !== Infinity && life.daoOf(state) >= cap - 1;
  const ledgerN = typeof life.ledgerSummary === 'function' ? (life.ledgerSummary(state).n || 0) : 0;
  if (has('actions') && h.introDone && state.spirit) return 'actions';
  if (has('ledger') && (ledgerN > 0 || l.year >= life.START_YEAR + 2)) return 'ledger';
  if (has('break') && (atCap || l.year >= life.START_YEAR + 4)) return 'break';
  if (has('alchemy') && (l.year >= life.START_YEAR + 1 || (l.bag.herb || 0) >= 1)) return 'alchemy';
  if (has('gift') && (hourMetCount() >= 1 || l.year >= life.START_YEAR + 2)) return 'gift';
  if (has('yujian') && yujianHintDue({ year: l.year, done: h.done })) return 'yujian';
  return null;
}

function hourDesiredFloat() {
  const l = life.ensure(state);
  const h = readHour();
  if (l.year > life.START_YEAR && !h.introDone) { writeHour({ introDone: true }); h.introDone = true; }
  if (l.year > life.START_YEAR + 2 && !h.earlyClosed) { writeHour({ earlyClosed: true }); h.earlyClosed = true; }
  if (hourForceTip) return { mode: 'tip', key: hourForceTip };
  // 已摆出来的那条提示先让人看完，不因为别的触发条件到了就悄悄换掉。
  if (hourFloatDes && hourFloatDes.mode === 'tip' && !hourDone(hourFloatDes.key)) return hourFloatDes;
  // 首世第一年先说清「这是一世的账本」，再让前三年目标条接上，最后才轮到六条一次性提示。
  if (hourIsFirstLife() && l.year === life.START_YEAR && !h.introDone) return { mode: 'intro', key: 'intro' };
  if (hourIsFirstLife() && l.year <= life.START_YEAR + 2 && !h.earlyClosed) return { mode: 'early3', key: 'early3' };
  if (Date.now() >= hourPauseUntil) {
    const tip = hourDueFloatTip();
    if (tip) return { mode: 'tip', key: tip };
  }
  if (window.innerWidth <= 820 && !introQuietActive()) {
    const g = readGuide();
    if (!g.skipped) {
      const step = guideSteps().find((s) => !s.done);
      if (step) return { mode: 'next', key: 'next:' + step.k };
    }
  }
  return null;
}

function hourFloatHtml(des) {
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  if (des.mode === 'tip') {
    const tip = HOUR_TIPS[des.key];
    if (!tip) return '';
    return `<div class="hg-card">
      <div class="hg-head"><span class="hg-kicker">新手指引 · ${esc(tip.title)}</span><button class="hg-x" id="hg-x" type="button" aria-label="关掉这条提示">×</button></div>
      <div class="hg-text">${esc(tip.text)}</div>
      <div class="hg-acts"><button class="hg-ok" id="hg-ok" type="button">知道了</button></div>
    </div>`;
  }
  if (des.mode === 'intro') {
    let cta = '回舆图 · 开始第一年';
    if (!state.spirit) cta = '去广场 · 测灵根';
    else if (cur === 'map') {
      const rec = life.recommendedAction ? life.recommendedAction(state) : null;
      cta = rec ? (rec.id === 'travel' ? '第一步 · 游历一年' : `第一步 · ${rec.label}`) : '';
    }
    return `<div class="hg-card">
      <div class="hg-head"><span class="hg-kicker">第一世 · 第一年</span><button class="hg-x" id="hg-x" type="button" aria-label="关掉这条提示">×</button></div>
      <div class="hg-text">这是一世的账本：点卡上的选项做选择，写「−1 年」就扣一年寿元；寿元走完，这一世收场。先点下面按钮或去广场测灵根。</div>
      <div class="hg-acts">${cta ? `<button class="hg-cta" id="hg-cta" type="button">${esc(cta)}</button>` : ''}<button class="hg-ok" id="hg-ok" type="button">知道了</button></div>
    </div>`;
  }
  if (des.mode === 'early3') {
    return `<div class="hg-card">
      <div class="hg-head"><span class="hg-kicker">第一段 · 前三年</span><button class="hg-x" id="hg-x" type="button" aria-label="关掉这条提示">×</button></div>
      <div class="hg-text">第一幕「踏入筑基」：道行攒到 80，回洞府点「破境」。第一笔因果多从别人开口开始——借药、托事、守夜；点顶部「因果」能翻，到期后宽限 12 年；丹房陈执事端来的那碗药若喝下，也会记成一笔。</div>
      <div class="hg-acts"><button class="hg-cta" id="hg-cta" type="button">看因果</button><button class="hg-ok" id="hg-ok" type="button">知道了</button></div>
    </div>`;
  }
  if (des.mode === 'next') {
    const steps = guideSteps();
    const doneN = steps.filter((s) => s.done).length;
    const step = steps.find((s) => !s.done);
    if (!step) return '';
    return `<div class="hg-card">
      <div class="hg-next-row">
        <div><div class="hg-kicker">入门 ${doneN}/${steps.length} · 下一步</div><div class="hg-text">${esc(step.name)}${step.hint ? ` — ${esc(step.hint)}` : ''}</div></div>
        <button class="hg-next-go" id="hg-cta" type="button">${step.act ? '带我去' : '看入门'}</button>
      </div>
    </div>`;
  }
  return '';
}

function positionHourGuide() {
  const el = document.getElementById('hour-guide');
  if (!el || el.hidden) return;
  const vh = window.innerHeight;
  let bottom = 96;
  if (cur === 'map') {
    const dock = document.getElementById('map-dock');
    if (dock && !dock.hidden) {
      const dockTop = dock.getBoundingClientRect().top;
      let base = dockTop;
      const goal = document.getElementById('life-goal');
      if (goal && !goal.hidden) {
        const gr = goal.getBoundingClientRect();
        if (gr.top > vh * 0.45 && gr.top < dockTop) base = gr.top;
      }
      bottom = Math.max(10, Math.round(vh - base + 8));
    }
  } else {
    const nav = document.getElementById('nav');
    const nr = nav ? nav.getBoundingClientRect() : null;
    if (nr && nr.width && nr.height) bottom = Math.max(10, Math.round(vh - nr.top + 6));
  }
  el.style.bottom = `${bottom}px`;
}

function dismissHourTip(key) {
  if (key) hourMarkDone(key);
  if (hourForceTip === key) hourForceTip = '';
  clearTimeout(hourTipTimer);
  hourTipTimer = 0;
  hourFloatShownKey = '';
  hourPauseUntil = Date.now() + 800;
  syncHourGuide();
  setTimeout(() => { hourPauseUntil = 0; syncHourGuide(); }, 820);
}

function renderHourFloat(des) {
  const el = document.getElementById('hour-guide');
  if (!el) return;
  const html = hourFloatHtml(des);
  if (!html) { el.hidden = true; delete el.dataset.mode; return; }
  el.innerHTML = html;
  el.hidden = false;
  el.dataset.mode = des.mode || '';
  const close = () => {
    if (des.mode === 'tip') { dismissHourTip(des.key); return; }
    if (des.mode === 'intro') { writeHour({ introDone: true }); hourFloatShownKey = ''; syncHud(); return; }
    if (des.mode === 'early3') { writeHour({ earlyClosed: true }); hourFloatShownKey = ''; syncHud(); return; }
  };
  el.querySelector('#hg-x')?.addEventListener('click', close);
  el.querySelector('#hg-ok')?.addEventListener('click', close);
  el.querySelector('#hg-cta')?.addEventListener('click', () => {
    if (des.mode === 'tip') { close(); return; }
    if (des.mode === 'intro') {
      if (!state.spirit) {
        writeHour({ introDone: true });
        hourFloatShownKey = '';
        syncHud();
        fogTo('plaza', '宗门广场 · 测灵根', true);
        // R-31 A-09：不再传送后自动弹测灵根面板；由玩家走到广场点测灵石、亲手按上。
        setTimeout(() => toast('到了广场：走到测灵石前，亲手按下去。', 3200), 500);
        return;
      }
      if (cur !== 'map') { fogTo('map', '宗门 · 舆图'); return; }
      const rec = life.recommendedAction ? life.recommendedAction(state) : null;
      writeHour({ introDone: true });
      hourFloatShownKey = '';
      syncHud();
      if (rec && rec.id) openAnnualAction(rec.id);
      return;
    }
    if (des.mode === 'early3') {
      writeHour({ earlyClosed: true });
      hourFloatShownKey = '';
      syncHud();
      openPanel('ledger');
      return;
    }
    if (des.mode === 'next') {
      const step = guideSteps().find((s) => !s.done);
      if (!step) return;
      if (step.act) step.act();
      else openPanel('guide');
    }
  });
  positionHourGuide();
}

function syncHourGuide() {
  const el = document.getElementById('hour-guide');
  if (!el) return;
  if (hourModalOpen()) {
    el.hidden = true;
    delete el.dataset.mode;
    clearTimeout(hourTipTimer);
    hourTipTimer = 0;
    hourFloatShownKey = '';
    hourFloatDes = null;
    return;
  }
  const des = hourDesiredFloat();
  if (!des) {
    el.hidden = true;
    delete el.dataset.mode;
    clearTimeout(hourTipTimer);
    hourTipTimer = 0;
    hourFloatShownKey = '';
    hourFloatDes = null;
    return;
  }
  const sig = `${des.mode}:${des.key}:${cur}:${state && state.spirit ? 1 : 0}:${window.innerWidth <= 820 ? 'n' : 'w'}`;
  if (sig !== hourFloatShownKey || el.hidden) {
    hourFloatShownKey = sig;
    hourFloatDes = des;
    renderHourFloat(des);
  }
  el.hidden = false;
  positionHourGuide();
  if (des.mode === 'tip') {
    if (!hourTipTimer) {
      const k = des.key;
      hourTipTimer = setTimeout(() => dismissHourTip(k), 14000);
    }
  } else {
    clearTimeout(hourTipTimer);
    hourTipTimer = 0;
  }
}

/* 刷新续玩：state 只存数值，这一页看到哪儿另存一条。
   记「当前场景」和「正开着、还没结算的那张卡」，刷新后原样接回来；
   年份本来就在 state 里，不用再记。 */
function readSession() {
  try {
    const o = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
    return o && typeof o === 'object' ? o : null;
  } catch { return null; }
}
let sessionCache = readSession();
function writeSession(patch) {
  if (!patch) return;
  sessionCache = Object.assign({ at: Date.now() }, sessionCache || {}, patch);
  try { localStorage.setItem(SESSION_KEY, JSON.stringify(sessionCache)); } catch { /* 隐私模式忽略 */ }
}
function clearSession() {
  sessionCache = null;
  try { localStorage.removeItem(SESSION_KEY); } catch { /* 隐私模式忽略 */ }
}

/* 后山试炼的印记先落账，再让 powerOf 读。
   开头就 sync 一次并写盘：把这一世的 bornAt 落进存档，
   小游戏那边才知道自己盖的章是给哪一世的。 */
syncLifeTrial(state);
save();

/* ------------------------------- DOM ------------------------------- */
const stage = document.getElementById('stage');
const bg = document.getElementById('bg');
const bgImg = document.getElementById('bg-img');
let bgLoadTok = 0;
const spotsLayer = document.getElementById('spots');
const youLayer = document.getElementById('you-layer');
const meritEl = document.getElementById('merit');
const promptEl = document.getElementById('prompt');
const toastEl = document.getElementById('toast');
const panelRoot = document.getElementById('panel-root');
if (EMBED) panelRoot.addEventListener('click', (e) => { if (e.target === panelRoot) notifyEmbedClose(); });
/* R-32 用户定稿：所有非 VN 面板都是整页新界面，统一左上返回 */
const PAGE_BACK_HTML = '<button type="button" class="page-back" data-page-back aria-label="返回">‹ 返回</button>';
panelRoot.addEventListener('click', (e) => {
  const b = e.target && e.target.closest && e.target.closest('[data-page-back]');
  if (b) { e.preventDefault(); e.stopPropagation(); closePanel(); }
});
function syncPageBack() {
  if (!panelRoot.classList.contains('open')) return;
  const need = !!panelRoot.querySelector('.panel:not(.ev-vn):not(.lx-final)');
  const has = !!panelRoot.querySelector(':scope > .page-back');
  if (need && !has) panelRoot.insertAdjacentHTML('afterbegin', PAGE_BACK_HTML);
  if (!need && has) panelRoot.querySelector(':scope > .page-back')?.remove();
}
new MutationObserver(syncPageBack).observe(panelRoot, { childList: true, attributes: true, attributeFilter: ['class'] });

/* ---------------- K-11 读屏：面板就是对话框，焦点有来有回 ----------------
   面板的 HTML 由十几处各自 innerHTML 拼出来，逐个改容易漏；这里用一个
   MutationObserver 统一补 role / aria-modal / aria-label，并在打开时把焦点
   送进面板、关闭时还给刚才那个按钮。Tab 在面板内循环，跑不出去。 */
let panelOpener = null;
let a11yQueued = false;
function panelFocusables() {
  return [...panelRoot.querySelectorAll(
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
  )].filter((el) => el.getClientRects().length > 0);
}
function panelLabelText() {
  const h = panelRoot.querySelector('.panel-title, .ev-title, .lx-sheet-title, .fr-title');
  return h ? h.textContent.replace(/\s+/g, ' ').trim().slice(0, 48) : '';
}
function syncPanelA11y() {
  a11yQueued = false;
  updateLifeGoalBar();
  if (!panelRoot.classList.contains('open')) {
    const back = panelOpener;
    panelOpener = null;
    if (back && back.isConnected && typeof back.focus === 'function') {
      try { back.focus({ preventScroll: true }); } catch { /* 原按钮没了就算了 */ }
    }
    return;
  }
  if (!panelOpener) {
    const a = document.activeElement;
    if (a && a !== document.body && !panelRoot.contains(a)) panelOpener = a;
  }
  const label = panelLabelText();
  panelRoot.setAttribute('role', 'dialog');
  panelRoot.setAttribute('aria-modal', 'true');
  if (label) panelRoot.setAttribute('aria-label', label);
  if (!panelRoot.contains(document.activeElement)) {
    const first = panelFocusables()[0];
    if (first) {
      requestAnimationFrame(() => {
        if (!panelRoot.classList.contains('open') || panelRoot.contains(document.activeElement)) return;
        try { first.focus({ preventScroll: true }); } catch { /* ignore */ }
      });
    }
  }
}
new MutationObserver(() => {
  if (a11yQueued) return;
  a11yQueued = true;
  requestAnimationFrame(syncPanelA11y);
}).observe(panelRoot, { attributes: true, attributeFilter: ['class'], childList: true });
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Tab' || !panelRoot.classList.contains('open')) return;
  const list = panelFocusables();
  if (!list.length) return;
  const i = list.indexOf(document.activeElement);
  if (e.shiftKey) {
    if (i <= 0) { e.preventDefault(); list[list.length - 1].focus(); }
  } else if (i === -1 || i === list.length - 1) {
    e.preventDefault();
    list[0].focus();
  }
});

const fogEl = document.getElementById('fog');
/* W7-B5：加载页真实进度账本。只登记真实完成的事件：模块执行、字体加载、
 * 加载页主视觉解码、首张场景图解码、首帧渲染；没有任何假计时器。 */
const bootMode = detectMode();
const bootLoader = (() => {
  const root = document.getElementById('lx-boot');
  if (!root) return null;
  const lite = bootMode.lite || !!root.classList.contains('lite');
  const loader = createLoader({
    root, lite,
    bar: document.getElementById('lx-boot-bar'),
    pct: document.getElementById('lx-boot-pct'),
    phaseEl: document.getElementById('lx-boot-phase'),
    tipEl: document.getElementById('lx-boot-tip'),
  });
  loader.register('module', '载入仙途卷册', 1);
  loader.complete('module');
  if (!lite) {
    loader.register('keyart', '展开山门主视觉', 1);
    const img = document.getElementById('lx-boot-img');
    const doneKeyart = () => loader.complete('keyart');
    if (!img || img.complete) doneKeyart();
    else {
      img.addEventListener('load', doneKeyart, { once: true });
      img.addEventListener('error', doneKeyart, { once: true });
    }
    loader.register('font', '铺开衬线字', 1);
    try {
      if (document.fonts && document.fonts.load) {
        document.fonts.load('16px "Lingxu Serif"').then(() => loader.complete('font'), () => loader.complete('font'));
      } else loader.complete('font');
    } catch { loader.complete('font'); }
  }
  loader.register('scene-art', '铺开第一处场景', 3);
  loader.register('ui', '点亮舆图与界面', 1);
  return loader;
})();
if (bootLoader) decorateBoot(document.getElementById('lx-boot'));
let bootUiReady = false;
let bootArtReady = false;
function bootLoaderCheck() {
  if (!bootLoader || bootLoader.state.finished) return;
  if (bootUiReady) bootLoader.complete('ui');
  if (bootUiReady && bootArtReady) bootLoader.finish();
}
function bootArtDone() {
  if (bootArtReady) return;
  bootArtReady = true;
  if (bootLoader) bootLoader.complete('scene-art');
  bootLoaderCheck();
}
function bootUiDone() {
  if (bootUiReady) return;
  bootUiReady = true;
  bootLoaderCheck();
}
const ageEl = document.getElementById('r-age');
const leftEl = document.getElementById('r-left');
// 嵌在后山里时只留石室本身：HUD、年岁、底栏都收掉，视野交给秘境面板

document.getElementById('btn-bio')?.addEventListener('click', () => openPanel('bio', 'self'));
document.getElementById('btn-bag')?.addEventListener('click', () => openPanel('bio', 'bag'));
document.getElementById('btn-sect')?.addEventListener('click', () => openPanel('sect'));
document.getElementById('btn-shijing')?.addEventListener('click', () => {
  sfx('click');
  save();
  transitionTo('./shijing.html?from=scenes', 'backhill');
});
document.getElementById('btn-yujian')?.addEventListener('click', () => {
  sfx('click');
  openYujian('more');
});
document.getElementById('btn-codex')?.addEventListener('click', () => openPanel('codex'));
document.getElementById('btn-achievements')?.addEventListener('click', () => openPanel('achievements'));

/* 「更多」抽屉：次级入口收起来，画面上只留常用的五个。
   点外面、按 Esc、挑了一项，都收回去。 */
const hudMoreBtn = document.getElementById('btn-more');
const hudMore = document.getElementById('hud-more');
function setHudMore(open) {
  if (!hudMore) return;
  hudMore.hidden = !open;
  if (hudMoreBtn) hudMoreBtn.setAttribute('aria-expanded', String(open));
}
hudMoreBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  setHudMore(hudMore.hidden);
});
hudMore?.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => setHudMore(false)));
document.addEventListener('click', (e) => {
  if (hudMore && !hudMore.hidden && !e.target.closest('#hud-right')) setHudMore(false);
  const btn = e.target && e.target.closest ? e.target.closest('button') : null;
  if (btn && !btn.disabled) sfx('click');
});
document.addEventListener('keydown', (e) => { if (keyActionOf(e) === 'cancel') setHudMore(false); });

/* K-11：主要操作的键盘入口（可在 命簿 → 设置 里重绑）。
   M 回舆图、C 人物、B 背包、K 破境；面板开着 / 斗法 / 转场 / 首局问名时让位。 */
const KEY_PANEL = { bio: ['bio', 'self'], bag: ['bio', 'bag'], break: ['breakthrough', undefined] };
const KEY_BTN = { bio: 'btn-bio', bag: 'btn-bag', break: 'btn-break', map: 'back-map' };
document.addEventListener('keydown', (e) => {
  if (EMBED) return;
  const act = keyActionOf(e);
  if (!act || (act !== 'map' && !KEY_PANEL[act])) return;
  const t = e.target;
  if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
  if (panelRoot.classList.contains('open') || battleActive() || fogBusy) return;
  if (document.querySelector('.moment')) return;
  const fr = document.getElementById('first-run');
  if (fr && !fr.hidden) return;
  if (act === 'map') {
    if (cur === 'map') return;
    e.preventDefault();
    fogTo('map', '宗门 · 舆图');
    return;
  }
  const target = KEY_PANEL[act];
  if (!target) return;
  const btn = document.getElementById(KEY_BTN[act]);
  if (btn) panelOpener = btn; // 关了面板，焦点回到这颗按钮
  e.preventDefault();
  setHudMore(false);
  openPanel(target[0], target[1]);
});

/* 出门：一趟下来得有收获，也得有麻烦。
 * 卡上的事结完，回山路上还可能摊上事——那就是从前那一层「人心」：
 * 劫财的、寻仇的、看你顺眼要命的。 */
function doTravel() {
  const r = sect.drawExpedition(state);
  if (!r.ok) {
    toastText(r.why.join('；') + '。');
    return;
  }
  save();
  syncHud();
  const back = () => {
    save();
    syncHud();
    if (life.isDead(state)) showDeath();
  };
  showEventCard(
    r.card,
    () => {
      save();
      syncHud();
      if (life.isDead(state)) return showDeath();
      const road = sect.travelDanger(state);
      if (road) {
        showEventCard(road, back, back);
        return;
      }
      back();
    },
    back
  );
}

let cur = 'gate';
/* 点地点时的"推近"要并进底图循环，不能直接写 transform——那个循环每帧都在写 */
let pushTarget = 0;
let pushZ = 0;
let lastTf = '';
let lastYearPct = -1;
let originReset = false;

let lifeBar = null;
/* 余寿不该只是数字：顶上一条会变短的线，看到它缩，比读到「余 9」狠 */
function syncLifeBar(left, span) {
  if (!lifeBar) {
    lifeBar = document.createElement('div');
    lifeBar.id = 'life-bar';
    lifeBar.style.cssText =
      'position:fixed;left:0;top:0;height:2px;z-index:99;pointer-events:none;transition:width .6s ease,background .6s ease';
    document.body.appendChild(lifeBar);
  }
  lifeBar.style.width = `${Math.max(0, Math.min(100, (left / (span || 80)) * 100))}%`;
  lifeBar.style.background =
    left <= 20 ? 'linear-gradient(90deg,#7c352b,#e07a5f)' : 'linear-gradient(90deg,#6c5432,#e0c17a)';
}

let lastYearShown = null;
/* 人物栏开合：null = 玩家还没表过态（第一次进山，默认收起） */
let railPref = null;
try { railPref = localStorage.getItem('lingxu.rail.closed'); } catch { /* 隐私模式忽略 */ }
const railButton = document.getElementById('people-toggle');
/* 左上角小卡：像素头像 + 气血 + 年岁 */
let vcAvatarDrawn = '';
function renderVitals() {
  const l = life.ensure(state);
  const hp = vitals.hpOf(state);
  const max = vitals.hpMax(state);
  const ratio = vitals.hpRatio(state);
  const barEl = document.getElementById('vc-hpbar');
  if (!barEl) return;
  barEl.style.width = `${Math.round(ratio * 100)}%`;
  barEl.className = ratio < vitals.LOW ? 'low' : ratio < 0.7 ? 'warn' : '';
  const hpEl = document.getElementById('vc-hp');
  if (hpEl) {
    hpEl.innerHTML = `气血 <b>${hp}/${max}</b>${ratio < 0.7 ? ` · ${vitals.hpWord(state)}` : ''}`;
  }
  const yEl = document.getElementById('vc-year');
  if (yEl) yEl.textContent = `年 ${l.year} · 寿元剩 ${life.yearsLeft(state)}`;
  const rkEl = document.getElementById('vc-rank');
  if (rkEl) {
    const rkName = life.rankOf(state).name;
    rkEl.innerHTML = `${w7RealmIcon(rkName, 12)}<span>${rkName}</span>`;
  }
  const nmEl = document.getElementById('vc-name');
  if (nmEl) nmEl.textContent = l.name || '无名';
  const rootEl = document.getElementById('vc-root');
  if (rootEl) {
    const sp = state.spirit;
    rootEl.textContent = sp ? `${sp.rootName || sp.elementName + '灵根'} · ${sp.gradeName || ''}` : '尚未测灵根';
  }
  const slot = document.getElementById('vc-avatar');
  const sig = `${l.gender}|${state.spirit ? state.spirit.element + state.spirit.purity : 'none'}`;
  if (slot && vcAvatarDrawn !== sig) {
    slot.innerHTML = '';
    const face = document.createElement('img');
    face.src = heroFaceUrl();
    if (heroFaceHasH04r()) {
      face.dataset.fb = './assets/hero/hero_face.png';
      face.classList.add('h04r');
    }
    face.alt = '';
    face.loading = 'lazy';
    face.decoding = 'async';
    face.onerror = () => {
      face.onerror = null;
      if (face.dataset.fb && face.getAttribute('src') !== face.dataset.fb) { face.src = face.dataset.fb; return; }
      face.remove();
      slot.textContent = String(l.name || '无名').trim().slice(0, 1) || '？';
      slot.style.color = 'rgba(232,201,138,.55)';
      slot.style.fontFamily = 'var(--serif)';
      slot.style.fontSize = '22px';
    };
    slot.appendChild(face);
    vcAvatarDrawn = sig;
  }

  // 资源条：不用点开面板，也知道身上有什么、能做什么
  const resEl = document.getElementById('vc-res');
  if (resEl) {
    const pills = (l.bag.pill || 0) + Object.keys(l.items || {}).reduce((n, id) => n + (id.startsWith('p_') ? l.items[id] || 0 : 0), 0);
    const charms = (l.bag.charm || 0) + Object.keys(l.items || {}).reduce((n, id) => n + (id.startsWith('c_') ? l.items[id] || 0 : 0), 0);
    const mats = craft.matsOwned(state).reduce((n, m) => n + (m.n || 0), 0);
    const chips = [
      ['灵石', l.lingshi || 0],
      ['丹药', pills],
      ['护身符', charms],
      ['草药', l.bag.herb || 0],
      ['信物', l.bag.tally || 0],
      ['材料', mats],
    ].filter(([, v]) => v > 0);
    // R-39：资源条只说「身上有什么」，零值收进袋子明细，不再占一条长串
    resEl.innerHTML = chips.length
      ? chips.map(([k, v]) => `<span class="vcr">${w7ResourceIcon(k, 12)}<em>${k}</em><b>${v}</b></span>`).join('')
      : '<span class="vcr vc-empty">囊中空</span>';
  }
}
/* 扣寿元的提示：左上角人物小卡红一下，再飘一个「寿元 −N 年」，屏幕边缘泛红。
   折寿经常和别的结算挤在同一次 save 里，攒 320ms 合并成一条再飘。 */
let lifeFxTimer = 0;
let lifeFxTotal = 0;
function lifeFx(n) {
  lifeFxTotal += n;
  clearTimeout(lifeFxTimer);
  lifeFxTimer = setTimeout(() => {
    const total = lifeFxTotal;
    lifeFxTotal = 0;
    if (!total) return;
    const vc = document.getElementById('vitalcard');
    if (vc) {
      vc.classList.remove('hit');
      void vc.offsetWidth;
      vc.classList.add('hit');
      setTimeout(() => vc.classList.remove('hit'), 1000);
    }
    const num = document.createElement('div');
    num.className = 'lifefx-num';
    num.textContent = `寿元 −${total} 年`;
    const vig = document.createElement('div');
    vig.className = 'lifefx-vig';
    document.body.append(num, vig);
    setTimeout(() => { num.remove(); vig.remove(); }, 1750);
  }, 320);
}

/* 道行涨了，飘一下：数字是有分量的，不能只在角落里悄悄变。
 * 年结一次会连着加好几笔，260ms 里合并成一条，别糊一片。 */
let meritFxAcc = 0;
let meritFxTimer = 0;
function meritFloat(total) {
  const el = meritEl;
  if (!el || !total) return;
  const r = el.getBoundingClientRect();
  const d = document.createElement('div');
  d.className = 'meritfx-num';
  d.textContent = `道行 +${total}`;
  d.style.left = `${Math.max(12, r.right - 122)}px`;
  d.style.top = `${r.bottom + 8}px`;
  document.body.appendChild(d);
  setTimeout(() => d.remove(), 1500);
}
function meritFx(n) {
  if (!n) return;
  meritFxAcc += n;
  clearTimeout(meritFxTimer);
  meritFxTimer = setTimeout(() => {
    const total = meritFxAcc;
    meritFxAcc = 0;
    meritFloat(total);
  }, 260);
}

/* 加道行统一走这里：到顶就加不进去，顺手告诉玩家为什么 */
function giveMerit(n) {
  const got = life.gainMerit(state, n);
  if (got > 0) meritFx(got);
  if (got < n) toast('道行到了这一境的顶。再往上，得先去破境。');
  return got;
}

/* ---------------- G-11 · 五幕目标条与达成字卡 ---------------- */
function updateLifeGoalBar() {
  const bar = document.getElementById('life-goal');
  if (!bar) return;
  if (typeof life.actGoalInfo !== 'function') { bar.hidden = true; return; }
  const panelOpen = panelRoot.classList.contains('open');
  const evOpen = panelOpen && !!panelRoot.querySelector('.ev-panel');
  // R-21 H5 收敛：大限 / 一世终结算页不再显示「本世目标」条（否则会压在结算 li 上方）。
  const finalOpen = panelOpen && !!panelRoot.querySelector('.lx-final');
  // F-05：普通面板（人物/因果/炼丹/破境）打开时收起目标条，别压在面板和面板内提示上；
  // 事件卡（.ev-panel）仍按 G-11 口径常驻在页顶。
  const show = !EMBED && !finalOpen && (evOpen || (!panelOpen && cur === 'map'));
  bar.hidden = !show;
  bar.classList.toggle('goal-ev', evOpen);
  // 窄屏舆图：底栏高度随按钮/内容变，把目标条直接放到底栏上方，别压住它
  if (show && !evOpen && cur === 'map' && window.innerWidth <= 820) {
    const dock = document.getElementById('map-dock');
    if (dock && !dock.hidden) {
      const r = dock.getBoundingClientRect();
      bar.style.bottom = `${Math.max(120, Math.round(window.innerHeight - r.top + 8))}px`;
    }
  } else {
    bar.style.bottom = '';
  }
  if (!show) return;
  const info = life.actGoalInfo(state);
  const actEl = document.getElementById('lg-act');
  const progEl = document.getElementById('lg-prog');
  const titleEl = document.getElementById('lg-title');
  const leftEl = document.getElementById('lg-left');
  const rewardEl = document.getElementById('lg-reward');
  const fillEl = document.getElementById('lg-fill');
  if (info.allDone) {
    bar.classList.add('lg-done');
    if (actEl) actEl.textContent = '本世目标 · 五幕已走完';
    if (progEl) progEl.textContent = '5/5';
    if (titleEl) titleEl.textContent = '此后的路，随你走';
    if (leftEl) leftEl.textContent = '五幕目标都了了。';
    if (rewardEl) rewardEl.textContent = '这一世已无挂账的目标';
    if (fillEl) fillEl.style.width = '100%';
    return;
  }
  const it = info.current;
  bar.classList.remove('lg-done');
  if (actEl) actEl.textContent = `本世目标 · ${info.actLabel}`;
  if (progEl) progEl.textContent = `${it.cur}/${it.max}`;
  if (titleEl) titleEl.textContent = it.title;
  if (leftEl) leftEl.textContent = it.remaining;
  if (rewardEl) rewardEl.textContent = `达成：${it.reward}`;
  if (fillEl) fillEl.style.width = `${it.pct}%`;
}

let actCardCur = null;
let actCardOpen = false;
function maybeShowActCard() {
  const el = document.getElementById('act-card');
  if (!el || actCardOpen) return;
  if (typeof life.actCardFor !== 'function') return;
  if (panelRoot.classList.contains('open')) return;
  if (life.isDead(state)) return;
  const card = life.actCardFor(state);
  if (!card) return;
  actCardCur = card;
  actCardOpen = true;
  const kicker = document.getElementById('ac-kicker');
  const title = document.getElementById('ac-title');
  const body = document.getElementById('ac-body');
  const reward = document.getElementById('ac-reward');
  if (kicker) kicker.textContent = card.kicker;
  if (title) title.textContent = card.title;
  if (body) body.textContent = card.body;
  if (reward) reward.textContent = `达成：${card.reward}`;
  el.hidden = false;
  sfx('card_in');
  const btn = document.getElementById('ac-ok');
  if (btn) { try { btn.focus({ preventScroll: true }); } catch { /* ignore */ } }
}
function closeActCard() {
  if (!actCardOpen || !actCardCur) return;
  const el = document.getElementById('act-card');
  if (typeof life.markActCardShown === 'function') life.markActCardShown(state, actCardCur.id);
  save();
  actCardOpen = false;
  actCardCur = null;
  if (el) el.hidden = true;
  setTimeout(maybeShowActCard, 140);
}
document.getElementById('ac-ok')?.addEventListener('click', closeActCard);
addEventListener('resize', () => { updateLifeGoalBar(); syncHourGuide(); });
document.addEventListener('keydown', (e) => {
  if (!actCardOpen) return;
  if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    e.stopPropagation();
    closeActCard();
  }
}, true);

function syncHud() {
  const spent = life.takeSpent();
  if (spent) lifeFx(spent);
  const l = life.ensure(state);
  // G-11：顺序结算五幕目标；记账/发奖只走既有字段与既有入口，错过的下一拍补。
  if (typeof life.actGoalsTick === 'function') {
    const fresh = life.actGoalsTick(state);
    if (fresh.length) {
      save();
      const last = fresh[fresh.length - 1];
      toast(`本世目标达成 · ${last.actLabel}：${last.title}`, 2400);
    }
  }
  // 年份一跳，HUD 就闪一下：这一年不是白过的
  if (lastYearShown !== null && lastYearShown !== l.year && ageEl) {
    ageEl.classList.add('tick');
    setTimeout(() => ageEl.classList.remove('tick'), 760);
  }
  lastYearShown = l.year;
  const capNow = life.daoCap(state);
  const atCap = capNow !== Infinity && life.daoOf(state) >= capNow - 1;
  // 潮汐不再挤在这行里——它跟大比、上台、破境一起，去侧栏「近事」看
  const wayNow = life.wayOf(state);
  const demonNow = Math.max(0, l.heartDemon || 0);
  // R-39：灵石已在随身资源条单列；这里包一层，舆图上用 CSS 收掉，避免同一枚灵石说两遍
  meritEl.innerHTML = `道行 ${life.daoOf(state)} · ${life.rankOf(state).name}${wayNow ? ' · ' + wayNow.name : ''}${atCap ? ' · 可破境' : ''}${demonNow ? ` · 心魔 ${demonNow}` : ''}<span class="merit-lingshi"> · 灵石 ${l.lingshi || 0}</span>`;
  renderUpcoming();
  renderVitals();
  if (ageEl) {
    // 剑狱带回来的剑伤要一直挂在年岁旁边，而不是只躺在 life.injury 里。
    const inj = typeof life.injuryOf === 'function' ? life.injuryOf(state) : null;
    const drag = inj ? Math.max(1, Math.round((Number(inj.at) || 0) + (Number(inj.years) || 0) - l.year)) : 0;
    ageEl.textContent = inj ? `年 ${l.year} · 剑伤 · 还要拖 ${drag} 年` : `年 ${l.year}`;
  }
  if (leftEl) {
    const left = life.yearsLeft(state);
    leftEl.textContent = `寿元剩 ${left}`;
    leftEl.classList.toggle('warn', left <= 20);
    leftEl.classList.toggle('crit', left <= 10);
    syncLifeBar(left, l.span);
    // 第一次只剩十年，说一句。之后不再劝，只让那个数字红着。
    if (left <= 10 && left > 0 && !l.flags.warn10) {
      l.flags.warn10 = 1;
      save();
      toast('你只剩十年了。这句话没有人对你说过，是你自己数出来的。');
    }
  }
  // 宗门（长老位/收徒）结了丹才出现。新人一进门不该撞见「你不够格」
  const sectBtn = document.getElementById('btn-sect');
  if (sectBtn) sectBtn.style.display = sect.elderOpen(state) ? '' : 'none';
  // 因果：钱、人情、仇、约。到期的挂一个数，别让它在账上躺到宽限尽头
  const ledgerBtn = document.getElementById('btn-ledger');
  if (ledgerBtn && typeof life.ledgerSummary === 'function') {
    const lg = life.ledgerSummary(state);
    if (syncHud._lgN !== undefined && lg.n > syncHud._lgN) {
      const last = lg.list[lg.list.length - 1];
      const firstLedger = syncHud._lgN === 0 && lg.n === 1;
      if (last) toast(firstLedger ? `第一笔账记下了：${last.name}的事。` : `账上多了一条：${last.name}的事。`);
      if (firstLedger) {
        ledgerBtn.classList.remove('hud-pulse');
        void ledgerBtn.offsetWidth;
        ledgerBtn.classList.add('hud-pulse');
        setTimeout(() => ledgerBtn.classList.remove('hud-pulse'), 720);
      }
    }
    syncHud._lgN = lg.n;
    if (syncHud._lgDue !== undefined && lg.dueN > syncHud._lgDue) toast('有旧账到期了。去「因果」看看。');
    syncHud._lgDue = lg.dueN;
    ledgerBtn.innerHTML = lg.n
      ? `因果<span class="mind-n${lg.dueN ? ' hot' : ''}">${lg.n}</span>`
      : '因果';
    ledgerBtn.title = lg.n
      ? (lg.dueN ? `${lg.dueN} 条账到期了` : lg.next ? `最近一条：${lg.next.name} · ${life.ledgerLeft(state, lg.next)} 年后` : `账上挂着 ${lg.n} 条`)
      : '账上暂时是空的';
  }
  // 心事：侧栏上那三个字后面挂一个数，能交差的时候是金色的
  const mindBtn = document.getElementById('btn-mind');
  if (mindBtn) {
    const ms = l.mind || [];
    const readyN = ms.filter((m) => life.mindReady(state, m)).length;
    // 有事情到期没做成，说一句：不惩罚，但得让人知道。
    // 随人离场而「搁下」的不算失约，不弹这条提示，免得和白账本自相矛盾
    const lostIds = Object.keys(l.mindLost || {})
      .filter((k) => (life.mindLostInfo(state, k) || {}).why !== 'shelved');
    if (!syncHud._lostIds) syncHud._lostIds = new Set(lostIds);
    else {
      const fresh = lostIds.filter((k) => !syncHud._lostIds.has(k));
      for (const k of lostIds) syncHud._lostIds.add(k);
      if (fresh.length) {
        const t = (life.mindDef(fresh[fresh.length - 1]) || {}).title || '那件事';
        toast(`未了之事：${t} · 没能了结。`);
      }
    }
    // 「未了之事」提醒：挂着的事只剩两年以内，说一句还剩几年（每条只提醒一次）
    const dueSoon = ms.filter((m) => !life.mindReady(state, m) && life.mindLeft(state, m) <= 2);
    if (!syncHud._dueSeen) syncHud._dueSeen = new Set(dueSoon.map((m) => `${m.id}:${m.due}`));
    else {
      for (const m of dueSoon) {
        const k = `${m.id}:${m.due}`;
        if (syncHud._dueSeen.has(k)) continue;
        syncHud._dueSeen.add(k);
        const d = life.mindDef(m.id) || {};
        const n = life.mindLeft(state, m);
        toast(`未了之事：${d.title || '那件事'} · ${n <= 0 ? '今年到期' : `还剩 ${n} 年`}`);
        break;
      }
    }
    // 新落到心上的事，也要说一声，否则玩家永远不知道有这回事
    if (syncHud._mindN !== undefined && ms.length > syncHud._mindN) {
      const lastM = ms[ms.length - 1];
      toast(`心上多了一件事：${(life.mindDef(lastM.id) || {}).title || ''}`);
    }
    syncHud._mindN = ms.length;
    mindBtn.innerHTML = ms.length
      ? `心事<span class="mind-n${readyN ? ' hot' : ''}">${readyN || ms.length}</span>`
      : '心事';
    const dueN = ms.filter((m) => !life.mindReady(state, m) && life.mindLeft(state, m) <= 2).length;
    mindBtn.title = ms.length
      ? (readyN ? `${readyN} 件可以去交差` : dueN ? `${dueN} 件快到期了` : `心上挂着 ${ms.length} 件事`)
      : '暂时没有心事';
  }
  updateDock();
  syncGuide();
  renderPeopleRail();
  // G-10：先让百册把 G-02/03/04 的既有账本折成新玩法条目，再判成就；
  // 只返回本次新解锁/新收录的，重复调用不会重复提示。
  const codexNew = codex.observe(state);
  const achNew = achievements.observe(state);
  if (achNew.length || codexNew.length) {
    const bits = [];
    if (achNew.length) bits.push(achievements.announce(achNew));
    if (codexNew.length) {
      const names = codexNew.slice(0, 3).map((x) => x.name).join('、');
      bits.push(`百册新录 · ${names}${codexNew.length > 3 ? ` 等 ${codexNew.length} 项` : ''}`);
    }
    toast(bits.join(' ｜ '), 2600);
  }
  updateLifeGoalBar();
  maybeShowActCard();
  syncHourGuide();
  scheduleWayDue();
}

/* 舆图底栏：你现在是什么境界、还剩几年、渡劫前还差哪几件、下一步去哪 */
const DOCK_ITEMS = [
  { key: 'gate', name: '测灵根' },
  { key: 'alchemy', name: '炼一炉' },
  { key: 'sword', name: '择一剑' },
  { key: 'realm', name: '寻信物' },
];
/* 渡劫四事的唯一口径：与底栏 4 颗进度点同源；藏经阁/迷雾森林不计入门槛。 */
const TRIB_PLACES = DOCK_ITEMS.map((it) => it.key);
const TRIB_NEED = TRIB_PLACES.length;

function updateDock() {
  const rank = document.getElementById('dock-rank');
  if (!rank) return;
  life.ensure(state);
  const rankName = life.rankOf(state).name;
  rank.innerHTML = `${w7RealmIcon(rankName, 14)}<span>${rankName}</span>`;
  const left = document.getElementById('dock-left');
  if (left) left.textContent = `寿元 ${life.yearsLeft(state)}`;
  const dots = document.getElementById('dock-dots');
  if (dots) {
    const done = state.done || {};
    const n = DOCK_ITEMS.filter((it) => done[it.key]).length;
    dots.innerHTML = `<b>${n}/${DOCK_ITEMS.length}</b>` +
      DOCK_ITEMS.map((it) => `<i class="dock-dot${done[it.key] ? ' on' : ''}" title="${it.name}${done[it.key] ? '（已完成）' : '（未完成）'}"></i>`).join('');
    // 触屏上没有 hover，title 永远看不到：点这排点，直接开「入门」把四件事说清。
    dots.style.cursor = 'pointer';
    dots.onclick = (e) => { e.stopPropagation(); openPanel('guide'); };
  }
  // G-12：学手艺的下一步已由 life.nextStep 统一指向炼丹房（新法），不再在底栏另改落点。
  const nx = life.nextStep(state);
  const nl = document.getElementById('dock-next-label');
  const ns = document.getElementById('dock-next-sub');
  const box = document.getElementById('dock-next');
  // G-01：底栏六种年度行动；首年把「游历（测灵根 / 游历）」点亮成推荐。
  const acts = life.actionList ? life.actionList(state) : [];
  const rec = life.recommendedAction ? life.recommendedAction(state) : null;
  document.querySelectorAll('#dock-actions [data-action]').forEach((b) => {
    const a = acts.find((x) => x.id === b.dataset.action);
    const isRec = !!(rec && rec.id === b.dataset.action);
    b.classList.toggle('recommend', isRec);
    b.title = isRec
      ? `${a ? a.name : ''} · 推荐：${rec.hint}`
      : (a ? `${a.name} · ${a.sub}` : '');
  });
  // I-03：道行顶到这一境的边，年度行动里多出一枚「破境」，不用再翻 HUD。
  const brk = document.getElementById('dock-break');
  if (brk) {
    const cap = life.daoCap(state);
    const ready = cap !== Infinity && life.daoOf(state) >= cap - 1;
    brk.hidden = !ready;
    brk.onclick = ready ? () => openPanel('breakthrough') : null;
  }
  if (nl) nl.textContent = nx.label;
  if (ns) ns.textContent = nx.sub || '';
  if (box) box.classList.toggle('urgent', !!nx.urgent);
  // 「去」是一个单独的小按钮，不动那行只读文字：文字区仍不可点，误触不会传送；
  // 想直达就明确点这个小按钮。没有可去之处（如等门开）时它自己收起。
  const goBtn = document.getElementById('dock-next-go');
  if (goBtn) {
    const to = nx && (nx.scene || nx.person || nx.panel || nx.card) ? nx : null;
    goBtn.hidden = !to;
    goBtn.onclick = to
      ? (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (to.card === 'goal_pick' && life.GOAL_PICK) {
          showEventCard(life.GOAL_PICK, () => { save(); syncHud(); });
        } else if (to.scene) fogTo(to.scene, (SCENES[to.scene] && SCENES[to.scene].name) || '');
        else if (to.person) openPanel('person', to.person);
        else if (to.panel) openPanel(to.panel);
      }
      : null;
  }
}

/* 底栏那一行只作提示：写清下一步该做什么，不做跳转。
 * 原先这里绑了 click/keydown → gotoNextStep，看着像一行字，点一下却会传送，
 * 误触很难受。现在纯展示，去哪儿仍由舆图上的建筑入口决定。 */

/* 年结：这一格换来了什么，得逐条看见，不能塞进一行胶囊里 */
let yearResultTimer = 0;
function showYearResult(year, title, lines) {
  const el = document.getElementById('year-result');
  if (!el || !lines || !lines.length) return;
  el.innerHTML = `<div class="yr-head"><span>第 ${year} 年</span><b>${title}</b></div>
    <div class="yr-lines">${lines
      .map((s, i) => `<div class="yr-line${i === 0 ? ' first' : ''}">${s}</div>`)
      .join('')}</div>
    <div class="yr-foot">点一下收起</div>`;
  el.classList.add('show');
  el.onclick = () => el.classList.remove('show');
  clearTimeout(yearResultTimer);
  yearResultTimer = setTimeout(() => el.classList.remove('show'), 3600);
}

/* 今年做什么：沙漏翻过的那一格，递来三张等价的牌 */
function showYearChoice(done) {
  if (life.isDead(state)) return showDeath();
  const l = life.ensure(state);
  const opts = life.yearChoices(state);
  const left = life.yearsLeft(state);
  const flow = life.yearFlowOf(state);
  const titles = Object.fromEntries(opts.map((o) => [o.id, o.t]));
  const strips = opts.map((o, i) => `<button class="lx-opt${o.live ? ' gold' : ''}" data-y="${o.id}" aria-keyshortcuts="${i + 1}">
      <i class="ev-num" aria-hidden="true">${i + 1}</i>
      <span class="lx-opt-t"><b>${o.t}</b>${o.note ? ` <em class="vn-opt-note">${o.note}</em>` : ''}</span>
      <i class="ev-chip">${o.s}</i>
    </button>`).join('');
  panelRoot.dataset.pid = 'year';
  panelRoot.innerHTML = `<div class="panel ev-panel ev-enter lx-card r30-card ev-vn year-vn">
    ${vnShell({ title: '这一年做什么', scene: 'map' }, null, {
      dialogTop: `<div class="ev-kicker lx-kicker">第 ${l.year} 年 · 沙漏翻过了一格${flow > 1 ? ` · 此境一晃 ${flow} 年` : ''}</div>
        <div class="ev-age">${life.numCn(l.year)}岁${left <= 15 ? `<b>只剩 ${left} 年</b>` : ''}</div>
        <div class="ev-title lx-card-title">这一年做什么</div>`,
      dialogBody: `<div class="ev-body lx-card-body"><div class="vn-body-text"><p class="vn-page on">三张牌，选一张。${flow > 1 ? `修为至此，静坐与奇遇的一格便是 ${flow} 年；` : ''}主动去做事也折寿元，这里只是沙漏替你翻过去的那${flow > 1 ? '几' : '一'}年。</p></div></div>`,
      dialogFoot: '',
      opts: `<div class="ev-vn-optlist">${strips}</div>`,
    })}
  </div>`;
  panelRoot.classList.add('open');
  syncHourGuide();
  sfx('card_in');
  panelRoot.querySelectorAll('[data-y]').forEach((b) => {
    b.addEventListener('click', () => {
      const mark = outcomeMark();
      const flow = life.yearFlowOf(state);
      const r = life.pickYear(state, b.dataset.y, flow);
      if (r.heal) vitals.heal(state, 999);
      outcomeSfx(mark);
      save();
      syncHud();
      closePanel();
      if (life.isDead(state)) return showDeath();
      if (r && r.lines && r.lines.length) {
        showYearResult(life.ensure(state).year, titles[b.dataset.y] || '这一年', r.lines);
      }
      if (done) done();
      scheduleWayDue();
      dslNudge();
    });
  });
}

/* ------------------------------- G-01 / W7-D4 · 年度行动 -------------------------------
 * 底栏六种行动与每年三张行动卡共用同一套结算：
 *   openAnnualCards → 3 张卡（收益 / 风险 / 耗时）→ 确认「这一年会失去什么」→ resolveAction
 * 底栏六种行动仍可直接进入；所有卡牌展示只读 life，不改数值公式。 */
function annualCardEnv() {
  const root = document.documentElement;
  const reduceMotion = motionReduced()
    || root.dataset.motion === 'reduce'
    || !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const lowQuality = document.body.classList.contains('q-low')
    || root.dataset.quality === 'low';
  return {
    reduceMotion,
    lowQuality,
    degraded: annualCardDegraded({ reduceMotion, lowQuality }),
    timing: annualCardTiming({ reduceMotion, lowQuality }),
  };
}

function d4MiniRowsHtml(card) {
  if (!card) return '';
  return `<span class="d4-mini">
    <span class="d4-row gain"><i>收益</i><em>${attrEsc((card.gain || []).join(' · '))}</em></span>
    <span class="d4-row risk"><i>风险</i><em>${attrEsc((card.risk || []).join(' · '))}</em></span>
    <span class="d4-row time"><i>耗时</i><em>${attrEsc(card.timeLabel || '')}</em></span>
  </span>`;
}

function d4MiniText(card) {
  if (!card) return '';
  return `收益 ${attrEsc((card.gain || []).join(' · '))}；风险 ${attrEsc((card.risk || []).join(' · '))}；耗时 ${attrEsc(card.timeLabel || '')}`;
}

function d4CardHtml(card, i) {
  const rec = card.recommended
    ? `<i class="d4-rec-chip" title="${attrEsc(card.recommendHint || '按眼下境界与处境推荐')}">推荐</i>`
    : '';
  return `<button class="d4-card${card.recommended ? ' d4-rec' : ''}" data-d4-card="${i}" style="--d4-i:${i}">
    <span class="yc-no">${'一二三'[i] || i + 1}</span>
    <span class="d4-card-main">
      <span class="d4-card-head">
        <span class="d4-tag">${attrEsc(card.tag)}</span>
        <b>${attrEsc(card.name)} · ${attrEsc(card.optionLabel)}</b>
        ${rec}
      </span>
      <span class="d4-card-sub">${attrEsc(card.desc)}${card.optionsCount > 1 ? ` · ${card.optionsCount} 种做法` : ''}</span>
      ${d4MiniRowsHtml(card)}
    </span>
    <i class="ev-chip">点选</i>
  </button>`;
}

function annualTopHtml(o) {
  return `<header class="annual-top">
    <div class="annual-id">
      <span class="annual-seal" aria-hidden="true">${attrEsc(o.seal || '年')}</span>
      <div class="annual-id-t">
        <div class="annual-kicker">${o.kicker}</div>
        <h1 class="ev-title annual-title">${o.title}</h1>
      </div>
    </div>
    <div class="annual-top-r">
      ${o.meta ? `<span class="annual-age">${o.meta}</span>` : ''}
      ${o.right || ''}
    </div>
  </header>`;
}

function annualTimeText(card) {
  const t = String((card && card.timeLabel) || '').trim();
  return t ? t.replace(/^耗\s*/, '') : '';
}

function annualRowsHtml(card, cls = '') {
  const gains = ((card && card.gain) || []).join(' · ') || '看当时情形';
  const risks = ((card && card.risk) || []).join(' · ') || '看当时情形';
  return `<span class="annual-card-rows${cls ? ` ${cls}` : ''}">
    <span class="annual-row gain"><i>收益</i><em>${attrEsc(gains)}</em></span>
    <span class="annual-row risk"><i>风险</i><em>${attrEsc(risks)}</em></span>
    <span class="annual-row time"><i>耗时</i><em>${attrEsc(annualTimeText(card))}</em></span>
  </span>`;
}

function annualCardHtml(card, i) {
  const rec = card.recommended
    ? `<span class="annual-rec" title="${attrEsc(card.recommendHint || '按眼下境界与处境推荐')}">推荐</span>`
    : '';
  const extra = card.optionsCount > 1 ? ` · ${card.optionsCount} 种做法` : '';
  return `<button type="button" class="annual-card${card.recommended ? ' is-rec' : ''}" data-d4-card="${i}" aria-keyshortcuts="${i + 1}" style="--i:${i}">
    <span class="annual-card-no" aria-hidden="true">0${i + 1}</span>
    <span class="annual-card-top"><span class="annual-tag">${attrEsc(card.tag)}</span>${rec}</span>
    <span class="annual-card-name">${attrEsc(card.name)}<em>· ${attrEsc(card.optionLabel)}</em></span>
    <span class="annual-card-desc">${attrEsc(card.desc || '')}</span>
    ${annualRowsHtml(card)}
    <span class="annual-card-go"><span>选这张${extra}</span><i aria-hidden="true">→</i></span>
  </button>`;
}

function openAnnualCards(opts = {}) {
  if (life.isDead(state)) return showDeath();
  if (!opts.keepOpen && panelRoot.classList.contains('open')) return;
  if (cardKeysOff) { cardKeysOff(); cardKeysOff = null; }
  const hand = buildAnnualHand(state);
  if (!hand.cards.length) return toast('这一年没有可选的行动卡。');
  const env = annualCardEnv();
  const degradeCls = env.degraded ? ' d4-degraded' : '';
  const ageText = hand.left <= 15
    ? `<b class="annual-urgent">只剩 ${hand.left} 年</b>`
    : `余 ${hand.left} 年`;
  panelRoot.dataset.pid = 'action';
  panelRoot.innerHTML = `<div class="panel ev-panel ev-enter d4-panel act-panel annual-page annual-hand-page${degradeCls}" data-d4-mode="hand" data-d4-degrade="${env.degraded ? '1' : '0'}" data-d4-ready-ms="${env.timing.revealMs}">
    ${annualTopHtml({
      seal: '年',
      kicker: `第 ${hand.year} 年 · ${attrEsc(life.numCn(hand.year))}岁<span class="annual-kicker-extra"> · 年度行动</span>`,
      title: '今年怎么过',
      meta: ageText,
      right: '<button type="button" class="annual-close" data-close>返回舆图<kbd>Esc</kbd></button>',
    })}
    <main class="annual-main annual-hand">
      <div class="annual-lead">
        <p>按境界与处境，挑出三张行动牌。</p>
        <span>每张写明收益、风险与耗时；点选后先看这一年会失去什么。</span>
      </div>
      <div class="annual-cards">${hand.cards.map(annualCardHtml).join('')}</div>
    </main>
  </div>`;
  panelRoot.classList.add('open');
  syncHourGuide();
  sfx('card_in');
  const btns = [...panelRoot.querySelectorAll('[data-d4-card]')];
  btns.forEach((b) => b.addEventListener('click', () => {
    const card = hand.cards[Number(b.dataset.d4Card)];
    if (!card) return;
    openAnnualConfirmForAction(card.actionId, card.optionId, {
      fromHand: true,
      onBack: () => openAnnualCards({ keepOpen: true }),
    });
  }));
  const onPick = (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const tag = (e.target && e.target.tagName) || '';
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag)) return;
    const actKey = keyActionOf(e);
    if (actKey === 'cancel') { e.preventDefault(); closePanel(); return; }
    if (actKey === 'confirm' || actKey === 'interact') {
      e.preventDefault();
      const focused = document.activeElement && document.activeElement.closest ? document.activeElement.closest('[data-d4-card]') : null;
      (focused || btns[0]).click();
      return;
    }
    const n = digitIndexOf(e);
    if (n >= 0 && n < btns.length) { e.preventDefault(); btns[n].click(); return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      const i = btns.indexOf(document.activeElement);
      let next;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = i < 0 ? 0 : (i + 1) % btns.length;
      else next = i <= 0 ? btns.length - 1 : i - 1;
      btns[next].focus();
    }
  };
  cardKeysOff = () => document.removeEventListener('keydown', onPick);
  document.addEventListener('keydown', onPick);
}

/* 点选后的确认页：这一年会失去什么。所有数字来自 annual-cards 只读模型与 life 只读事实。 */
function openAnnualConfirmForAction(actionId, optionId, opts = {}) {
  if (life.isDead(state)) return showDeath();
  const conf = buildAnnualConfirm(state, actionId, optionId);
  if (!conf) {
    toast('这件事眼下做不成。');
    if (opts.onBack) opts.onBack();
    return;
  }
  if (cardKeysOff) { cardKeysOff(); cardKeysOff = null; }
  const env = annualCardEnv();
  const degradeCls = env.degraded ? ' d4-degraded' : '';
  const card = describeAnnualOption(state, actionId, optionId);
  const loseHtml = conf.loses.map((x) => `<li class="d4-lose-${attrEsc(x.kind)}"><b>${attrEsc(x.label)}</b><span>${attrEsc(x.text)}</span></li>`).join('');
  const altBtn = opts.fromHand && conf.optionsCount > 1
    ? '<button type="button" class="annual-btn ghost" data-d4-alt>换一种做法</button>'
    : '';
  const backLabel = `再想想 · ${opts.fromHand ? '返回三张卡' : '返回'}`;
  const confirmLabel = conf.entry ? '进这一处' : `就这一年，去做（寿元 -${conf.flow} 年）`;
  panelRoot.dataset.pid = 'action';
  panelRoot.innerHTML = `<div class="panel ev-panel ev-enter d4-panel d4-confirm-panel act-panel annual-page annual-conf-page${degradeCls}" data-d4-mode="confirm" data-d4-degrade="${env.degraded ? '1' : '0'}" data-d4-ready-ms="${env.timing.confirmMs}">
    ${annualTopHtml({
      seal: '决',
      kicker: `第 ${conf.yearFrom} 年 · 年度行动 · 确认`,
      title: attrEsc(conf.title),
      meta: conf.entry ? '不占本年寿元' : `第 ${conf.yearFrom} 年 → 第 ${conf.yearTo} 年`,
      right: `<span class="annual-chip">${attrEsc(conf.tag)}</span>`,
    })}
    <main class="annual-main annual-confirm">
      <section class="annual-dec">
        <div class="annual-dec-title">
          <span class="annual-tag">${attrEsc(conf.tag)}</span>
          <h2>${attrEsc(conf.name)}<em>· ${attrEsc(conf.optionLabel)}</em></h2>
        </div>
        ${card && card.desc ? `<p class="annual-dec-desc">${attrEsc(card.desc)}</p>` : ''}
        <div class="annual-sec-label">要付出去的</div>
        <ul class="annual-loss-list">${loseHtml}</ul>
      </section>
      <aside class="annual-trade">
        <div class="annual-trade-box gain"><span>换来的</span><em>${attrEsc(conf.gainSummary)}</em></div>
        <div class="annual-trade-box risk"><span>仍要担的</span><em>${attrEsc(conf.riskSummary)}</em></div>
      </aside>
    </main>
    <footer class="annual-foot">
      <div class="annual-foot-note">点下去，这一年就定了。</div>
      <div class="annual-btns">
        <button type="button" class="annual-btn ghost" data-d4-back>${backLabel}</button>
        ${altBtn}
        <button type="button" class="annual-btn gold" data-d4-confirm>${confirmLabel}</button>
      </div>
    </footer>
  </div>`;
  panelRoot.classList.add('open');
  syncHourGuide();
  if (!opts.fromHand) sfx('page');
  const backBtn = panelRoot.querySelector('[data-d4-back]');
  const altBtnEl = panelRoot.querySelector('[data-d4-alt]');
  const confirmBtn = panelRoot.querySelector('[data-d4-confirm]');
  const back = () => { if (opts.onBack) opts.onBack(); else closePanel(); };
  backBtn?.addEventListener('click', back);
  altBtnEl?.addEventListener('click', () => openAnnualAction(actionId, { keepOpen: true }));
  confirmBtn?.addEventListener('click', () => resolveAnnualOption(actionId, optionId));
  const btns = [backBtn, altBtnEl, confirmBtn].filter(Boolean);
  const onPick = (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const tag = (e.target && e.target.tagName) || '';
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag)) return;
    const actKey = keyActionOf(e);
    if (actKey === 'cancel') { e.preventDefault(); back(); return; }
    if (actKey === 'confirm' || actKey === 'interact') {
      e.preventDefault();
      const focused = document.activeElement && document.activeElement.closest ? document.activeElement.closest('.annual-btns button') : null;
      (focused || confirmBtn || btns[0])?.click();
      return;
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      const i = btns.indexOf(document.activeElement);
      let next;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = i < 0 ? 0 : (i + 1) % btns.length;
      else next = i <= 0 ? btns.length - 1 : i - 1;
      btns[next]?.focus();
    }
  };
  cardKeysOff = () => document.removeEventListener('keydown', onPick);
  document.addEventListener('keydown', onPick);
}

function annualOptionHtml(o, i, state, actionId) {
  const d = describeAnnualOption(state, actionId, o.id);
  return `<button type="button" class="annual-opt${o.entry ? ' is-entry' : ''}" data-aopt="${attrEsc(o.id)}" aria-keyshortcuts="${i + 1}">
    <span class="annual-opt-no" aria-hidden="true">0${i + 1}</span>
    <span class="annual-opt-main">
      <span class="annual-opt-name">${attrEsc(o.label)}</span>
      ${d ? `<span class="annual-opt-desc">${attrEsc(d.desc || '')}</span>${annualRowsHtml(d, 'compact')}` : `<span class="annual-opt-desc">${attrEsc(o.preview || '')}</span>`}
    </span>
    <span class="annual-opt-go">${o.entry ? '进入' : '选它'}<i aria-hidden="true">→</i></span>
  </button>`;
}

function openAnnualAction(actionId, opts = {}) {
  if (life.isDead(state)) return showDeath();
  if (!opts.keepOpen && panelRoot.classList.contains('open')) return;
  const act = life.actionList(state).find((a) => a.id === actionId);
  if (!act) return;
  const optsList = life.actionOptions(state, actionId);
  if (!optsList.length) return toast('这一刻做不成这件事。');
  if (cardKeysOff) { cardKeysOff(); cardKeysOff = null; }
  const l = life.ensure(state);
  const left = life.yearsLeft(state);
  const flow = life.yearFlowOf(state);
  const rec = life.recommendedAction(state);
  const hint = rec && rec.id === actionId ? `推荐：${rec.hint}` : (!state.spirit ? '首年可先去宗门广场测灵根，再回来做事。' : '');
  const ageText = left <= 15 ? `<b class="annual-urgent">只剩 ${left} 年</b>` : `余 ${left} 年`;
  panelRoot.dataset.pid = 'action';
  panelRoot.innerHTML = `<div class="panel ev-panel ev-enter d4-panel act-panel annual-page annual-pick-page" data-d4-mode="action">
    ${annualTopHtml({
      seal: '行',
      kicker: `第 ${l.year} 年 · ${attrEsc(life.numCn(l.year))}岁<span class="annual-kicker-extra"> · 年度行动 · ${attrEsc(act.sub)}</span>`,
      title: `<span class="annual-title-ico">${w7ActionIcon(actionId, 22)}</span><span>${attrEsc(act.name)}</span>`,
      meta: ageText,
      right: '<button type="button" class="annual-close" data-close>返回 · 收起<kbd>Esc</kbd></button>',
    })}
    <main class="annual-main annual-pick-main">
      <section class="annual-pick-intro">
        <p class="annual-pick-desc">${attrEsc(act.desc)}</p>
        <div class="annual-pick-facts">
          <div class="annual-pick-fact"><i>耗</i><span>${flow > 1 ? `${flow} 年` : '1 年'}</span></div>
          <div class="annual-pick-fact gain"><i>得</i><span>${attrEsc(act.reward)}</span></div>
          <div class="annual-pick-fact risk"><i>险</i><span>${attrEsc(act.risk)}</span></div>
        </div>
        ${hint ? `<p class="annual-pick-hint">${attrEsc(hint)}</p>` : ''}
      </section>
      <div class="annual-opts">${optsList.map((o, i) => annualOptionHtml(o, i, state, actionId)).join('')}</div>
    </main>
  </div>`;
  panelRoot.classList.add('open');
  syncHourGuide();
  sfx('card_in');
  const btns = [...panelRoot.querySelectorAll('[data-aopt]')];
  btns.forEach((b) => b.addEventListener('click', () => openAnnualConfirmForAction(actionId, b.dataset.aopt, {
    onBack: () => openAnnualAction(actionId, { keepOpen: true }),
  })));
  const onPick = (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const tag = (e.target && e.target.tagName) || '';
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag)) return;
    const actKey = keyActionOf(e);
    if (actKey === 'cancel') { e.preventDefault(); closePanel(); return; }
    if (actKey === 'confirm' || actKey === 'interact') {
      e.preventDefault();
      const focused = document.activeElement && document.activeElement.closest ? document.activeElement.closest('[data-aopt]') : null;
      (focused || btns[0]).click();
      return;
    }
    const n = digitIndexOf(e);
    if (n >= 0 && n < btns.length) { e.preventDefault(); btns[n].click(); return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const i = btns.indexOf(document.activeElement);
      const next = e.key === 'ArrowDown' ? (i < 0 ? 0 : (i + 1) % btns.length) : (i <= 0 ? btns.length - 1 : i - 1);
      btns[next].focus();
    }
  };
  cardKeysOff = () => document.removeEventListener('keydown', onPick);
  document.addEventListener('keydown', onPick);
}

/* G-06 · 年拍余事：主拍（年度行动 / 沙漏 / 静修那一年拿到的那张）之后，
   同一年再补一拍。life.drawSideEvent 自带「一年最多一次 / 只发没见过的新卡 /
   不另耗年」的门禁，这里只负责把它摆到玩家面前；没有可补的卡就照原路走。 */
function showSideBeat(scene, next) {
  if (life.isDead(state)) return next && next();
  let card = null;
  try { card = life.drawSideEvent(state, scene || 'map'); } catch (err) { console.warn('年拍余事没发出来。', err); }
  if (!card) return next && next();
  save();
  syncHud();
  showEventCard(card, () => {
    save();
    syncHud();
    if (life.isDead(state)) return showDeath();
    next && next();
  });
}

function resolveAnnualOption(actionId, optionId) {
  if (cardKeysOff) { cardKeysOff(); cardKeysOff = null; }
  const mark = outcomeMark();
  const res = life.resolveAction(state, actionId, optionId, { mode: 'v2' });
  if (!res.ok) {
    toast(res.error || '这件事眼下做不成。');
    return;
  }
  const ACT_SFX = {
    seclude: 'act_seclude', travel: 'act_travel', visit: 'act_visit',
    work: 'act_work', explore: 'act_explore', rest: 'act_rest',
  };
  if (res.entry) {
    sfx(ACT_SFX[actionId] || 'card_pick', true);
    closePanel();
    const e = res.entry;
    if (e.panel) openPanel(e.panel);
    else if (e.scene) fogTo(e.scene, e.label || '');
    return;
  }
  if (res.heal === true) vitals.heal(state, 999);
  else if (res.heal === 'half') vitals.heal(state, Math.round(vitals.hpMax(state) * 0.5));
  outcomeSfx(mark);
  save();
  syncHud();
  const year = life.ensure(state).year;
  const title = `${res.actionName || '年度行动'} · ${res.optionLabel || '这一年'}`;
  const checkLine = res.check
    ? `<span class="check-badge ${res.check.ok ? 'ok' : 'fail'}">检定 · ${res.check.ok ? '成' : '败'}</span> 成算 ${res.check.pct}%（${attrEsc(res.check.factorText)}）· 掷 ${Math.round((Number(res.check.roll) || 0) * 100)}`
    : '';
  const lines = [
    checkLine,
    `<b>做了什么</b>　${res.did}`,
    `<b>得到什么</b>　${res.got && res.got.length ? res.got.join(' · ') : '无'}`,
    `<b>付出什么</b>　${res.paid && res.paid.length ? res.paid.join(' · ') : '无'}`,
    ...((res.lines || []).filter(Boolean)),
  ].filter(Boolean);
  const showFeedback = () => {
    showYearResult(year, title, lines);
    dslNudge();
    scheduleWayDue();
  };
  const afterAction = () => {
    if (!res.duel) return showFeedback();
    openCardDuel({
      key: res.duel.opponentId,
      trigger: res.duel.trigger,
      title: res.duel.title,
      text: res.duel.text,
      meta: { embedded: false, trigger: res.duel.trigger },
    }).then((out) => {
      if (out && out.settle) {
        const st = out.settle;
        lines.push(`<b>斗法</b>　${st.line}${st.bits && st.bits.length ? `（${st.bits.join(' · ')}）` : ''}`);
      }
      save();
      syncHud();
      if (life.isDead(state)) return showDeath();
      showFeedback();
    });
  };
  closePanel();
  if (life.isDead(state)) return showDeath();
  const sideScene = typeof res.eventPool === 'string' ? res.eventPool : 'map';
  if (res.eventPool) {
    const card = life.drawEvent(state, sideScene);
    if (card) {
      save();
      syncHud();
      showEventCard(card, () => {
        save();
        syncHud();
        if (life.isDead(state)) return showDeath();
        showSideBeat(sideScene, afterAction);
      });
      return;
    }
  }
  showSideBeat(sideScene, afterAction);
}

/* ------------------------------- G-02 / W7-D1 · 试炼·斗法 -------------------------------
 * 斗法 2.0：3 回合 × 每回合 2 选 1（攻 / 守 / 术），明示敌方意图，出招拆招。
 * 和旧 #duel 浮层（宗门大比 / 旧心魔）并存；这一层只接 G-02 的触发：
 * 年度行动、剑冢试剑、后山寻物、渡劫试炼、仇账到期与路上高光事件。 */
let cardDuelCtx = null;
const DUEL_TURN_SECS = 15; // 每回合玩家出招限时；读秒归零自动护体
const cardDuelOpen = () => !!cardDuelCtx;
const duelEsc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function ensureCardDuelLayer() {
  let el = document.getElementById('card-duel');
  if (!el) {
    el = document.createElement('div');
    el.id = 'card-duel';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', '斗法');
    el.innerHTML = `<div class="cd-bg" id="cd-bg" aria-hidden="true"></div>
      <div id="duel3d-host" aria-hidden="true">
        <iframe title="斗法 3D 舞台" tabindex="-1"></iframe>
        <div class="cd3d-loading"><i></i><span>召 敌 入 景</span></div>
      </div>
      <div id="cd-ui"></div>`;
    document.body.appendChild(el);
  }
  return el;
}

function duelProfileNow() {
  const l = life.ensure(state);
  return life.duelProfile(state, {
    hp: vitals.hpOf(state),
    hpMax: vitals.hpMax(state),
    name: l.name || '无名',
    rankName: life.rankOf(state).name,
  });
}

function applyCardDuelHp(duel) {
  const before = vitals.hpOf(state);
  const target = Math.max(1, Math.min(vitals.hpMax(state), Math.round(duel.player.hp)));
  if (target < before) vitals.hurt(state, before - target, '斗法');
  else if (target > before) vitals.heal(state, target - before);
}

function duelBgFor(duel) {
  const title = String((duel && duel.title) || '');
  const text = String((duel && duel.text) || '');
  const trig = String((duel && duel.trigger) || '');
  const both = title + ' ' + text;
  // 先认地点：洞府门口就是洞府，别把人物扔在宗门广场上打。
  if (/洞府|洞门/.test(both)) return './assets/scenes/cave-v3.webp';
  if (/剑冢|碑/.test(both) || trig === 'sword') return './assets/scenes/zhen-v3.webp';
  if (/后山|迷雾|石室|药圃|林/.test(both) || trig === 'realm') return './assets/scenes/forest-v3.webp';
  if (/山道|拦路|路上/.test(both) || trig === 'road') return './assets/scenes/gate-v3.webp';
  if (/演武|大比|擂台|木剑|试剑/.test(both)) return './assets/scenes/plaza-v3.webp';
  if (trig === 'demon' || /闭关|心魔|影子里/.test(both)) return './assets/scenes/cave-v3.webp';
  if (trig === 'grudge' || /守夜|门外/.test(both)) return './assets/scenes/gate-v3.webp';
  return './assets/scenes/plaza-v3.webp';
}

const DUEL_FOE_ART = {
  sect_mate: ['w_mute_swordsman.png', 0],
  sword_spirit: ['beast_02.png', 1],
  sword_elder: ['w_old_priest.png', 0],
  grudge_avenger: ['w_mask_man.png', 0],
  robber: ['w_rogue_cultivator.png', 0],
  bounty_hunter: ['w_demon_boy.png', 0],
  wandering_swordsman: ['w_demon_boy.png', 0],
  blood_cultivator: ['w_demon_woman.png', 0],
  beast_ape: ['beast_01.png', 1],
  mountain_wolf: ['beast_04.cut.png', 1],
  realm_guardian: ['beast_02.png', 1],
  tower_keeper: ['w_monk.png', 0],
  inner_demon: ['w_mask_man.png', 0],
  tribulation_guardian: ['beast_05.cut.png', 1],
  mirror_self: ['w_mute_swordsman.png', 0],
  bone_puppet: ['beast_10.cut.png', 1],
};
const DUEL_FOE_KIND_ART = {
  beast: ['beast_01.png', 1], sword: ['w_old_priest.png', 0], tower: ['w_monk.png', 0],
  sect: ['w_mute_swordsman.png', 0], mirror: ['w_mute_swordsman.png', 0],
  road: ['w_demon_boy.png', 0], bounty: ['w_demon_boy.png', 0], grudge: ['w_mask_man.png', 0],
  evil: ['w_demon_woman.png', 0], realm: ['beast_02.png', 1], undead: ['beast_10.cut.png', 1],
  tribulation: ['beast_05.cut.png', 1], demon: ['w_mask_man.png', 0],
};

/* 斗法里的敌方不再用黑影：妖兽用迷雾森林那套真实模型，人形对手用人物立绘。 */
function duelFoeArt(duel) {
  const f = (duel && duel.foe) || {};
  const name = String(f.name || '');
  let picked = DUEL_FOE_ART[f.id];
  if (!picked) {
    if (/狼|虎/.test(name)) picked = ['beast_04.cut.png', 1];
    else if (/猿|獠/.test(name)) picked = ['beast_01.png', 1];
    else if (/蛟|龙/.test(name)) picked = ['beast_05.cut.png', 1];
    else if (/鸦|鸟/.test(name)) picked = ['beast_09.png', 1];
    else if (/龟/.test(name)) picked = ['beast_08.png', 1];
    else if (/狐/.test(name)) picked = ['beast_07.cut.png', 1];
    else if (/蟾/.test(name)) picked = ['beast_06.cut.png', 1];
    else if (/鹿|骨/.test(name)) picked = ['beast_10.cut.png', 1];
    else if (/独眼|魈/.test(name)) picked = ['beast_03.png', 1];
    else if (/影|灵/.test(name)) picked = ['beast_02.png', 1];
    else picked = DUEL_FOE_KIND_ART[f.kind] || ['w_mute_swordsman.png', 0];
  }
  const isBeast = !!picked[1];
  return { src: `./assets/${isBeast ? 'beasts' : 'npc'}/${picked[0]}`, isBeast };
}

function cdMotionReduced() {
  try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; }
}

/* 斗法 3D 舞台：复用后山试剑的 3D 主角 / 妖兽模型与剑术动作。
 * 独立 iframe 挂在 #card-duel 里常驻复用，避免每回合重建模型。 */
const DUEL3D = { loading: null, key: '', token: 0, fail: false };

function duel3dFoeKind(duel) {
  const f = (duel && duel.foe) || {};
  const id = String(f.id || '');
  const name = String(f.name || '') + String(f.sub || '');
  if (['beast_ape', 'mountain_wolf', 'realm_guardian', 'tribulation_guardian'].includes(id)) return 'boss';
  if (['bone_puppet', 'sword_spirit'].includes(id)) return 'spider';
  if (['sword_elder', 'tower_keeper', 'inner_demon'].includes(id)) return 'shade';
  if (/狼|虎|猿|獠|蛟|龙|守灵|雷将/.test(name)) return 'boss';
  if (/骨|傀|蛛|蟾|龟/.test(name)) return 'spider';
  if (/剑灵|心魔|影|魈/.test(name)) return 'shade';
  return 'human';
}

function duel3dApplyIntent(api, duel) {
  if (!api || !api.setIntent) return;
  try {
    const intent = life.duelIntentView(duel);
    api.setIntent({ type: (intent && intent.type) || 'strike', name: intent && intent.name });
  } catch (e) { /* 意图提示失败不影响斗法 */ }
}
function duel3dMaybeIntro(api) {
  if (!api || !api.intro || !cardDuelCtx || cardDuelCtx.intro3d) return;
  cardDuelCtx.intro3d = true;
  try { api.intro(); } catch (e) { /* 开场入景失败不拦斗法 */ }
}

function ensureDuel3d(duel) {
  const layer = ensureCardDuelLayer();
  const host = layer.querySelector('#duel3d-host');
  const frame = host && host.querySelector('iframe');
  if (!host || !frame) return Promise.resolve(false);
  const kind = duel3dFoeKind(duel);
  const elName = (duel && duel.player && duel.player.element) || 'fire';
  const bgUrl = duelBgFor(duel);
  const key = `${kind}|${elName}|${bgUrl}`;
  if (DUEL3D.loading && DUEL3D.key === key) {
    // 同一套模型/背景再次开打：iframe 还在，直接把舞台重新亮出来，不重复加载
    const cached = frame.contentWindow && frame.contentWindow.__duel3d;
    if (cached && cached.ready) {
      if (cached.pause) cached.pause(false);
      host.classList.add('on', 'ready');
      layer.classList.remove('cd-loading3d');
      layer.classList.add('cd-mode-3d');
      detachDuelStage();
      duel3dApplyIntent(cached, duel);
      duel3dMaybeIntro(cached);
      return Promise.resolve(true);
    }
    return DUEL3D.loading;
  }
  DUEL3D.key = key;
  DUEL3D.fail = false;
  const token = ++DUEL3D.token;
  host.classList.remove('on', 'ready');
  layer.classList.remove('cd-mode-3d');
  layer.classList.add('cd-loading3d');
  if (frame.dataset.srcKey !== key) {
    frame.dataset.srcKey = key;
    frame.src = `./duel3d.html?foe=${encodeURIComponent(kind)}&element=${encodeURIComponent(elName)}&bg=${encodeURIComponent(bgUrl)}`;
  }
  DUEL3D.loading = new Promise((resolve) => {
    let settled = false;
    const finish = (ok) => {
      if (settled) return;
      settled = true;
      resolve(ok);
    };
    const t0 = performance.now();
    const poll = async () => {
      if (settled) return;
      if (token !== DUEL3D.token) { finish(false); return; }
      if (performance.now() - t0 > 14000) { finish(false); return; }
      try {
        const api = frame.contentWindow && frame.contentWindow.__duel3d;
        if (api && api.ready) {
          if (!api.state || api.state().foeKind !== kind || api.state().element !== elName) {
            if (api.setup) await api.setup({ foe: kind, element: elName });
          }
          if (token !== DUEL3D.token) { finish(false); return; }
          if (api.pause) api.pause(false);
          host.classList.add('on', 'ready');
          layer.classList.remove('cd-loading3d');
          layer.classList.add('cd-mode-3d');
          detachDuelStage();
          duel3dApplyIntent(api, duel);
          duel3dMaybeIntro(api);
          // 清掉 2D 舞台可能留在人物上的内联位移
          layer.querySelectorAll('.cd-fighter, .cd-art-wrap, .cd-fig-art, .cd-foe-art, .cd-sil').forEach((n) => {
            n.style.transform = '';
            n.style.opacity = '';
          });
          finish(true);
          return;
        }
      } catch (e) { /* iframe 还没就绪，继续等 */ }
      setTimeout(poll, 160);
    };
    poll();
  });
  return DUEL3D.loading;
}

function duelFloat(text, cls, side) {
  const wrap = document.querySelector('#card-duel #cd-ui .cd-wrap');
  if (!wrap || !text) return;
  const n = document.createElement('div');
  n.className = `cd-num-fly cd3d-num ${cls || ''} ${side === 'me' ? 'at-me' : 'at-foe'}`;
  n.textContent = text;
  wrap.appendChild(n);
  setTimeout(() => { try { n.remove(); } catch (e) {} }, 1100);
}

/* 斗法舞台：优先用 3D 试剑舞台（同后山模型与动作），失败/降级时回退 2D 舞台。 */
async function playCardDuelAnim(actionId, r, hit, duel) {
  const layer = document.getElementById('card-duel');
  if (!layer || cdMotionReduced()) return;
  if (DUEL3D.loading) await DUEL3D.loading;
  const frame = layer.querySelector('#duel3d-host iframe');
  const api = frame && frame.contentWindow && frame.contentWindow.__duel3d;
  if (layer.classList.contains('cd-mode-3d') && api && api.ready) {
    // 伤害数字由 3D 舞台在命中帧贴到目标身上，这里只保留回血/护体飘字
    if (hit && hit.meHeal) duelFloat(`+${hit.meHeal}`, 'heal', 'me');
    if (hit && hit.meGuardGain) duelFloat(`护体 +${hit.meGuardGain}`, 'soft', 'me');
    try {
      await api.play({
        action: actionId,
        counter: !!(r && r.counter),
        element: (duel && duel.player && duel.player.element) || 'fire',
        hit: hit || {},
        foeActed: !!(hit && hit.foeSwung),
        outcome: (duel && duel.over) || null,
      });
      return;
    } catch (e) { /* 3D 演出失败，退回 2D，不卡住结算 */ }
  }
  if (hit && hit.foeDmg) duelFloat(`−${hit.foeDmg}`, hit.crit ? 'crit' : '', 'foe');
  if (hit && hit.meDmg) duelFloat(`−${hit.meDmg}`, 'hurt', 'me');
  await performDuelAction({ actionId, hit, duel, r });
}

function renderCardDuel(duel, settle, hit) {
  const layer = ensureCardDuelLayer();
  const v2 = duel.v === 2;
  const p = duel.player;
  const f = duel.foe;
  const hitFoeCls = hit && hit.foe ? ' hit' : '';
  const hitMeCls = hit && hit.me ? ' hit' : '';
  const chance = life.duelWinChance(duel);
  const acts = life.duelActions(duel);
  const intent = life.duelIntentView(duel);
  const intentType = ['strike', 'heavy', 'guard', 'charge', 'drain', 'feint'].includes(intent && intent.type) ? intent.type : 'strike';
  const pPct = Math.max(0, Math.min(100, (p.hp / p.hpMax) * 100));
  const fPct = Math.max(0, Math.min(100, (f.hp / f.hpMax) * 100));
  const bg = duelBgFor(duel);
  const foeArt = duelFoeArt(duel);
  const logHTML = duel.log.slice(-12).map((row) => `<div class="cd-line ${row.side || ''} ${row.tone || ''}">${`<i>${row.round || '·'}</i>`}${duelEsc(row.text)}</div>`).join('');
  const resultBlock = settle ? `<div class="cd-result ${settle.outcome}">
      <div class="cd-res-kicker">${settle.outcome === 'win' ? '胜' : settle.outcome === 'lose' ? '负' : '退'}</div>
      <div class="cd-res-line">${duelEsc(settle.line)}</div>
      <div class="cd-res-bits">${settle.bits && settle.bits.length ? settle.bits.map((b) => `<span>${duelEsc(b)}</span>`).join('') : '<span>无所得，也无所失。</span>'}</div>
      <button class="btn gold cd-close" data-cd-close>收起</button>
    </div>` : '';
  const roundNow = duel.over ? (duel.endedRound || duel.round) : duel.round;
  const intentBlock = v2
    ? `<div class="cd-intent-box intent-${intentType}">
        <div class="cd-intent-title">动向 · ${duelEsc(intent.name)}${intent.power ? ` <span>约 ${intent.power}</span>` : ''}</div>
        <div class="cd-intent-hint">${duelEsc(intent.hint)}</div>
      </div>`
    : `<div class="cd-intent-hint">${duelEsc(intent.hint)}</div>`;
  const bgEl = layer.querySelector('#cd-bg');
  if (bgEl) bgEl.style.backgroundImage = `url('${bg}')`;
  const ui = layer.querySelector('#cd-ui');
  if (!ui) return;
  ui.innerHTML = `<div class="cd-wrap">
    <div class="cd-shade"></div>
    <div class="cd-vig" id="cd-vig" aria-hidden="true"></div>
    <div class="cd-topbar">
      <div class="cd-head">
        <div class="cd-kicker">${duelEsc(duel.title || '斗法')} · 第 ${Math.min(roundNow, duel.maxRounds)} / ${duel.maxRounds} 回合${v2 ? ' · 出招拆招' : ''}</div>
        <div class="cd-sub">${duelEsc(duel.text || '')}</div>
      </div>
      <div class="cd-chance" title="按双方气血、护体与势估算">
        <span>胜率</span><b>${chance}%</b><i><em style="width:${chance}%"></em></i>
      </div>
    </div>
    <div class="cd-arena">
      <div class="cd-vs" aria-hidden="true">对</div>
      <div class="cd-fighter cd-me-fig${hitMeCls}">
        <div class="cd-fig-hud">
          <div class="cd-who"><b>${duelEsc(p.name)}</b><span>${duelEsc(p.rankName || '')}</span></div>
          <div class="cd-stat"><span>气血</span><div class="cd-bar hp"><i style="width:${pPct}%"></i></div><em>${Math.max(0, Math.round(p.hp))}/${p.hpMax}</em></div>
          <div class="cd-stat"><span>势</span><div class="cd-bar mom"><i style="width:${Math.max(0, Math.min(100, p.momentum))}%"></i></div><em>${Math.round(p.momentum)}</em></div>
          <div class="cd-tags">${p.shield > 0 ? `<span class="cd-tag shield">护体 ${Math.round(p.shield)}</span>` : ''}${p.charged ? '<span class="cd-tag warn">借势</span>' : ''}${p.qiyun ? '<span class="cd-tag qi">气运</span>' : ''}${duel.fate ? `<span class="cd-tag fate">命格 · ${duelEsc(duel.fate.name)}</span>` : ''}${p.charm > 0 ? `<span class="cd-tag">符 ${p.charm}</span>` : ''}${p.pill > 0 ? `<span class="cd-tag">丹 ${p.pill}</span>` : ''}</div>
          <div class="cd-stat mini"><span>${iconHtml('sword', 12)}剑意</span><em>${Math.round(p.swordIntent)}</em><span>道行</span><em>${Math.round(p.dao)}</em><span>灵根</span><em>${Math.round(p.purity)}</em></div>
        </div>
        <div class="cd-fig-art" aria-hidden="true"><div class="cd-art-wrap"></div></div>
      </div>
      <div class="cd-fighter cd-foe-fig${hitFoeCls}${foeArt.isBeast ? ' is-beast' : ''}">
        <div class="cd-fig-hud">
          <div class="cd-who"><b>${duelEsc(f.name)}</b><span>${duelEsc(f.sub || '')}</span></div>
          <div class="cd-stat"><span>气血</span><div class="cd-bar hp"><i style="width:${fPct}%"></i></div><em>${Math.max(0, Math.round(f.hp))}/${f.hpMax}</em></div>
          <div class="cd-stat"><span>势</span><div class="cd-bar mom"><i style="width:${Math.max(0, Math.min(100, f.momentum))}%"></i></div><em>${Math.round(f.momentum)}</em></div>
          <div class="cd-tags">${f.shield > 0 ? `<span class="cd-tag shield">护体 ${Math.round(f.shield)}</span>` : ''}${f.burn ? `<span class="cd-tag burn">符火 ${f.burn.turns}</span>` : ''}${f.charged ? '<span class="cd-tag warn">蓄势</span>' : ''}<span class="cd-tag intent intent-${intentType}">动向 · ${duelEsc(intent.name)}</span></div>
          ${intentBlock}
        </div>
        <div class="cd-fig-art" aria-hidden="true"><div class="cd-art-wrap"><img class="cd-foe-art" src="${foeArt.src}" alt="${duelEsc(f.name)}" draggable="false"></div></div>
      </div>
    </div>
    ${resultBlock}
    <div class="cd-bottom${settle ? ' cd-settled' : ''}">
      <div class="cd-log" id="cd-log">${logHTML}</div>
      ${settle ? '' : `<div class="cd-actions${v2 ? ' v2' : ''}">
        <div class="cd-turnbar" id="cd-turnbar" aria-live="off">
          <span>出招限时</span><b id="cd-clock-num">${DUEL_TURN_SECS}</b><small>秒</small>
          <i><em id="cd-clock-bar" style="width:100%"></em></i>
        </div>
        ${acts.map((a, i) => `<button class="cd-act${a.available ? '' : ' off'}" data-cd="${a.id}" ${a.available ? '' : 'disabled'} title="${duelEsc(a.reason || a.desc)}">
        <i>${i + 1}</i><b>${a.id === 'attack' ? iconHtml('sword', 18) : ''}${duelEsc(a.name)}</b><span>${a.id === 'attack' ? `${iconHtml('sword', 12)}${duelEsc(a.sub)}` : duelEsc(a.sub)}</span>
        <small>${duelEsc(a.detail)}</small>
        ${a.count != null ? `<em>×${a.count}</em>` : ''}
      </button>`).join('')}</div>`}
      <div class="cd-hint">${settle ? '这一场已经收场。' : (v2 ? `${DUEL_TURN_SECS} 秒不出招自动护体 · 数字键 1–2 出招 · Esc 退` : `限时 ${DUEL_TURN_SECS} 秒 · 数字键 1–6 出招 · Esc 退`)}</div>
    </div>
  </div>`;
  layer.classList.add('on');
  document.body.classList.add('in-card-duel');
  const firstLook = !!(cardDuelCtx && !cardDuelCtx.entered);
  if (cardDuelCtx) cardDuelCtx.entered = true;
  if (layer.classList.contains('cd-mode-3d')) {
    detachDuelStage();
  } else {
    // 2D 兜底舞台：3D 模型未就绪/不可用时仍可完整打完。
    attachDuelStage(layer, { entrance: firstLook && !cdMotionReduced() });
  }
  const logEl = layer.querySelector('#cd-log');
  if (logEl) logEl.scrollTop = logEl.scrollHeight;
  // 起 3D 试剑舞台：同一份后山模型与剑术动作；加载中先保留 2D 兜底。
  ensureDuel3d(duel).then((ok) => {
    if (!cardDuelCtx) return;
    if (ok) {
      // 3D 模型首次加载期间不计时，入景后再开始出招读秒
      if (cardDuelCtx.restartClock && !cardDuelCtx.actedOnce && !cardDuelCtx.duel.over) cardDuelCtx.restartClock();
      return;
    }
    const cur = document.getElementById('card-duel');
    if (cur) cur.classList.remove('cd-loading3d');
  });
}

function openCardDuel(opts = {}) {
  const { key, opponentId, legacyFoe, trigger, title, text, meta = {} } = opts;
  if (cardDuelCtx) return Promise.resolve(null);
  const useKey = key || (legacyFoe ? 'legacy' : (opponentId || trigger || 'sect_mate'));
  const duel = life.startDuel(state, useKey, {
    trigger,
    title,
    text,
    legacyFoe,
    profile: duelProfileNow(),
    opponentId,
    mode: 'v2',
  });
  if (!duel) {
    toast('这一场斗法没摆起来。');
    return Promise.resolve(null);
  }
  const layer = ensureCardDuelLayer();
  const settleMeta = { ...meta };
  if (trigger && !settleMeta.trigger) settleMeta.trigger = trigger;
  return new Promise((resolve) => {
    cardDuelCtx = { duel, resolve, settle: null, restartClock: null, actedOnce: false };
    let escArmed = false;
    let busyAct = false;
    let turnTimer = 0;
    let turnSeq = 0;
    const stopTurnClock = () => {
      if (turnTimer) { clearInterval(turnTimer); turnTimer = 0; }
      turnSeq += 1;
      return turnSeq;
    };
    const updateTurnClock = (seq, deadline) => {
      if (!cardDuelCtx || seq !== turnSeq) return;
      const left = Math.max(0, deadline - Date.now());
      const sec = Math.ceil(left / 1000);
      const num = layer.querySelector('#cd-clock-num');
      const bar = layer.querySelector('#cd-clock-bar');
      const box = layer.querySelector('#cd-turnbar');
      if (num) num.textContent = String(sec);
      if (bar) bar.style.width = `${Math.max(0, Math.min(100, (left / (DUEL_TURN_SECS * 1000)) * 100))}%`;
      if (box) box.classList.toggle('low', sec <= 5);
      if (left <= 0) {
        stopTurnClock();
        const nowActs = life.duelActions(duel);
        const auto = nowActs.find((a) => a.available && a.id === 'guard') || nowActs.find((a) => a.available);
        if (auto) {
          layer.classList.remove('cd-timeout-flash');
          void layer.offsetWidth;
          layer.classList.add('cd-timeout-flash');
          setTimeout(() => layer.classList.remove('cd-timeout-flash'), 460);
          toast('读秒耗尽，自动护体。');
          act(auto.id, { auto: true });
        }
      }
    };
    const startTurnClock = () => {
      const seq = stopTurnClock();
      if (!cardDuelCtx || duel.over) return;
      const deadline = Date.now() + DUEL_TURN_SECS * 1000;
      updateTurnClock(seq, deadline);
      turnTimer = setInterval(() => updateTurnClock(seq, deadline), 100);
    };
    const finishUp = () => {
      const ctx = cardDuelCtx;
      stopTurnClock();
      cardDuelCtx = null;
      busyAct = false;
      window.removeEventListener('keydown', onKey, true);
      detachDuelStage();
      const frame = layer.querySelector('#duel3d-host iframe');
      try { frame && frame.contentWindow && frame.contentWindow.__duel3d && frame.contentWindow.__duel3d.pause(true); } catch (e) {}
      const host = layer.querySelector('#duel3d-host');
      if (host) host.classList.remove('on', 'ready');
      const ui = layer.querySelector('#cd-ui');
      if (ui) ui.innerHTML = '';
      layer.classList.remove('on', 'cd-resolving', 'cd-counter-flash', 'cd-timeout-flash', 'cd-mode-3d', 'cd-loading3d');
      document.body.classList.remove('in-card-duel');
      save();
      syncHud();
      resolve(ctx ? { outcome: ctx.duel.over, duel: ctx.duel, settle: ctx.settle } : null);
    };
    const act = (actionId, actOpts = {}) => {
      if (!cardDuelCtx || cardDuelCtx.duel.over || busyAct) return;
      cardDuelCtx.actedOnce = true;
      stopTurnClock();
      escArmed = false;
      const run = async () => {
        if (!cardDuelCtx || cardDuelCtx.duel.over) { busyAct = false; return; }
        const meBefore = duel.player.hp;
        const foeBefore = duel.foe.hp;
        const meShieldBefore = duel.player.shield || 0;
        const foeShieldBefore = duel.foe.shield || 0;
        const r = life.duelStep(state, duel, actionId);
        if (!r || !r.ok) {
          busyAct = false;
          toast((r && r.error) || '这一式使不出来。');
          renderCardDuel(duel, null, {});
          startTurnClock();
          return;
        }
        const rows = Array.isArray(r.lines) ? r.lines : [];
        const meHeal = rows.filter((l) => l.side === 'me').reduce((n, l) => {
          const mm = String(l.text || '').match(/气血 \+(\d+)/);
          return n + (mm ? Number(mm[1]) : 0);
        }, 0);
        const meGuardGain = rows.filter((l) => l.side === 'me').reduce((n, l) => {
          const mm = String(l.text || '').match(/护体 \+(\d+)/);
          return n + (mm ? Number(mm[1]) : 0);
        }, 0);
        const foeWent = rows.some((l) => l.side === 'foe' && (l.tone === 'bad' || /护体|挡|接住/.test(String(l.text || ''))));
        const foeSwung = rows.some((l) => l.side === 'foe' && /你气血|护体替你挡|被护体全接住/.test(String(l.text || '')));
        const hit = {
          me: duel.player.hp < meBefore, foe: duel.foe.hp < foeBefore,
          meDmg: Math.max(0, Math.round(meBefore - duel.player.hp)),
          foeDmg: Math.max(0, Math.round(foeBefore - duel.foe.hp)),
          meShieldLoss: Math.max(0, Math.round(meShieldBefore - (duel.player.shield || 0))),
          foeShieldLoss: Math.max(0, Math.round(foeShieldBefore - (duel.foe.shield || 0))),
          meHeal,
          meGuardGain,
          crit: rows.some((l) => l.side === 'me' && l.tone === 'crit'),
          foeActed: foeWent,
          foeSwung,
          blocked: foeWent && duel.player.hp >= meBefore,
        };
        if (r.counter) {
          layer.classList.remove('cd-counter-flash');
          void layer.offsetWidth;
          layer.classList.add('cd-counter-flash');
          setTimeout(() => layer.classList.remove('cd-counter-flash'), 520);
        }
        sfx(actionId === 'attack' ? 'slash' : actionId === 'skill' ? 'talisman' : actionId === 'charm' ? 'talisman' : actionId === 'pill' ? 'heal' : actionId === 'retreat' ? 'flee' : 'click');
        if (hit.foe) sfx('duel_hit', true);
        let settle = null;
        if (r.finished) {
          settle = life.duelSettleCard(state, duel, settleMeta);
          applyCardDuelHp(duel);
          if (cardDuelCtx) cardDuelCtx.settle = settle;
          save();
          syncHud();
        }
        await playCardDuelAnim(actionId, r, hit, duel);
        if (!cardDuelCtx) { busyAct = false; return; }
        busyAct = false;
        if (settle) {
          sfx(duel.over === 'win' ? 'victory' : duel.over === 'lose' ? 'defeat' : 'flee', true);
          renderCardDuel(duel, settle, hit);
        } else {
          renderCardDuel(duel, null, hit);
          startTurnClock();
        }
      };
      if (duel.v === 2) {
        // 出招后立刻开演；3D 动作本身有起手，不再额外空等 360ms。
        busyAct = true;
        layer.querySelectorAll('[data-cd]').forEach((b) => { b.disabled = true; });
        layer.classList.add('cd-resolving');
        sfx('click');
        setTimeout(() => {
          layer.classList.remove('cd-resolving');
          run();
        }, 110);
        return;
      }
      busyAct = true;
      run();
    };
    const onKey = (e) => {
      if (!cardDuelCtx) return;
      if (busyAct) {
        if (['Escape', 'Enter', ' ', '1', '2', '3', '4', '5', '6'].includes(e.key)) {
          e.preventDefault();
          e.stopPropagation();
          e.stopImmediatePropagation();
        }
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        if (duel.over) finishUp();
        else if (!escArmed) {
          escArmed = true;
          toast('再按一次 Esc 收手退开。');
        } else {
          act('retreat');
        }
        return;
      }
      if (duel.over) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          e.stopPropagation();
          e.stopImmediatePropagation();
          finishUp();
        }
        return;
      }
      if (e.key.length === 1) {
        e.stopPropagation();
        e.stopImmediatePropagation();
        const n = Number(e.key);
        const acts = life.duelActions(duel);
        if (n >= 1 && n <= acts.length) {
          e.preventDefault();
          const a = acts[n - 1];
          if (a && a.available) act(a.id);
        }
      } else if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Tab'].includes(e.key)) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
      }
    };
    layer.onclick = (e) => {
      if (!cardDuelCtx) return;
      if (e.target.closest && e.target.closest('[data-cd-close]')) {
        e.preventDefault();
        finishUp();
        return;
      }
      const btn = e.target.closest && e.target.closest('[data-cd]');
      if (btn && !btn.disabled) act(btn.dataset.cd);
    };
    cardDuelCtx.restartClock = startTurnClock;
    window.addEventListener('keydown', onKey, true);
    renderCardDuel(duel, null);
    startTurnClock();
    sfx('open');
  });
}

/* 主动过一年：不必等那 60 秒的沙漏 */
function doYear() {
  if (life.isDead(state)) return showDeath();
  life.spend(state, 1, true); // 主动静修按实年算：一回血、一点道行，不叠光阴
  // 这一年的一半是拿来养气的：按上限的一半回，回满留给年度牌里的「睡一年」
  const healed = vitals.heal(state, Math.round(vitals.hpMax(state) * 0.5));
  giveMerit(1);
  // 静修也不该是死水：这一年照常掷奇遇（45%，隔 2 年必出，规则 drawEvent 自带）
  const card = life.drawEvent(state, 'map');
  save();
  syncHud();
  if (life.isDead(state)) return showDeath();
  if (card) {
    showEventCard(card, () => {
      save();
      syncHud();
      if (life.isDead(state)) return showDeath();
      showSideBeat('map', () => { save(); syncHud(); });
    });
    dslNudge();
    return;
  }
  showSideBeat('map', () => {
    if (maybeShowH01Side('map', () => {
      toast(healed > 0 ? `静修一年：气血 +${healed}，道行 +1` : '静修一年：气血本已充盈，道行 +1');
      dslNudge();
      scheduleWayDue();
    })) return;
    toast(healed > 0 ? `静修一年：气血 +${healed}，道行 +1` : '静修一年：气血本已充盈，道行 +1');
    dslNudge();
    scheduleWayDue();
  });
}

/* 键盘：N 静修一年。事件卡（1/2 选卡）、面板（Esc）、斗法、转场、开场时让位。 */
document.addEventListener('keydown', (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
  if (e.key !== 'n' && e.key !== 'N') return;
  const t = e.target;
  if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
  if (cardDuelOpen() || battleActive() || fogBusy || panelRoot.classList.contains('open')) return;
  if (document.querySelector('.moment')) return;
  e.preventDefault();
  doYear();
});
/* 大比点名：到期没打过照面、手上又没开着别的东西时，执事房把名册直接递到你面前（每届只递一次） */
function dslNudge() {
  try {
    const l = life.ensure(state);
    if (!l.dsl.due || l.dsl.poked || !life.dslOpen(state)) return;
    if (l.alive === false) return;
    if (panelRoot.classList.contains('open')) return;
    l.dsl.poked = 1;
    save();
    openPanel('dsl');
  } catch { /* 大比是加法，不能带走别的 */ }
}

/* 用掉的那一刻：丹入口、符燃尽、护身的碎掉——都该有半秒钟的停顿 */
function showMoment(kind, title, line, done) {
  if (typeof document === 'undefined' || !document.body) return done && done();
  if (motionReduced()) { done && done(); return; } // 减少动效：不留这一停顿
  const el = document.createElement('div');
  el.className = `moment m-${kind}`;
  el.innerHTML = `<div class="m-inner"><div class="m-title">${title}</div>${
    line ? `<div class="m-line">${line}</div>` : ''
  }</div>`;
  document.body.appendChild(el);
  sfx(kind === 'crack' ? 'bad' : 'good');
  setTimeout(() => el.classList.add('on'), 16);
  let finished = false;
  const end = () => {
    if (finished) return;
    finished = true;
    el.classList.remove('on');
    setTimeout(() => {
      if (el.remove) el.remove();
    }, 220);
    done && done();
  };
  setTimeout(end, 620);
  el.addEventListener('click', end);
}

/* ============================ W7-A5 水墨过场 ============================
 * 7 处：后山进出 / 云游进出 / 事件卡出现 / 事件卡收合 / 破境 / 渡劫 / 大限。
 * 每处：0.6–1.2s 墨迹 + 题字 + 一句题句 + 音效；全屏墨幕峰值不透明度 ≤0.94，
 * 遮挡 ≤1.0s；激活时接管鼠标点击用于「跳过」（不误触底下按钮），
 * 不抢焦点、不 preventDefault（不挡键盘）；任意键 / 点击立即跳过。
 * 降级：减少动效 / EMBED / document.hidden 直接不演；
 * 无 Canvas 走 .css-only 纯 CSS 墨幕；重复触发先收上一场再开新场。
 * 取证：window.__scene.ink(key, { hold: true })、window.__scene.inkOff()。 */
const INK_SCENES = {
  backhillOut: { kicker: '后 山 秘 境', title: '入山', line: '雾从石缝里漫出来，山路在脚下换了颜色。', dur: 900, sfx: 'fog' },
  backhillIn: { kicker: '后 山 秘 境', title: '出山', line: '山还在身后，灯在舆图上亮着。', dur: 900, sfx: 'fog' },
  yujianOut: { kicker: '御 剑 云 游', title: '御剑', line: '云在脚下，路在风里。', dur: 900, sfx: 'fog' },
  yujianIn: { kicker: '御 剑 云 游', title: '落地', line: '剑收了，云还在袖子里。', dur: 900, sfx: 'fog' },
  break: { kicker: '洞 府', title: '破境', line: '骨节里响了一声，像冰河开了一道缝。', dur: 900, sfx: 'page' },
  trib: { kicker: '渡 劫 台', title: '渡劫', line: '云压下来，台上只剩你和天。', dur: 900, sfx: 'fog' },
  death: { kicker: '命 簿', title: '大限', line: '灯还亮着，油只剩一夜。', dur: 1000, sfx: 'bell' },
};
const INK_DEATH_LINE = {
  ascend: '雷散了。你站在台上，没有倒。',
  passing: '灯还亮着，油只剩一夜。',
  fall: '剑断在石阶上，风从断口吹过去。',
  retire: '山脚下有一扇窗，黄昏时亮着。',
};
const INK_RET_KEY = 'lingxu.ink.ret';
let inkActive = null;
let inkSeq = 0;

function inkElOf() {
  let el = document.getElementById('ink-wash');
  if (!el) {
    el = document.createElement('div');
    el.id = 'ink-wash';
    el.setAttribute('aria-hidden', 'true');
    document.body.appendChild(el);
  }
  if (!el.querySelector('.ink-copy')) {
    el.innerHTML = `<canvas class="ink-canvas"></canvas><div class="ink-veil"></div>
      <div class="ink-copy"><div class="ink-kicker"></div><div class="ink-title"></div>
      <div class="ink-rule"></div><div class="ink-line"></div><div class="ink-seal">墟</div></div>`;
  }
  if (!el.querySelector('.ink-canvas')) {
    const cv = document.createElement('canvas');
    cv.className = 'ink-canvas';
    el.insertBefore(cv, el.firstChild);
  }
  if (!el.querySelector('.ink-veil')) {
    const v = document.createElement('div');
    v.className = 'ink-veil';
    el.insertBefore(v, el.querySelector('.ink-copy'));
  }
  return el;
}

/* 每个点位固定种子：同一处过场每次墨形一致，便于截图复核。 */
function inkBlobs(key, w, h) {
  let seed = 2166136261;
  for (let i = 0; i < key.length; i++) seed = Math.imul(seed ^ key.charCodeAt(i), 16777619) >>> 0;
  const rng = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const maxR = Math.hypot(w, h) * 0.62;
  const list = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 4; c++) {
      list.push({
        x: ((c + 0.5 + (rng() - 0.5) * 0.7) / 4) * w,
        y: ((r + 0.5 + (rng() - 0.5) * 0.7) / 3) * h,
        r: maxR * (0.42 + rng() * 0.26),
        a: 0.72 + rng() * 0.22,
        delay: rng() * 0.16,
        tone: 0,
      });
    }
  }
  for (let i = 0; i < 9; i++) {
    list.push({
      x: rng() * w,
      y: rng() * h,
      r: maxR * (0.2 + rng() * 0.24),
      a: 0.16 + rng() * 0.14,
      delay: 0.04 + rng() * 0.18,
      tone: 1,
    });
  }
  for (let i = 0; i < 10; i++) {
    const ang = rng() * Math.PI * 2;
    const dist = maxR * (0.22 + rng() * 0.5);
    list.push({
      x: w / 2 + Math.cos(ang) * dist,
      y: h / 2 + Math.sin(ang) * dist,
      r: 8 + rng() * 26,
      a: 0.55 + rng() * 0.3,
      delay: 0.02 + rng() * 0.22,
      tone: 0,
    });
  }
  return list;
}

function inkPaint(ctx, w, h, blobs, p) {
  const clamp01 = (x) => Math.max(0, Math.min(1, x));
  const easeOut = (x) => 1 - Math.pow(1 - x, 3);
  const easeIn = (x) => x * x;
  ctx.clearRect(0, 0, w, h);
  const cover = p < 0.4 ? easeOut(clamp01(p / 0.4)) : 1;
  const fade = p > 0.6 ? 1 - easeIn(clamp01((p - 0.6) / 0.4)) : 1;
  ctx.save();
  ctx.globalAlpha = fade;
  ctx.fillStyle = `rgba(5,8,12,${(0.56 * cover).toFixed(3)})`;
  ctx.fillRect(0, 0, w, h);
  for (const b of blobs) {
    const q = easeOut(clamp01((p - b.delay) / Math.max(0.12, 0.46 - b.delay)));
    if (q <= 0) continue;
    const rr = Math.max(1, b.r * q);
    const g = ctx.createRadialGradient(b.x, b.y, rr * 0.12, b.x, b.y, rr);
    if (b.tone === 1) {
      g.addColorStop(0, `rgba(128,170,160,${(b.a * q).toFixed(3)})`);
      g.addColorStop(0.55, `rgba(72,104,100,${(b.a * 0.55 * q).toFixed(3)})`);
      g.addColorStop(1, 'rgba(40,60,62,0)');
    } else {
      g.addColorStop(0, `rgba(3,6,9,${(b.a * q).toFixed(3)})`);
      g.addColorStop(0.62, `rgba(7,12,16,${(b.a * 0.78 * q).toFixed(3)})`);
      g.addColorStop(1, 'rgba(8,13,18,0)');
    }
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(b.x, b.y, rr, 0, Math.PI * 2);
    ctx.fill();
  }
  // 题字背后一圈淡墨圆相（留一道口），像落笔前先掭了一下墨
  const enso = clamp01((p - 0.04) / 0.34);
  if (enso > 0) {
    ctx.save();
    ctx.translate(w / 2, h * 0.47);
    ctx.strokeStyle = `rgba(226,214,186,${(0.12 * enso * cover).toFixed(3)})`;
    ctx.lineWidth = Math.max(5, Math.min(w, h) * 0.016);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, Math.min(w, h) * 0.3, -1.15, Math.PI * 1.68);
    ctx.stroke();
    ctx.strokeStyle = `rgba(190,214,206,${(0.06 * enso * cover).toFixed(3)})`;
    ctx.lineWidth = Math.max(2, Math.min(w, h) * 0.006);
    ctx.beginPath();
    ctx.arc(0, 0, Math.min(w, h) * 0.315, -0.7, Math.PI * 1.35);
    ctx.stroke();
    ctx.restore();
  }
  // 一笔横扫的飞白：让画面像墨扫过去，而不是单纯压暗
  const sweep = clamp01((p - 0.02) / 0.36);
  if (sweep > 0) {
    ctx.save();
    ctx.globalAlpha = fade * (0.34 * (1 - sweep * 0.4));
    ctx.strokeStyle = 'rgba(150,186,176,0.16)';
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const y0 = h * (0.22 + i * 0.27);
      ctx.lineWidth = Math.max(18, h * (0.035 + i * 0.012));
      ctx.beginPath();
      ctx.moveTo(-w * 0.08, y0 + h * 0.1);
      ctx.bezierCurveTo(w * 0.28, y0 - h * 0.16, w * 0.62, y0 + h * 0.16, w * 1.08, y0 - h * 0.08);
      ctx.stroke();
    }
    ctx.restore();
  }
  const ring = clamp01((p - 0.06) / 0.34);
  if (ring > 0 && ring < 1) {
    ctx.strokeStyle = `rgba(190,214,206,${(0.12 * (1 - ring) * cover).toFixed(3)})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(w / 2, h / 2, Math.min(w, h) * (0.18 + ring * 0.62), Math.min(w, h) * (0.12 + ring * 0.44), -0.18, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function inkTransition(key, opts = {}) {
  const spec = INK_SCENES[key] || INK_SCENES.cardIn;
  const done = typeof opts.done === 'function' ? opts.done : null;
  if (typeof document === 'undefined' || !document.body) { done && done(); return; }
  const dur = Math.max(0, Math.min(1200, Number(opts.dur != null ? opts.dur : spec.dur) || 0));
  if (EMBED || motionReduced() || dur <= 0 || document.hidden || opts.skip) { done && done(); return; }
  if (inkActive) inkActive.finish(true);
  const token = ++inkSeq;
  const el = inkElOf();
  const setText = (sel, v) => { const n = el.querySelector(sel); if (n) n.textContent = v || ''; };
  setText('.ink-kicker', opts.kicker != null ? opts.kicker : spec.kicker);
  setText('.ink-title', opts.title != null ? opts.title : spec.title);
  setText('.ink-line', opts.line != null ? opts.line : spec.line);
  el.style.setProperty('--ink-dur', `${dur}ms`);
  el.classList.remove('out', 'css-only');
  void el.offsetWidth;
  const canvas = el.querySelector('.ink-canvas');
  let ctx = null;
  try { ctx = canvas && canvas.getContext ? canvas.getContext('2d') : null; } catch { ctx = null; }
  if (!ctx) el.classList.add('css-only');
  let w = 0;
  let h = 0;
  if (ctx) {
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);
    w = window.innerWidth || 1440;
    h = window.innerHeight || 900;
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  const blobs = ctx ? inkBlobs(key, w, h) : null;
  const start = performance.now();
  let raf = 0;
  let finished = false;
  let offKey = null;
  const finish = (force) => {
    if (finished) return;
    finished = true;
    cancelAnimationFrame(raf);
    if (offKey) {
      window.removeEventListener('keydown', offKey, true);
      window.removeEventListener('pointerdown', offKey, true);
      offKey = null;
    }
    if (force) el.classList.remove('on', 'out');
    else el.classList.add('out');
    const clear = () => {
      if (inkActive) return;
      el.classList.remove('on', 'out', 'css-only');
    };
    setTimeout(clear, force ? 0 : 160);
    if (inkActive && inkActive.token === token) inkActive = null;
    done && done();
  };
  offKey = (e) => {
    if (e && e.type === 'keydown' && (e.repeat || e.altKey || e.ctrlKey || e.metaKey)) return;
    finish(true); // 不 preventDefault、不 stopPropagation：键继续交给底下的卡 / 面板
  };
  inkActive = { token, finish };
  el.classList.add('on');
  window.addEventListener('keydown', offKey, true);
  window.addEventListener('pointerdown', offKey, true);
  if (opts.hold) {
    if (ctx) inkPaint(ctx, w, h, blobs, 0.44);
    return;
  }
  sfx(spec.sfx || 'page', true);
  const loop = (now) => {
    if (finished) return;
    const t = Math.min(1, (now - start) / dur);
    if (ctx) inkPaint(ctx, w, h, blobs, t);
    if (t >= 1) { finish(false); return; }
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
}

/* 离场过场：先演墨幕，再跳页；跳过 / 减少动效 / EMBED 都立即跳。 */
function inkNavigate(url, key, opts = {}) {
  if (EMBED) { location.href = url; return; }
  try {
    sessionStorage.setItem(INK_RET_KEY, key === 'backhillOut' ? 'backhill' : key === 'yujianOut' ? 'yujian' : '');
  } catch { /* 隐私模式忽略 */ }
  inkTransition(key, { ...opts, done: () => { location.href = url; } });
}

function readInkReturn() {
  let ret = '';
  try {
    ret = sessionStorage.getItem(INK_RET_KEY) || '';
    sessionStorage.removeItem(INK_RET_KEY);
  } catch { /* 隐私模式忽略 */ }
  if (!ret) return '';
  const q = new URLSearchParams(location.search);
  if (q.get('newlife') === '1' || q.get('intro') === '1' || q.get('first') === '1') return '';
  return ret === 'yujian' ? 'yujianIn' : 'backhillIn';
}

function toast(msg, ms = 1800) {
  // R-31 A-12：开局安静窗口内过滤「提示类」toast；同屏重复提示只留一次（结算/结果 toast 不拦）。
  const text = String(msg == null ? '' : msg);
  if (introQuietActive()) {
    const noisy = /沙漏|墨迹|第一次|词条|路遇|时机|新手指引|先看|记得|别忘了|按.*继续|提示/;
    if (noisy.test(text)) return;
  }
  toast._seen = toast._seen || new Map();
  const last = toast._seen.get(text) || 0;
  if (Date.now() - last < 6000) return;
  toast._seen.set(text, Date.now());
  if (toast._seen.size > 60) { const k = toast._seen.keys().next().value; toast._seen.delete(k); }
  toastEl.textContent = text;
  toastEl.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => toastEl.classList.remove('show'), ms);
}

/* ------------------------------- 场景里被人叫住 -------------------------------
   不是弹窗，也不拦路：走到人家地界上，他抬眼说一句。 */
let mindCallKey = '';
let suppressMindCallBoot = false; // R-35：首次进页面只铺场景，不立刻弹「被人叫住」；换场景/回舆图后才开口
function hideMindCall() {
  const el = document.getElementById('mind-call');
  const wasShown = !!(el && el.classList.contains('show'));
  if (el) el.classList.remove('show');
  if (wasShown && typeof syncHourGuide === 'function') syncHourGuide();
}
function showMindCall(scene) {
  const el = document.getElementById('mind-call');
  if (!el) return;
  if (suppressMindCallBoot) return; // R-35：一进来先不弹，等玩家真的走动/回舆图
  if (introQuietActive()) return; // R-31 A-12：开局安静窗口不弹「被人叫住」
  const c = life.mindSceneCall(state, scene);
  if (!c) { hideMindCall(); return; }
  const key = `${scene}:${c.kind}:${c.id}:${life.ensure(state).year}`;
  if (mindCallKey === key) return;
  mindCallKey = key;
  save(); // mindSceneCall 里按年记了"已经开过口"

  const who = document.getElementById('mc-who');
  const line = document.getElementById('mc-line');
  const acts = document.getElementById('mc-acts');
  if (!who || !line || !acts) return;
  who.innerHTML = `${c.who.name}<i>${c.who.role || ''} · 心事：${c.title}</i>`;
  line.textContent = c.line;
  if (c.kind === 'offer') {
    acts.innerHTML = '<button class="btn ghost" data-mc="later">先不接</button><button class="btn gold" data-mc="yes">接下这件事</button>';
  } else if (c.kind === 'ready') {
    acts.innerHTML = '<button class="btn ghost" data-mc="later">稍后</button><button class="btn gold" data-mc="settle">现在交差</button>';
  } else {
    acts.innerHTML = '<button class="btn ghost" data-mc="later">知道了</button><button class="btn gold" data-mc="open">看看心事</button>';
  }
  acts.querySelectorAll('[data-mc]').forEach((b) => {
    b.addEventListener('click', () => {
      const a = b.dataset.mc;
      if (a === 'yes') {
        if (life.mindOffer(state, c.id)) {
          save();
          syncHud();
          toast(`心上多了一件事：${c.title}`);
        }
      } else if (a === 'later' && c.kind === 'offer') {
        // 先记着：不是拒绝，只是放几年；别让下一次刷新又撞上同一张
        if (life.mindSnooze(state, c.id, 3)) {
          save();
          toast('这次先不接。过几年他还会再提。');
        }
      } else if (a === 'settle' || a === 'open') {
        openPanel('mind');
      }
      hideMindCall();
    });
  });
  // R-27：人物叫住卡不要被两行底栏（目标条 + 年度行动）压住——按底栏实际高度往上让
  try {
    const dock = document.getElementById('map-dock');
    const dr = dock && !dock.hidden ? dock.getBoundingClientRect() : null;
    const lift = dr && dr.height > 0 ? Math.ceil(window.innerHeight - dr.top + 14) : 108;
    el.style.bottom = Math.max(96, lift) + 'px';
  } catch (_) { /* 保持 CSS 默认 */ }
  const lMind = life.ensure(state);
  const firstMindCall = !lMind.flags.r30MindFirst;
  if (firstMindCall) { lMind.flags.r30MindFirst = 1; save(); }
  if (firstMindCall) {
    el.classList.remove('mind-first');
    void el.offsetWidth;
    el.classList.add('mind-first');
    setTimeout(() => el.classList.remove('mind-first'), 2400);
  }
  el.classList.add('show');
  if (typeof syncHourGuide === 'function') syncHourGuide();
  clearTimeout(showMindCall._t);
  showMindCall._t = setTimeout(() => { if (mindCallKey === key) hideMindCall(); }, 15000);
}

/* ------------------------- 舆图：你在这里 -------------------------
 * 走到哪儿，标记跟到哪儿；位置写进存档，刷新、从全景页回来都还记得。 */
const MAP_SPOTS = SCENES.map.spots;
const placeName = (s) => String(s.label || '宗门').split(' · ')[0];
/* R-32：11-08 设定里的七大区域 + 洞府/百宝阁/符山/阵眼 的舆图信息层。
 * 只描述已有场景的“可做 / 谁在 / 待办”，不新增玩法或数值。 */
const MAP_INFO = {
  backgate: { area: '中轴 · 山门', can: '出宗门 · 回望石阶 · 观匾额', who: '扫阶童阿拾 · 守门石狮' },
  plaza: { area: '中轴 · 宗门广场', can: '测灵根 · 看大比名册 · 观石栏', who: '教习 · 候测弟子 · 测灵长老' },
  library: { area: '右侧高地 · 藏经阁', can: '取卷抄经 · 观玉简 · 听檐铃', who: '老执事 · 抄书人' },
  alchemy: { area: '左侧院落 · 炼丹房', can: '炼丹 · 制符 · 药圃采药 · 看丹炉', who: '陈执事 · 小满 · 姜蘅' },
  sword: { area: '后山石阵 · 剑冢', can: '插剑台拔剑 · 磨剑 · 观剑碑', who: '守剑人 · 守剑婢 · 石大壮' },
  realm: { area: '后山更深处 · 秘境', can: '推门寻三信物 · 走三界门径', who: '守门人 · 雾中人影' },
  tribulation: { area: '高处孤峰 · 渡劫台', can: '引雷渡劫 · 观劫云 · 看断柱', who: '守台老人' },
  forest: { area: '山脚峡谷外围 · 迷雾森林', can: '采药 · 循声深入 · 观界石', who: '采药丫头 · 说书人 · 裴七' },
  cave: { area: '山腰静处 · 洞府', can: '闭关 · 整理遗物 · 看洞天', who: '你自己' },
  shop: { area: '坊市 · 百宝阁', can: '买卖灵石丹药 · 看柜台', who: '掌柜 · 跑堂' },
  fu: { area: '西侧 · 符山朱砂崖', can: '制符 · 临崖观前人笔意 · 看纸堆', who: '卖符的人 · 画师顾青' },
  zhen: { area: '东侧 · 阵眼旧阵窟', can: '踏位落眼 · 看残阵 · 听磁石', who: '阵修师姐 · 守窟人' },
  yujian: { area: '云上 · 御剑云游', can: '御剑出游 · 看山河见闻', who: '云上无人' },
};
function mapTodos(spot) {
  const act = spot && spot.act;
  const l = life.ensure(state);
  const done = state.done || {};
  const out = [];
  if (act === 'backgate') out.push('出宗门走一趟');
  if (act === 'plaza') {
    if (!state.spirit) out.push('测灵根');
    if (!done.plaza) out.push('看大比名册');
  }
  if (act === 'library') {
    if (!done.library) out.push('抄一卷经');
    if (!Object.keys((l.craft && l.craft.paths) || {}).length) out.push('问一门旧法');
  }
  if (act === 'alchemy') {
    if (!Object.keys((l.craft && l.craft.paths) || {}).length) out.push('选丹道或制符');
    if (!done.alchemy) out.push('开一炉');
  }
  if (act === 'sword') {
    if (!done.sword) out.push('插剑台拔剑');
    if (!l.way) out.push('看剑修这条路');
  }
  if (act === 'realm' && !done.realm) out.push('寻三信物');
  if (act === 'tribulation') {
    if (!done.tribulation) out.push('登台试炼');
    if (life.daoCap(state) !== Infinity && life.daoOf(state) >= life.daoCap(state) - 1) out.push('可破境');
  }
  if (act === 'forest' && !done.forest) out.push('入林采药');
  if (act === 'cave' && !done.cave) out.push('回洞府看看');
  if (act === 'shop' && !done.shop) out.push('上百宝阁');
  if (act === 'fu' && !done.fu) out.push('上符山制符');
  if (act === 'zhen' && !done.zhen) out.push('入阵眼踏位');
  if (act === 'yujian' && !(l.flags && l.flags.r32YujianHint)) out.push('御剑云游');
  if (!out.length && !done[act]) out.push('到此一游');
  return out;
}
function mapSpotFacts(spot) {
  const info = MAP_INFO[spot.act] || { area: placeName(spot), can: '观景 · 进入', who: '—' };
  const todos = mapTodos(spot);
  const here = hereOf();
  const hereName = String(here && here.label || '').replace(/^你在这里 · /, '');
  return { ...info, todos, hereName, hereIs: Math.abs((here.x || 0) - spot.x) < 9 && Math.abs((here.y || 0) - spot.y) < 9 };
}
let lastMapSpotKey = '';
function closeMapSpotCard() {
  const card = document.getElementById('map-spot-card');
  if (card) card.classList.remove('on');
  spotsLayer?.querySelectorAll('.spot.sel').forEach((e) => e.classList.remove('sel'));
  lastMapSpotKey = '';
}
function openMapSpotCard(spot, el) {
  const card = document.getElementById('map-spot-card');
  if (!card) return;
  const f = mapSpotFacts(spot);
  const key = spot.act + '@' + spot.label;
  if (lastMapSpotKey === key && card.classList.contains('on')) { onSpot(spot); return; }
  lastMapSpotKey = key;
  spotsLayer.querySelectorAll('.spot.sel').forEach((e) => e.classList.remove('sel'));
  if (el) el.classList.add('sel');
  card.dataset.act = spot.act || '';
  card.innerHTML = `<button type="button" class="msc-close" data-map-close aria-label="返回舆图">‹ 返回舆图</button>
    <div class="msc-area">${f.area}</div>
    <div class="msc-title">${spot.label}</div>
    <div class="msc-rows">
      <div class="msc-row"><b>当前位置</b><span>${f.hereIs ? '就在此处 · ' : ''}${f.hereName || '宗门'}</span></div>
      <div class="msc-row"><b>可做之事</b><span>${f.can}</span></div>
      <div class="msc-row"><b>谁在</b><span>${f.who}</span></div>
      <div class="msc-row"><b>待办计数</b><span><em class="msc-count">${f.todos.length}</em> 件${f.todos.length ? ` · ${f.todos.slice(0, 2).join(' / ')}` : ''}</span></div>
    </div>
    <div class="msc-acts"><button type="button" class="btn gold" data-map-go>进入 · ${placeName(spot)}</button></div>`;
  card.classList.add('on');
  card.querySelector('[data-map-go]')?.addEventListener('click', (e) => { e.stopPropagation(); closeMapSpotCard(); onSpot(spot); });
  card.querySelector('[data-map-close]')?.addEventListener('click', (e) => { e.stopPropagation(); closeMapSpotCard(); });
}
function hereOf() {
  const h = state.here;
  if (h && Number.isFinite(h.x) && Number.isFinite(h.y) && typeof h.label === 'string' && h.label) {
    return { x: h.x, y: h.y, label: `你在这里 · ${h.label}` };
  }
  return SCENES.map.you;
}
function setHere(s, doSave = true) {
  if (!s || !Number.isFinite(s.x) || !Number.isFinite(s.y)) return;
  const name = placeName(s);
  state.here = { x: s.x, y: s.y, label: name };
  if (doSave) save();
  // 人还在舆图上，标记当场挪过去，不必等下一次重绘
  if (cur === 'map') {
    const me = (youLayer || spotsLayer).querySelector('.you');
    if (me) {
      me.style.left = s.x + '%';
      me.style.top = s.y + '%';
      const lab = me.querySelector('.you-lab');
      if (lab) lab.textContent = `你在这里 · ${name}`;
    }
  }
}
function setHereByScene(id) {
  if (id === 'map') return;
  const s = MAP_SPOTS.find((p) => p.act === id);
  if (s) setHere(s, false);
}

/* ------------------------------- 实机掠影画廊 -------------------------------
 * 把 3D 版灵墟的实机截图（dist-share/assets/pano 下 abyss 系列与 realm8 那批，
 * 经 scripts/process_screenshots.py 裁 UI + 水墨化处理）收进一个可点开的画廊，
 * 既不浪费这批图，也不污染文字版的叙事背景。 */

function openLightbox(url) {
  const ov = document.createElement('div');
  ov.className = 'gal-lightbox';
  ov.innerHTML = `<img src="${url}" alt=""><div class="gal-tip">点击任意处关闭 · Esc</div>`;
  const closeLb = () => {
    ov.remove();
    document.removeEventListener('keydown', onKey);
    document.body.style.overflow = '';
  };
  const onKey = (e) => { if (e.key === 'Escape') closeLb(); };
  ov.addEventListener('click', closeLb);
  document.addEventListener('keydown', onKey);
  document.body.style.overflow = 'hidden';
  document.body.appendChild(ov);
}

/* 图鉴：剧情 CG（按解锁状态）+ 3D 版实机掠影，合成一个常驻入口。
 * CG 随玩家走过的路一张张解锁，没经历的只显示「？」，不剧透。 */
const CG_LIST = [
  { name: 's01_gate', title: '山门 · 只收三人', group: '主线' },
  { name: 's02_broom', title: '扫阶 · 三年', group: '主线' },
  { name: 's03_refuse', title: '推却 · 一桩事', group: '主线' },
  { name: 's04_bigmeet', title: '大比 · 对面', group: '主线' },
  { name: 's05_oldman', title: '旧人 · 一句话', group: '主线' },
  { name: 's06_zhao', title: '赵师兄', group: '主线' },
  { name: 's07_stele', title: '碑 · 一个名字', group: '主线' },
  { name: 's08_chen', title: '陈师弟', group: '主线' },
  { name: 's09_seventh', title: '第七年', group: '主线' },
  { name: 's10_paper', title: '一纸婚书', group: '主线' },
  { name: 's11_book', title: '一本书', group: '主线' },
  { name: 's12_cave', title: '洞里的事', group: '主线' },
  { name: 's13_truth', title: '真相', group: '主线' },
  { name: 's14_night', title: '上台前一夜', group: '主线' },
  { name: 'ch1_coal', title: '炭 · 最后一块', group: '章节' },
  { name: 'ch2_rub', title: '断碑 · 拓一张', group: '章节' },
  { name: 'ch3_boy', title: '石阶 · 谁背谁', group: '章节' },
  { name: 'ch4_tea', title: '台前 · 一碗茶', group: '章节' },
  { name: 'trib_q', title: '渡劫 · 三问', group: '渡劫' },
  { name: 'trib_stage', title: '渡劫 · 登台', group: '渡劫' },
  { name: 'death', title: '大限', group: '终局' },
  { name: 'end_back', title: '结局 · 归山', group: '结局' },
  { name: 'end_nameless', title: '结局 · 无名', group: '结局' },
  { name: 'end_out', title: '结局 · 走出去', group: '结局' },
  { name: 'end_push', title: '结局 · 推上去', group: '结局' },
  { name: 'end_return', title: '结局 · 归来', group: '结局' },
  { name: 'end_stele', title: '结局 · 立碑', group: '结局' },
  { name: 'end_thunder', title: '结局 · 雷劫', group: '结局' },
];

/* R-21 H1：H-03W 的 12 张新景图（jpeg 随包；png 为源图母版不进发布包）不再作场景背景，
   文件保留并在此作为「新景画稿 · 候选」供图鉴/画廊回看（是否转正式 CG/加载页/商店图另由用户过目）。
   后缀单独抽成常量，避免被场景图门禁误判为背景引用。 */
const V3_SUFFIX = '-v3';
const V3_GALLERY = [
  { key: 'gate', title: '山门 · 星夜孤亭' },
  { key: 'sect-map', title: '宗门舆图 · 旧画稿' },
  { key: 'plaza', title: '宗门广场 · 新稿' },
  { key: 'library', title: '藏经阁 · 新稿' },
  { key: 'forest', title: '迷雾森林 · 新稿' },
  { key: 'alchemy', title: '丹房 · 新稿' },
  { key: 'realm', title: '秘境 · 新稿' },
  { key: 'tribulation', title: '渡劫台 · 新稿' },
  { key: 'fu', title: '符山 · 新稿' },
  { key: 'zhen', title: '阵眼 · 新稿' },
  { key: 'shop', title: '百宝阁 · 新稿' },
  { key: 'cave', title: '洞府 · 新稿' },
];

function openCodex() {
  const seen = life.ensure(state).cgSeen || {};
  const groups = {};
  for (const c of CG_LIST) (groups[c.group] || (groups[c.group] = [])).push(c);
  const cgSections = Object.keys(groups).map((g) => {
    const items = groups[g];
    const cells = items.map((c) => {
      if (!seen[c.name]) {
        return `<div class="gal-cell" style="display:flex;align-items:center;justify-content:center;background:rgba(20,24,32,.6);color:rgba(217,211,198,.35);font-size:26px;border:1px solid rgba(201,168,106,.18)" title="尚未经历：${c.title}">？</div>`;
      }
      if (!CG_SHIPPED.has(c.name)) {
        return `<div class="gal-cell cg-cell-pending" style="display:flex;align-items:center;justify-content:center;text-align:center;padding:6px;${CG_INK_BG};color:rgba(232,201,138,.55);font-size:11px;letter-spacing:.12em;border:1px solid rgba(201,168,106,.18)" title="${c.title}">墨迹未成</div>`;
      }
      return `<button class="gal-cell cg-cell" data-cg="${c.name}" title="${c.title}"><img loading="lazy" src="./assets/cg/${c.name}.webp?v=${ASSET_VER}" alt=""></button>`;
    }).join('');
    return `<div style="margin:6px 0 4px">
      <div style="font-family:var(--serif);color:var(--gold-hi);font-size:13px;letter-spacing:.12em;margin:14px 0 8px;opacity:.85">CG · ${g}（${items.filter((c) => seen[c.name]).length}/${items.length}）</div>
      <div class="gal-grid">${cells}</div>
    </div>`;
  }).join('');
  // H-04Y：结局四族 CG（已见 / 未见）——走过的结局才显图，未见只留「未见」与族名，不剧透画面。
  const endSeenCount = ENDING_CG_KEYS.filter((k) => seen[`ending_${k}`]).length;
  const endCells = ENDING_CG_KEYS.map((fam) => {
    const f = ENDING_CGS.families[fam];
    const has = !!seen[`ending_${fam}`];
    const land = endingCgFile(fam, false);
    const portrait = endingCgFile(fam, true);
    if (!has) {
      return `<div class="cg-end-cell is-unseen" data-end-cg="${fam}" title="尚未经历：${f.label}">
        <div class="cg-end-fb"><b>未见</b><i>${f.label}</i></div>
      </div>`;
    }
    if (!land) {
      return `<div class="cg-end-cell is-seen is-fallback" data-end-cg="${fam}" title="${f.label}">
        <div class="cg-end-fb"><b>${f.label}</b><i>图像暂缺</i></div>
        <span class="cg-end-badge">已见</span>
      </div>`;
    }
    return `<button type="button" class="cg-end-cell is-seen" data-end-cg="${fam}" data-cg-src="${land}?v=${ASSET_VER}" data-cg-portrait="${portrait}?v=${ASSET_VER}" title="${f.label}" aria-label="已见 · ${f.label}">
      <div class="cg-end-fb"><b>${f.label}</b><i>图像暂缺</i></div>
      <picture>
        <source media="(max-width: 640px)" srcset="${endingCgSrcset(fam, true)}" sizes="50vw">
        <img src="${land}?v=${ASSET_VER}" srcset="${endingCgSrcset(fam, false)}" sizes="(max-width: 640px) 50vw, 260px" alt="${attrEsc(f.label)}" loading="lazy" decoding="async" onerror="var p=this.closest('picture');if(p)p.remove();">
      </picture>
      <span class="cg-end-badge">已见</span>
    </button>`;
  }).join('');
  const familyLegend = `<div class="end-cg-legend">${ENDING_CG_KEYS.map((fam) => {
    const names = life.ENDING_ORDER
      .filter((k) => ENDING_FAMILY[k] === fam)
      .map((k) => (life.ENDING_GUIDE[k] && life.ENDING_GUIDE[k].name) || k)
      .join(' · ');
    return `<span><b>${attrEsc(ENDING_CGS.families[fam].label)}</b>${attrEsc(names)}</span>`;
  }).join('')}</div>`;
  const endingCgSection = `<div style="margin:6px 0 4px">
    <div style="font-family:var(--serif);color:var(--gold-hi);font-size:13px;letter-spacing:.12em;margin:14px 0 8px;opacity:.85">CG · 结局四族（已见 ${endSeenCount}/${ENDING_CG_KEYS.length}）</div>
    <div class="end-cg-grid">${endCells}</div>
    ${familyLegend}
  </div>`;
  // W7-CLEAN：瘦身包当前不带 assets/pano 实机掠影（GALLERY 66 张在 clone/dist 中无文件）。
  // 未随包的文件不再发请求，保留占位格与标题；后续把图放回 public/assets/pano 并登记到
  // GALLERY_SHIPPED 即恢复真实缩略图。
  const GALLERY_SHIPPED = new Set();
  const galCells = GALLERY.map((n) => (GALLERY_SHIPPED.has(n)
    ? `<button class="gal-cell" data-img="${n}"><img loading="lazy" src="./assets/pano/${n}" alt=""></button>`
    : `<div class="gal-cell gal-pending" title="${attrEsc(n)}" style="display:flex;align-items:center;justify-content:center;text-align:center;padding:6px;${CG_INK_BG};color:rgba(232,201,138,.45);font-size:10px;border:1px solid rgba(201,168,106,.15)">${attrEsc(n)}</div>`)).join('');
  const v3Cells = V3_GALLERY.map((c) => `<button class="gal-cell" data-v3="${attrEsc(c.key)}" title="${attrEsc(c.title)}"><img loading="lazy" src="${SCENE_DIR}${attrEsc(c.key)}${V3_SUFFIX}.jpg?v=${ASSET_VER}" alt="${attrEsc(c.title)}" onerror="this.onerror=null;this.src='${SCENE_DIR}${attrEsc(c.key)}${V3_SUFFIX}.webp?v=${ASSET_VER}'"></button>`).join('');
  const v3Section = `<div style="margin:6px 0 4px">
    <div style="font-family:var(--serif);color:var(--gold-hi);font-size:13px;letter-spacing:.12em;margin:14px 0 8px;opacity:.85">新景画稿 · H-03 候选（不进场景背景）</div>
    <div class="panel-text" style="opacity:.55;margin:-4px 0 8px;font-size:12px">这 12 张新景图作画廊/事件 CG/加载页/商店图候选保留，可点开查看；主流程背景仍用旧图。</div>
    <div class="gal-grid">${v3Cells}</div>
  </div>`;
  panelRoot.innerHTML = `<div class="panel wide">
    <div class="panel-title">图鉴 · CG 与实机掠影</div>
    <div class="panel-text" style="opacity:.6;margin:-6px 0 14px">左：剧情 CG，随你走过的路一张张解锁；右：3D 版灵墟的实机画面（与文字版并非同一世界，却同一条修行路）。跨世收集在「百册」里，点下面可直达。</div>
    <button class="btn ghost" data-open-codexbook style="margin-bottom:12px">翻百册 · 跨世图鉴（人 / 妖 / 方术 / 新玩法）</button>
    ${endingCgSection}
    ${cgSections}
    ${v3Section}
    <div style="margin:6px 0 4px">
      <div style="font-family:var(--serif);color:var(--gold-hi);font-size:13px;letter-spacing:.12em;margin:14px 0 8px;opacity:.85">实机掠影 · 灵墟 3D 世界（${GALLERY.length} 张）</div>
      <div class="gal-grid">${galCells}</div>
    </div>
    <button class="btn ghost" data-close>收起（Esc）</button>
  </div>`;
  panelRoot.classList.add('open');
  panelRoot.querySelector('[data-open-codexbook]')?.addEventListener('click', () => openPanel('codex'));
  panelRoot.querySelector('[data-close]').addEventListener('click', closePanel);
  panelRoot.querySelectorAll('.cg-cell').forEach((b) =>
    b.addEventListener('click', () => openLightbox(`./assets/cg/${b.dataset.cg}.webp?v=${ASSET_VER}`))
  );
  panelRoot.querySelectorAll('.cg-end-cell.is-seen[data-cg-src]').forEach((b) =>
    b.addEventListener('click', () => {
      const url = (window.innerWidth <= 640 && b.dataset.cgPortrait) || b.dataset.cgSrc;
      if (url) openLightbox(url);
    })
  );
  panelRoot.querySelectorAll('[data-img]').forEach((b) =>
    b.addEventListener('click', () => openLightbox(`./assets/pano/${b.dataset.img}`))
  );
  panelRoot.querySelectorAll('[data-v3]').forEach((b) =>
    b.addEventListener('click', () => {
      const img = b.querySelector('img');
      openLightbox(img?.currentSrc || `${SCENE_DIR}${b.dataset.v3}${V3_SUFFIX}.jpg?v=${ASSET_VER}`);
    })
  );
}

/* ------------------------------- 场景渲染 ------------------------------- */
/* 首次进入每个场景时的一句环境旁白：只为氛围，不动任何逻辑 */
const SCENE_INTRO = {
  gate: '山门石阶没入雾里。你抬头，只剩一个「墟」字还在匾上。',
  map: '云雾散开一线，宗门尽收眼底——这是你往后要走过许多遍的地方。',
  plaza: '广场上人不多。测灵石静静卧在正中，像在等下一双手。',
  library: '阁里很静，只有纸页和尘。一排排架子上，是经，也是别人没走完的路。',
  forest: '林子里的雾浓得化不开。你听见深处有动静，分不清是兽，还是别的。',
  alchemy: '丹房里一股药香混着炭味。炉火明明灭灭，像在数着谁的火候。',
  sword: '剑冢的风很冷。千百柄剑插在土里，锈的锈，断的断，都在等一个能拔它们的人。',
  realm: '秘境的门半开着。门后是另一重天地，进去的人，未必都回得来。',
  tribulation: '渡劫台上空荡荡的。台面被雷劈得发黑，石上像还留着前人渡劫时的余温。',
  fu: '朱砂崖上风很大。崖壁上星星点点的朱砂，像谁随手画下的符。',
  zhen: '旧阵窟里凉气逼人。地上的阵纹半明半灭，像还没散尽的一口气。',
  shop: '百宝阁里琳琅满目，丹符器药摆了一架又一架。守柜的执事抬了下眼皮。',
  cave: '这是你的洞府。不大，但关上门，山外的事就暂时与你无关了。',
};
const introShown = new Set();

/* 同一张图，二十岁和两百岁不该是同一种天气。
 * 不换素材，只给场景底图加一层色：年轻时清亮，越往后越淡、越冷，
 * 临终那几年几乎褪成灰。跨档时说一句，一世最多四句。 */
let lastAgeBand = '';
function ageTint() {
  const y = life.ensure(state).year || 16;
  const left = life.yearsLeft(state);
  if (left <= 12) return {
    band: 'dying', filter: 'grayscale(.4) brightness(.72) contrast(1.08)',
    line: '天色比往年暗。你抬头看了一会儿，没看出是什么时辰。',
  };
  if (y >= 500) return {
    band: 'old', filter: 'saturate(.68) sepia(.14) brightness(.88)',
    line: '山上还是那座山。你已经不数石阶了。',
  };
  if (y >= 200) return {
    band: 'mid', filter: 'saturate(.84) sepia(.07) brightness(.95)',
    line: '雾比从前薄了些。也许时候不同，也许是你看得久了。',
  };
  if (y >= 60) return { band: 'grown', filter: 'saturate(.95)', line: '' };
  return { band: 'young', filter: 'saturate(1.08) brightness(1.05)', line: '' };
}
/* 窄屏（390 宽实测）舆图木牌按百分比落点，靠左右边缘的牌子会被切到屏幕外。
   渲染完量一次实际矩形，把越界的那块推回视口内——只挪位置，不动字号和落点。 */
let clampTimer = 0;
function clampSpotLabels() {
  if (!spotsLayer) return;
  const vw = document.documentElement.clientWidth || innerWidth;
  const pad = 10;
  // 顶部 HUD 按钮行和左上人物卡会盖住舆图上的木牌，被盖住的那块点不到；
  // 开场/首局遮罩期间这些块仍占着同一位置，也先让开，免得遮罩退场后仍压着木牌
  const blockers = [];
  for (const id of ['hud-btns', 'vitalcard', 'vc-res']) {
    const b = document.getElementById(id);
    if (!b) continue;
    const r = b.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) blockers.push(r);
  }
  const dockEl = document.getElementById('map-dock');
  const dockTop = dockEl && !dockEl.hidden ? dockEl.getBoundingClientRect().top : null;
  // 左侧人物栏展开时压住舆图边缘的热点（1440×900 下的「外围迷雾森林」）：
  // 用栏宽当右边界，不依赖过渡中的 transform；栏收起后下一轮复位。
  const railEl = document.getElementById('people-rail');
  const railOpen = !!(railEl && !document.body.classList.contains('rail-closed') &&
    !document.body.classList.contains('embed'));
  const railBox = railOpen ? railEl.getBoundingClientRect() : null;
  const railRight = railOpen ? Math.max(railEl.offsetWidth, railBox.right) : 0;
  const placed = [];
  for (const el of spotsLayer.querySelectorAll('.spot')) {
    if (el.style.display === 'none') continue;
    const lab = el.querySelector('.lab');
    if (!lab) continue;
    el.style.marginLeft = '';
    el.style.marginTop = '';
    lab.style.marginLeft = '';
    // 被 HUD / 人物卡压住的，整块下移到它们下面（只动窄屏会撞上的那几块）
    for (const b of blockers) {
      const r = el.getBoundingClientRect();
      if (!(r.left < b.right && r.right > b.left && r.top < b.bottom && r.bottom > b.top)) continue;
      const dy = Math.round(b.bottom + 6 - r.top);
      if (dy > 0) el.style.marginTop = `${Math.round((parseFloat(el.style.marginTop) || 0) + dy)}px`;
    }
    // 被底栏压住的：往上让。让上去撞到已经摆好的木牌就继续往上，最多让三次。
    if (dockTop != null) {
      for (let i = 0; i < 3; i++) {
        const r = el.getBoundingClientRect();
        if (r.bottom <= dockTop - 6) break;
        let dy = dockTop - 6 - r.bottom;
        const top = r.top + dy;
        const hit = placed.find((p) => r.left < p.right && r.right > p.left && top < p.bottom && top + r.height > p.top);
        if (hit) dy = hit.top - 6 - r.bottom;
        if (dy >= 0) break;
        el.style.marginTop = `${Math.round((parseFloat(el.style.marginTop) || 0) + dy)}px`;
      }
    }
    // 被左侧人物栏压住的：整块往右让开，不改变原来的落点
    if (railRight) {
      const r = el.getBoundingClientRect();
      if (r.left < railRight && r.right > 0 && r.top < railBox.bottom && r.bottom > railBox.top) {
        const dx = Math.round(railRight + 8 - r.left);
        if (el.classList.contains('plaque')) {
          el.style.marginLeft = `${Math.round((parseFloat(el.style.marginLeft) || 0) + dx)}px`;
        } else {
          lab.style.marginLeft = `${Math.round((parseFloat(lab.style.marginLeft) || 0) + dx)}px`;
        }
      }
    }
    placed.push(el.getBoundingClientRect());
    const r = lab.getBoundingClientRect();
    if (!r.width) continue;
    let dx = 0;
    if (r.left < pad) dx = pad - r.left;
    else if (r.right > vw - pad) dx = vw - pad - r.right;
    if (!dx) continue;
    // 木牌本身就是整块按钮，挪按钮；圆点类只挪地名，别把圆点从落点上拽走
    if (el.classList.contains('plaque')) el.style.marginLeft = `${Math.round(dx)}px`;
    else lab.style.marginLeft = `${Math.round(dx)}px`;
  }
}
addEventListener('resize', () => {
  clearTimeout(clampTimer);
  clampTimer = setTimeout(clampSpotLabels, 120);
});
stage?.addEventListener('click', (e) => {
  if (cur !== 'map') return;
  if (e.target.closest && e.target.closest('.spot,#map-spot-card')) return;
  closeMapSpotCard();
});

/* quiet：只是给 ?panel= 铺一层背景（人是从全景页点案前过来的），
   不算「又去了一次」，别白送心事进度、别重复记机缘、也别弹一遍场景闲笔。 */
function renderScene(id, quiet = false) {
  const sc = SCENES[id];
  if (!sc) return;
  cur = id;
  updateLifeGoalBar();
  // 刷新续玩：人在哪一页就记哪一页；换场景时，上一张没结算的卡已经不算了。
  if (!quiet) writeSession({ scene: id, card: '' });
  // 舆图上多一层会走的雾：热点才像从画里浮出来，不是贴在画上
  document.body.classList.toggle('on-map', id === 'map');
  if (id === 'map') document.body.classList.remove('opening'); // R-32：舆图入口不再被开场遮罩把热点一并压黑
  if (id !== 'map') closeMapSpotCard();
  setHereByScene(id);
  if (!quiet) {
    // 去过哪儿都算数：心事里"再去一次某处"靠这条记账
    life.mindDo(state, 'visit_' + id, 1);
    // 机缘只在你到过的地方发生：符师在藏经阁、丹师在丹房、阵师在剑冢/秘境
    life.touch(state, id);
    save();
  }
  const back = document.getElementById('back-map');
  if (back) back.hidden = id === 'map';
  const dock = document.getElementById('map-dock');
  if (dock) {
    dock.hidden = id !== 'map';
    if (id === 'map') updateDock();
  }
  pushTarget = 0;
  pushZ = 0;
  // W7-B5：换景改由 playSceneTransition 的墨迹到站盖住，这里立即落 DOM，
  // 不再先压暗 #bg 再等 260ms（旧「盖黑再淡出」观感）。
  // W7-C4：减少动效时不过场——这里本身不再挂 .fading、不等 260ms，直接换好这一屏。
  stage.classList.remove('fading');
  {
    const tint = ageTint();
    bg.style.filter = tint.filter;
    if (tint.band !== lastAgeBand) {
      lastAgeBand = tint.band;
      if (tint.line) toast(tint.line);
    }
    spotsLayer.innerHTML = '';
    spotsLayer.dataset.scene = id || '';
    if (youLayer) youLayer.innerHTML = '';
    // H-03W：先由 #bg 的渐变占位兜底，新图解码完再淡入；
    // 新图失败 → 旧图兜底 → 还失败才落占位页，绝不甩一片黑。
    loadSceneBg(id, sc);
    const spotEls = [];
    for (const s of sc.spots) {
      if (PORTAL_2D && s.act === 'backhill') continue;
      const el = document.createElement('button');
      const isEgg = s.act === 'look';
      // labRight：靠左上的人物卡会压住地名，这类点把牌子甩到右边
      el.className = 'spot' + (s.plaque ? ' plaque' : '') + (isEgg ? ' egg' : '') + (s.labRight ? ' lab-right' : '');
      if (isEgg && observe.seenAt(state, s.id || `look_${s.label || '某处'}`)) el.classList.add('seen');
      if (state.done[s.act]) el.classList.add('done');
      el.style.left = s.x + '%';
      el.style.top = s.y + '%';
      // 一个一个亮起来，别让整张图同时闪一片光
      el.style.animationDelay = `${Math.min(spotEls.length * 90, 480)}ms`;
      if (id === 'map') {
        const f = mapSpotFacts(s);
        el.dataset.act = s.act || '';
        el.dataset.region = f.area;
        el.setAttribute('aria-label', `${s.label}：${f.area}；可做：${f.can}；谁在：${f.who}；待办 ${f.todos.length} 件`);
        el.innerHTML = `<span class="dot"></span><span class="lab">${s.label}<span class="spot-badge" title="待办">${f.todos.length}</span></span><span class="spot-tip" aria-hidden="true"><b>${f.area}</b><i>可做：${f.can}</i><i>谁在：${f.who}</i><i>待办：${f.todos.length} 件</i></span>`;
        el.addEventListener('click', (e) => {
          e.stopPropagation();
          openMapSpotCard(s, el);
        });
      } else {
        el.innerHTML = `<span class="dot"></span><span class="lab">${s.label}</span>`;
        el.addEventListener('click', (e) => {
          e.stopPropagation();
          onSpot(s);
        });
      }
      el.addEventListener('mouseenter', () => promptEl.classList.add('show'));
      el.addEventListener('mouseleave', () => promptEl.classList.remove('show'));
      spotsLayer.appendChild(el);
      spotEls.push(el);
    }
    // 舆图上的「你在这里」：跟着上一处落脚点走，不再钉死在宗门大门
    if (sc.you) {
      const here = hereOf();
      // 人就站在某个点上时，不再另起一个"你在这里"去压住它：
      // 直接把那个点标成"你在这里"，省得一地两个标签互相盖。
      let sitting = null;
      sc.spots.forEach((sp, i) => {
        if (sitting) return;
        if (spotEls[i] && spotEls[i].style.display === 'none') return;
        const d = Math.hypot(sp.x - here.x, sp.y - here.y);
        if (d <= 9) sitting = { sp, el: spotEls[i] };
      });
      if (sitting && sitting.el) {
        const el = sitting.el;
        el.classList.add('here');
        const lab = el.querySelector('.lab');
        if (lab) {
          if (id === 'map') {
            const n = mapTodos(sitting.sp).length;
            lab.innerHTML = `${sitting.sp.label}<span class="spot-badge" title="待办">${n}</span>`;
            el.title = '你在这里';
          } else lab.textContent = `${sitting.sp.label}（你在这里）`;
        }
      } else {
        const me = document.createElement('div');
        me.className = 'you';
        me.style.left = here.x + '%';
        me.style.top = here.y + '%';
        me.innerHTML = '<span class="you-ring"></span><span class="you-dot"></span><span class="you-lab"></span>';
        me.querySelector('.you-lab').textContent = here.label;
        (youLayer || spotsLayer).appendChild(me);
      }
    }
    stage.classList.remove('fading');
    syncHud();
    // 牌子宽度要等字体和布局都落定；先排一帧，再跟着字体加载补一次
    requestAnimationFrame(clampSpotLabels);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(clampSpotLabels).catch(() => {});
    // 第一眼那三秒里，人物栏和旁白都先让开：画面上只留那一句引子
    if (!quiet && !document.body.classList.contains('opening') && !document.body.classList.contains('first-run')) {
      showMindCall(id);
      if (SCENE_INTRO[id] && !introShown.has(id)) {
        introShown.add(id);
        toast(SCENE_INTRO[id]);
      }
    }
    // 首帧渲染完成 → 记账并收加载页；不是计时器推进，而是这一帧真的画完。
    if (!bootUiReady) requestAnimationFrame(() => requestAnimationFrame(bootUiDone));
  }
}

/* R-21 H1：场景背景异步换图（旧图直出）。占位渐变立刻可见，图好了再淡入；
   失败按 img → oldImg（同为旧图）→ 占位 三级回退。 */
function loadSceneBg(id, sc) {
  const meta = sceneArtMeta(sc);
  const tok = ++bgLoadTok;
  if (!bgImg || !meta.src) {
    if (bgImg) {
      bgImg.classList.remove('ready');
      bgImg.removeAttribute('src');
      bgImg.removeAttribute('srcset');
    }
    bg.classList.add('empty');
    showPlaceholder(id);
    bootArtDone();
    return;
  }
  bg.classList.add('empty');
  bgImg.classList.remove('ready');
  delete bgImg.dataset.triedFallback;
  bgImg.onload = () => {
    if (tok !== bgLoadTok) return;
    bgImg.classList.add('ready');
    bg.classList.remove('empty');
    const ph = spotsLayer.querySelector('.placeholder');
    if (ph) ph.remove();
    bootArtDone();
  };
  bgImg.onerror = () => {
    if (tok !== bgLoadTok) return;
    if (meta.fallback && !bgImg.dataset.triedFallback) {
      bgImg.dataset.triedFallback = '1';
      bgImg.removeAttribute('srcset');
      bgImg.removeAttribute('sizes');
      bgImg.src = meta.fallback;
      return;
    }
    bgImg.onerror = null;
    bgImg.removeAttribute('src');
    bgImg.removeAttribute('srcset');
    bgImg.classList.remove('ready');
    bg.classList.add('empty');
    showPlaceholder(id);
    bootArtDone();
  };
  if (meta.srcset) {
    bgImg.srcset = meta.srcset;
    bgImg.sizes = '100vw';
    bgImg.src = meta.src;
  } else {
    bgImg.removeAttribute('srcset');
    bgImg.removeAttribute('sizes');
    bgImg.src = meta.src;
  }
  if (bgImg.complete && bgImg.naturalWidth) {
    bgImg.classList.add('ready');
    bg.classList.remove('empty');
    bootArtDone();
  }
}

/* 面板里的场景横图（洞府 / 闭关）：只占 130–140px 高。
   R-21 H1：统一回旧图（洞府旧图 / 因果账面板用旧藏经阁 / 渡劫台面板用旧渡劫台）。 */
const PANEL_ART = {
  cave: { img: './assets/pano/cave.jpg' },
  // keyart B/C：分别用在「因果账（残卷命簿）」与「渡劫台（孤峰）」面板头图。
  'keyart-b': { img: './assets/pano/library.jpg' },
  'keyart-c': { img: './assets/scenes/tribulation.jpg' },
};
function panelBanner(key, height = 132, pos = '50% 50%') {
  const sc = SCENES[key] || PANEL_ART[key];
  if (!sc) return '';
  const meta = sceneArtMeta(sc);
  const srcset = meta.thumbSet ? ` srcset="${meta.thumbSet}" sizes="(max-width: 640px) 90vw, 520px"` : '';
  const fb = meta.fallback ? ` data-fb="${meta.fallback}"` : '';
  return `<div class="panel-art" style="margin:0 0 10px;border-radius:10px;overflow:hidden;height:${height}px;background:radial-gradient(ellipse at 50% 40%,#14202a,#070b10 78%)">
    <img src="${meta.thumb}?v=${ASSET_VER}"${srcset} alt="" loading="lazy" decoding="async"${fb}
      style="width:100%;height:100%;object-fit:cover;object-position:${pos};display:block;opacity:.92"
      onerror="var f=this.dataset.fb;if(f&&this.src.indexOf(f)<0){this.removeAttribute('srcset');this.src=f+'?v=${ASSET_VER}';}else{this.onerror=null;this.style.display='none';}">
  </div>`;
}

/* 场景图还没落笔：别甩一片黑，也别把「待生成」三个字怼到玩家脸上。
 * 一层淡墨远山，配这个场景本来就有的一句闲笔——图没来，气氛先在。 */
function showPlaceholder(id) {
  if (spotsLayer.querySelector('.placeholder')) return; // 两条加载路径都会调，别叠两层
  const sc = SCENES[id];
  const t = document.createElement('div');
  t.className = 'placeholder';
  t.style.background = [
    'radial-gradient(120% 72% at 50% 112%, rgba(201,168,106,.11), transparent 62%)',
    'radial-gradient(64% 46% at 16% 92%, rgba(9,14,17,.62), transparent 72%)',
    'radial-gradient(58% 40% at 84% 96%, rgba(9,14,17,.55), transparent 72%)',
    'linear-gradient(174deg, #0e1519 0%, #1b262a 46%, #2c3639 100%)',
  ].join(',');
  t.innerHTML = `
    <div style="position:absolute;left:8%;right:8%;bottom:0;height:26%;
      background:linear-gradient(to top, rgba(7,11,13,.78), transparent);
      clip-path:polygon(0 100%,0 62%,14% 44%,28% 58%,43% 22%,58% 50%,72% 34%,88% 60%,100% 40%,100% 100%);
      pointer-events:none"></div>
    <div class="ph-title" style="position:relative">${sc.name}</div>
    <div class="ph-text" style="position:relative;max-width:26em;line-height:2.2;letter-spacing:.1em;opacity:.82">
      ${SCENE_INTRO[id] || '这一处还没画。'}
    </div>
    <div class="ph-sub" style="position:relative;margin-top:6px">这一处的景致还在路上，先看看舆图上的别处。</div>`;
  spotsLayer.appendChild(t);
}

/* 资源版本：换图时手动 +1，平时保持固定，别让每次点击都把 1MB 大图重新下一遍 */
const ASSET_VER = 14;

/* 探一张图在不在：先按版本号取；万一失败，换一个缓存键再试一次。
   /assets/* 在线上缓存 7 天，早先某次 404 会被浏览器记住，网络抖一下也会误判。
   不给第二次机会，一次探测失败就退回占位页，玩家会觉得「地点点不进去」。 */
function probeImage(src, onOk, onFail) {
  const first = new Image();
  first.onload = onOk;
  first.onerror = () => {
    const retry = new Image();
    retry.onload = onOk;
    retry.onerror = onFail;
    retry.src = `${src}${src.includes('?') ? '&' : '?'}r=${Date.now()}`;
  };
  first.src = src;
}

/* 有全景图（assets/pano/<id>.jpg，2:1）就进全景页，没有就退回平面场景 */
function tryPano(id, fallback) {
  probeImage(
    `./assets/pano/${id}.jpg?v=${ASSET_VER}`,
    () => { save(); location.href = `./panorama.html?pano=${encodeURIComponent(id)}`; },
    fallback
  );
}

/* 有平面场景图就进那个场景，没有就直接弹面板 */
function tryScene(id, fallback) {
  const meta = SCENES[id] ? sceneArtMeta(SCENES[id]) : null;
  if (!meta || !meta.src) { fallback(); return; }
  const src = `${meta.src}${meta.src.includes('?') ? '&' : '?'}v=${ASSET_VER}`;
  probeImage(
    src,
    () => fogTo(id, SCENES[id]?.name || ''),
    () => {
      if (meta.fallback) {
        probeImage(`${meta.fallback}?v=${ASSET_VER}`, () => fogTo(id, SCENES[id]?.name || ''), fallback);
      } else fallback();
    }
  );
}

/* 点一个地方，先把那块图推近，再开面板——不是弹菜单，是走过去 */
function pushTo(s, fn) {
  if (bg && s && s.x != null) {
    bg.style.transformOrigin = `${s.x}% ${s.y}%`;
    originReset = false;
    pushTarget = 0.09;
  }
  setTimeout(fn, 420);
}
function pullBack() {
  pushTarget = 0;
  originReset = true;
}

function onSpot(s, noFate) {
  if (s.act === 'look') {
    const r = observe.see(state, s.id || `look_${s.label || '某处'}`, s.label);
    save();
    if (r.first) {
      // 彩蛋：石缝里偶尔真能滚出几枚灵石
      let egg = '';
      if (Math.random() < 0.15) {
        const n = 2 + Math.floor(Math.random() * 5);
        life.addLingshi(state, n);
        life.log(state, 'deed', `你在${s.label.split(' · ')[0]}的缝里抠出 ${n} 枚灵石。`);
        egg = `\n石缝里还滚出 ${n} 枚灵石。`;
      }
      syncHud();
      try {
        spotsLayer.querySelectorAll('.spot.egg').forEach((el) => {
          if (String(el.textContent).indexOf(s.label) >= 0) el.classList.add('seen');
        });
      } catch { /* 没有 DOM 环境就跳过 */ }
      toast(`${s.text || '你多看了两眼。'}${egg}\n（${r.notes.join(' · ')}）`);
    } else toast(s.text || '你多看了两眼。');
    return;
  }
  // 平面图只是没图时的落脚处：全景都在 panorama.html 里，随时能转一圈
  if (s.act === 'lookAround') {
    tryPano(cur, () => toast('这一处的全景还没生成。'));
    return;
  }
  // 舆图上的点大多不穿雾（直接进全景或开面板），机缘也就永远轮不到——进门之前先抽一次
  if (!noFate) {
    const dest = s.act === 'readlib' ? 'library' : s.act === 'listen' ? 'forest' : s.act;
    if (SCENES[dest]) {
      const fate = craft.drawPathCard(state, dest);
      if (fate) {
        save();
        showEventCard(fate, () => {
          syncHud();
          if (life.isDead(state)) return showDeath();
          onSpot(s, true);
        });
        return;
      }
    }
  }
  // 从舆图上点了个地方，人就算动身了：标记当场挪过去，回来不会再钉在山门
  if (cur === 'map' && Number.isFinite(s.x)) setHere(s);
  if (s.act === 'enterSect') {
    fogTo('map', '宗门 · 云深不知处');
    return;
  }
  // 从舆图出宗门：回到山门全景（能环视、能点石灯），不再落到平面图
  if (s.act === 'backgate') {
    save();
    location.href = './panorama.html?pano=gate&nointro=1';
    return;
  }
  if (s.act === 'plaza') {
    tryPano('plaza', () => tryScene('plaza', () => {})); // R-31 A-09：只带到广场，不自动弹测灵面板
    return;
  }
  if (s.act === 'library' || s.act === 'forest') {
    tryPano(s.act, () => fogTo(s.act, SCENES[s.act]?.name || ''));
    return;
  }
  // 符山 / 阵眼 / 百宝阁也是 2:1 全景：从舆图过去先环视，全景里点案前才开面板。
  // 已经站在平面场景里时（?scene=… 或全景缺失的兜底），案前照旧直接开面板，不再绕一圈。
  if (s.act === 'fu' || s.act === 'zhen' || s.act === 'shop') {
    if (cur === 'map') tryPano(s.act, () => fogTo(s.act, SCENES[s.act]?.name || ''));
    else pushTo(s, () => openPanel(s.act));
    return;
  }
  if (s.act === 'drawfu') {
    pushTo(s, () => openPanel('fu'));
    return;
  }
  if (s.act === 'setzhen') {
    pushTo(s, () => openPanel('zhen'));
    return;
  }
  if (s.act === 'dsl') {
    pushTo(s, () => openPanel('dsl'));
    return;
  }
  // 凡是画了全景的地点，一律先进全景：全景里再点具体的东西
  if (s.act === 'sword' || s.act === 'alchemy' || s.act === 'tribulation' || s.act === 'cave') {
    tryPano(s.act, () => pushTo(s, () => openPanel(s.act)));
    return;
  }
  if (s.act === 'readlib') {
    pushTo(s, () => openPanel('library'));
    return;
  }
  if (s.act === 'listen') {
    pushTo(s, () => openPanel('forest'));
    return;
  }
  // 后山三界门径：从这里直接进 3D 枢纽，不必先绕进秘境面板
  if (s.act === 'backhill') {
    openBackhill(true);
    return;
  }
  // J-01 御剑云游：舆图上的明确入口；落地后把见闻与奖励带回主游戏。
  if (s.act === 'yujian') {
    openYujian('scenes');
    return;
  }
  // 后山：甲子开窗时，潮汐与宗门常设试炼是两条路；窗闭着只走得成后者
  if (s.act === 'realm') {
    const jz = life.jiaziInfo(state);
    if (jz.open && !jz.entered) {
      pushTo(s, () => openPanel('jiazi'));
      return;
    }
    tryPano('realm', () => pushTo(s, () => openPanel('realm')));
    return;
  }
  pushTo(s, () => openPanel(s.act));
}

/* 穿雾转场：白雾从脚底涌起盖满屏幕 → 换场景 → 雾散 */
let fogBusy = false;
document.addEventListener('click', async (e) => {
  if (cardDuelOpen()) return;
  const actBtn = e.target.closest && e.target.closest('#dock-actions [data-action]');
  if (actBtn) {
    e.preventDefault();
    if (panelRoot.classList.contains('open')) return;
    openAnnualAction(actBtn.dataset.action);
    return;
  }
  const cardsBtn = e.target.closest && e.target.closest('#dock-cards');
  if (cardsBtn) {
    e.preventDefault();
    if (panelRoot.classList.contains('open')) return;
    /* R-35 T3：首次点「今年怎么过」只飘一句提示，不弹窗、不拦路。 */
    try { if (!localStorage.getItem('lingxu.r35.annualHint.v1')) { localStorage.setItem('lingxu.r35.annualHint.v1', '1'); toast('今年怎么过：点一张行动卡，右下签条确认；拿不准就点「再想想」。', 3200); } } catch { /* 隐私模式忽略 */ }
    openAnnualCards();
    return;
  }
  const b = e.target.closest && e.target.closest('#back-map');
  if (!b) return;
  e.preventDefault();
  if (EMBED) { notifyEmbedClose(); return; }
  if (cur !== 'map') fogTo('map', '宗门 · 舆图');
});

/* 非舆图场景里「取消/返回」回舆图：面板 / 事件卡 / 转场 / 开场动画开着时先让它们自己收，别抢 */
document.addEventListener('keydown', (e) => {
  if (EMBED) return; // 嵌在全景里的账本：取消键由面板自己收，或交给父页收覆盖层
  if (keyActionOf(e) !== 'cancel' || cardDuelOpen() || battleActive() || fogBusy) return;
  if (panelRoot.classList.contains('open')) return;
  if (document.querySelector('.moment')) return;
  if (cur !== 'map') fogTo('map', '宗门 · 舆图');
});

function fogTo(targetId, tip, skipEvent) {
  sfx('fog');
  if (fogBusy) return;
  // 死了就是死了：别再往别处走
  if (life.isDead(state)) return showDeath();
  // 路上会遇到人。事件卡插在转场里，不打断地点本身
  // 三途的师承机缘先于一切随机：命来了，就不是巧合
  if (!skipEvent) {
    // 十年回头看一次：不必每年都提醒，人是在某个转弯处才发现十年过去了
    const dc = life.takeDecade(state);
    if (dc) {
      save();
      showDecadeCard(dc, () => {
        syncHud();
        fogTo(targetId, tip, skipEvent);
      });
      return;
    }
    const fate = craft.drawPathCard(state, targetId);
    if (fate) {
      save();
      showEventCard(
        fate,
        () => {
          syncHud();
          if (life.isDead(state)) return showDeath();
          fogTo(targetId, tip, true);
        },
        () => fogTo(targetId, tip, true)
      );
      return;
    }
    // 徒弟那边有事，先于路上一切
    const dsCard = sect.drawDiscipleCard(state);
    if (dsCard) {
      save();
      showEventCard(
        dsCard,
        () => {
          syncHud();
          if (life.isDead(state)) return showDeath();
          fogTo(targetId, tip, true);
        },
        () => fogTo(targetId, tip, true)
      );
      return;
    }
    // 路上本身也可能有事：遇袭、拾遗。不挂在地点底下
    const road = drawRoad(state) || life.drawRoadEncounter(state);
    if (road) {
      save();
      showEventCard(
        road,
        () => {
          syncHud();
          if (life.isDead(state)) return showDeath();
          fogTo(targetId, tip, true);
        },
        () => fogTo(targetId, tip, true)
      );
      return;
    }
    const card = life.drawEvent(state, targetId);
    if (card) {
      save();
      showEventCard(
        card,
        () => {
          syncHud();
          if (life.isDead(state)) return showDeath();
          fogTo(targetId, tip, true);
        },
        () => fogTo(targetId, tip, true)
      );
      return;
    }
  }
  fogBusy = true;
  if (tip) toastText(tip);
  // W7-B5：到站墨迹换景（目的地场景图 + 地名题字），0.76s / 轻量 0.30s /
  // 减少动效 0ms；点击或按键立即跳过，不挡键盘、不超过 1.2s 卡面上限。
  // W7-C4：减少动效时 playSceneTransition 直接 onSwap/onDone，过场不演但换图照走。
  const sc = SCENES[targetId] || {};
  const meta = sceneArtMeta(sc);
  const mode = detectMode();
  const destName = sc.name || tip || '';
  playSceneTransition({
    name: destName,
    sub: sc.sub || '',
    kicker: (tip && tip !== destName) ? tip : '灵墟 · 换景',
    img: meta.src || '',
    srcset: meta.srcset || '',
    ink: '#10202a',
    lite: mode.lite,
    reduced: mode.reduced,
    onSwap: () => {
      renderScene(targetId);
    },
    onDone: () => {
      fogEl?.classList.remove('in');
      fogBusy = false;
    },
  });
}
function toastText(msg) {
  promptEl.textContent = msg;
  promptEl.classList.add('show');
  setTimeout(() => promptEl.classList.remove('show'), 2600);
}

/* ------------------------------- 面板 ------------------------------- */
/* 把欠下的主线节点补完；一次最多补两张，免得一口气看十几张十几岁的回忆 */
function drainStory(done, shown = 0) {
  const beat = life.nextBeat(state);
  if (!beat) return done && done();
  if (shown >= 2) {
    toast('还有些旧事没说完。下次出关，或者再回来上台，接着讲。');
    return done && done();
  }
  const l = life.ensure(state);
  l.story.seen[beat.id] = 1;
  l.evCount += 1;
  l.lastEv = l.year;
  save();
  syncHud();
  showEventCard(
    beat,
    () => {
      if (life.isDead(state)) return showDeath();
      drainStory(done, shown + 1);
    },
    // Esc 掉这一张：这一格不算走过了，但玩家想做的事（上台 / 出去走走）不能跟着卡住
    () => {
      if (life.isDead(state)) return showDeath();
      done && done();
    }
  );
  return null;
}

/* 事件卡按 Esc 逃掉了：这一张不算"发生过"。
 * 抽卡时就把 seen 打了勾，Esc 一下等于把主线一幕永久跳过——
 * 所以这里记一个"撤销"回调，关面板时把勾取消，下一次还会遇见。 */
let cardCancel = null;
// 事件卡开着时的键盘监听：卡片一换、面板一关，就得把它摘掉，
// 否则上一张卡的「1/2/3」会隔着新卡继续生效。
let cardKeysOff = null;

function closePanel() {
  if (heartQKeyOff) { heartQKeyOff(); heartQKeyOff = null; }
  // 斗法盖在最上面：这时候 Esc / 点外面都不该把秘境面板收走
  if (battleActive()) return;
  if (sessionCache && sessionCache.card) writeSession({ card: '' });
  // W7-A5：Esc / 点外面收掉事件卡时也走一次「落账」墨幕（选完点继续的路径在 go() 里触发）
  const wasEvCard = !!panelRoot.querySelector('.ev-panel');
  const wasCardOut = !!panelRoot.querySelector('.lx-card-out');
  caveMeditateStop();
  if (cardKeysOff) { cardKeysOff(); cardKeysOff = null; }
  const cancel = cardCancel;
  cardCancel = null;
  pullBack();
  // 面板关上，秘境不再「等你回来」：半途出去，五年就是白付的
  if (realmMap.runOf(state)) {
    realmMap.end(state);
    save();
  }
  if (FU.phase === 'go') { cancelAnimationFrame(FU.raf); FU.raf = 0; FU.phase = 'idle'; } // 纸铺了不收笔，药就白磨了
  if (ZHEN.phase === 'go') { cancelAnimationFrame(ZHEN.raf); ZHEN.raf = 0; ZHEN.phase = 'idle'; }
  alchCancelFeel(); // W7-D3：关面板就收掉手感动画/计时与 pointer 监听
  if (panelRoot.dataset.pid === 'dsl') {
    const D = dsl.cur();
    if (D) {
      if (D.phase === 'fight') dsl.yield_(state); // 打了半截就走：这一场算输
      dsl.retire(state);
      save();
    }
  }
  hourFlushPanelTips();
  if (panelRoot.classList.contains('open')) sfx('close');
  // R-31 A-03：落账/命数黑屏字卡整组移除；事件收合只做短淡出。
  panelRoot.classList.remove('open');
  panelRoot.innerHTML = '';
  panelRoot.dataset.pid = '';
  if (bgm.currentScene() === 'tribulation' && !bgm.isEnding()) bgm.setScene('main');
  document.removeEventListener('keydown', onEsc);
  if (cancel) cancel();
  updateLifeGoalBar();
  maybeShowActCard();
  syncHourGuide();
  // 面板里花掉年头后（闭关 / 抄经 / 走错路 / 渡劫三问…），收起面板时补上择路兜底；
  // Esc 撤销卡片的这一下不追着弹（cancel 非空）。
  if (!cancel) scheduleWayDue();
  // 嵌在全景页里：面板收起后，把覆盖层也交还给父页（等收起动画走完再报）
  if (EMBED) setTimeout(() => { if (!panelRoot.classList.contains('open')) notifyEmbedClose(); }, 260);
}
const onEsc = (e) => {
  if (keyActionOf(e) !== 'cancel' || cardDuelOpen() || battleActive()) return;
  closePanel();
};

// 走过邪门、或身上沾过事的人，才看得见"取"这个选项
const darkOpen = () =>
  (life.ensure(state).karma || 0) >= 1 ||
  craft.trackOf(state, 'dan') === 'dark' ||
  craft.trackOf(state, 'fu') === 'dark' ||
  craft.trackOf(state, 'zhen') === 'dark';

/* 学过丹的人（craft 的丹途师承）不止会看火：认得药味，也闻得出秘境里哪一格是空的。
   G-03 重写丹房时把这三行辅助函数一起删了，秘境与迷雾森林却还在调；补回丹道等级的唯一来源。 */
const danLevel = () => (craft.hasPath(state, 'dan') ? 1 : 0);
const lieOdds = () => (danLevel() ? 0.12 : 0.25);

const WEAK_BLOCK = { alchemy: '气血亏空，手抖得握不住药。', realm: '气血不足，踏不进那座阵。', tribulation: '这个样子上去，是一道雷的事。' };

function panelDeathInfo() {
  const l = life.ensure(state);
  const left = Math.max(0, life.yearsLeft(state));
  const age = Number.isFinite(state.age) ? state.age : l.year + 15;
  const realmN = Number.isFinite(state.realm) ? state.realm : 0;
  const ready = typeof life.daoCap === 'function' && life.daoOf(state) >= life.daoCap(state) - 1;
  return `<div class="death-sheet">
    <div class="ds-kicker">命簿 · 大限</div>
    <h2>寿元还有 ${left} 年</h2>
    <p class="ds-lede">这不是结算，只是一页只读的寿元账。${left <= 3 ? '油尽灯枯就在眼前，剩下的日子别再空过。' : '路还长，先把眼前这一世走稳。'}</p>
    <div class="ds-grid">
      <div><b>如今岁数</b><span>${age} 岁</span></div>
      <div><b>此世年轮</b><span>第 ${l.year} 年</span></div>
      <div><b>境界</b><span>${['凡人', '炼气', '筑基', '金丹', '元婴'][Math.max(0, Math.min(4, realmN))] || '凡人'}</span></div>
      <div><b>破境关口</b><span>${ready ? '道心已满，可往渡劫台' : '尚需积累'}</span></div>
    </div>
    <p class="ds-foot">大限一到，这一世便写入命簿；后辈会从你留下的东西里接着走。</p>
    <div style="margin-top:12px;display:flex;justify-content:flex-end"><button class="btn ghost" data-close>收起</button></div>
  </div>`;
}
function openPanel(id, arg) {
  if (id !== 'alchemy' && id !== 'fu') alchCancelFeel(); // W7-D3：切去别处就收掉丹符手感计时
  hourFlushPanelTips();
  if (WEAK_BLOCK[id] && vitals.tooWeak(state) && !(arg && arg._raw)) {
    toast(`气血只剩 ${Math.round(vitals.hpRatio(state) * 100)}%：${WEAK_BLOCK[id]}先回口气。`);
    renderVitals();
    return;
  }
  const prevPid = panelRoot.dataset.pid;
  // 面板内重绘（结算/翻页/换标签）不重复播打开音，免得和结果音抢戏；
  // 只有从关闭状态或别的面板切进来才响一下「开」。
  const reopening = panelRoot.classList.contains('open') && prevPid === id;
  if (!reopening) sfx(id === 'archive' ? 'archive' : id === 'codex' ? 'codex_open' : 'open');
  // 死了就是死了：点哪儿都只会回到那一页；但命簿要能开，否则死了没法读档
  if (life.isDead(state) && id !== 'archive' && id !== 'codex' && id !== 'achievements') return showDeath();
  // I-04：破境前先问一句心魔三问；可跳过，不挡三选一。
  if (id === 'breakthrough' && !(arg && arg._raw)) {
    const gate = life.breakGate(state);
    if (gate.ok && life.heartDemonQuestion(state, 'break')) {
      openHeartQuestion('break', () => openPanel('breakthrough'));
      return;
    }
  }
  // 从心渊回来，进秘境面板时把挂账领掉；没有挂账就什么也不做
  if (id === 'realm') claimAbyssReward();
  // 命簿每次重新打开都从最近六行看起；翻页刷新（pid 仍是 archive）才保留页码。
  if (id === 'archive' && prevPid !== 'archive') LEDGER_PAGE = 0;
  // G-03/G-12：从别处进炼丹房/符山制符台，回到该线第一屏；
  // 面板内部重绘（选方/开炉/结果）不打断手头这炉。
  if (id === 'alchemy' && prevPid !== 'alchemy') {
    ALCH.tab = 'dan';
    alchResetFlow();
    ALCH.recipeId = null;
    ALCH.note = null;
  }
  if (id === 'fu' && prevPid !== 'fu') {
    ALCH.tab = 'fu';
    alchResetFlow();
    ALCH.recipeId = null;
    ALCH.note = null;
  }
  panelRoot.dataset.pid = id;
  if (id === 'tribulation') bgm.setScene('tribulation');
  else if (bgm.currentScene() === 'tribulation' && !bgm.isEnding()) bgm.setScene('main');
  // 上台之前，欠下的话得先说完
  if (id === 'tribulation' && !(arg && arg._raw) && life.nextBeat(state)) {
    drainStory(() => openPanel(id, { _raw: 1 }));
    return;
  }
  const fns = {
    gate: panelGate,
    alchemy: panelAlchemy,
    sword: panelSword,
    realm: panelRealm,
    tribulation: panelTribulation,
    library: panelLibrary,
    forest: panelForest,
    bio: panelBio,
    fate: panelFate,
    seclude: panelSeclude,
    craft: panelCraft,
    sect: panelSect,
    cave: typeof panelCave === 'function' ? panelCave : null,
    // 下面几页可能还在写：没写好的页面不至于把整个图集拖死
    world: typeof panelWorld === 'function' ? panelWorld : null,
    folk: typeof panelFolk === 'function' ? panelFolk : null,
    mind: typeof panelMind === 'function' ? panelMind : null,
    ledger: typeof panelLedger === 'function' ? panelLedger : null,
  person: typeof panelPerson === 'function' ? panelPerson : null,
    jiazi: typeof panelJiazi === 'function' ? panelJiazi : null,
    breakthrough: typeof panelBreakthrough === 'function' ? panelBreakthrough : null,
    mount: typeof panelMount === 'function' ? panelMount : null,
    archive: typeof panelArchive === 'function' ? panelArchive : null,
    codex: panelCodex,
    diag: panelDiag,
    achievements: typeof achievements.panelHtml === 'function' ? () => achievements.panelHtml() : null,
    shop: panelShop,
    fu: panelFu,
    'fu-old': panelFuOld,
    zhen: panelZhen,
    dsl: panelDsl,
    guide: panelGuide,
    deathinfo: panelDeathInfo,
  };
  const fn = fns[id];
  if (typeof fn !== 'function') {
    panelRoot.innerHTML = `<div class="panel"><div class="panel-title">此处还在修</div><div class="panel-text">这一页还没写好。走开一会儿再回来。</div><button class="btn ghost" data-close>收起（Esc）</button></div>`;
    panelRoot.classList.add('open');
    document.addEventListener('keydown', onEsc);
    panelRoot.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', closePanel));
    return;
  }
  const html = fn(arg);
  lastPanel = { id, arg };
  const wide = ['realm', 'tribulation', 'bio', 'fate', 'seclude', 'craft', 'alchemy', 'fu', 'world', 'folk', 'mind', 'ledger', 'person', 'jiazi', 'breakthrough', 'mount', 'archive', 'sect', 'cave', 'codex', 'shop', 'dsl', 'guide', 'diag', 'achievements'].includes(id);
  // R-40：炼丹房 / 制符台 / 宗门改成整屏原生页面（场景作底，不再套右下/居中的浮层纸页）
  const PAGE_IDS = ['alchemy', 'fu', 'sect'];
  const isPage = PAGE_IDS.includes(id);
  const realmIn = id === 'realm' && !!realmMap.runOf(state);
  const isRawVn = /^<div class="panel ev-panel ev-enter lx-card r30-card ev-vn/.test(html);
  const isRawGate = /^<div class="panel gate-page/.test(html);
  const isRawShop = /^<div class="shop-stage"/.test(html);
  // R-35 交互升级：地点交互页不再是一整块裸黑面板，统一铺对应地点的场景图，操作纸页收在右下角。
  // R-40 修订：用户明确要求撤掉宗门的山景背景，宗门改为无场景图的墨色整页（其余批 1 页不动）。
  const BARE_PAGE_IDS = ['sect'];
  const PANEL_SCENE_BG = {
    alchemy: './assets/scenes/alchemy-v3.webp', fu: './assets/scenes/fu-v3.webp',
    sword: './assets/pano/sword.jpg', realm: './assets/scenes/realm-v3.webp',
    tribulation: './assets/scenes/tribulation-v3.webp', library: './assets/scenes/library-v3.webp',
    forest: './assets/scenes/forest-v3.webp', sect: './assets/scenes/sect-map-v3.webp',
    shop: './assets/pano/shop.jpg', zhen: './assets/scenes/zhen-v3.webp',
    cave: './assets/scenes/cave-v3.webp', craft: './assets/scenes/shop-v3.webp',
    seclude: './assets/scenes/cave-v3.webp', mount: './assets/scenes/sect-map-v3.webp',
    breakthrough: './assets/scenes/tribulation-v3.webp',
  };
  const isBarePage = isPage && BARE_PAGE_IDS.includes(id);
  const sceneBg = !isRawVn && !isRawGate && !isRawShop && !isBarePage ? PANEL_SCENE_BG[id] : '';
  panelRoot.innerHTML = (isRawVn || isRawGate || isRawShop) ? html
    : sceneBg
      ? `<div class="scene-stage${isPage ? ' scene-stage-page' : ''}" data-scene="${id}"><div class="scene-stage-bg" style="background-image:url('${sceneBg}')"></div><div class="scene-stage-shade"></div><div class="panel ${wide ? 'wide' : ''}${realmIn ? ' realm-panel' : ''} ${isPage ? 'scene-page' : 'scene-sheet'}">${html}</div></div>`
      : isBarePage
        ? `<div class="scene-stage scene-stage-page scene-stage-bare" data-scene="${id}"><div class="panel ${wide ? 'wide' : ''}${realmIn ? ' realm-panel' : ''} scene-page">${html}</div></div>`
        : `<div class="panel ${wide ? 'wide' : ''}${realmIn ? ' realm-panel' : ''}">${html}</div>`;
  panelRoot.classList.add('open');
  document.addEventListener('keydown', onEsc);
  bindPanel(id, arg);
  syncPanelHourTips();
  syncHourGuide();
}

function gain(id, n, quiet = false) {
  if (state.done[id]) return;
  state.done[id] = true;
  giveMerit(n);
  if (!quiet) sfx('good', true);
  save();
  syncHud();
}

/* 宗门广场 · 测灵根（灵根＝一套属性，贯穿炼丹/剑冢/秘境/渡劫） */
const ARTIFACTS = { metal: '青冥剑', wood: '青藤杖', water: '玄水镜', fire: '离火铃', earth: '厚土印' };
const VERDICTS = ['「根骨寻常，气运极盛。」', '「灵台清明，可堪造就。」', '「此生多舛，却有一线生机。」', '「眉间有煞，剑心天成。」'];

/** 五维的真实读数：新档读 spirit.roots；老档没有这个字段，就给一组固定的、不再乱跳的值 */
function rootBars(s) {
  const out = {};
  ELEMENTS.forEach((el, i) => {
    if (s.roots && typeof s.roots[el.key] === 'number') out[el.key] = Math.max(2, Math.min(100, s.roots[el.key]));
    else if (el.key === s.element) out[el.key] = 60 + ((s.purity || 0) % 40);
    else if (el.key === s.subElement) out[el.key] = 28;
    else out[el.key] = 6 + i * 3;
  });
  return out;
}

/* 品阶决定光有多盛：粒子数、光晕浓度、灵纹转速都从这里分档（CSS 里读 --aura / --ring） */
const GRADE_MOTES = { low: 3, mid: 5, high: 7, peak: 9, heaven: 12, mixed: 8 };
/* 五行决定粒子飘多快：火最急、土最沉 */
const ELEMENT_DUR = { metal: 3, wood: 4.4, water: 3.6, fire: 1.7, earth: 5.2 };

function spiritCard(s) {
  s = s || {};
  const e = effects(s);
  const rootOf = rootBars(s);
  const bars = ELEMENTS.map((el) => {
    const pct = rootOf[el.key];
    return `<div class="bar"><span>${el.name}</span><i><b style="width:${pct}%;background:linear-gradient(90deg,${el.color}55,${el.color})"></b></i><em>${pct}</em></div>`;
  }).join('');
  const traits = (s.traits || [])
    .map((t) => (typeof t === 'string' ? TRAITS.find((x) => x.key === t) || { name: t, desc: '' } : t))
    .map((t) => `<div class="trait"><b>${t.name}</b><span>${t.desc}</span></div>`)
    .join('');
  const el = ELEMENTS.find((x) => x.key === s.element) || ELEMENTS[0];
  // 老档的 gradeKey 可能是早期口径（如 'up'），认不出来就按纯度推一档，
  // 别让旧存档一进游戏就掉回「下品」的光。
  const gk = GRADE_MOTES[s.gradeKey]
    ? s.gradeKey
    : s.purity >= 88 ? 'heaven'
      : s.purity >= 74 ? 'peak'
        : s.purity >= 58 ? 'high'
          : s.purity >= 40 ? 'mid' : 'low';
  const dur = ELEMENT_DUR[el.key] || 3;
  // 位置按「第几粒 + 纯度」算出来，不每次刷新乱跳；只有节奏是活的
  const motes = Array.from({ length: GRADE_MOTES[gk] }, (_, i) => {
    const left = 5 + ((i * 37 + (s.purity || 0) * 13) % 90);
    const delay = ((i * 0.41) % 3.1).toFixed(2);
    const d = (dur + (i % 4) * 0.6).toFixed(2);
    return `<i style="left:${left}%;animation-delay:${delay}s;animation-duration:${d}s"></i>`;
  }).join('');
  const rareReveal = (gk === 'peak' || gk === 'heaven')
    ? `<div class="sp-gold-cg" aria-hidden="true">
        <span class="gold-rays"></span>
        <span class="gold-ring"></span>
        <span class="gold-sparks">${Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          const r = 80 + ((i * 29) % 90);
          return `<i style="--sx:${(Math.cos(a) * r).toFixed(0)}px;--sy:${(Math.sin(a) * r).toFixed(0)}px;animation-delay:${(i * 0.025).toFixed(2)}s"></i>`;
        }).join('')}</span>
        <div class="gold-copy">
          <em>灵根显影</em>
          <b>${s.rootName || '上上之根'}</b>
          <i>${gk === 'heaven' ? '万法皆开 · 天命在身' : '金光入命 · 一线登天'}</i>
        </div>
      </div>`
    : '';
  return `<div class="spirit-card el-${el.key} g-${gk}">
    <div class="sp-fx" aria-hidden="true">
      <span class="sp-aura"></span>
      <span class="sp-seal"><i class="sp-ring"></i><i class="sp-ring2"></i><b>${gk === 'mixed' ? '杂' : el.name}</b></span>
      <span class="sp-motes">${motes}</span>
      <span class="sp-flash"></span>
    </div>
    ${rareReveal}
    <div class="sp-body">
      <div class="root" style="color:${s.gradeTone || '#f0e2b4'}">${s.rootName || '—'}</div>
      <div class="meta">${s.gradeName || '—'} · 主 ${s.elementName || '—'} · 副 ${s.subElementName || '—'} · 本命法器 ${s.artifact || '未定'}</div>
      <div class="sp-nature">${el.desc}${gk === 'mixed' ? ` · 杂而不废：火候区间 +${MIXED.brew}%，上手更宽` : ''}</div>
      <div class="bars">${bars}
        <div class="bar"><span>纯度</span><i><b style="width:${s.purity}%"></b></i><em>${s.purity}</em></div>
      </div>
      ${traits ? `<div class="traits">${traits}</div>` : ''}
      <div class="meta" style="margin-top:14px">
        ${[
          e.brewZone ? `炼丹火候 +${e.brewZone}%` : '',
          e.tribulation ? `渡劫成功率 +${e.tribulation}%` : '',
          e.realmHint ? `秘境提示 ${e.realmHint} 处` : '',
          e.meritMul > 1 ? '功德 ×1.2' : '',
          e.swordTier > 1 ? '可拔无锋' : '',
        ]
          .filter(Boolean)
          .join(' · ') || '这一副灵根，暂时没给你额外的门。'}
      </div>
    </div>
  </div>`;
}

const FACTIONS = { metal: '金锋一脉', wood: '木灵谷', water: '水镜峰', fire: '离火院', earth: '厚土堂' };

/** 测灵根后的唯一方向提示：一律读 life.nextStep，与底栏/HUD 入门同源。 */
function gateNextLine() {
  const nx = life.nextStep(state);
  const sub = nx.sub ? `（${nx.sub}）` : '';
  return `下一步：${nx.label}${sub}。`;
}
function panelGate() {
  const l = life.ensure(state);
  const relic = life.readRelic();
  const relicLine =
    relic && !(state.spirit && state.spirit.purity)
      ? `<div class="relic-line">上一世留下的玉佩上有字：年 ${relic.year}，${relic.rank}，账未还。</div>`
      : '';
  if (state.spirit && state.spirit.purity) {
    const s = state.spirit;
    return `<div class="panel gate-page">
      <div class="gp-bg" aria-hidden="true"></div>
      <div class="gp-shade" aria-hidden="true"></div>
      <div class="gp-top">
        <button type="button" class="gp-back" data-close>‹ 回舆图</button>
        <span class="gp-crumb">宗门广场 · 测灵根</span>
      </div>
      <div class="gp-result">
        <div class="gp-result-kicker">测灵石 · 灵根已显</div>
        <div class="gp-result-scroll">
          ${backhillGuideDue({ year: l.year, done: readHour().done, hasSpirit: !!(state.spirit && state.spirit.purity) }) ? hourTipHtml(BACKHILL_GUIDE.key) : ''}
          ${spiritCard(s)}
          <div class="panel-text gp-verdict">${s.verdict || ''}</div>
          <div class="panel-text gp-faction">你被分去了${FACTIONS[s.element] || '外门'}。签上有你的名字，和一句「试修三载」。</div>
          <div class="panel-text gp-next">${gateNextLine()}</div>
          ${relicLine}
        </div>
        <div class="gate-acts gp-result-acts">
          <button class="btn ghost" id="gate-mat">在山门前捡些东西（一年）</button>
          ${darkOpen() ? '<button class="btn ghost" id="gate-dark">在山门根下刨些不该刨的（一年）</button>' : ''}
          <button class="btn ghost" data-close>收起（Esc）</button>
        </div>
      </div>
    </div>`;
  }
  return `<div class="panel gate-page">
    <div class="gp-bg" aria-hidden="true"></div>
    <div class="gp-shade" aria-hidden="true"></div>
    <div class="gp-top">
      <button type="button" class="gp-back" data-close>‹ 回舆图</button>
      <span class="gp-crumb">宗门广场 · 测灵根</span>
    </div>
    <div class="gp-copy">
      <div class="gp-eyebrow">宗门广场 · 中轴</div>
      <h1>测灵根</h1>
      <p>广场正中一方测灵石，无人看守。<br>将手按上去，探一探你的根骨。</p>
      <p class="gp-dim">测出的灵根会成为你的底子：炼丹的火候、能拔哪柄剑、秘境里看得见什么、渡劫能不能扛住，都系于这一按。</p>
      <p class="gp-dim">你今年 ${l.year} 岁。寿元八十。山上的人都以为还有很多年。</p>
      ${relicLine}
    </div>
    <div class="gp-marker" aria-hidden="true"><i></i><i></i><i></i><b></b></div>
    <div class="gp-actions">
      <button type="button" class="gp-esc" data-close>收起 · Esc</button>
      <button class="btn gold gp-cta" id="roll">按手于石上</button>
    </div>
  </div>`;
}
function playSpiritRitual(onDone) {
  const old = document.getElementById('spirit-cine');
  if (old) old.remove();
  const reduced = motionReduced();
  const total = reduced ? 1200 : 6400;
  const el = document.createElement('div');
  el.id = 'spirit-cine';
  el.className = 'spirit-cine' + (reduced ? ' reduced' : '');
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-label', '测灵根仪式');
  el.innerHTML = `<div class="sc-bg" aria-hidden="true"></div>
    <div class="sc-stone" aria-hidden="true"><i class="sc-ring r1"></i><i class="sc-ring r2"></i><i class="sc-ring r3"></i><span class="sc-glyph">灵</span></div>
    <div class="sc-lines">
      <p class="sc-line l1">宗门广场 · 风停了</p>
      <p class="sc-line l2">你把掌心贴上测灵石</p>
      <p class="sc-line l3">石纹亮起，顺着掌纹游走</p>
      <p class="sc-line l4">灵光初现</p>
    </div>
    <div class="sc-bar"><i></i></div>
    <button type="button" class="sc-skip" id="spirit-cine-skip">跳过仪式 ›</button>`;
  document.body.appendChild(el);
  const t0 = performance.now();
  let doneOnce = false;
  const stats = { active: true, total, reduced, startedAt: t0, done: false, skipped: false };
  window.__spiritCine = stats;
  const finish = (skipped) => {
    if (doneOnce) return;
    doneOnce = true;
    stats.skipped = !!skipped; stats.done = true; stats.active = false; stats.elapsedMs = Math.round(performance.now() - t0);
    try { clearTimeout(timer); clearInterval(tick); window.removeEventListener('keydown', onKey, true); } catch {}
    el.classList.add('leaving');
    setTimeout(() => { el.remove(); onDone?.(); }, reduced ? 100 : 360);
  };
  const onKey = (e) => { if (e.key === ' ' || e.key === 'Spacebar' || e.key === 'Escape') { e.preventDefault(); finish(true); } };
  window.addEventListener('keydown', onKey, true);
  el.addEventListener('click', () => finish(true));
  const timer = setTimeout(() => finish(false), total);
  const tick = setInterval(() => { if (!document.body.contains(el)) clearInterval(tick); }, 400);
  try { sfx('click'); } catch {}
  setTimeout(() => { try { sfx('card_in'); } catch {} }, reduced ? 300 : 1800);
  setTimeout(() => { try { sfx('card_in'); } catch {} }, reduced ? 700 : 3600);
}
function bindPanel(id, arg) {
  panelRoot.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', closePanel));
  if (id === 'gate' && !(state.spirit && state.spirit.purity)) {
    document.getElementById('roll').addEventListener('click', () => {
      if (document.getElementById('spirit-cine')) return;
      // R-31 A-09：6.4 秒测灵根仪式（可按空格/点击跳过，减少动效 1.2 秒）→ 再落结果。
      playSpiritRitual(() => {
        const s = rollSpirit();
        s.artifact = ARTIFACTS[s.element] || '青冥剑';
        s.verdict = VERDICTS[Math.floor(Math.random() * VERDICTS.length)];
        state.spirit = s;
        life.fates.sync(state);
        life.log(state, 'deed', `十六岁，你在测灵石上按下手印。签上写着「${FACTIONS[s.element] || '外门'} · 试修三载」。`);
        gain('gate', 15);
        toast(`功德 +15 · 分去${FACTIONS[s.element] || '外门'}`);
        save();
        syncHud();
        openPanel('gate');
        const card = panelRoot.querySelector('.spirit-card');
        if (card) {
          card.classList.add('is-reveal');
          const rare = s.gradeKey === 'peak' || s.gradeKey === 'heaven';
          setTimeout(() => card.classList.remove('is-reveal'), rare ? 2400 : 1200);
        }
      });
    });
  }
  if (id === 'gate' && state.spirit && state.spirit.purity) {
    // 山门前：阶前的落叶、香灰，扫一年总有些
    const gateMat = document.getElementById('gate-mat');
    if (gateMat) {
      gateMat.addEventListener('click', () => {
        const r = craft.gather(state, 'gate');
        save();
        syncHud();
        if (life.isDead(state)) return showDeath();
        toast(r.ok ? `取到 ${r.names}。` : r.why || '什么也没有。');
        openPanel('gate');
      });
    }
    const gateDark = document.getElementById('gate-dark');
    if (gateDark) {
      gateDark.addEventListener('click', () => {
        const r = craft.harvest(state, 'gate');
        save();
        syncHud();
        if (life.isDead(state)) return showDeath();
        toast(r.ok ? `取到 ${r.names}。` : r.why || '什么也没有。');
        openPanel('gate');
      });
    }
  }
  if (id === 'alchemy' || id === 'fu') bindAlchemy();
  if (id === 'sword') bindSword();
  if (id === 'realm') bindRealm();
  if (id === 'tribulation') bindTrib();
  if (id === 'library') bindLibrary();
  if (id === 'forest') bindForest();
  if (id === 'bio') bindBio(arg);
  if (id === 'fate') bindFate();
  if (id === 'seclude') bindSeclude();
  if (id === 'craft') bindCraft(arg);
  if (id === 'sect') bindSect();
  if (id === 'cave') bindCave();
  if (id === 'world') bindWorld();
  if (id === 'folk') bindFolk();
  if (id === 'mind') bindMind();
  if (id === 'ledger') bindLedger();
  if (id === 'person') bindPerson(arg);
  if (id === 'codex') bindCodex();
  if (id === 'achievements') bindAchievements();
  if (id === 'diag') bindDiag();
  if (id === 'shop') bindShop();
  if (id === 'fu-old') {
    bindTiming(FU, FU_CFG);
    panelRoot.querySelectorAll('[data-g12-go-new]').forEach((b) => {
      b.addEventListener('click', () => openPanel('alchemy', 'fu'));
    });
  }
  if (id === 'zhen') bindTiming(ZHEN, ZHEN_CFG);
  if (id === 'dsl') bindDsl();
  if (id === 'guide') bindGuide();
  if (id === 'jiazi') bindJiazi();
  if (id === 'breakthrough') bindBreakthrough();
  if (id === 'mount') bindMount();
  if (['bio', 'tribulation', 'seclude', 'realm'].includes(id)) bindItemUse(id);
  if (id === 'archive') bindArchive();
  // 各岗位在「打开对应场景面板」时抽一位本世固定的人写进 state.cast：
  // 此前除丹房外，wander/elder/sword/library 等岗位都没有 2D 抽取入口，
  // 角色抽不到、人物栏看不到、人物志也就接不上。这里补齐后，岗位角色（含新接入的 19 位）
  // 进入人物栏即可看完整人物志、闲聊/送礼/邀约/并肩。
  const AUTO_NPC = { forest: 'wander', sword: 'sword', library: 'library', sect: 'elder' };
  const ar = AUTO_NPC[id];
  if (ar) { npcSlot(ar); syncHud(); }
}

/* 百宝阁 · 灵石买卖（买按全价，卖折六成；稀罕货每六年一换）——R-36 柜台拿货 */
let shopTab = 'shelf';
let shopPick = '';
let shopGoodsCache = [];
const SHOP_BAG_DESC = {
  herb: '寻常灵草，炼丹打底用得上。',
  blood: '兽血，画符或入药都要。',
  hide: '兽皮，收着能换灵石。',
  bone: '兽骨，硬，阁上照收。',
  pill: '一粒不成形的丹，看不出照着哪张方子炼的。',
  charm: '黄纸上一笔朱砂，看不出画的是什么符。',
  tally: '信物，阁上认这个。',
  jade: '一块旧玉，水色一般。',
};
const SHOP_SEAL = { herb: '药', blood: '血', hide: '皮', bone: '骨', pill: '丹', charm: '符', tally: '信', jade: '玉' };
function shopToneOf(id) {
  if (id.startsWith('m_')) return 'mat';
  if (id.startsWith('p_') || id === 'pill') return 'pill';
  if (id.startsWith('t_') || id === 'charm') return 'charm';
  if (id.startsWith('a_') || id.startsWith('x_')) return 'array';
  if (id === 'jade') return 'jade';
  if (id === 'tally') return 'relic';
  return 'mat';
}
function shopGlyphOf(id) {
  if (id.startsWith('m_')) return '材';
  const it = items.BY_ID[id];
  if (it) return it.kind === 'pill' ? '丹' : it.kind === 'charm' ? '符' : '阵';
  return SHOP_SEAL[id] || '宝';
}
function shopGoodsBtn(g, active) {
  return `<button type="button" class="sh-goods${active ? ' on' : ''}${g.disabled ? ' lack' : ''}" data-pick="${g.id}" aria-pressed="${active}">
    <span class="sh-obj ${g.tone}">${g.glyph}</span>
    <span class="sh-gname">${g.name}${g.rare ? '<em>稀</em>' : ''}${g.count ? `<i>×${g.count}</i>` : ''}</span>
    <span class="sh-gprice"><i>灵</i>${g.priceNum}</span>
  </button>`;
}
function shopPickHtml(g) {
  if (!g) return '';
  return `<div class="sh-pick">
    <div class="sh-pick-head"><b>${g.name}</b>${g.rare ? '<em class="sh-rare">稀货</em>' : ''}${g.count ? `<span class="sh-count">×${g.count}</span>` : ''}</div>
    ${g.desc ? `<div class="sh-pick-desc">${g.desc}</div>` : ''}
    <div class="sh-pick-foot">
      <span class="sh-price"><i>灵</i>${g.priceText}</span>
      <button type="button" class="sh-btn${g.act === 'sell' ? ' sell' : ''}" ${g.actAttr}${g.disabled ? ' disabled' : ''}>${g.label}</button>
    </div>
  </div>`;
}
function panelShop() {
  const l = life.ensure(state);
  const purse = l.lingshi || 0;
  const stand = life.sectStandingOf(state);
  const shelfIds = shop.shelfOf(l.year);
  const shelfGoods = shelfIds.map((id) => {
    const price = shop.buyPrice(id, state);
    const it = items.BY_ID[id];
    const mat = craft.MAT[id];
    const desc = (it && it.desc) || (mat && mat.text) || SHOP_BAG_DESC[id] || '';
    const ok = purse >= price;
    return {
      id, name: shop.itemName(id), desc, priceNum: price, priceText: `${price} 枚`, glyph: shopGlyphOf(id), tone: shopToneOf(id),
      rare: shop.RARE.includes(id), act: 'buy', actAttr: `data-buy="${id}"`, label: ok ? '拿走' : '灵石不足', disabled: !ok,
    };
  });
  const sells = shop.sellList(state);
  const sellGoods = sells.map((x) => ({
    id: x.id, name: x.name, desc: SHOP_BAG_DESC[x.id] || '', priceNum: x.price, priceText: `折 ${x.price} 枚`,
    glyph: shopGlyphOf(x.id), tone: shopToneOf(x.id), count: x.n, act: 'sell', actAttr: `data-sell="${x.id}"`, label: '卖一件', disabled: false,
  }));
  const jp = shop.juanPrice(state);
  const jok = purse >= jp;
  const juanGoods = [{
    id: 'juan', name: '功法残卷', desc: `一卷一悟${l.juan ? ` · 已读 ${l.juan} 卷` : ''}。残本不标价，问一句执事才从柜底拿。`,
    priceNum: jp, priceText: `${jp} 枚`, glyph: '卷', tone: 'juan', act: 'juan', actAttr: 'data-juan="1"',
    label: jok ? '拿走' : '灵石不足', disabled: !jok,
  }];
  const goods = shopTab === 'juan' ? juanGoods : shopTab === 'sell' ? sellGoods : shelfGoods;
  shopGoodsCache = goods;
  const sel = goods.find((g) => g.id === shopPick) || goods[0] || null;
  shopPick = sel ? sel.id : '';
  const goodsHtml = goods.map((g) => shopGoodsBtn(g, !!sel && g.id === sel.id)).join('');
  const pickHtml = sel ? shopPickHtml(sel) : (shopTab === 'sell' ? '<div class="sh-sub">袋里没有阁上收的东西。</div>' : '');
  const cutBits = [];
  if (stand.cut) {
    if (stand.baseCut) cutBits.push(`地位 −${Math.round(stand.baseCut * 100)}%`);
    if (stand.bondCut) cutBits.push(`人情 −${Math.round(stand.bondCut * 100)}%（${stand.folk} 点）`);
    if (stand.tallyCut) cutBits.push(`信物 −${Math.round(stand.tallyCut * 100)}%（${stand.tally} 枚）`);
  }
  const talk = `守柜的执事抬了下眼皮：「${purse ? `身上 ${purse} 枚灵石，` : ''}买还是卖？卖东西折六成，阁子也要吃饭。」`;
  const tipText = shopTab === 'shelf' ? '柜上现货 · 拾起一件问价' : shopTab === 'juan' ? '柜底旧卷 · 只此一卷' : '袋中旧物 · 放上柜台换钱';
  return `<div class="shop-stage">
    <div class="sh-bg"></div><div class="sh-shade"></div>
    <button type="button" class="sh-back" data-page-back data-close aria-label="返回">‹ 返回</button>
    <div class="sh-place"><b>百宝阁</b><span>柜台 · 买卖</span></div>
    <div class="sh-purse"><span>灵石</span><b>${purse}</b><i>枚</i></div>
    <div class="sh-keeper">
      <img class="sh-portrait" src="./assets/npc/lib_old_clerk.png" alt="守柜执事" draggable="false">
      <div class="sh-kmeta"><b>守柜执事</b><span>百宝阁</span></div>
    </div>
    <div class="sh-talk">
      <div class="sh-speech">${talk}</div>
      ${sel ? '' : '<div class="sh-sub">后山试炼带回来的药材、兽血、兽皮、兽骨、符、丹，阁子都收；折成灵石，再换修行要用的东西。</div>'}
      <div class="sh-pick-slot">${pickHtml}</div>
      <div class="sh-chips">
        <span class="sh-chip">宗门地位 · ${stand.name}</span>
        <span class="sh-chip${stand.cut ? ' good' : ''}">${stand.cut ? `买价 −${Math.round(stand.cut * 100)}%` : '内门 · 买价可减一成'}</span>
        ${cutBits.length ? `<span class="sh-chip dim">${cutBits.join(' · ')}</span>` : ''}
      </div>
    </div>
    <section class="sh-counter" aria-label="百宝阁柜台">
      <div class="sh-ctop">
        <div class="sh-tabs" role="tablist">
          <button type="button" class="sh-tab${shopTab === 'shelf' ? ' on' : ''}" data-shtab="shelf" role="tab"><b>架上奇货</b><span>${shelfIds.length} 件</span></button>
          <button type="button" class="sh-tab${shopTab === 'juan' ? ' on' : ''}" data-shtab="juan" role="tab"><b>柜底残卷</b><span>一卷一悟</span></button>
          <button type="button" class="sh-tab${shopTab === 'sell' ? ' on' : ''}" data-shtab="sell" role="tab"><b>袋里换钱</b><span>${sells.length} 样</span></button>
        </div>
        <span class="sh-ctip">${tipText}</span>
      </div>
      <div class="sh-counter-scroll">
        ${goods.length ? `<div class="sh-goods-grid${goods.length === 1 ? ' one' : ''}">${goodsHtml}</div>` : '<div class="sh-empty"><b>袋里没有阁上收的东西。</b><span>后山试炼带回来的药材、兽血、兽皮、兽骨、符、丹，阁子都收；折成灵石，再换修行要用的东西。</span></div>'}
      </div>
    </section>
  </div>`;
}
function bindShop() {
  panelRoot.querySelectorAll('[data-shtab]').forEach((b) => {
    b.addEventListener('click', () => {
      shopTab = b.dataset.shtab || 'shelf';
      shopPick = '';
      openPanel('shop');
    });
  });
  panelRoot.querySelectorAll('[data-pick]').forEach((b) => {
    b.addEventListener('click', () => {
      const id = b.dataset.pick || '';
      if (!id) return;
      shopPick = id;
      panelRoot.querySelectorAll('[data-pick]').forEach((x) => x.classList.toggle('on', x.dataset.pick === id));
      const g = shopGoodsCache.find((x) => x.id === id);
      const slot = panelRoot.querySelector('.sh-pick-slot');
      if (slot && g) slot.innerHTML = shopPickHtml(g);
      sfx('click');
    });
  });
  /* 拿货按钮在 .sh-pick-slot 里，点选换货会整块重写，所以用委托绑一次 */
  const slot = panelRoot.querySelector('.sh-pick-slot');
  if (slot) slot.addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-buy],[data-juan],[data-sell]');
    if (!btn || btn.disabled) return;
    if (btn.dataset.buy) {
      const r = shop.buy(state, btn.dataset.buy);
      if (!r.ok) return toast(r.why || '买不了。');
      life.log(state, 'deed', `你在百宝阁花了 ${r.price} 枚灵石，买了${r.name}。`);
      sfx('good'); save(); syncHud();
      toast(`${r.name} +1（−${r.price} 枚灵石）`);
      openPanel('shop');
    } else if (btn.dataset.juan) {
      const r = shop.buyJuan(state);
      if (!r.ok) return toast(r.why || '买不了。');
      life.log(state, 'deed', `你在百宝阁花了 ${r.price} 枚灵石，从柜底拿了一卷残本。`);
      sfx('good'); save(); syncHud();
      toast(`读了一卷残本（−${r.price} 枚灵石，悟 +1）`);
      openPanel('shop');
    } else if (btn.dataset.sell) {
      const r = shop.sell(state, btn.dataset.sell);
      if (!r.ok) return toast(r.why || '这个阁上不收。');
      life.log(state, 'deed', `你把一件${r.name}卖进百宝阁，得灵石 ${r.price} 枚。`);
      sfx('good'); save(); syncHud();
      toast(`${r.name} −1（+${r.price} 枚灵石）`);
      openPanel('shop');
    }
  });
}

/* 宗门大比 · 擂台（黑影上台；名号修为武器灵根法宝丹药都是真的） */
function dslPlate(p, i, cur0) {
  return `<div class="craft-row">
    <div><b>黑影 · ${p.name}</b><em>${p.cult} · ${p.root} · 武器：${p.weapon}${p.relic ? ` · 法宝：${p.relic}` : ''}${p.pill ? ` · 丹药：${p.pill}` : ''}</em></div>
    ${cur0 ? '<span style="color:#e8c87a">当前</span>' : `<span style="opacity:.5">第 ${i + 1} 场</span>`}
  </div>`;
}
function panelDsl() {
  const l = life.ensure(state);
  dsl.healPhase();
  const D = dsl.cur();
  if (!D) {
    if (!l.dsl.due) {
      // 名册不是「点名那一年才有」：平时点开也该有人名，否则这块就像坏了
      const open = life.dslOpen(state);
      const next = (l.dsl.last || 0) + life.DSL_EVERY;
      const list = dsl.roster(state, open ? next : l.year);
      return `<div class="panel-title">宗门大比 · 名册</div>
        <div class="panel-text">名册挂在论道台边，纸角被风掀起。${open ? '今年不点你的名，台上照样有人打。' : '你已不在名册上了，只在台下看。'}</div>
        <div class="panel-text" style="opacity:.62">${open ? `下一次点名在第 ${next} 年。届届都要到；缺席一次，执事房罚灵石十二枚以内。` : '名册边上贴着一行小字：「境界太高，列席观战。」'}</div>
        <div class="bio-sec">${open ? `下一届名册 · ${list.length} 场` : `台上 · ${list.length} 场`}</div>
        <div class="craft">${list.map((p, i) => dslPlate(p, i, false)).join('')}</div>
        ${l.dsl.done ? `<div class="panel-text" style="opacity:.55">你打过 ${l.dsl.done} 届，最好一场连胜 ${l.dsl.best} 人。宗门地位：${life.sectStandingOf(state).name}（百宝阁按地位打折）。</div>` : ''}
        <button class="btn ghost" data-close>下台（Esc）</button>`;
    }
    const list = dsl.roster(state);
    return `<div class="panel-title">宗门大比 · 第 ${l.dsl.dueYear} 年</div>
      <div class="panel-text">执事房把名册拍在论道台上：「${l.dsl.dueYear === l.year ? '今年' : '去年'}点你的名。上台，或者回去等着挨罚。」</div>
      <div class="bio-sec">本届名册 · ${list.length} 场</div>
      <div class="craft">${list.map((p, i) => dslPlate(p, i, false)).join('')}</div>
      <div class="panel-text" style="opacity:.6">台上都是黑影，可名字、修为、法宝、丹药，一样不缺。打赢有彩头，打满有道行。</div>
      <button class="btn gold" id="dsl-go">上台</button>
      <button class="btn ghost" data-close>不去（明年罚灵石）</button>`;
  }
  if (D.phase === 'intro') {
    return `<div class="panel-title">宗门大比 · 候场</div>
      <div class="panel-text">第一个黑影已经站上台了。名册在他手里翻得哗啦响。</div>
      <div class="craft">${D.list.map((p, i) => dslPlate(p, i, i === 0)).join('')}</div>
      <button class="btn gold" id="dsl-go">上台 · 第一场</button>
      <button class="btn ghost" data-close>不下台也算错过</button>`;
  }
  if (D.phase === 'rest') {
    const next = D.list[D.round + 1];
    return `<div class="panel-title">宗门大比 · 场间</div>
      <div class="panel-text">${D.lines.slice(-3).join('<br>')}</div>
      <div class="bio-sec">下一场</div>
      ${next ? dslPlate(next, D.round + 1, true) : ''}
      <button class="btn gold" id="dsl-next">上场 · 第 ${D.round + 2} 场</button>`;
  }
  if (D.phase === 'done') {
    const full = D.won >= D.list.length;
    return `<div class="panel-title">宗门大比 · 收台</div>
      <div class="panel-text">${D.lines.slice(-4).join('<br>')}</div>
      <div class="tb-merit" style="margin-top:12px">${full ? `连胜 ${D.won} 场 · 彩头 ${D.purse} 枚灵石 · 道行已入账` : `停在第 ${D.won + (D.b && D.b.over === 'win' ? 0 : 1)} 场 · 彩头 ${D.purse} 枚灵石`}</div>
      <button class="btn gold" id="dsl-out">下台</button>`;
  }
  // fight
  const b = D.b;
  const p = D.list[D.round];
  const hpPct = Math.max(0, Math.round((b.enemyHp / b.enemyMax) * 100));
  const charm = l.bag.charm || 0;
  let pill = l.bag.pill || 0;
  for (const id of Object.keys(l.items || {})) if (id.startsWith('p_')) pill += l.items[id] || 0;
  const arts = ['fu', 'zhen', 'dan'].some((k) => craft.hasPath(state, k));
  return `<div class="panel-title">宗门大比 · 第 ${D.round + 1}/${D.list.length} 场</div>
    <div class="panel-text"><b style="color:#cfd6e6">黑影 · ${p.name}</b>　${p.cult} · ${p.root} · ${p.weapon}${p.relic ? ` · 法宝 ${p.relic}` : ''}${p.pill ? ` · 怀有 ${p.pill}` : ''}</div>
    <div class="brew-bar" style="height:10px"><div class="brew-zone" style="left:0;width:${hpPct}%;background:#8a3b34"></div></div>
    <div class="panel-text" style="opacity:.62">它的气血 ${b.enemyHp}/${b.enemyMax}${b.guard ? ` · 护体 ${b.guard}` : ''}</div>
    <div class="chron" style="max-height:150px;overflow:auto">${D.lines.slice(-6).map((t) => `<div class="chron-row"><span class="ct">${t}</span></div>`).join('')}</div>
    <div class="craft-row" style="gap:8px;flex-wrap:wrap">
      <button class="btn gold" id="dsl-fight">上台 · 拔剑</button>
      <button class="btn ghost" id="dsl-yield">认输下台</button>
    </div>
    <div class="panel-text" style="opacity:.5">${arts ? '学过的手段、袋里的符，都会带进斗法里。' : '台上没有花哨的，只有剑。'}</div>`;
}
function bindDsl() {
  const go = document.getElementById('dsl-go');
  if (go) {
    go.addEventListener('click', () => {
      const D = dsl.cur() || dsl.start(state);
      dsl.beginRound(state);
      save();
      openPanel('dsl');
    });
    return;
  }
  const next = document.getElementById('dsl-next');
  if (next) {
    next.addEventListener('click', () => {
      dsl.beginRound(state);
      save();
      openPanel('dsl');
    });
    return;
  }
  const out = document.getElementById('dsl-out');
  if (out) {
    out.addEventListener('click', () => { dsl.finish(); closePanel(); save(); syncHud(); });
    return;
  }
  const ff = document.getElementById('dsl-fight');
  if (ff) {
    ff.addEventListener('click', async () => {
      if (ff.dataset.busy) return;
      ff.dataset.busy = '1';
      ff.disabled = true;
      try {
        await dsl.fight(state);
      } finally {
        save();
        syncHud();
        if (life.isDead(state)) return showDeath();
        openPanel('dsl');
      }
    });
  }
  const yy = document.getElementById('dsl-yield');
  if (yy) {
    yy.addEventListener('click', () => {
      dsl.yield_(state);
      save();
      syncHud();
      openPanel('dsl');
    });
  }
  panelRoot.querySelectorAll('[data-dsl]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const r = dsl.act(state, btn.dataset.dsl);
      save();
      syncHud();
      if (r && (r.dead || (dsl.cur() && dsl.cur().b && dsl.cur().b.over))) {
        panelRoot.style.pointerEvents = 'none';
        setTimeout(() => { panelRoot.style.pointerEvents = ''; }, 320);
      }
      if (r.dead || life.isDead(state)) { closePanel(); return showDeath(); }
      openPanel('dsl');
    });
  });
}

/* 符山 · 画符 / 阵眼 · 布阵：照丹房火候的模板，各改一处手感
 * 画符（石案）：笔锋扫过朱砂段，点「收笔」，三笔成符；全中四成正中 → 双符。2 药 + 2 年。
 * 布阵（窟心）：阵眼漂移更快、落位段更窄，点「踏位」；2 骨 + 2 年 → 玉。
 * 产出只走 bag 的 charm/jade：与炼丹同层，不进道行公式（玉/符各只计一次 +2）。 */
const FU = { left: 34, width: 20, pos: 0, dir: 1, hits: 0, gold: 0, raf: 0, phase: 'idle', ink: 0, strokes: 0, holding: false };
const ZHEN = { left: 34, width: 16, pos: 0, dir: 1, hits: 0, gold: 0, raf: 0, phase: 'idle', next: 0, order: null };
/* 阵眼的位置：五点不定序，次序写在上面，照着踏 */
const ZHEN_POS = [
  { x: 20, y: 26 }, { x: 76, y: 20 }, { x: 50, y: 52 }, { x: 22, y: 78 }, { x: 78, y: 74 },
];

function timingIntro(G, opts) {
  const { title, lore, needTxt, enough, openId, openTxt, gatherId, gatherTxt, failTxt } = opts;
  const l = life.ensure(state);
  const done = !!state.done[opts.doneKey];
  return `<div class="panel-title">${title}</div>
    <div class="panel-text">${lore}</div>
    <div class="panel-text" style="opacity:.62">${needTxt}${done ? ' · 这一处你已经走通过一回。' : ''}</div>
    ${enough
      ? `<button class="btn gold" id="${openId}">${openTxt}</button>`
      : `<button class="btn ghost" id="${gatherId}">${gatherTxt}</button>`}
    ${opts.matId ? `<button class="btn" id="${opts.matId}">${opts.matTxt}</button>` : ''}
    <button class="btn ghost" data-close>收起（Esc）</button>
    ${opts.extraHtml || ''}
    ${failTxt || ''}`;
}

function timingPanel(G, opts) {
  const l = life.ensure(state);
  if (G.phase === 'ruin') {
    return `<div class="panel-title">${opts.title}</div>
      <div class="panel-text" style="color:#c98b6a">${opts.ruinTxt}</div>
      <div class="panel-text" style="opacity:.62">${l.wu > 0 ? '你读过的那卷经还在——可以凭它，重来一遍。' : opts.ruinHint}</div>
      ${l.wu > 0 ? `<button class="btn gold" id="${opts.retryId}">以「悟」重来（−1 悟）</button>` : ''}
      <button class="btn ghost" id="${opts.giveId}">${opts.giveTxt}</button>`;
  }
  if (G.phase === 'go') {
    if (opts.mode === 'ink') {
      const pct = Math.min(100, Math.round((G.ink / (G.need || 40)) * 100));
      return `<div class="panel-title">${opts.title}</div>
        <div class="panel-text">${opts.goTxt}</div>
        <div class="brew-bar ink-bar" id="fu-ink">
          <div class="brew-zone" style="left:${G.left}%;width:${G.width}%"></div>
          <div class="brew-marker" style="left:${G.pos}%"></div>
        </div>
        <div class="panel-text" id="${opts.tipId}">第 ${G.strokes + 1} 笔 · 按住石案运笔 · 墨 ${pct}%</div>
        <div class="panel-text" style="opacity:.45">按住不放，让笔锋在朱砂段里把墨吃满；手一松，这一笔就断。</div>
        <button class="btn ghost" data-close>收起（Esc）</button>`;
    }
    if (opts.mode === 'knots') {
      const seq = (G.order || []).map((i) => i + 1).join(' → ');
      const dots = ZHEN_POS.map((p, i) => `<button class="zhen-knot" data-knot="${i}" style="left:${p.x}%;top:${p.y}%">${i + 1}</button>`).join('');
      return `<div class="panel-title">${opts.title}</div>
        <div class="panel-text">${opts.goTxt}</div>
        <div class="zhen-map">${dots}</div>
        <div class="panel-text" id="${opts.tipId}">次序：${seq}　已踏 ${G.next}/5</div>
        <button class="btn ghost" data-close>收起（Esc）</button>`;
    }
    return `<div class="panel-title">${opts.title}</div>
      <div class="panel-text">${opts.goTxt}</div>
      <div class="brew-bar"><div class="brew-zone" style="left:${G.left}%;width:${G.width}%"></div><div class="brew-marker" style="left:${G.pos}%"></div></div>
      <div class="panel-text" id="${opts.tipId}">${opts.progressPrefix} ${G.hits}/3</div>
      <button class="btn gold" id="${opts.btnId}">${opts.btnTxt}</button>
      <button class="btn ghost" data-close>收起（Esc）</button>`;
  }
  return null;
}

/* G-12：旧法 · 符山石案（扫针画符）保留入口。
   新玩家走 panelFu（制符台）；旧档有旧符山进度时，可从制符台下方「旧法」进这里。
   产出仍走 bag.charm，done 键仍是 state.done.fu（旧档进度不丢、功德不重发）。 */
function panelFuOld() {
  const l = life.ensure(state);
  const p = timingPanel(FU, {
    title: '旧法 · 符山石案', mode: 'ink', goTxt: '旧法保留：按住石案，笔锋跟着你的手走。三笔，一笔一笔吃满墨。',
    ruinTxt: '墨在纸上散开，一道符成了黑团。',
    ruinHint: '纸是现成的，朱砂不是。下次运笔再稳些。',
    retryId: 'fu-retry', giveId: 'fu-give', giveTxt: '收笔', btnId: 'fu-btn', btnTxt: '收笔', tipId: 'fu-tip', progressPrefix: '符成',
  });
  if (p) return p;
  const herb = l.bag.herb || 0;
  return timingIntro(FU, {
    title: '旧法 · 符山石案', doneKey: 'fu',
    lore: '石案被历代的笔锋磨出了一道浅槽。你把纸按进槽里——正好合。',
    needTxt: `画一张旧法符：药材 ×2（现 ${herb}）· 两年；产无名「符」。`,
    enough: herb >= 2, openId: 'fu-open', openTxt: '铺纸 · 开画',
    gatherId: 'fu-gather', gatherTxt: '山下 · 采药去',
    matId: 'fu-mat', matTxt: '崖边 · 取符料',
    extraHtml: `<div class="g12-legacy-banner old"><div><b>旧法 · 保留</b><span>新制符已并入炼丹房 · 制符台（选符方、看火候，出有名字的符）。旧扫针仍可画，产出「符」在储物袋/斗法/渡劫照用。</span></div>
      <button class="btn gold" data-g12-go-new="fu">去新制符台</button></div>`,
  });
}
function panelZhen() {
  const l = life.ensure(state);
  const p = timingPanel(ZHEN, {
    title: '阵眼 · 窟心', mode: 'knots', goTxt: '窟心有五个阵眼，次序不定。照着上面的次序一个一个踏亮，踏错一步，阵纹就泄。',
    ruinTxt: '踏错了位，阵纹从缺口处泄了个干净。',
    ruinHint: '骨头经不起这么泄。下次照着次序来。',
    retryId: 'zhen-retry', giveId: 'zhen-give', giveTxt: '歇手', btnId: 'zhen-btn', btnTxt: '踏位', tipId: 'zhen-tip', progressPrefix: '阵成',
  });
  if (p) return p;
  const bone = l.bag.bone || 0;
  return timingIntro(ZHEN, {
    title: '阵眼 · 窟心', doneKey: 'zhen',
    lore: '窟心的地上残着旧阵纹，缺的那一角，刚好够你再落一座小的。',
    needTxt: `落一座阵：兽骨 ×2（现 ${bone}）· 两年。`,
    enough: bone >= 2, openId: 'zhen-open', openTxt: '清位 · 落阵',
    gatherId: 'zhen-gather', gatherTxt: '出窟 · 寻骨去',
    matId: 'zhen-mat', matTxt: '窟里 · 取阵料',
  });
}

/* 通用：把一次「扫针」小游戏绑到面板上。speed/收窄步长两处手感不同。 */
function timingOpen(cfg) {
  return openPanel(cfg.reopenId || cfg.panelId);
}
function timingGain(cfg) {
  return gain(cfg.doneKey || cfg.panelId, cfg.merit);
}
function bindTiming(G, cfg) {
  const l = life.ensure(state);
  const matBtn = cfg.matId ? document.getElementById(cfg.matId) : null;
  if (matBtn) {
    matBtn.addEventListener('click', () => {
      const r = craft.gather(state, cfg.gatherPlace || cfg.panelId);
      save();
      syncHud();
      if (life.isDead(state)) return showDeath();
      toast(r.ok ? `取到 ${r.names}` : r.why || '这里没有能带走的东西。');
      timingOpen(cfg);
    });
  }
  const open = document.getElementById(cfg.openId);
  if (open) {
    open.addEventListener('click', () => {
      if (!life.takeItem(state, cfg.costKey, cfg.costN)) { toast(`${cfg.costName}不够。`); return; }
      if (cfg.mode === 'ink') sfx('fu_start', true);
      life.spend(state, cfg.costYears);
      life.log(state, 'deed', `第 ${l.year} 年，你在${cfg.placeName}动起手来。${cfg.costN} 样${cfg.costName}，两年。`);
      G.hits = 0; G.gold = 0; G.phase = 'go';
      G.width = cfg.width0;
      G.left = 20 + Math.random() * (60 - G.width);
      if (cfg.mode === 'ink') { G.ink = 0; G.strokes = 0; G.holding = false; }
      if (cfg.mode === 'knots') { G.next = 0; G.order = shuffleKnots(); }
      save(); syncHud();
      if (life.isDead(state)) return showDeath();
      timingOpen(cfg);
    });
    return;
  }
  const gather = document.getElementById(cfg.gatherId);
  if (gather) {
    gather.addEventListener('click', () => {
      closePanel();
      fogTo(cfg.gatherTo, cfg.gatherTo === 'forest' ? '外围 · 迷雾森林' : cfg.placeName);
    });
    return;
  }
  const retry = document.getElementById(cfg.retryId);
  if (retry) {
    retry.addEventListener('click', () => {
      if (l.wu <= 0) return;
      l.wu -= 1;
      G.hits = 0; G.gold = 0; G.phase = 'go';
      G.width = cfg.width0;
      G.left = 20 + Math.random() * (60 - G.width);
      if (cfg.mode === 'ink') { G.ink = 0; G.strokes = 0; G.holding = false; }
      if (cfg.mode === 'knots') { G.next = 0; G.order = shuffleKnots(); }
      life.log(state, 'omen', cfg.retryLine);
      save(); syncHud();
      timingOpen(cfg);
    });
    return;
  }
  const give = document.getElementById(cfg.giveId);
  if (give) {
    give.addEventListener('click', () => { G.phase = 'idle'; closePanel(); });
    return;
  }
  if (cfg.mode === 'ink') return bindInk(G, cfg);
  if (cfg.mode === 'knots') return bindKnots(G, cfg);
  const btn = document.getElementById(cfg.btnId);
  if (!btn) return;
  const bar = panelRoot.querySelector('.brew-marker');
  const zone = panelRoot.querySelector('.brew-zone');
  const tip = document.getElementById(cfg.tipId);
  G.pos = 0; G.dir = 1;
  let prevT = 0;
  const step = (t) => {
    if (!prevT) prevT = t;
    const dt = Math.min(48, t - prevT) / 16.67;
    prevT = t;
    G.pos += cfg.speed * dt * G.dir;
    if (G.pos > 100) { G.pos = 100; G.dir = -1; }
    if (G.pos < 0) { G.pos = 0; G.dir = 1; }
    if (bar) bar.style.left = G.pos + '%';
    G.raf = requestAnimationFrame(step);
  };
  cancelAnimationFrame(G.raf);
  G.raf = requestAnimationFrame(step);
  btn.addEventListener('click', () => {
    const hit = G.pos >= G.left && G.pos <= G.left + G.width;
    if (!hit) {
      cancelAnimationFrame(G.raf);
      G.phase = 'ruin';
      life.log(state, 'deed', cfg.failLine);
      save(); syncHud();
      timingOpen(cfg);
      return;
    }
    G.hits += 1;
    if (Math.abs(G.pos - (G.left + G.width / 2)) <= G.width * 0.2) G.gold = (G.gold || 0) + 1;
    G.width = Math.max(cfg.widthMin, G.width - cfg.shrink);
    G.left = 20 + Math.random() * (60 - G.width);
    if (zone) { zone.style.left = G.left + '%'; zone.style.width = G.width + '%'; }
    if (G.hits >= 3) {
      cancelAnimationFrame(G.raf);
      G.phase = 'idle';
      const perfect = G.gold >= 3;
      const n = perfect ? 2 : 1;
      life.addItem(state, cfg.outKey, n);
      if (cfg.outKey === 'charm') life.mindDo(state, 'craft_fu', 1);
      life.log(state, 'deed', cfg.winLine(n, perfect));
      const first = !state.done[cfg.doneKey || cfg.panelId];
      timingGain(cfg);
      toast(`${cfg.winToast} · 得${cfg.outName} ×${n}${perfect ? '（笔笔正中）' : ''}${first ? ` · 功德 +${cfg.merit}` : ''}`);
      save(); syncHud();
      timingOpen(cfg);
    } else if (tip) {
      tip.textContent = `${cfg.progressPrefix} ${G.hits}/3`;
    }
  });
}

/* 成一次：符/玉各按 cfg 结算，画符三笔全正中才出双符 */
function timingWin(G, cfg, perfect) {
  G.phase = 'idle';
  if (cfg.outKey === 'charm') sfx('fu_done', true);
  const n = perfect ? 2 : 1;
  life.addItem(state, cfg.outKey, n);
  if (cfg.outKey === 'charm') life.mindDo(state, 'craft_fu', 1);
  life.log(state, 'deed', cfg.winLine(n, perfect));
  const first = !state.done[cfg.doneKey || cfg.panelId];
  timingGain(cfg);
  toast(`${cfg.winToast} · 得${cfg.outName} ×${n}${perfect ? '（笔笔正中）' : ''}${first ? ` · 功德 +${cfg.merit}` : ''}`);
  save(); syncHud();
  timingOpen(cfg);
}

/* 画符：按住石案运笔，笔锋在朱砂段里把墨吃满一笔；松手或出段即断 */
function bindInk(G, cfg) {
  const bar = document.getElementById('fu-ink');
  if (!bar) return;
  const zoneEl = panelRoot.querySelector('.brew-zone');
  const marker = panelRoot.querySelector('.brew-marker');
  const tip = document.getElementById(cfg.tipId);
  const need = G.need || 42;
  let prevT = 0;
  const fail = (why) => {
    if (G.phase !== 'go') return;
    cancelAnimationFrame(G.raf);
    G.holding = false;
    G.phase = 'ruin';
    life.log(state, 'deed', `${cfg.failLine}（${why}）`);
    save(); syncHud();
    timingOpen(cfg);
  };
  const step = (t) => {
    if (G.phase !== 'go') return;
    if (!prevT) prevT = t;
    const dt = Math.min(48, t - prevT) / 16.67;
    prevT = t;
    const sp = G.speed != null ? G.speed : cfg.speed;
    G.pos += sp * dt * G.dir;
    if (G.pos > 100) { G.pos = 100; G.dir = -1; }
    if (G.pos < 0) { G.pos = 0; G.dir = 1; }
    if (marker) marker.style.left = G.pos + '%';
    if (G.holding) {
      if (G.pos < G.left || G.pos > G.left + G.width) return fail('笔锋出了朱砂段');
      G.ink += dt;
      if (tip) tip.textContent = `第 ${G.strokes + 1} 笔 · 墨 ${Math.min(100, Math.round((G.ink / need) * 100))}%`;
      if (G.ink >= need) {
        G.strokes += 1;
        G.holding = false;
        G.ink = 0;
        if (Math.abs(G.pos - (G.left + G.width / 2)) <= G.width * 0.25) G.gold = (G.gold || 0) + 1;
        if (G.strokes >= 3) return timingWin(G, cfg, (G.gold || 0) >= 3);
        G.width = Math.max(cfg.widthMin, G.width - cfg.shrink);
        G.left = 20 + Math.random() * (60 - G.width);
        if (zoneEl) { zoneEl.style.left = G.left + '%'; zoneEl.style.width = G.width + '%'; }
        if (tip) tip.textContent = `第 ${G.strokes + 1} 笔 · 按住石案运笔 · 墨 0%`;
      }
    }
    G.raf = requestAnimationFrame(step);
  };
  const down = (e) => {
    e.preventDefault?.();
    if (G.phase !== 'go') return;
    if (cfg.outKey === 'charm') sfx('fu_start', true);
    G.holding = true;
    G.ink = 0;
  };
  const up = () => {
    if (G.phase !== 'go' || !G.holding) return;
    if (G.ink < need * 0.92) return fail('手一松，笔断了');
  };
  if (G._up) window.removeEventListener('pointerup', G._up);
  G._up = up;
  bar.addEventListener('pointerdown', down);
  window.addEventListener('pointerup', up);
  bar.addEventListener('pointerleave', up);
  cancelAnimationFrame(G.raf);
  prevT = 0;
  G.pos = 0;
  G.dir = 1;
  G.raf = requestAnimationFrame(step);
}

/* 布阵：五点乱序摆着，照上面给的次序踏亮，踏错即泄 */
function shuffleKnots() {
  const a = [0, 1, 2, 3, 4];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function bindKnots(G, cfg) {
  const dots = [...panelRoot.querySelectorAll('[data-knot]')];
  const tip = document.getElementById(cfg.tipId);
  const fail = () => {
    G.phase = 'ruin';
    life.log(state, 'deed', cfg.failLine);
    save(); syncHud();
    timingOpen(cfg);
  };
  if (!G.order) G.order = [0, 1, 2, 3, 4];
  dots.forEach((b) => b.addEventListener('click', () => {
    if (G.phase !== 'go') return;
    if (Number(b.dataset.knot) !== G.order[G.next]) return fail();
    b.classList.add('on');
    G.next += 1;
    if (tip) tip.textContent = `次序：${G.order.map((i) => i + 1).join(' → ')}　已踏 ${G.next}/5`;
    if (G.next >= 5) timingWin(G, cfg, false);
  }));
}

const FU_CFG = {
  mode: 'ink', inkNeed: 42,
  panelId: 'fu-old', reopenId: 'fu-old', doneKey: 'fu', gatherPlace: 'fu', placeName: '符山', openId: 'fu-open', gatherId: 'fu-gather', gatherTo: 'forest',
  retryId: 'fu-retry', giveId: 'fu-give', btnId: 'fu-btn', tipId: 'fu-tip',
  costKey: 'herb', costN: 2, costName: '药', costYears: 2,
  speed: 0.9, width0: 20, widthMin: 10, shrink: 4, merit: 20,
  outKey: 'charm', outName: '符', progressPrefix: '符成',
  failLine: `最后一笔歪了，纸墨同归于尽。`,
  retryLine: '你把那张歪掉的符抚平，凭经里的话，从头画起。',
  winLine: (n, perfect) => `第 ${life.ensure(state).year} 年，符成。${perfect ? '三笔全落在正中——' : ''}你收下 ${n} 张。`,
  winToast: '符成',
};
const ZHEN_CFG = {
  mode: 'knots',
  panelId: 'zhen', placeName: '阵眼', openId: 'zhen-open', gatherId: 'zhen-gather', gatherTo: 'map',
  retryId: 'zhen-retry', giveId: 'zhen-give', btnId: 'zhen-btn', tipId: 'zhen-tip',
  costKey: 'bone', costN: 2, costName: '骨', costYears: 2,
  speed: 1.15, width0: 16, widthMin: 9, shrink: 3, merit: 20,
  outKey: 'jade', outName: '玉', progressPrefix: '阵成',
  failLine: `最后一脚踏偏，阵纹泄了。`,
  retryLine: '你把泄掉的阵纹重新压回土里，凭经里的话，再落一遍。',
  winLine: (n, perfect) => `第 ${life.ensure(state).year} 年，阵成。${perfect ? '三踏全落在阵眼——' : ''}土里翻出 ${n} 枚玉。`,
  winToast: '阵成',
};

/* ============================== G-03 · 丹道 / 制符 ==============================
 * 炼丹房从「一键」变可玩：选方 → 投料 → 选火候（文火/武火/猛火/三煨）→ 成 / 败。
 * 规则与数据全在 alchemy.js / data_recipes.js；这里只负责把选择、成算、代价写清。
 * 两条线同在一屏两个页签：丹道（炼丹）/ 制符（画符），共用丹匣与开炉次数上限。 */
/* W7-D3 · 丹道 / 制符手感：选方 → 投料 → 火候/一笔 → 开炉 → 成丹/成符。
   规则与成败仍只走 alchemy.craft（成算/产出/代价不变）；这里只加投料、火候、开炉的节奏与手感。
   小游戏失误可原地重试，不扣料不扣年；只有点「开炉」那一瞬才真正结算。 */
const ALCH = { tab: 'dan', recipeId: null, result: null, note: null, stage: 'idle', heatId: null, feel: null };
const ALCH_FEEL = {
  timers: [], raf: 0, cleanup: null,
  holding: false, dragging: false,
  zoneLeft: 52, zoneWidth: 26,
};
const ALCH_STROKE_D = 'M 42 150 C 96 42 168 190 232 96 S 326 38 378 122';

function alchPid() {
  return panelRoot.dataset.pid === 'fu' ? 'fu' : 'alchemy';
}
function alchCancelFeel() {
  for (const id of ALCH_FEEL.timers) clearTimeout(id);
  ALCH_FEEL.timers = [];
  if (ALCH_FEEL.raf) { cancelAnimationFrame(ALCH_FEEL.raf); ALCH_FEEL.raf = 0; }
  if (ALCH_FEEL.cleanup) {
    try { ALCH_FEEL.cleanup(); } catch { /* ignore */ }
    ALCH_FEEL.cleanup = null;
  }
  ALCH_FEEL.holding = false;
  ALCH_FEEL.dragging = false;
}
function alchResetFlow(keepResult = false) {
  alchCancelFeel();
  ALCH.stage = 'idle';
  ALCH.heatId = null;
  ALCH.feel = null;
  if (!keepResult) ALCH.result = null;
}
function alchLater(fn, ms) {
  const id = setTimeout(() => {
    ALCH_FEEL.timers = ALCH_FEEL.timers.filter((x) => x !== id);
    fn();
  }, ms);
  ALCH_FEEL.timers.push(id);
  return id;
}
function alchBeat(name) {
  if (!ALCH.feel) return;
  ALCH.feel.beats = ALCH.feel.beats || {};
  ALCH.feel.beats[name] = Math.round((performance.now() - ALCH.feel.t0) * 10) / 10;
}
function alchReopen(line) {
  openPanel(alchPid());
}
function alchReduceMotion() {
  return document.documentElement.dataset.motion === 'reduce'
    || !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}
function alchStepsHtml(line, active) {
  const steps = [
    ['feed', '投料'],
    [line === 'fu' ? 'stroke' : 'heat', line === 'fu' ? '一笔' : '火候'],
    ['fire', line === 'fu' ? '落笔' : '开炉'],
    ['result', line === 'fu' ? '成符' : '成丹'],
  ];
  const idx = steps.findIndex((s) => s[0] === active);
  return `<div class="alch-steps" aria-hidden="true">${steps.map(([k, nm], i) =>
    `<span class="alch-step${i === idx ? ' on' : i < idx ? ' done' : ''}">${nm}</span>`).join('<i>·</i>')}</div>`;
}
function alchHeatInfo(line) {
  const r = alchemy.RECIPE_BY_ID[ALCH.recipeId];
  if (!r) return null;
  const h = alchemy.HEAT_BY_ID[ALCH.heatId] || alchemy.HEAT_BY_ID.wu;
  const p = alchemy.successParts(state, r, h.id);
  const q = alchemy.qualityFor(state, r, h.id);
  const years = alchYears((r.years || 1) + (h.extraYears || 0));
  return { r, h, p, q, years, cfg: alchemy.RECIPE_LINES[r.line] || alchemy.RECIPE_LINES.dan };
}

/** 真实耗时：高境一闭千年，按光阴倍数折算，面板上写的和扣的得是同一个数。 */
function alchYears(base) {
  return Math.max(1, Math.round((Number(base) || 1) * (life.yearFlowOf ? life.yearFlowOf(state) : 1)));
}

function alchFailLine(h) {
  const bits = [h.failKeep === 'half' ? '损一半料' : '材料全损'];
  if (h.failWound >= 1) bits.push('必炸炉伤');
  else if (h.failWound > 0) bits.push(`${Math.round(h.failWound * 100)}% 炸炉伤`);
  if (h.failSpan) bits.push(`折寿 ${h.failSpan} 年`);
  return bits.join(' · ');
}
function alchWhereText(where = []) {
  if (where.includes('any')) return '随时可用';
  return where.map((w) => items.WHERE_NAME[w] || w).join(' / ');
}
function alchIconOf(id) {
  const s = String(id || '');
  if (s.startsWith('p_')) return 'pill';
  if (s.startsWith('t_') || s.startsWith('c_')) return 'talisman';
  return '';
}
function alchSwordMarks(id) {
  return id === 'p_jianyi' || id === 't_jianyi' ? iconHtml('sword', 16) : '';
}
function alchLackHint(line, r) {
  const lack = alchemy.needDetail(state, r).filter((x) => !x.ok);
  const names = lack.map((x) => `${x.name}×${x.need - x.have}`).join('、');
  return `缺 ${names} · 去「${alchemy.RECIPE_LINES[line].gatherLabel}」凑，或后山/符山/百宝阁补齐`;
}

/* G-12：旧师承/旧符山进度只读判定。不迁移、不删除任何旧字段：
   有旧进度才露出「旧法」入口，新玩家只看见新法，不会两套混在一起。 */
function legacyCraftInfo(path) {
  const l = life.ensure(state);
  const c = l.craft && typeof l.craft === 'object' ? l.craft : null;
  const learned = !!(c && c.paths && c.paths[path]);
  const tries = (c && c.tries && c.tries[path]) || 0;
  let knownN = 0;
  if (c && learned && (path === 'dan' || path === 'fu')) {
    try { knownN = craft.recipesFor(state, path).length; } catch { knownN = 0; }
  }
  const doneFu = path === 'fu' && !!(state.done && state.done.fu);
  return { learned, tries, knownN, doneFu, legacy: learned || knownN > 0 || tries > 0 || doneFu };
}

function alchLegacyHtml(line) {
  const l = life.ensure(state);
  const info = legacyCraftInfo(line);
  if (!info.legacy) return '';
  const bits = [];
  if (info.learned || info.knownN > 0) {
    bits.push(`<div class="g12-old-row">
      <div><b>旧法 · 师承${line === 'dan' ? '丹方' : '符方'}（保留）</b>
        <span>${info.learned ? `已入旧师承${info.tries ? ` · 动过 ${info.tries} 次手` : ''}，新法成算仍 +4%` : '旧师承进度保留'}${info.knownN ? ` · 已开旧方 ${info.knownN} 张` : ''}。旧方仍可按旧法开炉，不再新增。</span></div>
      <button class="btn ghost" data-g12-old-craft="${line}">开旧炉</button>
    </div>`);
  }
  if (line === 'fu') {
    bits.push(`<div class="g12-old-row">
      <div><b>旧法 · 符山石案（扫针）</b>
        <span>旧扫针画符保留（药材×2 · 两年，产无名「符」）；新制符用上面的符方与火候。</span></div>
      <button class="btn ghost" data-g12-old-fu>旧法画符</button>
    </div>`);
    const canSoil = (l.bag.blood || 0) >= 1 && (l.bag.hide || 0) >= 1;
    bits.push(`<div class="g12-old-row">
      <div><b>旧法 · 土法制符</b>
        <span>兽血 ×1 + 兽皮 ×1 → 符 ×1（一年）。旧法保留，不占新法 16 炉。</span></div>
      <button class="btn ghost" data-g12-old-charm ${canSoil ? '' : 'disabled'}>土法制符</button>
    </div>`);
  }
  return `<div class="g12-old-box">
    <div class="g12-old-head">旧法 · 保留入口</div>
    ${bits.join('')}
    <div class="g12-old-foot">旧法不删档：已入的师承、已开的旧方、旧材料与符/丹都还在；新法以本页为准。</div>
  </div>`;
}

function alchListView(line) {
  const lim = alchemy.limitInfo(state);
  const cfg = alchemy.RECIPE_LINES[line] || alchemy.RECIPE_LINES.dan;
  const strip = alchemy.materialStrip(state, line);
  const recipes = alchemy.RECIPES.filter((r) => r.line === line);
  const matsHtml = strip.map((m) => `<span class="alch-mat${m.n ? '' : ' zero'}"><b>${m.name}</b><em>×${m.n}</em></span>`).join('');
  const rows = recipes.map((r) => {
    const need = alchemy.needDetail(state, r);
    const gate = alchemy.canCraft(state, r, 'wu');
    const base = Math.round((r.success || 0) * 100);
    const btn = gate.ok
      ? `<button class="btn gold" data-alch-pick="${r.id}">选这方 · 看火候</button>`
      : gate.code === 'mats'
        ? '<button class="btn ghost" disabled>缺料</button>'
        : `<button class="btn ghost" disabled>${gate.code === 'limit' ? '炉次已满' : '不可'}</button>`;
    return `<div class="alch-recipe${gate.ok ? '' : ' lack'}">
      <div class="alch-rec-head">
        ${iconHtml(alchIconOf(r.out), 20)}<b>${r.name}</b><span class="alch-tier">${'一二三'[r.tier - 1] || r.tier}阶</span>
        <span class="alch-out">→ ${alchemy.OUTPUT_NAMES[r.out] || r.name}${(r.outN || 1) > 1 ? ` ×${r.outN}` : ''} · ${r.outQuality || '中品'}</span>
      </div>
      <div class="alch-need">
        ${need.map((x) => `<i class="${x.ok ? 'ok' : 'lack'}">${x.name} ${x.have}/${x.need}</i>`).join('')}
        <span class="alch-years">耗 ${alchYears(r.years || 1)} 年</span><span class="alch-base">成算 ${base}%</span>
      </div>
      <div class="alch-flavor">${r.text || ''}</div>
      ${gate.ok ? '' : `<div class="alch-lack">${gate.code === 'mats' ? alchLackHint(line, r) : gate.why}</div>`}
      <div class="alch-rec-foot">${btn}</div>
    </div>`;
  }).join('');

  const products = alchemy.ownedProducts(state);
  const productsHtml = products.length
    ? products.map((p) => {
        const usable = items.canUse(state, p.id, 'any').ok;
        const useBtn = usable ? `<button class="btn ghost alch-use" data-alch-use="${p.id}">用</button>` : '';
        const price = shop.sellPrice(p.id);
        return `<div class="alch-item">
          <div class="alch-item-main">${iconHtml(alchIconOf(p.id), 24)}<b>${p.name}</b><span class="alch-q q-${p.quality}">${p.quality}</span><em>×${p.n}</em>${alchSwordMarks(p.id)}
            <span>${p.desc || ''}</span><i>${alchWhereText(p.where)}${price ? ` · 百宝阁收 ${price} 灵石` : ''}</i></div>
          ${useBtn}
        </div>`;
      }).join('')
    : '<div class="alch-empty">匣子还空着。选一张方子，开第一炉。</div>';

  return `<div class="alch-tabs">
      ${['dan', 'fu'].map((k) => `<button class="alch-tab${k === line ? ' on' : ''}" data-alch-tab="${k}">${alchemy.RECIPE_LINES[k].name} · ${k === 'dan' ? '炼丹' : '画符'}</button>`).join('')}
    </div>
    <div class="alch-status">
      <span>此生开炉 <b>${lim.used}/${lim.max}</b> · 丹道 ${lim.byLine.dan} 炉 · 制符 ${lim.byLine.fu} 炉</span>
      <span class="alch-cap">${lim.left > 0 ? `还能开 ${lim.left} 炉` : '炉次已满'}</span>
    </div>
    <div class="alch-list-layout">
      <div class="alch-main">
        <div class="bio-sec">${cfg.name}方子（${recipes.length} 张）</div>
        <div class="alch-grid">${rows}</div>
        ${alchLegacyHtml(line)}
      </div>
      <aside class="alch-side">
        <div class="alch-mats">
          <div class="alch-mat-head">手上的料</div>
          <div class="alch-mat-list">${matsHtml || '<span class="alch-dim">空</span>'}</div>
          <button class="btn ghost alch-gather" data-alch-gather="${line}">${cfg.gatherLabel}（一年）</button>
          <div class="alch-gather-hint">${cfg.gatherHint.replace('耗 1 年', `耗 ${alchYears(1)} 年`)}</div>
        </div>
        ${products.length ? `<div class="alch-cabinet"><div class="bio-sec">丹匣 · 符囊（${products.reduce((a, b) => a + b.n, 0)} 件）</div>
        <div class="alch-items">${productsHtml}</div></div>`
          : '<div class="alch-cabinet"><div class="bio-sec">丹匣 · 符囊</div><div class="alch-empty">匣子还空着。选一张方子，开第一炉。</div></div>'}
        ${life.pillStock(state) > 0
          ? `<button class="btn ghost alch-sell" id="alch-sell">把丹卖给山下（${life.pillStock(state)} 颗 · ${life.bestPillQuality(state)}）</button>`
          : ''}
        <div class="alch-tip">做出来的丹符：储物袋里「用」；渡劫台、闭关洞府、斗法里各按时候用；也能拿来还账、送礼、卖百宝阁。</div>
      </aside>
    </div>`;
}

function alchHeatView(line) {
  const r = alchemy.RECIPE_BY_ID[ALCH.recipeId];
  if (!r) return alchListView(line);
  const cfg = alchemy.RECIPE_LINES[r.line] || alchemy.RECIPE_LINES.dan;
  const need = alchemy.needDetail(state, r);
  const parts = alchemy.successParts(state, r, 'wu');
  const recipeMats = need.map((x) => `<i class="${x.ok ? 'ok' : 'lack'}">${x.name} ${x.have}/${x.need}</i>`).join('');
  const heatCards = alchemy.HEAT_LEVELS.map((h) => {
    const p = alchemy.successParts(state, r, h.id);
    const q = alchemy.qualityFor(state, r, h.id);
    const years = alchYears((r.years || 1) + (h.extraYears || 0));
    return `<div class="alch-heat h-${h.id}">
      <div class="alch-heat-head"><span class="alch-heat-glyph">${h.glyph}</span><div><b>${h.name}</b><em>${h.sub}</em></div></div>
      <div class="alch-heat-rate"><b>${p.pct}%</b><span>成算</span><i><b style="width:${p.pct}%"></b></i></div>
      <div class="alch-heat-facts">
        <span>品质 → <b>${q}</b></span>
        <span>产出 1 件${h.extraOutChance ? `（${Math.round(h.extraOutChance * 100)}% 多出一件）` : ''}</span>
        <span>耗时 ${years} 年</span>
        <span>失败：${alchFailLine(h)}</span>
      </div>
      <div class="alch-heat-desc">${h.desc}</div>
      <button class="btn gold alch-craft-btn" data-alch-craft="${h.id}">${h.name} · ${r.line === 'fu' ? '铺纸' : '起火'}</button>
    </div>`;
  }).join('');
  return `<div class="alch-head-row">
      <button class="btn ghost" data-alch-back>← 换一张方子</button>
      <span class="alch-cap">此生还能开 ${alchemy.limitInfo(state).left} 炉</span>
    </div>
    <div class="alch-selected">
      <div class="alch-sel-title">${iconHtml(alchIconOf(r.out), 28)}<b>${r.name}</b><span class="alch-tier">${'一二三'[r.tier - 1] || r.tier}阶</span><em>→ ${alchemy.OUTPUT_NAMES[r.out] || r.name} ×${r.outN || 1}</em></div>
      <div class="alch-flavor">${r.text || ''}</div>
      <div class="alch-need">${recipeMats}<span class="alch-years">耗 ${alchYears(r.years || 1)} 年</span></div>
      <div class="alch-formula">成算：方 ${parts.basePct}%${parts.heat ? ` · 火候 ${parts.heat > 0 ? '+' : ''}${Math.round(parts.heat * 100)}%` : ''}${parts.mastery ? ` · 熟手 +${Math.round(parts.mastery * 100)}%` : ''}${parts.path ? ` · 师承 +${Math.round(parts.path * 100)}%` : ''}${parts.spirit ? ` · 灵根/天赋 +${Math.round(parts.spirit * 100)}%` : ''}${parts.karma ? ` · 业 ${Math.round(parts.karma * 100)}%` : ''}（各火候另加/减）</div>
    </div>
    <div class="alch-heat-hint">${r.line === 'fu'
      ? '选一档火候起步：入料后按住石案，顺朱砂轨迹一笔画到底，再落笔成符。'
      : '选一档火候起步：入料后按住炉门蓄火，停在绿区松手定火，再开炉。'}</div>
    <div class="bio-sec alch-heat-title">选火候（一炉只走一档）</div>
    <div class="alch-heat-grid">${heatCards}</div>`;
}

/* W7-D3：投料 / 火候 / 一笔 / 开炉各占一段，节奏、停顿与音效分开。 */
function alchFeedView(line, info) {
  const { r, h, p } = info;
  const need = alchemy.needDetail(state, r);
  const chips = need.map((x, i) =>
    `<span class="alch-feed-mat" style="--i:${i}"><b>${x.name}</b><em>×${x.need}</em></span>`).join('');
  return `<div class="alch-head-row">
      <button class="btn ghost" data-alch-back>← 换一张方子</button>
      <span class="alch-cap">投料不耗年 · 开炉才结算</span>
    </div>
    ${alchStepsHtml(r.line, 'feed')}
    <div class="alch-selected alch-stage-card">
      <div class="alch-sel-title">${iconHtml(alchIconOf(r.out), 28)}<b>${r.name}</b><span class="alch-tier">${h.name}</span><em>成算 ${p.pct}%</em></div>
      <div class="alch-feed-stage">
        <div class="alch-furnace${r.line === 'fu' ? ' fu' : ''}" aria-hidden="true"><i></i><b>${r.line === 'fu' ? '纸' : '炉'}</b></div>
        <div class="alch-feed-mats">${chips}</div>
      </div>
      <div class="alch-stage-line" id="alch-feed-tip">${r.line === 'fu' ? '纸铺平了，朱砂在砚里慢慢化开。' : '药摆上炉沿，炉底还冷着。'}</div>
      <button class="btn gold alch-stage-btn" id="alch-feed-btn">${r.line === 'fu' ? '铺纸 · 投料' : '投料入炉'}</button>
    </div>`;
}

function alchHeatGameView(line, info) {
  const { r, h, p, q } = info;
  const zl = ALCH_FEEL.zoneLeft;
  const zw = ALCH_FEEL.zoneWidth;
  return `<div class="alch-head-row">
      <button class="btn ghost" data-alch-back>← 换一张方子</button>
      <span class="alch-cap">绿区松手 · 不耗年</span>
    </div>
    ${alchStepsHtml('dan', 'heat')}
    <div class="alch-selected alch-stage-card">
      <div class="alch-sel-title">${iconHtml(alchIconOf(r.out), 28)}<b>${r.name}</b><span class="alch-tier">${h.name}</span><em>成算 ${p.pct}%</em></div>
      <div class="alch-stage-line">${h.desc}</div>
      <div class="alch-fire-wrap">
        <div class="alch-firebar" id="alch-firebar" role="application" aria-label="按住蓄火，绿区松手定火">
          <div class="alch-fire-fill" id="alch-fire-fill"></div>
          <div class="alch-fire-zone" style="left:${zl}%;width:${zw}%"></div>
          <div class="alch-fire-marker" id="alch-fire-marker" style="left:0%"></div>
        </div>
        <div class="alch-fire-tip" id="alch-fire-tip">按住炉门蓄火，指针进绿区后松手定火。</div>
      </div>
      <div class="alch-stage-line">品质 → ${q} · 失败：${alchFailLine(h)}</div>
    </div>`;
}

function alchStrokeView(line, info) {
  const { r, h, p, q } = info;
  return `<div class="alch-head-row">
      <button class="btn ghost" data-alch-back>← 换一张方子</button>
      <span class="alch-cap">一笔到底 · 不耗年</span>
    </div>
    ${alchStepsHtml('fu', 'stroke')}
    <div class="alch-selected alch-stage-card">
      <div class="alch-sel-title">${iconHtml(alchIconOf(r.out), 28)}<b>${r.name}</b><span class="alch-tier">${h.name}</span><em>成算 ${p.pct}%</em></div>
      <div class="alch-stroke-wrap">
        <svg class="alch-stroke-svg" id="alch-stroke-svg" viewBox="0 0 420 220" preserveAspectRatio="none" role="application" aria-label="按住笔锋起点，顺着朱砂轨迹一笔画到底">
          <path class="alch-stroke-guide" d="${ALCH_STROKE_D}" />
          <path class="alch-stroke-ink" id="alch-stroke-ink" d="${ALCH_STROKE_D}" />
          <circle class="alch-stroke-start" cx="42" cy="150" r="6" />
          <circle class="alch-stroke-end" cx="378" cy="122" r="6" />
          <circle class="alch-stroke-dot" id="alch-stroke-dot" cx="42" cy="150" r="5" />
        </svg>
        <div class="alch-stroke-tip" id="alch-stroke-tip">按住笔锋起点，顺着墨线拖到终点；松早了会断笔。</div>
      </div>
      <div class="alch-stage-line">品质 → ${q} · 失败：${alchFailLine(h)}</div>
    </div>`;
}

function alchMissView(line, info) {
  const { r, h, p } = info;
  const miss = line === 'fu' ? (ALCH.feel && ALCH.feel.stroke) : (ALCH.feel && ALCH.feel.heat);
  const title = line === 'fu' ? '一笔没落成' : '火候偏了半分';
  const detail = line === 'fu'
    ? (miss && miss.side === 'short'
      ? `差一点 · 笔已经走到 ${miss.pct}%，最后一截没接上。`
      : '差一点 · 笔锋滑出了朱砂线。')
    : `差一点 · 松手${miss && miss.side === '早' ? '早了' : '晚了'}（落在 ${miss ? miss.pos : 0}%，绿区 ${ALCH_FEEL.zoneLeft}–${ALCH_FEEL.zoneLeft + ALCH_FEEL.zoneWidth}%）。`;
  const art = line === 'fu'
    ? `<div class="alch-stroke-wrap alch-stroke-miss"><svg class="alch-stroke-svg" viewBox="0 0 420 220" preserveAspectRatio="none" aria-hidden="true">
        <path class="alch-stroke-guide" d="${ALCH_STROKE_D}" />
        <path class="alch-stroke-ink" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${Math.max(0, Math.min(100, 100 - (miss && miss.pct ? miss.pct : 0)))}" d="${ALCH_STROKE_D}" />
        <circle class="alch-stroke-start" cx="42" cy="150" r="6" /><circle class="alch-stroke-end" cx="378" cy="122" r="6" />
      </svg></div>`
    : `<div class="alch-fire-wrap alch-fire-miss"><div class="alch-firebar"><div class="alch-fire-fill" style="width:${miss ? miss.pos : 0}%"></div><div class="alch-fire-zone" style="left:${ALCH_FEEL.zoneLeft}%;width:${ALCH_FEEL.zoneWidth}%"></div><div class="alch-fire-marker" style="left:${miss ? miss.pos : 0}%"></div></div></div>`;
  return `<div class="alch-head-row">
      <button class="btn ghost" data-alch-back>← 换一张方子</button>
      <span class="alch-cap">不耗料 · 不耗年</span>
    </div>
    ${alchStepsHtml(line, line === 'fu' ? 'stroke' : 'heat')}
    <div class="alch-result bad alch-miss-card">
      <div class="alch-res-seal">差</div>
      <div class="alch-res-title">${title} · ${r.name}</div>
      <div class="alch-res-sub">${h.name} · 成算 ${p.pct}% · 还没开炉</div>
      ${art}
      <div class="alch-res-msg">${detail}</div>
      <div class="alch-near-sub">${line === 'fu' ? '手记住这一笔，再落一次——纸和朱砂都还在。' : '火候还在手里，再蓄一次——料一点没动。'}</div>
    </div>
    <div class="alch-res-acts">
      <button class="btn gold" id="alch-retry-feel">${line === 'fu' ? '再落一笔' : '再蓄一次'}</button>
      <button class="btn ghost" data-alch-back>换一张方子</button>
    </div>`;
}

function alchFireView(line, info) {
  const { r, h, p, q, years, cfg } = info;
  const feel = line === 'fu' ? (ALCH.feel && ALCH.feel.stroke) : (ALCH.feel && ALCH.feel.heat);
  const feelTxt = line === 'fu'
    ? `一笔 · ${(feel && feel.grade) || '已落定'}`
    : `火候 · ${(feel && feel.grade) || '已定住'}`;
  return `<div class="alch-head-row">
      <button class="btn ghost" data-alch-back>← 换一张方子</button>
      <span class="alch-cap">开炉才结算</span>
    </div>
    ${alchStepsHtml(line, 'fire')}
    <div class="alch-selected alch-stage-card alch-ready-card">
      <div class="alch-sel-title">${iconHtml(alchIconOf(r.out), 28)}<b>${r.name}</b><span class="alch-tier">${h.name}</span><em>成算 ${p.pct}%</em></div>
      <div class="alch-stage-line">${feelTxt} · 品质 → ${q} · 耗 ${years} 年</div>
      <div class="alch-fire-ready${line === 'fu' ? ' fu' : ''}" aria-hidden="true"><i></i><i></i><i></i></div>
      <div class="alch-stage-line">点下去才掷成算：失败按「${alchFailLine(h)}」收代价。</div>
      <button class="btn gold alch-stage-btn" id="alch-fire-btn">${line === 'fu' ? `${cfg.verb}成符` : '开炉'}</button>
    </div>`;
}

function alchFiringView(line, info) {
  const { r, h, years } = info;
  return `${alchStepsHtml(line, 'fire')}
    <div class="alch-selected alch-stage-card alch-firing-card${line === 'fu' ? ' fu' : ''}">
      <div class="alch-sel-title"><b>${line === 'fu' ? '落笔 · ' : '开炉 · '}${r.name}</b><span class="alch-tier">${h.name}</span><em>${years} 年</em></div>
      <div class="alch-firing-art" aria-hidden="true"><i></i><i></i><i></i><b>${line === 'fu' ? '符' : '丹'}</b></div>
      <div class="alch-stage-line">${line === 'fu' ? '笔锋落纸，朱砂顺着纹路走……' : '炉火转旺，炉盖轻轻响了一声……'}</div>
    </div>`;
}

function alchResultView(line) {
  const res = ALCH.result;
  if (!res) return alchListView(line);
  const ok = res.success;
  const near = !ok && res.nearMiss;
  const l = life.ensure(state);
  const lost = Object.entries(res.paid || {})
    .map(([id, n]) => {
      const ref = (res.refunded || {})[id] || 0;
      return `${alchemy.matName(id)} −${n - ref}${ref ? `（收回 ${ref}）` : ''}`;
    }).join('、');
  const cfg = alchemy.RECIPE_LINES[res.line] || alchemy.RECIPE_LINES.dan;
  const gotItem = ok ? items.BY_ID[res.itemId] : null;
  const price = ok ? shop.sellPrice(res.itemId) : 0;
  const feel = ALCH.feel || {};
  const feelTxt = res.line === 'fu'
    ? `笔意 · ${(feel.stroke && feel.stroke.grade) || '一笔落定'}`
    : `火候 · ${(feel.heat && feel.heat.grade) || '火候定住'}`;
  const rollPct = res.rollPct != null ? res.rollPct : null;
  const nearHtml = !ok ? `<div class="alch-near${near ? ' close' : ''}">
      <span class="alch-near-stamp">${near ? '差一点' : '未成'}</span>
      <div class="alch-roll" aria-hidden="true">
        <i class="alch-roll-track">
          <b style="left:${Math.max(0, Math.min(100, res.chancePct))}%"></b>
          <em style="left:${Math.max(0, Math.min(100, rollPct || 0))}%"></em>
        </i>
      </div>
      <div class="alch-near-line"><span class="alch-near-feel">${feelTxt}</span> · <b>成算 ${res.chancePct}% · 这一手落在 ${rollPct != null ? rollPct : '—'}%</b>${res.marginPct != null ? ` · 差 ${res.marginPct} 分` : ''}</div>
      <div class="alch-near-sub">${near
        ? (res.line === 'fu' ? '符已成了大半，最后一笔没收住——手记住这一下，再来。' : '炉里已经起了丹香，再稳半息就成了。')
        : (res.line === 'fu' ? '笔意还差一截；换张符方，或换一档火候再试。' : '火候还差一截；换一档火候，或再稳一稳手。')}</div>
    </div>` : '';
  return `<div class="alch-result ${ok ? 'ok' : 'bad'}${ok && res.quality ? ` q-${res.quality}` : ''}${near ? ' near' : ''}">
      <div class="alch-res-seal">${ok ? '成' : '败'}</div>
      <div class="alch-res-title">${ok ? `${cfg.verb}成了` : `${cfg.verb}没成`} · ${res.recipeName}</div>
      <div class="alch-res-sub">${res.heatName} · 成算 ${res.chancePct}%${rollPct != null ? ` · 落在 ${rollPct}%` : ''} · 耗 ${res.years} 年</div>
      ${ok ? `<div class="alch-res-feel">${feelTxt}${res.marginPct != null ? ` · 稳 ${res.marginPct} 分` : ''}</div>` : ''}
      ${ok ? `<div class="alch-res-get">${iconHtml(alchIconOf(res.itemId), 32)}<b>${res.itemName}</b><span class="alch-q q-${res.quality}">${res.quality}</span><em>×${res.n}</em>${alchSwordMarks(res.itemId)}${res.extra ? '<i>火候多逼出一件</i>' : ''}</div>` : ''}
      ${nearHtml}
      <div class="alch-res-msg">${res.msg}${!ok && res.failText && res.failText !== res.msg ? `<br><span class="alch-res-failnote">${res.failText}</span>` : ''}</div>
      <div class="alch-res-lines">
        ${ok ? '' : `<span>材料：${lost || '—'}</span>`}
        ${ok && gotItem ? `<span>可用：${alchWhereText(gotItem.where || ['any'])} · 百宝阁收 ${price} 灵石</span>` : ''}
        ${res.wound ? `<span>伤：${res.wound.name}（养到第 ${res.wound.until} 年）</span>` : ''}
        ${res.spanLoss ? `<span>折寿 ${res.spanLoss} 年</span>` : ''}
        <span>此生开炉 ${res.used}/${res.max}（余 ${res.left}）</span>
      </div>
    </div>
    <div class="alch-res-acts">
      <button class="btn gold" id="alch-again">再开一炉</button>
      ${ok ? '<button class="btn ghost" id="alch-to-bag">去储物袋用</button>' : ''}
    </div>`;
}

function alchPanelHtml(line, opts = {}) {
  const ln = line === 'fu' ? 'fu' : 'dan';
  const cfg = alchemy.RECIPE_LINES[ln];
  const info = alchHeatInfo(ln);
  const inFlow = info && ALCH.stage && ALCH.stage !== 'idle' && ALCH.stage !== 'result';
  const body = inFlow
    ? (ALCH.stage === 'feed' ? alchFeedView(ln, info)
      : ALCH.stage === 'heat' ? alchHeatGameView(ln, info)
      : ALCH.stage === 'stroke' ? alchStrokeView(ln, info)
      : ALCH.stage === 'miss' ? alchMissView(ln, info)
      : ALCH.stage === 'fire' ? alchFireView(ln, info)
      : ALCH.stage === 'firing' ? alchFiringView(ln, info)
      : alchListView(ln))
    : (ALCH.result ? alchResultView(ln) : (ALCH.recipeId ? alchHeatView(ln) : alchListView(ln)));
  const mode = inFlow ? 'play' : (ALCH.result ? 'result' : (ALCH.recipeId ? 'heat' : 'list'));
  return `<div class="alch-page" data-line="${ln}">
    <header class="alch-top">
      <div class="alch-brand">
        <span class="alch-seal" aria-hidden="true">${ln === 'fu' ? '符' : '丹'}</span>
        <div class="alch-brand-text">
          <div class="panel-title">${opts.title || cfg.panel}</div>
          <span class="alch-sub">${opts.sub || (ln === 'dan' ? '选方 · 投料 · 看火候 · 成丹或炸炉' : '选符方 · 投料 · 看火候 · 成符或烧纸')}</span>
        </div>
      </div>
      <button class="btn ghost alch-top-close" data-close>返回舆图<span class="r40-kbd">Esc</span></button>
    </header>
    <main class="alch-body alch-mode-${mode}">
      ${opts.note ? `<div class="alch-migrate">${opts.note}</div>` : ''}
      ${hourTipHtml('alchemy')}
      ${body}
    </main>
  </div>`;
}

function panelAlchemy(arg) {
  const want = arg === 'fu' || arg === 'dan' ? arg
    : (arg && typeof arg === 'object' && (arg.tab === 'fu' || arg.tab === 'dan') ? arg.tab : null);
  if (want) { ALCH.tab = want; alchResetFlow(); ALCH.recipeId = null; }
  const line = ALCH.tab === 'fu' ? 'fu' : 'dan';
  return alchPanelHtml(line);
}

/* G-12：符山石案 → 新制符台。旧扫针/旧师承符方在下方「旧法」保留。 */
function panelFu() {
  ALCH.tab = 'fu';
  const info = legacyCraftInfo('fu');
  const note = info.legacy
    ? '符山石案已并入炼丹房 · 制符台：新法在这里选符方、看火候、成符。旧法（师承旧符方 / 符山扫针 / 土法制符）仍在下方保留，进度与产出都不丢。'
    : '符山石案已并入炼丹房 · 制符台：选符方、投料、看火候、成符。旧「扫针」只作旧法保留，新玩家从本页走即可。';
  return alchPanelHtml('fu', { title: '符山 · 制符台', note });
}

function alchStartFeedDrop() {
  const info = alchHeatInfo();
  if (!info || ALCH.stage !== 'feed') return;
  const { r } = info;
  const line = r.line;
  const count = Math.max(1, Object.keys(r.need || {}).length);
  alchBeat('feedStart');
  sfx(line === 'fu' ? 'page' : 'click', true);
  for (let i = 1; i < count; i++) alchLater(() => { if (ALCH.stage === 'feed') sfx('click', true); }, 150 * i);
  const stageEl = panelRoot.querySelector('.alch-feed-stage');
  const btn = document.getElementById('alch-feed-btn');
  const tip = document.getElementById('alch-feed-tip');
  if (stageEl) stageEl.classList.add('feeding');
  if (btn) { btn.disabled = true; btn.textContent = line === 'fu' ? '铺纸中…' : '入炉中…'; }
  if (tip) tip.textContent = line === 'fu' ? '纸铺开了，朱砂在砚里化开……' : '药落进炉心，炉底先亮了一点……';
  const ms = alchReduceMotion() ? 120 : 380 + 190 * count;
  alchLater(() => {
    if (ALCH.stage !== 'feed') return;
    if (ALCH.feel) ALCH.feel.feed = { count, ms };
    alchBeat('feedDone');
    ALCH.stage = line === 'fu' ? 'stroke' : 'heat';
    alchBeat(ALCH.stage + 'Start');
    sfx('open', true);
    alchReopen(line);
  }, ms);
}

function bindAlchHeatBar(bar) {
  const marker = document.getElementById('alch-fire-marker');
  const fill = document.getElementById('alch-fire-fill');
  const tip = document.getElementById('alch-fire-tip');
  const zl = ALCH_FEEL.zoneLeft;
  const zw = ALCH_FEEL.zoneWidth;
  let pos = 0;
  let dir = 1;
  let holding = false;
  let raf = 0;
  let lastT = 0;
  const paint = () => {
    if (marker) marker.style.left = pos + '%';
    if (fill) fill.style.width = pos + '%';
  };
  const step = (t) => {
    if (!holding) { raf = 0; return; }
    if (!lastT) lastT = t;
    const dt = Math.min(50, t - lastT);
    lastT = t;
    pos += (100 / (alchReduceMotion() ? 260 : 1050)) * dt * dir;
    if (pos >= 100) { pos = 100; dir = -1; }
    if (pos <= 0) { pos = 0; dir = 1; }
    paint();
    raf = requestAnimationFrame(step);
    ALCH_FEEL.raf = raf;
  };
  const down = (e) => {
    e.preventDefault?.();
    if (ALCH.stage !== 'heat' || holding) return;
    holding = true;
    ALCH_FEEL.holding = true;
    pos = 0;
    dir = 1;
    lastT = 0;
    bar.classList.add('holding');
    if (tip) tip.textContent = '火起来了……看准绿区，松手定火。';
    paint();
    sfx('click', true);
    try { bar.setPointerCapture?.(e.pointerId); } catch { /* ignore */ }
    if (raf) cancelAnimationFrame(raf);
    raf = requestAnimationFrame(step);
    ALCH_FEEL.raf = raf;
  };
  const up = () => {
    if (!holding) return;
    holding = false;
    ALCH_FEEL.holding = false;
    bar.classList.remove('holding');
    if (raf) { cancelAnimationFrame(raf); raf = 0; ALCH_FEEL.raf = 0; }
    if (ALCH.stage !== 'heat' || !ALCH.feel) return;
    const hit = pos >= zl && pos <= zl + zw;
    const center = zl + zw / 2;
    const acc = hit ? Math.max(0, 1 - Math.abs(pos - center) / (zw / 2)) : 0;
    alchBeat('heatStop');
    if (hit) {
      const grade = acc >= 0.62 ? '正中' : '正好';
      ALCH.feel.heat = { hit: true, pos: Math.round(pos), acc: Math.round(acc * 100) / 100, grade };
      sfx('seal', true);
      if (tip) tip.textContent = `火候定住 · ${grade}`;
      bar.classList.add('hit');
      ALCH_FEEL.cleanup?.();
      ALCH_FEEL.cleanup = null;
      alchLater(() => {
        if (ALCH.stage !== 'heat') return;
        ALCH.stage = 'fire';
        alchBeat('fireReady');
        alchReopen('dan');
      }, alchReduceMotion() ? 80 : 220);
    } else {
      ALCH.feel.heat = { hit: false, pos: Math.round(pos), side: pos < zl ? '早' : '晚' };
      sfx('bad', true);
      ALCH.stage = 'miss';
      alchBeat('heatMiss');
      ALCH_FEEL.cleanup?.();
      ALCH_FEEL.cleanup = null;
      alchReopen('dan');
    }
  };
  bar.addEventListener('pointerdown', down);
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);
  ALCH_FEEL.cleanup = () => {
    if (raf) cancelAnimationFrame(raf);
    window.removeEventListener('pointerup', up);
    window.removeEventListener('pointercancel', up);
  };
}

function bindAlchStroke(svg) {
  const path = svg.querySelector('.alch-stroke-guide');
  const ink = document.getElementById('alch-stroke-ink');
  const dot = document.getElementById('alch-stroke-dot');
  const tip = document.getElementById('alch-stroke-tip');
  if (!path) return;
  const len = path.getTotalLength ? path.getTotalLength() : 1000;
  if (ink) {
    ink.style.strokeDasharray = `${len}`;
    ink.style.strokeDashoffset = `${len}`;
  }
  const N = 100;
  const pts = [];
  for (let i = 0; i <= N; i++) {
    try { pts.push(path.getPointAtLength(len * i / N)); } catch { pts.push({ x: 42, y: 150 }); }
  }
  let idx = 0;
  let tracing = false;
  let maxOff = 0;
  let sumOff = 0;
  let offN = 0;
  const toSvg = (e) => {
    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return { x: 0, y: 0 };
    return {
      x: ((e.clientX - rect.left) / rect.width) * 420,
      y: ((e.clientY - rect.top) / rect.height) * 220,
    };
  };
  const paint = () => {
    const p = pts[idx];
    if (ink) ink.style.strokeDashoffset = `${len * (1 - idx / N)}`;
    if (dot && p) { dot.setAttribute('cx', String(Math.round(p.x * 10) / 10)); dot.setAttribute('cy', String(Math.round(p.y * 10) / 10)); }
    if (tip) tip.textContent = `一笔 · ${Math.round((idx / N) * 100)}%`;
  };
  const cleanup = () => {
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    window.removeEventListener('pointercancel', up);
    ALCH_FEEL.cleanup = null;
  };
  const finish = (why) => {
    if (!tracing) return;
    tracing = false;
    ALCH_FEEL.dragging = false;
    svg.classList.remove('tracing');
    cleanup();
    if (!ALCH.feel) return;
    const pct = Math.round((idx / N) * 100);
    if (!why && idx >= N - 3) {
      const avg = offN ? sumOff / offN : 40;
      const grade = avg <= 9 ? '一笔贯通' : avg <= 20 ? '笔意圆融' : '笔锋略滞';
      ALCH.feel.stroke = { hit: true, pct: 100, avg: Math.round(avg * 10) / 10, maxOff: Math.round(maxOff * 10) / 10, grade };
      alchBeat('strokeDone');
      sfx('seal', true);
      if (tip) tip.textContent = `一笔收住 · ${grade}`;
      alchLater(() => {
        if (ALCH.stage !== 'stroke') return;
        ALCH.stage = 'fire';
        alchBeat('fireReady');
        alchReopen('fu');
      }, alchReduceMotion() ? 80 : 180);
      return;
    }
    ALCH.feel.stroke = { hit: false, pct, side: why || 'short', avg: Math.round((offN ? sumOff / offN : 40) * 10) / 10 };
    alchBeat('strokeMiss');
    sfx('bad', true);
    ALCH.stage = 'miss';
    alchReopen('fu');
  };
  const move = (e) => {
    if (!tracing) return;
    const p = toSvg(e);
    let best = idx;
    let bestD = Infinity;
    for (let i = Math.max(0, idx - 3); i <= N; i++) {
      const q = pts[i];
      const d = Math.hypot(p.x - q.x, p.y - q.y);
      if (d < bestD) { bestD = d; best = i; }
    }
    maxOff = Math.max(maxOff, bestD);
    sumOff += bestD;
    offN += 1;
    if (bestD > 66) return finish('off');
    if (best > idx && best - idx <= 26) {
      idx = best;
      paint();
      if (idx >= N - 3) return finish();
    }
  };
  const up = () => finish('short');
  const down = (e) => {
    e.preventDefault?.();
    if (ALCH.stage !== 'stroke' || tracing) return;
    const p = toSvg(e);
    const d0 = Math.hypot(p.x - pts[0].x, p.y - pts[0].y);
    if (d0 > 56) {
      if (tip) tip.textContent = '笔要从朱砂线的起点落下。';
      return;
    }
    tracing = true;
    ALCH_FEEL.dragging = true;
    idx = 0;
    maxOff = 0;
    sumOff = 0;
    offN = 0;
    svg.classList.add('tracing');
    paint();
    sfx('fu_start', true);
    alchBeat('strokeStart');
    try { svg.setPointerCapture?.(e.pointerId); } catch { /* ignore */ }
  };
  svg.addEventListener('pointerdown', down);
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);
  ALCH_FEEL.cleanup = () => {
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    window.removeEventListener('pointercancel', up);
  };
}

function alchCommit() {
  const info = alchHeatInfo();
  if (!info || ALCH.stage !== 'fire') return;
  const { r } = info;
  const line = r.line;
  const gate = alchemy.canCraft(state, r.id, ALCH.heatId);
  if (!gate.ok) { toast(gate.why || '开不了炉。'); alchResetFlow(); alchReopen(line); return; }
  ALCH.stage = 'firing';
  alchBeat('fireStart');
  const res = alchemy.craft(state, r.id, ALCH.heatId);
  if (!res.ok) { toast(res.why || '开不了炉。'); alchResetFlow(); alchReopen(line); return; }
  ALCH.result = res;
  if (res.success) gain('alchemy', 22, true);
  save();
  syncHud();
  if (life.isDead(state)) { showDeath(); return; }
  // W7-C3：成丹 / 炸炉只响一条（结果音），不再叠开炉起手音。
  alchReopen(line);
  alchLater(() => {
    if (ALCH.stage !== 'firing') return;
    sfx(res.success ? 'alchemy_done' : 'alchemy_boom', true);
    alchBeat('result');
    ALCH.stage = 'result';
    if (panelRoot.classList.contains('open') && (panelRoot.dataset.pid === 'alchemy' || panelRoot.dataset.pid === 'fu')) alchReopen(line);
  }, alchReduceMotion() ? 160 : 620);
}

function bindAlchemy() {
  alchCancelFeel();
  const pid = panelRoot.dataset.pid === 'fu' ? 'fu' : 'alchemy';
  const reopen = () => openPanel(pid);
  panelRoot.querySelectorAll('[data-g12-old-craft]').forEach((b) => {
    b.addEventListener('click', () => openPanel('craft', b.dataset.g12OldCraft));
  });
  panelRoot.querySelectorAll('[data-g12-old-fu]').forEach((b) => {
    b.addEventListener('click', () => openPanel('fu-old'));
  });
  panelRoot.querySelectorAll('[data-g12-old-charm]').forEach((b) => {
    b.addEventListener('click', () => {
      const ll = life.ensure(state);
      if ((ll.bag.blood || 0) < 1 || (ll.bag.hide || 0) < 1) return toast('兽血或兽皮不够。');
      sfx('fu_start', true);
      life.takeItem(state, 'blood', 1);
      life.takeItem(state, 'hide', 1);
      life.addItem(state, 'charm', 1);
      life.mindDo(state, 'craft_fu', 1);
      life.spend(state, 1);
      life.log(state, 'deed', '你用兽血与兽皮画了一张符。晾干要一年。');
      save();
      syncHud();
      if (life.isDead(state)) return showDeath();
      setTimeout(() => sfx('fu_done', true), 320);
      toast('旧法 · 得符一张 · 折一年');
      reopen();
    });
  });
  panelRoot.querySelectorAll('[data-alch-tab]').forEach((b) => {
    b.addEventListener('click', () => {
      const want = b.dataset.alchTab === 'fu' ? 'fu' : 'dan';
      ALCH.tab = want;
      alchResetFlow();
      ALCH.recipeId = null;
      if (pid === 'fu' && want === 'dan') { openPanel('alchemy', 'dan'); return; }
      reopen();
    });
  });
  panelRoot.querySelectorAll('[data-alch-pick]').forEach((b) => {
    b.addEventListener('click', () => {
      alchResetFlow();
      ALCH.recipeId = b.dataset.alchPick;
      reopen();
    });
  });
  panelRoot.querySelectorAll('[data-alch-back]').forEach((b) => {
    b.addEventListener('click', () => {
      alchResetFlow();
      ALCH.recipeId = null;
      reopen();
    });
  });
  panelRoot.querySelectorAll('[data-alch-gather]').forEach((b) => {
    b.addEventListener('click', () => {
      alchResetFlow();
      const r = alchemy.gather(state, b.dataset.alchGather);
      save();
      syncHud();
      if (life.isDead(state)) return showDeath();
      toast(`取材 · ${r.names}`);
      reopen();
    });
  });
  panelRoot.querySelectorAll('[data-alch-craft]').forEach((b) => {
    b.addEventListener('click', () => {
      const recipe = alchemy.RECIPE_BY_ID[ALCH.recipeId] || {};
      const heatId = b.dataset.alchCraft;
      const gate = alchemy.canCraft(state, ALCH.recipeId, heatId);
      if (!gate.ok) return toast(gate.why || '开不了炉。');
      const line = recipe.line || (ALCH.tab === 'fu' ? 'fu' : 'dan');
      alchResetFlow();
      ALCH.heatId = heatId;
      ALCH.stage = 'feed';
      ALCH.feel = { line, heatId, t0: performance.now(), beats: { pick: 0 }, feed: null, heat: null, stroke: null };
      alchReopen(line);
    });
  });
  const feedBtn = document.getElementById('alch-feed-btn');
  if (feedBtn) feedBtn.addEventListener('click', () => alchStartFeedDrop());
  const firebar = document.getElementById('alch-firebar');
  if (firebar) bindAlchHeatBar(firebar);
  const strokeSvg = document.getElementById('alch-stroke-svg');
  if (strokeSvg) bindAlchStroke(strokeSvg);
  const fireBtn = document.getElementById('alch-fire-btn');
  if (fireBtn) fireBtn.addEventListener('click', () => alchCommit());
  const retryFeel = document.getElementById('alch-retry-feel');
  if (retryFeel) {
    retryFeel.addEventListener('click', () => {
      if (!ALCH.feel) return;
      const info = alchHeatInfo();
      if (!info) return;
      const line = info.r.line;
      alchCancelFeel();
      if (line === 'fu') ALCH.feel.stroke = null; else ALCH.feel.heat = null;
      ALCH.stage = line === 'fu' ? 'stroke' : 'heat';
      alchBeat(ALCH.stage + 'Start');
      alchReopen(line);
    });
  }
  const again = document.getElementById('alch-again');
  if (again) {
    again.addEventListener('click', () => {
      alchResetFlow();
      ALCH.recipeId = null;
      reopen();
    });
  }
  const toBag = document.getElementById('alch-to-bag');
  if (toBag) {
    toBag.addEventListener('click', () => {
      alchResetFlow();
      ALCH.recipeId = null;
      openPanel('bio', 'bag');
    });
  }
  const sell = document.getElementById('alch-sell');
  if (sell) {
    sell.addEventListener('click', () => {
      const r = life.sellPills(state);
      save();
      syncHud();
      if (life.isDead(state)) return showDeath();
      toast(r.ok
        ? `卖丹 · ${r.n} 颗${r.quality} · 灵石 +${r.got}${r.haggled ? '（贩子压了价）' : ''}`
        : r.why || '没卖成。');
      reopen();
    });
  }
  panelRoot.querySelectorAll('[data-alch-use]').forEach((b) => {
    b.addEventListener('click', () => {
      const id = b.dataset.alchUse;
      const r = alchemy.useItem(state, id, 'any');
      if (!r.ok) return toast(r.why || '用不了。');
      save();
      syncHud();
      const notes = (r.notes || []).join(' · ');
      const kind = r.item.kind === 'charm' ? 'burn' : r.item.kind === 'array' ? 'array' : 'pill';
      showMoment(kind, r.item.name, r.item.text || notes || '用了。', () => {
        if (life.isDead(state)) return showDeath();
        reopen();
      });
    });
  });
}

/* 剑冢 · 剑不是数值，是规则 */
const SWORDS = [
  { id: 'duanshui', name: '断水', element: 'water', desc: '剑身如水，斩而不见血。', rule: '轻——秘境里，信物只需寻到两件。', merit: 20 },
  { id: 'fenxin', name: '焚心', element: 'fire', desc: '剑出鞘时，先烧的是持剑人。', rule: '利——心魔迎面即斩，但每斩一次，折寿两年。', merit: 20 },
  { id: 'wufeng', name: '无锋', element: 'earth', desc: '无刃之剑，最钝也最重。', rule: '钝——看不见心魔。九格里随便踩，不罚。', merit: 20 },
];
/* 剑也挑人：主行相合十有九成五，不合七成五。数字先给你，赌不赌还是你的事 */
function swordOdds(sw) {
  const sp = state.spirit || {};
  if (sw.id === 'wufeng') return 0.9;
  return sw.element === sp.element ? 0.95 : 0.75;
}
function panelSword() {
  const l = life.ensure(state);
  const picked = l.bag.sword;
  const tier = effects(state.spirit).swordTier;
  const sw = SWORDS.find((x) => x.id === picked);
  const head = picked
    ? `<div class="panel-title">剑冢 · ${sw ? sw.name : '剑'}</div>
       <div class="panel-text">${sw ? sw.desc : ''}</div>
       <div class="panel-text" style="opacity:.62">${sw ? sw.rule : ''}</div>
       <div class="panel-text" style="opacity:.5">剑冢只开一次。</div>`
    : `<div class="panel-title">剑冢 · 择一柄剑</div>
       <div class="panel-text">三柄剑插在石中，只可取一。拔剑要一年。</div>
       <div class="panel-text" style="opacity:.58">剑不改数字，改规矩——它决定你后面怎么走。拔得动拔不动，看你的灵根合不合它。</div>`;
  const cards = picked
    ? ''
    : `<div class="swords">${SWORDS.map((s) => {
        const locked = s.id === 'wufeng' && tier < 2;
        return `<button class="sword ${locked ? 'locked' : ''}" data-sword="${s.id}" ${locked ? 'data-locked="1"' : ''}>
        <b>${s.name}${locked ? ' · 锁' : ''}</b><span>${s.desc}<br><em>${s.rule}</em><br><em style="color:#e0c17a;opacity:.8">拔动 ${Math.round(
          swordOdds(s) * 100
        )}%</em></span></button>`;
      }).join('')}</div>
      <div class="panel-text" style="opacity:.45">无锋需「剑骨」。没有剑骨的，去拔也是白跑一年。</div>`;
  // 剑阶不是境界，是赢出来的。演武场给一个每年都能走一次的台阶，
  // 但一场也要一年：没有年，就只剩刷数值。
  const sr = life.swordRankOf(state);
  const bt = l.battle || { wins: 0, losses: 0 };
  const du = l.duel || { wins: 0, losses: 0, fled: 0 };
  const rankLine = `${iconHtml('sword', 16)}剑阶 ${sr.name} · 剑意 ${l.swordIntent || 0} · 后山 ${bt.wins || 0} 胜 ${bt.losses || 0} 负 · 斗法 ${du.wins || 0} 胜 ${du.losses || 0} 负${du.fled ? ` ${du.fled} 退` : ''}`;
  return `${head}
    <div class="panel-text" style="opacity:.62">${rankLine}</div>
    ${cards}
    ${picked ? '<button class="btn gold" id="sword-duel">剑冢试剑 · 斗法（一年）</button>' : ''}
    ${picked ? '<div class="panel-text" style="opacity:.46;font-size:12px">试剑会用斗法 2.0 打三回合：每回合在攻 / 守 / 术里二选一，看敌方意图拆招。胜了涨剑意，输了落伤。</div>' : ''}
    <button class="btn ghost" id="sword-mat">在剑冢石缝里翻找（一年）</button>
    ${darkOpen() ? '<button class="btn ghost" id="sword-dark">在碑下刨些不该刨的（一年）</button>' : ''}
    <button class="btn ghost" data-close>收起（Esc）</button>`;
}
function bindSword() {
  const l = life.ensure(state);
  panelRoot.querySelectorAll('[data-sword]').forEach((b) => {
    b.addEventListener('click', () => {
      if (l.bag.sword) return;
      const s = SWORDS.find((x) => x.id === b.dataset.sword);
      life.spend(state, 1);
      const wasLocked = b.dataset.locked === '1';
      const stuck = Math.random() > swordOdds(s);
      if (wasLocked || stuck) {
        life.log(state, 'deed', `第 ${l.year} 年，你在剑冢拔了一整年。石中的剑纹丝不动。`);
        save();
        syncHud();
        toast(wasLocked ? '剑纹丝不动——你缺一门「剑骨」。白跑一年。' : '拔不动。这一年白过了。');
        if (life.isDead(state)) return showDeath();
        openPanel('sword');
        return;
      }
      l.bag.sword = s.id;
      state.sword = s.id;
      life.log(state, 'deed', `第 ${l.year} 年，你从石中拔出「${s.name}」。`, 'nvzi');
      gain('sword', 20);
      save();
      syncHud();
      toast(`得「${s.name}」 · 功德 +20`);
      playSwordReveal(s, () => openPanel('sword'));
    });
  });
  // 论剑：一场一年。赢了涨剑意与名声，输了落一处旧伤。
  // G-02 / W7-D1：走斗法 2.0（三回合、每回合攻/守/术二选一），对手轮换剑冢剑灵 / 同门 / 守碑人。
  const duelBtn = document.getElementById('sword-duel');
  if (duelBtn) {
    duelBtn.addEventListener('click', async () => {
      closePanel();
      const r = await openCardDuel({
        trigger: 'sword',
        title: '剑冢试剑',
        text: '碑后有人把剑横过来。',
        meta: { embedded: false, trigger: 'sword', costYears: 1 },
      });
      save();
      syncHud();
      if (life.isDead(state)) return showDeath();
      if (r && r.settle) {
        toast(`剑冢试剑 · ${r.settle.line}${r.settle.bits && r.settle.bits.length ? ` ${r.settle.bits.join(' · ')}` : ''}`);
      }
      openPanel('sword');
    });
  }
  // 剑冢石缝：剑苔、碑灰、拓影这类东西就长在石头缝里
  const swordMat = document.getElementById('sword-mat');
  if (swordMat) {
    swordMat.addEventListener('click', () => {
      const r = craft.gather(state, 'sword');
      save();
      syncHud();
      if (life.isDead(state)) return showDeath();
      toast(r.ok ? `取到 ${r.names}。` : r.why || '石缝里什么也没有。');
      openPanel('sword');
    });
  }
  // 碑下埋着东西：骨粉这类邪门的料
  const swordDark = document.getElementById('sword-dark');
  if (swordDark) {
    swordDark.addEventListener('click', () => {
      const r = craft.harvest(state, 'sword');
      save();
      syncHud();
      if (life.isDead(state)) return showDeath();
      toast(r.ok ? `取到 ${r.names}。` : r.why || '什么也没有。');
      openPanel('sword');
    });
  }
}

/* 秘境 · 推门之后是一张要走的地图：找齐信物，再走回门口 */
function realmNeed() {
  return life.ensure(state).bag.sword === 'duanshui' ? 2 : 3;
}

/* 心渊挂账：3D 试炼只写待领数量，真正进 2D 账本必须在这里过一次。
   这样两边存档仍然互不依赖，心渊也不能直接改外面的寿元/道行。 */
function claimAbyssReward() {
  const echoes = claimBattleEcho();
  const got = claimOuterReward();
  if (!got) {
    if (echoes.length) {
      save();
      syncHud();
      toast(`后山战报 · ${echoes.join(' · ')}`);
    }
    return false;
  }
  const l = life.ensure(state);
  if (got.lingshi > 0) life.addLingshi(state, got.lingshi);
  if (got.wu > 0) l.wu += got.wu;
  const itemBits = [];
  const itemNames = { herb: '药', charm: '符', pill: '丹', blood: '兽血', hide: '兽皮', bone: '兽骨' };
  for (const k of Object.keys(got.items || {})) {
    const n = got.items[k] || 0;
    if (n > 0) {
      life.addItem(state, k, n);
      itemBits.push(`${itemNames[k] || shop.itemName(k)} +${n}`);
    }
  }
  const bits = [];
  if (got.lingshi > 0) bits.push(`灵石 +${got.lingshi}`);
  if (got.wu > 0) bits.push(`悟 +${got.wu}`);
  const all = bits.concat(itemBits, echoes);
  life.log(state, 'omen', `你从后山秘境里带回一点东西：${all.join('，') || '一身尘土'}。`);
  save();
  syncHud();
  if (all.length) toast(`秘境带回 · ${all.join(' · ')}`);
  return true;
}

/* 后山三处打出来的胜败，回到这一世不能只剩一句 toast。
   3D 那边只写战绩；这里按「这一世出生之后」去认，赢的折成剑意，输的折成旧伤。
   心渊的记录带 at，按出生戳 + at 去重；试剑坪没有 at，
   用「这一世只领一次」兜底，跨世则靠全局领取戳拦住，免得转世白拿。
   剑狱不在这里领：lingxu.dungeon.last.v1 只由 life.syncDungeon 消费一次，
   否则同一趟会在战役账和回山账各记一遍（双份剑意/两道伤/两行命簿）。 */
function claimBattleEcho() {
  const l = life.ensure(state);
  if (!l.battle) l.battle = { wins: 0, losses: 0, bestLayer: 0, lastAt: 0, seen: {} };
  const b = l.battle;
  if (!b.seen) b.seen = {};
  const born = Number(l.bornAt) || 0;
  const out = [];
  // battleEcho 报的是实际涨了多少：剑意封顶时是 0，别在 toast 里写「+0」
  const winLine = (r) => `${r.name}胜 · ${r.intent > 0 ? `剑意 +${r.intent}` : '剑意已满'}`;
  const claim = (rec, src) => {
    if (!rec) return false;
    const at = Number(rec.at) || 0;
    if (!at || at < born) return false;
    const key = `${src}:${at}`;
    if (b.seen[key]) return false;
    b.seen[key] = 1;
    b.lastAt = Math.max(b.lastAt || 0, at);
    const r = life.battleEcho(state, { src, ...rec });
    out.push(r.win
      ? winLine(r)
      : `${r.name}退 · ${r.wound.name}`);
    return true;
  };
  claim(readLocalJson('lingxu.abyss.lastrun.v1'), 'abyss');

  // 试剑坪：记录里没有 at，只能「这一世一次 + 全局戳」。成绩刷新不重复算。
  oneShotEcho('trial', readLocalJson('lingxu.backhill.trial.v1'), (src, rec) => {
    const r = life.battleEcho(state, { src, ...rec, victory: true });
    out.push(winLine(r));
  });

  function oneShotEcho(src, rec, award) {
    if (!rec || !(rec.cleared || rec.victory)) return;
    // 同一世只吃一次，不因为 bestTime 变好就再领
    if (b.seen[`once:${src}`]) return;
    const stamp = `${src}:${rec.bestTime || rec.lastTime || ''}:${rec.best || 0}`;
    try {
      if (localStorage.getItem(`lingxu.battle.once.${src}`) === stamp) return;
      localStorage.setItem(`lingxu.battle.once.${src}`, stamp);
    } catch { return; }
    b.seen[`once:${src}`] = 1;
    award(src, rec);
  }

  if (out.length) save();
  return out;
}

/* 后山三处门径的战绩都落在各自的存档里，秘境面板负责把它们读出来。 */
function readLocalJson(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || 'null');
  } catch {
    return null;
  }
}

function gateProgress() {
  const abyss = readLocalJson('lingxu.abyss.lastrun.v1');
  const dungeon = readLocalJson('lingxu.dungeon.last.v1');
  let jindeng = false;
  try {
    jindeng = !!localStorage.getItem('backhill.jindeng.visited.v1');
  } catch {
    jindeng = false;
  }
  return {
    abyss: !!abyss?.victory,
    dungeon: !!dungeon?.victory,
    jindeng,
  };
}

/* 附录里的实验小游戏随发布就绪：没带上的按钮和折叠框直接收起，不留死入口。 */
function syncRealmAppendix() {
  const dg = document.getElementById('realm-dungeon');
  if (dg) dg.hidden = dungeonReady === false;
  const pt = document.getElementById('realm-petal');
  if (pt) pt.hidden = petalReady === false;
  const box = document.getElementById('realm-appendix');
  if (box) box.hidden = dungeonReady === false && petalReady === false;
}

let REALM_CHECK_VIEW = null;

function panelRealm() {
  const run = realmMap.runOf(state);
  if (run) return realmMap.panel(state);
  const l = life.ensure(state);
  const aw = readOuterReward();
  const pw = petalRewardSummary();
  const pe = petalEggProgress();
  const gates = gateProgress();
  const gateLine = `三处门径：心渊 ${gates.abyss ? '已破' : '未破'} · 剑狱 ${gates.dungeon ? '已破' : '未破'} · 烬灯 ${gates.jindeng ? '已访' : '未访'}`;
  /* 后山枢纽自己的两笔账也读出来：试剑坪成绩、已交谈的故人。
     它们在 3D 那边写，2D 这边只读，不互相覆盖。 */
  const trialRec = readLocalJson('lingxu.backhill.trial.v1');
  const metNpc = readLocalJson('lingxu.backhill.npc.v1');
  const hubBits = [];
  if (trialRec?.cleared) {
    hubBits.push(trialRec.bestTime ? `试剑坪 ${Math.round(trialRec.bestTime)}s` : '试剑坪 已过');
  }
  if (Array.isArray(metNpc) && metNpc.length) hubBits.push(`故人 ${metNpc.length}/3`);
  const hubLine = hubBits.length ? `后山近况：${hubBits.join(' · ')}` : '';
  const sword = l.bag.sword;
  const over = (l.bag.tally || 0) >= 3;
  const hp = Math.round(vitals.hpOf(state));
  const hmax = vitals.hpMax(state);
  const weak = vitals.tooWeak(state);
  const swordHint =
    sword === 'duanshui'
      ? '断水在身：内殿只认两件信物。'
      : sword === 'fenxin'
        ? '焚心在身：斗法多一式，烧的是自己。'
        : sword === 'wufeng'
          ? '无锋在身：斗法多一式，钝，但重。'
          : '';
  const gateLine2 = PORTAL_2D
    ? `剑狱残卷：${gates.dungeon ? '已破' : '未破'} · 一趟一年，战利品回灵墟领取`
    : `${gateLine}${hubLine ? ` · ${hubLine}` : ''}`;
  /* G-04 后山秘境寻物：入山几次、带回过什么，摆在秘境面板上；信物可带回这里换宝。 */
  const shj = life.shijingSummary(state);
  const shjLine = `后山秘境寻物：入山 ${shj.runs} 次${shj.cleared ? ` · 三信物齐 ${shj.cleared}` : ''} · 身上信物 ${l.bag.tally || 0}/3 · 长明灯 ${shj.lamps} · 心魔破 ${shj.demons} · 拾剑 ${shj.swords}${shj.active ? ' · 上一趟尚未收束' : ''}`;
  /* J-01 御剑云游：三区与见闻进度都从 lingxu.yujian.v1 读，不进主档字段。 */
  const yj = yujianProgress(readYujianSave());
  const yjRoutes = yj.routes.map((r) => YUJIAN_ROUTE_NAMES[r] || r).join(' · ');
  const yjLine = `御剑云游：见闻 ${yj.seenCount}/6 · 已飞 ${yj.routeCount}/3 区${yjRoutes ? `（${yjRoutes}）` : ''} · ${yj.pending ? '有落地奖励待领' : (yj.cgShown ? '落地过' : '尚未落地')}`;
  const title = `秘境 · ${life.realmName(state)}${state.done.realm ? ' · 再进一次' : ''}`;
  const realmRiskLine = life.riskChipText(state, { kind: 'realm', failText: '折 1 年 · 心魔 +1' });
  const realmCheckBanner = REALM_CHECK_VIEW
    ? checkCardHtml(REALM_CHECK_VIEW, REALM_CHECK_VIEW.res)
    : '';
  /* 后山四处试炼不是四个外挂小游戏：它们留下的印记会折进这一世的战力。
     这里把账摊开——练了什么、折了多少，玩家才知道回去练值不值。 */
  const tm = marksOfSave(state);
  const gifts = grantsOf(tm.marks);
  const giftLine = gifts.length
    ? `带回：${gifts.map((g) => g.name).join(' · ')}`
    : '还没从门径里带回东西。打通一次剑狱、心渊或试剑坪，回来会开新的见闻。';
  const trialLine = `战力 ${powerOf(state)}（道行 · 灵根 · 兵刃 · 试炼 +${l.trial || 0}）`;
  // 后山打出来的东西也在这里摊开：赢了几场、身上几处旧伤，都拖着实实在在的数值
  const bt = l.battle || { wins: 0, losses: 0 };
  const woundN = (l.wounds || []).filter((w) => (w.until || 0) >= l.year).length;
  const battleLine = `${iconHtml('sword', 14)}后山战绩 ${bt.wins || 0} 胜 · ${bt.losses || 0} 负 · 剑意 ${l.swordIntent || 0}${
    l.secBonus > 0 ? ` · 下一关闭关 +${Math.round(l.secBonus * 100)}%` : ''
  }${
    woundN ? ` · 旧伤 ${woundN} 处（闭关 −${Math.round(life.woundPenalty(state) * 100)}%）` : ''
  }`;
  const markLine = PORTAL_2D
    ? `剑狱印记 ${tm.marks.sword}/6`
    : `印记：剑狱 ${tm.marks.sword}/6 · 心渊 ${tm.marks.abyss}/6 · 试剑坪 ${tm.marks.trial}/3`;
  const trialHint = l.trial
    ? '后山练的是手上的活：印记折进这一世战力；带回来的见闻，会在这一世开出新的事。'
    : '后山的三处试炼会留下印记，折进这一世的战力，也会带回见闻。';
  return `<div class="panel-title">${title}</div>
    ${realmCheckBanner}
    <div class="panel-text">${
      state.done.realm
        ? '门还开着。上一次带出来的东西，还在你身上。石壁里的路，每次都不一样。'
        : '门后是一整座会变的石室。雾只散开你身边三格，野物在雾里走动，奇遇藏在转角，内殿最深处还有东西在等你。'
    }</div>
    <div class="panel-text" style="opacity:.62">气血 ${hp}/${hmax} · ${life.rankOf(state).name} · 信物 ${l.bag.tally || 0}/3</div>
    <div class="panel-text" style="opacity:.6;color:#d8c39a">${trialLine}</div>
    <div class="panel-text" style="opacity:.55;font-size:12px">${battleLine}</div>
    <div class="panel-text" style="opacity:.42;font-size:12px">${markLine}</div>
    <div class="panel-text" style="opacity:.5;font-size:12px">${giftLine}</div>
    <div class="panel-text" style="opacity:.38;font-size:12px">${trialHint}</div>
    <div class="panel-text" style="opacity:.55">找齐 ${realmNeed()} 件信物，走回门口带出去。投入五年；倒下不会立刻死，但要在门外躺五年。</div>
    ${weak ? '<div class="panel-text" style="color:#e0a080">气血不足三成。先在门外把气养回来，再推门。</div>' : ''}
    ${
      over
        ? '<div class="panel-text" style="color:#c9a86a">你身上已有 3 件信物。再多，天也看不见了——这一趟只是白走五年；也可在下方换后山宝匣。</div>'
        : ''
    }
    ${swordHint ? `<div class="panel-text" style="opacity:.66">${swordHint}</div>` : ''}
    <div class="realm-actions">
      <button class="btn gold" id="realm-go" ${weak ? 'disabled' : ''}>入秘境 · 推门（五年）</button>
      <button class="btn ghost" data-close>退出</button>
    </div>
    <div class="realm-links">
      <button class="realm-link risk-link" id="realm-check">秘境探路 · ${realmRiskLine}（耗 1 年）</button>
      <button class="realm-link" id="realm-shijing">入后山秘境 · 寻物试炼</button>
      <button class="realm-link" id="realm-yujian">御剑云游 · 三区见闻（带回奖励）</button>
      ${(l.bag.tally || 0) >= 3 ? '<button class="realm-link" id="realm-tribute">三信物换宝（后山宝匣）</button>' : ''}
      ${craft.hasPath(state, 'zhen') ? '<button class="realm-link" id="realm-array">看阵图</button>' : ''}
      <button class="realm-link" id="realm-duel">后山寻物 · 守灵试炼（斗法）</button>
      <button class="realm-link" id="realm-mat">门边捡石头（一年）</button>
      ${darkOpen() ? '<button class="realm-link" id="realm-dark">暗处取物（一年）</button>' : ''}
    </div>
    ${itemList('realm')}
    <div class="panel-text" style="opacity:.5;font-size:12px">${shjLine}</div>
    <div class="panel-text" style="opacity:.5;font-size:12px">${yjLine}</div>
    <div class="panel-text" style="opacity:.4;font-size:12px">每周最多带回灵石 ${WEEKLY_CAP.lingshi} · 悟 ${WEEKLY_CAP.wu}；本周已带回 灵石 ${aw.earnedLingshi} · 悟 ${aw.earnedWu}。</div>
    ${dungeonReady === false && petalReady === false ? '' : `<details class="bio-fold realm-appendix" id="realm-appendix">
      <summary><b>附录</b><span>剑狱残卷 · 风回原 2D（不在主线）</span><i>展开</i></summary>
      <div class="ap-body">
        <div class="panel-text" style="opacity:.56;font-size:12px">两个独立实验小游戏，不进主线流程：风回原 2D 已冻结；剑狱为独立附录，一趟一年、回山落账。</div>
        <div class="realm-links">
          <button class="realm-link" id="realm-dungeon"${dungeonReady === false ? ' hidden' : ''}>剑狱残卷 · 独立附录</button>
          <button class="realm-link" id="realm-petal"${petalReady === false ? ' hidden' : ''}>风回原 2D · 冻结实验</button>
        </div>
        <div class="panel-text" style="opacity:.46;font-size:12px">${gateLine2}</div>
        <div class="panel-text" style="opacity:.42;font-size:12px">风回原：不耗寿元，只为松一口气。本周已带回 灵石 ${pw.earned.lingshi}/${pw.cap.lingshi} · 悟 ${pw.earned.wu}/${pw.cap.wu} · 见闻 ${pe.found}/${pe.total}${
          pw.pending.lingshi + pw.pending.wu + pw.pending.herb + pw.pending.charm > 0 ? '（有一趟还没领）' : ''
        }。</div>
      </div>
    </details>`}
  `;
}

function finishRealmRun(summary = {}) {
  const run = realmMap.runOf(state);
  if (!run) return;
  const l = life.ensure(state);
  const first = !state.done.realm;
  const kills = Math.max(0, Number(summary.kills) || 0);
  const bossDone = !!summary.bossDone;
  const relics = Math.max(0, Number(summary.relics) || run.found || 0);
  realmMap.end(state);

  life.addItem(state, 'tally', 1);
  const before = state.merit || 0;
  const merit = (first ? 28 : 10) + Math.min(12, kills * 2) + (bossDone ? 18 : 0);
  if (first) gain('realm', merit);
  else life.gainMerit(state, Math.round(merit * 0.6));
  const got = Math.max(0, (state.merit || 0) - before);
  const stones = 6 + Math.min(10, kills) + (bossDone ? 14 : 0);
  life.addLingshi(state, stones);

  life.log(state, 'deed', `第 ${l.year} 年，你从秘境里带出 ${Math.min(relics, run.need)} 件信物${bossDone ? '，内殿也空了' : ''}。斩妖 ${kills}。`, 'nvzi');
  const trialBefore = Number(l.trial) || 0;
  syncLifeTrial(state);
  const trialAfter = Number(l.trial) || 0;
  save();
  syncHud();
  const bits = ['信物到手'];
  if (got) bits.push(`道行 +${got}`);
  bits.push(`灵石 +${stones}`);
  if (kills) bits.push(`斩妖 ${kills}`);
  if (bossDone) bits.push('内殿已破');
  if (trialAfter > trialBefore) bits.push(`试炼印记 · 战力 +${trialAfter - trialBefore}`);
  toast(bits.join(' · '));
  openPanel('realm', { _raw: 1 });
}

function defeatRealmRun() {
  const run = realmMap.runOf(state);
  if (!run) return;
  const l = life.ensure(state);
  const kills = run.kills || 0;
  realmMap.end(state);
  // 斗法里倒下不是当场身死：在门外醒来，付五年，气血只剩一线
  l.hp = 1;
  life.spend(state, 5);
  if (life.isDead(state)) {
    syncLifeTrial(state);
    save();
    syncHud();
    return showDeath();
  }
  l.hp = Math.max(1, Math.round(vitals.hpMax(state) * 0.06));
  // 这五年已经结算过了；把回血年份对齐，别再按旧年份补一遍
  l.hpYear = l.year;
  life.log(state, 'omen', `第 ${l.year} 年，你在秘境里倒下。醒来时人在门外的石阶上，折寿五年。`);
  syncLifeTrial(state);
  save();
  syncHud();
  toast(`你在门外醒来。斩妖 ${kills}。折寿五年，气血只剩一线。`);
  openPanel('realm', { _raw: 1 });
}

function leaveRealmRun() {
  const run = realmMap.runOf(state);
  if (!run) return;
  realmMap.end(state);
  save();
  syncHud();
  if (life.isDead(state)) return showDeath();
  toast('你把门留在身后。');
  openPanel('realm', { _raw: 1 });
}

/* 统一的后山入口：轻量发布版里没有 backhill.html，就别开 404 空页。
 * fromScene 为真时，退一步把门后的 2D 石室打开，别让点位变成死路。 */
function openBackhill(fromScene = false) {
  if (backhillReady === false) {
    toast('后山秘境在完整版里；这一版先走门后的石室。');
    if (fromScene) openPanel('realm');
    return;
  }
  save();
  // 纯代码 3D「后山秘境」（五景）+ 观景录：和舆图、命簿同一份存档。旧的 backhill.html 已不在线上。
  // 嵌在全景里的时候（账本 iframe）：交给父页整页跳，别把后山秘境塞进覆盖层里。
  if (EMBED) { try { parent.postMessage({ type: 'lx-goto', href: './shijing.html?from=scenes' }, '*'); } catch { /* ignore */ } return; }
  transitionTo('./shijing.html?from=scenes', 'backhill');
}

/* J-01 · 御剑云游入口：记住进云游前的位置，回来仍落原处。
 * 只写 sessionStorage 与 lingxu.yujian.v1（云游页写），不碰主存档字段。 */
function openYujian(from = 'scenes') {
  save();
  try {
    sessionStorage.setItem('lingxu.yujian.from', from);
    sessionStorage.setItem('lingxu.yujian.return', location.pathname + location.search + location.hash);
  } catch { /* 隐私模式忽略 */ }
  const href = `./yujian.html?from=${encodeURIComponent(from)}`;
  if (EMBED) {
    try { parent.postMessage({ type: 'lx-goto', href }, '*'); } catch { /* ignore */ }
    return;
  }
  transitionTo(href, 'yujian');
}

/* J-01 · 云游落地归来：读 lingxu.yujian.v1 的待领记录，按新见闻折成奖励，
 * 走主游戏正常入口（灵石/道行/悟/编年史），不新增也不改写主档既有字段语义。 */
function tryClaimYujianReturn() {
  const yj = readYujianSave();
  const claim = computeYujianClaim(yj);
  if (!claim) return null;
  const l = life.ensure(state);
  let gotLingshi = 0;
  let gotMerit = 0;
  let gotWu = 0;
  const duelFresh = Array.isArray(claim.duelFresh) ? claim.duelFresh : [];
  const labels = [...claim.fresh, ...duelFresh].map((id) => YUJIAN_LABELS[id] || id);
  const totalLingshi = (claim.lingshi || 0) + (claim.duelLingshi || 0);
  if (claim.fresh.length || duelFresh.length) {
    if (totalLingshi) gotLingshi = life.addLingshi(state, totalLingshi);
    if (claim.merit) gotMerit = life.gainMerit(state, claim.merit);
    if (claim.wu) {
      l.wu = (Number(l.wu) || 0) + claim.wu;
      gotWu = claim.wu;
    }
    const bits = [];
    if (gotLingshi) bits.push(`灵石 +${gotLingshi}`);
    if (gotMerit) bits.push(`道行 +${gotMerit}`);
    if (gotWu) bits.push(`悟 +${gotWu}`);
    const source = duelFresh.length && claim.fresh.length ? '见闻与斗法见闻' : duelFresh.length ? '斗法见闻' : '见闻';
    life.log(
      state,
      'deed',
      `第 ${l.year} 年，你御剑云游归来，带回${source}「${labels.join('、')}」（${claim.seenCount}/6）${bits.length ? `，${bits.join('、')}` : ''}。`,
    );
  }
  const next = commitYujianClaim(yj, claim);
  writeYujianSave(next);
  save();
  syncHud();
  return { ...claim, labels, gotLingshi, gotMerit, gotWu };
}

function showYujianReturn(info) {
  const el = document.getElementById('yujian-return');
  const escHtml = (x) => String(x == null ? '' : x).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  if (!el) {
    if (info.labels.length) toast(`云游归来 · 见闻 ${info.labels.join('、')} · 已入游历账`);
    return;
  }
  const body = document.getElementById('yr-body');
  const routes = (info.routes || []).map((r) => YUJIAN_ROUTE_NAMES[r] || r).filter(Boolean);
  const rewards = [];
  if (info.gotLingshi) rewards.push(`灵石 +${info.gotLingshi}`);
  if (info.gotMerit) rewards.push(`道行 +${info.gotMerit}`);
  if (info.gotWu) rewards.push(`悟 +${info.gotWu}`);
  if (body) {
    body.innerHTML = `
      <p class="yr-line">${info.labels.length ? `新录见闻：<b>${info.labels.map(escHtml).join('、')}</b>` : '这一程没有新的见闻。'}</p>
      <p class="yr-line yr-dim">见闻册 ${info.seenCount}/6${routes.length ? ` · 已飞 ${routes.join(' · ')}` : ''}${info.broken ? ` · 破 ${info.broken}` : ''}</p>
      <p class="yr-line yr-reward">${rewards.length ? `已入游历账：${rewards.join(' · ')}` : '未见新事，账上未添。'}</p>
      <p class="yr-line yr-dim">这一笔已记进本世命簿，可在「因果 / 命簿」里翻到。</p>`;
  }
  el.hidden = false;
  requestAnimationFrame(() => el.classList.add('show'));
  const close = () => {
    el.classList.remove('show');
    setTimeout(() => { el.hidden = true; }, 220);
  };
  const btn = document.getElementById('yr-close');
  if (btn) btn.addEventListener('click', close, { once: true });
  el.addEventListener('click', (e) => { if (e.target === el) close(); }, { once: true });
}

function claimYujianReturnOnBoot() {
  const info = tryClaimYujianReturn();
  if (info) setTimeout(() => showYujianReturn(info), 420);
  return info;
}

/* 2D 剑狱不是另开一页：在同一页上盖一层 iframe。
   4399 这类平台常把游戏套在自己的 iframe 里，window.open 很容易被拦；
   同页铺开既不会被弹窗策略吃掉，也不用把玩家从灵墟里带出去。 */
let dungeonFrame = null;

let dungeonClosing = false;

function closeDungeonFrame() {
  if (!dungeonFrame || dungeonClosing) return;
  dungeonClosing = true;
  const wrap = dungeonFrame;
  const frame = wrap.querySelector('iframe');
  let done = false;
  let ackTimer = 0;
  const finish = () => {
    if (done) return;
    done = true;
    clearTimeout(ackTimer);
    window.removeEventListener('message', onAck);
    if (dungeonFrame !== wrap) { dungeonClosing = false; return; }
    dungeonFrame = null;
    dungeonClosing = false;
    wrap.remove();
    // 先把剑狱里盖的印记读回来，再把这一趟落成「回山」：年份 −1、伤、带回。
    // 中途退出也算一趟，dungeon 那边已经在退出前写好记录；这里只负责结算与显示。
    syncLifeTrial(state);
    // 先把旧战斗回声（心渊/后山战绩）领掉，再落「回山」这一行。
    // 反过来的话，回声会写在回山之后，命簿里真正的新行会被压到第三行去。
    claimAbyssReward();
    const got = life.syncDungeon(state, { cost: true });
    save();
    syncHud();
    if (got) {
      const hurt = got.injury ? ` · 剑伤 ${got.injury.years} 年` : ' · 没添新伤';
      const loot = [];
      if (got.intent > 0) loot.push(`剑意 +${got.intent}`);
      if (got.sec > 0) loot.push(`下一关闭关 +${Math.round(got.sec * 100)}%`);
      if (got.echoNames && got.echoNames.length) loot.push(...got.echoNames);
      toast(`回山 · 年份 −${got.cost}${hurt}${loot.length ? ` · 带回 ${loot.join('、')}` : ''}`);
      // 回山落账：把命簿翻到眼前，新添的那一行就在最上面；有带回物时先给一段字卡。
      if (loot.length) playDungeonReturn(got, loot, () => openPanel('archive'));
      else openPanel('archive');
    } else if (panelRoot.dataset.pid === 'realm') {
      openPanel('realm', { _raw: 1 });
    }
  };
  const onAck = (ev) => {
    if (ev.origin !== location.origin) return;
    if (ev.data?.type !== 'lingxu:dungeon-exit-ack') return;
    finish();
  };
  window.addEventListener('message', onAck);
  // 先让剑狱把「这一趟」写成记录（通关/死亡已写过的不重复），回话后再拆 iframe。
  try { frame?.contentWindow?.postMessage({ type: 'lingxu:dungeon-exit' }, location.origin); } catch { /* 跨域就直接拆 */ }
  ackTimer = setTimeout(finish, 500);
}

function openDungeon() {
  if (dungeonReady === false) {
    toast('剑狱残卷未随这一版发布 · 已回主线');
    openPanel('realm');
    return;
  }
  if (dungeonFrame) return;
  save();
  const wrap = document.createElement('div');
  wrap.id = 'dungeon-embed';
  /* 带上主体战力：剑狱 HUD 要显示的是同一本账，而不是它自己那套刻度。 */
  wrap.innerHTML = `
    <iframe src="./dungeon.html?from=lingxu2d&embed=1&power=${encodeURIComponent(powerOf(state))}" title="剑狱" allow="fullscreen; autoplay"></iframe>
    <button id="dungeon-embed-close" type="button">归秘境</button>`;
  document.body.appendChild(wrap);
  dungeonFrame = wrap;
  const frame = wrap.querySelector('iframe');
  frame.addEventListener('load', () => {
    try { frame.contentWindow.focus(); } catch { /* 跨域就不抢焦点 */ }
  });
  wrap.querySelector('#dungeon-embed-close').addEventListener('click', closeDungeonFrame);
}

/* 风回原：秘境里的一趟闲飞。和剑狱一样同页铺开，不耗寿元，不动主存档。
   关窗时先让里面把这一趟结掉，再回话把挂账领出来；900ms 没回话就直接收。 */
let petalFrame = null;
let petalClosing = false;

function closePetalFrame() {
  if (!petalFrame) return;
  const wrap = petalFrame;
  petalFrame = null;
  petalClosing = false;
  wrap.remove();
  const got = claimPetalReward(state);
  if (got) {
    const said = [...got.bits, ...(got.news.length ? [`见闻 ${got.news.length}`] : [])];
    if (said.length) toast(`风回原带回 · ${said.join(' · ')}`);
  }
  syncHud();
  save();
  if (panelRoot.dataset.pid === 'realm') openPanel('realm', { _raw: 1 });
}

function requestPetalClose() {
  if (!petalFrame || petalClosing) return;
  petalClosing = true;
  try {
    petalFrame.querySelector('iframe')?.contentWindow?.postMessage({ type: 'lingxu:petal-end' }, '*');
  } catch {
    /* 里面没接住就靠下面的兜底 */
  }
  setTimeout(() => {
    if (petalFrame) closePetalFrame();
  }, 900);
}

function openPetal() {
  if (petalReady === false) {
    toast('风回原未随这一版发布 · 已回主线');
    openPanel('realm');
    return;
  }
  if (petalFrame) return;
  save();
  const wrap = document.createElement('div');
  wrap.id = 'petal-embed';
  wrap.innerHTML = `
    <iframe src="./petal2d.html?from=lingxu2d&embed=1" title="风回原" allow="fullscreen; autoplay"></iframe>
    <button id="petal-embed-close" type="button">归 · 风回原</button>`;
  document.body.appendChild(wrap);
  petalFrame = wrap;
  const frame = wrap.querySelector('iframe');
  frame.addEventListener('load', () => {
    try { frame.contentWindow.focus(); } catch { /* 跨域就不抢焦点 */ }
  });
  wrap.querySelector('#petal-embed-close').addEventListener('click', requestPetalClose);
}

function bindRealm() {
  const run = realmMap.runOf(state);
  if (run) {
    const fightWith = async (foe) => {
      if (battleActive()) return { result: 'flee', rewards: null };
      return openBattle({ state, foe, mySub: life.rankOf(state).name });
    };
    realmMap.bind(panelRoot, state, {
      save,
      sync: () => { syncHud(); renderVitals(); },
      onBattle: fightWith,
      onBoss: async () => {
        if (cardDuelOpen()) return { result: 'flee', rewards: null };
        const r = await openCardDuel({
          key: 'realm_guardian',
          trigger: 'realm',
          title: '内殿 · 守灵',
          text: '守灵捧着信物，不肯松手。',
          meta: { embedded: true, trigger: 'realm' },
        });
        return { result: (r && r.outcome) || 'flee', rewards: null };
      },
      onDefeat: defeatRealmRun,
      onFinish: finishRealmRun,
      onLeave: leaveRealmRun,
    });
    return;
  }
  const realmCheckBtn = document.getElementById('realm-check');
  if (realmCheckBtn) {
    realmCheckBtn.addEventListener('click', () => {
      const r = life.riskRealmProbe(state);
      REALM_CHECK_VIEW = r.check ? { ...r.check, res: r.res } : null;
      save();
      syncHud();
      sfx(r.ok ? 'good' : 'bad', true);
      if (life.isDead(state)) return showDeath();
      openPanel('realm', { _raw: 1 });
    });
  }
  const arrBtn = document.getElementById('realm-array');
  if (arrBtn) {
    arrBtn.addEventListener('click', () => openPanel('craft', 'zhen'));
  }
  const realmDuel = document.getElementById('realm-duel');
  if (realmDuel) {
    realmDuel.addEventListener('click', async () => {
      closePanel();
      const r = await openCardDuel({
        key: 'realm_guardian',
        trigger: 'realm',
        title: '后山寻物 · 守灵试炼',
        text: '石室里，有东西守着那件信物。',
        meta: { embedded: false, trigger: 'realm' },
      });
      save();
      syncHud();
      if (life.isDead(state)) return showDeath();
      if (r && r.settle) {
        toast(`守灵试炼 · ${r.settle.line}${r.settle.bits && r.settle.bits.length ? ` ${r.settle.bits.join(' · ')}` : ''}`);
      }
      openPanel('realm');
    });
  }
  // G-04：从秘境面板直接入 3D 后山秘境寻物；三件信物带回主账本换宝。
  const shijingBtn = document.getElementById('realm-shijing');
  if (shijingBtn) {
    shijingBtn.addEventListener('click', () => {
      save();
      transitionTo('./shijing.html?from=realm', 'backhill');
    });
  }
  // J-01：秘境面板的御剑云游入口；落地回主游戏后结算见闻与奖励。
  const yujianBtn = document.getElementById('realm-yujian');
  if (yujianBtn) {
    yujianBtn.addEventListener('click', () => {
      closePanel();
      openYujian('realm');
    });
  }
  const tributeBtn = document.getElementById('realm-tribute');
  if (tributeBtn) {
    tributeBtn.addEventListener('click', () => {
      const r = life.exchangeShijingTreasure(state);
      if (!r.ok) { toast(r.why || '换不了。'); return; }
      save();
      syncHud();
      sfx('chest', true);
      toast(`后山宝匣 · 灵石 +${r.lingshi} · 道行 +${r.merit} · ${r.namedName} ×1`);
      openPanel('realm', { _raw: 1 });
    });
  }
  // 附录里的剑狱 / 风回原：同页 iframe 铺开，关窗回到秘境面板（主线）。
  const dungeonBtn = document.getElementById('realm-dungeon');
  if (dungeonBtn) dungeonBtn.addEventListener('click', openDungeon);
  const petalBtn = document.getElementById('realm-petal');
  if (petalBtn) petalBtn.addEventListener('click', openPetal);
  const abyssBtn = document.getElementById('realm-abyss');
  if (abyssBtn) {
    abyssBtn.addEventListener('click', () => {
      if (abyssReady === false) {
        toast('心渊在完整版里；这一版只带了轻量仙途。');
        return;
      }
      save();
      window.open('./abyss.html?from=lingxu2d', 'lingxu-abyss');
    });
  }
  const realmDark = document.getElementById('realm-dark');
  if (realmDark) {
    realmDark.addEventListener('click', () => {
      const r = craft.harvest(state, 'realm');
      save();
      syncHud();
      if (life.isDead(state)) return showDeath();
      toast(r.ok ? `取到 ${r.names}。` : r.why || '里面什么也没有。');
      openPanel('realm');
    });
  }
  const realmMat = document.getElementById('realm-mat');
  if (realmMat) {
    realmMat.addEventListener('click', () => {
      const r = craft.gather(state, 'realm');
      save();
      syncHud();
      if (life.isDead(state)) return showDeath();
      toast(r.ok ? `取到 ${r.names}。` : r.why || '什么也没有。');
      openPanel('realm');
    });
  }
  const go = document.getElementById('realm-go');
  if (go) {
    go.addEventListener('click', () => {
      if (vitals.tooWeak(state)) {
        toast(`气血只剩 ${Math.round(vitals.hpRatio(state) * 100)}%：先在门外把气养回来。`);
        return;
      }
      const l = life.ensure(state);
      // 先把门推开再扣五年：start 抛错时年份不能被先划掉（W6-09F P0-01）
      let run;
      try {
        run = realmMap.start(state, {
          scent: !!danLevel(),
          insight: !!effects(state.spirit).realmHint,
        });
      } catch (err) {
        state.realmRun = null;
        throw err;
      }
      life.spend(state, 5);
      // 每推一次门，后山就是另一条路：名字跟着次数走
      l.realmVisits = (l.realmVisits || 0) + 1;
      if (run) run.startedYear = l.year;
      life.log(state, 'deed', `第 ${l.year} 年，你推开了秘境的门。门后是${life.realmName(state)}。`);
      save();
      syncHud();
      if (life.isDead(state)) return showDeath();
      openPanel('realm');
    });
  }
}

/* 渡劫台 · 三问，然后雷 */
const TRIB = { step: 0, bonus: 0, answers: [] };

const rankOf = (meritOrState) =>
  typeof meritOrState === 'number' ? legacyRank(meritOrState) : life.rankOf(meritOrState);
function legacyRank(merit) {
  let r = life.RANKS[0];
  for (const x of life.RANKS) if (merit >= x.at) r = x;
  return r;
}

/** 面板显示和引雷掷骰只认这一个数，避免"看到的"和"掷出的"两套算法。 */
function tribulationChance() {
  const base = tribulationRate(state.spirit, state.merit);
  return life.tribChance(state, base, TRIB.bonus + craft.tribBonus(state));
}

function panelTribulation() {
  const l = life.ensure(state);
  const doneCount = TRIB_PLACES.filter((k) => state.done[k]).length;
  const need = TRIB_NEED;
  const dao = life.daoOf(state);
  const DAO_GATE = 150; // 距金丹（180）只差三十，才算"临门一脚"；早三十年能站上台，不用熬到八十岁
  const names = {
    gate: '宗门广场 · 测灵根',
    alchemy: '炼丹房 · 丹道 / 制符',
    sword: '剑冢 · 择一柄剑',
    realm: '后山秘境 · 寻信物',
    library: '藏经阁 · 抄一卷经',
    forest: '迷雾森林 · 循声采药',
  };
  // 雷落之后：第一次失败还能再站一次；用过那次机会，才是真的过去。
  if (state.tribulation && !state.tribulation.ok) {
    const canRetry = !l.flags.tribRetryUsed && life.yearsLeft(state) >= 20;
    if (canRetry) {
      return `<div class="panel-title">渡劫台 · 雷落了</div>
        ${cgBanner('trib_stage', 190)}
        <div class="panel-text">雷落下来的时候，你没能站住。台上焦黑一片，可云还没有散——那道雷，还欠你一个结果。</div>
        <div class="panel-text" style="opacity:.62">第 ${l.year} 年第一次登台，当年算出 ${(
        state.tribulation.rate * 100
      ).toFixed(0)}%。再站一次，三问要重新答，雷也要重新落。</div>
        <div class="tb-merit" style="margin-top:12px">再登台的代价：折寿 12 年 · 悟 −1 · 道行 −40</div>
        <div class="panel-text" style="opacity:.5">这一世只再开这一次。余寿不够，就不再问了。</div>
        <button class="btn gold" id="trib-retry">再登一次台</button>
        <button class="btn ghost" data-close>收起（Esc）</button>
        <button class="btn ghost" id="share">复制分享文案</button>
        <button class="btn ghost" id="again">重入轮回</button>`;
    }
    const end = life.endingOf(state, false);
    const failFam = endingFamilyOfKey(end.key) || 'fall';
    markEndingCg(l, failFam);
    save();
    return `${endingBanner(failFam, true)}
      <div class="panel-title">渡劫台 · ${end.title}</div>
      <div class="end-lines">${end.lines.map((x) => `<p>${x}</p>`).join('')}</div>
      ${endingTaleHtml(end, true)}
      <div class="panel-text" style="opacity:.55;margin-top:16px">雷落了。你还在，台上的灰也还在。这一世的劫，到这里就过去了——不会有人再问你第三遍。</div>
      <div class="tb-merit" style="margin-top:12px">道行 ${life.daoOf(state)} · 当年算出 ${(
      state.tribulation.rate * 100
    ).toFixed(0)}%</div>
      <div class="panel-text" style="margin-top:14px;opacity:.62">
        你今年 ${l.year} 岁，余寿 ${life.yearsLeft(state)} 年。<br>
        灵根：${(state.spirit || {}).rootName || '未测'} · 账上 ${l.chronicle.length} 行。
      </div>
      <div class="bio-line" style="margin-top:14px">${life.bioLine(state)}</div>
      <div class="panel-text" style="opacity:.5;margin-top:12px">${life.digestLine(state)}</div>
      <button class="btn ghost" data-close>收起（Esc）</button>
      <button class="btn gold" id="share">复制分享文案</button>
      <button class="btn ghost" id="again">重入轮回</button>`;
  }
  if (doneCount < need || dao < DAO_GATE) {
    const missing = TRIB_PLACES.filter((k) => !state.done[k]);
    return `<div class="panel-title">渡劫台 · 还差一点</div>
      ${panelBanner('keyart-c', 132, '50% 30%')}
      <div class="panel-text">${
        doneCount < need
          ? `台上不问你做了多少，只问你走完没有。至少要走完 ${need} 处，你还差 ${need - doneCount} 处。`
          : `${need} 处都走完了。可你还没站到破镜跟前，这一级台阶，踩不上去。`
      }</div>
      ${doneCount < need ? `<ul class="pending">${missing.map((p) => `<li>${names[p]}</li>`).join('')}</ul>` : ''}
      <div class="panel-text" style="margin-top:10px;opacity:.72">道行 ${dao} / ${DAO_GATE}${
      dao < DAO_GATE ? ` · 还差 ${DAO_GATE - dao} 点` : ''
    }</div>
      <div class="panel-text" style="opacity:.45">你还剩 ${life.yearsLeft(state)} 年。做不完的。</div>
      ${(() => {
        const ol = life.endingOutlook(state);
        if (!ol.pass) return '';
        return `<div class="end-outlook">
          <div class="eo-title">结局预判</div>
          <div class="eo-row"><b>若此刻登台成功</b><span>「${ol.pass.title}」</span></div>
          <div class="eo-row"><b>若雷没站住</b><span>「${ol.fail ? ol.fail.title : '雷'}」</span></div>
          <div class="eo-note">方向由 52 岁「山底下有东西」的抉择、账本、业力与邪门道途决定；之后 69 岁守井 →「井」、74–75 岁接灯 →「灯」仍会覆盖它。</div>
        </div>`;
      })()}
      <button class="btn ghost" id="trib-mat">在台边捡雷劈过的木头（一年）</button>
      <button class="btn ghost" data-close>收起（Esc）</button>`;
  }
  const s = state.spirit || {};
  const sw = SWORDS.find((x) => x.id === l.bag.sword) || {};
  const qiyun = (s.traits || []).some((t) => t.id === 'qiyun');
  if (state.tribulation && state.tribulation.ok) {
    const r = life.rankOf(state);
    // 已经渡过、也选择继续往上走：这里不再放结局，只留台与去洞府的路。
    // 雷是元婴的门槛，不是这一世的句号——否则元婴/化神永远到不了。
    if (l.flags.tribSeen) {
      return `${cgBanner('trib_stage', 170)}
      <div class="panel-title">渡劫台 · 雷已散</div>
      <div class="panel-text">台上只剩一圈焦黑。你不必再站上去——该问的都问过了。</div>
      <div class="tb-merit" style="margin-top:12px">${r.name} · 道行 ${life.daoOf(state)}</div>
      <div class="panel-text" style="opacity:.6;margin-top:10px">余寿 ${life.yearsLeft(state)} 年。元婴的路，在洞府那边。</div>
      <div class="bio-line" style="margin-top:14px">${life.bioLine(state)}</div>
      <button class="btn gold" id="trib-to-break">去洞府破境</button>
      <button class="btn ghost" data-close>收起（Esc）</button>`;
    }
    const end = life.endingOf(state, true);
    // H-04Y：按结局族挂四张结局 CG（不再走旧 end_<key> 兜底）。
    const previewFam = endingFamilyOfKey(end.key) || 'passing';
    // T3 定局：这里只是「若此刻收场」的预告。井/灯旗标要到 69/74-75 岁才写，
    // 图鉴与大限页统一等死亡那一刻结算（D1）。
    return `${endingBanner(previewFam, true)}
      <div class="panel-title">渡劫台 · 雷散</div>
      <div class="panel-text">雷散了。你站在台上，没有倒。</div>
      <div class="panel-text" style="opacity:.62;margin-top:12px">这一世还没走完。若此刻收场，会是「${end.title}」；井口守夜、最后一盏灯、没还完的账，都会在你咽气那天改写它。</div>
      <div class="end-lines" style="opacity:.72">${end.lines.map((x) => `<p>${x}</p>`).join('')}</div>
      <div class="tb-rank" style="margin-top:18px">${r.name}</div>
      <div class="tb-merit">${r.note} · 道行 ${life.daoOf(state)}</div>
      <div class="panel-text" style="margin-top:14px">
        你今年 ${l.year} 岁，余寿 ${life.yearsLeft(state)} 年。<br>
        灵根：${s.rootName || '未测'}（${s.gradeName || '—'}）· 本命法器：${s.artifact || '未知'}<br>
        所择之剑：${sw.name || '无'} · 账上 ${l.chronicle.length} 行
      </div>
      <div class="bio-line" style="margin-top:14px">${life.bioLine(state)}</div>
      <div class="panel-text" style="opacity:.5;margin-top:12px">${life.digestLine(state)}</div>
      ${life.alliesOf(state).length ? `<div class="panel-text" style="opacity:.55">${life.alliesOf(state).join('、')}在山下等你。你没有下去。</div>` : ''}
      <button class="btn gold" id="trib-continue">继续修行（往元婴去）</button>
      <button class="btn ghost" id="share">复制分享文案</button>
      <button class="btn ghost" id="again">重入轮回</button>`;
  }
  // 三问：全屏 VN 场景 + 底部问句 + 右下签条（R-34 X-01）
  if (TRIB.step < 3) {
    const qs = life.questions(state);
    const q = qs[TRIB.step];
    const strips = q.opts.map((o, i) => `<button class="lx-opt" data-ans="${i}" aria-keyshortcuts="${i + 1}">
        <i class="ev-num" aria-hidden="true">${i + 1}</i>
        <span class="lx-opt-t">${o.t}</span>${o.cost ? `<i class="ev-chip">${o.cost}</i>` : ''}
      </button>`).join('');
    const extra = [];
    if (TRIB.step === 0 && l.lineage && (l.lineage.ending || l.lineage.ledger)) {
      extra.push(`上一世${l.lineage.ending ? `以「${l.lineage.ending.title}」收场` : '没有留下收场'}${l.lineage.ledger ? `，带走 ${l.lineage.ledger.due || 0} 笔账` : ''}。它不计这一世的问心，只在你答第一问时响一声。`);
    }
    if (TRIB.step === 0 && !l.flags.tribStarted) {
      extra.push('答下第一问就算「上过台」：此后寿终不再落「传」结局；未答完三问离开，只会停在未竟。若想留传承，先按 Esc 收起。');
    }
    const body = extra.map((t) => `<p class="vn-page on">${t}</p>`).join('') || '<p class="vn-page on">雷云压得很低，风里带着焦味。</p>';
    return `<div class="panel ev-panel ev-enter lx-card r30-card ev-vn trib-vn">
      ${vnShell({ title: `渡劫台 · 第${'一二三'[TRIB.step]}问`, scene: 'tribulation' }, null, {
        dialogTop: `<div class="ev-kicker lx-kicker">渡劫台 · 第${'一二三'[TRIB.step]}问</div><div class="ev-title lx-card-title">${q.q}</div>`,
        dialogBody: `<div class="ev-body lx-card-body"><div class="vn-body-text"><p class="vn-page on">${q.from}</p>${body}</div></div>`,
        dialogFoot: `<div class="ev-tail">你今年 ${l.year} 岁，余寿 ${life.yearsLeft(state)} 年。</div>`,
        opts: `<div class="ev-vn-optlist">${strips}<button class="lx-opt" data-close><span class="lx-opt-t">收起（Esc）</span></button></div>`,
      })}
    </div>`;
  }
  const rate = tribulationChance();
  const mood = life.ledgerMood(state);
  const moodPct = Math.round(mood.delta * 100);
  const rank = life.rankOf(state);
  const tribDuelWon = !!l.flags.tribDuelWon;
  const tribDuelLost = l.flags.tribDuelLostAt === l.year;
  return `${cgBanner('trib_stage', 200)}
    <div class="panel-title">渡劫台 · 登台</div>
    <div class="panel-text">孤峰之上，雷云已聚。三问你答完了。</div>
    <div class="tb-merit" style="margin-top:12px">渡劫成功率 <b style="color:#f2dfb2">${(rate * 100).toFixed(0)}%</b></div>
    <div class="panel-text" style="opacity:.66">
      灵根：${s.rootName || '未测'}（${s.gradeName || '—'}，纯度 ${s.purity || 0}）<br>
      三问加成 ${TRIB.bonus >= 0 ? '+' : ''}${(TRIB.bonus * 100).toFixed(0)}% · 账本问心 ${moodPct >= 0 ? '+' : ''}${moodPct}% · 悟 ${l.wu} · 业 ${l.karma}
      ${qiyun ? '<br><span style="color:#f0d79a">「气运」在身：此劫失败不散功</span>' : ''}
    </div>
    <div class="panel-text" style="opacity:.55">你如今是${rank.name}之身，道行 ${life.daoOf(state)}。登台前，这一世攒下的都算你的底气。</div>
    ${(() => {
      const ol = life.endingOutlook(state);
      if (!ol.pass) return '';
      return `<div class="end-outlook">
        <div class="eo-title">结局预判</div>
        <div class="eo-row"><b>若雷散</b><span>「${ol.pass.title}」</span></div>
        <div class="eo-row"><b>若雷落</b><span>「${ol.fail ? ol.fail.title : '雷'}」</span></div>
        <div class="eo-note">若雷散：之后 69 岁守井 →「井」、74–75 岁接灯 →「灯」仍可改写；没还完的账、业力与邪门道途也会把「碑」改判。若雷落：即「雷」（余寿 ≥20 且未用过时可再登一次）。</div>
      </div>`;
    })()}
    ${life.alliesOf(state).length ? `<div class="panel-text" style="opacity:.62">台下站着：${life.alliesOf(state).join('、')}。他们没说话，但都在。</div>` : ''}
    ${life.huntOf(state) ? `<div class="panel-text" style="color:#c98b6a;opacity:.85">人群最后面站着一个你不认识的人。他手里拿着那张纸。名单上的那一行，算在你今天要还的东西里。</div>` : ''}
    ${itemList('tribulation')}
    ${
      l.bag.pill && !l.flags.pillEaten
        ? `<button class="btn ghost" id="eat">服一颗无名丹（${l.pillGrade || '中品'}，+${Math.round((life.PILL_TRIB[l.pillGrade || '中品'] ?? 0.08) * 100)}%）</button>`
        : ''
    }
    ${
      tribDuelWon
        ? '<div class="panel-text" style="color:#9fc3a8;margin:6px 0">劫试炼已过 · 引雷多了一点稳当。</div>'
        : `<button class="btn ghost" id="trib-duel" ${tribDuelLost ? 'disabled' : ''}>${tribDuelLost ? '今年败过一阵，明年再来' : '先应一场劫试炼（斗法）'}</button>`
    }
    <button class="btn gold" id="dujie">引雷</button>
    <button class="btn ghost" id="trib-mat">在台边捡雷劈过的木头（一年）</button>
    <button class="btn ghost" data-close>收起（Esc）</button>`;
}
function bindTrib() {
  const l = life.ensure(state);
  const tribDuelBtn = document.getElementById('trib-duel');
  if (tribDuelBtn) {
    tribDuelBtn.addEventListener('click', async () => {
      if (tribDuelBtn.disabled) return;
      closePanel();
      const r = await openCardDuel({
        trigger: 'tribulation',
        title: '渡劫试炼 · 劫云',
        text: '云压得很低。雷还没落，先在云里站着。',
        meta: { embedded: false, trigger: 'tribulation' },
      });
      if (r && r.outcome === 'win') l.flags.tribDuelWon = 1;
      else if (r && r.outcome === 'lose') l.flags.tribDuelLostAt = l.year;
      save();
      syncHud();
      if (life.isDead(state)) return showDeath();
      if (r && r.settle) {
        toast(`劫试炼 · ${r.settle.line}${r.settle.bits && r.settle.bits.length ? ` ${r.settle.bits.join(' · ')}` : ''}`);
      }
      openPanel('tribulation');
    });
  }
  // 台边的木头是历次雷劈剩的：雷击木、香灰、碑灰只这里有
  const tribMat = document.getElementById('trib-mat');
  if (tribMat) {
    tribMat.addEventListener('click', () => {
      const r = craft.gather(state, 'tribulation');
      save();
      syncHud();
      if (life.isDead(state)) return showDeath();
      toast(r.ok ? `取到 ${r.names}。` : r.why || '台边什么也没有。');
      openPanel('tribulation');
    });
  }
  const share = document.getElementById('share');
  if (share) {
    share.addEventListener('click', async () => {
      const r = life.rankOf(state);
      const text = `我在「灵墟」活到 ${l.year} 岁，${r.name}，道行 ${life.daoOf(state)}。${life.bioLine(state)} 你也来测测灵根。#Aholo黑客松`;
      try {
        await navigator.clipboard.writeText(text);
        toast('文案已复制');
      } catch {
        toast(text);
      }
    });
  }
  const again = document.getElementById('again');
  if (again) {
    again.addEventListener('click', () => {
      // 从渡劫页直接重入轮回：这一世就此收场，图鉴在这里记唯一一条。
      if (l.tribulation) {
        life.recordEnding(state, life.endingOf(state, !!l.tribulation.ok).key);
      }
      life.writeRelic(state);
      localStorage.removeItem(SAVE_KEY);
      location.href = './index.html?intro=1'; // 重来一世：从入场动画重新开始
    });
  }
  // 渡过天劫后「继续修行」：记一笔已看过结局，关上这台，回去冲元婴/化神
  const cont = document.getElementById('trib-continue');
  if (cont) {
    cont.addEventListener('click', () => {
      l.flags.tribSeen = 1;
      save();
      syncHud();
      toast('雷声散了。你还能再往上走。');
      openPanel('breakthrough');
    });
  }
  const toBreak = document.getElementById('trib-to-break');
  if (toBreak) {
    toBreak.addEventListener('click', () => openPanel('breakthrough'));
  }
  panelRoot.querySelectorAll('[data-ans]').forEach((b) => {
    b.addEventListener('click', () => {
      const qs = life.questions(state);
      const q = qs[TRIB.step];
      const o = q.opts[Number(b.dataset.ans)];
      TRIB.bonus += o.d * 0.5; // 三问合计从 +24% 收到 +12%：认账不该把雷直接买散
      // 三问不是白拿的加成：认账、许愿，都要在账本上留一笔
      if (o.karma) life.karma(state, o.karma);
      if (o.years) life.spend(state, o.years);
      TRIB.answers.push({ q: q.q, a: o.t, note: o.note, from: q.from });
      TRIB.step += 1;
      l.flags.tribStarted = 1; // 上过台：答完三问未引雷也不算「没上台」（D3）
      life.log(state, 'deed', `渡劫台上，你被问「${q.q}」，答「${o.t}」。`);
      save();
      syncHud();
      if (life.isDead(state)) return showDeath();
      openPanel('tribulation');
    });
  });
  const eat = document.getElementById('eat');
  if (eat) {
    eat.addEventListener('click', () => {
      if (!life.takeItem(state, 'pill', 1)) return;
      l.flags.pillEaten = 1;
      l.flags.pillUsed = l.pillGrade || '中品';
      life.log(state, 'deed', `登台之前，你把那颗${l.flags.pillUsed}的丹咽下去了。`);
      save();
      syncHud();
      openPanel('tribulation');
    });
  }
  // 雷落过一次还没应：再站一次。代价在这里一次扣清，然后当这世第一次登台重来
  const retry = document.getElementById('trib-retry');
  if (retry) {
    retry.addEventListener('click', () => {
      if (l.flags.tribRetryUsed) return; // 面板万一没重画，别让同一个按钮再扣一次
      l.flags.tribRetryUsed = 1;
      life.spend(state, 12, true);
      l.wu = Math.max(0, (l.wu || 0) - 1);
      life.gainMerit(state, -40);
      l.tribBoost = 0;
      state.tribulation = null;
      TRIB.step = 0;
      TRIB.bonus = 0;
      TRIB.answers = [];
      life.log(state, 'omen', `第 ${l.year} 年，你重新站上渡劫台。这一次没有回头路。`);
      save();
      syncHud();
      if (life.isDead(state)) return showDeath();
      toast('雷云又聚起来了。你重新站上台。');
      // 已经上过一次台：不再补「上台前一夜」那些欠账，直接回三问
      openPanel('tribulation', { _raw: 1 });
    });
  }
  const btn = document.getElementById('dujie');
  if (!btn) return;
  btn.addEventListener('click', () => {
    // 和面板共用 tribulationChance()，显示的数与掷骰的数从此同源。
    const rate = tribulationChance();
    const qiyun = (state.spirit?.traits || []).some((t) => t.id === 'qiyun');
    if (Math.random() < rate) {
      state.tribulation = { ok: true, rate, retried: !!l.flags.tribRetryUsed };
      l.tribBoost = 0;
      life.log(state, 'deed', `第 ${l.year} 年，你渡过了天劫。雷声散了。`);
      save();
      syncHud();
      playTrib('pass', '雷散', '云从中间裂开，光落下来。你站在台上，没有倒。', [
        ['渡劫', '过了'],
        ['境界', life.rankOf(state).name],
        ['余寿', `${life.yearsLeft(state)} 年`],
      ], () => openPanel('tribulation'));
    } else if (qiyun) {
      state.tribulation = { ok: true, rate, saved: true, retried: !!l.flags.tribRetryUsed };
      life.log(state, 'omen', '一道紫气护住了你——「气运」救了你一次。');
      save();
      syncHud();
      playTrib('saved', '紫气', '一道紫气从云缝里落下来，替你受了这一下。雷过去了，你还在台上。', [
        ['渡劫', '过了'],
        ['气运', '替你挡了一次'],
        ['余寿', `${life.yearsLeft(state)} 年`],
      ], () => openPanel('tribulation'));
    } else {
      state.tribulation = { ok: false, rate };
      l.tribBoost = 0;
      // 图鉴不在这里记「雷」：失败还能再站一次，等真的定局（死亡/重入轮回）再记，
      // 否则同一世会先记「雷」、重试成功再记一条（D3/D8）。
      // 替身符 / 固元丹 / 镇魂符：有东西替你挡了一下，挡完它就没了
      if ((l.guard || 0) > 0) {
        l.guard -= 1;
        life.log(state, 'omen', '雷落下来的时候，有什么东西替你挡了一下。它碎了。');
        save();
        syncHud();
        playTrib('guarded', '挡了一下', '雷落下来的时候，怀里那样东西碎了。你还在台上，台上多了一层灰。', [
          ['替身', '碎了'],
          ['渡劫', '没过'],
          ['余寿', `${life.yearsLeft(state)} 年`],
        ], () => {
          if (life.isDead(state)) return showDeath();
          openPanel('tribulation');
        });
        return;
      }
      // 固定折 20 年在 200+ 寿元里等于没罚：按余寿的两成折，封在 20–60 年
      const cut = Math.max(20, Math.min(60, Math.round(life.yearsLeft(state) * 0.2)));
      life.spend(state, cut, true); // 已按余寿两成算过，不再叠光阴
      const dmg = vitals.hurt(state, 34, '渡劫失败');
      // 渡不过劫是没能耐/运气，不是作恶：不再记业力，免得失败者被业力再罚一遍
      life.log(state, 'omen', `第 ${l.year} 年，雷落了。你没有渡过。这是账上最大的一笔。`);
      save();
      syncHud();
      playTrib('fail', '雷落', '你没有站住。台上焦黑一片，云还没有散。', [
        ['折寿', `${cut} 年`],
        ['气血', `−${dmg.dmg}`],
        ['余寿', `${life.yearsLeft(state)} 年`],
      ], () => {
        if (life.isDead(state)) return showDeath();
        openPanel('tribulation');
      });
    }
  });
}

/* ------------------------------- 迷雾森林 · 听声辨位 ------------------------------- */
const FOREST = { phase: 'idle', round: 0, dir: null, lie: false, got: 0 };
const DIRS = [
  { key: 'e', name: '东' },
  { key: 's', name: '南' },
  { key: 'w', name: '西' },
  { key: 'n', name: '北' },
];
const SOURCES = ['有人在很远的地方敲木头。', '水从石头上流过去。', '有什么东西，在草里翻了个身。', '风穿过一片空竹。'];

function panelForest() {
  const l = life.ensure(state);
  if (FOREST.phase === 'round') {
    const d = DIRS.find((x) => x.key === FOREST.dir);
    const shen =
      (state.spirit && (effects(state.spirit).realmHint || (state.spirit.traits || []).some((t) => t.id === 'shenshi'))) ||
      false;
    const hint = FOREST.lie ? `声音在${d.name}边——但雾里的回声不是这么走的。` : `声音在${d.name}边。`;
    return `<div class="panel-title">迷雾森林 · 第${FOREST.round + 1}次听声</div>
      <div class="panel-text">${SOURCES[FOREST.round % SOURCES.length]}</div>
      <div class="ask-from">${hint}${shen ? '<br><span style="color:#f0d79a">神识：这次声音是真的。</span>' : ''}</div>
      <div class="dirs">${DIRS.map((x) => `<button class="dir" data-dir="${x.key}">${x.name}</button>`).join('')}</div>
      <div class="panel-text" style="opacity:.5">走错一次，多耗一年。采到 ${FOREST.got} 株。</div>
      <button class="btn ghost" id="listen-long">在雾里再等一年（这一下必听准）</button>
      <button class="btn ghost" data-close>收起（Esc）</button>`;
  }
  if (FOREST.phase === 'end') {
    return `<div class="panel-title">迷雾森林 · 出来了</div>
      <div class="panel-text">雾散的时候，你在林子边上。手里的草药还带着露水。</div>
      <div class="panel-text" style="opacity:.7">采到 ${FOREST.got} 株药。你身上现有 ${l.bag.herb || 0} 株。</div>
      <div class="panel-text" style="opacity:.45">林子还能再进。只是每进一次，就是两年。</div>
      <button class="btn gold" id="forest-again">再进一次（两年）</button>
      <button class="btn ghost" id="forest-mat">在林子里捡别的东西（一年）</button>
      ${darkOpen() ? '<button class="btn ghost" id="forest-dark">往雾更深处走（一年）</button>' : ''}
      <button class="btn ghost" data-close>收起（Esc）</button>`;
  }
  return `<div class="panel-title">迷雾森林 · 循声深入</div>
    <div class="panel-text">雾里什么都看不见，只能听。声音有三处，都有药。</div>
    <div class="panel-text" style="opacity:.6">投入：两年。产出：药 1–3 株。走错一次，多耗一年。</div>
    <div class="panel-text" style="opacity:.42">${
      danLevel()
        ? '你在丹房待过，闻得出雾里哪一声是药——回声骗不了你那么多次。'
        : '你没有丹。丹要药来炼。'
    }</div>
    <button class="btn gold" id="forest-go">进林（两年）</button>
    <button class="btn ghost" data-close>收起（Esc）</button>`;
}
function forestStart() {
  const l = life.ensure(state);
  const lie = Math.random() < lieOdds();
  life.spend(state, 2);
  life.log(state, 'deed', `第 ${l.year} 年，你进了迷雾森林。`);
  FOREST.phase = 'round';
  FOREST.round = 0;
  FOREST.got = 0;
  FOREST.dir = DIRS[Math.floor(Math.random() * 4)].key;
  FOREST.lie = lie;
  if (FOREST.lie) {
    const idx = DIRS.findIndex((x) => x.key === FOREST.dir);
    FOREST.dir = DIRS[(idx + 1 + Math.floor(Math.random() * 3)) % 4].key;
  }
  save();
  syncHud();
  if (life.isDead(state)) return showDeath();
  openPanel('forest');
}
function bindForest() {
  const l = life.ensure(state);
  const darkBtn = document.getElementById('forest-dark');
  if (darkBtn) {
    darkBtn.addEventListener('click', () => {
      const r = craft.harvest(state, 'forest');
      save();
      syncHud();
      if (life.isDead(state)) return showDeath();
      toast(r.ok ? `取到 ${r.names}。` : r.why || '里面什么也没有。');
      openPanel('forest');
    });
  }
  const matBtn = document.getElementById('forest-mat');
  if (matBtn) {
    matBtn.addEventListener('click', () => {
      const r = craft.gather(state, 'forest');
      save();
      syncHud();
      if (life.isDead(state)) return showDeath();
      toast(r.ok ? `取到 ${r.names}。` : r.why || '什么也没有。');
      openPanel('forest');
    });
  }
  const go = document.getElementById('forest-go');
  if (go) {
    go.addEventListener('click', forestStart);
    return;
  }
  const again = document.getElementById('forest-again');
  if (again) {
    again.addEventListener('click', forestStart);
    return;
  }
  const longListen = document.getElementById('listen-long');
  if (longListen) {
    longListen.addEventListener('click', () => {
      life.spend(state, 1);
      FOREST.lie = false;
      life.log(state, 'deed', `第 ${l.year} 年，你在雾里站着，等到声音终于清楚。`);
      save();
      syncHud();
      if (life.isDead(state)) return showDeath();
      openPanel('forest');
    });
  }
  panelRoot.querySelectorAll('[data-dir]').forEach((b) => {
    b.addEventListener('click', () => {
      const right = b.dataset.dir === FOREST.dir;
      if (right) {
        FOREST.got += 1;
        life.addItem(state, 'herb', 1);
        life.mindDo(state, 'herb', 1); // 同上：心事计数
      } else {
        life.spend(state, 1);
        life.log(state, 'deed', `第 ${l.year} 年，你在雾里走错了方向。多走了一年。`);
      }
      FOREST.round += 1;
      if (FOREST.round >= 3) {
        FOREST.phase = 'end';
        life.log(state, 'deed', `第 ${l.year} 年，你从迷雾森林里出来，带出 ${FOREST.got} 株药。`);
        if (!state.done.forest) {
          state.done.forest = true;
          giveMerit(12);
        }
        save();
        syncHud();
        if (life.isDead(state)) return showDeath();
        openPanel('forest');
        return;
      }
      FOREST.dir = DIRS[Math.floor(Math.random() * 4)].key;
      FOREST.lie = Math.random() < lieOdds();
      if (FOREST.lie) {
        const idx = DIRS.findIndex((x) => x.key === FOREST.dir);
        FOREST.dir = DIRS[(idx + 1 + Math.floor(Math.random() * 3)) % 4].key;
      }
      save();
      syncHud();
      if (life.isDead(state)) return showDeath();
      openPanel('forest');
    });
  });
}

/* ------------------------------- 藏经阁 · 抄一卷经 ------------------------------- */
const SCROLLS = [
  { id: 'jingxin', name: '静心卷', line: ['心不静，火不匀。', '你若急，炉就炸。', '急的人，一辈子在炼丹房里炸炉。'], note: '抄完这一卷，你知道了「等」是什么。' },
  { id: 'yinguo', name: '因果卷', line: ['你做过的事，', '会在你以为忘了的那一年，', '回来找你。'], note: '抄完这一卷，你开始记日子。' },
  { id: 'shengsi', name: '生死卷', line: ['寿元不是一根绳，', '是水。', '你攥不住的，只能舀。'], note: '抄完这一卷，你把「还剩几年」当成了一个问题。' },
];
function panelLibrary() {
  const l = life.ensure(state);
  const copied = l.flags.scrolls || {};
  return `<div class="panel-title">藏经阁 · 抄一卷经</div>
    <div class="panel-text">一卷经要抄三年。抄经不涨功力，只买一件事：错了一次，可以重来。</div>
    <div class="panel-text" style="opacity:.55">你已抄 ${Object.keys(copied).length} / 3 卷 · 现有「悟」${l.wu}</div>
    <div class="scrolls">${SCROLLS.map(
      (s) => `<button class="scroll ${copied[s.id] ? 'done' : ''}" data-scroll="${s.id}">
        <b>${s.name}${copied[s.id] ? ' · 已抄' : ''}</b>
        <span>${s.line[0]}<br>${copied[s.id] ? '（再抄一遍，也不会有新的了）' : '抄三年 · 得「悟」×1'}</span></button>`
    ).join('')}</div>
    <button class="btn ghost" id="onepage">只抄一页（一年，涨一点道行，不涨悟）</button>
    <button class="btn ghost" id="lib-mat">在旧册堆里翻找（一年）</button>
    ${craft.hasPath(state, 'fu') ? '<button class="btn ghost" id="lib-rune">旧法 · 看符谱（符箓阁传的）</button>' : ''}
    <button class="btn ghost" data-close>收起（Esc）</button>`;
}
function bindLibrary() {
  const l = life.ensure(state);
  const runeBtn = document.getElementById('lib-rune');
  if (runeBtn) {
    runeBtn.addEventListener('click', () => openPanel('craft', 'fu'));
  }
  // 旧册堆：玉露、黄纸、陈墨、旧罗盘——藏经阁不只是抄经的地方
  const libMat = document.getElementById('lib-mat');
  if (libMat) {
    libMat.addEventListener('click', () => {
      const r = craft.gather(state, 'library');
      save();
      syncHud();
      if (life.isDead(state)) return showDeath();
      toast(r.ok ? `取到 ${r.names}。` : r.why || '旧册堆里什么也没有。');
      openPanel('library');
    });
  }
  const onepage = document.getElementById('onepage');
  if (onepage) {
    onepage.addEventListener('click', () => {
      life.spend(state, 1);
      giveMerit(3);
      life.mindDo(state, 'copy', 1);
      const line = SCROLLS[Math.floor(Math.random() * SCROLLS.length)].line[0];
      life.log(state, 'deed', `第 ${l.year} 年，你在藏经阁抄了一页。纸上写着：${line}`);
      save();
      syncHud();
      if (life.isDead(state)) return showDeath();
      openPanel('library');
    });
  }
  panelRoot.querySelectorAll('[data-scroll]').forEach((b) => {
    b.addEventListener('click', () => {
      const s = SCROLLS.find((x) => x.id === b.dataset.scroll);
      const copied = l.flags.scrolls || (l.flags.scrolls = {});
      life.spend(state, 3);
      if (!copied[s.id]) {
        copied[s.id] = 1;
        l.wu += 1;
        life.log(state, 'deed', `第 ${l.year} 年，你抄完《${s.name}》。${s.note}`);
        if (!state.done.library) {
          state.done.library = true;
          giveMerit(10);
        }
      } else {
        life.log(state, 'omen', `第 ${l.year} 年，你又抄了一遍《${s.name}》。这次什么也没有。`);
      }
      save();
      syncHud();
      if (life.isDead(state)) return showDeath();
      const kn = craft.tryFindKnowledge(state, 'library', 0.4);
      if (kn) toast(`经卷夹缝里有一行字：${kn.name}`);
      showScroll(s);
    });
  });
}
function showScroll(s) {
  panelRoot.innerHTML = `<div class="panel wide">
    <div class="panel-title">${s.name}</div>
    <div class="scroll-body">${s.line
      .map((ln, i) => `<p style="animation-delay:${i * 0.9}s">${ln}</p>`)
      .join('')}<p style="animation-delay:${s.line.length * 0.9}s;opacity:.6">——你抄到这里，停了笔。</p></div>
    <button class="btn ghost" data-close>收卷（Esc）</button>
  </div>`;
  panelRoot.classList.add('open');
  panelRoot.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', closePanel));
}

/* ------------------------------- NPC 立绘（从图库按岗位抽） ------------------------------- */
/** 同一存档 + 同一岗位 → 永远同一个人；抽到就写进 state.cast */
function npcSlot(role, tags = []) {
  state.cast = state.cast || {};
  const seed = `${state.savedAt || 0}-${role}`;
  let npc = state.cast[role];
  // 老存档可能抽到"没立绘"的人：只要这个人没有图，就重新抽一个有的
  if (npc) {
    const meta = NPC_POOL.find((n) => n.id === npc.id);
    if (!meta || !meta.art) npc = null;
  }
  if (!npc) {
    npc = pickNpc(role, seed, tags);
    if (npc) {
      state.cast[role] = { id: npc.id, file: npc.file, name: npc.name, year: life.ensure(state).year, tags: npc.tags, pid: npc.pid };
      save();
    }
  }
  if (!npc) return '<div class="npc-col"></div>';
  const npcArt = portraitUrl(npc.file, 256, npc.pid || npc.id || '');
  return `<div class="npc-col">
      ${npcArt ? `<img class="npc-art${portraitIsH04r(npc.file, npc.pid || npc.id || '') ? ' h04r' : ''}"${portraitAttrs(npc.file, 'panel', '(max-width: 640px) 92vw, 320px', npc.pid || npc.id || '')} alt="${attrEsc(npc.name)}" data-keep-placeholder="1"
           onerror="__lxPortraitFail(this)">` : ''}
      <div class="npc-name">${npc.name}</div>
    </div>`;
}

/* ------------------------------- 囊中之物：谁能在什么时候用 ------------------------------- */
let lastPanel = { id: null, arg: null };

/** 面板 → 使用场景。袋子是"平时"，其余面板各自有自己的时候。 */
function itemCtx(id) {
  if (id === 'tribulation') return 'trib';
  if (id === 'seclude') return 'seclude';
  if (id === 'realm') return 'realm';
  return 'bag';
}

function itemRow(id, panelId) {
  const it = items.BY_ID[id];
  const n = items.count(state, id);
  if (!it || !n) return '';
  const ctx = itemCtx(panelId) === 'bag' ? 'any' : itemCtx(panelId);
  const gate = items.canUse(state, id, ctx);
  const where = (it.where || ['any']).map((w) => items.WHERE_NAME[w] || w).join(' · ');
  return `<div class="bag-row">
      <div class="bag-info"><b>${it.name}</b><em>×${n}</em><span>${it.desc}</span><i>${it.from} · ${where}</i></div>
      <button class="btn ghost bag-use" data-use="${id}" ${gate.ok ? '' : 'disabled'}>${gate.ok ? '用' : '此时不可'}</button>
    </div>`;
}

function itemList(panelId) {
  const ctx = itemCtx(panelId);
  const g = items.owned(state);
  const all = [...g.pill, ...g.charm, ...(g.array || [])];
  const list = all.filter(({ item }) => ctx === 'bag' || (item.where || ['any']).some((w) => w === 'any' || w === ctx));
  if (!list.length) return '';
  const head = ctx === 'bag' ? '丹药 · 符箓 · 阵' : '随身能用的';
  return `<div class="bag-sec">${head}</div>${list.map(({ item }) => itemRow(item.id, panelId)).join('')}`;
}

function bindItemUse(panelId) {
  const ctx = itemCtx(panelId) === 'bag' ? 'any' : itemCtx(panelId);
  panelRoot.querySelectorAll('[data-use]').forEach((b) => {
    b.addEventListener('click', () => {
      const r = alchemy.useItem(state, b.dataset.use, ctx);
      if (!r.ok) return toast(r.why);
      save();
      syncHud();
      const notes = (r.notes || []).join(' · ');
      const kind = r.item.kind === 'charm' ? 'burn' : r.item.kind === 'array' ? 'array' : 'pill';
      const back = () => {
        if (life.isDead(state)) return showDeath();
        const p = lastPanel.id || panelId;
        openPanel(p, lastPanel.arg || undefined);
      };
      showMoment(kind, r.item.name, r.item.text || notes || '用了。', back);
    });
  });
}

/* ------------------------------- 人物 · 传记 / 储物袋 ------------------------------- */
/* 身上还挂着什么：只从已有账本和 flag 推，不新增存档字段。
   写成一句提醒，不写进度数字——玩家该知道「下一步去哪」，不该被进度表催着走。 */
function looseEnds() {
  const l = life.ensure(state);
  const seen = l.seen || {};
  const f = (l.story && l.story.flags) || {};
  const out = [];
  // 无名经残页：走到哪一幕，就说哪一幕该惦记的话
  if (seen.e_hc3) out.push(['无名经', '石室的门已经关上了。该学的都学了。']);
  else if (f.hc_end) out.push(['无名经', '那个梦你放下了，它也再没来过。']);
  else if (f.hc_seek) out.push(['无名经', '梦里那道门有了位置：后山，雾最深的一处。']);
  else if (f.hc_keep || f.hc_given) out.push(['无名经', '那页旧纸上的字还没成句。多走走，它会自己来找你。']);
  // 道侣
  if (l.daoLv) {
    const p = (l.folk || []).find((x) => x.id === l.daoLv);
    const n = p ? p.name : '那个人';
    out.push(seen.e_dao2
      ? ['道侣', `${n}的大限，你们已经说开了。`]
      : ['道侣', `与${n}结了契。往后的年岁，不是一个人的数法。`]);
  }
  // 师徒
  if (l.disciple) {
    const d = l.disciple;
    out.push(seen.e_disc2
      ? ['徒弟', `${d.name}已经出师。`]
      : ['徒弟', `${d.name}还在院里。差事交得出去，人才长得出来。`]);
  }
  // 甲子潮汐：一甲子才开一次的窗，最值得提前惦记
  const j = life.jiaziInfo(state);
  const been = Object.keys(l.jiaziLog || {}).some((k) => k.endsWith('_taken'));
  if (j.open && !j.entered) out.push(['甲子潮汐', '后山的门这五年开着。错过这轮，再等一甲子。']);
  else if (!j.open && (j.known || been)) out.push(['甲子潮汐',
    `下一轮开在 ${j.openAt} 岁，还有 ${Math.max(0, j.openAt - j.year)} 年。${been ? '上一轮你是进去过的。' : ''}`]);
  else if (!j.known && !been && !j.entered) out.push(['甲子潮汐', '藏经阁的旧历里记着一轮潮汐，还没去查过。']);
  return out;
}

function panelBio(tab) {
  const l = life.ensure(state);
  const ch = life.chapterInfo(state);
  const sr = life.swordRankOf(state);
  const btl = l.battle || { wins: 0, losses: 0 };
  const wounds = (l.wounds || []).filter((w) => (w.until || 0) >= l.year);
  const dungeonInjury = typeof life.injuryOf === 'function' ? life.injuryOf(state) : null;
  const injuryDrag = dungeonInjury
    ? Math.max(1, Math.round((Number(dungeonInjury.at) || 0) + (Number(dungeonInjury.years) || 0) - l.year))
    : 0;
  const t = tab === 'bag' ? 'bag' : tab === 'skill' ? 'skill' : 'self';
  const r = life.rankOf(state);
  const ranks = life.RANKS;
  const ridx = ranks.findIndex((x) => x.name === r.name);
  const nxtRank = ridx >= 0 ? ranks[ridx + 1] || null : null;
  const daoNow = life.daoOf(state);
  const daoPct = nxtRank
    ? Math.min(100, Math.max(0, ((daoNow - ranks[ridx].at) / (nxtRank.at - ranks[ridx].at)) * 100))
    : 100;
  const wp = life.wayProgressOf(state);
  const wayLine = wp.opened
    ? `修行路线：${wp.name} · 已开 ${wp.tier}/${wp.total} 篇${
        wp.next
          ? wp.nextMinRealm > life.realmIndex(state)
            ? ` · 到${wp.nextRealm}开《${wp.next}》`
            : ` · 下一篇《${wp.next}》`
          : ' · 这一路，走到了头'
      }`
    : '修行倾向：由你在宗门里的行动自然养成（多炼丹偏丹道，多练剑偏剑道）。';
  const tabs = `<div class="tabs">
      <button class="tab ${t === 'self' ? 'on' : ''}" data-tab="self">人物</button>
      <button class="tab ${t === 'bag' ? 'on' : ''}" data-tab="bag">储物袋</button>
      <button class="tab ${t === 'skill' ? 'on' : ''}" data-tab="skill">本事</button>
    </div>`;
  if (t === 'bag') {
    // 丹与符有自己的名字了，格子只留材料：否则同一个数字会出现两次
    const cells = life.BAG_ORDER.filter((k) => k !== 'pill' && k !== 'charm').map((k) => {
      const n = l.bag[k] || 0;
      const item = life.ITEMS[k];
      return `<div class="bag-slot ${n ? '' : 'ghost'}">
        <b>${item.name}</b><em>${n ? '×' + n : '空'}</em>
        <span>${n ? item.desc : ''}</span></div>`;
    }).join('');
    const sw = l.bag.sword ? SWORDS.find((x) => x.id === l.bag.sword) : null;
    const swordCell = `<div class="bag-slot ${sw ? '' : 'ghost'} wide-slot">
      <b>${sw ? sw.name : '剑'}</b><em>${sw ? '随身' : '空'}</em>
      <span>${sw ? sw.rule : '剑冢里那三柄，还插在石中。'}</span></div>`;
    return `<div class="panel-title">储物袋${l.lingshi ? ` · 灵石 ${l.lingshi} 枚` : ''}</div>${tabs}
      <div class="bag-grid">${cells}${swordCell}</div>
      ${itemList('bio')}
      <div class="panel-text" style="opacity:.5">袋子里的东西不是收藏品。它只在一个地方有用：别的地点。</div>
      ${(() => {
        // 合并 items 里的有名字丹 + bag 里的无名丹，显示总数 + 最高品质
        let total = (l.bag.pill || 0);
        let bestQ = l.pillGrade || '';
        const ladder = ['下品','中品','上品','极品'];
        for (const id of Object.keys(l.items || {})) {
          if (id.startsWith('p_')) {
            total += l.items[id] || 0;
            const q = (l.itemQ && l.itemQ[id]) || '';
            if (q && ladder.indexOf(q) > ladder.indexOf(bestQ)) bestQ = q;
          }
        }
        if (!total) return '';
        const qStr = bestQ ? `（${bestQ}，续命，越吃越少）` : '';
        return `<button class="btn gold" id="eatpill">服一颗丹 ${total}${qStr}</button>`;
      })()}
      <div class="craft">
        <div class="craft-h">手工与制符</div>
        <div class="craft-row">
          <div><b>制符台</b><span>符方 · 投料 · 看火候 → 有名字的符（炼丹房 · 制符）</span></div>
          <button class="btn ghost" id="craft-charm">去制符台</button>
        </div>
        <div class="craft-row">
          <div><b>引雷阵</b>${l.flags.formation ? '<em>已布</em>' : ''}<span>兽骨 ×2 → 渡劫成功率 +8%（一次）</span></div>
          <button class="btn ghost" id="craft-formation" ${!l.flags.formation && l.bag.bone >= 2 ? '' : 'disabled'}>布阵</button>
        </div>
      </div>
      <button class="btn ghost" data-close>收起（Esc）</button>`;
  }
  if (t === 'skill') {
    const legacyOld = ['dan', 'fu'].filter((p) => legacyCraftInfo(p).legacy);
    const skillRows = craft.PATH_KEYS.map((p) => {
      const prog = craft.pathProgress(state, p);
      const nm = craft.PATH_NAMES[p] || { name: p };
      const skillIco = w7SkillIcon(p, 18);
      const learned = craft.hasPath(state, p);
      const teacher = craft.teacherOf(state, p);
      const nRecipes = learned ? craft.recipesFor(state, p).length : 0;
      const isNew = p === 'dan' || p === 'fu';
      if (isNew) {
        return `<div class="craft-row">
          <div><b>${skillIco}${nm.name}<i class="g12-tag new">新法</i></b>
            ${learned
              ? `<em>旧法师承 · ${craft.TIER_NAME[prog.tier]} · 动过 ${prog.tries} 次手${prog.failed ? ` · 坏 ${prog.failed} 次` : ''} · 新法成算 +4%</em>`
              : '<em style="opacity:.45">旧法未入门 · 新法不靠师承，随时可开</em>'}
            <span>${learned ? `旧法已开方 ${nRecipes} 张${teacher ? ` · 师从${teacher.name}` : ''}（可开旧炉）` : (nm.how || '旧法要有人肯教；新法在炼丹房直接选方。')}</span></div>
          <div class="g12-skill-btns">
            <button class="btn gold" data-g12-new="${p}">${p === 'dan' ? '去炼丹房' : '去制符台'}</button>
            ${learned ? `<button class="btn ghost" data-craft="${p}">旧法开炉</button>` : ''}
          </div>
        </div>`;
      }
      return `<div class="craft-row">
        <div><b>${skillIco}${nm.name}<i class="g12-tag old">师承</i></b>${learned
          ? `<em>${craft.TIER_NAME[prog.tier]} · 动过 ${prog.tries} 次手${prog.failed ? ` · 坏 ${prog.failed} 次` : ''}</em>`
          : '<em style="opacity:.45">未入门</em>'}
          <span>${learned ? `会 ${nRecipes} 张方子${teacher ? ` · ${teacher.name}` : ''}` : nm.how || '还没有人教过你。'}</span></div>
        <button class="btn ghost" ${learned ? '' : 'disabled'} data-craft="${p}">${learned ? '开炉' : '未学'}</button>
      </div>`;
    }).join('');
    const legacyCount = legacyOld.reduce((n, p) => n + craft.recipesFor(state, p).length, 0);
    const legacyHtml = legacyOld.length
      ? `<div class="g12-old-box">
          <div class="g12-old-head">旧法 · 保留入口</div>
          <div class="g12-old-row">
            <div><b>旧师承炉（已经开过的门）</b>
              <span>已入的师承、已开的旧方（${legacyCount} 张）、旧材料与残页都还在；只保留入口，不再新增。</span></div>
            <div class="g12-skill-btns">
              ${legacyOld.map((p) => `<button class="btn ghost" data-craft="${p}">开旧${p === 'dan' ? '丹' : '符'}炉</button>`).join('')}
            </div>
          </div>
        </div>`
      : '';
    const mats = craft.matsOwned(state);
    const matHtml = mats.length
      ? mats.map((m) => `<span class="mat"><b>${m.name}</b><em>×${m.n}</em></span>`).join('')
      : '<span style="opacity:.4">袋子是空的。</span>';
    // 进阶残页：不是第四门手艺，是"你已经在门里了，才有人肯往下说"的那几张
    const adv = craft.advOwned(state);
    const advHtml = adv.length
      ? adv
          .map((a) => `<div class="chron-row"><span class="cy">第${a.year}年</span><span class="ct">${a.title}</span></div>`)
          .join('')
      : '<div class="chron-row" style="opacity:.4"><span class="ct">还没有人肯往下说。</span></div>';
    return `<div class="panel-title">本事</div>${tabs}
      <div class="panel-text" style="opacity:.58">新法：丹道、制符在<b>炼丹房</b>——选方、投料、看火候，不靠师承也能开。旧法：师承仍保留，拜过师新法成算 +4%，旧方与旧扫针在「旧法」里照旧能开；阵法仍走师承。没学的东西写着「未入门」。</div>
      <div class="craft">${skillRows}</div>
      ${legacyHtml}
      <div class="bio-sec">神功（${arts.owned(state).length}/${arts.ARTS.length}）</div>
      ${arts.owned(state).length
        ? arts.owned(state).map((a) => `<div class="chron-row"><span class="cy">第${a.year}年</span><span class="ct">${w7Icon('res-scroll', 14)}《${a.name}》<em style="font-style:normal;opacity:.55"> · ${a.effText}</em></span></div>`).join('')
        : '<div class="chron-row" style="opacity:.4"><span class="ct">还没有。残破卷轴上写着「有缘者得，无缘者偿」。</span></div>'}
      <div class="bio-sec">${craft.ADV_NAME}（${adv.length}）</div>
      ${advHtml}
      <div class="panel-text" style="opacity:.4;font-size:11px;line-height:1.9">这些不算一门手艺——没人"学会"它。只是走到某一年，有人愿意把后面那半句说给你听。</div>
      <div class="bio-sec">手上的材料</div>
      <div class="mats">${matHtml}</div>
      <div class="panel-text" style="opacity:.4;font-size:11px;line-height:1.9;margin-top:10px">材料从哪来：每个地方都能就地采一年——丹房后山、迷雾森林、剑冢石缝、藏经阁旧册、秘境门边、符山、阵窟、渡劫台边、山门前。开炉面板上写着每一味在哪儿缺，缺什么就地采。</div>
      <button class="btn ghost" data-close>收起（Esc）</button>`;
  }
  const chron = l.chronicle.slice(-6).reverse();
  const recentChoices = life.choiceTrail(state, 4, false);
  // 账本不再是一串灰行：换成命簿的竖式账页，年份在左、事在右、类目落在句尾。
  // 回山落账之后打开人物页，第一眼就能看见刚添上的那一行。
  const tagOf = (k) => (k === 'evil' ? ' red' : k === 'bond' ? ' jade' : '');
  const rows = chron.length
    ? `<div class="lx-sheet lx-ledger">
        <div class="lx-sheet-head">
          <div>
            <h3 class="lx-sheet-title">这一世</h3>
            <span class="lx-sheet-sub">录至 ${life.numCn(l.year)}岁 · 共 ${l.chronicle.length} 行</span>
          </div>
          <div class="lx-seal">簿</div>
        </div>
        ${chron
          .map(
            (c) => `<div class="lx-entry lx-entry-in">
          <span class="lx-entry-year">${life.numCn(c.year)}岁</span>
          <p>${c.text}<span class="lx-tag${tagOf(c.kind)}">${(life.KIND[c.kind] || {}).name || ''}</span></p>
        </div>`
          )
          .join('')}
      </div>`
    : `<div class="lx-sheet lx-ledger"><div class="lx-wait">账本还是空的。往后的事，还没写。</div></div>`;
  const bioRoots = state.spirit ? rootBars(state.spirit) : null;
  const bars = bioRoots
    ? ELEMENTS.map((el) => {
        const pct = bioRoots[el.key];
        return `<div class="bar"><span>${el.name}</span><i><b style="width:${pct}%;background:linear-gradient(90deg,${el.color}55,${el.color})"></b></i><em>${pct}</em></div>`;
      }).join('')
    : '<div class="panel-text" style="opacity:.4">还没测灵根。</div>';
  const metIds = Object.keys(life.NPCS).filter((id) => l.met[id]);
  const people = metIds.length
    ? metIds
        .map((id) => {
          const n = life.NPCS[id];
          const t = life.bondTier(state, id);
          const st = life.npcState(state, id);
          const tierName = life.bondOf(state, id) === 0 ? '见过' : t.name;
          const gone = st !== '在山里';
          let lastY = 0;
          for (let i = l.chronicle.length - 1; i >= 0; i -= 1) { if (l.chronicle[i].npc === id) { lastY = l.chronicle[i].year; break; } }
          const when = lastY ? ` · 最近第 ${lastY} 年` : '';
          return `<div class="chron-row"><span class="cy">${n.name}</span><span class="ct"${gone ? ' style="opacity:.45"' : ''}>${tierName} · ${st}${when}</span></div>`;
        })
        .join('')
    : '<div class="chron-row" style="opacity:.4"><span class="ct">你还没认识谁。</span></div>';
  const ends = looseEnds();
  // ── 人物页 2.0：先给一张「现在是什么样、身上有什么」的仪表，再翻细账 ──
  const bioPeople = life
    .personList(state)
    .filter((pp) => pp.seen)
    .sort((a, b) => Number(!!b.ready) - Number(!!a.ready) || (b.active || []).length - (a.active || []).length || b.favor - a.favor);
  const bioPeopleCards = bioPeople.length
    ? bioPeople
        .map((pp) => {
          const badges = [];
          if (pp.fate) badges.push('<i class="pb-badge fate">命</i>');
          if (pp.ready) badges.push('<i class="pb-badge ready">交差</i>');
          else if ((pp.active || []).length) badges.push(`<i class="pb-badge task">事${pp.active.length}</i>`);
          if (pp.inParty) badges.push('<i class="pb-badge party">同行</i>');
          if (pp.gone) badges.push('<i class="pb-badge gray">走</i>');
          const face = pp.art && portraitUrl(pp.art, 256, pp.id)
            ? `<img${portraitIsH04r(pp.art, pp.id) ? ' class="h04r"' : ''}${portraitAttrs(pp.art, 'thumb', '34px', pp.id)} alt="" data-name="${attrEsc(pp.name)}" onerror="var f=this.dataset.fb;if(f&&this.getAttribute('src')!==f){this.removeAttribute('srcset');this.dataset.fb='';this.src=f;}else{this.onerror=null;this.parentNode.textContent='${pp.name.slice(0, 1)}';}">`
            : pp.name.slice(0, 1);
          const titleNow = pp.gone ? '已不在山上' : (pp.title || pp.role || '');
          return `<button class="bio-person${pp.gone ? ' gone' : ''}" type="button" data-bio-person="${pp.id}">
          <span class="bp-face">${face}</span>
          <span class="bp-txt"><b>${pp.name}</b><em>${pp.tier.name}${titleNow ? ` · ${titleNow}` : ''}</em></span>
          <span class="bp-tags">${badges.join('')}</span>
        </button>`;
        })
        .join('')
    : '<div class="bio-empty">还没遇上谁。遇见的人，会记在这里。</div>';
  const hpNow = vitals.hpOf(state);
  const hpMaxNow = vitals.hpMax(state);
  const hpPct = Math.round(vitals.hpRatio(state) * 100);
  const pillsAll =
    Object.keys(l.items || {}).reduce((n, id) => n + (id.startsWith('p_') ? l.items[id] || 0 : 0), 0) + (l.bag.pill || 0);
  const charmsAll =
    Object.keys(l.items || {}).reduce((n, id) => n + (id.startsWith('c_') ? l.items[id] || 0 : 0), 0) + (l.bag.charm || 0);
  const matsAll = craft.matsOwned(state).reduce((n, m) => n + (m.n || 0), 0);
  const artsAll = arts.owned(state);
  const resChips = [
    ['灵石', l.lingshi || 0, '宗门里使的钱。买卖、罚、赏都走这里'],
    ['丹药', pillsAll, '续命、回气、渡劫时用'],
    ['护身符', charmsAll, '替人挡一次灾'],
    ['草药', l.bag.herb || 0, '炼丹的主料'],
    ['信物', l.bag.tally || 0, '秘境与渡劫要用的凭证'],
    ['材料', matsAll, '兽血、兽皮、兽骨、符纸……'],
    ['神功', artsAll.length, '残破卷轴与师门传功所得'],
  ];
  const spNow = state.spirit;
  const rootTag = spNow
    ? `${spNow.rootName || `${spNow.elementName || ''}灵根`}${spNow.gradeName ? ` · ${spNow.gradeName}` : ''}`
    : '尚未测灵根';
  const actNow = life.actOf(state);
  const originNow = life.originInfo(state);
  const runNow = life.runInfo(state);
  const fateNow = life.fateInfo(state);
  const huntNow = life.huntOf(state);
  const pathRows = [];
  pathRows.push([
    '路线',
    wp.opened
      ? `${wp.name} · 已开 ${wp.tier}/${wp.total} 篇${wp.next ? ` · 下一篇《${wp.next}》` : ' · 这一路走到了头'}`
      : '倾向由行动养成：多去炼丹房、剑冢、藏经阁，慢慢走出自己的路。',
  ]);
  if (originNow) pathRows.push(['出身', `${originNow.name}　<span style="opacity:.66">${originNow.line || ''}</span>`]);
  const fateNowCard = life.fates.current(state);
  if (fateNowCard) {
    pathRows.push([
      '命格',
      `<span style="color:#e8c98a">${w7FateIcon(fateNowCard.id, 14)} ${fateNowCard.name}</span>　<span style="opacity:.7">${fateNowCard.good.title} / ${fateNowCard.bad.title}</span> <button class="btn ghost bp-fate-btn" type="button" data-open-fate>翻命格</button>`,
    ]);
  } else {
    pathRows.push([
      '命格',
      `<span style="opacity:.65">未定 · 开局三选一，不选就是常人</span> <button class="btn ghost bp-fate-btn" type="button" data-open-fate>去定命格</button>`,
    ]);
  }
  if (runNow) {
    const tone = runNow.status === 'active' ? '#e8c98a' : runNow.status === 'done' ? '#9fc9a0' : '#c98b6a';
    const tail =
      runNow.status === 'active'
        ? `还有 ${runNow.left} 年 · ${runNow.label}${runNow.target && runNow.target !== '山门' ? ` · ${runNow.target}` : ''}`
        : life.runVerdict(state);
    pathRows.push([
      '此生所求',
      `<span style="color:${tone}">${runNow.name}（${runNow.motto}）</span>　${tail}${
        runNow.status === 'active'
          ? ` <span class="bp-mini"><i style="width:${(runNow.pct * 100).toFixed(1)}%"></i></span>`
          : ''
      }`,
    ]);
  }
  if (fateNow) {
    const tone = fateNow.status === 'active' ? '#e8c98a' : fateNow.status === 'done' ? '#9fc9a0' : '#c98b6a';
    const tail =
      fateNow.status === 'active'
        ? `第${fateNow.act + 1}幕 · ${fateNow.actName} · 还有 ${fateNow.left} 年`
        : fateNow.verdict || fateNow.line;
    pathRows.push([
      '命里人',
      `<span style="color:${tone}">${fateNow.name}（${fateNow.archName}）</span>　${tail}${
        fateNow.status === 'active'
          ? ` <span class="bp-mini"><i style="width:${(fateNow.pct * 100).toFixed(1)}%"></i></span>`
          : ''
      }`,
    ]);
  }
  pathRows.push([
    '章节',
    `第${'一二三四'[ch.n] || ch.n + 1}章「${ch.name}」 · ${
      ch.done
        ? '<span style="color:#9fc9a0">这一章做成了</span>'
        : ch.missed
          ? '<span style="color:#c98b6a">这一章错过了</span>'
          : `<span style="color:#e8c98a">该做：${ch.goalShort || ch.goal}</span>`
    }${ch.reached ? ` · 已做成 ${ch.reached}/4` : ''}${ch.lost ? ` · 错过 ${ch.lost}` : ''}`,
  ]);
  if (l.rival && l.rival.met) {
    pathRows.push([
      '周砚',
      l.rival.dead
        ? '已经不在了。剑还插在剑冢。'
        : `${l.rival.last || '还在山上练剑。'}　<span style="opacity:.55">同期 · 战力 ${l.rival.power}${
            l.rival.power > daoNow ? ` · 比你高 ${l.rival.power - daoNow}` : l.rival.power < daoNow ? ` · 你比他高 ${daoNow - l.rival.power}` : ' · 势均力敌'
          }</span>`,
    ]);
  }
  if (huntNow) {
    pathRows.push([
      '名单',
      `<span style="color:#c98b6a">${huntNow.who} · 金丹 · ${huntNow.arrived ? '已经到了，站在山门外' : `还有 ${Math.max(0, huntNow.at - l.year)} 年`}</span>`,
    ]);
  }
  const pathHtml = pathRows.map(([k, v]) => `<div class="bpath-row"><span class="bp-k">${k}</span><span class="bp-v">${v}</span></div>`).join('');
  return `<div class="panel-title">人物<span>这一世现在的样子，和身上带着的东西</span></div>${tabs}
    <div class="bio-hero">
      <div class="bh-avatar"><img${heroFaceHasH04r(heroExpr) ? ' class="h04r"' : ''} src="${heroFaceUrl(heroExpr)}"${heroFaceHasH04r(heroExpr) ? ` data-fb="./assets/hero/hero_face.png"` : ''} alt="" loading="lazy" decoding="async" onerror="var f=this.dataset.fb;if(f&&this.getAttribute('src')!==f){this.removeAttribute('srcset');this.dataset.fb='';this.src=f;}else{this.onerror=null;this.parentNode.style.display='grid';this.parentNode.style.placeItems='center';this.parentNode.style.color='rgba(232,201,138,.5)';this.parentNode.textContent='${(l.name || '无名').slice(0, 1)}';}"></div>
      <div class="bh-main">
        <div class="bh-top">
          <div class="bh-id">
            <div class="bh-name">${l.name || '无名'}</div>
            <div class="bh-sub">${w7RealmIcon(r.name, 14)} ${r.name} · 道行 ${daoNow}${nxtRank ? ` / ${nxtRank.at}` : ''} · 战力 ${powerOf(state)}${l.trial ? `（试炼 +${l.trial}）` : ''}</div>
          </div>
          <button class="bh-bag" type="button" data-tab="bag">储物袋 →</button>
        </div>
        <div class="bh-bars">
          <div class="bh-bar"><span>气血</span><i><b style="width:${Math.max(0, Math.min(100, hpPct))}%;background:linear-gradient(90deg,#8f2f28,#d24a3a 70%,#e8705c)"></b></i><em>${hpNow}/${hpMaxNow}</em></div>
          <div class="bh-bar"><span>寿元</span><i><b style="width:${Math.min(100, (life.yearsLeft(state) / l.span) * 100).toFixed(1)}%;background:linear-gradient(90deg,#c9a86a55,#c9a86a)"></b></i><em>${life.yearsLeft(state)}/${l.span}</em></div>
        </div>
        <div class="bh-line">${life.bioLine(state)}</div>
        ${w7b3HeroExprBar()}
        <div class="bh-tags">
          <span>${l.gender === 'f' ? '女' : l.gender === 'm' ? '男' : '未定'} · ${l.year} 岁</span>
          <span>${rootTag}</span>
          <span>${wp.opened ? `路线 · ${wp.name}` : '未择路'}</span>
          <span>第${'一二三四'[actNow.n - 1]}幕 · ${actNow.name}</span>
          ${originNow ? `<span>出身 · ${originNow.name}</span>` : ''}
          <span>${fateNowCard ? `命格 · ${fateNowCard.name}` : '命格 · 未定'}</span>
          <span>故事 ${Object.keys(l.story.seen).length}/${life.STORY.length}</span>
        </div>
      </div>
    </div>
    <div class="bio-stats">
      <div class="bs"><b>年岁</b><em>${l.year}</em><span>只剩 ${life.yearsLeft(state)} 年</span></div>
      <div class="bs"><b>道行</b><em>${daoNow}</em><span>${nxtRank ? `距「${nxtRank.name}」还差 ${Math.max(0, nxtRank.at - daoNow)}` : '这一境已到尽头'}</span></div>
      <div class="bs"><b>道心</b><em>悟 ${l.wu}</em><span>业力 ${l.karma} · 功德 ${state.merit || 0}</span></div>
      <div class="bs"><b>剑</b><em>${sr.name}</em><span>${iconHtml('sword', 14)}剑意 ${l.swordIntent || 0} · ${btl.wins || 0} 胜 ${btl.losses || 0} 负</span></div>
      <div class="bs"><b>账</b><em>${l.chronicle.length} 行</em><span>做过 ${l.choices.length} 次选择</span></div>
      <div class="bs"><b>伤</b><em>${wounds.length + (dungeonInjury ? 1 : 0)} 处</em><span>剑狱 ${l.dungeon.runs || 0} 趟 · 最深 ${l.dungeon.deepest || 0} 层</span></div>
    </div>
    <div class="bio-res">
      ${resChips.map(([k, v, tip]) => `<span class="br-chip${v ? '' : ' zero'}" title="${tip}">${w7ResourceIcon(k, 13)}<em>${k}</em><b>${v}</b></span>`).join('')}
    </div>
    ${heartQRecap(state) ? `<div class="bio-sec">心魔三问</div>${heartQRecap(state)}` : ''}
    <div class="bio-sec">命途</div>
    <div class="bio-path">${pathHtml}</div>
    <div class="bio-sec">身边人 · ${bioPeople.length}<span class="bio-sec-note">点一个人，看他这一世与你的事</span></div>
    <div class="bio-people">${bioPeopleCards}</div>
    <details class="bio-fold"><summary><b>这一章</b><span>第${'一二三四'[ch.n] || ch.n + 1}章「${ch.name}」 · ${ch.span}</span><i>展开</i></summary><div class="bf-body">
      <div class="panel-text" style="opacity:.68;font-size:12px;margin:0 0 5px">该做：${ch.goal}</div>
      <div class="panel-text" style="font-size:12px;color:${ch.done ? '#9fc9a0' : ch.missed ? '#c98b6a' : '#e8c98a'};margin:0 0 5px">${ch.done ? '这一章做成了。' : ch.missed ? '这一章错过了，账上记了一笔。' : `还没做：${ch.goalShort}`}${ch.reached ? ` · 已做成 ${ch.reached}/4` : ''}${ch.lost ? ` · 错过 ${ch.lost}` : ''}</div>
      <div class="panel-text" style="opacity:.5;font-size:12px;margin:0">做成：${ch.reward || '—'}　·　错过：${ch.cost || '—'}</div>
    </div></details>
    <details class="bio-fold"><summary><b>灵根</b><span>${rootTag}</span><i>展开</i></summary><div class="bf-body">${state.spirit ? `${spiritCardMini()}${bars}` : '<div class="panel-text" style="opacity:.4">还没测灵根。去宗门广场的测灵石前按一次手。</div>'}</div></details>
    <details class="bio-fold"><summary><b>剑与伤</b><span>${iconHtml('sword', 14)}${sr.name} · 剑意 ${l.swordIntent || 0} · 伤 ${wounds.length + (dungeonInjury ? 1 : 0)} 处</span><i>展开</i></summary><div class="bf-body">
      <div class="chron">
        <div class="chron-row"><span class="cy">剑阶</span><span class="ct">${sr.name} · 剑意 ${l.swordIntent || 0} · 后山 ${btl.wins || 0} 胜 ${btl.losses || 0} 负</span></div>
        ${wounds.length
          ? wounds.map((w) => `<div class="chron-row"><span class="cy">旧伤</span><span class="ct">${w.name} · 闭关 −${Math.round((w.pen || 0) * 100)}% · 到第 ${w.until} 年好</span></div>`).join('')
          : '<div class="chron-row" style="opacity:.4"><span class="ct">身上没有旧伤。剑还没真正见过血。</span></div>'}
        ${dungeonInjury
          ? `<div class="chron-row"><span class="cy">剑狱</span><span class="ct">剑伤 · 还要拖 ${injuryDrag} 年（第 ${dungeonInjury.at} 年带回来的）</span></div>`
          : ''}
        <div class="chron-row"><span class="cy">剑狱</span><span class="ct">${l.dungeon.runs || 0} 趟 · 最深 ${l.dungeon.deepest || 0} 层 · ${
          (l.dungeon.echoes || []).length ? `回声 ${l.dungeon.echoes.map((id) => life.dungeonEchoName(id)).join('、')}` : '还没带回残式'
        }</span></div>
      </div>
      ${wounds.length ? '<button class="btn ghost" id="heal-wound" style="margin:8px 0 2px">静养一年，养好一处旧伤（−1 年）</button>' : ''}
    </div></details>
    <details class="bio-fold" ${ends.length ? 'open' : ''}><summary><b>未了的事</b><span>${ends.length ? `还挂着 ${ends.length} 件` : '眼下无挂碍'}</span><i>展开</i></summary><div class="bf-body"><div class="chron">${
      ends.length
        ? ends.map(([k, v]) => `<div class="chron-row"><span class="cy">${k}</span><span class="ct">${v}</span></div>`).join('')
        : '<div class="chron-row" style="opacity:.4"><span class="ct">这一世才起头。有些事得先撞上，才挂得住。</span></div>'
    }</div></div></details>
    <details class="bio-fold" open><summary><b>这一年</b><span>第 ${l.year} 年 · 一年一回合</span><i>展开</i></summary><div class="bf-body">${
      life.yearDigest(state).length
        ? `<div class="chron">${life.yearDigest(state).map((t) => `<div class="chron-row"><span class="ct">${t}</span></div>`).join('')}</div>`
        : '<div class="chron"><div class="chron-row" style="opacity:.4"><span class="ct">这一年还没留下什么。一年一回合，做一件就是一件。</span></div></div>'
    }</div></details>
    <details class="bio-fold"><summary><b>做过的选择</b><span>最近四件</span><i>展开</i></summary><div class="bf-body"><div class="chron">${
      recentChoices.length
        ? recentChoices
            .slice()
            .reverse()
            .map((x) => `<div class="chron-row"><span class="cy">第${x.y}年</span><span class="ct">${x.title ? `《${x.title}》` : ''}你选了「${x.t}」</span></div>`)
            .join('')
        : '<div class="chron-row" style="opacity:.4"><span class="ct">还没做过要选的事。</span></div>'
    }</div></div></details>
    <details class="bio-fold"><summary><b>沙漏</b><span>现实一分钟，这一世一年 · 已攒 ${Math.max(0, Math.ceil((MS_PER_YEAR - realAcc) / 1000))} 秒</span><i>展开</i></summary><div class="bf-body"><div class="bar"><span>计时</span><i><b style="width:${Math.min(100, (realAcc / MS_PER_YEAR) * 100).toFixed(1)}%;background:linear-gradient(90deg,#8f7bd655,#b9a2ff)"></b></i><em>${Math.max(0, Math.ceil((MS_PER_YEAR - realAcc) / 1000))} 秒</em></div><div class="panel-text" style="opacity:.42;font-size:11px;line-height:1.8;margin:-2px 0 6px">停在舆图上才会走。打开任何面板、切到后台，都会暂停——但攒了一半的时间不会清零。</div></div></details>
    <div class="bio-sec">账本 · 最近六行</div>
    ${rows}
    <div class="panel-text" style="opacity:.38;font-size:11px;line-height:1.9;margin-top:12px">
      道行 = 功德 + 悟×4 − 业力×5 + 身上之物。境界看道行，不看功德。
      每年过去，都不会回来。
    </div>
    ${pillsAll ? '<button class="btn gold" id="eatpill">服一颗丹（续命，越吃越少）</button>' : ''}
    <button class="btn ghost" data-close>收起（Esc）</button>`;

}
/* 人物面板里的灵根小卡：品阶 / 纯度 / 天赋 / 本命法器 / 效果 */
function spiritCardMini() {
  const sp = state.spirit;
  if (!sp) return '<div class="panel-text" style="opacity:.4">还没测灵根。</div>';
  const e = effects(sp);
  // 天赋有两种存法：对象（新档）和字符串 id（老档 / 测试档），这里统一成对象再渲染
  const traitText = (sp.traits || []).length
    ? sp.traits
        .map((t) => (typeof t === 'string' ? TRAITS.find((x) => x.key === t) || { name: t, desc: '' } : t))
        .map((t) => `<b style="color:#f0dfb6">${t.name || t.key || '—'}</b><span style="opacity:.55">（${t.desc || ''}）</span>`)
        .join('　')
    : '<span style="opacity:.4">无</span>';
  const eff = [];
  if (e.brewZone) eff.push(`炼丹火候 +${e.brewZone}%`);
  if (e.tribulation) eff.push(`渡劫成功率 +${e.tribulation}%`);
  if (e.realmHint) eff.push(`秘境提示 ${e.realmHint} 处`);
  if (e.meritMul && e.meritMul !== 1) eff.push(`功德 ×${e.meritMul}`);
  if (e.swordTier > 1) eff.push('可拔无锋');
  return `<div class="spirit-mini">
    <div class="sm-head">
      <b>${sp.rootName || sp.elementName + '灵根'}</b>
      <em>${sp.gradeName || ''}</em>
    </div>
    <div class="sm-row">主 ${sp.elementName || '—'}　副 ${sp.subElementName || '—'}　纯度 ${sp.purity || 0}</div>
    <div class="sm-row">本命法器：<b style="color:#f0dfb6">${sp.artifact || '未成'}</b></div>
    <div class="sm-row">天赋：${traitText}</div>
    <div class="sm-row" style="color:#e8c98a">${eff.length ? eff.join(' · ') : '暂无加成'}</div>
  </div>`;
}

function bindBio(tab) {
  const l = life.ensure(state);
  panelRoot.querySelectorAll('[data-hero-expr]').forEach((b) =>
    b.addEventListener('click', () => {
      heroExpr = W7B3_PORTRAITS.heroExpr[b.dataset.heroExpr] ? b.dataset.heroExpr : 'jing';
      const im = panelRoot.querySelector('.bh-avatar img');
      if (im) {
        im.removeAttribute('srcset');
        im.src = heroFaceUrl(heroExpr);
        im.dataset.fb = './assets/hero/hero_face.png';
      }
      panelRoot.querySelectorAll('[data-hero-expr]').forEach((x) => {
        const on = x.dataset.heroExpr === heroExpr;
        x.style.background = on ? 'rgba(232,201,138,.18)' : 'transparent';
        x.style.color = on ? '#f5e7c6' : 'rgba(232,201,138,.72)';
      });
    })
  );
  panelRoot.querySelectorAll('[data-tab]').forEach((b) =>
    b.addEventListener('click', () => openPanel('bio', b.dataset.tab))
  );
  panelRoot.querySelectorAll('[data-bio-person]').forEach((b) =>
    b.addEventListener('click', () => openPanel('person', b.dataset.bioPerson))
  );
  panelRoot.querySelectorAll('[data-open-fate]').forEach((b) =>
    b.addEventListener('click', () => openPanel('fate'))
  );
  panelRoot.querySelectorAll('[data-craft]').forEach((b) =>
    b.addEventListener('click', () => openPanel('craft', b.dataset.craft))
  );
  panelRoot.querySelectorAll('[data-g12-new]').forEach((b) =>
    b.addEventListener('click', () => openPanel('alchemy', b.dataset.g12New === 'fu' ? 'fu' : 'dan'))
  );
  const eat = document.getElementById('eatpill');
  if (eat) {
    eat.addEventListener('click', () => {
      const gainYear = life.eatPill(state);
      if (!gainYear) return;
      const healed = vitals.heal(state, 18);
      life.log(state, 'deed', `第 ${l.year} 年，你服了一颗丹。寿元多了 ${gainYear} 年。`);
      save();
      syncHud();
      toast(`寿元 +${gainYear}${healed ? `，气血 +${healed}` : ''}。`);
      openPanel('bio', tab);
    });
  }

  /* 旧伤不是只能等它自己好：拿一年换一处。只养最重的那道，不一键清空。 */
  const healBtn = document.getElementById('heal-wound');
  if (healBtn) {
    healBtn.addEventListener('click', () => {
      const left = (life.ensure(state).wounds || []).filter((w) => (w.until || 0) >= life.ensure(state).year);
      if (!left.length) { openPanel('bio', tab); return; }
      life.spend(state, 1, true);
      const w = life.healWound(state);
      const healed = vitals.heal(state, Math.round(vitals.hpMax(state) * 0.5));
      save();
      syncHud();
      if (life.isDead(state)) return showDeath();
      toast(w
        ? `${w.name}养好了${healed ? ` · 气血 +${healed}` : ''}`
        : `养了一年，伤自己好了${healed ? ` · 气血 +${healed}` : ''}`);
      openPanel('bio', tab);
    });
  }

  /* G-12：制符统一走炼丹房 · 制符台；旧土法制符收进制符台的「旧法」保留入口。 */
  const cCharm = document.getElementById('craft-charm');
  if (cCharm) {
    cCharm.addEventListener('click', () => openPanel('alchemy', 'fu'));
  }
  const cForm = document.getElementById('craft-formation');
  if (cForm) {
    cForm.addEventListener('click', () => {
      if (craft.hasPath(state, 'zhen')) {
        openPanel('craft', 'zhen');
        return;
      }
      const ll = life.ensure(state);
      if (ll.flags.formation || ll.bag.bone < 2) return;
      life.takeItem(state, 'bone', 2);
      ll.flags.formation = 1;
      life.spend(state, 2);
      life.log(state, 'deed', '你在登台之前布了一座引雷阵，把雷引进自己该站的位置。');
      save();
      syncHud();
      if (life.isDead(state)) return showDeath();
      toast('引雷阵已成 · 渡劫 +8%（耗两年）');
      openPanel('bio', 'bag');
    });
  }
}

/* ------------------------------- 闭关 ------------------------------- */
const SECLUDE = { lines: [], got: 0, used: 0, broke: false, done: false, world: [] };

/** 灵根系数：纯度越低，闭关闭得越慢 */
function rootMul() {
  const s = state.spirit;
  if (!s) return 0.75;
  const base = 0.75 + (s.purity || 20) * 0.0105;
  return effects(s).meritMul > 1 ? Math.min(1.95, base * 1.2) : base;
}

function panelSeclude() {
  const l = life.ensure(state);
  if (SECLUDE.done) {
    const rows = SECLUDE.lines
      .map(
        (x) =>
          `<div class="chron-row"><span class="cy">第${x.year}年</span><span class="ct"${x.bad ? ' style="color:#e0907e"' : ''}>${x.text}</span></div>`
      )
      .join('');
    return `<div class="panel-title">清修账本</div>
      <div class="panel-text">你从洞里出来的时候，外面的树高了。${
        SECLUDE.broke ? '你不太记得自己是哪一年走火的。' : ''
      }</div>
      <div class="chron">${rows}</div>
      ${
        SECLUDE.interrupted
          ? `<div class="panel-text" style="color:#e8a08a;opacity:.9">第 ${l.year} 年，外面有人叫你。你睁开眼——闭关是可以被打断的。${
              SECLUDE.interrupted.kind === 'dsl' ? '是执事房：宗门大比开了，点名点到你。' : ''
            }</div>`
          : ''
      }
      ${SECLUDE.interrupted && SECLUDE.interrupted.kind === 'dsl' ? '<button class="btn gold" id="sec-dsl">去擂台</button>' : ''}
      ${
        SECLUDE.world && SECLUDE.world.length
          ? `<div class="bio-sec">出关之后</div>
      <div class="panel-text" style="opacity:.78;line-height:2">${SECLUDE.world.map((t) => '· ' + t).join('<br>')}</div>`
          : ''
      }
      <div class="bio-sec">这一年 · 第${l.year}年</div>
      <div class="panel-text" style="opacity:.72;line-height:1.95">${life.digestLine(state)}</div>
      <div class="tb-merit" style="margin-top:14px">得了 ${SECLUDE.got} 道行 · 过去 ${SECLUDE.used} 年</div>
      <div class="panel-text" style="opacity:.5">你今年 ${l.year} 岁，只剩 ${life.yearsLeft(state)} 年，道行 ${life.daoOf(state)}（${
        life.rankOf(state).name
      }）。</div>
      <button class="btn ghost" id="sec-again">再闭一次</button>
      <button class="btn gold" id="sec-out">出去走走</button>`;
  }
  const mul = rootMul();
  // 与 life.seclude 同一个公式：境界越高，入定越深
  const ridx = Math.max(0, life.RANKS.indexOf(life.rankOf(state)));
  const run = (l.secRun || 0) + 1;
  const damp = Math.max(0.45, 1 - 0.09 * (run - 1));
  const art = 1 + ((l.artBonus && l.artBonus.seclude) || 0);
  const way = 1 + life.wayPassiveOf(state).sec;
  // 旧伤也拖慢入定：life.seclude 里乘了 (1 - woundPenalty)，面板漏了它就会把
  // 「每年约 N 道行」报高——伤越重，差得越多。
  const woundCut = life.woundPenalty(state);
  const per = (2 + 3 * mul + Math.min(1.2, l.wu * 0.3)) * (1 + ridx * 0.12) * damp * art * way * life.rootSecludeOf(state) * (1 - woundCut);
  const left = life.yearsLeft(state);
  const opt = (n, label) => `<button class="btn ghost" data-years="${n}">${label}${n >= left ? ' · 坐化' : ''}</button>`;
  return `<div class="panel-title">闭关</div>
    ${panelBanner('realm', 132)}
    <div class="panel-text">关上门，就是几年不出来。外面的事你都不知道——出来才知道。</div>
    <div class="panel-text" style="opacity:.62">你今年 ${l.year} 岁，只剩 ${left} 年 · 灵根 ×${mul.toFixed(
    2
  )} · 每年约 ${per.toFixed(0)} 道行${l.karma >= 2 ? ' · <span style="color:#e8a08a">业力缠身，有走火之险</span>' : ''}</div>
    ${
    run > 1
      ? `<div class="panel-text" style="color:#e8a08a;opacity:.85">你已经连着闭了 ${run - 1} 次。这一闭，每年只算 ${
          Math.round(damp * 100)
        }%——人得出去走走，心才不会坐死。</div>`
      : ''
  }
  <div class="panel-text" style="opacity:.45">跑山门一年挣六点，你可能只有四点。但跑一趟要赌命，闭关只赌心。</div>
    ${itemList('seclude')}
    ${opt(3, '闭三年')} ${opt(5, '闭五年')} ${opt(10, '闭十年')} ${opt(15, '闭十五年')} ${opt(20, '闭二十年')}${
    left > 1 ? ' ' + opt(left, '闭到寿元尽') : ''
  }
    <div class="panel-text" style="opacity:.42">闭多少年，寿元就少多少年${
      [3, 5, 10, 15, 20].filter((n) => n < left).length
        ? '：' + [3, 5, 10, 15, 20].filter((n) => n < left).map((n) => `${n} 年 → 出来剩 ${left - n}`).join(' · ')
        : '，选哪一档都会坐化在洞里'
    }。</div>
    <div style="margin-top:10px;display:flex;gap:8px;align-items:center">
      <input id="sec-custom" type="number" min="1" max="60" placeholder="几年" style="width:74px;background:transparent;border:1px solid rgba(232,201,138,.28);color:#f5e7c6;border-radius:6px;padding:6px 8px;font-family:inherit;font-size:13px" />
      <button class="btn ghost" id="sec-go">按这个年数闭</button>
    </div>
    <button class="btn ghost" data-close>算了（Esc）</button>`;
}

function bindSeclude() {
  // 清修账本上会同时挂好几个按钮（去擂台 / 再闭一次 / 出去走走），
  // 这里不能看到一个就 return——以前先撞上 #sec-out 就直接返回，
  // 「再闭一次」永远点不动；大比打断时连「出去走走」也一起失灵。
  const toDsl = document.getElementById('sec-dsl');
  if (toDsl) {
    toDsl.addEventListener('click', () => {
      // 账已经念完了，人要去擂台：别把这页旧账留到下一次闭关
      SECLUDE.done = false;
      closePanel();
      openPanel('dsl');
    });
  }
  const out = document.getElementById('sec-out');
  if (out) {
    out.addEventListener('click', () => {
      SECLUDE.done = false;
      drainStory(() => {
        const dc = life.takeDecade(state);
        if (dc) {
          save();
          showDecadeCard(dc, () => closePanel());
          return;
        }
        closePanel();
      });
    });
  }
  const again = document.getElementById('sec-again');
  if (again) {
    again.addEventListener('click', () => {
      SECLUDE.done = false;
      openPanel('seclude');
    });
    return;
  }
  const go = document.getElementById('sec-go');
  if (go) {
    go.addEventListener('click', () => {
      const inp = document.getElementById('sec-custom');
      let n = Number((inp && inp.value) || 0);
      if (!n || n < 1) return toastText('先写个年数。');
      n = Math.min(60, Math.round(n));
      const r = life.seclude(state, n, rootMul());
      SECLUDE.lines = r.lines;
      SECLUDE.got = r.got;
      SECLUDE.used = r.used;
      SECLUDE.broke = r.broke;
      SECLUDE.world = r.world || [];
      SECLUDE.interrupted = r.interrupted || null;
      SECLUDE.done = true;
      save();
      syncHud();
      if (life.isDead(state)) return showDeath();
      openPanel('seclude');
    });
  }
  panelRoot.querySelectorAll('[data-years]').forEach((b) => {
    b.addEventListener('click', () => {
      const r = life.seclude(state, Number(b.dataset.years), rootMul());
      SECLUDE.lines = r.lines;
      SECLUDE.got = r.got;
      SECLUDE.used = r.used;
      SECLUDE.broke = r.broke;
      SECLUDE.world = r.world || [];
      SECLUDE.interrupted = r.interrupted || null;
      SECLUDE.done = true;
      save();
      syncHud();
      if (life.isDead(state)) return showDeath();
      openPanel('seclude');
    });
  });
}

/* ------------------------------- 洞府 ------------------------------- */
/* 闭关与打坐只在这里。HUD 上的「闭关」撤了，路只剩一条：走回洞里。 */
const MEDITATE = { timer: 0, years: 0, got: 0 };

function medBase() {
  const l = life.ensure(state);
  const mul = rootMul();
  const ridx = Math.max(0, life.RANKS.indexOf(life.rankOf(state)));
  // 与闭关同一把尺子：薄根坐得慢，器物也能帮上忙，否则坐穿蒲团也追不上
  const art = 1 + ((l.artBonus && l.artBonus.seclude) || 0);
  const way = 1 + life.wayPassiveOf(state).sec;
  return {
    mul,
    per: Math.max(
      1,
      Math.round((2 + 3 * mul + Math.min(1.2, l.wu * 0.3)) * (1 + ridx * 0.12) * art * way * life.rootSecludeOf(state))
    ),
  };
}

function caveMeditateStop() {
  if (MEDITATE.timer) {
    clearInterval(MEDITATE.timer);
    MEDITATE.timer = 0;
  }
}

function panelCave() {
  const l = life.ensure(state);
  const left = life.yearsLeft(state);
  const { mul, per } = medBase();
  if (MEDITATE.timer) {
    return `<div class="panel-title">洞府 · 打坐</div>
      <div class="panel-text" style="opacity:.7">你盘坐在蒲团上，听自己的呼吸。时间不是你的了，是一点一点漏掉的。</div>
      <div class="four" style="grid-template-columns:repeat(3,1fr)">
        <div class="f4"><b>已坐</b><em id="md-years">${MEDITATE.years}</em><span>年</span></div>
        <div class="f4"><b>寿元剩</b><em id="md-left">${left}</em><span>年</span></div>
        <div class="f4"><b>得道行</b><em id="md-got">${MEDITATE.got}</em><span>点</span></div>
      </div>
      <div class="panel-text" id="md-line" style="opacity:.55;min-height:3.2em">${life.digestLine(state)}</div>
      <button class="btn gold" id="md-rise">起身</button>`;
  }
  const dao = life.daoPartnerOf(state);
  const shuangWait = dao ? life.shuangWait(state) : 0;
  const shuangGain = dao ? life.shuangGainOf(state) : 0;
  const wp = life.wayProgressOf(state);
  const wayLine = wp.opened
    ? `修行路线：${wp.name} · 已开 ${wp.tier}/${wp.total} 篇${wp.next ? ` · 下一篇《${wp.next}》` : ''}`
    : '修行倾向：由行动自然养成。';
  return `<div class="panel-title">洞府</div>
    ${panelBanner('cave', 140)}
    <div class="panel-text">宗门后山脚下一间背风的石室。门下压着一块石头，石头上刻着你的名字。地方不大，够你把门关上。</div>
    <div class="panel-text" style="opacity:.62">今年 ${l.year} 岁 · 寿元剩 ${left} 年 · 道行 ${life.daoOf(state)}（${life.rankOf(state).name}）· 灵根 ×${mul.toFixed(2)}</div>
    <div class="panel-text" style="opacity:.5;font-size:12px">${wayLine}</div>
    <div class="bio-sec">能做的事</div>
    ${dao
      ? `<div class="craft-row"><div><b>双修 · ${dao.name}</b><span>闭门一年。道行 +${shuangGain}，与${dao.name}的羁绊 +1。一个人的功课是功课，两个人的功课是别的。<br><em style="opacity:.5;font-style:normal">十年一回${shuangWait > 0 ? ` · 还差 ${shuangWait} 年` : ''}</em></span></div>${
          shuangWait > 0
            ? `<button class="btn ghost" disabled>还差 ${shuangWait} 年</button>`
            : `<button class="btn gold" data-shuang="${dao.id}">双修</button>`
        }</div>`
      : ''}
    <div class="craft-row"><div><b>维护洞府</b><span>疏浚灵脉 · 灵石 −${life.caveKeepCost(state)} · 寿元上限 +1 · 已维护 ${l.caveKeep || 0} 次<br><em style="opacity:.5;font-style:normal">地气顺了，住着也养人；越往后，修一次越贵。</em></span></div>${
      (l.lingshi || 0) >= life.caveKeepCost(state)
        ? `<button class="btn gold" id="cave-keep">修缮</button>`
        : `<button class="btn ghost" id="cave-keep" disabled>灵石不够</button>`
    }</div>
    <div class="craft-row"><div><b>闭关</b><span>一口气闭几年。出来才知道外面变了什么。</span></div><button class="btn ghost" id="cave-seclude">闭关</button></div>
    ${(life.YEAR_POOL || [])
      // 活牌（同谁办事、巡山）没有静态文案，只在年度三选一里现算现出，不能在这儿渲染出 undefined；
      // 「睡一年」与门外「静修一年」重复（静修还白赚一点道行），洞府里不再单列
      .filter((c) => c.t && c.id !== 'sleep')
      .map(
        (c) =>
          `<div class="craft-row"><div><b>${c.t}</b><span>${c.s} · 一年</span></div><button class="btn ghost" data-year="${c.id}">去做</button></div>`
      )
      .join('')}
    <div class="craft-row"><div><b>打坐</b><span>不选年数：现实里每过一阵，你就老一岁，寿元跟着少 · 每年约 ${per} 道行。想停就起身。</span></div><button class="btn ghost" id="cave-meditate">打坐</button></div>
    <div class="craft-row"><div><b>破境</b><span>${life.rankOf(state).name} · 道行 ${life.daoOf(state)}</span></div><button class="btn ghost" id="cave-break">看看</button></div>
    <button class="btn ghost" data-close>出门（Esc）</button>`;
}

function caveMeditateTick() {
  const { per } = medBase();
  if (life.isDead(state) || life.yearsLeft(state) <= 0) {
    caveMeditateStop();
    save();
    syncHud();
    showDeath();
    return;
  }
  // 到了这一境的顶，蒲团上再坐也长不出东西——别让玩家白烧寿元
  // 顶按「功德」算（含业力欠的账），不然背债的人在蒲团上会被提前叫停，永远补不齐
  if ((state.merit || 0) >= life.meritCap(state)) {
    caveMeditateStop();
    toast('道行到了这一境的顶。再坐也是白坐——去破境。');
    save();
    syncHud();
    openPanel('cave');
    return;
  }
  life.spend(state, 1, true);
  const got = giveMerit(per);
  MEDITATE.years += 1;
  MEDITATE.got += got;
  save();
  syncHud();
  const y = document.getElementById('md-years');
  const lf = document.getElementById('md-left');
  const gt = document.getElementById('md-got');
  const ln = document.getElementById('md-line');
  if (y) y.textContent = String(MEDITATE.years);
  if (lf) lf.textContent = String(life.yearsLeft(state));
  if (gt) gt.textContent = String(MEDITATE.got);
  if (ln) ln.textContent = life.digestLine(state);
  if (life.isDead(state)) {
    caveMeditateStop();
    showDeath();
  }
}

function bindCave() {
  document.querySelectorAll('[data-year]').forEach((b) => {
    b.addEventListener('click', () => {
      const id = b.dataset.year;
      life.spend(state, 1, true);
      const r = life.pickYear(state, id);
      save();
      syncHud();
      if (life.isDead(state)) return showDeath();
      toast((r && r.lines && r.lines[0]) || '这一年过去了。');
      openPanel('cave');
    });
  });
  document.getElementById('cave-keep')?.addEventListener('click', () => {
    const r = life.maintainCave(state);
    if (!r.ok) return toast(r.why || '修不了。');
    save();
    syncHud();
    toast(`洞府灵脉疏浚 · 灵石 −${r.cost} · 寿元 +${r.spanGain}`);
    openPanel('cave');
  });
  document.getElementById('cave-seclude')?.addEventListener('click', () => openPanel('seclude'));
  document.getElementById('cave-break')?.addEventListener('click', () => openPanel('breakthrough'));
  document.getElementById('cave-meditate')?.addEventListener('click', () => {
    caveMeditateStop();
    MEDITATE.years = 0;
    MEDITATE.got = 0;
    MEDITATE.timer = setInterval(caveMeditateTick, 1200);
    openPanel('cave');
  });
  document.getElementById('md-rise')?.addEventListener('click', () => {
    caveMeditateStop();
    openPanel('cave');
  });
  panelRoot.querySelectorAll('[data-shuang]').forEach((b) => b.addEventListener('click', () => {
    const r = life.dualCultivate(state);
    save();
    syncHud();
    if (life.isDead(state)) return showDeath();
    toast(
      r.ok
        ? r.gain
          ? `双修一回，道行 +${r.gain}。羁绊更深了一层。`
          : '双修一回。道行已经到头了，这一年只落个清净。'
        : `${r.why}${r.wait ? `（还差 ${r.wait} 年）` : ''}`
    );
    openPanel('cave');
  }));
}

/* ------------------------------- 十年 · 宗门 ------------------------------- */
/** 十年回头看一次。不是总结会，是你自己忽然想起来的那些年。 */
function showDecadeCard(dc, done) {
  panelRoot.innerHTML = `<div class="panel wide">
    <div class="panel-title">回头看</div>
    <div class="panel-text" style="opacity:.55;letter-spacing:.18em">${dc.lines[0]}</div>
    <div class="chron">${dc.lines
      .slice(1)
      .map((t) => `<div class="chron-row"><span class="ct">${t}</span></div>`)
      .join('')}</div>
    <button class="btn gold" id="dec-go">继续走</button>
  </div>`;
  panelRoot.classList.add('open');
  syncHourGuide();
  document.addEventListener('keydown', onEsc);
  const go = () => {
    panelRoot.classList.remove('open');
    panelRoot.innerHTML = '';
    document.removeEventListener('keydown', onEsc);
    done && done();
  };
  document.getElementById('dec-go').addEventListener('click', go);
  const onKey = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      document.removeEventListener('keydown', onKey);
      go();
    }
  };
  document.addEventListener('keydown', onKey);
}

/** 宗门：结了丹才有位子；有了位子才有徒弟。 */
/* 宗门面板里的「山门年景」：这座山走到哪一幕、下一幕还有几年。 */
function mountainPanelSection() {
  const mi = life.mountainInfo(state);
  if (!mi.covered.length && !mi.next) return '';
  const arc = mi.played.length ? mi.played.map((x) => x.name).join(' → ') : '还没走过一幕';
  return `<div class="bio-sec">山门年景</div>
    <div class="panel-text" style="opacity:.75">${mi.cur ? `眼下是${mi.cur.name}。` : '眼下还没起什么风。'}${
      mi.next
        ? mi.left <= 0
          ? `下一回就在今年：${mi.nextName}。`
          : mi.left === 1
            ? `下一回在明年：${mi.nextName}。`
            : `下一回在 ${mi.left} 年后：${mi.nextName}。`
        : mi.missed
          ? '后面的事，你大多不在。'
          : '后面的事，你都看着它过去了。'
    }</div>
    <div class="panel-text" style="opacity:.55">${arc}${mi.missed ? ` · 有 ${mi.missed} 段你不在` : ''}</div>`;
}

function panelSect() {
  const l = life.ensure(state);
  const board = `<div class="bio-sec">执事房的差事</div>
    <div class="panel-text" style="opacity:.68">墙上的活四年一换。接一张，先按上头写的年头从寿元里扣——活着回来，才有灵石。</div>
    <div class="sect-rows">${chores
      .choresOf(state)
      .map((c) => {
        const st = chores.choreState(state, c.id);
        return `<div class="craft-row">
          <div><b>${c.name}</b>${
            c.byName ? `<span style="opacity:.55"> · 替 ${c.byName} 跑</span>` : ''
          }<em>${c.line}</em></div>
          <button class="btn${st.ok ? '' : ' ghost'}" data-chore="${c.id}"${
            st.ok ? '' : ` title="${st.why}" disabled`
          }>${st.ok ? st.tag : st.tag || '接不了'}</button>
        </div>`;
      })
      .join('')}</div>`;
  const tg = sect.canTravel(state);
  const trip = `<div class="bio-sec">出门历练</div>
    <div class="panel-text" style="opacity:.74">${sect.travelForecast(state)}</div>
    <div class="panel-text" style="opacity:.58">${tg.ok ? '手上的事都了了，走一趟吧。' : tg.why.join('；')}</div>
    <button class="btn gold" data-travel${tg.ok ? '' : ' disabled'}>出门走一趟</button>`;
  const top = `<header class="sect-top">
      <div class="sect-brand">
        <span class="sect-seal" aria-hidden="true">宗</span>
        <div class="sect-brand-text">
          <div class="panel-title">${l.elder ? l.elder.name : '宗门'}</div>
          <span class="sect-sub">${l.elder ? '宗门 · 执事房' : '山门 · 执事房'}</span>
        </div>
      </div>
      <button class="btn ghost sect-top-close" data-close>返回舆图<span class="r40-kbd">Esc</span></button>
    </header>`;
  if (!l.elder) {
    const open = sect.elderOpen(state);
    const cards = open
      ? sect
          .elderOptions()
          .map(
            (t) => `<div class="sect-card">
        <div class="sect-card-head"><b>${t.name}</b><span>${t.duty || ''}</span></div>
        <div class="panel-text" style="opacity:.72">${t.line || ''}</div>
        <button class="btn ghost" data-elder="${t.id}">接这个位子</button>
      </div>`
          )
          .join('')
      : '';
    return `<div class="sect-page">
      ${top}
      <div class="sect-body">
        <div class="sect-rail sect-left">
          <div class="bio-sec">山门位子</div>
          <div class="panel-text sect-lead">${
            open
              ? '你结了丹。山门里几个位子空着，管事的问过你一次，你没有当场答。'
              : sect.elderWhy(state)
          }</div>
          ${cards ? `<div class="sect-cards">${cards}</div>` : ''}
        </div>
        <div class="sect-rail sect-right">
          ${mountainPanelSection()}
          ${trip}
          ${board}
        </div>
      </div>
    </div>`;
  }
  const d = l.disciple;
  const gate = sect.canTakeDisciple(state);
  const pool = gate.ok
    ? sect
        .disciplePool(state)
        .map(
          (c) => `<div class="sect-card">
      <div class="sect-card-head"><b>${c.name}</b><span>${c.gender || ''}${c.born ? ` · ${Array.isArray(c.born) ? `${c.born[0]}–${c.born[1]} 岁` : c.born}` : ''}</span></div>
      <div class="panel-text" style="opacity:.72">${c.line || ''}</div>
      <button class="btn ghost" data-disc="${c.id}">收下</button>
    </div>`
        )
        .join('')
    : '';
  const jindan = life.RANKS.indexOf(life.rankOf(state)) >= 2;
  const mis = d && d.mission ? life.MISSIONS[d.mission.kind] : null;
  const discInner = d
    ? `<div class="sect-disc-head">
        <b>${d.name}</b>
        <span>${(d.stageNames || [])[d.stage || 0] || ''} · ${l.year - d.at} 年前磕的头${d.alive ? '' : '（已经不在了）'}</span>
      </div>
      ${d.alive && mis
        ? `<div class="panel-text" style="opacity:.75">他下山办${mis.name}的差事去了，第 ${d.mission.due} 年交账。</div>`
        : ''}
      ${d.alive && !mis && jindan
        ? `<div class="bio-sec">派遣下山（金丹之后）</div>
          <div class="sect-rows">${Object.entries(life.MISSIONS)
            .map(
              ([k, m]) => `<div class="craft-row">
                <div><b>${m.name}</b><em>${m.yrs} 年 · ${m.line}</em></div>
                <button class="btn" data-mis="${k}">遣他去</button>
              </div>`,
            )
            .join('')}</div>`
        : ''}
      ${d.alive && !mis && !jindan ? '<div class="panel-text" style="opacity:.58">执事房的规矩：金丹之前，你自己都是被人遣的。</div>' : ''}`
    : gate.ok
      ? `<div class="panel-text" style="opacity:.66">山门里还没人磕头。下面这些孩子愿意跟你，挑一个收下。</div>
        <div class="sect-cards">${pool}</div>`
      : `<div class="panel-text" style="opacity:.62">${gate.why}</div>`;
  return `<div class="sect-page">
    ${top}
    <div class="sect-body">
      <div class="sect-rail sect-left">
        <div class="bio-sec">${l.elder.name}</div>
        <div class="panel-text sect-lead">你坐的这个位子管着${/。$/.test(l.elder.duty || '') ? l.elder.duty : `${l.elder.duty || '山门里的一些事'}。`}${
          l.elder.bonus
            ? `每年 ${l.elder.bonus.dao ? `道行 +${l.elder.bonus.dao} · ` : ''}${
                l.elder.bonus.lingshi ? `年俸 ${l.elder.bonus.lingshi} 灵石` : ''
              }${l.elder.bonus.karma ? ` · 业 +${l.elder.bonus.karma}` : ''}。`
            : ''
        }</div>
        <div class="bio-sec">徒弟</div>
        ${discInner}
      </div>
      <div class="sect-rail sect-right">
        ${mountainPanelSection()}
        ${trip}
        ${board}
      </div>
    </div>
  </div>`;
}

function bindSect() {
  panelRoot.querySelectorAll('[data-chore]').forEach((b) =>
    b.addEventListener('click', () => {
      const r = chores.doChore(state, b.dataset.chore);
      if (!r.ok) return toastText(r.why);
      toastText(r.line);
      save();
      syncHud();
      openPanel('sect');
    })
  );
  panelRoot.querySelectorAll('[data-elder]').forEach((b) =>
    b.addEventListener('click', () => {
      const r = sect.becomeElder(state, b.dataset.elder);
      if (!r.ok) return toastText(r.why);
      toastText(`你做了${r.elder.name}。`);
      save();
      syncHud();
      openPanel('sect');
    })
  );
  panelRoot.querySelectorAll('[data-disc]').forEach((b) =>
    b.addEventListener('click', () => {
      const r = sect.takeDisciple(state, b.dataset.disc);
      if (!r.ok) return toastText(r.why);
      toastText(`${r.disciple.name}磕了头。`);
      save();
      syncHud();
      openPanel('sect');
    })
  );
  panelRoot.querySelectorAll('[data-mis]').forEach((b) =>
    b.addEventListener('click', () => {
      const r = life.dispatch(state, b.dataset.mis);
      if (!r.ok) return toastText(r.why);
      toastText(`${life.ensure(state).disciple.name}下山去了，${r.m.yrs} 年后交账。`);
      save();
      syncHud();
      openPanel('sect');
    })
  );
  panelRoot.querySelectorAll('[data-travel]').forEach((b) =>
    b.addEventListener('click', () => {
      if (b.disabled) return;
      doTravel();
    })
  );
}

/* ------------------------------- 事件卡 / 死 ------------------------------- */
/* G-08：检定结果只做一张能一眼读懂的成/败字卡（成算、因子、掷点全摊开，不暗箱）。 */
function checkCardHtml(chk, resText) {
  if (!chk) return '';
  const tail = Math.round((Number(chk.roll) || 0) * 100);
  return `<div class="check-card ${chk.ok ? 'ok' : 'fail'}">
    <div class="check-verdict">检定 · ${chk.ok ? '成' : '败'}</div>
    ${resText ? `<div class="check-reason">${attrEsc(resText)}</div>` : ''}
    <div class="check-factors">成算 ${chk.pct}%（${attrEsc(chk.factorText)}）· 掷 ${tail}</div>
  </div>`;
}

/** 选项上能算出来的后果：拿一份存档副本把 fx 真跑一遍，再取前后差值。
    旧版只读 o.eff，可事件卡 592 个选项全是 fx，等于一个 chip 都挂不上；
    现在以预览为主，o.ledger / o.way 这类明写的标记仍保留。 */
const ENDING_OPTION_CARDS = new Set([
  's13_truth', 's17_well', 'q2_71_lastwatch', 's19_heir', 'q2_72_heir',
  'q2_73_lastlight', 's18_last', 'gate',
]);
function optChips(o, st, card) {
  const out = [];
  const push = (s) => { if (s && !out.includes(s)) out.push(s); };
  // G-07：结局抉择先亮结局，再把数值差写在后面——最后一两步不许黑箱。
  if (card && ENDING_OPTION_CARDS.has(card.id) && st) {
    const ep = life.endingOptionPreview(st, card, o);
    if (ep && ep.title) out.unshift(`结局 →「${ep.title}」${ep.note ? ` · ${ep.note}` : ''}`);
  }
  // 会记账的选择，先把话说明白：这不是当场结算完就没了的买卖
  if (o && o.ledger) push('记一笔账');
  // 只有某条路线才看得见的选项：先让人知道这一条为什么在这儿
  if (o && o.way && life.WAYS[o.way]) push(life.WAYS[o.way].name);
  // G-05：命格抉择先亮明来处
  if (o && o.fate && life.fates && life.fates.fateOf(o.fate)) push(`命格 · ${life.fates.fateOf(o.fate).name}`);
  // G-08：风险选项先把成算与败果写在牌面上
  if (o && o.risk) push(life.riskChipText(st, o.risk));

  const p = st ? life.previewOption(st, o) : null;
  if (p) {
    const fmtN = (n) => (n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : '0');
    const fmt = (r, unit = '') =>
      r.min === r.max ? `${fmtN(r.min)}${unit}` : `${fmtN(r.min)}~${fmtN(r.max)}${unit}`;
    const count = (r) =>
      r.min === r.max ? (r.min > 0 ? `×${r.min}` : `−${Math.abs(r.min)}`) : `${r.min}~${r.max}`;
    const nameOf = (id) =>
      (life.ITEMS[id] && life.ITEMS[id].name) || (items.BY_ID[id] && items.BY_ID[id].name) || id;

    // 剩下的寿命才是玩家真正在意的数字：span 涨的年数，减去这一选流逝的年数
    if (p.left.min || p.left.max) push(`寿元 ${fmt(p.left, ' 年')}`);
    if (p.merit.min || p.merit.max) push(`道行 ${fmt(p.merit)}`);
    if (p.lingshi.min || p.lingshi.max) push(`灵石 ${fmt(p.lingshi)}`);
    if (p.karma.min || p.karma.max) push(`业 ${fmt(p.karma)}`);
    if (p.wu.min || p.wu.max) push(`悟 ${fmt(p.wu)}`);
    if (p.intent.min || p.intent.max) push(`剑意 ${fmt(p.intent)}`);
    if (p.sec.min || p.sec.max) push(`闭关 ${fmt(p.sec, '%')}`);
    if (p.trib.min || p.trib.max) push(`渡劫 ${fmt(p.trib, '%')}`);
    if (p.guard.min || p.guard.max) push(`护身 ${fmt(p.guard)}`);
    if (p.expSave.min || p.expSave.max) push(`历练省 ${fmt(p.expSave)} 年`);
    for (const it of p.bag) push(`${nameOf(it.id)} ${count(it)}`);
    for (const it of p.items) push(`${nameOf(it.id)} ${count(it)}`);
    for (const it of p.favor) {
      const fk = it.id && st && st.life && Array.isArray(st.life.folk)
        ? st.life.folk.find((x) => x.id === it.id) : null;
      const nm =
        it.id === '*' ? it.name
          : (life.PEOPLE[it.id] && life.PEOPLE[it.id].name) ||
            (life.NPCS[it.id] && life.NPCS[it.id].name) ||
            (fk && fk.name) || it.id;
      // 亲疏是 0..100 的数，和人物卡上那一条对得上；不写成光秃秃的 +8
      push(`${nm} 亲疏 ${fmt(it)}`);
    }
    // bond 是档位（0..4），不是亲疏那 0..100 的分；写「交情」免得跟上一行混。
    for (const it of p.bond) push(`${it.id === '*' ? it.name : it.name || it.id} 交情 ${fmt(it)}`);
    if (p.sword) push('得剑');
    if (p.mount.max > 0) push('得坐骑');
    if (p.dao) push(p.dao);
    if (p.way && life.WAYS[p.way]) push(`择定${life.WAYS[p.way].name}`);
    if (p.origin && life.ORIGINS[p.origin]) push(`落籍${life.ORIGINS[p.origin].name}`);
    if (p.fate.max > 0) push('认下命里人');
    for (const k of p.keepsakes) push(k.id === '*' ? k.name : `得「${k.name || '一件旧物'}」`);
    if (p.ledger.max > 0) push('记一笔账');
    if (p.wounds.max > 0) push('添旧伤');
    if (p.mind.max > 0) push('添一件心事');
    if (p.realm.max > 0) push('破境');
  }
  return out.slice(0, 5);
}
function chipHtml(s) {
  return String(s).startsWith('剑意') ? `${iconHtml('sword', 14)}${s}` : s;
}

/* CG 横幅：assets/cg/<name>.webp（W7-B2 高光事件插画）。只在主线/渡劫/结局/高光事件挂。
   W7-K1：双份格式只留 WebP；缺图/加载失败时露出统一墨迹纹样底，不留白、不破版、不横向滚动。
   W7-CLEAN：实际落盘的剧情 CG 只有 W7-B2 的 w7-e1..w7-e30；主线 s01_* / 章节 ch* /
   E5 建议键 w7-e5-* 没有文件，直接走墨迹兜底（不再发 404 请求），CG 字段与图鉴条目保留。 */
const CG_SHIPPED = new Set(Array.from({ length: 30 }, (_, i) => `w7-e${i + 1}`));
const CG_INK_BG = 'background:radial-gradient(60% 80% at 22% 55%,rgba(79,127,120,.30),transparent 70%),radial-gradient(55% 75% at 72% 42%,rgba(232,201,138,.15),transparent 68%),radial-gradient(45% 65% at 50% 85%,rgba(178,59,50,.12),transparent 70%),linear-gradient(160deg,#0b1114,#05070c)';
function cgBanner(name, h = 200) {
  if (!name) return '';
  const base = String(name).trim().replace(/^.*\//, '').replace(/\.(jpe?g|webp)$/i, '');
  if (!base) return '';
  const ink = CG_INK_BG;
  if (!CG_SHIPPED.has(base)) {
    return `<div class="ev-cg-wrap ev-cg-fallback" data-cg-fallback="${attrEsc(base)}" aria-hidden="true" style="position:relative;width:calc(100% + 68px);height:${h}px;margin:-34px -34px 16px;border-radius:3px 3px 0 0;overflow:hidden;${ink}"></div>`;
  }
  return `<div class="ev-cg-wrap" style="position:relative;width:calc(100% + 68px);height:${h}px;margin:-34px -34px 16px;border-radius:3px 3px 0 0;overflow:hidden;${ink}">
    <picture style="display:block;width:100%;height:100%">
      <img class="ev-cg" src="./assets/cg/${base}.webp?v=${ASSET_VER}" alt="" loading="lazy" decoding="async"
        style="display:block;width:100%;height:100%;object-fit:cover" onerror="this.closest('picture').style.display='none'">
    </picture>
  </div>`;
}

/* 场景头图：同一张地图、同一套图。卡上写了 scene 就用它，
   没写就取 scenes 里第一个具体地点（'any' 不算）。缺图自摘，不破版。 */
function sceneHead(card) {
  const key =
    (card.scene && SCENES[card.scene] ? card.scene : '') ||
    (card.scenes || []).find((s) => s !== 'any' && SCENES[s]) ||
    '';
  if (!key) return '';
  const meta = sceneArtMeta(SCENES[key]);
  // 章节标题 / 事件卡头图只有 ~92px 高，用 640w 派生当底，按 DPR 走 srcset，别硬塞 1920 原图。
  const srcset = meta.thumbSet ? ` srcset="${meta.thumbSet}" sizes="(max-width: 640px) 92vw, 620px"` : '';
  const fb = meta.fallback ? ` data-fb="${meta.fallback}"` : '';
  return `<div class="ev-scene"><img src="${meta.thumb}${meta.thumb.includes('?') ? '&' : '?'}v=${ASSET_VER}"${srcset} alt="" loading="lazy" decoding="async"${fb}
    onerror="var f=this.dataset.fb;if(f&&this.src.indexOf(f)<0){this.removeAttribute('srcset');this.src=f+'?v=${ASSET_VER}';}else{this.onerror=null;this.parentNode.remove();}"><span>${SCENES[key].name}</span></div>`;
}

/* G-07：结局前后的可读提示。只读既有旗标，不改卡面与选项；
   把「还差哪条线索」「这一选会落哪个结局」「之后还能不能改」写在卡上。 */
function endingCardNote(card, l) {
  if (!card) return '';
  const f = (l.story && l.story.flags) || {};
  const clue = (k, label) => `${f[k] ? '✓' : '·'} ${label}`;
  const notes = [];
  if (card.id === 's07_stele' || card.id === 's11_book' || card.id === 's12_cave') {
    notes.push(`结局线索「还」：${clue('stele', '剑碑拓字')} ${clue('book', '抄册')} ${clue('cave', '问洞')}`);
  }
  if (card.id === 's13_truth') {
    const ol = life.endingOutlook(state);
    notes.push(`结局线索「还」：${clue('stele', '剑碑拓字')} ${clue('book', '抄册')} ${clue('cave', '问洞')}（三样齐了才出现「地脉能不能不填」）`);
    if (ol.pass) notes.push(`这一步定方向：若登台成功 →「${ol.pass.title}」；若没站住 →「${ol.fail ? ol.fail.title : '雷'}」。之后 69 岁守井、74–75 岁接灯仍可改写。`);
  }
  if (card.id === 's17_well' || card.id === 'q2_71_lastwatch') {
    notes.push('选「守下去」→ 结局「井」；此后 74–75 岁的灯仍可把井改成「灯」。');
  }
  if (card.id === 'q2_73_lastlight') {
    notes.push('选「送到孤峰下」→ 结局「灯」；若这一步选了别的，75 岁「最后一夜」还可在留灯给守台老人时改接「灯」。');
  }
  if (card.id === 's18_last') {
    notes.push('选「把最后一盏灯留给守台老人」→ 结局「灯」；这是最后一次改写，之后不会改判。');
  }
  if (card.id === 's19_heir' || card.id === 'q2_72_heir') {
    notes.push((f.tribStarted || state.tribulation)
      ? '你已上过台：选「写下来」不改判为「传」，只留一句话。'
      : '选「写下来」→ 结局「传」；前提是从未登台，且有人接着活。');
  }
  if (card.id === 'gate') {
    notes.push('选「走出去」→ 结局「出」，这一世到此为止；「转身回山」→ 门此生不再开。');
  }
  if (!notes.length) return '';
  return `<div class="ev-ending-note">${notes.map((x) => `<div>${x}</div>`).join('')}</div>`;
}

/* 正文超出一屏时，底部渐隐；滚到底就把渐隐收掉。
   矮屏上的长卡（山门那一夜、换章）正文自己滚，得让人看得出下面还有字。 */
function markScrollable(el) {
  if (!el) return;
  const sync = () => el.classList.toggle('more', el.scrollHeight - el.scrollTop - el.clientHeight > 4);
  el.addEventListener('scroll', sync, { passive: true });
  sync();
}

function maybeShowH01Side(sceneId, done) {
  let side = null;
  try { side = life.drawH01Side ? life.drawH01Side(state, sceneId || cur || 'map') : null; } catch { side = null; }
  if (!side) return false;
  save(); syncHud();
  // 副卡自身走完不再接下一张副卡（选项折年时也不会连出两三年 H-01）
  showEventCard(Object.assign({}, side, { _r29Side: true }), () => { if (done) done(); });
  return true;
}

// R-30 W-01：结果页寿元/道行等数字 300ms 轻滚动；reduced-motion 直接落定。
function animateResultNums(root) {
  try {
    if (!root || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    root.querySelectorAll('.ev-diff-i[data-r30-num]').forEach((el) => {
      const raw = el.getAttribute('data-r30-num') || '';
      const m = raw.match(/([+\u2212-]\s*)(\d+)/);
      if (!m) return;
      const sign = m[1].trim() === '+' ? '+' : m[1].trim();
      const to = Number(m[2]);
      if (!Number.isFinite(to) || to === 0 || to > 999) return;
      const t0 = performance.now();
      const step = (now) => {
        if (!el.isConnected) return;
        const k = Math.min(1, (now - t0) / 300);
        const eased = 1 - Math.pow(1 - k, 3);
        el.textContent = raw.replace(m[0], `${sign}${Math.round(to * eased)}`);
        if (k < 1) requestAnimationFrame(step); else el.textContent = raw;
      };
      el.textContent = raw.replace(m[0], `${sign}0`);
      requestAnimationFrame(step);
    });
  } catch (_) { /* 动画失败不影响结果页 */ }
}

/* R-31 A-11 / R-32：视觉小说事件卡外壳：场景大背景 + 左侧旧立绘 + 底部对话框 + 右下选项签条。
 * R-32 立绘接回：W7 / H04R 保持关闭，所有 who 有旧立绘的卡（含 data_way 路线卡）自动出图；
 * art 优先（仅当它确实是 assets/npc 里的旧立绘文件），who / pid 兜底，id 与姓名两种写法都认。 */
const LEGACY_WHO_ART = (() => {
  const m = {};
  const put = (k, v) => { k = String(k || '').trim(); if (k && v && !m[k]) m[k] = v; };
  // 姓名/ID 冲突时以老立绘库与旧卡口径为准
  put('守剑人', 'sword_keeper.png'); put('宗主', 'zongzhu.png'); put('掌门', 'zongzhu.png');
  put('周砚', 'w7/zhouyan.webp'); put('zhouyan', 'w7/zhouyan.webp'); put('沈三', 'w7/shen.webp'); put('shen', 'w7/shen.webp'); put('守剑婢', 'w7/swordmaid.webp'); put('swordmaid', 'w7/swordmaid.webp'); put('姜蘅', 'r35/herb_keeper.png'); put('阿蘅', 'r35/herb_keeper.png'); put('jiangheng', 'r35/herb_keeper.png'); put('herb_keeper', 'r35/herb_keeper.png');
  put('苏持', 'r35/elder_su.png'); put('elder_su', 'r35/elder_su.png'); put('阿拾', 'r35/sweeper.png'); put('sweeper', 'r35/sweeper.png');
  put('石大壮', 'r35/smith.png'); put('smith', 'r35/smith.png'); put('洛清', 'r35/noble_lady.png'); put('noble_lady', 'r35/noble_lady.png');
  put('宋绫', 'r35/red_blade.png'); put('red_blade', 'r35/red_blade.png'); put('顾青', 'r35/painter.png'); put('painter', 'r35/painter.png');
  put('阿九', 'r35/night_walker.png'); put('night_walker', 'r35/night_walker.png');
  put('陈执事', 'elder_danfeng.png'); put('青梧', 'c_01.png'); put('白棠', 'c_03.png');
  put('赵阈', 'a_01.png'); put('小满', 'w_herb_girl.png');
  for (const [id, p] of Object.entries(PEOPLE || {})) {
    if (!p || !p.art) continue;
    put(id, p.art); put(p.name, p.art);
  }
  for (const n of NPC_POOL || []) {
    if (!n || !n.file) continue;
    put(n.id, n.file); put(n.pid, n.file); put(n.name, n.file);
  }
  return m;
})();
const LEGACY_PATH_RE = /^(w7|r34|r35)\/[A-Za-z0-9._-]+\.(png|webp|jpg)$/i;
const LEGACY_NPC_FILES = new Set([
  ...Object.values(LEGACY_WHO_ART).filter(Boolean),
  'sword_keeper.png', 'zongzhu.png', 'elder_danfeng.png', 'sword_girl.png',
  'dao_lv_elder_sister.png', 'dao_lv_mingyan.png', 'dao_lv_swordgirl.png', 'dao_lv_wenrou.png',
  'aheng.png', 'aheng-jing.png', 'aheng-xiao.png', 'aheng-shang.png', 'aheng-jue.png',
]);
function legacyPortraitFor(card) {
  if (card && card.id === 'wx_sword_3') return 'sword_keeper.png'; // 门在雾里：旧资料未记 who，沿用守剑人旧立绘
  const art = String(card && card.art || '').trim();
  if (art) {
    if (/^(\.\/|\/|https?:)/.test(art)) return art;
    if (LEGACY_NPC_FILES.has(art) || LEGACY_PATH_RE.test(art)) return art;
  }
  // R-34 X-04：周砚/沈三/守剑婢有旧 W7 独立立绘，优先于同脸旧 png。
  {
    const wk = `${(card && card.who) || ''} ${(card && card.pid) || ''}`;
    if (/周砚|zhouyan/.test(wk)) return 'w7/zhouyan.webp';
    if (/沈三|swordmaid|守剑婢|(^|\s)shen(\s|$)/.test(wk)) return /守剑婢|swordmaid/.test(wk) ? 'w7/swordmaid.webp' : 'w7/shen.webp';
    if (/姜蘅|阿蘅|jiangheng|herb_keeper/.test(wk)) return 'w7/aheng-jue.webp';
  }
  for (const raw of [card && card.pid, card && card.who]) {
    const key = String(raw || '').trim();
    if (!key) continue;
    if (key === 'me') return './assets/hero/hero_face.png';
    if (LEGACY_WHO_ART[key]) return LEGACY_WHO_ART[key];
    // 「守剑人 · 剑冢」/「陈执事、某人」这类复合 who：取能认出的第一段
    for (const part of key.split(/[\s·、,，/]+/).filter(Boolean)) {
      if (LEGACY_WHO_ART[part]) return LEGACY_WHO_ART[part];
    }
  }
  return '';
}
function vnBackdrop(card, cgName) {
  if (cgName) {
    const base = `./assets/cg/${cgName}`;
    return { scene: `${base}.webp`, fallback: `${base}.jpg`, name: card.title || '' };
  }
  let key = (card.scene && SCENES[card.scene] ? card.scene : '') ||
    (card.scenes || []).find((s) => s !== 'any' && SCENES[s]) || '';
  // R-32：data_way 路线卡没有 scene 字段，按路线落到对应场景，保证与丹房 VN 卡同款全屏场景底
  if (!key) {
    const k = `${card.kicker || ''} ${card.way || ''}`;
    if (/剑修|\bsword\b/.test(k)) key = 'sword';
    else if (/丹修|\bdan\b/.test(k)) key = 'alchemy';
    else if (/符修|\bfu\b/.test(k)) key = 'fu';
    else if (/体修|\bbody\b/.test(k)) key = 'plaza';
  }
  if (key) {
    const m = sceneArtMeta(SCENES[key]);
    return { scene: m.thumb, fallback: m.fallback || m.thumb, name: SCENES[key].name };
  }
  const m = sceneArtMeta(SCENES.gate);
  return { scene: m.thumb, fallback: m.fallback || m.thumb, name: '山门' };
}
function vnPortraitHtml(card) {
  const art = legacyPortraitFor(card);
  if (!art) return '';
  const hint = card.who || card.pid || card.id || '';
  const url = portraitUrl(art, 1024, hint);
  if (!url) return '';
  const initial = String(card.who || card.title || '？').trim().slice(0, 1);
  return `<div class="ev-vn-portrait" aria-hidden="true">
    <div class="ev-vn-ph">${initial}</div>
    <img src="${url}" alt="" loading="lazy" decoding="async" onload="this.style.opacity=1" onerror="this.style.display='none'">
    ${card.who ? `<span class="ev-vn-who">${card.who}</span>` : ''}
  </div>`;
}
function vnPages(bodyHtml) {
  const raw = String(bodyHtml || '');
  if (/<[a-z][\s\S]*>/i.test(raw)) return { html: `<p class="vn-page on">${raw}</p>`, pages: 1 };
  const chunks = [];
  let cur = '';
  for (const para of raw.split(/\n+/).map((x) => x.trim()).filter(Boolean)) {
    const sentences = para.match(/[^。！？；!?;]+[。！？；!?;]?/g) || [para];
    for (const sen of sentences) {
      const s = sen.trim();
      if (!s) continue;
      if (cur && (cur.length + s.length > 52)) { chunks.push(cur); cur = ''; }
      if (s.length > 52) {
        for (let i = 0; i < s.length; i += 52) {
          if (cur) { chunks.push(cur); cur = ''; }
          chunks.push(s.slice(i, i + 52));
        }
      } else cur += s;
    }
  }
  if (cur) chunks.push(cur);
  if (!chunks.length) chunks.push(raw || '……');
  return {
    html: chunks.map((c, i) => `<p class="vn-page${i === 0 ? ' on' : ''}" data-vn-page="${i}">${c}</p>`).join(''),
    pages: chunks.length,
  };
}
function vnShell(card, cgName, opts) {
  const bg = vnBackdrop(card, cgName);
  const portrait = vnPortraitHtml(card);
  return `<div class="ev-vn-bg" aria-hidden="true"><img src="${bg.scene}" alt="" decoding="async" onerror="var f=this.dataset.fb;if(f&&this.src.indexOf(f)<0){this.src=f}else{this.style.display='none'}" data-fb="${bg.fallback}"><span class="ev-vn-scene">${bg.name}</span></div>
    <div class="ev-vn-shade" aria-hidden="true"></div>
    ${portrait}
    <div class="ev-vn-dialog">
      ${opts.dialogTop || ''}
      ${opts.dialogBody || ''}
      ${opts.dialogFoot || ''}
    </div>
    <div class="ev-vn-opts">${opts.opts || ''}</div>`;
}
function bindVnPages(root) {
  const pages = [...root.querySelectorAll('.ev-body .vn-page')];
  if (pages.length <= 1) return;
  let i = 0;
  const btn = root.querySelector('[data-vn-next]');
  const cnt = root.querySelector('.vn-page-count');
  const show = (n) => {
    i = Math.max(0, Math.min(pages.length - 1, n));
    pages.forEach((p, k) => p.classList.toggle('on', k === i));
    if (cnt) cnt.textContent = `${i + 1}/${pages.length}`;
    if (btn) btn.textContent = i >= pages.length - 1 ? '已读到此' : '下一句 ›';
  };
  const next = (e) => {
    if (e && e.target && e.target.closest && e.target.closest('[data-ev],button,a,summary')) return;
    show(i + 1);
  };
  btn?.addEventListener('click', (e) => { e.stopPropagation(); show(i + 1); });
  root.querySelector('.ev-vn-dialog')?.addEventListener('click', next);
  // 空格 / 回车优先翻对话；当所有页读完后不拦截按钮键盘事件。
  root.addEventListener('keydown', (e) => { if (e.key === ' ' && i < pages.length - 1) { e.preventDefault(); show(i + 1); } });
}
function showEventCard(card, done, onCancel) {
  // R-29 V-01：主卡走完后给 17–22 岁补一张 H-01 副卡（不替换主卡、不推后骨架卡）。
  // R-30：16 岁首卡（o_pick）后紧接命格三选一，先让首次命格流程走完，副卡从 17 岁起接。
  const skipSideAfter = card.id === 'o_pick' || !!card._r29Side;
  const afterCardDone = typeof done === 'function' ? done : null;
  done = () => {
    if (!skipSideAfter && maybeShowH01Side(cur || 'map', afterCardDone)) return;
    if (afterCardDone) afterCardDone();
  };
  // R-21 H5 收敛：首局首卡出现时清掉遗留 toast，窄屏下不压住卡头标题。
  if (document.body.classList.contains('first-run')) {
    clearTimeout(toast._t);
    toastEl.classList.remove('show');
  }
  // 换卡先摘掉上一张卡的键盘监听，避免数字键选到已经不在屏幕上的选项。
  if (cardKeysOff) { cardKeysOff(); cardKeysOff = null; }
  // 路线分支：原卡的选项一个不动，只在后面接上「这条路上的人会怎么做」。
  // 表里每条都自带 cond（way === …），没选路 / 选了别的路就自然看不见。
  const flavor = WAY_FLAVOR[card.id] || [];
  const baseOpts = [...(card.opts || []), ...flavor].filter((o) => !o.cond || o.cond(state));
  // G-05 命格抉择：同一张卡在不同命格下多出不同的选项（无命格时完全不变）
  const fateOpt = card.debug ? null : life.fates.fateOptionFor(state, card);
  const opts = fateOpt ? [...baseOpts, fateOpt] : baseOpts;
  const fateDef = fateOpt ? life.fates.fateOf(fateOpt.fate) : null;
  // 兜底：所有选项都被条件滤掉时（寿元不够、身上没东西），别给一张没有按钮的卡。
  // 这一页还是要翻过去——不然玩家只能按 Esc，等于被一张卡锁在原地。
  if (!opts.length) opts.push({ t: '继续', res: '你站了一会儿，把这件事放下了。' });
  // 刷新续玩：这张卡还没结算，记下 id；重开页面按 id 找回同一张卡。
  if (card.id) writeSession({ scene: cur, card: card.id });
  const lNow = life.ensure(state);
  cardCancel = () => {
    if (card.id) writeSession({ card: '' });
    // 撤销"这一格已经走过了"的勾：主线节点与一次性事件都能再来
    if (card.act) {
      delete lNow.story.seen[card.id];
      lNow.evCount = Math.max(0, lNow.evCount - 1);
    } else {
      delete lNow.seen[card.id];
      if (lNow.seenCount && lNow.seenCount[card.id]) lNow.seenCount[card.id] -= 1;
    }
    // 换章卡被 Esc 关掉：把「这一章见过了」也撤回来，下一次转场还会遇见。
    // （chapterIntro 存的是 1 起的章号，introSeen 的键是 0 起的。）
    if (card.chapterIntro && lNow.chapter && lNow.chapter.introSeen) {
      delete lNow.chapter.introSeen[card.chapterIntro - 1];
    }
    save();
    syncHud();
    if (onCancel) onCancel();
  };
  const act = card.act ? life.ACTS[card.act - 1] : null;
  let kicker =
    card.card === 'path'
      ? card.path === 'shu'
        ? '路上 · 有人肯往下说'
        : '不是巧合 · 有人看见你了'
      : act
      ? `第${'一二三四'[card.act - 1]}幕 · ${act.name}`
      : card.kicker || '路上';
  // R-30 W-02 首卡：第 1 张 · 引子（入场轻微上浮 + 微倾，不抢流程）
  const isFirstCard = !card.debug && (card.id === 'o_pick' || (lNow.evCount === 0 && lNow.year === life.START_YEAR && !card.act && !card.sig));
  if (isFirstCard) kicker = '第 1 张 · 引子';
  // 同一张卡，不同年纪说不同的话：主线与机缘卡有自己的语气，不加尾巴
  const voice = card.debug || card.act || card.noVoice || card.card === 'path' ? null : life.voiceOf(state, card);
  // 岁数不是注脚，是这一局最重要的数字：它该出现在标题之前
  const leftNow = life.yearsLeft(state);
  const ageLine = card.debug ? '' : `<div class="ev-age">${life.numCn(lNow.year)}岁${
    leftNow <= 15 ? `<b>只剩 ${leftNow} 年</b>` : ''
  }</div>`;
  // 美术验收入的卡只看图：别弹新手提示，也别把「已提示」写进存档
  // R-31 A-12：删掉首卡「沙漏在底栏一格一年」提示，底栏自身已经够直白。
  const firstHint = false;
  // CG 横幅：主线十四幕按 id 自动派生文件名（s01_gate → assets/cg/s01_gate.webp），
  // 其余卡若写了 cg 或 img 字段（W7-E1/B2）也挂；缺图用统一墨迹纹样兜底。
  const cgName = card.cg || card.img || (card.id && /^s\d{2}_/.test(card.id) ? card.id : null);
  // 这张 CG 被看到了——记进图鉴，命簿里能回看（不剧透未经历的）
  if (cgName) (lNow.cgSeen || (lNow.cgSeen = {}))[cgName] = 1;
  // 图库里的立绘：卡上写了 art 才出人像，没写的还是纯文字。
  // 缺图不再整块删掉留一片白：先垫「立绘暂缺」的墨色占位，图到了再淡入。
  const shot = card.art
    ? (() => {
        const artHint = card.who || card.pid || card.id || '';
        preloadArt(card.art, artHint);
        const initial = String(card.who || card.title || '？').trim().slice(0, 1);
        const hasW7 = !!w7b3Key(card.art, artHint);
        const hasArt = !!portraitUrl(card.art, 256, artHint);
        return `<div style="float:right;width:128px;margin:2px 0 10px 14px;text-align:center">
        <div style="position:relative;width:128px;height:172px;border-radius:8px;overflow:hidden;background:linear-gradient(160deg,rgba(232,201,138,.16),rgba(8,12,20,.92));border:1px solid rgba(232,201,138,.24);box-shadow:0 6px 18px rgba(0,0,0,.5)">
          ${hasW7 ? '' : `<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;color:rgba(232,201,138,.55)">
            <b style="font-family:var(--serif);font-size:36px;font-weight:400;opacity:.8">${initial}</b>
            <em style="font-style:normal;font-size:10px;letter-spacing:.2em;opacity:.7">立绘暂缺</em>
          </div>`}
          ${hasArt ? `<img${portraitIsH04r(card.art, artHint) ? ' class="h04r"' : ''}${portraitAttrs(card.art, 'card', '128px', artHint)} alt="" onload="this.style.opacity=1" onerror="var f=this.dataset.fb;if(f&&this.getAttribute('src')!==f){this.removeAttribute('srcset');this.dataset.fb='';this.src=f;}else{this.remove();}" style="position:relative;width:100%;height:100%;object-fit:cover;object-position:center 12%;opacity:0;transition:opacity .18s">` : ''}
        </div>
        ${card.who ? `<div style="font-size:12px;opacity:.6;margin-top:6px;letter-spacing:.18em">${card.who}</div>` : ''}
      </div>`;
      })()
    : '';
  // 换章卡：章号写成一个字，压在章名左边。玩家先看见「第几章」，再看见章名。
  const chNum = card.chapterIntro
    ? (['壹', '贰', '叁', '肆', '伍'][card.chapterIntro - 1] || String(card.chapterIntro))
    : '';
  const evHead = card.chapterIntro
    ? `<div style="display:flex;align-items:flex-end;gap:14px;margin:2px 0 14px">
         <div class="ev-ch-num" style="font-family:var(--serif);font-size:46px;line-height:.86;color:rgba(242,223,178,.92)">${chNum}</div>
         <div style="padding-bottom:3px">
           <div class="ev-kicker lx-kicker" style="margin:0 0 5px">${kicker}</div>
           <div class="ev-title lx-card-title" style="margin:0;font-size:26px">${card.title}</div>
         </div>
       </div>`
    : `<div class="ev-kicker lx-kicker">${kicker}</div>${ageLine}<div class="ev-title lx-card-title">${card.title}</div>`;
  // 每个选项只预览一次：模板里会用到两回（判断有没有 / 拼出来）。
  // 美术验收入的 debug 卡不算账，也不该为此跑九次副本。
  const chips = card.debug ? opts.map(() => []) : opts.map((o) => {
    const list = optChips(o, state, card);
    if (o.duel) list.push('斗法');
    return list;
  });
  // 落章之后还要把这张卡的原文留在纸上；先把正文算好，别拿结算后的 state 再跑一遍
  const bodyHtml = typeof card.body === 'function' ? card.body(state) : (card.body || '');
  // R-31 A-08：出身卡改为「签筒/签纸 + 槽位（含锁定项）」，不再是 4 条等宽大按钮直选。
  let originPick = null;
  if (card.originPick) {
    let doneLives = 0;
    try { const rl = JSON.parse(localStorage.getItem('lingxu.relic.v1') || '{}'); doneLives = Number(rl.livesPlayed || rl.lives || rl.completedLives || 0) || 0; } catch {}
    const locks = { scholar: '第二世解锁', orphan: '完成第一世任一大限解锁' };
    const slots = opts.map((o, i) => {
      const key = ['mountain', 'market', 'scholar', 'orphan'][i] || String(i);
      const locked = locks[key] && doneLives < 1;
      return `<div class="op-slot${locked ? ' locked' : ''}" data-op-slot="${key}"><b>${locked ? '？？？' : String(o.t || '').split('·')[0].trim()}</b><span>${locked ? locks[key] : '可摇 · 可自选'}</span></div>`;
    }).join('') + `<div class="op-slot locked"><b>剑冢守墓人</b><span>第二世解锁</span></div><div class="op-slot locked"><b>云游散修</b><span>完成第一世任一大限解锁</span></div>`;
    const chips = opts.map((o, i) => {
      const key = ['mountain', 'market', 'scholar', 'orphan'][i] || String(i);
      const locked = locks[key] && doneLives < 1;
      return `<button type="button" class="op-chip" data-op-self="${i}" ${locked ? 'disabled' : ''}>${locked ? '未解锁' : String(o.t || '').split('·')[0].trim()}</button>`;
    }).join('');
    const real = opts.map((o, i) => {
      const key = ['mountain', 'market', 'scholar', 'orphan'][i] || String(i);
      const locked = locks[key] && doneLives < 1;
      return `<button class="btn ${i === 0 ? 'gold' : 'ghost'} lx-opt" data-ev="${i}" ${locked ? 'disabled' : ''}><span class="lx-opt-t">${o.t || '继续'}</span></button>`;
    }).join('');
    originPick = { html: `<div class="ev-vn-optlist op-wrap" data-origin-pick>
      <div class="op-slots">${slots}</div>
      <div class="op-stage">
        <div class="op-tube" aria-hidden="true"><i></i><i></i><i></i><span>命</span></div>
        <button class="btn gold" type="button" data-op-shake>摇一签</button>
        <p class="op-tip">从已解锁的出身里抽一支，最多再摇一次；也可以自己点选。</p>
        <div class="op-self-row">${chips}</div>
        <div class="op-drawn" hidden></div>
      </div>
      <div class="op-pool" hidden>${real}</div>
    </div>`, bind: null };
  }
  const evOptsHtml = originPick ? originPick.html : `<div class="ev-vn-optlist">${opts
      .map((o, i) => `<button class="btn ${o.fate ? 'gold' : i === 0 ? 'gold' : 'ghost'} lx-opt${card.ledger ? ' ledger-opt' : ''}${o.fate ? ' fate-opt' : ''}" data-ev="${i}" aria-keyshortcuts="${i + 1}">${
        opts.length > 1 ? `<i class="ev-num lx-k" aria-hidden="true">${i + 1}</i>` : ''
      }<span class="lx-opt-t">${o.t || '继续'}</span>${
        chips[i].length ? `<i class="ev-chip">${chips[i].map(chipHtml).join(' · ')}</i>` : ''
      }</button>`)
      .join('')}${
      opts.length > 1
        ? `<div class="ev-keyhint">数字键 1–${opts.length} 直接选 · ↑↓ 移动 · Enter 确认 · Esc 离开</div>`
        : ''
    }</div>`;
  const vnBody = vnPages(bodyHtml);
  const isWayCard = !!(card.way || card.wayPick || /修行路线/.test(String(card.kicker || '')));
  const cardCls = `panel ev-panel ev-enter lx-card r30-card ev-vn${isWayCard ? ' way-vn' : ''}${isFirstCard ? ' first-card' : ''}${card.sig ? ' sig' : ''}${card.chapterIntro ? ' chapter' : ''}${card.ledger ? ' ledger' : ''}${card.originPick ? ' ev-vn-origin' : ''}`;
  const ledgerMark = card.ledger ? `<div class="ledger-mark">
      <span class="lm-kicker">债 找 上 门 · ${card.ledgerKindName || '账'}</span>
      <div class="lm-row"><b>谁来了</b><span>${card.ledgerWho || '那个人'}</span></div>
      <div class="lm-row"><b>欠的是哪一笔</b><span>${card.ledgerNote || card.title}</span></div>
      <i class="lm-thread" aria-hidden="true"></i>
    </div>` : '';
  const legacyNote = card.card === 'path' && card.path !== 'shu'
      ? `<div class="ev-legacy-note">旧法师承：学会后新法成算仍 +${card.path === 'zhen' ? '0%（阵法仍走此门）' : '4%'}，旧方保留可开；新法入口在炼丹房。</div>`
      : '';
  const fateNote = fateOpt ? `<div class="ev-fate-note">命格 · ${fateDef ? fateDef.name : ''}：这一页多出一条只有你走得通的抉择。</div>` : '';
  const ledgerTail = card.ledger ? '<div class="ev-tail ledger-tail">这一选会写回命簿。红线牵到你面前，躲得过今年，躲不过它的日子。</div>' : '';
  const hintTail = firstHint ? '<div class="ev-tail" style="color:#c9a86a">沙漏在底栏一格一年：读卡时它停着，选完才走。</div>' : '';
  const voiceTail = voice ? `<div class="ev-tail">${voice.line}</div>` : '';
  panelRoot.innerHTML = `<div class="${cardCls}">
    ${vnShell(card, cgName, {
      dialogTop: `${evHead}${card.chapterIntro ? ageLine : ''}${ledgerMark}`,
      dialogBody: `<div class="ev-body lx-card-body"><div class="vn-body-text">${vnBody.html}</div></div>${vnBody.pages > 1 ? `<div class="vn-pager"><span class="vn-page-count">1/${vnBody.pages}</span><button type="button" data-vn-next>下一句 ›</button></div>` : ''}`,
      dialogFoot: `${endingCardNote(card, lNow)}${legacyNote}${fateNote}${ledgerTail}${hintTail}${voiceTail}`,
      opts: evOptsHtml,
    })}
  </div>`;
  bindVnPages(panelRoot);
  if (originPick) {
    (() => {
      const wrap = panelRoot.querySelector('[data-origin-pick]');
      if (!wrap) return;
      const unlocked = [...wrap.querySelectorAll('.op-chip')].map((b) => Number(b.dataset.opSelf)).filter((i) => !wrap.querySelector(`.op-chip[data-op-self="${i}"]`)?.disabled);
      const drawnBox = wrap.querySelector('.op-drawn');
      const shakeBtn = wrap.querySelector('[data-op-shake]');
      let drawn = -1; let shakes = 0;
      const showDrawn = () => {
        const o = opts[drawn];
        drawnBox.hidden = false;
        drawnBox.innerHTML = `<div class="op-slip"><b>${String(o.t || '').split('·')[0].trim()}</b><p>${o.res ? String(o.res).split('\n')[0] : ''}</p></div>
          <div class="op-drawn-acts"><button class="btn gold" type="button" data-op-go>就以此身入宗</button>${shakes < 2 ? '<button class="btn ghost" type="button" data-op-reroll>再摇一次</button>' : ''}</div>`;
        drawnBox.querySelector('[data-op-go]')?.addEventListener('click', () => panelRoot.querySelector(`.op-pool [data-ev="${drawn}"]`)?.click());
        drawnBox.querySelector('[data-op-reroll]')?.addEventListener('click', () => { if (shakes >= 2) return; const rest = unlocked.filter((i) => i !== drawn); drawn = rest[Math.floor(Math.random() * rest.length)] ?? drawn; shakes += 1; sfx('page'); showDrawn(); });
      };
      const shake = () => {
        if (shakes >= 1) return;
        drawn = unlocked[Math.floor(Math.random() * unlocked.length)];
        shakes += 1; sfx('card_in'); showDrawn();
      };
      shakeBtn?.addEventListener('click', shake);
      wrap.querySelectorAll('.op-chip').forEach((b) => b.addEventListener('click', () => {
        if (b.disabled) return;
        panelRoot.querySelector(`.op-pool [data-ev="${b.dataset.opSelf}"]`)?.click();
      }));
    })();
  }
  panelRoot.classList.add('open');
  syncHourGuide();
  markScrollable(panelRoot.querySelector('.ev-body'));
  // 普通奇遇翻一页纸；回响卡用远钟；换章 / 必见的大卡先落一枚印。两种分量，两种动静。
  sfx(card.echoYear ? 'echo' : card.ledger ? 'thread' : card.sig || card.chapterIntro ? 'seal' : 'card_in');
  // R-31 A-03：事件卡出现不再闪黑屏字卡（「事至/落账/命数」整组停用）。
  panelRoot.querySelectorAll('[data-ev]').forEach((b) => {
    b.addEventListener('click', async () => {
      if (cardKeysOff) { cardKeysOff(); cardKeysOff = null; }
      cardCancel = null;
      if (card.id) writeSession({ card: '' });
      const mark = outcomeMark();
      const pickIdx = Number(b.dataset.ev);
      const o = opts[pickIdx];
      let res = null;
      let chk = null;
      life.clearLastCheck();
      if (o.duel) {
        // 要动手的选项：先打开卡牌斗法，打赢打输再回来说话。
        panelRoot.classList.remove('open');
        const foe = o.duel.foe || {};
        const dr = await openCardDuel({
          key: 'legacy',
          legacyFoe: foe,
          trigger: 'event',
          title: card.title,
          text: foe.sub || card.title,
          meta: { embedded: true, trigger: 'event', silent: true },
        });
        const outcome = (dr && dr.outcome) || 'flee';
        const branch = o.duel[outcome] || o.duel.flee || {};
        if (branch.fx) branch.fx(state);
        res = branch.res || '这一场打完了。';
        save();
        syncHud();
        panelRoot.classList.add('open');
      } else {
        res = life.applyOption(state, o, card);
        if (o.fate) {
          const lF = life.ensure(state);
          lF.fateOptLast = Number(lF.year) || lF.fateOptLast;
          lF.fateOptCardId = '';
        }
        chk = life.lastCheckResult();
        save();
        syncHud();
      }
      outcomeSfx(mark);
      // 结果是这一整套事件里唯一的"回报"。1.5 秒读不完 60 个字，这是白写。
      const bits = outcomeDiff(mark);
      const toneColor = { g: '#9fc3a8', r: '#d98d8d', y: '#c9a86a', n: 'rgba(226,217,200,.66)' };
      // 一条一条浮上来；动得大的（两位数）再重一点。别让 +16 和 +1 长得一样。
      const diffLine = bits.length
        ? `<div class="ev-diff rv-chips lx-chips">${bits
            .map((b, i) => {
              const n = Number((String(b.t).match(/[+−-]\s*(\d+)/) || [])[1] || 0);
              const cls = `ev-diff-i lx-chip${['g', 'r', 'y'].includes(b.tone) ? ` ${b.tone}` : ''}${n >= 10 ? ' big' : ''}`;
              return `<span class="${cls}" data-r30-num="${String(b.t).replace(/"/g, '&quot;')}" style="color:${toneColor[b.tone] || toneColor.n};--i:${i};--d:${(i * 0.09).toFixed(2)}s">${String(b.t).startsWith('剑意') ? iconHtml('sword', 14) : ''}${b.t}</span>`;
            })
            .join('')}</div>`
        : '';
      // 落章：同一张纸不换版，只盖印、留青玉结果条。玩家看得见自己刚选的那一条。
      const resCls = `panel ev-panel lx-card lx-card-done r30-result ev-vn ev-vn-result${card.ledger ? ' ledger-done' : ''}`;
      panelRoot.innerHTML = `<div class="${resCls}">
        ${vnShell(card, cgName, {
          dialogTop: `<div class="lx-stamp rv-stamp">已录</div>
            <div class="ev-kicker lx-kicker rv-kicker">${kicker}</div>
            <div class="ev-title rv-title">${card.title}</div>`,
          dialogBody: `<div class="ev-body lx-card-body rv-body">${shot}${bodyHtml}</div>`,
          dialogFoot: `<div class="lx-opts rv-choice"><div class="lx-opt on${o.fate ? ' fate-opt' : ''}">
              ${opts.length > 1 ? `<i class="ev-num lx-k">${pickIdx + 1}</i>` : ''}
              <span class="lx-opt-t">${o.t || '继续'}</span>
              ${chips[pickIdx] && chips[pickIdx].length ? `<i class="ev-chip">${chips[pickIdx].map(chipHtml).join(' · ')}</i>` : ''}
            </div></div>
            <div class="rv-checks">${checkCardHtml(chk)}</div>
            <div class="lx-result rv-result"><b>已录 · ${life.numCn(lNow.year)}岁</b>　${res}</div>
            ${card.ledger ? '<div class="ledger-close rv-result">红线在这里打了一个结。这一笔，从此写回命簿。</div>' : ''}
            ${diffLine}
            <button class="btn gold lx-next rv-next" id="ev-next">继续</button>
            <div class="ev-years ev-keyhint rv-next" style="opacity:.35">按 回车 / 空格 也行</div>`,
          opts: '',
        })}
      </div>`;
      animateResultNums(panelRoot);
      markScrollable(panelRoot.querySelector('.ev-body'));
      let moved = false;
      let onKey = null;
      const go = () => {
        if (moved) return;
        moved = true;
        if (onKey) document.removeEventListener('keydown', onKey);
        const cardEl = panelRoot.querySelector('.lx-card');
        const finish = () => {
          // 淡出这半秒里如果已经按 Esc 把面板收了，就不要再把下一张卡推出来
          if (!panelRoot.classList.contains('open')) return;
          // 长行动的中途插曲：同样一张纸不换版，先补一句回山，再走下一张卡
          const interlude = life.consumeInterlude(state);
          if (interlude && !life.isDead(state)) {
            showEventCard(interlude, () => {
              closePanel();
              if (life.isDead(state)) return showDeath();
              done && done();
              scheduleWayDue();
            });
            return;
          }
          closePanel();
          if (life.isDead(state)) return showDeath();
          done && done();
          // 选项里折了年（spend）也走同一道择路兜底：卡收完、当前流程走完再补，不打断正在读的卡。
          scheduleWayDue();
        };
        if (cardEl) {
          cardEl.classList.add('lx-card-out');
          setTimeout(finish, 470);
        } else finish();
      };
      document.getElementById('ev-next').addEventListener('click', go);
      onKey = (e) => {
        const act = keyActionOf(e);
        if (act === 'confirm' || act === 'interact' || act === 'cancel') {
          e.preventDefault();
          document.removeEventListener('keydown', onKey);
          go();
        }
      };
      document.addEventListener('keydown', onKey);
    });
  });
  // 不用鼠标也能选：数字键直选，↑↓ 在选项间移动，Enter 交给按钮自己触发。
  // Esc 等同于点外面：把这张卡撤销，下一次还会遇见。
  // 只挂一张卡的寿命——选完 / 换卡 / 关面板都会把监听摘掉。
  {
    const btns = [...panelRoot.querySelectorAll('[data-ev]')];
    const onPickKey = (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const tag = (e.target && e.target.tagName) || '';
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag)) return;
      const act = keyActionOf(e);
      if (act === 'cancel') {
        e.preventDefault();
        closePanel();
        return;
      }
      if (act === 'confirm' || act === 'interact') {
        e.preventDefault();
        const focused = document.activeElement && document.activeElement.closest
          ? document.activeElement.closest('[data-ev]')
          : null;
        (focused || btns[0]).click();
        return;
      }
      if (opts.length < 2) return;
      // K-28：数字选卡可重绑；默认同时认主键盘 1–9 与小键盘 1–9
      const n = digitIndexOf(e);
      if (n >= 0 && n < btns.length) {
        e.preventDefault();
        btns[n].classList.add('key-pick');
        setTimeout(() => { if (btns[n].isConnected) btns[n].click(); }, 110);
        return;
      }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const i = btns.indexOf(document.activeElement);
        const next =
          e.key === 'ArrowDown'
            ? (i < 0 ? 0 : (i + 1) % btns.length)
            : (i <= 0 ? btns.length - 1 : i - 1);
        btns[next].focus();
      }
    };
    cardKeysOff = () => document.removeEventListener('keydown', onPickKey);
    document.addEventListener('keydown', onPickKey);
  }
}

/* ------------------------------- 三途 · 开炉 ------------------------------- */
/* 学会之后，这三个字才有意义：丹、符、阵。没学会，面板只告诉你"还没人教过你"。 */
function panelCraft(path) {
  const p = craft.PATH_KEYS.indexOf(path) >= 0 ? path : 'dan';
  const nm = craft.PATH_NAMES[p] || { name: p };
  const learned = craft.hasPath(state, p);
  const teacher = craft.teacherOf(state, p);
  const prog = craft.pathProgress(state, p);
  const isLegacy = p === 'dan' || p === 'fu';
  const legacyNote = isLegacy
    ? `<div class="g12-legacy-banner">
         <div><b>旧法 · 师承炉（保留）</b><span>旧方仍可在这里开炉，进度与材料不动；新法在炼丹房（${p === 'dan' ? '丹道 · 炼丹' : '制符 · 画符'}），你的师承在新法成算里仍 +4%。</span></div>
         <button class="btn gold" data-g12-to-new="${p}">去${p === 'dan' ? '炼丹房' : '制符台'}</button>
       </div>`
    : `<div class="g12-legacy-banner old">
         <div><b>阵法 · 师承旧法</b><span>新法暂未覆盖阵法，这里仍是阵法正门；阵眼也可直接落阵。</span></div>
       </div>`;
  const head = `<div class="panel-title">${isLegacy ? '旧法 · ' : ''}${nm.name}${learned ? ` · ${craft.TIER_NAME[prog.tier]}` : ''}</div>`;
  if (!learned) {
    const t = craft.TEACHERS[p] || {};
    return `${head}
      ${legacyNote}
      <div class="panel-text">你还没入这一门。山上有的是肯教的人，只是他们得先看见你。</div>
      <div class="panel-text" style="opacity:.62">${t.text || ''}${t.line ? `<br>他说：「${t.line}」` : ''}</div>
      <div class="panel-text" style="opacity:.45">${nm.how || '等你哪天被看见。'}</div>
      <div class="panel-text" style="opacity:.5">${
        sect.canTravel(state).ok
          ? '手上的事都了了，你也可以出门走一趟。老师教的是手上的，路上教的是眼睛的。'
          : '想出门，先把手上的事放下。'
      }</div>
      <button class="btn ghost" data-close>收起（Esc）</button>`;
  }
  const mats = craft.matsOwned(state);
  const recipes = craft.allRecipesFor(state, p);
  const cg = craft.ensureCraft(state).gift;
  const giftPreview = craft.masteryGiftPreview(state, p);
  const gift = cg && cg.name
    ? `<div class="panel-text" style="opacity:.75;color:#d9b478">拜师那天，师父先传了你《${cg.name}》。</div>`
    : '';
  const rows = recipes.length
    ? recipes
        .map((r) => {
          const known = craft.recipeKnown(state, r);
          const need = craft.needDetail(state, r);
          const ok = craft.canCraft(state, r.id);
          const fail = Math.round(craft.failRate(state, r) * 100);
          const tierCn = ['', '一', '二', '三'][r.tier] || r.tier;
          const lrn = craft.canLearnRecipe(state, r);
          if (!known) {
            return `<div class="craft-row${r.cost ? ' dark' : ''}" style="opacity:.62">
        <div><b>${r.name}</b><em>${tierCn}阶 · 未学 · 抄 ${craft.RECIPE_YEARS[r.tier || 1]} 年、耗 1 悟</em>
          <span style="opacity:.45">${lrn.ok ? (r.text || '') : lrn.why}</span></div>
        <button class="btn ${lrn.ok ? '' : 'ghost'}" data-learn="${r.id}" ${lrn.ok ? '' : 'disabled'}>${lrn.ok ? `学（${lrn.years} 年）` : '学不了'}</button>
      </div>`;
          }
          return `<div class="craft-row${r.cost ? ' dark' : ''}">
        <div><b>${r.name}</b><em>${tierCn}阶 · ${r.years || 1} 年 · 成 ${100 - fail}% · 坏 ${fail}%${r.cost && r.cost.karma ? ` · 业 +${r.cost.karma}` : ''}${r.cost && r.cost.span ? ` · 折寿 ${r.cost.span} 年` : ''}</em>
          <span>${need.map((x) => `<i class="${x.ok ? 'ok' : 'lack'}">${x.name} ${x.have}/${x.need}</i>`).join('、')}</span>
          ${!ok.ok && ok.why ? `<span style="opacity:.45">${ok.why}</span>` : ''}
          <span style="opacity:.5">${r.text || ''}</span></div>
        <button class="btn ${ok.ok ? 'gold' : 'ghost'}" data-recipe="${r.id}" ${ok.ok ? '' : 'disabled'}>${ok.ok ? '炼' : '缺料'}</button>
      </div>`;
        })
        .join('')
    : '<div class="chron-row" style="opacity:.4"><span class="ct">你还没有一张方子。去藏经阁抄经，或者等一个人开口。</span></div>';
  const matHtml = mats.length
    ? mats.map((m) => `<span class="mat"><b>${m.name}</b><em>×${m.n}</em></span>`).join('')
    : '<span style="opacity:.4">袋子是空的。缺的东西，下边写着去哪儿拿。</span>';
  // 「缺的东西去哪儿拿」：只列当前会的方子里真缺的那几味，按地点归拢。
  // 以前面板只说缺几味、不说去哪采，玩家拿着方子干瞪眼——这一块就是那张地图。
  const lackIds = new Set();
  for (const r of recipes) {
    if (!craft.recipeKnown(state, r)) continue;
    for (const x of craft.needDetail(state, r)) if (!x.ok) lackIds.add(x.id);
  }
  const spots = craft
    .gatherSpots()
    .map((s) => ({ id: s.id, name: s.name, mats: s.mats.filter((m) => lackIds.has(m.id)) }))
    .filter((s) => s.mats.length);
  const whereHtml = lackIds.size
    ? spots.length
      ? `<div class="bio-sec">缺的东西去哪儿拿</div>${spots
          .map(
            (s) =>
              `<div class="chron-row" style="opacity:.75">
                <span class="ct"><b style="color:#d9b478">${s.name}</b> · ${s.mats.map((m) => m.name).join('、')}</span>
                <button class="btn ghost" data-gather="${s.id}">采一年</button>
              </div>`
          )
          .join('')}`
      : `<div class="bio-sec">缺的东西去哪儿拿</div><div class="panel-text" style="opacity:.4">这几味眼下没有能采的地方。别的门路——宗门、妖兽、天时——也许会碰上。</div>`
    : '';
  return `${head}
    ${legacyNote}
    ${gift}
    <div class="panel-text" style="opacity:.55">${nm.line || ''}${teacher ? ` · 你师从${teacher.name}` : ''}</div>
    ${
      craft.trackOf(state, p) === 'dark'
        ? '<div class="panel-text dark-line">你这一门，学的是山门外那位的法子。成得快，账也记得快。</div>'
        : ''
    }
    <div class="panel-text" style="opacity:.45">动过 ${prog.tries} 次手 · 成 ${prog.made} 件${prog.failed ? ` · 坏 ${prog.failed} 次` : ''}${
      prog.next ? ` · 再做 ${prog.next} 次，就算熟了` : ' · 这一门你已经算熟了'
    }</div>
    ${
      giftPreview
        ? `<div class="panel-text" style="color:#d9b478">这一门你算是做到了头。再成一件，师父会把《${giftPreview.name}》按在你手边。</div>`
        : ''
    }
    <div class="bio-sec">手上的材料</div>
    <div class="mats">${matHtml}</div>
    ${whereHtml}
    <div class="bio-sec">方子</div>
    <div class="craft">${rows}</div>
    <button class="btn ghost" data-close>收起（Esc）</button>`;
}
function bindCraft(path) {
  const p = craft.PATH_KEYS.indexOf(path) >= 0 ? path : 'dan';

  panelRoot.querySelectorAll('[data-g12-to-new]').forEach((b) => {
    b.addEventListener('click', () => openPanel('alchemy', b.dataset.g12ToNew === 'fu' ? 'fu' : 'dan'));
  });

  // 缺的东西就地采：花一年，让「方子→料→炼」在一屏里闭环
  panelRoot.querySelectorAll('[data-gather]').forEach((b) => {
    b.addEventListener('click', () => {
      const r = craft.gather(state, b.dataset.gather);
      save();
      syncHud();
      if (life.isDead(state)) return showDeath();
      toast(r.ok ? `取到 ${r.names}。` : r.why || '什么也没有。');
      openPanel('craft', p);
    });
  });

  // 学一张方子：折年数、耗 1 点悟
  panelRoot.querySelectorAll('[data-learn]').forEach((b) => {
    b.addEventListener('click', () => {
      const r = craft.REC[b.dataset.learn];
      const res = craft.learnRecipe(state, r);
      if (!res.ok) return toast(res.why || '还学不了。');
      save();
      syncHud();
      toast(`抄了 ${res.years} 年，《${r.name}》抄进心里了。`);
      openPanel('craft', p);
    });
  });

  panelRoot.querySelectorAll('[data-recipe]').forEach((b) => {
    b.addEventListener('click', () => {
      const r = craft.REC[b.dataset.recipe];
      const res = craft.craft(state, b.dataset.recipe);
      // 按方子成炉也是丹房的一炉：功德与"这处走通了"不能只认老火候
      if (res.ok && !res.bad && r.path === 'dan') gain('alchemy', 22);
      save();
      syncHud();
      if (life.isDead(state)) return showDeath();
      panelRoot.innerHTML = `<div class="panel${res.gift || (res.ok && r.tier >= 3) ? ' craft-high' : ''}">
        <div class="panel-title">${r.name}</div>
        <div class="panel-text" style="color:${res.bad ? '#c98b6a' : '#f2dfb2'}">${res.msg}</div>
        <div class="panel-text" style="opacity:.55">${
          res.bad
            ? `你这一门已经坏了 ${craft.ensureCraft(state).failed[p] || 0} 次。`
            : `你手上多了一件东西${res.quality ? `（${res.quality}）` : ''}。`
        }</div>
        ${
          res.gift
            ? `<div class="panel-text" style="color:#d9b478;margin-top:10px">这一门做到头了。有人把《${res.gift.name}》按在你手边：「这张，我当年是抄了十年。」</div>`
            : ''
        }
        <button class="btn gold" id="craft-again">再来一次</button>
        <button class="btn ghost" data-close>收起（Esc）</button>
      </div>`;
      panelRoot.querySelectorAll('[data-close]').forEach((x) => x.addEventListener('click', closePanel));
      const again = document.getElementById('craft-again');
      if (again) again.addEventListener('click', () => openPanel('craft', p));
      if (res.gift) playCraftMasteryReveal(res.gift);
    });
  });
}

/* 死了以后：山上还剩谁，谁早就走了。这句话比任何数值都重。 */
function deathWords(st, l) {
  const allies = life.alliesOf(st);
  const gone = Object.keys(life.NPCS)
    .filter((id) => l.met[id] && life.npcState(st, id) !== '在山里')
    .map((id) => (life.npcState(st, id) === '死了' ? `${life.NPCS[id].name}死了` : `${life.NPCS[id].name}早走了`));
  const parts = [];
  // 道侣：这一世最长的那条线，得在大限这一页上有一句
  const gap = life.lifespanGap(st);
  if (gap) {
    const who = gap.name;
    if (gap.state === '在山里') {
      parts.push(l.daoLv
        ? `你和${who}结过契。你走的时候，${gap.pronoun}还剩 ${gap.other} 年`
        : `你和${who}差一点就结契了`);
    } else {
      parts.push(`${who}先你一步走了`);
    }
  }
  if (allies.length) parts.push(`${allies.join('、')}还在山下等你，等不到人会散的`);
  if (gone.length) parts.push(gone.join('，'));
  // 周砚：和你同年进山的那个人，也该在大限这一页上有一句。
  if (l.rival && l.rival.met) {
    parts.push(l.rival.dead
      ? '周砚没能走到最后，剑还插在剑冢'
      : '周砚还在山上练剑，和你同年进来的那个人');
  }
  return parts.length ? `<div class="panel-text" style="opacity:.62">${parts.join('。')}。</div>` : '';
}

/* 大限 / 结局页的岔口回放：STORY 的选择不该只停在当时的结算里 */
function storyChoiceBlock(st) {
  const lines = life.storyChoices(st);
  if (!lines.length) return '';
  const shown = lines.slice(0, 6);
  return `<div class="panel-text" style="margin-top:12px;opacity:.55">这一世走过的岔口</div>
    <div class="panel-text" style="opacity:.72;line-height:1.75">${shown.map((x) => `· ${x}`).join('<br>')}${
      lines.length > shown.length ? `<br>· 还有 ${lines.length - shown.length} 处，记在账上了` : ''
    }</div>`;
}

/* 这一世路上的小选择：主线岔口由 storyChoiceBlock 管，这里只补随机事件。
 * 不为记账，只为让「不换」「不借」「绕过去」这些沉默也有人记得。 */
function choiceTrailBlock(st, n = 6) {
  const all = life.choiceTrail(st, 80, false);
  const list = all.filter((x) => !x.key).slice(-n);
  if (!list.length) return '';
  return `<div class="panel-text" style="margin-top:12px;opacity:.55">这一世路上的几个选择</div>
    <div class="panel-text" style="opacity:.7;line-height:1.8">${list
      .map((x) => `<span style="opacity:.45">${x.y} 岁</span>　${x.title ? `《${x.title}》` : ''}你选了「${x.t}」`)
      .join('<br>')}</div>`;
}

/* 大限页的收束：碑上三行做成的，一行没做完的。 */
function lifeRecapBlock(st) {
  const r = life.lifeRecap(st);
  if (!r.did.length && !r.left) return '';
  const marks = ['一', '二', '三'];
  // 四章只给一行：做成、错过、没走到。章节是骨架，收束时得看见它。
  const chWords = { done: '做成', missed: '错过', now: '未完', went: '过了', ahead: '未到' };
  const chTone = { done: '#c9a86a', missed: '#b98a7a', now: 'rgba(226,217,200,.6)', went: 'rgba(226,217,200,.42)', ahead: 'rgba(226,217,200,.26)' };
  const chapterLine = (r.chapters || []).length
    ? `<div class="panel-text" style="margin-top:14px;opacity:.52">四章</div>
       <div class="panel-text" style="line-height:1.95;letter-spacing:.04em">${r.chapters
         .map((c) => `<span style="color:${chTone[c.state] || chTone.went}">${c.name} · ${chWords[c.state] || '过了'}</span>`)
         .join('<span style="opacity:.26"> ／ </span>')}</div>`
    : '';
  return `${chapterLine}${r.did.length
    ? `<div class="panel-text" style="margin-top:14px;opacity:.52">这一世做成的</div>
       <div class="panel-text" style="opacity:.76;line-height:1.85">${r.did
         .map((t, i) => `${marks[i] || '·'}、${t}`)
         .join('<br>')}</div>`
    : ''}
    ${r.left
      ? `<div class="panel-text" style="margin-top:12px;opacity:.52">没做完的</div>
         <div class="panel-text" style="opacity:.64;line-height:1.85">${r.left}</div>`
      : ''}`;
}

/* 没走的那条路：不是遗憾清单，是把另一个人生并排放在这一世旁边。
 * 只写已经选过的地方——没选过的人，不该被替他想出一条路。 */
function roadNotTakenBlock(st) {
  const lines = life.roadLines(st);
  if (!lines.length) return '';
  return `<div class="panel-text" style="margin-top:14px;opacity:.52">没走的那条路</div>
    <div class="panel-text" style="opacity:.66;line-height:1.9">${lines
      .slice(0, 3)
      .map((x) => x.text)
      .join('<br>')}</div>`;
}

/* G-10：一世结算时的「新收录」与百册进度（旧册 244/去重190 + 新玩法单列） */
function codexLifeBlock(st, delay = '.74s') {
  codex.observe(st);
  const newly = codex.newThisLife(st);
  const ct = codex.totals();
  const uniqNames = [...new Set(newly.map((x) => x.name))];
  const names = uniqNames.slice(0, 8);
  return `<div class="end-sec" style="--d:${delay}">
    <div class="panel-text" style="margin-top:14px;color:#f2dfb2">这一世新收录 · ${newly.length} 项</div>
    <div class="panel-text" style="opacity:.7;line-height:1.85">${newly.length
      ? `${names.join('、')}${uniqNames.length > names.length || newly.length > uniqNames.length ? ` 等 ${newly.length} 项` : ''}`
      : '这一世没有新收录。翻翻百册，下一世换条路走。'}</div>
    <div class="panel-text" style="opacity:.46">百册：旧册 ${ct.baseGot} / ${ct.baseAll}（去重 ${ct.baseDedupGot} / ${ct.baseDedupAll}）· 新玩法 ${ct.playGot} / ${ct.playAll}</div>
    <button class="btn ghost" id="open-codex-end" style="margin-top:8px">翻百册 · 看还差什么</button>
  </div>`;
}

/* 山门：你走的时候，这座山是什么样。不是你的功过，是它自己的一世。 */
function mountainBlock(st) {
  const lines = life.mountainLines(st);
  if (!lines.length) return '';
  return `<div class="panel-text" style="margin-top:14px;opacity:.52">山门年景</div>
    <div class="panel-text" style="opacity:.72;line-height:1.9">${lines
      .map((x) => x)
      .join('<br>')}</div>`;
}

/* 大限 / 离山登场：这一世遇见过、且有 H-04C 头像的固定人物按亲疏排三张。
   没遇过就不出现；图缺了走旧立绘，再失败落首字占位（__lxPortraitFail）。 */
function endingCastBlock(st) {
  let cast = [];
  try {
    cast = life.personList(st)
      .filter((p) => p && p.seen && p.art && portraitIsH04r(p.art, p.id))
      .sort((a, b) => (b.favor || 0) - (a.favor || 0))
      .slice(0, 3);
  } catch { cast = []; }
  if (!cast.length) return '';
  return `<div class="end-cast">
    <div class="end-cast-label">见过的人</div>
    <div class="end-cast-row">${cast
      .map((p) => `<figure class="end-cast-item"><img class="h04r"${portraitAttrs(p.art, 'list', '72px', p.id)} alt="${attrEsc(p.name)}" data-name="${attrEsc(p.name)}" onerror="__lxPortraitFail(this)"><figcaption>${attrEsc(p.name)}</figcaption></figure>`)
      .join('')}</div>
  </div>`;
}

/* 门后·出：不是死，是走了——跨世总结算，这游戏的通关画面 */
function showDeparture() {
  const l = life.ensure(state);
  const e = life.endingOf(state, true);
  const t = codex.totals();
  const sum = codex.lifeSum(state);
  const ratio = Math.round((t.got / Math.max(1, t.all)) * 10);
  panelRoot.innerHTML = `<div class="panel ev-panel lx-sheet lx-final">
    ${endingBanner('ascend')}
    <div class="lx-sheet-head">
      <div>
        <h2 class="lx-sheet-title">一世终</h2>
        <span class="lx-sheet-sub">第 ${sum.lives} 世 · 合计 ${sum.totalYears} 年 · 这一世 ${l.year} 岁</span>
      </div>
      <div class="lx-seal">出</div>
    </div>
    <div class="end-sec" style="--d:0s">
    <div class="ev-body lx-card-body">${e.lines[0]}</div>
    ${e.lines.slice(1).map((x) => `<div class="panel-text" style="opacity:.72;margin-top:10px">${x}</div>`).join('')}</div>
    <div class="end-sec" style="--d:.05s">${endingChapterHtml(state, e)}</div>
    <div class="end-sec" style="--d:.06s">${endingTaleHtml(e, false, true)}</div>
    <div class="end-sec" style="--d:.1s"><div class="bio-line">${life.bioLine(state)}</div></div>
    ${endingCastBlock(state)}
    ${
      life.runInfo(state)
        ? `<div class="end-sec" style="--d:.14s"><div class="panel-text" style="color:#f2dfb2">此生所求 · ${life.runVerdict(
            state
          )}</div></div>`
        : ''
    }
    ${
      life.fateInfo(state)
        ? `<div class="end-sec" style="--d:.16s"><div class="panel-text" style="color:#e6c9a0">命里人 · ${life.fateVerdict(
            state
          )}</div></div>`
        : ''
    }
    ${life.fates.current(state)
      ? `<div class="end-sec" style="--d:.17s"><div class="panel-text" style="color:#e8c98a">命格 · ${life.fates.current(state).name}：${life.fates.current(state).good.title} / ${life.fates.current(state).bad.title}</div></div>`
      : ''}
    <div class="end-sec" style="--d:.18s">${mountainBlock(state)}</div>
    <div class="end-sec" style="--d:.22s">${roadNotTakenBlock(state)}</div>
    <div class="end-sec" style="--d:.30s">${storyChoiceBlock(state)}</div>
    <div class="end-sec" style="--d:.38s">${choiceTrailBlock(state)}</div>
    <div class="end-sec" style="--d:.46s">${lifeRecapBlock(state)}</div>
    <div class="end-sec" style="--d:.50s">${heartQRecap(state)}</div>
    <div class="end-sec" style="--d:.56s"><div class="panel-text" style="margin-top:14px;padding:10px 12px;border-left:2px solid rgba(201,168,106,.55);background:rgba(201,168,106,.07)">
      第 ${sum.lives} 世 · 合计 ${sum.totalYears} 年 · 命簿录 ${ratio} 成 · 这一世了结心事 ${Object.keys(l.mindDone || {}).length} 件
    </div>
    <div class="panel-text" style="opacity:.5">门关上了。山还在那里，你不在了。</div></div>
    ${codexLifeBlock(state, '.62s')}
    <div class="end-sec" style="--d:.66s">
      <button class="btn ghost" id="share-card">生成分享卡</button>
      <button class="btn ghost" id="save-chronicle">把这一世抄下来</button>
      <button class="btn gold" id="reborn">重入轮回</button>
    </div>
  </div>`;
  panelRoot.classList.add('open');
  updateLifeGoalBar();
  bgm.playEnding();
  sfx('ending_bell', true); // 门后·出：结局钟
  inkTransition('death', { title: '出', line: '门关上了。山还在那里，你不在了。' }); // W7-A5 大限/离山墨幕
  const openEndShare = () => {
    const model = buildShareCardModel(state);
    openShareCardDialog(model, { notify: toast });
  };
  document.getElementById('share-card')?.addEventListener('click', openEndShare);
  document.getElementById('share-card-chapter')?.addEventListener('click', openEndShare);
  document.getElementById('save-chronicle')?.addEventListener('click', (e) => {
    e.stopPropagation();
    sfx('brush_write', true);
    downloadChronicle();
  });
  document.getElementById('open-codex-end')?.addEventListener('click', () => openPanel('codex'));
  document.getElementById('reborn').addEventListener('click', () => {
    life.writeRelic(state);
    localStorage.removeItem(SAVE_KEY);
    location.href = './index.html?intro=1';
  });
}

/* ------------------------------- 命簿长图 ------------------------------- */
/* 一世走完，把账抄成一张能带走的竖图。整张都是画出来的，不依赖素材：
 * 旧纸底、按十年抽的大事、一行落款。玩家可以存下来，也可以发出去。 */
function wrapCn(c, text, maxW) {
  const out = [];
  let line = '';
  for (const ch of String(text || '')) {
    if (c.measureText(line + ch).width > maxW && line) {
      out.push(line);
      line = ch;
    } else line += ch;
  }
  if (line) out.push(line);
  return out;
}

function downloadChronicle() {
  const l = life.ensure(state);
  const all = (l.chronicle || []).filter((x) => x && x.text);
  // 一百二十行账不能全抄：寻常事每十年留两行；恶事、异象、大关节一律留
  const picked = [];
  const perDecade = {};
  for (const e of all) {
    const d = Math.floor((e.year || 0) / 10);
    const big = e.kind === 'evil' || e.kind === 'omen' ||
      /渡劫|破境|出关|大比|死|走了|下山|上山|结了|拜/.test(e.text);
    if (!big) {
      perDecade[d] = (perDecade[d] || 0) + 1;
      if (perDecade[d] > 2) continue;
    }
    picked.push(e);
  }
  const rows = picked.slice(-30);
  const FONT = '"Lingxu Serif","Songti SC","STSong","SimSun",serif';
  const W = 760, PAD = 58, HEAD = 250, ROW = 58, FOOT = 200;
  const H = HEAD + Math.max(rows.length, 1) * ROW + FOOT;
  const cv = document.createElement('canvas');
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = W * dpr;
  cv.height = H * dpr;
  const c = cv.getContext('2d');
  c.scale(dpr, dpr);

  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#10181b');
  g.addColorStop(0.55, '#1a2427');
  g.addColorStop(1, '#0c1215');
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  const glow = c.createRadialGradient(W * 0.5, HEAD * 0.5, 20, W * 0.5, HEAD * 0.5, W * 0.7);
  glow.addColorStop(0, 'rgba(201,168,106,.10)');
  glow.addColorStop(1, 'rgba(201,168,106,0)');
  c.fillStyle = glow;
  c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(201,168,106,.28)';
  c.lineWidth = 1;
  c.strokeRect(PAD - 18, 34, W - (PAD - 18) * 2, H - 68);

  c.fillStyle = '#e8c98a';
  c.font = `38px ${FONT}`;
  c.textAlign = 'center';
  c.fillText('灵 墟 · 命 簿', W / 2, 108);
  c.fillStyle = 'rgba(232,201,138,.66)';
  c.font = `15px ${FONT}`;
  c.fillText(
    `第 ${l.year} 年 · ${life.rankOf(state).name} · 道行 ${life.daoOf(state)} · 账上 ${all.length} 行`,
    W / 2, 146
  );
  c.strokeStyle = 'rgba(201,168,106,.5)';
  c.beginPath();
  c.moveTo(PAD + 40, 178);
  c.lineTo(W - PAD - 40, 178);
  c.stroke();

  c.textAlign = 'left';
  rows.forEach((e, i) => {
    const y = HEAD + i * ROW;
    c.fillStyle = 'rgba(201,168,106,.72)';
    c.font = `14px ${FONT}`;
    c.fillText(`${e.year} 年`, PAD + 6, y + 22);
    c.fillStyle = e.kind === 'evil' ? '#d99a86' : e.kind === 'omen' ? '#b9c9c2' : '#d9d2c2';
    c.font = `16px ${FONT}`;
    wrapCn(c, e.text, W - PAD * 2 - 96).slice(0, 2)
      .forEach((ln, k) => c.fillText(ln, PAD + 96, y + 22 + k * 23));
    c.strokeStyle = 'rgba(201,168,106,.09)';
    c.beginPath();
    c.moveTo(PAD + 6, y + ROW - 8);
    c.lineTo(W - PAD - 6, y + ROW - 8);
    c.stroke();
  });
  if (!rows.length) {
    c.fillStyle = 'rgba(232,201,138,.5)';
    c.font = `16px ${FONT}`;
    c.fillText('账上没有几行。这一世过得安静。', PAD + 96, HEAD + 24);
  }

  const footY = HEAD + Math.max(rows.length, 1) * ROW + 44;
  c.strokeStyle = 'rgba(201,168,106,.4)';
  c.beginPath();
  c.moveTo(PAD + 40, footY - 18);
  c.lineTo(W - PAD - 40, footY - 18);
  c.stroke();
  c.fillStyle = '#e8c98a';
  c.font = `18px ${FONT}`;
  c.textAlign = 'center';
  wrapCn(c, life.bioLine(state) || '', W - PAD * 2 - 40).slice(0, 2)
    .forEach((ln, k) => c.fillText(ln, W / 2, footY + 16 + k * 26));
  c.fillStyle = 'rgba(232,201,138,.62)';
  c.font = `15px ${FONT}`;
  wrapCn(c, life.digestLine(state) || '', W - PAD * 2 - 40).slice(0, 2)
    .forEach((ln, k) => c.fillText(ln, W / 2, footY + 78 + k * 23));
  c.fillStyle = 'rgba(232,201,138,.3)';
  c.font = `13px ${FONT}`;
  c.fillText('这一世的账，抄到此。', W / 2, H - 46);

  cv.toBlob((blob) => {
    if (!blob) return toast('这张图没画出来。');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `灵墟-命簿-${l.year}岁.png`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    toast('命簿抄好了，去看看下载。');
  }, 'image/png');
}

function showDeath() {
  const l = life.ensure(state);
  // I-04：大限前 / 离山前先问一句心魔三问；跳过直接进结算，不阻塞。
  if (life.flagOf(state, 'departed')) {
    if (life.heartDemonQuestion(state, 'leave')) {
      return openHeartQuestion('leave', () => showDeath());
    }
  } else if (life.heartDemonQuestion(state, 'death')) {
    return openHeartQuestion('death', () => showDeath());
  }
  codex.finishLife(state); // 一世走完：按 seed 防重地累计年数，走哪条路都记
  if (life.flagOf(state, 'departed')) {
    life.recordEnding(state, 'out'); // 命簿记一笔：走出去的人，结局名录里得有他
    markEndingCg(l, 'ascend');
    save();
    return showDeparture();
  }
  // T3 大限结算：这里才判定最终结局并写图鉴。
  // 井/灯是 69/74-75 岁的旗标，必须等到这一刻才算数（D1）；
  // 答完三问未引雷也记过 tribStarted，不再被当成「没上台」误判「传」（D3）。
  const death = life.settleDeath(state);
  const deathCgFam = (death.key && endingFamilyOfKey(death.key)) || (l.deathNote ? 'fall' : 'passing');
  markEndingCg(l, deathCgFam);
  save(); // 落盘 endingRecorded：同一世重开大限页不再重复记图鉴
  const ending = death.kind === 'ending' ? death : null;
  const heir = death.kind === 'heir' ? death : null;
  const title = heir ? '大限 · 传' : ending ? `大限 · ${ending.title}` : l.deathNote ? '身死' : '大限';
  const seal = heir ? '传' : ending ? ending.title : '终';
  const body = l.deathNote || (ending
    ? `第 ${l.year} 年。腊月。你死在山上。`
    : death.kind === 'unfinished'
    ? `第 ${l.year} 年。腊月。你上了渡劫台，三问答完，雷没有落。`
    : `第 ${l.year} 年。腊月。你死在山上，没有渡劫。`);
  const r = life.rankOf(state);
  const cheer = life.EPITAPH_POOL[Math.floor(Math.random() * life.EPITAPH_POOL.length)];
  panelRoot.innerHTML = `<div class="panel ev-panel lx-sheet lx-final r30-final">
    ${endingBanner(deathCgFam)}
    <div class="lx-sheet-head">
      <div>
        <h2 class="lx-sheet-title">${title}</h2>
        <span class="lx-sheet-sub">第 ${l.year} 年 · ${r.name} · 享年 ${l.year}</span>
      </div>
      <div class="lx-seal">${seal}</div>
    </div>
    <div class="lx-life-summary">这一世：${l.year} 年 · ${l.evCount || 0} 张卡 · ${(l.ledger || []).length} 笔账</div>
    <div class="ev-body lx-card-body">${body}</div>
    ${
      heir || ending
        ? `<div class="end-sec" style="--d:.03s"><div class="panel-title" style="font-size:19px;letter-spacing:.3em;margin:10px 0 6px">${heir ? '传' : ending.title}</div>
            <div class="end-lines">${(heir || ending).lines.map((x) => `<p>${x}</p>`).join('')}</div>
            ${endingChapterHtml(state, heir || ending)}
            ${endingTaleHtml(heir || ending, false, true)}</div>`
        : ''
    }
    ${!ending && (life.actOf(state).n < 4 || !l.story.seen.s13_truth)
      ? `<div class="panel-text" style="opacity:.66">故事停在第${
          '一二三四'[life.actOf(state).n - 1]
        }幕。台上，你终究没有上去。</div>`
      : !ending && l.story.flags.resolve === 'up'
      ? '<div class="panel-text" style="opacity:.66">你说过要上去的。后来一直没上去。</div>'
      : ''}
    <div class="end-sec" style="--d:.05s"><div class="bio-line">${life.bioLine(state)}</div></div>
    ${endingCastBlock(state)}
    ${
      life.runInfo(state)
        ? `<div class="end-sec" style="--d:.09s"><div class="panel-text" style="color:#f2dfb2">此生所求 · ${life.runVerdict(
            state
          )}</div></div>`
        : ''
    }
    ${
      life.fateInfo(state)
        ? `<div class="end-sec" style="--d:.11s"><div class="panel-text" style="color:#e6c9a0">命里人 · ${life.fateVerdict(
            state
          )}</div></div>`
        : ''
    }
    ${life.fates.current(state)
      ? `<div class="end-sec" style="--d:.12s"><div class="panel-text" style="color:#e8c98a">命格 · ${life.fates.current(state).name}：${life.fates.current(state).good.title} / ${life.fates.current(state).bad.title}</div></div>`
      : ''}
    <div class="end-sec" style="--d:.13s">${mountainBlock(state)}</div>
    <div class="end-sec" style="--d:.17s">${roadNotTakenBlock(state)}</div>
    <div class="end-sec" style="--d:.25s">${storyChoiceBlock(state)}</div>
    <div class="end-sec" style="--d:.33s">${choiceTrailBlock(state)}</div>
    <div class="end-sec" style="--d:.41s">${lifeRecapBlock(state)}</div>
    <div class="end-sec" style="--d:.45s">${heartQRecap(state)}</div>
    <div class="end-sec" style="--d:.49s"><div class="panel-text" style="opacity:.5;margin-top:12px">${life.digestLine(state)}</div></div>
    <div class="end-sec" style="--d:.55s">${deathWords(state, l)}</div>
    <div class="end-sec" style="--d:.61s"><div class="panel-text" style="opacity:.55">${r.name} · 道行 ${life.daoOf(state)} · 账上 ${l.chronicle.length} 行${
      life.originInfo(state) ? ` · 出身${life.originInfo(state).name}` : ''
    }${life.fates.current(state) ? ` · 命格${life.fates.current(state).name}` : ''}${
      l.dsl && l.dsl.done ? ` · 上过 ${l.dsl.done} 届大比（最好连胜 ${l.dsl.best} 人）` : ''
    }${
      l.dungeon && l.dungeon.runs
        ? ` · 剑狱 ${l.dungeon.runs} 趟${l.dungeon.deepest ? `（最深第 ${l.dungeon.deepest} 层）` : ''}${
            l.dungeon.cleared ? ' · 走到底了' : ''
          }`
        : ''
    }</div></div>
    <div class="end-sec" style="--d:.69s"><div class="panel-text" style="margin-top:14px;padding:10px 12px;border-left:2px solid rgba(201,168,106,.55);background:rgba(201,168,106,.07)">${cheer}</div></div>
    <div class="end-sec" style="--d:.77s">${(() => {
      // 两段别混：一段是「这一世开局带着的」，一段是「这一世做完、下一世带走的」
      const g = life.lineageGain();
      const parts = [];
      if (g.span) parts.push(`寿元 +${g.span} 年`);
      if (g.wu) parts.push(`悟 +${g.wu}`);
      if (g.dao) parts.push(`首次闭关道行 +${g.dao}`);
      if (g.hp) parts.push(`气血上限 +${g.hp}`);
      const born = parts.length
        ? `<div class="panel-text" style="margin-top:14px;color:#f2dfb2">这一世开局带着的</div>
           <div class="panel-text" style="opacity:.66">${parts.join(' · ')}${g.keeps.length ? `<br>前世旧物：${g.keeps.join('、')}` : ''}</div>`
        : `<div class="panel-text" style="opacity:.4;margin-top:12px">这一世是白纸来的。</div>`;
      const rec = life.relicOf(state);
      const keeps = rec.keepsakes || [];
      const mates = (rec.party || []).map((p) => p.name).join('、');
      const take = keeps.length
        ? `<div class="panel-text" style="margin-top:14px;color:#f2dfb2">下一世会带走的 · ${keeps.length} 件旧物</div>
           <div class="panel-text" style="opacity:.72">${keeps.map((k) => (k.from ? `${k.name}（${k.from}）` : k.name)).join('、')}</div>
           <div class="panel-text" style="opacity:.48">人得重新认识，东西倒是认得你。这一世了结 ${rec.minds || 0} 件事${mates ? ` · 最后一程同行：${mates}` : ''}。</div>`
        : `<div class="panel-text" style="opacity:.4;margin-top:12px">没从谁手里接过什么。下一世还是白纸。</div>`;
      return born + take;
    })()}</div>
    ${codexLifeBlock(state, '.78s')}
    <div class="end-sec" style="--d:.86s">
      <button class="btn ghost" id="share-card">生成分享卡</button>
      <button class="btn ghost" id="save-chronicle">把这一世抄下来</button>
      <button class="btn gold" id="reborn">重入轮回</button>
    </div>
  </div>`;
  panelRoot.classList.add('open');
  updateLifeGoalBar();
  bgm.playEnding();
  sfx('ending_bell', true);
  // W7-A5 大限：题字用这一世的落款（终/传/飞升/归隐…），题句取四族结局句
  inkTransition('death', {
    title: seal,
    line: heir ? '有人接着活。' : (INK_DEATH_LINE[deathCgFam] || '这一世，到这里。'),
  });
  const openDeathShare = () => {
    const fallbackTitle = heir ? '传' : ending ? ending.title : death.kind === 'unfinished' ? '未竟' : '大限';
    const fallbackVerdict = heir || ending ? '' : body;
    const model = buildShareCardModel(state, { fallbackEnding: { title: fallbackTitle, verdict: fallbackVerdict } });
    openShareCardDialog(model, { notify: toast });
  };
  document.getElementById('share-card')?.addEventListener('click', openDeathShare);
  document.getElementById('share-card-chapter')?.addEventListener('click', openDeathShare);
  document.getElementById('save-chronicle')?.addEventListener('click', (e) => {
    e.stopPropagation();
    sfx('brush_write', true);
    downloadChronicle();
  });
  document.getElementById('open-codex-end')?.addEventListener('click', () => openPanel('codex'));
  document.getElementById('reborn').addEventListener('click', () => {
    life.writeRelic(state);
    localStorage.removeItem(SAVE_KEY);
    clearSession();
    // 大限 → 新一世：直接开新的一世（不再绕 3D 标题页，2D 的流程自己闭环）。
    location.href = './scenes.html?scene=gate&newlife=1';
  });
}

/* ------------------------------- 交互 ------------------------------- */
// 视差：鼠标移动让图轻微位移（不要大，大了就晕）
let mx = 0;
let my = 0;
let px = 0;
let py = 0;
document.addEventListener('pointermove', (e) => {
  mx = (e.clientX / window.innerWidth - 0.5) * 2;
  my = (e.clientY / window.innerHeight - 0.5) * 2;
});
/* 现实时间也在走：你不做事的时候，这一世自己往前挪。
   面板开着（在读一件事）时不计，切到后台也不计。 */
const MS_PER_YEAR = Number(new URLSearchParams(location.search).get('yearms')) || 60000; // 调试：?yearms=1500 加速沙漏
let realAcc = 0;
let lastFrame = 0;
let yearBar = null;

function yearPulseBar() {
  if (yearBar) return yearBar;
  yearBar = document.createElement('div');
  // 放在屏幕最下缘：顶上那条是寿元（越老越短），这条是"今年走到哪儿了"，两条不能叠在一起
  yearBar.style.cssText =
    'position:fixed;left:0;bottom:0;height:3px;width:0;background:linear-gradient(90deg,rgba(255,236,192,.45),rgba(255,224,150,.95));box-shadow:0 0 10px rgba(255,220,150,.7);z-index:120;pointer-events:none;transition:width .15s linear';
  document.body.appendChild(yearBar);
  return yearBar;
}

function loop(ts) {
  const dt = lastFrame ? Math.min(ts - lastFrame, 1000) : 0;
  lastFrame = ts;
  px += (mx - px) * 0.05;
  py += (my - py) * 0.05;
  pushZ += (pushTarget - pushZ) * 0.11;
  /* 原来这里还有一圈常驻的缩放呼吸（zoomT += 0.00016），背景每帧都在变，
     压在上面的毛玻璃面板就得每帧重新取背景做模糊，底栏、人物栏一起掉帧。
     现在只在视差/推进真的变了才写一次，画面静止时浏览器可以把模糊结果缓存住。 */
  const tf = `translate3d(${(-px * 10).toFixed(2)}px, ${(-py * 6).toFixed(2)}px, 0) scale(${(1.06 + pushZ).toFixed(4)})`;
  if (tf !== lastTf) { bg.style.transform = tf; lastTf = tf; }
  if (originReset && pushZ < 0.012) {
    bg.style.transformOrigin = '50% 50%';
    originReset = false;
  }
  // 沙漏：现实里翻一格，这一世按此境的光阴倍数往前挪（life.spend 里统一算）。
  // 正在做事的界面（炼丹、秘境、渡劫、看卡）都暂停；只有"翻自己的命簿"不暂停
  const pid = panelRoot.classList.contains('open') ? panelRoot.dataset.pid || '?' : '';
  const busy =
    document.hidden ||
    life.isDead(state) ||
    // 首局身份层 / 第一笔已落：选人起名时沙漏停着，不折寿元（F-05 / A-16 P0-2）。
    document.body.classList.contains('first-run') ||
    // W7-A7：序章 / 开场三秒 / 首年引导（「回舆图 · 开始第一年」）都是不可操作的读画面，
    // 沙漏不该在读者眼前偷跑（否则 12.5s 序章吃掉首年 21%，加速/慢机还会越过 START_YEAR 让命格失效）。
    document.body.classList.contains('prologue-on') ||
    document.body.classList.contains('opening') ||
    !!document.getElementById('hour-guide') && document.getElementById('hour-guide').dataset.mode === 'intro' ||
    // 剑狱 iframe 开着时舆图也停：否则剑狱里的这一趟会被 drawEvent 抢先结算掉，回山就不再有 UI。
    !!dungeonFrame ||
    !!panelRoot.querySelector('.ev-panel') ||
    (pid && pid !== 'bio');
  if (busy) {
    /* 暂停，但不清零：读面板不该把攒了一半的这一年抹掉 */
  } else {
    realAcc += dt;
    if (realAcc >= MS_PER_YEAR) {
      realAcc -= MS_PER_YEAR;
      life.spend(state, 1);
      // 门后：化神、心事尽、道行到（gateInner 只查 life 自己的数据），
      // 命簿也录满四成——门开一次。要不要走出去，到地图上走动时那张卡会问你
      if (!life.flagOf(state, 'gateAsked') && !life.flagOf(state, 'gateClosed')
        && !life.flagOf(state, 'gateOpen') && life.gateReady(state)) {
        life.setFlag(state, 'gateOpen');
        life.log(state, 'omen', '后山最深处，有什么东西开了。山里没有第二个人听见。');
        toast('后山深处，有什么东西开了。');
      }
      // 回血不在这里手动加：vitals.hpOf() 里的 settleRegen 会按走过的年份结算，再 heal 一次就是双倍
      // 挂机也要有奇遇：沙漏翻过的这一年，照老规矩掷一张卡（45%，隔 2 年必出）。
      // 有卡先看卡，卡收了再翻「这一年做什么」；没卡就直接开年牌。
      const ev = life.drawEvent(state, 'map');
      save();
      syncHud();
      const endOfYear = () => {
        if (life.isDead(state)) { showDeath(); return; }
        showYearChoice();
        dslNudge();
      };
      const finishYear = () => showSideBeat('map', endOfYear);
      if (life.isDead(state)) {
        realAcc = 0;
        showDeath();
      } else if (ev) {
        showEventCard(ev, () => {
          save();
          syncHud();
          if (life.isDead(state)) return showDeath();
          // 看完这一年的卡再补择路；原卡照常结算，不丢内容。
          settleWayDue(finishYear);
        });
      } else {
        settleWayDue(finishYear);
      }
    }
  }
  /* 底部这条“今年走到哪儿”每帧都在涨，按 1% 步进写就够了，
     没必要每帧改一次宽度（还会不断重启 width 过渡）。 */
  const yearPct = Math.round((realAcc / MS_PER_YEAR) * 100);
  if (yearPct !== lastYearPct) { yearPulseBar().style.width = yearPct + '%'; lastYearPct = yearPct; }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

const qsStart = new URLSearchParams(location.search).get('scene');
const qsPanelEarly = new URLSearchParams(location.search).get('panel');
// 刷新续玩：没带 ?scene / ?panel 的普通刷新，回到刷新前那一页；
// 正开着的事件卡按 id 找回同一张，年份由存档接上。
const bootSession = readSession();
// 带 ?scene= 的地址刷新（例如从舆图深链进来）也要能接回同一张卡：
// 只要 session 记的场景和地址里的场景一致，就不算换了地方。
const bootCard =
  bootSession && bootSession.card && !qsPanelEarly && (!qsStart || bootSession.scene === qsStart)
    ? String(bootSession.card)
    : '';
const bootScene =
  !qsStart && !qsPanelEarly && bootSession && SCENES[bootSession.scene] ? bootSession.scene : '';
// 从全景页点案前进来时，背景接着用那一处的图，别突然跳回舆图；
// panel 不是场景名（craft / codex 等）才退回舆图。
const panelScene = qsPanelEarly && SCENES[qsPanelEarly] ? qsPanelEarly : 'map';
const startId = qsStart || (qsPanelEarly ? panelScene : '') || bootScene || location.hash.replace('#', '');
suppressMindCallBoot = true;
renderScene(SCENES[startId] ? startId : 'gate', !!qsPanelEarly);
suppressMindCallBoot = false;
/* W7-A5 出后山 / 出云游：从子页回到主游戏时补一场入画墨幕（离场时记的 session 标记）。 */
{
  const inkBack = readInkReturn();
  if (inkBack) setTimeout(() => inkTransition(inkBack), 0);
}
/* J-01：从云游落地回来（或从后山转回）时，把待领见闻与奖励结进这一世。 */
setTimeout(() => { claimYujianReturnOnBoot(); }, 0);
if (bootCard) {
  const found = [...(life.EVENTS || []), ...(life.STORY || [])].find((e) => e && e.id === bootCard);
  if (found) setTimeout(() => showEventCard(found), 520);
  else writeSession({ card: '' });
}
if (new URLSearchParams(location.search).get('newlife') === '1') {
  setTimeout(() => toast('重入轮回 · 新的一世，从山门重新走'), 700);
}

/* 第一眼：先看画，再看仪表。
 * 第一次进山留三秒，画面上只有山门和一句引子；点一下、按一下键，随时能提前进来。
 * 点名要看某个面板（?panel / ?roll / ?cg…）时不演——玩家是从别处点过来的。 */
const openQs = new URLSearchParams(location.search);
/* 只有「点名要看某个面板」才算深链：玩家已经在别处点到那一页了，别把开场压上去。
   ?scene=map 不算深链——那是全景页叩门入宗后的真实入口；新档从这里进来，
   开场三秒与「入门」都得照常走（A-12 P0-1：首启引导在真实入口永不触发）。 */
const panelDeepLink =
  !!qsPanelEarly || ['roll', 'cg', 'npc'].some((k) => openQs.has(k));
let openSeen = false;
try { openSeen = localStorage.getItem(OPEN_KEY) === '1'; } catch { /* 隐私模式忽略 */ }

/* ---------------- 首局 · 启航（D1：首屏直达第一局） ----------------
   标题页「启航」→ scenes.html?first=1。
   进来先只问「你是谁」，一枚主按钮落第一笔（出身卡）；
   出身卡落定后只给一个下一步：去广场测灵根。
   整段漏斗把 HUD / 底栏 / 舆图热点都收掉，30 秒内不会同时出现两个以上入口。 */
function hideLayerFast(layer){ if(!layer) return; layer.classList.remove('on'); layer.hidden=true; }
let firstRunPicked = '';
function _openFirstRun() {
  const layer = document.getElementById('first-run');
  if (!layer) return false;
  // R-31 A-04：性别+昵称已在进宗前（山门全景）定下 → 直接落第一笔，不再问第二次。
  const lf0 = life.ensure(state);
  if ((lf0.gender === '男' || lf0.gender === '女') && lf0.name) {
    firstRunPicked = lf0.gender;
    document.body.classList.add('first-run');
    hideLayerFast(layer);
    setTimeout(_firstRunStart, 40);
    return true;
  }
  document.body.classList.add('first-run');
  // R-21 H5 收敛：进场先渲染山门时排过的场景引子 toast，别让它压着首局身份/首卡卡头。
  clearTimeout(toast._t);
  toastEl.classList.remove('show');
  syncHourGuide();
  layer.hidden = false;
  // R-30：加载页若还盖着，先收掉；同步挂 .on，避免刚显示时点击落空（首局身份层优先于到站页）。
  document.getElementById('lx-boot')?.classList.add('done');
  void layer.offsetWidth;
  layer.classList.add('on');
  firstRunPicked = '';
  layer.querySelectorAll('[data-fr-gender]').forEach((b) => {
    b.classList.remove('on');
    b.onclick = () => {
      firstRunPicked = b.dataset.frGender || '';
      layer.querySelectorAll('[data-fr-gender]').forEach((x) => x.classList.toggle('on', x === b));
      const go = document.getElementById('first-run-go');
      if (go) go.disabled = !firstRunPicked;
      sfx('click');
    };
  });
  const go = document.getElementById('first-run-go');
  if (go) {
    go.disabled = true;
    go.onclick = _firstRunStart;
  }
  setTimeout(() => document.getElementById('fr-name')?.focus({ preventScroll: true }), 360);
  return true;
}

/* ------------------------------- G-05 · 命格三选一浮层 -------------------------------
 * 开局（首局 / 重入轮回）先摆三张命格：一长一短，推荐但不强制。
 * 选完或跳过都继续原来的开场；点「跳过」这一世不再自动弹，命簿/图鉴仍可回来定。
 * W7-A4（翻牌演出）：发牌（命/运/劫三张背面）→ 逐张翻面 → 墨迹铺底 + 朱砂「定」落印。
 * 只动演出层：选择/刷新/跳过/判定与存档 key 均未改。输入锁 1780ms（卡面限值 10s 内），
 * 减少动效（motionReduced）时跳过整段演出与锁，直接落定。 */
let fatePickCtx = null;
let fatePickSel = '';
const FATE_ROLES = ['命', '运', '劫'];
const FATE_FLIP = Object.freeze({
  dealMs: 380,
  dealStagger: 110,
  flipDelay: 540,
  flipMs: 640,
  flipStagger: 130,
  sealDelay: 1160,
  sealMs: 360,
  explainAt: 1460,
  lockMs: 1780,
  limitMs: 10000, // 卡面限值：10 秒内完成
});
let fateAnimTimers = [];
let fateAnimGen = 0;
let fatePickLocked = false;

function clearFateAnim() {
  fateAnimGen += 1;
  for (const t of fateAnimTimers) clearTimeout(t);
  fateAnimTimers = [];
  fatePickLocked = false;
}

function fateSetLocked(el, locked) {
  fatePickLocked = locked;
  if (!el) return;
  el.classList.toggle('fp-locking', locked);
  const wrap = el.querySelector('.fp-wrap');
  if (wrap) wrap.setAttribute('aria-busy', locked ? 'true' : 'false');
  el.querySelectorAll('.fp-grid, .fp-actions').forEach((n) => { n.toggleAttribute('inert', locked); });
}

function fateExplainOf(offers, id) {
  const d = (offers || []).find((x) => x.id === id);
  return d && d.line ? d.line : '';
}

function fatePromptDue() {
  if (EMBED) return false;
  if (life.fates.current(state)) return false;
  const l = life.ensure(state);
  if (l.fateCardSkipped) return false;
  if (l.year !== life.START_YEAR) return false;
  if (l.origin) return false;
  if ((l.chronicle || []).length || (l.choices || []).length) return false;
  return true;
}

let fateDrawn = '';
let fateDrawCount = 0;
function renderFateOverlay() {
  const el = document.getElementById('fate-pick');
  if (!el) return;
  clearFateAnim();
  const sum = life.fates.summary(state);
  const offers = life.fates.offers(state);
  const ids = offers.map((f) => f.id);
  if (fateDrawn && !ids.includes(fateDrawn)) fateDrawn = '';
  const bank = sum.bank || 0;
  const lives = Object.keys(sum.seen || {}).length ? 1 + Object.values(sum.seen || {}).reduce((a, n) => a + n, 0) : 0;
  const reduced = motionReduced();
  const drawn = fateDrawn ? offers.find((d) => d.id === fateDrawn) : null;
  el.dataset.mode = drawn ? 'drawn' : 'tube';
  el.dataset.drawCount = String(fateDrawCount);
  el.innerHTML = `<div class="fp-wrap fp-compact fp-draw${drawn ? ' fp-settled' : ''}" role="document" aria-busy="false">
    <div class="fp-head">
      <div class="fp-kicker">${sum.firstLife ? '开局命格 · 抽一签' : `轮回第 ${lives || 2} 次 · 抽一签`}</div>
      <h2 class="fp-title">命格</h2>
      <p class="fp-sub">${drawn ? '签已落定，看看这一世替你揣着什么' : '不摆池子，只摇一签。签上是什么，就是什么。'}</p>
    </div>
    ${!drawn ? `<div class="fp-drawstage">
      <div class="fp-tube" aria-hidden="true"><i class="fp-tube-stick s1"></i><i class="fp-tube-stick s2"></i><i class="fp-tube-stick s3"></i><i class="fp-tube-stick s4"></i><span class="fp-tube-body"><b>命</b></span></div>
      <p class="fp-drawhint">签筒里三支签，摇出一支便落定。</p>
      <div class="fp-actions">
        <button class="btn gold" type="button" data-fp-draw>摇一签</button>
      </div>
    </div>` : `<div class="fp-slipwrap">
      <button type="button" class="fate-card fp-card fp-slip on${drawn.tier === 'rare' ? ' rare' : ''}" data-fate-pick="${drawn.id}" aria-pressed="true">
        <span class="fc-inner"><span class="fc-face fc-front">
          <span class="fc-glyph">${fateEsc(drawn.glyph)}</span>
          <span class="fc-head"><b>${fateEsc(drawn.name)}</b>${drawn.tier === 'rare' ? '<i class="fc-rare">传承</i>' : ''}</span>
          <span class="fp-slip-line">${fateEsc(drawn.line || '')}</span>
          <span class="fp-slip-eff"><em class="ok">长 · ${fateEsc(drawn.good?.title || '')}</em> ${fateEsc(drawn.good?.text || '')}</span>
          <span class="fp-slip-eff"><em class="bad">缺 · ${fateEsc(drawn.bad?.title || '')}</em> ${fateEsc(drawn.bad?.text || '')}</span>
          <span class="fc-seal" data-seal="定" aria-hidden="true"></span>
        </span></span>
      </button>
      <p class="fp-explain" aria-live="polite">摇到这支签，就定下这一世。</p>
      <div class="fp-actions">
        ${fateDrawCount < 2 ? `<button class="btn ghost" type="button" data-fp-reroll>再摇一次</button>` : ''}
        <button class="btn gold" type="button" data-fp-confirm>就定这个命格</button>
      </div>
      <button type="button" class="fp-skip-link" data-fp-skip>先不定，照常人走</button>
    </div>`}
    <div class="fp-meta">${bank > 0 ? `<span>传承点 ${bank}</span>` : ''}<span class="fp-meta-skip">抽到即定 · 不可改选</span></div>
  </div>`;
  el.hidden = false;
  syncHourGuide();
  requestAnimationFrame(() => el.classList.add('on'));
  const drawOne = (reroll) => {
    if (fatePickLocked) return;
    const pool = offers.filter((d) => d.id !== fateDrawn);
    if (!pool.length) return;
    // 首世/首签优先推荐命格；「再摇一次」只在剩下的签里换一支，不再展示全部池子。
    let pick;
    if (!reroll && ids.includes(life.FATE_RECOMMEND)) pick = offers.find((d) => d.id === life.FATE_RECOMMEND);
    else if (!reroll && fateDrawCount === 0) pick = pool[Math.floor(Math.random() * pool.length)];
    else pick = pool[Math.floor(Math.random() * pool.length)];
    fateDrawn = pick.id;
    fateDrawCount += 1;
    el.dataset.drawn = fateDrawn;
    sfx(reroll ? 'page' : 'card_in');
    renderFateOverlay();
  };
  el.querySelector('[data-fp-draw]')?.addEventListener('click', () => drawOne(false));
  el.querySelector('[data-fp-reroll]')?.addEventListener('click', () => {
    if (fateDrawCount >= 2) return;
    drawOne(true);
  });
  el.querySelector('[data-fp-confirm]')?.addEventListener('click', () => {
    if (fatePickLocked || !fateDrawn) return;
    const r = life.fates.chooseFate(state, fateDrawn);
    if (!r.ok) { toast(r.why || '没定下来。'); return; }
    closeFateOverlay(true);
    toast(`命格已定 · ${r.fate.name} · ${r.fate.good.title} / ${r.fate.bad.title}`, 3000);
  });
  el.querySelector('[data-fp-skip]')?.addEventListener('click', () => {
    if (fatePickLocked) return;
    life.fates.skipFate(state);
    closeFateOverlay(false);
    toast('命格未定，跳过也可在命簿里回看再定。');
  });
  // 诊断/自动化兼容口：只读当前已翻开的唯一一支签。
  el.dataset.fatePick = fateDrawn || '';
}

function openFatePick(opts = {}) {
  const el = document.getElementById('fate-pick');
  if (!el) { if (opts.onDone) opts.onDone(false); return; }
  life.fates.offers(state);
  save();
  fatePickCtx = opts;
  fatePickSel = '';
  fateDrawn = '';
  fateDrawCount = 0;
  renderFateOverlay();
  sfx('open');
}

function closeFateOverlay(chosen) {
  clearFateAnim();
  const el = document.getElementById('fate-pick');
  if (el) {
    el.classList.remove('on');
    el.hidden = true;
    el.innerHTML = '';
    delete el.dataset.flip;
    delete el.dataset.flipStart;
    delete el.dataset.flipLockMs;
  }
  const ctx = fatePickCtx;
  fatePickCtx = null;
  save();
  syncHud();
  syncHourGuide();
  if (ctx && typeof ctx.onDone === 'function') ctx.onDone(chosen);
}

function maybeOpenFatePrompt() {
  if (FIRST_RUN || EMBED || fatePickCtx) return;
  if (fatePromptDue()) openFatePick();
}

function _firstRunStart() {
  const l = life.ensure(state);
  if (!firstRunPicked && (l.gender === '男' || l.gender === '女')) firstRunPicked = l.gender;
  if (!firstRunPicked) {
    const go = document.getElementById('first-run-go');
    if (go) go.disabled = false;
    toast('先定下你是谁。');
    return;
  }
  l.firstRunBegun = 1; // R-31 A-04：身份已在山门全景写下；进入 scenes 后只落第一笔，不再重问
  const nameEl = document.getElementById('fr-name');
  l.gender = firstRunPicked;
  l.name = ((nameEl && nameEl.value ? nameEl.value : '').trim() || l.name || '').trim().slice(0, 6) || '无名';
  const layer = document.getElementById('first-run');
  if (layer) {
    // 直接收掉封面，别让它压在出身卡上淡出 300ms
    layer.classList.remove('on');
    layer.hidden = true;
  }
  // 这一步之后不再重复开场；首局漏斗本身就是引导。
  // 不写 GUIDE_SEEN：让 HUD 上的「入门 n/7」接着走（测灵根之后还有立愿/师承/择路）。
  try {
    localStorage.setItem(OPEN_KEY, '1');
  } catch { /* 隐私模式忽略 */ }
  save();
  syncHud();
  // W7-A2：先把出身卡（首卡）交到玩家手里；命格三选一后置到首卡结算之后，
  // 不再挡在「新开一世 → 第一张事件卡」之间。
  const needFate = fatePromptDue();
  const afterFirstCard = () => {
    if (needFate && !life.fates.current(state) && !life.ensure(state).fateCardSkipped) {
      openFatePick({ firstRun: true, onDone: () => { save(); syncHud(); _firstRunNext(); } });
    } else {
      _firstRunNext();
    }
  };
  let card = null;
  try { card = life.drawEvent(state, 'gate'); } catch (err) { console.warn('首局第一张卡没发出来。', err); }
  if (!card) { afterFirstCard(); return; }
  writeSession({ scene: cur, card: card.id });
  showEventCard(
    card,
    () => { save(); syncHud(); afterFirstCard(); },
    () => {
      if (needFate && fatePromptDue()) openFatePick({ firstRun: true, onDone: _firstRunRelease });
      else _firstRunRelease();
    },
  );
}

function _firstRunNext() {
  const layer = document.getElementById('first-run-next');
  if (!layer) { _firstRunRelease(); return; }
  layer.hidden = false;
  requestAnimationFrame(() => layer.classList.add('on'));
  const go = document.getElementById('first-run-next-go');
  if (go) {
    go.onclick = _firstRunToPlaza;
    setTimeout(() => go.focus({ preventScroll: true }), 220); // 键盘接着走：Tab 落在「上舆图」
  }
}

function _firstRunToPlaza() {
  const layer = document.getElementById('first-run-next');
  if (layer) {
    layer.classList.remove('on');
    setTimeout(() => { layer.hidden = true; }, 260);
  }
  // skipEvent=true：首局这一步不被路遇/十年回望截胡，保证「一次一件事」。
  // R-32：首局落到舆图——七大区、热点、人物、入口一次性看见；不自动弹面板，玩家自己点。
  _firstRunRelease();
  fogTo('map', '宗门 · 舆图', true);
  setTimeout(() => {
    _firstRunRelease();
    toast('你到了宗门舆图。想去哪儿，点图上牌子；广场在中间。', 3600);
    updateLifeGoalBar();
  }, 800);
}

function _firstRunRelease() {
  document.body.classList.remove('first-run');
  updateLifeGoalBar();
  syncHourGuide();
}
// 首局两张卡都是「一次只问一件事」：Tab 也只在卡里走，别让焦点漏到被盖住的舆图上
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Tab') return;
  const layer = ['first-run', 'first-run-next']
    .map((id) => document.getElementById(id))
    .find((el) => el && !el.hidden);
  if (!layer) return;
  const list = [...layer.querySelectorAll('button:not([disabled]), input:not([disabled])')]
    .filter((el) => el.getClientRects().length > 0);
  if (!list.length) return;
  const i = list.indexOf(document.activeElement);
  if (e.shiftKey) {
    if (i <= 0) { e.preventDefault(); list[list.length - 1].focus(); }
  } else if (i === -1 || i === list.length - 1) {
    e.preventDefault();
    list[0].focus();
  }
});
window._openFirstRun = _openFirstRun;
window.__firstRun = { open: _openFirstRun, start: _firstRunStart, next: _firstRunNext, release: _firstRunRelease };

if (!openSeen && !panelDeepLink && !FIRST_RUN) {
  const firstId = SCENES[startId] ? startId : 'gate';
  const lineEl = document.getElementById('opening-line');
  if (lineEl) lineEl.textContent = SCENE_INTRO[firstId] || '';
  introShown.add(firstId); // 这句已经在这里说过了，别再弹一遍 toast
  document.body.classList.add('opening');
  let opened = false;
  const endOpening = () => {
    if (opened) return;
    opened = true;
    document.body.classList.remove('opening');
    try { localStorage.setItem(OPEN_KEY, '1'); } catch { /* 隐私模式忽略 */ }
    // 首启强制引导：第一次进山看完开场后，自动把「入门」摊开一次。
    // 延后一点，免得和开场退场动画抢同一帧；之后不再强制，玩家可从「更多 → 入门」随时回看。
    // K-13：判定改用 guide.v2；老档（旧 key 已置 1）不再被重新教一遍。
    guideAutoOpen();
  };
  // 首屏 30 秒：一句话说清这一世要干什么，再给出头三步。
  // 不拦路，点一下就走；不点，六秒后自己退场，把画还给玩家。
  const goalEl = document.getElementById('opening-goal');
  if (goalEl) goalEl.textContent = '这一世：测出灵根，在宗门里做事，活到能自己决定怎么死。';
  const stepsEl = document.getElementById('opening-steps');
  if (stepsEl) {
    stepsEl.innerHTML = `<button data-open-step="gate"><b>一</b>测灵根</button>
      <button data-open-step="map"><b>二</b>上舆图认路</button>
      <button data-open-step="bio"><b>三</b>翻命簿</button>
      <button data-open-step="guide"><b>四</b>怎么玩</button>`;
    stepsEl.querySelectorAll('[data-open-step]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        endOpening();
        const to = btn.dataset.openStep;
        sfx('click');
        if (to === 'map') fogTo('map', '宗门 · 舆图');
        else openPanel(to);
      });
    });
  }
  setTimeout(endOpening, 6000);
  document.addEventListener('pointerdown', endOpening, { once: true });
  document.addEventListener('keydown', endOpening, { once: true });
}

// 首局直达：标题页「启航」进来时，先播 W7-A1 序章，再交由 _openFirstRun 接管（不演旧三秒开场）。
if (FIRST_RUN) {
  const enterFirstRun = () => setTimeout(() => _openFirstRun(), 60);
  if (EMBED) enterFirstRun();
  else runPrologue({ onDone: enterFirstRun });
}
// ?guide=1：随时把「入门」摊开重看（与「更多 → 入门」同一页）。
if (openQs.get('guide') === '1') setTimeout(() => openPanel('guide'), 420);

// ?roll=1：进来直接弹测灵根（全景页点「测灵石」时用）
if (new URLSearchParams(location.search).get('roll') === '1') {
  setTimeout(() => openPanel('gate'), 420);
}
// ?panel=<id>：从全景页跳过来时直接开某个面板（背景沿用那一处的场景图）
const qsPanel = new URLSearchParams(location.search).get('panel');
if (qsPanel) {
  const qsTab = new URLSearchParams(location.search).get('tab');
  const arg = qsPanel === 'craft' ? (qsTab || 'dan') : (qsTab || undefined);
  setTimeout(() => openPanel(qsPanel, arg), 480);
  // 调试：?craft=charm|formation 自动点一次手工按钮
  const qsCraft = new URLSearchParams(location.search).get('craft');
  if (qsCraft) setTimeout(() => document.getElementById('craft-' + qsCraft)?.click(), 1200);
}
// 美术验收：?cg=<name> 单独把一张 CG 挂成卡看效果，例 ?cg=trib_stage。游戏里不走这条路。
const qsCg = new URLSearchParams(location.search).get('cg');
if (qsCg) {
  setTimeout(() => window.__scene.card({
    debug: true, cg: qsCg, kicker: 'CG 验收', title: qsCg, body: '',
    opts: [{ t: '收起', fx: () => window.__scene.close() }],
  }), 520);
}
// 美术验收：?npc=<file> 单独把一张立绘挂成卡看效果，例 ?npc=w_monk.png。游戏里不走这条路。
const qsNpc = new URLSearchParams(location.search).get('npc');
if (qsNpc) {
  setTimeout(() => window.__scene.card({
    debug: true, art: qsNpc, kicker: '立绘验收', title: qsNpc.replace(/\.\w+$/, ''), body: '',
    opts: [{ t: '收起', fx: () => window.__scene.close() }],
  }), 520);
}
/* 岗位上的路人：名字和立绘是抽的，来历按岗位写死，性情按标签接一句。
   这样每个人都不一样，又不至于为一张脸编一整本传记。
   注：这张表放在 renderPeopleRail 里（不再是模块顶层 const）——rollup 会把「只在函数里用」
   的顶层字面量延后初始化，而首屏 syncHud→renderPeopleRail 在模块初始化阶段就会跑，
   存档里已有 state.cast（开过宗门/剑冢/藏经阁/迷雾森林面板）时会读成 undefined 崩在首屏。 */

/* 后山秘境是否随这一版一起发布：轻量版没有 backhill.html，
   页面加载时先探一次，点「入后山秘境」时才不至于开出一个 404 空页。 */
/* 2D 平台包里没有 3D 页，就别再去 HEAD 一遍；控制台会多两条 404，
   4399 审核看到也不好看。 */
let backhillReady = PORTAL_2D ? false : null;
let abyssReady = PORTAL_2D ? false : null;
let dungeonReady = null;
let petalReady = null;
/* K-14/A-26F：页面存在性只认 <head> 里的 <title>，不必把 1.4 MB 的 dungeon.html 整页拉下来。
   首块可能被切得很碎（实测 60B），所以要累积读到 </head> / 64KB 上限 / 1.5s 超时；
   探测失败（断网、超时、读流异常）按「已发布」处理，宁可点了再试也不藏掉入口。
   探测仍放在首屏 load 之后的空闲时段，别和 scenes.js / 首屏图抢带宽。 */
const PROBE_MAX_BYTES = 64 * 1024;
const PROBE_TIMEOUT_MS = 1500;
function probeHtmlHead(url, re) {
  const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
  let timer = null;
  if (ctrl) timer = setTimeout(() => { try { ctrl.abort(); } catch { /* ignore */ } }, PROBE_TIMEOUT_MS);
  const stopTimer = () => { if (timer) { clearTimeout(timer); timer = null; } };
  return fetch(url, ctrl ? { cache: 'no-store', signal: ctrl.signal } : { cache: 'no-store' })
    .then(async (r) => {
      if (!r || !r.ok) return false;
      if (!r.body || typeof r.body.getReader !== 'function') return re.test(await r.text());
      const reader = r.body.getReader();
      const dec = new TextDecoder();
      let text = '';
      let bytes = 0;
      try {
        while (bytes < PROBE_MAX_BYTES) {
          const { value, done } = await reader.read();
          if (value) {
            bytes += value.byteLength || value.length || 0;
            text += dec.decode(value, { stream: true });
            if (re.test(text)) return true;
            if (/<\/head\s*>/i.test(text)) return false;
          }
          if (done) break;
        }
        text += dec.decode();
        if (re.test(text)) return true;
        // 没读到 </head> 就超限或断流：无法确认未发布，按已发布处理。
        return /<\/head\s*>/i.test(text) ? false : true;
      } catch {
        return true;
      } finally {
        /* Firefox 下 reader.cancel() 会把请求记成 NS_BASE_STREAM_CLOSED；
           只释放锁、不再读，响应随作用域回收即可。 */
        try { reader.releaseLock(); } catch { /* ignore */ }
      }
    })
    .catch(() => true)
    .finally(stopTimer);
}
function afterFirstPaint(fn) {
  const run = () => {
    if (typeof requestIdleCallback === 'function') requestIdleCallback(fn, { timeout: 1500 });
    else setTimeout(fn, 600);
  };
  if (document.readyState === 'complete') run();
  else window.addEventListener('load', run, { once: true });
}
afterFirstPaint(() => {
  if (!PORTAL_2D) {
    // 后山秘境页（shijing.html）是否随这一版发布：CF Pages 对不存在的路径会回退到 index，
    // 只看状态码会被骗，得认页面标题。
    probeHtmlHead('./shijing.html', /后山秘境<\/title>/).then((ok) => { backhillReady = ok; });
    /* Pages 的 SPA 回退会让 HEAD 对未发布的页面也回 200（实际是 index.html），必须看内容标题。 */
    probeHtmlHead('./abyss.html', /灵墟 · 心渊/).then((ok) => {
      abyssReady = ok;
      const b = document.getElementById('realm-abyss');
      if (b) b.hidden = !abyssReady;
    });
  }
  probeHtmlHead('./dungeon.html', /秘境 · 剑狱/).then((ok) => {
    dungeonReady = ok;
    syncRealmAppendix();
  });
  probeHtmlHead('./petal2d.html', /风回原<\/title>/).then((ok) => {
    petalReady = ok;
    syncRealmAppendix();
  });
});

syncHud();
// 心渊挂账可能是在另一个标签页里产生的：这一世打开时先领
claimAbyssReward();
// initWorld 在 syncHud 里首次跑：难度对寿元的一次性修正、本世种子等必须马上落盘，
// 否则下次刷新 diffApplied 还是 0，苦修会年年再扣十岁
save();
window.__scene = { duel, cardDuel: openCardDuel, duelStats: () => life.ensure(state).duel, dsl: () => dsl.cur(), render: renderScene, open: openPanel, state: () => state, card: showEventCard, close: closePanel, panel: () => panelRoot.innerHTML, go: fogTo, decade: showDecadeCard, trib: () => TRIB, moment: showMoment, spot: onSpot, scenes: SCENES, death: () => showDeath(), timing: () => ({ fu: FU, zhen: ZHEN }), alch: () => ALCH, events: () => life.EVENTS, foes: () => life.FOE_CARDS, draw: (scene, force) => life.drawEvent(state, scene, force), road: () => life.drawRoadEncounter(state), road2: () => drawRoad(state), way: () => life.wayProgressOf(state), wayPassive: () => life.wayPassiveOf(state), firstRun: _openFirstRun, goals: () => life.actGoalInfo(state), tickGoals: () => life.actGoalsTick(state), goalCard: () => life.actCardFor(state), ink: (key, opts) => inkTransition(key, opts), inkOff: () => { if (inkActive) inkActive.finish(true); }, breakCine: playBreak, tribCine: playTrib, annualCards: () => buildAnnualHand(state), annualConfirm: (a, o) => buildAnnualConfirm(state, a, o), annualEnv: () => annualCardEnv(), openAnnualCards, openAnnualConfirm: openAnnualConfirmForAction };
window.__guide = {
  state: readGuide,
  steps: () => guideSteps().map((s) => ({ k: s.k, name: s.name, done: s.done })),
  sync: syncGuide,
  open: () => openPanel('guide'),
  wayDue: guideWayDue,
};
window.__hourGuide = {
  tips: HOUR_TIPS,
  read: readHour,
  reset: () => { resetHour(); hourForceTip = ''; hourFloatShownKey = ''; syncHud(); },
  show: (key) => {
    if (!HOUR_TIPS[key]) return false;
    const h = readHour();
    if (h.done[key]) { const done = { ...h.done }; delete done[key]; writeHour({ done }); }
    hourForceTip = key;
    hourPauseUntil = 0;
    hourFloatShownKey = '';
    syncHourGuide();
    return true;
  },
  dismiss: dismissHourTip,
  markDone: hourMarkDone,
  sync: syncHourGuide,
  refresh: () => { syncHud(); syncHourGuide(); },
};
/* W7-D6：给实机验收/回归读两条入口引导的当前状态（只读，不写存档）。 */
window.__entryGuides = {
  backhill: BACKHILL_GUIDE,
  yujian: YUJIAN_HINT,
  flags: () => entryGuideFlags(readHour().done),
  due: () => {
    const l = life.ensure(state);
    const h = readHour();
    return {
      backhill: backhillGuideDue({ year: l.year, done: h.done, hasSpirit: !!(state.spirit && state.spirit.purity) }),
      yujian: yujianHintDue({ year: l.year, done: h.done }),
    };
  },
};

/* ==================================================================
 * 命簿 · 存档槽位 / 导出导入 / 设置
 * 只操作 localStorage，不新建文件，也不改原有 SAVE_KEY 的读写路径。
 * ================================================================== */
document.getElementById('btn-archive')?.addEventListener('click', () => openPanel('archive'));
document.getElementById('btn-guide')?.addEventListener('click', () => openPanel('guide'));
document.getElementById('btn-guide-step')?.addEventListener('click', () => openPanel('guide'));
document.getElementById('dock-guide')?.addEventListener('click', () => openPanel('guide'));

let ARCHIVE_VIEW = '';
let ARCHIVE_CONFIRM = ''; // 面板内二次确认，不用原生 confirm（内置预览/无头环境会静默取消）
let ARCHIVE_TAB = 'save'; // 'save' | 'settings'：存档和设置分两页，别一屏塞八块滚半天
let LEDGER_PAGE = 0; // 命簿账页：0 = 默认只露最近六行，往后翻是旧账

/* ------------------------------- 音效（WebAudio 合成，不依赖素材文件） ------------------------------- */
let audioCtx = null;
let lastSfx = 0;
function sfx(kind, force = false) {
  playSfx(kind, force);
}

/* 立绘按需加载：只在事件卡真正打开时拉这一张（K-14 去掉启动后 1.2s 预取 30 张非首屏立绘）。
   缺图时卡上的墨色占位兜底，不会出现一块空白。 */
const artPreloadCache = new Map();
function preloadArt(name, hint = '') {
  if (!name || artPreloadCache.has(name)) return;
  const url = portraitUrl(name, 256, hint);
  if (!url) return;
  const img = new Image();
  img.src = url;
  artPreloadCache.set(name, img);
}

/* 一张卡结算完，到底发生了什么？拿结算前的账跟结算后对一遍。
 * 全是同一声「叮」等于没有反馈：受伤、进项、机缘、破境该是四种动静。
 * 用日志里最后一条做锚，比下标可靠——chronicle 满了会 shift 掉最旧的。 */
function outcomeMark() {
  const l = life.ensure(state);
  const favor = {};
  for (const [id, p] of Object.entries(l.people || {})) favor[id] = p.favor || 0;
  return {
    mark: l.chronicle[l.chronicle.length - 1] || null,
    hp: vitals.hpOf(state),
    lingshi: l.lingshi || 0,
    karma: l.karma || 0,
    realm: life.realmIndex(state),
    year: l.year || 0,
    span: l.span || 0,
    intent: l.swordIntent || 0,
    sec: l.secBonus || 0,
    trib: l.tribBoost || 0,
    merit: state.merit || 0,
    wu: l.wu || 0,
    wounds: (l.wounds || []).filter((w) => (w.until || 0) >= l.year).length,
    favor,
    bag: Object.assign({}, l.bag || {}),
  };
}

const DIFF_ITEM_NAME = {
  herb: '草药', blood: '血', hide: '皮', bone: '骨', pill: '丹',
  charm: '符', tally: '信物', jade: '玉',
};

/* 结算前后的实际变化。受伤、进项、道行、亲疏各是一种反馈，
 * 只报动了的，按紧要程度排：破境 > 时间 > 血/钱/道行/悟/业 > 亲疏 > 东西。 */
function outcomeDiff(a) {
  const l = life.ensure(state);
  const out = [];
  const add = (t, tone) => out.push({ t, tone: tone || 'n' });
  const sgn = (n, unit, name) => `${name} ${n > 0 ? '+' : '−'}${Math.abs(n)}${unit || ''}`;

  const dr = life.realmIndex(state) - a.realm;
  if (dr > 0) {
    const r = life.REALMS[life.realmIndex(state)] || {};
    add(`破境 · ${r.name || ''}`, 'g');
  }
  const dy = (l.year || 0) - (a.year || 0);
  if (dy > 0) add(`时间 ${dy} 年`, 'y');
  // 寿元（天年）和「时间」是两本账：前者是这辈子能活多长，后者是已经花掉多少。
  const dsp = (l.span || 0) - (a.span || 0);
  if (dsp) add(`寿元 ${dsp > 0 ? '+' : '−'}${Math.abs(dsp)} 年`, dsp > 0 ? 'g' : 'r');
  const di = (l.swordIntent || 0) - (a.intent || 0);
  if (di) add(`剑意 ${di > 0 ? '+' : '−'}${Math.abs(di)}`, di > 0 ? 'g' : 'r');
  const dsec = Math.round(((l.secBonus || 0) - (a.sec || 0)) * 100);
  if (dsec) add(`闭关 ${dsec > 0 ? '+' : '−'}${Math.abs(dsec)}%`, dsec > 0 ? 'g' : 'r');
  const dtrib = Math.round(((l.tribBoost || 0) - (a.trib || 0)) * 100);
  if (dtrib) add(`渡劫 ${dtrib > 0 ? '+' : '−'}${Math.abs(dtrib)}%`, dtrib > 0 ? 'g' : 'r');
  const dhp = vitals.hpOf(state) - a.hp;
  if (dhp) add(sgn(dhp, '', '气血'), dhp > 0 ? 'g' : 'r');
  const dls = (l.lingshi || 0) - a.lingshi;
  if (dls) add(sgn(dls, '', '灵石'), dls > 0 ? 'g' : 'r');
  const dm = (state.merit || 0) - (a.merit || 0);
  if (dm) add(sgn(dm, '', '道行'), dm > 0 ? 'g' : 'r');
  const dw = (l.wu || 0) - (a.wu || 0);
  if (dw) add(sgn(dw, '', '悟'), dw > 0 ? 'g' : 'r');
  const dk = (l.karma || 0) - a.karma;
  if (dk) add(sgn(dk, '', '业'), dk > 0 ? 'r' : 'g');
  const wd = (l.wounds || []).filter((w) => (w.until || 0) >= l.year).length - a.wounds;
  if (wd > 0) add('添了旧伤', 'r');

  const fav = [];
  for (const [id, p] of Object.entries(l.people || {})) {
    const d = (p.favor || 0) - (a.favor[id] || 0);
    if (d) fav.push({ d, nm: ((life.personDef(id) || {}).name) || id });
  }
  fav.sort((x, y) => Math.abs(y.d) - Math.abs(x.d));
  for (const f of fav.slice(0, 2)) add(`${f.nm} ${f.d > 0 ? '+' : '−'}${Math.abs(f.d)}`, f.d > 0 ? 'g' : 'r');

  for (const k of Object.keys(l.bag || {})) {
    if (typeof l.bag[k] !== 'number') continue;
    const d = (l.bag[k] || 0) - ((a.bag && a.bag[k]) || 0);
    if (!d) continue;
    add(`${DIFF_ITEM_NAME[k] || k} ${d > 0 ? '+' : '−'}${Math.abs(d)}`, d > 0 ? 'g' : 'r');
  }
  return out;
}
function outcomeSfx(a) {
  const l = life.ensure(state);
  const arr = l.chronicle;
  const i = a.mark ? arr.lastIndexOf(a.mark) : -1;
  const fresh = i < 0 ? arr.slice(-3) : arr.slice(i + 1);
  const kinds = fresh.map((x) => x.kind).join(' ');
  const words = fresh.map((x) => x.text || '').join(' ');
  if (life.realmIndex(state) > a.realm) return sfx('ascend', true);
  if (vitals.hpOf(state) < a.hp || /折寿|气血 −|伤了/.test(words)) return sfx('wound', true);
  if ((l.karma || 0) > a.karma || /evil/.test(kinds)) return sfx('bad', true);
  if ((l.lingshi || 0) > a.lingshi || /灵石 \+/.test(words)) return sfx('coin', true);
  if (/omen/.test(kinds) || /机缘|方子|悟 \+/.test(words)) return sfx('omen', true);
  return sfx('good', true);
}

function slotLabel(data) {
  if (!data || !data.life) return '空';
  const l = data.life;
  const realm = (life.REALMS[life.realmIndex(data)] || {}).name || '练气';
  return `第 ${l.year || 16} 年 · ${realm} · ${l.gender || '未定'}`;
}
function saveText() { return exportSaveText(state); }

function importSaveText(text) {
  const parsed = parseSaveJSON(text);
  if (parsed.error) return parsed.error;
  const data = parsed.data;
  try {
    life.ensure(data); // 老存档补全新字段，别把不完整的一世写回去
  } catch {
    return '这份存档的结构补不全，没有覆盖当前这一世。';
  }
  // 覆盖前先给当前这一世留一份自动备份；写失败就原样退回，不动主档。
  try { backupCurrentSave('before-import'); } catch { /* 备份失败不挡导入 */ }
  const w = tryWriteSave(data);
  if (!w.ok) return '写不进浏览器存储。可能是隐私模式或空间不足。';
  mergeSidecars(parsed.sidecars, data);
  return null;
}

/* 命簿首页的“最挂心”：把炉边药钱这条记忆点从事件里提到玩家眼前。
   没开过头就不剧透；开过头以后，欠着 / 还清 / 赖掉各有各的一行。 */
function memoryDebtHtml(state) {
  const l = life.ensure(state);
  const row = (kicker, cls, title, line) => `<div class="memory-debt ${cls}">
    <div class="md-kicker">${kicker}</div>
    <div class="md-title">${title}</div>
    <div class="md-line">${line}</div>
  </div>`;
  const out = [];
  const medSeen = !!(l.seen && l.seen.lg_med_open);
  const medActive = (l.ledger || []).find((e) => e && e.chain === 'med');
  const chainIds = ['lg_med_chen', 'lg_med_chen_2'];
  if (medSeen) {
    const done = chainIds.filter((id) => (l.ledgerDone || {})[id]);
    const lost = chainIds.filter((id) => (l.ledgerLost || {})[id]);
    if (medActive) {
      const left = Math.max(0, (medActive.due || l.year) - l.year);
      out.push(row('这一世最挂心', 'owing', medActive.stage >= 1 ? '陈执事的那只药盒' : '陈执事的旧账',
        medActive.stage >= 1
          ? `那只药盒还在你手上。他说过，火候太急的东西，搁久一点就稳了。${left ? `还有 ${left} 年，该给个交代。` : '今年，该给个交代。'}`
          : `一碗药钱还挂着。说好炼出一炉丹再还。${left ? `还有 ${left} 年，这事不会自己散。` : '今年，他会拿着账本来。'}`));
    } else if (done.includes('lg_med_chen_2')) {
      out.push(row('这一世最挂心', 'settled', '药钱两清', '碗钱还了，药盒也有了去处。丹房的火还旺，你经过时不必再低头。'));
    } else if (done.includes('lg_med_chen')) {
      out.push(row('这一世最挂心', 'settled', '药钱清了', '你自己炼的那炉丹，陈执事掰开看过断面。他说火候还差一点，但这是你自己炼的。'));
    } else if (lost.length) {
      out.push(row('这一世最挂心', 'lost', '没认的那笔账', '丹房那页账后来被合上了。炉火很旺，陈执事没有再抬头。'));
    } else {
      out.push(row('这一世最挂心', 'lost', '那碗药没挂账', '你没喝陈执事端来的药。后来炉火噼啪响了一下，那页纸始终空着。'));
    }
  }
  // 其余仍挂着的账，按到期先后再露两条。命簿首屏只给最要紧的，不做账本目录。
  const others = (l.ledger || [])
    .filter((e) => e && e.chain !== 'med' && !e.resolving)
    .sort((a, b) => (a.due - b.due) || (a.opened - b.opened))
    .slice(0, 2);
  for (const e of others) {
    const left = Math.max(0, (e.due || l.year) - l.year);
    const kindName = (life.LEDGER_KINDS[e.kind] || {}).name || '账';
    out.push(row('还挂着', 'owing', `${e.name || '那个人'}的那笔${kindName}`,
      `${e.note || '有一件事还没了。'}${left ? `还有 ${left} 年。` : '今年该了。'}`));
  }
  if (!out.length) return '';
  return `<div class="memory-debts">${out.join('')}</div>`;
}

function panelArchive(tab) {
  if (tab === 'save' || tab === 'settings') ARCHIVE_TAB = tab;
  const l = life.ensure(state);
  const w = life.worldSummary(state);
  const jz = life.jiaziInfo(state);
  const st = readSettings();
  const ap = readAudioPrefs();
  const slots = readSlots();
  const backups = listBackups();
  const corrupt = readCorrupt();
  const dao = life.folkOf(state, l.daoLv);
  const msg = ARCHIVE_VIEW ? `<div class="panel-text" style="color:#f2dfb2">${ARCHIVE_VIEW}</div>` : '';
  const confirmHtml = ARCHIVE_CONFIRM
    ? `<div class="panel-text" style="color:#f2dfb2;border:1px solid rgba(232,201,138,.4);padding:12px;margin:10px 0">
        ${ARCHIVE_CONFIRM === 'wipe'
          ? '确定清空这一世？账本、同行者、性别都会重来。槽位和上一世的残念会留下。'
          : ARCHIVE_CONFIRM.startsWith('bak:')
            ? `确定用自动备份 ${Number(ARCHIVE_CONFIRM.split(':')[1]) + 1} 覆盖当前这一世？当前这一世会先留一份自动备份。`
            : `确定读取槽位 ${Number(ARCHIVE_CONFIRM.split(':')[1]) + 1}？当前这一世会被覆盖。`}
      </div>
      <div class="row" style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">
        <button class="btn gold" id="ar-confirm-yes">确定</button>
        <button class="btn ghost" id="ar-confirm-no">取消</button>
      </div>`
    : '';
  const stats = `<div class="four" style="grid-template-columns:repeat(4,1fr)">
    <div class="f4"><b>年岁</b><em>${l.year}</em><span>寿元 ${l.span} · 剩 ${life.yearsLeft(state)} 年</span></div>
    <div class="f4"><b>境界</b><em>${w.realm}</em><span>道行 ${life.daoOf(state)}</span></div>
    <div class="f4"><b>性别</b><em>${l.gender || '未定'}</em><span>入场时定下，一世不改</span></div>
    <div class="f4"><b>甲子</b><em>第 ${jz.cycle + 1} 轮</em><span>${jz.open ? '潮汐开窗' : `下轮 ${jz.openAt} 岁`}</span></div>
  </div>`;
  // 回山结算：代价 + 新伤 + 带回（回声/残式/信物）+ 落账那一行。
  // 带回只列具体带回了什么；加几点的数字由下面「落账」那句自己说，别写两遍。
  const ds = l.dungeon && l.dungeon.lastSettle;
  const lootNames = ds
    ? (ds.echoNames && ds.echoNames.length ? ds.echoNames : (ds.echoes || []).map((id) => life.dungeonEchoName(id)))
    : [];
  const settleLoot = lootNames.length
    ? lootNames.join('、')
    : ds && ds.intent > 0
      ? `剑意 +${ds.intent}`
      : '';
  const hurtLeft = ds && ds.injury
    ? Math.max(1, (Number(ds.injury.at) || 0) + (Number(ds.injury.years) || 0) - l.year)
    : 0;
  const dungeonHtml = ds
    ? `<div class="chron dg-settle">
        <div class="chron-row"><span class="cy">代价</span><span class="ct">${ds.cost ? `年份 −${ds.cost} 年` : '年份未记'}</span></div>
        <div class="chron-row"><span class="cy">新伤</span><span class="ct">${ds.injury ? `剑伤 · 还要拖 ${hurtLeft} 年` : '没添新伤'}</span></div>
        <div class="chron-row"><span class="cy">带回</span><span class="ct">${settleLoot || '只有一身尘土'}</span></div>
        <div class="chron-row"><span class="cy">落账</span><span class="ct">${ds.line || '—'}</span></div>
      </div>`
    : '<div class="panel-text" style="opacity:.5">这一世还没从剑狱回来过。回山时，这一页会自己写下代价与带回的东西。</div>';
  // 命簿长列表：默认只露最近六行，旧账按页翻，每页六行。
  const ledgerAll = l.chronicle || [];
  const ledgerPages = Math.max(1, Math.ceil(ledgerAll.length / 6));
  LEDGER_PAGE = Math.min(Math.max(0, LEDGER_PAGE), ledgerPages - 1);
  const ledgerEnd = ledgerAll.length - LEDGER_PAGE * 6;
  const recentLedger = ledgerAll.slice(Math.max(0, ledgerEnd - 6), ledgerEnd).reverse();
  // 转世继承：上一世走过剑狱的话，命簿首屏留一行记认（印记只记着，不算战力）。
  const pd = l.lineageDungeon;
  const pm = l.lineageMarks || {};
  const prevDungeon = pd && (Number(pd.runs) > 0 || Number(pd.deepest) > 0 || Number(pm.sword) > 0)
    ? `<div class="bio-sec">前世 · 剑狱</div>
      <div class="chron">
        <div class="chron-row"><span class="cy">趟数</span><span class="ct">${Number(pd.runs) || 0} 趟</span></div>
        <div class="chron-row"><span class="cy">最深</span><span class="ct">第 ${Number(pd.deepest) || 0} 层${pd.cleared ? ' · 曾破剑灵' : ''}</span></div>
        <div class="chron-row"><span class="cy">印记</span><span class="ct">剑狱 ${Math.min(6, Number(pm.sword) || 0)}/6（只作记认，不折战力）</span></div>
      </div>`
    : '';
  // 前世账（K-09）：上一世的收场与没清完的账，随遗泽留在命簿首屏。
  const lg = l.lineage || {};
  const pe = lg.ending;
  const pl = lg.ledger;
  const prevLedger = pe || pl
    ? `<div class="bio-sec">前世 · 收场与账</div>
      <div class="chron">
        ${pe ? `<div class="chron-row"><span class="cy">收场</span><span class="ct">${pe.title || pe.key}${lg.from && lg.from.year ? ` · ${life.numCn(lg.from.year)}岁` : ''}</span></div>` : ''}
        ${pl ? `<div class="chron-row"><span class="cy">账</span><span class="ct">${pl.due ? `带走 ${pl.due} 笔${pl.names && pl.names.length ? `（${pl.names.join('、')}）` : ''}` : '没有带走没清的账'}${pl.done ? ` · 清过 ${pl.done} 笔` : ''}${pl.lost && (pl.lost.refused || pl.lost.lapsed) ? ` · 推掉 ${pl.lost.refused || 0}、过期 ${pl.lost.lapsed || 0}` : ''}</span></div>` : ''}
        ${lg.karma ? `<div class="chron-row"><span class="cy">业</span><span class="ct">${lg.karma}</span></div>` : ''}
      </div>`
    : '';
  // 刚回山的那一行：结算年份就是今年时，把账页里对应的那句标出来。
  // 只认文本，不认位置——同一年里还可能又添了别的行。
  const settleLine = l.dungeon && l.dungeon.lastSettle && Number(l.dungeon.lastSettle.year) === Number(l.year)
    ? l.dungeon.lastSettle.line
    : '';
  const ltagOf = (k) => (k === 'evil' ? ' red' : k === 'bond' ? ' jade' : '');
  const ledgerHtml = recentLedger.length
    ? `<div class="lx-sheet lx-ledger">
        <div class="lx-sheet-head">
          <div>
            <h3 class="lx-sheet-title">${LEDGER_PAGE === 0 ? '最近六行' : `旧账 · 第 ${LEDGER_PAGE + 1} 页`}</h3>
            <span class="lx-sheet-sub">录至 ${life.numCn(l.year)}岁 · 共 ${ledgerAll.length} 行 · 第 ${LEDGER_PAGE + 1} / ${ledgerPages} 页${settleLine ? ' · 回山新录' : ''}</span>
          </div>
          <div class="lx-seal">簿</div>
        </div>
        ${recentLedger
          .map((c) => {
            const fresh = !!settleLine && c.text === settleLine && Number(c.year) === Number(l.year);
            return `<div class="lx-entry${fresh ? ' new' : ''} lx-entry-in">
          <span class="lx-entry-year">${life.numCn(c.year)}岁</span>
          <p>${c.text}<span class="lx-tag${ltagOf(c.kind)}">${(life.KIND[c.kind] || {}).name || ''}</span>${fresh ? '<span class="lx-tag red">回山</span>' : ''}</p>
        </div>`;
          })
          .join('')}
        ${ledgerPages > 1
          ? `<div class="row" style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:center;margin-top:10px">
              <button class="btn ghost" data-ledger-page="${LEDGER_PAGE + 1}" ${LEDGER_PAGE >= ledgerPages - 1 ? 'disabled' : ''}>更早六行</button>
              ${LEDGER_PAGE > 0 ? '<button class="btn gold" data-ledger-page="0">回到最近六行</button>' : ''}
              <button class="btn ghost" data-ledger-page="${LEDGER_PAGE - 1}" ${LEDGER_PAGE <= 0 ? 'disabled' : ''}>更近六行</button>
            </div>`
          : ''}
      </div>`
    : '<div class="panel-text" style="opacity:.45">账本还是空的。</div>';
  // 三条账的统一出口：已录之事 / 因果 / 心事。分面板保留，命簿首屏先给总数与入口。
  const ledgerSum = life.ledgerSummary(state);
  const ledgerMood = life.ledgerMood(state);
  const ledgerMoodPct = Math.round(ledgerMood.delta * 100);
  const mindOpenN = (l.mind || []).length;
  const ledgerOverview = `
    <div class="bio-sec">三条出口 · 已录 / 因果 / 心事</div>
    <div class="craft-row"><div>
      <b>${w7Icon('res-scroll', 15)} 已录 · ${l.chronicle.length} 行</b><span>走过、选过、带回过什么，按年落在这里</span>
    </div></div>
    <div class="craft-row"><div>
      <b>${w7LedgerIcon('debt', 15)} 因果账 · ${ledgerSum.n} 条${ledgerSum.dueN ? ` · 到期 ${ledgerSum.dueN}` : ''}</b><span>欠、恩、仇、约；能提前了结，也能推掉——问心 ${ledgerMoodPct >= 0 ? '+' : ''}${ledgerMoodPct}%（计入渡劫）</span>
    </div><button class="btn ghost" data-ledger-jump="ledger">展开因果</button></div>
    <div class="craft-row"><div>
      <b>${w7FateIcon('danxin', 15)} 心事 · ${mindOpenN} 件</b><span>答应过、没来得及做、放不下的事</span>
    </div><button class="btn ghost" data-ledger-jump="mind">展开心事</button></div>`;
  const threads = life.openThreads(state);
  const threadsHtml = threads.length
    ? threads.map((t) => `<div class="thread${t.wait ? ' waiting' : ''}">
        <div class="thr-main"><b>${t.title}</b><span>${t.sub}</span></div>
        <em class="thr-yr">${t.years > 0 ? `等了 ${t.years} 年` : '今年'}</em>
      </div>`).join('')
    : `<div class="panel-text" style="opacity:.5">这一世还没有挂心的事。你在山门里还只是个无名的人。</div>`;
  const backupBytes = backups.reduce((n, b) => n + b.bytes, 0);
  const usedKb = Math.round((JSON.stringify(readSlots()).length + JSON.stringify(state).length + backupBytes) / 1024);
  /* 不到 1 KB 的备份别写成「0 KB」，看着像没存上 */
  const sizeText = (n) => {
    const v = Math.max(0, Number(n) || 0);
    return v < 1024 ? `${v} B` : `${Math.round(v / 1024)} KB`;
  };
  const people = `<div class="panel-text">本世难度 ${w.diffName} · 同行者 ${w.folk} 人 · 道侣 ${dao ? dao.name : '无'} · 坐骑 ${w.mount ? w.mount.name : '无'} · 账本 ${l.chronicle.length} 行</div>
    <div class="panel-text" style="opacity:.45">存档、${SLOT_COUNT} 个槽位与自动备份约占 ${usedKb} KB（浏览器一般给 5 MB）。存满了就删旧槽位/备份或改用文件导出。</div>`;
  const slotHtml = slots.map((s, i) => `<div class="craft-row"><div>
      <b>槽位 ${i + 1} · ${s ? s.label : '空'}</b>
      <span>${s ? new Date(s.at).toLocaleString('zh-CN') : '还没存过'}</span>
    </div><div style="display:flex;gap:6px;flex-wrap:wrap">
      <button class="btn ghost" data-slot-save="${i}">${s ? '覆盖' : '存入'}</button>
      ${s ? `<button class="btn ghost" data-slot-load="${i}">读取</button><button class="btn ghost" data-slot-del="${i}">删除</button>` : ''}
    </div></div>`).join('');
  const backupHtml = backups.length
    ? backups.map((b, i) => `<div class="craft-row"><div>
        <b>备份 ${i + 1} · ${b.label}</b>
        <span>${new Date(b.at).toLocaleString('zh-CN')} · ${b.reason === 'auto' ? '自动' : b.reason} · ${sizeText(b.bytes)}</span>
      </div><div style="display:flex;gap:6px;flex-wrap:wrap">
        <button class="btn ghost" data-bak-load="${i}">恢复</button>
        <button class="btn ghost" data-bak-del="${i}">删除</button>
      </div></div>`).join('')
    : '<div class="panel-text" style="opacity:.45">还没有自动备份。落笔后最多每 60 秒留一份，最多 3 份。</div>';
  const corruptHtml = corrupt
    ? `<div class="craft-row"><div>
        <b>损坏留底 · ${new Date(corrupt.at).toLocaleString('zh-CN')}</b>
        <span>${sizeText(Number(corrupt.bytes) || corrupt.raw.length)} · 打不开的原文，留给你导出排查</span>
      </div><div style="display:flex;gap:6px;flex-wrap:wrap">
        <button class="btn ghost" data-corrupt-download="1">下载</button>
        <button class="btn ghost" data-corrupt-del="1">丢弃</button>
      </div></div>`
    : '';
  const settingsHtml = [
    { k: 'skipIntro', name: '跳过入场视频', note: '性别仍会在进门时选；只省掉两段视频' },
    { k: 'sound', name: '音效', note: '面板、结算、穿雾的合成音，不加载外部素材' },
    { k: 'bgm', name: '背景音乐', note: '古风配乐垫在底下；斗法换战斗曲，大限放结束语' },
    { k: 'voiceNarration', name: '旁白配音', note: '入场时把旁白念出来（用系统语音，低沉）' },
  ].map((o) => `<div class="craft-row"><div>
      <b>${o.name}</b><span>${o.note}</span>
    </div><button class="btn ${st[o.k] ? 'gold' : 'ghost'}" data-setting="${o.k}">${st[o.k] ? '开' : '关'}</button></div>`).join('');
  const PICK_NAMES = bgm.TRACK_LABELS || ['山门', '案上灯（主游戏）', '后山灯火', '渡劫'];
  const pickName = (p) => (p === 'random' || p === undefined ? '自动（按场景）' : PICK_NAMES[Number(p)] || '自动');
  const bgmPickHtml = `<div class="craft-row"><div>
      <b>背景音乐 · ${pickName(st.bgmPick)}</b><span>按场景自动切换（山门/主游戏/后山/渡劫·结局）；「换一首」可临时指定</span>
    </div><button class="btn ghost" data-bgmpick="1">换一首</button></div>`;
  const soundHtml = `
    <div class="craft-row"><div>
      <b>总音量 · ${st.volume}%</b><span>音乐和音效一起调；移动端最高限幅 70%（安全音量）</span>
    </div><button class="btn ghost" data-volume="volume">调总音量</button></div>
    <div class="craft-row"><div>
      <b>音乐音量 · ${st.musicVolume}%</b><span>日常曲、战斗曲与结束语</span>
    </div><button class="btn ghost" data-volume="musicVolume">调音乐</button></div>
    <div class="craft-row" style="display:block">
      <div><b>音效音量 · <span id="ar-sfx-val">${ap.volume}%</span></b><span>真音效（24 类，默认）/ 经典合成可切；独立存 lingxu.audio.v1，默认 60</span></div>
      <div class="ar-audio-row">
        <input class="set-range" id="ar-sfx-volume" type="range" min="0" max="100" step="1" value="${ap.volume}" />
        <div class="ar-audio-btns">
          <button class="btn ${ap.muted ? 'gold' : 'ghost'}" data-audio-mute="1">静音 · ${ap.muted ? '开' : '关'}</button>
          <button class="btn ${ap.mode === 'classic' ? 'ghost' : 'gold'}" data-audio-mode="1">${ap.mode === 'classic' ? '音效：经典合成' : '音效：真音效'}</button>
          <button class="btn ghost" id="ar-test">试听</button>
        </div>
      </div>
    </div>`;
  const qualityHtml = `<div class="craft-row"><div>
      <b>画质 · ${QUALITY_NAMES[st.quality || 'auto']}</b><span>自动跟随帧率；低档关掉大部分界面动效</span>
    </div><div style="display:flex;gap:6px;flex-wrap:wrap">${Object.keys(QUALITY_NAMES)
      .map((k) => `<button class="btn ${(st.quality || 'auto') === k ? 'gold' : 'ghost'}" data-quality="${k}">${QUALITY_NAMES[k]}</button>`)
      .join('')}</div></div>`;
  const keysHtml = `<div class="craft-row"><div>
      <b>按键</b><span>1–9 选项（可重绑） · ↑↓ 移动 · N 静修一年 · Enter 确认 / 空格 推进 · 斗法：1–技能 / 空格 剑击 · Esc 一定收面板</span>
    </div></div>`;
  // K-28：字号三档（标准 / 大 / 特大）+ 高对比度 + 减少动效 + 主要操作与数字选卡可重绑
  const tsName = textScaleName(st.textScale);
  const textScaleHtml = `<div class="craft-row"><div>
      <b>字号 · ${tsName}</b><span>标准 17px / 大 19.6px / 特大 22.4px；只换字，不动布局</span>
    </div><div style="display:flex;gap:6px;flex-wrap:wrap">${TEXT_SCALES
      .map((s) => `<button class="btn ${st.textScale === s.id ? 'gold' : 'ghost'}" data-tscale="${s.id}">${s.name}</button>`)
      .join('')}</div></div>`;
  const contrastHtml = `<div class="craft-row"><div>
      <b>高对比度 · ${st.highContrast ? '开' : '关'}</b><span>正文纯白、面板纯黑、按钮描边加亮；只换颜色，不动布局</span>
    </div><button class="btn ${st.highContrast ? 'gold' : 'ghost'}" data-contrast-toggle="1">${st.highContrast ? '开' : '关'}</button></div>`;
  const motionHtml = `<div class="craft-row"><div>
      <b>减少动效 · ${st.reduceMotion ? '开' : '关'}</b><span>热点浮现、卡片落入、呼吸光、过场淡入全部停掉，仅留换图本身；音效同时压低到 60%</span>
    </div><button class="btn ${st.reduceMotion ? 'gold' : 'ghost'}" data-motion-toggle="1">${st.reduceMotion ? '开' : '关'}</button></div>`;
  const flashHtml = `<div class="craft-row"><div>
      <b>破境闪白 · ${st.flash === false ? '关' : '开'}</b><span>关掉后破境演出不再闪白；减少动效 / 低画质也会自动跳过闪白</span>
    </div><button class="btn ${st.flash === false ? 'ghost' : 'gold'}" data-flash-toggle="1">${st.flash === false ? '关' : '开'}</button></div>`;
  const km = readKeymap();
  const dk = readDigitKeys() || DEFAULT_DIGITS;
  const keymapHtml = `<div class="bio-sec">键位 · 主要操作</div>
    <div class="panel-text" style="opacity:.6">点右边那枚键，再按一个新键。N 静修、方向键与 Tab 留给系统；Esc 始终能收面板。</div>
    ${KEY_ACTIONS.map((a) => `<div class="craft-row"><div>
      <b>${a.name}</b><span>默认 ${keyName(a.def)}</span>
    </div><button class="btn ghost" data-kbind="${a.id}">${keyName(km[a.id])}</button></div>`).join('')}
    <button class="btn ghost" data-kreset="1">恢复默认键位</button>
    <div class="bio-sec">键位 · 数字选卡</div>
    <div class="panel-text" style="opacity:.6">默认主键盘 1–9 与小键盘 1–9 都能选；改了一颗，就按你改的这一组来，最多 ${DIGIT_COUNT} 颗。</div>
    <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px">
      ${dk.map((code, i) => `<button class="btn ghost" data-dbind="${i}">${i + 1} · ${keyName(code)}</button>`).join('')}
    </div>
    <button class="btn ghost" data-dreset="1">数字键恢复 1–9</button>`;
  const diffHtml = `<div class="bio-sec">难度 · 下一世生效</div>
    <div class="panel-text" style="opacity:.5">本世是「${w.diffName}」。改了不会立刻改寿元，免得临渡劫前换简单。</div>
    ${life.DIFFICULTIES.map((d) => `<div class="craft-row"><div>
      <b>${d.name}${st.difficulty === d.k ? ' · 下一世' : ''}</b><span>${d.note}</span>
    </div><button class="btn ${st.difficulty === d.k ? 'gold' : 'ghost'}" data-diff="${d.k}">选</button></div>`).join('')}`;
  const linkHtml = `<div class="bio-sec">云存档 · 存档链接</div>
    <div class="panel-text">项目没有后端和账号，所以做成一个链接：整份存档压进 URL，发给别人或换台设备打开就能接着这一世走。不会往任何服务器上传。</div>
    <button class="btn ghost" id="ar-link">生成并复制存档链接</button>`;
  const evPool = life.EVENTS || [];
  const seenIds = Object.keys(l.seen || {}).filter((id) => evPool.some((e) => e.id === id));
  const evTotal = evPool.length || 1;
  const codexClaimed = l.codexClaim || 0;
  const codexReached = Math.floor(seenIds.length / 10);
  const codexGain = codexReached - codexClaimed;
  const codex = `
    <div class="panel-text">已收集 <b>${seenIds.length}</b> / ${evTotal} 张（见过的会留在册子里，隔 8 年还能再撞见）</div>
    <div class="bar"><span>图鉴</span><i><b style="width:${Math.min(100, (seenIds.length / evTotal) * 100)}%"></b></i><em>${seenIds.length}</em></div>
    ${codexGain > 0
      ? `<button class="btn gold" id="ar-codex">领取图鉴奖励 · 悟 +${codexGain}</button>`
      : `<div class="panel-text" style="opacity:.48">每集满 10 张可领 1 点悟（已领 ${codexClaimed} 次）</div>`}`;

  const tabs = `<div class="tabs">
      <button class="tab ${ARCHIVE_TAB === 'save' ? 'on' : ''}" data-atab="save">命簿</button>
      <button class="tab ${ARCHIVE_TAB === 'settings' ? 'on' : ''}" data-atab="settings">设置</button>
    </div>`;
  const nextDue = ledgerSum.next;
  const dueLine = nextDue
    ? `${nextDue.name} · ${l.year >= nextDue.due ? '今年该了' : `还有 ${nextDue.due - l.year} 年`}`
    : '眼下没有催着要还的账';
  const wishLine = threads.length ? threads[0].title : '没有挂心的事';
  const archiveHero = `
    <div class="archive-hero">
      <div class="ah-kicker">命簿 · ${life.numCn(l.year)}岁</div>
      <div class="ah-title">这一世，还欠着什么</div>
      <div class="ah-sub">${w.realm} · 余寿 ${life.yearsLeft(state)} 年 · 已录 ${l.chronicle.length} 行</div>
      <div class="ah-lines">
        <div class="ah-row"><b>最近要到期</b><span>${dueLine}</span></div>
        <div class="ah-row"><b>还悬着的心事</b><span>${wishLine}</span></div>
      </div>
      ${memoryDebtHtml(state)}
    </div>`;
  const saveBody = `
    ${archiveHero}
    <div class="archive-quick">${stats}</div>
    ${prevDungeon}
    ${prevLedger}
    <div class="bio-sec">剑狱 · 回山</div>
    ${dungeonHtml}
    ${ledgerOverview}
    ${ledgerHtml}
    <div class="bio-sec">未了的事${threads.length ? ' · ' + threads.length + ' 件' : ''}</div>
    ${threads.length ? '<div class="panel-text" style="opacity:.45">你做过的事里，还悬着的都在这儿。往后几年，它们会自己找上门来——年岁越大，来得越快。</div>' : ''}
    ${threadsHtml}
    <div class="bio-sec">奇遇图鉴</div>
    ${codex}
    ${people}
    <div class="bio-sec">存档槽位</div>
    <div class="panel-text">一世一份存档，但你可以把某一世留在槽位里，随时回来。导出的是纯 JSON，换台机器也能接着走。</div>
    ${slotHtml}
    <div class="bio-sec">自动备份 · 最近 ${backups.length}/${BACKUP_MAX}</div>
    <div class="panel-text">主档读不出来时，开场会先试自动备份，再试槽位。备份上限 3 份，不会无限长。</div>
    ${backupHtml}
    ${corruptHtml}
    <div class="bio-sec">导出与导入</div>
    <div class="row" style="display:flex;gap:8px;flex-wrap:wrap">
      <button class="btn ghost" id="ar-download">下载 .json</button>
      <button class="btn ghost" id="ar-copy">复制到剪贴板</button>
      <label class="btn ghost" style="cursor:pointer">从文件导入
        <input type="file" id="ar-file" accept=".json,application/json" style="display:none">
      </label>
    </div>
    <div class="panel-text" style="opacity:.5;margin-top:10px">也可以把存档 JSON 粘在下面：</div>
    <textarea id="ar-text" rows="3" placeholder="粘贴存档 JSON" style="width:100%;box-sizing:border-box;background:rgba(6,9,14,.7);color:#f2e6c9;border:1px solid rgba(216,184,119,.32);padding:10px;font-family:inherit;font-size:12px"></textarea>
    <button class="btn ghost" id="ar-import" style="margin-top:8px">导入这段 JSON</button>
    ${linkHtml}
    <div class="bio-sec">清空</div>
    <div class="panel-text" style="opacity:.5">清掉这一世，重新测灵根、重新遇人。槽位和上一世的残念会留下。</div>
    <button class="btn ghost" id="ar-wipe">重入轮回（清空存档）</button>`;
  const settingsBody = `
    ${textScaleHtml}
    ${contrastHtml}
    ${motionHtml}
    ${flashHtml}
    ${settingsHtml}
    ${bgmPickHtml}
    ${soundHtml}
    ${qualityHtml}
    ${keymapHtml}
    ${keysHtml}
    <div class="bio-sec">诊断与日志</div>
    <div class="panel-text" style="opacity:.6">本机内存里记着最近 ${diagSummary().max} 条错误（错误 ${diagSummary().counts.error} · Promise ${diagSummary().counts.rejection} · console ${diagSummary().counts.console} · 资源 ${diagSummary().counts.resource}），不写存档、不上传。</div>
    <div class="row" style="display:flex;gap:8px;flex-wrap:wrap;margin:8px 0 12px">
      <button class="btn ghost" data-diag-open>打开诊断</button>
      <button class="btn ghost" data-diag-export>导出日志</button>
      <button class="btn ghost" data-diag-clear>清空</button>
    </div>
    <div class="panel-text" style="opacity:.42">设置在山门入场与舆图之间共用，改完即时生效，也存在本机这一份设置里。</div>
    ${diffHtml}
    <div class="bio-sec">说明</div>
    <div class="panel-text" style="opacity:.55">网页版 ${LEGAL_CONFIG.version} · 制作：${LEGAL_CONFIG.maker}。没有账号，不采集个人信息，不投广告；命簿、设置与图鉴/成就等记录只写在本机浏览器。想换台机器接着走，用上面「下载 .json」带走这一世，在新机器上「从文件导入」。</div>
    ${legalSettingsHtml()}`;
  return `<style>
      /* 504px 这类窄屏：回山四行结算不挤成一条，标签单列、正文整段换行 */
      @media (max-width: 560px) {
        .dg-settle .chron-row { display: grid; grid-template-columns: 2.6em minmax(0, 1fr); column-gap: 10px; row-gap: 2px; align-items: start; }
        .dg-settle .chron-row .cy { opacity: .55; padding-top: 1px; }
        .dg-settle .chron-row .ct { white-space: normal; word-break: break-word; overflow-wrap: anywhere; line-height: 1.75; }
      }
    </style>
    <div class="panel-title">命簿 · ${ARCHIVE_TAB === 'settings' ? '设置' : `第 ${l.year} 年`}</div>
    ${msg}
    ${confirmHtml}
    ${tabs}
    ${ARCHIVE_TAB === 'settings' ? settingsBody : saveBody}
    <button class="btn ghost" data-close>收起（Esc）</button>`;
}

/* ------------------------------- G-05 · 命格 -------------------------------
 * 命格在三个地方可见：开局三选一浮层、命簿人物页的「命格」行、图鉴末尾单列。
 * 状态机与联动在 src/fates.js；这里只管画与点。 */
const FATE_PANEL = { pick: '' };
function fateEsc(s) {
  return String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

function fateCardHtml(def, opts = {}) {
  if (!def) return '';
  const cls = ['fate-card', opts.selected ? 'on' : '', def.tier === 'rare' ? 'rare' : '', opts.compact ? 'compact' : ''].filter(Boolean).join(' ');
  const body = `
    <span class="fc-glyph">${w7FateIcon(def.id, 20)}</span>
    <span class="fc-head"><b>${fateEsc(def.name)}</b>${def.recommended ? '<i class="fc-rec">推荐</i>' : ''}${def.tier === 'rare' ? '<i class="fc-rare">传承</i>' : ''}${opts.badge ? `<i class="fc-badge">${fateEsc(opts.badge)}</i>` : ''}</span>
    <span class="fc-line">${fateEsc(def.line || '')}</span>
    <span class="fc-good"><em>长</em><b>${fateEsc(def.good.title)}</b>${fateEsc(def.good.text)}</span>
    <span class="fc-bad"><em>缺</em><b>${fateEsc(def.bad.title)}</b>${fateEsc(def.bad.text)}</span>`;
  if (opts.noPick) return `<div class="${cls}">${body}</div>`;
  return `<button type="button" class="${cls}" data-fate-pick="${def.id}">${body}</button>`;
}

function fateGalleryHtml(state) {
  const l = life.ensure(state);
  return `<div class="fate-gallery">${life.FATE_ORDER.map((id) => {
    const d = life.FATES[id];
    const seen = life.fates.seenCount(state, id);
    const cur = l.fateCard === id;
    const ui = life.fates.unlockInfo(state, id);
    return `<div class="fate-gitem${cur ? ' on' : ''}${ui.rare && !ui.unlocked ? ' locked' : ''}">
      <span class="fg-glyph">${w7FateIcon(id, 15)}</span>
      <span class="fg-main"><b>${fateEsc(d.name)}</b><em>${cur ? '这一世' : seen ? `见过 ${seen} 次` : '未见过'}${d.tier === 'rare' ? (ui.unlocked ? ' · 已解锁' : ' · 传承命格') : ''}</em></span>
      ${ui.rare && !ui.unlocked ? `<button class="btn ghost" type="button" data-fate-unlock="${id}" ${ui.can ? '' : 'disabled'}>${ui.can ? `解锁（${ui.cost} 点）` : '传承点不足'}</button>` : ''}
    </div>`;
  }).join('')}</div>`;
}

function panelFate() {
  const l = life.ensure(state);
  const sum = life.fates.summary(state);
  const def = sum.fate;
  const offers = def ? [] : life.fates.offers(state).map((f) => f.id);
  if (!def && (!FATE_PANEL.pick || !offers.includes(FATE_PANEL.pick))) {
    FATE_PANEL.pick = offers.includes(life.FATE_RECOMMEND) ? life.FATE_RECOMMEND : (offers[0] || '');
  }
  const bank = sum.bank || 0;
  const head = `<div class="panel-title">命格<span>一世一格 · 开局三选一 · 传承点 ${bank}</span></div>`;
  const intro = `<div class="panel-text">命格不是称号：它改开局底子、改事件权重，在事件卡上多出一条只有你走得通的「命格抉择」，并接进斗法、丹道、后山寻物、账本与结局。每一张都是一长一短。</div>`;
  if (!def) {
    const cards = offers.map((id) => fateCardHtml(life.FATES[id], {
      selected: FATE_PANEL.pick === id,
      badge: id === life.FATE_RECOMMEND && sum.firstLife ? '首世推荐' : '',
    })).join('');
    return `${head}${intro}
      <div class="fate-offer-head"><b>${sum.firstLife ? '第一世 · 三张里挑一张（不强制）' : '这一世 · 三选一'}</b><span>${bank > 0 ? `可用传承点 ${bank} · 刷新扣 ${life.FATE_RULES.rerollCost} 点` : '传承点：活过 25 岁 / 金丹 / 有收场，下一世带来'}</span></div>
      <div class="fate-grid">${cards}</div>
      <div class="fate-actions">
        <button class="btn gold" type="button" data-fate-confirm ${FATE_PANEL.pick ? '' : 'disabled'}>定下这个命格</button>
        <button class="btn ghost" type="button" data-fate-reroll ${bank >= life.FATE_RULES.rerollCost ? '' : 'disabled'}>换三张（−${life.FATE_RULES.rerollCost} 传承点）</button>
        <button class="btn ghost" type="button" data-fate-skip>先不选，按常人走</button>
      </div>
      <div class="panel-text" style="opacity:.5">不选也能玩：没有命格 = 原版数值。定了这一世不改；命格会记进命簿与图鉴。</div>
      <button class="btn ghost" data-close>收起（Esc）</button>`;
  }
  const acts = sum.acts || {};
  const actBits = [];
  if (acts.choice) actBits.push(`命格抉择 ${acts.choice} 次`);
  return `${head}${intro}
    <div class="fate-current">${fateCardHtml(def, { noPick: true, selected: true, badge: '这一世' })}</div>
    <div class="panel-text" style="opacity:.66">定于第 ${l.fatePickedAt || l.year} 年 · 这一世不改 · ${actBits.length ? actBits.join(' · ') : '还没在事件里用过命格抉择'}</div>
    <div class="panel-text" style="opacity:.5">传承点 ${bank} · 这一世已花 ${sum.spent} · 这一世结束后可得 ${sum.earnedThisLife} 点（活过 25 岁 / 金丹 / 有收场）</div>
    <div class="bio-sec">命格名录（${life.FATE_ORDER.length}）<span class="bio-sec-note">传承命格要用传承点解锁；解锁后从下一世起会出现在三张里</span></div>
    ${fateGalleryHtml(state)}
    <button class="btn ghost" data-close>收起（Esc）</button>`;
}

function bindFate() {
  panelRoot.querySelectorAll('[data-fate-pick]').forEach((b) => b.addEventListener('click', () => {
    if (life.fates.current(state)) return;
    FATE_PANEL.pick = b.dataset.fatePick;
    openPanel('fate');
  }));
  panelRoot.querySelector('[data-fate-confirm]')?.addEventListener('click', () => {
    const id = FATE_PANEL.pick;
    if (!id) return;
    const r = life.fates.chooseFate(state, id);
    if (!r.ok) { toast(r.why || '没定下来。'); return; }
    FATE_PANEL.pick = '';
    save();
    syncHud();
    sfx('seal', true);
    toast(`命格已定 · ${r.fate.name}`);
    openPanel('fate');
  });
  panelRoot.querySelector('[data-fate-reroll]')?.addEventListener('click', () => {
    const r = life.fates.rollFates(state, { reroll: true });
    if (!r.ok) { toast(r.why || '刷新不了。'); return; }
    save();
    syncHud();
    FATE_PANEL.pick = '';
    toast('三张命格换过了。');
    openPanel('fate');
  });
  panelRoot.querySelector('[data-fate-skip]')?.addEventListener('click', () => {
    life.fates.skipFate(state);
    save();
    syncHud();
    toast('命格未定，往后可在命簿里再选。');
    closePanel();
  });
  panelRoot.querySelectorAll('[data-fate-unlock]').forEach((b) => b.addEventListener('click', () => {
    const r = life.fates.unlockFate(state, b.dataset.fateUnlock);
    toast(r.ok ? `已解锁「${r.fate.name}」。` : (r.why || '解锁不了。'));
    if (r.ok) { save(); syncHud(); }
    openPanel('fate');
  }));
}

function fateDetailHtml(id) {
  const d = life.FATES[id];
  if (!d) return '';
  const seen = life.fates.seenCount(state, id);
  const ui = life.fates.unlockInfo(state, id);
  return `<div class="cx-d-head"><b>${w7FateIcon(id, 16)}${fateEsc(d.name)}</b><em>${seen ? `已见 · ${seen} 次` : '未见过'}</em></div>
    <div class="cx-d-sub">${d.tier === 'rare' ? '传承命格' : '常命'} · ${fateEsc(d.line || '')}</div>
    <div class="cx-d-desc"><b>长</b> ${fateEsc(d.good.title)}：${fateEsc(d.good.text)}<br><b>缺</b> ${fateEsc(d.bad.title)}：${fateEsc(d.bad.text)}</div>
    <div class="cx-d-src">来源：G-05 命格 · ${ui.rare ? (ui.unlocked ? '已用传承点解锁' : `传承点 ${ui.cost} 解锁`) : '开局三选一'}${d.endingLine ? `<br>结局落款：${fateEsc(d.endingLine)}` : ''}</div>`;
}

function fateCodexSection() {
  const l = life.ensure(state);
  const sum = life.fates.summary(state);
  const got = Object.keys(sum.seen || {}).length;
  const items = life.FATE_ORDER.map((id) => {
    const d = life.FATES[id];
    const seen = life.fates.seenCount(state, id);
    const cur = l.fateCard === id;
    return `<button type="button" class="cx-item${seen ? ' on' : ''}" data-fate-detail="${id}" title="${fateEsc(d.line)}">${w7FateIcon(id, 13)}${fateEsc(d.name)}${cur ? ' · 今世' : ''}</button>`;
  }).join('');
  return `<div class="cx-group-title">命格 · 十四项单列 <span>G-05 · 已见 ${got} / ${life.FATE_ORDER.length} · 不计入旧册 244 / 去重 190</span></div>
    <details class="cx-sec" data-cx-sec="fates" open>
      <summary>${w7Icon('fate-qingzhong', 16)}<b>命格</b><span>一世一格：一长一短，真改抉择与结算</span><em>${got} / ${life.FATE_ORDER.length}</em></summary>
      <div class="cx-cbar" role="img" aria-label="命格进度 ${got} / ${life.FATE_ORDER.length}"><i style="width:${Math.round((got / life.FATE_ORDER.length) * 100)}%"></i></div>
      <div class="cx-grid">${items}</div>
      <div class="row" style="margin-top:8px"><button class="btn ghost" type="button" data-open-fate>打开命格页</button></div>
    </details>`;
}

/* G-07：十二结局图鉴（已见 / 未见 + 这一条的达成路径）。
   数据只读 codex 已解锁的 endings 与 life.ENDING_GUIDE，不改百册旧册结构。 */
function endingCodexSection() {
  const got = life.ENDING_ORDER.filter((k) => codex.unlocked(state, 'endings', k)).length;
  const defs = {};
  for (const it of codex.CATS.endings.items) defs[it.id] = it;
  const cards = life.ENDING_ORDER.map((key) => {
    const g = life.ENDING_GUIDE[key] || { name: key, path: '' };
    const it = defs[key] || {};
    const tale = life.ENDING_TALES && life.ENDING_TALES[key];
    const verdict = tale && tale.verdicts && tale.verdicts[0];
    const seen = codex.unlocked(state, 'endings', key);
    const hint = it.hint || g.path || '';
    return `<div class="end-cx-item${seen ? ' on' : ''}">
      <div class="end-cx-head"><b>${fateEsc(g.name)}</b><span class="end-cx-badge">${seen ? '已见' : '未见'}</span></div>
      <em>${seen ? fateEsc(it.desc || g.path) : `线索：${fateEsc(hint)}`}</em>
      ${seen && verdict ? `<span class="end-cx-verdict">判词：${fateEsc(verdict)}</span>` : ''}
      ${seen ? `<span class="end-cx-path">达成：${fateEsc(hint)}</span>` : ''}
    </div>`;
  }).join('');
  return `<div class="cx-group-title">结局 · 十二类 <span>G-07 · 与旧册「结局」同一组 ${life.ENDING_ORDER.length} 项 · 已见 ${got} / ${life.ENDING_ORDER.length}</span></div>
    <div class="end-cx-grid">${cards}</div>`;
}

function panelCodex() {
  codex.observe(state);
  return `${codex.panelHtml(state)}${endingCodexSection()}${fateCodexSection()}`;
}

/* 诊断面板（K-15）：只读本机内存里的错误缓冲，不写存档。 */
function panelDiag() {
  const esc = (x) => String(x == null ? '' : x).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const s = diagSummary();
  const rows = diagEntries().slice(-24).reverse();
  const list = rows.length
    ? rows.map((r) => `<div class="diag-row"><span class="diag-kind ${r.kind}">${r.kind}</span><span class="diag-time">${r.t}</span><span class="diag-msg">${esc(r.msg)}${r.src ? `<br><span class="diag-src">${esc(r.src)}</span>` : ''}</span></div>`).join('')
    : '<div class="panel-text" style="opacity:.45">这一场还没记到错误。</div>';
  return `<div class="panel-title">诊断<span>本机错误缓冲 · 不写存档 · 最多 ${s.max} 条</span></div>
    <div class="panel-text">错误 ${s.counts.error} · Promise 拒绝 ${s.counts.rejection} · console.error ${s.counts.console} · 资源失败 ${s.counts.resource}（当前 ${s.total} / ${s.max}）</div>
    <div class="diag-list">${list}</div>
    <div class="row" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
      <button class="btn gold" data-diag-export>导出日志（.txt）</button>
      <button class="btn ghost" data-diag-clear>清空缓冲</button>
    </div>
    <div class="panel-text" style="opacity:.4;margin-top:10px">导出的是纯文本：时间、页面、UA、计数与最近 ${s.max} 条。不会带上存档内容，也不会自动上传。</div>
    <button class="btn ghost" data-close>收起（Esc）</button>`;
}

function bindDiag() {
  panelRoot.querySelector('[data-diag-export]')?.addEventListener('click', () => {
    const n = diagExport();
    toast(n ? `已导出诊断日志 · ${n} 字节` : '没有可导出的日志');
  });
  panelRoot.querySelector('[data-diag-clear]')?.addEventListener('click', () => {
    diagClear();
    openPanel('diag');
  });
}

function bindCodex() {
  const detail = document.getElementById('cx-detail');
  panelRoot.querySelectorAll('[data-cx-cat][data-cx-id]').forEach((b) => {
    b.addEventListener('click', () => {
      if (!detail) return;
      detail.innerHTML = codex.detailHtml(state, b.dataset.cxCat, b.dataset.cxId);
      detail.classList.add('on');
    });
  });
  panelRoot.querySelectorAll('[data-fate-detail]').forEach((b) => {
    b.addEventListener('click', () => {
      if (!detail) return;
      detail.innerHTML = fateDetailHtml(b.dataset.fateDetail);
      detail.classList.add('on');
    });
  });
  panelRoot.querySelectorAll('[data-open-fate]').forEach((b) => {
    b.addEventListener('click', () => openPanel('fate'));
  });
  panelRoot.querySelector('[data-cx-cg]')?.addEventListener('click', () => openCodex());
  document.getElementById('cx-claim')?.addEventListener('click', () => {
    const gain = codex.claimWu(state);
    if (!gain) return;
    life.log(state, 'omen', `你翻了一遍百册，前世见过的东西都还在。这一世多悟了 ${gain} 点。`);
    toast(`前世余泽：悟 +${gain}`);
    save();
    syncHud();
    openPanel('codex');
  });
}

function bindAchievements() {
  panelRoot.querySelector('[data-ach-codex]')?.addEventListener('click', () => openPanel('codex'));
}

/* 入门：把这一世的规矩一次说清。头十分钟最容易卡的就是「年怎么走、四个数字是什么、
 * 底栏那四个点算什么」。放在「更多 → 入门」、底栏四点上、第一眼的第四步，三处都能开。 */
function panelGuide() {
  const done = state.done || {};
  const row = (key, name, line, to) => `<div class="craft-row">
      <div><b>${name}</b><em>${line}</em></div>
      <button class="btn ${done[key] ? 'ghost' : 'gold'}" data-guide-go="${to}">${done[key] ? '再去' : '带我去'}</button>
    </div>`;
  // 首 10 分钟：七步从存档现状算，做完的划掉；没做完的给一个能走通的按钮。
  const g = readGuide();
  const steps = guideSteps();
  const doneN = steps.filter((s) => s.done).length;
  const firstKeys = ['who', 'spirit', 'goal'];
  const firstSteps = steps.filter((s) => firstKeys.includes(s.k));
  const restSteps = steps.filter((s) => !firstKeys.includes(s.k));
  const firstDone = firstSteps.filter((s) => s.done).length;
  const restDone = restSteps.filter((s) => s.done).length;
  const rowOf = (s, i) => `<div class="craft-row guide-step"><div>
      <b>${s.done ? '✓ ' : `${i + 1}. `}${s.name}</b><em>${s.done ? '已经走过' : s.hint}</em>
    </div>${s.done ? '' : s.act
      ? `<button class="btn gold" data-guide-step-act="${s.k}">${s.k === 'way' ? '现在就选' : '带我去'}</button>`
      : '<span class="panel-text" style="opacity:.42">等它自己来</span>'}</div>`;
  const stepRows = firstSteps.map(rowOf).join('');
  const restRows = restSteps.map((s, i) => rowOf(s, firstSteps.length + i)).join('');
  const guideHead = `<div class="panel-title" style="font-size:16px">第一段 · 先做这三件 <span style="display:inline;font-size:11px;letter-spacing:.08em;opacity:.6">${firstDone}/3</span></div>
    <div class="panel-text" style="opacity:.72">不用一次做完，也不会拦着你。桌面上 HUD 的「入门」、窄屏底栏的下一步，一直写着当下该做什么；跳过了可以从这里重新开始。</div>
    ${stepRows}
    <div class="panel-title" style="font-size:15px;margin-top:16px">这一世 · 随缘的事 <span style="display:inline;font-size:11px;letter-spacing:.08em;opacity:.6">${restDone}/${restSteps.length}</span></div>
    ${restRows}
    <div class="panel-acts">
      ${g.skipped || g.done
        ? '<button class="btn gold" data-guide-restart="1">重新开始引导</button>'
        : '<button class="btn ghost" data-guide-skip="1">跳过引导</button>'}
      ${g.done ? '<span class="panel-text" style="opacity:.5;align-self:center">这些事都走过了，随时可以回看。</span>' : ''}
    </div>`;
  return `<div class="panel-title">入门 · 这一世怎么走</div>
    ${guideHead}
    <div class="panel-text">一年一格。每翻一格，摆一张卡在你面前；卡上写「−1 年」「−3 年」的，是这一选要花的年头。年头花完，这一世就到头了。</div>

    <div class="panel-title" style="font-size:16px;margin-top:16px">一 · 基础操作</div>
    <div class="panel-text" style="opacity:.8">四个数字：<b>年岁</b>是你今年多大；<b>寿元</b>是还剩几年；<b>道行</b>是闭关历练攒下的修为，顶到本境上限就去洞府破境；<b>境界</b>越高，一格过得越久（练气一格一年，金丹一格三年）。</div>
    <div class="panel-text" style="opacity:.8">底栏最右那行写着眼下最要紧的事，点旁边的「去」直接过去。它只是提示，不会自己替你走。数字键选卡，Enter/空格确认，Esc 收起面板。</div>
    <div class="panel-text" style="opacity:.62">渡劫之前，这四件是门槛。做过的点会亮起来。</div>
    ${row('gate', '广场 · 测灵根', '灵根定五行。往后炼丹、拔剑、渡劫，都看这一条。', 'plaza')}
    ${row('alchemy', '炼丹房 · 丹道 / 制符', '选方、投料、看四档火候，成丹或炸炉；丹能续命，符能护身。', 'alchemy')}
    ${row('sword', '剑冢 · 择一剑', '剑决定手上有几分力气。', 'sword')}
    ${row('realm', '后山秘境 · 寻信物', '门后九格，三年一次。带回的印记折进战力。', 'realm')}
    <div class="panel-text" style="opacity:.8">后山秘境在舆图北边，出来带回信物与印记。剑狱残卷收在秘境面板的「附录」里（独立小游戏，不在主线）；赢了带剑意回来，输了留一道旧伤，旧伤会拖慢闭关。剑狱一趟一年，进去前想清楚。</div>

    <div class="panel-title" style="font-size:16px;margin-top:16px">二 · 斗法道具</div>
    <div class="panel-text" style="opacity:.8">遇兽用剑、符、丹；宗门大比每六年一次，对手有名有姓。浮层斗法里数字键放功法、空格普通剑击、Esc 退走；囊中物点一下就掷出去，护体挡点数，挡满才散。</div>
    <div class="craft-row"><div><b>去看斗法与宗门大比</b><em>同一套暴击与点数护体，文字回合和拔剑浮层口径一致。</em></div><button class="btn ghost" data-guide-panel="dsl">去看斗法</button></div>

    <div class="panel-title" style="font-size:16px;margin-top:16px">三 · 丹道 · 制符 · 阵法</div>
    <div class="panel-text" style="opacity:.8"><b>新法</b>：丹道、制符在<b>炼丹房</b>（地图上丹房 → 炉前）——选方、投料、看火候，成算与失败代价都写在面板上，不靠师承也能开。<b>旧法</b>：师承仍保留（火/木→丹房、金/水→藏经阁、土→剑冢），拜过师新法成算 +4%，旧方与旧扫针收在「本事 → 旧法」；阵法仍走师承旧法。丹续命，符护身/伤敌，阵护身，做出来的东西在斗法与渡劫里都能用。</div>
    <div class="craft-row"><div><b>去炼丹房</b><em>丹道 / 制符两页签：选方看火候；旧法师承与旧方在「本事 → 旧法」。</em></div><button class="btn ghost" data-guide-panel="alchemy">去炼丹房</button></div>

    <div class="panel-title" style="font-size:16px;margin-top:16px">四 · 账本与存档</div>
    <div class="panel-text" style="opacity:.8">命簿记着你见过的人、欠下的账、没走完的路；跨世图鉴把每一世见过的名字留下。每一世都会死，死了翻命簿，下一世接着来。</div>
    <div class="craft-row"><div><b>命簿与账本</b><em>这一世见过谁、欠下什么，都被记着。</em></div><button class="btn ghost" data-guide-panel="bio">去翻命簿</button></div>
    <div class="craft-row"><div><b>存档</b><em>只留本机。换设备或清缓存前，务必「带走命簿」存一份 JSON。</em></div><button class="btn ghost" data-guide-panel="archive">去看存档</button></div>
    <div class="panel-acts"><button class="btn ghost" data-close>收起来（Esc）</button></div>`;
}

function bindGuide() {
  panelRoot.querySelectorAll('[data-guide-go]').forEach((b) => {
    b.addEventListener('click', () => {
      const to = b.dataset.guideGo;
      closePanel();
      sfx('click');
      fogTo(to, (SCENES[to] && SCENES[to].name) || '');
    });
  });
  panelRoot.querySelectorAll('[data-guide-panel]').forEach((b) => {
    b.addEventListener('click', () => {
      sfx('click');
      openPanel(b.dataset.guidePanel);
    });
  });
  panelRoot.querySelectorAll('[data-guide-step-act]').forEach((b) => {
    b.addEventListener('click', () => {
      const step = guideSteps().find((s) => s.k === b.dataset.guideStepAct);
      if (!step || !step.act) return;
      sfx('click');
      closePanel();
      setTimeout(() => step.act(), 80);
    });
  });
  panelRoot.querySelectorAll('[data-guide-skip]').forEach((b) => {
    b.addEventListener('click', () => {
      const g = readGuide();
      writeGuide({ ...g, skipped: true, done: false, at: Date.now() });
      closePanel();
      syncHud();
      toast('引导已跳过；「更多 → 入门」随时能重看。');
    });
  });
  panelRoot.querySelectorAll('[data-guide-restart]').forEach((b) => {
    b.addEventListener('click', () => {
      const g = readGuide();
      writeGuide({ ...g, skipped: false, done: false, seen: true, step: '', at: Date.now() });
      syncHud();
      openPanel('guide');
      toast('引导重新开始：HUD 上会一直写着下一步。');
    });
  });
}

function bindArchive() {
  const refresh = (msg) => { ARCHIVE_VIEW = msg || ''; save(); openPanel('archive'); };
  panelRoot.querySelector('[data-diag-open]')?.addEventListener('click', () => openPanel('diag'));
  panelRoot.querySelector('[data-diag-export]')?.addEventListener('click', () => {
    const n = diagExport();
    toast(n ? `已导出诊断日志 · ${n} 字节` : '没有可导出的日志');
  });
  panelRoot.querySelector('[data-diag-clear]')?.addEventListener('click', () => {
    diagClear();
    openPanel('archive');
    toast('诊断缓冲已清空');
  });
  panelRoot.querySelectorAll('[data-atab]').forEach((b) => b.addEventListener('click', () => {
    ARCHIVE_TAB = b.dataset.atab === 'settings' ? 'settings' : 'save';
    ARCHIVE_VIEW = '';
    ARCHIVE_CONFIRM = '';
    openPanel('archive');
    // 键盘用户点完标签页，焦点留在同一枚标签上（重绘后原按钮已换新）
    panelRoot.querySelector(`[data-atab="${ARCHIVE_TAB}"]`)?.focus({ preventScroll: true });
  }));
  panelRoot.querySelectorAll('[data-ledger-jump]').forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.ledgerJump === 'mind') {
      MIND_VIEW = '从命簿总览展开';
      openPanel('mind');
    } else {
      LEDGER_VIEW = '从命簿总览展开';
      openPanel('ledger');
    }
  }));
  panelRoot.querySelectorAll('[data-ledger-page]').forEach((b) => b.addEventListener('click', () => {
    if (b.disabled) return;
    sfx('page', true);
    LEDGER_PAGE = Math.max(0, Number(b.dataset.ledgerPage) || 0);
    openPanel('archive', 'save');
  }));
  panelRoot.querySelectorAll('[data-slot-save]').forEach((b) => b.addEventListener('click', () => {
    const i = Number(b.dataset.slotSave);
    const slots = readSlots();
    slots[i] = { at: Date.now(), label: slotLabel(state), data: JSON.parse(JSON.stringify(state)), sidecars: collectSidecars() };
    refresh(writeSlots(slots) ? `已存入槽位 ${i + 1}。` : '槽位写不进去，先删几个旧槽位或改用文件导出。');
  }));
  panelRoot.querySelectorAll('[data-slot-load]').forEach((b) => b.addEventListener('click', () => {
    const i = Number(b.dataset.slotLoad);
    if (!readSlots()[i]) return;
    ARCHIVE_CONFIRM = 'load:' + i;
    ARCHIVE_VIEW = '';
    openPanel('archive');
  }));
  panelRoot.querySelectorAll('[data-slot-del]').forEach((b) => b.addEventListener('click', () => {
    const i = Number(b.dataset.slotDel);
    const slots = readSlots();
    slots[i] = null;
    writeSlots(slots);
    refresh(`槽位 ${i + 1} 已清空。`);
  }));
  panelRoot.querySelectorAll('[data-bak-load]').forEach((b) => b.addEventListener('click', () => {
    const i = Number(b.dataset.bakLoad);
    if (!listBackups()[i]) return;
    ARCHIVE_CONFIRM = 'bak:' + i;
    ARCHIVE_VIEW = '';
    openPanel('archive');
  }));
  panelRoot.querySelectorAll('[data-bak-del]').forEach((b) => b.addEventListener('click', () => {
    const i = Number(b.dataset.bakDel);
    if (!removeBackup(i)) { refresh('这份备份已经不在了。'); return; }
    refresh(`自动备份 ${i + 1} 已删除。`);
  }));
  panelRoot.querySelectorAll('[data-corrupt-download]').forEach((b) => b.addEventListener('click', () => {
    const c = readCorrupt();
    if (!c) { refresh('没有损坏留底。'); return; }
    const url = URL.createObjectURL(new Blob([c.raw], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `lingxu-corrupt-${Date.now()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    refresh('损坏原文已导出。');
  }));
  panelRoot.querySelectorAll('[data-corrupt-del]').forEach((b) => b.addEventListener('click', () => {
    clearCorrupt();
    refresh('损坏留底已丢弃。');
  }));
  document.getElementById('ar-codex')?.addEventListener('click', () => {
    const ll = life.ensure(state);
    const pool = life.EVENTS || [];
    const got = Object.keys(ll.seen || {}).filter((id) => pool.some((e) => e.id === id)).length;
    const reached = Math.floor(got / 10);
    const claim = ll.codexClaim || 0;
    if (reached <= claim) return;
    ll.wu += reached - claim;
    ll.codexClaim = reached;
    life.log(state, 'deed', `图鉴又添了几页。你把见过的奇遇抄成一册，悟了点东西。`);
    save();
    syncHud();
    toast(`图鉴奖励：悟 +${reached - claim}`);
    openPanel('archive');
  });

  document.getElementById('ar-download')?.addEventListener('click', () => {
    const url = URL.createObjectURL(new Blob([saveText()], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `lingxu-${state.life.year}-${Date.now()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    toast('已导出这一世。');
  });
  document.getElementById('ar-copy')?.addEventListener('click', async () => {
    const text = saveText();
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch { /* 降级 */ }
    if (!ok) {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try { ok = document.execCommand('copy'); } catch { /* ignore */ }
      ta.remove();
    }
    refresh(ok ? '已复制到剪贴板。' : '复制失败，用下面的文本框手动导出。');
  });
  document.getElementById('ar-file')?.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const err = importSaveText(String(reader.result || ''));
      if (err) refresh(err);
      else location.reload();
    };
    reader.readAsText(file);
  });
  document.getElementById('ar-import')?.addEventListener('click', () => {
    const t = document.getElementById('ar-text')?.value || '';
    if (!t.trim()) { refresh('先粘一段存档 JSON。'); return; }
    const err = importSaveText(t);
    if (err) refresh(err);
    else location.reload();
  });
  panelRoot.querySelectorAll('[data-setting]').forEach((b) => b.addEventListener('click', () => {
    const st = readSettings();
    st[b.dataset.setting] = !st[b.dataset.setting];
    writeSettings(st);
    if (b.dataset.setting === 'sound' && st.sound) sfx('good', true);
    if (b.dataset.setting === 'bgm') { if (st.bgm && st.sound) bgm.start({ pick: st.bgmPick }); else bgm.stop(); }
    refresh('设置已保存，下一次进场生效。');
  }));
  document.getElementById('ar-test')?.addEventListener('click', () => sfxClass('14-card-flip'));
  panelRoot.querySelector('[data-audio-mode]')?.addEventListener('click', (ev) => {
    const p = readAudioPrefs();
    const next = saveAudioPrefs({ mode: p.mode === 'classic' ? 'real' : 'classic' });
    const btn = ev.currentTarget;
    if (btn) {
      btn.textContent = next.mode === 'classic' ? '音效：经典合成' : '音效：真音效';
      btn.classList.toggle('gold', next.mode !== 'classic');
      btn.classList.toggle('ghost', next.mode === 'classic');
    }
    sfx('card_pick', true);
  });
  /* H-06：音效音量滑杆 / 静音，只写 lingxu.audio.v1，不碰命簿与设置。 */
  const arSfx = document.getElementById('ar-sfx-volume');
  arSfx?.addEventListener('input', () => {
    const p = saveAudioPrefs({ volume: Math.max(0, Math.min(100, Number(arSfx.value) || 0)) });
    const lab = document.getElementById('ar-sfx-val');
    if (lab) lab.textContent = `${p.volume}%`;
  });
  arSfx?.addEventListener('change', () => sfx('card_pick', true));
  panelRoot.querySelector('[data-audio-mute]')?.addEventListener('click', () => {
    const p = readAudioPrefs();
    const next = saveAudioPrefs({ muted: !p.muted });
    const btn = panelRoot.querySelector('[data-audio-mute]');
    if (btn) {
      btn.textContent = `静音 · ${next.muted ? '开' : '关'}`;
      btn.classList.toggle('gold', next.muted);
      btn.classList.toggle('ghost', !next.muted);
    }
    if (!next.muted) sfx('card_pick', true);
  });
  panelRoot.querySelectorAll('[data-bgmpick]').forEach((b) => b.addEventListener('click', () => {
    const st = readSettings();
    const order = ['random'].concat(Array.from({ length: bgm.trackCount() }, (_, i) => String(i)));
    st.bgmPick = order[(order.indexOf(st.bgmPick || 'random') + 1) % order.length];
    writeSettings(st);
    if (st.bgm && st.sound && bgm.playing()) bgm.setPick(st.bgmPick);
    refresh(`背景音乐：${pickName(st.bgmPick)}。`);
  }));
  const VOL_LABELS = { volume: '总音量', musicVolume: '音乐音量', sfxVolume: '音效音量' };
  panelRoot.querySelectorAll('[data-volume]').forEach((b) => b.addEventListener('click', () => {
    const st = readSettings();
    const key = b.dataset.volume || 'volume';
    const steps = [0, 25, 50, 75, 100];
    st[key] = steps[(Math.max(0, steps.indexOf(st[key])) + 1) % steps.length];
    writeSettings(st);
    sfx('click', true);
    refresh(`${VOL_LABELS[key]}调到 ${st[key]}%。`);
  }));
  panelRoot.querySelectorAll('[data-quality]').forEach((b) => b.addEventListener('click', () => {
    const st = readSettings();
    st.quality = b.dataset.quality;
    writeSettings(st);
    applyQuality(st.quality);
    refresh(`画质调到「${QUALITY_NAMES[st.quality]}」。`);
  }));
  // K-28：字号 / 高对比度 / 减少动效 / 键位与数字选卡重绑
  panelRoot.querySelectorAll('[data-tscale]').forEach((b) => b.addEventListener('click', () => {
    const st = readSettings();
    st.textScale = b.dataset.tscale;
    writeSettings(st);
    applyTextScale(st.textScale);
    refresh(`字号调到「${textScaleName(st.textScale)}」，正文约 ${Math.round(17 * textScaleK(st.textScale))}px。`);
    panelRoot.querySelector(`[data-tscale="${st.textScale}"]`)?.focus({ preventScroll: true });
  }));
  panelRoot.querySelector('[data-contrast-toggle]')?.addEventListener('click', () => {
    const st = readSettings();
    st.highContrast = !st.highContrast;
    writeSettings(st);
    applyContrast(st.highContrast);
    refresh(st.highContrast ? '高对比度已打开：正文纯白、面板纯黑。' : '高对比度已关闭。');
    panelRoot.querySelector('[data-contrast-toggle]')?.focus({ preventScroll: true });
  });
  panelRoot.querySelector('[data-motion-toggle]')?.addEventListener('click', () => {
    const st = readSettings();
    st.reduceMotion = !st.reduceMotion;
    writeSettings(st);
    applyReduceMotion(st.reduceMotion);
    refresh(st.reduceMotion ? '已关掉非必要动效。' : '动效已恢复。');
    panelRoot.querySelector('[data-motion-toggle]')?.focus({ preventScroll: true });
  });
  panelRoot.querySelector('[data-flash-toggle]')?.addEventListener('click', () => {
    const st = readSettings();
    st.flash = st.flash === false;
    writeSettings(st);
    refresh(st.flash === false ? '破境闪白已关。' : '破境闪白已开。');
    panelRoot.querySelector('[data-flash-toggle]')?.focus({ preventScroll: true });
  });
  panelRoot.querySelectorAll('[data-kbind]').forEach((b) => b.addEventListener('click', () => {
    const id = b.dataset.kbind;
    const act = KEY_ACTIONS.find((a) => a.id === id);
    b.textContent = '按键…';
    b.classList.add('gold');
    const onKey = (e) => {
      e.preventDefault();
      e.stopPropagation();
      document.removeEventListener('keydown', onKey, true);
      if (e.key === 'Escape') { refresh('没有改键。'); return; }
      const code = e.code;
      const st = readSettings();
      const conflict = findKeyConflict(code, { ignoreAction: id, settings: st });
      if (conflict) {
        const why = conflict.type === 'action'
          ? `已经给了「${conflict.action.name}」`
          : conflict.type === 'digit'
            ? `已经是数字选卡的第 ${conflict.index + 1} 颗`
            : '留给系统（Esc / N 静修 / 方向键 / Tab / 空格）';
        refresh(`「${keyName(code) || '这个键'}」${why}，换一个。`);
        return;
      }
      st.keymap = Object.assign({}, st.keymap || {}, { [id]: code });
      writeSettings(st);
      refresh(`「${act.name}」改成 ${keyName(code)}。`);
      panelRoot.querySelector(`[data-kbind="${id}"]`)?.focus({ preventScroll: true });
    };
    document.addEventListener('keydown', onKey, true);
  }));
  panelRoot.querySelector('[data-kreset]')?.addEventListener('click', () => {
    const st = readSettings();
    st.keymap = {};
    writeSettings(st);
    refresh('键位已恢复默认。');
    panelRoot.querySelector('[data-kreset]')?.focus({ preventScroll: true });
  });
  panelRoot.querySelectorAll('[data-dbind]').forEach((b) => b.addEventListener('click', () => {
    const idx = Number(b.dataset.dbind);
    b.textContent = '按键…';
    b.classList.add('gold');
    const onKey = (e) => {
      e.preventDefault();
      e.stopPropagation();
      document.removeEventListener('keydown', onKey, true);
      if (e.key === 'Escape') { refresh('没有改键。'); return; }
      const code = e.code;
      const st = readSettings();
      const conflict = findKeyConflict(code, { ignoreDigit: idx, settings: st });
      if (conflict) {
        const why = conflict.type === 'action'
          ? `已经给了「${conflict.action.name}」`
          : conflict.type === 'digit'
            ? `已经是数字选卡的第 ${conflict.index + 1} 颗`
            : '留给系统（Esc / N 静修 / 方向键 / Tab / 空格）';
        refresh(`「${keyName(code) || '这个键'}」${why}，换一个。`);
        return;
      }
      const cur = (readDigitKeys(st) || DEFAULT_DIGITS).slice();
      cur[idx] = code;
      st.digits = cur;
      writeSettings(st);
      refresh(`数字键 ${idx + 1} 改成 ${keyName(code)}。`);
      panelRoot.querySelector(`[data-dbind="${idx}"]`)?.focus({ preventScroll: true });
    };
    document.addEventListener('keydown', onKey, true);
  }));
  panelRoot.querySelector('[data-dreset]')?.addEventListener('click', () => {
    const st = readSettings();
    st.digits = null;
    writeSettings(st);
    refresh('数字键恢复 1–9（含小键盘）。');
    panelRoot.querySelector('[data-dreset]')?.focus({ preventScroll: true });
  });
  panelRoot.querySelectorAll('[data-diff]').forEach((b) => b.addEventListener('click', () => {
    const st = readSettings();
    st.difficulty = b.dataset.diff;
    writeSettings(st);
    refresh('难度已记下，下一世生效。');
  }));
  document.getElementById('ar-link')?.addEventListener('click', async () => {
    const q = new URLSearchParams();
    q.set('scene', 'map');
    q.set('save', toB64(saveText()));
    const url = `${location.origin}${location.pathname}?${q.toString()}`;
    if (url.length > 12000) {
      refresh('这一世的账太长了，链接放不下。请改用下载 .json 或复制到剪贴板。');
      return;
    }
    let ok = false;
    try { await navigator.clipboard.writeText(url); ok = true; } catch { /* 降级 */ }
    if (!ok) {
      const ta = document.createElement('textarea');
      ta.value = url;
      document.body.appendChild(ta);
      ta.select();
      try { ok = document.execCommand('copy'); } catch { /* ignore */ }
      ta.remove();
    }
    if (!ok) {
      const box = document.getElementById('ar-text');
      if (box) {
        box.value = url; // 不重绘，值才留得住
        toast('剪贴板不可用，链接已放进文本框，手动复制即可');
        return;
      }
      refresh('复制失败，请改用文件导出。');
      return;
    }
    refresh(`存档链接已复制（${url.length} 字符）。任何设备打开即可接着这一世。`);
  });
  document.getElementById('ar-wipe')?.addEventListener('click', () => {
    ARCHIVE_CONFIRM = 'wipe';
    ARCHIVE_VIEW = '';
    openPanel('archive');
  });
  document.getElementById('ar-confirm-no')?.addEventListener('click', () => {
    ARCHIVE_CONFIRM = '';
    refresh('取消了，什么都没动。');
  });
  document.getElementById('ar-confirm-yes')?.addEventListener('click', () => {
    const c = ARCHIVE_CONFIRM;
    ARCHIVE_CONFIRM = '';
    if (c === 'wipe') {
      try { life.writeRelic(state); } catch (e) { console.warn('上一世残念没写成，不影响重来。', e); }
      try { backupCurrentSave('before-wipe'); } catch { /* 留一份再清 */ }
      localStorage.removeItem(SAVE_KEY);
      clearSession();
      // 清档后直接开新的一世（年份、场景、未结算的卡都不再沿用）
      location.href = './scenes.html?scene=gate&newlife=1';
      return;
    }
    if (c && c.startsWith('load:')) {
      const s = readSlots()[Number(c.split(':')[1])];
      if (!s) { refresh('槽位是空的。'); return; }
      const parsed = parseSaveJSON(JSON.stringify(s.data));
      if (parsed.error) { refresh('槽位存档读不出来：' + parsed.error); return; }
      try { life.ensure(parsed.data); } catch { refresh('槽位存档补不全，没有覆盖当前这一世。'); return; }
      try { backupCurrentSave('before-slot-load'); } catch { /* 备份失败不挡读取 */ }
      const w = tryWriteSave(parsed.data);
      if (!w.ok) { refresh('槽位写不进主档，当前这一世没有动。'); return; }
      mergeSidecars(s.sidecars, parsed.data);
      location.href = './scenes.html?scene=map';
      return;
    }
    if (c && c.startsWith('bak:')) {
      const b = listBackups()[Number(c.split(':')[1])];
      if (!b) { refresh('这份备份已经不在了。'); return; }
      const parsed = parseSaveJSON(b.raw);
      if (parsed.error) { refresh('这份备份读不出来：' + parsed.error); return; }
      try { life.ensure(parsed.data); } catch { refresh('这份备份补不全，没有覆盖当前这一世。'); return; }
      try { backupCurrentSave('before-backup-restore'); } catch { /* 备份失败不挡恢复 */ }
      const w = tryWriteSave(parsed.data);
      if (!w.ok) { refresh('备份写不进主档，当前这一世没有动。'); return; }
      mergeSidecars(b.sidecars, parsed.data);
      location.href = './scenes.html?scene=map';
    }
  });
}

/* ==================================================================
 * 天时 · 同行者 · 甲子潮汐 · 破境 · 坐骑
 * 叠在年结之上的一层：不改原来的六处地点，也不改四幕主线。
 * ================================================================== */
document.getElementById('btn-world')?.addEventListener('click', () => openPanel('world'));
document.getElementById('btn-folk')?.addEventListener('click', () => openPanel('folk'));
document.getElementById('btn-mind')?.addEventListener('click', () => { MIND_VIEW = null; openPanel('mind'); });
document.getElementById('btn-ledger')?.addEventListener('click', () => { LEDGER_VIEW = null; openPanel('ledger'); });
/* R-32：底部 dock 随身入口（与顶栏同一套面板，不藏旧入口） */
document.querySelectorAll('#dock-tools [data-dock-tool]').forEach((b) => {
  b.addEventListener('click', (e) => {
    e.stopPropagation();
    const k = b.dataset.dockTool;
    if (k === 'people') openPanel('bio', 'self');
    else if (k === 'mind') { MIND_VIEW = null; openPanel('mind'); }
    else if (k === 'ledger') { LEDGER_VIEW = null; openPanel('ledger'); }
    else if (k === 'bag') openPanel('bio', 'bag');
    else if (k === 'archive') openPanel('archive');
    else if (k === 'death') openPanel('deathinfo');
    else if (k === 'more') { if (hudMore) { setHudMore(hudMore.hidden); hudMore.scrollIntoView({ block: 'nearest' }); } if (hudMoreBtn) hudMoreBtn.focus(); }
  });
});
document.getElementById('btn-break')?.addEventListener('click', () => openPanel('breakthrough'));
document.getElementById('btn-mount')?.addEventListener('click', () => openPanel('mount'));

let JIAZI_VIEW = null;
let BREAK_VIEW = null;

function afterYears() {
  save();
  syncHud();
  if (life.isDead(state)) { showDeath(); return true; }
  return false;
}

/* ------------------------------- 天时 ------------------------------- */
function panelWorld() {
  const l = life.initWorld(state);
  const jz = life.jiaziInfo(state);
  const axes = life.axesOf(state);
  const echoes = life.echoLines(state);
  const axisHtml = axes.map((a) => `<div class="f4"><b>${a.name}</b><em>${a.v}</em><span>${a.note}</span></div>`).join('');
  const rumors = (l.rumors || []).map((r, i) => `
    <div class="craft-row"><div>
      <b>${r.text}</b><span>${r.checked ? (r.truth ? '已核实 · 属实' : '已核实 · 不实') : '未核实 · 有真有假'}</span>
    </div>${r.checked ? '' : `<button class="btn ghost" data-rumor="${i}">花一年打听</button>`}</div>`).join('');
  const clues = (l.clues || []).slice(0, 6)
    .map((t) => `<div class="chron-row"><span class="ct">${t}</span></div>`).join('')
    || '<div class="panel-text" style="opacity:.4">还没有人留下话。</div>';
  const echoHtml = echoes.length
    ? echoes.map((e) => `<div class="chron-row"><span class="ct">${e.text}<br>
        <span style="opacity:.5">${e.sure ? '这一世，这句像是真的。' : '这一世，这句未必作数。'}</span></span></div>`).join('')
    : '<div class="panel-text" style="opacity:.4">没有上一世留下的话。这一世得自己看。</div>';
  const tide = jz.open
    ? (jz.entered
        ? `第 ${jz.openAt} 年这一轮，你已经进去过了。一甲子只进得一次，门还开着也没用。`
        : `门开着，到 ${jz.closeAt} 岁闭。进去要 ${life.JIAZI_COST} 年，出来时外面已过十年。${jz.known ? '确切年份你在藏经阁查过。' : '确切年份只有藏经阁查得到。'}`)
    : `门闭着。下一轮在 ${jz.openAt} 岁，还有 ${Math.max(0, jz.openAt - l.year)} 年。${jz.taken ? '上一轮你没进，东西被别人取走了。' : ''}`;
  return `<div class="panel-title">天时 · 第 ${l.year} 年</div>
    <div class="panel-text">变的必须是局面，不变的必须是规律。六处地点不会变，会变的是今年谁在、门开在哪一年。</div>
    <div class="bio-sec">六轴 · 只给区间，不给准数</div>
    <div class="four" style="grid-template-columns:repeat(3,1fr)">${axisHtml}</div>
    <div class="bio-sec">甲子潮汐</div>
    <div class="panel-text">${tide}</div>
    <div class="panel-text" style="opacity:.45">每六十年一开，开窗 ${life.JIAZI_WINDOW} 年。境界越高，进得越深：${life.REALMS.map((r) => r.tier).join(' → ')}。</div>
    <div class="row" style="display:flex;gap:8px;flex-wrap:wrap">
      ${jz.open && !jz.entered ? '<button class="btn gold" id="w-jiazi">随潮汐入后山</button>' : ''}
      ${jz.known ? '' : '<button class="btn ghost" id="w-know">去藏经阁查确期（一年）</button>'}
      <button class="btn ghost" id="w-folk">看这一世的人</button>
    </div>
    <div class="bio-sec">今年的传闻</div>
    ${rumors}
    <div class="bio-sec">你不在场时，他们做了什么</div>
    <div class="chron">${clues}</div>
    <div class="bio-sec">上一世留下的话 · 半真半假</div>
    <div class="chron">${echoHtml}</div>
    <button class="btn ghost" data-close>收起（Esc）</button>`;
}
function bindWorld() {
  document.getElementById('w-know')?.addEventListener('click', () => {
    life.knowJiazi(state);
    if (!afterYears()) openPanel('world');
  });
  panelRoot.querySelectorAll('[data-rumor]').forEach((b) => b.addEventListener('click', () => {
    life.checkRumor(state, Number(b.dataset.rumor));
    if (!afterYears()) openPanel('world');
  }));
  document.getElementById('w-jiazi')?.addEventListener('click', () => openPanel('jiazi'));
  document.getElementById('w-folk')?.addEventListener('click', () => openPanel('folk'));
}

/* ------------------------------- 同行者 ------------------------------- */
let FOLK_VIEW = null;

function panelFolk() {
  const l = life.initWorld(state);
  const gap = life.lifespanGap(state);
  // 道侣排最前，其次是还在山里的、好感高的；走了的放最后
  const sortKey = (f) => (l.daoLv === f.id ? -1000 : 0) + (f.state === '在山里' ? 0 : 1000) - f.bond;
  const cards = l.folk.slice().sort((a, b) => sortKey(a) - sortKey(b)).map((f) => {
    const debt = (l.debts || [])
      .filter((d) => d.a === f.id || d.b === f.id)
      .map((d) => {
        const other = l.folk.find((x) => x.id === (d.a === f.id ? d.b : d.a));
        return `${other ? other.name : '某人'}${d.what}`;
      }).join('；');
    const isDao = l.daoLv === f.id;
    const alive = f.state === '在山里';
    const chk = life.marriageCheck(state, f.id);
    const wait = isDao ? life.shuangWait(state) : 0;
    const shuangGain = 6 + 2 * Math.max(0, life.RANKS.indexOf(life.rankOf(state)));
    const face = f.file && portraitUrl(f.file, 256, f.id)
      ? `<img${portraitIsH04r(f.file, f.id) ? ' class="h04r"' : ''}${portraitAttrs(f.file, 'list', '62px', f.id)} alt="" onerror="var f=this.dataset.fb;if(f&&this.getAttribute('src')!==f){this.removeAttribute('srcset');this.dataset.fb='';this.src=f;}else{this.remove();}" style="width:62px;height:84px;object-fit:cover;border-radius:6px;margin:0 10px 4px 0;float:left">`
      : '';
    return `<div class="craft-row"><div>
      ${face}<b>${f.name} · ${f.gender}${isDao ? ' · 道侣' : ''}${alive ? '' : ' · ' + f.state}</b>
      <span>${f.archName} · ${life.bondTierOf(f)} · 想要${f.want} · ${f.age}/${f.span} 岁（${life.REALMS[f.realm].name}）</span><br>
      <span style="opacity:.55">${f.last || f.tell}</span>
      ${debt ? `<br><span style="opacity:.45">旧账：${debt}</span>` : ''}
      ${isDao && alive ? `<br><span style="opacity:.45">双修在洞府里：十年一回，道行 +${shuangGain}、羁绊 +1${wait > 0 ? ` · 还差 ${wait} 年` : ' · 现在就可以'}</span>` : ''}
      ${alive && !l.daoLv ? `<br><span style="opacity:.45">结契：${chk.ok ? '时候到了' : chk.why}</span>` : ''}
    </div><div>
      ${alive && !isDao ? `<button class="btn ghost" data-bond="${f.id}">陪一年</button>` : ''}
      ${alive && isDao ? `<button class="btn ghost" data-open-cave="1">回洞府</button>` : ''}
      ${alive && !l.daoLv ? `<button class="btn ${chk.ok ? 'gold' : 'ghost'}" data-marry="${f.id}">提结契</button>` : ''}
    </div></div>`;
  }).join('');
  const viewHtml = FOLK_VIEW ? `<div class="panel-text" style="color:#f2dfb2">${FOLK_VIEW}</div>` : '';
  const gapHtml = gap
    ? `<div class="panel-text">你寿元剩 ${gap.you} 年，${gap.name}（${gap.gender}）还有 ${gap.other} 年。${gap.other < gap.you ? `${gap.pronoun}的数和你的不是一种数法。` : ''}</div>`
    : '<div class="panel-text" style="opacity:.5">还没有道侣。有人同行，就多一条行动线，也多一条会被人拿捏的软肋。</div>';
  // 正常流程在入场画面已定；这里只留一个兜底，给直接进入舆图的存档
  const genderRow = l.gender === '未定'
    ? `<div class="bio-sec">我是</div>
       <div class="panel-text">入场时没定下。先定下，再谈旁人。</div>
       <div class="row" style="display:flex;gap:8px;flex-wrap:wrap">
         <button class="btn ghost" data-gender="男">男</button>
         <button class="btn ghost" data-gender="女">女</button>
       </div>`
    : `<div class="bio-sec">我是</div>
       <div class="panel-text">这一世你是${l.gender}。入场时定下的，一世不改。</div>`;
  return `<div class="panel-title">这一世的人</div>
    <div class="panel-text">十四个人物原型，每世只激活七个。名字、性别、年岁、旧账、谁先认识谁，全都重掷——你认得出套路，认不出人。</div>
    ${viewHtml}
    ${genderRow}
    ${gapHtml}
    <div class="panel-text" style="opacity:.45">结契看这几样：亲疏走到「交心」（陪一年、说说话、赠礼、一起办成事都算）、这一世没结过契、你也定下了自己是谁，对方年岁还够、账上没压着太多没还的事，还得他肯。结契之后，双修在洞府里，十年一回。</div>
    <div class="bio-sec">在山里的</div>
    ${cards}
    <div class="panel-text" style="opacity:.42;margin-top:12px">这里只给档位，人物卡里看得见亲疏的分数。陪一年进一档，八年不见会淡；有人会主动靠近，也有人一直在打听你的寿元。结契要交心，还要对方肯。</div>
    <button class="btn ghost" id="f-mount">看坐骑</button>
    <button class="btn ghost" data-close>收起（Esc）</button>`;
}
function bindFolk() {
  panelRoot.querySelectorAll('[data-gender]').forEach((b) => b.addEventListener('click', () => {
    life.initWorld(state).gender = b.dataset.gender;
    // 性别定下后立刻再走一遍 initWorld：让同性的追慕者改成异性、重挑名字与立绘
    life.initWorld(state);
    FOLK_VIEW = null;
    save();
    openPanel('folk');
  }));
  panelRoot.querySelectorAll('[data-bond]').forEach((b) => b.addEventListener('click', () => {
    life.bondWith(state, b.dataset.bond);
    FOLK_VIEW = null;
    if (!afterYears()) openPanel('folk');
  }));
  panelRoot.querySelectorAll('[data-marry]').forEach((b) => b.addEventListener('click', () => {
    const r = life.marry(state, b.dataset.marry);
    FOLK_VIEW = r.ok ? `${r.why}往后你们的时间要一起算了。` : r.why;
    if (!afterYears()) openPanel('folk');
  }));
  panelRoot.querySelectorAll('[data-open-cave]').forEach((b) => b.addEventListener('click', () => openPanel('cave')));
  document.getElementById('f-mount')?.addEventListener('click', () => openPanel('mount'));
}

/* ------------------------------- 心事 -------------------------------
 * 不推进剧情，只回答一个问题：我现在该去哪儿、该找谁。
 */
let MIND_VIEW = null;

function mindCardHtml(m) {
  const def = life.mindDef(m.id);
  if (!def) return '';
  const who = life.mindWho(state, m);
  const left = life.mindLeft(state, m);
  const need = life.mindNeed(state, m);
  const cost = life.mindCost(state, m);
  const ready = life.mindReady(state, m);
  const pct = Math.round(life.mindProgress(state, m) * 100);
  const steps = need.map((n) => `${n.text} ${n.have}/${n.need}`).join(' · ');
  const costTxt = cost.length
    ? `交：${cost.map((c) => `${c.name} ${Math.min(c.have, c.need)}/${c.need}`).join(' · ')}`
    : '';
  const cond = [steps, costTxt].filter(Boolean).join(' · ');
  const tone = left <= 2 ? '#c0705a' : (ready ? '#f0d79a' : 'inherit');
  const pair = def.party && def.party.length ? def.party : null;
  const pairOk = life.partyReady(state, def);
  const missIds = life.partyMissing(state, def);
  const names = pair ? life.partyNames(state, def).join('、') : who.name;
  const role = pair ? '两个人的事' : who.role;
  const pairRow = pair
    ? `<div class="mc-pair ${pairOk ? 'ok' : 'no'}">需两人同行：${names}　·　${pairOk ? '人齐了' : `还差${missIds.map((x) => life.personDefOf(state, x).name).join('、')}`}
        ${!pairOk && missIds[0] ? `<button class="btn ghost mini" data-person-jump="${missIds[0]}">去邀</button>` : ''}</div>`
    : '';
  return `<div class="craft-row mind-row"><div>
    <div class="row-head"><b>${names}${role ? ' · ' + role : ''}　${def.title}${def.chain ? `<i style="font-style:normal;font-size:11px;opacity:.5;margin-left:10px;letter-spacing:.1em">这条线的第 ${def.step} 件</i>` : ''}</b><span style="color:${tone}">${left > 0 ? `还剩 ${left} 年` : '今年到期'}</span></div>
    <span style="opacity:.62">「${def.say}」</span><br>
    <span>${cond || '去了结'}</span>
    <div class="bar"><span>进度</span><i><b style="width:${pct}%"></b></i><em>${pct}%</em></div>
    <span style="opacity:.42">去哪儿：${def.hint}</span>
    ${pairRow}
  </div><div>
    ${ready && pairOk ? `<button class="btn gold" data-mind-done="${m.id}">去了结</button>` : ''}
    ${def.npc ? `<button class="btn ghost" data-person-jump="${def.npc}">看看这人</button>` : ''}
    <button class="btn ghost" data-mind-drop="${m.id}">放下</button>
  </div></div>`;
}

function panelMind() {
  const l = life.ensure(state);
  // 快到期的排最前：心事不是收藏品，是会过期的
  const mins = (l.mind || []).slice().sort((a, b) => life.mindLeft(state, a) - life.mindLeft(state, b));
  const doneN = Object.keys(l.mindDone || {}).length;
  const lostN = Object.keys(l.mindLost || {}).length;
  const viewHtml = MIND_VIEW ? `<div class="panel-text" style="color:#f2dfb2">${MIND_VIEW}</div>` : '';
  const body = mins.length
    ? mins.map(mindCardHtml).join('')
    : `<div class="panel-text">心上暂时没有事。去广场、丹房、剑冢、渡劫台这些地方走一走——人会当面开口。</div>
       <div class="panel-text" style="opacity:.5">答应下来的事会一直挂在这儿，直到你交差、或者放下。</div>`;
  const readyN = mins.filter((m) => life.mindReady(state, m)).length;
  // 本世随机同行者也是「打过交道的人」；档名统一用人物卡那套，别一处一个叫法
  const metIds = life.personList(state).filter((p) => p.seen && p.met);
  const metRow = metIds.length
    ? `<div class="panel-text" style="opacity:.55">这一世打过交道：${metIds
      .map((p) => `${p.name}（${life.favorTierOf(state, p.id).name}）`)
      .join('、')}</div>`
    : '';
  const titles = (obj) => Object.keys(obj || {})
    .map((id) => (life.mindDef(id) || {}).title)
    .filter(Boolean);
  const doneTitles = titles(l.mindDone);
  // 「搁下」是人走了、不算失约；「失约」「放下」才是未了。分开列，并带上年份与原因
  const lostEntries = Object.keys(l.mindLost || {})
    .map((id) => ({ title: (life.mindDef(id) || {}).title, info: life.mindLostInfo(state, id) }))
    .filter((x) => x.title);
  const shelved = lostEntries.filter((x) => x.info && x.info.why === 'shelved');
  const unfulfilled = lostEntries.filter((x) => !x.info || x.info.why !== 'shelved');
  const fmtLost = (arr) => {
    const s = arr.slice(-12);
    return (arr.length > 12 ? `共 ${arr.length} 件，近 12 件：` : '')
      + s.map((x) => `${x.title}<span style="opacity:.6">（${x.info.year} 岁 · ${x.info.label}）</span>`).join('、');
  };
  const doneRow = doneTitles.length
    ? `<div class="panel-text" style="opacity:.5">了结过的：${doneTitles.join('、')}</div>`
    : '';
  const lostRow = unfulfilled.length
    ? `<div class="panel-text" style="opacity:.36">没能了结的：${fmtLost(unfulfilled)}</div>`
    : '';
  const shelvedRow = shelved.length
    ? `<div class="panel-text" style="opacity:.5">搁下的（人不在了，不算失约）：${fmtLost(shelved)}</div>`
    : '';
  const partyIds = life.partyOf(state);
  const mood = life.partyMood(state);
  const moodTxt = mood.tone !== 'plain'
    ? `<span class="pm-mood ${mood.tone}" title="${mood.note}">${mood.name}</span>　<span style="opacity:.55">${mood.note}</span>` : '';
  const moodRule = partyIds.length < 2
    ? '再邀一人同行，才看得出这两人合不合得来。'
    : mood.tone === 'awkward'
      ? '两人合不来：产出少些、战败多折一年。一起赢两场，或办成一件两个人的事，就能翻篇。'
      : mood.tone === 'eased' ? '旧账翻篇了。这一程走得比从前顺。' : '做得多一件，斗得少折寿。';
  const partyRow = partyIds.length
    ? `<div class="panel-text" style="opacity:.78">同行：${partyIds.map((id) => life.personDefOf(state, id).name).join('、')}　${moodTxt}
        <div style="opacity:.52;font-size:11px;margin-top:3px">${moodRule}</div></div>`
    : '';
  const keeps = life.keepsakeList(state);
  const keepsRow = keeps.length
    ? `<div class="panel-text" style="opacity:.72">这一世攒下的东西：${keeps
      .map((k) => `<br><b style="color:#f2dfb2;font-weight:400">${k.name}</b> · ${k.desc}<span style="opacity:.5">（${k.from ? `${k.from} · ` : ''}${k.year} 岁）</span>`)
      .join('')}</div>`
    : '';
  const memoRow = (l.relicMemo || []).length
    ? `<div class="panel-text" style="opacity:.4">前世带回来的：${l.relicMemo.join('、')}　<span style="opacity:.7">人得重新认识。</span></div>`
    : '';
  const dueSoon = mins.filter((m) => !life.mindReady(state, m) && life.mindLeft(state, m) <= 2);
  const dueSoonRow = dueSoon.length
    ? `<div class="panel-text" style="color:#f0d79a">未了之事：${dueSoon
      .map((m) => `${(life.mindDef(m.id) || {}).title || '那件事'}（${life.mindLeft(state, m) <= 0 ? '今年到期' : `还剩 ${life.mindLeft(state, m)} 年`}）`)
      .join('、')}</div>`
    : '';
  const head = `<div class="panel-title">心事<span>答应过的人，和答应过自己的事</span></div>
    ${viewHtml}
    ${dueSoonRow}
    <div class="panel-text">这一世了结 <b>${doneN}</b> 件，未了 <b>${unfulfilled.length}</b> 件${shelved.length ? `；另有 <b>${shelved.length}</b> 件随人离开而搁下，不算失约` : ''}。${mins.length ? `心上还挂着 ${mins.length} 件${readyN ? `，其中 ${readyN} 件可以去交差了` : ''}。` : ''}</div>
    ${metRow}
    ${doneRow}
    ${lostRow}
    ${shelvedRow}
    ${partyRow}
    ${keepsRow}
    ${memoRow}`;
  return `${head}
    ${body}
    <div class="panel-text" style="opacity:.42">采过的药、炼过的丹、去过的山头，都记在这些事上。期限一过，就变成"没做成的事"。</div>
    <button class="btn ghost" id="mind-close2" data-close>收起（Esc）</button>`;
}

/* =============================== 人物栏 / 人物卡 ===============================
   左边那一栏按"现在最该找谁"排：能交差的、托了事的、同行着的、亲近的、见过的、没见过的。
   点开是这个人本身：他是谁、你们到哪一步了、他托过什么、能送什么、肯不肯一起走。 */
let PERSON_VIEW = null;
let PERSON_GIFT_OPEN = false;

function personSortKey(p) {
  if (p.gone) return 90;
  if (p.ready) return 0;
  if (p.fate) return 0.5;
  if (p.active.length) return 1;
  if (p.inParty) return 2;
  if (p.favor >= 35) return 3;
  if (p.met) return 4;
  return 5;
}

/* 近事：将来一定会发生的事。潮汐、大比、上台、破境——原来散在各处，
   玩家得自己拼；现在摆在这一栏顶上，按「离得多近」排序。 */
function renderUpcoming() {
  const box = document.getElementById('pr-events');
  if (!box) return;
  const l = life.ensure(state);
  const rows = [];
  // 此生所求：这一世的重心。没立愿就不占位；立了，就一直排在近事第一行。
  const ri = life.runInfo(state);
  if (ri) {
    rows.push({
      t: `此生所求 · ${ri.name}`,
      v:
        ri.status === 'done'
          ? '成了'
          : ri.status === 'failed'
          ? '没成'
          : `${ri.label} · 还有 ${ri.left} 年`,
      now: ri.status === 'active' && ri.left <= 5,
      dim: ri.status !== 'active',
      k: ri.status === 'active' ? -1 : 94,
      goto: 'bio',
    });
  }
  // 命里人：一个人就是一条线，线走到哪一幕，近事栏里要看得见。
  const fi = life.fateInfo(state);
  if (fi) {
    rows.push({
      t: `命里人 · ${fi.name}`,
      v:
        fi.status === 'done'
          ? fi.endingName || '已了'
          : fi.status === 'gone'
          ? '不在了'
          : `第${fi.act + 1}幕 · 还有 ${fi.left} 年`,
      now: fi.status === 'active' && fi.left <= 3,
      dim: fi.status !== 'active',
      k: fi.status === 'active' ? -0.5 : 95,
      goto: 'person',
      arg: fi.id,
    });
  }
  // 山门年景：这座山也有它自己的一世。还没走完就报下一幕，走完就报它落在哪。
  const mi = life.mountainInfo(state);
  // 大劫是不是真的经历过：跳年时前面的幕会被写成 seen，只有 played 才算数。
  const mtCal = mi.calamityPlayed;
  const mtWhen = mi.left <= 0 ? '就在今年' : mi.left === 1 ? '明年' : `还有 ${mi.left} 年`;
  const mtVal = mi.next
    ? `下一回 · ${mi.nextName} · ${mtWhen}`
    : mtCal
      ? mi.saved === 1
        ? '大劫 · 守住了'
        : mi.saved === -1
          ? '大劫 · 没守住'
          : '大劫 · 半存'
      : mi.missed
        ? `${mi.curName} · ${mi.missed} 段不在`
        : mi.curName;
  rows.push({
    t: `山门 · ${mi.cur ? mi.cur.name : '未定'}`,
    v: mtVal,
    now: !!mi.next && mi.left <= 3,
    dim: !mi.next,
    k: mi.next ? mi.left : 96,
    goto: 'sect',
  });
  // 宗门大比：金丹前每六年点一次名
  if (life.dslOpen(state)) {
    const due = life.dslIsDue(state);
    const n = Math.max(0, life.DSL_EVERY - ((l.year || 0) - (l.dsl.last || 0)));
    rows.push({ t: '宗门大比', v: due ? '已点到你了' : `还有 ${n} 年`, now: due, soon: !due && n <= 2, k: n, goto: 'dsl' });
  }
  // 甲子潮汐：六十年一回，窗口五年
  const jz = life.jiaziInfo(state);
  if (jz.open) {
    rows.push({ t: '甲子潮汐', v: jz.entered ? '这一轮已入过' : `开窗 · 到 ${jz.closeAt} 岁闭`, now: true, k: 0, goto: 'world' });
  } else {
    const n = Math.max(0, jz.openAt - l.year);
    rows.push({ t: '甲子潮汐', v: `还有 ${n} 年`, soon: n <= 5, k: n, goto: 'world' });
  }
  // 渡劫台：走完四处、道行到了，才轮得到你站上去
  const doneN = TRIB_PLACES.filter((k) => state.done[k]).length;
  const dao = life.daoOf(state);
  const tribReady = doneN >= TRIB_NEED && dao >= 150 && !(state.tribulation && state.tribulation.ok);
  if (!state.tribulation) {
    rows.push({
      t: '渡劫台',
      v: tribReady ? '可以上台了' : `走完 ${doneN}/${TRIB_NEED} 处 · 道行 ${dao}`,
      now: tribReady,
      dim: !tribReady,
      k: tribReady ? 0 : 99,
      goto: 'tribulation',
    });
  }
  // 破境：门槛到了就是一句话
  const cap = life.daoCap(state);
  if (cap !== Infinity) {
    const ready = dao >= cap - 1;
    rows.push({ t: `破境 · ${life.rankOf(state).name}`, v: ready ? '可以破了' : `道行 ${dao}/${cap}`, now: ready, k: ready ? 0 : 98, goto: 'breakthrough' });
  }
  // 因果：账上挂着的事，到期的那几条比大比更该先看见
  if (typeof life.ledgerSummary === 'function') {
    const lg = life.ledgerSummary(state);
    if (lg.n) {
      const left = lg.next ? life.ledgerLeft(state, lg.next) : 0;
      rows.push({
        t: '因果账',
        v: lg.dueN ? `${lg.dueN} 条到期了` : `最近一条 ${left} 年后`,
        now: lg.dueN > 0,
        soon: !lg.dueN && lg.soonN > 0,
        k: lg.dueN ? 0 : 40 + left,
        goto: 'ledger',
      });
    }
  }
  // 这一章：不是每年都有事，但「该做什么」得一直挂在眼前
  if (typeof life.chapterInfo === 'function') {
    const ch = life.chapterInfo(state);
    rows.push({
      t: `第${'一二三四'[ch.n]}章 · ${ch.name}`,
      v: ch.done ? '已做成' : ch.missed ? '这一章错过了' : ch.goalShort,
      now: false,
      dim: ch.done || ch.missed,
      k: ch.done || ch.missed ? 93 : 6,
      goto: 'bio',
    });
  }
  rows.sort((a, b) => a.k - b.k);
  box.innerHTML = `<div class="pr-ev-title">近 事</div>${rows
    .map(
      (r) =>
        `<div class="pr-ev${r.now ? ' now' : r.soon ? ' soon' : ''}${r.dim ? ' dim' : ''}" data-goto="${r.goto}" data-arg="${r.arg || ''}"><span>${r.t}</span><b>${r.v}</b></div>`
    )
    .join('')}`;
  // 侧栏不在面板里，data-goto 不会自动绑上：自己绑一次
  box.querySelectorAll('[data-goto]').forEach((b) =>
    b.addEventListener('click', () => openPanel(b.dataset.goto, b.dataset.arg || undefined)));
}

function renderPeopleRail() {
  const box = document.getElementById('people-list');
  if (!box) return;
  // 只记见过的人。met 对固定档案人物恒为 true，真正「打过照面」要看 seen；
  // 没接触过的连立绘都不该先露出来。syncHud 每次都重画，遇上新人会自动补进来。
  const people = life.personList(state).filter((p) => p.seen).slice()
    .sort((a, b) => personSortKey(a) - personSortKey(b) || b.favor - a.favor);
  const party = life.partyOf(state);
  const ph = document.getElementById('pr-party');
  if (ph) ph.textContent = party.length ? `同行 ${party.length}/${life.PARTY_MAX}` : '尚无同行';
  const readyN = people.filter((p) => p.ready).length;
  const taskN = people.filter((p) => p.active.length && !p.ready).length;
  const stat = document.getElementById('pr-stat');
  const mood = life.partyMood(state);
  const moodRow = party.length >= 2 && mood.tone !== 'plain'
    ? `<div class="pr-mood ${mood.tone}" title="${mood.note}">${mood.name}<i>${mood.tone === 'awkward' ? '别扭' : mood.tone === 'eased' ? '已翻篇' : '顺手'}</i></div>`
    : '';
  if (stat) stat.innerHTML = ((readyN || taskN)
    ? `<b>${readyN}</b> 件可交差　<b>${taskN}</b> 人托了事`
    : '眼下没人等你') + moodRow;
  // 岗位上的那些人：奇遇里露过一次面，就该在栏里有个位置，也有自己的来历
  // （CAST_INFO 必须留在函数内初始化，见上方说明：顶层 const 会被 rollup 延后，首屏 syncHud 会踩空）
  const CAST_INFO = {
    dan: {
      title: '丹房 · 守炉的人',
      story: ['你在丹房门口第一次见他。他正把一筐药往里挪，怕你踩到。',
        '他添柴不用眼睛看，听火声就知道该添几根。炸过一回炉，那以后没让人替他点过火。'],
    },
    sword: {
      title: '剑冢 · 看剑的人',
      story: ['剑冢风大。你上去那天，他正把一柄剑插回土里，风把话撕碎了，你只听清半句。',
        '碑上的名字被磨平过一片，他不肯说是谁磨的。你若问，他就转过去看剑。'],
    },
    library: {
      title: '藏经阁 · 抄经的人',
      story: ['藏经阁的窗朝北，光一直不够。他抄经抄了半辈子，指尖是墨色。',
        '他说抄错的字不要涂，留着，让人知道这里出过错。'],
    },
    elder: {
      title: '宗门 · 长老',
      story: ['他在广场上主持过很多回事。你测灵根那天，他念你的名字念得很快。',
        '他记得山上每一个下去没上来的人，册子不离身。'],
    },
    wander: {
      title: '山外 · 路上的人',
      story: ['你是在山道拐角撞见他的。他背着个破了口的包袱，说山上的雾比山下白。',
        '他不问你去哪儿，只说自己是路过的。'],
    },
  };
  const knownNames = new Set(people.map((p) => p.name));
  const castRows = Object.entries(state.cast || {})
    .filter(([, c]) => c && c.name && (!knownNames.has(c.name) || c.pid))
    .map(([role, c]) => {
      const info = CAST_INFO[role] || CAST_INFO.wander;
      const face = c.file && portraitUrl(c.file, 256, c.pid || c.id)
        ? `<img class="pr-face${portraitIsH04r(c.file, c.pid || c.id) ? ' h04r' : ''}"${portraitAttrs(c.file, 'thumb', '30px', c.pid || c.id)} alt="" data-name="${attrEsc(c.name)}" onerror="__lxPortraitFail(this)">`
        : `<div class="pr-face noart">${c.name.slice(0, 1)}</div>`;
      return `<div class="pr-item" data-person="${c.pid || c.id}">${face}
        <div class="pr-txt"><div class="pr-name">${c.name}</div>
        <div class="pr-sub">${info.title}</div></div></div>`;
    });
  // 第一次进山是收着的；真遇上人了，才把它推出来，让人知道这一栏有用
  if (railPref === null && (people.length || castRows.length)) setRailClosed(false, true);
  box.innerHTML = (people.length || castRows.length)
    ? people.map((p) => {
      const badges = [];
      if (p.gone) {
        badges.push('<span class="pr-badge gray">走</span>');
      } else {
        if (p.fate) badges.push('<span class="pr-badge" style="background:rgba(242,223,178,.92);color:#1a140a">命</span>');
        if (p.ready) badges.push('<span class="pr-badge ready">交差</span>');
        else if (p.active.length) badges.push(`<span class="pr-badge task">事${p.active.length}</span>`);
        else if (p.inParty) badges.push('<span class="pr-badge party">队</span>');
      }
      const badge = badges.join('');
      const face = p.art && portraitUrl(p.art, 256, p.id)
        ? `<img class="pr-face${portraitIsH04r(p.art, p.id) ? ' h04r' : ''}"${portraitAttrs(p.art, 'thumb', '30px', p.id)} alt="" data-name="${attrEsc(p.name)}" onerror="__lxPortraitFail(this)">`
        : `<div class="pr-face noart">${p.name.slice(0, 1)}</div>`;
      const cls = ['pr-item', p.gone ? 'gone' : '',
        (p.ready || p.active.length) ? 'hot' : ''].filter(Boolean).join(' ');
      const sub = p.gone ? '已不在山上' : `${p.tier.name} · ${p.title}`;
      return `<div class="${cls}" data-person="${p.id}">${face}
        <div class="pr-txt"><div class="pr-name">${p.name}</div>
        <div class="pr-sub">${sub}</div></div>${badge}</div>`;
    }).join('') + castRows.join('')
    : '<div style="padding:14px 12px;font-size:11px;opacity:.42;line-height:1.8">还没遇上谁。<br>见过的人，会自己记进这一栏。</div>';
  const foot = box.parentElement?.querySelector('.pr-foot');
  if (foot) foot.textContent = people.length ? '点一个人，看看他是谁' : '遇上的人会记在这里';
  box.querySelectorAll('[data-person]').forEach((el) => {
    el.addEventListener('click', () => {
      PERSON_VIEW = null;
      PERSON_GIFT_OPEN = false;
      openPanel('person', el.dataset.person);
    });
  });
}

/* 第一次进山：把栏收起来，先把画留给人。
 * 遇上第一个人、或有可交差的事，它自己会开（见 renderPeopleRail）。 */
function setRailClosed(closed, remember) {
  document.body.classList.toggle('rail-closed', closed);
  if (railButton) {
    railButton.textContent = closed ? '人物 ›' : '人物 ‹';
    railButton.setAttribute('aria-expanded', String(!closed));
    railButton.title = closed ? '展开人物栏' : '收起人物栏';
  }
  if (remember) {
    railPref = closed ? '1' : '0';
    try { localStorage.setItem('lingxu.rail.closed', railPref); } catch { /* 隐私模式忽略 */ }
  }
  // 栏开合会改变舆图边缘热点的可点范围；过渡结束后再排一次
  requestAnimationFrame(clampSpotLabels);
  setTimeout(clampSpotLabels, 230);
}
setRailClosed(railPref !== '0', false);
railButton?.addEventListener('click', () =>
  setRailClosed(!document.body.classList.contains('rail-closed'), true));

function personItemNames(ids) {
  return ids.map((k) => (life.mindDef(k) || {}).title).filter(Boolean).join('、') || '没有';
}

function panelPerson(id) {
  let p = life.personList(state).find((x) => x.id === id);
  // 岗位抽到的角色不在 personList（常驻名单）里，但有人物志：直接用 personDefOf 兜底构造
  if (!p) {
    const d = life.personDefOf(state, id);
    if (!d) return '<div class="panel-text">查无此人。</div>';
    const favor = life.favorOf(state, id);
    p = {
      id, name: d.name, title: d.title, role: d.role, scene: d.scene, art: d.art, intro: d.intro, def: d,
      favor, tier: life.favorTier(favor), met: true, seen: true, gone: false,
      inParty: life.partyOf(state).includes(id),
      active: [], done: [], lost: [], keeps: [],
    };
  }
  const d = p.def;
  const l = life.ensure(state);
  const next = life.favorNext(state, id);
  const tiers = life.FAVOR_TIERS;
  const bio = (d.bio || []).map((b) => {
    const t = tiers.find((x) => x.at === b.at);
    return `<p class="${p.favor >= b.at ? '' : 'locked'}">${p.favor >= b.at
      ? b.text
      : `（亲疏到了「${t ? t.name : '更近一些'}」，他才会说起这一段）`}</p>`;
  }).join('');
  const tags = (d.traits || []).map((t) => `<span>${t}</span>`).join('');
  const art = d.art && portraitUrl(d.art, 1024, p.id)
    ? `<img class="pp-art${portraitIsH04r(d.art, p.id) ? ' h04r' : ''}"${portraitAttrs(d.art, 'panel', '116px', p.id)} alt="" data-name="${attrEsc(p.name)}" onerror="__lxPortraitFail(this)">`
    : `<div class="pp-art noart">${p.name.slice(0, 1)}</div>`;
  const tierNote = p.gone ? '他已不在山上' : (next ? `离「${next.name}」还差 ${next.at - p.favor} 分` : '已经不必再近了');
  // 周砚不归固定人物志管：他的近况由 rivalTick 每年写一次，这里只读
  const rivalNow = id === life.RIVAL_ID
    ? `<div class="pp-sec"><h4>近况</h4>
        <p style="margin:4px 0 0;line-height:1.8">${
          l.rival && l.rival.dead ? '他已经不在了。剑留在剑冢，没人去拔。'
            : (l.rival && l.rival.last) || '你还没听说过他的近况。'
        }</p>
        <p style="margin:4px 0 0;opacity:.5;font-size:11.5px">${
          l.rival ? `今年 ${l.rival.age} 岁 · 战力 ${l.rival.power} · ${l.rival.dead ? '已故' : '还在山上'}` : ''
        }</p>
      </div>`
    : '';
  const itemName = (k) => (life.ITEMS[k] || {}).name || (items.BY_ID[k] || {}).name || k;

  const minds = p.active.map((m) => {
    const def = life.mindDef(m.id);
    return `<div class="pp-mind">· <b>${def ? def.title : ''}</b>　${life.mindReady(state, m)
      ? '可以去交差了' : `还剩 ${life.mindLeft(state, m)} 年`}</div>`;
  }).join('');
  const keeps = p.keeps.map((k) => `<b>${k.name}</b> · ${k.desc}`).join('<br>');

  let acts = '';
  if (!p.gone) {
    // 最该先做的排前面：有托付就「一起去办」，没有就「说说话」
    const btns = [
      p.active.length ? '<button class="btn ghost main" data-act="together">一起去办</button>' : '',
      '<button class="btn ghost main" data-act="talk">说说话</button>',
      `<button class="btn ${PERSON_GIFT_OPEN ? 'gold' : 'ghost'}" data-act="gift">赠礼</button>`,
      p.inParty ? '<button class="btn ghost" data-act="leave">请他先回</button>'
        : '<button class="btn ghost" data-act="invite">邀他同行</button>',
      `<button class="btn ghost risk-btn" data-act="gamble" title="押一份人情：成 亲疏 +6 · 道行 +5 · 灵石 +4；败 亲疏 −10 · 灵石 −4 · 结一笔仇账">押人情 · 检定（成算 ${life.riskRateParts(state, 'favor', { who: id }).pct}%）</button>`,
      '<button class="btn ghost" data-act="goto">去看看</button>',
    ];
    acts = `<div class="pp-acts">${btns.filter(Boolean).join('')}</div>`
      + '<div class="pp-hint risk-hint">押人情豪赌：成 亲疏 +6 · 道行 +5 · 灵石 +4；败 亲疏 −10 · 灵石 −4 · 结一笔仇账。成算只看亲疏、悟、境、道行与心魔。</div>'
      + (p.inParty && p.active.length
        ? '<div class="pp-hint">他在队里：一起去办，这一步能走两步。</div>' : '');
  }

  const po = life.personOf(state, id);
  const giftLeft = Math.max(0, life.GIFT_PER_YEAR - (po.giftYear === l.year ? po.gifts : 0));
  const giftItems = life.BAG_ORDER.filter((k) => (l.bag[k] || 0) > 0);
  // G-03：炼出来的有名字丹符也能当礼送（数据在 l.items，不在 bag）。
  const namedGiftItems = Object.keys(l.items || {}).filter((k) => (l.items[k] || 0) > 0 && items.BY_ID[k] && ['pill', 'charm'].includes(items.BY_ID[k].kind));
  const giftKeyOf = (k) => (k.startsWith('p_') ? 'pill' : (/^(t_|c_)/.test(k) ? 'charm' : k));
  const giftMark = (k) => {
    const key = giftKeyOf(k);
    return (d.like || []).includes(k) || (d.like || []).includes(key) ? '<em class="like">喜</em>'
      : (d.hate || []).includes(k) || (d.hate || []).includes(key) ? '<em class="hate">不收</em>' : '';
  };
  const giftCount = (k) => (l.bag[k] || l.items[k] || 0);
  const gifts = PERSON_GIFT_OPEN
    ? `<div class="pp-sec"><h4>送他一件（今年还能送 ${giftLeft} 回）</h4>
        <div class="pp-gifts">${giftItems.length || namedGiftItems.length
      ? [...giftItems, ...namedGiftItems].map((k) => `<button class="pp-gift" data-gift="${k}">${giftMark(k)}<b>${itemName(k)}</b><small>×${giftCount(k)}</small></button>`).join('')
      : '<span style="opacity:.5">你手上空空的。</span>'}</div>
        <div class="panel-text" style="opacity:.5;font-size:11.5px">他喜欢：${(d.like || []).map(itemName).join('、') || '说不准'}　·　不收：${(d.hate || []).map(itemName).join('、') || '没听说'}</div>
      </div>`
    : '';

  const view = PERSON_VIEW ? `<div class="pp-line">${PERSON_VIEW}</div>` : '';
  // 命里人：这张人物卡不只是亲疏，还有一条走到第几幕的线。
  const fateBlock = (() => {
    const fi = life.fateInfo(state);
    if (!fi || fi.id !== id) return '';
    const tone = fi.status === 'done' ? '#9fc9a0' : fi.status === 'gone' ? '#c98b6a' : '#e8c98a';
    const tail = fi.status === 'active'
      ? `第${fi.act + 1}幕 · ${fi.actName} · 还有 ${fi.left} 年`
      : fi.verdict || fi.line;
    return `<div class="pp-sec pp-fate">
      <h4 style="color:${tone}">命里人 · ${fi.actName}</h4>
      <div class="pp-mind" style="color:${tone}">${tail}</div>
      <div class="pp-mind" style="opacity:.66;margin-top:4px">${fi.line}</div>
      <div class="bar" style="margin-top:9px"><span>命</span><i><b style="width:${(fi.pct * 100).toFixed(1)}%;background:linear-gradient(90deg,#c9a86a55,#c9a86a)"></b></i><em>${fi.status === 'done' ? '已了' : `${Math.min(4, fi.act + 1)}/4`}</em></div>
    </div>`;
  })();
  // 条上标出四道坎：玩家得看得见「下一档在哪」，而不是只看见一个数字
  const ticks = tiers.filter((t) => t.at > 0 && t.at < 100)
    .map((t) => `<i class="pp-tick${p.favor >= t.at ? ' on' : ''}" style="left:${t.at}%" title="${t.name} · ${t.at}"></i>`)
    .join('');

  // 他不是一个人跟着你：队里还有谁，那两人合不合得来，都该在他这张卡上看得见
  const partyIds = life.partyOf(state);
  const mood = life.partyMood(state);
  const mateId = partyIds.find((x) => x !== id);
  const pairRule = mood.tone === 'awkward'
    ? '产出与斗法都打折；一起赢两场，或办成一件两个人的事，就能翻篇。'
    : mood.tone === 'eased' ? '旧账翻篇了，加成回来一点。'
      : mood.tone === 'warm' ? '两人合得来，产出、道行、斗法都快些。' : '寻常搭伴，不偏不倚。';
  const pairBlock = (p.inParty && mateId)
    ? `<div class="pp-sec pp-pair ${mood.tone}"><h4>同行的另一位 · ${mood.name}</h4>
        <div class="pp-pair-name">${life.personDefOf(state, mateId).name}</div>
        <div class="pp-pair-note">${mood.note || '两个人搭伴，倒也没什么话。'}</div>
        ${mood.lines.join ? `<div class="pp-pair-line">${mood.lines.join}</div>` : ''}
        <div class="pp-pair-rule">${pairRule}</div>
      </div>`
    : '';

  // 这些年，你们之间：这一世和这个人之间落过账的事（按年倒序，最近八条）
  const shared = l.chronicle.filter((c) => c.npc === id).slice(-8).reverse();
  const sharedBlock = `<div class="pp-sec pp-shared"><h4>这些年，你们之间</h4>${
    shared.length
      ? `<div class="chron">${shared
          .map((c) => `<div class="chron-row"><span class="cy">第${c.year}年</span><span class="ct">${c.text}</span></div>`)
          .join('')}</div>`
      : '<div class="pp-mind" style="opacity:.45">还没什么值得记下的。日子还长。</div>'
  }</div>`;

  return `
    ${hourTipHtml('gift')}
    <div class="pp-head">${art}<div style="flex:1;min-width:0">
      <div class="pp-title">${p.met ? p.name : '？？？'}</div>
      <div class="pp-role">${p.met ? `${d.title} · ${d.role}` : '还没打过照面'}</div>
      <div class="pp-intro">${p.met ? d.intro : '山里人不少。有些要走近了，才知道姓名。'}</div>
      <div class="pp-tags">${tags}</div>
      <div class="pp-bar"><span style="font-size:11.5px;letter-spacing:.1em;color:#e8c98a">${p.tier.name} · ${p.tier.note}</span>
        <i><b style="width:${Math.min(100, p.favor)}%"></b>${ticks}</i>
        <small>亲疏 ${p.favor}/100　${tierNote}　${p.inParty ? '· 同行中' : ''}</small></div>
    </div></div>
    ${fateBlock}
    ${view}
    ${pairBlock}
    ${d.meet && p.met ? `<div class="pp-sec pp-meet"><h4>初遇</h4><p style="margin:4px 0 0;opacity:.82;font-style:italic;line-height:1.7">${d.meet}</p></div>` : ''}
    ${sharedBlock}
    ${rivalNow}
    <div class="pp-sec pp-bio"><h4>小传</h4>${bio}</div>
    <div class="pp-sec"><h4>与你的牵扯</h4>
      ${minds || '<div class="pp-mind" style="opacity:.5">这会儿没托你什么事。</div>'}
      <div class="pp-mind" style="margin-top:6px;opacity:.68">了结过：${personItemNames(p.done)}</div>
      <div class="pp-mind" style="opacity:.5">没能了结：${personItemNames(p.lost.filter((k) => (life.mindLostInfo(state, k) || {}).why !== 'shelved'))}</div>
      ${p.lost.some((k) => (life.mindLostInfo(state, k) || {}).why === 'shelved')
        ? `<div class="pp-mind" style="opacity:.45">搁下的（人不在了，不算失约）：${personItemNames(p.lost.filter((k) => (life.mindLostInfo(state, k) || {}).why === 'shelved'))}</div>` : ''}
      ${keeps ? `<div class="pp-mind" style="margin-top:6px">从他那儿得来的：${keeps}</div>` : ''}
    </div>
    ${gifts}
    ${acts}
    <button class="btn ghost" data-close>收起（Esc）</button>`;
}

function bindPerson(id) {
  // 亲疏越过交心/生死之交：百册新录一笔，提示一句
  const crossNote = (r) => {
    if (!r || !r.ok || r.favor == null || !r.delta) return '';
    const b = r.favor - r.delta;
    if (b < 85 && r.favor >= 85) return '　·　百册新录：生死之交';
    if (b < 60 && r.favor >= 60) return '　·　百册新录：知己';
    return '';
  };
  panelRoot.querySelectorAll('[data-act]').forEach((b) => {
    b.addEventListener('click', () => {
      const a = b.dataset.act;
      if (a === 'gift') {
        PERSON_GIFT_OPEN = !PERSON_GIFT_OPEN;
        PERSON_VIEW = null;
        openPanel('person', id);
        return;
      }
      if (a === 'goto') {
        let p = life.personList(state).find((x) => x.id === id);
        if (!p) { const d = life.personDefOf(state, id); p = d ? { scene: d.scene } : null; }
        closePanel();
        if (p && p.scene && SCENES[p.scene]) renderScene(p.scene);
        return;
      }
      if (a === 'gamble') {
        const r = life.riskFavorGamble(state, id);
        PERSON_VIEW = r.check
          ? checkCardHtml(r.check, r.res)
            + (r.got && r.got.length ? `<div class="pp-line"><b>得到</b>　${r.got.join(' · ')}</div>` : '')
            + (r.paid && r.paid.length ? `<div class="pp-line"><b>付出</b>　${r.paid.join(' · ')}</div>` : '')
          : (r.text || '');
        sfx(r.ok ? 'good' : 'bad', true);
        toast(r.ok ? '押赢了。' : '押输了。');
        save();
        syncHud();
        openPanel('person', id);
        return;
      }
      let r = null;
      if (a === 'talk') r = life.talkTo(state, id);
      else if (a === 'invite') r = life.inviteCompanion(state, id);
      else if (a === 'leave') r = life.leaveParty(state, id);
      else if (a === 'together') r = life.doTogether(state, id);
      if (!r) return;
      PERSON_VIEW = `${r.text}${r.delta ? `　<span style="opacity:.55">亲疏 ${r.delta > 0 ? '+' : ''}${r.delta}</span>` : ''}${crossNote(r)}${r.back ? `<br>${r.back}` : ''}${r.banter ? `<br><span class="pp-banter">${r.banter}</span>` : ''}`;
      if (r.ok && a === 'talk') sfx('talk_tick', true);
      else if (r.ok && a === 'invite') sfx('good', true);
      const inviteToast = `${r.name || '他'}与你同行${r.mood && r.tone !== 'plain' ? ` · ${r.mood}` : ''}`;
      toast(r.ok ? (a === 'invite' ? inviteToast : a === 'together' ? `同他走了一趟：${r.mindTitle || ''}` : r.text.slice(0, 22)) : r.text);
      save();
      syncHud();
      openPanel('person', id);
    });
  });
  panelRoot.querySelectorAll('[data-gift]').forEach((b) => {
    b.addEventListener('click', () => {
      const r = life.giveGift(state, id, b.dataset.gift);
      PERSON_VIEW = `${r.text}${r.delta ? `　<span style="opacity:.55">亲疏 ${r.delta > 0 ? '+' : ''}${r.delta}</span>` : ''}${crossNote(r)}${r.back ? `<br>${r.back}` : ''}`;
      if (r.ok) sfx('good', true);
      toast(r.ok ? (r.delta > 0 ? `他收下了 · 亲疏 +${r.delta}` : '他收下了') : r.text);
      save();
      syncHud();
      openPanel('person', id);
    });
  });
}

function bindMind() {
  panelRoot.querySelectorAll('[data-person-jump]').forEach((b) => b.addEventListener('click', () => {
    PERSON_VIEW = null;
    PERSON_GIFT_OPEN = false;
    openPanel('person', b.dataset.personJump);
  }));
  panelRoot.querySelectorAll('[data-mind-done]').forEach((b) => b.addEventListener('click', () => {
    const r = life.mindFinish(state, b.dataset.mindDone);
    MIND_VIEW = r.ok
      ? `${r.text}${r.merit ? `（道行 +${r.merit}）` : ''}${r.keepsake ? `<br>你收下了 <b>${r.keepsake}</b>。` : ''}${r.pairLine ? `<br><span style="color:#9fd8bd">${r.pairLine}</span>` : ''}${r.next ? `<br>心上又多了一件事：${r.next}。` : ''}`
      : r.why;
    if (r.ok) {
      codex.record(state, 'minds', b.dataset.mindDone);
      sfx('good', true);
      toast(r.keepsake ? `收下 ${r.keepsake}` : `了了一件事${r.merit ? ` · 道行 +${r.merit}` : ''}`);
    }
    save();
    syncHud();
    openPanel('mind');
  }));
  panelRoot.querySelectorAll('[data-mind-drop]').forEach((b) => b.addEventListener('click', () => {
    life.mindDrop(state, b.dataset.mindDrop);
    MIND_VIEW = '你把它放下了。没人怪你，只是这条路走不回来了。';
    save();
    syncHud();
    openPanel('mind');
  }));
}

/* ------------------------------- 因果账 -------------------------------
   欠、恩、仇、约。不是任务列表：没有"接取"这一步，做了什么，账自己就记上了；
   到了日子，人自己会来。这一页只是让你看得见欠着谁的、谁还记着。 */
let LEDGER_VIEW = null;
const LEDGER_SECTIONS = [
  { kind: 'debt', title: '借出去的钱', hint: '谁欠你' },
  { kind: 'favor', title: '人情', hint: '谁记着你' },
  { kind: 'grudge', title: '仇', hint: '谁在等你' },
  { kind: 'pact', title: '约', hint: '说好的事' },
];

function ledgerRow(e) {
  const left = life.ledgerLeft(state, e);
  const due = left <= 0;
  const kd = life.LEDGER_KINDS[e.kind] || {};
  const verb = e.kind === 'debt' ? '还' : e.kind === 'grudge' ? '有个了断' : '了';
  const off = life.ledgerOffers(state, e) || {};
  const actBtn = (o, cls = 'ghost') => (o ? `<button class="btn ${cls} lg-act" data-lg-act="${o.key}" data-lg-id="${e.id}"${o.ok ? '' : ' disabled'} title="${o.note || ''}">${o.label}</button>` : '');
  // K-17 二阶段：转 / 替还 / 以命抵 / 背业 的次要按钮行（与主四个按钮分开，避免一行挤爆）
  const altList = [off.risk, off.turn, off.transfer, off.standin, off.life, off.karma, off.fate].filter(Boolean);
  const altActs = altList.length ? `<div class="lg-acts lg-acts-alt">${altList.map((o) => actBtn(o)).join('')}</div>` : '';
  const riskNote = off.risk ? `<div class="risk-note">${attrEsc(off.risk.note)}</div>` : '';
  const rolled = e.rolled ? ` · 已缓 ${e.rolled} 回` : '';
  // 链账保护：回响卡没露面、又没到期时，「了结 / 以物抵」是灰的。
  // 只置灰不给原因，玩家会以为是坏档，所以行内明写一句。
  const chainLock = off.chainLock ? '<br><span style="color:#d8a35a;opacity:.8">链上的旧事还没找上门：等回响卡来过，或到期之后再了。</span>' : '';
  return `<div class="craft-row ledger-row"><div class="lg-main">
    <div class="row-head"><b>${w7LedgerIcon(e.kind, 15)}${e.name}<span style="opacity:.4;margin-left:8px;font-size:11px;font-weight:400">${kd.name || '账'}${e.amount > 1 ? ` ×${e.amount}` : ''}</span></b><span style="color:${due ? '#d8a35a' : 'inherit'};opacity:${due ? 1 : 0.6}">${due ? '到期了' : `还剩 ${left} 年`}</span></div>
    <span style="opacity:.66">${e.note || kd.hint || ''}</span>${chainLock}<br>
    <span style="opacity:.38">第 ${e.opened} 年记下 · 说好第 ${e.due} 年${verb}${rolled}</span>
    ${riskNote}
    <div class="lg-acts">${actBtn(off.settle, 'gold')}${actBtn(off.barter)}${actBtn(off.roll)}${actBtn(off.refuse)}</div>${altActs}
  </div><div class="lg-side">${e.who ? `<button class="btn ghost" data-person-jump="${e.who}">看看这人</button>` : ''}</div></div>`;
}

function panelLedger() {
  const l = life.ensure(state);
  const sum = life.ledgerSummary(state);
  // 「从命簿总览展开」只是进门那一下的路标：画过一次就清掉，
  // 不然点「了结 / 缓几年」重画之后，这行会一直挂在账本顶上。
  const viewHtml = LEDGER_VIEW ? `<div class="panel-text" style="color:#f2dfb2">${LEDGER_VIEW}</div>` : '';
  LEDGER_VIEW = null;
  const doneN = Object.keys(l.ledgerDone || {}).length;
  const mood = life.ledgerMood(state);
  const moodPct = Math.round(mood.delta * 100);
  const moodLine = `<div class="panel-text" style="margin-top:6px">账本问心：<b style="color:${mood.delta >= 0 ? '#8fc09a' : '#d8a35a'}">${moodPct >= 0 ? '+' : ''}${moodPct}%</b>（已计入渡劫率）${mood.done ? ` · 清账 ${mood.done} 笔` : ''}${mood.refused || mood.lapsed ? ` · 推掉 ${mood.refused} 笔、过期 ${mood.lapsed} 笔` : ''}</div>`;
  const lostVals = Object.entries(l.ledgerLost || {})
    .map(([id, v]) => ({ id, ...(typeof v === 'number' ? { year: v, why: 'lapsed' } : v) }));
  // lost 有三种去向：人走了、你主动推掉、宽限过完。原先除 shelved 外一律写「过了期」，
  // 把玩家自己推掉的那几笔也当成了拖过期，读起来像被记了一笔黑账。
  const lostWhy = { shelved: '随人离开', refused: '你推掉了', lapsed: '过了期', void: '命里无名，散了' };
  const lostRow = lostVals.length
    ? `<div class="panel-text" style="opacity:.36">没结的账：${lostVals.slice(-10)
      .map((v) => `${v.name || '那个人的事'}（${v.year} 岁 · ${lostWhy[v.why] || '散了'}）`).join('、')}</div>`
    : '';
  // 只摆有东西的那几栏：空着也写「这一栏是空的」，读起来像调试清单
  const body = LEDGER_SECTIONS.map((sec) => {
    const list = sum.list.filter((e) => e.kind === sec.kind);
    if (!list.length) return '';
    return `<div class="panel-text" style="margin-top:14px;color:#f2dfb2"><span class="lg-sec-head">${w7LedgerIcon(sec.kind, 16)}${sec.title}</span><span style="opacity:.45;margin-left:8px">${sec.hint}</span></div>
      ${list.map(ledgerRow).join('')}`;
  }).join('');
  const summary = `<div class="panel-text">账上还挂着 <b>${sum.n}</b> 条${sum.dueN ? `，其中 <b style="color:#d8a35a">${sum.dueN}</b> 条已经到期` : ''}；这一世了结 <b>${doneN}</b> 条。${sum.n ? '到期的那几条，会先找上你。' : '眼下不欠谁的，也没谁等着你。'}</div>`;
  const empty = `<div class="ledger-empty">
      <b>账上还是空的。</b>
      <span>这一世还没欠下什么，也还没谁记着你。第一笔账，往往从别人先开口开始——借出去的钱、记着的人情、没了的仇、说好的事，做了就记上，到了日子自己会来。</span>
    </div>`;
  // 前世账（K-09）：上一世带走的账，进因果账只作记认，不算进这一世的问心。
  const plg = (l.lineage && l.lineage.ledger) || null;
  const pEnd = l.lineage && l.lineage.ending;
  const prevLine = plg || pEnd
    ? `<div class="panel-text" style="opacity:.62;margin-top:10px">前世账：${pEnd ? `${pEnd.title || pEnd.key}收场` : '收场未记'}${plg ? ` · 带走 ${plg.due || 0} 笔${plg.names && plg.names.length ? `（${plg.names.join('、')}）` : ''}` : ''}${plg && plg.done ? ` · 清过 ${plg.done} 笔` : ''}。只作记认，不计这一世问心。</div>`
    : '';
  return `<div class="panel-title">因果<span>欠、恩、仇、约——到了日子，人和事自己会来</span></div>
    ${hourTipHtml('ledger')}
    ${panelBanner('keyart-b', 132, '50% 56%')}
    ${viewHtml}
    ${prevLine}
    ${sum.n ? summary + moodLine + '<div class="panel-text" style="opacity:.45">每条账下面都能动手：了结（按类给价/收获）· 以物抵 · 缓几年 · 推掉；普通账还能转（转成别类 / 转给别人）、托人代还（信得过的人：同行者或亲疏 ≥ 30）、以命抵（折寿：3 年起）或背业清账（业 +2）。链上的旧事要等它先找上门，那之前只能缓或推。</div>' + body : (doneN ? summary + moodLine : empty)}
    ${lostRow}
    <div class="panel-text" style="opacity:.4">账不是任务：没有「接取」这一步。你做了什么，它就记什么；每一条都能亲手处置——了结得问心，推掉业 +1、问心 −2%，过期也损问心。到期后宽限十二年，过了就散：仇会留下业，钱会回不来，人情会淡。</div>
    <button class="btn ghost" data-close>收起（Esc）</button>`;
}

function bindLedger() {
  panelRoot.querySelectorAll('[data-person-jump]').forEach((b) => b.addEventListener('click', () => {
    PERSON_VIEW = null;
    PERSON_GIFT_OPEN = false;
    openPanel('person', b.dataset.personJump);
  }));
  // 账本可操作：了结 / 以物抵 / 缓几年 / 推掉。改完立刻存档并重画这一页。
  panelRoot.querySelectorAll('[data-lg-act]').forEach((b) => b.addEventListener('click', () => {
    const r = life.ledgerAct(state, b.dataset.lgId, b.dataset.lgAct);
    save();
    syncHud();
    sfx(r.check ? (r.check.ok ? 'good' : 'bad') : (r.ok ? 'ledger_settle' : 'bad'), true);
    toast(r.msg);
    if (r.check) LEDGER_VIEW = checkCardHtml(r.check, r.res);
    if (r.ok) openPanel('ledger');
  }));
}

/* ------------------------------- 甲子潮汐 ------------------------------- */
function panelJiazi() {
  const l = life.initWorld(state);
  if (JIAZI_VIEW) {
    return `<div class="panel-title">出关 · 第 ${l.year} 年</div>
      ${JIAZI_VIEW.lines.map((t) => `<div class="panel-text">${t}</div>`).join('')}
      <div class="panel-text" style="opacity:.5">这一轮的东西取过就没了。下一轮在六十年后。</div>
      <button class="btn gold" id="jz-clear">知道了</button>`;
  }
  const jz = life.jiaziInfo(state);
  const ri = life.realmIndex(state);
  const r = life.REALMS[ri];
  const head = `<div class="panel-title">后山 · 甲子潮汐</div>
    <div class="panel-text">六十年一开，开窗 ${life.JIAZI_WINDOW} 年，进去 ${life.JIAZI_COST} 年。你今年 ${l.year} 岁，境界 ${r.name}——这一轮只够走到${r.tier}。</div>
    <div class="panel-text" style="opacity:.55">你没去的那些年，世界不会停。门闭了，里面的东西会被别人取走。</div>`;
  if (!jz.open) {
    return `${head}
      <div class="panel-text">门闭着。下一轮在 ${jz.openAt} 岁，还有 ${Math.max(0, jz.openAt - l.year)} 年。${jz.taken ? '上一轮你没进，有人替你进去了。' : ''}</div>
      <div class="panel-text" style="opacity:.45">等得起等不起，看你还能活几年，也看这六十年里山上会变成什么样。</div>
      <button class="btn ghost" id="jz-normal">改走宗门常设试炼</button>
      <button class="btn ghost" data-close>收起（Esc）</button>`;
  }
  if (jz.entered) {
    return `${head}<div class="panel-text">这一轮你已经进去过了。一甲子只进得一次。</div>
      <button class="btn ghost" id="jz-normal">改走宗门常设试炼</button>
      <button class="btn ghost" data-close>收起（Esc）</button>`;
  }
  return `${head}
    <div class="panel-text">门开着，到 ${jz.closeAt} 岁闭。${l.mount ? `${l.mount.name}在，五年窗里你还来得及绕去别处。` : '没有坐骑，五年窗只够走单程。'}</div>
    <div class="panel-text" style="opacity:.45">${r.tier}能带出的：${['药 ×2', '符 ×1', '玉 ×1', '信物 ×1', '丹 ×1'][ri]}。境界不够的人，连更深的门都看不见。</div>
    <button class="btn gold" id="jz-go">随潮汐入内（${life.JIAZI_COST} 年）</button>
    <button class="btn ghost" id="jz-wait">守门等门闭（不花年数，悟 +1）</button>
    ${
      (l.bag && l.bag.tally >= 1)
        ? `<button class="btn ghost" id="jz-barter">用 1 枚信物换 2 颗丹</button>`
        : '<div class="panel-text" style="opacity:.35">有信物在身上的话，门会认得你，能换一颗丹。</div>'
    }
    <button class="btn ghost" id="jz-normal">改走宗门常设试炼</button>
    <button class="btn ghost" data-close>收起（Esc）</button>`;
}
function bindJiazi() {
  // 潮汐深处也带得出料：境界越高，带出来的东西越怪
  const JIAZI_MAT = { 0: 'm_yuncao', 1: 'm_zhusha', 2: 'm_xueshen', 3: 'm_lei_mu', 4: 'm_zhen_jiuluopan' };
  const doMode = (mode) => {
    JIAZI_VIEW = life.enterJiazi(state, mode);
    if (JIAZI_VIEW && mode === 'go' && !JIAZI_VIEW.bartered && !JIAZI_VIEW.waited) {
      const mid = JIAZI_MAT[life.realmIndex(state)];
      const m = mid && craft.MAT[mid];
      if (m) {
        craft.addMat(state, mid, 1);
        JIAZI_VIEW.lines.push(`潮汐里还带出一味${m.name}——这种地方才有，别处采不着。`);
      }
    }
    if (!afterYears()) openPanel('jiazi');
  };
  document.getElementById('jz-go')?.addEventListener('click', () => doMode('go'));
  document.getElementById('jz-wait')?.addEventListener('click', () => doMode('wait'));
  document.getElementById('jz-barter')?.addEventListener('click', () => doMode('barter'));
  document.getElementById('jz-clear')?.addEventListener('click', () => {
    JIAZI_VIEW = null;
    openPanel('world');
  });
  document.getElementById('jz-normal')?.addEventListener('click', () => {
    JIAZI_VIEW = null;
    openPanel('realm');
  });
}

/* ------------------------------- I-04 心魔三问 -------------------------------
 * 破境前 / 大限前 / 离山前各问一次。一屏三选一，可跳过，不阻塞主流程；
 * 答完写入命簿一行，结果留在大限页 / 命簿里，供图鉴与回响引用。 */
let heartQKeyOff = null;
function heartQRecap(st) {
  const l = life.ensure(st);
  const hist = (l.heartDemonQ && l.heartDemonQ.history) || [];
  if (!hist.length) return '';
  const rows = hist.slice(-3).map((h) => `${attrEsc(h.pointName)}「${attrEsc(h.a)}」`).join('；');
  return `<div class="panel-text" style="opacity:.62;font-size:12px;line-height:1.8">心魔三问 · ${rows}${l.heartDemon ? ` · 心魔 ${l.heartDemon}` : ''}</div>`;
}
function heartQHtml(q, result) {
  const pseudo = { title: `心魔三问 · ${q.pointName}`, scene: 'map' };
  if (result) {
    const cls = result.verdict === 'right' ? 'right' : result.verdict === 'wrong' ? 'wrong' : 'other';
    const label = result.verdict === 'right' ? '答对了' : result.verdict === 'wrong' ? '答错了' : '另一答';
    const bits = [];
    if (result.heartDemonAfter !== result.heartDemonBefore) bits.push(`心魔 ${result.heartDemonBefore} → ${result.heartDemonAfter}`);
    if (result.spanAfter !== result.spanBefore) bits.push(`寿元 ${result.spanBefore} → ${result.spanAfter}`);
    if (result.karmaAfter !== result.karmaBefore) bits.push(`业 ${result.karmaBefore} → ${result.karmaAfter}`);
    if (result.wuAfter !== result.wuBefore) bits.push(`悟 ${result.wuBefore} → ${result.wuAfter}`);
    if (result.lingshiAfter !== result.lingshiBefore) bits.push(`灵石 ${result.lingshiBefore} → ${result.lingshiAfter}`);
    return vnShell(pseudo, null, {
      dialogTop: `<div class="ev-kicker lx-kicker">心魔三问 · ${attrEsc(q.pointName)}</div><div class="ev-title lx-card-title">${attrEsc(q.q)}</div>`,
      dialogBody: `<div class="ev-body lx-card-body"><div class="vn-body-text"><p class="vn-page on hq-verdict ${cls}">${label}</p><p class="vn-page on">${attrEsc(result.res)}</p><p class="vn-page on">${attrEsc(result.effectText)}<br><span style="opacity:.62">${bits.join(' · ') || '没有变化'}</span></p></div></div>`,
      dialogFoot: '',
      opts: `<div class="ev-vn-optlist"><button class="lx-opt gold" id="hq-continue"><span class="lx-opt-t">继续</span></button></div>`,
    });
  }
  const strips = q.opts.map((o, i) => `<button class="lx-opt" data-hq-opt="${attrEsc(o.id)}" aria-keyshortcuts="${i + 1}">
      <i class="ev-num" aria-hidden="true">${i + 1}</i>
      <span class="lx-opt-t">${attrEsc(o.t)}</span>
      <i class="ev-chip">${attrEsc(o.effectText)}</i>
    </button>`).join('') + '<button class="lx-opt" id="hq-skip"><span class="lx-opt-t">先不理它（跳过）</span></button>';
  return vnShell(pseudo, null, {
    dialogTop: `<div class="ev-kicker lx-kicker">心魔三问 · ${attrEsc(q.pointName)}</div><div class="ev-title lx-card-title">${attrEsc(q.q)}</div>`,
    dialogBody: `<div class="ev-body lx-card-body"><div class="vn-body-text"><p class="vn-page on">${attrEsc(q.from)}</p></div></div>`,
    dialogFoot: `<div class="ev-tail">心魔 ${q.heartDemon || 0} 点 · 每点压破境成算 5%。答对只减 1 点，答错添心魔或折损。</div>`,
    opts: `<div class="ev-vn-optlist">${strips}</div>`,
  });
}
function bindHeartQ(q, result, onDone, paint) {
  if (heartQKeyOff) { heartQKeyOff(); heartQKeyOff = null; }
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    if (heartQKeyOff) { heartQKeyOff(); heartQKeyOff = null; }
    onDone && onDone();
  };
  if (result) {
    const btn = document.getElementById('hq-continue');
    if (btn) btn.addEventListener('click', () => { sfx('page', true); finish(); });
    const keyHandler = (e) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        finish();
      }
    };
    document.addEventListener('keydown', keyHandler);
    heartQKeyOff = () => document.removeEventListener('keydown', keyHandler);
    return;
  }
  const pick = (opt) => {
    if (!opt) return;
    const res = life.heartDemonAnswer(state, q.point, opt.id);
    if (!res.ok) { toast('这一问答不上了。'); return; }
    sfx(res.verdict === 'right' ? 'good' : res.verdict === 'wrong' ? 'bad' : 'page', true);
    save();
    syncHud();
    paint(res);
  };
  panelRoot.querySelectorAll('[data-hq-opt]').forEach((b) => {
    b.addEventListener('click', () => pick(q.opts.find((o) => o.id === b.dataset.hqOpt)));
  });
  const skip = document.getElementById('hq-skip');
  if (skip) skip.addEventListener('click', () => {
    life.heartDemonSkip(state, q.point);
    save();
    syncHud();
    toast('先不理它。');
    finish();
  });
  const keyHandler = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      life.heartDemonSkip(state, q.point);
      save();
      syncHud();
      toast('先不理它。');
      finish();
    } else if (e.key === '1' || e.key === '2' || e.key === '3') {
      e.preventDefault();
      pick(q.opts[Number(e.key) - 1]);
    }
  };
  document.addEventListener('keydown', keyHandler);
  heartQKeyOff = () => document.removeEventListener('keydown', keyHandler);
}
function openHeartQuestion(point, onDone) {
  const q = life.heartDemonQuestion(state, point);
  if (!q) return onDone && onDone();
  const paint = (result) => {
    if (heartQKeyOff) { heartQKeyOff(); heartQKeyOff = null; }
    sfx('open');
    panelRoot.dataset.pid = 'heartq';
    panelRoot.innerHTML = `<div class="panel ev-panel ev-enter lx-card r30-card ev-vn hq-panel">${heartQHtml(q, result)}</div>`;
    panelRoot.classList.add('open');
    syncHourGuide();
    bindHeartQ(q, result, onDone, paint);
  };
  paint(null);
  return true;
}

/* ------------------------------- 破境 ------------------------------- */
function panelBreakthrough() {
  const l = life.initWorld(state);
  const cur = life.realmIndex(state);
  const now = life.REALMS[cur];
  const next = life.REALMS[cur + 1];
  if (!next) {
    return `<div class="panel-title">破境 · ${now.name}</div>
      <div class="panel-text">已至顶境。再往上，没有路了。</div>
      <button class="btn ghost" data-close>收起（Esc）</button>`;
  }
  if (BREAK_VIEW && BREAK_VIEW.ok) {
    const bits = [];
    if (BREAK_VIEW.modeName) bits.push(`以「${BREAK_VIEW.modeName}」破境`);
    if (BREAK_VIEW.pillUsed) bits.push(`服了${BREAK_VIEW.pillUsed.quality}${BREAK_VIEW.pillUsed.name}`);
    if (BREAK_VIEW.heartDemon) bits.push(`心魔 ${BREAK_VIEW.heartDemon}`);
    return `<div class="panel-title">出关 · 第 ${l.year} 年</div>
      <div class="panel-text">${BREAK_VIEW.line}</div>
      ${bits.length ? `<div class="panel-text" style="opacity:.55;font-size:12.5px">${bits.join(' · ')}</div>` : ''}
      <div class="panel-text" style="opacity:.5">寿元长了，能多等几轮潮汐——但盯上你的人也多了。</div>
      <button class="btn gold" id="bt-clear">知道了</button>`;
  }
  const left = life.yearsLeft(state);
  const gate = life.breakGate(state);
  const options = life.breakTrialOptions(state);
  const demon = Math.max(0, l.heartDemon || 0);
  const wp = life.wayProgressOf(state);
  const wayBreak = wp.opened
    ? `修行路线：${wp.name} · 已开 ${wp.tier}/${wp.total} 篇${
        wp.next
          ? wp.nextMinRealm > cur
            ? ` · 破入${wp.nextRealm}后开《${wp.next}》`
            : ` · 下一篇《${wp.next}》`
          : ' · 走到了头'
      }`
    : '修行倾向：由你在宗门里的行动自然养成（多炼丹偏丹道，多练剑偏剑道）。';
  const failBanner = BREAK_VIEW && !BREAK_VIEW.ok
    ? `<div class="bt-fail">
        <div class="bt-fail-row"><b>上一关没开</b><button class="bt-dismiss" id="bt-clear">知道了</button></div>
        <span>${BREAK_VIEW.line}</span>
      </div>`
    : '';
  const head = `<div class="panel-title r30-break-title">破境 · ${now.name} → ${next.name}</div>
    ${hourTipHtml('break')}
    <div class="panel-text">修为顶到了这一境的边。先选怎么破，闭关 ${next.cost} 年，外面照样在走。</div>
    <div class="panel-text bt-way" style="opacity:.55;font-size:12px">${wayBreak}</div>
    <div class="four" style="grid-template-columns:repeat(2,1fr)">
      <div class="f4"><b>眼下</b><em>${now.name}</em><span>寿元 ${l.span} · 剩 ${left} 年</span></div>
      <div class="f4"><b>下一境</b><em>${next.name}</em><span>寿元延至 ${next.span} · 进${next.tier}</span></div>
      <div class="f4"><b>这一关</b><em>${next.cost} 年</em><span>闭关按修行实年算，不叠光阴</span></div>
      <div class="f4"><b>心魔</b><em>${demon}</em><span>${demon ? `每次破境 −${Math.min(20, demon * 5)}% 成算` : '还没有，强行失败会添'}</span></div>
    </div>
    <div class="panel-text" style="opacity:.55">破入${next.name}后光阴按 ${life.YEAR_FLOW[cur + 1] || 1} 倍流逝；到境小劫约 ${Math.round(life.minorTribRisk(state) * 100)}% 时只长一半寿元。</div>
    ${failBanner}`;

  if (!gate.ok) {
    let body = '';
    if (gate.code === 'dsl') {
      body = `<div class="panel-text" style="color:#e0a08a">宗门不肯替你递这一关的帖子：金丹之前要先上过一次大比的台。执事房认的不是道行，是你站过台。</div>
        <button class="btn gold" data-goto="plaza">去广场看名册</button>`;
    } else if (gate.code === 'trib') {
      body = `<div class="panel-text" style="color:#e0a08a">${gate.line}</div>
        <button class="btn gold" data-goto="tribulation">去渡劫台</button>`;
    } else if (gate.code === 'dao') {
      body = `<div class="panel-text" style="color:#e0a08a">根基未足：${next.name}这一境要道行 ${next.dao}，你现在 ${life.daoOf(state)}。悟性 ×4、丹/符/玉/剑/信物都能折算进去${
        (l.bag.tally || 0) ? `（袋里 ${l.bag.tally} 枚信物已折算 +${Math.min(3, l.bag.tally) * 4} 点根基）` : ''
      }。</div>`;
    } else if (gate.code === 'years') {
      body = `<div class="panel-text" style="color:#e0a08a">余寿不够闭这一关：要 ${next.cost} 年，你只剩 ${left} 年，还差 ${
        next.cost - left
      } 年。闭关熬不出寿元，得靠续命的丹药先把年份垫上去。</div>
        <button class="btn ghost" data-goto="alchemy">去炼丹房看看</button>
        <button class="btn ghost" data-goto="shop">去百宝阁</button>`;
    } else {
      body = `<div class="panel-text" style="color:#e0a08a">${gate.line || '这一关眼下闭不开。'}</div>`;
    }
    return `${head}${body}<button class="btn ghost" data-close>收起（Esc）</button>`;
  }

  const strips = options.map((o, i) => `<button class="lx-opt${o.available ? ' gold' : ''}" data-break-mode="${o.id}" ${o.available ? '' : 'disabled'} aria-keyshortcuts="${i + 1}">
      <i class="ev-num" aria-hidden="true">${i + 1}</i>
      <span class="lx-opt-t"><b>${o.name}</b><em class="vn-opt-note">${o.note} · 耗 ${o.costYears} 年 · ${o.effectText} · ${o.failText}</em></span>
      <i class="ev-chip">${Math.round(o.success * 100)}%</i>
    </button>`).join('');
  const bestRate = Math.round(Math.max(...options.map((o) => Number(o.success) || 0)) * 100);
  return `<div class="panel ev-panel ev-enter lx-card r30-card ev-vn break-vn">
    ${vnShell({ title: `破境 · ${now.name} → ${next.name}`, scene: 'plaza' }, null, {
      dialogTop: `<div class="ev-kicker lx-kicker">破境 · ${now.name} → ${next.name}</div><div class="ev-title lx-card-title">破境 · ${now.name} → ${next.name}</div>`,
      dialogBody: `<div class="ev-body lx-card-body"><div class="vn-body-text">
        ${hourTipHtml('break')}
        <p class="vn-page on">修为顶到了这一境的边。先选怎么破，闭关 ${next.cost} 年，外面照样在走。</p>
        <p class="vn-page on">${wayBreak}</p>
        <div class="four" style="grid-template-columns:repeat(2,1fr)">
          <div class="f4"><b>眼下</b><em>${now.name}</em><span>寿元 ${l.span} · 剩 ${left} 年</span></div>
          <div class="f4"><b>下一境</b><em>${next.name}</em><span>寿元延至 ${next.span} · 进${next.tier}</span></div>
          <div class="f4"><b>这一关</b><em>${next.cost} 年</em><span>闭关按修行实年算，不叠光阴</span></div>
          <div class="f4"><b>心魔</b><em>${demon}</em><span>${demon ? `每次破境 −${Math.min(20, demon * 5)}% 成算` : '还没有，强行失败会添'}</span></div>
        </div>
        <p class="vn-page on" style="opacity:.62">破入${next.name}后光阴按 ${life.YEAR_FLOW[cur + 1] || 1} 倍流逝；到境小劫约 ${Math.round(life.minorTribRisk(state) * 100)}% 时只长一半寿元。</p>
        ${failBanner}
      </div></div>`,
      dialogFoot: `<div class="bt-ratebar" aria-label="最高成算 ${bestRate}%"><i style="--p:${bestRate}%"></i><span>最高成算 <b>${bestRate}%</b></span></div><div class="ev-tail">三张牌都先花掉闭关 ${next.cost} 年；失败只损牌面所写，不降境界、不清空。</div>`,
      opts: `<div class="ev-vn-optlist">${strips}<button class="lx-opt" data-close><span class="lx-opt-t">收起（Esc）</span></button></div>`,
    })}
  </div>`;
}
/* 破境那一下：闭关出来，交给可复用的破境演出层。
   时长、节拍、天地异象、人物姿态、降级都在 src/break-cine.js；这里只传结果与文案。 */
function playBreak(opts, done) {
  if (typeof document === 'undefined') return done && done();
  const ok = !!(opts && opts.ok);
  // W7-A5 破境墨幕：盖在字卡上 0.9s 再散，任意键 / 点击同时跳过墨幕与字卡。
  inkTransition('break', {
    title: '破境',
    line: ok ? '骨节里响了一声，像冰河开了一道缝。' : '门没开。你把这一关记在了身上。',
  });
  clearTimeout(lifeFxTimer);
  lifeFxTotal = 0;
  return playBreakthroughCine(opts, done);
}

/* 渡劫那一下：雷云压下来，先闪两下，再落字。
   和破境共用一套骨架，只是天光是冷的；结果、代价都在这张字卡上说完。 */
/* 手艺做到头：师父把这一门最高一张方子按在手边 */
function playCraftMasteryReveal(gift) {
  if (typeof document === 'undefined' || !document.body) return;
  document.getElementById('trib-cine')?.remove();
  const el = document.createElement('div');
  el.id = 'trib-cine';
  el.className = 'tc-pass';
  el.innerHTML = `<div class="tc-cloud"></div><div class="tc-flash"></div>
    <div class="tc-inner">
      <div class="tc-kicker">手 艺 · 精 通</div>
      <div class="tc-title">一门到头</div>
      <div class="tc-line">这一次成了以后，师父没说话，只把一张旧方子按在你手边。</div>
      <div class="tc-stats"><div class="tc-stat">所得<b>《${gift.name}》</b></div><div class="tc-stat">来处<b>精通之礼</b></div></div>
    </div>
    <div class="tc-hint">点一下继续</div>`;
  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add('on'));
  sfx('seal', true);
  const flash = el.querySelector('.tc-flash');
  [180, 540].forEach((d) => setTimeout(() => {
    flash.classList.remove('on');
    void flash.offsetWidth;
    flash.classList.add('on');
  }, d));
  setTimeout(() => el.querySelector('.tc-title')?.classList.add('on'), 280);
  setTimeout(() => el.querySelector('.tc-line')?.classList.add('on'), 640);
  setTimeout(() => el.querySelector('.tc-stats')?.classList.add('on'), 980);
  let closed = false;
  const shut = () => {
    if (closed) return;
    closed = true;
    el.classList.add('out');
    setTimeout(() => el.remove(), 520);
  };
  setTimeout(shut, 3000);
  el.addEventListener('click', shut);
  document.addEventListener('keydown', function once(e) {
    if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
      document.removeEventListener('keydown', once);
      shut();
    }
  });
}

/* 剑狱带回东西时：先让玩家看见带回物，再翻命簿落账 */
function playDungeonReturn(got, loot, done) {
  if (typeof document === 'undefined' || !document.body) return done && done();
  document.getElementById('trib-cine')?.remove();
  const el = document.createElement('div');
  el.id = 'trib-cine';
  el.className = 'tc-pass';
  el.innerHTML = `<div class="tc-cloud"></div><div class="tc-flash"></div>
    <div class="tc-inner">
      <div class="tc-kicker">剑 狱 · 回 山</div>
      <div class="tc-title">有得</div>
      <div class="tc-line">剑狱的门在身后合上。你把带回来的东西一件件摆在灯下。</div>
      <div class="tc-stats"><div class="tc-stat">最深<b>第 ${got.deepest || 0} 层</b></div><div class="tc-stat">带回<b>${loot.slice(0, 3).join('、')}</b></div></div>
    </div>
    <div class="tc-hint">点一下继续</div>`;
  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add('on'));
  sfx('seal', true);
  const flash = el.querySelector('.tc-flash');
  [200, 560].forEach((d) => setTimeout(() => {
    flash.classList.remove('on');
    void flash.offsetWidth;
    flash.classList.add('on');
  }, d));
  setTimeout(() => el.querySelector('.tc-title')?.classList.add('on'), 300);
  setTimeout(() => el.querySelector('.tc-line')?.classList.add('on'), 660);
  setTimeout(() => el.querySelector('.tc-stats')?.classList.add('on'), 1000);
  let closed = false;
  const shut = () => {
    if (closed) return;
    closed = true;
    el.classList.add('out');
    setTimeout(() => el.remove(), 520);
    done && done();
  };
  setTimeout(shut, 3000);
  el.addEventListener('click', shut);
  document.addEventListener('keydown', function once(e) {
    if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
      document.removeEventListener('keydown', once);
      shut();
    }
  });
}

/* 拔剑成功：复用渡劫字卡的版式，换成剑冢的金色短镜头 */
function playSwordReveal(sw, done) {
  if (typeof document === 'undefined' || !document.body) return done && done();
  document.getElementById('trib-cine')?.remove();
  const el = document.createElement('div');
  el.id = 'trib-cine';
  el.className = 'tc-pass';
  el.innerHTML = `<div class="tc-cloud"></div><div class="tc-flash"></div>
    <div class="tc-inner">
      <div class="tc-kicker">剑 冢 · 拔 剑</div>
      <div class="tc-title">${sw.name}</div>
      <div class="tc-line">${sw.desc}<br>${sw.rule}</div>
      <div class="tc-stats"><div class="tc-stat">功德<b>+20</b></div><div class="tc-stat">所得<b>一柄剑</b></div></div>
    </div>
    <div class="tc-hint">点一下继续</div>`;
  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add('on'));
  sfx('sword_ring', true);
  const flash = el.querySelector('.tc-flash');
  [160, 520].forEach((d) => setTimeout(() => {
    flash.classList.remove('on');
    void flash.offsetWidth;
    flash.classList.add('on');
  }, d));
  setTimeout(() => el.querySelector('.tc-title')?.classList.add('on'), 260);
  setTimeout(() => el.querySelector('.tc-line')?.classList.add('on'), 620);
  setTimeout(() => el.querySelector('.tc-stats')?.classList.add('on'), 960);
  let closed = false;
  const shut = () => {
    if (closed) return;
    closed = true;
    el.classList.add('out');
    setTimeout(() => el.remove(), 520);
    done && done();
  };
  setTimeout(shut, 3000);
  el.addEventListener('click', shut);
  document.addEventListener('keydown', function once(e) {
    if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
      document.removeEventListener('keydown', once);
      shut();
    }
  });
}

function playTrib(kind, title, line, stats, done) {
  if (typeof document === 'undefined' || !document.body) return done && done();
  // W7-A5 渡劫墨幕：盖在雷云字卡上 0.9s 再散，任意键 / 点击同时跳过。
  inkTransition('trib', { title: '渡劫', line: '云压下来，台上只剩你和天。' });
  // 三种旧提示会飘在这张字卡上面：扣寿元的飘字/泛红、右上角的 toast。先收干净。
  clearTimeout(lifeFxTimer);
  lifeFxTotal = 0;
  document.querySelectorAll('.lifefx-num, .lifefx-vig').forEach((x) => x.remove());
  document.getElementById('toast')?.classList.remove('show');
  const el = document.createElement('div');
  el.id = 'trib-cine';
  el.className = `tc-${kind}`;
  el.innerHTML = `<div class="tc-cloud"></div><div class="tc-flash"></div>
    <div class="tc-inner">
      <div class="tc-kicker">渡 劫 台</div>
      <div class="tc-title">${title}</div>
      <div class="tc-line">${line}</div>
      ${stats && stats.length
        ? `<div class="tc-stats">${stats.map((g) => `<div class="tc-stat">${g[0]}<b>${g[1]}</b></div>`).join('')}</div>`
        : ''}
    </div>
    <div class="tc-hint">点一下继续</div>`;
  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add('on'));
  const flash = el.querySelector('.tc-flash');
  // 一次渡劫只落一条雷：落雷声立刻起，两闪只走天光，不叠第二条雷声。
  sfx('trib_thunder', true);
  const bang = (d) => setTimeout(() => {
    flash.classList.remove('on');
    void flash.offsetWidth;
    flash.classList.add('on');
  }, d);
  bang(180);
  bang(620);
  setTimeout(() => el.querySelector('.tc-title')?.classList.add('on'), 380);
  setTimeout(() => el.querySelector('.tc-line')?.classList.add('on'), 820);
  setTimeout(() => el.querySelector('.tc-stats')?.classList.add('on'), 1150);
  let closed = false;
  const shut = () => {
    if (closed) return;
    closed = true;
    el.classList.add('out');
    setTimeout(() => el.remove(), 520);
    done && done();
  };
  setTimeout(shut, kind === 'fail' ? 4400 : 3600);
  el.addEventListener('click', shut);
  document.addEventListener('keydown', function once(e) {
    if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
      document.removeEventListener('keydown', once);
      shut();
    }
  });
}

function bindBreakthrough() {
  document.querySelectorAll('[data-break-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.disabled) return;
      const mode = btn.dataset.breakMode;
      const before = {
        rank: life.rankOf(state).name,
        span: life.ensure(state).span,
        hp: vitals.hpMax(state),
        realm: life.realmIndex(state),
        year: life.ensure(state).year,
      };
      const res = life.breakthrough(state, mode);
      if (!res.ok && res.code !== 'failed') {
        toast(res.line || '这一关闭不开。');
        openPanel('breakthrough');
        return;
      }
      BREAK_VIEW = res;
      const after = {
        rank: life.rankOf(state).name,
        span: life.ensure(state).span,
        hp: vitals.hpMax(state),
      };
      save();
      syncHud();
      if (res.ok) {
        const gains = [];
        if (res.rankAfter && res.rankBefore && res.rankAfter !== res.rankBefore) gains.push(['境界', `${res.rankBefore} → ${res.rankAfter}`]);
        if (res.spanAfter !== res.spanBefore) gains.push(['寿元', `${res.spanBefore} → ${res.spanAfter} 年`]);
        if (after.hp !== before.hp) gains.push(['气血上限', `${before.hp} → ${after.hp}`]);
        if (res.modeName) gains.push(['破法', res.modeName]);
        if (res.pillUsed) gains.push(['服丹', `${res.pillUsed.quality}${res.pillUsed.name}`]);
        if (!gains.length) gains.push(['修为', '又深了一层']);
        playBreak({
          ok: true,
          realmBefore: before.realm,
          year: before.year,
          mode: res.mode,
          modeName: res.modeName,
          successPct: res.successPct,
          heartDemon: res.heartDemon,
          title: res.rankAfter || after.rank,
          kicker: '出 关',
          line: res.line,
          gains,
          settings: readSettings(),
        }, () => openPanel('breakthrough'));
        return;
      }
      const gains = [];
      gains.push(['境界', `${res.realmName || before.rank} · 未动`]);
      if (res.lossYears) gains.push(['寿元', `−${res.lossYears} 年（剩 ${life.yearsLeft(state)} 年）`]);
      if (res.heartDemonGain) gains.push(['心魔', `+${res.heartDemonGain}（共 ${res.heartDemon}）`]);
      if (res.pillUsed) gains.push(['丹', `${res.pillUsed.quality}${res.pillUsed.name} · 已服`]);
      playBreak({
        ok: false,
        realmBefore: before.realm,
        year: before.year,
        mode: res.mode,
        modeName: res.modeName,
        successPct: res.successPct,
        heartDemon: res.heartDemon,
        title: '未成',
        kicker: '出 关 · 未 成',
        line: res.line,
        gains,
        settings: readSettings(),
      }, () => openPanel('breakthrough'));
    });
  });
  document.querySelectorAll('[data-goto]').forEach((b) => {
    b.addEventListener('click', () => openPanel(b.dataset.goto));
  });
  document.getElementById('bt-clear')?.addEventListener('click', () => {
    const wasOk = BREAK_VIEW && BREAK_VIEW.ok;
    BREAK_VIEW = null;
    openPanel(wasOk ? 'world' : 'breakthrough');
  });
}

/* ------------------------------- 坐骑 ------------------------------- */
function panelMount() {
  const l = life.initWorld(state);
  const jz = life.jiaziInfo(state);
  const mi = life.mountInfoOf(state);
  if (l.mount && mi) {
    return `<div class="panel-title">坐骑 · ${mi.name}</div>
      <div class="panel-text">${mi.trait}。甲子开窗只有 ${life.JIAZI_WINDOW} 年，有它，你才赶得及先去一处再折返。</div>
      <div class="panel-text" style="opacity:.65">它今年 ${mi.age} 岁，大约能活到 ${mi.span} 岁，还能陪你 ${mi.left} 年。</div>
      ${
        mi.left <= 10
          ? '<div class="panel-text" style="color:#e0a08a">它老了。腿脚先衰，走一趟要歇两回。喂点好的能多拖几年，拖不住一辈子。</div>'
          : ''
      }
      <div class="panel-text" style="opacity:.5">它要养、有年岁、也会被人认出来。它不是一栏属性，是又一个会被人拿捏的地方。</div>
      <div class="panel-text" style="opacity:.45">${jz.open ? '这一轮门正开着。' : `下一轮潮汐在 ${jz.openAt} 岁。`}</div>
      <button class="btn ghost" id="mt-feed">喂养（−15 灵石，延 8 年）</button>
      <button class="btn ghost" data-close>收起（Esc）</button>`;
  }
  const cards = life.MOUNTS.map((m) => `<div class="craft-row"><div>
      <b>${m.name}</b><span>${m.trait} · 收服要 ${m.cost} 年</span>
    </div><button class="btn ghost" data-mount="${m.id}">收服</button></div>`).join('');
  return `<div class="panel-title">坐骑</div>
    <div class="panel-text">坐骑不给移速，给的是「赶得上」。某轮潮汐的门开在极远处，没有它，五年窗只够走单程。</div>
    ${cards}
    <button class="btn ghost" data-close>收起（Esc）</button>`;
}
function bindMount() {
  document.getElementById('mt-feed')?.addEventListener('click', () => {
    const r = life.feedMount(state);
    if (!r.ok) return toastText(r.why);
    save();
    syncHud();
    toast('它多吃了一顿，精神了些');
    openPanel('mount');
  });
  panelRoot.querySelectorAll('[data-mount]').forEach((b) => b.addEventListener('click', () => {
    const m = life.tameMount(state, b.dataset.mount);
    if (m) codex.record(state, 'mounts', m.id);
    if (!afterYears()) openPanel('mount');
  }));
}

/* ------------------------------- 入场动画 -------------------------------
   2D 主游戏没有 #intro 覆盖层：序章视频在标题页与山门全景里。
   G-05：进场稍等片刻再摆命格三选一（新开一世才弹；老档/深链不弹）。 */
if (!FIRST_RUN) setTimeout(maybeOpenFatePrompt, 1200);

/* ------------------------------- 环境背景声 ------------------------------- */
/* 浏览器要求用户先有一次手势才允许出声，所以第一次点屏幕/按键时才起。
   W7-C2：场景曲由 bgm.js 按页面/场景切换；首次触摸也会起播（移动端）。 */
function kickBgm() {
  if (bgm.playing()) return;
  if (audioLevels().music <= 0) return;
  let st;
  try { st = readSettings(); } catch { return; }
  bgm.start({ pick: st.bgmPick || 'random' });
}
window.addEventListener('pointerdown', kickBgm);
window.addEventListener('touchstart', kickBgm, { passive: true });
window.addEventListener('keydown', kickBgm);
/* 进场时是静音、后来在设置里把音乐音量调上来：同一次点击就是手势，
   立刻把曲子接上，不用等下一次点屏幕。 */
subscribeAudioSettings(() => {
  if (audioLevels().music > 0 && !bgm.playing()) kickBgm();
});
/* 整页跳场景前把进度落一次盘，回来接着放而不是从头。 */
window.addEventListener('pagehide', () => { try { bgm.savePosition(); } catch { /* ignore */ } });
// 心渊在新标签页里，关掉/切回来时领一次；没有挂账就是空操作
window.addEventListener('focus', () => { claimAbyssReward(); claimYujianReturnOnBoot(); });

/* 后山小游戏是同一份存档的另一个页面：它写进 localStorage 后，
   还开着的主页面必须把内存里的 state 换成磁盘上的新账，
   否则下一次 save 会把旧值写回去，把后山里的收获抹掉。 */
function reloadStateFromDisk() {
  let raw = null;
  try {
    raw = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
  } catch {
    raw = null;
  }
  if (!raw || typeof raw !== 'object') return false;
  for (const k of Object.keys(state)) delete state[k];
  Object.assign(
    state,
    { merit: 0, done: {}, spirit: null, sword: null, tribulation: null, life: life.newLife() },
    raw
  );
  life.ensure(state);
  syncHud();
  try {
    renderVitals();
  } catch {
    /* 没有 DOM 时只换账，不动界面 */
  }
  return true;
}

// 后山枢纽、心渊页签关闭时都会回一条消息，顺手把挂账结算掉
window.addEventListener('message', (ev) => {
  if (ev.origin !== location.origin) return;
  const type = ev.data?.type;
  if (
    type !== 'lingxu:backhill-return' &&
    type !== 'lingxu:abyss-return' &&
    type !== 'lingxu:dungeon-return' &&
    type !== 'lingxu:petal-return'
  ) return;
  if (type === 'lingxu:petal-return') {
    closePetalFrame();
    return;
  }
  if (type === 'lingxu:dungeon-return') {
    /* 剑狱在里面盖了试炼印记，回来先读一次，免得战力还停在进场那一刻。 */
    syncLifeTrial(state);
    save();
    closeDungeonFrame();
    return;
  }
  claimAbyssReward();
  if (type === 'lingxu:backhill-return') reloadStateFromDisk();
  syncLifeTrial(state);
  save();
  if (panelRoot.dataset.pid === 'realm') openPanel('realm', { _raw: 1 });
});

/* 另一个标签页写了同一本命簿：本页内存里的 state 立刻作废，
   下一次 save 就不会把旧值盖回去。消息通道只覆盖子页回传，storage 覆盖所有标签页。 */
window.addEventListener('storage', (ev) => {
  if (ev.key === SAVE_KEY) reloadStateFromDisk();
});
