/* 灵墟 · 事件卡扩展包 2（协作者内容区：E-03 游历/江湖/魔道/三途专属 · +45 张；lead 只做接线，勿动 data_act2.js / data_early.js 等已有文件）
 *
 * 写法完全照搬 src/data_act2.js：在数组尾部追加卡，字段只动既有字段。
 * 结构：{ id: 'a2e2_<slug>', once: true, scenes: ['gate'|'plaza'|'map'|'library'|'alchemy'|'sword'|'realm'|'forest'|'tribulation'], ageMin, ageMax, kicker: '第X幕 · 小标题', title, body, opts: [{ t, res, fx }] }
 * 硬性：每张卡必须有代价/取舍（spend(s,1) / 灵石 / 好感− / 业力+ / 失去机会）；数值克制（功德 ≤8、悟 ≤2、业力 ±1、灵石 ±2~4）；log 用 deed/omen/bond/grudge；不新增 NPC/物品/系统字段。
 * 已由 src/life.js 并入 EVENTS 池，写入即生效。规范见 docs/COLLAB_BRIEF_FOR_ASSISTANT.md §7 与 docs/handoff/TASKS_MULTI_AGENT.md。
 * 自检：node --check src/data_events_ext2.js；node scripts/sim-events.mjs 40；临时脚本校验 id 前缀/唯一性/必填字段。
 */
import { ensure, spend, spendLingshi, gainMerit, addLingshi, bond } from './life.js';

const log = (s, kind, text) => {
  const e = ensure(s);
  e.chronicle.push({ year: e.year, kind, text });
};
const mark = (s, k) => {
  ensure(s).story.flags[k] = ensure(s).year;
};

