/* 灵墟 ⇄ 心渊 的桥。
 * 入口（山门外的 3D 灵墟）与心渊（独立动作小游戏）共用同一套 localStorage：
 *   - 心渊只读灵墟的灵根 / 佩剑 / 功德，折算成一局开场的「共鸣」；
 *   - 心渊把最后一趟写进 LAST_RUN_KEY，入口据此发里程碑功德；
 *   - 周常灵石/悟的挂账仍走 outerReward.js，两边各领各的，不互相覆盖。
 * 这里不引 three / DOM，两个构建都能安全打包。
 */

import { marksOfSave } from '../trial_marks.js';
import {
  SAVE_KEY,
  ABYSS_SAVE_KEY,
  ABYSS_LASTRUN_KEY,
  ABYSS_LASTRUN_VERSION,
} from '../save-keys.js';

// 键名统一从 save-keys.js 取，保留旧导出名给调用方。
export const OUTER_KEY = SAVE_KEY;
export const ABYSS_META_KEY = ABYSS_SAVE_KEY;
export const LAST_RUN_KEY = ABYSS_LASTRUN_KEY;

const SWORD_IDS = ['duanshui', 'fenxin', 'wufeng'];
const DIFF_IDS = ['short', 'standard', 'deep'];

const SWORD_RES = {
  duanshui: {
    name: '断水 · 一线',
    desc: '剑伤 +6% · 暴击 +5% · 闪身耗气 -10%',
    mul: { damage: 1.06, dodgeCost: 0.9 },
    add: { crit: 0.05 },
  },
  fenxin: {
    name: '焚心 · 燃血',
    desc: '剑伤 +12% · 气血上限 -8',
    mul: { damage: 1.12 },
    hp: -8,
  },
  wufeng: {
    name: '无锋 · 厚土',
    desc: '气血上限 +24 · 受伤 -6%',
    mul: { damageTaken: 0.94 },
    hp: 24,
  },
};

export function readOuterProfile() {
  let raw = {};
  try {
    raw = JSON.parse(localStorage.getItem(OUTER_KEY) || '{}') || {};
  } catch {
    raw = {};
  }
  const spirit = raw.spirit && typeof raw.spirit === 'object' ? raw.spirit : null;
  return {
    merit: Math.max(0, Number(raw.merit) || 0),
    sword: SWORD_IDS.includes(raw.sword) ? raw.sword : null,
    spirit,
    done: raw.done && typeof raw.done === 'object' ? raw.done : {},
  };
}

/** 与入口的 rankOf 保持同一套门槛，避免两边说法对不上。 */
export function outerRank(merit) {
  const m = Math.max(0, Number(merit) || 0);
  if (m >= 113) return { id: 'huashen', name: '化神' };
  if (m >= 109) return { id: 'yuanying', name: '元婴' };
  if (m >= 105) return { id: 'jindan', name: '金丹' };
  if (m >= 90) return { id: 'zhuji', name: '筑基' };
  return { id: 'lianqi', name: '练气' };
}

/** 灵根品质 → 一点开局的底气。没有灵根也给一条凡身共鸣，别让人空着手。 */
function spiritBoon(spirit) {
  if (!spirit) {
    return { id: 'spirit-none', name: '凡身 · 未测', desc: '气血上限 +6', hp: 6 };
  }
  const q = String(spirit.quality || '');
  const root = String(spirit.root || '无名灵根');
  if (q.includes('天')) {
    return {
      id: 'spirit-heaven',
      name: `灵根 · ${root}`,
      desc: '气血上限 +18 · 剑意获取 +20%',
      hp: 18,
      add: { energyGain: 0.2 },
    };
  }
  if (q.includes('上')) {
    return {
      id: 'spirit-high',
      name: `灵根 · ${root}`,
      desc: '气血上限 +12 · 剑意获取 +10%',
      hp: 12,
      add: { energyGain: 0.1 },
    };
  }
  if (q.includes('中')) {
    return { id: 'spirit-mid', name: `灵根 · ${root}`, desc: '气血上限 +8', hp: 8 };
  }
  return {
    id: 'spirit-misc',
    name: `灵根 · ${root}`,
    desc: '气血上限 +4 · 剑伤 +2%',
    hp: 4,
    mul: { damage: 1.02 },
  };
}

