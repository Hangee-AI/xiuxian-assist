/* 灵墟 · 事件卡扩展包 5（协作者内容区：E-07 转折事件 · 24–36 岁 · 15 张，library/sword/alchemy/forest；lead 只做接线，勿动 data_act2.js / data_early.js / data_mid.js 等已有文件）
 *
 * 写法完全照搬 src/data_events_ext3.js 与 src/data_act2.js：在数组里写卡，字段只用既有字段：
 *   { id: 'a2e5_<slug>', once: true, scenes: ['gate'|'plaza'|'map'|'library'|'alchemy'|'sword'|'realm'|'forest'|'tribulation'], ageMin, ageMax, kicker: '第X幕 · 小标题', title, body, opts: [{ t, res, fx }] }
 * 硬性：每张卡必须有代价/取舍（spend(s,1) / 灵石 / 好感− / 业力+ / 失去机会）；数值克制（功德 <=8、悟 <=2、业力 ±1、灵石 ±2~4）；
 *   log kind 只用 deed/bond/evil/omen（life.KIND 里没有 grudge）；不新增 NPC/物品/系统字段；id 前缀 a2e5_，全库唯一。
 * 已由 src/life.js 并入 EVENTS 池，写入即生效。规范见 docs/COLLAB_BRIEF_FOR_ASSISTANT.md §7 与 docs/handoff/TASKS_WAVE3.md。
 * 自检：node --check src/data_events_ext5.js；node scripts/validate-content.mjs；node scripts/sim-events.mjs 40。
 */
import { ensure, spend, spendLingshi, gainMerit, addLingshi } from './life.js';

const log = (s, kind, text) => {
  const e = ensure(s);
  e.chronicle.push({ year: e.year, kind, text });
};
const mark = (s, k) => {
  ensure(s).story.flags[k] = ensure(s).year;
};

