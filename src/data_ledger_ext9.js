/* ===== 因果账 · 扩展包 9（协作者内容区：C-09 陈执事 chen（第二链）/ 青梧 qingwu（第二链）；lead 只做接线，勿动 data_ledger.js 里已有的链）=====
 *
 * 这个文件是给「内容协作者」写新因果链的地方，结构完全照搬 src/data_ledger.js：
 *   - 每条链 = 一张开头卡（LEDGER_OPENERS_EXT9）+ 两次回响（LEDGER_RETURNS_EXT9[chain]）。
 *   - 开头卡在普通事件池里出现，选完用 ledgerAdd 记一笔账；
 *   - 第一次回响把账收一半，并用 next() 把下一笔挂上（stage:1）；
 *   - 第二次回响收束这条线（ledgerSettle 清账）。
 *   - 现成范例：src/data_ledger.js 的 night 链（开头 lg_night_open / 回响 night[0] night[1]）。
 *   - 陈执事已有 med（药账）；青梧已有 herbhelp（采药）与 C-03 新链——本包只写全新主题：
 *     陈执事 → 每年下山送一趟钱（炸炉那年的吴家）；青梧 → 冬天在冰水里洗药的手。
 *   - 本包链名：fuxu / dongshou。
 * 已由 src/life.js 合并进 LEDGER_OPENERS / LEDGER_RETURNS，写入即生效。
 * 写作规范、禁区、自检命令与报告格式见 docs/COLLAB_BRIEF_FOR_ASSISTANT.md 与 docs/handoff/TASKS_MULTI_AGENT.md。
 * 新增链前先 grep 一遍 id / chain 名，避免重名；写完跑 `node --check src/data_ledger_ext9.js`。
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

export const LEDGER_OPENERS_EXT9 = [
  /* ---------- 陈执事：每年一趟 ---------- */
  {
    id: 'lg_fuxu_open', once: true, sig: true,
    scenes: ['alchemy', 'map', 'gate'],
    ageMin: 26, ageMax: 62,
    title: '每年一趟',
    body: '陈执事把一只布包放在炉边，里头是灵石和一张写了地址的纸。「每年这个时候我都下山一趟，今年腿不行了。」他推了推布包，「你去，别说是我给的。」布包上用麻绳缠了两道，绳结压得扁，纸上的地址字迹很旧，边角起了毛。陈执事说完，把布包往你这边推了推，手指在包上停了停。陈执事把写着地址的纸折了两折，按在布包底下，腿在炉边挪了挪。',
    opts: [
      {
        t: '替他跑一趟（−1 年）',
        ledger: 1,
        res: '地址在山下第三个镇子，一户姓吴的人家。院里有棵枣树，落了满地。',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'chen', 10);
          ledgerAdd(s, {
            id: 'lg_fuxu_chen', chain: 'fuxu', kind: 'pact', who: 'chen', name: '陈执事',
            amount: 1, due: y(s) + 8, scene: 'map',
            note: '你替陈执事往山下吴家送了一趟钱',
          });
        },
      },
      {
        t: '问他那是谁家',
        res: '他把纸往回收了收：「一个旧人的家。」他没再说，你也没去。',
        fx: (s) => {
          addFavor(s, 'chen', -4);
          log(s, 'omen', '陈执事让你下山送一趟钱，你问他那是谁家。', 'chen');
        },
      },
      {
        t: '接过来，记下那家的名字',
        ledger: 1,
        res: '你把地址和名字都记下了。他看了你一眼，没拦。',
        fx: (s) => {
          ensure(s).wu += 1;
          addFavor(s, 'chen', 2);
          ledgerAdd(s, {
            id: 'lg_fuxu_chen', chain: 'fuxu', kind: 'pact', who: 'chen', name: '陈执事',
            amount: 1, due: y(s) + 8, scene: 'map',
            note: '你替陈执事下山送钱，也记住了那家的名字',
          });
        },
      },
    ],
  },

  /* ---------- 青梧：冬天的手 ---------- */
  {
    id: 'lg_dongshou_open', once: true, sig: true,
    scenes: ['map', 'forest', 'gate'],
    ageMin: 20, ageMax: 55,
    title: '冬天的手',
    body: '溪面结了一层薄冰，青梧还在洗药。她手背裂开几道口子，泡在水里发白。篮子里是别人订的三副药，今天要洗完。「快了。」她说，把袖子往下拉了拉。溪水贴着石头流，她手边的药筐里垫着湿布，水面浮着几片碎叶。她说话时气呼出来，在冷风里散了一下，指头在袖口上蹭了蹭。她手背裂开的口子泡得发白，筐里湿布边角滴着水，溪水贴着石头流。',
    opts: [
      {
        t: '替她洗一半（−1 年）',
        ledger: 1,
        res: '水冷得手发麻。她蹲在旁边看了一会儿，才把另一只篮子推过来。',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'qingwu', 12);
          ledgerAdd(s, {
            id: 'lg_dongshou_qingwu', chain: 'dongshou', kind: 'favor', who: 'qingwu', name: '青梧',
            amount: 1, due: y(s) + 7, scene: 'map',
            note: '你替青梧洗了那三副药',
          });
        },
      },
      {
        t: '把手从水里拉出来',
        res: '她愣了一下，把手缩进袖子：「洗完就好了。」药还是她洗的。',
        fx: (s) => {
          addFavor(s, 'qingwu', 4);
          gainMerit(s, 4);
          log(s, 'deed', '冬天溪边，你把青梧的手从水里拉出来。', 'qingwu');
        },
      },
      {
        t: '下山买一罐药膏（−2 灵石）',
        ledger: 1,
        res: '药膏是猪油调的，一股荤味。她收下，说了声谢，一直没打开。',
        cond: (s) => (ensure(s).lingshi || 0) >= 2,
        fx: (s) => {
          spendLingshi(s, 2);
          addFavor(s, 'qingwu', 10);
          ledgerAdd(s, {
            id: 'lg_dongshou_qingwu', chain: 'dongshou', kind: 'favor', who: 'qingwu', name: '青梧',
            amount: 1, due: y(s) + 7, scene: 'map',
            note: '你给青梧买了一罐药膏',
          });
        },
      },
    ],
  },
];

