/* 灵墟 · 斗法（G-02）
 * ------------------------------------------------------------
 * 3–5 回合轻量卡牌斗法：攻 / 守 / 借势 / 用符 / 服丹 / 退。
 * 这里只放规则常量与对手数据；状态机在 duel_cards.js，账在 life.js 落。
 * 不新增事件卡进 EVENTS（口径 637 不动）：斗法从年度行动、剑冢、后山、渡劫、仇账与路上高光事件接入。
 */

export const DUEL_RULES = {
  maxRounds: 5,
  baseAtk: 10,
  intentAtk: 0.45,
  daoAtk: 0.022,
  rankAtk: 1.5,
  momentumMax: 100,
  guardBase: 8,
  guardDao: 0.03,
  guardPurity: 0.04,
  guardMomentum: 10,
  guardReduce: 0.65,
  borrowBase: 14,
  borrowPurity: 0.10,
  borrowDao: 50,
  borrowQi: 6,
  borrowMomentum: 35,
  minHits: 2.8,
  hpBaseMul: 0.65,
  // 对手气血随这一世的道行 / 剑意 / 境界往上走，但回合数仍在 3–5 之间。
  daoHpDiv: 300,
  intentHpDiv: 120,
  rankHp: 0.12,
  daoAtkDiv: 400,
  rankAtkMul: 0.08,
  atkMul: 1.22,
};

export const DUEL_ACTIONS = [
  { id: 'attack', name: '攻', sub: '剑意', glyph: '剑', desc: '以剑意直取。势越高，这一剑越重。' },
  { id: 'guard', name: '守', sub: '护体', glyph: '守', desc: '收势护体：先挡伤，再回一记。' },
  { id: 'borrow', name: '借势', sub: '道行 · 灵根 · 气运', glyph: '势', desc: '借道行与灵根起势，下一剑更重。' },
  { id: 'charm', name: '用符', sub: '袋中符', glyph: '符', desc: '烧一张符：按灵根生出不同效果。' },
  { id: 'pill', name: '服丹', sub: '袋中丹', glyph: '丹', desc: '咽一颗丹：回气血、提势。越吃越不顶用。' },
  { id: 'retreat', name: '退', sub: '脱身', glyph: '退', desc: '收手退开。成算看灵根、势与气运。' },
];

/* 用符按主灵根分五种：金锐、木愈、水御、火灼、土厚。 */
export const DUEL_CHARM = {
  metal: { name: '庚金符', kind: 'pierce', dmg: 16, detail: '破护体 · 伤害偏高' },
  wood: { name: '青木符', kind: 'heal', dmg: 6, healPct: 0.12, detail: '回气血 12% · 轻伤' },
  water: { name: '玄水符', kind: 'shield', dmg: 8, shield: 12, detail: '轻伤 · 护体 +12' },
  fire: { name: '离火符', kind: 'burn', dmg: 10, detail: '灼烧两回合' },
  earth: { name: '厚土符', kind: 'guard', shield: 16, detail: '护体 +16 · 势 +10' },
};

export const DUEL_INTENTS = {
  strike: { name: '出招', hint: '寻常一击' },
  heavy: { name: '重击', hint: '这一下会重' },
  guard: { name: '守势', hint: '对方在护体' },
  charge: { name: '蓄势', hint: '下一击更沉' },
  drain: { name: '汲血', hint: '会从你身上回血' },
  feint: { name: '虚招', hint: '会削你的势' },
};

