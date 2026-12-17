# REPORT_INT · 灵墟集成分支 LX-INT

> 集成人：LX-INT ｜ 集成分支：`lingxu/integration` ｜ 起点：`deliver/G-12B` @ `6b39f85`
> 合流顺序：H-03 → A-18F → J-00 → F-01 → F-02 → F-03 → F-04 → F-07
> 合流代码提交：`e955e5c`（文档提交另计）

## 0. 一句话结论

H-03、A-18F、J-00 与 F 轨（F-01/02/03/04/07）已合入 `lingxu/integration`；真实人工冲突仅 H-03 的 `README.md` 与 F-04 的对外口径文档，均保留 G-12B/主线更新后的口径（详见 `CONFLICTS.md`）。全部 Node 门禁全绿、数字与任务卡一致；40 世首世模拟中位 57 张事件卡 / 纯阅读约 17.9 分钟，对照 80 张 / 60–90 分钟目标仍有明显缺口（主因是 G-06 节奏密度等分支尚未合入）。

## 1. 合流结果

| 分支 | 来源 bundle | HEAD | 合入方式 | 有效改动 / 冲突 |
|---|---|---|---|---|
| `deliver/G-12B`（起点） | `/trae/shared/.../G-12B/G-12B.bundle` | `6b39f85` | 从该提交切 `lingxu/integration` | 基线（已含 G-01..G-05、G-10、G-12、G-12B） |
| `deliver/H-03` | `/trae/shared/.../H-03/H-03.bundle` | `5480878` | `--no-ff` merge | 62 文件；`README.md` 冲突 1 处（保留 HEAD） |
| `deliver/A-18F` | `/trae/shared/.../A-18F/A-18F.bundle` | `546aa0a` | `--no-ff` merge | 23 文件；无冲突 |
| `deliver/J-00` | `/trae/shared/.../J-00/J-00.bundle` | `1b83281` | `--no-ff` merge | 17 文件；无冲突 |
| `deliver/F-01` | `/trae/shared/.../F-01/F-01.bundle` | `48f80d3` | `--no-ff` merge | 无有效 diff（基线已含） |
| `deliver/F-02` | `/trae/shared/.../F-02/F-02.bundle` | `cf0a680` | `--no-ff` merge | 无有效 diff（基线已含） |
| `deliver/F-03` | `/trae/shared/.../F-03/deliver-F-03.bundle` | `dc14a22` | `--no-ff` merge | 无有效 diff（基线已含） |
| `deliver/F-04` | `/trae/shared/.../F-04/F-04.bundle` | `a949d24` | `--no-ff` merge | 无有效 diff；13 个文档冲突全取 HEAD |
| `deliver/F-07` | `/trae/shared/.../F-07/F-07.bundle` | `3cfc24b` | `--no-ff` merge | 无有效 diff（基线已含） |

相对起点 `6b39f85` 的净改动（不含本报告与 CONFLICTS）：**101 files changed, 10567 insertions(+), 120 deletions(-)**。

## 2. 冲突清单（摘要，逐文件见 `CONFLICTS.md`）

- **H-03**：`README.md` 1 文件冲突。H-03 未改 README，只是继承了 `4f134a1` 的旧数字口径；HEAD（G-12B）已有 G 轨合流后的新口径（命格 14、图鉴 317/263、事件 637、人物 44、文本 261,185）。→ 取 HEAD。
- **A-18F / J-00**：无冲突。
- **F-01 / F-02 / F-03 / F-07**：自动合并，无有效 diff——这些修复已在 `deliver/G-12B` 基线中（主线合入 `6da81ea` / `7418ff0` / `d96ec8a`）。
- **F-04**：`README.md` + `docs/packaging/P-01/02/05/07/08/10/11/13/16/17/18/19` 共 13 文件冲突。F-04 分支的旧数字（588 卡 / 42 人 / 240,121 字 / 图鉴 188）与 HEAD 的新数字（637 / 44 / 261,185 / 图鉴 317）冲突。→ 13 文件全取 HEAD，合并后无有效 diff。

## 3. 门禁数字（集成分支全量复跑）

环境：Node v22.23.4，仓库 `/workspace/repo` @ `lingxu/integration`（合流代码提交 `e955e5c`）。

