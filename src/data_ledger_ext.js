/* ===== 因果账 · 扩展包（协作者内容区；lead 只做接线，勿动 data_ledger.js 里已有的链）=====
 *
 * 这个文件是给「内容协作者」写新因果链的地方，结构完全照搬 src/data_ledger.js：
 *   - 每条链 = 一张开头卡（LEDGER_OPENERS_EXT）+ 两次回响（LEDGER_RETURNS_EXT[chain]）。
 *   - 开头卡在普通事件池里出现，选完用 ledgerAdd 记一笔账；
 *   - 第一次回响把账收一半，并用 next() 把下一笔挂上（stage:1）；
 *   - 第二次回响收束这条线（ledgerSettle 清账）。
 *   - 现成范例：src/data_ledger.js 的 night 链（开头 lg_night_open / 回响 night[0] night[1]）。
 * 写作规范、禁区、自检命令与报告格式见 docs/COLLAB_BRIEF_FOR_ASSISTANT.md。
 * 新增链前先 grep 一遍 id / chain 名，避免重名；写完跑 `node --check src/data_ledger_ext.js`。
 */
import {
  ensure, ledgerAdd, ledgerSettle, addLingshi, spendLingshi, addItem, gainMerit, log, addFavor, spend,
  addSpanYears, addTribBoost, addIntent,
} from './life.js';

const y = (s) => ensure(s).year;
const nm = (e) => (e && (e.name || (e.who ? e.who : '那个人'))) || '那个人';
const next = (s, e, patch) => ledgerAdd(s, {
  // 与开头卡同前缀，账本里一眼看得出是同一条线
  id: `lg_${e.chain}_${e.who || 'x'}_${(patch.stage || 1) + 1}`,
  chain: e.chain,
  kind: patch.kind || 'favor',
  who: e.who,
  name: e.name,
  amount: patch.amount || 1,
  due: y(s) + (patch.years || 8),
  scene: e.scene || 'any',
  note: patch.note,
  stage: patch.stage || 1,
  branch: patch.branch !== undefined ? patch.branch : e.branch,
});

export const LEDGER_OPENERS_EXT = [
  /* ---------- 剑：守剑人 · 风口那一柄 ---------- */
  {
    id: 'lg_swordkeep_open', once: true, sig: true,
    scenes: ['sword', 'map'],
    ageMin: 20, ageMax: 60,
    title: '风口那一柄',
    body: '剑冢风口插着一柄没有名字的剑，剑柄上缠的布黑透了。那个女子用手挡着风，说这柄不能拔：底下压着一个名字，拔了风就把名字吹散。她要去山门交一册名簿，日头落山前回不来，问你肯不肯在风口站到日落。风把她额前的碎发吹起来，她的手一直挡在剑柄上，指节冻得发红。风口下的石缝里塞着几片干叶，日头还高，影子斜在剑鞘上。她腰间的名簿用一块旧布包着，布角磨出了毛，露出里头蓝线的册皮。',
    opts: [
      {
        t: '站到日落（−1 年）',
        ledger: 1,
        res: '你在风口站了一日。风从剑冢那头过来，把袖子灌满。日头落尽她才回来，看见你还站着，没说话，先把手里的名簿换到另一只手。',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'nvzi', 10);
          ledgerAdd(s, {
            id: 'lg_swordkeep_nvzi', chain: 'swordkeep', kind: 'favor', who: 'nvzi', name: '那个女子',
            amount: 1, due: y(s) + 7, scene: 'sword',
            note: '你替她在剑冢风口守了一柄无名的剑',
          });
        },
      },
      {
        t: '把剑挪到背风的石缝',
        res: '你拔了剑，插进背风的石缝，土拍实。她回来在风口站了很久，把剑拔出来，又插回原处。她说：下回别拔。',
        fx: (s) => {
          addFavor(s, 'nvzi', -5);
          ensure(s).wu += 1;
          log(s, 'omen', '剑冢风口那柄剑，你拔了又插回去。', 'nvzi');
        },
      },
      {
        t: '说风大，先走',
        res: '你把袖口收紧，说改日。她点点头，眼睛没离开那柄剑。你走出剑冢回头，她还站在风口，一只手挡着风。',
        fx: (s) => {
          addFavor(s, 'nvzi', -5);
          log(s, 'omen', '剑冢风口那柄剑，你没替她守。', 'nvzi');
        },
      },
    ],
  },

  /* ---------- 渡劫台：守台老人 · 台上那盏灯 ---------- */
  {
    id: 'lg_taikeep_open', once: true, sig: true,
    scenes: ['tribulation', 'map'],
    ageMin: 20, ageMax: 60,
    title: '台上那盏灯',
    body: '渡劫台顶上的灯只剩一指高的油。守台老人蹲在灯边，用一根细柴把灯芯往上挑，火苗抖了一下，还是照不到最后三级台阶。灯油要去山下买，一罐三块灵石。他没提，只把柴收进袖子。<details class="bio-fold"><summary style="min-height:0;padding:7px 10px">细看</summary><div class="bf-body">灯座边落着一层黑灰，他鞋尖沾着台面的白霜，蹲久了膝盖响了一声。风从最后三级台阶掠上来，火苗贴着灯芯缩了一下，他把袖口拢紧。灯座是个旧的铁盘，盘里积着半指深的灯渣，老人用柴梗挑开一层，底下露出亮色的铁。台阶边放着一只竹筒，筒里插着几根剪好的灯芯，长短不一，最长的那根还没用过。老人说山上夜里冻，灯芯烧得比山下快，一罐油撑不了几夜。他抬头看你，等你答话。</div></details>',
    opts: [
      {
        t: '下山买一罐油（−3 灵石）',
        ledger: 1,
        cond: (s) => (ensure(s).lingshi || 0) >= 3,
        res: '你把油罐提上来。他接过去，先闻了闻，才往灯里倒。灯芯吃饱了油，火立起来，最后三级台阶的石缝都照出来了。',
        fx: (s) => {
          spendLingshi(s, 3);
          addFavor(s, 'laozu', 12);
          ledgerAdd(s, {
            id: 'lg_taikeep_laozu', chain: 'taikeep', kind: 'favor', who: 'laozu', name: '守台老人',
            amount: 1, due: y(s) + 6, scene: 'tribulation',
            note: '你替守台老人买了一罐灯油',
          });
        },
      },
      {
        t: '陪他坐到天黑（−1 年）',
        res: '你在他旁边坐下。他把灯往你这边挪了挪，光落在两个人中间。天黑了，谁也没起身，灯芯烧短了一截。',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'laozu', 8);
          gainMerit(s, 6);
        },
      },
      {
        t: '说该换个人守灯',
        res: '他没抬头，说：换过。换来的人，记不住名字。火苗低下去，他伸手把灯芯又挑高了一点。',
        fx: (s) => {
          addFavor(s, 'laozu', -5);
          log(s, 'omen', '渡劫台的灯，你说该换个人守。', 'laozu');
        },
      },
    ],
  },
];

