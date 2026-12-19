/* ===== 因果账 · 扩展包 17（协作者内容区：C-17 守剑婢 swordmaid「旧剑 / 守冢 / 拔剑」）；lead 只做接线，勿动 data_ledger.js 里已有的链 =====
 *
 * 写法照搬 src/data_ledger_ext15.js / src/data_ledger_ext9.js 与 src/data_ledger.js：
 *   每条链 = 一张开头卡（LEDGER_OPENERS_EXT17）+ 两幕回响（LEDGER_RETURNS_EXT17[chain]）。
 * 本包链名：oldblade
 *   开头「旧剑」：一柄鞘上磨得只剩半个字的旧剑，名册上得有一行
 *   → 第一幕「守冢」：七年后清冢的板车停在风口，名册那一行补谁的姓
 *   → 第二幕「拔剑」：她老了，认不清人只认剑；来人要拔剑，这柄算谁的
 * 与既有链错开：
 *   - swordkeep（守剑人 nvzi「风口那一柄」）写的是名册上无主的剑归谁；本链是一柄外来旧剑、从头到尾没拔过。
 *   - yajian（哑剑客 w_08「押在你这儿的剑」）写押剑与取剑；本链不碰押剑期限，也不让剑回到活人手里。
 *   - swordlend（白棠「借剑」）与本链无关；不写碑、不写白棠师姐的碑位。
 *   本链只用：风口三排剑、磨掉半个字的剑鞘、断口朝里、藏经阁领的名册纸、碗底垫的石头。
 * 已由 src/life.js 合并进 LEDGER_OPENERS / LEDGER_RETURNS，写入即生效。
 * 自检：node --check src/data_ledger_ext17.js；node scripts/validate-content.mjs；node scripts/sim-events.mjs 40。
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

export const LEDGER_OPENERS_EXT17 = [
  /* ---------- 守剑婢：旧剑 ---------- */
  {
    id: 'lg_oldblade_open', once: true, sig: true,
    scenes: ['sword', 'map'],
    ageMin: 22, ageMax: 60,
    title: '旧剑',
    body: '剑冢风口，风从两山之间挤过来，吹得人睁不开眼。她抱着一柄旧剑，站在第三排前头。第一排的剑插得深，露在外头的只剩半尺；第三排浅，一脚踩偏就会歪。<details class="bio-fold"><summary style="min-height:0;padding:7px 10px">细看</summary><div class="bf-body">剑鞘上刻过一个字，如今只剩半个，横不像横，竖不像竖。她问：「插剑的人叫什么。」你答不上。她就把剑往土里送，断口朝里，送到一半停住，说朝外不好看。土是松的，她用脚背把坑边踩平，踩了两遍。第三排的剑她每天数，从左往右，数到那柄新的会停一下。风把她的袖口吹得贴在腕上，腕上系着一截旧穗，穗子断过，结打得不好看。她的鞋边糊着泥，泥干了，裂成几块。「答不上就先插着，等人来认。」她又从袖子里抽出名册，纸是藏经阁领的，边上裁得不齐，翻过去，前几年的字挤在一起，有的被雨洇过。她翻页时先用指腹把纸角抹平，怕扯破，「名册上得有一行。明年清冢，没名字的要装车拉走。」笔递到你面前，笔杆上有一道牙印，笔尖的墨干了一点，她用指腹捻开了。你手里这柄剑是谁的，你没说，她也没再问。她把名册合上，抱在怀里，风吹得册页角一直掀，她用手按住了，指节被风冻得发红。她抱着名册，转身去看第三排。</div></details>',
    opts: [
      {
        t: '在名册上写自己的姓（−1 年）',
        ledger: 1,
        res: '你在名册上写了自己的姓。她看了一眼，把墨吹干：「每年入秋来擦一遍，别让锈吃进鞘里。」合上名册时，纸页间夹着的一根草掉了出来。',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'swordmaid', 12);
          ledgerAdd(s, {
            id: 'lg_oldblade_swordmaid', chain: 'oldblade', kind: 'pact', who: 'swordmaid', name: '守剑婢',
            amount: 1, due: y(s) + 8, scene: 'sword',
            note: '你替一柄无名的旧剑在剑冢名册上记了名，答应每年入秋来擦',
          });
        },
      },
      {
        t: '把剑带下山埋了（−1 年）',
        ledger: 1,
        res: '你把剑抽出来，用外衣裹上。她没拦，只把名册翻到空白页：「三年。有人来问，你答得出来就行。」下山时剑鞘磕在石头上，响了一声。',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'swordmaid', 4);
          gainMerit(s, 4);
          ledgerAdd(s, {
            id: 'lg_oldblade_swordmaid', chain: 'oldblade', kind: 'pact', who: 'swordmaid', name: '守剑婢',
            amount: 1, due: y(s) + 3, scene: 'sword',
            note: '你把一柄无名的旧剑带下山埋了，答应三年内答得出来历',
          });
        },
      },
      {
        t: '说这剑不是我的',
        res: '她把名册合上，笔收回袖子里。剑还插在土里，断口朝里，只露出半截柄。你走出风口，风把土吹起来，落在鞋面上。',
        fx: (s) => {
          addFavor(s, 'swordmaid', -6);
          log(s, 'omen', '一柄无名的旧剑插在剑冢风口，你说不是你的。', 'swordmaid');
        },
      },
    ],
  },
];

/* =============================== 回响 =============================== */

