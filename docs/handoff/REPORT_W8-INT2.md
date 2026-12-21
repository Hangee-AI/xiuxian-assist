# 结论：PASS（W8 A/B/C/D/E 主体 + H1–H4 终版 `ec7f832` 已叠成 `deliver/W8-INT2`；`node --check` / `validate-content` / `build:all` / `release-check` 66 PASS / 0 FAIL / 30 个 `test-*` 30/30 全绿）

## 0. 范围与基线

- 仓库：`https://github.com/Hangee-AI/xiuxian-assist.git`
- 基线：`origin/main` = `0484be026326c7b404e10212865b026d8585c7db`（`main` 最新；`d5fd84d` 已核对为其祖先）
- 集成分支：`deliver/W8-INT2`（从 `origin/main` 拉出；未 force、未推 `main`、未推 `lingxu/integration`）
- 合并范围：`git ls-remote` 列出的全部 `deliver/W8-*` 中，排除全部 `W8-J*`、排除旧集成分支 `W8-INT`，纳入 A/B/C/D/E 共 **24 条**分支；旧 `B1/B2/B3` 被 `W8-B-MIX` 取代，未重复合入；随后在 `deliver/W8-INT2` 上合并 `deliver/R21-H4only` 两次：先 `3cc6a81`，再叠终版 **`ec7f8323c3658bc723475c755b95d795d4ad128e`**。
- 版本号：集成过程未手工改版本号；当前 `package.json` / `app-version.json` / `lock` 的 `1.0.0` 全部由 `deliver/W8-A1` 分支提交 `3a982a7` 带入（如需维持 rc.2 口径，属 lead 裁决项）。

## 1. 分支清点（ls-remote 证据）

证据：[`docs/review/w8/INT2/ls-remote.txt`](../review/w8/INT2/ls-remote.txt)

### 1.1 已纳入（W8 24 条 + H4only 1 条）

`W8-A1`、`W8-A2`、`W8-A3`、`W8-A4`、`W8-A5`、`W8-A7`、
`W8-B-MIX`（取代 B1/B2/B3）、`W8-B4`、`W8-B5`、`W8-B6`、`W8-B7`、
`W8-C1`、`W8-C2`、`W8-C3`、`W8-C4`、
`W8-D1`、`W8-D2`、`W8-D3`、`W8-D4`、`W8-D5`、`W8-D6`、
`W8-E1`、`W8-E2`、`W8-E4`；
以及 `deliver/R21-H4only`（首版 `3cc6a81`，终版 **`ec7f832`**；H1–H4 剥离到最新 main 的交付分支）。

- `W8-C3` 不在最低清单中，但远端实际存在，按「A/B/C/D/E 全部纳入」一并合入。
- `W8-A6`、`W8-E3`：**远端不存在 / 未交付**（`ls-remote` 中无 `refs/heads/deliver/W8-A6`、`refs/heads/deliver/W8-E3`）。
- `W8-J1`～`W8-J4`：按指令全部排除，且核验均不是 `HEAD` 的祖先。
- `deliver/W8-INT`：上一轮集成演练分支，不属于 A/B/C/D/E 单组交付，未并入。
- `W8-B1` / `W8-B2` / `W8-B3`：历史版本，不并入；统一以 `W8-B-MIX` 物料为准，避免两版并存。

### 1.2 关于 `W8-B-MIX` 的隔离处理（重要）

`deliver/W8-B-MIX` tip `08463ce` 的父提交是 `R21-H5` 链（含 H1–H4 + J1/J2 + petal3d 发布链）。若直接 `git merge` 整条分支，会把 J 组 / petal3d 历史与改动带入，违反纪律。

因此按「只取 B-MIX 物料」处理：仅 cherry-pick `08463ce` 这一个 B 物料提交（其 diff 只涉及 `docs/store/`、`docs/review/w8/B-MIX/`、`docs/handoff/`、`press-kit/`、`deliver/W8-B-MIX/`），落在本分支提交 `57e8472`；`W8-B-MIX` 分支 tip 本身不是 `HEAD` 祖先，但 B 物料已完整进入最终树。

附带说明：`deliver/W8-B-MIX/__pycache__/validate_materials.cpython-313.pyc` 为 B-MIX 分支自带文件，保持原样未改动。

## 2. 合并顺序表

完整 SHA 见 [`docs/review/w8/INT2/merge-order.tsv`](../review/w8/INT2/merge-order.tsv)；下表 commit 为分支 tip / 本分支落点。

