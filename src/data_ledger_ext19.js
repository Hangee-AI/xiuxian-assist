/* ===== 因果账 · 扩展包 19（协作者内容区：C-19 藏经阁老执事 lib_clerk「抄经/借书/还书」）；lead 只做接线，勿动 data_ledger.js 里已有的链 =====
 *
 * 写法照搬 src/data_ledger_ext15.js / src/data_ledger_ext9.js 与 src/data_ledger.js：
 *   每条链 = 一张开头卡（LEDGER_OPENERS_EXT19）+ 两幕回响（LEDGER_RETURNS_EXT19[chain]）。
 * 本包链名：inkcopy
 *   开头「抄经」：虫蛀的《清静经》要重抄一份，他许你从里架借一本
 *   → 第一幕「借书」：四年后铜锁开了，蓝布套里那本没题字的书，借去做什么
 *   → 第二幕「还书」：条子从布套夹层里掉出来，三十多年前借的人，账一直没销
 * 与既有内容错开：
 *   - a2e5_lib_scribe_name（抄本末页署名换灵石）写落名与否；本链不署名，只写抄的格式和年头。
 *   - a2e5_lib_loan_tag（借书牌背面的假名）写冒名借书；本链的疑点不在牌上。
 *   - a2e_book_return（末页多了两行字、押一块灵石）写罚款；本链不押灵石，押的是你抄的二十页。
 *   - a2e5_lib_copy_lent（借出去的抄本被涂名）写讨要抄本；本链只借阁里的书，书不出阁。
 *   本链只用：北窗、毛边纸、镇纸、铜锁、钥匙串、借阅簿、蓝布套、骨签、糨糊、油灯、两指宽的借条。
 * 已由 src/life.js 合并进 LEDGER_OPENERS / LEDGER_RETURNS，写入即生效。
 * 自检：node --check src/data_ledger_ext19.js；node scripts/validate-content.mjs；node scripts/sim-events.mjs 40。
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

export const LEDGER_OPENERS_EXT19 = [
  /* ---------- 藏经阁老执事：抄经 ---------- */
  {
    id: 'lg_inkcopy_open', once: true, sig: true,
    scenes: ['library', 'map'],
    ageMin: 20, ageMax: 55,
    title: '抄经',
    body: '藏经阁的窗开在北边，晴天也照不进多少光，他偏坐在那儿。桌上一卷《清静经》，纸边让虫蛀了一溜，翻两页就掉渣，渣落在袖子上他也不掸。<details class="bio-fold"><summary style="min-height:0;padding:7px 10px">细看</summary><div class="bf-body">他把砚台往你这边推了推，水已经磨好了，砚池边结着一圈干墨；袖子挽到小臂，腕上一道旧墨印，洗过很多回，还留着灰。他说：「照这个格式，重抄一份。一行十四字，写错一个，整页重来。」二十页毛边纸压在镇纸底下，纸是去年剩下的，受了潮，压了三天才平，纸角裁得齐，只有最上头一张短了一指。他数页数不用眼看，用指甲在纸角掐一道，掐到二十停住，又推给你一张废纸，让你先写四个字。你写完，他把纸翻过来压在桌角，没说好坏。旧抄本送主殿前要换新的，旧的收进匣里，谁也别再翻——这话他说得很轻，像怕架上的人听见。说完低头去补另一页，笔尖在一处断行停住，隔了很久才落下去。窗外雨落在瓦上，一阵一阵。他忽然开口：「抄完，里架上的书借你一本。四年为期，别弄脏，别带走。」工钱他不提，好像阁里的规矩本来就是这样。说这话时也没抬头，没问你会不会抄。他说完，把砚台往你手边又推了半寸，笔搁在砚沿，笔尖还滴着一点墨，窗纸被风顶得响了一下。</div></details>',
    opts: [
      {
        t: '照他的格式抄（−1 年）',
        ledger: 1,
        res: '你抄了二十页，写错的撕掉重来，纸篓里攒了一小摞。他翻过一遍，在末页盖了个小印：「四年。借哪本，到时候说。」',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'lib_clerk', 10);
          ledgerAdd(s, {
            id: 'lg_inkcopy_lib_clerk', chain: 'inkcopy', kind: 'pact', who: 'lib_clerk', name: '老执事',
            amount: 1, due: y(s) + 4, scene: 'library',
            note: '你替老执事抄完二十页《清静经》，他许你从里架借一本书，四年为期',
          });
        },
      },
      {
        t: '缺的三页拿别本补上（−1 年）',
        ledger: 1,
        res: '你从阁里另一本补齐末三页，字句差着几处。他对了半晌，把两本并排放着：「不是阁里的本子。也算抄完。」',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'lib_clerk', 4);
          gainMerit(s, 4);
          ledgerAdd(s, {
            id: 'lg_inkcopy_lib_clerk', chain: 'inkcopy', kind: 'pact', who: 'lib_clerk', name: '老执事',
            amount: 1, due: y(s) + 2, scene: 'library',
            note: '你拿别本补了《清静经》缺的三页，他许你借一本，两年为期',
          });
        },
      },
      {
        t: '说这活我接不了',
        res: '你把砚台推回去。他没劝，把纸抽到自己面前，写了三个字就停下，笔搁在砚上。雨还没停，纸角被风掀起又落下。',
        fx: (s) => {
          addFavor(s, 'lib_clerk', -5);
          log(s, 'omen', '藏经阁的老执事让你抄经，你说接不了。', 'lib_clerk');
        },
      },
    ],
  },
];

