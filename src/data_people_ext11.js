/* 灵墟 · 人物扩展包 11（W3 · N-06「盲厨子」那一半：5 卡链 + 5 句方言台词）
 *
 * 只做一个人：盲厨子 w_09。不新增人物 / 物品 / 系统字段，不走账本（不经 ledgerAdd）。
 * 导出四样：
 *   PEOPLE_EXT11        这个文件只放盲厨子这一个词条（整词条，字段与 data_people.js 的 w_09 同构，
 *                       实际只改了 lines 五句；其余字段照 main 原样，接线时也可以只取 lines 覆盖）。
 *   PEOPLE_ORDER_EXT11  空数组：盲厨子已在 PEOPLE_ORDER 里，不重复入列。
 *   PAIR_BONDS_ADD      空对象：配对留到 N-08。
 *   CHAIN_EXT11         5 张卡链：旗标驱动（上卡 mark 一个 flag，下卡 cond 读这个 flag 的年差），
 *                       插进 EVENTS 池即可用；字段与 data_chain.js / data_chain2.js 的链卡一致。
 *
 * 接线（lead 侧，本文件不自己接线）：
 *   data_people.js 末尾：import { PEOPLE_EXT11, PEOPLE_ORDER_EXT11 } from './data_people_ext11.js';
 *                        Object.assign(PEOPLE, PEOPLE_EXT11); PEOPLE_ORDER.push(...PEOPLE_ORDER_EXT11);
 *   life.js 4583 行附近：import { CHAIN_EXT11 } from './data_people_ext11.js'; EVENTS.push(...CHAIN_EXT11);
 *
 * 自检：node --check src/data_people_ext11.js；node scripts/validate-content.mjs；node scripts/sim-events.mjs 40
 */
import { ensure, spend, bond, addFavor, gainMerit } from './life.js';

/* ---- 只用既有字段（story.flags / chronicle / 好感 / 功德 / 业力），不新造状态 ---- */
const log = (s, kind, text) => {
  const l = ensure(s);
  l.chronicle.push({ year: l.year, kind, text, npc: 'w_09' });
};
const mark = (s, k) => {
  ensure(s).story.flags[k] = ensure(s).year;
};
const since = (s, k) => {
  const l = ensure(s);
  const at = l.story.flags[k];
  return at ? l.year - at : -1;
};
const karma = (s, n) => {
  const l = ensure(s);
  l.karma = Math.max(0, Math.min(9, (l.karma || 0) + n));
};

/* =============================== 人物 =============================== */
/* 与 data_people.js 的 w_09 逐字段同构；本卡只重写 lines（五句方言），
   其余文字保持 main 现有版本，避免覆盖 N-05 已验收的盲厨子文本。 */
export const PEOPLE_EXT11 = {
  w_09: {
    name: '盲厨子', title: '斋堂 · 厨子', role: '斋堂厨人',
    scene: 'plaza', art: 'w_blind_cook.png',
    intro: '双目早瞎。一锅一勺，喂饱半个山门。',
    meet: '你头回进斋堂，他头也不抬：「新面孔。碗自己拿，坐那角。」手却准确把热粥推到你面前。',
    bio: [
      { at: 0, text: '他说自己睁着眼时反而做不好菜，瞎了才尝得出火候。盐是指尖捻的。' },
      { at: 15, text: '谁爱吃甜谁爱吃咸，他记在手上，不用看。碗递过来，方向总是对的。' },
      { at: 35, text: '你夜半饿，他留了一碗温的，说「知道你会来」。灶膛里还压着一块炭。' },
      { at: 60, text: '他说早年是人祸弄瞎的眼，如今倒谢谢那场祸。「眼睛不碍事，碍事的是别处。」' },
      { at: 85, text: '他递来一柄旧勺：「替我掌勺一日，便算传了。」勺柄被手磨得发亮。' },
    ],
    traits: ['心细', '平和', '通透'],
    like: ['herb'], hate: ['blood'],
    lines: {
      0: '「坐嘛。粥在左边，莫烫到。」',
      1: '「今天想吃啥子？我猜你爱淡的。」',
      2: '「陪我说哈儿话。锅我守到，糊不了。」',
      3: '「你走路的声音我晓得。比旁人沉。」',
      4: '他摸摸索索塞你一柄勺：「拿到起。饿不到。」',
    },
    gift: {
      like: '他闻了闻药草：「好料。回头添道药膳。」',
      ok: '「又破费。坐下吃碗面。」',
      hate: '他皱鼻：「血腥气，快拿走。」',
    },
    invite: { need: 15, accept: '「成，跟你去外头开开火。」', refuse: '「灶走不开，你自去。」' },
    join: '盲厨子拎着锅：「走。外头也得有人管饭。」',
    combat: { role: '护', power: 1, atk: '盲厨子一锅底掀翻来袭者', win: '「滚，别砸我锅。」', cover: '他凭声辨位，挡在你前，锅盖举着' },
    dsl: { cult: '凡人', root: '无', weapon: '铁锅', relic: '旧饭勺', relicKind: 'guard', pill: '十全粥' },
  },
};

