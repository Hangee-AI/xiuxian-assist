# 灵墟 1.0.0 发布清单 v2 & Go/No-Go 评审（W8-E1）

> 日期：2026-12-19 ｜ 基线：`origin/main@5908541`（`package.json` `1.0.0-rc.2`；线上 `v1.0.0-rc.2`）
> 依据：`docs/handoff/DISPATCH_W8_1_0_RELEASE.md §4`（8 条 Gate）、`docs/handoff/RULINGS_2026-12-19.md`（R-19-01 唯一口径 / R-19-03 / R-19-06）
> 范围：只读评审 + 复跑可运行测试/线上探测；不改源码、版本号、发布树、线上；1.0.0 实际构建与发布由 lead 执行。
> 判定语义：**GO** = 满足/可放行（带「待合入/发布后复跑」的标注项由对应批 1 卡或 lead 收口）；**NO-GO** = 当前存在阻断，必须处置；**等用户** = 仅用户/法务可完成，团队不伪造。
> 证据目录：`docs/handoff/rehearsal/W8-E1/`（本卡原始命令输出）；其余证据为仓库内既有文件。

## 0. 结论摘要（先看这里）

- **总体：NO-GO（1 项非用户阻断）**——线上 `1.0-rc.2` 仍有 **10/11 个禁用音频路径**经 Cloudflare 边缘缓存返回 `200 audio/mpeg`（`cf-cache-status: HIT`，`age=92480`）；发布树 `b0a83c9` 已无这些路径，`?nocache=` 返回 SPA HTML，属 **CDN 缓存残留**，需 lead/R-PLAT **purge 缓存并逐条复验**。这不影响源码/发布树「0 禁音频」判定，但在清理前不能对外宣称线上已清权、也不建议按现状叠加 1.0.0 发布。
- 其余非用户项：**GO**（其中 `metrics-content --gate` 阈值切换为 W8-A4 交付，当前基线脚本仍为旧阈值 18/24，6 个 FAIL 全部是阈值未同步，实测值逐项等于 R-19-01，W8-A4 合入后复跑即应全 PASS；1.0.0 终包/发布后复核由 lead / W8-A3 / W8-A6 / W8-E3 按卡收口）。
- 用户项 6 项：**等用户**（真人试玩 5 人、Steamworks AI 回执+条款、主体/定价/语言/发售日、音乐授权确认、生图/美术最终确认、上线后宣发）——见 §9，不伪造数据/回执/主体。

### 0.1 唯一 NO-GO：线上禁用音频缓存残留（P0，lead/R-PLAT）

```text
# docs/handoff/rehearsal/W8-E1/online-forbidden-audio-probe.log
assets/voice/bgm/bgm-1.mp3 -> 200 audio/mpeg 1453004
assets/voice/bgm/bgm-2.mp3 -> 200 audio/mpeg 2212172
assets/voice/bgm/bgm-3.mp3 -> 200 audio/mpeg 1738988
assets/voice/bgm/bgm-4.mp3 -> 200 audio/mpeg 1474604
assets/voice/bgm/bgm-5.mp3 -> 200 audio/mpeg 743948
assets/voice/bgm/bgm-6.mp3 -> 200 audio/mpeg 2620021
assets/voice/bgm/battle.mp3 -> 200 audio/mpeg 985292
assets/voice/bgm/ending.mp3 -> 200 audio/mpeg 435788
assets/voice/bgm/tiyuan-01.mp3 -> 200 text/html; charset=utf-8 33385
assets/voice/intro-a-full.mp3 -> 200 audio/mpeg 69371
assets/voice/intro-b-full.mp3 -> 200 audio/mpeg 96251

# docs/handoff/rehearsal/W8-E1/online-forbidden-audio-cachebust.log
assets/voice/bgm/bgm-1.mp3?nocache -> 200 text/html; charset=utf-8 33385
assets/voice/bgm/battle.mp3?nocache -> 200 text/html; charset=utf-8 33385
assets/voice/bgm/ending.mp3?nocache -> 200 text/html; charset=utf-8 33385
assets/voice/intro-a-full.mp3?nocache -> 200 text/html; charset=utf-8 33385
assets/voice/intro-b-full.mp3?nocache -> 200 text/html; charset=utf-8 33385

# headers bgm-1
content-type: audio/mpeg
cf-cache-status: HIT
age: 92480
cache-control: public, max-age=0, must-revalidate, public, max-age=604800
```

