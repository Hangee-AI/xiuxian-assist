/* 后山三处试炼与主体之间的那根线。
 *
 * 小游戏不直接改灵墟的账，只留下一枚「印记」：这一世在试炼里走到了哪一层。
 *   sword 剑狱 · abyss 心渊 · trial 试剑坪
 * 印记按 life.bornAt 归属：转世之后 bornAt 换了，旧印记自动作废，
 * 不会把前世的苦功白送成今世的战力。
 *
 * 这里做三件事：
 *   1. 记印记；
 *   2. 把印记折成 0..18 的战力加成（life.trial，power.js 唯一的试炼入口）；
 *   3. 把印记折算成三档「见闻」（life.grants），让 data_trial.js 的卡有开门的钥匙。
 * 见闻只决定「能撞见什么」，具体给什么仍在事件卡里结算；
 * 这样小游戏回响的是内容，不再只是面板上的一个数字。
 */

import { TRAIL_MARKS_KEY as MARK_KEY, SAVE_KEY } from './save-keys.js';
export { MARK_KEY, SAVE_KEY };
export const MARK_KINDS = ['sword', 'abyss', 'trial'];
export const MARK_CAP = { sword: 6, abyss: 6, trial: 3 };

/* 每处门径的三档见闻：印记到线，主体那边就多一张只有这一世能撞见的卡。
 * 名字只作面板展示与卡池开门，数值结算全在 data_trial.js。 */
export const GRANT_TIERS = {
  sword: [
    { at: 1, id: 'sword_echo', name: '剑狱 · 残式' },
    { at: 3, id: 'sword_break', name: '剑狱 · 断锋' },
    { at: 6, id: 'sword_abyss', name: '剑狱 · 剑渊' },
  ],
  abyss: [
    { at: 1, id: 'abyss_reflect', name: '心渊 · 照心' },
    { at: 3, id: 'abyss_calm', name: '心渊 · 定念' },
    { at: 6, id: 'abyss_void', name: '心渊 · 无相' },
  ],
  trial: [
    { at: 1, id: 'trial_quick', name: '试剑坪 · 快剑' },
    { at: 2, id: 'trial_wind', name: '试剑坪 · 听风' },
    { at: 3, id: 'trial_self', name: '试剑坪 · 无我' },
  ],
};

const zeroMarks = () => ({ sword: 0, abyss: 0, trial: 0 });

/** 印记 → 已开的见闻。只读，给面板和抽卡条件用。 */
export function grantsOf(marks) {
  const m = marks || zeroMarks();
  const out = [];
  for (const kind of MARK_KINDS) {
    const v = clampMark(kind, m[kind]);
    for (const t of GRANT_TIERS[kind] || []) if (v >= t.at) out.push({ ...t, kind });
  }
  return out;
}
const clampMark = (kind, v) => Math.max(0, Math.min(MARK_CAP[kind] || 6, Math.round(Number(v) || 0)));

function readStore() {
  try {
    const text = localStorage.getItem(MARK_KEY);
    if (text == null) return { present: false, at: 0, marks: zeroMarks() };
    const raw = JSON.parse(text);
    if (!raw || typeof raw !== 'object') return { present: false, at: 0, marks: zeroMarks() };
    const marks = zeroMarks();
    for (const k of MARK_KINDS) marks[k] = clampMark(k, raw.marks && raw.marks[k]);
    return { present: true, at: Number(raw.at) || 0, marks };
  } catch {
    return { present: false, at: 0, marks: zeroMarks() };
  }
}

function writeStore(at, marks) {
  try {
    localStorage.setItem(MARK_KEY, JSON.stringify({ at, marks }));
  } catch {
    /* 隐私模式写不进去：这一次的印记只在内存里，不影响主体继续玩 */
  }
}

function readSave() {
  try {
    return JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
  } catch {
    return null;
  }
}

/** 三枚印记折成战力加成。剑狱最重（练的是手上的活），试剑坪次之。 */
export function bonusOf(marks) {
  const m = marks || zeroMarks();
  const v =
    clampMark('sword', m.sword) * 1.2 +
    clampMark('abyss', m.abyss) * 1 +
    clampMark('trial', m.trial) * 1.5;
  return Math.max(0, Math.min(24, Math.round(v)));
}

/** 只认当前这一世的印记。bornAt 对不上就当作没去过。 */
export function marksOfSave(save) {
  const l = save && save.life;
  const bornAt = Number(l && l.bornAt) || 0;
  const store = readStore();
  if (!bornAt || store.at !== bornAt) {
    return { marks: zeroMarks(), bonus: 0, bornAt };
  }
  return { marks: store.marks, bonus: bonusOf(store.marks), bornAt };
}

/**
 * 小游戏结算时盖章。只增不减：这一世打出过的最好成绩留在账上。
 * save 可传可不传；不传就自己从灵墟存档里读，顺手把 bornAt 补上，
 * 免得小游戏先开、主体后开时两边认成两个人。
 */
