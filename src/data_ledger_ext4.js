/* ===== 因果账 · 扩展包 4（协作者内容区：C-04 赵阈 zhao（内门） / 沈红绡 lv_02（江湖客）；lead 只做接线，勿动 data_ledger.js 里已有的链）=====
 *
 * 这个文件是给「内容协作者」写新因果链的地方，结构完全照搬 src/data_ledger.js：
 *   - 每条链 = 一张开头卡（LEDGER_OPENERS_EXT4）+ 两次回响（LEDGER_RETURNS_EXT4[chain]）。
 *   - 开头卡在普通事件池里出现，选完用 ledgerAdd 记一笔账；
 *   - 第一次回响把账收一半，并用 next() 把下一笔挂上（stage:1）；
 *   - 第二次回响收束这条线（ledgerSettle 清账）。
 *   - 现成范例：src/data_ledger.js 的 night 链（开头 lg_night_open / 回响 night[0] night[1]）。
 *   - 已有链：lend/med/night/save/grudge/swordlend/herbhelp/jiangdan/coal/rub/boy/tea；C-01~C-03 的链名以 grep 为准。建议链名 zhaokeep / hongxiao。
 * 已由 src/life.js 合并进 LEDGER_OPENERS / LEDGER_RETURNS，写入即生效。
 * 写作规范、禁区、自检命令与报告格式见 docs/COLLAB_BRIEF_FOR_ASSISTANT.md 与 docs/handoff/TASKS_MULTI_AGENT.md。
 * 新增链前先 grep 一遍 id / chain 名，避免重名；写完跑 `node --check src/data_ledger_ext4.js`。
 */
import {
  ensure, ledgerAdd, ledgerSettle, addLingshi, spendLingshi, addItem, gainMerit, log, addFavor, spend,
  addSpanYears, addTribBoost, addIntent,
} from './life.js';

const y = (s) => ensure(s).year;
const nm = (e) => (e && (e.name || (e.who ? e.who : '那个人'))) || '那个人';
const next = (s, e, patch) => ledgerAdd(s, {
  // 与开头卡同前缀，账本里一眼看得出是同一条线
  id: `lg_${e.chain}_${e.who || 'x'}_${(patch.stage || 1) + 1}`,
  chain: e.chain,
  kind: patch.kind || 'favor',
  who: e.who,
  name: e.name,
  amount: patch.amount || 1,
  due: y(s) + (patch.years || 8),
  scene: e.scene || 'any',
  note: patch.note,
  stage: patch.stage || 1,
  branch: patch.branch !== undefined ? patch.branch : e.branch,
});

/* 开头卡。示例结构（不要直接照抄文本）：
 * {
 *   id: 'lg_<chain>_open', once: true, sig: true,
 *   scenes: ['forest', 'map', 'gate'], ageMin: 20, ageMax: 60,
 *   title: '……', body: '……（2~4 句，具体物 + 具体处境）',
 *   opts: [
 *     { t: '……（−1 年）', ledger: 1, res: '……',
 *       fx: (s) => { spend(s, 1); addFavor(s, 'who_id', 10); ledgerAdd(s, { id: 'lg_<chain>_<who>', chain: '<chain>', kind: 'favor', who: 'who_id', name: '……', amount: 1, due: y(s) + 6, scene: 'forest', note: '……' }); } },
 *     { t: '……', res: '……', fx: (s) => { ... } },   // 有代价/有收益的另一种做法
 *     { t: '……', res: '……', fx: (s) => { ... } },   // 拒绝/避开，也要有代价（好感−、失机会、留个记性）
 *   ],
 * }
 */
export const LEDGER_OPENERS_EXT4 = [];

/* 回响。示例结构：
 * {
 *   '<chain>': [
 *     { title: '……', body: (s, e) => `……`, opts: [
 *       { t: '……', res: '……', fx: (s, e) => { addFavor(s, 'who_id', 16); gainMerit(s, 8); log(s, 'bond', '……', 'who_id'); ledgerSettle(s, e.id); next(s, e, { kind: 'favor', amount: 2, years: 10, note: '……', stage: 1 }); } },
 *       { t: '……', res: '……', fx: (s, e) => { ... } },
 *       { t: '……（让他再欠几年）', res: '……', fx: (s, e) => { e.due = y(s) + 5; e.shown = -99; log(s, 'omen', '……', 'who_id'); } },
 *     ] },
 *     { title: '……', body: (s, e) => `……`, opts: [ ...（第二幕收束：ledgerSettle；不再 next） ] },
 *   ],
 * }
 */
export const LEDGER_RETURNS_EXT4 = {};
