/* 灵墟 · 宗门差事（执事房墙上那一墙纸条）
 * ------------------------------------------------------------
 * 差事不是秘境：不赌命，只赌年头。
 * 接了，先按单子上写的年数从寿元里扣；交账时灵石到手，
 * 走背字的（押车、讨账、镇宅）也可能空着手回来，还带着一身伤。
 * 同一张单子六年内不重复派——执事房也怕人把一件事做出包浆。
 */
import { ensure, addLingshi, gainMerit, daoOf, yearsLeft, initWorld, log, spend } from './life.js';
import { add } from './items.js';
import * as vitals from './vitals.js';

export const CHORES = [
  {
    id: 'yaotian',
    name: '后山药田',
    yrs: 1,
    pay: 4,
    withFolk: true,
    line: '蹲在垄上拔一天草。药苗比人娇，踩倒一株要赔。',
    mat: ['herb', 1],
  },
  {
    id: 'saota',
    name: '扫藏经塔',
    yrs: 1,
    pay: 3,
    merit: 1,
    line: '七层，从下往上扫，再从上面扫下来。执事说这叫「先立后破」。',
  },
  {
    id: 'shouye',
    name: '守山门夜',
    yrs: 1,
    pay: 5,
    risk: 0.15,
    line: '夜里山门有动静。执事只说：站着，别问，也别追出去。',
  },
  {
    id: 'songxin',
    name: '送信下山',
    yrs: 1,
    pay: 5,
    withFolk: true,
    line: '一封没封口的信，送到山脚第三户。路上不许看。',
  },
  {
    id: 'jiaomeng',
    name: '教蒙童识字',
    yrs: 1,
    pay: 4,
    merit: 1,
    line: '山脚学堂缺个识字的，一月三课。孩子们只记得住你的姓。',
  },
  {
    id: 'kanlu',
    name: '替炼器房看炉',
    yrs: 2,
    pay: 9,
    withFolk: true,
    line: '两天两夜，火不能断，人不能睡。中间有人替你，但只替一个时辰。',
  },
  {
    id: 'yache',
    name: '押车下山',
    yrs: 2,
    pay: 10,
    risk: 0.3,
    line: '三车药材，送到山下的镇子。执事说这条道「最近不太平」。',
  },
  {
    id: 'taozhang',
    name: '讨旧账',
    yrs: 2,
    pay: 12,
    risk: 0.35,
    need: 60,
    withFolk: true,
    line: '山下有户人家欠了宗门三年租子。要得回来是本事，要不回来是常事。',
  },
  {
    id: 'zhenzhai',
    name: '去镇上镇宅',
    yrs: 2,
    pay: 13,
    risk: 0.3,
    merit: 2,
    need: 120,
    line: '镇上有间屋子不太干净。给十枚灵石，住一晚，天亮回来就行。',
  },
  /* ---- 下面这批是后加的：原先九张贴在墙上，六年下来只有九种活，
   * 而玩家一年年过的却是这些活。补到十五张，一年里换一张墙，
   * 玩家才觉得"执事房"是个活的地方，而不是一份固定清单。 ---- */
  {
    id: 'shoujian',
    name: '守剑冢',
    yrs: 1,
    pay: 6,
    risk: 0.12,
    line: '剑冢夜里会响。你站着听完，别数，也别回头看是谁。',
  },
  {
    id: 'xiujie',
    name: '修石阶',
    yrs: 1,
    pay: 4,
    merit: 2,
    withFolk: true,
    line: '山门到藏经阁三百级台阶，塌了十七级。石头要用肩抬上去。',
  },
  {
    id: 'daoyuan',
    name: '带新弟子下山',
    yrs: 2,
    pay: 11,
    merit: 3,
    need: 80,
    withFolk: true,
    line: '领两个刚入门的孩子下山见见世面。回来的时候，通常少一个。',
  },
  {
    id: 'kegu',
    name: '替长老看炉',
    yrs: 2,
    pay: 13,
    risk: 0.25,
    need: 150,
    line: '长老闭关，炉子留给你看。火小了自己担着，火大了没人担。',
  },
  {
    id: 'caiguo',
    name: '采灵果',
    yrs: 1,
    pay: 7,
    risk: 0.2,
    mat: ['herb', 2],
    line: '灵果长在崖背，一棵树上只结三颗。摘的时候，蛇也在旁边。',
  },
  {
    id: 'zhenyan',
    name: '镇守山道',
    yrs: 3,
    pay: 26,
    risk: 0.4,
    merit: 4,
    need: 200,
    line: '山道口那间破屋子，住三年。执事说：出事就跑，跑不掉就站着。',
  },
];

