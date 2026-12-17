# REPORT_INT3 · 灵墟集成分支 LX-INT3（H-03W + J-00E + W4-QA）

- 日期：2026-12-17
- 集成分支：`lingxu/integration`
- 起点：`46e25cf`（LX-INT2）
- 输入：H-03W `7000261`、J-00E `c9a4424`、W4-QA `6b12a18`
- 结论：三条全部合入，**0 冲突文件、0 人工解冲突**；合并后全部门禁保持全绿；40 世中位 **113 张卡 / 20,205 字 / 纯阅读 44.9 分钟 / 含决策 59.6 分钟（按中位字+中位卡公式 60.0 分钟）**，卡数与时长基本持平 INT2（字数 −296，来自 W4-QA 去 AI 腔/去重复句的措辞收紧，排期与选项结构未动）。

---

## 1. 合流结果

| 项目 | 内容 |
|---|---|
| 起点 | `lingxu/integration` @ `46e25cf` |
| 输入 1 | `deliver/H-03W` @ `7000261`（`eda636d` 接图 + `7000261` push 状态回填） |
| 输入 2 | `deliver/J-00E` @ `c9a4424`（`dd7f62b` 御剑入口接线 + `c9a4424` push 状态回填） |
| 输入 3 | `deliver/W4-QA` @ `6b12a18`（`3b9dda1` 文风抽检 + `66f6d5f` 报告/抽样 + `6b12a18` push 状态回填） |
| 合入方式 | H-03W：`git merge --ff-only`；J-00E：`git merge --no-edit`（`da3a6f9`）；W4-QA：`git merge --no-edit`（`06921ab`） |
| 冲突 | **0 文件**（详见 `CONFLICTS3.md`） |
| 净变化 | **128 files changed, 1193 insertions(+), 287 deletions(-)**（三条合入 `06921ab`，相对 `46e25cf`；另加本报告与 `CONFLICTS3.md` 两个文档） |
| 文件构成 | H-03W 65 文件（含 60 张 `public/assets/scenes/resp/*` 派生图）；J-00E 4 文件；W4-QA 60 文件（55 个 `src/data_*.js` + `src/life.js` + `VOICE.md` + 3 文档）；`index.html` 由 H-03W 与 J-00E 两侧自动合并为并集 |

- 祖先关系：`46e25cf` ← `7000261`（H-03W 直系）；J-00E 与 H-03W 均以 `46e25cf` 为父；W4-QA 以 `407ec1b`（W4-TXT）为基点，`407ec1b..46e25cf` 仅 LX-INT2 文档改动（`CONFLICTS.md`、`REPORT_INT2.md`），与 W4-QA 文件无交集。
- 文件边界复核：`src/scenes.js` / `scenes.html` / `src/shijing.js` 与 `deliver/H-03W` 一致；`src/main.js` / `yujian.html` 与 `deliver/J-00E` 一致；`src/life.js` / `src/data_*.js` 与 `deliver/W4-QA` 一致；`index.html` 为 H-03W + J-00E 并集。
- A-19F、K-20R 未合入（按约定晚一步），本卡未触碰其相关合规文件与 `scenes.*` 后续改动。

---

## 2. 全门禁复跑（合流后）

环境：Node v22.23.4，仓库 `/workspace/xiuxian-assist` @ `lingxu/integration`。

| 门禁 | 结果 | 原始输出摘要 |
|---|---|---|
| `node --check`（life/scenes/shijing/main/sim-pace） | PASS | 5 files OK |
| `validate-content` | PASS（exit 0） | `汇总：ERROR 0 · WARN 2` / `全绿：内容校验通过（退出码 0）` |
| `test-ledger` | PASS | `===== 222 PASS / 0 FAIL =====` |
| `test-duel` | PASS | `===== 115 PASS / 0 FAIL =====` |
| `test-alchemy` | PASS | `===== 125 PASS / 0 FAIL =====` |
| `test-shijing` | PASS | `===== 125 PASS / 0 FAIL =====` |
| `test-fates` | PASS | `===== 87 PASS / 0 FAIL =====` + `命格验收通过。` |
| `test-codex` | PASS | `===== 80 PASS / 0 FAIL =====` |
| `test-actions` | PASS | `===== 75 PASS / 0 FAIL =====` + `年度行动验收通过。` |
| `test-first-hour` | PASS | `PASS 88 · FAIL 0 · WARN 1`（既有 Ⅲ-7 陈执事记忆点排期 WARN） |
| `test-endings` | PASS | `===== 41 PASS / 0 FAIL =====` |
| `test-save` | PASS | `===== 15 PASS / 0 FAIL =====` |
| `check-chain` | PASS（exit 0） | `OK 剑狱账只多一行、runs 只 +1（同年的年度杂记另计）` |