function rankBoon(merit) {
  const r = outerRank(merit);
  if (r.id === 'huashen') {
    return {
      id: 'rank-huashen',
      name: '化神 · 雷息',
      desc: '剑伤 +5% · 气血上限 +14',
      hp: 14,
      mul: { damage: 1.05 },
    };
  }
  if (r.id === 'yuanying') {
    return { id: 'rank-yuanying', name: '元婴 · 婴变', desc: '暴击 +3%', add: { crit: 0.03 } };
  }
  if (r.id === 'jindan') {
    return { id: 'rank-jindan', name: '金丹 · 丹成', desc: '剑伤 +3%', mul: { damage: 1.03 } };
  }
  if (r.id === 'zhuji') {
    return { id: 'rank-zhuji', name: '筑基 · 灵台', desc: '气血上限 +8', hp: 8 };
  }
  return null;
}

function readRawSave() {
  try {
    const raw = JSON.parse(localStorage.getItem(OUTER_KEY) || 'null');
    return raw && typeof raw === 'object' ? raw : null;
  } catch {
    return null;
  }
}

/** 后山试炼留下的印记：同一世在剑狱/心渊/试剑坪练过的手上功夫，
 *  进心渊时会跟着人一起下来。前世的不算（marksOfSave 认 bornAt）。 */
function trialEcho() {
  const r = marksOfSave(readRawSave());
  if (r.bonus <= 0) return null;
  const hp = Math.max(1, Math.round(r.bonus * 0.6));
  const mul = 1 + Math.min(0.09, r.bonus * 0.0035);
  return {
    id: 'trial-echo',
    name: '后山印记',
    desc: `气血上限 +${hp} · 剑伤 +${Math.round((mul - 1) * 100)}%`,
    hp,
    mul: { damage: mul },
  };
}

/** 把灵墟的进度翻译成一局心渊的开场共鸣。 */
export function resonanceFor(outer = readOuterProfile()) {
  const boons = [spiritBoon(outer.spirit)];
  if (outer.sword && SWORD_RES[outer.sword]) {
    boons.push({ id: `sword-${outer.sword}`, ...SWORD_RES[outer.sword] });
  }
  const rb = rankBoon(outer.merit);
  if (rb) boons.push(rb);
  const te = trialEcho();
  if (te) boons.push(te);
  const rank = outerRank(outer.merit);
  const swordName = outer.sword
    ? { duanshui: '断水', fenxin: '焚心', wufeng: '无锋' }[outer.sword]
    : '未择剑';
  return {
    title: `${rank.name} · ${swordName}`,
    rank,
    boons,
  };
}

/** 在 hero.reset() 之前调用：maxHp 会在 reset 里按 mods 重算。 */
export function applyResonance(mods, boons) {
  if (!mods || !boons) return;
  for (const b of boons) {
    if (b.hp) mods.maxHp = (mods.maxHp || 0) + b.hp;
    if (b.add) {
      for (const [k, v] of Object.entries(b.add)) mods[k] = (mods[k] || 0) + v;
    }
    if (b.mul) {
      for (const [k, v] of Object.entries(b.mul)) {
        mods[k] = (mods[k] == null ? v : mods[k] * v);
      }
    }
  }
}

