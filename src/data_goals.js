/* ===== 此生所求 =====
 * ------------------------------------------------------------
 * 一局需要一个重心。不是「你要变强」，而是「你这辈子想求什么」。
 *
 * 四条愿：结丹、报仇、护山、寻人。
 * 每条愿有自己的期限、进度、两三张只属于它的卡，和一种「没求成」的收场。
 * 它不改现有数值公式，只做三件事：
 *   1. 在十八岁那年问一次，定了就不改；
 *   2. 让对应的卡在合适的时候自己找上来；
 *   3. 到期限时给一个明确的了断——成了，或没成。
 *
 * 愿不是任务清单。它只负责让路上的每一张卡知道：这个人正在往哪儿走。
 */
import {
  ensure,
  daoOf,
  rankOf,
  addIntent,
  addSecBonus,
  addSpanYears,
  addItem,
  addLingshi,
  gainMerit,
  spend,
} from './life.js';

const EVERY = ['gate', 'plaza', 'map', 'library', 'alchemy', 'sword', 'realm', 'forest', 'tribulation'];

const log = (s, kind, text) => {
  const l = ensure(s);
  l.chronicle.push({ year: l.year, kind, text });
};
const karma = (s, n) => {
  const l = ensure(s);
  l.karma = Math.max(0, Math.min(9, (l.karma || 0) + n));
};
const runOf = (s) => ensure(s).run || null;
const setStage = (s, n) => {
  const r = runOf(s);
  if (r) r.stage = n;
};
const setKind = (s, k) => {
  const r = runOf(s);
  if (r) r.kind = k;
};
const targetOf = (s) => (runOf(s) && runOf(s).target) || '那个人';

const pickOne = (list) => list[Math.floor(Math.random() * list.length)];

