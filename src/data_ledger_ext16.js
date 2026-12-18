/* ===== 因果账 · 扩展包 16（协作者内容区：C-16 掌门 zongzhu「拜师/传位/试心」）；lead 只做接线，勿动 data_ledger.js 里已有的链 =====
 *
 * 写法照搬 src/data_ledger_ext15.js / src/data_ledger_ext9.js 与 src/data_ledger.js：
 *   每条链 = 一张开头卡（LEDGER_OPENERS_EXT16）+ 两幕回响（LEDGER_RETURNS_EXT16[chain]）。
 * 开头卡（once/sig，3 选项，至少 1 个真实代价、1 个“不按期待来”、拒绝有代价、ledger:1 标在记账选项、ledgerAdd 记账）
 *   → 第一幕回响（3 选项，>=2 个 ledgerSettle + next，1 个可“再欠着/换还法”）
 *   → 第二幕回响（>=2 选项都 ledgerSettle 收束，不再 next）。
 * 数值：好感 +8~18 / -5~8；功德 +6~12；灵石 ±2~4；寿元上限 +1 极少；log kind 只用 deed/omen/bond/evil；第三参传 who。
 * 已由 src/life.js 合并进 LEDGER_OPENERS / LEDGER_RETURNS，写入即生效。
 * 自检：node --check src/data_ledger_ext16.js；node scripts/validate-content.mjs；node scripts/sim-events.mjs 40。
 * 规范见 docs/handoff/TASKS_WAVE4.md 与 docs/COLLAB_BRIEF_FOR_ASSISTANT.md；新增链前先 grep chain 名/id。
 * 人物键：who / addFavor / log 用正式 id `zongzhu`（N-06 已进 PEOPLE）；账本 name 与正文称谓仍写「掌门」。
 *   账 id `lg_baishi_zongzhu(_2)` 是稳定内部键，不随人物键替换改变。
 */
import { ensure, ledgerAdd, ledgerSettle, addLingshi, spendLingshi, addItem, gainMerit, log, addFavor, spend, addSpanYears, addTribBoost, addIntent } from './life.js';

const y = (s) => ensure(s).year;
const nm = (e) => (e && (e.name || (e.who ? e.who : '那个人'))) || '那个人';
const next = (s, e, patch) => ledgerAdd(s, {
  id: `lg_${e.chain}_${e.who || 'x'}_${(patch.stage || 1) + 1}`,
  chain: e.chain, kind: patch.kind || 'favor', who: e.who, name: e.name,
  amount: patch.amount || 1, due: y(s) + (patch.years || 8), scene: e.scene || 'any',
  note: patch.note, stage: patch.stage || 1,
  branch: patch.branch !== undefined ? patch.branch : e.branch,
});

/* =============================== 开头 =============================== */

