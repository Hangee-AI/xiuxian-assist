/* ===== 因果账 · 扩展包 12（协作者内容区：C-12 执法长老 elder_03（破例 / 一纸保单）；lead 只做接线，勿动 data_ledger.js 里已有的链）=====
 *
 * 写法照搬 src/data_ledger.js 与已有 ext：一条链 = 一张开头卡（LEDGER_OPENERS_EXT12）+ 三幕回响（LEDGER_RETURNS_EXT12[chain]）。
 * 现成范例：src/data_ledger_ext11.js（陈执事 yazhang 四幕）、src/data_ledger_ext9.js（陈执事 fuxu / 青梧 dongshou）。
 * 开头卡（once/sig，3 选项，至少 1 个真实代价、1 个"不按期待来"、拒绝有代价、ledger:1 标在记账选项、ledgerAdd 记账）
 *   → 第一幕回响（3 选项，2 个了结并挂下一笔，1 个可"再等两个月"）
 *   → 第二幕回响（3 选项，全部了结并挂下一笔：认 / 不开口 / 推给她）
 *   → 第三幕回响（2 个选项都 ledgerSettle 收束，不再 next；两条走向是两张不同的收束，不是同一张卡换一句尾话）。
 * 四张卡共用 branch: 'ya'。life.js 的回响按 branch 过滤；validate-content 也按 branch 认「分岔」，三张回响不会被当成
 * 「新格式应两幕」挡下（three-act 检查只收 2 张）。
 * 数值：好感 +2~18 / -8（推给她）；功德 +4~12；灵石 -2；log kind 只用 deed/omen/bond/evil；第三参传 who。
 * 已由 src/life.js 合并进 LEDGER_OPENERS / LEDGER_RETURNS，写入即生效。
 * 自检：node --check src/data_ledger_ext12.js；node scripts/validate-content.mjs；node scripts/sim-events.mjs 40。
 * 新增链前先 grep chain 名/id；规范与报告格式见 docs/COLLAB_BRIEF_FOR_ASSISTANT.md 与 docs/handoff/TASKS_WAVE3.md。
 *
 * 本包链名：pojie（执法长老：过册上那一笔 → 察看那三个月 → 册子送到堂上 → 最后一张）。
 * 题材：破例（把该记的过压成「察看」，保人一栏写自己的名字）/ 压不住（季末查册）/ 你自己去说（堂上问谁改的）/
 *       最后一次（呈文补记，还是把保单的保人换成你）。
 * 刻意避开：baoshu 的下山保书与保书按手印、jiuan 的旧案口供、elder_03 心事线的裂戒尺与抄门规、med 的欠药还药、
 *           C-11 yazhang 的炉册炉耗、C-10 dingming 的名册补额。
 * 时间：开头 20–45 岁，三笔 due 依次 +3/+3/+2，收在执法长老交还戒尺（85 岁）之前。
 */