| # | 分支 | 分支 commit | 本分支落点 | 冲突 | 冲突文件与裁决依据 |
|---:|---|---|---|---|---|
| 1 | `deliver/W8-A4` | `ed30eee6e06fda072e7915e86e2c9768f65f6eb9` | `788bf4150b7788ee6542f9b72243714e5ab8a0ad` | 无 | — |
| 2 | `deliver/W8-D6` | `2b67c94f4e424391e53e250e66424c1be58185a5` | `1e382ddfaae3eabd1ff80ff4c48ccc700eca6495` | 有 | `docs/store/landing.html`：以 A4 的 R-19-01 FINAL 数字/默认 seed 10/12 披露为准，并入 D6 的措辞与 FAQ 链接；D6 的 `FAQ.md` 干净落地 |
| 3 | `deliver/W8-B-MIX` | `08463ce6b70ce701615fc86bb40ad512cea0c5bc` | `57e847202234b092e2b266dbca91a8f22521887b` | 有（cherry-pick） | `docs/store/landing.html`：以 B-MIX 新旧混排物料（预告片位/新截图/统计卡/合规链接）为准，保留 A4 FINAL 口径与默认 seed 披露；未取 H5/J/petal3d 基底 |
| 4 | `deliver/W8-B7` | `8d3e77d9d0121c665ffe1aadfa7671e3b76becf2` | `04314ea5d30d00bda3197358466fee29fac03cf3` | 无 | — |
| 5 | `deliver/W8-B5` | `803e77cbdee14ac432bf7e52de723515abcc3891` | `cbf713ea29d2b6fcdf8d43906028ab1c745152a8` | 无 | — |
| 6 | `deliver/W8-A2` | `486195a3438062c8828ead1f5ac7f39e37164ec7` | `b09f3ce792d7ad7c630c162a019a49a0bb449500` | 无 | — |
| 7 | `deliver/W8-A1` | `9a6b906203a6d034af6f670427885153a700fc14` | `9158b53f29b52d3d3319a3378f53104d59a40e7e` | 无 | — |
| 8 | `deliver/W8-A3` | `107782ce6f3f556cbaf339d78582d13f7501e4e3` | `e515f3704345b1f9ce283368cc56d0b0a46edfa9` | 无 | — |
| 9 | `deliver/W8-A5` | `f0d7039dddd28fa00d9094d1b66d6af00d96397b` | `ae199080a1f56aeeff13ef158c3deea90e29a6bc` | 无 | — |
| 10 | `deliver/W8-A7` | `0c77a1a8ca603229cea30583135a4ca7309f0838` | `b53ae0dcde8807c5a310452c3e71b8a38148984a` | 无 | — |
| 11 | `deliver/W8-B4` | `72a118b210833b98797712a651a7a76b78b49c28` | `1aca89fb8c5d964536d745da9d540c2543f93f8c` | 无 | — |
| 12 | `deliver/W8-B6` | `bc619e11a242565741d24807a901851c0845e900` | `176a28b8db10301893c3e099b1ac56879b40ec2b` | 无 | — |
| 13 | `deliver/W8-C1` | `1d2555722e631931632c06d270a82210d3c6ed9d` | `f5cf2863635d55c7a85eed5503b00e4f4c402c41` | 有 | `docs/packaging/P-21-playtest-kit.md`：采用 C1 的 1.0.0 五人试玩执行包结构/时间轴/步骤；把 A4 的 R-19-01 FINAL 数字口径（含默认 seed 10/12 披露）并入 §1，保留红线 |
| 14 | `deliver/W8-C2` | `12eaef25b32dc6667a4f5acad8ad3f4d795cd48e` | `8924a2c2858a86170e3905a6b00a71bb385b0020` | 无 | — |
| 15 | `deliver/W8-C3` | `211e2abe6af6fc910c1ed43c7d8cc5c1d684d0bc` | `31e12e6481e6f0caa64327cfb27ee5b9a475ca29` | 无 | — |
| 16 | `deliver/W8-C4` | `c53d5101003a2bbe348c122cafee5876aac7cd32` | `4e1ccca3b7cf1f1f80aca068ee19a829e1ac6ef9` | 无 | — |
| 17 | `deliver/W8-D1` | `79da5152d73fd8a8cbe16df100d02b1fdd9b759e` | `aa52dec1ea7ebdea50bc194a91588924eaf984b5` | 无 | — |
| 18 | `deliver/W8-D2` | `79b7e83e8ed2e8c549009bae2e03e0d1eff81d82` | `cdb523c28f2615c255da001c1b83a363bf479aea` | 无 | — |
| 19 | `deliver/W8-D3` | `ced42af7b2d72cc96e0f2869004ef38503427e6b` | `0ff89ae52ca2793963154715723ed6f085d0d6c5` | 无 | — |
| 20 | `deliver/W8-D4` | `eadee0f432c9ddb075386a3689d5091ac15cfd46` | `e9b24f1b12488c63a70c912341d87bc89afe13a6` | 无 | — |
| 21 | `deliver/W8-D5` | `8d57b2867a4a7effb93e90d1b0eb7739633d5c56` | `23f11380b1369d1f721133b638d5138ae5df31e4` | 无 | — |
| 22 | `deliver/W8-E1` | `c48a49eb7dd4fe1bc385559640526dc1c126c868` | `a8556d31f9b4f2fe242cc659e5efb4583b282cee` | 无 | — |
| 23 | `deliver/W8-E2` | `612c9dae1608d549fa9dfc5a91af04dbebf58db4` | `c6ec1335629277f056d99c21d5614ce239b2257f` | 无 | — |
| 24 | `deliver/W8-E4` | `d506000ded44a5279518f71a35677454b7f1743b` | `431a9a82c67f4de614b26e08b39772ede07f3243` | 无 | — |
| 25 | `deliver/R21-H4only`（首版） | `3cc6a818c2a7c1c6229b35f3efaaafa3eb186996` | `63ed882eb572f0f4edb7d6f3d37793d6b09684ec` | 有 | `src/main.js`：H3 入口流程采用 H4only 侧，保留 W8-A2 制作名单结构并合入 H4only 的标题字体说明；受保护文件一律取 H4only（逐字节一致），见 §3.5 与 §5 |
| 26 | `deliver/R21-H4only`（终版） | `ec7f8323c3658bc723475c755b95d795d4ad128e` | `946e68410b606909ad0d9ddf27ef93a9628d9641` | 无（git merge 干净） | 受保护文件仍强制取 H4only 版本；follow-up `27c9b0c` 恢复被 W8-D3/D5 删除的 H4only 音频资源，`5709c56` 清掉误提交的 6 个构建根产物 |

合计：W8 24 条 + H4only 2 次合并（首版 `3cc6a81` → 终版 `ec7f832`）= 26 次并入；冲突 4 条（D6、B-MIX、C1、H4only 首合）；终版合入 git merge 干净。

## 3. 冲突裁决摘要

1. **D6 × A4 · `docs/store/landing.html`（5 个冲突块）**
   - 数字/stat/FAQ 时长/结局覆盖：保留 A4 的 `R-19-01 FINAL` 口径与默认 seed 40 世 10/12 披露；并入 D6 的「开篇 68 覆盖 97.1%」「事件卡（含 W7 新增事件）」等表述与在线版本号写法。
