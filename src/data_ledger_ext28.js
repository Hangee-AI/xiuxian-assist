/* ===== 因果账 · 扩展包 28（R-27 批 2 · H-04：青梧 / 沈三 / 白棠 各 +1 条续章 = 3 链 9 张）=====
 *
 * 写法照搬 src/data_ledger_ext27.js：
 *   每条链 = 一张开头卡（LEDGER_OPENERS_EXT28）+ 两幕回响（LEDGER_RETURNS_EXT28[chain]）。
 * 3 条链共 9 张卡（3 初遇 + 6 回响），append-only，不改旧卡、不覆盖旧 id、不新增人物。
 * 桥段：药圃旧篱 / 演武场断凳 / 檐下漏沙的沙袋（与既有 ext27 的麻绳 / 青苔木桥 / 石锁错开）。
 * 自检：node --check src/data_ledger_ext28.js；node scripts/validate-content.mjs；node scripts/metrics-content.mjs
 */
import {
  ensure, ledgerAdd, ledgerSettle, addLingshi, spendLingshi, addItem, gainMerit, log, addFavor,
} from './life.js';

const y = (s) => ensure(s).year;
const next = (s, e, patch) => ledgerAdd(s, {
  id: `lg_${e.chain}_${e.who || 'x'}_${(patch.stage || 1) + 1}`,
  chain: e.chain,
  kind: patch.kind || 'favor',
  who: e.who,
  name: e.name,
  amount: patch.amount || 1,
  due: y(s) + (patch.years != null ? patch.years : 1),
  scene: patch.scene || 'any',
  note: patch.note,
  stage: patch.stage || 1,
  branch: patch.branch !== undefined ? patch.branch : e.branch,
});

/* =============================== 开头（续章初遇） =============================== */

