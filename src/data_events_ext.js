/* 灵墟 · 事件卡扩展包 1（协作者内容区：E-02 第一幕·山门/外门日常/少年（16–35 岁）· +45 张；lead 只做接线，勿动 data_act2.js / data_early.js 等已有文件）
 *
 * 写法完全照搬 src/data_act2.js：在数组尾部追加卡，字段只动既有字段。
 * 结构：{ id: 'a2e1_<slug>', once: true, scenes: ['gate'|'plaza'|'map'|'library'|'alchemy'|'sword'|'realm'|'forest'|'tribulation'], ageMin, ageMax, kicker: '第X幕 · 小标题', title, body, opts: [{ t, res, fx }] }
 * 硬性：每张卡必须有代价/取舍（spend(s,1) / 灵石 / 好感− / 业力+ / 失去机会）；数值克制（功德 ≤8、悟 ≤2、业力 ±1、灵石 ±2~4）；log 用 deed/omen/bond/grudge；不新增 NPC/物品/系统字段。
 * 已由 src/life.js 并入 EVENTS 池，写入即生效。规范见 docs/COLLAB_BRIEF_FOR_ASSISTANT.md §7 与 docs/handoff/TASKS_MULTI_AGENT.md。
 * 自检：node --check src/data_events_ext1.js；node scripts/sim-events.mjs 40；临时脚本校验 id 前缀/唯一性/必填字段。
 */
import { ensure, spend, spendLingshi, gainMerit, addLingshi } from './life.js';

const log = (s, kind, text) => {
  const e = ensure(s);
  e.chronicle.push({ year: e.year, kind, text });
};
const mark = (s, k) => {
  ensure(s).story.flags[k] = ensure(s).year;
};

export const EVENTS_EXT = [
];
