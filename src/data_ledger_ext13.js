/* ===== 因果账 · 扩展包 13（协作者内容区：C-13 说书人 w_06（第二链）；lead 只做接线，勿动 data_ledger.js 里已有的链）=====
 *
 * 写法完全照搬 src/data_ledger.js 与已有 ext：每条链 = 一张开头卡（LEDGER_OPENERS_EXT13）+ 两次回响（LEDGER_RETURNS_EXT13[chain]）。
 * 现成范例：src/data_ledger_ext9.js（陈执事 fuxu / 青梧 dongshou）。
 * 开头卡（once/sig，3 选项，至少 1 个真实代价、1 个"不按期待来"、拒绝有代价、ledger:1 标在记账选项、ledgerAdd 记账）
 *   → 第一幕回响（3 选项，>=2 个 ledgerSettle + next，1 个可"再欠着/换还法"）
 *   → 第二幕回响（>=2 选项都 ledgerSettle 收束，不再 next）。
 * 数值：好感 +8~18 / -5~-8（推掉=拒还）；功德 +6~12；灵石 +-2~4；寿元上限 +1 极少；log kind 只用 deed/omen/bond/evil；第三参传 who。
 * 本包链名：gaikou（说书人借你换岗那件事编书 → 书传歪了 → 有人出钱让他改口）。
 *   与 C-08 的 huaben（照你的样子编书 / 守墓改守门 / 撕手稿）刻意错开：这里不写"改名字/改行当/撕手稿"，
 *   写的是"他已经把你的真事写进书里、结尾替你改了"，第二幕的关口是"他被人要求改口，把这事按到别人头上"。
 * 已由 src/life.js 合并进 LEDGER_OPENERS / LEDGER_RETURNS，写入即生效。
 * 自检：node --check src/data_ledger_ext13.js；node scripts/validate-content.mjs；node scripts/sim-events.mjs 40。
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

/* =============================== 开头 =============================== */

export const LEDGER_OPENERS_EXT13 = [
  /* ---------- 说书人：书里那半截 ---------- */
  {
    id: 'lg_gaikou_open', once: true, sig: true,
    scenes: ['plaza', 'gate', 'map'],
    ageMin: 24, ageMax: 60,
    title: '书里那半截',
    body: '散场了，说书人拿袖子擦醒木，叫住你。他从袖里摸出一张纸，上头三行字，第一行的名字划掉了。「上个月三更，山门口换岗，是你吧。」他把纸压在醒木底下，「我写了。结尾我改的——书里那个人，被赶下山了。」纸上的墨迹还没干，醒木边上落着一层细灰，他的袖口磨得发亮。他说完，把醒木往桌上一按，茶摊后头有人收碗，木桶响了两声。醒木按在桌上，摊边的茶碗收了半桌，收碗的木桶在桌脚磕了两下。',
    opts: [
      {
        t: '把那半截讲给他（−1 年）',
        ledger: 1,
        res: '你讲到天快亮：谁值的岗，孩子烧到几度，你替他站到寅时。他没插一句，只在纸上添了两笔。',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'w_06', 10);
          ledgerAdd(s, {
            id: 'lg_gaikou_w_06', chain: 'gaikou', kind: 'pact', who: 'w_06', name: '说书人',
            amount: 1, due: y(s) + 7, scene: 'plaza',
            note: '你把换岗那半截事讲给了说书人',
          });
        },
      },
      {
        t: '只说能说的那半截',
        ledger: 1,
        res: '你说了换岗，没说为什么换。他把笔停在半空，停了一会儿，说：缺的那块我自己编。',
        fx: (s) => {
          ensure(s).wu += 1;
          addFavor(s, 'w_06', 4);
          ledgerAdd(s, {
            id: 'lg_gaikou_w_06', chain: 'gaikou', kind: 'pact', who: 'w_06', name: '说书人',
            amount: 1, due: y(s) + 7, scene: 'plaza',
            note: '你只给说书人讲了能讲的那半截',
          });
        },
      },
      {
        t: '让他把那页撕了',
        res: '他没撕，把纸折起来塞回袖子：「我撕了，别人也会讲。」那天他早早收了摊。',
        fx: (s) => {
          addFavor(s, 'w_06', -6);
          log(s, 'omen', '说书人把换岗那件事写进了书里，你让他撕了。', 'w_06');
        },
      },
    ],
  },
];

