# L-02 · 授权台账收口（包内素材逐项核对 + 上架前必补清单）

> 2026-12-18 · L 轨（L-01/L-02 授权台账）· 基线 `lingxu/integration @ 8f0f71f` · 分支 `deliver/L-02`
> **W8-D3 更新（2026-12-19）**：基线 `origin/main @ 5908541` · 分支 `deliver/W8-D3`。合并后 `public/assets/**` 实际为 1654 个文件，而原台账仅 651 条；本轮补齐 992 条逐文件登记（元数据继承 `L-02-publish-tree-ledger.json`，未知项按源文档标 `BLOCKED`、不编造许可），并删除 11 个遗留禁音频（8 首剪映遗留 BGM + tiyuan-01 + 2 段 TTS 整段旁白，记入 `record_only` / `REMOVED`）。现包内 **1643 文件 / 677,698,342 B**，`verify-rights-ledger` **1643/1643 · 100.00% · 0 missing · 0 extra · pass=true**；`clearance=CLEAR 939 / BLOCKED 704`（音频 31 文件全部 CLEAR；704 条 BLOCKED 为旧 AI/平台/3D/Fab 素材，清单与补法见 `docs/handoff/REPORT_W8-D3.md`）。`THIRD_PARTY_LICENSES.txt` 已复核增补 CC0/Fab/AI/aholo/Electron 段并同步 sha256 到 JSON。下文历史数字（651 条等）保留作过程凭证。
> **W7-B2 增补（2026-12-19）**：新增 `public/assets/cg/**` 60 个文件（30 张高光事件插画 × JPG/WebP，共 9,466,258 B），逐项已计入 JSON（190 条）；因平台生图模型/条款未归档、raw 带「AI生成」标识按卡面裁除，60 条暂标 `clearance=BLOCKED`，待 W7-G5/lead 补条款与 Steam AI 披露回执。详见 `docs/handoff/REPORT_W7-B2.md` 与 JSON `w7_b2` 段。
> **W7-B3 增补（2026-12-19）**：新增 `public/assets/npc/w7/**` 16 个文件（12 人 + 阿蘅 4 表情，透明底 PNG8，共 2,677,888 B，单张最大 192,196 B ≤200KB）；逐项已计入 JSON（146 条）；因平台生图模型/条款未归档、raw 右下角「AI生成」标识按卡面裁除，16 条按 B1 同口径暂标 `clearance=BLOCKED`，待 lead 补条款与 Steam AI 披露回执。详见 `docs/handoff/REPORT_W7-B3.md` 与 JSON `w7_b3` 段。
> **W7-C1 更新（2026-12-18）**：新增项目原创程序化主题曲 `public/assets/voice/bgm/theme-title-01.ogg`（1,010,858 B，72.0 s，Vorbis q5，`clearance=CLEAR`，无第三方采样/曲库/AI 音乐素材）；包内素材 **131 文件 / 37,250,257 B**，`verify-rights-ledger` 一致率 100%。工具与条款、实测与许可说明见 §16、`docs/review/w7/C1/LICENSE.md`、`docs/handoff/REPORT_W7-C1.md`。
> **W7-C2 更新（2026-12-18）**：新增 4 首项目原创场景 BGM（`public/assets/voice/bgm/bgm-{gate,main,backhill,tribulation}-01.ogg`，1,509,024–1,846,533 B，96/104/100/112 s 循环，Vorbis q6，`clearance=CLEAR`，无第三方采样/曲库/AI 音乐素材）；包内素材 **135 文件 / 43,912,767 B**，`verify-rights-ledger` 一致率 100%。工具与条款、实测与许可说明见 §17、`docs/review/w7/C2/LICENSE.md`、`docs/handoff/REPORT_W7-C2.md`。
> **W7-C3 更新（2026-12-18）**：新增 24 条项目原创程序化关键音效 `public/assets/voice/sfx/sfx-*.ogg`（5,669–16,536 B，0.50–2.45 s，Ogg Vorbis q4 / 44.1 kHz / 单声道，实测 −16.1 ~ −15.9 LUFS、真峰 ≤ −1.3 dBTP、削波 0，`clearance=CLEAR`，无第三方采样/曲库/AI 素材）；包内素材 **154 文件 / 36,483,750 B**，`verify-rights-ledger` 一致率 100%。生成/实测/映射见 §16、`docs/review/w7/C3/`、`docs/handoff/REPORT_W7-C3.md`。
> **W7-B4 更新（2026-12-19）**：新增 `public/assets/icons/w7/**` 404 个文件（40 枚项目原创程序化矢量图标 × 深色/高对比双主题 × SVG + 16/32/48/64 PNG，另含 sprite/合图，共 581,772 B，`clearance=CLEAR`）。合流时补齐 L-02 逐项登记，使 `public/assets/**` 台账 651 条、`verify-rights-ledger` 100% 一致；详见 `docs/handoff/REPORT_W7-B4.md` 与 JSON `w7_b4` 段。
> **W6-15 复核更新（2026-12-18）**：基线 `origin/main @ df151f0`（代码 `d73fd8c`）· 分支 `deliver/W6-15`。新增发布树逐文件台账 [L-02-publish-tree-ledger.json](./L-02-publish-tree-ledger.json)（发布树 `efbdd46` 全部 751 文件，100% 有状态）；3 个原 BLOCKED 的处置、P0 遗留 BGM 风险与残余项见本文件 §11–§15 与 `docs/handoff/REPORT_W6-15.md`。
> **W7-B1 增补（2026-12-18）**：新增 `public/assets/art/w7/**` 12 个文件（6 张主视觉 × JPG/WebP，共 3,263,982 B），逐项已计入 JSON（142 条）；因平台生图模型/条款未归档、raw 带「AI生成」标识按卡面裁除，12 条暂标 `clearance=BLOCKED`，待 W7-G5/lead 补条款与 Steam AI 披露回执。详见 `docs/handoff/REPORT_W7-B1.md` 与 JSON `w7_b1` 段。
> 机器可读台账：[L-02-rights-ledger.json](./L-02-rights-ledger.json)（逐文件 **1643 条**（W8-D3 起），含路径/字节/sha256/全部授权字段；每条含 `clearance` 字段）
> 自动校验脚本：`node scripts/verify-rights-ledger.mjs [--publish-tree <发布树目录>] [--strict]`（输出 JSON；W6-15 结果 `docs/handoff/artifacts/W6-15/verify-rights-ledger.json`）
> 口径：**只写仓库/发布树里能核对的事实**；不做法律结论；未确认项标 `BLOCKED`，不编造授权；状态统一 `CLEAR` / `BLOCKED+处置` / `REMOVED`。

---

## 0. 一句话结论与一致率

- **仓库包内运行素材 = `public/assets/**`，共 651 个文件 / 60,147,018 B**（W6-15 基线 130 / 36,239,399 B + W7 增补 521 / 23,907,619 B）；台账逐项 651 条，**缺失 0、多余 0、sha256 不符 0、字节不符 0、字段缺失 0**；**563 条 `clearance=CLEAR` + 12 条 W7-B1 `BLOCKED` + 60 条 W7-B2 `BLOCKED` + 16 条 W7-B3 `BLOCKED`**，4 条 Purple Planet `record_only` 为 `REMOVED`。
- **一致率：100.00%**（`matched=651`；`missing=0`、`extra=0`、`hash_mismatch=0`、`size_mismatch=0`、`duplicate=0`）。
- **仓库 `public/assets/voice/bgm/` BGM 文件 = 0**；4 首 Purple Planet 曲目仅留台账记录（`record_only`），`src/bgm.js` 保持 `startSynth()` 合成古琴回退。**但发布树 `efbdd46` 与线上存在 8 首遗留 BGM（11,663,817 B = 11.12 MiB）**，与本节口径冲突，已列为 **P0**，详见 §12。
- **发布树逐文件对账（W6-15）**：发布树 `efbdd46` 共 751 文件（`assets/**` 733 + 根代码/配置 18），逐文件状态 100% 入账：**CLEAR 504 / BLOCKED 247**（含 11 个 P0 音频文件）；与发布树实际字节/sha256 一致率 **100.00%**。基线 130 文件在发布树：85 逐字节一致、18 经 `slim-release.py` 重编码、27 未同步（15 源 PNG 设计排除、4 未用贴图、8 张 H-04X 结局 CG 因 `publish.sh` 白名单遗漏，已补脚本待 lead 重建发布）。
- **保留在包内且有据**：Noto Serif SC 子集 + OFL 全文（2 文件）、4 张 CC0 贴图、1 条 CC0 开箱音效、H-03 场景/主视觉 15 张（含 PNG/JPG 30 + 响应式 60 + 派生 `gate-lite.webp` 1）、H-04C 立绘/图标 8 套（24 文件）、H-04X 结局 CG 8 张。
- **AI 生成素材通道**：H-03、H-04C（5 张头像底图）、H-04X 均为本地扩散 **DreamShaper-8（CreativeML OpenRAIL-M）+ LCM LoRA（openrail++ / OpenRAIL++-M）**，可商用但须遵守 OpenRAIL 使用限制并完成 Steam AI 披露。**SDXL-turbo 仅作内部参考，包内 0 文件**。
- **旧台账记录更正**：`docs/art/H-03-scenes-refresh.md`、`docs/art/gen/h04x/manifest.json`、`scripts/art/build-h04x.py` 曾把 LCM LoRA 记作 MIT；本台账按 Hugging Face 模型卡、`docs/handoff/REPORT_H-04R.md` 与 `docs/packaging/K-20R-rights-ledger.md` 统一更正为 **openrail++（OpenRAIL++-M）**。
- **H-04C 事实补充**：8 套 = 5 张头像（DreamShaper-8+LCM 底图 + 手写 SVG 道具层）+ 3 个图标（**纯手写 SVG 矢量重画，未用扩散模型**）；任务口述的「8 张均为本地扩散」与 H-04C manifest 不符，本台账以 manifest/代码为准。
- **W6-15 对原 3 个 BLOCKED 的处置**：**G-01 PASS**（OpenRAIL-M/++ 全文、模型卡、官方权重 sha256 已归档并比对）、**G-02 PASS**（`THIRD_PARTY_LICENSES.txt` 已生成并接入 `publish.sh`，待 lead 重建发布带入发布树）、**G-04 BLOCKED**（Steamworks AI 披露回执缺；需用户/lead 用 Steamworks 账号提交后回填）。另 **G-06 P0 BLOCKED**（发布树/线上 8 首遗留 BGM 无授权凭证）与 **G-08 BLOCKED**（法务/lead 对 OpenRAIL 与 AI 披露口径签收）。详见 §11–§14；原 §7 表保留为 L-02 基线缺口记录。

### 0.1 范围与计数

