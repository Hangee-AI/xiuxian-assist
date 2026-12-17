/* ===== 因果账 · 扩展包 7（协作者内容区：C-07 哑剑客 w_08 / 山脚阿婆 w_03；lead 只做接线，勿动 data_ledger.js 里已有的链）=====
 *
 * 这个文件是给「内容协作者」写新因果链的地方，结构完全照搬 src/data_ledger.js：
 *   - 每条链 = 一张开头卡（LEDGER_OPENERS_EXT7）+ 两次回响（LEDGER_RETURNS_EXT7[chain]）。
 *   - 开头卡在普通事件池里出现，选完用 ledgerAdd 记一笔账；
 *   - 第一次回响把账收一半，并用 next() 把下一笔挂上（stage:1）；
 *   - 第二次回响收束这条线（ledgerSettle 清账）。
 *   - 现成范例：src/data_ledger.js 的 night 链（开头 lg_night_open / 回响 night[0] night[1]）。
 *   - 哑剑客不能说——全部用写字/递物/动作推进；阿婆主题：一碗茶之外，替人留灯、等谁。
 *   - 本包链名：yajian / liudeng。
 * 已由 src/life.js 合并进 LEDGER_OPENERS / LEDGER_RETURNS，写入即生效。
 * 写作规范、禁区、自检命令与报告格式见 docs/COLLAB_BRIEF_FOR_ASSISTANT.md 与 docs/handoff/TASKS_MULTI_AGENT.md。
 * 新增链前先 grep 一遍 id / chain 名，避免重名；写完跑 `node --check src/data_ledger_ext7.js`。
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

export const LEDGER_OPENERS_EXT7 = [
  /* ---------- 哑剑客：押在你这儿的剑 ---------- */
  {
    id: 'lg_yajian_open', once: true, sig: true,
    scenes: ['sword', 'map', 'forest'],
    ageMin: 22, ageMax: 58,
    title: '押在你这儿的剑',
    body: '哑剑客在试剑坪外等你。他把剑横在石上推到你面前，蹲下去在土里写：「三个月。回不来，归你。」写完他把那行字抹了，站起来，等你点头。石面上还留着未干的字迹，水迹顺着石缝往下渗，他的剑鞘上磨出一道白痕。他站在那儿，手指在剑柄上敲了一下，眼睛看着你的手。他蹲过的地方留下两个深印，剑鞘尾包着铜，铜面磨得发亮。',
    opts: [
      {
        t: '把剑收下',
        ledger: 1,
        res: '剑比看着沉，鞘上一道旧裂，用铜丝缠过。他看你收好了，转身就走。',
        fx: (s) => {
          addFavor(s, 'w_08', 8);
          ledgerAdd(s, {
            id: 'lg_yajian_w_08', chain: 'yajian', kind: 'pact', who: 'w_08', name: '哑剑客',
            amount: 1, due: y(s) + 6, scene: 'sword',
            note: '哑剑客把剑押在你这儿，说三个月回来取',
          });
        },
      },
      {
        t: '推回去，跟他走（−1 年）',
        res: '你把剑推回去，指了指山道。他看了你一会儿，没拦。你们走了两个月，回来时他肩上多了一道口子。',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'w_08', 14);
          gainMerit(s, 6);
          log(s, 'deed', '哑剑客押剑那天，你跟他走了一趟。', 'w_08');
        },
      },
      {
        t: '收下，问他去哪儿',
        ledger: 1,
        res: '他摇头。蹲下去在土里又写了两个字：「别等。」写完把字抹了，站起来。',
        fx: (s) => {
          ensure(s).wu += 1;
          addFavor(s, 'w_08', 2);
          ledgerAdd(s, {
            id: 'lg_yajian_w_08', chain: 'yajian', kind: 'pact', who: 'w_08', name: '哑剑客',
            amount: 1, due: y(s) + 6, scene: 'sword',
            note: '哑剑客把剑押在你这儿，没说他去哪儿',
          });
        },
      },
    ],
  },

  /* ---------- 山脚阿婆：路口那盏灯 ---------- */
  {
    id: 'lg_liudeng_open', once: true, sig: true,
    scenes: ['gate', 'map'],
    ageMin: 20, ageMax: 60,
    title: '路口那盏灯',
    body: '山脚路口的灯不亮了。阿婆把一只油壶塞给你，说她明天下山看眼睛，三天回。「夜里有人下来，看见灯就知道路。」她顿了顿，「也就是个念想。」灯罩的纸糊过两回，边角发黄，油壶的壶嘴缺了一小块。阿婆说完，把灯芯剪短一截，抬头看了看天，山道上已经起了雾。灯座的石头底座上留着几道旧绳痕，阿婆把灯芯剪短一截。',
    opts: [
      {
        t: '替她留三夜（−1 年）',
        ledger: 1,
        res: '第一夜没人。第二夜有野物。第三夜你添了两次油，天快亮时灯自己灭了一回。',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'w_03', 12);
          ledgerAdd(s, {
            id: 'lg_liudeng_w_03', chain: 'liudeng', kind: 'pact', who: 'w_03', name: '山脚阿婆',
            amount: 1, due: y(s) + 6, scene: 'gate',
            note: '你替山脚阿婆在路口留了三夜灯',
          });
        },
      },
      {
        t: '把灯挪到屋檐下',
        res: '你说风大，挪进去省油。她想了想，说：也好。回来时灯还在原处，没人动过。',
        fx: (s) => {
          addFavor(s, 'w_03', -2);
          log(s, 'omen', '路口那盏灯，你挪到了屋檐下。', 'w_03');
        },
      },
      {
        t: '说夜里没人走那条路',
        res: '她把油壶收回去，说：是没人走。第二天她自己下山，走得很早。',
        fx: (s) => {
          addFavor(s, 'w_03', -6);
          log(s, 'omen', '阿婆让你留灯，你说夜里没人走那条路。', 'w_03');
        },
      },
    ],
  },
];

