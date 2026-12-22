/* ===== G-11 · 五幕目标 =====
 * 这一世不是只有一条飘忽的「下一步」。山门、内门、山底、井口、台上，
 * 每一幕给一个能用既有账目验出来的达成条件：境、人情、账、图鉴、结局线。
 *
 * 不新增人物 / 物品 / 系统字段：
 *   - 进度全部从 life 既有字段现算（realm / people.favor / ledgerDone / seen / story.flags）；
 *   - 「已结算」「字卡已看」只往既有的 l.seen 记两个键，老档没有就按未达成算；
 *   - 奖励走既有入口（道行 / 灵石 / 悟 / 寿元），不另开系统。
 */
import {
  ensure,
  daoOf,
  realmIndex,
  gainMerit,
  addLingshi,
  addSpanYears,
  log,
  EVENTS,
} from './life.js';
import { PEOPLE } from './data_people.js';
import { RIVAL_ID, RIVAL_DEF } from './data_chapters.js';

const CN_NO = ['一', '二', '三', '四', '五'];
const DONE_KEY = (id) => `actgoal_done_${id}`;
const SHOWN_KEY = (id) => `actgoal_shown_${id}`;

let eventIdSet = null;
function seenEventCount(state) {
  const l = ensure(state);
  if (!eventIdSet) eventIdSet = new Set((EVENTS || []).map((e) => e && e.id).filter(Boolean));
  let n = 0;
  for (const id of Object.keys(l.seen || {})) if (eventIdSet.has(id)) n += 1;
  return n;
}

function personLabel(state, id) {
  if (!id) return '';
  const l = ensure(state);
  if (PEOPLE && PEOPLE[id] && PEOPLE[id].name) return PEOPLE[id].name;
  if (id === RIVAL_ID && RIVAL_DEF && RIVAL_DEF.name) return RIVAL_DEF.name;
  const folk = (l.folk || []).find((f) => f && f.id === id);
  if (folk && folk.name) return folk.name;
  return id;
}

function topFavor(state) {
  const l = ensure(state);
  let best = { id: '', name: '', favor: 0 };
  for (const [id, p] of Object.entries(l.people || {})) {
    const favor = Number(p && p.favor) || 0;
    if (favor > best.favor) best = { id, name: personLabel(state, id), favor };
  }
  return best;
}

function resolveOf(state) {
  const l = ensure(state);
  const f = (l.story && l.story.flags) || {};
  return f.resolve || '';
}

function resolveLine(state) {
  const v = resolveOf(state);
  if (v === 'up') return '「我上去。」掌门点点头，像早就知道你会这么说。后山的风把井口的白气吹到你脚边。';
  if (v === 'flee') return '「我不去。」掌门看了你很久，把册子合上。山上的灯，从这一夜起不再替你留。';
  if (v === 'swap') return '「换一个人上去。」掌门的册子翻到赵阈那一页，压平了。你把袖口拢好，没再说话。';
  if (v === 'cut') return '「地脉能不能不填。」掌门第一次露出惊讶的表情，低声说：那得用你自己的道行，一滴不剩。';
  return '你在后山答了那句话。';
}

