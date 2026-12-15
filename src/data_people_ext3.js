/* 灵墟 · 新人物扩展包 3（协作者内容区：N-15 新人物 4 人：宗主 zongzhu / 藏经阁老执事 lib_clerk / 测灵执事 measure_elder / 丹婆 dan_granny）；lead 只做接线，勿动 data_people.js 里已有的人物）
 *
 * 导出：PEOPLE_EXT3 = { <id>: { ...人物档案... } }；PEOPLE_ORDER_EXT3 = ['<id>', ...]（顺序 = 人物栏/图鉴 CAST 顺序）。
 * 本卡 id 与立绘已由 lead 指定（勿改 id / art / 姓名口径；角色设定见 docs/lore/ 与 TASKS_WAVE4.md）：
 *   zongzhu        宗主  art: 'zongzhu.png'
 *   lib_clerk      藏经阁老执事  art: 'lib_old_clerk.png'
 *   measure_elder  测灵执事  art: 'elder_measure.png'
 *   dan_granny     丹婆  art: 'dan_old_woman.png'
 * 档案字段（缺一不可）：name,title,role,scene,art,intro,meet,bio,traits,like,hate,lines,gift,invite,join,combat,dsl（可选）
 *   bio = [{at:0,text},{at:15,text},{at:35,text},{at:60,text},{at:85,text}]（5 段）；lines = {0..4} 五档；
 *   gift = {like,ok,hate}；invite = {need,accept,refuse}；join 一句；combat = {role,power,atk,win,cover}；scene 用 gate/map/plaza/library/alchemy/sword/realm/forest/tribulation。
 * 写入后由 src/data_people.js 末尾并入 PEOPLE / PEOPLE_ORDER。minds 由 M-06 覆盖，本卡只写人物档案本身。
 * 自检：node --check src/data_people_ext3.js；node scripts/validate-content.mjs。
 */
export const PEOPLE_EXT3 = {};
export const PEOPLE_ORDER_EXT3 = [];
