A-19 · 12 结局 + 三问 + 判词通审（只报不改）
================================================

仓库：https://github.com/Hangee-AI/xiuxian-assist.git
基线：origin/main @ 432bc8516c15dc54fb8c7bb6798e2a8db24fcfa0
分支：deliver/A-19
日期：2026-12-16

交付物
------
1. docs/handoff/REPORT_A-19.md    审计报告（判定表 / 死路 / 旧档 / 判词演出缺口 / 三问 / 计数）
2. deliver/A-19/probe-a19.mjs     可复现探针（只 import src/life.js，不写源码）
3. deliver/A-19/probe-a19.out     探针原始输出
4. deliver/A-19/README.txt        本文件

复现
----
cd <repo>
node deliver/A-19/probe-a19.mjs > deliver/A-19/probe-a19.out
node --check src/life.js src/scenes.js src/codex.js

审计口径
--------
- 判定条件：S-04 docs/lore/endings-2.md + S-06 docs/lore/endings-2-final.md
- 代码：src/life.js endingOfBase 7183-7331、dirtyOf 7164-7174、darkTrackOf 7177-7181、heirEnding 7334-7347
- 记录：src/scenes.js 4225/4236/4248、6489-6499、6303-6319
- 图鉴：src/codex.js 42-55
- 未跑 audit-story.mjs（缺 public/assets/npc，按 A 轨约定）
- 未跑 build-* / vite / release-check / publish.sh / 部署 / push

结论计数
--------
- 判定条件一致：12/12
- 端到端（条件+定局时刻+图鉴写入+副作用）一致：1/12（仅 out）
- 端到端不一致：11/12
- 正常流程不可达：2/12（well、lamp）
- 图鉴可写入（endings 类）：10/12（well、lamp 无写入点）

最严重 3 个
-----------
1. 定局点仍在 T2（引雷成功），S-06 §1.4 要求 T3（生命结束）；well/lamp 旗标 69/74-75 岁才写，codex 0 写入，死亡页不复述结局。
2. well/lamp 正常流程不可达；只有“不点继续修行、拖到 69/75 再重开渡劫台”的非预期路径能看到，且不写图鉴。
3.「传」把“答完三问未引雷”算成没上台；Q3「修」折 1 年，余寿 1 年时答完即死会误判为传。

未改动
------
src/**、docs/lore/**、任何数据文件、任何判词。
