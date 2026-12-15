# REPORT_N-15 · 新人物 4 人（第一版 2 人样板）

- 状态：**第一版待反馈**。本批只交 `elder_su`（苏持）与 `herb_keeper`（姜蘅），交完停下等 lead 的 `R-N-15`；`sweeper` / `smith` 待反馈后再写。
- 卡：N-15 ｜ 轨：N ｜ 基线：`origin/main` @ `fced33a` ｜ 分支：`deliver/N-15`
- 人物内容提交：`f6afcc24a89731d6cd9cf1814e03de1a58cdc937`；本报告为随后的 docs 提交。
- 交付文件：
  - `src/data_people_ext3.js`：78 行，新增 2 个完整人物词条及对应 `PEOPLE_ORDER_EXT3` 两项；相对基线 +64 / −2。
  - `docs/handoff/REPORT_N-15.md`：本报告。

## 1. 本批人物清单

| id | 姓名 / 称谓 | scene | art（未改） | invite.need | combat | 本批侧重 |
|---|---|---|---|---:|---|---|
| `elder_su` | 苏持 · 戒律堂首座 | `plaza` | `a_02.png` | 60 | 护 / 12 | 审案重证据，罚后仍照应被处罚的人；铜尺、供词、保书为固定动作与物件 |
| `herb_keeper` | 姜蘅 · 灵植师 | `alchemy` | `a_10.png` | 35 | 援 / 5 | 懂水、土、种子与虫害；惜种、话直，不是青梧式的溪边闲散气质 |

未写 `sweeper`、`smith`，也未把二者加入顺序数组；没有改动 `art`、`name`、既有 28 人或其他 ext 文件。`dsl` 按规范为可选字段，本版未添加。

## 2. 逐条对卡面

- 两人均含：`name,title,role,scene,art,intro,meet,bio,traits,like,hate,lines,gift,invite,join,combat`。
- `bio` 均为 5 段，`at` 依次为 `0/15/35/60/85`，每段有具体物件或动作。
- `lines` 均为五档 `0..4`；`gift` 均含 `like/ok/hate`；`invite` 均含 `need/accept/refuse`；`join` 为一句同行表现；`combat` 均含 `role/power/atk/win/cover`。
- `like/hate` 只使用现有物品 ID：苏持 `charm` / `blood`，姜蘅 `herb` / `blood`。
- 场景均在合法集合内：`plaza`、`alchemy`。
- 未新增物品、系统字段、事件、心事或账本；未改接线，`data_people.js` 现有 ext3 合并逻辑直接生效。

## 3. 自检原始输出

### `node --check src/data_people_ext3.js`

```text
node --check exit=0
```

无语法错误输出。

### 样板结构检查（临时 Node 脚本，未入库）

```text
elder_su: bio=5, lines=5, invite.need=60, combat=护/12, 汉字=588
herb_keeper: bio=5, lines=5, invite.need=35, combat=援/5, 汉字=567
样板结构检查通过：2 人，未加入 sweeper/smith。
```

### `node scripts/validate-content.mjs`（尾部）

```text
-- 7. 数值阈值 / log 类型 --
   [PASS] 1459 项 · 扫描 1459 个 fx · 硬上限 {"favor":20,"merit":30,"lingshi":100,"spendLingshi":100,"span":5,"trib":0.1,"intent":10,"wu":5} · 错误 0 · 提示 0

-- 问题明细 --
   [WARN] EVENTS — 标题重复 2 次：「丹房起火」
   [WARN] LEDGER_RETURNS.med — 第一幕只有 1 个选项挂第二笔（brief 建议 ≥2）

================================================================
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）
================================================================
```

人物段同时显示：`[PASS] 30 项 · PEOPLE_ORDER 13 人 / NPCS 11 人 · 错误 0 · 提示 0`。两条 WARN 均为基线已有的旧提示，本批未新增 WARN。

### `node scripts/sim-events.mjs 40`

```text
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64
事件种类 63，最多：mt_calamity×760 o_pick×480 goal_pick×480 mt_strife×280 s07_stele×40 s09_seventh×40
```

退出码 0，无异常。

### 运行时合并与对话 / 赠礼补充检查（临时 Node 脚本，未入库）

```text
elder_su: favor=8, met=true, talk/gift OK
herb_keeper: favor=8, met=true, talk/gift OK
PEOPLE total=30, ORDER total=13
```

## 4. 与谁有依赖 / 待 lead 定事项

- 无代码依赖：`src/data_people.js` 已在基线末尾导入并合并 `PEOPLE_EXT3` / `PEOPLE_ORDER_EXT3`，本卡未改该文件。
- M-06 负责新人物心事，本卡按任务边界不写 `MINDS`；后续若为苏持、姜蘅接心事，可直接使用这两个 id。
- 请 lead 重点验三点：
  1. 苏持与既有 `elder_03`（执法长老）的区分是否清楚。本版有意把苏持写成“查案卷、作保、留复查余地”的首座，战力定为 `护 / 12`；若希望两人更彻底地文武分途，可再调气质或 `power`。
  2. 姜蘅与陈执事、小满的药圃关系是否合适。本版只在她 60 档小传中让陈执事求一味药引，未占用两人的既有账本或心事。
  3. 邀约门槛暂按人物位置区分：苏持 `60`、姜蘅 `35`。如统一要求新人数值档位，可在放量前调整。

## 5. 已知不足 / 下一步

- 当前仅完成 N-15 的 2 / 4 人，属于预定样板，不是全卡完成。
- 未跑构建、发布或实机；立绘实际裁切与人物面板长文本显示待 lead 实机验收。
- 等 `R-N-15` 反馈后，再按同一手感补 `sweeper`（阿拾，`b_08.png`）与 `smith`（石大壮，`b_09.png`），并更新本报告的数量与自检结果。
- N-16 属于另一文件、另一分支，本批未触碰。
