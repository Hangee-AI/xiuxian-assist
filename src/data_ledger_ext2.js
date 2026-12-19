/* ===== 因果账 · 扩展包 2（协作者内容区：C-02 沈三 shen / 白棠 baitang；lead 只做接线，勿动 data_ledger.js 里已有的链）=====
 *
 * 这个文件是给「内容协作者」写新因果链的地方，结构完全照搬 src/data_ledger.js：
 *   - 每条链 = 一张开头卡（LEDGER_OPENERS_EXT2）+ 两次回响（LEDGER_RETURNS_EXT2[chain]）。
 *   - 开头卡在普通事件池里出现，选完用 ledgerAdd 记一笔账；
 *   - 第一次回响把账收一半，并用 next() 把下一笔挂上（stage:1）；
 *   - 第二次回响收束这条线（ledgerSettle 清账）。
 *   - 现成范例：src/data_ledger.js 的 night 链（开头 lg_night_open / 回响 night[0] night[1]）。
 *   - 已有主题：lend 借粮（沈三）/ swordlend 借剑（白棠）——本包两条链必须换一个新主题，不要重复「借东西还东西」。
 * 已由 src/life.js 合并进 LEDGER_OPENERS / LEDGER_RETURNS，写入即生效。
 * 写作规范、禁区、自检命令与报告格式见 docs/COLLAB_BRIEF_FOR_ASSISTANT.md 与 docs/handoff/TASKS_MULTI_AGENT.md。
 * 新增链前先 grep 一遍 id / chain 名，避免重名；写完跑 `node --check src/data_ledger_ext2.js`。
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

export const LEDGER_OPENERS_EXT2 = [
  /* ---------- 沈三：大比名册上划掉的一行 ---------- */
  {
    id: 'lg_shenquit_open', once: true, sig: true,
    scenes: ['plaza', 'map', 'gate'],
    ageMin: 20, ageMax: 60,
    title: '名册上那行',
    body: '大比前一夜，沈三在石栏边等你。执事房的名册摊在膝上，他那一行墨还没干透。他说今年不上了，想把名字划掉；划名字要有人作保，作保的人得把自己的名字也写上去。他把笔递过来，笔杆是温的。石栏边落着几片干叶，他把名册往你这边推了推，指尖停在墨迹旁。夜里的广场没有人，风把账簿页角吹得一下一下翻。沈三的袖口沾着墨，手指在裤腿上抹了两下，留下两道灰印。他把名册摊开在石栏上，指着他名字上头那行小字说，划掉要写由头。',
    opts: [
      {
        t: '替他作保（−1 年）',
        ledger: 1,
        res: '你在那一行旁边写下自己的名字。他看了很久，把名册合上，说：明年我替你看着。',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'shen', 12);
          ledgerAdd(s, {
            id: 'lg_shenquit_shen', chain: 'shenquit', kind: 'favor', who: 'shen', name: '沈三',
            amount: 1, due: y(s) + 6, scene: 'plaza',
            note: '你替沈三作保，把他从大比名册上划了',
          });
        },
      },
      {
        t: '让他自己划',
        res: '你把笔推回去。他握着笔坐了一会儿，最后自己划了，划得很重，纸都破了。执事房的人看了一眼，没说什么。',
        fx: (s) => {
          addFavor(s, 'shen', 2);
          ensure(s).wu += 1;
          gainMerit(s, 6);
        },
      },
      {
        t: '说这事我不管',
        res: '他没再说话，把名册卷起来塞进袖子。石栏那边有人喊他，他应了一声，走了。',
        fx: (s) => {
          addFavor(s, 'shen', -5);
          log(s, 'omen', '大比名册上沈三那一行，你没替他作保。', 'shen');
        },
      },
    ],
  },

  /* ---------- 白棠：试剑坪下那张字据 ---------- */
  {
    id: 'lg_duelstand_open', once: true, sig: true,
    scenes: ['sword', 'map', 'plaza'],
    ageMin: 20, ageMax: 60,
    title: '坪下那张字据',
    body: '试剑坪边贴着一张字据：白棠与内门一人约了比试，日子在后天。她的右手缠着布，指节肿着，握不住剑。字据上写着，不去算认输，认输赔三十块灵石。她把字据按平，问你：你说怎么办。<details class="bio-fold"><summary style="min-height:0;padding:7px 10px">细看</summary><div class="bf-body">字据的纸角用石头压着，石头上沾着泥，白棠的袖口有一道干了的血。她说完，把手往袖子里收了收，指节上的布条松了一截。字据下角盖着执事房的朱印，印泥蹭到了旁边的石头上，红了一小块。白棠的右手腕上缠着三圈布，布边透出药膏的气味，她握拳时手指张不开。</div></details>',
    opts: [
      {
        t: '替她上坪（−1 年）',
        ledger: 1,
        res: '你在字据下面添了自己的名字。她看了看，把剑解下来递给你，说：别用我的招式，他们会认出来。',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'baitang', 14);
          ledgerAdd(s, {
            id: 'lg_duelstand_baitang', chain: 'duelstand', kind: 'favor', who: 'baitang', name: '白棠',
            amount: 1, due: y(s) + 6, scene: 'sword',
            note: '你替白棠上了试剑坪那一场',
          });
        },
      },
      {
        t: '撕掉字据（−10 灵石）',
        cond: (s) => (ensure(s).lingshi || 0) >= 10,
        res: '你撕了字据，把灵石数给执事房。她站在旁边看，等人数完才说：这钱我还你。',
        fx: (s) => {
          spendLingshi(s, 10);
          addFavor(s, 'baitang', 8);
          gainMerit(s, 6);
          log(s, 'deed', '试剑坪那张字据，你撕了，灵石也赔了。', 'baitang');
        },
      },
      {
        t: '说让她认输',
        res: '她把手从字据上收回去，说行。第二天她真的没去，坪下围的人散了半天才散完。',
        fx: (s) => {
          addFavor(s, 'baitang', -5);
          log(s, 'omen', '试剑坪那张字据，你让白棠认了输。', 'baitang');
        },
      },
    ],
  },
];