/* ≥12 个对手：剑冢、同门、仇家、后山、渡劫、心魔、劫修、守塔人都在表里。 */
export const DUEL_OPPONENTS = [
  {
    id: 'sect_mate', name: '同门试剑', sub: '演武场 · 同辈', kind: 'sect',
    hp: 56, atk: 7, pattern: ['strike', 'guard', 'strike', 'feint'],
    taunt: '他把剑横在身前：“点到为止。”',
    winLine: '你收剑。对方退了一步，抱拳。',
    loseLine: '你被一剑逼到台下，虎口发麻。',
    fleeLine: '你收了剑，退到台边。对方没追。',
    reward: { lingshi: 3, swordIntent: 1, merit: 5 },
    penalty: { wound: { name: '试剑留下的伤', years: 1, pen: 0.12, note: '虎口震裂，握剑发麻。' } },
    fleeCost: 0,
  },
  {
    id: 'sword_spirit', name: '剑冢剑灵', sub: '剑冢 · 石碑里的影子', kind: 'sword',
    hp: 68, atk: 8, pattern: ['strike', 'strike', 'charge', 'heavy'],
    taunt: '碑后没有脚步，只有一柄剑先动。',
    winLine: '剑灵散了，碑上的字亮了一瞬，又暗下去。',
    loseLine: '你被那股剑气压得跪在碑前。',
    fleeLine: '你退下石阶。剑鸣声在背后停了。',
    reward: { swordIntent: 2, merit: 7 },
    penalty: { years: 1, wound: { name: '剑气震伤', years: 2, pen: 0.15, note: '胸口像压着一块冷铁。' } },
    fleeCost: 0,
  },
  {
    id: 'sword_elder', name: '守碑人', sub: '剑冢深处 · 无名老者', kind: 'sword',
    hp: 84, atk: 9, pattern: ['guard', 'heavy', 'strike', 'heavy'],
    taunt: '他坐在碑下，剑放在膝上，没抬头。',
    winLine: '他点点头，把剑拾起来，让开了半步。',
    loseLine: '他一剑拍在你肩上，你半边身子都麻了。',
    fleeLine: '你退了三步。他没起身，也没拦。',
    reward: { swordIntent: 2, merit: 10, lingshi: 4 },
    penalty: { years: 1, wound: { name: '守碑人留下的伤', years: 2, pen: 0.18, note: '肩胛骨疼了半个月。' } },
    fleeCost: 0,
  },
  {
    id: 'grudge_avenger', name: '仇家', sub: '因果 · 仇账到期', kind: 'grudge',
    hp: 66, atk: 9, pattern: ['strike', 'heavy', 'feint', 'strike'],
    taunt: '他站在路口，手里捏着那件旧事。',
    winLine: '他抹了把嘴角，退进雾里。这笔仇，算揭过去一半。',
    loseLine: '他把你按在石阶上，旧事一件件数给你听。',
    fleeLine: '你退开半步。他冷笑一声，没追。',
    reward: { lingshi: 5, swordIntent: 1 },
    penalty: {
      years: 1,
      wound: { name: '仇家留下的伤', years: 2, pen: 0.18, note: '那口气他还没消。' },
      ledger: { kind: 'grudge', name: '斗法结下的仇', years: 6, note: '那一场没打干净' },
    },
    fleeCost: 1,
  },
  {
    id: 'robber', name: '劫修', sub: '山道 · 拦路的人', kind: 'road',
    hp: 60, atk: 8, pattern: ['strike', 'feint', 'strike', 'heavy'],
    taunt: '他看了一眼你腰间的袋子。',
    winLine: '他先松了手，转身滚下石坡。',
    loseLine: '你被按在石头上，脸贴着土。',
    fleeLine: '你收步退开。山道窄，他没追。',
    reward: { lingshi: 8, swordIntent: 1, karma: 1 },
    penalty: {
      years: 1, lingshi: 4,
      wound: { name: '山道上的伤', years: 2, pen: 0.15, note: '肋下挨了一下，走路发闷。' },
    },
    fleeCost: 1,
  },
  {
    id: 'bounty_hunter', name: '赏金客', sub: '山外 · 拿钱办事', kind: 'bounty',
    hp: 70, atk: 9, pattern: ['strike', 'charge', 'heavy', 'strike'],
    taunt: '他从袖里摸出一张画像，看了看你，又收回去。',
    winLine: '画像掉在地上。他捂着胳膊退了。',
    loseLine: '他把你捆在树下，临走搜走了袋里的灵石。',
    fleeLine: '你钻进了林子。背后传来一声骂。',
    reward: { lingshi: 10, swordIntent: 1 },
    penalty: {
      years: 1, lingshi: 6,
      wound: { name: '捆出来的伤', years: 2, pen: 0.16, note: '手腕上勒出两道紫印。' },
    },
    fleeCost: 1,
  },
  {
    id: 'wandering_swordsman', name: '游方剑客', sub: '路上 · 背剑的人', kind: 'road',
    hp: 66, atk: 9, pattern: ['strike', 'guard', 'feint', 'heavy'],
    taunt: '他停下来，问你的剑是哪一柄。',
    winLine: '他收剑，笑了一下：“山外还有人。”',
    loseLine: '你输了半招，站在原处看他走远。',
    fleeLine: '你让开路。他也没多话，走了。',
    reward: { swordIntent: 1, merit: 5, lingshi: 3 },
    penalty: { years: 1, wound: { name: '游方剑客留下的伤', years: 2, pen: 0.14, note: '肩上那一线还在渗血。' } },
    fleeCost: 1,
  },
  {
    id: 'blood_cultivator', name: '血煞邪修', sub: '荒路 · 一身血气', kind: 'evil',
    hp: 64, atk: 10, pattern: ['drain', 'strike', 'drain', 'heavy'],
    taunt: '他舔了舔手背上的血，朝你走过来。',
    winLine: '他倒下去时，身上的血气一下子散了。',
    loseLine: '你的血从伤口里往外淌，他看得很认真。',
    fleeLine: '你退得很干脆。他在背后笑了两声。',
    reward: { lingshi: 12, swordIntent: 1, karma: 1, merit: 4 },
    penalty: {
      years: 2, lingshi: 5,
      wound: { name: '血煞留下的伤', years: 3, pen: 0.2, note: '伤口一直不干。' },
    },
    fleeCost: 1,
  },
  {
    id: 'beast_ape', name: '雷猿', sub: '后山 · 抱石而居', kind: 'beast',
    hp: 74, atk: 8, pattern: ['strike', 'charge', 'heavy', 'strike'],
    taunt: '石头滚下来。雾里有个比人高的影子。',
    winLine: '雷猿丢下石头，往林子里去了。',
    loseLine: '你被撞进灌木里，胸口像挨了一记闷雷。',
    fleeLine: '你顺着坡滑下去。它在后面捶了一下地。',
    reward: { items: { herb: 2, hide: 1 }, swordIntent: 1 },
    penalty: {
      years: 1,
      wound: { name: '雷猿撞出来的伤', years: 2, pen: 0.15, note: '肋下青了一大片。' },
    },
    fleeCost: 1,
  },
  {
    id: 'mountain_wolf', name: '雾中狼王', sub: '后山 · 雾里的牙', kind: 'beast',
    hp: 58, atk: 8, pattern: ['strike', 'feint', 'strike', 'strike'],
    taunt: '雾里先亮起两只眼睛，再亮起一圈。',
    winLine: '头狼退了，狼群跟着散进雾里。',
    loseLine: '你被扑倒在石缝边，肩头见了血。',
    fleeLine: '你点起火折子。狼群退开几步。',
    reward: { items: { herb: 1, hide: 1 }, swordIntent: 1 },
    penalty: {
      years: 1,
      wound: { name: '狼咬的伤', years: 2, pen: 0.13, note: '牙印很深，衣裳黏住了。' },
    },
    fleeCost: 1,
  },
  {
    id: 'realm_guardian', name: '后山守灵', sub: '后山寻物 · 守着一件信物', kind: 'realm',
    hp: 72, atk: 9, pattern: ['guard', 'strike', 'charge', 'heavy'],
    taunt: '它没有脸，手里捧着一件信物，不肯松手。',
    winLine: '守灵散了。那件信物落在你脚边。',
    loseLine: '你被推出石室，背撞在门框上。',
    fleeLine: '你退出石室。守灵还站在原地，没追出来。',
    reward: { tally: 1, swordIntent: 1, lingshi: 4, merit: 6 },
    penalty: { years: 1, wound: { name: '守灵留下的伤', years: 2, pen: 0.16, note: '手背冷得像握过冰。' } },
    fleeCost: 1,
  },
  {
    id: 'tower_keeper', name: '守塔人', sub: '渡劫台 · 塔下提灯的人', kind: 'tower',
    hp: 88, atk: 10, pattern: ['guard', 'strike', 'guard', 'heavy'],
    taunt: '他把灯放在脚边，问你来塔下做什么。',
    winLine: '灯晃了一下。他退开，把路让出来。',
    loseLine: '灯焰压下来，你眼前黑了一瞬。',
    fleeLine: '你退出塔门。灯还亮着。',
    reward: { merit: 10, swordIntent: 1, lingshi: 5 },
    penalty: { years: 2, wound: { name: '塔下受的伤', years: 2, pen: 0.18, note: '耳朵里一直有灯芯爆响。' } },
    fleeCost: 1,
  },
  {
    id: 'inner_demon', name: '心魔', sub: '后山秘境 · 它问你的那句话', kind: 'demon',
    hp: 70, atk: 10, pattern: ['feint', 'heavy', 'strike', 'drain'],
    taunt: '它从你影子里站起来，脸也是你的脸。',
    winLine: '它散了。石室里只剩你自己的呼吸。',
    loseLine: '它走近了。你看见自己退了一步。',
    fleeLine: '你转过身。门在你背后合上。',
    reward: { wu: 1, swordIntent: 1, merit: 6 },
    penalty: { years: 2, wound: { name: '心魔留下的痕', years: 2, pen: 0.2, note: '夜里总听见有人叫你。' } },
    fleeCost: 1,
  },
  {
    id: 'tribulation_guardian', name: '劫云雷将', sub: '渡劫试炼 · 云里先落的一道', kind: 'tribulation',
    hp: 80, atk: 11, pattern: ['charge', 'strike', 'heavy', 'strike'],
    taunt: '云压得很低。雷没落下来，先在云里站着。',
    winLine: '云散了一线。雷声退回云里。',
    loseLine: '一道雷擦着你肩头过去。你跪在台上。',
    fleeLine: '你退下台。云还压在那里。',
    reward: { tribBoost: 0.06, swordIntent: 1, merit: 8 },
    penalty: { years: 2, wound: { name: '雷劈的伤', years: 3, pen: 0.22, note: '半边身子还麻着。' } },
    fleeCost: 1,
  },
  {
    id: 'mirror_self', name: '镜中我', sub: '渡劫台 · 另一条路', kind: 'mirror',
    hp: 68, atk: 9, pattern: ['strike', 'feint', 'guard', 'heavy'],
    taunt: '它用你的剑式起手，连呼吸都一样。',
    winLine: '镜面裂了一道。它退回镜里去。',
    loseLine: '它替你收了剑。你站在原地。',
    fleeLine: '你转身。镜子里的人没有动。',
    reward: { wu: 1, merit: 5, swordIntent: 1 },
    penalty: { years: 1, wound: { name: '镜里带出来的伤', years: 2, pen: 0.15, note: '照镜子时总觉得慢半拍。' } },
    fleeCost: 1,
  },
  {
    id: 'bone_puppet', name: '骨傀', sub: '旧阵窟 · 白骨拼的守物', kind: 'undead',
    hp: 78, atk: 8, pattern: ['guard', 'strike', 'drain', 'heavy'],
    taunt: '骨头自己动了一下，拼成半个人形。',
    winLine: '骨傀散了，地上多了一截旧骨。',
    loseLine: '骨指扣在你腕上，你挣了三次才挣开。',
    fleeLine: '你退到阵外。骨傀没有追出阵眼。',
    reward: { lingshi: 6, items: { bone: 1 }, swordIntent: 1 },
    penalty: { years: 1, wound: { name: '骨傀留下的伤', years: 2, pen: 0.15, note: '手腕上一圈青紫。' } },
    fleeCost: 1,
  },
];

