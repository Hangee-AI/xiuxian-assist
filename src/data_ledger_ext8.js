/* ===== 因果账 · 扩展包 8（协作者内容区：C-08 说书人 w_06 / 盲厨子 w_09；lead 只做接线，勿动 data_ledger.js 里已有的链）=====
 *
 * 这个文件是给「内容协作者」写新因果链的地方，结构完全照搬 src/data_ledger.js：
 *   - 每条链 = 一张开头卡（LEDGER_OPENERS_EXT8）+ 两次回响（LEDGER_RETURNS_EXT8[chain]）。
 *   - 开头卡在普通事件池里出现，选完用 ledgerAdd 记一笔账；
 *   - 第一次回响把账收一半，并用 next() 把下一笔挂上（stage:1）；
 *   - 第二次回响收束这条线（ledgerSettle 清账）。
 *   - 现成范例：src/data_ledger.js 的 night 链（开头 lg_night_open / 回响 night[0] night[1]）。
 *   - 说书人：故事真假 / 借你的事编书；盲厨子：看不见的人 / 听声辨菜 / 欠一顿饭。
 *   - 本包链名：huaben / yifan。
 * 已由 src/life.js 合并进 LEDGER_OPENERS / LEDGER_RETURNS，写入即生效。
 * 写作规范、禁区、自检命令与报告格式见 docs/COLLAB_BRIEF_FOR_ASSISTANT.md 与 docs/handoff/TASKS_MULTI_AGENT.md。
 * 新增链前先 grep 一遍 id / chain 名，避免重名；写完跑 `node --check src/data_ledger_ext8.js`。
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

/* =============================== 开头 =============================== */

export const LEDGER_OPENERS_EXT8 = [
  /* ---------- 说书人：照你的样子讲 ---------- */
  {
    id: 'lg_huaben_open', once: true, sig: true,
    scenes: ['plaza', 'gate', 'map'],
    ageMin: 22, ageMax: 58,
    title: '照你的样子讲',
    body: '说书人在广场上摆了场子，讲一段新书：一个外门弟子，替人守了十年墓。散场后他找到你：「书里的人，我想照着你的样子讲。名字改一个字。」他捏着笔等你答。他说完把笔递过来，笔杆上有一圈牙印，摊角的纸被风掀起一张。广场上的人已经散了大半，剩几个孩子蹲在石阶边捡瓜子壳。说书人把笔杆上的牙印转了个向，摊角的纸被风掀起一张。',
    opts: [
      {
        t: '让他照着讲',
        ledger: 1,
        res: '他问一句写一句：哪年入门，使什么兵器，怕不怕黑。写完把纸吹干，折进袖子。',
        fx: (s) => {
          addFavor(s, 'w_06', 6);
          ledgerAdd(s, {
            id: 'lg_huaben_w_06', chain: 'huaben', kind: 'pact', who: 'w_06', name: '说书人',
            amount: 1, due: y(s) + 7, scene: 'plaza',
            note: '说书人照着你的样子编了一段书',
          });
        },
      },
      {
        t: '讲，但把守墓改成守门',
        ledger: 1,
        res: '他说行。改完念了一遍，说：守门的人多，听着也像你。',
        fx: (s) => {
          ensure(s).wu += 1;
          addFavor(s, 'w_06', 2);
          ledgerAdd(s, {
            id: 'lg_huaben_w_06', chain: 'huaben', kind: 'pact', who: 'w_06', name: '说书人',
            amount: 1, due: y(s) + 7, scene: 'plaza',
            note: '你让说书人把守墓改成了守门',
          });
        },
      },
      {
        t: '不许提我',
        res: '他把笔帽扣上，笑了一下：「那我自己编。」',
        fx: (s) => {
          addFavor(s, 'w_06', -6);
          log(s, 'omen', '说书人要照你的样子编书，你不许。', 'w_06');
        },
      },
    ],
  },

  /* ---------- 盲厨子：记你账上的一顿 ---------- */
  {
    id: 'lg_yifan_open', once: true, sig: true,
    scenes: ['plaza', 'gate', 'map'],
    ageMin: 20, ageMax: 58,
    title: '记你账上的一顿',
    body: '斋堂收摊了，盲厨子还在灶前。他听出是你，多舀一勺扣在你碗里：「记你账上。哪天你吃不上饭，来。」他用手背碰了碰碗沿，试温度。碗里热气顶着，勺沿缺口磨得发亮，他手背上的烫疤在灯下泛白。他转身去擦灶台，抹布在锅沿上绕了一圈，水声滴在砖地上。盲厨子把碗沿摸了一遍，勺沿缺口磨得发亮，灶膛里的火低着。',
    opts: [
      {
        t: '认下这一顿',
        ledger: 1,
        res: '他点头，把碗往你手边推了推：「凉了不好吃。」',
        fx: (s) => {
          addFavor(s, 'w_09', 6);
          ledgerAdd(s, {
            id: 'lg_yifan_w_09', chain: 'yifan', kind: 'debt', who: 'w_09', name: '盲厨子',
            amount: 1, due: y(s) + 8, scene: 'plaza',
            note: '你欠盲厨子一顿饭',
          });
        },
      },
      {
        t: '把饭钱压在碗底（−2 灵石）',
        res: '他摸到灵石，捏了捏，塞回你手里：「我这儿不收钱。要给，给柴房那个，他三天没吃了。」',
        cond: (s) => (ensure(s).lingshi || 0) >= 2,
        fx: (s) => {
          spendLingshi(s, 2);
          addFavor(s, 'w_09', 8);
          gainMerit(s, 8);
          log(s, 'deed', '那碗饭钱，你给了柴房那个三天没吃饭的。', 'w_09');
        },
      },
      {
        t: '说不用记',
        res: '他没再说，把勺子放回锅里。你端着碗出去，听见他在后头添了一勺水。',
        fx: (s) => {
          addFavor(s, 'w_09', -6);
          log(s, 'omen', '盲厨子说记你账上，你说不用记。', 'w_09');
        },
      },
    ],
  },
];