export const EVENTS_EXT5 = [
  {
    id: 'a2e5_lib_scribe_name',
    once: true,
    scenes: ['library'],
    kicker: '第二幕 · 署名',
    ageMin: 24,
    ageMax: 32,
    title: '抄本末页',
    body: '你替藏经阁抄完一本《引气浅解》，一共四十七页。交书那天，老执事翻到末页，那里留着三行空白，说抄书的人可以落名，也可以不落。落了名，往后这书里哪个字错了，都来找你；不落，柜上给两块灵石，算是买断。窗外有人在等这本书，鞋底在石阶上蹭了两下。',
    opts: [
      {
        t: '落名',
        res: '你写下名字，笔画比抄书时慢。老执事看了一眼，把书脊上的编号又描了一遍。',
        fx: (s) => {
          ensure(s).wu += 1;
          gainMerit(s, 4);
          mark(s, 'a2e5_lib_scribe_name');
          log(s, 'deed', '你在抄本末页落了自己的名字。');
        },
      },
      {
        t: '不落名，领两块灵石',
        res: '他把两块灵石推过来，用镇纸压住，怕滚。书装进函里，末页还是空的。',
        fx: (s) => {
          addLingshi(s, 2);
          mark(s, 'a2e5_lib_scribe_nameb');
          log(s, 'deed', '抄本末页空着，你领了两块灵石。');
        },
      },
      {
        t: '只写年份，不写名字',
        res: '你写了“廿三年抄”，没写姓。老执事没说什么，把笔收进匣里。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2e5_lib_scribe_namec');
          log(s, 'omen', '抄本末页只留了年份，没有姓名。');
        },
      },
    ],
  },
  {
    id: 'a2e5_lib_loan_tag',
    once: true,
    scenes: ['library'],
    kicker: '第二幕 · 借书牌',
    ageMin: 25,
    ageMax: 35,
    title: '牌上的字',
    body: '门内的木钉上挂借书牌，一块牌一个名字。你的那块背面多了一行墨字：《云笈七签》，三月初七借。你没借过这本书。牌上的字写得比你工整，墨还没干透。管牌的人正在里间烧水，铜壶盖被顶得响。',
    opts: [
      {
        t: '把牌交进去，让他查（−1 年）',
        res: '他翻出借书簿，指着一行说：那天你在后山。簿子合上，他说要去问几个人。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          mark(s, 'a2e5_lib_loan_tag');
          log(s, 'deed', '你把写着别人名字的借书牌交给了管牌人。');
        },
      },
      {
        t: '按书号自己去找人（−1 年）',
        res: '你在丹房后窗看见那本书，压在一个人的蒲团底下。他看见你，先把书往身后挪了半寸。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          mark(s, 'a2e5_lib_loan_tagb');
          log(s, 'omen', '你照着借书牌上的书号，在丹房后窗找到了那本书。');
        },
      },
      {
        t: '认下这本书，赔两块灵石',
        res: '你交了罚钱，牌背面重新刮干净。那本书后来还回来，扉页多了一道折痕。',
        fx: (s) => {
          spendLingshi(s, 2);
          gainMerit(s, 2);
          mark(s, 'a2e5_lib_loan_tagc');
          log(s, 'deed', '你认下了一本没借过的书，赔了两块灵石。');
        },
      },
    ],
  },
  {
    id: 'a2e5_sword_first_pick',
    once: true,
    scenes: ['sword'],
    kicker: '第二幕 · 开门',
    ageMin: 24,
    ageMax: 30,
    title: '三柄',
    body: '剑冢每旬开一次。轮到你时，架上只剩三柄：一柄轻，刃口薄得能看见光；一柄重，靠近护手的地方缺了一块；还有一柄没有鞘，斜插在最里头的土里。守冢人坐在门槛上磨指甲，说挑定之前可以上手，挑定之后不许换。',
    opts: [
      {
        t: '拿那柄轻的',
        res: '拎起来手腕一翻，剑尖抖了两下才停。守冢人抬眼看你，说轻的省力，也省不了几年。',
        fx: (s) => {
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2e5_sword_first_pick');
          log(s, 'deed', '你在剑冢挑了一柄最轻的剑。');
        },
      },
      {
        t: '拿那柄重的（−1 年）',
        res: '你双手提起来，走了三步，肩膀先酸了。守冢人说重的沉，沉的东西不容易丢。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 3);
          mark(s, 'a2e5_sword_first_pickb');
          log(s, 'deed', '你挑了一柄缺口的重剑，提着走了三步。');
        },
      },
      {
        t: '拔最里头那柄（−1 年）',
        res: '土很实，你拔了三下才松动。剑身上没有锈，也没有字。守冢人站起来，说这柄没登记过。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).karma += 1;
          gainMerit(s, 2);
          mark(s, 'a2e5_sword_first_pickc');
          log(s, 'omen', '你从剑冢最里头拔出一柄没有登记的剑。');
        },
      },
    ],
  },
  {
    id: 'a2e5_sword_called_out',
    once: true,
    scenes: ['sword'],
    kicker: '第二幕 · 出列',
    ageMin: 26,
    ageMax: 36,
    title: '叫到你的名字',
    body: '晨课在剑坪。执剑长老念到你的名字，让你出列，把昨天教的那式再走一遍。你昨天在后山挑水，没来。坪上四十多个人往两边退，给你空出一条道。长老手里拿着竹鞭，鞭梢点着地上的白线，没催。',
    opts: [
      {
        t: '照记得的样子走完',
        res: '你走到一半忘了换步，自己停下来。长老没说错，只让你归队，下午再来。',
        fx: (s) => {
          gainMerit(s, 3);
          mark(s, 'a2e5_sword_called_out');
          log(s, 'deed', '晨课被叫出列，你照着记得的样子走了一半。');
        },
      },
      {
        t: '把式走快，蒙过去',
        res: '你加快脚步，最后一下收势太急，剑尖划到白线外。长老看见了，也记下了。',
        fx: (s) => {
          ensure(s).wu += 1;
          ensure(s).karma += 1;
          mark(s, 'a2e5_sword_called_outb');
          log(s, 'evil', '晨课被叫出列，你把式走快，剑尖划出了白线。');
        },
      },
      {
        t: '说没练，请从头学（−1 年）',
        res: '长老把竹鞭收进袖里，让你站到最前面。那天下午，你比别人多走了二十遍。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 5);
          mark(s, 'a2e5_sword_called_outc');
          log(s, 'deed', '你当众说没练，请长老从头教，多走了二十遍。');
        },
      },
    ],
  },
  {
    id: 'a2e5_alc_scale',
    once: true,
    scenes: ['alchemy'],
    kicker: '第二幕 · 掌秤',
    ageMin: 24,
    ageMax: 34,
    title: '秤星',
    body: '丹房婆婆把铜秤推给你，让你替她分药。来领药的人排到门外，每人一钱三分，秤星对着槽口。第三个是个熟面孔，上个月替你补过屋顶。他伸手时，秤杆低了半寸。婆婆在里间看火，没出来。',
    opts: [
      {
        t: '照秤给',
        res: '你把秤杆抬平，药末刮回纸上。他看了你一眼，把手缩回去，没说话。',
        fx: (s) => {
          gainMerit(s, 4);
          mark(s, 'a2e5_alc_scale');
          log(s, 'deed', '掌秤分药，你给熟面孔也称足了一钱三分。');
        },
      },
      {
        t: '把秤星往回调半钱',
        res: '多出的半钱他攥在手里，出门前朝你点了下头。婆婆后来称了称药罐，没问。',
        fx: (s) => {
          ensure(s).karma += 1;
          gainMerit(s, 1);
          mark(s, 'a2e5_alc_scaleb');
          log(s, 'evil', '掌秤时分药，你把秤星往回调了半钱。');
        },
      },
      {
        t: '自己补三块灵石，把缺的填上',
        res: '你把三块灵石放进柜上的木匣，婆婆听见响，隔着门说：秤是死的，人是活的。',
        fx: (s) => {
          spendLingshi(s, 3);
          gainMerit(s, 3);
          mark(s, 'a2e5_alc_scalec');
          log(s, 'deed', '多分了半钱药，你往柜上的木匣里补了三块灵石。');
        },
      },
    ],
  },
  {
    id: 'a2e5_alc_receipt',
    once: true,
    scenes: ['alchemy'],
    kicker: '第二幕 · 签收',
    ageMin: 26,
    ageMax: 36,
    title: '少一颗',
    body: '送丹的人把三个青瓷瓶排在案上，说一炉十二颗，瓶里各四颗。你当着面数，第三瓶只有三颗。送丹的人还在说路上颠簸，瓶塞都好好的。签收簿摊在你面前，笔搁在砚上，墨已经化开。窗外有人在等这批丹下锅。',
    opts: [
      {
        t: '照实数写，不签（−1 年）',
        res: '你把“三”写进簿子，送丹的人脸沉下来。丹房婆婆后来重新点了炉，没让你赔。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 5);
          mark(s, 'a2e5_alc_receipt');
          log(s, 'deed', '签收时你照实数写了三颗，没有签字。');
        },
      },
      {
        t: '签十二颗，自己补一颗（−1 年）',
        res: '你从自己那份里匀出一颗，放进第三瓶。送丹的人走时，把门带得很轻。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 2);
          mark(s, 'a2e5_alc_receiptb');
          log(s, 'deed', '签收少了的那颗丹，你从自己那份里补上了。');
        },
      },
      {
        t: '签了，什么也不说',
        res: '你写下名字，把瓶塞按紧。那批丹出锅时，少的那颗谁也没再提。',
        fx: (s) => {
          ensure(s).karma += 1;
          gainMerit(s, 1);
          mark(s, 'a2e5_alc_receiptc');
          log(s, 'evil', '签收时少了一颗丹，你签了字，没有说。');
        },
      },
    ],
  },
  {
    id: 'a2e5_forest_herb_plot',
    once: true,
    scenes: ['forest'],
    kicker: '第二幕 · 近路',
    ageMin: 24,
    ageMax: 32,
    title: '踩倒的三株',
    body: '从药圃横穿过去，能省半炷香。你走到第三垄，脚下滑了一下，踩倒三株刚移栽的黄芪苗。看圃的人蹲在坡上捆竹竿，听见响，抬起头。他没喊，只是把手里那根竹竿立在地上，等你说话。日头把你的影子压在三株苗上。',
    opts: [
      {
        t: '认下来，赔三块灵石',
        res: '他接过灵石，数也没数，塞进腰袋。三株苗他扶起来，根上的土按了按。',
        fx: (s) => {
          spendLingshi(s, 3);
          gainMerit(s, 4);
          mark(s, 'a2e5_forest_herb_plot');
          log(s, 'deed', '你踩倒三株黄芪苗，认下来赔了三块灵石。');
        },
      },
      {
        t: '说自己没看见',
        res: '他看了你一会儿，弯腰把苗扶正。你走过去之后，听见他在后头把竹竿一根根插回土里。',
        fx: (s) => {
          ensure(s).karma += 1;
          mark(s, 'a2e5_forest_herb_plotb');
          log(s, 'evil', '踩倒三株黄芪苗，你说自己没看见。');
        },
      },
      {
        t: '蹲下帮他补种（−1 年）',
        res: '你们种到天黑，补了五株。他分你半个冷馍，说下回绕道走，远不了多少。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 5);
          mark(s, 'a2e5_forest_herb_plotc');
          log(s, 'deed', '你踩倒黄芪苗，蹲下帮着补种到天黑。');
        },
      },
    ],
  },
  {
    id: 'a2e5_forest_rain_shed',
    once: true,
    scenes: ['forest'],
    kicker: '第二幕 · 避雨',
    ageMin: 25,
    ageMax: 35,
    title: '猎棚里的干粮',
    body: '雨下得急，你钻进半山腰的猎棚。棚里挂着两张旧皮子，梁上吊着半袋干粮，袋口用麻绳系着。主人不在，火塘里的灰还是温的。雨打在棚顶上，一时停不了。你从早上出门，到现在没吃东西。',
    opts: [
      {
        t: '吃一半，留两块灵石',
        res: '你把灵石压在干粮袋底下。雨停时，袋里的饼少了两张，绳结照原样系回去。',
        fx: (s) => {
          spendLingshi(s, 2);
          gainMerit(s, 3);
          mark(s, 'a2e5_forest_rain_shed');
          log(s, 'deed', '你吃了猎棚里两张饼，留下两块灵石。');
        },
      },
      {
        t: '不动，饿到雨停（−1 年）',
        res: '你坐在门口，把腰带收紧一格。雨停后你下山，路边的野果红得正好，你没摘。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 4);
          mark(s, 'a2e5_forest_rain_shedb');
          log(s, 'deed', '猎棚里的干粮你没动，饿到雨停才下山。');
        },
      },
      {
        t: '把干粮带走',
        res: '袋子比看着轻。你走到半路回头，棚门口空着，两张旧皮子被风吹得摆了一下。',
        fx: (s) => {
          ensure(s).karma += 1;
          mark(s, 'a2e5_forest_rain_shedc');
          log(s, 'evil', '你把猎棚梁上的半袋干粮带走了。');
        },
      },
    ],
  },
  {
    id: 'a2e5_lib_wrong_shelf',
    once: true,
    scenes: ['library'],
    kicker: '第二幕 · 归架',
    ageMin: 24,
    ageMax: 33,
    title: '放错的一格',
    body: '还书的时候，你把《山河补注》插进了右边第三格。第二天有人在书目上找它，管书的人从第一格翻到最后一格，手指在木板上敲。你记得自己放错了，也记得当时旁边没人。那本书的书脊比同排的高一线，露在外面。',
    opts: [
      {
        t: '马上去取回来',
        res: '你抽出来的时候，书脊上蹭了一道灰。管书的人接过去，翻了两页，放回左边第一格。',
        fx: (s) => {
          gainMerit(s, 4);
          mark(s, 'a2e5_lib_wrong_shelf');
          log(s, 'deed', '你把自己放错格的书取回来，交还管书的人。');
        },
      },
      {
        t: '装作不知道',
        res: '他找了半炷香，最后在右边第三格找到。他没问是谁放的，只在书目上画了一个圈。',
        fx: (s) => {
          ensure(s).karma += 1;
          gainMerit(s, 1);
          mark(s, 'a2e5_lib_wrong_shelfb');
          log(s, 'evil', '书放错了格，你没说，看着管书的人找了半炷香。');
        },
      },
      {
        t: '留一张字条，写自己放错了',
        res: '字条压在书目下。第二天字条不见了，那本书回到了左边第一格。',
        fx: (s) => {
          gainMerit(s, 3);
          mark(s, 'a2e5_lib_wrong_shelfc');
          log(s, 'deed', '你在书目下留了一张字条，写书是自己放错的。');
        },
      },
    ],
  },
  {
    id: 'a2e5_lib_margin_note',
    once: true,
    scenes: ['library'],
    kicker: '第二幕 · 页边',
    ageMin: 25,
    ageMax: 35,
    title: '页边一行',
    body: '你借的《引气浅解》里，有人在页边用指甲划了一道，正划在“气沉丹田”四个字下面。那道痕很深，翻页时能摸到。你还书前，在痕下面补了三个小字：试过，疼。写得很轻，不细看看不出来。下一本书已经有人预约了。',
    opts: [
      {
        t: '擦掉那三个字',
        res: '你用指腹蹭了几下，纸面起了毛。那三个字淡了，指甲痕还在。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2e5_lib_margin_note');
          log(s, 'omen', '你把页边那三个小字擦淡了，指甲痕还在。');
        },
      },
      {
        t: '留着，看他能不能看见',
        res: '书还回去，预约的人第二天来取。后来那本书又借出去三次，页边多了两道新痕。',
        fx: (s) => {
          ensure(s).wu += 1;
          gainMerit(s, 3);
          mark(s, 'a2e5_lib_margin_noteb');
          log(s, 'deed', '你在书页边留下三个小字，后来页边多了两道新痕。');
        },
      },
      {
        t: '把那一页折个角',
        res: '折角压平了又翘起来。管书的人看见，说书页不能折，罚了你两块灵石。',
        fx: (s) => {
          spendLingshi(s, 2);
          gainMerit(s, 2);
          mark(s, 'a2e5_lib_margin_notec');
          log(s, 'deed', '你折了书页一角，被罚两块灵石。');
        },
      },
    ],
  },
  {
    id: 'a2e5_sword_night_door',
    once: true,
    scenes: ['sword'],
    kicker: '第二幕 · 守夜',
    ageMin: 26,
    ageMax: 36,
    title: '半夜敲门',
    body: '轮到你守剑冢。半夜有人敲门，说白天试剑把剑忘在架上了，明天一早要下山，想现在取走。门缝里只看见一双湿鞋，雨还在下。规矩是守夜不开门，剑要等天亮登记。他在门外又说了一遍，声音比刚才低。',
    opts: [
      {
        t: '不开门，让他天亮来',
        res: '脚步声在雨里走远。天亮后他来登记，剑还在架上，剑鞘上多了一层水汽。',
        fx: (s) => {
          gainMerit(s, 4);
          mark(s, 'a2e5_sword_night_door');
          log(s, 'deed', '守夜时你没开门，让取剑的人天亮再来。');
        },
      },
      {
        t: '开门，让他取走（−1 年）',
        res: '他进来时带进一股雨水味。剑取走了，你在簿子上补了一行，字写得比平时大。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).karma += 1;
          gainMerit(s, 2);
          mark(s, 'a2e5_sword_night_doorb');
          log(s, 'evil', '守夜时你开了门，让那人把剑取走了。');
        },
      },
      {
        t: '隔着门问清剑的样式，替他找',
        res: '你说出剑鞘上的三道缠绳，他答对了。你把剑从门缝递出去，没开门。',
        fx: (s) => {
          ensure(s).wu += 1;
          gainMerit(s, 3);
          mark(s, 'a2e5_sword_night_doorc');
          log(s, 'deed', '你隔着门问清剑的样式，把剑从门缝递了出去。');
        },
      },
    ],
  },
  {
    id: 'a2e5_sword_hilt_carve',
    once: true,
    scenes: ['sword'],
    kicker: '第二幕 · 刻字',
    ageMin: 24,
    ageMax: 34,
    title: '柄内侧',
    body: '你在自己剑柄的内侧刻了一个字，刻得很浅，握住时拇指正好盖住。守冢人收剑保养时看见了，用指甲刮了刮，问是谁刻的。剑冢的规矩，剑身剑柄不许留私记，怕换了主人认不出来。他手里拿着细砂纸，等你答。',
    opts: [
      {
        t: '认，让他磨掉',
        res: '砂纸走了十几下，那个字没了，木柄上留一块浅白。他把剑递回来，说下次别刻。',
        fx: (s) => {
          gainMerit(s, 4);
          mark(s, 'a2e5_sword_hilt_carve');
          log(s, 'deed', '你在剑柄内侧刻的字，让守冢人磨掉了。');
        },
      },
      {
        t: '说买来就有',
        res: '他看了你一眼，把砂纸放下。那个字后来一直在，握剑时拇指盖着。',
        fx: (s) => {
          ensure(s).karma += 1;
          mark(s, 'a2e5_sword_hilt_carveb');
          log(s, 'evil', '剑柄内侧的字被守冢人看见，你说买来就有。');
        },
      },
      {
        t: '求他留着，说这剑不换主人（−1 年）',
        res: '他把砂纸收起来，让你在簿子上写了一句“此剑不换主”。写完他按了个手印。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 3);
          mark(s, 'a2e5_sword_hilt_carvec');
          log(s, 'deed', '你求守冢人留下剑柄内侧的字，在簿子上写了“此剑不换主”。');
        },
      },
    ],
  },
  {
    id: 'a2e5_alc_borrow_fire',
    once: true,
    scenes: ['alchemy'],
    kicker: '第二幕 · 借火',
    ageMin: 24,
    ageMax: 34,
    title: '炉口那点火',
    body: '邻炉的人掀帘进来，手里夹着一块引火炭，说他的炉灭了，借一点火。你的炉正到收汁的时候，火一开盖就散。他站在门口，炭上的火一点点往下走。丹房婆婆教过，收汁时不许离人，也不许开盖。',
    opts: [
      {
        t: '让他等半炷香',
        res: '他蹲在门槛上等，炭火灭了，又去自己炉里引。半炷香后你来叫他，他的丹已经废了一炉。',
        fx: (s) => {
          gainMerit(s, 3);
          mark(s, 'a2e5_alc_borrow_fire');
          log(s, 'deed', '邻炉来借火，你让他等到自己收完汁。');
        },
      },
      {
        t: '开盖分火',
        res: '火分出去了，你的炉温落了一截。那炉丹后来颜色发暗，婆婆没说什么，只把炉记在你名下。',
        fx: (s) => {
          ensure(s).wu += 1;
          gainMerit(s, 1);
          mark(s, 'a2e5_alc_borrow_fireb');
          log(s, 'omen', '你开盖给邻炉分火，自己那炉丹颜色发暗。');
        },
      },
      {
        t: '让他从炉底夹一块红炭（−1 年）',
        res: '你侧开炉门，让他从底下夹。火保住了，他的丹也成了。他走时把半块引火炭留在你案上。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          mark(s, 'a2e5_alc_borrow_firec');
          log(s, 'deed', '你侧开炉门，让邻炉的人从炉底夹走一块红炭。');
        },
      },
    ],
  },
  {
    id: 'a2e5_alc_label',
    once: true,
    scenes: ['alchemy'],
    kicker: '第二幕 · 药签',
    ageMin: 26,
    ageMax: 36,
    title: '瓶上的字',
    body: '你写的第一批药签干了，婆婆让你自己贴。签上写“止血散”，三个字你写了四遍，最后一遍还是歪的。贴到第七瓶，婆婆从里间出来，看了一眼，说字丑不怕，怕的是贴错瓶。她手里拿着一瓶没贴签的，瓶底有一点红。',
    opts: [
      {
        t: '撕下来重写',
        res: '重写的三个字还是歪，但比刚才正。婆婆把撕下来的旧签收进匣里，说留着，认得出是你写的。',
        fx: (s) => {
          ensure(s).wu += 1;
          gainMerit(s, 3);
          mark(s, 'a2e5_alc_label');
          log(s, 'deed', '药签写歪了，你撕下来重写了一遍。');
        },
      },
      {
        t: '就这么贴，反正认得清',
        res: '药瓶摆上柜，来抓药的人拿起又放下，换了旁边一瓶。那批签贴了半年。',
        fx: (s) => {
          gainMerit(s, 1);
          mark(s, 'a2e5_alc_labelb');
          log(s, 'omen', '写歪的药签你照样贴上了柜，来抓药的人拿起来又放下。');
        },
      },
      {
        t: '请婆婆写（−1 年）',
        res: '她提笔写了三个字，笔画很慢。你在旁边看，看完把自己写的那些全撕了。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2e5_alc_labelc');
          log(s, 'deed', '你请婆婆写了药签，把自己写的那些全撕了。');
        },
      },
    ],
  },
  {
    id: 'a2e5_forest_bell',
    once: true,
    scenes: ['forest'],
    kicker: '第二幕 · 林口',
    ageMin: 24,
    ageMax: 33,
    title: '林口的铃',
    body: '林口的老树上挂着一只铜铃，守林人说进林摇一下，出林再摇一下，让人知道林子里有人。你第一次独自进林，走到树下，铃绳垂在手边。风从林子里出来，铃自己响了一声。你回头看，山道上没有人。',
    opts: [
      {
        t: '摇一下，进去',
        res: '铃声很短，被树叶吸掉了。你走出十几步，听见身后又响了一声，回头还是没人。',
        fx: (s) => {
          ensure(s).wu += 1;
          gainMerit(s, 3);
          mark(s, 'a2e5_forest_bell');
          log(s, 'deed', '你进林前摇了铃，走出十几步又听见一声。');
        },
      },
      {
        t: '不摇，直接进',
        res: '你从铃下走过去，脚步放轻。林子里比外面暗，走了半里，才听见铃在身后响。',
        fx: (s) => {
          ensure(s).karma += 1;
          gainMerit(s, 1);
          mark(s, 'a2e5_forest_bellb');
          log(s, 'evil', '你进林没有摇铃，走了半里才听见铃在身后响。');
        },
      },
      {
        t: '把铃摘下来，带进林（−1 年）',
        res: '铃比看着沉，绳结解了半天。你提着它走进林子，一路没响。出林时，守林人站在树下等你。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).karma += 1;
          gainMerit(s, 2);
          mark(s, 'a2e5_forest_bellc');
          log(s, 'omen', '你把林口的铜铃摘下来带进林子，出林时守林人在树下等你。');
        },
      },
    ],
  },
];
