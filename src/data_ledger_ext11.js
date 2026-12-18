/* ===== 因果账 · 扩展包 11（协作者内容区：C-11 陈执事 chen 第二链（压账）；lead 只做接线，勿动 data_ledger.js 里已有的链）=====
 *
 * 写法完全照搬 src/data_ledger.js 与已有 ext：一条链 = 一张开头卡（LEDGER_OPENERS_EXT11）+ 三幕回响（LEDGER_RETURNS_EXT11[chain]）。
 * 现成范例：src/data_ledger_ext9.js（陈执事 fuxu / 青梧 dongshou）与 src/data_ledger.js 的 night 链。
 * 开头卡（once/sig，3 选项，至少 1 个真实代价、1 个"不按期待来"、拒绝有代价、ledger:1 标在记账选项、ledgerAdd 记账）
 *   → 第一幕回响（3 选项，>=2 个 ledgerSettle + next，1 个可"再等一个月"）
 *   → 第二幕回响（4 选项；"进堂认账"带 cond，条件不满足就不出现，只剩"把话推回丹房"）
 *   → 第三幕回响（>=2 选项都 ledgerSettle 收束，不再 next）。
 * 四张卡共用 branch: 'ya'。life.js 的回响按 branch 过滤；校验脚本也按 branch 认「分岔」，
 * 3 张回响不会被当成「新格式应两幕」挡下（validate-content 的 three-act 检查只收 2 张）。
 * 数值：好感 +4~18 / -8（翻脸）；功德 +4~12；灵石 -3；log kind 只用 deed/omen/bond/evil；第三参传 who。
 * 已由 src/life.js 合并进 LEDGER_OPENERS / LEDGER_RETURNS，写入即生效。
 * 自检：node --check src/data_ledger_ext11.js；node scripts/validate-content.mjs；node scripts/sim-events.mjs 40。
 * 新增链前先 grep chain 名/id；规范与报告格式见 docs/COLLAB_BRIEF_FOR_ASSISTANT.md 与 docs/handoff/TASKS_WAVE3.md。
 *
 * 本包链名：yazhang（陈执事：炉册上那两格 → 铜秤 → 你自己去说 → 最后一页）。
 * 题材：替你压过一次（废丹记成「炉耗」、私取的药记成「鼠耗」）/ 压不住了（丹峰核月账）/ 你自己去说（堂上）/
 *       最后一次（调去后山前，把最后一页写满炉耗）。
 * 刻意避开：med 的欠药还药、fuxu 的吴家送钱、心事线的采药/开炉/火候手记/后山炉、小满夜咳。
 * 时间：开头 18–28 岁，三笔 due 依次 +3/+3/+2，收在陈执事 41 岁调去后山（chen_new）之前，避免账随人搁下。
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

/* 认账的底气：陈执事信你到这个份上，或者你这些年自己了过几条账。
 * 只读现有 state（people / 账本），不新增字段。 */
const canOwn = (s) => (personOf(s, 'chen').favor || 0) >= 20
  || Object.keys(ensure(s).ledgerDone || {}).length >= 3;

/* =============================== 开头 =============================== */

