# REPORT_INT11 · 灵墟集成分支 LX-INT11（H-07 素材合流 + 许可回源核验 + 可玩包重打）

- 日期：2026-12-17
- 集成分支：`lingxu/integration`
- 起点（基线）：`024baaf`（LX-INT10，已在远端）
- 输入：`deliver/H-07` @ `78bc939`（`f50fb4e` 素材入库 + `78bc939` 报告），bundle sha256 `33a3cdacb405bb56d8da35dd55b9099369c913a010ef67d8b976b345d41a4417`
- 合流提交：`1d6dc32`（Merge deliver/H-07 into lingxu/integration）
- 许可复核处置提交：`ed6911b`（**移除授权口径存疑的 4 首 BGM** + 台账/署名/核验文档）
- 结论摘要：**许可证逐个回源核实完成；4 首 BGM 因 Purple Planet 自站条款与 FMA 标注冲突，已从包内移除（仅留台账）；字体 / 4 张贴图 / 1 条开箱音效核验通过并保留。** H-07 合流 0 冲突；12 项门禁 + `test-economy` 全 exit 0；四步构建全 exit 0、`release-check` **33/33 PASS**；dist **166 文件 / 65,935,568 B**（较 LX-INT10 +7 文件 / +1,915,524 B，因移除 1,843,090 B BGM，未达原预期 +3.76 MB）；40 世 economy .out/.tsv 与 pace 与 LX-INT10 **逐字节一致**；16 页探针、断网 SW 核心指标与 LX-INT10 一致；干净 clone 复跑全通过且 dist 逐文件 sha256 一致；已重打 `/workspace/lingxu-playable.zip`（43,806,554 B，167 文件 = 166 运行文件 + `START.md`）。

---

## 1. 许可证回源核验（第一步，能不能卖的前提）

完整记录见 `docs/art/LICENSE_VERIFY.md`（同步于交付目录 `LICENSE_VERIFY.md`）。

### 1.1 BGM（4 首）— **不通过，已移除出包，仅留台账**

- FMA 四个曲目页（`curl` 抓取，HTTP 200，44,990–45,224 B）页面原文均写：
  `Geoff Harvey - Purple Planet Music ... is licensed under a Attribution 4.0 International License.`，许可链接 `https://creativecommons.org/licenses/by/4.0`。
- 但权利人 **Purple Planet Music 自站条款** 与之冲突：
  - `https://www.purple-planet.com/licences`：`Standard $8` / `This is needed for the following: -To use our music to your game or app that you sell via any medium.`
  - `https://www.purple-planet.com/using-our-music`：免费使用范围包含 `-A game whose distribution is limited to 5,000 or fewer digital copies.`（超限或售卖需授权）
- 判定：**是否可商用无法直接确认；售卖游戏的商用需购买 Standard $8 授权**。按「宁可没音乐，不能带着说不清的授权上架」执行：
  - 删除/不纳入 `public/assets/voice/bgm/bgm-1..4.mp3`（4 个 mp3，共 1,843,090 B）；
  - `src/bgm.js` 恢复 `024baaf` 基线（`TRACKS=bgm-1..6`，文件缺失走既有合成古琴回退，功能不受影响）；
  - `assets/CREDITS.md` 删除 CC BY 4.0 BGM 署名段；
  - `docs/art/LICENSE_LEDGER_H07.md` §2 保留来源 URL / 作者 / 原 sha256 记录，并标注「LX-INT11 已移除出包，仅留记录」；
  - 仓库与可玩包内 BGM 音频文件数为 **0**。

### 1.2 字体 Noto Serif SC — **通过，保留**

