/* ===== 因果账 · 扩展包 20（协作者内容区：C-20 执尺长老 measure_elder「测灵/复测/改命」）；lead 只做接线，勿动 data_ledger.js 里已有的链 =====
 *
 * 写法照搬 src/data_ledger_ext15.js / src/data_ledger_ext9.js 与 src/data_ledger.js：
 *   每条链 = 一张开头卡（LEDGER_OPENERS_EXT20）+ 两幕回响（LEDGER_RETURNS_EXT20[chain]）。
 * 本包链名：lingce（lg_lingce_open）
 *   开头「测灵」：秋分测灵殿，长老眼睛不行了，把乌木尺递给你，念那个卡在一寸与一寸半之间的数
 *   → 第一幕「复测」：几年后在册复测，当年那孩子自己按手，问「上回是谁念的」
 *   → 第二幕「改命」：山下开油坊的拿四块灵石，要给孩子挪一档
 * 人物：measure_elder（N-06 已进 PEOPLE，词条名「执尺长老」，测灵殿 · 执尺）；账面 name 用词条原名。
 * 与既有内容错开：
 *   - 开头卡不写主角自己的灵根（那一段在 scenes.js 广场面板里，固定演出），写的是替长老念尺。
 *   - a2e4_root_trace（石台上那块浅的）写测灵石上的浅坑与裂纹；本链不碰石台坑，只碰尺、判词册、朱砂。
 *   - 词条 bio 的「判错过一回」「拿灵石求改判词」只作底子，不在本链重演原事：本链判词是主角念的，改也是主角改的。
 * 本链只用：乌木尺（尺尾一寸红，磨过一遍）、测灵石、判词册、朱砂笔、檐下石槽、测灵殿的炭盆。
 * 已由 src/life.js 合并进 LEDGER_OPENERS / LEDGER_RETURNS，写入即生效。
 * 自检：node --check src/data_ledger_ext20.js；node scripts/validate-content.mjs；node scripts/sim-events.mjs 40。
 * 规范见 docs/handoff/TASKS_WAVE4.md 与 docs/COLLAB_BRIEF_FOR_ASSISTANT.md；新增链前先 grep chain 名/id。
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

export const LEDGER_OPENERS_EXT20 = [
  /* ---------- 执尺长老：测灵 ---------- */
  {
    id: 'lg_lingce_open', once: true, sig: true,
    scenes: ['plaza', 'gate'],
    ageMin: 22, ageMax: 45,
    title: '测灵',
    body: '秋分那天测灵殿开门，山下来的孩子在阶前排到檐下。最小的那个抱着一个布包，包角磨破了，露出两张烙饼，中间隔着油纸；他爹站在门外，手里攥着一根草绳，是捆行李用的。<details class="bio-fold"><summary style="min-height:0;padding:7px 10px">细看</summary><div class="bf-body">执尺长老坐在窗下，乌木尺横在膝上，凳脚垫着半块砖，坐久了也不晃。殿里光线暗，窗纸是去年糊的，边角翘着，风一过就响。尺尾那一寸红是早年上的漆，磨过一遍，边上掉了两块。名册摊在案上，纸是藏经阁领的，边裁得不齐，前一年的名字还压在底下；朱砂调得稠，笔尖分了叉，写出来的字比往年粗。排队的孩子一个个往前挪，鞋底上的泥在阶上蹭出一道印。轮到一个十六岁的，手放上测灵石，尺尾那一寸红慢慢漫过一寸，停在中间，又退回半分。长老凑近看了好一会儿；他这几年眼睛不行了，眼白上蒙着一层黄。看完他把尺递给你，尺身还带着体温：「念。念准。」殿里有个老规矩，念完得有人应一声，应了他才落笔。孩子的手在石面上挪了一下，指甲缝里嵌着泥。殿外的雨落在檐下那只石槽里，一声一声。册子上那一行还空着，等一个数。长老的指头在尺尾敲了一下，殿外的雨声更密了。</div></details>',
    opts: [
      {
        t: '照实念：一寸（−1 年）',
        ledger: 1,
        res: '你念一寸。执事蘸朱砂落笔，把孩子领到外门那一队。你留下替他抄完这秋的册子，抄到半夜墨冻住，用呵气化开。',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'measure_elder', 12);
          gainMerit(s, 6);
          log(s, 'deed', '秋分测灵殿，你替执尺长老念了一寸，那孩子进了外门。', 'measure_elder');
          ledgerAdd(s, {
            id: 'lg_lingce_measure_elder', chain: 'lingce', kind: 'pact', who: 'measure_elder', name: '执尺长老',
            amount: 1, due: y(s) + 8, scene: 'plaza',
            note: '你替执尺长老念了那一年的尺，答应每年秋分来把名册对一遍',
          });
        },
      },
      {
        t: '往里挪半分（−1 年）',
        ledger: 1,
        res: '你念一寸半。执事的笔停了一下，还是写了中品，孩子被领去内门那边。长老把尺收回膝上，指腹在磨平的地方蹭了蹭，没说话。',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'measure_elder', 2);
          ensure(s).karma += 1;
          log(s, 'omen', '测灵殿那一笔中品，是你替那孩子念上去的。', 'measure_elder');
          ledgerAdd(s, {
            id: 'lg_lingce_measure_elder', chain: 'lingce', kind: 'pact', who: 'measure_elder', name: '执尺长老',
            amount: 1, due: y(s) + 8, scene: 'plaza',
            note: '册子上那一笔中品是你挪的，答应这孩子出了事由你去问',
          });
        },
      },
      {
        t: '把尺递回去',
        res: '你把尺放回他膝上。他自己念，声音比平常低半截。孩子走了，他坐着没动，把那一页的边角抹平，又抹一次。',
        fx: (s) => {
          addFavor(s, 'measure_elder', -6);
          log(s, 'omen', '执尺长老把尺递给你，让你念，你放了回去。', 'measure_elder');
        },
      },
    ],
  },
];

