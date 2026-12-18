/* ===== 因果账 · 扩展包 27（W7-E5：核心 12 人弧线，每人 3 幕 = 初遇/共事/了结）=====
 *
 * 写法照搬 src/data_ledger.js / data_ledger_ext25.js：
 *   每条链 = 一张开头卡（LEDGER_OPENERS_EXT27）+ 两幕回响（LEDGER_RETURNS_EXT27[chain]）。
 * 12 条链共 36 张卡（12 张初遇 + 12 张共事 + 12 张了结）；另 12 张「名场面」在 data_events_ext16.js。
 * 对位 B3 的核心 12 人：沈三 / 青梧 / 白棠 / 小满 / 裴七 / 周砚 / 赵阈 / 绛衣 / 守剑婢 / 老执事 / 宗主 / 姜蘅（阿蘅）。
 * 姜蘅沿用既有 herb_keeper（不新增人物词条）；周砚沿用既有 RIVAL_ID。
 * 只用既有字段与既有账本 kind/who/name；不新增人物、物品、修为来源；不占 B2 的 w7-e1..e30。
 * 与 E1（a2e15_*）和 E4（data_ledger_ext26.js）桥段错开：
 *   E1 不用名册墨迹/粥/钟绳/布鞋/铜钱/玉扣/剑脊字/拓纸/剑鞘信/指印/换剑/剑鸣/断口/井/崖药/灯笼/干粮/水影/笛/雷/香/指骨/水洼/竹帚/锈剑/没烧完的纸/碗底钱/空白页；
 *   E4 不用嫁接口/剪口/分株/风箱/淬火桶/旧伞/值夜签/名帖/镖旗/画像/木匣/朱砂/漏雨/炉灰/竹席/晒书/乌木尺/月例红纸包。
 * 本包桥段：石栏麻绳 / 溪石青苔木桥 / 檐下石锁 / 药碾木柄 / 扁担裂口 / 剑柄缠绳 /
 *           铜镇纸缺角 / 豁口碗铜锔 / 桐油擦剑 / 书箱樟木片 / 主殿侧门门轴 / 引水竹管。
 * 自检：node --check src/data_ledger_ext27.js；node scripts/validate-content.mjs；node scripts/check-chain.mjs。
 */
import {
  ensure, ledgerAdd, ledgerSettle, addLingshi, spendLingshi, addItem, gainMerit, log, addFavor,
} from './life.js';

const y = (s) => ensure(s).year;
const next = (s, e, patch) => ledgerAdd(s, {
  id: `lg_${e.chain}_${e.who || 'x'}_${(patch.stage || 1) + 1}`,
  chain: e.chain,
  kind: patch.kind || 'favor',
  who: e.who,
  name: e.name,
  amount: patch.amount || 1,
  due: y(s) + (patch.years != null ? patch.years : 1),
  scene: patch.scene || 'any',
  note: patch.note,
  stage: patch.stage || 1,
  branch: patch.branch !== undefined ? patch.branch : e.branch,
});

/* =============================== 开头（初遇） =============================== */

