# REPORT_INT13 · 灵墟集成分支 LX-INT13（W5 第 2 批合流 + 可玩包重打）

- 日期：2026-12-18
- 集成分支：`lingxu/integration`
- 起点（基线）：`8f0f71f`（LX-INT12，已在远端）
- 合并终点（代码）：`87f0e34`（`Merge deliver/I-04 (e618344) into lingxu/integration`）
- 输入（按序）：`I-01 @ ec46ae8` → `G-11 @ fe6153c` → `J-01 @ 5722b8e` → `L-02 @ 972ddf5` → `F-06 @ 627475f` → `I-03 @ e783f47`（基线已含，跳过）→ `I-04 @ e618344`
- 未合入：`deliver/G-07 @ e502573`（十二结局仍在跑，**待下一轮**）
- 结论摘要：**6 次实际合入，仅 `scenes.html` 一处尾部 CSS 冲突（手工保留 I-01 + G-11 两段），最终 0 冲突标记**；17 项门禁（含附加 `test-heartdemon`）与全量 `node --check`（409 文件）**全 exit 0**；四步构建全 exit 0、`release:check` **33/33 PASS**；dist **166 文件 / 66,817,123 B**（较 LX-INT12 +113,154 B）；40 世 `sim-pace` 实读中位 **29,823 字 / 纯读 66 分钟 / 含决策 82 分钟**；已重打 `/workspace/lingxu-playable.zip`（**43,936,462 B**，sha256 `c2688225dc5c4256e02ff7ae68210bfdb82bbdbc74e5f706f0bdc66542e7fd90`）。

---

## 1. 合流结果（按序）

详细冲突与热文件复核见 `CONFLICTS13.md`。

| 序 | 输入 | 提交 | 合流提交 | 冲突 | 主要内容 |
|---:|---|---|---|---:|---|
| 1 | `deliver/I-01` | `ec46ae8` | `8a84aa2` | **0** | UI 升级 II：标题 / 事件卡 / 舆图视觉层级与 44px 触控（`style.css` / `scenes.html` / `scenes.js` 地图坐标） |
| 2 | `deliver/G-11` | `fe6153c` | `f3eee5c` | **1**（`scenes.html`） | 五幕目标条、达成字卡与 40 世可达验收（`act_goals.js` / `life.js` / `scenes.js` / `scenes.html` / `test-goals`） |
| 3 | `deliver/J-01` | `5722b8e` | `6f903b3` | **0** | 云游·御剑接入主游戏，落地见闻与奖励回写命簿，补 390 触控前进（`index.html` / `main.js` / `scenes.js` / `scenes.html` / `yujian*` / `test-yujian`） |
| 4 | `deliver/L-02` | `972ddf5` | `2017c30` | **0** | 授权台账收口（130 文件逐项 + 校验脚本，纯文档） |
| 5 | `deliver/F-06` | `627475f` | `c671687` | **0** | 数值调平：寿元曲线 `REALMS` 500/900/1500 → 320/440/560、洞府维护与残卷常量；死亡年龄 p50 预期 526→339 |
| 6 | `deliver/I-03` | `e783f47` | —（基线 `23f7651` 已含） | **0** | 破境试炼已在 LX-INT12 合入，本轮确认祖先后跳过 |
| 7 | `deliver/I-04` | `e618344` | `87f0e34` | **0** | 心魔三问（破境前 / 大限前 / 离山前，一屏三选一，可跳过）+ `test-heartdemon` |
| — | `deliver/G-07` | `e502573` | 未合 | — | 十二结局仍在跑，**待下一轮** |

- 逐条合入后均跑 `node scripts/validate-content.mjs` + 相关测试，全部通过，日志见 `logs/step*.log`。
- 最终相对基线 `git diff --stat 8f0f71f 87f0e34`：**129 files changed, 44525 insertions(+), 55 deletions(-)**（含分支交付报告/截图与交付证据）。
- 全树冲突标记扫描 0；`node --check` 全量：**checked=409 fail=0**。