/* =============================== 回响 =============================== */

export const LEDGER_RETURNS_EXT7 = {
  /* ---------- 哑剑客：来讨剑的人 ---------- */
  yajian: [
    {
      title: '来讨剑的人',
      body: (s, e) => `三年过去，剑还在你这里。这天两个人在山门口拦你，其中一个指着你背上：「那柄是他的。他死了，剑归我们。」两人一个高一个矮，高的那个鞋上全是泥，手按在腰间，眼睛盯着剑鞘。山门口来往的弟子停了脚。矮个子脚边搁着一只空布袋，袋口卷着，露出里头半截麻绳。山门石阶上有几道剑痕，被雨水冲得发黑。`,
      opts: [
        {
          t: '不给，跟他们动手（−1 年）',
          res: '你们在溪边动了手。他们走的时候，一个人捂着肋下，说：你等着。溪边的石头被踩翻了，露出一窝湿泥。',
          fx: (s, e) => {
            spend(s, 1);
            addIntent(s, 1);
            addFavor(s, 'w_08', 4);
            log(s, 'deed', '为了哑剑客那柄剑，你在溪边动了手。', 'w_08');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 6, note: '哑剑客的剑你留了三年，没给出去', stage: 1 });
          },
        },
        {
          t: '请执事房来断（−2 灵石）',
          res: '执事看了剑上的铜丝，说这剑有主。那两个人走了，走时多看了你一眼。执事把剑递回来，手指在剑鞘上敲了两下。',
          cond: (s) => (ensure(s).lingshi || 0) >= 2,
          fx: (s, e) => {
            spendLingshi(s, 2);
            addFavor(s, 'w_08', 6);
            gainMerit(s, 6);
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 6, note: '你按规矩把哑剑客的剑留住了', stage: 1 });
          },
        },
        {
          t: '说这剑是我的',
          res: '你说剑是你的。他们围着看了一会儿，走了。山门口的人散了，有人低声嘀咕了一句。',
          fx: (s, e) => {
            addFavor(s, 'w_08', -2);
            e.due = y(s) + 5;
            e.shown = -99;
            log(s, 'omen', '有人来讨哑剑客的剑，你说剑是你的。', 'w_08');
          },
        },
      ],
    },
    {
      title: '两句话',
      body: (s, e) => `哑剑客回来了，比走时瘦，右手少了两根指头。他看你背上的剑，伸手摸鞘上那圈铜丝，退后一步在土里写：「还在。」他的袖口空了一截，断口用旧布包着，指头少的地方结了硬痂。土里的字被风一吹，边缘散了一点。他脚边放着一只旧布包，包角磨破，露出几截铜丝。风把山道上的枯叶吹到他脚边，他没动。`,
      opts: [
        {
          t: '解下来还他',
          res: '他接过去，抽出一寸又合上，写：「谢。」走出几步，回头又写：「下回押你别的。」土里的字被他用鞋底抹平了。',
          fx: (s, e) => {
            addFavor(s, 'w_08', 18);
            gainMerit(s, 10);
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '说剑归我了',
          res: '他看了你一会儿，点头，写：「说好的。」转身走了，没再回头。他断指的袖口在风里空荡荡的。',
          fx: (s, e) => {
            addIntent(s, 2);
            addFavor(s, 'w_08', -6);
            const l = ensure(s);
            if (!l.keepsakes.w08_sword) {
              l.keepsakes.w08_sword = {
                name: '哑剑客的剑', desc: '鞘上一道旧裂，铜丝缠了半边。剑很沉。',
                year: l.year, from: '哑剑客',
              };
            }
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '让他留着，改押别的',
          res: '他把剑推回来，写：「押过了。」三个字写得很正。写完他把手里的土拍干净，才直起身。',
          fx: (s, e) => {
            addFavor(s, 'w_08', 10);
            gainMerit(s, 6);
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],

  /* ---------- 山脚阿婆：灯下有人 ---------- */
  liudeng: [
    {
      title: '灯下有人',
      body: (s, e) => `第二年冬天，路口那盏灯下坐着一个人，二十来岁，鞋上全是泥。他见你过来，先问：这灯是谁点的。他说他在找一个三十年前上山的人。他的鞋帮裂了口，手里攥着一块旧布，灯影落在他脸上，一动一动。路口的风把灯芯吹得偏了一下。`,
      opts: [
        {
          t: '带他去见阿婆（−1 年）',
          res: '阿婆开门看见他，手里的灯差点掉了。她没叫名字，只说：你长这么高了。',
          fx: (s, e) => {
            spend(s, 1);
            addFavor(s, 'w_03', 16);
            gainMerit(s, 12);
            log(s, 'bond', '你把灯下那个人领到了阿婆门口。', 'w_03');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 10, note: '阿婆记着你把那孩子领到她门口', stage: 1 });
          },
        },
        {
          t: '先上山叫阿婆，再扶她下来',
          res: '你跑上山。阿婆走不动，你扶着。灯还亮着，人还在。',
          fx: (s, e) => {
            addFavor(s, 'w_03', 12);
            gainMerit(s, 10);
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 10, note: '你扶着阿婆下到灯下', stage: 1 });
          },
        },
        {
          t: '说这灯跟他无关',
          res: '他站起来，把泥在石阶上蹭了蹭，往山上去了。灯下又空了。',
          fx: (s, e) => {
            addFavor(s, 'w_03', -6);
            e.due = y(s) + 5;
            e.shown = -99;
            log(s, 'omen', '灯下有人问路，你说这灯跟他要找的人无关。', 'w_03');
          },
        },
      ],
    },
    {
      title: '空出来的灯座',
      body: (s, e) => `阿婆把灯座搬到你门前，说眼睛不行了，添不动油。「你替我收着。」灯座上有一圈一圈的烟熏，最深的那圈是新的。灯座底粘着一点干了的油泥，她手指在灯沿上摸了摸，指甲缝里发黑。门口的风把她的头发吹起来。`,
      opts: [
        {
          t: '收下，替你接着点',
          res: '你把灯挂在门边，点起来。她抬头看了很久，说：亮。',
          fx: (s, e) => {
            const l = ensure(s);
            if (!l.keepsakes.granny_lampstand) {
              l.keepsakes.granny_lampstand = {
                name: '阿婆的灯座', desc: '陶的，一圈一圈烟熏。最深那圈是她最后一年添的油。',
                year: l.year, from: '山脚阿婆',
              };
            }
            addFavor(s, 'w_03', 14);
            gainMerit(s, 10);
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '搬回路口，原样支好',
          res: '你把灯座搬回路口，支好，添满油。她站在旁边看你弄，没说话。',
          fx: (s, e) => {
            gainMerit(s, 16);
            addFavor(s, 'w_03', 12);
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '问她等的人回来没有',
          res: '她说回来了。顿了顿又补一句：回来的是他儿子。',
          fx: (s, e) => {
            ensure(s).wu += 2;
            addFavor(s, 'w_03', 8);
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],
};
