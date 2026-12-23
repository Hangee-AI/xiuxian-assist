/* ===== 修行路线 =====
 * 师承是「谁教你一门手艺」；路线是「你拿命往哪边换」。
 * 这两件事不冲突：一个炼丹的人可以走剑修，一个剑修也可以去丹房守炉。
 *
 * 十八条（四条路 × 三层）只在这一世选了那条路之后才出：
 *   way = 'sword' | 'dan' | 'fu' | 'body'
 *   minRealm = 0 / 1 / 2    练气 / 筑基 / 金丹 各开一层
 *
 * 路线不是白给的：
 *   剑修  战力随境界往上走
 *   丹修  闭关更有效，丹药多续一年
 *   符修  渡劫更稳
 *   体修  气血更厚，筋骨更经得住闭关
 * 这些被动由 wayPassive() 一处算出，life / power_wire / vitals 各自读，
 * 别在四个地方各写一遍。
 *
 * 卡里的选项全部三选一：花年头、换人情/业力、或者干脆不碰。
 * 正文不点名 zhao / chen / laozu 这类会离场的人，免得 namesGone 把卡拦掉。
 */
/* 这些 helper 由 life.js 在模块初始化时注入，不直接 import。
 * 直接 import 会形成 life.js ↔ data_way.js 的循环依赖：esbuild 打单文件时
 * 会把被循环依赖的模块体排到引用之后，EVENTS.push(...WAY_CARDS) 先跑，
 * WAY_CARDS 还是 undefined，整个后山秘境在启动时就报错。
 * 注入后卡池仍在 data_way 里定义，helper 在真正点选项时才查表。 */
let H = null;
export function bindWayHelpers(h) { H = h; }
const ensure = (s) => H.ensure(s);
const bond = (...a) => H.bond(...a);
const gainMerit = (...a) => H.gainMerit(...a);
const spend = (...a) => H.spend(...a);
const addItem = (...a) => H.addItem(...a);
const addLingshi = (...a) => H.addLingshi(...a);
const addWound = (...a) => H.addWound(...a);
const notePill = (...a) => H.notePill(...a);
const spendLingshi = (...a) => H.spendLingshi(...a);
const dungeonEcho = (...a) => H.dungeonEcho(...a);
const injuryOf = (s) => H.injuryOf(s);
const healInjury = (...a) => H.healDungeonInjury(...a);
/* 剑狱因果链的记号：写年份，读「过了几年」。audit 按这两个名字扫读写。 */
const mark = (s, k) => {
  const l = ensure(s);
  l.story.flags[k] = l.year;
};
const since = (s, k) => {
  const l = ensure(s);
  const y = Number(l.story.flags[k]) || 0;
  return y ? l.year - y : 0;
};

const EVERY = ['gate', 'plaza', 'map', 'library', 'alchemy', 'sword', 'realm', 'forest', 'tribulation'];

const log = (s, kind, text) => {
  const l = ensure(s);
  l.chronicle.push({ year: l.year, kind, text });
};

const sec = (s, n) => {
  const l = ensure(s);
  // n 按「成」写（5 = 五成）。life.seclude 里是 got * (1 + secBonus)，存小数。
  l.secBonus = (l.secBonus || 0) + n / 10;
};
const trib = (s, n) => {
  const l = ensure(s);
  l.tribBoost = (l.tribBoost || 0) + n;
};
const intent = (s, n) => {
  const l = ensure(s);
  l.swordIntent = Math.max(0, Math.min(30, (l.swordIntent || 0) + n));
};

/* ------------------------------- 四条路 ------------------------------- */

export const WAYS = {
  sword: {
    key: 'sword',
    name: '剑修',
    short: '剑',
    desc: '把命交给手里那柄剑。',
    line: '剑在人在。',
    passive: '战力随境界增长，剑意更容易养起来。',
  },
  dan: {
    key: 'dan',
    name: '丹修',
    short: '丹',
    desc: '以炉火换寿元，以丹丸换一线生机。',
    line: '一炉一炉地熬。',
    passive: '闭关每年多一分收成，丹药多续一年。',
  },
  fu: {
    key: 'fu',
    name: '符修',
    short: '符',
    desc: '把命押在纸上，把雷引到别处。',
    line: '符成，雷落空。',
    passive: '渡劫更稳，境界越高越明显。',
  },
  body: {
    key: 'body',
    name: '体修',
    short: '体',
    desc: '不借外物，把身子练成器物。',
    line: '骨头比剑硬。',
    passive: '气血更厚，筋骨更经得住闭关。',
  },
};

export const WAY_ORDER = ['sword', 'dan', 'fu', 'body'];

/** 路线被动：纯函数，只读存档长相。基础值 + 每破一境再加一截。 */
export function wayPassive(l) {
  const r = Math.max(0, Math.min(4, Number(l && l.realm) || 0));
  const way = l && l.way;
  if (way === 'sword') {
    return { power: 0.05 + 0.02 * r, sec: 0, trib: 0.01 * r, hp: 0, pillSpan: 0 };
  }
  if (way === 'dan') {
    return { power: 0, sec: 0.06 + 0.03 * r, trib: 0, hp: 0, pillSpan: 1 + r };
  }
  if (way === 'fu') {
    return { power: 0.01 * r, sec: 0, trib: 0.02 + 0.015 * r, hp: 0, pillSpan: 0 };
  }
  if (way === 'body') {
    return { power: 0.02 + 0.01 * r, sec: 0.02 * r, trib: 0.005 * r, hp: 8 + 6 * r, pillSpan: 0 };
  }
  return { power: 0, sec: 0, trib: 0, hp: 0, pillSpan: 0 };
}

/* ------------------------------- 择路 ------------------------------- */
/* 十八岁以后，只要还没选，就一定会撞上。没有「再等等」这个选项：
 * 路不是抽签，是你在四个方向里挑一个，然后把往后几十年押上去。 */