/* =============================== 回响 =============================== */

export const LEDGER_RETURNS_EXT19 = {
  /* ---------- 藏经阁老执事：借书 ---------- */
  inkcopy: [
    {
      title: '借书',
      body: (s, e) => `约好的那年春天，里架的铜锁开了。锁孔里塞过纸，抠出来一团灰，他随手弹在门外。里架比外头矮半截，最下层用木板挡着，板后头才是书。靠墙立着木梯，第三级断过，用铁片钉住，他没让你上去。他点了盏油灯，灯芯剪得短，火苗只有指甲盖大，让你自己挑。架上的书按年份排，不按经史子集，书脊大半没字，有的磨平了，只用指甲刻着一道横。他把钥匙串挂在架钩上，七八把钥匙碰在一起响了一声；这些钥匙上没挂牌，他闭着眼也摸得出哪把开里架。他手搭着架顶：「借去做什么，说一句。」你说了一句，他听完，从中间抽出一本。蓝布套，套角磨破，露出底下的纸：「这本，别人问起来，就说没借过。」你早想看的《百川考》压在最里头，抽出来时带出一层灰，灰在光里飘，他等灰落定了才伸手拂到地上。抽屉里有本借阅簿，纸边卷了，前几页被水洇过，蓝一道黑一道。他翻到空白页，笔尖悬着，等你报名字。他把钥匙串从架钩上取下来，铜环在灯下亮了一下，最里头那排书脊落着薄灰。灯芯又短了一分。`,
      opts: [
        {
          t: '接他递来的那本',
          res: '你接过蓝布套。他把旧骨签抽出来，换了根新的，签头朝里：「六年后今天，原样还。别晒，别压在枕头底下。」锁扣上时响了一声。',
          fx: (s, e) => {
            addFavor(s, 'lib_clerk', 12);
            log(s, 'bond', '里架上那本没题字的书，老执事借给了你。', 'lib_clerk');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 6, note: '你借了里架上一本没题字的书，六年为期', stage: 1 });
          },
        },
        {
          t: '还是借《百川考》',
          res: '你把《百川考》抱在怀里，他没拦，只把蓝布套收回架上：「这本没人问。八年。看不完也还回来。」灯芯爆了一下，他伸手压了压灯罩。',
          fx: (s, e) => {
            addFavor(s, 'lib_clerk', 8);
            log(s, 'bond', '老执事把《百川考》从里架借给了你。', 'lib_clerk');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 8, note: '你从里架借了《百川考》，八年为期', stage: 1 });
          },
        },
        {
          t: '说先不借了',
          res: '你把伸出去的手收回来。他看了你一会儿，吹了灯，锁上里架，钥匙挂回腰上。两人一前一后出阁，谁都没说话。',
          fx: (s, e) => {
            addFavor(s, 'lib_clerk', -4);
            e.due = y(s) + 3;
            e.shown = -99;
            log(s, 'omen', '里架开了，你说先不借了。', 'lib_clerk');
          },
        },
      ],
    },
    {
      title: '还书',
      body: (s, e) => `约好的日子到了。书比看着沉，放在案上，案板响了一下。你把蓝布套的带子系回原来的结。他没急着接，先把糨糊碗挪开，用抹布擦出一块干地方，才把书摆正。他翻得很慢，一页一页数，指头在纸背上走；数到后头，缺着几页，边口毛毛的，他用指甲刮了刮，刮起一点纸屑。灯点上了，光只照到案上一尺见方，两个人的影子叠在书后头。翻到中间，他从套子夹层里抽出一张纸条。纸条两指宽，已经发黄，折过两折，折痕处快要断开；字小得像用针划的，落款的年份，比他进阁那年还早一年。借书人姓陆，借的正是这一本。名字底下没有印，只画了一个圈。他手上沾着糨糊，在围裙上蹭了两下才去碰纸条，捏着看了很久，指腹在那三个字上来回蹭，纸没蹭破。「这一笔，我没销。」他把纸条放回桌上，抬眼看你，「你翻到过没有？」窗外有人在扫地，扫帚一下一下刮着石阶，刮到门口就停了。他把纸条压回夹层，指腹在封皮上抹了两下，灯花爆了一声，人影在案上晃了晃。`,
      opts: [
        {
          t: '说翻到过，夹在第七页',
          res: '你说翻到过，夹在第七页，没敢动。他把纸条夹回原处，合上书：「他没还。人早没了，账我还留着。」说完把书上了架。',
          fx: (s, e) => {
            addFavor(s, 'lib_clerk', 14);
            gainMerit(s, 8);
            log(s, 'bond', '书套夹层里的借条，你翻到过，没动。', 'lib_clerk');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '说没留意',
          res: '你说没留意。他把纸条收进袖里，点了点头，没再问。书上了架，蓝布套的带子他重新系了一遍，系得比你紧。',
          fx: (s, e) => {
            addFavor(s, 'lib_clerk', -6);
            ensure(s).karma += 1;
            log(s, 'omen', '借条从书套里掉出来，你说没留意。', 'lib_clerk');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '拿一年补上缺的几页（−1 年）',
          res: '你花一年补了缺的几页，糨糊调得稀，晾三天才干透。他把接缝处用指甲压了压，说：「平了。这回算还清。」',
          fx: (s, e) => {
            spend(s, 1);
            addFavor(s, 'lib_clerk', 10);
            gainMerit(s, 6);
            log(s, 'deed', '你把那本书缺的几页补齐，才还给藏经阁。', 'lib_clerk');
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],
};