- 发布树核对（`docs/handoff/rehearsal/W8-E1/online-probe-and-tree.log`）：`b0a83c94a816d6a41aee7f33d56d11e493ceecc6` 内**无**上述禁用音频路径（`no forbidden audio paths in release tree`）。
- 来源：与 `REPORT_W7-G5.md §4.3` 记录的 1.0-rc 线上 P0 同一现象；1.0-rc2 发布后缓存仍未清。
- 处置（不是回滚版本）：lead/R-PLAT 在 Cloudflare Pages 执行 Purge Cache（或重新部署触发清理）→ 立即按 11 个路径复跑探测（全部应为 `text/html` 或 404，不得 `audio/mpeg`）→ 复验通过后本项改 GO；若同时发现其他异常按 W8-A7 回滚到 `b0a83c9` / 热修。
- 回滚：无需回滚版本；若清理后出现异常，按 `deliver/W8-A7` 的速查卡回滚到 `1.0-rc2`（`b0a83c9`）或 `0.3.1`（`fb93cd5`）。

## 1. Gate 1 · 口径与指标门禁（R-19-01 / W8-A4）

| # | Go 条件 | 判定 | 责任人 | 回滚 / 失效预案 | 证据（链接 / 命令） |
|---:|---|---|---|---|---|
| 1.1 | 对外口径唯一为 R-19-01：事件 **755** / 中文 **385,679**（约 38.6 万）/ 开篇 **68**（覆盖 97.1%）/ 回响链 **72** / 人物 **44**（栏 27/NPCS 11）/ 图鉴 10 类 244·去重 190 / 主线 4 章 54 节点；旧数作废 | GO | W8-A4 / lead | 口径回退需 lead 新裁决；文档按 commit revert | `RULINGS_2026-12-19.md §R-19-01`；`docs/handoff/metrics-1.0.0-rc.2.md §1` |
| 1.2 | `node scripts/metrics-content.mjs --gate` 在 R-19-01 新阈值下 **全 PASS（24/24）** | GO（条件：W8-A4 改阈值合入后复跑；当前基线脚本仍为旧阈值 18/24，6 个 FAIL 均为阈值未同步，实测值= R-19-01：755 / 385679 / 68 / 72 / 实读含决策 98∈[70,105] / 开篇 66/68=97.1%） | W8-A4 / lead | 阈值回退到 R-18-08 并重发裁决 | `docs/handoff/rehearsal/W8-E1/metrics-gate.log`（exit 1，18/24，逐项清单）；`docs/handoff/metrics-1.0.0-rc.2.md §6` |
| 1.3 | 单世节奏：中位 **129 卡** / 纯读 **77（实读 80）** / 含决策 **95（实读 98）** / 重复 **0.04%** / 空档年 **0** | GO | W8-A4 / lead | 只影响对外披露，不回滚版本；数字更正由 lead 裁决 | `docs/handoff/rehearsal/W8-E1/metrics-gate.log`（节奏行）；`metrics-1.0.0-rc.2.md §2` |
| 1.4 | 结局：**280 世（7 seed×40）12/12**、合并最高 **11.43%**；单 seed 最坏 22.5% 如实披露为随机方差，不承诺每 seed ≤17.5% | GO | W7-E2 / lead | 不改卡池；若需调权重走新裁决+回归 | `docs/handoff/metrics-1.0.0-rc.2.md §5`；`REPORT_INT28.md §4.1` |
| 1.5 | 稀有层 300 世覆盖 **100%**、300 世单卡均值 **42.1%（≥30%）**；开篇覆盖 **66/68 = 97.1%** 如实披露 | GO | W7-CAL / lead | 内容排期回退需回归 280 世/门禁 | `metrics-1.0.0-rc.2.md §3-§4`；`docs/handoff/rehearsal/W8-E1/metrics-gate.log` |
| 1.6 | 对外文档旧数字清零（`687` / `322,508` / 开篇 42 / 回响链 46 在对外文档 0 命中，历史报告除外） | GO（条件：W8-A4 同步文档合入后 grep 复核；当前基线实测 `24` 个 README/P-* 文档仍含旧数，本卡未改文档） | W8-A4 / lead | 文档回退到已同步版本 | 命令：`grep -rlE '687\|322,508\|322508' README.md docs/store/landing.html docs/packaging/P-*.md \| wc -l` → 当前 `24`；W8-A4 验收要求 0 |

