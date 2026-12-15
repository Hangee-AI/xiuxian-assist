/* 灵墟 · 人物深化覆盖包3（协作者内容区：N-11 守剑人 nvzi / 守台老人 laozu / 沈红绡 lv_02）；lead 只做接线，勿改 data_people.js 其它部分）
 *
 * 本文件**只覆盖**已有  人物的字段，不新增人物、不新增 id：
 *   export const PEOPLE_OVER3 = {
 *     '<people id>': {
 *       bioExtra: [{ at: 40, text: '…' }, { at: 70, text: '…' }],   // 追加小传（按 at 排序；at>=35 不重复）
 *       lines: { 2: '…', 3: '…', 4: '…' },                          // 按亲疏档覆盖台词（0..4）
 *       invite: { need: '…', accept: '…', refuse: '…' },            // 可选：覆盖邀请
 *       join: '…', combat: { role: '…', win: '…' },                  // 可选覆盖
 *       gift: { like: '…', ok: '…', hate: '…' },                     // 可选覆盖
 *     },
 *   };
 * 合并规则（data_people.js 末尾）：bioExtra 追加并重排；对象字段（lines/gift/invite/combat）按键覆盖合并；其它字段整体覆盖。
 * 先读当前 data_people.js 里该人物的原文与 W3 N-08 的深化（若已合入），不要与既有文本重复；语气按 docs/lore/voice-guide.md（L-02）与 ART_DIRECTION。
 * 自检：node --check src/data_people_over3.js；node scripts/validate-content.mjs。
 */
export const PEOPLE_OVER3 = {};
