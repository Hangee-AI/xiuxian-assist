/* 灵墟 · 新人物扩展包 4（协作者内容区：N-16 新人物 4 人：外宗来客·洛清 noble_lady / 红刀·宋绫 red_blade / 画师·顾青 painter / 夜行·阿九 night_walker）；lead 只做接线，勿动 data_people.js 里已有的人物）
 *
 * 导出：PEOPLE_EXT4 = { <id>: { ...人物档案... } }；PEOPLE_ORDER_EXT4 = ['<id>', ...]（顺序 = 人物栏/图鉴 CAST 顺序）。
 * 本卡 id 与立绘已由 lead 指定（勿改 id / art / 姓名口径；角色设定见 docs/lore/ 与 TASKS_WAVE4.md）：
 *   noble_lady     外宗来客·洛清（白衣华服的别宗贵客，来意不明）  art: 'c_06.png'
 *   red_blade      红刀·宋绫（红褐短打、提刀大笑的走镖女侠）  art: 'c_07.png'
 *   painter        画师·顾青（青衫执笔，替人画舆图与遗像）  art: 'c_08.png'
 *   night_walker   夜行·阿九（黑纱蒙面，夜里替人送东西）  art: 'c_09.png'
 * 档案字段（缺一不可）：name,title,role,scene,art,intro,meet,bio,traits,like,hate,lines,gift,invite,join,combat,dsl（可选）
 *   bio = [{at:0,text},{at:15,text},{at:35,text},{at:60,text},{at:85,text}]（5 段）；lines = {0..4} 五档；
 *   gift = {like,ok,hate}；invite = {need,accept,refuse}；join 一句；combat = {role,power,atk,win,cover}；scene 用 gate/map/plaza/library/alchemy/sword/realm/forest/tribulation。
 * 写入后由 src/data_people.js 末尾并入 PEOPLE / PEOPLE_ORDER。minds 由 M-06 覆盖，本卡只写人物档案本身。
 * 自检：node --check src/data_people_ext4.js；node scripts/validate-content.mjs。
 */
export const PEOPLE_EXT4 = {};
export const PEOPLE_ORDER_EXT4 = [];