| 门禁 | 结果 | 原始输出摘要 |
|---|---|---|
| `node --check`（src/scripts/根目录全部 .js/.mjs） | PASS | 全量检查 0 FAIL |
| `validate-content` | PASS（exit 0） | 637 事件 / 265 心事 / 44 人物 / 46 链 / 2047 fx 全部结构通过；`汇总：ERROR 0 · WARN 2` |
| `test-ledger` | PASS | **222 PASS / 0 FAIL** |
| `test-duel` | PASS | **115 PASS / 0 FAIL** |
| `test-alchemy` | PASS | **125 PASS / 0 FAIL** |
| `test-shijing` | PASS | **125 PASS / 0 FAIL** |
| `test-fates` | PASS | **87 PASS / 0 FAIL** |
| `test-codex` | PASS | **80 PASS / 0 FAIL** |
| `test-actions` | PASS | **75 PASS / 0 FAIL** |
| `test-first-hour` | PASS（含已知 WARN） | **PASS 88 · FAIL 0 · WARN 1**；WARN Ⅲ-7 陈执事记忆点自然排期不可靠（12 世 41 岁离山后搁账，开场 22–41 岁） |
| `test-endings` | PASS | **41 PASS / 0 FAIL** |
| `test-save` | PASS | **15 PASS / 0 FAIL** |
| `check-chain` | PASS（exit 0） | 借药/拒借/摸狗/猫/第三环/了了/回山双消费/回山新行逐项输出，无 FAIL |
| `sim-events 40` | PASS | `一生 80 年平均 0.80 次/年，共 64.0 次`；40 世样本均 64；事件种类 110 |

门禁没有掉绿；`test-first-hour` 的 Ⅲ-7 WARN 为合流前既有项（G-01 报告亦记录 88 PASS / 0 FAIL / 1 WARN），不是本次合流引入。

## 4. 首世数据（额外 40 世）

### 4.1 主口径：`density-report` 同口径 40 世（16 岁至大限，一年一抽）

脚本（仓库外临时脚本 `/tmp/lxint/sim40.mjs`，使用集成分支真实 `src/life.js` / `src/spirit.js`）：
`newLife + rollSpirit + initWorld → 逐年 drawEvent + applyOption（选项按最省年头，同 density-report）→ spend(1) + gainMerit(1)`，跑到大限；种子 `baseSeed=20261216 + run*2654435761`，`l.seed` 显式写入、`Date.now` 固定，40 世可复现（主仓与干净 clone 两次输出逐项一致）。

| 指标 | 结果 |
|---|---|
| 每世事件卡数 | **中位 58** / 均值 57.1 / p10 51 / p90 61 / min 50 / max 62 |
| 每世唯一卡数 | 中位 58 / p90 61 |
| 每世止年 | 中位 80 / p10 80 / p90 84 |
| 每世文字量（标题+正文+选项+结算） | 中位 **7749 字** / 均值 8429.3 字 |
| 纯阅读时长估算（450 字/分，仅文字） | **中位 17.2 分钟**（p10 12.5 / p90 27.0） |
| 含决策/转场（450 字/分 + 8 秒/卡，A-15 统一口径） | 中位 **24.9 分钟**（p10 19.5 / p90 34.9） |

文字构成合计（40 世）：标题 11,008 / 正文 185,704 / 选项 60,824 / 结算 79,636 / 全量 337,172 字 / 2,283 张卡。

**对照目标（80 张 / 60–90 分钟）的差距：**
- 卡数：中位 58 张，距 80 张差 **22 张**，约为目标的 **72.5%**；
- 纯阅读：中位 17.2 分钟，距 60 分钟下限差 **42.8 分钟**，约为下限的 **28.7%**；
- 含决策/转场：中位 24.9 分钟，距 60 分钟下限仍差 **35.1 分钟**（约 **41.5%**）。
- 即使按 40 世采样里的最大值 62 张计，也仍未达到 80 张；目标是本轮尚未合入的 G-06（事件节奏与密度）、G-07/G-08/G-09/G-11 等卡的职责。

### 4.2 交叉参照（不同模拟口径，不作为主口径）

- `reachability-report --runs=40 --seed=20261216 --mode=life --breakLeft=20`（保守真人模型：一年一处、动作跨年）：`抽卡张数 p50=26 p90=43 max=46 mean=26.1`；寿元 p50=199；决策点 p50=56；Gate 7 项中 3 项 PASS / 4 项 FAIL（与 F-01 报告一致的方向：单世卡 p50 / 不可达事件 / 不可达心事 / 链首见未达标）。
- `sim-events 40`（固定一年一抽频率烟测，非分布）：每世 64 张、事件种类 110。
- 结论方向一致：当前合流线上「80 张 / 60–90 分钟」尚未达标，缺口来自排期/密度卡未合入，不是合流引入的回退。