export const ACT_GOALS = [
  {
    id: 'gate',
    no: 1,
    name: '山门',
    hook: '境',
    title: '踏入筑基',
    line: '把道行攒到 80，回道观洞府点「破境」。',
    reward: '寿元 +3 · 道行 +12',
    progress(state) {
      const l = ensure(state);
      if (realmIndex(state) >= 1) return { cur: 80, max: 80, done: true };
      const dao = daoOf(state);
      return { cur: Math.min(80, dao), max: 80, done: false };
    },
    remaining(state) {
      const l = ensure(state);
      if (realmIndex(state) >= 1) return '已踏入筑基。';
      const dao = daoOf(state);
      if (dao >= 80) return '道行够了：现在去舆图「洞府」点「破境」（闭关 15 年）。';
      return `还差 ${80 - dao} 道行：闭关、跑腿或奇遇都能攒；攒到 80 再回洞府破境。`;
    },
    rewardFx(state) {
      const span = addSpanYears(state, 3);
      const merit = gainMerit(state, 12);
      return [`寿元 +${span} 年`, `道行 +${merit}`];
    },
    doneTitle: '门里换了一块匾',
    doneBody() {
      return '你在洞府里关到第十五天早上，膝上那口气终于沉进丹田。执事房把名册翻到新的一页，你的名字挪到内门那一栏，墨迹还没干。';
    },
  },
  {
    id: 'inner',
    no: 2,
    name: '内门',
    hook: '人情',
    title: '处成一位交心的人',
    line: '把一位在册人物的亲疏处到 60（点「人物」看进度）。',
    reward: '道行 +12 · 悟 +1',
    progress(state) {
      const best = topFavor(state);
      const cur = Math.min(60, best.favor);
      return { cur, max: 60, done: best.favor >= 60, best };
    },
    remaining(state) {
      const best = topFavor(state);
      if (best.favor >= 60) return '已有一位交心的人。';
      if (!best.id || best.favor <= 0) return '还没和谁说过话：去舆图热点见人，或在「人物」页点「访友」。';
      return `${best.name} 亲疏 ${best.favor}/60，还差 ${60 - best.favor} 点：去「人物」访友，或送他爱惜的东西。`;
    },
    rewardFx(state) {
      const merit = gainMerit(state, 12);
      const l = ensure(state);
      l.wu = (l.wu || 0) + 1;
      return [`道行 +${merit}`, '悟 +1'];
    },
    doneTitle: '夜里有人替你留灯',
    doneBody(state) {
      const best = topFavor(state);
      const who = best.name || '那人';
      return `${who}在你出门时，把廊下那盏灯拨亮了一分。你回来得晚，灯还亮着，窗台上留了半碗凉茶。`;
    },
  },
  {
    id: 'abyss',
    no: 3,
    name: '山底',
    hook: '账',
    title: '了结两笔因果账',
    line: '在「因果」页把到期的账划掉两笔（欠、恩、仇、约都算）。',
    reward: '灵石 +15 · 道行 +15',
    progress(state) {
      const l = ensure(state);
      const n = Object.keys(l.ledgerDone || {}).length;
      return { cur: Math.min(2, n), max: 2, done: n >= 2 };
    },
    remaining(state) {
      const l = ensure(state);
      const n = Object.keys(l.ledgerDone || {}).length;
      if (n >= 2) return '账页已经划掉两笔。';
      if (n <= 0) return '还没划掉一笔：点顶部「因果」翻账，到期后当面了结第一笔。';
      return `已了结 ${n}/2 笔，还差 ${2 - n} 笔：去「因果」页，或到场景里撞见那个人。`;
    },
    rewardFx(state) {
      const lingshi = addLingshi(state, 15);
      const merit = gainMerit(state, 15);
      return [`灵石 +${lingshi}`, `道行 +${merit}`];
    },
    doneTitle: '账页合上两回',
    doneBody() {
      return '两笔账都划掉了。你把册子合上，砚台里的墨已经干成一层薄壳。抽屉里多出十五枚灵石，压着那本册子。';
    },
  },
  {
    id: 'well',
    no: 4,
    name: '井口',
    hook: '图鉴',
    title: '命簿里记下二十张奇遇',
    line: '去各处热点走走或「游历」，把奇遇图鉴集到 20 张。',
    reward: '悟 +1 · 灵石 +12',
    progress(state) {
      const n = seenEventCount(state);
      return { cur: Math.min(20, n), max: 20, done: n >= 20 };
    },
    remaining(state) {
      const n = seenEventCount(state);
      if (n >= 20) return '奇遇图鉴已经记够二十张。';
      return `已记 ${n}/20 张，还差 ${20 - n} 张：点场景热点，或点「游历」换一处走走。`;
    },
    rewardFx(state) {
      const l = ensure(state);
      l.wu = (l.wu || 0) + 1;
      const lingshi = addLingshi(state, 12);
      return ['悟 +1', `灵石 +${lingshi}`];
    },
    doneTitle: '册子厚了一指',
    doneBody() {
      return '夜里翻命簿，新见的奇遇一页页夹在里头，纸角都卷了。你数到第二十张，把册子合上，按了按封皮。';
    },
  },
  {
    id: 'stage',
    no: 5,
    name: '台上',
    hook: '结局线',
    title: '在后山问话里定下去路',
    line: '活到 52 岁后，去「游历」推主线到后山问话，答上、退、换、封。',
    reward: '寿元 +4 · 道行 +20',
    progress(state) {
      const done = !!resolveOf(state);
      return { cur: done ? 1 : 0, max: 1, done };
    },
    remaining(state) {
      const l = ensure(state);
      if (resolveOf(state)) return '这一世的去路已经定了。';
      if (l.year < 52) return `还差 ${52 - l.year} 年：先照常过日子，52 岁后山那场问话会来。`;
      if (!(l.story && l.story.seen && l.story.seen.s13_truth)) {
        return '下一步：点「游历」推主线，一直走到后山那场问话。';
      }
      return '下一步：在后山问话里答一句上、退、换、封。';
    },
    rewardFx(state) {
      const span = addSpanYears(state, 4);
      const merit = gainMerit(state, 20);
      return [`寿元 +${span} 年`, `道行 +${merit}`];
    },
    doneTitle: '你把那句话说了出口',
    doneBody(state) {
      return resolveLine(state);
    },
  },
];

