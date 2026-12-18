# REPORT_INT26 · 灵墟 1.0 终合（W7 波 2 并入 `lingxu/integration`）

- 日期：2026-12-19（Asia/Shanghai）
- 集成分支：`lingxu/integration`
- 基线：`19335383fdb61366472671c855639a2c9023ece4`（`1933538`，LX-INT25 波 2 已合）
- 结论摘要：**按要求顺序合入 14 条已交付 `deliver/W7-*` 分支**（`CX`/`SS` 经 `git ls-remote` 确认不存在，跳过；`B6`/`E2` 已在基线，未重复合）。合并后复验全部通过指定指标：280 世 **12/12**、合并最高 **11.43%**（≤17.5%）；稀有层 300 世覆盖 **100%**、均值 **42.1%**（≥30%）；40 世中位 **129** 卡、纯读 **77** 分（60–90）、重复 **0.04%**（≤2%）；指定单测全绿；`build:all` 成功；`release:check` **60 PASS / 0 FAIL**；`metrics:gate` 如实 **18/24 通过**（6 项 FAIL 全为内容量/口径项，未改阈值）。已生成 `/workspace/lingxu-1.0.0-rc2-playable.zip`（225 文件、27.82 MiB dist、逐字节一致）。

---

## 1. 合并前核对（`git ls-remote`）

remote：`https://github.com/Hangee-AI/xiuxian-assist.git`

| 分支 | 远端实测 tip | 结果 | 合并提交 |
|---|---|---|---|
| `lingxu/integration`（基线） | `19335383fdb61366472671c855639a2c9023ece4` | 匹配 | — |
| `deliver/W7-E3` | `a55e10c9e2eecb000a3f9ab43ac7f2031c16b2cc` | 存在 | `bbe3e6a` |
| `deliver/W7-A6` | `d277558acf45d047a651a4bc5a8facddadd4730c` | 存在 | `730137c` |
| `deliver/W7-A7` | `49cb23cae9b232b289348c1db12dd9b9d4e89ef0` | 存在（在 A6 后合） | `6f2be5e` |
| `deliver/W7-TW` | `d102a38c65651aef3546120bec1cd34b43454353` | 存在 | `afce782` |
| `deliver/W7-F6` | `4013f1f6abf647c79836b3a6fa93e4f6aafe30a9` | 存在 | `7437f87` |
| `deliver/W7-B8F` | `7a81c51b73155948d94efc885b3b2ae8e2e325b1` | 存在 | `3b6a5ad` |
| `deliver/W7-V1` | `3be531e7031ab44c43733e6ce52a87cdb7b70575` | 存在 | `8ddebc9` |
| `deliver/W7-K1` | `277a549295f4bbf2b9a5e66e037bfe4ec8c3bf68` | 存在 | `d6b9595` |
| `deliver/W7-CX` | — | **远端不存在**，按卡跳过 | — |
| `deliver/W7-G1` | `dbb1c08ab36ea9bf26efc3e4c52e417a76ca95a9` | 存在（docs） | `d38c74c` |
| `deliver/W7-G3` | `ca673bd87bee048e5a8530cbf89aa2591b0cbbf1` | 存在（docs） | `7170b0c` |
| `deliver/W7-G4` | `41d9da4d224b55621dc6848208a95cbd69998164` | 存在（docs） | `d9851b4` |
| `deliver/W7-G4F` | `6593ffe5d852eb2ee55e2797e1cc70ac6248dc11` | 存在（含 G4 父提交） | `5000ea4` |
| `deliver/W7-J00` | `a53943b651b30bd0e13bccd93e69a1e8c1594bbd` | 存在 | `5bcd79f` |
| `deliver/W7-SS` | — | **远端不存在**，按卡跳过 | — |
| `deliver/W7-CAL` | `315232e81356d1456314a71e3da1b7919ff3674e` | 存在（最后合） | `9b5e5e3` |

- 未合并 `assistant/W7-B6`、`assistant/W7-E2`（基线已含）。
- 另加一个整合修正提交：`c05b0a0 fix(LX-INT26): 对齐 B8F×K1 keyart 仅 WebP 与 J00 入口冲突`。

## 2. 冲突解法（两侧意图保留，未用 `-s ours/-s theirs`）

