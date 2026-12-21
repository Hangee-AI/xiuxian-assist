结论：PASS

# REPORT W8-C3 · 试玩汇总脚本 + 模板

- 卡号：W8-C3（1.0.0 发售收口 · 批 1 · C 轨试玩与反馈）
- 分支：`deliver/W8-C3`（基线 `origin/main @ 5908541`）
- 代码/交付提交：`607e2c3344809245e426a01bcaad44fb8158d3e5`（本报告紧随其后提交）
- 验收命令：`node scripts/summarize-playtest.mjs --demo`（exit 0）、空白模板 `--csv=docs/review/w8/playtest/summary-template.csv`（exit 0，输出 BLOCKED）
- 依赖：仅 Node 内置模块（`node:fs`、`node:path`、`node:url`），无外部依赖、无网络请求

---

## 1. 改动文件

| 文件 | 说明 |
|---|---|
| `scripts/summarize-playtest.mjs` | 新增：读 CSV 汇总脚本（完成率 / 首卡时间 / 结局分布 / 卡点 / 评分 / 推荐意愿+NPS+再玩 / Top 问题；无有效样本输出 BLOCKED 数据空缺声明） |
| `docs/review/w8/playtest/README.md` | 新增：汇总骨架说明、字段口径、用法、匿名与红线 |
| `docs/review/w8/playtest/summary-template.csv` | 新增：5 行空白模板（P01–P05 全部 `BLOCKED`），字段与 P-21 观察表 / P-21-v3 汇总模板一致 |
| `docs/review/w8/playtest/demo.csv` | 新增：合成示例数据（`DEMO-合成示例（非真人）`，5 有效 + 1 无效） |
| `docs/review/w8/playtest/demo-report.md` | 新增：`--demo` 运行输出留档（73 行，明确标注合成示例） |

未触碰热文件（`src/scenes.js`、`scenes.html`、`index.html`、`src/life.js`、`scripts/publish.sh`）；未新增依赖/素材；未改路由/存档 key。

---

## 2. 口径与字段对照（先读 P-21 再定字段）

先读 `docs/packaging/P-21-playtest-kit.md`（15 分钟场，v3 主文档）与观察表口径：卡点 / 原话 / 再玩意愿 / 推荐意愿 / NPS / 时长 / 有效性；汇总 CSV 按该文件 §0.1 指向的 `04-summary-template.csv` 列名（**P-21-v3** 表头，已核对 `origin/deliver/W7-F5` 同名模板）：

```text
编号,状态,日期/场次,运行方式,页面显示版本号,浏览器,视口,设备,参加同意,录屏授权,
试玩时长(分:秒),T0,首卡时间,卡点1,卡点2,卡点3,卡点总数,L2,L3,原话,放弃点,
结局,停在哪,再玩意愿,推荐意愿,NPS,界面分,文本分,最想改的一件事,有效/无效原因,缺失项,备注
```

- 主字段与 P-21 观察表逐项对应：`首卡时间`、`卡点1–3（位置（L0–L3））`、`卡点总数/L2/L3`、`原话`、`放弃点`、`结局/停在哪`、`再玩意愿`、`推荐意愿`、`NPS`、`界面分/文本分`、`最想改的一件事`、`有效/无效原因`、`缺失项`。
- 同时兼容 P-21-v2 汇总模板列名别名：`版本号`→`页面显示版本号`、`首卡时间(分:秒)`→`首卡时间`、`界面主观分`→`界面分`、`文本主观分`→`文本分`、`放弃原因/原话`→`原话`、`未达停在哪`→`停在哪`、`愿再来一局`→`再玩意愿`。
- 占位符（`未触发 / 未达 / 未问 / 未放弃（…） / 缺失（原因）/ 不适用`）不计入数值分母；`无效` 场次单列、不计入有效样本；全部 `BLOCKED` 时不计算任何指标。

**遗留说明（如实）**：`main @ 5908541` 上 `P-21-playtest-kit.md` 引用的 `docs/packaging/P-21-v3/*` 文件未随 main 树落地（存在于 `origin/deliver/W7-F5`）；本卡未复制/改动 P-21 文档，只按该观察表字段与 v3 汇总模板列名生成 `summary-template.csv`，并兼容 v2 别名。真人试玩仍 **0/5（BLOCKED）**，未伪造任何真人数据。

---

## 3. 验收逐条对照

| 验收项 | 结果 | 证据 |
|---|---|---|
| `node scripts/summarize-playtest.mjs --demo` 能跑出报告 | **PASS** | exit 0；输出含完成率 / 首卡时间 / 结局分布 / 卡点 / 评分 / 推荐意愿（含 NPS 与再玩）/ Top 问题；完整输出见 [`docs/review/w8/playtest/demo-report.md`](../review/w8/playtest/demo-report.md) |
| 脚本无外部依赖（Node 内置即可） | **PASS** | `grep '^import ' scripts/summarize-playtest.mjs` 仅 `node:fs` / `node:path` / `node:url`；无 package 依赖 |
| CSV 字段与 `docs/packaging/P-21-playtest-kit.md` 观察表对得上 | **PASS** | 表头 = P-21-v3 `04-summary-template.csv` 32 列；对应 §2 对照；脚本兼容 P-21-v2 别名 |
| 示例数据 + `docs/review/w8/playtest/` 骨架 | **PASS** | `README.md`、`summary-template.csv`、`demo.csv`、`demo-report.md` 已交付；模板 P01–P05 = `BLOCKED` |
| 空白模板不造假 | **PASS** | 对 `summary-template.csv` 运行输出 `BLOCKED（无有效样本，不计算指标）` + 数据空缺声明 |
| 报告首行结论 + 分支/commit/文件/输出 | **PASS** | 本文件 |