export const GOALS = {
  /* ================= 结丹 ================= */
  jindan: {
    key: 'jindan',
    name: '结丹',
    motto: '求一个长生',
    line: '在五十岁前结丹。',
    due: 50,
    target: 180,
    progress(s) {
      return Math.min(0.99, daoOf(s) / 180);
    },
    progressLabel(s) {
      return `道行 ${daoOf(s)}/180`;
    },
    check(s) {
      return (ensure(s).realm || 0) >= 2 || rankOf(s).name === '金丹';
    },
    makeTarget() {
      return '';
    },
    doneTitle: '丹成',
    failTitle: '丹未成',
    doneLine: '你在自己定的日子前结了丹。',
    failLine: '你没能结成那颗丹。',
    openLine: '你还没结成那颗丹。',
    resolve(state, ok) {
      return ok
        ? '丹田里那一点光终于稳住了。你睁开眼，山还是那座山，但你看它的方式变了。'
        : '你算着日子，可那一点光始终没有稳住。到最后，你只是比别人多坐了几十年。';
    },
    success(s) {
      addSpanYears(s, 12);
      gainMerit(s, 15);
      log(s, 'deed', '你在自己定的日子前结了丹。');
      return ['寿元 +12 年', '道行 +15'];
    },
    fail(s) {
      addSpanYears(s, -6);
      karma(s, 1);
      log(s, 'omen', '你没能结成那颗丹，心里多了一块石头。');
      return ['寿元 −6 年', '业 +1'];
    },
    epitaph(s) {
      const r = runOf(s);
      return r && r.resolved === 'done'
        ? '你求的长生，先给了你一个开始。'
        : '你到死也没结成那颗丹。';
    },
  },

  /* ================= 报仇 ================= */
  revenge: {
    key: 'revenge',
    name: '报仇',
    motto: '求一个了断',
    line: '在五十五岁前，把当年那件事了断。',
    due: 55,
    progress(s) {
      const r = runOf(s);
      return Math.min(0.99, (r && r.stage ? r.stage : 0) / 3);
    },
    progressLabel(s) {
      const r = runOf(s);
      return `进展 ${r && r.stage ? r.stage : 0}/3`;
    },
    check(s) {
      const r = runOf(s);
      return !!r && (r.stage || 0) >= 3;
    },
    makeTarget() {
      return pickOne(['赵七', '陈九', '吴三', '孙屠', '黑脸李']);
    },
    doneTitle: '了断',
    failTitle: '未了',
    doneLine: '你把当年那件事，走到了一个头。',
    failLine: '当年那件事，到最后也没了。',
    openLine: '当年那件事，你一直记着。',
    resolve(state, ok) {
      const r = runOf(state);
      if (!ok) return `你一直没再见到${targetOf(state)}。有些名字，最后只是名字。`;
      if (r && r.kind === 'spared') return `你见到了${targetOf(state)}，最后没有动手。回来路上，你觉得肩上的东西轻了一点。`;
      return `你见到了${targetOf(state)}。这一回，先倒下的不是你。回来之后，你把那把剑擦了很久。`;
    },
    success(s) {
      const r = runOf(s);
      if (r && r.kind === 'spared') {
        gainMerit(s, 8);
        log(s, 'deed', `你找到了${targetOf(s)}，最后放他走了。`);
        return ['道行 +8'];
      }
      addIntent(s, 2);
      log(s, 'deed', `你找到了${targetOf(s)}，把当年那件事了断了。`);
      return ['剑意 +2'];
    },
    fail(s) {
      ensure(s).wu = Math.max(0, (ensure(s).wu || 0) - 2);
      karma(s, 1);
      log(s, 'omen', `你到最后也没找到${targetOf(s)}。`);
      return ['悟 −2', '业 +1'];
    },
    epitaph(s) {
      const r = runOf(s);
      if (!r || r.resolved !== 'done') return '你记了一辈子，最后什么也没做。';
      return r.kind === 'spared' ? '你找到了他，又把他放走了。' : '你把那件事了断了，但没有轻松多少。';
    },
  },

  /* ================= 护山 ================= */
  guard: {
    key: 'guard',
    name: '护山',
    motto: '求一个守住',
    line: '在六十岁前，替山门挡下三回事。',
    due: 60,
    progress(s) {
      const r = runOf(s);
      return Math.min(0.99, (r && r.stage ? r.stage : 0) / 3);
    },
    progressLabel(s) {
      const r = runOf(s);
      return `挡下 ${r && r.stage ? r.stage : 0}/3 回`;
    },
    check(s) {
      const r = runOf(s);
      return !!r && (r.stage || 0) >= 3;
    },
    makeTarget() {
      return '山门';
    },
    doneTitle: '守住了',
    failTitle: '没守住',
    doneLine: '山门还在。你挡下的那三回，没人全记得。',
    failLine: '你没能把山门守到最后。',
    openLine: '山门还在，但事情没完。',
    resolve(state, ok) {
      return ok
        ? '最后一夜过去，山门还在。第二天早上，扫地的弟子照常把石阶扫了一遍。'
        : '你回头的时候，山门那边的烟还没散。有些东西，守不住就是守不住。';
    },
    success(s) {
      addSpanYears(s, 10);
      gainMerit(s, 25);
      log(s, 'deed', '你替山门挡下了第三回事。山门还在。');
      return ['寿元 +10 年', '道行 +25'];
    },
    fail(s) {
      gainMerit(s, -20);
      karma(s, 2);
      addSpanYears(s, -4);
      log(s, 'omen', '你没能守住山门。');
      return ['道行 −20', '寿元 −4 年', '业 +2'];
    },
    epitaph(s) {
      const r = runOf(s);
      return r && r.resolved === 'done'
        ? '你守住的不是山门，是山门里那些还没走的人。'
        : '山门后来换了地方。你没有跟着去。';
    },
  },

  /* ================= 寻人 ================= */
  find: {
    key: 'find',
    name: '寻人',
    motto: '求一个重逢',
    line: '在六十岁前，找到那个失散的人。',
    due: 60,
    progress(s) {
      const r = runOf(s);
      return Math.min(0.99, (r && r.stage ? r.stage : 0) / 3);
    },
    progressLabel(s) {
      const r = runOf(s);
      return `线索 ${r && r.stage ? r.stage : 0}/3`;
    },
    check(s) {
      const r = runOf(s);
      return !!r && (r.stage || 0) >= 3;
    },
    makeTarget() {
      return pickOne(['阿禾', '阿宁', '石头', '小妹']);
    },
    doneTitle: '找到了',
    failTitle: '没找到',
    doneLine: '你找到了那个人。',
    failLine: '你到最后也没找到那个人。',
    openLine: '你还在找那个人。',
    resolve(state, ok) {
      return ok
        ? `门开了。${targetOf(state)}站在门里，比你记得的老一些，但还认得你。`
        : `你问过很多人，走过很多渡口。${targetOf(state)}这个名字，最后只剩你一个人还记得。`;
    },
    success(s) {
      addSpanYears(s, 8);
      gainMerit(s, 10);
      ensure(s).wu += 3;
      log(s, 'bond', `你找到了${targetOf(s)}。`);
      return ['寿元 +8 年', '道行 +10', '悟 +3'];
    },
    fail(s) {
      ensure(s).wu = Math.max(0, (ensure(s).wu || 0) - 2);
      log(s, 'omen', `你到最后也没找到${targetOf(s)}。`);
      return ['悟 −2'];
    },
    epitaph(s) {
      const r = runOf(s);
      return r && r.resolved === 'done'
        ? '你找到了那个人，也找到了自己这些年为什么没停。'
        : '你找了一辈子。后来别人问你找谁，你只说得出一个名字。';
    },
  },
};

