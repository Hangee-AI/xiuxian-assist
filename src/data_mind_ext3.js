/* 灵墟 · 心事扩展包 3（协作者内容区：M-04 场景轮转补全 + 续章（after 旧链末条，新链 step 1）+ 新人物心事；lead 只做接线）
 *
 * 字段与写法完全照搬 src/data_mind.js 的 MINDS 条目与 data_mind_ext2.js：
 *   { id: 'mx3_<slug>', npc: <people id 或 null>, title, say, call, need: [{key,n,text}], pay: {...}, due, weight, scene?, when?, chain?, step?, after?, next?, keepsake?, party? }
 * need.key 只可用：visit_gate|visit_map|visit_plaza|visit_library|visit_alchemy|visit_sword|visit_realm|visit_tribulation|visit_forest|copy|herb|brew|craft_fu|battle
 * pay 数值：bond 1~3、merit 5~10、karma ±1、log 一句人话；scene 只写 8 场景之一或省略；due 5~12；weight 3~9。
 * 已由 src/life.js 并入 MINDS 总表，写入即生效。
 * 自检：node --check src/data_mind_ext3.js；node scripts/validate-content.mjs；node scripts/sim-events.mjs 40。
 */
export const MINDS_EXT3 = [];