2. **B-MIX × A4/D6 · `docs/store/landing.html`（10+ 冲突块）**
   - B-MIX 是 B1/B2/B3 的新版物料：采用其新截图说明、预告片位、统计卡、隐私/协议链接、待用户定声明与首屏循环更新；同时保留 A4 的 `FINAL` 标签、纯读 75–80 分钟对外口径与默认 seed 10/12 披露。
3. **C1 × A4 · `docs/packaging/P-21-playtest-kit.md`（2 个冲突块）**
   - 采用 C1 的 1.0.0 五人试玩执行包骨架与新执行步骤；保留 A4 的 R-19-01 FINAL 数字口径（含默认 seed 10/12）与 0/5、AI 披露等红线。
4. **四类受保护文件（scenes / bgm / audio / title）**
   - W8 A/B/C/D/E 合入过程中未发生这四类文件的冲突；叠 `R21-H4only` 时按要求做**整文件覆盖**：`src/scenes.js`、`scenes.html`、`src/bgm.js`、`src/audio.js`、`src/title-theme.js`、`index.html`、`public/assets/fonts/*` 全部取 `deliver/R21-H4only@ec7f832` 版本（首合 `3cc6a81` 时已取一次，终版 `ec7f832` 再覆盖）。
   - 覆盖结果：W8 写在这些受保护文件里的改动（如 W8-B7 终章致谢卡的 scenes 段、W8-B5 标题公告条与 A2 的 index noscript）不再留存在这些文件内；W8 其余主体（含 A2 在 `src/main.js` 的制作名单/AI 声明、`src/main.js` 的 H3 入口流程与字体说明合并）保留。
5. **`R21-H4only` × W8-INT2 · `src/main.js`（2 个冲突块）**
   - 说明面板「入口」行采用 H4only 侧（H3 进场流程：新开一世/继续命途均先进山门全景，text 序章 `?prologue=1`），同时保留 W8-A2 的「制作名单」入口行。
   - 制作名单块保留 W8-A2 的分节结构（制作分工 / AI 与素材声明 / 致谢），并入 H4only 侧新增的「引擎」「主题曲」与标题书法字体说明；未丢失任一侧有效内容。
6. **终版 `R21-H4only@ec7f832` · 音频资源与构建产物**
   - git merge 本身干净；按保护规则仍对受保护文件整文件取 H4only。
   - 语义修复：W8-D3/D5 曾删除 11 个音频（`bgm-1..6/battle/ending`、`tiyuan-01`、`intro-a-full`、`intro-b-full`），而 H1–H4 的 `src/bgm.js` 已回旧 8 首并依赖这些文件；按「audio 以 H1–H4 为准」从 H4only 恢复 11 个音频（提交 `27c9b0c`），否则 `test-title-page` 会报 `bgm-5.mp3` 404。恢复后音频资源与 H4only 逐字节一致。
   - 清理：移除了误提交到分支里的 6 个根目录构建产物（`abyss.js`、`petal2d.js`、`secret-realm.bundle.js`、`shijing.js`、`walk.js`、`yujian.js`），提交 `5709c56`；它们由 `build:all` 可再生、不应入库。

## 4. 验收结果

### 4.1 `node --check`

- 范围：`origin/main..HEAD` 变更的 JS/MJS（排除 `deliver/` 素材脚本产物）。
- 结果：**OK=26 / FAIL=0**（记录见 [`node-check.log`](../review/w8/INT2/node-check.log)）。

### 4.2 `validate-content`

- 命令：`node scripts/validate-content.mjs`
- 结果：**exit 0；ERROR 0 · WARN 2；全绿**（记录见 [`validate-content.log`](../review/w8/INT2/validate-content.log)）。

### 4.3 `release:check`

- 环境说明：clone 初始无 `node_modules` / `dist`；先 `npm ci --ignore-scripts`，再 `npm run build:all`（exit 0），再 `node scripts/release-check.mjs`。
- 结果：**exit 0；66 PASS / 0 FAIL；全部通过**（记录见 [`release-check.log`](../review/w8/INT2/release-check.log)；构建尾日志见 [`build-all-tail.log`](../review/w8/INT2/build-all-tail.log)）。
- 版本断言合并说明：`scripts/release-check.mjs` 自动合并后既保留 W8-A1 的 `EXPECTED_VERSION='1.0.0'`，也保留 H4only 新增门禁；输出含 `PASS package.json 版本 = 1.0.0`，66 PASS / 0 FAIL。
- 构建日志中的 `missing asset` 提示（未随仓库克隆的 glb 等）不导致门禁失败；H4only 音频已恢复，`dist/assets/voice/bgm` 现含 `bgm-1..6/battle/ending` 与主题曲/场景 ogg。未伪造产物。
- **petal3d 口径**：当前最终树的 `scripts/release-check.mjs` 中**不存在 petal3d 相关断言**（仅 `package.json` 保留基线原有 `build:petal3d` 脚本）；最终树无 `petal3d.html`，`git diff origin/main..HEAD` 中无 petal3d 变更，`git diff origin/deliver/R21-H4only HEAD` 中也无 petal3d/J 相关差异；`scripts/release-check.mjs` / `pack.mjs` / `publish.sh` / `sw.js` 均无 petal3d 引用（`pack.mjs` 中的 `petal.html` 为基线既有 2D/留档清单，不是 petal3d）。未硬改任何检查脚本。

### 4.4 `build:all`

- 命令：`rm -rf dist abyss.js petal2d.js secret-realm.bundle.js shijing.js walk.js yujian.js && npm run build:all`
- 结果：**exit 0**（详见 [`build-all-tail.log`](../review/w8/INT2/build-all-tail.log)、[`build-all-status.txt`](../review/w8/INT2/build-all-status.txt)）。

