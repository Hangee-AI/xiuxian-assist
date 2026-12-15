/* 灵墟 · 秘境内容层
 * ------------------------------------------------------------
 * 野怪、心魔、招式、囊中物、奇遇、战利品——都写在这一层。
 * 这一层不碰 DOM，只把「有什么、怎么算」摆出来；
 * 地图（realm_map）和斗法（realm_battle）各自取用。
 */
import * as life from './life.js';
import * as items from './items.js';
import * as craft from './craft.js';

const rnd = (rng, a, b) => a + rng() * (b - a);
const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
const chance = (rng, p) => rng() < p;

/* ------------------------------ 野怪 ------------------------------ */
/* danger 沿用 pano.js 的那套手感：负数是「不太想打你」，正数是「它想吃你」。
 * hp / atk 是新斗法的底数，再按玩家战力做一点追赶，别让后期的秘境变成散步。 */
export const BEASTS = [
  {
    key: 'beast_01', name: '青面獠', art: 'beast_01.png', element: 'earth', loot: 'hide',
    hp: 54, atk: 8, danger: 0.00, dodge: 0.02,
    desc: '一头青面獠从雾里立起来，比人高一个头。它不叫，只是看你。',
    skills: [{ name: '裂石拳', dmg: 1.35, cd: 3, weight: 2, line: '它一拳砸下来，石屑先到。' }],
  },
  {
    key: 'beast_02', name: '雾中影', art: 'beast_02.png', element: 'water', loot: 'blood',
    hp: 46, atk: 8, danger: -0.08, dodge: 0.16,
    desc: '雾里有个影子跟着你走了很久，现在它停下了，挡在路中间。',
    skills: [{ name: '雾隐', dmg: 1.15, cd: 2, weight: 3, line: '它散开又合拢，你砍中的是一团雾。' }],
  },
  {
    key: 'beast_03', name: '独眼魈', art: 'beast_03.png', element: 'metal', loot: 'bone',
    hp: 62, atk: 9, danger: 0.06, dodge: 0.04,
    desc: '独眼魈蹲在石上，一只眼睛比你的脸还大。它在等你先动。',
    skills: [{ name: '定身一瞥', dmg: 1.05, weak: 2, cd: 3, weight: 2, line: '它那只眼睛转过来，你的手脚慢了一拍。' }],
  },
  {
    key: 'beast_04', name: '白额虎', art: 'beast_04.cut.png', element: 'metal', loot: 'hide',
    hp: 72, atk: 10, danger: 0.12, dodge: 0.06,
    desc: '白额虎从树后绕出来，脚步很轻。它知道你在哪，你还没看见它。',
    skills: [{ name: '扑喉', dmg: 1.55, bleed: 2, cd: 3, weight: 2, line: '它扑上来，爪子先落在你肩上。' }],
  },
  {
    key: 'beast_05', name: '青鳞蛟', art: 'beast_05.cut.png', element: 'water', loot: 'bone',
    hp: 82, atk: 11, danger: 0.04, dodge: 0.08,
    desc: '潭水里浮出一条青鳞蛟，鳞片泛着水光。它在看你，像在掂量。',
    skills: [{ name: '毒涎', dmg: 1.2, poison: 2, cd: 3, weight: 2, line: '它张口，一线毒涎擦着你的手背过去。' }],
  },
  {
    key: 'beast_06', name: '赤背蟾', art: 'beast_06.cut.png', element: 'wood', loot: 'blood',
    hp: 68, atk: 9, danger: -0.10, dodge: 0.03,
    desc: '一只赤背蟾蹲在石上，背上的脓包泛着紫光。它不追人，只是不让你过。',
    skills: [{ name: '毒雾', dmg: 0.95, poison: 3, cd: 3, weight: 3, line: '它背上的脓包破了，雾变成紫色。' }],
  },
  {
    key: 'beast_07', name: '莲尾狐', art: 'beast_07.cut.png', element: 'wood', loot: 'blood',
    hp: 56, atk: 8, danger: -0.14, dodge: 0.18,
    desc: '莲尾狐站在路当中，尾巴尖上开着一朵莲花。它不咬人，只是看你。',
    skills: [{ name: '莲影', dmg: 0.9, heal: 0.16, cd: 4, weight: 2, line: '莲花一开，它的伤合了一半。' }],
  },
  {
    key: 'beast_08', name: '负碑龟', art: 'beast_08.png', element: 'earth', loot: 'bone',
    hp: 102, atk: 10, danger: 0.16, dodge: 0.00, guard: true,
    desc: '负碑龟慢慢转过身子，背上的碑压得石阶都裂了。它比你想象得快。',
    skills: [{ name: '碑压', dmg: 1.5, cd: 4, weight: 2, line: '它背上的碑晃了一下，整间石室都矮了一寸。' }],
  },
  {
    key: 'beast_09', name: '血鸦', art: 'beast_09.png', element: 'fire', loot: 'blood',
    hp: 48, atk: 10, danger: 0.02, dodge: 0.12,
    desc: '枯枝上落着一只巨鸦，三只眼睛同时转过来。雾里的声音停了。',
    skills: [{ name: '三目火', dmg: 1.25, burn: 2, cd: 3, weight: 2, line: '它三只眼睛一起眨，火星落了你一身。' }],
  },
  {
    key: 'beast_10', name: '骨鹿', art: 'beast_10.cut.png', element: 'metal', loot: 'bone',
    hp: 76, atk: 11, danger: 0.08, dodge: 0.08,
    desc: '一头骨鹿立在雾里，角上挂着铃铛，却一点声音也没有。',
    skills: [{ name: '无声铃', dmg: 1.1, weak: 2, cd: 3, weight: 2, line: '它角上的铃铛动了，你却什么也没听见。' }],
  },
];

