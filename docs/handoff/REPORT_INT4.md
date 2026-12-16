# REPORT_INT4 · 灵墟集成分支 LX-INT4（W4-TXT2 + A-19F + K-20R + H-04W）

- 日期：2026-12-17
- 集成分支：`lingxu/integration`
- 起点：`9a1e4f3`（LX-INT3）
- 输入：W4-TXT2 `5774d2c`、A-19F `9fd68b6`、K-20R `54f5927`、H-04W `7ea5af1`
- 结论：四条全部合入；唯一冲突为 `src/main.js`（与 J-00E 的御剑入口重叠，3 处，已人工解为两侧并集）；合并后全部门禁保持全绿；40 世中位 **113 张卡 / 22,389 字 / 纯阅读 49.8 分钟 / 含决策 64.5 分钟（中位字+中位卡公式 64.8 分钟）**。

---

## 1. 合流结果

| 项目 | 内容 |
|---|---|
| 起点 | `lingxu/integration` @ `9a1e4f3` |
| 输入 1 | `deliver/W4-TXT2` @ `5774d2c`（`fcf7759` 正文/回响扩容 + `5774d2c` push 状态回填） |
| 输入 2 | `deliver/A-19F` @ `9fd68b6`（基于 H-03W `7000261`） |
| 输入 3 | `deliver/K-20R` @ `54f5927`（基于 H-03W `7000261`） |
| 输入 4 | `deliver/H-04W` @ `7ea5af1`（`461c03c` cherry-pick H-04C + `89c7b48` 接入 + `7ea5af1` 回填） |
| 合入方式 | W4-TXT2：`git merge --ff-only`（到 `5774d2c`）；A-19F：`git merge --no-edit`（`62359ac`）；K-20R：`git merge --no-edit`（`18b6c0d`）；H-04W：`git merge --no-edit`（`6fa6027`） |
| 冲突 | **1 文件 / 3 处**（`src/main.js`，详见 `CONFLICTS4.md`），已人工解冲突 |
| 净变化 | **150 files changed, 14450 insertions(+), 490 deletions(-)**（`9a1e4f3..6fa6027`，含 A-19F 随分支带入的 evidence 证据文件；另加本报告与 `CONFLICTS4.md`） |
| 边界 | 本卡只合上述四条；K-19S、A-19F2 未合入 |

- 分支改动规模：
  - W4-TXT2：13 文件，+629 / −415（122 张卡正文与选项回响，+11,959 字）
  - A-19F：3 个源码文件（`src/scenes.js`、`scenes.html`、`src/scenes-mobile-fix.css`）+ 报告/证据（55 文件）
  - K-20R：10 文件，+1196 / −7
  - H-04W：75 文件，+2579 / −50（含 24 个 `public/assets/npc/h04r/*` 资产）
- 合并后源码复核：
  - `src/life.js` / `src/data_*.js` 与 `deliver/W4-TXT2` 一致；门禁 222/115/125/125/87/80/75/88-0-1/41/15/check-chain 保持。
  - `TRIB_PLACES` / `TRIB_NEED`（A-19F）、`legalSettingsHtml`（K-20R）、`H04R_PORTRAITS` / `H04R_ICONS`（H-04W）三者共存于 `src/scenes.js`。
  - `src/main.js` 中 J-00E 的 `setupYujianHint()`、`#about-yujian` 与 K-20R 的 `mountTitleLegal()`、`openLegal()`、配置化说明/制作名单并存。
  - `index.html` 中 H-03W `keyart-v3-a`、J-00E `#title-yujian-hint`、K-20R `#legal-age-badge` 等并存。
  - 全 `src/*.js`（141 个）与 `scripts/sim-pace.mjs` 语法检查通过。

---

## 2. 全门禁复跑（合流后）

环境：Node v22.23.4，仓库 `/workspace/xiuxian-assist` @ `lingxu/integration`。

| 门禁 | 结果 | 原始输出摘要 |
|---|---|---|
| `node --check`（life/scenes/codex/main/legal/legal-config/sim-pace） | PASS | 6 files OK（全 src 141 个也 OK） |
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