const COOLDOWN = 6; // 同一张单子六年内不重复
const SLOT = 4; // 每四年换一墙

const byId = (id) => CHORES.find((c) => c.id === id) || null;

/** 执事房这一墙：三年一换（此处四年），按年份定死，不随点随变。
 *  有些活是替某个人跑的——单子底下压着他的一行小字，跑完这个人会记你的情。 */
export function choresOf(state) {
  const l = ensure(state);
  const pool = CHORES.slice();
  let seed = Math.floor(l.year / SLOT) * 7919 + 13;
  const out = [];
  for (let i = 0; i < 3 && pool.length; i++) {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    out.push({ ...pool.splice(seed % pool.length, 1)[0] });
  }
  const w = initWorld(state);
  const alive = w.folk.filter((f) => f.state === '在山里');
  if (alive.length) {
    for (const c of out) {
      if (!c.withFolk) continue;
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      const f = alive[seed % alive.length];
      c.byId = f.id;
      c.byName = f.name;
      break; // 一墙只挂一张带人情的单子，不铺满
    }
  }
  return out;
}

/** 这一张现在能不能接：能接给个 tag，不能接给理由。 */
export function choreState(state, id) {
  const l = ensure(state);
  const c = byId(id);
  if (!c) return { ok: false, why: '墙上没这张单子。' };
  if (l.chores && l.chores[id] != null && l.year - l.chores[id] < COOLDOWN)
    return { ok: false, why: `这桩活得第 ${l.chores[id] + COOLDOWN} 年才有第二回。`, tag: '还早' };
  if (c.need && daoOf(state) < c.need)
    return { ok: false, why: `这活得有道行 ${c.need} 才压得住。`, tag: `道行 ${c.need}` };
  if (yearsLeft(state) <= c.yrs + 1)
    return { ok: false, why: '剩下的年头不够走这一趟。', tag: '年头不够' };
  if (vitals.tooWeak(state))
    return { ok: false, why: '这个样子走不出山门。先回口气。', tag: '气血不足' };
  return { ok: true, tag: `${c.yrs} 年 · ${c.pay} 灵石` };
}

/** 接了这张单子。先扣年头，再看运气。 */
export function doChore(state, id) {
  const st = choreState(state, id);
  if (!st.ok) return st;
  const l = ensure(state);
  const c = choresOf(state).find((x) => x.id === id);
  if (!c) return { ok: false, why: '这张单子已经揭下来了。' };
  // 差事就是按年头换灵石：走 spend 推年份（raw=true 不叠境界倍率，和闭关破境同口径），
  // 不走 span 扣上限——风险已经在 risk 字段里了（挂彩、半价），别叠两层惩罚。
  spend(state, c.yrs, true);
  l.chores = l.chores || {};
  l.chores[id] = l.year;

  const bad = c.risk ? Math.random() < c.risk : false;
  let pay = c.pay;
  let hurt = 0;
  if (bad) {
    pay = Math.max(1, Math.round(c.pay * 0.5)); // 结算文案写的是「按半价给」，这里就真给一半
    hurt = vitals.hurt(state, c.yrs >= 2 ? 26 : 16, `办差：${c.name}`);
  }
  addLingshi(state, pay);
  let merit = 0;
  if (c.merit && !bad) merit = gainMerit(state, c.merit);
  if (c.mat && !bad) add(state, c.mat[0], c.mat[1]);

  // 替人跑的活：跑成了，这个人记你一次
  let byLine = '';
  if (c.byId) {
    const f = (l.folk || []).find((x) => x.id === c.byId);
    if (f && !bad) {
      f.bond = Math.min(8, (f.bond || 0) + 1);
      f.last = `第 ${l.year} 年，你替他跑了「${c.name}」这一趟。`;
      byLine = `，${f.name}在门口等着，说了句「记着了」`;
      log(state, 'bond', `你替${f.name}跑了「${c.name}」。`, f.id);
    } else if (f) {
      byLine = `。${f.name}没说什么，只把你扶进屋`;
    }
  }

  const head = bad
    ? `「${c.name}」这趟不顺。${hurt ? '你挂着彩回来。' : ''}执事按半价给了 ${pay} 枚灵石${byLine}。`
    : `「${c.name}」交了账，执事数出 ${pay} 枚灵石${merit ? `，另记了 ${merit} 点道行` : ''}${byLine}。`;
  log(state, 'deed', `第 ${l.year} 年，你接了「${c.name}」的差事${bad ? '，办得不太顺' : ''}。`);
  return { ok: true, line: head, pay, merit, bad, hurt };
}
