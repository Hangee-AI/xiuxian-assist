/* ===== 因果链 =====
 * 前面埋的记号，隔几年自己找上门来。
 * 规则：只用 mark() 记过的记号；触发条件是「隔了 N 年」，不是随机数。
 * 每一张都必须是"你之前做过的事"的回声——不记得做过，就不该出现。
 */
import { ensure, bond, gainMerit } from './life.js';

const log = (s, kind, text) => {
  const l = ensure(s);
  l.chronicle.push({ year: l.year, kind, text });
};
const addItem = (s, k, n = 1) => {
  const l = ensure(s);
  l.bag[k] = (l.bag[k] || 0) + n;
};
const gainWu = (s, n, why) => {
  ensure(s).wu += n;
  if (why) log(s, 'deed', why);
};
/* 手上的功夫只有剑意这一本账；上限定死，别让一串旧缘把剑意堆穿 */
export const gainIntent = (s, n) => {
  const l = ensure(s);
  l.swordIntent = Math.min(30, (l.swordIntent || 0) + n);
};
const mark = (s, k) => {
  const l = ensure(s);
  l.story.flags[k] = l.year;
};
const since = (s, k) => {
  const l = ensure(s);
  const at = l.story.flags[k];
  return at ? l.year - at : -1;
};
const gaps = (s, k, a, b) => {
  const n = since(s, k);
  return n >= a && n <= b;
};

const EVERY = ['gate', 'plaza', 'map', 'library', 'alchemy', 'sword', 'realm', 'forest', 'tribulation'];

