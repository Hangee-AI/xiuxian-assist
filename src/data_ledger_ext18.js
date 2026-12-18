/* ===== 因果账 · 扩展包 18（协作者内容区：C-18 内门掌事·红姑 steward「差事/人情/内门」）；lead 只做接线，勿动 data_ledger.js 里已有的链 =====
 *
 * 写法照搬 src/data_ledger_ext15.js / src/data_ledger_ext9.js 与 src/data_ledger.js：
 *   每条链 = 一张开头卡（LEDGER_OPENERS_EXT18）+ 两幕回响（LEDGER_RETURNS_EXT18[chain]）。
 * 本包链名：roomkey
 *   开头「差事」：西厢空了三间，三把铜钥匙挂在木板上，后日有人来看房，你分
 *   → 第一幕「人情」：房册上「柏」写成「伯」，住的人要下山考差事，来求改这一笔
 *   → 第二幕「内门」：内门换锁、旧腰牌作废，红姑交出房册，末页要画押
 * 与既有链错开：
 *   - 分支不碰人名册上「谁是有主的」（剑冢 oldblade / swordkeep 那条线）。
 *   - 不写补额、保书、旧案、过册（jiuan / baoshu / shicheng 已经用过）。
 *   - 不写斋堂那本账与厨子多舀的一勺（红姑台词里提过，本链不展开）。
 *   本链只用：西厢三间屋、三把铜钥匙（一把齿磨圆）、房册、朱砂押、户籍房抄来的纸条、旧腰牌。
 * 人物键：who / addFavor / log 用正式 id `steward`（PEOPLE 已有）；账本 name 写「红姑」。
 * 已由 src/life.js 合并进 LEDGER_OPENERS / LEDGER_RETURNS，写入即生效。
 * 自检：node --check src/data_ledger_ext18.js；node scripts/validate-content.mjs；node scripts/test-ledger.mjs；node scripts/sim-events.mjs 40。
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

export const LEDGER_OPENERS_EXT18 = [
  /* ---------- 内门掌事：差事 ---------- */
  {
    id: 'lg_roomkey_open', once: true, sig: true,
    scenes: ['plaza', 'gate'],
    ageMin: 20, ageMax: 44,
    title: '差事',
    body: '执事房门口那块石板被踩得发亮，雨后的水窝还没干。红姑坐在门槛边的小凳上，膝头摊着一本房册，摊开那页的边角卷了，翻过去时夹在里头的一小片旧窗纸掉出来，落在她鞋面上，她也没弯腰去捡。<details class="bio-fold"><summary style="min-height:0;padding:7px 10px">细看</summary><div class="bf-body">西厢空了三间，上一拨人下山走了，名字还在册上，一道杠画过去。钥匙挂在门后那截旧门板上，三把铜的，用麻绳穿在一起，绳头打了两个结，有一把齿磨圆了，开的时候得往里顶一下，不然空转。每把钥匙上系着一片竹牌，写房号的那几个字被手汗磨得发浅。后日有三个新入门的弟子到，住处由你分。三个人的名字她还没写上，说等人到了自己来画，画完她再压一道。她把茶杯搁在门槛上，杯底一圈水印。她把册子往你这边推了推：「规矩是先来看房的先挑，挑完在册上画押，画歪了不认。」页面上西厢东头那间底下有一行小字，写的是后墙渗水。她没提这一行，手也没从那行上过。门外有人探头看了一眼，又缩回去。她自己把凳子往里挪了半尺，让出货道，那截木板上还留着一个空钉眼，原来挂钥匙牌的地方早就空了。钥匙串在木板上碰了一下，响得很轻。她手里那串木珠拨过去一颗，又拨回来，眼睛没离开册子。她把册子合上，手在封皮上按了按，门后那串钥匙又碰了一下，外头的风把水窝吹皱了一层。</div></details>',
    opts: [
      {
        t: '先把渗水的那间修好，再开门让人挑（−1 年）',
        ledger: 1,
        res: '你借了梯子，和了半盆灰浆，把后墙补上，晾了三天才开门。三个新来的挑完，东头空着，你搬了进去。',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'steward', 12);
          gainMerit(s, 6);
          log(s, 'deed', '你替红姑分了西厢三间屋，先把后墙渗水那间补好，自己住了进去。', 'steward');
          ledgerAdd(s, {
            id: 'lg_roomkey_steward', chain: 'roomkey', kind: 'pact', who: 'steward', name: '红姑',
            amount: 1, due: y(s) + 6, scene: 'plaza',
            note: '你替红姑分了西厢三间屋，那本房册上的押是你画的',
          });
        },
      },
      {
        t: '先问一句：渗水那间给谁',
        ledger: 1,
        res: '红姑把册子合上，说这一条规矩里没有，你自己定。东头空到开春，来的人自己挑了中间那间。',
        fx: (s) => {
          ensure(s).wu += 1;
          addFavor(s, 'steward', 9);
          log(s, 'bond', '你问红姑渗水的东头那间给谁，她让你自己定。', 'steward');
          ledgerAdd(s, {
            id: 'lg_roomkey_steward', chain: 'roomkey', kind: 'pact', who: 'steward', name: '红姑',
            amount: 1, due: y(s) + 6, scene: 'plaza',
            note: '红姑把西厢的房册交给你分，渗水那间给谁，她没给答案',
          });
        },
      },
      {
        t: '把钥匙还回去，说分房不归我管',
        res: '她把三把钥匙收回袖子里，没再说别的。开春你搬进西厢东头，后墙的窗纸翘着一角，夜里能听见滴水。',
        fx: (s) => {
          addFavor(s, 'steward', -7);
          log(s, 'omen', '红姑把西厢的钥匙交给你，你推了回去。开春你住进了东头那间。', 'steward');
        },
      },
    ],
  },
];

