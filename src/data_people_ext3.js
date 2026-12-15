/* 灵墟 · 新人物扩展包 3（协作者内容区：N-15 新人物 4 人：戒律堂首座·苏持 elder_su / 灵植师·姜蘅 herb_keeper / 扫阶童·阿拾 sweeper / 铁匠·石大壮 smith）；lead 只做接线，勿动 data_people.js 里已有的人物）
 *
 * 导出：PEOPLE_EXT3 = { <id>: { ...人物档案... } }；PEOPLE_ORDER_EXT3 = ['<id>', ...]（顺序 = 人物栏/图鉴 CAST 顺序）。
 * 本卡 id 与立绘已由 lead 指定（勿改 id / art / 姓名口径；角色设定见 docs/lore/ 与 TASKS_WAVE4.md）：
 *   elder_su       戒律堂首座·苏持（冷面执尺，管规矩也管人情）  art: 'a_02.png'
 *   herb_keeper    灵植师·姜蘅（药圃里手托灵草的女修）  art: 'a_10.png'
 *   sweeper        扫阶童·阿拾（拿竹帚的小童，什么都听得见）  art: 'b_08.png'
 *   smith          铁匠·石大壮（光膀子抡锤的壮汉，剑冢修剑靠他）  art: 'b_09.png'
 * 档案字段（缺一不可）：name,title,role,scene,art,intro,meet,bio,traits,like,hate,lines,gift,invite,join,combat,dsl（可选）
 *   bio = [{at:0,text},{at:15,text},{at:35,text},{at:60,text},{at:85,text}]（5 段）；lines = {0..4} 五档；
 *   gift = {like,ok,hate}；invite = {need,accept,refuse}；join 一句；combat = {role,power,atk,win,cover}；scene 用 gate/map/plaza/library/alchemy/sword/realm/forest/tribulation。
 * 写入后由 src/data_people.js 末尾并入 PEOPLE / PEOPLE_ORDER。minds 由 M-06 覆盖，本卡只写人物档案本身。
 * 自检：node --check src/data_people_ext3.js；node scripts/validate-content.mjs。
 */
export const PEOPLE_EXT3 = {};
export const PEOPLE_ORDER_EXT3 = [];