门禁数字与任务卡要求逐项一致：222 / 115 / 125 / 125 / 87 / 80 / 75 / 88/0/1 / 41 / 15 / check-chain 0。

---

## 3. 40 世节奏（`node scripts/sim-pace.mjs --runs=40`）

口径：seed base `20261216`，`density-report` 同口径 + G-06 年拍余事；450 字/分，含决策/转场每卡 +8 秒（6s 决策 + 2s 转场）。逐世数据见 `pace-40.tsv`（md5 `f0d556b336154898dc235ecdb3b9cb3b`）。

### 3.1 四个中位（40 世）

| 指标 | 本次 LX-INT3 | 对照 LX-INT2（`46e25cf`） |
|---|---:|---:|
| 每世事件卡（中位） | **113 张**（p10 102 / p90 121 / min 95 / max 127 / mean 112.8；主拍 57 + 余拍 56） | 113 |
| 每世字数（density 口径，中位） | **20,205 字**（均值 20,867.6；合计 834,704） | 20,501 |
| 纯阅读中位（450 字/分） | **44.9 分钟**（p10 34.7 / p90 59.0；中位字÷450） | 45.6 |
| 含决策/转场中位 | **59.6 分钟**（逐世 `inclMin` 中位；p10 47.4 / p90 75.1；按中位字+中位卡公式 20205÷450 + 113×8÷60 = **60.0 分钟**） | 60.6 |

补充指标：
- 去重：40 世共抽 4,510 张，重复 7 张（0.16%），去重率 **99.84%**；余拍 2,233 张 0 重复；跨 40 世不同卡 id 362；空档年 0。
- 决策：可决策卡中位 112 · 多选卡中位 110 · 年度行动中位 56 · 决策点合计中位 168。
- 实读口径（函数正文代入）：中位 22,049 字 → 纯阅读 49 分钟 · 含决策 64 分钟。

原始摘要：

```text
== G-06 节奏密度 40 世（seed base 20261216，density-report 同口径 + 年拍余事）==
每世事件卡：中位 113 · p10 102 · p90 121 · min 95 · max 127 · mean 112.8
  其中主拍中位 57 · 余拍中位 56
去重：每世唯一中位 113 · 40 世共抽 4510 张，重复 7 张（重复卡占比 0.16% / 去重率 99.84%）· 余拍重复 0 张
  跨 40 世见过的不同卡 id：362 张
空档年合计：0（40 世）
决策：可决策卡中位 112 · 多选卡(≥2 项)中位 110 · 年度行动中位 56 · 决策点合计(卡+行动)中位 168
字数（density 口径）：中位 20205 · 均值 20867.6 · 合计 834704 字（标题 20751 / 正文 541208 / 选项 119366 / 结算 153379）
  时长（450 字/分）：纯阅读中位 45 分钟（p10 37.7 / p90 56.9）· 含决策转场(+8s/卡)中位 60 分钟（p10 51.6 / p90 73.6）
字数（实读口径，函数正文代入）：中位 22049 字 → 纯阅读 49 分钟 · 含决策 64 分钟
分类（40 世合计）：ledger=1359 daily=1067 mid=923 other=450 way=319 story=235 pick=80 chain=77
```

### 3.2 与 INT2 的差异归因

- 卡数、去重、决策点、分类分布与 INT2 完全一致：三条输入均未改排期、选项结构或 `next/chain/need` 钩子（H-03W/J-00E 不碰 `src/life.js`，W4-QA 只改正文/措辞文本）。
- 字数中位 20,501 → 20,205（−296，约 −1.4%）：来自 W4-QA 删除整句重复、加厚段重复与套话的措辞收紧，属于交付预期；纯阅读 45.6 → 44.9，含决策（公式口径）60.6 → 60.0，任务卡要求的「W4-QA 合入后复跑节奏」已完成，结果如实记录，不改写口径。
- 纯阅读距 60 分钟下限的缺口（约 15.1 分钟）继承自 W4-TXT 内容总量，非本次合并引入。

