/* 心渊的三档：不是同一套波次调数值，而是三种长度的局。
 * 短局给第一次进来的人，标准是主菜，深潜给愿意多坐一会儿的人。
 * 记录、层数、结算奖励都各算各的。
 */
export const DIFFICULTIES = {
  short: {
    id: 'short',
    name: '短局',
    sub: '八层 · 约 6 分钟',
    levelMod: -1,
    sealMul: 0.8,
    outer: { lingshi: 2, wu: 1 },
  },
  standard: {
    id: 'standard',
    name: '标准',
    sub: '十二层 · 约 10 分钟',
    levelMod: 0,
    sealMul: 1,
    outer: { lingshi: 3, wu: 1 },
  },
  deep: {
    id: 'deep',
    name: '深潜',
    sub: '十六层 · 约 15 分钟',
    levelMod: 1,
    sealMul: 1.35,
    outer: { lingshi: 5, wu: 2 },
  },
};

export function difficultyOf(id) {
  return DIFFICULTIES[id] || DIFFICULTIES.standard;
}

export function buildWaves(id) {
  const common = {
    short: [
      { label: '第一重 · 心影', spawn: [['shade', 3]] },
      { label: '第二重 · 剑魇', spawn: [['shade', 2], ['sword', 2]] },
    ],
    standard: [
      { label: '第一重 · 心影', spawn: [['shade', 3]] },
      { label: '第二重 · 剑魇', spawn: [['shade', 2], ['sword', 2]] },
      { label: '第三重 · 蚀念', spawn: [['sword', 2], ['spider', 3]] },
    ],
    deep: [
      { label: '第一重 · 心影', spawn: [['shade', 3]] },
      { label: '第二重 · 剑魇', spawn: [['shade', 2], ['sword', 3]] },
      { label: '第三重 · 蚀念', spawn: [['sword', 3], ['spider', 3]] },
      { label: '第四重 · 万念', spawn: [['shade', 3], ['sword', 2], ['spider', 3]] },
    ],
  };
  const waves = (common[id] || common.standard).slice();
  waves.push({ label: '心渊之主 · 无相', boss: true });
  return waves;
}
