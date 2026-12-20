# 结论：部分 PASS（W8 A/B/C/D/E 主体已整成 `deliver/W8-INT2`；`node --check` / `validate-content` / `release-check` 全绿；**待叠 H4only**）

## 0. 范围与基线

- 仓库：`https://github.com/Hangee-AI/xiuxian-assist.git`
- 基线：`origin/main` = `0484be026326c7b404e10212865b026d8585c7db`（`main` 最新；`d5fd84d` 已核对为其祖先）
- 集成分支：`deliver/W8-INT2`（从 `origin/main` 拉出；未 force、未推 `main`、未推 `lingxu/integration`）
- 合并范围：`git ls-remote` 列出的全部 `deliver/W8-*` 中，排除全部 `W8-J*`、排除旧集成分支 `W8-INT`，纳入 A/B/C/D/E 共 **24 条**分支；旧 `B1/B2/B3` 被 `W8-B-MIX` 取代，未重复合入。
- 版本号：集成过程未手工改版本号；当前 `package.json` / `app-version.json` / `lock` 的 `1.0.0` 全部由 `deliver/W8-A1` 分支提交 `3a982a7` 带入（如需维持 rc.2 口径，属 lead 裁决项）。

## 1. 分支清点（ls-remote 证据）

证据：[`docs/review/w8/INT2/ls-remote.txt`](../review/w8/INT2/ls-remote.txt)

### 1.1 已纳入（24 条）

`W8-A1`、`W8-A2`、`W8-A3`、`W8-A4`、`W8-A5`、`W8-A7`、
`W8-B-MIX`（取代 B1/B2/B3）、`W8-B4`、`W8-B5`、`W8-B6`、`W8-B7`、
`W8-C1`、`W8-C2`、`W8-C3`、`W8-C4`、
`W8-D1`、`W8-D2`、`W8-D3`、`W8-D4`、`W8-D5`、`W8-D6`、
`W8-E1`、`W8-E2`、`W8-E4`。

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

合计：24 条纳入；冲突 3 条（D6、B-MIX、C1），均按内容语义解决；其余 21 条干净合入。

## 3. 冲突裁决摘要

1. **D6 × A4 · `docs/store/landing.html`（5 个冲突块）**
   - 数字/stat/FAQ 时长/结局覆盖：保留 A4 的 `R-19-01 FINAL` 口径与默认 seed 40 世 10/12 披露；并入 D6 的「开篇 68 覆盖 97.1%」「事件卡（含 W7 新增事件）」等表述与在线版本号写法。
2. **B-MIX × A4/D6 · `docs/store/landing.html`（10+ 冲突块）**
   - B-MIX 是 B1/B2/B3 的新版物料：采用其新截图说明、预告片位、统计卡、隐私/协议链接、待用户定声明与首屏循环更新；同时保留 A4 的 `FINAL` 标签、纯读 75–80 分钟对外口径与默认 seed 10/12 披露。
3. **C1 × A4 · `docs/packaging/P-21-playtest-kit.md`（2 个冲突块）**
   - 采用 C1 的 1.0.0 五人试玩执行包骨架与新执行步骤；保留 A4 的 R-19-01 FINAL 数字口径（含默认 seed 10/12）与 0/5、AI 披露等红线。
4. **四类受保护文件（scenes / bgm / audio / title）**
   - 本轮 W8 A/B/C/D/E 合入过程中**未发生**这四类文件的冲突。
   - 当前最终树相对 `main` 仅 `index.html`、`scenes.html`、`src/scenes.js`、`src/main.js`、`scripts/release-check.mjs` 有改动；`src/bgm.js`、`src/audio.js`、`src/title-theme.js`、字体资源保持与 `main` 一致。
   - H1–H4 待叠状态见 §5。

## 4. 验收结果

### 4.1 `node --check`

- 范围：`origin/main..HEAD` 变更的 JS/MJS（排除 `deliver/` 素材脚本产物）。
- 结果：**OK=14 / FAIL=0**（记录见 [`node-check.log`](../review/w8/INT2/node-check.log)）。

### 4.2 `validate-content`

- 命令：`node scripts/validate-content.mjs`
- 结果：**exit 0；ERROR 0 · WARN 2；全绿**（记录见 [`validate-content.log`](../review/w8/INT2/validate-content.log)）。

### 4.3 `release:check`

