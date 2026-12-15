/**
 * 另一条教法：魔道三途
 *
 * 不是新系统。它就是"同一个师父换成另一个人"：
 * 同样的丹、符、阵，材料从采变成取，价钱从年变成业。
 *
 * 三条硬规则：
 * 1) 走邪门的人，正道长老的方子你学不到了（你换了师门，不是多了个技能）
 * 2) 每次成事，karma + 寿元一起少（快，但是透支）
 * 3) 身上业力越高，手越不稳（craft.failRate 里已有）
 */

export const DARK_TEACHER = {
  id: 'xie',
  name: '被逐出山门的人',
  峰: '山门外',
  dark: true,
  line: '他们不教我，我就自己学。现在轮到你了。',
  text:
    '没人提他的名。他住山门外那间破屋子，门口晒着一些不该晒的东西。' +
    '有人说他当年也测出过天灵根。也有人说，他把自己的灵根剜出来换了别的东西。',
};

/** 祭品：只能"取"，不能"采" */
export const DARK_MATERIALS = [
  { id: 'm_d_blood', name: '兽血', tag: '血', from: ['forest', 'sword'], w: 2, text: '装在竹筒里，还是温的。' },
  { id: 'm_d_bone', name: '骨粉', tag: '骨', from: ['sword', 'realm'], w: 2, text: '磨得很细。吹一下，会浮起来。' },
  { id: 'm_d_lamp', name: '魂灯油', tag: '异', from: ['realm', 'tribulation'], w: 1, text: '点了不亮，只冒一点点烟。' },
  { id: 'm_d_ash', name: '炉灰', tag: '火', from: ['alchemy'], w: 2, text: '别人扫掉的东西，有人捡起来。' },
  { id: 'm_d_nail', name: '指甲', tag: '人', from: ['gate', 'plaza'], w: 1, text: '一小把，用红绳捆着。' },
  { id: 'm_d_eye', name: '没闭上的眼', tag: '异', from: ['realm'], w: 1, text: '它不看你。它在看别的地方。' },
];

/**
 * 魔道方子：更快（years 少）、更便宜（材料不用找药圃）、更脏（cost）
 * cost = { karma: 业力, span: 折寿年数, bondAll: 所有认得你的人好感变化 }
 */
export const DARK_RECIPES = [
  {
    id: 'r_d_yanshou',
    path: 'dan',
    tier: 2,
    name: '续命丹·改',
    need: { m_d_blood: 2, m_d_bone: 1 },
    years: 1,
    out: { id: 'pill', n: 2, quality: '上品' },
    fail: 0.12,
    known: { via: 'dark', key: null },
    cost: { karma: 1, span: 1 },
    text: '火是青的。',
    okText: '成了。你闻了一下，不太想吃。',
    failText: '炉子没炸。里面的东西没了。',
  },
  {
    id: 'r_d_duoling',
    path: 'dan',
    tier: 3,
    name: '夺灵丹',
    need: { m_d_lamp: 1, m_d_bone: 2 },
    years: 1,
    out: { id: 'pill', n: 1, quality: '上品' },
    fail: 0.18,
    known: { via: 'dark', key: null },
    cost: { karma: 2, span: 2 },
    text: '你听见有人在数数。',
    okText: '丹是黑的，捏在手里像一块冷的肉。',
    failText: '你尝了一点。后来有三个时辰，你不记得自己做过什么。',
  },
  {
    id: 'r_d_xuefu',
    path: 'fu',
    tier: 2,
    name: '血符',
    need: { m_d_blood: 1, m_d_ash: 1 },
    years: 1,
    out: { id: 'charm', n: 2, quality: '中品' },
    fail: 0.1,
    known: { via: 'dark', key: null },
    cost: { karma: 1 },
    text: '笔要蘸一次，停一下。',
    okText: '符干了以后是褐色的。贴在门上，夜里没有虫叫。',
    failText: '符自己烧了。烧得很安静。',
  },
  {
    id: 'r_d_goufu',
    path: 'fu',
    tier: 3,
    name: '勾魂符',
    need: { m_d_lamp: 1, m_d_nail: 1 },
    years: 1,
    out: { id: 'tally', n: 1, quality: '上品' },
    fail: 0.16,
    known: { via: 'dark', key: null },
    cost: { karma: 2, span: 1 },
    text: '画到最后，手会自己停。',
    okText: '成了。你把它收起来，觉得指头凉。',
    failText: '符上多了一笔。你没画那一笔。',
  },
  {
    id: 'r_d_xuezhen',
    path: 'zhen',
    tier: 2,
    name: '血阵',
    need: { m_d_blood: 1, m_d_bone: 1 },
    years: 1,
    out: { id: 'jade', n: 1, quality: '中品' },
    fail: 0.12,
    known: { via: 'dark', key: null },
    cost: { karma: 1, span: 1 },
    text: '阵要压东西，石头也行，活的更好。',
    okText: '阵立住了。你站在里面，觉得比外面暖。',
    failText: '阵塌了。地上什么也没留下，连血都没有。',
  },
  {
    id: 'r_d_suohun',
    path: 'zhen',
    tier: 3,
    name: '锁魂阵',
    need: { m_d_lamp: 2, m_d_eye: 1 },
    years: 1,
    out: { id: 'tally', n: 2, quality: '上品' },
    fail: 0.2,
    known: { via: 'dark', key: null },
    cost: { karma: 3, span: 2 },
    text: '摆完最后一颗，要退三步。',
    okText: '阵成了。你退了三步，它跟着你退了三步。',
    failText: '你退到第三步，回头，阵在你脚底下。',
  },
];

