# REPORT W7-SS · 商店图 0.4.0 → 1.0.0-rc.1 实机重拍

> 日期：2026-12-19 · 基线：`lingxu/integration @ 1933538`（INT25 已合波 2）
> 工作分支：`deliver/W7-SS` · 交付：`deliver/W7-SS/` · 证据：`docs/review/w7/SS/`
> 参考：`deliver/W7-V1`（版本统一 1.0.0-rc.1 + S01 重拍）、`docs/packaging/P-27-store-page-2.0.md`、`docs/packaging/store-assets/SCREENSHOTS.md`
> 纪律：未改 `src/`、未改路由与存档 key；未 push `integration` / `main`；未 force；未部署。

---

## 0. 结论

1. **26 张旧图逐张判定**：**24 张必须重拍**（S02–S08 / S10–S14，12 个画面 × 1920×1080 / 390×844），**2 张可以保留**（S09 云游·御剑，独立 `yujian.html` 无 W7 改动入镜）；**没有一律重拍**。判定表：`docs/review/w7/SS/judgment-table.md`、`docs/packaging/store-assets/SCREENSHOTS.md`。
2. **24 张重拍完成**：全部 1920×1080 + 390×844，命名 `p20-sXX-<slug>-v1.0.0-rc.1-<w>x<h>.png`；旧 v0.4.0 文件已从 `screenshots/` 移除（S09 保留）。
3. **W7 新增 4 组（8 张）补拍完成**：S15 命格翻牌（A4）、S16 年度行动卡（D4）、S17 破境演出（D5）、S18 结局终章页（E2），均为 1920×1080 + 390×844。
4. **S01 保留 W7-V1 重拍**（`v1.0.0-rc.1` 1920×1080 / 390×844）；**但 baseline `1933538` 未合 `deliver/W7-B8F`，标题页仍引旧 `keyart-v3-a/c/forest-v3`**，V1 S01 画面为旧主视觉；本卡按“不改 `src/`”未合 B8F，已标“待 lead 合 B8F 后重拍”。
5. **36 张全部验收**：console error = **0**；390 宽 `scrollWidth <= innerWidth`（**0 横向溢出**）；截图内**未加任何数字标注**；复现路径逐张写入 `capture-manifest.json` / `SCREENSHOTS.md`。
6. **版本口径**：按 W7-V1 参考把 `package.json` / `package-lock.json` / `THIRD_PARTY_LICENSES.txt` / `app-version.json` / `README.md` / `P-18` 统一到 `1.0.0-rc.1`（未合并 V1 的 `src/main.js` 一行，遵守“不改 `src/`”）；本地构建入口与 `dist/scenes.js` 实测内嵌 `1.0.0-rc.1`。
7. **门禁全过**：`check-store-assets` **46 OK / 0 FAIL**（沿用 V1 34 项结构，扩展到 36 张 + 新增校验）、`node --check` **376 个 / 0 bad**、`validate-content` **ERROR 0 · WARN 2**。

---

## 1. 逐张判定（26 张旧图）