/* 回响。第二幕一律只 ledgerSettle，不再 next。 */
export const LEDGER_RETURNS_EXT = {
  /* ---------- 守剑人：一柄没有名字的剑，最后归谁 ---------- */
  swordkeep: [
    {
      title: '名簿上这一行',
      body: (s, e) => `七年过去，剑冢口的车换了新的，来清点无主的剑。她把你叫到风口，脚边一排剑，剑柄朝上。名簿摊在石头上，那一柄的名字一栏空着。她问：这一柄，算谁的。风把名簿的页角吹起来，她伸手按住，指腹上全是土，脚边的剑柄朝上立着。清点的车辕上落着灰。`,
      opts: [
        {
          t: '算我的（−1 年）',
          res: '你报了名。她在那一栏写下你的姓，笔尖顿了一下，把墨吹干。往后的剑冢多了件差事：每年入秋，来把这柄剑擦一遍。',
          fx: (s, e) => {
            spend(s, 1);
            addFavor(s, 'nvzi', 14);
            gainMerit(s, 8);
            log(s, 'bond', '剑冢风口那柄无名的剑，名册上写的是你。', 'nvzi');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 10, note: '那柄无名的剑，名册上写的是你', stage: 1 });
          },
        },
        {
          t: '记在她名下',
          res: '你把名簿推回去。她看了你一会儿，提笔写了自己的名字，写得比别处慢。写完把笔搁下，说：我守了这么多年，总得有个名。',
          fx: (s, e) => {
            addFavor(s, 'nvzi', 12);
            gainMerit(s, 10);
            log(s, 'bond', '剑冢名册上，那一柄写了她的名字。', 'nvzi');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 10, note: '剑冢名册上，那一柄写了她的名字', stage: 1 });
          },
        },
        {
          t: '让她再想几年',
          res: '她说也好。名簿被风掀起一角，她伸手压住，压了很久，指节上有一道旧伤。',
          fx: (s, e) => {
            addFavor(s, 'nvzi', -5);
            e.due = y(s) + 5;
            e.shown = -99;
            log(s, 'omen', '剑冢名册上那一行，还空着。', 'nvzi');
          },
        },
      ],
    },
    {
      title: '剑还插在那儿',
      body: (s, e) => `剑冢口停着一辆空车，来收无主的剑。她站在风口，没让开。名册摊在车辕上，收剑的人一页一页翻，翻到那一行，抬头看了你一眼。她没说话。收剑的人把名册合上，手在封皮上按了按，风声从剑冢口灌过来。她脚边的土被踩得很实。`,
      opts: [
        {
          t: '站到她旁边',
          res: '你走过去，和她一起挡着风。收剑的人合上名册，说这柄有主，不收了。车走了。她把手从风里收回来，指节是白的。',
          fx: (s, e) => {
            addFavor(s, 'nvzi', 12);
            gainMerit(s, 10);
            log(s, 'bond', '剑冢那一柄剑，留在了风口。', 'nvzi');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '把剑抱下来收进袖子',
          res: '你把剑从土里拔出来。她看着你，没拦。剑很轻，鞘口磨得发白。她说：名字带走了，也算数。',
          fx: (s, e) => {
            addFavor(s, 'nvzi', -6);
            gainMerit(s, 6);
            log(s, 'omen', '剑冢那一柄剑，你抱走了。', 'nvzi');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '问她这剑本该归谁',
          res: '她说了一个名字，很短的三个字，说完又改口：算了。她把名册上那一页折进袖子，没给你看。',
          fx: (s, e) => {
            addFavor(s, 'nvzi', 8);
            ensure(s).wu += 1;
            gainMerit(s, 6);
            log(s, 'bond', '你问过剑冢那一柄剑归谁，她没说全。', 'nvzi');
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],

  /* ---------- 守台老人：一盏照不到最后三级台阶的灯 ---------- */
  taikeep: [
    {
      title: '灯油见底',
      body: (s, e) => `灯还在老地方，油是别人添的，火比从前亮。老人坐在台阶上，说前些日子有人上来，最后三级踩空了，抬下去时还有气。他要下山一趟，去那人家送个信，托你替他看两夜灯。灯芯剪过的灰落在石阶上，他手里的布包打了个旧结，膝盖响了一声才站起来。台下的风带着凉气。`,
      opts: [
        {
          t: '替他看两夜（−1 年）',
          res: '两夜都没人上来。灯芯结了一次花，你用柴把它挑掉。第二夜快亮时，山路上有脚步声，走到一半又回去了。',
          fx: (s, e) => {
            spend(s, 1);
            addFavor(s, 'laozu', 14);
            gainMerit(s, 8);
            log(s, 'bond', '你替守台老人看了两夜渡劫台的灯。', 'laozu');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 10, note: '你替守台老人看过两夜渡劫台的灯', stage: 1 });
          },
        },
        {
          t: '把灯挪到最后三级旁',
          res: '你把灯座搬到最后三级旁边，用两块石头垫高。风被台沿挡住，光落在石面上。老人回来看了很久，说：这灯原该这么放。',
          fx: (s, e) => {
            addFavor(s, 'laozu', 10);
            gainMerit(s, 6);
            log(s, 'deed', '渡劫台那盏灯，你挪到了最后三级台阶边。', 'laozu');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 10, note: '渡劫台那盏灯，挪到了最后三级台阶边', stage: 1 });
          },
        },
        {
          t: '说灯的事我不懂',
          res: '他点点头，自己把灯提了下去。台阶空着，风从底下上来，比平时冷。',
          fx: (s, e) => {
            addFavor(s, 'laozu', -5);
            e.due = y(s) + 5;
            e.shown = -99;
            log(s, 'omen', '渡劫台那盏灯，你说自己不懂。', 'laozu');
          },
        },
      ],
    },
    {
      title: '灯还亮着',
      body: (s, e) => `上台前一夜，台上只有那盏灯。老人在灯下摆了两块石头，把灯架高了一点。他说：上去的人，脚下能看清了。灯油是新添的，油罐放在石头旁边，罐口盖着一片瓦。老人说完，把灯芯又挑了一下，火光立起来，台阶上的霜照得发白。他的手背上有几道旧烫疤。`,
      opts: [
        {
          t: '把油钱压在罐下（−2 灵石）',
          cond: (s) => (ensure(s).lingshi || 0) >= 2,
          res: '你把两块灵石压在罐底。他看见了，没推回来，只说：下回别买这么贵的油。',
          fx: (s, e) => {
            spendLingshi(s, 2);
            addFavor(s, 'laozu', 12);
            gainMerit(s, 8);
            log(s, 'bond', '渡劫台那罐灯油，你把钱压在了底下。', 'laozu');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '蹲下替他剪灯芯',
          res: '你剪掉一截烧黑的灯芯，火苗缩了半寸，稳住了。他蹲在旁边看，说：剪得比我齐。',
          fx: (s, e) => {
            ensure(s).wu += 1;
            addFavor(s, 'laozu', 10);
            gainMerit(s, 6);
            log(s, 'deed', '你替守台老人剪过一次灯芯。', 'laozu');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '坐到天亮（−1 年）',
          res: '你坐在台阶上，看那盏灯烧到天亮。老人中间起来添过一次油，没惊动你。',
          fx: (s, e) => {
            spend(s, 1);
            addFavor(s, 'laozu', 8);
            gainMerit(s, 10);
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],
};
