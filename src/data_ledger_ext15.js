/* ===== 因果账 · 扩展包 15（协作者内容区：C-15 魔道女子 w_07（秘境岔路·歪路）；lead 只做接线，勿动 data_ledger.js 里已有的链）=====
 *
 * 写法完全照搬 src/data_ledger.js 与已有 ext：每条链 = 一张开头卡（LEDGER_OPENERS_EXT15）+ 两次回响（LEDGER_RETURNS_EXT15[chain]）。
 * 现成范例：src/data_ledger_ext9.js（陈执事 fuxu / 青梧 dongshou）。
 * 开头卡（once/sig，3 选项，至少 1 个真实代价、1 个"不按期待来"、拒绝有代价、ledger:1 标在记账选项、ledgerAdd 记账）
 *   → 第一幕回响（3 选项，>=2 个 ledgerSettle + next，1 个可"再欠着/换还法"）
 *   → 第二幕回响（>=2 选项都 ledgerSettle 收束，不再 next）。
 * 数值：好感 +8~18 / -5~-8（推掉=拒还）；功德 +6~12；灵石 +-2~4；寿元上限 +1 极少；log kind 只用 deed/omen/bond/evil；第三参传 who。
 * 本包链名：wailu（歪路 → 还的那张巡山图 → 带出山）。主题按总表「歪路 / 还情 / 带路」。
 *   与 w_07 词条错开：不写「正邪之分」「名门容不下她」「魔纹铃挡刀」。
 *   与 jiangdan（绛衣：门边那颗丹 / 欠一条命）错开：不写丹、不吃丹、不欠命。
 *   与 qizhi（C-05 绛衣：没署名的契 / 火漆印 / 空了一截的袖子）错开：不写契、不写印、不写断袖。
 *   本链只用：磕破的腿、撕下来的裙摆、巡山铃、一张四折的纸、半块带牙印的硬饼。
 * 已由 src/life.js 合并进 LEDGER_OPENERS / LEDGER_RETURNS，写入即生效。
 * 自检：node --check src/data_ledger_ext15.js；node scripts/validate-content.mjs；node scripts/sim-events.mjs 40。
 * 新增链前先 grep chain 名/id；规范与报告格式见 docs/COLLAB_BRIEF_FOR_ASSISTANT.md 与 docs/handoff/TASKS_WAVE3.md。
 */
import {
  ensure, ledgerAdd, ledgerSettle, addLingshi, spendLingshi, addItem, gainMerit, log, addFavor, spend,
  addSpanYears, addTribBoost, addIntent,
} from './life.js';

const y = (s) => ensure(s).year;
const nm = (e) => (e && (e.name || (e.who ? e.who : '那个人'))) || '那个人';
const next = (s, e, patch) => ledgerAdd(s, {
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

export const LEDGER_OPENERS_EXT15 = [
  /* ---------- 魔道女子：秘境外的岔路口 ---------- */
  {
    id: 'lg_wailu_open', once: true, sig: true,
    scenes: ['map', 'forest', 'realm'],
    ageMin: 22, ageMax: 60,
    title: '歪路',
    body: '秘境外的岔路口，她蹲在石后头缠腿上的布。布是从裙摆上撕的，血从布里渗出来，把地上的碎叶子粘成一片。巡山的铃铛声从大道那边过来，一声比一声近，中间夹着有人咳嗽。<details class="bio-fold"><summary style="min-height:0;padding:7px 10px">细看</summary><div class="bf-body">她抬了抬下巴，指北边的林子：「那条路你走过。带我一段。」说完把手往袖子里收了收，「别扶。有人问起，你答不上来。」风把她的袖口吹开一点，里头缠着几圈旧麻绳，麻绳上有一块干了的黑。她见你看，就把袖子放下了。林子北边那条路窄，走的人少，夏天长草，冬天结冰。她腿上的布渗着血，鞋边粘着碎叶，说完把下巴低了低。大道上的铃铛又近了一声，她伸手把裙摆往腿上按了按，没再说话。</div></details>',
    opts: [
      {
        t: '带她走林子北边（−1 年）',
        ledger: 1,
        res: '她走在你后半步，喘气很轻。过梁的时候她停了一下，把一块石头踢到路中间——后头的人看见石头，会以为有人往这边走。上了梁她忽然开口：「你这只手，早晚要沾血。」说完自己先笑了，笑得很短。',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'w_07', 10);
          ledgerAdd(s, {
            id: 'lg_wailu_w_07', chain: 'wailu', kind: 'pact', who: 'w_07', name: '魔道女子',
            amount: 1, due: y(s) + 6, scene: 'map',
            note: '你带魔道女子走了林子北边那条歪路',
          });
        },
      },
      {
        t: '去山下雇一辆车送她走（−3 灵石）',
        ledger: 1,
        cond: (s) => (ensure(s).lingshi || 0) >= 3,
        res: '拉炭的车走得慢，车板上全是黑灰。她坐在车尾，斗笠压得很低。赶车的问了一句这是谁，你说远房亲戚。车出了山口，她敲了敲车板，车停了，她没回头。',
        fx: (s) => {
          spendLingshi(s, 3);
          addFavor(s, 'w_07', 8);
          ledgerAdd(s, {
            id: 'lg_wailu_w_07', chain: 'wailu', kind: 'pact', who: 'w_07', name: '魔道女子',
            amount: 1, due: y(s) + 6, scene: 'map',
            note: '你雇了一辆拉炭的车，把魔道女子送出山口',
          });
        },
      },
      {
        t: '说这条路我不带',
        res: '她把布条咬断，自己站起来。血滴在石头上，隔几步一滴。铃铛声过去的时候，路上已经没人了，只剩那几滴血，被土吸得差不多了。',
        fx: (s) => {
          addFavor(s, 'w_07', -6);
          log(s, 'omen', '魔道女子让你带一段歪路，你说不带。', 'w_07');
        },
      },
    ],
  },
];

