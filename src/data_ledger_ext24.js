/* ===== 因果账 · 扩展包 24（协作者内容区：C-24 周砚 rival「同门/对手/最后一课」）；lead 只做接线，勿动 data_ledger.js 里已有的链 =====
 *
 * 写法照搬 src/data_ledger_ext15.js / src/data_ledger_ext17.js 与 src/data_ledger.js：
 *   每条链 = 一张开头卡（LEDGER_OPENERS_EXT24）+ 两幕回响（LEDGER_RETURNS_EXT24[chain]）。
 * 本包链名：tongmen
 *   开头「同门」：入山第二年冬，执事房重抄名册，炭盆只剩白灰
 *   → 第一幕「对手」：内门试锋一个名额，他把自己的剑递给你
 *   → 第二幕「最后一课」：他下山守剑铺前，教你敲剑听裂
 * `zhouyan` 是 RIVAL_ID，不在 PEOPLE；账本显示走 name:'周砚'，人物跳转由 personOf 走 rivalDefOf。
 * 与既有内容错开：
 *   - RIVAL_CARDS 已写山道初遇、半道问路、受伤、暮年「最后一回」（看雾 / 剑回剑冢）；本链不碰这四幕。
 *   - life.js q2 大比三选项（真打 / 让招 / 认输）已有；本链的「对手」是试锋名额与借剑，不上大比台。
 *   - 本链只用：名册、炭盆、镇纸（半截剑格）、试剑石、磨石、没开刃的坯子。
 * 已由 src/life.js 合并进 LEDGER_OPENERS / LEDGER_RETURNS，写入即生效。
 * 自检：node --check src/data_ledger_ext24.js；node scripts/validate-content.mjs；node scripts/sim-events.mjs 40。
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

export const LEDGER_OPENERS_EXT24 = [
  /* ---------- 周砚：同门 ---------- */
  {
    id: 'lg_tongmen_open', once: true, sig: true,
    scenes: ['sword', 'map'],
    ageMin: 24, ageMax: 64,
    title: '同门',
    body: '入山第二年冬天，剑冢的炭盆只剩一层白灰。执事房要重抄一遍这一届的名册，字要能认，写错了自己重来。名册上要填籍贯、年岁、入门的日子，一笔写歪就得整页重来。<details class="bio-fold"><summary style="min-height:0;padding:7px 10px">细看</summary><div class="bf-body">你的那一页已经废了两张，团起来塞在袖子里。你的手冻得握不住笔，笔尖在纸上戳出一个小洞。周砚坐在你对面，他那份已经抄到第三页，字小，行距匀。他把笔在指间转了一下，停住，看你纸上那个洞，没笑，也没说话。过了一会儿，他把自己的炭盆往你这边推了半尺，盆底在石头上刮出一声。炭是两人份的，他那一份掰成小块，省着烧。推完接着抄，眼皮都没抬。名册的纸是藏经阁领的，裁得不齐，边上还留着压出来的印子。风从门缝进来，纸角一直翻。他咳嗽了一声，很轻。他袖口磨破了，手背上有一道新裂的口子，写着写着就往袖子上蹭一下。抄完他把几页按页码理齐，用一块镇纸压住。镇纸是半截断了的剑格，断口磨得发亮。他把自己那本往你这边挪了挪，页脚对齐，让你照着抄。执事房的人明早来收。周砚抄完最后一页，把笔搁在砚边，袖口在纸上蹭了一下，留下道黑印，炭盆里的火又矮了一寸。</div></details>',
    opts: [
      {
        t: '替他抄完剩下的（−1 年）',
        ledger: 1,
        res: '你把两本合在一处抄，抄到天亮，手指弯不过来，笔杆上留下一圈汗印。他醒来先翻名册，两页都看了，末了说：这笔我记着。',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'zhouyan', 10);
          ledgerAdd(s, {
            id: 'lg_tongmen_zhouyan', chain: 'tongmen', kind: 'favor', who: 'zhouyan', name: '周砚',
            amount: 1, due: y(s) + 8, scene: 'sword',
            note: '你替周砚抄完了名册，他说这笔他记着',
          });
        },
      },
      {
        t: '买一筐炭分他一半（−2 灵石）',
        ledger: 1,
        cond: (s) => (ensure(s).lingshi || 0) >= 2,
        res: '你把炭盆推回去，第二天去山下买了一筐炭，分他一半。他没推辞，只把自己抄好的那几页挪过来给你对，错字用指甲划了。',
        fx: (s) => {
          spendLingshi(s, 2);
          addFavor(s, 'zhouyan', 8);
          ledgerAdd(s, {
            id: 'lg_tongmen_zhouyan', chain: 'tongmen', kind: 'favor', who: 'zhouyan', name: '周砚',
            amount: 1, due: y(s) + 6, scene: 'sword',
            note: '你给周砚买了一筐炭，两个人对抄名册',
          });
        },
      },
      {
        t: '说各抄各的',
        res: '你把自己的纸往怀里收了收，说各抄各的。他嗯了一声，把炭盆挪回自己脚边。第二天交名册，他那本干净，你那本有一页被炭灰蹭黑了。',
        fx: (s) => {
          addFavor(s, 'zhouyan', -6);
          log(s, 'omen', '周砚把炭盆推给你，你说各抄各的。', 'zhouyan');
        },
      },
    ],
  },
];

/* =============================== 回响 =============================== */