export const ELITES = [
  {
    key: 'elite_tiger', name: '白额虎王', art: 'beast_04.cut.png', element: 'metal', loot: 'hide',
    hp: 142, atk: 14, danger: 0.22, dodge: 0.08, elite: true,
    desc: '虎王从石阶上走下来，额上的白纹像一道没写完的符。',
    skills: [
      { name: '裂喉', dmg: 1.65, bleed: 3, cd: 3, weight: 2, line: '它不吼，直接扑。' },
      { name: '虎啸', dmg: 1.0, weak: 3, cd: 4, weight: 1, line: '一声低吼在石室里转了三圈。' },
    ],
  },
  {
    key: 'elite_jiao', name: '青鳞蛟主', art: 'beast_05.cut.png', element: 'water', loot: 'bone',
    hp: 158, atk: 15, danger: 0.20, dodge: 0.10, elite: true,
    desc: '蛟主盘在潭边，鳞片把水光切成一条一条。',
    skills: [
      { name: '翻潭', dmg: 1.55, cd: 3, weight: 2, line: '潭水立起来，像一堵墙压下来。' },
      { name: '毒渊', dmg: 1.05, poison: 4, cd: 4, weight: 2, line: '水面浮起一层黑气。' },
    ],
  },
  {
    key: 'elite_turtle', name: '负碑老龟', art: 'beast_08.png', element: 'earth', loot: 'bone',
    hp: 192, atk: 13, danger: 0.24, dodge: 0.00, elite: true, guard: true,
    desc: '老龟背上的碑已经裂了。它还是往前走，一步也没停。',
    skills: [
      { name: '镇山', dmg: 1.4, cd: 3, weight: 2, line: '碑上的字亮了一下，你听见自己的骨头在响。' },
      { name: '龟息', dmg: 0, heal: 0.12, guard: 2, cd: 5, weight: 1, line: '它把头缩回去，壳上的纹路慢慢合拢。' },
    ],
  },
];

/* 内殿 boss：用剪影，不用野怪图——它本来就不该有一张固定的脸 */
export const BOSS = {
  key: 'boss_xinmo', name: '无相心魔', art: 'shadow', element: 'none', loot: 'bone',
  hp: 220, atk: 13, danger: 0.3, dodge: 0.08, boss: true,
  sub: '内殿 · 它长着你的脸',
  desc: '内殿没有灯。你走进去，看见一个人背对着你站着。他转过身，你看见的是自己。',
  skills: [
    { name: '心蚀', dmg: 1.05, poison: 3, weak: 2, cd: 3, weight: 2, line: '它低声说了一句什么，你的心口开始发冷。' },
    { name: '镜我', dmg: 1.35, cd: 3, weight: 2, line: '它用你的招式打你，连收剑的习惯都一样。' },
    { name: '压境', dmg: 1.75, cd: 4, weight: 1, line: '整座内殿往下沉了一截，你的膝盖先弯了。' },
  ],
};

/* 镜中残影：奇遇里的小 boss，借 boss 的形，不借它的血 */
export const MIRROR = {
  key: 'mirror', name: '镜中残影', art: 'shadow', element: 'none', loot: 'bone',
  hp: 96, atk: 11, danger: 0.1, dodge: 0.12, elite: true,
  sub: '奇遇 · 镜子里的你',
  desc: '镜子里的人比你慢半拍。你抬手，它也抬手。',
  skills: [
    { name: '照影', dmg: 1.25, cd: 3, weight: 2, line: '它照着你的动作出剑，连偏差都一样。' },
    { name: '碎镜', dmg: 1.45, weak: 2, cd: 4, weight: 1, line: '镜面碎了一块，你的手背也跟着裂开。' },
  ],
};

export const FOES = [...BEASTS, ...ELITES, BOSS, MIRROR];
const FOE_BY_KEY = {};
for (const f of FOES) FOE_BY_KEY[f.key] = f;
export const foeByKey = (key) => FOE_BY_KEY[key] || BEASTS[0];

export function randomBeast(rng = Math.random, opts = {}) {
  const pool = opts.elite ? ELITES : BEASTS;
  return pick(rng, pool);
}

/* ------------------------------ 招式 ------------------------------ */
/* dmg 是倍率；cd 是冷却（玩家回合数）；heal / dodge / power 都是「给自己」，
 * guard 是护体层数，进入 realm_battle 会按 combat-rules 换算成点数；
 * poison / burn / weak / stun 是「给对面」。全部由 realm_battle 结算。 */