/* 盲厨子已在 PEOPLE / PEOPLE_ORDER 里（第 19 位），这里不重复入列 */
export const PEOPLE_ORDER_EXT11 = [];

/* 配对留到 N-08 */
export const PAIR_BONDS_ADD = {};

/* =============================== 五卡链 =============================== */
/* 一件旧事：斋堂长桌尽头那副朝墙的空碗筷。
 * 上卡 mark → 下卡 cond 读年差；不落账、不进命簿账目。 */
export const CHAIN_EXT11 = [
  {
    id: 'n06_cook_bowl_1', chain: true, once: true,
    scenes: ['plaza'], ageMin: 18, ageMax: 66,
    kicker: '斋堂 · 空碗',
    cond: (s) => !!(ensure(s).met && ensure(s).met.w_09) && ensure(s).year >= 18,
    title: '多出来的一副碗筷',
    body: '斋堂收了摊，灶膛里还压着火。盲厨子在长桌尽头摆了两副碗筷：一副朝门，碗沿缺了个口，是他自己的；一副朝墙，是新的。「一副是我的。」他说，手在朝墙那副的碗沿上按了按，「这一副，摆惯了。」你问那副是谁的，他盖上锅盖，没答。',
    opts: [
      {
        t: '蹲下，把那副筷子摆正（−1 年）',
        res: '筷子比另一双短一截，木头磨得发亮。他侧着头听你摆，没有拦。你在斋堂坐到打更。',
        fx: (s) => {
          spend(s, 1);
          bond(s, 'w_09', 2);
          gainMerit(s, 3);
          mark(s, 'n06_bowl_1');
          log(s, 'deed', '你替盲厨子把朝墙那副筷子摆正，在斋堂陪他坐到打更。');
        },
      },
      {
        t: '问一句：那个人还回来吗',
        res: '「回来的。」他说得很平，像在说火候。',
        fx: (s) => {
          bond(s, 'w_09', 1);
          mark(s, 'n06_bowl_1');
          log(s, 'bond', '你问盲厨子那副空碗是谁的，他说「回来的」。');
        },
      },
    ],
  },
  {
    id: 'n06_cook_bowl_2', chain: true, once: true,
    scenes: ['plaza'], ageMin: 20, ageMax: 76,
    kicker: '斋堂 · 空碗',
    cond: (s) => since(s, 'n06_bowl_1') >= 3,
    title: '筷子搁在左边',
    body: '三年后再进斋堂，朝墙那副碗里添了半碗饭，筷子搁在左边。他摆了三回，筷子滑下来三回。「手不中用了。」他说。你把筷子捡起来，才看清：他每回都往左边搁。那个人使左手。',
    opts: [
      {
        t: '替他把筷子重新搁稳（−1 年）',
        res: '你搁好了，他伸手摸过去，摸到筷子头，才转身去掀锅。这一顿饭，他在灶前站了很久。',
        fx: (s) => {
          spend(s, 1);
          bond(s, 'w_09', 2);
          gainMerit(s, 4);
          mark(s, 'n06_bowl_2');
          log(s, 'deed', '你替盲厨子把朝墙那副筷子搁稳，那顿饭他在灶前站了很久。');
        },
      },
      {
        t: '说：「搁右边也一样。」',
        res: '他没应。等你走了，他把筷子又挪回左边。',
        fx: (s) => {
          addFavor(s, 'w_09', -4);
          karma(s, 1);
          mark(s, 'n06_bowl_2');
          log(s, 'omen', '你说筷子搁右边也一样，盲厨子等你走了又挪回左边。');
        },
      },
    ],
  },
  {
    id: 'n06_cook_bowl_3', chain: true, once: true,
    scenes: ['plaza'], ageMin: 22, ageMax: 80,
    kicker: '斋堂 · 空碗',
    cond: (s) => since(s, 'n06_bowl_2') >= 4,
    title: '写个名字',
    body: '他问你识不识字。「我想给他写个名字。」他说，「姓啥子，忘了。就记到他左撇子，吃饭快，一碗饭三口。」他把手掌摊开，朝上，等你把笔放上去。',
    opts: [
      {
        t: '在他掌心写「无名」',
        res: '他把手合上，攥了很久。洗碗的时候才松开。',
        fx: (s) => {
          gainMerit(s, 5);
          bond(s, 'w_09', 2);
          mark(s, 'n06_bowl_3');
          log(s, 'bond', '你在盲厨子掌心写了「无名」两个字。');
        },
      },
      {
        t: '在他掌心写「送粮的」',
        res: '他念了两遍，点头：「对，送粮的。他背回来的粮，比人还高。」',
        fx: (s) => {
          gainMerit(s, 7);
          bond(s, 'w_09', 3);
          mark(s, 'n06_bowl_3');
          log(s, 'deed', '你在盲厨子掌心写了「送粮的」，他说那人背回来的粮比人还高。');
        },
      },
      {
        t: '说：「忘了就算了。」',
        res: '他把手收回去，在围裙上擦了两下，说你忙你的去。',
        fx: (s) => {
          addFavor(s, 'w_09', -5);
          karma(s, 1);
          mark(s, 'n06_bowl_3');
          log(s, 'omen', '盲厨子想给那人写个名字，你说忘了就算了。');
        },
      },
    ],
  },
  {
    id: 'n06_cook_bowl_4', chain: true, once: true,
    scenes: ['plaza'], ageMin: 24, ageMax: 84,
    kicker: '斋堂 · 空碗',
    cond: (s) => since(s, 'n06_bowl_3') >= 5,
    title: '碗被收走了',
    body: '新来的火工把朝墙那副碗筷收了，说占地方，洗洗给别人用。盲厨子站在灶边，没拦。等火工走了，他伸手在桌面上摸，摸到那个空出来的圈，摸了很久。',
    opts: [
      {
        t: '追出去把碗要回来（−1 年）',
        res: '火工把碗摔在你脚边：「一副碗也值得。」碗没碎。你捡起来，洗了三遍。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 6);
          bond(s, 'w_09', 3);
          mark(s, 'n06_bowl_4');
          log(s, 'deed', '你追出去把那副空碗要了回来，洗了三遍。');
        },
      },
      {
        t: '留在灶边陪他站着',
        res: '你们谁也没说话。灶膛里的火小下去，他伸手添了一把。',
        fx: (s) => {
          bond(s, 'w_09', 1);
          gainMerit(s, 2);
          mark(s, 'n06_bowl_4');
          log(s, 'bond', '那副空碗被火工收走，你陪盲厨子在灶边站了一会儿。');
        },
      },
    ],
  },
  {
    id: 'n06_cook_bowl_5', chain: true, once: true,
    scenes: ['plaza'], ageMin: 26, ageMax: 88,
    kicker: '斋堂 · 空碗',
    cond: (s) => since(s, 'n06_bowl_4') >= 4,
    title: '最后一副',
    body: '他的手抖得端不住碗，托你替他把两副碗筷摆上。「山外送粮的。」他终于说了，「那年灶房塌，他把我拖出来，自己没出来。我这条命，是他塞给我的。」他停了停，「我连他姓啥子都不晓得。」',
    opts: [
      {
        t: '两副都添满，陪他吃完',
        res: '他坐在朝墙那副对面，一口一口把饭吃完，碗底朝天。',
        fx: (s) => {
          gainMerit(s, 8);
          bond(s, 'w_09', 3);
          mark(s, 'n06_bowl_5');
          log(s, 'deed', '你替盲厨子摆满两副碗筷，他对着空位把饭吃完。');
        },
      },
      {
        t: '只摆一副',
        res: '他没说什么。等你转身，他自己把另一副摆上了。',
        fx: (s) => {
          addFavor(s, 'w_09', -5);
          karma(s, 1);
          gainMerit(s, 2);
          mark(s, 'n06_bowl_5');
          log(s, 'omen', '你只摆了一副碗筷，盲厨子等你转身，自己把另一副摆上了。');
        },
      },
    ],
  },
];
