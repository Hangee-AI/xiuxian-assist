/* 《灵墟 · 后山秘境》寻物试炼 · 数据层（G-04）
 * ------------------------------------------------------------
 * 只放数据与常量：不 import 项目模块、不碰 state、不做 DOM。
 * 规则与结算在 explore.js；页面面板在 shijing.js / shijing.html。
 *
 * 口径：
 *   - 五景 = 山坳（入口）+ 雾林 / 心渊 / 烬灯 / 深处 四条路。
 *   - 每景一件信物（共 4 件，一局带出 3 件即可换宝/入账），一景一条线索。
 *   - 气力 10 点；入山 1 年寿元；伤重（2 处伤）或气力耗尽会被迫退出。
 *   - 20 个观景点各有自己的线索短句；把一景 4 处看全，下一趟入山自带该景线索。
 *   - 新增玩法数据单列，不计入既有 261,185 字剧情文本口径。
 */

export const SHIJING_RULES = {
  version: 1,
  staminaMax: 10,
  entryYears: 1,
  needTokens: 3,
  woundLimit: 2,
  enterCost: 1,
  observeCost: 1,
  tokenCost: 1,
  lampCost: 1,
  herbCost: 1,
  arrayCost: 1,
  swordCost: 2,
  restYears: 1,
  restStamina: 2,
  lampMax: 3,
  herbMax: 2,
  tokenBase: { grove: 0.60, deep: 0.55 },
  tokenClueBonus: { grove: 0.40, deep: 0.35 },
  favoredBonus: 0.20,
  observeSceneBonusWu: 1,
  lampTribBoost: 0.03,
  shenshiBonus: 0.05,
  swordClueBonus: 0.05,
  swordFavoredBonus: 0.10,
  swordFailHurt: 10,
  groveAmbushChance: 0.18,
  groveAmbushHurt: 8,
  groveTokenFailHurt: 6,
  deepTokenFailHurt: 6,
  deepArrayHurt: 8,
  burnScaldChance: 0.12,
  burnScaldHurt: 5,
  demonWinIntent: 1,
  demonWinWu: 1,
  demonWinMerit: 4,
  swordTrialWinIntent: 1,
  swordTrialWinMerit: 4,
  exitFailYears: 1,
  historyMax: 8,
};

export const SCENE_ORDER = ['grove', 'abyss', 'burn', 'deep'];

/* 五景：入口 + 四条路。token 为 null 的是山坳。 */
export const EXPLORE_SCENES = {
  back: {
    id: 'back',
    name: '后山秘境 · 山坳',
    short: '山坳',
    token: null,
    tokenName: '',
    desc: '三道石门并立在山坳里，风从门缝里各走各的。今天风顺的一处，会先把东西送到你眼前。',
    enterLine: '你回到山坳，古松在头顶落了一层针。',
    clueText: '山风绕门一圈才散。顺着风走，不用自己找路。',
  },
  grove: {
    id: 'grove',
    name: '雾林 · 听雾',
    short: '雾林',
    token: 't_grove',
    tokenName: '听雾铃',
    desc: '雾里有脚步声，绕着树走三圈，始终在你背后。铃声藏在枯骨那棵树后。',
    enterLine: '你踏进雾林，鞋底很快湿了一层。',
    clueText: '别跟着萤火走；铃声在旧客歇脚的那棵树后，枯骨旁的葫芦底下压着半截红绳。',
  },
  abyss: {
    id: 'abyss',
    name: '心渊 · 守塔人',
    short: '心渊',
    token: 't_abyss',
    tokenName: '铁索扣',
    desc: '潭水黑得照不见底。守塔人坐在塔影里，等你自己走到潭边。',
    enterLine: '你沿石阶下到心渊，潭面一点风也没有。',
    clueText: '守塔人替你添一句灯芯：心魔来时，先守一息，再答它。',
  },
  burn: {
    id: 'burn',
    name: '烬灯 · 长明',
    short: '烬灯',
    token: 't_burn',
    tokenName: '长明灯花',
    desc: '九层灯台供着历年烧剩的灯芯。灯芯要剪，不要添；三盏点齐，灯海就认你。',
    enterLine: '你走上烬灯古道，风里有旧事烧焦的味道。',
    clueText: '灯芯要剪，不要添。点够三盏，最亮的那一朵会落下来，是长明灯花。',
  },
  deep: {
    id: 'deep',
    name: '后山深处 · 石阵',
    short: '深处',
    token: 't_deep',
    tokenName: '无字碑拓',
    desc: '九宫石阵摆在山坳最深的地方，阵眼空着。石缝里还插着半截剑。',
    enterLine: '你走进石阵，脚下的凿痕被雨水磨得发亮。',
    clueText: '踏空着的阵眼，不触阵纹；剑柄汗渍朝东，顺着它拔，别逆着石纹。',
  },
};