### 4.5 30 个 `test-*` 全量

- 命令：逐个 `node scripts/test-*.mjs`（共 30 个，180s 超时/个）；日志在 [`tests/`](../review/w8/INT2/tests/)，汇总在 [`tests/summary.txt`](../review/w8/INT2/tests/summary.txt)。
- 结果：**30/30 全绿（rc=0）**。
- 过程备注：首次全跑为 29/30，唯一失败 `test-title-page` 报 `404 /assets/voice/bgm/bgm-5.mp3`；原因是 W8-D3/D5 删除的旧 8 首 BGM 与 H1–H4 的 `src/bgm.js` 回旧冲突。按「audio 以 H1–H4 为准」恢复 H4only 的 11 个音频（`27c9b0c`）并重建后，`test-title-page` rc=0，全量复跑 **30/30**。

```text
test-a22f rc=0
test-actions rc=0
test-alchemy-feel rc=0
test-alchemy rc=0
test-annual-cards rc=0
test-breaking-cine rc=0
test-breaking rc=0
test-codex rc=0
test-duel rc=0
test-economy rc=0
test-endings rc=0
test-entry-guides rc=0
test-fate-flip rc=0
test-fates rc=0
test-first-card rc=0
test-first-hour rc=0
test-goals rc=0
test-heartdemon rc=0
test-ledger rc=0
test-probe-html rc=0
test-risk rc=0
test-save rc=0
test-shijing rc=0
test-sw-nav rc=0
test-title-page rc=0
test-w7-b5 rc=0
test-w7-j00 rc=0
test-way-fallback rc=0
test-yujian-duel rc=0
test-yujian rc=0
```

## 5. 最终树与 `deliver/R21-H4only` 的重叠文件比对

**状态：已叠 H4only 终版（`ec7f832`；此前已叠 `3cc6a81`）**

- 合并前 `git ls-remote` 核对：`origin/deliver/R21-H4only` tip = `ec7f8323c3658bc723475c755b95d795d4ad128e`。
- 终版合入：git merge 提交 = `946e68410b606909ad0d9ddf27ef93a9628d9641`（干净）；随后 `27c9b0c` 恢复 H4only 音频资源、`5709c56` 清理误提交的 6 个构建根产物。
- 受保护文件逐字节比对（`git diff --quiet origin/deliver/R21-H4only HEAD -- <paths>` 全为 0，`git diff --stat` 输出为空；证据见 [`protected-overlap.txt`](../review/w8/INT2/protected-overlap.txt)）：

| 文件 | 最终树 blob SHA | 与 H4only@ec7f832 逐字节一致 |
|---|---|---|
| `src/scenes.js` | `1505871f814a72c43f96ff59bb4548b137ea084b` | YES |
| `scenes.html` | `419d4084ef28c4df4baeaca273a79b1754b9740f` | YES |
| `src/bgm.js` | `2fd00fdf81ec918bd6c462c007b4192077bfa538` | YES |
| `src/audio.js` | `3d8358854d1ed9fbe5f28b2c85f68c8bb4594746` | YES |
| `src/title-theme.js` | `c21bb2085850f4dbc316c3ba72ef96311145f28e` | YES |
| `index.html` | `30b6047403b9c3deb53ad830383dc20adc5a502e` | YES |
| `public/assets/fonts/*` | 6 个新增文件（3 个 woff2 + 3 个 OFL 许可） | YES |
| 音频资源（`voice/bgm/*`、`intro-a/b-full.mp3`、`tiyuan-01.mp3`） | 与 H4only 相同 | YES |

- `git diff --stat origin/deliver/R21-H4only HEAD -- src/scenes.js scenes.html src/bgm.js src/audio.js src/title-theme.js index.html public/assets/fonts`：**空输出（0 差异）**；音频资源比对同样为空。
- 两个树的总体 `git diff --stat origin/deliver/R21-H4only HEAD`：**270 files changed, 47643 insertions(+), 9914 deletions(-)**（报告回填前统计；最终完整输出见 [`diff-vs-H4only.stat`](../review/w8/INT2/diff-vs-H4only.stat) 与 §7），这是预期的「W8 主体（文档/物料/证据/版本等）+ H4only 的 H1–H4 文件」差异。
- 由 H1–H4 覆盖/合并的文件清单（相对 main 的 H4only 交集）：受保护整文件 `index.html`、`src/scenes.js`、`src/bgm.js`、`src/audio.js`、`src/title-theme.js`、`scenes.html`、`public/assets/fonts/*` 与 11 个音频资源；以及 `src/main.js`（H3 入口流程 + H4 字体说明，与 W8-A2 制作名单合并保留）、`src/pano.js`、`src/prologue.js`、`scripts/pack.mjs`、`scripts/publish.sh`、`scripts/release-check.mjs`（66 项门禁）、`yujian.html`、`panorama.html`。未引入 J/petal3d 入口或改动（见 [`scope-check.log`](../review/w8/INT2/scope-check.log)）。
- 说明：按「受保护文件与 H4only 逐字节一致」要求，W8 对 `scenes.html`（B7 终章致谢卡样式）、`src/scenes.js`（B7 逻辑等）、`index.html`（B5 标题公告条 / A2 noscript）的改动被 H4only 整文件覆盖；W8-D3/D5 删除的 11 个音频也被 H4only 覆盖恢复。这是本卡「H1–H4 胜出」规则的直接结果，其余 W8 主体交付（报告、证据、文档、物料、A2 的 `src/main.js` 制作名单等）均保留。

## 6. 推送回执

