/* 灵墟 · 双人关系扩展包（协作者内容区：N-14 3 对双人线）；lead 只做接线。
 *
 * 写法照搬 src/data_people.js 的 PAIR_BONDS（导出 PAIR_BONDS_EXT）：
 *   { '<idA>|<idB>': { tone: 'warm'|'awkward', name: '…', gain: 1.1~1.25, tick: 1|-1, note: '…', lines: { join, patrol, battle, part } } }
 * 硬性：两端都必须是已存在的人物 id（PEOPLE）；PAIR_BONDS 里还没有该 pair（先 grep pairKey 排序后的 "a|b"）；3 对。
 * 建议 pair（可换，先查重）：'chen|shen'、'baitang|nvzi' 已有勿重复；推荐：'chen|zhouyan'、'peiqi|nvzi'、'qingwu|baitang'。
 * 由 data_people.js 末尾并入 PAIR_BONDS，写入即生效。
 * 自检：node --check src/data_people_pair_ext.js；node scripts/validate-content.mjs。
 */
export const PAIR_BONDS_EXT = {};
