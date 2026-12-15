/* 心渊 · 试炼塔
 * 一局不是固定波次，而是一座有岔路的塔：
 * 战 / 精英 / 剑冢试炼 / 镇印 / 奇遇 / 秘宝 / 打坐 / 鬼市 / 心魔
 * 战斗只是其中一种走法，层与层之间由玩家自己选门。
 */

export const ROOM_META = {
  combat: {
    id: 'combat',
    name: '试炼',
    glyph: '战',
    kicker: '剑气未散',
    desc: '心影盘踞此层，杀尽才能继续向下。',
    tag: '杀尽此层',
    danger: 1,
  },
  elite: {
    id: 'elite',
    name: '精英',
    glyph: '煞',
    kicker: '煞气凝形',
    desc: '两三个被心渊养大的强敌，灵砂更多。',
    tag: '强敌镇守',
    danger: 3,
  },
  trial: {
    id: 'trial',
    name: '剑冢试炼',
    glyph: '冢',
    kicker: '剑冢开眼',
    desc: '撑过 24 息不倒下，剑冢自有馈赠。',
    tag: '撑过 24 息',
    danger: 2,
  },
  hold: {
    id: 'hold',
    name: '镇印',
    glyph: '印',
    kicker: '心印镇此',
    desc: '站上剑印守满九息，心影会一波波来夺。',
    tag: '守印九息',
    danger: 2,
  },
  event: {
    id: 'event',
    name: '奇遇',
    glyph: '缘',
    kicker: '心渊有灵',
    desc: '一桩说不清来路的事，等你做决定。',
    tag: '一念之间',
    danger: 0,
  },
  treasure: {
    id: 'treasure',
    name: '秘宝',
    glyph: '宝',
    kicker: '古匣自开',
    desc: '三件遗物，只取其一。',
    tag: '三选一',
    danger: 0,
  },
  rest: {
    id: 'rest',
    name: '打坐',
    glyph: '息',
    kicker: '心渊静了',
    desc: '心渊难得安静片刻。',
    tag: '喘一口气',
    danger: 0,
  },
  shop: {
    id: 'shop',
    name: '鬼市',
    glyph: '市',
    kicker: '灯火未熄',
    desc: '用一路攒下的灵砂，换点能带下去的东西。',
    tag: '灵砂交易',
    danger: 0,
  },
  boss: {
    id: 'boss',
    name: '心魔',
    glyph: '渊',
    kicker: '无相现形',
    desc: '这一局的尽头，是另一个自己。',
    tag: '此局尽头',
    danger: 4,
  },
};

export function towerFloors(diffId) {
  if (diffId === 'short') return 8;
  if (diffId === 'deep') return 16;
  return 12;
}

export function roomMeta(type) {
  return ROOM_META[type] || ROOM_META.combat;
}

/** 每层敌人的等级：随塔层缓慢增长，避免后期一刀一个 */
export function floorEnemyLevel(layer, levelMod, floor) {
  return Math.max(1, Math.round(layer + levelMod + Math.floor((floor - 1) * 0.18)));
}

/** 战斗层编队：随层数逐步加料，尽量让三种基础怪都露面 */
export function combatSpawn(floor, elite = false) {
  const pool = [
    [['shade', 3]],
    [['sword', 2], ['shade', 2]],
    [['spider', 3]],
    [['lantern', 2], ['shade', 2]],
    [['sword', 2], ['spider', 2]],
    [['lantern', 2], ['sword', 2]],
    [['shade', 2], ['spider', 2], ['lantern', 1]],
  ];
  const pick = pool[(floor + (elite ? 3 : 0)) % pool.length];
  const extra = floor >= 4 ? 1 : 0;
  if (elite) {
    return pick.map(([type, n]) => [type, Math.max(1, Math.min(n, 2))]).slice(0, 2);
  }
  return pick.map(([type, n], i) => [
    type,
    n + (i === 0 ? extra : 0) + (floor >= 9 && i === 1 ? 1 : 0),
  ]);
}