| 类别 | 文件数 | 字节 | 路径 |
|---|---:|---:|---|
| 字体（woff2 + OFL 文本） | 2 | 1,502,314 | `public/assets/fonts/**` |
| CC0 贴图 | 4 | 378,334 | `public/assets/textures/**` |
| CC0 开箱音效 | 1 | 31,077 | `public/assets/voice/sfx/chest_open.mp3` |
| H-03 场景/主视觉（15 PNG + 15 JPG） | 30 | 27,174,551 | `public/assets/scenes/*-v3.{png,jpg}`、`keyart-v3-{a,b,c}.{png,jpg}` |
| H-03 响应式派生 | 60 | 3,688,132 | `public/assets/scenes/resp/**` |
| H-03 派生 `gate-lite.webp` | 1 | 163,728 | `public/assets/scenes/gate-lite.webp` |
| H-04C 头像/图标（8 套 × 3 档） | 24 | 754,034 | `public/assets/npc/h04r/**` |
| H-04X 结局 CG（4 族 × 横/竖） | 8 | 2,547,229 | `public/assets/endings/**` |
| W7-B1 主视觉（3 张 × 16:9/9:16 × JPG/WebP） | 12 | 3,263,982 | `public/assets/art/w7/**` |
| W7-B2 高光事件插画（30 张 × JPG/WebP） | 60 | 9,466,258 | `public/assets/cg/w7-e*.{jpg,webp}` |
| W7-B3 立绘（12 人 + 阿蘅 4 表情 × 透明底 PNG8） | 16 | 2,677,888 | `public/assets/npc/w7/**` |
| W7-C1 主题曲（项目原创程序化合成） | 1 | 1,010,858 | `public/assets/voice/bgm/theme-title-01.ogg` |
| W7-C2 场景 BGM（项目原创程序化合成） | 4 | 6,662,510 | `public/assets/voice/bgm/bgm-{gate,main,backhill,tribulation}-01.ogg` |
| W7-C3 关键音效（项目原创程序化合成） | 24 | 244,351 | `public/assets/voice/sfx/sfx-*.ogg` |
| W7-B4 统一图标（40 枚 × 双主题 SVG/PNG + sprite/合图） | 404 | 581,772 | `public/assets/icons/w7/**` |
| **包内合计** | **651** | **60,147,018** | `public/assets/**` |

> 不在 651 计数内：`assets/scenes/gate-lite.webp`（构建源镜像，与 `public` 同名同 sha256 `0be091375e4ad99a1937aeae17cb32de178b663be564cc8e4fc9ccf6d5ddf57c`）、`assets/CREDITS.md`（署名元数据）、`docs/art/gen/**`（生成过程/中间层，不随包）、`deliver/H-03/candidates/**`（候选未入库）。`P-04`/`A-21` 历史台账描述的全量工作区素材（CG/pano/旧立绘/视频/TTS/GLB 等）不在当前轻量 clone，不纳入本包一致率（见 §5 与 §6）。

---

## 1. 字体（Noto Serif SC 子集）

| 文件路径 | 来源（作者） | 许可证名与版本 | 获取日期 | 可否商用 | 改动说明 | 署名要求 | 凭证位置 | 状态 |
|---|---|---|---|---|---|---|---|---|
| `public/assets/fonts/NotoSerifSC-subset.woff2`<br>`1,497,964 B`<br>sha256 `6f4494c4f9677e8a1ce4370ab0f350be530b33071314b99d56fc1ed8ae6e8761` | Google Fonts 官方仓库 `google/fonts / ofl/notoserifsc`（上游 `NotoSerifSC[wght].ttf` 25,125,512 B，sha256 `050080d9…c66f9`） | **SIL Open Font License 1.1** | 2026-12-17 | **可商用** | 子集化为 4,241 码位（GB2312 一级 3,755 + 游戏用字 217 + 标点/ASCII），保留 `wght` 200–900 可变轴与 GSUB/GPOS；fontTools 4.69.1 `pyftsubset` → woff2 | 保留版权行（Copyright 2012 Google Inc. All Rights Reserved.）与 OFL 全文；**OFL 不要求界面署名** | `public/assets/fonts/LICENSE-NotoSerifSC.txt`；`docs/art/LICENSE_LEDGER_H07.md §1`；`docs/art/LICENSE_VERIFY.md §2` | `in_package` 已核对 |
| `public/assets/fonts/LICENSE-NotoSerifSC.txt`<br>`4,350 B`<br>sha256 `5e0da210fb04058a8c0087985d2d456b931c2579811a49655721d3cf0c36b6d6` | `https://raw.githubusercontent.com/google/fonts/main/ofl/notoserifsc/OFL.txt` | **SIL Open Font License 1.1** 全文（94 行） | 2026-12-17 | 不适用（许可文本） | 无；与上游 OFL.txt 逐字节一致（`cmp` exit 0） | 随字体分发，保留 OFL 全文与版权行 | `docs/art/LICENSE_VERIFY.md §2`；`scripts/publish.sh` 显式同步字体目录 | `in_package` 已核对 |

**代码核对（以实际代码为准）**：
- `src/fonts.js`：`FONT_URL = './assets/fonts/NotoSerifSC-subset.woff2'`，`ensureSerifFont()` 注入 `@font-face`（`font-family:"Lingxu Serif"`，`font-weight:200 900`）。**K-19S 曾移除 `@font-face`，但 H-07 已恢复；当前实际代码有 `@font-face`，且指向包内真实文件**。
- `shijing.html:11-17`：页内 `@font-face` 实际存在，指向 `./assets/fonts/NotoSerifSC-subset.woff2`。
- `scripts/publish.sh:70-77`：同步 `public/assets/fonts` 下的 woff2 与 `LICENSE-NotoSerifSC.txt` 到 `dist-share/assets/fonts/`。
- 未入库的复现项：字体子集化脚本未进仓库（仅参数/码位记录在 `LICENSE_LEDGER_H07.md` §1）；不影响 OFL 合规，列为 P2 留档建议。

---

## 2. CC0 贴图（4 张）

| 文件路径 | 来源（作者） | 许可证名与版本 | 获取日期 | 可否商用 | 改动说明 | 署名要求 | 凭证位置 | 状态 |
|---|---|---|---|---|---|---|---|---|
| `public/assets/textures/stone.jpg`<br>139,346 B / 1024×1024 JPG q76 | Poly Haven `monastery_stone_floor`（Amal Kumar）<br>https://polyhaven.com/a/monastery_stone_floor | **CC0 1.0 Universal** | 2026-12-17 | **可商用** | 1024×1024 原图→q76（原图 sha256 `8e52ec98…84ae`） | **不要求署名**（已在 `assets/CREDITS.md` 列来源） | `docs/art/LICENSE_LEDGER_H07.md §4`；`docs/art/LICENSE_VERIFY.md §3` | `in_package` 已核对 |
| `public/assets/textures/wood.jpg`<br>138,855 B / 1024×1024 JPG q76 | Poly Haven `dark_wood`（Dario Barresi / Dimitrios Savva / Rico Cilliers）<br>https://polyhaven.com/a/dark_wood | **CC0 1.0 Universal** | 2026-12-17 | **可商用** | 1024×1024 原图→q76 | 不要求署名（同上） | 同上 | `in_package` 已核对 |
| `public/assets/textures/paper.jpg`<br>44,483 B / 1024×600 JPG q80 | ambientCG `Paper001`（ambientCG）<br>https://ambientcg.com/view?id=Paper001 | **CC0 1.0 Universal** | 2026-12-17 | **可商用** | 1024×600 原图→q80 | 不要求署名（同上） | 同上 | `in_package` 已核对 |
| `public/assets/textures/cloud.jpg`<br>55,650 B / 1024×1024 JPG q78 | Poly Haven `kloofendal_48d_partly_cloudy_puresky`（Greg Zaal / Jarod Guest）<br>https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky | **CC0 1.0 Universal** | 2026-12-17 | **可商用** | 8192×4096 原图裁取云区 (5800,0)–(7848,2048)→1024×1024 JPG q78 | 不要求署名（同上） | 同上 | `in_package` 已核对 |

- 当前 4 张贴图**未被 `src/` 引用**（H-07 记为「入库备用」）；许可不依赖是否已接线。
- 来源页原文核验记录（Poly Haven JSON-LD `license = CC0 1.0`；ambientCG `CC0` 说明）见 `docs/art/LICENSE_VERIFY.md §3`；原始抓取页面/原图未随仓库归档，列为 P2 留档建议。

---

## 3. CC0 开箱音效（1 条）

| 文件路径 | 来源（作者） | 许可证名与版本 | 获取日期 | 可否商用 | 改动说明 | 署名要求 | 凭证位置 | 状态 |
|---|---|---|---|---|---|---|---|---|
| `public/assets/voice/sfx/chest_open.mp3`<br>31,077 B / 2.56 s / 96 kbps MP3<br>sha256 `baa1d592417834d8c986ffd85cda7d694ffb11bab8c133c5ca123fc93ddc705a` | OpenGameArt `open-chest-sfx`，作者 **Oiboo**（任务口述「Oiga Boo」；来源页署名为 **Oiboo**）<br>https://opengameart.org/content/open-chest-sfx<br>原 WAV 445,688 B，sha256 `8dd9b56a66ee38fdf4be52ce1491032430ac3b7c4ea6bc170b0937df45827dba` | **CC0 1.0 Universal** | 2026-12-17 | **可商用** | WAV 2.526 s→响度归一 −16 LUFS / 峰值 −1.5 dBTP→MP3 2.56 s 96 kbps | **不要求署名**（已在 `assets/CREDITS.md` 列来源） | `docs/art/LICENSE_LEDGER_H07.md §3`；`docs/art/LICENSE_VERIFY.md §4`；`assets/CREDITS.md` | `in_package` 已核对 |

- 接线核对：`src/audio.js` `FILE_SFX.chest = './assets/voice/sfx/chest_open.mp3'`；`src/scenes.js:4740` 后山宝匣结算调用 `sfx('chest', true)`；缺文件时回退合成配方 `SOUND.chest`。

---

## 4. H-03 场景 / 主视觉（本地扩散）

**统一信息**：
- **来源**：本机 CPU 本地扩散（PyTorch 2.16.0+cpu / diffusers / DreamShaper-8 fp16→fp32 / LCM LoRA fused），`LCMScheduler`，6 步，CFG 1.5，原生 768×432；**无网图/库存图/在线生图**。模型权重来自 `hf-mirror.com`，**不进仓库、不随包**。
- **许可证名与版本**：DreamShaper-8 = **CreativeML OpenRAIL-M**；LCM LoRA = **openrail++（OpenRAIL++-M）**（更正旧文档的 MIT 记录）。
- **获取/生成日期**：2026-12-17。
- **可否商用**：**可商用**，须遵守 OpenRAIL 使用限制（不得违法/伤害/欺诈/未成年人剥削/医疗法律自动决策等）；**上架须完成 Steam AI 内容披露**；本项目只交付生成图、不分发权重。
- **改动说明**：PNG-8 256 色正式源文件 + JPG q90 卡面 + `resp/` 响应式派生（JPG 640/960/1280/1440；keyart 960/1600 JPG+WebP）；`gate-lite.webp` 由 `gate-v3.jpg` 经 `scripts/gen-gate-lite.py` 生成 720×405 / 24 帧循环 WebP 占位。
- **署名要求**：OpenRAIL 不要求署名；须保留 AI 披露与用途限制说明。
- **凭证位置**：`deliver/H-03/manifest.json`（30 个 PNG/JPG 的 sha256，全部核对一致）；`deliver/H-03/prompts.json`；`deliver/H-03/run-log.json`；`deliver/H-03/gen-h03.py`；`docs/art/H-03-scenes-refresh.md`；`docs/handoff/REPORT_H-03.md`；`gate-lite` 另有 `scripts/gen-gate-lite.py` 与 `docs/handoff/REPORT_K-19T.md`。
- **状态**：`in_package` 已核对；**模型许可全文/权重取证见 §7 G-01（BLOCKED 凭证缺口）**。候选 `h03-sword`（seed 4307）在 `deliver/H-03/candidates/`，**未入库、不随包**。

