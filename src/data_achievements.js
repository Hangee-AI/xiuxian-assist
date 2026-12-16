/* 灵墟 · 成就定义（K-26）
 * ------------------------------------------------------------------
 * 这里只放「成就长什么样、什么条件算达成」，不含存档读写与界面逻辑。
 * 解锁、持久化、提示与面板在 achievements.js；Steam 映射表见
 * docs/packaging/K-26-achievements.md。
 *
 * 约定：
 *   - group 必须是 ACHIEVEMENT_GROUPS 里的 id；
 *   - steam 是 Steamworks 后台的 API Name，全库唯一，建成就时照抄；
 *   - hidden=true 的成就，未达成前只显示「？？？」；
 *   - test(f) 里只读 facts，不改状态；f 见 achievements.js 的 buildFacts()。
 *   - 新增/改名时记得同步 docs/packaging/K-26-achievements.md 的总表。
 */

export const ACHIEVEMENT_GROUPS = [
  { id: 'start', name: '初入山门', note: '第一次做什么，都算数' },
  { id: 'rank', name: '境界', note: '从练气到化神，四道门' },
  { id: 'years', name: '年月', note: '不是熬，是一格一格走到' },
  { id: 'endings', name: '收场', note: '一世怎么收场，据说有十二种' },
  { id: 'bonds', name: '人间', note: '人、徒、位子、兽，都是牵绊' },
  { id: 'meta', name: '跨世', note: '死过不止一回，才谈得上活过' },
];

/* 与 life.endingOf / heirEnding 的 key 一一对应；codex 里也是这十二个。 */
export const ENDING_KEYS = [
  'stele', 'return', 'push', 'back', 'nameless', 'thunder',
  'out', 'bound', 'well', 'lamp', 'demon', 'heir',
];

const ended = (f, id) => !!(f.ending === id || (f.seenEndings && f.seenEndings[id]));