- 重新下载 Google Fonts 官方仓库 `google/fonts` 上游 `ofl/notoserifsc/NotoSerifSC[wght].ttf`：25,125,512 B，sha256 `050080d9255a86808f2945bffac582b31ef32bc36411ce29563b4961670c66f9`，与 H-07 台账上游记录一致。
- 重新抓取官方 `OFL.txt`：4,350 B / 94 行，sha256 `5e0da210fb04058a8c0087985d2d456b931c2579811a49655721d3cf0c36b6d6`，与包内 `public/assets/fonts/LICENSE-NotoSerifSC.txt` 逐字节一致（`cmp` exit 0）；第 10 行 `SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007`。
- 包内子集 woff2 sha256 `6f4494c4…8761` 与 H-07 清单一致；fontTools 4.69.1 解析通过（23 表、`wght` 200–900）。
- OFL 1.1 允许商用、修改、再分发；版权行与许可全文随包。

### 1.3 贴图 4 张 — **通过，保留（CC0 1.0）**

- Poly Haven `monastery_stone_floor` / `dark_wood` / `kloofendal_48d_partly_cloudy_puresky` 页面 JSON-LD 均含 `"license":"https://creativecommons.org/publicdomain/zero/1.0/"`、`"copyrightNotice":"CC0 1.0 Universal - public domain dedication, no attribution required"`，作者与台账一致；`https://polyhaven.com/license` 原文 `You can use our assets for any purpose, including commercial work.`。
- ambientCG `Paper001` 页面原文 `All assets are released under the Creative Commons CC0 license, making them free to use without attribution - even in commercial circumstances.`；许可页 `You can copy, modify, distribute and perform the assets, even for commercial purposes, all without asking permission.`。

### 1.4 开箱音效 `chest_open.mp3` — **通过，保留（CC0 1.0）**

- OpenGameArt `open-chest-sfx` 页面：`Author: Oiboo`，`License(s): CC0` 链接 `http://creativecommons.org/publicdomain/zero/1.0/`。
- 重新下载原 WAV：445,688 B，sha256 `8dd9b56a66ee38fdf4be52ce1491032430ac3b7c4ea6bc170b0937df45827dba`，与台账一致；包内 mp3 sha256 `baa1d592…705a` 一致。

### 1.5 最终进包有效新增素材

| 素材 | 数量 / 体积 | 结论 | 是否随包 |
|---|---:|---|---|
| BGM `bgm-1..4.mp3` | 4 / 1,843,090 B | 授权口径冲突（FMA CC BY 4.0 vs Purple Planet 自站售卖游戏需授权） | **否，已移除** |
| Noto Serif SC 子集 + OFL 文本 | 2 / 1,502,314 B | OFL 1.1，官方源可核实 | 是 |
| 贴图 stone/wood/paper/cloud | 4 / 378,334 B | CC0 1.0 | 是 |
| 开箱音效 `chest_open.mp3` | 1 / 31,077 B | CC0 1.0 | 是 |
| **有效进包合计** | **7 / 1,911,725 B（1.82 MiB）** | — | — |

---

## 2. 合流结果与冲突

冲突 / 热文件详情见 `CONFLICTS11.md`（交付目录同名）。

| 输入 | 提交 | 合入方式 | 冲突 |
|---|---|---|---|
| H-07 | `78bc939`（切自 `024baaf`） | `git merge --no-ff` → `1d6dc32` | **Git 文本冲突 0** |

- 合并后按许可复核移除 4 首 BGM 并恢复 `src/bgm.js` 基线：提交 `ed6911b`。
- 最终相对基线 `git diff --stat 024baaf ed6911b` = **16 files changed, 521 insertions(+), 10 deletions(-)**；全树无冲突标记。
- `node --check`：`src/audio.js`、`src/bgm.js`、`src/fonts.js`、`src/scenes.js` 全 OK。

---

## 3. 12 项门禁（合流树 `ed6911b`，原始日志 `gates/*.log`）

| 门禁 | 退出码 | 结果摘要 |
|---|---:|---|
| `validate-content` | 0 | `ERROR 0 · WARN 2` / 全绿 |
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
| `check-chain` | 0 | `OK 剑狱账只多一行、runs 只 +1` |
| `test-economy`（附加） | 0 | `10 PASS / 0 FAIL` |

