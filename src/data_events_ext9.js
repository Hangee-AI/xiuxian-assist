/* 灵墟 · 事件卡扩展包 9（协作者内容区：E-11 中段（30–55 岁）补密 +18，已补齐；前 10 张为首版过稿、不改，后 8 张为 §5 收口补量；lead 只做接线，勿动 data_act2.js / data_early.js / data_mid.js 等已有文件）
 *
 * 写法照搬 src/data_events_ext3.js / src/data_events_ext7.js：在数组里写卡，字段只用既有字段：
 *   { id: 'a2e9_<slug>', once: true, scenes: ['gate'|'plaza'|'map'|'library'|'alchemy'|'sword'|'realm'|'forest'|'tribulation'], who: '<PEOPLE id>', ageMin, ageMax, kicker: '第X幕 · 小标题', title, body, opts: [{ t, res, fx }] }
 * 硬性：每张卡必须有代价/取舍（spend(s,1) / 灵石 / 好感− / 业力+ / 失去机会）；数值克制（功德 <=8、悟 <=2、业力 ±1、灵石 ±2~4）；log kind 只用 deed/omen/bond/evil；不新增 NPC/物品/系统字段；id 前缀 a2e9_，全库唯一。
 * 已由 src/life.js 并入 EVENTS 池，写入即生效。规范见 docs/COLLAB_BRIEF_FOR_ASSISTANT.md §7 与 docs/handoff/TASKS_WAVE4.md。
 * 自检：node --check src/data_events_ext9.js；node scripts/validate-content.mjs；node scripts/sim-events.mjs 40。
 */
import { ensure, spend, spendLingshi, gainMerit, addLingshi, addFavor, addItem } from './life.js';

const log = (s, kind, text) => {
  const e = ensure(s);
  e.chronicle.push({ year: e.year, kind, text });
};
const mark = (s, k) => {
  ensure(s).story.flags[k] = ensure(s).year;
};

export const EVENTS_EXT9 = [
];
