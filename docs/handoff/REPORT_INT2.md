# REPORT_INT2 · 灵墟集成分支 LX-INT2（G-06 + W4-TXT）

- 日期：2026-12-17
- 集成分支：`lingxu/integration`
- 起点：`b2b94d1`（LX-INT 合流完成）
- 终点：`deliver/W4-TXT` @ `407ec1b`（含 G-06 @ `747852a`）
- 结论：**合并为纯 fast-forward，0 冲突、0 人工解冲突**；全部门禁保持全绿；40 世中位 **113 张卡 / 20,501 字 / 纯阅读 45.6 分钟 / 含决策 60.6 分钟**，与 W4-TXT 交付逐项一致，没有密度或时长回退。对照「≥80 张 / 60–90 分钟」：卡数达标，含决策口径刚过下限，**纯阅读口径 45.6 分钟仍未到 60 分钟**（差 14.4 分钟），该缺口继承自 W4-TXT 内容量，不是本次合并引入。

---

## 1. 合流结果

| 项目 | 内容 |
|---|---|
| 起点 | `lingxu/integration` @ `b2b94d1` |
| 输入 1 | `deliver/G-06` @ `747852a`（`f73deb4` 排期功能 + `747852a` 报告；父 `b2b94d1`） |
| 输入 2 | `deliver/W4-TXT` @ `407ec1b`（`a8cdc49` 正文加厚 + `407ec1b` 报告；父 `747852a`） |
| 合入方式 | `git merge --ff-only 407ec1b`（快进） |
| 冲突 | **0 文件**（无冲突标记，`git diff --check b2b94d1..407ec1b` 无输出） |
| 净变化 | **51 files changed, 1315 insertions(+), 504 deletions(-)** |
| 文件构成 | G-06：`src/life.js`、`src/scenes.js`、`scripts/sim-pace.mjs`、`docs/handoff/REPORT_G-06.md`；W4-TXT：46 个 `src/data_*.js` + `src/life.js` 正文、`docs/handoff/REPORT_W4-TXT.md` |

- 祖先关系：`b2b94d1` ← `747852a` ← `407ec1b`，三方线性，无既有改动分叉，故 `lingxu/integration` 上的既有内容全部原样保留。
- 冲突清单见 `CONFLICTS.md` 第 10 节（LX-INT2：fast-forward，无冲突、无人工解冲突）。
- A-19R：`/trae/shared/agv2_f15dc815ec75bb45107e3bf6787ec4890bc54a10/A-19R/` 不存在，按任务卡约定跳过，无 P0 修补项。

---

## 2. 全门禁复跑（合流后 `lingxu/integration`）

环境：Node v22.23.4，仓库 `/workspace/xiuxian-assist` @ `lingxu/integration`（fast-forward 后代码树 = `407ec1b`）。

| 门禁 | 结果 | 原始输出摘要 |
|---|---|---|
| `node --check src/life.js src/scenes.js scripts/sim-pace.mjs` | PASS | 0 error |
| `validate-content` | PASS（exit 0） | `汇总：ERROR 0 · WARN 2` / `全绿：内容校验通过（退出码 0）` |
| `test-ledger` | PASS | `===== 222 PASS / 0 FAIL =====` |
| `test-duel` | PASS | `===== 115 PASS / 0 FAIL =====` |
| `test-alchemy` | PASS | `===== 125 PASS / 0 FAIL =====` |
| `test-shijing` | PASS | `===== 125 PASS / 0 FAIL =====` |
| `test-fates` | PASS | `===== 87 PASS / 0 FAIL =====` + `命格验收通过。` |
| `test-codex` | PASS | `===== 80 PASS / 0 FAIL =====` |
| `test-actions` | PASS | `===== 75 PASS / 0 FAIL =====` + `年度行动验收通过。` |
| `test-first-hour` | PASS | `PASS 88 · FAIL 0 · WARN 1`（WARN：Ⅲ-7 陈执事记忆点在自然排期里不可靠，既有项） |
| `test-endings` | PASS | `===== 41 PASS / 0 FAIL =====` |
| `test-save` | PASS | `===== 15 PASS / 0 FAIL =====` |
| `check-chain` | PASS（exit 0） | `OK 剑狱账只多一行、runs 只 +1（同年的年度杂记另计）` |

