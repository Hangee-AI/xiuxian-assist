/* ===== 因果账 · 扩展包 14（协作者内容区：C-14 盲厨子 w_09（斋堂·灶与灯）；lead 只做接线，勿动 data_ledger.js 里已有的链）=====
 *
 * 写法完全照搬 src/data_ledger.js 与已有 ext：每条链 = 一张开头卡（LEDGER_OPENERS_EXT14）+ 两次回响（LEDGER_RETURNS_EXT14[chain]）。
 * 现成范例：src/data_ledger_ext9.js（陈执事 fuxu / 青梧 dongshou）。
 * 开头卡（once/sig，3 选项，至少 1 个真实代价、1 个"不按期待来"、拒绝有代价、ledger:1 标在记账选项、ledgerAdd 记账）
 *   → 第一幕回响（3 选项，>=2 个 ledgerSettle + next，1 个可"再欠着/换还法"）
 *   → 第二幕回响（>=2 选项都 ledgerSettle 收束，不再 next）。
 * 数值：好感 +8~18 / -5~-8（推掉=拒还）；功德 +6~12；灵石 +-2~4；寿元上限 +1 极少；log kind 只用 deed/omen/bond/evil；第三参传 who。
 * 本包链名：liuhua（盲厨子让你把锅底那份稠的送下山 → 她带回一句「别留了」→ 你多说的那句“两个杂粮饼”，她上山来问）。
 *   与 C-08 的 yifan（记你账上的一顿 / 掌勺 / 背米 / 压火）刻意错开：这里不写欠饭还饭、不写掌勺、不写灶火大小，
 *   写的是「替人留菜 + 替人带话」——欠的是一句话，多给的也是一句话，话说出口就收不回。
 *   与 w_09 词条里「夜半留一碗」「旧勺传人」错开：本链只用砂锅、旧布、锅底稠的那份、两个杂粮饼、野菜。
 * 已由 src/life.js 合并进 LEDGER_OPENERS / LEDGER_RETURNS，写入即生效。
 * 自检：node --check src/data_ledger_ext14.js；node scripts/validate-content.mjs；node scripts/sim-events.mjs 40。
 * 新增链前先 grep chain 名/id；规范与报告格式见 docs/COLLAB_BRIEF_FOR_ASSISTANT.md 与 docs/handoff/TASKS_WAVE3.md。
 */
import {
  ensure, ledgerAdd, ledgerSettle, addLingshi, spendLingshi, addItem, gainMerit, log, addFavor, spend,
  addSpanYears, addTribBoost, addIntent,
} from './life.js';

