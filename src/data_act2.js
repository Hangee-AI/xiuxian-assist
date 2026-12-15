/* 灵墟 · 第二幕中段事件（data_act2）
 * 只补 26–52 岁这一段：内门、筑基、金丹前后，主线之间的空处。
 * 全部 once；只动既有字段（年数 / 功德 / 悟 / 灵石 / 业），不新增修为来源。
 * 写法约定：一件小事，只写看见的；不写总结句，不写"像是"。
 */
import { ensure, spend, spendLingshi, gainMerit, addLingshi } from './life.js';

const log = (s, kind, text) => {
  const l = ensure(s);
  l.chronicle.push({ year: l.year, kind, text });
};
const mark = (s, k) => {
  ensure(s).story.flags[k] = ensure(s).year;
};

export const ACT2 = [
  {
    id: 'a2_night_watch',
    once: true,
    scenes: ['map'],
    kicker: '第二幕 · 夜巡',
    ageMin: 26,
    ageMax: 43,
    title: '柴房后头',
    body: '夜巡轮到后山。你走到柴房后头，看见一个外门弟子蹲在墙根，怀里抱着两截湿柴。他看见你，没跑。',
    opts: [
      {
        t: '让他把柴放下，走（−1 年）',
        res: '他把柴码回墙边，走的时候回头看了你两次。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 5);
          mark(s, 'a2_night_watch');
          log(s, 'deed', '夜巡撞见偷柴的外门弟子，你放他走了。');
        },
      },
      {
        t: '记下名字，交给执事',
        res: '执事看了一眼名字，说这人他记下了。',
        fx: (s) => {
          ensure(s).karma += 1;
          gainMerit(s, 8);
          mark(s, 'a2_night_watchb');
          log(s, 'omen', '你把偷柴的外门弟子记了名字，交给执事。');
        },
      },
      {
        t: '替他把柴扛到灶房（−1 年）',
        res: '柴湿，点了三次才着。你们蹲在灶口烤火，谁也没说话。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 3);
          addLingshi(s, 4);
          mark(s, 'a2_night_watchc');
          log(s, 'deed', '你替偷柴的外门弟子把湿柴扛到灶房，一起烤了火。');
        },
      },
    ],
  },
  {
    id: 'a2_medicine_debt',
    once: true,
    scenes: ['alchemy'],
    kicker: '第二幕 · 丹峰',
    ageMin: 30,
    ageMax: 46,
    title: '账上多了一笔',
    body: '丹峰的账上多了一笔药钱，签字的人已经下山了。管事把账本推到你面前，问这笔字你认不认得。',
    opts: [
      {
        t: '替他把账垫上（灵石 −6）',
        res: '管事收了灵石，把那一页折起来，没再问。',
        fx: (s) => {
          spendLingshi(s, 6);
          gainMerit(s, 6);
          mark(s, 'a2_medicine_debt');
          log(s, 'deed', '你替一个已经下山的人垫了丹峰的账。');
        },
      },
      {
        t: '说这字不像山上的写法',
        res: '管事把账本收回去，说那就先挂着。',
        fx: (s) => {
          gainMerit(s, 4);
          mark(s, 'a2_medicine_debtb');
          log(s, 'omen', '丹峰账上那笔字，你说不像山上的人写的。');
        },
      },
      {
        t: '去旧档里翻这个人的名字（−1 年）',
        res: '你翻到一半，发现这个人下山那年，正好是你进山那年。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 4);
          mark(s, 'a2_medicine_debtc');
          log(s, 'deed', '你翻旧档查丹峰账上那个名字，查到了自己进山那年。');
        },
      },
    ],
  },
  {
    id: 'a2_old_letter',
    once: true,
    scenes: ['library'],
    kicker: '第二幕 · 旧档',
    ageMin: 28,
    ageMax: 45,
    title: '册子缝里的信',
    body: '整理旧档时，一封信从册子缝里掉出来。封口没拆，收信人写的是你的名字，墨已经干了。',
    opts: [
      {
        t: '拆开看（−1 年）',
        res: '信里只有一行：今年冬天别往后山去。落款没有名字。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 4);
          mark(s, 'a2_old_letter');
          log(s, 'omen', '你拆了一封写给自己、却没有落款的旧信。');
        },
      },
      {
        t: '原样放回去',
        res: '你把信夹回原处。下次再翻到，未必还记得。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2_old_letterb');
          log(s, 'omen', '你把那封写给自己的旧信原样放了回去。');
        },
      },
      {
        t: '交给管档的老人（−1 年）',
        res: '老人看了封口，说这信压了有些年头了。他收下了，给你倒了碗水。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 6);
          addLingshi(s, 3);
          mark(s, 'a2_old_letterc');
          log(s, 'deed', '你把那封写给自己的旧信交给了管档的老人。');
        },
      },
    ],
  },
  {
    id: 'a2_whetstone',
    once: true,
    scenes: ['sword'],
    kicker: '第二幕 · 剑冢',
    ageMin: 29,
    ageMax: 48,
    title: '缺了一角的磨石',
    body: '剑冢门口的磨石缺了一角。守剑人蹲在旁边往石上浇水，让你把剑递过去。',
    opts: [
      {
        t: '递过去（−1 年）',
        res: '他磨得很慢，只磨刃口，不碰剑脊。还你时说：行了。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 4);
          mark(s, 'a2_whetstone');
          log(s, 'deed', '守剑人在缺角的磨石上替你磨了一回剑。');
        },
      },
      {
        t: '自己磨（−1 年）',
        res: '你磨到半夜，刃亮了一线，手上多了道口子。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          mark(s, 'a2_whetstoneb');
          log(s, 'deed', '你在剑冢门口自己磨了半夜的剑。');
        },
      },
      {
        t: '说这剑不用磨',
        res: '守剑人把水浇完，站起来，没接你的剑。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2_whetstonec');
          log(s, 'omen', '守剑人要替你磨剑，你说不用。');
        },
      },
    ],
  },
  {
    id: 'a2_market_price',
    once: true,
    scenes: ['plaza'],
    kicker: '第二幕 · 剑市',
    ageMin: 31,
    ageMax: 47,
    title: '今天的价',
    body: '剑市的灵石涨了。柜台上的牌子换了新的，昨天的价今天不算。掌柜说山上要开炉，火石先紧着山上。',
    opts: [
      {
        t: '把手里的灵石换成火石（灵石 −6）',
        res: '掌柜多塞给你一小块碎的，说下次涨价别怪他。',
        fx: (s) => {
          spendLingshi(s, 6);
          gainMerit(s, 4);
          mark(s, 'a2_market_price');
          log(s, 'deed', '剑市涨价那天，你把灵石换成了火石。');
        },
      },
      {
        t: '空手看看就走',
        res: '你在柜台前站了一会儿。掌柜没赶你，也没招呼你。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2_market_priceb');
          log(s, 'omen', '剑市涨价，你看了看，空手走了。');
        },
      },
      {
        t: '问他什么时候落价（−1 年）',
        res: '他说等山上的炉子熄了。你问炉子什么时候熄，他笑了笑。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          addLingshi(s, 3);
          mark(s, 'a2_market_pricec');
          log(s, 'deed', '你在剑市问了一年的价，最后买了三块灵石的东西。');
        },
      },
    ],
  },
  {
    id: 'a2_kid_test',
    once: true,
    scenes: ['gate'],
    kicker: '第二幕 · 山门',
    ageMin: 32,
    ageMax: 50,
    title: '背着木剑的孩子',
    body: '山门下来了个孩子，背着一柄比胳膊长的木剑，说要测灵根。测灵石在他手里亮了一下，又灭了。',
    opts: [
      {
        t: '替他求一个外门名额（−1 年）',
        res: '执事翻了翻名册，说先记在杂役那边。孩子给你磕了个头。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 8);
          mark(s, 'a2_kid_test');
          log(s, 'deed', '你替一个测不出灵根的孩子求了个外门名额。');
        },
      },
      {
        t: '给他盘缠，让他下山（灵石 −4）',
        res: '他把灵石攥在手里，没走。你在山门口又碰见他两次。',
        fx: (s) => {
          spendLingshi(s, 4);
          gainMerit(s, 4);
          mark(s, 'a2_kid_testb');
          log(s, 'omen', '你给了那个孩子盘缠，他没走。');
        },
      },
      {
        t: '让他明年再来',
        res: '他点头，把木剑换了个肩，走了。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2_kid_testc');
          log(s, 'omen', '你让那个背着木剑的孩子明年再来。');
        },
      },
    ],
  },
  {
    id: 'a2_grave_grass',
    once: true,
    scenes: ['forest'],
    kicker: '第二幕 · 碑前',
    ageMin: 30,
    ageMax: 45,
    title: '草长到膝盖',
    body: '碑前的草长到膝盖。你蹲下去拔，拔到一半，看见碑脚刻着三个字，认不全。',
    opts: [
      {
        t: '拔干净（−1 年）',
        res: '草根带出湿土，碑脚那三个字露了出来，还是认不全。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 6);
          mark(s, 'a2_grave_grass');
          log(s, 'deed', '你把碑前的草拔干净了，碑脚三个字还是认不全。');
        },
      },
      {
        t: '留着，只把路清出来',
        res: '你清出一条能走人的窄道。草还长着，风一过就伏下去。',
        fx: (s) => {
          gainMerit(s, 4);
          mark(s, 'a2_grave_grassb');
          log(s, 'deed', '你只清出碑前的一条窄道，草留着。');
        },
      },
      {
        t: '在旁边种一株小的',
        res: '你从坡下挖了一株，种在碑侧。浇了水，才想起来问这是什么草。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2_grave_grassc');
          log(s, 'deed', '你在碑旁种了一株从坡下挖来的草。');
        },
      },
    ],
  },
  {
    id: 'a2_trib_prep',
    once: true,
    scenes: ['tribulation'],
    kicker: '第二幕 · 台下',
    ageMin: 36,
    ageMax: 52,
    title: '站着还是跪着',
    body: '渡劫台下的老人问你，雷来的时候，打算站着还是跪着。他说这不是玩笑，先想好，到时候来不及。',
    opts: [
      {
        t: '说站着',
        res: '老人点点头，说记住这句话。',
        fx: (s) => {
          gainMerit(s, 6);
          mark(s, 'a2_trib_prep');
          log(s, 'deed', '渡劫台下的老人问你怕不怕，你说站着。');
        },
      },
      {
        t: '说还没想好（−1 年）',
        res: '老人说没想好也算一种想好。他让你在台下坐了一年。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2_trib_prepb');
          log(s, 'deed', '你在渡劫台下坐了一年，还是没想好站着还是跪着。');
        },
      },
      {
        t: '问他当年是怎么站的（−1 年）',
        res: '老人把裤腿卷起来，膝盖上有一块旧疤。他说：跪了一半，又站起来了。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 4);
          mark(s, 'a2_trib_prepc');
          log(s, 'deed', '你问了渡劫台下的老人，他膝盖上有一块旧疤。');
        },
      },
    ],
  },
  {
    id: 'a2_old_rival',
    once: true,
    scenes: ['realm'],
    kicker: '第二幕 · 旧人',
    ageMin: 32,
    ageMax: 49,
    title: '先筑基的人',
    body: '当年一起进山的人回来了，筑基比你先成，袖口洗得发白。他站在阶下，喊了你一声师兄。',
    opts: [
      {
        t: '跟他喝一杯（−1 年）',
        res: '酒是山下带上来的，寡淡。你们喝到灯灭，谁也没提修为。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 4);
          mark(s, 'a2_old_rival');
          log(s, 'deed', '当年一起进山的人先筑基回来，你陪他喝到灯灭。');
        },
      },
      {
        t: '跟他比一场（−1 年）',
        res: '你们在院里过了三十招。他收剑比你快，你站得比他稳。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          ensure(s).karma += 1;
          gainMerit(s, 2);
          mark(s, 'a2_old_rivalb');
          log(s, 'deed', '你和先筑基的同门在院里比了三十招。');
        },
      },
      {
        t: '点个头，各走各的',
        res: '他让开路。你走过去，听见他在身后叹了口气。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2_old_rivalc');
          log(s, 'omen', '先筑基的同门回来，你只点了个头。');
        },
      },
    ],
  },
  {
    id: 'a2_winter_coal',
    once: true,
    scenes: ['map'],
    kicker: '第二幕 · 分炭',
    ageMin: 26,
    ageMax: 40,
    title: '半筐碎炭',
    body: '入冬前分炭，轮到你的时候只剩半筐碎的。管事的说，明年补你。',
    opts: [
      {
        t: '收下（灵石 +3）',
        res: '你提着半筐碎炭回去。烧起来烟大，屋里倒是暖的。',
        fx: (s) => {
          addLingshi(s, 3);
          gainMerit(s, 1);
          mark(s, 'a2_winter_coal');
          log(s, 'deed', '分炭只分到半筐碎的，你收下了。');
        },
      },
      {
        t: '让给隔壁的老杂役（−1 年）',
        res: '老人没道谢，第二天在你门口放了一小捆干柴。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 8);
          mark(s, 'a2_winter_coalb');
          log(s, 'deed', '你把半筐碎炭让给了隔壁的老杂役。');
        },
      },
      {
        t: '自己上山捡（−1 年）',
        res: '你在后山捡到两捆枯枝，回来时天黑了。管事的装作没看见。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 4);
          mark(s, 'a2_winter_coalc');
          log(s, 'deed', '分炭不够，你自己上后山捡了两捆枯枝。');
        },
      },
    ],
  },
];