### 4.1 15 张逐项

| # | key | 文件 | 用途/触发点 | 时长 | 响度 | 真峰 | 削波 | 字节 | sha256 前 16 |
|---:|---|---:|---|---|---|---|
| 1 | `btn` | `sfx-btn-click.ogg` | 按钮/菜单轻点（`click`） | 0.50 s | -16.0 LUFS | -2.1 dBTP | 0 | 6,645 | `5c94d6e7682a3f04` |
| 2 | `card_flip` | `sfx-card-flip.ogg` | 翻牌/事件卡落入（`card_in`） | 0.58 s | -16.0 LUFS | -3.1 dBTP | 0 | 7,229 | `f7421698c46e1237` |
| 3 | `paper_page` | `sfx-paper-page.ogg` | 纸页/命簿翻动（`page`、`archive`） | 0.62 s | -16.0 LUFS | -1.5 dBTP | 0 | 8,564 | `05c010ad14565e12` |
| 4 | `brush_write` | `sfx-brush-write.ogg` | 落笔/抄录命簿（`brush_write`） | 0.70 s | -16.1 LUFS | -2.8 dBTP | 0 | 8,436 | `950bd5906fb93cc9` |
| 5 | `seal_stamp` | `sfx-seal-stamp.ogg` | 盖印/换章/必见卡（`seal`） | 0.72 s | -16.0 LUFS | -1.9 dBTP | 0 | 6,113 | `3baa66e852e37b60` |
| 6 | `ledger_settle` | `sfx-ledger-settle.ogg` | 账本结算/因果账动作成功（`ledger_settle`） | 1.02 s | -16.0 LUFS | -2.7 dBTP | 0 | 9,023 | `97dffadfd2705335` |
| 7 | `echo` | `sfx-echo.ogg` | 回响/旧事回响卡（`echo`） | 1.65 s | -15.9 LUFS | -5.6 dBTP | 0 | 11,678 | `79e95eccf5ab9293` |
| 8 | `break_ok` | `sfx-break-ok.ogg` | 破境成（`break_ok`） | 1.42 s | -16.0 LUFS | -3.8 dBTP | 0 | 14,395 | `7979d37420bd00e8` |
| 9 | `break_fail` | `sfx-break-fail.ogg` | 破境败（`break_fail`） | 1.25 s | -16.0 LUFS | -2.5 dBTP | 0 | 8,383 | `b17799965f9dc3f1` |
| 10 | `trib_thunder` | `sfx-thunder.ogg` | 雷劫/渡劫落雷（`trib_thunder`） | 1.85 s | -16.1 LUFS | -2.2 dBTP | 0 | 11,998 | `071d8ccd3b3e25ff` |
| 11 | `sword_ring` | `sfx-sword-ring.ogg` | 剑鸣/剑冢拔剑（`sword_ring`） | 1.25 s | -16.1 LUFS | -4.2 dBTP | 0 | 13,136 | `b1b27e4d16a19a8d` |
| 12 | `yj_nine` | `sfx-yj-nine.ogg` | 云游技能 1 九剑 | 0.74 s | -16.1 LUFS | -2.2 dBTP | 0 | 7,856 | `0f7577e5ba07e83c` |
| 13 | `yj_slash` | `sfx-yj-slash.ogg` | 云游技能 2 斩空诀 | 0.84 s | -16.0 LUFS | -1.3 dBTP | 0 | 9,031 | `6e0c1b67d2ab0b0f` |
| 14 | `yj_rain` | `sfx-yj-rain.ogg` | 云游技能 3 七十二剑 | 1.45 s | -16.1 LUFS | -4.1 dBTP | 0 | 16,304 | `8b802e29cdf065bb` |
| 15 | `yj_seal` | `sfx-yj-seal.ogg` | 云游技能 4 翻天印 | 1.52 s | -16.0 LUFS | -3.5 dBTP | 0 | 12,221 | `0312acaa614071f9` |

- `resp/` 共 **60** 个派生文件（12 场景×4 尺寸=48 + 3 keyart×4=12），逐文件路径/sha256 见 `L-02-rights-ledger.json`；同源同许可。
- `public/assets/scenes/gate-lite.webp`（1 个，派生）：来源 `gate-v3.jpg`（sha256 `b62f803a…`）+ `scripts/gen-gate-lite.py`，改动为 720×405 / 24 帧循环 WebP（163,728 B）；凭证 `docs/handoff/REPORT_K-19T.md`、`docs/handoff/REPORT_K-19V.md`；同许可 DreamShaper-8 OpenRAIL-M + LCM openrail++。**旧台账（K-20R/P-04/A-21）未列此文件，本台账已补入。**

---

## 5. H-04C 立绘 / 图标（5 头像 + 3 图标，8 套 / 24 文件）

**统一信息**：
- **来源**：5 张头像 = H-04R 本地扩散底图（DreamShaper-8 + LCM LoRA，参数/种子见 `origin/deliver/H-04R @ dd66ff6: docs/art/gen/h04r/prompts.json`，sha256 `3c8e2efb641f0c2f837c3f25e7f5448d0162d5a26e8b9d30111d5788b8879daf`）+ H-04C 手写 SVG 道具层（`scripts/art/build-h04c.py` 生成，Chrome headless 光栅化）；**3 个图标 = 纯手写 SVG 矢量重画，未用扩散模型**。
- **许可证名与版本**：底图 DreamShaper-8 **CreativeML OpenRAIL-M** + LCM LoRA **openrail++（OpenRAIL++-M）**；矢量层/图标为**项目自有**。
- **获取/生成日期**：2026-12-17。
- **可否商用**：底图**可商用**（遵守 OpenRAIL 使用限制 + Steam AI 披露）；矢量层/图标可商用。
- **改动说明**：底图清旧道具后叠加矢量道具 → 1024² RGB 白底 PNG（H-04C master）；H-04W 落位 `public/assets/npc/h04r/`：头像转 1024² JPG 并 Lanczos 派生 256²/40² JPG；图标保留 1024² RGBA PNG 并派生 256²/40² PNG。人物脸/衣纹保留底图原像素（H-04C 校验）。
- **署名要求**：OpenRAIL 不要求署名（须 AI 披露）；项目自有 SVG 无需署名。
- **凭证位置**：`docs/art/gen/h04c/manifest.json`（8 套 master sha256、base_sha256、SVG 路径）；`scripts/art/build-h04c.py`；`scripts/art/verify-h04c.mjs`；`docs/handoff/REPORT_H-04C.md`；`docs/handoff/REPORT_H-04W.md`；底图/提示词凭证在远端分支 `origin/deliver/H-04R @ dd66ff6`（5 张底图 sha256 已与 H-04C manifest `base_sha256` 逐一核对一致；`REPORT_H-04R.md` 记录模型权重 sha256 前 16 位）。
- **状态**：`in_package` 已核对（24 文件）；**底图/提示词凭证只存在于远端分支，未随基线落盘 → 见 §7 G-03（P1 归档缺口）**。H-04C manifest 标注苏持戒尺 `prop_su_law_ruler.png` 为 `BLOCKED: 底图缺失`，该文件只在 `docs/art/gen/h04c/`，**未进 `public/`、不随包**。

| # | key | 文件 | 用途/触发点 | 时长 | 响度 | 真峰 | 削波 | 字节 | sha256 前 16 |
|---:|---|---|---|---|---:|---|---|
| 1 | `btn` | `sfx-btn-click.ogg` | 按钮/菜单轻点（`click`） | 0.50 s | -16.0 LUFS | -2.1 dBTP | 0 | 6,645 | `5c94d6e7682a3f04` |
| 2 | `card_flip` | `sfx-card-flip.ogg` | 翻牌/事件卡落入（`card_in`） | 0.58 s | -16.0 LUFS | -3.1 dBTP | 0 | 7,229 | `f7421698c46e1237` |
| 3 | `paper_page` | `sfx-paper-page.ogg` | 纸页/命簿翻动（`page`、`archive`） | 0.62 s | -16.0 LUFS | -1.5 dBTP | 0 | 8,564 | `05c010ad14565e12` |
| 4 | `brush_write` | `sfx-brush-write.ogg` | 落笔/抄录命簿（`brush_write`） | 0.70 s | -16.1 LUFS | -2.8 dBTP | 0 | 8,436 | `950bd5906fb93cc9` |
| 5 | `seal_stamp` | `sfx-seal-stamp.ogg` | 盖印/换章/必见卡（`seal`） | 0.72 s | -16.0 LUFS | -1.9 dBTP | 0 | 6,113 | `3baa66e852e37b60` |
| 6 | `ledger_settle` | `sfx-ledger-settle.ogg` | 账本结算/因果账动作成功（`ledger_settle`） | 1.02 s | -16.0 LUFS | -2.7 dBTP | 0 | 9,023 | `97dffadfd2705335` |
| 7 | `echo` | `sfx-echo.ogg` | 回响/旧事回响卡（`echo`） | 1.65 s | -15.9 LUFS | -5.6 dBTP | 0 | 11,678 | `79e95eccf5ab9293` |
| 8 | `break_ok` | `sfx-break-ok.ogg` | 破境成（`break_ok`） | 1.42 s | -16.0 LUFS | -3.8 dBTP | 0 | 14,395 | `7979d37420bd00e8` |

> `docs/art/gen/h04c/portrait_sword_keeper.png` 在包内对应 `h04r-nvzi.jpg`（H-04W 接入说明 + 像素比对确认）；3 个图标 1024 PNG 与 H-04C master **逐字节一致**（校验脚本已查）。

---

## 6. H-04X 结局 / 大限 CG（4 族 × 横/竖 = 8 张）

**统一信息**：
- **来源**：本地扩散 DreamShaper-8 + LCM LoRA 底图（6 步、CFG 1.5、LCMScheduler）+ 手写 SVG 矢量层（`scripts/art/build-h04x.py` 生成，Chrome headless 光栅化）；原始参数/提示词/负词/种子逐张见 manifest。无外部生图服务；模型权重不进仓库。
- **许可证名与版本**：DreamShaper-8 **CreativeML OpenRAIL-M** + LCM LoRA **openrail++（OpenRAIL++-M）**；矢量层项目自有。**更正**：H-04X manifest/脚本旧记为「LCM LoRA MIT」，按 HF 模型卡与 `REPORT_H-04R.md`/K-20R 应为 **openrail++**。
- **生成日期**：2026-12-17。
- **可否商用**：**可商用**（遵守 OpenRAIL 使用限制 + Steam AI 披露）。
- **改动说明**：原生 768×432 / 432×768→裁边 6%→LANCZOS 放大→亮度归一/色板 LUT 0.24/暗角 0.26/边缘淡出/颗粒/锐化→矢量层 alpha over→JPEG q92（横 1920×1080、竖 1080×1920）。
- **署名要求**：OpenRAIL 不要求署名（须 AI 披露）；项目自有 SVG 无需署名。
- **凭证位置**：`docs/art/gen/h04x/manifest.json`（8 张 final/sha/seed/prompt/负词/后处理）；`docs/art/gen/h04x/run-log.json`；`scripts/art/build-h04x.py`；`scripts/art/verify-h04x.mjs`；`docs/handoff/REPORT_H-04X.md`。
- **状态**：`in_package` 已核对（8 文件 sha256 全部与 manifest 一致）；模型许可全文/权重取证见 §7 G-01。