`gates/EXITS.txt` 记录 13 项退出码全 0。

---

## 4. 四步构建（全 exit 0）

环境：Node v22.23.4；仓库 `/workspace/repo`；日志 `build/*.log`。

| 步骤 | 命令 | 退出码 | 结果摘要 |
|---|---|---:|---|
| 1 | `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci` | 0 | 依赖安装成功 |
| 2 | `npx vite build` | 0 | `✓ built in 426ms`；14 modules；`assets/index-BTZe5bSe.js`（80,488 B）、`assets/index-CPny9rXW.css`、`gate-lite-CvrmtZB1.webp` |
| 3 | `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm run build:all` | 0 | 全部子页产出（含 `dist/assets/fonts` 落盘） |
| 4 | `npm run release:check` | 0 | **33 PASS / 0 FAIL** / 全部通过 |

说明：`build:all` 对缺失的 `voice/bgm/bgm-1..4.mp3` 打印 `missing asset:` 警告（与基线缺失 BGM 行为一致），不影响退出码与产物。

---

## 5. dist 体积与对比（vs LX-INT10）

清单：`dist-inventory.md` / `dist-inventory.json`；对比：`dist-compare-lxint10-vs-lxint11.json`。

| 指标 | LX-INT10 | LX-INT11 | 差异 |
|---|---:|---:|---:|
| 文件数 | 159 | **166** | **+7** |
| 总大小 | 64,020,044 B / 61.05 MiB | **65,935,568 B / 62.88 MiB** | **+1,915,524 B（+1.83 MiB）** |
| gzip 全量 | 41,825,069 B | **43,732,882 B** | +1,907,813 B |
| 图片 | 124 个 / 34,491,402 B | **128 个 / 34,869,736 B** | +4 / +378,334 B |
| 音频文件 | 0 | **1**（`assets/voice/sfx/chest_open.mp3`，31,077 B） | +1 |
| BGM 文件 | 0 | **0** | 0（4 首已移除） |

- 新增：`assets/fonts/LICENSE-NotoSerifSC.txt`（4,350）、`assets/fonts/NotoSerifSC-subset.woff2`（1,497,964）、`assets/textures/{cloud,paper,stone,wood}.jpg`（378,334）、`assets/voice/sfx/chest_open.mp3`（31,077）、新 hash `assets/index-BTZe5bSe.js`（80,488）；移除旧 hash `assets/index-CzhXYK_N.js`（79,682）。
- 变化：`abyss.js` +39、`backhill.js` +765、`pano.js` +769、`petal-2d.js` +39、`petal2d.js` +409、`scenes.js` +792、`secret-realm.js` +39、`shijing.html` +141（字体/音效接线）。
- 素材增量 1,911,725 B（字体 1,502,314 + 贴图 378,334 + 音效 31,077）+ 代码/HTML 约 3,799 B = +1,915,524 B。
- 备注：任务预期「+约 3.76 MB」是包含 H-07 4 首 BGM（1,843,090 B）的数值；许可复核移除 BGM 后实际 +1.92 MB，差额与移除体积吻合。若保留 BGM 则为越基线约 +3.76 MB（H-07 自测 170 文件 / 67,778,622 B）。

---

## 6. 40 世 economy / pace 对比（逐字节一致）

原始产物：`economy/economy-40lives.{out,tsv,json}`、`economy/sim-economy.stdout`、`pace/pace-40.{json,tsv}`、`pace/sim-pace.log`。

| 文件 | LX-INT10 md5 | LX-INT11 md5 | 结论 |
|---|---|---|---|
| `economy-40lives.out` | `8ca5e89b5ce8c18fecc87f87586149cd` | 同左 | `cmp` 逐字节一致 |
| `economy-40lives.tsv` | `2fb8541af18eb70b931122cc895f3b57` | 同左 | `cmp` 逐字节一致 |
| `pace-40.json` | `4c334e3f3b40a8dd2cc54c3bbbe5404c` | 同左 | `cmp` 逐字节一致 |
| `pace-40.tsv` | `ee93b8e383ce54549e2aa3efb7aaedfe` | 同左 | `cmp` 逐字节一致 |

