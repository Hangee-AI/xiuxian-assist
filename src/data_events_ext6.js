/* 灵墟 · 事件卡扩展包 6（协作者内容区：E-08 五图入口/出口 + 日常 · 暮年 50–80 岁 · 首批 12/24 张，gate/map/realm/tribulation/forest；lead 只做接线，勿动 data_act2.js / data_early.js / data_mid.js 等已有文件）
 *
 * 写法完全照搬 src/data_events_ext3.js 与 src/data_act2.js：在数组里写卡，字段只用既有字段：
 *   { id: 'a2e6_<slug>', once: true, scenes: ['gate'|'plaza'|'map'|'library'|'alchemy'|'sword'|'realm'|'forest'|'tribulation'], ageMin, ageMax, kicker: '第X幕 · 小标题', title, body, opts: [{ t, res, fx }] }
 * 硬性：每张卡必须有代价/取舍（spend(s,1) / 灵石 / 好感− / 业力+ / 失去机会）；数值克制（功德 <=8、悟 <=2、业力 ±1、灵石 ±2~4）；
 *   log kind 只用 deed/bond/evil/omen（life.KIND 里没有 grudge）；不新增 NPC/物品/系统字段；id 前缀 a2e6_，全库唯一。
 * 已由 src/life.js 并入 EVENTS 池，写入即生效。规范见 docs/COLLAB_BRIEF_FOR_ASSISTANT.md §7 与 docs/handoff/TASKS_WAVE3.md。
 * 自检：node --check src/data_events_ext6.js；node scripts/validate-content.mjs；node scripts/sim-events.mjs 40。
 */
import { ensure, spend, gainMerit } from './life.js';

const log = (s, kind, text) => {
  const e = ensure(s);
  e.chronicle.push({ year: e.year, kind, text });
};
const mark = (s, k) => {
  ensure(s).story.flags[k] = ensure(s).year;
};

