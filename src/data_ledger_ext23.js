/* ===== 因果账 · 扩展包 23（协作者内容区：C-23 守台老人 laozu 第二链「台前/问心/最后一问」）；lead 只做接线，勿动 data_ledger.js 里已有的链 =====
 *
 * 写法照搬 src/data_ledger_ext15.js / src/data_ledger_ext16.js 与 src/data_ledger.js：
 *   每条链 = 一张开头卡（LEDGER_OPENERS_EXT23）+ 两幕回响（LEDGER_RETURNS_EXT23[chain]）。
 * 开头卡（once/sig，3 选项，至少 1 个真实代价、1 个“不按期待来”、拒绝有代价、ledger:1 标在记账选项、ledgerAdd 记账）
 *   → 第一幕回响（3 选项，>=2 个 ledgerSettle + next，1 个可“再欠着/换还法”）
 *   → 第二幕回响（>=2 选项都 ledgerSettle 收束，不再 next）。
 * 数值：好感 +8~18 / -5~8；功德 +6~12；灵石 ±2~4；寿元上限 +1 极少；log kind 只用 deed/omen/bond/evil；第三参传 who。
 * 已由 src/life.js 合并进 LEDGER_OPENERS / LEDGER_RETURNS，写入即生效。
 * 自检：node --check src/data_ledger_ext23.js；node scripts/validate-content.mjs；node scripts/test-ledger.mjs；node scripts/sim-events.mjs 40。
 * 规范见 docs/handoff/TASKS_WAVE4.md 与 docs/COLLAB_BRIEF_FOR_ASSISTANT.md；新增链前先 grep chain 名/id。
 *
 * 本包链名 taimu（台木 → 一截雷击木的账 → 最后一问），人物键 who/addFavor/log 用正式 id `laozu`，账本 name 写「守台老人」。
 *   与第一链 taikeep（台上那盏灯 / 灯油 / 看两夜灯）错开：本链不写灯、不写油、不写替人守夜。
 *   与 laozu 心事线（纸上的名字 / 抄名 / 烧纸 / 压纸的小石头）错开：本链不写纸、不写名字、不烧纸。
 *   与 N-11 词条、a2e3_boots（台下石台上的七八双鞋）错开：本链不写鞋、不写等谁回来。
 *   本链只用：台边那截雷击木、短锯、麻袋、半袋铜钱、垫腰的一块木头。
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

export const LEDGER_OPENERS_EXT23 = [
  /* ---------- 守台老人：台脚那截雷击木 ---------- */
  {
    id: 'lg_taimu_open', once: true, sig: true,
    scenes: ['tribulation', 'map'],
    ageMin: 20, ageMax: 62,
    title: '台前',
    body: '台脚的雪化了一半，石面发黑，踩上去发黏。台沿底下那截雷击木半嵌在石缝里，皮早烧没了，剩下黑芯，断口一圈套一圈。那木头有一抱粗，两个人抬不动，只能一截一截锯。<details class="bio-fold"><summary style="min-height:0;padding:7px 10px">细看</summary><div class="bf-body">一个人蹲在台边，拿一把短锯锯它，锯一下，木屑落一层，落进敞着的麻袋口。袋里已经装了三截，断口都是新茬，白的，闻着有股焦味。守台老人坐在石墩上，两只手揣在袖子里，看着，没拦。背风那面墙根码着一排长短不齐的木头，都是这些年从台上捡回来的，最底下几块已经生了青苔。锯的人抬头冲你笑了一下，牙是黄的，说山下有人收这个，一截两块灵石，比他刨一年木头强，家里等着米下锅，他只锯这一回。老人这才开口，声音不高：台上落的雷，归台上。他抬脚把脚边一块石头踢开，石头底下压着半截木头，断口也是新的，比袋里那三截还早几天。他把那半截往你这边推了推，问：这算不算偷。锯声停了，那人还攥着锯，没敢动。风从台阶底下上来，吹得麻袋口一开一合。</div></details>',
    opts: [
      {
        t: '把锯按住，让他把木头抬回台上（−1 年）',
        ledger: 1,
        res: '锯停在你手里。他把麻袋倒空，三截木头滚在石面上。老人让你码到背风那面墙根。你扛了两趟，肩上压出一道黑印，夜里洗澡才觉得疼。',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'laozu', 12);
          gainMerit(s, 6);
          log(s, 'deed', '台脚有人锯雷击木，你把锯按住，让他把木头抬回了台上。', 'laozu');
          ledgerAdd(s, {
            id: 'lg_taimu_laozu', chain: 'taimu', kind: 'pact', who: 'laozu', name: '守台老人',
            amount: 1, due: y(s) + 7, scene: 'tribulation',
            note: '你替守台老人拦下了锯雷击木的人，把木头码回了台上',
          });
        },
      },
      {
        t: '数四块灵石给他，木头留下（−4 灵石）',
        ledger: 1,
        cond: (s) => (ensure(s).lingshi || 0) >= 4,
        res: '你把四块灵石摊在手心。他捏起来，一块一块数过，把麻袋推过来，锯没拿就走了。老人看了一眼那把锯，没捡，说：下回他还来。',
        fx: (s) => {
          spendLingshi(s, 4);
          addFavor(s, 'laozu', 9);
          gainMerit(s, 4);
          log(s, 'deed', '台脚那三截雷击木，你按价买下，留在台上。', 'laozu');
          ledgerAdd(s, {
            id: 'lg_taimu_laozu', chain: 'taimu', kind: 'favor', who: 'laozu', name: '守台老人',
            amount: 1, due: y(s) + 7, scene: 'tribulation',
            note: '你花四块灵石买下三截雷击木，留在了台上',
          });
        },
      },
      {
        t: '说不算偷，让他锯完',
        res: '你没接话。锯声又响起来，一下比一下慢。老人把踢开的石头挪回去，压住那半截木头，起身下了台阶。那天他没再上来。',
        fx: (s) => {
          addFavor(s, 'laozu', -6);
          log(s, 'omen', '台脚的雷击木，你看着人锯，没拦。', 'laozu');
        },
      },
    ],
  },
];