---

## 4. 命令与输出（证据）

### 4.1 `--demo`

```text
$ cd /workspace/wt-W8-C3
$ node --check scripts/summarize-playtest.mjs
$ echo $?
0

$ node scripts/summarize-playtest.mjs --demo
# 灵墟 · 试玩汇总报告（W8-C3）

> **DEMO 示例数据（合成）**：以下 6 行由 `docs/review/w8/playtest/demo.csv` 生成，仅用于演示汇总脚本；**不是真人试玩数据**，不得作为结论或对外引用。

## 1. 样本与有效性
- 总行数：6
- 有效样本：**5** 人（D01、D02、D03、D04、D05）
- 无效：1 人（D06：无效（中途退出））
- BLOCKED / 未回收：0 行

## 2. 完成率与结局分布
- 首世完成率（走完一世人数 ÷ 有效样本）：**3/5 = 60%**
| 结局 | 人数 | 占比 |
| 未达 | 2 | 40% |
| 碑 | 1 | 20% |
| 还 | 1 | 20% |
| 雷 | 1 | 20% |
- 未完成停在哪 / 原因：舆图：2 人

## 3. 首卡时间
- 首卡时间中位：**0 分 45 秒（45s）**（n=5）
- 范围：0 分 29 秒（29s） – 1 分 04 秒（64s）；均值 0 分 46 秒（46s）

## 4. 卡点
- 卡点总次数：9 次；涉及 5/5 人；L2 4 次 / L3 3 次
- Top 卡点：舆图去处不明 3（其中 L2/L3 2）；命格三选一 2（2）；账本入口找不到 2（2）；下一步不清楚 1（1）；事件卡选项阅读 1（0）

## 5. 评分（0–10）与推荐意愿
- 界面分：中位 7 · 均值 7（n=5）
- 文本分：中位 7 · 均值 7.2（n=5）
- 推荐意愿（会/可能/不会）：会 3 / 可能 1 / 不会 1；愿推荐率（会）=3/5 = 60%
- NPS（0–10）：原始分 8, 6, 9, 9, 4；NPS=0（推荐者 9–10：2 / 被动 7–8：1 / 贬损 0–6：2，n=5）
- 再玩意愿：会 2 / 可能 1 / 已经开了 1 / 不会 1；愿再开=3/5 = 60%

## 6. Top 问题（按影响人数聚类）
| # | 问题类别 | 影响人数 | 提及次数 | 玩家 | 原话（节选） |
| 1 | 新手引导 / 不知道下一步 | 5 | 8 | D01、D02、D03、D04、D05 | 「开头不知道点哪里…」；「命格三张卡看不出区别」；「我不知道下一步该点什么」；「文本太长，开头引导还是有点懵」 |
| 2 | 界面 / 可读性 | 2 | 2 | D02、D04 | 「界面字太小，看久了累」；「界面按钮太小，账本入口找不到」 |
| 3 | 文本 / 剧情 | 1 | 2 | D03 | 「文本太长，开头引导还是有点懵」；「文本挺有味道，但选项有点长」 |
| 4 | 玩法 / 数值 / 节奏 | 1 | 1 | D03 | 「文本挺有味道，但选项有点长」 |
EXIT: 0
```

> 注：以上为节选（完整 73 行见 `docs/review/w8/playtest/demo-report.md`）；`--demo` 报告头部与尾部均明确标注 **合成示例、非真人数据、真人数据收齐前保持 BLOCKED**。

### 4.2 空白模板（P01–P05 BLOCKED）

```text
$ node scripts/summarize-playtest.mjs --csv=docs/review/w8/playtest/summary-template.csv
# 灵墟 · 试玩汇总报告（W8-C3）
> 数据来源：`docs/review/w8/playtest/summary-template.csv`

## 状态：BLOCKED（无有效样本，不计算指标）
- 总行数：5；BLOCKED / 未回收：5；无效：0；有效：0

【数据空缺声明】
收到有效真人试玩记录 0 份，状态：BLOCKED。
未计算完成率、首卡时间、结局分布、卡点、评分、推荐意愿/NPS、Top 问题等任何指标；
未生成玩家结论、Go/No-Go 判断或返修优先级。缺失原因：尚未收到真人记录 / 模板仍为 BLOCKED。
不补、不猜、不生成模拟数据；待用户交回真人原始记录并确认可整理后再汇总。
EXIT: 0
```

### 4.3 依赖检查

```text
$ grep '^import ' scripts/summarize-playtest.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
```

---

## 5. 局限 / 待用户

- 真人试玩 5 人仍未执行（**0/5 BLOCKED**，R-19-04）：`demo.csv` 为合成示例，仅用于验证脚本文法/汇总输出，**不得**作为试玩结论或对外数字。
- 真人记录回来后：按 `docs/review/w8/playtest/README.md` §4 誊抄去标识 CSV 并运行 `--csv=... --out=...`；原始录屏/同意书留本机、不进仓库。
- P-21-v3 文件在 `main` 缺失的问题属 W7-F5 合流遗留，留给 lead/C1 决定是否补入；本卡未改 P-21 文档。