| # | key | 文件 | 用途/触发点 | 时长 | 响度 | 真峰 | 削波 | 字节 | sha256 前 16 |
|---:|---|---|---|---:|---|---|---|
| 1 | `btn` | `sfx-btn-click.ogg` | 按钮/菜单轻点（`click`） | 0.50 s | -16.0 LUFS | -2.1 dBTP | 0 | 6,645 | `5c94d6e7682a3f04` |
| 2 | `card_flip` | `sfx-card-flip.ogg` | 翻牌/事件卡落入（`card_in`） | 0.58 s | -16.0 LUFS | -3.1 dBTP | 0 | 7,229 | `f7421698c46e1237` |
| 3 | `paper_page` | `sfx-paper-page.ogg` | 纸页/命簿翻动（`page`、`archive`） | 0.62 s | -16.0 LUFS | -1.5 dBTP | 0 | 8,564 | `05c010ad14565e12` |
| 4 | `brush_write` | `sfx-brush-write.ogg` | 落笔/抄录命簿（`brush_write`） | 0.70 s | -16.1 LUFS | -2.8 dBTP | 0 | 8,436 | `950bd5906fb93cc9` |
| 5 | `seal_stamp` | `sfx-seal-stamp.ogg` | 盖印/换章/必见卡（`seal`） | 0.72 s | -16.0 LUFS | -1.9 dBTP | 0 | 6,113 | `3baa66e852e37b60` |
| 6 | `ledger_settle` | `sfx-ledger-settle.ogg` | 账本结算/因果账动作成功（`ledger_settle`） | 1.02 s | -16.0 LUFS | -2.7 dBTP | 0 | 9,023 | `97dffadfd2705335` |
| 7 | `echo` | `sfx-echo.ogg` | 回响/旧事回响卡（`echo`） | 1.65 s | -15.9 LUFS | -5.6 dBTP | 0 | 11,678 | `79e95eccf5ab9293` |
| 8 | `break_ok` | `sfx-break-ok.ogg` | 破境成（`break_ok`） | 1.42 s | -16.0 LUFS | -3.8 dBTP | 0 | 14,395 | `7979d37420bd00e8` |

---

## 7. 上架前必须补的授权 / 凭证清单（按阻断等级，一页版）

> 等级：**P0 = 未闭环前不得上架 / 可能被商店退回或下架**；**P1 = 上架前应补齐并归档**；**P2 = 记录/加固项**。

### P0 · 阻断级

| # | key | 文件 | 用途/触发点 | 时长 | 响度 | 真峰 | 削波 | 字节 | sha256 前 16 |
|---|---|---|---|---|---|
| G-01 | BLOCKED | **PASS** | 归档 `CreativeML-OpenRAIL-M.txt`（14,385 B）与 `CreativeML-OpenRAIL++-M.txt`（14,206 B）全文、两份模型卡、`weights.json`；HF 官方 API 的 4 个权重文件大小/sha256 前 16 位与 `REPORT_H-04R.md §1` **全部一致** | P2：H-04R 仅记 16 位前缀；H-03/H-04X 未各自记录权重完整哈希；如要运行级强证明，由 lead/用户在有权重的机器补 `sha256sum` |
| G-02 | BLOCKED | **PASS** | 新建根目录 `THIRD_PARTY_LICENSES.txt`（three.js 0.170.0 MIT、pixelfx MIT、Noto Serif SC OFL 1.1、Vite 5.4.21 MIT、esbuild 0.28.2 MIT 全文）；`scripts/publish.sh` 已同步到 `dist-share/` 与发布树根 | 发布树 `efbdd46` 尚未含该文件（线上请求返回 SPA HTML）；需 lead 合入并重建发布后复验 |
| G-04 | BLOCKED | **BLOCKED** | 游戏内 `src/legal-config.js`、P-02 Q7、P-04 §2 口径已对齐；**缺 Steamworks 内容调查提交回执**（回执号/日期/截图） | 用户/lead 用 Steamworks 合作方账号提交「预生成 AI」表单后回填；阻塞点在 Steamworks 后台，不在仓库 |
| G-05 | 门禁待加 | **PASS** | 基线 `public/assets/**` 与发布树 751 文件 **0 个 sdxl/compare-sdxl 命中**；H-04 SDXL 仅存在于 H-04 历史分支/对照图；`verify-rights-ledger.mjs --publish-tree` 已加入扫描 | 发布前仍需对商店截图/预告片做同一关键字扫描 |

### P1 · 上架前应补 / 凭证归档

| # | key | 文件 | 用途/触发点 | 时长 | 响度 | 真峰 | 削波 | 字节 | sha256 前 16 |
|---|---|---|---|---|---|
| G-03 | P1 未归档 | **PASS** | 归档 `asset-receipts/h04r/prompts.json`（36,999 B）、`REPORT_H-04R.md`（22,179 B）、`base-sha256.txt`（5 张底图 sha256 与 H-04C manifest 一致） | 图片本体仍在 `origin/deliver/H-04R @ dd66ff6`；若清理该分支需另行保存图片 |
| G-06 | 当前不阻断 | **BLOCKED（P0）** | 发布树 `efbdd46`/线上存在 8 首遗留 BGM + `tiyuan-01` + 2 段整段旁白，均无商用凭证（见 §12） | lead 执行发布树删除并重建发布；用户提供授权凭证或确认移除 |
| G-07 | 文档有据 | **PASS** | 字体 OFL 全文随包；CC0 贴图/音效来源核验记录在 `LICENSE_VERIFY.md`/`LICENSE_LEDGER_H07.md`/`assets/CREDITS.md` | P2：原始页面快照、上游 TTF 子集化脚本仍建议归档（不影响许可结论） |
| G-08 | 待确认 | **BLOCKED** | OpenRAIL 使用限制与 Steam AI 披露文本需法务/lead 书面签收；仓库无签收记录 | lead/法务确认后回填签收记录 |

### P2 · 记录 / 加固项

| # | key | 文件 | 用途/触发点 | 时长 | 响度 | 真峰 | 削波 | 字节 | sha256 前 16 |
|---|---|---|---|
| G-09 | 根 `assets/scenes/gate-lite.webp` 双份 | 与 `public/assets/scenes/gate-lite.webp` 同 sha256；Vite 构建用根文件、发布用 public 源 | 保持同步；可由校验脚本查同 sha（已纳入输出） |
| G-10 | 旧文档口径同步 | `K-20R-rights-ledger.md`、`P-04-assets-ai-legal.md`、`A-21-rights-ledger.md`、`docs/art/H-03-scenes-refresh.md`、`docs/art/gen/h04x/manifest.json`、`README.md §10` 仍有旧状态（无字体、H-04R 未合入、LCM=MIT、BGM 8 首、其余素材尚在整理） | 由 lead/后续卡按本台账回填；对外商店页/README 声明以本台账与 P-02/P-04 AI 披露为准 |
| G-11 | `assets/CREDITS.md` 署名 | 已列 Noto/Oiboo/4 贴图来源；未列 DreamShaper-8/LCM/SDXL 说明（AI 披露在 `legal-config.js`/P-02/P-04） | 可选：CREDITS 增加一行「AI 生成内容见游戏内第三方授权页」；OpenRAIL 不要求署名 |
| G-12 | 字体子集化复现 | 仅 `LICENSE_LEDGER_H07.md` 记录码位/工具参数，无脚本入库 | 归档脚本/命令，便于本地化重新子集化（P-17 繁中/英文时也会用到） |

---

## 8. 台账 ↔ 包内文件逐项对账（有台账无文件 / 有文件无台账）

### 8.1 有台账（旧/新）无文件