/** 只看条件，不结算：当前幕、进度（x/y）、还差什么、达成给什么。 */
export function actGoalInfo(state) {
  const l = ensure(state);
  const items = ACT_GOALS.map((g) => {
    const p = g.progress(state);
    const done = !!l.seen[DONE_KEY(g.id)];
    return {
      id: g.id,
      no: g.no,
      name: g.name,
      hook: g.hook,
      title: g.title,
      line: g.line,
      reward: g.reward,
      cur: p.cur,
      max: p.max,
      pct: p.max > 0 ? Math.min(100, Math.round((p.cur / p.max) * 100)) : 0,
      met: !!p.done,
      done,
      remaining: g.remaining(state),
    };
  });
  const idx = items.findIndex((it) => !it.done);
  const doneCount = items.filter((it) => it.done).length;
  return {
    no: idx === -1 ? ACT_GOALS.length : idx + 1,
    name: idx === -1 ? '五幕已走完' : items[idx].name,
    actLabel: idx === -1 ? '五幕已走完' : `第${CN_NO[idx]}幕 · ${items[idx].name}`,
    current: idx === -1 ? null : items[idx],
    items,
    doneCount,
    allDone: idx === -1,
  };
}

/** 顺序结算：只认当前未结算的那一幕，条件一满足就记账、发奖、落字卡。 */
export function actGoalsTick(state) {
  const l = ensure(state);
  const out = [];
  for (const g of ACT_GOALS) {
    const key = DONE_KEY(g.id);
    if (l.seen[key]) continue;
    const p = g.progress(state);
    if (!p.done) break;
    l.seen[key] = l.year;
    const bits = g.rewardFx ? g.rewardFx(state) : [];
    log(state, 'deed', `第${g.no}幕 · ${g.name}：${g.title}（${g.reward}）`);
    out.push({
      id: g.id,
      no: g.no,
      name: g.name,
      actLabel: `第${CN_NO[g.no - 1]}幕 · ${g.name}`,
      title: g.doneTitle,
      body: g.doneBody(state),
      reward: g.reward,
      bits,
    });
  }
  return out;
}

/** 达成字卡：一世只弹一次。返回下一张该看的，没有就返回 null。 */
export function actCardFor(state) {
  const l = ensure(state);
  for (const g of ACT_GOALS) {
    if (!l.seen[DONE_KEY(g.id)]) return null;
    if (!l.seen[SHOWN_KEY(g.id)]) {
      return {
        id: g.id,
        no: g.no,
        actLabel: `第${CN_NO[g.no - 1]}幕 · ${g.name}`,
        kicker: `本世目标 · 第${CN_NO[g.no - 1]}幕达成`,
        title: g.doneTitle,
        body: g.doneBody(state),
        reward: g.reward,
      };
    }
  }
  return null;
}

export function markActCardShown(state, id) {
  const l = ensure(state);
  const g = ACT_GOALS.find((x) => x.id === id);
  if (g) l.seen[SHOWN_KEY(g.id)] = l.year || 0;
}