export const LEDGER_OPENERS_EXT16 = [
  /* ---------- 掌门：拜师 ---------- */
  {
    id: 'lg_baishi_open', once: true, sig: true,
    scenes: ['plaza', 'gate', 'library'],
    ageMin: 20, ageMax: 40,
    title: '拜师',
    body: '主殿的门敞着，掌门站在阶下，脚边放着一只铜盆，盆里泡着半本被雨打湿的名册。他刚把粘在一起的纸页揭开，指尖沾着墨，黑一道白一道。殿里那把主位椅子仍空着，椅背上搭了件旧外袍，袖口磨出了毛边。<details class="bio-fold"><summary style="min-height:0;padding:7px 10px">细看</summary><div class="bf-body">案上摆着一张拜师帖，帖角压在冷茶碗下，旁边还有半块没磨完的墨。「今日不说灵根，也不说境界。」他没有抬头，「我只问一句：你愿不愿意接主殿的差事。抄名、送信、值夜，做错了要改，漏了一个人，要去找。」茶碗里的水早凉了，碗沿缺了一小块。那张帖上的名字还空着，等你自己写。他说完，把一块干布递给你，让你先把手擦干，再碰那些名册。山门外有弟子练剑，喊声一阵一阵传上来，殿里却只有纸页被揭开的轻响。</div></details>',
    opts: [
      {
        t: '跪下敬茶，叫一声师父（−1 年）',
        ledger: 1,
        res: '你跪下把茶递过去。他接了，却没应那声师父，只让你起来研墨。那一年你抄完三本旧名册，手上的墨洗了半个月才淡。有个杂役的名字被水糊住，你照着他教的去斋堂、值房一处处问，才把人找回来。他没夸你，只把那一页晾在最通风的地方。',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'zongzhu', 12);
          log(s, 'deed', '你在主殿给掌门敬了拜师茶，替他抄了一年旧名册。', 'zongzhu');
          ledgerAdd(s, {
            id: 'lg_baishi_zongzhu', chain: 'baishi', kind: 'pact', who: 'zongzhu', name: '掌门',
            amount: 1, due: y(s) + 7, scene: 'plaza',
            note: '你在主殿敬了拜师茶，接下掌门门下抄名、送信的差事',
          });
        },
      },
      {
        t: '不跪，问拜师以后能不能说不',
        ledger: 1,
        res: '殿里静了一会儿。他把湿名册从盆里捞出来，放在布上吸水：「能。说不之前，先把理由写清楚。」他没让你在帖上署名，也没传任何功法，只把主殿后门的钥匙给了你，又派你去送三封催领冬衣的信。你走完三趟，才知道拜不拜师，差事都一样重。',
        fx: (s) => {
          ensure(s).wu += 1;
          addFavor(s, 'zongzhu', 9);
          log(s, 'bond', '你没跪拜师，只问掌门能不能说不。他给了你主殿后门的钥匙。', 'zongzhu');
          ledgerAdd(s, {
            id: 'lg_baishi_zongzhu', chain: 'baishi', kind: 'pact', who: 'zongzhu', name: '掌门',
            amount: 1, due: y(s) + 7, scene: 'plaza',
            note: '你没有行拜师礼，却接下了主殿后门的钥匙和那份差事',
          });
        },
      },
      {
        t: '把拜师帖推回去，说只想修行',
        res: '他把帖收回案上，没有劝。第二天，你本该去的内门听讲换成了外门抄经，执事说主殿的差事不养闲人。那一页讲的是门中旧例，你后来再没补上。年底核名时，与你同去的人都领到了冬衣和新的腰牌，只有你的名字还留在外门那一册。',
        fx: (s) => {
          addFavor(s, 'zongzhu', -7);
          log(s, 'omen', '掌门把拜师帖递给你，你推了回去。内门听讲换成了外门抄经。', 'zongzhu');
        },
      },
    ],
  },
];

/* =============================== 回响 =============================== */

