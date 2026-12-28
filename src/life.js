/* ============================================================================
 * W7-CAL 触碰标注段（2026-12-19 · 基线 lingxu/integration @ 1933538）
 * 本卡只调排期权重：余拍 E5 让拍份额（1/4 轮）+ E5 名场面不再压主线前 +
 * 稀有层（E-14/15/16）在中段池加权；不改结局判定/单卡文本/卡面数值/WAY_PICK。
 * 回滚：删下方 RARE_LAYER_RE/pickRareWith 与三处调用、恢复 ORDER/0.6 块与 e5Turn 条件。
 * ========================================================================== */
/* ============================================================================
 * W7-E2 触碰标注段（2026-12-19 · 基线 lingxu/integration @ b00c2f2）
 * 本卡只加十二结局「终章页」的静态落款 ENDING_CHAPTERS 与只读汇总 endingChapter()；
 * 不改 endingOfBase / deathEnding / 结算判定，不改路由与存档 key。
 * 回滚：删 ENDING_CHAPTERS 与 endingChapter()（scenes.js 会回退到旧结局页）。
 * W7-E3 触碰标注段（2026-12-19 · 基线 lingxu/integration @ b00c2f2）
 * 本卡只改心事排期：四类均衡加权抽样（散事/链式/末段/三途·邪门）、前 3 年自然引导、
 * 链式续篇改走场景「叫住」（after 由硬门禁改为权重优先）、「未了之事」提醒所需字段。
 * 不改事件卡/账本/回响判定，不改路由与存档 key；旧存档缺字段由 ensure 补默认。
 * 回滚：移除 mindCategory/mindGuide* 段，恢复 mindSceneCall 排序与 mindFinish 的 next 自动挂载。
 * ========================================================================== */
/* 灵墟 · 一世的账本（life 层）
 * ------------------------------------------------------------
 * 这一层只管"时间与代价"，不管画面。
 *   年（只减不增，归零即死） · 物（可失去） · 悟（买容错） · 道（只增不减）
 * 所有地点产出的东西先进这里，再被别的地点花掉——
 * 这就是"不是五个小游戏"和"是五个小游戏"的区别。
 */

import { ART_FACES } from './npc_pool.js';
import { DISCIPLES } from './data_sect.js';
import { RELIC_KEY } from './save-keys.js';
import { MINDS as MINDS_BASE, MIND_MAX } from './data_mind.js';
import { MINDS_EXT } from './data_mind_ext.js';
import { MINDS_EXT2 } from './data_mind_ext2.js';
import { MINDS_EXT3 } from './data_mind_ext3.js';
import { MINDS_EXT4 } from './data_mind_ext4.js';
import { MINDS_EXT5 } from './data_mind_ext5.js';
import { MINDS_EXT6 } from './data_mind_ext6.js';
import { MINDS_EXT7 } from './data_mind_ext7.js';
import { MINDS_EXT8 } from './data_mind_ext8.js';
import { MINDS_EXT9 } from './data_mind_ext9.js';
import { MINDS_EXT10 } from './data_mind_ext10.js';
import { PEOPLE, PEOPLE_ORDER, FAVOR_TIERS, personDef, favorTier, folkProfile, PAIR_BONDS, pairDef, pairKey } from './data_people.js';
import * as codex from './codex.js';
import { EARLY } from './data_early.js';
import { MID } from './data_mid.js';
import { CHAIN } from './data_chain.js';
import { CHAIN2 } from './data_chain2.js';
import { DAOX } from './data_dao.js';
import { LEDGER_OPENERS as LEDGER_OPENERS_BASE, LEDGER_RETURNS as LEDGER_RETURNS_BASE } from './data_ledger.js';
import { LEDGER_OPENERS_EXT, LEDGER_RETURNS_EXT } from './data_ledger_ext.js';
import { LEDGER_OPENERS_EXT2, LEDGER_RETURNS_EXT2 } from './data_ledger_ext2.js';
import { LEDGER_OPENERS_EXT3, LEDGER_RETURNS_EXT3 } from './data_ledger_ext3.js';
import { LEDGER_OPENERS_EXT4, LEDGER_RETURNS_EXT4 } from './data_ledger_ext4.js';
import { LEDGER_OPENERS_EXT5, LEDGER_RETURNS_EXT5 } from './data_ledger_ext5.js';
import { LEDGER_OPENERS_EXT6, LEDGER_RETURNS_EXT6 } from './data_ledger_ext6.js';
import { LEDGER_OPENERS_EXT7, LEDGER_RETURNS_EXT7 } from './data_ledger_ext7.js';
import { LEDGER_OPENERS_EXT8, LEDGER_RETURNS_EXT8 } from './data_ledger_ext8.js';
import { LEDGER_OPENERS_EXT9, LEDGER_RETURNS_EXT9 } from './data_ledger_ext9.js';
import { LEDGER_OPENERS_EXT10, LEDGER_RETURNS_EXT10 } from './data_ledger_ext10.js';
import { LEDGER_OPENERS_EXT11, LEDGER_RETURNS_EXT11 } from './data_ledger_ext11.js';
import { LEDGER_OPENERS_EXT12, LEDGER_RETURNS_EXT12 } from './data_ledger_ext12.js';
import { LEDGER_OPENERS_EXT13, LEDGER_RETURNS_EXT13 } from './data_ledger_ext13.js';
import { LEDGER_OPENERS_EXT14, LEDGER_RETURNS_EXT14 } from './data_ledger_ext14.js';
import { LEDGER_OPENERS_EXT15, LEDGER_RETURNS_EXT15 } from './data_ledger_ext15.js';
import { LEDGER_OPENERS_EXT16, LEDGER_RETURNS_EXT16 } from './data_ledger_ext16.js';
import { LEDGER_OPENERS_EXT17, LEDGER_RETURNS_EXT17 } from './data_ledger_ext17.js';
import { LEDGER_OPENERS_EXT18, LEDGER_RETURNS_EXT18 } from './data_ledger_ext18.js';
import { LEDGER_OPENERS_EXT19, LEDGER_RETURNS_EXT19 } from './data_ledger_ext19.js';
import { LEDGER_OPENERS_EXT20, LEDGER_RETURNS_EXT20 } from './data_ledger_ext20.js';
import { LEDGER_OPENERS_EXT21, LEDGER_RETURNS_EXT21 } from './data_ledger_ext21.js';
import { LEDGER_OPENERS_EXT22, LEDGER_RETURNS_EXT22 } from './data_ledger_ext22.js';
import { LEDGER_OPENERS_EXT23, LEDGER_RETURNS_EXT23 } from './data_ledger_ext23.js';
import { LEDGER_OPENERS_EXT24, LEDGER_RETURNS_EXT24 } from './data_ledger_ext24.js';
import { LEDGER_OPENERS_EXT25, LEDGER_RETURNS_EXT25 } from './data_ledger_ext25.js';
import { LEDGER_OPENERS_EXT26, LEDGER_RETURNS_EXT26 } from './data_ledger_ext26.js';
import { LEDGER_OPENERS_EXT27, LEDGER_RETURNS_EXT27 } from './data_ledger_ext27.js';
import { LEDGER_OPENERS_EXT28, LEDGER_RETURNS_EXT28 } from './data_ledger_ext28.js';
import { R25_LEDGER_OPENERS_A1, R25_LEDGER_RETURNS_A1 } from './data_r25_a1.js';

/* 协作者扩展包并入总表：lead 只接线，新链写进对应 ext 文件即可生效（多助手并行版：每个 C 卡一个 ext 文件）
 *   ext  → C-01 守剑人 nvzi / 守台老人 laozu     ext2 → C-02 沈三 shen / 白棠 baitang
 *   ext3 → C-03 青梧 qingwu / 小满 xiao          ext4 → C-04 赵阈 zhao / 沈红绡 lv_02
 *   ext5 → C-05 绛衣 jiangyi / 卖符的人 fu       ext6 → C-06 执法长老 elder_03 / 师叔 lv_04
 *   ext7 → C-07 哑剑客 w_08 / 山脚阿婆 w_03      ext8 → C-08 说书人 w_06 / 盲厨子 w_09
 *   ext9 → C-09 陈执事 chen 第二链 / 青梧 qingwu 第二链
 */
const _LEDGER_EXT_OPENERS = [LEDGER_OPENERS_EXT, LEDGER_OPENERS_EXT2, LEDGER_OPENERS_EXT3, LEDGER_OPENERS_EXT4, LEDGER_OPENERS_EXT5, LEDGER_OPENERS_EXT6, LEDGER_OPENERS_EXT7, LEDGER_OPENERS_EXT8, LEDGER_OPENERS_EXT9, LEDGER_OPENERS_EXT10, LEDGER_OPENERS_EXT11, LEDGER_OPENERS_EXT12, LEDGER_OPENERS_EXT13, LEDGER_OPENERS_EXT14, LEDGER_OPENERS_EXT15, LEDGER_OPENERS_EXT16, LEDGER_OPENERS_EXT17, LEDGER_OPENERS_EXT18, LEDGER_OPENERS_EXT19, LEDGER_OPENERS_EXT20, LEDGER_OPENERS_EXT21, LEDGER_OPENERS_EXT22, LEDGER_OPENERS_EXT23, LEDGER_OPENERS_EXT24, LEDGER_OPENERS_EXT25, LEDGER_OPENERS_EXT26, LEDGER_OPENERS_EXT27, LEDGER_OPENERS_EXT28, R25_LEDGER_OPENERS_A1];
const _LEDGER_EXT_RETURNS = [LEDGER_RETURNS_EXT, LEDGER_RETURNS_EXT2, LEDGER_RETURNS_EXT3, LEDGER_RETURNS_EXT4, LEDGER_RETURNS_EXT5, LEDGER_RETURNS_EXT6, LEDGER_RETURNS_EXT7, LEDGER_RETURNS_EXT8, LEDGER_RETURNS_EXT9, LEDGER_RETURNS_EXT10, LEDGER_RETURNS_EXT11, LEDGER_RETURNS_EXT12, LEDGER_RETURNS_EXT13, LEDGER_RETURNS_EXT14, LEDGER_RETURNS_EXT15, LEDGER_RETURNS_EXT16, LEDGER_RETURNS_EXT17, LEDGER_RETURNS_EXT18, LEDGER_RETURNS_EXT19, LEDGER_RETURNS_EXT20, LEDGER_RETURNS_EXT21, LEDGER_RETURNS_EXT22, LEDGER_RETURNS_EXT23, LEDGER_RETURNS_EXT24, LEDGER_RETURNS_EXT25, LEDGER_RETURNS_EXT26, LEDGER_RETURNS_EXT27, LEDGER_RETURNS_EXT28, R25_LEDGER_RETURNS_A1];
const LEDGER_OPENERS = [...LEDGER_OPENERS_BASE, ..._LEDGER_EXT_OPENERS.flat()];
const LEDGER_RETURNS = { ...LEDGER_RETURNS_BASE };
for (const _extMap of _LEDGER_EXT_RETURNS) {
  for (const _k of Object.keys(_extMap || {})) {
    LEDGER_RETURNS[_k] = [...(LEDGER_RETURNS[_k] || []), ...(_extMap[_k] || [])];
  }
}
import { CHAPTERS, RIVAL_ID, RIVAL_DEF, RIVAL_CARDS, CHAPTER_CARDS, chapterLine, bindChapterHelpers } from './data_chapters.js';
import { ACT_GOALS, actGoalInfo, actGoalsTick, actCardFor, markActCardShown } from './act_goals.js';
import { ANNUAL_ACTIONS, ANNUAL_ACTION_ORDER } from './data_actions.js';
import { OUTPUT_NAMES as RECIPE_OUTPUT_NAMES } from './data_recipes.js';
import { SHIJING_RULES, TREASURE_BOX, SCENE_ORDER } from './shijing/explore_data.js';
import { TRIAL } from './data_trial.js';
import { ACT2 } from './data_act2.js';
import { EVENTS_EXT } from './data_events_ext.js';
import { EVENTS_EXT2 } from './data_events_ext2.js';
import { EVENTS_EXT3 } from './data_events_ext3.js';
import { EVENTS_EXT4 } from './data_events_ext4.js';
import { EVENTS_EXT5 } from './data_events_ext5.js';
import { EVENTS_EXT6 } from './data_events_ext6.js';
import { EVENTS_EXT7 } from './data_events_ext7.js';
import { EVENTS_EXT8 } from './data_events_ext8.js';
import { EVENTS_EXT9 } from './data_events_ext9.js';
import { EVENTS_EXT10 } from './data_events_ext10.js';
import { EVENTS_EXT11 } from './data_events_ext11.js';
import { EVENTS_EXT12 } from './data_events_ext12.js';
import { EVENTS_EXT13 } from './data_events_ext13.js';
import { EVENTS_EXT14 } from './data_events_ext14.js';
import { EVENTS_EXT15 } from './data_events_ext15.js';
import { EVENTS_EXT16 } from './data_events_ext16.js';
import { EVENTS_EXT17 } from './data_events_ext17.js';
import { EVENTS_EXT18 } from './data_events_ext18.js';
import { WAYS, WAY_ORDER, WAY_CARDS, WAY_PICK, wayPassive, bindWayHelpers } from './data_way.js';
import { ORIGINS, ORIGIN_PICK, ORIGIN_CARDS } from './data_origin.js';
import { SPIRIT_CARDS } from './data_spirit.js';
import {
  DUEL_RULES, DUEL_ACTIONS, DUEL_CHARM, DUEL_OPPONENTS, DUEL_OPPONENT_ORDER, DUEL_BY_ID,
  DUEL_TRIGGER_POOLS, DUEL_TRIGGER_TEXT,
} from './data_duel.js';
import {
  createCardDuel, duelActions as cardDuelActions, duelChoose as cardDuelChoose,
  duelWinChance as cardDuelWinChance, duelIntentView as cardDuelIntentView,
} from './duel_cards.js';
import {
  createDuelV2, duelV2Actions, duelV2Choose, duelV2IntentView,
} from './duel_v2.js';
import {
  GOALS,
  GOAL_PICK,
  GOAL_CARDS,
  goalEvent,
  runGoal,
  runInfo,
  runVerdict,
  runEpitaph,
  startGoal,
} from './data_goals.js';
import {
  ENDINGS as FATE_ENDINGS,
  FATE_ACTS,
  fatePick,
  fateEvent,
  fateInfo,
  fateVerdict,
  fateFor,
  fatePerson,
  startFate,
} from './data_fate.js';
import { worldEchoFor, roadLines, PATH_ECHO_GAP } from './data_echo.js';
import * as fates from './fates.js';
export { worldEchoFor, roadLines, PATH_ECHO_GAP };
export { fates };
export { FATES, FATE_ORDER, FATE_RECOMMEND, FATE_RULES } from './data_fates.js';
import { mountainFor, mountainInfo, mountainLines, mountainVerdict, MOUNTAIN_GAP } from './data_mountain.js';
export { mountainFor, mountainInfo, mountainLines, mountainVerdict, MOUNTAIN_GAP };
export { PEOPLE, PEOPLE_ORDER, FAVOR_TIERS, personDef, favorTier, folkProfile, PAIR_BONDS, pairDef, pairKey };
export { GOALS, GOAL_PICK, GOAL_CARDS, goalEvent, runGoal, runInfo, runVerdict, runEpitaph, startGoal };
export { FATE_ENDINGS, FATE_ACTS, fatePick, fateEvent, fateInfo, fateVerdict, fateFor, fatePerson, startFate };
export { LEDGER_OPENERS, LEDGER_RETURNS };
export { CHAPTERS, RIVAL_ID, RIVAL_DEF, RIVAL_CARDS, CHAPTER_CARDS, chapterLine };
export { ACT_GOALS, actGoalInfo, actGoalsTick, actCardFor, markActCardShown };
export { WAYS, WAY_ORDER, WAY_CARDS, WAY_PICK };
export { ORIGINS, ORIGIN_PICK, ORIGIN_CARDS, SPIRIT_CARDS };
export { ANNUAL_ACTIONS, ANNUAL_ACTION_ORDER };
export { DUEL_RULES, DUEL_ACTIONS, DUEL_CHARM, DUEL_OPPONENTS, DUEL_OPPONENT_ORDER, DUEL_TRIGGER_POOLS, DUEL_TRIGGER_TEXT };

// 心事总表 = 基础池 + 扩展池（M-02/M-03）；追加进各自 ext 文件即生效
const MINDS = [...MINDS_BASE, ...MINDS_EXT, ...MINDS_EXT2, ...MINDS_EXT3, ...MINDS_EXT4, ...MINDS_EXT5, ...MINDS_EXT6, ...MINDS_EXT7, ...MINDS_EXT8, ...MINDS_EXT9, ...MINDS_EXT10];

export const START_YEAR = 16;
export const START_SPAN = 80;

/* ------------------------------- 物 ------------------------------- */
export const ITEMS = {
  herb: { name: '药', desc: '晒干的草药。炼丹要两株。' },
  blood: { name: '兽血', desc: '妖兽的血，凝而不散。制符的主料。' },
  hide: { name: '兽皮', desc: '妖兽的皮，还带着腥气。制符要用。' },
  bone: { name: '兽骨', desc: '妖兽的骨头，硬得反常。布阵要用。' },
  pill: { name: '丹', desc: '续命之物，也是渡劫时的底牌。' },
  charm: { name: '符', desc: '一张黄符，顶上一条命。' },
  tally: { name: '信物', desc: '秘境里带出来的旧物，看不出用处。' },
  jade: { name: '玉', desc: '不知谁留下的，握久了是温的。' },
  yaogu_core: { name: '药王瘴核', desc: '药谷关底留下的瘴核，握久了指节发绿。' },
  leize_core: { name: '雷祠雷核', desc: '雷祠残像散后凝出的雷核，贴近耳边有余响。' },
};
export const BAG_ORDER = ['herb', 'blood', 'hide', 'bone', 'pill', 'charm', 'tally', 'jade', 'yaogu_core', 'leize_core'];

/* ------------------------------- 人 ------------------------------- */
export const NPCS = {
  shen: { name: '沈三', role: '同期外门' },
  chen: { name: '陈执事', role: '丹房' },
  nvzi: { name: '那个女子', role: '剑冢' },
  laozu: { name: '守台老人', role: '渡劫台' },
  zhao: { name: '赵阈', role: '内门' },
  xiao: { name: '小满', role: '丹房药童' },
  fu: { name: '卖符的人', role: '山道' },
  baitang: { name: '白棠', role: '剑修' },
  jiangyi: { name: '绛衣', role: '魔道' },
  peiqi: { name: '裴七', role: '同门' },
  qingwu: { name: '青梧', role: '溪边' },
};

/* ------------------------------- 境界 ------------------------------- */
/* 境界不再由功德单独决定：功德 + 悟 + 物 − 业障 = 道行 */
export const RANKS = [
  { name: '练气', note: '道行未成', at: 0 },
  { name: '筑基', note: '根基初立', at: 80 },
  { name: '金丹', note: '道心已成', at: 200 },
  { name: '元婴', note: '婴成出窍', at: 380 },
  { name: '化神', note: '神与道合', at: 560 },
];

/* ------------------------------- 基础 ------------------------------- */
export function newLife() {
  return {
    bornAt: Date.now(), // 这一世的开头：后山试炼的印记按它认人，转世即清零
    year: START_YEAR,
    span: START_SPAN,
    wu: 0,
    karma: 0,
    chronicle: [], // { year, kind, text, npc }
    /* 这一世做过的选择：{ y, id, title, t, key }。
       日志记的是「世上发生了什么」，这里记的是「你当时选了哪一边」——
       大限页和人物页都要能翻回来。key=1 的是主线/章节/一次性卡。 */
    choices: [],
    npc: {},
    bag: { herb: 3, blood: 0, hide: 0, bone: 0, pill: 0, charm: 0, tally: 0, jade: 0, sword: null },
    lingshi: 0, // 灵石：宗门的钱。买卖、罚、赏都走这里，不进道行公式
    dsl: { last: START_YEAR, due: 0, dueYear: 0, best: 0, done: 0 }, // 宗门大比：从入宗起算，金丹前每六年一次
    seen: {}, // 已看过的事件卡
    /* G-06 年拍余事：主拍之外同一年补的一拍（见 drawSideEvent）。
       老档没有这几个字段，按缺省值补，不影响任何旧逻辑。 */
    sideYear: -1, // 最近一次补余拍的年份（同一年最多一次）
    sideTurn: 0, // 余拍池轮转到第几拍
    sideN: 0, // 这一世一共补过几张余拍
    met: {}, // 见过的人
    evCount: 0,
    lastEv: START_YEAR,
    flags: {},
    touched: {}, // 去过、碰过的地方：机缘只在你到过的地方发生
    world: {}, // 世上发生过的事
    secludeCount: 0, // 这一世闭过几次关，越闭越空
    pillsEaten: 0, // 这一世吃过几颗丹，越吃越不顶用
    pillGrade: '', // 手上最好那颗丹的成色（'下品'..'极品'，'' = 这一世还没炼出过）
    story: { seen: {}, flags: {} }, // 主线：走到第几幕、你选了什么
    decade: START_YEAR - 1, // 已经回头看过的年份（每十年一次，第一张是 16–20）
    elder: null, // 当上长老之后：{ id, name, at, bonus }
    disciple: null, // 收的徒弟：{ id, name, at, stage, stageNames, alive, need, seen }
    exp: { last: -99, count: 0 }, // 出门历练
    items: {}, // 有名字的丹药与符箓（items.js 管）
    alchemy: { crafts: 0, byLine: { dan: 0, fu: 0 }, made: {}, failed: {}, tries: {} }, // G-03 丹道/制符账
    shijing: { // G-04 后山秘境寻物账：老档没有就补白纸，进行中的一趟也存这里
      runs: 0, cleared: 0, tokens: 0, lamps: 0, demons: 0, swords: 0, arrays: 0,
      extras: 0, best: 0, lastAt: 0, history: [], run: null,
    },
    tribBoost: 0, // 今天这一关的加成
    guard: 0, // 能替你挡一下的东西
    secBonus: 0, // 下一次闭关的道行加成
    secRisk: 0, // 下一次闭关的走火风险修正
    expSave: 0, // 下一次出门少走几年
    /* 一世以上的那一层：每世重掷的局面 */
    realm: 0, // 破境达成的境界层级（道行也能自然到境界，取较高者）
    realmAt: 0, // 上一次破境的年份：新一层路线卡池开张，刚破境那两年给得勤
    heartDemon: 0, // 破境「强行」失败攒下的心魔：每点压低下一次成功率，也会招来心魔斗法。老档没有按 0 读
    /* I-04 心魔三问：破境前 / 大限前 / 离山前各问一次，三选一，可跳过。
       done/skipped 按落点记，history 留最近 12 条给大限页与回响引用。老档没有按空读。 */
    heartDemonQ: { done: {}, skipped: {}, history: [] },
    origin: null, // 出身：mountain / market / scholar / orphan。进门头一年定下，一世不改
    originAt: 0, // 择出身的年份
    /* 此生所求：十八岁那年立一次愿，{ key, due, stage, kind, target, resolved, doneYear, at }。
       不立愿就是 null。老存档不追认，免得一进门就被塞一个没头没尾的目标。 */
    run: null,
    /* 命里人：二十二岁后认一个人，{ id, act, path, at, nextAt, act3At, resolved, ending }。
       不认就是 null；认了又不想走，fateSkipped 记一年，不再来问。老存档同样不追认。 */
    fate: null,
    fateSkipped: 0,
    fateOthers: [], // 立命时没被认下的人：没走的那条路用
    /* G-05 命格（与上面的命里人 l.fate 是两回事）：开局三选一，一世不改。
       老档没有这些字段 = 无命格，所有钩子保持原样数值。 */
    fateCard: null, // FATES 的 id
    fateOffers: [], // 这一世摇出的三张候选
    fatePickedAt: 0,
    fateCardSkipped: false, // 这次开局点了「先不选」；命簿里仍可回来定
    fateBank: 0, // 本世可用传承点（从 K-09 遗泽带进来）
    fateBaseBank: 0, // 带入时的基数，relic 结算用它减已花
    fateSpent: 0,
    fateSeen: {}, // 跨世见过的命格
    fateUnlocked: {}, // 已解锁的传承命格
    fateActs: {}, // 本世命格抉择 / 联动计数
    fateLast: '', // 上一世最后选的命格
    /* 世界回声：出身/路线/愿/那一夜/没走的路，各回应一次。
       pathEchoAt 与账本回声的 echoAt 各走各的计时。 */
    echoTopics: {},
    pathEchoAt: 0,
    /* 山门年景：山也有它的一世。season 是走到第几幕，seen 记哪一幕看过，
       missedIds 记哪几幕是「你不在山里」时过去的。lean 负守正开，saved 是大劫结果。 */
    mountain: { season: 0, seen: {}, missedIds: {}, missed: 0, lean: 0, saved: 0, legacy: '', at: 0 },
    way: null, // 修行路线：sword / dan / fu / body。十八岁后自己选，一世不改
    wayAt: 0, // 择路或最近一次路线卡的年头
    trial: 0, // 后山试炼印记折成的战力加成（0..24），由 trial_marks.syncLifeTrial 落账
    grants: { sword: 0, abyss: 0, trial: 0 }, // 这一世从后山带回的见闻层级：开门用，数值在数据卡里
    trialAt: 0, // 上一次带回见闻的年份：抽卡时优先给刚带回来的东西
    lastTrialCardN: 0, // 上一次抽到后山见闻卡时的 drawN：连续三年抽卡至少给一张
    seed: 0,
    worldReady: 0,
    folk: [], // 本世激活的同行者
    debts: [], // 他们之间的旧账边
    clues: [], // 只给行为线索，不给好感数值
    rumors: [], // 每年 2–3 条，有真有假
    jiaziLog: {},
    jiaziOffset: undefined, // 每世 ±2 年浮动，只有藏经阁查得到
    jiaziKnown: 0,
    tickYear: undefined,
    rumorYear: -1,
    mount: null,
    daoLv: null,
    gender: '未定', // 玩家自择，不替玩家定
    difficulty: 'normal', // 难度一世一算，中途改下一世才生效
    diffApplied: 0,
    /* 心事：答应过别人的、答应过自己的 */
    mind: [{ id: 'newbie_start', got: START_YEAR, due: START_YEAR + 8 }], // 入门第一件：立住脚
    mindCount: {}, // 各类事情的累计次数（采药、炼丹、去过某地……）
    mindDone: {}, // 了结过的（id -> 年份）
    mindLost: {}, // 没能了结的
    mindLock: -1, // 上次接取心事的年份
    keepsakes: {}, // 只有某个人会给你的东西（id -> { name, desc, year, from }）
    mindSeen: {}, // 场景叫住过你的年份（scene -> year），免得反复弹
    mindSnooze: {}, // 说了「先记着」的事：到哪一年再提（id -> year）
    mindLast: {}, // 每个场景上一回叫住你的是哪一件（下次换一件，别老是同一个人）
    relicMemo: [], // 前世带回来的旧物：只作念想，不作属性（人每世重排，东西认得你）
    /* 因果账：欠、恩、仇、约。到了日子，人和事自己找上门 */
    ledger: [], // 还没了的账：{ id, chain, kind, who, name, amount, opened, due, scene, note, stage, shown }
    ledgerDone: {}, // 了结过的（id -> 年份）
    ledgerLost: {}, // 没等到的（id -> { year, why, name, note, kind }）
    /* 后山/剑狱打出来的东西，会折回这一年 */
    battle: { wins: 0, losses: 0, bestLayer: 0, lastAt: 0, seen: {} }, // 战绩：只记这一世
    /* G-02 斗法：这一世打过几场、见过哪些对手。老档没有就补白纸。 */
    duel: { runs: 0, wins: 0, losses: 0, fled: 0, lastAt: 0, lastFoe: '', seen: {} },
    wounds: [], // 旧伤：{ id, name, at, until, pen, note }。闭关/渡劫都要先问它
    swordIntent: 0, // 剑意：赢出来的手上功夫，进渡劫、进事件
    /* 剑狱回山：dungeon.html 只在门外留一份 last.v1 记录，这里折成这一世的因果账。
       只给事件卡和命簿读，不进 powerOf / tribScore / vitals。 */
    dungeon: { runs: 0, deepest: 0, cleared: false, lastAt: 0, echoes: [] },
    injury: null, // { hpPenalty, years, at }：剑狱带回来的伤，只作叙事门槛
    swordEcho: 0, // 0..6：剑狱留下的回声，叙事资源，不进战力
    echoNext: [], // 次年回声：{ at, text }，到年份只写账本一句话，不带数值
    /* 中期章节：按境界切，四章各有各的目标与代价 */
    chapter: { n: 0, since: START_YEAR, done: {}, missed: {}, introSeen: {} },
    /* 周砚：和你同年进山的那个人。会老、会走在前面、也会死 */
    rival: null,
    /* 人：亲疏与往来。favor 0..100，l.npc 是它的派生缓存（0..4），老逻辑照旧能读 */
    people: {}, // id -> { favor, gifts, giftYear, talkYear, joinYear, met, lastLine }
    party: { ids: [], since: null, helpCount: 0 }, // 同行小队：最多带两个人
    pairEase: {}, // 两人之间的旧账：key -> 和解进度（2 为翻篇）
  };
}

export function ensure(state) {
  if (!state.life || typeof state.life !== 'object') {
    state.life = newLife();
    applyLineage(state.life);
  }
  const l = state.life;
  const d = newLife();
  for (const k of Object.keys(d)) if (l[k] === undefined) l[k] = d[k];
  l.bag = Object.assign({ herb: 0, blood: 0, hide: 0, bone: 0, pill: 0, charm: 0, tally: 0, jade: 0, sword: null }, l.bag || {});
  // 大比从入宗那年开始计龄。旧新档若已因 last=0 被提前点名，撤销这次错误点名。
  if (!Number.isFinite(+l.dsl.last) || l.dsl.last <= 0) l.dsl.last = START_YEAR;
  if (l.dsl.due && l.dsl.dueYear < START_YEAR + 6) {
    l.dsl.due = 0;
    l.dsl.dueYear = 0;
    l.dsl.poked = 0;
  }
  // 钱和血是两本一直显示到死的账：一次算坏的 NaN 会顺着存档走下去（月俸那一笔就错过过），
  // 所以读档时一律收回 0 / 满血，别让它留在账上。
  if (!Number.isFinite(l.lingshi)) l.lingshi = 0;
  // 老存档没有这一世的出生戳：补当下的，从这一世开始记后山印记（不追溯前世）
  if (!Number(l.bornAt)) l.bornAt = Date.now();
  if (!Number.isFinite(+l.trial)) l.trial = 0;
  if (!l.grants || typeof l.grants !== 'object') l.grants = { sword: 0, abyss: 0, trial: 0 };
  if (!Number.isFinite(+l.trialAt)) l.trialAt = 0;
  if (!Number.isFinite(+l.lastTrialCardN)) l.lastTrialCardN = 0;
  // 剑狱因果账：老存档没有就补一张白纸；类型坏了当场收回合法值，别把坏条件带进卡片。
  if (!l.dungeon || typeof l.dungeon !== 'object') {
    l.dungeon = { runs: 0, deepest: 0, cleared: false, lastAt: 0, echoes: [] };
  }
  l.dungeon.runs = Math.max(0, Math.round(Number(l.dungeon.runs) || 0));
  l.dungeon.deepest = Math.max(0, Math.min(4, Math.round(Number(l.dungeon.deepest) || 0)));
  l.dungeon.cleared = l.dungeon.cleared === true;
  l.dungeon.lastAt = Math.max(0, Number(l.dungeon.lastAt) || 0);
  l.dungeon.echoes = Array.isArray(l.dungeon.echoes)
    ? l.dungeon.echoes.filter((x) => typeof x === 'string' && x).slice(-8)
    : [];
  l.swordEcho = Math.max(0, Math.min(6, Math.round(Number(l.swordEcho) || 0)));
  if (!l.injury || typeof l.injury !== 'object') {
    l.injury = null;
  } else {
    l.injury.hpPenalty = Math.max(0.08, Math.min(0.25, Number(l.injury.hpPenalty) || 0.08));
    l.injury.years = Math.max(1, Math.min(6, Math.round(Number(l.injury.years) || 2)));
    l.injury.at = Math.max(0, Math.round(Number(l.injury.at) || 0));
    // 没有落账年份的伤（坏档/老档）当作已经好了，别让它永远挂着。
    if (!l.injury.at || l.year > l.injury.at + l.injury.years) l.injury = null;
  }
  l.echoNext = Array.isArray(l.echoNext)
    ? l.echoNext.filter((x) => x && typeof x.text === 'string' && x.text).slice(-12)
    : [];
  // 修行路线：老存档里没有这一栏，就当还没选。选了但存坏了，也收回未选。
  if (l.way !== undefined && l.way !== null && !WAYS[l.way]) l.way = null;
  if (!Number.isFinite(+l.wayAt)) l.wayAt = 0;
  // 出身：老存档没有这一栏，就当没记；写坏了也收回未定。
  if (l.origin !== undefined && l.origin !== null && !ORIGINS[l.origin]) l.origin = null;
  if (!Number.isFinite(+l.originAt)) l.originAt = 0;
  // 此生所求：读老存档时这一栏可能是空的；存坏了的愿（key 不认识）就当没立过。
  if (l.run && !GOALS[l.run.key]) l.run = null;
  if (l.run) {
    const g = GOALS[l.run.key];
    if (!Number.isFinite(+l.run.due)) l.run.due = g.due;
    if (!Number.isFinite(+l.run.stage)) l.run.stage = 0;
    if (!l.run.target) l.run.target = g.makeTarget ? g.makeTarget() : '';
    if (l.run.resolved !== 'done' && l.run.resolved !== 'failed') l.run.resolved = null;
    if (!Number.isFinite(+l.run.doneYear)) l.run.doneYear = 0;
    if (!Number.isFinite(+l.run.at)) l.run.at = l.year;
  }
  // 命里人：老存档没有这一栏。存坏的 id / 幕数 / 结局都收回一个能读的样子，
  // 不让人一进门就被一条没头没尾的线缠住。
  if (l.fate) {
    const ft = l.fate;
    const okId = typeof ft.id === 'string' && /^f\d+$/.test(ft.id);
    if (!okId) {
      l.fate = null;
    } else {
      if (!Number.isFinite(+ft.act)) ft.act = 0;
      ft.act = Math.max(0, Math.min(4, Math.round(+ft.act)));
      if (!Array.isArray(ft.path)) ft.path = [];
      ft.path = ft.path.filter((x) => typeof x === 'string').slice(0, 8);
      if (ft.resolved !== 'done') ft.resolved = null;
      if (!Number.isFinite(+ft.at)) ft.at = l.year;
      if (!Number.isFinite(+ft.nextAt) || ft.nextAt < ft.at) ft.nextAt = ft.at + 5;
      if (!Number.isFinite(+ft.act3At)) ft.act3At = 0;
      if (!Number.isFinite(+ft.deathYear)) ft.deathYear = 0;
      if (!Number.isFinite(+ft.doneYear)) ft.doneYear = 0;
      if (!Number.isFinite(+ft.lastAt)) ft.lastAt = ft.at;
      if (ft.resolved === 'done' && !FATE_ENDINGS[ft.ending]) ft.ending = 'apart';
      if (ft.ending && !FATE_ENDINGS[ft.ending]) ft.ending = '';
    }
  }
  if (!Number.isFinite(+l.fateSkipped)) l.fateSkipped = 0;
  if (!Array.isArray(l.fateOthers)) l.fateOthers = [];
  l.fateOthers = l.fateOthers.filter((x) => typeof x === 'string').slice(0, 2);
  // G-05 命格：老档没有这一栏就保持空（= 无命格，原样数值）；坏值收回合法值。
  if (l.fateCard !== undefined && l.fateCard !== null && !fates.isFate(l.fateCard)) l.fateCard = null;
  if (!Array.isArray(l.fateOffers)) l.fateOffers = [];
  l.fateOffers = l.fateOffers.filter((id) => fates.isFate(id)).slice(0, 5);
  if (!Number.isFinite(+l.fatePickedAt)) l.fatePickedAt = 0;
  l.fateCardSkipped = l.fateCardSkipped === true;
  if (!Number.isFinite(+l.fateBank)) l.fateBank = 0;
  l.fateBank = Math.max(0, Math.round(+l.fateBank));
  if (!Number.isFinite(+l.fateBaseBank)) l.fateBaseBank = l.fateBank;
  l.fateBaseBank = Math.max(0, Math.round(+l.fateBaseBank));
  if (!Number.isFinite(+l.fateSpent)) l.fateSpent = 0;
  l.fateSpent = Math.max(0, Math.round(+l.fateSpent));
  if (!l.fateSeen || typeof l.fateSeen !== 'object' || Array.isArray(l.fateSeen)) l.fateSeen = {};
  for (const k of Object.keys(l.fateSeen)) {
    if (!fates.isFate(k)) delete l.fateSeen[k];
    else l.fateSeen[k] = Math.max(0, Math.round(Number(l.fateSeen[k]) || 0));
  }
  if (!l.fateUnlocked || typeof l.fateUnlocked !== 'object' || Array.isArray(l.fateUnlocked)) l.fateUnlocked = {};
  for (const k of Object.keys(l.fateUnlocked)) if (!fates.isFate(k)) delete l.fateUnlocked[k];
  if (!l.fateActs || typeof l.fateActs !== 'object' || Array.isArray(l.fateActs)) l.fateActs = {};
  if (typeof l.fateLast !== 'string') l.fateLast = '';
  // 世界回声：老存档没有这两栏；话题表存坏了就收回空表，下一次自己还会来。
  if (!l.echoTopics || typeof l.echoTopics !== 'object') l.echoTopics = {};
  for (const k of ['origin', 'way', 'goal', 'resolve', 'road']) {
    if (l.echoTopics[k] !== undefined && !Number.isFinite(+l.echoTopics[k])) delete l.echoTopics[k];
  }
  if (!Number.isFinite(+l.pathEchoAt)) l.pathEchoAt = 0;
  // 山门年景：老存档没有这一栏。缺了就补一个空年景，哪里坏了就收回能用的那一部分。
  if (!l.mountain || typeof l.mountain !== 'object') {
    l.mountain = { season: 0, seen: {}, missedIds: {}, missed: 0, lean: 0, saved: 0, legacy: '', at: 0 };
  } else {
    const m = l.mountain;
    if (!Number.isFinite(+m.season)) m.season = 0;
    m.season = Math.max(0, Math.min(4, Math.round(+m.season)));
    if (!m.seen || typeof m.seen !== 'object') m.seen = {};
    if (!m.missedIds || typeof m.missedIds !== 'object') m.missedIds = {};
    if (!Number.isFinite(+m.missed)) m.missed = 0;
    if (!Number.isFinite(+m.lean)) m.lean = 0;
    if (!Number.isFinite(+m.saved)) m.saved = 0;
    if (m.saved !== 1 && m.saved !== 0 && m.saved !== -1) m.saved = 0;
    if (!['name', 'rule', 'none'].includes(m.legacy)) m.legacy = '';
    if (!Number.isFinite(+m.at)) m.at = 0;
  }
  if (!Number.isFinite(+l.realmAt)) l.realmAt = 0;
  // I-03：破境试炼的心魔计数。老档没有这一栏按 0 读；坏值收回 0..9。
  if (!Number.isFinite(+l.heartDemon)) l.heartDemon = 0;
  l.heartDemon = Math.max(0, Math.min(9, Math.round(+l.heartDemon)));
  // I-04：心魔三问的账。老档没有就补空；坏值收回合法形状，不把坏条件带进面板。
  if (!l.heartDemonQ || typeof l.heartDemonQ !== 'object' || Array.isArray(l.heartDemonQ)) {
    l.heartDemonQ = { done: {}, skipped: {}, history: [] };
  }
  if (!l.heartDemonQ.done || typeof l.heartDemonQ.done !== 'object' || Array.isArray(l.heartDemonQ.done)) l.heartDemonQ.done = {};
  if (!l.heartDemonQ.skipped || typeof l.heartDemonQ.skipped !== 'object' || Array.isArray(l.heartDemonQ.skipped)) l.heartDemonQ.skipped = {};
  if (!Array.isArray(l.heartDemonQ.history)) l.heartDemonQ.history = [];
  for (const k of ['break', 'death', 'leave']) {
    const d = l.heartDemonQ.done[k];
    if (d !== undefined && (!d || typeof d !== 'object' || Array.isArray(d))) delete l.heartDemonQ.done[k];
    const sk = l.heartDemonQ.skipped[k];
    if (sk !== undefined && (!sk || typeof sk !== 'object' || Array.isArray(sk))) delete l.heartDemonQ.skipped[k];
  }
  l.heartDemonQ.history = l.heartDemonQ.history.filter((x) => x && typeof x === 'object' && !Array.isArray(x)).slice(-12);
  if (l.hp !== undefined && l.hp !== null && !Number.isFinite(l.hp)) l.hp = null;
  if (!Array.isArray(l.chronicle)) l.chronicle = [];
  if (!Array.isArray(l.choices)) l.choices = [];
  if (!l.npc || typeof l.npc !== 'object') l.npc = {};
  if (!l.seen || typeof l.seen !== 'object') l.seen = {};
  if (!l.seenCount || typeof l.seenCount !== 'object') l.seenCount = {};
  if (typeof l.lastRoad !== 'number') l.lastRoad = -99;
  if (!l.met || typeof l.met !== 'object') l.met = {};
  if (!l.flags || typeof l.flags !== 'object') l.flags = {};
  if (!l.world || typeof l.world !== 'object') l.world = {};
  if (!l.story || typeof l.story !== 'object') l.story = { seen: {}, flags: {} };
  if (!l.story.seen) l.story.seen = {};
  if (!l.story.flags) l.story.flags = {};
  if (l.hunt === undefined) l.hunt = null;
  if (l.caveKeep === undefined) l.caveKeep = 0;
  if (l.decade === undefined) l.decade = START_YEAR - 1;
  if (l.elder === undefined) l.elder = null;
  if (l.disciple === undefined) l.disciple = null;
  if (!l.exp || typeof l.exp !== 'object') l.exp = { last: -99, count: 0 };
  if (!l.items || typeof l.items !== 'object') l.items = {};
  for (const k of ['tribBoost', 'guard', 'secBonus', 'secRisk', 'expSave']) if (l[k] === undefined) l[k] = 0;
  if (!Array.isArray(l.mind)) l.mind = [];
  if (!l.mindCount || typeof l.mindCount !== 'object') l.mindCount = {};
  if (!l.mindDone || typeof l.mindDone !== 'object') l.mindDone = {};
  if (!l.mindLost || typeof l.mindLost !== 'object') l.mindLost = {};
  if (l.mindLock === undefined) l.mindLock = -1;
  if (!l.keepsakes || typeof l.keepsakes !== 'object') l.keepsakes = {};
  if (!l.mindSeen || typeof l.mindSeen !== 'object') l.mindSeen = {};
  if (!l.mindSnooze || typeof l.mindSnooze !== 'object') l.mindSnooze = {};
  if (!l.mindLast || typeof l.mindLast !== 'object') l.mindLast = {};
  if (!l.mindCalled || typeof l.mindCalled !== 'object') l.mindCalled = {};
  if (!Array.isArray(l.relicMemo)) l.relicMemo = [];
  if (!Array.isArray(l.ledger)) l.ledger = [];
  if (!l.ledgerDone || typeof l.ledgerDone !== 'object') l.ledgerDone = {};
  if (!l.ledgerLost || typeof l.ledgerLost !== 'object') l.ledgerLost = {};
  // 老档 / 手改过的档里，账本这一行可能缺 stage、amount、opened 这些后加的字段。
  // stage 缺了会变成 NaN，ledgerEventFor 取不到回响卡，这一笔账就到期也弹不出来；
  // 这里统一补一遍，只补坏掉的字段，合法的账一个字不动。
  // null / '' 不当 0 读：due 收成 0 会让这一笔永远「到期」，当场被算成过期。
  const lgn = (v) => (v === null || v === undefined || v === '' ? NaN : Number(v));
  if (l.ledger.some((e) => !e || typeof e !== 'object' || !e.id)) {
    l.ledger = l.ledger.filter((e) => e && typeof e === 'object' && e.id);
  }
  for (const e of l.ledger) {
    if (!e.chain) e.chain = e.id;
    if (!['debt', 'favor', 'grudge', 'pact'].includes(e.kind)) e.kind = 'favor';
    if (!Number.isFinite(lgn(e.amount)) || lgn(e.amount) < 1) e.amount = 1;
    else e.amount = Math.max(1, Math.round(lgn(e.amount)));
    if (!Number.isFinite(lgn(e.due))) e.due = l.year;
    else e.due = Math.round(lgn(e.due));
    if (!Number.isFinite(lgn(e.opened))) e.opened = Math.min(l.year, e.due);
    else e.opened = Math.round(lgn(e.opened));
    if (!Number.isFinite(lgn(e.stage)) || lgn(e.stage) < 0) e.stage = 0;
    else e.stage = Math.floor(lgn(e.stage));
    if (!Number.isFinite(lgn(e.shown))) e.shown = -99;
    if (e.scene === undefined || e.scene === null) e.scene = 'any';
  }
  if (!l.battle || typeof l.battle !== 'object') l.battle = { wins: 0, losses: 0, bestLayer: 0, lastAt: 0, seen: {} };
  if (!l.battle.seen || typeof l.battle.seen !== 'object') l.battle.seen = {};
  for (const k of ['wins', 'losses', 'bestLayer', 'lastAt']) if (!Number.isFinite(+l.battle[k])) l.battle[k] = 0;
  // G-02 斗法账：老档没这一栏，补一张白纸；坏值收回 0，不把 NaN 带进下一场。
  if (!l.duel || typeof l.duel !== 'object' || Array.isArray(l.duel)) {
    l.duel = { runs: 0, wins: 0, losses: 0, fled: 0, lastAt: 0, lastFoe: '', seen: {} };
  }
  for (const k of ['runs', 'wins', 'losses', 'fled', 'lastAt']) {
    l.duel[k] = Math.max(0, Math.round(Number(l.duel[k]) || 0));
  }
  if (typeof l.duel.lastFoe !== 'string') l.duel.lastFoe = '';
  if (!l.duel.seen || typeof l.duel.seen !== 'object' || Array.isArray(l.duel.seen)) l.duel.seen = {};
  // G-03 丹道/制符账：老档没有就补白纸；坏值收回合法值，别让炉次变成 NaN。
  if (!l.alchemy || typeof l.alchemy !== 'object' || Array.isArray(l.alchemy)) {
    l.alchemy = { crafts: 0, byLine: { dan: 0, fu: 0 }, made: {}, failed: {}, tries: {} };
  }
  l.alchemy.crafts = Math.max(0, Math.round(Number(l.alchemy.crafts) || 0));
  if (!l.alchemy.byLine || typeof l.alchemy.byLine !== 'object' || Array.isArray(l.alchemy.byLine)) {
    l.alchemy.byLine = { dan: 0, fu: 0 };
  }
  for (const k of ['dan', 'fu']) l.alchemy.byLine[k] = Math.max(0, Math.round(Number(l.alchemy.byLine[k]) || 0));
  for (const k of ['made', 'failed', 'tries']) {
    if (!l.alchemy[k] || typeof l.alchemy[k] !== 'object' || Array.isArray(l.alchemy[k])) l.alchemy[k] = {};
    for (const id of Object.keys(l.alchemy[k])) {
      const n = Number(l.alchemy[k][id]);
      if (!Number.isFinite(n) || n <= 0) delete l.alchemy[k][id];
      else l.alchemy[k][id] = Math.floor(n);
    }
  }
  // G-04 后山秘境寻物账：老档补白纸；坏值收回合法值；进行中的一趟坏了就当没入山。
  const shijingDefault = () => ({
    runs: 0, cleared: 0, tokens: 0, lamps: 0, demons: 0, swords: 0, arrays: 0,
    extras: 0, best: 0, lastAt: 0, history: [], run: null,
  });
  if (!l.shijing || typeof l.shijing !== 'object' || Array.isArray(l.shijing)) l.shijing = shijingDefault();
  for (const k of ['runs', 'cleared', 'tokens', 'lamps', 'demons', 'swords', 'arrays', 'extras', 'best', 'lastAt']) {
    l.shijing[k] = Math.max(0, Math.round(Number(l.shijing[k]) || 0));
  }
  l.shijing.lamps = Math.min(SHIJING_RULES.lampMax, l.shijing.lamps);
  if (!Array.isArray(l.shijing.history)) l.shijing.history = [];
  l.shijing.history = l.shijing.history
    .filter((r) => r && typeof r === 'object' && !Array.isArray(r))
    .map((r) => ({
      year: Math.max(0, Math.round(Number(r.year) || 0)),
      tokens: Math.max(0, Math.round(Number(r.tokens) || 0)),
      lost: Math.max(0, Math.round(Number(r.lost) || 0)),
      lamps: Math.max(0, Math.round(Number(r.lamps) || 0)),
      years: Math.max(0, Math.round(Number(r.years) || 0)),
      merit: Math.max(0, Math.round(Number(r.merit) || 0)),
      lingshi: Math.max(0, Math.round(Number(r.lingshi) || 0)),
      sword: typeof r.sword === 'string' ? r.sword : '',
      demon: r.demon === true,
      fail: ['wound', 'stamina'].includes(r.fail) ? r.fail : '',
    }))
    .slice(-SHIJING_RULES.historyMax);
  if (l.shijing.run !== null && (typeof l.shijing.run !== 'object' || Array.isArray(l.shijing.run))) {
    l.shijing.run = null;
  }
  if (l.shijing.run) {
    const r = l.shijing.run;
    const okScene = r.scene === 'back' || SCENE_ORDER.includes(r.scene);
    if (!okScene || r.v !== SHIJING_RULES.version) {
      l.shijing.run = null;
    } else {
      r.stamina = Math.max(0, Math.min(30, Math.round(Number(r.stamina) || 0)));
      r.maxStamina = Math.max(1, Math.min(30, Math.round(Number(r.maxStamina) || SHIJING_RULES.staminaMax)));
      r.lamps = Math.max(0, Math.min(SHIJING_RULES.lampMax, Math.round(Number(r.lamps) || 0)));
      r.hurt = Math.max(0, Math.round(Number(r.hurt) || 0));
      r.extraYears = Math.max(0, Math.min(20, Math.round(Number(r.extraYears) || 0)));
      if (!r.tokens || typeof r.tokens !== 'object' || Array.isArray(r.tokens)) r.tokens = {};
      if (!r.clues || typeof r.clues !== 'object' || Array.isArray(r.clues)) r.clues = {};
      if (!r.rewards || typeof r.rewards !== 'object' || Array.isArray(r.rewards)) {
        r.rewards = { lingshi: 0, herb: 0, charm: 0, pill: 0, wu: 0, merit: 0, swordIntent: 0, tribBoost: 0, namedItems: {} };
      }
      if (!Array.isArray(r.wounds)) r.wounds = [];
      if (!Array.isArray(r.log)) r.log = [];
      if (!Array.isArray(r.observed)) r.observed = [];
      if (!r.sceneAllBonus || typeof r.sceneAllBonus !== 'object' || Array.isArray(r.sceneAllBonus)) r.sceneAllBonus = {};
      if (!SCENE_ORDER.includes(r.favored)) r.favored = SCENE_ORDER[0];
      if (r.phase !== 'sword_pick') r.phase = null;
      if (r.pending && typeof r.pending !== 'object') r.pending = null;
    }
  }
  if (!Array.isArray(l.wounds)) l.wounds = [];
  if (!Number.isFinite(+l.swordIntent)) l.swordIntent = 0;
  if (!l.chapter || typeof l.chapter !== 'object') l.chapter = { n: 0, since: START_YEAR, done: {}, missed: {} };
  if (!Number.isFinite(+l.chapter.n)) l.chapter.n = 0;
  if (!l.chapter.done || typeof l.chapter.done !== 'object') l.chapter.done = {};
  if (!l.chapter.missed || typeof l.chapter.missed !== 'object') l.chapter.missed = {};
  if (!l.chapter.introSeen || typeof l.chapter.introSeen !== 'object') l.chapter.introSeen = {};
  if (!l.rival) l.rival = makeRival();
  if (!l.people || typeof l.people !== 'object') l.people = {};
  if (!l.party || typeof l.party !== 'object') l.party = { ids: [], since: null, helpCount: 0 };
  if (!Array.isArray(l.party.ids)) l.party.ids = [];
  if (!l.pairEase || typeof l.pairEase !== 'object') l.pairEase = {};
  // 老存档只有 0..3 的整数好感，平移到 0..100 的亲疏，别让旧关系清零
  for (const [id, v] of Object.entries(l.npc || {})) {
    if (!l.people[id]) {
      l.people[id] = {
        favor: Math.max(0, Math.min(100, (Number(v) || 0) * 25)),
        gifts: 0, giftYear: -1, talkYear: -1, joinYear: -1,
        met: true, lastLine: '',
      };
    }
  }
  return l;
}

export const yearsLeft = (state) => Math.max(0, ensure(state).span - ensure(state).year);

/* 择路保底：十八岁以后，只要还没选路，任何「年岁推进」结算完都该补一张 w_pick。
   口径只在这里算一次——UI 的 guideWayDue / 兜底卡都读它，别再各自写年份条件。 */
export const WAY_DUE_YEAR = 18;
export function wayPickDue(state) {
  // R-31 A-06：删「修行路线·择路」四选一——不再强制抽 w_pick；玩法倾向由玩家行为自然形成。
  // 老档里的 l.way 保留读入（旧卡/旧天赋兼容），新档不再写「择定剑修」类 flag。
  return false;
}

/* 这段时间一共过了几年：UI 层取走做「寿元 −N」特效。
   攒在模块变量里，UI 来取（takeSpent）才清零——一次操作折多年也只飘一条。 */
let spentPend = 0;
export function takeSpent() {
  const n = spentPend;
  spentPend = 0;
  return n;
}

/* 选项后果预览正在跑：只推进副本的年份，不跑年度牌与世界钟。
 * 那些是「时间自己发生的事」，不是这一选造成的；跑进来会把月俸、
 * 大比罚钱、坐骑老死一类噪声算到玩家头上。见 previewOption。 */
let previewDepth = 0;

export function spend(state, n, raw = false) {
  const l = ensure(state);
  if (previewDepth) {
    if (n > 0) l.year += Math.max(1, Math.round(n * (raw ? 1 : yearFlowOf(state))));
    return l.year;
  }
  dslCheckMiss(state); // 大比到期却跨了年：先罚，再走你的年头
  // 只要这一年不是在洞里过的，闭关系数就清零：人得出去，心才不会坐死
  l.secRun = 0;
  // 修为越高，光阴越不经用：沙漏、奇遇、跑腿、往返都按这一境的倍数流逝。
  // raw 留给「按修行年数计价」的事（破境闭关、主动静修、洞府做事）和
  // 已经按余寿比例算过的惩罚，不再叠一层光阴。
  const flow = raw ? 1 : yearFlowOf(state);
  const years = n > 0 ? Math.max(1, Math.round(n * flow)) : 0;
  // 一年一年往前走：annualTick 必须看到「当年」的年份，而不是一次性跳到终点。
  // 旧写法先加满 years 再循环 years 次，所有 annualTick 都看到同一个终点年份，
  // 年份落在 5 的倍数时月俸会被重复发 years 次（P0）。
  const y0 = l.year;
  spentPend += years;
  for (let i = 0; i < years; i++) {
    l.year = y0 + i + 1;
    annualTick(state);
  }
  l.year = y0 + years;
  worldTick(state);
  return l.year;
}

export const isDead = (state) => ensure(state).year >= ensure(state).span;

/* ------------------------------- 世上发生的事 ------------------------------- */
/* 你不去的那些年，世界不会停下来等你。 */
export const WORLD_BEATS = [
  {
    at: 26,
    id: 'shen_inner',
    text: '沈三筑基了。他搬去了内门，走之前在广场站了很久，你没赶上。',
    fx: (s) => bond(s, 'shen', 1),
  },
  {
    at: 33,
    id: 'zhao_leave',
    text: '赵阈下山历练去了。没人送他。石阶上那柄剑的印子还在。',
  },
  {
    at: 41,
    id: 'chen_new',
    text: '丹房换了管事。新来的那个不认得你的名字，管你叫「药童」。',
  },
  {
    at: 49,
    id: 'laozu_dead',
    text: '守台老人死了。孤峰下那堆纸，没人再烧了。',
  },
  {
    at: 57,
    id: 'sect_thin',
    text: '山门冷清了一些。你走过广场，没有人抬头。',
  },
  {
    at: 66,
    id: 'forgot_name',
    text: '你在广场上听见有人提起一个名字，想了一会儿才想起是你自己。',
  },
];

/* 这些人走了以后，路上就再也见不到了 */
export const NPC_GONE = { zhao: 'zhao_leave', chen: 'chen_new', laozu: 'laozu_dead' };
export function isGone(l, npcId) {
  if (!l) return false;
  if (NPC_GONE[npcId] && l.world && l.world[NPC_GONE[npcId]]) return true;
  // 本世的山里人只有一个「离山」状态：命里人第三幕送下山之后，
  // 人物栏、邀约、同行都该当他不在了，别再让他站在原来的位置上。
  const f = Array.isArray(l.folk) ? l.folk.find((x) => x.id === npcId) : null;
  return !!(f && f.state === '离山');
}

/* 一张卡/一幕文本里点名了「已经离场的人」，它就不该再出现在你面前。
   静态文案（标题/正文/选项）能扫就扫；函数型 body 由各卡自己的 cond 负责。
   goneOk 的卡豁免——那种卡本来就是「离开之后」的回忆。 */
export function namesGone(l, card) {
  if (!card || card.goneOk) return false;
  const names = Object.keys(NPCS)
    .filter((id) => isGone(l, id))
    .map((id) => (NPCS[id] || {}).name)
    .filter(Boolean);
  if (!names.length) return false;
  const text = [
    card.title,
    typeof card.body === 'string' ? card.body : '',
    ...(card.opts || []).map((o) => `${o.t || ''} ${o.res || ''}`),
  ].join(' ');
  return names.some((n) => text.includes(n));
}

/** 世界年结的子步骤：普通数据异常记 warn 不停其它步骤；
 *  TypeError / ReferenceError / RangeError 属于代码级错误，必须抛出并留错误日志，不能吞成 warn。 */
function runWorldStep(name, fn, state) {
  try {
    return fn(state) || [];
  } catch (err) {
    if (err instanceof TypeError || err instanceof ReferenceError || err instanceof RangeError) {
      console.error(`worldTick/${name} failed`, err);
      throw err;
    }
    console.warn(`${name} failed`, err);
    return [];
  }
}

/** 推时间后检查世界变化；返回这一次新发生的（闭关出关要展示） */
export function worldTick(state) {
  const l = ensure(state);
  const out = [];
  for (const b of WORLD_BEATS) {
    if (l.year < b.at || l.world[b.id]) continue;
    l.world[b.id] = 1;
    b.fx && b.fx(state);
    log(state, 'omen', b.text);
    out.push(b.text);
  }
  // 名单到期：他们到了山门外，没有进来
  if (l.hunt && !l.hunt.arrived && l.year >= l.hunt.at) {
    l.hunt.arrived = true;
    log(state, 'omen', `${l.hunt.who}的人到了山门外。没有进来，只是站在那儿，等有人出来。`);
    out.push('名单上那一行，兑现了。');
  }
  // 你不在场的那些年，人和潮汐也照样走
  out.push(...runWorldStep('folkTick', folkTick, state));
  out.push(...runWorldStep('mindTick', mindTick, state));
  out.push(...runWorldStep('ledgerTick', ledgerTick, state));
  out.push(...runWorldStep('woundTick', woundTick, state));
  out.push(...runWorldStep('chapterTick', chapterTick, state));
  runWorldStep('partyTick', partyTick, state);
  return out;
}

/* ------------------------------- 账本 ------------------------------- */
export const KIND = {
  deed: { name: '行', color: '#c8b48a' },
  bond: { name: '缘', color: '#8fbfa8' },
  evil: { name: '业', color: '#c0705a' },
  omen: { name: '兆', color: '#9a92b8' },
};

export function log(state, kind, text, npc) {
  const l = ensure(state);
  l.chronicle.push({ year: l.year, kind, text, npc: npc || null });
  if (l.chronicle.length > 120) l.chronicle.shift();
  if (kind === 'evil') l.karma += 1;
  if (npc) l.met[npc] = 1;
  return l.chronicle[l.chronicle.length - 1];
}

export const karma = (state, n = 1) => (ensure(state).karma += n);

export function bond(state, npcId, n) {
  const l = ensure(state);
  addFavor(state, npcId, n * 8); // 了结一件事值 8 分，一条线走到底约 50 分，剩下的靠相处
  if (n > 0) l.met[npcId] = 1;
  // 奇遇里写的是模板人名（chen / shen / mai…），这一世并没有这几个 id。
  // 好感要落在真实存在的人身上，否则「这一世的人」永远推不动，道侣线是死的。
  const w = initWorld(state);
  if (n > 0 && !w.folk.some((f) => f.id === npcId)) {
    const alive = w.folk.filter((f) => f.state === '在山里');
    if (alive.length) {
      // 先紧着已经有人情的那个人加深（否则好感摊成一片，谁都到不了结契）
      const top = Math.max(...alive.map((f) => f.bond || 0));
      const pool = alive.filter((f) => (f.bond || 0) >= top - 1 && (f.bond || 0) > 0);
      const cand = pool.length ? pool : alive;
      const f = cand[Math.floor(Math.random() * cand.length)];
      f.bond = Math.min(8, (f.bond || 0) + n);
      // 不再覆写 f.last：那是「陪一年」记下的近况，别被一次奇遇抹掉
    }
  }
  // 一律返回派生的 0..4 档位（早先重定向时会返回 bond 整数，量纲不一致）
  return l.npc[npcId];
}
export const bondOf = (state, npcId) => ensure(state).npc[npcId] || 0;

/* 好感的五个等级：名称与 data_people.js 的 FAVOR_TIERS 完全对齐，
 * 否则同一个人在人物卡、命簿、心事面板会叫出三种不同档名。 */
export const BOND_TIERS = [
  { at: 0, name: '陌路' },
  { at: 1, name: '面熟' },
  { at: 2, name: '有交情' },
  { at: 3, name: '交心' },
  { at: 4, name: '生死之交' },
];
export function bondTier(state, npcId) {
  const v = bondOf(state, npcId);
  let t = BOND_TIERS[0];
  for (const x of BOND_TIERS) if (v >= x.at) t = x;
  return t;
}
/* 他还在不在山上 */
export function npcState(state, npcId) {
  const l = ensure(state);
  if (isGone(l, npcId)) {
    return npcId === 'laozu' ? '死了' : '走了';
  }
  return '在山里';
}

/* ------------------------------- 物 ------------------------------- */
export function addItem(state, id, n = 1) {
  const l = ensure(state);
  // 有人在队里搭手：每攒三次产出，多出一件。走这一个收口，
  // scenes / pano / battle / craft / 全景采药 全都吃得到。
  // 攒的速度看这两个人合不合得来：投缘快些，别扭慢些。
  let extra = 0;
  if (n > 0 && l.party.ids.length && BAG_ORDER.includes(id)) {
    const gain = partyMood(state).gain || 1;
    l.party.helpCount = (Number(l.party.helpCount) || 0) + gain;
    if (l.party.helpCount >= 3) { l.party.helpCount -= 3; extra = 1; }
  }
  l.bag[id] = (l.bag[id] || 0) + n + extra;
  return l.bag[id];
}
export const hasItem = (state, id, n = 1) => (ensure(state).bag[id] || 0) >= n;
export function takeItem(state, id, n = 1) {
  const l = ensure(state);
  if ((l.bag[id] || 0) < n) return false;
  l.bag[id] -= n;
  return true;
}
export function bagCount(state) {
  const l = ensure(state);
  let n = BAG_ORDER.reduce((a, k) => a + (l.bag[k] || 0), 0);
  if (l.bag.sword) n += 1;
  return n;
}

/* ------------------------------- 灵石 ------------------------------- */
/* 钱这一层只做三件事：捡/丢、买/卖、罚/赏。它不进道行，也不碰寿元。 */
/* 返回的是「实际到账的增减量」，和 gainMerit / addFavor 一个口径：
 * 年度牌的「灵石 +N」直接拿它显示，不能把余额当成这一笔的收入。 */
export function addLingshi(state, n) {
  const l = ensure(state);
  let v = Math.round(Number(n));
  if (!Number.isFinite(v)) return 0; // 算错了就当没发：一次 NaN 会一路跟着存档走
  if (v > 0) {
    const mul = fates.lingshiMul(state);
    if (mul !== 1) v = Math.max(1, Math.round(v * mul));
  }
  const before = l.lingshi || 0;
  l.lingshi = Math.max(0, before + v);
  return l.lingshi - before;
}
export function spendLingshi(state, n) {
  const l = ensure(state);
  const v = Math.round(Number(n));
  if (!Number.isFinite(v)) return false;
  if ((l.lingshi || 0) < v) return false;
  l.lingshi = Math.max(0, (l.lingshi || 0) - v);
  return true;
}
export const lingshiOf = (state) => ensure(state).lingshi || 0;

/* 洞府维护（后期灵石出口）：不是自动扣钱，是玩家自己选的长期投入。
 * 疏浚灵脉 → 寿元 +1；每次维护比上一次贵一点，越修越知道钱花在哪。 */
export const CAVE_KEEP_BASE = 20;
export function caveKeepCost(state) {
  const l = ensure(state);
  return CAVE_KEEP_BASE + 10 * (l.caveKeep || 0) + 4 * (l.realm || 0);
}
export function maintainCave(state) {
  const l = ensure(state);
  const cost = caveKeepCost(state);
  if ((l.lingshi || 0) < cost) return { ok: false, why: `灵石不够（要 ${cost} 枚）。` };
  spendLingshi(state, cost);
  l.caveKeep = (l.caveKeep || 0) + 1;
  const spanGain = addSpanYears(state, 1);
  log(state, 'deed', `第 ${l.year} 年，你请人疏浚洞府灵脉，花了 ${cost} 枚灵石。地气顺了，寿元延了 ${spanGain} 年。`);
  return { ok: true, cost, keep: l.caveKeep, spanGain };
}

/* --------------------------- G-04 后山秘境 · 三信物换宝 --------------------------- */
/* 3 件信物带回主账本，换一只固定的「后山宝匣」：
   灵石 28 · 道行 12 · 悟 2 · 药 2 · 有名字的丹/符一件（按 rng 取）。
   信物本身还能折战力/渡劫加成，换不换是玩家的选择，不强制。 */
export function exchangeShijingTreasure(state, rng = Math.random) {
  const l = ensure(state);
  const cost = TREASURE_BOX.tallyCost;
  if ((l.bag.tally || 0) < cost) {
    return { ok: false, why: `信物不够（要 ${cost} 件，身上 ${l.bag.tally || 0} 件）。` };
  }
  takeItem(state, 'tally', cost);
  const boxLingshi = Math.round(TREASURE_BOX.lingshi * fates.treasureLingshiMul(state));
  const lingshi = addLingshi(state, boxLingshi);
  const merit = gainMerit(state, TREASURE_BOX.merit);
  l.wu = (l.wu || 0) + TREASURE_BOX.wu;
  addItem(state, 'herb', TREASURE_BOX.herb);
  const pool = TREASURE_BOX.namedPool || [];
  const idx = Math.max(0, Math.min(pool.length - 1, Math.floor(Math.max(0, Math.min(0.999999, Number(rng()) || 0)) * pool.length)));
  const namedId = pool[idx] || 'p_xisui';
  l.items = l.items || {};
  l.items[namedId] = (l.items[namedId] || 0) + 1;
  l.shijing.extras = (l.shijing.extras || 0) + 1;
  const namedName = (TREASURE_BOX.namedNames && TREASURE_BOX.namedNames[namedId]) || namedId;
  log(state, 'deed', `第 ${l.year} 年，你把三件信物摆回后山账上，换回一只${TREASURE_BOX.name}：灵石 +${lingshi}、${namedName} ×1。`);
  return {
    ok: true, box: TREASURE_BOX.name, lingshi, merit,
    wu: TREASURE_BOX.wu, herb: TREASURE_BOX.herb,
    namedId, namedName, tallyLeft: l.bag.tally || 0,
  };
}

/* 主游戏秘境面板只读这一眼：入山几次、带回过几件信物、灯/心魔/拾剑各多少。 */
export function shijingSummary(state) {
  const l = ensure(state);
  const s = l.shijing;
  return {
    runs: s.runs, cleared: s.cleared, tokens: s.tokens, tally: l.bag.tally || 0,
    lamps: s.lamps, demons: s.demons, swords: s.swords, arrays: s.arrays,
    extras: s.extras, best: s.best, lastAt: s.lastAt,
    active: !!s.run, activeScene: s.run ? s.run.scene : null,
  };
}

/* --------------------------- 修行路线的小加成 --------------------------- */
/* 内容层写路线分支时，最常犯的错是单位：secBonus 存小数（0.5 = 五成），
 * tribBoost 存小数，剑意是 0..30 的整数，寿元是年份。与其在每张卡里
 * 各写一遍，不如统一从这几个 helper 过一遍；返回值一律是「实际增量」，
 * 方便卡面/日志显示真实到账，而不是显示想给的那个数。 */
export function addIntent(state, n) {
  const l = ensure(state);
  const before = l.swordIntent || 0;
  l.swordIntent = Math.max(0, Math.min(30, before + Math.round(Number(n) || 0)));
  return l.swordIntent - before;
}
/** 参数按「成」写：addSecBonus(s, 3) = 下一次闭关 +30%。 */
export function addSecBonus(state, cheng) {
  const l = ensure(state);
  const before = l.secBonus || 0;
  l.secBonus = before + (Number(cheng) || 0) / 10;
  return l.secBonus - before;
}
export function addTribBoost(state, n) {
  const l = ensure(state);
  const before = l.tribBoost || 0;
  l.tribBoost = before + (Number(n) || 0);
  return l.tribBoost - before;
}
/** 寿元是「活到第几年」：给的是年数，至少留一年，不把寿元扣成负数。 */
export function addSpanYears(state, n) {
  const l = ensure(state);
  const v = Math.round(Number(n) || 0);
  if (!v) return 0;
  l.span = Math.max(l.year + 1, (l.span || 80) + v);
  return v;
}

/* --------------------------- 宗门大比 --------------------------- */
/* 金丹之前，宗门每六年点一次名。你可以不来，但名册上会记你一笔，
 * 罚的是灵石——执事房不跟你讲道行，只讲规矩。
 * 金丹以后也点：两百年往上若再没有一件"六年一次"的事，
 * 那一段就只剩打坐和等死了。 */
export const DSL_EVERY = 6;
export function dslOpen(state) { return !!state.spirit && RANKS.indexOf(rankOf(state)) < 3; } // 测灵根入册后，练气/筑基/金丹参与
export const dslIsDue = (state) => !!ensure(state).dsl.due;
/** 跨过年去了还没上台：罚灵石，记错过。 */
export function dslCheckMiss(state) {
  const l = ensure(state);
  if (!l.dsl || !l.dsl.due) return 0;
  if (l.year <= (l.dsl.dueYear || 0)) return 0; // 就是今年，还不算错过
  const dueYear = l.dsl.dueYear;
  const fine = Math.min(12, l.lingshi || 0);
  if (fine > 0) spendLingshi(state, fine);
  l.dsl.due = 0;
  l.dsl.last = l.year;
  log(state, 'omen', `第 ${dueYear} 年的宗门大比你没去。执事房按例罚了 ${fine} 枚灵石${fine ? '' : '——你身上一枚都没有，记在了账上'}`);
  return fine;
}
/** 宗门地位：大比打出来的，不是熬年头熬出来的。
 *  外门 → 内门（打过一届且有胜场）→ 真传（连胜过两场且打过两届）。
 *  折扣不只来自地位，还有人情和信物：
 *    地位    0 / 5 / 10%
 *    人情    每 15 点 bond 多 1%（封顶 10%，你在山上的脸）
 *    信物    每枚多 4%（封顶 12%，后山出来的东西在这儿认）
 *  三项总折扣封顶 30%。 */
export function sectStandingOf(state) {
  const l = ensure(state);
  const done = l.dsl.done || 0;
  const best = l.dsl.best || 0;
  let name;
  let baseCut;
  let tier;
  if (done >= 2 && best >= 2) { name = '真传弟子'; baseCut = 0.1; tier = 2; }
  else if (done >= 1 && best >= 1) { name = '内门弟子'; baseCut = 0.05; tier = 1; }
  else { name = '外门弟子'; baseCut = 0; tier = 0; }
  const folk = (l.folk || []).reduce((s, f) => s + (f.bond || 0), 0);
  const bondCut = Math.min(0.1, folk / 1500); // 每 15 bond 多 0.01
  const tally = (l.bag || {}).tally || 0;
  const tallyCut = Math.min(0.12, tally * 0.04); // 每枚 +0.04
  const total = Math.min(0.3, baseCut + bondCut + tallyCut);
  return { name, tier, cut: total, baseCut, bondCut, tallyCut, tally, folk };
}

/** 打完收场：记名次、清到期。 */
export function dslFinish(state, won, total) {
  const l = ensure(state);
  l.dsl.due = 0;
  l.dsl.poked = 0;
  l.dsl.last = l.year;
  l.dsl.done = (l.dsl.done || 0) + 1;
  if (won > (l.dsl.best || 0)) l.dsl.best = won;
  if (!l.flags.fhTrialDone) l.flags.fhTrialDone = l.year;
}

/* 丹不是无限的：第一颗续六年，之后一颗比一颗少——身子已经有了，就不缺了。
 * 没有这条，采药 → 炼丹就成了无限寿元。
 * 成色是另一头：一阶下品的回气丹和三阶上品的续命丹，续的年头、台上的底气都不该一样。 */
export const PILL_LADDER = ['下品', '中品', '上品', '极品'];
export const PILL_YEARS = { 下品: 0.6, 中品: 1, 上品: 1.4, 极品: 1.8 }; // 续寿元的倍率
export const PILL_TRIB = { 下品: 0.04, 中品: 0.08, 上品: 0.13, 极品: 0.18 }; // 登台前那颗丹的加成

/** 只记最好的一颗：袋子里的丹不分瓶装，成色往上走就不会退 */
export function notePill(state, q) {
  const l = ensure(state);
  const i = PILL_LADDER.indexOf(q);
  if (i >= 0 && PILL_LADDER.indexOf(l.pillGrade || '') < i) l.pillGrade = q;
  return l.pillGrade;
}

export function eatPill(state) {
  const l = ensure(state);
  const before = l.pillsEaten || 0;
  // 先扫有名字的丹：选 tier 最高的那枚——续命丹 > 破境丹 > 回气丹 > 无名丹
  let chosenId = null;
  let chosenTier = 0;
  for (const id of Object.keys(l.items || {})) {
    const tier = pillTierOf(id);
    if (tier > chosenTier) { chosenTier = tier; chosenId = id; }
  }
  // 成色优先读这枚丹自己的品（G-03 炼出来有 itemQ），没有再用这一世最好成色
  const q = (chosenId && l.itemQ && l.itemQ[chosenId]) || l.pillGrade || '中品';
  const spanMul = PILL_YEARS[q] ?? 1;
  let pillTierMul = 1;
  if (chosenId) {
    // 用有名字的丹：tier 越高续命越强（一阶 ×1.0，二阶 ×1.3，三阶 ×1.6）
    pillTierMul = [1, 1, 1.3, 1.6][chosenTier] || 1;
    l.items[chosenId] -= 1;
    if (l.items[chosenId] <= 0) delete l.items[chosenId];
  } else {
    // 退回到无名丹（老存档 / 随机捡到的）
    if (!takeItem(state, 'pill', 1)) return 0;
  }
  const idx = fates.pillDiminishHalf(state) ? Math.floor(before / 2) : before;
  const base = [10, 8, 7, 6, 5, 4][idx] ?? 2;
  const gainYear = Math.max(1, Math.round(
    base * spanMul * pillTierMul * fates.pillSpanMul(state)
    + ((l.artBonus && l.artBonus.pillSpan) || 0)
    + wayPassive(l).pillSpan
  ));
  l.pillsEaten = before + 1;
  l.span += gainYear;
  l.flags.pillUsed = q;
  // G-03：这几颗丹除了续命，还各自带一点自己的药性。
  if (chosenId === 'p_liaoshang') healWound(state);
  if (chosenId === 'p_jianyi') addIntent(state, 1);
  if (chosenId === 'p_juling') l.wu = (l.wu || 0) + 1;
  // G-05 药人之体：不管吃的是什么丹，药性都会顺手养一处旧伤。
  if (fates.pillHealWound(state)) healWound(state);
  return gainYear;
}

/* 给 eatPill 用的：按 id 猜这枚丹的品阶——丹符 id 用 p_ 前缀，第二个字符就是 tier
 *  （p_huiqi→1, p_xuming→3），非标准 id 归 0 级。不引 data_items.js，躲循环依赖。 */
function pillTierOf(id) {
  if (!id || !id.startsWith('p_')) return 0;
  // p_huiqi (1), p_ninglu (1), p_quhan (1), p_xisui (2), p_pozhang (2),
  // p_guyuan (2), p_ranxue (2), p_xuming (3), p_pojing (3), p_yinlei (3)
  // G-03 新丹：p_liaoshang/p_juling (1), p_jianyi (2), p_dujie (3)
  // 硬编码一个 tier 映射比扫 data_items.js 便宜且不引循环
  const map = {
    p_huiqi: 1, p_ninglu: 1, p_quhan: 1, p_liaoshang: 1, p_juling: 1,
    p_xisui: 2, p_pozhang: 2, p_guyuan: 2, p_ranxue: 2, p_jianyi: 2,
    p_xuming: 3, p_pojing: 3, p_yinlei: 3, p_dujie: 3,
  };
  return map[id] || 0;
}

/** 手里最好的那颗丹的品质（null 表示没丹） */
function pillQualityOf(state) {
  const l = ensure(state);
  const ladder = ['下品','中品','上品','极品'];
  let bestQ = null;
  let bestQi = -1;
  // 先扫 items 里有名字的丹
  for (const id of Object.keys(l.items || {})) {
    if (!id.startsWith('p_') || (l.items[id] || 0) <= 0) continue;
    const q = (l.itemQ && l.itemQ[id]) || l.pillGrade || '中品';
    const qi = ladder.indexOf(q);
    if (qi > bestQi) { bestQi = qi; bestQ = q; }
  }
  // 再扫 bag 里的无名丹
  if ((l.bag && l.bag.pill > 0) || (l.items && l.items.pill > 0)) {
    const q = l.pillGrade || '中品';
    const qi = ladder.indexOf(q);
    if (qi > bestQi) { bestQi = qi; bestQ = q; }
  }
  return bestQ;
}

/** 吃掉最好的那颗丹，返回吃掉的丹的 id（或 null） */
function consumeBestPill(state) {
  const l = ensure(state);
  // 先扫 tier 最高的有名字丹
  let chosenId = null;
  let chosenTier = 0;
  for (const id of Object.keys(l.items || {})) {
    if (!id.startsWith('p_') || (l.items[id] || 0) <= 0) continue;
    const t = pillTierOf(id);
    if (t > chosenTier) { chosenTier = t; chosenId = id; }
  }
  if (chosenId) {
    l.items[chosenId] -= 1;
    if (l.items[chosenId] <= 0) delete l.items[chosenId];
    return chosenId;
  }
  // 退回到无名丹
  if (takeItem(state, 'pill', 1)) return 'pill';
  return null;
}

/* ------------------------------- 道行 / 境界 ------------------------------- */
export function daoOf(state) {
  const l = ensure(state);
  // 防御：任何字段被污染成 NaN/undefined 时按 0 算，别让道行显示 NaN
  const num = (x) => (Number.isFinite(+x) ? +x : 0);
  let v = num(state.merit) + num(l.wu) * 4 - num(l.karma) * 5;
  // 器物折算根基，按数量但有封顶——多了不是纯赚，留着在百宝阁再打点折就好
  const n = (k, each, cap) => Math.min(cap, num(l.bag && l.bag[k])) * each;
  v += n('pill', 1, 3);    // 丹：每颗 +1，封顶 3
  v += n('charm', 2, 2);  // 符：每张 +2，封顶 2
  v += n('tally', 4, 3);  // 信物：每枚 +4，封顶 3
  v += n('jade', 3, 1);   // 玉：每块 +3，封顶 1
  v += n('sword', 4, 1);  // 剑：每柄 +4，封顶 1
  return Math.max(0, Math.round(v));
}

/* 这一境的顶（道行口径）：直接取 REALMS 里下一境的门槛，跟破境判定同一个数。
 * 以前取的是 RANKS[r+1].at，碰巧和门槛相等，于是金丹这一境「顶 = 门槛」，功德必须攒到
 * 封顶那一点才破得开，零冗余。改取 REALMS 后，只要把下一境门槛留出余量，cap 自动跟着走。 */
export function daoCap(state) {
  const l = ensure(state);
  const r = l.realm || 0;
  if (r >= REALMS.length - 1) return Infinity;
  return REALMS[r + 1].dao;
}

/* 功德能攒到多高（功德口径）：下一境门槛 + 背着的业力×5。
 * 道行 = 功德 + 悟×4 − 业力×5 + 器物，业力欠的那 5 点要靠多攒功德还回来。
 * 否则背 1 点业力，道行就永远差 5 点、连筑基都破不了——业力一次就锁死一生。 */
export function meritCap(state) {
  const l = ensure(state);
  const r = l.realm || 0;
  if (r >= REALMS.length - 1) return Infinity;
  return REALMS[r + 1].dao + Math.max(0, l.karma || 0) * 5;
}

/* 加道行只有一个入口：到顶就加不进去了 */
export function gainMerit(state, n) {
  const cur = state.merit || 0;
  if (n < 0) { state.merit = Math.max(0, cur + n); return n; }
  let base = Number(n) || 0;
  const mul = fates.meritMul(state);
  if (mul !== 1) base = Math.max(0, Math.round(base * mul));
  // 功德的顶要算上业力：道行是「功德 − 业力×5」，不然背着债的人永远补不回门槛
  const cap = meritCap(state);
  const withParty = base + Math.round(base * 0.1 * partyOf(state).length * (partyMood(state).gain || 1));
  const add = Math.max(0, Math.min(withParty, cap - cur));
  state.merit = cur + add;
  return add;
}

export function rankOf(state) {
  // 境界可以靠攒道行自然到，也可以拿十几年闭关去搏一次破境；取较高者
  return RANKS[realmIndex(state)];
}

/* ------------------------------- 传记那一句 ------------------------------- */
function swordName(state) {
  const id = ensure(state).bag.sword;
  const names = { duanshui: '断水', fenxin: '焚心', wufeng: '无锋' };
  return id ? names[id] || null : null;
}
export { swordName };

export function bioLine(state) {
  const l = ensure(state);
  const r = rankOf(state);
  const rankTxt = r.name === '练气' ? '道行未成' : r.name + '已成';
  const sw = swordName(state);
  const swTxt = sw ? '剑是' + sw : '手里没有剑';
  const debt = l.chronicle.filter((c) => c.kind === 'evil').length;
  const debtTxt = debt ? '账上有' + numCn(debt) + '件事没还' : '账上还没人记恨你';
  const hurtN = (l.wounds || []).filter((w) => (w.until || 0) >= l.year).length;
  const hurtTxt = hurtN ? '，身上带着' + numCn(hurtN) + '处旧伤' : '';
  const wayTxt = l.way && WAYS[l.way] ? '走的是' + WAYS[l.way].name : '还没有择路';
  return '你今年' + numCn(l.year) + '岁，' + rankTxt + '，' + wayTxt + '，' + swTxt + '，' + debtTxt + hurtTxt + '。';
}

/** 出身：命簿与结局页共读一处，别在 UI 里各写一份文案。 */
export function originInfo(state) {
  const l = ensure(state);
  return l.origin ? ORIGINS[l.origin] || null : null;
}

/** G-05 命格：门后「出」结局要求的命簿录成数（残卷 / 无字命会降低门槛） */
export function gateCodexRatio(state) {
  return fates.gateRatio(state);
}

const CN = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
export function numCn(n) {
  if (n <= 10) return CN[n] || String(n);
  if (n < 20) return '十' + CN[n - 10];
  if (n < 100) {
    const a = Math.floor(n / 10);
    const b = n % 10;
    return CN[a] + '十' + (b ? CN[b] : '');
  }
  return String(n);
}

/* ------------------------------- 渡劫三问 ------------------------------- */
/* 三问不是写死的，是从账本里长出来的。 */
export function questions(state) {
  const l = ensure(state);
  const pick = (kind) => l.chronicle.filter((c) => c.kind === kind);
  const bonds = pick('bond');
  const evils = pick('evil');
  const omens = pick('omen');
  const deeds = pick('deed');
  const qs = [];

  // 走了的人、死了的人：他们说过的话，比账本更重
  const goneIds = Object.keys(NPCS).filter((id) => isGone(l, id));
  const linesOf = (id) => l.chronicle.filter((c) => c.npc === id);
  const deadId = goneIds.filter((id) => linesOf(id).length).sort((x, y) => (linesOf(y)[linesOf(y).length - 1].year || 0) - (linesOf(x)[linesOf(x).length - 1].year || 0))[0];
  // 账上那句话常常自带「某某说：」。引用时得剥掉——否则已经下山的人，
  // 会在渡劫台上像还站着一样把这句话再说一遍。
  const goneName = deadId ? (NPCS[deadId] || {}).name || '' : '';
  const unquote = (t) => {
    let s = String(t || '');
    if (goneName && s.indexOf(goneName + '说：') === 0) s = s.slice(goneName.length + 2);
    return s.replace(/[。！？；]$/, '');
  };

  // 问一：你怕死吗 —— 取自你最近一次"舍不得"的东西；若有人已经死了/走了，就问那个人
  const a = bonds.length ? bonds[bonds.length - 1] : omens.length ? omens[omens.length - 1] : deeds.length ? deeds[deeds.length - 1] : null;
  const dl = deadId ? linesOf(deadId) : [];
  const dLast = dl.length ? dl[dl.length - 1] : null;
  const goneDead = deadId === 'laozu';
  qs.push({
    q: '你怕死吗？',
    from: dLast
      ? `第 ${dLast.year} 年 · 你想起${goneName}说过：「${unquote(dLast.text)}」——${goneDead ? '说这句话的人，已经不在了。' : '说这句话的人，后来下山了。'}`
      : a ? '第 ' + a.year + ' 年 · ' + a.text : '你在这座山上，还没有什么舍不得的东西。',
    opts: dLast
      ? [
          { t: '怕', d: 0.06, note: '你说怕。台上没有人笑你。' },
          { t: '不怕', d: -0.04, note: '你说不怕。声音比你自己想的要轻。' },
          goneDead
            ? { t: '我想起他了', d: 0.09, karma: -1, cost: '业 −1', note: '雷云低了一寸，像有人在你身后站了一下。' }
            : { t: '他走那天，我没送', d: 0.09, karma: -1, cost: '业 −1', note: '你补了一句：那天我在闭关。台上没有人接话。' },
        ]
      : [
          { t: '怕', d: 0.06, note: '你说出口的时候，声音是稳的。' },
          { t: '不怕', d: -0.04, note: '你说不怕。雷声停了一瞬。' },
        ],
  });

  // 问二：你悔过吗 —— 业障决定"不悔"是勇气还是逃避
  const e = evils.length ? evils[evils.length - 1] : null;
  const hasKarma = l.karma > 0;
  qs.push({
    q: '你悔过吗？',
    from: e ? '第 ' + e.year + ' 年 · ' + e.text : l.karma > 0 ? '你做过的事，账上记着。' : '你没有做过需要悔的事——也许是没来得及做。',
    opts: hasKarma
      ? [
          { t: '悔', d: 0.02, karma: -1, cost: '业 −1', note: '你认了。雷云散开一线。' },
          { t: '不悔', d: 0.08, karma: 1, cost: '业 +1', note: '你说不悔。天雷迟疑了一下，像在等你改口。' },
        ]
      : [
          { t: '悔', d: 0.02, note: '你说悔。可你想不出悔哪一件。' },
          { t: '不悔', d: -0.08, note: '你说不悔。这是逃避，不是勇气。你自己也知道。' },
        ],
  });

  // 问三：你还修吗 —— 取自你身上带着的东西；若有人欠着你一句，就问那句
  const sw = swordName(state);
  const items = [];
  if (sw) items.push('剑「' + sw + '」');
  if (l.bag.pill) items.push(l.bag.pill + ' 颗丹');
  if (l.bag.charm) items.push(l.bag.charm + ' 张符');
  if (l.bag.tally) items.push(l.bag.tally + ' 件信物');
  const shenLine = bondOf(state, 'shen') >= 2 && !isGone(l, 'shen');
  qs.push({
    q: '你还修吗？',
    from: shenLine
      ? '沈三说过：「等你有出息了，记得提我一句。」'
      : items.length ? '你身上还带着：' + items.join('、') + '。' : '你身上什么也没带。',
    opts: shenLine
      ? [
          { t: '修。提到了他', d: 0.07, note: '你说：我有个朋友，叫沈三。雷声过去得很慢。' },
          { t: '修。什么也没提', d: 0.03, note: '你说修。台上很静，静得你听见自己牙齿在响。' },
          { t: '不知道', d: 0.0, note: '你说不知道。这个答案，雷听得懂。' },
        ]
      : [
          { t: '修', d: 0.05, years: 1, cost: '折一年', note: '你说修。台上的风，忽然小了一点。' },
          { t: '不知道', d: 0.0, note: '你说不知道。这个答案，雷听得懂。' },
        ],
  });

  return qs;
}

/* ------------------------------- 闭关 ------------------------------- */
/* 关上门，几年不出来。外面的事你都不知道。 */
export const QUIET = [
  '外面下了一场雨。没人来叫你。',
  '山下有人成亲，鞭炮响了半夜。',
  '沈三来过一次，在门外站了会儿，走了。',
  '你听见钟声，不知道是报时还是报丧。',
  '洞里的水汽结了霜，又化了。',
  '你梦见自己在跑，脚下没有地。',
  '这一年没有事。没有事也是事。',
  '你数了数，已经很久没人提起你的名字。',
  '有人在门外放下了一碗饭，第二天碗空了。',
  '雪落进洞口，化了，又落。',
];

/**
 * 闭关：一次性押几年。
 * @param years 想闭的年数（会被余寿截断）
 * @param mul   灵根系数（跑山门的人一年挣 6 点，你可能只有 4 点——但你不赌命）
 */
export function seclude(state, years, mul) {
  const l = ensure(state);
  const left = Math.max(1, yearsLeft(state));
  const n = Math.max(1, Math.min(years, left));
  // 境界越高，入定越深：这不是数值膨胀，是"你越接近道，道越肯让你靠近"
  const ridx = Math.max(0, RANKS.indexOf(rankOf(state)));
  // 连着闭，越闭越钝：第一段不打折，之后每段 −9%，最低 45%
  l.secRun = (l.secRun || 0) + 1;
  const damp = Math.max(0.45, 1 - 0.09 * (l.secRun - 1));
  const per = (2 + 3 * (mul || 1) + Math.min(1.2, l.wu * 0.3)) * (1 + ridx * 0.12) * damp
    * (1 + ((l.artBonus && l.artBonus.seclude) || 0))
    * (1 + wayPassive(l).sec)
    * (1 - woundPenalty(state))
    * (ROOT_SECLUDE[rootGradeOf(state)] ?? 1)
    * fates.secludeMul(state);
  // 闭关前用过的东西在这一闭里兑现（镇山符、静心丹），用完就没了
  const risk = (0.01 + Math.min(0.02, l.karma * 0.004)) * (1 + (l.secRisk || 0))
    * ((l.artBonus && l.artBonus.fire) || 1);
  const secBonus = l.secBonus || 0;
  l.secBonus = 0;
  l.secRisk = 0;
  const lines = [];
  let got = 0;
  let broke = false;
  let used = 0;
  let interrupted = null;

  for (let i = 0; i < n; i++) {
    l.year += 1;
    used += 1;
    if (Math.random() < risk) {
      broke = true;
      got = Math.floor(got * 0.6); // 走火：后几年的功夫，白费六成
      lines.push({ year: l.year, text: '经脉里有别人的声音。你醒了。这几年，多半白关了。', bad: true });
      // 走火是运数，不是作恶：不再记业力，免得一次闭关倒霉就招来寻仇、还倒扣道行
      break;
    }
    // 越到后面越钝；同一段闭关也有快有慢，不是每年都一样
    const gain = Math.max(1, Math.round(per * Math.pow(0.94, i) * (0.85 + Math.random() * 0.3)));
    got += gain;
    lines.push({ year: l.year, text: QUIET[Math.floor(Math.random() * QUIET.length)], gain });
    annualTick(state);
    // 大事打断：外面有人叫你。闭关不是躲开世界的办法。
    const itr = interruptAt(state, l.year);
    if (itr) {
      interrupted = itr;
      lines.push({ year: l.year, text: '第 ' + l.year + ' 年，外面有人在叫你。你睁开眼。', bad: true });
      break;
    }
  }

  if (secBonus) got = Math.round(got * (1 + secBonus));
  gainMerit(state, got);
  if (broke) l.span -= Math.max(1, Math.round(2 * ((l.artBonus && l.artBonus.pen) || 1))); // 走火入魔折寿，龟息/胎息能减轻
  log(state, broke ? 'omen' : 'deed',
    broke
      ? `第 ${l.year} 年，你闭关走火。多折了两年寿元。`
      : `你闭了 ${used} 年关。出来的时候，外面的树高了。`);
  const world = worldTick(state);
  return { lines, got, used, broke, world, interrupted };
}

/* ------------------------------- 渡劫加成 ------------------------------- */
export function tribScore(state, base) {
  const l = ensure(state);
  let r = base + (l.tribBoost || 0);
  r += (l.artBonus && l.artBonus.trib) || 0; // 神功：五行归一 / 剑道独尊
  r += wayPassive(l).trib; // 修行路线：符修把雷引偏，剑/体也各有一点底
  r += Math.min(0.12, l.wu * 0.03);
  r += 0.03 * Math.min(3, l.bag.tally || 0);
  r -= 0.04 * Math.max(0, l.karma);
  // 名单上的那一行：你渡劫那天，他们会站得更近一点
  if (l.hunt) r -= l.hunt.arrived ? 0.12 : 0.06;
  if (l.bag.sword === 'duanshui') r += 0.02;
  if (l.bag.sword === 'wufeng') r += 0.04;
  if (l.flags.formation) r += 0.08; // 引雷阵：一次性的布阵加成
  if (yearsLeft(state) < 20) r -= 0.1;
  if (l.flags.pillEaten) r += PILL_TRIB[l.flags.pillUsed || l.pillGrade || '中品'] ?? 0.08;
  // 后山赢出来的剑意，会站到台上来；没养好的伤，也会跟上来
  r += Math.min(0.05, (l.swordIntent || 0) * 0.004);
  r -= woundPenalty(state) * 0.25;
  // 有人记得你：好感 ≥2 的人，会在台下等你
  r += Math.min(0.06, alliesOf(state).length * 0.02);
  // 境界：一世攒的道行最终换成台上的底气（练气0 筑基1 金丹2 元婴3 化神4）
  r += 0.03 * RANKS.indexOf(rankOf(state));
  r += ledgerMood(state).delta; // 账本问心：清账 +，赖账/过期 −
  r += diffOf(state).trib;
  r += fates.tribAdd(state); // 命格：福缘 / 晚成的渡劫底子
  const out = Math.max(0.05, Math.min(0.75, r));
  // 老档/导入档里有一个坏数（悟、业力、信物写成字符串），上面几项就会一起变 NaN，
  // 渡劫面板会显示「NaN%」。这里兜住：算不出来就按最保守的那一档。
  return Number.isFinite(out) ? out : 0.05;
}

/** 渡劫面板与掷骰共用的最后一步：上限下限只在这里钳一次。
 *  base 来自 spirit.tribulationRate，extra 收纳三问与手艺加成。 */
export function tribChance(state, base, extra = 0) {
  return Math.max(0.05, Math.min(0.75, tribScore(state, base) + (Number(extra) || 0)));
}

/* 好感 ≥2 的人（渡劫时台下站着的人） */
export function alliesOf(state) {
  const l = ensure(state);
  return Object.keys(NPCS)
    .filter((k) => (l.npc[k] || 0) >= 2 && !isGone(l, k))
    .map((k) => NPCS[k].name);
}

/* ============================== 战斗回响 ==============================
 * 后山/剑狱/试剑坪打出来的东西，回到这一世不能只是一句 toast。
 * 赢了折成剑意与名声；输了折成旧伤——旧伤会真的拖慢闭关、压低渡劫。
 */
const BATTLE_SRC = { abyss: '心渊', dungeon: '剑狱', trial: '试剑坪' };

export function addWound(state, w = {}) {
  const l = ensure(state);
  let years = Math.max(1, Math.round(w.years || 2));
  let pen = Math.max(0.05, Math.min(0.5, w.pen == null ? 0.22 : w.pen));
  let name = w.name || '旧伤';
  let note = w.note || '';
  let span = w.span;
  // 药人之体：炸炉 / 符火这类火伤来得轻、去得快（别的伤照旧）
  if (fates.woundSoften(state) && /炸炉|符火|烫伤|灼伤|毒/.test(name)) {
    years = Math.max(1, years - 1);
    pen = Math.max(0.05, Math.round(pen * 0.6 * 100) / 100);
    note = note ? `${note}（药人之体压住了火毒）` : '药人之体压住了火毒。';
  }
  const row = {
    id: w.id || `w_${l.year}_${Math.floor(Math.random() * 1e6)}`,
    name,
    at: l.year,
    until: l.year + years,
    pen,
    note,
  };
  l.wounds.push(row);
  if (l.wounds.length > 4) l.wounds = l.wounds.slice(-4);
  // 伤得重会折寿，但不当场要命：留一年，让人有机会把伤养回去
  if (span) l.span = Math.max(l.year + 1, l.span - Math.max(0, Math.round(span)));
  log(state, 'omen', `${row.name}${row.note ? `：${row.note}` : '。'}`);
  return row;
}

/** 眼下所有没好的伤，一共拖慢几成 */
export function woundPenalty(state) {
  const l = ensure(state);
  return Math.min(0.5, (l.wounds || [])
    .filter((w) => (w.until || 0) >= l.year)
    .reduce((a, w) => a + (Number(w.pen) || 0), 0));
}

export function woundTick(state) {
  const l = ensure(state);
  const out = [];
  const keep = [];
  for (const w of l.wounds || []) {
    if (l.year > (w.until || 0)) {
      log(state, 'deed', `${w.name}终于好了。`);
      out.push(`${w.name}好了。`);
    } else keep.push(w);
  }
  l.wounds = keep;
  return out;
}

/** 主动养伤：拿一年换一身轻。只养最重的那一处，不是一键清空。
 *  没有伤可养时返回 null——UI 不该在无伤的时候还留着一个按钮。 */
export function healWound(state) {
  const l = ensure(state);
  const now = (l.wounds || []).filter((w) => (w.until || 0) >= l.year);
  if (!now.length) return null;
  const worst = now.reduce((a, w) => ((w.pen || 0) > (a.pen || 0) ? w : a), now[0]);
  l.wounds = (l.wounds || []).filter((w) => w !== worst);
  log(state, 'deed', `你静养了一年，${worst.name}总算好了。`);
  return worst;
}

/** 一次后山/剑狱的结果落账。scenes 只负责把它从 localStorage 里读出来。 */
export function battleEcho(state, run = {}) {
  const l = ensure(state);
  const b = l.battle;
  const src = BATTLE_SRC[run.src] ? run.src : 'abyss';
  const win = run.victory === true || run.cleared === true;
  const layer = Math.max(0, Number(run.layer ?? run.stage ?? 0) || 0);
  if (win) {
    b.wins += 1;
    b.bestLayer = Math.max(b.bestLayer || 0, layer);
    const want = src === 'trial' ? 3 : 1 + Math.min(3, Math.floor(layer / 3));
    const beforeIntent = l.swordIntent || 0;
    l.swordIntent = Math.min(30, beforeIntent + want);
    // 剑意封顶后，「+3」一点也加不进去。对外报实际涨了多少，别把落空的奖励写成拿到手。
    const intent = l.swordIntent - beforeIntent;
    const merit = gainMerit(state, 4 + layer * 2);
    log(state, 'deed', `后山${BATTLE_SRC[src]}这一场，你站到了最后。${intent > 0 ? `剑意 +${intent}。` : '剑意已满，这一场收在心里。'}`);
    return { win: true, src, name: BATTLE_SRC[src], intent, merit, layer };
  }
  b.losses += 1;
  const wound = addWound(state, {
    name: `${BATTLE_SRC[src]}留下的伤`,
    years: 2 + Math.min(3, Math.floor(layer / 2)),
    pen: 0.18 + Math.min(0.16, layer * 0.02),
    span: 1,
    note: '这一场没打赢，回来的时候手还在抖。',
  });
  log(state, 'omen', `后山${BATTLE_SRC[src]}这一场，你退了出来。${wound.name}要养一阵。`);
  return { win: false, src, name: BATTLE_SRC[src], wound, layer };
}

/* ===== 剑狱回山：把门外那一份记录折成这一世的因果账 =====
 * dungeon.html 不碰 life；它只在每趟结束时写 lingxu.dungeon.last.v1。
 * 这里只认这一世（at >= bornAt）且没结算过的记录，读一次、收一次。
 *
 * 打赢带回来的东西分两种：
 *   - 第一趟见到的新层数，折成一格剑意（叙事 + 手上的功夫，封顶 6 格）；
 *   - 每一趟胜场都留一点「下一次闭关的加成」——这是剑狱独有的回礼，
 *     心渊与试剑坪不给。练的是手上的东西，回到蒲团上就得多算几成。
 * 输的只留剑伤，不给加成；越深越疼。 */
const DUNGEON_RECORD_KEY = 'lingxu.dungeon.last.v1';
const DUNGEON_ECHO_STEPS = [
  { at: 1, id: 'dungeon_1' },
  { at: 3, id: 'dungeon_3' },
  { at: 4, id: 'dungeon_4' },
];

function readDungeonRecord() {
  try {
    if (typeof localStorage === 'undefined' || !localStorage) return null;
    const raw = localStorage.getItem(DUNGEON_RECORD_KEY);
    if (!raw) return null;
    const rec = JSON.parse(raw);
    return rec && typeof rec === 'object' ? rec : null;
  } catch {
    return null;
  }
}

/** 记一条叙事残响，并让 swordEcho 涨一格（封顶 6）。返回实际涨幅。 */
export function dungeonEcho(state, id) {
  const l = ensure(state);
  const key = String(id || '').trim().slice(0, 24);
  if (!key) return 0;
  const echoes = l.dungeon.echoes || (l.dungeon.echoes = []);
  const fresh = !echoes.includes(key);
  if (fresh) {
    echoes.push(key);
    if (echoes.length > 8) l.dungeon.echoes = echoes.slice(-8);
  }
  const before = l.swordEcho || 0;
  if (fresh) l.swordEcho = Math.min(6, before + 1);
  return (l.swordEcho || 0) - before;
}

/** 读这一世的伤；过了年限就当场清掉，返回 null。 */
export function injuryOf(state) {
  const l = ensure(state);
  if (!l.injury) return null;
  if (l.year > (l.injury.at || 0) + (l.injury.years || 0)) {
    l.injury = null;
    return null;
  }
  return l.injury;
}

/** 主动清伤（守剑人、丹药、长线收尾都走这里）。 */
export function healDungeonInjury(state) {
  const l = ensure(state);
  if (!l.injury) return false;
  l.injury = null;
  return true;
}

/** 留一句次年回声。到年份由 drawEvent 写进账本，只叙事，不动任何数值。 */
export function echoNext(state, text) {
  const l = ensure(state);
  const t = String(text || '').trim().slice(0, 120);
  if (!t) return;
  l.echoNext.push({ at: (Number(l.year) || 0) + 1, text: t });
  if (l.echoNext.length > 12) l.echoNext = l.echoNext.slice(-12);
}

function flushEchoNext(state) {
  const l = ensure(state);
  if (!l.echoNext.length) return;
  const due = l.echoNext.filter((x) => (Number(x.at) || 0) <= (Number(l.year) || 0));
  if (!due.length) return;
  l.echoNext = l.echoNext.filter((x) => (Number(x.at) || 0) > (Number(l.year) || 0));
  for (const x of due) log(state, 'omen', x.text);
}

/* 剑狱回声的中文名：只留这一张表，scenes 与命簿都从这里取，
   兜底也不再回落到英文 id。 */
export const DUNGEON_ECHO_NAMES = {
  dungeon_1: '一层的回声',
  dungeon_3: '三层的残式',
  dungeon_4: '四层的信物',
  keeper_1: '守剑人的一夜',
  keeper_2: '第二层的石壁',
  keeper_3: '剑鞘上的薄灰',
  dc_sword_a: '剑口的新痕',
  dc_sword_c: '手心的浅口',
  dc_sword_2a: '剑认了你',
  dc_wound_c: '温养过的剑伤',
  dc_wound_2a: '剑形疤',
  dc_mark_b: '灰里的剑字',
  dc_mark_2a: '旧碑上的划痕',
  sword_old: '卷刃的旧剑',
  sword_trail: '后山的石阶',
  sword_debt: '要还的一剑',
  dan_gate: '带进剑狱的丹方',
  fu_gate: '带进剑狱的符',
};
export function dungeonEchoName(id) {
  return DUNGEON_ECHO_NAMES[id] || '剑狱里的一点东西';
}

/** 回山结算：接收 lingxu.dungeon.last.v1。幂等；Node 模拟里没有 localStorage 就静默跳过。
 *  opts.cost 为真时，这一趟回山要花掉一年（只走一次，不按境界光阴翻倍）。
 *  返回 line / injury / cost / year / settle，UI 据此把代价与带回写成看得见的一行。 */
export function syncDungeon(state, opts = {}) {
  const l = ensure(state);
  const rec = readDungeonRecord();
  if (!rec) return null;
  const at = Math.max(0, Number(rec.at) || 0);
  const bornAt = Number(l.bornAt) || 0;
  if (!at || at < bornAt || at <= (l.dungeon.lastAt || 0)) return null;
  const stage = Math.max(0, Math.min(4, Math.round(Number(rec.stage) || 0)));
  const victory = rec.victory === true;
  // 回山要有代价：一进一出就是一年。先扣年份，再按新年份落伤与账。
  const cost = opts.cost === true ? 1 : 0;
  if (cost) spend(state, cost, true);
  const beforeEcho = l.swordEcho || 0;
  const fresh = [];
  l.dungeon.runs += 1;
  l.dungeon.lastAt = at;
  l.dungeon.deepest = Math.max(l.dungeon.deepest || 0, stage);
  l.dungeon.cleared = l.dungeon.cleared || victory;
  for (const step of DUNGEON_ECHO_STEPS) {
    if (stage < step.at || l.dungeon.echoes.includes(step.id)) continue;
    l.dungeon.echoes.push(step.id);
    fresh.push(step.id);
  }
  if (fresh.length) l.swordEcho = Math.min(6, beforeEcho + fresh.length);
  if (l.dungeon.echoes.length > 8) l.dungeon.echoes = l.dungeon.echoes.slice(-8);
  // 每一趟胜场都算数：剑意与下一关闭关的加成，是剑狱区别于另外两处的回礼。
  const beforeIntent = l.swordIntent || 0;
  let intentGain = 0;
  let secGain = 0;
  if (victory) {
    const want = 1 + Math.min(3, Math.floor(stage / 3));
    l.swordIntent = Math.min(30, beforeIntent + want);
    intentGain = l.swordIntent - beforeIntent;
    // 一层 1%，四层 4%。按「下一次闭关」结算，跑几趟叠几趟。
    // 每一世最多从剑狱拿 15%：后山那条路不扣年份，不封顶会被刷成无限闭关加成。
    const given = l.dungeon.secGiven || 0;
    secGain = Math.max(0, Math.min(0.04, 0.01 * Math.max(1, stage), 0.15 - given));
    if (secGain > 0) {
      l.dungeon.secGiven = given + secGain;
      l.secBonus = (l.secBonus || 0) + secGain;
    }
    l.injury = null;
  } else if (stage >= 1) {
    l.injury = {
      hpPenalty: Math.round((0.08 + Math.min(0.12, stage * 0.03)) * 100) / 100,
      years: 2 + Math.min(3, Math.floor(stage / 2)),
      at: Number(l.year) || 0,
    };
  }
  // 刚带回来的见闻，接下来两次抽卡给得勤一些；后山卡也用它做「刚回来」的判断。
  if (fresh.length) l.trialAt = Number(l.year) || 0;
  const echoGain = (l.swordEcho || 0) - beforeEcho;
  // 这里分开写：剑意是剑意，回声是回声。以前把回声也叫成「剑意」，面板上的数字对不上。
  const lootBits = [];
  if (intentGain > 0) lootBits.push(`剑意 +${intentGain}`);
  if (secGain > 0) lootBits.push(`下一关闭关 +${Math.round(secGain * 100)}%`);
  for (const id of fresh) lootBits.push(dungeonEchoName(id));
  const lootText = lootBits.join('、');
  const baseLine = victory
    ? `你从剑狱回来，门在身后合上。这一趟走到了第 ${stage} 层，有些东西留在了身上。`
    : `你从剑狱退回来，身上多了第 ${stage} 层的寒气。守剑人没拦你，也没送你。`;
  const line = log(state, victory ? 'deed' : 'omen',
    lootText ? `${baseLine}带回来的是${lootText}。` : baseLine);
  const injury = l.injury ? { ...l.injury } : null;
  const settle = {
    at, victory, stage, cost, year: Number(l.year) || 0,
    echoes: fresh.slice(),
    echoNames: fresh.map((id) => dungeonEchoName(id)),
    swordEcho: echoGain,
    intent: intentGain,
    sec: secGain,
    swordIntent: l.swordIntent || 0,
    injury, line: line ? line.text : '', kind: victory ? 'deed' : 'omen',
    deepest: l.dungeon.deepest,
  };
  // 命簿要能回看「上一次回山」：结算不只是一句 toast。
  l.dungeon.lastSettle = settle;
  return {
    runs: l.dungeon.runs,
    deepest: l.dungeon.deepest,
    cleared: l.dungeon.cleared,
    lastAt: at,
    echoes: fresh,
    echoNames: settle.echoNames,
    swordEcho: settle.swordEcho,
    intent: settle.intent,
    sec: settle.sec,
    swordIntent: settle.swordIntent,
    cost,
    year: settle.year,
    line: settle.line,
    injury,
    settle,
  };
}

export const SWORD_RANKS = [
  { at: 0, name: '无名' },
  { at: 2, name: '初窥' },
  { at: 5, name: '登堂' },
  { at: 9, name: '入室' },
  { at: 14, name: '问鼎' },
];

/** 剑阶：赢出来的。没剑的人，剑意再高也不算阶 */
export function swordRankOf(state) {
  const l = ensure(state);
  const wins = (l.battle && l.battle.wins) || 0;
  let n = 0;
  SWORD_RANKS.forEach((r, i) => { if (wins >= r.at) n = i; });
  if (!l.bag.sword && !l.swordIntent) n = 0;
  return { n, ...SWORD_RANKS[n], wins };
}

/** 演武场一场：胜、负、退。scenes 拿到 duel 的结果后走这里 */
export function duelSettle(state, outcome, foe = {}) {
  const l = ensure(state);
  spend(state, 1); // 演武场一场也要一年：不然赢了就能一直刷
  if (outcome === 'win') {
    l.battle.wins = (l.battle.wins || 0) + 1;
    const beforeIntent = l.swordIntent || 0;
    l.swordIntent = Math.min(30, beforeIntent + 1);
    const gotIntent = l.swordIntent - beforeIntent;
    const merit = gainMerit(state, 6);
    addLingshi(state, 3);
    log(state, 'deed', `演武场上，你赢了${foe.name || '一个同门'}。${gotIntent > 0 ? `剑意 +${gotIntent}。` : '剑意已满，这一场只算个响。'}`);
    return { ok: true, line: '你赢了。', rank: swordRankOf(state), merit, intent: gotIntent };
  }
  if (outcome === 'lose') {
    l.battle.losses = (l.battle.losses || 0) + 1;
    const wound = addWound(state, { name: '演武场留下的伤', years: 2, pen: 0.2, note: '肋骨还在疼。' });
    return { ok: false, line: '你输了。', wound, rank: swordRankOf(state) };
  }
  return { ok: false, line: '你收了剑，退了出来。', rank: swordRankOf(state) };
}

/* ============================== G-02 · 试炼·斗法 ==============================
 * 3–5 回合轻量卡牌斗法：攻 / 守 / 借势 / 用符 / 服丹 / 退。
 * 状态机在 duel_cards.js（纯函数）；这里负责从这一世的账里取人、落账、选对手。
 * 旧的人命斗法 duelSettle 保留不动，宗门大比等旧路径照旧能走。 */

function legacyDuelId(foe = {}) {
  const kind = String(foe.kind || '');
  const name = String(foe.name || '');
  if (kind === 'demon' || /心魔/.test(name)) return 'inner_demon';
  if (kind === 'bandit' || /劫|拦路|旧衣|山贼/.test(name)) return 'robber';
  if (kind === 'grudge' || /仇|讨债/.test(name)) return 'grudge_avenger';
  if (/同门|演武/.test(name)) return 'sect_mate';
  if (/守塔|塔下/.test(name)) return 'tower_keeper';
  if (/雷|劫云/.test(name)) return 'tribulation_guardian';
  if (/剑灵|剑冢/.test(name)) return 'sword_spirit';
  if (/守灵|后山|寻物/.test(name)) return 'realm_guardian';
  if (/狼/.test(name)) return 'mountain_wolf';
  if (/猿/.test(name)) return 'beast_ape';
  if (/骨|傀/.test(name)) return 'bone_puppet';
  return 'wandering_swordsman';
}

/** 取一个斗法对手：key 可以是对手 id、触发点（sword/grudge/road/realm/tribulation/demon/sect）、
 *  或 'legacy'（配合 opts.legacyFoe 把旧事件 / 旧账上的 foe 翻译成新对手）。 */
export function duelOpponentFor(state, key, opts = {}) {
  const l = ensure(state);
  let id = '';
  if (key && typeof key === 'object') {
    const base = { ...key };
    if (!base.id) base.id = 'custom';
    return base;
  }
  if (typeof key === 'string' && DUEL_BY_ID[key]) id = key;
  else if (key === 'legacy' && opts.legacyFoe) id = legacyDuelId(opts.legacyFoe);
  else if (typeof key === 'string' && DUEL_TRIGGER_POOLS[key]) {
    const pool = DUEL_TRIGGER_POOLS[key];
    const n = Math.max(0, Number(l.duel && l.duel.runs) || 0);
    id = pool[n % pool.length];
  } else {
    id = (opts.opponentId && DUEL_BY_ID[opts.opponentId]) ? opts.opponentId : 'sect_mate';
  }
  const base = { ...(DUEL_BY_ID[id] || DUEL_BY_ID.sect_mate) };
  if (opts.legacyFoe) {
    if (opts.legacyFoe.name) base.name = String(opts.legacyFoe.name);
    if (opts.legacyFoe.sub) base.sub = String(opts.legacyFoe.sub);
    const amount = Math.max(1, Number(opts.legacyFoe.amount) || 1);
    if (amount > 1) base.hp = Math.round(base.hp * Math.min(1.45, 1 + (amount - 1) * 0.15));
  }
  if (opts.name) base.name = String(opts.name);
  if (opts.sub) base.sub = String(opts.sub);
  return base;
}

/** 这一世此刻的斗法档案。scenes 会把 vitals 的 hp/hpMax 传进来；Node 里走同一套公式的近似值。 */
export function duelProfile(state, overrides = {}) {
  const l = ensure(state);
  const sp = state.spirit || {};
  const traits = Array.isArray(sp.traits) ? sp.traits : [];
  const rank = rankOf(state);
  const rankIdx = Math.max(0, RANKS.indexOf(rank));
  const hpMaxBase = Math.round(
    (Number(sp.gradeHp) || 100) + (Number(sp.purity) || 0) * 0.12
    + (traits.some((t) => t && t.id === 'tipo') ? 18 : 0)
    + (l.year < 20 ? 6 : 0)
    + ((l.artBonus && l.artBonus.hp) || 0) + (l.lineageHp || 0) + (l.relicHp || 0)
    + wayPassive(l).hp
  );
  const hpMax = Math.max(1, Math.round(Number(overrides.hpMax) || hpMaxBase));
  const hp = overrides.hp != null ? Number(overrides.hp) : (l.hp != null ? Number(l.hp) : hpMax);
  let pill = l.bag && l.bag.pill ? l.bag.pill : 0;
  for (const [k, v] of Object.entries(l.items || {})) if (k.startsWith('p_') && v > 0) pill += v;
  // G-03：丹道/制符做出来的有名字符（t_/c_）也能在斗法里烧，和无名符同层。
  let charm = (l.bag && l.bag.charm) || 0;
  for (const [k, v] of Object.entries(l.items || {})) {
    if (v > 0 && (/^(t_|c_)/.test(k) || k === 'x_goufu')) charm += v;
  }
  return {
    name: overrides.name || l.name || '无名',
    rankName: overrides.rankName || rank.name,
    hp: Math.max(1, Math.min(hpMax, Math.round(Number.isFinite(hp) ? hp : hpMax))),
    hpMax,
    dao: daoOf(state),
    swordIntent: l.swordIntent || 0,
    rankIdx,
    purity: Number(sp.purity) || 0,
    element: sp.element || 'metal',
    traits,
    qiyun: traits.some((t) => t && t.id === 'qiyun'),
    jiangu: traits.some((t) => t && t.id === 'jiangu'),
    fate: l.fateCard || '',
    charm,
    pill,
  };
}

/** 开一场斗法：返回 duel 状态对象（可交给 duelStep 走回合，最后交 duelSettleCard 落账）。 */
export function startDuel(state, keyOrDef, opts = {}) {
  const def = (keyOrDef && typeof keyOrDef === 'object')
    ? { ...keyOrDef }
    : duelOpponentFor(state, keyOrDef, opts);
  const profile = opts.profile || duelProfile(state, opts.profileOverrides || opts);
  const keyStr = typeof keyOrDef === 'string' ? keyOrDef : '';
  const trigger = opts.trigger
    || (keyStr && DUEL_TRIGGER_POOLS[keyStr] ? keyStr : '')
    || def.trigger || def.kind || 'manual';
  const useV2 = opts.mode === 'v2' || opts.v2 === true;
  const duel = useV2
    ? createDuelV2(profile, def, {
      trigger,
      title: opts.title,
      text: opts.text,
      opponentId: def.id,
    })
    : createCardDuel(profile, def, {
      trigger,
      title: opts.title,
      text: opts.text,
      maxRounds: opts.maxRounds,
      opponentId: def.id,
    });
  // G-05 命格：攻伐 / 暴击按命格改；把命格标在 duel 上，浮层与测试都看得见
  const badge = fates.duelBadge(state);
  if (badge) {
    const mul = fates.duelAtkMul(state);
    if (mul !== 1) duel.player.atk = Math.max(1, Math.round(duel.player.atk * mul));
    const crit = fates.duelCritAdd(state);
    if (crit) duel.player.critRate = Math.min(0.5, (duel.player.critRate || 0) + crit);
    duel.fate = badge;
  }
  return duel;
}

export const duelActions = (duel) => (duel && duel.v === 2 ? duelV2Actions(duel) : cardDuelActions(duel));
export const duelWinChance = (duel) => cardDuelWinChance(duel);
export const duelIntentView = (duel) => (duel && duel.v === 2 ? duelV2IntentView(duel) : cardDuelIntentView(duel));

/** 出一式。只改 duel 对象，不碰 state；符/丹的消耗记在 duel.player 上，收场时一次扣清。 */
export function duelStep(state, duel, actionId, opts = {}) {
  return duel && duel.v === 2
    ? duelV2Choose(duel, actionId, opts.rng || Math.random)
    : cardDuelChoose(duel, actionId, opts.rng || Math.random);
}

function consumeDuelResource(state, kind, n) {
  const l = ensure(state);
  let left = Math.max(0, Math.round(Number(n) || 0));
  let taken = 0;
  const ids = [];
  if (!left) return { taken: 0, ids };
  if (kind === 'charm') {
    while (left > 0 && (l.bag.charm || 0) > 0) {
      l.bag.charm -= 1;
      left -= 1;
      taken += 1;
    }
    // G-03：袋里的无名符烧完了，再烧做出来的有名字符（护身符 / 剑意符等）。
    while (left > 0) {
      const key = Object.keys(l.items || {}).find((k) => (/^(t_|c_)/.test(k) || k === 'x_goufu') && (l.items[k] || 0) > 0);
      if (!key) break;
      l.items[key] -= 1;
      if (l.items[key] <= 0) delete l.items[key];
      ids.push(key);
      taken += 1;
      left -= 1;
    }
    return { taken, ids };
  }
  if (kind === 'pill') {
    while (left > 0) {
      if ((l.bag.pill || 0) > 0) {
        l.bag.pill -= 1;
        taken += 1;
        left -= 1;
        continue;
      }
      const key = Object.keys(l.items || {}).find((k) => /^p_/.test(k) && (l.items[k] || 0) > 0);
      if (!key) break;
      l.items[key] -= 1;
      if (l.items[key] <= 0) delete l.items[key];
      ids.push(key);
      taken += 1;
      left -= 1;
    }
    return { taken, ids };
  }
  return { taken: 0, ids };
}

function applyDuelReward(state, def, meta, outcome) {
  const bits = [];
  const changed = { lingshi: 0, swordIntent: 0, merit: 0, wu: 0, karma: 0, tally: 0, tribBoost: 0, items: {} };
  if (outcome === 'win') {
    if (meta.embedded) {
      if (meta.skipIntent) return { bits, changed };
      const got = addIntent(state, meta.intent != null ? meta.intent : 1);
      if (got) { changed.swordIntent = got; bits.push(`剑意 +${got}`); }
      return { bits, changed };
    }
    const rw = { ...(def.reward || {}), ...(meta.reward || {}) };
    if (rw.lingshi) {
      const got = addLingshi(state, rw.lingshi);
      if (got) { changed.lingshi = got; bits.push(`灵石 +${got}`); }
    }
    if (rw.swordIntent) {
      const got = addIntent(state, rw.swordIntent);
      if (got) { changed.swordIntent = got; bits.push(`剑意 +${got}`); }
    }
    if (rw.merit) {
      const got = gainMerit(state, rw.merit);
      if (got) { changed.merit = got; bits.push(`道行 +${got}`); }
    }
    if (rw.wu) {
      const n = Math.round(Number(rw.wu) || 0);
      if (n) { ensure(state).wu += n; changed.wu = n; bits.push(`悟 +${n}`); }
    }
    if (rw.karma) {
      const l = ensure(state);
      const before = l.karma || 0;
      l.karma = Math.max(0, before + Math.round(rw.karma));
      const d = l.karma - before;
      if (d) { changed.karma = d; bits.push(`业 ${d > 0 ? '+' : ''}${d}`); }
    }
    if (rw.tally) {
      const l = ensure(state);
      const before = l.bag.tally || 0;
      addItem(state, 'tally', rw.tally);
      const d = (l.bag.tally || 0) - before;
      if (d) { changed.tally = d; bits.push(`信物 +${d}`); }
    }
    if (rw.tribBoost) {
      const got = addTribBoost(state, rw.tribBoost);
      if (got) { changed.tribBoost = got; bits.push(`引雷 +${Math.round(got * 100)}%`); }
    }
    if (rw.items) {
      const l = ensure(state);
      for (const [k, n] of Object.entries(rw.items)) {
        const before = l.bag[k] || 0;
        addItem(state, k, n);
        const d = (l.bag[k] || 0) - before;
        if (d) {
          changed.items[k] = d;
          bits.push(`${(ITEMS[k] && ITEMS[k].name) || k} +${d}`);
        }
      }
    }
  }
  return { bits, changed };
}

function applyDuelPenalty(state, def, meta, outcome, flags = {}) {
  const l = ensure(state);
  const bits = [];
  const out = { wound: null, yearsCost: 0 };
  if (meta.embedded) return { ...out, bits };
  if (outcome !== 'lose') return { ...out, bits };
  // G-05 福缘深厚：落败时有余地化险为夷（罚则全免）
  if (fates.fuyuanWard(state)) {
    bits.push('福缘化险');
    return { ...out, bits };
  }
  const pen = { ...(def.penalty || {}), ...(meta.penalty || {}) };
  if (pen.years) {
    const years = Math.max(0, Math.round(Number(pen.years) || 0) - fates.fleeYearCut(state));
    if (years > 0) {
      const before = l.year;
      spend(state, years, true);
      out.yearsCost += l.year - before;
    }
  }
  if (pen.wound) {
    // G-03：斗法里烧过一张护身符，就替你挡下这一记伤。
    if (!flags.warded) {
      out.wound = addWound(state, pen.wound);
      bits.push(`${out.wound.name}`);
    } else {
      bits.push('护身符挡下一记');
    }
  }
  if (pen.karma) {
    l.karma = (l.karma || 0) + Math.round(pen.karma);
    bits.push(`业 +${Math.round(pen.karma)}`);
  }
  if (pen.lingshi) {
    const got = addLingshi(state, -Math.abs(pen.lingshi));
    if (got < 0) bits.push(`灵石 ${got}`);
  }
  if (pen.ledger) {
    const id = `duel_${def.id || 'foe'}_${l.year}_${(l.duel.runs || 0) + 1}`;
    const row = ledgerAdd(state, {
      id,
      chain: 'duel',
      kind: pen.ledger.kind || 'grudge',
      who: pen.ledger.who || null,
      name: pen.ledger.name || def.name || '对手',
      amount: pen.ledger.amount || 1,
      due: l.year + (pen.ledger.years || 6),
      scene: 'any',
      note: pen.ledger.note || '',
    });
    if (row) bits.push('账本多了一笔');
  }
  return { ...out, bits };
}

/** 收场落账：资源消耗、胜/负/退的赏罚、战绩与剑意。同一场只结一次。 */
export function duelSettleCard(state, duel, meta = {}) {
  if (!duel) return { ok: false, error: '没有这一场斗法。' };
  if (duel._settled && duel._settleResult) return duel._settleResult;
  const l = ensure(state);
  const outcome = meta.outcome || duel.over || 'flee';
  const def = DUEL_BY_ID[duel.foe && duel.foe.id] || {};
  const trigger = meta.trigger || duel.trigger || def.trigger || 'manual';
  const bits = [];

  const charmTake = consumeDuelResource(state, 'charm', duel.player.charmUsed);
  const pillTake = consumeDuelResource(state, 'pill', duel.player.pillUsed);
  const charmUsed = charmTake.taken;
  const pillUsed = pillTake.taken;
  if (charmUsed) bits.push(`符 −${charmUsed}`);
  if (pillUsed) bits.push(`丹 −${pillUsed}`);

  if (!l.duel || typeof l.duel !== 'object') {
    l.duel = { runs: 0, wins: 0, losses: 0, fled: 0, lastAt: 0, lastFoe: '', seen: {} };
  }
  l.duel.runs = (l.duel.runs || 0) + 1;
  l.duel.lastAt = l.year;
  l.duel.lastFoe = (duel.foe && duel.foe.name) || def.name || '对手';
  const foeId = (duel.foe && duel.foe.id) || 'foe';
  l.duel.seen = l.duel.seen && typeof l.duel.seen === 'object' ? l.duel.seen : {};
  l.duel.seen[foeId] = (l.duel.seen[foeId] || 0) + 1;
  if (outcome === 'win') {
    l.duel.wins = (l.duel.wins || 0) + 1;
    l.battle.wins = (l.battle.wins || 0) + 1;
  } else if (outcome === 'lose') {
    l.duel.losses = (l.duel.losses || 0) + 1;
    l.battle.losses = (l.battle.losses || 0) + 1;
  } else {
    l.duel.fled = (l.duel.fled || 0) + 1;
  }

  const costYears = Math.max(0, Math.round(Number(meta.costYears) || 0));
  let costSpent = 0;
  if (costYears) {
    const before = l.year;
    spend(state, costYears, true);
    costSpent = l.year - before;
  }

  const reward = applyDuelReward(state, def, meta, outcome);
  const warded = outcome === 'lose' && charmTake.ids.includes('t_hushen');
  const penalty = applyDuelPenalty(state, def, meta, outcome, { warded });
  bits.push(...penalty.bits);
  bits.push(...reward.bits);
  // G-03：剑意符 / 剑意丹在斗法里烧掉，余下一分剑意。
  if (charmTake.ids.includes('t_jianyi') || pillTake.ids.includes('p_jianyi')) {
    const gotIntent = addIntent(state, 1);
    if (gotIntent) bits.push(`剑意 +${gotIntent}`);
  }
  // G-05 天煞孤星：无同行者时，独力赢下这一场另得一分剑意
  if (outcome === 'win' && l.fateCard === 'tiansha' && !fates.hasParty(state)) {
    const gotIntent = addIntent(state, 1);
    if (gotIntent) bits.push(`孤星 · 剑意 +${gotIntent}`);
  }
  if (penalty.yearsCost) bits.unshift(`寿元 -${penalty.yearsCost} 年`);
  if (costSpent) bits.push(`寿元 -${costSpent} 年`);

  if (outcome === 'flee' && !meta.embedded) {
    const rawFc = Math.max(0, Math.round(Number(meta.fleeCost != null ? meta.fleeCost : def.fleeCost) || 0));
    const fc = Math.max(0, rawFc - fates.fleeYearCut(state));
    if (fc) {
      const before = l.year;
      spend(state, fc, true);
      const spent = l.year - before;
      if (spent) bits.push(`寿元 -${spent} 年`);
    }
  }

  const foeName = (duel.foe && duel.foe.name) || def.name || '对手';
  const line = outcome === 'win'
    ? (meta.winLine || def.winLine || `你赢了${foeName}。`)
    : outcome === 'lose'
      ? (meta.loseLine || def.loseLine || `你输给了${foeName}。`)
      : (meta.fleeLine || def.fleeLine || `你从${foeName}面前退开。`);
  if (!meta.embedded && !meta.silent) {
    const text = `${line}${bits.length ? `（${bits.join('，')}）` : ''}`;
    log(state, outcome === 'win' ? 'deed' : 'omen', text);
  }
  const result = {
    ok: true, outcome, trigger, line, bits,
    opponent: { id: def.id || foeId, name: foeName },
    yearsCost: penalty.yearsCost + costSpent,
    wound: penalty.wound,
    changed: reward.changed,
    charmUsed, pillUsed,
  };
  duel._settled = true;
  duel._settleResult = result;
  return result;
}

/** 年度行动里的斗法触发：先看这一项行动有没有专属场合，没到专属场合就按「十年一问」的节拍补。
 *  返回 { trigger, opponentId, title, text }，由 UI 在行动结算后打开斗法；不直接改档。
 *  opts.mode === 'v2' 时走斗法 2.0 口径：首世 17–19 岁可遇（旧默认路径不变）。 */
export function duelOfferForAction(state, actionId, optionId = '', opts = {}) {
  const v2 = opts.mode === 'v2' || opts.v2 === true;
  const l = ensure(state);
  if (l.year < (v2 ? 17 : 19)) return null;
  const last = Number(l.duel && l.duel.lastAt) || 0;
  if (last && l.year - last < 4) return null;
  const first = !l.duel || !(l.duel.runs > 0);
  const cadence = first ? l.year >= (v2 ? 17 : 20) : l.year - last >= 10;
  const make = (trigger, opponentId, title, text) => {
    const def = duelOpponentFor(state, opponentId);
    const tt = DUEL_TRIGGER_TEXT[trigger] || {};
    return {
      trigger,
      opponentId: def.id,
      name: def.name,
      title: title || tt.title || def.name,
      text: text || tt.text || def.taunt || '',
      ...(v2 ? { mode: 'v2' } : {}),
    };
  };
  const roll = (chance) => cadence || Math.random() < chance;
  // I-03：强行破境攒下的心魔会自己找上来。次数越多，越容易在闭关时撞见。
  if (actionId === 'seclude' && (l.heartDemon || 0) > 0 && roll(Math.min(0.45, 0.12 + (l.heartDemon || 0) * 0.08))) {
    return make('demon', 'inner_demon', '闭关 · 心魔找上来', '洞里很静。你数息数到一半，听见另一个你也数了一声。');
  }
  if (actionId === 'explore' && optionId === 'sword_drill' && roll(0.35)) {
    return make('sword', 'sword_spirit', '剑冢试剑', '你在剑冢练到日落，碑后有人把剑横过来。');
  }
  if (actionId === 'explore' && optionId === 'herb' && roll(0.15)) {
    return make('realm', 'beast_ape', '后山 · 雾里有人', '雾里滚下一块石头，跟着是一双眼睛。');
  }
  if (actionId === 'travel' && roll(0.18)) {
    return make('road', 'robber', '山道 · 拦路', '山道窄处，前面那个蹲下系鞋带，后面那个停在你半步之外。');
  }
  if (actionId === 'work' && optionId === 'watch' && roll(0.15)) {
    return make('grudge', 'bounty_hunter', '守夜 · 来了人', '天还没亮，门外有人踩着干枝走近。');
  }
  if (!cadence) return null;
  if (actionId === 'seclude') {
    return l.karma >= 2
      ? make('demon', 'inner_demon', '闭关 · 心里有人说话', '洞里很静，静到能听见另一个你在数息。')
      : make('sect', 'sect_mate', '洞府外 · 有人递剑', '有人在你洞府外等了半晌，剑横在膝上。');
  }
  if (actionId === 'visit') return make('sect', 'sect_mate', '有人递来一柄木剑', '话说到一半，来人把木剑搁在桌上。');
  if (actionId === 'work') {
    return make('grudge', l.karma >= 1 ? 'bounty_hunter' : 'robber', '差事里出了岔子', '活计干到一半，来了个不在名册上的人。');
  }
  if (actionId === 'explore') {
    return l.bag.sword
      ? make('sword', 'sword_spirit', '剑冢试剑', '碑后有人把剑横过来。')
      : make('realm', 'realm_guardian', '后山寻物', '石室里，有东西守着那件信物。');
  }
  if (actionId === 'rest') {
    return l.karma >= 2
      ? make('demon', 'inner_demon', '静养 · 心魔', '你闭上眼。影子里有人睁开了眼。')
      : make('sect', 'mirror_self', '旧路 · 镜中人', '你照着水，镜里的人比你慢半拍。');
  }
  if (actionId === 'travel') return make('road', 'robber', '山道 · 拦路', '山道窄处，有人堵在前面。');
  return make('sect', 'sect_mate', '有人来试剑', '来人把剑横在身前：“点到为止。”');
}

/* ============================== 丹途买卖 ==============================
 * 炼出来的丹不是只能自己吃。山下有人收，但成色越好，贩子越爱挑刺。
 */
export function pillStock(state) {
  const l = ensure(state);
  let n = l.bag.pill || 0;
  for (const [id, v] of Object.entries(l.items || {})) {
    if (id.startsWith('p_') && v > 0) n += v;
  }
  return n;
}

export const bestPillQuality = (state) => pillQualityOf(state) || '中品';

const PILL_PRICE = { 下品: 5, 中品: 8, 上品: 13, 极品: 22 };

/** 有没有「丹道」权限：G-03 新法（炼过丹/丹线开过炉）或旧师承丹途都算。
 *  老档的 l.craft.paths.dan 原样保留，新玩家不拜师也能走 G-03 卖丹。 */
export function hasDanAccess(state) {
  const l = ensure(state);
  if (l.craft && l.craft.paths && l.craft.paths.dan) return true;
  const a = l.alchemy;
  return !!(a && ((a.byLine && (a.byLine.dan || 0) > 0) || (a.crafts || 0) > 0));
}

/** 这一趟能卖几颗：丹道熟手（旧师承或 G-03 搓过 4 炉）一次能出手两颗，其余一颗。
 *  牌面「卖 N 颗」和真正卖掉的颗数都从这一个数来，别各算一套。 */
export function sellPillCount(state) {
  const l = ensure(state);
  const stock = pillStock(state);
  if (!stock || !hasDanAccess(state)) return 0;
  const legacyTries = (l.craft && l.craft.tries && l.craft.tries.dan) || 0;
  const g03Tries = (l.alchemy && l.alchemy.byLine && l.alchemy.byLine.dan) || 0;
  const tries = legacyTries + g03Tries;
  return Math.min(stock, tries >= 4 ? 2 : 1);
}

export function sellPills(state) {
  const l = ensure(state);
  const q = bestPillQuality(state);
  const n = sellPillCount(state);
  if (!n) return { ok: false, why: '手上没有丹可卖。' };
  // 先扣无名丹，再扣有名字的丹：卖的时候不分瓶装
  let left = n;
  const fromBag = Math.min(left, l.bag.pill || 0);
  if (fromBag) { l.bag.pill -= fromBag; left -= fromBag; }
  for (const id of Object.keys(l.items || {})) {
    if (left <= 0) break;
    if (!id.startsWith('p_')) continue;
    const take = Math.min(left, l.items[id] || 0);
    if (take) {
      l.items[id] -= take;
      left -= take;
      if (l.items[id] <= 0) delete l.items[id];
    }
  }
  const ask = (PILL_PRICE[q] || 8) * n;
  const haggled = Math.random() < 0.22;
  const before = l.lingshi || 0;
  addLingshi(state, haggled ? Math.max(2, Math.round(ask * 0.6)) : ask);
  const got = (l.lingshi || 0) - before;
  log(state, 'deed', haggled
    ? `你把 ${n} 颗${q}丹卖给山下。贩子挑了半天刺，只肯给 ${got} 枚灵石。`
    : `你把 ${n} 颗${q}丹卖给山下，得了 ${got} 枚灵石。`);
  return { ok: true, n, quality: q, got, haggled };
}

/* ============================== 四章 ============================== */
function craftTierOf(state, p) {
  const l = ensure(state);
  const c = l.craft || {};
  const paths = c.paths || {};
  if (p ? !paths[p] : !Object.keys(paths).length) return 0;
  const tries = p
    ? (c.tries && c.tries[p]) || 0
    : Math.max(0, ...Object.values(c.tries || {}));
  return tries >= 9 ? 3 : tries >= 4 ? 2 : 1;
}

export function chapterIndex(state) {
  const ri = realmIndex(state);
  // 第 1 章在练气，第 2 章在筑基……第 4 章在元婴；化神之后停在井口
  return Math.max(0, Math.min(CHAPTERS.length - 1, ri));
}

/** 这一章该做成什么。文案在 data_chapters.js，判定在这里。 */
export function chapterGoalMet(state, n = chapterIndex(state)) {
  const l = ensure(state);
  if (n === 0) {
    return (l.dsl && (l.dsl.done || 0) >= 1) || craftTierOf(state) >= 1;
  }
  if (n === 1) {
    return (l.dsl && (l.dsl.done || 0) >= 2) || (l.trial || 0) > 0 || craftTierOf(state) >= 2;
  }
  if (n === 2) {
    return swordRankOf(state).n >= 2 || craftTierOf(state, 'dan') >= 3
      || Object.keys(l.ledgerDone || {}).length >= 2;
  }
  const clean = (l.ledger || []).length === 0 && (l.mind || []).length === 0;
  return clean || daoOf(state) >= 560;
}

/* 做成一章，返回的是一组「真正到手的」增减量——不是 data 里写的那串。
   道行到顶、剑意封顶时，账上不该还刻着全额奖励。 */
function grantChapter(state, i) {
  const l = ensure(state);
  const c = l.chapter;
  if (c.done[i]) return null;
  c.done[i] = l.year;
  const got = {};
  if (i === 0) { got.merit = gainMerit(state, 12); got.wu = 1; l.wu += 1; }
  else if (i === 1) { got.merit = gainMerit(state, 24); got.lingshi = addLingshi(state, 8); }
  else if (i === 2) {
    const before = l.swordIntent || 0;
    l.swordIntent = Math.min(30, before + 3);
    got.intent = l.swordIntent - before;
    got.lingshi = addLingshi(state, 16);
  }
  else { got.merit = gainMerit(state, 40); got.wu = 2; l.wu += 2; }
  return got;
}

/* 把 grantChapter 的实际结果写成一行：哪一项真加了才写哪一项。 */
function rewardText(got = {}) {
  const bits = [];
  if (got.merit) bits.push(`道行 +${got.merit}`);
  if (got.wu) bits.push(`悟 +${got.wu}`);
  if (got.intent) bits.push(`剑意 +${got.intent}`);
  if (got.lingshi) bits.push(`灵石 +${got.lingshi}`);
  return bits.join(' · ');
}

function missChapter(state, i) {
  const l = ensure(state);
  const c = l.chapter;
  if (c.missed[i]) return false;
  c.missed[i] = l.year;
  if (i === 0) addLingshi(state, -4);
  else if (i === 1) gainMerit(state, -10);
  else if (i === 2) addLingshi(state, -12);
  else gainMerit(state, -20);
  return true;
}

/** 章节结算：同章里做成了立刻记；换章时把没做成的代价收掉。 */
export function chapterTick(state) {
  const l = ensure(state);
  const out = [];
  const n = chapterIndex(state);
  const c = l.chapter;
  if (n > (c.n || 0)) {
    for (let i = c.n || 0; i < n; i++) {
      const judged = c.done[i] || chapterGoalMet(state, i);
      if (judged) {
        const fresh = grantChapter(state, i);
        if (fresh) {
          log(state, 'deed', `第${i + 1}章过去了。${chapterLine(i, true)}`);
          out.push(`第${i + 1}章过去了：${CHAPTERS[i].done}`);
        }
      } else if (missChapter(state, i)) {
        log(state, 'omen', `第${i + 1}章过去了。${chapterLine(i, false)}`);
        out.push(`第${i + 1}章过去了：${CHAPTERS[i].missed}`);
      }
    }
    c.n = n;
    c.since = l.year;
    log(state, 'omen', `第${n + 1}章 · ${CHAPTERS[n].name}。${CHAPTERS[n].enter}`);
    out.push(`${CHAPTERS[n].name}：${CHAPTERS[n].enter}`);
  }
  // 先判条件再结算：grantChapter 现在返回的是实际到手的量，不能再当布尔值顺手用
  const fresh = (!c.done[n] && !c.missed[n] && chapterGoalMet(state, n)) ? grantChapter(state, n) : null;
  if (fresh) {
    const ch = CHAPTERS[n];
    const rw = rewardText(fresh);
    log(state, 'deed', `你在「${ch.name}」这一章该做的事，做成了。${rw ? `（${rw}）` : ''}`);
    out.push(`「${ch.name}」做成了：${ch.goalShort}`);
  }
  return out;
}

export function chapterInfo(state) {
  const l = ensure(state);
  const n = chapterIndex(state);
  const c = l.chapter;
  return {
    n,
    ...CHAPTERS[n],
    done: !!c.done[n] || (chapterGoalMet(state, n) && !c.missed[n]),
    missed: !!c.missed[n],
    reached: Object.keys(c.done || {}).length,
    lost: Object.keys(c.missed || {}).length,
  };
}

/* 每一章的签名场景：到了这一岁，它就一定摆在面前，一世只来一次。
 * 只按岁数，不按境界——练气一世也有八十年，四幕该在他身上走完。
 * 选完记的账，几十年后由 ledgerEventFor 拿回来（data_ledger 的 coal/rub/boy/tea）。 */
export function chapterCardFor(state) {
  const l = ensure(state);
  if (!Array.isArray(CHAPTER_CARDS) || !CHAPTER_CARDS.length) return null;
  const card = CHAPTER_CARDS.find((c) =>
    !l.seen[c.id] &&
    (!c.minYear || l.year >= c.minYear) &&
    (!c.cond || c.cond(state))
  );
  if (!card) return null;
  l.seenYear = l.seenYear || {};
  l.seenCount = l.seenCount || {};
  l.seen[card.id] = 1;
  l.seenYear[card.id] = l.year;
  l.seenCount[card.id] = (l.seenCount[card.id] || 0) + 1;
  l.evCount += 1;
  l.lastEv = l.year;
  return card;
}

/* 换章卡：跨到新的一章时，给一整屏。
 * 不是奖励，是让玩家知道「刚才那一章过去了，这一章该做什么」——
 * 章节原来只在侧栏里静静躺着，换章那一刻反而什么也不说。
 * 章号大字由 scenes.js 按 chapterIntro 渲染，这里只负责把话写清楚。
 * 一世每章一次；按 Esc 关掉，scenes 会把 introSeen 撤回来，下一次还会遇见。 */
export function chapterIntroCardFor(state) {
  const l = ensure(state);
  const c = l.chapter;
  const n = chapterIndex(state);
  // 抽卡可能发生在章节结算之前（渡劫直接破境，中间没有 spend）：
  // 先把上一章结掉，判语才不是一句空话。
  if ((c.n || 0) < n) {
    try { chapterTick(state); } catch (err) { console.warn('chapterTick failed', err); }
  }
  if (n <= 0) return null;
  c.introSeen = c.introSeen || {};
  if (c.introSeen[n]) return null;
  const ch = CHAPTERS[n];
  if (!ch) return null;
  c.introSeen[n] = 1;

  const id = `chintro_${n}`;
  l.seen[id] = 1;
  l.evCount += 1;
  l.lastEv = l.year;

  const prev = n - 1;
  const p = CHAPTERS[prev];
  const isDone = !!c.done[prev];
  const isMissed = !!c.missed[prev];
  const verdict = isDone
    ? `上一章「${p.name}」——做成了。${p.done}`
    : isMissed
      ? `上一章「${p.name}」——错过了。${p.missed}`
      : `「${p.name}」这一章，你没有停，走到了这里。`;
  const tally = `已过 ${n} 章 · 做成 ${Object.keys(c.done || {}).length} · 错过 ${Object.keys(c.missed || {}).length}`;
  const stake = [
    ch.reward ? `做成：${ch.reward}` : '',
    ch.cost ? `错过：${ch.cost}` : '',
  ].filter(Boolean).join('　·　');

  return {
    id, once: true, sig: true, noVoice: true,
    chapterIntro: n + 1,
    scene: ch.scene || 'map',
    kicker: `第${'一二三四'[n]}章 · ${ch.span}`,
    title: ch.name,
    body: `${verdict}<br><br>${ch.enter}<br><br><span style="opacity:.78">这一章，做成一件事就够：${ch.goal}。</span>`
      + (stake ? `<br><span style="opacity:.48">${stake}</span>` : '')
      + `<br><span style="opacity:.32;font-size:12px;letter-spacing:.08em">${tally}</span>`,
    opts: [{ t: '走进这一章', res: '你迈过这道门槛。这一章的路，从今年算起。' }],
  };
}

/* ============================== 周砚 ============================== */
function makeRival() {
  return {
    id: RIVAL_ID, name: RIVAL_DEF.name,
    age: START_YEAR, span: 66 + Math.floor(Math.random() * 18),
    bond: 0, met: 0, wins: 0, losses: 0, dead: false, stage: 0,
    power: 18, last: '', lastYear: -99, leftYear: -1,
  };
}

export function rivalDefOf(state) {
  const l = ensure(state);
  const r = l.rival || makeRival();
  const bio = (RIVAL_DEF.bio || []).map((b) => (
    r.dead && b.at >= 60 ? { ...b, text: '他走了。剑留在剑冢，没人去拔。' } : b
  ));
  return { ...RIVAL_DEF, title: r.dead ? '已不在山上' : RIVAL_DEF.title, bio };
}

/** 每年走一格：他会老、会练、会走在前面，也会死。 */
export function rivalTick(state) {
  const l = ensure(state);
  const r = l.rival;
  if (!r) return [];
  const out = [];
  r.age = (r.age || START_YEAR) + 1;
  if (r.dead) return out;
  r.power = (r.power || 18) + 1 + chapterIndex(state);
  if (r.age >= r.span) {
    r.dead = true;
    r.leftYear = l.year;
    // 走得近的人，最后会留下点什么。不是数值奖励，是这一世真的拿得到的东西。
    const favor = (personOf(state, RIVAL_ID).favor || 0);
    if (r.met && favor >= 40) {
      r.last = `${r.name}没能走到最后。临了，他把剑留给了你。`;
      if (!l.keepsakes.zy_sword) {
        l.keepsakes.zy_sword = {
          name: '周砚的剑',
          desc: '剑鞘磨得发亮，握柄上缠的布还是旧的。你把它挂在床头，没再拔过。',
          year: l.year,
          from: r.name,
        };
        l.swordIntent = Math.min(30, (l.swordIntent || 0) + 2);
      }
      log(state, 'bond', r.last, RIVAL_ID);
    } else {
      r.last = RIVAL_DEF.deadLine;
      log(state, 'omen', r.last, RIVAL_ID);
    }
    out.push(r.last);
    return out;
  }
  if (r.met && l.year - (r.lastYear || -99) >= 4) {
    r.lastYear = l.year;
    const ahead = daoOf(state) >= r.power;
    const line = ahead
      ? `${r.name}还在山上练剑。你听说他又赢了一场。`
      : `${r.name}走到你前面去了。剑冢里有人开始拿他跟你比。`;
    r.last = line;
    l.clues = Array.isArray(l.clues) ? l.clues : [];
    l.clues.unshift(`第 ${l.year} 年 · ${line}`);
    if (l.clues.length > 12) l.clues.length = 12;
    if (Math.random() < 0.5) {
      log(state, 'omen', line, RIVAL_ID);
      out.push(line);
    }
  }
  return out;
}

/* 大限墓志铭池：一世取一条，接在路线判语后面。
 * 只写这一世留下来的东西，不给下一世加任何数值。 */
export const EPITAPH_POOL = [
  '他这辈子没做成什么大事，欠的几笔账倒是都还了。',
  '山下有人记得他，名字未必记得住。',
  '他走的这天，山门照开，石阶照扫。',
  '他留下的东西不多：一柄旧剑，几页没写完的字。',
  '有人说他倔，他不认；后来想想，也就认了。',
  '他答应过的事，做成的少，忘掉的更少。',
  '他手艺不算好，倒能把话听完。',
  '他没能走到山顶，半山腰的雾他倒是看熟了。',
  '他的名字在碑上排得靠下，刻得却深。',
  '他死前没留话，屋里灶还是温的。',
  '争，他没学会。等，他学会了。',
  '有人来送他，站了一会儿，走了。这就够了。',
  '他把剑留在了山上，把名字带走了。',
  '他这辈子最远走到哪儿，没人问过，他也没说过。',
  '他走后，屋里那盏灯还亮了两天。',
  '他不喜欢欠人情，最后欠下的，都是人情。',
  '这一世没过够。可也不算白过。',
  '他起先想当个好人，后来只想当个说话算数的人。',
  '山上的碑多，他的名字算小的那块。',
  '他没看过海。别的，都还行。',
];

/** 结局页那几句：这一世把哪条路走到了头 */
export function pathEpitaph(state) {
  const l = ensure(state);
  const bits = [];
  // 路线判语放最前：结局页只截前两句，它是这一世最该被看见的一句。
  const we = wayEpitaph(state);
  if (we.length) bits.push(we[0]);
  // 大限墓志铭：20 条里按年份取一条，保证每条世都会换。
  bits.push(EPITAPH_POOL[(Number(l.year) || 0) % EPITAPH_POOL.length]);
  // 出身第二：来处和去处，是这一世最该并排站着的两句话。
  const oi = originInfo(state);
  if (oi && oi.epitaph) bits.push(oi.epitaph);
  const dan = craftTierOf(state, 'dan');
  if (dan >= 3) bits.push('丹炉守到了头：这一世你炼坏的炉子，比炼成的多。');
  else if (dan >= 2) bits.push('你这一世会开炉，也会看火。');
  const sr = swordRankOf(state);
  if (sr.n >= 3) bits.push(`剑练到「${sr.name}」。后来有人说，剑冢那块石头是被你磨薄的。`);
  else if (sr.n >= 1) bits.push(`你这一世在剑上走到了「${sr.name}」。`);
  const b = l.battle || {};
  if ((b.wins || 0) >= 3) bits.push(`后山那几场，你赢了 ${b.wins} 回。`);
  const dn = Object.keys((l.chapter && l.chapter.done) || {}).length;
  if (dn >= 3) bits.push(`四章里，你走完了 ${dn} 章该走的路。`);
  return bits;
}

/** 路线判语：签名卡做过，才说这一句；指标到了，说重的那一句。
 *  条件不改结局 key，只改结局页的最后一行——六种结局仍然由你做的事决定。 */
export function wayEpitaph(state) {
  const l = ensure(state);
  const f = (l.story && l.story.flags) || {};
  const done = (k) => Number(f[k]) > 0;
  if (l.way === 'sword' && done('w_sig_sword')) {
    return [(l.swordIntent || 0) >= 24
      ? '剑上的路你走到了头：最后一柄剑没有名字，握在你手里时也没有。'
      : '你在剑冢最里面停过一步，没有拔那柄剑。停那一步，也算一种剑。'];
  }
  if (l.way === 'dan' && done('w_sig_dan')) {
    return [craftTierOf(state, 'dan') >= 3
      ? '你把最后一炉留给了自己：炉火熄的时候，满山都是药味。'
      : '你这一世一直会看火，却没把自己投进最后一炉。'];
  }
  if (l.way === 'fu' && done('w_sig_fu')) {
    return [(l.tribBoost || 0) >= 0.06
      ? '你画完了那道符。后来那道雷落在纸上，纸没烧，人也没散。'
      : '你画到最后一笔，还是收了手。那张符一直在袖子里，空着。'];
  }
  if (l.way === 'body' && done('w_sig_body')) {
    return [(l.span || 0) - l.year >= 30
      ? '你把骨头拆开又接上。后来山门里有人说，你的背影比从前直。'
      : '你把骨头拆开又接上，接得不太好。走路时偶尔还会响。'];
  }
  return [];
}

/* ------------------------------- 事件卡 ------------------------------- */
/* opts 里 fx 直接改 state；scenes.js 负责 save + syncHud */
const ANY = 'any';

export const EVENTS = [
  {
    id: 'e_letter',
    once: true,
    scenes: ['gate', 'map'],
    title: '一封退信',
    body: '山门外递进来一封信。字是你自己的笔迹，落款比今天晚十年。信封边角磨毛了，封口没有火漆，只压着一道折痕，纸面有些潮。山门外的风把信吹得抖了一下，你捏住纸角，指腹沾了点墨。信封背面写着山门的字样，笔划很重，划透了两层纸。封口折痕里夹着半粒干沙，抖落了一颗。送信的人早就走了，山门外只剩一串往山下去的脚印。你低头看了看自己的鞋，鞋尖上沾着一样的湿泥。',
    opts: [
      { t: '拆开', res: '信上只有四个字：别上那座台。你把纸折回去又展开，指头有点抖——这字迹你认得，是你自己的。你把信纸对着光又照了一遍，纸背透出四个字的反影。', fx: (s) => {
        ensure(s).wu += 2;
        karma(s, 1);
        ensure(s).story.flags.letter_platform = ensure(s).year;
        log(s, 'omen', '你收到一封落款在十年后的信。上面写着：别上那座台。');
      } },
      { t: '烧了', res: '信烧得很快。灰里最后一点字也灭了。你没有再看第二眼——有些话知道了，就再也放不下。灰被风卷到台阶下，你抬脚踩住，碾进泥里。', fx: (s) => {
        ensure(s).wu += 1;
        log(s, 'deed', '你把一封来路不明的信烧了。');
      } },
    ],
  },
  {
    id: 'e_door',
    scenes: ['forest'],
    title: '雾里的敲门声',
    body: '雾里传来三下敲门声。你数了数，前后三十步没有人。雾贴着脚面，门前石阶上有几粒湿泥，你的袖口被风灌得鼓了一下。四下静得只听见自己喘气。',
    opts: [
      { t: '应一声', res: '你说：谁。雾散了一线，地上多了一株药。', fx: (s) => { addItem(s, 'herb', 1); karma(s, 1); log(s, 'omen', '第三下敲门声，你应了。雾里没有人，只留下一株药。'); } },
      { t: '不出声', res: '你站着没动。门声自己停了。', fx: (s) => log(s, 'omen', '你听见三下敲门声，没有应。雾里安静下来。') },
      { t: '追进雾里（−1 年）', res: '你跟到林深处，什么都没追上，只在一棵树下坐到天亮。回来时，脚下比去时稳。', fx: (s) => { spend(s, 1); ensure(s).wu += 1; log(s, 'deed', '雾里有人敲门。你追进林子，坐到天亮。'); } },
    ],
  },
  {
    id: 'e_charm',
    scenes: [ANY],
    title: '山道上的符',
    body: '山道上坐着个卖符的人，符纸发黄，看不清上头画的是什么。他说：一张，三株药。卖符人的指甲缝里全是黄纸屑，摊边压着一块裂了角的青石。他把符纸翻过来，背面角落画着个小记号，墨还没干透。摊边放着一只装药的旧布袋，袋口敞开，里头只有零星几株草根。他脚上的草鞋断了一根带子，用麻绳又续了一截。他把摊上的符纸一张张翻过来看，翻到第三张才停下来。',
    cond: (s) => hasItem(s, 'herb', 3),
    opts: [
      { t: '换一张（−3 药）', res: '他把符卷起来递给你，没有抬头。你接过符，纸角还沾着他指头的墨。', fx: (s) => { takeItem(s, 'herb', 3); addItem(s, 'charm', 1); log(s, 'deed', '你用三株药，换了一张来路不明的符。'); } },
      { t: '不换', res: '你走过去了。他也没有再喊。身后传来他翻动符纸的响声，翻了很久。', fx: (s) => log(s, 'deed', '你从卖符的人身边走过去，一句话没说。') },
    ],
  },
  {
    id: 'e_crane',
    scenes: [ANY],
    title: '白鹤',
    body: '一只白鹤落在你窗外，站了很久，看你。它一条腿蜷在腹下，羽毛边沿沾着泥点，眼睛黑亮，一动不动。窗台上留着几粒细小的爪印，风一过，翎羽颤了一下。它的影子落在台面上，跟着日头挪了半尺。屋里桌上的药碗还温着，药面结了一层薄皮，它偏头往碗里看了一眼。台角还放着一只倒扣的粗瓷碟，碟底积着昨夜的雨水。',
    opts: [
      { t: '给它一颗丹', cond: (s) => pillQualityOf(s) !== null, res: '它衔起丹飞走了。三天后，你在枕边发现一根翎羽。翎羽根部沾着一点湿泥，放在桌上，羽尖朝里。', fx: (s) => {
        const q = pillQualityOf(s);
        // 先吃高阶丹（tier3→tier2→tier1→无名）
        let tier = pillTierOf(consumeBestPill(s));
        const ladder = ['下品','中品','上品','极品'];
        const qi = ladder.indexOf(q);
        const baseRes = `它衔起丹飞走了。三天后，你在枕边发现一根翎羽${q !== '中品' ? `（${q}）` : ''}。`;
        addItem(s, 'jade', 1);
        log(s, 'bond', '一只白鹤衔走了你一颗丹。你留了一根翎羽。');
        // 丹越好，回报越多
        if (qi >= 2) { addItem(s, 'herb', 2); log(s, 'omen', '翎羽旁多了两株药。'); }
        if (qi >= 3) { addItem(s, 'tally', 1); log(s, 'omen', '翎羽旁多了一枚信物。'); }
        if (tier >= 3) { addItem(s, 'sword', 1); log(s, 'omen', '翎羽旁多了一柄剑胚。'); }
      } },
      { t: '看着它', res: '它站到日头偏西，飞走了。你看了一下午，手里的活忘在一边。桌上的药碗凉透了，你端起来，又放下。', fx: (s) => { ensure(s).wu += 1; log(s, 'omen', '白鹤在你窗外站了半日。你看它看到日头偏西。'); } },
      { t: '跟它走一段（−1 年）', res: '它飞一段，落一段。你跟着翻过一道梁，在一处没去过的坡上站住，它才走。坡上有一片没人踩过的草地，你的鞋底沾满了草籽。', fx: (s) => { spend(s, 1); ensure(s).wu += 1; addItem(s, 'herb', 1); log(s, 'omen', '白鹤引你翻过一道梁。你在没去过的坡上站了很久。'); } },
    ],
  },
  {
    id: 'e_cliff',
    scenes: ['forest', ANY],
    title: '崖边的药',
    body: '崖边有一株药，长在够不着的地方。崖壁长着一层滑苔，那株药的叶子从石缝里探出来，根须悬在半空。往下看，雾在脚下缓慢翻动，风声从谷底一股股涌上来。石缝边挂着几根前人留下的旧绳头，已经烂得发黑。你往崖下丢了一颗石子，半天没听见落底的声音。你把手收回来，掌心被崖边的碎石硌出一道红印。',
    opts: [
      { t: '攀下去（−2 年）', res: '你攀了半日。手破了，药到手了。药根上还带着湿泥，你用衣角裹了裹。', fx: (s) => { spend(s, 2); addItem(s, 'herb', 2); log(s, 'deed', '你攀下崖采了两株药。手破了一整个冬天。'); } },
      { t: '记下位置', res: '你在石上画了个记号，走了。记号画得很浅，一场雨就能冲掉。', fx: (s) => log(s, 'deed', '你在崖边做了个记号。后来再没回去过。') },
    ],
  },
  {
    id: 'e_wine',
    scenes: ['plaza', 'gate'],
    npc: 'shen',
    title: '一碗酒',
    body: '沈三端着碗过来：「同门一场，喝一碗。」碗沿有个豁口，酒面浮着一点灯影，沈三的袖子卷到肘上。他另一只手藏在背后，指节捏得发白，站在那儿没坐。他背后的手松开又攥紧，碗里那点酒晃出来两滴，落在石板上。广场边的灯影照着他的鞋尖，鞋边沾着新泥。',
    opts: [
      { t: '喝', res: '酒很烈。你们谁都没说话，喝完各自走了。他把空碗往石栏上一磕，走的方向和你相反。', fx: (s) => { bond(s, 'shen', 1); log(s, 'bond', '你和沈三在广场上喝了一碗酒。谁都没说话。', 'shen'); } },
      { t: '不喝', res: '你说今天不喝。他把碗收回去，笑了笑。碗里的酒被他泼在墙根，渗进土里。', fx: (s) => { bond(s, 'shen', -1); log(s, 'deed', '沈三端来的酒，你没喝。', 'shen'); } },
    ],
  },
  {
    id: 'e_chen',
    scenes: ['alchemy'],
    npc: 'chen',
    title: '陈执事',
    body: '陈执事在丹房门口等你，手里捏着一张单子：「上面要三炉丹。」单子边角卷起，上面墨迹很重，末尾按着一个朱印，印泥还没干透。陈执事把单子折了一折，又展开，眼睛没离开你身后的丹房。他脚边放着一只旧木箱，箱盖上写着「上供」两个字，墨迹被手磨掉了一半。丹房里的炉火很低，窗缝里飘出一股药味。',
    opts: [
      { t: '应下（−4 年）', res: '你应下了。四个月后交丹。他没有说谢。单子被他折成四折，塞进袖袋里。', fx: (s) => { spend(s, 4); bond(s, 'chen', 1); log(s, 'deed', '你替丹房白炼了三炉丹。陈执事没说谢。', 'chen'); } },
      { t: '推了', res: '你说：弟子火候不到。他看了你一眼，把单子收回去。木箱的提手在他手里晃了一下。', fx: (s) => { bond(s, 'chen', -1); log(s, 'deed', '你推了陈执事的差事。', 'chen'); } },
    ],
  },
  {
    id: 'e_half_pill',
    scenes: ['alchemy'],
    npc: 'chen',
    title: '半颗丹',
    body: '陈执事从袖里摸出半颗丹：「剩下的，别浪费。」陈执事指腹上沾着丹灰，纸包边角磨软了，他递过来时眼睛看着别处，没催你接。走廊里有风吹过，药味散了一半。他袖口上沾着一点丹粉，颜色发黄。他背后的门半开着，丹炉的火还没熄，炉盖上压着一块湿布。',
    cond: (s) => bondOf(s, 'chen') >= 0,
    opts: [
      { t: '收下', res: '丹药的边角不齐，是掰开的。你把丹收进小瓶，瓶口用蜡封了。', fx: (s) => { addItem(s, 'pill', 1); bond(s, 'chen', 1); log(s, 'bond', '陈执事给了你半颗丹。边角是掰开的。', 'chen'); } },
      { t: '不收', res: '你说：弟子受不起。他把丹收回袖里。他转身进了丹房，门帘落下来晃了两下。', fx: (s) => log(s, 'deed', '陈执事给你半颗丹，你没接。', 'chen') },
    ],
  },
  {
    id: 'e_zhao',
    scenes: ['map', 'plaza'],
    npc: 'zhao',
    title: '赵阈',
    body: '赵阈站在阶上，从上往下看你：「你今年几岁了？还在外门？」赵阈袖口洗得发白，腰间挂着一枚旧玉牌，鞋底沾着广场上的泥。他问完，把下巴抬了抬，阶下的风吹起他袍角一角。他脚边放着一只食盒，盒盖没扣严，露出半碟没动过的点心。阶下两个外门弟子捧着册子等他签，头都没敢抬。玉牌背面刻着一个「内」字，边角被摩得发亮。',
    opts: [
      { t: '不答', res: '你从他身边走过去。他笑了一声。笑声很短，阶下那两个弟子把头埋得更低。', fx: (s) => { bond(s, 'zhao', 1); log(s, 'deed', '赵阈问你几岁，你没答，走过去了。', 'zhao'); } },
      { t: '报上岁数', res: '他说：哦。然后转身走了。你听见他跟旁边的人说了句什么，那人笑出了声。食盒还搁在阶上，没人去收。', fx: (s) => { bond(s, 'zhao', -1); log(s, 'deed', '赵阈问你几岁，你报了。他「哦」了一声，跟旁边的人笑了。', 'zhao'); } },
    ],
  },
  {
    id: 'e_nvzi',
    scenes: ['sword'],
    npc: 'nvzi',
    title: '剑冢里的人',
    body: '那个女子坐在断剑堆里，背对着你：「你也是来拔剑的？」断剑堆里插着长短不一的剑，她手边搁着一只缺口的陶碗，碗里剩半口水。她说话时没回头，手指在一柄断剑的剑脊上抹了一下，抹掉一层灰。她脚边横着一柄没有鞘的断剑，剑尖插在土里。风从剑堆里穿过去，吹动她耳边一缕头发。',
    opts: [
      { t: '是', res: '她说：拔得动的，都不该拔。她说完把陶碗往你这边推了推，没让你坐。', fx: (s) => { bond(s, 'nvzi', 2); log(s, 'bond', '剑冢里那个女子说：拔得动的，都不该拔。', 'nvzi') } },
      { t: '不是，来看看', res: '她笑了一下：「那你看。」你蹲下来，看了一下午那些断剑是怎么断的。她把手里的断剑翻了个面，指着断口给你看。', fx: (s) => { bond(s, 'nvzi', 1); ensure(s).wu += 1; log(s, 'bond', '你说你只是来看看。她说：那你看。', 'nvzi') } },
    ],
  },
  {
    id: 'e_oldman',
    once: true,
    scenes: ['tribulation'],
    npc: 'laozu',
    title: '守台的人',
    body: '守台的老人扫着地，头也不抬：「上一个上来的人，四十七。」扫帚划过石板，灰被扫成一小堆，老人袖口磨得发亮，鞋边沾着白灰。他扫到台阶尽头，才停下，把扫帚往墙根一靠。',
    opts: [
      { t: '问他还剩几年', res: '他说：我不知道。只有你自己知道。你记下了这个答案，也记下了他说这话时没抬头。', fx: (s) => {
        ensure(s).wu += 2;
        ensure(s).story.flags.asked_years = ensure(s).year;
        log(s, 'omen', '守台老人说，上一个人四十七岁上来的。你问他你还剩几年。', 'laozu');
      } },
      { t: '不说话', res: '你站了一会儿，下去了。台阶上的风比上来时冷一点。', fx: (s) => {
        ensure(s).wu += 1;
        log(s, 'omen', '你在渡劫台上站了一会儿，什么也没问。', 'laozu');
      } },
    ],
  },
  {
    id: 'e_mirror',
    scenes: ['realm'],
    title: '镜',
    body: '秘境里有一面镜。镜里的你，比你老。镜框嵌在石壁里，边沿积着灰，镜面有一道斜着的裂痕。你伸手在镜前停了停，指尖离镜面只差半寸，凉气先到了手上。镜面裂痕里卡着一根细草，镜框下沿积着别人留下的香灰。你往旁边挪了挪，镜里的影子慢了半步才跟上来。',
    opts: [
      { t: '看它', res: '镜子里的你笑了一下。你没有笑。你站到镜面起雾，才把那道笑纹记下来。雾气散后，镜面上多了一道你指头按出的印子。', fx: (s) => { ensure(s).wu += 1; log(s, 'omen', '秘境里的镜子。镜中人比你老，还笑了一下。'); } },
      { t: '打碎', res: '镜碎了。碎片里的你还在动。碎镜落地，每一片里都映着一只眼睛。', fx: (s) => { addItem(s, 'tally', 1); log(s, 'evil', '你打碎了秘境里的镜子。碎片里的你还在动。'); } },
    ],
  },
  {
    id: 'e_borrow',
    scenes: [ANY],
    title: '借年',
    body: '一个陌生修士拦住你：「借我十年，我还你二十年。」那人袍角沾着露水，腰间系着一只空钱袋，手指关节冻得发青。他说话时先往前半步，手抬到半空，又收了回去。他袖口里露出半截黄纸，纸上没有字，边角被手心捂得发软。来往的弟子从他身边绕开，没人多看一眼。他腰间空钱袋的绳结松着，袋口翻出里子，上头沾着一点黄泥。',
    opts: [
      { t: '借（−10 年）', res: '他拿走你十年。你手里多了一枚玉。玉是温的，背面刻着一个不认得的记号。', fx: (s) => { spend(s, 10); addItem(s, 'jade', 1); log(s, 'evil', '你借出去十年。他给了你一枚玉。'); } },
      { t: '不借', res: '他点点头，走了。他走了几步，袖里那截黄纸掉在地上，被风卷走了。', fx: (s) => log(s, 'deed', '有人向你借十年。你没借。') },
    ],
  },
  {
    id: 'e_rain',
    scenes: [ANY],
    title: '山雨',
    body: '山雨来得急。你在檐下站了一个时辰。檐水连成一条线，石阶上积起小水坑，风把雨丝斜着扫进廊下。同路的小童缩在柱子后头，鞋面上全是泥，手里攥着一片大叶子。檐下的石阶缝里塞着几片烂叶，水从缝里往外冒。远处山道上有人披着蓑衣跑，脚步踩得泥水四溅。',
    opts: [
      { t: '等雨停（一年）', res: '雨停时，天已经黑透。你听了一个时辰的雨，听出它落在瓦上和落在叶上是两种声音。檐水断成一点一滴，最后停了。', fx: (s) => { spend(s, 1); ensure(s).wu += 1; log(s, 'omen', '一场山雨，你在檐下等到天黑。'); } },
      { t: '淋着走', res: '你淋着雨走回去。第二年开春，咳嗽才停。那件湿透的衣裳晾了三天才干。', fx: (s) => { spend(s, 1); log(s, 'deed', '你淋了一场雨，走回去。'); } },
      { t: '把伞让给同路的小童（−1 年）', res: '你把他送到村口，自己淋回来。他娘追出来喊了一声，你没回头。手心还留着叶子梗的印子。', fx: (s) => { spend(s, 1); gainMerit(s, 4); log(s, 'deed', '山雨里，你把伞让给了一个小童。'); } },
    ],
  },
  {
    id: 'e_offer',
    scenes: ['library'],
    title: '抄经的人',
    body: '藏经阁里有人问你：「你抄经，是为了记住，还是为了忘掉？」阁里的案上摊着一卷经，墨迹未干，笔搁在砚边，砚池里结着一圈黑。问话的人站在架子后头，声音不高，手里捻着一页旧纸。案边放着一只冷了的茶碗，碗底压着半张写坏的字。架子上的经卷排得很密，有一卷歪出来一截。',
    opts: [
      { t: '为了记住', res: '他点头，把一支笔推给你。笔杆是凉的，笔尖上还挂着一点墨。', fx: (s) => { ensure(s).wu += 1; log(s, 'deed', '有人说抄经是为了记住。你说是。'); } },
      { t: '为了忘掉', res: '他笑了一下，什么也没说。屋里只剩下纸页翻动的声音。', fx: (s) => log(s, 'omen', '有人说抄经是为了忘掉。你说：是。') },
    ],
  },
];

/* ---------------- 中段的事 ----------------
 * 人开始有境界、有旧账、有别人的指望。
 * 筑基之后：碑、旧友、记名弟子；薄根：后山那个同样根器不显的老人（三幕）；
 * 其余：旧账、旧伤、旧货摊、家书。效果都小，一年一件事。
 */
EVENTS.push(
  {
    id: 'm_stone',
    scenes: [ANY],
    once: true,
    cond: (s) => (ensure(s).realm || 0) >= 1,
    title: '洞府的第一块碑',
    body: '你在洞府门口立了块青石，一个字也没有。立完了才发现，不知道该刻什么。青石表面有凿过的痕，边角还带着石粉，锤子搁在脚边，锤柄磨得发亮。你蹲下去，手按在石面上，石头凉得透手，远处传来几声鸟叫。锤子旁边落着一小堆石屑，最下面压着半截断掉的凿子。山风从谷底上来，把石面上的粉吹散了一角。石头上有一道旧凿痕，是前些天试手时留下的，浅浅的。',
    opts: [
      {
        t: '刻上自己的名字',
        res: '刻完手有些抖。石粉落进指甲缝里，你把手在裤腿上蹭了蹭。刻到最后那一笔，凿子滑了一下，名字缺了个角。',
        fx: (s) => {
          gainMerit(s, 3);
          log(s, 'deed', '你在洞府门口立了一块碑，刻上了自己的名字。');
        },
      },
      {
        t: '让它空着',
        res: '空着也好。空着，就还能改。你把锤子收进洞里，石面朝外摆着。',
        fx: (s) => {
          ensure(s).wu += 1;
          log(s, 'deed', '洞府门口那块碑，你立了，什么都没刻。');
        },
      },
    ],
  },
  {
    id: 'm_guest',
    scenes: ['gate', 'plaza', 'map'],
    once: true,
    ageMin: 40,
    cond: (s) => (ensure(s).realm || 0) >= 1,
    title: '旧友',
    body: '山下那个当年一起排队的孩子找到山门。他头发白了一半，开口说想借二十枚灵石。他记得你的名字，你还记得他的。他鞋上全是泥，衣领洗得发白，两只手在袖口里互相搓着。他说话时嗓子发哑，说完就低下头，看着自己脚边的石缝。',
    opts: [
      {
        t: '借他二十枚',
        cond: (s) => (ensure(s).lingshi || 0) >= 20,
        res: '他数了三遍，揣进怀里，说年底就还。你看着他下山，没问年底是哪一年。',
        fx: (s) => {
          spendLingshi(s, 20);
          gainMerit(s, 5);
          ensure(s).story.flags.lend_stone = ensure(s).year;
          log(s, 'deed', '你借了山下的旧友二十枚灵石。他说年底还。');
        },
      },
      {
        t: '说自己也紧',
        res: '他点点头，说声打扰了，转身下山。走得很稳，没有回头。',
        fx: (s) => {
          karma(s, 1);
          log(s, 'deed', '旧友来借灵石，你说自己也紧。他下山了。');
        },
      },
    ],
  },
  {
    id: 'm_disciple',
    scenes: ['plaza', 'gate', 'realm'],
    once: true,
    ageMin: 45,
    cond: (s) => (ensure(s).realm || 0) >= 1,
    title: '记名弟子',
    body: '执事领来一个少年，说给你记个名。少年站得笔直，手却一直在抖。少年袖口挽得整齐，鞋尖并得紧，手里攥着一个小小的布包。执事退到门边，把名册翻开，笔尖沾了墨，等着你点头。少年脚边放着一只旧包袱，包袱皮洗得发白，系着两个死结。屋里墙角的扫帚倒着，柄上缠着一圈麻线。',
    opts: [
      {
        t: '收下（−6 年）',
        res: '你教他的第一件事，是扫地。他扫了一整个冬天，没问为什么。开春时，他自己把扫帚柄重新缠了一遍。',
        fx: (s) => {
          spend(s, 6);
          gainMerit(s, 6);
          addLingshi(s, 10);
          log(s, 'deed', '你收了一个记名弟子。他扫了一整个冬天的院子。');
        },
      },
      {
        t: '让执事再找别人',
        res: '执事把少年的名字划掉了。少年跟着他走，脚步很快。包袱落在地上，他回头捡起来，拍了拍土。',
        fx: (s) => log(s, 'deed', '执事要领来的少年，你没有收。'),
      },
    ],
  },
  {
    id: 'm_root1',
    scenes: [ANY],
    once: true,
    ageMin: 28,
    cond: (s) => rootIsThin(s),
    title: '后山坐着个老人',
    body: '后山的石头上坐着个老人，衣裳旧得看不出年岁。你走近才发现，他周身一点灵气也没有——和你一样。老人脚边搁着一只豁口的陶碗，碗底剩着一点浅水，石头上落满松针。他抬手拍了拍身边的石头，手掌上的纹路很深，指甲缝里嵌着泥。',
    opts: [
      {
        t: '坐下听他说（−3 年）',
        res: '他说了三天。说的都不是怎么快，是怎么慢。临走时他说：「根薄的，得靠别的路填。」',
        fx: (s) => {
          spend(s, 3);
          ensure(s).wu += 1;
          ensure(s).story.flags.root_old = ensure(s).year;
          log(s, 'omen', '后山那个同样根薄的老人，你坐下来听了三天。');
        },
      },
      {
        t: '点点头走开',
        res: '他也没留你。走出百步回头看，石头上已经空了。',
        fx: (s) => log(s, 'omen', '后山石头上坐着个根薄的老人。你只是点了点头。'),
      },
    ],
  },
  {
    id: 'm_root2',
    chain: true,
    scenes: [ANY],
    once: true,
    cond: (s) => {
      const l = ensure(s);
      const at = l.story.flags.root_old;
      return !!at && l.year - at >= 3 && l.year - at <= 14;
    },
    title: '他留了一张纸',
    body: '后山那块石头上压着一张纸，被雨泡过，压得很平。上头画了一条歪歪扭扭的线，旁边写着：走这条路，别走那条。纸边被雨水泡得发软，压在石头上，墨迹晕开，那条歪线却还认得出。石头边放着半块干饼，已经硬了，上面落了一层灰。',
    opts: [
      {
        t: '照他标的走（−4 年）',
        res: '你按那条线走了四年。路绕，但绕得通。',
        fx: (s) => {
          spend(s, 4);
          ensure(s).wu += 1;
          gainMerit(s, 3);
          addItem(s, 'tally', 1);
          ensure(s).story.flags.root_paper = ensure(s).year;
          log(s, 'deed', '你照着老人留下的那张纸，绕了四年远路。');
        },
      },
      {
        t: '记在心里，还是走熟的',
        res: '你把纸折起来收进袖里。熟路快，快就好了。',
        fx: (s) => {
          gainMerit(s, 2);
          ensure(s).story.flags.root_paper = ensure(s).year;
          log(s, 'deed', '老人留了一张纸，你收起来，还是走了熟路。');
        },
      },
    ],
  },
  {
    id: 'm_root3',
    chain: true,
    scenes: [ANY],
    once: true,
    cond: (s) => {
      const l = ensure(s);
      const at = l.story.flags.root_paper;
      return !!at && l.year - at >= 6;
    },
    title: '石头空了',
    body: '后山那块石头上没有人。石头缝里塞着一枚玉，玉上有一道旧裂纹，边角磨得发圆。石头缝里的玉泛着浅青，裂纹里嵌着旧泥，摸上去还带着一点凉。你蹲下去，手伸到半途，石头那边有风吹过来。',
    opts: [
      {
        t: '收下这枚玉',
        res: '玉是温的。你握着它站了一会儿，风从后山过来。',
        fx: (s) => {
          addItem(s, 'jade', 1);
          gainMerit(s, 3);
          log(s, 'omen', '后山那块石头空了，缝里留着一枚有裂纹的玉。');
        },
      },
      {
        t: '把玉埋在石头下',
        res: '你埋好了，拍了拍土。石头还是那块石头。',
        fx: (s) => {
          gainMerit(s, 4);
          const l = ensure(s);
          l.karma = Math.max(0, (l.karma || 0) - 1);
          log(s, 'deed', '你把老人留下的那枚玉，埋回了石头底下。');
        },
      },
    ],
  },
  {
    id: 'm_gold_double',
    scenes: ['alchemy', 'realm'],
    once: true,
    cond: (s) => (ensure(s).realm || 0) >= 2,
    title: '一炉两颗',
    body: '丹炉开时，里头躺着两颗丹。一颗圆，一颗有一道细缝。按规矩，一炉只该成一颗。炉膛里的火还没熄，丹香混着焦味，炉盖上沾着一点药渣。你把那颗带缝的夹起来，缝里透出一点暗光，炉壁还在发烫。',
    opts: [
      {
        t: '两颗都收下',
        res: '你把带缝的那颗也收进袖里。没人看见。',
        fx: (s) => {
          addItem(s, 'pill', 2);
          karma(s, 1);
          log(s, 'deed', '一炉出了两颗丹，你把带缝的那颗也收下了。');
        },
      },
      {
        t: '把带缝的供在丹房',
        res: '你把它放在祖师像前。陈执事看了，什么也没说，只把炉盖合上了。',
        fx: (s) => {
          addItem(s, 'pill', 1);
          gainMerit(s, 4);
          log(s, 'deed', '一炉出了两颗丹，你把带缝的那颗供在了丹房。');
        },
      },
    ],
  },
  {
    id: 'm_gold_rain',
    scenes: ['gate', 'map'],
    once: true,
    ageMin: 55,
    cond: (s) => (ensure(s).realm || 0) >= 2,
    title: '雨里求丹的人',
    body: '山门外跪着个妇人，怀里抱着孩子，雨把两个人淋得透湿。她要一颗丹，什么丹都行。雨水顺着她的发梢往下滴，孩子缩在她怀里，脸红得发紫。她脚边的泥水里落着几片碎纸，门内有人探出头看了一眼又缩回去。她怀里孩子的鞋掉了一只，挂在脚踝上晃。她身后放着一只空竹篮，篮底破了个洞。',
    opts: [
      {
        t: '给一颗（−1 丹）',
        cond: (s) => hasItem(s, 'pill', 1),
        res: '她把丹掰成两半，一半喂给孩子，一半攥在手里。走的时候她磕了三个头。她起身时，竹篮还留在原地。',
        fx: (s) => {
          takeItem(s, 'pill', 1);
          gainMerit(s, 6);
          log(s, 'deed', '雨里有个妇人求丹，你给了一颗。她磕了三个头。');
        },
      },
      {
        t: '关上山门',
        res: '门合上了。雨声在门外，很久才小下去。第二天清晨，门槛边多了一只湿透的小鞋。',
        fx: (s) => {
          karma(s, 1);
          log(s, 'deed', '雨里有个妇人抱着孩子求丹，你把山门关上了。');
        },
      },
    ],
  },
  {
    id: 'm_creditor',
    scenes: [ANY],
    once: true,
    cond: (s) => (ensure(s).karma || 0) >= 2,
    title: '来收账的',
    body: '有人在山道上等你。他不说来意，只是把手里的东西给你看——是一件你认得的东西。手里的东西用旧布包着一角，他的鞋底沾着山路上的湿泥。他把东西往你眼前递了递，没松开手，眼睛一直看着你的脸。他脚边搁着一只旧木匣，匣角包着铁皮，锁扣已经锈了。山道旁的树上停着一只乌鸦，叫了半声就飞走了。他身上的衣服浆洗得发硬，袖口却磨破了。他把木匣往身后挪了挪，匣角在石阶上磕出一声闷响。',
    opts: [
      {
        t: '把账还了（−30 灵石）',
        cond: (s) => (ensure(s).lingshi || 0) >= 30,
        res: '他把东西留下，转身走了。你捧着它，忽然想起那一年。旧布散开，里头是一块磨缺了角的铜牌。',
        fx: (s) => {
          spendLingshi(s, 30);
          const l = ensure(s);
          l.karma = Math.max(0, (l.karma || 0) - 2);
          gainMerit(s, 3);
          log(s, 'deed', '有人来收旧账，你还了三十枚灵石。');
        },
      },
      {
        t: '站着不动',
        res: '他把东西收回怀里，笑了笑，走了。你知道这事没完。木匣磕在石阶上，响了一声，他也没回头。',
        fx: (s) => {
          karma(s, 1);
          log(s, 'omen', '来收旧账的人，你站着没动。他说这事没完。');
        },
      },
    ],
  },
  {
    id: 'm_winter',
    scenes: ['realm', 'map'],
    once: true,
    ageMin: 35,
    cond: (s) => (ensure(s).karma || 0) >= 1,
    title: '旧伤逢冬',
    body: '入冬第一场雪落下来的时候，你左肩那道旧疤开始疼。走火留下的，天冷就醒。左肩那块旧疤绷得发紧，抬手时袖子擦过，皮肉被针扎了一下。炉子里的火不旺，你往肩上按了按，指头凉得发麻。窗台上结了薄霜，霜花顺着木纹爬上窗角。你把袖子往下拉了拉，袖口磨出的毛边蹭着伤处。',
    opts: [
      {
        t: '买药敷（−12 灵石）',
        cond: (s) => (ensure(s).lingshi || 0) >= 12,
        res: '药很冲，敷上去像烧。三天后能抬手了。药渣包在旧布里，你压在褥子底下，夜里还烫。',
        fx: (s) => {
          spendLingshi(s, 12);
          ensure(s).span += 3;
          log(s, 'deed', '旧伤逢冬，你花十二枚灵石买了药。');
        },
      },
      {
        t: '硬扛过去',
        res: '你把这个冬天扛过去了。开春的时候，人瘦了一圈。开春扫院子时，肩膀还抬不利索。',
        fx: (s) => {
          ensure(s).span -= 2;
          gainMerit(s, 2);
          log(s, 'deed', '旧伤逢冬，你硬扛过去了。人瘦了一圈。');
        },
      },
    ],
  },
  {
    id: 'm_stall',
    scenes: ['plaza', 'gate'],
    once: true,
    cond: (s) => (ensure(s).lingshi || 0) >= 18,
    title: '旧货摊',
    body: '山门口的旧货摊上摆着几样东西：一枚玉、一张符、一柄断了尖的剑。摊主在打瞌睡，价签压在石头下。摊布上落着一层灰，玉的边角磨圆了，符纸卷着，断剑的尖口发亮。摊主打着瞌睡，头一点一点，价签上的字被石头压去一半。',
    opts: [
      {
        t: '买那枚玉（−18 灵石）',
        cond: (s) => (ensure(s).lingshi || 0) >= 18,
        res: '玉上有你认不出的纹。摊主收了钱，翻了个身。',
        fx: (s) => {
          spendLingshi(s, 18);
          addItem(s, 'jade', 1);
          log(s, 'deed', '你在旧货摊上买了一枚认不出纹路的玉。');
        },
      },
      {
        t: '什么也不买',
        res: '你又看了一遍那柄断剑，走了。',
        fx: (s) => log(s, 'deed', '山门口的旧货摊，你看了很久，什么也没买。'),
      },
    ],
  },
  {
    id: 'm_home',
    scenes: ['gate', 'map'],
    once: true,
    ageMin: 35,
    title: '一封家书',
    body: '家书到了。字是邻人代写的，说家里老人这几年不太认人了，只是每天问一句：他怎么还不回来。信纸粗糙，边上被手捏得发皱，纸上有一处墨点，是代写的人蘸笔时滴下的。你看完把纸折起来，窗外的风把纸角吹得抖了一下。信封背面写着邻人的名字，旁边还按了一个歪斜的指印。你翻到最底下，还有一行小字：家里的井水比往年浅了。信纸折了三折，折痕处磨得发亮，最下面那角沾着灶灰。',
    opts: [
      {
        t: '回去一趟（−2 年）',
        res: '你在家待了两个月。老人认出了你，叫了一声小名，又睡过去了。灶上煮着一锅稀粥，你走时没喝完。',
        fx: (s) => {
          spend(s, 2);
          gainMerit(s, 4);
          ensure(s).wu += 1;
          log(s, 'deed', '你回了一趟家。老人认出了你，叫了一声小名。');
        },
      },
      {
        t: '把信压在经卷下',
        res: '信压得很平。第二年开春，你才又想起它。翻出来时，纸面上压着一道经卷的折痕。',
        fx: (s) => {
          karma(s, 1);
          log(s, 'deed', '家书到了，你把它压在经卷下，没有回去。');
        },
      },
    ],
  },
  {
    id: 'm_gold_seal',
    scenes: ['plaza', 'gate', 'realm', 'map'],
    once: true,
    ageMin: 58,
    cond: (s) => (ensure(s).realm || 0) >= 2,
    title: '紫绶',
    body: '执事房送来一截紫绶，说金丹修士该系这个。系上它，走在山上，让路的人会多起来。紫绶的丝线织得很密，边上压着一道金线，放在托盘里还带着木匣的漆味。执事托着盘子，手举得很稳，等你伸手。托盘底下垫着一层红布，布角压着一张小签，写着晋阶的年份。门外廊下有弟子探头，又缩了回去。',
    opts: [
      {
        t: '系上',
        res: '绶带压着肩，有点沉。你走到广场，执事远远就朝你行了礼。他行礼时腰弯得很低，手里的册子没合上。',
        fx: (s) => {
          gainMerit(s, 3);
          ensure(s).story.flags.gold_seal = ensure(s).year;
          log(s, 'deed', '你系上了宗门的紫绶。从此山上让路的人多了。');
        },
      },
      {
        t: '收进箱底',
        res: '你把它叠好，压在箱底。走路还是原来那样走。箱盖合上，紫绶的边角还露在外头一截。',
        fx: (s) => {
          ensure(s).wu += 1;
          log(s, 'deed', '宗门送来紫绶，你叠好收进了箱底。');
        },
      },
    ],
  },
  {
    id: 'm_gold_fire',
    scenes: ['alchemy', 'plaza', 'map'],
    once: true,
    ageMin: 50,
    cond: (s) => (ensure(s).realm || 0) >= 1,
    title: '丹房起火',
    body: '丹房那头一声闷响，火光从窗子里滚出来。有人在外头喊：里头还有人。烟从窗缝里冲出来，带着焦糊的药味，院里的弟子端着盆乱跑。门框被火烤得发黑，里头又传来一声木头开裂的响。院里有人喊丹房里的药柜，说那面柜子里存着半年的药材。风把烟往东边推，廊下的弟子捂着脸，往后退了两步。',
    opts: [
      {
        t: '冲进去（−2 年）',
        res: '你把人拖出来的时候，眉毛烧掉了一半。他咳嗽着，手里还攥着一颗丹。丹壳上熏黑了一块，他递给执事看，手指还在抖。',
        fx: (s) => {
          spend(s, 2);
          gainMerit(s, 8);
          addItem(s, 'pill', 1);
          ensure(s).story.flags.dan_fire = ensure(s).year;
          log(s, 'deed', '丹房起火，你冲进去拖出了一个人。眉毛少了半边。');
        },
      },
      {
        t: '喊人，退到门外接应',
        res: '你一趟一趟递水。火灭了以后，执事清点人数，一个也没少。你鞋底烫开一道口子，走路带出焦味。',
        fx: (s) => {
          gainMerit(s, 4);
          log(s, 'deed', '丹房起火，你在门外一趟一趟递水。');
        },
      },
    ],
  },
  {
    id: 'm_gold_gift',
    scenes: ['plaza', 'gate', 'realm'],
    once: true,
    ageMin: 60,
    cond: (s) => (ensure(s).realm || 0) >= 2,
    title: '师父的旧剑',
    body: '师父把一柄旧剑推到案上：「我教不动了。你拿去，别让它锈在墙上。」剑鞘上有一道旧划痕。剑鞘上的划痕很深，剑柄缠布发黑，师父的手背上有几道旧疤。他把剑往前推了一寸，手收回去，搭在膝上，没抬头看你。案角放着一只旧剑架，架上的漆掉了大半，露出底下的木纹。窗外的日头照进来，正好落在剑鞘那道划痕上。',
    opts: [
      {
        t: '收下，拜谢',
        res: '剑比看上去重。你握着它出门，忽然想起第一次见他那天，他也是这样把剑推过来的。门槛外的石阶上落着几片干叶，被风吹到脚边。',
        fx: (s) => {
          addItem(s, 'sword', 1);
          gainMerit(s, 4);
          log(s, 'bond', '师父把他的旧剑给了你。剑鞘上有一道旧划痕。');
        },
      },
      {
        t: '推回去，请他留着',
        res: '他愣了一下，把剑收回去了。那天下午，他多说了半个时辰的话。案上的剑架空着，一直空到第二年。',
        fx: (s) => {
          gainMerit(s, 3);
          ensure(s).wu += 1;
          log(s, 'bond', '师父要把旧剑给你，你推了回去。那天他多说了半个时辰。');
        },
      },
    ],
  },
  {
    id: 'm_guest_back',
    scenes: ['gate', 'plaza', 'map'],
    once: true,
    chain: true,
    cond: (s) => {
      const l = ensure(s);
      const at = l.story.flags.lend_stone;
      return !!at && l.year - at >= 6;
    },
    title: '年底是这一年',
    body: '山下来了个年轻人，自称是当年那个借灵石的人的儿子。他说父亲去年冬天走了，走之前让他把一袋东西送上山，说还欠山上一个人。年轻人穿一身半旧的青布衣，手里拎着个鼓鼓的布包，鞋上全是泥。他说话时先低下头，把布包往你面前递了递，手有点抖。',
    opts: [
      {
        t: '收下（+25 灵石）',
        res: '袋子里是二十五枚灵石，还有一块磨圆了的石头。你在石头上认出了自己的名字。',
        fx: (s) => {
          addLingshi(s, 25);
          gainMerit(s, 3);
          log(s, 'bond', '当年借灵石的人走了。他儿子把二十五枚灵石送上山，还多给了一块石头。');
        },
      },
      {
        t: '让他带回去',
        res: '他愣了一下，还是把袋子背走了。下山的路上他回头看了两次。',
        fx: (s) => {
          gainMerit(s, 5);
          ensure(s).wu += 1;
          log(s, 'bond', '当年借出去的二十枚灵石，他儿子来还，你没要。');
        },
      },
    ],
  },
  {
    id: 'm_fire_thanks',
    scenes: ['alchemy', 'gate', 'plaza'],
    once: true,
    chain: true,
    cond: (s) => {
      const l = ensure(s);
      const at = l.story.flags.dan_fire;
      return !!at && l.year - at >= 3;
    },
    title: '一只匣子',
    body: '有人捎来一只木匣，说是丹房那个人的。匣子里三颗丹，压着一封字歪歪扭扭的信：我手废了，炼不了。这个您收着。',
    opts: [
      {
        t: '收下匣子',
        res: '你把匣子收进柜里。那封信，你夹在了经卷中间。',
        fx: (s) => {
          addItem(s, 'pill', 3);
          log(s, 'bond', '当年从火里拖出来的人，托人送来三颗丹和一封信。');
        },
      },
      {
        t: '只留信，丹退回丹房',
        res: '你把丹交给执事，说记在他名下。执事在本子上添了一行，没问为什么。',
        fx: (s) => {
          gainMerit(s, 5);
          ensure(s).wu += 1;
          log(s, 'bond', '你把答谢的丹退回了丹房，只留下那封信。');
        },
      },
    ],
  },
  {
    id: 'm_seal_duty',
    scenes: ['plaza', 'gate', 'realm'],
    once: true,
    chain: true,
    cond: (s) => {
      const l = ensure(s);
      const at = l.story.flags.gold_seal;
      return !!at && l.year - at >= 4;
    },
    title: '紫绶的差事',
    body: '执事房递来一张帖子：北边新开的灵田缺个主事，宗门的意思，是让你去盯三年。帖子的纸很新，边角还没压平，上面按着执事房的朱印，印泥红得发亮。送帖的弟子站在门口没走，手指捏着门框，等你回话。帖子底下压着一张田图，图上的地块用朱笔画了几个圈。那弟子腰牌歪着，背后还背着一卷席子。',
    opts: [
      {
        t: '去（−3 年）',
        res: '三年里你没怎么打坐。灵田的收成报上去，执事在帖子上批了两个字：可。他把批过的帖子传回你手里，朱印还没干透。',
        fx: (s) => {
          spend(s, 3);
          addLingshi(s, 40);
          gainMerit(s, 6);
          log(s, 'deed', '你在北边的灵田盯了三年，带回四十枚灵石。');
        },
      },
      {
        t: '让执事另找个人',
        res: '执事把帖子收回去，点头，什么也没说。你走以后，那张帖子被压在了最底下。送帖的弟子跟着他进去，门帘晃了一下。',
        fx: (s) => {
          karma(s, 1);
          log(s, 'omen', '宗门派你去管灵田，你把帖子推了。');
        },
      },
    ],
  },
  {
    id: 'm_sect_credit',
    scenes: ['alchemy', 'plaza', 'gate'],
    once: true,
    ageMin: 40,
    cond: (s) => {
      const l = ensure(s);
      return (l.realm || 0) >= 1 && (l.dsl.done || 0) >= 1;
    },
    title: '署名',
    body: '你炼成的那一炉，被同门抢先报了名。执事房的册子上写着他的名字，墨还没干。',
    opts: [
      {
        t: '找执事说清楚（−1 年）',
        res: '执事翻了半天的册子，最后把你的名字添在了旁边。添得很小。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          log(s, 'deed', '你炼的丹被同门抢了名，你找执事说清楚了。名字添得比他的小。');
        },
      },
      {
        t: '自己也去抢一回',
        res: '下个月，别人的东西挂在了你名下。你收下了那份赏，没觉得有多难。',
        fx: (s) => {
          addLingshi(s, 20);
          karma(s, 1);
          log(s, 'omen', '你的丹被人抢了名。后来，你也抢了别人一回。');
        },
      },
    ],
  },
  {
    id: 'm_sect_absent',
    scenes: ['plaza', 'gate'],
    once: true,
    ageMin: 38,
    cond: (s) => {
      const l = ensure(s);
      return (l.realm || 0) >= 1 && (l.dsl.done || 0) >= 1;
    },
    title: '名录上少了个人',
    body: '执事清点今年外出的人，少了一个。他抬眼看你：那天夜里，他是不是往山下去了？',
    opts: [
      {
        t: '替他圆过去（−20 灵石）',
        cond: (s) => (ensure(s).lingshi || 0) >= 20,
        res: '你说那天他一直在丹房。执事收了罚银，把名录合上了。后来那人在山下托人捎来一句话。',
        fx: (s) => {
          spendLingshi(s, 20);
          gainMerit(s, 5);
          log(s, 'deed', '执事查一个失踪的同门，你替他圆了过去，交了二十枚罚银。');
        },
      },
      {
        t: '照实说',
        res: '你把他下山的日子说得很清楚。执事记下了，赏了你十枚灵石。那年冬天，山上少了一个人。',
        fx: (s) => {
          addLingshi(s, 10);
          karma(s, 1);
          log(s, 'omen', '执事问起失踪的同门，你照实说了。那年冬天，山上少了一个人。');
        },
      },
    ],
  },
  {
    id: 'm_mount_hurt',
    scenes: ['map', 'forest', 'gate'],
    once: true,
    cond: (s) => !!ensure(s).mount,
    title: '它不肯走了',
    body: '出门第三天，它前腿上一道口子裂开了，走两步就停下，回头看你。',
    opts: [
      {
        t: '留在身边养（−2 年）',
        res: '你在山坳里耽搁了两年。它好了以后，走起来还是慢半拍，但再没停过。',
        fx: (s) => {
          spend(s, 2);
          gainMerit(s, 3);
          log(s, 'bond', '坐骑前腿裂了口子，你留在山坳里养了两年。');
        },
      },
      {
        t: '牵去市集卖了（+60 灵石）',
        res: '买主掂了掂它的腿，压了价。你数完灵石往回走，没回头看。',
        fx: (s) => {
          addLingshi(s, 60);
          ensure(s).mount = null;
          karma(s, 1);
          log(s, 'omen', '坐骑伤了腿，你把它牵去市集卖了。');
        },
      },
    ],
  },
  {
    id: 'm_mount_claim',
    scenes: ['map', 'gate', 'forest'],
    once: true,
    cond: (s) => !!ensure(s).mount,
    title: '这头我见过',
    body: '歇脚的时候，邻桌一个外地修士一直盯着它看。看到第三碗茶，他站起来说：这头，是我三年前丢的。',
    opts: [
      {
        t: '还给他（+20 灵石、+6 功德）',
        res: '他掏出一袋灵石硬塞给你。它跟着他走了几步，回头看了你一眼。',
        fx: (s) => {
          const l = ensure(s);
          l.mount = null;
          addLingshi(s, 20);
          gainMerit(s, 6);
          log(s, 'bond', '有人认出你的坐骑是他丢的那头。你还给了他。');
        },
      },
      {
        t: '不认，起身就走',
        res: '你把茶钱压在碗底。他在后头说了句什么，你没听清，也没停。',
        fx: (s) => {
          karma(s, 1);
          log(s, 'omen', '有人认出你的坐骑是他丢的那头。你没认。');
        },
      },
    ],
  }
);

/* ---------------- 灵石：捡的、丢的、赌的 ---------------- */
EVENTS.push(
  {
    id: 'e_purse',
    scenes: [ANY],
    title: '钱袋',
    body: '山道边上躺着一只钱袋，鼓鼓的，袋口的绳还没松。四下没有人。袋口的绳子打了个活结，布面沾着露水，底下压着一片被压弯的草。山道两旁的树静着，只有风把袋口吹得鼓了一下，又瘪下去。袋面上绣着半个褪色的字，针脚很密。你捏了捏，里头除了灵石，还有一枚硬邦邦的铜牌，硌着指头。草丛里有一只蚂蚱跳过去，落在袋绳上停了停。钱袋旁的草叶被压出一片印子，露水把袋底洇湿了一角。',
    opts: [
      {
        t: '揣进怀里',
        res: '你把它揣进怀里。袋里的灵石还带着一点温。铜牌硌在肋下，走起路来一响一响。',
        fx: (s) => {
          const n = 6 + Math.floor(Math.random() * 11);
          addLingshi(s, n);
          karma(s, 1);
          log(s, 'deed', `你在山道边捡了一只钱袋，得灵石 ${n} 枚。没有人来认领。`);
        },
      },
      {
        t: '交到执事房',
        res: '执事按例抽了两成赏你，登了你的名。他在册子上写你的名字，笔尖顿了顿，多添了一横。',
        fx: (s) => {
          addLingshi(s, 4);
          bond(s, 'chen', 1);
          log(s, 'bond', '你把捡到的钱袋交到了执事房。他们赏你四枚灵石，记了一笔名。');
        },
      },
      {
        t: '在原地等失主（−1 年）',
        res: '你守到第二天晌午，一个烧火的杂役跑回来，满头是汗。他把袋子抱在怀里，数都没数。他喘匀了气，从怀里摸出两枚铜钱要塞给你，你摆手没接。',
        fx: (s) => {
          spend(s, 1);
          addLingshi(s, 2);
          gainMerit(s, 3);
          log(s, 'bond', '你在山道边等了一天，把捡到的钱袋还给了失主。');
        },
      },
    ],
  },
  {
    id: 'e_theft',
    scenes: [ANY],
    title: '袋空了',
    body: '怀里的钱袋轻了。抽开一看，灵石不见了大半，袋口的绳是被刀开的。袋口的切口很齐，刀尖挑断了绳股，布面上留下一道白痕。你把袋子翻过来，掉出两粒灵石渣，滚到鞋边停住。袋底的布被划开一道口子，露出里面缝的一层油纸。你翻过袋子看了看，绳结处缠着一小截黑线，线头还湿着。',
    cond: (s) => (ensure(s).lingshi || 0) >= 8,
    opts: [
      {
        t: '认下这口气',
        res: '你重新系紧袋口。山上丢东西，不是头一回了。你把那两粒灵石渣也捻起来，收进袖袋。',
        fx: (s) => {
          const l = ensure(s);
          const loss = Math.max(4, Math.ceil((l.lingshi || 0) * 0.5));
          spendLingshi(s, loss);
          log(s, 'omen', `你的钱袋被人开了，丢了 ${loss} 枚灵石。你没有声张。`);
        },
      },
      {
        t: '去执事房报备',
        res: '执事记了一笔，说「查」。他们在山道上追了一程，追回几枚；剩下的，再没有下文。执事把那张报备的单子压在镇纸下，没再翻。',
        fx: (s) => {
          const l = ensure(s);
          const loss = Math.max(3, Math.ceil((l.lingshi || 0) * 0.3));
          spendLingshi(s, loss);
          log(s, 'deed', `你被偷了灵石，去执事房报备。他们追回一部分，还少了 ${loss} 枚。单子收了，人没抓着。`);
        },
      },
      {
        t: '想起那个不收钱的卖符人',
        cond: (s) => !!ensure(s).met.fu,
        res: '你赶到藏经阁下。摊子还在。他把你的钱袋放在桌上：「数。我只抽了一枚——谁叫你不收好。」他抽回那枚，把剩下的推给你，铜钱在桌上滚了半圈。',
        fx: (s) => {
          const l = ensure(s);
          const loss = Math.max(2, Math.ceil((l.lingshi || 0) * 0.5) - 1);
          spendLingshi(s, loss);
          bond(s, 'fu', -1);
          log(s, 'deed', `你怀疑卖符的人。他当着你解开袋子，抽回一枚，剩下的真不是他拿的。你俩从此都少说了一句。`, 'fu');
        },
      },
    ],
  },
  {
    id: 'e_wager',
    scenes: ['plaza', 'map'],
    npc: 'shen',
    title: '一枚灵石的赌局',
    body: '沈三蹲在石栏边，手里扣着一枚灵石：「猜正反。你赢了归你，输了归我。」沈三的指甲缝里嵌着泥，脚边放着一只缺口的陶碗，铜钱在他掌心转了个圈。广场上的风把石栏间的干叶吹起来，没人往这边看。他脚边的陶碗里压着两枚铜钱，是刚才输进来的。石栏下的石缝里卡着一片干叶，风一过就转半圈。',
    cond: (s) => (ensure(s).lingshi || 0) >= 1,
    opts: [
      {
        t: '押一枚',
        fx: (s) => {
          const l = ensure(s);
          l._wager = Math.random() < 0.5 ? 1 : 0;
          if (l._wager) {
            addLingshi(s, 2);
            bond(s, 'shen', -1);
            log(s, 'deed', '你和沈三赌了一枚灵石，赢了。他把灵石拍在栏上，说下次再来。', 'shen');
          } else {
            spendLingshi(s, 1);
            bond(s, 'shen', 1);
            log(s, 'deed', '你和沈三赌了一枚灵石，输了。他请你喝了口凉水，算扯平。', 'shen');
          }
        },
        res: (s) => (ensure(s)._wager ? '他翻了手，脸上一垮。「行。」灵石归你，多的那枚是他垫的。他把碗里那两枚铜钱也推过来，说是添头。' : '他摊开手，是正的。他把你的灵石拈走，分你半壶凉水。凉水壶嘴缺了一角，倒出来带着一点土腥味。'),
      },
      {
        t: '不赌',
        res: '你说没带钱。他笑：「你袖子里那只袋子，我在三条街外都听见响。」他把碗往你脚边挪了挪，让出半块石栏。',
        fx: (s) => log(s, 'deed', '沈三约你赌一枚灵石，你没接。', 'shen'),
      },
    ],
  },
);

/* ---------------- 第二批奇遇：好的、坏的、说不清的 ---------------- */
EVENTS.push(
  {
    id: 'e_well',
    scenes: ['plaza', 'gate'],
    title: '井里的东西',
    body: '广场那口井，今天有回声。你往下看，水面上浮着一点金色。井沿的青石被桶绳磨出几道深槽，水面很静，那点金色跟着桶影晃了一下。井口往下冒着凉气，你扶着石沿，手心立刻湿了一层。井口石沿上搭着半截井绳，绳结被水泡得发黑。往里再探一探，能看见水底沉着几片瓦，瓦缝间有细小的气泡冒上来。',
    opts: [
      { t: '下去捞（−1 年）', res: '水很冷。你捞上来一丸丹，不知道是谁掉的。湿透的袖子贴在胳膊上，上岸时滴了一路水。', fx: (s) => { spend(s, 1); addItem(s, 'pill', 1); log(s, 'deed', '你下井捞了一丸丹。水冷得像刀。'); } },
      { t: '就这么看着', res: '那点金色慢慢沉下去了。水面又平了，只剩桶影在晃。', fx: (s) => log(s, 'omen', '井里有一点金色。你看着它沉下去。') },
      { t: '去叫执事来看（−1 年）', res: '执事带人把井淘了一遍，捞上来半只旧匣子。他分了你三枚灵石，说是「封口费」。匣子他没让你看。井沿上多了一道新脚印，不是你的。', fx: (s) => { spend(s, 1); addLingshi(s, 3); log(s, 'deed', '井里有东西，你报了执事房。他们淘了井，分你三枚灵石。'); } },
    ],
  },
  {
    id: 'e_teach', early: true,
    ageMax: 26,

    scenes: ['plaza', 'library', 'gate'],
    title: '师兄肯教',
    body: '一个筑基的师兄蹲在檐下，说他可以教你一句口诀。就是要耽误你些日子。师兄的袖口沾着墨，手指在膝上点了点，檐下的雨水一滴一滴落。他看你练了一遍，才把声音压低，把口诀说了一半。',
    opts: [
      { t: '学（−1 年）', res: '他教得很慢。你听懂了三分之一，但往后再听，就都懂了。', fx: (s) => { spend(s, 1); ensure(s).wu += 1; log(s, 'deed', '你花了一年，跟一个师兄学了一句口诀。'); } },
      { t: '不用了', res: '他耸耸肩：「以后想学，就没人教了。」', fx: (s) => log(s, 'deed', '师兄要教你口诀，你说不用。') },
    ],
  },
  {
    id: 'e_garden',
    scenes: ['forest', 'alchemy'],
    title: '雨后',
    body: '一场雨后，药圃边上冒出几株野药，没人管。野药的叶子上还挂着水珠，根扎在湿泥里，旁边压着几根踩倒的菜苗。你蹲下去拨开叶子，泥里透出一股药味，蚯蚓爬过的痕迹还新。药圃的篱笆倒了一截，竹条上缠着几根干藤。叶子底下还藏着两株小的，被大叶子挡住了半边。',
    opts: [
      { t: '全摘了', res: '你摘得很干净，一株没留。连根拔起的地方留下两个小坑。', fx: (s) => { addItem(s, 'herb', 2); log(s, 'deed', '雨后，你把药圃边的野药摘干净了。') } },
      { t: '留一半', res: '你摘了两株，留了两株。第二年，那里还有。留下的根上压了一块小石头，免得被风拔起来。', fx: (s) => { addItem(s, 'herb', 1); bond(s, 'chen', 1); log(s, 'deed', '雨后，你只摘了一半的野药。'); } },
    ],
  },
  {
    id: 'e_luck',
    scenes: ['realm', 'forest', 'map'],
    title: '无主的袋子',
    body: '路边有个储物袋，口子开着。里面的东西还在。袋子口上系着根旧绳，绳头散着，袋底压着一小堆灰。你蹲下时，风把袋口吹开一点，里头有铜钱碰了一下。袋面沾着泥，一角绣着半个字，已经看不清了。你朝四周看了看，山道上只有几片被风推着走的干叶。',
    opts: [
      { t: '打开', res: '一张符，一块旧玉。袋子的主人大概是走不了了。符纸背面印着一个模糊的指印。', fx: (s) => { addItem(s, 'charm', 1); addItem(s, 'jade', 1); karma(s, 1); log(s, 'omen', '你捡了一个无主的储物袋。主人没回来。'); } },
      { t: '放回原处', res: '你把袋口按好，走开了。走出十几步，你又回头看了一眼。', fx: (s) => { gainMerit(s, 1); log(s, 'deed', '路边有个无主的储物袋，你没碰。') } },
      { t: '埋了它，立个记号（−1 年）', res: '你挖了个浅坑，把袋子连同一块木牌埋下去。木牌上没写字，只刻了一道。埋完你踩实了土，把周围的枯草拢了拢。', fx: (s) => { spend(s, 1); gainMerit(s, 4); log(s, 'deed', '你把路边无主的储物袋埋了，立了一块没字的木牌。'); } },
    ],
  },
  {
    id: 'e_beggar',
    scenes: [ANY],
    title: '讨饭的散修',
    body: '山门口蹲着个散修，气息比你还弱。他伸手：「一颗丹，一条命。」他脚边的破碗里落着几片枯叶，嘴唇干裂，袖口露出的手腕细得见骨。他说话时喉咙里带着喘，眼睛没看你，只盯着你的腰间。他身下垫着一张破草席，席角用石头压着。山门里出来的弟子绕着他走，有人往破碗里丢了一枚铜钱，他也没低头看。',
    cond: (s) => hasItem(s, 'pill', 1),
    opts: [
      { t: '给他一颗丹', res: '他吞下去，磕了个头，什么也没说就走了。破碗留在原地，里头多了半块干饼。', fx: (s) => { takeItem(s, 'pill', 1); bond(s, 'shen', 1); log(s, 'bond', '山门口一个散修向你要丹。你给了。他说：我会记住。'); } },
      { t: '绕开他', res: '你听见背后有人咳嗽。第二天山门口没人了。墙根那张破草席还在，席上落了一层薄灰。', fx: (s) => { log(s, 'evil', '山门口的散修向你要丹。你绕开了。'); } },
    ],
  },
  {
    id: 'e_fox',
    scenes: ['forest', 'realm'],
    title: '你看我像人吗',
    body: '雾里站着只狐狸，前爪拢着，像在作揖。它开口：「你看，我像人吗？」狐狸的尾巴尖有一撮白毛，前爪上沾着泥，鼻尖抽动着，气呼出来成一团白。雾里静得没有虫声，只有它爪下的枯叶响了一下。它身后草丛里还有几团毛茸茸的白影，挤在一起，不敢出来。雾水顺着它的白尾尖往下滴，落在枯叶上，洇出一小点深色。',
    opts: [
      { t: '像', res: '它笑了，站起来才到你膝盖，然后不见了。地上留了块玉。玉上还带着一点草窝里的暖，你攥在手里，雾还没散。', fx: (s) => { addItem(s, 'jade', 1); gainMerit(s, 8); log(s, 'omen', '雾里有只狐狸问你它像不像人。你说：像。'); } },
      { t: '不像', res: '它的脸塌了。你走的时候，觉得身后多了一个影子。走到山道拐弯处，你回头，草丛里那几团白影也没了。', fx: (s) => { karma(s, 1); log(s, 'evil', '狐狸问你它像不像人。你说：不像。'); } },
    ],
  },
  {
    id: 'e_grave',
    scenes: [ANY],
    title: '替人守一夜',
    body: '一个老妇求你，替她儿子守一夜的灵。她说她走不动了。老妇人的手指弯曲着，指甲缝里满是泥，脚边放着一只还没点着的纸灯。灵前的香只剩一截，香炉里的灰冷透了，风一过就散。院里停着一口薄木棺材，盖板没钉严，露出一角旧蓝布。老妇人怀里抱着个包袱，说里头是她儿子换下的衣裳，还没洗。棺材前的长明灯碗里灯芯短了一截，油面浮着一点灰。',
    opts: [
      { t: '守（−1 年）', res: '你守到天亮。老妇没回来，棺材上放着一枚信物。香烧尽了，你把最后一点灰拢在碗里。', fx: (s) => { spend(s, 1); addItem(s, 'tally', 1); log(s, 'bond', '你替一个老妇守了一夜灵。天亮时，她没回来。'); } },
      { t: '推说没空', res: '她点点头，自己坐下了。她跪在蒲团上，背弯得很低，半天没动。', fx: (s) => { karma(s, 1); log(s, 'deed', '有人求你守一夜灵。你说没空。') } },
      { t: '留下一点香火钱（−3 灵石）', res: '你把三枚灵石放在灵前的碗里就走了。走出很远，还能看见那盏长明灯。灯芯短了一截，油碗沿上凝着一圈黑。', fx: (s) => { spendLingshi(s, 3); gainMerit(s, 2); log(s, 'deed', '有人求你守灵。你没留，放下三枚灵石走了。'); } },
    ],
  },
  {
    id: 'e_flood',
    scenes: ['forest', 'map'],
    title: '山洪',
    body: '上游涨水了，声音像有人在地下跑。你怀里的药还在。水声从上游压下来，河边的石头一块块被淹，泥腥味越来越重。你脚边的水已经漫过鞋面，凉意顺着裤脚往上爬，背上的药包勒得肩疼。上游漂下来几根断树枝，撞在河心的石头上。对岸的渡口已经看不见了，只剩一根木桩还露在水面。',
    cond: (s) => hasItem(s, 'herb', 1),
    opts: [
      { t: '抢着过河（−1 年）', res: '你差点被冲走。药还在。湿透的药包滴着水，你抱在怀里上了岸。', fx: (s) => { spend(s, 1); log(s, 'deed', '山洪来了，你抢着过了河。药还在。'); } },
      { t: '绕远路（−2 年）', res: '绕了两天的路。你有两年没敢再走那条道。绕路时鞋底陷进泥里，丢了一只草鞋。', fx: (s) => { spend(s, 2); log(s, 'deed', '山洪来了，你绕了两年的远路。'); } },
    ],
  },
  {
    id: 'e_rob',
    scenes: [ANY],
    title: '劫道',
    body: '两个蒙面的人堵在路上：「留下东西，人可以走。」两人一高一矮，高的那个握刀的手背有条刀疤，矮的脚上穿着新靴。路边的草被踩倒了一片，风里有股汗味和铁锈味。矮的那个腰间挂着两只布袋，袋口用麻绳系着，绳头垂下来晃。高个儿身后还停着一辆车，车辕上绑着一捆干柴，车轮陷在泥里。车上堆着几卷旧席，绳结打在车辕上，被雨泡得发亮。',
    cond: (s) => bagCount(s) >= 2,
    opts: [
      { t: '给东西（失药与符）', res: '他们拿走东西就走了。你站在原地，很久没动。地上落下一张药纸，被风吹到路边。', fx: (s) => { takeItem(s, 'herb', Math.min(2, ensure(s).bag.herb || 0)); takeItem(s, 'charm', Math.min(1, ensure(s).bag.charm || 0)); log(s, 'deed', '你在路上被劫了。你没有还手。'); } },
      { t: '不给他们', res: '你挨了几下。血是咸的。他们没抢到东西，走了。你扶着路边的树站起，袖口裂了一道。', fx: (s) => { spend(s, 3); log(s, 'omen', '路上有人劫道。你没有给东西，你打了。'); } },
    ],
  },
  {
    id: 'e_poison',
    scenes: ['forest'],
    title: '认错的草',
    body: '一株草长得很像药。你嚼了一口才发现不是。舌尖发麻，喉咙被细沙磨过，你弯下腰，手扶着膝盖。路边的草叶上还留着你的脚印，胃里一阵一阵翻。',
    opts: [
      { t: '运功逼毒（−3 年）', res: '你在树下坐了三年才把那口气顺过来。', fx: (s) => { spend(s, 3); log(s, 'deed', '你误食毒草，在树下坐了三年运功。'); } },
      { t: '硬扛', res: '你吐了半宿，第二天照样上路。只是后来手一直有点抖。', fx: (s) => { ensure(s).span -= 4; log(s, 'omen', '你误食毒草，硬扛了过去。身子损了。'); } },
    ],
  },
  {
    id: 'e_accuse',
    scenes: ['alchemy', 'library'],
    title: '丢了丹',
    body: '丹房丢了一炉丹。管事指认是你——那天只有你在。管事的袖口沾着丹灰，地上散着一层黑药渣，炉门还温着。他把账本翻开，往你面前推了推，手指在那一行上按住。丹炉下的炭灰还是热的，炉盖歪着，边沿沾着一点新鲜的丹渍。地上的黑药渣被人踩过一脚，印子朝着门口。',
    opts: [
      { t: '赔（−1 丹）', res: '你把身上的丹赔了出去。管事没再说话。你交丹时，他数了两遍才收下。', cond: (s) => hasItem(s, 'pill', 1), fx: (s) => { takeItem(s, 'pill', 1); log(s, 'deed', '丹房丢了丹。你赔了一炉。'); } },
      { t: '不认', res: '你站着没动，说：不是我。没人信，但你也没认。那晚你在灯下坐到很晚，把这件事想透了一层。灯油熬干后，你把炉门关了，没再回丹房。', fx: (s) => { ensure(s).wu += 1; log(s, 'omen', '丹房丢了丹，指认是你。你说不是，也没认。'); } },
    ],
  },
  {
    id: 'e_fire',
    scenes: ['alchemy'],
    title: '丹房起火',
    body: '丹房起火了。火里还有一炉没起出来的丹。梁上往下掉着烧红的碎屑，门框烫得不能碰，里头传来药炉开裂的响声。有人提着水桶从院外跑来，桶沿一路泼出两道水印。丹房门口的木牌被火烤得卷起来，门缝里透出药炉烧红的铁脚。院里的人喊着谁的名字，声音被热浪冲散。',
    opts: [
      { t: '冲进去（−2 年）', res: '你抱出一炉丹，眉毛烧掉了半边。丹炉的盖子还卡在炉口，烫得你手上起泡。', fx: (s) => { spend(s, 2); addItem(s, 'pill', 1); log(s, 'deed', '丹房起火，你冲进去抢出一炉丹。'); } },
      { t: '站外面看', res: '火很大。你听见里面有人喊你的名字。你往前半步，又被热浪逼退回来。', fx: (s) => { log(s, 'evil', '丹房起火，你站在外面看。'); } },
    ],
  },
  {
    id: 'e_tax',
    scenes: ['plaza', 'gate'],
    title: '门规',
    body: '执事翻着册子：「你三年没交供奉了。」册子摊在案上，墨迹旧得发灰，他指甲缝里嵌着算盘的木屑。他说完把册子往前推了一寸，笔尖还悬在纸上，等你答话。册子边上压着一只旧算盘，珠子缺了两颗。执事身后的墙上挂着一本翻旧的门规，纸边卷得发软。',
    opts: [
      { t: '认罚（−2 年）', res: '罚你去后山凿两年石头。石头很硬。凿到第三个月，你的虎口裂了一道口子。', fx: (s) => { spend(s, 2); log(s, 'deed', '三年没交供奉，你被罚去后山凿两年石头。'); } },
      { t: '跟他辩', res: '你辩赢了。执事合上册子，记住了你的脸。他拨了一下算盘，没把那一笔划掉。', fx: (s) => { bond(s, 'chen', -1); log(s, 'deed', '执事说你欠供奉，你跟他辩赢了。'); } },
    ],
  },
  {
    id: 'e_betray',
    scenes: [ANY],
    title: '同门来借',
    body: '同门来找你借药，说下月就还。他眼神飘。他站在门槛外，鞋底把泥蹭在石阶上，说话时手指一直捻着衣角。他先问你在不在，又问你丹房最近忙不忙，眼神从你脸上滑开。他袖子里露出半截药方，边角被人捏得起了毛。门槛外的石阶上放着一只空药罐，罐底的泥还没干。他说话时往门里看了一眼，脚步却没往里挪。',
    cond: (s) => hasItem(s, 'herb', 1),
    opts: [
      { t: '借给他', res: '他拿着药走了。下个月，他没来。药罐还搁在原来的石阶上，没人收。', fx: (s) => { takeItem(s, 'herb', 1); bond(s, 'shen', 1); log(s, 'bond', '同门借走你一株药。他说下月还。'); } },
      { t: '说自己也不够', res: '他笑了笑，说没事。以后见你，话少了。他走的时候把空药罐踢到了墙根。', fx: (s) => { bond(s, 'shen', -1); log(s, 'deed', '同门来借药，你说自己也不够。'); } },
    ],
  },
  {
    id: 'e_whisper',
    scenes: ['library'],
    title: '墙里的声音',
    body: '藏经阁三楼那面墙，夜里有人在里面背书。背的是你没读过的经。墙皮有一块鼓起，手指敲上去声音发空，架子上的灰落了一层。灯芯烧得很短，光只够照亮脚边两排书，背书的声调忽高忽低。墙角的架子底下压着一只旧蒲团，蒲团上全是灰。灯油味混着旧纸的潮气，在屋里散不开。',
    opts: [
      { t: '贴着墙听', res: '你听了半夜。第二天，那几句你都会了。但你开始做梦。醒时枕边还留着背书时的调子。', fx: (s) => { ensure(s).wu += 1; karma(s, 1); log(s, 'omen', '你在藏经阁贴墙听了半夜。墙里有人在背书。'); } },
      { t: '用书架挡住', res: '你把书架推过去挡住了墙。夜里安静了。书架底下的灰被推出两道印子。', fx: (s) => log(s, 'deed', '藏经阁的墙里有背书声。你用书架挡住了。') },
    ],
  },
  {
    id: 'e_bell',
    once: true,
    scenes: [ANY],
    title: '半夜钟响',
    body: '半夜，山门的钟响了一声。这个时辰，不该有人敲钟。钟声散下去以后，山门那边一点动静也没有，檐下的鸟扑棱了一下。你披衣坐起来，窗缝里灌进冷风，灯芯只剩一点红。你窗台的木板上积着夜露，脚一踩凉到心里。院门外有巡夜的灯影晃过来，慢慢又远了。你披着外衣走到门口，手搭在门闩上，没拉开。',
    opts: [
      { t: '起来看', res: '钟楼下没有人。钟还在晃，余音没散。你伸手按住它，掌心凉了一下——钟身上刻着一个你不认得的名字。你把袖子擦了擦那名字，石刻的笔画硌手。', fx: (s) => {
        ensure(s).wu += 2;
        ensure(s).story.flags.bell_seen = ensure(s).year;
        log(s, 'omen', '半夜钟响了一声。你去看，钟楼下没有人，钟身上多了一个名字。');
      } },
      { t: '蒙头接着睡', res: '你又睡着了。第二天听说，昨晚坐化了一个长老。你躺回去，掰着指头数他的年岁，数到一半忘了数到哪。窗外又起了风，把檐角的铁马吹响了一声。', fx: (s) => {
        ensure(s).wu += 1;
        ensure(s).story.flags.bell_slept = ensure(s).year;
        log(s, 'deed', '半夜钟响了一声。你没起来。第二天听说坐化了一个长老。');
      } },
    ],
  },
);

/* ---------- 年纪会替你安排一些事 ----------
 * 二十几岁有人来问，三十几岁同龄人都不见了，四十几岁后辈开始叫你师兄。
 * 这些卡不看地点只看岁数：人是被年纪推着走的，不是被地图推着走的。 */
function pursuerOf(state) {
  const l = initWorld(state);
  if (l.gender === '未定') return null;
  const want = l.gender === '男' ? '女' : '男';
  return l.folk.find((f) => f.gender === want && f.state === '在山里' && f.age >= 18) || null;
}
function freeFolk(state) {
  const l = initWorld(state);
  return l.folk.filter((f) => f.state === '在山里' && f.age >= 18 && f.id !== l.daoLv);
}

/* ---------- 人物主动来访（停在地图上过日子时，每两年至少有人来找你一次） ----------
 * 不再只靠随机池：来的人、为什么来，都从你这一世的本事与人缘里长出来。
 *   道行 / 剑意 / 境界高 → 同门、后辈登门请教
 *   灵根品相好、人缘高    → 有人示好、邀你同行（可慢慢走到结契）
 *   有熟人在山里         → 熟人顺路来坐
 * 只在地图年份推进时触发；同一世不会连着两年反复来同一类。 */
function visitorKnown(l, f) {
  const p = l.people && l.people[f.id];
  return !!(l.met[f.id] || (p && p.favor > 0) || (f.bond || 0) > 0);
}
function visitorRel(l, f) {
  const v = ((l.people && l.people[f.id] && l.people[f.id].favor) || 0);
  if (v > 0) return `${favorTier(v).name}（亲疏 ${Math.round(v)}）`;
  return visitorKnown(l, f) ? '见过面的人' : '山门里的生面孔';
}
export function socialVisitFor(state, sceneId) {
  if (sceneId !== 'map') return null;
  const l = ensure(state);
  if (l.year < 19 || isDead(state)) return null;
  if (l.visitAt != null && l.year - Number(l.visitAt) < 2) return null;
  const w = initWorld(state);
  const alive = (w.folk || []).filter((f) => f.state === '在山里' && f.age >= 18);
  if (!alive.length) return null;
  const known = alive.filter((f) => visitorKnown(l, f))
    .sort((a, b) => (((l.people[b.id] || {}).favor || 0) - ((l.people[a.id] || {}).favor || 0)));
  const dao = daoOf(state);
  const sword = l.swordIntent || 0;
  const sp = state.spirit || {};
  const grade = sp.gradeName || '';
  const charmHigh = (sp.purity || 0) >= 80 || ['极品', '天灵根'].includes(grade);
  const mightHigh = dao >= 35 || sword >= 3 || realmIndex(state) >= 1;
  const wants = [];
  if (mightHigh) {
    const asker = known.find((f) => !l.fate || f.id !== l.fate.id) || alive.find((f) => f.id !== l.daoLv) || alive[0];
    if (asker) wants.push({ kind: 'ask', f: asker });
  }
  if (charmHigh && !l.daoLv && l.gender !== '未定') {
    const want = l.gender === '男' ? '女' : '男';
    const pool = alive.filter((f) => f.gender === want && f.id !== l.fate?.id);
    const court = pool.find((f) => visitorKnown(l, f) && f.arch === 'admirer')
      || pool.find((f) => visitorKnown(l, f))
      || pool.find((f) => f.arch === 'admirer') || pool[0];
    if (court) wants.push({ kind: 'court', f: court });
  }
  if (known.length) {
    const drop = known.find((f) => f.id !== l.daoLv) || known[0];
    if (drop) wants.push({ kind: 'drop', f: drop });
  }
  if (!wants.length) return null;
  const lastKind = l.visitKind || '';
  const ordered = wants.slice().sort((a, b) => (a.kind === lastKind ? 1 : 0) - (b.kind === lastKind ? 1 : 0));
  const turn = (Number(l.visitTurn) || 0);
  const pickVisit = ordered.find((x) => x.kind !== lastKind) || ordered[turn % ordered.length];
  const { kind, f } = pickVisit;
  l.visitAt = l.year;
  l.visitKind = kind;
  l.visitTurn = turn + 1;
  const rel = visitorRel(l, f);
  const P = f.gender === '女' ? '她' : '他';
  if (kind === 'ask') {
    const why = sword >= 3 ? `你近来剑意逼人，山门里都在传` : dao >= 35 ? `你如今道行到了 ${Math.round(dao)}，同门都看在眼里` : `你已入${realmIndex(state) >= 1 ? '筑基' : '修途'}，后辈都来打听`;
    return {
      id: 'visit_ask',
      sig: true,
      noVoice: true,
      scenes: ['map'],
      scene: 'map',
      kicker: '人物 · 登门请教',
      title: '有人来问',
      body: `${f.name}（${f.archName} · ${rel}）在舆图石阶下等了你半晌，手里攥着一卷翻毛的册子。${why}，${P}想把卡住的那一处关窍问明白：「耽误你半日，行不行？」<br><br>石阶旁的风把册页吹得哗哗响，${f.name}用手指压住纸角，等你答话。`,
      opts: [
        {
          t: '认真指点一番（−1 年 · 道行 +5 · 亲疏 +8）',
          res: `${f.name}听得极认真，临走时把册子抱在怀里，朝你郑重行了一礼。你讲到最后，自己也把那处关窍重新理顺了一遍。`,
          fx: (s) => {
            spend(s, 1);
            gainMerit(s, 5);
            addFavor(s, f.id, 8);
            log(s, 'bond', `${f.name}登门请教，你认真指点了一番。`, f.id);
          },
        },
        {
          t: '只说两句，让他自己悟（道行 +2 · 亲疏 +2）',
          res: `你只点了两句。${f.name}愣了愣，忽然笑了一下，像是摸到了门。`,
          fx: (s) => {
            gainMerit(s, 2);
            addFavor(s, f.id, 2);
            log(s, 'bond', `${f.name}登门请教，你只点了两句。`, f.id);
          },
        },
        {
          t: '推说自己也在忙',
          res: `${f.name}把册子收回去，说了句「打扰了」，转身走下石阶。`,
          fx: (s) => {
            addFavor(s, f.id, -2);
            log(s, 'bond', `${f.name}来请教，你推说自己在忙。`, f.id);
          },
        },
      ],
    };
  }
  if (kind === 'court') {
    const courtRel = rel === '山门里的生面孔' ? '同在山门里' : rel;
    const praise = grade === '天灵根' || grade === '极品'
      ? `你的灵根品相是这一辈里最打眼的，人又稳`
      : `你灵根清亮，性子又不冷，山里有眼睛的人都看得见`;
    return {
      id: 'visit_court',
      sig: true,
      noVoice: true,
      scenes: ['map'],
      scene: 'map',
      kicker: '人物 · 路上有人',
      title: '有人同行',
      body: `${f.name}（${f.archName} · ${courtRel}）在回洞府的路上等着，手里拎着两盏没点的灯。<br><br>「${praise}。我留意你很久了——这一段路，肯不肯一起走？」${P}说完没有催，只把其中一盏灯往你这边递了递。`,
      opts: [
        {
          t: '应下这一程（−1 年 · 亲疏 +10）',
          res: `你接过灯。${f.name}走在你半步之前，话不多，路却比平时亮。到洞口时，${P}说：「下回我还来。」`,
          fx: (s) => {
            spend(s, 1);
            addFavor(s, f.id, 10);
            log(s, 'bond', `你在回洞府的路上应下了${f.name}同行的一段路。`, f.id);
          },
        },
        {
          t: '送一件随身小物（灵石 −2 · 亲疏 +6）',
          cond: (s) => (ensure(s).lingshi || 0) >= 2,
          res: `${f.name}接过东西，低头看了看，收进袖里，笑意没藏住。`,
          fx: (s) => {
            spendLingshi(s, 2);
            addFavor(s, f.id, 6);
            log(s, 'bond', `你送了${f.name}一件小物。`, f.id);
          },
        },
        {
          t: '说明白：只做同道',
          res: `你把话说得很软。${f.name}听完点了点头，把灯收了回去：「好。那就不耽误你赶路。」`,
          fx: (s) => {
            addFavor(s, f.id, -2);
            log(s, 'bond', `${f.name}在路上等你，你把话说清楚，只做同道。`, f.id);
          },
        },
      ],
    };
  }
  // 熟人顺路来坐
  return {
    id: 'visit_drop',
    sig: true,
    noVoice: true,
    scenes: ['map'],
    scene: 'map',
    kicker: '人物 · 顺路来访',
    title: '有人来坐',
    body: `${f.name}（${f.archName} · ${rel}）提着一壶热水路过洞府，见门开着，就在门槛外停了停：「顺路来看看你。讨口水喝，成不成？」<br><br>壶嘴还冒着一点白气，${P}把两只粗碗摆在门边，等你让不让进门。`,
    opts: [
      {
        t: '留他坐一会儿（−1 年 · 亲疏 +6）',
        res: `你们在门口坐了大半年。水喝完了，话没说完。${f.name}走的时候说：「下回我带茶叶来。」`,
        fx: (s) => {
          spend(s, 1);
          addFavor(s, f.id, 6);
          log(s, 'bond', `${f.name}顺路来坐，你留他喝了半年茶。`, f.id);
        },
      },
      {
        t: '改日再叙（亲疏 +1）',
        res: `${f.name}把壶提起来，笑了笑：「行，你忙。」`,
        fx: (s) => {
          addFavor(s, f.id, 1);
          log(s, 'bond', `${f.name}顺路来访，你改日再叙。`, f.id);
        },
      },
    ],
  };
}

EVENTS.push(
  {
    id: 'e_pursuit',
    scenes: [ANY],
    ageMin: 22,
    ageMax: 33,
    cond: (s) => !initWorld(s).daoLv && !!pursuerOf(s),
    title: '山路上的话',
    body: (s) => {
      const f = pursuerOf(s);
      return f ? `${f.name}连着几天在你回洞府的路上等着。这天没再绕弯子：「这一年，肯不肯留给山路。」` : '';
    },
    opts: [
      {
        t: '把这一年留给这条路（−1 年）',
        res: (s) => {
          const f = pursuerOf(s);
          return f ? `你们走了一段很长的山路。到岔口，${f.name}说：「明年这个时候，我还在这儿。」` : '你一个人走完了那条路。';
        },
        fx: (s) => {
          const f = pursuerOf(s);
          if (f) bondWith(s, f.id);
        },
      },
      {
        t: '说清楚：我还在路上',
        res: '你把话说得很慢。对方听完，点了点头，先走了。',
        fx: (s) => log(s, 'bond', '有人在回洞府的路上等过你。你说你还在路上。'),
      },
    ],
  },
  {
    id: 'e_peer',
    scenes: [ANY],
    ageMin: 30,
    // 三十几岁整段被主线幕占满（那一档年份几乎抽不到整池），窗口一直卡在
    // 46 岁，这张卡几百世里出不来。往下不动，往上放到 52：四十多岁以后
    // 才有整池的空档，同龄人的事也该一直问到这个岁数。
    ageMax: 52,
    cond: (s) => !initWorld(s).daoLv && freeFolk(s).length > 0,
    title: '同龄人',
    body: '从前一起上山的那批人，来送孩子入门的已经换了两代。管事替你张罗了一回，说：总得有个作伴的。管事手里拿着一卷名册，册角卷了，手指在纸上敲了两下。他说完就看着你，院里的石凳落了叶，还没人坐过。名册封皮上用朱笔写了个「伴」字。管事把册子往你面前递了递，指甲在纸边上刮了一下。',
    opts: [
      {
        t: '去见一面（−1 年）',
        res: (s) => {
          const list = freeFolk(s);
          const f = list[Math.floor(Math.random() * list.length)];
          return f ? `你和${f.name}在茶棚坐了一下午。话不多，多半是说山上哪棵树还没死。茶棚的板凳缺了一条腿，垫着半块砖。` : '你一个人坐了一下午。茶凉了，你也没续。';
        },
        fx: (s) => {
          const list = freeFolk(s);
          const f = list[Math.floor(Math.random() * list.length)];
          if (f) bondWith(s, f.id);
        },
      },
      {
        t: '谢绝',
        res: '你说这一世就先这样。管事没再劝，收走了茶盏。茶盏底剩着一片没泡开的茶叶。',
        fx: (s) => log(s, 'deed', '管事替你说了一门亲。你回绝了。'),
      },
    ],
  },
  {
    id: 'e_junior',
    scenes: [ANY],
    ageMin: 40,
    // 同理：58 岁时多数人已经死在高境界的空白里，往上放到 64，
    // 让「叫你师兄」能撞上六十岁以后那段真正有空档的年头。
    ageMax: 64,
    title: '叫你师兄',
    body: '新入门的几个孩子在廊下等你。他们听说你活得久，想问的全是同一件事：后来怎么办。廊下的孩子有人攥着衣角，有人把鞋尖并在一起，最前头那个袖口还沾着饭粒。他们不吵，等你开口，风吹得廊角的灯芯晃了一下。有个孩子伸手去抠石阶缝，指尖沾了泥。廊柱上贴着一张写歪的课表，墨迹被雨水洇开。',
    opts: [
      {
        t: '教他们（−1 年）',
        res: '你说了半个时辰，说到最后自己也停了停。有几个问题，你也没有答案。那孩子把你说的话在嘴里念了两遍，才跟着别人走。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 3);
          log(s, 'deed', '后辈在廊下等了你半日。你教了他们一年。');
        },
      },
      {
        t: '让他们去问别人',
        res: '他们道了谢，走了。廊下空出来，风穿过去。地上留下几只湿脚印，很快也干了。',
        fx: (s) => {
          karma(s, 1);
          log(s, 'deed', '后辈来问后来怎么办。你让他们去问别人。');
        },
      },
      {
        t: '只答一个，答完就走（−1 年）',
        res: '你只答了第一个问题，答得很慢。走的时候，最小的那个还在原地想。他脚边的灯影缩了一截，照着他的鞋尖。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 2);
          ensure(s).wu += 1;
          log(s, 'deed', '后辈在廊下等你。你只答了一个问题，答完就走了。');
        },
      },
    ],
  },
  {
    id: 'e_loan',
    scenes: [ANY],
    ageMin: 24,
    // 45 岁卡死时人还活着，往后延长五年，别让「借十枚」只活在三十几岁。
    ageMax: 50,
    cond: (s) => {
      const l = initWorld(s);
      return !l.loan && (l.lingshi || 0) >= 10 && !!loanFolk(s);
    },
    title: '借十枚',
    body: (s) => {
      const f = loanFolk(s);
      return f ? `${f.name}在执事房门口站了很久，才开口：「借十枚灵石，三年还。」他没说做什么用。他鞋帮上裂着口，脚边搁着一只空布袋，手在袋口上搓了两下，指节冻得发白。廊下的石阶被日头晒得发白，他始终没往门里看。廊下风口里卷着几片干叶，他把脚往边上挪了挪。执事房的门半开着，里面有人翻册子的声音。` : '';
    },
    opts: [
      {
        t: '借给他（−10 灵石）',
        res: (s) => {
          const f = loanFolk(s);
          return f ? `你数了十枚给他。${f.name}攥在手里，说了两遍「三年」。他数完把钱袋贴胸口按了按。` : '';
        },
        fx: (s) => {
          const f = loanFolk(s);
          if (!f) return;
          const l = ensure(s);
          spendLingshi(s, 10);
          l.loan = { folk: f.id, due: l.year + 3 };
          log(s, 'bond', `${f.name}借了十枚灵石，说三年还。`);
        },
      },
      {
        t: '说自己也紧',
        res: (s) => {
          const f = loanFolk(s);
          return f ? `你说身上也紧。${f.name}点了下头，走了。他走时脚边那只空布袋拖在地上。` : '';
        },
        fx: (s) => {
          const f = loanFolk(s);
          if (!f) return;
          f.bond = Math.max(0, f.bond - 1);
          log(s, 'bond', `${f.name}来借灵石，你没借。`);
        },
      },
    ],
  },
  {
    id: 'e_funeral',
    scenes: [ANY],
    // 同批上山的人可能先走，四十岁就能收到帖子；往上放到 66。
    ageMin: 40,
    ageMax: 66,
    title: '白事',
    body: '同批上山的一个老同门死了。帖子送到山门，字写得歪，墨都洇了。帖子上还粘着几粒干了的浆糊，纸角被雨打湿，字迹晕开一半。送帖的人站在门外没走，手里攥着一截麻绳，等你回话。帖子上的名字被雨模糊了，你凑近才认出来。门外那人腰上系着一根孝带，带角被风吹得贴在小腿上。',
    opts: [
      {
        t: '随礼（−6 灵石）',
        res: '你去了。灵前没人认得你，也没人赶你走。你在灵前站了一会儿，香烛的烟熏得眼睛发酸。',
        fx: (s) => {
          spendLingshi(s, 6);
          gainMerit(s, 3);
          log(s, 'deed', '老同门的白事，你去随了礼。');
        },
      },
      {
        t: '不去',
        res: '你把帖子夹进册子里。那天你在练剑。剑风扫过院子，把墙角的纸灰卷起来。',
        fx: (s) => {
          karma(s, 1);
          log(s, 'deed', '老同门的帖子送到山门。你没去。');
        },
      },
      {
        t: '去，站在门外（−1 年）',
        res: '你在灵堂外站到散席，没进去，也没人认出你。回去的路上，你把那个名字念了一遍。路边新添了一座小坟，土还是湿的。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 1);
          log(s, 'deed', '老同门的白事，你去了，站在门外。');
        },
      },
    ],
  },
  {
    id: 'e_ache',
    scenes: [ANY],
    // 旧伤不是一天长出来的：往下放到 44，四十多岁那截整池还有一半机会。
    ageMin: 44,
    ageMax: 64,
    title: '旧伤',
    body: '下雨前，膝盖先知道了。年轻时不当回事的那几下，现在一件一件找回来。凉气从石缝往屋里钻，你起身时膝盖响了一声，得扶着桌沿才站稳。旧伤那一圈皮肉发紧，用手按下去硬邦邦的，按久了才松一点。桌上那碗昨夜的药渣还没倒，碗底结着一层黑。你把裤腿卷起来，膝盖骨比去年高出了一块。',
    opts: [
      {
        t: '静养一年（−1 年）',
        res: '你在洞里坐了一年。雨下完了，骨头才慢慢松开。开春出门，门槛上落了半指厚的灰。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 3);
          log(s, 'deed', '旧伤犯了，你静养了一年。');
        },
      },
      {
        t: '照旧上山',
        res: '你还是上了山。回来的时候，裤脚全是泥。膝盖比去时更沉。夜里你把热石按在膝上，烫得直吸气。',
        fx: (s) => {
          addWound(s, { name: '旧伤复发', years: 3, pen: 0.15, note: '下雨前的膝盖' });
          log(s, 'deed', '旧伤犯了，你还是照旧上山。');
        },
      },
      {
        t: '换一副轻些的活计（−1 年）',
        res: '你把重活辞了，去守了半年药圃。收得少了，人倒是松快。药圃边搭了个草棚，棚顶漏雨，你补了两回。',
        fx: (s) => {
          spend(s, 1);
          addLingshi(s, 4);
          log(s, 'deed', '旧伤犯了，你辞了重活，去守药圃。');
        },
      },
    ],
  },
  {
    id: 'e_book',
    scenes: [ANY],
    // 坊市卖功法不挑岁数；往下放到 28，让二十几岁那截有整池空档的年份
    // 也能撞上，而不是只在主线最密的三十几岁碰运气。
    ageMin: 28,
    ageMax: 56,
    cond: (s) => (ensure(s).lingshi || 0) >= 20,
    title: '内门功法',
    body: '坊市角落有人拉你看一本册子，说是内门的练气诀，二十枚灵石，不还价。册子用旧蓝布包着，边角磨白了，翻开里头墨迹发亮，纸却带着潮气。拉你看书的人把声音压得很低，眼睛盯着街口来回走的人。他脚边摆着一只半开的旧书箱，箱里还压着几本蓝布封皮的册子。册子扉页上盖了个朱印，印文已经模糊。',
    opts: [
      {
        t: '买下（−20 灵石）',
        res: (s) => {
          const real = !!ensure(s).flags._bookReal;
          return real ? '回去翻了三个月。册子是真的，只是抄得糙。有几页墨迹洇成一团，得凑到灯下认。' : '回去翻了三个月，越翻越不对。是本假册子。书脊里掉出一撮碎纸，全是抄废的页。';
        },
        fx: (s) => {
          const l = ensure(s);
          spendLingshi(s, 20);
          const real = Math.random() < 0.5;
          l.flags._bookReal = real;
          if (real) gainMerit(s, 6);
          else l.wu = Math.max(0, (l.wu || 0) - 1);
          log(s, 'deed', real ? '坊市买了本内门功法，是真的。' : '坊市买了本内门功法，是假的。');
        },
      },
      {
        t: '不买',
        res: '你把册子推回去。他也不恼，转身去找下一个人。他走前把书箱往墙根挪了挪，箱底磨得吱呀响。',
        fx: (s) => log(s, 'deed', '坊市有人兜售内门功法，你没买。'),
      },
    ],
  },
);

/** 肯开口借钱的人：得有点交情，还得人还在山上 */
function loanFolk(state) {
  const l = initWorld(state);
  return l.folk.find((f) => f.state === '在山里' && f.bond >= 2) || null;
}

/* ---------- 路上的事 ----------
 * 不挂在任何地名底下：你就是走在路上，路上也可能有事。
 * 三年最多一次，免得每次转场都提心吊胆。 */
export function drawRoadEncounter(state) {
  const l = ensure(state);
  if (l.dead) return null;
  if (l.year - (l.lastRoad || 0) < 3) return null;
  if (Math.random() > 0.14) return null;
  l.lastRoad = l.year;
  const robbed = (l.lingshi || 0) >= 6 && Math.random() < 0.45;
  if (robbed) {
    return {
      id: 'e_road_thief',
      title: '拦路的',
      body: '山道拐角站着两个人，穿的是外门旧衣。他们不看你脸，只看你腰间。',
      opts: [
        {
          t: '破财：给一半',
          res: '你把灵石数出一半递过去。他们没数，转身就下了坡。',
          fx: (s) => {
            const n = Math.ceil((ensure(s).lingshi || 0) / 2);
            spendLingshi(s, n);
            log(s, 'deed', `山道上被人截了一回，给了 ${n} 枚灵石。`);
          },
        },
        {
          t: '硬闯（−1 年）',
          res: '你不想给。三个人在坡上滚了半圈，谁也没占着便宜。',
          fx: (s) => {
            spend(s, 1);
            if (Math.random() < 0.3) spendLingshi(s, Math.min(4, ensure(s).lingshi || 0));
          },
        },
      ],
    };
  }
  const luck = Math.random() < 0.5;
  return {
    id: 'e_road_find',
    title: '路边的东西',
    body: luck
      ? '一捆扎好的药材靠在石头上，绳结还是新的，放的人没留话。'
      : '石缝里卡着一个小布包，抖开是几枚灵石。不多，够打一壶酒。',
    opts: [
      {
        t: '收下',
        res: luck ? '你把药材塞进袋里。' : '你把灵石揣进怀里，四下看了看，没人。',
        fx: (s) => {
          if (luck) {
            const l2 = ensure(s);
            l2.bag.herb = (l2.bag.herb || 0) + 2;
            log(s, 'deed', '山道上捡到一捆药材。');
          } else {
            const n = 3 + Math.floor(Math.random() * 6);
            addLingshi(s, n);
            log(s, 'deed', `山道上捡到 ${n} 枚灵石。`);
          }
        },
      },
      {
        t: '放回原处',
        res: '你把它摆回石头上，压了块小石子。',
        fx: (s) => log(s, 'deed', '路边有东西，你没拿。'),
      },
    ],
  };
}

/* 回声卡：账本自己长出来的东西。
 * 原来每类只有一个模板，抽中就是那三段话——每两三年撞一次同一段字。
 * 现在每类三个变体：来讨债的人不止一种，欠下的账也不止一种算法。 */
const ECHOES = {
  evil: [
    (c) => ({
      id: 'echo_evil_' + c.year,
      echoYear: c.year,
      title: '来讨债的人',
      body: '她找到你的时候，你正在扫地。「第 ' + c.year + ' 年的事，你还记得吗？」',
      opts: [
        { t: '记得', res: '她说：记得就好。然后走了。', fx: (s) => { log(s, 'omen', '有人来讨第 ' + c.year + ' 年那件事。你说你记得。'); } },
        { t: '不记得', res: '她看了你很久，转身走了。', fx: (s) => { addItem(s, 'jade', 1); log(s, 'omen', '有人来讨第 ' + c.year + ' 年那件事。你说不记得。'); } },
      ],
    }),
    (c) => ({
      id: 'echo_evil2_' + c.year,
      echoYear: c.year,
      title: '债主的后人',
      body:
        '来的是个年轻人，穿着比你当年体面。\n' +
        '「我祖父，' + c.year + ' 年就没了，」他说，「他死前一直念一件事。」\n' +
        '他念的那件，跟你记得的不一样。',
      opts: [
        { t: '听他说完', res: '他说完，你才发现他那版本里有你不在的两年。',
          fx: (s) => { ensure(s).wu += 1; log(s, 'omen', '债主的后人来说他祖父的事。你听了。'); } },
        { t: '打断他', res: '你说他祖父记错了。他愣住，没再说话。',
          fx: (s) => { karma(s, 1); log(s, 'evil', '债主的后人来讲旧事，你打断了他。'); } },
      ],
    }),
    (c) => ({
      id: 'echo_evil3_' + c.year,
      echoYear: c.year,
      title: '后来的结果',
      body:
        '有人告诉你：第 ' + c.year + ' 年那件事，后来有了结果。\n' +
        '结果不是你想的那种——那个人活着，走了很远，还活着。\n' +
        '他不知道你后悔过。',
      opts: [
        { t: '听完', res: '你听完，坐了很久。',
          fx: (s) => { ensure(s).wu += 1; log(s, 'omen', '你听说了第 ' + c.year + ' 年那件事后来的结果。'); } },
        { t: '不听', res: '你说他不该来。那人真的走了。',
          fx: (s) => { karma(s, 1); log(s, 'evil', '有人要告诉你旧事的结果，你没让他说。'); } },
      ],
    }),
  ],
  bond: [
    (c) => ({
      id: 'echo_bond_' + c.year,
      echoYear: c.year,
      title: '他还在',
      body: '第 ' + c.year + ' 年的事，你还以为早过去了。可那个人还在原来的地方。',
      opts: [
        { t: '去看看他', res: '他老了一些。你也是。', fx: (s) => log(s, 'bond', '你去看了第 ' + c.year + ' 年那个人。他老了一些。') },
        { t: '绕开', res: '你从另一条路走了。', fx: (s) => log(s, 'deed', '第 ' + c.year + ' 年那个人，你绕开了。') },
      ],
    }),
    (c) => ({
      id: 'echo_bond2_' + c.year,
      echoYear: c.year,
      title: '他记着',
      body:
        '第 ' + c.year + ' 年你帮过他一句。\n' +
        '今天他拦住你，把一样东西塞过来，说：那年你替我说了话。\n' +
        '那样东西不值钱，他自己大概也这么觉得。',
      opts: [
        { t: '收下', res: '你收下了。他说：那就两清了。你说不是两清。',
          fx: (s) => { addItem(s, 'jade', 1); bond(s, 'shen', 1); log(s, 'bond', '第 ' + c.year + ' 年你帮过的人来还人情。'); } },
        { t: '推回去', res: '他不肯拿回去，两个人推让了半天，最后还是他收着。',
          fx: (s) => { karma(s, -1); log(s, 'deed', '有人来还第 ' + c.year + ' 年的人情，你推了回去。'); } },
      ],
    }),
    (c) => ({
      id: 'echo_bond3_' + c.year,
      echoYear: c.year,
      title: '轮到你了',
      body:
        '第 ' + c.year + ' 年你欠过一个人情。\n' +
        '今天他不在了，他的家里人把这笔账转给了你——\n' +
        '「他生前说过，若你还，就替他做一件事。」',
      opts: [
        { t: '接下来', res: '你接下来了。事情不大，做完却花了很多年。',
          fx: (s) => { gainMerit(s, 10); ensure(s).wu += 1; log(s, 'bond', '你替故人接下了他没做完的事。'); } },
        { t: '不接', res: '你说不接。那家人没有争，收起信走了。',
          fx: (s) => { karma(s, 1); log(s, 'evil', '故人留下的事转到了你头上，你没有接。'); } },
      ],
    }),
  ],
  omen: [
    (c) => ({
      id: 'echo_omen_' + c.year,
      echoYear: c.year,
      title: '又梦见',
      body: '你又梦见第 ' + c.year + ' 年那天的雾。',
      opts: [
        { t: '醒着', res: '你睁眼到天亮。', fx: (s) => log(s, 'omen', '你又梦见第 ' + c.year + ' 年那天。你睁眼到天亮。') },
        { t: '接着睡', res: '雾里那个人，这次转过了脸。', fx: (s) => { karma(s, 1); log(s, 'omen', '雾里那个人，这次转过了脸。'); } },
      ],
    }),
    (c) => ({
      id: 'echo_omen2_' + c.year,
      echoYear: c.year,
      title: '同一个地方',
      body:
        '第 ' + c.year + ' 年你站过的地方，今天路过。\n' +
        '石阶还是那几级，缝里的草换了茬。\n' +
        '你在那儿站了一会儿，当年那个人也是站在这儿。',
      opts: [
        { t: '站一会儿', res: '你站了一会儿，然后接着走。',
          fx: (s) => { ensure(s).wu += 1; log(s, 'omen', '你回到了第 ' + c.year + ' 年站过的地方。'); } },
        { t: '走过去', res: '你走得很快，快到自己都觉得像在躲。',
          fx: (s) => { karma(s, 1); log(s, 'evil', '你路过了第 ' + c.year + ' 年站过的地方，没有停。'); } },
      ],
    }),
    (c) => ({
      id: 'echo_omen3_' + c.year,
      echoYear: c.year,
      title: '没说完的那句',
      body:
        '第 ' + c.year + ' 年有个人跟你说过一句话，\n' +
        '说到一半被打断了，你当时也没追问。\n' +
        '这些年你偶尔想起来，后半句会是什么。',
      opts: [
        { t: '去找那个人', res: '你找到他，问了。他愣住，然后说：你真想知道？那我说。',
          fx: (s) => { ensure(s).wu += 2; log(s, 'omen', '你把第 ' + c.year + ' 年没听完的那句话问完了。'); } },
        { t: '不想了', res: '你不想了。可那句没说完的话跟着你，像一根没拔的刺。',
          fx: (s) => { log(s, 'omen', '第 ' + c.year + ' 年没听完的那句话，你决定不去想了。'); } },
      ],
    }),
  ],
};

/* 旧事回望：回声卡不能年年撞同一段字。
 * 每一条记事只回望一次（c.echoed），一世大约每八年一定回头看一眼；
 * 没有可回望的旧事就跳过，不拿空卡占位。 */
export const ECHO_GAP = 10;
export function echoCardFor(state, { due = false } = {}) {
  const l = ensure(state);
  if (!Array.isArray(l.chronicle) || !l.chronicle.length) return null;
  if (Number(l.echoAt) === l.year) return null;
  // 第一条回望放在二十六岁前后：总得先有几年可回头看的日子
  const last = Number(l.echoAt) || 18;
  if (due && l.year < last + ECHO_GAP) return null;
  const fresh = (c) => c && !c.echoed && c.year < l.year - 2;
  const kinds = ['evil', 'bond', 'omen'].filter((k) => l.chronicle.some((c) => fresh(c) && c.kind === k));
  if (!kinds.length) return null;
  const k = kinds[Math.floor(Math.random() * kinds.length)];
  const list = l.chronicle.filter((c) => fresh(c) && c.kind === k);
  const c = list[Math.floor(Math.random() * list.length)];
  const forms = ECHOES[k] || [];
  if (!forms.length) return null;
  c.echoed = 1;
  l.echoAt = l.year;
  return forms[Math.floor(Math.random() * forms.length)](c);
}

/* ===== W7-A6 · 首小时「惊喜点」自然引导（16–22 岁窗口） =====
 * 目标：第一次游玩的 6 年内，稳定遇到 5 类惊喜时刻。只补位，不改命理：
 * 不新增随机权重、不改判定/数值/结局；只在骨架卡（主线/章节/账本/立愿/择路/
 * 山门年景）让路之后，把本来就有、但排期可能被挤掉的卡按截止年补到面前。
 * 所有状态都放在既有 l.flags / l.seen 里，不新增 life 顶层字段。
 * 口径（报告同表）：
 *   ① 回响/旧事 echo       17–22 岁 · 1 槽 · 每世 ≤1 · 用既有 ECHOES 模板
 *   ② 人物重逢 reunion     18–22 岁 · 1 槽 · 每世 ≤1 · 既有再遇卡 e_*_2；窗口内用同一具名人物再出场 n_chen/n_shen
 *   ③ 账本选择 ledger      18–22 岁 · 1 槽 · 每世 ≤1 · 既有 LEDGER_OPENERS
 *   ④ 试炼/破境 trial      22 岁 · 0 槽 · 年度大比点名（世界钟，不靠抽卡）
 *   ⑤ 本世高光卡 highlight 20–22 岁 · 1 槽 · 每世 ≤1 · 既有 a2e15_* 高光池
 * 遮挡上限：每世最多 4 个引导位；同一年最多 2 槽（主拍/余拍各 1）；不占骨架卡。 */
export const FIRST_HOUR_GUIDE = {
  from: 16,
  to: 22,
  maxPerYear: 2,
  maxPerLife: 4,
  items: {
    echo: {
      name: '回响/旧事', from: 17, to: 22, duration: '1 抽卡槽（不额外耗年）',
      occlusion: '每世 ≤1 槽；只在骨架卡让路后补位', fallback: '旧事不足 2 年时用既有 ECHOES 模板，仍以旧事回望卡出现',
    },
    reunion: {
      name: '人物重逢', from: 18, to: 22, duration: '1 抽卡槽（不额外耗年）',
      occlusion: '每世 ≤1 槽；同一年只出一次', fallback: '若自然已见 e_charm/e_fox/e_lib_letter/e_beggar，优先出既有再遇卡 e_*_2；否则出同一具名人物再出场 n_chen（lg_med_open 之后）/ n_shen（既有故人卡），不新造内容',
    },
    ledger: {
      name: '账本选择', from: 18, to: 22, duration: '1 抽卡槽（不额外耗年）',
      occlusion: '每世 ≤1 槽；不抢账本到期/主线', fallback: '既有 LEDGER_OPENERS（18 岁首笔，按年龄与场景取第一条可开的）',
    },
    trial: {
      name: '试炼/破境', from: 22, to: 22, duration: '名册递到面前（面板 1 次，不占抽卡槽）',
      occlusion: '0 抽卡槽（年度大比点名）', fallback: '未测灵根/大比不开时不伪造；breakGate 可达则破境，否则顺延 28 岁下一届（窗口内如实记未命中）',
    },
    highlight: {
      name: '本世高光卡', from: 20, to: 22, duration: '1 抽卡槽（不额外耗年）',
      occlusion: '每世 ≤1 槽；不抢骨架卡', fallback: '只从既有 a2e15_* 池取当前年龄可点的卡；无卡则空过，不写假卡',
    },
  },
};

const FH_ECHO_RE = /^(?:echo_(?:evil|bond|omen)\d?_|echo_(?:origin|way|goal|resolve|road)_|lg_lg_|fh_echo_)/;
const FH_REUNION_RETURN_RE = /^(?:e_(?:charm|fox|beggar|lib_letter)_2|rv_meet_2|n_xiao3|a2_old_rival|c_herb_return|c_cat_again|c_zhao_bar|n_shen2|n_chen2|n_zhao2|n_nvzi2|n_laozu2)$/;
const FH_REUNION_PAIRS = [
  { seed: 'e_charm', ret: 'e_charm_2' },
  { seed: 'e_fox', ret: 'e_fox_2' },
  { seed: 'e_lib_letter', ret: 'e_lib_letter_2' },
  { seed: 'e_beggar', ret: 'e_beggar_2' },
];
const FH_LEDGER_IDS = new Set(LEDGER_OPENERS.map((e) => e && e.id).filter(Boolean));

function fhEventById(id) {
  return EVENTS.find((e) => e && e.id === id)
    || NPCCARDS.find((e) => e && e.id === id)
    || null;
}

function fhRawStatus(state) {
  const l = ensure(state);
  const keys = Object.keys(l.seen || {});
  const echoKey = keys.find((id) => FH_ECHO_RE.test(id)) || (l.flags.fhEchoDone ? 'fh_echo' : null);
  const ledgerKey = keys.find((id) => FH_LEDGER_IDS.has(id) || /^lg_lg_/.test(id))
    || ((l.ledger && l.ledger.length) || Object.keys(l.ledgerDone || {}).length || Object.keys(l.ledgerLost || {}).length ? 'ledger' : null);
  const reunionKey = keys.find((id) => FH_REUNION_RETURN_RE.test(id))
    || (l.flags.fhReunionDone ? (l.flags.fhReunionVia || 'reunion') : null)
    || (l.flags.fhReunionFallback ? 'n_shen' : null);
  const trialKey = (l.realm || 0) > 0 ? 'breakthrough'
    : (l.flags.fhTrialDone || (l.dsl && l.dsl.done)) ? 'dsl'
      : (l.flags.fhTrialAt || (l.dsl && l.dsl.due)) ? 'dsl_due'
        : (l.trial || 0) > 0 ? 'trial' : null;
  const highlightKey = keys.find((id) => id.startsWith('a2e15_')) || null;
  const seedSeen = FH_REUNION_PAIRS.find((p) => l.seen[p.seed]);
  return {
    echo: { hit: !!echoKey, via: echoKey },
    reunion: { hit: !!reunionKey, via: reunionKey, seed: seedSeen ? seedSeen.seed : (l.flags.fhReunionSeed || null), fallback: !!l.flags.fhReunionFallback },
    ledger: { hit: !!ledgerKey, via: ledgerKey },
    trial: { hit: !!trialKey, via: trialKey },
    highlight: { hit: !!highlightKey, via: highlightKey },
  };
}

/** 只读快照：首小时 5 个惊喜点当前命中情况（给 sim-first-hour / 报告 / UI 共用）。 */
export function firstHourStatus(state) {
  const l = ensure(state);
  const items = fhRawStatus(state);
  return {
    year: l.year,
    window: { from: FIRST_HOUR_GUIDE.from, to: FIRST_HOUR_GUIDE.to },
    items,
    hitN: ['echo', 'reunion', 'ledger', 'trial', 'highlight'].filter((k) => items[k].hit).length,
    allHit: ['echo', 'reunion', 'ledger', 'trial', 'highlight'].every((k) => items[k].hit),
  };
}

function fhMarkGuide(l, card, key) {
  const id = card.id;
  if (!l.seen[id]) l.lastNewAt = l.year;
  l.seen[id] = 1;
  l.seenYear = l.seenYear || {};
  l.seenYear[id] = l.year;
  l.seenCount = l.seenCount || {};
  l.seenCount[id] = (l.seenCount[id] || 0) + 1;
  l.flags.fhGuideN = (Number(l.flags.fhGuideN) || 0) + 1;
  l.flags[`fhGuide_${key}`] = l.year;
}

function firstHourLedgerCard(state, sceneId) {
  const l = ensure(state);
  const seenN = LEDGER_OPENERS.filter((e) => l.seen[e.id]).length;
  if (seenN >= LEDGER_OPENERS.length) return null;
  if ((l.ledger || []).length >= 8) return null;
  const due = 18 + seenN * LEDGER_OPENER_GAP;
  if (l.year < due) return null;
  const open = LEDGER_OPENERS.filter((e) => !l.seen[e.id] && (!e.ageMin || l.year >= e.ageMin));
  if (!open.length) return null;
  const fit = open.filter((e) => e.scenes.includes(ANY) || e.scenes.includes(sceneId) || !sceneId);
  const card = (fit.length ? fit : open).slice().sort((a, b) => (a.ageMin || 0) - (b.ageMin || 0))[0];
  if (!card) return null;
  l.openerAt = l.year;
  return sceneId ? { ...card, scene: sceneId } : card;
}

function firstHourEchoCard(state) {
  const l = ensure(state);
  if (l.year < 16 || l.year > 22) return null;
  if (l.flags.fhEchoDone || Number(l.echoAt) === l.year) return null;
  if (!Array.isArray(l.chronicle) || !l.chronicle.length) return null;
  const fresh = (c) => c && !c.echoed && c.year < l.year;
  const kinds = ['evil', 'bond', 'omen'].filter((k) => l.chronicle.some((c) => fresh(c) && c.kind === k));
  let k = 'omen';
  let c = null;
  if (kinds.length) {
    k = kinds[Math.floor(Math.random() * kinds.length)];
    const list = l.chronicle.filter((x) => fresh(x) && x.kind === k);
    c = list[Math.floor(Math.random() * list.length)] || null;
  } else {
    const any = l.chronicle.filter(fresh);
    c = any[Math.floor(Math.random() * any.length)] || null;
  }
  if (!c) return null;
  const forms = ECHOES[k] || ECHOES.omen;
  if (!forms || !forms.length) return null;
  c.echoed = 1;
  l.echoAt = l.year;
  l.flags.fhEchoDone = l.year;
  return forms[Math.floor(Math.random() * forms.length)](c);
}

function firstHourReunionCard(state, sceneId) {
  const l = ensure(state);
  // 1) 自然已经露过面的卖符人/狐/旧信/散修：直接出既有「再遇」卡 e_*_2（跨年才算重逢）
  for (const p of FH_REUNION_PAIRS) {
    if (!l.seen[p.seed] || l.seen[p.ret]) continue;
    const sy = (l.seenYear && l.seenYear[p.seed]) || l.flags.fhReunionSeedAt || l.year;
    if (l.year <= sy) continue;
    const c = fhEventById(p.ret);
    if (!c) continue;
    if (c.cond) { try { if (!c.cond(state)) continue; } catch { continue; } }
    if (namesGone(l, c)) continue;
    l.flags.fhReunionDone = l.year;
    l.flags.fhReunionPair = `${p.seed}>${p.ret}`;
    l.flags.fhReunionVia = p.ret;
    return sceneId ? { ...c, scene: sceneId } : c;
  }
  // 2) 单槽既有「同一具名人物再出场」：lg_med_open 之后陈执事（n_chen）；不行就沈三（n_shen）
  //    不新造内容、不改判定；只把本来排不上的人物卡按首小时窗口递到面前。
  const cands = ['n_chen', 'n_shen', 'n_zhao', 'n_laozu', 'n_nvzi'];
  for (const id of cands) {
    if (l.seen[id]) continue;
    if (id === 'n_chen' && !l.seen.lg_med_open) continue; // 陈执事要先在炉边那碗药里露过面
    const c = fhEventById(id);
    if (!c) continue;
    if (c.cond) { try { if (!c.cond(state)) continue; } catch { continue; } }
    if (namesGone(l, c)) continue;
    l.flags.fhReunionDone = l.year;
    l.flags.fhReunionVia = id;
    return sceneId ? { ...c, scene: sceneId } : c;
  }
  return null;
}

function firstHourHighlightCard(state, sceneId) {
  const l = ensure(state);
  if (l.year < 20 || l.year > 22) return null;
  const pool = EVENTS.filter((e) => e && /^a2e15_/.test(e.id || '')
    && !l.seen[e.id] && !e.debug
    && (!e.ageMin || l.year >= e.ageMin)
    && (!e.ageMax || l.year <= e.ageMax)
    && (!e.cond || e.cond(state))
    && !namesGone(l, e)
    && (!e.scenes || e.scenes.includes(ANY) || e.scenes.includes(sceneId)));
  if (!pool.length) return null;
  return (fates.weightedPick && fates.weightedPick(state, pool)) || pool[0];
}

function firstHourGuideFor(state, sceneId) {
  const l = ensure(state);
  const G = FIRST_HOUR_GUIDE;
  const y = l.year;
  if (!l.origin || y < G.from || y > G.to) return null;
  if (l.flags.fhGuideOff) return null; // 仅供 A6 模拟对照（--no-guide），正式流程不写
  if (Number(l.flags.fhGuideAt) === y && Number(l.flags.fhGuideNYear) >= G.maxPerYear) return null;
  if (Number(l.flags.fhGuideAt) !== y) {
    l.flags.fhGuideAt = y;
    l.flags.fhGuideNYear = 0;
  }
  if ((Number(l.flags.fhGuideN) || 0) >= G.maxPerLife) return null;
  const st = fhRawStatus(state);
  const tryOne = (key, fn) => {
    if ((Number(l.flags.fhGuideN) || 0) >= G.maxPerLife) return null;
    const card = fn();
    if (!card || !card.id) return null;
    fhMarkGuide(l, card, key);
    l.flags.fhGuideNYear = (Number(l.flags.fhGuideNYear) || 0) + 1;
    return card;
  };
  // 截止顺序：账本 18 → 人物重逢 18 → 回响 17 → 高光 20；最晚 22 岁全部落位
  if (!st.ledger.hit && y >= G.items.ledger.from) {
    const c = tryOne('ledger', () => firstHourLedgerCard(state, sceneId));
    if (c) return c;
  }
  if (!st.reunion.hit && y >= G.items.reunion.from) {
    const c = tryOne('reunion', () => firstHourReunionCard(state, sceneId));
    if (c) return c;
  }
  if (!st.echo.hit && y >= G.items.echo.from) {
    const c = tryOne('echo', () => firstHourEchoCard(state));
    if (c) return c;
  }
  if (!st.highlight.hit && y >= G.items.highlight.from) {
    const c = tryOne('highlight', () => firstHourHighlightCard(state, sceneId));
    if (c) return c;
  }
  return null;
}

/* 有名字的人：只在特定地方出现，只出现一次。他们记得你。 */
export const NPCCARDS = [
  {
    id: 'n_shen',
    art: 'b_05.png', who: '沈三',
    scenes: ['forest', 'map', 'plaza'],
    title: '半块饼',
    body: '沈三在山道上等你。他袖子里揣着半块饼——另一半昨天就吃了。他说：等你有出息了，记得提我一句。',
    opts: [
      { t: '接过来（好感 +1）', res: '饼是凉的。他笑起来的样子，你记了很多年。',
        fx: (s) => { bond(s, 'shen', 1); log(s, 'bond', '第 ' + ensure(s).year + ' 年，沈三给了你半块凉饼。', 'shen'); } },
      { t: '说不饿', res: '他愣了一下，把饼收回去，还是笑了笑。',
        fx: (s) => log(s, 'deed', '沈三递来半块饼，你说不饿。', 'shen') },
    ],
  },
  {
    id: 'n_chen',
    art: 'elder_danfeng.png', who: '陈执事',
    scenes: ['alchemy', 'map'],
    title: '陈执事的算盘',
    body: '陈执事在丹房门口拨算盘，头也不抬：「药，我收。价，我说。」他抬眼看你，「两株，换一炉丹。」',
    cond: (s) => hasItem(s, 'herb', 2),
    opts: [
      { t: '给他两株药，换一炉丹', res: '他把丹推过来，顺手抹掉了算盘上的一笔。',
        fx: (s) => { takeItem(s, 'herb', 2); addItem(s, 'pill', 1); bond(s, 'chen', 1); log(s, 'bond', '陈执事收了你两株药，给了你一炉丹，抹掉了一笔账。', 'chen'); } },
      { t: '自己炼', res: '他笑了一声：「行，那你别炸炉。」',
        fx: (s) => { bond(s, 'chen', -1); log(s, 'deed', '陈执事要收你的药，你没给。', 'chen'); } },
    ],
  },
  {
    id: 'n_zhao',
    art: 'b_09.png', who: '赵阈',
    scenes: ['sword', 'map'],
    title: '石阶上的赵阈',
    body: '赵阈挡在剑冢石阶上，内门弟子的袍角干干净净。「外门的，也来拔剑？」',
    opts: [
      { t: '侧身让他先上', res: '他走过去，肩膀撞了你一下。你听见自己心里有个声音说：记住这张脸。',
        fx: (s) => { bond(s, 'zhao', -1); log(s, 'deed', '赵阈上了石阶，你侧身让了他。', 'zhao'); } },
      { t: '站着不退', res: '他盯了你三息，先走了。这一次是你赢的，虽然什么也没发生。',
        fx: (s) => { bond(s, 'zhao', 1); log(s, 'deed', '赵阈挡路，你站着没退。他先走了。', 'zhao'); } },
    ],
  },
  {
    id: 'n_nvzi',
    art: 'b_06.png', who: '白衣女子',
    scenes: ['realm', 'map'],
    title: '白衣女子',
    body: '秘境口坐着那个女子，白衣服，看不清脸。「你带符了吗？」她问。',
    cond: (s) => hasItem(s, 'charm', 1),
    opts: [
      { t: '把符给她', res: '她接过符，替你走了进去，又走出来。「里头问的话，不好答。」',
        fx: (s) => { takeItem(s, 'charm', 1); bond(s, 'nvzi', 1); ensure(s).wu += 1; log(s, 'bond', '你把一张符给了白衣女子。她替你进去看了一眼。', 'nvzi'); } },
      { t: '自己留着', res: '她点点头，没有再劝。「那你小心。」',
        fx: (s) => log(s, 'omen', '白衣女子问你要符，你留着没给。', 'nvzi') },
    ],
  },
  {
    id: 'n_laozu',
    art: 'a_09.png', who: '守台老人',
    scenes: ['tribulation', 'map'],
    title: '烧纸的老人',
    body: '守台老人蹲在孤峰下烧纸，火光照着他的手。「上台的，都要被问三句。」他顿了顿，「答错一句，少活几年。」',
    opts: [
      { t: '问他，该怎么答', res: '他从纸堆里抽出一张符，塞给你：「别问。问了就显得你想活。」',
        fx: (s) => { addItem(s, 'charm', 1); log(s, 'omen', '守台老人说：别问。问了就显得你想活。', 'laozu'); } },
      { t: '蹲下来，陪他烧完', res: '你们谁也没说话。纸烧完，他拍了拍你的肩。',
        fx: (s) => { ensure(s).karma = Math.max(0, ensure(s).karma - 1); bond(s, 'laozu', 1); log(s, 'bond', '你蹲在孤峰下，陪守台老人烧完了纸。', 'laozu'); } },
    ],
  },
];

/* 第二面：好感 ≥2 之后，你才看得到他们另一面（stage 2 优先于 stage 1） */
NPCCARDS.push(
  {
    id: 'n_shen2',
    stage: 2,
    npc: 'shen',
    scenes: ['plaza', 'map', 'gate'],
    title: '新袍子',
    body: '沈三从内门下来了，换了身新袍子，站在广场边上看你扫地。他说：「我替你求一句吧。就说，这人我认识。」',
    cond: (s) => bondOf(s, 'shen') >= 2,
    opts: [
      { t: '说：好', res: '他真的去求了。内门的人开始知道有你这么个人。你也知道，这情分往后要还。',
        fx: (s) => { bond(s, 'shen', 1); gainMerit(s, 6); log(s, 'bond', '沈三替你向内门求了一句。他说：这人我认识。', 'shen'); } },
      { t: '说：不用，我自己来', res: '他收回话，笑了一下，笑得比上次远一点。',
        fx: (s) => { bond(s, 'shen', -1); log(s, 'deed', '沈三要替你求情，你说自己来。', 'shen'); } },
    ],
  },
  {
    id: 'n_zhao2',
    stage: 2,
    npc: 'zhao',
    scenes: ['sword', 'map'],
    title: '断了的剑',
    body: '赵阈坐在剑冢石阶上，腿上横着一柄断剑。道比他输了。他抬头看你：「你说，我是不是不该修剑。」',
    cond: (s) => bondOf(s, 'zhao') >= 2,
    opts: [
      { t: '坐下来，陪他坐着', res: '你们坐到天黑。他什么也没说，走的时候，把那柄断剑留在了石阶上。',
        fx: (s) => { bond(s, 'zhao', 1); log(s, 'bond', '赵阈输了道比，你在石阶上陪他坐到天黑。', 'zhao'); } },
      { t: '说：是不该', res: '他看了你很久，站起来走了。石阶上那柄断剑，他带走了。',
        fx: (s) => { bond(s, 'zhao', -2); log(s, 'deed', '赵阈问你是不是不该修剑。你说：是不该。', 'zhao'); } },
    ],
  },
  {
    id: 'n_chen2',
    stage: 2,
    npc: 'chen',
    scenes: ['alchemy', 'map'],
    title: '私账',
    body: '半夜，陈执事把你叫到丹房，塞给你一炉丹：「这是私账。别声张。」',
    cond: (s) => bondOf(s, 'chen') >= 2,
    opts: [
      { t: '收下', res: '丹是热的。你把那句「为什么」咽了回去。',
        fx: (s) => { addItem(s, 'pill', 1); bond(s, 'chen', 1); log(s, 'evil', '陈执事半夜给你一炉私账上的丹。你收下了。', 'chen'); } },
      { t: '推回去', res: '他把丹收回袖子里，看着你说：「你是真想修啊。」',
        fx: (s) => { bond(s, 'chen', 1); ensure(s).karma = Math.max(0, ensure(s).karma - 1); log(s, 'deed', '陈执事给你一炉私账上的丹。你推回去了。', 'chen'); } },
    ],
  },
  {
    id: 'n_nvzi2',
    stage: 2,
    npc: 'nvzi',
    scenes: ['realm'],
    title: '别回头',
    body: '白衣女子站在秘境口，鞋边落了一层沙。「进去以后，别回头。不管你听见什么。」',
    cond: (s) => bondOf(s, 'nvzi') >= 2,
    opts: [
      { t: '问：你到底是谁', res: '她想了想，说：「我是先进去的那个人。」然后她就不在了。',
        fx: (s) => { ensure(s).wu += 1; log(s, 'omen', '白衣女子让我别回头。我问她是谁。她说：我是先进去的那个人。', 'nvzi'); } },
      { t: '不问，走进去', res: '你走进去的时候，听见背后有人压着嗓子说了一句。你没有回头。',
        fx: (s) => { bond(s, 'nvzi', 1); log(s, 'bond', '白衣女子让我别回头。我没有回头。', 'nvzi'); } },
    ],
  },
  {
    id: 'n_laozu2',
    stage: 2,
    npc: 'laozu',
    scenes: ['tribulation', 'map'],
    title: '那堆纸',
    body: '守台老人烧完最后一张纸，说：「我死了，这堆纸就没人烧了。」',
    cond: (s) => bondOf(s, 'laozu') >= 2,
    opts: [
      { t: '说：我给你烧', res: '他点点头，没谢你。你后来才知道，他这一辈子没被人答应过什么。',
        fx: (s) => { bond(s, 'laozu', 1); ensure(s).karma = Math.max(0, ensure(s).karma - 1); log(s, 'bond', '我答应替守台老人烧纸。他点了点头。', 'laozu'); } },
      { t: '不说话', res: '他把最后一张纸投进火里，看了你一眼。',
        fx: (s) => log(s, 'omen', '守台老人说他死后没人烧纸。我没有接话。', 'laozu') },
    ],
  },
);
export const KARMA_CARDS = [
  {
    id: 'k_debt',
    scenes: [ANY],
    title: '有人来了',
    body: '三个人堵在山门口。为首的那个问：「第 ' + '几' + '年的事，你还认吗？」你答不上是哪一年——做过的事太多了。',
    cond: (s) => ensure(s).karma >= 2,
    opts: [
      { t: '把身上的药赔给他（−2 药，业 −1）', cond: (s) => hasItem(s, 'herb', 2), res: '他收了药，什么也没说。你知道这事没完。',
        fx: (s) => { takeItem(s, 'herb', 2); karma(s, -1); log(s, 'deed', '有人上门讨旧账。你赔了两株药。'); } },
      { t: '不认', res: '他点了点头，走了。你听见他在门外说：那下次再说。',
        fx: (s) => { log(s, 'evil', '有人上门讨旧账。你说不认。'); } },
    ],
  },
  /* 业力卡原本只有一张，却占着两成半的抽取权重——抽十次只换一个样子。
   * 下面这几张把"业"拆开：讨债的、对质的、被你连累的、替你扛的、到期要付的。 */
  {
    id: 'k_face',
    scenes: [ANY],
    title: '来对质的',
    body:
      '来了个瘦子，把一张纸摊在你面前。纸上画的是山门外的路，\n' +
      '路旁边标了一行小字：那年某月某日，有人从这里走过，没回头。\n' +
      '"我不问你为什么，"他说，"我只想知道，你记不记得那条路。"',
    cond: (s) => ensure(s).karma >= 3,
    opts: [
      { t: '认下来（业 −2，道行 +6）',
        res: '你说了那天的天气、那条路的走向。他听完，把纸收了。走的时候他说了句"多谢"，谢的是你认。',
        fx: (s) => { karma(s, -2); gainMerit(s, 6); log(s, 'deed', '有人拿当年的事来对质。你认了下来。'); } },
      { t: '说记不清（业 +1）',
        res: '他看了你很久，把纸折起来：「记不清也好。」',
        fx: (s) => { karma(s, 1); log(s, 'evil', '有人来对质，你说记不清。'); } },
    ],
  },
  {
    id: 'k_grandson',
    scenes: [ANY],
    title: '债主的孙子',
    body:
      '一个少年站在山门口，手里捧着一样东西——是你当年从别人手里拿走的东西。\n' +
      '"我祖父死了，"他说，"死前说，这东西该还。"\n' +
      '他不知道你叫什么。他只知道东西在这儿。',
    cond: (s) => ensure(s).karma >= 2,
    opts: [
      { t: '还给他（−10 灵石，业 −2）', cond: (s) => ensure(s).lingshi >= 10,
        res: '他接过去，掂了掂，问：「那我祖父的东西呢？」你说没有了。他点点头，把东西收进怀里。',
        fx: (s) => { addLingshi(s, -10); karma(s, -2); log(s, 'deed', '债主的孙子来讨东西。你给了十枚灵石。'); } },
      { t: '不给',
        res: '他把东西收回去，说："那我再等等。"——他等得起，你不一定。',
        fx: (s) => { karma(s, 1); log(s, 'evil', '债主的孙子来讨东西，你没有给。'); } },
    ],
  },
  {
    id: 'k_mirror',
    scenes: [ANY],
    title: '一样的做法',
    body:
      '山下有人在你常走的路上做跟你一样的事。\n' +
      '手法都是现学的，学得很像，连那点多余的动作都像。\n' +
      '有人来报信，说那人已经得了手。',
    cond: (s) => ensure(s).karma >= 4,
    opts: [
      { t: '去拦（业 −2，道行 −8）',
        res: '拦下来了。对方退了，受了伤，没死。你自己这十年也没坐住。',
        fx: (s) => { karma(s, -2); gainMerit(s, -8); spend(s, 5); log(s, 'deed', '有人在学你做的事。你去拦了。'); } },
      { t: '不管',
        res: '你没有去。半年后，山下多了第二个做同样事的人。',
        fx: (s) => { karma(s, 1); log(s, 'evil', '有人在学你做的事。你没有去拦。'); } },
    ],
  },
  {
    id: 'k_mercy',
    scenes: [ANY],
    title: '有人替你扛了',
    body:
      '你听说当年那桩事，最后是另一个人认下的。\n' +
      '他替你扛了，你到今天才知道——知道是因为他快不行了。\n' +
      '床前的人说：不必谢，我只是当时在场。',
    cond: (s) => ensure(s).karma >= 3,
    opts: [
      { t: '守他到最后（悟 +2，业 −2）',
        res: '你守了七天。他走的时候手里攥着你的袖子。',
        fx: (s) => { ensure(s).wu += 2; karma(s, -2); spend(s, 2); log(s, 'bond', '有人替你扛过一桩事。你守他到最后。'); } },
      { t: '去都没去',
        res: '消息是别人说的。你听完，点了点头，接着做自己的事。',
        fx: (s) => { karma(s, 1); log(s, 'evil', '有人替你扛过一桩事。你连他最后一面都没去。'); } },
    ],
  },
  {
    id: 'k_price',
    scenes: [ANY],
    title: '到期要付了',
    body:
      '夜里你梦见那座台。守台的人没拦你，只是数了三下。\n' +
      '第三下之后他说：你欠的，要按老账算。\n' +
      '你醒了。窗外天还没亮，手是凉的。',
    cond: (s) => ensure(s).karma >= 5,
    opts: [
      { t: '散一部分功业换干净（道行 −24，业 −4）',
        res: '你把攒的东西一件件散出去。散到最后，胸口那块地方空了，也不疼。',
        fx: (s) => { karma(s, -4); gainMerit(s, -24); log(s, 'omen', '你散了一部分功业，换夜里能睡得着。'); } },
      { t: '扛着',
        res: '你决定扛。扛着的时候，人得有点事做——你从明天起练功。',
        fx: (s) => { karma(s, 1); ensure(s).wu += 2; log(s, 'evil', '你知道欠的要按老账算。你决定扛着。'); } },
    ],
  },
];

/* --------------------------- 山里不怀好意的人 ---------------------------
 * 每一世随机生成的七个人里，几乎总有一两个夺舍者、攀附者、竞争者、
 * 半真话的散修。以前他们只挂在人物页上，路上撞不到；
 * 这里让他们真的找上门来——会要你的寿元、你的时间、你的灵石。
 * 卡片不写死名字：body / res / fx 都从当前这一世的 folk 里找人。 */
function foeOf(state, arch) {
  const l = initWorld(state);
  return l.folk.find((f) => f.arch === arch && f.state === '在山里') || null;
}
function foeBond(f, n) {
  if (f) f.bond = Math.max(0, Math.min(8, (f.bond || 0) + n));
}
const foeName = (f, fallback = '那个人') => (f ? f.name : fallback);

export const FOE_CARDS = [
  {
    id: 'f_seizer',
    scenes: [ANY],
    ageMin: 18,
    cond: (s) => !!foeOf(s, 'seizer'),
    title: '夜里敲门的人',
    body: (s) => {
      const f = foeOf(s, 'seizer');
      return `${foeName(f)}站在灯照不到的地方，声音很轻：「你这段寿元，空着也是空着。借我八年，我拿东西换。」`;
    },
    opts: [
      {
        t: '把门关上',
        res: (s) => {
          const f = foeOf(s, 'seizer');
          return `你把门闩落下。门外静了很久，然后有脚步声走远。${f ? f.name + '那一晚没有再敲。' : ''}`;
        },
        fx: (s) => {
          const f = foeOf(s, 'seizer');
          ensure(s).wu += 1;
          foeBond(f, -2);
          log(s, 'deed', `${foeName(f)}夜里来借寿元，你把门关上了。`, f ? f.id : undefined);
        },
      },
      {
        t: '借他八年（−8 年，得一枚玉）',
        cond: (s) => yearsLeft(s) > 12,
        res: (s) => {
          const f = foeOf(s, 'seizer');
          return `你应了。他伸手按在你腕上，凉得像井水。${foeName(f, '他')}留下一枚玉，走的时候没有回头。`;
        },
        fx: (s) => {
          const f = foeOf(s, 'seizer');
          spend(s, 8);
          addItem(s, 'jade', 1);
          foeBond(f, -1);
          log(s, 'evil', `你把八年寿元借给了${foeName(f)}，换回一枚玉。`, f ? f.id : undefined);
        },
      },
    ],
  },
  {
    id: 'f_climber',
    scenes: [ANY],
    ageMin: 18,
    cond: (s) => !!foeOf(s, 'climber'),
    title: '提在门口的东西',
    body: (s) => {
      const f = foeOf(s, 'climber');
      return `${foeName(f)}提着一包东西站在你门口，笑得比平时低：「师兄，替我在内门说一句。就一句。」`;
    },
    opts: [
      {
        t: '让他自己走',
        res: (s) => {
          const f = foeOf(s, 'climber');
          return `你说：路自己走。${foeName(f, '他')}提来的东西又提了回去，脸上的笑收了。`;
        },
        fx: (s) => {
          const f = foeOf(s, 'climber');
          ensure(s).wu += 1;
          foeBond(f, -2);
          log(s, 'deed', `${foeName(f)}要你替他引荐，你让他自己走。`, f ? f.id : undefined);
        },
      },
      {
        t: '替他说一句（−1 年，得 6 灵石）',
        res: () => '你在内门替他递了话。他留下六枚灵石，往后见你，腰弯得比从前更低了。',
        fx: (s) => {
          const f = foeOf(s, 'climber');
          spend(s, 1);
          addLingshi(s, 6);
          foeBond(f, 1);
          log(s, 'deed', `你替${foeName(f)}在内门说了一句。他留下六枚灵石。`, f ? f.id : undefined);
        },
      },
    ],
  },
  {
    id: 'f_rival',
    scenes: [ANY],
    ageMin: 18,
    cond: (s) => !!foeOf(s, 'rival'),
    title: '人前的一柄剑',
    body: (s) => {
      const f = foeOf(s, 'rival');
      return `${foeName(f)}在人前把剑横过来：「都说你进境快。比一场，输的人以后绕道走。」`;
    },
    opts: [
      {
        t: '不接',
        res: (s) => {
          const f = foeOf(s, 'rival');
          return `你说不接。${foeName(f, '他')}冷笑着把剑收了。那天夜里你把自己的剑练到天明。`;
        },
        fx: (s) => {
          const f = foeOf(s, 'rival');
          ensure(s).wu += 2;
          foeBond(f, -1);
          log(s, 'deed', `${foeName(f)}当众邀你比剑，你没有接。`, f ? f.id : undefined);
        },
      },
      {
        t: '接他的剑（−1 年）',
        res: (s) => {
          const f = foeOf(s, 'rival');
          return `你接了。石阶上过了十几招，最后半招是你压住的。${foeName(f, '他')}收剑的时候，脸是白的。`;
        },
        fx: (s) => {
          const f = foeOf(s, 'rival');
          spend(s, 1);
          gainMerit(s, 4);
          ensure(s).wu += 1;
          foeBond(f, -1);
          log(s, 'deed', `你和${foeName(f)}当众比了一场，胜了半招。`, f ? f.id : undefined);
        },
      },
    ],
  },
  {
    id: 'f_halftruth',
    scenes: [ANY],
    ageMin: 18,
    cond: (s) => !!foeOf(s, 'halftruth'),
    title: '六枚灵石一句真话',
    body: (s) => {
      const f = foeOf(s, 'halftruth');
      return `${foeName(f)}把你叫到一边，压低声：「后山那处的东西，我知道在哪。六枚灵石，一句真话。」`;
    },
    opts: [
      {
        t: '不听他的',
        res: (s) => {
          const f = foeOf(s, 'halftruth');
          return `你说不买。${foeName(f, '他')}耸耸肩，把话咽回去，临走前还是漏了半句。你把那半句记住了。`;
        },
        fx: (s) => {
          const f = foeOf(s, 'halftruth');
          ensure(s).wu += 1;
          foeBond(f, -2);
          log(s, 'deed', `${foeName(f)}要卖你后山的消息，你没买。`, f ? f.id : undefined);
        },
      },
      {
        t: '给他六枚灵石（−6 灵石）',
        cond: (s) => (ensure(s).lingshi || 0) >= 6,
        res: () => '他收了灵石，指了半座山。你按他说的走了一趟，挖到两株药，也发现他少说了一条岔路。',
        fx: (s) => {
          const f = foeOf(s, 'halftruth');
          spendLingshi(s, 6);
          addItem(s, 'herb', 2);
          ensure(s).wu += 1;
          foeBond(f, 1);
          log(s, 'omen', `你花六枚灵石向${foeName(f)}买了一句真话。他只说了七分。`, f ? f.id : undefined);
        },
      },
    ],
  },
];

/* ------------------------------- 名单 -------------------------------
 * 业力够重的人，会收到一张纸。纸上写着他什么时候到。
 * 这不是随机事件，是一笔"到期日"：从收到那天起，你渡劫就少 6%。
 */
export const HUNT_GAP = 47;

export const huntOf = (state) => ensure(state).hunt || null;

const HUNT_FAMILIES = ['崔家', '许家', '一个姓何的人', '山那边的一户人'];

function huntCard(state) {
  const l = ensure(state);
  const who = HUNT_FAMILIES[(l.karma || 0) % HUNT_FAMILIES.length];
  return {
    id: 'h_hunt',
    kicker: '名单',
    noVoice: true,
    title: '名单上多了一行',
    body:
      '山门外的墙上贴了一张纸。你没走近，就看见了自己的名字。\n' +
      '名字下面一行是朱笔：\n' +
      `「${who}三子 · 金丹 · ${HUNT_GAP} 年后抵达。」\n` +
      '字写得很端正，笔画压得齐，抄的人练过很多遍。',
    opts: [
      {
        t: '把东西还回去',
        cond: (s) => {
          const b = ensure(s).bag;
          return !!(b.pill || b.jade || b.charm);
        },
        fx: (s) => {
          const l2 = ensure(s);
          const b = l2.bag;
          if (b.pill) b.pill -= 1;
          else if (b.jade) b.jade -= 1;
          else if (b.charm) b.charm -= 1;
          l2.karma = Math.max(0, (l2.karma || 0) - 2);
          l2.hunt = null;
          log(s, 'deed', '你把一件东西放在山门口。第二天下雨，纸被冲掉了。');
        },
        res:
          '你把东西放在山门口，没等人来。第二天下雨，纸被冲掉了。\n' +
          '你不知道他们收了没有。你只知道，那一行字不再贴在那里。',
      },
      {
        t: '不认',
        fx: (s) => {
          const l2 = ensure(s);
          l2.hunt = { at: l2.year + HUNT_GAP, who, arrived: false };
          log(s, 'evil', `你把那张纸撕了。名单上多了一行，写着 ${l2.hunt.at} 年。`);
        },
        res:
          '你把纸撕了。撕到一半，看见下面还有一层——原来不是一张。\n' +
          '你把两半都塞进袖子里。回去的路上，一直觉得袖子里有东西在动。',
      },
      {
        t: '先躲几年',
        fx: (s) => {
          const l2 = ensure(s);
          l2.span -= 3;
          l2.hunt = { at: l2.year + HUNT_GAP + 10, who, arrived: false };
          log(s, 'omen', '你在山上多待了三年。那张纸没走，只是被雨泡软了。');
        },
        res:
          '你在山上多待了三年。回来的时候，纸还在，只是被雨泡软了。\n' +
          '上面的日子往后挪了十年。你算了算，够你修到元婴——如果一切顺利。',
      },
    ],
  };
}

/* 名单到期：人已经站在山门外。这一面必须能了结——
 * 原来 busy() 用 hunt 堵出门，可名单一旦到期就永远堵着，玩家再也走不出山门。
 * 现在只把「到期」当成一次必须处理的会面，处理完 hunt 清掉。 */
function huntArrivedCard(state) {
  const l = ensure(state);
  const who = l.hunt && l.hunt.who ? l.hunt.who : '那家人';
  return {
    id: 'h_arrive',
    kicker: '名单',
    noVoice: true,
    title: '山门外站着人',
    body:
      `${who}的人到了。三个人，没有带刀，站在山门外那块青石旁边。\n` +
      '领头的把一张纸按在门上：「名字是你的。跟我们走一趟，或者把事在这里了了。」',
    opts: [
      {
        t: '把东西还回去',
        cond: (s) => {
          const b = ensure(s).bag;
          return !!(b.pill || b.jade || b.charm);
        },
        res: '你把东西放在青石上，退后三步。领头的看了一眼，把纸收了。他们走的时候，没有回头。',
        fx: (s) => {
          const l2 = ensure(s);
          const b = l2.bag;
          if (b.pill) b.pill -= 1;
          else if (b.jade) b.jade -= 1;
          else if (b.charm) b.charm -= 1;
          l2.karma = Math.max(0, (l2.karma || 0) - 2);
          l2.hunt = null;
          log(s, 'deed', '名单上的人到了山门外。你把东西还了回去，他们走了。');
        },
      },
      {
        t: '赔一笔灵石（−30 枚）',
        cond: (s) => lingshiOf(s) >= 30,
        res: '你把三十枚灵石装在布袋里递出去。领头的掂了掂，说：「账清了。」',
        fx: (s) => {
          spendLingshi(s, 30);
          const l2 = ensure(s);
          l2.karma = Math.max(0, (l2.karma || 0) - 1);
          l2.hunt = null;
          log(s, 'deed', '名单上的人到了山门外。你赔了三十枚灵石，账清了。');
        },
      },
      {
        t: '让他们打一顿（−8 年）',
        res: '你没有还手。他们打得很准，没有伤要害。领头的最后说：「这一下，算我们替死人收的。」',
        fx: (s) => {
          const l2 = ensure(s);
          l2.span -= 8;
          l2.karma = Math.max(0, (l2.karma || 0) - 1);
          l2.hunt = null;
          log(s, 'omen', '名单上的人到了山门外。你挨了一顿，他们收了手。');
        },
      },
      {
        t: '闭门不见（−3 年，他们等得起）',
        res: '你关了山门。他们在外面站了三天，最后走了。你知道他们还会回来。',
        fx: (s) => {
          const l2 = ensure(s);
          l2.span -= 3;
          l2.hunt = { at: l2.year + HUNT_GAP, who: l2.hunt.who, arrived: false };
          l2.seen.h_arrive = 0; // 下一轮到期时，这张卡还要能再来
          log(s, 'omen', '名单上的人到了山门外。你闭门不见，他们走了。');
        },
      },
    ],
  };
}

/* =============================== 因果账 ===============================
 * 借钱、救人、结仇，都不是当场结算完就没了。记成一条账，到了日子，
 * 人和事自己会找上门；过了宽限还没了，就在身上留个印。
 * 四类：
 *   debt   借出去的钱（谁欠你）
 *   favor  别人欠你的人情（谁记着你）
 *   grudge 别人记着你的仇（谁在等你）
 *   pact   双方说好的事（还没完的约）
 * 注意这里的「欠 / 恩」是从玩家这一侧看的：debt 是别人欠你钱，
 * favor 是别人欠你人情；不是「你欠别人」。
 * 用函数声明而非 const：data_ledger.js 与本文件相互引用，调用时得能取到。
 */
export const LEDGER_KINDS = {
  debt: { name: '债', color: '#c8b48a', hint: '借出去的钱，到日子会回来，也可能回不来。' },
  favor: { name: '恩', color: '#8fbfa8', hint: '别人欠你的。你可以收，也可以免。' },
  grudge: { name: '仇', color: '#c0705a', hint: '他记着你。到了日子，他会来。' },
  pact: { name: '约', color: '#9a92b8', hint: '说好的事。到期没办，关系就淡一层。' },
};
export const LEDGER_GRACE = 12; // 到期后再宽限这些年；过了就是真的了

export function ledgerAdd(state, e) {
  const l = ensure(state);
  if (!e || !e.id) return null;
  // 了过的、散过的，不再挂第二遍
  if (l.ledgerDone[e.id] || l.ledgerLost[e.id]) return null;
  const have = l.ledger.find((x) => x.id === e.id);
  if (have) return have;
  // 晚开的账，别把到期日排到寿元后面去。
  // 高境界一次跨几十年，七十岁才摆到面前的开头，再按「六年后再还」
  // 就永远等不到了；余寿不多时把期限收进还能看见的范围。
  // 余寿只剩一两年时，上面那个「至少两年」会越过寿元：再拿 span 收一道，
  // 让这笔账最晚在死的那一年到期，而不是死在它前面。
  const span = l.span || 80;
  const left = Math.max(0, span - l.year);
  const horizon = Math.min(span, l.year + Math.max(2, Math.floor(left * 0.6)));
  const rawDue = Number.isFinite(e.due) ? e.due : l.year + 8;
  const row = {
    id: e.id,
    chain: e.chain || e.id,
    kind: LEDGER_KINDS[e.kind] ? e.kind : 'favor',
    who: e.who || null,
    name: e.name || (e.who && (NPCS[e.who] || {}).name) || '那个人',
    amount: Math.max(1, Math.round(Number(e.amount) || 1)),
    opened: l.year,
    // 下界也得钳住：内容若把 due 写成过去（或比寿元还早的 0），
    // 账就会以 due < opened 的样子挂上去，「还剩 0 年」却永远排在队尾。
    // 排到过去就当今年到期，让它尽快露一次面。
    due: Math.max(l.year, Math.min(rawDue, horizon)),
    scene: e.scene || ANY,
    note: e.note || '',
    stage: Math.max(0, Math.floor(Number(e.stage) || 0)),
    // 同一条链分岔之后，回响只认自己那一支。老链没有这个字段，行为不变。
    branch: e.branch || null,
    shown: -99,
  };
  l.ledger.push(row);
  if (row.note) log(state, 'omen', `${row.name}这件事，记进账里了：${row.note}。`, row.who);
  return row;
}

/** 账上还挂着的，按到期日排 */
export const ledgerActive = (state) =>
  ensure(state).ledger.slice().sort((a, b) => (a.due - b.due) || (a.opened - b.opened));

export const ledgerLeft = (state, e) => Math.max(0, (e && e.due ? e.due : 0) - ensure(state).year);
export const ledgerIsDue = (state, e) => !!e && ensure(state).year >= e.due;

/** 了结一条账：done = 收了/还了/翻篇；how 传其它值就是散账 */
export function ledgerSettle(state, id, how = 'done') {
  const l = ensure(state);
  const i = l.ledger.findIndex((x) => x.id === id);
  if (i < 0) return false;
  const e = l.ledger[i];
  l.ledger.splice(i, 1);
  if (how === 'done') {
    l.ledgerDone[id] = l.year;
    // G-05 承业：每清一笔账额外道行 +2
    const sm = fates.settleMerit(state);
    if (sm > 0) gainMerit(state, sm);
  } else {
    l.ledgerLost[id] = { year: l.year, why: how, name: e.name, note: e.note, kind: e.kind };
  }
  return true;
}

/** HUD / 近事 / 面板共用的一眼数 */
export function ledgerSummary(state) {
  const l = ensure(state);
  const list = l.ledger || [];
  const due = list.filter((e) => l.year >= e.due);
  const soon = list.filter((e) => e.due > l.year && e.due - l.year <= 3);
  const next = list.slice().sort((a, b) => a.due - b.due)[0] || null;
  return { n: list.length, dueN: due.length, soonN: soon.length, due, soon, next, list };
}

/* --------------------------- 账本可操作（账本 2.0） ---------------------------
 * 欠、恩、仇、约不只是记录：每一条挂着的事，都能在「因果」里亲手处置——
 *   了（提前了结，按类给代价/收获） · 以物抵（药/符 顶账） ·
 *   缓几年（延期，落一点人情，最多两次） · 推掉（赖账：业 +1、亲疏 −8、问心 −2%）。
 * 清账得问心加成（每条 +1%，上限 +5%）；推掉或拖过期损问心（推掉 −2%、过期 −1%，上限 −6%）。
 * 问心直接进渡劫率（tribScore），并写进大限判词。
 * 链账保护：有回响卡的链，第一次回响露面之前不给「提前了结 / 以物抵」，
 * 免得三幕线还没开始就被账本按钮吃掉；缓/推照旧（推掉仍要付代价）。 */
export function ledgerMood(state) {
  const l = ensure(state);
  const done = Object.keys(l.ledgerDone || {}).length;
  const lostVals = Object.values(l.ledgerLost || {}).map((v) => (typeof v === 'number' ? { why: 'lapsed' } : v));
  const refused = lostVals.filter((v) => v && v.why === 'refused').length;
  const lapsed = lostVals.filter((v) => v && v.why === 'lapsed').length;
  const upBase = Math.min(0.05, done * 0.01);
  const up = Math.min(0.08, upBase * fates.moodUpMul(state));
  const down = Math.min(0.06, refused * 0.02 + lapsed * 0.01);
  return { done, refused, lapsed, up, down, delta: up - down };
}

/* 这条账是不是「有回响的链账」。普通欠/恩/仇/约的 chain 可能等于 id，
 * 但 LEDGER_RETURNS 里没有它，按非链账处理，行为完全不变。 */
function ledgerChainReturns(e) {
  const list = e && e.chain ? LEDGER_RETURNS[e.chain] : null;
  return Array.isArray(list) && list.length ? list : null;
}

/* 链账是否已经露过面：第一次回响弹过（shown / chainSeen 记过年份），
 * 或者已经挂到第二笔（stage >= 1）。缓几年会把 shown 重置成 -99，
 * 所以另记一个 chainSeen 年份，别让「缓过」把保护又打开。 */
function ledgerChainSeen(e) {
  if (!ledgerChainReturns(e)) return true;
  const seen = Number(e.chainSeen);
  if (Number.isFinite(seen) && seen >= 0) return true;
  const shown = Number(e.shown);
  if (Number.isFinite(shown) && shown >= 0) return true;
  return Math.floor(Number(e.stage) || 0) >= 1;
}

/* 链账在到期之前、第一次回响露面之前，不允许「提前了结 / 以物抵」。
 * 到期之后按常规可结（Q7：不跟「债主上门」抢那一面）。 */
function ledgerChainLocked(l, e) {
  return !!e && l.year < e.due && !ledgerChainSeen(e);
}

/* ---- 账本 2.0 二阶段（K-17）：转 / 替还 / 以命抵 ---------------------------------
 * 了结 / 以物抵 / 缓 / 推掉 之外，再给账本几条活路：
 *   转：转成别类（债→情、仇→约），或转给另一个认得的人（债/情 换主）；
 *   替还：托一位信得过的人（同行者，或亲疏 ≥ 30）替你出面把账了了；
 *   以命抵 / 背业清账：折 2+amount 年寿元，或背 2 点业，立刻两清。
 * 链账（有回响卡的）不参与「转」——回响正文按原对象/原型写死，换 who/kind 会把故事读串；
 * 未露面的链账也不给「替还 / 以命抵 / 背业」，与了结同一道闸。每一步都带代价。 */
const KIND_TURN = {
  debt: { to: 'favor', label: '转成情', note: '免了这笔钱，换他记你一份人情', favor: 2, deed: '你没要那笔钱，换了他记你一份人情' },
  grudge: { to: 'pact', label: '转成约', note: '坐下来把仇说成一桩说好的事', favor: 1, deed: '你把那口气压下来，和他说成了一桩约' },
};

/** 账本里能托付的人：见过、还在山上、不是这条账的对象；同行者优先，其次亲疏高 */
function ledgerMates(state, excludeId, needTrusted) {
  const list = (personList(state) || []).filter((p) => p && p.seen && !p.gone && p.id !== excludeId);
  const pool = needTrusted ? list.filter((p) => p.inParty || (p.favor || 0) >= 30) : list;
  if (!pool.length) return null;
  return pool.slice().sort((a, b) => ((b.inParty ? 1 : 0) - (a.inParty ? 1 : 0)) || ((b.favor || 0) - (a.favor || 0)) || String(a.id).localeCompare(String(b.id)))[0];
}

/** 这条账现在能怎么动：了结要给什么/收什么、以物抵有没有货、能不能缓/推。UI 与执行共用一份。 */
export function ledgerOffers(state, e) {
  const l = ensure(state);
  if (!e) return null;
  const amount = Math.max(1, e.amount || 1);
  const due = l.year >= e.due;
  const tools = l.lingshi || 0;
  const namedBarter = Object.keys(l.items || {})
    .find((id) => (l.items[id] || 0) > 0 && /^(p_|t_|c_)/.test(id)) || null;
  const have = ((l.bag && l.bag.herb) || 0) + ((l.bag && l.bag.charm) || 0) + (namedBarter ? 1 : 0);
  const rolled = e.rolled || 0;
  const chainLock = ledgerChainLocked(l, e);
  const smul = fates.settleLingshiMul(state);
  let settle;
  if (e.kind === 'debt') {
    const gain = Math.round((amount + (due ? 1 : 0)) * smul);
    settle = { key: 'settle', label: `催还（灵石 +${gain}）`, ok: true, note: due ? '到期了，本息一起收' : '提前催账，落一点人情' };
  } else if (e.kind === 'favor') {
    const gain = Math.round((2 + amount * 2) * smul);
    settle = { key: 'settle', label: `收下（灵石 +${gain}）`, ok: true, note: '把人情换成实在的' };
  } else if (e.kind === 'grudge') {
    const cost = 2 + amount;
    settle = { key: 'settle', label: `赔礼（灵石 −${cost}）`, ok: tools >= cost, note: '登门赔个礼：业 −1，对方消气' };
  } else {
    const cost = 1 + amount;
    settle = { key: 'settle', label: `践约（灵石 −${cost}）`, ok: tools >= cost, note: '提前把说好的事办了' };
  }
  if (chainLock) {
    settle.ok = false;
    settle.note = '链上的旧事还没找上门：等回响卡来过，或到期之后再了。';
  }
  // K-17 二阶段：转 / 替还 / 以命抵 / 背业 的可选性与代价（UI 与执行共用这一份）
  const k17Chain = !!ledgerChainReturns(e);
  const helper = ledgerMates(state, e.who, true);
  const mate = k17Chain ? null : ledgerMates(state, e.who, false);
  const turnDef = k17Chain ? null : KIND_TURN[e.kind];
  const lifeCost = 2 + amount;
  const lifeLeft = Math.max(0, (l.span || 80) - l.year);
  const lockNote = '链上的旧事还没找上门：等回响卡来过，或到期之后再了。';
  return {
    settle,
    barter: {
      key: 'barter', label: '以物抵（药/符/丹 −1）', ok: have >= 1 && !chainLock,
      note: chainLock
        ? '链上的旧事还没找上门：等回响卡来过，或到期之后再抵。'
        : '拿一味药、一张符，或一颗炼好的丹顶了这一笔',
      named: namedBarter,
    },
    roll: { key: 'roll', label: `缓几年（到第 ${e.due + 4} 年）`, ok: !due && rolled < 2, note: '往后推四年，落一点人情；最多缓两回' },
    refuse: { key: 'refuse', label: '推掉（业 +1）', ok: true, note: '赖账：业 +1、亲疏 −8、问心 −2%' },
    // K-17 二阶段：转（转成别类 / 转给别人）、替还（他人代还）、以命抵 / 背业清账
    turn: turnDef ? { key: 'turn', label: turnDef.label, ok: true, note: turnDef.note } : null,
    transfer: !k17Chain && mate && (e.kind === 'debt' || e.kind === 'favor')
      ? { key: 'transfer', label: `转给${mate.name}`, ok: true, note: `把这条账转到${mate.name}名下：旧账换了个名字，还在` }
      : null,
    standin: helper ? { key: 'standin', label: `托${helper.name}代还`, ok: !chainLock, note: chainLock ? lockNote : `请${helper.name}替你出面：账两清，你欠他一份人情` } : null,
    life: { key: 'life', label: `以命抵（寿 −${lifeCost} 年）`, ok: !chainLock && lifeLeft > lifeCost, note: chainLock ? lockNote : lifeLeft > lifeCost ? `折 ${lifeCost} 年寿元，立刻两清` : `余寿只剩 ${lifeLeft} 年，再折就没命了` },
    karma: { key: 'karma', label: '背业清账（业 +2）', ok: !chainLock, note: chainLock ? lockNote : '把账背成业：业 +2，立刻两清' },
    // G-08 账本抵偿检定：以既有属性（境/道行/悟/心魔/人情）掷一次成算。
    // 旧四动作一个不改；成则不耗物两清，败则损灵石/亲疏并另记一笔仇账。
    risk: (() => {
      const rp = riskRateParts(state, 'ledger', { who: e.who });
      return {
        key: 'risk',
        label: `抵偿检定（成算 ${rp.pct}%）`,
        ok: !chainLock,
        note: chainLock
          ? lockNote
          : `成：不耗物两清 · 败：灵石 −2、亲疏 −6、结仇：${e.who ? (e.name || '对方') : '对方'}另记一笔仇账 · 成算 ${rp.pct}%（${rp.factorText}）`,
        pct: rp.pct,
        factorText: rp.factorText,
      };
    })(),
    // G-05 命格专属的那一个动作（守财奴加收利钱 / 残卷翻背面 / 福缘先帮一把 / 情种把话说开 / 天煞一刀两断）
    fate: fates.ledgerOffer(state, e, chainLock),
    chainLock,
  };
}

/** 动手处理一条账。返回 { ok, msg }；改动都落在 state 上，调用方负责 save/syncHud/重画面板。 */
export function ledgerAct(state, id, act) {
  const l = ensure(state);
  const e = (l.ledger || []).find((x) => x.id === id);
  if (!e) return { ok: false, msg: '这条账已经不在了。' };
  const who = e.name || '那个人';
  const amount = Math.max(1, e.amount || 1);
  const due = l.year >= e.due;
  // 与 ledgerOffers 同一道闸：链账没露过面、又没到期，先在面板上置灰；
  // 这里再拦一次，避免直接调用 / 老 UI 绕过按钮把链故事提前吃掉。
  if ((act === 'settle' || act === 'barter') && ledgerChainLocked(l, e)) {
    return { ok: false, msg: '链上的旧事还没找上门。等回响卡来过，或到期之后再了。' };
  }
  if (act === 'fate') {
    const fr = fates.ledgerAct(state, e, { chainLock: ledgerChainLocked(l, e) });
    return fr || { ok: false, msg: '眼下没有命格可动的这一笔。' };
  }
  if (act === 'risk') {
    return riskLedgerOffset(state, id);
  }
  if (act === 'turn') {
    if (ledgerChainReturns(e)) return { ok: false, msg: '链上的旧事改不了类：等它自己找上门。' };
    const t = KIND_TURN[e.kind];
    if (!t) return { ok: false, msg: '这条账转不成别的。' };
    e.kind = t.to;
    e.note = e.note ? `${e.note}（${t.note}）` : t.note;
    if (e.who) addFavor(state, e.who, t.favor || 0);
    log(state, 'deed', `你把${who}这一笔${t.deed}。`, e.who);
    return { ok: true, msg: `这条账转成了「${LEDGER_KINDS[t.to].name}」。` };
  }
  if (act === 'transfer') {
    if (ledgerChainReturns(e)) return { ok: false, msg: '链上的旧事转不了手：得你自己了。' };
    if (e.kind !== 'debt' && e.kind !== 'favor') return { ok: false, msg: '只有借出去的钱和记着的人情能转手。' };
    const mate = ledgerMates(state, e.who, false);
    if (!mate) return { ok: false, msg: '身边没有能接手的熟人。' };
    const old = who;
    e.who = mate.id;
    e.name = mate.name;
    e.note = e.note ? `${e.note}（后来转到了${mate.name}名下）` : `后来转到了${mate.name}名下`;
    addFavor(state, mate.id, 2);
    log(state, 'deed', `你把${old}这一笔转到了${mate.name}名下。往后的账，你和他算。`, mate.id);
    return { ok: true, msg: `转给了${mate.name}。` };
  }
  if (act === 'standin') {
    if (ledgerChainLocked(l, e)) return { ok: false, msg: '链上的旧事还没找上门。等回响卡来过，或到期之后再托。' };
    const helper = ledgerMates(state, e.who, true);
    if (!helper) return { ok: false, msg: '身边没有信得过的人（同行者，或亲疏 ≥ 30）。' };
    const helperName = helper.name;
    const byHelper = () => addFavor(state, helper.id, 4);
    if (e.kind === 'debt') {
      const gain = amount + (due ? 1 : 0);
      const net = Math.max(0, gain - 2);
      const paid = addLingshi(state, net);
      if (e.who && !due) addFavor(state, e.who, -1);
      byHelper();
      ledgerSettle(state, e.id);
      log(state, 'deed', `你请${helperName}替你跑了一趟，从${who}那里收回了 ${gain} 块灵石，分了他 2 块。`, helper.id);
      return { ok: true, msg: `${helperName}替你把钱收回来了：${paid} 块（他留了 2 块跑腿）。` };
    }
    if (e.kind === 'favor') {
      const gain = 2 + amount * 2;
      const net = Math.max(0, gain - 2);
      const paid = addLingshi(state, net);
      if (e.who) addFavor(state, e.who, 1);
      gainMerit(state, 2);
      byHelper();
      ledgerSettle(state, e.id);
      log(state, 'deed', `你请${helperName}替你向${who}开了口，人情换成了 ${gain} 块灵石，分了他 2 块。`, helper.id);
      return { ok: true, msg: `${helperName}替你把这份人情收下了：${paid} 块（他留了 2 块跑腿）。` };
    }
    if (e.kind === 'grudge') {
      if (e.who) addFavor(state, e.who, 3);
      l.karma = Math.max(0, (l.karma || 0) - 1);
      byHelper();
      ledgerSettle(state, e.id);
      log(state, 'deed', `你请${helperName}出面给${who}赔了礼，那口气算揭过去了。你欠他一份人情。`, helper.id);
      return { ok: true, msg: `${helperName}替你赔了礼，仇揭过去了。回头记着还他这份情。` };
    }
    if (e.who) addFavor(state, e.who, 2);
    gainMerit(state, 2);
    byHelper();
    ledgerSettle(state, e.id);
    log(state, 'deed', `你请${helperName}替你把和${who}说好的事办了。你欠他一份人情。`, helper.id);
    return { ok: true, msg: `${helperName}替你把约践了。回头记着还他这份情。` };
  }
  if (act === 'life') {
    if (ledgerChainLocked(l, e)) return { ok: false, msg: '链上的旧事还没找上门。等回响卡来过，或到期之后再抵。' };
    const cost = 2 + amount;
    if (Math.max(0, (l.span || 80) - l.year) <= cost) return { ok: false, msg: `余寿不够折 ${cost} 年了。` };
    addSpanYears(state, -cost);
    ledgerSettle(state, e.id);
    log(state, 'deed', `你拿 ${cost} 年寿元抵了${who}那笔账。`, e.who);
    return { ok: true, msg: `折了 ${cost} 年寿元，这笔账两清。` };
  }
  if (act === 'karma') {
    if (ledgerChainLocked(l, e)) return { ok: false, msg: '链上的旧事还没找上门。等回响卡来过，或到期之后再背。' };
    l.karma = (l.karma || 0) + 2;
    ledgerSettle(state, e.id);
    log(state, 'deed', `你把${who}那笔账背成了业。业 +2，账两清。`, e.who);
    return { ok: true, msg: '背了 2 点业，这笔账两清。' };
  }
  if (act === 'settle') {
    const smul = fates.settleLingshiMul(state);
    if (e.kind === 'debt') {
      const gain = Math.round((amount + (due ? 1 : 0)) * smul);
      const paid = addLingshi(state, gain);
      if (e.who && !due) addFavor(state, e.who, -1);
      ledgerSettle(state, e.id);
      log(state, 'deed', `你找${who}把借出去的${gain}块灵石收了回来。`, e.who);
      return { ok: true, msg: `收回了 ${paid} 块灵石。` };
    }
    if (e.kind === 'favor') {
      const gain = Math.round((2 + amount * 2) * smul);
      const paid = addLingshi(state, gain);
      if (e.who) addFavor(state, e.who, 1);
      gainMerit(state, 2);
      ledgerSettle(state, e.id);
      log(state, 'deed', `你向${who}开了口，这份人情换成了 ${gain} 块灵石。`, e.who);
      return { ok: true, msg: `人情换成了 ${paid} 块灵石。` };
    }
    if (e.kind === 'grudge') {
      const cost = 2 + amount;
      if (!spendLingshi(state, cost)) return { ok: false, msg: `赔礼要 ${cost} 块灵石，你袋里不够。` };
      if (e.who) addFavor(state, e.who, 3);
      l.karma = Math.max(0, (l.karma || 0) - 1);
      ledgerSettle(state, e.id);
      log(state, 'deed', `你登门给${who}赔了礼，那口气算揭过去了。`, e.who);
      return { ok: true, msg: `赔了 ${cost} 块灵石，仇揭过去了。` };
    }
    const cost = 1 + amount;
    if (!spendLingshi(state, cost)) return { ok: false, msg: `践约要 ${cost} 块灵石，你袋里不够。` };
    if (e.who) addFavor(state, e.who, 2);
    gainMerit(state, 2);
    ledgerSettle(state, e.id);
    log(state, 'deed', `你和${who}说好的事，提前办了。`, e.who);
    return { ok: true, msg: `约提前践了，花了 ${cost} 块灵石。` };
  }
  if (act === 'barter') {
    const herb = (l.bag && l.bag.herb) || 0;
    const charm = (l.bag && l.bag.charm) || 0;
    const named = Object.keys(l.items || {})
      .find((id) => (l.items[id] || 0) > 0 && /^(p_|t_|c_)/.test(id)) || null;
    if (herb < 1 && charm < 1 && !named) {
      return { ok: false, msg: '袋里没有可抵账的东西（草药 / 符 各 1 件）。' };
    }
    let usedWord = '一味药';
    if (herb >= 1) addItem(state, 'herb', -1);
    else if (charm >= 1) { addItem(state, 'charm', -1); usedWord = '一张符'; }
    else {
      l.items[named] -= 1;
      if (l.items[named] <= 0) delete l.items[named];
      usedWord = `一颗${RECIPE_OUTPUT_NAMES[named] || (named.startsWith('t_') ? '符' : '丹')}`;
    }
    if (e.who) addFavor(state, e.who, 1);
    gainMerit(state, 1);
    ledgerSettle(state, e.id);
    log(state, 'deed', `你拿${usedWord}抵了${who}那笔账。`, e.who);
    return { ok: true, msg: '以物抵账，两清。' };
  }
  if (act === 'roll') {
    if (l.year >= e.due) return { ok: false, msg: '已经到期了，缓不了。' };
    if ((e.rolled || 0) >= 2) return { ok: false, msg: '这条账已经缓过两回了，再缓就成赖了。' };
    e.due += 4;
    e.shown = -99;
    e.rolled = (e.rolled || 0) + 1;
    if (e.who) addFavor(state, e.who, -1);
    log(state, 'omen', `你把${who}那件事往后推了四年。`, e.who);
    return { ok: true, msg: `往后推了四年（第 ${e.due} 年到期）。` };
  }
  if (act === 'refuse') {
    const rule = fates.refuseRule(state);
    if (e.who) addFavor(state, e.who, -8 + rule.extraFavor);
    if (rule.voidRefuse) {
      ledgerSettle(state, e.id, 'void');
      log(state, 'omen', `你推掉了${who}那笔账。命里无名，这一笔没人记。`, e.who);
      return { ok: true, msg: '推掉了。命里无名，这一笔没留下痕迹。' };
    }
    if (rule.extraKarma) l.karma = (l.karma || 0) + rule.extraKarma;
    ledgerSettle(state, e.id, 'refused');
    log(state, 'evil', `你推掉了${who}那笔账。红线松了一下，但没断。`, e.who);
    return { ok: true, msg: rule.extraKarma ? '推掉了。业多背了一分，亲疏大伤。' : '推掉了。业 +1，亲疏 −8，问心损了一分。' };
  }
  return { ok: false, msg: '不认得这个动作。' };
}


/** 到期的那一条，做成一张能直接弹的卡：正文与选项都从 LEDGER_RETURNS 取 */
export function ledgerEventFor(state, sceneId, preferPrefix = '') {
  const l = ensure(state);
  if (!l.ledger || !l.ledger.length) return null;
  const ready = l.ledger
    .filter((e) => {
      if (l.year < e.due || e.shown === l.year) return false;
      // 约定在某个地方了断的，先去那儿；过了两年还没碰上，就在哪儿都算数
      return e.scene === ANY || e.scene === sceneId || !sceneId || l.year >= e.due + 2;
    })
    .sort((a, b) => (a.due - b.due) || (a.opened - b.opened));
  if (!ready.length) return null;
  const pref = preferPrefix ? ready.find((x) => String(x.chain || '').startsWith(preferPrefix)) : null;
  const e = pref || ready[0];
  // 分岔账：只取这一支的回响。老链的回响没有 branch，filter 后仍是原表。
  const list = (LEDGER_RETURNS[e.chain] || []).filter((c) => !c.branch || c.branch === e.branch);
  if (!list.length) return null;
  // stage 可能是老档里的字符串 / 空值：先收回 0..末幕，别拿 NaN 去下标
  const stage = Math.min(Math.max(0, Math.floor(Number(e.stage)) || 0), list.length - 1);
  const card = list[stage];
  if (!card) return null;
  e.shown = l.year;
  // 链账第一次露面：留一个年份给 ledgerOffers 解锁「提前了结」。
  // 缓几年会把 shown 重置成 -99，chainSeen 不清，免得一缓又锁回去。
  e.chainSeen = l.year;
  const kd = LEDGER_KINDS[e.kind] || {};
  const opts = card.opts.map((o) => ({
    t: o.t,
    res: typeof o.res === 'function' ? (s) => o.res(s, e) : o.res,
    cond: o.cond ? (s) => o.cond(s, e) : undefined,
    // 选项里可能带 spend()（比如“把话说开（−1 年）”），那会走一次年度结算。
    // 人已经站在面前了，这一笔不能在结算途中按“过期没露面”销掉——所以
    // 只在点下去执行的这一小段挂上 resolving，try/finally 保证收回来。
    // 别在出卡时就挂：玩家按 Esc 关掉卡不会执行 fx，标记会永远留在账上，
    // 这一笔就再也不会被当成过期散账。
    fx: o.fx
      ? (s) => {
        // 预览只动副本，却拿着真的这条账：挂标记再抹掉会留下一个
        // resolving:0 的键。先记下原来有没有，收尾时原样还原。
        const had = Object.prototype.hasOwnProperty.call(e, 'resolving');
        e.resolving = 1;
        try { return o.fx(s, e); } finally {
          if (had) e.resolving = 0;
          else delete e.resolving;
        }
      }
      : (s) => {},
  }));
  // G-02：仇账到期多一条「拔剑了断」。走新卡牌斗法；赢了账清，输了折寿落伤，退了账还挂着。
  if (e.kind === 'grudge') {
    const nm = e.name || '仇家';
    const foe = { name: nm, sub: '因果 · 仇账到期', kind: 'grudge', amount: e.amount || 1 };
    const winFx = (s) => {
      ledgerSettle(s, e.id);
      const ll = ensure(s);
      ll.karma = Math.max(0, (ll.karma || 0) - 1);
      log(s, 'deed', `你把${nm}的旧账当面了结。`);
    };
    const loseFx = (s) => {
      addWound(s, { name: '仇家留下的伤', years: 2, pen: 0.18, note: '那口气他还没消。' });
      spend(s, 1, true);
      log(s, 'omen', `你和${nm}动了手，没占着便宜。`);
    };
    const fleeFx = (s) => {
      spend(s, 1, true);
      log(s, 'omen', `你在${nm}面前退开，旧账还挂着。`);
    };
    opts.push({
      t: '拔剑了断（斗法）',
      res: `你把手按在剑柄上，看着${nm}。`,
      // 事件卡走 duel 分支（由 UI 打开卡牌斗法）；校验 / 非 UI 路径同步跑完一场并落账，
      // 没打完就把 shown 复位，明年还会找上门。
      fx: (s) => {
        const ll = ensure(s);
        const row = (ll.ledger || []).find((x) => x.id === e.id);
        if (!row) return;
        const d = startDuel(s, 'legacy', { legacyFoe: foe, trigger: 'grudge' });
        let guard = 0;
        while (!d.over && guard < 10) {
          const r = cardDuelChoose(d, 'attack');
          if (!r || !r.ok) break;
          guard += 1;
        }
        const out = d.over || 'flee';
        duelSettleCard(s, d, { embedded: true, trigger: 'grudge', silent: true });
        if (out === 'win') winFx(s);
        else {
          if (out === 'lose') loseFx(s); else fleeFx(s);
          const still = ensure(s).ledger.find((x) => x.id === e.id);
          if (still) still.shown = -99;
        }
      },
      duel: {
        foe,
        win: { res: `你赢了${nm}。这一笔旧账，今天当着面算清。`, fx: winFx },
        lose: { res: `你被打退半步。${nm}的账还挂着，身上多了伤。`, fx: loseFx },
        flee: { res: `你退开半步。${nm}的旧账，今天没结。`, fx: fleeFx },
      },
    });
  }
  return {
    id: `lg_${e.id}_${stage}`,
    noVoice: true, // 账自己会说话，不用再按年纪加尾巴
    ledger: 1, // 事件卡上挂专属因果样式
    ledgerKind: e.kind,
    ledgerKindName: kd.name || '账',
    ledgerWho: e.name || '那个人',
    ledgerNote: e.note || '',
    kicker: `因果 · ${kd.name || '账'}`,
    sig: true, // 每条账了结，都是这一世的一块碑
    // 当面在哪儿，头图就是哪儿；没场景才退回这条线自己认的地方
    scene: sceneId || e.scene,
    who: e.name,
    art: (personDef(e.who) || {}).art || (NPCS[e.who] || {}).art || null,
    title: card.title,
    // 正文照旧按函数写；内容若写成字符串（scenes 那边本来就两种都收），这里别硬调
    body: typeof card.body === 'function' ? (s) => card.body(s, e) : card.body || '',
    opts,
  };
}

/* 因果的开头不能全靠抽签。一世里一条账都开不了头，账本就是空的，
 * 后面「到期、回响、了结」三套东西全没处落。
 * 十八周岁起（进山门后前三年内）必摆第一件开头在面前，之后每三年一件；全部见过就停。
 * 间隔从七年收到三年，是因为四十二条链排在一条队里：五年的队排到最后
 * 一条要两百多岁，很多人活不到那时候（A-17 实测 22 条一次未见）。
 * 第一件提前到 18 岁，是 W5-V 走查 P0-2：原来 22 岁起，玩家前三年看不到账本。
 * 只借一次抽卡位：同一年给了这一条，就不再给第二条。 */
export const LEDGER_OPENER_GAP = 3;
export function ledgerOpenerFor(state, sceneId) {
  const l = ensure(state);
  if (!Array.isArray(l.ledger)) l.ledger = [];
  const seenN = LEDGER_OPENERS.filter((e) => l.seen[e.id]).length;
  if (seenN >= LEDGER_OPENERS.length) return null;
  // 账本同时挂太多笔，到期回响会排成一条长队，把后面的开头和别的内容
  // 全堵在门口（A-17 实测：开链 20 条后，新的链开头到 100 岁后才露头）。
  // 手上未了结的账先压到 8 笔以内，再开新的。
  if ((l.ledger || []).length >= 8) return null;
  const due = 18 + seenN * LEDGER_OPENER_GAP;
  if (l.year < due) return null;
  if (l.openerAt === l.year) return null;
  // 只看下限：高境界一年顶五年，一次远行就可能跨过原卡的年龄上限。
  // 这几段开头写的都是「成年以后任何时候都成立」的事，不该因为走得快就永远错过。
  const open = LEDGER_OPENERS.filter((e) =>
    !l.seen[e.id] &&
    (!e.ageMin || l.year >= e.ageMin)
  );
  if (!open.length) return null;
  // 先给「这一场地方正好」的那条；之后过了两年还没碰上，就哪儿都算数。
  // 第一件（seenN=0）不放开地点：18 岁只有三条开头够岁数，按当前场景先给对应的那条。
  const fit = open.filter((e) =>
    e.scenes.includes(ANY) || e.scenes.includes(sceneId) || !sceneId || (seenN > 0 && l.year >= due + 2));
  const sorted = fit.length ? fit : open;
  // 固定队首会让每一世都只看见同一条前缀，42 条链里后 20 条永远轮不到
  // （A-17：22 条一次未见、首见 132–195 岁）。前三条仍按地方给，保住
  // 首小时三处记忆点；之后每条命从整条队列的随机一处开始轮。
  const firstIdx = LEDGER_OPENERS.indexOf(fit[0] ?? open[0]);
  let card = sorted[0];
  if (firstIdx >= 3) {
    // 轮的时候不再按「这一场地方正好」筛：开头卡的头图本来就用当前场景，
    // 地点只影响先给谁；筛下去会让 plaza/map 系的链到死都排不上。
    if (l.openerRot == null) l.openerRot = Math.floor(Math.random() * LEDGER_OPENERS.length);
    const N = LEDGER_OPENERS.length;
    const rot = l.openerRot % N;
    const rank = (e) => (LEDGER_OPENERS.indexOf(e) - rot + N) % N;
    card = [...open].sort((a, b) => rank(a) - rank(b))[0];
  }
  l.openerAt = l.year;
  l.seen[card.id] = 1;
  l.seenYear = l.seenYear || {};
  l.seenYear[card.id] = l.year;
  l.seenCount = l.seenCount || {};
  l.seenCount[card.id] = (l.seenCount[card.id] || 0) + 1;
  l.evCount += 1;
  l.lastEv = l.year;
  // 开头摆在哪儿，头图就用哪儿
  return sceneId ? { ...card, scene: sceneId } : card;
}

/** 新的一年：人走了就搁下；过了宽限还没了，就结个果 */
export function ledgerTick(state) {
  const l = ensure(state);
  const dn = l.drawN || 0; // drawEvent 数过的抽卡次数，同一年动作里不变
  const out = [];
  for (let i = l.ledger.length - 1; i >= 0; i--) {
    const e = l.ledger[i];
    // 这一笔正在当面了结（选项里可能带 spend，会走到这里），先别动它
    if (e.resolving) continue;
    // 人都不在山上，这账没法当面了：搁下，不算你的错
    if (e.who && isGone(l, e.who)) {
      l.ledger.splice(i, 1);
      l.ledgerLost[e.id] = { year: l.year, why: 'shelved', name: e.name, note: e.note, kind: e.kind };
      log(state, 'omen', `${e.name}走了。${e.note || '那条账'}，也就没人来收了。`, e.who);
      out.push(`${e.name}那条账，跟着人一起下了山。`);
      continue;
    }
    if (l.year <= e.due + LEDGER_GRACE) continue;
    // 高境界一次跨几年，会在同一个动作里连走好几次 worldTick；闭关和
    // 当年结算各走一次，按结算次数计，宽限在抽卡之前就耗尽了，账还没
    // 露过面就被销掉。这里改成按「真正抽过几次卡」计：同一个动作里的
    // 多次结算只算一次，留够三次抽卡机会再散账。
    if (e.waitAt === dn) continue;
    e.waitAt = dn;
    e.waited = (e.waited || 0) + 1;
    if (e.waited < 3) continue;
    l.ledger.splice(i, 1);
    l.ledgerLost[e.id] = { year: l.year, why: 'lapsed', name: e.name, note: e.note, kind: e.kind };
    if (e.kind === 'grudge') {
      // log('evil') 自己就记一点业，别再手加一次
      if (e.who) addFavor(state, e.who, -10);
      log(state, 'evil', `${e.name}记着的那口气，到最后也没消。`, e.who);
      out.push(`${e.name}那笔仇，到最后也没了。`);
    } else if (e.kind === 'debt') {
      log(state, 'omen', `${e.name}借的那笔灵石，到最后一回也没还上。`, e.who);
      out.push(`${e.name}借的那笔灵石，没回来。`);
    } else if (e.kind === 'pact') {
      if (e.who) addFavor(state, e.who, -5);
      log(state, 'omen', `你和${e.name}说好的事，谁都没再提。`, e.who);
      out.push(`你和${e.name}说好的事，谁也没再提。`);
    } else {
      if (e.who) addFavor(state, e.who, -4);
      log(state, 'omen', `${e.name}欠你的那份人情，慢慢也就淡了。`, e.who);
      out.push(`${e.name}欠你的那份人情，淡了。`);
    }
  }
  return out;
}

// 早年小事：只在前几年出，效果都小。单独一批，不和拜师/传承抢场子。
EVENTS.push(...EARLY);
// 这五张早年卡是因果链的种子：不给它们保底，后面二十多张续篇全是孤儿卡。
const EARLY_SEED_IDS = ['y_borrow', 'y_dog', 'y_noodle', 'y_cat', 'y_oldman'];
EVENTS.push(...CHAIN);
EVENTS.push(...CHAIN2);
EVENTS.push(...DAOX);
// 因果三链的开头：借出去、救下来、结下仇。回响不在这里，到期由 ledgerEventFor 给。
EVENTS.push(...LEDGER_OPENERS);
bindChapterHelpers({ ensure, addFavor, log, spend, gainMerit, addLingshi, ledgerAdd });
EVENTS.push(...RIVAL_CARDS);
// 后山见闻：只有这一世在门径里走到过某一层，才开得出对应的卡。
EVENTS.push(...TRIAL);
EVENTS.push(...ACT2);
// 事件扩展池（E-02/E-03/E-04）：多助手并行写入各自 ext 文件
EVENTS.push(...EVENTS_EXT, ...EVENTS_EXT2, ...EVENTS_EXT3, ...EVENTS_EXT4, ...EVENTS_EXT5, ...EVENTS_EXT6, ...EVENTS_EXT7, ...EVENTS_EXT8, ...EVENTS_EXT9, ...EVENTS_EXT10, ...EVENTS_EXT11, ...EVENTS_EXT12, ...EVENTS_EXT13, ...EVENTS_EXT14, ...EVENTS_EXT15, ...EVENTS_EXT16, ...EVENTS_EXT17, ...EVENTS_EXT18);
// 出身与灵根：进门时定下的两件事，往后几十年会自己找上来。
EVENTS.push(...ORIGIN_CARDS);
EVENTS.push(...SPIRIT_CARDS);
// 此生所求：立愿之后才开这一条愿的卡。没立愿 / 愿已了结，这些卡一张都不出。
EVENTS.push(...GOAL_CARDS);
// 修行路线：选了哪条路，才开那条路的三层卡。破境把下一层打开。
// data_way.js 不直接 import 这些 helper（会形成循环依赖），由这里注入。
bindWayHelpers({ ensure, bond, gainMerit, spend, addItem, addLingshi, spendLingshi, addWound, notePill, dungeonEcho, injuryOf, healDungeonInjury });
EVENTS.push(...WAY_CARDS);

function e5PersonKey(id) {
  const s = String(id || '');
  if (s.startsWith('w75_')) return s.slice(4);
  const m = /^lg_e5([a-z0-9]+)_open$/.exec(s);
  return m ? m[1] : '';
}

/* W7-E5：初遇（lg_e5*_open）与名场面（w75_*）的共享选卡口；只用既有 seen/年龄/cond。 */
function e5ArcCardFor(state, sceneId, onlyName = false) {
  const l = ensure(state);
  if (l.year < 18) return null;
  const scene = sceneId || 'map';
  const isE5 = (id) => (onlyName ? id.startsWith('w75_') : (id.startsWith('w75_') || /^lg_e5[a-z0-9]+_open$/.test(id)));
  const seenByPerson = {};
  for (const e of EVENTS) {
    const id = e.id || '';
    if (!l.seen[id] || !isE5(id)) continue;
    const p = e5PersonKey(id);
    if (p) seenByPerson[p] = (seenByPerson[p] || 0) + 1;
  }
  const cand = EVENTS.filter((e) => {
    const id = e.id || '';
    if (!isE5(id) || l.seen[id]) return false;
    if (e.ageMin && l.year < e.ageMin) return false;
    if (e.ageMax && l.year > e.ageMax) return false;
    const scenes = e.scenes || [e.scene || 'map'];
    if (!scenes.includes(ANY) && !scenes.includes(scene)) return false;
    if (e.cond) { try { if (!e.cond(state)) return false; } catch { return false; } }
    return !namesGone(l, e);
  });
  if (!cand.length) return null;
  const keyOf = (e) => {
    const id = String(e.id || '');
    const p = e5PersonKey(id);
    return [
      e.ageMax && e.ageMax - l.year <= 6 ? 0 : 1,
      seenByPerson[p] || 0,
      id.startsWith('w75_') ? 1 : 0,
      e.ageMax || 999,
      e.ageMin || 0,
      id,
    ];
  };
  cand.sort((a, b) => {
    const ka = keyOf(a), kb = keyOf(b);
    for (let i = 0; i < 5; i++) if (ka[i] !== kb[i]) return ka[i] - kb[i];
    return String(ka[5]).localeCompare(String(kb[5]));
  });
  return cand[0];
}

// W7-CAL 稀有层加权：E-14/15/16（a2e12/13/14，50 张）在中段池内加权抽取，
// 不改单卡文本/数值，只提高未见稀有卡先露面的机会。
const RARE_LAYER_RE = /^a2e1[234]_/;
const pickRareWith = (state, arr, p = 0.6) => {
  if (!arr || !arr.length) return null;
  const rare = arr.filter((e) => RARE_LAYER_RE.test(e.id || ''));
  if (rare.length && Math.random() < p) return fates.weightedPick(state, rare);
  return fates.weightedPick(state, arr);
};

// R-29 V-01：首三年副卡位——17–22 岁每年在主卡之外补 1 张 H-01（不占首卡/骨架位，不替换主卡，不改旧卡数据）。
// 主卡走完后由 scenes.js 调用；同年已出过 H-01 则跳过（l.h01At）。均匀抽样避免命格权重把某些钩子压到 0。
export function drawH01Side(state, sceneId) {
  const l = ensure(state);
  if (!l.origin) return null;
  if (l.year < 16 || l.year > 22) return null;
  if (l.year === (l.h01At || 0)) return null;
  l.seenYear = l.seenYear || {};
  l.seenCount = l.seenCount || {};
  const h01SeenN = EVENTS.reduce((n, e) => n + (e.id.startsWith('r27_h01_') && l.seen[e.id] ? 1 : 0), 0);
  if (h01SeenN >= 8) return null;
  const pool = EVENTS.filter((e) => {
    if (!e.id.startsWith('r27_h01_')) return false;
    if (e.scenes && !e.scenes.includes('any') && sceneId && !e.scenes.includes(sceneId)) return false;
    if (e.cond) { try { if (!e.cond(state)) return false; } catch { return false; } }
    if (e.once && l.seen[e.id]) return false;
    if (e.origin && e.origin !== l.origin) return false;
    if (e.spirit && !(state.spirit && e.spirit === state.spirit.element)) return false;
    if (e.goal && !(l.run && l.run.key === e.goal && !l.run.resolved)) return false;
    if ((l.seenCount[e.id] || 0) >= 2) return false;
    if (l.seen[e.id] && l.year - (l.seenYear[e.id] || 0) < 18) return false;
    if (e.ageMin && l.year < e.ageMin) return false;
    if (e.ageMax && l.year > e.ageMax) return false;
    return !namesGone(l, e);
  });
  if (!pool.length) return null;
  const c = pool[Math.floor(Math.random() * pool.length)];
  if (!c) return null;
  l.seen[c.id] = 1;
  l.seenYear[c.id] = l.year;
  l.seenCount[c.id] = (l.seenCount[c.id] || 0) + 1;
  l.h01At = l.year;
  l.evCount += 1;
  l.lastEv = l.year;
  return sceneId && c.scenes.includes('any') ? Object.assign({}, c, { scene: sceneId }) : c;
}

export function drawEvent(state, sceneId, force = false) {
  const l = ensure(state);
  syncDungeon(state); // 剑狱回山：有没接收的记录就先落账
  injuryOf(state); // 伤过了年限就当场清掉，别让它一直挂着
  flushEchoNext(state); // 去年留下的那句话，今年写进账本
  // 每一次「这一年该抽卡了」都记一笔。账本的宽限按它算，而不是按
  // annualTick / worldTick 的结算次数——一次跨五年会走五六次结算，
  // 却只有一次抽卡机会。
  l.drawN = (l.drawN || 0) + 1;

  // 抽卡口径先立好：越靠前的必见卡（出身 / 立愿 / 主线）也要能用同一套门禁。
  l.seenYear = l.seenYear || {};
  l.seenCount = l.seenCount || {};
  // 见过的事隔 18 年才能再撞一次，且一世最多两段（G-06 把冷却从 12/3 收紧）：
  // 池子靠"新卡"续命，绝不靠同一张卡反复来凑热闹。
  const notTooRecent = (id) =>
    (l.seenCount[id] || 0) < 2 && (!l.seen[id] || l.year - (l.seenYear[id] || 0) >= 18);
  const fits = (e) =>
    (e.scenes.includes(ANY) || e.scenes.includes(sceneId)) &&
    (!e.cond || e.cond(state)) &&
    (!e.once || !l.seen[e.id]) &&
    // 出身卡只开给那个出身，灵根卡只开给那一行灵根。
    // 整池兜底也走这里，不然一张山里的荒年会开给镇上的商户。
    (!e.origin || e.origin === l.origin) &&
    (!e.spirit || (state.spirit && e.spirit === state.spirit.element)) &&
    // 愿里的卡只开给立了这一愿、且愿还没了结的人。
    (!e.goal || (l.run && l.run.key === e.goal && !l.run.resolved)) &&
    notTooRecent(e.id) &&
    (!e.ageMin || l.year >= e.ageMin) &&
    (!e.ageMax || l.year <= e.ageMax);
  // G-05 命格权重：没选命格时与原来完全同一套均匀抽；选了才按命格偏置
  const pick = (arr) => (arr.length ? fates.weightedPick(state, arr) : null);
  const pickRare = (arr, p = 0.6) => pickRareWith(state, arr, p);
  // 0.9) 系统兜底：文本里点名的人已经下山/不在了，这张卡就不该再发。
  //      例：陈执事四十一岁调去后山，之后任何写着他名字的卡都不再出现。
  const clean = (e) => !namesGone(l, e);

  // 0.005a) 首账兜底：进山门后最迟 21 岁前给一次开链机会（W7-F6）。
  //        单抽卡/年时，18–20 岁的 wx_ 择路链卡会把 0.01b 的必见首账挤到
  //        27–30 岁；这里在切片池之前补一道 21 岁的兜底，18–20 岁仍按原顺序
  //        （立愿/择路/第一笔账），不改变双抽卡模拟里的既有节奏。
  if (l.year >= 21 && !wayPickDue(state) && !LEDGER_OPENERS.some((e) => l.seen[e.id])) {
    const firstOpen = ledgerOpenerFor(state, sceneId);
    if (firstOpen) return firstOpen;
  }

  // 0.0047) 人物主动来访：只在地图上，按本事与人缘来，不靠随机池。
  //         主线和日常几乎年年占满槽位，不给独立卡位的话人物系统就像不存在。
  //         两年一次；排在 H-01 之前，只在 19 岁后生效，不挡开门序列。
  const visitor = socialVisitFor(state, sceneId);
  if (visitor) {
    l.evCount += 1;
    l.lastEv = l.year;
    return sceneId ? { ...visitor, scene: sceneId } : visitor;
  }

  // 0.0048) R-27 B-02：H-01 首三年钩子独立卡位（r27_h01_*）。
  //        开门三件事先走：出身（o_pick）→ 第一幕主线（s01_gate）→ 18 岁的立愿/择路/首账。
  //        本段因此压在主拍切片之前、但用 gating 让开门序列不被抢：
  //        - 16–17 岁：只要出身已定且第一幕主线已露面，才给 H-01（tea 等 16 岁钩子才够得着）；
  //        - 18 岁：必须立愿/择路都已落定才给 H-01（首账不挡，避免未接账的存档整段 H-01 失联）；
  //        - 22–45 岁：再补后段钩子（每两年最多 1 张，一世合计最多 6 张；高境界一次跨十几年也不会把钩子整个跳过）。
  //        旧卡一张不改、骨架相对顺序不变，主线/首账最多顺延一拍照常补上。
  if (l.origin && l.story && l.story.lastBeatAt > 0 &&
      ((l.year >= 16 && l.year <= 18) || (l.year >= 22 && l.year <= 60) || (l.year > 60 && (l.drawN || 0) <= 50)) &&
      true && // R-31 A-06：不再等择路，H-01 副卡照常从 17 岁接
      l.year - (l.h01At || 0) >= 1) {
    const h01SeenN = EVENTS.reduce((n, e) => n + (e.id.startsWith('r27_h01_') && l.seen[e.id] ? 1 : 0), 0);
    if (h01SeenN < 8) {
      const h01Pool = EVENTS.filter((e) => e.id.startsWith('r27_h01_') && fits(e) && clean(e));
      if (h01Pool.length) {
        // 2026-12-22：H-01 保底池用均匀抽样，不走命格偏置（否则某些命格下部分钩子权重 0.05 长期不出）。
        const c = h01Pool[Math.floor(Math.random() * h01Pool.length)];
        if (c) {
          l.seen[c.id] = 1;
          l.seenYear[c.id] = l.year;
          l.seenCount[c.id] = (l.seenCount[c.id] || 0) + 1;
          l.h01At = l.year;
          l.evCount += 1;
          l.lastEv = l.year;
          return sceneId ? { ...c, scene: sceneId } : c;
        }
      }
    }
  }

  // 0.005) 切片内容优先：择路链 / 剑狱因果链到期后，不能永远排在主线后面。
  //        主线几乎年年有话（50 世实测：三条新链 0 次），这里每次只放一张，
  //        顺序是「刚回山的剑狱后事 → 择路链」；不加条件、不改任何现有卡。
  if (l.sawSlice !== l.year) {
    const slicePool = EVENTS.filter((e) =>
      (e.id.startsWith('dg_') || e.id.startsWith('dc_') || e.id.startsWith('wx_')) &&
      fits(e) && clean(e) && !l.seen[e.id]);
    // 残响保底：回山三年内，只要还没出过剑狱专属卡（dg_/dc_/ts_），
    // 就先把专属池摆到择路链前面。三年按回山那一年（dungeon.lastAt）算，
    // 不按抽卡次数算；这三年里抽到过一张，后面就交回原来的概率。
    const lastDun = (l.dungeon && l.dungeon.lastAt) || 0;
    const wantEcho = lastDun > 0 && l.year - lastDun <= 3 && (l.echoCardAt || 0) < lastDun;
    const echoPool = wantEcho
      ? EVENTS.filter((e) =>
        (e.id.startsWith('dg_') || e.id.startsWith('dc_') || e.id.startsWith('ts_')) &&
        fits(e) && clean(e))
      : [];
    if (slicePool.length || echoPool.length) {
      const rank = (id) => (id.startsWith('dg_') ? 0 : id.startsWith('dc_') ? 1 : 2);
      slicePool.sort((a, b) => rank(a.id) - rank(b.id) || a.id.localeCompare(b.id));
      const wayReady = (e) => e.id.startsWith('wx_') && l.year >= (l.wayAt || 0) + 1;
      const dunReady = (e) => (e.id.startsWith('dg_') || e.id.startsWith('dc_')) && l.dungeon.runs > 0;
      const card = pick(echoPool) || slicePool.find(dunReady) || slicePool.find(wayReady);
      if (card) {
        l.sawSlice = l.year;
        l.seen[card.id] = 1;
        l.seenYear[card.id] = l.year;
        l.seenCount[card.id] = (l.seenCount[card.id] || 0) + 1;
        if (card.id.startsWith('dg_') || card.id.startsWith('dc_') || card.id.startsWith('ts_')) {
          l.echoCardAt = l.year;
        }
        if (card.trial) l.lastTrialCardN = l.drawN;
        l.evCount += 1;
        l.lastEv = l.year;
        return card;
      }
    }
  }

  // 0.01) 过期两年以上的账先说话。高境界一次跨十几年，主线幕和故人卡
  //       会连着占满每一次抽卡；不给账本插队的口子，人还没露面就被
  //       当成过期销掉了。只让「已经等过两年」的账插队，刚到期的那
  //       一年仍然让主线先走。
  if (l.ledger && l.ledger.some((e) => l.year >= e.due + 2 && e.shown !== l.year)) {
    const late = ledgerEventFor(state, sceneId);
    if (late) {
      l.evCount += 1;
      l.lastEv = l.year;
      return late;
    }
  }

  // 0) 出身：进门第一件事，先问你从哪儿来。写在主线之前——
  //    这不是奇遇，是这一世的开头一页。二十岁以后的老存档不追认。
  if (!l.origin && l.year <= 28) {
    l.evCount += 1;
    l.lastEv = l.year;
    return ORIGIN_PICK;
  }

  // 0) 此生所求：十八岁那年只问一次，先于择路与主线。
  //    Esc 关掉不算数——下一次还会问。这是这一世的重心，不是随手翻过的一页。
  if (!l.run && l.year >= 18 && l.year <= 40) {
    l.evCount += 1;
    l.lastEv = l.year;
    return GOAL_PICK;
  }

  // 0.01) 择路：十八岁以后，只要还没选，就一定会撞上。
  //       原先排在 0.25，被日常 / 链 / 故人 / 章节 / 账本 / 主线 / 年景年年挤掉；
  //       路不是随机数，是这一世的方向，任何年岁推进后的下一次抽卡都得先给这条路。
  if (wayPickDue(state)) {
    l.evCount += 1;
    l.lastEv = l.year;
    return WAY_PICK;
  }

  // 0.01b) 第一笔账：进山门后前三年内必有一次开链机会（W5-V P0-2）。
  //        最早的开头卡 18 岁起；立愿与择路之后、其它必见卡之前，免得被挤到二十多岁。
  //        只提前第一次，后续仍由 0.66 的账本排期负责。
  if (l.year >= 18 && !LEDGER_OPENERS.some((e) => l.seen[e.id])) {
    const firstOpen = ledgerOpenerFor(state, sceneId);
    if (firstOpen) return firstOpen;
  }

  // 0.01c) 旧事回望 / 世界回声：到期后再等两年仍被主线/章节挤掉，就给独立卡位。
  //        W7-F6：A-16 P1-6 实测旧事回望、世界回声在整世都可能 0 次；这里只保
  //        「已到期 + 宽限两年」的那一拍。主线、章节、命里人、愿、账本仍先走；
  //        十八岁前的出身/立愿/择路与第一笔账也先走（本段排在其后）。
  {
    const anyLedgerDue = (l.ledger || []).some((e) => l.year >= e.due && e.shown !== l.year);
    const lastOld = Number(l.echoAt) || 18;
    if (!anyLedgerDue && l.year >= lastOld + ECHO_GAP + 2) {
      const oldDue = echoCardFor(state, { due: true });
      if (oldDue) {
        l.evCount += 1;
        l.lastEv = l.year;
        return oldDue;
      }
    }
    const worldDueAt = l.pathEchoAt ? Number(l.pathEchoAt) + PATH_ECHO_GAP + 2 : 32;
    if (!anyLedgerDue && l.year >= worldDueAt) {
      const worldDue = worldEchoFor(state, { due: true });
      if (worldDue) {
        l.evCount += 1;
        l.lastEv = l.year;
        return worldDue;
      }
    }
  }

  // 0.02) 命里人：二十二岁以后认一个人。不是每一年都问，认一次就够；
  //       不想认的，选「先顾自己」把这一页翻过去，这一世不再来。
  if (!l.fate && !l.fateSkipped && l.year >= 22 && l.year <= 40) {
    const fp = fatePick(state);
    if (fp) {
      l.evCount += 1;
      l.lastEv = l.year;
      return fp;
    }
  }

  // 0.03) 山脚的小日子：十八到二十四岁，本该是雨、粥、一块绊人的石头。
  //       原先靠「上一拍刚走过一幕、这一年正好隔一年」触发，可择路链和
  //       主线几乎年年占满，25 张早年小事到二十四岁才露头，还有 14 张
  //       三百世一次都没出现。改成按年份保底：隔两年给一件，一世最多两件，
  //       主线晚一年照常补上，不丢任何一幕。
  //       两件里优先补五张会种下因果旗标的早年卡（借药、狗、面摊、黑猫、
  //       带路老人），但只给六成机会——它们是链头，不该把雨、粥、石头
  //       这些山脚小事全挤掉。场景在这里只换头图，不挡种子。
  //       记数只看 seen：卡片被 Esc 撤回勾之后，这里也会跟着退回去。
  if (l.year >= 18 && l.year <= 24 && (l.year - (l.earlyAt || 0) >= 2)) {
    const earlySeenN = EVENTS.reduce((n, e) => n + (e.early && l.seen[e.id] ? 1 : 0), 0);
    if (earlySeenN < 2) {
      const seed = EVENTS.filter((e) =>
        EARLY_SEED_IDS.includes(e.id) && !l.seen[e.id] && clean(e) &&
        (!e.cond || e.cond(state)) &&
        (!e.ageMin || l.year >= e.ageMin) &&
        (!e.ageMax || l.year <= e.ageMax));
      // 窗口先关的先来：y_noodle 二十二岁后就再也见不到了。
      seed.sort((a, b) => (a.ageMax || 999) - (b.ageMax || 999));
      const small = EVENTS.filter((e) => e.early && fits(e) && clean(e));
      const pool = seed.length && Math.random() < 0.6 ? seed : small;
      if (pool.length) {
        const c = pick(pool);
        l.seen[c.id] = 1;
        l.seenYear[c.id] = l.year;
        l.seenCount[c.id] = (l.seenCount[c.id] || 0) + 1;
        l.earlyAt = l.year;
        l.evCount += 1;
        l.lastEv = l.year;
        return sceneId ? { ...c, scene: sceneId } : c;
      }
    }
  }

  // 0.035) 因果续篇：早年种下的旗标，得有独立的回响口子。
  //        原先只在末尾 0.75 跟整池抢骰子，主线、章节、账本、日常年年先出牌，
  //        实测三百世里 c_* 续篇一张都排不上——写了二十多张，玩家一张见不到。
  //        这里每三年让一张，一世最多六张；主线晚一年照常补上，不吞骨架。
  if (l.year >= 20) {
    const lastChain = l.chainAt || 0;
    const chainN = l.chainN || 0;
    if (l.year - lastChain >= 3 && chainN < 6) {
      const chain = EVENTS.filter((e) => e.chain && fits(e) && clean(e));
      if (chain.length) {
        const c = pick(chain);
        l.seen[c.id] = 1;
        l.seenYear[c.id] = l.year;
        l.seenCount[c.id] = (l.seenCount[c.id] || 0) + 1;
        l.chainAt = l.year;
        l.chainN = chainN + 1;
        l.evCount += 1;
        l.lastEv = l.year;
        return sceneId ? { ...c, scene: sceneId } : c;
      }
    }
  }

  // 0.04) 周砚：一章一面。原先排在主线之后，十六到三十岁的窗口被主线幕
  //       一年一年占满，rv_meet 的两千多次可抽机会一次都没轮到，
  //       后面三张故人卡于是全成了孤儿卡。故人线也是这一世的骨头，
  //       给它让一拍：主线晚一年照常补上，人不会永远等。
  if (l.year >= 18 && l.rival && !l.rival.dead) {
    const rv = RIVAL_CARDS.find((e) =>
      (!e.once || !l.seen[e.id]) &&
      (!e.cond || e.cond(state)) &&
      (!e.ageMin || l.year >= e.ageMin) &&
      (!e.ageMax || l.year <= e.ageMax) &&
      (e.scenes.includes(ANY) || e.scenes.includes(sceneId))
    );
    if (rv) {
      l.seen[rv.id] = 1;
      l.seenYear[rv.id] = l.year;
      l.seenCount[rv.id] = (l.seenCount[rv.id] || 0) + 1;
      l.evCount += 1;
      l.lastEv = l.year;
      return sceneId ? { ...rv, scene: sceneId } : rv;
    }
  }

  // 0.045) 事件轮换让一拍：主线、择路链、章节、山门年景几乎年年占满抽卡槽位，
  //        中段（a2*/a2e*）、日常（e_/m_/d_/y_）、续篇、其它在整世里轮不到。
  //        每隔三年在主线之前让一张，一世最多六张（中段 3 拍 / 日常 1 拍 / 其它 1 拍，
  //        缺池顺延到下一池）；只发这一世没见过的新卡，不新增存档字段（沿用 dailyAt/dailyN）。
  if (l.year >= 20) {
    const lastDaily = l.dailyAt || 0;
    const dailyN = l.dailyN || 0;
    if (l.year - lastDaily >= 3 && dailyN < 6) {
      const SYS_RE = /^(s\d|q2_|ch\d|lg_|wx_|dg_|dc_|ts_|rv_|o_|sp_|g_|w_|lineage_|goal_pick|fate_pick|w_pick|o_pick)/;
      const isBone = (e) =>
        !e || e.debug || e.sig || e.act || e.chapterIntro || e.card || e.pick || e.wayPick || e.originPick || e.goalPick ||
        e.origin || e.spirit || e.goal || e.way ||
        SYS_RE.test(e.id || '') || /_pick$/.test(e.id || '');
      const cat = (e) => {
        const id = e.id || '';
        if (/^a2_|^a2e/.test(id)) return 'mid';
        if (/^(e_|m_|d_|y_)/.test(id) || e.early) return 'daily';
        if (e.chain || e.seq > 1 || /_2$/.test(id)) return 'chain';
        return 'other';
      };
      const CATS = ['mid', 'daily', 'mid', 'other', 'mid'];
      const avail = EVENTS.filter((e) => fits(e) && clean(e) && !isBone(e) && !l.seen[e.id]);
      let pool = [];
      for (let k = 0; k < CATS.length && !pool.length; k++) {
        const want = CATS[(dailyN + k) % CATS.length];
        pool = avail.filter((e) => cat(e) === want);
      }
      if (pool.length) {
        const c = pickRare(pool);
        l.seen[c.id] = 1;
        l.seenYear[c.id] = l.year;
        l.seenCount[c.id] = (l.seenCount[c.id] || 0) + 1;
        l.dailyAt = l.year;
        l.dailyN = dailyN + 1;
        l.evCount += 1;
        l.lastEv = l.year;
        return sceneId ? { ...c, scene: sceneId } : c;
      }
    }
  }

  // 0.1) 章节签名卡：到了这一岁就摆在面前，一世只来一次。
  //      排在主线与链开头之前：ch1_coal 是首小时三处记忆点之一，
  //      放进主线/账本后面会被挤到七老八十（A-17 实测 80 岁首见）。
  const chapterCard = chapterCardFor(state);
  if (chapterCard) return chapterCard;

  // 0.66) 因果开头：排在主线之前，但在章节签名卡之后。
  //       原先排在择路、名单、账本到期之后（0.668），一世只抽三四十次卡，
  //       42 条链的后 20 条到死都排不上（A-17：22 条链开头一次未见）。
  const opener = ledgerOpenerFor(state, sceneId);
  if (opener) return opener;

  // 0.6) W7-CAL：E5 名场面不再整块压在主线前，改由余拍 1/4 份额与 0.655 共享让拍；
  //       主线与账本正常先行，避免 12 张名场面把主线推高龄后放大光阴倍率。

  // 0) 主线优先：该来的那一幕，不掷骰子。命不是随机数。
  const beat = nextBeat(state);
  if (beat) {
    l.story.seen[beat.id] = 1;
    l.story.lastBeatAt = l.year;
    l.evCount += 1;
    l.lastEv = l.year;
    return beat;
  }

  // 0.05) 换章：跨到新的一章，先停下来认一认这道门槛。
  //       它比岁数签名卡更靠前——先知道自己在哪一章，再遇见这一章的事。
  const chapterIntro = chapterIntroCardFor(state);
  if (chapterIntro) return chapterIntro;

  // 0.06) 山门年景：山也有它自己的一世。承平、内乱、大劫、重立，
  //       到了那个岁数就摆到面前；闭关跳过的幕记作「你不在山里」。
  //       排在章节签名卡之前：四幕一世只有四张，是这一世的骨架。
  //       原先放在 0.88，十八到三十八岁那二十年全被立愿、择路、故人、
  //       章节卡占满，承平两百世里只见到四次——第一幕等于没做。
  {
    const mt = mountainFor(state, { due: true });
    if (mt) {
      l.evCount += 1;
      l.lastEv = l.year;
      return mt;
    }
  }

  // 0.1) 章节签名卡见 0.1（已挪到主线之前）。

  // 0.11) 愿到期，或已经做成：给一个明确的了断。
  //       排在一章之内、随机奇遇之前——愿是这一世的骨头，不该等运气。
  const ge = goalEvent(state);
  if (ge) {
    l.evCount += 1;
    l.lastEv = l.year;
    return ge;
  }

  // 0.105) 命里人：到了那一幕，也不掷骰子。
  //        它排在愿的第一张卡之前——愿是这一世的骨头，人是骨头上的那道旧伤。
  const fe = fateEvent(state, sceneId);
  if (fe) {
    l.evCount += 1;
    l.lastEv = l.year;
    return fe;
  }

  // 0.12) 愿里的第一件事：不掷骰子，也不等主线让路。
  //       主线幕和章节卡仍然优先；它们空出来的第一年，这件事就来。
  if (l.run && !l.run.resolved && !EVENTS.some((e) => e.goal === l.run.key && l.seen[e.id])) {
    const first = EVENTS.filter((e) => e.goal === l.run.key && fits(e) && clean(e));
    if (first.length) {
      const card0 = pick(first);
      // 直接从 drawEvent 返回的卡不会走函数末尾的「记一笔」，这里补上。
      // 不补的话，同一张愿卡会在同一个年纪反复出现，选项也跟着反复结算。
      l.seen[card0.id] = 1;
      l.seenYear[card0.id] = l.year;
      l.seenCount[card0.id] = (l.seenCount[card0.id] || 0) + 1;
      l.evCount += 1;
      l.lastEv = l.year;
      return card0;
    }
  }

  // 0.15) 上一世留下了东西：开一世先挑一样。这是出生时摆在枕边的事，
  //       不跟随机池抢骰子；Esc 关掉会由 cardCancel 撤回 seen，下一拍还会来。
  if (l.pendingLineage && !l.seen.lineage_pick) {
    l.seen.lineage_pick = 1;
    l.evCount += 1;
    l.lastEv = l.year;
    return LINEAGE_CARD;
  }

  // 0.2) 门后：门开了（UI 验过命簿才 setFlag），只问这一次。走出去，或转身回去
  if (l.story.flags.gateOpen && !l.story.flags.gateAsked) {
    l.story.flags.gateAsked = 1;
    l.evCount += 1;
    l.lastEv = l.year;
    return GATE_CARD;
  }

  // 0.6) 名单：业够重的人，纸会自己找上门
  if (!l.hunt && !l.seen.h_hunt && (l.karma || 0) >= 5) {
    l.seen.h_hunt = 1;
    l.evCount += 1;
    l.lastEv = l.year;
    return huntCard(state);
  }

  // 0.65) 名单到期：人已经在山门外。这一面躲不过去，也得给个了断
  if (l.hunt && l.hunt.arrived && !l.seen.h_arrive) {
    l.seen.h_arrive = 1;
    l.evCount += 1;
    l.lastEv = l.year;
    return huntArrivedCard(state);
  }

  // 0.66) 因果到期：账上的人先找上门，不跟整池抢随机数。
  //       该还的钱、该来的仇，不该因为今年抽签运气差就再等一年。
  const dueCard = ledgerEventFor(state, sceneId);
  if (dueCard) {
    l.evCount += 1;
    l.lastEv = l.year;
    return dueCard;
  }

  // 0.655) W7-E5 核心 12 人弧线：主线与账本到期都让开时，把没见过的初遇/名场面摆出来。
  //         只在既有无架骨年份补位，不动主线幕 / 账本 / 判定。
  {
    const e5Card = e5ArcCardFor(state, sceneId);
    if (e5Card) {
      const wasNew = !l.seen[e5Card.id];
      l.seen[e5Card.id] = 1;
      l.seenYear[e5Card.id] = l.year;
      l.seenCount[e5Card.id] = (l.seenCount[e5Card.id] || 0) + 1;
      if (wasNew) l.lastNewAt = l.year;
      l.evCount += 1;
      l.lastEv = l.year;
      return sceneId ? { ...e5Card, scene: sceneId } : e5Card;
    }
  }

  // 0.5) 机缘由 craft.drawPathCard 在转场时给（同一件事不做两处）

  let card = null;

  // 0.87) 出身与灵根各自的第一件：不掷骰子。
  //       主线、章节、故人、账本会把每一年的空档都占满；若交给 0.8 的
  //       随机池，灵根的第一句话可能一辈子都排不上。第一件必来，
  //       第二件起才交给运气。
  if (l.origin && l.year >= 20 && !EVENTS.some((e) => e.origin === l.origin && l.seen[e.id])) {
    const home = EVENTS.filter((e) => e.origin === l.origin && fits(e) && clean(e));
    if (home.length) card = pick(home);
  }
  if (!card && state.spirit && l.year >= 20) {
    const el = state.spirit.element;
    if (!EVENTS.some((e) => e.spirit === el && l.seen[e.id])) {
      const own = EVENTS.filter((e) => e.spirit === el && fits(e) && clean(e));
      if (own.length) card = pick(own);
    }
  }

  // 0.865) 此生所求：愿卡排在普通抽签门之前。
  //        愿既然立了，世界里就该有事情回应它。第一件必来；之后每次七成，
  //        否则主线、章节、故人把年份占满，愿里的第二幕一辈子都排不上。
  if (!card && l.run && !l.run.resolved) {
    const own = EVENTS.filter((e) => e.goal === l.run.key && fits(e) && clean(e));
    const seenAny = EVENTS.some((e) => e.goal === l.run.key && l.seen[e.id]);
    if (own.length && (!seenAny || Math.random() < 0.72)) card = pick(own);
  }

  // 0.866) W7-A6 首小时自然引导：骨架卡都让完路后，16–22 岁缺哪类惊喜点就补哪类。
  //        只补既有内容，不改抽卡权重/判定；年度遮挡上限见 FIRST_HOUR_GUIDE。
  if (!card) {
    const fhCard = firstHourGuideFor(state, sceneId);
    if (fhCard) {
      l.evCount += 1;
      l.lastEv = l.year;
      return sceneId ? { ...fhCard, scene: sceneId } : fhCard;
    }
  }

  // 0.85+) 第二幕：二十六到七十五岁，主线、章节、山门、愿、命里人、出身/灵根
  //        的第一件都让开之后，剩下的年份先给中段的小事，再轮到路线/试炼/整池。
  //        它们是这一世的中段血肉，不该排在一整池骰子后面等运气。
  //        A-17：26–52 岁一世只抽到 2.8 张卡，252 张 a2 一家 235 张没露面。
  //        窗口从 55 放到 75（a2e3 的 50–80、a2e6 的 52–80 才排得进来）。
  if (!card && l.year >= 26 && l.year <= 75) {
    const midPool = EVENTS.filter((e) => (e.id.startsWith('a2_') || e.id.startsWith('a2e')) && fits(e) && clean(e));
    // A2 是这一世的中段血肉：第一件不掷骰子，之后才回到 55%。E-11 的 a2e*（30–55 岁）同池。
    const seenA2 = EVENTS.some((e) => (e.id.startsWith('a2_') || e.id.startsWith('a2e')) && l.seen[e.id]);
    if (midPool.length && (!seenA2 || Math.random() < 0.55)) card = pickRare(midPool);
  }

  // 0.86) 普通奇遇的抽签门：第一次必出；之后每 2 年必出，其余 45%。
  //       放在出身/灵根第一件之后——那两件是身份，不该被「今年没抽中」压掉。
  let drought = false;
  let systemDue = false;
  let systemPool = [];
  const SYSTEM_RE = /^(a2_|a2e|o_|sp_|w_|g_|dg_|dc_|ts_|m_mount|d_mount|c_mount|e_dao|e_disc|lineage_)/;
  if (!card && !force) {
    const gap = l.year - l.lastEv;
    let chance = 0.45;
    if (l.evCount === 0) chance = 1;
    else if (gap >= 2) chance = 1;
    else if (yearsLeft(state) <= 30) chance = 0.6;
    // 后山卡三年保底：连续三次抽卡都没撞见后山的见闻，这一年直接补一张，
    // 不再交给后面的随机池——否则保底只是写在注释里的话。
    const trialPool = EVENTS.filter((e) => e.trial && fits(e) && clean(e));
    const trialDue = (l.drawN || 0) - (l.lastTrialCardN || 0) >= 3 && trialPool.length > 0;
    // 新卡荒保底：连续三年没见到未见过的卡，普通抽签门不再掷「今年没事」。
    // 不直接抢走后面的路线/出身/灵根口，只在所有口都没牌时兜一张 fresh。
    const freshPool = EVENTS.filter((e) => fits(e) && clean(e) && !l.seen[e.id]);
    drought = freshPool.length > 0 && !!l.lastNewAt && l.year - l.lastNewAt >= 3;
    // 系统卡保底：fate/goal/换章/年景会长期占槽，四年没见到系统线就开一扇门。
    // 只在这一年「有奇遇」时生效，且仍在所有专属口之后才落地。
    systemPool = EVENTS.filter((e) => SYSTEM_RE.test(e.id) && fits(e) && clean(e) && !l.seen[e.id]);
    systemDue = systemPool.length > 0 && !!l.systemAt && l.year - l.systemAt >= 4;
    if (!trialDue && !drought && !systemDue && Math.random() > chance) return null;
    // 轮到保底时，这一年不能被「今年没事」或别池的骰子截走。
    if (trialDue) card = pick(trialPool);
  }

  // 0.85) 六十岁以后，得给这个年纪该有的事：位置、寿元、同一辈人的下落。
  //       主线的十六到五十六岁已经走完，往后一百多年若只剩大比与历练轮转，
  //       那是空白，不是内容。这一池专管这段年纪，排在「没见过」之前：
  //       晚年本来就只剩几十次抽卡，别让新卡把晚年的专属内容挤掉。
  if (!card && l.year >= 60) {
    const mid = MID.filter((e) => fits(e) && clean(e));
    if (mid.length && Math.random() < 0.62) card = pick(mid);
  }

  // 0.84) 还没照面的世界：整池两百多张，各条线各占一个口子，最后才轮到
  //       整池均匀抽。可整池在最末尾，前面的口子年年先出牌，四十世里
  //       二百五十一张只见到一百零六张，后半池等于不存在。这一年既然
  //       已经决定「有奇遇」，先给没见过的那一批一个专口，三成五的机会；
  //       见过的事仍由其它口子回来，不会变成只此一次的图鉴。
  if (!card) {
    const fresh = EVENTS.filter((e) => fits(e) && clean(e) && !l.seen[e.id]);
    if (fresh.length && Math.random() < 0.35) {
      // 窗要关的先来：年龄上限只剩几年的卡，过了这一截就一辈子见不着。
      // 整池里它和几十张新卡排在一起，几乎轮不到；给它六成优先，
      // 让「借十枚」「旧伤」「白事」这类年纪会安排的事真的落下来。
      const closing = fresh.filter((e) => e.ageMax && e.ageMax - l.year <= 6);
      card = pick(closing.length && Math.random() < 0.6 ? closing : fresh);
    }
  }

  // 0.91) 后山带回来的见闻：这一世在剑狱/心渊/试剑坪走到过某一层，
  //      回来就会撞见对应的卡。刚回来的两年给得勤一些；每张只出一次，
  //      没去过的门径一张都不会出——小游戏的回响得看得见。
  //      排在同门竞争者前面：刚带回来的东西，先于日常的较劲。
  if (!card) {
    const fresh = l.trialAt && l.year - l.trialAt <= 2;
    const pool = EVENTS.filter((e) => e.trial && fits(e) && clean(e));
    // 三年保底：后山拿回来的见闻不能只躺在 grants 里。连续三次抽卡都没撞见，
    // 第三次直接给一张，交给后面的 pick 决定是哪张。
    const gap = (l.drawN || 0) - (l.lastTrialCardN || 0);
    if (pool.length && (gap >= 3 || Math.random() < (fresh ? 0.9 : 0.45))) card = pick(pool);
  }

  // 0.9) 修行路线：选了哪条路，就多撞见这条路的事。
  //      破境（或刚择路）那两年给得勤，把新一层的卡池先摆到面前；
  //      cond 里按 realm 判，没到那一境，下一层的卡一张都不会出。
  if (!card && l.way) {
    const pool = EVENTS.filter((e) => e.way === l.way && fits(e) && clean(e));
    const freshAt = Math.max(l.wayAt || 0, l.realmAt || 0);
    const fresh = freshAt && l.year - freshAt <= 2;
    if (pool.length && Math.random() < (fresh ? 0.85 : 0.5)) card = pick(pool);
  }

  // 0.82) 出身：家里的事隔些年找上来。不跟整池抢——山里的荒年不会
  //       因为你今年抽签运气差就改到明年。第一件不掷骰子：来了，就
  //       让你看见；第二件起才交给运气。
  if (!card && l.origin) {
    const home = EVENTS.filter((e) => e.origin && e.origin === l.origin && fits(e) && clean(e));
    const seenHome = EVENTS.some((e) => e.origin === l.origin && l.seen[e.id]);
    if (home.length && (!seenHome || Math.random() < 0.55)) card = pick(home);
  }

  // 0.81) 灵根：金木水火土各有各的私事。测出的那一行，才会开这一行。
  //       第一件也必来——否则灵根就只剩面板上的五行条，世界里一句话都不说。
  if (!card && state.spirit) {
    const el = state.spirit.element;
    const own = EVENTS.filter((e) => e.spirit && e.spirit === el && fits(e) && clean(e));
    const seenOwn = EVENTS.some((e) => e.spirit === el && l.seen[e.id]);
    if (own.length && (!seenOwn || Math.random() < 0.6)) card = pick(own);
  }

  // 0.8) 头几年先给小事：十八到二十四岁，撞上的该是雨、粥、一块绊人的石头，
  //      而不是某位高人递来的笔。故事幕（nextBeat）仍优先，其它抽卡都往后排。
  //      （这批卡的 ageMax 也是 24；这里原先写成 22，最后一截窗口白挡了。）
  if (!card && l.year <= 24) {
    const small = EVENTS.filter((e) => e.early && fits(e) && clean(e));
    if (small.length && Math.random() < 0.85) card = pick(small);
  }

  // 0.78) 因果的开头：得先把账借出去，后面两回才有得收。
  //       混在整池里等均匀分布，一条线可能一辈子都开不了头。
  if (!card && l.year >= 20) {
    const openers = LEDGER_OPENERS.filter((e) => fits(e) && clean(e));
    if (openers.length && Math.random() < 0.26) card = pick(openers);
  }

  // 0.75) 有前因的卡，先给一次果：长线续篇 + 早年小事的回声。
  //       seq 标三幕续篇，_2 结尾认老卡，chain 认「当年借出去的那株药」这类回声；
  //       gaps 的窗口只有几年，混在整池里等均匀分布，一千世也未必等到。
  //       给到六成：留出等待的余地，让人物页上那句「未了的事」有分量。
  if (!card) {
    const cont = EVENTS.filter((e) => (e.seq > 1 || /_2$/.test(e.id) || e.chain) && fits(e) && clean(e));
    if (cont.length && Math.random() < 0.62) card = pick(cont);
  }

  // 0.74) 旧事到期：过去不能只在账本里躺着。
  //       有还没回望过的旧事，且距上次回望够久，就先给这一张。
  //       排在续篇之后、六十岁之后的中段内容之前：旧事是新事的来处。
  if (!card) {
    const echoDue = echoCardFor(state, { due: true });
    if (echoDue) {
      l.evCount += 1;
      l.lastEv = l.year;
      return echoDue;
    }
  }

  // 0.738) 世界回声：你选过的路，过些年会在山里回一句。
  //        和账本回声各走各的计时——那本记旧事，这本记选择。
  //        生成卡不落账；echoTopics 与 pathEchoAt 都在选项里写，
  //        所以 Esc 关掉不算数，下一次还会遇见。
  if (!card) {
    const pathEcho = worldEchoFor(state, { due: true });
    if (pathEcho) {
      l.evCount += 1;
      l.lastEv = l.year;
      return pathEcho;
    }
  }

  // 0.72) 山里不怀好意的人：夺舍者、攀附者、竞争者、半真话的散修。
  //       这一世几乎总有一两个，不能只让他们挂在人物页上。
  if (!card && l.year >= 20) {
    const foes = FOE_CARDS.filter((e) => fits(e) && clean(e));
    if (foes.length && Math.random() < 0.45) card = pick(foes);
  }

  // 0.7) 已经照过面的故事，优先把下文给你：三幕的线不能永远只见到第一幕
  if (!card && Math.random() < 0.55) card = pick(EVENTS.filter((e) => e.cond && fits(e) && clean(e)));

  // 1) 业力招来的麻烦：业 ≥2 时 25% 先来
  if (!card && l.karma >= 2 && Math.random() < 0.25) card = pick(KARMA_CARDS.filter((e) => fits(e) && clean(e)));

  // 2) 有名字的人：30%。一局大约见两三个，不是满街 NPC
  if (!card && Math.random() < 0.3) {
    const ok = NPCCARDS.filter((e) => fits(e) && clean(e) && !isGone(l, e.npc || e.id.slice(2).replace(/\d+$/, '')));
    // 先看他熟的那一面：好感够了，才配看到第二面、第三面
    card = pick(ok.filter((e) => e.stage === 3)) || pick(ok.filter((e) => e.stage === 2)) || pick(ok.filter((e) => !e.stage));
  }

  // 3) 回声卡不在这里抽：0.74 已经按「每十年一次」的节奏统一发。
  //    两处各抽一次会让回望变成隔几年就来一段，旧事反而比新事密。

  // 4) 普通事件：整池均匀抽。
  //    续篇和条件卡在 0.75 / 0.7 已经各让过一次路（62% / 55%），
  //    这里若再写 `pick(condPool) || pick(pool)`，只要有一张条件卡能过，
  //    `||` 就永远落不到整池——没条件的小事会被彻底饿死，一世都见不着。
  if (!card) {
    const pool = EVENTS.filter((e) => fits(e) && clean(e));
    // 整池两百多张，均匀抽等于让一半内容一辈子排不上：四十世里
    // 二百五十一张只见到一百零六张。没见过的先来，七成给它；
    // 剩下三成留给旧事，熟脸才不至于彻底断线。
    const fresh = pool.filter((e) => !l.seen[e.id]);
    card = systemDue && systemPool.length
      ? pick(systemPool)
      : drought && fresh.length
        ? pick(fresh)
        : fresh.length && Math.random() < 0.7 ? pick(fresh) : pick(pool);
  }
  if (!card) return null;

  const wasNew = !l.seen[card.id];
  l.seen[card.id] = 1;
  l.seenYear[card.id] = l.year;
  l.seenCount[card.id] = (l.seenCount[card.id] || 0) + 1;
  if (wasNew) l.lastNewAt = l.year;
  if (SYSTEM_RE.test(card.id)) l.systemAt = l.year;
  if (card.id.startsWith('dg_') || card.id.startsWith('dc_') || card.id.startsWith('ts_')) {
    l.echoCardAt = l.year;
  }
  if (card.trial) l.lastTrialCardN = l.drawN;
  l.evCount += 1;
  l.lastEv = l.year;
  return card;
}

/* ===== G-06 · 年拍余事（次拍） =====
 * 主拍（drawEvent）照旧承担主线 / 章节 / 账本 / 立愿 / 命里人这些骨架，
 * 顺序一拍不动；可一年只靠主拍，八十岁的练气一世只够五十多张卡。
 * 这里在主拍之后补一张「余拍」：同一日历年最多一次、不耗年、不推进
 * 世界钟，专门把主拍长期挤不进去的池子轮着给玩家看——
 *   mid（a2 中段 26 岁后）/ daily（e_ m_ d_ 日常）/ chain（因果续篇）/ other（其它）
 * 余拍只发这一世没见过的新卡（严格 !seen），绝不复用旧卡凑数；
 * 场景、cond、年龄、人已离场等门禁与主拍一致，主拍会用到的骨架卡
 * （主线 / 章节 / 账本 / 出身灵根立愿 / 择路 / 周砚）一律不抢。
 * 没有可补的卡时返回 null，调用方照原路继续，不阻塞任何流程。 */
export function drawSideEvent(state, sceneId) {
  const l = ensure(state);
  const scene = sceneId || 'map';
  if (isDead(state)) return null;
  if (l.sideYear === l.year) return null; // 一年只补一拍
  // W7-A6：首小时惊喜点引导优先占余拍位（17 岁起，仍是一年只补一拍；骨架卡在主拍先走）
  if (l.origin) {
    const fhCard = firstHourGuideFor(state, sceneId);
    if (fhCard) {
      l.sideYear = l.year;
      l.sideN = (Number(l.sideN) || 0) + 1;
      l.evCount += 1;
      l.lastEv = l.year;
      if (fhCard.trial) l.lastTrialCardN = l.drawN || 0;
      return scene ? { ...fhCard, scene } : fhCard;
    }
  }
  if (l.year < 18 || !l.origin) return null; // 出身前后先让主拍把开头讲完
  const midOpen = l.year >= 26 && l.year <= 76;
  const isSkeleton = (e) => {
    if (!e || e.debug || e.sig || e.act || e.chapterIntro || e.card) return true;
    if (e.wayPick || e.originPick || e.goalPick || e.pick) return true;
    if (e.origin || e.spirit || e.goal) return true;
    const id = e.id || '';
    if (/^(s\d|q2_|ch\d|lg_|wx_|dg_|dc_|ts_|rv_|o_pick|goal_pick|w_pick|fate_pick|lineage_pick)/.test(id)) return true;
    return /_pick$/.test(id);
  };
  // 余拍只发「轻事」：至少有一条可点选项既不写耗年（阿拉伯数字 / 中文数字），
  // 结算函数里也不偷偷 spend 年。要闭关、远行、押上几年的重事留给主拍与年度行动，
  // 别让余拍把这一世剩下的年头提前花光。
  const costsYears = (o) => {
    const t = o.t || '';
    if (/[−-]?\s*\d+\s*年/.test(t)) return true;
    // 中文数字耗年：如「（一年）」「站三年桩（花两年）」「赌（一年）」
    for (let i = 0; i < t.length; i++) {
      if (t[i] !== '年') continue;
      let j = i - 1;
      let hasNum = false;
      while (j >= 0 && /[一二两三四五六七八九十百]/.test(t[j])) { hasNum = true; j -= 1; }
      if (!hasNum) continue;
      const prev = j >= 0 ? t[j] : '';
      const next = t[i + 1] || '';
      if ('几明今当每这那上下前后半'.includes(prev)) continue;
      if (next === '的') continue;
      return true;
    }
    return false;
  };
  const lightOpt = (o) => !costsYears(o) && !/\bspend\s*\(/.test(String(o.fx || ''));
  const fitsSide = (e) => {
    if (isSkeleton(e)) return false;
    if (l.seen[e.id]) return false; // 严格去重：余拍不复用这一世见过的卡
    if (e.once && l.seen[e.id]) return false;
    const scenes = e.scenes || [e.scene || 'map'];
    if (!scenes.includes(ANY) && !scenes.includes(scene)) return false;
    if (e.cond) {
      try { if (!e.cond(state)) return false; } catch { return false; }
    }
    if (e.ageMin && l.year < e.ageMin) return false;
    if (e.ageMax && l.year > e.ageMax) return false;
    if (namesGone(l, e)) return false;
    const opts = (e.opts || []).filter((o) => {
      if (!o.cond) return true;
      try { return !!o.cond(state); } catch { return false; }
    });
    if (!opts.length) return false;
    if (!opts.some(lightOpt)) return false;
    return true;
  };
  const poolOf = (e) => {
    const id = e.id || '';
    if (/^a2_|^a2e/.test(id)) return midOpen ? 'mid' : 'closed';
    if (/^e_|^m_|^d_|^y_/.test(id) || e.early) return 'daily';
    if (e.chain || e.seq > 1 || /_2$/.test(id)) return 'chain';
    return 'other';
  };
  const ORDER = ['mid', 'daily', 'mid', 'other', 'chain'];
  /* W7-E5 核心 12 人弧线：余拍专用排期（只用既有 l.seen / l.ledger，不新增存档字段）。
     W7-CAL 把 E5 余拍份额收为每 4 个余拍让 1 拍（到期回响优先，其次未见初遇/名场面），
     其余 3 拍交还中段/日常/续篇/其它轮转，避免 E5 独占余拍把稀有层与卡数摊薄；
     主拍仍照常抽卡，余拍只在没人先给过时补位。 */
  let card = null;
  const e5Turn = l.year >= 18 && ((Number(l.sideTurn) || 0) % 4 === 0);
  if (e5Turn) {
    const e5Due = (l.ledger || []).some((e) => {
      if (!String(e.chain || '').startsWith('e5')) return false;
      if (l.year < e.due || e.shown === l.year) return false;
      return e.scene === ANY || e.scene === scene || !sceneId || l.year >= e.due + 2;
    });
    if (e5Due) card = ledgerEventFor(state, sceneId, 'e5');
    if (!card) card = e5ArcCardFor(state, sceneId);
  }
  if (!card) {
    const avail = EVENTS.filter(fitsSide);
    if (!avail.length) return null;
    const turn = (Number(l.sideTurn) || 0) % ORDER.length;
    let chosen = [];
    for (let k = 0; k < ORDER.length; k++) {
      const kind = ORDER[(turn + k) % ORDER.length];
      const hit = avail.filter((e) => poolOf(e) === kind);
      if (hit.length) { chosen = hit; break; }
    }
    if (!chosen.length) return null;
    card = pickRareWith(state, chosen);
  }
  if (!card) return null;
  l.seen[card.id] = 1;
  l.seenYear = l.seenYear || {};
  l.seenYear[card.id] = l.year;
  l.seenCount = l.seenCount || {};
  l.seenCount[card.id] = (l.seenCount[card.id] || 0) + 1;
  l.lastNewAt = l.year;
  l.sideYear = l.year;
  l.sideTurn = (Number(l.sideTurn) || 0) + 1;
  l.sideN = (Number(l.sideN) || 0) + 1;
  if (card.trial) l.lastTrialCardN = l.drawN || 0;
  l.evCount += 1;
  l.lastEv = l.year;
  return scene ? { ...card, scene } : card;
}

/* ===== 这一年，你记住了什么 =====
 * 不新增一本账，直接从已有的账本里按年捞：这一年做过的事，压成一行。
 */
export function yearDigest(state, year) {
  const l = ensure(state);
  const y = year === undefined ? l.year : year;
  return (l.chronicle || [])
    .filter((c) => c.year === y)
    .map((c) => String(c.text || '').replace(/。$/, ''))
    .slice(0, 4);
}

export function digestLine(state, year) {
  const d = yearDigest(state, year);
  const y = year === undefined ? ensure(state).year : year;
  return d.length ? `第 ${y} 年：${d.join('，')}。` : `第 ${y} 年：这一年你没有留下什么。`;
}

/* 大限那一页的收束：三件做成的，一件没做完的。
 * 都从已有的账里挑，不新增统计——碑上刻不下的事，不值得再开一本账。 */
export function lifeRecap(state) {
  const l = ensure(state);
  // 账本的记账行（「某某这件事，记进账里了」）是系统口吻，不是这一世做成的事。
  // 它们往往带着「渡劫」「了结」这类词，会在下面被加权顶上来，先剔掉。
  const all = (l.chronicle || []).filter((x) => x && x.text && !/记进账里了/.test(x.text));
  const weight = (x) => {
    let n = 0;
    if (/渡劫|雷劫|破境|结契|拜师|大比|出关|了结|还了|救|背出|放回|拓下|写完|守住/.test(x.text)) n += 4;
    if (x.kind === 'bond') n += 2;
    if (x.kind === 'deed') n += 1;
    if (x.kind === 'evil') n -= 3;
    // 没去、罚了、错过——这些不是碑上的事。写在碑上，等于把遗憾刻成功劳
    if (/没去|罚了|错过|没做成|没还|没等到|散账|失败|没站住|没敢|没能/.test(x.text)) n -= 5;
    return n;
  };
  const did = [];
  const ranked = all
    .map((x, i) => ({ x, i, s: weight(x) }))
    .filter((r) => r.s > 0)
    .sort((a, b) => b.s - a.s || (b.x.year || 0) - (a.x.year || 0) || a.i - b.i);
  for (const r of ranked) {
    if (did.length >= 3) break;
    if (did.indexOf(r.x.text) >= 0) continue;
    did.push(r.x.text);
  }

  let left = '';
  const open = (l.ledger || []).filter((e) => !l.ledgerDone[e.id] && !l.ledgerLost[e.id]);
  if (open.length) {
    const e = open.slice().sort((a, b) => (a.due || 0) - (b.due || 0))[0];
    left = `账上还挂着${e.name}这一笔${e.note ? `（${e.note}）` : ''}，到死也没了。`;
  }
  if (!left) {
    const m = (l.mind || []).find((x) => !l.mindDone[x.id] && !l.mindLost[x.id]);
    if (m) {
      const d = MIND_BY_ID[m.id];
      left = `还有一件心事没做完：${(d && d.title) || '那件小事'}。`;
    }
  }
  if (!left) {
    const missed = Object.keys((l.chapter && l.chapter.missed) || {});
    if (missed.length) {
      const i = Number(missed[missed.length - 1]);
      const ch = CHAPTERS[i];
      if (ch) left = `第${i + 1}章「${ch.name}」该做的事，没做成。`;
    }
  }
  if (!left && !l.way) left = '到死也没有择路，哪一头都只学了个皮毛。';
  // 四章走过的情况：大限页上只给一行，谁做成、谁错过，一眼看完。
  // 章节是这一世的骨架，收束时不该只剩一句「某章没做成」。
  const cur = chapterIndex(state);
  const chapters = CHAPTERS.map((ch, i) => {
    const st = l.chapter.done[i] ? 'done' : l.chapter.missed[i] ? 'missed'
      : i === cur ? 'now' : i < cur ? 'went' : 'ahead';
    return { name: ch.name, state: st };
  });
  return { did, left, chapters };
}

/* ===== 同一张卡，不同年纪说不同的话 =====
 * 事件本身不该变，但"这件事落在你身上"的重量，二十岁和七十岁不一样。
 * 所以正文不动，只在末尾加一句——这一句是这一年、这个年纪的你，对它的反应。
 */
export function toneOf(state) {
  const l = ensure(state);
  const left = yearsLeft(state);
  if (left <= 8) return 'dying';
  if (l.year <= 24) return 'young';
  if (l.year < 50) return 'mid';
  return 'old';
}

/* 四档年龄语气，每档六句：原来每档只有三句，一世下来几百张卡，
 * 同一句"你还年轻，觉得这种事以后总还会遇上很多次"能撞上几十回。 */
const VOICE = {
  young: [
    '你今年还不到三十岁。这件事你先记下了，还没想明白它是什么意思。',
    '你还年轻，觉得这种事以后总还会遇上很多次。',
    '你没跟任何人提起这件事。因为年轻，你以为是件小事。',
    '你把这件事说给同门听，他们没接话。你也就没再说。',
    '那时候你还不知道，山上的事大多是这样：不明不白地来，自己过去。',
    '你记下了，但没往深处想。后来很多年，都没再想起过它。',
  ],
  mid: [
    '你在心里过了一遍，觉得这件事得记着。',
    '这件事没改变你什么。只是回去的路上，你走得慢了一点。',
    '你想，山里的日子原来就是这样一天一天过去的。',
    '你想了想，把它归到"以后再说"那一栏里。那一栏越来越长了。',
    '这件事过去以后，日子还是照旧过。你有时会忽然想起它。',
    '你没跟人提。有些话说出口，反而轻了。',
  ],
  old: [
    '你今年已经很老了。这样的事，你见过不止一次。',
    '你已经不太为这种事停下来了。',
    '你把它记下来，像记旁人的事。',
    '这种事你不会为它多走一步路，也不会为它多停一步。',
    '你想了想，觉得当年那会儿的人，把这件事看得太重了。',
    '你把它归到"从前的事"里。那一栏是空的——你什么都不往里放。',
  ],
  dying: [
    '你只剩没几年了。这件事你想得比平时久。',
    '你算了一下，这样的事，你大概还能遇上三四回。',
    '你把它记下来。还能记的事，不多了。',
    '你没有力气再多想它了。可它自己留下了。',
    '你忽然想不起自己上一次为哪件事动过气。',
    '你把它放在手边，像放一件别人的东西。',
  ],
};

/** 回声卡：旧事回头找你时，说的不是"当年那件事"，而是"当年的你" */
const ECHO_VOICE = {
  young: '第 {y} 年那件事，你现在想起来，觉得当时的自己小得可笑。',
  mid: '第 {y} 年那件事。你当时以为，它已经过去了。',
  old: '第 {y} 年那件事。你算了算，那是二十多年前了。',
  dying: '第 {y} 年那件事。它是你身上最早的那道印子。',
};

/** 看得最多的那几张卡，各有各的说法；其余卡用年龄语气 */
const VOICE_CARDS = {
  e_letter: {
    young: '你把那封信收进袖子里，想着等你长大了再拆。后来你忘了。',
    mid: '你把信读了第二遍。字还是那些字，只是你已经知道，写信的人当时也未必想清楚了。',
    old: '你把信收进袖子里，没有拆。到这个年纪，你已经知道里面写的是什么。',
    dying: '你把信收进袖子里。拆不拆都一样了。',
  },
  e_door: {
    young: '那扇门关着。你想，以后总会开。',
    mid: '那扇门关着。你伸手推了一下，没推动，就走了。',
    old: '那扇门关着。你这辈子见过太多关着的门，就没伸手。',
    dying: '那扇门关着。你站在门口，忽然想不起自己要去哪儿。',
  },
  e_mirror: {
    young: '你在镜子里看见一张脸，比你以为的还要年轻。',
    mid: '你在镜子里看见一张脸。你多看了两眼，才确认那是自己。',
    old: '你在镜子里看见一张脸。你认出来是别人的。',
    dying: '你在镜子里看见一张脸，看起来比你健康得多。',
  },
  e_beggar: {
    young: '他抬头看你，你忽然觉得自己这一身也很干净。',
    mid: '他接过东西，道了谢。你走出很远，还在想他那只手。',
    old: '他抬头看你，你们对望了一会儿——他比你活得久。',
    dying: '他接过东西，说了声谢。你想着，也许明年就是你坐在那里。',
  },
  e_knock: {
    young: '你后来逢人就说这件事。没人信。',
    mid: '你后来再没提过这件事。说了也没用，你只是记住了日子。',
    old: '你后来再没提过这件事。有人问起，你说忘了。',
    dying: '你后来再没提过。敲门的人也许一直在等，也许早就不等了。',
  },
  e_stone: {
    young: '你没多想。年轻人的路上，石头多得是。',
    mid: '你搬开了。底下那块布，你摸了一下，是热的。',
    old: '你在那儿站了一会儿，想不起自己是在哪一年走过这条路。',
    dying: '你在那儿站了一会儿。这块石头，你能搬得动，但没必要了。',
  },

  /* 以下几张一世只来一次，而且一定来：再套「你还年轻」的年龄语气，
     就像在别人的故事后面补一句旁白。给它们各自一句。 */
  rv_meet: { all: '你们谁也没先开口。后来很多年，你都记得他让开的那半尺。' },
  rv_meet_2: { all: '那句话在你们中间放了很多年。谁也没再提，谁也没忘。' },
  rv_meet_3: { all: '这件事你们后来谁都没再提。提了，就等于把它又做了一遍。' },
  rv_meet_4: { all: '你们坐着，谁也没提下一次。都知道没有下一次了。' },
  lg_lend_open: { all: '六块灵石不算什么。可你后来想起沈三，先想起的是他鞋上的泥。' },
  lg_save_open: { all: '雾林里那一声喊，你后来又听见过几次。醒来时，屋里是安静的。' },
  lg_grudge_open: { all: '剑冢外站着的人比说话的人多。你记住了每一张脸。' },
  w_sword_1: { all: '剑后来还是还了。磨石上那道槽，留在剑冢，没人磨平。' },

  /* 按真实抽卡频率挑出来的十几张：一世里总会撞上，正文够用，
     不该在末尾再补一句「你还年轻」。 */
  mid_dongfu: { all: '你在那支笔上停的那一会儿，比后来那十年都长。' },
  mid_herb_sign: { all: '药圃的规矩后来又改了两回。你没有再去问过牌子的事。' },
  mid_shishu: { all: '那一声师叔，你后来听过很多回。每一回都比第一回更像真的。' },
  mid_new_head: { all: '新掌门后来也老了。再议事的时候，他开始自己念旧规。' },
  mid_young_ask: { all: '那个小辈后来也收了徒弟。他跟徒弟说的，和你说的不太一样。' },
  mid_grave: { all: '第二年清明，碑前多了一壶酒。不是他家里人放的。' },
  mid_own_furnace: { all: '那口炉子的裂口一直没修。后来用它的那个人说，这样才好烧。' },
  mid_ask_me: { all: '那枚玉后来怎么样，你没再问。师父那一辈欠下的东西，不止这一件。' },
  f_seizer: { all: '那八年后来没人再提。你数自己的年岁，偶尔会从某一处开始数错。' },
  f_climber: { all: '他后来还是进了内门。只是再没提过那天门口的事。' },
  f_rival: { all: '后来你们又碰上过几回。剑没有再拔，路倒是各走各的。' },
  f_halftruth: { all: '后山那处东西，后来还是有人找到了。他说的话，对七分，错三分。' },
  m_root1: { all: '你后来又去过那块石头。石头是凉的。你不知道他还会不会回来。' },
  e_rob: { all: '后来你走那条路，会先摸一摸袖子。摸到东西还在，才往前走。' },
  e_betray: { all: '那株药后来谁也没再提。你们见面还点头，就是不提。' },
};

const hash = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 100003, 7);

/** 返回这一年纪该说的一句话；主线幕与机缘卡不用（它们有自己的语气） */
export function voiceOf(state, card) {
  const l = ensure(state);
  const tone = toneOf(state);
  if (card.echoYear) return { tone, line: (ECHO_VOICE[tone] || ECHO_VOICE.mid).replace('{y}', card.echoYear) };
  const byCard = VOICE_CARDS[card.id];
  let line = byCard && (byCard[tone] || byCard.all);
  if (!line) {
    const pool = VOICE[tone] || VOICE.mid;
    line = pool[hash(card.id + ':' + l.year) % pool.length];
  }
  return { tone, line };
}

/* 长行动的中途插曲：s11_book 在金丹期会把「两年」折成六年，
   跨年走 spend() 不抽卡。这里在该选项结算后补一次回山，不额外耗年。 */
export const BOOK_RETURN_INTERLUDE = {
  id: 's11_book_return',
  kicker: '中途 · 回山',
  title: '第三年，你回了一趟山门',
  body: '批注翻到一半，你忽然起身，走回山门。石阶还是那些石阶，扫阶的人换了一个。你站了一会儿，想起自己已经六年没好好看过它。',
  scene: 'library',
  opts: [
    {
      t: '站一会儿就回去（不耗年）',
      res: '你没跟任何人说话。回到藏经阁时，那页批注还在原处。',
      fx: (s) => log(s, 'omen', '照批注修行的第三年，你回了一趟山门，只站了一会儿。'),
    },
    {
      t: '抄下那页批注（不耗年）',
      res: '你把那几行字抄进自己的册子。写完一看，字迹跟原来那页像一个模子刻出来的。',
      fx: (s) => { ensure(s).wu += 1; log(s, 'deed', '你抄下了那页批注，悟性 +1。'); },
    },
  ],
};

export function consumeInterlude(state) {
  const l = ensure(state);
  const id = l.pendingInterlude;
  if (!id) return null;
  delete l.pendingInterlude;
  if (id !== BOOK_RETURN_INTERLUDE.id || l.seen?.[id]) return null;
  l.seen = l.seen || {};
  l.seenYear = l.seenYear || {};
  l.seenCount = l.seenCount || {};
  l.seen[id] = 1;
  l.seenYear[id] = l.year;
  l.seenCount[id] = (l.seenCount?.[id] || 0) + 1;
  return BOOK_RETURN_INTERLUDE;
}

export function applyOption(state, opt, card) {
  const l = ensure(state);
  // 选项里可能带 spend()：记的是「你选的时候是哪一年」，不是结算完的年。
  const at = l.year;
  try {
    opt.fx && opt.fx(state);
  } catch (err) {
    console.warn('event fx failed', err);
  }
  const res = typeof opt.res === 'function' ? opt.res(state) : opt.res || '';
  if (card && !card.debug) rememberChoice(state, card, opt, at);
  if (!previewDepth && card?.id === 's11_book' && /两年/.test(opt.t || '') && !l.pendingInterlude) {
    l.pendingInterlude = BOOK_RETURN_INTERLUDE.id;
  }
  return res;
}

/* 选择的留痕：这一世做过什么，不能只活在结算的那一秒。
 * 大限页、人物页都能翻回来；后面的卡也可以用 ch_ 前缀的记号把它找回来。 */
function rememberChoice(state, card, opt, at) {
  const l = ensure(state);
  const key = !!(card.sig || card.act || card.once || card.chapterIntro || card.card === 'path');
  l.choices.push({
    y: at,
    id: card.id || '',
    title: card.title || '',
    t: opt.t || '继续',
    key: key ? 1 : 0,
  });
  if (l.choices.length > 80) l.choices.splice(0, l.choices.length - 80);
  // 按卡记一个年份：不是给当前用的，是给后面的内容一个「你当年选过」的钩子。
  if (card.id) l.story.flags[`ch_${card.id}`] = at;
}

/* --------------------------- 选项后果预览 ---------------------------
 * 事件卡的 592 个选项全是 fx（函数），没有可读的代价表。想在按钮上
 * 先说清「这一选大概会怎样」，只能拿一份存档副本真跑一遍，再取前后差值。
 *
 * 三条规矩：
 *  1) 只动副本：clone 走存档同一套 JSON，不共享引用。
 *  2) 不跑年度牌/世界钟（spend 里的 previewDepth）：月俸、大比罚钱、
 *     坐骑老死是时间自己发生的事，不算到这一选头上。
 *  3) 随机数换成固定序列，跑三遍取范围；真实 Math.random 一点不动——
 *     看一眼选项，不该改变后面抽什么卡。
 * 返回 null 表示这个选项算不出（没有 fx / fx 抛错），UI 就不挂 chip。 */
const PREVIEW_SEEDS = [0x1a2b3c4d, 0x5e6f7a8b, 0x9c0d1e2f];

function cloneForPreview(state) {
  try { return JSON.parse(JSON.stringify(state)); }
  catch (err) { return null; }
}

const pvNum = (v) => (Number.isFinite(+v) ? +v : 0);

function diffCounts(a, b, skip) {
  const out = [];
  const keys = new Set([...Object.keys(a || {}), ...Object.keys(b || {})]);
  for (const k of keys) {
    if (k === skip) continue;
    const d = pvNum(b && b[k]) - pvNum(a && a[k]);
    if (d) out.push({ id: k, n: d });
  }
  return out;
}

function diffPeople(a, b) {
  const out = [];
  const keys = new Set([...Object.keys(a || {}), ...Object.keys(b || {})]);
  for (const id of keys) {
    const d = pvNum(b && b[id] && b[id].favor) - pvNum(a && a[id] && a[id].favor);
    if (d) out.push({ id, n: d });
  }
  return out;
}

function diffBond(a, b) {
  const out = [];
  for (const f of b || []) {
    const old = (a || []).find((x) => x.id === f.id);
    const d = pvNum(f && f.bond) - pvNum(old && old.bond);
    if (d) out.push({ id: f.id, name: f.name || f.id, n: d });
  }
  return out;
}

function diffKeepsakes(a, b) {
  const out = [];
  for (const k of Object.keys(b || {})) if (!a || !a[k]) out.push({ id: k, name: (b[k] && b[k].name) || '' });
  return out;
}

function previewSnapshot(base, opt, seed) {
  const after = cloneForPreview(base);
  if (!after) return null;
  const saved = Math.random;
  let x = seed >>> 0;
  Math.random = () => {
    x = (x * 1664525 + 1013904223) >>> 0;
    return x / 4294967296;
  };
  previewDepth += 1;
  try {
    opt.fx(after);
  } catch (err) {
    return null;
  } finally {
    previewDepth -= 1;
    Math.random = saved;
  }
  const la = base.life || {};
  const lb = after.life || {};
  return {
    // 剩下的寿命才是玩家在意的数字：span 涨的年数，减去这一选流逝的年数
    left: (pvNum(lb.span) - pvNum(lb.year)) - (pvNum(la.span) - pvNum(la.year)),
    lingshi: pvNum(lb.lingshi) - pvNum(la.lingshi),
    merit: pvNum(after.merit) - pvNum(base.merit),
    wu: pvNum(lb.wu) - pvNum(la.wu),
    karma: pvNum(lb.karma) - pvNum(la.karma),
    intent: pvNum(lb.swordIntent) - pvNum(la.swordIntent),
    sec: Math.round((pvNum(lb.secBonus) - pvNum(la.secBonus)) * 100),
    trib: Math.round((pvNum(lb.tribBoost) - pvNum(la.tribBoost)) * 100),
    guard: pvNum(lb.guard) - pvNum(la.guard),
    expSave: pvNum(lb.expSave) - pvNum(la.expSave),
    realm: pvNum(lb.realm) - pvNum(la.realm),
    ledger: (lb.ledger || []).length - (la.ledger || []).length,
    mind: (lb.mind || []).filter((x) => !(la.mind || []).some((y) => y.id === x.id)).length,
    wounds: (lb.wounds || []).length - (la.wounds || []).length,
    bag: diffCounts(la.bag, lb.bag, 'sword'),
    items: diffCounts(la.items, lb.items),
    sword: !(la.bag && la.bag.sword) && lb.bag && lb.bag.sword ? lb.bag.sword : '',
    mount: !la.mount && lb.mount ? 1 : 0,
    favor: diffPeople(la.people, lb.people),
    bond: diffBond(la.folk, lb.folk),
    keepsakes: diffKeepsakes(la.keepsakes, lb.keepsakes),
    dao: !la.daoLv && lb.daoLv ? lb.daoLv : '',
    way: !la.way && lb.way ? lb.way : '',
    origin: !la.origin && lb.origin ? lb.origin : '',
    fate: !la.fate && lb.fate ? 1 : 0,
  };
}

function pvRange(vals) {
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  return { min, max, stable: min === max };
}

function mergeEntries(lists) {
  const firsts = [];
  const seen = new Set();
  for (const list of lists) for (const it of list) if (!seen.has(it.id)) { seen.add(it.id); firsts.push(it); }
  return firsts.map((it) => {
    const vals = lists.map((l) => {
      const hit = l.find((x) => x.id === it.id);
      return hit ? hit.n : 0;
    });
    return { id: it.id, name: it.name || '', ...pvRange(vals) };
  });
}

/* 随机挑了一个人：三次跑的名单不一致时，别报具体名字，报一个泛称。 */
function mergePeople(lists, generic) {
  const rows = mergeEntries(lists);
  if (!rows.length) return [];
  if (!rows.every((r) => r.stable)) {
    // 别用 Math.max(0, n)：随机撞上的是「扣亲疏」时会被抹成 0，玩家
    // 就看不见这一选会得罪人。按有符号求和，三次不一致就老老实实给范围。
    const vals = lists.map((l) => l.reduce((s, x) => s + x.n, 0));
    return [{ id: '*', name: generic, ...pvRange(vals) }];
  }
  return rows;
}

function mergeKeepsakes(lists, generic) {
  const rows = mergeEntries(lists.map((l) => l.map((k) => ({ id: k.id, name: k.name, n: 1 }))));
  if (!rows.length) return [];
  return rows.every((r) => r.stable) ? rows : [{ id: '*', name: generic, min: 1, max: 1, stable: true }];
}

const PREVIEW_SCALARS = ['left', 'lingshi', 'merit', 'wu', 'karma', 'intent', 'sec', 'trib',
  'guard', 'expSave', 'realm', 'ledger', 'mind', 'wounds', 'mount', 'fate'];

/** 选项后果预览：返回结构化差值，UI 自己排版。算不出就返回 null。 */
export function previewOption(state, opt) {
  if (!state || !opt || typeof opt.fx !== 'function' || opt.duel) return null;
  // G-08 检定选项：成算与败果由 riskChipText 直接给，不在副本上预掷骰子。
  if (opt.risk) return null;
  // 真档只当「之前」，一次都不 clone：三遍跑的全是副本。
  const rows = [];
  for (const seed of PREVIEW_SEEDS) {
    const r = previewSnapshot(state, opt, seed);
    // 某一遍被随机数带进死角（fx 抛错）就丢掉这一遍，别连累另外两遍。
    if (r) rows.push(r);
  }
  if (!rows.length) return null;
  const out = {};
  for (const k of PREVIEW_SCALARS) out[k] = pvRange(rows.map((r) => r[k]));
  out.bag = mergeEntries(rows.map((r) => r.bag));
  out.items = mergeEntries(rows.map((r) => r.items));
  out.favor = mergePeople(rows.map((r) => r.favor), '同门');
  // 同一个人，亲疏那一行已经说过了：bond 是亲疏派生的档位，别报两遍。
  const favorIds = new Set(out.favor.map((x) => x.id));
  out.bond = mergePeople(rows.map((r) => r.bond), '同门')
    .filter((x) => !favorIds.has(x.id) && !(x.id === '*' && favorIds.has('*')));
  out.keepsakes = mergeKeepsakes(rows.map((r) => r.keepsakes), '一件旧物');
  out.sword = rows.every((r) => r.sword === rows[0].sword) ? rows[0].sword : '一把剑';
  out.dao = rows.some((r) => r.dao) ? '结为道侣' : '';
  out.way = rows.every((r) => r.way === rows[0].way) ? rows[0].way : '';
  out.origin = rows.every((r) => r.origin === rows[0].origin) ? rows[0].origin : '';
  return out;
}

/** 大限页 / 人物页用：最近做过的选择。keyOnly 只取主线、章节、一次性卡。 */
export function choiceTrail(state, n = 5, keyOnly = false) {
  const l = ensure(state);
  const list = keyOnly ? l.choices.filter((x) => x.key) : l.choices;
  return list.slice(-n);
}

/* 第三面：交心之后，他们开始跟你谈自己的事（stage 3 优先于 2 和 1） */
NPCCARDS.push(
  {
    id: 'n_shen3',
    stage: 3,
    npc: 'shen',
    scenes: ['plaza', 'map', 'gate'],
    title: '他要下山了',
    body: '沈三换了身旧衣裳，背着包袱站在山门口。「我娶了山下的姑娘。」他说，「以后不常来了。你要是上了台，我在山下给你烧香。」',
    cond: (s) => bondOf(s, 'shen') >= 3 && ensure(s).year >= 40,
    opts: [
      { t: '送他到山门', res: '你们一路没说话。到门口，他回头笑了笑，像当年递饼那一下。',
        fx: (s) => { bond(s, 'shen', 1); log(s, 'bond', '送沈三下山。他说：你要是上了台，我在山下给你烧香。', 'shen'); } },
      { t: '叫他别走', res: '他站了很久，最后还是走了。「人总要下山的。」',
        fx: (s) => { log(s, 'bond', '你叫沈三别走。他还是走了，说人总要下山的。', 'shen'); } },
    ],
  },
  {
    id: 'n_xiao',
    stage: 1,
    art: 'b_08.png', who: '小满',
    npc: 'xiao',
    scenes: ['alchemy', 'forest', 'map'],
    title: '药圃边上的小孩',
    body: '新管事带来个药童，叫小满，蹲在药圃边拔草，手指头上全是泥。他举着一株草问你：「这个能吃吗？」',
    cond: (s) => ensure(s).year >= 40,
    opts: [
      { t: '蹲下来教他认', res: '你教了他半个下午。他记不住，但一直在点头。',
        fx: (s) => { spend(s, 1); addItem(s, 'herb', 1); bond(s, 'xiao', 1); log(s, 'bond', '你蹲在药圃边，教小满认了半下午的草。', 'xiao'); } },
      { t: '说「不能，别乱碰」', res: '他哦了一声，把草扔了，又蹲回去拔。',
        fx: (s) => log(s, 'deed', '小满举着一株草问你，你说不能吃。', 'xiao') },
    ],
  },
  {
    id: 'n_xiao2',
    stage: 2,
    npc: 'xiao',
    scenes: ['alchemy', 'forest', 'map'],
    title: '一包药渣',
    body: '小满在丹房后墙等你，塞给你一个纸包：「师父说这些没用。我看还能用。」纸包是热的。',
    cond: (s) => bondOf(s, 'xiao') >= 2,
    opts: [
      { t: '收下', res: '他一直看着你收好，才跑回去。',
        fx: (s) => { addItem(s, 'herb', 2); bond(s, 'xiao', 1); log(s, 'bond', '小满塞给你一包还能用的药渣。', 'xiao'); } },
      { t: '说你自己留着', res: '他把纸包攥紧了，没再说话。',
        fx: (s) => log(s, 'deed', '小满给你药渣，你说让他自己留着。', 'xiao') },
    ],
  },
  {
    // 重逢卡：文案必须跟 b_08 的少年立绘对得上——只写「长开了」，不写「中年妇人」；
    // 「等」接的是 n_xiao2「后墙等你」的旧伏笔，不是凭空守了三十年。
    id: 'n_xiao3',
    stage: 3,
    art: 'b_08.png', who: '小满',
    npc: 'xiao',
    scenes: ['alchemy', 'gate', 'map'],
    cond: (s) => bondOf(s, 'xiao') >= 3 && ensure(s).seen.n_xiao2 && ensure(s).year >= 52,
    title: '灶火后面',
    body: '你再回丹房，当年在后墙等你的小满已经长开了，自己掌了一炉灶。他看见你，没喊人，先舀了半碗刚出的药汤，倒进你碗里。',
    opts: [
      { t: '坐下陪他喝完（一年）', res: '药汤是苦的。他说：「我把火压小了，苦得没那么冲。」临走时他补了一句：「灶上出了事，还是给你留一碗。」',
        fx: (s) => { spend(s, 1); ensure(s).wu += 1; bond(s, 'xiao', 1); log(s, 'bond', '小满长开了，在丹房掌灶。他给你倒了半碗刚出的药汤。', 'xiao'); } },
      { t: '说：往后别等人了', res: '他说：「我没等人，我等灶火。」可火早熄了，他还坐在灰跟前看着。',
        fx: (s) => { ensure(s).wu += 1; log(s, 'omen', '小满说他在等灶火。可火早熄了，他还坐在灰跟前。', 'xiao'); } },
    ],
  },
  {
    id: 'n_fu',
    stage: 1,
    art: 'b_02.png', who: '卖符的人',
    npc: 'fu',
    scenes: ['forest', 'plaza', 'map'],
    title: '山道上卖符的人',
    body: '山道上蹲着个卖符的，摊子只有一块布。他拿手指点你：「你身上有死气。一张符，保你一年。」',
    opts: [
      { t: '花一年，换一张', res: '他画完，吹了吹墨。「记住，不是保你，是给你多一次机会。」',
        fx: (s) => { spend(s, 1); addItem(s, 'charm', 1); log(s, 'deed', '你花了一年，在山道上买了张符。', 'fu'); } },
      { t: '说「你这符是假的」', res: '他也不恼，把符收起来：「那你就走你的路。」',
        fx: (s) => { ensure(s).karma += 1; log(s, 'omen', '你说了卖符人的符是假的。他说：那你走你的路。', 'fu'); } },
    ],
  },
  {
    id: 'n_fu2',
    stage: 2,
    npc: 'fu',
    scenes: ['forest', 'plaza', 'map'],
    title: '他还在那儿',
    body: '又是那条山道。卖符的人认出了你，从布底下摸出三张：「这次不要钱。你欠我一句话。」',
    cond: (s) => bondOf(s, 'fu') >= 1 || ensure(s).year >= 25,
    opts: [
      { t: '接下，问他欠什么', res: '「等你上了台，」他说，「心里想着我这张脸就行了。」',
        fx: (s) => { addItem(s, 'charm', 3); bond(s, 'fu', 1); log(s, 'omen', '卖符的人白给了你三张符，说等你上台想着他的脸。', 'fu'); } },
      { t: '不接', res: '他笑：「也好。省得你忘不掉。」',
        fx: (s) => log(s, 'omen', '卖符的人要白给你符，你没接。', 'fu') },
    ],
  },
);

/* 前世遗泽：上一世活到什么境地，下一世开局的底子就不一样。
   不是数值奖励，是「你还记得怎么活」。
   关系每世重排（残念半真半假），但旧物握得过来：它只作念想，不作装备。 */
export function lineageGain() {
  const r = readRelic();
  if (!r) return { span: 0, wu: 0, dao: 0, hp: 0, from: null, keeps: [], minds: 0, party: [] };
  const realm = r.realm || 0;
  const merit = r.merit || 0;
  const keeps = (Array.isArray(r.keepsakes) ? r.keepsakes : []).slice(0, 3);
  const lf = fates.lineageFromRelic(r);
  return {
    span: realm >= 3 ? 40 : realm === 2 ? 24 : realm === 1 ? 12 : 0,
    // 带着别人给过的东西投胎，心里多点底：最多两分悟，不会把一世撑坏
    wu: (merit >= 400 ? 3 : merit >= 150 ? 2 : merit >= 40 ? 1 : 0)
      + (keeps.length >= 3 ? 2 : keeps.length >= 1 ? 1 : 0),
    dao: realm >= 2 ? 20 : realm === 1 ? 10 : 0,
    hp: realm >= 3 ? 18 : realm === 2 ? 12 : realm === 1 ? 6 : 0,
    from: { year: r.year, rank: r.rank, merit },
    keeps: keeps.map((k) => (k.from ? `${k.name}（${k.from}）` : k.name)),
    // G-05：命格传承（K-09 遗泽）：传承点余额 / 跨世见过的命格 / 已解锁的传承命格
    fateBank: lf.bank,
    fateSeen: lf.seen,
    fateUnlocked: lf.unlocked,
    fateLast: lf.last,
    minds: r.minds || 0,
    party: (Array.isArray(r.party) ? r.party : []).map((p) => p.name),
    // 前世剑狱：readRelic 里没有这两项的老档自然为 null，命簿首屏就不硬编一块空账。
    dungeon: r.dungeon && typeof r.dungeon === 'object' ? r.dungeon : null,
    marks: r.marks && typeof r.marks === 'object' ? r.marks : null,
    // 前世账：老遗泽没有这两项，按 null 返回，命簿就不硬编空块。
    ending: r.ending && typeof r.ending === 'object' ? r.ending : null,
    ledger: r.ledger && typeof r.ledger === 'object' ? r.ledger : null,
    karma: Number.isFinite(+r.karma) ? +r.karma : 0,
  };
}

export function applyLineage(l) {
  const g = lineageGain();
  if (!g.from) return g;
  l.lineage = g;
  l.span = (l.span || 80) + g.span;
  l.wu = (l.wu || 0) + g.wu;
  // g.dao 是「成」（筑基 10 = 十成）：secBonus 在 seclude 里按小数乘，除 10 再存
  l.secBonus = (l.secBonus || 0) + g.dao / 10; // 第一次闭关就吃得着
  l.lineageHp = g.hp;
  l.relicMemo = g.keeps.slice();
  // 前世剑狱：只带进命簿的记认，不带进 powerOf / vitals。
  l.lineageDungeon = g.dungeon ? { ...g.dungeon, echoes: (g.dungeon.echoes || []).slice(-8) } : null;
  l.lineageMarks = g.marks ? { ...g.marks } : null;
  // G-05 命格承接：传承点带入这一世，花掉/解锁都从这笔里扣，结算时再写回遗泽
  l.fateBank = Math.max(0, Math.round(Number(g.fateBank) || 0));
  l.fateBaseBank = l.fateBank;
  l.fateSeen = { ...(g.fateSeen || {}) };
  l.fateUnlocked = { ...(g.fateUnlocked || {}) };
  l.fateLast = typeof g.fateLast === 'string' ? g.fateLast : '';
  l.bag.herb = (l.bag.herb || 0) + Math.min(2, Math.floor(g.keeps.length / 2));
  /* 上一世留下的东西不只该被「自动吃掉」：开一世时给玩家一次挑选——
   * 供旧物、烧遗言、还是记下那个名字。卡片由 drawEvent 优先摆出来，
   * 选完把 pending 清空；没选成（存档回滚 / 直接跳过）也只出现一次。 */
  l.pendingLineage = {
    from: g.from,
    keeps: g.keeps.slice(),
    minds: g.minds || 0,
    at: l.year,
  };
  if (g.keeps.length) {
    l.chronicle.push({
      year: l.year, kind: 'omen', npc: null,
      text: `行囊里还带着上一世的旧物：${g.keeps.join('、')}。人得重新认识，东西倒是认得你。`,
    });
  }
  return g;
}

/* ------------------------------- 传承 ------------------------------- */
export function readRelic() {
  try {
    return JSON.parse(localStorage.getItem(RELIC_KEY) || 'null');
  } catch {
    return null;
  }
}

/** 这一世会留下什么。死亡页和真正写进存档的是同一份，免得说的和给的不一样。 */
export function relicOf(state) {
  const l = ensure(state);
  const r = rankOf(state);
  const w = initWorld(state);
  /* 前世账（K-09）：收场与账本摘要随遗泽一起留下，下一世命簿/因果账/三问读得到。
     只读这一世现成的字段，不新增顶层 state，也不改 lineageGain 的加点口径。 */
  let ending = null;
  if (l.story && l.story.flags && l.story.flags.departed) {
    ending = { key: 'out', title: '出' };
  } else {
    const d = deathEnding(state);
    if (d.key) ending = { key: d.key, title: d.title };
  }
  const dueRows = Array.isArray(l.ledger) ? l.ledger : [];
  const lostMap = l.ledgerLost && typeof l.ledgerLost === 'object' ? l.ledgerLost : {};
  const lostList = Object.keys(lostMap);
  const lost = { refused: 0, lapsed: 0, other: 0 };
  lostList.forEach((k) => {
    const why = (lostMap[k] || {}).why;
    if (why === 'refused') lost.refused += 1;
    else if (why === 'lapsed') lost.lapsed += 1;
    else lost.other += 1;
  });
  return {
    year: l.year, rank: r.name, merit: state.merit || 0, best: daoOf(state), at: Date.now(),
    realm: realmIndex(state),
    jiazi: Object.keys(l.jiaziLog || {}).filter((k) => !k.endsWith('_taken')).length,
    // 上一世的人，只留下「他曾如何」；这一世关系会重排，所以残念半真半假
    echoes: (w.folk || []).slice(0, 4).map((f) => ({
      text: `${f.name}（${f.archName}）——${f.want}。${f.last || f.tell}`,
      truth: f.bond >= 1,
    })),
    // 人物线走到底才有：下一世不认得人，却还认得这几件东西
    keepsakes: keepsakeList(state).map((k) => ({ id: k.id, name: k.name, from: k.from, year: k.year })),
    minds: Object.keys(l.mindDone || {}).length,
    party: partyOf(state).map((id) => ({ id, name: personDefOf(state, id).name })),
    /* 前世账：收场 key/title、因果账摘要、业力。字段可缺，老遗泽读不到就按 null 处理。 */
    ending,
    ledger: {
      due: dueRows.length,
      done: Object.keys(l.ledgerDone || {}).length,
      lost,
      names: dueRows.slice(0, 3).map((x) => x.name || x.who || x.id || '一笔账'),
    },
    karma: l.karma || 0,
    // G-05 命格：这一世选的命格、见过的命格、解锁的传承命格与传承点余额（接 K-09）
    fates: fates.lineageRecord(state),
    // 剑狱这一世的账：下一世命簿首屏要能看见前世走过几趟、到过多深、盖过几枚印记。
    // 印记只作记认，不折战力（trial_marks 仍按 bornAt 归零）。
    dungeon: {
      runs: Math.max(0, Number(l.dungeon && l.dungeon.runs) || 0),
      deepest: Math.max(0, Number(l.dungeon && l.dungeon.deepest) || 0),
      cleared: !!(l.dungeon && l.dungeon.cleared),
      echoes: Array.isArray(l.dungeon && l.dungeon.echoes) ? l.dungeon.echoes.slice(-8) : [],
    },
    marks: readMarksSnapshot(l.bornAt),
  };
}

/** 读这一世的试炼印记（只读快照）；转世时 relic 先取一次，新一世再归零。 */
function readMarksSnapshot(bornAt) {
  const zero = { sword: 0, abyss: 0, trial: 0 };
  try {
    const raw = JSON.parse(localStorage.getItem('lingxu.trial.marks.v1') || 'null');
    if (!raw || typeof raw !== 'object') return zero;
    if (bornAt && Number(raw.at) && Number(raw.at) !== Number(bornAt)) return zero;
    const m = raw.marks && typeof raw.marks === 'object' ? raw.marks : {};
    return {
      sword: Math.max(0, Math.min(6, Math.round(Number(m.sword) || 0))),
      abyss: Math.max(0, Math.min(6, Math.round(Number(m.abyss) || 0))),
      trial: Math.max(0, Math.min(3, Math.round(Number(m.trial) || 0))),
    };
  } catch {
    return zero;
  }
}

export function writeRelic(state) {
  const rec = relicOf(state);
  try {
    // 残念必须取最新一世，不能只留「道行最高」的那一世
    localStorage.setItem(RELIC_KEY, JSON.stringify(rec));
  } catch {
    /* 隐私模式忽略 */
  }
  return rec;
}

/* 开一世的第一次挑选：上一世留下的，你带哪一样走。
 * 自动加成的底子照旧（lineageGain 已经落在 span/wu/secBonus 上），
 * 这张卡给的是「还要再多拿一样」——拿旧物、拿遗言、还是拿仇人的名字。
 * 三样都不是白拿：旧物只换手上功夫，遗言只换一点悟，仇人的名字会
 * 在十来年后自己找上门（LINEAGE_ECHO）。 */
export const LINEAGE_CARD = {
  id: 'lineage_pick',
  sig: true,
  once: true,
  noVoice: true,
  scenes: [ANY],
  cond: (s) => !!ensure(s).pendingLineage,
  title: '上一世留下的三样',
  body: (s) => {
    const pl = ensure(s).pendingLineage || {};
    const from = pl.from || {};
    const keeps = (pl.keeps || []).length ? `旧物有：${pl.keeps.join('、')}。` : '旧物没有留下什么。';
    return `你睁眼的时候，枕边放着三样东西，摆得齐整，边角对着枕头。${keeps}
上一世你走到${from.rank || '半路'}，${from.year ? `第 ${from.year} 年` : '没走多远'}就停了。
拿得动的东西只有一样。`;
  },
  opts: [
    {
      t: '把旧物供在案上',
      res: '你把那件东西擦干净，摆在书案最里面。它不该被用，该被记得。',
      fx: (s) => {
        const l = ensure(s);
        l.relicAtk = Math.min(0.30, (l.relicAtk || 0) + 0.06);
        l.relicHp = (l.relicHp || 0) + 4;
        l.story.flags.lineage_relic = l.year;
        l.pendingLineage = null;
        log(s, 'omen', '你把上一世的旧物供在案上。夜里起身，总觉得它认得你。');
      },
    },
    {
      t: '把遗言烧了',
      res: '纸烧得很快。最后一行字卷起来，又平下去，没了。你记住了开头那一句。',
      fx: (s) => {
        const l = ensure(s);
        l.wu = (l.wu || 0) + 2;
        gainMerit(s, 3);
        l.story.flags.lineage_words = l.year;
        l.pendingLineage = null;
        log(s, 'deed', '你把上一世的遗言烧了，只记住开头那一句。');
      },
    },
    {
      t: '记下那个名字',
      res: '你把那个名字念了三遍，念到不用看纸。念完你才发现，自己把纸攥皱了。',
      fx: (s) => {
        const l = ensure(s);
        addLingshi(s, 12); // 那个名字底下压着的一点东西，算是先付的
        l.karma = (l.karma || 0) + 1;
        l.story.flags.lineage_enemy = l.year;
        l.pendingLineage = null;
        log(s, 'evil', '你记下了上一世那个人的名字。名字底下还压着十二块灵石。');
      },
    },
  ],
};

/* 记下的名字隔十来年自己找上门。不是报应，是上一世没说完的话。 */
export const LINEAGE_ECHO = {
  id: 'lineage_enemy',
  sig: true,
  once: true,
  scenes: [ANY],
  cond: (s) => {
    const f = ensure(s).story.flags || {};
    return !!f.lineage_enemy && ensure(s).year >= f.lineage_enemy + 10;
  },
  title: '前世那个人',
  body: '山道上有人等你。你不认识他，他却先开口，叫的是你上一世的名字。\n「你记下了我的名字，」他说，「我总得来一趟。」',
  opts: [
    {
      t: '了断（−1 年）',
      res: '你们在山道上过了几招。他先停的手，说：这回算说清了。',
      fx: (s) => {
        const l = ensure(s);
        spend(s, 1);
        gainMerit(s, 16);
        addIntent(s, 2);
        l.flags.lineage_enemy_done = l.year;
        delete l.story.flags.lineage_enemy;
        log(s, 'deed', '上一世那个人找上门。你和他在山道上过了几招，算说清了。');
      },
    },
    {
      t: '坐下听他说',
      res: '他说了半日。说的都是上一世的事，有些你记得，有些你不记得。',
      fx: (s) => {
        const l = ensure(s);
        l.wu = (l.wu || 0) + 2;
        gainMerit(s, 6);
        l.flags.lineage_enemy_done = l.year;
        delete l.story.flags.lineage_enemy;
        log(s, 'omen', '上一世那个人找上门。你坐下来听他说了半日。');
      },
    },
    {
      t: '说：我不认识你',
      res: '他看了你很久，最后说：「也好。」转身走了，走得很慢。',
      fx: (s) => {
        const l = ensure(s);
        l.karma = (l.karma || 0) + 1;
        gainMerit(s, -4);
        l.flags.lineage_enemy_done = l.year;
        delete l.story.flags.lineage_enemy;
        log(s, 'evil', '上一世那个人找上门，你说不认识他。');
      },
    },
  ],
};
EVENTS.push(LINEAGE_CARD, LINEAGE_ECHO);

/* 第三批：把每个地点都填满（剑冢 / 渡劫台 / 藏经阁 / 广场 原来太空） */
EVENTS.push(
  {
    id: 'e_nameless',
    scenes: ['sword'],
    title: '石缝里的无名剑',
    body: '石缝里插着一柄没有名字的剑，剑柄上缠着早烂了的布条。你伸手的时候，它震了一下，土从剑身上落下来。剑身上缠着暗绿的锈，石缝里长满湿苔，剑刃没进石中，只剩三寸露在外头。你收手时带下一片苔，脚边的碎石跟着滚了两下。',
    opts: [
      { t: '拔出来（两年）', res: '剑出土的时候没有声音。你忽然觉得，从今往后这柄剑就叫你的名字了。',
        fx: (s) => { spend(s, 2); ensure(s).wu += 1; ensure(s).karma += 1; log(s, 'omen', '你从石缝里拔出一柄无名剑。它认了你，也就断了别人的念想。'); } },
      { t: '把手收回来', res: '剑还在原地。你回头看它的时候，觉得它也在看你。',
        fx: (s) => log(s, 'omen', '石缝里有柄无名剑。你伸手，又收了回来。') },
    ],
  },
  {
    id: 'e_stele',
    scenes: ['sword'],
    title: '剑碑上的字',
    body: '剑碑上刻满了名字，大多已经磨平。最上面一行还很清楚：那是个死了三百年的人。碑面上落着一层细灰，名字的字口深浅不一，最上面那行刻得比别的深。风从碑后过来，吹动你袖口，石面上留下你手按过的印子。碑脚堆着几块碎石，其中一块上有半个刻坏的「剑」字。你身后的石阶上趴着一只死去的甲虫，壳翻过来朝上。',
    opts: [
      { t: '拓下来一张', res: '墨干在纸上。你把纸折好，塞进怀里，隔着衣服能摸到墨迹的硬边。下山路上你又摸了摸怀里，纸角还硬着。',
        fx: (s) => { spend(s, 1); addItem(s, 'jade', 1); log(s, 'deed', '你在剑碑前拓了一张字。'); } },
      { t: '站一会儿就走', res: '风从碑缝里过去，声音像有人在念名字。你听了两声，抬脚走了。',
        fx: (s) => log(s, 'deed', '你在剑碑前站了一会儿。') },
    ],
  },
  {
    id: 'e_summit',
    scenes: ['tribulation'],
    title: '孤峰上的背影',
    body: '有人比你先上了孤峰，背对你站着，看着云海。你没听见他呼吸。峰顶的风很硬，那人的衣摆一动不动，脚下云海翻得缓慢。你走近两步，石面上的露水沾湿了鞋面，他还是没回头。',
    opts: [
      { t: '陪他站一夜（一年）', res: '天亮的时候他已经不在了。地上有两个脚印，不是你的。',
        fx: (s) => { spend(s, 1); ensure(s).karma = Math.max(0, ensure(s).karma - 1); log(s, 'omen', '你在孤峰上陪一个背影站了一夜。天亮时他已经不在了。'); } },
      { t: '下山去', res: '你走到半路回头看，峰顶已经空了。',
        fx: (s) => log(s, 'omen', '孤峰上有个背影。你下山了，回头看时峰顶空了。') },
    ],
  },
  {
    id: 'e_storm',
    scenes: ['tribulation'],
    title: '雷云在聚',
    body: '云从西边压过来，很低。老人在远处喊了一句什么，被风吞了。风把坡上的草压得贴地，云层里有暗红的亮闪了一下，闷雷从远处滚过来。你往山下看，山门方向亮起几盏灯，路上的行人都往回赶。你脚边的草叶全伏向一边，石缝里的土被风吹出来。远处的峰顶还亮着一点暗红，云在往那里聚。',
    opts: [
      { t: '提前下山（一年）', res: '你走到山脚，雷才响。那声音是冲着峰顶去的。回头看时，峰顶的云已经压得贴住了石台。',
        fx: (s) => { spend(s, 1); log(s, 'deed', '雷云聚起来的时候，你提前下了孤峰。'); } },
      { t: '站着看完（三年）', res: '雷劈在峰顶的旧石台上，石头裂了。你数了七下。第八下没来，风却把碎石吹到了坡下。',
        fx: (s) => { spend(s, 3); ensure(s).wu += 1; log(s, 'omen', '你在孤峰上看完了一场雷。石头裂了，你数了七下。'); } },
    ],
  },
  {
    id: 'e_page',
    scenes: ['library'],
    title: '自己翻开的书',
    body: '架上的书自己翻开了一页，风没有动。那一页上的字，你一个都不认识，却看得懂。书页的纸色发黄，字迹细小，行与行之间留着空白，风从窗缝进不来。你伸手按住纸角，那页的字慢慢显出一道浅影。',
    opts: [
      { t: '读下去', res: '你读了一夜。第二天照镜子，看见自己眼睛里有一道很细的血丝。',
        fx: (s) => { ensure(s).wu += 1; ensure(s).karma += 1; log(s, 'omen', '你读了那本自己翻开的书。'); } },
      { t: '合上，放回去', res: '书页合上的时候，你听见一声很轻的叹息。',
        fx: (s) => log(s, 'deed', '书自己翻开了。你合上，放回了架子。') },
    ],
  },
  {
    id: 'e_dust',
    ageMin: 46,
    scenes: ['library'],
    title: '尘埃里的批注',
    body: '一本旧册子的空白处，有人用很淡的墨写满了批注。字迹跟你自己的，有七分像。旧册的封皮裂了线，批注压在行间，墨色浅得快要看不见，纸页边上卷了。你把册子凑近窗光，指尖在字迹上停了停，沾了一点灰。',
    opts: [
      { t: '照他的写法试两年', res: '两年后你发现，你和他犯的错，是同一个错。',
        fx: (s) => { spend(s, 2); ensure(s).wu += 1; log(s, 'deed', '你照着旧册子上的批注修了两年。'); } },
      { t: '不信他，合上', res: '你把册子放回去。批注里的人，也就没再说话。',
        fx: (s) => log(s, 'deed', '旧册子上有别人的批注，你没信。') },
    ],
  },
  {
    id: 'e_notice', early: true,
    ageMax: 30,

    scenes: ['plaza'],
    title: '大比公告',
    body: '广场的石壁上贴了新的红纸：三年后宗门大比，外门可报名。围观的人不少，没人说话。红纸被浆糊粘得四角发翘，纸面上的字墨很浓，风一吹，纸边拍在石壁上。人群里有人踮脚看日期，又慢慢把脚放平了。红纸最下面印着报名的期限和地点，字迹被浆糊糊住了一角。人群后头有人拎着一只旧布包，站了站又走了。',
    opts: [
      { t: '报名（两年准备）', res: '你在名册末尾写下名字。管事的看了你一眼，笔画很轻。名册纸边磨毛了，前面已经写满了半页。',
        fx: (s) => { spend(s, 2); ensure(s).wu += 1; log(s, 'deed', '你在宗门大比的名册上写了名字。'); } },
      { t: '把红纸撕了', res: '纸在你手里碎了。旁边的人往后退了一步。浆糊的碎屑粘在你指头上，搓了两下没掉。',
        fx: (s) => { log(s, 'evil', '你把大比的公告撕了。'); } },
    ],
  },
  {
    id: 'e_child',
    scenes: ['plaza', 'map'],
    title: '找孩子的女人',
    body: '一个妇人拽住你的袖子，说孩子丢了，就在这附近。她的手很冷。她的发髻散了一半，手背上有几道被树枝划破的红痕，鞋上全是泥。她说话时喘得厉害，往山路那头指了两回，指错了方向。她腰间系着一根褪色的红绳，绳子另一头空了半截。路边的草丛被踩得东倒西歪，一直通到山坡下面。她从怀里摸出半块熟悉的干粮，又攥回了手心。',
    opts: [
      { t: '帮她找（两年）', res: '孩子在后山睡着了。妇人抱着他，给你磕了个头。她磕完头才发现，膝盖上全是泥。',
        fx: (s) => { spend(s, 2); ensure(s).karma = Math.max(0, ensure(s).karma - 1); log(s, 'deed', '你帮一个妇人找了两年孩子，最后在后山找到了。'); } },
      { t: '说你有事', res: '她的手松开得很慢。你走出很远，还觉得袖子是冷的。身后传来她又喊了一声孩子的名字。',
        fx: (s) => { ensure(s).karma += 1; log(s, 'omen', '妇人求你找孩子，你说有事。她的手松开得很慢。'); } },
    ],
  },
  {
    id: 'e_dog',
    scenes: [ANY],
    title: '一条不会叫的狗',
    body: '山道边蹲着一条狗，很瘦，不叫，只是看着你。它跟着你走了一段。它的肋骨一根根能数清，耳朵缺了半块，尾巴夹着，走几步就回头看你。路边一块石头被它蹭了一个印子，毛上沾着草籽和泥。它前爪结着一处旧痂，走起来跛着半边。你摸出怀里的干饼，它鼻子抽了两下，没往前凑。山道旁的草丛里有它刨过的痕迹，土是新的。你蹲下去，它往后退了半步，又停下来看你伸过来的手。',
    opts: [
      { t: '把干粮分它一半', res: '它吃完，舔了舔你的手，就走了。你后来再没见过它。饼渣掉在石头上，隔天还在原处。',
        fx: (s) => { ensure(s).karma = Math.max(0, ensure(s).karma - 1); gainMerit(s, 2); log(s, 'deed', '你把干粮分了一半给一条不会叫的狗。'); } },
      { t: '把它赶走', res: '它退了两步，还是看着你。你走远之后，它没有跟上来。拐过山弯，你听见身后有很轻的爪声，停了。',
        fx: (s) => log(s, 'deed', '一条狗跟着你，你把它赶走了。') },
      { t: '带它回洞府（两年）', res: '你养了它两年。它不叫，只在门口等。后来有一天它没回来，你也没去找。门口那块垫脚的青石上，还留着它趴出来的一个浅印。',
        fx: (s) => { spend(s, 2); gainMerit(s, 4); ensure(s).wu += 1; log(s, 'deed', '你把一条不会叫的狗带回了洞府，养了两年。'); } },
    ],
  },
  {
    id: 'e_dream',
    scenes: [ANY],
    title: '梦见自己在台上',
    body: '你梦见自己站在孤峰顶，雷在身上滚。梦里有个声音问你：你怕不怕。你还没来得及答，就醒了。醒来时枕头湿了一块，窗纸发青，耳边还留着雷声散尽的嗡嗡响。你抬手摸了摸胸口，里衣凉透了，指头还有点抖。你坐起来，把枕边的旧剑往身前挪了挪。窗外石板上有巡夜人的脚步声，走两步停一下。窗纸透进一点灰白，落在剑鞘上，剑穗垂在床沿。',
    opts: [
      { t: '接着睡（一年）', res: '这次你答了。醒来之后，你记得答案，不记得问了什么。天已经亮了，窗纸透着灰白。',
        fx: (s) => { spend(s, 1); ensure(s).wu += 1; log(s, 'omen', '你梦见自己在台上，这次你答了。'); } },
      { t: '坐起来等天亮', res: '窗纸一点点白。你想着那个问题，想到天亮也没想出来。鸡叫头遍的时候，你才起身。',
        fx: (s) => log(s, 'deed', '你梦见自己在渡劫台上。醒来坐着等天亮。') },
      { t: '去问守台老人（−1 年）', res: '老人听完，只说：「答不上来，就别急着上去。」你在他屋前坐到日头偏西。他的扫帚靠在门边，柄上的布条散开了。',
        fx: (s) => { spend(s, 1); bond(s, 'laozu', 1); ensure(s).wu += 1; log(s, 'omen', '你梦见渡劫台，去问了守台老人。他说：答不上来，就别急着上去。', 'laozu'); } },
    ],
  },
  {
    id: 'e_stone',
    ageMin: 44,

    scenes: [ANY],
    title: '路中间的石头',
    body: '山道中间多了一块石头，不大，正好挡脚。看起来是新翻出来的。石头底下翻起的泥是湿的，边上有几道被踩过的草茎，倒向山道一侧。你蹲下去推了推，石头底下卡着一截断草绳，一动就滑出来。石头表面有一道新鲜的泥印，边上落着几粒碎石。你往山道上看了一眼，回头还能看见自己来时踩出的脚印。',
    opts: [
      { t: '搬开（一年）', res: '石头底下压着东西，用布包着，还很新。布角用麻绳扎紧，解开时抖出一点干土。',
        fx: (s) => { spend(s, 1); addItem(s, 'jade', 1); log(s, 'deed', '你搬开了山道中间那块石头，底下压着一样东西。'); } },
      { t: '跨过去', res: '你跨过去的时候想：会不会有人绊在上面。然后就不想了。走出几步，你还是回头看了一眼。',
        fx: (s) => { karma(s, 1); log(s, 'deed', '山道中间有块石头，你跨过去了。') } },
      { t: '在石上刻个记号（−1 年）', res: '你刻了一道浅痕，让后来的人看得见。刻完站起来，腰有点酸。石粉落在鞋面上，你拍了拍没拍净。',
        fx: (s) => { spend(s, 1); gainMerit(s, 3); log(s, 'deed', '山道中间有块石头。你刻了道记号，提醒后来的人。'); } },
    ],
  },
  {
    id: 'e_knock',
    ageMin: 38,

    scenes: [ANY],
    title: '半夜的敲门声',
    body: '有人敲门，敲三下，停，又敲三下。你开门的时候，外面什么也没有，只有一双泥脚印。门外石阶上留着两行湿泥脚印，脚尖朝着院里，脚印到门槛就断了。你低头看了看，泥印里夹着几片碎草叶，边上还有一滴水。门槛下的缝隙里塞着一小截麻线，线头是新断的。院里的灯照出来，泥印一直通到墙根，墙头瓦片上还留着半个湿手印。',
    opts: [
      { t: '跟着脚印走', res: '脚印断在丹房后面。你站了很久，觉得有人在暗处看着你，没有恶意。丹房后窗透出一点火光，药炉咕嘟响了一声。',
        fx: (s) => { spend(s, 1); log(s, 'omen', '有人半夜敲你的门。你跟着脚印走到丹房后面，脚印断了。'); } },
      { t: '关门，熄灯', res: '你躺回去，听见门外有很轻的呼吸声，一直到天亮。天亮开门，阶上多了一小捆扎好的干柴。',
        fx: (s) => log(s, 'omen', '半夜有人敲门。你关了门，听见门外有呼吸声到天亮。') },
    ],
  },
);


/* ============================== 主线 ============================== */
/* 一条线，四幕，十五个节点。节点按年份排，走到就一定遇见——不是随机，是命。 */

export const ACTS = [
  { n: 1, name: '山门之外', from: 16, to: 24, note: '你想进去' },
  { n: 2, name: '乙字第七', from: 25, to: 40, note: '你被记上了' },
  { n: 3, name: '山底下有东西', from: 41, to: 56, note: '你知道了' },
  { n: 4, name: '台上', from: 57, to: 999, note: '你上去' },
];

export function actOf(state) {
  const l = ensure(state);
  return ACTS.find((a) => l.year >= a.from && l.year <= a.to) || ACTS[ACTS.length - 1];
}

export const setFlag = (state, k, v = 1) => {
  ensure(state).story.flags[k] = v;
};
export const clearFlag = (state, k) => {
  delete ensure(state).story.flags[k];
};
export const flagOf = (state, k) => ensure(state).story.flags[k];

/* 岔口回放：STORY 里的选择各自留下一个记号，这里把它们收成一句句短话。
 * 只在大限 / 结局页显示，不改任何剧情走向，也不新增事件；
 * 目的很简单——你选过的那几个口子，最后得有人替你说一遍。
 * 用点号直接取故事记号，静态体检（audit-story）能认出这些记号确实有人读。 */
export function storyChoices(state) {
  const l = ensure(state);
  const list = [
    [16, '山门口，你跪了一年，换了一个名字。', l.story.flags.kneel],
    [16, '山门满了，你在门口站到天黑。', l.story.flags.proud],
    [18, '你把扫帚立在墙角，没再扫那段路。', l.story.flags.broom],
    [20, '名字被划掉，你去问了为什么。', l.story.flags.askfirst],
    [20, '名字被划掉那天，你在剑冢坐到天黑。', l.story.flags.swordfirst],
    [25, '守台老人说，六十年上去一个，名字都磨平了。', l.story.flags.truth1],
    [28, '赵阈说，他们把他的名字记在册子上了。', l.story.flags.book2],
    [33, '陈执事说，一年三百炉丹，只有三炉是给人吃的。', l.story.flags.chentruth],
    [36, '掌门给你排了乙字第七。前面六个，都不在了。', l.story.flags.seventh],
    [36, '掌门面前，你跪下谢了恩。', l.story.flags.kneel2],
    [43, '你把自己的名字，写在了老人那页纸上。', l.story.flags.selfname],
    [43, '你烧了老人留下的那页纸。', l.story.flags.burnpaper],
    [45, '那本字迹和你一样的册子，你合上放了回去。', l.story.flags.bookclosed],
    [50, '白棠把剑留在剑冢，只带走一副空鞘。', l.story.flags.bt_leave],
    [50, '绛衣半夜敲门，你隔着门让她走了。', l.story.flags.jy_close],
    [50, '裴七拦你，你说：那就大比见。', l.story.flags.pq_hard],
    [50, '道比台上，你赢了裴七，最后一下收住了。', l.story.flags.pq_beat],
    [50, '道比台上，你给裴七留了半招。', l.story.flags.pq_soft],
    [50, '你收到一封落款在十年后的信：别上那座台。', l.story.flags.letter_platform],
    [50, '你问守台老人，自己还剩几年。', l.story.flags.asked_years],
    [50, '半夜钟响，你去看，钟身上多了一个名字。', l.story.flags.bell_seen],
    [50, '半夜钟响，你蒙头接着睡。第二天听说坐化了一个长老。', l.story.flags.bell_slept],
    [58, '雷散之后，你留在山上，把剩下的路走完。', l.story.flags.after_stay],
    [58, '雷散之后，你下山走了一趟，又回来了。', l.story.flags.after_leave],
    [58, '雷散之后，你先去碑前看了一遍名字。', l.story.flags.after_stele],
    [63, '名册递到你手里，你没有替山门挑下一个人。', l.story.flags.next_refuse],
    [63, '名册递到你手里，你挑了一个最该上去的。', l.story.flags.next_pick],
    [63, '名册递到你手里，你把自己的名字又写了一遍。', l.story.flags.next_self],
    [69, '你下到井里看过，那里比传说中安静。', l.story.flags.well_down],
    [69, '你把井口封了，没让山门再往下填人。', l.story.flags.well_seal],
    [69, '井口的风从你身边过去，你没有停。', l.story.flags.well_walk],
    [75, '最后一夜，你在碑上刻了自己的名字。', l.story.flags.last_name],
    [75, '最后一夜，你把名字留给了别人。', l.story.flags.last_give],
    [75, '最后一夜，你什么也没有留下。', l.story.flags.last_none],
  ];
  return list
    .filter(([, , v]) => v !== undefined && v !== null && v !== false)
    .map(([at, t, v]) => ({ t, y: typeof v === 'number' ? v : at }))
    .sort((a, b) => a.y - b.y)
    .map((x) => x.t);
}

/* 去过哪儿、碰过什么：机缘卡的 req.touched 用它判断你是不是已经到过这里 */
export const touchedOf = (state, k) => ensure(state).touched[k] || 0;
export function touch(state, k) {
  const l = ensure(state);
  l.touched[k] = (l.touched[k] || 0) + 1;
}

export const STORY = [
  {
    id: 's01_gate', at: 16, act: 1, sig: true, scene: 'gate',
    title: '山门只收三个人',
    body: '执事站在山门口数名字，数到你就停了。「今年满了。」他说。你看见他身后那张纸上，第三个名字还没写。他手里的笔杆已经磨得发亮，纸角压着一块旧镇纸，山门外还有几个少年探头往里看，谁也不敢进来。<details class="bio-fold"><summary style="min-height:0;padding:7px 10px">细看</summary><div class="bf-body">镇纸缺了一角，底下压着半张发黄的旧名册，风一翻，露出前一年那三个名字，墨迹都淡了。执事把笔尖在砚沿上磕了磕，一小滴墨落在纸边。最前面那个少年的鞋底已经磨破，鞋尖在石阶上蹭了一下。他往前迈了半步，又缩回去，手一直攥着衣角。</div></details>',
    opts: [
      { t: '跪下，求一个名字（一年）', res: '他低头看了你很久，把笔递过来：「自己写。写小一点。」你接过笔，手有点抖，写了三遍才把名字写全。',
        fx: (s) => { spend(s, 1); setFlag(s, 'kneel'); ensure(s).wu += 1; log(s, 'deed', '你在山门口跪了一年，换来一个「外门」的名分。'); } },
      { t: '站着不动', res: '他没再理你。你站到天黑，最后是沈三把你拉走的。他拉你时手里还攥着半块冷饼，掰了一半塞给你。',
        fx: (s) => { setFlag(s, 'proud'); log(s, 'deed', '山门满了。你在门口站到天黑。'); } },
    ],
  },
  {
    id: 's02_broom', at: 18, act: 1, sig: true, scene: 'plaza',
    title: '扫地',
    body: '你在广场扫了两年地。内门弟子从你刚扫过的地方走过去，鞋底带泥，没人低头看一眼。第二天你比往常早起半个时辰，先把那段路扫了一遍。',
    opts: [
      { t: '把那段再扫一遍（一年）', res: '你扫到日头偏西。没有人注意到，你自己注意到了。',
        fx: (s) => { spend(s, 1); ensure(s).wu += 1; log(s, 'deed', '你把内门弟子踩脏的那段路，重扫了一遍。'); } },
      { t: '把扫帚立在墙角', res: '扫帚立在那儿，像一根插在地里的香。',
        fx: (s) => { setFlag(s, 'broom'); log(s, 'omen', '你把扫帚立在了墙角。'); } },
    ],
  },
  {
    id: 's03_refuse', at: 20, act: 1, sig: true, scene: 'sword',
    title: '名字被划掉了',
    body: '内门选拔的名册贴在石壁上。你的名字在纸上，被划掉了。那一笔很直，划的人没有犹豫。',
    opts: [
      { t: '去问管事的（一年）', res: '「外门不进内门。」他说，「这是规矩，不是我拦你。」他顿了一下，「你要真想进，就等大比。」',
        fx: (s) => { spend(s, 1); setFlag(s, 'askfirst'); ensure(s).wu += 1; log(s, 'deed', '你去问名字为什么被划掉。他说：这是规矩。'); } },
      { t: '去剑冢坐一会儿', res: '石阵里风很大。你坐到天黑，觉得比在广场站着舒服。',
        fx: (s) => { setFlag(s, 'swordfirst'); log(s, 'omen', '名字被划掉那天，你在剑冢坐到天黑。'); } },
    ],
  },
  {
    id: 's04_bigmeet', at: 23, act: 1, sig: true, scene: 'plaza',
    title: '大比那天你在扫地',
    body: '宗门大比，台上的人打得很响。灰尘落进你眼睛里，你揉了揉，正看见一个人被抬下来，鞋掉在台阶上，没人去捡。',
    opts: [
      { t: '站到台下看完（一年）', res: '你看完了三十七场。回去的路上，脑子里全是脚步。',
        fx: (s) => { spend(s, 1); ensure(s).wu += 1; log(s, 'deed', '大比那天，你站在台下看完三十七场。'); } },
      { t: '回房', res: '你回了房。广场上的喊声一直到半夜才停。',
        fx: (s) => { log(s, 'deed', '大比那天，你回了房。'); } },
    ],
  },
  {
    id: 's05_oldman', at: 25, act: 2, sig: true, scene: 'tribulation', art: 'a_09.png', who: '守台老人',
    title: '六十年上去一个',
    body: '守台老人在孤峰下烧纸。他说：「这台上，六十年上去一个。上去的都成了碑上的字。」风把纸灰吹起来，落在他鞋面上。',
    opts: [
      { t: '问他，上一个叫什么', res: '「记不清了。」他说，「名字磨掉了，就剩个笔画。你要是上去，记得自己写得深一点。」',
        fx: (s) => { setFlag(s, 'truth1'); log(s, 'omen', '守台老人说：六十年上去一个，名字都磨平了。'); } },
      { t: '不问，帮他拨火', res: '你们谁也没说话。火烧得很旺，一直烧到没有纸可烧。',
        fx: (s) => { bond(s, 'laozu', 1); log(s, 'bond', '你帮守台老人拨了一夜的火，什么也没问。', 'laozu'); } },
    ],
  },
  {
    id: 's06_zhao', at: 28, act: 2, sig: true, noStale: true, scene: 'plaza', art: 'a_01.png', who: '赵阈', goneOk: true,
    title: '赵阈不高兴',
    body: (s) => (isGone(ensure(s), 'zhao')
      ? '赵阈赢大比那年，把新剑横在膝盖上，说他们把他的名字记在册子上了。后来他走了，这句话你还记得。'
      : '赵阈赢了大比，内门给他换了新剑。剑很亮，他却横在膝盖上，像嫌它沉。「他们把我的名字记在册子上。」'),
    opts: [
      { t: '问他什么册子', res: '他抬头看你，忽然笑了一下：「你也会被记上的。你信不信。」',
        fx: (s) => { setFlag(s, 'book2'); bond(s, 'zhao', 1); log(s, 'omen', '赵阈说：他们把我的名字记在册子上了。', 'zhao'); } },
      { t: '说明年再赢', res: '他愣了一下，然后笑出声：「你这人，真是外门的。」',
        fx: (s) => { bond(s, 'zhao', 1); log(s, 'deed', '赵阈赢了还不高兴。你说，明年再赢。', 'zhao'); } },
    ],
  },
  {
    id: 's07_stele', at: 31, act: 2, sig: true, noStale: true, scene: 'sword',
    title: '剑碑最上面那一行',
    body: '剑碑上刻满了名字，大多磨平了。最上面那一行也被磨过，可你伸手摸的时候，摸到笔画底下还有凹痕——那是个很长的名字。你收回手，指腹上沾了一点石粉，风从碑后过来，吹得碑前的落叶打了个旋，碑脚积着一层湿泥。碑座侧面刻着一排小字，被青苔盖住大半，只露出几个年号。你把袖子擦了擦碑面，指尖底下那道凹痕比别的笔画深了一截。你蹲下把碑脚那截断香捡起来，底下还压着一枚磨平的铜扣。',
    opts: [
      { t: '拓下来一张（一年）', res: '墨干在纸上。你把它折好塞进怀里，隔着衣服摸到墨迹的硬边。碑前那片落叶被风吹走，露出底下压着的一枚铜钱。',
        fx: (s) => { spend(s, 1); addItem(s, 'jade', 1); setFlag(s, 'stele'); log(s, 'deed', '你拓下了剑碑最上面那一行字。'); } },
      { t: '把手收回来', res: '风从碑缝过去。你听见有人在念名字，念的不是你的。你把沾了石粉的手在衣襟上擦干，才转身。',
        fx: (s) => { log(s, 'omen', '剑碑最上面那一行被磨过。你收了手。'); } },
    ],
  },
  {
    id: 's08_chen', at: 33, act: 2, sig: true, scene: 'alchemy', art: 'elder_danfeng.png', who: '陈执事',
    title: '三百炉',
    body: '陈执事喝多了，算盘拨得很慢。「一年三百炉丹。」他说，「只有三炉是给人吃的。」他抬眼看你，「剩下的，填进山里。」',
    opts: [
      { t: '追问，填进山里是什么意思', res: '他摆摆手，把脸埋进袖子里：「你别问。问了就得算你一个。」',
        fx: (s) => { setFlag(s, 'chentruth'); ensure(s).wu += 1; log(s, 'omen', '陈执事说：一年三百炉丹，只有三炉是给人吃的。', 'chen'); } },
      { t: '把酒壶收走，扶他回去', res: '他一路上都在念数字，念到门口就不念了。',
        fx: (s) => { bond(s, 'chen', 1); log(s, 'bond', '陈执事喝醉了，你把他扶回丹房。', 'chen'); } },
    ],
  },
  {
    id: 's09_seventh', at: 36, act: 2, sig: true, scene: 'library', art: 'zongzhu.png', who: '掌门',
    title: '乙字第七',
    body: '掌门第一次正眼看你。他蘸墨，在册子上写下一个名字，写完把笔搁下，才抬头：「乙字第七。你就是这个了。」',
    opts: [
      { t: '问，第七是什么意思', res: '「前面有六个。」他说，「都不在了。」他把册子合上，声音很轻，「你比他们老实。」',
        fx: (s) => { setFlag(s, 'seventh'); log(s, 'omen', '掌门说：乙字第七。前面有六个，都不在了。'); } },
      { t: '跪下谢恩', res: '他没让你起来。你跪着听完他说的每一句话，其实一句也没听懂。',
        fx: (s) => { setFlag(s, 'kneel2'); log(s, 'deed', '你在掌门面前跪下，谢了恩。'); } },
    ],
  },
];

/* 第三幕后半 + 第四幕 */
STORY.push(
  {
    id: 's10_paper', at: 43, act: 3, sig: true, scene: 'tribulation',
    title: '老人留下的纸',
    body: '守台老人的屋里只有一页纸，写着六十年来的名字，一年一个。最后一个空着，墨是新磨的——他早就知道该轮到你。',
    opts: [
      { t: '把自己的名字写上去', res: '墨渗进纸里，像渗进石头。你写得比谁都深。',
        fx: (s) => { setFlag(s, 'selfname'); log(s, 'deed', '你把自己的名字，写在了老人的那页纸上。'); } },
      { t: '把纸烧了', res: '火苗舔上第一行字的时候，你忽然想不起自己叫什么。',
        fx: (s) => { setFlag(s, 'burnpaper'); ensure(s).karma += 1; log(s, 'omen', '你烧了老人留下的那页纸。'); } },
    ],
  },
  {
    id: 's11_book', at: 45, act: 3, sig: true, noStale: true, scene: 'library',
    title: '批注是你自己的字',
    body: '藏经阁最里面那本册子，空白处写满了批注。字迹跟你自己一模一样，连写「道」字最后一捺的习惯都一样。落款是六十年前。册页的纸边被翻得发毛，批注的墨色深浅不一，最末那行被指甲刮去了一半，窗外有风把窗纸吹得响。书页里夹着一根干了的草茎，压得很扁。你翻回封面，书名那一栏被人用指甲刮掉了。',
    opts: [
      { t: '照他写的路走（两年）', res: '两年后你翻到最后一页，那里只写了四个字：别再来了。那页纸比别处厚，边角磨出了毛。',
        fx: (s) => { spend(s, 2); ensure(s).wu += 1; setFlag(s, 'book'); log(s, 'omen', '你照着六十年前那个人的批注，修了两年。'); } },
      { t: '合上，放回去', res: '册子归位。你退出去的时候，觉得架子上有东西动了一下。门闩落下的声音，在廊里响了很久。',
        fx: (s) => { setFlag(s, 'bookclosed'); log(s, 'omen', '那本字迹和你一样的册子，你合上放回去了。'); } },
    ],
  },
  {
    id: 's12_cave', at: 47, act: 3, sig: true, noStale: true, scene: 'realm',
    title: '秘境里那个人',
    body: '进秘境第三层，阵里坐着一个人。他抬起头，是你的脸。「你也来了。」他说，「我当年也这样问。」',
    opts: [
      { t: '问他，你怎么死的', res: '「我没死。」他说，「我把名字留在山上了。你现在踩的地方，是我的道行。」',
        fx: (s) => { setFlag(s, 'cave'); log(s, 'omen', '秘境的阵里坐着一个人，长着你的脸。'); } },
      { t: '退出来', res: '你退到阵外，回头看了一眼。那里什么也没有，只有一块石头。',
        fx: (s) => { log(s, 'omen', '秘境的阵里有人叫你。你退了出来。'); } },
    ],
  },
  {
    id: 's13_truth', at: 52, act: 3, goneOk: true, noStale: true,
    title: '山底下有东西',
    body: '掌门带你去后山。井口冒着白气，很暖。「山要枯了。」他说，「六十年填一个人。填进去的是道行，也是命。乙字第七，该你了。」',
    opts: [
      { t: '「我上去。」', res: '他点点头，像早就知道你会这么说。',
        fx: (s) => { setFlag(s, 'resolve', 'up'); log(s, 'deed', '你说：我上去。'); } },
      { t: '「我不去。」', res: '他看了你很久，最后说：「那你就活到老死。山上的灯，不会为你留。」',
        fx: (s) => { setFlag(s, 'resolve', 'flee'); log(s, 'deed', '你说：我不去。'); } },
      { t: '「换一个人上去。」', cond: (s) => ensure(s).met.zhao, res: '他没说好，也没说不好。只是把册子翻到赵阈那一页，压平了。',
        fx: (s) => { setFlag(s, 'resolve', 'swap'); ensure(s).karma += 1; log(s, 'evil', '你说：换一个人上去。'); } },
      { t: '「地脉能不能不填。」', cond: (s) => flagOf(s, 'stele') && flagOf(s, 'book') && flagOf(s, 'cave'), res: '他第一次露出惊讶的表情。「你怎么知道井口能封？」他低声说，「那得用你自己的道行，一滴不剩。」',
        fx: (s) => { setFlag(s, 'resolve', 'cut'); log(s, 'omen', '你问掌门：地脉能不能不填。'); } },
    ],
  },
  {
    id: 's14_night', at: 56, act: 4, sig: true, scene: 'gate', noStale: true,
    // S-06 §6：要么真到了上台门口，要么七十了还没上——两种都得有这一夜。
    when: (s) => (daoOf(s) >= 120 && ['gate', 'alchemy', 'sword', 'realm', 'library', 'forest'].filter((k) => (ensure(s).done || {})[k]).length >= 3)
      || ensure(s).year >= 70 || (ensure(s).realm || 0) >= 3,
    title: '上台前一夜',
    body: '山门安静，灯一盏一盏灭下去。你站在阶上数了数，还剩七盏——有一盏，是你自己屋里的。',
    opts: [
      { t: '下山走一圈', res: '你在山门里走了半夜。有人在窗后咳嗽，有人在打呼。你把每扇窗都看了一遍。',
        fx: (s) => { const a = alliesOf(s); if (a.length) bond(s, a[0] === '沈三' ? 'shen' : 'nvzi', 1); log(s, 'deed', '上台前一夜，你在山门里走了半夜，把每扇窗都看了一遍。'); } },
      { t: '一个人坐着，等天亮', res: '你没有睡。天亮的时候，你听见第一声鸟叫，觉得有点吵。',
        fx: (s) => { log(s, 'deed', '上台前一夜，你一个人坐着等到天亮。'); } },
    ],
  },
);

/* 第四幕：台上之后。
   原来只有 s14_night 这一拍，雷一落就只剩结局。这里把「下来之后」补上：
   58 雷散、63 名册、69 井口、75 最后一夜。雷没渡过的世，s15 照常来，
   只是正文换成「没站住」的版本；后面三拍要等雷真的应下来。 */
STORY.push(
  {
    id: 's15_after', at: 58, act: 4,
    when: (s) => !!s.tribulation || ensure(s).year >= 70,
    title: '雷散之后',
    body: (s) => {
      const ok = !!(s.tribulation && s.tribulation.ok);
      return ok
        ? '雷散后的第二天，山门照常开门。有人在扫你门前那段路，扫得很慢。你从台上下来，谁也没问你上面看见了什么。'
        : '雷落下来，你没站住。山门没有赶你走，也没有人提这件事。第二天，扫地的还是那个老人，只是他扫到你门口时停了一下。';
    },
    opts: [
      { t: '留在山上', res: '你把行李放回原处。山门里多了一个不多、少了一个不少的人。',
        fx: (s) => { setFlag(s, 'after_stay'); gainMerit(s, 20); log(s, 'deed', '雷散之后，你留在山上，把剩下的路走完。'); } },
      { t: '下山走一趟（两年）', res: '你在山下住了两年。回来的时候，山门还是那道门，门里的人换了一批。',
        fx: (s) => { setFlag(s, 'after_leave'); spend(s, 2); ensure(s).wu += 1; log(s, 'omen', '雷散之后，你下山走了一趟，又回来了。'); } },
      { t: '先去碑前看看', res: '碑上最上面那一行又被磨深了一点。你伸手摸了一遍，没摸到自己的名字。',
        fx: (s) => { setFlag(s, 'after_stele'); ensure(s).wu += 1; log(s, 'omen', '雷散之后，你先去碑前看了一遍名字。'); } },
    ],
  },
  {
    id: 's16_names', at: 63, act: 4,
    when: (s) => !!(s.tribulation && s.tribulation.ok) || ensure(s).year >= 70,
    title: '名册递到你手里',
    body: '执事把一本新的名册放在你面前。第一页空着，等着写下一个名字。他说：「你上过台了。这一回，该你挑。」',
    opts: [
      { t: '不挑', res: '你把名册合上，推回去。他没接，也没再问。',
        fx: (s) => { setFlag(s, 'next_refuse'); gainMerit(s, 15); ensure(s).wu += 1; log(s, 'deed', '名册递到你手里，你没有替山门挑下一个人。'); } },
      { t: '挑一个最该上去的', res: '你翻到最后一页，写下一个名字。写完才发现，自己的手很稳。',
        fx: (s) => { setFlag(s, 'next_pick'); gainMerit(s, 20); ensure(s).karma += 1; log(s, 'evil', '名册递到你手里，你挑了一个最该上去的。'); } },
      { t: '把自己的名字再写一遍（两年）', res: '你把笔停在自己的名字上，又描了一遍。墨透到下一页。',
        fx: (s) => { setFlag(s, 'next_self'); spend(s, 2); ensure(s).wu += 2; log(s, 'omen', '名册递到你手里，你把自己的名字又写了一遍。'); } },
    ],
  },
  {
    id: 's17_well', at: 69, act: 4, noStale: true, goneOk: true,
    // 渡劫成功的人到 69 岁都该遇见这口井：境界不够也还有「守下去」这条路（S-06 B 列）。
    when: (s) => !!(s.tribulation && s.tribulation.ok) && ((ensure(s).realm || 0) >= 1 || ensure(s).year >= 70),
    title: '井口的风',
    body: '后山那口井又开始冒白气了。掌门老了，站在井边要人扶。他没有看你，只说：「今年的名单，还没定。」',
    opts: [
      { t: '下井看看（三年）', res: '井底没有井。只有一圈一圈的名字，刻在石壁上，一直刻到你这一层。',
        fx: (s) => { setFlag(s, 'well_down'); spend(s, 3); ensure(s).wu += 2; log(s, 'omen', '你下到井里看过，那里比传说中安静。'); } },
      { t: '把井口封了', cond: (s) => flagOf(s, 'resolve') === 'cut' || !!flagOf(s, 'book'),
        res: '你把当年在册子上看到的符纹照着重画了一遍。井口合上时，脚下的石板震了一下。',
        fx: (s) => { const l = ensure(s); setFlag(s, 'well_seal'); gainMerit(s, 30); l.karma = Math.max(0, (l.karma || 0) - 1); log(s, 'deed', '你把井口封了，没让山门再往下填人。'); } },
      { t: '走开', res: '你沿着来路往回走。风从井口追上来，掀了一下你的衣角，没再跟。',
        fx: (s) => { setFlag(s, 'well_walk'); log(s, 'omen', '井口的风从你身边过去，你没有停。'); } },
      { t: '守下去', res: '你把行李搬到井边。白气从脚边往上冒，像有人在下面呼吸。',
        fx: (s) => { setFlag(s, 'well_guard'); clearFlag(s, 'lamp_keeper'); log(s, 'deed', '你没有再上台。你在井口坐了下来。'); } },
    ],
  },
  {
    id: 's19_heir', at: 73, act: 4, noStale: true,
    title: '来问你怎么活的人',
    body: '下一辈的孩子站在门口，问你：这一世怎么活的。他手里没有纸，也没有笔，就那么站着等。',
    opts: [
      { t: '说给他听', res: '你说了半个时辰。他记住的，只有你哪一年没吃饭。',
        fx: (s) => { ensure(s).wu += 1; log(s, 'deed', '有个孩子来问你这一世怎么活的。你说给他听。'); } },
      { t: '写下来', res: '你写了三页。写到第四页，笔停了——那一页的事，还不到他能看的时候。',
        fx: (s) => { setFlag(s, 'heir'); ensure(s).wu += 1; log(s, 'deed', '你把这一世写下来，留给了后来的人。'); } },
      { t: '不说', res: '你说：没什么好说的。他站了一会儿，走了。',
        fx: (s) => { log(s, 'omen', '有个孩子来问你这一世怎么活的。你没说。'); } },
    ],
  },
  {
    id: 's18_last', at: 75, act: 4, noStale: true, goneOk: true,
    title: '最后一夜',
    body: '山门安静，灯一盏一盏灭下去。你数了数，还剩三盏。',
    opts: [
      { t: '在碑上刻自己的名字', res: '你刻得很慢。刻完退后两步看，那个名字比你想的要小。',
        fx: (s) => { setFlag(s, 'last_name'); ensure(s).wu += 1; log(s, 'deed', '最后一夜，你在碑上刻了自己的名字。'); } },
      { t: '把名字留给别人', res: '你把刻刀放在碑前，没有动。第二天，有人在那块空处刻了一个你不认识的名字。',
        fx: (s) => { setFlag(s, 'last_give'); gainMerit(s, 30); log(s, 'deed', '最后一夜，你把名字留给了别人。'); } },
      { t: '什么都不留', res: '你把灯一盏一盏吹灭，最后坐在黑暗里，听山里的风。',
        fx: (s) => { setFlag(s, 'last_none'); log(s, 'omen', '最后一夜，你什么也没有留下。'); } },
      { t: '把最后一盏灯留给守台老人', cond: (s) => !flagOf(s, 'lamp_keeper'), res: '老人接过灯，没抬头。第二天他没来，火钳留在石头上。',
        fx: (s) => { setFlag(s, 'lamp_keeper'); clearFlag(s, 'well_guard'); log(s, 'deed', '最后一夜，你把灯留给了守台老人。'); } },
    ],
  },
);

/* 下一个该发生的剧情节点：只看年份，不随机 */
export function nextBeat(state) {
  const l = ensure(state);
  const st = l.story;
  // 一年最多走一幕：同一年里来回转场，不该把几十年的台词一口气说完。
  // 幕与幕之间那几次抽卡让给山里的随机事——否则十八到五十岁每一抽
  // 都是主线台词，两百多张日常卡在这几十年里一张也排不上。
  if (st.lastBeatAt && l.year - st.lastBeatAt < 1) return null;
  let stale = null;
  for (const b of STORY) {
    if (st.seen[b.id]) continue;
    if (l.year < b.at) continue;
    if (b.when && !b.when(state)) continue;
    // 这一幕里点名的人已经离场：它不可能再发生。
    // 记作看过，别让它年年堵在第一位（后面那些幕该照常来）。
    if (namesGone(l, b)) { st.seen[b.id] = 1; continue; }
    // 陈年旧幕：闭关、坐忘一跳几十年，开头的戏不该拖到临死才补给他。
    // 只留最后一幕做兜底（上台前那一夜），其余过期的一律不再补，免得临死涌一堆。
    // 标了 noStale 的骨架幕（真相、井口、最后一夜、传承）不在此列：
    // 它们决定 resolve / 井 / 灯 / 传，过期也必须补上，否则结局只能落到「无名」。
    if (l.year - b.at > 12 && !b.noStale) {
      if (b === STORY[STORY.length - 1]) stale = b;
      continue;
    }
    return b;
  }
  if (stale) {
    for (const b of STORY) {
      if (b !== stale && !st.seen[b.id] && l.year >= b.at) st.seen[b.id] = 1;
    }
    return stale;
  }
  return null;
}

/* ===== 主线 2.0（K-08）：S-05 十五张 + S-07 二十张，接进 STORY =====
   文本逐字来自 docs/lore/main-quest-2-cards.md 与 main-quest-2-cards-2.md；
   效果只用 life.js 自己的 helper，不 import craft（见 REPORT_K-08 §缺口）。
   at 与 when 取自每张卡的「触发」；同一年最多一幕仍由 nextBeat 控制。 */
STORY.push(
  {
    id: 'q2_01_rice', at: 17, act: 1, scene: 'gate',
    when: (s) => !flagOf(s,'q2_rice_night'),
    title: "米缸见底",
    body: "米缸见了底。执事按名册发口粮，念到第三个名字就停了。你站在队尾，听见自己肚子叫了一声。灶上还温着一锅稀粥，是给值夜的人留的。灶边蹲着两个人，碗都见了底。",
    opts: [
      { t: "替人值夜（−1 年）", res: "你在炭房坐了一夜。天亮时老孙把一勺粥刮进你碗里，说：熬一夜就过去了。", fx: (s) => { spend(s,1); gainMerit(s,2); setFlag(s,'q2_rice_night',ensure(s).year); log(s,'deed','你替人值夜，换了一碗粥。') } },
      { t: "下山背米（−3 灵石）", res: "你走了四十里，背回半袋糙米。脚底磨出两个泡，米里掺了沙。回山时天已经黑了。", fx: (s) => { addLingshi(s,-3); gainMerit(s,2); log(s,'deed','你下山背回半袋糙米，米里掺了沙。') } },
      { t: "忍着，喝那锅粥", res: "你把粥喝了，碗底有一层糊。第二天登记口粮，你的名字后面画了一个圈。", fx: (s) => { ensure(s).wu += 1; log(s,'omen','名册上没有你，你把值夜那锅粥喝了。') } },
    ],
  },
  {
    id: 'q2_02_wall', at: 19, act: 1, scene: 'plaza',
    when: (s) => !flagOf(s,'q2_wall_carved') && !flagOf(s,'q2_wall_skip'),
    title: "石壁上的名字",
    body: "大比结束，石壁上新刻了一排名字。刻字匠蹲在梯子上，只刻到第七行，就说手酸。下面还空着一大块。有人往他脚边放了一块灵石。石壁下有人拿袖子蹭自己那一行，蹭不掉。",
    opts: [
      { t: "也放一块（−3 灵石）", res: "他收了，把你的名字刻在第八行。刻完用袖子擦了擦石粉，说：明年还来吗。", fx: (s) => { addLingshi(s,-3); setFlag(s,'q2_wall_carved',ensure(s).year); log(s,'deed','你花三块灵石，让刻字匠把名字刻在第八行。') } },
      { t: "等他一年（−1 年）", res: "你等了一年，他才回来刻完第七行。他把凿子收进布包，说：下面那块，留着。", fx: (s) => { spend(s,1); gainMerit(s,4); setFlag(s,'q2_wall_helped',ensure(s).year); log(s,'deed','你等了一年，刻字匠才回来刻完第七行。') } },
      { t: "转身走开", res: "你走出十几步，听见凿子又响了一下。回头时，他正在刻别人的名字。", fx: (s) => { ensure(s).wu += 1; setFlag(s,'q2_wall_skip',1); log(s,'omen','石壁上空着一块。你转身走了。') } },
    ],
  },
  {
    id: 'q2_04_letter', at: 22, act: 1, scene: 'gate',
    when: (s) => !flagOf(s,'q2_home_return') && !flagOf(s,'q2_home_money') && !flagOf(s,'q2_home_ignore'),
    title: "家书",
    body: "山下捎来一封信。信封上是娘的字，比从前抖。信里说给你说了一门亲，日子定在秋后；又说爹的腿今年冬天怕是熬不过去。背面还有一行小字：回不回，你自己拿主意。",
    opts: [
      { t: "下山两年（−2 年）", res: "你回去办了亲事，也送了爹。回山那天，山门口的叶子落了一层，没人扫。", fx: (s) => { spend(s,2); gainMerit(s,4); setFlag(s,'q2_home_return',ensure(s).year); log(s,'bond','你下山两年，办了亲事，也送了爹。') } },
      { t: "寄回十块灵石", res: "你把灵石包在旧布里托人带回去。第二年春天，家里捎来一双鞋，小了一指。", fx: (s) => { addLingshi(s,-10); ensure(s).wu += 1; setFlag(s,'q2_home_money',ensure(s).year); log(s,'deed','家里来信，你寄回去十块灵石。') } },
      { t: "把信收进箱底", res: "你把信压在箱底。那年秋后，山下放了一夜鞭炮，你在山上听不见。", fx: (s) => { ensure(s).karma += 1; ensure(s).wu += 1; setFlag(s,'q2_home_ignore',1); log(s,'omen','家里来信，你压在箱底，没有回。') } },
    ],
  },
  {
    id: 'q2_06_ledger', at: 26, act: 1, scene: 'library',
    when: (s) => !flagOf(s,'q2_copy_roster') && !flagOf(s,'q2_asked_roster'),
    title: "抄册",
    body: "抄经房缺人，管事把一摞旧册推给你。册子受潮，纸页粘在一起。你翻到中间，掉出一张单子：上面六个名字，都用同一笔划掉，最后一笔拖得很长。窗外有人背书，声音断断续续。纸页间夹着几粒干了的书虫屎，窗外的背书声停了一下，又响起来，管事在门外咳了一声。",
    opts: [
      { t: "抄下那张单子（−1 年）", res: "你抄了大半年。六个名字里，有三个和剑碑上磨掉的笔画对得上。你把纸折成四折，塞进鞋底。", fx: (s) => { spend(s,1); ensure(s).wu += 1; setFlag(s,'q2_copy_roster',ensure(s).year); log(s,'deed','你把旧册里那张单子抄了下来。六个名字，三个对得上剑碑。') } },
      { t: "拿去问管事", res: "管事看了一眼，把单子收进袖子，说：旧账，别翻了。第二天，抄经房换了锁。", fx: (s) => { gainMerit(s,2); setFlag(s,'q2_asked_roster',ensure(s).year); log(s,'omen','你拿旧名单去问管事。他说：旧账，别翻了。') } },
      { t: "原样夹回去", res: "你把单子夹回原处。那摞册子后来被搬走了，再没见过。抄经房的人说，那些册子潮得点不着。", fx: (s) => { ensure(s).wu += 1; log(s,'omen','你把那张单子夹回旧册，后来再没见过。') } },
    ],
  },
  {
    id: 'q2_08_well', at: 29, act: 1, scene: 'gate',
    when: (s) => !flagOf(s,'q2_heard_well'),
    title: "井台",
    body: "夜里起夜，井台那边有声音。不是水声，是有人在下面叫你的名字，一声比一声清楚。井沿结着霜，绳子垂在里头，没动。你听了三遍，才听出那是你的名字。风从井口往上冒着凉气。井沿的石头上刻着几道旧绳痕，最深的快要磨平。井台边落着一只打水的木桶，桶底缺了一块。",
    opts: [
      { t: "探头看一眼", res: "井里很黑。你看见自己的影子浮在水面上，比你慢半拍。你退了一步，影子还在原地。井水里又起了一圈细纹，慢慢散开。", fx: (s) => { ensure(s).wu += 1; ensure(s).karma += 1; setFlag(s,'q2_heard_well',ensure(s).year); log(s,'omen','井里有声音叫你的名字。你探头，看见自己的影子慢半拍。') } },
      { t: "去叫执事房", res: "执事提着灯来，往井里照了照，说：风。回去睡。灯在他手里抖了一下。他走时把灯罩按低，井台又暗下去。", fx: (s) => { gainMerit(s,4); setFlag(s,'q2_heard_well',ensure(s).year); log(s,'deed','井里有声音。你去叫了执事房，他说是风。') } },
      { t: "搬石头压住井口", res: "你搬了三块石头，压住井沿。第二天石头被人挪开了，摆得整整齐齐。井沿边上多了一截新的麻绳。", fx: (s) => { gainMerit(s,6); setFlag(s,'q2_heard_well',ensure(s).year); log(s,'deed','你搬石头压住井口。第二天石头被挪开，摆得整整齐齐。') } },
    ],
  },
  {
    id: 'q2_10_innerdoor', at: 31, act: 2, scene: 'plaza',
    when: (s) => !flagOf(s,'q2_guarantor') && !flagOf(s,'zhao') && !flagOf(s,'shen') && !flagOf(s,'self') && (ensure(s).realm || 0) >= 1,
    title: "作保",
    body: "进内门要一位内门弟子作保。名册摊在桌上，保人那一栏空着。赵阈从旁边过，看了一眼，没停。沈三在石栏那边坐着，把剑往旁边挪了挪，给你腾出半块地方。",
    opts: [
      { t: "求赵阈作保", res: "他站住，问你凭什么。你说不上来。他笑了一下，把名字写了，说：记住，你欠我一次。", fx: (s) => { addFavor(s,'zhao',8); ledgerAdd(s,{id:'lg_inner_guarantor',chain:'inner',kind:'pact',who:'zhao',name:'赵阈',amount:1,due:ensure(s).year + 8,scene:'plaza',note:'你答应还赵阈一次'}); log(s,'bond','赵阈替你作保。他说：记住，你欠我一次。','zhao') } },
      { t: "求沈三作保", res: "沈三把剑扛到肩上，说：行啊。写完名字，他又说：上去了别学他们。", fx: (s) => { addFavor(s,'shen',10); ledgerAdd(s,{id:'lg_inner_guarantor',chain:'inner',kind:'pact',who:'shen',name:'沈三',amount:1,due:ensure(s).year + 8,scene:'plaza',note:'你答应还沈三一次'}); log(s,'bond','沈三替你作保。他说：上去了别学他们。','shen') } },
      { t: "自己去考（−2 年）", res: "你考了两年。第二次放榜，你的名字在最后一行，墨还没干。你伸手摸了一下，蹭了一指黑。", fx: (s) => { spend(s,2); gainMerit(s,6); log(s,'deed','你考了两年，自己考进内门。') } },
    ],
  },
  {
    id: 'q2_12_errand', at: 33, act: 2, scene: 'alchemy',
    when: (s) => !flagOf(s,'q2_ash_dumped') && !flagOf(s,'q2_ash_buried'),
    title: "倒炉灰",
    body: "长老派下一趟差事：三炉废丹，倒进山底。炉灰还是温的，装在两个旧筐里，筐底漏，走一路洒一路。陈执事站在丹房门口，没看你，只说：倒干净。井口在后山，路要走半个时辰。",
    opts: [
      { t: "照做，倒进井口", res: "你倒完。井里没有回声，灰浮在面上，慢慢沉下去。筐底最后一点灰，你用手刮干净了。", fx: (s) => { ensure(s).karma += 1; setFlag(s,'q2_ash_dumped',ensure(s).year); log(s,'omen','你把三炉废丹倒进了井口。灰浮在面上，慢慢沉下去。') } },
      { t: "留一炉，埋在后山", res: "你把一筐埋在药圃边上。第二年那里长出一片草，比别处高。陈执事没问少了一筐。", fx: (s) => { ensure(s).karma += 1; gainMerit(s,2); setFlag(s,'q2_ash_buried',ensure(s).year); log(s,'omen','你留了一炉废丹，埋在后山药圃边上。') } },
      { t: "追问倒去做什么", res: "陈执事抬头看了你一眼，说：你才来几年。他把门带上了。门缝里透出一点火光，很快灭了。", fx: (s) => { ensure(s).wu += 1; addFavor(s,'chen',-2); log(s,'omen','你追问废丹倒去做什么。陈执事把门带上了。','chen') } },
    ],
  },
  {
    id: 'q2_15_grave', at: 36, act: 2, scene: 'realm',
    when: (s) => !flagOf(s,'q2_grave_named'),
    title: "后山的坟",
    body: "后山新添了一座坟。土还是松的，碑是块没写字的石头。执事说，内门弟子死了，没成丹的，碑上不刻名。你见过那个人，他借过你的磨刀石。你把磨刀石从袋里摸出来，又放回去。",
    opts: [
      { t: "替他刻上名字（−1 年）", res: "你用剑尖刻了半年，才刻出三个字。石头硬，笔画很浅。第二天执事房叫你去问话，记了一笔。", fx: (s) => { spend(s,1); gainMerit(s,6); setFlag(s,'q2_grave_named',ensure(s).year); log(s,'deed','你替后山那个没成丹的弟子刻了名字。执事房记了你一笔。') } },
      { t: "去问执事为什么", res: "执事说：刻了，他家里人来认，就得迁走。山上的地，不埋山下的人。", fx: (s) => { gainMerit(s,2); ensure(s).wu += 1; log(s,'omen','你问执事，为什么没成丹的人碑上不刻名。') } },
      { t: "站着看一会儿", res: "你站到天黑。风把土吹起来，落回坟上，坟头高了一点。你走的时候，磨刀石还在他碑前。", fx: (s) => { ensure(s).wu += 1; log(s,'omen','你在后山那座无字碑前站到天黑。') } },
    ],
  },
  {
    id: 'q2_17_visitor', at: 38, act: 2, scene: 'gate',
    when: (s) => !flagOf(s,'q2_mother_helped') && !flagOf(s,'q2_mother_ignored'),
    title: "山下来人",
    body: "一个妇人站在山门外，手里攥着半块饼。她说她儿子在内门，三年没回家。守门弟子不让她进，她就站在石阶下面等。傍晚，那个内门弟子从山上下来，看见她，转身往回走。",
    opts: [
      { t: "替她叫住他", res: "你喊了一声。他站住，没回头。妇人把饼放在石阶上，说：你小时候爱吃这个。", fx: (s) => { gainMerit(s,6); setFlag(s,'q2_mother_helped',ensure(s).year); log(s,'deed','你替山下的妇人叫住了她儿子。她把半块饼放在石阶上。') } },
      { t: "给她端一碗水", res: "她喝完，把碗还给你，问：他在上头，过得好不好。你说好。她点点头。", fx: (s) => { gainMerit(s,4); setFlag(s,'q2_mother_helped',ensure(s).year); log(s,'deed','你给山门外等儿子的妇人端了一碗水。') } },
      { t: "当没看见", res: "你从旁边过去。第二天石阶上的饼不见了，只剩一层油纸。油纸上印着半个指印。", fx: (s) => { ensure(s).karma += 1; ensure(s).wu += 1; setFlag(s,'q2_mother_ignored',1); log(s,'omen','山门外有个妇人在等儿子。你从旁边过去了。') } },
    ],
  },
  {
    id: 'q2_19_stolen', at: 40, act: 2, scene: 'sword',
    when: (s) => !flagOf(s,'q2_sword_told') && !flagOf(s,'q2_sword_hid') && !flagOf(s,'q2_sword_cover'),
    title: "剑冢失剑",
    body: "剑冢少了一柄剑。守剑人站在石阵口，手里拿着那柄剑的鞘。她问你：这几天，谁来过。你想起前天夜里，周砚从这条路下去，袖子里鼓着一块。鞘口有一道新划痕。",
    opts: [
      { t: "说出周砚", res: "她听完，把鞘插回土里，说：知道了。第二天，周砚没来剑冢。石阵里少了一个人的脚步声。", fx: (s) => { addFavor(s,'nvzi',6); addFavor(s,'zhouyan',-10); setFlag(s,'q2_sword_told',ensure(s).year); log(s,'omen','你告诉守剑人，剑是周砚拿的。第二天他没来剑冢。','nvzi') } },
      { t: "说没看见", res: "她看了你一会儿，把鞘收起来。那柄剑后来一直没找回来。她没再问第二遍。", fx: (s) => { addFavor(s,'nvzi',-4); ensure(s).karma += 1; ledgerAdd(s,{id:'lg_sword_hidden',chain:'swordkeep',kind:'pact',who:'nvzi',name:'那个女子',amount:1,due:ensure(s).year + 10,scene:'sword',note:'守剑人问你剑去哪了，你说没看见'}); log(s,'omen','守剑人问你剑去哪了。你说没看见。','nvzi') } },
      { t: "替周砚顶下来", res: "你说剑是你拿的。她伸手：还回来。你交不出来，她让你在剑冢守一年。天亮时她走了。", fx: (s) => { spend(s,1); addFavor(s,'nvzi',10); addFavor(s,'zhouyan',8); setFlag(s,'q2_sword_cover',ensure(s).year); ledgerAdd(s,{id:'lg_sword_hidden',chain:'swordkeep',kind:'pact',who:'nvzi',name:'那个女子',amount:1,due:ensure(s).year + 10,scene:'sword',note:'你替周砚顶了偷剑的事'}); log(s,'bond','你替周砚顶下偷剑的事，在剑冢守了一年。','nvzi') } },
    ],
  },
  {
    id: 'q2_20_descent', at: 46, act: 3, scene: 'realm',
    when: (s) => !flagOf(s,'q2_well_first') && (ensure(s).realm || 0) >= 1 && (ensure(s).realm || 0) >= 1,
    title: "第一次下井",
    body: "第一次被派下井，送的是一只木匣。井口冒着白气，台阶上全是水。带路的人只送到第三层，说：下面不用人陪，你放下就上来。匣子不重，里面像装着水。台阶很滑，你扶着墙。",
    opts: [
      { t: "放下就走", res: "你把匣子放在石台上，转身往上走。身后有块石子滚下井，响了一声。你没回头。", fx: (s) => { gainMerit(s,4); setFlag(s,'q2_well_first',ensure(s).year); log(s,'deed','你第一次下井，放下匣子就上来了。') } },
      { t: "往下看一眼", res: "你探头。下面没有底，只有一圈一圈的名字，刻在石壁上，最上面那一圈缺了一个角。", fx: (s) => { ensure(s).wu += 1; ensure(s).karma += 1; setFlag(s,'q2_well_first',ensure(s).year); setFlag(s,'q2_well_peek',ensure(s).year); log(s,'omen','你第一次下井，看见石壁上刻着一圈一圈的名字。') } },
      { t: "打开匣子，拿一颗丹", res: "匣子里是一小袋丹，还有一张写了名字的纸。你拿了一颗，纸留在匣里。", fx: (s) => { ensure(s).karma += 1; addItem(s,'p_huiqi',1); setFlag(s,'q2_well_first',ensure(s).year); log(s,'omen','你打开下井送的匣子，拿了一颗丹，把写着名字的纸留在里面。') } },
    ],
  },
  {
    id: 'q2_22_trade', at: 48, act: 3, scene: 'tribulation',
    when: (s) => !flagOf(s,'q2_well_trade'),
    title: "井口的买卖",
    body: "井口下面拐角处，有人摆了一块布，上面放着几样东西：一枚旧玉、半截剑、一个没底的药瓶。摆摊的人说：都是下面带上来的，不还价。布角压着一块石头，风掀不起来。",
    opts: [
      { t: "买那枚旧玉（−4 灵石）", res: "玉是凉的，握久了也不暖。他说：这玩意儿原来是谁的，我也不知道。", fx: (s) => { addLingshi(s,-4); ensure(s).karma += 1; setFlag(s,'q2_well_trade',ensure(s).year); ledgerAdd(s,{id:'lg_well_buyer',chain:'welltrade',kind:'pact',name:'井口的散修',amount:1,due:ensure(s).year + 7,scene:'tribulation',note:'你买了井口散修的东西，答应不问他从哪儿来'}); log(s,'omen','你在井口买了一枚旧玉。玉是凉的，握久了也不暖。') } },
      { t: "去报执法堂", res: "执法长老带人来，摊子已经收了。他在地上捡到一片布，看了很久。", fx: (s) => { gainMerit(s,6); addFavor(s,'elder_03',6); setFlag(s,'q2_well_trade',ensure(s).year); log(s,'deed','你报执法堂，井口的摊子收了。执法长老捡到一片布。','elder_03') } },
      { t: "什么也不问，走开", res: "你走过去。背后那个人说：下次来，还有别的。你数了数台阶，一共四十七级。", fx: (s) => { ensure(s).wu += 1; log(s,'omen','井口有人卖下面的东西。你什么也没问，走开了。') } },
    ],
  },
  {
    id: 'q2_23_disciple', at: 49, act: 3, scene: 'plaza',
    when: (s) => !flagOf(s,'q2_took_disciple') && (ensure(s).realm || 0) >= 1 && !ensure(s).disciple && (ensure(s).realm || 0) >= 1,
    title: "收徒",
    body: "名册上三个孩子，站在廊下等你。最左边那个手上有茧；中间的一直盯着你的剑；右边那个低着头，鞋尖磨破了一块。执事说：挑一个。挑完，他就跟你姓这一门。廊下风大，三个孩子都没抬头。",
    opts: [
      { t: "挑手上有茧的", res: "他抬头看你，眼睛很亮。后来你才知道，那茧是替人扛货磨的。他叫你师父，叫得很轻。", fx: (s) => { const c = DISCIPLES[0]; setDisciple(s, c, c.stages); setFlag(s,'q2_took_disciple',ensure(s).year); ledgerAdd(s,{id:'lg_disciple',chain:'disciple',kind:'pact',who:c.id,name:c.name,amount:1,due:ensure(s).year + 12,scene:'plaza',note:'你答应教他'}); } },
      { t: "挑看剑的那个", res: "他问你：师父，剑能借我看看吗。你把剑递过去，他接得很稳。他没有拔出来。", fx: (s) => { const c = DISCIPLES[4]; setDisciple(s, c, c.stages); setFlag(s,'q2_took_disciple',ensure(s).year); ledgerAdd(s,{id:'lg_disciple',chain:'disciple',kind:'pact',who:c.id,name:c.name,amount:1,due:ensure(s).year + 12,scene:'plaza',note:'你答应教他'}); } },
      { t: "一个也不挑", res: "你说再等等。三个孩子被领走，那个低头的回头看了你一眼。廊下的风把名册吹合上了。", fx: (s) => { ensure(s).wu += 1; log(s,'omen','名册上三个孩子等你挑。你说再等等。') } },
    ],
  },
  {
    id: 'q2_26_offer', at: 53, act: 3, scene: 'map',
    when: (s) => !flagOf(s,'q2_dark_offer') && !flagOf(s,'q2_dark_report') && ensure(s).karma >= 2,
    title: "山门外的捷径",
    body: "山门外那间破屋，门口晒着一些不该晒的东西。那个人蹲在门槛上，手里磨着一块骨头。他说：你走到这一步，正道给不了你什么了。我这儿有一条近路，走不走。",
    opts: [
      { t: "坐下，听他讲", res: "他讲了半夜。走的时候，他给了你一只裂了口的炉子，说：火别太大，里面有人。", fx: (s) => { ensure(s).karma += 1; setFlag(s,'q2_dark_offer',ensure(s).year); log(s,'omen','你坐在山门外的破屋里，听了半夜。走的时候，他给你一只裂了口的炉子。') } },
      { t: "站起来，走", res: "你走到门口，他在背后说：你会回来的。你没有回头。门外的日头很白，晒得那些东西发亮。", fx: (s) => { gainMerit(s,2); ensure(s).wu += 1; log(s,'deed','山门外那个人给你一条近路。你站起来走了。') } },
      { t: "去报执法堂", res: "执法长老带人来，破屋空了。门槛上留着那块磨了一半的骨头。长老把骨头收进袖子，没说话。", fx: (s) => { gainMerit(s,8); addFavor(s,'elder_03',6); setFlag(s,'q2_dark_report',ensure(s).year); ledgerAdd(s,{id:'lg_dark_teacher',chain:'dark',kind:'grudge',who:'xie',name:'被逐出山门的人',amount:1,due:ensure(s).year + 9,scene:'map',note:'你把他报给了执法堂'}); log(s,'deed','你把山门外那个人报给了执法堂。破屋空了。','xie') } },
    ],
  },
  {
    id: 'q2_28_wellseal', at: 55, act: 3, scene: 'library',
    when: (s) => !flagOf(s,'q2_seal_plan') && !flagOf(s,'q2_seal_given') && (!!ensure(s).story.seen.s11_book || !!flagOf(s,'q2_copy_roster')),
    title: "封井的图纸",
    body: "旧册的夹层里有一张图，画的是井口的符纹。墨很淡，边上写着四个字：以道填之。你把图对着窗光看，纸背面还有一行小字：填一次，管六十年。那本册子是你上个月才抄过的。",
    opts: [
      { t: "抄下来（−2 年）", res: "你抄了两年。抄到最后一道纹，手抖了一下，那一笔歪了。你把两张纸都收进怀里。", fx: (s) => { spend(s,2); ensure(s).wu += 1; setFlag(s,'q2_seal_plan',ensure(s).year); log(s,'deed','你花两年抄下封井的符纹。最后一道纹抄歪了。') } },
      { t: "交给掌门", res: "掌门接过去，看了很久，说：你从哪儿找到的。他没等你答，把图收进了袖子。", fx: (s) => { gainMerit(s,6); setFlag(s,'q2_seal_given',ensure(s).year); log(s,'deed','你把封井的图纸交给了掌门。他问：你从哪儿找到的。') } },
      { t: "放回夹层", res: "你把图放回去，册子合上。那页纸后来粘得更紧了，揭不开。掌门问过你一次，你说没见过。", fx: (s) => { ensure(s).wu += 1; log(s,'omen','你把封井的图纸放回旧册夹层。后来那页纸揭不开了。') } },
    ],
  },
  {
    id: 'q2_54_water', at: 21, act: 1, scene: 'gate',
    when: (s) => !flagOf(s,'q2_water_paid') && !flagOf(s,'q2_water_carried') && !flagOf(s,'q2_water_left'),
    title: "挑水",
    body: "冬天石阶结冰，你挑水上山。一个内门弟子从上面下来，脚下一滑，两桶水全泼了。他坐在地上，先看自己的袍子，再看你。执事房的人从廊下探出头，又缩回去。",
    opts: [
      { t: "赔两块灵石（−2 灵石）", res: "他接过灵石，掂了掂，没说谢。执事房在册子上记了一笔：外门赔水。", fx: (s) => { spendLingshi(s,2); setFlag(s,'q2_water_paid'); log(s,'deed','你赔了内门弟子两桶水的钱。') } },
      { t: "替他挑一个月（−1 年）", res: "你挑了三十天。最后一趟，他站在阶上，往旁边让了半步。", fx: (s) => { spend(s,1); gainMerit(s,4); setFlag(s,'q2_water_carried'); log(s,'deed','你替内门弟子挑了一个月的水。') } },
      { t: "说不是我的错，走开", res: "第二天，你名字后面多了一个小字。墨很淡，不仔细看看不出来。", fx: (s) => { ensure(s).karma += 1; setFlag(s,'q2_water_left'); log(s,'omen','水洒了，你说不是你的错，走开了。') } },
    ],
  },
  {
    id: 'q2_55_dog', at: 24, act: 1, scene: 'gate',
    when: (s) => !flagOf(s,'q2_dog_buried') && !flagOf(s,'q2_dog_dropped') && !flagOf(s,'q2_dog_sent'),
    title: "山门的狗",
    body: "山门那条老狗趴在灶房后头，眼睛半睁。执事说，处理了，别让它死在门口。狗脖子上有一截旧绳，磨得发亮。你蹲下去，它没动，只把尾巴抬了一下。",
    opts: [
      { t: "埋到后山（−1 年）", res: "你挖了半日，土冻得硬。埋完，你把那截旧绳解下来，放在坟头。", fx: (s) => { spend(s,1); gainMerit(s,6); setFlag(s,'q2_dog_buried'); log(s,'deed','你把山门那条老狗埋到了后山。') } },
      { t: "扔到山下", res: "你把它装进麻袋，背到山道拐弯处。回来时麻袋空了，手上还有一股味。", fx: (s) => { ensure(s).karma += 1; setFlag(s,'q2_dog_dropped'); log(s,'omen','你把那条老狗扔到了山下。') } },
      { t: "送到渡劫台", res: "守台老人看了一眼，说放这儿吧。他把它抱到孤峰下，和那堆纸放在一起。", fx: (s) => { bond(s,'laozu',4); setFlag(s,'q2_dog_sent'); log(s,'deed','你把老狗送到了渡劫台。','laozu') } },
    ],
  },
  {
    id: 'q2_56_wound', at: 27, act: 1, scene: 'sword',
    when: (s) => !flagOf(s,'q2_hand_cured') && !flagOf(s,'q2_hand_wound') && !flagOf(s,'q2_hand_kept'),
    title: "旧伤",
    body: "剑柄滑了一下，虎口裂开。血滴在石头上，很快渗进去。丹房的药价写在木牌上：金疮药，五块。守剑人站在剑冢门口，看见了，没过来。风从剑冢里出来，带着铁锈味。",
    opts: [
      { t: "买药（−5 灵石）", res: "药粉撒上去，疼得你手抖。第二天握剑，虎口结了一层薄痂。", fx: (s) => { spendLingshi(s,5); setFlag(s,'q2_hand_cured'); log(s,'deed','你花五块灵石买了金疮药。') } },
      { t: "硬撑", res: "你用布条缠了两圈，继续练。阴天的时候，那道口子会发痒。", fx: (s) => { ensure(s).wu += 1; setFlag(s,'q2_hand_wound'); log(s,'omen','虎口裂了，你用布条缠上，继续练。') } },
      { t: "求守剑人（−1 年）", res: "她看了一眼，说这点伤也来。她给了你一小瓶药，瓶底有灰。你在剑冢坐了一年。", fx: (s) => { spend(s,1); bond(s,'nvzi',6); setFlag(s,'q2_hand_kept'); log(s,'bond','你向守剑人讨了一瓶药，在剑冢坐了一年。','nvzi') } },
    ],
  },
  {
    id: 'q2_57_bigmeet2', at: 30, act: 1, scene: 'plaza',
    when: (s) => !flagOf(s,'q2_zhou_hit') && !flagOf(s,'q2_zhou_yield') && !flagOf(s,'q2_zhou_give'),
    title: "第二次大比",
    body: "签筒转了一圈，你抽出周砚的名字。他站在台上，剑还没出鞘，先看了你一眼。台下有人喊他的名字，也有人喊你的。风把台边的旗吹得贴在杆上。",
    opts: [
      { t: "真打（−1 年）", res: "你们拆了四十招。最后一下他收了半寸，你没收。他的肩胛青了一块，你的手也麻了。", fx: (s) => { spend(s,1); addFavor(s,'zhouyan',6); ensure(s).wu += 1; setFlag(s,'q2_zhou_hit'); log(s,'deed','大比台上，你和周砚真打了一场。','zhouyan') } },
      { t: "让三招", res: "你退了三次。台下有人看出来，嘘了一声。周砚赢了，下台时没笑。", fx: (s) => { addFavor(s,'zhouyan',8); setFlag(s,'q2_zhou_yield'); log(s,'omen','大比台上，你让了周砚三招。','zhouyan') } },
      { t: "认输", res: "你把剑插回鞘里，说打不过。裁判看了你一眼，记下了。", fx: (s) => { gainMerit(s,4); setFlag(s,'q2_zhou_give'); log(s,'deed','大比台上，你向周砚认了输。','zhouyan') } },
    ],
  },
  {
    id: 'q2_58_roster', at: 32, act: 2, scene: 'library',
    when: (s) => !flagOf(s,'q2_roster_copied') && !flagOf(s,'q2_roster_asked') && !flagOf(s,'q2_roster_burned'),
    title: "第七行",
    body: "旧名册摊在桌上，前六行都被划掉，最后一笔拖得很长。第七行空着，纸面有一道压痕。窗外有人在扫地，扫帚一下一下，扫到墙根就停了。",
    opts: [
      { t: "抄下来（−1 年）", res: "你抄到天黑。六个名字里，有两个和剑碑上磨掉的笔画对得上。", fx: (s) => { spend(s,1); ensure(s).wu += 1; setFlag(s,'q2_roster_copied'); log(s,'deed','你抄下了旧名册上被划掉的六个名字。') } },
      { t: "去问掌门", res: "掌门看了一眼，说旧账。他把册子合上，压在手底下，没再抬头。", fx: (s) => { gainMerit(s,4); setFlag(s,'q2_roster_asked'); log(s,'omen','你拿旧名册去问掌门。他说：旧账。') } },
      { t: "烧掉", res: "你把它塞进炉膛。纸卷起来，火苗从第七行开始烧。", fx: (s) => { ensure(s).karma += 1; setFlag(s,'q2_roster_burned'); log(s,'omen','你把那本旧名册烧了。') } },
    ],
  },
  {
    id: 'q2_59_duel', at: 34, act: 2, scene: 'plaza',
    when: (s) => !flagOf(s,'q2_bt_hit') && !flagOf(s,'q2_bt_yield') && !flagOf(s,'q2_bt_give'),
    title: "月试",
    body: "月试排在午后。白棠站在对面，剑尖朝下，手腕上缠着一块旧布。裁判说点到为止。她抬眼看你，等你先动。台边的石缝里长着一丛草。",
    opts: [
      { t: "真打（−1 年）", res: "你逼到她腕边，收住了。她手背红了一道，没吭声。下台时她回头看了你一眼。", fx: (s) => { spend(s,1); bond(s,'baitang',6); ensure(s).wu += 1; setFlag(s,'q2_bt_hit'); log(s,'deed','月试台上，你把白棠逼到腕边，收住了。','baitang') } },
      { t: "让三招", res: "你退了三步。她看出来，第四招停了，说：不用让。她还是赢了。", fx: (s) => { bond(s,'baitang',10); gainMerit(s,4); setFlag(s,'q2_bt_yield'); log(s,'bond','月试台上，你让了白棠三招。','baitang') } },
      { t: "认输", res: "你把剑收了，说打不过。她站了一会儿，也把剑收了。", fx: (s) => { gainMerit(s,2); setFlag(s,'q2_bt_give'); log(s,'deed','月试台上，你向白棠认了输。','baitang') } },
    ],
  },
  {
    id: 'q2_60_pill', at: 35, act: 2, scene: 'alchemy',
    when: (s) => !flagOf(s,'q2_fire_kept') && !flagOf(s,'q2_fire_slept') && !flagOf(s,'q2_fire_xiao'),
    title: "守一夜炉",
    body: "陈执事把炉门关上，只留一道缝。他说这炉丹要熬到天亮，火不能断。炉边的蒲团是旧的，中间凹下去一块。他走的时候，把钥匙放在你手边。",
    opts: [
      { t: "守一夜（−1 年）", res: "你添了七次柴。天亮时炉盖上的灰是白的，火还稳着。陈执事来开门，看了一眼，说：还行。", fx: (s) => { spend(s,1); bond(s,'chen',8); gainMerit(s,4); setFlag(s,'q2_fire_kept'); log(s,'deed','你替陈执事守了一夜炉。','chen') } },
      { t: "睡着", res: "你醒的时候，火只剩一点红。炉里的丹裂了，陈执事没骂，只把炉门重新关上。", fx: (s) => { ensure(s).karma += 1; setFlag(s,'q2_fire_slept'); log(s,'omen','守炉时你睡着了，炉里的丹裂了。','chen') } },
      { t: "叫小满来替", res: "小满守到后半夜。他添柴时手伸得太里，袖口烧了一块。你天亮回来，他坐在门槛上，没说话。", fx: (s) => { bond(s,'xiao',4); setFlag(s,'q2_fire_xiao'); log(s,'omen','你叫小满替你守炉，他烧了袖口。','xiao') } },
    ],
  },
  {
    id: 'q2_61_tax', at: 37, act: 2, scene: 'plaza',
    when: (s) => !flagOf(s,'q2_tax_paid') && !flagOf(s,'q2_tax_checked') && !flagOf(s,'q2_tax_reported'),
    title: "年例",
    body: "年例发下来，你的那一份少了一半。管事翻着账本，说你去年领过两回。你记得只领过一回。账本上的字很小，墨是新的，纸角还卷着。管事的手指在算盘上停了一下。",
    opts: [
      { t: "认下，补四块（−4 灵石）", res: "你把灵石补上。管事把账本合上，说：明年记着。他收钱的手很快。", fx: (s) => { spendLingshi(s,4); setFlag(s,'q2_tax_paid'); log(s,'deed','年例少了一半，你补了四块灵石。') } },
      { t: "查账（−1 年）", res: "你查了半年。那两回的笔迹不一样，第二回的“你”字少了最后一钩。管事不再让你进账房。", fx: (s) => { spend(s,1); ensure(s).wu += 1; setFlag(s,'q2_tax_checked'); log(s,'omen','你查年例的账，查出两回笔迹不一样。') } },
      { t: "闹到执法堂", res: "执法长老来了，问了半个时辰。管事把多的那份吐出来，记了你一笔。长老让你分六年补上。", fx: (s) => { gainMerit(s,6); bond(s,'elder_03',4); setFlag(s,'q2_tax_reported'); ledgerAdd(s,{id:'lg_tax_owed',kind:'pact',who:null,name:'执事房',amount:1,due:ensure(s).year + 6,scene:'plaza',note:'执法堂让你分六年补上年例'}); log(s,'deed','你把年例的事闹到了执法堂。','elder_03') } },
    ],
  },
  {
    id: 'q2_62_fire', at: 39, act: 2, scene: 'alchemy',
    when: (s) => !flagOf(s,'q2_fire_saved') && !flagOf(s,'q2_fire_person') && !flagOf(s,'q2_fire_called'),
    title: "丹房走火",
    body: "火从炉后头起来，先烧着了一堆旧蒲团。炉里还有一炉丹，炉边躺着看火的小满，他被烟呛得直咳。门在另一头，火还没封住。烟从梁上往下压。",
    opts: [
      { t: "先救炉", res: "你把炉门关上，拖到墙角。丹保住了。小满自己爬出来，手背上烫了一片。", fx: (s) => { spend(s,1); bond(s,'chen',8); ensure(s).karma += 1; setFlag(s,'q2_fire_saved'); log(s,'omen','丹房走火，你先救了炉。','chen') } },
      { t: "先救人", res: "你把他拖出门。回头看，炉里的丹裂了，火从炉盖缝里往外舔。", fx: (s) => { bond(s,'xiao',10); gainMerit(s,8); setFlag(s,'q2_fire_person'); log(s,'deed','丹房走火，你先把小满拖了出去。','xiao') } },
      { t: "去叫陈执事", res: "你跑到丹房外喊人。陈执事来的时候，火已经上了梁。他没说话，先去看小满。", fx: (s) => { spend(s,1); bond(s,'chen',4); setFlag(s,'q2_fire_called'); log(s,'deed','丹房走火，你去叫了陈执事。','chen') } },
    ],
  },
  {
    id: 'q2_63_shift', at: 47, act: 3, scene: 'tribulation',
    when: (s) => !flagOf(s,'q2_well_answered') && !flagOf(s,'q2_well_silent') && !flagOf(s,'q2_well_plugged'),
    title: "守井一夜",
    body: "井口的风往上冒，带着一点暖。你坐在石台上，听见下面有人叫你的名字。第一声很远，第二声近了一点，第三声像在井沿底下。石台上有一层薄水。",
    opts: [
      { t: "应一声", res: "你应了一声。风停了一下，井里传来一声很轻的答应，像你自己的。", fx: (s) => { spend(s,1); setFlag(s,'q2_well_answered'); log(s,'omen','井里有人叫你，你应了一声。') } },
      { t: "不应", res: "你坐着没动。那声音叫到第七遍，停了。天亮时井沿上有一层白霜。", fx: (s) => { ensure(s).wu += 1; setFlag(s,'q2_well_silent'); log(s,'omen','井里有人叫你，你坐着没应。') } },
      { t: "用布堵耳朵", res: "你把袖口撕下来，塞住耳朵。声音还在，只是远了。第二天你掏耳朵，布上有一层黑。", fx: (s) => { ensure(s).karma += 1; setFlag(s,'q2_well_plugged'); log(s,'omen','井里有人叫你，你用布堵住了耳朵。') } },
    ],
  },
  {
    id: 'q2_64_oldcase', at: 50, act: 3, scene: 'plaza',
    when: (s) => !flagOf(s,'q2_case_testify') && !flagOf(s,'q2_case_silent') && !flagOf(s,'q2_case_deal'),
    title: "旧案",
    body: "执法堂把一桩旧案翻出来，案卷里有你的名字，也有执法长老的。他们问你那天看见什么。廊下站着几个人，谁也没看你。案卷的边角卷着，绳子松了。",
    opts: [
      { t: "作证", res: "你把那天的事说了。执法长老没看你，手指在案卷边上敲了两下。散堂后，没人跟你走同一条路。", fx: (s) => { gainMerit(s,8); ensure(s).karma = Math.max(0, ensure(s).karma - 1); bond(s,'elder_03',-6); setFlag(s,'q2_case_testify'); log(s,'deed','旧案重审，你作了证。','elder_03') } },
      { t: "沉默", res: "你说记不清了。他们让你按了手印。回去的路上，执法长老从后面赶上来，和你并排走了一段，什么也没说。", fx: (s) => { ensure(s).karma += 1; setFlag(s,'q2_case_silent'); log(s,'omen','旧案重审，你说记不清了。','elder_03') } },
      { t: "换一个条件", res: "你说可以作证，但要换一个人情。执法长老看了你一会儿，说：你说。你没当场说。", fx: (s) => { gainMerit(s,4); bond(s,'elder_03',4); setFlag(s,'q2_case_deal'); log(s,'omen','旧案重审，你答应作证，但换一个人情。','elder_03') } },
    ],
  },
  {
    id: 'q2_65_mirror', at: 51, act: 3, scene: 'realm',
    when: (s) => !flagOf(s,'q2_mirror_asked') && !flagOf(s,'q2_mirror_left') && !flagOf(s,'q2_mirror_broke'),
    title: "镜中人",
    body: "秘境深处有一面石镜，镜面很暗。你走近，镜子里的人比你老，头发白了一半，正低头看自己的手。他抬起头，像在等你先开口。洞里没有风，火把也不晃。",
    opts: [
      { t: "问他一句话", res: "你问他后来怎么样。他张嘴，没有声音。镜面上起了一层雾，你只看见自己的嘴形。", fx: (s) => { ensure(s).wu += 2; setFlag(s,'q2_mirror_asked'); log(s,'omen','你问镜子里那个老年的自己，他没有出声。') } },
      { t: "走开", res: "你退了两步，转身。身后没有脚步声，只有水滴在石头上的声音。", fx: (s) => { ensure(s).wu += 1; setFlag(s,'q2_mirror_left'); log(s,'deed','你从石镜前走开了。') } },
      { t: "砸了镜子", res: "你捡起石头砸过去。镜面裂了，碎片里每一块都有一个你，都在低头看手。", fx: (s) => { ensure(s).karma += 1; setFlag(s,'q2_mirror_broke'); log(s,'evil','你把秘境里的石镜砸了。') } },
    ],
  },
  {
    id: 'q2_66_name', at: 54, act: 3, scene: 'library',
    when: (s) => !flagOf(s,'q2_oldname_checked') && !flagOf(s,'q2_oldname_burned') && !flagOf(s,'q2_oldname_copied'),
    title: "旧册上的名字",
    body: "旧册的最后一页有你的名字，落款是六十年前。纸比你见过的任何一张都黄。名字下面还有一行小字，被水洇过，只剩几个笔画。册子压在别的书下面，抽出来时带起一层灰。",
    opts: [
      { t: "查下去（−1 年）", res: "你查了一年。六十年前那个人的籍贯、师承、死因，都写着“不详”。只有名字和你一模一样。", fx: (s) => { spend(s,1); ensure(s).wu += 1; setFlag(s,'q2_oldname_checked'); log(s,'omen','你查旧册上那个和自己同名的名字，什么都没查到。') } },
      { t: "烧掉", res: "你把那页撕下来，凑到灯上。火从名字的最后一笔开始烧，烧得很慢。", fx: (s) => { ensure(s).karma += 1; setFlag(s,'q2_oldname_burned'); log(s,'omen','你烧了旧册上那一页。') } },
      { t: "抄一份（−1 年）", res: "你抄了一份，夹在自己的册子里。抄到落款时，手停了一下，墨滴在纸上。", fx: (s) => { spend(s,1); ensure(s).wu += 1; setFlag(s,'q2_oldname_copied'); log(s,'deed','你把旧册上那一页抄了一份。') } },
    ],
  },
  {
    id: 'q2_67_tribprep', at: 56, act: 3, scene: 'tribulation',
    when: (s) => !flagOf(s,'q2_prep_true') && !flagOf(s,'q2_prep_pretty') && !flagOf(s,'q2_prep_silent'),
    title: "先答一遍",
    body: "台上那个人留下三张纸，压在石头下，让你在雷来之前先答一遍。纸上是三个问题，字很小。纸角有一圈旧茶渍。没人催你，风从台阶下面往上走。",
    opts: [
      { t: "答真话", res: "你答得很慢。纸上的字被你用手指按出印子。答完，你把纸翻过去，压在石头下。", fx: (s) => { gainMerit(s,6); setFlag(s,'q2_prep_true'); log(s,'deed','雷来之前，你把三问答了真话。') } },
      { t: "答漂亮话", res: "你答得很快，句子也整。石头下的纸被风掀起一角，又落回去。", fx: (s) => { gainMerit(s,4); setFlag(s,'q2_prep_pretty'); log(s,'omen','雷来之前，你把三问答得很漂亮。') } },
      { t: "不答", res: "你说等雷来了再答。你把三张纸留在石头下，转身走了。", fx: (s) => { setFlag(s,'q2_prep_silent'); log(s,'omen','雷来之前，你没有答那三问。') } },
    ],
  },
  {
    id: 'q2_68_shoes', at: 57, act: 3, scene: 'tribulation',
    when: (s) => !flagOf(s,'q2_shoes_took') && !flagOf(s,'q2_shoes_left') && !flagOf(s,'q2_shoes_kept'),
    title: "台下的鞋",
    body: "渡劫台边排着一排鞋，大的小的，新的旧的。上台的人都要脱鞋。你看了一圈，有一双正好合你的脚，鞋底还新。台边的石缝里塞着几根断香。",
    opts: [
      { t: "挑一双穿", res: "你穿着那双鞋上了三级台阶，又停下来。鞋底比你的脚软。你没回头。", fx: (s) => { ensure(s).karma += 1; setFlag(s,'q2_shoes_took'); log(s,'evil','上台前，你穿了台边别人的鞋。') } },
      { t: "留下自己的", res: "你把鞋脱在台阶边，摆正。石面很凉，脚底很快没了知觉。", fx: (s) => { gainMerit(s,6); setFlag(s,'q2_shoes_left'); log(s,'deed','上台前，你把自己的鞋留在台阶边。') } },
      { t: "不脱", res: "你穿着鞋往上走。守台的人在下面看了一眼，没拦。", fx: (s) => { ensure(s).wu += 1; setFlag(s,'q2_shoes_kept'); log(s,'omen','上台前，你没有脱鞋。') } },
    ],
  },
  {
    id: 'q2_69_firstday', at: 59, act: 4, scene: 'gate',
    when: (s) => !flagOf(s,'q2_thanks') && !flagOf(s,'q2_nothanks') && !flagOf(s,'q2_doorclosed') && !!(s.tribulation && s.tribulation.ok),
    title: "雷散后第一天",
    body: "雷散后第一天，山门照常开门。有人在门外站了一会儿，又走了。桌上放着两样东西：一包药，一双旧鞋。你不知道是谁送的。山门外的石阶还是湿的。",
    opts: [
      { t: "去谢命里人（−1 年）", res: "你顺着山路走下去。那个人在门口坐着，看见你，先把身边的凳子挪了挪。", fx: (s) => { spend(s,1) } },
      { t: "谁也不谢", res: "你把东西收进柜子。第二天出门，山道上没人等你。", fx: (s) => { ensure(s).karma += 1; setFlag(s,'q2_nothanks'); log(s,'omen','雷散后，你谁也没去谢。') } },
      { t: "关门", res: "你把门关上，坐到天黑。门外有脚步声，走到门口停了停，又走了。", fx: (s) => { ensure(s).wu += 1; setFlag(s,'q2_doorclosed'); log(s,'omen','雷散后第一天，你把门关上了。') } },
    ],
  },
  {
    id: 'q2_70_written', at: 65, act: 4, scene: 'plaza',
    when: (s) => !flagOf(s,'q2_written_true') && !flagOf(s,'q2_written_lie') && !flagOf(s,'q2_written_change') && !!flagOf(s,'next_pick'),
    title: "被写下的人来找你",
    body: "名册上你写下的那个名字，今天来找你了。他站在广场边上，比你当年还瘦。他问：为什么写我。风把他袖子吹得贴在胳膊上，他没动。广场上有人在扫昨晚的落叶。",
    opts: [
      { t: "说实话", res: "你说总得有人上去。他听完，点了点头，像早就知道。走的时候，他把你当年站过的那块石阶让开了。", fx: (s) => { ensure(s).karma += 1; setFlag(s,'q2_written_true'); log(s,'omen','被写下的人来问你为什么写他。你说了实话。') } },
      { t: "骗他", res: "你说他合适。他笑了一下，说：那我信。后来他在剑冢练到很晚，没人叫他。", fx: (s) => { gainMerit(s,4); setFlag(s,'q2_written_lie'); log(s,'omen','被写下的人来问你为什么写他。你骗了他。') } },
      { t: "去改名单", res: "你去找执事房，说写错了。他们翻出名册，那一行已经干了，改不了。你在旁边按了一个手印。", fx: (s) => { gainMerit(s,8); setFlag(s,'q2_written_change'); log(s,'deed','你去执事房想把名册上的名字改掉，没改成。') } },
    ],
  },
  {
    id: 'q2_71_lastwatch', at: 71, act: 4, scene: 'tribulation',
    when: (s) => !flagOf(s,'q2_wellguard') && !flagOf(s,'q2_wellseal') && !flagOf(s,'q2_wellleave') && !!ensure(s).story.seen.s17_well,
    title: "井口无人",
    body: "掌门死了。井口的灯还亮着，没人添油。风从井里往上冒，吹得灯焰一直歪。石台上放着一本名册，翻开的那页是空的。灯芯结了一次花，没人剪。",
    opts: [
      { t: "守下去", res: "你把灯往井口挪了挪，坐下来。风小了一点。名册压在你膝盖上，一页也没翻。", fx: (s) => { setFlag(s,'well_guard'); clearFlag(s,'lamp_keeper'); setFlag(s,'q2_wellguard'); ledgerAdd(s,{id:'lg_well_watch',kind:'pact',who:null,name:'山门',amount:1,due:ensure(s).year + 8,scene:'tribulation',note:'你答应守井'}); gainMerit(s,10); log(s,'bond','掌门死后，你留在井口守夜。') } },
      { t: "封井（−2 年）", res: "你按旧图纸上的纹路，一块一块把井口砌上。砌到最后一块，风停了。", fx: (s) => { spend(s,2); gainMerit(s,20); setFlag(s,'well_seal'); setFlag(s,'q2_wellseal'); log(s,'deed','你把井口封了。') } },
      { t: "走", res: "你顺着山路往下走。风从背后追上来，掀了一下衣角，没再跟。", fx: (s) => { ensure(s).karma += 1; setFlag(s,'q2_wellleave'); log(s,'omen','井口没人守，你走了。') } },
    ],
  },
  {
    id: 'q2_72_heir', at: 73, act: 4, scene: 'gate',
    when: (s) => !flagOf(s,'q2_heir_told') && !flagOf(s,'q2_heir_written') && !flagOf(s,'q2_heir_silent'),
    title: "来问你怎么活的人",
    body: "一个十几岁的孩子站在山门口，手里提着一双旧鞋。他说他也要进山，问你这一世是怎么活的。你看着他，想起自己进门那天。他脚上的鞋比你当年那双还旧。",
    opts: [
      { t: "说给他听（−1 年）", res: "你讲了半天。他听得很认真，问到一半，天就黑了。他走的时候，把那双旧鞋留在了门口。", fx: (s) => { spend(s,1); ensure(s).wu += 1; setFlag(s,'q2_heir_told'); log(s,'deed','山门口的孩子问你这一世怎么活的，你讲给他听。') } },
      { t: "写下来（−1 年）", res: "你写了几天，写满一本。最后一页你写：别学我。他接过去，翻到最后一页，看了很久。", fx: (s) => { spend(s,1); ensure(s).wu += 1; setFlag(s,'heir'); setFlag(s,'q2_heir_written'); log(s,'deed','你把这一世怎么活的，写成了一本。') } },
      { t: "不说", res: "你说没什么好说的。他站了一会儿，提着鞋走了。山门口的叶子落在他肩上，他没拍。", fx: (s) => { setFlag(s,'q2_heir_silent'); log(s,'omen','孩子问你这一世怎么活的，你没说。') } },
    ],
  },
  {
    id: 'q2_73_lastlight', at: 74, act: 4, scene: 'gate',
    when: (s) => !flagOf(s,'q2_lamp_self') && !flagOf(s,'q2_lamp_laozu') && !flagOf(s,'q2_lamp_sect'),
    title: "最后一盏灯",
    body: "灯油只够一夜。灯放在山门的值房里，火很小。台上那盏灯早灭了。你看着这盏灯，想起很多人。值房的窗纸破了一个洞，风从那里进来。",
    opts: [
      { t: "留给自己", res: "你把灯提到自己屋里，坐到天亮。灯灭的时候，窗外正好有鸟叫。", fx: (s) => { setFlag(s,'q2_lamp_self'); log(s,'omen','最后一盏灯，你留给了自己。') } },
      { t: "送到孤峰下（−1 年）", res: "你把灯提到孤峰下，放在那堆纸旁边。风很大，灯没灭。你守到天亮。", fx: (s) => { spend(s,1); setFlag(s,'lamp_keeper'); clearFlag(s,'well_guard'); setFlag(s,'q2_lamp_laozu'); gainMerit(s,8); log(s,'bond','最后一盏灯，你送到了孤峰下。') } },
      { t: "给山门", res: "你把灯放回值房，添了最后一勺油。第二天有人来换灯，说这盏怎么还亮着。", fx: (s) => { gainMerit(s,12); setFlag(s,'q2_lamp_sect'); log(s,'deed','最后一盏灯，你留给了山门。') } },
    ],
  },
);
/* 按年龄重排，让 53 个节点回到一条时间线；s18_last(75) 仍是最后一幕，
   nextBeat 的「陈年旧幕」兜底只会补它。 */
STORY.sort((a, b) => a.at - b.at);

export const storyDone = (state) => Object.keys(ensure(state).story.seen).length >= STORY.length;

/* ============================== 结局 ============================== */
/* 十二种结局（S-04 / S-06 口径）：碑、还、推、回、无名、雷、出、账、井、灯、魔、传。
   前十一类由 endingOf 返回，「传」走大限页（scenes.js showDeath），不进这里。
   判定顺序就是设计：越靠前越重，先短路。 */
export function endingOf(state, ok) {
  const r = endingOfBase(state, ok);
  // 第二次登台才站住的人：结局里得看得见这一次。
  if (ok && state.tribulation && state.tribulation.retried) {
    r.lines = [...r.lines, '这道雷，你站了两次才站住。第二次，没有人替你数。'];
  }
  // 清账不额外给奖励，只在碑上留一句：他清掉的账，比刻上去的名字多。
  if (r.key === 'stele' && ledgerMood(state).done > 0) {
    r.lines = [...r.lines, '你清掉的账，比刻上去的名字多。'];
  }
  const extra = pathEpitaph(state);
  if (extra.length) r.lines = [...r.lines, ...extra.slice(0, 2)];
  // G-05 命格：在结局判词后面留一句这一世命格的落款
  const fateLine = fates.endingLine(state);
  if (fateLine) r.lines = [...r.lines, fateLine];
  return attachEndingTale(state, r);
}

/* 十二结局的判词与尾声（S-06 §3 定稿；判词按年份三选一，旧 4 行判词不动）。
   scene 指向既有场景图，呈现层拼尾景；不改任何结局判定条件。 */
export const ENDING_TALES = {
  stele: {
    scene: 'tribulation', sceneName: '渡劫台',
    verdicts: [
      '雷散了。碑上添了一行，刻得比上面那六行都深。',
      '后来有人来拓字，拓到最下面一行，纸总是先破。',
      '你走的那年，山门的石阶换了新的。碑没换。',
    ],
    epilogue: '碑立了三年，有人来拓字。拓到第七行，纸破了，那人把破的那张也带走了。',
  },
  return: {
    scene: 'realm', sceneName: '后山井口',
    verdicts: [
      '剑插在井口，道行一滴一滴倒回去。井水漫上来，是温的。',
      '第二年开春，广场的石缝里长草，扫地的老人没扫那一块。',
      '你没有飞升，山也没有枯。这笔账，两边都不记。',
    ],
    epilogue: '井口后来压了一块青石。水从石缝里漫出来，没人去堵。山门照旧收人，每年都有人问起井底下的事。',
  },
  push: {
    scene: 'plaza', sceneName: '宗门广场',
    verdicts: [
      '台上站着赵阈。你在台下数到第七下，雷才停。',
      '内门给了你一张桌子、一杆笔。笔尖是新的，你一直没削。',
      '每年腊月你去烧纸，烧完就走。有一年你多站了一会儿。',
    ],
    epilogue: '内门那张桌子你坐了很多年。每年腊月烧完纸就下山，靴底沾着纸灰。赵阈的名字，后来没人再提。',
  },
  back: {
    scene: 'gate', sceneName: '山门',
    verdicts: [
      '你下山走过一次。走到第三年，自己回来了。',
      '扫帚还在墙角，只是换了个人拿。没人问你这些年去了哪。',
      '碑上有你的名字。山门里有两个人，还记得你原来的样子。',
    ],
    epilogue: '你又扫了几年台阶。帚柄换了三根，山门换了两回人。下山那三年的事，你从没跟人说过。',
  },
  nameless: {
    scene: 'alchemy', sceneName: '丹房',
    verdicts: [
      '雷散了。你不知道自己为什么还站着。',
      '碑上刻了你的名字，很小，在边上。刻完那人就走了。',
      '一年三百炉丹。到死你也没弄清，另外那两百九十七炉填了什么。',
    ],
    epilogue: '你走后，丹房照旧一年开三百炉。名册边角那个小字，墨淡了，后来对账的人没认出来。',
  },
  thunder: {
    scene: 'keyart-c', sceneName: '孤峰雷云',
    verdicts: [
      '雷落下来时，你想起的不是道，也不是剑。',
      '你想起山门口那句「今年满了」。说这话的人，去年就不在了。',
      '你写名字的时候手很稳。只是写得小了一点。',
    ],
    epilogue: '台上那块焦痕，第二年春天被雨冲淡了。山门照旧开门，今年满了，又收了三个。那一夜没人写进册子。',
  },
  out: {
    scene: 'keyart-a', sceneName: '山外云海',
    verdicts: [
      '门里没有路，也没有光。你回头看了一眼：井、碑、墙角的扫帚。',
      '都在，都没动。你迈过去，雾往两边让了让。',
      '碑上没有你的名字。走出去的人，不算死在这座山上。',
    ],
    epilogue: '门在你身后合上。山还在原来的地方，云比里头低一些。你往前走，没有回头去数那些年。',
  },
  bound: {
    scene: 'library', sceneName: '藏经阁',
    verdicts: [
      '雷散了。你站在台上，听见山下有人一笔一笔数你欠过谁。',
      '碑上刻了你的名字，旁边留了一块空。空处不刻字，留给没还的账。',
      '后来很多年，你每年腊月下山一趟。去了谁家，你不说。',
    ],
    epilogue: '碑上那块空，一直没刻。后来有个年轻人问起，守碑的说：等人的。等谁，他没说。每年腊月，你还是下山一趟。',
  },
  well: {
    scene: 'forest', sceneName: '后山',
    verdicts: [
      '你没有再上台。井口的白气一年比一年低，你每年往石缝里塞一张纸。',
      '山门换了三任掌门。名册上你那一页，一直空着。',
      '有人问下面有什么。你说：有名字。他等你往下说，你没有。',
    ],
    epilogue: '井台上的纸被风翻过几回，你重新压好。名册换过三本，你那一页还是空的。井水一直没干。',
  },
  lamp: {
    scene: 'keyart-b', sceneName: '灯下旧册',
    verdicts: [
      '守台老人走的那年，把火钳留给了你。柄被他握细了一圈。',
      '你开始数纸。数到第七个名字，停下来，念了一遍。',
      '后来上台的人不认识你。他们只知道台边有个烧纸的，纸不够自己带。',
    ],
    epilogue: '孤峰下的纸堆得比人高。你每天夜里点一盏，天亮前收灰。上台的人换了又换，没人问你叫什么。',
  },
  demon: {
    scene: 'alchemy', sceneName: '丹房',
    verdicts: [
      '雷落到头顶三寸，拐了个弯。你听见云里有人「咦」了一声。',
      '碑上刻了你的名字。刻字的人第二天病了，说不记得刻过。',
      '山门没赶你走。只是从那年起，丹房的炉子夜里总自己响。',
    ],
    epilogue: '丹房的炉子后来又响过几夜。山门请人来修，拆开看，里头干干净净。你的名字留在碑上，像一道没干透的墨。',
  },
  heir: {
    scene: 'forest', sceneName: '半亩药地',
    verdicts: [
      '你死在腊月。徒弟把你那半亩地翻了一遍，种上去年留下的药种。',
      '名册上你那一页空着。徒弟在旁边添了一行：此人教过我握剑。',
      '山门没给你立碑。后来有人在剑冢的石头上，看见你教过的那一式。',
    ],
    epilogue: '你走后，山门照旧点名。名册上你那一页空着，旁边添的那行字没人去擦。后来有人照着那行字，把没走完的路走了一段。',
  },
};

/* 终章页（W7-E2）：十二结局各自的题字与「这一世留下了什么」。
   scene/verdict/epilogue 仍读 ENDING_TALES；这里只补终章页的静态落款，
   不改任何结局判定条件。 */
export const ENDING_CHAPTERS = {
  stele: {
    seal: '碑', kicker: '终章 · 第七行',
    inscription: '雷散了，山门多了一块碑。',
    legacy: '碑上最下面那一行比上面六行都深。后来有人来拓字，拓到第七行，纸先破了。',
  },
  return: {
    seal: '还', kicker: '终章 · 井口',
    inscription: '一身道行，倒回井里。',
    legacy: '井口多了一块青石，水从石缝里漫出来。第二年开春，广场石缝里长出草，扫地的老人没扫那一块。',
  },
  push: {
    seal: '推', kicker: '终章 · 台下',
    inscription: '台上换了赵阈，你在台下数到第七下。',
    legacy: '内门那张桌子你坐了很多年，给的一杆新笔一直没削。每年腊月烧完纸就走，靴底沾着纸灰。',
  },
  back: {
    seal: '回', kicker: '终章 · 山门',
    inscription: '下山三年，又回到这道门。',
    legacy: '扫帚换了三根柄，山门换了两回人。你下山那三年的事，从没跟人说过；碑上有你的名字。',
  },
  nameless: {
    seal: '无名', kicker: '终章 · 丹房',
    inscription: '雷散了，你不知道自己为什么还站着。',
    legacy: '碑边刻了你的名字，很小。丹房照旧一年开三百炉，名册边角那个小字后来没人认出来。',
  },
  thunder: {
    seal: '雷', kicker: '终章 · 焦痕',
    inscription: '雷落下来，你写名字的时候手很稳。',
    legacy: '台上那块焦痕，第二年春天被雨冲淡。山门照旧收人，今年满了，又收了三个。',
  },
  out: {
    seal: '出', kicker: '终章 · 门外',
    inscription: '门里没有路，也没有光；你回头看了一眼。',
    legacy: '门在你身后合上，山还在原来的地方。你带走的东西不多：一柄剑，几件旧物，和一个不刻在碑上的名字。',
  },
  bound: {
    seal: '账', kicker: '终章 · 空处',
    inscription: '雷散了，山下有人在一笔一笔数你欠过谁。',
    legacy: '碑上留了一块空，空处不刻字。后来有人问守碑的等谁，他没说；每年腊月你还是下山一趟。',
  },
  well: {
    seal: '井', kicker: '终章 · 井台',
    inscription: '你没有再上台，井口的白气一年比一年低。',
    legacy: '你每年往井口石缝里塞一张纸，名册上那一页一直空着。有人问下面有什么，你说：有名字。',
  },
  lamp: {
    seal: '灯', kicker: '终章 · 孤峰',
    inscription: '守台老人把火钳留给你，柄被手磨细了一圈。',
    legacy: '孤峰下的纸堆得比人高，你夜里点一盏，天亮前收灰。上台的人换了又换，没人问你叫什么。',
  },
  demon: {
    seal: '魔', kicker: '终章 · 炉响',
    inscription: '雷落到头顶三寸，拐了个弯。',
    legacy: '丹房的炉子后来夜里又响过几夜，拆开看里头干干净净。你的名字留在碑上，像一道没干透的墨。',
  },
  heir: {
    seal: '传', kicker: '终章 · 半亩药地',
    inscription: '你死在腊月，徒弟把那半亩地翻了一遍。',
    legacy: '名册上你那一页空着，徒弟在旁边添了一行：此人教过我握剑。后来有人在剑冢石头上看见你教过的那一式。',
  },
};

/* 终章页只读汇总：题字 / 判词 / 底图 / 回响摘要 / 这一世留下了什么。
   不改状态、不写存档、不碰结局判定；未知 key 返回 null。 */
export function endingChapter(state, ending) {
  const key = typeof ending === 'string' ? ending : (ending && ending.key);
  if (!key || !ENDING_CHAPTERS[key]) return null;
  const c = ENDING_CHAPTERS[key];
  const t = ENDING_TALES[key] || {};
  const l = ensure(state);
  const vs = t.verdicts || [];
  const verdict = (ending && typeof ending === 'object' && ending.verdict)
    || (vs.length ? vs[Math.abs(Number(l.year) || 0) % vs.length] : '');
  const rank = rankOf(state);
  const way = l.way && WAYS[l.way] ? WAYS[l.way].name : '';
  const doneLedgers = Object.keys(l.ledgerDone || {}).length;
  const lostLedgers = Object.values(l.ledgerLost || {}).length;
  const mindDone = Object.keys(l.mindDone || {}).length;
  const recap = lifeRecap(state);
  const choices = storyChoices(state);
  const keeps = keepsakeList(state);
  const lastChoice = choices.length ? choices[choices.length - 1] : '';
  const legacy = [c.legacy];
  if (recap.did.length) legacy.push(`做成的事：${recap.did[0]}`);
  if (keeps.length) {
    legacy.push(`留下的旧物：${keeps.slice(0, 3).map((k) => k.name).join('、')}${keeps.length > 3 ? ` 等 ${keeps.length} 件` : ''}`);
  }
  if (recap.left) legacy.push(`没做完的：${recap.left}`);
  legacy.push('这一世的账，到这一页就算翻过去了。');
  const echo = [
    `第 ${l.year} 年 · ${rank.name} · 道行 ${daoOf(state)}${way ? ` · ${way}` : ''}`,
    `了结心事 ${mindDone} 件 · 清账 ${doneLedgers} 笔${lostLedgers ? ` · 散账 ${lostLedgers} 笔` : ''} · 账上 ${(l.chronicle || []).length} 行`,
    lastChoice ? `这一世的岔口：${lastChoice}` : '这一世没有在岔口留下记号。',
  ];
  return {
    key,
    title: (ending && typeof ending === 'object' && ending.title) || c.seal,
    seal: c.seal,
    kicker: c.kicker,
    inscription: c.inscription,
    verdict,
    scene: t.scene || '',
    sceneName: t.sceneName || '',
    epilogue: (ending && typeof ending === 'object' && ending.epilogue) || t.epilogue || '',
    legacyTitle: '这一世留下了什么',
    legacy,
    echoTitle: '回响摘要',
    echo,
  };
}

/* 把这一世的判词 / 尾声 / 尾景挂到结局对象上；未知 key 原样返回，旧档不炸。 */
function attachEndingTale(state, r) {
  if (!r || !r.key) return r;
  const t = ENDING_TALES[r.key];
  if (!t) return r;
  const l = ensure(state);
  const vs = t.verdicts || [];
  r.verdict = vs.length ? vs[Math.abs(Number(l.year) || 0) % vs.length] : '';
  r.epilogue = t.epilogue || '';
  r.scene = t.scene || '';
  r.sceneName = t.sceneName || '';
  return r;
}

/* 十二结局的达成路径（只写既有字段/既有卡，给图鉴与结局前提示共用）。 */
export const ENDING_ORDER = [
  'stele', 'return', 'push', 'back', 'nameless', 'thunder',
  'out', 'bound', 'well', 'lamp', 'demon', 'heir',
];
export const ENDING_GUIDE = {
  stele: { name: '碑', path: '渡劫成功 + s13_truth 选「我上去」+ 账本干净' },
  return: { name: '还', path: 's07 拓碑 + s11 照批注修 + s12 问洞 → s13_truth 选「地脉能不能不填」+ 渡劫成功' },
  push: { name: '推', path: '见过赵阈（s06）→ s13_truth 选「换一个人上去」+ 渡劫成功' },
  back: { name: '回', path: 's13_truth 选「我不去」+ 渡劫成功' },
  nameless: { name: '无名', path: '渡劫成功，但始终没在 s13_truth 定下方向（resolve 未选）' },
  thunder: { name: '雷', path: '渡劫失败，且再登台的机会已用完或余寿不足 20 年' },
  out: { name: '出', path: '化神 + 道行 900 + 心事清空 + 图鉴达到门槛；后山门开时走出去' },
  bound: { name: '账', path: '渡劫成功 + s13_truth 选「我上去」+ 账本不干净（推掉/过期/到期未清）' },
  well: { name: '井', path: '渡劫成功 → 69 岁「井口的风」或 71 岁「井口无人」选「守下去」' },
  lamp: { name: '灯', path: '渡劫成功 → 74 岁「最后一盏灯」送孤峰下，或 75 岁「最后一夜」把灯留给守台老人' },
  demon: { name: '魔', path: '走邪门（丹/符/阵 track=dark）+ 业力 ≥6 + s13_truth 选「我上去」+ 渡劫成功' },
  heir: { name: '传', path: '从未登台（未答三问）→ 寿终时留下传承（73 岁「写下来」/ 活着徒弟 / 情种生死之交）' },
};

/* 结局前预判：给渡劫台与最后一两步的卡片看。
   before  = 还没上台时，若此刻收场会怎样（传 / 未竟 / 空）
   pass    = 若此刻登台且雷散（按当前 resolve / 账 / 魔 / 井 / 灯）
   fail    = 若此刻登台且雷落（雷） */
export function endingOutlook(state) {
  const l = ensure(state);
  const f = l.story.flags || {};
  const wrap = (e, when) => (e && e.key ? { key: e.key, title: e.title, when } : null);
  if (f.departed) return { stage: 'out', current: wrap(endingOf(state, true), 'departed'), pass: null, fail: null };
  if (state.tribulation) {
    const ok = !!state.tribulation.ok;
    return {
      stage: ok ? 'passed' : 'failed',
      current: wrap(endingOf(state, ok), ok ? 'passed' : 'failed'),
      pass: null,
      fail: null,
    };
  }
  if (l.flags.tribStarted) return { stage: 'unfinished', current: null, pass: null, fail: null };
  const h = heirEnding(state);
  return {
    stage: h ? 'heir' : 'before',
    current: h ? { key: h.key, title: h.title, when: 'heir' } : null,
    pass: wrap(endingOf(state, true), 'pass'),
    fail: wrap(endingOf(state, false), 'fail'),
  };
}

/* 单个选项会把结局推向哪里：只读既有字段；在副本上跑 fx（固定随机、不碰真档）。
   仅对结局抉择卡返回；没改到结局旗标的选项返回 null，界面就不挂误导性的 chip。 */
const ENDING_FLAG_KEYS = ['departed', 'resolve', 'well_guard', 'lamp_keeper', 'heir', 'stele', 'book', 'cave'];
export function endingOptionPreview(state, card, opt) {
  if (!state || !card || !opt) return null;
  const after = cloneForPreview(state);
  if (!after) return null;
  if (typeof opt.fx === 'function') {
    const saved = Math.random;
    let x = PREVIEW_SEEDS[0];
    Math.random = () => { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; };
    previewDepth += 1;
    try { opt.fx(after); } catch { return null; } finally { previewDepth -= 1; Math.random = saved; }
  }
  const fa = (after.life && after.life.story && after.life.story.flags) || {};
  const fb = (state.life && state.life.story && state.life.story.flags) || {};
  const changed = ENDING_FLAG_KEYS.some((k) => !!fa[k] !== !!fb[k]);
  if (card.id !== 's13_truth' && !changed) return null;
  const via = (e, note) => (e && e.key ? { key: e.key, title: e.title, note } : null);
  if (fa.departed) return via(endingOf(after, true), '离山');
  if (after.tribulation) {
    const ok = !!after.tribulation.ok;
    return via(endingOf(after, ok), ok ? '雷散' : '雷落');
  }
  if (after.life && after.life.flags && after.life.flags.tribStarted) return null;
  const h = heirEnding(after);
  if (h) return via(h, '未登台');
  return via(endingOf(after, true), card.id === 's13_truth' ? '若登台成功' : '雷散后');
}

/* 账没清：推掉过 1 笔、拖过期 1 笔，或到期 2 笔。只读现有字段，不再二次扣数值。 */
function dirtyOf(state) {
  const l = ensure(state);
  const due = (l.ledger || []).filter((e) => l.year >= e.due).length;
  const m = ledgerMood(state);
  return {
    due,
    refused: m.refused,
    lapsed: m.lapsed,
    dirty: m.refused >= 1 || m.lapsed >= 1 || due >= 2,
  };
}

/* 邪门路线：丹/符/阵任意一门走到 dark。只读 craft，不 import craft.js。 */
function darkTrackOf(state) {
  const c = ensure(state).craft;
  if (!c || !c.paths) return false;
  return ['dan', 'fu', 'zhen'].some((p) => c.paths[p] && c.paths[p].track === 'dark');
}

function endingOfBase(state, ok) {
  const l = ensure(state);
  const f = l.story.flags || {};
  // 第七种：不是死，是从门后走出去。不走渡劫那套判定
  if (f.departed) {
    return {
      key: 'out',
      title: '出',
      lines: [
        '门里没有路，也没有光。你回头看了一眼：井、碑、墙角的扫帚。',
        '都在。都没动。',
        '你走出去的时候，山门外的雾往两边让了让。',
        '碑上没有你的名字——走出去的人，不算死在这座山上。',
      ],
    };
  }
  const res = f.resolve || 'blind';
  const allies = alliesOf(state);

  if (!ok) {
    const tail = allies.length ? `山下有${allies.length}个人在等你。他们等不到。` : '山下没有人等你。这一点，你早就知道。';
    return {
      key: 'thunder',
      title: '雷',
      lines: [
        '雷落下来的时候，你想起的不是道，也不是剑。',
        '你想起山门口那句「今年满了」。',
        '你想起自己写名字的时候，写得小了一点。',
        tail,
      ],
    };
  }

  // 守井 / 接灯：不是「没上去」，是把上不上去这件事放下了。
  // 两个旗标都可能出现（旧档/连续选择）：灯是更晚的那一次选择，放前面；
  // 新流程在置灯时也会清掉 well_guard，正常档不会两个都留。
  if (f.lamp_keeper) {
    return {
      key: 'lamp',
      title: '灯',
      lines: [
        '守台老人走的那年，把火钳留给了你。柄被手磨细了一圈。',
        '你开始数纸。数到第七个名字，你停下来，念了一遍。',
        '后来上台的人不认识你，只知道台边有个烧纸的。',
        '纸不够了，那个烧纸的会自己带。',
      ],
    };
  }
  if (f.well_guard) {
    return {
      key: 'well',
      title: '井',
      lines: [
        '你没有再上台。井口的白气一年比一年低，你每年往石缝里塞一张纸。',
        '山门后来换了三任掌门。名册上你的那一页，一直空着。',
        '有人问你下面有什么。你说：有名字。',
        '他等你往下说，你没有。',
      ],
    };
  }

  if (res === 'up' && (Number(l.karma) || 0) >= 6 && darkTrackOf(state)) {
    return {
      key: 'demon',
      title: '魔',
      lines: [
        '雷落下来，到你头顶三寸的地方，拐了个弯。',
        '碑上刻了你的名字。刻字的人第二天病了，说不记得刻过。',
        '山门没有赶你走。只是从那年起，丹房的炉子总在夜里自己响。',
        '账还在。只是不再有人来收。',
      ],
    };
  }

  if (res === 'cut') {
    return {
      key: 'return',
      title: '还',
      lines: [
        '你把剑插进井口，把这一身道行倒了回去。一滴不剩。',
        '井水漫上来，漫过脚踝，是温的。',
        '山门没有枯。你也没有飞升。',
        '第二年春天，广场的石缝里长出了草。有人说是地脉活了，有人说是你。',
      ],
    };
  }
  if (res === 'swap') {
    return {
      key: 'push',
      title: '推',
      lines: [
        '台上站着的是赵阈。',
        '你站在台下，看着雷落下去。你数了七下，雷才停。',
        '你活着。内门给了你一个位置、一张桌子、一杆笔。',
        '每年腊月你都去烧纸。烧完就走，从不多站。',
      ],
    };
  }
  if (res === 'flee') {
    return {
      key: 'back',
      title: '回',
      lines: [
        '你下山走过一次。走到第三年，又回来了。',
        '没人问你为什么。山门照旧开着，扫帚还在墙角。',
        '这一世你上了台，雷散了。',
        '碑上刻了你的名字。山门里，有两个人记得你原来的样子。',
      ],
    };
  }
  if (res === 'up') {
    const d = dirtyOf(state);
    if (d.dirty) {
      const last = d.refused
        ? `你亲手推掉过 ${d.refused} 笔账。山不催，雷记得。`
        : d.due >= 2
        ? `${d.due} 笔账到了日子没清。你带着它们上的台。`
        : '有几笔账，你没推，也没还，就那么过期了。';
      return {
        key: 'bound',
        title: '账',
        lines: [
          '雷散了。你站在台上，听见山下有人在数你欠过谁。',
          '碑上刻了你的名字，旁边留了一块空。空处不刻字，留给还没还的账。',
          '后来很多年，你每年腊月都下山一趟。去了谁家，你不说。',
          last,
        ],
      };
    }
    return {
      key: 'stele',
      title: '碑',
      lines: [
        '雷散了。',
        '山上的碑多了一块，最上面那一行刻得很深。',
        '后来有人来拓字，拓下来才发现：那一行底下，还压着六个名字。',
        '你是第七个。你没有白上来——碑比去年高了一寸。',
      ],
    };
  }
  return {
    key: 'nameless',
    title: '无名',
    lines: [
      '雷散了。你不知道自己为什么能活下来。',
      '碑上刻了你的名字，很小，在边上。',
      '你到死都没弄明白：一年三百炉丹，另外那两百九十七炉，到底填进了什么。',
      '山门很好。山门一点也没事。',
    ],
  };
}

/* 大限页的第十二类「传」：没上台、寿终，且有人接着活。scenes.js 的 showDeath 用它。 */
export function heirEnding(state) {
  const l = ensure(state);
  const f = l.story.flags || {};
  // G-05：天煞孤星 / 无字命走不到「传」；情种可让一位生死之交接续
  if (!fates.heirAllowed(state)) return null;
  const alive = !!(l.disciple && l.disciple.alive);
  const sworn = !alive && !f.heir ? fates.heirViaSworn(state) : null;
  if (!f.heir && !alive && !sworn) return null;
  const d = dirtyOf(state);
  const lines = [
    '你死在腊月。徒弟把你那半亩地翻了一遍，种上你去年留下的药种。',
    '名册上你的那一页空着。徒弟在旁边写了一行：此人教过我握剑。',
    '山门没有给你立碑。后来有人在剑冢的石头上，看见你教过的那一式。',
    d.dirty ? '你没还完的账，徒弟不知道。知道了也还不上。' : '你这一世的账，到这一页就算翻过去了。',
  ];
  if (sworn) {
    lines[0] = `你死在腊月。${sworn.name}把你留下的东西收在一处，没让旁人碰。`;
    lines[1] = `名册上你的那一页空着。${sworn.name}在旁边站着，一站就是半日。`;
    lines[2] = `山门没有给你立碑。后来${sworn.name}替你把那半句没说完的话，说给了山下的人听。`;
  }
  const fateLine = fates.endingLine(state);
  if (fateLine) lines.push(fateLine);
  return attachEndingTale(state, { key: 'heir', title: '传', lines });
}

/* 大限落定（T3）：结局在生命结束这一刻才结算。
   井/灯的旗标分别在 69/74-75 岁才写，若在引雷成功那一刻就定局，它们永远赶不上；
   所以成功页只做预告，图鉴与结局页都等这里。
   「上过台」用显式 tribStarted：答完三问、没点引雷，也算上过台，不再误判「传」。 */
export function deathEnding(state) {
  const l = ensure(state);
  // 门后走出去：与 showDeath 的「出」同源，让 settleDeath / 模拟器也能统一结算这一类。
  if (l.story && l.story.flags && l.story.flags.departed) {
    const e = endingOf(state, true);
    return { kind: 'ending', stepped: false, key: e.key, title: e.title, lines: e.lines, verdict: e.verdict, epilogue: e.epilogue, scene: e.scene, sceneName: e.sceneName };
  }
  const trib = state.tribulation;
  const stepped = !!(trib || l.flags.tribStarted);
  if (trib) {
    const e = endingOf(state, !!trib.ok);
    return { kind: 'ending', stepped: true, key: e.key, title: e.title, lines: e.lines, verdict: e.verdict, epilogue: e.epilogue, scene: e.scene, sceneName: e.sceneName };
  }
  if (stepped) return { kind: 'unfinished', stepped: true, key: null, title: '', lines: [] };
  const h = heirEnding(state);
  if (h) return { kind: 'heir', stepped: false, key: h.key, title: h.title, lines: h.lines, verdict: h.verdict, epilogue: h.epilogue, scene: h.scene, sceneName: h.sceneName };
  return { kind: 'none', stepped: false, key: null, title: '', lines: [] };
}

/* 同一世只往图鉴记一次结局。旧档没有 endingRecorded：
   若旧版本已在成功页记过，死亡时可能再补一条最终结局，见 REPORT_F-02「旧档兼容」。
   旧档若旗标已置、百册里却查不到这一条（例如换了设备只导回主档 / 清过图鉴），
   这里按同一条 key 自愈补记，避免「打了但图鉴没条目」。 */
export function recordEnding(state, key) {
  const l = ensure(state);
  if (!key) return false;
  const had = !!l.flags.endingRecorded;
  if (had && codex.unlocked(state, 'endings', key)) return false;
  codex.record(state, 'endings', key);
  l.flags.endingRecorded = 1;
  return !had;
}

/* 大限页与图鉴共用的一次结算。 */
export function settleDeath(state) {
  const d = deathEnding(state);
  if (d.key) recordEnding(state, d.key);
  return d;
}


/* ============================== 门后 ============================== */
/* 化神不是终点，是「门后」。条件齐了，后山那扇门会开一次：
   道行到了、心事了了、命簿见过世面（这一条由 UI 查完 setFlag('gateOpen')，
   life 不碰 localStorage）。走出去是第七种结局「出」——这游戏真正的通关。
   内层条件只用 life 自己的数据：模拟器不设 flag，门永远不会开，互不干扰。 */
export const GATE_DAO = 900; // 化神 560 之上再修 340：门只对把化神当起点的人开

export function gateInner(state) {
  const l = ensure(state);
  return realmIndex(state) >= RANKS.length - 1
    && (l.mind || []).length === 0
    && daoOf(state) >= GATE_DAO;
}

/* 门后全条件：内层条件 + 旧册图鉴门槛。scenes.js 挂 gateOpen 前查这一处，
   测试与模拟也能用同一口径验证「出」可达。 */
export function gateReady(state) {
  if (!gateInner(state)) return false;
  const t = codex.totals();
  return t.got / Math.max(1, t.all) >= gateCodexRatio(state);
}

export const GATE_CARD = {
  id: 'gate',
  scenes: ['realm', 'map'],
  kicker: '门后',
  noVoice: true, // 门开着这一夜，不需要再有人替你补一句年纪
  title: '门',
  body: '后山最深处那扇门——化神榜上写的就是「门后」——今夜开着。没有光，也没有声音，就是开着。你数了数自己：道行到了，心事了了，该见过的也都见过。山里没有第二个人知道这扇门开过。',
  opts: [
    {
      t: '走出去',
      res: '你回头看了一眼：井、碑、墙角的扫帚。都在，都没动。你迈过去的时候，雾往两边让了让。',
      fx: (s) => {
        setFlag(s, 'departed');
        const l = ensure(s);
        l.year = l.span; // 不是死，是走了：碑上不会刻你
      },
    },
    {
      t: '转身回山',
      res: '门无声地关上了。此生不会再开。你回到蒲团上，把这一夜当作没发生过。',
      fx: (s) => setFlag(s, 'gateClosed'),
    },
  ],
};

/* ==================================================================
 * 甲子 · 境界 · 同行者：一世以上的那一层
 * 变的必须是局面，不变的必须是规律：
 *   每世重掷 —— 种子、同行者、旧账边、甲子偏移、传闻真伪、残念真假
 *   永不改变 —— 六处地点、主线、境界规则、甲子周期、原型行为
 * ================================================================== */

export const JIAZI = 60;
export const JIAZI_FIRST = 20;
export const JIAZI_WINDOW = 5;
export const JIAZI_COST = 10;

/* 难度：只在开一世时改一次寿元，破境与渡劫当世即时生效 */
export const DIFFICULTIES = [
  { k: 'easy', name: '逍遥', note: '寿元 +20 · 破境走火减半 · 渡劫率 +8%', span: 20, risk: 0.5, trib: 0.08 },
  { k: 'normal', name: '寻常', note: '本来的一世，不加不减', span: 0, risk: 1, trib: 0 },
  { k: 'hard', name: '苦修', note: '寿元 −10 · 破境走火 ×1.5 · 渡劫率 −5%', span: -10, risk: 1.5, trib: -0.05 },
];
export const diffOf = (state) => DIFFICULTIES.find((d) => d.k === ensure(state).difficulty) || DIFFICULTIES[1];

/* dao 是这一重境界的「根基门槛」：道行不到，闭不开这一关。
   寿元每境只多给一百二十年：八十、二百、三百二、四百四、五百六。
   破境仍延寿（活得久是正反馈），但原 +120/+300/+400/+600 的增量压平，
   越往后相对收益越薄；光阴倍率也随之上去——见下面 YEAR_FLOW。 */
export const REALMS = [
  { name: '练气', span: 80, cost: 0, risk: 0, dao: 0, tier: '外层', note: '寿八十，够走完一甲子。' },
  { name: '筑基', span: 200, cost: 15, risk: 0.12, dao: 80, tier: '中层', note: '寿二百，能等第二轮潮汐。' },
  { name: '金丹', span: 320, cost: 30, risk: 0.20, dao: 180, tier: '内层', note: '寿三百二，同辈多已作古。' },
  { name: '元婴', span: 440, cost: 50, risk: 0.28, dao: 380, tier: '深处', note: '寿四百四，山门换了三回人。' },
  { name: '化神', span: 560, cost: 80, risk: 0.35, dao: 560, tier: '门后', note: '寿五百六，认得你的人都没了。' },
];

/* 光阴：破境不削寿元，削的是「过日子」的时间。
 * 境界越高，一晃越是几年：沙漏、奇遇、跑腿、出门往返都按这一境的倍数流逝
 * （统一在 spend() 里乘）。破境闭关、洞府闭关这类按修行年数计价的事不叠这一层——
 * 想在深境攒道行，就得真的去闭关，而不是靠闲逛撞奇遇。
 * 「寿五百六」仍是「寿五百六」，但它不再等于五百六十次抉择；
 * 后面几境要的道行更多（380 / 560），奇遇却更费年头，这才是修为的代价。 */
export const YEAR_FLOW = [1, 2, 3, 4, 5];
export const yearFlowOf = (state) => YEAR_FLOW[realmIndex(state)] || 1;

/* 灵根决定这一世的成算：根器越薄，入定越慢、破境越容易走火。
 * 每一档隔着一段路——下品几乎摸不到筑基的边，中品要赌，上品之后才走得像样。 */
const ROOT_BREAK_RISK = { 下品: 0.58, 中品: 0.47, 上品: 0.26, 极品: 0.07, 天灵根: -0.03 };
/** 入定的快慢也看根器：薄根坐同样久，得的少 */
const ROOT_SECLUDE = { 下品: 0.6, 中品: 0.7, 上品: 1, 极品: 1.1, 天灵根: 1.2 };
const rootGradeOf = (state) => (state.spirit && state.spirit.gradeName) || '中品';
export const rootRiskOf = (state) => ROOT_BREAK_RISK[rootGradeOf(state)] ?? 0;
export const rootSecludeOf = (state) => ROOT_SECLUDE[rootGradeOf(state)] ?? 1;
/** 薄根：中品以下。入定慢、破境易走火，筑基对它们是一道坎 */
export const rootIsThin = (state) => ['下品', '中品'].includes(rootGradeOf(state));

/* 12 原型：行为逻辑固定，名字与处境每世重掷。差异来自关系组合，不是 NPC 数量 */
export const ARCHETYPES = [
  { k: 'climber', name: '攀附者', want: '借你的势', tell: '你被叫进内门那天，他一定在。' },
  { k: 'benefactor', name: '旧恩人', want: '一句还', tell: '他从不提那件事，但每年都在。' },
  { k: 'rival', name: '同门竞争者', want: '压你一头', tell: '你进一层，他就换一柄剑。' },
  { k: 'beggar', name: '求丹者', want: '一颗丹', tell: '他打听的是丹，不是你。' },
  { k: 'keeper', name: '守秘者', want: '有人接手', tell: '他知道门开在哪一年，但只说半句。' },
  { k: 'mortal', name: '短寿的凡人', want: '几年安稳', tell: '他的年岁和你不是一种数法。' },
  { k: 'seizer', name: '夺舍者', want: '你的身子', tell: '他问过你寿元，不止一次。' },
  { k: 'halftruth', name: '半真话的散修', want: '看你怎么走', tell: '他给的消息，十句里对七句。' },
  { k: 'child', name: '药童', want: '有人教他', tell: '他记得你随口说过的每一句。' },
  { k: 'seller', name: '卖符人', want: '一笔人情', tell: '他不催你还，也不走。' },
  { k: 'swordmad', name: '剑痴', want: '一柄配得上的剑', tell: '他看剑的时间比看人长。' },
  { k: 'oldfriend', name: '山下旧识', want: '你下山一趟', tell: '他还叫你小时候的名字。' },
  { k: 'admirer', name: '追慕者', want: '离你近一点', tell: '你走到哪儿，总有人比你早到一步。' },
  { k: 'kindred', name: '同道', want: '一起把路走完', tell: '你们要走的是同一条路，只是他先走了几年。' },
];

const NAMES_M = ['沈三', '陈执事', '赵阈', '周衍', '石翁', '陆九', '白十三', '谢无咎', '顾长风', '药罗', '秦乙'];
const NAMES_F = ['小满', '阿芜', '柳如眉', '阿檀', '云娘', '苏娘', '青蘅', '聂小钗', '素问', '阿蘅'];
export const GENDERS = ['男', '女'];
export const MARRY_BOND = 3;
export const pronounOf = (f) => (f && f.gender === '女' ? '她' : '他');
/** 好感有数值，但只给玩家看档位与行为线索，不把人变成一个可刷的条 */
export function bondTierOf(f) {
  const b = f ? f.bond || 0 : 0;
  if (b >= 5) return '生死之交';
  if (b >= 3) return '交心';
  if (b >= 2) return '有交情';
  if (b >= 1) return '面熟';
  return '陌路';
}
const DEBT_KINDS = ['欠过一条命', '夺过一处机缘', '有旧怨', '同门一场', '师承相护', '替他背过锅'];
const RUMORS = [
  '后山今年有潮声，门怕是要开。',
  '有人在打听谁手里有续命丹。',
  '藏经阁最里那卷残经，被人翻过。',
  '丹房新管事不认得你的名字。',
  '山门外来了个问路的，问的是剑冢。',
  '今年兽潮比往常早。',
  '广场的册子上，多了一个名字。',
  '有人在你闭关那几年，替你挡过一句话。',
  '卖符的人说，这一甲子的门开在偏处。',
  '孤峰下的纸，有人接着烧了。',
];

/* 无状态哈希随机：同一 seed + salt 永远给同一个值，局面因此可复现 */
function hr(seed, salt) {
  let t = (seed + Math.imul(salt + 1, 0x9e3779b9)) >>> 0;
  t = (t + 0x6d2b79f5) >>> 0;
  let r = Math.imul(t ^ (t >>> 15), 1 | t);
  r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
  return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
}
const pickOf = (arr, v) => arr[Math.min(arr.length - 1, Math.floor(v * arr.length))];

/* 人物栏的脸不能撞：
   人物志里写死的固定人物先占住自己的图，本世随机生成的山里人再从剩下的里一人分一张。
   老存档里已经撞了的，下次进来自动改掉；没撞的一张都不动，人脸不会每开一次换一遍。
   图库扩容时按版本重分一次，让新补的形象马上出现在老存档里。 */
const RESERVED_ART = new Set(Object.values(PEOPLE).map((p) => p.art).filter(Boolean));
const ART_FILES = new Set(ART_FACES.map((n) => n.file));
function hash32(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}
const ART_VERSION = hash32(ART_FACES.map((n) => n.file).join('|'));
export function assignFolkFaces(seed, folk, reroll = false) {
  const list = Array.isArray(folk) ? folk : [];
  const used = new Set(RESERVED_ART);
  // 第一轮：留着已经合法、且没跟别人撞的脸；撞了的先腾位置
  for (const f of list) {
    const ok = !reroll && f.file && ART_FILES.has(f.file) && !used.has(f.file);
    if (ok) used.add(f.file);
    else f.file = '';
  }
  // 第二轮：按性别优先补脸，同性的图用完了才从剩下的里挑，仍是一人一张
  for (const f of list) {
    if (f.file) continue;
    const g = f.gender === '女' ? 'f' : 'm';
    const free = ART_FACES.filter((n) => !used.has(n.file));
    const same = free.filter((n) => n.gender === g);
    const pool = same.length ? same : free;
    if (!pool.length) break;
    const pick = pool[hash32(`${seed || 1}:${f.id}`) % pool.length];
    f.file = pick.file;
    used.add(pick.file);
  }
  return list;
}

/** 图库一变就重分一次脸；图库不变时一个字都不改，老存档的人不会因为反复进出换脸 */
function syncFolkFaces(l) {
  const fresh = l.faceVer !== ART_VERSION;
  assignFolkFaces(l.seed || 1, l.folk, fresh);
  l.faceVer = ART_VERSION;
}

function makeFolk(seed) {
  const usedNames = new Set();
  const usedA = new Set();
  const out = [];
  for (let i = 0; i < 7; i += 1) {
    const gender = hr(seed, 200 + i) > 0.5 ? '女' : '男';
    const pool = gender === '女' ? NAMES_F : NAMES_M;
    let ni = Math.floor(hr(seed, i * 3 + 1) * pool.length);
    while (usedNames.has(pool[ni])) ni = (ni + 1) % pool.length;
    const name = pool[ni];
    usedNames.add(name);
    // 脸在最后整批分配：一人一张，不与固定人物或其他山里人撞图
    let ai = Math.floor(hr(seed, i * 3 + 2) * ARCHETYPES.length);
    while (usedA.has(ai)) ai = (ai + 1) % ARCHETYPES.length;
    usedA.add(ai);
    const arch = ARCHETYPES[ai];
    const span = arch.k === 'mortal'
      ? 55 + Math.floor(hr(seed, i * 3 + 3) * 20)
      : 120 + Math.floor(hr(seed, i * 3 + 3) * 300);
    out.push({
      id: 'f' + i,
      name,
      gender,
      arch: arch.k,
      archName: arch.name,
      want: arch.want,
      tell: arch.tell.replace(/他/g, gender === '女' ? '她' : '他'),
      age: 14 + Math.floor(hr(seed, 40 + i) * 30),
      span,
      realm: Math.floor(hr(seed, 60 + i) * 3),
      bond: 0,
      lastBondYear: 0,
      state: '在山里',
      last: '',
      file: '',
    });
  }
  return assignFolkFaces(seed, out);
}

function makeDebts(folk, seed) {
  const out = [];
  for (let i = 0; i < 4; i += 1) {
    const ia = Math.floor(hr(seed, 80 + i) * folk.length);
    const ib = (ia + 1 + Math.floor(hr(seed, 90 + i) * (folk.length - 1))) % folk.length;
    out.push({
      a: folk[ia].id,
      b: folk[ib].id,
      what: DEBT_KINDS[Math.floor(hr(seed, 100 + i) * DEBT_KINDS.length)],
    });
  }
  return out;
}

export function refreshRumors(state) {
  const l = ensure(state);
  if (l.rumorYear === l.year) return;
  l.rumorYear = l.year;
  const seed = l.seed || 1;
  const n = 2 + Math.floor(hr(seed, l.year) * 2);
  const out = [];
  for (let i = 0; i < n; i += 1) {
    out.push({
      text: pickOf(RUMORS, hr(seed, l.year * 13 + i)),
      truth: hr(seed, l.year * 17 + i) > 0.38,
      checked: false,
    });
  }
  l.rumors = out;
}

/** 老存档里曾允许同性结契（marriageCheck 漏了性别校验）：读档时把不合规的契书作废，
 *  免得「男 · 道侣」这种状态一直挂在人物栏里。幂等：清一次就不再触发，也不动亲疏。 */
function normalizeDaoLv(l) {
  if (!l.daoLv || l.gender === '未定' || !Array.isArray(l.folk)) return;
  const dao = l.folk.find((x) => x.id === l.daoLv);
  const want = l.gender === '男' ? '女' : '男';
  if (dao && dao.gender !== want) {
    l.daoLv = null;
    if (!Array.isArray(l.clues)) l.clues = [];
    l.clues.unshift(`第 ${l.year} 年 · 与${dao.name}那纸契书不合山里的规矩，作废了。${dao.name}仍是你的道友。`);
  }
}

/** 追慕者得和玩家站在「对面」：七个人的性别是先掷的，玩家定下自己是谁却更晚。
 *  不归正的话，女玩家的人物栏里会站着一个女追慕者——结契与追求线都只认异性，
 *  这一条只在性别已定、且确实撞性别时改一次：换到异性名字池、清掉旧立绘让
 *  syncFolkFaces 重挑一张，tell 也换回不代词的写法。幂等。 */
function normalizeAdmirer(l) {
  if (!l.gender || l.gender === '未定' || !Array.isArray(l.folk)) return;
  const want = l.gender === '男' ? '女' : '男';
  const arch = ARCHETYPES.find((a) => a.k === 'admirer');
  const taken = new Set(l.folk.map((x) => x.name));
  if (l.name) taken.add(l.name);
  for (const f of l.folk) {
    if (f.arch !== 'admirer' || f.gender === want) continue;
    taken.delete(f.name);
    const pool = want === '女' ? NAMES_F : NAMES_M;
    const free = pool.filter((n) => !taken.has(n));
    if (free.length) {
      f.name = free[hash32(`${l.seed || 1}:admirer:${f.id}`) % free.length];
      taken.add(f.name);
    }
    f.gender = want;
    if (arch) f.tell = arch.tell;
    // 旧脸是按旧性别分的，清掉重挑，人物栏里不会出现「她的名字配他的脸」
    f.file = '';
  }
}

/** 本世局面初始化：幂等，只调 ensure，不调任何会回调自己的函数 */
export function initWorld(state) {
  const l = ensure(state);
  // 坐骑会老：每次进世界先结一次账，死了就死在这一刻，不留悬空栏位
  mountSettle(state);
  if (l.worldReady) {
    // 老存档也要有脸：缺图的补上、撞图的换开，新加进图库的立绘不会因为存档旧就缺席
    // 空 folk 与缺 folk 一样是坏档：不补人，接下来 folkTick 就没人可读写
    if (!Array.isArray(l.folk) || !l.folk.length) l.folk = makeFolk(l.seed || 1);
    for (const f of l.folk) if (!f.gender) f.gender = NAMES_F.includes(f.name) ? '女' : '男';
    normalizeDaoLv(l);
    normalizeAdmirer(l);
    syncFolkFaces(l);
    return l;
  }
  l.worldReady = 1;
  // 难度只在这一世的第一刻改一次寿元；中途换难度不会反复加减
  if (!l.diffApplied) {
    l.diffApplied = 1;
    l.span = Math.max(40, l.span + diffOf(state).span);
  }
  if (!l.seed) l.seed = (Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0;
  if (!Array.isArray(l.folk) || !l.folk.length) l.folk = makeFolk(l.seed);
  if (!Array.isArray(l.debts) || !l.debts.length) l.debts = makeDebts(l.folk, l.seed);
  if (!Array.isArray(l.clues)) l.clues = [];
  if (!Array.isArray(l.rumors)) l.rumors = [];
  if (l.jiaziOffset === undefined) l.jiaziOffset = Math.round(hr(l.seed, 7) * 4) - 2;
  if (!l.jiaziLog) l.jiaziLog = {};
  if (l.tickYear === undefined) l.tickYear = l.year;
  if (!l.mount) l.mount = null;
  if (!l.daoLv) l.daoLv = null;
  normalizeDaoLv(l);
  normalizeAdmirer(l);
  // 脸在性别归正之后再分：追慕者换了性别，不能还顶着旧性别的那张图
  syncFolkFaces(l);
  if (l.lastShuang === undefined) l.lastShuang = -99;
  refreshRumors(state);
  return l;
}

/* ---------------------------- 甲子潮汐 ---------------------------- */
/* 秘境每次进去都不一样：同一座山，路不会重样。
   名字按种子与进入次数生成——这一世第几次推门，决定了门后叫什么。 */
const REALM_NAMES = ['断桥', '石室', '雨廊', '枯井', '钟楼', '长阶', '铁门', '雪窖', '旧塔', '风穴', '空殿', '暗河', '悬台', '墓道', '雾井', '断梯'];
export function realmName(state) {
  const l = ensure(state);
  const n = l.realmVisits || 0;
  const seed = (l.seed || 1) + n * 37 + (l.year || 0);
  const a = REALM_NAMES[Math.floor(hr(seed, 3) * REALM_NAMES.length) % REALM_NAMES.length];
  const b = REALM_NAMES[Math.floor(hr(seed, 11) * REALM_NAMES.length) % REALM_NAMES.length];
  return a === b ? a : `${a}之${b}`;
}

export function jiaziInfo(state) {
  const l = initWorld(state);
  // 老存档（worldReady 已经设过的）跳过了 initWorld 里的补全，这里兜一次，
  // 否则 HUD 会算出 NaN，显示「潮汐 NaN 年后」
  if (!Number.isFinite(l.jiaziOffset)) l.jiaziOffset = Math.round(hr(l.seed || 1, 7) * 4) - 2;
  const base = JIAZI_FIRST + l.jiaziOffset;
  let n = 0;
  let openAt = base;
  while (openAt + JIAZI_WINDOW <= l.year) {
    n += 1;
    openAt = base + n * JIAZI;
  }
  const key = 'j' + openAt;
  return {
    open: l.year >= openAt && l.year < openAt + JIAZI_WINDOW,
    openAt,
    closeAt: openAt + JIAZI_WINDOW - 1,
    prevAt: openAt - JIAZI,
    cycle: n,
    entered: !!l.jiaziLog[key],
    taken: !!l.jiaziLog[key + '_taken'],
    known: !!l.jiaziKnown,
    year: l.year,
  };
}

export function knowJiazi(state) {
  const l = initWorld(state);
  spend(state, 1);
  l.jiaziKnown = 1;
  const base = JIAZI_FIRST + l.jiaziOffset;
  l.clues.unshift(`藏经阁旧历：这一轮潮汐开在 ${base} 岁，每六十年一回。`);
  log(state, 'deed', '你在藏经阁查到了甲子潮汐的确切年份。');
  return base;
}

export function enterJiazi(state, mode = 'go') {
  const l = initWorld(state);
  const info = jiaziInfo(state);
  if (!info.open || info.entered) return null;
  l.jiaziLog['j' + info.openAt] = 1;
  const tier = realmIndex(state);
  const r = REALMS[tier];

  if (mode === 'wait') {
    // 守门等：不花寿元，但门闭之前看清了潮汐的样子，留一点悟。
    l.wu += 1;
    const lines = [
      `这一轮甲子潮汐开了，你没进去。门开 ${JIAZI_WINDOW} 年就闭，你站在山脚下等了满五年。`,
      `闭门前一晚你看见了几个熟人。其中一个再也没出来。`,
    ];
    log(state, 'deed', `第 ${l.year} 年，你没进甲子潮汐。门闭的时候，你看清了潮汐的样子。悟 +1。`);
    return { realm: r, gifts: null, lines, tier, waited: true };
  }

  if (mode === 'barter') {
    // 用已有信物换一张丹方（pill×2）：信物多了在百宝阁只是打折，不如直接换成续命的丹
    if (!l.bag || (l.bag.tally || 0) < 1) return null;
    takeItem(state, 'tally', 1);
    addItem(state, 'pill', 2);
    const lines = [
      `你把自己带的那枚信物在潮汐入口摆了一下，门里传来一声回应。`,
      `出来时手里多了两颗丹。潮汐认得带信物的人。`,
    ];
    log(state, 'deed', `第 ${l.year} 年，你用一枚信物换了两颗丹。`);
    return { realm: r, gifts: { t: '丹', k: 'pill', n: 2 }, lines, tier, bartered: true };
  }

  // 默认 go：花寿元换本阶奖励
  spend(state, JIAZI_COST);
  const gifts = [
    { t: '药', k: 'herb', n: 2 },
    { t: '符', k: 'charm', n: 1 },
    { t: '玉', k: 'jade', n: 1 },
    { t: '信物', k: 'tally', n: 1 },
    { t: '丹', k: 'pill', n: 1 },
  ][tier];
  addItem(state, gifts.k, gifts.n);
  const lines = [
    `你随甲子潮汐进了后山，走到${r.tier}。出来时外面已过 ${JIAZI_COST} 年。`,
    `带出${gifts.t} ×${gifts.n}。${l.mount ? `${l.mount.name}认得旧路，五年窗里你还绕去了一处。` : '没有坐骑，五年窗只够走单程。'}`,
  ];
  const gone = l.folk.find((f) => f.state === '在山里' && f.age + JIAZI_COST >= f.span);
  if (gone) lines.push(`你出来才听说，${gone.name}没能等到这一轮闭门。`);
  log(state, 'deed', `第 ${l.year} 年，你从甲子潮汐的${r.tier}出来。${gifts.t} ×${gifts.n}。`);
  return { realm: r, gifts, lines, tier };
}

/* ---------------------------- 境界 / 突破 ---------------------------- */
function daoRankIndex(state) {
  const v = daoOf(state);
  let i = 0;
  for (let k = 0; k < RANKS.length; k += 1) if (v >= RANKS[k].at) i = k;
  return i;
}
export function realmIndex(state) {
  /* 只认破境。道行攒得再满，也只是"到了门口"——门得自己去敲。 */
  const l = ensure(state);
  return Math.min(RANKS.length - 1, Math.max(0, l.realm || 0));
}

/* ------------------------------- 修行路线 ------------------------------- */
export function wayOf(state) {
  const l = ensure(state);
  return l.way && WAYS[l.way] ? WAYS[l.way] : null;
}

export function wayPassiveOf(state) {
  return wayPassive(ensure(state));
}

/** 这一世这条路开到第几篇、下一篇什么时候开。面板只读这一个数。 */
export function wayProgressOf(state) {
  const l = ensure(state);
  if (!l.way || !WAYS[l.way]) {
    return { key: null, name: '', tier: 0, total: 3, next: '', nextMinRealm: null, nextRealm: '', opened: false };
  }
  const list = WAY_CARDS.filter((c) => c.way === l.way);
  const done = list.filter((c) => l.seen[c.id]).length;
  const next = list.find((c) => !l.seen[c.id]) || null;
  return {
    key: l.way,
    name: WAYS[l.way].name,
    tier: done,
    total: list.length,
    next: next ? next.title : '',
    nextMinRealm: next ? next.minRealm : null,
    nextRealm: next ? (REALMS[next.minRealm] || {}).name || '' : '',
    opened: true,
  };
}

/* 到境那一道的风险（小劫）：面板要写同一个数，所以只在这里算一次。
   at = 破之前那一境的下标，面板不传、breakthrough 传（它已经先把 realm 推进了一格） */
export function minorTribRisk(state, at = realmIndex(state)) {
  const l = ensure(state);
  return Math.min(0.45, (0.14 + at * 0.05 + Math.min(0.1, l.karma * 0.02)) * diffOf(state).risk);
}

/* I-03 破境试炼：一屏 3 选 1。
   稳破：基础 80/60/45/30%，失败损 1–2 年寿元，不降境界、不清空。
   以药助：消耗 1 颗丹，成功率 +15–20%（看丹的成色）。
   强行：成功率 +10%，失败损 3 年寿元并添 1 点心魔。
   三种都先花掉这一关的闭关年数（REALMS[next].cost）；失败只另损寿元/丹/心魔。 */
export const BREAK_BASE_RATES = [0.80, 0.60, 0.45, 0.30];
export const BREAK_MODE_ORDER = ['steady', 'pill', 'force'];
export const BREAK_MODES = {
  steady: { id: 'steady', name: '稳破', note: '按部就班，不借外物。' },
  pill: { id: 'pill', name: '以药助', note: '服一枚丹，借药力冲关。' },
  force: { id: 'force', name: '强行', note: '把心一横，硬撞过去。' },
};
const BREAK_PILL_BONUS = { 下品: 0.15, 中品: 0.16, 上品: 0.18, 极品: 0.20 };
const BREAK_PILL_NAMES = {
  p_huiqi: '回气丹', p_ninglu: '凝露丹', p_quhan: '祛寒丹', p_liaoshang: '疗伤丹', p_juling: '聚灵丹',
  p_xisui: '洗髓丹', p_pozhang: '破障丹', p_guyuan: '固元丹', p_ranxue: '燃血丹', p_jianyi: '剑意丹',
  p_xuming: '续命丹', p_pojing: '破境丹', p_yinlei: '引雷丹', p_dujie: '渡劫丹',
};

/** 破境这一关的心魔折扣：每点 −5%，最多 −20%。G-08 检定沿用同一口径。 */
export function breakDemonPenalty(state) {
  const l = ensure(state);
  return Math.min(0.20, Math.max(0, l.heartDemon || 0) * 0.05);
}

/** 「以药助」会消耗哪一颗丹、给多少成功率。和 consumePillForBreak 同一套选法。 */
export function breakPillOffer(state) {
  const l = ensure(state);
  let chosenId = null;
  let chosenTier = 0;
  for (const id of Object.keys(l.items || {})) {
    if (!id.startsWith('p_') || (l.items[id] || 0) <= 0) continue;
    const t = pillTierOf(id);
    if (t > chosenTier) { chosenTier = t; chosenId = id; }
  }
  const hasBag = (l.bag && l.bag.pill) > 0;
  const hasGeneric = (l.items && l.items.pill) > 0;
  if (!chosenId && !hasBag && !hasGeneric) return null;
  const q = (chosenId && l.itemQ && l.itemQ[chosenId]) || l.pillGrade || '中品';
  const bonus = chosenId === 'p_pojing' ? 0.20 : (BREAK_PILL_BONUS[q] || 0.16);
  return {
    id: chosenId || 'pill',
    name: chosenId ? (BREAK_PILL_NAMES[chosenId] || '丹') : '无名丹',
    quality: q,
    bonus,
  };
}

function consumePillForBreak(state) {
  const l = ensure(state);
  let chosenId = null;
  let chosenTier = 0;
  for (const id of Object.keys(l.items || {})) {
    if (!id.startsWith('p_') || (l.items[id] || 0) <= 0) continue;
    const t = pillTierOf(id);
    if (t > chosenTier) { chosenTier = t; chosenId = id; }
  }
  if (chosenId) {
    l.items[chosenId] -= 1;
    if (l.items[chosenId] <= 0) delete l.items[chosenId];
    return chosenId;
  }
  if ((l.bag.pill || 0) > 0) { l.bag.pill -= 1; return 'pill'; }
  if ((l.items.pill || 0) > 0) {
    l.items.pill -= 1;
    if (l.items.pill <= 0) delete l.items.pill;
    return 'pill';
  }
  return null;
}

/** 破境的前置条件：顶境 / 道行 / 大比 / 渡劫 / 余寿。UI 与 breakthrough 共用这一处。 */
export function breakGate(state) {
  const l = initWorld(state);
  const cur = realmIndex(state);
  if (cur >= REALMS.length - 1) return { ok: false, code: 'top', line: '已至顶境。再往上，没有路了。' };
  const next = REALMS[cur + 1];
  if (daoOf(state) < (next.dao || 0)) {
    return { ok: false, code: 'dao', line: `根基还差得远。道行不到 ${next.dao}，${next.name}这一关闭不开。` };
  }
  if (next.name === '金丹' && !(l.dsl.done >= 1)) {
    return {
      ok: false, code: 'dsl',
      line: '宗门不肯替你递这一关的帖子。金丹之前要先上过一次大比的台——执事房认的不是道行，是你站过台。',
    };
  }
  if (next.name === '元婴' && !(state.tribulation && state.tribulation.ok)) {
    // 雷落过一次却没应：只要还有余寿、也没用过那次机会，台还肯再开一次。
    // 用过之后才是真的「此生不开」——失败可以恢复，但不能无限重来。
    if (state.tribulation && !l.flags.tribRetryUsed) {
      return yearsLeft(state) >= 20
        ? { ok: false, code: 'trib', line: '那道雷落过一次，没应。台上还有一块焦黑的地方——回渡劫台，再站一次。' }
        : { ok: false, code: 'trib', line: '那道雷落过一次，没应。台上还肯再开，可你剩下的年头，不够再站一次了。' };
    }
    if (state.tribulation) {
      return { ok: false, code: 'trib', line: '那道雷已经落过两次，都没应。渡劫台不会有人再问你第二遍——元婴这一关，此生不开。' };
    }
    return { ok: false, code: 'trib', line: '金丹的顶不在洞里。先去渡劫台站一次——那道雷不应，元婴出不来。' };
  }
  if (yearsLeft(state) <= next.cost) return { ok: false, code: 'years', line: '余寿不够闭这一关。' };
  return { ok: true, cur, next, cost: next.cost, left: yearsLeft(state) };
}

/** 某个境界、某种破境法的真实成功率（0..1）。心魔、药力、强行都从这里走。 */
export function breakSuccessRate(state, at = realmIndex(state), modeId = 'steady') {
  const base = BREAK_BASE_RATES[Math.min(BREAK_BASE_RATES.length - 1, Math.max(0, at))] ?? 0.30;
  let bonus = 0;
  if (modeId === 'pill') {
    const offer = breakPillOffer(state);
    bonus = offer ? offer.bonus : 0;
  } else if (modeId === 'force') {
    bonus = 0.10;
  }
  const p = base + bonus - breakDemonPenalty(state);
  return Math.max(0.05, Math.min(0.97, Math.round(p * 1000) / 1000));
}

/** 一屏三选一的数据：成功率、失败代价、是否可用。UI 与测试都读这一份。 */
export function breakTrialOptions(state) {
  const l = ensure(state);
  const cur = realmIndex(state);
  const next = REALMS[cur + 1];
  if (!next) return [];
  const base = BREAK_BASE_RATES[Math.min(BREAK_BASE_RATES.length - 1, cur)] ?? 0.30;
  const offer = breakPillOffer(state);
  // 失败代价照牌面写死：稳破 1–2 年、以药助 1 年、强行 3 年 + 心魔 1。
  const steadyLoss = cur < 2 ? 1 : 2;
  const pillLoss = 1;
  const forceLoss = 3;
  const rate = (bonus) => Math.max(0.05, Math.min(0.97, Math.round((base + bonus - breakDemonPenalty(state)) * 1000) / 1000));
  const demonNow = Math.max(0, l.heartDemon || 0);
  return [
    {
      id: 'steady', name: BREAK_MODES.steady.name, note: BREAK_MODES.steady.note,
      success: rate(0), base, bonus: 0, available: true,
      costYears: next.cost, failLoss: steadyLoss, failDemon: 0,
      failText: `失败损 ${steadyLoss} 年寿元，不降境界、不清空`,
      effectText: `基础 ${Math.round(base * 100)}%${demonNow ? ` · 心魔 −${Math.round(breakDemonPenalty(state) * 100)}%` : ''}`,
    },
    {
      id: 'pill', name: BREAK_MODES.pill.name,
      note: offer ? `服${offer.quality}${offer.name}，借药力冲关。` : '身上没有丹，借不到药力。',
      success: rate(offer ? offer.bonus : 0), base, bonus: offer ? offer.bonus : 0, available: !!offer,
      pill: offer, costYears: next.cost, failLoss: pillLoss, failDemon: 0,
      failText: offer ? `失败损 ${pillLoss} 年寿元，丹已服下` : '需要一颗丹',
      effectText: offer ? `药力 +${Math.round(offer.bonus * 100)}%${demonNow ? ` · 心魔 −${Math.round(breakDemonPenalty(state) * 100)}%` : ''}` : '无丹可用',
    },
    {
      id: 'force', name: BREAK_MODES.force.name, note: BREAK_MODES.force.note,
      success: rate(0.10), base, bonus: 0.10, available: true,
      costYears: next.cost, failLoss: forceLoss, failDemon: 1,
      failText: `失败损 ${forceLoss} 年寿元，心魔 +1`,
      effectText: `强行 +10%${demonNow ? ` · 心魔 −${Math.round(breakDemonPenalty(state) * 100)}%` : ''}`,
    },
  ];
}

/** 某一种破境法的完整信息（含前置条件与三选一表），面板与测试共用。 */
export function breakTrialInfo(state, modeId = 'steady') {
  const l = ensure(state);
  const mode = BREAK_MODES[modeId];
  if (!mode) return { ok: false, code: 'mode', line: '没有这一种破境法。' };
  const gate = breakGate(state);
  const options = breakTrialOptions(state);
  const option = options.find((o) => o.id === modeId) || null;
  if (!gate.ok) return { ...gate, mode: modeId, modeName: mode.name, options, heartDemon: l.heartDemon || 0 };
  if (!option || !option.available) {
    return {
      ok: false, code: modeId === 'pill' ? 'no_pill' : 'mode',
      line: modeId === 'pill' ? '身上没有丹，这一路走不通。' : '这一路眼下走不通。',
      mode: modeId, modeName: mode.name, options, heartDemon: l.heartDemon || 0, ...gate,
    };
  }
  return {
    ...gate, ok: true, mode: modeId, modeName: mode.name, option, options,
    heartDemon: l.heartDemon || 0,
    successPct: Math.round(option.success * 100),
    failPct: 100 - Math.round(option.success * 100),
  };
}

/* 破境失败率：保留旧导出给底栏指引用，口径与「稳破」同一式。 */
export function breakRisk(state, at = realmIndex(state)) {
  const next = REALMS[at + 1];
  if (!next) return 0;
  return Math.max(0, Math.min(1, 1 - breakSuccessRate(state, at, 'steady')));
}

export function breakthrough(state, modeId = 'steady') {
  const l = initWorld(state);
  const info = breakTrialInfo(state, modeId);
  if (!info.ok) return { ok: false, code: info.code, mode: modeId, line: info.line || '这一关闭不开。' };
  const { cur, next, option } = info;
  const before = {
    realm: cur, rank: RANKS[cur].name, span: l.span,
    heartDemon: l.heartDemon || 0, year: l.year,
  };
  // 以药助：先把丹服下（无论成败都消耗）
  let pillUsed = null;
  if (modeId === 'pill') {
    const offer = breakPillOffer(state);
    const used = consumePillForBreak(state);
    if (!used) return { ok: false, code: 'no_pill', mode: modeId, line: '身上没有丹，这一路走不通。' };
    pillUsed = offer || { id: used, name: '丹', quality: '中品', bonus: 0.16 };
  }
  spend(state, next.cost, true); // 闭关本身就是按修行年数计价，不叠光阴倍率
  const success = breakSuccessRate(state, cur, modeId);
  if (Math.random() >= success) {
    const lossYears = option.failLoss;
    const demonGain = option.failDemon || 0;
    l.span = Math.max(l.year + 1, (l.span || 80) - lossYears);
    if (demonGain) l.heartDemon = Math.min(9, (l.heartDemon || 0) + demonGain);
    const bits = [`折了 ${lossYears} 年寿元`];
    if (demonGain) bits.push(`心魔 +${demonGain}`);
    if (pillUsed) bits.push(`服了${pillUsed.quality}${pillUsed.name}`);
    log(state, 'omen', `第 ${l.year} 年，破境未成（${info.modeName}）。${bits.join('，')}。境界仍是${before.rank}。`);
    const line = modeId === 'force'
      ? `你硬撞上去，经脉里像有人拽了一把。这一关没开，折了 ${lossYears} 年寿元，心魔添了 ${demonGain} 点。境界仍是${before.rank}，还能再来。`
      : modeId === 'pill'
        ? `药力散得太快。这一关没开，折了 ${lossYears} 年寿元，${pillUsed ? `${pillUsed.quality}${pillUsed.name}已经服下` : '丹已经没了'}。境界仍是${before.rank}，还能再来。`
        : `差了一步。这一关没开，折了 ${lossYears} 年寿元。境界仍是${before.rank}，没有跌落，也没有清空，还能再来。`;
    return {
      ok: false, mode: modeId, modeName: info.modeName, code: 'failed', line,
      lossYears, heartDemonGain: demonGain, pillUsed,
      realm: RANKS[before.realm], realmName: before.rank,
      spanBefore: before.span, spanAfter: l.span,
      heartDemon: l.heartDemon || 0,
      successPct: Math.round(success * 100),
      canRetry: breakGate(state).ok,
    };
  }
  l.realm = cur + 1;
  l.realmAt = l.year; // 破境这一年，路线的新一层卡池开张
  if (!l.flags.fhBreakAt) l.flags.fhBreakAt = l.year;
  // 到境必须渡小劫：不是台上那一道雷，它只问「这副身子装不装得下这一境的寿元」。
  // 过了拿全额；不过则境界照旧，寿元只长到区间中点——面板上那句文案就是这么来的。
  const half = Math.round((REALMS[cur].span + next.span) / 2);
  const jie = Math.random() >= minorTribRisk(state, cur);
  l.span = Math.max(l.span, jie ? next.span : half);
  log(state, jie ? 'deed' : 'omen',
    `第 ${l.year} 年，你以${info.modeName}破入${next.name}，${jie ? '' : '小劫只挨了一半，'}寿元延至 ${l.span}。`);
  return {
    ok: true, mode: modeId, modeName: info.modeName, realm: next, jie, pillUsed,
    realmName: next.name, rankBefore: before.rank, rankAfter: next.name,
    spanBefore: before.span, spanAfter: l.span, heartDemon: l.heartDemon || 0,
    successPct: Math.round(success * 100),
    line: jie
      ? `破入${next.name}。${next.note}`
      : `破入${next.name}。可那道小劫你只挨了一半——寿元只长到 ${l.span}，没有 ${next.span}。`,
  };
}


/* ============================== I-04 心魔三问 ==============================
 * 破境前 / 大限前 / 离山前各问一次，一屏三选一，可跳过，不阻塞主流程。
 * 每题从 12 组里随机挑一组，问题必须咬住这一世的具体事（谁死了、欠了谁、哪年没回家），
 * 不写抽象道德题。选项写明代价与收益：答对心魔 −1 但有折损；答错心魔 +1 或折损；
 * 另一答用别的代价换别的收益。每次最多减 1 点，不设一键清零。
 * 惩罚沿用 I-03：每点心魔使破境成算 −5%（封顶 −20%，见 breakDemonPenalty）。
 */
export const HEART_POINTS = ['break', 'death', 'leave'];
export const HEART_POINT_NAMES = { break: '破境前', death: '大限前', leave: '离山前' };

function heartLossDelta(point, n = 1) {
  return point === 'death' ? { wu: -n } : { span: -n };
}
function heartLossLabel(point, n = 1) {
  return point === 'death' ? `悟 −${n}` : `折 ${n} 年`;
}
export function heartDeltaText(delta) {
  const d = delta || {};
  const out = [];
  if (d.heartDemon) out.push(`心魔 ${d.heartDemon > 0 ? '+' : ''}${d.heartDemon}`);
  if (d.karma) out.push(`业 ${d.karma > 0 ? '+' : ''}${d.karma}`);
  if (d.wu) out.push(`悟 ${d.wu > 0 ? '+' : ''}${d.wu}`);
  if (d.lingshi) out.push(`灵石 ${d.lingshi > 0 ? '+' : ''}${d.lingshi}`);
  if (d.span) out.push(d.span < 0 ? `折 ${-d.span} 年` : `寿元 +${d.span} 年`);
  return out.join(' · ');
}
function hqOpt(id, t, res, verdict, delta, gain, cost) {
  return {
    id, t, res, verdict, delta, gain, cost,
    effectText: [gain, cost].filter(Boolean).join(' · ') || heartDeltaText(delta),
  };
}
function hqRight(point, t, res, extra = {}) {
  const delta = { heartDemon: -1, ...heartLossDelta(point, 1), ...extra };
  const gainBits = ['心魔 −1'];
  if ((extra.karma || 0) < 0) gainBits.push(`业 ${extra.karma}`);
  if ((extra.wu || 0) > 0) gainBits.push(`悟 +${extra.wu}`);
  const costBits = [heartLossLabel(point, 1)];
  if ((extra.lingshi || 0) < 0) costBits.push(`灵石 ${extra.lingshi}`);
  if ((extra.karma || 0) > 0) costBits.push(`业 +${extra.karma}`);
  if ((extra.wu || 0) < 0) costBits.push(`悟 ${extra.wu}`);
  return hqOpt('a', t, res, 'right', delta, gainBits.join(' · '), costBits.join(' · '));
}
function hqWrong(point, t, res, mode = 'demon') {
  if (mode === 'loss') {
    const delta = { ...heartLossDelta(point, 1), karma: 1 };
    return hqOpt('b', t, res, 'wrong', delta, '心魔不变', `${heartLossLabel(point, 1)} · 业 +1`);
  }
  return hqOpt('b', t, res, 'wrong', { heartDemon: 1 }, '不折寿', '心魔 +1');
}
function hqOther(t, res, delta, gain, cost) {
  return hqOpt('c', t, res, 'other', delta, gain, cost);
}

function heartAnchors(state, l) {
  const gone = [];
  const pushGone = (id, name, year, how, dead) => {
    if (!name || gone.some((x) => x.id === id)) return;
    gone.push({
      id, name, how, dead: !!dead,
      year: Math.max(START_YEAR, Math.round(Number(year) || l.year)),
    });
  };
  if (l.world && typeof l.world === 'object') {
    if (l.world.laozu_dead) pushGone('laozu', (NPCS.laozu || {}).name || '守台老人', 49, '死了', true);
    if (l.world.zhao_leave) pushGone('zhao', (NPCS.zhao || {}).name || '赵阈', 33, '下山了', false);
    if (l.world.chen_new) pushGone('chen', (NPCS.chen || {}).name || '陈执事', 41, '离山了', false);
  }
  if (l.rival && l.rival.dead) {
    pushGone(RIVAL_ID, l.rival.name || RIVAL_DEF.name || '周砚', l.rival.leftYear > 0 ? l.rival.leftYear : l.year, '死了', true);
  }
  for (const f of (Array.isArray(l.folk) ? l.folk : [])) {
    if (f && f.state === '离山') {
      const nm = f.name || (NPCS[f.id] || {}).name || '同行的人';
      const yr = Number(f.leftYear || f.leaveYear || f.leftAt) || l.year;
      pushGone(f.id, nm, yr, '离山了', false);
    }
  }
  for (const c of (Array.isArray(l.chronicle) ? l.chronicle : [])) {
    if (!c || !c.npc || !NPCS[c.npc] || gone.some((x) => x.id === c.npc)) continue;
    const t = String(c.text || '');
    if (/死了|不在了|走了|下山了/.test(t)) {
      const dead = /死了|不在了/.test(t);
      pushGone(c.npc, NPCS[c.npc].name, c.year, dead ? '死了' : '下山了', dead);
    }
  }
  gone.sort((a, b) => b.year - a.year);

  let ledger = null;
  const rows = Array.isArray(l.ledger) ? l.ledger.slice() : [];
  if (rows.length) {
    rows.sort((a, b) => ((a.due || 0) - (b.due || 0)) || ((a.opened || 0) - (b.opened || 0)));
    const r = rows[0] || {};
    const kd = LEDGER_KINDS[r.kind] || LEDGER_KINDS.favor;
    ledger = {
      id: r.id || '', name: r.name || '那个人', note: r.note || '那件事',
      amount: Math.max(1, Math.round(Number(r.amount) || 1)),
      due: Math.round(Number(r.due) || l.year),
      opened: Math.round(Number(r.opened) || l.year),
      kind: r.kind || 'favor', kindName: kd.name || '约',
    };
  }
  let lost = null;
  const lostMap = l.ledgerLost && typeof l.ledgerLost === 'object' ? l.ledgerLost : {};
  const lostEntries = Object.entries(lostMap).filter(([, v]) => v && typeof v === 'object' && !Array.isArray(v));
  if (lostEntries.length) {
    lostEntries.sort((a, b) => (Number(b[1].year) || 0) - (Number(a[1].year) || 0));
    const [id, v] = lostEntries[0];
    const kd = LEDGER_KINDS[v.kind] || LEDGER_KINDS.favor;
    lost = {
      id, name: v.name || '那个人', note: v.note || '没来得及清',
      why: v.why || 'lapsed', year: Math.round(Number(v.year) || l.year),
      kindName: kd.name || '账',
    };
  }

  const flags = l.flags || {};
  const homeLine = (Array.isArray(l.chronicle) ? l.chronicle : []).slice().reverse()
    .find((c) => c && /家里来信|下山两年|办了亲事|送了爹/.test(String(c.text || '')));
  let home;
  if (Number(flags.q2_home_return) > 0) {
    const y = Math.round(Number(flags.q2_home_return));
    home = { kind: 'return', year: homeLine && homeLine.year ? homeLine.year : y, text: homeLine ? homeLine.text : `第 ${y} 年，你下山回去过一趟。` };
  } else if (Number(flags.q2_home_money) > 0) {
    const y = Math.round(Number(flags.q2_home_money));
    home = { kind: 'money', year: homeLine && homeLine.year ? homeLine.year : y, text: homeLine ? homeLine.text : `第 ${y} 年，家里来信，你寄了灵石回去，人没回。` };
  } else if (flags.q2_home_ignore) {
    home = { kind: 'ignore', year: homeLine && homeLine.year ? homeLine.year : 22, text: homeLine ? homeLine.text : '第 22 年，家里来信，你压在箱底，没有回。' };
  } else {
    home = { kind: 'never', year: START_YEAR, text: `第 ${START_YEAR} 年你上的山，到第 ${l.year} 年，中间没回去过。` };
  }

  let mind = null;
  for (const m of (Array.isArray(l.mind) ? l.mind : [])) {
    if (!m || !m.id) continue;
    if (l.mindDone && l.mindDone[m.id]) continue;
    if (l.mindLost && l.mindLost[m.id]) continue;
    const def = mindDef(m.id) || {};
    let who = '自己';
    try { who = mindWho(state, m).name || '自己'; } catch { /* ignore */ }
    mind = {
      id: m.id, title: def.title || m.id, who,
      got: Math.round(Number(m.got) || START_YEAR),
      due: Math.round(Number(m.due) || l.year),
    };
    break;
  }

  const rival = l.rival ? {
    name: l.rival.name || '周砚',
    dead: !!l.rival.dead,
    year: Math.round(Number(l.rival.leftYear) || l.year),
    age: Math.round(Number(l.rival.age) || l.year),
    wins: Math.round(Number(l.rival.wins) || 0),
  } : null;

  const disciple = l.disciple ? {
    name: l.disciple.name || '徒弟',
    at: Math.round(Number(l.disciple.at) || l.year),
    alive: l.disciple.alive !== false,
    stage: (Array.isArray(l.disciple.stageNames) && l.disciple.stageNames[Math.max(0, Math.min(l.disciple.stageNames.length - 1, Number(l.disciple.stage) || 0))]) || '还在练',
  } : null;

  const breakFailLine = (Array.isArray(l.chronicle) ? l.chronicle : []).slice().reverse()
    .find((c) => c && /破境未成/.test(String(c.text || '')));
  const evilLine = (Array.isArray(l.chronicle) ? l.chronicle : []).slice().reverse()
    .find((c) => c && c.kind === 'evil');
  const secludeLine = (Array.isArray(l.chronicle) ? l.chronicle : []).slice().reverse()
    .find((c) => c && /你闭了\s*\d+\s*年关/.test(String(c.text || '')));

  let loan = null;
  if (l.loan && typeof l.loan === 'object') {
    const f = (Array.isArray(l.folk) ? l.folk : []).find((x) => x && x.id === l.loan.folk);
    const due = Math.round(Number(l.loan.due) || l.year);
    loan = { name: (f && f.name) || '同门', due, year: Math.max(START_YEAR, due - 3) };
  }

  return {
    gone, ledger, lost, home, mind, rival, disciple,
    breakFailLine: breakFailLine || null,
    evilLine: evilLine || null,
    secludeLine: secludeLine || null,
    loan,
    lingshi: Math.max(0, Math.round(Number(l.lingshi) || 0)),
    pills: Math.max(0, Math.round(Number(l.bag && l.bag.pill) || 0)),
  };
}

function hqGone(l, a, point) {
  const g = a.gone[0];
  if (!g) return null;
  return {
    qid: 'gone_sendoff',
    q: `第 ${g.year} 年，${g.name}${g.how}。那年你在山上，没去送。`,
    from: `命簿 · ${g.name} · 第 ${g.year} 年`,
    opts: [
      hqRight(point, '认。是我没去。', '你把那年山道上的事想了一遍。'),
      hqWrong(point, '不认。人都不在了。', '你把这句话咽回去。'),
      hqOther(`去他${g.dead ? '坟前' : '走的方向'}补一趟。`, '你去了，站到天黑才回来。', { karma: -1, ...heartLossDelta(point, 1) }, '业 −1', heartLossLabel(point, 1)),
    ],
  };
}
function hqGoneWords(l, a, point) {
  const g = a.gone[0];
  if (!g) return null;
  const line = (Array.isArray(l.chronicle) ? l.chronicle : []).slice().reverse()
    .find((c) => c && c.npc === g.id);
  if (!line) return null;
  const txt = String(line.text || '').replace(/^[^：:]{1,6}[：:]/, '').replace(/[。！？]$/, '').slice(0, 48);
  return {
    qid: 'gone_words',
    q: `第 ${line.year} 年，${g.name}留下过一句「${txt}」。你当时没接话。`,
    from: `命簿 · ${g.name} · 第 ${line.year} 年`,
    opts: [
      hqRight(point, '认。那句话我记着。', '你把那句话又听了一遍。'),
      hqWrong(point, '不认。记不清了。', '你把话头掐断。'),
      hqOther('把这句话抄进账里。', '你抄了一遍，墨迹压得很重。', { karma: -1, ...heartLossDelta(point, 1) }, '业 −1', heartLossLabel(point, 1)),
    ],
  };
}
function hqLedger(l, a, point) {
  const r = a.ledger;
  if (!r) return null;
  return {
    qid: 'ledger_due',
    q: `第 ${r.due} 年，${r.name}那笔${r.kindName}到期：${r.note}${r.amount > 1 ? `（${r.amount} 条）` : ''}。`,
    from: `因果账 · 第 ${r.opened} 年记下 · ${r.kindName}`,
    opts: [
      hqRight(point, '认。我去清。', '你把这笔账翻出来，记回心里。'),
      hqWrong(point, '推掉。', '账还在，只是你不再看它。'),
      a.lingshi >= 4
        ? hqOther('拿四枚灵石先抵着。', '你把灵石数出去，账上划掉一小截。', { lingshi: -4, karma: -1 }, '业 −1', '灵石 −4')
        : hqOther('先记着，往后还。', '你把账折了一角，放回原处。', { karma: -1, ...heartLossDelta(point, 1) }, '业 −1', heartLossLabel(point, 1)),
    ],
  };
}
function hqLedgerLost(l, a, point) {
  const r = a.lost;
  if (!r) return null;
  const how = r.why === 'shelved' ? '搁下了' : r.why === 'refused' ? '被你推掉了' : '散了';
  return {
    qid: 'ledger_lost',
    q: `第 ${r.year} 年，${r.name}那笔${r.kindName}${how}：${r.note}。`,
    from: `因果账 · 第 ${r.year} 年 · ${r.kindName}`,
    opts: [
      hqRight(point, '认。是我没清。', '你把这笔旧账重新记了一遍。'),
      hqWrong(point, '不认。账已经散了。', '你说完，心里松了一下，又沉回去。', 'loss'),
      hqOther('把名字记下来，往后不再欠。', '你记下名字，把纸压在桌角。', { karma: -1, ...heartLossDelta(point, 1) }, '业 −1', heartLossLabel(point, 1)),
    ],
  };
}
function hqHome(l, a, point) {
  const h = a.home;
  if (!h) return null;
  let q;
  if (h.kind === 'return') q = `第 ${h.year} 年你回去过一趟。之后到第 ${l.year} 年，你没再回去。`;
  else if (h.kind === 'money') q = `第 ${h.year} 年家里来信，你寄了灵石回去，人没回去。到第 ${l.year} 年，没再回去。`;
  else if (h.kind === 'ignore') q = `第 ${h.year} 年家里来信，你压在箱底。到第 ${l.year} 年，没回去。`;
  else q = `第 ${START_YEAR} 年你上的山。到第 ${l.year} 年，中间没回去过。`;
  return {
    qid: 'home_year',
    q,
    from: `命簿 · ${h.text}`,
    opts: [
      hqRight(point, '认。是没回。', '你把年份在心里念了一遍。'),
      hqWrong(point, '家里也没再来信。', '你把话头掐断。'),
      a.lingshi >= 3
        ? hqOther('托人捎三枚灵石回去。', '灵石托人带下山，回信要等明年。', { lingshi: -3, karma: -1 }, '业 −1', '灵石 −3')
        : hqOther('托人捎封信回去。', '信送到山下，回信要等明年。', { karma: -1, ...heartLossDelta(point, 1) }, '业 −1', heartLossLabel(point, 1)),
    ],
  };
}
function hqMind(l, a, point) {
  const m = a.mind;
  if (!m) return null;
  return {
    qid: 'mind_promise',
    q: `第 ${m.got} 年你应下「${m.title}」，${m.who}记着。说好第 ${m.due} 年，今年第 ${l.year} 年。`,
    from: `心事 · ${m.title} · ${m.who}`,
    opts: [
      hqRight(point, '认。我去办。', '你把这件事重新写进今年的日程。'),
      hqWrong(point, '不认。做不成了。', '你把它从心上挪开，手却停在半空。'),
      hqOther('把它记进账里，往后每年看一眼。', '你在账上添了一行，墨迹没干。', { karma: -1, ...heartLossDelta(point, 1) }, '业 −1', heartLossLabel(point, 1)),
    ],
  };
}
function hqRival(l, a, point) {
  const r = a.rival;
  if (!r) return null;
  const q = r.dead
    ? `第 ${r.year} 年，${r.name}死了。你们同年进山，他赢过 ${r.wins} 场。`
    : `第 ${START_YEAR} 年你和${r.name}同年进山。今年他 ${r.age} 岁，你 ${l.year} 岁。`;
  return {
    qid: 'rival_year',
    q,
    from: `命簿 · ${r.name} · 第 ${START_YEAR} 年同上山`,
    opts: [
      hqRight(point, '认。我记着他。', '你想起他站在广场边的样子。'),
      hqWrong(point, '不认。各走各的。', '你把名字从心里划掉。'),
      hqOther(`去他${r.dead ? '坟前' : '屋前'}站一会儿。`, '你站了一会儿，没敲门。', { karma: -1, ...heartLossDelta(point, 1) }, '业 −1', heartLossLabel(point, 1)),
    ],
  };
}
function hqBreakFail(l, a, point) {
  const line = a.breakFailLine;
  if (!line && !(l.heartDemon > 0)) return null;
  const q = line
    ? `第 ${line.year} 年，${line.text}`
    : `你身上攒着 ${l.heartDemon} 点心魔，最早是强行破境失败留下的。`;
  return {
    qid: 'break_fail',
    q,
    from: line ? `命簿 · 第 ${line.year} 年 · 破境未成` : `心魔 · ${l.heartDemon} 点`,
    opts: [
      hqRight(point, '认那次贪快。', '你把那一次闭关重新想了一遍。'),
      hqWrong(point, '怪运气。', '你把这口气咽下去，心口更闷。', 'loss'),
      point === 'death'
        ? hqOther('把失败记下来，往后不硬闯。', '你在账上添了一行，提醒下一次。', { karma: -1, ...heartLossDelta(point, 1) }, '业 −1', heartLossLabel(point, 1))
        : hqOther('把失败记下来，往后不硬闯。', '你在账上添了一行，提醒下一次。', { wu: 1, span: -1 }, '悟 +1', '折 1 年'),
    ],
  };
}
function hqDisciple(l, a, point) {
  const d = a.disciple;
  if (!d) return null;
  const q = `第 ${d.at} 年，${d.name}磕头叫你师父。${d.alive ? `如今他在山上，${d.stage}` : '他后来不在了'}。`;
  return {
    qid: 'disciple',
    q,
    from: `命簿 · ${d.name} · 第 ${d.at} 年`,
    opts: [
      hqRight(point, '认这个师父。', '你想起他磕头那天的样子。'),
      hqWrong(point, '不认。', '你把这件事放到一边。'),
      hqOther('去看看他。', '你走到他院门口，站了一会儿。', { karma: -1, ...heartLossDelta(point, 1) }, '业 −1', heartLossLabel(point, 1)),
    ],
  };
}
function hqEvil(l, a, point) {
  const line = a.evilLine;
  if (!line && !(l.karma > 0)) return null;
  const q = line
    ? `第 ${line.year} 年，命簿上记着：${line.text}`
    : `你身上背着 ${l.karma} 分业，最早那笔没写明年份。`;
  return {
    qid: 'evil_deed',
    q,
    from: line ? `命簿 · 第 ${line.year} 年 · 业` : `业力 · ${l.karma} 分`,
    opts: [
      hqRight(point, '认。是我做的。', '你把这笔业重新认了一遍。', { karma: -1 }),
      hqWrong(point, '不认。', '你转过身，账还在原处。', 'loss'),
      hqOther('去把这事补上。', '你记下要补的事，准备出门。', { karma: -1, ...heartLossDelta(point, 1) }, '业 −1', heartLossLabel(point, 1)),
    ],
  };
}
function hqSeclude(l, a, point) {
  const line = a.secludeLine;
  const n = Math.max(0, Math.round(Number(l.secludeCount) || 0));
  if (!line && !n) return null;
  const q = line
    ? `第 ${line.year} 年，${line.text}`
    : `这一世你闭了 ${n} 次关，最长那次没写明年份。`;
  return {
    qid: 'seclude_years',
    q,
    from: line ? `命簿 · 第 ${line.year} 年 · 闭关` : `闭关 · ${n} 次`,
    opts: [
      hqRight(point, '认。我把年头押在洞里了。', '你数了数洞里那些年。'),
      hqWrong(point, '不认。', '你把这笔数拨到一边。'),
      hqOther('往后每年出来走走。', '你在账上记下这句话。', { karma: -1, ...heartLossDelta(point, 1) }, '业 −1', heartLossLabel(point, 1)),
    ],
  };
}
function hqLoanWealth(l, a, point) {
  if (a.loan) {
    return {
      qid: 'loan_ten',
      q: `第 ${a.loan.year} 年，你借给${a.loan.name}十枚灵石，说好第 ${a.loan.due} 年还。`,
      from: `命簿 · 借十枚 · 第 ${a.loan.year} 年`,
      opts: [
        hqRight(point, '认这笔数。', '你把那十枚灵石数了一遍。'),
        hqWrong(point, '不去算它。', '你把这笔数推到年后。'),
        hqOther('托人问一句。', '话带下山，回音要等明年。', { karma: -1, ...heartLossDelta(point, 1) }, '业 −1', heartLossLabel(point, 1)),
      ],
    };
  }
  return {
    qid: 'bag_count',
    q: `到第 ${l.year} 年，你袋里有 ${a.lingshi} 枚灵石、${a.pills} 颗丹。`,
    from: `袋子 · 第 ${l.year} 年`,
    opts: [
      hqRight(point, '认这笔数。', '你把袋子里的东西又数了一遍。'),
      hqWrong(point, '不去算它。', '你把袋口扎紧，没再看。'),
      a.lingshi >= 4
        ? hqOther('拿四枚灵石出来抵旧账。', '灵石数出去，袋底轻了一截。', { lingshi: -4, karma: -1 }, '业 −1', '灵石 −4')
        : hqOther('把旧账记下来。', '你在账上添了一行。', { karma: -1, ...heartLossDelta(point, 1) }, '业 −1', heartLossLabel(point, 1)),
    ],
  };
}

const HEART_Q_BANK = [
  hqGone, hqGoneWords, hqLedger, hqLedgerLost, hqHome, hqMind,
  hqRival, hqBreakFail, hqDisciple, hqEvil, hqSeclude, hqLoanWealth,
];

function heartUsedQids(l) {
  const used = new Set();
  for (const map of [l.heartDemonQ.done, l.heartDemonQ.skipped]) {
    for (const v of Object.values(map || {})) if (v && v.qid) used.add(v.qid);
  }
  for (const h of (l.heartDemonQ.history || [])) if (h && h.qid) used.add(h.qid);
  return used;
}
function heartPickIndex(l, point, n) {
  const base = (Number(l.seed) || 0) ^ ((Number(l.bornAt) || 0) & 0x7fffffff) ^ ((Number(l.year) || 0) * 131);
  const p = point === 'break' ? 3 : point === 'death' ? 5 : 7;
  let x = (base + p * 17 + Object.keys(l.heartDemonQ.done || {}).length * 11) >>> 0;
  x = (x * 1664525 + 1013904223) >>> 0;
  return n > 0 ? x % n : 0;
}

/** 某个落点当前要问的心魔问题；答过或跳过则返回 null。 */
export function heartDemonQuestion(state, point) {
  const l = ensure(state);
  if (!HEART_POINTS.includes(point)) return null;
  const q = l.heartDemonQ;
  if (q.done[point] || q.skipped[point]) return null;
  const anchors = heartAnchors(state, l);
  const used = heartUsedQids(l);
  const pool = [];
  for (const build of HEART_Q_BANK) {
    let item = null;
    try { item = build(l, anchors, point); } catch (err) { item = null; }
    if (!item || !item.qid || used.has(item.qid)) continue;
    if (!Array.isArray(item.opts) || item.opts.length !== 3) continue;
    const hasRight = item.opts.some((o) => o.verdict === 'right' && o.delta && o.delta.heartDemon === -1);
    const hasWrong = item.opts.some((o) => o.verdict === 'wrong' && o.delta && (
      (o.delta.heartDemon || 0) > 0 || (o.delta.span || 0) < 0 || (o.delta.wu || 0) < 0 || (o.delta.karma || 0) > 0
    ));
    if (!hasRight || !hasWrong) continue;
    pool.push(item);
  }
  if (!pool.length) return null;
  const item = pool[heartPickIndex(l, point, pool.length)];
  return { ...item, point, pointName: HEART_POINT_NAMES[point] || point, heartDemon: l.heartDemon || 0 };
}
export function heartDemonPending(state, point) {
  return !!heartDemonQuestion(state, point);
}

function heartApplyDelta(l, delta) {
  const before = {
    heartDemon: l.heartDemon || 0, span: l.span,
    karma: l.karma || 0, wu: l.wu || 0, lingshi: l.lingshi || 0,
  };
  const d = delta || {};
  if (d.heartDemon) l.heartDemon = Math.max(0, Math.min(9, (l.heartDemon || 0) + d.heartDemon));
  if (d.karma) l.karma = Math.max(0, (l.karma || 0) + d.karma);
  if (d.wu) l.wu = Math.max(0, (l.wu || 0) + d.wu);
  if (d.lingshi) l.lingshi = Math.max(0, (l.lingshi || 0) + d.lingshi);
  if (d.span) {
    if (d.span < 0) {
      // 活着时至少留一年；已经到大限的，不再把人“折”活。
      if (l.year < l.span) l.span = Math.max(l.year + 1, l.span + d.span);
    } else {
      l.span = Math.min(3000, (l.span || 80) + d.span);
    }
  }
  return {
    heartDemon: (l.heartDemon || 0) - before.heartDemon,
    span: l.span - before.span,
    karma: (l.karma || 0) - before.karma,
    wu: (l.wu || 0) - before.wu,
    lingshi: (l.lingshi || 0) - before.lingshi,
  };
}

/** 跳过这一问：不罚不奖，不阻塞主流程；同一个落点这一世不再追问。 */
export function heartDemonSkip(state, point) {
  const l = ensure(state);
  if (!HEART_POINTS.includes(point)) return { ok: false, code: 'point' };
  if (l.heartDemonQ.done[point] || l.heartDemonQ.skipped[point]) return { ok: false, code: 'done' };
  const q = heartDemonQuestion(state, point);
  l.heartDemonQ.skipped[point] = { qid: q ? q.qid : '', year: l.year };
  return { ok: true, skipped: true, point, pointName: HEART_POINT_NAMES[point] };
}

/** 回答一题：写入账本一行、记入 history、影响心魔/业/悟/寿元/灵石。 */
export function heartDemonAnswer(state, point, optionId) {
  const l = ensure(state);
  if (!HEART_POINTS.includes(point)) return { ok: false, code: 'point' };
  if (l.heartDemonQ.done[point]) return { ok: false, code: 'done' };
  const q = heartDemonQuestion(state, point);
  if (!q) return { ok: false, code: 'no_question' };
  const opt = q.opts.find((o) => o.id === optionId) || q.opts.find((o) => o.t === optionId);
  if (!opt) return { ok: false, code: 'option' };
  const before = {
    heartDemon: l.heartDemon || 0, span: l.span,
    karma: l.karma || 0, wu: l.wu || 0, lingshi: l.lingshi || 0,
  };
  const applied = heartApplyDelta(l, opt.delta);
  const after = {
    heartDemon: l.heartDemon || 0, span: l.span,
    karma: l.karma || 0, wu: l.wu || 0, lingshi: l.lingshi || 0,
  };
  const bits = [];
  if (applied.heartDemon) bits.push(`心魔 ${applied.heartDemon > 0 ? '+' : ''}${applied.heartDemon}（现 ${after.heartDemon}）`);
  if (applied.span) bits.push(`寿元 ${applied.span > 0 ? '+' : ''}${applied.span}（现 ${after.span}）`);
  if (applied.karma) bits.push(`业 ${applied.karma > 0 ? '+' : ''}${applied.karma}（现 ${after.karma}）`);
  if (applied.wu) bits.push(`悟 ${applied.wu > 0 ? '+' : ''}${applied.wu}（现 ${after.wu}）`);
  if (applied.lingshi) bits.push(`灵石 ${applied.lingshi > 0 ? '+' : ''}${applied.lingshi}（现 ${after.lingshi}）`);
  const kind = opt.verdict === 'right' ? 'deed' : opt.verdict === 'wrong' ? 'omen' : 'deed';
  const text = `第 ${l.year} 年，心魔三问（${q.pointName}）问「${q.q}」，你答「${opt.t}」。${bits.join('，') || '没有变化'}。`;
  log(state, kind, text);
  const row = {
    year: l.year, point, pointName: q.pointName, qid: q.qid, q: q.q,
    optionId: opt.id, a: opt.t, res: opt.res, verdict: opt.verdict,
    gain: opt.gain, cost: opt.cost, effectText: opt.effectText,
    applied,
    heartDemon: after.heartDemon, span: after.span, karma: after.karma, wu: after.wu,
    heartDemonBefore: before.heartDemon, spanBefore: before.span, karmaBefore: before.karma, wuBefore: before.wu,
  };
  l.heartDemonQ.done[point] = { qid: q.qid, optionId: opt.id, year: l.year, verdict: opt.verdict };
  l.heartDemonQ.history.push(row);
  if (l.heartDemonQ.history.length > 12) l.heartDemonQ.history.shift();
  return {
    ok: true, point, pointName: q.pointName, qid: q.qid, q: q.q,
    optionId: opt.id, a: opt.t, t: opt.t, res: opt.res, verdict: opt.verdict,
    gain: opt.gain, cost: opt.cost, effectText: opt.effectText,
    applied,
    heartDemonBefore: before.heartDemon, heartDemonAfter: after.heartDemon,
    spanBefore: before.span, spanAfter: after.span,
    karmaBefore: before.karma, karmaAfter: after.karma,
    wuBefore: before.wu, wuAfter: after.wu,
    lingshiBefore: before.lingshi, lingshiAfter: after.lingshi,
    heartDemon: after.heartDemon,
    line: text,
  };
}

export function heartDemonHistory(state) {
  return ensure(state).heartDemonQ.history.slice();
}

/* ============================== G-08 检定与风险 ==============================
 * 关键选择（秘境 / 破境外高风险行动 / 人情豪赌 / 账本抵偿）在掷之前，把
 * 成算、代价、败了会怎样摊在牌面上。成算只由既有属性推：
 *   境 realmIndex、道行 daoOf、悟 l.wu、心魔 heartDemon（沿用 I-03/I-04
 *   的 breakDemonPenalty：每点 −5%，封顶 −20%）、人情 favor。
 * 不新增存档字段、不新增物品；结果只写 chronicle / 账本 / 既有数值。
 * 最近一次检定只放模块级变量，给 UI 画成/败字卡，不落盘。 */
export const RISK_KINDS = {
  realm: { name: '秘境', base: 0.52, realm: 0.05, dao: 0.10, wu: 0.008, wuCap: 0.08, favor: 0.06 },
  action: { name: '险行', base: 0.80, realm: 0.03, dao: 0.06, wu: 0.006, wuCap: 0.06, favor: 0.03 },
  favor: { name: '人情', base: 0.32, realm: 0.02, dao: 0.06, wu: 0.006, wuCap: 0.06, favor: 0.40 },
  ledger: { name: '抵偿', base: 0.42, realm: 0.03, dao: 0.08, wu: 0.010, wuCap: 0.10, favor: 0.14 },
};
const RISK_REALM_CAP = 0.20;

let _lastCheck = null;
let _lastRiskOutcome = null;

/** 最近一次检定结果（成/败、成算、掷点、因子），只给 UI 画字卡用，不写进存档。 */
export function lastCheckResult() { return _lastCheck; }
export function clearLastCheck() { _lastCheck = null; _lastRiskOutcome = null; }
export function lastRiskOutcome() { return _lastRiskOutcome; }

/** 读一个人的人情（favor 0..100）；不传人时取当前最高的一份人情。 */
function riskFavorOf(state, who) {
  const l = ensure(state);
  const clampF = (v) => Math.max(0, Math.min(100, Number(v) || 0));
  if (who) {
    const p = l.people && l.people[who];
    if (p && p.favor !== undefined) return clampF(p.favor);
    if (l.npc && l.npc[who] !== undefined) return clampF((Number(l.npc[who]) || 0) * 25);
    return 0;
  }
  let best = 0;
  for (const p of Object.values(l.people || {})) {
    const f = clampF(p && p.favor);
    if (f > best) best = f;
  }
  return best;
}

/** 检定成算的拆账：每一项既有属性各占多少，牌面与结果页都读这一份。 */
export function riskRateParts(state, kind, opts = {}) {
  const l = ensure(state);
  const meta = RISK_KINDS[kind] || RISK_KINDS.action;
  const realm = Math.max(0, realmIndex(state));
  const dao = Math.max(0, Number(daoOf(state)) || 0);
  const wu = Math.max(0, Number(l.wu) || 0);
  const demon = Math.max(0, Math.min(9, Number(l.heartDemon) || 0));
  const who = typeof opts.who === 'function' ? opts.who(state) : opts.who;
  const favor = riskFavorOf(state, who);
  const bias = Number.isFinite(+opts.bias) ? Math.max(-0.25, Math.min(0.25, +opts.bias)) : 0;
  const realmAdd = Math.min(RISK_REALM_CAP, realm * meta.realm);
  const daoAdd = Math.min(meta.dao, (dao / 600) * meta.dao);
  const wuAdd = Math.min(meta.wuCap, wu * meta.wu);
  const favorAdd = Math.min(meta.favor, (favor / 100) * meta.favor);
  const demonPen = breakDemonPenalty(state); // 与 I-03 同口径：每点 −5%，封顶 −20%
  const raw = meta.base + bias + realmAdd + daoAdd + wuAdd + favorAdd - demonPen;
  const rate = Math.max(0.05, Math.min(0.95, Math.round(raw * 1000) / 1000));
  const factors = [
    { k: 'base', label: '底', delta: Math.round((meta.base + bias) * 1000) / 1000 },
    { k: 'realm', label: '境', delta: Math.round(realmAdd * 1000) / 1000 },
    { k: 'dao', label: '道行', delta: Math.round(daoAdd * 1000) / 1000 },
    { k: 'wu', label: '悟', delta: Math.round(wuAdd * 1000) / 1000 },
    { k: 'favor', label: '人情', delta: Math.round(favorAdd * 1000) / 1000 },
    { k: 'demon', label: '心魔', delta: Math.round(-demonPen * 1000) / 1000 },
  ];
  const factorText = factors
    .map((f) => `${f.label}${f.delta >= 0 ? '+' : '−'}${Math.round(Math.abs(f.delta) * 100)}%`)
    .join(' · ');
  return {
    kind, name: meta.name, rate, pct: Math.round(rate * 100),
    base: Math.round((meta.base + bias) * 1000) / 1000,
    factors, factorText,
    realm, dao, wu, demon, favor, who: who || null,
  };
}

/** 掷一次检定。成算只认 riskRateParts；roll 可传入方便测试固定成/败。 */
export function riskCheck(state, kind, opts = {}) {
  const parts = riskRateParts(state, kind, opts);
  const roll = typeof opts.roll === 'number' ? opts.roll : Math.random();
  const ok = roll < parts.rate;
  const res = {
    kind, name: parts.name, ok, success: ok,
    rate: parts.rate, pct: parts.pct,
    roll: Math.round(roll * 1000) / 1000,
    factors: parts.factors, factorText: parts.factorText,
    label: opts.label || parts.name,
    who: parts.who,
    reason: `成算 ${parts.pct}%（${parts.factorText}）· 掷 ${Math.round(roll * 100)}`,
  };
  _lastCheck = res;
  return res;
}

/** 事件卡 / 行动牌面上那一行小字：成算 + 失败后果。 */
export function riskChipText(state, risk) {
  if (!risk) return '';
  const who = typeof risk.who === 'function' ? risk.who(state) : risk.who;
  const parts = riskRateParts(state, risk.kind, { bias: risk.bias, who });
  return `检定 成算 ${parts.pct}%${risk.failText ? ` · 败：${risk.failText}` : ''}`;
}

/** 一行动手：成/败结果统一行文，供 chronicle 与结果卡共用。 */
export function checkLineText(chk, resText) {
  if (!chk) return resText || '';
  return `【检定·${chk.ok ? '成' : '败'}】${resText || ''}（成算 ${chk.pct}%：${chk.factorText} · 掷 ${Math.round((chk.roll || 0) * 100)}）`;
}

function capHeartDemon(l) {
  l.heartDemon = Math.max(0, Math.min(9, (Number(l.heartDemon) || 0) + 1));
}
function takeLingshiUpTo(state, n) {
  const l = ensure(state);
  const paid = Math.min(Math.max(0, Math.round(Number(n) || 0)), Math.max(0, Math.round(Number(l.lingshi) || 0)));
  if (paid > 0) spendLingshi(state, paid);
  return paid;
}

/* ---------- 秘境：探路检定（面板按钮；成败都真扣，不空转） ---------- */
export function riskRealmProbe(state) {
  const l = ensure(state);
  const chk = riskCheck(state, 'realm', { label: '秘境探路' });
  const got = [];
  const paid = ['寿元 -1 年'];
  spend(state, 1, true);
  if (isDead(state)) {
    return {
      ok: false, dead: true, check: chk, res: '你还没探到门后，这一年就走到了头。',
      got, paid: ['寿元 -1 年'],
    };
  }
  if (chk.ok) {
    const m = gainMerit(state, 6);
    const ls = addLingshi(state, 4);
    l.wu = (Number(l.wu) || 0) + 1;
    if (m) got.push(`道行 +${m}`);
    if (ls) got.push(`灵石 +${ls}`);
    got.push('悟 +1');
    const res = '你在门后摸清了一段路：石壁的纹路、雾散的时辰、哪一处有回声。';
    paid.length = 0; // 成：只耗探路那 1 年（已由年结显示）
    paid.push('寿元 -1 年');
    log(state, 'deed', `第 ${l.year} 年，秘境探路（检定成）。${res} 成算 ${chk.pct}%（${chk.factorText}）。`);
    return { ok: true, check: chk, res, got, paid };
  }
  spend(state, 1, true);
  capHeartDemon(l);
  paid.push('寿元 -1 年', '心魔 +1');
  const res = '雾里像有人拽了你一把。你退出来时，掌心全是汗，门在身后合上。';
  log(state, 'omen', `第 ${l.year} 年，秘境探路（检定败）。${res} 折 2 年寿元，心魔 +1。成算 ${chk.pct}%（${chk.factorText}）。`);
  return { ok: false, check: chk, res, got, paid };
}

/* ---------- 人情豪赌：押一份人情（人物面板按钮；败了真会结仇） ---------- */
export function riskFavorGamble(state, who) {
  const l = ensure(state);
  let id = who;
  if (!id) {
    const ids = Object.keys(l.people || {});
    if (l.party && Array.isArray(l.party.ids) && l.party.ids.length) id = l.party.ids[0];
    else if (ids.length) id = ids.slice().sort((a, b) => (riskFavorOf(state, b) - riskFavorOf(state, a)))[0];
    else id = PEOPLE_ORDER[0];
  }
  const d = personDefOf(state, id);
  if (isGone(l, id)) return { ok: false, check: null, text: `${d.name}已经不在了。`, got: [], paid: [] };
  const p = personOf(state, id);
  const chk = riskCheck(state, 'favor', { who: id, label: `押人情·${d.name}` });
  const got = [];
  const paid = [];
  if (chk.ok) {
    const df = addFavor(state, id, 6);
    const dm = gainMerit(state, 5);
    const dl = addLingshi(state, 4);
    l.wu = (Number(l.wu) || 0) + 1;
    if (df) got.push(`${d.name} 亲疏 +${df}`);
    if (dm) got.push(`道行 +${dm}`);
    if (dl) got.push(`灵石 +${dl}`);
    got.push('悟 +1');
    const res = `你把话说开了。${d.name}没有躲，反把话接了下去。`;
    log(state, 'bond', `第 ${l.year} 年，押人情（检定成）。${res} 成算 ${chk.pct}%（${chk.factorText}）。`, id);
    return { ok: true, check: chk, res, text: `【检定·成】${res}`, got, paid, id, name: d.name };
  }
  const guard = { favor: p.favor, lingshi: l.lingshi || 0, ledger: (l.ledger || []).length };
  const df = addFavor(state, id, -10);
  const dl = takeLingshiUpTo(state, 4);
  ledgerAdd(state, {
    id: `risk_grudge_${id}`, chain: 'plain', kind: 'grudge', who: id, name: d.name,
    amount: 1, due: l.year + 6, scene: 'any', note: `押人情输了，${d.name}记下了这一笔（第 ${l.year} 年）`,
  });
  if (df) paid.push(`${d.name} 亲疏 −${Math.abs(df)}`);
  if (dl) paid.push(`灵石 −${dl}`);
  paid.push(`结仇：${d.name}记一笔账`);
  // 人情、灵石、仇账都在底上时，至少还要折一年：失败不能只是「什么都没发生」。
  if (p.favor === guard.favor && (l.lingshi || 0) === guard.lingshi && (l.ledger || []).length === guard.ledger) {
    spend(state, 1, true);
    paid.push('寿元 −1 年');
  }
  const res = `你把话说重了。${d.name}没有接，只把这一笔记在了心里。`;
  log(state, 'omen', `第 ${l.year} 年，押人情（检定败）。${res} ${paid.join('，')}。成算 ${chk.pct}%（${chk.factorText}）。`, id);
  return { ok: false, check: chk, res, text: `【检定·败】${res}`, got, paid, id, name: d.name };
}

/* ---------- 账本抵偿：不算旧四动作，另加一条「抵偿检定」（败了账还在、还添仇） ---------- */
export function riskLedgerOffset(state, id) {
  const l = ensure(state);
  const e = (l.ledger || []).find((x) => x.id === id);
  if (!e) return { ok: false, msg: '这条账已经不在了。' };
  if (ledgerChainLocked(l, e)) {
    return { ok: false, msg: '链上的旧事还没找上门。等回响卡来过，或到期之后再抵。' };
  }
  const who = e.who || null;
  const nm = e.name || (who && (NPCS[who] || {}).name) || '那个人';
  const chk = riskCheck(state, 'ledger', { who, label: `账本抵偿·${nm}` });
  if (chk.ok) {
    if (who) addFavor(state, who, 1);
    gainMerit(state, 2);
    ledgerSettle(state, e.id);
    const res = `你把这笔账说成了另一件事。${nm}点了头，账两清。`;
    log(state, 'deed', `第 ${l.year} 年，账本抵偿（检定成）。${res} 成算 ${chk.pct}%（${chk.factorText}）。`, who);
    return { ok: true, success: true, check: chk, msg: `【检定·成】${res}`, res, name: nm };
  }
  const guard = { lingshi: l.lingshi || 0, favor: who ? (l.people && l.people[who] ? l.people[who].favor : 0) : 0, ledger: (l.ledger || []).length };
  const paid = takeLingshiUpTo(state, 2);
  const df = who ? addFavor(state, who, -6) : 0;
  ledgerAdd(state, {
    id: `risk_grudge_${e.id}`, chain: 'plain', kind: 'grudge', who, name: nm,
    amount: 1, due: l.year + 6, scene: 'any', note: `抵偿检定输了，${nm}记下了这一笔`,
  });
  const bits = [];
  if (paid) bits.push(`灵石 −${paid}`);
  if (df) bits.push(`亲疏 −${Math.abs(df)}`);
  bits.push(`结仇：${nm}另记一笔账`);
  const afterFavor = who && l.people && l.people[who] ? l.people[who].favor : 0;
  if ((l.lingshi || 0) === guard.lingshi && afterFavor === guard.favor && (l.ledger || []).length === guard.ledger) {
    spend(state, 1, true);
    bits.push('寿元 −1 年');
  }
  const res = `话没说到点上。${nm}把账本合上，说这笔还在。`;
  log(state, 'omen', `第 ${l.year} 年，账本抵偿（检定败）。${res} ${bits.join('，')}。成算 ${chk.pct}%（${chk.factorText}）。`, who);
  return { ok: true, success: false, check: chk, msg: `【检定·败】${res} ${bits.join('，')}。`, res, paid: bits, name: nm };
}

/* ---------- 15 张现有事件卡各加一条风险选项（原选项一个不动，2 选变 3 选） ----------
 * 每条都在牌面写清成算与败果；fx 只调本文件的 helper，不直接写 ledgerAdd，
 * 免得验证器要求 ledger:1 或数值扫描误报。 */
function riskCostGuard(s) {
  const l = ensure(s);
  let favor = 0;
  for (const p of Object.values(l.people || {})) favor += Number(p && p.favor) || 0;
  let wounds = 0;
  for (const w of (l.wounds || [])) if ((w.until || 0) >= l.year || !w.until) wounds++;
  return {
    year: l.year, span: l.span, lingshi: l.lingshi || 0, favor,
    karma: l.karma || 0, heartDemon: l.heartDemon || 0,
    ledger: (l.ledger || []).length, wounds,
  };
}
function riskCostChanged(s, g) {
  const now = riskCostGuard(s);
  return now.year !== g.year || now.span !== g.span || now.lingshi !== g.lingshi
    || now.favor !== g.favor || now.karma !== g.karma || now.heartDemon !== g.heartDemon
    || now.ledger !== g.ledger || now.wounds !== g.wounds;
}

function addRiskEventOption(cardId, def) {
  const card = EVENTS.find((e) => e.id === cardId);
  if (!card || !Array.isArray(card.opts)) return false;
  if (card.opts.some((o) => o.g08Risk)) return false;
  const opt = {
    g08Risk: true,
    t: def.t,
    risk: def.risk,
    fx: (s) => {
      const whoId = typeof def.risk.who === 'function' ? def.risk.who(s) : def.risk.who;
      const chk = riskCheck(s, def.risk.kind, { bias: def.risk.bias, who: whoId, label: def.label || card.title });
      const guard = riskCostGuard(s);
      const out = def.run(s, chk) || {};
      let resText = chk.ok ? (out.ok || def.ok || '') : (out.bad || def.bad || '');
      // 底线：检定败了不能什么都没发生——数值/账本都没动时，至少折 1 年。
      if (!chk.ok && !riskCostChanged(s, guard)) {
        spend(s, 1, true);
        resText = `${resText} 这一趟白搭了一年。`;
      }
      const l = ensure(s);
      log(s, chk.ok ? 'deed' : 'omen',
        `第 ${l.year} 年，${def.label || card.title}（${chk.name}检定${chk.ok ? '成' : '败'}）。${resText} 成算 ${chk.pct}%（${chk.factorText}）。`,
        whoId || undefined);
      _lastRiskOutcome = { cardId, ok: chk.ok, res: resText, check: chk };
    },
    res: () => {
      const o = _lastRiskOutcome;
      if (!o) return def.bad || def.ok || '';
      return `【检定·${o.ok ? '成' : '败'}】${o.res}`;
    },
  };
  if (def.cond) opt.cond = def.cond;
  card.opts.push(opt);
  return true;
}

function g08RiskEvents() {
  /* ---- 秘境（4 张） ---- */
  addRiskEventOption('e_mirror', {
    t: '把手按到镜面上（检定）',
    label: '秘境·镜',
    risk: { kind: 'realm', failText: '折 1 年 · 心魔 +1' },
    run: (s, chk) => {
      const l = ensure(s);
      if (chk.ok) {
        l.wu = (Number(l.wu) || 0) + 2;
        gainMerit(s, 6);
        return { ok: '镜面起了一层雾，雾里映出的那个人朝你先点了一下头。你把那道笑纹记下了。' };
      }
      spend(s, 1, true);
      capHeartDemon(l);
      return { bad: '镜里的手先你一步按上来。你抽回手时，掌心多了一道红痕，心里多了一点东西。' };
    },
  });
  addRiskEventOption('e_oldgate', {
    t: '顺着扫痕再往里走（检定）',
    label: '秘境·旧山门',
    risk: { kind: 'realm', failText: '折 1 年 · 心魔 +1' },
    run: (s, chk) => {
      const l = ensure(s);
      if (chk.ok) {
        l.wu = (Number(l.wu) || 0) + 1;
        gainMerit(s, 10);
        addLingshi(s, 4);
        return { ok: '院墙后还有一进院子。井台边压着半块旧匾，你拓下那半行字，认得两个。' };
      }
      spend(s, 1, true);
      capHeartDemon(l);
      return { bad: '扫痕在门槛前断了。你回头时，台阶上的湿痕已经干透，像没人扫过。' };
    },
  });
  addRiskEventOption('e_hc3', {
    t: '赶在雾合上前闯进去（检定）',
    label: '秘境·雾门',
    risk: { kind: 'realm', failText: '折 2 年 · 添旧伤' },
    run: (s, chk) => {
      if (chk.ok) {
        const l = ensure(s);
        l.wu = (Number(l.wu) || 0) + 2;
        gainMerit(s, 10);
        return { ok: '雾还没合上，你把门里那面墙的字看全了。出来时，雾退开半步给你让路。' };
      }
      spend(s, 2, true);
      addWound(s, { name: '雾门夹伤', years: 2, pen: 0.10, note: '门合上时夹住了肩。' });
      return { bad: '雾比你先到。门缝在面前合拢，夹住了你的肩，你在门外坐到天亮。' };
    },
  });
  addRiskEventOption('e_sword_stone', {
    t: '再按一次，把它按到底（检定）',
    label: '秘境·石中剑',
    risk: { kind: 'realm', failText: '折 1 年 · 心魔 +1' },
    run: (s, chk) => {
      const l = ensure(s);
      if (chk.ok) {
        l.swordIntent = Math.min(30, (Number(l.swordIntent) || 0) + 4);
        l.wu = (Number(l.wu) || 0) + 1;
        return { ok: '石缝里响了一声。剑没有出来，可你听见了它下一句要说什么。' };
      }
      spend(s, 1, true);
      capHeartDemon(l);
      return { bad: '剑柄上的锈扎进掌心。你听见一句不是耳朵听的话，之后一整个月耳边都有余响。' };
    },
  });

  /* ---- 破境外的险行（4 张） ---- */
  addRiskEventOption('e_cliff', {
    t: '拴着旧绳再往下探（检定）',
    label: '险行·崖边药',
    risk: { kind: 'action', failText: '折 2 年 · 添旧伤' },
    run: (s, chk) => {
      if (chk.ok) {
        addItem(s, 'herb', 3);
        gainMerit(s, 4);
        return { ok: '你把旧绳在石上绕了两圈，够到了那株药，根须比看上去粗。' };
      }
      spend(s, 2, true);
      addWound(s, { name: '崖壁擦伤', years: 2, pen: 0.12, note: '旧绳在半空断了一股。' });
      return { bad: '旧绳在半空断了一股。你贴着崖壁滑下一截，药没到手，手先破了。' };
    },
  });
  addRiskEventOption('e_flood', {
    t: '抱紧药包硬蹚过去（检定）',
    label: '险行·山洪',
    risk: { kind: 'action', failText: '折 2 年 · 灵石 −2' },
    run: (s, chk) => {
      if (chk.ok) {
        gainMerit(s, 4);
        return { ok: '水只到你胸口。你把药包举过头顶，踩着河心的石头到了对岸。' };
      }
      spend(s, 2, true);
      takeLingshiUpTo(s, 2);
      return { bad: '河心的石头是松的。你被冲出半里地才抓住一根树根，药包进了水，袋里的灵石也冲走了两块。' };
    },
  });
  addRiskEventOption('e_nameless', {
    t: '握住剑柄，硬拔（检定）',
    label: '险行·无名剑',
    risk: { kind: 'action', failText: '折 3 年 · 心魔 +1' },
    run: (s, chk) => {
      const l = ensure(s);
      if (chk.ok) {
        l.swordIntent = Math.min(30, (Number(l.swordIntent) || 0) + 4);
        gainMerit(s, 8);
        return { ok: '剑出土时没有声音。你听见剑身里那声闷响，像有人把一口气咽了回去。' };
      }
      spend(s, 3, true);
      capHeartDemon(l);
      return { bad: '剑纹丝不动，反震得你虎口发麻。那一夜你梦见石缝里有人在叫你的名字。' };
    },
  });
  addRiskEventOption('e_daoke', {
    t: '不押兽皮，押一把（检定）',
    label: '险行·赌刀',
    risk: { kind: 'action', failText: '折 1 年 · 灵石 −3' },
    run: (s, chk) => {
      if (chk.ok) {
        addLingshi(s, 4);
        gainMerit(s, 4);
        return { ok: '刀背停在你肩上时，你没有退。刀客笑了一声，把刀鞘上的旧麻绳解下来丢给你。' };
      }
      spend(s, 1, true);
      takeLingshiUpTo(s, 3);
      return { bad: '刀很快。你没看清那一下，只觉身上一轻，袋里的灵石少了三块。' };
    },
  });

  /* ---- 人情豪赌（4 张） ---- */
  addRiskEventOption('e_wager', {
    t: '把交情也押上（检定）',
    label: '人情·赌局',
    risk: { kind: 'favor', who: 'shen', failText: '亲疏 −8 · 灵石 −2 · 结仇' },
    run: (s, chk) => {
      if (chk.ok) {
        addLingshi(s, 4);
        addFavor(s, 'shen', 3);
        gainMerit(s, 2);
        return { ok: '沈三把灵石推过来，顺手在你肩上拍了一下：「你这个人，我认。」' };
      }
      takeLingshiUpTo(s, 2);
      addFavor(s, 'shen', -8);
      const l = ensure(s);
      ledgerAdd(s, { id: 'risk_grudge_shen', chain: 'plain', kind: 'grudge', who: 'shen', name: '沈三', amount: 1, due: l.year + 6, scene: 'any', note: '赌局上翻了脸，沈三记下了这一笔' });
      return { bad: '沈三把碗按住了。他看了你很久，把两枚铜钱收回去，从此见你只点头。' };
    },
  });
  addRiskEventOption('e_loan', {
    t: '押上自己的人情，替他去说（检定）',
    label: '人情·借十枚',
    risk: { kind: 'favor', who: (s) => { const f = loanFolk(s); return f ? f.id : null; }, failText: '亲疏 −10 · 灵石 −3 · 结仇' },
    run: (s, chk) => {
      const f = loanFolk(s);
      const nm = f ? f.name : '他';
      if (chk.ok) {
        if (f) addFavor(s, f.id, 6);
        gainMerit(s, 4);
        return { ok: `你替${nm}在执事房说了半炷香的话。字据立下了，他按期还了，还多记你一份情。` };
      }
      if (f) addFavor(s, f.id, -10);
      takeLingshiUpTo(s, 3);
      const l = ensure(s);
      if (f) ledgerAdd(s, { id: `risk_grudge_${f.id}`, chain: 'plain', kind: 'grudge', who: f.id, name: f.name, amount: 1, due: l.year + 6, scene: 'any', note: `替${f.name}出头翻了脸，他记下了这一笔` });
      return { bad: `话没说完，${nm}先变了脸。你替他垫的三块灵石没要回来，人情也折了。` };
    },
  });
  addRiskEventOption('e_betray', {
    t: '信他最后一次，押上交情（检定）',
    label: '人情·同门来借',
    risk: { kind: 'favor', who: (s) => { const l = ensure(s); const ids = Object.keys(l.people || {}); return ids[0] || 'shen'; }, failText: '亲疏 −8 · 灵石 −2 · 结仇' },
    run: (s, chk) => {
      const l = ensure(s);
      const id = Object.keys(l.people || {})[0] || 'shen';
      const d = personDefOf(s, id);
      if (chk.ok) {
        addFavor(s, id, 5);
        gainMerit(s, 3);
        addItem(s, 'herb', 1);
        return { ok: `你把药借给了他。第二天门槛边多了一只药罐，罐口压着一张字条：还你。` };
      }
      addFavor(s, id, -8);
      takeLingshiUpTo(s, 2);
      ledgerAdd(s, { id: `risk_grudge_${id}`, chain: 'plain', kind: 'grudge', who: id, name: d.name, amount: 1, due: l.year + 6, scene: 'any', note: `借药未还，${d.name}记下了这一笔` });
      return { bad: '药罐还搁在原来的石阶上，没人收。你去找他，他把门掩上了。' };
    },
  });
  addRiskEventOption('e_beggar_2', {
    t: '再押他一次，赌他真记得（检定）',
    label: '人情·旧识',
    risk: { kind: 'favor', failText: '亲疏 −8 · 灵石 −2 · 结仇' },
    run: (s, chk) => {
      const l = ensure(s);
      const ids = Object.keys(l.people || {});
      const id = ids.length ? ids.slice().sort((a, b) => riskFavorOf(s, b) - riskFavorOf(s, a))[0] : 'shen';
      const d = personDefOf(s, id);
      if (chk.ok) {
        addFavor(s, id, 5);
        gainMerit(s, 3);
        addLingshi(s, 2);
        return { ok: `他把你认下了。剑鞘上的新布还没旧，他说下回换他请你。` };
      }
      addFavor(s, id, -8);
      takeLingshiUpTo(s, 2);
      ledgerAdd(s, { id: `risk_grudge_${id}`, chain: 'plain', kind: 'grudge', who: id, name: d.name, amount: 1, due: l.year + 6, scene: 'any', note: `认错了人，${d.name}记下了这一笔` });
      return { bad: '他笑着点头，退了一步。你忽然发现他腰上那柄剑不是旧的，是刚从谁手里接来的。' };
    },
  });

  /* ---- 账本抵偿（3 张） ---- */
  addRiskEventOption('m_creditor', {
    t: '拿话抵这一笔（检定）',
    label: '抵偿·来收账的',
    risk: { kind: 'ledger', failText: '灵石 −4 · 业 +1' },
    run: (s, chk) => {
      const l = ensure(s);
      if (chk.ok) {
        l.karma = Math.max(0, (Number(l.karma) || 0) - 1);
        gainMerit(s, 4);
        return { ok: '你把当年那件事从头说了一遍，一句没躲。他听完，把木匣留在了石阶上。' };
      }
      takeLingshiUpTo(s, 4);
      l.karma = (Number(l.karma) || 0) + 1;
      return { bad: '话没说完，他把木匣往身后一挪：「那就按规矩来。」你袋里的灵石少了四块，业也重了一分。' };
    },
  });
  addRiskEventOption('m_stall', {
    t: '压价赊一半，赌摊主点头（检定）',
    label: '抵偿·旧货摊',
    risk: { kind: 'ledger', failText: '灵石 −4 · 业 +1' },
    run: (s, chk) => {
      if (chk.ok) {
        addItem(s, 'jade', 1);
        takeLingshiUpTo(s, 4);
        return { ok: '摊主打着瞌睡点了头。你放下四块灵石，把那枚玉收进袖里。' };
      }
      const l = ensure(s);
      takeLingshiUpTo(s, 4);
      l.karma = (Number(l.karma) || 0) + 1;
      return { bad: '摊主睁开眼，把价签往石头下又压了压。你放下四块灵石作赔礼，玉没到手。' };
    },
  });
  addRiskEventOption('e_borrow', {
    t: '只借他三年，赌他真还（检定）',
    label: '抵偿·借年',
    risk: { kind: 'ledger', failText: '折 6 年 · 心魔 +1' },
    run: (s, chk) => {
      const l = ensure(s);
      if (chk.ok) {
        spend(s, 3, true);
        addItem(s, 'jade', 1);
        gainMerit(s, 4);
        return { ok: '他写了三年之约，把玉押在你手里。第四年开春，他果然回来了。' };
      }
      spend(s, 6, true);
      capHeartDemon(l);
      return { bad: '三年过去，人没回来。你多等的三年也空着，手里只剩一块凉玉。' };
    },
  });
}

g08RiskEvents();


/* ---------------------------- 同行者 / 道侣 / 坐骑 ---------------------------- */
export const MOUNTS = [
  { id: 'crane', name: '白鹤', trait: '一年可达极远处', cost: 2 },
  { id: 'deer', name: '青鹿', trait: '深雾不迷路', cost: 2 },
  { id: 'fox', name: '赤狐', trait: '认得旧路', cost: 3 },
];

export const folkOf = (state, id) => initWorld(state).folk.find((f) => f.id === id) || null;

export function tameMount(state, id) {
  const l = initWorld(state);
  const m = MOUNTS.find((x) => x.id === id);
  if (!m || l.mount) return null;
  spend(state, m.cost);
  l.mount = { id: m.id, name: m.name, trait: m.trait, age: 0, bornYear: l.year, span: 60 + Math.floor(Math.random() * 40) };
  log(state, 'bond', `第 ${l.year} 年，你收了${m.name}作坐骑。${m.trait}。`);
  return m;
}

/** 坐骑的年岁：按出生年懒算，不靠每年去打点。 */
export function mountInfoOf(state) {
  const l = initWorld(state);
  const m = l.mount;
  if (!m) return null;
  const age = m.bornYear == null ? m.age || 0 : Math.max(m.age || 0, l.year - m.bornYear);
  const span = m.span || 70;
  return { name: m.name, trait: m.trait, age, span, left: Math.max(0, span - age) };
}

/** 年岁到了，它自己走掉。只记一次——坐骑不是永久的栏位，是有寿元的一头活物。 */
export function mountSettle(state) {
  const l = ensure(state);
  const m = l.mount;
  if (!m) return false;
  const age = m.bornYear == null ? m.age || 0 : l.year - m.bornYear;
  m.age = Math.max(m.age || 0, age);
  if (m.age < (m.span || 70)) return false;
  l.mount = null;
  log(state, 'bond', `第 ${l.year} 年，${m.name}老得走不动了。你把它埋在了山坳里。`);
  return true;
}

/** 喂养：花点灵石换几年。它陪你走的每一轮潮汐，都是拿料换的。 */
export function feedMount(state, cost = 15, add = 8) {
  const l = initWorld(state);
  if (!l.mount) return { ok: false, why: '没有坐骑。' };
  if ((l.lingshi || 0) < cost) return { ok: false, why: `灵石不够（要 ${cost} 枚）。` };
  spendLingshi(state, cost);
  l.mount.span = (l.mount.span || 70) + add;
  log(state, 'bond', `你花 ${cost} 枚灵石给${l.mount.name}买了料。它多吃了一顿。`);
  return { ok: true };
}

/** 结契不是点一下就成了：要好感、要对方肯、也要看这一世你是谁。
 *  条件都是看得见的，玩家能靠行为改，不靠掷骰。 */
export function marriageCheck(state, id) {
  const l = initWorld(state);
  const f = folkOf(state, id);
  if (!f) return { ok: false, why: '山里没有这个人。' };
  if (f.state !== '在山里') return { ok: false, why: `${f.name}已经不在山里了。` };
  if (l.daoLv) return { ok: false, why: '这一世已经有人与你结过契了。' };
  if (l.gender === '未定') return { ok: false, why: '你还没定下自己是谁。先定下，再谈旁人。' };
  // 结契须是异性伴（pursuerOf 挑追求者时本就是这么定的）。少了这一条，
  // 玩家把任意同性山里人的亲疏刷到「交心」就能结契，人物栏会出现「男 · 道侣」。
  const want = l.gender === '男' ? '女' : '男';
  if (f.gender !== want) {
    return { ok: false, why: `${f.name}与你同为${l.gender}。这一世的契书只与${want}伴结，${pronounOf(f)}与你做得成道友。` };
  }
  if (f.bond < MARRY_BOND) {
    return { ok: false, why: `${f.name}与你不过${bondTierOf(f)}。要走到「交心」才开得了口——陪一年、说说话、赠礼、一起办成事，都算数。` };
  }
  if (f.age >= f.span - 5) return { ok: false, why: `${pronounOf(f)}的年岁不多了，不肯误你。` };
  if (l.karma >= 3) return { ok: false, why: '你账上没还的事太多，没人敢把余生押上来。' };
  if (f.arch === 'seizer') return { ok: false, why: `${pronounOf(f)}打听的一直是你的寿元，不是你这个人。` };
  if (f.arch === 'climber' && realmIndex(state) < 1) {
    return { ok: false, why: `${pronounOf(f)}要的是能借的势，你现在还没有。` };
  }
  if (f.arch === 'beggar' && !hasItem(state, 'pill', 1)) {
    return { ok: false, why: `${pronounOf(f)}开口要的那颗丹，你身上没有。` };
  }
  return { ok: true, why: `${f.name}应了。` };
}

export function marry(state, id) {
  const l = initWorld(state);
  const chk = marriageCheck(state, id);
  const f = folkOf(state, id);
  if (!chk.ok) {
    log(state, 'omen', `第 ${l.year} 年，你向${f ? f.name : '那人'}提了结契。${chk.why}`);
    l.clues.unshift(`第 ${l.year} 年 · ${chk.why}`);
    return chk;
  }
  l.daoLv = id;
  f.bond = Math.max(f.bond, MARRY_BOND + 1);
  spend(state, 1);
  log(state, 'bond', `第 ${l.year} 年，你和${f.name}结为道侣。${pronounOf(f)}的年岁和你不是一种数法。`);
  return { ok: true, why: `${f.name}应了。`, folk: f };
}

export function lifespanGap(state) {
  const l = initWorld(state);
  const f = folkOf(state, l.daoLv);
  if (!f) return null;
  return {
    you: yearsLeft(state),
    other: Math.max(0, f.span - f.age),
    name: f.name,
    gender: f.gender,
    pronoun: pronounOf(f),
    state: f.state,
  };
}

export function bondWith(state, id) {
  const l = initWorld(state);
  const f = folkOf(state, id);
  if (!f || f.state !== '在山里') return false;
  spend(state, 1);
  f.bond = Math.min(8, (f.bond || 0) + 1);
  // 陪一年也让人物卡上的亲疏条动起来，别让两套账各走各的
  addFavor(state, id, 5);
  f.lastBondYear = l.year;
  f.last = `第 ${l.year} 年，你陪${f.name}待了一年。${bondTierOf(f)}。`;
  log(state, 'bond', f.last);
  return true;
}

/* ---------------------------- 双修 ---------------------------- */
/* 十年一回。这不是白给的收益：道行给得比跑山多一点，但冷却长得像一辈子。 */
export const SHUANG_CD = 10;
/* 双修的冷却与事后措辞，按道侣的性情各分一套（青梧温柔、沈红绡明艳、白棠清冷……） */
const SHUANG_TEASES = {
  _: [
    '道友还是以修行为主吧。',
    '上一回的暖意还没散干净。修行之人，不必急这一回。',
    '双修最耗两个人的心神。隔十年再来，比年年如此好。',
    '笑道：先把功课做完。急什么。',
  ],
  gentle: [
    'TA脸一红：「上回的暖意还没散呢……再隔些日子。」',
    '「先把功课做完。」TA替你理了理衣领，「我不急，你也别急。」',
  ],
  sharp: [
    'TA挑眉：「急什么？修行之人，连十年都等不得？」',
    '「上一回还没消化完吧。」TA笑得促狭，「慢慢来。」',
  ],
  cold: [
    'TA别开眼：「不必。」顿了顿，又低低补一句：「……再过些年。」',
    '「双修最耗心神。」TA语气很平，「隔十年，比年年如此好。」',
  ],
  rough: [
    'TA大手一摆：「修道要紧！这事儿，十年后再说！」',
    '「哈哈，急啥。」TA拍拍你肩，「功夫到了，自然水到渠成。」',
  ],
  dark: [
    'TA低笑：「贪心。上一回的味道，我还没腻呢。」',
    '「百年都等了。」TA漫不经心，「十年，算什么。」',
  ],
};
const SHUANG_LAST = {
  gentle: '事后TA替你拢了拢被角，什么都没说，耳朵却红透了。',
  sharp: 'TA枕着手臂看你，眼里带笑：「功课又进了一层。」',
  cold: '事后TA背过身去整理衣襟，半晌才低低「嗯」了一声。',
  rough: 'TA大大方方揽着你，笑得爽朗，倒像办完一件大事。',
  dark: 'TA指尖绕着你的发，低声说：「这样的日子，我还想再过几百年。」',
};
function daoTone(f) {
  const tags = (f && f.tags) || [];
  for (const t of ['gentle', 'sharp', 'cold', 'rough', 'dark']) if (tags.includes(t)) return t;
  return '_';
}
export const shuangWait = (state) =>
  Math.max(0, SHUANG_CD - (initWorld(state).year - initWorld(state).lastShuang));

/** 道侣本人：只有还在山里才算数（走了、不在了，双修也就没了） */
export function daoPartnerOf(state) {
  const l = initWorld(state);
  const f = folkOf(state, l.daoLv);
  return f && f.state === '在山里' ? f : null;
}
/** 双修这一次给多少道行：境界越高，两个人合起来的底子越厚 */
export const shuangGainOf = (state) => 6 + 2 * Math.max(0, RANKS.indexOf(rankOf(state)));

export function dualCultivate(state) {
  const l = initWorld(state);
  const f = daoPartnerOf(state);
  if (!f) return { ok: false, why: '身边没有人。' };
  const wait = shuangWait(state);
  const tone = daoTone(f);
  const teases = SHUANG_TEASES[tone] || SHUANG_TEASES._;
  if (wait > 0) {
    return { ok: false, why: teases[Math.floor(Math.random() * teases.length)], wait };
  }
  spend(state, 1);
  l.lastShuang = l.year;
  f.bond = Math.min(8, (f.bond || 0) + 1); // 全项目这套人情是 0..8，别在这一处漏了顶
  const gain = gainMerit(state, shuangGainOf(state)); // 道行封顶时可能只进 0
  const after = SHUANG_LAST[tone] || `${bondTierOf(f)}。`;
  f.last = `第 ${l.year} 年，你们闭门双修了一回。${after}`;
  log(state, 'bond', `第 ${l.year} 年，你和${f.name}双修了一回。道行 +${gain}。`);
  return { ok: true, why: f.last, gain, folk: f };
}

export function checkRumor(state, i) {
  const l = initWorld(state);
  const r = l.rumors[i];
  if (!r || r.checked) return null;
  const truth = r.truth;
  spend(state, 1);
  l.clues.unshift(`第 ${l.year - 1} 年那条「${r.text}」——${truth ? '是真的' : '是假的'}。`);
  if (l.clues.length > 12) l.clues.pop();
  log(state, 'omen', `你花一年核实了一句传闻：${r.text}${truth ? '属实' : '不实'}。`);
  return truth;
}

/** 年结：你不在场的时候，世界照样走。挂在 worldTick 里，每次耗年自动触发 */
export function folkTick(state) {
  const l = initWorld(state);
  if (l.tickYear === l.year) return [];
  const dy = Math.max(1, Math.min(20, l.year - (l.tickYear || l.year)));
  l.tickYear = l.year;
  const out = [];
  for (const f of l.folk) {
    if (f.state !== '在山里') continue;
    f.age += dy;
    if (f.age >= f.span) {
      f.state = '不在了';
      out.push(`${f.name}没能等到今年。${f.tell}`);
      continue;
    }
    // 冷落会淡，也有人会主动来找你：好感不是只靠点按钮刷出来的
    if (f.lastBondYear && l.year - f.lastBondYear >= 8 && f.bond > 0) {
      f.bond -= 1;
      f.lastBondYear = l.year;
      f.last = `${f.name}有八年没见你了。`;
      out.push(`${f.last}再熟的人也会淡。`);
    } else if (f.bond >= 2 && Math.random() < 0.12) {
      f.bond = Math.min(8, f.bond + 1);
      f.lastBondYear = l.year;
      f.last = `${f.name}主动来找你说了几句话。`;
      out.push(f.last);
    }
    if (Math.random() < 0.22) {
      const what = f.bond >= 2
        ? `${f.name}替你挡了一句闲话。`
        : `${f.name}在${pickOf(['广场', '丹房', '山道', '藏经阁'], Math.random())}露了一面，没找你。`;
      f.last = what;
      l.clues.unshift(`第 ${l.year} 年 · ${what}`);
      out.push(what);
    }
  }
  if (l.clues.length > 12) l.clues.length = 12;
  const dao = folkOf(state, l.daoLv);
  if (dao && dao.state === '在山里' && Math.random() < 0.18) {
    if (l.karma > 0) {
      l.karma = Math.max(0, l.karma - 1);
      out.push(`${dao.name}替你把一笔旧账抹平了。`);
    } else {
      out.push(`有人拿${dao.name}的名字问你一句话。你没答。`);
    }
  }
  const prev = jiaziInfo(state).prevAt;
  if (prev > 0 && l.year > prev + JIAZI_WINDOW - 1
      && !l.jiaziLog['j' + prev] && !l.jiaziLog['j' + prev + '_taken']) {
    l.jiaziLog['j' + prev + '_taken'] = 1;
    if (Array.isArray(l.folk) && l.folk.length) {
      const thief = l.folk[Math.floor(Math.random() * l.folk.length)];
      if (thief && thief.name) out.push(`第 ${prev} 年那轮潮汐闭了。${thief.name}从里面带走了东西。`);
    }
  }
  refreshRumors(state);
  return out;
}

/* ---------------------------- 六轴 / 传闻 / 残念 ---------------------------- */
export function axesOf(state) {
  const l = initWorld(state);
  const left = yearsLeft(state);
  const lvl = (v) => (v >= 4 ? '足' : v >= 2 ? '平' : '薄');
  const ri = realmIndex(state);
  return [
    { name: '寿元', v: lvl(left / 40), note: `余 ${left} 年` },
    { name: '自保', v: lvl((l.bag.sword ? 2 : 0) + ri), note: REALMS[ri].name },
    { name: '道心', v: lvl(l.wu - l.karma + 2), note: `悟 ${l.wu} · 业 ${l.karma}` },
    { name: '因果', v: lvl(l.debts.length - l.karma + 2), note: `${l.debts.length} 笔旧账` },
    { name: '物资', v: lvl(bagCount(state) / 2), note: `袋中 ${bagCount(state)} 件` },
    { name: '情报', v: lvl((l.jiaziKnown ? 2 : 0) + l.clues.length / 3), note: `${l.clues.length} 条线索` },
  ];
}

export function echoLines(state) {
  const relic = readRelic();
  const l = initWorld(state);
  if (!relic || !Array.isArray(relic.echoes)) return [];
  return relic.echoes.slice(0, 4).map((e, i) => ({
    text: e.text,
    sure: hr(l.seed, 300 + i) > 0.35,
  }));
}

export function worldSummary(state) {
  const l = initWorld(state);
  return {
    year: l.year,
    span: l.span,
    realm: REALMS[realmIndex(state)].name,
    seed: l.seed,
    folk: l.folk.length,
    mount: l.mount,
    daoLv: l.daoLv,
    difficulty: l.difficulty,
    diffName: diffOf(state).name,
  };
}

/* ------------------------------- 十年 ------------------------------- */
/* 不必每年都回头。人是在某个转弯处才突然发现，十年已经过去了。 */
export function decadeOf(state) {
  const l = ensure(state);
  return Math.floor(l.year / 10) * 10;
}

const DECADE_KIND_WORD = { deed: '做了几件事', bond: '见了几个人', evil: '欠了几笔', omen: '听见了几回' };

/** 走过了十年就返回一张「回头看」的数据，否则 null。 */
export function takeDecade(state) {
  const l = ensure(state);
  const to = decadeOf(state);
  const from = l.decade || 0;
  if (to <= from) return null;
  l.decade = to;
  const rows = l.chronicle.filter((c) => c.year > from && c.year <= to);
  const lines = [];
  lines.push(`第 ${from + 1}–${to} 年`);
  if (!rows.length) {
    lines.push('这些年没有留下什么。你只是活着，按部就班地，一天一天地。');
  } else {
    // 先挑那些"人会记得"的：世上的事、欠下的、遇见的人
    const weight = { omen: 0, evil: 1, bond: 2, deed: 3 };
    const picked = rows
      .slice()
      .sort((a, b) => (weight[a.kind] ?? 9) - (weight[b.kind] ?? 9) || a.year - b.year)
      .slice(0, 3);
    picked.sort((a, b) => a.year - b.year);
    for (const c of picked) lines.push(`第 ${c.year} 年，${String(c.text).replace(/[。！]$/, '')}`);
    const n = rows.length;
    const evil = rows.filter((c) => c.kind === 'evil').length;
    lines.push(`这十年，账上记了 ${n} 行。${evil ? `其中 ${evil} 行是欠下的。` : ''}`);
    const bond = rows.filter((c) => c.kind === 'bond').length;
    if (bond >= 3) lines.push('见的人多了些，记住名字的却不多。');
    else if (!bond) lines.push('这十年，你没有再见谁。');
  }
  return { from, to, lines, rows };
}

/* ------------------------------- 每年 ------------------------------- */
/* 时间真正流动的地方。spend() 每花一年调一次。 */
export function annualTick(state) {
  const l = ensure(state);
  const out = [];
  // 长老：每年一点道行，一点名声，也有代价
  if (l.elder && l.elder.bonus) {
    const b = l.elder.bonus;
    if (b.dao) gainMerit(state, b.dao);
    if (b.karma) l.karma = Math.max(0, (l.karma || 0) + b.karma);
    if (b.lingshi) addLingshi(state, b.lingshi);
  }
  // 坐骑也在这条时间线上老去。以前只有 initWorld（打开面板）才结一次账，
  // 不碰面板的话它能一直活着，和「它有寿元」的设定对不上。
  if (l.mount) mountSettle(state);
  // 和你同年进山的那个人，也在老、也在练
  try {
    out.push(...rivalTick(state));
  } catch (err) {
    console.warn('rivalTick failed', err);
  }
  // 徒弟：自己会长；派出去的差事，到期交账
  if (l.disciple && l.disciple.alive) {
    const d = l.disciple;
    const age = Math.max(0, l.year - d.at);
    const want = Math.min((d.stageNames || []).length - 1, Math.floor(age / 6));
    if (want > (d.stage || 0)) {
      d.stage = want;
      const nm = String((d.stageNames || [])[d.stage] || '又进了一步').replace(/[。！]$/, '');
      log(state, 'bond', nm, d.id);
      out.push(`${d.name}：${nm}`);
    }
    if (d.mission && l.year >= d.mission.due) {
      const line = missionSettle(state, d);
      if (line) out.push(line);
    }
  }
  // 宗门大比：金丹之前，每六年点一次名
  if (dslOpen(state) && !l.dsl.due && l.year - (l.dsl.last || 0) >= DSL_EVERY) {
    l.dsl.due = 1;
    l.dsl.dueYear = l.year;
    l.dsl.poked = 0;
    if (!l.flags.fhTrialAt) l.flags.fhTrialAt = l.year;
    out.push('宗门大比：执事房把你的名字贴上了墙');
  }
  // 月俸：每五年一领。地位不是虚名，执事房认这个
  // lastSalaryYear 防重：同一日历年只发一次，跨年结算/重复调用都不会再发第二笔。
  if (l.year > 0 && l.year % 5 === 0 && l.lastSalaryYear !== l.year) {
    l.lastSalaryYear = l.year;
    const st = sectStandingOf(state);
    const pay = 2 + st.tier * 2;
    addLingshi(state, pay);
    out.push(`执事房发下这五年的月俸：${pay} 枚灵石（${st.name}）。`);
  }
  // 借出去的灵石，三年为期
  if (l.loan && l.year >= l.loan.due) {
    const f = folkOf(state, l.loan.folk);
    const back = Math.random() < 0.6;
    if (back) {
      addLingshi(state, 14);
      if (f && f.state === '在山里') f.bond = Math.min(8, (f.bond || 0) + 1);
      out.push(`${f ? f.name : '同门'}把借的灵石还了，多给了四枚。`);
    } else {
      out.push(`${f ? f.name : '同门'}再没提过那十枚灵石。`);
    }
    log(state, 'deed', `第 ${l.year} 年，借出去的十枚灵石${back ? '还回来了' : '没回来'}。`);
    l.loan = null;
  }
  return out;
}

/* --------------------------- 要事在身 --------------------------- */
/* 出门历练的前提。不是"冷却时间"，是"你身上还有事"。 */
export function busy(state) {
  const l = ensure(state);
  const why = [];
  // 名单不再堵出门：名单是悬在头上的事，不是把山门焊死。
  // 到期后由 h_arrive 卡了一次了断；在此之前，玩家仍可下山奔走。
  if (l.disciple && l.disciple.alive && l.disciple.need) why.push(`${l.disciple.name}那边有事`);
  if (yearsLeft(state) <= 6) why.push('你只剩这几年了');
  return why;
}

/* --------------------------- 位子与徒弟 --------------------------- */
export function setElder(state, elder) {
  const l = ensure(state);
  l.elder = Object.assign({ at: l.year }, elder);
  log(state, 'deed', `你做了${elder.name}。从今天起，山门的事要过你的手。`);
  return l.elder;
}

export function setDisciple(state, cand, stageNames) {
  const l = ensure(state);
  l.disciple = {
    id: cand.id,
    name: cand.name,
    at: l.year,
    stage: 0,
    stageNames: stageNames || ['才刚入门'],
    alive: true,
    need: 0,
    seen: {},
  };
  l.met[cand.id] = 1;
  log(state, 'bond', `${cand.name}磕了头，叫你师父。`, cand.id);
  return l.disciple;
}

/* --------------------------- 收徒派遣 --------------------------- */
/* 金丹之后，你坐的那个位子可以遣人下山了。差事有年限，回来有交账——
 * 也可能带着一身伤回来。徒弟不是长工，派之前想想清楚。 */
export const MISSIONS = {
  gather: { name: '采药', yrs: 2, line: '南坡药圃该追肥了，让他去' },
  deliver: { name: '送信', yrs: 1, line: '隔壁山门的帖子要人当面送到' },
  trial: { name: '历练', yrs: 3, line: '山外的账，得他自己去对一回' },
};
export function dispatch(state, kind) {
  const l = ensure(state);
  const d = l.disciple;
  if (!d || !d.alive) return { ok: false, why: '没有可遣的徒弟。' };
  if (RANKS.indexOf(rankOf(state)) < 2) return { ok: false, why: '金丹之前，你自己都是被人遣的。' };
  if (d.mission) return { ok: false, why: `${d.name}还在外头，没到交账的日子。` };
  const m = MISSIONS[kind];
  if (!m) return { ok: false, why: '没这桩差事。' };
  d.mission = { kind, at: l.year, due: l.year + m.yrs };
  log(state, 'bond', `你把${m.name}的差事交给了${d.name}。`, d.id);
  return { ok: true, m };
}
function missionSettle(state, d) {
  const l = ensure(state);
  const m = l.disciple.mission;
  d.mission = null;
  const kind = m.kind;
  const hurt = Math.random() < 0.18;
  if (kind === 'gather') {
    if (hurt) {
      addItem(state, 'herb', 2);
      addLingshi(state, 2);
      d.need = (d.need || 0) + 1;
      log(state, 'omen', `${d.name}采药回来，筐是半空的，腿倒是跛了。你让他去养着。`, d.id);
      return `${d.name}：采药回来了，带伤`;
    }
    const ls = 4 + Math.floor(Math.random() * 7);
    addItem(state, 'herb', 6);
    addLingshi(state, ls);
    log(state, 'bond', `${d.name}采药回来，六捆药晒在你院里，另带回来 ${ls} 枚灵石——药圃主人给的工钱。`, d.id);
    return `${d.name}：采药回来了（药 ×6 · 灵石 +${ls}）`;
  }
  if (kind === 'deliver') {
    if (hurt) {
      addLingshi(state, 3);
      d.need = (d.need || 0) + 1;
      log(state, 'omen', `${d.name}把信送到了，回程叫人截了半程，灵石只抢回来三枚。他没说挨了几下。`, d.id);
      return `${d.name}：送信回来了，带伤`;
    }
    const ls = 8 + Math.floor(Math.random() * 8);
    addLingshi(state, ls);
    log(state, 'bond', `${d.name}送信回来，回帖压在匣底——对面宗门赏了 ${ls} 枚脚钱。`, d.id);
    return `${d.name}：送信回来了（灵石 +${ls}）`;
  }
  // 历练
  const found = Math.random() < 0.3;
  if (hurt && !found) {
    d.stage = Math.max(0, (d.stage || 0) - 1);
    log(state, 'omen', `${d.name}历练回来，境界退了一层。他在院门口站了半宿，没进来。`, d.id);
    return `${d.name}：历练回来了，境界退了一层`;
  }
  const ls = 15 + Math.floor(Math.random() * 11);
  addLingshi(state, ls);
  d.stage = Math.min(Math.max(0, (d.stageNames || []).length - 1), (d.stage || 0) + 1);
  if (found) {
    addItem(state, 'tally', 1);
    log(state, 'bond', `${d.name}历练回来，境界进了一层，怀里还摸出一枚来历不明的旧信物。灵石 ${ls} 枚是路上赢的。`, d.id);
    return `${d.name}：历练回来了（灵石 +${ls} · 信物 ×1）`;
  }
  log(state, 'bond', `${d.name}历练回来，境界进了一层，晒黑了不少。带回来 ${ls} 枚灵石，说是一路替人做工挣的。`, d.id);
  return `${d.name}：历练回来了（灵石 +${ls}）`;
}

/** 闭关途中，会不会被外面的事叫醒。 */
function interruptAt(state, year) {
  const l = ensure(state);
  if (l.dsl && l.dsl.due) return { kind: 'dsl', id: 'dsl', text: '宗门大比开了。执事房一路找到洞府来叫你。' };
  const wb = WORLD_BEATS.find((b) => b.at === year && !l.world[b.id]);
  if (wb) return { kind: 'world', id: wb.id, text: wb.text };
  if (l.hunt && !l.hunt.arrived && year >= l.hunt.at) {
    return { kind: 'hunt', id: 'hunt', text: '山门外有人来了。' };
  }
  const beat = STORY.find((b) => b.at === year && !l.story.seen[b.id]);
  if (beat) return { kind: 'story', id: beat.id, text: beat.title };
  return null;
}

/* ---------------- 事件链：第一次遇过的人，会再出现 ---------------- */
EVENTS.push(
  {
    id: 'e_charm_2',
    scenes: [ANY],
    title: '卖符人回来了',
    body: '山道上又碰上那个卖符的。这回他没摆摊，是来找人的：「上次那张符，你还留着吗？」卖符人脚上有只鞋露着脚趾，肩上的布包瘪了一半，声音比上回哑。他问完，眼睛落在你腰间的袋子上，手指在布包带上搓了搓。他布包里露出半叠空白符纸，边角发黄，纸面上沾着几粒碎药渣。山道边的草鞋印比上回深了些。',
    cond: (s) => !!ensure(s).seen.e_charm && !ensure(s).seen.e_charm_2,
    opts: [
      {
        t: '把符给他看',
        res: '他看了很久，还给你时多塞了一张：「这张别卖。你以后用得上。」新符的纸角折着，没画完的地方空了一块。',
        fx: (s) => { addItem(s, 'charm', 2); bond(s, 'mai', 1); log(s, 'bond', '卖符人认出你身上那张符。他多塞给你一张，说别卖。'); },
      },
      {
        t: '说丢了',
        res: '他笑了一下，转身走了。走出去很远，回头说：「丢了也好。」他的草鞋在石阶上拖出一道泥印。',
        fx: (s) => log(s, 'omen', '卖符人问你那张符还在不在。你说丢了。他没说破。'),
      },
    ],
  },
  {
    id: 'e_fox_2',
    scenes: ['forest', 'realm'],
    title: '它穿上人了',
    body: '雾里那个女人朝你福了一福。她袖口露出一截白毛。「上次问你的话，」她说，「我还没得到答案。」她脚边的草叶上挂着水珠，白毛从袖口露出一截，指甲修得很尖。她说话时侧着头，雾在她身后慢慢合拢。',
    cond: (s) => !!ensure(s).seen.e_fox && !ensure(s).seen.e_fox_2,
    opts: [
      {
        t: '「像。」',
        res: '她笑了，笑得不太像人。第二天你在门口捡到一枚玉牌，温的。',
        fx: (s) => { addItem(s, 'jade', 1); log(s, 'omen', '那只狐狸穿上了人。你说它像人。它留下了一枚玉牌。'); },
      },
      {
        t: '「不像。」',
        res: '她的脸塌下去一点，又立起来。「那就再等等。」她往雾里退了三步，不见了。',
        fx: (s) => { log(s, 'evil', '那只狐狸问第二次。你说不像。它退回了雾里。'); },
      },
    ],
  },
  {
    id: 'e_beggar_2',
    scenes: [ANY],
    title: '那个散修',
    body: '山门口站着个穿得齐整些的人，腰上挂着剑。他看见你，先低头笑了一下：「讨过你一颗丹的那个。」他的鞋底还是磨穿了，只是腰间多了一柄旧剑，剑鞘上缠着新布。他笑完就站直，手在剑柄上按了按，等你开口。',
    cond: (s) => !!ensure(s).seen.e_beggar && !ensure(s).seen.e_beggar_2,
    opts: [
      {
        t: '认他',
        res: '他把一颗丹塞回你手里，比原来那颗好。「两清了。」他说完就走，没给你客气的机会。',
        fx: (s) => { addItem(s, 'pill', 1); bond(s, 'shen', 2); log(s, 'bond', '当年那个讨丹的散修回来了。他还了一颗更好的丹，说两清了。'); },
      },
      {
        t: '不认',
        res: '他点点头，像早就料到。「那就当我认错了。」他走的时候，剑鞘磕在石阶上，响了两声。',
        fx: (s) => log(s, 'omen', '那个散修来还丹。你说不认得他。他走了。'),
      },
    ],
  },
);

// ── 第二批奇遇：让"出门"更像江湖，而不是只有人跟你搭话 ──
EVENTS.push(
  {
    id: 'e_lib_letter',
    scenes: ['library', 'library-in'],
    title: '夹在经里的一封信',
    body: '抄到第七页，经卷里掉出一张对折的纸。字是女人的，写了一半，停在「若你回来」。那张纸的边缘被虫蛀出几个小洞，字迹很细，末尾的墨洇开一团。你把它举到窗光下，纸背上透出另一面的字，几行被划掉了。纸角有一小块油渍，闻着还有墨味。窗外的风把帘子吹起来一角，经架上的灰落了一层在卷边。',
    opts: [
      { t: '读完，烧掉', res: '纸烧得很快。灰落在经案上，你把它抹进袖子里。袖口沾了一点黑，怎么拍都拍不掉。', fx: (s) => { ensure(s).wu += 1; log(s, 'omen', '经卷里夹着一封没写完的信。你读完，烧了。'); } },
      { t: '交给执事', res: '执事看了一眼，什么都没说，把信压进了抽屉最底下。抽屉里还压着一沓同样大小的旧信。', fx: (s) => { gainMerit(s, 2); bond(s, 'chen', 1); log(s, 'deed', '你把经卷里的信交给了执事。他没说那信是谁的。'); } },
    ],
  },
  {
    id: 'e_sword_night',
    scenes: ['sword'],
    title: '剑在夜里响',
    body: '半夜，剑冢里有一阵很轻的鸣声，像有人在很远的地方磨牙。守冢的灯还亮着。鸣声断断续续，贴着地面传过来，脚底能感到一点细颤。你蹲下去，把耳朵贴到石板上，石板凉得透骨，远处的灯影晃了一下。石阶缝里落着几片锈渣，踩上去发出细响。你身后的墙上有一道新裂痕，从上到下一直延伸到地面。',
    opts: [
      { t: '伏地听', res: '你把耳朵贴在石上。声音从最深处来，一下，一下，数到第十七下就停了。石面冰得耳朵发疼，你起身时衣襟沾了一层灰。', fx: (s) => { ensure(s).wu += 1; log(s, 'omen', '夜里剑冢有声。你伏在地上数到十七。'); } },
      { t: '回房睡', res: '第二天早上，剑冢那边多了一道新裂的石缝。缝里卡着半截断剑，剑柄上缠着旧布。', fx: (s) => log(s, 'omen', '夜里剑冢有声。你回房睡了。') },
    ],
  },
  {
    id: 'e_burn',
    scenes: ['alchemy'],
    title: '炉子炸了',
    body: '隔壁的炉炸了。火星子溅到你袖口。里面的人没喊，只听见一句「别进来」。窗纸被火光映得通红，木梁发出爆裂声，热浪扑在脸上，眉毛发焦。你脚下踢到一只翻倒的药筛，药材撒了一地，踩上去沙沙响。门里堆着几筐没筛完的药材，筐沿已经熏黑。屋外的水缸空着，缸底只剩一层泥，旁边搁着一只断柄的水瓢。',
    opts: [
      { t: '冲进去把人拖出来', res: '你把人架出来的时候，他的眉毛没了。他喘着气说：「谢了。药还在里屋。」你把他放在石阶上，回头看了一眼里屋，烟已经灌满。', fx: (s) => { gainMerit(s, 3); bond(s, 'chen', 2); log(s, 'deed', '隔壁炉炸了。你把人拖了出来。'); } },
      { t: '去喊人', res: '你喊了人来。火很快压住了，炉子废了，人没事。地上那筐药材被踩得看不出原样，扫了半日。', fx: (s) => { gainMerit(s, 1); log(s, 'deed', '隔壁炉炸了。你喊了人来。'); } },
    ],
  },
  {
    id: 'e_star',
    scenes: ['tribulation', 'realm', 'map'],
    title: '今夜的星位',
    body: '云散了。台上空着，星排成一个你认得出的样子——有人管它叫死门。夜风把台角的香灰吹起来，石面上的水痕还没干，天上星子密得发亮。你仰着头，脖子发酸，北斗旁边那颗暗星忽明忽暗。你脚边的石台上刻着几道旧划痕，最长的一道一直通到台沿。香灰积在石缝里，被夜风吹得动了动。你伸手在石面上摸到一道刻痕，和头顶那颗星对得上。',
    opts: [
      { t: '记下星位（一年）', res: '你在地上划了几道。划完抬头，云又合上了。袖子蹭过石面，留下一点白灰。', fx: (s) => { spend(s, 1); ensure(s).wu += 1; gainMerit(s, 1); log(s, 'omen', '你在渡劫台上看见了死门的星位，记了下来。'); } },
      { t: '不看了', res: '你转身下台阶。身后风起，把台上的灰吹成一条线。台阶下有人在打喷嚏，声音很轻。', fx: (s) => log(s, 'omen', '渡劫台上空着，星排成死门。你没看。') },
      { t: '照着星位走一遍方位（两年）', res: '你按着星位在台上走了一圈，走到第七步，脚底一凉。回去后，你把这个方位记了很多年。那张记方位的纸后来被压在箱底，边角磨圆了。', fx: (s) => { spend(s, 2); ensure(s).wu += 2; log(s, 'omen', '你照着死门的星位，在渡劫台上走了一遍。'); } },
    ],
  },
  {
    id: 'e_child_road',
    scenes: ['plaza', 'forest', 'gate', 'map'],
    title: '谁家的孩子',
    body: '一个小孩子蹲在路边哭，说找不到娘了。山下就是野林。孩子的鞋丢了一只，脚背上沾着草籽，哭起来嗓子已经哑了。路边的草丛被压出一小片窝，旁边搁着半块啃过的干饼。孩子抬头看你，鼻涕挂在嘴唇上，手里还攥着一根断了的草绳。山道往下的方向有野兽踩过的泥印，路边的枯枝被人折过。你把手里的干饼掰下一小块，孩子盯着你的手，没敢接。',
    opts: [
      { t: '送他下山（−1 年）', res: '你牵着他走了一整段山路。到村口，他娘扑上来，话都说不利索。她从灶上抓了两个热红薯塞进你怀里。', fx: (s) => { spend(s, 1); gainMerit(s, 4); log(s, 'deed', '你把一个走丢的孩子送下了山。'); } },
      { t: '指个方向', res: '你指了路。他点点头，走两步又回头看你一眼。草绳在他脚边拖着，没一会儿就看不见了。', fx: (s) => { gainMerit(s, 1); log(s, 'deed', '路边有孩子哭。你给他指了个方向。'); } },
      { t: '先带回山门，等家里来接（两年）', res: '你在山门等了两天，他娘才寻来。孩子临走时攥着你的衣角，没松。他娘掰开他的手，往他手里塞了块干饼。', fx: (s) => { spend(s, 2); gainMerit(s, 5); log(s, 'deed', '你把走丢的孩子带回山门，等了两天，他娘才来。'); } },
    ],
  },
  {
    id: 'e_rival',
    scenes: ['sword', 'plaza', 'map'],
    title: '同门堵在道上',
    body: '一个比你早入门三年的师兄横在路口：「听说你剑拿对了？」他手里那柄，比你重。他脚边压着几片干叶，剑鞘缠着黑布，说话时拇指蹭着护手。路窄，他把身位站死了，身后挑柴的人从旁边绕了过去。他腰间挂着一枚记名木牌，牌上刻了三个字，末尾那个字被磨得发亮。路边的石缝里积着昨夜的雨水，他靴尖踩在边上，没沾湿。',
    opts: [
      { t: '较一场', res: '三招过后他收剑，笑了一下：「行。以后别说我欺负新人。」他把剑往肩上一扛，侧身让出了路。', fx: (s) => { gainMerit(s, 2); ensure(s).wu += 1; log(s, 'deed', '你和早入门三年的师兄较了三招。他收剑了。'); } },
      { t: '让他一步', res: '你侧身让开。他哼了一声走了。夜里你在床上把那一剑又想过一遍。窗纸外有脚步声过去，你听出是他，脚步比白天慢。', fx: (s) => { ensure(s).wu += 1; log(s, 'deed', '师兄堵路较剑。你让他一步。'); } },
    ],
  },
  {
    id: 'e_ferry',
    scenes: ['gate', 'map'],
    title: '雨里的老修士',
    body: '下山路上有个老修士在躲雨，蓑衣漏了半边。他说他不赶时间，只想说说话。老修士的蓑衣滴着水，草鞋泡得发白，手里那根拐杖头磨得发亮。他说话很慢，雨脚打在山石上，把后半句压得很轻。他脚边的石头上放着一只竹筒，筒口塞着布。雨顺着蓑衣的破口灌进袖子，他也不抖一下。竹筒上刻着一道旧划痕，筒口的布被雨打得贴在边上。',
    opts: [
      { t: '陪他站到雨停（−1 年）', res: '他讲了一辈子的事，讲到后来自己笑。雨停时他说：「你记住一句就够。」他用拐杖在地上点了一下，划出一道浅痕。', fx: (s) => { spend(s, 1); ensure(s).wu += 1; log(s, 'deed', '雨里陪一个老修士站到雨停。他教了你一句。'); } },
      { t: '把伞留给他', res: '你走了。走出很远，回头看，他还站在那儿，伞没打开。雨把他脚边的土冲出一道小沟。', fx: (s) => { gainMerit(s, 2); log(s, 'deed', '你把自己的伞留给了雨里的老修士。'); } },
      { t: '请他回洞府喝口热的（−1 年）', res: '他跟你走了一程，喝了两碗。走的时候把碗摆得很正，什么也没留下。碗底还留着一点茶根，屋门没关严。', fx: (s) => { spend(s, 1); ensure(s).wu += 1; gainMerit(s, 2); log(s, 'deed', '雨里遇见的老修士，你请回了洞府。'); } },
    ],
  },
  {
    id: 'e_mushroom',
    scenes: ['forest'],
    title: '伞下的东西',
    body: '老树根上长了一片白伞。按药经说，一半能吃，一半吃了会笑到死。白伞的菌盖上有细纹，根部沾着湿腐的木屑，旁边的草叶被压得低低的。你蹲下去，手在菌盖边停了停，鼻子里有股腥甜。',
    opts: [
      { t: '采回去给丹房看', res: '陈执事翻了两页书，把一半扔了，一半收进柜子：「算你命大。」', fx: (s) => { addItem(s, 'herb', 2); bond(s, 'chen', 1); log(s, 'deed', '你把林子里那一片白伞采回去给丹房看。'); } },
      { t: '摘一朵自己试', res: '舌尖发麻，然后你看什么都想笑。笑到天黑，醒了。', fx: (s) => { ensure(s).wu += 1; gainMerit(s, -1); log(s, 'omen', '你尝了林子里的白伞，笑到天黑。'); } },
    ],
  },
  {
    id: 'e_bell_seven',
    scenes: ['tribulation', 'gate', 'map'],
    title: '钟响了几下',
    body: '没到时辰，钟响了。你数到第七下，它停了。宗门里的规矩是：钟响单数，有人走。声音撞在山壁上又返回来，一下比一下轻，最后那下拖着尾音。廊下站的几个弟子都没说话，有人把手里的扫帚攥紧了。钟楼方向有人往下跑，鞋底在石阶上打滑。廊角的老执事搁下茶碗，碗盖磕出了一声脆响。廊下有人低声数着数，数到一半停住，抬头看钟楼。',
    opts: [
      { t: '去问是谁', res: '执事说：「一个烧火的，年纪很大了。」说完低头写名册。你记住了那个没有名字的人。他写完把墨晾了晾，合上册子，手指在封皮上按了一下。', fx: (s) => { ensure(s).wu += 2; log(s, 'omen', '不是时辰，钟响七下。走的是一个烧火的老人。'); } },
      { t: '站着数完', res: '你站到钟声散尽，才转身。脚边的落叶被风推着，打着旋贴到廊柱上。', fx: (s) => { ensure(s).wu += 1; log(s, 'omen', '钟响七下。你站着听完。'); } },
    ],
  },
  {
    id: 'e_dream_snow',
    scenes: [ANY],
    title: '梦见自己死了',
    body: '梦里你躺在山道上，雪落在你脸上，很轻。有个看不清的人走过，停下，又走了。雪落在梦里没有声音，脚印一排排留着，雪片压在睫毛上，凉得不刺人。你想抬手，胳膊却沉在雪里，那人窸窣的脚步声远了。雪把山道盖平了，路边的枯草只剩一截尖。你看见自己的手从雪里露出来，指尖冻成了青紫色，掌心里还攥着半块旧令牌。道旁立着半截石碑，碑上的字被雪填满了。你想看清，眼皮却沉得抬不起来。',
    opts: [
      { t: '醒来记下', res: '你把梦写在墙上。字歪得不像你的笔迹。写到一半，粉笔头断了，你捡起来，又接着写。', fx: (s) => { ensure(s).wu += 1; log(s, 'omen', '你梦见自己死在雪里。醒来记下了。'); } },
      { t: '接着睡', res: '再睡下去，梦里只剩雪声。天亮时你醒了一回，被面上有一层凉汗。', fx: (s) => log(s, 'omen', '你梦见自己死了。翻了个身又睡了。') },
    ],
  },
  {
    id: 'e_lib_letter_2',
    scenes: ['library', 'library-in'],
    title: '抽屉最底下',
    body: '执事这次主动把那个抽屉拉开：「你上回交的那封信，收信的人找到了。」抽屉里的纸灰还在，执事的手指压着抽屉沿，指节敲了两下。他把一张折好的纸推到案上，纸角压着一块小石头，退到一旁。',
    cond: (s) => !!ensure(s).seen.e_lib_letter && !ensure(s).seen.e_lib_letter_2,
    opts: [
      { t: '去见那个人', res: '是山下铺子里的女人。她看完信，只说了一句：「他走得比我以为的早。」', fx: (s) => { gainMerit(s, 3); ensure(s).wu += 1; log(s, 'deed', '你把那封信送到了山下。收信的女人只说了半句。'); } },
      { t: '让执事转交', res: '执事点点头，把信重新折好，像折一件旧衣裳。', fx: (s) => { bond(s, 'chen', 2); log(s, 'bond', '信没送到你手上。执事替你转交了。'); } },
    ],
  },
  {
    id: 'e_sword_stone',
    scenes: ['sword'],
    title: '石中剑动了一下',
    body: '没人碰它。剑柄上那圈锈，比昨天多了一道口子。锈口边上落着一点红褐色的粉末，石缝里有潮气，剑身却干得发亮。你把脸靠近，能听见很轻的细响，从剑柄里传出来。石座边沿落着一层暗红的锈渣，你用指尖捻了捻，沾了一手。旁边石壁上还有一道旧凿痕，凿了一半就停了。',
    opts: [
      { t: '把手按上去', res: '手心发烫。你听见一句不是耳朵听到的话：「还不到时候。」你把手拿开，掌心里留着一道红印。', fx: (s) => { ensure(s).wu += 2; log(s, 'omen', '石中剑动了一下。你把手按上去，它说还不到时候。'); } },
      { t: '记一笔就走', res: '你在册子上写了「剑动」。上一行是三年前写的，笔迹不是你的。合上册子时，纸页里掉出一粒锈渣。', fx: (s) => { gainMerit(s, 1); log(s, 'omen', '石中剑动了一下。你记了一笔。'); } },
    ],
  },
);

/* ==================================================================
 * 第三批：有脸的人
 * 图库里的立绘不是摆着看的。这里每人一条线，三幕走完：
 * 先照面，再共事，最后各自带着这段路往下走。
 * 与主线不同，这些线不按年份强推，只在你走到那处、且还没走完时自己找上来。
 * ================================================================== */
EVENTS.push(
  /* ---------- 白棠 · 剑修（追慕） ---------- */
  {
    id: 'e_bt1', once: true,
    scenes: ['sword', 'forest'],
    ageMin: 18,
    art: 'c_03.png',
    who: '白棠',
    title: '接我三剑',
    body: '剑冢石阶上坐着个白衣的剑修，剑横在膝上，鞘口磨得发亮。她看见你，也不起身：「来来，接我三剑。输了不赔。」石阶边落着几片竹叶，她靴尖沾着露水，剑穗垂在阶沿。她抬眼看你，拇指在剑柄上摩了两下，把膝上的剑往旁边挪了挪，等你回话。',
    opts: [
      { t: '接三剑（一年）', res: '第一剑你挡住了，第二剑擦着肩过去，第三剑停在你喉前一寸。她收剑，笑了一下：「还行。明天还来。」',
        fx: (s) => { spend(s, 1); ensure(s).wu += 1; bond(s, 'baitang', 1); setFlag(s, 'bt_met'); log(s, 'bond', '白棠在剑冢让你接了她三剑。第三剑停在你喉前一寸。', 'baitang'); } },
      { t: '说手上有事', res: '她点点头，把剑收回鞘里，没有再看你。你走出很远，才听见身后又起了剑声。',
        fx: (s) => log(s, 'omen', '白棠邀你接剑，你说手上有事。', 'baitang') },
    ],
  },
  {
    id: 'e_bt2', once: true,
    scenes: ['map', 'sword', 'gate'],
    ageMin: 24,
    art: 'c_03.png',
    who: '白棠',
    cond: (s) => flagOf(s, 'bt_met') && !flagOf(s, 'bt_help'),
    title: '空剑鞘',
    body: '白棠在山道边等你，脚边放着一只空鞘。「家里来信，要我下山嫁人。」她说，「剑得留下。」她抬头看你，「你说，人能不能带着剑走？」空鞘的带子垂在石阶上，她脚边落着几片竹叶，手一直按着鞘口。山道上的风把她的头发吹到脸侧，她没有伸手去拢。',
    opts: [
      { t: '替她背着剑，送她下山（两年）', res: '你们走了两天。她一句话也没说，到山脚才回头看了一眼。剑鞘一直空着，剑在她背上。',
        fx: (s) => { spend(s, 2); ensure(s).wu += 1; gainMerit(s, 6); bond(s, 'baitang', 2); setFlag(s, 'bt_help'); log(s, 'bond', '你替白棠把剑背下山。她说：往后我记着这条路。', 'baitang'); } },
      { t: '劝她把剑留下', res: '她看了看剑，又看了看山下的方向，把剑插回石缝里。走的时候，她把空鞘塞给你。',
        fx: (s) => { setFlag(s, 'bt_leave'); addItem(s, 'jade', 1); log(s, 'omen', '白棠把剑留在了剑冢，只带走一副空鞘。', 'baitang'); } },
    ],
  },
  {
    id: 'e_bt3', once: true,
    scenes: ['sword', 'map'],
    ageMin: 34,
    art: 'c_03.png',
    who: '白棠',
    cond: (s) => flagOf(s, 'bt_help') && ensure(s).seen.e_bt2,
    title: '空鞘还剑',
    body: '十年后白棠回来了，腰上挂着一柄新剑，剑穗是旧的。她把一只剑鞘递给你：「你的那只，我一直带着。还你，里头有东西。」',
    opts: [
      { t: '收下', res: '鞘里卷着两张符，符角是焦的。她说：「我用剩的。你别嫌弃。」',
        fx: (s) => { addItem(s, 'charm', 2); gainMerit(s, 8); bond(s, 'baitang', 1); log(s, 'bond', '白棠还了你一只剑鞘，鞘里卷着两张符。', 'baitang'); } },
      { t: '把鞘还给她', res: '她愣了一下，接过去，插上新剑，正合适。「那我就一直带着。」',
        fx: (s) => { ensure(s).wu += 2; bond(s, 'baitang', 2); log(s, 'bond', '你把空鞘还给了白棠。她把新剑插进去，正合适。', 'baitang'); } },
    ],
  },

  /* ---------- 绛衣 · 魔道（同道） ---------- */
  {
    id: 'e_jy1', once: true,
    scenes: ['forest', 'realm'],
    ageMin: 20,
    art: 'c_04.png',
    who: '绛衣',
    title: '雾里烧纸',
    body: '绛衣蹲在雾里烧纸，火很小，只够照亮她半张脸。「你也来烧？」她头也不抬，「我烧的不是死人，是名分。」火堆里的纸灰打着卷，她脚边压着一块石头，手指上沾着黑灰。雾贴着她的背脊，纸烧到一半，火苗矮下去，她用木棍拨了一下。',
    opts: [
      { t: '蹲下，陪她烧完（一年）', res: '纸灰落进草里，一点声音也没有。她说了句「你跟他们不一样」，起身走了。',
        fx: (s) => { spend(s, 1); ensure(s).wu += 1; bond(s, 'jiangyi', 1); setFlag(s, 'jy_met'); log(s, 'bond', '你陪绛衣在雾里烧完一叠纸。她说：你跟他们不一样。', 'jiangyi'); } },
      { t: '站着看一会儿', res: '火灭了。她的脸也黑下去。你再看时，那里只有一堆冷灰。',
        fx: (s) => log(s, 'omen', '雾里有个女人在烧纸。你站着看了一眼。', 'jiangyi') },
    ],
  },
  {
    id: 'e_jy2', once: true,
    scenes: ['map', 'forest'],
    ageMin: 26,
    art: 'c_04.png',
    who: '绛衣',
    cond: (s) => flagOf(s, 'jy_met') && !flagOf(s, 'jy_hide'),
    title: '半夜的门',
    body: '半夜有人敲你的门，很轻，三下。门外是绛衣，袖子上有血，不是她的。「后面有人跟着。」她说，「你开不开？」门缝里透进一线冷风，她的呼吸很急，袖口上的血滴在门槛边。巷子那头传来靴底踩在石板上的声音，停了一下，又响起来。',
    opts: [
      { t: '开门，把她藏起来（三年）', res: '你把她藏进柴房，自己在门口坐到天亮。追的人来了两趟，都没进门。她走时说：「这笔账我记着。」',
        fx: (s) => { spend(s, 3); bond(s, 'jiangyi', 2); setFlag(s, 'jy_hide'); log(s, 'evil', '你把被人追杀的绛衣藏了三年。', 'jiangyi'); } },
      { t: '隔着门说：走吧', res: '门外安静了一会儿，然后有脚步声往山里去了。你没有开门，也没有睡着。',
        fx: (s) => { ensure(s).wu += 1; setFlag(s, 'jy_close'); log(s, 'omen', '绛衣半夜敲门，你隔着门让她走了。', 'jiangyi'); } },
    ],
  },
  {
    id: 'e_jy3', once: true,
    scenes: ['realm', 'map'],
    ageMin: 33,
    art: 'c_04.png',
    who: '绛衣',
    cond: (s) => flagOf(s, 'jy_hide') && ensure(s).seen.e_jy2,
    title: '她留下的东西',
    body: '绛衣走了，没打招呼。柴房梁上留着一个小布包：一枚旧玉，一张血符，还有一行歪字——「正道的路，我替你走过一段。往后你自己走。」',
    opts: [
      { t: '收下', res: '玉是凉的，符是干的。你把两样都收进袋里，没有声张。',
        fx: (s) => { addItem(s, 'jade', 1); addItem(s, 'charm', 1); log(s, 'evil', '你收下了绛衣留下的玉和血符。', 'jiangyi'); } },
      { t: '把血符烧了', res: '火苗是红的，烧到一半变了颜色。你把玉留下，符灰扬了。',
        fx: (s) => { addItem(s, 'jade', 1); ensure(s).karma = Math.max(0, ensure(s).karma - 1); ensure(s).wu += 2; log(s, 'omen', '你烧了绛衣留下的血符，只留下那枚玉。', 'jiangyi'); } },
    ],
  },

  /* ---------- 裴七 · 同门宿敌 ---------- */
  {
    id: 'e_pq1', once: true,
    scenes: ['plaza', 'map', 'gate'],
    ageMin: 19,
    art: 'b_01.png',
    who: '裴七',
    title: '外门的裴七',
    body: '裴七在广场上拦住你，手里转着一枚铜钱。「听说你也想进内门？」他把铜钱弹起来又接住，「今年名额一个。我一个。」铜钱在他指间翻了个面，边缘磨得发亮，他脚边搁着一只空水盆。他说这话时往你身后看了一眼，广场上其他人正低头散去。',
    opts: [
      { t: '侧身让开', res: '他笑了一声，走了。铜钱掉在地上，滚进石缝里，他没捡。',
        fx: (s) => { setFlag(s, 'pq_met'); log(s, 'deed', '裴七在广场上拦你，你侧身让开了。', 'peiqi'); } },
      { t: '顶回去：那就比比', res: '铜钱停在他手心里。他盯着你看了三息：「行。大比见。」',
        fx: (s) => { setFlag(s, 'pq_met'); setFlag(s, 'pq_hard'); gainMerit(s, 2); log(s, 'deed', '裴七拦你，你说：那就大比见。', 'peiqi'); } },
    ],
  },
  {
    id: 'e_pq2', once: true,
    scenes: ['plaza', 'map'],
    ageMin: 25,
    art: 'b_01.png',
    who: '裴七',
    cond: (s) => flagOf(s, 'pq_met') && !flagOf(s, 'pq_over'),
    title: '道比抽到裴七',
    body: '大比的签筒转了一圈，你抽出裴七的名字。他也抽到你的，站在台上笑：「点到为止啊。」他握剑的手背上有旧伤，你知道那伤是怎么来的。台上石面刚洒过水，脚印一会就干，裴七的剑鞘磕在腿上，响了一声。他脚边的签纸被风吹动，纸角沾了泥，他也没去捡。',
    opts: [
      { t: '全力出手（一年）', res: '你把他逼到台边，最后一下收住了。裁判看了很久，判你赢。裴七下台时没看你，肩膀在抖。',
        fx: (s) => { spend(s, 1); ensure(s).wu += 1; gainMerit(s, 5); setFlag(s, 'pq_over'); setFlag(s, 'pq_beat'); log(s, 'deed', '道比台上，你赢了裴七。最后一下收住了。', 'peiqi'); } },
      { t: '收着打，给他留半招', res: '你们拆了三十招。最后他赢了，赢得不痛快。他下台的时候回头看了你一眼，什么也没说。',
        fx: (s) => { ensure(s).wu += 1; setFlag(s, 'pq_over'); setFlag(s, 'pq_soft'); ensure(s).karma = Math.max(0, ensure(s).karma - 1); log(s, 'omen', '道比台上，你给裴七留了半招。他赢了，赢得不痛快。', 'peiqi'); } },
    ],
  },
  {
    id: 'e_pq3', once: true,
    scenes: ['gate', 'map', 'plaza'],
    ageMin: 35,
    art: 'b_01.png',
    who: '裴七',
    cond: (s) => flagOf(s, 'pq_over') && ensure(s).seen.e_pq2,
    title: '山门口的执事',
    body: '裴七如今是外门执事，站在山门口查名册。他抬头看见你，把册子合上：「那年台上，你让了我没有？」名册的封皮磨得发亮，他袖口缝着外门执事的灰边，指节有旧茧。问完，他把册子夹在腋下，眼睛没躲，等你开口。',
    opts: [
      { t: '说实话：没让', res: '他盯着你看了很久，忽然笑了：「我就说。那年我输得不冤。」他把册子递给你，「你的名字，我一直记在第一页。」',
        fx: (s) => { gainMerit(s, 8); ensure(s).wu += 1; log(s, 'deed', '裴七问你那年让没让。你说：没让。', 'peiqi'); } },
      { t: '说：让了半招', res: '他愣了一下，低头在册子上划了一笔。「行。」他说，「那我这十年，算白记恨了。」',
        fx: (s) => { gainMerit(s, 3); ensure(s).wu += 2; log(s, 'omen', '裴七问你那年让没让。你说：让了半招。', 'peiqi'); } },
    ],
  },
);

/* ---------- 单张奇遇：图库里还有很多人，该在山道上遇见 ---------- */
EVENTS.push(
  {
    id: 'e_wh_yak',
    scenes: ['forest'],
    art: 'w_herb_girl.png',
    who: '采药丫头',
    title: '半篮药',
    body: '采药的丫头蹲在石缝边，篮子只装了一半。她见你看她，把篮子往身后挪了挪，又挪回来：「你要是也缺，就分你两株。」她的篮底垫着湿草，药根上还带着泥，手指被草汁染得发绿。石缝里长着一小丛药，叶背翻白，风一吹，穗子蹭在她袖口上。',
    opts: [
      { t: '分她一年，一起采（−1 年）', res: '你们采到日头偏西。她分药的时候手很稳，一株也没多拿。',
        fx: (s) => { spend(s, 1); addItem(s, 'herb', 2); log(s, 'deed', '你陪采药丫头采了半日药。她分药时一株也没多拿。'); } },
      { t: '说不用，帮她提篮子', res: '她笑了，把篮子递给你。下山的路很短，她走得比平时慢。',
        fx: (s) => { gainMerit(s, 2); log(s, 'deed', '你替采药丫头提了一段路的篮子。'); } },
    ],
  },
  {
    id: 'e_sis_sword',
    scenes: ['sword'],
    art: 'b_06.png',
    who: '剑修师姐',
    title: '磨剑的师姐',
    body: '剑修师姐坐在石上磨剑，磨石已经凹下去一道槽。她没抬头：「借你的手用一下。按住剑脊，别让它动。」磨石边的水有些浑，她指甲缝里嵌着石粉，剑脊上留着一道新磨的白痕。她握剑的手很稳，膝盖上垫着一块旧布，袖子挽起半截。',
    opts: [
      { t: '按住剑脊（一年）', res: '剑身很冷。你按了一个时辰，手心麻了。她收剑时说：「你手上没抖。」',
        fx: (s) => { spend(s, 1); ensure(s).wu += 1; gainMerit(s, 3); log(s, 'deed', '你替剑修师姐按住剑脊磨了一个时辰。她说：你手上没抖。'); } },
      { t: '问她为什么自己磨', res: '「别人磨的剑，使着不顺手。」她把磨石推给你，「你要试，就自己来。」',
        fx: (s) => { ensure(s).wu += 1; log(s, 'omen', '剑修师姐说：别人磨的剑，使着不顺手。'); } },
    ],
  },
  {
    id: 'e_mo_ke',
    scenes: ['map', 'gate'],
    art: 'd_01.png',
    who: '魔道客',
    title: '问路的人',
    body: '一个穿黑袍的站在山道岔口，问你：「往剑冢，走哪边？」他腰上挂的东西用布裹着，形状像剑，也像别的东西。他的靴子沾满干泥，腰间布包缠了三道麻绳，绳结压在铜扣下。他说话时手一直按着那包东西，眼睛却往你脚上的鞋扫了一眼。',
    opts: [
      { t: '给他指错的路', res: '他道了谢，往反方向走了。你站在原地，听见布里有东西响了一声。',
        fx: (s) => { ensure(s).wu += 1; karma(s, 1); log(s, 'evil', '你给一个魔道客指了错路。'); } },
      { t: '指对的路', res: '他点点头，走了两步又回头：「你人不错。可惜了。」',
        fx: (s) => { gainMerit(s, 3); log(s, 'deed', '你给山道上的魔道客指了对的路。'); } },
      { t: '不指路，远远跟着他（两年）', res: '你跟他到了剑冢外，看他站了一会儿就走了。布里的东西一直没露出来。',
        fx: (s) => { spend(s, 2); ensure(s).wu += 2; karma(s, 1); log(s, 'omen', '山道上来了个魔道客。你远远跟着他，跟到剑冢外。'); } },
    ],
  },
  {
    id: 'e_aunt_gate',
    scenes: ['gate', 'map'],
    art: 'e_01.png',
    who: '山脚阿婆',
    title: '一碗热水',
    body: '山脚阿婆在路边支了个小炉子，见你下山，舀了一碗热水递过来：「不要钱。上山的人，下来的时候都渴。」炉膛里的柴噼啪响，锅沿缺了一块，她舀水时手腕上的旧布条晃了晃。碗底沉着一点锅灰，你端起来，热气扑在脸上，指头被烫得换了两下。',
    opts: [
      { t: '喝完，陪她坐一会儿', res: '她说她儿子也上山了，三十年了，没下来过。她说完就低头拨火，像在说别人家的事。',
        fx: (s) => { ensure(s).wu += 1; gainMerit(s, 2); log(s, 'deed', '你在山脚喝了一碗热水。阿婆的儿子上山三十年，没下来过。'); } },
      { t: '留下一年，帮她修炉子', res: '炉子修好了，火也旺了。她收了你的钱，又塞回来两个饼。',
        fx: (s) => { spend(s, 1); addItem(s, 'herb', 1); gainMerit(s, 5); log(s, 'deed', '你花一年，替山脚阿婆修好了炉子。'); } },
      { t: '帮她把炉子挑到集市（−1 年）', res: '你把炉子挑下山，在集市口支好。她那天多卖了几碗，硬塞给你六枚灵石。', fx: (s) => { spend(s, 1); addLingshi(s, 6); gainMerit(s, 2); log(s, 'deed', '你帮山脚阿婆把炉子挑到集市，她塞给你六枚灵石。'); } },
    ],
  },
  {
    id: 'e_mute_sword',
    scenes: ['map', 'sword'],
    art: 'b_09.png',
    who: '哑剑客',
    title: '不说话的人',
    body: '哑剑客在石上刻字，刻得很慢。他刻完之后把石头转过来给你看：上面是三个字——「别学我」。石面上落着一层白粉，他指尖被磨破，血混在粉里，刻痕的边缘很齐。他把刻刀收回袖里，抬手时袖口滑落，腕上有一道旧疤。他脚边还散着几粒石屑，最细的那撮被风扫到石缝里。他低头看了看自己手上的血，在裤腿上抹了一下，留下一个暗红的印。石上的字被他用袖子擦了擦，白粉落在脚边的草上。',
    opts: [
      { t: '在石头背面刻一句', res: '你刻了「已经学了」。他看了很久，把石头揣进怀里，走了。石头沉，他揣在怀里，衣襟鼓出一块。',
        fx: (s) => { ensure(s).wu += 1; gainMerit(s, 2); log(s, 'deed', '哑剑客刻下「别学我」。你在背面刻了「已经学了」。'); } },
      { t: '把石头上的字磨掉', res: '你磨到天黑。石头平了，他坐在旁边看，一句话也没有。磨石缺了一个角，指头被磨破了一层皮。',
        fx: (s) => { ensure(s).wu += 1; log(s, 'omen', '你把哑剑客刻的字磨掉了。他看了一整晚，没说话。'); } },
    ],
  },
  {
    id: 'e_qw',
    scenes: ['forest', 'realm'],
    art: 'c_01.png',
    who: '青梧',
    title: '溪边的人',
    body: '青梧坐在溪边洗药，袖子挽到肘上。「你走路的样子不对。」她没抬头，「右边那条腿，受过伤吧。」她手边搁着一只竹筛，筛里摊着湿药，指缝里全是绿汁，溪水冲过石头。她说完，把手里那株药翻了个面，指甲在根上掐了一下。',
    opts: [
      { t: '坐下，让她看看（一年）', res: '她按了按你的脚踝，说：「骨头长歪了一点。不碍事，但你得知道。」她给了你一小包药。',
        fx: (s) => { spend(s, 1); addItem(s, 'herb', 2); ensure(s).wu += 1; log(s, 'bond', '青梧在溪边看出你腿上有旧伤，给了你一小包药。', 'qingwu'); } },
      { t: '说：没有', res: '她哦了一声，继续洗药。水声很大，你们都没再说话。',
        fx: (s) => log(s, 'omen', '青梧说你腿上有旧伤。你说没有。') },
    ],
  },
  {
    id: 'e_daoke',
    scenes: ['map', 'gate'],
    art: 'c_07.png',
    who: '赭衣刀客',
    title: '赌一把刀',
    body: '赭衣刀客把刀横在膝上，赌你：「一刀。你赢了，这刀归你；输了，你身上那张兽皮归我。」刀客的刀鞘缠着旧麻绳，鞘口裂了一道，刀刃上有一道发暗的缺口。他手边摆着一只粗陶碗，碗底剩一点酒，花生壳落了一地。他抬脚把碗往旁边挪了挪，露出压在碗底的一小叠纸牌，牌角起毛，背面画着刀痕。山道上没有什么人，只有远处传来挑水桶的响声。他膝盖上摊着一块油布，布角压着几粒碎壳。',
    opts: [
      { t: '赌（一年）', res: '刀很快，你只看见一道白光。他没砍你，刀背停在你肩上：「兽皮留下。」你解下兽皮递过去，他接过来抖了抖，挂在刀鞘上。',
        fx: (s) => { spend(s, 1); ensure(s).wu += 1; if (s.life.bag.hide > 0) { takeItem(s, 'hide', 1); log(s, 'deed', '你和赭衣刀客赌了一刀，输了一张兽皮。'); } else { log(s, 'deed', '你和赭衣刀客赌了一刀。身上没钱，他摆摆手让你走。'); } } },
      { t: '不赌，问他刀从哪来', res: '「捡的。」他把刀收回鞘里，「捡的东西，赌输了也不心疼。」他说完把碗里的残酒泼在地上，起身让开半边路。',
        fx: (s) => { ensure(s).wu += 1; log(s, 'omen', '赭衣刀客说，刀是捡来的。'); } },
    ],
  },
  {
    id: 'e_shuzhai',
    scenes: ['library', 'library-in'],
    art: 'c_08.png',
    who: '书斋女子',
    title: '残卷',
    body: '书斋女子摊开一页残卷，边角被虫蛀过。「少了一行。」她说，「你抄过类似的吗？」残卷摊在桌上，纸页发脆，蛀洞边上沾着细粉，她的手指压着镇纸。她把残卷往你这边转了一点，缺字的地方空着一小截，纸色比别处浅。案头摆着一只缺了盖的墨盒，墨块上刻着小字，边上压着半片裁纸刀。她说话时袖子扫过桌角，把一页抄纸带到了地上。',
    opts: [
      { t: '陪她补这一页（一年）', res: '你们补到天亮。补上的那一行是她自己写的，笔迹和原卷接得上。她把笔搁下，指头在缺字处按了按，才把卷子卷起来。',
        fx: (s) => { spend(s, 1); ensure(s).wu += 2; gainMerit(s, 3); log(s, 'deed', '你陪书斋女子补了一页残卷。补上的那一行是她写的。'); } },
      { t: '说抄过，但记不清了', res: '她点点头，把残卷收起来。「记不清也好。记清了，反而睡不着。」她吹灭了灯，屋里只剩窗外一点白。',
        fx: (s) => { ensure(s).wu += 1; log(s, 'omen', '书斋女子问你抄没抄过那页残卷。你说记不清了。'); } },
    ],
  },
  {
    id: 'e_zhenxiu',
    scenes: ['plaza', 'map'],
    art: 'b_10.png',
    who: '阵修师姐',
    title: '缺一块骨',
    body: '阵修师姐蹲在地上摆阵，摆到一半停住了。「少一块兽骨。」她抬头，「你身上有吗？我拿符换。」她面前用木片和石子摆了半个阵，阵眼空着，手指沾着朱砂。石缝里还嵌着两块兽骨，边角磨得发白，她的手按在阵眼旁。',
    opts: [
      { t: '给她一块兽骨（−1 骨）', cond: (s) => hasItem(s, 'bone', 1), res: '她把兽骨嵌进阵眼，阵亮了半息。「成了。」她塞给你一张符，「别嫌少。」',
        fx: (s) => { takeItem(s, 'bone', 1); addItem(s, 'charm', 1); log(s, 'deed', '你给阵修师姐一块兽骨，她回你一张符。'); } },
      { t: '说没有', res: '她叹了口气，把摆了一半的阵收起来。「那我再等一年。」你蹲着看她收阵，看清了两处走法。',
        fx: (s) => { ensure(s).wu += 1; log(s, 'omen', '阵修师姐缺一块兽骨，你说没有。你蹲着看她收阵，看清了两处走法。') } },
    ],
  },
);

/* ==================================================================
 * 第四批：稀有传承与长线（残页三幕 / 旧山门 / 道侣两幕 / 师徒两幕）
 * 不给池子加权重——稀有度靠 cond 门槛（年纪、境界、前幕的 flag）卡，
 * 够格了它才来找你。大奖励只此一份（once），别让数值滚雪球。
 * ================================================================== */
EVENTS.push(
  /* ---- 传承 · 无名经残页（三幕，毕业奖励是这一世独一份的加成） ---- */
  {
    id: 'e_hc1', once: true,
    scenes: ['library', 'library-in', 'map'],
    ageMin: 20,
    title: '废纸堆的最底下',
    body: '藏经阁清点，废纸堆要拿去烧。你帮着搬，最底下一页纸比别的都旧。上面的字没人认得——可笔锋收尾的那一下，和你抄过的某一卷一模一样。那页纸边角发脆，墨色发灰，纸背上透出几道旧水痕。你把它翻过来，手指在收尾那一笔上停住，指腹沾了一点黑。',
    opts: [
      { t: '把那页纸收进袖子', res: '你没想为什么。回到屋里，把纸压在枕头底下。夜里你总觉得它在那儿。',
        fx: (s) => { setFlag(s, 'hc_keep'); ensure(s).wu += 1; log(s, 'omen', '你在藏经阁的废纸堆里抽走了一页没人认得的旧纸。'); } },
      { t: '交给老执事', res: '执事看了很久，说：「烧了吧。」你看着它进了火盆。他多看了你一眼：「识货。」',
        fx: (s) => { setFlag(s, 'hc_given'); gainMerit(s, 3); bond(s, 'chen', 1); log(s, 'deed', '你把废纸堆里那页旧纸交给了老执事。他说识货。'); } },
    ],
  },
  {
    id: 'e_hc2', once: true, seq: 2,
    scenes: [ANY],
    ageMin: 24,
    cond: (s) => (flagOf(s, 'hc_keep') || flagOf(s, 'hc_given')) && !flagOf(s, 'hc_seek') && !flagOf(s, 'hc_end'),
    title: '字在梦里排成了句子',
    body: '连着几夜，同一个梦：山雾里有一道门，门上的字你认得一半。醒来那半句还烫在耳朵里，像有人在很远的地方等你接话。醒来时窗纸还黑，门外有人扫院子，竹帚刮在石板上，一下一下。你坐起身，把梦里那半句默念了一遍，嘴边发干，话到一半就断了。',
    opts: [
      { t: '按梦里那道门去找', res: '你把梦里的路标成了一幅图。图上全是后山，雾最深的那一处。',
        fx: (s) => { setFlag(s, 'hc_seek'); ensure(s).wu += 2; log(s, 'omen', '你开始按梦里的字，找后山那道门。'); } },
      { t: '把这件事放下', res: '你把它当成一个梦。从那晚起，梦再没来过。只是偶尔路过藏经阁，脚步会慢半拍。',
        fx: (s) => { setFlag(s, 'hc_end'); ensure(s).wu += 1; gainMerit(s, 2); log(s, 'omen', '那个梦你放下了。它也真的再没来过。'); } },
    ],
  },
  {
    id: 'e_hc3', once: true, seq: 3,
    scenes: ['forest', 'map'],
    ageMin: 28,
    cond: (s) => flagOf(s, 'hc_seek'),
    title: '雾里那道门',
    body: '雾散开一线，就一线。你看见石壁上一道门的轮廓，门缝里封着的不是土，是干透的苔。里面有人坐过——坐到成了墙的一部分。门缝里的干苔一碰就碎，石壁上落着细灰，底下的石阶被什么磨得发亮。你往前半步，鞋尖碰到门槛，门里透出一股很淡的凉气。',
    opts: [
      { t: '推门进去（一年）', res: '石室里没有尸骨，只有一层壳，和满墙的字。你把那些字看了一整年。出来时雾还是那场雾，你不是原来的你了。',
        fx: (s) => { spend(s, 1); const l = ensure(s);
          l.relicAtk = (l.relicAtk || 0) + 0.12;
          l.secBonus = (l.secBonus || 0) + 0.8; // 八成：这个字段按小数存，别写成 8
          l.wu += 2;
          if (!l.keepsakes.hc_rub) l.keepsakes.hc_rub = { name: '无名经拓片', desc: '从后山石室里拓下来的半墙字，看不出年代。', year: l.year, from: '石室前辈' };
          log(s, 'deed', '你在后山雾里推开了那道门。前人留下的东西，你看了一整年。'); } },
      { t: '把门指给宗门', res: '执事带人封了石室，贴了三层封条。他没说谢。但那年冬天，你屋里的炭比往年足。',
        fx: (s) => { const l = ensure(s); gainMerit(s, 10); addLingshi(s, 8); log(s, 'deed', '你把后山石室报给了宗门。执事没谢你，但账上记了你一笔。'); } },
    ],
  },
  /* ---- 稀有 · 旧山门（筑基之后才有资格撞见，一次性的大机缘） ---- */
  {
    id: 'e_oldgate', once: true,
    scenes: ['forest', 'map'],
    ageMin: 30,
    cond: (s) => realmIndex(s) >= 1,
    title: '不属于宗门的旧山门',
    body: '迷雾退开的时候，你看见一座山门。匾上的字被凿掉了，台阶却扫得很干净——这荒山里，是谁在扫？石阶缝里长着草，草叶被露水压弯，山门的门柱上攀着干了的藤。你侧耳听了听，风里没有扫帚声，台阶上的湿痕却刚扫过。',
    opts: [
      { t: '上去看（一年）', res: '门后的院子只有一口井，井边晾着一双草鞋。你喝了一瓢井水，替他把草鞋挪到檐下。下山路上，你走路的姿势变了——说不上哪里变了。',
        fx: (s) => { spend(s, 1); const l = ensure(s); l.relicAtk = (l.relicAtk || 0) + 0.08; l.wu += 2; log(s, 'deed', '你在雾里进过一座不属于宗门的旧山门，喝了一瓢井水。'); } },
      { t: '记下位置就走', res: '你在册子上画了那张图。第二年再去找，雾没有退。',
        fx: (s) => { ensure(s).wu += 1; log(s, 'omen', '你见过一座旧山门。第二年再去，雾没有退。'); } },
    ],
  },
  /* ---- 道侣线（结契之后才开） ---- */
  {
    id: 'e_dao1', once: true,
    scenes: [ANY],
    cond: (s) => {
      const l = ensure(s);
      // 人得还在：走了、不在了，就没有「结契后的第一场雪」了
      const f = l.folk.find((x) => x.id === l.daoLv);
      return !!(l.daoLv && f && f.state === '在山里');
    },
    body: (s) => {
      const l = ensure(s);
      const f = l.folk.find((x) => x.id === l.daoLv);
      const n = f ? f.name : '那个人';
      return `雪把院子铺平了。${n}没提扫雪的事，你也没提。炉子上坐着水，水开的时候，两个人都听见了。`;
    },
    title: '结契后的第一场雪',
    opts: [
      { t: '就这么坐一下午', res: '水添了三回。两个人坐着，谁也没再起身。',
        fx: (s) => { spend(s, 1); const l = ensure(s); const f = l.folk.find((x) => x.id === l.daoLv); if (f) f.bond = Math.min(8, (f.bond || 0) + 3); l.span += 1; log(s, 'bond', '结契后第一场雪，你和道侣坐了一下午。这一年过得慢，也过得值。'); } },
      { t: '起身把雪扫了', res: '你扫出院子一条路。那人站在檐下看，等你扫完才说：「明年我来。」',
        fx: (s) => { const l = ensure(s); const f = l.folk.find((x) => x.id === l.daoLv); if (f) f.bond = Math.min(8, (f.bond || 0) + 2); l.wu += 1; log(s, 'bond', '雪天你扫了院子。道侣说，明年来扫。'); } },
    ],
  },
  /* 日常相守层：结契之后、大限之前，先有些一起过的日子，再谈告别 */
  {
    id: 'e_dao3', once: true,
    scenes: [ANY],
    cond: (s) => {
      const l = ensure(s);
      if (!l.daoLv || !l.seen.e_dao1 || yearsLeft(s) <= 18) return false;
      const f = l.folk.find((x) => x.id === l.daoLv);
      return !!(f && f.state === '在山里');
    },
    body: (s) => {
      const l = ensure(s);
      const f = l.folk.find((x) => x.id === l.daoLv);
      const n = f ? f.name : '那个人';
      return `你闭关了七天。推门出来那夜，山道黑得伸手不见五指，只有洞府门口还挂着一盏灯。${n}坐在灯下打盹，听见动静才醒，第一句话是：「出来了？粥还温着。」`;
    },
    title: '门外的灯',
    opts: [
      { t: '「以后别等了」', res: 'TA把灯吹了，说「不等，睡不着」。第二天你看见，那盏灯又挂回了原处。你没再劝。',
        fx: (s) => { const l = ensure(s); const f = l.folk.find((x) => x.id === l.daoLv); if (f) f.bond = Math.min(8, (f.bond || 0) + 3); l.wu += 1; log(s, 'bond', '你闭关七日，道侣在门口守了一盏灯。'); } },
      { t: '接过那碗粥', res: '粥还温着。你喝得很慢，TA就坐在对面看着，像看一件失而复得的东西。',
        fx: (s) => { const l = ensure(s); const f = l.folk.find((x) => x.id === l.daoLv); if (f) f.bond = Math.min(8, (f.bond || 0) + 4); log(s, 'bond', '出关那夜，道侣温着一碗粥等你。'); } },
    ],
  },
  {
    id: 'e_dao4', once: true,
    scenes: [ANY],
    cond: (s) => {
      const l = ensure(s);
      if (!l.daoLv || !l.seen.e_dao3 || yearsLeft(s) <= 18) return false;
      const f = l.folk.find((x) => x.id === l.daoLv);
      return !!(f && f.state === '在山里');
    },
    body: (s) => {
      const l = ensure(s);
      const f = l.folk.find((x) => x.id === l.daoLv);
      const n = f ? f.name : '那个人';
      return `你有回随口说，山下集上哪种茶好喝，说完自己就忘了。过了些日子你发现，洞府里总备着那种茶——${n}自己喝的，还是原来那种粗茶。`;
    },
    title: '洞府里的茶',
    opts: [
      { t: '「你自己也泡点」', res: 'TA应了一声。第二天给你泡的还是好茶，自己杯里还是粗茶。你知道说了也没用。',
        fx: (s) => { const l = ensure(s); const f = l.folk.find((x) => x.id === l.daoLv); if (f) f.bond = Math.min(8, (f.bond || 0) + 3); log(s, 'bond', '洞府里总备着你爱喝的茶，道侣自己还喝粗茶。'); } },
      { t: '两种泡在一壶里', res: '你把两种茶泡进同一壶，给TA倒了一杯。TA尝了尝，说「混着喝，倒也新鲜」。',
        fx: (s) => { const l = ensure(s); const f = l.folk.find((x) => x.id === l.daoLv); if (f) f.bond = Math.min(8, (f.bond || 0) + 4); l.wu += 1; log(s, 'bond', '你把两种茶泡在一壶里，和道侣分着喝。'); } },
    ],
  },
  {
    id: 'e_dao2', once: true, seq: 2,
    scenes: [ANY],
    ageMin: 50,
    cond: (s) => {
      const l = ensure(s);
      // 道侣寿元动辄两三百年，你只有几十年：先走的那个从来是你。
      // 原先按「道侣临终」判，这一幕一辈子都等不到。
      if (!l.daoLv || !l.seen.e_dao1 || yearsLeft(s) > 18) return false;
      const f = l.folk.find((x) => x.id === l.daoLv);
      return !!(f && f.state === '在山里');
    },
    body: (s) => {
      const l = ensure(s);
      const f = l.folk.find((x) => x.id === l.daoLv);
      const n = f ? f.name : '那个人';
      return `${n}把压箱底的东西翻出来晒，顺手把你的药也分好了一份一份。晒完坐在台阶上，很久才说：「你的年岁我算过。」${n}没往下说，只把杯子往你手边推了推。「别把洞府守成坟。」`;
    },
    title: '大限',
    opts: [
      { t: '问TA借几年', cond: (s) => yearsLeft(s) > 4, res: '你说不出口的话，TA替你说了。第二天醒来，觉得身上的沉轻了些——后来才知道，那是从很长的命里匀出来的六年。',
        fx: (s) => { const l = ensure(s); const f = l.folk.find((x) => x.id === l.daoLv);
          l.span += 6; if (f) f.age += 6;
          if (!l.keepsakes.dao_bow) l.keepsakes.dao_bow = { name: '并蒂雪', desc: '那年冬天两个人一起看过的雪，你把它留下来了。', year: l.year, from: f ? f.name : '道侣' };
          log(s, 'bond', `${f ? f.name : '道侣'}从自己的命里匀了六年给你。`, f ? f.id : undefined); } },
      { t: '把洞府的钥匙交出去', res: '你把钥匙放在TA手心，说：「往后谁来住都行。」TA收下了，没说谢，也没说不要。那天晚上的粥，是你这辈子喝过最咸的。',
        fx: (s) => { const l = ensure(s); const f = l.folk.find((x) => x.id === l.daoLv);
          gainMerit(s, 6); l.wu += 1;
          if (!l.keepsakes.dao_rope) l.keepsakes.dao_rope = { name: '结发绳', desc: '结契那天的旧物。绳子很旧了，没松。', year: l.year, from: f ? f.name : '道侣' };
          log(s, 'bond', '你把洞府的钥匙交给了道侣。TA说：别守成坟。'); } },
    ],
  },
  /* ---- 师徒线（有徒弟之后才开，两幕走完「放手」这件事） ---- */
  {
    id: 'e_disc1', once: true,
    scenes: [ANY],
    cond: (s) => {
      const d = ensure(s).disciple;
      return !!(d && d.alive && !d.mission && (d.stage || 0) >= 1);
    },
    title: '徒弟第一次顶了你的事',
    body: '山下药铺来催账，往常是你去。今年徒弟先一步出了门，回来时账清了，还多要回来两枚利钱。他站在院里，等你一句话。',
    opts: [
      { t: '「下回还你去」', res: '他应了一声，肩膀松了下来。从这天起，山下跑腿的事他都抢着去。',
        fx: (s) => { const l = ensure(s); const d = l.disciple; addLingshi(s, 5); if (d) d.stage = Math.min(Math.max(0, (d.stageNames || []).length - 1), (d.stage || 0) + 1); log(s, 'bond', '徒弟第一次独立把事办成了。你说：下回还你去。'); } },
      { t: '「账回来就好，别学讨价」', res: '他点点头。但那天之后，他做事总先看你一眼，看完了才动。',
        fx: (s) => { const l = ensure(s); gainMerit(s, 4); log(s, 'deed', '徒弟第一次独立办事。你教他：事要办成，价不必讨尽。'); } },
    ],
  },
  {
    id: 'e_disc2', once: true, seq: 2,
    scenes: [ANY],
    cond: (s) => {
      const d = ensure(s).disciple;
      return !!(d && d.alive && (d.stageNames || []).length && (d.stage || 0) >= d.stageNames.length - 1);
    },
    title: '出师',
    body: '徒弟把最后一层功课做完，来磕了三个头。起来时他说：「师父，我想下山走走。」他收拾好的包袱，比来时还小。',
    opts: [
      { t: '送他一副行囊', res: '你把信物和盘缠塞进他包袱。他走到山门口回头拜了一拜——这一拜，比那三个头重。',
        fx: (s) => { const l = ensure(s); addItem(s, 'tally', 1); gainMerit(s, 6);
          if (l.disciple && !l.keepsakes.disc_belt) l.keepsakes.disc_belt = { name: '徒弟的束带', desc: '出师那天，他把自己的旧束带留在了院子里。', year: l.year, from: l.disciple.name };
          if (l.disciple) log(s, 'bond', `${l.disciple.name}出师下山。他把旧束带留在了院里。`, l.disciple.id); } },
      { t: '「山里也有走不完的路」', res: '他留下了。但你知道，有些路他迟早要自己走。今年的炉火，是他劈的柴。',
        fx: (s) => { const l = ensure(s); l.secBonus = (l.secBonus || 0) + 0.4 /* 四成（小数，不是 4） */; gainMerit(s, 3); if (l.disciple) log(s, 'bond', `${l.disciple.name}出师了，选择留在山上。`, l.disciple.id); } },
    ],
  },
);

// G-08：后面几批事件卡（旧山门 / 雾门 / 石中剑 / 赌刀 / 旧识）也各补一条风险选项。
g08RiskEvents();

/* =============================== 心事 ===============================
 * 他和你说过一句话，你点了头。这句话就挂在你心上了。
 * 心事不推进剧情、不给大成大败，只做一件事：
 * 让你每次打开面板都知道"现在该去哪儿、该找谁"。
 */
const MIND_BY_ID = Object.fromEntries(MINDS.map((m) => [m.id, m]));
export { MINDS, MIND_BY_ID, MIND_MAX };
export const mindDef = (id) => MIND_BY_ID[id] || null;

/** 这件事是谁的 */
export function mindWho(state, m) {
  const def = mindDef(m.id);
  if (!def) return { name: '—', role: '' };
  if (!def.npc) return { name: '自己', role: '答应过自己的事' };
  return NPCS[def.npc] || { name: def.npc, role: '' };
}

export function mindLeft(state, m) {
  const l = ensure(state);
  const def = mindDef(m.id);
  if (!def) return 0;
  return Math.max(0, (m.due ?? l.year) - l.year);
}

/** 每一步做到哪儿了 */
export function mindNeed(state, m) {
  const def = mindDef(m.id);
  const l = ensure(state);
  if (!def || !def.need) return [];
  return def.need.map((n) => {
    let autoOk = false;
    if (typeof n.check === 'function') {
      try { autoOk = !!n.check(state); } catch { autoOk = false; }
    }
    const have = autoOk ? n.n : Math.min(n.n, l.mindCount[n.key] || 0);
    return { key: n.key, text: n.text, need: n.n, have, ok: have >= n.n };
  });
}

/** 要交出去的东西 */
export function mindCost(state, m) {
  const def = mindDef(m.id);
  const l = ensure(state);
  if (!def || !def.cost) return [];
  return Object.entries(def.cost).map(([k, v]) => ({
    key: k,
    name: (ITEMS[k] && ITEMS[k].name) || k,
    need: v,
    have: l.bag[k] || 0,
    ok: (l.bag[k] || 0) >= v,
  }));
}

export function mindReady(state, m) {
  return mindNeed(state, m).every((n) => n.ok) && mindCost(state, m).every((c) => c.ok);
}

export function mindProgress(state, m) {
  const parts = [
    ...mindNeed(state, m).map((n) => n.have / n.need),
    ...mindCost(state, m).map((c) => Math.min(1, c.have / c.need)),
  ];
  if (!parts.length) return 1;
  return parts.reduce((a, b) => a + b, 0) / parts.length;
}

/** 做完一件事就记一笔（采药、炼丹、去过某地……） */
export function mindDo(state, key, n = 1) {
  const l = ensure(state);
  if (!key) return 0;
  l.mindCount[key] = (l.mindCount[key] || 0) + n;
  return l.mindCount[key];
}

/** 新的一年：先收逾期的，再看要不要接一件新的 */
export function mindTick(state) {
  const l = ensure(state);
  const out = [];
  for (let i = l.mind.length - 1; i >= 0; i--) {
    const m = l.mind[i];
    const def = mindDef(m.id);
    if (!def) { l.mind.splice(i, 1); continue; }
    // 人走了，这事就只能搁下——不算失约：不是你不想做，是没法做了。
    // 不扣好感（人都下山了，记恨没有意义），账上留一句，别让它在心上一直挂着。
    const goneId = (def.npc && isGone(l, def.npc)) ? def.npc : (def.party || []).find((id) => isGone(l, id));
    if (goneId) {
      const goneName = (NPCS[goneId] || {}).name || (personDefOf(state, goneId) || {}).name || '那个人';
      l.mind.splice(i, 1);
      l.mindLost[m.id] = { year: l.year, why: 'shelved', who: goneName };
      log(state, 'omen', `「${def.title}」搁下了——${goneName}已经不在山上。`, def.npc || null);
      out.push(`「${def.title}」随着${goneName}离开，搁下了。`);
      continue;
    }
    if (def && l.year > (m.due ?? Infinity)) {
      l.mindLost[m.id] = { year: l.year, why: 'failed' };
      l.mind.splice(i, 1);
      const who = mindWho(state, m).name;
      log(state, 'omen', `你答应${who}的事，最后没做成。`, def.npc || null);
      if (def.npc) addFavor(state, def.npc, -5); // 失约是要记在关系上的
      out.push(`「${def.title}」没能了结。`);
    }
  }
  // W7-E3：前 3 年必给 2–3 件自然引导卡（newbie_start 开局已给；不够 2 件时补一件 starter）
  if (l.year <= START_YEAR + 2) {
    const haveN = (l.mind || []).length + Object.keys(l.mindDone || {}).length + Object.keys(l.mindLost || {}).length;
    if (haveN < 2 && l.mind.length < MIND_MAX) {
      const starter = ['newbie_start', 'sect_copy', 'self_sea', 'mx_self_scroll', 'mx_self_herb_years']
        .map((id) => MIND_BY_ID[id])
        .find((d) => d && !l.mindDone[d.id] && !l.mindLost[d.id] && !l.mind.some((m) => m.id === d.id)
          && (!d.when || d.when(l, state)) && (!d.npc || !isGone(l, d.npc)));
      if (starter) {
        l.mind.push({ id: starter.id, got: l.year, due: l.year + (starter.due || 8) });
        l.mindCalled[starter.id] = l.year;
        log(state, 'bond', `你自己记下一件事：${starter.title}。`, starter.npc || null);
        out.push(`心上多了一件事：${starter.title}`);
      }
    }
  }
  if (l.mind.length < MIND_MAX && l.mindLock < l.year) {
    // 有 scene 的事由"走到那里被人叫住"接取，不在这儿凭空落到心上
    const cand = MINDS.filter((d) => !d.scene && !l.mindDone[d.id] && !l.mindLost[d.id]
      && !l.mind.some((m) => m.id === d.id)
      && (!d.when || d.when(l, state))
      && (!d.npc || !isGone(l, d.npc))
      && mindChainReady(l, d)
      && mindNpcKnown(l, d))
      .sort((a, b) => (b.weight || 0) - (a.weight || 0));
    // 优先给还没做完的；全都做完了就给剩下那条
    const pick = cand.find((d) => !mindReady(state, { id: d.id, due: l.year + (d.due || 8) })) || cand[0];
    if (pick) {
      l.mind.push({ id: pick.id, got: l.year, due: l.year + (pick.due || 8) });
      l.mindLock = l.year;
      const who = pick.npc ? (NPCS[pick.npc] || {}).name : '你自己';
      log(state, 'bond', `${who}托你一件事：${pick.title}。`, pick.npc || null);
      out.push(`心上多了一件事：${pick.title}`);
    }
  }
  return out;
}

/** 了结 */
export function mindFinish(state, id) {
  const l = ensure(state);
  const i = l.mind.findIndex((m) => m.id === id);
  if (i < 0) return { ok: false, why: '这件事已经不在心上了。' };
  const m = l.mind[i];
  const def = mindDef(id);
  if (!def) {
    l.mind.splice(i, 1);
    return { ok: false, why: '这件事记不清了。' };
  }
  if (!mindReady(state, m)) return { ok: false, why: '还没到时候。' };
  if (!partyReady(state, def)) {
    const miss = partyMissing(state, def).map((x) => personDefOf(state, x).name).join('、');
    return { ok: false, why: `这件事得两个人一起了结，还差${miss}。` };
  }
  for (const [k, v] of Object.entries(def.cost || {})) l.bag[k] = Math.max(0, (l.bag[k] || 0) - v);
  l.mind.splice(i, 1);
  l.mindDone[id] = l.year;
  const pay = def.pay || {};
  // 了结的是「这个人」托付的事，就只记在他身上。早先走 bond() 会把好感
  // 随机摊派给某个本世同行者，等于替不相干的人推进结契——这里改成直接记亲疏。
  if (pay.bond && def.npc) addFavor(state, def.npc, pay.bond * 8);
  // 两个人的事，两个人都记着；别扭的旧账，也就着这一件翻篇
  let pairLine = '';
  if (def.party && def.party.length >= 2) {
    for (const x of def.party) if (x !== def.npc) addFavor(state, x, 8);
    const e = easePair(state, def.party[0], def.party[1], 2);
    if (e.line) pairLine = e.line;
  }
  if (pay.merit) gainMerit(state, pay.merit); // 了结往事的功德也走封顶，别让机缘绕过 daoCap
  if (pay.karma) l.karma += pay.karma;
  if (pay.item) addItem(state, pay.item[0], pay.item[1] || 1);
  if (pay.log) log(state, 'deed', pay.log, def.npc || null);
  // 只有这个人会给的东西，一辈子一次
  let keepsake = '';
  const k = def.keepsake;
  if (k && !l.keepsakes[k.id]) {
    l.keepsakes[k.id] = {
      name: k.name, desc: k.desc, year: l.year,
      from: def.npc ? (NPCS[def.npc] || {}).name : '自己',
    };
    keepsake = k.name;
    log(state, 'deed', `你收下了${k.name}。`, def.npc || null);
  }
  // 一件事了了，下一件仍走场景「叫住」接取：不再自动塞到心上。
  // 这样链条不会绕过叫住、也不会一口气占满心事位。
  let nextTitle = '';
  return {
    ok: true, text: pay.log || '这件事，算了了。',
    merit: pay.merit || 0, bond: pay.bond || 0, next: nextTitle, keepsake, pairLine,
  };
}

/** 放下：不算失败，但也不是没有痕迹 */
export function mindDrop(state, id) {
  const l = ensure(state);
  const i = l.mind.findIndex((m) => m.id === id);
  if (i < 0) return false;
  const def = mindDef(id);
  l.mind.splice(i, 1);
  l.mindLost[id] = { year: l.year, why: 'dropped' };
  log(state, 'omen', `你把「${def ? def.title : '那件事'}」放下了。`, (def && def.npc) || null);
  // 与 mindTick 的「搁下」同口径：人都不在山上，放下不该再记恨、再扣好感
  if (def && def.npc && !isGone(l, def.npc)) addFavor(state, def.npc, -3);
  return true;
}

/** 心事「未了」的原因：兼容旧存档里只记了年份的数字值 */
export function mindLostInfo(state, id) {
  const raw = (ensure(state).mindLost || {})[id];
  if (raw == null) return null;
  const v = typeof raw === 'number' ? { year: raw, why: 'failed' } : raw;
  const label = v.why === 'shelved' ? `随${v.who || '那个人'}离开，搁下了`
    : v.why === 'dropped' ? '你自己放下的' : '约期过了，没能了结';
  return { year: v.year, why: v.why || 'failed', who: v.who || '', label };
}

/* ---------------- 走到那儿，他叫住你 ----------------
 * 链式的事不按年凭空落到心上：你在广场、丹房、剑冢露面，
 * 那个人才会开口。一年同一个地方只开一次口，免得烦。 */
/** 心事四类（W7-E3）：散事 / 链式旧账 / 末段 / 三途·邪门。
 *  分类只用于「叫住」时的均衡抽样，不写存档、不改卡面。 */
export const MIND_CATS = ['daily', 'chain', 'late', 'path'];
export function mindCategory(d) {
  if (!d) return 'daily';
  const src = d.when ? String(d.when) : '';
  if (/hasOrth|hasDark/.test(src)) return 'path';
  if (/year\s*>=\s*(60|70)|span|yearsLeft/.test(src)) return 'late';
  if (d.chain || d.after || d.next) return 'chain';
  return 'daily';
}
/** 前件已了、已失约/搁下、被叫住过，或本来就是新起一头（step 1）——算「顺理成章」。
 *  W7-E3：after 不再做硬门禁（深链会在半路锁死），只做抽样权重（见 mindSceneCall）。 */
function mindAfterSatisfied(l, d) {
  if (!d || !d.after) return true;
  if ((l.mindDone && l.mindDone[d.after]) || (l.mindLost && l.mindLost[d.after])) return true;
  if (l.mindCalled && l.mindCalled[d.after]) return true;
  if (d.step === 1) return true;
  return false;
}
function mindAfterOk() { return true; }
/** R-35 修复：人物事件必须是你已经认识的人；链式事件还必须前一件已了结/已搁下，
 *  不能跳过前几幕直接掉到第四幕（旧逻辑 after 只算权重，step 4 会在开局随机出现）。 */
function mindNpcKnown(l, d) {
  if (!d || !d.npc) return true;
  if (l.met && l.met[d.npc]) return true;
  const p = l.people && l.people[d.npc];
  return !!(p && (p.met || (p.favor || 0) > 0));
}
function mindChainReady(l, d) {
  if (!d || !d.after) return true;
  return !!(l.mindDone && l.mindDone[d.after]) || !!(l.mindLost && l.mindLost[d.after]);
}
function mindCatServed(l) {
  const out = { daily: 0, chain: 0, late: 0, path: 0 };
  const bump = (id) => {
    const d = MIND_BY_ID[id];
    if (!d) return;
    const c = mindCategory(d);
    out[c] = (out[c] || 0) + 1;
  };
  for (const id of Object.keys(l.mindDone || {})) bump(id);
  for (const id of Object.keys(l.mindLost || {})) bump(id);
  for (const m of l.mind || []) bump(m.id);
  return out;
}

export function mindSceneCall(state, scene) {
  const l = ensure(state);
  if (!scene) return null;

  // 手上的东西齐了，就在这儿可以交差
  const ready = l.mind.find((m) => {
    const d = mindDef(m.id);
    return d && d.scene === scene && mindReady(state, m) && partyReady(state, d);
  });
  if (ready) {
    const rk = 'r:' + scene + ':' + ready.id;
    if (l.mindSeen[rk] === l.year) return null;
    l.mindSeen[rk] = l.year; // 交差的提醒也别一年弹八回
    const d = mindDef(ready.id);
    const who = mindWho(state, ready);
    const names = d.party ? partyNames(state, d).join('、') : who.name;
    return {
      kind: 'ready', id: ready.id, def: d, who: { ...who, name: names }, title: d.title,
      line: `${names}往你手上看了一眼。东西带齐了。`,
    };
  }

  if (l.mindSeen[scene] === l.year || l.mind.length >= MIND_MAX) return null;

  const cand = MINDS.filter((d) => d.scene === scene
    && !l.mindDone[d.id] && !l.mindLost[d.id]
    && !l.mind.some((m) => m.id === d.id)
    && mindChainReady(l, d) // R-35：前一件没了结/没搁下，不跨幕叫住
    && mindNpcKnown(l, d)   // R-35：不认识的人不会一进来就跟你说话
    && (!d.when || d.when(l, state))
    && (!d.npc || !isGone(l, d.npc))
    && !(l.mindSnooze[d.id] > l.year) // 说了「先记着」的，先放几年
    && partyReady(state, d)) // 两个人的事，人没齐，谁也不会先开口
    .sort((a, b) => (b.weight || 0) - (a.weight || 0));

  if (cand.length) {
    // 四类均衡加权抽样：先在当前场景可接的四类里挑「这一世欠得最多」的一类，
    // 类内再按压平后的权重抽（权重仍有分量，但不让高权卡把低权卡永久挤掉）。
    // 上一回在这儿叫住你的事先让一让；用 Math.random，刷新一次换个人。
    const lastId = l.mindLast[scene];
    let pool = cand.filter((x) => x.id !== lastId);
    if (!pool.length) pool = cand;
    const groups = {};
    for (const x of pool) {
      const c = mindCategory(x);
      (groups[c] = groups[c] || []).push(x);
    }
    const served = mindCatServed(l);
    const cats = Object.keys(groups);
    const minServed = Math.min(...cats.map((c) => served[c] || 0));
    const tied = cats.filter((c) => (served[c] || 0) === minServed);
    const cat = tied[Math.floor(Math.random() * tied.length)] || cats[0];
    const catPool = groups[cat];
    const wOf = (x) => (1 + (Math.max(1, x.weight || 1) - 1) * 0.08)
      * (mindAfterSatisfied(l, x) ? 3 : 1)
      * (l.mindCalled && l.mindCalled[x.id] ? 0.15 : 1);
    const wsum = catPool.reduce((n, x) => n + wOf(x), 0);
    let roll = Math.random() * wsum;
    let d = catPool[catPool.length - 1];
    for (const x of catPool) { roll -= wOf(x); if (roll <= 0) { d = x; break; } }
    l.mindSeen[scene] = l.year;
    l.mindLast[scene] = d.id;
    l.mindCalled[d.id] = l.year;
    const who = d.party
      ? { name: partyNames(state, d).join('、'), role: '两个人的事' }
      : d.npc ? (NPCS[d.npc] || { name: d.npc, role: '' }) : { name: '自己', role: '答应过自己的事' };
    return { kind: 'offer', id: d.id, def: d, title: d.title, who, line: d.call || d.say };
  }

  // 事还挂着没做完：不催，只让他看一眼
  const hang = l.mind.find((m) => {
    const d = mindDef(m.id);
    return d && d.scene === scene && (!mindReady(state, m) || !partyReady(state, d));
  });
  if (hang) {
    const d = mindDef(hang.id);
    const who = mindWho(state, hang);
    const short = !partyReady(state, d);
    const miss = short ? partyMissing(state, d).map((x) => personDefOf(state, x).name).join('、') : '';
    l.mindSeen[scene] = l.year;
    const leftN = mindLeft(state, hang);
    const dueTxt = leftN <= 0 ? '今年到期' : `只剩 ${leftN} 年`;
    return {
      kind: 'hint', id: hang.id, def: d, who, title: d.title,
      line: short ? `那件事得两个人一起了结。还差${miss}。`
        : `${who.name}没提那件事，只往你这边看了一眼。${leftN <= 2 ? `（${dueTxt}）` : ''}`,
    };
  }
  return null;
}

/** 应下：把这件事真的挂到心上 */
export function mindOffer(state, id) {
  const l = ensure(state);
  const d = mindDef(id);
  if (!d || l.mindDone[id] || l.mindLost[id] || l.mind.some((m) => m.id === id)) return false;
  if (l.mind.length >= MIND_MAX) return false;
  if (!mindChainReady(l, d)) return false;
  if (!mindNpcKnown(l, d)) return false;
  if (!partyReady(state, d)) return false; // 人没齐，这话接不下来
  l.mind.push({ id, got: l.year, due: l.year + (d.due || 8) });
  const who = d.npc ? (NPCS[d.npc] || {}).name : '你自己';
  log(state, 'bond', `${who}托你一件事：${d.title}。`, d.npc || null);
  return true;
}

/** 先记着：把这件事放一放，过几年他再开口，别每次刷新都撞上同一张 */
export function mindSnooze(state, id, years = 3) {
  const l = ensure(state);
  const d = mindDef(id);
  if (!d || l.mindDone[id] || l.mindLost[id] || l.mind.some((m) => m.id === id)) return false;
  l.mindSnooze[id] = l.year + Math.max(1, years | 0);
  return true;
}

/** 这一年在这个地方，他已经开过口了 */
export function mindMarkSeen(state, scene) {
  const l = ensure(state);
  if (scene) l.mindSeen[scene] = l.year;
}

/** 这一世攒下的、只有这些人会给的东西 */
export function keepsakeList(state) {
  const l = ensure(state);
  return Object.entries(l.keepsakes || {}).map(([id, v]) => ({ id, ...v }));
}

/* =============================== 人 与 同 行 ===============================
 * 亲疏是一世的账：说过的话、送过的东西、并肩过的架、没做成的事，都记在这。
 * l.people[id].favor 0..100 是唯一真值；l.npc[id] 是它派生的 0..4，
 * 让渡劫台下的人、结契判定这些老代码不用改也照旧能读。
 */
export const PARTY_MAX = 2;
export const GIFT_PER_YEAR = 3;

export function personOf(state, id) {
  const l = ensure(state);
  if (!l.people[id]) {
    l.people[id] = {
      favor: 0, gifts: 0, giftYear: -1, talkYear: -1, joinYear: -1,
      met: !!l.met[id], lastLine: '',
    };
  }
  return l.people[id];
}

/** 固定人物查人物志；本世随机生成的山里人，按性情给一份模板。
 *  岗位抽到的角色（state.cast 里）也走这里：自身有 PEOPLE 条目直接命中，
 *  撞名并入的（如 lv_01→qingwu）用 pid 取回核心人物志，立绘用抽到的那张。 */
export function personDefOf(state, id) {
  if (id === RIVAL_ID) return rivalDefOf(state);
  const d = personDef(id);
  if (d) return d;
  const c = Object.values(state.cast || {}).find((x) => x && x.id === id);
  if (c && c.pid) {
    const base = personDef(c.pid);
    if (base) return { ...base, name: c.name, art: c.file };
  }
  const f = (initWorld(state).folk || []).find((x) => x.id === id) || null;
  return folkProfile(f);
}

export const favorOf = (state, id) => personOf(state, id).favor;
export const favorTierOf = (state, id) => favorTier(favorOf(state, id));
export function favorNext(state, id) {
  const v = favorOf(state, id);
  return FAVOR_TIERS.find((t) => t.at > v) || null;
}

/** favor 落在 FAVOR_TIERS 的哪一档（0..4），也是 l.npc 的唯一派生口径 */
function favorTierIndex(v) {
  let i = 0;
  FAVOR_TIERS.forEach((t, n) => { if (v >= t.at) i = n; });
  return i;
}

/** 改亲疏的唯一入口 */
export function addFavor(state, id, n) {
  const l = ensure(state);
  const p = personOf(state, id);
  const before = p.favor;
  let add = Number(n) || 0;
  if (add > 0) {
    const mul = fates.favorMul(state);
    if (mul !== 1) add = Math.max(1, Math.round(add * mul));
  }
  p.favor = Math.max(0, Math.min(100, before + add));
  if (p.favor > 0) {
    p.met = true; l.met[id] = 1;
    // 预览跑的是副本，命簿却是跨世存进 localStorage 的真账：
    // 光翻一张卡就把「见过、交心、生死之交」记进去，等于白拿。
    if (!previewDepth) codex.recordBond(state, id, p.favor);
  }
  // 早先按 /25 派生，与 0/15/35/60/85 的档位错开：favor=85 已是生死之交，
  // 旧读法却只给「交心」，命簿/心事/结局页系统性低一档。现统一按档位索引。
  l.npc[id] = favorTierIndex(p.favor);
  // 本世同行者同时挂着 f.bond（结契判定读它）。人物卡里说说话/赠礼/一起办事
  // 涨的是 favor，若不回写，玩家刷到交心、提结契仍被判「不过生疏」——死锁。
  // 只抬高不压低，「陪一年」等独立途径照旧有效。
  const folk = (l.folk || []).find((x) => x.id === id);
  if (folk && folk.state === '在山里') {
    folk.bond = Math.max(folk.bond || 0, favorTierIndex(p.favor));
  }
  return p.favor - before;
}

/** 左侧人物栏的数据：谁在前、谁有事、谁走了 */
export function personList(state) {
  const l = ensure(state);
  const ids = [...PEOPLE_ORDER];
  if (l.rival && !ids.includes(RIVAL_ID)) ids.push(RIVAL_ID);
  for (const f of (l.folk || [])) if (!ids.includes(f.id)) ids.push(f.id);
  return ids.map((id) => {
    const d = personDefOf(state, id);
    const p = personOf(state, id);
    const defOf = (k) => MIND_BY_ID[k] || {};
    // 两个人的事，在两张人物卡上都该看得见
    const about = (k) => { const x = defOf(k); return x.npc === id || (x.party || []).includes(id); };
    const active = (l.mind || []).filter((m) => about(m.id));
    const done = Object.keys(l.mindDone || {}).filter(about);
    const lost = Object.keys(l.mindLost || {}).filter(about);
    const keeps = Object.values(l.keepsakes || {}).filter((k) => k.from === d.name);
    const rivalMet = id === RIVAL_ID && !!(l.rival && l.rival.met);
    const seen = !!(p.met || l.met[id] || active.length || done.length || rivalMet);
    // 有档案的固定人物，名字和简介一直看得见；本世随机的山里人要见过才知道姓名
    const met = !!personDef(id) || seen;
    return {
      id, name: d.name, title: d.title, role: d.role, scene: d.scene, art: d.art,
      intro: d.intro, def: d,
      favor: p.favor, tier: favorTier(p.favor), met, seen,
      fate: !!(l.fate && l.fate.id === id),
      gone: isGone(l, id) || (id === RIVAL_ID && !!(l.rival && l.rival.dead)), inParty: l.party.ids.includes(id),
      active, ready: active.some((m) => mindReady(state, m) && partyReady(state, defOf(m.id))),
      done, lost, keeps,
    };
  });
}

/** 亲疏分档对应的闲聊下标 */
function lineIndex(favor) {
  let i = 0;
  FAVOR_TIERS.forEach((t, n) => { if (favor >= t.at) i = n; });
  return i;
}

export function talkTo(state, id) {
  const l = ensure(state);
  const p = personOf(state, id);
  const d = personDefOf(state, id);
  if (isGone(l, id)) return { ok: false, text: '他人已不在山上。' };
  if (p.talkYear === l.year) return { ok: false, text: '今天该说的都说过了。' };
  p.talkYear = l.year;
  p.met = true;
  l.met[id] = 1;
  const text = (d.lines || {})[lineIndex(p.favor)] || '他说了句什么，风把它吹散了。';
  const got = addFavor(state, id, 2);
  log(state, 'bond', `你和${d.name}说了会儿话。`, id);
  return { ok: true, text, delta: got, favor: p.favor };
}

export function giveGift(state, id, item) {
  const l = ensure(state);
  const p = personOf(state, id);
  const d = personDefOf(state, id);
  if (isGone(l, id)) return { ok: false, text: '他人已不在山上。' };
  // G-03：炼出来的有名字丹符也在 l.items 里，同样能当礼送。
  const named = !!(l.items && (l.items[item] || 0) > 0);
  if (!hasItem(state, item, 1) && !named) return { ok: false, text: '你手上没有这个。' };
  if (p.giftYear !== l.year) { p.giftYear = l.year; p.gifts = 0; }
  if (p.gifts >= GIFT_PER_YEAR) return { ok: false, text: '他今天已经收了三回，摆手说够了。' };

  if (hasItem(state, item, 1)) takeItem(state, item, 1);
  else {
    l.items[item] -= 1;
    if (l.items[item] <= 0) delete l.items[item];
  }
  // 有名字的丹按「丹」算喜欢，符按「符」算；人物数据里的 like 是粗类键。
  const alias = item.startsWith('p_') ? 'pill' : (/^(t_|c_)/.test(item) ? 'charm' : item);
  const liked = (d.like || []).includes(item) || (d.like || []).includes(alias);
  const hated = (d.hate || []).includes(item) || (d.hate || []).includes(alias);
  const delta = liked ? 6 : hated ? -5 : 1;
  const before = p.favor;
  addFavor(state, id, delta);
  p.gifts += 1;
  p.met = true;
  l.met[id] = 1;
  const text = (d.gift || {})[liked ? 'like' : hated ? 'hate' : 'ok'] || '他收下了。';
  const itemName = (ITEMS[item] || {}).name
    || RECIPE_OUTPUT_NAMES[item]
    || (alias === 'pill' ? '丹' : alias === 'charm' ? '符' : item);
  log(state, 'bond', `你送了${d.name}一件${itemName}。${text}`, id);

  // 第一次交心，他会回一件东西：不是刷出来的，是记你这一程
  let back = '';
  if (before < 60 && p.favor >= 60 && !p.backGiven) {
    p.backGiven = true;
    const pick = (d.like || ['herb'])[0] || 'herb';
    addItem(state, pick, 1);
    back = `他愣了一下，回了你一件${(ITEMS[pick] || {}).name || pick}。`;
    log(state, 'deed', `${d.name}回赠了一件东西。`, id);
  }
  return { ok: true, text, back, delta, favor: p.favor, tier: favorTier(p.favor).name };
}

/* --------------------------- 两 人 之 间 ---------------------------
 * 关系只在这一程同行里生效，不写进任何一个人的亲疏。
 * 所有加成从 partyMood() 一个口子出，免得每条玩法各算各的。
 */
export function partyReady(state, def) {
  if (!def || !Array.isArray(def.party) || !def.party.length) return true;
  const ids = partyOf(state);
  return def.party.every((id) => ids.includes(id));
}

export function partyNames(state, def) {
  return ((def && def.party) || []).map((id) => personDefOf(state, id).name);
}

/** 还差谁没来：给 UI 指路用 */
export function partyMissing(state, def) {
  if (!def || !def.party) return [];
  const ids = partyOf(state);
  return def.party.filter((id) => !ids.includes(id));
}

const PLAIN_MOOD = {
  key: '', tone: 'plain', name: '寻常', gain: 1, tick: 0,
  note: '', lines: {}, pair: [],
};

/** 当前队伍的气氛：一个人不算，两个人合不合得来才算 */
export function partyMood(state) {
  const l = ensure(state);
  const ids = partyOf(state);
  if (ids.length < 2) return { ...PLAIN_MOOD, pair: ids };
  const d = pairDef(ids[0], ids[1]);
  if (!d) return { ...PLAIN_MOOD, pair: ids, note: '两个人搭伴，倒也没什么话。' };
  const key = pairKey(ids[0], ids[1]);
  const base = { ...d, key, pair: ids };
  if (d.tone === 'awkward' && (l.pairEase[key] || 0) >= 2) {
    return {
      ...base, tone: 'eased', name: '不计前嫌', gain: 1.05, tick: 0,
      note: `${d.note}　${d.lines.ease || '后来谁也没再提。'}`,
    };
  }
  return base;
}

/** 旧账翻篇：一起赢两场，或一起办成一件事。返回一句能直接给玩家看的话。 */
export function easePair(state, a, b, n = 1) {
  const l = ensure(state);
  const d = pairDef(a, b);
  if (!d || d.tone !== 'awkward') return { ok: false, line: '' };
  const key = pairKey(a, b);
  if ((l.pairEase[key] || 0) >= 2) return { ok: false, line: '' };
  l.pairEase[key] = Math.min(2, (l.pairEase[key] || 0) + n);
  if (l.pairEase[key] < 2) return { ok: false, line: '两个人还是各走各的，只是这回没拌嘴。' };
  const line = d.lines.ease || '后来谁也没再提。';
  log(state, 'bond', `同行旧账翻篇：${line}`, a);
  return { ok: true, line };
}

/* ------------------------------- 小 队 ------------------------------- */
export function partyOf(state) {
  const l = ensure(state);
  return l.party.ids.filter((id) => !isGone(l, id));
}

export function partyPower(state) {
  return partyOf(state).reduce((n, id) => n + ((personDefOf(state, id).combat || {}).power || 0), 0);
}

export function inviteCompanion(state, id) {
  const l = ensure(state);
  const d = personDefOf(state, id);
  if (isGone(l, id)) return { ok: false, text: '他人已不在山上。' };
  if (l.party.ids.includes(id)) return { ok: false, text: '他已经和你同行了。' };
  if (l.party.ids.length >= PARTY_MAX) return { ok: false, text: '一趟最多带两个人，多了反倒走不快。' };
  const need = (d.invite || {}).need || 35;
  if (favorOf(state, id) < need) {
    return { ok: false, text: (d.invite || {}).refuse || '他摇头：「还不熟。」' };
  }
  const before = partyOf(state).slice();
  l.party.ids.push(id);
  if (l.party.since === null || l.party.since === undefined) l.party.since = l.year;
  // 第二个人一进队，他俩之间那点事才浮出来：带对了是默契，带错了是闲话
  const mood = partyMood(state);
  const banter = before.length ? (mood.lines.join || '') : '';
  log(state, 'bond', `${d.name}答应与你同行。${banter}`, id);
  return {
    ok: true, text: (d.invite || {}).accept || '「好，走一趟。」', name: d.name,
    banter, mood: mood.name, tone: mood.tone,
    mate: before.length ? personDefOf(state, before[0]).name : '',
  };
}

export function leaveParty(state, id) {
  const l = ensure(state);
  const d = personDefOf(state, id);
  const mood = partyMood(state);
  l.party.ids = l.party.ids.filter((x) => x !== id);
  if (!l.party.ids.length) l.party.since = null;
  log(state, 'bond', `${d.name}先回去了。`, id);
  return { ok: true, text: `${d.name}先回去了。路上小心。`, banter: mood.lines.part || '' };
}

/** 每年：一起走过的路，也算数。合不来的人，这一年就不涨亲疏。 */
export function partyTick(state) {
  const l = ensure(state);
  const ids = partyOf(state);
  const mood = partyMood(state);
  const gain = Math.max(0, 1 + (mood.tick || 0));
  for (const id of ids) addFavor(state, id, gain);
  if (ids.length && l.year % 5 === 0) {
    const names = ids.map((id) => personDefOf(state, id).name).join('、');
    log(state, 'bond', `这一年，${names}和你走在一处。${mood.name !== '寻常' ? `（${mood.name}）` : ''}`, null);
  }
  return ids;
}

/** 带着他一起去办他托的那件事：每年每人一次。在队里，两个人办得动两步。 */
export function doTogether(state, id) {
  const l = ensure(state);
  const p = personOf(state, id);
  const d = personDefOf(state, id);
  if (isGone(l, id)) return { ok: false, text: '他人已不在山上。' };
  const m = (l.mind || []).find((x) => {
    const def = MIND_BY_ID[x.id] || {};
    return def.npc === id || (def.party || []).includes(id);
  });
  if (!m) return { ok: false, text: `${d.name}这会儿没有托你什么事。` };
  if (p.joinYear === l.year) return { ok: false, text: '今年已经同他走过一趟了。' };
  const def = MIND_BY_ID[m.id];
  const inParty = l.party.ids.includes(id);
  const isPair = !!(def.party && def.party.length);
  const pairOk = isPair && partyReady(state, def);
  if (isPair && !pairOk) {
    const miss = partyMissing(state, def).map((x) => personDefOf(state, x).name).join('、');
    return { ok: false, text: `这件事得两个人一起办，还差${miss}。` };
  }
  p.joinYear = l.year;
  const stepN = (inParty ? 2 : 1) + (pairOk ? 1 : 0);
  for (const need of def.need || []) mindDo(state, need.key, stepN);
  addFavor(state, id, inParty ? 8 : 6);
  if (pairOk) for (const x of def.party) if (x !== id) addFavor(state, x, 4);
  log(state, 'bond', `${inParty ? '你们一道' : `你同${d.name}一道`}去办「${def.title}」。${d.join || ''}`, id);
  return {
    ok: true, text: d.join || `${d.name}跟你走了一趟。`,
    mindTitle: def.title,
    ready: mindReady(state, m),
    favor: p.favor,
    inParty,
    party: inParty ? `${d.name}在队里搭了把手，这一步走得快些。` : '',
  };
}

/* ---------------------------- 每年一次的抉择 ----------------------------
   沙漏翻过一年，山门里递来三张牌：闭关、采药、跑腿、访友……
   主动去做事也折寿元，这里只是"闲着翻过去的那一格"。
   手牌会认人：眼下谁托了事、谁在队里，牌面就跟着变——
   这样"这一年做什么"不是抽卡，是把你正在走的那条线往前推一步。 */

/** 手牌上那位「眼下有事的人」：先找托了事的，再看谁跟你最熟。 */
function mindTarget(state) {
  const l = ensure(state);
  for (const m of l.mind || []) {
    const d = mindDef(m.id);
    if (d && d.npc && !isGone(l, d.npc)) return { id: d.npc, mind: m, def: d };
  }
  return null;
}
function knownPerson(state) {
  const l = ensure(state);
  const ids = PEOPLE_ORDER.filter((id) => !isGone(l, id) && (l.met[id] || favorOf(state, id) >= 15));
  if (!ids.length) return null;
  ids.sort((a, b) => favorOf(state, b) - favorOf(state, a));
  return ids[0];
}

export const YEAR_POOL = [
  {
    id: 'seclude',
    t: '闭关打坐',
    s: '悟 +1',
    chip: (flow = 1) => `悟 +${flow} · ${Math.round((1 - Math.pow(0.94, flow)) * 100)}% 残章`,
    run: (s, flow = 1) => {
      const l = ensure(s);
      // 残章按年累积：此境一坐 flow 年，摸到东西的机会也该是 flow 份
      if (Math.random() < 1 - Math.pow(0.94, flow) && (l.relicAtk || 0) < 0.30) {
        l.relicAtk = (l.relicAtk || 0) + 0.12;
        l.relicHp = (l.relicHp || 0) + 6;
        l.wu += 2;
        log(s, 'omen', '你在蒲团底下摸到半卷残章。上面只有三行字，看了好些年。');
        return ['得残章 · 攻 +12% · 气血上限 +6', '残章只剩三行。你把它记住了，纸就散了。'];
      }
      l.wu += 1 * flow;
      log(s, 'deed', `你在洞里坐了${flow > 1 ? `${flow} 年` : '一年'}。出来时，鞋底长的青苔蹭在门槛上。`);
      return [`悟 +${flow}`, '什么都没发生。这是最好的一年。'];
    },
  },
  {
    id: 'gather',
    t: '后山采药',
    s: '药 +2 · 16% 遇袭 · 3% 大凶',
    run: (s, flow = 1) => {
      const l = ensure(s);
      if (Math.random() < 0.03) {
        const left = yearsLeft(s);
        // 后山不是只有临终那几年才吃人：境界越高，山里的东西越认得你。
        // 余寿厚时按余寿折一把（越到后面折得越狠），大限将近或金丹以上才真会回不来。
        const deadly = left <= 30 || (realmIndex(s) >= 2 && Math.random() < 0.35);
        if (!deadly) {
          const cut = Math.max(3, Math.min(24, Math.round(left * 0.08)));
          // 意外占的「主观时间」不变，但此境里三天三夜折出来的实年要按光阴倍率放大——
          // 境界越高，后山一回越亏，这才是「奇遇越境越亏」的另一半
          const lost = cut * flow;
          spend(s, lost, true);
          log(s, 'omen', '后山有什么东西拖住了你。你挣了三天三夜才回来。');
          return [`死里逃生（折寿 ${lost} 年）`, `石缝里伸出一只手。你挣开的时候，指甲断了三根，鞋留在原地。这${lost}年就这么没了。`];
        }
        l.year = l.span; // 死在山上：没有第二次，下一世才带着遗泽回来
        log(s, 'omen', '你在后山被拖走了。没有人找到你。');
        return ['寿元尽了', '石缝里伸出一只手。你再没有回来。'];
      }
      if (Math.random() < 0.16) {
        const lost = 2 * flow; // 遇袭同理：此境里「丢两天」折成 flow 倍实年
        spend(s, lost, true);
        addItem(s, 'herb', 1); // 写「药 +1」就得真给一株，不能只写不落袋
        log(s, 'omen', '后山采药时撞上了东西。你丢了两年。');
        return ['药 +1', `你在石缝里看见一双眼睛。跑回来的时候，鞋掉了一只，手里还攥着一株。（折寿 ${lost} 年）`];
      }
      addItem(s, 'herb', 2);
      log(s, 'deed', '你在后山采了两株药。石缝里的草比去年少。');
      return ['药 +2', '雾很重，你只采到两株。够一回炉了。'];
    },
  },
  {
    id: 'errand',
    t: '替宗门跑腿',
    s: '功德 +8',
    chip: (flow = 1) => `功德 +${8 * flow} · 灵石 +${6 * flow}`,
    run: (s, flow = 1) => {
      // 加功德只走 gainMerit，封顶后直接截断——练气期攒到门槛就别想再堆，
      // 该去破境才能继续涨。「到顶转悟」不行：悟也进 daoOf，等于没封。
      const got = gainMerit(s, 8 * flow);
      if (got <= 0) {
        // 封顶时别只回一句「功德 +0」，玩家会以为是坏了：
        // 有功名在身却涨不动，要么该破境，要么是业力把道行抵住了。
        const l = ensure(s);
        log(s, 'deed', '你替宗门跑了一年腿。名册上没有你的空位了。');
        return ['功德已满', (l.karma || 0) > 0
          ? `功德已到这一境的顶，可账上还背着 ${l.karma} 桩业。业力按道行抵，光跑腿垫不回来——得去闭关攒悟。`
          : '功德已到这一境的顶。再往上记，得先破了这一境。'];
      }
      log(s, 'deed', '你替宗门跑了一年腿。没人记得你跑过哪儿。');
      // 跑腿是宗门按趟结钱的活：灵石是日常最稳的进项，比五年一领的月俸快得多
      const pay = addLingshi(s, 6 * flow);
      return [`功德 +${got} · 灵石 +${pay}`, '事很杂，也很琐碎。做完没有人说谢。'];
    },
  },
  {
    id: 'copy',
    t: '抄一夜经',
    s: '悟 +2 · 22% 抄岔',
    chip: (flow = 1) => `悟 +${2 * flow} · 22% 抄岔`,
    run: (s, flow = 1) => {
      const l = ensure(s);
      if (Math.random() < 0.22) {
        const before = l.wu || 0;
        l.wu = Math.max(0, before - 1);
        log(s, 'omen', '你抄岔了一卷经。夜里做梦，梦里那个字一直在走。');
        // 悟已经见底时写「悟 −1」是在骗人：实际一点没掉
        return [before > l.wu ? '悟 −1' : '白抄一夜', '抄到后半夜，你发现自己把一整卷都抄反了。'];
      }
      l.wu += 2 * flow;
      log(s, 'deed', '你抄了一夜经。灯芯短了一寸。');
      return [`悟 +${2 * flow}`, '手是酸的，心是静的。'];
    },
  },
  {
    id: 'visit',
    t: '去访一个人',
    s: '亲疏 +2',
    chip: (flow = 1) => `亲疏 +${2 * flow}`,
    run: (s, flow = 1) => {
      // 先访人物志里的人：托了事的优先，其次最熟的。这一格才和左边那栏连得上
      const t = mindTarget(s);
      const id = t ? t.id : knownPerson(s);
      if (id) {
        const d = personDefOf(s, id);
        const p = personOf(s, id);
        const line = (d.lines || {})[lineIndex(p.favor)] || '他说了句什么，风把它吹散了。';
        const got = addFavor(s, id, 2 * flow);
        log(s, 'bond', `你去看了一次${d.name}。`, id);
        return [`${d.name} 亲疏 +${got}`, line];
      }
      const l = ensure(s);
      const folk = (l.folk || []).filter((f) => f.state === '在山里');
      if (!folk.length) {
        addItem(s, 'pill', 1);
        log(s, 'deed', '你想去访一个人，走了一圈，门都关着。回来时买到了一颗丹。');
        return ['丹 +1', '你想找的人都不在。倒是下山时在摊上捡了颗便宜的丹。'];
      }
      const f = folk[Math.floor(Math.random() * folk.length)];
      // 人情和上面的人物亲疏一样封在 8：到顶了就报实际涨的那点，别写「+2」其实 +0
      const beforeBond = f.bond || 0;
      f.bond = Math.min(8, beforeBond + 2 * flow);
      const gotBond = f.bond - beforeBond;
      log(s, 'bond', `你去看了一次${f.name}。`, f.id);
      return [`${f.name} 人情 +${gotBond}`, '话不多。走的时候他送了你两步。'];
    },
  },
  {
    id: 'sleep',
    t: '睡一年',
    s: '气血回满',
    heal: true, // 由 UI 在结算后真正回血：life 层不碰 vitals，免得互相 import
    run: (s, flow = 1) => {
      // 这一格在金丹以上是「一晃好几年」，不能还写「睡了一年」——玩家会以为自己只花了 1 年。
      const spell = flow > 1 ? `${flow} 年` : '一年';
      log(s, 'deed', `你睡了${spell}。醒来的时候，窗纸换过了。`);
      return ['气血回满', flow > 1
        ? `这一格过去 ${flow} 年，你什么都没做。也算一种过法。`
        : '这一年你什么都没做。也算一种过法。'];
    },
  },
  /* ---- 新增四张：原来六张固定牌 + 两张活牌，一年只有三种过法。
   * 下面这四张把"日子"摊开：教人、换东西、修家伙、守夜。
   * 每一张都在高境界换一套说法——同一个动作，二十岁做和两百岁做不是一回事。 ---- */
  {
    id: 'teach',
    t: '教一年课',
    when: (s) => !!s.spirit && ensure(s).year >= START_YEAR + 3, // 测灵根并完成三年试修后，才会派到教课的差事
    s: '功德 +6 · 灵石 +5',
    chip: (flow = 1) => `功德 +${6 * flow} · 灵石 +${5 * flow}`,
    run: (s, flow = 1) => {
      const l = ensure(s);
      const old = realmIndex(s) >= 2; // 金丹以上：不是教蒙童，是开一次讲
      const got = gainMerit(s, 6 * flow);
      const pay = addLingshi(s, 5 * flow);
      log(s, 'deed', old
        ? `你讲了一${flow > 1 ? flow + ' 场' : '年'}道。山下来了十几个人，没人敢出声。`
        : `你在山脚教了${flow > 1 ? flow + ' 年' : '一年'}书。孩子们只记得住你的姓。`);
      return [`功德 +${got} · 灵石 +${pay}`, old
        ? '讲完没有人鼓掌。散场以后，有人在后面跟着你走了半里地。'
        : '孩子们只记得住你的姓。记得也挺好。'];
    },
  },
  {
    id: 'trade',
    t: '下山换些东西',
    s: '灵石 +10 左右',
    chip: (flow = 1) => `灵石 +${8 * flow}~${18 * flow}`,
    run: (s, flow = 1) => {
      const l = ensure(s);
      const old = realmIndex(s) >= 2;
      const n = (8 + Math.floor(Math.random() * 11)) * flow;
      const got = addLingshi(s, n);
      const lines = [`灵石 +${got}`];
      // 换东西总会顺手带回点别的：一枚丹、一株药，或者一句闲话
      const roll = Math.random();
      if (roll < 0.25) {
        addItem(s, 'pill', 1);
        lines.push('丹 +1');
      } else if (roll < 0.5) {
        addItem(s, 'herb', 2);
        lines.push('药 +2');
      }
      log(s, 'deed', old
        ? '你替宗门去坊市采买。摊主认得你了，报了个实价。'
        : '你下山换东西，在摊上站了一个下午。');
      return [lines.join(' · '), old
        ? '摊主给你包东西用了两层布，怕路上颠坏。'
        : '换完东西还有余钱，你在摊前又站了一会儿，什么也没买。'];
    },
  },
  {
    id: 'mend',
    t: '修自己的家伙',
    s: '灵石 −6 · 悟 +2',
    chip: (flow = 1) => `灵石 −${6 * flow} · 悟 +${2 * flow}`,
    run: (s, flow = 1) => {
      const l = ensure(s);
      const cost = 6 * flow;
      const paid = Math.min(cost, l.lingshi || 0);
      addLingshi(s, -paid);
      l.wu += 2 * flow;
      log(s, 'deed', '你磨了一夜自己的家伙。');
      return [`灵石 −${paid} · 悟 +${2 * flow}`, paid < cost
        ? '东西没修完：材料只够一半。剩下那一半，你用别的顶上了。'
        : '磨了一夜。手上的茧厚了一层，家伙也顺手了。'];
    },
  },
  {
    id: 'watch',
    t: '替人守一夜',
    s: '灵石 +12 · 12% 出事',
    chip: (flow = 1) => `灵石 +${12 * flow} · 12% 出事`,
    run: (s, flow = 1) => {
      const l = ensure(s);
      const spell = flow > 1 ? `${flow} 夜` : '一夜';
      if (Math.random() < 0.12) {
        spend(s, flow, true); // 守夜出了事：多待了几天，手里的东西也丢了
        log(s, 'omen', '守夜出了事。你在天亮前才回到屋里，什么也没剩下。');
        return ['空手 · 折寿 ' + flow + ' 年', '夜里有人来过。你追出去，没追上。回来时天已经亮了。'];
      }
      const got = addLingshi(s, 12 * flow);
      l.wu += 1;
      log(s, 'deed', `你替人守了${spell}。天亮时对方给了你报酬。`);
      return [`灵石 +${got} · 悟 +1`, '天亮的时候你手里还是热的。'];
    },
  },
  /* ---- 两条路各自的年度动作：丹要卖，剑要练 ----
   * 没学丹的人不会看见卖丹；没剑的人不会看见练剑。
   * 它们不是新面板，是「这一年你拿它做了什么」。 ---- */
  {
    id: 'sell_dan', live: true,
    when: (s) => hasDanAccess(s) && pillStock(s) > 0,
    text: (s) => ({
      // 牌面写几颗，就卖几颗：熟手两枚、生手一枚，和 sellPills 用同一个数
      t: `去山下卖 ${sellPillCount(s)} 颗丹`,
      s: `丹 ${pillStock(s)} 颗 · 贩子挑刺`,
      note: `成色 ${bestPillQuality(s)} · 卖了就没了`,
    }),
    run: (s) => {
      const r = sellPills(s);
      if (!r.ok) return [r.why];
      return [
        `灵石 +${r.got} · 丹 −${r.n}`,
        r.haggled
          ? '贩子把丹举到光底下看了很久，说成色不匀。你知道他在压价，还是卖了。'
          : '贩子数完灵石，多看了你一眼：「下回有好的，先给我留着。」',
      ];
    },
  },
  {
    id: 'sword_drill', live: true,
    when: (s) => !!ensure(s).bag.sword,
    text: (s) => {
      const r = swordRankOf(s);
      const full = (ensure(s).swordIntent || 0) >= 30;
      return {
        t: `在剑冢练一年剑`,
        s: `${full ? '剑意已满' : '剑意 +2'} · 剑阶「${r.name}」`,
        note: r.n >= 4 ? '再练也只是守成' : `还差 ${SWORD_RANKS[r.n + 1].at - (r.wins || 0)} 场到「${SWORD_RANKS[r.n + 1].name}」`,
      };
    },
    run: (s) => {
      const l = ensure(s);
      // 剑意封顶后这一年只练手不生，别在结算里写「+2」其实一点没涨
      const before = l.swordIntent || 0;
      l.swordIntent = Math.min(30, before + 2);
      const got = l.swordIntent - before;
      const gain = got > 0 ? `剑意 +${got}` : '剑意已满';
      // 练剑也会伤人：不是每次都见血，但一年一年磨下去，总有一次收不住
      if (Math.random() < 0.12) {
        const w = addWound(s, { name: '剑冢磨出来的伤', years: 1, pen: 0.12, note: '虎口裂了，握剑时疼。' });
        log(s, 'omen', '你在剑冢练得太狠，虎口裂了。');
        return [`${gain} · 受伤`, `这一年你练到天黑。收剑的时候，${w.name}又开了。`];
      }
      log(s, 'deed', '你在剑冢练了一年剑。石头上多了几道新印子。');
      return [gain, got > 0
        ? '剑比去年顺手了。风从剑脊上过去，声音不一样。'
        : '剑意到了顶。这一年练的，只是让自己别忘了怎么握剑。'];
    },
  },
  /* ---- 情境牌：只有"眼下真有这事"才进候选，不会抽到一张空牌 ---- */
  {
    id: 'together',
    live: true,
    when: (s) => {
      const t = mindTarget(s);
      return !!t && personOf(s, t.id).joinYear !== ensure(s).year && !mindReady(s, t.mind);
    },
    text: (s) => {
      const t = mindTarget(s);
      if (!t) return { t: '去访一个人', s: '亲疏 +2', note: '山门里照旧的一件事' };
      return {
        t: `同${personDefOf(s, t.id).name}去办一件事`,
        s: `「${t.def.title}」往前一步`,
        note: `他托你的那件事，还挂在心上`,
      };
    },
    run: (s) => {
      const t = mindTarget(s);
      if (!t) return ['这一年山里静得很，没找着人。'];
      const r = doTogether(s, t.id);
      if (!r.ok) return [r.text];
      const lines = [`${r.mindTitle} · 走了一步`, r.text];
      if (r.party) lines.push(r.party);
      if (r.ready) lines.push('东西齐了，回去可以交差。');
      return lines;
    },
  },
  {
    id: 'patrol',
    live: true,
    when: (s) => partyOf(s).length > 0,
    text: (s) => {
      const m = partyMood(s);
      return {
        t: '与同行的人巡一趟山',
        s: `${partyOf(s).length} 人 · ${m.name}`,
        note: `同行：${partyOf(s).map((id) => personDefOf(s, id).name).join('、')}${m.note ? ` · ${m.note}` : ''}`,
      };
    },
    run: (s) => {
      const ids = partyOf(s);
      const power = partyPower(s);
      const mood = partyMood(s);
      const lines = [];
      for (const id of ids) {
        const d = personDefOf(s, id);
        // 亲疏封顶 100 后加不进去：报的是实际涨了多少，不做「+2 其实 +0」
        const got = addFavor(s, id, 2);
        lines.push(`${d.name} 亲疏 +${got}`);
      }
      // 队伍能打、又合得来，顺手带回材料的机会才高些：是「带谁」的差别
      if (Math.random() < Math.min(0.7, (0.3 + power * 0.02) * (mood.gain || 1))) {
        const key = ['herb', 'blood', 'bone'][Math.floor(Math.random() * 3)];
        addItem(s, key, 1);
        lines.push(`${(ITEMS[key] || {}).name || key} +1`);
      }
      const lead = ids.length ? personDefOf(s, ids[0]) : null;
      log(s, 'bond', `${ids.map((id) => personDefOf(s, id).name).join('、')}同你巡了一趟山。（${mood.name}）`, ids[0] || null);
      lines.push(mood.lines.patrol || (lead && (lead.combat?.win || lead.join)) || '一路无话，倒也不闷。');
      return lines;
    },
  },
];


/* 牌面下那一行小字：不是数值，是「这一年过起来是什么样」。
   活牌的这句由 text() 按眼下的人算，普通牌固定。 */
const YEAR_NOTES = {
  seclude: '洞里坐一年，什么都没发生',
  gather: '石缝里的草，一年比一年少',
  errand: '没人记得你跑过哪儿',
  copy: '灯芯短一寸，字要抄稳',
  visit: '走的时候，他送你两步',
  sleep: '窗纸换过了，什么也没做',
  teach: '孩子们只记得住你的姓',
  trade: '摊前站了一个下午',
  mend: '茧厚了一层，家伙顺手了',
  watch: '天亮时手里还是热的',
  sell_dan: '贩子的眼睛比火候还毒',
  sword_drill: '剑冢的石头上又多了几道印子',
};

/* 一年给三张牌：先留一张「眼前有事」的，其余不重复、尽量每次不一样。
   活牌最多一张，免得一年里把亲疏刷满；没有活牌时和原来一样抽。 */
export function yearChoices(state) {
  const l = ensure(state);
  const last = (l.flags && l.flags.lastChoices) || [];
  const avail = YEAR_POOL.filter((c) => !c.when || c.when(state));
  const fresh = avail.filter((c) => !last.includes(c.id));
  const pool = fresh.length >= 3 ? fresh.slice() : avail.slice();
  const picked = [];
  const pull = (from) => {
    if (!from.length) return;
    const c = from.splice(Math.floor(Math.random() * from.length), 1)[0];
    const i = pool.indexOf(c);
    if (i >= 0) pool.splice(i, 1);
    picked.push(c);
  };
  const live = pool.filter((c) => c.live);
  if (live.length) pull(live.slice());
  while (picked.length < 3 && pool.length) {
    const plain = pool.filter((c) => !c.live);
    pull(plain.length ? plain : pool);
  }
  l.flags = l.flags || {};
  l.flags.lastChoices = picked.map((c) => c.id);
  return picked.map((c) => {
    // 有 chip 就按此境光阴倍率现算牌面收益，别让高境玩家看着「悟 +1」误判性价比
    let info = { t: c.t, s: c.chip ? c.chip(yearFlowOf(state)) : c.s, note: YEAR_NOTES[c.id] || '' };
    if (c.text) {
      try { info = Object.assign(info, c.text(state) || {}); }
      catch { /* 一张牌算不出来，不该让整年的抉择打不开 */ }
    }
    // note 只是牌面小字，live 才是「这张牌因眼下的人而来」的标记，两者别混
    return { id: c.id, t: info.t, s: info.s, note: info.note || '', live: !!c.live };
  });
}

/* 用掉这一年 */
export function pickYear(state, id, flow = 1) {
  const c = YEAR_POOL.find((x) => x.id === id);
  if (!c) return { lines: ['这一年白过了。'], heal: false };
  // 旧面板或外部调用也不能绕过抽卡时的身份、进度条件。
  if (c.when && !c.when(state)) return { lines: ['眼下还轮不到你做这件事。'], heal: false };
  const lines = c.run(state, flow) || [];
  // 高阶一晃数年：沙漏替你把一格翻成好几年，可牌面只回报「做了什么」，
  // 那些没写进任何事里的年头，留一句随想，别让时间白白空着。
  if (flow > 1) lines.push(QUIET[Math.floor(Math.random() * QUIET.length)]);
  return { lines, heal: !!c.heal };
}

/* ============================== 年度行动（G-01） ==============================
 * 底栏六种真行动：静修 / 游历 / 访友 / 营生 / 探秘境 / 休养。
 * 每种最多三个选项，选项定义在 data_actions.js；这里只管：
 *   1) 按当前局面过滤并给出最多三个可选项（含「写清结果」的预览）
 *   2) 结算这一年：先走一岁（spend），再执行选项的 run
 *   3) 按前后差值汇总「做了什么 / 得到什么 / 付了什么」——不靠文案猜账
 * 失败只损失资源 / 伤 / 光阴，不清空进度、不重置这一世。 */

function actionPersonName(state, id) {
  const l = ensure(state);
  const base = personDef(id);
  if (base) return base.name;
  const f = (l.folk || []).find((x) => x && x.id === id);
  if (f && f.name) return f.name;
  const c = Object.values(state.cast || {}).find((x) => x && x.id === id);
  if (c && c.name) return c.name;
  return id;
}

function actionVisitLine(state, id) {
  const d = personDefOf(state, id);
  const p = personOf(state, id);
  return (d.lines || {})[lineIndex(p.favor)] || '他说了句什么，风把它吹散了。';
}

function actionAnyPerson(state) {
  const l = ensure(state);
  return PEOPLE_ORDER.find((id) => !isGone(l, id)) || null;
}

function actionSnapshot(state) {
  const l = ensure(state);
  const fav = {};
  for (const [id, p] of Object.entries(l.people || {})) fav[id] = Number(p.favor) || 0;
  const folk = {};
  for (const f of l.folk || []) if (f && f.id) folk[f.id] = Number(f.bond) || 0;
  const namedPills = Object.values(l.items || {}).reduce((a, n) => a + (Number(n) || 0), 0);
  return {
    span: l.span,
    lingshi: l.lingshi || 0,
    wu: l.wu || 0,
    karma: l.karma || 0,
    merit: Number(state.merit) || 0,
    swordIntent: l.swordIntent || 0,
    bag: { ...(l.bag || {}) },
    namedPills,
    wounds: (l.wounds || []).map((w) => (w && w.name) || '').filter(Boolean),
    fav,
    folk,
  };
}

function actionDiff(before, after, state) {
  const got = [];
  const paid = [];
  // 增减都归位：变多写「得到」，变少写「付出」，不把负数混进得到里。
  const change = (label, n, unit = '') => {
    if (!Number.isFinite(n) || !n) return;
    if (n > 0) got.push(`${label} +${n}${unit}`);
    else paid.push(`${label} -${Math.abs(n)}${unit}`);
  };
  change('寿元上限', after.span - before.span, ' 年');
  const dKarma = after.karma - before.karma;
  if (dKarma > 0) paid.push(`业力 +${dKarma}`);
  else if (dKarma < 0) got.push(`业力 -${Math.abs(dKarma)}`);
  change('道行', after.merit - before.merit);
  change('悟', after.wu - before.wu);
  change('灵石', after.lingshi - before.lingshi);
  change('剑意', after.swordIntent - before.swordIntent);
  change('丹', after.namedPills - before.namedPills);
  const bagKeys = new Set([...Object.keys(before.bag), ...Object.keys(after.bag)]);
  for (const k of bagKeys) {
    if (k === 'sword') continue;
    const d = (Number(after.bag[k]) || 0) - (Number(before.bag[k]) || 0);
    if (d) change((ITEMS[k] || {}).name || k, d);
  }
  const favKeys = new Set([...Object.keys(before.fav), ...Object.keys(after.fav)]);
  for (const id of favKeys) {
    const d = (after.fav[id] || 0) - (before.fav[id] || 0);
    if (d) change(`${actionPersonName(state, id)} 亲疏`, d);
  }
  const folkKeys = new Set([...Object.keys(before.folk), ...Object.keys(after.folk)]);
  for (const id of folkKeys) {
    const d = (after.folk[id] || 0) - (before.folk[id] || 0);
    if (d) change(`${actionPersonName(state, id)} 人情`, d);
  }
  const count = (arr) => arr.reduce((m, n) => { m[n] = (m[n] || 0) + 1; return m; }, {});
  const bW = count(before.wounds);
  const aW = count(after.wounds);
  for (const n of Object.keys(aW)) {
    if ((aW[n] || 0) > (bW[n] || 0)) paid.push(`受伤：${n}`);
  }
  for (const n of Object.keys(bW)) {
    if ((bW[n] || 0) > (aW[n] || 0)) got.push(`养好旧伤：${n}`);
  }
  return { got, paid };
}

const ACTION_API = {
  ensure, spend, addItem, addLingshi, addFavor, addWound, healWound, eatPill,
  gainMerit, log, realmIndex, personDefOf, personOf, favorOf, isGone,
  mindTarget, knownPerson, anyPerson: actionAnyPerson, doTogether, mindReady,
  partyOf, partyMood, partyPower, sellPills, sellPillCount, pillStock,
  bestPillQuality, swordRankOf, visitLine: actionVisitLine, hasDanAccess,
  riskRate: riskRateParts, riskCheck,
};

/** 首年默认推荐：先测灵根，或出门游历。 */
export function recommendedAction(state) {
  const l = ensure(state);
  const hasSpirit = !!(state.spirit && state.spirit.purity);
  if (!hasSpirit) return { id: 'travel', label: '测灵根 / 游历', hint: '先去广场测灵根；也可以先出门游历一年。' };
  if (l.year <= START_YEAR + 1) return { id: 'travel', label: '游历', hint: '头一年先出门走走，见闻和机缘都在路上。' };
  return null;
}

/** 某项年度行动当前可选的 1–3 个选项；每个选项带写清结果的 preview。 */
export function actionOptions(state, actionId) {
  const action = ANNUAL_ACTIONS[actionId];
  if (!action) return [];
  ensure(state);
  const flow = yearFlowOf(state);
  const ctx = { state, flow, api: ACTION_API };
  const list = [];
  for (const o of action.options || []) {
    let ok = true;
    try {
      if (o.when && !o.when(ctx)) ok = false;
    } catch { ok = false; }
    if (!ok) continue;
    let preview = '';
    try {
      preview = typeof o.preview === 'function' ? o.preview(ctx) : (o.preview || '');
    } catch { preview = ''; }
    list.push({
      id: o.id,
      actionId,
      label: o.label,
      order: o.order === undefined ? 50 : o.order,
      preview: preview || `耗 ${flow} 年 · 结果看当时情形`,
      entry: o.entry || null,
    });
  }
  list.sort((a, b) => a.order - b.order);
  return list.slice(0, 3).map(({ order, ...rest }) => rest);
}

/** 底栏六种年度行动的当前状态（给 UI 画按钮）。 */
export function actionList(state) {
  ensure(state);
  const rec = recommendedAction(state);
  return ANNUAL_ACTION_ORDER.map((id) => {
    const a = ANNUAL_ACTIONS[id];
    const options = actionOptions(state, id);
    return {
      id: a.id, name: a.name, glyph: a.glyph, sub: a.sub, desc: a.desc,
      cost: a.cost, reward: a.reward, risk: a.risk, pool: a.pool,
      options: options.length,
      recommended: !!(rec && rec.id === id),
      recommendHint: rec && rec.id === id ? rec.hint : '',
    };
  });
}

/** 结算一项年度行动。返回 { ok, did, got, paid, lines, heal, eventPool, entry? }。 */
export function resolveAction(state, actionId, optionId, opts = {}) {
  const action = ANNUAL_ACTIONS[actionId];
  if (!action) return { ok: false, error: '没有这一项年度行动。' };
  const available = actionOptions(state, actionId);
  const shown = available.find((o) => o.id === optionId);
  const def = (action.options || []).find((o) => o.id === optionId);
  if (!shown || !def) return { ok: false, error: '这件事眼下做不成。' };
  const l = ensure(state);
  if (def.entry) {
    return {
      ok: true, actionId, optionId, optionLabel: shown.label, actionName: action.name,
      entry: def.entry, noYear: true,
      did: `你朝${def.entry.label || shown.label}走去。`,
      got: [], paid: [], lines: [], heal: null, eventPool: null,
    };
  }
  const flow = yearFlowOf(state);
  const yearBefore = l.year;
  if (!opts.free) spend(state, 1);
  let totalYears = l.year - yearBefore;
  if (isDead(state)) {
    return {
      ok: true, actionId, optionId, optionLabel: shown.label, actionName: action.name,
      did: '寿元走到头了。', got: [], paid: totalYears > 0 ? [`寿元 -${totalYears} 年`] : [],
      lines: ['这一年，是最后一格。'], heal: null, eventPool: action.eventPool || null, dead: true,
    };
  }
  const before = actionSnapshot(state);
  let out = {};
  // G-05 苦修者：静修行动所得道行 +25%；其它行动原样。只包 api，不改数据文件。
  const api = actionId === 'seclude' && fates.secludeMul(state) !== 1
    ? { ...ACTION_API, gainMerit: (s, n) => gainMerit(s, n * fates.secludeMul(s)) }
    : ACTION_API;
  clearLastCheck();
  try {
    out = def.run({ state, flow, api, opts }) || {};
  } catch (err) {
    console.warn('year action failed', err);
    out = { did: `${shown.label}这件事没做成。`, lines: ['半途出了岔子，但人还在。'] };
  }
  const check = lastCheckResult();
  const after = actionSnapshot(state);
  const diff = actionDiff(before, after, state);
  const merge = (a, b) => [...new Set([...(a || []), ...(b || [])])];
  const got = merge(diff.got, out.gain);
  const paid = merge(diff.paid, out.cost);
  totalYears = l.year - yearBefore;
  if (totalYears > 0) paid.unshift(`寿元 -${totalYears} 年`);
  const res = {
    ok: true, actionId, optionId, optionLabel: shown.label, actionName: action.name,
    did: out.did || `你花一年做了「${shown.label}」。`,
    got, paid, lines: out.lines || [], heal: out.heal || null,
    tone: out.tone || '', eventPool: out.eventPool ?? (action.eventPool || null),
    dead: false, check: check || null,
  };
  if (!opts.noDuel && !isDead(state)) {
    const offer = duelOfferForAction(state, actionId, optionId, opts);
    if (offer) res.duel = offer;
  }
  return res;
}

/* =============================== 下一步 ===============================
 * 底栏那一行不是装饰：它得回答「现在最该去哪儿」。
 * 按"会失去的东西"排优先级：会过期的 > 能到手的 > 主线 > 长线。
 * 这里只指路、不改状态；UI 拿 panel / scene / person 决定点一下去哪里。
 * 所有分支都从当前局面算，所以破境之后、人物线走到一半、临终前都有话说。 */
const SCENE_LABEL = {
  gate: '山门', map: '舆图', plaza: '宗门广场', library: '藏经阁', alchemy: '丹房',
  sword: '剑冢', realm: '后山秘境', tribulation: '渡劫台', forest: '迷雾森林', cave: '洞府',
};

export function nextStep(state) {
  const l = ensure(state);
  const done = state.done || {};
  const left = yearsLeft(state);
  const minds = l.mind || [];
  const go = (label, sub, to, urgent) => Object.assign({ label, sub, urgent: !!urgent }, to || {});
  const short = (s, n) => (s.length > n ? s.slice(0, n - 1) + '…' : s);

  // 1 东西齐了：先了结，别拖到过期
  const ready = minds.find((m) => mindReady(state, m));
  if (ready) {
    const d = mindDef(ready.id) || {};
    return go(short(`了结「${d.title || '那件事'}」`, 14),
      `东西齐了 · 去${SCENE_LABEL[d.scene] || '原处'}交给${mindWho(state, ready).name}${left <= 8 ? ` · 只剩 ${left} 年` : ''}`,
      { panel: 'mind' }, left <= 8);
  }

  // 2 快到期的：说清"还差什么"，比只喊一句快过期有用
  const soon = minds.filter((m) => mindLeft(state, m) <= 2)
    .sort((a, b) => mindLeft(state, a) - mindLeft(state, b))[0];
  if (soon) {
    const d = mindDef(soon.id) || {};
    const n = mindLeft(state, soon);
    const miss = mindNeed(state, soon).find((x) => !x.ok);
    const cost = mindCost(state, soon).find((x) => !x.ok);
    const lack = miss ? `还差 ${miss.text}` : cost ? `还差 ${cost.name}×${cost.need - cost.have}` : '去看看还差什么';
    return go(short(`赶在期限内：${d.title || '那件事'}`, 15), `${lack} · ${n ? `只剩 ${n} 年` : '今年到期'}`,
      { panel: 'mind' }, true);
  }

  // 2.5 伤重：闭关被拖着。先去养一处，别硬坐——这条只在真疼的时候出现
  const pen = woundPenalty(state);
  if (pen >= 0.3 && !isDead(state) && left > 2) {
    const n = (l.wounds || []).filter((w) => (w.until || 0) >= l.year).length;
    return go('先去养伤', `旧伤 ${n} 处 · 闭关被拖慢 ${Math.round(pen * 100)}%`, { panel: 'bio' });
  }

  // 3 开局那几步：灵根 → 手艺 → 剑 → 信物 → 一炉丹
  // 灵根永远排第一（没测根下面全是空话）；其余四条挪到 4.5 去了——
  // 它们以前横在所有指引前面，玩家只要没进过藏经阁，
  // 底栏几千年都是「去藏经阁学一门手艺」，破境和渡劫那句永远轮不到。
  if (!state.spirit) return go('去广场测灵根', '灵根定了，路才有数', { panel: 'gate' });

  // 3.1 灵根已测、愿未立：十八岁前只提示等；十八岁起直接点开立愿卡，
  //     不再把玩家支去广场——广场没有立愿入口，立愿只在年岁推进的卡里。
  if (!l.run || !l.run.key) {
    if (l.year < 18) {
      return go('等十八岁立愿', '到十八岁会问你：结丹 / 报仇 / 护山 / 寻人 · 想先备药可去迷雾森林采药', null);
    }
    return go('立下这一世的愿', '选一项：结丹 / 报仇 / 护山 / 寻人', { card: 'goal_pick' });
  }

  // 3.6 门后：化神不是到顶，是站到了门口。把通关条件写在指引里，最后一条路
  if (realmIndex(state) >= RANKS.length - 1) {
    if (minds.length) {
      return go('了结心上还挂着的事', `门开要心事尽 · 还挂着 ${minds.length} 件`, { panel: 'mind' });
    }
    const d = daoOf(state);
    if (d < GATE_DAO) {
      return go('把道行再往深里修', `门开要道行 ${GATE_DAO} · 现在 ${d}`, { panel: 'breakthrough' });
    }
    // 道行、心事都齐了，指引跟着门的状态走：开着就去撞，关了就过日子
    if (flagOf(state, 'gateOpen')) {
      return go('后山的门开着', '去各处走走，那张卡会找到你', null, true);
    }
    if (flagOf(state, 'gateClosed')) {
      return go('门关上了', '此生就这样过吧。把日子过完', null);
    }
    return go('等门开 · 命簿还差几成', '道行够了 · 心事了了 · 命簿录满四成，门会开在后山', { panel: 'codex' });
  }

  // 4 道行顶到这一境：破境是唯一的出口；余寿不够就直说，不让人白跑
  const cap = daoCap(state);
  const dao = daoOf(state);
  const nx = REALMS[Math.min(REALMS.length - 1, realmIndex(state) + 1)];
  if (cap !== Infinity && dao >= cap - 1) {
    // 道行顶到头，破境却还有一道门不在洞里：先说清是哪一道，别让人年年往洞府跑。
    // 模拟里有一世在金丹门口空转了两百多年，底栏一直写「去洞府破境」，
    // 而真正拦路的是「没站过大比」和「雷已经落过一次」。
    if (nx.name === '金丹' && !(l.dsl.done >= 1)) {
      return go('先上一次大比的台', `金丹要站过台 · 道行 ${dao}/${nx.dao} 已经够了`, { panel: 'dsl' }, true);
    }
    if (nx.name === '元婴' && !state.tribulation) {
      return go('上渡劫台走一趟', `元婴之前要应一道雷 · 台下道行 ${dao} 已够`, { panel: 'tribulation' }, true);
    }
    if (nx.name === '元婴' && !state.tribulation.ok) {
      // 一世只掷一次，掷坏了就没有第二遍。这里不能再说「去破境」——那是一扇已经烧掉的门。
      return go('这一世到金丹为止', '雷落过一次，不应。元婴此生无路 · 把日子过完', { panel: 'bio' });
    }
    // 这一句以前把人指去渡劫台。那一刻台上要么说「还差一点」，要么一道雷把这世结算掉——
    // 而卡着人的其实是日子不够。能添日子的只有那几笔：丹、道侣那句没问出口的「借几年」、旧伤的药。
    if (left <= nx.cost) {
      const way = pillStock(state) > 0 ? '丹还有一颗没吃'
        : l.daoLv ? '道侣那里有一句「借几年」还没问出口' : '寿元得从日子外头借了';
      return go('余寿不够闭这一关', `破 ${nx.name} 要 ${nx.cost} 年，你只剩 ${left} 年 · ${way}`, { panel: 'bio' }, true);
    }
    return go('去洞府破境', `${nx.name} · 三选一 · 闭关 ${nx.cost} 年 · 稳破 ${Math.round((1 - breakRisk(state)) * 100)}%`,
      { panel: 'breakthrough' });
  }

  // 4.5 开局那几步挪到这里：手艺 → 剑 → 信物 → 一炉丹。
  // G-12：新法（G-03 丹道/制符）不靠旧师承，指引统一指向炼丹房；
  // 旧师承只作旧法保留，不再拦着新玩家去学手艺。
  const oldPaths = Object.keys((l.craft || {}).paths || {}).length;
  const alchDone = !!(l.alchemy && (l.alchemy.crafts || 0) > 0);
  if (!oldPaths && !alchDone) return go('去炼丹房学一门手艺', '丹道 / 制符 · 选方投料看火候（新法不需师承）', { panel: 'alchemy' });
  if (!done.sword) return go('去剑冢拔一剑', '剑决定后面怎么走', { panel: 'sword' });
  if (!done.realm) return go('去后山秘境找信物', '门后九格，三年一次', { panel: 'realm' });
  if (!done.alchemy) return go('去丹房炼一炉', '选一张方子，投料，看火候', { panel: 'alchemy' });

  // 5 甲子开窗：一甲子就这一回
  const jz = jiaziInfo(state);
  if (jz.open && !jz.entered) {
    return go('趁潮汐开门进后山', `窗口到 ${jz.closeAt} 岁 · 进去要 ${JIAZI_COST} 年`, { panel: 'world' }, true);
  }

  // 5.5 两个人的事：人没齐就先指路去邀，别让人跑去别处空跑一趟
  if (minds.length < MIND_MAX) {
    const hung = minds.find((m) => {
      const d = mindDef(m.id);
      return d && d.party && !partyReady(state, d);
    });
    if (hung) {
      const d = mindDef(hung.id);
      const miss = partyMissing(state, d)[0];
      if (miss) return go(`再邀${personDefOf(state, miss).name}同行`, `${d.title} · 这件事得两个人`, { person: miss });
    }
    const ids = partyOf(state);
    const pair = MINDS.filter((d) => d.party && ids.length === 1 && d.party.includes(ids[0])
      && !l.mindDone[d.id] && !l.mindLost[d.id]
      && !minds.some((m) => m.id === d.id) && !partyReady(state, d)
      && (!d.when || d.when(l, state)))
      .sort((a, b) => (b.weight || 0) - (a.weight || 0))[0];
    if (pair) {
      const miss = partyMissing(state, pair)[0];
      if (miss) return go(`再邀${personDefOf(state, miss).name}同行`, `${pair.title} · 这件事得两个人`, { person: miss });
    }
  }

  // 6 有人在地方上等你：人物线得走过去才会发生，不该只躺在侧栏里
  if (minds.length < MIND_MAX) {
    const offer = MINDS.filter((d) => d.scene && !l.mindDone[d.id] && !l.mindLost[d.id]
      && !minds.some((m) => m.id === d.id)
      && mindChainReady(l, d)
      && mindNpcKnown(l, d)
      && (!d.when || d.when(l, state))
      && (!d.npc || !isGone(l, d.npc))
      && partyReady(state, d))
      .sort((a, b) => (b.weight || 0) - (a.weight || 0))[0];
    if (offer) {
      const who = offer.party ? partyNames(state, offer).join('、')
        : offer.npc ? (NPCS[offer.npc] || {}).name : '有人';
      return go(`去${SCENE_LABEL[offer.scene] || '山里'}走走`, `${who}有话说 · ${offer.title}`,
        { scene: offer.scene });
    }
  }

  // 7 手上还挂着事：不催，只提示下一步去哪做
  if (minds.length) {
    const d = mindDef(minds[0].id) || {};
    const miss = mindNeed(state, minds[0]).find((x) => !x.ok);
    return go(short(`接着办「${d.title || '那件事'}」`, 14),
      `${d.hint || (miss ? miss.text : '看看还差什么')} · 还有 ${mindLeft(state, minds[0])} 年`,
      { panel: 'mind' });
  }

  // 8 攒道行：写清还差多少、从哪儿来
  if (dao < (nx.dao || 0)) {
    return go('攒道行', `${dao}/${nx.dao} 到 ${nx.name} · 炼丹、了心事、同行都算`, { panel: 'seclude' });
  }

  // 9 长线：还有人没走到底。带一句"离下一档差多少"，让亲近本身也是目标
  const folks = personList(state).filter((p) => !p.gone && p.met && SCENE_LABEL[p.scene] && p.favor < 85)
    .sort((a, b) => b.favor - a.favor);
  if (folks.length) {
    const p = folks[0];
    const next = favorNext(state, p.id);
    return go(`去${SCENE_LABEL[p.scene]}看看${p.name}`,
      `${p.tier.name} · 离「${next ? next.name : '更近一些'}」还差 ${(next ? next.at : 100) - p.favor} 分`,
      { person: p.id });
  }

  return go('去渡劫台看看', '路都走过了，上去一趟', { panel: 'tribulation' });
}

/* ----------------------------- 未了的事 -----------------------------
 * 玩家做过的事里，还悬着没落地的那几件。
 * 只看记号：有记号 = 这件事发生过；后续卡是否已经出现 = 是否已了。
 * 目的是让人知道"我在等什么"——而不是等一张随机卡。
 */
const THREADS = [
  { k: 'lend_herb', t: '你借出去的那株药，还没回来', sub: '同门说会还。当时他手是抖的。', wait: true, done: ['c_herb_return', 'c_herb_debt'] },
  { k: 'herb_friend', t: '他那句「我记着」，你还没等到', sub: '你只收了一株，多的退回去了。', wait: true, done: ['c_herb_leave'] },
  { k: 'herb_sword', t: '他的剑还在你手里', sub: '他说山外有条线断了，回来再取。', wait: true, done: ['c_herb_orphan'] },
  { k: 'refuse_herb', t: '你拒过一个同门的药', sub: '他再没来借过。', wait: false, done: ['c_refuse_later'] },
  { k: 'dog_friend', t: '山门那条黄狗还认得你', sub: '它把下巴搁在你鞋上睡过。', wait: true, done: ['c_dog_box', 'c_dog_old'] },
  { k: 'dog_buried', t: '照壁下埋着一条狗', sub: '土是你一铲一铲填回去的。', wait: false, done: ['c_dog_grass'] },
  { k: 'oldman_led', t: '那个背柴的老人，你只见过一次', sub: '他一路都在看你。', wait: false, done: ['c_oldman_son'] },
  { k: 'boy_in', t: '那个背柴的年轻人，欠你一句话', sub: '他入外门那天，是你在执事面前开的口。', wait: true, done: ['c_boy_stand'] },
  { k: 'noodle_kind', t: '山下那碗面，你还欠一句谢', sub: '你多留了一文钱，他没收。', wait: false, done: ['c_noodle_back'] },
  { k: 'cat_led', t: '剑冢的猫带你去看过一块断碑', sub: '碑上的名字磨平了。', wait: true, done: ['c_cat_again'] },
  { k: 'swordspot', t: '断碑的位置你记着', sub: '碑背面的字，你还没刮干净。', wait: true, done: ['c_cat_dig'] },
  { k: 'd_village', t: '山门外那个求药的人，你没再见过', sub: '他说村里孩子烧得说胡话。', wait: false, done: ['c_village_thanks'] },
  { k: 'd_wine', t: '那壶酒还搁在架上', sub: '同门捎来的，说山上人不喝这个。', wait: false, done: ['c_wine_open'] },
  { k: 'mount_rain', t: '雨夜里它给你挪过一块干地方', sub: '马棚的檐下，只站得下你们俩。', wait: true, done: ['c_mount_after'] },
];

export function openThreads(state) {
  const l = ensure(state);
  const flags = (l.story && l.story.flags) || {};
  const seen = l.seen || {};
  const out = [];
  for (const th of THREADS) {
    const at = flags[th.k];
    if (at === undefined || at === null || at === false) continue;
    if (th.done.some((id) => seen[id])) continue;
    const yr = typeof at === 'number' ? Math.max(0, l.year - at) : 0;
    out.push({ k: th.k, title: th.t, sub: th.sub, years: yr, wait: !!th.wait, at: typeof at === 'number' ? at : 0 });
  }
  // 在等下文的排前面；等得越久越靠上——它更该在那儿了
  out.sort((a, b) => (b.wait - a.wait) || (b.years - a.years));
  return out;
}

/* R-34 X-03 · 删卡审计执行：只删可替代的短填充卡（无旗标、无链、非骨架/结局/H 轨）。
 * 旧→新：EVENTS 829 → 732（删 97 张；清单见 docs/handoff/EVENT_AUDIT_R34.md）。 */
