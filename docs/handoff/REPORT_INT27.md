# REPORT LX-INT27 · 补合 W7-CX / W7-SS + 合入 B8F 后重拍 S01

- 日期：2026-12-19（Asia/Shanghai）
- 基线：`lingxu/integration @ d1b0f603636fb71a881a57131248ee90150ea3e9`（LX-INT26，版本 `1.0.0-rc.1`，280 世 12/12）
- 输入分支（`git ls-remote` 核对一致后合入）：
  - `deliver/W7-CX` @ `94328d79d83101bf09b2ce0867e213906c22d0f3`
  - `deliver/W7-SS` @ `6bb0836b3be749982d1673ce10a6ff2d46bc04fb`
- 合流提交：
  - `6e01ec5` `Merge deliver/W7-CX: 图鉴数字口径统一（旧册244/190 + 新玩法73独立计数）`
  - `dfb3a43` `Merge deliver/W7-SS: 商店图 1.0.0-rc.1 实机重拍（24 重拍 + 2 保留 + 8 新增）`
  - `e1f8090` `feat(LX-INT27): 合入 B8F 后重拍 S01（B1 新主视觉）+ CX 口径复验证据`
- 结论：两条分支均已按核对到的 tip 合入；`W7-SS` 的 S01 已按主线既有 B8F/B1 新主视觉重拍（1920×1080 + 390×844），`capture-manifest.json` / `SCREENSHOTS.md` / `SCREENSHOT-REPLACEMENTS.md` 已更新；CX 数字口径 `test-codex` 80/0、`assert_numbers` 74/0，1440/390 逐项相等且无 317/263/331/277 残留；全部门禁通过，280 世仍 **12/12**。

---

## 1. `git ls-remote` 核对（合并前）

```text
$ git -c credential.helper= ls-remote https://github.com/Hangee-AI/xiuxian-assist.git \
    refs/heads/lingxu/integration refs/heads/deliver/W7-CX refs/heads/deliver/W7-SS
94328d79d83101bf09b2ce0867e213906c22d0f3	refs/heads/deliver/W7-CX
6bb0836b3be749982d1673ce10a6ff2d46bc04fb	refs/heads/deliver/W7-SS
d1b0f603636fb71a881a57131248ee90150ea3e9	refs/heads/lingxu/integration
```

三个 tip 与派单一致（`W7-CX=94328d7`、`W7-SS=6bb0836`、基线 `d1b0f60`），继续合并。token 仅经临时 `GIT_ASKPASS`（Username=`x-access-token`，Password 由进程环境变量传入），先清 `credential.helper`，未写入任何文件 / 报告 / `.git/config` / 日志。

## 2. 合流与冲突处理

### 2.1 `deliver/W7-CX`

- 以 `git merge --no-ff origin/deliver/W7-CX` 合入，**文本冲突 0**。
- 自动合并的 `src/scenes.js` 逐处复核：CX 对 `fateCodexSection`（`不计入旧册 244 / 去重 190`）与 `endingCodexSection`（`与旧册「结局」同一组 12 项`）各 1 行仍在（`src/scenes.js:11267`、`:11296`）；主线此前对 `scenes.js` 的改动未覆盖/重复这两行。
- `src/codex.js`、`src/achievements.js`、`scripts/metrics-content.mjs`、`scripts/test-codex.mjs` 均为 CX 单侧改动，生效后 `totals()` 不再返回 `combinedAll/dedupAll` 混算字段，页面移除 317/263/331/277。
- 未改 `src/data_*.js`、`src/life.js` 与存档 key。

### 2.2 `deliver/W7-SS` 与主线冲突