const y = (s) => ensure(s).year;
const nm = (e) => (e && (e.name || (e.who ? e.who : '那个人'))) || '那个人';
const next = (s, e, patch) => ledgerAdd(s, {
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

/* 只读另一条链的旧账，不回写对方文件：yifan 第二幕「火太大了」了结过，
 * 本链第二幕就多一句嘴。指向 yifan 第二幕的账 id（lg_yifan_w_09_2），
 * 不新增卡、不改 data_ledger_ext8.js，也不碰任何系统字段。 */
const ledgerSince = (s, id) => !!((ensure(s).ledgerDone || {})[id]);

/* =============================== 开头 =============================== */

export const LEDGER_OPENERS_EXT14 = [
  /* ---------- 盲厨子：锅底那份稠的 ---------- */
  {
    id: 'lg_liuhua_open', once: true, sig: true,
    scenes: ['plaza', 'gate', 'map'],
    ageMin: 26, ageMax: 62,
    title: '锅底那份稠的',
    body: '斋堂收了摊。灶房里只剩你们两个人，外头有人收碗，木桶碰在门框上，响了两下。灶台上摆着一排洗好的碗，倒扣着。盲厨子把锅底那份稠的刮进一只带耳的砂锅，扣上木盖，用旧布裹了两圈，布角打了个死结。<details class="bio-fold"><summary style="min-height:0;padding:7px 10px">细看</summary><div class="bf-body">他伸手摸了摸砂锅的耳，确认盖扣严了，才把它往你手边推：「山下田埂那家，娃病着。你给她。」他停了停，手指在灶台上敲了两下，「回来跟我说一句：她收了没有。」你拎起砂锅，他又开口，声音低了些：「她男人那年进山，从我这儿拿过两个杂粮饼。这话我没跟她说过。」锅底烫手，木盖边沿还冒着一点白气。盲厨子把灶台上的抹布叠了叠，放在锅边，手停在灶沿上。</div></details>',
    opts: [
      {
        t: '拎着砂锅下山（−1 年）',
        ledger: 1,
        res: '砂锅还温着，隔着旧布烫手。田埂上那间屋门虚掩着，院里晾着一件小衣裳。娃躺在里屋，咳一声要停半天。她把砂锅接过去，先掀开盖闻了闻，问：他尝过没有。你说没有。她哦了一声，端着锅进了里屋，出来时锅空了，锅底刮得很干净。她让你等一等，转身去灶间烧水。',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'w_09', 10);
          ledgerAdd(s, {
            id: 'lg_liuhua_w_09', chain: 'liuhua', kind: 'pact', who: 'w_09', name: '盲厨子',
            amount: 1, due: y(s) + 3, scene: 'plaza',
            note: '你替盲厨子把一锅菜送下山，欠他一句回话',
          });
        },
      },
      {
        t: '问他为什么不自己去',
        ledger: 1,
        res: '你把砂锅放下，问他为什么不自己去。他把灶门掩上，火在里头闷了一下：「我下去，她就不肯收了。她认得出我的脚步。上回我送到田埂口，她追出来，把锅塞回我怀里。」你没再问，拎起砂锅。他在后头说：回来跟我说一句。',
        fx: (s) => {
          ensure(s).wu += 1;
          addFavor(s, 'w_09', 4);
          ledgerAdd(s, {
            id: 'lg_liuhua_w_09', chain: 'liuhua', kind: 'pact', who: 'w_09', name: '盲厨子',
            amount: 1, due: y(s) + 3, scene: 'plaza',
            note: '你问盲厨子为什么不自己下山送那锅菜',
          });
        },
      },
      {
        t: '把砂锅放回灶台',
        res: '你没接。他把砂锅端起来，放到灶台最里头，盖上木盖，又用那块旧布盖了一层，把布角叠好压在锅底下。第二天清早，那份菜还在那儿，面上凝了一层白油。',
        fx: (s) => {
          addFavor(s, 'w_09', -6);
          log(s, 'omen', '盲厨子让你把一锅菜送下山，你把砂锅放回了灶台。', 'w_09');
        },
      },
    ],
  },
];

/* =============================== 回响 =============================== */