export const LEDGER_OPENERS_EXT11 = [
  /* ---------- 陈执事：炉册上那两格 ---------- */
  {
    id: 'lg_yazhang_open', once: true, sig: true,
    scenes: ['alchemy', 'map', 'gate'],
    ageMin: 18, ageMax: 28,
    title: '炉册上那两格',
    body: '夜炉不能离人。丹房的炉一晚上要添三回柴，末一回在后半宿。你守到那一回，火从炉眼里退下去，只剩一点红。你靠着药柜打了个盹，醒来时窗户纸已经泛白，炉膛里只剩灰。<details class="bio-fold"><summary style="min-height:0;padding:7px 10px">细看</summary><div class="bf-body">天亮开炉，一炉养气丹是黑的，捻开，里头还是生的。丹房月账有两栏：炉册记废了几炉，药柜记取用。药柜第三格空了两味，格子边上你画过一横，后来又用指甲刮了。前几日你抓那两味药，给了山下镇口卖炭的——他手背烫掉一层皮，坐在炭窑边上，连水碗都端不稳。你没在格子上画押。\n\n陈执事来开炉，看了一眼，没问你。他把手伸进炉膛摸了摸，抽回来，指头上都是黑。他从炉台底下抽出账本，封面是蓝布的，边角起了毛。他翻开，先在炉册那一栏写「炉耗」，落的是自己的名字；炭笔挪到药柜那格，写「鼠耗」，写得很慢，把你那一横盖住了。写完他把账本合上，压回炉台底下，才说：这一炉算我的。下不为例。自己的炉，自己看。陈执事把炭笔搁回账本上，指头在封面按了按，炉膛里只剩一声轻响，窗纸外头亮了一线。药味还没散。</div></details>',
    opts: [
      {
        t: '站着看他写完',
        ledger: 1,
        res: '他写完，把笔搁在账本上，起身去看另一口炉。你蹲下去掏炉膛，黑渣掏了半筐，指甲缝里全是。他从袖子里摸出一块抹布递给你，一句话没说。',
        fx: (s) => {
          addFavor(s, 'chen', 10);
          log(s, 'bond', '陈执事把一炉废丹记成炉耗，把药柜少的两味写成鼠耗。', 'chen');
          ledgerAdd(s, {
            id: 'lg_yazhang_chen', chain: 'yazhang', kind: 'pact', who: 'chen', name: '陈执事',
            amount: 1, due: y(s) + 3, scene: 'alchemy', branch: 'ya',
            note: '陈执事把一炉废丹记在自己名下，把药柜少的两味写成鼠耗',
          });
        },
      },
      {
        t: '去执事房自首',
        res: '你在执事房门口站了半日。里头的人翻了两页，说月账上写的是炉耗，没你的事，让你回去。你回去时，陈执事正蹲在炉前掏渣，筐已经满了，见你进来，只把炉钩往墙边一靠。',
        fx: (s) => {
          gainMerit(s, 8);
          addFavor(s, 'chen', 6);
          log(s, 'deed', '你去执事房认那炉废丹，执事房说月账上没你的名字。', 'chen');
        },
      },
      {
        t: '把三块灵石压在账本底下',
        cond: (s) => (ensure(s).lingshi || 0) >= 3,
        res: '他没数，把钱推回来，推得很慢。钱我不要，他说。你又推回去，压在账本底下，灵石在账本上压出一道浅印，他也没擦。',
        fx: (s) => {
          spendLingshi(s, 3);
          addFavor(s, 'chen', 4);
          log(s, 'deed', '你把三块灵石压在账本底下，陈执事推了回来。', 'chen');
        },
      },
    ],
  },
];

/* =============================== 回响 =============================== */

