# REPORT_W6-17 · 灵墟 1.0-rc 独立终审（只核不改）

- 日期：2026-12-18（Asia/Shanghai）
- 基线：`lingxu/integration` @ `61a9c1ffa4821ea27b9b81590af3413d3c7690d8`（LX-INT20）
- 交付分支：`deliver/W6-17`（仅本报告 + `docs/review/w6/W6-17/` 证据；未改任何源码/内容/构建脚本/发布脚本）
- 环境：Linux / Node v22.23.4 / npm 10.9.9 / Playwright + `/opt/google/chrome/chrome` 157 / 5 vCPU 无 GPU
- 结论前置：**当前基线不可以发布 1.0-rc（No-Go）**。不是“报告写得不够好”，是 3 个 P0 阻断项仍在：`metrics:gate` 硬门槛 22/25 FAIL、发布树/线上未授权音频未清、`publish.sh` 第 5 步仍漏复制 `endings`（结局 CG 与第三方许可文本仍上不了线）。另有 `test-fates` 回归 FAIL、W6-06 报告/证据未合入、候选 zip 不在本沙箱可核、合规 100% 未达等 P1。

> 对外数字仍只用 R-18-06 口径（§8）。本文中 `322,508 / 117 卡 / 纯读 59 / 280 世 11/12` 等为 `metrics:gate` 的**实测偏差**，仅用于门禁诊断，不用来改写对外文案，也不拿口径掩盖偏差。

---

## 0. 先看：报告说“通过”但独立实测不过的 6 处

1. **全量测试并非全绿**：W6-09 报告写 `test-fates 87 PASS / 0 FAIL`（基线 `d73fd8c` 实测成立），但终审基线实测 **`test-fates` 86 PASS / 1 FAIL**（Ⅻ-2）。二分定位：`eedcd8d`(W6-04) 与 `319ad2b`(W6-05) 均 87/0；合入 `5e39309`(W6-06F) 后变 86/1。W6-06F 自检清单与 LX-INT20 门禁清单**都没有跑 `test-fates`**。
2. **`metrics:gate` 报告仍是 25/25 PASS，但当前实际是 22/25 FAIL、退出码 1**。`docs/handoff/metrics-0.4.0.md:5` 仍写“硬门槛 PASS（25/25 通过）”，那是 `d73fd8c` 的旧产物；当前 3 项硬门槛 FAIL（§3.1）。
3. **W6-15 只把 `endings` 补进了 `publish.sh:83` 的 dist-share 循环，第 5 步发布树拷贝白名单 `publish.sh:214` 仍没有 `endings`**。即使按现在脚本重建发布，`assets/endings/*` 仍不会进发布树/线上；实测线上 `assets/endings/ending-ascend-v1.jpg` 仍返回 `200 text/html 23726`（SPA 回退）。`THIRD_PARTY_LICENSES.txt` 线上同样仍是 SPA 回退。
4. **W6-01F 声明的 SW P0 修复只在本地候选 `dist` 生效，线上仍是旧 v3**：实测线上 `/sw.js` 仍含 `lingxu-shell-v3`；`test-sw-nav` 本地候选为 10 PASS / 0 FAIL。1.0-rc 未发布前不能称“线上 P0 已清”。
5. **W6-12 报告称“实机图已按线上 v0.4.0 重拍”，但交付的是 14 幕 × 2 视口（1440×900 / 390×844），不是派单写的 8 张 1920×1080**；校验脚本 34 OK/0 FAIL 只校验了它自己的规格。S11 当前是落款占位，不是结局 CG。
6. **W6-06 的验收报告与证据没有合入基线**：`git ls-files docs/handoff/REPORT_W6-06.md docs/review/w6/W6-06` 命中 0；只需 `origin/deliver/W6-06` 才有。基线只有 W6-06F 的修复报告；W6-06 的 P1“60 秒内第一卡 89.6s”在本基线仍未见修复或降级记录。

---

## 1. 独立复跑总门禁（全部本机实跑）

### 1.1 构建 / 校验 / 发布检查

| 项 | 命令 | 实测 | 证据 |
|---|---|---|---:|
| 全量语法 | `git ls-files '*.js' '*.mjs' '*.cjs'` 逐个 `node --check` | `checked=751 fail=0` | 终端输出 |
| 依赖 | `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci` | exit 0（423 packages） | `/tmp/w617-build.log` 同批 |
| 全量构建 | `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm run build:all` | exit 0；`dist` **151 文件 / 34,409,683 B**；`dist/assets/endings` **8 文件** | 终端输出 |
| 发布检查 | `npm run release:check` | exit 0；**33 PASS / 0 FAIL「全部通过」** | `/tmp/w617-releasecheck.log` |
| 内容校验 | `node scripts/validate-content.mjs` | exit 0；`ERROR 0 · WARN 2` | `/tmp/w617-gates/validate.log` |
| 链校验 | `node scripts/check-chain.mjs` | exit 0；`OK 剑狱账只多一行、runs 只 +1` | `/tmp/w617-gates/check-chain.log` |
| 第二幕审计 | `node scripts/audit-act2.mjs` | exit 0（`事件总池 687 · 第二幕卡 64`） | 终端输出 |
| 内容指标门禁 | `node scripts/metrics-content.mjs --gate --json=/tmp/w617-metrics.json --md=/tmp/w617-metrics.md` | **exit 1；22/25 FAIL** | `/tmp/w617-metrics.log`；§3.1 |
| 商店素材校验 | `node docs/packaging/store-assets/tools/check-store-assets.mjs` | exit 0；`34 OK, 0 FAIL`（但见 W6-12 规格偏差） | 终端输出 |
| 权利台账 | `node scripts/verify-rights-ledger.mjs` | 基线 130/130 一致；`compliance_pass=false`，`open_blockers=[G-04,G-06,G-08]` | 终端 JSON |
| 权利严格模式 | `node scripts/verify-rights-ledger.mjs --strict` | **exit 1**；`p0_audio_files_in_publish_tree` 11 个；发布树 751 文件中 BLOCKED 247 | `/tmp/vrl-strict.log` |
| 本地性能抽样 | `node scripts/perf-k14.mjs --runs 3 --targets title,scenes` | 中位：`title 106ms` / `scenes 152ms`（本地 dist，3 次；每轮 1 个缺素材 404） | `/tmp/w617-perf.log` |

### 1.2 全部 `test-*.mjs`（20 个；逐条实跑）