const ELEMENT_SKILLS = {
  metal: [
    { id: 'm1', name: '庚金剑气', icon: '金', dmg: 1.7, cd: 2, desc: '一剑贯出，金气裂石。', line: '剑气一线，石壁先响。' },
    { id: 'm2', name: '金身', icon: '守', heal: 0.12, guard: 2, cd: 4, desc: '回一口气，护体 20。', line: '金气附骨，整个人沉了一寸。' },
  ],
  wood: [
    { id: 'w1', name: '缠藤咒', icon: '木', dmg: 1.25, poison: 3, cd: 2, desc: '藤蔓缠住它，毒往里走。', line: '石缝里长出藤，先缠住的是它的腿。' },
    { id: 'w2', name: '回春诀', icon: '生', heal: 0.3, cleanse: true, cd: 4, desc: '气血回流，解去身上的毒。', line: '一股生发之气从丹田往上走。' },
  ],
  water: [
    { id: 'wa1', name: '寒潮', icon: '水', dmg: 1.35, weak: 2, cd: 2, desc: '冷水浇骨，它的手会慢。', line: '水汽贴地漫过去，它的关节先僵了。' },
    { id: 'wa2', name: '水镜', icon: '镜', heal: 0.15, dodge: 1, cd: 4, desc: '回一点血，闪开下一击。', line: '你在水面上看见两个自己，退的是另一个。' },
  ],
  fire: [
    { id: 'f1', name: '烈火诀', icon: '火', dmg: 1.45, burn: 3, cd: 2, desc: '火附在伤口上，烧个不停。', line: '火从指尖窜出去，先烧的是雾。' },
    { id: 'f2', name: '焚血', icon: '焚', dmg: 1.9, selfHpCost: 0.08, cd: 3, desc: '烧自己的血，换这一下。', line: '你把一口血咽回去，火更旺了。' },
  ],
  earth: [
    { id: 'e1', name: '落石', icon: '土', dmg: 1.5, stun: 1, cd: 3, desc: '石顶塌一块，把它砸懵。', line: '头顶的石屑先落，然后才是石头。' },
    { id: 'e2', name: '厚土', icon: '厚', heal: 0.18, guard: 2, cd: 4, desc: '回气，护体 20。', line: '脚下的土往上托了一寸。' },
  ],
};

const SWORD_SKILLS = {
  duanshui: { id: 'sw_d', name: '断水式', icon: '断', dmg: 1.8, execute: true, cd: 3, desc: '它血越少，这一剑越重。', line: '水断不开，剑可以。' },
  wufeng: { id: 'sw_w', name: '无锋', icon: '钝', dmg: 1.55, ignoreGuard: true, cd: 3, desc: '钝剑不靠刃，破一切护体。', line: '没有锋，所以什么都挡不住。' },
  fenxin: { id: 'sw_f', name: '焚心一剑', icon: '焚', dmg: 2.2, selfHpCost: 0.1, cd: 4, desc: '烧自己的寿元，换一剑。', line: '剑烧起来的时候，你听见自己的心跳。' },
};

const CRAFT_SKILLS = {
  dan: { id: 'cr_dan', name: '丹火', icon: '丹', heal: 0.28, cleanse: true, cd: 3, desc: '丹火回气，顺手解毒。', line: '你咬破舌尖，丹火从喉咙里烧下去。' },
  fu: { id: 'cr_fu', name: '符火', icon: '符', dmg: 1.35, burn: 4, cd: 3, desc: '一张符烧出去，火黏在它身上。', line: '黄纸无风自燃，火是青的。' },
  zhen: { id: 'cr_zhen', name: '阵眼', icon: '阵', guard: 2, weak: 2, cd: 4, desc: '阵起，护住自己，压住它。', line: '你退到阵眼，地上的线一根根亮起来。' },
};

const BREATH = { id: 'breath', name: '吐纳', icon: '息', heal: 0.16, power: 1, cd: 3, desc: '回一口气，下一击更重。', line: '你退半步，把气沉下去。' };

export function skillsFor(state) {
  const sp = state.spirit || {};
  const el = ELEMENT_SKILLS[sp.element] || ELEMENT_SKILLS.earth;
  const out = el.map((s) => ({ ...s, kind: 'element' }));
  const l = life.ensure(state);
  const sword = l.bag.sword;
  if (sword && SWORD_SKILLS[sword]) out.push({ ...SWORD_SKILLS[sword], kind: 'sword' });
  else if (craft.hasPath(state, 'dan')) out.push({ ...CRAFT_SKILLS.dan, kind: 'craft' });
  else if (craft.hasPath(state, 'fu')) out.push({ ...CRAFT_SKILLS.fu, kind: 'craft' });
  else if (craft.hasPath(state, 'zhen')) out.push({ ...CRAFT_SKILLS.zhen, kind: 'craft' });
  else out.push({ ...BREATH, kind: 'breath' });
  // 已经会剑、又会一门手艺的人：第三格给手艺，第四格仍留给剑
  if (sword && SWORD_SKILLS[sword]) {
    for (const p of ['dan', 'fu', 'zhen']) {
      if (craft.hasPath(state, p)) { out.push({ ...CRAFT_SKILLS[p], kind: 'craft' }); break; }
    }
  }
  return out.slice(0, 4);
}