export const EVENTS_EXT6 = [
  {
    id: 'a2e6_gate_last_enter',
    once: true,
    scenes: ['gate'],
    kicker: '第五幕 · 入山门',
    ageMin: 50,
    ageMax: 78,
    title: '最后一级',
    body: '你回山门。守门的是个年轻人，按规矩问姓名、宗门、来意。你报了自己的名字，他在册子上翻了三遍，没找到。石阶还是九十九级，最后一级的边角被雨水啃掉一块。他说，名字不在册上的，要等执事来认。',
    opts: [
      {
        t: '报当年入门的名字（−1 年）',
        res: '你报了另一个名字。他翻到那一页，抬头看你，又低头看册子。执事来的时候，日头已经偏西。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          mark(s, 'a2e6_gate_last_enter');
          log(s, 'deed', '你回山门报出当年入门的名字，等执事来认。');
        },
      },
      {
        t: '报现在挂名的洞府',
        res: '他找到洞府那一栏，放你进去。你走上石阶，听见他在身后把册子合上。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2e6_gate_last_enterb');
          log(s, 'deed', '你报出挂名的洞府，守门人翻到那一栏放你进去。');
        },
      },
      {
        t: '不进了，在门槛外站一会儿',
        res: '你把包袱放在脚边，坐到日头落。年轻人换岗时给你倒了半碗水，没问名字。',
        fx: (s) => {
          ensure(s).wu += 1;
          gainMerit(s, 3);
          log(s, 'omen', '你没能进山门，在门槛外坐到日头落。');
        },
      },
    ],
  },
  {
    id: 'a2e6_gate_exit_register',
    once: true,
    scenes: ['gate'],
    kicker: '第五幕 · 出山门',
    ageMin: 52,
    ageMax: 80,
    title: '去向一栏',
    body: '出山门要在簿子上写去向。你提笔，门房说，写清楚些，万一有人来找。你想了想，写下一个地名。门房看了一眼，说那地方前年就并到别处了，路也没人修。他把笔帽盖上，等你重写。簿子边上压着一块青石。',
    opts: [
      {
        t: '改成一个还找得到的地方',
        res: '你写了“后山”。门房点点头，说后山好，近。其实你也不知道还回不回来。',
        fx: (s) => {
          gainMerit(s, 3);
          mark(s, 'a2e6_gate_exit_register');
          log(s, 'deed', '出山门时，你把去向改成了后山。');
        },
      },
      {
        t: '不改，就写那个旧地名',
        res: '门房没再劝，把簿子合上。你走出山门，回头看了一眼，他没抬头。',
        fx: (s) => {
          ensure(s).karma += 1;
          mark(s, 'a2e6_gate_exit_registerb');
          log(s, 'evil', '出山门时，你坚持写下已经并掉的旧地名。');
        },
      },
      {
        t: '留空，说没有去向（−1 年）',
        res: '门房把簿子转过去，自己替你写了“访旧”。写完他吹了吹墨，说这样也行。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          log(s, 'deed', '去向一栏你留了空，门房替你写了“访旧”。');
        },
      },
    ],
  },
  {
    id: 'a2e6_map_grey_spots',
    once: true,
    scenes: ['map'],
    kicker: '第五幕 · 上舆图',
    ageMin: 50,
    ageMax: 76,
    title: '灰掉的三个点',
    body: '舆图上你常去的三个点灰了。一个是渡口，一个是旧药铺，还有一个是山道边的茶棚。管图的人说，灰的点去不了，路断了，或者人没了。你手指在灰点上按了按，图上没有反应。旁边还有一条细路，新画的，你没走过。',
    opts: [
      {
        t: '按旧路走，绕远也要去（−1 年）',
        res: '你走了两天，渡口的木桩还在，船没了。你在桩上坐了一会儿，把带来的干粮掰了一半，放在水边。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          mark(s, 'a2e6_map_grey_spots');
          log(s, 'deed', '舆图上灰掉的渡口，你绕远走了一趟，在木桩边留下半块干粮。');
        },
      },
      {
        t: '走那条新画的细路',
        res: '路是新踩出来的，尽头是一片新开的药圃。看圃的人不认识你，问你是不是来买药。',
        fx: (s) => {
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2e6_map_grey_spotsb');
          log(s, 'deed', '你走了舆图上那条新画的细路，尽头是一片新药圃。');
        },
      },
      {
        t: '不去了，把图收起来',
        res: '你把图卷好，放回架上。管图的人说，灰的点过些日子就擦掉了。',
        fx: (s) => {
          gainMerit(s, 1);
          mark(s, 'a2e6_map_grey_spotsc');
          log(s, 'omen', '灰掉的三个点，你一个也没去，把舆图收了起来。');
        },
      },
    ],
  },
  {
    id: 'a2e6_map_return_token',
    once: true,
    scenes: ['map'],
    kicker: '第五幕 · 下舆图',
    ageMin: 50,
    ageMax: 78,
    title: '交回的路引',
    body: '舆图房要收回路引。你手里那张用了三十年，边角磨圆，背面还记着几个地名，字被汗浸得发淡。管图的人把新路引推过来，说旧的留着也没用，规矩是要销掉。你摸着背面最后一行字，那是你自己写的。',
    opts: [
      {
        t: '交回，看着他销掉',
        res: '他在旧路引上划了一道，扔进纸篓。新路引是硬纸，边角割手。',
        fx: (s) => {
          gainMerit(s, 3);
          mark(s, 'a2e6_map_return_token');
          log(s, 'deed', '你交回用了三十年的旧路引，看着管图的人销掉。');
        },
      },
      {
        t: '说丢了，把旧的留下（−1 年）',
        res: '他让你写了一张遗失的条子。你把旧路引揣进怀里，走路时能摸到那个圆角。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).karma += 1;
          mark(s, 'a2e6_map_return_tokenb');
          log(s, 'evil', '你说旧路引丢了，把它留在自己怀里。');
        },
      },
      {
        t: '抄下背面的地名再交',
        res: '你借了笔，把几个地名抄在手心。墨没干，你一路攥着拳。',
        fx: (s) => {
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2e6_map_return_tokenc');
          log(s, 'deed', '交回旧路引前，你把背面的地名抄在了手心。');
        },
      },
    ],
  },
  {
    id: 'a2e6_realm_tide_door',
    once: true,
    scenes: ['realm'],
    kicker: '第五幕 · 入秘境',
    ageMin: 50,
    ageMax: 78,
    title: '潮开的门',
    body: '后山秘境的石门开了。守门人说，潮水只顶得开这一阵，进去的人要在潮退前出来。你站在门口，看见里面的石阶是湿的，墙上有一道新裂。你上一次进去，还是三十多年前，那时门口没有这道裂。',
    opts: [
      {
        t: '进去，走老路（−1 年）',
        res: '石阶比记忆里短。你走到从前歇脚的那块平石，石面上多了几个新刻的名字，没有你的。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 4);
          mark(s, 'a2e6_realm_tide_door');
          log(s, 'deed', '秘境石门开了，你走老路进去，在从前歇脚的平石上看见几个新名字。');
        },
      },
      {
        t: '让后面的人先进',
        res: '后面的人道了谢，快步进去。你站在门口，听潮水在石缝里响，直到门开始合。',
        fx: (s) => {
          gainMerit(s, 3);
          mark(s, 'a2e6_realm_tide_doorb');
          log(s, 'deed', '秘境门开，你让后面的人先进，自己站在门口听潮。');
        },
      },
      {
        t: '不进了，记下那道裂',
        res: '你伸手摸了摸裂缝，石粉沾在指腹上。回去的路上，你把石粉弹掉了。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2e6_realm_tide_doorc');
          log(s, 'omen', '你没进秘境，只伸手摸了摸门边那道新裂。');
        },
      },
    ],
  },
  {
    id: 'a2e6_realm_out_hand',
    once: true,
    scenes: ['realm'],
    kicker: '第五幕 · 出秘境',
    ageMin: 52,
    ageMax: 80,
    title: '出来时手里',
    body: '你从秘境出来，手里多了一株草。草是石缝里长的，叶子背面有白粉，你不认得。守门人看了一眼，说里面的东西不能带出来，规矩写在门侧。潮水已经在退了，石门底下露出一道干沟。',
    opts: [
      {
        t: '把草放回门里',
        res: '你走回去，把草按在原来的石缝边。守门人看着你，没说话，把门侧的规矩牌扶正了。',
        fx: (s) => {
          gainMerit(s, 4);
          mark(s, 'a2e6_realm_out_hand');
          log(s, 'deed', '你把带出秘境的草放回石缝边。');
        },
      },
      {
        t: '把草交给守门人',
        res: '他接过去，夹进一本旧册子，说回头记一笔。你走的时候，那株草还露在册子外头。',
        fx: (s) => {
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2e6_realm_out_handb');
          log(s, 'deed', '你把带出秘境的草交给了守门人。');
        },
      },
      {
        t: '把草带出去（−1 年）',
        res: '你把草塞进袖口。守门人看见了，没拦，只在册子上写了你的名字。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).karma += 1;
          mark(s, 'a2e6_realm_out_handc');
          log(s, 'evil', '你把秘境的草塞进袖口带了出去。');
        },
      },
    ],
  },
  {
    id: 'a2e6_trib_offering',
    once: true,
    scenes: ['tribulation'],
    kicker: '第五幕 · 登台',
    ageMin: 50,
    ageMax: 80,
    title: '台前放什么',
    body: '登台前要在台前放一样自己的东西，规矩说是给后来的人认。你摸遍全身，只有一把洞府钥匙和半块干饼。钥匙是铜的，磨得发亮；饼是早上带的，还温着。守台老人坐在石墩上，不催，等你放。台下没人说话，风把饼上的热气吹散了。',
    opts: [
      {
        t: '放钥匙',
        res: '钥匙放在石台上，响了一声。老人说，放了钥匙，回来还得找锁。',
        fx: (s) => {
          ensure(s).wu += 1;
          gainMerit(s, 3);
          mark(s, 'a2e6_trib_offering');
          log(s, 'deed', '登台前，你把洞府钥匙放在台前石台上。');
        },
      },
      {
        t: '放半块饼',
        res: '饼上还留着指印。老人看了一眼，说这个轻，风一吹就没了。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2e6_trib_offeringb');
          log(s, 'deed', '登台前，你把半块干饼放在台前。');
        },
      },
      {
        t: '什么都不放（−1 年）',
        res: '老人站起来，把台前的石头挪开，让你空着手过去。石头底下压着别人的东西，你没看。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).karma += 1;
          mark(s, 'a2e6_trib_offeringc');
          log(s, 'evil', '登台前你什么都没放，空着手走过台前。');
        },
      },
    ],
  },
  {
    id: 'a2e6_trib_down_stairs',
    once: true,
    scenes: ['tribulation'],
    kicker: '第五幕 · 下台',
    ageMin: 52,
    ageMax: 80,
    title: '侧门',
    body: '你没从正阶下来。守台老人把你领到侧门，说雷还没散，正阶上有人要上。侧门外是一条窄路，路边的草被踩平了。门后有人在等，看不清是谁，只看见一双旧鞋，鞋边沾着台前的白灰。',
    opts: [
      {
        t: '从侧门走，不见等的人',
        res: '你低头走过那双鞋。走出十几步，听见身后有人叫你的名字，你没回头。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2e6_trib_down_stairs');
          log(s, 'omen', '你从侧门下台，低头走过等在外面的人。');
        },
      },
      {
        t: '停下来，看清是谁',
        res: '是当年一起排过队的人。他比你老，手里拎着一只空水壶。你们站着，谁也没先说话。',
        fx: (s) => {
          ensure(s).wu += 1;
          gainMerit(s, 4);
          mark(s, 'a2e6_trib_down_stairsb');
          log(s, 'deed', '你从侧门下台，停下来看清了等在外面的人。');
        },
      },
      {
        t: '退回台上，等雷散（−1 年）',
        res: '老人没拦。你在台角坐下，看雷云一点点移开。正阶上的人上去了，没下来。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 3);
          mark(s, 'a2e6_trib_down_stairsc');
          log(s, 'deed', '你没从侧门走，退回台角等雷散。');
        },
      },
    ],
  },
  {
    id: 'a2e6_forest_old_rope',
    once: true,
    scenes: ['forest'],
    kicker: '第五幕 · 进林',
    ageMin: 50,
    ageMax: 78,
    title: '林口的旧绳',
    body: '林口的记号绳换了新结。旧结是你当年系的，打法特别，绳尾压在里面。新结打得很紧，绳头朝外。守林人说，旧结那棵树去年倒了，新绳系在旁边那棵。你伸手摸了摸旧结留下的印子，树皮上还有一道勒痕。',
    opts: [
      {
        t: '按旧结的方向走（−1 年）',
        res: '旧路被倒下的树挡了一半，你从树底下钻过去。林子里的味道没变，湿土和烂叶。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 3);
          mark(s, 'a2e6_forest_old_rope');
          log(s, 'deed', '你按旧结的方向进林，从倒下的树底下钻过去。');
        },
      },
      {
        t: '按新结走',
        res: '新路绕开倒树，比旧路远。走到岔口，你看见旧路上有一串新脚印，也是绕回来的。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2e6_forest_old_ropeb');
          log(s, 'deed', '你按新结的路进林，在岔口看见旧路上的新脚印。');
        },
      },
      {
        t: '不进了，把旧结重新系一遍',
        res: '你解下新绳，照旧打法系回去。守林人看着，说这结撑不过一场雨。',
        fx: (s) => {
          gainMerit(s, 4);
          mark(s, 'a2e6_forest_old_ropec');
          log(s, 'deed', '你把林口的新绳解下，照旧打法重新系了一遍。');
        },
      },
    ],
  },
  {
    id: 'a2e6_forest_other_exit',
    once: true,
    scenes: ['forest'],
    kicker: '第五幕 · 出林',
    ageMin: 52,
    ageMax: 80,
    title: '另一个出口',
    body: '你出林时走错了出口。眼前不是山门，是一条没见过的村路，路头有口井，井边晾着蓝布。你回头，林子已经合上，来时的脚印被落叶盖了一半。天快黑了，村里有人在收衣裳。村口的狗叫了两声，又趴下。',
    opts: [
      {
        t: '进村问路（−1 年）',
        res: '村里人给你指了路，还塞了一块热红薯。你走到山门时，红薯已经凉了。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 3);
          mark(s, 'a2e6_forest_other_exit');
          log(s, 'deed', '你从错误的出口出林，进村问路回到山门。');
        },
      },
      {
        t: '原路返回林里',
        res: '你照着被盖住的脚印走，走了半个时辰才看见林口的新绳。出来时，天已经黑透。',
        fx: (s) => {
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2e6_forest_other_exitb');
          log(s, 'deed', '你从错误的出口退回林里，照着脚印走回林口。');
        },
      },
      {
        t: '在井边坐到天亮',
        res: '夜里有人来打水，看见你，没问。天亮后你顺着村路走，找到了回山门的岔口。',
        fx: (s) => {
          gainMerit(s, 3);
          mark(s, 'a2e6_forest_other_exitc');
          log(s, 'omen', '你出林走错路，在村口井边坐到天亮。');
        },
      },
    ],
  },
  {
    id: 'a2e6_daily_old_quilt',
    once: true,
    scenes: ['gate'],
    kicker: '第五幕 · 日常',
    ageMin: 50,
    ageMax: 80,
    title: '晒被子',
    body: '入秋了，你把被子抱到院里晒。被面是旧的，补丁摞着补丁，最下面那块蓝布已经洗白。隔壁的年轻人也出来晒被子，新棉花，蓬得很高。他问你，要不要帮忙把被子搭上竹竿。竹竿是前年换的，中间有一道裂。',
    opts: [
      {
        t: '自己搭，不麻烦他',
        res: '你踩着小凳子，把被子甩上竹竿。竹竿弯了一下，又弹回来。年轻人在旁边看着，没走。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2e6_daily_old_quilt');
          log(s, 'deed', '入秋晒被子，你自己踩着凳子把被子搭上竹竿。');
        },
      },
      {
        t: '让他帮忙',
        res: '他一手托着被角，一手扶竿。被子搭上去，太阳正好从云里出来。',
        fx: (s) => {
          gainMerit(s, 3);
          mark(s, 'a2e6_daily_old_quiltb');
          log(s, 'deed', '晒被子时，你让隔壁的年轻人帮了一把。');
        },
      },
      {
        t: '把最旧的那床收起来，不晒了',
        res: '你把旧被叠好，放进柜子最底层。柜门关上时，扬起一点灰。',
        fx: (s) => {
          ensure(s).wu += 1;
          gainMerit(s, 1);
          mark(s, 'a2e6_daily_old_quiltc');
          log(s, 'omen', '你把最旧的那床被子收进柜底，没有晒。');
        },
      },
    ],
  },
  {
    id: 'a2e6_daily_seed',
    once: true,
    scenes: ['forest'],
    kicker: '第五幕 · 日常',
    ageMin: 50,
    ageMax: 80,
    title: '最后一把种子',
    body: '药圃要交出去了。你从柜底翻出一只布袋，里面是去年留的黄芪种子，只剩一把。接手的是个二十来岁的后生，站在垄边，手里拿着新买的锄头。你把袋口解开，种子的味道有一点潮。',
    opts: [
      {
        t: '把种子全给他',
        res: '他双手接过去，问要不要现在种。你说等开春，土还凉。他把袋口系好，揣进怀里。',
        fx: (s) => {
          gainMerit(s, 4);
          mark(s, 'a2e6_daily_seed');
          log(s, 'deed', '药圃交出去，你把最后一把黄芪种子全给了后生。');
        },
      },
      {
        t: '留一半，自己再种一垄（−1 年）',
        res: '他接过另一半，没说什么。开春时你种下的那一垄出得比他的晚，苗也细。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 2);
          mark(s, 'a2e6_daily_seedb');
          log(s, 'deed', '你把黄芪种子分了一半给后生，自己留了一半。');
        },
      },
      {
        t: '把种子撒在圃里，谁也不给',
        res: '种子落在土上，被风卷走一些。后生看着，把锄头扛上肩，走了。',
        fx: (s) => {
          ensure(s).karma += 1;
          mark(s, 'a2e6_daily_seedc');
          log(s, 'evil', '你把最后一把黄芪种子撒在圃里，没有给接手的人。');
        },
      },
    ],
  },
];
