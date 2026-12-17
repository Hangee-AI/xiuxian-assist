# DISPATCH_W4_ROUND3 · 第三轮派单（未到卡续派 + F 轨修复 + 收口小单）

> 2026-12-16 19:10 · lead
> 依据：二轮 28 支交付已收（`docs/handoff/receipts/R-W4-ROUND2-BATCH.md`），其中 25 支已合入 main 工作区；A-16/17/19/20/21/24/25 审计全部转成 **F 轨修复卡**。本批 = F 轨（先修）+ 二轮未到续派 + 收口小单 + 包装/资产 + K 轨续派。
> 交付约定不变：每卡一个 `deliver/<ID>` 分支 + `docs/handoff/REPORT_<ID>.md`（A-*/F-* 报告放 `docs/handoff/` 下同目录）；只推 `deliver/<ID>`，**不改 main、不直接改线上**；回报 branch + SHA + 文件清单 + 指标 + 未完成项。平台 4042/3003 → 停止并回报，不重试。

## 0. 开工前读（按顺序）

1. `docs/handoff/START_HERE_CLONE.md`（clone/fetch、交付流程）
2. `docs/handoff/RULINGS_2026-12-15.md`；口径冲突以本文件 §9 为准
3. `docs/handoff/receipts/R-W4-ROUND2-BATCH.md`（本批开工现状；避免重复做已通过卡）
4. 你的卡对应的：`docs/handoff/TASKS_WAVE4.md` 原卡 + 审计报告（A-*/K-21）+ 对应 `docs/handoff/receipts/R-*.md`

## 1. 本批现状（已合入 main 工作区，等 lead 提交）

- 已收并合入：C-18..C-25、E-10（20/20 收口）、E-11（首版 10 张）、M-06（16/16 收口）、M-07..M-10、N-09、N-16（首版 2/4）、K-21、A-16、A-17、A-19、A-20、A-21、A-24、A-25。
- 已拍板：C-21 2,101 字**不压**、旧炉不写年数 OK；E-11 `a2e*` 前缀**已放行**（lead 改 `life.js` 中段口 26–55 岁、`seenA2`/`SYSTEM_RE` 认 `a2e*`）→ 续派补 8 张到 18；N-09 `bioExtra`（at 45/70、bio 可 5 或 7 段）已进 validator，WARN 回落到 2；K-21 通过（3 个 WARN → F-08）。
- K-26/K-27/K-28 已收、lead 合并中（与 main 冲突需手工合入），本批不开依赖它们的卡；F-05 等 lead 通知。
- 当前基线（合入后）：事件 588 · 心事 265 · 账本开头 42 · 回响链 46 · 人物 42（PEOPLE_ORDER 25）；validate ERROR 0 · WARN 2；test-ledger 222 PASS；check-chain OK。
- 仍未到（本批续派）：E-12..E-16、N-10..N-14、A-18、A-23、P-21..P-29、L-02..L-04、K-18/19/20/22/29（K-14/K-16 转 P2）。

## 2. 新增 F 轨：审计 → 修复（最高优先）

规则：F 轨只修审计报告点名的问题，顺带把对应自动化校验/报告补上；每个报告必须写「改前指标 → 改后指标 → 复跑命令 → 残留问题」。`src/life.js` 是共用热点：**F-01 → F-02 → F-06 必须串行**（同一人或等 lead 通知，每卡基于上一卡合入后的 main）。