export const LEDGER_RETURNS_EXT17 = {
  /* ---------- 守剑婢：守冢 ---------- */
  oldblade: [
    {
      title: '清冢的车',
      body: (s, e) => `七年后入秋，剑冢口停了一辆板车。板车是借的，车板上还留着去年运炭的黑印。十几柄收来的剑横在上头，草绳捆着，剑柄朝一个方向，草绳勒进剑鞘，勒出一道白痕。车辕上挂着一只铜铃，风一吹就响，响得不成调。风口的地比别处硬，踩下去只起一层白灰。执事房来了两个人，公服下摆掖在腰里，怕沾泥，蹲在车尾翻名册，一页一页翻得很慢。名册的封皮是用旧账翻过来糊的，边角起了毛。翻到第三排，手停住了，那页的页角卷着，他用指甲刮了两下才压平。她站在风口没让开，脚边就是那柄旧剑，比旁人插得都正，布包了一层，底下还垫着一块薄石。布是新的，针脚很粗，布角露出一点，是她自己的袖子裁下来的，颜色对得上。收剑的人说：「名册上这一行空的。按规矩，装车。」她说：「有人记了名。」翻名册的人就抬起头看你：「记的谁？」风把名册吹得掀起来，他用手肘压住。她不催，也不看人，只等他们翻完。她把那柄旧剑的柄扶了扶，又退回原处。收剑的人把名册合上，抬头看她，又看你，车辕上的铜铃被风吹得响了一声。她的手还按在剑柄上。`,
      opts: [
        {
          t: '说记的是我',
          res: '你说记的是你。翻名册的人把笔递过来，你在那一行补了姓，墨有点淡，又描了一遍。车走时，她弯腰把剑柄上的布重新包了一次。',
          fx: (s, e) => {
            addFavor(s, 'swordmaid', 14);
            gainMerit(s, 8);
            log(s, 'bond', '剑冢风口那柄旧剑，名册上记的是你。', 'swordmaid');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 10, note: '剑冢风口那柄旧剑，名册上记的是你', stage: 1 });
          },
        },
        {
          t: '说记的是她',
          res: '你说记在她名下。她没否认，接过笔，在那一行写了三个字：守剑婢。写得比别处慢，字也比旁边的小。写完把笔还回去。',
          fx: (s, e) => {
            addFavor(s, 'swordmaid', 12);
            gainMerit(s, 10);
            log(s, 'bond', '剑冢名册上那一行，写的是守剑婢。', 'swordmaid');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 10, note: '剑冢名册上那一行，写的是守剑婢', stage: 1 });
          },
        },
        {
          t: '让他们再等一年',
          res: '你说再等一年。翻名册的人合上本子，说等可以，明年这车还来。车走了，她把那柄旧剑往里挪了半尺，土重新踩平。',
          fx: (s, e) => {
            addFavor(s, 'swordmaid', -4);
            e.due = y(s) + 5;
            e.shown = -99;
            log(s, 'omen', '清冢的车停在剑冢口，你说再等一年。', 'swordmaid');
          },
        },
      ],
    },
    {
      title: '拔剑',
      body: (s, e) => `又过了些年。她坐在风口背风的地方吃饭，碗搁在膝上，碗底垫着一块石头，碗边搁着一双竹筷，一头磨细了。她没穿外衫，胳膊上有一层薄薄的鸡皮。碗里是半碗冷饭，上面卧着一块咸菜，切得厚。她吃得慢，一口饭嚼很久，眼睛看着第三排。她的筷子搁在碗沿上，没动。有人从山道上来了，四十上下，肩上搭一件旧褂子，鞋底沾着山下的黄泥，走到土边才蹭了蹭。男人站起来比你高半个头，肩膀一高一低。他先看了看剑，又看了看她，才蹲下去伸手要拔。她放下碗，走过来，手掌按在剑格上，按得很稳，剑格上的土簌簌落了一层。男人说剑是他师父的，师父姓董，他说得很慢，像在背。鞘上那半个字，横不像横，竖不像竖，鞘上还有一道裂缝，用铜丝缠过，缠得很旧。她抬头看你——这几年她认不清人了，上回你换了衣裳，她也没抬头。可她的手一直按在剑上。她说：「这柄，算谁的。」男人也看着你，手还搭在剑柄上。风从两个人中间穿过去，把男人的褂角吹起来，又落下。她脚边的碗沿落了一层灰，她的手一直没离开剑格。男人的手在剑柄上收了一下。`,
      opts: [
        {
          t: '拔出来，交给他',
          res: '你把剑拔出来，土簌簌往下掉，剑比看着轻。男人接过去掂了掂，说轻了。他走时剑横在肩上，那半个字朝后。她没看你，也没看他。',
          fx: (s, e) => {
            addFavor(s, 'swordmaid', -6);
            ensure(s).karma += 1;
            log(s, 'omen', '来人说那柄旧剑是他师父的，你拔出来交给了他。', 'swordmaid');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '不拔，说字对不上',
          res: '你说那半个字不是董。男人争了两句，声音低下去，把手从剑柄上拿开：「那就再放着。」下山时没回头。她掌心一道红印，半天没消。',
          fx: (s, e) => {
            addFavor(s, 'swordmaid', 14);
            gainMerit(s, 10);
            log(s, 'deed', '来人对不上剑鞘上的字，你没让他拔那柄旧剑。', 'swordmaid');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '连土起了，抱回风口里侧（−1 年）',
          res: '你没拔。你连土把剑起了出来，抱到风口最里头重新插好，把土踩平。男人看着，没再伸手，说：「这也算数。」他走了。',
          fx: (s, e) => {
            spend(s, 1);
            addFavor(s, 'swordmaid', 8);
            gainMerit(s, 6);
            log(s, 'bond', '那柄旧剑没拔，你连土起出来，抱回风口里侧重新插好。', 'swordmaid');
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],
};