export const LEDGER_RETURNS_EXT14 = {
  /* ---------- 盲厨子：锅回来了 → 话收不回去 ---------- */
  liuhua: [
    {
      title: '锅回来了',
      body: (s, e) => `砂锅回来了，洗得干净，旧布还是那一块，死结换成了活结。斋堂还没上人，长凳翻在桌上晾着，地上的水没干。她没进门，站在斋堂门口，鞋上沾着田里的泥：「跟他说，别留了。这锅我洗了三遍，布也搓过了。」她说话时没看你，看的是灶房那扇门。说完就走，走到院门口又回头看了一眼灶房。盲厨子背对着门，勺子停在锅沿上，等你开口。他没动，像在听你的脚步。灶膛里的火低下去，锅底响了一声。砂锅放在灶台上，旧布结松开一半，她的鞋印留在门口的水渍里。灶台上的抹布还湿着。`,
      opts: [
        {
          t: '回灶房，原话带到',
          res: '你回灶房，把「别留了」原样说给他。他嗯了一声，把砂锅收进灶台里侧。他没问她在门口站了多久，也没再添柴，火自己低下去。第二天你路过斋堂，锅还在原处，里头又盛满了，木盖扣得严严的。第三天也是。',
          fx: (s, e) => {
            addFavor(s, 'w_09', 10);
            gainMerit(s, 8);
            log(s, 'bond', '你把「别留了」原样带给了盲厨子。', 'w_09');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 5, note: '盲厨子知道你把「别留了」带回来了', stage: 1 });
          },
        },
        {
          t: '追出去，把那两个饼的事告诉她',
          res: '她站住了，没回头：「他没跟我说过。」你说他也没让我说。她把砂锅往你手里一塞，走了。走出十几步，才听见她说了句什么，风大，没听清。他问：她往哪边走的。你说往山下。他嗯了一声。',
          fx: (s, e) => {
            addFavor(s, 'w_04', 4);
            addFavor(s, 'w_09', 12);
            gainMerit(s, 4);
            log(s, 'omen', '你把两个杂粮饼的事，替盲厨子说给了山下那家。', 'w_09');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 5, note: '你把两个杂粮饼的事替盲厨子说了出去', stage: 1 });
          },
        },
        {
          t: '把话咽回去，说：她说谢你',
          res: '你进了灶房，说她收了，还说了声谢。他点点头，把锅端回灶台。你没走，他也没再问。那口锅在灶台上放了一夜，第二天清早不见了。灶台擦得很干净，像什么也没放过。灶房里有一股糊味，是他忘了翻锅。你没问他那一锅去了哪儿。',
          fx: (s, e) => {
            addFavor(s, 'w_09', -4);
            e.due = y(s) + 5;
            e.shown = -99;
            log(s, 'omen', '农妇说的是「别留了」，你回去说成了「谢你」。', 'w_09');
          },
        },
      ],
    },
    {
      title: '话收不回去',
      body: (s, e) => `入冬，农妇牵着娃上了山。她挎着一只篮子，里头是刚挖的野菜，根上还带着土。斋堂里没有人吃饭，桌子擦得发亮。她把篮子放在门槛外，说：我来问一句。娃蹲下去，把一根野菜扶正。她看了看灶后那个人：「大哥，我男人进山那年，是不是从你这儿拿过饼？」盲厨子没回头，手里的勺子在锅底刮了一圈，又刮了一圈。娃在她身后咳了一声。${ledgerSince(s, 'lg_yifan_w_09_2') ? '你想起上回他让你压火，也是这样一个晚上，灶膛里的火不肯低下去。' : ''}篮子里野菜根上的泥落了一地，娃把袖子往手上拉了拉，灶房的门帘被风吹得响，盲厨子的勺子停在锅沿上。`,
      opts: [
        {
          t: '替他把话接过来：拿过，两个',
          res: '她听完，把篮子放在灶台上，一把野菜一把野菜地往外摆，摆了很久。盲厨子始终没回头。锅里的水开了，溢出来一点，他也没去揭盖。娃伸手去够灶台上的野菜，被她按住了。她把最后一根野菜摆齐，才直起腰，没再问第二遍。',
          fx: (s, e) => {
            addFavor(s, 'w_09', 10);
            addFavor(s, 'w_04', 6);
            gainMerit(s, 10);
            log(s, 'bond', '农妇上山来问，你替盲厨子把两个杂粮饼的事认了下来。', 'w_09');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '说不知道，让她自己问',
          res: '她问了一遍。灶后的人说记不清了。盲厨子把勺子放回锅里，盖上了盖。她牵着娃下山，篮子留在门口，野菜一棵没少。娃回头看了一眼灶台。那天夜里，灶上留了两份，一份在锅台上，一份在灶台里侧。',
          fx: (s, e) => {
            addFavor(s, 'w_09', 2);
            gainMerit(s, 6);
            log(s, 'omen', '农妇问起她男人，你说不知道。', 'w_09');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '把娃领到灶边，自己走开',
          res: '你在门外站了半炷香。里头没有哭声，只有勺子碰锅沿的轻响。再进去时，娃捧着一碗热的，她坐在灶前的矮凳上，眼睛是红的。盲厨子没问你去了哪儿。他把灶上那只砂锅的盖扣上，说：下回别带东西。她走时把篮子也带走了。灶上的水汽把窗纸糊住了一角。',
          fx: (s, e) => {
            addFavor(s, 'w_09', 14);
            gainMerit(s, 8);
            ensure(s).wu += 1;
            log(s, 'bond', '你把娃领到灶边，让他们自己说。', 'w_09');
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],
};