## 2. 热文件与冲突处置

- `scenes.html`：I-01 与 G-11 均在 `<style>` 尾部追加 CSS 产生唯一一次冲突；已手工保留 I-01 整段并补闭合 `}`，紧接 G-11 `#life-goal` / `#act-card` 整段。解后 CSS 括号 **2209 / 2209** 平衡、静态 id 重复 **0**；J-01 `#yujian-return` 与 I-04 样式均自动并入。
- `src/scenes.js`：I-01 渡劫台坐标、G-11 目标条/字卡、J-01 云游入口与归来结算、I-04 心魔三问钩子并存，自动合并 0 冲突。
- `src/life.js`：G-11 目标模块 import/export、F-06 寿元/洞府/残卷常量、I-04 `heartDemonQ` 逻辑并存，自动合并 0 冲突。
- `index.html`：J-01 `menu-yujian` 与既有 H-03W `keyart-v3-a`（5 处引用）/ `gate-lite` 并存；`release:check` 主视觉 5 项 PASS。
- 详情与证据见 `CONFLICTS13.md`。

## 3. 门禁（合并树 `87f0e34`，原始日志 `gates/*.log`）

| 门禁 | 退出码 | 结果摘要 |
|---|---:|---|
| `node --check` 全量 | 0 | `checked=409 fail=0` |
| `validate-content` | 0 | `ERROR 0 · WARN 2` / 全绿（内容校验通过） |
| `test-ledger` | 0 | `222 PASS / 0 FAIL` |
| `test-duel` | 0 | `115 PASS / 0 FAIL` |
| `test-alchemy` | 0 | `125 PASS / 0 FAIL` |
| `test-shijing` | 0 | `125 PASS / 0 FAIL` |
| `test-fates` | 0 | `87 PASS / 0 FAIL` + 命格验收通过 |
| `test-codex` | 0 | `80 PASS / 0 FAIL` |
| `test-actions` | 0 | `75 PASS / 0 FAIL` + 年度行动验收通过 |
| `test-first-hour` | 0 | `PASS 88 · FAIL 0 · WARN 1`（既有 Ⅲ-7） |
| `test-endings` | 0 | `41 PASS / 0 FAIL` |
| `test-save` | 0 | `15 PASS / 0 FAIL` |
| `test-breaking` | 0 | `108 PASS / 0 FAIL`（40 世：231 次尝试、128 成功 / 103 失败；终境分布 0/1/6/17/16） |
| `test-economy` | 0 | `10 PASS / 0 FAIL` |
| `test-goals` | 0 | `41 PASS / 0 FAIL`（五幕目标验收通过） |
| `test-yujian` | 0 | `39 PASS / 0 FAIL`（云游接入） |
| `test-heartdemon`（I-04 附加） | 0 | `75 PASS / 0 FAIL`（40 世：三问各 40/40，作答 79 / 跳过 41） |
| `check-chain` | 0 | `OK 剑狱账只多一行、runs 只 +1` |

`gates/EXITS.txt` 记录 17 项退出码全 0。

## 4. 四步构建（全 exit 0）

环境：Node v22.23.4；仓库 `/workspace/repo`；日志 `build/*.log`。

| 步骤 | 命令 | 退出码 | 结果摘要 |
|---|---|---:|---|
| 1 | `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci` | 0 | `added 423 packages in 7s` |
| 2 | `npx vite build` | 0 | `✓ built in 406ms`；14 modules transformed |
| 3 | `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm run build:all` | 0 | 全部子页产出成功（shijing / petal / petal2d / yujian / viewer 等） |
| 4 | `npm run release:check` | 0 | **33 PASS / 0 FAIL**（`全部通过`） |

## 5. dist 体积

| 指标 | LX-INT12 | LX-INT13 | 差异 |
|---|---:|---:|---:|
| 文件数 | 166 | **166** | 0 |
| 总大小 | 66,703,969 B / 63.61 MiB | **66,817,123 B / 63.72 MiB** | **+113,154 B** |