## 5. 还缺哪几条分支

| 轨 | 已合入 | 仍缺（共享盘/本次 bundle 无） | 说明 |
|---|---|---|---|
| G 轨 | G-01、G-02、G-03、G-04、G-05、G-10、G-12、G-12B | **G-06**（节奏密度，`sim-pace`）、**G-07**（12 结局收口+演出）、**G-08**（事件检定/风险）、**G-09**（视听反馈）、**G-11**（五幕目标） | G-12B 已知 bundle 只含上述 8 条；其余在 `LEAD_NOTES` 第二轮 lane 中，当前未交付/无 bundle |
| F 轨 | F-01、F-02、F-03、F-04、F-07 | **F-05、F-06：F 轨缺 bundle**（共享盘 `ls /trae/shared/*/F-0*/` 只有 F-01/02/03/04/07）；另 F-08..F-12 无 bundle | F-01..F-04/F-07 内容已在 G-12B 基线中，重放合并不产生新 diff |
| 其他 | H-03、A-18F、J-00 | H 轨其余（H-01/H-04 等不在本次指定范围）；K 轨 K-21/K-26/27/28 已在 G-12B 基线 | 按本次任务卡范围执行 |

> 说明：A-18F 的 `src/scenes-mobile-fix.css` 走构建期注入；本轮按约定不跑 `vite` / `build-*` / `release-check` / `publish.sh`，构建与静态部署门禁由 lead 在完整工作区复核。

## 6. Pass-2（干净 clone 复跑）

- 干净 clone 源：`LX-INT.bundle`（`git bundle verify` 通过，含完整历史与 17 个 refs）；`git clone -b lingxu/integration` 到 `/tmp/lx-pass2`，HEAD `96c0d29`（代码树与合流提交 `e955e5c` 一致，无未跟踪/残留文件）。
- 复跑结果：`node --check` 全量 0 FAIL；`validate-content` exit 0 / ERROR 0 / WARN 2；`test-ledger` 222/0；`test-duel` 115/0；`test-alchemy` 125/0；`test-shijing` 125/0；`test-fates` 87/0；`test-codex` 80/0；`test-actions` 75/0；`test-first-hour` PASS 88 / FAIL 0 / WARN 1；`test-endings` 41/0；`test-save` 15/0；`check-chain` exit 0；`sim-events 40`：64.0 次/世、事件种类 109（未播种随机量的正常浮动）。
- 40 世模拟：干净 clone 跑出的逐项指标与主仓库完全一致（中位 58 卡 / 7749 字 / 纯阅读 17.2 分 / 含决策 24.9 分），确认不是沙箱残留让它看起来是绿的。

### 6.1 push 状态（阻塞项）

- `git push -u origin lingxu/integration` 返回 **403**：`remote: Permission to Hangee-AI/xiuxian-assist.git denied to Hangee-AI.`
- 诊断：token 认证有效（GitHub API `/user` 返回 `Hangee-AI`），但 `git-receive-pack` 预检同样 403；token 对仓库无写入权限（Contents 写未授予 / 未批准）。按「不自动重试」未循环重试；token 未写入任何文件/报告/.git/config。
- 处理：本地 `lingxu/integration` 与 `LX-INT.bundle` 已就绪；lead 将此 token 补授予该仓库 Contents: Read and write 后，在仓库内执行 `git push -u origin lingxu/integration` 即可。

## 7. 产物与交付

- `CONFLICTS.md`（仓库根目录，同样随交付包提供）
- `docs/handoff/REPORT_INT.md`（本文件）
- `LX-INT.bundle`（含 `lingxu/integration` 及所有被合入分支引用：G-01/02/03/04/05/10/12/12B、H-03、A-18F、J-00、F-01/02/03/04/07）
- 交付目录：`/trae/shared/agv2_5dbbfa59293aa09707061bb1278d46233fc4af9b/LX-INT/`
- 未做：`release-check` / `build-*` / `vite` / `publish.sh`（按角色约定与快照无 dist/素材）；未部署；token 未写入任何文件/.git/config/报告。