## 2. Gate 2 · 内容与功能测试门禁

| # | Go 条件 | 判定 | 责任人 | 回滚 / 失效预案 | 证据（链接 / 命令） |
|---:|---|---|---|---|---|
| 2.1 | `validate-content` ERROR **0** / WARN **2**（既有 WARN） | GO | lead | 改内容后回退对应数据提交 | `docs/handoff/rehearsal/W8-E1/validate-content.log`（exit 0，ERROR 0 · WARN 2） |
| 2.2 | `test-first-hour` **88 PASS / 0 FAIL / 1 WARN**（Ⅲ-7 陈执事既有 WARN） | GO | lead | 首小时改动回退 `src/scenes.js` 对应段并重跑 | `docs/handoff/rehearsal/W8-E1/test-first-hour.log`（exit 0） |
| 2.3 | `test-endings` **107 PASS / 0 FAIL** | GO | lead | 回退结局相关提交 | `docs/handoff/rehearsal/W8-E1/test-endings.log`（exit 0） |
| 2.4 | `test-fates` **87 PASS / 0 FAIL** | GO | lead | 回退命格/排期改动并复跑 | `docs/handoff/rehearsal/W8-E1/test-fates.log`（exit 0） |
| 2.5 | `test-ledger` **222 PASS / 0 FAIL** | GO | lead | 回退账本改动并复跑 | `docs/handoff/rehearsal/W8-E1/test-ledger.log`（exit 0） |
| 2.6 | `check-chain` 全部 OK（剑狱账只多一行、runs 只 +1） | GO | lead | 回退链相关改动 | `docs/handoff/rehearsal/W8-E1/check-chain.log`（exit 0） |
| 2.7 | `test-save` **15 PASS / 0 FAIL**（损坏档/备份安全降级） | GO | lead | 存档 key 禁止回退；修复优先 | `docs/handoff/rehearsal/W8-E1/test-save.log`（exit 0） |
| 2.8 | 旧档迁移：0.3.1 / 0.4.0 / 1.0-rc1 / 1.0-rc2 → 1.0.0 全 PASS，损坏档/未来版本档降级有断言 | GO（条件：W8-A3 扩展断言合入后全 PASS；基线 test-save 15/0） | W8-A3 / lead | 迁移失败则阻止发布；已上线按 W8-A7 回滚 | `DISPATCH_W8_1_0_RELEASE.md` W8-A3 行；`test-save.log` |

## 3. Gate 3 · 模拟验证（280 世 / 300 世）

| # | Go 条件 | 判定 | 责任人 | 回滚 / 失效预案 | 证据（链接 / 命令） |
|---:|---|---|---|---|---|
| 3.1 | 300 世加跑：中位 129 卡 / 纯读 78 分 / 含决策 95 分 / 实读 81/98 / 重复 0.03% / 空档年 0 | GO | W7-CAL / lead | 排期/权重变更需回归 280 世 12/12 与 300 世 | `docs/handoff/metrics-1.0.0-rc.2.md §2` 注；`docs/handoff/rehearsal/W8-E1/metrics-gate.log` |
| 3.2 | 300 世可达性如实披露：事件 243/755=**32.2%**、心事叫住 222/265=**83.8%**、开篇 66/68=**97.1%** | GO | W7-CAL / lead | 不改目标不凑数；对外只按披露值 | `metrics-gate.log`（可达性行）；`metrics-1.0.0-rc.2.md §3` |

## 4. Gate 4 · 线上体验与前端（404 / 首卡 / 视口）