| 项 | 事实 | 依据 |
|---|---|---|
| H-07 的 4 首 Purple Planet BGM（记录已移除） | `public/assets/voice/bgm/bgm-1..4.mp3` | **有意不在包内**（LX-INT11 移除，仅留台账）；`record_only` 4 条；校验确认 0 存在 |
| `src/bgm.js` 仍引用的 4 首无文件曲目 | `public/assets/voice/bgm/bgm-5.mp3`、`bgm-6.mp3`、`battle.mp3`、`ending.mp3` | 基线/包内无文件；代码走合成古琴回退；不属已授权素材；若要恢复需按 G-06 补授权 |
| H-04C manifest 引用的 H-04R 底图 | `docs/art/gen/h04r/portrait_{chen_danfeng,sword_keeper,qingwu,baitang,zongzhu}.png` | 不在基线工作树，但在 `origin/deliver/H-04R @ dd66ff6`；5 张 sha256 与 manifest `base_sha256` 全一致（已核对）；凭证归档见 G-03 |
| H-04C 苏持戒尺独立层（非包内） | `docs/art/gen/h04c/prop_su_law_ruler.png` | 只在 `docs/art/gen/h04c/`，**未进 public/**；H-04C manifest 自身标 `BLOCKED: 底图缺失`；不属包内资产 |
| H-03 候选剑冢（未入库） | `deliver/H-03/candidates/h03-sword-v3-candidate.{png,jpg}` | 候选-未入库，不随包（manifest `status: candidate-not-admitted`） |
| H-04 SDXL 参考产物 | `compare-sdxl-vs-ds8.png`、H-04 10 张草稿（远端 H-04/H-04R） | 禁止交付；当前 `public/` 0 命中；见 G-05 |
| P-04/A-21 历史台账的全量工作区素材 | `assets/{cg,pano,npc,beasts,video,voice/intro-*,music}/*`、GLB/3DGS 等 | 不在当前轻量 clone（DISPATCH §1.2）；不纳入本包 651 文件；正式包若带入须另补台账，**不能沿用「已清」表述** |

### 8.2 有文件无（旧）台账 → 本台账已补入

| 组 | 包内文件 | 旧台账状态 | 本台账处置 |
|---|---|---|---|
| H-03 响应式派生 | `public/assets/scenes/resp/*` **60 个** | K-20R/P-04/A-21 只列 15 张源图/卡面或提「60 张派生」，未逐文件列 | 全部 60 条入 JSON（同源同许可） |
| H-03 `gate-lite.webp` | `public/assets/scenes/gate-lite.webp` **1 个** | 旧台账未列（K-19T 后生成；P-04/A-21 只提旧 `gate-lite` 概念） | 新增条目：派生自 `gate-v3.jpg`，凭 `gen-gate-lite.py`/`REPORT_K-19T` |
| H-04C/H-04W 立绘与图标 | `public/assets/npc/h04r/*` **24 个** | K-20R 记「H-04R 未合入，public 只有 H-03」；P-04/A-21 未列 | 全部 24 条入 JSON（8 套×3 档；5 头像 AI 底图+SVG，3 图标纯矢量） |
| H-04X 结局 CG | `public/assets/endings/*` **8 个** | K-20R/P-04/A-21 未列 | 全部 8 条入 JSON（4 族×横/竖，seed/sha 核对一致） |
| H-07 字体/贴图/音效 | `fonts/*` 2、`textures/*` 4、`voice/sfx/*` 1 | H-07 有台账但未同步进 K-20R/P-04/A-21 汇总；K-20R 仍写无字体 | 全部 7 条入 JSON，与 H-07 锚点 sha256 全一致 |

### 8.3 旧台账失效口径（本台账更正）

1. **K-20R §0/§2/§5 写「基线快照无 `public/assets/fonts/`」** → 现基线已有字体 + OFL 文本；`src/fonts.js`、`shijing.html` 的 `@font-face` 实际存在（H-07 已恢复，K-19S 的移除被覆盖）。
2. **K-20R 写「public 只有 H-03 15 张 / H-04R 未合入」** → 现基线另有 h04r 24、endings 8、textures 4、fonts 2、sfx 1、gate-lite 1。
3. **LCM LoRA 许可**：`docs/art/H-03-scenes-refresh.md:48`、`docs/art/gen/h04x/manifest.json:6,8`、`scripts/art/build-h04x.py:5` 仍写 **MIT**；按 Hugging Face 模型卡、`REPORT_H-04R.md §2`、`K-20R-rights-ledger.md §1` 应为 **openrail++（OpenRAIL++-M）**。本台账统一采用 openrail++。
4. **H-04C 8 张「均为本地扩散」**：实际 5 张头像为扩散底图 + SVG 道具，3 个图标为纯手写 SVG 矢量重画（H-04C manifest `prop_desc` / `REPORT_H-04C.md` 明确「图标不再扩散，直接矢量重画」）。
5. **`README.md §10` 与 `docs/art/LICENSE_LEDGER_H07.md §6`**：README 仍写字体许可「该目录在完整工作区」；实际 OFL 文本已在 `public/assets/fonts/LICENSE-NotoSerifSC.txt`。H-07 台账 §6 仍描述 `TRACKS=bgm-1..4` 与 4 首 BGM 接线，LX-INT11 已回退为 `bgm-1..6` 且无文件（当前包 BGM=0）。
6. **署名拼写**：任务口述「Oiga Boo」；OpenGameArt 页面与 `LICENSE_VERIFY.md §4` 为 **Oiboo**，以来源页为准。

---

## 9. 自动验收（真实输出）

```bash
node --check scripts/verify-rights-ledger.mjs
node scripts/verify-rights-ledger.mjs > docs/handoff/artifacts/L-02/ledger-verify.json
```

本次实测摘要（完整 JSON 见 `docs/handoff/artifacts/L-02/ledger-verify.json`）：

```json
{
  "pass": true,
  "counts": {
    "package_files": 130,
    "ledger_in_package_entries": 130,
    "matched": 130,
    "missing_in_package": 0,
    "files_not_in_ledger": 0,
    "hash_mismatches": 0,
    "size_mismatches": 0,
    "duplicates": 0,
    "incomplete_entries": 0,
    "package_bytes": 36239399
  },
  "consistency_rate": 1,
  "consistency_percent": "100.00%",
  "record_only": { "all_absent": true, "bgm_audio_files_in_package": 0, "src_bgm_fallback_present": true },
  "prohibited": { "files_found": [], "ok": true },
  "source_manifest_checks": {
    "h03": { "checked": 30, "mismatch": [] },
    "h04x": { "checked": 8, "mismatch": [] },
    "h04c": { "checked": 9, "mismatch": [], "icon_byte_equal": "3/3 true" },
    "h07": { "checked": 7, "mismatch": [] }
  }
}
```

脚本同时校验：`src/fonts.js` / `shijing.html` 的 `@font-face` 与路径、包内 OFL 全文、`publish.sh` OFL 同步、`src/audio.js` 开箱音效接线、`src/bgm.js` 合成回退、根 `assets/scenes/gate-lite.webp` 与 public 同 sha、禁用 SDXL 文件 0 命中。

---

## 10. 待 lead 定

1. **G-01 OpenRAIL 许可全文/模型卡快照与权重取证** 由谁归档（法务还是包装），以及是否接受引用 H-04R 报告的权重哈希作为 H-03/H-04X 同一模型取证。
2. **G-02 `THIRD_PARTY_LICENSES.txt`** 由谁生成（含 three.js/pixelfx MIT；桌面版 Electron/Chromium），以及放置路径（`dist/` 根还是 `assets/licenses/`）。
3. **G-06 BGM 路线**：保持当前 0 首 + 合成古琴，还是购买 Purple Planet Standard $8×4 / 换可商用曲库；这会决定 0.4.0 声音卖点口径。
4. **G-07 原始凭证归档目录**：是否同意新建 `docs/packaging/asset-receipts/`（不入公开镜像）并存放页面快照、上游字体哈希、子集脚本。
5. **旧台账同步**：`README.md §10`、`P-04`、`K-20R-rights-ledger.md`、`A-21`、`H-03-scenes-refresh.md`、`H-04X manifest` 的旧口径（字体缺失/LCM=MIT/BGM=8 首/素材尚在整理）由 lead 统一回填，还是另开卡。

---

## 11. W6-15 收口：原 3 个 BLOCKED 逐项处置

> 日期：2026-12-18 · 分支 `deliver/W6-15` · 基线 `origin/main @ df151f0`（代码 `d73fd8c`）
> 证据目录：`docs/packaging/asset-receipts/`、`docs/handoff/artifacts/W6-15/`、`docs/handoff/REPORT_W6-15.md`

| 编号 | 原状态 | W6-15 状态 | 处置与证据 | 残余 / 谁来做 |
|---|---|---|---|---|
| G-01 | BLOCKED | **PASS** | 归档 `CreativeML-OpenRAIL-M.txt`（14,385 B）与 `CreativeML-OpenRAIL++-M.txt`（14,206 B）全文、两份模型卡、`weights.json`；HF 官方 API 的 4 个权重文件大小/sha256 前 16 位与 `REPORT_H-04R.md §1` **全部一致** | P2：H-04R 仅记 16 位前缀；H-03/H-04X 未各自记录权重完整哈希；如要运行级强证明，由 lead/用户在有权重的机器补 `sha256sum` |
| G-02 | BLOCKED | **PASS** | 新建根目录 `THIRD_PARTY_LICENSES.txt`（three.js 0.170.0 MIT、pixelfx MIT、Noto Serif SC OFL 1.1、Vite 5.4.21 MIT、esbuild 0.28.2 MIT 全文）；`scripts/publish.sh` 已同步到 `dist-share/` 与发布树根 | 发布树 `efbdd46` 尚未含该文件（线上请求返回 SPA HTML）；需 lead 合入并重建发布后复验 |
| G-04 | BLOCKED | **BLOCKED** | 游戏内 `src/legal-config.js`、P-02 Q7、P-04 §2 口径已对齐；**缺 Steamworks 内容调查提交回执**（回执号/日期/截图） | 用户/lead 用 Steamworks 合作方账号提交「预生成 AI」表单后回填；阻塞点在 Steamworks 后台，不在仓库 |
| G-03 | P1 未归档 | **PASS** | 归档 `asset-receipts/h04r/prompts.json`（36,999 B）、`REPORT_H-04R.md`（22,179 B）、`base-sha256.txt`（5 张底图 sha256 与 H-04C manifest 一致） | 图片本体仍在 `origin/deliver/H-04R @ dd66ff6`；若清理该分支需另行保存图片 |
| G-05 | 门禁待加 | **PASS** | 基线 `public/assets/**` 与发布树 751 文件 **0 个 sdxl/compare-sdxl 命中**；H-04 SDXL 仅存在于 H-04 历史分支/对照图；`verify-rights-ledger.mjs --publish-tree` 已加入扫描 | 发布前仍需对商店截图/预告片做同一关键字扫描 |
| G-06 | 当前不阻断 | **BLOCKED（P0）** | 发布树 `efbdd46`/线上存在 8 首遗留 BGM + `tiyuan-01` + 2 段整段旁白，均无商用凭证（见 §12） | lead 执行发布树删除并重建发布；用户提供授权凭证或确认移除 |
| G-07 | 文档有据 | **PASS** | 字体 OFL 全文随包；CC0 贴图/音效来源核验记录在 `LICENSE_VERIFY.md`/`LICENSE_LEDGER_H07.md`/`assets/CREDITS.md` | P2：原始页面快照、上游 TTF 子集化脚本仍建议归档（不影响许可结论） |
| G-08 | 待确认 | **BLOCKED** | OpenRAIL 使用限制与 Steam AI 披露文本需法务/lead 书面签收；仓库无签收记录 | lead/法务确认后回填签收记录 |

---

## 12. P0 · 发布树/线上遗留 BGM 与音频逐文件核对

**事实**：`origin/main` 的 `public/assets/voice/bgm/` 为空（L-02 基线 130 文件成立）；但发布树 `Hangee-AI/xiuxian-little-game- @ efbdd46`（线上 `https://xiuxian1-a10.pages.dev`）实际有 **8 首 BGM（11,663,817 B = 11.12 MiB）**，全部 HTTP 200 `audio/mpeg`；另有 `assets/music/tiyuan-01.mp3`、`assets/voice/intro-a-full.mp3`、`intro-b-full.mp3` 也线上 200。发布树共 13 个 mp3 / 15,249,207 B（14.54 MiB）。

**是否属于未购授权的 Purple Planet？** 逐文件核对结论：
- **不是 L-02 记录的 4 首 Purple Planet 46 秒片段**：那 4 首在 `f50fb4e` 为 460,769–460,782 B / 46.0 s；线上 8 首为 36–218 s / 435–2,620 KB。将 4 首旧片段与线上 8 首解码为 4kHz 单声道做归一化互相关，**最大绝对相关系数 0.06**，不是同一录音/片段。
- **实际来源（按仓库证据）**：发布树 git 历史显示 8 首 BGM 在 **2026-11-28** 提交 `a1028f8c4d` 即已存在；`scripts/make-bgm-library.py` 记录源文件为本机「剪映」导出件（`11月9日(1)(2)(3)(5)(6).mp3`、`战斗.mp3`、`结束语.mp3`），响度/循环处理后落到发布树；**`bgm-6` 无 JOBS 映射**，且与 `assets/music/tiyuan-01.mp3` 同字节数（2,620,021 B）、同音频内容（相关系数 **0.9873**）、不同 sha256（疑同曲重编码/副本）。
- **授权状态**：剪映导出的商用授权凭证、会员/单曲购买记录、曲名/作者均无；`bgm-6`/`tiyuan-01` 来源未知。**不能商用、不能对外宣称有已授权 BGM**。按 P0 处理（与「是否 Purple Planet」无关，未授权就是 P0）。

| 文件（发布树） | 字节 | 时长 | sha256 前 16 位 | 线上 | 状态 |
|---|---:|---:|---|---|---|
| `assets/music/tiyuan-01.mp3` | 2,620,021 | 218.305 s | `5e2a71cf4dffc74c…` | 200 / audio/mpeg | BLOCKED · P0_unknown_music_source |
| `assets/voice/bgm/battle.mp3` | 985,292 | 82.08 s | `2231f4da8b4babd9…` | 200 / audio/mpeg | BLOCKED · P0_legacy_bgm_unlicensed |
| `assets/voice/bgm/bgm-1.mp3` | 1,453,004 | 121.056 s | `ff24a4d9c339cde2…` | 200 / audio/mpeg | BLOCKED · P0_legacy_bgm_unlicensed |
| `assets/voice/bgm/bgm-2.mp3` | 2,212,172 | 184.32 s | `ea124d265d92aa51…` | 200 / audio/mpeg | BLOCKED · P0_legacy_bgm_unlicensed |
| `assets/voice/bgm/bgm-3.mp3` | 1,738,988 | 144.888 s | `888f5ce6f9c9d314…` | 200 / audio/mpeg | BLOCKED · P0_legacy_bgm_unlicensed |
| `assets/voice/bgm/bgm-4.mp3` | 1,474,604 | 122.856 s | `56fc35569b301d87…` | 200 / audio/mpeg | BLOCKED · P0_legacy_bgm_unlicensed |
| `assets/voice/bgm/bgm-5.mp3` | 743,948 | 61.968 s | `bb1399e8036e7542…` | 200 / audio/mpeg | BLOCKED · P0_legacy_bgm_unlicensed |
| `assets/voice/bgm/bgm-6.mp3` | 2,620,021 | 218.305 s | `fed870802a16d510…` | 200 / audio/mpeg | BLOCKED · P0_legacy_bgm_unlicensed |
| `assets/voice/bgm/ending.mp3` | 435,788 | 36.288 s | `952edd1c9ac55743…` | 200 / audio/mpeg | BLOCKED · P0_legacy_bgm_unlicensed |
| `assets/voice/intro-a-full.mp3` | 69,371 | 8.616 s | `62a0845904cd3a51…` | 200 / audio/mpeg | BLOCKED · P0_or_P1_tts_terms_missing |
| `assets/voice/intro-amb.mp3` | 768,670 | 64.026 s | `39618272c1c4ddf1…` | 200 / audio/mpeg | CLEAR · project_generated |
| `assets/voice/intro-b-full.mp3` | 96,251 | 11.976 s | `ac43d65a2a40ef2d…` | 200 / audio/mpeg | BLOCKED · P0_or_P1_tts_terms_missing |
| `assets/voice/sfx/chest_open.mp3` | 31,077 | 2.56 s | `baa1d592417834d8…` | 200 / audio/mpeg | CLEAR · baseline_exact_match |

**处置方案（具体、可执行）**：
1. **推荐（立即下线）**：由 lead 在发布树 `.publish-tree` 执行 `git rm` 删除 8 首 BGM（至少 `assets/voice/bgm/bgm-1..6.mp3`、`battle.mp3`、`ending.mp3`），以及 `assets/music/tiyuan-01.mp3`；同步从完整工作区 `public/assets/voice/bgm/` 移除，避免 `publish.sh` 再次带入。移除后 `src/bgm.js` 自动回退 `startSynth()` 合成古琴，页面不报错（代码已有回退）。
2. **若用户要保留 BGM**：必须由用户提供每首曲目的商用授权凭证（剪映会员/单曲订单、商用条款快照、导出日期；或权利人授权书），逐首回填本台账后重新入库；无凭证一律不得回流。
3. **替换方案**：按 `P-28-audio-plan.md` 的 10 段规格采购/委托/自制可商用曲目，保留授权凭证后再入库；不得使用来源不明的「剪映导出」或未购买 Standard 授权的 Purple Planet。
4. **旁白**：`intro-a-full.mp3`/`intro-b-full.mp3` 补 TTS 服务/音色商用条款与生成记录，或替换为可商用/真人录制，或移除（移除后回退字幕+系统语音）。`tiyuan-01.mp3` 随 `bgm-6` 一并下线。
5. **责任人**：lead（发布树删除 + 重建发布 + 复验线上）；用户（提供授权或确认移除/预算）；核心工程（`verify-rights-ledger.mjs` 门禁与台账更新）。**本卡不改发布树、不部署**，只交报告与脚本。

---

## 13. 发布树逐文件对账（130 基准重新核）

- **基线 130**：`node scripts/verify-rights-ledger.mjs` → `pass: true`，`matched=130`，缺失/多余/哈希/字节/重复/字段缺失全 0，一致率 **100.00%**。
- **发布树 751 文件**：`docs/packaging/L-02-publish-tree-ledger.json` 逐文件记录 path/bytes/sha256/category/clearance/status/source/license/evidence/disposition；与发布树实际文件核对 **751/751 匹配，100.00%**；状态分布 **CLEAR 504 / BLOCKED 247**（其中 P0 音频 11 个；其余 BLOCKED 为发布树旧 AI 美术/视频/Meowa/来源未记录素材）。
- **基线 130 在发布树的去向**：85 逐字节一致；18 经 `slim-release.py` 同源重编码（12 张 H-03 场景 JPG q80 + 5 张 H-04C 头像 JPG q80 + 1 张 H-04C 图标 PNG 256 色，hash 与源不同但同源同许可）；27 未同步：
  - 15 张 H-03 源 PNG：`publish.sh` 明确排除源图（仅发 JPG/WebP），**设计如此**；
  - 4 张 CC0 贴图：运行时代码未引用，`publish.sh` 未同步，**有意不发布**；
  - 8 张 H-04X 结局 CG：**`publish.sh` 目录白名单漏了 `endings`**，线上请求返回 `200 text/html`（SPA 回退）而非图片 → 已在本卡给 `publish.sh` 补 `endings`，待 lead 重建发布后复验。
- **发布树缺失的必备文件**：`THIRD_PARTY_LICENSES.txt`（线上请求返回 SPA HTML，非真实文件）；已生成并接入 `publish.sh`，待重建发布。
- **发布树 P0/P1 剩余**：P0 见 §12；P1 包括旧 NPC 立绘 85、事件 CG 28、全景 22、妖兽 25、旧场景 8、主角 6、旧标题图 2、视频 5、Meowa 生成剑狱素材 39（hero3_meowa 19 + bgart 10 + cg 10）、hero_sheets 14、剑狱顶层 2 等（详见发布树台账）。这些属于旧 A-21 未确认项，**不得对外宣称已清权**；1.0 前需补生成记录/平台条款或替换/移除。

---

## 14. 字体 / 图标 / 插画 / GLB / SDXL / LCM 证据摘要

- **字体**：`public/assets/fonts/NotoSerifSC-subset.woff2`（1,497,964 B）+ `LICENSE-NotoSerifSC.txt`（4,350 B，OFL 1.1 全文）逐字节核对；上游 TTF sha256 `050080d9…66f9`；`src/fonts.js`、`shijing.html` `@font-face` 实际存在；`publish.sh` 同步 OFL 文本。**PASS**。
- **图标**：H-04C 3 个图标（pill/talisman/sword）为纯手写 SVG 矢量重画（未用扩散），项目自有；UI 图标为内联 SVG/CSS，无第三方图标字体。**PASS**。
- **插画**：H-03 15 套场景/主视觉（30 源/卡面 + 60 resp + gate-lite）与 H-04X 8 张结局 CG、H-04C 5 头像底图：DreamShaper-8 + LCM LoRA，OpenRAIL 可商用（受使用限制 + Steam AI 披露），生成记录/seed/prompt/sha256 齐备。**PASS**；发布树旧 AI 图（NPC/CG/全景/妖兽/旧场景/视频/Meowa 剑狱）见 §13 P1。
- **SDXL-turbo 实际使用证据**：仅 H-04 历史草稿 10 张 + `origin/deliver/H-04R:docs/art/gen/h04r/compare-sdxl-vs-ds8.png` 内部对照（Stability Non-Commercial Research 2023-11-28，不可商用）；**基线/发布树 0 文件、0 命中**；H-04 分支未合入 main。证据见 `asset-receipts/h04r/REPORT_H-04R.md §2/§5`、`K-20R-rights-ledger.md §4`。
- **LCM 实际使用证据**：H-03 15 张（`deliver/H-03/{manifest,prompts,run-log}.json`）、H-04X 8 张（`docs/art/gen/h04x/{manifest,run-log}.json`）、H-04C 5 头像底图（`asset-receipts/h04r/prompts.json` + H-04C manifest）：`LCMScheduler`、6 步、CFG 1.5、逐张 seed/prompt/raw sha256；权重 `pytorch_lora_weights.safetensors` 134,621,556 B sha256 `8f90d840e075ff58…` 与官方 API 一致。旧文档/H-04X manifest 把 LCM 记作 MIT，**已统一更正为 openrail++**（历史文件未改，按本台账与 K-20R/H-04R 为准）。
- **45 个 GLB / 3DGS**：本基线 `public/assets/**` 与发布树 **GLB 0 个、`.ply/.spz` 0 个**（`.gitignore` 排除 `public/assets/world/**/*.ply|spz`，`publish.sh` 删除 `assets/world` 与根 `*.glb`）；历史代码引用 27 个 `assets/...glb` 字面路径 + 心渊 9 + petal3d 5 + 后山/秘境命名若干，历史台账称 45 个（含别名/旧件）。**历史凭证仍 BLOCKED**：完整工作区 GLB/3DGS、Aholo 账号/条款、Fab 15 包订单/档位、20 个 `textured(n).glb` 来源、心渊 9 GLB 来源均不在本镜像/发布树；需 lead/用户从完整工作区补证，补不到则替换/不进包。

---

## 15. W6-15 复跑命令

```bash
# 1) 基线 130 + 第三方许可 + OpenRAIL 取证校验
node scripts/verify-rights-ledger.mjs