| 编号 | 画面 | 判定 | 旧图里过时的内容 | 依据（仓库事实） |
|---|---|---|---|---|
| S02 | 舆图六行动 | **必须重拍** | 旧 HUD 主角头像、旧顶栏/底栏图标、底栏无 D4「行动卡·三张」 | `src/scenes.js:278-394` B3 立绘优先；`:117-125` `hydrateW7Icons`；`:3374-3380` + `scenes.html:4519` D4 入口；`:1390` 资源图标 |
| S03 | 事件卡 | **必须重拍** | 旧 HUD 主角头像 + 旧顶栏/底栏图标 | 同上 B3/B4 落位；事件卡 `lg_med_open` 未改但 HUD 可见旧头像/旧图标 |
| S04 | 因果账 | **必须重拍** | 旧 HUD 头像/图标；账本分栏与账行无 B4 `w7-ledger-*` 图标 | `src/scenes.js:11097/11129` B4 账本图标；`:1390` HUD 图标 |
| S05 | 到期回响 | **必须重拍** | 裴七旧立绘（写实老照片风）+ 旧 HUD 头像/图标 | `src/scenes.js:348-394` B3 `peiqi.png` 优先；`artMap['b_05.png']='peiqi'` |
| S06 | 命格三选一 | **必须重拍** | 旧命格卡字形/旧 HUD 头像/旧图标 | `src/scenes.js:11104/11121` `w7FateIcon`；`:1390` HUD；A4 翻牌另补 S15 |
| S07 | 试炼斗法 | **必须重拍** | 旧 HUD 主角头像 + 旧顶栏/底栏图标 | 斗法面板未改；`src/scenes.js:1390` / `scenes.html` 顶栏图标 B4 替换 |
| S08 | 丹道制符 | **必须重拍** | 旧 HUD 主角头像/图标；丹房旧 H04R 位图图标 | `src/icons-w7.js` / `src/scenes.js:102` `w7SkillIcon`；B4 §5 `h04r-icon-pill/talisman` → `w7-skill-dan/fu` |
| S09 | 云游·御剑 | **可以保留** | 无 W7 改动入镜 | `yujian.html` 独立 3D 页无 scenes HUD / B3 立绘 / B4 图标；B4 §11 明确 3D 页未动；B6 只改后山；B1 仅加载页未入镜；A4/D4/D5/E2 均在主游戏 |
| S10 | 后山秘境 | **必须重拍** | 旧 0.4.0 后山光照/机位/雾/水面/光柱 | `src/shijing.js:59-65` LIGHTS；`src/shijing/backmount.js` 五景机位/灯火/雾/水面；`src/shijing/fx.js` 光柱/水面 shader（W7-B6） |
| S11 | 结局大限 | **必须重拍** | 旧大限页无 E2 终章页；旧 HUD 头像/图标 | `src/life.js:8299+` `ENDING_CHAPTERS/endingChapter`；`src/scenes.js:555-598/9303`；`scenes.html:4452+` `.end-chapter` |
| S12 | 跨世图鉴 | **必须重拍** | 旧 HUD 头像/图标；图鉴分类无 B4 `w7-codex-*` 图标 | `src/codex.js:596/611/619` `cxIcon`；B4 图鉴 10 类 + 新玩法 6 类 |
| S13 | 人物命簿 | **必须重拍** | 青梧/陈执事/白棠/主角旧立绘 + 旧图标 | `src/scenes.js:348-394` B3 立绘层；`:6460/6577/10916` 人物面板/身边人/HUD 接线；B4 图标 |
| S14 | 渡劫三问 | **必须重拍** | 旧 HUD 主角头像 + 旧顶栏/底栏图标 | 渡劫台面板背景未改；HUD `src/scenes.js:1390` + `scenes.html` B4 图标 |

- **S01**：已由 W7-V1 重拍，本卡保留；但 baseline 未合 `deliver/W7-B8F`，标题页仍用旧 `keyart-v3-a/c/forest-v3`，画面为旧主视觉 → 待 lead 合 B8F 后重拍（见 §7）。
- **S15–S18**：W7 新增，分别对应 A4 / D4 / D5 / E2。
- 结论：**24 重拍 + 2 保留 + S01 保留待办 + 8 新增 = 36 张**。

---

## 2. 重拍与补拍清单

### 2.1 重拍（24 张，12 画面 × 2 档）

- 画面：S02 舆图 / S03 事件卡 / S04 因果账 / S05 到期回响 / S06 命格三选一 / S07 试炼斗法 / S08 丹道制符 / S10 后山秘境 / S11 结局大限 / S12 跨世图鉴 / S13 人物命簿 / S14 渡劫三问。
- 文件：`docs/packaging/store-assets/screenshots/p20-sXX-<slug>-v1.0.0-rc.1-{1920x1080,390x844}.png`。
- 旧 v0.4.0 对应文件已移除；S09 两张保留。
- 复拍脚本：`docs/review/w7/SS/tools/capture_w7ss.py`；演示存档：`make-states.mjs`（当前 `src/life.js` / `src/codex.js` 只读生成）。

### 2.2 新增 W7 内容（4 画面 × 2 档 = 8 张）

| 编号 | 画面 | W7 卡 | 文件（1920 / 390） | 复现路径 |
|---|---|---|---|---|
| S15 | 命格翻牌 | A4 | `p20-s15-fateflip-v1.0.0-rc.1-{1920x1080,390x844}.png` | 本地 `dist/index.html` → 新开一世 → 首卡结算 → 命格翻牌（发牌/翻面/墨迹朱砂落定）→ 截图 |
| S16 | 年度行动卡 | D4 | `p20-s16-annualcards-v1.0.0-rc.1-{1920x1080,390x844}.png` | `dist/scenes.html?scene=map` → 存档 `mid` → 关闭目标/首小时提示 → 点底栏「行动卡·三张」→ 三张年度行动卡 → 截图 |
| S17 | 破境演出 | D5 | `p20-s17-breakcine-v1.0.0-rc.1-{1920x1080,390x844}.png` | `dist/scenes.html?scene=map` → 存档 `mid`（境界=练气/第30年）→ 打开破境面板 → 点「稳破」→ 演出约 2.85s 截当前帧 |
| S18 | 结局终章页 | E2 | `p20-s18-endingchapter-v1.0.0-rc.1-{1920x1080,390x844}.png` | `dist/scenes.html?scene=map` → 存档 `ending` → 构造 stele 终局并打开大限页 → 滚动到终章页（题字/判词/底图/留世/回响/分享卡）→ 截图 |