/* =============================== 回响 =============================== */

export const LEDGER_RETURNS_EXT9 = {
  /* ---------- 陈执事：枣树底下 ---------- */
  fuxu: [
    {
      title: '枣树底下',
      body: (s, e) => `吴家的门虚掩着，院里没人。邻居说这家男人前年没了，剩一个老太太和一个半大小子。你把布包放下，老太太从屋里出来，没问是谁，只说：丹房那个老头，还活着么。老太太的袖口补过，手里端着一只缺口的碗，半大小子躲在门后看你。院里的枣树落了一地干叶。`,
      opts: [
        {
          t: '说还活着',
          res: '她点点头，转身进屋端出一碗水。你喝完把碗放回桌上，碗底有一道旧裂。',
          fx: (s, e) => {
            addFavor(s, 'chen', 16);
            gainMerit(s, 10);
            log(s, 'bond', '吴家问起丹房那个老头，你说还活着。', 'chen');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 10, note: '陈执事知道你没瞒着吴家', stage: 1 });
          },
        },
        {
          t: '说他早不在了',
          res: '她愣了一下，把布包推回来一半。你没接，走了。',
          fx: (s, e) => {
            gainMerit(s, 4);
            addFavor(s, 'chen', -4);
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 10, note: '吴家以为丹房那老头早不在了', stage: 1 });
          },
        },
        {
          t: '放下就走',
          res: '你没进屋。走出镇子回头看，老太太还站在枣树下，布包抱在怀里。',
          fx: (s, e) => {
            addFavor(s, 'chen', 2);
            e.due = y(s) + 5;
            e.shown = -99;
            log(s, 'omen', '你把布包放在吴家院里就走了。', 'chen');
          },
        },
      ],
    },
    {
      title: '炸炉那年',
      body: (s, e) => `陈执事坐在炉边，手里捏着那张写了地址的纸。「那年炸炉，死了一个人。」他说，「姓吴。他替我添的柴。」纸边被他捏出了折痕。他把纸折起来，指节压着折痕，炉膛里的火映得他半边脸发红。窗外的风把炉灰吹起来一点。`,
      opts: [
        {
          t: '问他为什么每年只送钱',
          res: '他说：他家里不要别的。说完把纸折起来，塞进炉膛，看着它烧完。',
          fx: (s, e) => {
            ensure(s).wu += 1;
            addFavor(s, 'chen', 12);
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '说往后我替你送',
          res: '他没应，过了一会儿才说：「你送到我这年就行。」',
          fx: (s, e) => {
            gainMerit(s, 16);
            addFavor(s, 'chen', 14);
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '陪他坐一会儿',
          res: '炉火从旺到弱，你们谁也没说话。最后他自己站起来，把炉门压好。',
          fx: (s, e) => {
            addFavor(s, 'chen', 10);
            gainMerit(s, 6);
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],

  /* ---------- 青梧：取药的人 ---------- */
  dongshou: [
    {
      title: '取药的人',
      body: (s, e) => `订药的人来了，是个药铺伙计。他捏着药包对着光看，说洗得不干净，要扣一半钱。青梧站在溪边没说话，手在袖子里。伙计把药包翻过来又看了一遍，指头捻着包角的湿纸，鼻子里哼了一声。溪水从她脚边流过去。`,
      opts: [
        {
          t: '替她说一句',
          res: '你说这药是冰水里洗的。伙计看了你一眼，把钱数全了。',
          fx: (s, e) => {
            addFavor(s, 'qingwu', 16);
            gainMerit(s, 10);
            log(s, 'bond', '药铺伙计要扣钱，你在溪边替青梧说了一句。', 'qingwu');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 10, note: '青梧记着你在溪边替她说过一句话', stage: 1 });
          },
        },
        {
          t: '把钱补给她（−2 灵石）',
          res: '你把差的补上。她推了两次，最后收下，塞进袖子，没数。',
          cond: (s) => (ensure(s).lingshi || 0) >= 2,
          fx: (s, e) => {
            spendLingshi(s, 2);
            addFavor(s, 'qingwu', 12);
            gainMerit(s, 6);
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 10, note: '你把药铺扣下的钱补给了青梧', stage: 1 });
          },
        },
        {
          t: '站着没动',
          res: '伙计走了，扣下的钱没留下。青梧蹲下去，把药包重新解开，一副一副摊在石头上。',
          fx: (s, e) => {
            addFavor(s, 'qingwu', -4);
            e.due = y(s) + 5;
            e.shown = -99;
            log(s, 'omen', '药铺伙计扣了青梧的钱，你站着没动。', 'qingwu');
          },
        },
      ],
    },
    {
      title: '一副护手',
      body: (s, e) => `青梧把手伸给你看，裂口长好了，留了几道白印。她从篮子里摸出一副护手，粗布缝的，针脚歪。「缝了三回，前两回太小。」护手的布面粗得扎手，针脚一道压一道，她把手往你这边递了递。溪水声在身后响着。`,
      opts: [
        {
          t: '收下，当场戴上',
          res: '布有点硬。她看着你的手，说：明年冬天还得戴。',
          fx: (s, e) => {
            const l = ensure(s);
            if (!l.keepsakes.qingwu_gloves) {
              l.keepsakes.qingwu_gloves = {
                name: '一副护手', desc: '粗布缝的，针脚歪。里头垫了一层旧棉。',
                year: l.year, from: '青梧',
              };
            }
            addFavor(s, 'qingwu', 14);
            gainMerit(s, 8);
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '让她自己留着',
          res: '她摇头：「我用不着，我今年不洗了。」说完把篮子往肩上挪了挪。',
          fx: (s, e) => {
            gainMerit(s, 12);
            addFavor(s, 'qingwu', 10);
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '问她今年做什么',
          res: '她说在屋里切药，坐着切，一天也能切三副。',
          fx: (s, e) => {
            ensure(s).wu += 1;
            addFavor(s, 'qingwu', 8);
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],
};