export function readAbyssRecord() {
  let raw = {};
  try {
    raw = JSON.parse(localStorage.getItem(ABYSS_META_KEY) || '{}') || {};
  } catch {
    raw = {};
  }
  const bests = raw.bests && typeof raw.bests === 'object' ? raw.bests : {};
  const clears = raw.clears && typeof raw.clears === 'object' ? raw.clears : {};
  const best = DIFF_IDS.reduce((n, id) => Math.max(n, Number(bests[id]) || 0), 0);
  const cleared = DIFF_IDS.reduce((n, id) => n + Math.max(0, Number(clears[id]) || 0), 0);
  return {
    seals: Math.max(0, Number(raw.seals) || 0),
    runs: Math.max(0, Number(raw.runs) || 0),
    best,
    cleared,
    diff: DIFF_IDS.includes(raw.diff) ? raw.diff : 'standard',
  };
}

export function recordAbyssRun(run = {}) {
  const data = {
    schemaVersion: ABYSS_LASTRUN_VERSION,
    victory: !!run.victory,
    layer: Math.max(1, Math.floor(Number(run.layer) || 1)),
    floorCount: Math.max(1, Math.floor(Number(run.floorCount) || 1)),
    kills: Math.max(0, Math.floor(Number(run.kills) || 0)),
    shards: Math.max(0, Math.floor(Number(run.shards) || 0)),
    time: Math.max(0, Math.round(Number(run.time) || 0)),
    diff: DIFF_IDS.includes(run.diff) ? run.diff : 'standard',
    at: Date.now(),
  };
  try {
    localStorage.setItem(LAST_RUN_KEY, JSON.stringify(data));
  } catch {
    /* 忽略隐私模式 */
  }
  return data;
}

export function readLastRun() {
  try {
    const raw = JSON.parse(localStorage.getItem(LAST_RUN_KEY) || 'null');
    if (!raw || typeof raw !== 'object') return null;
    return {
      // 老档没有版本号，读出来就按当前 schema 交给调用方。
      schemaVersion: ABYSS_LASTRUN_VERSION,
      victory: !!raw.victory,
      layer: Math.max(1, Number(raw.layer) || 1),
      floorCount: Math.max(1, Number(raw.floorCount) || 1),
      kills: Math.max(0, Number(raw.kills) || 0),
      shards: Math.max(0, Number(raw.shards) || 0),
      time: Math.max(0, Number(raw.time) || 0),
      diff: DIFF_IDS.includes(raw.diff) ? raw.diff : 'standard',
      at: Number(raw.at) || 0,
    };
  } catch {
    return null;
  }
}

/** 心渊里的「归灵墟」：优先关掉自己这一页，再把结果告诉还开着的大门。
 *  从后山秘境的 iframe 里进来时，「归」是回秘境，不是回灵墟。 */
export function returnToLingxu() {
  let embedded = false;
  try {
    embedded = window.parent && window.parent !== window;
  } catch {
    embedded = false;
  }
  const from = new URLSearchParams(location.search).get('from');
  if (embedded) {
    try {
      window.parent.postMessage({ type: 'backhill:game-return', game: 'abyss' }, location.origin);
    } catch {
      /* 父页不可达时退回下面的跳转 */
    }
    return;
  }
  if (from === 'backhill') {
    location.href = './backhill.html';
    return;
  }
  /* 从 2D 灵墟秘境面板另开一页进来：回到秘境门口，不把人扔进 3D 主城。 */
  if (from === 'lingxu2d') {
    try {
      if (window.opener && !window.opener.closed) {
        window.opener.postMessage({ type: 'lingxu:abyss-return' }, location.origin);
        window.close();
        setTimeout(() => {
          location.href = './scenes.html?scene=realm';
        }, 120);
        return;
      }
    } catch {
      /* 打不开父页就退回直接跳转 */
    }
    location.href = './scenes.html?scene=realm';
    return;
  }
  try {
    if (window.opener && !window.opener.closed) {
      window.opener.postMessage({ type: 'lingxu:abyss-return' }, location.origin);
      window.close();
      setTimeout(() => {
        location.href = './index.html?from=abyss#auto';
      }, 120);
      return;
    }
  } catch {
    /* 跨域打开时退回直接跳转 */
  }
  location.href = './index.html?from=abyss#auto';
}
