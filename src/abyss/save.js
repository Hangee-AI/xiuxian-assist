/* 灵墟 · 心渊 —— 独立存档
 * 注意：这是秘境 3D 小游戏自己的存档，与外面 2D 仙途的 localStorage 完全隔离。
 * 外面怎么改，都不会影响这里；这里死多少次，也不会扣外面的寿元。
 */
import { ABYSS_SAVE_KEY as KEY, ABYSS_META_VERSION } from '../save-keys.js';
const DIFF_IDS = ['short', 'standard', 'deep'];

const DEFAULT = {
  schemaVersion: ABYSS_META_VERSION,
  seals: 0,        // 道印：跨局保留的元货币
  diff: 'standard',
  // 三档各自记层、最高层和通关次数，互不覆盖
  layers: { short: 1, standard: 1, deep: 1 },
  bests: { short: 0, standard: 0, deep: 0 },
  clears: { short: 0, standard: 0, deep: 0 },
  runs: 0,
  upgrades: { might: 0, body: 0, mind: 0 },
};

function clone(v) {
  return JSON.parse(JSON.stringify(v));
}

function pickDiff(id) {
  return DIFF_IDS.includes(id) ? id : 'standard';
}

export function loadMeta() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (!raw || typeof raw !== 'object') return clone(DEFAULT);

    const meta = {
      ...clone(DEFAULT),
      ...raw,
      // 老档没有版本号；字段迁移完就按当前 schema 落盘。
      schemaVersion: ABYSS_META_VERSION,
      diff: pickDiff(raw.diff),
      layers: { ...DEFAULT.layers, ...(raw.layers || {}) },
      bests: { ...DEFAULT.bests, ...(raw.bests || {}) },
      clears: { ...DEFAULT.clears, ...(raw.clears || {}) },
      upgrades: { ...DEFAULT.upgrades, ...(raw.upgrades || {}) },
    };

    // 旧存档只有单一 layer/best/clears，把它们并进标准档，不让玩家白打
    if (!raw.layers && (raw.layer != null || raw.best != null || raw.clears != null)) {
      meta.layers.standard = Math.max(1, Number(raw.layer) || 1);
      meta.bests.standard = Math.max(0, Number(raw.best) || 0);
      meta.clears.standard = Math.max(0, Number(raw.clears) || 0);
    }
    delete meta.layer;
    delete meta.best;
    return meta;
  } catch {
    return clone(DEFAULT);
  }
}

export function saveMeta(meta) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...meta, schemaVersion: ABYSS_META_VERSION }));
  } catch {
    /* 隐私模式下写不进去就算了，不影响本局 */
  }
}

export function resetMeta() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
  return clone(DEFAULT);
}

export function diffRecord(meta, id = 'standard') {
  const key = pickDiff(id);
  return {
    layer: Math.max(1, Number(meta.layers?.[key]) || 1),
    best: Math.max(0, Number(meta.bests?.[key]) || 0),
    clears: Math.max(0, Number(meta.clears?.[key]) || 0),
  };
}

export const UPGRADES = [
  {
    id: 'might',
    name: '剑魄',
    desc: '每级 +8% 剑伤',
    max: 8,
    cost: (lv) => 30 + lv * 18,
  },
  {
    id: 'body',
    name: '道体',
    desc: '每级 +18 气血上限',
    max: 8,
    cost: (lv) => 30 + lv * 18,
  },
  {
    id: 'mind',
    name: '灵台',
    desc: '每级 +10% 剑意获取，技能冷却 -4%',
    max: 6,
    cost: (lv) => 40 + lv * 22,
  },
];
