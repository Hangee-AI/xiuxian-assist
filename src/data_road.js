/* 灵墟 · 路上的事（人心层）
 * ------------------------------------------------------------
 * 之前路上的事是「抢一半灵石 / −1 年」这种软钉子。
 * 真正的山里不是这样：你身上有钱，路上就有人盯着；
 * 你得罪过人，路上就有人等着；你运气不好，路上就躺着一具还没凉透的尸体。
 *
 * 这一层只做一件事：把「别人会害你」变成每年走路时的真实概率。
 *   - 谋财（劫灵石、劫药、劫剑）
 *   - 索命（仇家、赏金、杀人夺宝）
 *   - 决斗（同门寻衅、赌注是名声和灵石）
 *   - 出卖（同行的人在你背后）
 *   - 假意求助、酒里有东西、山寨收过路费、路边尸体
 *
 * 强度跟着「你身上有多少东西」和「你结过多少仇」走——穷且干净的人，路上没人认得。
 */
import {
  ensure, spend, yearsLeft, isDead, addItem, takeItem, hasItem,
  addLingshi, spendLingshi, lingshiOf, karma, bond, log, gainMerit,
} from './life.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const alive = (s) => !isDead(s);
/* 路边求助那张卡的结果有两支，res 得跟着 fx 走，不能再是一句写死的话 */
let lastHelperHurt = false;

/** 这一世到这里为止：决斗输了，人就没了 */
const dieBy = (s, note) => { const l = ensure(s); l.year = l.span; l.deathNote = note; };

/** 身上值钱的东西，按贵重排一份清单——劫匪不看脸，看这个 */
function valuables(s) {
  const l = ensure(s);
  const out = [];
  if (l.bag.sword) out.push('sword');
  if (l.bag.jade) out.push('jade');
  if (l.bag.tally) out.push('tally');
  if (l.bag.pill) out.push('pill');
  if (l.bag.herb >= 2) out.push('herb');
  return out;
}

/** 抢走一件东西（优先剑、玉、簿，最后才是药和丹） */
function takeOneValuable(s) {
  const v = valuables(s);
  if (!v.length) return null;
  const id = v[0];
  const l = ensure(s);
  if (id === 'herb') { l.bag.herb = Math.max(0, (l.bag.herb || 0) - 2); return '两株药'; }
  l.bag[id] = 0;
  return { sword: '那柄剑', jade: '那块玉', tally: '那本簿子', pill: '那颗丹' }[id];
}

/** 输一场：折寿 + 被扒一层皮。寿元见底的人会真的死在这条路上。 */
function loseFight(s, years, line) {
  spend(s, years);
  const lost = takeOneValuable(s);
  log(s, 'evil', line);
  if (isDead(s)) return;
  if (lost) log(s, 'evil', `他们顺手拿走了你${lost}。`);
}