export const WAY_PICK = {
  id: 'w_pick',
  wayPick: true,
  noVoice: true,
  once: true,
  sig: true,
  scene: 'plaza',
  scenes: EVERY,
  kicker: '修行路线 · 择路',
  title: '你要往哪边用力',
  body:
    '教习把你叫到广场边上，没有绕弯子：「门里的功夫，总得挑一头往深里走。' +
    '剑、丹、符、体，哪一样都不是白练的。你现在不挑，往后每一样都只学个皮毛。」' +
    '他顿了顿，「路不是手艺。手艺是吃饭的本事，路是你拿命去换的方向。」',
  opts: [
    {
      t: '剑修 · 把命交给剑',
      res: '你选了剑。教习看了看你的手，说：「剑修的路直，也窄。往前走，别回头。」',
      fx: (s) => {
        const l = ensure(s);
        l.way = 'sword';
        l.wayAt = l.year;
        intent(s, 2);
        sec(s, 2);
        log(s, 'deed', '你择了剑修。教习说：剑修的路直，也窄。');
      },
    },
    {
      t: '丹修 · 以炉火换命',
      res: '你选了丹。教习没意外，只说：「丹修熬的是年头。炉子不骗人，你也别骗炉子。」',
      fx: (s) => {
        const l = ensure(s);
        l.way = 'dan';
        l.wayAt = l.year;
        sec(s, 5);
        addItem(s, 'herb', 2);
        log(s, 'deed', '你择了丹修。教习说：炉子不骗人，你也别骗炉子。');
      },
    },
    {
      t: '符修 · 把命押在纸上',
      res: '你选了符。教习从袖里摸出一张裁好的空符纸：「先学会把最后一笔画完。」',
      fx: (s) => {
        const l = ensure(s);
        l.way = 'fu';
        l.wayAt = l.year;
        trib(s, 0.02);
        addItem(s, 'charm', 1);
        log(s, 'deed', '你择了符修。教习给了你一张空符纸，让你先学会画完最后一笔。');
      },
    },
    {
      t: '体修 · 把身子练成器',
      res: '你选了体。教习绕着你走了一圈，忽然在你肩上拍了一下：「先站三年桩。站不住，什么都别谈。」',
      fx: (s) => {
        const l = ensure(s);
        l.way = 'body';
        l.wayAt = l.year;
        l.span = Math.max(l.span, l.year + 1) + 2;
        log(s, 'deed', '你择了体修。教习说：先站三年桩。站不住，什么都别谈。');
      },
    },
  ],
};

/* ------------------------------- 剑修 ------------------------------- */