export const LEDGER_RETURNS_EXT11 = {
  /* ---------- 陈执事：铜秤 → 堂上 → 最后一页 ---------- */
  yazhang: [
    {
      branch: 'ya',
      title: '铜秤',
      body: (s, e) => `三个月后，丹峰来人核月账。前一天炉台擦过一遍，铜秤摆在账本旁边，秤盘里压着一枚旧钱，钱孔里穿着半截红线。来的人穿灰袍，袖口磨得发白，进门先闻了闻，说这炉最近炼得勤。\n\n他把炉册从头翻到尾，翻到「炉耗」那一栏停住：同一笔名，连着三个月，都写着「陈」。他抬头看了看陈执事，又翻开药柜那一格。炭笔写的「鼠耗」被指甲刮开过，底下露出你画的那一横。他把抽屉整个抽出来，一味一味点数，药戥子在手里碰出轻响，点到第三格，停住。\n\n「这两味，取用要画押。」来人说。\n\n陈执事在添柴。柴塞进去一半，停住了。炉膛里的火从缝里露出来，照着他左手那块旧烫疤。他没看你，也没看那人。铜秤的秤盘晃了一下，旧钱在盘里转了半圈，屋子里的药味压得人发闷。炉膛里的火又低了一寸。`,
      opts: [
        {
          t: '说药是我拿的',
          res: '你说完，来人把笔搁下，重新蘸墨，在炉册边上写了你的名字，写完吹了吹。陈执事把柴推到底，炉膛里落下一小块炭，火往上窜了一下。',
          fx: (s, e) => {
            addFavor(s, 'chen', 14);
            gainMerit(s, 10);
            log(s, 'bond', '丹峰来人核月账，你说药柜那两味是你拿的。', 'chen');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 3, note: '你在丹峰来人面前，把药柜那两味认在自己身上', stage: 1 });
          },
        },
        {
          t: '伸手把那格炭记抹平',
          res: '你抹了一下，指腹全黑。来人看了一眼，没再问，把炉册合上带走了。陈执事一直没回头，炉门压得比平时重，压完还用手背试了试缝。',
          fx: (s, e) => {
            addFavor(s, 'chen', 6);
            gainMerit(s, 4);
            log(s, 'omen', '你把药柜那格炭记抹平了，来人没再问。', 'chen');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 1, years: 3, note: '你把药柜那格炭记抹平，来人把炉册带走了', stage: 1 });
          },
        },
        {
          t: '说这个月先别抄',
          res: '来人说月账不能等，明天还来。陈执事把炉门压上，说：明天我在这儿。他把你画过押的那一格朝里推了推，推到抽屉最里面。',
          fx: (s, e) => {
            addFavor(s, 'chen', -2);
            e.due = y(s) + 3;
            e.shown = -99;
            log(s, 'omen', '你请丹峰来人这个月先别抄月账。', 'chen');
          },
        },
      ],
    },
    {
      branch: 'ya',
      title: '你自己去说',
      body: (s, e) => `炉册送到堂上。堂上一张长案，案上只有炉册、砚台和一支笔，案角压着一只铜镇纸。旁边另有一份抄件，字不是陈执事的，抄到药柜那两行时，笔迹忽然挤在一处。风从门缝进来，纸角一直响。陈执事站在廊下，没进来——他是丹房执事，这件事他不能替你开口。廊柱的影子斜在门槛上，把他半个人遮住。\n\n堂上的人翻到药柜那一页，用指甲点了点那两行字，问你：这两味取用没画押，谁拿的。\n\n你没答。廊下的影子动了一下，又停住。堂上的人把笔提起来，笔尖悬在纸上，等你说。里侧还坐着一个人，一直没开口，手里转着一枚钥匙，转得很慢。案上的铜镇纸压着纸角，风从门缝进来，把那一角掀了掀，又落回去。廊下有人咳了一声。`,
      opts: [
        {
          t: '进堂，把话认下来',
          cond: (s) => canOwn(s),
          res: '你把话说完：药是你拿的，炉也是你看坏的。堂上的人记下来，笔尖在纸上顿了两下。廊下的人把袖口捏了一把，松开，肩膀慢慢放平。',
          fx: (s, e) => {
            addFavor(s, 'chen', 16);
            gainMerit(s, 12);
            log(s, 'bond', '你在堂上把药柜那两味认了下来，炉也认了。', 'chen');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 2, note: '你在堂上把药柜那两味认了下来', stage: 2 });
          },
        },
        {
          t: '把话推回丹房',
          res: '你说那两味是丹房自己记错了，炉耗那栏也不是你写的。堂上的人抬头看你，笔停在半空，墨积成一个点。廊下的人转身走了，走下石阶，没有回头。',
          fx: (s, e) => {
            addFavor(s, 'chen', -8);
            log(s, 'evil', '你在堂上把药柜那两味推回丹房，陈执事记着这一回。', 'chen');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'grudge', amount: 2, years: 2, note: '你在堂上把话推回丹房，陈执事记着这一回', stage: 2 });
          },
        },
        {
          t: '让陈执事自己进来说',
          res: '你回头叫他。他站在廊下没动，隔着门说了一句：药是我管的。堂上的人说：你是执事，管药，不认取用。他还是没进来，只在门槛外把鞋上的灰蹭掉了。',
          fx: (s, e) => {
            addFavor(s, 'chen', -4);
            gainMerit(s, 6);
            log(s, 'omen', '堂上你没把话接过去，陈执事隔着门说药是他管的。', 'chen');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'pact', amount: 1, years: 2, note: '堂上你们谁也没把药柜的事说全', stage: 2 });
          },
        },
        {
          t: '说回去想想',
          res: '堂上的人把炉册合上，说想好了再来。你出门时廊下已经空了，石阶上有一小堆烟灰，还没被风吹散。',
          fx: (s, e) => {
            addFavor(s, 'chen', -6);
            e.due = y(s) + 3;
            e.shown = -99;
            log(s, 'omen', '堂上问你药柜那两味，你说回去想想。', 'chen');
          },
        },
      ],
    },
    {
      branch: 'ya',
      title: '最后一页',
      body: (s, e) => {
        const tail = e.kind === 'grudge'
          ? '「你那天在堂上说的话，」他说，「我也记着。」'
          : e.kind === 'favor'
            ? '「你那天在堂上说的话，」他说，「我记着。」'
            : '「药柜那格，谁也没说全，」他说，「就这么着吧。」';
        return `陈执事调去后山。走的前一晚，他把炉册摊在炉台上，最后一页是空的。他的行李只有一个旧布包，包口用麻绳系了两道，结打在侧面。后山的路不好走，他把一双旧鞋摆在门口，鞋底补过两回。炉台底下那本账他也抽了出来，翻到写你名字那页看了一眼，又压回去。\n\n他拿炭笔，在最后一页上一栏一栏写「炉耗」。写完一栏，停一下，再写一栏。那些炉，有几炉是他废的，有几炉不是。写到第三栏，笔尖在纸上顿了顿，他换了只手，接着写。蓝布封面摊在炉台上，被火烤得发暖。\n\n${tail}「以后堂上查，查到的是我。」他把笔搁下，「这是最后一回。往后你自己压。」他提起包袱，鞋底在门槛上蹭了两下，炉台下的账本露着一角，风从窗缝里进来，把书页掀了一下。`;
      },
      opts: [
        {
          t: '把那页撕下来',
          res: '纸很脆，撕的时候响了一声。他没拦。撕下的半张你折起来，塞进袖子。他把剩下的炉册合上，压回炉台底下，布包挎上肩。',
          fx: (s, e) => {
            addFavor(s, 'chen', 14);
            gainMerit(s, 10);
            log(s, 'bond', '陈执事走前把炉耗都记在自己名下，你把那页撕了下来。', 'chen');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '让他写完',
          res: '他写到最后一栏，笔尖断了。断笔搁在炉台上，他说：行了。布包挎上肩，石阶下有人在等他，他没让人上来。',
          fx: (s, e) => {
            addFavor(s, 'chen', 18);
            gainMerit(s, 6);
            log(s, 'deed', '陈执事走前把最后一页写满炉耗，你没拦。', 'chen');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '拿过笔，把自己的名字写在底下',
          res: '你写完，他看了很久，把炉册合上，压回炉台底下。这本子留这儿，他说，谁来看，都看得见。他走时把炉门带上，没上闩。',
          fx: (s, e) => {
            addFavor(s, 'chen', 16);
            gainMerit(s, 12);
            log(s, 'bond', '你在炉册最后一页写下自己的名字。', 'chen');
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],
};
