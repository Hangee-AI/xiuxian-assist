/* ===== 因果账 · 扩展包 10（协作者内容区：C-10 赵阈 zhao（内门·规矩/名册）；lead 只做接线，勿动 data_ledger.js 里已有的链）=====
 *
 * 写法完全照搬 src/data_ledger.js 与已有 ext：每条链 = 一张开头卡（LEDGER_OPENERS_EXT10）+ 两次回响（LEDGER_RETURNS_EXT10[chain]）。
 * 现成范例：src/data_ledger_ext9.js（陈执事 fuxu / 青梧 dongshou）与 src/data_ledger.js 的 night 链。
 * 开头卡（once/sig，3 选项，至少 1 个真实代价、1 个"不按期待来"、拒绝有代价、ledger:1 标在记账选项、ledgerAdd 记账）
 *   → 第一幕回响（3 选项，>=2 个 ledgerSettle + next，1 个可"再欠着/换还法"）
 *   → 第二幕回响（>=2 选项都 ledgerSettle 收束，不再 next）。
 * 数值：好感 +8~18 / -5~-6（推掉=拒还）；功德 +6~12；灵石 +-2~4；寿元上限 +1 极少；log kind 只用 deed/omen/bond/evil；第三参传 who。
 * 已由 src/life.js 合并进 LEDGER_OPENERS / LEDGER_RETURNS，写入即生效。
 * 自检：node --check src/data_ledger_ext10.js；node scripts/validate-content.mjs；node scripts/sim-events.mjs 40。
 * 新增链前先 grep chain 名/id；规范与报告格式见 docs/COLLAB_BRIEF_FOR_ASSISTANT.md 与 docs/handoff/TASKS_WAVE3.md。
 *
 * 本包链名：dingming（赵阈：补额签 → 名册上那一行 → 四块灵石）。
 * 题材：名额（内门补额）/ 替人顶过（代考请托的具结）/ 师门旧账（师父当年替人作保的二十块灵石）。
 * 刻意避开：shicheng 的听讲竹牌与师父的孙子、zhao 心事线的碑与磨掉的名字、d_zhao_sash 的剑穗、主线的册子。
 * 时间：开头 22–26 岁，due +3、第二笔 +3，收在赵阈 33 岁下山（zhao_leave）之前，避免账随人搁下。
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

export const LEDGER_OPENERS_EXT10 = [
  /* ---------- 赵阈：补额签 ---------- */
  {
    id: 'lg_dingming_open', once: true, sig: true,
    scenes: ['plaza', 'library', 'gate'],
    ageMin: 22, ageMax: 26,
    title: '补额签',
    body: '执事房外的墙上贴了一张补额签，竹牌大小，朱笔只写一个「缺」字，边上有一道旧墨，改过一回。今年内门补一人，报名要两条：名册干净，保人师门没有旧账。廊下两条凳，坐了两个等报名的外门弟子。<details class="bio-fold"><summary style="min-height:0;padding:7px 10px">细看</summary><div class="bf-body">赵阈在墙下站了半日才开口，声音低得你要凑近：「有个外门的孩子，前年替人应了一次岁考。名册上记了一笔冒名。」他从袖子里摸出一张折了两折的纸，纸上画着名册的一角，那一行被指甲刮过。「执事房要问出是谁让他去的。问出来，他就除名。」他看着墙，不看你，「我去说，我师门那张旧单子就得翻出来。你去。就说，是你让他去的。」纸边上有一道指甲刮过的痕，赵阈的袖口磨破了，鞋帮沾着泥。墙下的竹牌被风敲得轻响，廊下两个外门弟子低着头，谁也没接话。</div></details>',
    opts: [
      {
        t: '认下，签具结（−4 灵石）',
        ledger: 1,
        res: '具结是黄麻纸，末尾留一块按手印的地方。你按了，交四块灵石。执事把铜秤推回去，在纸上写「请托人」，写完抬头看了你一眼，把纸压在名册上。',
        cond: (s) => (ensure(s).lingshi || 0) >= 4,
        fx: (s) => {
          spendLingshi(s, 4);
          addFavor(s, 'zhao', 12);
          gainMerit(s, 10);
          log(s, 'bond', '你在执事房认下那笔「请托代考」，替一个外门孩子把名册腾干净。', 'zhao');
          ledgerAdd(s, {
            id: 'lg_dingming_zhao', chain: 'dingming', kind: 'favor', who: 'zhao', name: '赵阈',
            amount: 1, due: y(s) + 3, scene: 'plaza',
            note: '你在执事房认下「请托代考」，替赵阈保的那个孩子腾清了名册',
          });
        },
      },
      {
        t: '不认，只把罚交足（−4 灵石）',
        res: '你只把四块灵石推过去，一句话没认。执事看了看秤，又翻了两页，把冒名改成了小过。纸没按手印，孩子的名字还留在那一页上，后头添了一个墨点。',
        cond: (s) => (ensure(s).lingshi || 0) >= 4,
        fx: (s) => {
          spendLingshi(s, 4);
          addFavor(s, 'zhao', 8);
          gainMerit(s, 6);
          log(s, 'deed', '你没认那笔请托，只替外门那孩子把罚灵石交足了。', 'zhao');
        },
      },
      {
        t: '把纸推回去',
        res: '纸回到他手里。他捏了一会儿，折回两折，收进袖子。「知道了。」他先走的，石阶上没回头。',
        fx: (s) => {
          addFavor(s, 'zhao', -6);
          log(s, 'omen', '赵阈让你替一个外门孩子顶名，你把纸推了回去。', 'zhao');
        },
      },
    ],
  },
];