/* =============================== 回响 =============================== */

export const LEDGER_RETURNS_EXT15 = {
  /* ---------- 魔道女子：那张四折的纸 ---------- */
  wailu: [
    {
      title: '她把一张纸塞给你',
      body: (s, e) => `几年后的集市，人挤得走不动。她从卖糖人的摊子后头出来，塞给你一张折了四折的纸，纸边有毛。不是谢礼。纸上画着巡山换岗的时辰，三条能绕过去的路，墨是新的，边角还沾着一点没干的墨，蹭在你手上。她说：「欠你的，还了。」转身要走，走了两步又回头：「有一条通剑冢后山。你别走那条。」你翻开图，果然有一条线画得比别的细，末端打了个小叉。她把糖人塞给旁边一个孩子，孩子咬了一口，糖渣掉在地上。你抬头想问，她已经挤进人堆里，只剩一片衣角。纸角沾的墨印在你指腹上，集市的风把摊上的糖香吹过来，她走远后那片衣角也没入人堆。`,
      opts: [
        {
          t: '收下，问她为什么给',
          res: '她已经在人堆里了。你把图折回四折，塞进怀里，纸还带着一点体温。',
          fx: (s, e) => {
            addFavor(s, 'w_07', 12);
            gainMerit(s, 6);
            log(s, 'bond', '魔道女子把一张巡山图塞给你，说欠你的还了。', 'w_07');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 8, note: '魔道女子记着那张你收下的巡山图', stage: 1 });
          },
        },
        {
          t: '把图折起来，不问',
          res: '回山的路上你拿出来看了三遍。第三条路要过一片湿地，图上标了两个小字：别停。',
          fx: (s, e) => {
            ensure(s).wu += 1;
            addFavor(s, 'w_07', 8);
            log(s, 'bond', '那张巡山图，你收起来没问来处。', 'w_07');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 8, note: '魔道女子的巡山图上写着「别停」', stage: 1 });
          },
        },
        {
          t: '还给她，说这不算还',
          res: '她看了一眼你手里的纸，没接：「那你要我怎么还。」你说不上来。她把纸塞回你手心，走了。',
          fx: (s, e) => {
            addFavor(s, 'w_07', -4);
            e.due = y(s) + 5;
            e.shown = -99;
            log(s, 'omen', '魔道女子还你巡山图，你说这不算还。', 'w_07');
          },
        },
      ],
    },
    {
      title: '山门口那个孩子',
      body: (s, e) => `又过了些年。她在山门口等你，怀里护着个半大的孩子。孩子脸烧得通红，嘴唇干裂，手里攥着半块硬饼，饼上有一排牙印。她一条腿站不太稳，眼睛却一直看着巡山房那边，那边有人在收旗。「带出山。」她说，「只到山下的渡口。」孩子忽然抬头问你：「你是好人吗？」你没答上来。她把孩子的头按回怀里，说：「别问。」巡山房的旗收了，山道上开始有人下来。你看见她袖子里那只手在抖，抖得铃铛响了一声。「走不走？」她问。山道上的石板被踩得发亮。她把孩子往怀里又揽了揽，袖口的铃铛响了一声，山道上下来的人越走越近。你往路边让了半步。`,
      opts: [
        {
          t: '带他们走歪路（−2 年）',
          res: '渡口的船要等。她把孩子放上船，自己没上去。船开出去一段，孩子还站在船尾看你，手里的饼举着。',
          fx: (s, e) => {
            spend(s, 2);
            addFavor(s, 'w_07', 14);
            gainMerit(s, 10);
            log(s, 'deed', '你把魔道女子和那个孩子从歪路带到了渡口。', 'w_07');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '只带到岔路口',
          res: '她没说什么，把孩子往背上一托。你在岔路口站到看不见人，风把她的衣角吹起来一下，又落下。',
          fx: (s, e) => {
            addFavor(s, 'w_07', 6);
            gainMerit(s, 4);
            log(s, 'bond', '你只把魔道女子和孩子送到岔路口。', 'w_07');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '指了方向，没带',
          res: '她把孩子抱起来，走了几步又回头看你一眼，没说话。后来你没再听说她的消息。',
          fx: (s, e) => {
            addFavor(s, 'w_07', -6);
            log(s, 'omen', '魔道女子抱着孩子站在山门口，你只指了个方向。', 'w_07');
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],
};