# 2) 发布树逐文件台账重新生成（需 clone 发布树到本地，如 /tmp/publish-tree）
node scripts/build-publish-tree-ledger.mjs --tree /tmp/publish-tree

# 3) 基线与发布树一起校验（100% 一致率；--strict 会在有 BLOCKED/P0 时退出 1）
node scripts/verify-rights-ledger.mjs --publish-tree /tmp/publish-tree
node scripts/verify-rights-ledger.mjs --publish-tree /tmp/publish-tree --strict

# 4) 线上音频/许可探测（应看到 BGM 200 与 THIRD_PARTY 返回 SPA HTML 的现状）
for f in assets/voice/bgm/bgm-1.mp3 assets/voice/bgm/bgm-2.mp3 assets/voice/bgm/bgm-3.mp3 \
  assets/voice/bgm/bgm-4.mp3 assets/voice/bgm/bgm-5.mp3 assets/voice/bgm/bgm-6.mp3 \
  assets/voice/bgm/battle.mp3 assets/voice/bgm/ending.mp3 assets/music/tiyuan-01.mp3; do
  curl -sS -o /dev/null -w "$f %{http_code} %{content_type} %{size_download}\n" \
    "https://xiuxian1-a10.pages.dev/$f"
done
curl -sS -o /dev/null -w 'THIRD_PARTY %{http_code} %{content_type} %{size_download}\n' \
  https://xiuxian1-a10.pages.dev/THIRD_PARTY_LICENSES.txt