/* =============================== 回响 =============================== */

export const LEDGER_RETURNS_EXT8 = {
  /* ---------- 说书人：书里的那个人 ---------- */
  huaben: [
    {
      title: '书里的那个人',
      body: (s, e) => `书传开了。有人在茶楼拍桌子说你守的是自家祖坟，有人说是替仇人守的。说书人坐在角落里听，没辩。他见你来了，把茶推过来：「你听，他们比我编得好。」茶楼里的人拍着桌子笑，说书人把茶碗转了半圈，眼睛看着桌面。他把茶往你这边又推了推。`,
      opts: [
        {
          t: '由他们讲',
          res: '你坐下把那碗茶喝了。散场时有人来问是不是你，你说不是。',
          fx: (s, e) => {
            addFavor(s, 'w_06', 12);
            gainMerit(s, 6);
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 10, note: '说书人记着你说「由他们讲」', stage: 1 });
          },
        },
        {
          t: '上台自己讲一遍（−1 年）',
          res: '你讲了半个时辰，讲得干巴巴。台下没人走。说书人在旁边一直没笑。',
          fx: (s, e) => {
            spend(s, 1);
            ensure(s).wu += 1;
            addFavor(s, 'w_06', 8);
            gainMerit(s, 10);
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 10, note: '说书人听你自己讲完了那段', stage: 1 });
          },
        },
        {
          t: '让他改回来',
          res: '他说改不了了，书已经传出去。他答应下一段替你圆一句。',
          fx: (s, e) => {
            addFavor(s, 'w_06', 4);
            e.due = y(s) + 5;
            e.shown = -99;
            log(s, 'omen', '书里的那个「你」传歪了，你让说书人改回来。', 'w_06');
          },
        },
      ],
    },
    {
      title: '撕下来的那页',
      body: (s, e) => `说书人要北上了。他从箱底翻出一沓纸，是那段书的手稿。「这一页我撕了。」他把纸推过来，「讲的人太多，真的那版没人信了。」纸上是你当年答的那三个细节。纸边被翻得发毛，背面用炭画着几道杠，他把手按在纸上，没抽回去。窗外起风，茶棚的布帘乱摆。`,
      opts: [
        {
          t: '收下那页',
          res: '纸上有他的字，也有你的话，中间隔了很多年。你折起来收进柜子。',
          fx: (s, e) => {
            const l = ensure(s);
            if (!l.keepsakes.storyteller_page) {
              l.keepsakes.storyteller_page = {
                name: '说书人的手稿一页', desc: '半页他的字，半页你的话。纸很脆。',
                year: l.year, from: '说书人',
              };
            }
            addFavor(s, 'w_06', 10);
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '让他带走，接着讲',
          res: '他把那页塞回箱底，说：那我就不撕了。',
          fx: (s, e) => {
            gainMerit(s, 8);
            addFavor(s, 'w_06', 12);
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '问他哪一版是真的',
          res: '他说：你记得的那版。说完把箱子扣上，扣了两下才扣严。',
          fx: (s, e) => {
            ensure(s).wu += 2;
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],

  /* ---------- 盲厨子：灶上的火小了 ---------- */
  yifan: [
    {
      title: '灶上的火小了',
      body: (s, e) => `斋堂换了人。盲厨子坐在灶边，手抖得舀不起一勺汤。新来的火工说，上头让他歇着，他不肯。「你还欠我一顿。」他说，「今天该还了。」新来的火工把柴码在灶边，手在围裙上擦了擦，灶膛里的火低着。屋里有一股糊味。灶台边搁着一只缺口的木勺，勺柄被手磨得发亮。盲厨子的手搭在膝上，指节上沾着面粉。`,
      opts: [
        {
          t: '替他掌一天勺（−1 年）',
          res: '你按他说的听声：水开了是细响，油热了是闷响。一天下来，手背上烫了两个泡。他摸了摸你的手背，说：明天还来。',
          fx: (s, e) => {
            spend(s, 1);
            addFavor(s, 'w_09', 16);
            gainMerit(s, 12);
            log(s, 'bond', '你替盲厨子掌了一天勺。', 'w_09');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 10, note: '盲厨子记着你替他掌过一天勺', stage: 1 });
          },
        },
        {
          t: '背半袋米上山还他（−2 灵石）',
          res: '他摸米的手停了一下，说：这不是我那顿。他把米袋往灶台底下推了推。',
          cond: (s) => (ensure(s).lingshi || 0) >= 2,
          fx: (s, e) => {
            spendLingshi(s, 2);
            addFavor(s, 'w_09', 8);
            gainMerit(s, 6);
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 10, note: '你背了半袋米还给盲厨子', stage: 1 });
          },
        },
        {
          t: '说自己吃过了',
          res: '他没再问，把手收回袖子里。那天他没吃饭。灶上的锅烧干了，糊味一直没散。',
          fx: (s, e) => {
            addFavor(s, 'w_09', -5);
            e.due = y(s) + 5;
            e.shown = -99;
            log(s, 'omen', '盲厨子让你还那一顿，你说自己吃过了。', 'w_09');
          },
        },
      ],
    },
    {
      title: '火太大了',
      body: (s, e) => `盲厨子让人把你叫到灶前，说他睡不着。「火太大了，你去压一压。」他躺在里屋，手还朝灶那边指着。里屋的窗纸破了一角，风把纸边吹得响，灶膛里的柴已经塌下去。他咳了一声，又咳了一声。里屋的床边摆着一只旧木凳，凳面上放着一碗凉透的水。灶房的门帘掀了一半，风从门缝里钻进来。`,
      opts: [
        {
          t: '去把灶火压小',
          res: '你压了两块炭下去，火低下来。他在里屋说了一句：这样就好。炭块裂开一道缝，发出轻响。',
          fx: (s, e) => {
            addFavor(s, 'w_09', 14);
            gainMerit(s, 8);
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '把灶封了，让他睡',
          res: '你把灶门压严。第二天早上，灶是冷的，他睡得比谁都沉。灶台边落了半碗没动过的粥。',
          fx: (s, e) => {
            gainMerit(s, 12);
            addFavor(s, 'w_09', 10);
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '坐在灶边听火',
          res: '火在灶里响，一高一低。你听了一夜，才听出那不是风声。天快亮时，里屋的咳嗽声停了。',
          fx: (s, e) => {
            ensure(s).wu += 2;
            addFavor(s, 'w_09', 8);
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],
};