export const DUEL_OPPONENT_ORDER = DUEL_OPPONENTS.map((o) => o.id);

export const DUEL_BY_ID = {};
for (const o of DUEL_OPPONENTS) DUEL_BY_ID[o.id] = o;

/* 触发点 → 对手池（轮着来，第一次最常见的那位先在前面）。 */
export const DUEL_TRIGGER_POOLS = {
  sword: ['sword_spirit', 'sect_mate', 'sword_elder'],
  grudge: ['grudge_avenger'],
  road: ['robber', 'wandering_swordsman', 'blood_cultivator'],
  realm: ['realm_guardian', 'beast_ape', 'mountain_wolf'],
  tribulation: ['tribulation_guardian'],
  demon: ['inner_demon'],
  sect: ['sect_mate', 'mirror_self', 'wandering_swordsman'],
  tower: ['tower_keeper'],
};

export const DUEL_TRIGGER_TEXT = {
  sword: { title: '剑冢试剑', text: '碑后有人把剑横过来。' },
  grudge: { title: '仇账到期', text: '旧账今天找上门。' },
  road: { title: '路上遇人', text: '山道上有人拦住了路。' },
  realm: { title: '后山寻物', text: '石室里，有东西守着那件信物。' },
  tribulation: { title: '渡劫试炼', text: '雷云里先落下一道影子。' },
  demon: { title: '心魔试炼', text: '它从你的影子里站起来。' },
  sect: { title: '同门试剑', text: '有人递来一柄练习用的木剑。' },
  tower: { title: '守塔试炼', text: '塔下提灯的人挡住去路。' },
};
