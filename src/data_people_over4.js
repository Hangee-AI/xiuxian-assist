/* 灵墟 · 人物深化覆盖包4（协作者内容区：N-12 执法长老 elder_03 / 师叔 lv_04 / 哑剑客 w_08 / 山脚阿婆 w_03）；lead 只做接线，勿改 data_people.js 其它部分）
 *
 * 本文件**只覆盖**已有  人物的字段，不新增人物、不新增 id：
 *   export const PEOPLE_OVER4 = {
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
 * 自检：node --check src/data_people_over4.js；node scripts/validate-content.mjs。
 */
export const PEOPLE_OVER4 = {};