/* ------------------------------ 囊中物 ------------------------------ */
export const BATTLE_ITEMS = {
  pill: { name: '无名丹', desc: '回一口气血。', heal: 0.25, line: '丹丸咽下去，喉咙里先热了一下。' },
  charm: { name: '无名符', desc: '护体 20。', guard: 2, line: '符纸贴在胸口，纸边自己卷起来。' },
  p_huiqi: { name: '回气丹', desc: '回三成气血。', heal: 0.3, line: '胸口那口气回来了。' },
  p_xuming: { name: '续命丹', desc: '回大半条命。', heal: 0.58, line: '心跳慢下来，伤也跟着慢下来。' },
  p_guyuan: { name: '固元丹', desc: '回气，护体 20。', heal: 0.1, guard: 2, line: '丹田里像压了一块石头。' },
  p_ranxue: { name: '燃血丹', desc: '下一击更重，自己掉一点血。', power: 3, heal: 0.12, selfHurt: 0.08, line: '血烧起来，眼前的东西都清楚了一截。' },
  t_zhenhun: { name: '镇魂符', desc: '护体 20。', guard: 2, line: '心口那点动静，按下去了。' },
  t_tishen: { name: '替身符', desc: '闪开下一击，回一点血。', dodge: 2, heal: 0.12, line: '符上那个影子替你站了一会儿。' },
  t_chiyan: { name: '赤焰符', desc: '烧它一下，火会留在伤口上。', dmg: 0.9, burn: 3, line: '火从纸里钻出来，沿着它的毛烧。' },
  t_jinzhong: { name: '金钟符', desc: '护体 30。', guard: 3, line: '一层看不见的钟罩住了你。' },
  t_pojia: { name: '破甲符', desc: '让它虚三回合。', weak: 3, line: '它身上的硬壳裂了一道。' },
  x_goufu: { name: '勾魂符', desc: '伤它，也沾一点业。', dmg: 1.1, heal: 0.08, karma: 1, line: '符烧完，你的手也黑了一块。' },
  a_juling: { name: '聚灵阵', desc: '回气，下一击更重。', heal: 0.15, power: 2, line: '阵一落，四周的灵气往你身上挤。' },
  a_fengling: { name: '封灵阵', desc: '镇住它两回合。', stun: 2, line: '阵线收拢，它站在原地动不了。' },
  a_mizong: { name: '迷踪阵', desc: '闪开两击。', dodge: 2, line: '阵里的路开始绕，它找不着你。' },
  a_huchen: { name: '护尘阵', desc: '护体 20。', guard: 2, line: '一层薄薄的尘罩住了你。' },
};

export function battleItemsFor(state) {
  const l = life.ensure(state);
  const out = [];
  for (const [id, fx] of Object.entries(BATTLE_ITEMS)) {
    const n = items.count(state, id);
    if (n > 0) out.push({ id, n, ...fx });
  }
  // 旧档的通用丹符记在 bag，也让人掏得出来
  if ((l.bag.pill || 0) > 0 && !out.some((x) => x.id === 'pill')) out.push({ id: 'pill', n: l.bag.pill, ...BATTLE_ITEMS.pill });
  if ((l.bag.charm || 0) > 0 && !out.some((x) => x.id === 'charm')) out.push({ id: 'charm', n: l.bag.charm, ...BATTLE_ITEMS.charm });
  return out;
}

