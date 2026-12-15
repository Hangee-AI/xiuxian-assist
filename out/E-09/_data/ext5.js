/* 灵墟 · 事件卡扩展包 5（协作者内容区：E-07 场景补密 · 24–36 岁 · 24 张，library/alchemy/sword/tribulation 各 6；lead 只做接线，勿动 data_act2.js / data_early.js / data_mid.js 等已有文件）
 *
 * 写法完全照搬 src/data_events_ext3.js 与 src/data_act2.js：在数组里写卡，字段只用既有字段：
 *   { id: 'a2e5_<slug>', once: true, scenes: ['gate'|'plaza'|'map'|'library'|'alchemy'|'sword'|'realm'|'forest'|'tribulation'], ageMin, ageMax, kicker: '第X幕 · 小标题', title, body, opts: [{ t, res, fx }] }
 * 硬性：每张卡必须有代价/取舍（spend(s,1) / 灵石 / 好感− / 业力+ / 失去机会）；数值克制（功德 <=8、悟 <=2、业力 ±1、灵石 ±2~4）；
 *   log kind 只用 deed/bond/evil/omen（life.KIND 里没有 grudge）；不新增 NPC/物品/系统字段；id 前缀 a2e5_，全库唯一。
 * 已由 src/life.js 并入 EVENTS 池，写入即生效。规范见 docs/COLLAB_BRIEF_FOR_ASSISTANT.md §7 与 docs/handoff/TASKS_WAVE3.md。
 * 自检：node --check src/data_events_ext5.js；node scripts/validate-content.mjs；node scripts/sim-events.mjs 40。
 */
