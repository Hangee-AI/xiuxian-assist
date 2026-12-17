/* ===== 因果账 · 扩展包 6（协作者内容区：C-06 执法长老 elder_03 / 师叔 lv_04；lead 只做接线，勿动 data_ledger.js 里已有的链）=====
 *
 * 这个文件是给「内容协作者」写新因果链的地方，结构完全照搬 src/data_ledger.js：
 *   - 每条链 = 一张开头卡（LEDGER_OPENERS_EXT6）+ 两次回响（LEDGER_RETURNS_EXT6[chain]）。
 *   - 开头卡在普通事件池里出现，选完用 ledgerAdd 记一笔账；
 *   - 第一次回响把账收一半，并用 next() 把下一笔挂上（stage:1）；
 *   - 第二次回响收束这条线（ledgerSettle 清账）。
 *   - 现成范例：src/data_ledger.js 的 night 链（开头 lg_night_open / 回响 night[0] night[1]）。
 *   - 主题分工：执法长老 → 一纸保书（规矩与破例）；师叔 → 一桩旧案（代谁受过）。两条不撞。
 *   - 本包链名：baoshu / jiuan。
 * 已由 src/life.js 合并进 LEDGER_OPENERS / LEDGER_RETURNS，写入即生效。
 * 写作规范、禁区、自检命令与报告格式见 docs/COLLAB_BRIEF_FOR_ASSISTANT.md 与 docs/handoff/TASKS_MULTI_AGENT.md。
 * 新增链前先 grep 一遍 id / chain 名，避免重名；写完跑 `node --check src/data_ledger_ext6.js`。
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

export const LEDGER_OPENERS_EXT6 = [
  /* ---------- 执法长老：一纸保书 ---------- */
  {
    id: 'lg_baoshu_open', once: true, sig: true,
    scenes: ['plaza', 'gate', 'tribulation'],
    ageMin: 24, ageMax: 60,
    title: '一纸保书',
    body: '执法堂案上摊着一张保书，保人那一栏空着。执法长老把笔搁在砚边：「你这次下山，要有人保。我保你。」她没问你敢不敢，只问：「你打算拿这条命去做什么。」墨块在砚里磨得发亮，她手边压着一叠空白保书，纸角被风掀了一下。她看着你，手指在笔杆上敲了两下，堂外的风把门帘吹得贴上门框。执法堂的青砖地上有一道旧裂缝，缝里填着干了的泥。长老的右手食指上戴着一枚磨薄的铜戒，握笔时磕在笔杆上，发出轻响。案边放着一只茶盏，盏底沉着几片茶叶，已经凉了。',
    opts: [
      {
        t: '让她签',
        ledger: 1,
        res: '她写得很快，名字压在纸边。写完把保书折起来，收进自己袖子，没给你。',
        fx: (s) => {
          addFavor(s, 'elder_03', 8);
          ledgerAdd(s, {
            id: 'lg_baoshu_elder_03', chain: 'baoshu', kind: 'debt', who: 'elder_03', name: '执法长老',
            amount: 1, due: y(s) + 7, scene: 'plaza',
            note: '执法长老替你作保，签了那张保书',
          });
        },
      },
      {
        t: '不签，我自己担',
        res: '她把笔收回笔架：「自己担，也是条路。」保书收进案下的匣子，一直空着。你那年没下山。',
        fx: (s) => {
          gainMerit(s, 10);
          addFavor(s, 'elder_03', 4);
          log(s, 'deed', '你没让执法长老替你作保。', 'elder_03');
        },
      },
      {
        t: '签，但要写清保错了怎么算',
        ledger: 1,
        res: '她添了一行：保错了，我自己去堂上站三天。写完抬眼看你：「现在可以了？」',
        fx: (s) => {
          addFavor(s, 'elder_03', 2);
          ledgerAdd(s, {
            id: 'lg_baoshu_elder_03', chain: 'baoshu', kind: 'debt', who: 'elder_03', name: '执法长老',
            amount: 1, due: y(s) + 7, scene: 'plaza',
            note: '保书上多了一行：保错了，她自己站三天',
          });
        },
      },
    ],
  },

  /* ---------- 师叔：一桩旧案 ---------- */
  {
    id: 'lg_jiuan_open', once: true, sig: true,
    scenes: ['plaza', 'library', 'gate'],
    ageMin: 22, ageMax: 55,
    title: '旧案翻出来',
    body: '执事房翻出一桩旧案：十六年前，有人私授功法给外门。师叔那年十七。他们把一张口供铺在她面前，要她写下那晚谁跟她在一起。她看着你：「你说。」口供纸的边角卷了，铺在案上的手指压着纸，指节发白的是她。她听完，嘴唇动了动，最后只叫了你的名字。炭盆里的铜壶嘴冒着细气，有人把钥匙串挂回腰间，碰响了一声。',
    opts: [
      {
        t: '替她作证，按手印',
        ledger: 1,
        res: '你按了手印。执事把纸收走时说：作伪证的，一并罚。',
        fx: (s) => {
          addFavor(s, 'lv_04', 10);
          log(s, 'evil', '旧案那张口供上，你替师叔按了手印。', 'lv_04');
          ledgerAdd(s, {
            id: 'lg_jiuan_lv_04', chain: 'jiuan', kind: 'favor', who: 'lv_04', name: '师叔',
            amount: 1, due: y(s) + 7, scene: 'plaza',
            note: '旧案的口供上，你替师叔按了手印',
          });
        },
      },
      {
        t: '不按，下山寻人（−1 年）',
        ledger: 1,
        res: '你走了一个月。那个人改了名，在镇上教孩子写字，见你只问一句：她还好么。',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'lv_04', 8);
          ledgerAdd(s, {
            id: 'lg_jiuan_lv_04', chain: 'jiuan', kind: 'favor', who: 'lv_04', name: '师叔',
            amount: 1, due: y(s) + 7, scene: 'map',
            note: '你替师叔下山找了当年那个私授功法的人',
          });
        },
      },
      {
        t: '说实话，那晚她一个人',
        res: '她听完，把笔接过去自己写了。写完抬头看你，眼神跟平时不一样。你那年没再跟她说过话。',
        fx: (s) => {
          addFavor(s, 'lv_04', -8);
          gainMerit(s, 10);
          log(s, 'deed', '旧案那一问，你说了实话。', 'lv_04');
        },
      },
    ],
  },
];