---

## 4. 改动复核

- **H-03W `eda636d`**：`index.html` 标题主视觉改 `keyart-v3-a` 响应式 `<picture>`（WebP/JPG srcset，load 后双 rAF 延迟挂载）；`src/scenes.js` 接入 12 场景 v3 图（`sword` 无入库图走占位）、面板/章节头图派生尺寸与 `H04R_PORTRAITS` 立绘配置点；`scenes.html` 补齐窄屏舆图与样式；`src/shijing.js` 后山秘境开场图；新增 60 张 `public/assets/scenes/resp/*` 派生图。未碰 `src/life.js`、事件数据、`src/style.css`。
- **J-00E `dd7f62b`**：`index.html` 新增 `#title-yujian-hint` 一次性提示条与 `.about-links`；`src/main.js` 说明→附录加「云游 · 御剑（附录）」入口、`openAbout({ appendix })`、独立提示小键 `lingxu.hint.yujian.v1`；`yujian.html` 补 `#btn-map`/`#btn-title` 与 390 触控尺寸 ≥44px。未碰 `src/scenes.js`、`scenes.html`、`src/shijing.js`。
- **W4-QA `3b9dda1`**：55 个 `src/data_*.js` + `src/life.js` 正文措辞（去整句重复/加厚段重复/禁用词/格言收尾/模板拒绝与心事），新增 `VOICE.md` 与 W4-QA 报告/抽样/对照；未改判定、数值、选项结构、`fx`、`next/chain/need` 钩子。
- 未运行 `vite` / `build-*` / `release-check` / `publish.sh`，未部署。

---

## 5. Pass-2（干净 clone 复跑）

- 复跑源：本交付 bundle `deliver-LX-INT3.bundle`，克隆到 `/tmp/lxint3-pass2`，检出 `lingxu/integration` @ `ce58d16`；工作区无未跟踪/残留文件。
- 全门禁与主仓库逐项一致：`node --check` 5 files OK；`validate-content` exit 0 / ERROR 0 / WARN 2；`test-ledger` 222/0；`test-duel` 115/0；`test-alchemy` 125/0；`test-shijing` 125/0；`test-fates` 87/0；`test-codex` 80/0；`test-actions` 75/0；`test-first-hour` 88/0/1；`test-endings` 41/0；`test-save` 15/0；`check-chain` exit 0。
- `sim-pace.mjs --runs=40`：逐世 TSV 与主仓库 md5 完全相同（`f0d556b336154898dc235ecdb3b9cb3b`），中位 113 卡 / 20,205 字 / 纯阅读 44.9 分钟 / 含决策 59.6 分钟（公式口径 60.0）一致，确认不是沙箱残留。

---

## 6. 产物清单

仓库内随集成分支提交：`CONFLICTS3.md`、`docs/handoff/REPORT_INT3.md`。

共享交付目录：`/trae/shared/agv2_5dbbfa59293aa09707061bb1278d46233fc4af9b/LX-INT3/`

- `deliver-LX-INT3.bundle`（含 `lingxu/integration` 与 `deliver/H-03W`、`deliver/J-00E`、`deliver/W4-QA` 四个引用）
- `REPORT_INT3.md`（本文件）
- `CONFLICTS3.md`
- `pace-40.tsv`（40 世逐世节奏数据）
- `SHA256SUMS.txt`

## 7. push 状态

- 已按约定尝试一次 `git push https://github.com/Hangee-AI/xiuxian-assist.git lingxu/integration:refs/heads/lingxu/integration`（token 仅作为进程环境变量传给临时 `GIT_ASKPASS` 脚本，未写入任何文件 / 报告 / `.git/config` / 日志，脚本用后即删），失败并停手，未重试。
- 原始错误：`remote: Permission to Hangee-AI/xiuxian-assist.git denied to Hangee-AI.` + `The requested URL returned error: 403`（exit 128）。
- 本地 `lingxu/integration` 已含最终提交与交付 bundle；待 lead 确认仓库写入权限后，在仓库内执行 `git push origin lingxu/integration` 即可。