/* ------------------------------ 奇遇 ------------------------------ */
/* 每一条只留一个「别处没有」的细节；选项把代价写在脸上，别让人猜。 */
export const ENCOUNTERS = [
  {
    key: 'well', title: '古井', kicker: '奇遇 · 井', art: 'forest6.jpg',
    text: '井里没有水。你往里看，井底有一小片天，天上有云在走。',
    options: [
      { label: '俯身去看', cost: '1 年 · 气血恢复 · 悟 +1', apply: { years: 1, heal: 0.32, wu: 1 }, text: '你在井边坐了很久。起身时，胸口那块石头不见了。' },
      { label: '摸井沿', cost: '业 +1 · 灵石 +8', apply: { karma: 1, lingshi: 8 }, text: '井沿的石缝里卡着几块灵石。你把它们抠出来，指腹磨破了。' },
      { label: '走开', cost: '什么也不做', apply: {}, text: '你没有再看第二眼。' },
    ],
  },
  {
    key: 'stele', title: '残碑', kicker: '奇遇 · 碑', art: 'realm.jpg',
    text: '碑上刻着半句话：「……不可入，入者……」后面的字被磨平了。',
    options: [
      { label: '拓下碑文', cost: '1 年 · 悟 +1', apply: { years: 1, wu: 1 }, text: '你把纸按在碑上，墨拓出来的字比看见的多。' },
      { label: '以剑击碑', need: { sword: true }, cost: '惊动碑后的东西', apply: { fight: 'elite_turtle', win: { merit: 24, randomLoot: 2 }, text: '碑裂了。碑后有什么东西也醒了。' }, text: '剑落下去，碑上的字先亮了一下。' },
      { label: '绕开', cost: '什么也不做', apply: {}, text: '你从碑边绕过去。那半句话跟着你走了很远。' },
    ],
  },
  {
    key: 'corpse', title: '前人尸骸', kicker: '奇遇 · 骸', art: 'tribulation.jpg',
    text: '他靠在石壁上，死了很多年。手里还攥着一个布包。',
    options: [
      { label: '取走布包', cost: '业 +1 · 得些东西', apply: { karma: 1, randomLoot: 2 }, text: '布包里是几件旧物。你把他放平，没敢看他的脸。' },
      { label: '埋了他', cost: '1 年 · 功德 +12', apply: { years: 1, merit: 12, karma: -1 }, text: '你没有工具，只用手搬石头。埋完，指甲缝里都是泥。' },
      { label: '搜他的身', cost: '气血 −8% · 得些东西', apply: { hurt: 0.08, randomLoot: 3 }, text: '他腰间有东西。你伸手的时候，他的骨头动了一下。' },
    ],
  },
  {
    key: 'garden', title: '药圃', kicker: '奇遇 · 药', art: 'forest3.jpg',
    text: '石缝里有药，一垄一垄，像是有人种的。土还是湿的。',
    options: [
      { label: '采三株', cost: '药 +3', apply: { item: ['herb', 3] }, text: '你只采了长在外面的三株。' },
      { label: '连根拔', cost: '药 +5 · 业 +1', apply: { item: ['herb', 5], karma: 1 }, text: '根带出来的土里，有半截指骨。' },
      { label: '只取一株', cost: '药 +1 · 功德 +6', apply: { item: ['herb', 1], merit: 6 }, text: '你取了一株，把土重新按回去。' },
    ],
  },
  {
    key: 'merchant', title: '幽魂商人', kicker: '奇遇 · 市', art: 'plaza.jpg',
    text: '他蹲在路中间，面前铺着一块布。布上的东西都没有价签。',
    options: [
      { label: '买一颗丹', need: { lingshi: 10 }, cost: '灵石 −10 · 回气丹', apply: { lingshi: -10, item: ['p_huiqi', 1] }, text: '他把丹递给你，手是凉的。' },
      { label: '买一张符', need: { lingshi: 12 }, cost: '灵石 −12 · 镇魂符', apply: { lingshi: -12, item: ['t_zhenhun', 1] }, text: '符纸上有股潮味，像在口袋里放了很久。' },
      { label: '用寿元换', need: { years: 3 }, cost: '3 年 · 得一件少见的', apply: { years: 3, randomLoot: 3 }, text: '他收了你的三年，像收一枚铜钱。' },
      { label: '不买', cost: '什么也不做', apply: {}, text: '你走开。他没有抬头。' },
    ],
  },
  {
    key: 'trapped', title: '被困的人', kicker: '奇遇 · 人', art: 'forest4.jpg',
    text: '他卡在石缝里，还活着。看见你，先问的是：「你带水了吗？」',
    options: [
      { label: '把他拉出来', cost: '气血 −10% · 功德 +20', apply: { hurt: 0.1, merit: 20, karma: -1, item: ['herb', 2] }, text: '他出来的时候，把随身的药塞给了你。' },
      { label: '先问清楚', cost: '1 年 · 功德 +12 · 灵石 +10', apply: { years: 1, merit: 12, lingshi: 10 }, text: '他说了半个时辰。你把他拉出来时，天已经黑了。' },
      { label: '走开', cost: '业 +1', apply: { karma: 1 }, text: '你听见他还在后面喊。声音越来越小。' },
    ],
  },
  {
    key: 'mirror', title: '镜中人', kicker: '奇遇 · 镜', art: 'sword.jpg',
    text: '石壁上嵌着一面铜镜。镜子里你没有影子。',
    options: [
      { label: '打碎它', cost: '与镜中残影一战', apply: { fight: 'mirror', win: { wu: 2, merit: 20, randomLoot: 2 }, text: '镜面碎开，里面的人先掉了出来。' }, text: '你抬手，镜子里的人也抬手。' },
      { label: '与它对视', cost: '2 年 · 悟 +2 · 业 +1', apply: { years: 2, wu: 2, karma: 1 }, text: '你看久了，分不清是谁先眨眼。' },
      { label: '离开', cost: '什么也不做', apply: {}, text: '你背过身。镜子里的人没有跟着转。' },
    ],
  },
  {
    key: 'spring', title: '温泉', kicker: '奇遇 · 泉', art: 'forest5.jpg',
    text: '水是热的。石壁上结着一层白霜，水面上却没有雾。',
    options: [
      { label: '泡一会儿', cost: '1 年 · 气血回复大半', apply: { years: 1, heal: 0.55, cleanse: true }, text: '水没过肩膀。你差点睡着。' },
      { label: '喝一口', cost: '气血 +25% · 悟 +1', apply: { heal: 0.25, wu: 1 }, text: '水是甜的，咽下去以后喉咙里发凉。' },
      { label: '离开', cost: '什么也不做', apply: {}, text: '你没有脱衣服。' },
    ],
  },
  {
    key: 'gamble', title: '赌石', kicker: '奇遇 · 赌', art: 'plaza.jpg',
    text: '一个没有脸的人摆着几块石头。他说：「切开之前，谁也不知道。」',
    options: [
      {
        label: '押十块灵石', need: { lingshi: 10 }, cost: '灵石 −10 · 可能血本无归',
        apply: (s, run, rng) => {
          if (chance(rng, 0.42)) return { lingshi: -10, item: ['jade', 1], text: '石头裂开，里面是一块温玉。' };
          if (chance(rng, 0.36)) return { lingshi: 16, text: '切出一小袋灵石。他把多的推给你，还是没抬头。' };
          return { lingshi: -10, text: '里面是空的。他把石头扫到一边，等你放下一块。' };
        },
      },
      {
        label: '押三十块灵石', need: { lingshi: 30 }, cost: '灵石 −30 · 可能翻倍',
        apply: (s, run, rng) => {
          if (chance(rng, 0.34)) return { lingshi: -30, item: ['jade', 2], text: '两块玉。他把布卷起来，第一次看了你一眼。' };
          if (chance(rng, 0.45)) return { lingshi: 52, text: '石头里是一整条灵脉的碎屑。' };
          return { lingshi: -30, text: '什么都没有。他的脸还是空的。' };
        },
      },
      { label: '不赌', cost: '什么也不做', apply: {}, text: '你把灵石按回袋里。' },
    ],
  },
  {
    key: 'remains', title: '遗蜕', kicker: '奇遇 · 蜕', art: 'library-in.jpg',
    text: '一具空壳盘坐在蒲团上。皮还完整，像蝉蜕下来的那一层。',
    options: [
      { label: '磕三个头', cost: '功德 +12', apply: { merit: 12 }, text: '你磕完头，空壳里有一点灰落下来。' },
      { label: '取遗物', cost: '业 +1 · 得些东西', apply: { karma: 1, randomLoot: 2 }, text: '他手里握着一件东西，握得很紧。你掰开了。' },
      { label: '坐进去', cost: '3 年 · 悟 +2 · 气血 −15%', apply: { years: 3, wu: 2, hurt: 0.15 }, text: '你坐进那层皮里。再睁眼时，石壁上多了三道抓痕。' },
    ],
  },
  {
    key: 'altar', title: '魔坛', kicker: '奇遇 · 坛', art: 'tribulation.jpg',
    text: '坛上有血，还是新的。血顺着石缝往下流，流进一个你看不见的地方。',
    options: [
      { label: '毁了它', cost: '与守坛的东西一战', apply: { fight: 'elite_tiger', win: { merit: 30, karma: -1, randomLoot: 2 }, text: '你一脚踹翻石坛。坛底压着的东西出来了。' }, text: '坛上的血还没干。' },
      { label: '拜一拜', cost: '业 +2 · 灵石 +20 · 悟 +1', apply: { karma: 2, lingshi: 20, wu: 1 }, text: '你说不清自己在求什么。坛上的血亮了一下。' },
      { label: '走开', cost: '什么也不做', apply: {}, text: '你从坛边绕过去，鞋底还是沾到了。' },
    ],
  },
  {
    key: 'cub', title: '幼兽', kicker: '奇遇 · 兽', art: 'forest2.jpg',
    text: '一只小兽缩在角落里，腿上有一道旧伤。它看着你，没有跑。',
    options: [
      { label: '放过它', cost: '功德 +8 · 业 −1', apply: { merit: 8, karma: -1 }, text: '你从它身边走过去。它一直没动。' },
      { label: '杀了取血', cost: '兽血 +3 · 业 +1', apply: { item: ['blood', 3], karma: 1 }, text: '它很小，没怎么挣扎。你把血装进袋里，手有点抖。' },
      { label: '喂它一株药', need: { item: ['herb', 1] }, cost: '药 −1 · 功德 +6 · 气血 +10%', apply: { item: ['herb', -1], merit: 6, heal: 0.1 }, text: '它吃了药，舔了舔你的手。你走的时候，它跟了两步。' },
    ],
  },
  {
    key: 'lantern', title: '一排灯', kicker: '奇遇 · 灯', art: 'realm.jpg',
    text: '石壁上凿了一排小龛，每个龛里一盏灯，都还亮着。只有中间那盏灭着，灯芯是黑的，像刚被人掐过。',
    options: [
      { label: '点着它', cost: '1 年 · 悟 +1 · 功德 +4', apply: { years: 1, wu: 1, merit: 4 }, text: '火凑上去就着了。你回头看，走过的路也亮了一截。' },
      { label: '掰一段灯架', cost: '骨 +1 · 业 +1', apply: { item: ['bone', 1], karma: 1 }, text: '灯架是骨头做的，断口很干。你把它收进袋里，其余几盏灯晃了一下。' },
      { label: '一路按灭', cost: '业 +1 · 气血 +15%', apply: { karma: 1, heal: 0.15 }, text: '你从这头按到那头。黑里反而像看得更清。' },
    ],
  },
  {
    key: 'sweeper', title: '扫地的人', kicker: '奇遇 · 扫', art: 'tribulation.jpg',
    text: '有个老人背对着你扫地。地上没有灰，他还是扫。扫帚扫过的地方，石面亮起一道很浅的痕，过一会儿又淡了。',
    options: [
      { label: '跟着他扫', cost: '2 年 · 功德 +14 · 业 −1', apply: { years: 2, merit: 14, karma: -1 }, text: '你扫到腰直不起来。他一声没吭，也没回头。' },
      { label: '绕到前面看他的脸', cost: '气血 −12% · 悟 +2', apply: { hurt: 0.12, wu: 2 }, text: '他脸上什么也没有。他把扫帚换到另一只手，继续扫。' },
      { label: '把骨头放在他脚边', need: { item: ['bone', 1] }, cost: '骨 −1 · 功德 +8 · 悟 +1', apply: { item: ['bone', -1], merit: 8, wu: 1 }, text: '他停了停，用扫帚把骨头拨到墙根。那里已经堆了几块。' },
    ],
  },
  {
    key: 'door', title: '一扇门', kicker: '奇遇 · 门', art: 'library-in.jpg',
    text: '石室尽头有一扇门，门缝里透风，说明后头是通的。门上没锁，只按着一个手印，比你的手大一圈。',
    options: [
      { label: '推门进去', cost: '与门后的东西一战', apply: { fight: 'elite_jiao', win: { merit: 30, wu: 2, randomLoot: 2, text: '门后是水。水里盘着的东西抬起头，你退了半步，把剑抽了出来。' } }, text: '门轴转得很顺，像常有人推。' },
      { label: '把手贴上那个手印', cost: '1 年 · 悟 +2 · 气血 −10%', apply: { years: 1, wu: 2, hurt: 0.1 }, text: '手印比你的凉。你贴了很久，指尖麻了才拿开。' },
      { label: '在门框上刻一道记号，走', cost: '功德 +5', apply: { merit: 5 }, text: '刻完你退开看，那道记号的位置，正是手印上方的空处。' },
    ],
  },
  {
    key: 'water', title: '墙里有水声', kicker: '奇遇 · 水', art: 'forest5.jpg',
    text: '墙是干的，可贴着听，里面一直在响。不是水在流，是水在等人放它出来。',
    options: [
      { label: '凿开一角', cost: '气血 −12% · 得些东西 · 业 +1', apply: { hurt: 0.12, randomLoot: 2, karma: 1 }, text: '水冲出来，把墙根泡塌了一片。水里裹着几件旧东西。' },
      { label: '贴着听完', cost: '2 年 · 悟 +2', apply: { years: 2, wu: 2 }, text: '你听了两年那么久的水声。到最后分不清是墙里，还是自己身上。' },
      { label: '走开', cost: '什么也不做', apply: {}, text: '你走出去很远，耳朵里还是那个声音。' },
    ],
  },
  {
    key: 'old_furnace', title: '烧空的丹房', kicker: '奇遇 · 炉', art: 'alchemy.jpg',
    text: '这间石室是丹房，炉还在，炉壁被烧得发亮。地上积着一层药渣，踩上去是软的。',
    options: [
      { label: '扒开炉灰', cost: '药 +2', apply: { item: ['herb', 2] }, text: '灰底下埋着几株没烧透的药，捡起来还有味。' },
      { label: '添一把火', cost: '1 年 · 气血 +30% · 功德 +6', apply: { years: 1, heal: 0.3, merit: 6 }, text: '火一沾就着。你烤到身上发暖，才想起这炉子很久没人用过了。' },
      { label: '撬一块炉砖', cost: '得些东西 · 业 +1', apply: { randomLoot: 1, karma: 1 }, text: '砖下面压着东西。撬的时候，炉子轻轻响了一声。' },
    ],
  },
  {
    key: 'waiting', title: '等的人', kicker: '奇遇 · 等', art: 'library-in.jpg',
    text: '他坐在门外的石阶上，坐得很正。你问他等谁，他说等一个说好会回来的人。你再问多久了，他算了算，说三百来年。',
    options: [
      { label: '陪他坐一会儿', cost: '2 年 · 悟 +2 · 功德 +6', apply: { years: 2, wu: 2, merit: 6 }, text: '你们坐到石阶变凉。他一句话没说，你也没问。' },
      { label: '劝他别等了', cost: '功德 +10 · 业 −1', apply: { merit: 10, karma: -1 }, text: '他听完，点了点头，还是没站起来。' },
      { label: '替他等半日', cost: '1 年 · 气血 −8% · 悟 +1', apply: { years: 1, hurt: 0.08, wu: 1 }, text: '他进去歇了半日。你在门口坐着，看见一个影子从雾里走近，又走了。' },
    ],
  },
];