门禁数字与任务卡要求逐项一致：222 / 115 / 125 / 125 / 87 / 80 / 75 / 88/0/1 / 41 / 15 / check-chain 0。

---

## 3. 40 世节奏（`node scripts/sim-pace.mjs --runs=40`）

口径：seed base `20261216`，`density-report` 同口径 + G-06 年拍余事；450 字/分，含决策/转场每卡 +8 秒（6s 决策 + 2s 转场）。逐世数据见复跑 TSV（主仓与干净 clone md5 相同：`11503961242944b43741e9431543ea1f`）。

### 3.1 合流后四个中位（40 世）

| 指标 | 数值 | 对照目标「≥80 张 / 60–90 分钟」 |
|---|---:|---|
| 每世事件卡（中位） | **113 张**（p10 102 / p90 121 / min 95 / max 127 / mean 112.8；主拍 57 + 余拍 56） | **达标**（≥80） |
| 每世字数（density 口径，中位） | **20,501 字**（均值 21,183.7；合计 847,347 字） | — |
| 纯阅读中位（450 字/分） | **45.6 分钟**（逐世中位 45.55；p10 38.4 / p90 57.8） | **未达 60 分钟下限**（差 14.4 分钟） |
| 含决策/转场中位 | **60.6 分钟**（口径：20,501÷450 + 113×8s÷60 = 60.62；逐世比值中位 60.2；p10 52.3 / p90 74.3） | **刚过下限**（60.6 ∈ 60–90；p10 仍低于 60） |

补充指标：
- 去重：40 世共抽 4,510 张，重复 7 张（0.16%），去重率 **99.84%**；余拍 2,233 张 **0 重复**；跨 40 世不同卡 id **362**；空档年 **0**。
- 决策点：可决策卡中位 112 · 多选卡中位 110 · 年度行动中位 56 · 决策点合计中位 **168**。
- 实读口径（函数正文代入）：中位 **22,400 字** → 纯阅读 49.8 分钟 · 含决策 64.5 分钟。

原始摘要（合流后）：

```text
每世事件卡：中位 113 · p10 102 · p90 121 · min 95 · max 127 · mean 112.8
  其中主拍中位 57 · 余拍中位 56
去重：每世唯一中位 113 · 40 世共抽 4510 张，重复 7 张（重复卡占比 0.16% / 去重率 99.84%）· 余拍重复 0 张
空档年合计：0（40 世）
决策：可决策卡中位 112 · 多选卡(≥2 项)中位 110 · 年度行动中位 56 · 决策点合计(卡+行动)中位 168
字数（density 口径）：中位 20501 · 均值 21183.7 · 合计 847347 字（标题 20751 / 正文 554006 / 选项 119366 / 结算 153224）
  时长（450 字/分）：纯阅读中位 46 分钟（p10 38.4 / p90 57.8）· 含决策转场(+8s/卡)中位 60 分钟（p10 52.3 / p90 74.3）
字数（实读口径，函数正文代入）：中位 22400 字 → 纯阅读 50 分钟 · 含决策 64 分钟
```

### 3.2 密度/时长来源拆解（确认没有哪一边回退）

同一 `scripts/sim-pace.mjs --runs=40`、同一 seed，分别在三个提交上复跑：

| 指标（40 世中位） | 起点 `b2b94d1`（LX-INT） | 仅 G-06 `747852a` | 合并终点 `407ec1b` |
|---|---:|---:|---:|
| 每世事件卡 | 58（p10 51 / p90 61） | 113（p10 102 / p90 121） | **113**（p10 102 / p90 121） |
| 每世字数（density 口径） | 8,023 | 14,565 | **20,501** |
| 纯阅读中位 | 17.8–18.0 分钟 | 32.4 分钟 | **45.6 分钟** |
| 含决策/转场中位 | 25.0–25.5 分钟 | 47.4 分钟 | **60.6 分钟** |