/** 立愿：写在进门之后、择路之前。 */
export function startGoal(state, key) {
  const g = GOALS[key];
  if (!g) return null;
  const l = ensure(state);
  if (l.run) return l.run;
  l.run = {
    key,
    due: g.due,
    stage: 0,
    kind: '',
    target: g.makeTarget ? g.makeTarget() : '',
    resolved: null,
    doneYear: 0,
    at: l.year,
  };
  log(state, 'deed', `你立下此生所求：${g.name}。`);
  return l.run;
}

/** 这一世求的是什么。没立愿就是 null。 */
export function runGoal(state) {
  const l = ensure(state);
  return l.run ? GOALS[l.run.key] || null : null;
}

/** 给 UI 用的一页话：进度、还剩几年、成了没有。 */
export function runInfo(state) {
  const l = ensure(state);
  const g = runGoal(state);
  if (!g || !l.run) return null;
  const r = l.run;
  // 到期但已经做成的人，在开卡之前也该显示「在路上」而不是「没成」：
  // 以 goalEvent 的同一个判定为准（先看做成，再看过期）。
  const status = r.resolved || (g.check(state) ? 'active' : l.year > r.due ? 'failed' : 'active');
  return {
    key: g.key,
    name: g.name,
    motto: g.motto,
    line: g.line,
    due: r.due,
    left: Math.max(0, r.due - l.year),
    pct: status === 'done' ? 1 : g.progress(state),
    label: g.progressLabel(state),
    status,
    target: r.target || '',
    stage: r.stage || 0,
  };
}

/** 结算页 / 命簿上的一句话。 */
export function runVerdict(state) {
  const l = ensure(state);
  const g = runGoal(state);
  if (!g || !l.run) return '';
  const status = l.run.resolved || (g.check(state) ? 'active' : l.year > l.run.due ? 'failed' : 'active');
  if (status === 'done') return `${g.name} · 成了。${g.doneLine}`;
  if (status === 'failed') return `${g.name} · 没成。${g.failLine}`;
  return `${g.name} · 还在路上。${g.openLine}`;
}

/** 结局判语：跟在流派、出身之后。 */
export function runEpitaph(state) {
  const g = runGoal(state);
  return g ? g.epitaph(state) : '';
}