export const LEDGER_OPENERS_EXT28 = [
  /* ---------- 青梧：药圃东边的旧篱 ---------- */
  {
    id: 'lg_h04qingwu_open', once: true, sig: true,
    scenes: ['any'],
    ageMin: 22, ageMax: 65,
    title: '药圃东边的旧篱',
    body: '药圃东边那排竹篱被夜风吹倒了一段，几株刚抽叶的止血草露在外头。青梧蹲在篱边，把倒下的竹片一根根捡起来，挑出还能用的，断口朝下码在脚边。她抬头看见你，说缺两根长竹，得赶在日落前扎回去。',
    opts: [
      {
        t: '去竹园砍两根新竹扛来',
        ledger: 1,
        res: '你砍了两根青竹，削去枝节扛回药圃。青梧拿麻绳把竹片扎紧，篱笆重新立起来，比原先还高半尺。',
        fx: (s) => {
          addFavor(s, 'qingwu', 10);
          gainMerit(s, 6);
          log(s, 'bond', '你替青梧砍了两根新竹，把药圃东边的旧篱重新扎好。', 'qingwu');
          ledgerAdd(s, {
            id: 'lg_h04qingwu_qingwu', chain: 'h04qingwu', kind: 'favor', who: 'qingwu', name: '青梧',
            amount: 1, due: y(s) + 1, scene: 'any',
            note: '你替青梧扛来两根新竹，扎好药圃东边的旧篱',
          });
        },
      },
      {
        t: '把倒下的竹片先搬到背风处',
        ledger: 1,
        res: '你把能用的竹片搬到檐下，断的堆在一边。青梧把露在外头的药草先挪回圃里，又拎来半桶水浇了根。',
        fx: (s) => {
          addFavor(s, 'qingwu', 8);
          gainMerit(s, 4);
          log(s, 'deed', '你帮青梧把药圃倒下的竹篱搬到背风处，先护住了药草。', 'qingwu');
          ledgerAdd(s, {
            id: 'lg_h04qingwu_qingwu', chain: 'h04qingwu', kind: 'favor', who: 'qingwu', name: '青梧',
            amount: 1, due: y(s) + 1, scene: 'any',
            note: '你帮青梧把倒下的竹篱搬到背风处，挪回露在外头的药草',
          });
        },
      },
      {
        t: '说药圃归执事房修',
        res: '你说篱笆归执事房管。青梧没接话，只把断竹拢成一堆，拿石头压住，免得再被风吹散。',
        fx: (s) => {
          addFavor(s, 'qingwu', -4);
          log(s, 'omen', '药圃东边的旧篱倒了，你说归执事房修，青梧自己把断竹拢好。', 'qingwu');
        },
      },
    ],
  },

  /* ---------- 沈三：演武场角落的断凳 ---------- */
  {
    id: 'lg_h04shen_open', once: true, sig: true,
    scenes: ['any'],
    ageMin: 22, ageMax: 65,
    title: '演武场角落的断凳',
    body: '演武场角落那条长凳断了一条腿，凳面斜着塌下去，谁累了想坐都得先拿脚试试稳不稳。沈三把断凳翻过来，拿手锯比着凳腿的榫口，锯末沾了满手。他见你过来，往旁边挪了挪，说缺一块硬木垫脚。',
    opts: [
      {
        t: '去柴房找一块硬木边角料',
        ledger: 1,
        res: '你在柴房翻了半天，挑出一块干透的硬木。沈三拿刨子修了修，垫进凳脚，长凳落回平地，不晃了。',
        fx: (s) => {
          addFavor(s, 'shen', 10);
          gainMerit(s, 6);
          log(s, 'bond', '你替沈三找来一块硬木垫脚，修好了演武场角落的断凳。', 'shen');
          ledgerAdd(s, {
            id: 'lg_h04shen_shen', chain: 'h04shen', kind: 'pact', who: 'shen', name: '沈三',
            amount: 1, due: y(s) + 1, scene: 'any',
            note: '你替沈三找来硬木垫脚，修好了演武场的断凳',
          });
        },
      },
      {
        t: '帮他按住凳面，让他好下锯',
        ledger: 1,
        res: '你蹲下按住凳面，沈三把坏腿锯齐，又拿凿子清干净榫眼。新腿还没装上，凳面已经正了。',
        fx: (s) => {
          addFavor(s, 'shen', 8);
          gainMerit(s, 4);
          log(s, 'deed', '你帮沈三按住凳面，锯齐了演武场断凳的坏腿。', 'shen');
          ledgerAdd(s, {
            id: 'lg_h04shen_shen', chain: 'h04shen', kind: 'pact', who: 'shen', name: '沈三',
            amount: 1, due: y(s) + 1, scene: 'any',
            note: '你帮沈三按住凳面，锯齐断凳的坏腿，清干净榫眼',
          });
        },
      },
      {
        t: '说这凳早该换新的',
        res: '你说这凳早该换新的。沈三低头把锯子收进布袋，说新的也要有人去领，不是嘴上说说就来的。',
        fx: (s) => {
          addFavor(s, 'shen', -3);
          log(s, 'omen', '演武场长凳断了腿，你说早该换新的，沈三收起了锯子。', 'shen');
        },
      },
    ],
  },

  /* ---------- 白棠：檐下漏沙的沙袋 ---------- */
  {
    id: 'lg_h04baitang_open', once: true, sig: true,
    scenes: ['any'],
    ageMin: 22, ageMax: 65,
    title: '檐下漏沙的沙袋',
    body: '演武场檐下吊着一只旧沙袋，底缝磨开了线，细沙顺着风往下漏，地上积了一小堆。白棠拿手掂了掂袋子，说里头只剩半袋，打起来发飘。她转头看见你，问能不能去伙房讨一卷粗线来重新缝口。',
    opts: [
      {
        t: '去伙房讨来粗线，帮她把袋口缝上',
        ledger: 1,
        res: '你蹲在地上穿针，白棠撑着袋口。沙袋内衬有一道旧补丁，她又加了一层粗布，缝完拎起来晃了晃，一粒沙也没漏。',
        fx: (s) => {
          addFavor(s, 'baitang', 10);
          gainMerit(s, 6);
          log(s, 'bond', '你讨来粗线，帮白棠把演武场漏沙的旧沙袋重新缝好。', 'baitang');
          ledgerAdd(s, {
            id: 'lg_h04baitang_baitang', chain: 'h04baitang', kind: 'favor', who: 'baitang', name: '白棠',
            amount: 1, due: y(s) + 1, scene: 'any',
            note: '你讨来粗线，帮白棠把漏沙的旧沙袋重新缝口',
          });
        },
      },
      {
        t: '去库房领半袋新沙来添上',
        ledger: 1,
        res: '你从库房领了半袋细沙，沉得压手。白棠松开袋口的绳子，你把沙倒进去，她系紧绳子又拍了拍袋身。',
        fx: (s) => {
          addFavor(s, 'baitang', 8);
          gainMerit(s, 4);
          log(s, 'deed', '你从库房领了半袋新沙，替白棠把漏沙的旧沙袋重新添满。', 'baitang');
          ledgerAdd(s, {
            id: 'lg_h04baitang_baitang', chain: 'h04baitang', kind: 'favor', who: 'baitang', name: '白棠',
            amount: 1, due: y(s) + 1, scene: 'any',
            note: '你领来半袋新沙，替白棠把漏沙的旧沙袋重新添满',
          });
        },
      },
      {
        t: '说漏完了换一只新的',
        res: '你说漏完换新的就是了。白棠看了你一眼，弯腰把地上的沙拢起来，兜进衣角，拿去填了墙根的坑。',
        fx: (s) => {
          addFavor(s, 'baitang', -3);
          log(s, 'omen', '檐下沙袋漏沙，你说漏完换新的，白棠把地上的沙拢去填了墙根。', 'baitang');
        },
      },
    ],
  },
];