| 合并 | 冲突文件 | 解法 |
|---|---|---|
| W7-E3 | `src/life.js`、`src/scenes.js` | 仅顶部标注段冲突：并集保留 HEAD 的 C4/D2/D4/E2 标注与 E3 标注；E3 的 `mindCategory/mindCalled/mindGuide*`、心事叫住排期与未了提醒代码全部保留 |
| W7-A6 | 无自动冲突（`src/life.js`/`src/scenes.js` 自动合并） | 实查 diff `+262/+3`，首小时 16–22 岁五类惊喜点引导完整进入 |
| W7-A7 | 无自动冲突 | `index.html`/`scenes.html`/`src/scenes.js` 改动完整进入 |
| W7-TW | 无自动冲突 | 69 张长卡正文拆句 + 细看折叠 + life.js 一处口径改动进入 |
| W7-F6 | 无自动冲突 | 首账 21 岁与旧事回望（`life.js`/`scenes.js`）进入 |
| W7-B8F | `index.html`、`src/main.js` | 顶部标注段并集：保留 B5 标注与 B8F 标注；标题页三帧新主视觉引用保留 |
| W7-V1 | 无自动冲突 | 版本统一 `1.0.0-rc.1`、`app-version`/license/门禁同步进入 |
| W7-K1 | `src/main.js` | `TITLE_EXTRA_FRAMES` 冲突：保留 B8F 新主视觉路径；随后在 `c05b0a0` 按 K1 的 WebP-only 瘦身口径将新三帧改为只引用 `.webp`（`slim-dist.py` 会删除 `assets/art/w7/*.jpg`），并同步调整 `release-check` 的 keyart 断言（仍严格校验所有被引用文件落盘） |
| W7-G1/G3/G4 | 无冲突（docs/证据） | 原样合入 |
| W7-G4F | `scenes.html`、`src/style.css` | `scenes.html` 顶部标注并集；`style.css` 保留 B7 390 适配块并补回其 `@media (max-width:700px)` 闭合，再追加 G4F 44px 命中区规则（独立注释段） |
| W7-J00 | `src/yujian/main.js`（6 处）、`yujian.html`（2 处） | `state` 并集保留 duel 字段与 shot 字段；DOM 引用并集保留 `elDuel*` 与 `elShotUi`；`onKeyDown` 保留 J00 机位分支 + `P` 切换 + 既有空格斗法；`frame()` 保留 J00 机位分支，非机位 else 分支补回 `if (duel.active) updateDuel(dt)`；`resetAll` 同时收势斗法与退出机位；`debug` 并集保留 `duel*` 与 `shots/shot/shotExit`。`yujian.html` 并集保留 `rotate-hint`、`shot-ui`、B5 真实进度 `#loading`（丢弃 J00 基于旧基线的重复 `#loading` 桩） |
| W7-CAL | 无自动冲突（`src/life.js` 自动合并） | CAL 的 `RARE_LAYER_RE/pickRareWith`、E5 余拍 1/4 份额、删除 0.6 名场面优先块、中段权重 2/5 全部进入（`+28/-22`） |

### 2.1 热文件标注

| 热文件 | 本轮触碰分支 |
|---|---|
| `src/life.js` | E3（心事排期）、A6（首小时惊喜点）、TW（1 处）、F6（首账/回望）、K1（`bindChapterHelpers`）、CAL（排期重校准，最后合） |
| `src/scenes.js` | E3、A6、A7、F6、K1 |
| `scenes.html` | A7、G4F |
| `index.html` | A7、B8F（+ INT26 整合修正 `c05b0a0`） |
| `src/main.js` | B8F、V1、K1（+ `c05b0a0` 对齐 WebP-only） |
| `scripts/release-check.mjs` | B8F、V1、K1（+ `c05b0a0` keyart WebP 断言） |
| `scripts/publish.sh` | B8F、K1 |
| `package.json` | V1、K1 |
| `yujian.html` / `src/yujian/main.js` | K1（`yujian.html`）、J00 |
| `src/style.css` | G4F；`petal2d.html` / `src/petal/main.js`：G4F |

## 3. 合并后复验（重点）

所有命令在合并树 `9b5e5e3` + `c05b0a0` 上执行，日志见 `/tmp/LX-INT26/gates/`。

### 3.1 指标对照（基线 `1933538` → 合并后）