const CARDS = [
  /* ---------------------------------- 谋财 ---------------------------------- */
  {
    id: 'r_rob_money',
    weight: 10,
    need: (s) => lingshiOf(s) >= 5,
    build: (s) => ({
      id: 'r_rob_money',
      title: '两个人，一前一后',
      body: '山道窄处，前面那个蹲下系鞋带，后面那个停在你半步之外。「兄弟，借点灵石。」他说得很客气，手一直按在腰上。',
      opts: [
        {
          t: '给一半',
          res: '你数出灵石递过去。后面那个还替你把袋口系好了。',
          fx: (s2) => {
            const n = Math.ceil(lingshiOf(s2) / 2);
            spendLingshi(s2, n);
            log(s2, 'deed', `山道上被人借走 ${n} 枚灵石。他们说：谢了。`);
          },
        },
        {
          t: '全给',
          res: '你把袋子整个递过去。他们愣了一下，拿走了，没打你。',
          fx: (s2) => {
            const n = lingshiOf(s2);
            spendLingshi(s2, n);
            log(s2, 'deed', `山道上把 ${n} 枚灵石全给了人。命比钱要紧。`);
          },
        },
        {
          t: '拔剑（决斗）',
          duel: {
            foe: { name: '外门旧衣', sub: '拦路 · 两个人', hp: 58, atk: 5, kind: 'bandit' },
            win: { res: '后面那个人先松了手。前面那个想跑，被你绊倒在石阶上。', fx: (s2) => {
              addLingshi(s2, 8 + Math.floor(Math.random() * 10));
              karma(s2, 1);
              log(s2, 'evil', '山道上你把人打退了，捡了他们袋里的灵石。');
            } },
            lose: { res: '你被按在石头上，脸贴着土。他们走的时候没再看你。', fx: (s2) => loseFight(s2, 10, '山道上你被两个人打了个半死。') },
            flee: { res: '你收剑退开。他们也没追——这一带的人都知道，追进林子就没命了。', fx: (s2) => spend(s2, 3) },
          },
        },
      ],
    }),
  },
  {
    id: 'r_rob_herb',
    weight: 6,
    need: (s) => (ensure(s).bag.herb || 0) >= 2,
    build: () => ({
      id: 'r_rob_herb',
      title: '背药的人',
      body: '背篓里那股苦味隔着十步都闻得到。对面那人向你身后看了一眼：「你背的是后山的药？」',
      opts: [
        {
          t: '说是路上捡的',
          res: '他笑了一下，没再问。走出十几步，你发现背篓轻了。',
          fx: (s2) => {
            const l = ensure(s2);
            const back = Math.max(0, (l.bag.herb || 0) - 2);
            l.bag.herb = back;
            log(s2, 'evil', '有人在路上摸走了你两株药。');
          },
        },
        {
          t: '不认（−2 年）',
          res: '你们在石阶上僵了半个时辰。他最后让开了，但记住了你的脸。',
          fx: (s2) => {
            spend(s2, 2);
            karma(s2, 1);
            log(s2, 'evil', '路上有人要你的药，你没给。他记住了你的脸。');
          },
        },
      ],
    }),
  },
  /* ---------------------------------- 索命 ---------------------------------- */
  {
    id: 'r_kill_grudge',
    weight: 9,
    need: (s) => (ensure(s).karma || 0) >= 2,
    build: () => ({
      id: 'r_kill_grudge',
      title: '他等在这儿很久了',
      body: '那人是替你数过日子的。他说：「我算着你会走这条道。」他把手里的东西丢在一边——不是为了钱。',
      opts: [
        {
          t: '应下这一场',
          duel: {
            foe: { name: '寻仇的人', sub: '业债 · 专程来的', hp: 84, atk: 8, kind: 'grudge' },
            win: { res: '他倒在雾里。你从他身上拿了东西——这不会让事情变小。', fx: (s2) => {
              karma(s2, 1);
              addLingshi(s2, 12 + Math.floor(Math.random() * 12));
              log(s2, 'evil', '一个寻仇的人倒在雾里。你从他身上拿了东西——这不会让事情变小。');
            } },
            lose: { res: '他没让你说完。雾里那一下很干脆——他等这一天等了很多年。', fx: (s2) => { dieBy(s2, `第 ${ensure(s2).year} 年。他找上你了。山道上没有别人，也没有人替你收尸。`); } },
            flee: { res: '你退回雾里。他没追——他知道你还会走这条路。', fx: (s2) => spend(s2, 4) },
          },
        },
        {
          t: '转身跑（−5 年）',
          res: '你跑了。跑出二里地才敢回头，雾里没有人追。',
          fx: (s2) => {
            spend(s2, 5);
            log(s2, 'evil', '有人在山道上等你。你跑了。');
          },
        },
        {
          t: '跪下认错',
          res: '你跪了。他看了很久，说：「跪一次不够。」然后走了。',
          fx: (s2) => {
            spend(s2, 3);
            karma(s2, 2);
            log(s2, 'evil', '你向一个寻仇的人跪下了。他说：跪一次不够。');
          },
        },
      ],
    }),
  },
  {
    id: 'r_kill_bounty',
    weight: 5,
    need: (s) => (ensure(s).hunt && ensure(s).hunt.arrived) || (ensure(s).karma || 0) >= 4,
    build: () => ({
      id: 'r_kill_bounty',
      title: '赏钱',
      body: '三个人堵在桥头。领头的掏出一张纸，纸上画的是你。「有人出钱。我们吃这碗饭。」',
      opts: [
        {
          t: '拼一场',
          duel: {
            foe: { name: '赏金客', sub: '三个人 · 吃这碗饭的', hp: 112, atk: 11, kind: 'bounty' },
            win: { res: '桥头还剩两个站着。他们互相看了一眼，走了。', fx: (s2) => {
              addLingshi(s2, 20 + Math.floor(Math.random() * 20));
              log(s2, 'evil', '你在桥头把赏金客打退了。这行当里，你的价码又涨了。');
            } },
            lose: { res: '三个人。你砍倒一个，剩下两个按住了你。他们不吃这一行的亏。', fx: (s2) => { dieBy(s2, `第 ${ensure(s2).year} 年。桥头。他们领了赏钱，把你的名字划掉。`); } },
            flee: { res: '你跳下桥，水很冷。他们在上面骂了两句。', fx: (s2) => { spend(s2, 6); spendLingshi(s2, Math.ceil(lingshiOf(s2) / 2)); } },
          },
        },
        {
          t: '把东西全丢下（−8 年）',
          res: '你把身上的东西都扔了，趁他们低头去捡的时候往林子里钻。',
          fx: (s2) => {
            spendLingshi(s2, lingshiOf(s2));
            takeItem(s2, 'pill', 1);
            spend(s2, 8);
            log(s2, 'evil', '赏金客在桥头堵你。你丢了身上所有东西才换来一条路。');
          },
        },
      ],
    }),
  },
  /* ---------------------------------- 决斗 ---------------------------------- */
  {
    id: 'r_duel_same',
    weight: 8,
    need: () => true,
    build: () => ({
      id: 'r_duel_same',
      title: '同门寻衅',
      body: '「听说你在后山混得不错。」他是内门的人，剑在手上，不是在背上。「赌点什么？灵石，还是你的脸？」',
      opts: [
        {
          t: '应战',
          duel: {
            foe: { name: '内门师兄', sub: '同门 · 赌的是脸面', hp: 70, atk: 6, kind: 'peer' },
            win: { res: '三招过后他收了剑，笑了一下：「行。以后别说我欺负新人。」', fx: (s2) => {
              addLingshi(s2, 6);
              bond(s2, 'shen', 1);
              log(s2, 'deed', '同门寻衅，你接下了。三招过后他认了输。');
            } },
            lose: { res: '他把你的灵石倒进自己袋里，说：记着。', fx: (s2) => {
              spend(s2, 4);
              spendLingshi(s2, Math.min(6, lingshiOf(s2)));
              karma(s2, 1);
              log(s2, 'evil', '同门寻衅，你输了。');
            } },
            flee: { res: '你退了半步，他不追——同门之间，认输就是认输。', fx: (s2) => { bond(s2, 'shen', -1); spend(s2, 1); } },
          },
        },
        {
          t: '认输（丢人）',
          res: '你说：我打不过你。他笑得很响。',
          fx: (s2) => {
            bond(s2, 'shen', -1);
            log(s2, 'hum', '同门在路口寻衅，你认得干脆。围观的人笑了一声。');
          },
        },
        {
          t: '拔剑，往死里打',
          duel: {
            foe: { name: '内门师兄', sub: '这一场不留余地', hp: 76, atk: 8, kind: 'peer' },
            win: { res: '他躺在地上起不来。围观的人没有一个人说话。', fx: (s2) => {
              addLingshi(s2, 14);
              karma(s2, 2);
              log(s2, 'evil', '你把同门打到爬不起来。这件事会传开——不一定往好的方向。');
            } },
            lose: { res: '你下死手，他也没留。最后是别人把你们拉开的。', fx: (s2) => {
              loseFight(s2, 12, '同门动了真火。你被打到吐血。');
              karma(s2, 1);
            } },
            flee: { res: '你收剑了。他骂了一句，没追。', fx: (s2) => { spend(s2, 2); karma(s2, 1); } },
          },
        },
      ],
    }),
  },
  /* ---------------------------------- 人心 ---------------------------------- */
  {
    id: 'r_fake_hurt',
    weight: 7,
    need: () => true,
    build: () => ({
      id: 'r_fake_hurt',
      title: '躺在路边的人',
      body: '一个人捂着肚子躺在石阶上，血从指缝里渗出来。「师兄……帮个忙……」他另一只手一直缩在袖子里。',
      opts: [
        {
          t: '蹲下去扶他',
          res: () => (lastHelperHurt
            ? '他袖子里有东西。不是伤。'
            : '他袖子里没有刀。那只手一直按着伤口，血是热的。'),
          fx: (s2) => {
            if (Math.random() < 0.55) {
              lastHelperHurt = true;
              loseFight(s2, 6, '你蹲下去扶他，他袖子里那把刀捅进了你肋下。他跑了，还带走了你身上的东西。');
              if (alive(s2)) karma(s2, 1);
            } else {
              lastHelperHurt = false;
              const l = ensure(s2);
              l.wu = (l.wu || 0) + 1;
              gainMeritSafe(s2, 3);
              log(s2, 'hum', '路边躺着的人是真受伤。你背他走了半程，他说他记住了你的样子。');
            }
          },
        },
        {
          t: '绕开走',
          res: '你从石阶的另一边走上去。他在后面叫了两声，就不叫了。',
          fx: (s2) => {
            log(s2, 'hum', '路边有人躺在血里。你绕开了。');
          },
        },
        {
          t: '先喊人',
          res: '你站在十步外喊了一声。没人应。你再喊，还是没人。',
          fx: (s2) => {
            spend(s2, 1);
            log(s2, 'hum', '路边有人躺着，你喊了两声，没人应。你走了。');
          },
        },
      ],
    }),
  },
  {
    id: 'r_poison_wine',
    weight: 6,
    need: (s) => (ensure(s).year || 16) >= 20,
    build: () => ({
      id: 'r_poison_wine',
      title: '有人请你喝一碗',
      body: '半山亭里摆着一小桌。「坐。」他不说自己是谁，「这一带的人都要喝这一碗。」',
      opts: [
        {
          t: '喝了',
          res: '酒是甜的。',
          fx: (s2) => {
            if (Math.random() < 0.45) {
              spend(s2, 5);
              log(s2, 'evil', '你在半山亭喝了一碗酒。那天之后你咳了五年，肺里像有沙子。');
            } else {
              gainMeritSafe(s2, 2);
              bond(s2, 'chen', 1);
              log(s2, 'deed', '半山亭里那碗酒没毒。他说：以后有事可以来找我。');
            }
            },
        },
        {
          t: '不喝，走',
          res: '你把碗推回去。他端着碗，一直看到你走出亭子。',
          fx: (s2) => {
            karma(s2, 1);
            log(s2, 'hum', '半山亭里有人请你喝酒。你没喝。他记住了。');
          },
        },
      ],
    }),
  },
  {
    id: 'r_toll',
    weight: 5,
    need: () => true,
    build: () => ({
      id: 'r_toll',
      title: '此路是我开',
      body: '五个人横在林道上，中间那个抱着胳膊：「过路的，意思意思。」',
      opts: [
        {
          t: '给 6 枚（−1 年）',
          res: '他们数了数，让开了。',
          fx: (s2) => {
            spendLingshi(s2, 6);
            spend(s2, 1);
            log(s2, 'deed', '林道上交了 6 枚过路钱。');
          },
        },
        {
          t: '绕远（−3 年）',
          res: '你多走了三天，鞋子磨穿了。',
          fx: (s2) => {
            spend(s2, 3);
            log(s2, 'deed', '林道被山匪堵了，你绕了远路。');
          },
        },
        {
          t: '打过去',
          duel: {
            foe: { name: '山匪', sub: '五个人 · 收过路钱的', hp: 96, atk: 7, kind: 'bandit' },
            win: { res: '他们散了。收来的过路钱撒了一地，你捡了两把。', fx: (s2) => {
              addLingshi(s2, 10);
              karma(s2, 1);
              log(s2, 'evil', '你把山匪打散了，捡了他们收来的过路钱。');
            } },
            lose: { res: '他们下手没有规矩。你被打进了沟里，醒来的时候天快黑了。', fx: (s2) => loseFight(s2, 9, '山匪那五个人下手没有规矩。') },
            flee: { res: '你退回去，绕了远路。他们在后面笑。', fx: (s2) => spend(s2, 3) },
          },
        },
      ],
    }),
  },
  {
    id: 'r_corpse',
    weight: 4,
    need: () => true,
    build: () => ({
      id: 'r_corpse',
      title: '还没凉透',
      body: '一个人趴在道边，衣领上还挂着露水。手里攥着一枚灵石，攥得很紧。',
      opts: [
        {
          t: '搜身',
          res: '你掰开他的手。',
          fx: (s2) => {
            addLingshi(s2, 4 + Math.floor(Math.random() * 6));
            if (Math.random() < 0.4) addItem(s2, 'pill', 1);
            karma(s2, 1);
            log(s2, 'hum', '路边有人刚死。你搜了他的身。');
          },
        },
        {
          t: '埋了',
          res: '你用剑挖了个浅坑。石头压在上面，免得被野物刨开。',
          fx: (s2) => {
            spend(s2, 1);
            gainMeritSafe(s2, 4);
            log(s2, 'deed', '路边有人刚死。你把他埋了。');
          },
        },
        {
          t: '走开',
          res: '你没停。走出很远，还是记得那枚灵石的颜色。',
          fx: (s2) => log(s2, 'hum', '路边有人刚死。你没停。'),
        },
      ],
    }),
  },
];

