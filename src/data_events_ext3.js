/* 灵墟 · 事件卡扩展包 3（协作者内容区：E-04 第三幕·渡劫前/暮年/回响型 · +30 张；lead 只做接线，勿动 data_act2.js / data_early.js 等已有文件）
 *
 * 写法完全照搬 src/data_act2.js：在数组尾部追加卡，字段只动既有字段。
 * 结构：{ id: 'a2e3_<slug>', once: true, scenes: ['gate'|'plaza'|'map'|'library'|'alchemy'|'sword'|'realm'|'forest'|'tribulation'], ageMin, ageMax, kicker: '第X幕 · 小标题', title, body, opts: [{ t, res, fx }] }
 * 硬性：每张卡必须有代价/取舍（spend(s,1) / 灵石 / 好感− / 业力+ / 失去机会）；数值克制（功德 ≤8、悟 ≤2、业力 ±1、灵石 ±2~4）；log 用 deed/omen/bond/grudge；不新增 NPC/物品/系统字段。
 * 已由 src/life.js 并入 EVENTS 池，写入即生效。规范见 docs/COLLAB_BRIEF_FOR_ASSISTANT.md §7 与 docs/handoff/TASKS_MULTI_AGENT.md。
 * 自检：node --check src/data_events_ext3.js；node scripts/sim-events.mjs 40；临时脚本校验 id 前缀/唯一性/必填字段。
 */
import { ensure, spend, spendLingshi, gainMerit, addLingshi, bond } from './life.js';

const log = (s, kind, text) => {
  const e = ensure(s);
  e.chronicle.push({ year: e.year, kind, text });
};
const mark = (s, k) => {
  ensure(s).story.flags[k] = ensure(s).year;
};

export const EVENTS_EXT3 = [
  {
    id: 'a2e3_boots',
    once: true,
    scenes: ['tribulation'],
    kicker: '第三幕 · 脱鞋',
    ageMin: 50,
    ageMax: 80,
    title: '鞋留在台下',
    body: '台上有个规矩：上去前脱鞋，鞋留在台下的石台上。石台上摆着七八双，都有年头了，有一双还是新的，鞋底没沾过泥。',
    opts: [
      {
        t: '把自己的鞋摆上去（−1 年）',
        res: '鞋跟并齐，鞋尖朝台。摆完你看了很久，才转身上台阶。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 4);
          mark(s, 'a2e3_boots');
          log(s, 'deed', '上台前你把鞋摆在台下的石台上，鞋尖朝台。');
        },
      },
      {
        t: '把那双新的收起来',
        res: '新鞋底下压着一张纸，写着一个名字，纸已经软了。你把它放回原处。',
        fx: (s) => {
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2e3_bootsb');
          log(s, 'deed', '石台上那双新鞋底下压着一张写名字的纸，你放了回去。');
        },
      },
      {
        t: '数一数有几双',
        res: '八双，四双是同一个人的尺码。你数完就下去了，没上台。',
        fx: (s) => {
          gainMerit(s, 3);
          mark(s, 'a2e3_bootsc');
          log(s, 'omen', '你在石台上数了八双鞋，发现四双是同一个人的尺码。');
        },
      },
    ],
  },
];