/* =============================== 回响（两幕） =============================== */

export const LEDGER_RETURNS_EXT28 = {
  /* ---------- 青梧：新篱 → 晒好的药 ---------- */
  h04qingwu: [
    {
      title: '篱外新芽',
      body: '又过了一年，新扎的竹篱浸过几场雨，颜色沉下来。篱脚有几株止血草越过了界，在圃外长成一丛。青梧蹲在篱边，没有急着拔，只拿小铲把根边的土松开，说这几株长得壮，移回去能活。',
      opts: [
        {
          t: '帮她把越界的药草移回圃内',
          res: '你拿小铲顺着根挖了一圈，青梧双手托着土团接过去，按进新翻的圃土里。浇过水，叶片立了起来。',
          fx: (s, e) => {
            addFavor(s, 'qingwu', 12);
            gainMerit(s, 8);
            log(s, 'bond', '你帮青梧把越出竹篱的止血草连土移回药圃，浇透了水。', 'qingwu');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 1, note: '越界的止血草移回药圃，长成一丛', stage: 1 });
          },
        },
        {
          t: '给竹篱加一道横档，免得再倒',
          res: '你削了一根细竹，横着绑在篱腰。青梧拿手推了推，竹篱只晃了一下，没有倒。',
          fx: (s, e) => {
            addFavor(s, 'qingwu', 10);
            gainMerit(s, 6);
            log(s, 'deed', '你在药圃竹篱腰间加了一道横档，把新篱扎得更牢。', 'qingwu');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 1, note: '药圃竹篱加了横档，越界的药草也移回圃内', stage: 1 });
          },
        },
        {
          t: '说几株草长在外头也无妨',
          res: '你说长在外头也无妨。青梧把铲子收回篮里，站起身拍了拍膝上的土，说那便等它自己结籽。',
          fx: (s, e) => {
            addFavor(s, 'qingwu', -2);
            e.due = y(s) + 2;
            e.shown = -99;
            log(s, 'omen', '药圃外的止血草越界长成丛，你说无妨，青梧收起了铲子。', 'qingwu');
          },
        },
      ],
    },
    {
      title: '一篮晒好的药',
      body: '又过了一年，药圃收了一茬止血草，青梧在檐下摊了满满一竹匾。晒到午后，叶片卷边发脆，她蹲在匾边挑出带泥的，又拿指腹碾了一片闻了闻，说这一茬火候正好。',
      opts: [
        {
          t: '帮她把晒好的药收进纸包',
          res: '你把干叶拢进纸包，一包包码进木匣。青梧在匣盖上写了采期，字很小，却一笔一划。',
          fx: (s, e) => {
            addFavor(s, 'qingwu', 12);
            addItem(s, 'herb', 1);
            gainMerit(s, 8);
            log(s, 'bond', '你帮青梧把晒好的止血草收进纸包，她分了你一包。', 'qingwu');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '把竹匾搬到日头更足的地方',
          res: '你抬起竹匾换了块向阳的空地。青梧追过来撒了几粒盐，说这样收得快些，也不容易返潮。',
          fx: (s, e) => {
            addFavor(s, 'qingwu', 10);
            gainMerit(s, 6);
            log(s, 'deed', '你帮青梧把晒药的竹匾挪到向阳处，她撒了几粒盐防潮。', 'qingwu');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '讨一片干叶，说留着认药',
          res: '青梧挑了一片最完整的递给你，又教你看叶背的细纹。你收进袖里，叶片脆得一碰就响。',
          fx: (s, e) => {
            addFavor(s, 'qingwu', 10);
            gainMerit(s, 4);
            log(s, 'bond', '你向青梧讨了一片晒好的止血草叶，留下认药。', 'qingwu');
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],

  /* ---------- 沈三：新凳 → 凳脚钉掌 ---------- */
  h04shen: [
    {
      title: '新凳上漆',
      body: '又过了一年，那条长凳换了新腿，凳面还留着旧木纹。沈三从山下买回一小罐桐油，拿布蘸着往凳面上擦。他说木头吃了油就不裂，坐的人冬天也不觉得凉。',
      opts: [
        {
          t: '帮他扶住凳腿，让他把底边也擦到',
          res: '你扶稳长凳，沈三把凳子翻了个面，底边也擦了一遍桐油。油味有些冲，木色却深了一层。',
          fx: (s, e) => {
            addFavor(s, 'shen', 12);
            gainMerit(s, 8);
            log(s, 'bond', '你帮沈三扶住长凳，把新修的凳面和底边都擦了一遍桐油。', 'shen');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'pact', amount: 2, years: 1, note: '长凳擦过桐油，木色深了一层', stage: 1 });
          },
        },
        {
          t: '拿砂石先把凳面的毛刺磨平',
          res: '你顺着木纹磨了一遍，毛刺伏下去，手摸上去不再挂丝。沈三再擦油时，油吃得很匀。',
          fx: (s, e) => {
            addFavor(s, 'shen', 10);
            gainMerit(s, 6);
            log(s, 'deed', '你先拿砂石磨平长凳表面的毛刺，沈三再擦桐油，油吃得很匀。', 'shen');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'pact', amount: 2, years: 1, note: '凳面毛刺磨平，桐油擦得均匀', stage: 1 });
          },
        },
        {
          t: '说桐油味大，改天再擦',
          res: '你说油味大。沈三把布团塞回罐口，罐子搁在凳脚边，说那就等风大些再擦。',
          fx: (s, e) => {
            addFavor(s, 'shen', -2);
            e.due = y(s) + 2;
            e.shown = -99;
            log(s, 'omen', '沈三要给长凳擦桐油，你说味大，罐子被搁在凳脚边。', 'shen');
          },
        },
      ],
    },
    {
      title: '凳脚钉掌',
      body: '又过了一年，长凳的腿脚在石地上磨出了斜口。沈三从铁匠铺讨来几块薄铁片，拿钉子比着凳脚量尺寸。他说钉上掌，这条凳还能再坐很多年，不会一歪就散。',
      opts: [
        {
          t: '帮他扶住凳脚，让他把铁掌钉正',
          res: '你两脚夹住凳腿，沈三钉子一下一下敲进木里。钉完四只脚，长凳放到地上，纹丝不动。',
          fx: (s, e) => {
            addFavor(s, 'shen', 14);
            gainMerit(s, 8);
            log(s, 'bond', '你扶住凳脚，帮沈三把四只铁掌钉正，长凳落地纹丝不动。', 'shen');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '把铁片边角磨圆，免得刮人',
          res: '你拿磨石把薄铁片的四角磨钝，沈三接过去比了比，说这样好，不会划破裤脚。',
          fx: (s, e) => {
            addFavor(s, 'shen', 12);
            gainMerit(s, 6);
            log(s, 'deed', '你把钉凳脚用的铁片边角磨圆，沈三说这样不会刮人。', 'shen');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '留在旁边，帮他把旧钉子捡起来',
          res: '你把地上的弯钉一颗颗捡进破碗，沈三钉完最后一只脚，把碗端去倒进了废铁筐。',
          fx: (s, e) => {
            addFavor(s, 'shen', 10);
            gainMerit(s, 4);
            log(s, 'bond', '你帮沈三把钉凳脚时落下的弯钉一颗颗捡进破碗。', 'shen');
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],

  /* ---------- 白棠：补好的沙袋 → 檐下比一场 ---------- */
  h04baitang: [
    {
      title: '补好的沙袋',
      body: '又过了一年，檐下那只沙袋重新吊了起来，袋口缝着两道粗线，底角也没再漏沙。白棠拿手背拍了拍袋身，沙粒在里面沉实地响。她说不漏了，打起来才见真章，让你站到下首来接几拳。',
      opts: [
        {
          t: '站到下首，接她三拳',
          res: '你摆好架势，白棠的拳头落在护臂上，震得你后退半步。三拳接完，她收了手，说下盘还得再沉。',
          fx: (s, e) => {
            addFavor(s, 'baitang', 12);
            gainMerit(s, 8);
            log(s, 'bond', '你在演武场站到下首，接了白棠三拳，沙袋在一旁沉实地响。', 'baitang');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 1, note: '沙袋补好重新吊起，你接了她三拳', stage: 1 });
          },
        },
        {
          t: '先替她把吊绳重新系紧',
          res: '你爬上梯子把吊绳在横梁上多绕了一圈，打上死结。白棠在下面拉了拉，绳子绷得很直。',
          fx: (s, e) => {
            addFavor(s, 'baitang', 10);
            gainMerit(s, 6);
            log(s, 'deed', '你爬上梯子，把补好的沙袋吊绳在横梁上重新系紧。', 'baitang');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 1, note: '沙袋吊绳重新系紧，打上了死结', stage: 1 });
          },
        },
        {
          t: '说今天还有事，改日再练',
          res: '你说今天还有事。白棠把沙袋往墙角一推，说改日就改日，别到时候手又生了。',
          fx: (s, e) => {
            addFavor(s, 'baitang', -2);
            e.due = y(s) + 2;
            e.shown = -99;
            log(s, 'omen', '白棠邀你试补好的沙袋，你说有事，改日再练。', 'baitang');
          },
        },
      ],
    },
    {
      title: '檐下比一场',
      body: '又过了一年，檐下空出一块平地，白棠用石灰粉画了个圈，说只比拳脚，不伤和气，谁先出圈谁请灶房喝一碗甜粥。她解下腕上的护带，站在圈对面，眉眼带着笑，脚下已经站稳。',
      opts: [
        {
          t: '进圈，认真和她比一场',
          res: '你进圈起手，白棠抢了半步，掌风擦着耳边过去。几十招后你踩到石灰线，自己先笑了。甜粥你请。',
          fx: (s, e) => {
            addFavor(s, 'baitang', 14);
            gainMerit(s, 8);
            log(s, 'bond', '你在檐下石灰圈里和白棠认真比了一场，输了半招，请了甜粥。', 'baitang');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '不进圈，替他们数招当裁判',
          res: '你站在圈外数招，数到七十下，白棠逼得对手退到线边。她收手回头，问你数清没有。',
          fx: (s, e) => {
            addFavor(s, 'baitang', 10);
            gainMerit(s, 6);
            log(s, 'bond', '白棠在檐下石灰圈里和人比拳，你在圈外替他们数招当裁判。', 'baitang');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '去灶房先把甜粥订下',
          res: '你先去灶房订了粥。等圈里分出胜负，灶上正好端来，热气腾腾，谁输谁赢都没顾上辩。',
          fx: (s, e) => {
            addFavor(s, 'baitang', 10);
            addFavor(s, 'xiao', 4);
            gainMerit(s, 4);
            log(s, 'bond', '你提前去灶房订了甜粥，等檐下比拳散场，大家围着一人一碗。', 'baitang');
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],
};