/** 同行者出卖：只有队伍里有人的时候才会出现 */
function betrayCard(s) {
  const l = ensure(s);
  const party = l.party || [];
  if (!party.length) return null;
  const who = party[0];
  return {
    id: 'r_betray',
    title: '醒来的时候，只剩你一个',
    body: '火堆还在。你的袋子在地上，口是开的。跟你走了两年的人，不见了。',
    opts: [
      {
        t: '追',
        res: '你顺着脚印追了半里，脚印在溪边断了。',
        fx: (s2) => {
          spend(s2, 2);
          spendLingshi(s2, Math.ceil(lingshiOf(s2) / 2));
          log(s2, 'evil', `同行的人跑了。追了两天，只追回一半东西。`);
        },
      },
      {
        t: '不追了',
        res: '你重新把火点上，一个人坐到天亮。',
        fx: (s2) => {
          spendLingshi(s2, Math.ceil(lingshiOf(s2) / 2));
          const lost = takeOneValuable(s2);
          log(s2, 'evil', `同行的人带着你的东西走了。${lost ? `连${lost}也没了。` : ''}`);
        },
      },
    ],
  };
}

/** 功德也走 life 的口子：道行记在 state.merit 上，不记在 life 里 */
function gainMeritSafe(s, n) {
  try {
    gainMerit(s, n);
  } catch { /* 加不上就算了，不能因为功德把一条路断掉 */ }
}