export const ACHIEVEMENTS = [
  /* ---------------- 初入山门 ---------------- */
  {
    id: 'root', group: 'start', name: '开山第一印', icon: '印',
    steam: 'LINGXU_FIRST_ROOT',
    desc: '你在测灵石上按下手印。这一世的根骨，从此有了说法。',
    hint: '去宗门广场测一次灵根。',
    test: (f) => !!f.spirit,
  },
  {
    id: 'first_event', group: 'start', name: '第一张卡', icon: '签',
    steam: 'LINGXU_FIRST_EVENT',
    desc: '山门的第一件事落在你面前。你选了，也认了。',
    hint: '走过任意一张事件卡。',
    test: (f) => f.evCount >= 1,
  },
  {
    id: 'first_year', group: 'start', name: '又一年', icon: '岁',
    steam: 'LINGXU_FIRST_YEAR',
    desc: '从十六到十七，只差一格。可这一格，是你自己翻过去的。',
    hint: '静修或出门，让年份走一格。',
    test: (f) => f.year >= 17,
  },
  {
    id: 'sword', group: 'start', name: '手中有剑', icon: '剑',
    steam: 'LINGXU_FIRST_SWORD',
    desc: '剑冢里那么多柄，你只拿得动一柄。够了。',
    hint: '在剑冢择一柄剑。',
    test: (f) => !!f.sword,
  },
  {
    id: 'pill', group: 'start', name: '第一炉丹', icon: '丹',
    steam: 'LINGXU_FIRST_PILL',
    desc: '火候差一点，成的是药还是毒。你这一炉，成了。',
    hint: '在丹房炼成一炉丹。',
    test: (f) => !!f.pillGrade,
  },
  {
    id: 'mind', group: 'start', name: '了一件心事', icon: '心',
    steam: 'LINGXU_FIRST_MIND',
    desc: '有人托你的事，你办到了。山里的日子，就是一件一件了。',
    hint: '了结任意一件心事。',
    test: (f) => f.mindDone >= 1,
  },
  {
    id: 'ledger', group: 'start', name: '头一笔账', icon: '账',
    steam: 'LINGXU_FIRST_LEDGER',
    desc: '账本上第一条划掉了。不是忘了，是还了。',
    hint: '清掉任意一笔因果账。',
    test: (f) => f.ledgerDone >= 1,
  },
  {
    id: 'way', group: 'start', name: '十八择路', icon: '路',
    steam: 'LINGXU_FIRST_WAY',
    desc: '丹、符、阵、剑、体，你挑了一条。往后它挑你。',
    hint: '十八岁选一条修行路线。',
    test: (f) => !!f.way,
  },

  /* ---------------- 境界 ---------------- */
  {
    id: 'zhuji', group: 'rank', name: '筑基', icon: '基',
    steam: 'LINGXU_REALM_FOUNDATION',
    desc: '根基初立。你终于不是凭一口气在山上站着。',
    hint: '破境到筑基。',
    test: (f) => f.rankIndex >= 1,
  },
  {
    id: 'jindan', group: 'rank', name: '金丹', icon: '金',
    steam: 'LINGXU_REALM_GOLDEN',
    desc: '道心已成。丹在腹中，话在嘴边，都沉了。',
    hint: '破境到金丹。',
    test: (f) => f.rankIndex >= 2,
  },
  {
    id: 'yuanying', group: 'rank', name: '元婴', icon: '婴',
    steam: 'LINGXU_REALM_NASCENT',
    desc: '婴成出窍。你开始分得清哪一个是自己。',
    hint: '破境到元婴。',
    test: (f) => f.rankIndex >= 3,
  },
  {
    id: 'huashen', group: 'rank', name: '化神', icon: '神',
    steam: 'LINGXU_REALM_SPIRIT',
    desc: '神与道合。山门看你的眼神，和看一炷香一样。',
    hint: '破境到化神。',
    test: (f) => f.rankIndex >= 4,
  },

  /* ---------------- 年月 ---------------- */
  {
    id: 'age20', group: 'years', name: '弱冠', icon: '冠',
    steam: 'LINGXU_AGE_20',
    desc: '二十岁。山门外的人这时候刚学会走路，你已经会算自己还剩几年。',
    hint: '活到二十岁。',
    test: (f) => f.year >= 20,
  },
  {
    id: 'age30', group: 'years', name: '而立', icon: '立',
    steam: 'LINGXU_AGE_30',
    desc: '三十岁。你说的话，开始有人当真。',
    hint: '活到三十岁。',
    test: (f) => f.year >= 30,
  },
  {
    id: 'age40', group: 'years', name: '不惑', icon: '惑',
    steam: 'LINGXU_AGE_40',
    desc: '四十岁。不是什么都懂了，是不知道的也懒得问了。',
    hint: '活到四十岁。',
    test: (f) => f.year >= 40,
  },
  {
    id: 'age50', group: 'years', name: '知天命', icon: '命',
    steam: 'LINGXU_AGE_50',
    desc: '五十岁。天命两个字，从前是书上看的。',
    hint: '活到五十岁。',
    test: (f) => f.year >= 50,
  },
  {
    id: 'age60', group: 'years', name: '花甲', icon: '甲',
    steam: 'LINGXU_AGE_60',
    desc: '六十岁。山门里叫你师叔的人，换了一茬。',
    hint: '活到六十岁。',
    test: (f) => f.year >= 60,
  },
  {
    id: 'age70', group: 'years', name: '古稀', icon: '稀',
    steam: 'LINGXU_AGE_70',
    desc: '七十岁。能走到这里的人，山上不多。',
    hint: '活到七十岁。',
    test: (f) => f.year >= 70,
  },

  /* ---------------- 收场（全部隐藏到达成） ---------------- */
  {
    id: 'end_stele', group: 'endings', name: '碑', icon: '碑', hidden: true,
    steam: 'LINGXU_END_STELE',
    desc: '雷散了，碑上刻了你的名字。后来有人在那一行底下，摸到六个更浅的名字。',
    hint: '渡劫成功，且账上干净。',
    test: (f) => ended(f, 'stele'),
  },
  {
    id: 'end_return', group: 'endings', name: '还', icon: '还', hidden: true,
    steam: 'LINGXU_END_RETURN',
    desc: '你把剑插进井口，把这一身道行倒了回去。井水漫上来，是温的。',
    hint: '在渡劫台上，选把道行还回去。',
    test: (f) => ended(f, 'return'),
  },
  {
    id: 'end_push', group: 'endings', name: '推', icon: '推', hidden: true,
    steam: 'LINGXU_END_PUSH',
    desc: '台上站着的是别人。你在台下数了七下雷，雷才停。',
    hint: '渡劫时，让别人替你上去。',
    test: (f) => ended(f, 'push'),
  },
  {
    id: 'end_back', group: 'endings', name: '回', icon: '回', hidden: true,
    steam: 'LINGXU_END_BACK',
    desc: '你下过山，走到第三年又回来了。这一次，雷散了。',
    hint: '下山之后回头，再站上渡劫台。',
    test: (f) => ended(f, 'back'),
  },
  {
    id: 'end_nameless', group: 'endings', name: '无名', icon: '名', hidden: true,
    steam: 'LINGXU_END_NAMELESS',
    desc: '雷散了，你没弄明白自己为什么能活。碑上有你的名字，很小，在边上。',
    hint: '渡劫成功，但没有走上任何一条明确的路。',
    test: (f) => ended(f, 'nameless'),
  },
  {
    id: 'end_thunder', group: 'endings', name: '雷', icon: '雷', hidden: true,
    steam: 'LINGXU_END_THUNDER',
    desc: '雷落下来的时候，你想起山门口那句「今年满了」。',
    hint: '在一场天劫里没有站住。',
    test: (f) => ended(f, 'thunder'),
  },
  {
    id: 'end_out', group: 'endings', name: '出', icon: '出', hidden: true,
    steam: 'LINGXU_END_OUT',
    desc: '门里没有路，也没有光。你走出去的时候，山门外的雾往两边让了让。',
    hint: '从门后走出去，不再回头。',
    test: (f) => ended(f, 'out'),
  },
  {
    id: 'end_bound', group: 'endings', name: '账', icon: '账', hidden: true,
    steam: 'LINGXU_END_BOUND',
    desc: '雷没劈你，是因为它要把账留给你自己。碑上留了一块空。',
    hint: '渡劫成功，但账上有没清的账。',
    test: (f) => ended(f, 'bound'),
  },
  {
    id: 'end_well', group: 'endings', name: '井', icon: '井', hidden: true,
    steam: 'LINGXU_END_WELL',
    desc: '你没有再上台。井口的白气一年比一年低，你每年往石缝里塞一张纸。',
    hint: '守井到最后一刻。',
    test: (f) => ended(f, 'well'),
  },
  {
    id: 'end_lamp', group: 'endings', name: '灯', icon: '灯', hidden: true,
    steam: 'LINGXU_END_LAMP',
    desc: '你接过守台老人的火钳，开始替后来的人记名字。纸不够了，自己带。',
    hint: '接下守台老人的那盏火。',
    test: (f) => ended(f, 'lamp'),
  },
  {
    id: 'end_demon', group: 'endings', name: '魔', icon: '魔', hidden: true,
    steam: 'LINGXU_END_DEMON',
    desc: '雷到你头顶三寸，拐了个弯。账还在，只是不再有人来收。',
    hint: '用邪门的路站住了。',
    test: (f) => ended(f, 'demon'),
  },
  {
    id: 'end_heir', group: 'endings', name: '传', icon: '传', hidden: true,
    steam: 'LINGXU_END_HEIR',
    desc: '你死在腊月。徒弟把你那半亩地翻了一遍，种上你留下的药种。',
    hint: '寿终时，有徒弟接着活。',
    test: (f) => ended(f, 'heir'),
  },

  /* ---------------- 人间 ---------------- */
  {
    id: 'marry', group: 'bonds', name: '结为道侣', icon: '缘',
    steam: 'LINGXU_BOND_MARRY',
    desc: '山里的人，肯把余下的年岁和你并在一处算。这在灵墟，比一句喜欢重。',
    hint: '和一位同行者结为道侣。',
    test: (f) => !!f.daoPartner,
  },
  {
    id: 'disciple', group: 'bonds', name: '收徒', icon: '徒',
    steam: 'LINGXU_BOND_DISCIPLE',
    desc: '有人磕了头，叫你师父。你想起自己进门那天，谁也没叫。',
    hint: '收一个徒弟。',
    test: (f) => !!f.disciple,
  },
  {
    id: 'elder', group: 'bonds', name: '坐上长老位', icon: '长',
    steam: 'LINGXU_BOND_ELDER',
    desc: '从今天起，山门的事要过你的手。你的名字，排在了别人前面。',
    hint: '成为宗门长老。',
    test: (f) => !!f.elder,
  },
  {
    id: 'mount', group: 'bonds', name: '收服坐骑', icon: '骑',
    steam: 'LINGXU_BOND_MOUNT',
    desc: '它先认了你，你才认了它。往后山高路远，少走一段。',
    hint: '收服一只坐骑。',
    test: (f) => !!f.mount,
  },
  {
    id: 'dungeon_clear', group: 'bonds', name: '剑狱走到底', icon: '狱',
    steam: 'LINGXU_DUNGEON_CLEAR',
    desc: '底层没有光，也没有路。你走出来的时候，剑上多了一道缺口。',
    hint: '把剑狱走到底。',
    test: (f) => !!f.dungeonCleared,
  },
  {
    id: 'dungeon_deep', group: 'bonds', name: '剑狱第八层', icon: '深',
    steam: 'LINGXU_DUNGEON_DEEP',
    desc: '第八层的风是横着吹的。你数着自己的心跳，走完了那一层。',
    hint: '在剑狱下到第八层。',
    test: (f) => f.dungeonDeepest >= 8,
  },
  {
    id: 'jiazi', group: 'bonds', name: '甲子一问', icon: '甲',
    steam: 'LINGXU_JIAZI',
    desc: '六十年一轮。你问了，也听见了答。答是什么，只有你自己知道。',
    hint: '参加一次甲子问。',
    test: (f) => f.jiazi >= 1,
  },
  {
    id: 'dsl_five', group: 'bonds', name: '大比五连胜', icon: '胜',
    steam: 'LINGXU_DSL_FIVE',
    desc: '台上的人换了五个，你还在台上。台下有人开始记你的名字。',
    hint: '在宗门大比中连胜五人。',
    test: (f) => f.dslBest >= 5,
  },

  /* ---------------- 跨世 ---------------- */
  {
    id: 'deaths3', group: 'meta', name: '三回死', icon: '死',
    steam: 'LINGXU_META_DEATHS3',
    desc: '死过三次的人，走路会绕开某些地方。不是怕，是记得。',
    hint: '累计死过三次（跨世计数）。',
    test: (f) => f.stats.deaths >= 3,
  },
  {
    id: 'years200', group: 'meta', name: '两百载', icon: '载',
    steam: 'LINGXU_META_YEARS200',
    desc: '几世加起来，你在山上活了两百年。山不记，你自己记。',
    hint: '累计活过两百年（跨世计数）。',
    test: (f) => f.stats.totalYears >= 200,
  },
  {
    id: 'lives5', group: 'meta', name: '第五世', icon: '世',
    steam: 'LINGXU_META_LIVES5',
    desc: '第五世醒来，山门还是那个山门。你已经开始认得扫阶的人的脚步声。',
    hint: '开始第五世。',
    test: (f) => f.stats.lives >= 5,
  },
  {
    id: 'end_six', group: 'meta', name: '六种收场', icon: '六',
    steam: 'LINGXU_META_END6',
    desc: '雷、碑、井、灯、出、魔——你见过六种走法。',
    hint: '累计见过六种结局。',
    test: (f) => f.stats.endingCount >= 6,
  },
  {
    id: 'end_all', group: 'meta', name: '十二种收场', icon: '全',
    steam: 'LINGXU_META_END12',
    desc: '十二种走法都见过了。山门在你眼里，终于像一本翻旧了的册子。',
    hint: '累计见过全部十二种结局。',
    test: (f) => f.stats.endingCount >= 12,
  },
];
