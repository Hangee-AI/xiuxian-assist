/* ===== 后山见闻 =====
 * 剑狱、心渊、试剑坪带回来的东西，不该只折成战力面板上的一个数字。
 * 这一批卡只在对应门径走到过某一层之后才出现：
 *   grant.sword >= 1 / 3 / 6   剑狱的三层回声
 *   grant.abyss >= 1 / 3 / 6   心渊的三次照见
 *   grant.trial >= 1 / 2 / 3   试剑坪的三次出剑
 *
 * 每张只出一次，且全部是三选一：要么花年头，要么留下一笔人情或业，
 * 要么干脆不要——小游戏练出来的东西，回主体也得自己决定怎么用。
 * 见闻随 bornAt 归零：前世走过的门，今世不再替你说一遍。
 */
import { ensure, bond, gainMerit, spend, addItem, addLingshi, spendLingshi, dungeonEcho, injuryOf, healDungeonInjury, echoNext } from './life.js';

const log = (s, kind, text) => {
  const l = ensure(s);
  l.chronicle.push({ year: l.year, kind, text });
};

const EVERY = ['gate', 'plaza', 'map', 'library', 'alchemy', 'sword', 'realm', 'forest', 'tribulation'];

/* 剑狱回山的长线记号：写年份，读「过了几年」。 */
const mark = (s, k) => {
  const l = ensure(s);
  l.story.flags[k] = l.year;
};
const since = (s, k) => {
  const l = ensure(s);
  const y = Number(l.story.flags[k]) || 0;
  return y ? l.year - y : 0;
};
const grade = (s) => (s.spirit && s.spirit.gradeName) || '';
const element = (s) => (s.spirit && s.spirit.element) || '';

/* 印记层级够不够：卡池开门只看这一个条件，数值仍由各选项自己结算。 */
const has = (kind, n) => (s) => {
  const l = ensure(s);
  return ((l.grants && Number(l.grants[kind])) || 0) >= n;
};

const sec = (s, n) => {
  const l = ensure(s);
  // n 按「成」写（3 = 三成）。life.seclude 里是 got * (1 + secBonus)，
  // 存小数；直接塞 3 会把下一次闭关变成四倍。
  l.secBonus = (l.secBonus || 0) + n / 10;
};
const trib = (s, n) => {
  const l = ensure(s);
  l.tribBoost = (l.tribBoost || 0) + n;
};