- 无增删文件；增量来自本批 UI / 五幕目标 / 云游 / 数值 / 心魔三问，经构建合入各页 bundle。

## 6. 40 世 pace（`node scripts/sim-pace.mjs --runs=40 --seed=20261216`）

原始产物：`pace/pace-40.json`、`pace/pace-40.tsv`、`pace/sim-pace.log`。

| 指标（40 世，seed base 20261216） | 结果 |
|---|---:|
| 每世事件卡中位 | **113**（p10 102 / p90 121 / min 97 / max 125 / mean 113.4） |
| 主拍 / 余拍中位 | 57 / 56 |
| 每世唯一卡中位 / 跨世不同卡 id | 113 / 379 |
| 40 世共抽卡 / 重复卡 | 4,535 / **8**（去重率 **99.82%**，余拍重复 0） |
| 空档年 | **0** |
| 决策：可决策卡 / 多选卡 / 年度行动 / 决策点中位 | 112 / 110 / 56 / 168 |
| 字数（实读口径）中位 | **29,823 字**（density 口径 27,557 字） |
| **纯阅读中位（实读口径）** | **66 分钟**（density 口径 61 分钟，p10 52.2 / p90 70.7） |
| **含决策转场中位（实读口径）** | **82 分钟**（density 口径 77 分钟，含决策 +8s/卡；p10 65.7 / p90 86.6） |

## 7. 重打 `/workspace/lingxu-playable.zip`

- 路径：`/workspace/lingxu-playable.zip`（同份留档于 `/workspace/LX-INT13/lingxu-playable.zip`）
- 体积：**43,936,462 B / 41.90 MiB**（LX-INT12 43,911,847 B，**+24,615 B**）
- `SHA256(lingxu-playable.zip)` = `c2688225dc5c4256e02ff7ae68210bfdb82bbdbc74e5f706f0bdc66542e7fd90`
- 包内：**167 个文件**（166 个 dist 运行文件 + `START.md`）；`unzip -t` 无错误；解压后 **66,818,749 B**。
- 包内结构：顶层 `lingxu-playable/`，含 `START.md` + `dist/`；不含源码、`.git`、`node_modules`、token/keystore。
- `START.md` 已更新为 LX-INT13 / `v0.3.0` 口径（含本地静态服务器启动说明与本版合入清单）。

## 8. 交付物

交付目录：`/workspace/LX-INT13/`

- `REPORT_INT13.md`、`CONFLICTS13.md`、`START.md`、`lingxu-playable.sha256`
- `lingxu-playable.zip`
- `build/` 四步构建日志 + `EXITS.txt`
- `gates/` 全量 `node --check`、17 项门禁日志 + `EXITS.txt`
- `pace/` 40 世 `sim-pace` 日志与 `pace-40.json` / `pace-40.tsv`
- `logs/` 逐条合入后的 `validate-content` + 相关测试日志
- 推送证据（推送后回填见 §9）

## 9. 推送状态

**push 成功**。按约定执行 `git push origin refs/heads/lingxu/integration:refs/heads/lingxu/integration`（不 force、不碰 `main`/`assist`；token 仅作为进程环境变量传给临时 askpass，脚本用后即删、未落盘、未进日志），退出码 0：`8f0f71f..2f04137  lingxu/integration -> lingxu/integration`（合并终点 `87f0e34` + 报告提交 `2f04137`）。随后 `git ls-remote` 核实远端 `refs/heads/lingxu/integration` = `2f0413787dd603aa9f40f190b2a92c8b9fc2c39c`（与本地一致；日志见 `/workspace/LX-INT13/push.log`、`ls-remote-after.txt`）。本段为推送后的报告状态回填提交，随分支再次推送（非 force）；最终远端 tip 以 `ls-remote-after.txt` 为准。
