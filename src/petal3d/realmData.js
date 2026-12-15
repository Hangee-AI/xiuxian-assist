/* 风回原 · 十二洞天的名与位（纯数据，2D 版的存档也读它，别 import 任何场景代码）。 */
export const REALMS = [
  { id: 'peak', x: 0, z: -700, title: '云上钓台', line: '钓竿不见饵，线垂进云里。', hint: '最高的那座峰顶，有人钓过云。' },
  { id: 'mound', x: 700, z: -320, title: '万剑朝宗', line: '碑后剑最密，像都在等号令。', hint: '剑冢残碑的背面，剑插得最深。' },
  { id: 'trib', x: 560, z: 480, title: '雷池旧痕', line: '石台中央焦黑一圈，雨洗不掉。', hint: '渡劫台的丹炉旁边，站着看看。' },
  { id: 'gate', x: -140, z: 640, title: '阶前问山', line: '石阶十级，第三级断了一角。', hint: '山门牌坊下的石阶，低头看看。' },
  { id: 'west', x: -1300, z: 0, title: '西海听涛', line: '涛声到半空就散了，只剩风。', hint: '西边海崖的尽头，再往前就没有地了。' },
  { id: 'south', x: 200, z: 1300, title: '南屿石滩', line: '滩上卵石都是圆的，磨了很久。', hint: '岛南边的海缘，有一片石头滩。' },
  { id: 'spring', x: -260, z: 180, title: '泉眼无声', line: '泉很小，绕过它就是河了。', hint: '河谷的源头在山坳里，飞慢一点。' },
  { id: 'north', x: 0, z: -1250, title: '北湾雾渡', line: '雾里停着一叶旧筏，缆绳还系着。', hint: '主峰背后北边的海湾，雾浓。' },
  { id: 'chess', x: 950, z: -100, title: '松下棋局', line: '残局没收，白子赢了一目。', hint: '剑冢山东坡的松林里，有一局没下完的棋。' },
  { id: 'hut', x: -450, z: -550, title: '石隐故居', line: '墙只剩半人高，门还立着。', hint: '主峰西边的山坳里，住过一位隐士。' },
  { id: 'flower', x: -60, z: 420, title: '花底潜龙', line: '花旋成一圈，像水底的涡。', hint: '花甸谷心最深处的花，开得不太一样。' },
  { id: 'sail', x: 1100, z: 700, title: '东矶残帆', line: '帆早烂了，桅杆还直着。', hint: '东南角伸进海里的石矶上，立着一根桅。' },
];

export const REALM_IDS = REALMS.map((r) => r.id);
export const REALM_TITLES = Object.fromEntries(REALMS.map((r) => [r.id, r.title]));
