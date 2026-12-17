# LX-INT12 · 合流冲突与热文件复核（W5 第 1 批 + I-03）

- 日期：2026-12-17
- 基线：`lingxu/integration` @ `56e379d`（LX-INT11）
- 合流顺序与结果：**按任务给定顺序逐个 `git merge --no-ff`，7 个分支全部 0 文本冲突、0 冲突标记、0 手工改文件**。
- 合并终点：`23f7651`（`Merge deliver/I-03 ...`）

## 1. 冲突统计

| 序 | 输入分支 | 分支头 | 本次合流提交 | Git 文本冲突 | 备注 |
|---:|---|---|---|---:|---|
| 1 | `deliver/W5-C1a` | `541cea1` | `799b23c` | **0** | 6 个 `data_events_ext*.js` + 报告 |
| 2 | `deliver/E-14` | `791e6f1` | `8e277a7` | **0** | 带入 `06e0b4a`（0.3.0 版本号）+ `5e6c969`（W5 派单/上线记录） |
| 3 | `deliver/E-15` | `90c7d76` | `6f448fc` | **0** | 其携带的 `06e0b4a`/`5e6c969` 已在集成线，仅进 E-15 内容 |
| 4 | `deliver/E-16` | `c130c6c` | `5190755` | **0** | 同上，仅进 E-16 内容 |
| 5 | `deliver/W5-C1b` | `0f97818` | `3cd637f` | **0** | 28 个 `data_ledger*` / `data_mind*` 文件 + 报告 |
| 6 | `deliver/P-21` | `364e431` | `5fb16bf` | **0** | 3 个纯文档文件；基线已含 `06e0b4a`/`5e6c969` |
| 7 | `deliver/I-03` | `e783f47` | `23f7651` | **0** | 基于 `56e379d` 切出；仅进 I-03 的 `life.js` / `scenes.js` / `scenes.html` / `test-breaking.mjs` / 截图 / 报告 |

- 冲突标记扫描（`<<<<<<<` / `>>>>>>>` / `=======`，扫 `src`、`index.html`、`scenes.html`、`package.json`、`scripts`）：**0**。
- 合并后工作树在合流点干净（无未合并路径）；`node --check` 全部改动源码通过（见 REPORT §2）。
- 最终相对基线 `git diff --stat 56e379d 23f7651`：**64 files changed, 5017 insertions(+), 533 deletions(-)**。

## 2. 热文件 / 重叠面复核

| 文件/组 | 涉及分支 | 基线状态 | 处置 |
|---|---|---|---|
| `index.html`、`package.json` | E-14/E-15/E-16/P-21 携带的 `06e0b4a` | `56e379d` 未改这两文件 | 干净合并为 `v0.3.0`；无冲突 |
| `docs/handoff/DISPATCH_W5_VISIBLE.md`、`docs/handoff/LEAD_NOTES.md` | E-14 首次带入 `5e6c969`；E-15/E-16/P-21 同源携带 | 基线无此两文件 | 干净合并；内容一致，无重复冲突 |
| `src/data_events_ext2/3/6/9/10/11.js` | W5-C1a（补字，46 卡） | 基线未改 | 仅 W5-C1a 修改；无冲突 |
| `src/data_events_ext12.js` | E-14（+16 卡） | 基线存根 | 仅 E-14 修改；无冲突 |
| `src/data_events_ext13.js` | E-15（+18 卡） | 基线存根 | 仅 E-15 修改；无冲突 |
| `src/data_events_ext14.js` | E-16（+16 卡） | 基线存根 | 仅 E-16 修改；无冲突 |
| `src/data_ledger.js`、`data_ledger_ext*.js`、`data_mind*.js` | W5-C1b（文案补字） | 基线未改 | 仅 W5-C1b 修改；无冲突 |
| `src/life.js`、`src/scenes.js`、`scenes.html` | I-03（破境试炼） | `56e379d` 含 H-07 对 `scenes.js` 的 +1 行；`I-03` 切自 `56e379d` | 合并基为 `56e379d`，仅应用 I-03 的 3 个提交；无冲突 |
| `scripts/test-breaking.mjs` | I-03（新增） | 基线无 | 新增 |
| 文档（`docs/handoff/REPORT_*`、`docs/packaging/P-21-*`） | P-21 及前 4 支 | 各自不同文件/不同章节 | 无冲突 |
| `src/data_events_ext*.js` 之外的其它 `src/` | 无分支改动 | — | 无冲突 |

## 3. 事件卡条数口径复核（重点）

- 三张 W5 事件卡分支各自报告中的 `637→653 / 655 / 653` 是**单分支视角**（各自把别的并行分支新增的卡误计入了自己的基线或只算自己的池）。
- 在最终合并树 `23f7651` 上实测（`src/life.js` 导出 `EVENTS`）：
  - `EVENTS.length = 687`
  - 唯一 id 数 `687`
  - 重复 id 数 `0`
  - W5 新增三池：`ext12 = 16`、`ext13 = 18`、`ext14 = 16`（合计 **50**）
  - 基线 `56e379d` 实测：`EVENTS.length = 637`、唯一 id `637`
  - **637 + 50 = 687，与合并树实测一致，无 id 撞车。**（证据：交付目录 `events-check.txt`）
- W5-C1a 只给现有 46 卡补正文/回响、不增删卡；W5-C1b 只改账本/心事文案、不动事件池；P-21 纯文档；因此条数增量只来自 E-14/15/16 的 50 张。

## 4. 结论

- 7 次合流均无 Git 文本冲突，不需要任何手工解冲突或热文件重写。
- 唯一需要人工核对的是三条分支报告里的 EVENTS 单卡口径；已按合并树实测确认为 **687 / 687 唯一 / 0 重复**。