export function recordMark(kind, value, save) {
  if (!MARK_KINDS.includes(kind)) return null;
  let s = save;
  if (!s || typeof s !== 'object') s = readSave();
  let bornAt = 0;
  if (s && typeof s === 'object') {
    if (!s.life || typeof s.life !== 'object') s.life = {};
    if (!Number(s.life.bornAt)) s.life.bornAt = Date.now();
    bornAt = Number(s.life.bornAt) || 0;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(s));
    } catch {
      /* 写不进去时印记仍然按内存里的 bornAt 记 */
    }
  }
  const store = readStore();
  let marks;
  if (!bornAt) {
    marks = store.at === 0 ? Object.assign(zeroMarks(), store.marks) : zeroMarks();
  } else if (store.at === 0 || store.at === bornAt) {
    marks = Object.assign(zeroMarks(), store.marks);
  } else {
    marks = zeroMarks();
  }
  const prev = Number(marks[kind]) || 0;
  marks[kind] = Math.max(prev, clampMark(kind, value));
  writeStore(bornAt, marks);
  return { marks, bonus: bonusOf(marks), gain: marks[kind] - prev, bornAt };
}

/** 只有旧 life.trial、没有 grants 时，按同一折算表反推最接近且不超上限的印记组合。 */
function marksFromBonus(target) {
  const t = Math.max(0, Math.min(24, Math.round(Number(target) || 0)));
  if (!t) return zeroMarks();
  let best = zeroMarks();
  let bestBonus = 0;
  for (let sword = 0; sword <= MARK_CAP.sword; sword += 1) {
    for (let abyss = 0; abyss <= MARK_CAP.abyss; abyss += 1) {
      for (let trial = 0; trial <= MARK_CAP.trial; trial += 1) {
        const m = { sword, abyss, trial };
        const b = bonusOf(m);
        if (b <= t && b > bestBonus) { best = m; bestBonus = b; }
      }
    }
  }
  return best;
}

/** 缺 lingxu.trial.marks.v1 侧键时，从主档里已有的旧字段反推印记，不能拿空侧键覆盖。 */
function legacyMarksFromLife(l) {
  const g = l && l.grants && typeof l.grants === 'object' ? l.grants : null;
  if (g) {
    const m = {
      sword: clampMark('sword', g.sword),
      abyss: clampMark('abyss', g.abyss),
      trial: clampMark('trial', g.trial),
    };
    if (m.sword || m.abyss || m.trial) return m;
  }
  return marksFromBonus(l && l.trial);
}

/** 主体侧每次读档 / 从小游戏回来时调一次：把印记落到 life.trial。 */
export function syncLifeTrial(state) {
  if (!state || typeof state !== 'object') return { marks: zeroMarks(), bonus: 0 };
  if (!state.life || typeof state.life !== 'object') state.life = {};
  const l = state.life;
  if (!Number(l.bornAt)) l.bornAt = Date.now();
  const bornAt = Number(l.bornAt);
  const store = readStore();
  const legacy = !store.present;
  let marks;
  if (legacy) {
    // 老档没有侧键：从 life.grants / life.trial 反推并补写侧键，保留旧档主数据
    marks = legacyMarksFromLife(l);
    writeStore(bornAt, marks);
  } else if (store.at === 0) {
    // 小游戏先写下了无主印记：归给现在这一世
    marks = store.marks;
    writeStore(bornAt, marks);
  } else if (store.at === bornAt) {
    marks = store.marks;
  } else {
    // 前世留下的：不继承，直接换成这一世的白纸
    marks = zeroMarks();
    writeStore(bornAt, marks);
  }
  const prev = l.grants && typeof l.grants === 'object' ? l.grants : null;
  const rose = !prev || MARK_KINDS.some((k) => marks[k] > (Number(prev[k]) || 0));
  const bonus = bonusOf(marks);
  if (legacy || store.at === 0 || store.at === bornAt) {
    // 同一世（含老档刚补侧键那一次）：life.trial / life.grants 是玩家已经吃到的
    // 战力与见闻，只能补高不能清零；换世走下面的归零分支
    l.grants = {
      sword: Math.max(Number(prev && prev.sword) || 0, marks.sword),
      abyss: Math.max(Number(prev && prev.abyss) || 0, marks.abyss),
      trial: Math.max(Number(prev && prev.trial) || 0, marks.trial),
    };
    l.trial = Math.max(Number.isFinite(+l.trial) ? +l.trial : 0, bonus);
  } else {
    // 见闻只存印记层级：卡片的 cond 读它，换世时随 marks 一起归零
    l.grants = { sword: marks.sword, abyss: marks.abyss, trial: marks.trial };
    l.trial = bonus;
  }
  // 刚从小游戏回来的这两年，抽卡会优先把带回来的见闻给你
  if (rose) l.trialAt = Number(l.year) || 0;
  return { marks, bonus: Number(l.trial) || 0, bornAt, grants: grantsOf(marks), fresh: rose };
}

/* 三处小游戏共用的折算，免得几个文件各写一套阈值。 */
export function markFromAbyss({ layer = 1 } = {}) {
  return clampMark('abyss', Math.max(1, Number(layer) || 1));
}

export function markFromSword({ stage = 1 } = {}) {
  return clampMark('sword', Math.max(1, Number(stage) || 1));
}

export function markFromTrial({ cleared = false, seconds = 999 } = {}) {
  if (!cleared) return 0;
  const t = Number(seconds) || 999;
  return clampMark('trial', t <= 60 ? 3 : t <= 90 ? 2 : 1);
}
