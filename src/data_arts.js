/**
 * 神功：一卷残卷里读出来的、会一直跟着你的东西
 *  - 八门，三阶：一阶闭一年、二阶三年、三阶五年
 *  - 数值不可叠加到无敌：arts.js 里对每项都封了顶
 *  - eff 的语义（arts.js 汇总成 l.artBonus）：
 *      seclude 闭关每年道行 +x        trib   渡劫成功率 +x
 *      power   战力 +x（乘）           hp     气血上限 +x（加）
 *      regen   每年回血 ×x（乘）       pillSpan 每颗丹多续 x 年（加）
 *      pen     折寿类惩罚 ×x（乘，取最小）  fire  走火率 ×x（乘，取最小）
 *      craft   炼丹/制符/布阵失败率 −x（加，越小越好）
 */
export const ARTS = [
  /* ---------------- 一阶 · 闭一年 ---------------- */
  {
    id: 'shouyi',
    name: '守一诀',
    tier: 1,
    kind: '修行',
    from: '残卷第一页，只有四个字：守一，勿散。',
    text: '你把这四个字嚼了很久。后来入定，念头一散就想起它。',
    eff: { seclude: 0.08 },
    effText: '闭关每年道行 +8%',
  },
  {
    id: 'tuna',
    name: '吐纳法',
    tier: 1,
    kind: '体魄',
    from: '残卷上是几行吐纳的节奏，被虫蛀掉了大半。',
    text: '你照着剩下的几行练。练到第三夜，发现自己不用想着呼吸了。',
    eff: { hp: 12, regen: 1.4 },
    effText: '气血上限 +12 · 每年回血 +40%',
  },

  /* ---------------- 二阶 · 闭三年 ---------------- */
  {
    id: 'jianyi',
    name: '剑意',
    tier: 2,
    kind: '战力',
    from: '纸上没有图，只有一道斜着划过去的墨痕。',
    text: '你把那道墨痕记在眼睛里。出手的时候，手会自己找那条线。',
    eff: { power: 0.18 },
    effText: '战力 +18%',
  },
  {
    id: 'guixi',
    name: '龟息',
    tier: 2,
    kind: '寿元',
    from: '残卷最后一段是空的，只在边上写了个「息」字。',
    text: '你学会把一口气拉得很长。长到别人以为你在打坐，其实你在省命。',
    eff: { pillSpan: 2, pen: 0.7 },
    effText: '每颗丹多续 2 年 · 折寿类惩罚 −30%',
  },
  {
    id: 'jingxin',
    name: '静心咒',
    tier: 2,
    kind: '心性',
    from: '一段咒文，念出来听不清，写下来只有三句。',
    text: '念到第三句，经脉里那些别人的声音就退远了。',
    eff: { fire: 0.6, craft: 0.04 },
    effText: '闭关走火率 −40% · 炼器炼符失败率 −4%',
  },

  /* ---------------- 三阶 · 闭五年 ---------------- */
  {
    id: 'wuxing',
    name: '五行归一',
    tier: 3,
    kind: '修行',
    from: '残卷被烧掉了三分之二，剩下的部分在讲一件不可能的事。',
    text: '你花了五年才明白：它不是教你多会一样，是教你别再分那么清。',
    eff: { seclude: 0.18, trib: 0.06 },
    effText: '闭关每年道行 +18% · 渡劫 +6%',
  },
  {
    id: 'taixi',
    name: '胎息',
    tier: 3,
    kind: '体魄',
    from: '这一页上的字是反的，要对着光才读得出来。',
    text: '你学会了回到还没出生时的那种呼吸。命短一点，也扛得住。',
    eff: { hp: 35, regen: 2.0, pen: 0.6 },
    effText: '气血上限 +35 · 每年回血 ×2 · 折寿类惩罚 −40%',
  },
  {
    id: 'jianzun',
    name: '剑道独尊',
    tier: 3,
    kind: '战力',
    from: '残卷上没有字，是一柄剑的影子，印在纸上烧穿了。',
    text: '你把那柄影子看了五年。五年后你拔剑，剑比你先动。',
    eff: { power: 0.35, trib: 0.03 },
    effText: '战力 +35% · 渡劫 +3%',
  },
];

/* ---------------- 师门神功：残卷上没有，只有拜对了人才会有 ----------------
 * sect 字段标明"从哪位师父/哪个位子来的"；byTier() 会把这些排除在参悟池之外，
 * 所以它们只能靠学艺或接位拿到，无法在残卷上赌出来。
 */
export const SECT_ARTS = [
  {
    id: 'wenhuo',
    name: '文火诀',
    tier: 1,
    kind: '手艺',
    sect: 'dan',
    from: '丹霞长老教你的第一件事不是配药，是看火。',
    text: '火大一分，丹就苦。火小一分，丹就生。你看火看了很多年。',
    eff: { craft: 0.06, pillSpan: 1 },
    effText: '炼丹失败率 −6% · 每颗丹多续 1 年',
  },
  {
    id: 'yibi',
    name: '一笔成符',
    tier: 1,
    kind: '手艺',
    sect: 'fu',
    from: '卖符的人说：符不是画出来的，是一口气写到底。',
    text: '你学会了不停笔。停一次，符就死了。',
    eff: { craft: 0.06, trib: 0.02 },
    effText: '制符失败率 −6% · 渡劫 +2%',
  },
  {
    id: 'jiugong',
    name: '九宫步',
    tier: 1,
    kind: '手艺',
    sect: 'zhen',
    from: '跛子让你在他布的阵里走了一夜，走错一步就炸。',
    text: '你后来不用看也知道，哪一格是空的了。',
    eff: { craft: 0.06, fire: 0.85 },
    effText: '布阵失败率 −6% · 闭关走火率 −15%',
  },
];

/** 学了三途，师父就给的那一门 */
export const PATH_ART = { dan: 'wenhuo', fu: 'yibi', zhen: 'jiugong' };

/** 接了位子，山门给的那一门 */
export const ELDER_ART = { dan: 'jingxin', jian: 'jianyi', zhi: 'guixi' };

export const ALL_ARTS = ARTS.concat(SECT_ARTS);
export const TIER_YEARS = { 1: 1, 2: 3, 3: 5 };
export const TIER_NAME = { 1: '一阶', 2: '二阶', 3: '三阶' };