| 卡 | 标题 | 主要文件 | 内容 / 验收 |
|---|---|---|---|
| **F-01** | 可达性排期修复（P0） | `src/life.js`、`scripts/check-chain.mjs`（仅夹具）、新增 `scripts/reachability-report.mjs` | 依据 `docs/handoff/A-17/`（`a17-sim.mjs`/`a17-probe.mjs`/`a17-index.mjs` 可复用，不改语义）。修：①事件卡永不出现 367/550；②链开头不出现 22/34 且首见 132–195 岁；③心事未被叫住 82/183；④单世卡 p50 31 偏低；⑤`med` 练气流开链 32.4%；⑥`check-chain` 7/10 夹具缺 `origin`/`way`/`run`；⑦`data_dao.js` 的 `d_guard`/`d_years`/`d_teach` 不可达。**目标**：不可达事件卡 ≤10；不可达链开头 0、首见 ≤60 岁；不可达心事 ≤15；单世卡 p50 ≥45；`med` 练气流开链 ≥35%；回响 ≥65%；`check-chain` 10/10；`validate` ERROR 0；`test-ledger` 222 PASS；`test-first-hour` 不退化。报告附 3000 世前后对比表 + 原始 raw 入 `docs/handoff/F-01/`。 |
| **F-02** | 结局 P0 修复（P0，依赖 F-01 合入） | `src/life.js`、`src/scenes.js`、新增 `scripts/test-endings.mjs` | 依据 `docs/handoff/REPORT_A-19.md`。修 P0：D1 井/灯旗标在结局落定后才置 → 正常流程必须可达；D2 井吃掉灯（well→lamp 互斥）→ 两件都可达且顺序不互吃，`s18_last` 不再给无效「接灯」选项；D3「传」判定（答完三问/未引雷也算「没上台」）→ 日志与小传/大限页口径一致。其余 P0 一并；`test-endings.mjs` 至少覆盖三条。验收：`test-endings` 全 PASS；`validate` ERROR 0；`test-ledger`/`check-chain` 不退化；实机截图 `docs/review/F-02/`（1440×900 + 390×844 各一张关键页）。报告写 D1/D2/D3 改法与旧档兼容。 |
| **F-03** | 文案校对修复（P1） | `src/data_*.js`（文本）、`docs/lore/*` | 依据 `docs/handoff/REPORT_A-25.md`。P0 12 条必改，P1 13 条尽量。重点：女性主角被称「师兄」~25 处；小满被写「他」15 处代码+5 文档；道侣「TA」33 行。原则：不改数值/机制；文本 id/字段不动；报告列 old→new 全清单 + 剩余 P2。验收：`validate-content` ERROR 0 · WARN ≤2；`test-first-hour`/`test-ledger` 不退化。 |
| **F-04** | 对外口径修复（P1，可与 F-03 并行） | `README.md`、`docs/packaging/*`、`docs/handoff/*`（**不动 src**） | 依据 `docs/handoff/REPORT_A-20.md`。P0 22 条必改（P0 12 条集中在 6 文件，可一次重算），P1 15 尽量。范围：README/包装/商店/说明/复核文档与代码现状对齐。不改任何 `.js/.html`；不删历史记录（改写时保留「历史口径」标注）。报告列 old→new + 剩余 P2 清单。 |
| **F-05** | 首小时 P0/P1 修复（P1，**等 lead 通知**） | `src/scenes.js`、`src/main.js`、`index.html`、`scenes.html` | 依据 `docs/handoff/REPORT_A-16.md` 8 项 + K-21 相关：身份页计时、跳过引导后的择路保底、窄屏下一步（≤820px 常驻入门被隐藏、非舆图场景底栏隐藏）、测灵根后方向冲突、首十分钟口径改名（「第一段 · 先做这三件」）、回响优先级/埋点、立愿目标与时限、功德/道行术语。依赖 K-26/27/28 合入 + F-01/F-02；**lead 另行通知后再开**。验收：`test-first-hour` PASS、`release-check`、实机 1440×900 + 900×500 窄屏截图。 |
| **F-06** | 数值修复（P1，依赖 F-02 合入） | `src/life.js`（常量/公式） | 依据 `docs/handoff/A-24/`。P0×3 + P1×3 + 口径 1 条；用 A-24 的 whatif 数据复跑对照；`validate` ERROR 0；`test-ledger`/`sim-events`/`test-first-hour` 不退化；报告列前→后数值表 + 剩余 P2。 |
| **F-07** | 合规补证（P2，可与他人并行） | `docs/packaging/P-24-rights-ledger.md`、`docs/packaging/A-21-rights-ledger.md`（更新） | 依据 `docs/handoff/REPORT_A-21.md` + `docs/packaging/A-21-rights-ledger.md`。把「需用户/lead 提供」的清单单独列出（音频授权、AI 图/视频生成记录与去水印、45 个 GLB 来源、TTS 条款），并把能从仓库/文档确认的来源全部入账；不改代码。验收：每个资产能答「哪来的/能不能商用/要不要署名」；报告含「待用户提供」表。 |
| **F-08** | 首小时脚本 WARN 修复（P2，依赖 F-01/F-02） | `scripts/test-first-hour.mjs`（+ 如需要：排期小调整，单独说明） | 依据 `K-21` 报告 WARN 3（Ⅲ-3 首次回响非每世露面；Ⅲ-7 陈执事、Ⅲ-8 裴七记忆点自然排期不可靠）。目标：WARN 0，或给出「可接受理由 + 阈值」并让脚本显式断言（`--draws` 默认 2 次/年保留）。不得放宽到失去意义；内容缺口转成给 E/N 轨的反馈清单。 |