/* =============================== 回响 =============================== */

export const LEDGER_RETURNS_EXT13 = {
  /* ---------- 说书人：台下有人问 → 改口 ---------- */
  gaikou: [
    {
      title: '台下有人问',
      body: (s, e) => `书传到第三个镇子。茶楼里一个穿内门服的拍了下桌子：「换岗那段，真的假的？」说书人的醒木在手里转了半圈，没落下去。他往你这边看。茶楼里有人把茶碗放下，碗底磕在桌上，四周的声音低了一截。说书人的手按在醒木上。`,
      opts: [
        {
          t: '站起来认下',
          res: '你说那晚换岗的是你。内门那人看了你一会儿，把茶钱结了。散场后说书人跟出来：「这句不用改了。」',
          fx: (s, e) => {
            addFavor(s, 'w_06', 14);
            gainMerit(s, 10);
            log(s, 'bond', '茶楼里有人问换岗那段真假，你站起来认了。', 'w_06');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 10, note: '说书人记着你在茶楼认了那句', stage: 1 });
          },
        },
        {
          t: '替他把话岔开（−2 灵石）',
          res: '你叫了一壶茶，钱压在桌上，说后半段还没讲。那人真坐下了，听到散场，末了说：编得不错，可惜是假的。',
          cond: (s) => (ensure(s).lingshi || 0) >= 2,
          fx: (s, e) => {
            spendLingshi(s, 2);
            addFavor(s, 'w_06', 10);
            gainMerit(s, 6);
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 10, note: '你花一壶茶替说书人把话岔开了', stage: 1 });
          },
        },
        {
          t: '起身走',
          res: '你走出茶楼，后头醒木一直没响。第二天听说那场书没讲完，茶钱退了一半。',
          fx: (s, e) => {
            addFavor(s, 'w_06', -5);
            e.due = y(s) + 5;
            e.shown = -99;
            log(s, 'omen', '茶楼里有人追问换岗那段真假，你起身走了。', 'w_06');
          },
        },
      ],
    },
    {
      title: '改口',
      body: (s, e) => `入冬，内门来了个人，坐着听完整段。散场后他把说书人叫到一边：书里那个人若是本门弟子，私自换岗要罚；改成一个早年的散修，这事就压下去了。第二天说书人把新写的三行念给你听——三更改五更，弟子改散修。念完他抬眼看你。新写的三行纸边还粘着墨，他指腹上沾了一点黑，茶楼的凳子倒扣着。他把纸折了一折。`,
      opts: [
        {
          t: '改。就当我没做过',
          res: '他把新稿誊清，旧稿折了四折压在箱底，没烧。街上再没人提那晚换岗的事。',
          fx: (s, e) => {
            addFavor(s, 'w_06', 8);
            gainMerit(s, 6);
            log(s, 'omen', '换岗那段被改成了别人的事，你没拦。', 'w_06');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '不改，罚我自己认',
          res: '你去管事那儿认了，罚两块灵石。回来时那稿子还在说书人袖里，没换一个字。',
          cond: (s) => (ensure(s).lingshi || 0) >= 2,
          fx: (s, e) => {
            spendLingshi(s, 2);
            addFavor(s, 'w_06', 16);
            gainMerit(s, 12);
            log(s, 'deed', '书里那段没改成别人的，你自己去认了罚。', 'w_06');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '让他两版都讲',
          res: '他说两版一起讲，听的人自己挑。内门那人后来又来过，站在后头听完，没说话。',
          fx: (s, e) => {
            addFavor(s, 'w_06', 12);
            gainMerit(s, 8);
            ensure(s).wu += 1;
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],
};