export const FALLBACK_ENCOUNTER = {
  key: 'quiet', title: '石室', kicker: '奇遇 · 静', art: 'library.jpg',
  text: '这间石室什么也没有，只有一块被人坐得很光滑的石头。',
  options: [
    { label: '调息', cost: '气血 +18%', apply: { heal: 0.18 }, text: '你坐了一会儿，什么也没想。' },
    { label: '继续走', cost: '什么也不做', apply: {}, text: '你拍了拍衣摆上的灰。' },
  ],
};

export function nextEncounter(used, rng = Math.random) {
  const pool = ENCOUNTERS.filter((e) => !used.includes(e.key));
  if (!pool.length) return FALLBACK_ENCOUNTER;
  return pick(rng, pool);
}

/* ------------------------------ 战利品 ------------------------------ */
const RARE_ITEMS = ['p_xisui', 'p_guyuan', 't_zhenhun', 't_pojia', 'a_juling', 'a_huchen', 'a_mizong'];
const PILL_POOL = ['p_huiqi', 'p_guyuan', 'p_xisui'];
const CHARM_POOL = ['t_pingan', 't_zhenhun', 't_pojia'];

export function randomLoot(tier = 1, rng = Math.random) {
  const t = Math.max(1, Math.min(3, tier));
  const out = {};
  const add = (id, n) => { if (n > 0) out[id] = (out[id] || 0) + n; };
  add('herb', 1 + Math.floor(rng() * (t + 1)));
  const mats = ['blood', 'hide', 'bone'];
  add(pick(rng, mats), t);
  if (t >= 2 && chance(rng, 0.55)) add(pick(rng, mats), 1);
  if (t >= 2 && chance(rng, 0.5)) add(pick(rng, PILL_POOL), 1);
  if (t >= 2 && chance(rng, 0.4)) add(pick(rng, CHARM_POOL), 1);
  if (t >= 3) {
    add('jade', 1);
    if (chance(rng, 0.7)) add(pick(rng, RARE_ITEMS), 1);
  }
  return out;
}