import {
  ensure, ledgerAdd, ledgerSettle, addLingshi, spendLingshi, addItem, gainMerit, log, addFavor, spend,
  addSpanYears, addTribBoost, addIntent, personOf,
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

/* 她肯把那张纸交给你：这些年你没让她留过一次，或者你手里已经了过几条账。
 * 只读现有 state（people / 账本），不新增字段。 */
const canTake = (s) => (personOf(s, 'elder_03').favor || 0) >= 20
  || Object.keys(ensure(s).ledgerDone || {}).length >= 3;

/* =============================== 开头 =============================== */

export const LEDGER_OPENERS_EXT12 = [
  /* ---------- 执法长老：过册上那一笔 ---------- */
  {
    id: 'lg_pojie_open', once: true, sig: true,
    scenes: ['gate', 'plaza', 'map'],
    ageMin: 20, ageMax: 45,
    title: '过册上那一笔',
    body: '宗门夜里封山。你在山门值夜，亥时落锁，锁上要按一下，听里头那根铁舌落到底。三更前后，门外有人敲，敲得很轻，隔一会儿又敲一下。<details class="bio-fold"><summary style="min-height:0;padding:7px 10px">细看</summary><div class="bf-body">是内门的师弟——他母亲病重，他下山看了一趟，回来迟了两个时辰，鞋帮上全是泥。门规写在值夜房墙上：值夜私放人入山，记过一笔，罚三月月例，调离值夜。\n\n你把锁拉开，让他进来，又让他在门槛上把鞋底蹭干净。第二天过册送到执法堂。册子是蓝布的，边角磨白了，翻到中间有一道折痕。执法长老把册子摊开，笔尖落在你名字那一行，停住。她把「记过」涂掉，改成「察看」，字写得很小，小得要凑近才看得清。写完另抽一张毛边纸，在保人一栏写下自己的名字，压进册子底下，才说：这一笔，先不记。三个月，你自己看着。她说完，把册子推到你面前，指尖在纸边停了停，廊下的灯芯被风吹得晃了一下，铁舌在锁里冷着。</div></details>',
    opts: [
      {
        t: '站着看她写完',
        ledger: 1,
        res: '她写完把笔搁下，纸压进册子底下，合上册子。你伸手去接，她没给，只说：这三个月，值夜你还去。',
        fx: (s) => {
          addFavor(s, 'elder_03', 10);
          log(s, 'bond', '值夜私放人入山，执法长老把这一笔记成察看，保人写了她的名字。', 'elder_03');
          ledgerAdd(s, {
            id: 'lg_pojie_elder_03', chain: 'pojie', kind: 'pact', who: 'elder_03', name: '执法长老',
            amount: 1, due: y(s) + 3, scene: 'plaza', branch: 'ya',
            note: '执法长老把该记的一笔过压成察看，保单的保人一栏写了她的名字',
          });
        },
      },
      {
        t: '说不用，该记就记',
        res: '她抬眼看你，看了一会儿，把涂掉的两个字重新描了一遍。描完说：记过一笔，罚三月月例，值夜照旧。她合上册子，没再看你。',
        fx: (s) => {
          gainMerit(s, 8);
          addFavor(s, 'elder_03', 6);
          log(s, 'deed', '执法长老要替你压下那一笔，你说不用，按规矩记。', 'elder_03');
        },
      },
      {
        t: '把三个月月例先押在案上',
        cond: (s) => (ensure(s).lingshi || 0) >= 2,
        res: '你把灵石码在案角。她看了一眼，没推回来，也没收，只把册子合上：先搁着。三个月里你哪一天反悔，就拿走。',
        fx: (s) => {
          spendLingshi(s, 2);
          addFavor(s, 'elder_03', 4);
          log(s, 'deed', '你把三个月月例押在执法堂案角，执法长老没推也没收。', 'elder_03');
        },
      },
    ],
  },
];

/* =============================== 回响 =============================== */

export const LEDGER_RETURNS_EXT12 = {
  /* ---------- 执法长老：察看 → 堂上 → 最后一张 ---------- */
  pojie: [
    {
      branch: 'ya',
      title: '察看那三个月',
      body: '三个月察看，值夜换了人。你的月例照发，过册上那一笔还停在「察看」，旁边空着一格，本该写处置。察看头一个月，她夜里来过山门两回，站在锁边看你落锁，看你按那一下，没说话，看完就走。\n\n季中抄册，册房点灯到很晚。窗纸被灯照得发黄，里头有人翻纸，一页一页，翻得很慢。同门抱着一摞抄本出来，在廊下碰见你，站住了。他手里那本翻开着，正好是你那一页。「你这一笔，」他问，「怎么没记。」问得很轻，像怕被册房里的人听见。廊下没有别人，灯芯烧得有点长，光一晃一晃。他把抄本往怀里收了收，又抽出来，等你说话。台阶上搁着一只空灯盏，油早就干了，盏底一圈黑。空灯盏边上落着一点灯灰，同门把抄本翻到下一页，又合上了。廊外有风穿过，灯影晃了一下。',
      opts: [
        {
          t: '说是我自己求的情',
          res: '他听完，把抄本合上，说：行。走的时候在廊下回头看你一眼。第二天册房那一页上多了个小小的钩，不知道是谁画的。',
          fx: (s, e) => {
            addFavor(s, 'elder_03', 12);
            gainMerit(s, 8);
            log(s, 'bond', '同门问起过册上那一笔，你说情是你自己求的。', 'elder_03');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 3, note: '同门问起那一笔，你把话揽在自己身上', stage: 1 });
          },
        },
        {
          t: '说册房抄错了',
          res: '他哦了一声，把抄本收进怀里，说：那我去问问册房。他没去。第二天见你，绕开了半步。',
          fx: (s, e) => {
            addFavor(s, 'elder_03', 2);
            log(s, 'omen', '同门问起过册上那一笔，你说册房抄错了。', 'elder_03');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'pact', amount: 1, years: 3, note: '你说册房抄错了，那一笔还挂在察看上', stage: 1 });
          },
        },
        {
          t: '说再等两个月',
          res: '他把抄本往怀里按了按，说：等吧。两个月里他没再来问，册房那一页也没人动。',
          fx: (s, e) => {
            addFavor(s, 'elder_03', -4);
            e.due = y(s) + 3;
            e.shown = -99;
            log(s, 'omen', '同门问起那一笔，你说再等两个月。', 'elder_03');
          },
        },
      ],
    },
    {
      branch: 'ya',
      title: '册子送到堂上',
      body: '季末查册，那本过册被送到堂上，压在底下的那张纸也一起被抽了出来。案上摊着册子和纸，纸角翻得起了毛，保人那一栏朝上。堂上的人把纸举到光下，笔画很重，墨吃进纸里，背面鼓起来。册子后头还压着几张去年的旧纸，边角都裁齐了。\n\n她站在案边，戒尺横在肘弯里，没有坐下。堂上比廊下冷，案边的炭盆里炭已经塌了，没人添，盆沿上一层白灰。堂上的人把册子转过来，指着你名字那一行问：这一笔，谁改的。\n\n门外开始落雨，檐水一线一线下来，落在阶石上溅开。她把戒尺往肘弯里收了收。她没看你，也没人替她说话。她手里的戒尺在肘弯里动了动，案上的纸被风吹起一角，又压下去。她始终没抬头。',
      opts: [
        {
          t: '是我求她改的',
          res: '堂上的人把笔移到纸上，写了半行，停住，问你：她为什么替你改。你说不上来。她这时才看了你一眼。',
          fx: (s, e) => {
            addFavor(s, 'elder_03', 10);
            gainMerit(s, 8);
            log(s, 'bond', '堂上问那一笔谁改的，你说是你求她改的。', 'elder_03');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 2, note: '堂上你把改册的事揽在自己身上', stage: 2 });
          },
        },
        {
          t: '站着，不说话',
          res: '堂上的人又问了一遍。她把戒尺从肘弯里抽出来，搁在案上，说：我改的。堂上的人记下来，笔尖顿了两下。你站在原地，手一直没处放。',
          fx: (s, e) => {
            addFavor(s, 'elder_03', -2);
            gainMerit(s, 4);
            log(s, 'omen', '堂上问那一笔谁改的，你没开口，她自己认了。', 'elder_03');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'pact', amount: 1, years: 2, note: '堂上你没开口，改册的事她自己认了', stage: 2 });
          },
        },
        {
          t: '说这一笔是她改的',
          res: '堂上的人转向她。她把手从袖子里抽出来，说：是我。呈文要她署押，她署了。你退到门槛外，雨已经停了。',
          fx: (s, e) => {
            addFavor(s, 'elder_03', -8);
            log(s, 'evil', '堂上问那一笔谁改的，你说这一笔是她改的。', 'elder_03');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'grudge', amount: 2, years: 2, note: '堂上你把改册的事推回给她', stage: 2 });
          },
        },
      ],
    },
    {
      branch: 'ya',
      title: '最后一张',
      body: '三天期限。堂上要她写一份呈文：这一笔，是补记，还是就此销掉。呈文的纸和那张保单并排摊在案上，纸是新的，边还没裁齐。墨已经研好，笔搁在砚边，笔尖上还挂着一点。呈文写好了半页，停在「察看」两个字后头，后面空着。\n\n夜里她把你叫到执法堂。灯只点了一盏，照见案上两样东西：一本过册，一张纸。册子翻在你那一页，纸的保人一栏朝上。她把灯芯挑了一下，光稳住了，才把戒尺从肘弯里取下来，横在纸边，说：这张纸，你说怎么处置。\n\n窗外雨停了，檐上还在滴水，一滴一滴落在阶石上。她站在案的另一头等着，没有催。案角的铜镇纸压着半张旧呈文，纸边卷了。窗外的水滴声慢了下来，她把戒尺横在纸边。灯芯又短了一截。',
      opts: [
        {
          t: '补记。写我的名字',
          res: '你把笔拿过来，在过册那一栏添上「记过」，名字写自己的。写完把册子推回去。她看了很久，把那张纸抽出来，就着灯烧了。纸烧到保人一栏，火苗停了一下，才吞下去。她把戒尺横回案上：「察看改为记过。这一笔，清了。」',
          fx: (s, e) => {
            addFavor(s, 'elder_03', 14);
            gainMerit(s, 12);
            log(s, 'bond', '你在过册上补记了那一笔，名字写自己，执法长老把保单烧了。', 'elder_03');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '接过那张纸',
          cond: (s) => canTake(s),
          res: '你把纸折起来，收进袖子。她看着你收完，把笔递过来，让你在保人一栏添上自己的名字。你写完，她把戒尺推到案角，说：往后你替我压着。第二天她交了呈文，呈文上写的是「察看」，没有补记。',
          fx: (s, e) => {
            addFavor(s, 'elder_03', 18);
            gainMerit(s, 4);
            log(s, 'omen', '你把那张保单收下，在保人一栏写了自己的名字。', 'elder_03');
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],
};
