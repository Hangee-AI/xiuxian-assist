/* 灵墟 · 命格数据（G-05）
 * ------------------------------------------------------------------
 * 命格是「开局写在骨头里的一条路」：每世开头三选一（≥12 个），
 * 每个都有一条长处 + 一条短处。它不是称号，也不是纯百分比：
 *   - 开局属性 / 资源真改；
 *   - 事件抽卡权重改（bias），同样一年会撞见不同的事；
 *   - 事件卡上会多出一条「命格抉择」（fates.js 注入，选项与后果都不同）；
 *   - 接进斗法 / 丹道 / 后山寻物 / 账本 / 结局判定（见 fates.js 的 hooks）；
 *   - 多周目用 K-09 遗泽里的「传承点」刷新三张、解锁传承命格。
 *
 * 与 l.fate（命里人）无关：命格存 l.fateCard，两者字段分开，老档默认都是空。
 * 本文件只放数据与文案；状态机、校验、联动在 fates.js。
 */

/* 首世默认推荐（不强制）：三张里必带它，标「推荐」，玩家仍可另选或先不选。 */
export const FATE_RECOMMEND = 'fuyuan';

/* 传承点规则（接 K-09，数值只写这一处） */
export const FATE_RULES = {
  rerollCost: 1,       // 刷新三张：1 点
  unlockCost: 1,       // 解锁一个传承命格：1 点
  points: {
    surviveYear: 25,   // 活到 25 岁：+1
    realmAt: 2,        // 金丹及以上：再 +1（realmIndex >= 2）
    ending: 1,         // 这一世有收场（渡劫 / 大限结局 / 出）：再 +1
  },
  fuyuanWard: 0.35,    // 福缘深厚：斗法落败时化险为夷的概率
  favorMulMin: 0.2,
  favorMulMax: 2,
};

export const FATE_ORDER = [
  'jiangu', 'yaoren', 'tiansha', 'fuyuan', 'shoucai', 'canjuan',
  'zaohui', 'wancheng', 'qingzhong', 'danxin', 'jianghu', 'kuxiu',
  'wuzi', 'chengye',
];