/* =============================== 回响 =============================== */

export const LEDGER_RETURNS_EXT6 = {
  /* ---------- 执法长老：保人那一栏 ---------- */
  baoshu: [
    {
      title: '保书上的名字',
      body: (s, e) => `你在秘境里动了手，废了同门一条胳膊。执法堂传你，执法长老先到了。她把那张保书摊在案上，保人一栏底下已经签了她的名字。「说，」她说，「那天是谁先动的手。」保书的纸角压着一块镇纸，她的手指在签名旁按了按，案边的茶已经凉透。堂外的风把门帘吹得贴上门框。`,
      opts: [
        {
          t: '说实话',
          res: '她听完，把保书往前推了半寸：「按规矩，我保你一次。罚，我担。」',
          fx: (s, e) => {
            gainMerit(s, 12);
            addFavor(s, 'elder_03', 16);
            log(s, 'deed', '执法堂上你没绕，执法长老替你担了罚。', 'elder_03');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'debt', amount: 2, years: 10, note: '执法长老替你担了执法堂那一次罚', stage: 1 });
          },
        },
        {
          t: '把话说圆（−1 年）',
          res: '你把三个月里的事一件一件摆出来，绕开了先动手那一下。罚落到另一个人头上。',
          fx: (s, e) => {
            spend(s, 1);
            ensure(s).wu += 1;
            addFavor(s, 'elder_03', -2);
            log(s, 'omen', '执法堂那一问，你把话说圆了。', 'elder_03');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'debt', amount: 2, years: 10, note: '你把那一问说圆了，执法长老替你按下', stage: 1 });
          },
        },
        {
          t: '请她宽限三天',
          res: '她说：三天。三天里没人来找你，第四天她自己去了堂上。',
          fx: (s, e) => {
            addFavor(s, 'elder_03', -4);
            e.due = y(s) + 5;
            e.shown = -99;
            log(s, 'omen', '执法堂传你，你请她宽限三天。', 'elder_03');
          },
        },
      ],
    },
    {
      title: '保人那一栏',
      body: (s, e) => `执法长老把保书还给你，保人那一栏被她用墨划掉了。「这一笔，我担完了。」她把戒尺横在案上，「下回你自己签。」她把戒尺往案上一搁，尺身磕在木头上响了一声，保书边角被她折了折。堂里只剩你们两个。案角摆着一方砚台，墨已经干了。她的戒尺头磨得发圆，尺身上刻着一行小字。`,
      opts: [
        {
          t: '把保书收起来',
          res: '纸上她的名字被划得很重，背面透出墨。你折好，收进柜子。柜门关上时，锁扣响了一声。',
          fx: (s, e) => {
            const l = ensure(s);
            if (!l.keepsakes.elder_baoshu) {
              l.keepsakes.elder_baoshu = {
                name: '划掉保人的保书', desc: '保人一栏两道墨，背面透出来。',
                year: l.year, from: '执法长老',
              };
            }
            addFavor(s, 'elder_03', 10);
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '在保人那一栏签自己的名字',
          res: '她看着你写完，没说好也没说不好，只把戒尺收了。你把笔搁回砚边，指尖沾了一点墨。',
          fx: (s, e) => {
            gainMerit(s, 14);
            addFavor(s, 'elder_03', 12);
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '把保书留在执法堂',
          res: '你把纸放回案上。她没拿，纸在那儿放了很多年。纸角被风吹起，又落回去。',
          fx: (s, e) => {
            ensure(s).wu += 1;
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],

  /* ---------- 师叔：停课那三年的雪 ---------- */
  jiuan: [
    {
      title: '她替你挨的那次',
      body: (s, e) => `案子压下去了，师叔停课三年。停课的第三个月，她在阶上扫雪，扫得很慢。「那年你闯祸，」她说，「我替你认的时候，也是这么扫的。」阶上的雪被她推到墙根，扫帚丝磨得发白，她手背上裂了几道口子。停课的木牌还挂在廊柱上。`,
      opts: [
        {
          t: '接过扫帚，替她扫完',
          res: '她站在旁边看了一会儿，说：扫反了。伸手把帚头转过来。',
          fx: (s, e) => {
            addFavor(s, 'lv_04', 16);
            gainMerit(s, 10);
            log(s, 'bond', '师叔停课那年，你替她扫完了阶上的雪。', 'lv_04');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 10, note: '师叔记着你替她扫过那场雪', stage: 1 });
          },
        },
        {
          t: '问她当年为什么认',
          res: '她说：认了就是三年，不认你就得下山。说完继续扫，雪扫到脚边也没停。',
          fx: (s, e) => {
            ensure(s).wu += 1;
            addFavor(s, 'lv_04', 10);
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 10, note: '师叔说过，那年认下来是为了你', stage: 1 });
          },
        },
        {
          t: '站着看一会儿就走',
          res: '你走出很远，回头看，雪地上多了一道新扫的路。',
          fx: (s, e) => {
            addFavor(s, 'lv_04', -5);
            e.due = y(s) + 5;
            e.shown = -99;
            log(s, 'omen', '师叔在阶上扫雪，你站了一会儿就走了。', 'lv_04');
          },
        },
      ],
    },
    {
      title: '抄了一半的册子',
      body: (s, e) => `师叔把一本册子推给你，封皮上写着「引气」，里头抄了一半，后半是空的。「我筑基那年抄的。」她说，「抄到一半就知道自己上不去了。」册子封皮上的字被手汗磨得发淡，后半本纸页空白，边角卷起。她把册子往你手边推了推，手指停在封皮上。`,
      opts: [
        {
          t: '替她抄完后半',
          res: '你抄了三个月。她的字瘦，你学不像，就照自己的写。',
          fx: (s, e) => {
            const l = ensure(s);
            if (!l.keepsakes.shishu_copybook) {
              l.keepsakes.shishu_copybook = {
                name: '抄完的引气册', desc: '前半是她的瘦字，后半是你的。',
                year: l.year, from: '师叔',
              };
            }
            addFavor(s, 'lv_04', 12);
            gainMerit(s, 14);
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '说前半够用了',
          res: '她把册子收回去，说：也是。后来那本册子在她柜子里，没再动过。',
          fx: (s, e) => {
            ensure(s).wu += 1;
            addFavor(s, 'lv_04', 8);
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '让她自己抄完后半',
          res: '她笑了一下：「我抄不动了。」册子还是留在你手里。',
          fx: (s, e) => {
            const l = ensure(s);
            if (!l.keepsakes.shishu_copybook) {
              l.keepsakes.shishu_copybook = {
                name: '半本引气册', desc: '后半空着。她说抄不动了，让你留着。',
                year: l.year, from: '师叔',
              };
            }
            addFavor(s, 'lv_04', 10);
            gainMerit(s, 8);
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],
};