- `economy-40lives.json` 仅 `/summary/meta/generatedAt` 时间戳不同，其余数据完全一致。
- 结论：H-07 仅改字体/音效接线与素材，未触及 `src/life.js` / 随机消费与结算路径，经济与节奏 0 漂移。

---

## 7. 16 页探针（`probe/`）

- headless Chrome 157（`--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`），1440×900。
- 结果：`page-probe.json` / `probe-summary.json`；与 LX-INT10 逐页比较 **16/16 页 0 差异**（`probe-compare-lxint10-vs-lxint11.json`、`probe-compare.md`）。
- 总 console error 2（仅 `viewer.html` / `walk.html` 各 1 条既有 3DGS 资源缺失）、exception 0、破图 0；各页状态码与 4xx 计数与 LX-INT10 完全一致（3 个既有 404 页：`灵墟.html` / `jindeng.html` / `petal3d.html`）。

---

## 8. 断网 SW 探针（`sw/`）

- 真断网 `serverDead=true`；SW 缓存 `lingxu-shell-v3`：首访 **37** 条（LX-INT10 36，+1 = 新增 `/assets/fonts/NotoSerifSC-subset.woff2`；index hash 变化）、在线 reload **38** 条（LX-INT10 37）。
- `index.html` reload：标题「灵墟 · 仙途」、console error/exception 0/0、失败请求 1（既有 `intro-a-poster.jpg`）；
  `shijing.html`：标题「灵墟 · 后山秘境」、0 console error、0 失败请求；
  `yujian.html`：标题「灵墟 · 云游」、0 console error、0 失败请求；
  `scenes.html`：20 个非首屏图失败（与 LX-INT10 一致）。
- 首屏视觉：`index.html` 底层 `gate-lite-CvrmtZB1.webp`（720×405）+ 上层 `keyart-v3-a-1600.webp`（1440×810）；`shijing.html` `sawOpeningWithRealm=true`；`yujian.html` `#cg-img` complete/naturalWidth=960、canvas 1440×900。
- 备注：`title-check` 首次 6s 采样 keyart `img.opacity` 仍为 0（`cls=ready`），干净 profile 复测 6s 为 `opacity=1`（同 LX-INT10 报告中入场过渡采样时序现象），最终采用复测结果；`sw-offline-visual-extra` 2.5s 采样与 LX-INT10 一致。
- 汇总：`sw-summary.json`；对比：`sw-offline-compare.md` / `sw-offline-compare.json`（缓存条数因字体 +1，其余核心断网指标逐项一致）。

---

## 9. 干净 clone 复跑

- 从 `ed6911b` 生成 bundle 克隆到全新目录 `/workspace/lxint11/clean-clone/repo`（不复用主工作区 `node_modules` / `dist`）。
- 四步构建全 exit 0（`clean-clone/build/EXITS.txt`），`release-check` 33/33 PASS；12 门禁 + `test-economy` 全 exit 0（`clean-clone/gates/EXITS.txt`）。
- 40 世 economy `.out`/`.tsv` 与 pace `.json`/`.tsv` 与 INT10 / 主工作区逐字节一致。
- 干净 clone 产出 dist 与主工作区 dist 逐文件 sha256 完全一致（166 文件，0 差异；`clean-clone/dist-compare.json`）。

---

## 10. 重打 `/workspace/lingxu-playable.zip`