export const FATES = {
  /* ------------------------------ 常命 12 ------------------------------ */
  jiangu: {
    id: 'jiangu',
    name: '剑骨',
    glyph: '剑',
    tier: 'common',
    line: '生来骨头里像藏着一截没出鞘的剑。',
    good: { title: '剑骨天成', text: '斗法攻伐 +18%、暴击 +6%；剑冢能拔「无锋」，剑意类事件常找上门。' },
    bad: { title: '丹药难化', text: '丹力化不开：服丹续命只算七五折；寿元少 2 年。' },
    start: { span: -2, swordIntent: 2 },
    trait: { id: 'jiangu', name: '剑骨', desc: '剑冢可拔「无锋」，剑意加成翻倍' },
    bias: { sword: 2.4, duel: 2.2, trial: 1.5, 'way:sword': 2.2, alchemy: 0.65, dan: 0.7, herb: 0.75 },
    combat: { atk: 1.18, crit: 0.06 },
    mods: { pillSpanMul: 0.75 },
    endingLine: '你走的时候，剑还在鞘里响。',
  },

  yaoren: {
    id: 'yaoren',
    name: '药人之体',
    glyph: '药',
    tier: 'common',
    line: '血是药，汗也是药。山里草木闻得出你。',
    good: { title: '百草亲', text: '丹道成算 +4%、火候更宽；炸炉 / 符火之伤减半并轻一分；服丹顺带养好一处旧伤。' },
    bad: { title: '不擅杀伐', text: '斗法攻击 −12%；起手只多带三味药，多出来的都是要还的。' },
    start: { herb: 3 },
    trait: { id: 'danxin', name: '药人之体', desc: '丹道成算 +4% · 火候区间 +6%' },
    bias: { alchemy: 2.4, herb: 2.4, shijing: 1.6, dan: 2.0, sword: 0.65, duel: 0.75 },
    combat: { atk: 0.88 },
    mods: { woundSoften: 1, pillHealWound: 1 },
    endingLine: '你留下的药田，第二年春天自己绿了。',
  },

  tiansha: {
    id: 'tiansha',
    name: '天煞孤星',
    glyph: '煞',
    tier: 'common',
    line: '命盘上那颗星离谁都远，离刀口最近。',
    good: { title: '独行煞', text: '无同行者时斗法攻击 +22%、道行 +15%；独自了结仇账另得剑意。' },
    bad: { title: '众叛亲离', text: '亲疏增长打六五折；有同行者时斗法攻击 −15%；走不到「传」结局。' },
    start: {},
    bias: { solo: 2.2, grudge: 1.8, demon: 1.8, social: 0.35, npc: 0.4, fate: 0.5, gift: 0.4, mind: 0.5 },
    combat: { atk: 1.22, partyAtk: 0.85 },
    mods: { favorMul: 0.65, soloMeritMul: 1.15, heirLocked: 1 },
    endingLine: '送你的只有山风。你把剑插在原地，没回头。',
  },

  fuyuan: {
    id: 'fuyuan',
    name: '福缘深厚',
    glyph: '缘',
    tier: 'common',
    recommended: true,
    line: '你从小运气不坏。山里人也这么说。',
    good: { title: '福星照命', text: '渡劫率 +6%；起手多八块灵石；斗法落败时三成五机会化险为夷；机缘事件更常来。' },
    bad: { title: '福多则累', text: '人见你顺遂就爱开口：账本事件更多；推掉一笔账多背 1 点业、多伤 4 分亲疏。' },
    start: { lingshi: 8 },
    bias: { event: 1.5, early: 1.5, gift: 1.6, road: 1.3, social: 1.3, ledger: 1.35, evil: 0.65, karma: 0.7 },
    combat: {},
    mods: { tribAdd: 0.06, fuyuanWard: 1, refuseExtraKarma: 1, refuseExtraFavor: -4 },
    endingLine: '雷落下来时偏了半寸。有人说你命好，你没接话。',
  },

  shoucai: {
    id: 'shoucai',
    name: '守财奴',
    glyph: '财',
    tier: 'common',
    line: '一文钱掰两半花，落进袋里就不肯再出来。',
    good: { title: '锱铢必较', text: '灵石进项 +40%；收债、收人情、后山换宝另多拿一截；账本可「加收利钱」。' },
    bad: { title: '见利忘义', text: '亲疏增长打六五折；道行 −10%。' },
    start: { lingshi: 12 },
    bias: { money: 2.2, ledger: 1.8, work: 1.8, gift: 0.45, social: 0.6 },
    combat: {},
    mods: { lingshiMul: 1.4, favorMul: 0.65, meritMul: 0.9, settleLingshiMul: 1.5, treasureLingshiMul: 1.5 },
    endingLine: '你数清了这一世的账。最后一块灵石，压在碑脚。',
  },

  canjuan: {
    id: 'canjuan',
    name: '残卷命格',
    glyph: '卷',
    tier: 'common',
    line: '别人睁眼看见山，你睁眼看见书页边上缺的那半行。',
    good: { title: '残卷认主', text: '起手悟 +2；藏经阁、残卷、回声类事件更多；门后「出」结局的命簿门槛降到两成五；账本可「翻旧账背面」。' },
    bad: { title: '耗神折寿', text: '寿元少 5 年。' },
    start: { wu: 2, span: -5 },
    bias: { lore: 2.4, study: 2.0, echo: 1.8, way: 1.4, early: 0.7, late: 0.7 },
    combat: {},
    mods: { gateRatio: 0.25 },
    endingLine: '你把残卷最后半行看完了。门后有没有路，你已经知道。',
  },

  zaohui: {
    id: 'zaohui',
    name: '早慧',
    glyph: '慧',
    tier: 'common',
    line: '别人还在认字，你已经会替先生改错。',
    good: { title: '少年老成', text: '起手悟 +3；四十岁前道行 +15%；早年与书卷事件更多。' },
    bad: { title: '慧极必伤', text: '寿元少 6 年；四十岁后道行 −10%。' },
    start: { wu: 3, span: -6 },
    bias: { early: 2.2, study: 1.8, lore: 1.6, origin: 1.4, late: 0.6, mid: 0.7 },
    combat: {},
    mods: { meritMulEarly: 1.15, meritMulLate: 0.9, splitAt: 40 },
    endingLine: '你上山第二年就摸清了这座山的规矩。走得早的人，多半都摸得清。',
  },

  wancheng: {
    id: 'wancheng',
    name: '晚成',
    glyph: '晚',
    tier: 'common',
    line: '前二十年什么都不显，像一把要烧很久的柴。',
    good: { title: '大器晚成', text: '寿元多 8 年；四十岁后道行 +20%、渡劫率 +5%；晚年事件更多。' },
    bad: { title: '早年蹉跎', text: '起手悟 −1；四十岁前道行 −15%。' },
    start: { span: 8, wu: -1 },
    bias: { late: 2.2, mid: 1.6, event: 0.85, early: 0.45 },
    combat: {},
    mods: { meritMulEarly: 0.85, meritMulLate: 1.2, splitAt: 40, tribAddLate: 0.05 },
    endingLine: '你成得晚。可成的那一刻，山上没有人比你站得稳。',
  },

  qingzhong: {
    id: 'qingzhong',
    name: '情种',
    glyph: '情',
    tier: 'common',
    line: '你记人记得太牢，别人一句话能留很多年。',
    good: { title: '重情', text: '亲疏增长 +40%；没有徒弟时，一位生死之交也能替你续下「传」结局。' },
    bad: { title: '情多则累', text: '独行斗法攻击 −12%；心魔与情劫类事件更常来。' },
    start: {},
    bias: { social: 2.2, npc: 2.2, fate: 2.2, mind: 1.8, gift: 1.6, demon: 1.4, solo: 0.6 },
    combat: { atk: 0.88 },
    mods: { favorMul: 1.4, heirViaSworn: 1 },
    endingLine: '你走的时候，有人替你合上了眼。这一世不算白活。',
  },

  danxin: {
    id: 'danxin',
    name: '丹心',
    glyph: '丹',
    tier: 'common',
    line: '火一起，你闻得出这一炉缺哪一口气。',
    good: { title: '炉火纯青', text: '得丹心天赋（丹道成算 +4%、火候区间 +6%）；服丹续命的衰减减半，能多吃几颗。' },
    bad: { title: '不近刀兵', text: '斗法攻击 −15%。' },
    start: { wu: 1 },
    trait: { id: 'danxin', name: '丹心', desc: '炼丹火候区间 +6%' },
    bias: { alchemy: 2.6, dan: 2.2, herb: 1.6, sword: 0.5, duel: 0.6 },
    combat: { atk: 0.85 },
    mods: { pillDiminishHalf: 1 },
    endingLine: '你留下的丹方还在炉边。后来的人照着炼，总能成。',
  },

  jianghu: {
    id: 'jianghu',
    name: '江湖客',
    glyph: '客',
    tier: 'common',
    line: '山门是后来才进的，在那之前你已经走过很多野路。',
    good: { title: '野路熟', text: '起手多十块灵石、历练省一年；后山自带「神识」自动点破一件信物；斗法败退少折 1 年；路上与后山事件更多。' },
    bad: { title: '不熟规矩', text: '道行 −10%；宗门与大比类事件更少。' },
    start: { lingshi: 10, expSave: 1 },
    trait: { id: 'shenshi', name: '江湖客', desc: '后山开局自动点破一件信物' },
    bias: { road: 2.4, travel: 1.9, shijing: 1.8, ledger: 1.3, sect: 0.5, dsl: 0.5, social: 0.75 },
    combat: {},
    mods: { meritMul: 0.9, fleeYearCut: 1 },
    endingLine: '你走惯了野路。最后这一程，也没按山门的规矩走。',
  },

  kuxiu: {
    id: 'kuxiu',
    name: '苦修者',
    glyph: '修',
    tier: 'common',
    line: '别人一年当一年过，你一年当两年坐。',
    good: { title: '坐得住', text: '静修行动与闭关所得道行 +25%。' },
    bad: { title: '不近人情', text: '亲疏增长 −30%；游历与访友类事件更少。' },
    start: {},
    bias: { seclude: 2.2, mountain: 1.6, chapter: 1.4, social: 0.5, travel: 0.5, gift: 0.45 },
    combat: {},
    mods: { favorMul: 0.7, secludeMul: 1.25 },
    endingLine: '你坐了一辈子。走的时候，蒲团上还留着温度。',
  },

  /* ------------------------------ 传承命格 2（多周目解锁） ------------------------------ */
  wuzi: {
    id: 'wuzi',
    name: '无字命',
    glyph: '无',
    tier: 'rare',
    unlockCost: 1,
    line: '命簿上本该写你名字的地方，是空的。',
    good: { title: '不入册', text: '推掉账不背业、不损问心（记作「散了」）；门后「出」结局的命簿门槛降到三成。' },
    bad: { title: '无人记名', text: '亲疏增长打六折；寿元少 4 年；走不到「传」结局。' },
    start: { span: -4 },
    bias: { lore: 1.8, echo: 1.6, grudge: 0.7, social: 0.5, gift: 0.4 },
    combat: {},
    mods: { favorMul: 0.6, heirLocked: 1, gateRatio: 0.3, refuseVoid: 1 },
    endingLine: '碑上没有你的名字。你也不记得自己写过。',
  },

  chengye: {
    id: 'chengye',
    name: '承业',
    glyph: '业',
    tier: 'rare',
    unlockCost: 1,
    line: '你带着上一世的账上山。山门记得。',
    good: { title: '清账得道', text: '每清一笔账额外道行 +2；账本问心加成 ×1.5。' },
    bad: { title: '旧债随身', text: '开局背一笔第 28 年到期的「前世旧账」；亲疏增长打九折。' },
    start: {},
    bias: { ledger: 2.0, echo: 1.4, money: 1.4, social: 0.85 },
    combat: {},
    mods: { favorMul: 0.9, settleMerit: 2, moodUpMul: 1.5, oldDebt: 1 },
    endingLine: '你清完最后一笔账。山门把那一页翻过去了。',
  },
};

/* 数值口径自检用：所有命格必须一优一缺 */
export const FATE_IDS = Object.keys(FATES);
