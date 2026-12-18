/* ===== 因果账 · 扩展包 3（协作者内容区：C-03 青梧 qingwu / 小满 xiao；lead 只做接线，勿动 data_ledger.js 里已有的链）=====
 *
 * 这个文件是给「内容协作者」写新因果链的地方，结构完全照搬 src/data_ledger.js：
 *   - 每条链 = 一张开头卡（LEDGER_OPENERS_EXT3）+ 两次回响（LEDGER_RETURNS_EXT3[chain]）。
 *   - 开头卡在普通事件池里出现，选完用 ledgerAdd 记一笔账；
 *   - 第一次回响把账收一半，并用 next() 把下一笔挂上（stage:1）；
 *   - 第二次回响收束这条线（ledgerSettle 清账）。
 *   - 现成范例：src/data_ledger.js 的 night 链（开头 lg_night_open / 回响 night[0] night[1]）。
 *   - 已有主题：herbhelp 采药（青梧）/ save 存一坛（小满）——本包两条链必须换一个新主题，不要重复。
 * 已由 src/life.js 合并进 LEDGER_OPENERS / LEDGER_RETURNS，写入即生效。
 * 写作规范、禁区、自检命令与报告格式见 docs/COLLAB_BRIEF_FOR_ASSISTANT.md 与 docs/handoff/TASKS_MULTI_AGENT.md。
 * 新增链前先 grep 一遍 id / chain 名，避免重名；写完跑 `node --check src/data_ledger_ext3.js`。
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

export const LEDGER_OPENERS_EXT3 = [
  /* ---------- 青梧：一包不能说谁给的药 ---------- */
  {
    id: 'lg_parcel_open', once: true, sig: true,
    scenes: ['map', 'forest', 'gate'],
    ageMin: 20, ageMax: 60,
    title: '油纸包',
    body: '青梧把一包药裹进油纸，用麻绳捆了两道，绳结打得很紧。她说山下柳溪村有个人咳了两年，这药对症，只差一味引子。她把纸包递过来，又添一句：别说是我给的。<details class="bio-fold"><summary style="min-height:0;padding:7px 10px">细看</summary><div class="bf-body">油纸包上沾着一点药粉，麻绳勒得纸角发皱，她的手指上留着药汁的青。她说完，把案上的药渣扫进簸箕，又往包上按了按。灶上的药罐还温着，罐口盖着一片破瓦，瓦缝里冒着白气。柳溪村在山下溪水拐弯的地方，她比划了一下路，说过了石桥第三户就是，门口有棵歪脖子枣树。她说那包药里有味药性子烈，得用淘米水煎服，不能搁糖。</div></details>',
    opts: [
      {
        t: '替她走一趟（−1 年）',
        ledger: 1,
        res: '你把纸包揣进怀里。她看着你走，你走到溪那边回头，她还蹲在原地搓药根。',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'qingwu', 10);
          ledgerAdd(s, {
            id: 'lg_parcel_qingwu', chain: 'parcel', kind: 'favor', who: 'qingwu', name: '青梧',
            amount: 1, due: y(s) + 7, scene: 'map',
            note: '你替青梧往柳溪村捎了一包药',
          });
        },
      },
      {
        t: '解开绳结看一眼',
        res: '三味药，包底压着一小块糖。你把糖放回去，绳结重打，打得没她紧。她接过去看了一眼，说：我重打。',
        fx: (s) => {
          addFavor(s, 'qingwu', -5);
          ensure(s).wu += 1;
          log(s, 'omen', '青梧那包药，你解开看过。', 'qingwu');
        },
      },
      {
        t: '说这一趟不顺路',
        res: '她把纸包收回篮子里，说好。那包药后来一直在篮底，油纸换了三回。',
        fx: (s) => {
          addFavor(s, 'qingwu', -5);
          log(s, 'omen', '青梧托你捎的药，你说不顺路。', 'qingwu');
        },
      },
    ],
  },

  /* ---------- 小满：阶边那堆落叶 ---------- */
  {
    id: 'lg_sweep_open', once: true, sig: true,
    scenes: ['gate', 'plaza', 'map'],
    ageMin: 20, ageMax: 60,
    title: '阶边那堆叶子',
    body: '山门的石阶归小满扫。她把落叶堆在阶边，堆得方方正正，说要沤成肥送药圃。执事房的人说堆在门口难看，三天内清走。她抱着一只比自己还宽的空筐，站在那堆叶子跟前。<details class="bio-fold"><summary style="min-height:0;padding:7px 10px">细看</summary><div class="bf-body">落叶堆边上散着几根扫帚枝，筐底漏着几片叶子，风一吹就翻起来。小满的手指被筐沿勒得发红，她把筐往回拉了拉，又停住。她脚上的草鞋磨破了边，脚趾头在鞋口里动了动。落叶堆里混着几根枯枝和一颗干了的野枣，她弯腰把野枣挑出来，塞进衣袋里。执事房的人站在阶上又说了一句，让她别把烂叶子堆在当路，她应了一声，声音很小。山门的石阶刚扫过一遍，阶面干净，只有她那一堆叶子挡在墙根。</div></details>',
    opts: [
      {
        t: '帮她背到药圃（−1 年）',
        ledger: 1,
        res: '你把叶子装进筐，背到药圃墙根。她在后面跟着，一路用手把掉下来的叶子捡回去。',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'xiao', 12);
          gainMerit(s, 6);
          ledgerAdd(s, {
            id: 'lg_sweep_xiao', chain: 'sweep', kind: 'favor', who: 'xiao', name: '小满',
            amount: 1, due: y(s) + 5, scene: 'gate',
            note: '你帮小满把阶边的落叶背去了药圃',
          });
        },
      },
      {
        t: '在阶下挖个坑埋了',
        ledger: 1,
        res: '你们在阶下挖了个坑，叶子埋进去，压上土。她蹲着看了半天，说这样明年就看不见了。',
        fx: (s) => {
          addFavor(s, 'xiao', 8);
          ensure(s).wu += 1;
          ledgerAdd(s, {
            id: 'lg_sweep_xiao', chain: 'sweep', kind: 'favor', who: 'xiao', name: '小满',
            amount: 1, due: y(s) + 5, scene: 'gate',
            note: '你和小满在阶下挖坑，把落叶埋了',
          });
        },
      },
      {
        t: '说让执事房自己清',
        res: '你把筐放下，说这事该他们管。她抱着筐站了一会儿，自己开始往里装。',
        fx: (s) => {
          addFavor(s, 'xiao', -5);
          log(s, 'omen', '阶边那堆落叶，你没管。', 'xiao');
        },
      },
    ],
  },
];