口径：seed base `20261216`，`density-report` 同口径 + G-06 年拍余事；450 字/分，含决策/转场每卡 +8 秒（6s 决策 + 2s 转场）。逐世数据见 `pace-40.tsv`（md5 `0d0f7f399d5cc061d2a75c52c4dad9b7`，与 W4-TXT2 `pace-40-after.tsv` 逐字节一致）。

### 3.1 四个中位（40 世）

| 指标 | 本次 LX-INT4 | 对照 LX-INT3（`9a1e4f3`） |
|---|---:|---:|
| 每世事件卡（中位） | **113 张**（p10 102 / p90 121 / min 95 / max 127 / mean 112.8；主拍 57 + 余拍 56） | 113 |
| 每世字数（density 口径，中位） | **22,389 字**（均值 22,955.2；合计 918,207） | 20,205 |
| 纯阅读中位（450 字/分） | **49.8 分钟**（逐世中位 49.75；p10 42.5 / p90 61.7） | 44.9 |
| 含决策/转场中位 | **64.5 分钟**（逐世 `inclMin` 中位 64.45；p10 56.2 / p90 78.2；按中位字+中位卡公式 22389÷450 + 113×8÷60 = **64.8 分钟**） | 59.6 |

补充指标：
- 去重：40 世共抽 4,510 张，重复 7 张（0.16%），去重率 **99.84%**；余拍 2,233 张 0 重复；跨 40 世不同卡 id 362；空档年 0。
- 决策：可决策卡中位 112 · 多选卡中位 110 · 年度行动中位 56 · 决策点合计中位 168。
- 实读口径（函数正文代入）：中位 24,632.5 字 → 纯阅读 55 分钟 · 含决策 70 分钟。

原始摘要：

```text
== G-06 节奏密度 40 世（seed base 20261216，density-report 同口径 + 年拍余事）==
每世事件卡：中位 113 · p10 102 · p90 121 · min 95 · max 127 · mean 112.8
  其中主拍中位 57 · 余拍中位 56
去重：每世唯一中位 113 · 40 世共抽 4510 张，重复 7 张（重复卡占比 0.16% / 去重率 99.84%）· 余拍重复 0 张
  跨 40 世见过的不同卡 id：362 张
空档年合计：0（40 世）
决策：可决策卡中位 112 · 多选卡(≥2 项)中位 110 · 年度行动中位 56 · 决策点合计(卡+行动)中位 168
字数（density 口径）：中位 22389 · 均值 22955.2 · 合计 918207 字（标题 20751 / 正文 602568 / 选项 119366 / 结算 175522）
  时长（450 字/分）：纯阅读中位 50 分钟（p10 42.5 / p90 61.7）· 含决策转场(+8s/卡)中位 64 分钟（p10 56.2 / p90 78.2）
字数（实读口径，函数正文代入）：中位 24633 字 → 纯阅读 55 分钟 · 含决策 70 分钟
分类（40 世合计）：ledger=1359 daily=1067 mid=923 other=450 way=319 story=235 pick=80 chain=77
```

### 3.2 差异归因

- 与本卡起点 LX-INT3 相比，卡数、去重、决策点与分类分布不变；字数中位 20,205 → 22,389（+2,184），来自 W4-TXT2 对 122 张薄弱卡补正文与选项回响（+11,959 字），纯阅读 44.9 → 49.8，含决策 59.6 → 64.5。
- A-19F / K-20R / H-04W 不改 `src/life.js` 与事件数据，合入后逐世 TSV 与 W4-TXT2 `pace-40-after.tsv` md5 完全一致，确认节奏仅由 W4-TXT2 带来。
- 纯阅读距 60 分钟下限的缺口（约 10.2 分钟，按前一口径）已由 W4-TXT2 缩小，但仍未达 60 分钟；如实记录，未改写口径。

---

## 4. 改动复核