| # | Go 条件 | 判定 | 责任人 | 回滚 / 失效预案 | 证据（链接 / 命令） |
|---:|---|---|---|---|---|
| 4.1 | 关键路径动态 **404 = 0**（1440×900 / 390×844；标题→首启→首卡→命格→舆图→账本→结局终章 + 图鉴） | GO | W7-CLEAN / lead | 缺图回退到墨迹/首字兜底；严重则按 W8-A7 回滚 | `REPORT_INT28.md §3`（404 URL 0 / 事件 0）；`REPORT_W7-CLEAN.md §0` |
| 4.2 | 首卡 **≤30s**（两视口）：实测 15,448ms / 15,412ms | GO | W7-A2 / lead | 首卡慢于 30s 阻止发布；回退相关优化提交 | `REPORT_INT28.md §3`；`docs/handoff/REPORT_W7-A2.md` |
| 4.3 | 三视口（1920×1080 / 1440×900 / 390×844）无横向溢出、JS pageError **0** | GO | W8-A5 / lead | 回退样式/脚本变更；阻断则 W8-A7 回滚 | `REPORT_INT28.md §3`（1440/390：溢出 0/错误 0）；`REPORT_W7-SS.md §2.3`（36 张截图 console 0、overflow 0） |
| 4.4 | 线上当前版本/关键页/关键 JS：`/`、`/scenes`、`/shijing`、`/yujian`、`/petal2d`、`/dungeon`、`/panorama` 全 200；`scenes.js`/`shijing.js`/`yujian.js` 真内容非 SPA HTML | GO | lead / W8-E3 | 单入口异常按 R2 下线入口；全量异常 W8-A7 回滚 | `docs/handoff/rehearsal/W8-E1/online-probe-and-tree.log`（exit 0，rc2：`index-DaFHhXu4.js`/`index-B-9Cjs8w.css`；6 子页 200；3 JS html=false） |

## 5. Gate 5 · 构建、发布门禁与包

| # | Go 条件 | 判定 | 责任人 | 回滚 / 失效预案 | 证据（链接 / 命令） |
|---:|---|---|---|---|---|
| 5.1 | `node scripts/release-check.mjs` **60 PASS / 0 FAIL**（1.0.0 终版在 lead 完整工作区复跑） | GO（基线 rc2 实测 60/0；1.0.0 终版由 W8-A6/lead 复跑并贴输出） | W8-A6 / lead | 任一 FAIL 阻断发布；回退对应提交 | `REPORT_INT28.md §6.2`（exit 0，60 PASS / 0 FAIL） |
| 5.2 | `npm run build:all` **exit 0**；`dist/` 224 文件 / 27.82 MiB（rc2 基线） | GO（1.0.0 终版由 lead 重建并回填体积/文件数） | W8-A6 / lead | 构建失败即停；回退到 rc2 发布树 | `REPORT_INT28.md §6.1` |
| 5.3 | 干净目录 `build:all + release-check + publish.sh` 演练 **exit 0**；禁音频 0、结局 CG 齐 | GO（机制已演练；1.0.0 终包按 W8-A6 再演练） | W8-A6 / lead | 演练失败不发布；回退发布树 | `REPORT_W7-F7.md §0/§3.2`；`REPORT_INT22.md §3` |
| 5.4 | 源包/发布树 **0 禁音频**：源包 BGM 5 首全 CLEAR；rc2 发布树 `b0a83c9` 无 11 个禁用路径 | GO | W7-G5 / lead | 发现禁音频立即下线/替换并回滚 | `REPORT_W7-G5.md §3.1/§4.2`；`docs/handoff/rehearsal/W8-E1/online-probe-and-tree.log`（`no forbidden audio paths in release tree`） |
| 5.5 | **线上禁用音频端点不可访问（CDN 缓存已清）**：11 条路径不得返回 `audio/mpeg` | **NO-GO**（当前 10/11 返回 `200 audio/mpeg`，CDN HIT age=92480；`?nocache` 为 HTML → 源已删、缓存未清） | lead / R-PLAT | 无需回滚版本：CF Purge Cache / 重新部署 → 逐条复验；异常按 W8-A7 回滚到 `b0a83c9` | `docs/handoff/rehearsal/W8-E1/online-forbidden-audio-probe.log`、`online-forbidden-audio-cachebust.log`；`REPORT_W7-G5.md §4.3` |
| 5.6 | 可玩包 `lingxu-1.0.0-playable.zip`：`unzip -t` 无错、解压 `dist/` 与仓库 `dist/` `diff -rq` 0 差异、sha256/字节/文件数记录 | GO（1.0.0 终包由 W8-A6/lead 打并回填；rc2 同流程已验证：22,154,052 B / 225 文件 / sha256 `63542a30…`） | W8-A6 / lead | 包损坏不发布；回退到 rc2 包 | `REPORT_INT28.md §6.3` |
| 5.7 | 包内实机验收：页脚版本、图鉴 244/190/73、404=0、首卡 ~15.5s、两视口 | GO（1.0.0 终包按 W8-A6/lead 复验） | W8-A6 / lead | 复验失败不发布；回退 | `REPORT_INT28.md §6.4` |
| 5.8 | 版本/元数据一致：`package.json`、`app-version.json`、页脚 `#title-version`（由 `legal-config` 读 package）、`CHANGELOG` 均 1.0.0 | GO（条件：W8-A1/lead 改版本并过 release-check 版本项；基线 rc2 一致） | W8-A1 / lead | 版本回退需重新构建/发布，禁用旧包混发 | `package.json` 当前 `1.0.0-rc.2`；`app-version.json` `webVersion=1.0.0-rc.2`；`REPORT_INT28.md §6.4` |