## 3. 批 1（P0，立刻开工，先到先得）

- **F-01 → F-02 → F-06**（1 人串行；若分 2 人：F-01 与 F-02 不同时改 `life.js`，F-02 等 lead 合入 F-01；F-06 等 F-02）
- **F-03**、**F-04**（互不碰文件，可并行）
- **F-07**（P2 可并行）
- **F-08**（等 F-01/F-02 合入）

## 4. 批 2 · 内容续派（P1，10 人，互不碰文件）

按 `TASKS_WAVE4.md` 原卡交付（`deliver/<ID>` + `REPORT_<ID>.md`）：

- **E-12** → `src/data_events_ext10.js`：+20 张暮年/渡劫/后山（60–80 岁，`map/realm/tribulation/forest`）
- **E-13** → `src/data_events_ext11.js`：+21 张场景专供（藏经阁/丹房/剑冢/渡劫台/符山/阵眼/百宝阁 各 3）
- **E-14** → `src/data_events_ext12.js`：+16 张回响/前世账/传承（`once`/跨世记忆类）
- **E-15** → `src/data_events_ext13.js`：+18 张情义/人物关系（结伴/交心/决裂/送别）
- **E-16** → `src/data_events_ext14.js`：+16 张奇遇/彩蛋/特殊条件（`when` 可用）
  - 事件 id 前缀：普通池 `e12_`/`e13_`/`e14_`/`e15_`/`e16_`；**仅需要 26–55 岁中段口**的卡才用 `a2e` 前缀并注明（中段口是 E-11 的混池，避免挤占）；年龄 `<20` 的按现有 `a2*` 早段写法。`who`/`chain` 一律真 id（`PEOPLE` 现有 42 人，参考 `data_people*.js`；`zhouyan` 不进 PEOPLE）。`scene`/`when`/`once`/`sig` 写法照 `data_events_ext*.js` 现有样例。
- **N-10** → `src/data_people_over2.js`：深化 `fu`/`zhao`/`chen`（3 人）
- **N-11** → `src/data_people_over3.js`：深化 `nvzi`/`laozu`/`lv_02`（3 人）
- **N-12** → `src/data_people_over4.js`：深化 `elder_03`/`lv_04`/`w_08`/`w_03`（4 人）
- **N-13** → `src/data_people_over5.js`：深化 `w_06`/`w_09`/`w_13`/`w_12`（4 人）
- **N-14** → `src/data_people_pair_ext.js`：双人关系线 3 对（`PAIR_BONDS` 扩 3 对）
  - 以上照 **N-09 样板**：每人 `bioExtra` 2 段（at 45 / 70）、`lines` 2/3/4、`invite`/`combat` 按人设；`over` 文件导出格式见 `src/data_people_over.js` / `data_people_ext.js` 尾部合并逻辑；`validate` ERROR 0 · WARN ≤2；报告列新增 id/字段/字数。

## 5. 批 3 · 收口小单（P1，2 人）