/**
 * 抽一张路上的「人心」卡。叫法跟旧的 drawRoadEncounter 一致，方便直接换。
 * 概率：基础 0.16，身上灵石越多、业力越重，越高（上限 0.42）；两年一次封顶。
 */
export function drawRoad(state) {
  const l = ensure(state);
  if (l.dead) return null;
  if (l.year - (l.lastRoad || 0) < 2) return null;
  const rich = Math.min(0.16, lingshiOf(state) * 0.008);
  const hated = Math.min(0.10, Math.max(0, l.karma || 0) * 0.025);
  const p = 0.16 + rich + hated;
  if (Math.random() > p) return null;
  l.lastRoad = l.year;

  if (Math.random() < 0.06) {
    const b = betrayCard(state);
    if (b) return b;
  }
  const pool = CARDS.filter((c) => !c.need || c.need(state));
  if (!pool.length) return null;
  const total = pool.reduce((a, c) => a + (c.weight || 5), 0);
  let r = Math.random() * total;
  for (const c of pool) {
    r -= c.weight || 5;
    if (r <= 0) return c.build(state);
  }
  return pick(pool).build(state);
}

/**
 * 出门历练专用：路上摊上的事。
 * 和 drawRoad 不同——它不掷概率（出不出事是「这一趟」的运气，由 sect 决定），
 * 也不占转场那次的名额（两年一趟历练，转场的次数另算）。
 * 境界越高，越可能碰上「人」：仇家、赏金客、同门寻衅，而不是山匪小喽啰。
 */
export function drawRoadRisk(state, tier = 1) {
  const pool = CARDS.filter((c) => !c.need || c.need(state));
  if (!pool.length) return null;
  const heavy = pool.filter((c) => /grudge|bounty|peer/.test(c.id));
  const useHeavy = tier >= 2 && heavy.length && Math.random() < 0.45;
  const list = useHeavy ? heavy : pool;
  const total = list.reduce((a, c) => a + (c.weight || 5), 0);
  let r = Math.random() * total;
  for (const c of list) {
    r -= c.weight || 5;
    if (r <= 0) return c.build(state);
  }
  return list[list.length - 1].build(state);
}

export { CARDS as ROAD_CARDS };