- **W4-TXT2 `fcf7759`**：122 张卡补正文与选项回响（+11,959 字，406 处文本变化），不动选项结构、数值、`fx/cond/next/chain/need`。完整报告见 `docs/handoff/REPORT_W4-TXT2.md`。
- **A-19F `9fd68b6`**：`scenes.html` 底栏 `.dock-act` 与命格按钮 44px；`src/scenes-mobile-fix.css` 删死选择器（`#btn-year` / `#dock-dungeon` / `#map-dock #walk-out`）；`src/scenes.js` 渡劫四事统一为 `TRIB_PLACES` / `TRIB_NEED`。未碰 `src/life.js` 与事件数据。
- **K-20R `ddc0ce1`**：新增 `src/legal-config.js`、`src/legal.js`；`index.html` / `src/main.js` / `src/scenes.js` / `src/style.css` 接入 12+ 徽标、健康忠告、协议/隐私/第三方授权入口与游戏内设置合规段；`docs/packaging/K-20R-*` 授权/合规文档。运营主体等仍为 `TODO(用户填写)` 占位，未编造。
- **H-04W `89c7b48`**：H-04C 5 头像 + 3 图标落入 `public/assets/npc/h04r/`（1024/256/40 三档共 24 文件），`H04R_PORTRAITS.ready=true`，接入人物/事件卡/大限登场/丹道/制符/剑意/图鉴，带 srcset/lazy 与回退链；`src/codex.js` 仅加图标前缀。
- 未运行 `vite` / `build-*` / `release-check` / `publish.sh`，未部署。

---

## 5. Pass-2（干净 clone 复跑）

- 复跑源：本交付 bundle 的中间版本（含 `lingxu/integration` @ `a50ed7b` 及四条 branch 引用），克隆到 `/tmp/lxint4-pass2`，检出 `lingxu/integration` @ `a50ed7b`；工作区无未跟踪/残留文件。
- 全门禁与主仓库逐项一致：`validate-content` exit 0 / ERROR 0 / WARN 2；`test-ledger` 222/0；`test-duel` 115/0；`test-alchemy` 125/0；`test-shijing` 125/0；`test-fates` 87/0；`test-codex` 80/0；`test-actions` 75/0；`test-first-hour` 88/0/1；`test-endings` 41/0；`test-save` 15/0；`check-chain` exit 0（剑狱账只多一行、runs 只 +1）。
- `sim-pace.mjs --runs=40`：逐世 TSV 与主仓库 md5 完全相同（`0d0f7f399d5cc061d2a75c52c4dad9b7`），中位 113 卡 / 22,389 字 / 纯阅读 49.8 分钟 / 含决策 64.5 分钟（公式口径 64.8）一致，确认不是沙箱残留。
- 注：`a50ed7b` 之后本地提交仅更新本报告（§5/§7 文档），运行时代码树与 `a50ed7b` 相同。

---

## 6. 产物清单

仓库内随集成分支提交：`CONFLICTS4.md`、`docs/handoff/REPORT_INT4.md`。

共享交付目录：`/trae/shared/agv2_5dbbfa59293aa09707061bb1278d46233fc4af9b/LX-INT4/`

- `deliver-LX-INT4.bundle`（含 `lingxu/integration` 与 `deliver/W4-TXT2`、`deliver/A-19F`、`deliver/K-20R`、`deliver/H-04W` 四条分支引用）
- `REPORT_INT4.md`（本文件）
- `CONFLICTS4.md`
- `pace-40.tsv`（40 世逐世节奏数据）
- `SHA256SUMS.txt`

## 7. push 状态

- 已按约定尝试一次 `git push https://github.com/Hangee-AI/xiuxian-assist.git lingxu/integration:refs/heads/lingxu/integration`（token 仅作为进程环境变量传给临时 `GIT_ASKPASS` 脚本，未写入任何文件 / 报告 / `.git/config` / 日志，脚本用后即删），失败并停手，未重试。
- 原始错误：`remote: Permission to Hangee-AI/xiuxian-assist.git denied to Hangee-AI.` + `The requested URL returned error: 403`（exit 128）。
- 本地 `lingxu/integration` 已含最终提交与交付 bundle；待 lead 确认仓库写入权限后，在仓库内执行 `git push origin lingxu/integration` 即可。
