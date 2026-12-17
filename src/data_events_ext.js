/* 灵墟 · 事件卡扩展包 1（协作者内容区：E-02 第一幕·山门/外门日常/少年（16–35 岁）· +45 张；lead 只做接线，勿动 data_act2.js / data_early.js 等已有文件）
 *
 * 写法完全照搬 src/data_act2.js：在数组尾部追加卡，字段只动既有字段。
 * 结构：{ id: 'a2e1_<slug>', once: true, scenes: ['gate'|'plaza'|'map'|'library'|'alchemy'|'sword'|'realm'|'forest'|'tribulation'], ageMin, ageMax, kicker: '第X幕 · 小标题', title, body, opts: [{ t, res, fx }] }
 * 硬性：每张卡必须有代价/取舍（spend(s,1) / 灵石 / 好感− / 业力+ / 失去机会）；数值克制（功德 ≤8、悟 ≤2、业力 ±1、灵石 ±2~4）；log 用 deed/omen/bond/grudge；不新增 NPC/物品/系统字段。
 * 已由 src/life.js 并入 EVENTS 池，写入即生效。规范见 docs/COLLAB_BRIEF_FOR_ASSISTANT.md §7 与 docs/handoff/TASKS_MULTI_AGENT.md。
 * 自检：node --check src/data_events_ext1.js；node scripts/sim-events.mjs 40；临时脚本校验 id 前缀/唯一性/必填字段。
 */
import { ensure, spend, spendLingshi, gainMerit, addLingshi, bond } from './life.js';

const log = (s, kind, text) => {
  const e = ensure(s);
  e.chronicle.push({ year: e.year, kind, text });
};
const mark = (s, k) => {
  ensure(s).story.flags[k] = ensure(s).year;
};