- SS 基线为 `1933538`（INT25），主线其后已合入 V1（1.0.0-rc.1 版本口径 + S01 输出行）、B8F、K1 等，因此 `docs/packaging/**` 与 README / P-18 出现文本冲突。**SS 与 CX 未改到同一份 `docs/packaging` 文件**（CX 只改 `docs/review/w7/CX/**` 与代码）。
- 冲突文件：`README.md`、`docs/packaging/P-18-demo-and-changelog.md`、`P-27-store-page-design.md`、`store-assets/SCREENSHOTS.md`、`store-assets/SCREENSHOT-REPLACEMENTS.md`、`store-assets/capture-manifest.json`、`store-assets/tools/check-store-assets.mjs`。
  - `README.md` / `P-18`：**两侧语义合并**——保留 SS 的新表述，同时保留主线 V1 新增的「设置 / 主游戏命簿说明」版本展示位置。
  - `P-27-store-page-design.md`、`SCREENSHOTS.md`、`SCREENSHOT-REPLACEMENTS.md`、`capture-manifest.json`、`check-store-assets.mjs`：取 SS 侧（36 张 18 画面新结构），随后在 S01 重拍后更新 S01 条目与 B8F 注记。
  - 重命名/删除冲突 `docs/review/w7/V1/evidence/before-s01-*.png`：保留主线的 V1 历史对照证据（`git add` 保留文件），SS 删除的是旧 `screenshots/p20-s01-title-v0.4.0-*` 路径，不冲突。
- 合并后 `docs/packaging/store-assets/screenshots/` 共 36 张（S09 保留 2 张 v0.4.0，其余 34 张 v1.0.0-rc.1），`check-store-assets` 46 OK / 0 FAIL。

## 3. S01 按 B8F 重拍（本卡重点）

- 主线已在基线合入 B8F：`index.html` 首帧与 `src/main.js` 云游/后山帧均指向 B1 `public/assets/art/w7/keyart-*.webp`。
- 重拍工具：`docs/review/w7/INT27/tools/capture_s01_b8f.py`（真实 Chromium `/usr/bin/google-chrome`，本地构建 `dist/`，空存档，关闭目标/首小时提示，reduced-motion 固定首帧 `gate`，避免 7.2s 自动切帧）。
- 输出（覆盖 `docs/packaging/store-assets/screenshots/` 同名文件，并镜像至 `docs/review/w7/INT27/screenshots/`）：

| 文件 | 尺寸 | 字节 | SHA-256 | 首帧实测 | console error | 横向溢出 |
|---|---|---:|---|---|---:|---|
| `p20-s01-title-v1.0.0-rc.1-1920x1080.png` | 1920×1080 | 2,326,546 | `6b1539dcd464c7b978cfbc263a9d5b932c8c2c91d4c41e98acf95a66cf98bf39` | `keyart-title-16x9.webp`（1920×1080） | 0 | `scrollWidth=1920 <= innerWidth=1920` |
| `p20-s01-title-v1.0.0-rc.1-390x844.png` | 390×844 | 371,737 | `07d24dcb460f147a7f5b121fb3e816a17fe1dc210f37f016379adb3b0b0d983d` | `keyart-title-9x16.webp`（390×693） | 0 | `scrollWidth=390 <= innerWidth=390` |

- 断言（`docs/review/w7/INT27/capture-result.json` → `assertions`）：
  `footer=true`（两张页脚均为 `v1.0.0-rc.1 · 存档只留本机`）、`no_overflow=true`、`panels=true`（说明/设置含 `v1.0.0-rc.1`、无 `v0.4.0`）、`console0=true`、`b8f_keyart=true`（首帧为 `keyart-title-*` 且无 `keyart-v3`）。
- 构建指纹（本次构建 `dist/`）：入口 JS `index-D2QucCYV.js`、CSS `index-B-9Cjs8w.css`、`dist/scenes.js` sha1 `5a3f1a00bf2937f8e8185aff3bbd47f014b1bfe2`（730393 bytes）、`package.json=1.0.0-rc.1`。
- 已更新：
  - `docs/packaging/store-assets/capture-manifest.json`：S01 两条 bytes/sha256/captured_at/repro_path/mode=`reshoot-b8f`/build_fingerprint/title_frame 更新；新增 `s01_int27`、`judgment.S01`；`task=W7-INT27`；`version_scope` 更新；
  - `docs/packaging/store-assets/SCREENSHOTS.md`：标题/构建指纹/S01 判定表/画面表/逐图校验/复现方法/B8F 注记；
  - `docs/packaging/store-assets/SCREENSHOT-REPLACEMENTS.md`：S01 行、汇总与备注；
  - `docs/packaging/P-27-store-page-design.md`、`P-27-store-page-2.0.md`：同步 S01 已按 B8F/B1 重拍、关闭 B8F 待办。

