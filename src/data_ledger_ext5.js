/* ===== 因果账 · 扩展包 5（协作者内容区：C-05 绛衣 jiangyi（丹房） / 卖符的人 fu（符）；lead 只做接线，勿动 data_ledger.js 里已有的链）=====
 *
 * 这个文件是给「内容协作者」写新因果链的地方，结构完全照搬 src/data_ledger.js：
 *   - 每条链 = 一张开头卡（LEDGER_OPENERS_EXT5）+ 两次回响（LEDGER_RETURNS_EXT5[chain]）。
 *   - 开头卡在普通事件池里出现，选完用 ledgerAdd 记一笔账；
 *   - 第一次回响把账收一半，并用 next() 把下一笔挂上（stage:1）；
 *   - 第二次回响收束这条线（ledgerSettle 清账）。
 *   - 现成范例：src/data_ledger.js 的 night 链（开头 lg_night_open / 回响 night[0] night[1]）。
 *   - 已有 jiangdan（绛衣 还丹）——本包换新主题，不碰丹、玉、门、灯。
 *   - 本包链名：qizhi（绛衣 一张没署名的契）/ fuzhang（卖符的人 一叠赊条）。
 * 已由 src/life.js 合并进 LEDGER_OPENERS / LEDGER_RETURNS，写入即生效。
 * 写作规范、禁区、自检命令与报告格式见 docs/COLLAB_BRIEF_FOR_ASSISTANT.md 与 docs/handoff/TASKS_MULTI_AGENT.md。
 * 新增链前先 grep 一遍 id / chain 名，避免重名；写完跑 `node --check src/data_ledger_ext5.js`。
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

export const LEDGER_OPENERS_EXT5 = [
  /* ---------- 绛衣：一张没署名的契 ---------- */
  {
    id: 'lg_qizhi_open', once: true, sig: true,
    scenes: ['tribulation', 'realm', 'map'],
    ageMin: 24, ageMax: 62,
    title: '没署名的契',
    body: '绛衣在渡劫台底下的石阶上坐着，膝上摊着一张契纸，纸角有火燎过的黑。她把纸折起来塞进你袖口：「我要是没回来，你替我烧了。别打开。」说完她站起身，往山下去了。<details class="bio-fold"><summary style="min-height:0;padding:7px 10px">细看</summary><div class="bf-body">契纸的折角压得很平，火燎过的地方发脆，一角一碰就掉渣。石阶下的草叶上凝着露水，她往山下走，袖口里露出半截旧布。她又停下来，回头看了一眼渡劫台的石门，抬手把腰间一块旧木牌按了按，才继续往下走。山道上雾还没散，她的背影在雾里淡了一层，脚步声一下一下传到台底。台底石阶上有一块被坐得发亮的石头，旁边放着一只空水囊，风一吹，水囊动了一下。</div></details>',
    opts: [
      {
        t: '收进袖子',
        ledger: 1,
        res: '契纸隔着衣服也是硬的，折角一直顶着手腕。走出一段，你才听见自己踩雪的声音。',
        fx: (s) => {
          addFavor(s, 'jiangyi', 6);
          ledgerAdd(s, {
            id: 'lg_qizhi_jiangyi', chain: 'qizhi', kind: 'pact', who: 'jiangyi', name: '绛衣',
            amount: 1, due: y(s) + 8, scene: 'tribulation',
            note: '你替绛衣收着一张没署名的契',
          });
        },
      },
      {
        t: '当场打开看',
        ledger: 1,
        res: '契上只有一行字：以命抵命。画押处空着。她把纸抽回去，又塞回你袖子里：「看都看了。」',
        fx: (s) => {
          ensure(s).wu += 1;
          addFavor(s, 'jiangyi', -5);
          ledgerAdd(s, {
            id: 'lg_qizhi_jiangyi', chain: 'qizhi', kind: 'pact', who: 'jiangyi', name: '绛衣',
            amount: 1, due: y(s) + 8, scene: 'tribulation',
            note: '你看过绛衣那张契，还是替她收着',
          });
        },
      },
      {
        t: '还给她',
        res: '她把契收回袖子，点点头：「也是。」山道上风大，她走得很慢，没回头。',
        fx: (s) => {
          addFavor(s, 'jiangyi', -8);
          log(s, 'omen', '绛衣把一张契交给你，你还了回去。', 'jiangyi');
        },
      },
    ],
  },

  /* ---------- 卖符的人：一叠赊条 ---------- */
  {
    id: 'lg_fuzhang_open', once: true, sig: true,
    scenes: ['library', 'map', 'gate'],
    ageMin: 20, ageMax: 55,
    title: '一叠赊条',
    body: '卖符的人把摊子底下一叠纸条推到你面前，纸边都卷了。「赊的。」他说，「有的三年，有的十来年。」他指着最上头一张，「这个，人上山没下来。你替我认认，还有哪些活着的。」纸条上用炭写着名字和年份，字迹粗细不一，最上头那张已经被汗浸软。他说话时把摊布按了按，风把最上头那张纸吹得翻了一角。摊子上摆着几张画好的符，朱砂还新，纸边用铜钱压着。他身后木箱盖半开着，里头塞着旧符纸和一本翻烂的账本。',
    opts: [
      {
        t: '一张一张替他认',
        ledger: 1,
        res: '活着的十一个，死了的七个。剩下几张你不敢说，压在整叠最底下。',
        fx: (s) => {
          addFavor(s, 'fu', 8);
          ledgerAdd(s, {
            id: 'lg_fuzhang_fu', chain: 'fuzhang', kind: 'favor', who: 'fu', name: '卖符的人',
            amount: 1, due: y(s) + 6, scene: 'library',
            note: '你替卖符的人认了那叠赊条',
          });
        },
      },
      {
        t: '下山替他问（−1 年）',
        ledger: 1,
        res: '你跑了半年，回来只认出五个。他把其余几行收回去，压上一块石头，说：也行。',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'fu', 4);
          gainMerit(s, 4);
          ledgerAdd(s, {
            id: 'lg_fuzhang_fu', chain: 'fuzhang', kind: 'favor', who: 'fu', name: '卖符的人',
            amount: 1, due: y(s) + 6, scene: 'map',
            note: '你下山替卖符的人问出五个赊符的人',
          });
        },
      },
      {
        t: '说这账我不该认',
        res: '他把赊条收进摊底，压上一块石头：「也对。认得人，就得替他们记着。」',
        fx: (s) => {
          addFavor(s, 'fu', -6);
          log(s, 'omen', '卖符的人让你认那叠赊条，你说不该你认。', 'fu');
        },
      },
    ],
  },
];