- **E-11 放量**：`src/data_events_ext9.js` 追加 8 张（共 18 张），`a2e9_*` 前缀；避免已占 10 个题材（`page_37/two_bowls/needle_eye/bronze_tag/three_furnaces/half_name/stump/road_post/catalog/lineage`）；`deliver/E-11` 更新版（保留原 10 张）→ 报告「已补到 18」。
- **N-16 补齐**：`src/data_people_ext4.js` 补 `painter` 顾青（`c_08.png`）、`night_walker` 阿九（`c_09.png`）到 4/4，`PEOPLE_ORDER_EXT4` 同步；格式同 `noble_lady`/`red_blade`（或 N-09 样板）；`deliver/N-16` 更新版（保留原 2 人）。

## 6. 批 4 · 包装 / 资产（P1，可多人并行，互不碰 src）

照 `TASKS_WAVE4.md` 原卡：**P-21**（试玩执行包）、**P-22**（商店页终稿）、**P-23**（预告片分镜）、**P-24**（授权台账，与 F-07 错开：P-24 做完整台账，F-07 做 A-21 风险缺口清单）、**P-25**（媒体包）、**P-26**（社区/Devlog）、**P-27**（商店页视觉）、**P-28**（音频方案）、**P-29**（上线检查清单）、**L-02**（商店视觉规格）、**L-03**（音效/环境音清单）、**L-04**（视觉资产清单）。全部 `docs/packaging/<ID>-*.md` + `REPORT_<ID>.md`；不得虚构未取得的授权/未实测的数据；口径以当前 0.2.0 实况 + F 轨后为准（写「截至 2026-12-16」）。

## 7. 批 5 · 审计补跑（P2）

- **A-18** 性能/兼容/移动/长时审计（`docs/handoff/A-18/`；clone 无 dist 时给测量脚本 + 检查表，lead 复跑；首屏/包体/60fps/1h 内存预算表 + 矩阵 + 阻断清单）。
- **A-23** 人物/心事/链/结局可达性矩阵 v2（`docs/handoff/A-23/`；44 人 × 亲疏/心事/链/结局；「只出场一次」名单；8 新人覆盖缺口；**建议等 F-01 合入后跑**，矩阵脚本可先写）。

## 8. 批 6 · K 轨续派（按依赖，P1/P2）

| 卡 | 优先级 | 依赖 | 说明 |
|---|---|---|---|
| **K-19** 发布门禁 `scripts/verify-release.mjs` | P1 | **F-02**（test-endings 就位） | 串 validate-content + sim-events + check-chain + test-ledger + test-endings + test-first-hour + release-check；先写框架，`test-endings.mjs` 不存在时允许 `--skip-missing` 但报告注明；不改 lead 的 `release-check.mjs` 语义（只调用）。 |
| **K-20** 试玩数据/遥测（本地 JSON，不联网） | P1 | 与 F-05 协调（`scenes.js`/`main.js`）；等 lead 通知或先交 `src/telemetry.js` 独立模块 + 接入 patch | 设置里入口 + 隐私友好；导出会话时长/首次回响/选路/节点/结局/卡点。 |
| **K-22** 桌面打包收官 | P1 | 独立（`desktop/`） | Electron 安装包/绿色版/离线/文件协议/升级覆盖；`docs/DESKTOP.md` 更新；沙箱内可自测；与 lead 配对合并。 |
| **K-29** 移动端/触屏收口 | P1 | 独立（`scenes.js`/`scenes.html`/`pano.js`/`main.js`） | 390×844 真机；HUD 重叠（vitalcard vs hud-right）、触屏拖动/点按、safe-area、面板全屏、横竖屏提示；截图 `docs/review/K-29/`。 |
| **K-30** Steam 集成实装 | P2 | K-14/K-22/K-26 | Electron 侧 Steamworks（云存档/成就同步/启动参数/Rich Presence）；`docs/STEAM.md`；密钥不进库；POC 可跑 + 设计。 |
| **K-18** Demo 打包/独立入口 | P2 | 独立 | `demo.html` 或 `?demo=1`；独立存档键 `lingxu.demo.save.v1`；首世 20–30 分钟；`scripts/build-demo.mjs`；与 lead 配对。 |
| **K-14** Steam 集成与成就/云存档适配 | P2 | K-22 先落 | W3 遗留：无 Steam 时优雅降级；成就清单来自 P-11；离线可用；**交 patch + 方案**，不直接改线上。 |
| **K-16** 发布脚本再工程 | P2 | 独立 | W3 遗留：增量发布/回滚/灰度（保留现 5 步安全门）；**只交 patch + dry-run 方案**，不直接改线上 `scripts/publish.sh`。 |