import { ensure, spend, spendLingshi, gainMerit, addLingshi } from '../../../src/life.js';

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
    id: 'a2e5_lib_overdue_slip',
    once: true,
    scenes: ['library'],
    kicker: '第二幕 · 逾期',
    ageMin: 24,
    ageMax: 33,
    title: '逾期的那本',
    body: '你借的《灵草辨》逾期十一天，柜上贴了单子，名字朝外。管书的说不急，规矩摆在那里：要么罚抄，抄满一卷才许再借；要么按日赔灵石，零头他给你抹了。书摊在柜上，书脊被翻得起了毛，扉页有前一个借书人留下的一小块油渍。',
    opts: [
      {
        t: '罚抄，抄满一卷（−1 年）',
        res: '你抄到第九天，抄的已不是书里的字。管书的收卷时数了页数，说多抄了两页，算你的。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          mark(s, 'a2e5_lib_overdue_slip');
          log(s, 'deed', '《灵草辨》逾期十一天，你罚抄满一卷才把书还上。');
        },
      },
      {
        t: '按日赔四块灵石',
        res: '你把灵石推过去。他数了两遍，把书收回柜里，单子当场撕了，碎纸落进纸篓。',
        fx: (s) => {
          spendLingshi(s, 4);
          gainMerit(s, 2);
          mark(s, 'a2e5_lib_overdue_slipb');
          log(s, 'deed', '《灵草辨》逾期，你按日赔了四块灵石。');
        },
      },
      {
        t: '说书是替别人借的（业力 +1）',
        res: '你报了那个名字。管书的把名字记在单子背面，说回头找他。你走出藏经阁，才想起那本书一直放在你枕边。',
        fx: (s) => {
          ensure(s).karma += 1;
          gainMerit(s, 1);
          mark(s, 'a2e5_lib_overdue_slipc');
          log(s, 'evil', '书逾期未还，你说书是替别人借的。');
        },
      },
    ],
  },
  {
    id: 'a2e5_lib_copy_lent',
    once: true,
    scenes: ['library'],
    kicker: '第二幕 · 借抄',
    ageMin: 25,
    ageMax: 35,
    title: '借出去的抄本',
    body: '你抄了三个月的《御剑十二式》被人借走，说三日后还。半月过去，那人在剑冢外见你，先笑着说快了。后来你在别人手里见到那本抄本，纸是你裁的，线是你缝的，扉页上你的名字被墨涂成一块。涂得很仔细，连笔画都没剩。',
    opts: [
      {
        t: '当面要回（−1 年）',
        res: '他先是说没带，后来从箱底翻出来。扉页那块墨还在。你把本子揣进怀里，一路上没跟他说话。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 3);
          mark(s, 'a2e5_lib_copy_lent');
          log(s, 'deed', '借出的抄本被人涂了名，你当面向他要了回来。');
        },
      },
      {
        t: '由他去，另抄一本（−1 年）',
        res: '你重新裁纸、重新缝线。第二本抄到一半，手腕的旧伤犯了，字开始歪。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2e5_lib_copy_lentb');
          log(s, 'deed', '抄本被人涂了名，你没去要，另抄了一本。');
        },
      },
      {
        t: '把流传那本上的名也涂了（业力 +1）',
        res: '你在别人看不见的地方把他的名字涂掉，用的是同一块墨。涂完，那本抄本就不属于任何人了。',
        fx: (s) => {
          ensure(s).karma += 1;
          mark(s, 'a2e5_lib_copy_lentc');
          log(s, 'evil', '抄本被人涂了名，你把他的名也涂掉了。');
        },
      },
    ],
  },
  {
    id: 'a2e5_alc_failed_batch',
    once: true,
    scenes: ['alchemy'],
    kicker: '第二幕 · 废丹',
    ageMin: 24,
    ageMax: 34,
    title: '一炉废丹',
    body: '一炉凝气丹出锅，颜色发乌，掰开里头是空的。按规矩，废丹要登记、倒进丹房后头的废料池，还要写清是谁看的火。那天看火的人是你。丹房婆婆在门口剥豆子，没抬头，只说了一句：这炉的火，你自己心里有数。',
    opts: [
      {
        t: '照规矩登记倒掉（−1 年）',
        res: '你在簿子上写了自己的名字，把丹一颗颗倒进池里。婆婆等你写完，才把豆子端进屋。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          mark(s, 'a2e5_alc_failed_batch');
          log(s, 'deed', '一炉凝气丹废了，你照规矩登记倒掉。');
        },
      },
      {
        t: '掺进好丹里交上去（业力 +1）',
        res: '你把乌色的丹压在底下。验收的人抓了一把，看也没看就倒进瓶里。婆婆在门后咳了一声。',
        fx: (s) => {
          ensure(s).karma += 1;
          gainMerit(s, 1);
          mark(s, 'a2e5_alc_failed_batchb');
          log(s, 'evil', '一炉废丹，你掺进好丹里交了上去。');
        },
      },
      {
        t: '自己留着，慢慢试（−1 年）',
        res: '你把废丹装进一只旧瓶，夜里一颗颗掰开看。看到第七颗，你摸出火候差在哪一步。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2e5_alc_failed_batchc');
          log(s, 'deed', '一炉废丹你没倒，留着夜里一颗颗掰开看。');
        },
      },
    ],
  },
  {
    id: 'a2e5_alc_burn_hand',
    once: true,
    scenes: ['alchemy'],
    kicker: '第二幕 · 烫手',
    ageMin: 25,
    ageMax: 35,
    title: '先救哪一样',
    body: '学徒端药罐时手一滑，滚汤泼在手背上。炉上那锅正在收膏，离火还有半盏茶。屋里只有你一个人。药罐在地上裂成两半，学徒蹲着没出声，手背上的皮已经起了泡，白得发亮。炉盖被热气顶得嗒嗒响。',
    opts: [
      {
        t: '先收膏，让他自己去冲水（−1 年）',
        res: '膏收成了，颜色正好。他冲完水回来，手背包着一块布。婆婆看了那锅膏，又看了他的手，什么也没说。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 2);
          mark(s, 'a2e5_alc_burn_hand');
          log(s, 'omen', '学徒烫了手，你先收膏，让他自己去冲水。');
        },
      },
      {
        t: '先送他去井边（−1 年）',
        res: '膏糊在锅底，刮了半个时辰。他的手保住了，只留下一片浅疤。婆婆把糊锅的份例记在你名下。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 5);
          mark(s, 'a2e5_alc_burn_handb');
          log(s, 'deed', '学徒烫了手，你先送他去井边，一锅膏糊了底。');
        },
      },
      {
        t: '压灭炉火，两样都保一半（−1 年）',
        res: '膏只收了一半，他的手也只冲了一半。婆婆说，两样都没做成，也算一种做法。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 3);
          mark(s, 'a2e5_alc_burn_handc');
          log(s, 'deed', '学徒烫了手，你压灭炉火，膏和手各保一半。');
        },
      },
    ],
  },
  {
    id: 'a2e5_sword_spar_cheat',
    once: true,
    scenes: ['sword'],
    kicker: '第二幕 · 比试',
    ageMin: 26,
    ageMax: 36,
    title: '他袖里的沙',
    body: '剑冢外的比试，三招定输赢。第二招你格开他的剑，他退了半步，袖口抖出一把细沙。沙进了你的眼，第三招的剑锋贴着你耳朵过去。场边有人喊好，有人拍手。他收了剑，过来扶你，手很稳，还替你拍了拍肩上的土。',
    opts: [
      {
        t: '当场说他袖里有沙（−1 年）',
        res: '他摊开袖子，沙已经抖干净了。执事查了半日，没查出什么，只把你的名字和他的一起记下。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 3);
          mark(s, 'a2e5_sword_spar_cheat');
          log(s, 'deed', '比试时他袖里抖出沙，你当场说了出来。');
        },
      },
      {
        t: '什么也不说，认输',
        res: '你去井边洗眼，洗出一层细沙。他过来递水，你接了，没看他。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2e5_sword_spar_cheatb');
          log(s, 'omen', '比试时被沙迷了眼，你什么也没说，认了输。');
        },
      },
      {
        t: '下一场用同样的法子（业力 +1）',
        res: '你也把沙装进袖口。下一场赢了，场边没人喊好。他站在人群后头，看着你，笑了一下。',
        fx: (s) => {
          ensure(s).karma += 1;
          mark(s, 'a2e5_sword_spar_cheatc');
          log(s, 'evil', '比试输在沙上，下一场你也往袖里装了沙。');
        },
      },
    ],
  },
  {
    id: 'a2e5_sword_lend_name',
    once: true,
    scenes: ['sword'],
    kicker: '第二幕 · 挂名',
    ageMin: 24,
    ageMax: 34,
    title: '借你的剑',
    body: '有人来找你，说想借你的剑去剑冢登记，只挂个名，比试由他自己上。他开价四块灵石，说这一场赢了就能留在山上。你的剑是师父留下的，剑鞘上有一道旧裂，用铜丝缠过。他伸手想摸那道裂，手停在半空，等你答话。',
    opts: [
      {
        t: '借给他（灵石 +4，业力 +1）',
        res: '他抱着剑去了，登记册上写的是你的名字。半个月后他留在了山上，见你时叫一声师兄，叫得很顺。',
        fx: (s) => {
          addLingshi(s, 4);
          ensure(s).karma += 1;
          mark(s, 'a2e5_sword_lend_name');
          log(s, 'evil', '你把师父留下的剑借人挂名，收了四块灵石。');
        },
      },
      {
        t: '不借，替他引荐别人',
        res: '你带他去见了另一个肯借剑的人。他道谢，走的时候没回头。剑还在你腰上，铜丝硌着手心。',
        fx: (s) => {
          gainMerit(s, 3);
          mark(s, 'a2e5_sword_lend_nameb');
          log(s, 'deed', '有人借剑挂名，你没借，替他引荐了别人。');
        },
      },
      {
        t: '说这一场我自己上（−1 年）',
        res: '你替自己报了名。比试那天他站在场边看，看到一半就走了。你赢了，登记册上还是你自己的名字。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 4);
          mark(s, 'a2e5_sword_lend_namec');
          log(s, 'deed', '有人借剑挂名，你说这一场自己上。');
        },
      },
    ],
  },
  {
    id: 'a2e5_trib_first_watch',
    once: true,
    scenes: ['tribulation'],
    kicker: '第二幕 · 守台',
    ageMin: 24,
    ageMax: 32,
    title: '第一次守台',
    body: '你被派去渡劫台守夜。台面上还留着上一场的焦痕，风一过，灰就贴着地走。守台老人坐在石墩上打盹，让你看着香。香烧到一半，台那边有响动，不重，像是有人在砖上爬，爬两下停一停。',
    opts: [
      {
        t: '举灯过去看（−1 年）',
        res: '台角趴着个人，是上一场没下来的那个，还有一口气。你把他背下台，老人醒来时，香刚烧完。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 5);
          mark(s, 'a2e5_trib_first_watch');
          log(s, 'deed', '守台时台角有响动，你举灯过去，背下一个人。');
        },
      },
      {
        t: '叫醒守台老人',
        res: '老人睁开眼，听了一下，说风。他把香拨了拨，又闭上眼。那响动后半夜停了。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2e5_trib_first_watchb');
          log(s, 'omen', '守台时听见响动，你叫醒老人，他说是风。');
        },
      },
      {
        t: '坐着不动，把香看完（−1 年）',
        res: '你坐到天亮，香灰一整条没断。换班的人来时，台角什么都没有。你后来常想起那两下爬声。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 1);
          mark(s, 'a2e5_trib_first_watchc');
          log(s, 'omen', '守台时听见响动，你坐着不动，把香看完。');
        },
      },
    ],
  },
  {
    id: 'a2e5_trib_three_days',
    once: true,
    scenes: ['tribulation'],
    kicker: '第二幕 · 排期',
    ageMin: 26,
    ageMax: 36,
    title: '还有三日',
    body: '执事送来一张纸，上头写着你的名字和日子，还有三日。纸角盖了印，印泥没干透，蹭在执事袖口上。三日里该做什么，纸上没写。你把纸折起来，放在枕下，夜里翻身能听见纸响。窗外的风一夜没停。',
    opts: [
      {
        t: '回洞府，把该交代的写了（−1 年）',
        res: '你写了一夜，写了三页，最后又撕掉两页。剩下那页压在砚台下，谁也没给看。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 4);
          mark(s, 'a2e5_trib_three_days');
          log(s, 'deed', '排期到了，你回洞府写了一夜要交代的事。');
        },
      },
      {
        t: '照常去剑冢练（−1 年）',
        res: '你练到第三日傍晚，剑招比往常稳。收剑时手不抖，掌心全是汗。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2e5_trib_three_daysb');
          log(s, 'deed', '排期到了，你照常去剑冢练了三天。');
        },
      },
      {
        t: '把纸撕了，不去（业力 +1）',
        res: '纸撕得很碎，你埋进院里的土。第三日台上空了半日，执事在册子上画了一道，没说是什么。',
        fx: (s) => {
          ensure(s).karma += 1;
          mark(s, 'a2e5_trib_three_daysc');
          log(s, 'evil', '排期到了，你把纸撕了，没有上台。');
        },
      },
    ],
  },
  {
    id: 'a2e5_trib_keep_box',
    once: true,
    scenes: ['tribulation'],
    kicker: '第二幕 · 寄放',
    ageMin: 25,
    ageMax: 35,
    title: '寄放在你这里',
    body: '上台前，他把一只木匣交给你，说要是他没下来，就把匣子烧了，别打开。匣子不重，晃一晃有声音，像纸，也像薄铁。你抱着它在台下站了一夜。天快亮时雷停了，台上没有人走下来，台下也没有人哭。',
    opts: [
      {
        t: '按他说的烧了（−1 年）',
        res: '火烧到一半，匣子响了一声。你没去看，直到灰冷透，才用土盖上。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 5);
          mark(s, 'a2e5_trib_keep_box');
          log(s, 'deed', '他没下来，你按他说的把木匣烧了，没有打开。');
        },
      },
      {
        t: '打开看一眼（−1 年）',
        res: '里头是一叠纸，每张都写着一个名字，最上面那个是你。你把纸按原样放回去，匣子却盖不严了。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2e5_trib_keep_boxb');
          log(s, 'omen', '他没下来，你打开了木匣，里头是写着名字的一叠纸。');
        },
      },
      {
        t: '送去给他家里人',
        res: '来开门的是个老妇人，接过匣子没问里头是什么，只说了一句：他早就不该上去了。',
        fx: (s) => {
          gainMerit(s, 3);
          mark(s, 'a2e5_trib_keep_boxc');
          log(s, 'deed', '他没下来，你把木匣送去给他家里人。');
        },
      },
    ],
  },
  {
    id: 'a2e5_trib_who_first',
    once: true,
    scenes: ['tribulation'],
    kicker: '第二幕 · 谁先',
    ageMin: 26,
    ageMax: 36,
    title: '谁先上',
    body: '台上一次只容一个人。排在你前面的是个比你小两岁的同门，手一直在抖，剑鞘磕着腿，磕一下停一下。执事拿着名册问你，要不要换一换。风把台边的旗吹得直响。谁先上，谁就先挨那一道。',
    opts: [
      {
        t: '换，自己先上（−1 年）',
        res: '你把名字往前挪了一格。他站在台下看你，头一直低着。第一道雷落下来时，他没抬头。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 4);
          mark(s, 'a2e5_trib_who_first');
          log(s, 'deed', '排在你前面的同门手抖，你换了次序，自己先上。');
        },
      },
      {
        t: '不换，按排的来',
        res: '执事合上名册。他上台时走得很快，像怕自己反悔。你听见第一道雷，声音比往常闷。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2e5_trib_who_firstb');
          log(s, 'omen', '同门手抖，你没有换次序，按排的来。');
        },
      },
      {
        t: '拉他下去，说别上了（−1 年）',
        res: '他甩开你的手，还是在台边站住了。执事在册子上记了一笔。他后来半年没跟你说话。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 3);
          mark(s, 'a2e5_trib_who_firstc');
          log(s, 'deed', '你把发抖的同门拉下台，劝他别上。');
        },
      },
    ],
  },
  {
    id: 'a2e5_trib_sweep_ash',
    once: true,
    scenes: ['tribulation'],
    kicker: '第二幕 · 扫台',
    ageMin: 24,
    ageMax: 34,
    title: '扫台的人',
    body: '渡劫台每场之后要扫。焦灰、断剑尖、烧化的铜扣，都要扫进台角的坑里。这活没人愿意干，派到你头上。你扫到第三遍，砖缝里卡着半枚铜钱，边缘烧化了，方孔还在。台面上还留着几个脚印，很深。',
    opts: [
      {
        t: '把铜钱交上去',
        res: '守台老人接过去，看了一眼，扔进坑里。铜钱落下去，没有响。',
        fx: (s) => {
          gainMerit(s, 3);
          mark(s, 'a2e5_trib_sweep_ash');
          log(s, 'deed', '扫台时扫出半枚烧化的铜钱，你交了上去。');
        },
      },
      {
        t: '自己收着（灵石 +2，业力 +1）',
        res: '你把铜钱揣进怀里。它的边缘割手。后来你换过几个钱袋，它一直在。',
        fx: (s) => {
          addLingshi(s, 2);
          ensure(s).karma += 1;
          mark(s, 'a2e5_trib_sweep_ashb');
          log(s, 'evil', '扫台时扫出半枚铜钱，你收进了自己怀里。');
        },
      },
      {
        t: '埋在坑边，给它个地方（−1 年）',
        res: '你在坑边挖了个小坑，把铜钱放进去，盖上土。扫完台，你又回去看了一眼那个小土包。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          mark(s, 'a2e5_trib_sweep_ashc');
          log(s, 'deed', '扫台时扫出半枚铜钱，你把它埋在坑边。');
        },
      },
    ],
  },
  {
    id: 'a2e5_trib_after_fail',
    once: true,
    scenes: ['tribulation'],
    kicker: '第二幕 · 没成',
    ageMin: 27,
    ageMax: 36,
    title: '第一次没成',
    body: '你上了台，第七道雷落下来时退了半步，脚踩到台边。执事把你扶下来，说没成不算丢人，三十岁前还有两次。你的袖子烧掉半只，手背上起了一串水泡。台下有人站着看，看了一会儿，散了。',
    opts: [
      {
        t: '回去养伤，等下一次（−1 年）',
        res: '伤养了四个月。痂掉之后，手背上留下一片白。你把日子记在墙上，一天一道。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 3);
          mark(s, 'a2e5_trib_after_fail');
          log(s, 'deed', '第一次渡劫没成，你回去养伤，等下一次。');
        },
      },
      {
        t: '当天再上一次（−1 年）',
        res: '执事拦了一下，没拦住。第二回你上到第五道就下来了。手上的泡全破了。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2e5_trib_after_failb');
          log(s, 'deed', '第一次没成，你当天又上了一次台。');
        },
      },
      {
        t: '从此不再上（业力 +1）',
        res: '你把名字从排期的册子上划了。执事没说什么，把册子收进柜里。你的伤好后，手背上的白一直没退。',
        fx: (s) => {
          ensure(s).karma += 1;
          mark(s, 'a2e5_trib_after_failc');
          log(s, 'evil', '第一次渡劫没成，你把自己的名字从排期册上划了。');
        },
      },
    ],
  },
];