export function rewardOf(state, foe, rng = Math.random) {
  const f = foe || {};
  const tier = f.boss ? 3 : f.elite ? 2 : 1;
  const out = { items: {}, lingshi: 0, merit: 0, wu: 0 };
  const add = (id, n) => { if (n > 0) out.items[id] = (out.items[id] || 0) + n; };
  const mat = f.loot || pick(rng, ['blood', 'hide', 'bone']);
  add(mat, tier + (chance(rng, 0.5) ? 1 : 0));
  if (chance(rng, f.elite || f.boss ? 0.9 : 0.45)) add(pick(rng, ['blood', 'hide', 'bone']), 1);
  if (chance(rng, 0.5)) add('herb', 1 + Math.floor(rng() * 2));
  if (f.elite && chance(rng, 0.45)) add(pick(rng, PILL_POOL), 1);
  if (f.boss) {
    add('jade', 1);
    add(pick(rng, RARE_ITEMS), 1);
  }
  out.lingshi = tier * 3 + Math.floor(rng() * 5) + (f.boss ? 18 : 0);
  out.merit = f.boss ? 40 : f.elite ? 12 : 4;
  out.wu = f.boss ? 2 : f.elite ? 1 : 0;
  return out;
}

export function describeRewards(state, rewards) {
  if (!rewards) return [];
  const out = [];
  for (const [id, n] of Object.entries(rewards.items || {})) {
    if (!n) continue;
    const name = (items.BY_ID[id] && items.BY_ID[id].name) || (life.ITEMS[id] && life.ITEMS[id].name) || id;
    out.push(`${name} ×${n}`);
  }
  if (rewards.lingshi) out.push(`灵石 ${rewards.lingshi}`);
  if (rewards.merit) out.push(`道行 +${rewards.merit}`);
  if (rewards.wu) out.push(`悟 +${rewards.wu}`);
  return out;
}