/**
 * 到点或做成时，把结果折成一张卡。
 * 只返回一次：resolved 一落，后面就走普通卡。
 * 结算不在这里落账——卡被 Esc 关掉时，愿还在，下一次还会来；
 * 真正的加减放在选项的 fx/res 里，选过了才算数。
 */
export function goalEvent(state) {
  const l = ensure(state);
  const g = runGoal(state);
  if (!g || !l.run || l.run.resolved) return null;
  const done = !!g.check(state);
  const late = l.year > l.run.due;
  if (!done && !late) return null;
  return {
    id: `g_end_${g.key}_${done ? 'ok' : 'no'}`,
    once: true,
    sig: true,
    noVoice: true,
    scenes: EVERY,
    scene: 'plaza',
    kicker: `此生所求 · ${done ? '了愿' : '未了'}`,
    title: done ? g.doneTitle : g.failTitle,
    body: g.resolve(state, done),
    opts: [
      {
        t: '收下这一页',
        res: (s) => {
          const r = ensure(s).run;
          if (!r || r.resolved) return done ? '这一页翻过去了。' : '这一页也翻过去了。';
          r.resolved = done ? 'done' : 'failed';
          r.doneYear = ensure(s).year;
          const lines = done ? g.success(s) : g.fail(s);
          return (
            (done ? '这一页翻过去了。' : '这一页也翻过去了。') +
            (lines.length
              ? `<br><br><span style="opacity:.55;font-size:12.5px;letter-spacing:.06em">${lines.join('　·　')}</span>`
              : '')
          );
        },
      },
    ],
  };
}

/* 立愿卡：十八岁那年，只问一次。 */
export const GOAL_PICK = {
  id: 'goal_pick',
  once: true,
  sig: true,
  noVoice: true,
  scene: 'plaza',
  scenes: EVERY,
  kicker: '此生所求 · 立愿',
  title: '你这辈子，想求什么',
  body:
    '执事把册子合上，问你：「修行不是一条路走到黑。你总得知道自己要求什么。」<br>' +
    '山风从廊下过，吹动册页。你想起进山那天，自己说过的那句话。<br>案上的墨已经研好，笔尖悬着，执事没有催你，廊外的山风把册页翻过一页，又轻轻落回去。执事把笔搁在砚边，指头在册页上点了一下。廊外的脚步声远了。',
  opts: [
    {
      t: '结丹 · 求一个长生',
      res: '你说：我想活久一点，久到能看见自己走完。执事点点头，在册子边上写了一个「丹」字。',
      fx: (s) => startGoal(s, 'jindan'),
    },
    {
      t: '报仇 · 求一个了断',
      res: '你说：我心里有个人，这辈子总得再见一面。执事没有问是谁，只把笔停了一下。',
      fx: (s) => {
        startGoal(s, 'revenge');
        addIntent(s, 1);
      },
    },
    {
      t: '护山 · 求一个守住',
      res: '你说：我走了这么远，总得有什么东西是我能守住的。执事笑了一下，说这愿最笨，也最难。',
      fx: (s) => {
        startGoal(s, 'guard');
        gainMerit(s, 4);
      },
    },
    {
      t: '寻人 · 求一个重逢',
      res: '你说：我上山之前，有个人没等到我。我得回去找他。执事把册子推回来，说那你去吧。',
      fx: (s) => {
        startGoal(s, 'find');
        ensure(s).wu += 1;
      },
    },
  ],
};

/* ================= 愿里的卡 ================= */