/* 回响。第二幕一律只 ledgerSettle，不再 next。 */
export const LEDGER_RETURNS_EXT2 = {
  /* ---------- 沈三：弃权那一年，和那根旧签 ---------- */
  shenquit: [
    {
      title: '那根旧签',
      body: (s, e) => `七年过去，沈三从内门回来一趟，手里捏着一根旧签，签上写着当年大比的对手。他说那年弃权不是怕输，是怕输了以后没人再喊他去看比试。现在他想知道，那场要是上了，会怎样。他把旧签放在石栏上，签头的红漆掉了一半，手指在签面上按了按。广场的风把签角吹得翻了个面。`,
      opts: [
        {
          t: '陪他去找那个人（−1 年）',
          res: '你们下了山，又上了另一座山。那人的住处门开着，桌上有一只没洗的碗。邻居说，他开春就搬走了，往南。',
          fx: (s, e) => {
            spend(s, 1);
            addFavor(s, 'shen', 14);
            gainMerit(s, 6);
            log(s, 'bond', '沈三那根旧签上的名字，你陪他找过一回。', 'shen');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 10, note: '沈三那根旧签上的名字，你陪他找过一回', stage: 1 });
          },
        },
        {
          t: '替他打听，不陪他走',
          res: '你托山下的人问了几处，回话说那人早不在原处。你把话带回去，沈三听完，把签在指间转了两圈。',
          fx: (s, e) => {
            addFavor(s, 'shen', 8);
            gainMerit(s, 8);
            log(s, 'deed', '沈三托你打听的那个人，你问了山下几处。', 'shen');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 10, note: '沈三托你打听的那个人，没打听着', stage: 1 });
          },
        },
        {
          t: '说过去的事就过去了',
          res: '他把签收进袖子，说也是。那天他在石栏边坐到很晚，谁叫他都没应。',
          fx: (s, e) => {
            addFavor(s, 'shen', -5);
            e.due = y(s) + 5;
            e.shown = -99;
            log(s, 'omen', '沈三那根旧签，你说过去就过去了。', 'shen');
          },
        },
      ],
    },
    {
      title: '签插在石栏缝里',
      body: (s, e) => `第二年入秋，石栏的缝里多了一根签，签头朝上，被雨泡得发软。沈三坐在旁边，手里没有剑。他说那个人去年冬天没了，山下的信捎上来，只写了三个字：不打了。沈三坐在石栏边，鞋上沾着泥，手里那根签已经断成两截，断口发白。风从石缝里穿过去。`,
      opts: [
        {
          t: '把签抽出来，收进袖子',
          res: '签是软的，一抽就断了一截。你把两截都收好。他看了一眼，没说什么。',
          fx: (s, e) => {
            addFavor(s, 'shen', 10);
            gainMerit(s, 6);
            log(s, 'bond', '石栏缝里那根旧签，你收走了。', 'shen');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '陪他把签烧了',
          res: '你们在石栏下烧了那根签。纸灰很轻，风一吹就散了。他蹲着看火，看到只剩一点。',
          fx: (s, e) => {
            addFavor(s, 'shen', 8);
            gainMerit(s, 12);
            log(s, 'bond', '你和沈三在石栏下烧了那根旧签。', 'shen');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '把签插回去',
          res: '你把签插回原处，插得比原来深一点，露出小半截。他说：就这样吧。',
          fx: (s, e) => {
            addFavor(s, 'shen', 6);
            ensure(s).wu += 1;
            gainMerit(s, 10);
            log(s, 'bond', '那根旧签，又插回了石栏缝里。', 'shen');
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],

  /* ---------- 白棠：替她上的那场比试 ---------- */
  duelstand: [
    {
      title: '布解下来了',
      body: (s, e) => `那场之后，白棠的手好了。她把缠了几个月的那块布解下来，叠成方块，放到你手里。她说：你那天第三合退了半步，退得不对。说完比划了两下，手腕转得很慢。那块布洗得发白，边上缝过一道线，她叠完把布角压平才松手。坪边的石头上落着几片干叶。`,
      opts: [
        {
          t: '站到坪下看她打',
          res: '她上了坪。你在下面站着，看她第三合没有退。收剑的时候她往台下看了一眼，找到你，才转身。',
          fx: (s, e) => {
            addFavor(s, 'baitang', 12);
            gainMerit(s, 8);
            log(s, 'bond', '白棠的下一场，你在坪下站着。', 'baitang');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 10, note: '白棠的下一场，你在坪下站着', stage: 1 });
          },
        },
        {
          t: '把布替她缠回手腕',
          res: '你把布一圈圈缠回去，缠到她说的那个松紧。她活动了一下手腕，说：行。',
          fx: (s, e) => {
            addFavor(s, 'baitang', 10);
            gainMerit(s, 6);
            log(s, 'bond', '白棠手腕上那块布，是你缠的。', 'baitang');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 10, note: '白棠手腕上那块布，是你缠的', stage: 1 });
          },
        },
        {
          t: '说往后不替人上坪',
          res: '她把布收回去，说：知道了。那之后她在坪上碰见你，会先点一下头，再走开。',
          fx: (s, e) => {
            addFavor(s, 'baitang', -5);
            e.due = y(s) + 5;
            e.shown = -99;
            log(s, 'omen', '试剑坪那边，你说往后不替人上坪。', 'baitang');
          },
        },
      ],
    },
    {
      title: '她赢了那一场',
      body: (s, e) => `白棠赢了。她从坪上下来，先没去执事房报名字，径直走到你面前。她从袖子里抽出一张纸，是当年那张字据，折痕已经起毛。她说：这个该给你。字据背面还有一行小字，被折痕压得模糊，她伸手把纸角抚了抚。风把坪上的土吹起来。`,
      opts: [
        {
          t: '收下字据',
          res: '你把字据收进袖子，折痕对着折痕，压平。她看了一眼，说：别弄丢了。',
          fx: (s, e) => {
            addFavor(s, 'baitang', 12);
            gainMerit(s, 6);
            log(s, 'bond', '当年那张字据，白棠给了你。', 'baitang');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '把字据扔进火盆',
          res: '你把它扔进坪下的火盆。纸卷了一下就没了。她盯着火看了一会儿，说：也好。',
          fx: (s, e) => {
            addFavor(s, 'baitang', 8);
            gainMerit(s, 10);
            log(s, 'bond', '那张字据，你扔进了坪下的火盆。', 'baitang');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '问她下一场跟谁',
          res: '她报了一个名字，是内门的。说完笑了一下：这回我自己上，你别替我。',
          fx: (s, e) => {
            addFavor(s, 'baitang', 6);
            ensure(s).wu += 1;
            gainMerit(s, 6);
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],
};