export const WAY_CARDS = [
  {
    id: 'w_sword_1',
    way: 'sword',
    minRealm: 0,
    once: true,
    sig: true,
    scenes: EVERY,
    kicker: '修行路线 · 剑修',
    cond: (s) => ensure(s).way === 'sword',
    title: '剑要自己磨',
    body:
      '剑冢外头，管事的把一柄旧剑扔给你。剑身有三道豁口，剑柄缠布被人握得发黑。' +
      '「门里的剑，用完要还。」他说，「自己磨出来的，才算你的。」剑鞘上的漆掉得七零八落，剑柄缠布散发出旧汗味，管事的手背全是疤。他把剑往你脚边一搁，剑尖磕在石板上，响了一声。',
    opts: [
      {
        t: '磨到天亮（−1 年）',
        res: '磨石凹下去一道槽。天亮时，三道豁口还在，但剑脊直了。',
        fx: (s) => {
          spend(s, 1);
          intent(s, 2);
          sec(s, 2);
          log(s, 'deed', '你把那柄旧剑磨到天亮。三道豁口还在，剑脊直了。');
        },
      },
      {
        t: '拿它去见血（−1 年）',
        res: '你赢了。对方的血顺着剑脊流到护手上，你才发现自己的手也在抖。',
        fx: (s) => {
          spend(s, 1);
          intent(s, 3);
          gainMerit(s, 6);
          log(s, 'evil', '你拿那柄旧剑去和人试手。赢了，手一直在抖。');
        },
      },
      {
        t: '把剑还回去',
        res: '你把剑放回架上。管事的看了一眼，什么也没说。',
        fx: (s) => {
          gainMerit(s, 4);
          log(s, 'omen', '那柄旧剑你磨了半宿，最后还是还了回去。');
        },
      },
    ],
  },
  {
    id: 'w_sword_2',
    way: 'sword',
    minRealm: 1,
    once: true,
    scenes: EVERY,
    kicker: '修行路线 · 剑修',
    cond: (s) => ensure(s).way === 'sword' && (ensure(s).realm || 0) >= 1,
    title: '第三场',
    body:
      '大比前夜，教习在你门口压了一张条子：明天让你打第三场。' +
      '第三场对面是内门那个从不留手的人。条子背面还有一行小字：「打不打，你自己定。」条子压门缝里，纸边被风掀起一角，背面那几个字写得比正面更急。屋里的灯还亮着，桌角搁着明早要用的护腕，布带已经磨软。你把条子压在桌角，护腕的布带又紧了紧。窗外的灯影晃了一下。',
    opts: [
      {
        t: '上台，不留手（−1 年）',
        res: '你把他逼到台边，他先收了剑。台下静了一会儿，才有人叫好。',
        fx: (s) => {
          spend(s, 1);
          intent(s, 3);
          gainMerit(s, 15);
          log(s, 'deed', '你在台上没留手，把内门那个人逼到台边。');
        },
      },
      {
        t: '上台，让半式',
        res: '你让了半式，他赢了。下台时他看了你一眼，没说话，后来在剑冢替你留了半块石头。',
        fx: (s) => {
          bond(s, 'shen', 1);
          gainMerit(s, 9);
          log(s, 'bond', '大比第三场，你让了半式。后来有人在剑冢给你留了半块石头。', 'shen');
        },
      },
      {
        t: '把条子烧了',
        res: '条子在灯上卷起来。第二天你没去，第三场换了别人。',
        fx: (s) => {
          gainMerit(s, 2);
          log(s, 'omen', '大比前夜，你把教习压的条子烧了。第三场你没去。');
        },
      },
    ],
  },
  {
    id: 'w_sword_3',
    way: 'sword',
    minRealm: 2,
    once: true,
    scenes: EVERY,
    kicker: '修行路线 · 剑修',
    cond: (s) => ensure(s).way === 'sword' && (ensure(s).realm || 0) >= 2,
    title: '剑鸣',
    body:
      '金丹之后，你在剑冢坐了一夜。风从碑缝里过，你听见一声剑鸣——不是别人的剑，是你自己的。' +
      '那一声很短，像有人在你耳朵里敲了一下。碑缝里长着细草，夜露落在剑身上，汇成一条细线往下流。你把手按在膝上，指节被夜风吹得发硬，远处的灯一明一灭。',
    opts: [
      {
        t: '顺着那一声再坐一夜（−2 年）',
        res: '第二夜，剑鸣长了半息。你睁开眼，觉得手里的剑比从前轻。',
        fx: (s) => {
          spend(s, 2);
          intent(s, 3);
          trib(s, 0.03);
          sec(s, 6);
          log(s, 'deed', '你在剑冢顺着那一声剑鸣又坐了一夜。剑比从前轻了。');
        },
      },
      {
        t: '把这一声教给一个人（−1 年）',
        res: '你讲了很久，他只听懂一半。临走时他说：「等我听见了，回来告诉你。」',
        fx: (s) => {
          spend(s, 1);
          bond(s, 'shen', 1);
          intent(s, 1);
          gainMerit(s, 18);
          log(s, 'deed', '你把剑鸣那一声讲给一个人听。他说，等他听见了，回来告诉你。', 'shen');
        },
      },
      {
        t: '把剑埋回冢里（−1 年）',
        res: '你把剑埋回土里，踩实了土。那天之后，出剑总慢半拍。',
        fx: (s) => {
          spend(s, 1);
          intent(s, -2);
          ensure(s).wu += 2;
          log(s, 'omen', '你把剑埋回剑冢。出剑总慢半拍。');
        },
      },
    ],
  },

  /* ------------------------------- 丹修 ------------------------------- */

  {
    id: 'w_dan_1',
    way: 'dan',
    minRealm: 0,
    once: true,
    scenes: EVERY,
    kicker: '修行路线 · 丹修',
    cond: (s) => ensure(s).way === 'dan',
    title: '第一炉自己的丹',
    body:
      '丹房后墙那口小炉归你了。第一炉炸了，第二炉糊了，第三炉出了三颗——两颗是黑的。' +
      '陈年的炉灰落了你一肩。你没拍。炉边的药渣还没扫，你的袖子沾着炉灰，手指被烫出两个白泡。你把那三颗丹摊在掌心，黑的两颗边沿发脆，指尖一碰就掉渣。',
    opts: [
      {
        t: '三颗都收起来（−1 年）',
        res: '你把三颗都收进瓶里。黑的那两颗，后来真派上了用场。',
        fx: (s) => {
          spend(s, 1);
          addItem(s, 'pill', 2);
          notePill(s, '中品');
          log(s, 'deed', '你守出第一炉自己的丹。三颗，两颗是黑的，你都收了起来。');
        },
      },
      {
        t: '把黑的挑出来重炼（−1 年）',
        res: '你把黑丹碾了，重新配火。第二炉只出一颗，但那一颗是圆的。',
        fx: (s) => {
          spend(s, 1);
          sec(s, 5);
          gainMerit(s, 8);
          log(s, 'deed', '你把第一炉的黑丹碾了重炼。第二炉只出一颗，是圆的。');
        },
      },
      {
        t: '把炉子还给丹房',
        res: '你把炉门关好，钥匙挂回墙上。炉膛里还剩一点红，你没再看，拎起袖子走了。',
        fx: (s) => {
          addItem(s, 'herb', 2);
          log(s, 'omen', '你把那口小炉还给了丹房。钥匙挂回墙上，没再取。');
        },
      },
    ],
  },
  {
    id: 'w_dan_2',
    way: 'dan',
    minRealm: 1,
    once: true,
    scenes: EVERY,
    kicker: '修行路线 · 丹修',
    cond: (s) => ensure(s).way === 'dan' && (ensure(s).realm || 0) >= 1,
    title: '替人守一炉',
    body:
      '内门有人要一炉破障丹。材料他出，火你守。炉子不能离人，三天三夜。' +
      '他把料放下就走了，连一句「辛苦」也没说。丹房的门从外头闩上，灶角堆着足够三夜的柴，水缸里的水刚换过。你把料倒进炉里，炉口腾起一股青烟，呛得眼睛发涩。',
    opts: [
      {
        t: '守满三天（−1 年）',
        res: '开炉的时候，丹香把半个丹房的人都引来了。他接过丹，点了点头。',
        fx: (s) => {
          spend(s, 1);
          addItem(s, 'pill', 2);
          notePill(s, '上品');
          gainMerit(s, 12);
          log(s, 'deed', '你替内门的人守了三天三夜的炉。开炉时，丹香引来了半个丹房。');
        },
      },
      {
        t: '收钱，交丹（−1 年）',
        res: '他把灵石数给你，一颗不少。你收好，没问他拿这炉丹去做什么。',
        fx: (s) => {
          spend(s, 1);
          addLingshi(s, 10);
          log(s, 'deed', '你替人守了一炉破障丹，收了十枚灵石。没问他拿去做什么。');
        },
      },
      {
        t: '把火候记下来，不给他炼',
        res: '你把三天的火候记在自己的本子上。那炉丹，他后来找了别人。',
        fx: (s) => {
          sec(s, 3);
          addItem(s, 'herb', 1);
          log(s, 'omen', '你把替人守炉的火候记在本子上，最后没给他炼。');
        },
      },
    ],
  },
  {
    id: 'w_dan_3',
    way: 'dan',
    minRealm: 2,
    once: true,
    scenes: EVERY,
    kicker: '修行路线 · 丹修',
    cond: (s) => ensure(s).way === 'dan' && (ensure(s).realm || 0) >= 2,
    title: '续命的那一炉',
    body:
      '你终于凑齐了续命丹的材料：剑苔、冥砂，还有一块雷击木。' +
      '炉子点着的时候，你的手是抖的。你知道这一炉成了，能多活几年；废了，这些料再也没有第二份。几样材料摊在案上，剑苔发着湿绿，冥砂细得从指缝里漏，雷击木留着焦黑。你把手在衣服上擦干，炉门开了一条缝，热气压在手背上。',
    opts: [
      {
        t: '炼（−2 年）',
        res: '丹成的时候，炉盖自己跳了一下。你接住那颗丹，掌心是凉的。',
        fx: (s) => {
          spend(s, 2);
          const l = ensure(s);
          l.span += 4;
          addItem(s, 'pill', 1);
          notePill(s, '极品');
          log(s, 'deed', '你炼成了续命丹。炉盖自己跳了一下，丹在掌心里是凉的。');
        },
      },
      {
        t: '把材料分给丹房（−1 年）',
        res: '丹房的人把材料收下，给你记了一功。那炉丹后来救了谁，你不知道。',
        fx: (s) => {
          spend(s, 1);
          bond(s, 'shen', 1);
          gainMerit(s, 20);
          log(s, 'deed', '你把续命丹的材料分给了丹房。那炉丹后来救了谁，你不知道。');
        },
      },
      {
        t: '不炼，把材料收起来',
        res: '你把剑苔和冥砂分开包好，压进箱底，又把箱盖上的灰擦了一遍。',
        fx: (s) => {
          addItem(s, 'herb', 2);
          addItem(s, 'jade', 1);
          log(s, 'omen', '续命丹的材料你没有动，分开包好，压进了箱底。');
        },
      },
    ],
  },

  /* ------------------------------- 符修 ------------------------------- */

  {
    id: 'w_fu_1',
    way: 'fu',
    minRealm: 0,
    once: true,
    scenes: EVERY,
    kicker: '修行路线 · 符修',
    cond: (s) => ensure(s).way === 'fu',
    title: '第一张画完的符',
    body:
      '山道拐角的卖符人看了你画的符，没说话，把它点着了。' +
      '火苗烧到一半，他吹灭：「这张能用了。」卖符人的指甲缝里全是焦黄，脚边搁着一只缺口的陶碗，碗里是清水。他把画好的符铺在石上，用石头压住四角，风一吹，符角碰着石头响。',
    opts: [
      {
        t: '再画十张（−1 年）',
        res: '十张里成了三张。你把废的那七张也收着，边角裁下来还能练手。',
        fx: (s) => {
          spend(s, 1);
          addItem(s, 'charm', 2);
          trib(s, 0.01);
          log(s, 'deed', '你照着卖符人的话，又画了十张符。成了三张。');
        },
      },
      {
        t: '把这张符贴在门上（−1 年）',
        res: '符贴上去的第二天，门缝里没有再灌风。你在屋里坐了一整年。',
        fx: (s) => {
          spend(s, 1);
          sec(s, 3);
          gainMerit(s, 6);
          log(s, 'deed', '你把第一张画完的符贴在门上。那一年，门缝里没有再灌风。');
        },
      },
      {
        t: '把笔收起来',
        res: '你把笔洗净，挂在墙上。卖符的人看见了，什么也没说。',
        fx: (s) => {
          gainMerit(s, 3);
          log(s, 'omen', '你把画符的笔洗净挂回墙上。卖符的人看见了，没说话。');
        },
      },
    ],
  },
  {
    id: 'w_fu_2',
    way: 'fu',
    minRealm: 1,
    once: true,
    scenes: EVERY,
    kicker: '修行路线 · 符修',
    cond: (s) => ensure(s).way === 'fu' && (ensure(s).realm || 0) >= 1,
    title: '替身符',
    body:
      '有人来求一张替身符，给的是他儿子的八字。他说他儿子明天要下秘境。' +
      '「我知道替不了命。」他说，「可我还是想给他带一张。」他手里的八字纸折得方方正正，纸角被汗浸软，指节捏得发白。他说完，把纸往你这边递了递，眼睛却看着门外，像怕人听见。',
    opts: [
      {
        t: '画（−1 年）',
        res: '你画到最后一笔，手停了一下。符成之后，他把它贴身收好，给你留了一袋干粮。',
        fx: (s) => {
          spend(s, 1);
          addItem(s, 'charm', 2);
          bond(s, 'shen', 1);
          gainMerit(s, 12);
          log(s, 'deed', '你给一个人画了替身符。他把它贴身收好，给你留了一袋干粮。', 'shen');
        },
      },
      {
        t: '收双倍价钱（−1 年）',
        res: '他数钱的时候手也在抖。你把符递给他，没敢看他的眼睛。',
        fx: (s) => {
          spend(s, 1);
          addLingshi(s, 16);
          log(s, 'omen', '你收了双倍价钱，给一个人画了替身符。没敢看他的眼睛。');
        },
      },
      {
        t: '告诉他，替身符替不了命',
        res: '他听完，把八字收了回去，说：「那我让他别去。」他走得很慢。',
        fx: (s) => {
          gainMerit(s, 8);
          log(s, 'deed', '你告诉一个人：替身符替不了命。他把八字收了回去。');
        },
      },
    ],
  },
  {
    id: 'w_fu_3',
    way: 'fu',
    minRealm: 2,
    once: true,
    scenes: EVERY,
    kicker: '修行路线 · 符修',
    cond: (s) => ensure(s).way === 'fu' && (ensure(s).realm || 0) >= 2,
    title: '引雷符',
    body:
      '渡劫台那边有人来问：能不能画一张把雷引偏的符。' +
      '你知道怎么画，也知道画成之后，雷会落到别处——落到谁头上，你不管。来问话的人袖口沾着雷灰，腰间挂着一只旧符袋，袋口磨破了。他把渡劫台的图摊在案上，指头在台边按了一下，纸上留下一道灰印。',
    opts: [
      {
        t: '画（−2 年）',
        res: '符成那天，天上响了一声。你知道那一声不是给你的。',
        fx: (s) => {
          spend(s, 2);
          trib(s, 0.05);
          addItem(s, 'charm', 1);
          log(s, 'evil', '你画了一张引雷符。符成那天，天上响了一声，不是给你的。');
        },
      },
      {
        t: '画，但只给自己用（−1 年）',
        res: '你画完，把符压在自己枕下。别人来问，你说没画成。',
        fx: (s) => {
          spend(s, 1);
          trib(s, 0.03);
          addItem(s, 'charm', 1);
          log(s, 'omen', '你画了一张引雷符，只留给自己。别人来问，你说没画成。');
        },
      },
      {
        t: '不画',
        res: '你把他送出门。渡劫台那边的雷，还是照常落。',
        fx: (s) => {
          gainMerit(s, 12);
          log(s, 'deed', '有人来求引雷符，你没画。渡劫台那边的雷，还是照常落。');
        },
      },
    ],
  },

  /* ------------------------------- 体修 ------------------------------- */

  {
    id: 'w_body_1',
    way: 'body',
    minRealm: 0,
    once: true,
    scenes: EVERY,
    kicker: '修行路线 · 体修',
    cond: (s) => ensure(s).way === 'body',
    title: '青石上的脚印',
    body:
      '后山那块青石上有一双脚印，陷进去半寸。你站上去，第一天腿抖，第七天不抖了。' +
      '教习从旁边过，看了一眼，说：「再站。」青石边的草被踩平了一片，石面上留着湿脚印，你的腿抖到第三天才停。教习走远时，鞋跟磕在石阶上，响了两声，又没了。',
    opts: [
      {
        t: '站满一年（−1 年）',
        res: '一年之后，你站上去，青石在脚底下响了一声。',
        fx: (s) => {
          spend(s, 1);
          const l = ensure(s);
          l.span += 2;
          sec(s, 2);
          log(s, 'deed', '你在后山那块青石上站满了一年。青石在脚底下响了一声。');
        },
      },
      {
        t: '找个人对打（−1 年）',
        res: '你们从坡上打到坡下。第二天你起不来床，但骨头是热的。',
        fx: (s) => {
          spend(s, 1);
          intent(s, 2);
          gainMerit(s, 10);
          addWound(s, { name: '筋骨旧伤', years: 2, pen: 0.1, note: '对打时留下的' });
          log(s, 'deed', '你和人从坡上打到坡下。第二天起不来床，骨头是热的。');
        },
      },
      {
        t: '跳下来，不站了',
        res: '你从青石上跳下来，膝盖震了一下。教习在远处看着，没叫你。',
        fx: (s) => {
          gainMerit(s, 2);
          log(s, 'omen', '你从青石上跳了下来。教习在远处看着，没叫你。');
        },
      },
    ],
  },
  {
    id: 'w_body_2',
    way: 'body',
    minRealm: 1,
    once: true,
    scenes: EVERY,
    kicker: '修行路线 · 体修',
    cond: (s) => ensure(s).way === 'body' && (ensure(s).realm || 0) >= 1,
    title: '九百级',
    body:
      '山门外那九百级石阶，有人病了，要背上去。' +
      '你试了试，背得动。背上的人很轻，轻得让你有点意外。你把他往上托了托，石阶缝里的枯叶被鞋底带起。走到第三十级，腿肚子开始发酸，汗顺着下巴滴在石阶上。',
    opts: [
      {
        t: '一口气背上去（−1 年）',
        res: '到顶的时候，你的腿在抖，背上的人已经睡着了。',
        fx: (s) => {
          spend(s, 1);
          bond(s, 'shen', 1);
          gainMerit(s, 14);
          sec(s, 3);
          log(s, 'deed', '你一口气把一个人背上了九百级石阶。到顶时，他已经睡着了。', 'shen');
        },
      },
      {
        t: '背到一半，换人（−1 年）',
        res: '你把他交给别人，自己坐在石阶上喘。后来听说他上去了。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 6);
          log(s, 'omen', '你把背上的人在半山腰交给了别人。后来听说他上去了。');
        },
      },
      {
        t: '让他等抬轿的',
        res: '你把他放在石阶边，去叫了抬轿的人。他谢了你，轿子钱是他自己出的。',
        fx: (s) => {
          gainMerit(s, 4);
          log(s, 'deed', '你背不动那个人，去替他叫了抬轿的。轿子钱是他自己出的。');
        },
      },
    ],
  },
  {
    id: 'w_body_3',
    way: 'body',
    minRealm: 2,
    once: true,
    scenes: EVERY,
    kicker: '修行路线 · 体修',
    cond: (s) => ensure(s).way === 'body' && (ensure(s).realm || 0) >= 2,
    title: '骨头里的雷',
    body:
      '渡劫台的雷落下来时，你没有躲。别人以为你疯了。' +
      '雷停了，你还站着，骨头里像有火在烧。台面的石缝里还冒着热气，你的衣摆烧焦了一角，指尖冻得发麻。你低头看了看脚下，鞋底粘着雷劈后的白灰，一抬脚就掉一层。',
    opts: [
      {
        t: '再站一次（−2 年）',
        res: '第二次雷落下来，你听见自己的骨头在响。响完之后，你站得更稳。',
        fx: (s) => {
          spend(s, 2);
          trib(s, 0.03);
          const l = ensure(s);
          l.span += 2;
          log(s, 'deed', '渡劫台的雷又落了一次。你站着没躲，骨头响完之后，站得更稳。');
        },
      },
      {
        t: '把这份硬气教给同门（−1 年）',
        res: '你让他也站到雷下去。他站了一次，没死，后来见你就先拱手。',
        fx: (s) => {
          spend(s, 1);
          bond(s, 'shen', 1);
          gainMerit(s, 18);
          log(s, 'deed', '你把体修那份硬气教给了一个同门。他站了一次雷，没死。', 'shen');
        },
      },
      {
        t: '找个地方养伤',
        res: '你在洞里躺了半年。伤好之后，骨头里那点火还在。',
        fx: (s) => {
          const l = ensure(s);
          l.span += 1;
          gainMerit(s, 8);
          log(s, 'deed', '渡劫之后，你在洞里躺了半年。伤好了，骨头里那点火还在。');
        },
      },
    ],
  },

  /* ===== 四路各一张「走到头」的签名卡：金丹以后才问，一世只问一次 ===== */
  {
    id: 'w_sig_sword',
    way: 'sword',
    minRealm: 2,
    once: true,
    sig: true,
    scenes: EVERY,
    kicker: '修行路线 · 剑修 · 最后一柄',
    cond: (s) => ensure(s).way === 'sword' && (ensure(s).realm || 0) >= 2,
    title: '剑冢最里面那柄',
    body:
      '剑冢最里面插着一柄剑，没有名字，也没有人管。守冢的人说，这柄剑认过三个人，三个都没活过金丹。\n' +
      '「你要拔，就自己拔。我不拦。」他说完就走出去了。剑身没入土中半尺，剑柄上缠的布已经烂成丝，风从冢口灌进来。你站在剑前，脚下的土很松，踩一下就往里陷半分。',
    opts: [
      {
        t: '拔出来（−2 年）',
        res: '剑出土的时候没有声音。你握着它站了很久，手没有抖。',
        fx: (s) => {
          spend(s, 2);
          intent(s, 4);
          gainMerit(s, 20);
          const l = ensure(s);
          l.story.flags.w_sig_sword = l.year;
          log(s, 'deed', '你拔出了剑冢最里面那柄没有名字的剑。');
        },
      },
      {
        t: '在剑前坐一夜（−1 年）',
        res: '天亮时，剑还在原地。你站起来的时候，腰比从前直。',
        fx: (s) => {
          spend(s, 1);
          intent(s, 2);
          gainMerit(s, 10);
          const l = ensure(s);
          l.story.flags.w_sig_sword = l.year;
          log(s, 'omen', '你在剑冢最里面坐到天亮，没有拔那柄剑。');
        },
      },
      {
        t: '把剑埋回去',
        res: '你把土推回去，拍实。守冢的人回来时看了一眼，说：也好。',
        fx: (s) => {
          gainMerit(s, 15);
          const l = ensure(s);
          l.story.flags.w_sig_sword = l.year;
          log(s, 'deed', '你把剑冢最里面那柄剑埋了回去。');
        },
      },
    ],
  },
  {
    id: 'w_sig_dan',
    way: 'dan',
    minRealm: 2,
    once: true,
    sig: true,
    scenes: EVERY,
    kicker: '修行路线 · 丹修 · 最后一炉',
    cond: (s) => ensure(s).way === 'dan' && (ensure(s).realm || 0) >= 2,
    title: '最后一炉',
    body:
      '丹房里只剩你一个人。炉火是三十年前点的，一直没熄。\n' +
      '老丹头留下的方子上，最后一味写着：药引，最好是自己的。炉子的铜皮被火烤得发暗，炉边搁着一只旧木勺，勺柄磨得发亮。方子摊在桌上，纸边卷起，最后一行的墨迹被手汗洇开了一点。',
    opts: [
      {
        t: '拿自己当药引（−3 年）',
        res: '你割开手腕的时候，炉火忽然旺了一下。丹成，成色是你见过最好的。',
        fx: (s) => {
          spend(s, 3);
          sec(s, 6);
          addItem(s, 'pill', 2);
          notePill(s, '极品');
          const l = ensure(s);
          l.story.flags.w_sig_dan = l.year;
          log(s, 'deed', '你拿自己当药引，炼出了这一世最好的一炉丹。');
        },
      },
      {
        t: '熄炉，把方子收起来',
        res: '你盖了炉盖，火一天才灭。方子折好，压在最底下。',
        fx: (s) => {
          const l = ensure(s);
          l.wu += 2;
          gainMerit(s, 10);
          l.story.flags.w_sig_dan = l.year;
          log(s, 'omen', '你熄了那炉烧了三十年的火，把方子收了起来。');
        },
      },
      {
        t: '把方子留给后来人',
        res: '你抄了一份，放进丹房的书匣。抄到「药引」那一行，笔停了一下，还是照抄。',
        fx: (s) => {
          gainMerit(s, 16);
          bond(s, 'xiao', 1);
          const l = ensure(s);
          l.story.flags.w_sig_dan = l.year;
          log(s, 'deed', '你把最后一炉的方子抄了一份，留给后来人。', 'xiao');
        },
      },
    ],
  },
  {
    id: 'w_sig_fu',
    way: 'fu',
    minRealm: 2,
    once: true,
    sig: true,
    scenes: EVERY,
    kicker: '修行路线 · 符修 · 最后一笔',
    cond: (s) => ensure(s).way === 'fu' && (ensure(s).realm || 0) >= 2,
    title: '画到最后一笔',
    body:
      '符纸铺在石案上，只差最后一笔。窗外雷云压得很低，压了三天。\n' +
      '卖符的人说过：符成，雷落空。他没说过，画符的人会怎么样。符纸的四角被镇石压住，朱砂碟里剩下一层底，笔尖悬在纸上。窗外的云低得压到屋檐，屋里的灯芯被风顶得忽明忽暗。',
    opts: [
      {
        t: '画完（−2 年）',
        res: '最后一笔落下去，雷在窗外响了。符纸没有烧，你的手背焦了一小块。',
        fx: (s) => {
          spend(s, 2);
          trib(s, 0.06);
          gainMerit(s, 14);
          const l = ensure(s);
          l.story.flags.w_sig_fu = l.year;
          log(s, 'deed', '你画完了那道符。雷落在窗外，符纸没有烧。');
        },
      },
      {
        t: '把符烧了',
        res: '纸卷起来，灰落在石案上。雷云散了，像什么也没发生过。',
        fx: (s) => {
          const l = ensure(s);
          l.wu += 2;
          trib(s, 0.02);
          l.story.flags.w_sig_fu = l.year;
          log(s, 'omen', '你画到最后，把那张符烧了。');
        },
      },
      {
        t: '把最后一笔教给人',
        res: '你握着他的手，把最后一笔画完。他画得歪，雷没有落。',
        fx: (s) => {
          gainMerit(s, 12);
          bond(s, 'xiao', 1);
          trib(s, 0.02);
          const l = ensure(s);
          l.story.flags.w_sig_fu = l.year;
          log(s, 'deed', '你把符的最后一笔教给了一个后辈。', 'xiao');
        },
      },
    ],
  },
  {
    id: 'w_sig_body',
    way: 'body',
    minRealm: 2,
    once: true,
    sig: true,
    scenes: EVERY,
    kicker: '修行路线 · 体修 · 拆骨',
    cond: (s) => ensure(s).way === 'body' && (ensure(s).realm || 0) >= 2,
    title: '把骨头拆开',
    body:
      '药浴烧到第三个月，皮下的东西开始松。教你站桩的人说过：体修到了这一步，骨头要拆开重新接。\n' +
      '他没说拆开之后还能不能接回去。药浴的木桶边沿结着一圈白垢，水汽把窗纸糊得发软，骨头里隐隐作响。你把手撑在桶沿上，指节发白，水面晃出一圈细纹。',
    opts: [
      {
        t: '拆开重接（−2 年）',
        res: '你听见自己的骨头一节一节归位。接完之后，你站起来，比从前高了一点。',
        fx: (s) => {
          spend(s, 2);
          const l = ensure(s);
          l.span += 6;
          trib(s, 0.02);
          gainMerit(s, 12);
          l.story.flags.w_sig_body = l.year;
          log(s, 'deed', '你把骨头拆开重新接了一遍。站起来时，比从前高了一点。');
        },
      },
      {
        t: '不拆了，守着这身骨头',
        res: '你把药浴的火撤了。骨头还是旧的，走路还是旧的响法。',
        fx: (s) => {
          const l = ensure(s);
          l.span += 2;
          gainMerit(s, 8);
          l.story.flags.w_sig_body = l.year;
          log(s, 'omen', '你到了拆骨这一步，最后没有拆。');
        },
      },
      {
        t: '把药浴让给后山的孩子',
        res: '那孩子泡了三个月，出来时能自己站上石阶。你站在门口看，没有进去。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 16);
          bond(s, 'shen', 1);
          const l = ensure(s);
          l.story.flags.w_sig_body = l.year;
          log(s, 'deed', '你把拆骨用的药浴让给了后山的孩子。', 'shen');
        },
      },
    ],
  },
  /* ===== 剑狱因果 · 三条路径 =====
   * 每条路三张，只靠 way + 上一张的记号往后走。
   * 不碰战力公式；奖励全是这一世一次的见闻、年数、丹药符纸与回山卡的由头。 */
  {
    id: 'wx_sword_1',
    way: 'sword',
    ageMin: 18,
    once: true,
    scenes: EVERY,
    kicker: '修行路线 · 剑修 · 卷刃',
    cond: (s) => ensure(s).way === 'sword',
    title: '卷刃',
    body:
      '剑冢管事把一柄卷了刃的旧剑搁在你面前。剑脊上有一道细口，像被什么东西从里面啃过。\n' +
      '他说这剑是从后山捡回来的，没人认领。你要是不嫌弃，就拿去用。剑柄上缠布发黑，剑鞘口磕掉一块，管事的指节上有旧茧。他把剑往你面前推了推，剑脊上的细口对着光，边缘发白。管事的把抹布搭在肩上，退到门边等你。屋里的磨石响了一声。',
    opts: [
      {
        t: '磨一夜，把豁口留着（−1 年）',
        res: '天亮时剑刃薄了一线，豁口还在。你把它插回鞘里，手上全是铁腥味。',
        fx: (s) => {
          spend(s, 1);
          const l = ensure(s);
          l.wu += 1;
          dungeonEcho(s, 'sword_old');
          mark(s, 'wx_sword_1');
          log(s, 'deed', '你把那柄卷刃旧剑磨了一夜，豁口留着了。');
        },
      },
      {
        t: '拿去问守剑人（−1 年）',
        res: '守剑人把剑翻过来看了一眼，只说了一句：这口子不是磨出来的。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 6);
          mark(s, 'wx_sword_1');
          log(s, 'deed', '你拿着卷刃旧剑去问了守剑人。');
        },
      },
      {
        t: '把剑还回去，只记下剑形',
        res: '你把剑放回原处。管事塞给你六块灵石，说这剑总算有人认过。',
        fx: (s) => {
          gainMerit(s, 4);
          addLingshi(s, 6);
          mark(s, 'wx_sword_1');
          log(s, 'omen', '你把卷刃旧剑还了回去，只记下剑形。');
        },
      },
    ],
  },
  {
    id: 'wx_sword_2',
    once: true,
    scenes: EVERY,
    kicker: '修行路线 · 剑修 · 鞘中沙',
    cond: (s) => since(s, 'wx_sword_1') > 0,
    title: '剑鞘里的沙',
    body:
      '你倒剑鞘，倒出一小撮黑沙。沙里有铁屑，铁屑弯成极细的剑形。\n' +
      '这种沙只在后山那条断道上见过。黑沙落在掌心里，凉得发沉，铁屑边缘还带着一点潮气。你把剑鞘倒过来又抖了抖，鞘口掉出一粒更小的沙，滚到鞋边。你把黑沙倒回鞘里，鞘口那点沙粘在指上，搓不掉。窗外有风掠过瓦面。',
    opts: [
      {
        t: '顺着沙找上去（−1 年）',
        res: '你沿着断道走到日头偏西。沙没了，前面多出一段没走过的石阶。',
        fx: (s) => {
          spend(s, 1);
          const l = ensure(s);
          l.wu += 1;
          dungeonEcho(s, 'sword_trail');
          mark(s, 'wx_sword_2');
          log(s, 'deed', '你顺着剑鞘里的黑沙，找到了后山那段没走过的石阶。');
        },
      },
      {
        t: '把沙送进丹房（−1 年）',
        res: '丹房的人收下黑沙，给了你六块灵石，说这玩意儿能试炉温。',
        fx: (s) => {
          spend(s, 1);
          addLingshi(s, 6);
          gainMerit(s, 4);
          mark(s, 'wx_sword_2');
          log(s, 'deed', '你把剑鞘里的黑沙送进了丹房。');
        },
      },
      {
        t: '倒掉，不再想',
        res: '你把沙扬进风里。铁屑落地之前，你听见极轻的一声剑鸣。',
        fx: (s) => {
          const l = ensure(s);
          l.wu += 1;
          gainMerit(s, 5);
          mark(s, 'wx_sword_2');
          log(s, 'omen', '你把剑鞘里的黑沙倒了，风里有一声很轻的剑鸣。');
        },
      },
    ],
  },
  {
    id: 'wx_sword_3',
    once: true,
    scenes: EVERY,
    scene: 'sword',
    kicker: '修行路线 · 剑修 · 门前',
    cond: (s) => since(s, 'wx_sword_2') > 0,
    title: '门在雾里',
    body:
      '后山岔口多出一条石阶。雾里露出半截门，门前坐着守剑人。\n' +
      '她抬头看你，问：带剑来做什么。石阶上积着薄雾，门前那块青石被人坐得发亮，她的剑搁在膝旁。她问完，手指在剑鞘上敲了一下，雾气从她身后慢慢漫过来。她把手边那盏灯拨亮了些，灯影落在门缝上。石阶尽头的雾又厚了一层。',
    opts: [
      {
        t: '说来还一剑（−1 年）',
        res: '守剑人让开半步。门缝里的风把你衣角吹得笔直，像有人在里面等你。',
        fx: (s) => {
          spend(s, 1);
          const l = ensure(s);
          l.wu += 1;
          dungeonEcho(s, 'sword_debt');
          mark(s, 'wx_sword_3');
          log(s, 'deed', '你站在剑狱门前，说来还一剑。');
        },
      },
      {
        t: '说只是来看看（−1 年）',
        res: '守剑人笑了一下，说看看也要买路钱。她数出四块灵石塞给你，说这钱拿去喝茶，下回别空手来。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 8);
          addLingshi(s, 4);
          mark(s, 'wx_sword_3');
          log(s, 'deed', '你站在剑狱门前，说只是来看看。');
        },
      },
      {
        t: '不说话，把剑横在膝上',
        res: '你和守剑人一起坐到雾散。她起身开门时，没有再看你。',
        fx: (s) => {
          const l = ensure(s);
          l.wu += 1;
          gainMerit(s, 4);
          mark(s, 'wx_sword_3');
          log(s, 'omen', '你在剑狱门前坐到雾散，一句话也没说。');
        },
      },
    ],
  },
  {
    id: 'wx_dan_1',
    way: 'dan',
    ageMin: 18,
    once: true,
    scenes: EVERY,
    kicker: '修行路线 · 丹修 · 炉灰',
    cond: (s) => ensure(s).way === 'dan',
    title: '炉灰里的黑渣',
    body:
      '丹房倒炉灰，灰里沉着一层黑渣。教你看炉的人说过，剑狱的剑锈沾炉，火色会发青。\n' +
      '今天这炉的火，青了一瞬。炉灰的余温还烫手，黑渣里夹着一点发亮的铁屑，摊在手心很沉。你用指甲拨开灰，指腹被烫了一下，放到鼻尖能闻见铁腥。',
    opts: [
      {
        t: '留一撮，配一炉（−1 年）',
        res: '丹成得不好看，黑皮里裹着一线青。你收进药囊，没敢给人看。',
        fx: (s) => {
          spend(s, 1);
          addItem(s, 'pill', 1);
          mark(s, 'wx_dan_1');
          log(s, 'deed', '你留了一撮剑锈，配了一炉发青的丹。');
        },
      },
      {
        t: '把灰扫干净',
        res: '你扫了半个时辰。灰倒进沟里，火色慢慢回来了。',
        fx: (s) => {
          const l = ensure(s);
          l.wu += 1;
          gainMerit(s, 5);
          mark(s, 'wx_dan_1');
          log(s, 'deed', '你把丹房炉灰里的黑渣扫干净了。');
        },
      },
      {
        t: '拿去给炼剑的人看（−1 年）',
        res: '炼剑的师傅捏了一点黑渣，放在指间搓开，说这是剑狱里带出来的。',
        fx: (s) => {
          spend(s, 1);
          addLingshi(s, 6);
          mark(s, 'wx_dan_1');
          log(s, 'deed', '你把炉灰里的黑渣拿去给炼剑的师傅看了。');
        },
      },
    ],
  },
  {
    id: 'wx_dan_2',
    once: true,
    scenes: EVERY,
    kicker: '修行路线 · 丹修 · 咳声',
    cond: (s) => since(s, 'wx_dan_1') > 0,
    title: '丹房外的咳声',
    body:
      '一个从剑狱回来的弟子靠在丹房外咳血。他说里头有东西在烧，烧的不是柴。\n' +
      '他说话时，袖口露出一截新缠的布。他靠在门框上，鞋边有一滩暗红的血，袖子上的布条缠得很紧。他咳完，喉咙里响了一声，抬手把袖口往下拉了拉。',
    opts: [
      {
        t: '炼一炉止血的（−2 年）',
        res: '丹成的时候，他靠在门框上睡着了。你把丹放在他手边，没有叫醒他。',
        fx: (s) => {
          spend(s, 2);
          addItem(s, 'pill', 1);
          healInjury(s);
          mark(s, 'wx_dan_2');
          log(s, 'deed', '你为那个从剑狱回来的弟子炼了一炉止血丹。');
        },
      },
      {
        t: '给他半炉（−1 年）',
        res: '他接过半炉丹，掰了一半又还给你，说剩下的留给下一个人。',
        fx: (s) => {
          spend(s, 1);
          addItem(s, 'pill', 1);
          gainMerit(s, 6);
          mark(s, 'wx_dan_2');
          log(s, 'deed', '你分了半炉丹给那个咳血的弟子。');
        },
      },
      {
        t: '说丹房没这味药',
        res: '他点点头，扶着墙走了。你回去看炉，火色比刚才更青。',
        fx: (s) => {
          const l = ensure(s);
          l.karma = Math.min(20, (l.karma || 0) + 1);
          gainMerit(s, 2);
          mark(s, 'wx_dan_2');
          log(s, 'omen', '你说丹房没这味药，那个弟子扶着墙走了。');
        },
      },
    ],
  },
  {
    id: 'wx_dan_3',
    once: true,
    scenes: EVERY,
    kicker: '修行路线 · 丹修 · 炉底',
    cond: (s) => since(s, 'wx_dan_2') > 0,
    title: '炉底的剑形',
    body:
      '那炉丹最后没成。炉底结了一层渣，形状像一柄很小的剑。\n' +
      '丹房老人看了很久，说：这炉丹要成，得有人亲自下去一趟。炉底的渣已经凉透，那柄小剑形状的结块贴在炉壁上，颜色发青。老人用火钳敲了敲，结块没碎，钳尖倒碰出一道白印。',
    opts: [
      {
        t: '带着丹方进剑狱（−1 年）',
        res: '你把丹方折好，塞进药囊最里层。炉底的剑形渣，你一起带上了。',
        fx: (s) => {
          spend(s, 1);
          addItem(s, 'pill', 1);
          dungeonEcho(s, 'dan_gate');
          mark(s, 'wx_dan_3');
          log(s, 'deed', '你带着丹方，准备亲自去一趟剑狱。');
        },
      },
      {
        t: '把丹方烧了（−1 年）',
        res: '丹方烧得很快。老人没有拦你，只是把炉底的渣扫进了灰堆。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 10);
          addLingshi(s, 8);
          mark(s, 'wx_dan_3');
          log(s, 'deed', '你把那炉丹的方子烧了。');
        },
      },
      {
        t: '把炉封了',
        res: '你给炉口加了一道封泥。炉里的火没有灭，只是闷着。',
        fx: (s) => {
          const l = ensure(s);
          l.karma = Math.max(0, (l.karma || 0) - 1);
          gainMerit(s, 4);
          mark(s, 'wx_dan_3');
          log(s, 'omen', '你把那口出过剑形渣的丹炉封了。');
        },
      },
    ],
  },
  {
    id: 'wx_fu_1',
    way: 'fu',
    ageMin: 18,
    once: true,
    scenes: EVERY,
    kicker: '修行路线 · 符修 · 缺口',
    cond: (s) => ensure(s).way === 'fu',
    title: '符脚的缺口',
    body:
      '符摊卖你一张旧符。符脚有一道剑形缺口，摊主说是从剑狱门口捡的。\n' +
      '他要价八块灵石，不讲价。符纸发黄，剑形缺口边上焦黑，摊主的手指在符脚上按着不放。他把符翻过来，背面角落有一道旧水印，价钱写得很小。',
    opts: [
      {
        t: '买下（−8 灵石）',
        res: '你把符收进袖里。摊主找给你一块旧布包符，布上也有同样的缺口。',
        cond: (s) => (ensure(s).lingshi || 0) >= 8,
        fx: (s) => {
          spendLingshi(s, 8);
          addItem(s, 'charm', 1);
          mark(s, 'wx_fu_1');
          log(s, 'deed', '你买下了那张符脚带剑形缺口的旧符。');
        },
      },
      {
        t: '照着描一张（−1 年）',
        res: '你描了七张，只有最后一张的符脚没有断。',
        fx: (s) => {
          spend(s, 1);
          addItem(s, 'charm', 1);
          mark(s, 'wx_fu_1');
          log(s, 'deed', '你照着旧符描了一张，符脚总算没有断。');
        },
      },
      {
        t: '不买，记住符样',
        res: '你站在摊前把符样记在心里。摊主见你不买，把符收了回去。',
        fx: (s) => {
          const l = ensure(s);
          l.wu += 1;
          gainMerit(s, 4);
          mark(s, 'wx_fu_1');
          log(s, 'omen', '你把那张旧符的符样记住了，没有买。');
        },
      },
    ],
  },
  {
    id: 'wx_fu_2',
    once: true,
    scenes: EVERY,
    kicker: '修行路线 · 符修 · 自裂',
    cond: (s) => since(s, 'wx_fu_1') > 0,
    title: '符自己裂了',
    body:
      '那张符夜里裂了一道口，裂口朝着后山。你把灯挪近，裂口又长了一线。\n' +
      '灯没有风，符纸却在动。裂口细得能看见光，符纸边上卷起，灯焰在纸面前拉得很长。你把手指靠近裂口，指腹感到一点凉，纸面自己卷了一下。',
    opts: [
      {
        t: '补符（−1 年）',
        res: '你补到天亮，裂口合上了，符脚多出一点没画完的朱砂。',
        fx: (s) => {
          spend(s, 1);
          addItem(s, 'charm', 1);
          mark(s, 'wx_fu_2');
          log(s, 'deed', '你花了一夜，把那张自己裂开的符补好了。');
        },
      },
      {
        t: '把裂口拓下来（−1 年）',
        res: '拓下来的纹路像一条路。你看了很久，觉得路的尽头有一扇门。',
        fx: (s) => {
          spend(s, 1);
          const l = ensure(s);
          l.wu += 1;
          gainMerit(s, 6);
          mark(s, 'wx_fu_2');
          log(s, 'deed', '你把符上的裂口拓了下来，纹路像一条路。');
        },
      },
      {
        t: '烧掉（−1 年）',
        res: '符烧起来的时候没有烟。灰落在桌上，拼成一个很浅的剑字。',
        fx: (s) => {
          spend(s, 1);
          const l = ensure(s);
          l.karma = Math.max(0, (l.karma || 0) - 1);
          mark(s, 'wx_fu_2');
          log(s, 'omen', '你把那张自己裂开的符烧了，灰拼成一个很浅的剑字。');
        },
      },
    ],
  },
  {
    id: 'wx_fu_3',
    once: true,
    scenes: EVERY,
    kicker: '修行路线 · 符修 · 最后一张',
    cond: (s) => since(s, 'wx_fu_2') > 0,
    title: '最后一张符',
    body:
      '符纸只剩最后一张。画完，能封住剑狱门口一次煞气；画不完，纸就废了。\n' +
      '你把笔蘸饱，听见后山方向有风。案上的朱砂调得正稠，笔尖吸饱了红，符纸压在镇石下，边角翘着。后山的风声越来越大，窗纸被吹得贴向里侧，你的手却稳着。',
    opts: [
      {
        t: '画完，带进剑狱（−1 年）',
        res: '最后一笔画完，符纸自己卷了起来。你把它贴在胸口，往门外走。',
        fx: (s) => {
          spend(s, 1);
          addItem(s, 'charm', 1);
          dungeonEcho(s, 'fu_gate');
          mark(s, 'wx_fu_3');
          log(s, 'deed', '你画完了最后一张符，决定带它进剑狱。');
        },
      },
      {
        t: '把符留给山门（−1 年）',
        res: '你把符贴在山门背面。夜里风大，符纸一夜没有响。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 10);
          mark(s, 'wx_fu_3');
          log(s, 'deed', '你把最后一张符留在了山门背面。');
        },
      },
      {
        t: '不画，收起来',
        res: '你把空符纸压在箱底。后山的风响了一夜，符纸没有动。',
        fx: (s) => {
          const l = ensure(s);
          l.karma = Math.max(0, (l.karma || 0) - 1);
          gainMerit(s, 2);
          mark(s, 'wx_fu_3');
          log(s, 'omen', '你把最后一张空符纸收了起来，没有画。');
        },
      },
    ],
  },
];