/* =============================== 回响 =============================== */

export const LEDGER_RETURNS_EXT23 = {
  /* ---------- 守台老人：那袋铜钱 → 他自己要锯一块 ---------- */
  taimu: [
    {
      title: '问心',
      body: (s, e) => `入冬前一天，台脚来了个半大孩子，十三四岁，棉袄短了一截，手腕露在外面，冻得发红。他怀里抱着一只布袋，袋口用麻绳扎了两道，放在石墩上，铜钱在里面响了一声。他说他爹是山下做梁的木匠，去年冬天起不来炕，咳了半宿，让他把钱送来，说欠台上的木头。孩子说他爹让他天亮前赶回去，家里还有半筐炭没卖。他把布袋往上托了托，袋底在石墩上磨出一声响。老人问他吃过饭没有，孩子点头，又摇头。你看见孩子指甲缝里全是黑泥，跟他爹做木匠的手一个样。守台老人把手从袖子里拿出来，指节上有个裂口，结着痂。他摸了摸袋子，没解绳，抬眼看你：你收，还是不收。孩子把手缩回袖子里，两只手互相攥着，站在风里等，过一会儿换一只手攥。远处有人在试雷，闷闷地响了一声，脚底下的石头跟着颤了颤。台上没有风，台沿底下却一直有声音，像有人在很远的地方拉锯。老人没催，把那袋钱往你这边挪了半寸，袋底的铜钱又响了一下。老人的手还按在布袋上，孩子低下头，鞋尖在石墩边蹭了蹭。铜钱又响了一声。`,
      opts: [
        {
          t: '收下，当面数清',
          res: '你解开绳，铜钱倒在石面上，二十三个，两个是缺角的。老人让你数第二遍，你数完，他点头：记他爹名下。孩子鞠了一躬，跑下台阶。',
          fx: (s, e) => {
            addFavor(s, 'laozu', 10);
            gainMerit(s, 6);
            log(s, 'deed', '那袋铜钱你当面数清，守台老人让记在那孩子爹名下。', 'laozu');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 8, note: '台上那截雷击木的账，记在那孩子爹名下', stage: 1 });
          },
        },
        {
          t: '把钱推回去，从台边挑一截给他（−1 年）',
          res: '你把袋子推回去，从墙根挑了一截没烧透的，让他扛走。孩子不肯，说爹交代过。老人说：拿回去，给你爹垫腰。孩子抱着木头走得很慢。',
          fx: (s, e) => {
            spend(s, 1);
            addFavor(s, 'laozu', 12);
            gainMerit(s, 8);
            log(s, 'bond', '你把那袋铜钱推回去，挑了一截雷击木，让那孩子扛回家。', 'laozu');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 8, note: '你退回了那袋铜钱，让那孩子扛走一截雷击木', stage: 1 });
          },
        },
        {
          t: '说让他爹自己来一趟',
          res: '孩子把袋子重新扎好，抱在怀里，走到台阶口回头看了一眼。老人没留他。开春你再来，石墩上搁着那只袋子，绳结还是两道。',
          fx: (s, e) => {
            addFavor(s, 'laozu', -4);
            e.due = y(s) + 5;
            e.shown = -99;
            log(s, 'omen', '那袋铜钱，你让那孩子抱回去，等他爹自己来。', 'laozu');
          },
        },
      ],
    },
    {
      title: '最后一问',
      body: (s, e) => `又过了些年。老人靠着石墩坐，背驼下去，膝盖上横着一把短锯，锯条锈了一半，锯齿缺了两个，锯柄上还缠着布。不知道是谁留下的，他也没说过。台边那截雷击木只剩一个齐整的断口，断面被风吹得发灰，摸上去还是凉的。台脚的石缝里还嵌着当年没锯断的那半截，锯口已经让雨冲圆了。背风墙根那排木头又高了些，最上面几块压着石头，怕被风掀下去。他咳了两声，咳完歇了一会儿才接上话，说想锯一块下来，垫在腰后，夜里靠着不那么硌。说着把锯往你这边推了推，手停在锯柄上没松。台脚那块石墩被他坐出一个浅窝，窝里积着细灰。风从台阶底下上来，把他袖口吹得贴在胳膊上，胳膊细得能看见骨头的形状。台上没有人，也没有雷。这些年再没来过锯木头的人，也没人问过他那句话。他把锯柄上缠的布又紧了紧，布条已经看不出原来的颜色。他抬眼看你，问的还是当年那句：这算不算偷。他把短锯往怀里收了收，背靠着石墩坐直了些，风把台脚的灰吹起来。老人咳了一声。`,
      opts: [
        {
          t: '接过锯，替他锯下来（−1 年）',
          res: '你锯了半个时辰，锯条发热，木屑落在他的膝头。他把那块木头翻过来看了看断面，塞到腰后，靠着石墩闭上眼。那天他睡得很久。',
          fx: (s, e) => {
            spend(s, 1);
            addFavor(s, 'laozu', 14);
            gainMerit(s, 8);
            log(s, 'bond', '你替守台老人锯下一块雷击木，垫在他腰后。', 'laozu');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '把锯递回他手里，让他自己锯',
          res: '他把锯接过去，锯得很慢，中途停了三回。你在旁边扶着木头，手心能觉出锯条的抖。锯完他把木头抱在怀里，说：这块是我自己的。',
          fx: (s, e) => {
            ensure(s).wu += 1;
            addFavor(s, 'laozu', 10);
            gainMerit(s, 6);
            log(s, 'bond', '台上那块雷击木，守台老人自己锯了下来。', 'laozu');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '说算，按住锯不让他动',
          res: '他把锯松开，放回膝盖上，说：那就当我没问。那天他一直坐着，没再提木头。你下台阶时回头，他还靠着石墩，锯横在腿上。',
          fx: (s, e) => {
            addFavor(s, 'laozu', -5);
            gainMerit(s, 4);
            log(s, 'omen', '守台老人要锯一块雷击木垫腰，你说算偷，按住了锯。', 'laozu');
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],
};