export const GOAL_CARDS = [
  /* ---------------- 结丹 ---------------- */
  {
    id: 'g_jd_1',
    goal: 'jindan',
    once: true,
    ageMin: 20,
    ageMax: 40,
    scenes: EVERY,
    cond: (s) => !!runOf(s) && (runOf(s).stage || 0) === 0,
    kicker: '此生所求 · 结丹',
    title: '丹房缺一味',
    body:
      '丹房的老执事把方子推到你面前，缺一味三年生的赤芍。\n' +
      '「药性不够，丹就虚。你要结丹，这一炉不能省。」他说完，把炉门打开，火光照在你脸上。药柜里赤芍的位置空着，方子边角压着镇纸，炉膛里的火已经生起来。老执事的袖口沾着药末，手指在方子上点了点，等你回话。',
    opts: [
      {
        t: '用自己的寿元养这炉丹（−2 年）',
        res: '你在炉边坐了三天。丹成的时候，你鬓角白了一线。',
        fx: (s) => {
          addSpanYears(s, -2);
          addSecBonus(s, 0.6);
          gainMerit(s, 8);
          setStage(s, 1);
          log(s, 'deed', '你用自己的寿元养了一炉丹。');
        },
      },
      {
        t: '去后山找（−1 年）',
        res: '你在后山转了七天，找到两株赤芍。回来的时候鞋底磨穿了。',
        fx: (s) => {
          spend(s, 1);
          addItem(s, 'herb', 2);
          gainMerit(s, 4);
          setStage(s, 1);
          log(s, 'deed', '你去后山找齐了炼丹的一味药。');
        },
      },
      {
        t: '不炼这一炉',
        res: '你把方子推回去。老执事没劝你，只说：「那你就再等等。」',
        fx: (s) => {
          ensure(s).wu += 1;
          setStage(s, 1);
          log(s, 'deed', '丹房缺一味药，你没有炼那一炉。');
        },
      },
    ],
  },
  {
    id: 'g_jd_2',
    goal: 'jindan',
    once: true,
    ageMin: 32,
    ageMax: 50,
    scenes: EVERY,
    cond: (s) => !!runOf(s) && (runOf(s).stage || 0) === 1,
    kicker: '此生所求 · 结丹',
    title: '结丹前夜',
    body:
      '你能摸到那层门槛了。丹田里的气转了一夜，始终差最后一下。\n' +
      '窗外的天快亮了。你知道，这一夜过去，要么成，要么再等很多年。丹田里的气转了一夜，小腹发暖，后背出了一层薄汗，窗外已经有了鸟声。你把手按在小腹上，那股气抵着掌心，转了一圈又退回去。',
    opts: [
      {
        t: '今夜冲关（−2 年，寿元 −2）',
        res: '你把窗关上，坐到天亮。气终于落进丹田，像一滴水落进井里。',
        fx: (s) => {
          spend(s, 2);
          addSpanYears(s, -2);
          addSecBonus(s, 0.8);
          gainMerit(s, 10);
          setStage(s, 2);
          log(s, 'deed', '结丹前夜，你选择冲关。');
        },
      },
      {
        t: '再等十年',
        res: '你吹了灯。有些关不是靠狠劲过的。',
        fx: (s) => {
          ensure(s).wu += 2;
          addSecBonus(s, 0.3);
          setStage(s, 2);
          log(s, 'deed', '结丹前夜，你选择再等十年。');
        },
      },
      {
        t: '借宗门丹炉（灵石 −20，业 +1）',
        res: '你走了宗门的路子。丹炉是好丹炉，只是从此欠了一份人情。',
        fx: (s) => {
          addLingshi(s, -20);
          addSecBonus(s, 0.6);
          karma(s, 1);
          setStage(s, 2);
          log(s, 'deed', '你借宗门的丹炉冲了一次关。');
        },
      },
    ],
  },

  /* ---------------- 报仇 ---------------- */
  {
    id: 'g_rev_1',
    goal: 'revenge',
    once: true,
    ageMin: 20,
    ageMax: 38,
    scenes: EVERY,
    cond: (s) => !!runOf(s) && (runOf(s).stage || 0) === 0,
    kicker: '此生所求 · 报仇',
    title: '这个名字',
    body: (s) =>
      `山下有人提起一个名字：${targetOf(s)}。你端着碗，手停了一下。\n` +
      '当年那件事，你以为自己已经忘了。原来只是没听见有人提起。',
    opts: [
      {
        t: '追下去（−1 年）',
        res: '你顺着那条线往下问。问到第三个人，终于有人肯给你指一个方向。',
        fx: (s) => {
          spend(s, 1);
          addIntent(s, 1);
          setStage(s, 1);
          log(s, 'deed', `你开始打听${targetOf(s)}的下落。`);
        },
      },
      {
        t: '先记着',
        res: '你把那个名字记在册子最后一页。没有去问，也没有忘。',
        fx: (s) => {
          ensure(s).wu += 1;
          setStage(s, 1);
          log(s, 'deed', `你把${targetOf(s)}的名字记了下来。`);
        },
      },
      {
        t: '算了',
        res: '你把碗放下，说算了。那天晚上你睡得很好，第二天也没有再想起。',
        fx: (s) => {
          gainMerit(s, 8);
          ensure(s).wu += 2;
          setKind(s, 'spared');
          setStage(s, 3);
          log(s, 'deed', `你听见${targetOf(s)}的名字，最后说算了。`);
        },
      },
    ],
  },
  {
    id: 'g_rev_2',
    goal: 'revenge',
    once: true,
    ageMin: 30,
    ageMax: 55,
    scenes: EVERY,
    cond: (s) => !!runOf(s) && (runOf(s).stage || 0) === 1,
    kicker: '此生所求 · 报仇',
    title: '对质',
    body: (s) =>
      `你在一间旧客栈里见到了${targetOf(s)}。他比你记得的瘦，也比你记得的老。\n` +
      '他看见你，没有跑，只是把手放在桌上：「你来了。」',
    opts: [
      {
        t: '动手（剑意 +3，业 +2，寿元 −2）',
        res: '你拔了剑。客栈里很安静，最后只有剑落在地上的声音。',
        fx: (s) => {
          addIntent(s, 3);
          karma(s, 2);
          addSpanYears(s, -2);
          setKind(s, 'killed');
          setStage(s, 3);
          log(s, 'deed', `你亲手了断了${targetOf(s)}。`);
        },
      },
      {
        t: '让他活着（道行 +12）',
        res: '你把剑收回去。他坐了很久，说了一句对不起。你没有回答。',
        fx: (s) => {
          gainMerit(s, 12);
          ensure(s).wu += 2;
          setKind(s, 'spared');
          setStage(s, 3);
          log(s, 'deed', `你见到了${targetOf(s)}，最后让他活着。`);
        },
      },
      {
        t: '转身走',
        res: '你走到门口，听见他在背后叫你的名字。你没有回头。',
        fx: (s) => {
          ensure(s).wu += 1;
          log(s, 'deed', `你见到了${targetOf(s)}，最后转身走了。`);
        },
      },
    ],
  },

  /* ---------------- 护山 ---------------- */
  {
    id: 'g_gu_1',
    goal: 'guard',
    once: true,
    ageMin: 24,
    ageMax: 42,
    scenes: EVERY,
    cond: (s) => !!runOf(s) && (runOf(s).stage || 0) === 0,
    kicker: '此生所求 · 护山',
    title: '山门外的火',
    body:
      '山下的村子起了火。火头顺着风，正往山门这边来。\n' +
      '守门的弟子看着你。按规矩，山门夜里不开。山下的火光映红了半边窗纸，守门弟子手按在门栓上，指节发白。村里的喊声顺着风飘上来，断断续续，夹着木头断裂的响。',
    opts: [
      {
        t: '带人下山救火（−1 年）',
        res: '你带人下去，天亮才回来。村子保住了大半，你的手被烟熏得发黑。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 10);
          setStage(s, 1);
          log(s, 'deed', '山下的村子起火，你带人下去救了一夜。');
        },
      },
      {
        t: '出钱雇人（灵石 −25）',
        res: '你把钱交给村里的人，让他们自己救。火灭了，你站在山门上看了一夜。',
        fx: (s) => {
          addLingshi(s, -25);
          gainMerit(s, 4);
          setStage(s, 1);
          log(s, 'deed', '山下的村子起火，你出了钱。');
        },
      },
      {
        t: '关上山门',
        res: '你让人把山门关上。火光照在门板上，天亮的时候已经熄了。',
        fx: (s) => {
          karma(s, 1);
          log(s, 'deed', '山下的村子起火，你让人关上了山门。');
        },
      },
    ],
  },
  {
    id: 'g_gu_2',
    goal: 'guard',
    once: true,
    ageMin: 36,
    ageMax: 54,
    scenes: EVERY,
    cond: (s) => !!runOf(s) && (runOf(s).stage || 0) === 1,
    kicker: '此生所求 · 护山',
    title: '断粮',
    body:
      '连着两个月没有商队上山，库里的粮只够吃到下个月。\n' +
      '管事的把账本摊开，等你拿主意。库房的钥匙挂在管事腰上，账本摊在案上，最后一行墨迹还没干。管事的指头在粮数上按了按，门外有弟子探头看了一眼。',
    opts: [
      {
        t: '开自己的库（灵石 −15）',
        res: '你把自己的那份拿出来。管事的看着你，最后什么也没说。',
        fx: (s) => {
          addLingshi(s, -15);
          gainMerit(s, 8);
          setStage(s, 2);
          log(s, 'deed', '山上断粮，你开了自己的库。');
        },
      },
      {
        t: '下山借粮（−2 年）',
        res: '你走了两个月的山路，借回三车粮。回来的时候，人瘦了一圈。',
        fx: (s) => {
          spend(s, 2);
          gainMerit(s, 10);
          setStage(s, 2);
          log(s, 'deed', '山上断粮，你下山借回三车粮。');
        },
      },
      {
        t: '先顾自己',
        res: '你把粮留给了自己这一院。别的地方，让他们自己想办法。',
        fx: (s) => {
          ensure(s).wu += 1;
          log(s, 'deed', '山上断粮，你先顾了自己。');
        },
      },
    ],
  },
  {
    id: 'g_gu_3',
    goal: 'guard',
    once: true,
    ageMin: 46,
    ageMax: 60,
    scenes: EVERY,
    cond: (s) => !!runOf(s) && (runOf(s).stage || 0) === 2,
    kicker: '此生所求 · 护山',
    title: '最后一夜',
    body:
      '山门外来了很多人。火把连成一条线，从山脚一直排到半山。\n' +
      '守门弟子问你：开不开阵？山下的火把一眼望不到头，守门弟子的手一直按在阵眼上，额头出汗。风把火把的烟吹上山，你闻得到松脂和铁器的味道。',
    opts: [
      {
        t: '站在山门前（寿元 −3）',
        res: '你在山门前站了一夜。天亮的时候，火把退了。你的头发白了一半。',
        fx: (s) => {
          addSpanYears(s, -3);
          gainMerit(s, 20);
          setStage(s, 3);
          log(s, 'deed', '最后一夜，你一个人站在山门前。');
        },
      },
      {
        t: '用护山大阵（灵石 −30）',
        res: '阵开了。光把整座山罩住，火把在阵外烧到天亮。',
        fx: (s) => {
          addLingshi(s, -30);
          gainMerit(s, 12);
          setStage(s, 3);
          log(s, 'deed', '最后一夜，你开了护山大阵。');
        },
      },
      {
        t: '走',
        res: '你从后山走了。身后的火光烧了一夜，你没有回头。',
        fx: (s) => {
          karma(s, 2);
          log(s, 'deed', '最后一夜，你从后山走了。');
        },
      },
    ],
  },

  /* ---------------- 寻人 ---------------- */
  {
    id: 'g_fi_1',
    goal: 'find',
    once: true,
    ageMin: 22,
    ageMax: 40,
    scenes: EVERY,
    cond: (s) => !!runOf(s) && (runOf(s).stage || 0) === 0,
    kicker: '此生所求 · 寻人',
    title: '半块饼',
    body: (s) =>
      `山下有人说，见过一个带着半块饼的人。那人问起过一座山，问起过一个名字。\n` +
      `你听着，觉得那应该是${targetOf(s)}。`,
    opts: [
      {
        t: '亲自去问（−1 年）',
        res: '你沿着那条路走了一天。问到的人越多，那个人的样子越清楚。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          setStage(s, 1);
          log(s, 'deed', `你开始沿着线索找${targetOf(s)}。`);
        },
      },
      {
        t: '花钱打听（灵石 −12）',
        res: '你把钱给了山下跑腿的人。三天后，有人带回一个渡口的名字。',
        fx: (s) => {
          addLingshi(s, -12);
          setStage(s, 1);
          log(s, 'deed', `你花钱打听${targetOf(s)}的下落。`);
        },
      },
      {
        t: '不问了',
        res: '你把那半块饼的事咽回去。有些名字，问出来也不一定见得到人。',
        fx: (s) => {
          log(s, 'deed', `有人提起${targetOf(s)}，你没有问下去。`);
        },
      },
    ],
  },
  {
    id: 'g_fi_2',
    goal: 'find',
    once: true,
    ageMin: 34,
    ageMax: 52,
    scenes: EVERY,
    cond: (s) => !!runOf(s) && (runOf(s).stage || 0) === 1,
    kicker: '此生所求 · 寻人',
    title: '渡口的名字',
    body: (s) =>
      `你找到一个渡口。撑船的老人说，很多年前是有个叫${targetOf(s)}的人从这里过河。\n` +
      '「往哪边去的，记不清了。只记得那天下雨。」',
    opts: [
      {
        t: '过河（−2 年）',
        res: '你过了河，在对面找了两个月。鞋换了三双，终于又听见那个名字。',
        fx: (s) => {
          spend(s, 2);
          ensure(s).wu += 2;
          setStage(s, 2);
          log(s, 'deed', `你渡过河去找${targetOf(s)}。`);
        },
      },
      {
        t: '托人（灵石 −20）',
        res: '你把名字和钱一起留给老人。第二年春天，有人捎回来一个地址。',
        fx: (s) => {
          addLingshi(s, -20);
          setStage(s, 2);
          log(s, 'deed', `你托人打听${targetOf(s)}，终于有了地址。`);
        },
      },
      {
        t: '回头',
        res: '你在渡口站了一夜，第二天还是回了山。河水照旧流。',
        fx: (s) => {
          log(s, 'deed', `你在渡口站了一夜，没有过河去找${targetOf(s)}。`);
        },
      },
    ],
  },
  {
    id: 'g_fi_3',
    goal: 'find',
    once: true,
    ageMin: 46,
    ageMax: 60,
    scenes: EVERY,
    cond: (s) => !!runOf(s) && (runOf(s).stage || 0) === 2,
    kicker: '此生所求 · 寻人',
    title: '门开的时候',
    body: (s) =>
      `你找到了那扇门。门很旧，门环上有一道你认得的划痕。\n` +
      `你站在门外，听见里面有脚步声。是${targetOf(s)}。`,
    opts: [
      {
        t: '敲门',
        res: '你敲了三下。门开了。你们谁都没有先说话。',
        fx: (s) => {
          gainMerit(s, 8);
          ensure(s).wu += 3;
          setStage(s, 3);
          log(s, 'bond', `你敲开了${targetOf(s)}的门。`);
        },
      },
      {
        t: '在门外站一夜（寿元 +4）',
        res: '你在门外站了一夜。天亮的时候，门自己开了。',
        fx: (s) => {
          addSpanYears(s, 4);
          ensure(s).wu += 1;
          setStage(s, 3);
          log(s, 'bond', `你在${targetOf(s)}的门外站了一夜。`);
        },
      },
      {
        t: '走',
        res: '你把手从门环上收回来。见了又能怎样呢。你转身下山。',
        fx: (s) => {
          log(s, 'deed', `你找到了${targetOf(s)}的门，最后没有敲。`);
        },
      },
    ],
  },
];