## 9. 口径与边界（务必遵守）

- **不动别人文件**：F 轨只碰本卡列出的文件；K-26/27/28 合并由 lead 做；`src/life.js` 仅 F-01/F-02/F-06 串行者动；`src/scenes.js`/`scenes.html`/`index.html`/`main.js` 仅 F-05/F-08/K-20/K-29 等指定卡动。
- **不虚构**：授权、外部数据、真人试玩、真机结果都必须注明「未测/待提供」；能测的给命令与输出。
- **校验命令**（提交前自检）：`node --check <改的 js>`；`node scripts/validate-content.mjs`（ERROR 0 · WARN ≤2 或说明）；`node scripts/test-ledger.mjs`（222 PASS）；`node scripts/check-chain.mjs`；`node scripts/sim-events.mjs 20`；相关卡加 `node scripts/test-first-hour.mjs` / `node scripts/test-endings.mjs` / `node scripts/release-check.mjs`（需要 dist 时说明未跑）。
- **交付**：`deliver/<ID>` 分支（从最新 `origin/main` 开）+ `docs/handoff/REPORT_<ID>.md`；报告结构：目标 → 改了什么（文件/行/新增）→ 前后指标 → 复跑命令与输出 → 遗留/风险 → 需要 lead 拍板项。
- **回报**：分支名 + SHA + 文件清单 + 指标 + 未完成；平台 4042/3003 停手回报。

## 10. 给团队助理的转发话术（可直接粘贴）

> 第三轮派单（2026-12-16 19:10），先读 `docs/handoff/DISPATCH_W4_ROUND3.md` 与 `docs/handoff/receipts/R-W4-ROUND2-BATCH.md`。
> 二轮 28 支已收：内容卡全部通过（C-18..25、E-10、E-11 首版、M-06..M-10、N-09、N-16 首版），K-21 通过，6 份审计全部转成 F 轨修复卡。C-21 2,101 字不压；E-11 的 `a2e*` 已放行，续派补 8 张；N-16 补 painter/night_walker；K-26/27/28 由 lead 合并中。
> 现在按优先级派：
> ① **P0 修复**：F-01 可达性排期修复（先做；A-17 的 367 事件/22 链开头/82 心事不可达、单世 p50 31、med 32.4%、check-chain 7/10 夹具）→ 合入后 F-02 结局 P0（A-19 D1/D2/D3）→ 合入后 F-06 数值（A-24）；并行 F-03 文案校对（A-25）、F-04 口径（A-20，只改文档）、F-07 合规补证（A-21）。
> ② **P1 内容续派**：E-12..E-16（`src/data_events_ext10..14.js`）、N-10..N-14（`over2..over5` + `pair_ext`，照 N-09 样板）；收口小单 E-11 补 8 张、N-16 补 2 人。
> ③ **P1 包装/资产**：P-21..P-29、L-02..L-04（照 TASKS_WAVE4 原卡）。
> ④ **P2**：A-18、A-23（A-23 等 F-01 合入后跑）、K-19（等 F-02）、K-20、K-22、K-29、K-18、K-30、K-14、K-16。
> 规则：每卡 `deliver/<ID>` + `docs/handoff/REPORT_<ID>.md`；F 轨报告写「改前→改后指标 + 复跑命令 + 残留」；不碰别人文件；`life.js` 只 F-01→F-02→F-06 串行；4042/3003 停手回报。F-05 等 lead 通知。
> 交付后我按卡验收回 R；有卡面不清或需要拍板的在报告末尾「需要 lead 拍板」列出，不自行扩围。

## 11. 优先级/状态速查

- P0：F-01 → F-02 → F-06；F-03/F-04 并行；E-11 补 8、N-16 补 2；K-19 等 F-02。
- P1：E-12..16、N-10..14、P-21..29、L-02..04、K-20/K-22/K-29、A-18、F-08。
- P2：F-05（等通知）、F-07、A-23、K-18、K-30、K-14、K-16。