| 指标 | 要求 | 合并前（`1933538`，CAL 报告实测） | 合并后实测 | 结论 |
|---|---|---|---:|---|
| `sim-endings` 280 世（7 seed × 40） | 12/12、合并最高 ≤17.5% | 10/12（缺 out、demon），16.1% | **12/12**，合并最高 **11.43%**（32/280） | ✅ |
| 稀有层 300 世覆盖 | ≥30% | 100%（300 世）/ 92%（40 世） | **100%**（300 世）/ **100%**（40 世） | ✅ |
| 稀有层 300 世均值 | ≥30% | 5.9% | **42.1%** | ✅ |
| `sim-pace` 40 世中位卡 | ≥118 | 103 | **129**（p10 121 / p90 131） | ✅ |
| 纯阅读时长 | 60–90 分 | 63 分 | **77 分**（p10 69.7 / p90 83.5；实读 80 分） | ✅ |
| 重复率 | ≤2% | 0.15% | **0.04%**（2/5087） | ✅ |
| 空档年 | — | 0 | **0** | ✅ |

280 世结局分布（7 seed 合并，共 280 世）：

```text
stele 31 · thunder 32 · bound 32 · return 26 · push 24 · back 27
well 26 · lamp 25 · heir 21 · nameless 13 · out 9 · demon 7 · none_none 7
kinds 12/12 · 合并最高 32/280 = 11.43%
```

如实披露（未手工调权重、未改 `life.js` 排期逻辑）：
- 默认 seed 40 世为 **10/12（缺 out、demon）**；CAL 单支为 11/12（缺 out）。要求的 280 世口径 12/12 达标。
- 单 seed 最高为 seed1 的 `thunder 9/40 = 22.5%`（其余 seed 最高 10.0%–17.5%）；合并最高 11.43% 达标。
- 与 CAL 单支相比中位卡从 123 升到 129、纯读从 71 升到 77，导致 `metrics:gate` 的 `pace.visible_incl_decision_minutes=98` 超出旧范围 70–95（见 §4）。

### 3.2 测试与内容门禁

| 门禁 | 退出码 | 结果 |
|---|---:|---|
| `node --check`（全部 tracked `*.js/*.mjs/*.cjs`） | 0 | **checked=819 fail=0** |
| `test-endings` | 0 | **107 PASS / 0 FAIL** |
| `test-first-hour` | 0 | **88 PASS / 0 FAIL / 1 WARN**（既有 Ⅲ-7） |
| `test-fates` | 0 | **87 PASS / 0 FAIL** |
| `test-ledger` | 0 | **222 PASS / 0 FAIL** |
| `test-way-fallback` | 0 | **21 PASS / 0 FAIL** |
| `test-sw-nav` | 0 | **10 PASS / 0 FAIL**（构建后跑） |
| `test-probe-html` | 0 | **6 PASS / 0 FAIL** |
| `test-title-page` | 0 | **31 PASS / 0 FAIL**（构建后跑） |
| `test-yujian` | 0 | **39 PASS / 0 FAIL** |
| `test-risk` | 0 | **97 PASS / 0 FAIL** |
| `test-breaking` | 0 | **108 PASS / 0 FAIL** |
| `test-goals` | 0 | **41 PASS / 0 FAIL** |
| `validate-content` | 0 | **ERROR 0 · WARN 2** |
| `check-chain` | 0 | **OK 剑狱账只多一行、runs 只 +1** |

### 3.3 构建与发布门禁

| 步骤 | 退出码 | 结果 |
|---|---:|---|
| `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci` | 0 | added 423 packages |
| `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm run build:all` | 0 | vite + shijing/petal/petal2d/yujian/viewer + slim-dist 全部成功；`dist` **224 文件 / 29,169,087 B = 27.82 MiB** |
| `node scripts/release-check.mjs` | 0 | **60 PASS / 0 FAIL**（全部通过；首轮因 B8F×K1 keyart jpg 引用与 slim 去重冲突 1 FAIL，已在 `c05b0a0` 对齐 WebP-only 后通过） |
| `node scripts/metrics-content.mjs --gate` | **1** | 如实 **18/24 通过 / 6 FAIL**（未改阈值） |

`metrics:gate` 关键输出（合并后）：

