/* 灵墟 · 心事扩展包 2（协作者内容区：M-03 人物专属心事补全（未覆盖人物 + 新主题）· +18 条；lead 只做接线）
 *
 * 字段与写法完全照搬 src/data_mind.js 的 MINDS 条目（文件头有字段说明）。
 * 结构：{ id: 'mx2_<slug>', npc: <people id 或 null>, title, say, need: [{key,n,text}], pay: {...}, due, weight, scene?, ... }
 * need.key 只可用：visit_gate|visit_map|visit_plaza|visit_library|visit_alchemy|visit_sword|visit_realm|visit_tribulation|visit_forest|copy|herb|brew|craft_fu|battle
 * 已由 src/life.js 并入 MINDS 总表，写入即生效。规范见 docs/COLLAB_BRIEF_FOR_ASSISTANT.md §7 与 docs/handoff/TASKS_MULTI_AGENT.md。
 * 自检：node --check src/data_mind_ext2.js；node scripts/sim-events.mjs 40；临时脚本统计条数/场景分布/id 唯一/need key 合法。
 */
export const MINDS_EXT2 = [
];