/* 回响。第二幕一律只 ledgerSettle，不再 next。 */
export const LEDGER_RETURNS_EXT3 = {
  /* ---------- 青梧：柳溪村那扇门 ---------- */
  parcel: [
    {
      title: '柳溪村的门',
      body: (s, e) => `柳溪村的屋门新修过，院里晾着药渣。开门的人听你说是捎药来的，先问：谁让捎的。他咳了两声，把门掩了一半，门轴响得很干。他袖口沾着药渣，说话时用手背挡了一下嘴，院里的药罐还在冒气。他眼睛往你身后看了看。`,
      opts: [
        {
          t: '照她说的，说不知道',
          res: '他把药接过去，翻来看了看油纸，说：这绳子打结的法子，我认得。说完把门开大了些，让你进去喝口水。',
          fx: (s, e) => {
            addFavor(s, 'qingwu', 12);
            gainMerit(s, 8);
            log(s, 'bond', '柳溪村那包药，你没说谁捎的。', 'qingwu');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 10, note: '柳溪村那包药，你没说谁捎的', stage: 1 });
          },
        },
        {
          t: '说是青梧',
          res: '他握着药站了很久，说：她还记着。那天他没让你进屋，只把药收下，把门带上，没出声。',
          fx: (s, e) => {
            addFavor(s, 'qingwu', 8);
            gainMerit(s, 6);
            log(s, 'bond', '柳溪村那个人，知道药是青梧捎的。', 'qingwu');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 10, note: '柳溪村那个人，知道药是青梧捎的', stage: 1 });
          },
        },
        {
          t: '把药挂在门上就走',
          res: '你把纸包挂在门环上，走了。走出去很远，身后的门才响了一声。回山以后，你没提这一趟。',
          fx: (s, e) => {
            addFavor(s, 'qingwu', -5);
            e.due = y(s) + 5;
            e.shown = -99;
            log(s, 'omen', '柳溪村的药，你挂在门上，回山没说。', 'qingwu');
          },
        },
      ],
    },
    {
      title: '石头下那张纸',
      body: (s, e) => `溪边的石头上又放着一包药，麻绳还是两道。石头下压着一张纸，写着两个字：多谢。字不是青梧的，笔画很硬。青梧不在，篮子挂在树杈上。纸角被露水打湿，字迹晕开一点，石头底下还压着半截麻绳。溪水从石头边绕过，带走了几片药渣。`,
      opts: [
        {
          t: '把纸收起来',
          res: '你把纸折了两折收进袖子。第二年那包药还在石头上，油纸被雨泡白了。',
          fx: (s, e) => {
            addFavor(s, 'qingwu', 10);
            gainMerit(s, 8);
            log(s, 'bond', '石头下那张写着多谢的纸，你收起来了。', 'qingwu');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '把药背上山（−1 年）',
          res: '你把药背到她常蹲的那块石头旁，放下。她的篮子还挂在树杈上，空的。',
          fx: (s, e) => {
            spend(s, 1);
            addFavor(s, 'qingwu', 12);
            gainMerit(s, 10);
            log(s, 'bond', '溪边那包药，你替她背回了山。', 'qingwu');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '在纸背面写一个字',
          res: '你在纸背面写了个「好」，压回石头下。字比正面那两个大，墨洇了。',
          fx: (s, e) => {
            addFavor(s, 'qingwu', 6);
            ensure(s).wu += 1;
            gainMerit(s, 6);
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],

  /* ---------- 小满：那一畦黑土 ---------- */
  sweep: [
    {
      title: '那一畦土',
      body: (s, e) => `第二年开春，药圃靠墙那一畦土黑得发亮。小满蹲在畦边，用手把土拨开给你看：底下还有没烂透的叶子。她说：师姐说这土好，让我再扫一年。她手指缝里全是泥，袖口卷到胳膊肘，脚边的竹筐里落着几片干叶。风把药圃的土味吹过来。`,
      opts: [
        {
          t: '再帮她扫一年（−1 年）',
          res: '这一年秋天的叶子都归你们俩。她扫，你装筐，装满了就往药圃送。',
          fx: (s, e) => {
            spend(s, 1);
            addFavor(s, 'xiao', 14);
            gainMerit(s, 8);
            log(s, 'bond', '阶边的叶子，你帮小满扫了一年。', 'xiao');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 10, note: '阶边的叶子，你帮小满扫了一年', stage: 1 });
          },
        },
        {
          t: '教她沤在筐里',
          res: '你让她把叶子压实，浇一遍水，拿旧布盖上。她照做了，每天掀开看一次。',
          fx: (s, e) => {
            addFavor(s, 'xiao', 10);
            gainMerit(s, 6);
            log(s, 'bond', '小满学会了把叶子沤在筐里。', 'xiao');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 10, note: '小满学会了把叶子沤在筐里', stage: 1 });
          },
        },
        {
          t: '说扫阶的事你自己记着',
          res: '她点头，把土拨回去，拍平。那年入秋，阶边的叶子堆得比以前矮。',
          fx: (s, e) => {
            addFavor(s, 'xiao', -5);
            e.due = y(s) + 5;
            e.shown = -99;
            log(s, 'omen', '阶边的落叶，你说让小满自己记着。', 'xiao');
          },
        },
      ],
    },
    {
      title: '阶上没有人',
      body: (s, e) => `秋天，山门的石阶干净得反常，一片叶子也没有。药圃的墙上挂着一只旧筐，筐底用炭写着两个字：留给。后面没写完。有人说小满调到后山药圃去了，不扫阶了。那只旧筐挂在墙上，筐沿缠着麻绳，绳头垂下来，风一吹就晃。阶缝里还留着一片没扫净的叶子。`,
      opts: [
        {
          t: '把筐取下来带走',
          res: '筐很轻，边上磨出了毛。你把筐底那两个字看了一遍，收进屋里，放在门后。',
          fx: (s, e) => {
            addFavor(s, 'xiao', 8);
            gainMerit(s, 8);
            log(s, 'bond', '药圃墙上那只旧筐，你取下来了。', 'xiao');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '把筐挂回去，装满叶子',
          res: '你扫了一筐叶子挂上去，挂在原来的钉子上。第二天再看，筐还在，叶子少了一半。',
          fx: (s, e) => {
            spend(s, 1);
            addFavor(s, 'xiao', 6);
            gainMerit(s, 12);
            log(s, 'deed', '你把那只旧筐挂回去，装满了叶子。', 'xiao');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '把筐送到后山药圃（−1 年）',
          res: '你背着筐走了半天。后山的药圃比山下的大，小满在畦里，抬头看见筐，站起来拍了拍手上的土。',
          fx: (s, e) => {
            spend(s, 1);
            addFavor(s, 'xiao', 14);
            gainMerit(s, 8);
            log(s, 'bond', '那只旧筐，你背到后山药圃给了小满。', 'xiao');
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],
};