export const LEDGER_OPENERS_EXT27 = [
  /* ---------- 沈三：广场石栏上的麻绳 ---------- */
  {
    id: 'lg_e5shen_open', once: true, sig: true,
    scenes: ['any'],
    ageMin: 18, ageMax: 55,
    title: '栏外那根麻绳',
    body: '广场西边的石栏松了半截，一推就晃。沈三蹲在栏外，嘴里咬着一根麻绳，绳头垂在湿泥里。他腾出一只手冲你抬下巴：「扶住上头，别让它倒。」石栏脚底被雨水泡软，缝里塞着去年的枯叶，旁边搁着半块青砖和一把豁口剪子。他说麻绳是从伙房讨来的，不要钱，撑不了几天；山下杂货铺的棕绳三文一尺，要换得买三尺。栏外的石板路刚扫过，风把枯叶又吹回栏脚。',
    opts: [
      {
        t: '蹲下替他扶住石栏',
        ledger: 1,
        res: '你两手扶住栏板，沈三把麻绳从栏脚绕了三道，结打在里侧。他站起来推了推，石栏只晃了半指。',
        fx: (s) => {
          addFavor(s, 'shen', 10);
          gainMerit(s, 6);
          log(s, 'bond', '你在广场扶住松动的石栏，沈三拿麻绳绕了三道。', 'shen');
          ledgerAdd(s, {
            id: 'lg_e5shen_shen', chain: 'e5shen', kind: 'pact', who: 'shen', name: '沈三',
            amount: 1, due: y(s) + 1, scene: 'any',
            note: '你替沈三扶住石栏，麻绳在栏脚绕了三道',
          });
        },
      },
      {
        t: '去杂铺买三尺棕绳（灵石 −1）',
        ledger: 1,
        cond: (s) => (ensure(s).lingshi || 0) >= 1,
        res: '你下山买回三尺棕绳，摊主收了 1 块灵石，余下几文攥在手里。沈三把棕绳抖开，说这才像回事。',
        fx: (s) => {
          spendLingshi(s, 1);
          addFavor(s, 'shen', 8);
          log(s, 'deed', '你下山买回三尺棕绳，沈三拿它换了栏脚那根烂麻绳。', 'shen');
          ledgerAdd(s, {
            id: 'lg_e5shen_shen', chain: 'e5shen', kind: 'favor', who: 'shen', name: '沈三',
            amount: 1, due: y(s) + 1, scene: 'any',
            note: '你买回三尺棕绳，替沈三换了栏脚的麻绳',
          });
        },
      },
      {
        t: '说石栏归执事房管',
        res: '你把枯叶踢到一边，说石栏归执事房管。沈三把麻绳从嘴里取下来，绕在手腕上，自己拿膝盖顶住栏板。',
        fx: (s) => {
          addFavor(s, 'shen', -4);
          log(s, 'omen', '沈三在广场修石栏，你说石栏归执事房管。', 'shen');
        },
      },
    ],
  },

  /* ---------- 青梧：溪边石阶上的青苔 ---------- */
  {
    id: 'lg_e5qingwu_open', once: true, sig: true,
    scenes: ['any'],
    ageMin: 18, ageMax: 55,
    title: '溪石上的青苔',
    body: '溪边石阶长了一层青苔，踩上去发滑。青梧蹲在下一级，拿一片断竹刮石面，竹片短了半截，用麻绳缠在手腕上接着刮。她脚边放着半篮湿草，篮底垫着荷叶。她抬头看你：「上面那两级我够不着。你帮我刮完，我分你半把止血草。」石阶缝里渗着水，下游的木桥板被昨夜的雨冲歪了一角，桥桩上缠着旧藤。她把断竹递过来，竹口还沾着青苔。',
    opts: [
      {
        t: '蹲下把两级石阶刮净',
        ledger: 1,
        res: '你拿断竹刮了半个时辰，青苔顺着水淌到下游。青梧把篮里的止血草分出一半，用荷叶包好塞给你。',
        fx: (s) => {
          addFavor(s, 'qingwu', 10);
          gainMerit(s, 6);
          addItem(s, 'herb', 1);
          log(s, 'bond', '你替青梧刮净溪边两级石阶的青苔，她分了半把止血草。', 'qingwu');
          ledgerAdd(s, {
            id: 'lg_e5qingwu_qingwu', chain: 'e5qingwu', kind: 'favor', who: 'qingwu', name: '青梧',
            amount: 1, due: y(s) + 1, scene: 'any',
            note: '你替青梧刮净溪边石阶的青苔，她分了半把止血草',
          });
        },
      },
      {
        t: '先去把歪掉的桥板扶正',
        ledger: 1,
        res: '你踩进浅水，把歪掉的桥板推回桥桩。青梧在岸上压住那头的藤，桥板落回原处，溅起的水打湿了她的裙角。',
        fx: (s) => {
          addFavor(s, 'qingwu', 8);
          gainMerit(s, 4);
          log(s, 'deed', '你替青梧把溪边歪掉的桥板扶回桥桩，裙角溅了水。', 'qingwu');
          ledgerAdd(s, {
            id: 'lg_e5qingwu_qingwu', chain: 'e5qingwu', kind: 'favor', who: 'qingwu', name: '青梧',
            amount: 1, due: y(s) + 1, scene: 'any',
            note: '你替青梧把溪边歪掉的桥板扶回桥桩',
          });
        },
      },
      {
        t: '说青苔踩几次就没了',
        res: '你说青苔踩几次就没了。青梧把断竹收回去，继续刮下一级，手腕上的麻绳磨得发毛。',
        fx: (s) => {
          addFavor(s, 'qingwu', -4);
          log(s, 'omen', '青梧在溪边刮青苔，你说青苔踩几次就没了。', 'qingwu');
        },
      },
    ],
  },

  /* ---------- 白棠：檐下那一对石锁 ---------- */
  {
    id: 'lg_e5baitang_open', once: true, sig: true,
    scenes: ['any'],
    ageMin: 18, ageMax: 55,
    title: '檐下一对石锁',
    body: '广场东檐下摆着一对石锁，左边那只底沿裂了一道口，拎起来有石屑往下掉。白棠单手提着右边那只，提了三下又放回去。她擦了把额角的汗，拿脚尖点了点裂口那只：「铁匠铺打个铁箍要两块灵石。你帮我跑一趟，还是搭把手把它挪到背风处？」石锁旁边搁着一只缺口茶碗，碗底沉着半口凉茶。檐角的雨水滴在石锁上，把裂缝里的灰冲出一道细线。',
    opts: [
      {
        t: '帮她搬石锁去背风处',
        ledger: 1,
        res: '你抬一头，她抬一头，把两只石锁挪到檐柱后头。裂口那只落在地上时又掉了一块石屑，白棠拿脚踩住。',
        fx: (s) => {
          addFavor(s, 'baitang', 10);
          gainMerit(s, 6);
          log(s, 'bond', '你帮白棠把檐下两只石锁搬到背风处，裂口那只掉了石屑。', 'baitang');
          ledgerAdd(s, {
            id: 'lg_e5baitang_baitang', chain: 'e5baitang', kind: 'pact', who: 'baitang', name: '白棠',
            amount: 1, due: y(s) + 1, scene: 'any',
            note: '你帮白棠把檐下两只石锁搬到背风处',
          });
        },
      },
      {
        t: '去铁匠铺订铁箍（灵石 −2）',
        ledger: 1,
        cond: (s) => (ensure(s).lingshi || 0) >= 2,
        res: '你下山订了铁箍，铁匠收了 2 块灵石，说三天后来取。白棠听完，把石锁拎起来又放回去，这回没掉石屑。',
        fx: (s) => {
          spendLingshi(s, 2);
          addFavor(s, 'baitang', 8);
          log(s, 'deed', '你去铁匠铺订了铁箍，花了 2 块灵石，白棠把裂口石锁挪回了檐下。', 'baitang');
          ledgerAdd(s, {
            id: 'lg_e5baitang_baitang', chain: 'e5baitang', kind: 'favor', who: 'baitang', name: '白棠',
            amount: 1, due: y(s) + 1, scene: 'any',
            note: '你花 2 块灵石替白棠订了石锁铁箍',
          });
        },
      },
      {
        t: '说裂口石锁该扔了',
        res: '你说裂口石锁该扔了。白棠把茶碗端起来喝了一口，拿袖子抹了抹碗沿，把石锁拎回了檐下。',
        fx: (s) => {
          addFavor(s, 'baitang', -4);
          log(s, 'omen', '白棠让你看檐下的石锁，你说裂口那只该扔了。', 'baitang');
        },
      },
    ],
  },

  /* ---------- 小满：药碾子的木柄 ---------- */
  {
    id: 'lg_e5xiao_open', once: true, sig: true,
    scenes: ['any'],
    ageMin: 18, ageMax: 50,
    title: '药碾子的木柄',
    body: '丹房角落的药碾子转了半圈就卡住，木柄从榫眼里脱出来，裂成两半。小满蹲在地上，拿一根麻线把两半木柄捆在一起，碾轮还是打滑。她抬头看你，鼻尖上沾着药粉：「山下木匠换一根柄要五文钱。你帮我按住碾盘，我先把这炉药碾完。」药碾槽里还剩一把干了的药渣，旁边搁着半碗清水。灶上的火低着，药味呛得人喉咙发干。',
    opts: [
      {
        t: '按住碾盘帮她把药碾完',
        ledger: 1,
        res: '你按住碾盘，小满攥着捆麻线的木柄推了半个时辰，手心磨红了一片。药碾成了细粉，她把木柄搁在窗台上。',
        fx: (s) => {
          addFavor(s, 'xiao', 10);
          gainMerit(s, 6);
          log(s, 'bond', '你帮小满按住药碾盘，她用麻线捆着的木柄碾完了一炉药。', 'xiao');
          ledgerAdd(s, {
            id: 'lg_e5xiao_xiao', chain: 'e5xiao', kind: 'pact', who: 'xiao', name: '小满',
            amount: 1, due: y(s) + 1, scene: 'any',
            note: '你帮小满按住药碾盘，她用麻线捆着的木柄碾完了一炉药',
          });
        },
      },
      {
        t: '拿五文钱去找木匠（灵石 −1）',
        ledger: 1,
        cond: (s) => (ensure(s).lingshi || 0) >= 1,
        res: '你下山找木匠，花 1 块灵石换回一根新木柄。小满把新柄在袖子上擦了擦，往榫眼里塞，正好卡住。',
        fx: (s) => {
          spendLingshi(s, 1);
          addFavor(s, 'xiao', 8);
          log(s, 'deed', '你花 1 块灵石找木匠换了根药碾木柄，小满装上正合适。', 'xiao');
          ledgerAdd(s, {
            id: 'lg_e5xiao_xiao', chain: 'e5xiao', kind: 'favor', who: 'xiao', name: '小满',
            amount: 1, due: y(s) + 1, scene: 'any',
            note: '你花 1 块灵石替小满换了根药碾木柄',
          });
        },
      },
      {
        t: '说木柄烫烫还能用',
        res: '你说拿热灰烫烫榫眼还能用。小满把手缩回袖里，把麻线又绕了一圈，碾轮还是卡着。',
        fx: (s) => {
          addFavor(s, 'xiao', -4);
          log(s, 'omen', '小满的药碾子木柄裂了，你说烫烫还能用。', 'xiao');
        },
      },
    ],
  },

  /* ---------- 裴七：扁担中间那道口 ---------- */
  {
    id: 'lg_e5peiqi_open', once: true, sig: true,
    scenes: ['any'],
    ageMin: 18, ageMax: 55,
    title: '扁担中间那道口',
    body: '裴七把扁担横在石阶上，中间裂了一道口，麻绳缠了两道还是吃不住劲。他刚从山下挑回两筐柴，柴枝撒了一地，裤脚全是泥。他拿手指弹了弹裂口：「铁箍得两块灵石，铺子里还不肯单卖。你替我看一会儿担子，我去杂货铺问问有没有旧箍。」山道上还有半捆没扎紧的柴，绳头拖在土里。裴七的草鞋破了口，脚趾在鞋里动了动。',
    opts: [
      {
        t: '帮他拿麻绳把担子勒紧',
        ledger: 1,
        res: '你拿麻绳在裂口两边各缠了六道，勒进木头里。裴七试着挑了一下，柴枝没再往下掉，他咧嘴笑了。',
        fx: (s) => {
          addFavor(s, 'peiqi', 10);
          gainMerit(s, 6);
          log(s, 'bond', '你用麻绳替裴七把裂了口的扁担勒紧，柴枝没再掉。', 'peiqi');
          ledgerAdd(s, {
            id: 'lg_e5peiqi_peiqi', chain: 'e5peiqi', kind: 'pact', who: 'peiqi', name: '裴七',
            amount: 1, due: y(s) + 1, scene: 'any',
            note: '你用麻绳替裴七把裂了口的扁担勒紧',
          });
        },
      },
      {
        t: '拿两块灵石买旧铁箍（灵石 −2）',
        ledger: 1,
        cond: (s) => (ensure(s).lingshi || 0) >= 2,
        res: '你从杂货铺买回一只旧铁箍，花了 2 块灵石，箍上还有锈。裴七把它敲进裂口，拿石头砸了三下。',
        fx: (s) => {
          spendLingshi(s, 2);
          addFavor(s, 'peiqi', 8);
          log(s, 'deed', '你花 2 块灵石买回一只旧铁箍，裴七把它敲进了扁担裂口。', 'peiqi');
          ledgerAdd(s, {
            id: 'lg_e5peiqi_peiqi', chain: 'e5peiqi', kind: 'favor', who: 'peiqi', name: '裴七',
            amount: 1, due: y(s) + 1, scene: 'any',
            note: '你花 2 块灵石买回旧铁箍，箍在裴七的扁担上',
          });
        },
      },
      {
        t: '说柴先放下，扁担明天再修',
        res: '你说柴先放下。裴七把扁担往肩上一搁，裂口压得麻绳吱了一声，他还是把两筐柴挑了起来。',
        fx: (s) => {
          addFavor(s, 'peiqi', -4);
          log(s, 'omen', '裴七的扁担裂了，你说柴先放下。', 'peiqi');
        },
      },
    ],
  },

  /* ---------- 周砚：剑柄上的旧缠绳 ---------- */
  {
    id: 'lg_e5zhouyan_open', once: true, sig: true,
    scenes: ['any'],
    ageMin: 18, ageMax: 45,
    title: '剑柄上的旧绳',
    body: '剑冢风口，周砚坐在石阶上拆剑柄的缠绳。旧绳磨得发黑，拆到一半断成两截，露出底下发亮的木柄。他手里捏着一卷蜡绳，摊主说两文钱一卷，他一早下山买回来的。他没抬头，把断绳往石缝里塞了塞：「你替我按住剑格，别让剑在石头上磕出声。」风口的三排剑插在土里，剑柄朝上，风把剑穗吹得贴住石面。石阶边搁着半块冷饼。',
    opts: [
      {
        t: '蹲下替他按住剑格',
        ledger: 1,
        res: '你按住剑格，周砚把蜡绳一圈压一圈缠完，绳尾用火折子烫平。他握了握柄，说比先前顺手。',
        fx: (s) => {
          addFavor(s, 'zhouyan', 10);
          gainMerit(s, 6);
          log(s, 'bond', '你替周砚按住剑格，他把旧缠绳换成了蜡绳。', 'zhouyan');
          ledgerAdd(s, {
            id: 'lg_e5zhouyan_zhouyan', chain: 'e5zhouyan', kind: 'pact', who: 'zhouyan', name: '周砚',
            amount: 1, due: y(s) + 1, scene: 'any',
            note: '你替周砚按住剑格，他把旧缠绳换成了蜡绳',
          });
        },
      },
      {
        t: '把断绳拿去石缝里烧掉',
        ledger: 1,
        res: '你把两截旧绳拾到石阶底下烧了，烟被风一口吹散。周砚看了一眼，把蜡绳头递给你，说旧的不留了。',
        fx: (s) => {
          addFavor(s, 'zhouyan', 8);
          gainMerit(s, 4);
          log(s, 'deed', '你把周砚剑柄上的旧缠绳烧在石阶底下，他换了蜡绳。', 'zhouyan');
          ledgerAdd(s, {
            id: 'lg_e5zhouyan_zhouyan', chain: 'e5zhouyan', kind: 'favor', who: 'zhouyan', name: '周砚',
            amount: 1, due: y(s) + 1, scene: 'any',
            note: '你把周砚剑柄上的旧缠绳烧了，他把蜡绳缠了上去',
          });
        },
      },
      {
        t: '说旧绳还能凑合',
        res: '你说旧绳还能凑合。周砚把断成两截的绳捏在手里，没再接，剑横在膝上，风从鞘口钻进去。',
        fx: (s) => {
          addFavor(s, 'zhouyan', -4);
          log(s, 'omen', '周砚要换剑柄缠绳，你说旧绳还能凑合。', 'zhouyan');
        },
      },
    ],
  },

  /* ---------- 赵阈：缺角的铜镇纸 ---------- */
  {
    id: 'lg_e5zhao_open', once: true, sig: true,
    scenes: ['any'],
    ageMin: 18, ageMax: 32,
    title: '缺角的铜镇纸',
    body: '藏经阁最里那张桌子，赵阈抄经时压纸的铜镇纸缺了一角，纸角总被风掀起来。他拿一块断砖压住缺处，砖灰落在纸上，他用指头一点一点抹掉。桌角搁着半锭干墨和一只缺口砚台。他抬头看你，声音很低：「铜匠铺补这个角要两块灵石，要等三天。你帮我压着纸，我先把这一页抄完。」窗缝里进来的风把灯芯吹得歪了一下。',
    opts: [
      {
        t: '伸手替他压住纸角',
        ledger: 1,
        res: '你按住纸角，赵阈把这一页抄完，字行比前一页齐。他搁下笔，把断砖挪开，铜镇纸的缺角露在纸上。',
        fx: (s) => {
          addFavor(s, 'zhao', 10);
          gainMerit(s, 6);
          log(s, 'bond', '你替赵阈按住被风掀起的纸角，他把那页经抄完了。', 'zhao');
          ledgerAdd(s, {
            id: 'lg_e5zhao_zhao', chain: 'e5zhao', kind: 'pact', who: 'zhao', name: '赵阈',
            amount: 1, due: y(s) + 1, scene: 'any',
            note: '你替赵阈按住纸角，他把那页经抄完了',
          });
        },
      },
      {
        t: '拿两块灵石去铜匠铺补角（灵石 −2）',
        ledger: 1,
        cond: (s) => (ensure(s).lingshi || 0) >= 2,
        res: '你把铜镇纸送到铜匠铺，交了 2 块灵石。三天后取回来，缺角补上了，颜色比原来的浅一点。',
        fx: (s) => {
          spendLingshi(s, 2);
          addFavor(s, 'zhao', 8);
          log(s, 'deed', '你花 2 块灵石托铜匠铺补上赵阈那块铜镇纸的缺角。', 'zhao');
          ledgerAdd(s, {
            id: 'lg_e5zhao_zhao', chain: 'e5zhao', kind: 'favor', who: 'zhao', name: '赵阈',
            amount: 1, due: y(s) + 1, scene: 'any',
            note: '你花 2 块灵石托铜匠铺补上铜镇纸的缺角',
          });
        },
      },
      {
        t: '说断砖压着也一样',
        res: '你说断砖压着也一样。赵阈把砖往纸角推了推，砖灰又落下来一些，他低头接着抄。',
        fx: (s) => {
          addFavor(s, 'zhao', -4);
          log(s, 'omen', '赵阈的铜镇纸缺了角，你说断砖压着也一样。', 'zhao');
        },
      },
    ],
  },

  /* ---------- 绛衣：门边那只豁口碗 ---------- */
  {
    id: 'lg_e5jiangyi_open', once: true, sig: true,
    scenes: ['any'],
    ageMin: 20, ageMax: 55,
    title: '门边的豁口碗',
    body: '绛衣靠在门边，手里捧着一只粗瓷碗，碗沿豁了一道口，碗底沉着半碗凉水。她把碗往你面前偏了偏：「灶房的新碗要三文钱一只，这只我用了六年。」门闩落着，门缝里透进来一线天光，照见碗沿的裂纹。脚边搁着一只布包，包口露出半截旧银簪。远处灶房传来敲勺的声，水缸边排着一溜待洗的碗。',
    opts: [
      {
        t: '拿她的碗去灶房换热水',
        ledger: 1,
        res: '你端着豁口碗去灶房，伙计舀了半勺热水，又添了些凉的。碗端回来时，绛衣用指腹试了试碗沿的温度。',
        fx: (s) => {
          addFavor(s, 'jiangyi', 10);
          gainMerit(s, 6);
          log(s, 'bond', '你拿绛衣的豁口碗去灶房换了半碗热水。', 'jiangyi');
          ledgerAdd(s, {
            id: 'lg_e5jiangyi_jiangyi', chain: 'e5jiangyi', kind: 'favor', who: 'jiangyi', name: '绛衣',
            amount: 1, due: y(s) + 1, scene: 'any',
            note: '你拿绛衣的豁口碗去灶房换了半碗热水',
          });
        },
      },
      {
        t: '拿三文钱给她换只新碗',
        ledger: 1,
        res: '你从山下杂货铺带回一只新粗瓷碗，三文钱，碗沿圆整。绛衣接过去，翻过来看了看碗底，没说换不换。',
        fx: (s) => {
          addFavor(s, 'jiangyi', 8);
          gainMerit(s, 4);
          log(s, 'deed', '你花三文钱买了只新粗瓷碗，放在绛衣手边。', 'jiangyi');
          ledgerAdd(s, {
            id: 'lg_e5jiangyi_jiangyi', chain: 'e5jiangyi', kind: 'favor', who: 'jiangyi', name: '绛衣',
            amount: 1, due: y(s) + 1, scene: 'any',
            note: '你花三文钱买了只新碗给绛衣',
          });
        },
      },
      {
        t: '说豁口碗该锔一锔',
        res: '你说豁口碗该锔一锔。绛衣把碗收进袖里，碗底的水晃出来一点，落在门槛上。',
        fx: (s) => {
          addFavor(s, 'jiangyi', -4);
          log(s, 'omen', '绛衣捧着一只豁口碗，你说该锔一锔。', 'jiangyi');
        },
      },
    ],
  },

  /* ---------- 守剑婢：风口那半碗桐油 ---------- */
  {
    id: 'lg_e5swordmaid_open', once: true, sig: true,
    scenes: ['any'],
    ageMin: 18, ageMax: 55,
    title: '半碗桐油',
    body: '剑冢风口，守剑婢把一只粗碗搁在石头上，碗底只剩半指深的桐油。她拿一块旧布蘸油，从剑格往剑尖擦，擦到第三柄时布条已经黑透。她直起腰，把碗往你这边推了推：「山下油铺三文一两。你下山打半斤，我在这儿擦完剩下三排。」风口的三排剑插在土里，剑身蒙着一层夜露，石缝里有碎布和断剑穗。她脚边放着只空水壶。',
    opts: [
      {
        t: '蹲下帮她擦完三排剑',
        ledger: 1,
        res: '你拿旧布蘸油，跟她一人擦一边。擦到日头偏西，三排剑身映出石阶的影，碗底也见了底。',
        fx: (s) => {
          addFavor(s, 'swordmaid', 10);
          gainMerit(s, 6);
          log(s, 'bond', '你在剑冢风口帮守剑婢擦完三排剑，碗底桐油见了底。', 'swordmaid');
          ledgerAdd(s, {
            id: 'lg_e5swordmaid_swordmaid', chain: 'e5swordmaid', kind: 'pact', who: 'swordmaid', name: '守剑婢',
            amount: 1, due: y(s) + 1, scene: 'any',
            note: '你在剑冢风口帮守剑婢擦完三排剑',
          });
        },
      },
      {
        t: '下山去买半斤桐油（灵石 −1）',
        ledger: 1,
        cond: (s) => (ensure(s).lingshi || 0) >= 1,
        res: '你下山打回半斤桐油，油铺收了 1 块灵石，壶口拿木塞堵着。守剑婢接过油壶，往碗里倒了半碗。',
        fx: (s) => {
          spendLingshi(s, 1);
          addFavor(s, 'swordmaid', 8);
          log(s, 'deed', '你花 1 块灵石下山打了半斤桐油，守剑婢倒进擦剑的粗碗。', 'swordmaid');
          ledgerAdd(s, {
            id: 'lg_e5swordmaid_swordmaid', chain: 'e5swordmaid', kind: 'favor', who: 'swordmaid', name: '守剑婢',
            amount: 1, due: y(s) + 1, scene: 'any',
            note: '你花 1 块灵石给守剑婢打了半斤桐油',
          });
        },
      },
      {
        t: '说露水擦擦就干了',
        res: '你说露水擦擦就干了。守剑婢没抬头，把黑透的布条翻了个面，接着擦下一柄。',
        fx: (s) => {
          addFavor(s, 'swordmaid', -4);
          log(s, 'omen', '守剑婢的桐油见了底，你说露水擦擦就干了。', 'swordmaid');
        },
      },
    ],
  },

  /* ---------- 老执事：书箱缝里的樟木片 ---------- */
  {
    id: 'lg_e5libclerk_open', once: true, sig: true,
    scenes: ['any'],
    ageMin: 20, ageMax: 60,
    title: '书箱缝里的樟木',
    body: '藏经阁最里头那排架子，老执事正往书箱缝里塞樟木片。木片薄得能透光，他一共削了二十七片，搁在旧报纸上，有几片已经卷了边。他抬手让你扶住箱盖：「这箱里的书怕潮。樟木片受潮就得换，后山樟树底下有倒枝，你替我捡一捆回来，别砍活的。」箱角压着半块旧墨，报纸上散着木屑，窗外的雨气顺着门缝往阁里钻。',
    opts: [
      {
        t: '帮他把二十七片樟木塞完',
        ledger: 1,
        res: '你扶着箱盖，老执事一片一片往缝里塞，塞到最后一箱时，指头被木刺扎了一下，他往衣襟上蹭了蹭。',
        fx: (s) => {
          addFavor(s, 'lib_clerk', 10);
          gainMerit(s, 6);
          log(s, 'bond', '你帮老执事把二十七片樟木塞进藏经阁的书箱缝。', 'lib_clerk');
          ledgerAdd(s, {
            id: 'lg_e5libclerk_lib_clerk', chain: 'e5libclerk', kind: 'pact', who: 'lib_clerk', name: '老执事',
            amount: 1, due: y(s) + 1, scene: 'any',
            note: '你帮老执事把二十七片樟木塞进书箱缝',
          });
        },
      },
      {
        t: '去后山捡一捆樟木倒枝',
        ledger: 1,
        res: '你在后山樟树底下捡了一捆倒枝，枝上还带着潮气。老执事拿锯子把枝子锯成薄片，锯末落在旧报纸上。',
        fx: (s) => {
          addFavor(s, 'lib_clerk', 8);
          gainMerit(s, 4);
          log(s, 'deed', '你去后山捡回一捆樟木倒枝，老执事把它锯成塞书箱的薄片。', 'lib_clerk');
          ledgerAdd(s, {
            id: 'lg_e5libclerk_lib_clerk', chain: 'e5libclerk', kind: 'favor', who: 'lib_clerk', name: '老执事',
            amount: 1, due: y(s) + 1, scene: 'any',
            note: '你去后山捡回一捆樟木倒枝，老执事锯成了薄片',
          });
        },
      },
      {
        t: '说书箱里塞樟木太麻烦',
        res: '你说塞樟木太麻烦。老执事把卷了边的木片挑出来，搁回报纸上，没再叫你扶箱盖。',
        fx: (s) => {
          addFavor(s, 'lib_clerk', -4);
          log(s, 'omen', '老执事往书箱缝里塞樟木，你说太麻烦。', 'lib_clerk');
        },
      },
    ],
  },

  /* ---------- 宗主：主殿侧门的门轴 ---------- */
  {
    id: 'lg_e5zongzhu_open', once: true, sig: true,
    scenes: ['any'],
    ageMin: 22, ageMax: 60,
    title: '侧门的门轴',
    body: '主殿侧门开合时吱呀响，门轴里缺油，木轴磨出一圈白痕。宗主站在阶下，手里拎着一小壶菜油，壶嘴缺了个口。他不坐主位，把壶递给旁边的执事，又转头看你：「门轴响了一早，来议事的人都往这边看。你替我把门板卸下来，轴上抹一道油，再把木楔敲紧。」门槛边搁着一把木槌和两枚旧木楔，阶下石缝里有站出来的两道浅坑。',
    opts: [
      {
        t: '蹲下帮他卸门板抹油',
        ledger: 1,
        res: '你把门板抬起半寸，宗主在门轴上抹了一道菜油。装回去时你敲紧木楔，侧门开合没了声。',
        fx: (s) => {
          addFavor(s, 'zongzhu', 10);
          gainMerit(s, 8);
          log(s, 'bond', '你帮宗主卸下主殿侧门，在门轴上抹了菜油，又敲紧木楔。', 'zongzhu');
          ledgerAdd(s, {
            id: 'lg_e5zongzhu_zongzhu', chain: 'e5zongzhu', kind: 'pact', who: 'zongzhu', name: '宗主',
            amount: 1, due: y(s) + 1, scene: 'any',
            note: '你帮宗主卸下侧门、抹油并敲紧门轴木楔',
          });
        },
      },
      {
        t: '去库房领一枚新木楔',
        ledger: 1,
        res: '你去库房领回一枚新木楔，管库的让你在册上按了个手印。宗主接过木楔，拿木槌在门轴上敲了三下。',
        fx: (s) => {
          addFavor(s, 'zongzhu', 8);
          gainMerit(s, 6);
          log(s, 'deed', '你去库房领回一枚新木楔，宗主拿木槌把它敲进了侧门门轴。', 'zongzhu');
          ledgerAdd(s, {
            id: 'lg_e5zongzhu_zongzhu', chain: 'e5zongzhu', kind: 'favor', who: 'zongzhu', name: '宗主',
            amount: 1, due: y(s) + 1, scene: 'any',
            note: '你领回新木楔，宗主把它敲进了主殿侧门门轴',
          });
        },
      },
      {
        t: '说门轴响几声不碍事',
        res: '你说门轴响几声不碍事。宗主把菜油壶搁回门槛上，背着手进了侧门，门轴又吱呀响了一声。',
        fx: (s) => {
          addFavor(s, 'zongzhu', -4);
          log(s, 'omen', '主殿侧门门轴响了，你说响几声不碍事。', 'zongzhu');
        },
      },
    ],
  },

  /* ---------- 姜蘅（阿蘅）：畦头的引水竹管 ---------- */
  {
    id: 'lg_e5jiangheng_open', once: true, sig: true,
    scenes: ['any'],
    ageMin: 18, ageMax: 55,
    title: '畦头的引水竹管',
    body: '药圃西头第三畦，引水的竹管被泥堵住，水从管口滴滴答答漏了一地。姜蘅蹲在畦沿，拿一根细铁丝往管里通，通到一半铁丝弯了。她抬头看你：「这节竹管裂了缝，换一节新的要六文钱。你替我按住管口，我先拿麻布缠上，把今天的水引完。」畦边的木牌刻着三道浅痕，竹竿架在水沟上，泥里踩出两个深脚印。',
    opts: [
      {
        t: '蹲下替她按住管口',
        ledger: 1,
        res: '你按住竹管，姜蘅拿麻布缠了三层，又用竹篾勒紧。水顺着管口流进畦里，泥土洇成深色。',
        fx: (s) => {
          addFavor(s, 'herb_keeper', 10);
          gainMerit(s, 6);
          log(s, 'bond', '你替姜蘅按住裂了缝的引水竹管，她用麻布缠了三层。', 'herb_keeper');
          ledgerAdd(s, {
            id: 'lg_e5jiangheng_herb_keeper', chain: 'e5jiangheng', kind: 'pact', who: 'herb_keeper', name: '姜蘅',
            amount: 1, due: y(s) + 1, scene: 'any',
            note: '你替姜蘅按住裂了缝的引水竹管，她用麻布缠了三层',
          });
        },
      },
      {
        t: '拿六文钱去买新竹管（灵石 −1）',
        ledger: 1,
        cond: (s) => (ensure(s).lingshi || 0) >= 1,
        res: '你下山买了半根新竹，花了 1 块灵石，摊主顺手把竹节打通。姜蘅把新管接上，水一下子流得急了。',
        fx: (s) => {
          spendLingshi(s, 1);
          addFavor(s, 'herb_keeper', 8);
          log(s, 'deed', '你花 1 块灵石买回半根新竹，姜蘅换上后水引进了药畦。', 'herb_keeper');
          ledgerAdd(s, {
            id: 'lg_e5jiangheng_herb_keeper', chain: 'e5jiangheng', kind: 'favor', who: 'herb_keeper', name: '姜蘅',
            amount: 1, due: y(s) + 1, scene: 'any',
            note: '你花 1 块灵石买回半根新竹，替姜蘅换下裂开的引水管',
          });
        },
      },
      {
        t: '说等雨来了就不必引水',
        res: '你说等雨来了就不必引水。姜蘅把弯了的铁丝抽出来，在畦沿上磕直，继续拿麻布缠那节裂管。',
        fx: (s) => {
          addFavor(s, 'herb_keeper', -4);
          log(s, 'omen', '姜蘅的引水竹管裂了，你说等雨来就不必引水。', 'herb_keeper');
        },
      },
    ],
  },
];