export const CHAIN = [
  /* ---------- 借药：给出去的那一株 ---------- */
  {
    id: 'c_herb_return', chain: true, once: true, scenes: EVERY,
    cond: (s) => gaps(s, 'lend_herb', 2, 9) && !ensure(s).seen['c_herb_debt'],
    title: '他还了一株',
    body: '那个借药的同门在丹房后头拦住你，手里攥着两株药，根上还带着土。「上次那一株。」他说，「我阿爹说，借命要还两倍。」两株药的叶子上还沾着露水，根须用湿布裹着，他的手指冻得发红，攥得很紧。他往后退了半步，把药举到你面前，眼神躲了一下。',
    opts: [
      {
        t: '收下两株',
        res: '他把药塞给你，转身就走，走得很快。',
        fx: (s) => {
          addItem(s, 'herb', 2);
          bond(s, 'shen', 1);
          log(s, 'deed', '那个借药的同门还了你两株药——借命还两倍。');
        },
      },
      {
        t: '只收一株',
        res: '他愣了一下，把另一株收回去，说：「那我记着。」',
        fx: (s) => {
          addItem(s, 'herb', 1);
          bond(s, 'shen', 2);
          gainMerit(s, 2);
          mark(s, 'herb_friend');
          log(s, 'deed', '他只收了借出去的一株，多的那株退回去了。');
        },
      },
    ],
  },
  {
    id: 'c_herb_debt', chain: true, once: true, scenes: EVERY,
    cond: (s) => gaps(s, 'lend_herb', 5, 20) && !ensure(s).seen['c_herb_return'],
    title: '他没还',
    body: '丹房外的告示换了一张。你去看了才发现，是记名字的——那个同门已经不在了。他的东西还堆在墙角，多了一株没动过的药。墙角堆着几件旧衣和一只破药篓，那株药压在篓底，根上还带着干泥。告示上的墨迹被雨水打淡，名字旁边画了一道杠。',
    opts: [
      {
        t: '把药拿走',
        res: '你把它揣进袖子里。回廊下没人看见。',
        fx: (s) => {
          addItem(s, 'herb', 1);
          log(s, 'deed', '同门死了，你在他的遗物里拿了一株药。');
        },
      },
      {
        t: '替他烧一炷香',
        res: '香烧得很顺，一直到根。',
        fx: (s) => {
          gainWu(s, 1, '你替一个没还药的同门烧了炷香。');
          gainMerit(s, 3);
        },
      },
    ],
  },

  /* ---------- 拒借：那扇没开的门 ---------- */
  {
    id: 'c_refuse_later', chain: true, once: true, scenes: EVERY,
    cond: (s) => gaps(s, 'refuse_herb', 3, 14),
    title: '他也学会说不',
    body: '这回是你去借。那个同门站在门口，听完，说：「我这儿也只剩一株。」然后关了门。门板上的漆皮掉了好几块，门缝里透出一点油烟味，他的影子在门后停了停。你听见门闩落下的闷响，脚边的石阶上落着几片干叶。门框边挂着一把旧扫帚，帚头朝外。窗纸上透着一个人影，站了一会儿才走开。',
    opts: [
      {
        t: '站在门口等',
        res: '门开了一条缝。他递出半株，断口很齐。「就这些。」门里飘出一点药味，很快又被门缝压了回去。',
        fx: (s) => {
          addItem(s, 'herb', 1);
          log(s, 'deed', '你被拒过一次，站在门口等来了半株药。');
        },
      },
      {
        t: '转身走',
        res: '你想起来当年那句「只剩一株」，是他学你的。你走了几步，听见门闩在里面扣了一声。',
        fx: (s) => {
          gainWu(s, 1, '你想起当年拒借的那句话，被人原样还了回来。');
        },
      },
    ],
  },

  /* ---------- 山门的狗 ---------- */
  {
    id: 'c_dog_box', chain: true, once: true, scenes: ['gate', 'plaza', 'map', 'forest'],
    cond: (s) => gaps(s, 'dog_friend', 2, 8),
    title: '它往墙根刨',
    body: '那条黄狗在照壁后头刨土，刨得很起劲。看见你，它退开半步，盯着那个坑。坑边的土是新刨的，湿泥里混着几根草根，黄狗的爪子上全是泥，尾巴垂着。它喘着气，鼻尖抽了抽，眼睛一直盯着坑底。坑边还丢着一根啃剩的骨头，骨头上沾着湿泥。黄狗把前爪搭在门槛上，看你的手，耳朵往后贴着。',
    opts: [
      {
        t: '挖开看看',
        res: '是个旧木匣，锁早烂了。里头有半册残页，字迹被水洇开。页脚压着半枚干了的朱印，认不出字。',
        fx: (s) => {
          gainWu(s, 2, '狗刨出的土里埋着一只旧木匣，里头是半册残页。');
          gainMerit(s, 2);
        },
      },
      {
        t: '把它拉走',
        res: '它不太情愿。你摸了摸它的背，它就把下巴搁在你鞋上了。那坑还敞着，后来被雨填平了。',
        fx: (s) => {
          bond(s, 'shen', 1);
          log(s, 'deed', '你没挖那个坑，把狗拉走了。它趴在你的鞋上。');
        },
      },
    ],
  },
  {
    id: 'c_dog_old', chain: true, once: true, scenes: ['gate', 'plaza', 'map'],
    cond: (s) => gaps(s, 'dog_friend', 8, 30),
    title: '它趴在门口',
    body: '那条狗已经不动了。它趴在照壁下，背对着门，身子贴着地，没再动。它身边的土被压出一个浅窝，毛上沾着草屑，一只前爪还伸在门槛的影子里。你伸手碰了碰它的耳朵，已经硬了，耳尖上留着一道旧疤。它身边放着一只旧碗，碗里的水干了，碗底结着一圈泥。照壁根的土被它的身子压得很实，旁边还有几个爪印，一直通到门外。',
    opts: [
      {
        t: '把它埋了',
        res: '你在照壁后头挖了个坑。土很松，一铲就下去。你把那只旧碗也放进坑里，一起埋了。',
        fx: (s) => {
          mark(s, 'dog_buried');
          gainWu(s, 1, '你把山门那条黄狗埋在了照壁后头。');
          gainMerit(s, 5);
        },
      },
      {
        t: '站一会儿，走进门',
        res: '你进了门。它没跟上来。门缝里透进来的风，把地上的毛吹动了一下。',
        fx: (s) => {
          gainWu(s, 1, '你在山门口站了一会儿，没埋那条狗。');
        },
      },
    ],
  },

  /* ---------- 带路的老人 ---------- */
  {
    id: 'c_oldman_son', chain: true, once: true, scenes: ['gate', 'plaza', 'map'],
    cond: (s) => gaps(s, 'oldman_led', 3, 12),
    title: '他的儿子来拜师',
    body: '山门口排着队。一个背柴的年轻人排到一半回头看你，眼睛很像当年那个老人。轮到他时，执事问他：「你为什么来？」他说：「我阿爹说，这山上有个肯带路的人。」年轻人背上的柴捆勒得很紧，草绳勒进肩头，他的布鞋沾满山道上的黄泥。他说话时喉结动了一下，手一直攥着背柴的绳头，没松开。',
    opts: [
      {
        t: '走过去，替他说一句',
        res: '执事看了你一眼，把他的名字写在了第三行。',
        fx: (s) => {
          gainMerit(s, 5);
          mark(s, 'boy_in');
          gainWu(s, 1, '你替一个背柴的年轻人在山门口说了句话。');
          log(s, 'deed', '你替老人儿子说情，他入了外门。');
        },
      },
      {
        t: '站着，等他自己说',
        res: '他自己把话说完。执事点头，写了名字。',
        fx: (s) => {
          gainWu(s, 2, '你没开口。那个年轻人自己把话说完了。');
        },
      },
    ],
  },

  /* ---------- 面摊的那一文钱 ---------- */
  {
    id: 'c_noodle_back', chain: true, once: true, scenes: ['gate', 'plaza', 'map'],
    cond: (s) => gaps(s, 'noodle_kind', 2, 10),
    title: '面还是那碗面',
    body: '下山办事，又走到那个面摊。摊主抬头看了你一眼，没说话，转身下面，多卧了一个蛋。灶台边的碗摞得很高，锅里水开着，白汽糊住了窗纸，他把蛋磕进锅沿。他拿袖子擦了擦碗沿，把碗推到你面前，筷子搁在碗口。锅边的风箱拉了两下，火苗蹿起来。摊主围裙上沾着一片油渍，手腕上缠着一根褪色的红绳。',
    opts: [
      {
        t: '吃完，把钱压在碗底',
        res: '你走远了，回头看见他拿起碗，摸出那几文钱，叹了口气。他把铜钱在手里掂了掂，收进灶边的陶罐。',
        fx: (s) => {
          gainMerit(s, 3);
          gainWu(s, 1, '你在山下吃了碗面，还是多留了钱。');
        },
      },
      {
        t: '跟他坐下喝一碗',
        res: '他给你倒了碗自家酿的。你坐在摊子边，听了一下午山下的闲话。太阳偏西时，摊边添了两张新凳子。',
        fx: (s) => {
          gainWu(s, 2, '你在面摊边坐了一下午，听山下的闲话。');
          addItem(s, 'herb', 1);
        },
      },
    ],
  },

  /* ---------- 剑冢的黑猫 ---------- */
  {
    id: 'c_cat_again', chain: true, once: true, scenes: ['sword', 'realm', 'map'],
    cond: (s) => gaps(s, 'cat_led', 3, 12),
    title: '猫又蹲在那块断碑上',
    body: '它蹲在断碑顶上舔爪子。碑上那行磨平的字，这回看得清了一半：「……某年，此处留一剑。」猫的尾巴尖有一撮白毛，爪子按着碑面，碑缝里长出一小簇青苔。你走近时，它抬起头看了你一眼，又把下巴搁回爪子上。碑顶积着一层薄土，猫爪踩出两个小印。断碑旁边的草被压平了一片，草根里藏着几粒碎骨。',
    opts: [
      {
        t: '把手按在碑上',
        res: '碑下很凉。有什么东西顺着你的手心往上走，走了一半又退了。你把手拿开，掌心里沾了一点青苔的绿。',
        fx: (s) => {
          gainWu(s, 2, '你把手按在那块断碑上，摸到了半句没说完的话。');
        },
      },
      {
        t: '留意记下位置',
        res: '你在心里记了方位。猫看了你一眼，跳下去走了。它落地时踩翻了一块小石头，滚到碑脚停住。',
        fx: (s) => {
          ensure(s).story.flags.swordspot = ensure(s).year;
          gainWu(s, 1, '你记下了那块断碑的方位。');
        },
      },
    ],
  },

  /* ---------- 断碑：猫的第二回声 ---------- */
  {
    id: 'c_cat_dig', chain: true, once: true, scenes: ['sword', 'realm'],
    cond: (s) => since(s, 'swordspot') >= 2,
    title: '碑下的土是新翻过的',
    body: '你回到那块断碑前。碑底下的土被人翻过，又填回去，填得不太整齐。碑下的新土里混着碎瓦片，你蹲下去，指头碰到一块硬东西。那块石头边上的草被踩倒了几根，泥里留着爪印。',
    opts: [
      {
        t: '挖开',
        res: '底下是一把没有鞘的短剑，锈得只剩个形状。握着它，手腕先酸了一下。',
        fx: (s) => {
          gainIntent(s, 2);
          mark(s, 'sword_dug');
          gainWu(s, 1, '你在断碑下挖出一把没有鞘的锈剑。');
          log(s, 'deed', '断碑下的土里埋着一把锈剑。');
        },
      },
      {
        t: '把它填回去',
        res: '你把土拍平，想了想，又添了把草籽。',
        fx: (s) => {
          gainMerit(s, 4);
          gainWu(s, 1, '你把被翻开的土重新填了回去。');
        },
      },
    ],
  },
];

export { since as chainSince, mark };