```text
test-a22f          3 PASS / 0 FAIL          exit 0
test-actions      75 PASS / 0 FAIL          exit 0
test-alchemy     125 PASS / 0 FAIL          exit 0
test-breaking    108 PASS / 0 FAIL          exit 0
test-codex        80 PASS / 0 FAIL          exit 0
test-duel        115 PASS / 0 FAIL          exit 0
test-economy      10 PASS / 0 FAIL          exit 0
test-endings      99 PASS / 0 FAIL          exit 0
test-fates        86 PASS / 1 FAIL          exit 1   ← FAIL Ⅻ-2
test-first-hour   88 PASS / 0 FAIL / 1 WARN exit 0   （WARN Ⅲ-7 accepted）
test-goals        41 PASS / 0 FAIL          exit 0
test-heartdemon   75 PASS / 0 FAIL          exit 0
test-ledger      222 PASS / 0 FAIL          exit 0
test-probe-html    6 PASS / 0 FAIL          exit 0
test-risk         97 PASS / 0 FAIL          exit 0
test-save         15 PASS / 0 FAIL          exit 0
test-shijing     125 PASS / 0 FAIL          exit 0
test-sw-nav       10 PASS / 0 FAIL          exit 0   （308 重定向 23 次 · 1440×900）
test-way-fallback 21 PASS / 0 FAIL          exit 0
test-yujian       39 PASS / 0 FAIL          exit 0
```