/* =============================== 回响（共事 / 了结） =============================== */

export const LEDGER_RETURNS_EXT27 = {
  /* ---------- 沈三：三文钱的棕绳 → 栏脚的新泥 ---------- */
  e5shen: [
    {
      title: '三文钱的棕绳',
      body: '又过了一年，石栏脚的麻绳烂成两截，垂在湿泥里。沈三一早从山下回来，手里攥着一卷棕绳，绳上沾着摊子的灰。他说摊主收三文一尺，他买了三尺。栏脚的泥被雨冲出一个小坑，砖块歪在一边。他把烂绳割断，先把棕绳一头压在砖下，抬头让你递剪子。',
      opts: [
        {
          t: '蹲下替他递剪子',
          res: '你蹲下把豁口剪子递过去，沈三剪齐绳头，绕了三道，结打在里侧。',
          fx: (s, e) => {
              addFavor(s, 'shen', 12);
            gainMerit(s, 8);
            log(s, 'bond', '你替沈三递剪子，他用三尺棕绳重新缠好石栏。', 'shen');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 1, note: '石栏的麻绳换成了三文一尺的棕绳', stage: 1 });
          },
        },
        {
          t: '拿两块灵石换栏脚新砖（灵石 −2）',
          cond: (s) => (ensure(s).lingshi || 0) >= 2,
          res: '你从山下砖窑买回两块新砖，花了 2 块灵石。沈三把新砖垫进栏脚，棕绳压在砖上，石栏不晃了。',
          fx: (s, e) => {
            spendLingshi(s, 2);
            addFavor(s, 'shen', 10);
            gainMerit(s, 6);
            log(s, 'deed', '你花 2 块灵石买回新砖，沈三把石栏脚垫稳了。', 'shen');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 1, note: '石栏脚换了新砖，棕绳压得稳当', stage: 1 });
          },
        },
        {
          t: '说等天晴再缠',
          res: '你说等天晴再缠。沈三把棕绳搭在石栏上，拿砖压住一头，绳尾垂在积水里。',
          fx: (s, e) => {
            addFavor(s, 'shen', -2);
            e.due = y(s) + 2;
            e.shown = -99;
            log(s, 'omen', '石栏的棕绳还没缠完，你说等天晴。', 'shen');
          },
        },
      ],
    },
    {
      title: '栏脚的新泥',
      body: '又过了一年，石栏边那截棕绳磨得发亮，绳结塞在里侧，不绊人。沈三挑来半筐新泥，把栏脚那个坑填平，又拿剪子把冒头的绳头剪齐。栏外走过两个新入门的弟子，伸手在石栏上按了按，没晃。沈三拍了拍手上的泥，让你看看栏脚那层泥拍得实不实。',
      opts: [
        {
          t: '蹲下把栏脚的新泥拍实',
          res: '你拿手掌把泥一下一下拍实，泥里的水从指缝挤出来。沈三在旁边看了会儿，把剪子收进袖里。',
          fx: (s, e) => {
            addFavor(s, 'shen', 14);
            gainMerit(s, 8);
            log(s, 'bond', '你帮沈三把石栏脚的新泥拍实，栏板推着不晃了。', 'shen');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '递给他一块旧布擦手',
          res: '你把随身的旧布递过去。沈三擦了擦手，布上留下一道泥印，他顺手把布系在栏角，说留着下回擦。',
          fx: (s, e) => {
            addFavor(s, 'shen', 12);
            gainMerit(s, 6);
            log(s, 'bond', '你递布给沈三擦手，他把旧布系在了石栏角上。', 'shen');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '拿剪子去磨一磨',
          res: '你把豁口剪子拿到磨石边磨了一遍，刃口亮了些。沈三试剪了一截绳头，说能再用几年。',
          fx: (s, e) => {
            addFavor(s, 'shen', 10);
            gainMerit(s, 8);
            log(s, 'deed', '你把修石栏的豁口剪子磨了一遍，刃口重新亮了。', 'shen');
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],

  /* ---------- 青梧：两根竹篾 → 桥头那块旧板 ---------- */
  e5qingwu: [
    {
      title: '两根竹篾',
      body: '又过了一年，溪边那座木桥的桥板被水冲歪，一头翘起来，过桥的人得扶着藤走。青梧蹲在桥头，拿两根竹篾比着桥桩，竹篾是从旧竹篮上拆下来的，边上还带着毛刺。她说要绑三道，桥板才不滑。溪水漫过她的鞋面，篮子搁在岸上的石头上。她抬头看你，让你帮着按住桥板那一头。',
      opts: [
        {
          t: '踩进水里按住桥板',
          res: '你踩进浅水，把翘起的桥板按平。青梧把竹篾绕过桥桩绑了三道，水从篾缝里挤出来。',
          fx: (s, e) => {
              addFavor(s, 'qingwu', 12);
            gainMerit(s, 8);
            log(s, 'bond', '你踩进溪水按住桥板，青梧用两根竹篾把它绑回桥桩。', 'qingwu');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 1, note: '溪边木桥的桥板用竹篾绑回了桥桩', stage: 1 });
          },
        },
        {
          t: '去岸上再拆两根旧竹篾',
          res: '你去岸上拆了旧竹篮，拿回四根竹篾。青梧挑了最长两根补在桥头，剩下两根塞进篮底。',
          fx: (s, e) => {
            addFavor(s, 'qingwu', 10);
            gainMerit(s, 6);
            log(s, 'deed', '你拆了旧竹篮，给青梧添了四根绑桥的竹篾。', 'qingwu');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 1, note: '桥头添了四根从旧竹篮拆下的竹篾', stage: 1 });
          },
        },
        {
          t: '说等水浅了再绑',
          res: '你说等水浅了再绑。青梧把竹篾盘在手里，退到岸上，桥板还在水里一翘一翘。',
          fx: (s, e) => {
            addFavor(s, 'qingwu', -2);
            e.due = y(s) + 2;
            e.shown = -99;
            log(s, 'omen', '溪边桥板歪了，你说等水浅了再绑。', 'qingwu');
          },
        },
      ],
    },
    {
      title: '桥头那块旧板',
      body: '又过了一年，桥头那块旧板被踩得发亮，边角裂了一道。青梧把旧板拆下来，换上从下游捡的半块船板，木板长短正好。旧板她没扔，靠在桥头的石头上，板面刻着两道水位线。她拿袖子擦了擦新板上的泥，让你踩上去试试稳不稳。',
      opts: [
        {
          t: '踩上去来回走两趟',
          res: '你在新桥板上走了两趟，板子只响了一声。青梧把旧板往石头后面挪了挪，说水位线留着。',
          fx: (s, e) => {
            addFavor(s, 'qingwu', 14);
            gainMerit(s, 8);
            log(s, 'bond', '你在青梧换好的新桥板上走了两趟，桥板只响了一声。', 'qingwu');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '帮她把旧板搬去树下',
          res: '你和青梧一人抬一头，把旧板靠在大树根边。板上的两道水位线朝着溪水，字迹已经发灰。',
          fx: (s, e) => {
            addFavor(s, 'qingwu', 12);
            gainMerit(s, 6);
            log(s, 'deed', '你帮青梧把刻着水位线的旧桥板搬到了树下。', 'qingwu');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '拿旧板劈两根柴',
          res: '你拿旧板劈了两根柴，青梧没拦。柴堆在桥头，板上的水位线只剩半道。',
          fx: (s, e) => {
            addFavor(s, 'qingwu', 10);
            gainMerit(s, 4);
            log(s, 'deed', '你把换下来的旧桥板劈成了两根柴，留在桥头。', 'qingwu');
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],

  /* ---------- 白棠：铁箍收据 → 石锁换了地方 ---------- */
  e5baitang: [
    {
      title: '铁箍收据',
      body: '又过了一年，白棠把一张折了三折的收据拍在石阶上。铁匠铺的收据，写着铁箍一只、两块灵石，底下盖着个模糊的印。她说铁箍打好了，让你陪她去铺子取。檐下那只裂口石锁还搁在原地，裂口里塞着干草。白棠把右手往袖里收了收，指节上的旧布条换成了新的。',
      opts: [
        {
          t: '陪她下山去取铁箍',
          res: '你们下山取了铁箍，铁匠拿锤子把箍口收小了一寸。白棠把铁箍拎在手里，一路走一路掂。',
          fx: (s, e) => {
              addFavor(s, 'baitang', 12);
            gainMerit(s, 8);
            log(s, 'bond', '你陪白棠下山取回石锁铁箍，铁匠把箍口收小了一寸。', 'baitang');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 1, note: '石锁铁箍取回来了，箍口收小了一寸', stage: 1 });
          },
        },
        {
          t: '去铁匠铺把收据换成现箍',
          res: '你拿着收据跑了一趟，铁匠铺的人把铁箍交给你，又在收据背面画了个圈。白棠接过铁箍，套在石锁裂口上。',
          fx: (s, e) => {
            addFavor(s, 'baitang', 10);
            gainMerit(s, 6);
            log(s, 'deed', '你拿白棠的收据去铁匠铺换回了石锁铁箍。', 'baitang');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 1, note: '收据换回了铁箍，套在了裂口石锁上', stage: 1 });
          },
        },
        {
          t: '说收据先压着，改天再取',
          res: '你说改天再取。白棠把收据折回三折，压在檐下的缺口茶碗底下，风吹起来一角。',
          fx: (s, e) => {
            addFavor(s, 'baitang', -2);
            e.due = y(s) + 2;
            e.shown = -99;
            log(s, 'omen', '白棠把取铁箍的收据压在茶碗下，你说改天再取。', 'baitang');
          },
        },
      ],
    },
    {
      title: '石锁换了地方',
      body: '又过了一年，那对石锁不在檐下了，被挪到试剑坪边的老槐树下。裂口那只套上了铁箍，箍面被手汗磨得发亮。白棠站在树荫里，拿右手拎起石锁，停了三息才放下。她说往后要练就去坪边，省得檐下人来人往。地上留着两道石锁压出的白印。',
      opts: [
        {
          t: '帮她把石锁挪回坪边',
          res: '你把石锁往坪边挪了半尺。白棠在树荫下又拎了一回，这次停到五息，放下时石锁没晃。',
          fx: (s, e) => {
            addFavor(s, 'baitang', 14);
            gainMerit(s, 8);
            log(s, 'bond', '你帮白棠把套了铁箍的石锁挪到试剑坪边，她拎了五息才放下。', 'baitang');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '拿铁箍收据去铺子里销账',
          res: '你把收据送回铁匠铺，铺子里的人在账本上划了一道。回来时白棠正拿布擦石锁上的泥。',
          fx: (s, e) => {
            addFavor(s, 'baitang', 12);
            gainMerit(s, 6);
            log(s, 'deed', '你把白棠的铁箍收据送回铁匠铺销了账。', 'baitang');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '问她右手还疼不疼',
          res: '白棠把手伸出来，指节还有肿，布条底下透着药味。她把袖子放下去，说拎石锁不碍事。',
          fx: (s, e) => {
            addFavor(s, 'baitang', 10);
            gainMerit(s, 6);
            log(s, 'bond', '你问白棠右手还疼不疼，她伸手给你看了看指节。', 'baitang');
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],

  /* ---------- 小满：山下五文的木匠 → 窗台上的旧柄 ---------- */
  e5xiao: [
    {
      title: '山下五文的木匠',
      body: '又过了一年，那根麻线缠的药碾木柄到底断了，断口扎进小满手心，留下一个血点。她把断柄搁在窗台上，摊开手掌给你看。山下木匠铺换一根柄收五文，她说攒了四文，还差一文。丹房的药还等着碾，药碾槽里落了一层灰。小满把手心的血点在围裙上蹭掉，抬头看你。',
      opts: [
        {
          t: '补上缺的那一文钱',
          res: '你下山把缺的一文钱补给木匠，木匠削好一根新柄，榫头刚好。小满装上试了试，碾轮转得不卡了。',
          fx: (s, e) => {
              addFavor(s, 'xiao', 12);
            gainMerit(s, 8);
            log(s, 'bond', '你补齐五文钱，替小满换回一根新药碾木柄。', 'xiao');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 1, note: '药碾子换上了五文钱的新木柄', stage: 1 });
          },
        },
        {
          t: '拿旧柄照着削一根新的',
          res: '你找了块干木料，照着旧柄削了一下午，削断两回才合榫。小满装上碾了一圈，说有点涩。',
          fx: (s, e) => {
            addFavor(s, 'xiao', 10);
            gainMerit(s, 6);
            log(s, 'deed', '你照着旧柄削了一下午，给小满的药碾子换了根新木柄。', 'xiao');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 1, note: '药碾子的木柄是你照着旧柄削的', stage: 1 });
          },
        },
        {
          t: '说先拿布裹着用',
          res: '你说先拿布裹着用。小满把断柄拾回来，布条缠了两圈，碾轮推一下卡一下。',
          fx: (s, e) => {
            addFavor(s, 'xiao', -2);
            e.due = y(s) + 2;
            e.shown = -99;
            log(s, 'omen', '小满的药碾木柄断了，你说先拿布裹着用。', 'xiao');
          },
        },
      ],
    },
    {
      title: '窗台上的旧柄',
      body: '又过了一年，药碾子转得顺了，窗台上那根断成两截的旧木柄还在。小满拿麻线把两截重新系在一起，挂在药碾架旁边。她说旧柄上被手磨出的凹槽还在，看着知道是碾了多少药。窗台的灰被风扫掉一半，麻线垂下来，系着两个死结。她让你伸手转转新柄，听听有没有杂声。',
      opts: [
        {
          t: '转转新柄，听碾轮声',
          res: '你推着新柄转了三圈，碾轮压过药槽，只听见木头和石头的轻响。小满把旧柄往架子里面推了推。',
          fx: (s, e) => {
            addFavor(s, 'xiao', 14);
            gainMerit(s, 8);
            log(s, 'bond', '你推着小满的新药碾转过三圈，碾轮声很稳。', 'xiao');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '帮她把旧柄收进药柜',
          res: '你把系着麻线的旧柄收进药柜最下层，跟一叠旧药方搁在一起。小满关柜门时，手在门板上停了一下。',
          fx: (s, e) => {
            addFavor(s, 'xiao', 12);
            gainMerit(s, 6);
            log(s, 'deed', '你帮小满把断过的药碾旧柄收进了药柜最下层。', 'xiao');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '拿旧柄去灶房引火',
          res: '你把旧柄拿去灶房引火，小满跟着看了一眼，火舌舔上木柄，凹槽先黑了。她没说话，转身回了丹房。',
          fx: (s, e) => {
            addFavor(s, 'xiao', 10);
            gainMerit(s, 4);
            log(s, 'deed', '你把小满药碾的旧柄拿去灶房引了火。', 'xiao');
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],

  /* ---------- 裴七：绿漆铁箍 → 旧扁担劈了 ---------- */
  e5peiqi: [
    {
      title: '铁箍三块灵石',
      body: '又过了一年，裴七肩上的扁担裂口更长了，麻绳磨断了两股。他在山道边把扁担放下，从怀里摸出一只铁箍，箍上还带着绿漆，是杂货铺压箱底的旧货。他说掌柜要三块灵石，他还差一块，问你肯不肯凑。扁担两头的柴筐歪在路边，一只筐底漏了个洞。裴七把草鞋往脚上蹭了蹭，等你答话。',
      opts: [
        {
          t: '替他凑上差的那块灵石',
          res: '你摸出一块灵石塞给他。裴七跑去杂货铺把铁箍换回来，拿石头把箍敲进扁担裂口，敲得手背发红。',
          fx: (s, e) => {
              addFavor(s, 'peiqi', 12);
            gainMerit(s, 8);
            log(s, 'bond', '你替裴七凑了一块灵石，他把绿漆铁箍敲进扁担裂口。', 'peiqi');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 1, note: '裴七的扁担裂口敲进了绿漆铁箍', stage: 1 });
          },
        },
        {
          t: '拿麻绳再勒一道旧的',
          res: '你拿麻绳把扁担两头各勒了一道，绳结藏在底下。裴七挑起来试了试，柴筐晃了一下，没掉。',
          fx: (s, e) => {
            addFavor(s, 'peiqi', 10);
            gainMerit(s, 6);
            log(s, 'deed', '你用麻绳给裴七的裂口扁担又勒了一道。', 'peiqi');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 1, note: '裴七的扁担上多勒了一道麻绳', stage: 1 });
          },
        },
        {
          t: '说三块灵石能买半袋米',
          res: '你说三块灵石能买半袋米。裴七把绿漆铁箍收回怀里，扁担往肩上一搁，走了两步又停下。',
          fx: (s, e) => {
            addFavor(s, 'peiqi', -2);
            e.due = y(s) + 2;
            e.shown = -99;
            log(s, 'omen', '裴七凑钱买铁箍，你说三块灵石能买半袋米。', 'peiqi');
          },
        },
      ],
    },
    {
      title: '旧扁担劈了',
      body: '又过了一年，新扁担换成了整根硬木，绿漆铁箍套在旧扁担上，裂口被箍得严实。裴七把旧扁担靠在灶房墙边，拿斧子劈成四截，添进了灶膛。火苗从裂口里窜出来，铁箍烧得发黑，他拿火钳把箍夹出来，搁在门槛上晾着。灶上的水壶响了，裴七让你看看那箍还能不能留。',
      opts: [
        {
          t: '把铁箍收起来留着',
          res: '你把烧黑的铁箍搁进柴房木箱，箱里还有半截旧绳。裴七看了一眼，说下回扁担再裂，还能用。',
          fx: (s, e) => {
            addFavor(s, 'peiqi', 14);
            gainMerit(s, 8);
            log(s, 'bond', '你把裴七烧黑的扁担铁箍收进了柴房木箱。', 'peiqi');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '帮他劈完剩下的半截',
          res: '你拿斧子把剩下的半截旧扁担劈开，木片落了一地。裴七把木片拢进灶膛，火又旺了一阵。',
          fx: (s, e) => {
            addFavor(s, 'peiqi', 12);
            gainMerit(s, 6);
            log(s, 'deed', '你帮裴七把剩下的半截旧扁担劈完，添进了灶膛。', 'peiqi');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '拿铁箍去换两文钱',
          res: '你把铁箍拎去山下废铁摊，摊主给了两文钱。裴七接过钱，在手里掂了掂，揣进怀里。',
          fx: (s, e) => {
            addFavor(s, 'peiqi', 10);
            gainMerit(s, 4);
            log(s, 'deed', '你把裴七的旧扁担铁箍卖了，换回两文钱。', 'peiqi');
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],

  /* ---------- 周砚：蜡绳两文 → 剩下的半卷蜡绳 ---------- */
  e5zhouyan: [
    {
      title: '蜡绳两文',
      body: '又过了一年，周砚剑柄上新缠的蜡绳磨断了一道，绳头翘起来。他在剑冢石阶上坐下，从怀里摸出半卷蜡绳，摊主收两文一卷，他那天买了两卷。石阶上的露水还没干，剑横在膝上，剑穗垂在石缝边。他拿牙咬住绳头，腾出手指把旧绳往下压，让你替他扶住剑鞘。',
      opts: [
        {
          t: '蹲下替他扶住剑鞘',
          res: '你扶住剑鞘，周砚把磨断的那道拆下来，重新缠了五圈。绳尾烫平，拿手背蹭了蹭，没再翘。',
          fx: (s, e) => {
              addFavor(s, 'zhouyan', 12);
            gainMerit(s, 8);
            log(s, 'bond', '你扶住周砚的剑鞘，他把磨断的蜡绳重缠了五圈。', 'zhouyan');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 1, note: '周砚剑柄上磨断的蜡绳重缠了五圈', stage: 1 });
          },
        },
        {
          t: '拿火折子替他把绳尾烫平',
          res: '你打着火折子，周砚把绳尾凑上去，蜡化了一点，粘在木柄上。他握紧剑柄，抽出来试了一下。',
          fx: (s, e) => {
            addFavor(s, 'zhouyan', 10);
            gainMerit(s, 6);
            log(s, 'deed', '你打火折子替周砚烫平剑柄蜡绳的绳尾。', 'zhouyan');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 1, note: '剑柄蜡绳的绳尾叫火折子烫平了', stage: 1 });
          },
        },
        {
          t: '说磨断一道不碍事',
          res: '你说磨断一道不碍事。周砚把绳头按回去，握住剑柄转了一下，绳头又翘了出来。',
          fx: (s, e) => {
            addFavor(s, 'zhouyan', -2);
            e.due = y(s) + 2;
            e.shown = -99;
            log(s, 'omen', '周砚剑柄的蜡绳磨断了，你说不碍事。', 'zhouyan');
          },
        },
      ],
    },
    {
      title: '剩下的半卷蜡绳',
      body: '又过了一年，周砚的剑柄缠得齐整，蜡绳在木柄上压出一道道浅印。他把剩下的半卷蜡绳放在石阶上，绳子拿油纸裹着，怕沾露水。他说自己缠剑够了，剩下的放在剑冢石阶上，谁要谁拿。风口没有人，三排剑插在土里，剑柄朝向石阶。周砚把剑往肩上提了提，让你决定那半卷绳的去处。',
      opts: [
        {
          t: '收下半卷蜡绳',
          res: '你把油纸包收进袖里，蜡绳还有半卷，捏着有点硬。周砚看了一眼，转身往风口下走。',
          fx: (s, e) => {
            addFavor(s, 'zhouyan', 14);
            gainMerit(s, 8);
            log(s, 'bond', '周砚把剩下的半卷蜡绳留在了石阶上，你收下了。', 'zhouyan');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '放回铁棚给下一个人',
          res: '你把油纸包放回铁棚的木架上，用一块石头压住。周砚在风口回头看了一眼，没说话。',
          fx: (s, e) => {
            addFavor(s, 'zhouyan', 12);
            gainMerit(s, 6);
            log(s, 'deed', '你把周砚剩下的半卷蜡绳放回铁棚木架，用石头压住。', 'zhouyan');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '把蜡绳留在石阶原处',
          res: '你没动它，油纸包在石阶上放了一夜。第二天路过，蜡绳还在，油纸角被露水打湿了一块。',
          fx: (s, e) => {
            addFavor(s, 'zhouyan', 10);
            gainMerit(s, 6);
            log(s, 'omen', '周砚的半卷蜡绳留在剑冢石阶上，你没拿走。', 'zhouyan');
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],

  /* ---------- 赵阈：铜匠铺的焊炭 → 镇纸压住的那页 ---------- */
  e5zhao: [
    {
      title: '铜匠铺的焊炭',
      body: '又过了一年，赵阈那块缺角的铜镇纸送去铜匠铺，补角要用焊炭，铜匠说两块灵石连工带料。赵阈把镇纸放在桌上，缺角朝上，补过的铜色发红。他让你摸摸补口平不平。藏经阁的窗子还是关不严，风把纸角吹得一起一伏，桌角搁着那只缺口砚台。赵阈翻到下一页，等你把镇纸挪过去。',
      opts: [
        {
          t: '拿两块灵石去铜匠铺取回',
          res: '你把 2 块灵石数给铜匠，取回镇纸。补角比原来的铜红一些，赵阈拿指腹在补口上按了按，说平了。',
          fx: (s, e) => {
              addFavor(s, 'zhao', 12);
            gainMerit(s, 8);
            log(s, 'bond', '你花 2 块灵石从铜匠铺取回补好角的铜镇纸，赵阈说补口是平的。', 'zhao');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 1, note: '缺角的铜镇纸补上了，补口磨平', stage: 1 });
          },
        },
        {
          t: '帮他把镇纸挪到下一张纸',
          res: '你把镇纸挪到下一页，补角压住纸边，风没再掀起来。赵阈蘸墨落笔，抄得比先前快。',
          fx: (s, e) => {
            addFavor(s, 'zhao', 10);
            gainMerit(s, 6);
            log(s, 'deed', '你替赵阈把补好的铜镇纸挪到下一页纸边。', 'zhao');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 1, note: '补好的铜镇纸压住了下一页纸', stage: 1 });
          },
        },
        {
          t: '说补角太贵，先压着断砖',
          res: '你说补角太贵。赵阈把铜镇纸收进抽屉，断砖又压回纸角，砖灰落下来一点。',
          fx: (s, e) => {
            addFavor(s, 'zhao', -2);
            e.due = y(s) + 2;
            e.shown = -99;
            log(s, 'omen', '赵阈想补铜镇纸的缺角，你说太贵。', 'zhao');
          },
        },
      ],
    },
    {
      title: '镇纸压住的那页',
      body: '又过了一年，赵阈把抄完的经册合上，铜镇纸压在最上面。补角那道红铜在封皮上压出一圈浅印。他把镇纸提起来，让你看压住的那页：纸角齐整，没被风卷过。桌角的缺口砚台里墨已经干了，他拿水化开一点，又搁下笔。藏经阁里很静，窗外有扫帚拖过石阶的声。',
      opts: [
        {
          t: '帮他把经册送去还',
          res: '你抱着经册送到架子前，赵阈把铜镇纸换到手里，跟着走了两步，在架子边停下。',
          fx: (s, e) => {
            addFavor(s, 'zhao', 14);
            gainMerit(s, 8);
            log(s, 'bond', '你帮赵阈把抄完的经册送回架子，铜镇纸压在最上面。', 'zhao');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '拿铜镇纸在封皮上再压一遍',
          res: '你提起镇纸又压了一回，补角在封皮上留下一个浅印。赵阈看了看，把镇纸收进袖里。',
          fx: (s, e) => {
            addFavor(s, 'zhao', 12);
            gainMerit(s, 6);
            log(s, 'deed', '你用赵阈补好的铜镇纸在经册封皮上又压了一回。', 'zhao');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '把缺口砚台洗一洗',
          res: '你把缺口砚台拿到水边洗了，墨垢在缺口里结了薄薄一圈。赵阈接回去，往里头添了新水。',
          fx: (s, e) => {
            addFavor(s, 'zhao', 10);
            gainMerit(s, 6);
            log(s, 'deed', '你替赵阈洗了那只缺口砚台，墨垢在缺口里结了圈。', 'zhao');
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],

  /* ---------- 绛衣：锔碗三文 → 碗沿上的铜锔 ---------- */
  e5jiangyi: [
    {
      title: '锔碗三文',
      body: '又过了一年，绛衣那只豁口碗的裂纹从碗沿一直伸到碗底，盛水会漏。山下锔碗匠开价三文，要在裂口两边钻眼，拿铜锔子扣上。绛衣把碗搁在门槛上，碗口朝上，让你看那道裂纹。门缝里的光正好照在碗底，水从裂纹里一滴一滴渗出来，在门槛上积了一小片湿印。她把旧银簪从布包里抽出来，压住碗沿。',
      opts: [
        {
          t: '拿三文钱去找锔碗匠',
          res: '你下山找了锔碗匠，交了 3 文钱。匠人在裂纹两边钻了四个小眼，把铜锔子一枚枚敲进去，碗不漏了。',
          fx: (s, e) => {
              addFavor(s, 'jiangyi', 12);
            gainMerit(s, 8);
            log(s, 'bond', '你花三文钱托锔碗匠给绛衣的豁口碗锔了四枚铜锔。', 'jiangyi');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 1, note: '豁口碗的裂纹上锔了四枚铜锔', stage: 1 });
          },
        },
        {
          t: '替她把碗底的水擦干',
          res: '你拿旧布把门槛上的水擦干，把碗端起来看了看裂纹。绛衣接过碗，放在膝上，没再让它盛水。',
          fx: (s, e) => {
            addFavor(s, 'jiangyi', 10);
            gainMerit(s, 6);
            log(s, 'deed', '你替绛衣擦干门槛上的水，把裂了纹的豁口碗端起来看了看。', 'jiangyi');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 1, note: '豁口碗被端起来放在膝上，不再盛水', stage: 1 });
          },
        },
        {
          t: '说换只新碗更省事',
          res: '你说换只新碗更省事。绛衣把碗收回门里，门闩落下去，裂纹里的水又渗出来一滴。',
          fx: (s, e) => {
            addFavor(s, 'jiangyi', -2);
            e.due = y(s) + 2;
            e.shown = -99;
            log(s, 'omen', '绛衣的碗裂了，你说换只新碗更省事。', 'jiangyi');
          },
        },
      ],
    },
    {
      title: '碗沿上的铜锔',
      body: '又过了一年，那只碗摆在灶房的木架上，碗沿一圈四枚铜锔，锔子被火熏得发暗。绛衣往碗里倒了半碗清水，端起来喝了一口，没漏。她把旧银簪插回发间，簪头缺了一小块。灶房的人从旁边过，看了一眼碗上的铜锔，没说话。绛衣把碗放回木架，让你看那四枚锔子扣得紧不紧。',
      opts: [
        {
          t: '伸手试试铜锔松不松',
          res: '你挨个按了按四枚铜锔，都扣得紧。绛衣看着你的手，把碗往你这边挪了半寸。',
          fx: (s, e) => {
            addFavor(s, 'jiangyi', 14);
            gainMerit(s, 8);
            log(s, 'bond', '你按过绛衣那只碗上的四枚铜锔，每枚都扣得很紧。', 'jiangyi');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '帮她把碗收进柜里',
          res: '你把碗端进灶房柜子，柜门关上前，绛衣伸手把碗沿的铜锔又摸了一遍。',
          fx: (s, e) => {
            addFavor(s, 'jiangyi', 12);
            gainMerit(s, 6);
            log(s, 'deed', '你帮绛衣把锔过的豁口碗收进了灶房柜子。', 'jiangyi');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '拿碗去灶上盛半碗热汤',
          res: '你拿碗盛了半碗热汤，铜锔被烫得发亮。绛衣接过去，吹了两下，慢慢喝完了。',
          fx: (s, e) => {
            addFavor(s, 'jiangyi', 10);
            gainMerit(s, 6);
            log(s, 'deed', '你拿绛衣锔过的碗盛了半碗热汤，她喝完没漏。', 'jiangyi');
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],

  /* ---------- 守剑婢：三文一两的桐油 → 油布留给下一班 ---------- */
  e5swordmaid: [
    {
      title: '三文一两的桐油',
      body: '又过了一年，风口石头上那只粗碗又空了，碗底只剩一圈油痕。守剑婢把空碗翻过来，拿指头刮了刮碗壁。山下油铺的桐油三文一两，半斤要二十四文。她说这月的月例还没发，让你先看看剑架上那几柄起了锈的。风口的风把石缝里的碎布吹出来，三排剑插在土里，剑身蒙着灰。她脚边的水壶也空了。',
      opts: [
        {
          t: '拿一块灵石去油铺打油',
          res: '你下山打了半斤桐油，油铺收了 1 块灵石，找回来几文。守剑婢把油倒进粗碗，碗底的油痕被新油盖住。',
          fx: (s, e) => {
              addFavor(s, 'swordmaid', 12);
            gainMerit(s, 8);
            log(s, 'bond', '你花 1 块灵石打了半斤桐油，守剑婢把它倒进擦剑的粗碗。', 'swordmaid');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 1, note: '擦剑的粗碗里重新倒上了半斤桐油', stage: 1 });
          },
        },
        {
          t: '帮她先擦起锈的那几柄',
          res: '你拿旧布蘸着碗底剩的一点油，把起锈的剑身擦了一遍。锈迹淡了，露出底下的铁色。守剑婢在旁边看着，没催。',
          fx: (s, e) => {
            addFavor(s, 'swordmaid', 10);
            gainMerit(s, 6);
            log(s, 'deed', '你蘸着碗底剩油，替守剑婢擦掉了剑架上几柄剑的浮锈。', 'swordmaid');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 1, note: '起锈的几柄剑用碗底剩油擦过一遍', stage: 1 });
          },
        },
        {
          t: '说等月例发了再买油',
          res: '你说等月例发了再买油。守剑婢把空碗扣在石头上，拿旧布干擦剑身，擦一下停一下。',
          fx: (s, e) => {
            addFavor(s, 'swordmaid', -2);
            e.due = y(s) + 2;
            e.shown = -99;
            log(s, 'omen', '守剑婢的桐油用完了，你说等月例发了再买。', 'swordmaid');
          },
        },
      ],
    },
    {
      title: '油布留给下一班',
      body: '又过了一年，剑架上的剑擦得发亮，风口石头上晾着一块油布，布面浸过桐油，颜色深了一层。守剑婢说这块布还能用半年，下一班接手的人来了，就留给他。她把粗碗扣在油布上，碗底压着一块小石头。风从三排剑中间穿过去，剑穗贴着剑身，没再响。她站在风口，让你看看油布该晾在哪块石头上。',
      opts: [
        {
          t: '帮她把油布挪到背风处',
          res: '你把油布挪到背风的石头后面，展开晾平。守剑婢把粗碗重新扣上去，石头压住碗沿。',
          fx: (s, e) => {
            addFavor(s, 'swordmaid', 14);
            gainMerit(s, 8);
            log(s, 'bond', '你帮守剑婢把浸过桐油的擦剑布挪到背风处晾平。', 'swordmaid');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '帮她把空油壶灌满水',
          res: '你拎起她脚边的空水壶，去溪边灌满。守剑婢接过壶，喝了两口，把壶挂回石缝边。',
          fx: (s, e) => {
            addFavor(s, 'swordmaid', 12);
            gainMerit(s, 6);
            log(s, 'deed', '你替守剑婢把脚边的空水壶灌满了溪水。', 'swordmaid');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '把粗碗拿回灶房洗一洗',
          res: '你把粗碗拿去灶房洗了，碗底的油痕还在。守剑婢接回去，往碗里抹了一层新油。',
          fx: (s, e) => {
            addFavor(s, 'swordmaid', 10);
            gainMerit(s, 6);
            log(s, 'deed', '你把守剑婢擦剑的粗碗拿去灶房洗了，油痕还留在碗底。', 'swordmaid');
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],

  /* ---------- 老执事：受潮的樟木片 → 新锯的樟木条 ---------- */
  e5libclerk: [
    {
      title: '受潮的樟木片',
      body: '又过了一年，梅雨进了藏经阁，书箱缝里的樟木片吸了潮，软得捏得出水。老执事把受潮的木片一片片抽出来，搁在旧报纸上晾，手指被木片边缘划了一道白口。他说受潮的不能再塞回去，得换新片，可后山的倒枝还没干。阁里最里头那排架子底下一片潮气，报纸角被渗进来的水洇湿了。他把最后一片抽出来，让你看箱缝里新长出的霉点。',
      opts: [
        {
          t: '帮他把受潮木片搬到廊下晾',
          res: '你把旧报纸连同樟木片一起端到廊下，一片片摊开。老执事拿干布把箱缝擦了，霉点擦掉一半。',
          fx: (s, e) => {
              addFavor(s, 'lib_clerk', 12);
            gainMerit(s, 8);
            log(s, 'bond', '你把老执事抽出的受潮樟木片端到廊下摊开晾着。', 'lib_clerk');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 1, note: '受潮的樟木片摊在廊下晾着，箱缝擦掉一半霉点', stage: 1 });
          },
        },
        {
          t: '去后山捡干倒枝锯新片',
          res: '你去后山捡回一捆干倒枝，老执事拿锯子锯成薄片，木屑落在旧报纸上，一股樟脑味散了满阁。',
          fx: (s, e) => {
            addFavor(s, 'lib_clerk', 10);
            gainMerit(s, 6);
            log(s, 'deed', '你去后山捡回干樟木倒枝，老执事锯成了一盒新薄片。', 'lib_clerk');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 1, note: '干樟木倒枝锯成了补书箱的新薄片', stage: 1 });
          },
        },
        {
          t: '说等梅雨过了再换',
          res: '你说等梅雨过了再换。老执事把受潮木片堆回报纸上，报纸吸了水，软塌塌贴在桌面。',
          fx: (s, e) => {
            addFavor(s, 'lib_clerk', -2);
            e.due = y(s) + 2;
            e.shown = -99;
            log(s, 'omen', '书箱里的樟木片受潮，你说等梅雨过了再换。', 'lib_clerk');
          },
        },
      ],
    },
    {
      title: '新锯的樟木条',
      body: '又过了一年，后山捡回的倒枝晾干了，老执事拿小锯把它锯成四寸长的樟木条，一条条码在旧报纸上。锯末扫进一只小布袋，他说留着塞书柜角落。最里头那排架子重新塞过一遍，书箱缝里插着新木条，霉点没了。他把小锯搁回抽屉，抽屉里还有半截断齿的锯条，让你挑一条塞进箱缝试试。',
      opts: [
        {
          t: '挑一条塞进最里头的书箱',
          res: '你挑了一条最直的樟木条，塞进最里头那只书箱的缝里。老执事在旁边看着，点了下头。',
          fx: (s, e) => {
            addFavor(s, 'lib_clerk', 14);
            gainMerit(s, 8);
            log(s, 'bond', '你挑了一条新锯的樟木条，塞进藏经阁最里头那只书箱缝。', 'lib_clerk');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '把锯末布袋收进书柜角',
          res: '你把锯末袋系紧，放到书柜最下层角落。老执事把旧报纸叠好，压在抽屉底下。',
          fx: (s, e) => {
            addFavor(s, 'lib_clerk', 12);
            gainMerit(s, 6);
            log(s, 'deed', '你把锯樟木留下的锯末布袋系紧，收进了书柜角落。', 'lib_clerk');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '拿断齿锯条去磨一磨',
          res: '你把抽屉里那半截断齿锯条拿出来，在磨石上磨了一阵。老执事接过去，在木头上试拉了一下。',
          fx: (s, e) => {
            addFavor(s, 'lib_clerk', 10);
            gainMerit(s, 6);
            log(s, 'deed', '你把老执事抽屉里那半截断齿锯条磨了一遍。', 'lib_clerk');
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],

  /* ---------- 宗主：菜油与木楔 → 换下来的旧轴 ---------- */
  e5zongzhu: [
    {
      title: '菜油与木楔',
      body: '又过了一年，主殿侧门的门轴又响，这回白痕更深了，木楔也松了。宗主站在阶下，脚边搁着一小壶菜油和两枚新木楔。他说路过的执事问了三次门怎么一直响。阶下的石缝里积着雨水，风从侧门穿过去，把主殿里的纸页吹得翻了一下。他拎起油壶，让你扶着门板，先把旧楔退出来。',
      opts: [
        {
          t: '扶住门板退旧楔',
          res: '你扶住门板，宗主拿木槌把旧楔退出来，轴上抹了菜油。新楔敲进去时，门板晃了一下，没再响。',
          fx: (s, e) => {
              addFavor(s, 'zongzhu', 12);
            gainMerit(s, 8);
            log(s, 'bond', '你扶住主殿侧门，宗主退旧楔、抹菜油、敲进新楔。', 'zongzhu');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 1, note: '主殿侧门换了新楔，门轴上抹了菜油', stage: 1 });
          },
        },
        {
          t: '去库房再领一壶菜油',
          res: '你去库房领了一壶菜油，管库的说是上月新榨的。宗主接过壶，往轴上倒了半壶，油顺着门轴流下来。',
          fx: (s, e) => {
            addFavor(s, 'zongzhu', 10);
            gainMerit(s, 6);
            log(s, 'deed', '你去库房领回一壶新菜油，宗主倒进了主殿侧门的门轴。', 'zongzhu');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 1, note: '主殿侧门门轴倒进了半壶新榨菜油', stage: 1 });
          },
        },
        {
          t: '说门响就让执事从正门走',
          res: '你说让执事从正门走。宗主把油壶放在门槛上，背着手指了指侧门，门轴又响了一声。',
          fx: (s, e) => {
            addFavor(s, 'zongzhu', -2);
            e.due = y(s) + 2;
            e.shown = -99;
            log(s, 'omen', '主殿侧门又响了，你说让执事走正门。', 'zongzhu');
          },
        },
      ],
    },
    {
      title: '换下来的旧轴',
      body: '又过了一年，侧门开合没了声，门上那块掉漆的地方被执事拿旧布擦过。宗主把换下来的旧木轴搁在阶下，轴身磨出一圈凹槽，槽里还留着黑油。他说旧轴要劈了当柴，或者放回库房留个样。阶下的两条浅坑里积了雨水，主殿的檐角滴着水。宗主背着手站在阶上，让你把旧轴拿去处置。',
      opts: [
        {
          t: '把旧轴劈了送灶房',
          res: '你把旧轴劈成几截，送到灶房灶边。灶房的人拿它引火，轴上的黑油烧出一股焦味。',
          fx: (s, e) => {
            addFavor(s, 'zongzhu', 12);
            gainMerit(s, 8);
            log(s, 'deed', '你把主殿换下来的旧门轴劈了，送到灶房灶边。', 'zongzhu');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '把旧轴送回库房留样',
          res: '你把旧轴送回库房，管库的在架上腾了个位置。宗主在阶上看着，没说什么。',
          fx: (s, e) => {
            addFavor(s, 'zongzhu', 14);
            gainMerit(s, 6);
            log(s, 'deed', '你把主殿换下来的旧门轴送回库房留了样。', 'zongzhu');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '把轴上的黑油刮下来',
          res: '你拿碎瓷片把轴上的黑油刮进小罐，罐底积了一层。宗主看了一眼，让你把罐子搁在阶下。',
          fx: (s, e) => {
            addFavor(s, 'zongzhu', 10);
            gainMerit(s, 6);
            log(s, 'deed', '你把主殿旧门轴上的黑油刮进了小罐，搁在阶下。', 'zongzhu');
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],

  /* ---------- 姜蘅：六文一节的新竹 → 旧竹管改成标尺 ---------- */
  e5jiangheng: [
    {
      title: '六文一节的新竹',
      body: '又过了一年，药圃那节缠着麻布的引水竹管又裂了，水顺着畦沿流到路上。姜蘅把麻布拆下来，竹子已经发软，裂缝里全是泥。她说山下竹铺新竹一节六文，要两节才够接到水沟。畦边的木牌被雨淋得发白，三道浅痕还认得出来。她把软竹管靠在畦沿，让你看看水沟的坡度。',
      opts: [
        {
          t: '下山买两节新竹',
          res: '你下山买回两节新竹，竹铺收 12 文。姜蘅拿柴刀把接口削斜，两节套在一起，水又流进了畦里。',
          fx: (s, e) => {
              addFavor(s, 'herb_keeper', 12);
            gainMerit(s, 8);
            log(s, 'bond', '你下山买回两节新竹管，姜蘅把接口削斜接上了药畦的水沟。', 'herb_keeper');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 1, note: '药圃的引水竹管换成了两节新竹', stage: 1 });
          },
        },
        {
          t: '帮她把旧管里的泥掏干净',
          res: '你拿细铁丝把旧管里的泥捅出来，管口通开后水淌得急了。姜蘅把裂处削掉一截，短管还能用一阵。',
          fx: (s, e) => {
            addFavor(s, 'herb_keeper', 10);
            gainMerit(s, 6);
            log(s, 'deed', '你替姜蘅掏净了引水旧竹管里的泥，水又淌通了。', 'herb_keeper');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 1, note: '引水旧竹管里的泥掏净了，短管还能用一阵', stage: 1 });
          },
        },
        {
          t: '说等雨水自己灌畦',
          res: '你说等雨水自己灌畦。姜蘅把软竹管拿起来，靠在畦边的木牌上，水还在往路上淌。',
          fx: (s, e) => {
            addFavor(s, 'herb_keeper', -2);
            e.due = y(s) + 2;
            e.shown = -99;
            log(s, 'omen', '药圃竹管又裂了，你说等雨水自己灌畦。', 'herb_keeper');
          },
        },
      ],
    },
    {
      title: '旧竹管改成标尺',
      body: '又过了一年，拆下来的旧竹管被姜蘅削成一根扁平的竹尺，尺上用刀刻着几道横纹，量的是水灌到畦头的深浅。她把竹尺插在第三畦的木牌旁边，尺头埋进土里两寸。新接的竹管水流得很稳，畦里的泥洇得均匀。姜蘅拍了拍手上的土，让你把竹尺扶正，看看横纹对着哪一垄。',
      opts: [
        {
          t: '蹲下把竹尺扶正',
          res: '你蹲下把竹尺扶直，横纹正对着第三畦的垄背。姜蘅看了一眼，把木牌上的浅痕又刻深了一道。',
          fx: (s, e) => {
            addFavor(s, 'herb_keeper', 14);
            gainMerit(s, 8);
            log(s, 'bond', '你把姜蘅用旧竹管改成的标尺扶正，横纹对着第三畦垄背。', 'herb_keeper');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '帮她把新竹管接口再缠一道',
          res: '你拿麻布把新竹管的接口又缠了一道，麻绳勒紧。姜蘅倒了桶水试，接口没渗。',
          fx: (s, e) => {
            addFavor(s, 'herb_keeper', 12);
            gainMerit(s, 6);
            log(s, 'deed', '你拿麻布和麻绳把药圃新竹管的接口又缠了一道，试水不渗。', 'herb_keeper');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '把旧麻布拿去洗干净',
          res: '你把拆下的旧麻布拿到溪边洗了，泥水流掉，布面还是黄的。姜蘅接回去，晾在畦边的竹竿上。',
          fx: (s, e) => {
            addFavor(s, 'herb_keeper', 10);
            gainMerit(s, 6);
            log(s, 'deed', '你把药圃拆下的旧麻布拿到溪边洗了，晾在竹竿上。', 'herb_keeper');
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],
};