### 2.3 逐张验收（36 张）

- **console errors**：全部 **0**（`capture-manifest.json` 每条 `console_errors: 0`；`docs/review/w7/SS/capture-result.json` 汇总 `console_errors_total: 0`）。
- **390 横向溢出**：全部 **`overflow_x: false`**、`scroll_width <= inner_width`（`overflow_x_count: 0`）。
- **复现路径**：每条 `repro_path` 写入 `capture-manifest.json` 与 `SCREENSHOTS.md`。
- **数字标注**：截图未加任何数字标注；画面内数字为当前 UI 原样（未改数字、未合成界面）。
- 逐图尺寸 / 字节 / SHA-256：见 `docs/packaging/store-assets/SCREENSHOTS.md` 与 `capture-manifest.json`。

---

## 3. 版本与构建

- 基线 `package.json` 为 `0.4.0`；按 `deliver/W7-V1` 参考只取版本口径文件：`package.json` / `package-lock.json` / `THIRD_PARTY_LICENSES.txt` / `app-version.json` / `README.md`（仅加当前版本行，未覆盖 wave 2 内容）/ `P-18`。
- **未合并 V1 的 `src/main.js` 一行**（遵守“不改 `src/`”）；`src/legal-config.js` 本就读取 `package.json.version`，因此标题页/说明/主游戏版本显示仍自动为 `v1.0.0-rc.1`（S01 实测页脚 `v1.0.0-rc.1 · 存档只留本机`）。
- 本地构建：`ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci` → `npm run build:all` → `dist/`；入口 JS 与 `dist/scenes.js` 实测内嵌 `1.0.0-rc.1`。
  - `dist/scenes.js` SHA-1 / 字节：见 `capture-manifest.json` → `build_fingerprint`。
- **B1 / B8F 事实核对**：`public/assets/art/w7/keyart-*` 12 个 B1 资产存在；但 `deliver/W7-B8F` 未合入 baseline，`index.html:394-421` 与 `src/main.js:917-923` 仍引旧 `keyart-v3-a/c` / `forest-v3`；标题页主视觉仍是旧的（S01 画面可证）。本卡不改 `src/`，已把“合 B8F 后重拍 S01”列为待办。
- **本地 dist 临时素材**：clone 缺 `assets/video/intro-a-poster.jpg` 与 `assets/cg/trib_q.webp|jpg`（线上发布树存在）；仅在 gitignored 的 `dist/` 内从线上同名文件补齐，用于消除 404 / console error；未改 `public/**`、未入库。

---

## 4. 更新的清单 / 文档

| 文件 | 改动 |
|---|---|
| `docs/packaging/store-assets/screenshots/` | 新增 32 张（24 重拍 + 8 新增）；删除 24 张旧 v0.4.0；保留 S09 两张与 V1 S01 两张 |
| `docs/packaging/store-assets/capture-manifest.json` | total 36；36 条逐图 file/size/bytes/sha256/version/repro_path/console_errors/overflow_x/scroll_width/inner_width/build_fingerprint；`legacy_version: v0.4.0`；`judgment` 摘要 |
| `docs/packaging/store-assets/SCREENSHOTS.md` | 重写为 18 画面 × 2 = 36 张；含判定表、复现路径、逐图校验、说明与已知问题 |
| `docs/packaging/store-assets/SCREENSHOT-REPLACEMENTS.md` | 重写为 W7-SS v0.4.0 → v1.0.0-rc.1 替换清单（24 替换 + 8 新增 + S09 保留 + S01 保留） |
| `docs/packaging/P-27-store-page-design.md` | §0/§1/§3/§5/§6/§7 更新为 36 张 1.0.0-rc.1 口径与 36 条截图链接；保留 R-18-06 数字口径 |
| `docs/packaging/P-27-store-page-2.0.md` | 追加 §12 W7-SS 重拍补充（36 张、判定、B1 待办、数字口径） |
| `docs/packaging/store-assets/tools/check-store-assets.mjs` | 沿用 V1 结构，适配 36 张（S09 保留 v0.4.0 1440×900；其余 v1.0.0-rc.1 1920×1080/390×844）+ 旧图残留/overflow/repro 校验 |
| `docs/packaging/P-18-demo-and-changelog.md` | 按 W7-V1 同步 1.0.0-rc.1 版本口径 |
| `docs/review/w7/SS/` | 证据：`judgment-table.md`、`capture-result.json`、`capture.log`、`capture-manifest.json`、36 张截图副本、`gates/*.log`、`tools/capture_w7ss.py` |
| `deliver/W7-SS/` | 本报告副本、判定表、manifest、36 张截图副本、证据副本、SHA256SUMS |