/**
 * 三条邪门的机缘：不要求你先入门正道——它是"另一个师父"，不是"第二个技能"。
 * 前提：身上有业（karma ≥ 2），或者你只剩不到二十年（走投无路的人，他见得多）。
 */
const DOOR = { any: [{ karmaMin: 2 }, { leftMax: 20 }], yearMin: 18 };

export const DARK_CARDS = [
  {
    id: 'd_dan',
    dark: true,
    path: 'dan',
    teacher: 'xie',
    act: '机缘',
    scenes: ['alchemy', 'map', 'forest'],
    req: DOOR,
    title: '别人倒掉的炉灰',
    body:
      '山道边，一个人蹲着，把别人倒掉的炉灰一点点拨开，挑里面没烧透的东西。' +
      '你看了很久，他也知道你看了很久。他没抬头：' +
      '「丹峰不要的东西，够养活两个人。」',
    opts: [
      {
        t: '「教我。」',
        eff: {
          learn: 'dan',
          track: 'dark',
          karma: 1,
          log: ['omen', '你在山道边学会了另一种炼丹。'],
        },
        res:
          '他给了你一只裂了口的炉子。他说：「火别太大。里面有人。」' +
          '你没问是谁。他把炉灰推给你一半。',
      },
      {
        t: '走开',
        eff: { log: ['deed', '你走开了。他在你背后笑了一声，继续挑炉灰。'] },
        res: '你走了十几步，回头，他还在那里拨他的灰。',
      },
    ],
  },
  {
    id: 'd_fu',
    dark: true,
    path: 'fu',
    teacher: 'xie',
    act: '机缘',
    scenes: ['library', 'plaza', 'map'],
    req: DOOR,
    title: '符是画给谁看的',
    body:
      '藏经阁后面，有人在烧符。不是祭，是烧——一张一张往火里丢，像在喂什么东西。' +
      '他看见你，也不停手：「你也觉得，符是写给人看的？」',
    opts: [
      {
        t: '「写给谁？」',
        eff: {
          learn: 'fu',
          track: 'dark',
          karma: 1,
          log: ['omen', '你知道了符还可以画给别的东西看。'],
        },
        res:
          '「写给不收信的人。」他把最后一张递给你，纸是温的。' +
          '你低头看，上面一个字也没有，但边角已经被摸软了。',
      },
      {
        t: '「我不知道。」',
        eff: { log: ['omen', '他烧完最后一张，走了。地上没有灰。'] },
        res: '他点点头，好像这个回答也可以。火烧完了，地上什么也没剩。',
      },
    ],
  },
  {
    id: 'd_zhen',
    dark: true,
    path: 'zhen',
    teacher: 'xie',
    act: '机缘',
    scenes: ['sword', 'realm', 'map'],
    req: DOOR,
    title: '别人的骨头',
    body:
      '秘境口，有人蹲在那儿摆石头。摆得很慢，像在等什么。你走近，' +
      '才看见石头底下压着一截指骨。' +
      '「阵要有东西压着才立得住，」他说，「活人最好，死人省事。」',
    opts: [
      {
        t: '「我学。」',
        eff: {
          learn: 'zhen',
          track: 'dark',
          karma: 1,
          log: ['omen', '你学会了用别的东西压阵。'],
        },
        res:
          '他让开半个位置。你蹲下去，学着他的样子摆第一颗石头——' +
          '手心出汗，石头摆得很稳。',
      },
      {
        t: '「你摆的是谁的？」',
        eff: { log: ['omen', '他没回答。他把那截指骨收进袖子里，走了。'] },
        res: '他看了你一会儿，把石头收进袖子。走的时候没有回头。',
      },
    ],
  },
];