/* 每个观景点一句线索短句（20 处，和 data.js 的 20 个点一一对应）。 */
export const POINT_CLUES = {
  sj_back_1: '三道门的风向不一样。今天风顺的那一处，会先把东西送到你眼前。',
  sj_back_2: '松针落处有旧脚印，往雾里去的那条最浅。',
  sj_back_3: '石阶云海里有人歇过脚，留下半块干粮，还没硬透。',
  sj_back_4: '风绕门一圈才散。跟着风走，不必自己找路。',
  sj_abyss_1: '潭水黑得照不见底；丢石头听回声，回声停的地方就是铁索扣沉处。',
  sj_abyss_2: '守塔人不点灯时，塔影会挪半寸——他守的是塔底下那扇门。',
  sj_abyss_3: '四根铁索有一根水锈最少，顺着它下去，心魔先问的那句话你听见了。',
  sj_abyss_4: '石灯添一句，不添第二句。先守一息，再答它。',
  sj_grove_1: '雾里有脚步声绕树三圈；别回头，数到第三圈再走。',
  sj_grove_2: '树根缠着半截石碑，碑上缺字处，正是听雾铃挂过的地方。',
  sj_grove_3: '旧客手边空葫芦底下压着半截红绳，绳头朝树后。',
  sj_grove_4: '萤火贴地飞，别跟；它最后都去同一个地方。',
  sj_burn_1: '九层灯台，油是旧灯芯熬的；灯芯要剪，不要添。',
  sj_burn_2: '这一盏从没灭过；半夜有人回来剪灯芯，剪完坐一会儿就走。',
  sj_burn_3: '灰堆里还埋着红；拨开看，全是没来得及递出去的话。',
  sj_burn_4: '灯海不照路，只照见谁曾站过。三盏点齐，它认你。',
  sj_deep_1: '九宫石阵，阵眼空着；踏阵眼的人不触阵纹。',
  sj_deep_2: '碑是新的字是空的；拓碑要趁雾薄，墨要压住碑面的凉。',
  sj_deep_3: '剑只插半截；握柄的汗渍朝东，顺着它拔，别逆着石纹。',
  sj_deep_4: '草木都朝一个方向倒；风到这儿绕开走，坳里坐着个什么。',
};

/* 剑冢拾剑：三柄剑与 odds，规则与主游戏剑冢一致。 */
export const SWORD_PICKS = [
  {
    id: 'duanshui', name: '断水', element: 'water',
    desc: '剑身如水，斩而不见血。', rule: '轻——秘境里，信物只需寻到两件。',
    baseOdds: 0.75, matchOdds: 0.95,
  },
  {
    id: 'fenxin', name: '焚心', element: 'fire',
    desc: '剑出鞘时，先烧的是持剑人。', rule: '利——心魔迎面即斩，每斩一次折寿两年。',
    baseOdds: 0.75, matchOdds: 0.95,
  },
  {
    id: 'wufeng', name: '无锋', element: 'earth',
    desc: '无刃之剑，最钝也最重。', rule: '钝——看不见心魔；需「剑骨」才拔得动。',
    baseOdds: 0.90, matchOdds: 0.90, needTrait: 'jiangu',
  },
];
export const SWORD_BY_ID = Object.fromEntries(SWORD_PICKS.map((s) => [s.id, s]));

