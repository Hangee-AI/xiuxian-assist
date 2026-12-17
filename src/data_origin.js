/* ===== 出身：你是从哪儿来的 =====
 * ------------------------------------------------------------
 * 灵根决定你能走多远，路决定你往哪边走，出身决定你身上带着什么
 * 走不掉的东西：一双能下地的手、一本卖不掉的旧书、一屁股账、
 * 或者一个从来没有姓的名字。
 *
 * 四条出身各给一点不同的底子，也各留一件隔些年才找上来的事。
 * 不做好坏，只做代价：山里有山里的荒年，商户有商户的周转，
 * 书香门第的书不能当饭吃，孤儿没人替你收尸。
 *
 * 择出身是进门头一年的事；老存档没有这一栏，不追认。
 */
import {
  ensure,
  bond,
  gainMerit,
  spend,
  addItem,
  addLingshi,
  addSpanYears,
  addIntent,
  addSecBonus,
  addTribBoost,
} from './life.js';

const log = (s, kind, text) => {
  const l = ensure(s);
  l.chronicle.push({ year: l.year, kind, text });
};

const EVERY = ['gate', 'plaza', 'map', 'library', 'alchemy', 'sword', 'realm', 'forest', 'tribulation'];

export const ORIGINS = {
  mountain: {
    key: 'mountain',
    name: '山里人家',
    line: '祖上三代种地。你是这个家里第一个被带上山的人。',
    epitaph: '你从山里来，最后也回到山里。地还在，只是没人种了。',
  },
  market: {
    key: 'market',
    name: '镇上商户',
    line: '家里有几间铺子。送你上山那天，账房先生哭了——不是舍不得，是算了账。',
    epitaph: '你身上一直有股算盘味。到死也没算清，哪一笔是人情，哪一笔是账。',
  },
  scholar: {
    key: 'scholar',
    name: '没落的书香',
    line: '家里只剩一箱书和一块「耕读传家」的匾。匾上的字，比你岁数大。',
    epitaph: '你读了一辈子的书，最后才明白：书里没有长生，只有别人怎么活过。',
  },
  orphan: {
    key: 'orphan',
    name: '无姓孤儿',
    line: '你是在山门口被捡到的。襁褓里没有名字，只有半块没吃完的饼。',
    epitaph: '你没有姓。碑上刻的那个名字，是山上的人替你起的。',
  },
};

/* 出身择定：进门头一年，执事翻到你的那一页，笔尖悬在「籍贯」上。 */
export const ORIGIN_PICK = {
  id: 'o_pick',
  originPick: true,
  once: true,
  sig: true,
  noVoice: true,
  scene: 'gate',
  scenes: EVERY,
  kicker: '出身 · 进门',
  title: '你从哪儿来',
  body:
    '执事把册子摊在桌上，笔尖悬在「籍贯」那一栏。\n' +
    '「山门不问出身，」他说，「可册子要问。你写下去，往后一百年，这一笔都跟着你。」\n' +
    '他没有催你。窗外有人在扫昨天的落叶。',
  opts: [
    {
      t: '山里人家 · 种地出身',
      res:
        '你报了山下的村名。执事写了一笔，说：「农家子弟，骨头结实。」\n' +
        '他没说的是，农家的孩子也最经得起饿。',
      fx: (s) => {
        const l = ensure(s);
        l.origin = 'mountain';
        l.originAt = l.year;
        addSpanYears(s, 4);
        addItem(s, 'herb', 2);
        log(s, 'deed', '你出身山里人家。执事说：农家子弟，骨头结实。');
      },
    },
    {
      t: '镇上商户 · 铺子出身',
      res:
        '你报了镇上的铺号。执事抬头看了你一眼：「商户啊。」\n' +
        '他把「商」字写得很小，像怕沾上手。你从小在柜台后头长大，没下过地，身子比同岁的人薄。',
      fx: (s) => {
        const l = ensure(s);
        l.origin = 'market';
        l.originAt = l.year;
        addLingshi(s, 30);
        addItem(s, 'charm', 1);
        addSpanYears(s, -2);
        log(s, 'deed', '你出身镇上商户。执事把「商」字写得很小。');
      },
    },
    {
      t: '没落的书香 · 读书出身',
      res:
        '你报了老宅的门牌。执事的手停了一下：「那家啊。」\n' +
        '他没再说什么。你从小在书堆里长大，认得的字比山上的杂役多，身子却弱。',
      fx: (s) => {
        const l = ensure(s);
        l.origin = 'scholar';
        l.originAt = l.year;
        l.wu += 3;
        addSecBonus(s, 0.5);
        addLingshi(s, 6);
        addSpanYears(s, -2);
        log(s, 'deed', '你出身没落的书香门第。执事说：那家啊。');
      },
    },
    {
      t: '无姓孤儿 · 被捡回来的',
      res:
        '你说没有籍贯。执事看了你很久，把笔放下：「那就写山门。」\n' +
        '你从小在哪儿都能睡，挨过打，也抢过食。骨头硬，底子薄。',
      fx: (s) => {
        const l = ensure(s);
        l.origin = 'orphan';
        l.originAt = l.year;
        addIntent(s, 4);
        addSpanYears(s, -3);
        log(s, 'deed', '你出身无姓孤儿。执事把籍贯写成了山门。');
      },
    },
  ],
};