```text
基线：lingxu/integration @ 9b5e5e3 · package 1.0.0-rc.1
内容量：事件 755 · 心事 265 · 人物 44（栏 27/NPCS 11）· 开篇 68 · 回响链 72 · 主线 4 章 54 节点 · 图鉴 10 类 244/去重 190 · data 中文 385679
节奏 40 世：中位 129 卡 · 纯读 77 分 · 含决策 95 分（实读 80/98）· 重复 0.04% · 空档年 0
可达性 300 世：事件 243/755（32.2%）· 开篇 66/68（97.1%）· 心事叫住 222/265（未叫住 43）
出现率 R-18-01：常规层 28/704（4%）· 稀有层 40 世覆盖 100% / 300 世覆盖 100% / 300 世均值 42.1%
结局 R-18-02：默认 40 世 10/12 · 280 世 12/12（单 seed 最高单类 22.5%）
FAIL（6）：content.events 755（目标 687）· content.ledger_openers 68（目标 42）·
  content.echo_chains 72（目标 46）· content.data_cjk_chars 385679（目标 322508）·
  pace.visible_incl_decision_minutes 98（目标 range70–95）· reach.openers_coverage_pct 97.1（目标 100）
```

- 前 4 项为既有内容量口径待 lead 统一发新口径；`pace.visible_incl_decision_minutes` 因中位卡增到 129 连带超旧范围；`reach.openers_coverage_pct 97.1%` 为 2 张开篇未被抽到。均如实披露，未改阈值/未凑数。

## 4. 版本与产物

- `package.json`：`1.0.0-rc.1`；`src/legal-config.js` 读取 `package.json`；`app-version.json` Web 口径 `1.0.0-rc.1`；`THIRD_PARTY_LICENSES` 一致；构建入口/主游戏均内嵌 `1.0.0-rc.1` 且无 `0.4.0` 残留；页脚 `#title-version` 与设置面板同源。
- 可玩包：`/workspace/lingxu-1.0.0-rc2-playable.zip`
  - 字节数：**22,185,621 B**
  - 文件数：**225 个文件**（224 个 `dist/` 运行文件 + `START.md`；ZIP 条目 245 含目录）
  - SHA256：`e20479b375ad72be25b8fb0f754f9dc37882f7fad8467f9f6d70c184d9229f23`
  - 结构：顶层 `lingxu-1.0.0-rc2-playable/`，含 `START.md` + `dist/`；不含源码、`.git`、`node_modules`。
  - 校验：`unzip -t` → `No errors detected`；解压后 `diff -rq /workspace/repo/dist <解压>/dist` → **0 差异**。

## 5. 未做 / 待 lead 定

1. `deliver/W7-CX`、`deliver/W7-SS` 远端无分支，未合入；若后续交付需另开小票。
2. B8F×K1 的 keyart 取舍在整合提交 `c05b0a0` 中采用 **WebP-only**（与 K1 报告“待 lead 定”一致，保包体 27.82 MiB 与 `release:check` 全绿）；若需兼容无 WebP 老浏览器，需另行拍板保留入口 JPG。
3. `metrics:gate` 6 项 FAIL 全部如实保留；默认 40 世 10/12 与单 seed 22.5% 已披露，未手工调权重。
4. 未 push `main`、未 force。

## 6. 推送回执

- 首次推送：`git -c credential.helper= push https://github.com/Hangee-AI/xiuxian-assist.git HEAD:refs/heads/lingxu/integration` → **`PUSH_RC=0`**，`1933538..aa2793b HEAD -> lingxu/integration`（非 force）。
- 推送前后 `ls-remote` 实测：
  - `refs/heads/lingxu/integration` = `aa2793bfef078e347ea999e69f514d94f3799522`
  - `refs/heads/main` = `60b7e3abd7e160971e56ede01dc412d49b8c5a16`（未动）
  - `refs/heads/assist` = `60b7e3abd7e160971e56ede01dc412d49b8c5a16`（未动）
- token 只经临时 `GIT_ASKPASS`（Username→`x-access-token`，Password→token；先清 `credential.helper`），未写入 remote URL/仓库/报告；推送所用临时脚本在 `/tmp`，未落盘仓库。
- 本段回执提交随后快进推送至 `lingxu/integration`，最终 tip 以远端 `ls-remote` 为准。