export const EVENTS_EXT = [
  {
    id: 'a2e_fire_seed',
    once: true,
    scenes: ['gate'],
    kicker: '第一幕 · 火房',
    ageMin: 16,
    ageMax: 24,
    title: '火种',
    body: '火房的火不能灭。轮到你守的那一夜，火苗缩到只剩指头大，灶膛底还有一层红。交班的老杂役把火钳递给你，说灭了就自己去丹峰讨火，来回一天。',
    opts: [
      {
        t: '守到天亮（−1 年）',
        res: '天光从灶眼里漏进来的时候，火还亮着。你手背上冻裂了两道口子。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 5);
          mark(s, 'a2e_fire_seed');
          log(s, 'deed', '你在火房守了一夜火，天亮时火还亮着。');
        },
      },
      {
        t: '压一块炭，回屋睡',
        res: '天亮时灶是冷的。老杂役没骂你，把火钳收回去了。',
        fx: (s) => {
          ensure(s).karma += 1;
          mark(s, 'a2e_fire_seedb');
          log(s, 'omen', '火房的火灭了，你压了一块炭回屋睡。');
        },
      },
      {
        t: '把火钳交给小师弟（−1 年）',
        res: '他接过去，没说什么。第二天他眼睛红着，说夜里没敢合眼。你替他补了一班。',
        fx: (s) => {
          spend(s, 1);
          bond(s, 'w_01', -1);
          mark(s, 'a2e_fire_seedc');
          log(s, 'omen', '你把火房的火交给了小师弟，自己回屋睡了。');
        },
      },
    ],
  },
  {
    id: 'a2e_herb_turn',
    once: true,
    scenes: ['alchemy'],
    kicker: '第一幕 · 晒药',
    ageMin: 16,
    ageMax: 23,
    title: '翻席',
    body: '药圃晒药，日头一偏就要翻席。你翻到第三席，底下压着半块干饼，边上是牙印。管圃的说九席都要翻，翻不完明天药就潮。',
    opts: [
      {
        t: '九席翻完（−1 年）',
        res: '翻到第九席，日头已经落到墙外。饼你没动，它在原处又压了一夜。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          ensure(s).wu += 1;
          mark(s, 'a2e_herb_turn');
          log(s, 'deed', '你把药圃九席药都翻了一遍。');
        },
      },
      {
        t: '只翻自己那三席',
        res: '第二天最难的那几席潮了边，管圃的把账记在你们三个人头上。',
        fx: (s) => {
          spendLingshi(s, 3);
          mark(s, 'a2e_herb_turnb');
          log(s, 'omen', '你只翻了自己那三席药，剩下的潮了，赔了三块灵石。');
        },
      },
      {
        t: '先找留饼的人（−1 年）',
        res: '饼是小满留的，她说怕翻席翻到半夜饿。你把饼还她，她掰了一半给你。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 3);
          bond(s, 'xiao', 1);
          mark(s, 'a2e_herb_turnc');
          log(s, 'deed', '你在晒药席底下找到小满留的半块干饼，还给了她。');
        },
      },
    ],
  },
  {
    id: 'a2e_charm_edge',
    once: true,
    scenes: ['library'],
    kicker: '第一幕 · 符纸',
    ageMin: 16,
    ageMax: 26,
    title: '裁歪的那叠',
    body: '符房的纸要裁成三指宽。你裁到一半，卖符的人进来，捏起一叠说这批边歪了，歪的他收，价钱减半。',
    opts: [
      {
        t: '重裁一遍（−1 年）',
        res: '你裁了三十张，指尖磨出薄茧。他对着光看了两张，按原价收下。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 3);
          ensure(s).wu += 1;
          mark(s, 'a2e_charm_edge');
          log(s, 'deed', '你把裁歪的符纸重裁了一遍，按原价卖了出去。');
        },
      },
      {
        t: '减半卖给他（灵石 +2）',
        res: '他数了两块灵石，把歪的那叠卷进袖子，边角露在外面。',
        fx: (s) => {
          addLingshi(s, 2);
          mark(s, 'a2e_charm_edgeb');
          log(s, 'deed', '你把裁歪的符纸减半卖给了卖符的人。');
        },
      },
      {
        t: '不卖了，留着练手',
        res: '你把歪纸抱回屋。画废了十七张，第十八张的符脚是齐的。',
        fx: (s) => {
          ensure(s).wu += 1;
          bond(s, 'fu', -1);
          mark(s, 'a2e_charm_edgec');
          log(s, 'omen', '卖符的人要收你的歪纸，你说不卖了，留着练手。');
        },
      },
    ],
  },
  {
    id: 'a2e_moss_step',
    once: true,
    scenes: ['gate'],
    kicker: '第一幕 · 石阶',
    ageMin: 17,
    ageMax: 27,
    title: '阶上青苔',
    body: '一夜雨后，山门前的石阶绿了一层。早上有两个人滑倒，一个摔了灯，一个摔了匣子。管事的说，明日有人上山，阶要见石色。',
    opts: [
      {
        t: '刷到半夜（−1 年）',
        res: '刷子下去，苔是连着泥一起走的。天亮时阶面发白，像新的。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 5);
          mark(s, 'a2e_moss_step');
          log(s, 'deed', '你把山门前一整段石阶刷到见石色。');
        },
      },
      {
        t: '撒一层灶灰',
        res: '灰是白的，人踩上去一串脚印，反倒看得清。午后一场雨，灰堵了半条排水沟。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 2);
          mark(s, 'a2e_moss_stepb');
          log(s, 'deed', '你在石阶上撒了一层灶灰，午后灰堵了排水沟。');
        },
      },
      {
        t: '只刷最上三级（−1 年）',
        res: '上面三级见了石色，下面还是绿的。第二天又有人滑倒，摔的是自己人。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 3);
          ensure(s).karma += 1;
          mark(s, 'a2e_moss_stepc');
          log(s, 'omen', '你只刷了石阶最上三级，下面又有人滑倒。');
        },
      },
    ],
  },
  {
    id: 'a2e_draw_lots',
    once: true,
    scenes: ['plaza'],
    kicker: '第一幕 · 名额',
    ageMin: 18,
    ageMax: 28,
    title: '签筒',
    body: '外门今年多一个名额，抽签定。签筒摇到最后，剩两根签，一根有字，一根没有。执事说，抽到空的那根，明年再来。',
    opts: [
      {
        t: '抽一根',
        res: '竹签上什么都没有。执事把筒盖上，说去年也是这个位置空着。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2e_draw_lots');
          log(s, 'omen', '外门名额抽签，你抽到一根空签。');
        },
      },
      {
        t: '让他先抽（−1 年）',
        res: '他抽到有字的那根，手抖了一下。第二年你补上了，晚一年。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 6);
          bond(s, 'w_01', 1);
          mark(s, 'a2e_draw_lotsb');
          log(s, 'deed', '外门名额抽签，你让别人先抽。');
        },
      },
      {
        t: '问签是谁削的（−1 年）',
        res: '执事看了你一会儿，说这个问法，往年在别处也有人问过。他把筒收了。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          bond(s, 'chen', -1);
          mark(s, 'a2e_draw_lotsc');
          log(s, 'omen', '你问执事抽签的竹签是谁削的，他把签筒收了。');
        },
      },
    ],
  },
  {
    id: 'a2e_sword_dust',
    once: true,
    scenes: ['sword'],
    kicker: '第一幕 · 剑架',
    ageMin: 17,
    ageMax: 28,
    title: '架上的灰',
    body: '剑冢外间一排剑架，剑都是旧的，灰积得能写字。守剑人每天擦一遍，从最里面那柄开始擦，擦到外间正好天亮。',
    opts: [
      {
        t: '跟着擦一遍（−1 年）',
        res: '她擦过的架子不留痕。你擦完一排，袖子全黑，指缝里也是灰。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          bond(s, 'nvzi', 1);
          mark(s, 'a2e_sword_dust');
          log(s, 'deed', '你跟着守剑人擦了一遍剑架。');
        },
      },
      {
        t: '在灰上写一个字（−1 年）',
        res: '你写完顺手抹了。她进来看了看架子，把布递给你，让你把整排重擦一遍。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          bond(s, 'nvzi', -1);
          mark(s, 'a2e_sword_dustb');
          log(s, 'omen', '你在剑架的灰上写了一个字，又抹掉了。');
        },
      },
      {
        t: '问这些剑换不换（−1 年）',
        res: '她说剑不换，人换。说完接着擦下一排，没抬头。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 3);
          mark(s, 'a2e_sword_dustc');
          log(s, 'deed', '你问守剑人这些旧剑换不换，她说剑不换，人换。');
        },
      },
    ],
  },
  {
    id: 'a2e_lost_junior',
    once: true,
    scenes: ['forest'],
    kicker: '第一幕 · 雾林',
    ageMin: 16,
    ageMax: 24,
    title: '雾里喊人',
    body: '雾起得早。你在林子里听见有人喊你，声音忽远忽近，最后只剩脚步踩断枯枝的响。你手上还拎着半捆柴。',
    opts: [
      {
        t: '循声找过去（−1 年）',
        res: '找到时他蹲在树根下，抱着一捆湿柴，鞋掉了一只。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 6);
          bond(s, 'w_01', 1);
          mark(s, 'a2e_lost_junior');
          log(s, 'deed', '你在雾里找回了一个走散的小师弟。');
        },
      },
      {
        t: '站住，喊他往这边',
        res: '他顺着声音走出来，脸上划了一道，说雾里看不见人。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2e_lost_juniorb');
          log(s, 'deed', '雾里有人走散，你站着喊他往这边走。');
        },
      },
      {
        t: '回山门报信（−1 年）',
        res: '你带人回去时，他已经自己站在门口了，浑身是水，正挨骂。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 3);
          mark(s, 'a2e_lost_juniorc');
          log(s, 'omen', '雾里有人走散，你回山门报信，他自己先回来了。');
        },
      },
    ],
  },
  {
    id: 'a2e_horse_straw',
    once: true,
    scenes: ['map'],
    kicker: '第一幕 · 马棚',
    ageMin: 17,
    ageMax: 27,
    title: '草料',
    body: '马棚的草该换了。管事的说这月草料紧，先紧内门的马。你棚里那匹嚼了半天干秸秆，嘴边一圈白沫。槽底的干秸秆被嚼得发碎，那匹马嘴角挂着白沫，耳朵垂着，蹄子在地上刨了两下。管事的手里拿着账本，指头在草料那一栏上点了点，没说话。',
    opts: [
      {
        t: '拿灵石去换草（灵石 −3）',
        res: '草是新的，带一点潮气。它把脑袋埋进去，嚼了整夜。',
        fx: (s) => {
          spendLingshi(s, 3);
          gainMerit(s, 4);
          mark(s, 'a2e_horse_straw');
          log(s, 'deed', '草料紧，你自己拿灵石给马换了新草。');
        },
      },
      {
        t: '夜里去后山割（−1 年）',
        res: '割到半夜，露水把袖口浸透了。草不干净，你在井边洗了三遍。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 5);
          mark(s, 'a2e_horse_strawb');
          log(s, 'deed', '夜里你去后山给自己的马割了一捆草。');
        },
      },
      {
        t: '照旧喂干秸秆',
        res: '它吃了，第二天照旧把脑袋伸过来。月底它被调去山下拉车。',
        fx: (s) => {
          gainMerit(s, 1);
          mark(s, 'a2e_horse_strawc');
          log(s, 'omen', '草料紧，你照旧给马喂干秸秆，月底它被调去拉车。');
        },
      },
    ],
  },
  {
    id: 'a2e_book_return',
    once: true,
    scenes: ['library'],
    kicker: '第一幕 · 还书',
    ageMin: 16,
    ageMax: 25,
    title: '末页两行字',
    body: '藏经阁借书要押一块灵石。你来还书，管阁的翻到最后一页，说有人在上头添了两行，墨还没干透。',
    opts: [
      {
        t: '认了，赔灵石（灵石 −4）',
        res: '他把押的那块灵石扣下，另收三块。书刷了边，重新上架。',
        fx: (s) => {
          spendLingshi(s, 4);
          gainMerit(s, 3);
          mark(s, 'a2e_book_return');
          log(s, 'deed', '还书时末页多了两行字，你认了，赔了灵石。');
        },
      },
      {
        t: '说这字不是我的',
        res: '他把书收回架上，押的那块灵石没有退。你站在门口看了一会儿。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2e_book_returnb');
          log(s, 'omen', '还书时末页多了两行字，你说不是自己写的。');
        },
      },
      {
        t: '先把那两行抄下来（−1 年）',
        res: '一个年份，一处地名。地名你没听过，跑去问管阁的，他说这地方早没了。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 3);
          mark(s, 'a2e_book_returnc');
          log(s, 'deed', '你还书前抄下了末页多出来的两行字。');
        },
      },
    ],
  },
  {
    id: 'a2e_watch_furnace',
    once: true,
    scenes: ['alchemy'],
    kicker: '第一幕 · 看炉',
    ageMin: 18,
    ageMax: 30,
    title: '三个时辰',
    body: '丹房让你看一炉小火，三个时辰添一次柴。你添到第二次，炉盖边起了一圈水汽，锅底有细响，一声紧过一声。',
    opts: [
      {
        t: '按他说的，不动（−1 年）',
        res: '水汽自己收了。陈执事来时揭盖看了一眼，说这炉算是你的。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          bond(s, 'chen', 1);
          mark(s, 'a2e_watch_furnace');
          log(s, 'deed', '你看了一炉小火，按吩咐没动，炉成了。');
        },
      },
      {
        t: '掀开看一眼（−1 年）',
        res: '气跑了。锅底结了一层黑渣，你用竹片刮了半日。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          mark(s, 'a2e_watch_furnaceb');
          log(s, 'deed', '你看炉时掀了一次盖，气跑了，锅底结了黑渣。');
        },
      },
      {
        t: '去把执事叫来（−1 年）',
        res: '他来了，手在盖上贴一下，说还早。走时把火门关小了一指。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 6);
          mark(s, 'a2e_watch_furnacec');
          log(s, 'deed', '看炉时你去把陈执事叫了来。');
        },
      },
    ],
  },
  {
    id: 'a2e_borrowed_name',
    once: true,
    scenes: ['plaza'],
    kicker: '第一幕 · 记功',
    ageMin: 18,
    ageMax: 30,
    title: '名字在后头',
    body: '大比之后名单贴在照壁上。你挑了一个月的水，记在一个内门师兄名下。他拍你肩膀，说下次带你一回，带你见见内门的饭。',
    opts: [
      {
        t: '去执事那里说清（−1 年）',
        res: '执事翻到那一页，笔尖停了一下，把名字挪了半行。师兄此后没再叫你。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          bond(s, 'zhao', -1);
          mark(s, 'a2e_borrowed_name');
          log(s, 'deed', '你去找执事，把记在师兄名下的活改回自己。');
        },
      },
      {
        t: '算了，等下回',
        res: '下回是明年。名单换了一茬人，还是没有你。',
        fx: (s) => {
          gainMerit(s, 1);
          bond(s, 'zhao', 1);
          mark(s, 'a2e_borrowed_nameb');
          log(s, 'omen', '你的活记在师兄名下，你说算了。');
        },
      },
      {
        t: '把自己的名字划掉（−1 年）',
        res: '划掉之后那份工钱也没了。你在照壁前站了一会儿，风把纸角吹起来。',
        fx: (s) => {
          spend(s, 1);
          spendLingshi(s, 2);
          ensure(s).wu += 1;
          mark(s, 'a2e_borrowed_namec');
          log(s, 'omen', '你把自己的名字从照壁名单上划掉了。');
        },
      },
    ],
  },
  {
    id: 'a2e_night_lamps',
    once: true,
    scenes: ['map'],
    kicker: '第一幕 · 值夜',
    ageMin: 16,
    ageMax: 26,
    title: '第五盏灯',
    body: '值夜要点廊下七盏灯，一盏一盏添油。添到第五盏，灯芯湿了，怎么拨都不亮。前面四盏已经亮着，风一过就晃。廊下的灯盏排成一溜，油壶的壶嘴缺了一角，灯芯草在碟里泡得发软。风从廊柱间穿过来，前头四盏灯的火苗一齐偏向一边。',
    opts: [
      {
        t: '拿自己的油补（灵石 −2）',
        res: '换过油，第五盏亮了，火苗比别的高。你把剩下的半壶揣回屋。',
        fx: (s) => {
          spendLingshi(s, 2);
          gainMerit(s, 4);
          mark(s, 'a2e_night_lamps');
          log(s, 'deed', '值夜时第五盏灯点不着，你拿自己的油补上了。');
        },
      },
      {
        t: '用火折子硬点（−1 年）',
        res: '点着了，冒了半夜的烟。第二天灯罩上一层黑，你刮了半个时辰。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 2);
          ensure(s).karma += 1;
          mark(s, 'a2e_night_lampsb');
          log(s, 'omen', '你用火折子硬点着了第五盏灯，灯罩熏黑了。');
        },
      },
      {
        t: '空着就空着',
        res: '廊下少一盏，走过去那一段是黑的。第二天罚了三块灵石。',
        fx: (s) => {
          spendLingshi(s, 3);
          mark(s, 'a2e_night_lampsc');
          log(s, 'omen', '值夜少点了一盏灯，第二天被罚了灵石。');
        },
      },
    ],
  },
  {
    id: 'a2e_chilblain',
    once: true,
    scenes: ['gate'],
    kicker: '第一幕 · 洗衣',
    ageMin: 16,
    ageMax: 22,
    title: '指节肿了',
    body: '冬天洗衣，手泡在井水里，指节肿成一节一节。药房有冻疮膏，一小盒两块灵石，管事说不值。',
    opts: [
      {
        t: '买一盒（灵石 −2）',
        res: '膏是黑的，抹上去发烫。夜里手痒，你把手压在被子底下。',
        fx: (s) => {
          spendLingshi(s, 2);
          gainMerit(s, 2);
          mark(s, 'a2e_chilblain');
          log(s, 'deed', '冬天洗衣服手冻肿了，你去药房买了一盒冻疮膏。');
        },
      },
      {
        t: '咬着牙接着洗（−1 年）',
        res: '开春时指节消了，留下几个硬疙瘩。握剑的时候硌手。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 3);
          ensure(s).wu += 1;
          mark(s, 'a2e_chilblainb');
          log(s, 'deed', '一整个冬天你都在井边洗衣，手冻出了硬疙瘩。');
        },
      },
      {
        t: '去斋堂讨点油（−1 年）',
        res: '盲厨子摸了你的手，从灶边刮了半碗猪油给你，让你替他挑一担水。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 2);
          bond(s, 'w_09', 1);
          mark(s, 'a2e_chilblainc');
          log(s, 'deed', '你去斋堂讨了半碗猪油抹手，替盲厨子挑了一担水。');
        },
      },
    ],
  },
  {
    id: 'a2e_patch_robe',
    once: true,
    scenes: ['map'],
    kicker: '第一幕 · 补衣',
    ageMin: 16,
    ageMax: 25,
    title: '肘上的洞',
    body: '道袍肘上磨穿了。针线筐里只剩一段灰线，袍子是青的。同屋说灰线在青布上更显，不如不补。',
    opts: [
      {
        t: '就用灰线缝（−1 年）',
        res: '针脚歪歪扭扭，灰线在青布上像一道疤。你自己看着，觉得还行。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 2);
          mark(s, 'a2e_patch_robe');
          log(s, 'deed', '你用一段灰线补了肘上磨穿的洞。');
        },
      },
      {
        t: '去山脚借线（−1 年）',
        res: '阿婆翻出一个小罐，里头七八种线，让你自己挑。走时她塞了个烤芋头。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 3);
          bond(s, 'w_03', 1);
          mark(s, 'a2e_patch_robeb');
          log(s, 'deed', '你下山去阿婆那里借了一段青线补袍子。');
        },
      },
      {
        t: '拿灵石买件新的（灵石 −4）',
        res: '新袍子领口硬，磨脖子。旧的你没扔，压在箱底。',
        fx: (s) => {
          spendLingshi(s, 4);
          gainMerit(s, 1);
          mark(s, 'a2e_patch_robec');
          log(s, 'deed', '你拿灵石买了一件新道袍，旧的压在箱底。');
        },
      },
    ],
  },
  {
    id: 'a2e_well_rope',
    once: true,
    scenes: ['plaza'],
    kicker: '第一幕 · 井',
    ageMin: 17,
    ageMax: 27,
    title: '绳断在水面',
    body: '井绳断在离水面三尺的地方，桶沉下去了。打水的人排了一串，都看着井口，谁也不动。天快黑了。',
    opts: [
      {
        t: '顺着井壁下去（−1 年）',
        res: '井水冷得像刀。你摸到桶梁，提上来时浑身滴水，排队的人让开一条路。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 5);
          ensure(s).wu += 1;
          mark(s, 'a2e_well_rope');
          log(s, 'deed', '井绳断了，你顺着井壁下去把桶提了上来。');
        },
      },
      {
        t: '去库房要新绳（−1 年）',
        res: '库房说绳子要批，你等了一天。新绳换上去，排队的人已经散了。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          mark(s, 'a2e_well_ropeb');
          log(s, 'deed', '井绳断了，你去库房要了一根新的。');
        },
      },
      {
        t: '说等管事的来',
        res: '管事的是第三天来的。那三天，大伙去后山溪里打水。',
        fx: (s) => {
          gainMerit(s, 1);
          mark(s, 'a2e_well_ropec');
          log(s, 'omen', '井绳断了，你说等管事的来，三天没人修。');
        },
      },
    ],
  },
  {
    id: 'a2e_ash_taro',
    once: true,
    scenes: ['map'],
    kicker: '第一幕 · 炭盆',
    ageMin: 16,
    ageMax: 24,
    title: '埋两个芋头',
    body: '值夜冷，你往炭盆底下埋了两个芋头。熟了掰开，热气直冲手。门口站着个人，一直没进来，靴子上全是泥。',
    opts: [
      {
        t: '分他一个',
        res: '他接过去，烫得在手里倒了两下。吃完说了句谢谢，走了。',
        fx: (s) => {
          gainMerit(s, 3);
          bond(s, 'peiqi', 1);
          mark(s, 'a2e_ash_taro');
          log(s, 'deed', '值夜烤的两个芋头，你分了一个给门口站着的人。');
        },
      },
      {
        t: '两个都给他（−1 年）',
        res: '他蹲在门槛上吃完，把皮收进袖子带走了。你饿了一夜。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          bond(s, 'peiqi', 2);
          mark(s, 'a2e_ash_tarob');
          log(s, 'deed', '你把两个烤芋头都给了门口那个人。');
        },
      },
      {
        t: '自己吃了',
        res: '他站到芋头凉透了才走。炭盆里剩两个空壳，黑得看不出形状。',
        fx: (s) => {
          gainMerit(s, 1);
          mark(s, 'a2e_ash_taroc');
          log(s, 'omen', '门口有人站着，你把自己的两个烤芋头吃完了。');
        },
      },
    ],
  },
  {
    id: 'a2e_gate_register',
    once: true,
    scenes: ['gate'],
    kicker: '第一幕 · 山门',
    ageMin: 18,
    ageMax: 28,
    title: '不肯报名的人',
    body: '山门登记簿要写名字和来意。午后来了个人，不肯报名，只说来还东西。斗笠压得低，看不清年纪。',
    opts: [
      {
        t: '按规矩不让进（−1 年）',
        res: '他在门外站到落雪，把东西放在门槛上走了。是个布包，很轻。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          mark(s, 'a2e_gate_register');
          log(s, 'deed', '山门来了个不肯报名的人，你按规矩没让他进。');
        },
      },
      {
        t: '放他进去，记一笔',
        res: '你在簿上写了「一人，未名」。执事后来翻了那一页，什么也没问。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 2);
          ensure(s).karma += 1;
          mark(s, 'a2e_gate_registerb');
          log(s, 'omen', '你放一个不肯报名的人进了山门，簿上写了「未名」。');
        },
      },
      {
        t: '去问守剑人（−1 年）',
        res: '她过来看了一眼斗笠，说不认识，转身回了剑冢。那人也走了。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 3);
          bond(s, 'nvzi', 1);
          mark(s, 'a2e_gate_registerc');
          log(s, 'deed', '山门来了个不肯报名的人，你去问了守剑人。');
        },
      },
    ],
  },
  {
    id: 'a2e_stone_lock',
    once: true,
    scenes: ['plaza'],
    kicker: '第一幕 · 练力',
    ageMin: 18,
    ageMax: 30,
    title: '缺柄的石锁',
    body: '外门练力气用石锁。最重那对缺了柄，没人抬得动。你练到第三年，能把它提离地半尺，只能半尺。',
    opts: [
      {
        t: '再练一年（−1 年）',
        res: '第二年春天，你能提着它走三步。第三步落脚时，掌心裂了。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 3);
          mark(s, 'a2e_stone_lock');
          log(s, 'deed', '你练了一年缺柄的石锁，能提着走三步了。');
        },
      },
      {
        t: '找铁匠补柄（灵石 −3）',
        res: '铁匠把柄焊上，说这石头里有铁，怪不得沉。补完更重了。',
        fx: (s) => {
          spendLingshi(s, 3);
          gainMerit(s, 3);
          mark(s, 'a2e_stone_lockb');
          log(s, 'deed', '你找铁匠给石锁补了个柄。');
        },
      },
      {
        t: '换轻的那对',
        res: '轻的那对抬得起来，抬多了不涨力气。缺柄的还在墙角，没人动。',
        fx: (s) => {
          gainMerit(s, 1);
          mark(s, 'a2e_stone_lockc');
          log(s, 'omen', '你换了一对轻的石锁，缺柄的那对留在墙角。');
        },
      },
    ],
  },
  {
    id: 'a2e_hilt_cord',
    once: true,
    scenes: ['sword'],
    kicker: '第一幕 · 比试前',
    ageMin: 18,
    ageMax: 32,
    title: '缠绳松了',
    body: '明日外门比试。夜里你把剑拔出来又插回去三回，剑柄的缠绳松了，握上去打滑。屋里没有新绳。',
    opts: [
      {
        t: '拆了重缠（−1 年）',
        res: '旧绳里有汗和灰。你缠到指头酸，握上去到底踏实了些。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 3);
          ensure(s).wu += 1;
          mark(s, 'a2e_hilt_cord');
          log(s, 'deed', '比试前夜你把剑柄的缠绳拆了重缠。');
        },
      },
      {
        t: '去剑冢坐一夜（−1 年）',
        res: '剑冢里没有灯。守剑人从里间出来一次，把一个线团放在你脚边，又进去了。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          bond(s, 'nvzi', 1);
          mark(s, 'a2e_hilt_cordb');
          log(s, 'deed', '比试前夜你在剑冢坐了一夜，守剑人给了你一个线团。');
        },
      },
      {
        t: '不缠了，早些睡',
        res: '第二天第三招剑脱了手。捡起来时，掌心里一道红印。',
        fx: (s) => {
          gainMerit(s, 1);
          ensure(s).karma += 1;
          mark(s, 'a2e_hilt_cordc');
          log(s, 'omen', '比试前夜你没缠剑柄，第二天剑脱了手。');
        },
      },
    ],
  },
  {
    id: 'a2e_duel_lost',
    once: true,
    scenes: ['sword'],
    kicker: '第一幕 · 输招',
    ageMin: 18,
    ageMax: 32,
    title: '输在第三步',
    body: '比试输了，输在第三步。对手收剑时扶了你一把，掌心是热的。台下有人在笑，笑完就散了。',
    opts: [
      {
        t: '回去再练（−1 年）',
        res: '你把那三步拆开练了半年。第三步还是慢，但不摔了。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 4);
          mark(s, 'a2e_duel_lost');
          log(s, 'deed', '比试输在第三步，你回去把那三步拆开练了半年。');
        },
      },
      {
        t: '说这一剑不算',
        res: '裁判看了你一眼，把记分的木牌翻了个面。对手没说话，走了。',
        fx: (s) => {
          ensure(s).karma += 1;
          gainMerit(s, 1);
          bond(s, 'baitang', -1);
          mark(s, 'a2e_duel_lostb');
          log(s, 'evil', '你输了比试，说对手那一剑不算。');
        },
      },
      {
        t: '问他那一步怎么走（−1 年）',
        res: '他站在阶上比划了两遍，说这一步他娘教的。说完自己愣了一下。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 2;
          bond(s, 'baitang', 1);
          mark(s, 'a2e_duel_lostc');
          log(s, 'deed', '你向赢了你的对手请教那一步怎么走。');
        },
      },
    ],
  },
  {
    id: 'a2e_copy_rules',
    once: true,
    scenes: ['library'],
    kicker: '第一幕 · 罚抄',
    ageMin: 16,
    ageMax: 26,
    title: '抄到第七遍',
    body: '犯了门规，罚抄十遍。抄到第七遍，纸不够了，管事的说自己去裁，别拿裁坏的凑数。',
    opts: [
      {
        t: '裁纸抄完（−1 年）',
        res: '裁纸刀不快，边毛。第十遍的最后一笔，天已经亮了。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          mark(s, 'a2e_copy_rules');
          log(s, 'deed', '你裁纸把门规抄满了十遍。');
        },
      },
      {
        t: '九遍就交',
        res: '管事的一遍遍数，数到第九遍抬眼看了你一下，把纸收了。',
        fx: (s) => {
          ensure(s).karma += 1;
          gainMerit(s, 1);
          mark(s, 'a2e_copy_rulesb');
          log(s, 'omen', '门规罚抄十遍，你交了九遍。');
        },
      },
      {
        t: '留一份自己收着（−1 年）',
        res: '你把自己抄的那份留下，压在箱底。执法长老知道后，只说了一句：留着也好。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          bond(s, 'elder_03', -1);
          mark(s, 'a2e_copy_rulesc');
          log(s, 'omen', '罚抄的门规你留了一份自己收着。');
        },
      },
    ],
  },
  {
    id: 'a2e_firewood_count',
    once: true,
    scenes: ['forest'],
    kicker: '第一幕 · 交柴',
    ageMin: 16,
    ageMax: 24,
    title: '少一捆',
    body: '交柴要数捆。你数到第二十捆，管事的说少一捆，昨天也这样，前天也这样。捆是你自己扎的。',
    opts: [
      {
        t: '再上山补一捆（−1 年）',
        res: '回来时天黑了，第二十一捆是湿的。管事的在单子上按了个手印。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 3);
          mark(s, 'a2e_firewood_count');
          log(s, 'deed', '交柴说少一捆，你又上山补了一捆。');
        },
      },
      {
        t: '跟他一起再数（−1 年）',
        res: '数到第十九捆时，他从柴堆后踢出一捆，说是滚进去了。数目对上了。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 2);
          ensure(s).wu += 1;
          mark(s, 'a2e_firewood_countb');
          log(s, 'deed', '交柴说少一捆，你和他一起重新数了一遍。');
        },
      },
      {
        t: '认了，扣工钱（灵石 −2）',
        res: '扣钱的时候他没抬头。你抱着空绳下山，绳上还沾着松脂。',
        fx: (s) => {
          spendLingshi(s, 2);
          gainMerit(s, 1);
          mark(s, 'a2e_firewood_countc');
          log(s, 'omen', '交柴说少一捆，你认了，被扣了两块灵石。');
        },
      },
    ],
  },
  {
    id: 'a2e_roof_leak',
    once: true,
    scenes: ['map'],
    kicker: '第一幕 · 漏雨',
    ageMin: 18,
    ageMax: 28,
    title: '滴在枕边',
    body: '屋顶漏了，雨从梁上滴到枕边，一夜能接半盆。同屋的说去年他补过，补不住。瓦在库房，要批。枕边的盆里已经积了半盆水，水面上浮着几根从梁上掉下来的碎草。同屋的人翻了翻身，把被子往墙根挪了挪，床板吱了一声。梁上垂下来一根草绳，绳头已经被水泡胀了。屋角的木盆空着，盆底积着一点干了的泥。',
    opts: [
      {
        t: '自己上房揭瓦（−1 年）',
        res: '揭到第三片，底下是空的。你拿泥垫了垫，雨停在半夜。天亮时，瓦缝里的泥裂开了一道细缝。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          mark(s, 'a2e_roof_leak');
          log(s, 'deed', '屋里漏雨，你自己上房揭瓦补了一处。');
        },
      },
      {
        t: '把床挪开',
        res: '夜里水滴在空处，声音比滴在枕边更响。你听了一整夜。天没亮，你就起来把床挪回去了。',
        fx: (s) => {
          gainMerit(s, 1);
          mark(s, 'a2e_roof_leakb');
          log(s, 'omen', '屋顶漏雨，你把床挪开了。');
        },
      },
      {
        t: '拿灵石请人修（灵石 −4）',
        res: '来的是个老杂役，爬上去看了一圈，说这梁十年没换过。修完他收了钱，没喝水。他下梯子时踩掉一片瓦，碎在墙根。',
        fx: (s) => {
          spendLingshi(s, 4);
          gainMerit(s, 3);
          mark(s, 'a2e_roof_leakc');
          log(s, 'deed', '屋顶漏雨，你拿灵石请人修了。');
        },
      },
    ],
  },
  {
    id: 'a2e_dregs',
    once: true,
    scenes: ['alchemy'],
    kicker: '第一幕 · 药渣',
    ageMin: 17,
    ageMax: 27,
    title: '渣里半片丹',
    body: '丹房倒的药渣堆在墙根，晒干了能当柴烧。你捡了一筐，翻到筐底有半片没化开的丹，边上是齐的。',
    opts: [
      {
        t: '交回丹房（−1 年）',
        res: '陈执事捏着那半片看了很久，问你在哪一堆捡的。他亲自去翻了那堆渣。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          bond(s, 'chen', 1);
          mark(s, 'a2e_dregs');
          log(s, 'deed', '你在药渣里捡到半片丹，交回了丹房。');
        },
      },
      {
        t: '自己留着',
        res: '你把它包在纸里。夜里拿出来看，断面上有一层细纹，像树的年轮。',
        fx: (s) => {
          ensure(s).wu += 1;
          ensure(s).karma += 1;
          mark(s, 'a2e_dregsb');
          log(s, 'omen', '你在药渣里捡到半片丹，自己留下了。');
        },
      },
      {
        t: '扔回渣堆',
        res: '渣堆第二天被拉去烧了。你站在灶边，闻见一股甜味。',
        fx: (s) => {
          gainMerit(s, 1);
          mark(s, 'a2e_dregsc');
          log(s, 'omen', '你把捡到的半片丹扔回了药渣堆。');
        },
      },
    ],
  },
  {
    id: 'a2e_field_worms',
    once: true,
    scenes: ['forest'],
    kicker: '第一幕 · 灵田',
    ageMin: 16,
    ageMax: 26,
    title: '叶背的虫',
    body: '灵田的叶子背面爬满小青虫，捏一只一股绿水。有人说撒灰，有人说等鸟。老农说这田今年第三茬了。',
    opts: [
      {
        t: '一只只捏（−1 年）',
        res: '捏到晌午，指甲缝全绿。洗了三遍，还有一股草腥味。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          ensure(s).wu += 1;
          mark(s, 'a2e_field_worms');
          log(s, 'deed', '灵田生虫，你一只只捏了一上午。');
        },
      },
      {
        t: '撒一层灰（灵石 −2）',
        res: '灰是跟灶房换的。虫少了，叶子也焦了边，割下来喂鸡，鸡不吃。',
        fx: (s) => {
          spendLingshi(s, 2);
          gainMerit(s, 3);
          mark(s, 'a2e_field_wormsb');
          log(s, 'deed', '灵田生虫，你拿灵石换了一担灶灰撒上。');
        },
      },
      {
        t: '等鸟来',
        res: '鸟来了，落在田埂上，吃的是刚灌浆的谷子。虫还在叶背。',
        fx: (s) => {
          gainMerit(s, 1);
          mark(s, 'a2e_field_wormsc');
          log(s, 'omen', '灵田生虫，你说等鸟来，鸟吃的是谷子。');
        },
      },
    ],
  },
  {
    id: 'a2e_stall_half',
    once: true,
    scenes: ['plaza'],
    kicker: '第一幕 · 看摊',
    ageMin: 18,
    ageMax: 30,
    title: '半个时辰',
    body: '剑市上替人看半个时辰的摊。摊上七枚旧符，标价不一样，最贵那张缺了个角，压在最底下。',
    opts: [
      {
        t: '按标价卖，不问',
        res: '卖出去两张，灵石收在木匣里。摊主回来数了数，多看了你一眼。',
        fx: (s) => {
          addLingshi(s, 3);
          gainMerit(s, 2);
          mark(s, 'a2e_stall_half');
          log(s, 'deed', '你替人看了半个时辰的符摊，卖出两张。');
        },
      },
      {
        t: '告诉他缺角那张（−1 年）',
        res: '买主把符对着光看了半天，最后买了别的。摊主回来，把那张挪到明面上。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 5);
          bond(s, 'fu', 1);
          mark(s, 'a2e_stall_halfb');
          log(s, 'deed', '看摊时你告诉买主，最贵那张符缺了个角。');
        },
      },
      {
        t: '自己买下缺角的（灵石 −3）',
        res: '摊主回来时你已经把灵石放在匣里。他捏起那张符看了看，说这张本来不要钱。',
        fx: (s) => {
          spendLingshi(s, 3);
          ensure(s).wu += 1;
          mark(s, 'a2e_stall_halfc');
          log(s, 'deed', '你买下了摊上缺角的那张旧符。');
        },
      },
    ],
  },
  {
    id: 'a2e_exam_eve',
    once: true,
    scenes: ['plaza'],
    kicker: '第一幕 · 考核',
    ageMin: 20,
    ageMax: 32,
    title: '三样都会一点',
    body: '外门考核考三样：识药、背经、过招。你三样都会一点，三样都差一点。明天卯时开始，今夜没人管你。',
    opts: [
      {
        t: '通夜背经（−1 年）',
        res: '背到天亮，嗓子哑了。识药那一场把两味药认反了。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 3);
          mark(s, 'a2e_exam_eve');
          log(s, 'deed', '考核前夜你通夜背经，第二天认错了两味药。');
        },
      },
      {
        t: '只练过招（−1 年）',
        res: '过招赢了，背经那一场交了半张白纸。教习看了看，没说话。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 3);
          ensure(s).karma += 1;
          mark(s, 'a2e_exam_eveb');
          log(s, 'deed', '考核前夜你只练了过招，背经交了半张白纸。');
        },
      },
      {
        t: '睡一觉，看着办',
        res: '三样都过了，三样都是末等。名次贴出来时，你站在最后一行。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2e_exam_evec');
          log(s, 'omen', '考核前夜你睡了一觉，三样都过了，都是末等。');
        },
      },
    ],
  },
  {
    id: 'a2e_snore_room',
    once: true,
    scenes: ['map'],
    kicker: '第一幕 · 同屋',
    ageMin: 16,
    ageMax: 24,
    title: '磨石头的声音',
    body: '同屋打呼，像有人在磨石头。你翻到后半夜，起来坐在门槛上，山里的风是凉的。屋里那声音一直没停。',
    opts: [
      {
        t: '坐到天亮（−1 年）',
        res: '天亮时你听出那呼声明明有起有落，像在数什么。白天你补了一觉，误了点卯。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2e_snore_room');
          log(s, 'deed', '同屋打呼，你在门槛上坐了一夜。');
        },
      },
      {
        t: '推他一下',
        res: '他翻了个身，停了半刻，接着响。第二天他说梦见有人推他下山。',
        fx: (s) => {
          gainMerit(s, 1);
          bond(s, 'w_01', -1);
          mark(s, 'a2e_snore_roomb');
          log(s, 'omen', '同屋打呼，你推了他一下。');
        },
      },
      {
        t: '去柴房睡（−1 年）',
        res: '柴房有虫，咬了一夜的腿。早上你抱着柴从柴房出来，被人当成勤快的。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 2);
          mark(s, 'a2e_snore_roomc');
          log(s, 'deed', '同屋打呼，你抱着被子去柴房睡了一夜。');
        },
      },
    ],
  },
  {
    id: 'a2e_first_cave',
    once: true,
    scenes: ['realm'],
    kicker: '第一幕 · 洞府',
    ageMin: 20,
    ageMax: 32,
    title: '第一间洞府',
    body: '分给你的洞府在半山，石壁上有一道旧裂缝，风从缝里进来。前任主人留下一张草席，席边烧焦了一块。',
    opts: [
      {
        t: '把缝堵上（−1 年）',
        res: '你搬了三天石头，缝堵住了，屋里反而潮。草席上的焦痕开始发霉。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 3);
          mark(s, 'a2e_first_cave');
          log(s, 'deed', '你搬石头把洞府石壁上的缝堵了。');
        },
      },
      {
        t: '留着缝，风能带走潮气',
        res: '夜里风响，像有人在低声说话。你听着听着就睡着了。',
        fx: (s) => {
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2e_first_caveb');
          log(s, 'deed', '洞府石壁有缝，你没堵，留着过风。');
        },
      },
      {
        t: '去问前任搬去哪了（−1 年）',
        res: '管事的说不知道，只说那人走的时候，草席都没带走。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          mark(s, 'a2e_first_cavec');
          log(s, 'omen', '你问管事的，洞府前任搬去了哪里。');
        },
      },
    ],
  },
  {
    id: 'a2e_mirror_dust',
    once: true,
    scenes: ['realm'],
    kicker: '第一幕 · 铜镜',
    ageMin: 22,
    ageMax: 34,
    title: '镜上一层灰',
    body: '洞府墙角有一面旧铜镜，比手掌大些，蒙着一层灰。你擦掉一半，镜子里的人比你先停了手。镜面擦开的那半露出暗黄的铜色，没擦的那半映着窗外的天光，蒙着一层细灰。你抬手时，指尖在镜面上留下两道印，灰沾了满指。',
    opts: [
      {
        t: '全擦干净（−1 年）',
        res: '镜子照得很清楚，连耳边新长的白发都照出来了。你把它翻了个面。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2e_mirror_dust');
          log(s, 'deed', '你把洞府里的旧铜镜擦干净了。');
        },
      },
      {
        t: '擦一半，坐到天亮（−1 年）',
        res: '镜面一半明一半暗。你坐到天亮，看清的始终是半边脸。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          mark(s, 'a2e_mirror_dustb');
          log(s, 'omen', '旧铜镜你只擦了一半，在镜前坐了一夜。');
        },
      },
      {
        t: '拿它换灵石（灵石 +3）',
        res: '收旧货的给了三块灵石，说铜是好铜，就是太薄。你把三块灵石收进袖子，脚步比来时快。',
        fx: (s) => {
          addLingshi(s, 3);
          mark(s, 'a2e_mirror_dustc');
          log(s, 'deed', '你把洞府里那面旧铜镜卖了三块灵石。');
        },
      },
    ],
  },
  {
    id: 'a2e_cave_water',
    once: true,
    scenes: ['realm'],
    kicker: '第一幕 · 渗水',
    ageMin: 19,
    ageMax: 30,
    title: '墙角的水',
    body: '洞里墙角渗水，一夜能积半指。水是清的，尝着有点甜。你在墙上找到源头，是一道细如发丝的缝。',
    opts: [
      {
        t: '凿开看（−1 年）',
        res: '凿进去两寸，石头是湿的，里头空。你把凿开的洞又用泥封了。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          mark(s, 'a2e_cave_water');
          log(s, 'deed', '洞府墙角渗水，你顺着缝凿进去两寸。');
        },
      },
      {
        t: '接起来用（−1 年）',
        res: '你放了个瓦罐，一天接一罐。喝了两年，再没去井边挑过水。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 3);
          mark(s, 'a2e_cave_waterb');
          log(s, 'deed', '你把洞府墙角渗的水接起来喝。');
        },
      },
      {
        t: '报给管事的',
        res: '他来看了一眼，说你运气好，这屋子以前没人肯住。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2e_cave_waterc');
          log(s, 'omen', '洞府渗水，你报给了管事的。');
        },
      },
    ],
  },
  {
    id: 'a2e_next_door',
    once: true,
    scenes: ['realm'],
    kicker: '第一幕 · 隔壁',
    ageMin: 24,
    ageMax: 35,
    title: '隔壁的脚步',
    body: '隔壁洞府空了半年，这月有人住进来。夜里脚步来回走到三更，停下时正好在你石壁那一边。',
    opts: [
      {
        t: '敲门问一声（−1 年）',
        res: '开门的是个瘦高的人，眼下一片青。他说在走动数息，数到三千就睡。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2e_next_door');
          log(s, 'deed', '你去敲了隔壁洞府的门，问那人为什么走到三更。');
        },
      },
      {
        t: '拿石头垫在墙边',
        res: '脚步还是听得见，只是不贴着耳朵了。你睡了半年来第一个整觉。',
        fx: (s) => {
          gainMerit(s, 1);
          mark(s, 'a2e_next_doorb');
          log(s, 'omen', '隔壁夜里走动，你拿石头垫在墙边。');
        },
      },
      {
        t: '跟着他一起走（−1 年）',
        res: '你在他门前的那段廊上走，走到两千步，腿就酸了。他在墙那边一直没停。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 2;
          mark(s, 'a2e_next_doorc');
          log(s, 'deed', '夜里隔壁有人在走动，你也跟着走了一夜。');
        },
      },
    ],
  },
  {
    id: 'a2e_carry_stones',
    once: true,
    scenes: ['tribulation'],
    kicker: '第一幕 · 台下',
    ageMin: 18,
    ageMax: 30,
    title: '抬石头上台',
    body: '渡劫台要修，缺人抬石头。石是青的，一块比一块沉。守台老人坐在台阶上数，数错了就从头数。',
    opts: [
      {
        t: '抬到天黑（−1 年）',
        res: '最后一趟你腿抖，石头在肩上滑了半寸。老人在上头喊：稳住。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 5);
          bond(s, 'laozu', 1);
          mark(s, 'a2e_carry_stones');
          log(s, 'deed', '你替渡劫台抬了一天石头。');
        },
      },
      {
        t: '问他数到第几块了',
        res: '他说不知道，数着数着就乱了。说完又从头数起。',
        fx: (s) => {
          gainMerit(s, 2);
          ensure(s).wu += 1;
          mark(s, 'a2e_carry_stonesb');
          log(s, 'deed', '抬石头时你问守台老人数到第几块了。');
        },
      },
      {
        t: '挑小的抬',
        res: '小的轻，抬了两趟被老人看见了。他没说什么，把大的挪到自己脚边。',
        fx: (s) => {
          gainMerit(s, 1);
          bond(s, 'laozu', -1);
          mark(s, 'a2e_carry_stonesc');
          log(s, 'omen', '抬石头时你挑了小的，守台老人把大的挪到自己脚边。');
        },
      },
    ],
  },
  {
    id: 'a2e_count_steps',
    once: true,
    scenes: ['tribulation'],
    kicker: '第一幕 · 上台',
    ageMin: 20,
    ageMax: 34,
    title: '三百六十级',
    body: '有人上台要一级一级数。守台老人说数错了会摔。你数到一百二十级，前头有人下来，你忘了数到几。',
    opts: [
      {
        t: '从头再数（−1 年）',
        res: '第二遍数到三百六十，正好踩上最后一级。老人在上头点了下头。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 4);
          bond(s, 'laozu', 1);
          mark(s, 'a2e_count_steps');
          log(s, 'deed', '你上台时忘了数到几，退回去重新数了一遍。');
        },
      },
      {
        t: '不数了，直接上',
        res: '你走得很稳，一级没落。老人说你运气好，运气好用一次少一次。',
        fx: (s) => {
          ensure(s).karma += 1;
          gainMerit(s, 1);
          mark(s, 'a2e_count_stepsb');
          log(s, 'omen', '上台时你没数台阶，一路走了上去。');
        },
      },
      {
        t: '问老人数过几回（−1 年）',
        res: '他说数了六十年，只有一回数是准的。那回他没上去。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 3);
          mark(s, 'a2e_count_stepsc');
          log(s, 'deed', '你问守台老人数过几回台阶。');
        },
      },
    ],
  },
  {
    id: 'a2e_test_wind',
    once: true,
    scenes: ['tribulation'],
    kicker: '第一幕 · 试风',
    ageMin: 22,
    ageMax: 35,
    title: '台上没有风',
    body: '你第一次站上渡劫台。台上没有风，衣角却是动的。老人说过，这里的风从下往上吹。',
    opts: [
      {
        t: '站到腿麻（−1 年）',
        res: '风从脚底往上钻，钻到膝盖就散了。你站到日头偏西，腿麻得走不下台阶。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 4);
          mark(s, 'a2e_test_wind');
          log(s, 'deed', '你第一次站上渡劫台，站到腿麻。');
        },
      },
      {
        t: '蹲下来摸台面',
        res: '石面是温的，像刚有人躺过。你摸到一道很深的刻痕，横着，没有字。',
        fx: (s) => {
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2e_test_windb');
          log(s, 'deed', '你在渡劫台上蹲下来，摸到一道很深的刻痕。');
        },
      },
      {
        t: '看一眼就下去',
        res: '你下去时踩空了一级，扶住栏杆才站稳。老人在下面看着，没说话。',
        fx: (s) => {
          gainMerit(s, 1);
          mark(s, 'a2e_test_windc');
          log(s, 'omen', '你第一次上渡劫台，看了一眼就下来了。');
        },
      },
    ],
  },
  {
    id: 'a2e_salt_cart',
    once: true,
    scenes: ['gate'],
    kicker: '第一幕 · 送盐',
    ageMin: 17,
    ageMax: 28,
    title: '称少了两斤',
    body: '山下送上来的盐，过秤时少了两斤。赶车的人说路上颠，撒了。管事的让你看着他，把车卸完再走。',
    opts: [
      {
        t: '看他把车卸完（−1 年）',
        res: '卸到底，车板上有一层白。他用手抹了抹，抹进自己袖子里。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          mark(s, 'a2e_salt_cart');
          log(s, 'deed', '送盐的车少了两斤，你看着他把车卸完。');
        },
      },
      {
        t: '让他走，我来补（灵石 −3）',
        res: '他连说了两句好话，鞭子一甩就走了。管事的说你傻，也没让你赔。',
        fx: (s) => {
          spendLingshi(s, 3);
          gainMerit(s, 4);
          mark(s, 'a2e_salt_cartb');
          log(s, 'deed', '送盐的车少了两斤，你让他走，自己补了钱。');
        },
      },
      {
        t: '搜他的车',
        res: '车里什么都没有，只有一件旧棉袄。他站在旁边看着你，一言不发。',
        fx: (s) => {
          ensure(s).karma += 1;
          gainMerit(s, 1);
          mark(s, 'a2e_salt_cartc');
          log(s, 'omen', '送盐的车少了两斤，你搜了他的车。');
        },
      },
    ],
  },
  {
    id: 'a2e_old_drum',
    once: true,
    scenes: ['gate'],
    kicker: '第一幕 · 门房',
    ageMin: 18,
    ageMax: 28,
    title: '门房的老鼓',
    body: '门房挂着一面老鼓，报事用的。鼓皮松了，敲下去像拍被子。管事的说这鼓比他岁数大，敲得响就行。',
    opts: [
      {
        t: '绷一绷鼓皮（−1 年）',
        res: '你用热水烫了一圈，鼓皮绷紧，声音脆得吓人。第二天全山门都听见报事。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          mark(s, 'a2e_old_drum');
          log(s, 'deed', '你把门房那面老鼓的鼓皮绷紧了。');
        },
      },
      {
        t: '就这么敲',
        res: '报事的时候人来得慢。有一次来晚了，山门外的人已经走了。',
        fx: (s) => {
          gainMerit(s, 1);
          mark(s, 'a2e_old_drumb');
          log(s, 'omen', '门房的鼓皮松了，你就那么敲。');
        },
      },
      {
        t: '问他鼓是哪年的（−1 年）',
        res: '他说这鼓是上一批人留下的，鼓腔里塞过东西，掏出来是一把没刃的刀。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2e_old_drumc');
          log(s, 'deed', '你问门房的老鼓是哪年的，他把鼓腔里的旧刀掏了出来。');
        },
      },
    ],
  },
  {
    id: 'a2e_three_herbs',
    once: true,
    scenes: ['alchemy'],
    kicker: '第一幕 · 分药',
    ageMin: 17,
    ageMax: 28,
    title: '三味长得像',
    body: '丹房分药，三味药长得几乎一样：叶、茎、根都一样，只有断口的味道不同。你手里有一百三十七株。',
    opts: [
      {
        t: '一株一株闻（−1 年）',
        res: '分到第七十株，鼻子已经不辨味了。你含了一口凉水，接着分。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 4);
          mark(s, 'a2e_three_herbs');
          log(s, 'deed', '丹房分药，你把一百三十七株一株株闻过。');
        },
      },
      {
        t: '按叶子大小分',
        res: '分得快，分错了两把。那一炉丹的颜色不对，销了出去。',
        fx: (s) => {
          ensure(s).karma += 1;
          gainMerit(s, 1);
          spendLingshi(s, 2);
          mark(s, 'a2e_three_herbsb');
          log(s, 'omen', '分药时你按叶子大小分，分错了两把。');
        },
      },
      {
        t: '去问小满（−1 年）',
        res: '小满不看叶子，只把根掰断给你闻，说这三味里有一味是苦的。她教你分辨。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 3);
          bond(s, 'xiao', 1);
          mark(s, 'a2e_three_herbsc');
          log(s, 'deed', '你去问小满怎么分那三味长得一样的药。');
        },
      },
    ],
  },
  {
    id: 'a2e_sift_ash',
    once: true,
    scenes: ['alchemy'],
    kicker: '第一幕 · 筛灰',
    ageMin: 20,
    ageMax: 32,
    title: '灰里还有炭',
    body: '丹房的炉灰要筛过再倒。筛出来的炭渣还能烧一炉小火。管事的说筛不筛随你，反正灰要倒。',
    opts: [
      {
        t: '筛一上午（−1 年）',
        res: '筛出半筐炭渣，手心全是黑的。那一炉小火省了柴。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 3);
          addLingshi(s, 2);
          mark(s, 'a2e_sift_ash');
          log(s, 'deed', '你把丹房的炉灰筛了一上午，筛出半筐炭渣。');
        },
      },
      {
        t: '直接倒',
        res: '灰倒在后坡，风一吹，白的飘起来，像下雪。你站了一会儿。',
        fx: (s) => {
          gainMerit(s, 1);
          mark(s, 'a2e_sift_ashb');
          log(s, 'omen', '丹房的炉灰你没有筛，直接倒了。');
        },
      },
      {
        t: '把筛出的炭留着（−1 年）',
        res: '炭渣你收在自己屋里，冬天烧了三夜。第三夜烧完，屋里有股药味。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 2);
          ensure(s).wu += 1;
          mark(s, 'a2e_sift_ashc');
          log(s, 'deed', '你把筛出来的炭渣收着，冬天烧了三夜。');
        },
      },
    ],
  },
  {
    id: 'a2e_sword_marks',
    once: true,
    scenes: ['sword'],
    kicker: '第一幕 · 剑痕',
    ageMin: 18,
    ageMax: 30,
    title: '墙上的痕',
    body: '剑冢偏殿的墙上有七道剑痕，深浅不一，最深那道齐眉。守剑人每天从墙前过，从不多看一眼。',
    opts: [
      {
        t: '照着痕比划（−1 年）',
        res: '你比到第五道，剑尖够不到底。那道痕的起手比你的高半尺。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 2;
          mark(s, 'a2e_sword_marks');
          log(s, 'deed', '你照着剑冢墙上的七道剑痕比划。');
        },
      },
      {
        t: '问这七道是谁留的（−1 年）',
        res: '她说是七个人。你问七个人现在在哪，她把布收进袖子里走了。你追了半年，没问出第二个字。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          bond(s, 'nvzi', -1);
          mark(s, 'a2e_sword_marksb');
          log(s, 'omen', '你问守剑人墙上七道剑痕是谁留的。');
        },
      },
      {
        t: '用手量一量深浅',
        res: '手指伸进去，最深那道能没过两节。石头是凉的，凉得很匀。',
        fx: (s) => {
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2e_sword_marksc');
          log(s, 'deed', '你用手量了剑冢墙上剑痕的深浅。');
        },
      },
    ],
  },
  {
    id: 'a2e_cloth_under_rack',
    once: true,
    scenes: ['sword'],
    kicker: '第一幕 · 架下',
    ageMin: 20,
    ageMax: 33,
    title: '架下那块布',
    body: '剑架底下压着一块布，边上是黑的，中间还看得出原来是白的。你拽了一下，拽不动，压在架子腿下。',
    opts: [
      {
        t: '把架子抬起一角（−1 年）',
        res: '布抽出来了，是半件旧衣，袖口有补丁。守剑人看了一眼，说放回去。',
        fx: (s) => {
          spend(s, 1);
          bond(s, 'nvzi', -1);
          ensure(s).wu += 1;
          mark(s, 'a2e_cloth_under_rack');
          log(s, 'omen', '你把剑架抬起一角，抽出了底下压着的半件旧衣。');
        },
      },
      {
        t: '不拽了，把灰扫掉',
        res: '扫帚过处，布的边露出来一寸，还是白的。你扫完就走了。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2e_cloth_under_rackb');
          log(s, 'deed', '剑架下压着一块旧布，你没拽，只扫了灰。');
        },
      },
      {
        t: '去问她这是什么（−1 年）',
        res: '她说不记得了。说完蹲下去，把架子腿挪了挪，正好压得更实。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2e_cloth_under_rackc');
          log(s, 'deed', '你问守剑人剑架下那块布是什么，她说不记得了。');
        },
      },
    ],
  },
  {
    id: 'a2e_lib_ladder',
    once: true,
    scenes: ['library'],
    kicker: '第一幕 · 高架',
    ageMin: 16,
    ageMax: 26,
    title: '够不着的那排',
    body: '藏经阁最高一排的书要爬梯子。梯子第四条横档裂了，管阁的说踩着下面那格，别踩第四条。',
    opts: [
      {
        t: '换一条横档（−1 年）',
        res: '你从后院找了块旧木，削到合适，敲进去。管阁的试了试，说以后都能踩了。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          mark(s, 'a2e_lib_ladder');
          log(s, 'deed', '你把藏经阁梯子上裂了的横档换掉了。');
        },
      },
      {
        t: '踩着下面那格够',
        res: '够了三回，第三回脚下一滑，书砸在肩上。书页散了，你捡了半个时辰。',
        fx: (s) => {
          spendLingshi(s, 2);
          gainMerit(s, 2);
          mark(s, 'a2e_lib_ladderb');
          log(s, 'omen', '你踩着梯子下面那格够书，滑了一下，书砸在肩上。');
        },
      },
      {
        t: '不看了，换一排（−1 年）',
        res: '那一排后来没人动过。你另找了一本残的，缺了开头，多花了一年才看懂。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          mark(s, 'a2e_lib_ladderc');
          log(s, 'omen', '梯子坏了，你换了一排书，找了本缺开头的残卷。');
        },
      },
    ],
  },
  {
    id: 'a2e_seed_in_book',
    once: true,
    scenes: ['library'],
    kicker: '第一幕 · 书里',
    ageMin: 18,
    ageMax: 30,
    title: '书页里的草籽',
    body: '翻一本旧书，页间掉出一粒草籽，扁的，已经干了。书是讲灵田的，夹草籽那一页讲的是轮作。',
    opts: [
      {
        t: '种下去看看（−1 年）',
        res: '你在屋后挖了个坑。开春长出一株，叶子细，不认得。秋天它自己枯了。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2e_seed_in_book');
          log(s, 'deed', '你把书页里掉出的草籽种在屋后，长出一株不认得的草。');
        },
      },
      {
        t: '夹回原处',
        res: '你把草籽夹回那一页。以后每次翻到，都还夹在那儿。',
        fx: (s) => {
          gainMerit(s, 1);
          mark(s, 'a2e_seed_in_bookb');
          log(s, 'omen', '你把书页里的草籽夹回了原处。');
        },
      },
      {
        t: '拿去问小满（−1 年）',
        res: '他看了半天，说这不是灵田的种，是野的，能在石头缝里长。他收下了。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          bond(s, 'xiao', 1);
          mark(s, 'a2e_seed_in_bookc');
          log(s, 'deed', '你把书页里的草籽拿去问了小满，她收下了。');
        },
      },
    ],
  },
  {
    id: 'a2e_animal_trap',
    once: true,
    scenes: ['forest'],
    kicker: '第一幕 · 兽夹',
    ageMin: 17,
    ageMax: 28,
    title: '夹住的东西',
    body: '林子里有个兽夹，锈得厉害，夹住了一条后腿。腿还在动，毛是灰的。夹子上没有主的记号。',
    opts: [
      {
        t: '掰开夹子（−1 年）',
        res: '夹簧咬手，你用了两根木棍才撬开。它拖着腿跑了，跑三步回一次头。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 6);
          mark(s, 'a2e_animal_trap');
          log(s, 'deed', '你在林子里掰开一个兽夹，放走了一条灰腿。');
        },
      },
      {
        t: '把夹子拆了带走',
        res: '铁还能用，你拿回屋当了门楔。那条腿最后怎么样了，你没再看。',
        fx: (s) => {
          addLingshi(s, 2);
          gainMerit(s, 1);
          mark(s, 'a2e_animal_trapb');
          log(s, 'omen', '你把林子里的兽夹拆了带回屋，当了门楔。');
        },
      },
      {
        t: '不管，绕过去',
        res: '第二天路过，夹子空了，地上有一圈拖痕，往林子深处去。',
        fx: (s) => {
          ensure(s).karma += 1;
          mark(s, 'a2e_animal_trapc');
          log(s, 'omen', '林子里有个兽夹夹住了东西，你绕了过去。');
        },
      },
    ],
  },
  {
    id: 'a2e_fallen_tree',
    once: true,
    scenes: ['forest'],
    kicker: '第一幕 · 倒木',
    ageMin: 16,
    ageMax: 26,
    title: '横在山道上',
    body: '昨夜风大，一棵树横在山道上，拦了半条路。树心是空的，敲上去有空响。走这条路的人不多。',
    opts: [
      {
        t: '锯开搬走（−1 年）',
        res: '锯到一半，树心里有虫，白白的一层。搬完手上全是虫屎的味道。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 5);
          mark(s, 'a2e_fallen_tree');
          log(s, 'deed', '你把横在山道上的倒树锯开搬走了。');
        },
      },
      {
        t: '从旁边绕',
        res: '绕出来的小路踩了半年，比原来的道还宽。倒树一直在那儿。',
        fx: (s) => {
          gainMerit(s, 1);
          mark(s, 'a2e_fallen_treeb');
          log(s, 'omen', '山道上有倒树，你从旁边绕过去了。');
        },
      },
      {
        t: '看树心里的空（−1 年）',
        res: '空心里塞着一团干草，草里有个鸟窝，蛋已经碎了。你把手上的草屑拍干净。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2e_fallen_treec');
          log(s, 'deed', '你看了山道上倒树的空心，里头有个碎了的鸟窝。');
        },
      },
    ],
  },
];
