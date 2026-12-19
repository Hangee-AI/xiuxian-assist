/* ===== 因果账 · 扩展包 4（协作者内容区：C-04 赵阈 zhao（内门） / 沈红绡 lv_02（江湖客）；lead 只做接线，勿动 data_ledger.js 里已有的链）=====
 *
 * 这个文件是给「内容协作者」写新因果链的地方，结构完全照搬 src/data_ledger.js：
 *   - 每条链 = 一张开头卡（LEDGER_OPENERS_EXT4）+ 两次回响（LEDGER_RETURNS_EXT4[chain]）。
 *   - 开头卡在普通事件池里出现，选完用 ledgerAdd 记一笔账；
 *   - 第一次回响把账收一半，并用 next() 把下一笔挂上（stage:1）；
 *   - 第二次回响收束这条线（ledgerSettle 清账）。
 *   - 现成范例：src/data_ledger.js 的 night 链（开头 lg_night_open / 回响 night[0] night[1]）。
 *   - 已有链：lend/med/night/save/grudge/swordlend/herbhelp/jiangdan/coal/rub/boy/tea；C-01~C-03 的链名以 grep 为准。
 *   - 本包链名：shicheng（赵阈 让出的听讲位子）/ daihua（沈红绡 捎下山的一句话）。
 * 已由 src/life.js 合并进 LEDGER_OPENERS / LEDGER_RETURNS，写入即生效。
 * 写作规范、禁区、自检命令与报告格式见 docs/COLLAB_BRIEF_FOR_ASSISTANT.md 与 docs/handoff/TASKS_MULTI_AGENT.md。
 * 新增链前先 grep 一遍 id / chain 名，避免重名；写完跑 `node --check src/data_ledger_ext4.js`。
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

export const LEDGER_OPENERS_EXT4 = [
  /* ---------- 赵阈：让出来的听讲位子 ---------- */
  {
    id: 'lg_shicheng_open', once: true, sig: true,
    scenes: ['plaza', 'library', 'map'],
    ageMin: 22, ageMax: 55,
    title: '让出来的名额',
    body: '赵阈在广场石阶上等你，手里捏着一块竹牌，边角磨得发亮。「今年的听讲位子，我让了。」他把竹牌塞过来，「你去。回来把讲过的话，学给我听。」他师父上月没了，他要送骨殖下山。<details class="bio-fold"><summary style="min-height:0;padding:7px 10px">细看</summary><div class="bf-body">竹牌上刻着编号，绳孔磨得发亮，他袖口沾着一点白灰。赵阈的鞋底沾着山下的黄泥，裤脚束在绑腿里，绑腿上别着一根针。他背上的旧包袱用草绳捆着，包袱角露出一个木匣的边，木匣上钉着铜钉。他说送骨殖下山要走七天，路上要过两条河，河上的桥去年冲断了一座，得绕道。说这话时他没看你，眼睛看着山门外的路。他袖口那点白灰是骨殖坛上蹭的，拍了两下没拍掉。他往前走了两步，又停住，回头等你答话。</div></details>',
    opts: [
      {
        t: '接过来，欠他一个位子',
        ledger: 1,
        res: '竹牌上刻着一个「听」字，背面是他的名字，被刀刮过一遍，刮得很浅。',
        fx: (s) => {
          addFavor(s, 'zhao', 8);
          ledgerAdd(s, {
            id: 'lg_shicheng_zhao', chain: 'shicheng', kind: 'pact', who: 'zhao', name: '赵阈',
            amount: 1, due: y(s) + 7, scene: 'plaza',
            note: '你替赵阈去听那一堂课，回来学给他听',
          });
        },
      },
      {
        t: '陪他下山（−1 年）',
        res: '你跟他走了七天。骨殖装在一个旧布包里，他一路抱着，没让你碰。回来时他把竹牌收进袖子：「位子我自己去。」',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'zhao', 12);
          gainMerit(s, 8);
          log(s, 'deed', '你陪赵阈下山，送他师父的骨殖回去。', 'zhao');
        },
      },
      {
        t: '把牌子推回去',
        res: '你把竹牌放回他手里。他捏了一会儿，收进袖子，说了句「知道了」。那年听讲，他没去，位子空着。',
        fx: (s) => {
          addFavor(s, 'zhao', -6);
          log(s, 'omen', '赵阈让出的听讲位子，你没接。', 'zhao');
        },
      },
    ],
  },

  /* ---------- 沈红绡：捎下山的一句话 ---------- */
  {
    id: 'lg_daihua_open', once: true, sig: true,
    scenes: ['gate', 'map', 'plaza'],
    ageMin: 20, ageMax: 55,
    title: '捎一句话',
    body: '沈红绡在茶楼门口拦住你，把一张折了三折的纸塞进你手里。「山下赌坊后巷，找一个左手少两指的人。把这个给他，别拆。」她说话时一直看着街口，没看你。纸角硬得硌手，折痕里夹着一点湿气。<details class="bio-fold"><summary style="min-height:0;padding:7px 10px">细看</summary><div class="bf-body">她穿一件暗青色的外衫，袖口用线绦收着，腰间没挂剑。街口的灯笼是纸糊的，灯面上画着褪色的鱼纹，风一吹，灯影在地上转。她说那左手少两指的人姓周，常在后巷的赌坊后门蹲着，收了话就进赌坊，不问第二遍。她抬手把鬓角的一缕头发别到耳后，腕上露出一只旧银镯，镯面磨得发暗。</div></details>',
    opts: [
      {
        t: '接过来，下山送去',
        ledger: 1,
        res: '纸很薄，摸着像夹了一小片硬东西。她松手的时候，指尖是凉的。',
        fx: (s) => {
          addFavor(s, 'lv_02', 6);
          ledgerAdd(s, {
            id: 'lg_daihua_lv_02', chain: 'daihua', kind: 'favor', who: 'lv_02', name: '沈红绡',
            amount: 1, due: y(s) + 6, scene: 'map',
            note: '你替沈红绡往山下捎了一句话',
          });
        },
      },
      {
        t: '让她先讲讲缘由（−1 年）',
        ledger: 1,
        res: '她讲了半宿。三年前一场牌局，一条被人做掉的腿，还有一个她没敢写下来的名字。天亮你把纸收好。',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'lv_02', 10);
          ledgerAdd(s, {
            id: 'lg_daihua_lv_02', chain: 'daihua', kind: 'favor', who: 'lv_02', name: '沈红绡',
            amount: 2, due: y(s) + 6, scene: 'map',
            note: '你听沈红绡讲完了旧事，替她把话带下山',
          });
        },
      },
      {
        t: '还给她，说我不沾这事',
        res: '她把纸收进袖子，笑了一下：「行，是我看错人。」那天茶楼里很吵，她的声音很轻。',
        fx: (s) => {
          addFavor(s, 'lv_02', -8);
          log(s, 'omen', '沈红绡托你捎一句话，你没接。', 'lv_02');
        },
      },
    ],
  },
];

