/* 灵墟 · 双人关系扩展包（协作者内容区：N-14 3 对双人线）；lead 只做接线。
 *
 * 写法照搬 src/data_people.js 的 PAIR_BONDS（导出 PAIR_BONDS_EXT）：
 *   { '<idA>|<idB>': { tone: 'warm'|'awkward', name: '…', gain: 1.1~1.25, tick: 1|-1, note: '…', lines: { join, patrol, battle, part, ease? } } }
 * 本卡三对（两端均已在 PEOPLE，且 PAIR_BONDS 里没有同名 pair）：
 *   'baitang|qingwu' 白棠 × 青梧 / 'nvzi|peiqi' 守剑人 × 裴七 / 'shen|zhao' 沈三 × 赵阈
 * 已有 pair 勿重复：chen|xiao、laozu|zhao、baitang|shen、qingwu|xiao、baitang|nvzi、fu|peiqi、chen|jiangyi。
 * 由 data_people.js 末尾并入 PAIR_BONDS，写入即生效。
 * 自检：node --check src/data_people_pair_ext.js；node scripts/validate-content.mjs。
 */
export const PAIR_BONDS_EXT = {
  'baitang|qingwu': {
    tone: 'warm', name: '剑与半篮药', gain: 1.15, tick: 1,
    note: '白棠练剑嫌青梧慢，青梧洗药嫌白棠急。去剑冢那天，一个认路，一个清草，谁也没催谁。',
    lines: {
      join: '白棠把剑一提：「跟得上就跟。」青梧已经把篮子挎好，走在前头带路。',
      patrol: '青梧蹲下认草，白棠把碑前的草一把把清干净。两个人各干各的，倒比说话快。',
      battle: '白棠的剑从正面压过去，青梧一捧药粉撒在侧面——这回没撒自己一手。',
      part: '白棠先下山。走出几步，回头把剑换了个肩，等她跟上来。',
    },
  },

  'nvzi|peiqi': {
    tone: 'awkward', name: '不必还', gain: 0.9, tick: -1,
    note: '裴七替人送一柄旧剑上剑冢，守剑的人不收谢，也不说收下没有。他下山前三回回头，那柄剑已经插回土里。',
    lines: {
      join: '裴七把旧剑用布裹好，横在担子前头。她看了一眼，转身往风口走，没问他从哪儿来。',
      patrol: '上风口的路窄，裴七走前头，拿扁担把两边的草拨开。她跟在后面，一步没踩偏。',
      battle: '裴七横担一挡，她的剑从担子底下递出去——一个笨，一个快，竟接上了。',
      part: '裴七把空担子换了个肩，想说句什么，最后只拱了拱手。',
      ease: '后来他扁担上的绳结松了，她蹲下替他系紧，站起来就走。裴七没道谢——她也没等。',
    },
  },

  'shen|zhao': {
    tone: 'awkward', name: '留底', gain: 1.05, tick: -1,
    note: '沈三被除了名，空鞘照样背着；赵阈找碑上被磨掉的名字，一个都不肯漏。两人凑到一页册子前，谁也不先提上头那两个字。',
    lines: {
      join: '赵阈把册子往中间挪了挪。沈三坐下，鞘横在两人中间，谁也没翻第一页。',
      patrol: '一路没人说话。走到碑前，两个人同时停住，又同时往边上让了半步。',
      battle: '赵阈抬手挡了半下，沈三横鞘磕在对面腕上——一个守，一个不拔剑。',
      part: '赵阈把册子合上。沈三站起来，鞘里的石子响了一声。',
      ease: '后来赵阈把「除名」两个字也抄进留底。沈三看见了，没让擦，只说：「抄小点。」',
    },
  },
};