## 4. CX 数字口径复验

- 合流后按当前构建重跑 `python3 docs/review/w7/CX/tools/capture_codex.py after`（1440×900 / 390×844 重新抓取并更新 `docs/review/w7/CX/after/display.json` 与截图），再跑断言：
  - `node scripts/test-codex.mjs` → **80 PASS / 0 FAIL**
  - `node docs/review/w7/CX/tools/assert_numbers.mjs` → **74 PASS / 0 FAIL**
    - A01–A03：旧册 244 / 去重 190 / 新玩法 73；
    - A14：退役/未知 id 与未知分类均不计入；
    - 1440 / 390 每个分类显示值 == 实际统计值；无 317 / 263 / 331 / 277；`errors={page:[],console:[]}`；无横向溢出；
  - 原始日志：`docs/review/w7/INT27/gates/test-codex.log`、`assert-numbers.log`、`capture-codex.log`；更新后的 1440/390 截图与 `display.json` 在 `docs/review/w7/CX/after/`。

## 5. 门禁复跑（最终树 `e1f8090`）

| 门禁 | 退出码 | 结果 | 证据（`docs/review/w7/INT27/gates/`） |
|---|---:|---|---|
| `test-codex` | 0 | **80 PASS / 0 FAIL** | `test-codex.log` |
| `test-first-hour` | 0 | **88 PASS / 0 FAIL / 1 WARN**（既有 Ⅲ-7） | `test-first-hour.log` |
| `test-endings` | 0 | **107 PASS / 0 FAIL** | `test-endings.log` |
| `validate-content` | 0 | **ERROR 0 · WARN 2** | `validate-content.log` |
| `check-chain` | 0 | 全部 OK | `check-chain.log` |
| `check-store-assets` | 0 | **46 OK / 0 FAIL**（36 张） | `check-store-assets.log` |
| `build:all` | 0 | 全部构建完成（dist 29M，slim -24.32 MiB） | `build-all.log` |
| `release:check` | 0 | **60 PASS / 0 FAIL · 全部通过** | `release-check.log` |
| `assert_numbers` | 0 | **74 PASS / 0 FAIL** | `assert-numbers.log` |
| `sim-endings --runs=40`（7 seed × 40） | 0 | 280 世 **12/12**，合并最高 32/280 = **11.43%** | `sim-endings-280-summary.txt`、`seed-*.json` |
| `sim-endings --runs=40`（默认 seed） | 0 | 40 世 10/12（缺 out/demon，与 INT26 同口径披露） | `sim-endings-default40.log` |
| `node --check`（改动 JS/MJS） | 0 | `node-check OK` | `node-check.log` |

280 世合并分布（7 seed：1,2,3,4,5,100,999）：

```text
stele 31 · thunder 32 · bound 32 · return 26 · push 24 · back 27
well 26 · lamp 25 · heir 21 · nameless 13 · out 9 · demon 7 · none_none 7
kinds 12/12 · 合并最高 32/280 = 11.43%
```

与 `REPORT_INT26` 的 280 世分布逐项一致（CX/SS 未改卡池/排期）。

## 6. 改动文件

