# LX-INT10 合流冲突清单

- 集成分支：`lingxu/integration`
- 起点（基线）：`3a9bea6`（LX-INT9 合流树；分支尖端 `0803351` 仅追加 LX-INT9 报告 / 冲突文档两个提交，运行时树与 `3a9bea6` 一致）
- 合入输入：H-06 `6cb19e1`（`deliver/H-06`，切自 `7a34b2b` / LX-INT8；改 `src/audio.js`、`src/audio-bus.js`、`src/scenes.js`、`src/main.js`、`src/pano.js`、`scenes.html`）
- 合流提交：`309265c`（Merge deliver/H-06 into lingxu/integration）
- 合并基点：`7a34b2b`（H-06 的直接父提交，已是集成线祖先）；合并只应用 `7a34b2b..6cb19e1` 的 6 文件改动，不回退集成线 `7a34b2b..0803351` 的 H-05B / H-04Y / A-21F / A-22F 改动
- Git 文本冲突：**0 文件 / 0 处**（`git merge --no-ff --no-commit 6cb19e1` 全部自动合并成功；全树无冲突标记）
- 行级重叠复核：对合并后文件按父提交分别计算改动行段，H-06 与集成线改动行段交集 **0**（`src/scenes.js` 25 段 vs 11 段，`scenes.html` 1 段 vs 1 段）
- 运行时差异（`git diff --stat 0803351 309265c`）：**6 files changed, 341 insertions(+), 52 deletions(-)**

## 1. 输入文件逐处复核

| 文件 | H-06 改动（numstat +/−） | 集成线自 `7a34b2b` 的改动 | Git 冲突 | 合并后复核 |
|---|---|---|---|---|
| `src/audio.js` | +194 / −4：音色库扩充（界面 / 年度行动 / 玩法 / 结局三动机）、首载手势门禁、统一限幅总线、`talisman`/`heal`/`flee` 等 | 0 | 0 | 自动合入；`node --check` 通过；单一 `AudioContext` 入口仍只在 `ensure()` |
| `src/audio-bus.js` | +33 / −6：独立音效偏好 `lingxu.audio.v1`（`readAudioPrefs` / `saveAudioPrefs`）、`audioLevels` 接独立偏好与静音 | 0 | 0 | 自动合入；仅写 `lingxu.audio.v1`，未碰 `lingxu.save.v1` |
| `src/main.js` | +38 / −3：标题页按钮音、设置面板音效滑杆（step 1）+ 静音按钮，`playSfx` 仅在真实手势后建上下文 | 0 | 0 | 自动合入；`node --check` 通过 |
| `src/pano.js` | +4 / −25：去掉自建 `AudioContext`，热点音效改走 `audio.js` 共享总线与 `audio-bus.js` 设置 | 0 | 0 | 自动合入；`node --check` 通过 |
| `src/scenes.js` | +67 / −14：全局按钮 `click`；年度选择 `card_in`/`card_pick` 与六音 `act_*`；斗法 `duel_hit`/`talisman`/`heal`/`flee`；炼丹制符 `alchemy_*`/`fu_*`；破境 `break_*`；渡劫 `trib_thunder`；结局 `ending_ascend`/`ending_pass`/`ending_fall`；命簿设置音量/静音 | H-04Y +116 / −5：`ENDING_CGS`/`ENDING_FAMILY`/`endingBanner`/`markEndingCg`、`openCodex` 四族图鉴、`panelTribulation` 结局 CG、`showDeparture`/`showDeath` 接入、`bindCodex`；A-21F `panelCave`/`bindCave`；A-22F `restoreFromLink`/`importSaveText`/`panelArchive`/`bindArchive`/`panelSaves`/`mergeSidecars` | 0 | 自动合并；H-06 25 个 hunk 与集成线 11 个 hunk（在合并文件中的新行号）**无任何行段交集**；逐处复核见 §2 |
| `scenes.html` | +5 / −0：`.ar-audio-row` / `.ar-audio-btns` 390 适配样式（合并后 L1069） | H-04Y +45：`.end-cg*` / `.cg-end-*` 结局 CG 样式（合并后 L3331） | 0 | 自动合并；两处样式段相隔 >2,200 行，互不覆盖 |

- 合计：`git diff 0803351 309265c --stat` 与 H-06 自身 `7a34b2b..6cb19e1` 完全一致（6 files, 341 insertions(+), 52 deletions(-)），无额外改动、无输入改动丢失。