/* =============================== 回响 =============================== */

export const LEDGER_RETURNS_EXT18 = {
  /* ---------- 内门掌事：人情 → 内门 ---------- */
  roomkey: [
    {
      title: '人情',
      body: '入夏，西厢中间那间住的人找上门。他姓柏，画押那年手快，把「柏」写成了「伯」，自己也没看出来。他站在门槛外头不进来，鞋在石板上蹭了两下才开口。如今他要下山去考外门的差事，户籍上写的是柏，房册上是伯，管户籍的说两张纸对不上，就是两个人。他手里捏着一张从户籍房抄来的纸条，被汗浸软了，边角起了毛，字有一半看不清。房册摊在案上，那一行后头是红姑画的押，朱砂已经发暗，押的最后一笔拖得很长。红姑坐在旁边择菜，菜叶扔进盆里，水溅到案脚。她没抬头，只说了一句：「画过押的纸，添一笔也算改。」说完又择了两把，才把盆往旁边挪了挪，让出地方来给你写字。笔搁在册子边上，没递过来。姓柏的这才跨进门，站在案角，手不知道往哪儿放。他把纸条摊在案角，用手心抹了两下，抹不平，纸上的汗印越抹越大。红姑择完最后一把，起身把手在围裙上擦了擦，说改可以，改完那个押得重画一遍，别拿旧押糊弄人。新蘸的墨写在旧纸上要洇，她让你先拿废纸试一笔。说完她就去倒水，背对着案，一句也没催。姓柏的站在那里，两只手在裤缝上擦。他把纸条折了折塞进袖里，手指在门框上蹭了一下，红姑又低头择了一把菜。盆里的水晃了一下。',
      opts: [
        {
          t: '不动册子，带他去户籍房开证明',
          res: '你带他跑了一趟户籍房。那边翻了三天旧底，出了一张纸，写明伯与柏是同一个人，压了指印。',
          fx: (s, e) => {
            addFavor(s, 'steward', 11);
            gainMerit(s, 8);
            log(s, 'deed', '房册上那个「伯」你没改，带人去户籍房开了证明。', 'steward');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 1, years: 6, note: '房册上那个写错的字你没动，红姑看着你带人走了三趟户籍房', stage: 1 });
          },
        },
        {
          t: '把「伯」描成「柏」，再去补一道备案（−2 灵石）',
          res: '你把那一笔描成「柏」，押也重画了一次。备案要两块灵石，他没带够，你先垫上，他没说几时还。',
          fx: (s, e) => {
            spendLingshi(s, 2);
            addFavor(s, 'steward', 8);
            gainMerit(s, 6);
            log(s, 'bond', '你在房册上把「伯」描成了「柏」，又带人去户籍房补了备案。', 'steward');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 1, years: 6, note: '房册上那一笔是你描的，姓柏的如今在册上叫柏', stage: 1 });
          },
        },
        {
          t: '把册子合上，说等秋天他自己去说',
          res: '你把册子合上，说等秋天他自己去说。他站了一会儿，把汗湿的纸条折了两折，塞回袖子里走了。',
          fx: (s, e) => {
            addFavor(s, 'steward', -4);
            e.due = y(s) + 3;
            e.shown = -99;
            log(s, 'omen', '姓柏的拿着户籍房的纸条来求改房册，你说等秋天他自己去说。', 'steward');
          },
        },
      ],
    },
    {
      title: '内门',
      body: '又过了些年。内门换了门禁，执事房新打了一批锁，铜的，比旧的沉，钥匙一共六把，全在红姑这儿。旧腰牌一律作废，三个月内换新的，过了期进不了二道门。交册前一天，空屋的钥匙要数一遍，少一把都得报上去。她把房册翻到最后一页，摊在案上，三把旧钥匙排在册子边上，钥匙上的铜绿蹭了她一手，指腹都是绿的。她管内门管了二十来年，如今这本册子要交上去，末页得画押。她没急着蘸朱砂，先让你把西厢那几行从头核一遍：哪间住着人，哪间空着，谁进谁出，都要对得上。她自己不翻册子，靠记性报，报的只有姓，一间一间往后数，数到第四间，手指在册面上敲了一下，又接着数。数到东头，停住了。她把册子转过来朝着你，问：「这间，如今记在谁名下。」案上的朱砂盒盖开了半边，盒沿上有一圈干掉的红，盒里的朱砂结了皮。窗外的门禁在试新锁，有人把钥匙转了两下才转开。她腕上的木珠响了一声，又停了。屋角堆着换下来的旧腰牌，用麻绳捆成一捆，压在樟木箱上头。她把朱砂盒盖合上，铜钥匙碰着册子响了一声，窗外试锁的声音停了一瞬。红姑把册子按住。',
      opts: [
        {
          t: '一行一行核完，替她在末页画押',
          res: '你把东头那一行的名字念给她听，她点头。末页的押你替她画了，手很稳，她看了半天没说话。',
          fx: (s, e) => {
            addFavor(s, 'steward', 16);
            gainMerit(s, 10);
            log(s, 'deed', '内门换锁，你替红姑核完房册、在末页画了押。', 'steward');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '把笔递还给她，让她自己画',
          res: '你把笔递回她手里。她自己画，手有点抖，押歪了一点，也没重画，说歪就歪了，认得出来就行。',
          fx: (s, e) => {
            addFavor(s, 'steward', 10);
            gainMerit(s, 6);
            log(s, 'bond', '房册末页的押是红姑自己画的，歪了一点，你在旁边看着。', 'steward');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '把那串铜钥匙揣进袖子，说先不交',
          res: '你没答那句话，把那串铜钥匙揣进袖子，说先不交。新锁换上，旧钥匙开不了门，你还是留着。',
          fx: (s, e) => {
            addFavor(s, 'steward', -5);
            log(s, 'evil', '内门换锁，红姑要交房册和钥匙，你把那串铜钥匙留下了。', 'steward');
            ledgerSettle(s, e.id, 'refused');
          },
        },
      ],
    },
  ],
};