/* =============================== 回响 =============================== */

export const LEDGER_RETURNS_EXT10 = {
  /* ---------- 赵阈：名册上那一行 ---------- */
  dingming: [
    {
      title: '名册上那一行',
      body: (s, e) => `三年后，执事房复核旧册。名册是蓝布封皮，边角磨白了。你那年按过手印的纸被压在上头，朱印淡了一半。窗台上晾着印泥，盒盖没盖。那孩子站在门边，手指抠着门框上的漆。执事翻到那一页，问他：谁让你去的。他张了张嘴，先看了门外一眼。赵阈站在廊下，没进来，也没走，袖子拢在手里。窗外的风把名册页角吹起，赵阈把脚往门里挪了半步，还是没开口，廊下的竹牌又响了一声。孩子在门槛上蹭了蹭脚。`,
      opts: [
        {
          t: '把话接过来：是我让的',
          res: '你说完，屋里静了一会儿。执事在名册上划了一笔，笔尖很干。那孩子低着头，肩膀慢慢放下来。赵阈在廊下把袖子拢了一下，转身先走了。',
          fx: (s, e) => {
            addFavor(s, 'zhao', 16);
            gainMerit(s, 12);
            log(s, 'bond', '执事房复核旧册，你把那笔「请托」又认了一遍。', 'zhao');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 3, note: '赵阈记着你在执事房把孩子的话接了过去', stage: 1 });
          },
        },
        {
          t: '让孩子自己说',
          res: '孩子说了，声音很小，说到一半停住。执事把笔搁下，合了名册。赵阈在廊下转过身去，肩膀抵着柱子，站了很久。',
          fx: (s, e) => {
            addFavor(s, 'zhao', -5);
            gainMerit(s, 6);
            log(s, 'omen', '执事房复核旧册，你没替那孩子把话圆下去。', 'zhao');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 3, note: '你没替那孩子圆话，赵阈自己进了执事房', stage: 1 });
          },
        },
        {
          t: '说再等一年',
          res: '执事把纸收回匣子，说那就明年。孩子看了你一眼，没说话。赵阈在廊下等到人都走了，才进来，问你：还等么。',
          fx: (s, e) => {
            e.due = y(s) + 3;
            e.shown = -99;
            log(s, 'omen', '执事房复核旧册，你说再等一年。', 'zhao');
          },
        },
      ],
    },
    {
      title: '四块灵石',
      body: (s, e) => `补额榜在执事房外贴了三天。赵阈没去看，在藏经阁后墙等你。他手里一张黄麻旧单，边角发脆，末尾一个手印，不是他的。单子底下压着四块灵石，用一根旧线串着。后墙的砖缝里长着草，草叶上落了一层灰。「我师父那年替人作保，人跑了，二十块。」他说，「作保是给外人看的说法。钱他收了。」他把单子翻过来，背面用炭画了八道，一道两块。「还了十六。剩四块。」今年执事房清旧册，翻到了这张单子。他把单子往你这边推了推，又停住，指头压在那个手印上。手印那一块被他的拇指按得发白，风把旧单角吹得翘起来。廊下有人走过。`,
      opts: [
        {
          t: '让他把名字换上去',
          res: '他把你的名字划掉，一笔一笔写上自己的。写完把笔放下，说：这样我师父那张纸，就只欠一笔了。',
          fx: (s, e) => {
            addFavor(s, 'zhao', 18);
            gainMerit(s, 12);
            log(s, 'bond', '旧作保单前，赵阈把你的名字换成了他的。', 'zhao');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '不换，把四块补上（−4 灵石）',
          res: '四块灵石放在旧单上，他数了两遍。数完把线解开，一颗一颗摆齐，摆成一行。',
          cond: (s) => (ensure(s).lingshi || 0) >= 4,
          fx: (s, e) => {
            spendLingshi(s, 4);
            addFavor(s, 'zhao', 14);
            gainMerit(s, 10);
            log(s, 'deed', '你没让赵阈换名字，替他把师门最后四块灵石补上了。', 'zhao');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '两张纸一起烧了',
          res: '火盆里，黄麻纸卷起来，字先黑，再白。他蹲着看完，说：名册上那份还在。你说：那就让它挂着。',
          fx: (s, e) => {
            addFavor(s, 'zhao', 8);
            gainMerit(s, 6);
            log(s, 'omen', '赵阈师父的作保单和你的具结，一起烧了。', 'zhao');
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],
};