## 6. Gate 6 · 可玩包与归档（补充）

| # | Go 条件 | 判定 | 责任人 | 回滚 / 失效预案 | 证据（链接 / 命令） |
|---:|---|---|---|---|---|
| 6.1 | `START.md` + `dist/` 打包完整；不含源码/`.git`/`node_modules`；可离线双击打开 | GO（1.0.0 终包由 W8-A6 复验） | W8-A6 / lead | 包不完整不发布 | `REPORT_INT28.md §6.3` |
| 6.2 | 第三方许可全文随包：`THIRD_PARTY_LICENSES.txt`（Noto OFL / three MIT / pixelfx MIT / Vite-esbuild / aholo） | GO | W8-D3 / lead | 许可缺失阻止发布；补回许可文件 | `REPORT_W7-G5.md §3.1`（12,180 B，5 项全文，`third_party_licenses.ok=true`）；`src/legal-config.js thirdParty` |

## 7. Gate 7 · 线上 1.0.0 发布与回滚（lead 发布后）

| # | Go 条件 | 判定 | 责任人 | 回滚 / 失效预案 | 证据（链接 / 命令） |
|---:|---|---|---|---|---|
| 7.1 | 线上 v1.0.0：版本 `v1.0.0`、首页 hash、关键页 200、404=0、首卡 ≤30s 复核 PASS | GO（发布后 lead/W8-E3 按 W8-A7 执行；当前 rc2 基线 probe 全 200） | lead / W8-E3 | 1.0.0→1.0-rc2（`b0a83c9`）→1.0-rc1（`2a80d3d`）→0.3.1（`fb93cd5`） | `docs/handoff/rehearsal/W8-E1/online-probe-and-tree.log`；`DISPATCH_W8_1_0_RELEASE.md §4` Gate 7 |
| 7.2 | 回滚 runbook v2 + 演练 exit 0，回滚 hash/故障话术/热修流程可照抄 | GO（交付在 `deliver/W8-A7@0c77a1a`，待合入 main） | W8-A7 / lead | runbook 自身失效时用 `ROLLBACK-PLAYBOOK.md` / CF 控制台 | `deliver/W8-A7`：`docs/packaging/RELEASE-DAY-QUICK-CARD.md`、`docs/handoff/REPORT_W8-A7.md`、`docs/handoff/rehearsal/W8-A7/` |
| 7.3 | 发布后 1h 值守、P0/P1 分诊、热修 72h 窗口、公告模板就绪 | GO | lead | 触发 P0 按 W8-A7 回滚；P1 按 `HOTFIX-SOP.md` 热修 | `docs/packaging/HOTFIX-SOP.md`；`docs/packaging/ROLLBACK-PLAYBOOK.md`；`deliver/W8-A7` 速查卡 §3-§4 |

## 8. Gate 8 · 物料齐备（团队交付；批 1 并行卡合入后复核）