/* 深处石阵偶尔带出的旧物。 */
export const NAMED_RELIC_POOL = ['t_pingan', 'p_huiqi', 't_quhan'];
export const NAMED_RELIC_NAMES = {
  t_pingan: '平安符', p_huiqi: '回气丹', t_quhan: '驱寒符',
  p_xisui: '洗髓丹', p_pozhang: '破障丹', t_zhenhun: '镇魂符', p_guyuan: '固元丹',
};

/* 入景时 25% 撞上的小意外：让同一趟路不是每次都一样。 */
export const ARRIVE_OMEN_CHANCE = 0.25;
export const ARRIVE_OMENS = {
  grove: [
    { text: '雾里递来半块干粮，还是温的。药 +1。', gain: { herb: 1 }, tone: 'good' },
    { text: '一只灰兔从脚边窜过，你顺手在石缝里摸到几枚旧钱。灵石 +2。', gain: { lingshi: 2 }, tone: 'good' },
    { text: '雾里有脚步绕树三圈，你数到第三圈才迈步，心里忽然静了。悟 +1。', gain: { wu: 1 }, tone: 'good' },
    { text: '湿雾里像有人叹了口气，你肩头一凉。气血 -3。', hurt: 3, tone: 'bad' },
  ],
  abyss: [
    { text: '守塔人抬眼看你一下，又低下去。你莫名记住了他眼神里的次序。悟 +1。', gain: { wu: 1 }, tone: 'good' },
    { text: '潭边石缝里卡着一片旧灯花，不知谁留下的。灵石 +2。', gain: { lingshi: 2 }, tone: 'good' },
    { text: '水锈从铁索上簌簌落下，你避得慢了些。气血 -3。', hurt: 3, tone: 'bad' },
  ],
  burn: [
    { text: '灰堆里翻出半枚旧钱，被火燎得发黑。灵石 +2。', gain: { lingshi: 2 }, tone: 'good' },
    { text: '一盏旧灯自己晃了晃，你听见有人把话咽了回去。悟 +1。', gain: { wu: 1 }, tone: 'good' },
    { text: '灯油滴在石阶上，你踩滑了半步。气血 -3。', hurt: 3, tone: 'bad' },
  ],
  deep: [
    { text: '石阵自己挪了半步，露出缝里一株药。药 +1。', gain: { herb: 1 }, tone: 'good' },
    { text: '无字碑背面起了一层薄雾，你忽然看清了石纹的走向。悟 +1。', gain: { wu: 1 }, tone: 'good' },
    { text: '一道旧剑意擦过肩头，不重，却让你握紧了手。剑意 +1。', gain: { swordIntent: 1 }, tone: 'good' },
    { text: '石阵里像有人推了你一把，你稳住身形才没跌倒。气血 -3。', hurt: 3, tone: 'bad' },
  ],
};

/* 三信物换宝：主账本与后山结算共用同一份数据。 */
export const TREASURE_BOX = {
  name: '后山宝匣',
  tallyCost: 3,
  lingshi: 28,
  merit: 12,
  wu: 2,
  herb: 2,
  namedPool: ['p_xisui', 'p_pozhang', 't_zhenhun', 'p_guyuan'],
  namedNames: NAMED_RELIC_NAMES,
  desc: '三件信物摆回后山账上，换一只宝匣：灵石 28 · 道行 12 · 悟 2 · 药 2 · 丹/符一件。',
};

/* 心魔试炼可用来自镇的东西（免斗法，消耗一件）。 */
export const DEMON_CHARM_IDS = ['t_zhenhun', 'a_zhenxin', 'a_huanhuan'];
export const DEMON_CHARM_NAMES = {
  t_zhenhun: '镇魂符', a_zhenxin: '镇心阵', a_huanhuan: '回环阵',
};