- 合并带入：
  - CX：`src/codex.js`、`src/achievements.js`、`src/scenes.js`（2 行标题文案）、`scripts/metrics-content.mjs`、`scripts/test-codex.mjs`、`docs/handoff/REPORT_W7-CX.md`、`deliver/W7-CX/**`、`docs/review/w7/CX/**`
  - SS：`docs/packaging/**`（36 张截图 + manifest + 清单 + check-store-assets）、`docs/handoff/REPORT_W7-SS.md`、`deliver/W7-SS/**`、`docs/review/w7/SS/**`；`README.md`、`THIRD_PARTY_LICENSES.txt`、`app-version.json`、`docs/packaging/P-18/P-27` 版本口径（与主线 V1 合流，package.json/package-lock 无差异）
- 本卡新增/更新：
  - `docs/packaging/store-assets/screenshots/p20-s01-title-v1.0.0-rc.1-{1920x1080,390x844}.png`（B8F/B1 重拍）
  - `docs/packaging/store-assets/capture-manifest.json`、`SCREENSHOTS.md`、`SCREENSHOT-REPLACEMENTS.md`
  - `docs/packaging/P-27-store-page-design.md`、`docs/packaging/P-27-store-page-2.0.md`
  - `docs/review/w7/CX/after/**`（合流后重抓的 1440/390 图与 display.json）
  - `docs/review/w7/INT27/**`（`tools/capture_s01_b8f.py`、`screenshots/`、`capture-result.json`、`capture-manifest.after.json`、`gates/*`）
  - `docs/handoff/REPORT_INT27.md`
- 未改：`src/life.js`、`src/data_*.js`、存档 key、路由、`scripts/publish.sh`；未部署、未 push `main`、未 force。

## 7. 待 lead 定 / 说明

1. **S01 截图口径**：使用 `reduced_motion=reduce` 固定首帧 `gate`，确保拍到 B1 首帧且不被 7.2s 自动切帧影响；页面/版式与正常标题页一致，仅停动效。若 lead 要求带慢推动效的某一帧，可再按指定帧重拍。
2. **W7-SS 历史证据**：`docs/review/w7/SS/**` 与 `deliver/W7-SS/**` 保留其交付时原样（其中 S01 为 B8F 前的旧主视觉说明）；现行口径以本卡更新后的 `docs/packaging/store-assets/` 与 `docs/review/w7/INT27/` 为准。
3. **本地 dist 临时素材**：clone 缺 `assets/video/intro-a-poster.jpg`，仅在 gitignored 的 `dist/assets/video/` 从线上同名文件补齐以消除 S01 的 404/console error，未改 `public/**`、未入库。
4. **默认 40 世 10/12**：与 INT26/CAL 一致，按 R-18-02 默认 40 世不保底披露；要求的 280 世口径 12/12 已复验。

## 8. 推送记录

- 交付分支：`lingxu/integration`，基线 `d1b0f60`。
- 提交链：`d1b0f60 → 6e01ec5 (Merge W7-CX) → dfb3a43 (Merge W7-SS) → e1f8090 (S01 重拍 + 证据) → f42a059 (报告)`。
- 推送：`GIT_ASKPASS=<临时脚本> git -c credential.helper= push origin HEAD:refs/heads/lingxu/integration`（非 force；token 仅经临时 askpass，未写入仓库/报告/日志；用后删除临时脚本）→ **成功**（`PUSH_EXIT=0`，非 403，未用 bundle）。
- 推送回执（`docs/review/w7/INT27/gates/push.log`）：

```text
To https://github.com/Hangee-AI/xiuxian-assist.git
   d1b0f60..f42a059  HEAD -> lingxu/integration
```

- 推送后 `git ls-remote` 实测（`docs/review/w7/INT27/gates/ls-remote-after.txt`）：

```text
94328d79d83101bf09b2ce0867e213906c22d0f3	refs/heads/deliver/W7-CX
6bb0836b3be749982d1673ce10a6ff2d46bc04fb	refs/heads/deliver/W7-SS
f42a059a0e9b549775b42cae59835249f8e22896	refs/heads/lingxu/integration
```

- 仅 push `lingxu/integration`；未 push `main`、未 force、未部署。回执后仅对报告与推送证据做一次快进追加提交。