- **卡数提升来自 G-06**：58 → 113（主拍 57 + 余拍 56，去重率 99.84%，空档 0）；W4-TXT 不改排期，卡数保持 113。
- **字数与时长提升来自 W4-TXT**：14,565 → 20,501 字（+5,936 字/世，+40.8%）；纯读 32.4 → 45.6 分，含决策 47.4 → 60.6 分。
- **合并本身未引入任何变化**：`lingxu/integration` fast-forward 到 `407ec1b`，代码树与 W4-TXT 交付终点逐字节一致，40 世 TSV 与干净 clone md5 完全一致（`11503961242944b43741e9431543ea1f`）。
- **剩余缺口定位**：纯阅读距 60 分钟还差 14.4 分钟（约 6,500 字/世，当前 20,501 字/世需到约 27,000 字/世）；这是 W4-TXT 交付时的内容总量所决定，不是合并冲突或集成分支回退，G-06 与 W4-TXT 两边都只增未减。

---

## 4. 改动复核

- G-06 提交 `f73deb4`：`src/life.js` 增 `sideYear/sideTurn/sideN` 与 `drawSideEvent`、主拍重复冷却 12 年/3 段 → 18 年/2 段；`src/scenes.js` 新增 `showSideBeat` 并接入年度行动/沙漏/静修三处；新增 `scripts/sim-pace.mjs`。未改内容文件。
- W4-TXT 提交 `a8cdc49`：48 文件（46 个 `src/data_*.js` + `src/life.js` + 报告），改动为已有卡片 `body`/函数型正文返回串加厚；抽查 diff 未见选项 `t/res/fx/cond` 或 `next/chain/need` 钩子改动（与 W4-TXT 报告 `event opts diffs 0` / `return opts diffs 0` 一致）。
- 未改动 `src/data_ledger*.js` 的字段结构外逻辑；未运行 `vite` / `build-*` / `release-check` / `publish.sh`，未部署。

---

## 5. Pass-2（干净 clone 复跑）

- 复跑源：交付 bundle（含 `lingxu/integration`、`deliver/G-06`、`deliver/W4-TXT` 三个引用），克隆到 `/tmp/lxint2-pass2`，无未跟踪/残留文件。
- 全门禁结果与主仓库逐项一致：validate-content exit 0 / ERROR 0 / WARN 2；test-ledger 222/0；test-duel 115/0；test-alchemy 125/0；test-shijing 125/0；test-fates 87/0；test-codex 80/0；test-actions 75/0；test-first-hour 88/0/1；test-endings 41/0；test-save 15/0；check-chain exit 0。
- `sim-pace.mjs --runs=40`：逐世 TSV 与主仓库 md5 相同（`11503961242944b43741e9431543ea1f`），中位 113 卡 / 20,501 字 / 纯阅读 45.6 分 / 含决策 60.6 分一致，确认不是沙箱残留。

---

## 6. 产物清单

交付目录：`/trae/shared/agv2_5dbbfa59293aa09707061bb1278d46233fc4af9b/LX-INT2/`

- `deliver-LX-INT2.bundle`（含 `lingxu/integration`、`deliver/G-06`、`deliver/W4-TXT` 三个引用）
- `REPORT_INT2.md`（本文件）
- `CONFLICTS.md`（含 LX-INT2 第 10 节）
- `SHA256SUMS.txt`（以上文件及 `pace-40.tsv` 的 SHA256）

## 7. push 状态

- 已按约定尝试一次 push（HTTPS，token 仅作为进程环境变量传入，未写入任何文件 / 报告 / `.git/config` / 日志），失败并停手，未重试。
- 原始错误：`remote: Invalid username or token. Password authentication is not supported for Git operations.` + `鉴权失败`（exit 128）。
- 本地 `lingxu/integration` 已含最终提交与交付 bundle；待 lead 确认有效 token / 仓库写入权限后，在仓库内执行 `git push origin lingxu/integration` 即可。