export const EVENTS_EXT2 = [
  {
    id: 'a2e2_leave_register',
    once: true,
    scenes: ['gate'],
    kicker: '游历 · 下山',
    ageMin: 20,
    ageMax: 40,
    title: '去处写什么',
    body: '出山要登记去处。执事把笔递过来，问你去哪。你想了半天，只说得出「往南」。他等你把地名落下，笔尖在纸上洇开一点。',
    opts: [
      {
        t: '写「往南」，不写地名',
        res: '他看了那两个字，把簿子合上，说往南也行，别往南到回不来。',
        fx: (s) => {
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2e2_leave_register');
          log(s, 'deed', '下山登记时你只写了「往南」，没写地名。');
        },
      },
      {
        t: '照实写一个地名（−1 年）',
        res: '你写了一个听来的地名。他抬头看你一眼，说那地方三年前就没了。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 3);
          mark(s, 'a2e2_leave_registerb');
          log(s, 'deed', '下山登记你写了一个听来的地名，执事说那地方没了。');
        },
      },
      {
        t: '问往南的人多不多（−1 年）',
        res: '他说多，回来的少。说完把笔收进袖子里，让你把往年簿子搬出来对了一遍。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          bond(s, 'chen', -1);
          mark(s, 'a2e2_leave_registerc');
          log(s, 'omen', '你问执事今年往南的人多不多，他说多，回来的少。');
        },
      },
    ],
  },
  {
    id: 'a2e2_cart_wait',
    once: true,
    scenes: ['gate'],
    kicker: '游历 · 等车',
    ageMin: 20,
    ageMax: 38,
    title: '车要两块灵石',
    body: '山门外停着一辆走商的车，三天到南边的渡口。车主要两块灵石，说路上要过两处卡子。车板上已经坐了四个人。',
    opts: [
      {
        t: '付两块灵石（灵石 −2）',
        res: '你挤在车尾，脚垂在外头。三天里换了两次车轴，到渡口时腿是麻的。',
        fx: (s) => {
          spendLingshi(s, 2);
          gainMerit(s, 2);
          mark(s, 'a2e2_cart_wait');
          log(s, 'deed', '你花两块灵石搭走商的车去了南边渡口。');
        },
      },
      {
        t: '走三天，省下这钱（−1 年）',
        res: '第三天脚上起了泡。车从你旁边过去两回，车主每次都抬手打个招呼。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          mark(s, 'a2e2_cart_waitb');
          log(s, 'deed', '你没搭车，走了三天到渡口，省下两块灵石。');
        },
      },
      {
        t: '问他能不能搭一段',
        res: '他让你坐到第一个卡子。下车时他伸手，你给了半块灵石，他收了。',
        fx: (s) => {
          spendLingshi(s, 1);
          gainMerit(s, 3);
          mark(s, 'a2e2_cart_waitc');
          log(s, 'deed', '你搭了走商车的一段路，到第一个卡子就下了。');
        },
      },
    ],
  },
  {
    id: 'a2e2_water_ask',
    once: true,
    scenes: ['gate'],
    kicker: '游历 · 讨水',
    ageMin: 20,
    ageMax: 42,
    title: '一碗水',
    body: '山门口来了个走远路的人，鞋底磨穿了，只要一碗水。井在门里，门规说外人不得入。他坐在阶上，把水囊倒过来抖了抖。',
    opts: [
      {
        t: '进去打一碗（−1 年）',
        res: '来回一趟，他已经靠着门柱睡着了。水放在他手边，醒来时碗是空的。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          mark(s, 'a2e2_water_ask');
          log(s, 'deed', '山门口有人讨水，你进山门打了一碗给他。');
        },
      },
      {
        t: '把水囊给他',
        res: '他灌了两口，把囊还给你，说你的水有股铁味。他说得对，那囊是旧的。',
        fx: (s) => {
          gainMerit(s, 3);
          mark(s, 'a2e2_water_askb');
          log(s, 'deed', '山门口有人讨水，你把自己的水囊给了他。');
        },
      },
      {
        t: '指给他山下的溪',
        res: '他谢了你，往山下走。那条溪要走半个时辰，他走得很慢。',
        fx: (s) => {
          gainMerit(s, 1);
          mark(s, 'a2e2_water_askc');
          log(s, 'omen', '山门口有人讨水，你指给他山下的溪。');
        },
      },
    ],
  },
  {
    id: 'a2e2_wounded_back',
    once: true,
    scenes: ['gate'],
    kicker: '游历 · 抬回来',
    ageMin: 22,
    ageMax: 45,
    title: '邻门的伤者',
    body: '邻门派的两个人被抬到山门下，血从担架上滴到石阶。他们掌门上月刚跟这边断了往来，守门的不肯开门。',
    opts: [
      {
        t: '硬把人抬进去（−1 年）',
        res: '药房接了一个。另一个在山门外没撑到天黑，担架抬走时石头是红的。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 8);
          ensure(s).karma += 1;
          mark(s, 'a2e2_wounded_back');
          log(s, 'deed', '邻门派的伤者抬到山门，你硬把人抬了进去。');
        },
      },
      {
        t: '去请医，人留门外（−1 年）',
        res: '医来了，蹲在门外包扎。守门的站在旁边看着，一直没让开路。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 5);
          mark(s, 'a2e2_wounded_backb');
          log(s, 'deed', '邻门派的伤者留在山门外，你去请了医。');
        },
      },
      {
        t: '按规矩，不开门',
        res: '担架在天黑前被抬走了。第二天石阶上有一块洗不掉的深色。',
        fx: (s) => {
          ensure(s).karma += 1;
          mark(s, 'a2e2_wounded_backc');
          log(s, 'omen', '邻门派的伤者抬到山门，你按规矩没开门。');
        },
      },
    ],
  },
  {
    id: 'a2e2_farewell',
    once: true,
    scenes: ['gate'],
    kicker: '游历 · 送人',
    ageMin: 22,
    ageMax: 45,
    title: '他下山了',
    body: '同屋的人要下山还俗，行李只有一个包袱。他把床板擦了一遍，钥匙放在枕头上。他说不用送，你还是跟到了山门。',
    opts: [
      {
        t: '送到山下（−1 年）',
        res: '送到岔路口，他把包袱换了个肩，说就到这。你看着他走下去，没回头。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          bond(s, 'w_01', 1);
          mark(s, 'a2e2_farewell');
          log(s, 'deed', '同屋的人还俗下山，你送到了山下的岔路口。');
        },
      },
      {
        t: '塞给他两块灵石（灵石 −2）',
        res: '他推了两下，还是收下两块，说路上够用。',
        fx: (s) => {
          spendLingshi(s, 2);
          gainMerit(s, 4);
          mark(s, 'a2e2_farewellb');
          log(s, 'deed', '还俗的同屋下山，你塞给他两块灵石，他收下了。');
        },
      },
      {
        t: '问他为什么走（−1 年）',
        res: '他说这山上的春天来得太晚。这句话你想了一年，还是没想明白。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          mark(s, 'a2e2_farewellc');
          log(s, 'omen', '还俗的同屋下山前，你问他为什么走。');
        },
      },
    ],
  },
  {
    id: 'a2e2_wager',
    once: true,
    scenes: ['plaza'],
    kicker: '江湖 · 押一场',
    ageMin: 22,
    ageMax: 50,
    title: '押哪一边',
    body: '广场东头有人斗法，围了三圈人。押注的摊子摆在石栏边，一边是三块灵石赔一块，一边是一块赔三块。押三块那边的，脸上都很稳。石栏边蹲着个收注的老头，膝上铺着一块旧布，布上摆着几枚磨亮的铜钱。圈里两个人都赤着脚，衣摆掖在腰里，脚边各放一只水碗。',
    opts: [
      {
        t: '押稳的那边（灵石 −3）',
        res: '赢了，收回四块。稳的那人下台时袖子都没乱。',
        fx: (s) => {
          spendLingshi(s, 3);
          mark(s, 'a2e2_wager');
          log(s, 'deed', '斗法押注，你押了三块灵石在稳的那一边，赢了。');
        },
      },
      {
        t: '押赔三的那边（灵石 −1）',
        res: '输了。那人第三招就被打落下台，爬起来时嘴角有血。',
        fx: (s) => {
          spendLingshi(s, 1);
          ensure(s).karma += 1;
          mark(s, 'a2e2_wagerb');
          log(s, 'omen', '斗法押注，你押了一块在赔三的那边，输了。');
        },
      },
      {
        t: '不押，看完再走（−1 年）',
        res: '你看完一场就走了。摊主在后面喊你，说下一场赔率更好。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          mark(s, 'a2e2_wagerc');
          log(s, 'deed', '斗法场边有人拉你押注，你看了半场就走了。');
        },
      },
    ],
  },
  {
    id: 'a2e2_credit_slip',
    once: true,
    scenes: ['plaza'],
    kicker: '江湖 · 赊符',
    ageMin: 24,
    ageMax: 50,
    title: '签个押',
    body: '符摊前围着人。卖符的人说符可以赊，签个押，明年这个时候还。他手里的押簿已经写满了两本，油纸包着，边角起毛。押簿的封皮被油纸蹭得发亮，纸页间夹着几张旧符样，边角上沾着朱砂。卖符人把笔蘸了蘸，笔尖在簿沿上刮了两下。',
    opts: [
      {
        t: '赊一张，签押（灵石 +3）',
        res: '他撕下一张护身符给你，把押簿卷起来。你走时听见他对着下一个人说同样的话。',
        fx: (s) => {
          addLingshi(s, 3);
          gainMerit(s, 1);
          mark(s, 'a2e2_credit_slip');
          log(s, 'deed', '你在符摊赊了一张符，签了押。');
        },
      },
      {
        t: '现钱买，不签（灵石 −3）',
        res: '现钱他不打折，但把符纸多叠了一层，说这张能压三年。',
        fx: (s) => {
          spendLingshi(s, 3);
          gainMerit(s, 3);
          bond(s, 'fu', 1);
          mark(s, 'a2e2_credit_slipb');
          log(s, 'deed', '你现钱买了一张符，没有签字据。');
        },
      },
      {
        t: '翻他的押簿看看（−1 年）',
        res: '他不让。你看见最上面一行的名字被划掉了，划得很深，纸都破了。这一年你总想着那道划痕。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          bond(s, 'fu', -1);
          mark(s, 'a2e2_credit_slipc');
          log(s, 'omen', '你想翻卖符人的押簿，他没让。');
        },
      },
    ],
  },
  {
    id: 'a2e2_letter_write',
    once: true,
    scenes: ['plaza'],
    kicker: '江湖 · 代笔',
    ageMin: 22,
    ageMax: 48,
    title: '写一封信',
    body: '集市角落摆着代写书信的摊，摊主不在。一个挑担的汉子等了半个时辰，问你识不识字，他想给家里写一封。摊上砚台里的墨已经干了一层，笔架上的笔尖分叉，压纸的石头裂了一角。那汉子把衣襟上的土拍了两下，嘴唇动了几回才开口。',
    opts: [
      {
        t: '替他写（−1 年）',
        res: '他说一句，你写一句，写了三张纸。最后他让你添一句「都好」，其实他手上还包着布。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 5);
          mark(s, 'a2e2_letter_write');
          log(s, 'deed', '你替一个挑担的汉子写了一封家书，添了一句「都好」。');
        },
      },
      {
        t: '写，收两块灵石（灵石 +2）',
        res: '他数出两块灵石，都是磨圆的。写完他对着纸看了很久，说字比他的脸好看。',
        fx: (s) => {
          addLingshi(s, 2);
          gainMerit(s, 2);
          mark(s, 'a2e2_letter_writeb');
          log(s, 'deed', '你替挑担的汉子写信，收了两块灵石。');
        },
      },
      {
        t: '说不识，走开',
        res: '他又坐回去等。天黑时摊主没来，他把空手在膝上擦了擦，挑担走了。',
        fx: (s) => {
          gainMerit(s, 1);
          mark(s, 'a2e2_letter_writec');
          log(s, 'omen', '有人请代写家书，你说不识字，走开了。');
        },
      },
    ],
  },
  {
    id: 'a2e2_street_show',
    once: true,
    scenes: ['plaza'],
    kicker: '江湖 · 卖艺',
    ageMin: 22,
    ageMax: 46,
    title: '耍刀的人',
    body: '集市上有个耍刀的，刀是钝的，抛起来接得极稳。本地的几个后生围着起哄，说山上随便下来一个都能打他。',
    opts: [
      {
        t: '给他一块灵石（灵石 −1）',
        res: '他把灵石叼在牙间翻了个身，收进腰带。起哄的人散了两个。',
        fx: (s) => {
          spendLingshi(s, 1);
          gainMerit(s, 3);
          mark(s, 'a2e2_street_show');
          log(s, 'deed', '集市上有人耍刀，你给了他一块灵石。');
        },
      },
      {
        t: '下场替他挡一句',
        res: '你说他这手接刀，山上也未必有几个。他收刀时看了你一眼，没道谢。',
        fx: (s) => {
          ensure(s).karma += 1;
          gainMerit(s, 2);
          mark(s, 'a2e2_street_showb');
          log(s, 'deed', '集市上有人起哄笑话耍刀的人，你替他挡了一句。');
        },
      },
      {
        t: '跟着起哄的人笑',
        res: '他停下动作，把刀收进布套，挑起担子走了。铜盘里只剩几枚旧钱。',
        fx: (s) => {
          ensure(s).karma += 1;
          mark(s, 'a2e2_street_showc');
          log(s, 'evil', '集市上有人起哄笑话耍刀的人，你也跟着笑了。');
        },
      },
    ],
  },
  {
    id: 'a2e2_old_note',
    once: true,
    scenes: ['plaza'],
    kicker: '江湖 · 旧账',
    ageMin: 26,
    ageMax: 55,
    title: '一张旧欠条',
    body: '茶摊上有人坐到你对面，把一张欠条摊开。纸边发脆，金额是十二块灵石，名字不是你，是当年跟你一起进山的那个人。欠条背面有一道折痕，折得发白，边角被茶水洇过一圈，字却还清楚。他把欠条往你这边推了推，手指在金额那一行停了停。',
    opts: [
      {
        t: '替他把账认下（灵石 −4）',
        res: '你把四块灵石推过去，说剩下的慢慢还。他收了，把欠条撕成两半，一半给你。',
        fx: (s) => {
          spendLingshi(s, 4);
          gainMerit(s, 6);
          mark(s, 'a2e2_old_note');
          log(s, 'deed', '有人拿着旧欠条来，你替当年一起进山的人认了账。');
        },
      },
      {
        t: '说这名字不是我',
        res: '他把欠条折起来，说知道不是你，可那个人找不到了。他喝完茶走了。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2e2_old_noteb');
          log(s, 'omen', '有人拿着旧欠条来，你说这名字不是你。');
        },
      },
      {
        t: '问他那个人去哪了（−1 年）',
        res: '他说南边，最后见着是在一个渡口，替人看船，看了两年。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2e2_old_notec');
          log(s, 'deed', '你问拿欠条的人，当年那个同门去了哪里。');
        },
      },
    ],
  },
  {
    id: 'a2e2_road_inn',
    once: true,
    scenes: ['map'],
    kicker: '游历 · 驿站',
    ageMin: 22,
    ageMax: 55,
    title: '只剩一间',
    body: '山道上的驿站只剩一间房，房钱照旧。先进去的是个背剑的女人，她说可以同住，各睡一边。掌柜的在柜台后头看你们。柜台上的算盘缺了两颗珠子，油灯芯短，灯盏边凝着一圈黑蜡。<details class="bio-fold"><summary style="min-height:0;padding:7px 10px">细看</summary><div class="bf-body">那女人把剑搁在桌角，剑鞘上缠着旧布，布角磨出了毛。灶间飘出一股羊油味，掌柜的端来一盏热水，碗沿有个豁口。那女人把包袱搁在脚边，包裹的布是粗麻的，角上绣了半朵花。她解下斗笠，帽檐还在滴水，水顺着桌腿流到地上，积了一小摊。门外马铃响了一阵，又远了。掌柜的把算盘往柜里推了推，说夜里要关大门，进出走侧门。那女人从袖里摸出一小块磨石，在灯下蹭了蹭剑鞘上的旧布。马棚里拴着一匹瘦骡，听见人声，刨了两下蹄子。掌柜的探头看了一眼，说侧门的门闩坏了，夜里得拿顶门杠顶住。她把包袱往脚边挪了挪，留出半张凳子，抬眼看你。灯芯爆了一个小火花，墙上的影子跟着抖了一下。</div></details>',
    opts: [
      {
        t: '同住，各睡一边（−1 年）',
        res: '她睡里侧，剑放在两人中间。半夜你醒过一次，剑还在原处。天亮时她已经走了，桌上留着半块冷饼，剑鞘压过的印子还在。掌柜的拿抹布擦了擦桌面，没多问。夜里她翻了个身，手搭在剑鞘上，没睁眼，呼吸很匀。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          bond(s, 'lv_02', 1);
          mark(s, 'a2e2_road_inn');
          log(s, 'deed', '驿站只剩一间房，你和背剑的女人各睡一边。');
        },
      },
      {
        t: '去马棚将就一夜',
        res: '草是硬的，马半夜踢了你两下。天亮时她给了你一块干粮，说多谢。你在棚外的水槽边洗了把脸，草屑顺着水流进泥里，才回屋收拾包袱。',
        fx: (s) => {
          gainMerit(s, 3);
          bond(s, 'lv_02', 1);
          mark(s, 'a2e2_road_innb');
          log(s, 'deed', '驿站只剩一间房，你让给了别人，自己在马棚睡。');
        },
      },
      {
        t: '加钱另腾一间（灵石 −3）',
        res: '掌柜的把自己的屋子让出来，铺盖是新的。隔壁一夜没动静。隔壁的墙板很薄，你听见她把剑放在枕边，剑鞘磕了一下。半夜风大，窗户纸响了两回，随后静下来。第二天一早掌柜来敲门，说隔壁的客商赶路走了，屋里的铺盖还没叠。',
        fx: (s) => {
          spendLingshi(s, 3);
          gainMerit(s, 1);
          mark(s, 'a2e2_road_innc');
          log(s, 'deed', '驿站只剩一间房，你加了三块灵石另腾了一间。');
        },
      },
    ],
  },
  {
    id: 'a2e2_river_cross',
    once: true,
    scenes: ['map'],
    kicker: '游历 · 渡口',
    ageMin: 22,
    ageMax: 52,
    title: '船家涨价',
    body: '渡口的船家把价牌翻了个面，说这几日水上不干净，要加钱。等船的有七八个人，谁也不说话，都看着水面。价牌的木框裂了一道缝，背面用炭写着一个旧价，被水汽泡得发花。<details class="bio-fold"><summary style="min-height:0;padding:7px 10px">细看</summary><div class="bf-body">船家把篙在岸石上磕了两下，泥水顺着篙身往下滴。渡口的岸上堆着几只湿麻袋，里头装着要过河的山货。船家身上披着一件油布衣，肩头裂了一道，用麻线缝过。等船的人里有个抱孩子的妇人，孩子睡在她肩上，手里捏着半截草绳。水面上漂着一段烂木头，顺着水流往桥桩上撞，一下一下。船家把篙插进泥里稳住船身，回头喊了一声，没人应声，只有那个孩子动了一下。价牌被他翻回去又翻过来，木框上的裂缝卡住了一枚铜钱。</div></details>',
    opts: [
      {
        t: '照付（灵石 −3）',
        res: '船到中间晃了一下，船家撑得极稳。上岸时他说：加的钱是给河里的。船靠岸时，船家用篙头把缆绳挑给你，让你拽住。缆绳湿滑，你手心勒出一道红印，他说这船坐得值。',
        fx: (s) => {
          spendLingshi(s, 3);
          gainMerit(s, 2);
          mark(s, 'a2e2_river_cross');
          log(s, 'deed', '渡口船家涨价，你照付了三块灵石。');
        },
      },
      {
        t: '跟他讲价（−1 年）',
        res: '讲下来一块。船家在河心停了半刻，说要等水面平。等的时候没人敢说话。讲完价，船家从船舱里摸出半块干饼，掰开自己先咬了一口。他把剩下半块递给你，饼里夹着一点咸菜。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 1);
          ensure(s).wu += 1;
          mark(s, 'a2e2_river_crossb');
          log(s, 'deed', '渡口船家涨价，你跟他讲下一块灵石。');
        },
      },
      {
        t: '绕远走陆路（−1 年）',
        res: '多走了两天，鞋底磨穿。过河时你在上游看见那条船，停在对岸，没人撑。陆路上有条干沟，沟底堆着去年冲下来的碎石，鞋底踩上去直打滑。走到夜里，你在沟边的石头上歇了一回。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 3);
          mark(s, 'a2e2_river_crossc');
          log(s, 'deed', '渡口涨价，你绕远走了陆路。');
        },
      },
    ],
  },
  {
    id: 'a2e2_rain_shelter',
    once: true,
    scenes: ['map'],
    kicker: '游历 · 借宿',
    ageMin: 20,
    ageMax: 45,
    title: '主人不在',
    body: '雨大，你在山道上找到一间空屋，门没锁，灶是冷的，锅底有一层薄灰。墙上挂着蓑衣，还在滴水。屋梁上挂着几串晒干的玉米，门后靠着一把断了齿的木耙，灶台冷得发白。<details class="bio-fold"><summary style="min-height:0;padding:7px 10px">细看</summary><div class="bf-body">你把门合上半扇，雨水顺着门框往下流，在地上积了一摊。灶台后面堆着半捆柴，柴上落了一层灰，最上头那根已经蛀了。屋角有只水缸，缸底剩一指深的水，水面浮着一只死虫子。你把湿衣搭在门后的木钩上，水顺着衣角往下滴。墙缝里塞着几张旧年画，纸边卷起，画上的人脸只剩半张。门外的雨砸在檐沟里，水从瓦当上成串淌下来，院里的泥地被冲出几道细沟。你把木耙挪到墙边，怕挡着门。</div></details>',
    opts: [
      {
        t: '生火烘衣，等主人（−1 年）',
        res: '半夜主人回来，是个猎户，肩上扛着一只野兔。他看了灶一眼，把兔子分了一半给你。他蹲在灶前烤手，说山里的雨一下就是三天。他从梁上取下一串干玉米，剥了两穗扔进锅里。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          addLingshi(s, 2);
          mark(s, 'a2e2_rain_shelter');
          log(s, 'deed', '雨夜你在空屋生火，等到主人回来，他分了半只兔子给你。');
        },
      },
      {
        t: '烘干就走，留两块灵石',
        res: '灵石压在灶台上。走出半里，回头看见屋里有灯亮了。灶膛里的火没灭，你走后留下一点红炭，埋在灰里。第二天主人回来，拨开灰，火还能引着。',
        fx: (s) => {
          spendLingshi(s, 2);
          gainMerit(s, 5);
          mark(s, 'a2e2_rain_shelterb');
          log(s, 'deed', '雨夜借了空屋烘衣，你留了两块灵石在灶台上。');
        },
      },
      {
        t: '把蓑衣拿走',
        res: '蓑衣是旧的，肩上有补丁。雨停后你穿着它走了三天，一直没还。蓑衣的肩头缝过三回，你穿着它走过的地方，泥水都从肩头漏下来。走了三天，里头的衣领一直潮着。',
        fx: (s) => {
          ensure(s).karma += 1;
          mark(s, 'a2e2_rain_shelterc');
          log(s, 'omen', '雨夜你借宿空屋，走时把墙上的蓑衣拿走了。');
        },
      },
    ],
  },
  {
    id: 'a2e2_two_roads',
    once: true,
    scenes: ['map'],
    kicker: '游历 · 岔路',
    ageMin: 22,
    ageMax: 50,
    title: '近的那条',
    body: '岔路口两块石头，一块写着「近」，一块没字。近的那条路窄，两边草被压过，压的方向不对——是从里往外压的。写字的石头边上丢着几截断草绳，字是刀刻的，描过红漆，漆掉得只剩沟底。<details class="bio-fold"><summary style="min-height:0;padding:7px 10px">细看</summary><div class="bf-body">近路那头静得很，连鸟叫都听不见，风从里往外吹。岔口的地上有人用石子摆过一个箭头，早被踩乱了，只剩半圈。近路两边的草叶上沾着泥点，看高低不像风吹倒的。你蹲下摸了摸路面的土，靠里侧被踩得结实，踩出来的脚印却是朝外的。远处有只鸟扑棱一下飞起来，再没动静。近路入口的树上挂着一截断绳，绳头打了死结，早年拴过牲口，绳身磨得发亮。写字的石头底下压着几张发黑的纸片，边角被雨泡烂了。</div></details>',
    opts: [
      {
        t: '走近的（−1 年）',
        res: '走了半日，草里有一副断了的担子。你加快脚步，天黑前出了林子。担子边的草丛里还有一只翻倒的竹篮，篮底沾着干了的青菜叶。你把篮子扶正，里头滚出半块发硬的馍。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          ensure(s).karma += 1;
          mark(s, 'a2e2_two_roads');
          log(s, 'deed', '岔路口你走了标着「近」的那条，半路看见一副断担子。');
        },
      },
      {
        t: '走没字的那条（−1 年）',
        res: '多绕了半天，路上遇见一个挑柴的老人。他说近的那条，去年埋过两个人。老人放下柴担歇脚，从怀里掏出半块饼，递给你又收了回去。他说那条近路他也走过一回，走了一半就退回来了。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 3);
          mark(s, 'a2e2_two_roadsb');
          log(s, 'deed', '岔路口你选了没字的那条路，多绕了半天。');
        },
      },
      {
        t: '在岔路口等一等',
        res: '等到天黑，没人来。你在石头边睡了一夜，第二天走了没字的那条。石头边夜里起了露水，你把外衣裹紧，听见路那头有脚步声停住。等了半晌，只有一只野兔从草里窜出来。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2e2_two_roadsc');
          log(s, 'omen', '你在岔路口等了一夜，第二天走了没字的那条。');
        },
      },
    ],
  },
  {
    id: 'a2e2_escort',
    once: true,
    scenes: ['map'],
    kicker: '江湖 · 搭伴',
    ageMin: 24,
    ageMax: 52,
    title: '镖队缺人',
    body: '镖队在山道上歇脚，镖师问你走不走同一段。他说这半月折了两拨人，多一个人多一分胆。箱子有七口，都用麻绳捆着。',
    opts: [
      {
        t: '搭伴走（−1 年）',
        res: '走了四天，路上只遇到一群野狗。到岔口分手时，镖师塞给你四块灵石，你没要，他塞进你包里。',
        fx: (s) => {
          spend(s, 1);
          addLingshi(s, 4);
          gainMerit(s, 3);
          mark(s, 'a2e2_escort');
          log(s, 'deed', '你陪镖队走了四天山道，镖师硬塞了灵石给你。');
        },
      },
      {
        t: '只送到下个镇子（−1 年）',
        res: '到镇口就分了。他们在镇上补了水，第二天出镇时少了一口箱子。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 2);
          mark(s, 'a2e2_escortb');
          log(s, 'deed', '你陪镖队走到下一个镇子就分开了。');
        },
      },
      {
        t: '不搭，自己走（−1 年）',
        res: '你走得快，第三天在路边看见他们的一口空箱子，麻绳还捆着。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          mark(s, 'a2e2_escortc');
          log(s, 'omen', '镖队请你搭伴，你没答应，后来在路边看见他们的一口空箱。');
        },
      },
    ],
  },
  {
    id: 'a2e2_copy_for_money',
    once: true,
    scenes: ['library'],
    kicker: '三途 · 抄书',
    ageMin: 20,
    ageMax: 45,
    title: '千字两块',
    body: '书铺要人抄一部药经，千字两块灵石，抄错一个字扣一块。原本缺了半页，掌柜的说照他给的本子抄，别问。',
    opts: [
      {
        t: '照着抄（−1 年）',
        res: '抄了三天，缺的那半页你按上下文补齐了。掌柜的没看出来，多给了一块。',
        fx: (s) => {
          spend(s, 1);
          addLingshi(s, 4);
          ensure(s).wu += 1;
          mark(s, 'a2e2_copy_for_money');
          log(s, 'deed', '你替书铺抄了一部药经，把缺的半页补齐了。');
        },
      },
      {
        t: '问他缺的那半页（−1 年）',
        res: '他说原本在他师父手里，人没了。他让你把那半页空着，一个字也别添。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          ensure(s).wu += 1;
          mark(s, 'a2e2_copy_for_moneyb');
          log(s, 'deed', '抄药经时你问掌柜缺的半页，他让你空着。');
        },
      },
      {
        t: '嫌钱少，不接',
        res: '他另找了个抄手，抄得比你快。交本子那天，你在门口看见他数钱。',
        fx: (s) => {
          ensure(s).karma += 1;
          mark(s, 'a2e2_copy_for_moneyc');
          log(s, 'omen', '书铺请人抄药经，你嫌钱少没接。');
        },
      },
    ],
  },
  {
    id: 'a2e2_old_map',
    once: true,
    scenes: ['library'],
    kicker: '游历 · 旧图',
    ageMin: 22,
    ageMax: 50,
    title: '改过的地名',
    body: '旧书里夹着一张舆图，纸色发黄，地名用小楷标着。有一处的字被刮过又重写，墨比别处新，写的是一个你没听过的名字。',
    opts: [
      {
        t: '照着图走一趟（−1 年）',
        res: '走了两天，图上那条河已经干了，河床上有人烧过火。地名还是没人认得。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 2;
          mark(s, 'a2e2_old_map');
          log(s, 'deed', '你照着旧图上的地名走了一趟，那条河已经干了。');
        },
      },
      {
        t: '把图交给管阁的（−1 年）',
        res: '他看了很久，说这图不该在书里。收走时他问你在哪本书夹着的。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          mark(s, 'a2e2_old_mapb');
          log(s, 'deed', '你把旧书里夹的舆图交给了管阁的。');
        },
      },
      {
        t: '抄一份，原图放回（−1 年）',
        res: '抄到那个改过的地名时，笔停了很久。你还是照着新的写了下来。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2e2_old_mapc');
          log(s, 'deed', '你抄了一份旧图，原图放回了书里。');
        },
      },
    ],
  },
  {
    id: 'a2e2_page_torn',
    once: true,
    scenes: ['library'],
    kicker: '三途 · 缺页',
    ageMin: 20,
    ageMax: 46,
    title: '少了一页',
    body: '经书少了一页，撕口是新的。管阁的把书摊在桌上问你，昨天最后一个走的是不是你。窗外有人在扫落叶，扫得很慢。',
    opts: [
      {
        t: '当场认了（−1 年）',
        res: '罚抄一部经，抄了两个月。撕下来的那页，他始终没问你要。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 3);
          bond(s, 'elder_03', 1);
          mark(s, 'a2e2_page_torn');
          log(s, 'deed', '经书少了一页，你当场认了，罚抄两个月。');
        },
      },
      {
        t: '说不是我撕的',
        res: '他把书收回去，说那这书就先封着。那部经此后半年没人借。',
        fx: (s) => {
          gainMerit(s, 1);
          mark(s, 'a2e2_page_tornb');
          log(s, 'omen', '经书少了一页，你说不是自己撕的。');
        },
      },
      {
        t: '帮他查借书簿（−1 年）',
        res: '你翻了半年的借书簿，翻到一个名字，那个名字已经三年没上山了。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 4);
          mark(s, 'a2e2_page_tornc');
          log(s, 'deed', '经书少了一页，你翻了半年借书簿，找出一个三年前的名字。');
        },
      },
    ],
  },
  {
    id: 'a2e2_fu_warranty',
    once: true,
    scenes: ['library'],
    kicker: '三途 · 符',
    ageMin: 22,
    ageMax: 50,
    title: '符保三年',
    body: '卖符的人说他的符保三年，三年内失效可以换。你手上那张是四年前买的，边角已经发黑。他认得自己的手笔。摊上压着一块青石，石面磨得发亮，旁边还有几张去年剩下的旧符，边角卷了。他把那张发黑的符接过去，对着光翻来覆去看了两遍。',
    opts: [
      {
        t: '要他换一张（灵石 +2）',
        res: '他换了，还多给半张，说这半张没画完，你留着当引子。',
        fx: (s) => {
          addLingshi(s, 2);
          gainMerit(s, 2);
          mark(s, 'a2e2_fu_warranty');
          log(s, 'deed', '四年前的旧符发黑了，卖符的人换了一张给你。');
        },
      },
      {
        t: '不换，请他看看为什么黑',
        res: '他对着光看了半晌，说这符不是失效，是替你挡过一回。他没收钱。',
        fx: (s) => {
          ensure(s).wu += 1;
          gainMerit(s, 3);
          bond(s, 'fu', 1);
          mark(s, 'a2e2_fu_warrantyb');
          log(s, 'deed', '旧符发黑，卖符的人说它是替你挡过一回。');
        },
      },
      {
        t: '问他保三年怎么算（−1 年）',
        res: '他说从画成那天算，不管在谁手里。你算了一下，那张符画成的时间比你进山还早。为了这句话，你陪他守了半年摊。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          bond(s, 'fu', -1);
          mark(s, 'a2e2_fu_warrantyc');
          log(s, 'omen', '你问卖符的人保三年怎么算，他说从画成那天算。');
        },
      },
    ],
  },
  {
    id: 'a2e2_wall_formula',
    once: true,
    scenes: ['library'],
    kicker: '三途 · 口诀',
    ageMin: 20,
    ageMax: 44,
    title: '墙上写的',
    body: '藏经阁后墙有人用炭写了半段口诀，字迹潦草，最后两个字被雨冲淡了。管事的说这墙要刷，明日就刷。',
    opts: [
      {
        t: '连夜抄下来（−1 年）',
        res: '你抄到最后一个字，怎么认都不对。第二天墙刷了，那半段只剩你纸上这一份。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 2;
          gainMerit(s, 2);
          mark(s, 'a2e2_wall_formula');
          log(s, 'deed', '墙上的半段口诀要被刷掉，你连夜抄了下来。');
        },
      },
      {
        t: '告诉管事的谁写的',
        res: '他顺着字迹找到人，是个外门的老弟子。那人被罚了三个月，见你就低头。',
        fx: (s) => {
          gainMerit(s, 4);
          ensure(s).karma += 1;
          mark(s, 'a2e2_wall_formulab');
          log(s, 'omen', '你把墙上写口诀的人告诉了管事的。');
        },
      },
      {
        t: '不管，看着它被刷',
        res: '刷墙的人兑了石灰，两下就盖住了。白墙上什么都没留下。',
        fx: (s) => {
          gainMerit(s, 1);
          mark(s, 'a2e2_wall_formulac');
          log(s, 'omen', '墙上的半段口诀被刷掉了，你没管。');
        },
      },
    ],
  },
  {
    id: 'a2e2_brew_for_other',
    once: true,
    scenes: ['alchemy'],
    kicker: '三途 · 代炼',
    ageMin: 24,
    ageMax: 55,
    title: '代炼一炉',
    body: '有人在丹房门口等你，抱着一包药材，说要代炼一炉，成色不论，只要能成。他给的药材里有三味是陈的，闻着发闷。',
    opts: [
      {
        t: '接，照他的料炼（灵石 +4）',
        res: '成了六颗，颜色发灰。他数了数，收进怀里，说够了，够了。',
        fx: (s) => {
          addLingshi(s, 4);
          gainMerit(s, 2);
          mark(s, 'a2e2_brew_for_other');
          log(s, 'deed', '你替人代炼了一炉丹，六颗，颜色发灰。');
        },
      },
      {
        t: '换掉三味陈药（灵石 −2）',
        res: '换了新药，多花两块灵石，成了九颗，颗颗是亮的。他捧着看了半天。',
        fx: (s) => {
          spendLingshi(s, 2);
          gainMerit(s, 6);
          mark(s, 'a2e2_brew_for_otherb');
          log(s, 'deed', '代炼时你把三味陈药换成了新的，成丹九颗。');
        },
      },
      {
        t: '不接，让他去找丹房',
        res: '他站着没动，说丹房的价他出不起。最后还是抱着药走了。',
        fx: (s) => {
          gainMerit(s, 1);
          mark(s, 'a2e2_brew_for_otherc');
          log(s, 'omen', '有人来求代炼，你说去找丹房，他抱着药走了。');
        },
      },
    ],
  },
  {
    id: 'a2e2_test_pill',
    once: true,
    scenes: ['alchemy'],
    kicker: '三途 · 验丹',
    ageMin: 24,
    ageMax: 52,
    title: '谁来试',
    body: '丹市的规矩，卖丹前要有人试。这炉丹是新方子，摊主问了一圈，没人应。他转头看你，说山上下来的人底子厚。',
    opts: [
      {
        t: '试一颗（−1 年）',
        res: '半个时辰后胃里发烫，出了一身汗。丹是真的，药性比标的猛一半。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          addLingshi(s, 3);
          mark(s, 'a2e2_test_pill');
          log(s, 'deed', '你替丹市试了一颗新方子的丹，药性比标的猛。');
        },
      },
      {
        t: '让他先说自己试过没有',
        res: '他说试过，只试了半颗。周围的人笑了一声，散了。',
        fx: (s) => {
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2e2_test_pillb');
          log(s, 'deed', '丹市让人试丹，你反问摊主自己试过没有。');
        },
      },
      {
        t: '买一颗回去验（灵石 −3）',
        res: '回去切了一半给兔子，兔子没事，睡了一整天。你把另一半收进匣子。',
        fx: (s) => {
          spendLingshi(s, 3);
          ensure(s).wu += 1;
          mark(s, 'a2e2_test_pillc');
          log(s, 'deed', '你没当场试丹，花灵石买了一颗回去验。');
        },
      },
    ],
  },
  {
    id: 'a2e2_dan_market',
    once: true,
    scenes: ['alchemy'],
    kicker: '三途 · 丹市',
    ageMin: 22,
    ageMax: 50,
    title: '隔壁便宜两块',
    body: '同一炉出的丹，你这摊标六块，隔壁摊标四块。有人在你摊前站了一会儿，往隔壁去了。你看见隔壁那人的丹匣底下垫着草。',
    opts: [
      {
        t: '降价到四块（灵石 +2）',
        res: '卖出两颗，隔壁降到三块。收摊时你们谁也没看谁。',
        fx: (s) => {
          addLingshi(s, 2);
          gainMerit(s, 1);
          mark(s, 'a2e2_dan_market');
          log(s, 'deed', '丹市压价，你把丹降到四块，卖了两颗。');
        },
      },
      {
        t: '当着人打开隔壁的匣',
        res: '底下垫的草是湿的，丹受了潮。买的人散了，隔壁收摊走得很早。',
        fx: (s) => {
          ensure(s).karma += 1;
          gainMerit(s, 2);
          mark(s, 'a2e2_dan_marketb');
          log(s, 'omen', '丹市上你打开隔壁摊的丹匣，里头垫着湿草。');
        },
      },
      {
        t: '不降，写明成色',
        res: '你在牌子上添了两行：几成火候，几日内的。有人看完，还是买了隔壁的。',
        fx: (s) => {
          gainMerit(s, 3);
          ensure(s).wu += 1;
          mark(s, 'a2e2_dan_marketc');
          log(s, 'deed', '丹市压价，你不降，只在牌子上写明成色。');
        },
      },
    ],
  },
  {
    id: 'a2e2_borrow_furnace',
    once: true,
    scenes: ['alchemy'],
    kicker: '三途 · 借炉',
    ageMin: 24,
    ageMax: 55,
    title: '炉子排到明年',
    body: '丹房的炉子要排队，排到你得明年开春。有人在廊下低声说，加两块灵石能往前挪三个月。他说话时眼睛看着地。',
    opts: [
      {
        t: '加钱往前挪（灵石 −3）',
        res: '炉子下月就能用。排在你前头那几个人，见了你没说话。',
        fx: (s) => {
          spendLingshi(s, 3);
          gainMerit(s, 1);
          ensure(s).karma += 1;
          mark(s, 'a2e2_borrow_furnace');
          log(s, 'deed', '借炉排队，你加了三块灵石往前挪了三个月。');
        },
      },
      {
        t: '老实排到明年（−1 年）',
        res: '等的那一年，你把方子改了四遍。开春第一炉，成了七颗。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 4);
          mark(s, 'a2e2_borrow_furnaceb');
          log(s, 'deed', '借炉你没加钱，老老实实排到了明年开春。');
        },
      },
      {
        t: '把这事告诉执事',
        res: '陈执事听完，让那人把收的灵石退回来。廊下此后没人再说这种话。',
        fx: (s) => {
          gainMerit(s, 5);
          bond(s, 'chen', 1);
          mark(s, 'a2e2_borrow_furnacec');
          log(s, 'deed', '有人收灵石插队借炉，你把这事告诉了陈执事。');
        },
      },
    ],
  },
  {
    id: 'a2e2_bad_pill',
    once: true,
    scenes: ['alchemy'],
    kicker: '三途 · 吃坏了',
    ageMin: 24,
    ageMax: 52,
    title: '门口躺着的人',
    body: '丹房门外躺着个人，捂着肚子，说吃了这儿的丹。他手里还攥着半颗，断面发青。看丹的人围了一圈，没人上前。',
    opts: [
      {
        t: '先扶进药房（−1 年）',
        res: '药房灌了两碗苦汤，他吐了半夜。第二天他走了，没说谢，也没说要赔。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 7);
          mark(s, 'a2e2_bad_pill');
          log(s, 'deed', '丹房门外有人吃坏了，你把他扶进了药房。');
        },
      },
      {
        t: '拿半颗丹去验',
        res: '验出来掺了三成的灰。你把结果交给执事，那一批丹当天就收了回去。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 6);
          bond(s, 'chen', 1);
          mark(s, 'a2e2_bad_pillb');
          log(s, 'deed', '丹房门外有人吃坏了，你拿半颗丹去验，验出掺灰。');
        },
      },
      {
        t: '说不是这儿买的',
        res: '他抬头看了你一会儿，攥着半颗丹爬起来，自己走了。',
        fx: (s) => {
          ensure(s).karma += 1;
          mark(s, 'a2e2_bad_pillc');
          log(s, 'omen', '丹房门外有人吃坏了，你说不是这儿买的。');
        },
      },
    ],
  },
  {
    id: 'a2e2_sell_sword',
    once: true,
    scenes: ['sword'],
    kicker: '江湖 · 卖剑',
    ageMin: 24,
    ageMax: 55,
    title: '祖传的剑',
    body: '剑冢外来个剑客，要卖祖传的剑。剑鞘裂了，剑身有一道细纹。他说这剑他爹用过，他没用过。价钱随你给。',
    opts: [
      {
        t: '按市价收（灵石 −4）',
        res: '他把剑递过来，手在鞘上摸了一下才松。走的时候没回头。',
        fx: (s) => {
          spendLingshi(s, 4);
          ensure(s).wu += 1;
          bond(s, 'w_08', 1);
          mark(s, 'a2e2_sell_sword');
          log(s, 'deed', '你按市价收了剑客祖传的剑，剑身有一道细纹。');
        },
      },
      {
        t: '劝他别卖',
        res: '他把剑抱回去，说要再想想。第二年在另一个镇子，你又看见他在卖剑。',
        fx: (s) => {
          gainMerit(s, 3);
          mark(s, 'a2e2_sell_swordb');
          log(s, 'deed', '剑客要卖祖传的剑，你劝他别卖。');
        },
      },
      {
        t: '只买剑鞘（灵石 −2）',
        res: '他愣了一下，把鞘解下来给你，剑抱在怀里走了。鞘里倒出一小撮铁锈。',
        fx: (s) => {
          spendLingshi(s, 2);
          gainMerit(s, 1);
          mark(s, 'a2e2_sell_swordc');
          log(s, 'deed', '剑客卖剑，你只买下了那只裂了的剑鞘。');
        },
      },
    ],
  },
  {
    id: 'a2e2_repair_chip',
    once: true,
    scenes: ['sword'],
    kicker: '江湖 · 修口',
    ageMin: 22,
    ageMax: 52,
    title: '磨掉一指',
    body: '剑刃缺了个口，修的话要磨掉一指宽，剑就窄了。铁匠说不修也能用，就是劈砍的时候会偏。他把剑放在砧上等你说话。',
    opts: [
      {
        t: '磨（灵石 −3）',
        res: '磨了半个时辰，剑窄了一线。你挥了两下，比原来轻。',
        fx: (s) => {
          spendLingshi(s, 3);
          ensure(s).wu += 1;
          gainMerit(s, 3);
          mark(s, 'a2e2_repair_chip');
          log(s, 'deed', '剑刃缺口，你让铁匠磨掉一指宽修好了。');
        },
      },
      {
        t: '不磨，凑合使（−1 年）',
        res: '你练了一年才习惯那点偏。有回劈柴，偏了半寸，砍在石头上。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          mark(s, 'a2e2_repair_chipb');
          log(s, 'deed', '剑刃有缺口，你没修，练了一年才习惯那点偏。');
        },
      },
      {
        t: '问他这口怎么缺的',
        res: '他说是跟人换的剑，原来那人的事他不肯讲。说完把剑推回给你。',
        fx: (s) => {
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2e2_repair_chipc');
          log(s, 'deed', '你问铁匠剑上的缺口怎么来的，他不肯讲。');
        },
      },
    ],
  },
  {
    id: 'a2e2_challenge',
    once: true,
    scenes: ['sword'],
    kicker: '江湖 · 帖子',
    ageMin: 24,
    ageMax: 55,
    title: '一张帖子',
    body: '门口有人递帖子，说要与你比一场，输的给对方一件东西。帖子上的字很硬，落款是个没听过的名字，附了一句：三日后，剑冢外。',
    opts: [
      {
        t: '应下（−1 年）',
        res: '三日后他来了，过了二十招。他收剑说够了，什么也没要，走了。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 2;
          gainMerit(s, 3);
          mark(s, 'a2e2_challenge');
          log(s, 'deed', '有人递帖子要与你比剑，你应下了，过了二十招。');
        },
      },
      {
        t: '回帖说不比',
        res: '帖子退了回去。此后半年，山道上有人见了你就绕。',
        fx: (s) => {
          gainMerit(s, 1);
          bond(s, 'baitang', -1);
          mark(s, 'a2e2_challengeb');
          log(s, 'omen', '有人递帖子要与你比剑，你回帖说不比。');
        },
      },
      {
        t: '先去打听这个人（−1 年）',
        res: '打听了三天，只打听到他左手使剑，前年输过一场，输的那场对手没下山。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 4);
          mark(s, 'a2e2_challengec');
          log(s, 'deed', '有人递帖子比剑，你先去打听了三天。');
        },
      },
    ],
  },
  {
    id: 'a2e2_tassel',
    once: true,
    scenes: ['sword'],
    kicker: '江湖 · 剑穗',
    ageMin: 26,
    ageMax: 58,
    title: '来讨剑穗',
    body: '一个妇人在剑冢外等了半天，说要讨回她儿子的剑穗。那柄剑三年前留在这儿，剑穗是红的，穗头打了个结。',
    opts: [
      {
        t: '进去找（−1 年）',
        res: '剑在第三排，穗子褪成粉的。你解下来给她，她捏着那个结没解。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 6);
          bond(s, 'nvzi', 1);
          mark(s, 'a2e2_tassel');
          log(s, 'deed', '一个妇人来讨儿子的剑穗，你进剑冢替她找了出来。');
        },
      },
      {
        t: '说剑冢的东西不能动',
        res: '她点头，说不懂规矩。走前在门口站了一会儿，往里头望。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2e2_tasselb');
          log(s, 'omen', '一个妇人来讨剑穗，你说剑冢的东西不能动。');
        },
      },
      {
        t: '去问守剑人',
        res: '守剑人进去，出来时手里是穗子。她把穗子放在妇人手里，说了句什么，你没听清。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 5);
          bond(s, 'nvzi', 1);
          mark(s, 'a2e2_tasselc');
          log(s, 'deed', '一个妇人来讨剑穗，你去问了守剑人，她替人取了出来。');
        },
      },
    ],
  },
  {
    id: 'a2e2_two_swords',
    once: true,
    scenes: ['sword'],
    kicker: '江湖 · 双剑',
    ageMin: 26,
    ageMax: 56,
    title: '一模一样的剑',
    body: '剑市上有人在卖一柄剑，跟你腰间那柄一模一样，连剑格上的缺口都在同一边。卖主说这是铁匠打的第二柄。',
    opts: [
      {
        t: '买下来（灵石 −4）',
        res: '两柄剑放一起，重量也一样。你试着同时提起来，手腕一沉。',
        fx: (s) => {
          spendLingshi(s, 4);
          ensure(s).wu += 1;
          mark(s, 'a2e2_two_swords');
          log(s, 'deed', '剑市上有一柄跟你腰间一模一样的剑，你买了下来。');
        },
      },
      {
        t: '去问铁匠',
        res: '铁匠说打了三柄，第三柄没出手就被人退了回来，退的时候刃上有血。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 3);
          mark(s, 'a2e2_two_swordsb');
          log(s, 'deed', '剑市上有柄一样的剑，你去问了铁匠，他说打了三柄。');
        },
      },
      {
        t: '不买，走开',
        res: '走出半条街，你回头看了一眼。那柄剑还立在那儿，鞘口朝你。',
        fx: (s) => {
          gainMerit(s, 1);
          mark(s, 'a2e2_two_swordsc');
          log(s, 'omen', '剑市上有一柄跟你腰间一模一样的剑，你没买。');
        },
      },
    ],
  },
  {
    id: 'a2e2_dark_gift',
    once: true,
    scenes: ['realm'],
    kicker: '魔道 · 递物',
    ageMin: 26,
    ageMax: 58,
    title: '她给你一样东西',
    body: '魔道女子在洞府外等你，掌心托着一枚黑色的丸，说有它，闭关一年抵三年。她说完就不说话了，等着你伸手。黑丸表面有一道细缝，凑近能闻见一股腥气，她的指甲修得很短，指腹有薄茧。洞口的石壁上刻着半行字，被青苔盖住了。',
    opts: [
      {
        t: '收下，用了（−1 年）',
        res: '闭关三个月，出关时头发白了一片。修为确实上去了，手背上的青筋黑了一条。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 2;
          ensure(s).karma += 1;
          bond(s, 'w_07', 1);
          mark(s, 'a2e2_dark_gift');
          log(s, 'deed', '你收下魔道女子的黑丸，闭关三个月，头发白了一片。');
        },
      },
      {
        t: '收下，不用',
        res: '你把丸收进匣底。她看着匣子合上，说你会用的。',
        fx: (s) => {
          ensure(s).wu += 1;
          ensure(s).karma += 1;
          bond(s, 'w_07', 1);
          mark(s, 'a2e2_dark_giftb');
          log(s, 'omen', '魔道女子给你一枚黑丸，你收下了，没用。');
        },
      },
      {
        t: '追问这丸是什么（−1 年）',
        res: '她说你不想知道。你还是问了第二遍。她笑了一下，把丸收回袖子里，此后再没来过。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 2;
          bond(s, 'w_07', -1);
          mark(s, 'a2e2_dark_giftc');
          log(s, 'deed', '你追问魔道女子的黑丸是什么做的，她把丸收了回去。');
        },
      },
    ],
  },
  {
    id: 'a2e2_blood_price',
    once: true,
    scenes: ['realm'],
    kicker: '魔道 · 换气',
    ageMin: 28,
    ageMax: 60,
    title: '一口真气',
    body: '有人能替你续一口真气，代价是你自己的血，一盅。他说这不伤根本，歇半年就回来了。他袖口有一圈旧的褐。他袖口那一圈褐洗不掉，手指却很稳，指甲修得整整齐齐。<details class="bio-fold"><summary style="min-height:0;padding:7px 10px">细看</summary><div class="bf-body">屋角的药炉上坐着半锅水，水里飘着几片发黑的东西，气味发涩。桌角放着一只白瓷盅，盅底画着一圈红线。他的袖口挽到小臂，手腕上缠着一道旧布条。屋角那口药炉的炉沿结着厚厚一圈黑垢，火苗贴着小锅底，锅里偶尔冒一个泡。他从柜里取出一沓干净纱布，在桌边摆齐，又拿小秤称了一撮药粉，倒进碗里。门外有人走过，草鞋声在门槛外停了一下，又走了。他卷起袖子时，你看见他小臂上还有几道旧针眼，颜色发青，排得很密。他把瓷盅推过来，指尖在盅沿上停住，等你伸手。</div></details>',
    opts: [
      {
        t: '割一盅（−1 年）',
        res: '血放出来是暗的。真气进来那一下，你眼前发黑，扶着墙站了很久。他递过来一块干布，布上有一股药味。他拿纸捻子把瓷盅口擦了擦，顺手将手上的血抹在围裙上。真气在胸口转了两圈，你扶着门框吐出一口酸水。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 2;
          ensure(s).karma += 1;
          mark(s, 'a2e2_blood_price');
          log(s, 'deed', '你割了一盅血换一口真气。');
        },
      },
      {
        t: '不做，走开',
        res: '他在后面说，下次就不是这个价了。你没回头。门帘落下去，屋里传来瓷盅磕桌的响声。门帘外的院里有只鸡在啄地上的药渣，见人出来就跑了。你走出巷口，听见屋里瓷盅又碰了一下桌面。',
        fx: (s) => {
          gainMerit(s, 3);
          mark(s, 'a2e2_blood_priceb');
          log(s, 'deed', '有人要用血换真气，你拒绝了。');
        },
      },
      {
        t: '问他给谁换过',
        res: '他报了两个名字，一个你认得，去年死在渡劫台上。他把盅里的水泼进炉子，腾起一股白汽。他报完名字，拿火钳把炉里的炭拨开，露出底下一块冷了的铁片。他把铁片夹出来丢进水盆，腾起一小股白汽。',
        fx: (s) => {
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2e2_blood_pricec');
          log(s, 'deed', '你问换真气的人给谁换过，他报了一个死在台上的名字。');
        },
      },
    ],
  },
  {
    id: 'a2e2_old_magic',
    once: true,
    scenes: ['realm'],
    kicker: '魔道 · 残卷',
    ageMin: 26,
    ageMax: 58,
    title: '残卷后半',
    body: '残卷只有前半，后半讲了什么没人知道。有人说后半要用人血引，有人说后半根本不存在。纸边上有一道指印，很深。残卷的纸色发黄，折痕处已经裂开，指印压着的那一行字比别处深。<details class="bio-fold"><summary style="min-height:0;padding:7px 10px">细看</summary><div class="bf-body">风把页角掀起来，你伸手按住，掌心沾了一层旧灰。包残卷的布是块旧蓝布，四角磨得起了毛，打开后落出一层纸灰。纸上的字是抄的，几处墨色深浅不一，分了几回添。你翻到最后一页，页脚画着一个不完整的符号，笔画断在中间。屋里没点灯，窗外的光照在纸面上，能看见纸纤维里的细纹。残卷边角被虫蛀了两个小洞，洞旁的墨字只剩一半，你用指头按了按，纸屑落了一手。</div></details>',
    opts: [
      {
        t: '照前半练（−1 年）',
        res: '练到第三层，夜里睡觉手指会自己动。你把手压在被子底下，还是动。你练到夜里，手指在炕席上划来划去，把席子磨出一道印。第二天手指发麻，端碗时碗沿碰着牙响了一声。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 2;
          ensure(s).karma += 1;
          mark(s, 'a2e2_old_magic');
          log(s, 'deed', '你照着魔道残卷的前半练，练到第三层，夜里手指会自己动。');
        },
      },
      {
        t: '把残卷烧了',
        res: '纸烧得很快，火是绿的。烧完你把灰扫进沟里，手上有一点腥。灰扫进沟里后，那截纸角还卷着，你用脚踩了一下。风一吹，沟里的黑灰又翻上来，沾在鞋帮上。',
        fx: (s) => {
          gainMerit(s, 5);
          mark(s, 'a2e2_old_magicb');
          log(s, 'deed', '你把一卷魔道残卷烧了，火烧起来是绿的。');
        },
      },
      {
        t: '去找后半（−1 年）',
        res: '找了半年，找到一个说见过的老人。他比划了半天，说后半是空的。老人住在一间漏雨的土屋里，桌上摊着几张一样的残纸。他说后半卷见过的人都没回来，说完把灯芯拨短了。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 3);
          mark(s, 'a2e2_old_magicc');
          log(s, 'deed', '你去找魔道残卷的后半，找到一个说见过的老人。');
        },
      },
    ],
  },
  {
    id: 'a2e2_door_bolt',
    once: true,
    scenes: ['realm'],
    kicker: '魔道 · 门栓',
    ageMin: 28,
    ageMax: 60,
    title: '门栓压着',
    body: '半夜有人敲门，敲得很轻，三下停一下。门缝底下渗进来一点湿。你把门栓压住，听见外面的人靠着门坐下了。门板下沿缝里透进一线冷风，外面的人换了个坐姿，衣角擦着门槛，沙沙响了两下。你把掌心按在门栓上，木头被夜露浸得发潮。',
    opts: [
      {
        t: '开门（−1 年）',
        res: '是个受了伤的人，肩上一片黑。他进来只说了一句：天亮我就走。天亮时他真走了。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 6);
          ensure(s).karma += 1;
          mark(s, 'a2e2_door_bolt');
          log(s, 'deed', '半夜有人敲门，你开了门，让一个受伤的人躲到天亮。');
        },
      },
      {
        t: '压着门栓不动',
        res: '他在门外坐到天亮。你听见他站起来，走了。门缝底下的湿印有半尺长。',
        fx: (s) => {
          ensure(s).karma += 1;
          mark(s, 'a2e2_door_boltb');
          log(s, 'omen', '半夜有人敲门，你压着门栓没有开。');
        },
      },
      {
        t: '从窗缝看是谁',
        res: '看不清脸，只看见一只手按在门上，手背有一道旧疤。天亮后门外没有人。',
        fx: (s) => {
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2e2_door_boltc');
          log(s, 'omen', '半夜有人敲门，你从窗缝看，只看见一只带疤的手。');
        },
      },
    ],
  },
  {
    id: 'a2e2_array_lend',
    once: true,
    scenes: ['realm'],
    kicker: '三途 · 阵盘',
    ageMin: 26,
    ageMax: 58,
    title: '借个阵盘',
    body: '布一阵要阵盘。阵盘在别人手里，一副三块灵石，借三天。他说阵盘是他师父留下的，缺了一角，缺的那角不影响用。阵盘缺角的地方被人用铜片补过，铜片上有很深的划痕，盘底还压着一圈旧灰。<details class="bio-fold"><summary style="min-height:0;padding:7px 10px">细看</summary><div class="bf-body">他把阵盘翻过来，指节敲了敲那道补缝。他把阵盘从木匣里取出来，匣底垫着碎布，布上落着阵盘的铜屑。阵盘背面刻着几道旧纹，纹路里填着陈年的香灰。他说师父留下时还有一本册子，后来被雨淋烂了，只剩两页，塞在灶台当引火纸用掉了。屋外的檐下挂着一串干豆荚，风吹过沙沙响。他拿手指在阵盘边缘量了量，说借三天要押一样东西，怕你不还。</div></details>',
    opts: [
      {
        t: '借三天（灵石 −3）',
        res: '阵布起来了，缺角那边漏风。第三天阵散时，盘上多了一道裂纹。第三天收阵时，你拿指头沿裂纹摸了一圈，铜片上粘了灰。他拿指头在裂纹上按了按，说这道缝不是原先那道。',
        fx: (s) => {
          spendLingshi(s, 3);
          ensure(s).wu += 1;
          gainMerit(s, 3);
          mark(s, 'a2e2_array_lend');
          log(s, 'deed', '你借了三天的阵盘，布阵时缺角那边漏风。');
        },
      },
      {
        t: '问缺的那角怎么没的',
        res: '他说当年他师父布阵挡雷，阵盘崩了一角，人没回来。他把盘收了起来。他拿指头在补缝上划了一下，铜片上的旧划痕里嵌着黑泥。他把盘收进木匣，匣盖合上时磕了一下，没再打开。',
        fx: (s) => {
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2e2_array_lendb');
          log(s, 'deed', '你问阵盘缺的角怎么没的，他说是他师父挡雷崩的。');
        },
      },
      {
        t: '自己拿石头摆（−1 年）',
        res: '摆了七天，阵没成。石头倒是摆出一圈，看着很像样。七天里下了两场雨，石头上的记号被冲掉一半，你又重摆。摆到第七天夜里，石缝里钻出一只蝎子，你拿棍挑走了。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          mark(s, 'a2e2_array_lendc');
          log(s, 'deed', '没有阵盘，你拿石头摆了七天阵，没成。');
        },
      },
    ],
  },
  {
    id: 'a2e2_yao_name',
    once: true,
    scenes: ['forest'],
    kicker: '江湖 · 妖',
    ageMin: 20,
    ageMax: 50,
    title: '他问你叫什么',
    body: '妖修少年在林子里拦住你，问你叫什么名字。他说不是要害你，只是想知道。他脚边有一圈草，长得比别处矮。少年的衣角缝着几片叶子，鞋上沾着湿泥，他说话时气从嘴里出来，在冷风里散开。他脚边那圈矮草被踩出一个缺口，缺口正对着你。',
    opts: [
      {
        t: '告诉他',
        res: '他念了两遍，念得不准。念完他退开半步，让你过。',
        fx: (s) => {
          ensure(s).wu += 1;
          ensure(s).karma += 1;
          bond(s, 'w_11', 1);
          mark(s, 'a2e2_yao_name');
          log(s, 'deed', '妖修少年问你名字，你告诉了他。');
        },
      },
      {
        t: '说个假名（−1 年）',
        res: '他念了两遍，笑了一下，说这个名字不是你的。他还是让开了路。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          mark(s, 'a2e2_yao_nameb');
          log(s, 'omen', '妖修少年问你名字，你说了个假的。');
        },
      },
      {
        t: '反问他叫什么',
        res: '他愣了很久，说他还没有名字，等有人给他起。说完蹲下去，把脚边的草拔了。',
        fx: (s) => {
          ensure(s).wu += 1;
          gainMerit(s, 2);
          bond(s, 'w_11', 1);
          mark(s, 'a2e2_yao_namec');
          log(s, 'deed', '妖修少年问你名字，你反问他叫什么。');
        },
      },
    ],
  },
  {
    id: 'a2e2_hunter_trap',
    once: true,
    scenes: ['forest'],
    kicker: '江湖 · 猎户',
    ageMin: 20,
    ageMax: 48,
    title: '套住的东西',
    body: '猎户的套子套住了一只白毛的东西，叫不出名。猎户说这只能卖好价，够他过一冬。那东西看着你，眼睛是竖的。猎户的靴子裂了口，腰间的布袋里露出半截麻绳和两块干饼，他把手按在套子边上。那白毛的东西后腿绷着，喉咙里滚出一声很低的响。',
    opts: [
      {
        t: '拿灵石买下放走（灵石 −4）',
        res: '猎户收了钱，把套子解开。那东西跑出去三步，回头看了一次。',
        fx: (s) => {
          spendLingshi(s, 4);
          gainMerit(s, 6);
          mark(s, 'a2e2_hunter_trap');
          log(s, 'deed', '你拿四块灵石买下猎户套住的白毛，放走了。');
        },
      },
      {
        t: '帮他把套子收好',
        res: '他教你怎么下套。你学会之后，一次也没用过。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          ensure(s).karma += 1;
          mark(s, 'a2e2_hunter_trapb');
          log(s, 'omen', '你帮猎户收套子，他教了你怎么下套。');
        },
      },
      {
        t: '说我买下它（灵石 −2）',
        res: '他改了口价，两块灵石成交。你抱着它走了半里，它咬了你一口跑了。',
        fx: (s) => {
          spendLingshi(s, 2);
          gainMerit(s, 3);
          mark(s, 'a2e2_hunter_trapc');
          log(s, 'deed', '你花两块灵石从猎户手里买下套住的白毛，它咬了你一口跑了。');
        },
      },
    ],
  },
  {
    id: 'a2e2_fog_lamp',
    once: true,
    scenes: ['forest'],
    kicker: '江湖 · 雾灯',
    ageMin: 22,
    ageMax: 50,
    title: '雾里的灯',
    body: '雾里有一盏灯，走两步就远一截，停下它也停。老头们说这是引路的，也说是引去别处的。你的鞋已经湿透了。灯影在雾里一晃一晃，照不见提灯的人，只照见脚边一截被踩倒的草。你低头系紧鞋带，鞋帮里的水挤出来，顺着脚踝往下淌。',
    opts: [
      {
        t: '跟着灯走（−1 年）',
        res: '灯把你带到一处断崖，崖下有水声。灯灭了，你摸黑走了半宿才出来。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 2;
          mark(s, 'a2e2_fog_lamp');
          log(s, 'deed', '雾里有一盏灯，你跟着它走到一处断崖。');
        },
      },
      {
        t: '背对灯走',
        res: '走了半个时辰出了雾。回头时，灯还在原处，像没人动过。',
        fx: (s) => {
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2e2_fog_lampb');
          log(s, 'deed', '雾里有一盏灯，你背对着它走出了雾。');
        },
      },
      {
        t: '在原地等雾散',
        res: '雾散时天亮了，灯不见了，地上有一个烧过的纸团。',
        fx: (s) => {
          gainMerit(s, 3);
          mark(s, 'a2e2_fog_lampc');
          log(s, 'deed', '雾里有一盏灯，你在原地等雾散，地上有个烧过的纸团。');
        },
      },
    ],
  },
  {
    id: 'a2e2_caravan_lost',
    once: true,
    scenes: ['forest'],
    kicker: '江湖 · 商队',
    ageMin: 24,
    ageMax: 52,
    title: '走错了路',
    body: '商队在雾林里转了两天，货还在，水快没了。商队女子把图摊在膝上，图上这条路被水泡过，线已经糊了。她的嗓子是哑的。驮货的骡子垂着头，嘴角挂着白沫，地上的影子缩成一小团，没人说话。<details class="bio-fold"><summary style="min-height:0;padding:7px 10px">细看</summary><div class="bf-body">她从水囊里倒出最后一口，先润了润嘴唇，才递给旁边的人。林子里起了雾，几步外的树干就看不清了。骡子背上的货捆用油布盖着，绳结浸了水，勒得很紧。商队女子从怀里摸出一张皱了的单子，上头的字被汗浸透。后头有个伙计靠着车辕蹲着，手里攥着一把干粮渣，没往嘴里送。有人说听见水声，众人侧耳听了一会儿，只有树叶响。她脚边的泥地上放着一只空水囊，囊口朝下，倒不出一滴水。</div></details>',
    opts: [
      {
        t: '带他们出去（−1 年）',
        res: '走了大半天，出了林子。她要给你钱，你只拿了一囊水。出林子时她把自己那只水囊塞给你，囊口塞子用布缠过。她站在林子口，回头看了看雾，才把货捆的绳结紧了一遍。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 6);
          bond(s, 'w_13', 1);
          mark(s, 'a2e2_caravan_lost');
          log(s, 'deed', '你在雾林里把走错路的商队带了出去。');
        },
      },
      {
        t: '给他们指个方向就走',
        res: '你指了东南。三天后在镇上听说，有一队商人在林子里又转了两天。你指完方向，听见她低声把绳结重系了一道。过了几日，你在客栈门口看见那队骡子，货已经卸了，绳结换了新的。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2e2_caravan_lostb');
          log(s, 'deed', '雾林里商队走错路，你给他们指了个方向就走了。');
        },
      },
      {
        t: '换他们一囊水（灵石 −2）',
        res: '水是温的，有一股皮囊味。她数了两块灵石，眼睛一直看着林子深处。你掂了掂水囊，里头的水晃着响，囊外沿还沾着草籽。她数钱时手很稳，数完把囊口塞紧，转身往林子里走。',
        fx: (s) => {
          spendLingshi(s, 2);
          gainMerit(s, 1);
          mark(s, 'a2e2_caravan_lostc');
          log(s, 'omen', '雾林里商队缺水，你拿灵石换了一囊水。');
        },
      },
    ],
  },
  {
    id: 'a2e2_herb_buyer',
    once: true,
    scenes: ['forest'],
    kicker: '江湖 · 收药',
    ageMin: 22,
    ageMax: 50,
    title: '今年的药不值钱',
    body: '收药的人蹲在林子口，翻你的筐，说今年的药不值钱，一筐给两块灵石。你的筐里有七味，其中一味很难找。收药人的秤盘上沾着干了的泥，秤砣悬着，他用指甲抠了抠筐沿的土，没抬头。篓底那味药根上还带着湿土，叶子蔫了一角。',
    opts: [
      {
        t: '两块卖给他（灵石 +2）',
        res: '他把药倒进大筐，那味难找的也一起倒了进去。',
        fx: (s) => {
          addLingshi(s, 2);
          gainMerit(s, 1);
          mark(s, 'a2e2_herb_buyer');
          log(s, 'deed', '收药的人压价，你把一筐药两块灵石卖了。');
        },
      },
      {
        t: '把那一味挑出来（−1 年）',
        res: '挑出来之后他不肯要了。你带着那味药走了一天，在另一个镇子卖了五块。',
        fx: (s) => {
          spend(s, 1);
          addLingshi(s, 4);
          ensure(s).wu += 1;
          mark(s, 'a2e2_herb_buyerb');
          log(s, 'deed', '收药的人压价，你把最难找的那味挑出来另卖。');
        },
      },
      {
        t: '问他今年为什么便宜',
        res: '他说南边有人成片种，种出来的药卖得比采的便宜。说完把筐盖上了。',
        fx: (s) => {
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2e2_herb_buyerc');
          log(s, 'deed', '你问收药的人今年为什么便宜，他说南边有人成片种药。');
        },
      },
    ],
  },
  {
    id: 'a2e2_watch_trib',
    once: true,
    scenes: ['tribulation'],
    kicker: '生死 · 看雷',
    ageMin: 28,
    ageMax: 60,
    title: '台上有人',
    body: '台上的雷已经落了七道。第八道来的时候，那人跪下去，又撑起来。台下没有人说话，守台老人站在最前面，手里捏着一根绳。台边的石阶上坐着几个年轻弟子，有人别过脸，有人攥着衣角，没人挪步。老人手里的绳另一头垂到台下，绳结打得很粗，握处磨得发黑。',
    opts: [
      {
        t: '看到最后（−1 年）',
        res: '第九道之后台上安静了。老人上去，把人背下来。背下来的是活的。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 2;
          gainMerit(s, 3);
          bond(s, 'laozu', 1);
          mark(s, 'a2e2_watch_trib');
          log(s, 'deed', '你在台下看完了一场渡劫，第九道雷后人是活的。');
        },
      },
      {
        t: '背过身去',
        res: '雷声在背后一道一道落。你数到第九道，才转过身。',
        fx: (s) => {
          ensure(s).wu += 1;
          gainMerit(s, 1);
          mark(s, 'a2e2_watch_tribb');
          log(s, 'omen', '台上有人在渡劫，你背过身去，数到第九道才回头。');
        },
      },
      {
        t: '去替他备伤药（−1 年）',
        res: '药备好时雷已经落完。老人背着人下来，看了你手里的药，说了句：正好。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 6);
          bond(s, 'laozu', 1);
          mark(s, 'a2e2_watch_tribc');
          log(s, 'deed', '台上有人渡劫，你下台去替他备了伤药。');
        },
      },
    ],
  },
  {
    id: 'a2e2_thunder_wood',
    once: true,
    scenes: ['tribulation'],
    kicker: '生死 · 雷木',
    ageMin: 28,
    ageMax: 60,
    title: '烧黑的一截',
    body: '孤峰下有一截烧黑的木头，断口是新的，还带着焦味。老人说这是雷打过的树，收着能压邪，也能招雷。木皮裂开一层层，缝隙里嵌着灰白的粉末，靠近时脸上能感觉到一点麻。老人用脚尖碰了碰断口，鞋底沾了一层黑，他在地上蹭掉了。',
    opts: [
      {
        t: '收一截（−1 年）',
        res: '木头揣在包里，走路时碰着腰。那一年打雷，你总要多看两回天。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          mark(s, 'a2e2_thunder_wood');
          log(s, 'deed', '你在孤峰下收了一截雷打过的黑木。');
        },
      },
      {
        t: '不碰，绕开',
        res: '你绕了很远。老人说你做得对，他这六十年只收过一回，那回他差点没下来。',
        fx: (s) => {
          gainMerit(s, 4);
          bond(s, 'laozu', 1);
          mark(s, 'a2e2_thunder_woodb');
          log(s, 'deed', '孤峰下有一截雷打过的木头，你没碰。');
        },
      },
      {
        t: '把它埋了',
        res: '埋了半尺深，压上石头。老人看着你埋完，说这山上埋东西的人不多。',
        fx: (s) => {
          gainMerit(s, 5);
          mark(s, 'a2e2_thunder_woodc');
          log(s, 'deed', '你把孤峰下那截雷打过的黑木埋了。');
        },
      },
    ],
  },
  {
    id: 'a2e2_wait_list',
    once: true,
    scenes: ['tribulation'],
    kicker: '生死 · 排期',
    ageMin: 30,
    ageMax: 62,
    title: '往前挪一名',
    body: '上台要排期，名字写在木牌上。木牌挂在山壁，风一吹就响。有人半夜来挪牌子，把自己的往前挪了一名。山壁上的木牌用麻绳串着，绳结有新有旧，风一过，牌子磕在石头上响成一片。地上落着几截断绳头，有人刚解过又系上。石壁上用木炭写着一排名字，最上头那个被雨水冲淡了。你伸手摸了摸最前面那块牌子，木料还是新的，背面刻着个「迟」字。',
    opts: [
      {
        t: '把牌子挪回去（−1 年）',
        res: '第二天没人提这件事。原来那一名的位置，此后一直空着。山壁上的麻绳少了一股，被风刮得直响。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 5);
          bond(s, 'laozu', 1);
          mark(s, 'a2e2_wait_list');
          log(s, 'deed', '有人半夜挪了上台的牌子，你把它挪了回去。');
        },
      },
      {
        t: '不说，看着',
        res: '那人上台那天，你也在台下。雷落下来时，你想起那块牌子。台上的人没站稳，退了两步，木牌随后被摘了下来。',
        fx: (s) => {
          ensure(s).karma += 1;
          mark(s, 'a2e2_wait_listb');
          log(s, 'omen', '有人半夜挪了上台的牌子，你没说。');
        },
      },
      {
        t: '去问老人管不管（−1 年）',
        res: '老人说管不了，牌子是给活人看的。他把自己那块牌子摘了，揣进袖子里。老人走时踢了一脚地上的断绳头，没再回头。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 3);
          mark(s, 'a2e2_wait_listc');
          log(s, 'deed', '有人挪牌子，你去问守台老人管不管，他把自己那块摘了。');
        },
      },
    ],
  },
  {
    id: 'a2e2_last_words',
    once: true,
    scenes: ['tribulation'],
    kicker: '生死 · 带话',
    ageMin: 30,
    ageMax: 64,
    title: '替我带一句',
    body: '一个要上台的人托你带句话，说给山下的一个女人，只四个字：我没欠她。他把一块木牌交给你，牌上刻着一个镇子的名字。木牌边角磨得圆滑，绳孔里穿过一截旧线，牌面上除了镇名还刻着两道浅痕。他把牌递过来，指尖在牌面上按了一下，又收回去。',
    opts: [
      {
        t: '应下，送一趟（−1 年）',
        res: '你找到那个镇子，女人已经搬走了。木牌你带了回来，放在他上台的那级台阶上。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 7);
          mark(s, 'a2e2_last_words');
          log(s, 'deed', '你替要上台的人送了一句「我没欠她」，人已经搬走了。');
        },
      },
      {
        t: '问他为什么不自己说',
        res: '他说上台的人说的话，山下的人不爱听。他把木牌塞给你，转身走了。',
        fx: (s) => {
          ensure(s).wu += 1;
          gainMerit(s, 3);
          mark(s, 'a2e2_last_wordsb');
          log(s, 'deed', '要上台的人托你带话，你问他为什么不自己说。');
        },
      },
      {
        t: '不接',
        res: '他把木牌收回去，说也好。上台那天，他把木牌挂在台边的石头上。',
        fx: (s) => {
          gainMerit(s, 1);
          mark(s, 'a2e2_last_wordsc');
          log(s, 'omen', '有人托你带话下山，你没接。');
        },
      },
    ],
  },
  {
    id: 'a2e2_sweep_stage',
    once: true,
    scenes: ['tribulation'],
    kicker: '生死 · 扫台',
    ageMin: 26,
    ageMax: 58,
    title: '扫出台上的东西',
    body: '渡劫台要扫，扫出来的是灰、断簪、半枚铜钱，还有一小片指甲。老人说都倒到台下那口坑里，别留在台上。扫帚扫过石面，发出干涩的响，灰里混着几粒烧过的谷子，鞋底踩上去咯吱响。老人弯腰把那枚铜钱捡起来，在指腹上蹭了两下，又放回原处。',
    opts: [
      {
        t: '照他说的倒（−1 年）',
        res: '坑底积着一层，看不清多少年。倒完你把手在裤子上擦了擦。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 5);
          bond(s, 'laozu', 1);
          mark(s, 'a2e2_sweep_stage');
          log(s, 'deed', '你扫了渡劫台，把灰和旧物倒进台下的坑里。');
        },
      },
      {
        t: '留下那半枚铜钱',
        res: '铜钱磨得只剩半边字。你把它穿在腰上，走路时响。',
        fx: (s) => {
          ensure(s).wu += 1;
          ensure(s).karma += 1;
          mark(s, 'a2e2_sweep_stageb');
          log(s, 'omen', '扫渡劫台时，你留下了半枚旧铜钱。');
        },
      },
      {
        t: '问他坑里埋了多少人',
        res: '他说坑里的不是人，是人身上掉下来的东西。说完把扫帚接了过去。',
        fx: (s) => {
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2e2_sweep_stagec');
          log(s, 'deed', '你问守台老人坑里埋了多少人，他说埋的不是人。');
        },
      },
    ],
  },
];