/* =============================== 回响 =============================== */

export const LEDGER_RETURNS_EXT4 = {
  /* ---------- 赵阈：那块竹牌，后来有人来要 ---------- */
  shicheng: [
    {
      title: '他来要那块牌',
      body: (s, e) => `七年过去，赵阈在藏经阁外等你，没绕弯：「那块竹牌，还在不在。」他要引荐一个人——他师父的孙子，今年十六，考内门就差一块引荐的牌子。他说完把手插进袖里，鞋尖在石板上蹭了一下，眼睛没离开你腰间。廊下的风把纸角掀起来。`,
      opts: [
        {
          t: '还给他',
          res: '你把竹牌还回去。他翻过来看了看背面那道刮痕，说：这个我自己刮的。',
          fx: (s, e) => {
            addFavor(s, 'zhao', 16);
            gainMerit(s, 8);
            log(s, 'bond', '那块听讲牌，你还给了赵阈。', 'zhao');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 10, note: '赵阈记着你还了那块听讲牌', stage: 1 });
          },
        },
        {
          t: '留着，另替那孩子跑一条路（−1 年）',
          res: '你带那孩子去执事房，替他递话、补名字，跑了整一个月。牌子还在你身上。',
          fx: (s, e) => {
            spend(s, 1);
            addFavor(s, 'zhao', 12);
            gainMerit(s, 10);
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 10, note: '你替赵阈的师侄跑了引荐', stage: 1 });
          },
        },
        {
          t: '说搬家搬丢了',
          res: '你说找不着了。他看了你一会儿，说：那就算了。下楼时脚步声很慢。',
          fx: (s, e) => {
            addFavor(s, 'zhao', -6);
            e.due = y(s) + 5;
            e.shown = -99;
            log(s, 'omen', '赵阈来要那块牌，你说丢了。', 'zhao');
          },
        },
      ],
    },
    {
      title: '一册旧讲稿',
      body: (s, e) => `赵阈把一册薄手抄本放在你面前，纸是丹房包药用的糙纸。「我师父当年听的，记下来了。他念给我听过，我记不全。」他翻到第三页，那页只有半句：剑不在快。纸页边角发毛，第三页后面的字迹更小，他把手按在册子上，没再往下翻。窗外有人练剑，喊了一声。`,
      opts: [
        {
          t: '收下，替他补后半句',
          res: '你把自己听来的补在空白处。他看了很久，说：像。不一定是原话，像。',
          fx: (s, e) => {
            const l = ensure(s);
            if (!l.keepsakes.zhao_lecture_note) {
              l.keepsakes.zhao_lecture_note = {
                name: '半册听讲稿', desc: '赵阈师父的手抄本，后半是你的字。',
                year: l.year, from: '赵阈',
              };
            }
            addFavor(s, 'zhao', 10);
            gainMerit(s, 8);
            log(s, 'bond', '赵阈把他师父的听讲稿留给了你。', 'zhao');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '让他自己补',
          res: '他把册子推回去，说：我记不全，怕写错。你没接，那册子在他手里放了很久。',
          fx: (s, e) => {
            gainMerit(s, 12);
            addFavor(s, 'zhao', 8);
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '抄一份，原本还他',
          res: '你抄了半宿，墨压着墨。他的原本带走了，抄本留在你柜子里。',
          fx: (s, e) => {
            ensure(s).wu += 1;
            addFavor(s, 'zhao', 8);
            const l = ensure(s);
            if (!l.keepsakes.zhao_lecture_copy) {
              l.keepsakes.zhao_lecture_copy = {
                name: '听讲稿的抄本', desc: '抄到第三页时手抖了一下，那一行歪着。',
                year: l.year, from: '赵阈',
              };
            }
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],

  /* ---------- 沈红绡：山下回话 ---------- */
  daihua: [
    {
      title: '回话的人',
      body: (s, e) => `山下的人回话了。来的是个瘦子，左手少了中间两指，指根那圈疤是新的。「她让你捎的那句话，」他把一只旧布包放在桌上，「这是回给她的。」布包很轻，边角磨得发白，他左手剩下的指头按在包上，指甲缝里有泥。茶楼里的说书声隔着门传进来。`,
      opts: [
        {
          t: '把布包原样带回去',
          res: '她拆开看了两页就合上，说：他还真敢。布包收进了柜子最底层。',
          fx: (s, e) => {
            addFavor(s, 'lv_02', 16);
            gainMerit(s, 6);
            log(s, 'bond', '沈红绡山下的回话，你原样带了回来。', 'lv_02');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 10, note: '沈红绡记着你替她跑的那趟山下', stage: 1 });
          },
        },
        {
          t: '先看一遍再带（−1 年）',
          res: '你花了一年才把那叠纸看完：三年前的赌债、一张保状，还有一个名字，被圈了三道。',
          fx: (s, e) => {
            spend(s, 1);
            ensure(s).wu += 1;
            addFavor(s, 'lv_02', 10);
            log(s, 'deed', '沈红绡那叠回话，你先看过了。', 'lv_02');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 10, note: '你知道沈红绡山下那笔账的底细', stage: 1 });
          },
        },
        {
          t: '把布包退回去',
          res: '瘦子把布包收走，说：那让她自己来拿。转身时回头看了你一眼。',
          fx: (s, e) => {
            addFavor(s, 'lv_02', -5);
            e.due = y(s) + 5;
            e.shown = -99;
            log(s, 'omen', '沈红绡的回话，你原样退了回去。', 'lv_02');
          },
        },
      ],
    },
    {
      title: '一张空纸',
      body: (s, e) => `沈红绡把当年那张折了三折的纸展开给你看。纸上一个字也没有。「那年在茶楼，我要是真写在纸上，你还会替我跑一趟么。」她说完自己先笑了，「不会。」她把空纸折回三折，塞进袖里，街口的灯笼被风吹得晃了两下。她看着窗外，没再说。`,
      opts: [
        {
          t: '说我还是会跑',
          res: '她把纸折回三折，塞进你袖子：「那这张你留着。下回要用，你自己写。」',
          fx: (s, e) => {
            const l = ensure(s);
            if (!l.keepsakes.hongxiao_blank_paper) {
              l.keepsakes.hongxiao_blank_paper = {
                name: '一张空纸', desc: '折过三折，折痕很深。正面背面都没有字。',
                year: l.year, from: '沈红绡',
              };
            }
            addFavor(s, 'lv_02', 12);
            gainMerit(s, 6);
            log(s, 'bond', '沈红绡把那张空纸给了你。', 'lv_02');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '说不会',
          res: '她点头：「所以我不写。」火折子一晃，纸在她手里烧完，灰落在茶碗边上。',
          fx: (s, e) => {
            ensure(s).wu += 1;
            addFavor(s, 'lv_02', 10);
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '要过来，写上自己的名字',
          res: '你写完递给她。她对着看了半晌，说：这算什么。还是收进了袖子。',
          fx: (s, e) => {
            addFavor(s, 'lv_02', 14);
            gainMerit(s, 8);
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],
};