**`test-fates` 失败原文（[scripts/test-fates.mjs:594](scripts/test-fates.mjs#L594)）：**

```text
FAIL Ⅻ-2 同种子下不同命格撞见的事件序列不同 · 前 6 张：剑骨=o_pick>o_pick>o_pick>o_pick>o_pick>o_pick / 药人=o_pick>o_pick>o_pick>o_pick>o_pick>o_pick
===== 86 PASS / 1 FAIL =====
```

**根因定位**：`lifeRun()` 只抽卡、不选卡（仅应用命格选项）。W6-06F 把 `WAY_PICK` 前移到 `src/life.js:5758`（`wayPickDue` 于 `src/life.js:656-659`），在 `origin` 未设置/`way` 未设置时，`drawEvent` 在 18 岁后总是返回 `WAY_PICK`，两人的事件序列被同一张必答卡占满（前 28 年 `o_pick`，之后 `w_pick`），命格差异被吞掉。二分实测：

```text
/ tmp/wt-040 (d73fd8c)       PASS Ⅻ-2  → 87 PASS / 0 FAIL
/tmp/wt-eedcd8d (W6-04)      PASS Ⅻ-2  → 87 PASS / 0 FAIL
/tmp/wt-319ad2b (W6-05)      PASS Ⅻ-2  → 87 PASS / 0 FAIL
/tmp/wt-5e39309 (W6-06F)     FAIL Ⅻ-2  → 86 PASS / 1 FAIL
```

### 1.3 线上指纹（只读探测）

```text
线上 https://xiuxian1-a10.pages.dev/
  标题入口：index-CKLlvKrh.js（sha256 前 16 位 f5cfbd82aae41742） / index-C8bpnKBU.css
  /scenes.js sha1[10] = 2a5b840b2e
  /sw.js CACHE_VERSION = lingxu-shell-v3（仍是旧版，非 W6-01F 的 v4）
  发布树 HEAD（xiuxian-little-game-）：efbdd46a7f1e293e99862fe0fa92d02efb710552（未变）
```

- 线上仍为 **0.4.0**（`package.json` 0.4.0；候选包名为 `lingxu-1.0.0-rc-playable.zip` 但内部版本未升；发版前是否改版本号**待 lead 定**）。
- 候选构建尚未发布，W6-17 卡面的“发布后 URL 复验”目前只能复核 0.4.0 基线；见 §7 P1-5。

---

## 2. 逐卡判定（W6-01 ～ W6-16；含 01F/06F/08F/09F 说明）

> 判定口径：只看派单验收线与独立实测；`PASS` = 验收线在该卡范围内成立；`FAIL` = 验收线不成立或有未修项；`BLOCKED` = 缺外部/用户数据或产物。

| 卡 | 判定 | 独立核验证据（命令/行号/文件） | 备注 / 残留 |
|---|---|---|---|
| **W6-01** 线上 0.4.0 实机复验 | **PASS**（修复由 01F 落地；线上未重部署） | `docs/handoff/REPORT_W6-01.md` + `docs/review/w6/W6-01/` 57 文件存在；`test-sw-nav` 10/0；线上 0.4.0 指纹与报告一致（`index-CKLlvKrh.js`、`scenes.js 2a5b840b2e`） | 线上 `sw.js` 仍 `lingxu-shell-v3`（P0-1 未部署）；P2-1 poster、P2-2 31 文件 SPA 回退仍在；P1-1 合规 5 处 `TODO(用户填写)` 待用户 |
| **W6-02** P2 清理包 | **PASS** | `scripts/audit-act2.mjs` exit 0；`scenes.html:3171-3173` 641–1180 媒体查询在位；`app-version.json:4` 已注明 Android 旧包；`P-18` 已 0.4.0；`test-first-hour` 88/0/1；`docs/review/w6/W6-02/` 6 图 + 2 JSON 存在 | 独立复核：768/820/1100 未再测出「宗门广场×百宝阁」重叠（见 §4.3 观察项）；文档数字按 R-18-06 写 324,488，与当前实际 322,508 的冲突归争议 1 |
| **W6-03** 内容指标门禁脚本 | **FAIL**（集成态） | 脚本本身可跑；基线态 25/25 见 `docs/handoff/REPORT_W6-03.md`；**当前 `--gate` exit 1、22/25 FAIL**（`scripts/metrics-content.mjs:620,662` 硬门槛） | `docs/handoff/metrics-0.4.0.md:5` 仍写 25/25 PASS（旧产物未重生成）；3 项 FAIL 根因归 W6-04/W6-06F + 口径（§3.1） |
| **W6-04** 文本终审（150 张） | **PASS**（交付成立；引发口径漂移） | `docs/review/w6/W6-04/sample-150.txt` 存在；`validate-content` ERROR 0；`test-first-hour` 88/0/1；`check-chain` exit 0；抽查 `src/data_events_ext10.js:543`「她腿不好」、`data_events_ext11.js` 丹房婆婆 8 处、旧时代词 0 命中；`git diff d73fd8c..61a9c1f -- src/data_*.js` = 49 文件 +115/−115 | 报告称 51 文件/118 行，实测数据文件 49/115；`data_*.js` 中文由 324,488 → **322,508（−1,980）**，40 世纯读 65→62（仍 ≥60），成为 L1 主因之一；7 条遗留未改（TA/人称/术语/大比时间线） |
| **W6-05** 结局演出与图鉴收口 | **PASS** | `test-endings` 99/0；`docs/review/w6/W6-05/` 30 文件（12 类 after/before 截图 + `after-dom-check.json`）；`src/life.js` `ENDING_TALES/attachEndingTale` 在位；12 类尾景图全部存在于 `public/assets/scenes/`（脚本逐项 OK） | 线上结局 CG 仍缺是 W6-15/publish 问题（§3.3）；12 结局仍共用四族 8 张 CG（W6-05 已披露为待拍板） |
| **W6-06** 首小时/前 30 分钟实测 | **FAIL** | `git ls-files docs/handoff/REPORT_W6-06.md docs/review/w6/W6-06` = **0**（只在 `origin/deliver/W6-06`）；P0 已由 W6-06F 修复（`test-way-fallback` 21/0）；P1「60 秒内第一卡」报告实测 89.6s、未修也未降级记录；本地独立首笔开链：当前 **19 岁**（基线 18 岁，仍在 3 年内）；自动走查两视口无 JS pageerror | 报告/证据未合入基线 = 验收物缺失；P1 未收口；W6-06F 引入 `test-fates` 回归（§1.2）与节奏/结局漂移（§3.1） |
| **W6-07** 音频/视听收口 | **PASS**（卡面交付） | `docs/packaging/L-03-sfx-list.md`、`P-28 §8/§9`、`REPORT_W6-07.md` 与 `artifacts/W6-07/` 存在；`src/pano.js`/`src/yujian/fx.js`/`src/shijing/audio.js`/`src/bgm.js` 4 处 P1 修复在位；`build:all` exit 0、`release-check` 33/33 | 发布树 8 BGM+tiyuan+2 旁白仍在线（P0，归 W6-15/lead）；斗法战斗曲未接线、结局无合成回退、混音 3 处差距、标题开场静音等 disclosed 未改 |
| **W6-08** QA 矩阵 A | **PASS** | `docs/review/w6/W6-08F/results.json` `145 PASS / 0 FAIL`；`scenes.html:586-587` 抽屉让位规则在位；本机 390 实测 `#hour-guide` z-index 从 `14` → 抽屉打开时 `5`（`docs/review/w6/W6-17/evidence.json` `extra`）；`test-sw-nav` 另测 10/0 | 资源 404 来自镜像缺大件素材（非 JS 错误）；Edge 未测如实披露；大限页目标条 P2 仍待定 |
| **W6-09** QA 矩阵 B | **PASS**（P0/P1 由 09F 修复） | `src/scenes.js:3223-3224` 补回 `danLevel/lieOdds`；`src/scenes.js:5383-5394` 先 `realmMap.start` 后 `spend(5)`；`scenes.html:2513-2528` `body.q-low` 规则在位；本机实机：`__scene.open('realm')`→`#realm-go` 年 56→61（Δ5）、`realmActive=true`、无 pageerror；`__scene.open('forest')` 面板正常打开（`docs/review/w6/W6-17/390-forest-panel.png`）；`docs/review/w6/W6-09/` 80 文件（12 结局图齐） | 09F 未重跑 12 结局全量（只改了秘境/森林/画质/栏位，`test-endings` 99/0 覆盖判定）；残留 P2-01 成就 60 vs 43 文档、P2-02 指南落点、P2-03 图鉴合计 317/263 展示；`/yujian` fps 未覆盖 |
| **W6-10** 性能/包体/内存复测 | **PASS**（有结论；限制已披露） | `docs/review/w6/W6-10/` 25 文件、`perf-local.json`/`memory-*.json`/`soak-10min.json` 存在；本次独立构建 `dist` 151 文件/34,409,683 B（与 0.4.0 记录同尺寸）；独立 perf 3 次中位 title 106ms / scenes 152ms | **未覆盖**：1h 曲线只跑 10min、Edge 无二进制、3D 帧率在无 GPU 下不可判定；不宣称 60fps/1h 达标；BGM/大图加载未拖慢首屏可复现 |
| **W6-11** 发布工程 | **PASS**（演练/脚本；CF 真能力未实测） | 3 脚本 `node --check` 全过；`docs/handoff/rehearsal/W6-11/` 11 份日志 + `release-day-check.md` 存在；本机复跑 `release-day-check --phase pre-1h --skip-tests`：线上/快照一致、`ONLINE-01` 等 11 项 PASS；当时唯一阻断 `REPO-02` 是本次构建产生的 6 个未跟踪根产物（已清理，非脚本缺陷） | CF 分支预览、Dashboard/API 回滚、真实 `preview` push 未实测（无凭证）；P-29 由 W6-14 更新后需同步引用；`publish.sh` 仍有 §3.3 漏洞，W6-11 的 `PUBLISH-01` 静态检查未发现 `endings` 漏拷 |
| **W6-12** 商店实机图 + capsule | **FAIL**（规格不符） | `check-store-assets.mjs` 34 OK/0 FAIL，但 `capture-manifest.json` + 实测尺寸：**28 张 = 14 幕 × (1440×900 + 390×844)**，**无 1920×1080**；S11 为线上大限落款占位（`REPORT_W6-12.md` §4 自述非 CG）；capsule 成品 **0/7 PENDING_USER_ART** | 派单要求“8 张 1920×1080 实机截图”；当前未满足；需与 lead 确认改用 1440×900 还是重拍 1920×1080；S11 待 endings 上线后重拍；capsule 待用户侧出图（按卡面允许出清单） |
| **W6-13** 预告片/短视频 | **PASS**（有偏差已披露） | 两成片 sha256 实测与 `SHA256SUMS.txt` 一致（`1813096c…` 30s 竖屏 / `adfc64e6…` 60s 横屏）；21 条实机录屏 + `manifest.csv` + 复跑脚本在 `docs/packaging/w6-13/`；`W6-13-trailer-kit.md` 分镜/字幕齐全 | 派单写“2 条 15–30s 竖屏”，实际 1 条 30s 竖屏 + 1 条 60s 横屏（60s 在下限）；3D 镜头低分辨率上采样；无游戏原音轨、无配音/封面；均已在报告标“待 lead 定” |
| **W6-14** 商店/发布文案终稿 + 用户待填 | **PASS**（按 R-18-06） | `USER-TO-FILL.md` 22 主条 + 10 缺件存在；扫描 `README.md docs/packaging docs/store/landing.html`（md/html）旧数 `637/261,185/0.3.1` 当前事实段 0 命中；22 份 md/html 引用 324,488（R-18-06）；`P-31` 文档缺失已如实列待定 | 文档统一到 R-18-06，但 W6-04 后实际是 322,508 → 与争议 1 联动，口径拍板后需同步 22+ 处；P-31 缺失待 lead；定价/主体/语言/Steam 均待用户 |
| **W6-15** 授权/合规 100% | **FAIL** | `verify-rights-ledger --strict` **exit 1**；`compliance_pass=false`，`open_blockers=[G-04,G-06,G-08]`；发布树 751 文件中 **CLEAR 504 / BLOCKED 247**（含旧 AI 美术/视频/Meowa 等）；线上 11 个音频仍 `200 audio/mpeg`（§3.2）；`publish.sh:214` 仍漏 `endings`（§3.3）；线上 `THIRD_PARTY_LICENSES.txt` 仍 SPA HTML | 卡面“100% / 不留未知来源素材在发布树”不成立；G-01/G-02/G-03/G-05/G-07 已 PASS，但 G-04/G-06/G-08 未闭环；需 lead 执行删除/重建 + 用户补回执/凭证 |
| **W6-16** 试玩执行包 v2 | **PASS**（材料）；真人数据 **BLOCKED** | `docs/packaging/P-21-v2/` 7 文件（含 02-record-sheet.html 497 行）、`05-summary-template.csv` 6 行×33 列（P01–P05 空表）实测存在；`P-21-playtest-kit.md` 主文档在位 | **真人试玩 0/5 BLOCKED（用户侧）**，Gate 第 8 项未达；0.4.0 离线包需 lead 重打（本包不含 zip）；报酬/年龄/保存期待拍板 |

**修复分支独立复核：**

| 分支 | 判定 | 证据 |
|---|---|---|
| W6-01F | **PASS（本地）** | `sw.js:8` `lingxu-shell-v4`；`scripts/test-sw-nav.mjs` 10 PASS/0 FAIL（308 重定向 23 次，1440×900）；`dist/sw.js` 与根 `sw.js` 一致；线上仍是 v3（需发布） |
| W6-06F | **PASS（P0）/ 引入回归** | `test-way-fallback` 21/0（本机复跑）；`src/life.js:5758` 保底优先级在位；但 `test-fates` 86/1、`metrics` 节奏/结局漂移，见 §1.2/§3.1 |
| W6-08F | **PASS** | `scenes.html:586-587`；本机 390 打开抽屉后 `#hour-guide` z-index 14→5；`results.json` 145/0 |
| W6-09F | **PASS** | `src/scenes.js:3223-3224`、`5383-5394`、`scenes.html:2513-2528`；本机浏览器 realm 推门 Δ5 + 森林面板打开，无 pageerror |

---

## 3. 三个已知争议的独立结论

### 3.1 `metrics:gate` 22/25 FAIL：该补内容还是改口径？

**实测原始输出（本机，基线 61a9c1f）：**

```text
内容量：事件 687 · 心事 265 · 人物 44（栏 27/NPCS 11）· 开篇 42 · 回响链 46 · 主线 4 章 54 节点 · 图鉴 10 类 244/去重 190 · data 中文 322508
节奏 40 世：中位 117 卡 · 纯读 59 分 · 含决策 74 分（实读 64/79）· 重复 0.26% · 空档年 0
可达性 300 世：事件 147/687（21.4%，目标 100% 未达/披露）· 开篇 42/42（100%）· 心事叫住 109/265（披露）
出现率 R-18-01：常规层 30/636（4.7%，披露）· 稀有层 40 世覆盖 100% / 300 世覆盖 100% / 300 世均值 34.7%
结局 R-18-02：默认 40 世 11/12（披露）· 280 世 11/12（单 seed 最高单类 30%）
硬门槛：FAIL（22/25）
  FAIL content.data_cjk_chars：322508（目标 ==324488）
  FAIL pace.pure_minutes：59（目标 range60–90）
  FAIL r1802.multi_seed_280.kinds：11（目标 ==12）
```

**逐项归因（我用 worktree 在 4 个合并点实跑 `sim-pace`/`sim-endings` 隔离）：**

| 合并点 | data 中文 | 40 世中位卡 / 纯读 / 含决策 | 280 世结局类 | 备注 |
|---|---:|---:|---:|---|
| `d73fd8c`（0.4.0） | 324,488 | 118 / 65 / 81（实读 71/87） | 12/12（`out=1`，仅 seed 4 一例） | R-18-06 原值 |
| `eedcd8d`（+W6-04） | 322,508 | 118 / 62 / 78（实读 68/84） | 12/12（seed 4 `out=1`） | 文本清理删重复句/去 AI 味 |
| `319ad2b`（+W6-05） | 322,508 | 118 / 62 / 78 | 12/12（seed 4 `out=1`） | 结局数据/演出不影响模拟 |
| `5e39309`（+W6-06F） | 322,508 | **117 / 59 / 74**（实读 64/79） | **11/12（`out=0`）** | 择路优先级前移改变抽卡/PRNG 流 |

- **`data_cjk_chars` 少 1,980（−0.61%）**：全部来自 W6-04 的文本终审（`src/data_ledger.js` −737、`data_events_ext11.js` −117 等；49 文件 +115/−115），是删重复句与去 AI 味的合法结果，不是内容丢失/损坏。**结论：不应“补 1,980 字”凑回 324,488**（纯填充会重新引入重复/水分；若要新增内容必须另开审稿卡，且会改对外数字）。**建议改口径**：lead 拍板把 R-18-06 的 `data_*.js 中文` 更新为 **322,508**（或改为合理区间如 ≥320,000），同步 `scripts/metrics-content.mjs:70`、README/P-01/P-02/P-14 等 22 处文档、`metrics-0.4.0.*`。**待 lead 定。**
- **`pure_minutes` 59（差 1 分）**：两段叠加——W6-04 使 65→62（仍 PASS），W6-06F 使 62→59 且中位卡 118→117。不是单纯“文本短了”。**建议改口径而不是补内容**：硬门槛改用「实读口径」（当前 64，仍 60–90）或把 raw 区间下限由 60 调到 58/59，并同步 R-18-06 的 `118/65/81（71/87）` 为当前实际 `117/59/74（64/79）`；如果 lead 坚持 raw 纯读 ≥60，就需补文章/调模拟口径，但不能靠改测试/种子凑数。**待 lead 定。**
- **`r1802.multi_seed_280.kinds` 11/12（缺 `out`）**：`out` 并未失效——`test-endings` 99/0 仍含定向可达；是基线 280 世里本来就只有 **1/280** 命中（seed 4），W6-06F 前移 `WAY_PICK` 后抽卡/随机流改变，把这唯一 1 例变成了 0（seed 4 实测：`eedcd8d` `out=1` → `5e39309` `out=0`；当前两个 out-route 世 `35/36` 分别只到 `stele/bound`，未满足门后条件）。**结论：不要用“补内容”处理；优先让 `out` 在 280 世里真实可达**（owner：W6-06F/W6-05/lead；可检查 `wayPickDue` 前移对 `out` 路线年岁/道行/图鉴门槛的影响，或在 `sim-endings` 同口径下修路径），保持 R-18-02 的 12/12；若 lead 决定不修，则必须修改 R-18-02 为“280 世 11/12 + `out` 定向测试 PASS”，并同步 `scripts/metrics-content.mjs:662` 与报告。**待 lead 定。**
- 附带披露项（非硬门槛但须知道）：300 世全部事件覆盖 **147/687 = 21.4%**（缺 540 张）；常规层 40 世 ≥60% 达标率 **30/636 = 4.7%**；心事叫住 **109/265**。与 W6-03 报告口径一致（未悄悄放宽）；这属于 1.0 内容仍有大量未见卡的风险项，建议至少列为 P2/后续卡，不要在对外宣称“300 世全事件可达”。

### 3.2 发布树 8 首 BGM + 3 个旁白音频的授权状态

**实测（2026-12-18 本机 curl 线上）：** 以下每个 URL 都是 `200 audio/mpeg` 且字节数与台账一致：

| 类别 | 文件 | 字节/时长 | 授权状态（L-02 / W6-15） | 结论 |
|---|---|---:|---|---|
| BGM ×8 | `assets/voice/bgm/bgm-1..6.mp3`、`battle.mp3`、`ending.mp3` | 合计 **11,663,817 B（11.12 MiB）** | **BLOCKED · P0_legacy_bgm_unlicensed** | 无剪映会员/单曲商用凭证；`bgm-6` 无 JOBS 映射且与 `tiyuan-01` 同内容（相关 0.9873）；不是旧 4 首 Purple Planet 片段（最大相关 0.06），但同样无凭证。**不可发行**；走 W6-07 方案 A 删除，或用户逐首补商用授权/替换。 |
| 旁白 1 | `assets/voice/intro-a-full.mp3` | 69,371 B / 8.616 s | **BLOCKED · P0_or_P1_tts_terms_missing** | `make-narration.py` 只产出分句 `intro-a-1..3`，无整段生成脚本/账号/商用条款；移除后 `pano.js` 传空串只保留字幕。 |
| 旁白 2 | `assets/voice/intro-b-full.mp3` | 96,251 B / 11.976 s | **BLOCKED · P0_or_P1_tts_terms_missing** | 同上。 |
| 旁白 3 | `assets/voice/intro-amb.mp3` | 768,670 B / 64.026 s | **CLEAR · project_generated** | `scripts/make-ambient.py`（numpy 合成 seed 11）可复现，项目自有；**建议保留**。 |
| 额外音乐 | `assets/music/tiyuan-01.mp3` | 2,620,021 B / 218.305 s | **BLOCKED · P0_unknown_music_source** | 来源未知、与 `bgm-6` 同内容；一并下线或补来源/授权。 |

- 仓库 `public/assets/voice/` 目前只有 `sfx/chest_open.mp3`（CLEAR · CC0）；上述 9 首音乐 + 2 条整段旁白全部是**发布树/线上遗留**（`publish.sh` 只补缺失不删旧文件，旧文件一直留在发布树）。
- 3 个旁白里只有 `intro-amb` 是 CLEAR；`intro-a-full`/`intro-b-full` 仍 BLOCKED。**结论：1.0-rc 前必须删发布树 8 BGM + `tiyuan-01` + `intro-a/b-full`（或逐首补证并重跑 `--strict`），保留 `intro-amb` 与 `chest_open`。**

### 3.3 `publish.sh` 补 `endings` 后，结局 CG 是否还有遗漏？

**还有遗漏，遗漏在发布树拷贝第 5 步：**

- `scripts/publish.sh:83` 的 dist-share 补齐循环已包含 `endings`（W6-15 的修改）；
- 但 `scripts/publish.sh:214` 把 `dist-share/assets/*` 拷到发布目录 `$PORT` 的循环仍是：
  ```sh
  for d in npc beasts pano scenes cg video voice music fonts hero; do
  ```
  **没有 `endings`**。`assets/endings/*` 不在 `index.html` 的 `./assets/` 引用集合里（只由 `src/scenes.js:362-405` 运行时引用），所以第 5 步的 index 引用拷贝也不会补上它。
- 结果：即使现在修好其它项并重建发布，结局 CG 仍不会进发布树/线上；实测线上 `assets/endings/ending-ascend-v1.jpg` 仍 `200 text/html 23726`（SPA 回退）。`THIRD_PARTY_LICENSES.txt` 虽已在 `publish.sh:185` 加拷贝，但同样尚未重建，线上仍是 SPA HTML。
- **素材本身无缺**：代码 `ENDING_CGS.families` 4 族 × 横竖 2 张 = 8 个文件名，与 `public/assets/endings/` 实测 8 文件逐一匹配（`ending-{ascend,passing,fall,retire}-v1{,-portrait}.jpg`）；本次 `npm run build:all` 后 `dist/assets/endings` 也含这 8 文件。
- **关闭条件**：把 `endings` 加入 `publish.sh:214` 循环（并检查 `scripts/pack.mjs` 的 copyDir 清单也漏 `endings`，若还用 `npm run pack`）；合并后重建发布，复验 8 张 CG 为 `200 image/jpeg`、`THIRD_PARTY_LICENSES.txt` 为真实文本，并重生成 `L-02-publish-tree-ledger.json`。**owner：lead / W6-15；P0-3。**

---

## 4. 抽样实机（390 与 1440；自己的 Playwright 实跑）

**方式**：本地静态服务 `dist`（基线 `61a9c1f` 构建，151 文件 / 34,409,683 B），Chrome headless + Playwright；每个视口新上下文、`localStorage.clear()`；真实点击「启航」→ 身份/命格 → 首卡（`你从哪儿来`）→ 测灵根 → 舆图/年度行动 → 因果账 → `/yujian` → `/shijing` → 回舆图试 P0 秘境 → 大限结局。脚本与原始 JSON 摘要：`docs/review/w6/W6-17/evidence.json`；截图 13 张：`docs/review/w6/W6-17/`。

### 4.1 两视口结果

| 步骤 | 1440×900 | 390×844 | 证据 |
|---|---|---|---|
| 标题 | `v0.4.0 · 存档只留本机`；`innerW=scrollW=1440` | 同左，`390/390` | `1440-title.png`、`390-title.png` |
| 启航 → 命格 | 身份/命格三选一 3 卡、确认可点 | 同 | `evidence.json` `steps.fate` |
| 首卡 | `你从哪儿来`（出身卡，16 岁，5 选项） | 同，`innerW=scrollW=390` | `1440-first-card.png`、`390-first-card.png` |
| 因果账 | 自动年度行动路径中 `lg_med_open` 出现并选项 0 入账；`ledgerAfter` 有 4 条（含 `lg_med_chen`） | 同（4 条） | `1440-first-ledger.png`、`390-first-ledger.png` |
| 云游 `/yujian.html` | title `灵墟 · 云游`、canvas、5 技能、无横向溢出 | 同左 | `1440-yujian.png`、`390-yujian.png` |
| 后山 `/shijing.html` | title `灵墟 · 后山秘境`、canvas、无横向溢出 | 同左 | `1440-shijing.png`、`390-shijing.png` |
| P0 推门（`#realm-go`） | `__scene.open('realm')` → 点 `#realm-go`：年 57→62（Δ5）、`realmActive=true`、无 pageerror | 年 56→61（Δ5）、`realmActive=true`、无 pageerror | `evidence.json` `p0RealmGo` |
| P0 森林面板 | 本机以 `__scene.open('forest')`：面板 `pid=forest` 打开、标题「迷雾森林 · 循声深入」、进林按钮存在，无 pageerror | 同左 | `390-forest-panel.png` |
| 结局（状态注入，已披露） | 心魔三问可跳过 → `大限 · 碑`（印`碑`）、判词/尾景/后日谈/`ending-ascend-v1.jpg` 全有；`innerW=scrollW=1440` | 同左，`390/390` | `1440-ending.png`、`390-ending.png` |
| JS `pageerror` | **0** | **0** | `evidence.json` |

- **P0 结论**：本次抽样的 4 个 P0 关闭点全部通过：`test-sw-nav` 10/0（SW 308 导航）、`test-way-fallback` 21/0（择路保底）、秘境推门不再抛 `danLevel` 且先成功后扣 5 年、森林面板可开；全程 0 `pageerror`、0 横向溢出。**P0 在候选 dist 上全清。**
- **如实说明的噪声/限制**：
  1. 本地 clone 缺大件素材（`assets/npc/*`、`hero_face.png`、`cg/*`、`video/intro-a-poster.jpg`、BGM 等），两轮 `httpErrors` 分别为 343 / 340，**全部是资源 404（console error 也是这些 404）**，不是 JS 异常；`pageErrors=[]`。这是既有镜像裁剪，不是 W6 回归。
  2. 自动脚本的「首笔因果账」精确 18 岁由 W6-01/W6-06 线上记录覆盖；本次自动选择路径在 56/57 岁才抽到 `lg_med_open`（此前账本已有 3 条其它开链），所以我另用真实 `life.drawEvent` 同口径 Node 验证：当前基线 `s01_gate@16 → q2_01_rice@17 → goal_pick@18 → w_pick@19 → lg_med_open@19`（基线 `d73fd8c` 为 18 岁），仍在“3 年内”，不是阻断；但 W6-06F 后首笔账从 18 岁变 19 岁，**请在口径说明中如实写 19 岁或修复回 18 岁（待 lead 定）**。
  3. 结局为状态注入（清账 + `year=span` + `tribulation.ok=true` + `resolve=up` → `__scene.death()`），与 W6-01 同口径，披露非手打整世。
  4. 390 森林面板使用 `__scene.open('forest')`（点击事件的等价入口），未走地图热点真实点击；W6-09F 证据已有真实点击路径。

### 4.2 指定复跑（结果）

```text
node scripts/test-sw-nav.mjs
→ SW 导航回归：10 PASS / 0 FAIL（308 重定向 23 次 · 视口 1440x900）

node scripts/test-way-fallback.mjs
→ PASS 21 · FAIL 0 / W6-06F 择路保底验收通过。
```

### 4.3 附加小抽查（W6-02/08F）

- 390 抽屉层级（本机，`scenes.html` 候选构建）：打开 `#hud-more` 前后 `#hour-guide` computed z-index `14 → 5`，`overflow=0`，无 pageerror（`evidence.json` `extra.390_drawer_z`）。
- 768/820/1100 木牌：按 `.spot .lab` 全量矩形扫描，**W6-02 目标对「宗门广场 × 宗门百宝阁」未再见重叠**，三视口 `scrollWidth==innerWidth`；另扫描到 768/1100 存在「山门 · 出宗门（你在这里）」与「外围迷雾森林」标签矩形相交（可能与人栏/热点布局有关，未改），**列 P2 观察项待 lead 复核**（`evidence.json` `label_scan`）。

---

## 5. 候选包完整性核验

**结论：BLOCKED（候选包不在本任务沙箱，无法核本体）。**

- 任务给的候选包：`lingxu-1.0.0-rc-playable.zip`，20,664,945 B，sha256 `10f4e675e616136dc1e6dab5229f40f92755e5018da884b24ff84c4af1959422`。
- 实查：`find / -xdev -name 'lingxu-1.0.0-rc-playable*'` → **0 个**；`/workspace` 只有仓库；`/workspace/.uploads` 不存在；GitHub 远端无该分支/附件；因此**解压、sha256、与 dist 逐字节一致、`START.md` 可读 4 项都无法核**。**不许写“已核”**。
- 可独立核的部分：本机从 `61a9c1f` 重建 `dist` = **151 文件 / 34,409,683 B**（与 `REPORT_INT20.md` 记的 dist 尺寸相同），`dist/assets/endings` 8 文件齐全，`build:all` exit 0、`release-check` 33/33。
- 关闭条件：lead 把 zip 放进共享盘或提供可下载路径后复跑：
  ```bash
  sha256sum lingxu-1.0.0-rc-playable.zip   # 期望 10f4e675…；大小 20,664,945
  unzip -tq lingxu-1.0.0-rc-playable.zip   # No errors detected
  unzip -Z1 lingxu-1.0.0-rc-playable.zip | wc -l   # 期望 152 文件（151 dist + START.md）
  unzip -p lingxu-1.0.0-rc-playable.zip '*/START.md' | head
  # 解压后 diff -rq <解压>/dist dist    # 期望 0 差异
  ```
- 对应阻塞：**P1-4**。

---

## 6. 发布判定与阻塞清单

### 6.1 判定

## **不可以发布 1.0-rc（No-Go）**

当前基线只能在关闭下列 P0/P1 后再评。即使只看 P0：硬门禁 `metrics:gate` 退出 1、发布树仍有 11 个无授权音频在线、`publish.sh` 第 5 步仍会漏掉结局 CG 与许可文本；任何一条都足以 No-Go。

### 6.2 P0（发布阻断｜必须清零）

| ID | 阻断项 | Owner | 关闭条件（可验证） |
|---|---|---|---|
| **P0-1** | `metrics:gate` 22/25 FAIL（322,508 vs 324,488；纯读 59；280 世 11/12 缺 `out`） | lead（口径拍板）+ W6-03 + W6-04/W6-06F | 三选一并落到代码/文档：①lead 出 R-18-xx 更新 R-18-06/02 与 `scripts/metrics-content.mjs:70,85,662` 门槛/目标，同步 22+ 处文档与 `metrics-0.4.0.*`；或②修 `out` 可达性/补内容使三项达标（不靠改种子/测试凑数）。最后 `node scripts/metrics-content.mjs --gate` **exit 0** 且 `metrics-0.4.0.md` 为当前值。 |
| **P0-2** | 发布树/线上未授权音频：8 BGM（11,663,817 B）+ `tiyuan-01` + `intro-a-full` + `intro-b-full` 仍 `200 audio/mpeg` | lead（发布树删除/重建）+ user（如需保留逐首凭证） | 执行 W6-07 方案 A：从发布树与完整工作区/`dist-share` 删除 8 BGM+tiyuan+intro-a/b-full（保留 CLEAR 的 `intro-amb`、`chest_open`），重建发布后 11 个 URL 不再返回 `audio/mpeg`；更新 L-02/发布树台账为 REMOVED；或用户补齐逐首商用授权并 `verify-rights-ledger --strict` exit 0。 |
| **P0-3** | `publish.sh:214` 仍漏 `endings` → 结局 CG 与 `THIRD_PARTY_LICENSES.txt` 上不了线（线上现均为 SPA HTML） | lead / W6-15（脚本）+ R-BUILD（重建） | `publish.sh:214` 白名单补 `endings`（并核对 `pack.mjs`），重生成发布树台账，重建发布；实测 8 张 `assets/endings/*.jpg` = `200 image/jpeg`、`THIRD_PARTY_LICENSES.txt` = 真实文本；重拍 W6-12 S11 结局 CG 图。 |

### 6.3 P1（发布全绿/收口阻断）

| ID | 项 | Owner | 关闭条件 |
|---|---|---|---|
| **P1-1** | `test-fates` 86/1 FAIL（W6-06F 引入；W6-09 记录 87 PASS 是旧基线） | W6-06F / lead | 修 `scripts/test-fates.mjs:552-595` 的 `lifeRun`（抽卡后应用 way/origin）或让 `drawEvent` 在未选路时不被 `w_pick` 淹没且保底仍生效；`node scripts/test-fates.mjs` 87/0、全量 `test-*.mjs` 0 FAIL；重跑 `metrics:gate` 防再次漂移。 |
| **P1-2** | 合规未 100%：`G-04` Steam AI 披露回执、`G-08` 法务/lead 签收 BLOCKED；发布树 247 文件 BLOCKED（旧 AI NPC/CG/全景/妖兽/视频/Meowa/hero_sheets 等） | user/lead（回执/签收）+ lead/W6-15（素材） | 回执/签收归档；逐类补生成记录/平台条款或替换/移除；`node scripts/verify-rights-ledger.mjs --strict`（含 `--publish-tree`）exit 0、`compliance_pass=true`。 |
| **P1-3** | W6-06 报告/证据未合入基线；P1「60 秒第一卡 89.6s」未修/未降级 | lead（合入）+ W6-06/06F（修复或豁免） | 合入 `REPORT_W6-06.md`+`docs/review/w6/W6-06/`（或明确以分支为准）；P1 压缩命格 422 字/身份层或调整验收阈值 60→90s 并写入裁定；`test-first-hour` 仍 PASS WARN≤1。 |
| **P1-4** | 候选 zip 不在本沙箱，完整性 4 项无法核 | lead | 提供 `lingxu-1.0.0-rc-playable.zip`（共享盘/路径）；按 §5 四项验证 sha256=10f4e675…、20,664,945 B、152 文件、dist 0 差异、START.md 可读。 |
| **P1-5** | 1.0-rc 未发布；线上仍是 0.4.0 且 `sw.js` 为 v3（W6-01F P0 未上线）；发布后需复验 | lead/R-BUILD/R-PLAT | 关闭 P0-1..P0-3 后执行 `publish.sh`；线上入口 hash = 候选构建、`sw.js` 为 `lingxu-shell-v4`、`test-sw-nav` 线上过、§4 路径复走 0 P0；发布后用新快照重跑 `release-day-check`。 |

### 6.4 P2（非阻断/记录/后续）

| ID | 项 | Owner | 关闭条件 |
|---|---|---|---|
| P2-1 | `docs/handoff/metrics-0.4.0.{json,md}` 仍写 25/25 PASS（旧基线产物） | W6-03/lead | P0-1 拍板后重生成并提交当前真实值 |
| P2-2 | 对外文档/README/P-01 等 22 处仍写 324,488（与现状 322,508 不一致） | W6-02/W6-14/lead | P0-1 口径拍板后一次同步（对外只留 R-18-06 新口径） |
| P2-3 | W6-12 规格偏差：28 张 1440×900/390×844、无 1920×1080；S11 占位非 CG；capsule 0/7 待用户 | W6-12/user | 按 lead 拍板改规格或重拍 8×1920×1080；P0-3 上线后重拍 S11；用户出 capsule |
| P2-4 | W6-13：无第二条 15–30s 竖屏、60s 为下限、3D 上采样、无原音轨/配音/封面 | W6-13/lead | lead 接受现状或补剪；成片已在 `docs/packaging/w6-13/final/`（sha 已核） |
| P2-5 | W6-07 音频残余：斗法 `bgm.setMode('battle')` 0 调用、结局无文件回退、心渊 `assets/music/battle.mp3` 缺失/SPA、标题开场静音、混音 3 处差距、子页切后台不暂停 | W6-07/lead | 列入 1.0-rc 后热修或明确 accepted；若保留 `battle.mp3` 必须先补授权 |
| P2-6 | W6-09 P2：成就 60 vs 卡面 43 文档、指南「去翻命簿」落点 bio、图鉴面板 317/263 合计口径、大限页目标条；`/yujian` 帧率与落点 CG 未覆盖 | W6-09/W6-05/lead | 下轮小修或文档说明；`/yujian` fps 真机补测 |
| P2-7 | W6-10 未覆盖：1h 内存曲线只跑 10min、Edge 无二进制、3D FPS 无 GPU 不可判定 | W6-10/lead | 真机/完整工作区复跑 1h 与 Edge；不宣称未测项达标 |
| P2-8 | W6-04 遗留 7 条（22 处 TA、6 处人称、2 处「师兄」、寿元/寿元剩、守门人近名、道行/功德、大比时间线） | W6-04/lead | 逐条裁定修/接受并写入 backlog |
| P2-9 | `P-31` 文档缺失（W6-14 已披露）；`publish.sh` 发布树台账需在 W6-15 修改后重生成 | lead/W6-14/W6-15 | 确认漏交/取消；发布前重生成 L-02 台账 |
| P2-10 | 768/1100 `.spot .lab` 扫描见「山门↔外围迷雾森林」相交（本次未改；W6-02 目标对已不重叠） | W6-02/09F/lead | lead 视觉复核是否人物栏/热点避让导致，按需修 |
| P2-11 | `package.json` 仍 0.4.0，候选包名是 1.0.0-rc；R-18-06 口径也写 0.4.0 | lead | 发版前拍板是否改版本号/标题页；改则同步 R-18-06 与文档 |

---

## 7. 复跑命令（本报告实际执行）

```bash
# 0) 依赖（仓库基线 lingxu/integration @ 61a9c1f）
cd /workspace/xiuxian-assist
ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci

# 1) 语法 / 全量门禁
for f in $(git ls-files '*.js' '*.mjs' '*.cjs'); do node --check "$f" || exit 1; done
node scripts/validate-content.mjs
node scripts/check-chain.mjs
node scripts/audit-act2.mjs
for f in scripts/test-*.mjs; do node "$f"; echo "== $f exit=$?"; done
# 其中重点：
node scripts/test-sw-nav.mjs
node scripts/test-way-fallback.mjs
# 当前唯一 FAIL：
node scripts/test-fates.mjs   # 86 PASS / 1 FAIL（Ⅻ-2）

# 2) 构建 / 发布检查 / 内容指标门禁
ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm run build:all
npm run release:check
node scripts/metrics-content.mjs --gate --json=/tmp/w617-metrics.json --md=/tmp/w617-metrics.md ; echo $?

# 3) 素材/权利/商店
node docs/packaging/store-assets/tools/check-store-assets.mjs
node scripts/verify-rights-ledger.mjs
node scripts/verify-rights-ledger.mjs --strict ; echo $?

# 4) 性能抽样
node scripts/perf-k14.mjs --runs 3 --targets title,scenes

# 5) 线上只读指纹（BGM/旁白/结局 CG/许可）
for f in assets/voice/bgm/bgm-1.mp3 assets/voice/bgm/bgm-2.mp3 assets/voice/bgm/bgm-3.mp3 \
  assets/voice/bgm/bgm-4.mp3 assets/voice/bgm/bgm-5.mp3 assets/voice/bgm/bgm-6.mp3 \
  assets/voice/bgm/battle.mp3 assets/voice/bgm/ending.mp3 assets/music/tiyuan-01.mp3 \
  assets/voice/intro-a-full.mp3 assets/voice/intro-b-full.mp3 assets/voice/intro-amb.mp3 \
  assets/endings/ending-ascend-v1.jpg THIRD_PARTY_LICENSES.txt; do
  curl -sS -o /dev/null -w "$f %{http_code} %{content_type} %{size_download}\n" \
    "https://xiuxian1-a10.pages.dev/$f"
done
curl -sS https://xiuxian1-a10.pages.dev/sw.js | grep -o 'lingxu-shell-v[0-9]' | head -1

# 6) 实机抽样（Playwright，本地 dist；输出/截图摘要见 docs/review/w6/W6-17/）
#    1440×900 与 390×844 各走：标题→启航→命格→首卡→测灵根→舆图/年度行动→因果账→
#    →/yujian→/shijing→__scene.open('realm')+#realm-go→__scene.open('forest')→大限（状态注入）
#    以及 390 抽屉 z-index 14→5、768/820/1100 标签矩形扫描

# 7) 归因隔离（4 个合并点 worktree）
for c in d73fd8c eedcd8d 319ad2b 5e39309; do
  git worktree add /tmp/wt-$c $c
  ln -s /workspace/xiuxian-assist/node_modules /tmp/wt-$c/node_modules
  (cd /tmp/wt-$c && node scripts/sim-pace.mjs --runs=40 | grep -E '每世事件卡|时长'
   node scripts/test-fates.mjs | tail -3)
done
```

---

## 8. 对外数字（只用 R-18-06 口径）

> 以下为 1.0 前唯一对外口径；**实测偏差见 §3.1，不用于对外**，待 lead 裁定后同步。

- 事件卡 **687** · 心事 **265** · 人物 **44**（人物栏 27 / NPCS 11）· 账本开头 **42** · 回响链 **46** · 主线 4 章 54 节点 · 图鉴 10 类 244 合计 / 去重 **190** · `src/data_*.js` 中文字符 **324,488** · 40 世中位 **118** 卡 / 纯读 **65** 分 / 含决策 **81** 分（实读 71/87）· 重复率 **0.13%** · 空档年 0。
- 版本：`package.json` 0.4.0（标题页由 `legal-config.js` 读 package.json）；`app-version.json` 为 Android 旧包（R-18-04）。
- 本次门禁实际偏差（仅内部诊断）：data 中文 **322,508**（−1,980）；40 世 **117 卡 / 纯读 59 / 含决策 74（实读 64/79）/ 重复 0.26%**；280 世结局 **11/12（缺 `out`）**；300 世事件覆盖 **147/687（21.4%）**；常规层 ≥60% 达标 **30/636（4.7%）**；稀有层 E-14/15/16 仍 100%/100%/均值 34.7% PASS。

---

## 9. 局限 / 未做 / 待 lead 定

- **未核候选 zip 本体**（不在沙箱，§5）——BLOCKED，不伪称已核。
- **未部署/未改代码/未推 main**；本卡只写报告与证据；构建产物 `dist/` 未提交（已清理根目录构建副产物）。
- **未重跑 W6-08 145 条矩阵全量**（539s）与 W6-09 12 结局全量 UI 实卡；按 W6-17 要求复跑了 `test-sw-nav`、`test-way-fallback`，并做了两视口抽样与 P0 点检；其余结论引用了本仓库既有证据文件（已逐一确认存在），未引用其口头摘要。
- **线上 1.0-rc 复验未做**：候选未发布；线上仍 0.4.0 / sw v3 / 音频在线 / endings+许可缺失。
- **待 lead 定**：①三争议的最终路线（改口径 vs 修复）；②是否保留 8 BGM/TTS（保留须用户逐首凭证）；③`publish.sh:214` 修复与发布重建；④`test-fates` 修测试还是修 `drawEvent`；⑤W6-06 报告合入与 P1 60s 裁定；⑥`package.json` 是否改 1.0.0-rc；⑦P2-10 标签相交是否修；⑧W6-12 截图规格（1440×900 接受 or 重拍 1920×1080）；⑨P1-4 候选包提供。
- 证据目录：`docs/review/w6/W6-17/`（`evidence.json` + 13 张关键截图）。