# 5) SDXL 红线扫描（仓库/发布树应为 0 命中）
grep -rniE "sdxl|compare-sdxl" public assets 2>/dev/null | wc -l
grep -rniE "sdxl|compare-sdxl" /tmp/publish-tree --exclude-dir=.git | wc -l
```

## 16. W7-B3 立绘增补（2026-12-19）

- **新增包内文件**：`public/assets/npc/w7/` 共 16 张透明底 PNG8（768×1024，单张 129,142–192,196 B，合计 2,677,888 B）：12 人立绘（阿蘅 `aheng.png`、沈三、青梧、白棠、小满、裴七、周砚、赵阈、绛衣、守剑婢、老执事、宗主）+ 阿蘅四表情（`aheng-jing/xiao/shang/jue.png`）。逐文件字节/尺寸/sha256 见 `deliver/W7-B3/output-manifest.json`。
- **生成与改动**：平台文生图 GenerateImage（2026-12-19）；原始 1680×2240 输出右下角带「AI生成」标识，已按 B1 同口径在抠底前裁除（单张裁底部 200px；四表情来自 1680×2240 2×2 分镜单格，裁顶部分格线 20px + 底部 190px）；随后中性纸白漫水抠底 + 轮廓 36px 白度软 alpha + 透明底重排 + PNG8 调色板量化（≤200KB）。原始 raw 不入库，prompt/原始哈希见 `deliver/W7-B3/prompts.json`。
- **授权状态**：与 B1 一致，平台生图模型权重/商用条款未由工具返回、无法归档，16 条均标 **`clearance=BLOCKED`**（不伪标 CLEAR）；须由 lead 补平台条款/模型信息与 Steam 预生成 AI 披露回执。若平台条款要求保留生成标识，需 lead 拍板（见 `docs/handoff/REPORT_W7-B3.md` 残留待拍板）。
- **运行时落位**：`src/scenes.js` 顶部 W7-B3 触碰标注段 + `W7B3_PORTRAITS` 层；人物面板/事件卡/结局登场复用；阿蘅 4 表情仅内存态切换（不写存档、不改路由与存档 key）。未改 B1 `public/assets/art/w7/**`、A3 标题页 `index.html/src/main.js`。
- **校验**：`node scripts/verify-rights-ledger.mjs` → `match 146/146`，`files_not_in_ledger=0`，`pass=true`，一致率 100.00%（结果副本 `docs/review/w7/B3/verify-rights-ledger.json`）。

## 16. W7-C1 · 主题曲《入墟》授权登记与实测（2026-12-18）

> 基线 `lingxu/integration @ 2d1fa4f` · 交付分支 `deliver/W7-C1` · 证据目录 `docs/review/w7/C1/` · 报告 `docs/handoff/REPORT_W7-C1.md`
> 卡面：`docs/handoff/DISPATCH_W7_BRILLIANT.md` **W7-C1**（60–90 秒可循环、主题动机+回落、标题页+预告片使用、≤1.2 MB ogg/mp3、标题页可听/循环无缝/无爆音/授权齐）。

### 16.1 结论与入账

| 项 | 事实 | 依据 |
|---|---|---|
| 文件 | `public/assets/voice/bgm/theme-title-01.ogg` | 仓库路径 |
| 大小 / 时长 | **1,010,858 B（987.2 KB）** ≤ 1.2 MB；解码 **72.000 s / 3,175,200 samples**（60–90 s 内） | `docs/review/w7/C1/measure.json`、`ffprobe.json` |
| 格式 | Ogg Vorbis q5 / 44.1 kHz / 立体声 | `ffprobe.json` |
| sha256 | `43a31d4fd5869bd9e6c0c774b8645dac989cc20d760c6e9b5d7d8d7e8b46dc9a` | `measure.json` / 台账 JSON |
| 来源 | **项目自研程序化合成**（`scripts/make-theme-w7c1.py`，Python 3 + numpy 环形合成）；无外部采样、录音、曲库、AI 音乐素材 | 生成脚本 + `LICENSE.md` |
| 授权 | **项目原创（著作权归项目方，随游戏发行）**；不要求第三方署名 | `docs/review/w7/C1/LICENSE.md` |
| 口径 | `clearance=CLEAR`；已入 `L-02-rights-ledger.json`（131/131，一致率 100.00%） | `node scripts/verify-rights-ledger.mjs` |
| 接线 | `src/title-theme.js`（WebAudio `decodeAudioData` + `AudioBufferSourceNode.loop=true`）；`src/main.js:startTitleTheme()`；跟随 `lingxu.settings.v1` / `lingxu.audio.v1` 的 `music` 通道 ×0.85 | 代码 + `title-theme-browser.json` |

### 16.2 工具与条款（构建期，不随游戏运行时分发）

| 工具 | 用途 | 许可 / 条款（可点来源） | 随包分发？ |
|---|---|---|---|
| Python 3（CPython） | 运行生成/实测脚本 | [PSF License 2.0](https://docs.python.org/3/license.html) | 否（仅构建期） |
| NumPy | 波形合成、FFT 滤波/环形卷积、实测分析 | [BSD-3-Clause](https://numpy.org/doc/stable/license.html) | 否（仅构建期；运行时不引 numpy） |
| FFmpeg（系统命令） | 编码 Ogg Vorbis、ffprobe、ebur128 响度/真峰实测 | [FFmpeg Legal / LGPL-2.1+](https://ffmpeg.org/legal.html) | 否（仅构建期） |
| libvorbis | Vorbis 编码器（经 FFmpeg 调用） | [Xiph BSD-3-Clause](https://www.xiph.org/licenses/bsd/license.html) | 否（仅构建期） |

**原创边界**：合成器只使用代码生成的正弦/FM/噪声与固定随机种子（`20261218`），未读取任何外部音频文件、采样包、曲库、TTS 或生成式音乐模型；不存在需要署名或购买授权的第三方内容。音频成品本身是项目原创资产，对外可称「原创主题曲《入墟》（程序化合成）」。运行时不调用任何模型、不联网拉取音乐。

### 16.3 实测摘要（完整输出见 `docs/review/w7/C1/measure.json`）

| 指标 | 实测 | 验收 |
|---|---|---|
| 解码时长 | 72.000 s（3,175,200 samples） | 60–90 s ✅ |
| 文件大小 | 1,010,858 B（987.2 KB） | ≤1.2 MB ✅ |
| 响度 / 真峰 | 编码后解码实测 **−17.9 LUFS / −7.4 dBFS**（生成目标 −18.0 LUFS）；峰值采样 0.4266（−7.4 dBFS），削波样本 0 | 无爆音 ✅ |
| 循环接缝 | 末样本→首样本步差 **0.00500**（全曲中位 0.00533，p99 0.02472，处于第 46.7 百分位）；二阶差 0.00535 ≤ 全曲 p99.9 0.00561；接缝 5 ms 高频（>6 kHz）仅 **+0.78 dB** | 循环无缝 ✅ |
| 频谱 | 能量 83.2% 在 250–2000 Hz、16.6% 在 60–250 Hz；主峰 586.8 / 441.4 / 328.4 / 296.1 / 220.7 Hz（D5/A4/E4/D4/A3，D 宫五声） | 频谱图 `spectrum.png` |
| 音乐结构 | 60 BPM × 18 小节 = 72 s：2 小节引子 → A 主题 → A′ 变奏 → B 展开（箫高音区）→ A″ 回落（古琴再现） | 动机构成见 §16.4 |

### 16.4 结构与循环实现

- 调式：D 宫五声（D E F# A B）；60 BPM，4/4，18 小节整。
- 乐器：古琴式拨弦（加法合成 + 拨片噪声）、箫（正弦+气声+延迟颤音）、远钟（非谐分音）、低音 drone/暖垫、极弱山风底噪，无鼓。
- 主题动机（A，8–24 s）：`D4–A4–F#4–E4 | D4–A3–E4–F#4 | A4–B4–A4–F#4–E4 | F#4–E4–D4`；A′（24–40 s）加花变奏；B（40–56 s）箫在高音区唱主题变体、古琴分解和弦托底；A″（56–72 s）古琴主题再现并渐疏，尾音绕回引子。
- **无缝循环**：全部音符、钟声、混响与长音垫按 72 s（`L=3,175,200` 样本）**环形写入**；混响为 72 s 环形 FFT 卷积，音尾自动绕回开头；编码选 Ogg Vorbis（整文件无 MP3 帧边界伪影；对比实测见 `docs/review/w7/C1/README.md`）。

### 16.5 接入与验证

```bash
# 重新生成主题曲（固定随机种子，可复现）
python3 scripts/make-theme-w7c1.py
# 实测（生成 measure.json / ffprobe.json / ebur128.txt / spectrum.png / waveform.png / loop-seam.png 并拷贝证据音频）
python3 scripts/measure-theme-w7c1.py
# 标题页播放浏览器验证（Chromium headless；需 LX_CHROMIUM 指向 Chrome 可执行文件）
LX_CHROMIUM=/opt/google/chrome/chrome python3 docs/review/w7/C1/tools/test-title-theme.py
# 授权台账与语法
node --check src/title-theme.js && node --check src/main.js
node scripts/verify-rights-ledger.mjs
```

- 播放验收：`title-theme-browser.json` 记录 72.0 s Buffer 解码、`loop=true`、播放中 `rms>0`、当前时间推进、关闭 BGM/静音归零并可恢复、资源 200 `audio/ogg`、0 console error；允许自动播放时无需点击即可起播（11 项默认 + autoplay 全 PASS）。
- 已知限制：无头 Chromium 默认允许 AudioContext 起播，故「首次手势前挂起」分支未能在该环境实测（代码已在 `pointerdown/mousedown/touchstart/keydown/click` 绑定解锁）；旧版 Safari 若不解码 Ogg Vorbis，`decodeAudioData` 失败会静默跳过并保持 `error` 记录，不报错不挡页面（是否补 MP3/AAC 副本或交叉淡化见报告「残留待拍板」）。

## 17. W7-C2 · 四首场景 BGM 授权登记与实测（2026-12-18）

> 基线 `deliver/W7-C1 @ 4170b23` · 交付分支 `deliver/W7-C2` · 证据目录 `docs/review/w7/C2/` · 报告 `docs/handoff/REPORT_W7-C2.md`
> 卡面：`docs/handoff/DISPATCH_W7_BRILLIANT.md` **W7-C2**（山门/主游戏/后山/渡劫结局 4 首，90–120 秒循环，`src/bgm.js` 接线，与 W6-15 禁音清单零冲突，4 首入账+授权+可播+静音可用+移动端首次交互后播）。

### 17.1 结论与入账（`L-02-rights-ledger.json` 135/135，一致率 100.00%）

| 曲目 | 文件 | 循环 / 文件时长 | 大小 / 响度 | scene 用法 |
|---|---|---|---|---|
| 山门 | `public/assets/voice/bgm/bgm-gate-01.ogg` | 96.0 s / 100.0 s（loopStart 2.195057，loopEnd 98.195057） | 1,588,408 B / −17.9 LUFS | `panorama.html` 山门全景（pano.js） |
| 案上灯（主游戏） | `public/assets/voice/bgm/bgm-main-01.ogg` | 104.0 s / 108.0 s（loopStart 2.211995，loopEnd 106.211995） | 1,718,545 B / −17.8 LUFS | `scenes.html` 2D 主游戏默认曲（scenes.js） |
| 后山灯火 | `public/assets/voice/bgm/bgm-backhill-01.ogg` | 100.0 s / 104.0 s（loopStart 2.332177，loopEnd 102.332177） | 1,509,024 B / −17.9 LUFS | `backhill.html` / `shijing.html`（后山秘境）及 panorama 后山/雾林 |
| 渡劫 | `public/assets/voice/bgm/bgm-tribulation-01.ogg` | 112.0 s / 116.0 s（loopStart 2.052041，loopEnd 114.052041） | 1,846,533 B / −17.9 LUFS | 渡劫面板/渡劫台与大限/结局（playEnding/setMode） |

- **来源**：项目自研程序化合成，生成器 `scripts/make-bgm-w7c2.py` 与 C1 共用 `scripts/lingxu_synth.py`（固定种子 20261221–20261224；D 宫五声 60 BPM；古琴拨弦/箫/远钟/暖垫/山风；环形写入 + 环形混响）；无任何外部采样、录音、曲库、TTS 或 AI 音乐素材。
- **授权**：项目原创（著作权归项目方，随游戏发行）；不要求第三方署名；`clearance=CLEAR`（4 条均已入 `assets`，逐条 bytes/sha256 核对一致）。
- **编码与循环**：Ogg Vorbis q6 / 44.1 kHz / 立体声；编码文件首尾各 2 s 环形 guard，循环区在码流内部（`loopStart`/`loopEnd` 见上表与 `docs/review/w7/C2/loop-points.json`），避免编码器首尾块误差落在循环点；4 首实测接缝 HF 相对全曲 −11.8 ~ −31.7 dB、二阶差 ≤ 0.95×p99.9、无削波。
- **工具与条款**：构建期仅 Python 3（PSF-2.0）、NumPy（BSD-3-Clause）、FFmpeg（LGPL-2.1+）、libvorbis（BSD-3-Clause），均不随运行时分发；条款链接见 `docs/review/w7/C2/LICENSE.md`。
- **接线**：`src/bgm.js`（WebAudio `decodeAudioData` + `AudioBufferSourceNode.loop`，loopStart/loopEnd 精确循环；场景/结局 0.7–1.0 s 交叉淡入淡出；跟随 `audio-bus.js` 的 music 通道 ×0.85 与静音；首次 pointer/mouse/touch/key/click 手势解锁；切后台挂起/回前台续播；保留 `startSynth()` 古琴回退）；`scenes.js`（主游戏 + 渡劫面板 + playEnding）、`pano.js`（山门/后山/渡劫台）、`backhill/main.js` 与 `shijing.js`（后山）已接入。
- **与 W6-15 禁音清单零冲突**：禁音 11 路径（`bgm-1..6.mp3`、`battle.mp3`、`ending.mp3`、`tiyuan-01.mp3`、`intro-a/b-full.mp3`）均未进入包内或接线；`verify-rights-ledger` 的 `record_only.all_absent=true`、`prohibited.files_found=[]`、`bgm_files_all_ledger_cleared=true`（包内 5 首 BGM 全 CLEAR）。

### 17.2 复跑命令

```bash
python3 scripts/make-bgm-w7c2.py           # 生成 4 首 + 自动选循环点（写入 docs/review/w7/C2/loop-points.json）
python3 scripts/measure-bgm-w7c2.py        # 每首 measure.json / ffprobe / ebur128 / 频谱 / 波形 / loop-seam.png
LX_CHROMIUM=/opt/google/chrome/chrome python3 docs/review/w7/C2/tools/test-bgm.py   # 浏览器播放/切场景/静音/移动端
node scripts/verify-rights-ledger.mjs      # 135/135 pass:true
```

## 16. W7-C3 关键音效 24 条（项目原创程序化合成）

- **范围**：24 条独立音效文件，落 `public/assets/voice/sfx/sfx-*.ogg`（与既有 CC0 `chest_open.mp3` 并存；`src/audio.js` 的 `FILE_SFX` 按 key 映射，文件缺失/解码失败自动回退 `SOUND` 既有合成配方）。
- **来源 / 原创边界**：全部为项目自研程序化合成（`scripts/make-sfx-w7c3.py`，Python 3 + numpy，固定随机种子；无任何外部采样、录音、曲库或 AI 音乐素材）。音色语汇与 W7-C1《入墟》/ W7-C2 四首场景 BGM 一致：D 宫五声（D E F# A B）、木/石/铜质感、正弦+三角+滤波噪声，不用方波/锯齿。
- **格式 / 响度**：Ogg Vorbis q4 / 44.1 kHz / 单声道；目标 −16 LUFS（EBU R128 integrated），实测 **−16.1 ~ −15.9 LUFS**；真峰 **−5.6 ~ −1.3 dBTP**；削波样本 **0**；大小 **5,669–16,536 B**（均 ≤ 60 KB/条）；合计 **244,351 B**。
- **授权**：项目原创（著作权归项目方，随游戏发行）；`clearance=CLEAR`；不要求第三方署名。构建期工具 Python 3（PSF-2.0）、numpy（BSD-3-Clause）、ffmpeg（LGPL-2.1+）、libvorbis（BSD-3-Clause）均不随游戏运行时分发；条款链接见 `docs/review/w7/C3/LICENSE.md`。
- **证据**：`docs/review/w7/C3/measure.json`（逐条时长/采样峰值/真峰/LUFS/削波/大小/sha256/checks）、`ebur128.txt`、`audio/`（逐字节副本）、`waveforms/`、`generation.json`、`verify-rights-ledger.json`、`LICENSE.md`、`README.md`、`live/`（浏览器实测截图与 0 console error 记录）。

### 16.1 逐条清单

| # | key | 文件 | 用途/触发点 | 时长 | 响度 | 真峰 | 削波 | 字节 | sha256 前 16 |
|---:|---|---|---|---:|---:|---:|---:|---:|---|
| 1 | `btn` | `sfx-btn-click.ogg` | 按钮/菜单轻点（`click`） | 0.50 s | -16.0 LUFS | -2.1 dBTP | 0 | 6,645 | `5c94d6e7682a3f04` |
| 2 | `card_flip` | `sfx-card-flip.ogg` | 翻牌/事件卡落入（`card_in`） | 0.58 s | -16.0 LUFS | -3.1 dBTP | 0 | 7,229 | `f7421698c46e1237` |
| 3 | `paper_page` | `sfx-paper-page.ogg` | 纸页/命簿翻动（`page`、`archive`） | 0.62 s | -16.0 LUFS | -1.5 dBTP | 0 | 8,564 | `05c010ad14565e12` |
| 4 | `brush_write` | `sfx-brush-write.ogg` | 落笔/抄录命簿（`brush_write`） | 0.70 s | -16.1 LUFS | -2.8 dBTP | 0 | 8,436 | `950bd5906fb93cc9` |
| 5 | `seal_stamp` | `sfx-seal-stamp.ogg` | 盖印/换章/必见卡（`seal`） | 0.72 s | -16.0 LUFS | -1.9 dBTP | 0 | 6,113 | `3baa66e852e37b60` |
| 6 | `ledger_settle` | `sfx-ledger-settle.ogg` | 账本结算/因果账动作成功（`ledger_settle`） | 1.02 s | -16.0 LUFS | -2.7 dBTP | 0 | 9,023 | `97dffadfd2705335` |
| 7 | `echo` | `sfx-echo.ogg` | 回响/旧事回响卡（`echo`） | 1.65 s | -15.9 LUFS | -5.6 dBTP | 0 | 11,678 | `79e95eccf5ab9293` |
| 8 | `break_ok` | `sfx-break-ok.ogg` | 破境成（`break_ok`） | 1.42 s | -16.0 LUFS | -3.8 dBTP | 0 | 14,395 | `7979d37420bd00e8` |
| 9 | `break_fail` | `sfx-break-fail.ogg` | 破境败（`break_fail`） | 1.25 s | -16.0 LUFS | -2.5 dBTP | 0 | 8,383 | `b17799965f9dc3f1` |
| 10 | `trib_thunder` | `sfx-thunder.ogg` | 雷劫/渡劫落雷（`trib_thunder`） | 1.85 s | -16.1 LUFS | -2.2 dBTP | 0 | 11,998 | `071d8ccd3b3e25ff` |
| 11 | `sword_ring` | `sfx-sword-ring.ogg` | 剑鸣/剑冢拔剑（`sword_ring`） | 1.25 s | -16.1 LUFS | -4.2 dBTP | 0 | 13,136 | `b1b27e4d16a19a8d` |
| 12 | `yj_nine` | `sfx-yj-nine.ogg` | 云游技能 1 九剑 | 0.74 s | -16.1 LUFS | -2.2 dBTP | 0 | 7,856 | `0f7577e5ba07e83c` |
| 13 | `yj_slash` | `sfx-yj-slash.ogg` | 云游技能 2 斩空诀 | 0.84 s | -16.0 LUFS | -1.3 dBTP | 0 | 9,031 | `6e0c1b67d2ab0b0f` |
| 14 | `yj_rain` | `sfx-yj-rain.ogg` | 云游技能 3 七十二剑 | 1.45 s | -16.1 LUFS | -4.1 dBTP | 0 | 16,304 | `8b802e29cdf065bb` |
| 15 | `yj_seal` | `sfx-yj-seal.ogg` | 云游技能 4 翻天印 | 1.52 s | -16.0 LUFS | -3.5 dBTP | 0 | 12,221 | `0312acaa614071f9` |
| 16 | `yj_allsword` | `sfx-yj-allsword.ogg` | 云游技能 5 万剑归一 | 2.05 s | -16.0 LUFS | -3.2 dBTP | 0 | 16,536 | `0766758c53f23298` |
| 17 | `yj_break` | `sfx-yj-break.ogg` | 破坏/可破坏物与巨构（`breakObj`） | 0.92 s | -16.1 LUFS | -1.7 dBTP | 0 | 9,066 | `b2e7c4b27655357d` |
| 18 | `yj_pickup` | `sfx-yj-pickup.ogg` | 拾取/收集见闻光点（`pickup`） | 0.82 s | -16.0 LUFS | -4.7 dBTP | 0 | 8,701 | `ad14ea001913e8c6` |
| 19 | `yj_insight` | `sfx-yj-insight.ogg` | 见闻录展开（`insight`） | 1.12 s | -16.0 LUFS | -5.2 dBTP | 0 | 11,190 | `82f17e00aa265ea4` |
| 20 | `ending_bell` | `sfx-ending-bell.ogg` | 结局钟/大限与离山（`ending_bell`） | 2.45 s | -16.1 LUFS | -3.9 dBTP | 0 | 12,299 | `7e7c5b26dd88b1c8` |
| 21 | `talk_tick` | `sfx-talk-tick.ogg` | 人物说话「嗒」/闲聊（`talk_tick`） | 0.50 s | -16.1 LUFS | -1.7 dBTP | 0 | 5,669 | `bb26dddb6e1656cf` |
| 22 | `alchemy_done` | `sfx-alchemy-done.ogg` | 成丹/制符成功（`alchemy_done`） | 1.15 s | -15.9 LUFS | -5.2 dBTP | 0 | 11,785 | `83cdf7c7ea3aa335` |
| 23 | `fail` | `sfx-fail.ogg` | 失败/通用负向结算（`bad`） | 0.95 s | -16.1 LUFS | -2.6 dBTP | 0 | 7,282 | `9ca5d34a058b916f` |
| 24 | `codex_open` | `sfx-codex-open.ogg` | 图鉴/百册开启（`codex_open`） | 1.02 s | -16.0 LUFS | -4.8 dBTP | 0 | 10,811 | `9575cdfd23bfd4a6` |

> 完整 sha256、采样峰值、RMS、ffprobe 字段见 `docs/review/w7/C3/measure.json`（24/24 `ok=true`）。上表 sha256 为前 16 位，完整 64 位以 JSON 为准。

### 16.2 复跑命令

```bash
# 1) 生成 24 条音效（固定种子；覆盖 public/assets/voice/sfx/sfx-*.ogg）
python3 scripts/make-sfx-w7c3.py

# 2) 实测并刷新证据（measure.json / ebur128.txt / audio/ / waveforms/）
python3 scripts/measure-sfx-w7c3.py

# 3) 台账校验（应为 exit 0；154/154；一致率 100.00%）
node scripts/verify-rights-ledger.mjs > docs/review/w7/C3/verify-rights-ledger.json

# 4) 语法检查
node --check src/audio.js && node --check src/scenes.js \
  && node --check src/yujian/fx.js && node --check src/yujian/main.js
```