- 环境说明：clone 初始无 `node_modules` / `dist`；先 `npm ci --ignore-scripts`，再 `npm run build:all`（exit 0），再 `node scripts/release-check.mjs`。
- 结果：**exit 0；60 PASS / 0 FAIL；全部通过**（记录见 [`release-check.log`](../review/w8/INT2/release-check.log)；构建尾日志见 [`build-all-tail.log`](../review/w8/INT2/build-all-tail.log)）。
- 构建日志中的 `missing asset` 提示（如已按 D3/D5 下线的 `voice/bgm/bgm-1..4.mp3`、未随仓库克隆的 glb）不导致门禁失败；未伪造产物。
- **petal3d 口径**：当前最终树的 `scripts/release-check.mjs` 中**不存在 petal3d 相关断言**（仅 `package.json` 保留基线原有 `build:petal3d` 脚本）；最终树未引入 `petal3d.html`，也未改 `src/petal3d/*`（`git diff origin/main..HEAD` 中无 petal3d 变更）。未硬改任何检查脚本。若后续叠 H4only 时带入 petal3d 发布链断言，将按 rc.3 是否含 petal3d 单独说明，不硬改。

## 5. 最终树与 `deliver/R21-H4only` 的重叠文件比对

**状态：待叠 H4only（未完成）**

- 收尾查远端（截至 2026-12-20T03:50:35Z）：`deliver/R21-H4only` **尚未推送 / 不存在**（见 [`ls-remote.txt`](../review/w8/INT2/ls-remote.txt)、[`scope-check.log`](../review/w8/INT2/scope-check.log)、[`push-receipt.txt`](../review/w8/INT2/push-receipt.txt)；远端当时只有 `deliver/R21-H1`～`deliver/R21-H5`）。
- 因此**尚无法**对 `deliver/R21-H4only` 做逐字节重叠比对；本报告不声称「最终树 = W8 主体 + H1–H4」已完成。
- 当前最终树中四类受保护文件的状态（SHA-1 与变更对照见 [`protected-files.txt`](../review/w8/INT2/protected-files.txt)）：

| 文件 | 当前树 blob SHA | 相对 main | H1–H4 覆盖预期 |
|---|---|---|---|
| `src/scenes.js` | `e5467db220305a6013102e9427031ced724b9ba2` | 被 W8 链改动 | H1 覆盖 |
| `scenes.html` | `65a69d0d085bfd608deb4fbf18d5998a2658c378` | 被 W8 链改动 | 待 H4only 比对（H1–H4 胜出） |
| `src/bgm.js` | `5c5aa5d373b680693bb0521b94753276dd09849a` | 未改 | H4 覆盖 |
| `src/audio.js` | `431c9dc4de0dfb0f6ce61ee50db7a96a1b582564` | 未改 | H4 覆盖 |
| `src/title-theme.js` | `cad58a3b8d92da99958a1227b98d6b77af45a95d` | 未改 | H4 覆盖 |
| `index.html` | `3c95ec428ad18cb0faab834cf20818da9fb681f2` | 被 W8 链改动 | H2/H3 覆盖标题段与字体引用；W8 非标题改动需保留 |
| `public/assets/fonts/*` | 主分支基线无新增字体 | 未改 | H2/H3/H4 新增 OFL 子集（6 个文件） |

- 后续动作（待 lead / H4only 卡推送后由本卡收尾）：`git fetch origin deliver/R21-H4only` → 在 `deliver/W8-INT2` 上再 `git merge --no-ff origin/deliver/R21-H4only`，冲突处严格按「H1–H4 胜出」解决四类文件，再重跑三项门禁并逐字节比对四类文件。

## 6. 推送回执

- 推送目标：`origin deliver/W8-INT2`（新分支，非 force）
- 已推送报告提交：`2cfa87a2f58a2fa360d150937d9c6431ec14f944`；`git ls-remote --heads origin refs/heads/deliver/W8-INT2` 返回同一 SHA（回执回填后的跟进提交将在此基础上 fast-forward）。
- 未推送 `main`、未推送 `lingxu/integration`、未 force。
- 推送前已清 `credential.helper`；仅用进程环境变量 + 临时 `GIT_ASKPASS`（Username=`x-access-token`、Password=token），脚本已删除；token 未落盘、未进 remote URL / commit message / 报告 / 日志。
- 推送回执证据：[`push-receipt.txt`](../review/w8/INT2/push-receipt.txt)。