未改：`src/**`、路由、存档 key、`public/**`、`lingxu/integration`、`main`。

---

## 5. 门禁与证据

| 门禁 | 结果 | 证据 |
|---|---|---|
| `node docs/packaging/store-assets/tools/check-store-assets.mjs` | **46 OK / 0 FAIL · PASS**（V1 34 项结构扩展：36 张 + 旧图残留 + overflow/repro） | `docs/review/w7/SS/gates/check-store-assets.log` |
| `node --check`（376 个：`src/**/*.js` + `scripts/*.mjs` + `check-store-assets.mjs`） | **checked=376 bad=0** | `docs/review/w7/SS/gates/node-check.log` |
| `node scripts/validate-content.mjs` | **ERROR 0 · WARN 2**（基线既有） | `docs/review/w7/SS/gates/validate-content.log` |
| 抓拍 / 校验 | 36/36 OK；console_errors_total=0；overflow_x_count=0 | `docs/review/w7/SS/capture-result.json`、`capture.log` |
| 构建 | `npm run build:all` exit 0（本地 1.0.0-rc.1） | `docs/review/w7/SS/gates/build-all.log` |

---

## 6. 交付物

- `docs/handoff/REPORT_W7-SS.md`（本报告）
- `docs/review/w7/SS/`（判定表、抓拍结果、日志、工具、36 张证据副本）
- `docs/packaging/store-assets/`（36 张截图 + manifest + 三份清单文档 + 校验脚本）
- `docs/packaging/P-27-store-page-design.md`、`docs/packaging/P-27-store-page-2.0.md`
- `deliver/W7-SS/`（报告、判定表、manifest、截图、证据、SHA256SUMS）
- 分支 `deliver/W7-SS`（推送记录见 §8；若 403 立即停手改走共享 bundle）

---

## 7. 局限 / 待 lead 定

1. **S01 / B1 主视觉（待 lead 定）**：baseline 未合 `deliver/W7-B8F`，标题页仍引旧 `keyart-v3-a/c/forest-v3`；本卡遵守“不改 `src/`”未合 B8F。需 lead 合 B8F 后按同路径重拍 S01（1920×1080 / 390×844）。
2. **数字口径（待 lead 定）**：截图未加任何数字标注；画面内数字为 UI 原样（如 S12 旧册 244/190），对外口径统一结论未定前不新增数字标注。
3. **S09 保留**：保留 W6-12 v0.4.0 1440×900 / 390×844；若后续 B4 扩到 3D 页或 B1 接入 yujian 加载后的画面，需重拍。
4. **S05 复拍口径**：W7 新事件（如 `w75_zhouyan`）会抢在到期回响前抽到；脚本在内存里把非 `lg_` 事件标为已见，走回 `lg_night_due_1`（裴七旧铜钱），不改存档 key / 判定。
5. **S17 破境演出**：`#break-cine` 4.0s 自动关闭，脚本在点击「稳破」后约 2.85s 截当前帧（未快进、未合成）。
6. **本地 dist 临时素材**：`intro-a-poster.jpg`、`trib_q.webp|jpg` 仅在 gitignored `dist/` 内从线上补齐；未改 `public/**`、未入库。
7. **未做**：未改 `src/`、未改路由/存档 key；未 push `integration`/`main`；未 force；未部署。

---

## 8. 推送记录

- 交付分支：`deliver/W7-SS`，基于 `lingxu/integration @ 19335383fdb61366472671c855639a2c9023ece4`。
- 功能提交：`338e9083f0bbff3dc90227bc7f7142cf5842e334`（`feat(W7-SS): 商店图 0.4.0 → 1.0.0-rc.1 实机重拍（24 张重拍 + 4 组 W7 新增 + 36 张验收）`）。
- 推送：`GIT_ASKPASS=<临时脚本> git -c credential.helper= push origin HEAD:refs/heads/deliver/W7-SS`（Username=`x-access-token`，Password 仅经临时 `GIT_ASKPASS`；未写入 remote URL / `.git/config` / 报告 / 日志；用后删除临时脚本）→ **成功**（`PUSH_RC=0`，非 403，未用 bundle）。
- `git ls-remote` 实测（推送后）：

```text
338e9083f0bbff3dc90227bc7f7142cf5842e334	refs/heads/deliver/W7-SS
19335383fdb61366472671c855639a2c9023ece4	refs/heads/lingxu/integration
60b7e3abd7e160971e56ede01dc412d49b8c5a16	refs/heads/main
```

- 推送目标：仅 `deliver/W7-SS`；**未 push `integration` / `main`**，未 force，未部署。
- 回执后本报告/交付镜像有 1 次仅改报告与 SHA256SUMS 的追加提交（不 force，快进推送）。