export function grantRewards(state, rewards) {
  if (!rewards) return [];
  const l = life.ensure(state);
  const notes = [];
  for (const [id, n] of Object.entries(rewards.items || {})) {
    if (!n) continue;
    if (n > 0) {
      if (items.BY_ID[id]) items.add(state, id, n);
      else life.addItem(state, id, n);
    } else if (items.BY_ID[id]) {
      items.take(state, id, -n);
    } else {
      life.takeItem(state, id, -n);
    }
    const name = (items.BY_ID[id] && items.BY_ID[id].name) || (life.ITEMS[id] && life.ITEMS[id].name) || id;
    notes.push(`${name}${n > 0 ? ' +' : ' '}${n}`);
  }
  if (rewards.lingshi > 0) { life.addLingshi(state, rewards.lingshi); notes.push(`灵石 +${rewards.lingshi}`); }
  if (rewards.lingshi < 0) { life.spendLingshi(state, -rewards.lingshi); notes.push(`灵石 ${rewards.lingshi}`); }
  if (rewards.merit > 0) { life.gainMerit(state, rewards.merit); notes.push(`道行 +${rewards.merit}`); }
  if (rewards.wu > 0) { l.wu += rewards.wu; notes.push(`悟 +${rewards.wu}`); }
  return notes;
}

export { rnd, pick, chance };