/* =============================== 回响 =============================== */

export const LEDGER_RETURNS_EXT5 = {
  /* ---------- 绛衣：她回来了，袖子空了一截 ---------- */
  qizhi: [
    {
      title: '她回来了',
      body: (s, e) => `绛衣回来了，右肩低着，一只袖子空了一截。她在石阶坐下，先看你的袖口：「那张纸，还在么。」声音比从前轻。空袖管用布条扎在腰间，布条上还沾着洗不掉的泥，她另一只手按在膝上。石阶下有人挑水走过。她腰间挂着半块旧木牌，牌面上刻着一个「绛」字。石阶上的青苔被她的鞋底蹭掉了一块。`,
      opts: [
        {
          t: '烧了',
          res: '你在她面前把契点着。纸烧得很快，火苗发绿。她一直看到灰落下来。灰落在石阶缝里，她用鞋尖拨了拨。',
          fx: (s, e) => {
            addFavor(s, 'jiangyi', 16);
            gainMerit(s, 8);
            log(s, 'bond', '你替绛衣烧了那张没署名的契。', 'jiangyi');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 10, note: '绛衣记着你替她烧了那张契', stage: 1 });
          },
        },
        {
          t: '先问契上是谁的命',
          res: '她想了一会儿：「我自己的。」又说，「也可能是别人的，字写得早。」她抬手把空袖管往腰间按紧了些。',
          fx: (s, e) => {
            ensure(s).wu += 1;
            addFavor(s, 'jiangyi', 8);
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 10, note: '绛衣那张契上的名字，你没问清', stage: 1 });
          },
        },
        {
          t: '留着，说没到时候',
          res: '她笑了一下：「你倒比我还沉得住。」她起身时扶了一下石阶，没扶稳。',
          fx: (s, e) => {
            addFavor(s, 'jiangyi', -4);
            e.due = y(s) + 5;
            e.shown = -99;
            log(s, 'omen', '绛衣回来要那张契，你说没到时候。', 'jiangyi');
          },
        },
      ],
    },
    {
      title: '火漆印',
      body: (s, e) => `绛衣把手伸过来，掌心里是一枚火漆印，印面上一个不认得的字。「契烧了，印还在。」她说，「留着这东西，我睡不好。」火漆印的边角已经磨圆，印面上的字凹得很深，她掌心托着它，手有点抖。风把石阶上的落叶吹到脚边。她另一只手攥着一截断绳，绳头缠着红布。印面上沾着一点旧泥，泥缝里夹着半截草根。`,
      opts: [
        {
          t: '收下',
          res: '印比看着重。你收进柜子最里层，再没拿出来过。柜子角落原先放着一只空木盒，正好装它。',
          fx: (s, e) => {
            const l = ensure(s);
            if (!l.keepsakes.jiangyi_seal) {
              l.keepsakes.jiangyi_seal = {
                name: '一枚火漆印', desc: '印面一个字，不认得。印身上有一道磕痕。',
                year: l.year, from: '绛衣',
              };
            }
            addFavor(s, 'jiangyi', 10);
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '扔进台下的火盆',
          res: '印落进炭里，化成一团红。她看着那团红冷下去，说：好了。火盆边溅出两颗火星，落在石板上灭了。',
          fx: (s, e) => {
            gainMerit(s, 12);
            addFavor(s, 'jiangyi', 8);
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '问她印上是什么字',
          res: '她说不认得。说这话时她看着你的眼睛，一点没躲。她把印收回掌心，手指慢慢合上。',
          fx: (s, e) => {
            ensure(s).wu += 2;
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],

  /* ---------- 卖符的人：最底下一张，是你自己的字 ---------- */
  fuzhang: [
    {
      title: '最底下一张',
      body: (s, e) => `卖符的人从摊底抽出最底下一张，纸都软了：「这张是你写的。」上头是你的字：一张避水符，三块灵石，没写年份。他捏着纸，等你说话。纸角卷了，背面沾着一点朱砂，摊上的算盘压在纸边，珠子少了两颗。集上的风把符纸吹得哗哗响。`,
      opts: [
        {
          t: '认了，把符钱还上（−3 灵石）',
          res: '他把三块灵石收下，说：符没救过你的命，本不该收全价。这回认了，下回别赊。',
          cond: (s) => (ensure(s).lingshi || 0) >= 3,
          fx: (s, e) => {
            spendLingshi(s, 3);
            addFavor(s, 'fu', 16);
            gainMerit(s, 10);
            log(s, 'deed', '当年赊的那张符钱，你还给了卖符的人。', 'fu');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 10, note: '你把当年赊的那张符钱还了', stage: 1 });
          },
        },
        {
          t: '认了，另画一张还他（−1 符）',
          res: '他把你画的符对着光看，说：这张比当年那张正。',
          cond: (s) => (ensure(s).bag.charm || 0) >= 1,
          fx: (s, e) => {
            addItem(s, 'charm', -1);
            addFavor(s, 'fu', 12);
            gainMerit(s, 6);
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 10, note: '你画了一张符，还了那笔赊账', stage: 1 });
          },
        },
        {
          t: '说不是我写的',
          res: '他把赊条对着光又看了一遍，收进袖子：「那就是我记错了。」',
          fx: (s, e) => {
            addFavor(s, 'fu', -8);
            log(s, 'omen', '卖符的拿着你写的赊条，你说不是你写的。', 'fu');
            ledgerSettle(s, e.id, 'refused');
          },
        },
      ],
    },
    {
      title: '一叠灰',
      body: (s, e) => `摊子收了。卖符的人蹲在石阶上烧那叠赊条，一张一张往里放。「人都没了，账留着做什么。」火里有一张烧得慢，是你那张。火苗舔到纸角，那张纸卷起来又展开，他用木棍把火拨了拨。灰落在石阶上，风一过就散。他脚边放着一只盛水的破碗，烧过的灰往碗里弹。石阶缝里塞着几张没烧完的纸角，边沿发黑。`,
      opts: [
        {
          t: '把你那张抽出来',
          res: '纸边已经焦了。你把它折好收进怀里，他没拦。你把纸上的灰在衣襟上蹭掉，字迹还剩一半。',
          fx: (s, e) => {
            const l = ensure(s);
            if (!l.keepsakes.fu_old_slip) {
              l.keepsakes.fu_old_slip = {
                name: '烧剩半张的赊条', desc: '你的字，三块灵石。右下角没了。',
                year: l.year, from: '卖符的人',
              };
            }
            addFavor(s, 'fu', 10);
            gainMerit(s, 6);
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '让他烧完',
          res: '最后一张落下去，火小了一下。他站起来拍手上的灰，说：清了。他把破碗里的灰倒进墙根，转身收摊。',
          fx: (s, e) => {
            gainMerit(s, 14);
            addFavor(s, 'fu', 8);
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '问他往后还赊不赊',
          res: '他说赊。「不赊，我留着这摊子做什么。」他把木棍插回摊边，靠在石阶上。',
          fx: (s, e) => {
            ensure(s).wu += 1;
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],
};