- 推送目标：`origin deliver/W8-INT2`（非 force）
- 叠 H4only 终版 `ec7f832` 后的报告提交：`7fe747d65cff8a7478ebb1048f703e1513295817`；`git ls-remote --heads origin refs/heads/deliver/W8-INT2` 返回同一 SHA（回执回填后的跟进提交将在此基础上 fast-forward）。
- 合并前/推送后核对 `origin/deliver/R21-H4only` tip 为 `ec7f8323c3658bc723475c755b95d795d4ad128e`（`ls-remote` 时间 2026-12-20T04:39:40Z）；`main` 仍 `0484be026326c7b404e10212865b026d8585c7db`、`lingxu/integration` 仍 `e2de4f8090b1b3f441562fe4d7a863bc219b97c3`。
- 本次相关提交链：`946e684`（merge ec7f832）→ `27c9b0c`（恢复 H4only 音频）→ `5709c56`（清构建根产物）→ `7fe747d`（报告与证据）。
- 未推送 `main`、未推送 `lingxu/integration`、未 force。
- 推送前已清 `credential.helper`；仅用进程环境变量 + 临时 `GIT_ASKPASS`（Username=`x-access-token`、Password=token），脚本已删除；token 未落盘、未进 remote URL / commit message / 报告 / 日志。
- 推送回执证据：[`push-receipt.txt`](../review/w8/INT2/push-receipt.txt)。

## 7. 附：`git diff --stat origin/deliver/R21-H4only HEAD` 全文

> 包含本报告自身；受保护文件与音频资源已不在差异列表内（逐字节一致）。完整证据亦见 [`diff-vs-H4only.stat`](../review/w8/INT2/diff-vs-H4only.stat)。