export const ORIGIN_CARDS = [
  /* ================= 山里人家 ================= */
  {
    id: 'o_mtn_1',
    origin: 'mountain',
    once: true,
    ageMin: 20,
    ageMax: 38,
    scenes: ['gate', 'map', 'plaza'],
    title: '山里捎来的东西',
    body:
      '山下托人捎来一个布包。里头是晒干的山货，还有一双鞋——针脚歪歪扭扭，是夜里纳的。\n' +
      '捎话的人说，家里今年收成不好。说完又补了一句：他们不让我告诉你。山货的布袋用麻绳扎着口，鞋底纳得厚，鞋垫里缝着一片干了的艾叶。捎话的人把包放下，鞋尖在门槛上蹭了两下。',
    opts: [
      {
        t: '把月俸托人带回去（灵石 −10）',
        cond: (s) => (ensure(s).lingshi || 0) >= 10,
        res: '你把钱塞回布包，又添了一句「别省着」。捎话的人说，你娘后来把那双鞋收进了柜子。',
        fx: (s) => {
          addLingshi(s, -10);
          gainMerit(s, 3);
          log(s, 'bond', '家里捎来山货，你把月俸托人带了回去。');
        },
      },
      {
        t: '收下，什么也不说',
        res: '你把鞋收进箱子。夜里试了一下，小了一指。',
        fx: (s) => {
          ensure(s).wu += 1;
          addItem(s, 'herb', 1);
          log(s, 'deed', '家里捎来一双鞋，小了一指。你收下了。');
        },
      },
      {
        t: '请两年假回去看看',
        cond: (s) => ensure(s).span - ensure(s).year > 3,
        res: '你回去住了两年。地里的活你还会干，只是腰弯下去的时候，听见自己骨头响。',
        fx: (s) => {
          spend(s, 2);
          gainMerit(s, 6);
          ensure(s).wu += 2;
          log(s, 'bond', '你请了两年假回山里，帮着收了两季庄稼。');
        },
      },
    ],
  },
  {
    id: 'o_mtn_2',
    origin: 'mountain',
    once: true,
    ageMin: 42,
    ageMax: 72,
    scenes: ['gate', 'map', 'plaza'],
    title: '荒年',
    body:
      '山下遭了荒年。族里的信是别人代写的，字很端正，末尾按了一个红手印。\n' +
      '信上说，不缺口粮，只缺一个能拿主意的人。信纸边上沾着一点泥，红手印按得歪，纸角被雨气潮软。送信的人站在门外，手里的斗笠滴着水，没进来。',
    opts: [
      {
        t: '开仓，托人送粮（灵石 −20）',
        cond: (s) => (ensure(s).lingshi || 0) >= 20,
        res: '粮车走了七天。族里回信说，今年冬天没人饿死。信上还是那个红手印。',
        fx: (s) => {
          addLingshi(s, -20);
          gainMerit(s, 12);
          log(s, 'bond', '山下荒年，你开了仓，托人送粮回去。');
        },
      },
      {
        t: '只送一袋（灵石 −6）',
        cond: (s) => (ensure(s).lingshi || 0) >= 6,
        res: '一袋粮不够一个村分。你知道，族里也知道。可你只送了这一袋。',
        fx: (s) => {
          addLingshi(s, -6);
          gainMerit(s, 4);
          log(s, 'deed', '山下荒年，你只送了一袋粮回去。');
        },
      },
      {
        t: '不回信',
        res: '你把信压在箱底。第二年春天，族里没再来信。',
        fx: (s) => {
          const l = ensure(s);
          l.karma = Math.min(9, (l.karma || 0) + 1);
          l.wu += 1;
          log(s, 'evil', '山下荒年，族里来信，你没有回。');
        },
      },
    ],
  },

  /* ================= 镇上商户 ================= */
  {
    id: 'o_mkt_1',
    origin: 'market',
    once: true,
    ageMin: 22,
    ageMax: 42,
    scenes: ['gate', 'map', 'plaza', 'alchemy'],
    title: '家里的账',
    body:
      '家里来信，铺子周转不开，问你能否在宗门里赊一批药材。\n' +
      '信末的印章盖歪了。你父亲一辈子没盖歪过章。信角的墨化开了一小片，信封里还夹着半张被撕掉的旧账页。你把信翻过来，背面有一行小字：不必勉强。字迹很淡。',
    opts: [
      {
        t: '用宗门的名头赊（灵石 +20，业 +1）',
        res: '你签了字。药材出了山门。你知道这笔账迟早会有人来问，只是不知道会是谁。',
        fx: (s) => {
          const l = ensure(s);
          addLingshi(s, 20);
          l.karma = Math.min(9, (l.karma || 0) + 1);
          log(s, 'evil', '你用宗门的名头替家里赊了一批药材。');
        },
      },
      {
        t: '自己垫上（灵石 −20）',
        cond: (s) => (ensure(s).lingshi || 0) >= 20,
        res: '你把攒下的灵石都托人带下山。信回来的时候，印章盖正了。',
        fx: (s) => {
          addLingshi(s, -20);
          gainMerit(s, 6);
          log(s, 'bond', '家里的铺子周转不开，你用自己的灵石垫上了。');
        },
      },
      {
        t: '回信说帮不上',
        res: '你写了三页纸，最后只留下「帮不上」三个字。寄出去以后，你在山门口站了很久。',
        fx: (s) => {
          ensure(s).wu += 1;
          log(s, 'deed', '家里来信求助，你回信说帮不上。');
        },
      },
    ],
  },
  {
    id: 'o_mkt_2',
    origin: 'market',
    once: true,
    ageMin: 44,
    ageMax: 74,
    scenes: ['gate', 'map', 'plaza'],
    title: '弟弟上山',
    body:
      '一个年轻人站在山门外，说是你弟弟。\n' +
      '你走的时候，他还没桌子高。现在他比你高了，手里提着一只旧箱子，箱角磨得发亮。箱子的铜扣缺了一半，提手上缠着旧布，他站在山门外，鞋上全是泥。他看见你，先低头看了看自己的鞋，又把手在衣角上擦了擦。',
    opts: [
      {
        t: '认下，给他找个差事（灵石 −10）',
        cond: (s) => (ensure(s).lingshi || 0) >= 10,
        res: '执事房给他安排了个管库的活。他做事很仔细，像怕辜负谁。你没告诉他，你其实也怕。',
        fx: (s) => {
          addLingshi(s, -10);
          gainMerit(s, 8);
          log(s, 'bond', '弟弟上山投奔，你认下他，替他找了个差事。');
        },
      },
      {
        t: '给他一笔钱，让他回去（灵石 −15）',
        cond: (s) => (ensure(s).lingshi || 0) >= 15,
        res: '他把钱收下，没有数，转身就下了山。走到一半又回头，朝山门鞠了一躬。',
        fx: (s) => {
          addLingshi(s, -15);
          ensure(s).wu += 2;
          log(s, 'deed', '弟弟上山投奔，你给了他一笔钱，让他回去。');
        },
      },
      {
        t: '说认错了',
        res: '你说你不姓那个姓。他看了你很久，说：「哥，你瘦了。」然后提着箱子走了。',
        fx: (s) => {
          const l = ensure(s);
          l.karma = Math.min(9, (l.karma || 0) + 1);
          l.wu += 1;
          log(s, 'evil', '弟弟上山认亲，你说认错了。');
        },
      },
    ],
  },

  /* ================= 没落的书香 ================= */
  {
    id: 'o_sch_1',
    origin: 'scholar',
    once: true,
    ageMin: 20,
    ageMax: 40,
    scenes: ['gate', 'map', 'library'],
    title: '箱底那本书',
    body:
      '老宅的箱子底下翻出一本书。扉页有你祖父的名字，旁边一行小字：\n' +
      '「此书不传无功之人。」\n' +
      '书页很脆，翻一页要停一下。箱底的樟木味很重，书页边上落了虫蛀的细粉，扉页的墨色发褐。你把书拿起来，封皮背后压着一道旧折痕，纸角一碰就掉屑。',
    opts: [
      {
        t: '抄一遍',
        res: '你抄了整整一个冬天。抄到最后一页才发现，祖父在页脚也写过一遍同样的话。',
        fx: (s) => {
          ensure(s).wu += 3;
          log(s, 'deed', '你把祖父箱底那本书抄了一遍。');
        },
      },
      {
        t: '卖给书铺（灵石 +18）',
        res: '书铺的掌柜翻了翻，给了个好价。你走出门才想起来，扉页上还有祖父的名字。',
        fx: (s) => {
          addLingshi(s, 18);
          ensure(s).wu += 1;
          log(s, 'deed', '你把祖父留下的书卖给了书铺。');
        },
      },
      {
        t: '送回藏经阁',
        res: '藏经阁的老执事接过书，翻了两页，说：「你祖父来过。他没借走。」',
        fx: (s) => {
          gainMerit(s, 6);
          ensure(s).wu += 1;
          log(s, 'deed', '你把祖父的书送回了藏经阁。');
        },
      },
    ],
  },
  {
    id: 'o_sch_2',
    origin: 'scholar',
    once: true,
    ageMin: 42,
    ageMax: 72,
    scenes: ['gate', 'map', 'library'],
    title: '父亲的旧友',
    body:
      '一个老人拄着杖上山，说是你父亲当年的同窗。\n' +
      '他从怀里掏出半块砚台：「你父亲押在我这儿的。他说，等儿子有出息了来赎。」半块砚台的断口磨得发亮，背面刻着两个小字，被手心磨得浅了。老人拄杖的手在发抖，杖头的铜箍掉了漆，鞋上沾着山道的泥。',
    opts: [
      {
        t: '留他住一年',
        cond: (s) => ensure(s).span - ensure(s).year > 2,
        res: '他住了一年，每天在廊下写字。走的时候，砚台留下了，人没留下。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 2;
          gainMerit(s, 4);
          log(s, 'bond', '父亲当年的同窗上山，你留他住了一年。');
        },
      },
      {
        t: '用灵石赎回砚台（灵石 −12）',
        cond: (s) => (ensure(s).lingshi || 0) >= 12,
        res: '老人把半块砚台推过来，说：「另一半，你父亲带走了。」',
        fx: (s) => {
          addLingshi(s, -12);
          ensure(s).wu += 1;
          log(s, 'deed', '你用灵石赎回了父亲押出去的半块砚台。');
        },
      },
      {
        t: '说父亲已经不在了',
        res: '老人怔了一下，把砚台收回怀里：「那我再替他拿几年。」他走得很慢。',
        fx: (s) => {
          ensure(s).wu += 1;
          log(s, 'deed', '父亲的旧友来送砚台，你告诉他父亲已经不在了。');
        },
      },
    ],
  },

  /* ================= 无姓孤儿 ================= */
  {
    id: 'o_orp_1',
    origin: 'orphan',
    once: true,
    ageMin: 18,
    ageMax: 32,
    scenes: ['gate', 'plaza', 'library'],
    title: '册子上没有姓',
    body:
      '执事翻到你的那一页，笔停在「姓」上。\n' +
      '「你姓什么？」他问。\n' +
      '你从来没有想过这个问题。执事的笔尖悬在纸上，墨聚成一小滴，名册的纸页被翻得发软。廊下风过，把册角掀起来，他伸手按住，眼睛没离开你的脸。',
    opts: [
      {
        t: '姓宗门的姓',
        res: '执事把山门的姓写在你的名字前面。他写完看了看，说：「以后就是一家人了。」',
        fx: (s) => {
          gainMerit(s, 2);
          bond(s, 'laozu', 1);
          log(s, 'bond', '你把山门的姓写在了自己名字前面。');
        },
      },
      {
        t: '不要姓',
        res: '你说就这样吧。执事没再问，只把你的名字写大了一点。',
        fx: (s) => {
          addIntent(s, 2);
          ensure(s).wu += 1;
          log(s, 'deed', '执事问你姓什么，你说不要姓。');
        },
      },
      {
        t: '用救你那人的姓',
        res: '你报了一个姓。执事写下去，抬头看了你一眼——那个姓，山上很多人都知道。',
        fx: (s) => {
          bond(s, 'shen', 2);
          gainMerit(s, 1);
          log(s, 'bond', '你用了当年救你那人的姓。');
        },
      },
    ],
  },
  {
    id: 'o_orp_2',
    origin: 'orphan',
    once: true,
    ageMin: 40,
    ageMax: 70,
    scenes: ['gate', 'map', 'plaza'],
    title: '当年那个人',
    body:
      '一个陌生人在山门外等你。他穿得很旧，站得很直。\n' +
      '「三十年前，」他说，「是我把你放在山门口的。」他的鞋面洗得发白，裤脚掖在袜里，肩头落着山路上的灰。他说完，把手从袖子里抽出来，掌心摊着半块旧布，布上沾着泥。',
    opts: [
      {
        t: '听他说完',
        res: '他说了很久，从荒年说到你襁褓里的半块饼。你没有认他，也没有赶他走。',
        fx: (s) => {
          ensure(s).wu += 2;
          log(s, 'deed', '当年把你放在山门口的人来了。你听他说完。');
        },
      },
      {
        t: '给他一笔钱（灵石 −15）',
        cond: (s) => (ensure(s).lingshi || 0) >= 15,
        res: '他把钱收进袖子，没有道谢。走出很远，才回头看了一眼山门。',
        fx: (s) => {
          addLingshi(s, -15);
          gainMerit(s, 5);
          log(s, 'deed', '当年把你放下的人来了，你给了他一笔钱。');
        },
      },
      {
        t: '转身回去',
        res: '你走进山门，没有回头。背后的人一直站着，站到你上了石阶。',
        fx: (s) => {
          const l = ensure(s);
          l.karma = Math.min(9, (l.karma || 0) + 1);
          addIntent(s, 2);
          log(s, 'evil', '当年把你放下的人来了，你转身回了山门。');
        },
      },
    ],
  },
];