## 2. 热文件 `src/scenes.js` 逐处复核（合并后行号）

### 2.1 H-06 改动落点

| 位置（合并后） | 改动 | 与集成线/ H-04Y 是否同上下文 | 复核 |
|---|---|---|---|
| L428 | `audio-bus.js` 增导入 `readAudioPrefs, saveAudioPrefs` | 否（紧邻 L423 A-22F 的 `saves.js` 导入，行不重叠） | 保留 |
| L798 | 全局 `button` 点击播 `click` | 否 | 保留 |
| L1239 / L1242 / L1298 | 年度选择 `card_in` / `card_pick` | 否 | 保留 |
| L1364 | `resolveAnnualOption` 年度行动六音映射 `act_*` | 否 | 保留 |
| L1577 | 斗法命中 `duel_hit` | 否 | 保留 |
| L2655 | `closePanel` 收面板 `close` | 否 | 保留 |
| L3364 / L3465 / L3526 | 制符台 `fu_start` / `fu_done` | 否 | 保留 |
| L3868 / L3878 / L3919 / L3923 | 旧法制符与炼丹 `alchemy_start` / `alchemy_done` / `alchemy_boom` / `fu_*` | 否 | 保留 |
| L6839 / L6842 | 事件卡 `card_in` / `card_pick` | 否 | 保留 |
| L7366 | `showDeparture()` 结局音效 `sfx('ending_ascend', true)` | 同函数内，但与 H-04Y 的 L7319 `endingBanner('ascend')` 不同行段 | 两者均在；H-04Y 头图 + H-06 音效共存 |
| L7623 | `showDeath()` 按结局分流 `ending_pass` / `ending_fall` / `ending_ascend` | 同函数内，但与 H-04Y 的 L7510 / L7518 / L7533（`markEndingCg`、`endingBanner`）不同行段 | 两者均在；`ending` 变量由 H-04Y 共同上下文提供，H-06 正确复用 |
| L8428 / L8614 / L9241 | 命簿设置音量滑杆 / 静音按钮渲染与绑定（`#ar-sfx-volume`、`[data-audio-mute]`） | 否 | 保留 |
| L10555 / L10745 / L10783 | 破境 `break_ok` / `break_fail`、渡劫 `trib_thunder` | 否 | 保留 |

### 2.2 集成线 / H-04Y 既有改动保留复核

| 改动 | 合并后位置 | 复核 |
|---|---|---|
| H-04Y `ENDING_CGS` / `ENDING_FAMILY` / `endingBanner` / `markEndingCg` | L354 起（+65 行） | 保留 |
| H-04Y `openCodex()` 结局四族 CG（已见/未见）与点击放大 | L1909 / L1945 / L1959 | 保留 |
| H-04Y `panelTribulation()` 结局 CG 与预告 | L4846 / L4901 / L4905 | 保留 |
| H-04Y `showDeparture()` 结局头图 `endingBanner('ascend')` | L7319 | 保留 |
| H-04Y `showDeath()` `markEndingCg`（ascend / death 分流）与 `endingBanner(deathCgFam)` | L7510 / L7518 / L7533 | 保留 |
| A-21F `panelCave()` / `bindCave()` / `#cave-keep` | L6256 / L6350 | 保留 |
| A-22F `restoreFromLink` / `importSaveText` / `panelArchive` / `bindArchive` / `panelSaves` / `mergeSidecars` | L455 / L8358 / L8422 / L9094 / L9473 / L465+ | 保留 |

## 3. 语义与语法复核

- 全树无冲突标记：`grep -rnE '^(<<<<<<<|=======|>>>>>>>)' src scenes.html` 0 命中。
- `node --check src/audio.js src/audio-bus.js src/scenes.js src/main.js src/pano.js` 全过。
- 12 项门禁 + `test-economy` 全 exit 0（见 `REPORT_INT10.md` §2）。
- `release-check` 33/33 PASS；40 世 economy / pace 与 LX-INT9 逐字节一致。
- H-06 未改 `src/life.js`、`src/save-keys.js`、`src/saves.js`、`index.html`、`package.json`、`package-lock.json`，未新增任何音频文件或依赖。

## 4. 结论

- Git 文本冲突 **0**，行级重叠 **0**；最终运行时树 = LX-INT9 基线 + H-06 6 文件改动 + H-04Y / H-05B / A-21F / A-22F 既有改动完整保留。
- 结论：可直接进入门禁 / 构建 / 探针 / 打包流程。