```text
 CHANGELOG.md                                       |    70 +
 README.md                                          |    13 +-
 THIRD_PARTY_LICENSES.txt                           |    92 +-
 app-version.json                                   |     4 +-
 assets/CREDITS.md                                  |    11 +
 .../__pycache__/validate_materials.cpython-313.pyc |   Bin 0 -> 17227 bytes
 deliver/W8-B-MIX/build_store_assets.py             |   280 +
 deliver/W8-B-MIX/build_trailer.py                  |   543 +
 deliver/W8-B-MIX/finalize_materials.py             |   249 +
 deliver/W8-B-MIX/source-manifest.json              |   203 +
 deliver/W8-B-MIX/validate_materials.py             |   290 +
 docs/handoff/PressKit.md                           |   114 +
 docs/handoff/REPORT_W8-A1.md                       |    98 +
 docs/handoff/REPORT_W8-A2.md                       |   111 +
 docs/handoff/REPORT_W8-A3.md                       |    71 +
 docs/handoff/REPORT_W8-A4.md                       |   129 +
 docs/handoff/REPORT_W8-A5.md                       |    77 +
 docs/handoff/REPORT_W8-A7.md                       |   157 +
 docs/handoff/REPORT_W8-B-MIX.md                    |    61 +
 docs/handoff/REPORT_W8-B1.md                       |    68 +
 docs/handoff/REPORT_W8-B2.md                       |    97 +
 docs/handoff/REPORT_W8-B3.md                       |    75 +
 docs/handoff/REPORT_W8-B4.md                       |   117 +
 docs/handoff/REPORT_W8-B5.md                       |    83 +
 docs/handoff/REPORT_W8-B6.md                       |   102 +
 docs/handoff/REPORT_W8-B7.md                       |    76 +
 docs/handoff/REPORT_W8-C1.md                       |    89 +
 docs/handoff/REPORT_W8-C2.md                       |    71 +
 docs/handoff/REPORT_W8-C3.md                       |   147 +
 docs/handoff/REPORT_W8-C4.md                       |    80 +
 docs/handoff/REPORT_W8-D1.md                       |   138 +
 docs/handoff/REPORT_W8-D2.md                       |   101 +
 docs/handoff/REPORT_W8-D3.md                       |   155 +
 docs/handoff/REPORT_W8-D4.md                       |   124 +
 docs/handoff/REPORT_W8-D5.md                       |   156 +
 docs/handoff/REPORT_W8-D6.md                       |   141 +
 docs/handoff/REPORT_W8-E1.md                       |   153 +
 docs/handoff/REPORT_W8-E2.md                       |    84 +
 docs/handoff/REPORT_W8-E4.md                       |    82 +
 docs/handoff/REPORT_W8-INT2.md                     |   427 +
 docs/handoff/rehearsal/W8-A7/01-probe-rc2.log      |    15 +
 docs/handoff/rehearsal/W8-A7/02-snapshot-rc2.log   |     8 +
 .../handoff/rehearsal/W8-A7/03-dryrun-to-0.3.1.log |    26 +
 .../rehearsal/W8-A7/04-dryrun-to-1.0-rc2.log       |     8 +
 .../rehearsal/W8-A7/05-dryrun-doc-hash-2d5c76b.log |     6 +
 .../rehearsal/W8-A7/06-local-bare-rehearsal.log    |    76 +
 .../handoff/rehearsal/W8-A7/07-ls-remote-after.log |     4 +
 docs/handoff/rehearsal/W8-D4/k20r-recheck.log      |    53 +
 .../rehearsal/W8-D4/legal-config-runtime-check.log |    14 +
 .../rehearsal/W8-D4/legal-placeholder-check.log    |    36 +
 docs/handoff/rehearsal/W8-E1/check-chain.log       |    14 +
 docs/handoff/rehearsal/W8-E1/metrics-gate.log      |    25 +
 .../W8-E1/online-forbidden-audio-cachebust.log     |    14 +
 .../W8-E1/online-forbidden-audio-probe.log         |    12 +
 .../rehearsal/W8-E1/online-probe-and-tree.log      |    18 +
 docs/handoff/rehearsal/W8-E1/test-endings.log      |   122 +
 docs/handoff/rehearsal/W8-E1/test-fates.log        |   114 +
 docs/handoff/rehearsal/W8-E1/test-first-hour.log   |   137 +
 docs/handoff/rehearsal/W8-E1/test-ledger.log       |   247 +
 docs/handoff/rehearsal/W8-E1/test-save.log         |    17 +
 docs/handoff/rehearsal/W8-E1/validate-content.log  |   102 +
 docs/packaging/A-21-rights-ledger.md               |    27 +-
 docs/packaging/AI-ART-LEDGER-v3.md                 |   299 +
 docs/packaging/CREDITS.md                          |    51 +
 docs/packaging/FAQ.md                              |   212 +
 docs/packaging/K-20R-user-checklist.md             |     2 +
 docs/packaging/K-26-achievements.md                |   211 +-
 docs/packaging/K-26-cloud-save.md                  |    67 +
 docs/packaging/L-02-rights-ledger.json             | 35747 ++++++++++++++-----
 docs/packaging/L-02-rights-ledger.md               |     3 +-
 docs/packaging/LAUNCH-SOCIAL-PLAN.md               |   231 +
 docs/packaging/LEGAL-USER-FILL-1.0.md              |   188 +
 docs/packaging/P-01-product-truth.md               |    30 +-
 docs/packaging/P-02-steam-page.md                  |    18 +-
 docs/packaging/P-05-market-pricing.md              |     8 +-
 docs/packaging/P-06-audio-voice.md                 |     2 +
 docs/packaging/P-07-social-devlog.md               |     2 +-
 docs/packaging/P-08-press-kit.md                   |    10 +-
 docs/packaging/P-10-community.md                   |     4 +-
 docs/packaging/P-11-store-copy.md                  |    12 +-
 docs/packaging/P-15-consistency.md                 |     2 +-
 docs/packaging/P-16-press-kit.md                   |    18 +-
 docs/packaging/P-18-demo-and-changelog.md          |    26 +-
 docs/packaging/P-19-community-execution.md         |    16 +-
 docs/packaging/P-20-store-assets-v1.md             |    22 +-
 docs/packaging/P-21-playtest-kit.md                |   586 +-
 docs/packaging/P-21-w5-playtest-host-kit.md        |     4 +-
 docs/packaging/P-22-store-final.md                 |     6 +-
 docs/packaging/P-23-trailer-final.md               |     4 +-
 docs/packaging/P-25-press-kit.md                   |    24 +-
 docs/packaging/P-26-community-devlog.md            |    16 +-
 docs/packaging/P-27-store-page-design.md           |    18 +-
 docs/packaging/P-28-audio-plan.md                  |     2 +
 docs/packaging/P-29-launch-checklist.md            |     2 +-
 docs/packaging/P-30-one-pager.md                   |     4 +-
 docs/packaging/P-30-store-assets.md                |    14 +-
 docs/packaging/P-30-store-copy.md                  |     8 +-
 docs/packaging/RELEASE-CHECKLIST-1.0.md            |   176 +
 docs/packaging/RELEASE-DAY-CHECKLIST.md            |     6 +-
 docs/packaging/RELEASE-DAY-QUICK-CARD.md           |   139 +-
 docs/packaging/RELEASE-NOTES-1.0.0.md              |    45 +
 docs/packaging/ROADMAP-1.1.md                      |   106 +
 docs/packaging/STEAM-AI-DISCLOSURE.md              |   125 +
 docs/packaging/W6-13-trailer-kit.md                |     8 +-
 docs/packaging/W8-D3-asset-manifest.csv            |  1644 +
 docs/packaging/playtest-kit-1.0/01-host-script.md  |   152 +
 .../packaging/playtest-kit-1.0/02-observe-sheet.md |   105 +
 .../playtest-kit-1.0/03-feedback-survey.md         |   129 +
 .../playtest-kit-1.0/04-consent-privacy.md         |   152 +
 .../playtest-kit-1.0/05-summary-template.md        |   188 +
 docs/packaging/playtest-kit-1.0/PACKING-GUIDE.md   |    92 +
 .../playtest-kit-1.0/summary-template.csv          |     6 +
 docs/packaging/playtest/PLAYER-HANDOUT.md          |    40 +
 docs/packaging/playtest/POST-PLAYTEST-FIX-PLAN.md  |   287 +
 .../2026-12-19-1.0.0-rc2-live.json                 |   170 +
 .../release-snapshots/ROLLBACK-TARGETS-1.0.0.json  |    46 +
 .../release-snapshots/ROLLBACK-TARGETS-1.0.0.md    |    33 +
 .../store-assets/tools/check-store-assets.mjs      |     8 +-
 docs/review/w7/CLEAN/SCOPE_TABLE.md                |    36 +
 docs/review/w8/A1/probe.json                       |     7 +
 docs/review/w8/A1/probe.mjs                        |    98 +
 docs/review/w8/A1/release-check.log                |    62 +
 docs/review/w8/A1/sha256.txt                       |     7 +
 docs/review/w8/A2/credits-1440-bottom.png          |   Bin 0 -> 425754 bytes
 docs/review/w8/A2/credits-1440.png                 |   Bin 0 -> 397392 bytes
 docs/review/w8/A2/credits-390-bottom.png           |   Bin 0 -> 106112 bytes
 docs/review/w8/A2/credits-390.png                  |   Bin 0 -> 96033 bytes
 docs/review/w8/A2/links.txt                        |    10 +
 docs/review/w8/A2/probe.json                       |   208 +
 docs/review/w8/A2/probe.mjs                        |   206 +
 docs/review/w8/A3/test-save.log                    |    31 +
 docs/review/w8/B-MIX/build-trailer.log             |    23 +
 docs/review/w8/B-MIX/finalize.log                  |     4 +
 docs/review/w8/B-MIX/frames/16x9-1.6s.jpg          |   Bin 0 -> 112458 bytes
 docs/review/w8/B-MIX/frames/16x9-22.0s.jpg         |   Bin 0 -> 150130 bytes
 docs/review/w8/B-MIX/frames/16x9-48.0s.jpg         |   Bin 0 -> 65473 bytes
 docs/review/w8/B-MIX/frames/9x16-1.4s.jpg          |   Bin 0 -> 68890 bytes
 docs/review/w8/B-MIX/frames/9x16-28.0s.jpg         |   Bin 0 -> 56185 bytes
 docs/review/w8/B-MIX/frames/9x16-29.0s.jpg         |   Bin 0 -> 78128 bytes
 docs/review/w8/B-MIX/landing-1440.png              |   Bin 0 -> 4761068 bytes
 docs/review/w8/B-MIX/landing-390.png               |   Bin 0 -> 2174404 bytes
 docs/review/w8/B-MIX/trailer-av-check.txt          |    36 +
 docs/review/w8/B-MIX/validation-run.log            |    19 +
 docs/review/w8/B-MIX/validation.json               |   149 +
 docs/review/w8/B5/probe.json                       |   206 +
 docs/review/w8/B5/probe.mjs                        |   195 +
 docs/review/w8/B5/title-notice-1440.png            |   Bin 0 -> 1509058 bytes
 docs/review/w8/B5/title-notice-390.png             |   Bin 0 -> 387386 bytes
 docs/review/w8/B7/ending-thanks-1440.png           |   Bin 0 -> 522992 bytes
 docs/review/w8/B7/ending-thanks-390.png            |   Bin 0 -> 196679 bytes
 docs/review/w8/B7/probe.json                       |   122 +
 docs/review/w8/B7/probe.mjs                        |   195 +
 docs/review/w8/D3/localize-check.json              |   150 +
 docs/review/w8/D3/verify-rights-ledger.json        |   331 +
 docs/review/w8/D5/audio-status.json                |   444 +
 docs/review/w8/D5/verify-rights-ledger.json        |  1261 +
 docs/review/w8/INT2/build-all-status.txt           |     6 +
 docs/review/w8/INT2/build-all-tail.log             |   125 +
 docs/review/w8/INT2/diff-vs-H4only.stat            |   279 +
 docs/review/w8/INT2/ls-remote.txt                  |    36 +
 docs/review/w8/INT2/merge-order.tsv                |    26 +
 docs/review/w8/INT2/node-check.log                 |     2 +
 docs/review/w8/INT2/protected-files.txt            |     8 +
 docs/review/w8/INT2/protected-overlap.txt          |    10 +
 docs/review/w8/INT2/push-receipt.txt               |     5 +
 docs/review/w8/INT2/release-check.log              |    68 +
 docs/review/w8/INT2/scope-check.log                |    16 +
 docs/review/w8/INT2/validate-content.log           |   102 +
 docs/review/w8/playtest/README.md                  |    71 +
 docs/review/w8/playtest/demo-report.md             |    73 +
 docs/review/w8/playtest/demo.csv                   |     7 +
 docs/review/w8/playtest/summary-template.csv       |     6 +
 docs/review/w8/qa/MATRIX.md                        |    76 +
 docs/review/w8/qa/logs/qa-probe.log                |    99 +
 docs/review/w8/qa/logs/test-codex.log              |    96 +
 docs/review/w8/qa/logs/test-endings.log            |   122 +
 docs/review/w8/qa/logs/test-fates.log              |   114 +
 docs/review/w8/qa/logs/test-first-card.json        |    56 +
 docs/review/w8/qa/logs/test-first-card.log         |    16 +
 docs/review/w8/qa/logs/test-first-hour.log         |   137 +
 docs/review/w8/qa/logs/test-ledger.log             |   247 +
 docs/review/w8/qa/logs/test-save.log               |    31 +
 docs/review/w8/qa/logs/test-shijing.log            |   143 +
 docs/review/w8/qa/logs/test-title-page.log         |   217 +
 docs/review/w8/qa/logs/test-w7-b5.json             |   133 +
 docs/review/w8/qa/logs/test-w7-b5.log              |    27 +
 docs/review/w8/qa/logs/test-yujian.log             |    49 +
 docs/review/w8/qa/qa-probe.json                    |   762 +
 docs/review/w8/qa/qa-probe.mjs                     |   287 +
 docs/store/capsule/capsule-manifest.json           |    27 +
 docs/store/capsule/capsule_header_460x215.png      |   Bin 0 -> 160816 bytes
 docs/store/capsule/capsule_hero_1920x620.png       |   Bin 0 -> 1512732 bytes
 docs/store/capsule/capsule_main_616x353.png        |   Bin 0 -> 327941 bytes
 docs/store/copy/01-bilibili-article.md             |    75 +
 docs/store/copy/02-social-short-posts.md           |    59 +
 docs/store/copy/03-group-message.md                |    39 +
 docs/store/copy/04-steam-news.md                   |    67 +
 docs/store/copy/05-english-short.md                |    64 +
 docs/store/copy/README.md                          |    67 +
 docs/store/img/h5mix-m01-first-card-390x844.png    |   Bin 0 -> 280588 bytes
 docs/store/img/h5mix-m02-gate-390x844.png          |   Bin 0 -> 383623 bytes
 docs/store/img/h5mix-manifest.json                 |   236 +
 docs/store/img/h5mix-s01-first-card-1920x1080.png  |   Bin 0 -> 1895722 bytes
 docs/store/img/h5mix-s02-map-1920x1080.png         |   Bin 0 -> 2961736 bytes
 docs/store/img/h5mix-s03-gate-1920x1080.png        |   Bin 0 -> 2623289 bytes
 docs/store/img/h5mix-s04-library-1920x1080.png     |   Bin 0 -> 3069372 bytes
 docs/store/img/h5mix-s05-sword-1920x1080.png       |   Bin 0 -> 2636554 bytes
 .../img/h5mix-s06-trib-question-1920x1080.png      |   Bin 0 -> 1329616 bytes
 docs/store/img/h5mix-s07-trib-after-1920x1080.png  |   Bin 0 -> 1310397 bytes
 docs/store/img/h5mix-s08-ending-1920x1080.png      |   Bin 0 -> 1863121 bytes
 docs/store/img/keyart-title-16x9.jpg               |   Bin 398345 -> 381954 bytes
 docs/store/img/keyart-title-16x9.webp              |   Bin 148592 -> 251894 bytes
 docs/store/img/w7f2-s02-map-1920x1080.png          |   Bin 2132583 -> 0 bytes
 docs/store/img/w7f2-s03-event-1920x1080.png        |   Bin 1307011 -> 0 bytes
 docs/store/img/w7f2-s03-event-390x844.png          |   Bin 195507 -> 0 bytes
 docs/store/img/w7f2-s04-ledger-1920x1080.png       |   Bin 1175434 -> 0 bytes
 docs/store/img/w7f2-s05-echo-1920x1080.png         |   Bin 1458419 -> 0 bytes
 docs/store/img/w7f2-s06-fate-1920x1080.png         |   Bin 1282550 -> 0 bytes
 docs/store/img/w7f2-s07-duel-1920x1080.png         |   Bin 747646 -> 0 bytes
 docs/store/img/w7f2-s08-craft-1920x1080.png        |   Bin 957652 -> 0 bytes
 docs/store/img/w7f2-s14-trib-1920x1080.png         |   Bin 1245993 -> 0 bytes
 docs/store/img/w7f2-s14-trib-390x844.png           |   Bin 212353 -> 0 bytes
 docs/store/landing.html                            |   185 +-
 docs/store/media/landing-loop-1080p.mp4            |   Bin 0 -> 4325510 bytes
 docs/store/privacy.html                            |    84 +
 docs/store/terms.html                              |    88 +
 docs/store/trailer/README.md                       |    70 +
 docs/store/trailer/SHOTLIST-16x9.csv               |    14 +
 docs/store/trailer/SHOTLIST-16x9.md                |    23 +
 docs/store/trailer/SHOTLIST-9x16.csv               |    11 +
 docs/store/trailer/SHOTLIST-9x16.md                |    20 +
 docs/store/trailer/cover-16x9.jpg                  |   Bin 0 -> 384539 bytes
 docs/store/trailer/cover-9x16.jpg                  |   Bin 0 -> 209070 bytes
 .../trailer/lingxu-1.0-trailer-16x9-1080p.mp4      |   Bin 0 -> 13835466 bytes
 docs/store/trailer/lingxu-1.0-trailer-9x16-30s.mp4 |   Bin 0 -> 4805424 bytes
 docs/store/trailer/sha256sums.txt                  |     9 +
 package-lock.json                                  |     4 +-
 package.json                                       |     2 +-
 press-kit/README.md                                |    48 +
 press-kit/factsheet/factsheet-zh.md                |   105 +
 press-kit/keyart/lingxu-keyart-16x9-1920x1080.jpg  |   Bin 0 -> 381954 bytes
 press-kit/keyart/lingxu-keyart-16x9-1920x1080.webp |   Bin 0 -> 251894 bytes
 press-kit/keyart/lingxu-keyart-1x1-1080x1080.jpg   |   Bin 0 -> 182875 bytes
 press-kit/keyart/lingxu-keyart-1x1-1080x1080.webp  |   Bin 0 -> 119362 bytes
 press-kit/legal/ai-disclosure-en.txt               |     1 +
 press-kit/legal/ai-disclosure-zh.txt               |     7 +
 press-kit/legal/rights-notes.md                    |    13 +
 press-kit/lingxu-press-kit-1.0.0.zip               |   Bin 0 -> 19425540 bytes
 press-kit/logo/lingxu-icon-184x184.png             |   Bin 0 -> 5172 bytes
 press-kit/logo/lingxu-logo-1024x576.png            |   Bin 0 -> 33691 bytes
 press-kit/logo/lingxu-logo-1280x720.png            |   Bin 0 -> 18723 bytes
 press-kit/manifest.json                            |   127 +
 .../lingxu-screenshot-01-title-1920x1080.png       |   Bin 0 -> 2535175 bytes
 .../lingxu-screenshot-02-intro-pano-1920x1080.png  |   Bin 0 -> 1961930 bytes
 .../lingxu-screenshot-03-first-card-1920x1080.png  |   Bin 0 -> 1895722 bytes
 .../lingxu-screenshot-04-map-1920x1080.png         |   Bin 0 -> 2961736 bytes
 .../lingxu-screenshot-05-gate-1920x1080.png        |   Bin 0 -> 2623289 bytes
 .../lingxu-screenshot-06-alchemy-1920x1080.png     |   Bin 0 -> 2870601 bytes
 .../lingxu-screenshot-07-tribulation-1920x1080.png |   Bin 0 -> 1329616 bytes
 .../lingxu-screenshot-08-ending-1920x1080.png      |   Bin 0 -> 1863121 bytes
 press-kit/trailer/README.md                        |    10 +
 .../trailer/lingxu-trailer-cover-1920x1080.jpg     |   Bin 0 -> 384539 bytes
 scripts/audit-localize.mjs                         |    48 +
 scripts/metrics-content.mjs                        |   141 +-
 scripts/release-check.mjs                          |     4 +-
 scripts/summarize-playtest.mjs                     |   435 +
 scripts/test-save.mjs                              |   254 +-
 scripts/verify-ai-art-ledger.mjs                   |   165 +
 src/main.js                                        |    32 +-
 src/style.css                                      |    11 +-
 270 files changed, 47643 insertions(+), 9914 deletions(-)
```