/* =============================== 回响 =============================== */

export const LEDGER_RETURNS_EXT20 = {
  /* ---------- 执尺长老：复测 → 改命 ---------- */
  lingce: [
    {
      title: '复测',
      body: (s, e) => `又一个秋天，测灵殿开了门，这回是为在册的人复测。山门七年对一遍册，在册的都得按一回手，谁也不落下。今年天旱，檐下那只石槽干了，槽底结着一层泥，脚踩上去发白。院里晒着几张黄纸，被风吹得贴在墙上。香炉里的香烧到底，灰塌了一角，没人去添。执事在旁边念名字，念一个，用指甲在册上掐一道。他排在头一个。个头窜高了一头，肩膀也宽，袖口短了一截，露出一段手腕，腕上有一道旧疤，是早年背石头蹭的。手按上去，尺尾的红漫过一寸，到一寸半停住，没退。石头没改口，是人长开了。他把手从石面上收回来，掌心一层灰，在衣襟上按了按，才抬起头问：「上回是谁念的。」后头有人小声说，石头不认人。长老在里间咳，一声接一声，咳过去也没出来，碗底在桌上磕了一下。册子在你手里，那一页的墨洇开了，字比新写的胖；前面几页的字比这一页瘦，是他手还稳的时候写的。他站在案边没走，等你说话。殿门口还排着七八个人，有人踮着脚往里看。长老从里间走出来，手在门框上撑了一下，案上的名册被风翻过一页。孩子没再说话，手在衣襟上蹭了蹭。`,
      opts: [
        {
          t: '说是我念的',
          res: '你说是你念的，念的多少没改口。他站着听完，把手往袖子里收，袖子短，收了半截就停住，转身去廊下站着，站到执事念下一个名字。',
          fx: (s, e) => {
            addFavor(s, 'measure_elder', 14);
            gainMerit(s, 8);
            log(s, 'bond', '复测那天，你认下当年那一尺是你念的。', 'measure_elder');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'pact', amount: 2, years: 10, note: '复测那日你认下当年那一尺，册子上的数往后由你来念', stage: 1 });
          },
        },
        {
          t: '把册子推给他看',
          res: '你把册子转过去，指着那一行。他低头看了很久，指头顺着墨迹摸了一遍：「字还挺新。」他没再问，把袖子放下来。',
          fx: (s, e) => {
            ensure(s).wu += 1;
            addFavor(s, 'measure_elder', 8);
            log(s, 'deed', '复测那天，你把判词册推给那孩子，让他自己看。', 'measure_elder');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'pact', amount: 2, years: 10, note: '复测那日你把判词册推给了那孩子，册子上的事也算了你一份', stage: 1 });
          },
        },
        {
          t: '说等长老出来',
          res: '你说等里间的人出来再问。他坐到阶上等，等到日头偏西，里间的门也没开。他起身走了，册子还摊在案上。',
          fx: (s, e) => {
            addFavor(s, 'measure_elder', -4);
            e.due = y(s) + 5;
            e.shown = -99;
            log(s, 'omen', '复测那天孩子问那一尺是谁念的，你说等长老出来。', 'measure_elder');
          },
        },
      ],
    },
    {
      title: '改命',
      body: (s, e) => `再往后，测灵殿的炭盆一年比一年生得早。长老坐在靠里那把椅子上，腿上盖一条旧毯，毯角磨出了绒。案头搁着一只粗瓷碗，半碗凉茶，茶面上浮着两片碎末。尺搁在碗边，尺尾的红只剩薄薄一层，不凑近看不出来。山下开油坊的带着儿子来。他穿的衣裳是新的，袖口还留着折印，手里拎一只布袋，袋口一解，倒出四块灵石，一块一块在案上摆齐，旁边还有一小包红糖，纸包上印着红戳，戳上是「裕记」两个字。他说：「孩子手按上去，只亮一分。中品才进得了内门听讲，进去了才有月例，往后才说得上亲事。您给挪一挪，就这一回。」他说话时眼睛一直看着案上的尺，不看长老。孩子站在他身后，两只手垂着，眼睛盯着地上的炭灰；鞋是新的，鞋底还白，在灰上留了两个印。长老没看灵石，也没看人，指头在毯子上敲了两下，才把尺往你这边推，尺身磨在案面上，响了一声。炭盆里裂了一声，红了一下。他说：「你念。」窗外有人挑水过去，扁担响了一阵，屋里又静下来。长老把尺往案里挪了挪，指头在尺尾那点红上停住，炭盆里的灰又落了一层。孩子的鞋尖往后退了半步。`,
      opts: [
        {
          t: '照尺念：一寸',
          res: '你念一寸。来的人把灵石一块块收回袋里，红糖留在案上没拿。门帘被他掀得很重，落下时还在晃，晃了好一阵。',
          fx: (s, e) => {
            addFavor(s, 'measure_elder', 14);
            gainMerit(s, 10);
            log(s, 'deed', '开油坊的拿四块灵石求改判词，你照尺念了一寸。', 'measure_elder');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '收下灵石，念一寸半（+4 灵石）',
          res: '你念一寸半。他连声说好，把红糖也推过来。孩子抬头看了你一眼，很快又低下去。长老把毯子往上拉了拉。',
          fx: (s, e) => {
            addLingshi(s, 4);
            ensure(s).karma += 1;
            addFavor(s, 'measure_elder', -8);
            log(s, 'evil', '开油坊的把四块灵石摆在案上，你替他儿子念了一寸半。', 'measure_elder');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '合上名册，说今天不判',
          res: '你把册子合上，说今天不判。来的人拎起袋子站了一会儿，走了。长老把炭盆往你这边推了推：「躲得过今天。」窗外扁担又响了一阵。',
          fx: (s, e) => {
            addFavor(s, 'measure_elder', 4);
            gainMerit(s, 6);
            log(s, 'omen', '开油坊的来改判词，你合上名册，说今天不判。', 'measure_elder');
            ledgerSettle(s, e.id, 'refused');
          },
        },
      ],
    },
  ],
};