- 路径：`/workspace/lingxu-playable.zip`（同时留档于交付目录）
- 体积：**43,806,554 B / 41.78 MiB**（LX-INT10 为 41,888,559 B / 39.95 MiB，**+1,917,995 B**）
- `SHA256(lingxu-playable.zip)` = `e9ddc528a7162d09aa07280b2eff4650b7f5e71963f951914b27476abbaca9bc`
- 解压后：**65,941,954 B**，**167 个文件**（166 个 dist 运行文件 + 更新后的 `START.md`）；`unzip -t` 无错误；解压后 166 个运行文件与主工作区 `dist/` 逐字节一致（0 差异）。
- 包内结构：顶层 `lingxu-playable/`，含 `START.md` + 完整 `dist/`；不含源码、`.git`、`node_modules`、source map、锁文件、token/keystore。
- `START.md` 已更新：LX-INT11 口径、166 运行文件、字体/4 张 CC0 贴图/1 条 CC0 开箱音效、BGM 已移除走合成回退说明。

### 相对上一版（LX-INT10）差异三行

1. 合入 H-07 素材并按许可复核**移除 4 首授权存疑 BGM**（-1,843,090 B），保留 OFL 字体子集、4 张 CC0 贴图、1 条 CC0 开箱音效及最小接线（`src/audio.js` / `src/scenes.js` / `src/fonts.js` / `shijing.html` / `scripts/publish.sh`）。
2. dist **166 文件 / 65,935,568 B**（较 LX-INT10 +7 文件 / +1,915,524 B：素材 +1,911,725 B、代码/HTML +3,799 B；图片 128 个 +378,334 B；音频 1 个 CC0 开箱音效）。
3. 可玩包 **43,806,554 B**（较 LX-INT10 +1,917,995 B），SHA256 `e9ddc528a7162d09aa07280b2eff4650b7f5e71963f951914b27476abbaca9bc`，`START.md` 更新许可与素材说明。

---

## 11. 交付与推送状态

交付目录：`/trae/shared/agv2_667baf32a7fa01710c4b0d46f505e2dca1b587be/LX-INT11/`

- `deliver-LX-INT11.bundle`（含 `refs/heads/lingxu/integration` 与 `refs/heads/deliver/H-07`）
- `REPORT_INT11.md`、`LICENSE_VERIFY.md`、`CONFLICTS11.md`
- `lingxu-playable.zip`、`START.md`
- `build/` 四步构建日志 + `EXITS.txt`
- `gates/` 12 项门禁 + `test-economy` 日志 + `EXITS.txt`
- `dist/` `dist-inventory.json` / `dist-inventory.md` / `dist-compare-lxint10-vs-lxint11.json`
- `economy/`、`pace/` 40 世产物与对比记录
- `probe/`（`page-probe.json` / `probe-summary.json` / `probe-compare.md` / `probe-compare-lxint10-vs-lxint11.json` / `probe-run.log` / Chrome 日志）
- `sw/`（`sw-offline.json` / `sw-offline-visual.json` / `sw-offline-visual-extra.json` / `title-check.json` / `sw-summary.json` / `sw-offline-compare.{md,json}` / 运行日志）
- `clean-clone/`（bundle、构建/门禁/经济/pace 日志、`dist-compare.json`）
- `tools/` 探针与 dist 盘点脚本
- `SHA256SUMS.txt`、`push.log`、`ls-remote-after.txt`

**push 状态：成功**。按约定执行一次 `git push https://github.com/Hangee-AI/xiuxian-assist.git refs/heads/lingxu/integration:refs/heads/lingxu/integration`（不 force、不碰 main；token 仅作为进程环境变量传给临时 askpass，脚本用后即删、未落盘），退出码 0：`024baaf..9acdb2c  lingxu/integration -> lingxu/integration`。随后 `git ls-remote` 核实远端 `refs/heads/lingxu/integration` = `9acdb2c48cedfaae72006f6f55464abf8dd6eebc`（与本地一致；日志见交付目录 `push.log`、`ls-remote-after.txt`）。本段为推送后的报告状态回填提交，随分支再次推送；最终远端 tip 以 `ls-remote-after.txt` 为准。