| # | Go 条件 | 判定 | 责任人 | 回滚 / 失效预案 | 证据（链接 / 命令） |
|---:|---|---|---|---|---|
| 8.1 | 主预告片 45–60s + 竖屏 30s（可播放、无黑屏/爆音、口径 R-19-01、授权无问题） | GO（W8-B1 交付，合入后复核成片） | W8-B1 | 不合格物料下线，不使用 | `docs/packaging/P-23-trailer-final.md`；`DISPATCH_W8_1_0_RELEASE.md` W8-B1 行 |
| 8.2 | 商店页/落地页 1.0（主视觉、6–8 截图、文案 R-19-01、无 404、AI 披露/隐私链接） | GO（W8-B2 交付，合入后复核；当前 `docs/store/landing.html` 仍为旧数，由 W8-A4/B2 同步） | W8-B2 | 回退到已核对版本；不发布未过检页面 | `docs/store/landing.html`；`docs/packaging/P-22-store-final.md`；W8-B2 卡 |
| 8.3 | Press Kit（logo/keyart/截图/fact sheet/联系/AI 声明）齐备 | GO（W8-B3 交付，合入后复核） | W8-B3 | 撤下缺件条目 | `docs/packaging/P-25-press-kit.md`；`docs/packaging/P-08-press-kit.md` |
| 8.4 | 发布公告/社媒文案 5 篇（B 站长文/短帖/群消息/Steam 新闻/英文短版） | GO（W8-B4 交付，合入后复核） | W8-B4 | 文案违规即撤换 | `docs/packaging/P-30-store-copy.md`；`docs/packaging/P-26-community-devlog.md` |
| 8.5 | 5 人试玩执行包 v2（试玩包/链接、主持话术、观察表、≥15 题问卷、知情同意/隐私、汇总模板） | GO（W8-C1 交付；基线 P-21/P-21-v2 已有） | W8-C1 | 材料缺件不启动试玩 | `docs/packaging/P-21-playtest-kit.md`；`docs/packaging/P-21-v2/` |
| 8.6 | AI 披露/台账材料（Steamworks 披露 draft、AI 台账 v3 88 条处置、第三方许可 FULL、音频复核） | GO（团队材料由 W8-D1/D2/D3/D5 交付；基线 `P-04`/`A-21`/`K-20R` 已备；**回执/签署属用户项**） | W8-D1/2/3/5 | 材料与事实不一致即返工；不得写「全手绘/零 AI」 | `docs/packaging/P-04-assets-ai-legal.md`；`docs/packaging/A-21-rights-ledger.md`；`docs/packaging/K-20R-rights-ledger.md`；`REPORT_W7-G5.md` |
| 8.7 | 玩家 FAQ + 1.1 路线图（不带承诺）+ 本发布清单 | GO（W8-D6 / W8-E2 交付；本清单已交付） | W8-D6 / W8-E2 / W8-E1 | 文档不符事实即改回 | `docs/packaging/P-02-steam-page.md`（FAQ 基线）；本文件；W8-D6/E2 卡 |

## 9. 用户项（R-19-06；团队不伪造，全部「等用户」）