export const LEDGER_RETURNS_EXT16 = {
  /* ---------- 掌门：传位 → 试心 ---------- */
  baishi: [
    {
      title: '传位',
      body: (s, e) => `七年后的一个夜里，掌门把你叫到主殿。案上没有茶，只有那枚掌门玉牌和一道没写完的传位令。他说要闭关，少则十年，多则未必出来；从明日起，主殿的名册、印信和每日早课都交给你。玉牌推到你面前时，在木案上碰出一声轻响。他的手没有立刻松开，仍按在牌面上。「先别忙着跪。」他看着你，「接了它，往后山上每一个人的去留，都会有人来问你。答得慢了，会有人替你答；答得快了，也可能答错。」案角还压着几张请示，一张是执事请罚迟到的药童，一张是外门弟子求换差事，最下面那张只写了一半，墨被水滴开了。灯芯爆了一下，墨在砚里慢慢变干。他把手从玉牌上收回去，指节在案面上停了停，殿外的风把门轴吹得响了一声。案角的请示纸被风掀起一角。`,
      opts: [
        {
          t: '双手接牌，答应守住山门（−1 年）',
          res: '你接了玉牌。头一年，你天不亮就起，核对执事房送来的每一页名册，把两笔错账追回库房，也把罚得过重的药童放回了丹房。他闭关前只看了一眼，说：「守山门不是守住这块牌子。是人走的时候，你还知道他去了哪里。」',
          fx: (s, e) => {
            spend(s, 1);
            addFavor(s, 'zongzhu', 15);
            gainMerit(s, 8);
            log(s, 'deed', '掌门把玉牌交给你，你替他打理了一年主殿事务。', 'zongzhu');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'pact', amount: 2, years: 8, note: '你接下掌门玉牌，替他守着主殿和一册人名', stage: 1 });
          },
        },
        {
          t: '问他：这是传位，还是又一场考试',
          res: '他没有否认，把传位令翻过去，背面是空的。「位子可以明天再传。」他说，「今晚先回答我，若有一个名字必须从册上划掉，你提笔之前会先问什么。」你答了几句，他都不置可否，只让你把案上那几张请示先带回去，第二天逐条回话。',
          fx: (s, e) => {
            ensure(s).wu += 1;
            addFavor(s, 'zongzhu', 11);
            log(s, 'bond', '你问掌门传位是不是又一场考试。他把空白的传位令翻了过去。', 'zongzhu');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'pact', amount: 2, years: 8, note: '掌门没有立刻传位，他要先看你怎样划掉一个名字', stage: 1 });
          },
        },
        {
          t: '把玉牌推回去，说自己接不住',
          res: '他看了你许久，把玉牌收回袖中。主殿的门从此关了半扇，寻常事务由几位长老分着管。你仍旧抄你的经，只是每次路过，都有人停下话头看你。那天夜里，他自己把玉牌收回木盒，盒盖合上的声音很轻。你在殿外站到雨停，也没等到他再开门。',
          fx: (s, e) => {
            addFavor(s, 'zongzhu', -5);
            e.due = y(s) + 4;
            e.shown = -99;
            log(s, 'omen', '掌门把玉牌递给你，你说接不住。主殿的门从此关了半扇。', 'zongzhu');
          },
        },
      ],
    },
    {
      title: '试心',
      body: (s, e) => `掌门出关那天，传位令仍压在砚台下。他把名册翻到新近的一页，递给你一支笔。管库房的弟子将三枚灵石记成了药材，执法堂按旧例判除名；那人初来主殿时，曾替你补过被雨泡烂的两页名册，手指被纸边划了好几道。「旧例是划名，」掌门说，「新规是赔清亏空，留堂察看三年。你执笔，你来定。」殿外有人等着回话，风从半开的门里进来，吹得纸角一下一下卷起。那支笔的笔杆被磨得发亮，不知经过多少人的手。掌门没有催，只把砚台往你这边推了推。你这才看见，名册夹层里还夹着那张没写完的传位令，落款处空着，等你的名字，也等你先落下这一笔。他把砚台又往你面前推了推，笔杆上的磨痕被烛光照得发亮，殿外的人没有催。风把传位令的落款吹得翘起来。`,
      opts: [
        {
          t: '按旧例，划掉那个名字',
          res: '墨把名字盖住了。那人被带下去时没有喊冤，只回头看了一眼案上的名册。掌门没有夸你，只把玉牌慢慢收回袖中：「你学会划名字了。」他停了一下，「还没学会问，这一笔下去，那个人往后去哪儿。」传位令当晚被压回了柜底。',
          fx: (s, e) => {
            addFavor(s, 'zongzhu', -6);
            log(s, 'evil', '你在掌门递来的名册上划掉了那个管库弟子的名字。', 'zongzhu');
            ledgerSettle(s, e.id, 'done');
          },
        },
        {
          t: '放下笔，先查那三枚灵石的去向（−1 年）',
          res: '你查了一年，查出灵石是被前任执事挪走的，账却落在那弟子名下。你把账本、领料单和当夜值房的记录一并摆在案上，又追回了那三枚灵石。亏空补齐那天，掌门把传位令上的空处填上了你的名字，又让你亲手把旧例改了一条：除名之前，先问钱去了哪里。',
          fx: (s, e) => {
            spend(s, 1);
            gainMerit(s, 10);
            addFavor(s, 'zongzhu', 16);
            log(s, 'deed', '你查清三枚灵石的去向，没有让管库弟子替人顶罪。', 'zongzhu');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '把玉牌放回案上，说这个位子不接了',
          res: '你没有划名，也没有接传位令。掌门没有留你，只让你把那页名册抄一份留底。你走出主殿时，天已经黑了，身后的灯亮到很晚。后来位子传给了别人。再有人念名字时，你总要先看一眼那支磨亮的笔。',
          fx: (s, e) => {
            addFavor(s, 'zongzhu', -5);
            gainMerit(s, 6);
            log(s, 'omen', '你放下掌门玉牌，没有接传位，也没有划掉那个名字。', 'zongzhu');
            ledgerSettle(s, e.id, 'refused');
          },
        },
      ],
    },
  ],
};