export const LEDGER_RETURNS_EXT24 = {
  /* ---------- 周砚：对手 ---------- */
  tongmen: [
    {
      title: '对手',
      body: (s, e) => `过了几年，执事房放出一个内门试锋的名额，两个人里挑一个。执事房的人说试锋只记一剑，劈开石头算过，劈不开就回去再练一年。剑冢西头的青石搬出来当试剑石，石面上有旧年的剑痕，最深的一道能卡住指甲。石头底下垫着两块砖，砖是从灶房后头搬的，还带着煤灰。执事坐在石后的矮凳上，膝头摊着名册，笔搁在耳后。周砚先到，剑横在臂弯里，鞘上有一层新油。他的鞋底沾着剑冢的红土，站过的地方留下两个印子。轮到你时，他把自己的剑递过来，剑柄朝你。他那柄比你的轻，直，握上去不硌手。他没解释，只说：「用这把。你那把偏。」说完退到一边，站得笔直，眼睛看石头上那道最深的口子。执事把笔从耳后取下来，在名册角上点了点，抬头看了他一眼，又低头翻页。你听见自己的名字被念了一遍，声音在石头上弹回来。风把名册的纸吹起来，他伸手按住。轮到他时，他伸手要剑。你手里还握着他的。周砚退回原处，手一直按在自己的剑鞘上。执事把笔搁回耳后，没再翻页。`,
      opts: [
        {
          t: '把剑还他，用自己的',
          res: '你把剑递回去，换了自己的。你那柄偏，第一剑就擦着石边过去。他在旁边看着，眉头动了一下，没出声。执事在名册上记了一笔。',
          fx: (s, e) => {
            addFavor(s, 'zhouyan', 8);
            gainMerit(s, 6);
            log(s, 'bond', '试锋那天，你把周砚的剑还了回去，用自己的上台。', 'zhouyan');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 1, years: 8, note: '试锋那天，你用自己的剑上台', stage: 1 });
          },
        },
        {
          t: '借他的剑，先练三天（−1 年）',
          res: '你借他的剑练了三天，手心磨出两个泡。试锋那天剑很顺，第一下就劈开了石边。执事抬眼看了看剑，又看了看他。',
          fx: (s, e) => {
            spend(s, 1);
            addFavor(s, 'zhouyan', 12);
            gainMerit(s, 8);
            log(s, 'bond', '试锋那天，你用的是周砚的剑。', 'zhouyan');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 1, years: 8, note: '试锋那天，你用的是周砚的剑', stage: 1 });
          },
        },
        {
          t: '说这次不算还，把剑推回去',
          res: '你把剑推回去，说这次不算。他没接，剑横在两个人中间。执事咳嗽了一声。他最后自己拿了剑上台，下来时鞘上多了一道白痕。',
          fx: (s, e) => {
            addFavor(s, 'zhouyan', -6);
            e.due = y(s) + 5;
            e.shown = -99;
            log(s, 'omen', '周砚把剑递给你，你说这次不算还。', 'zhouyan');
          },
        },
      ],
    },
    {
      title: '最后一课',
      body: (s, e) => `又过了些年。执事房派周砚下山，去山外镇上的剑铺接手，替宗门收剑、记账，归期没说。剑铺的活不重，收剑、擦鞘、记下来处。剑铺在镇东头，门前挂着一排收来的旧剑，风一吹叮当响。他这几年话更少，剑冢的活接得最多，手上裂口一道压一道。他收了个蓝布包袱，里头两身换洗衣裳，一本翻烂的剑谱，还有半块路上吃的干饼。走的前一晚他在剑冢等你，石头上摊着一块磨石和一罐水，旁边横着一把没开刃的坯子。磨石是他自己从后山溪里捡的，背阴的一面还留着水痕。灯挂在钉子上，灯芯剪得很短，光只照见半张石面。他让你把坯子横在膝上，用指节敲剑身，从剑格敲到剑尖，敲一下，停一下，听那一声能拖多长。他说：「听见没有。响到一半断了的，里头有裂。磨得再亮也没用。」他敲了三遍，第三遍慢，敲到剑尖时手指停在半空。风把灯吹歪，他伸手扶了一下。磨石上有一道凹槽，是这些年磨出来的。他把磨石推到你面前，自己站起来，拍了拍膝盖上的灰。「就这一遍。学不学，随你。」他把坯子放回石上，指节在剑身上敲了最后一下，灯芯爆了一声，光晃了晃。周砚把包袱往肩上提了提。`,
      opts: [
        {
          t: '学，敲到天亮（−1 年）',
          res: '你敲到天亮，指节肿了，耳朵里全是响。天亮时他来看了一眼，拿过坯子，照你说的裂处敲了一下，声音断得干脆。他说：成了。',
          fx: (s, e) => {
            spend(s, 1);
            addFavor(s, 'zhouyan', 14);
            gainMerit(s, 10);
            ensure(s).wu += 1;
            log(s, 'bond', '周砚下山前教你敲剑听裂，你学了一夜。', 'zhouyan');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '不学，让他自己留着',
          res: '你说这手你学不会。他把磨石收进布包里，没劝第二遍。临走时他把坯子留在石头上，说放着吧，谁爱敲谁敲。下山那条路他没回头。',
          fx: (s, e) => {
            addFavor(s, 'zhouyan', 6);
            gainMerit(s, 4);
            log(s, 'omen', '周砚教你敲剑听裂，你说学不会。', 'zhouyan');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '让他先听你的这柄',
          res: '你把剑递过去。他敲到第三下停住，说你这柄里头也有裂，位置在剑格往上两指。你问怎么办，他说磨不掉，只能换。他把磨石留下，下山了。',
          fx: (s, e) => {
            addFavor(s, 'zhouyan', 10);
            gainMerit(s, 6);
            log(s, 'deed', '周砚下山前，从你的剑里敲出一道裂。', 'zhouyan');
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],
};