| # | 用户项 | 判定 | 责任人 | 回滚 / 失效预案 | 证据 / 说明 |
|---:|---|---|---|---|---|
| U1 | **真人试玩 ≥5 人**（用 W8-C 执行包；观察表/问卷原始记录） | 等用户 | 用户 | 未完成前不宣称通过试玩验证；不得用 AI 伪造数据 | `RULINGS_2026-12-19.md` R-19-04/R-19-06；`docs/packaging/P-21-v2/`；当前 0/5（无记录） |
| U2 | **Steamworks AI 内容披露回执 + 平台条款确认**（含适用法务/OpenRAIL 签收 G-08） | 等用户 | 用户 / 法务（lead 协助） | 无回执不得宣称已通过 Steam AI 审核；材料草稿由 W8-D2/D1 提供 | `docs/packaging/asset-receipts/steam-ai-disclosure-status.md` 标 BLOCKED；`REPORT_W7-G5.md §5`（G-04/G-08 BLOCKED） |
| U3 | **主体信息（`src/legal-config.js`）、定价、语言、发售日** | 等用户 | 用户 | 不填则合规页显示 `TODO(用户填写)`、商店法律/定价/语言/日期不能提交；不伪造 | `src/legal-config.js:19-27` 等 7 字段占位；`docs/handoff/W6/USER-TO-FILL.md`；W8-D4 报告 |
| U4 | **主题曲/音乐授权确认**（若沿用；含曲目凭证/替换决定） | 等用户 | 用户 | 未确认不得宣称已获商用授权；必要时下线/替换曲目 | `RULINGS_2026-12-19.md` R-19-06；`REPORT_W7-G5.md §3.1/§5`（5 首程序化 BGM CLEAR；用户确认项） |
| U5 | **生图/美术最终确认**（88 条 W7 AI 美术 BLOCKED 处置与最终选用签字） | 等用户 | 用户 | 未确认前不得宣称 88 条已清权；可按 W8-D1 逐条替换/标注 | `REPORT_W7-G5.md §3.2`（W7-B1 12 / B2 60 / B3 16 = 88 BLOCKED）；`RULINGS_2026-12-19.md` R-19-03/R-19-06 |
| U6 | **上线后宣发（B 站/社媒/好友）与反馈回收** | 等用户 | 用户 | 未执行不写「已宣发」；节奏表由 W8-E4 提供 | `RULINGS_2026-12-19.md` R-19-06；`DISPATCH_W8_1_0_RELEASE.md` W8-E4 |

## 10. 复跑命令（评审可重复执行）

```bash
# 本卡实测（只读；基线 main@5908541）
node scripts/validate-content.mjs
node scripts/test-first-hour.mjs
node scripts/test-endings.mjs
node scripts/test-fates.mjs
node scripts/test-ledger.mjs
node scripts/test-save.mjs
node scripts/check-chain.mjs
node scripts/metrics-content.mjs --gate     # 当前基线旧阈值 18/24；W8-A4 合入后应为全 PASS
node scripts/rollback-publish.mjs probe --url https://xiuxian1-a10.pages.dev/

# 线上禁音频复核（11 条路径必须全部非 audio/mpeg）
for p in assets/voice/bgm/bgm-{1..6}.mp3 assets/voice/bgm/battle.mp3 \
  assets/voice/bgm/ending.mp3 assets/voice/bgm/tiyuan-01.mp3 \
  assets/voice/intro-a-full.mp3 assets/voice/intro-b-full.mp3; do
  echo "$p -> $(curl -sS -o /dev/null --max-time 15 -w '%{http_code} %{content_type} %{size_download}' https://xiuxian1-a10.pages.dev/$p)"
done
```

## 11. 证据索引（本卡）

- `docs/handoff/rehearsal/W8-E1/validate-content.log`（exit 0，ERROR 0/WARN 2）
- `docs/handoff/rehearsal/W8-E1/test-first-hour.log`（exit 0，88/0/1）
- `docs/handoff/rehearsal/W8-E1/test-endings.log`（exit 0，107/0）
- `docs/handoff/rehearsal/W8-E1/test-fates.log`（exit 0，87/0）
- `docs/handoff/rehearsal/W8-E1/test-ledger.log`（exit 0，222/0）
- `docs/handoff/rehearsal/W8-E1/test-save.log`（exit 0，15/0）
- `docs/handoff/rehearsal/W8-E1/check-chain.log`（exit 0）
- `docs/handoff/rehearsal/W8-E1/metrics-gate.log`（exit 1，18/24；6 FAIL 全部旧阈值）
- `docs/handoff/rehearsal/W8-E1/online-probe-and-tree.log`（rc2 probe 全 200；发布树无禁音频路径）
- `docs/handoff/rehearsal/W8-E1/online-forbidden-audio-probe.log`（10/11 返回 audio/mpeg）
- `docs/handoff/rehearsal/W8-E1/online-forbidden-audio-cachebust.log`（?nocache 返回 HTML；CF HIT age=92480）
- 既有证据：`docs/handoff/REPORT_INT28.md`、`docs/handoff/REPORT_W7-CLEAN.md`、`docs/handoff/REPORT_W7-G5.md`、`docs/handoff/REPORT_W7-SS.md`、`docs/handoff/REPORT_W7-F7.md`、`docs/handoff/metrics-1.0.0-rc.2.md`