export const TRIAL = [
  /* ---------------- 剑狱 ---------------- */
  {
    id: 'ts_echo', trial: true, once: true, scenes: EVERY,
    kicker: '后山 · 剑狱', cond: has('sword', 1),
    title: '剑狱的回声',
    body: '回来第三夜，你梦见那五层。剑阁的门还开着，守关者站在原地，没动。',
    opts: [
      {
        t: '起来练到天亮（−1 年）',
        res: '你在院子里把那半式拆到天亮。第二天拿剑，手比从前稳。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          sec(s, 3);
          log(s, 'deed', '你梦见剑狱的五层，起来把那一式练到天亮。');
        },
      },
      {
        t: '把梦画在本子上（−1 年）',
        res: '你画到第三层，手停了。纸上的门是黑的，门后什么也没有。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 6);
          log(s, 'deed', '你把剑狱的梦画在本子上。画到第三层，手停了。');
        },
      },
      {
        t: '翻个身接着睡',
        res: '第二天醒来，你只记得门是黑的。',
        fx: (s) => log(s, 'omen', '剑狱的梦来过一次。你翻了个身，它就走了。'),
      },
    ],
  },
  {
    id: 'ts_break', trial: true, once: true, scenes: EVERY,
    kicker: '后山 · 剑狱', cond: has('sword', 3),
    title: '守关者的破绽',
    body: '你又梦见那个守关者。他起手之前，左肩会先沉半寸。',
    opts: [
      {
        t: '教给同门（−1 年）',
        res: '你把那半寸讲给他听。他练了三个月，回来说：真管用。',
        fx: (s) => {
          spend(s, 1);
          bond(s, 'shen', 1);
          gainMerit(s, 8);
          log(s, 'deed', '你把剑狱守关者的破绽教给了同门。他练了三个月。');
        },
      },
      {
        t: '自己揣着',
        res: '你没跟任何人说。再梦见那道门时，你开始想：这算不算藏了一手。',
        fx: (s) => {
          ensure(s).wu += 1;
          ensure(s).karma += 1;
          log(s, 'omen', '你把守关者的破绽揣在自己手里，没告诉任何人。');
        },
      },
      {
        t: '刻在剑冢的石头上（−1 年）',
        res: '你刻得很浅。再过些年，也许有人会蹲下来看。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 10);
          log(s, 'deed', '你在剑冢的石头上刻下守关者的破绽。刻得很浅。');
        },
      },
    ],
  },
  {
    id: 'ts_abyss', trial: true, once: true, scenes: EVERY,
    kicker: '后山 · 剑狱', cond: has('sword', 6),
    title: '剑渊的规矩',
    body: '剑渊底下没有路，只有一层一层往下让的剑意。你走通过一次，闭上眼还能听见。',
    opts: [
      {
        t: '按那个规矩再走一遍（−2 年）',
        res: '你在渊底站了很久。上来时，身上多了一层看不见的东西。',
        fx: (s) => {
          spend(s, 2);
          trib(s, 0.05);
          ensure(s).wu += 1;
          log(s, 'deed', '你按剑渊的规矩又走了一遍。上来时，身上多了一层看不见的东西。');
        },
      },
      {
        t: '讲给渡劫台那边的老人（−1 年）',
        res: '老人听完，只说了一句：「你能活着上来，就算懂了。」',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 12);
          log(s, 'deed', '你把剑渊的规矩讲给渡劫台那边的老人听。他听完，只说了一句。');
        },
      },
      {
        t: '不再下渊',
        res: '你把剑渊的门在心里关上了。夜里偶尔还听见，但你不去开。',
        fx: (s) => log(s, 'omen', '你把剑渊的门在心里关上了。夜里偶尔还听见。'),
      },
    ],
  },

  /* ---------------- 心渊 ---------------- */
  {
    id: 'ta_reflect', trial: true, once: true, scenes: EVERY,
    kicker: '后山 · 心渊', cond: has('abyss', 1),
    title: '照心',
    body: '从心渊回来，你夜里照镜子。镜子里那个人比你慢半拍。',
    opts: [
      {
        t: '承认那半拍（−1 年）',
        res: '你对着镜子站了一夜。天亮时，镜子里的人跟上了。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 2;
          ensure(s).karma = Math.max(0, (ensure(s).karma || 0) - 1);
          log(s, 'deed', '你承认镜子里那个慢半拍的自己。天亮时，他跟上了。');
        },
      },
      {
        t: '把镜子扣过去',
        res: '镜子扣在桌上。你不看它，它也不看你。',
        fx: (s) => {
          gainMerit(s, 6);
          ensure(s).karma += 1;
          log(s, 'omen', '你把镜子扣在桌上，镜面朝下。');
        },
      },
      {
        t: '找个人说说（−1 年）',
        res: '你说完了。对方没接话，只给你续了一碗茶。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          sec(s, 2);
          log(s, 'bond', '你把心渊里看见的事讲给一个人听。他没接话，只续了一碗茶。');
        },
      },
    ],
  },
  {
    id: 'ta_calm', trial: true, once: true, scenes: EVERY,
    kicker: '后山 · 心渊', cond: has('abyss', 3),
    title: '定念',
    body: '心渊第三层之后，你一坐下就能听见自己的心跳。太快了。',
    opts: [
      {
        t: '入定三日（−1 年）',
        res: '心跳慢下来了。你数到第七百下，就听不见了。',
        fx: (s) => {
          spend(s, 1);
          sec(s, 6);
          log(s, 'deed', '你在心渊之后入定三日。心跳数到第七百下，就听不见了。');
        },
      },
      {
        t: '把心跳数完（−1 年）',
        res: '你数了一整年。最后那一下，你知道它为什么跳得那么快。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 2;
          log(s, 'deed', '你花了一年，把心渊里那颗心跳数完。');
        },
      },
      {
        t: '不去听',
        res: '你该做什么做什么。心跳还在，只是你不再数它。',
        fx: (s) => {
          gainMerit(s, 5);
          log(s, 'deed', '你不去听心跳。它还在，只是你不再数它。');
        },
      },
    ],
  },
  {
    id: 'ta_void', trial: true, once: true, scenes: EVERY,
    kicker: '后山 · 心渊', cond: has('abyss', 6),
    title: '无相',
    body: '心渊最底下那间屋子没有门。你进去过，它没有赶你。',
    opts: [
      {
        t: '在渊底坐一夜（−2 年）',
        res: '你坐了一夜。上来时，两只手不抖了，膝盖还僵着，你在石阶上坐了一会儿才站起来。',
        fx: (s) => {
          spend(s, 2);
          trib(s, 0.06);
          ensure(s).wu += 1;
          log(s, 'deed', '你在心渊最底下坐了一夜。上来时，两只手不抖了。');
        },
      },
      {
        t: '带一件东西上来（−1 年）',
        res: '你在那间屋子角落里摸到一块玉。它一直是温的。',
        fx: (s) => {
          spend(s, 1);
          addItem(s, 'jade', 1);
          log(s, 'deed', '你从心渊最底下带上来一块玉。它一直是温的。');
        },
      },
      {
        t: '空手走',
        res: '你什么也没拿。那间屋子也没有留你。',
        fx: (s) => {
          gainMerit(s, 8);
          log(s, 'deed', '你从心渊最底下空手走出来。那间屋子没有留你。');
        },
      },
    ],
  },

  /* ---------------- 试剑坪 ---------------- */
  {
    id: 'tt_quick', trial: true, once: true, scenes: EVERY,
    kicker: '后山 · 试剑坪', cond: has('trial', 1),
    title: '快剑',
    body: '试剑坪的木头人不会还手。你走完三叠，手臂酸了三天。',
    opts: [
      {
        t: '每天早起再练（−1 年）',
        res: '一年之后，你出剑比从前早了半息。半息，够救一次命。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          sec(s, 2);
          log(s, 'deed', '你在试剑坪之后每天早起练剑。一年之后，出剑早了半息。');
        },
      },
      {
        t: '教一个嘴馋的药童两手（−1 年）',
        res: '他学得很慢，但每天都来。你走的时候，他还在那儿比划。',
        fx: (s) => {
          spend(s, 1);
          bond(s, 'xiao', 1);
          gainMerit(s, 6);
          log(s, 'deed', '你教一个嘴馋的药童两手剑。他学得慢，但每天都来。', 'xiao');
        },
      },
      {
        t: '歇着',
        res: '你歇了三个月。再拿起剑时，手还是记得。',
        fx: (s) => {
          gainMerit(s, 3);
          log(s, 'deed', '你从试剑坪回来，歇了三个月。手还是记得。');
        },
      },
    ],
  },
  {
    id: 'tt_wind', trial: true, once: true, scenes: EVERY,
    kicker: '后山 · 试剑坪', cond: has('trial', 2),
    title: '听风',
    body: '三叠的风从哪边来，你闭着眼也知道。',
    opts: [
      {
        t: '闭眼走一遍（−1 年）',
        res: '你走得很慢，一步也没踩空。睁眼时，天已经黑了。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 2;
          log(s, 'deed', '你闭着眼把试剑坪的三叠走了一遍，一步也没踩空。');
        },
      },
      {
        t: '追着风跑（−1 年）',
        res: '你跑到坡下，风停了。脚边有两株药，叶子还在抖。',
        fx: (s) => {
          spend(s, 1);
          addItem(s, 'herb', 2);
          log(s, 'deed', '你追着试剑坪的风跑了一年。风停时，脚边有两株药。');
        },
      },
      {
        t: '坐下来听',
        res: '你坐了一下午。天色暗下去，风换了方向，你把衣领竖起来，又坐了一会儿。',
        fx: (s) => {
          gainMerit(s, 4);
          log(s, 'deed', '你在试剑坪坐下来听了一下午的风。');
        },
      },
    ],
  },
  {
    id: 'tt_self', trial: true, once: true, scenes: EVERY,
    kicker: '后山 · 试剑坪', cond: has('trial', 3),
    title: '无我',
    body: '最好的一次，你走完三叠，不记得自己是怎么走的。',
    opts: [
      {
        t: '再走一次，找那个感觉（−2 年）',
        res: '你又走了一遍。还是记不住。但你知道了：记住反而慢。',
        fx: (s) => {
          spend(s, 2);
          trib(s, 0.04);
          ensure(s).wu += 1;
          log(s, 'deed', '你又走了一遍试剑坪，还是记不住自己是怎么走的。');
        },
      },
      {
        t: '把成绩刻在木牌上（−1 年）',
        res: '木牌挂在三叠入口。后来的人经过，会抬头看一眼。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 12);
          log(s, 'deed', '你把试剑坪最好的成绩刻在木牌上，挂在三叠入口。');
        },
      },
      {
        t: '把剑收起来',
        res: '你把剑收回鞘里。最快的那个下午，只留在你自己身上。',
        fx: (s) => log(s, 'omen', '你把剑收起来了。试剑坪最快的那个下午，只留在你自己身上。'),
      },
    ],
  },
  /* ===== 剑狱回山 · 守剑人三阶段 =====
   * 只读 life.dungeon / life.injury / life.swordEcho，只写 story.flags 与回声。
   * 立绘用 NPC_POOL 的 sword_01（sword_keeper.png），不新增图片。 */
  {
    id: 'dg_keeper_1',
    once: true,
    scenes: EVERY,
    kicker: '剑狱 · 守剑人 · 一',
    art: 'sword_keeper.png',
    who: '守剑人',
    cond: (s) => (ensure(s).dungeon.deepest || 0) >= 1,
    title: '门里出来的人',
    body: (s) => {
      const d = ensure(s).dungeon;
      const inj = injuryOf(s);
      return `你从剑狱回来，衣角还带着里面的寒气。守剑人还坐在门外的石阶上，没走。\n`
        + `她看了一眼你走到的第 ${d.deepest} 层，说：「门记得你。你记得它多少？」`
        + (inj ? '\n她没问你的伤，只把一盏灯往你这边推了推。' : '');
    },
    opts: [
      {
        t: '在门口站到天亮（−1 年）',
        res: '守剑人陪你站到雾散。临走时她说：下次进来，别走同一条路。',
        fx: (s) => {
          spend(s, 1);
          const l = ensure(s);
          l.wu += 1;
          dungeonEcho(s, 'keeper_1');
          mark(s, 'dg_keeper_1');
          log(s, 'deed', '你在剑狱门外站到天亮，守剑人陪你站了一夜。');
        },
      },
      {
        t: '让她看看伤（−1 年）',
        res: '她把你的袖口卷起来，看了很久。她说伤不碍事，别总回头看。',
        fx: (s) => {
          spend(s, 1);
          healDungeonInjury(s);
          gainMerit(s, 4);
          mark(s, 'dg_keeper_1b');
          log(s, 'deed', '你让守剑人看了从剑狱带回来的伤。');
        },
      },
      {
        t: '把来意说清楚（−1 年）',
        res: '你把为什么进剑狱从头说了一遍。守剑人听完，只点了点头。',
        cond: (s) => since(s, 'wx_sword_3') > 0 || since(s, 'wx_dan_3') > 0 || since(s, 'wx_fu_3') > 0,
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 8);
          mark(s, 'dg_keeper_1c');
          log(s, 'deed', '你把进剑狱的来意，原原本本说给守剑人听了。');
        },
      },
    ],
  },
  {
    id: 'dg_keeper_2',
    once: true,
    scenes: EVERY,
    kicker: '剑狱 · 守剑人 · 二',
    art: 'sword_keeper.png',
    who: '守剑人',
    cond: (s) => {
      if ((ensure(s).dungeon.deepest || 0) < 3) return false;
      return since(s, 'dg_keeper_1') > 0 || since(s, 'dg_keeper_1b') > 0 || since(s, 'dg_keeper_1c') > 0;
    },
    title: '第三层的那盏灯',
    body: (s) => {
      const d = ensure(s).dungeon;
      return `你又从剑狱回来。这一次，守剑人手里提着一盏灯，灯芯是黑的。\n`
        + `她说你走到了第 ${d.deepest} 层，已经比她当年走得远。`
        + (d.runs >= 2 ? `「你来过 ${d.runs} 趟了。」` : '');
    },
    opts: [
      {
        t: '跟她下一趟（−2 年）',
        res: '你们走到第二层就停了。她指着一处没有字的石壁，说这里本来刻着你的名字。',
        fx: (s) => {
          spend(s, 2);
          const l = ensure(s);
          l.wu += 1;
          dungeonEcho(s, 'keeper_2');
          mark(s, 'dg_keeper_2');
          log(s, 'deed', '你跟着守剑人又下了一趟剑狱，在第二层的石壁前停了很久。');
        },
      },
      {
        t: '只问她名字（−1 年）',
        res: '她想了想，说记不清了。「门记得就行。」',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 8);
          addLingshi(s, 6);
          mark(s, 'dg_keeper_2b');
          log(s, 'deed', '你问守剑人的名字，她说记不清了。');
        },
      },
      {
        t: '把灯还给她（−1 年）',
        res: '她接过灯，灯芯亮了一瞬。你身上的寒气，那一下退了大半。',
        fx: (s) => {
          spend(s, 1);
          healDungeonInjury(s);
          gainMerit(s, 6);
          mark(s, 'dg_keeper_2c');
          log(s, 'deed', '你把那盏灯还给守剑人，身上的寒气退了大半。');
        },
      },
    ],
  },
  {
    id: 'dg_keeper_3',
    once: true,
    scenes: EVERY,
    kicker: '剑狱 · 守剑人 · 三',
    art: 'sword_keeper.png',
    who: '守剑人',
    cond: (s) => {
      if (ensure(s).dungeon.cleared !== true) return false;
      return since(s, 'dg_keeper_2') > 0 || since(s, 'dg_keeper_2b') > 0 || since(s, 'dg_keeper_2c') > 0;
    },
    title: '剑狱没有门',
    body: (s) => {
      const d = ensure(s).dungeon;
      return `你通关那一次，守剑人没有在门外等你。\n`
        + `你回头，门还在。再回头，门没了，只剩一段普通的山壁。\n`
        + `她的声音从壁里传出来：「${d.runs > 1 ? '来过这么多次' : '来过一次'}，够了。剑狱没有门，门在你身上。」`;
    },
    opts: [
      {
        t: '接下这一声（−1 年）',
        res: '你应了一声。山壁里掉下一块碎土，砸在剑鞘上，又滚到脚边。',
        fx: (s) => {
          spend(s, 1);
          const l = ensure(s);
          l.wu += 2;
          dungeonEcho(s, 'keeper_3');
          gainMerit(s, 12);
          log(s, 'deed', '你应下了守剑人最后那句话，剑鞘上落了一层很薄的灰。');
        },
      },
      {
        t: '替她把门关上（−2 年）',
        res: '你在山壁前坐了两年。第三年春天，石壁上长出一层青苔，再看不出门的形状。',
        fx: (s) => {
          spend(s, 2);
          healDungeonInjury(s);
          gainMerit(s, 15);
          addLingshi(s, 12);
          log(s, 'deed', '你在剑狱门口坐了两年，直到石壁上长出青苔。');
        },
      },
      {
        t: '什么也不接（−1 年）',
        res: '你没有应声。山壁安静下来。',
        fx: (s) => {
          spend(s, 1);
          const l = ensure(s);
          l.karma = Math.max(0, (l.karma || 0) - 1);
          gainMerit(s, 6);
          log(s, 'omen', '你没有应守剑人最后那句话。山壁安静下来。');
        },
      },
    ],
  },
  /* 空手回山：第一层都没看见也会有一张。它只负责让「回山」这件事有下文，
   * 不给剑意、不给修为，选项仍然花年头。 */
  {
    id: 'dg_back_0',
    once: true,
    scenes: EVERY,
    kicker: '剑狱 · 回山',
    art: 'sword_keeper.png',
    who: '守剑人',
    cond: (s) => {
      const d = ensure(s).dungeon;
      return (d.runs || 0) > 0 && (d.deepest || 0) === 0;
    },
    title: '没走到第一层',
    body: (s) => {
      const d = ensure(s).dungeon;
      return `你从剑狱回来，鞋上没沾到第二层的灰。守剑人坐在石阶上，看了一眼你的鞋，没问里面的事。\n`
        + `「第一层的门都没看见？」她往旁边挪了挪，让出半级台阶，`
        + (d.runs >= 2 ? `「这是第 ${d.runs} 趟了。」` : '「头一趟都这样。」');
    },
    opts: [
      {
        t: '坐下歇到天亮（−1 年）',
        res: '你在石阶上坐到雾散。守剑人没再说话，临走把灯留给了你。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          mark(s, 'dg_back_0');
          log(s, 'deed', '你从剑狱空手回来，在门外坐到天亮。');
        },
      },
      {
        t: '问她第一层怎么走（−1 年）',
        res: '她用脚尖在泥地上画了一道门，又抹掉。「先学会站着进去。」',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          mark(s, 'dg_back_0b');
          log(s, 'deed', '你问守剑人第一层的走法，她在泥地上画了一道门。');
        },
      },
      {
        t: '把鞋脱下来，晾在门口',
        res: '你把鞋脱在门口。第二天醒来，鞋还在，剑也还在。',
        fx: (s) => {
          gainMerit(s, 2);
          log(s, 'omen', '你从剑狱空手回来，把鞋脱在门口，睡了。');
        },
      },
    ],
  },
  /* ===== 剑狱因果 · 第二批：三条链 =====
   * 剑 / 伤 / 印记。每条链前后两张：前一张的选项决定后一张的入口，
   * 后一张的选项再留一句次年回声。全部只读现有字段，不动战力公式。 */
  {
    id: 'dc_sword_1',
    once: true,
    scenes: EVERY,
    kicker: '剑狱因果 · 剑 · 新口',
    cond: (s) => {
      const l = ensure(s);
      return !!l.bag.sword && l.realm >= 2 && (l.dungeon.deepest || 0) >= 3;
    },
    title: '剑上的新口',
    body:
      '你把剑抽出来擦，刃口靠近剑格的地方多了一道细口。\n' +
      '那道口子很新，不像在剑狱里磕的，倒像回来之后才裂开。剑鞘里还有一层没倒干净的沙。',
    opts: [
      {
        t: '自己磨（−1 年）',
        res: '你磨到半夜。口子没有完全合上，剑身却比先前亮了一线。',
        fx: (s) => {
          spend(s, 1);
          const l = ensure(s);
          l.wu += 1;
          dungeonEcho(s, 'dc_sword_a');
          mark(s, 'dc_sword_1a');
          echoNext(s, '剑口在夜里响了一声，很短。你翻身时，剑鞘也跟着响了一下。');
          log(s, 'deed', '你把剑上那道新口磨了半夜，没有完全磨平。');
        },
      },
      {
        t: '找炼剑师傅（−1 年，−8 灵石）',
        cond: (s) => (ensure(s).lingshi || 0) >= 8,
        res: '师傅看了半天，说这口子不是磨出来的，是剑自己裂的。',
        fx: (s) => {
          spend(s, 1);
          spendLingshi(s, 8);
          gainMerit(s, 4);
          mark(s, 'dc_sword_1b');
          echoNext(s, '炼剑师傅托人捎来一小截剑脊，说下次裂了就用它补。');
          log(s, 'deed', '你花八块灵石，请炼剑师傅看了剑上的新口。');
        },
      },
      {
        t: '不管它，照样用',
        res: '你把剑插回鞘里。第二天握剑时，手心多了一道浅口。',
        fx: (s) => {
          const l = ensure(s);
          l.karma = Math.min(20, (l.karma || 0) + 1);
          dungeonEcho(s, 'dc_sword_c');
          mark(s, 'dc_sword_1c');
          echoNext(s, '手心那道浅口结了痂。握剑的时候，痂被磨掉了。');
          log(s, 'omen', '你没有管剑上的新口，第二天手心多了一道浅口。');
        },
      },
    ],
  },
  {
    id: 'dc_sword_2',
    once: true,
    scenes: EVERY,
    kicker: '剑狱因果 · 剑 · 夜响',
    cond: (s) => {
      const l = ensure(s);
      return !!l.bag.sword && (l.dungeon.deepest || 0) >= 3
        && (since(s, 'dc_sword_1a') > 0 || since(s, 'dc_sword_1b') > 0 || since(s, 'dc_sword_1c') > 0);
    },
    title: '夜里响的剑',
    body:
      '剑在鞘里响了一声。你睁开眼，屋里没有风。\n' +
      '它又响了一声，比刚才近。',
    opts: [
      {
        t: '拔剑应它（−1 年）',
        res: '剑出鞘时没有光。你握着它站了一会儿，剑鸣自己停了。',
        fx: (s) => {
          spend(s, 1);
          const l = ensure(s);
          l.wu += 1;
          dungeonEcho(s, 'dc_sword_2a');
          echoNext(s, '剑鸣止了。账本上多了一句：剑认了你。');
          log(s, 'deed', '夜里剑鸣，你拔剑应了它。');
        },
      },
      {
        t: '把剑压在枕下（−1 年）',
        res: '你把剑压在枕下，响声明明更闷了，你却睡得更沉。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 6);
          healDungeonInjury(s);
          echoNext(s, '你梦见一扇门。门里有人叫你的名字，听不真切。');
          log(s, 'deed', '你把夜响的剑压在枕下，睡了一夜。');
        },
      },
      {
        t: '送去剑冢（−1 年）',
        res: '剑冢的人收了剑，说放一夜就还。你空着手回去，夜里睡得很浅。',
        fx: (s) => {
          spend(s, 1);
          addLingshi(s, 6);
          gainMerit(s, 4);
          echoNext(s, '剑送回来时，鞘上多了一道旧纹。剑冢的人说本来就有。');
          log(s, 'deed', '你把夜响的剑送去剑冢放了一夜。');
        },
      },
    ],
  },
  {
    id: 'dc_wound_1',
    once: true,
    scenes: EVERY,
    kicker: '剑狱因果 · 伤 · 阴天',
    cond: (s) => {
      const l = ensure(s);
      const g = grade(s);
      return !!injuryOf(s) && (g === '下品' || g === '中品') && l.realm >= 1;
    },
    title: '阴天的旧伤',
    body: (s) => {
      const inj = injuryOf(s);
      return '天阴下来，旧伤先疼。你按了按，指下有一道硬结。\n'
        + (inj ? `这道伤还要拖 ${inj.years} 年。` : '');
    },
    opts: [
      {
        t: '去丹房求药（−1 年，−6 灵石）',
        cond: (s) => (ensure(s).lingshi || 0) >= 6,
        res: '丹房给了你一小包药末。喝下去，那道硬结软了一点。',
        fx: (s) => {
          spend(s, 1);
          spendLingshi(s, 6);
          healDungeonInjury(s);
          gainMerit(s, 4);
          mark(s, 'dc_wound_1a');
          echoNext(s, '丹房伙计来讨一味药，说上次那炉丹还差这一味。');
          log(s, 'deed', '你去丹房求了一包药，旧伤轻了些。');
        },
      },
      {
        t: '硬扛着',
        res: '你没有去买药。夜里翻身时，那道伤把你疼醒了两次。',
        fx: (s) => {
          const l = ensure(s);
          const inj = injuryOf(s);
          if (inj) inj.years = Math.min(5, (inj.years || 2) + 1);
          l.wu += 1;
          mark(s, 'dc_wound_1b');
          echoNext(s, '伤处浮出一道剑形，很浅。你拿手指描了一遍。');
          log(s, 'omen', '阴天旧伤发作，你没有去买药。');
        },
      },
      {
        t: '用灵根温养（−1 年）',
        res: '你把灵气压在伤处，硬结没有散，疼却退了一层。',
        fx: (s) => {
          spend(s, 1);
          const inj = injuryOf(s);
          if (inj) inj.years = Math.max(1, (inj.years || 2) - 1);
          dungeonEcho(s, 'dc_wound_c');
          mark(s, 'dc_wound_1c');
          echoNext(s, '丹田里多了一道凉气，旧伤那边轻了些。');
          log(s, 'deed', '你用灵根温养旧伤，疼退了一层。');
        },
      },
    ],
  },
  {
    id: 'dc_wound_2',
    once: true,
    scenes: EVERY,
    kicker: '剑狱因果 · 伤 · 剑形',
    cond: (s) => {
      const l = ensure(s);
      const e = element(s);
      return (l.dungeon.deepest || 0) >= 2 && (e === 'metal' || e === 'fire')
        && (since(s, 'dc_wound_1a') > 0 || since(s, 'dc_wound_1b') > 0 || since(s, 'dc_wound_1c') > 0);
    },
    title: '伤处浮出的剑形',
    body:
      '旧伤上浮出一道剑形的红痕。你不碰它，它也在慢慢变深。\n' +
      '隔着衣服看，像有人用剑尖在你身上写了一个很小的字。',
    opts: [
      {
        t: '划开看（−1 年）',
        res: '你划开一道小口。里面没有剑，只有陈血。伤口收得很慢。',
        fx: (s) => {
          spend(s, 1);
          healDungeonInjury(s);
          dungeonEcho(s, 'dc_wound_2a');
          const l = ensure(s);
          l.karma = Math.min(20, (l.karma || 0) + 1);
          echoNext(s, '伤口收了痂的第三年，留了一道剑形疤。');
          log(s, 'deed', '你划开旧伤看了一眼，里面只有陈血。');
        },
      },
      {
        t: '请守剑人看（−1 年）',
        res: '守剑人看了一眼就移开目光，说这疤她见过。',
        fx: (s) => {
          spend(s, 1);
          healDungeonInjury(s);
          gainMerit(s, 6);
          echoNext(s, `守剑人说，剑狱第 ${ensure(s).dungeon.deepest} 层的石壁上有一样的疤。`);
          log(s, 'deed', '你请守剑人看了伤处浮出的剑形。');
        },
      },
      {
        t: '不管它',
        res: '你把衣服拉好，照常出门。那道红痕在衣服底下慢慢淡了。',
        fx: (s) => {
          const l = ensure(s);
          const inj = injuryOf(s);
          if (inj) inj.years = Math.min(5, (inj.years || 2) + 1);
          l.wu += 1;
          echoNext(s, '阴天里那道伤又疼了一次，比去年短。');
          log(s, 'omen', '你没有管伤处浮出的剑形。');
        },
      },
    ],
  },
  {
    id: 'dc_mark_1',
    once: true,
    scenes: EVERY,
    kicker: '剑狱因果 · 印记 · 发烫',
    cond: (s) => {
      const l = ensure(s);
      return (l.grants.sword || 0) >= 3 && l.realm >= 1 && (l.swordEcho || 0) >= 2;
    },
    title: '印记发烫',
    body:
      '试炼印记从早上开始发烫。你隔着衣服按了按，烫得像一块刚离炉的铁。\n' +
      '到了夜里，它还没有凉。',
    opts: [
      {
        t: '去剑冢核对（−1 年）',
        res: '剑冢的人看了你的印记，没说话，先进去搬出一块旧碑。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 6);
          mark(s, 'dc_mark_1a');
          echoNext(s, '剑冢的人搬出一块旧碑，碑上有你的姓。');
          log(s, 'deed', '你去剑冢核对了发烫的印记。');
        },
      },
      {
        t: '用符压住（−1 年）',
        cond: (s) => (ensure(s).bag.charm || 0) >= 1,
        res: '你把符贴在印记上。符纸很快卷了边，印记没有退。',
        fx: (s) => {
          spend(s, 1);
          const l = ensure(s);
          l.bag.charm = Math.max(0, (l.bag.charm || 0) - 1);
          dungeonEcho(s, 'dc_mark_b');
          mark(s, 'dc_mark_1b');
          echoNext(s, '符烧成了灰，印记还在。灰里有一个很小的剑字。');
          log(s, 'deed', '你用一张符压住发烫的印记，符烧了。');
        },
      },
      {
        t: '不管它',
        res: '你由着它烫。后半夜，烫变成了温。',
        fx: (s) => {
          const l = ensure(s);
          l.wu += 1;
          l.karma = Math.min(20, (l.karma || 0) + 1);
          mark(s, 'dc_mark_1c');
          echoNext(s, '夜里印记亮了一下，照亮了半间屋子。');
          log(s, 'omen', '你没有管发烫的印记，后半夜它自己凉了。');
        },
      },
    ],
  },
  {
    id: 'dc_mark_2',
    once: true,
    scenes: EVERY,
    kicker: '剑狱因果 · 印记 · 旧碑',
    cond: (s) => {
      const l = ensure(s);
      return (l.grants.sword || 0) >= 3 && l.dungeon.cleared === true
        && (since(s, 'dc_mark_1a') > 0 || since(s, 'dc_mark_1b') > 0 || since(s, 'dc_mark_1c') > 0);
    },
    title: '旧碑上的名字',
    body:
      '剑冢的旧碑比你想的高。碑上密密麻麻都是名字，最上面一行被磨掉了。\n' +
      '你在靠下的地方看见一个空位，大小刚好。',
    opts: [
      {
        t: '刻上自己的名字（−1 年）',
        res: '你刻得很慢。最后一笔落下时，碑上没有一点回声。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 10);
          dungeonEcho(s, 'dc_mark_2a');
          echoNext(s, '碑上你的名字旁边多了一道划痕，像有人用手抹过。');
          log(s, 'deed', '你在剑冢的旧碑上刻下了自己的名字。');
        },
      },
      {
        t: '把名字抹掉（−1 年）',
        res: '你用手掌把刚刻上去的名字磨平。石粉落了一地。',
        fx: (s) => {
          spend(s, 1);
          const l = ensure(s);
          l.karma = Math.max(0, (l.karma || 0) - 1);
          gainMerit(s, 6);
          echoNext(s, '守剑人问你为什么抹。你说不上来。');
          log(s, 'deed', '你把自己刻在旧碑上的名字抹掉了。');
        },
      },
      {
        t: '只拓一张碑文（−1 年）',
        res: '你拓了半张碑文。回山路上，拓片在袖子里一直响。',
        fx: (s) => {
          spend(s, 1);
          addLingshi(s, 8);
          const l = ensure(s);
          l.wu += 1;
          echoNext(s, '拓片上的字少了一个。你数了两遍，还是少一个。');
          log(s, 'deed', '你没有刻名，只拓了半张碑文。');
        },
      },
    ],
  },
];