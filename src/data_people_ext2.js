/* 灵墟 · 新人物扩展包 2（协作者内容区：N-07 新人物 3 人：剑侍/抄书弟子/云游剑客；lead 只做接线，勿动 data_people.js 里已有的 28 人）
 *
 * 导出：PEOPLE_EXT2 = { <id>: { ...人物档案... } }；PEOPLE_ORDER_EXT2 = ['<id>', ...]（列进左侧人物栏与图鉴 CAST 的顺序）。
 * 人物档案字段（与 data_people.js 现有词条完全一致，缺一不可）：
 *   name,title,role,scene,art,intro,meet,bio,traits,like,hate,lines,gift,invite,join,combat,dsl（可选）
 *   bio = [{at:0,text},{at:15,text},{at:35,text},{at:60,text},{at:85,text}]（5 段）；lines = {0:'..',1:'..',2:'..',3:'..',4:'..'}（0..4 五档，按 favors 分档）；
 *   gift = {like,ok,hate}；invite = {need,accept,refuse}；join 一句；combat = {role,power,atk,win,cover}。
 * art 只能从 assets/npc 现有「未占用」文件里选（见 TASKS_WAVE3.md 附表），不得新造图、不得复用已占用文件。
 * 写入后由 src/data_people.js 末尾接线并入 PEOPLE / PEOPLE_ORDER；不要改其它人物词条与 data_people.js 其它部分。
 * 自检：node --check src/data_people_ext2.js；node scripts/validate-content.mjs。
 */
export const PEOPLE_EXT2 = {};
export const PEOPLE_ORDER_EXT2 = [];
