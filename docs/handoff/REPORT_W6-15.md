# REPORT_W6-15 · 授权 / 合规 100%（发布树逐文件对账 + 3 BLOCKED 处置 + P0 遗留 BGM）

- 日期：2026-12-18（Asia/Shanghai）
- 卡面：`docs/handoff/DISPATCH_W6_1_0RC.md` §4.2 W6-15
- 分支：`deliver/W6-15`
- 基线：`origin/main @ df151f0`（代码 `d73fd8c`；文档 `df151f0`）
- 发布树：`Hangee-AI/xiuxian-little-game- @ efbdd46`（线上 `https://xiuxian1-a10.pages.dev`）
- 口径：**只写能核对的事实；不把未授权/未确认写成可用；不做法律结论**。对外数字如需引用只用 R-18-06 一套（本卡未改内容数字）：事件 687 · 心事 265 · 人物 44（栏 27/NPCS 11）· 开篇 42 · 回响 46 · 主线 54 · 图鉴 244/去重 190 · data 中文 324,488 · 40 世中位 118 卡 / 纯读 65 / 含决策 81（实读 71/87）· 重复 0.13%。

---

## 0. 结论摘要

| 项 | 结果 | 证据 |
|---|---|---|
| 基线 `public/assets/**` 130 文件一致率 | **100.00%**（130/130；缺失/多余/哈希/字节/重复/字段缺失全 0） | `docs/handoff/artifacts/W6-15/verify-rights-ledger.json` |
| 发布树 751 文件逐文件台账 | **覆盖率 100% / 一致率 100.00%**（751/751；`assets/**` 733 + 根代码/配置 18） | `docs/packaging/L-02-publish-tree-ledger.json` |
| 发布树清权状态 | **CLEAR 504 / BLOCKED 247**（其中 P0 音频 11 个） | 同上 |
| 原 3 个 BLOCKED | **G-01 PASS、G-02 PASS（待 lead 重建发布带入）、G-04 BLOCKED（缺 Steamworks 回执）** | §3 |
| **P0 合规风险（新增）** | 发布树/线上仍有 **8 首遗留 BGM（11,663,817 B = 11.12 MiB）** + `tiyuan-01` + 2 段整段旁白，均无商用凭证 | §1、`asset-receipts/audio/publish-tree-audio.json` |
| 发布树遗漏 | 8 张 H-04X 结局 CG 未同步（线上返回 SPA HTML）；`THIRD_PARTY_LICENSES.txt` 未在发布树 | §2；已补 `publish.sh`，待 lead 重建 |
| SDXL-turbo 红线 | 基线/发布树 **0 命中**；仅在 H-04 历史分支/对照图 | §4 |
| 构建 / release-check | **PASS**：`npm run build:all` exit 0；`release-check` **33 PASS / 0 FAIL** | `docs/handoff/artifacts/W6-15/{build-all,release-check}.log` |
| 整体合规状态 | **未达 100%**：G-04 / G-06(P0) / G-08 仍 BLOCKED，另发布树旧 AI 素材 P1 待补证；本报告不写「已合规」 | §5–§6 |

---

## 1. P0：发布树/线上遗留音频逐文件核对（W6-10 复测冲突）

### 1.1 冲突事实

- L-02 台账与文档口径：仓库 `public/assets/voice/bgm/` **0 个音频文件**，4 首 Purple Planet 仅 `record_only`（已移除），`src/bgm.js` 回退合成古琴。
- 实际：发布树 `efbdd46`（线上）存在 **8 个 BGM 文件（bgm-1..6 + battle + ending）共 11,663,817 B = 11.12 MiB**，全部 HTTP 200 `audio/mpeg`。发布树 `assets/voice` + `assets/music` 共 **13 个 mp3 / 15,249,207 B = 14.54 MiB**，全部线上 200（含 `intro-a-full`、`intro-b-full`、`intro-amb`、`tiyuan-01`、`chest_open`）。
- 发布树 git 历史：8 首 BGM 在 **2026-11-28** 提交 `a1028f8c4d` 即已存在（早于 H-07/LX-INT11），`publish.sh` 对 `dist-share` 只补缺失、不删除旧文件，导致仓库已删但发布树一直保留。

### 1.2 是否属于未购授权的 Purple Planet？

**不是 L-02 记录的 4 首 Purple Planet 46 秒片段。** 证据：
- 旧 4 首（`f50fb4e`）：每首 460,769–460,782 B / 46.0 s（Oriental Skies / The Rice Fields / Far Eastern Scenic Ambience / Chinese Dragon 的循环改编）；线上 8 首：36–218 s / 435–2,620 KB。
- 将旧 4 首与线上 8 首解码为 4kHz 单声道做归一化互相关：**最大绝对相关系数 0.06**，不是同一录音/片段。
- 现有仓库证据指向：`scripts/make-bgm-library.py` 把本机「剪映」导出件（`Music/11月9日(1)(2)(3)(5)(6).mp3`、`战斗.mp3`、`结束语.mp3`）转成 `public/assets/voice/bgm/`；`bgm-6` **没有 JOBS 映射**，与 `assets/music/tiyuan-01.mp3` 同字节数（2,620,021 B）、同音频内容（相关 **0.9873**）、不同 sha256（疑同曲重编码/副本）。
- **结论：不论是否 Purple Planet，均无商用授权凭证 → P0。** 不能对外宣称「有已授权 BGM」；不能把剪映导出件或未购 Standard 授权的 Purple Planet 写成可用。

### 1.3 逐文件核对表（发布树 + 线上）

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

### 1.4 处置方案与责任人

1. **立即下线（推荐）**：lead 在 `.publish-tree` 执行 `git rm` 删除 `assets/voice/bgm/bgm-1..6.mp3`、`battle.mp3`、`ending.mp3`，以及 `assets/music/tiyuan-01.mp3`；同步从完整工作区 `public/assets/voice/bgm/` 移除，避免 `publish.sh` 再次带入；重建发布并复验线上。移除后 `src/bgm.js` 自动回退 `startSynth()` 合成古琴（已有回退，不破页）。
2. **保留条件**：用户逐首提供剪映会员/单曲订单、商用条款快照、导出日期/曲名，或权利人授权书；`tiyuan-01` 补来源与授权；回填台账后才可重新入库。
3. **替换**：按 `P-28-audio-plan.md` 10 段规格采购/委托/自制可商用曲目并留凭证；不得使用来源不明剪映导出件。
4. **旁白**：`intro-a-full/b-full` 补 TTS 服务/音色商用条款与生成记录，或替换/移除（移除后回退字幕+系统语音）。
5. **责任人**：**lead**（发布树删除/重建/线上复验）、**用户**（提供授权或确认移除/预算）、**核心工程**（门禁脚本与台账更新）。本卡不改发布树、不部署。

---

## 2. 素材台账与发布树逐文件对齐（130 基准重新核）

- **基线 130**：`node scripts/verify-rights-ledger.mjs` → `pass: true`，130/130，一致率 **100.00%**；130 条 `clearance=CLEAR`，4 条 Purple Planet `record_only` 为 `REMOVED`。
- **发布树 751 文件**：逐文件台账 `docs/packaging/L-02-publish-tree-ledger.json`（path/bytes/sha256/category/clearance/status/source/license/evidence/disposition）；与发布树实际文件核对 **751/751，100.00%**；状态 **CLEAR 504 / BLOCKED 247**（P0 11；其余 P1 为旧 AI 美术/视频/Meowa/来源未记录素材）。
- **基线 130 在发布树**：85 逐字节一致；18 经 `slim-release.py` 同源重编码（12 H-03 场景 JPG q80 + 5 H-04C 头像 JPG q80 + 1 H-04C 图标 PNG 256 色）；27 未同步：
  - 15 张 H-03 源 PNG：`publish.sh` 设计排除源图（只发 JPG/WebP）；
  - 4 张 CC0 贴图：运行时未引用，`publish.sh` 未同步（仓库保留）；
  - **8 张 H-04X 结局 CG：`publish.sh` 目录白名单漏 `endings`**，线上请求返回 `200 text/html`（SPA 回退），非图片 → 本卡已补 `publish.sh`，待 lead 重建发布。
- **发布树缺失必备文件**：`THIRD_PARTY_LICENSES.txt`（线上返回 SPA HTML 200 而非文本）→ 已生成并接入 `publish.sh`，待重建。
- **发布树分类统计**：

| 类别 | 文件数 | 字节 | 状态 |
|---|---:|---:|---|
| dungeon_xianxia_cc0 | 298 | 9,369,384 | CLEAR |
| legacy_npc_ai | 85 | 7,900,085 | BLOCKED |
| dungeon_hero3_graded | 72 | 538,599 | CLEAR |
| h03_resp | 60 | 3,688,132 | CLEAR |
| legacy_cg_ai | 28 | 7,668,610 | BLOCKED |
| legacy_beasts_ai | 25 | 3,053,807 | BLOCKED |
| h04c | 24 | 548,653 | CLEAR |
| legacy_pano_ai | 22 | 10,233,570 | BLOCKED |
| dungeon_meowa_cg_bg | 20 | 4,958,577 | BLOCKED |
| dungeon_meowa | 19 | 312,548 | BLOCKED |
| root_code_or_config | 18 | 11,037,030 | CLEAR |
| h03_scene | 16 | 3,720,434 | CLEAR |
| dungeon_hero_sheets | 14 | 179,527 | BLOCKED |
| code_bundle | 10 | 490,282 | CLEAR |
| legacy_scene_ai | 8 | 4,458,877 | BLOCKED |
| legacy_bgm | 8 | 11,663,817 | BLOCKED |
| legacy_hero | 6 | 17,633 | BLOCKED |
| legacy_video_ai | 5 | 4,938,804 | BLOCKED |
| dungeon_top_unknown | 2 | 43,482 | BLOCKED |
| font | 2 | 1,502,314 | CLEAR |
| legacy_gate_ai | 2 | 960,771 | BLOCKED |
| tts_narration | 2 | 165,622 | BLOCKED |
| project_doc | 1 | 2,466 | CLEAR |
| unknown_music | 1 | 2,620,021 | BLOCKED |
| h03_derived | 1 | 163,728 | CLEAR |
| ambient_synth | 1 | 768,670 | CLEAR |
| sfx | 1 | 31,077 | CLEAR |

- **P1 未确认（发布树仍在）**：旧 NPC 立绘 85、事件 CG 28、全景 22（含去水印风险）、妖兽 25、旧场景 8、主角 6、旧标题图 2、视频 5（含去水印风险）、Meowa 剑狱 39（hero3_meowa 19 + bgart 10 + cg 10）、hero_sheets 14、剑狱顶层 2。**不得对外称已清权**；1.0 前补生成记录/平台条款或替换/移除。
- **CLEAR 主要项**：剑狱 Xianxia Pixel Pack 2.1（298 文件，manifest 声明 CC0-1.0 + LICENSE.txt 全文）、其派生 hero3_graded（72，`scripts/grade-hero-sheets.py`）、H-03/H-04C/H-04X/fonts/chest_open/intro-amb、根代码与当前 bundle。

---

## 3. 原 3 个 BLOCKED 逐项处置

| 编号 | 原状态 | W6-15 状态 | 已补证据 | 残余/谁来做 |
|---|---|---|---|---|
| **G-01** OpenRAIL 许可全文/模型卡/权重取证 | BLOCKED | **PASS** | `docs/packaging/asset-receipts/openrail/`：`CreativeML-OpenRAIL-M.txt`（14,385 B）、`CreativeML-OpenRAIL++-M.txt`（14,206 B）、DreamShaper-8/LCM 模型卡、`weights.json`。HF 官方 API 的 4 个权重文件大小 + sha256 前 16 位与 `REPORT_H-04R.md §1` 全部一致（`match: true` ×4） | P2：H-04R 仅记 16 位前缀；H-03/H-04X 未各自记录权重完整哈希；如需运行级强证明，由 lead/用户在保留权重机器补 `sha256sum` |
| **G-02** `THIRD_PARTY_LICENSES.txt` 随包 | BLOCKED | **PASS** | 根目录 `THIRD_PARTY_LICENSES.txt`（12,180 B，sha256 `c3de4d5e…`）：three.js 0.170.0 MIT、pixelfx MIT、Noto Serif SC OFL 1.1、Vite 5.4.21 MIT、esbuild 0.28.2 MIT 全文；`scripts/publish.sh` 已同步到 `dist-share/` 与发布树根 | 发布树 `efbdd46` 尚未含该文件；需 lead 合入并重建发布后复验（线上当前返回 SPA HTML） |
| **G-04** Steamworks AI 内容披露回执 | BLOCKED | **BLOCKED** | 口径文本在 `P-02 Q7` / `P-04 §2` / `src/legal-config.js`；新增 `asset-receipts/steam-ai-disclosure-status.md`（提交口径 + 核对清单） | **缺回执号/日期/截图**；谁：用户/lead（Steamworks 合作方账号）；卡在 Steamworks 后台提交，不在仓库 |

附加：G-03 H-04R 底图/提示词凭证 **PASS**（`asset-receipts/h04r/` 归档 prompts.json/REPORT/base-sha256）；G-05 SDXL 门禁 **PASS**；G-07 原始凭证 **PASS（P2 留档建议）**；**G-06 BGM 授权/替换 BLOCKED(P0)**；**G-08 法务/lead 签收 BLOCKED**。

---

## 4. 字体 / 图标 / 插画 / 第三方许可 / SDXL 与 LCM / GLB

- **字体**：`public/assets/fonts/NotoSerifSC-subset.woff2`（1,497,964 B）+ `LICENSE-NotoSerifSC.txt`（4,350 B，OFL 1.1 全文）；上游 TTF sha256 `050080d9…66f9`；`src/fonts.js` 与 `shijing.html` `@font-face` 实际存在；`publish.sh` 同步 OFL。**PASS**。
- **图标**：H-04C 3 个图标（pill/talisman/sword）纯手写 SVG 矢量重画（未用扩散），项目自有；UI 图标为内联 SVG/CSS，无第三方图标字体（A-21 D-16）。**PASS**。
- **插画**：H-03 15 套（30 PNG/JPG + 60 resp + gate-lite）、H-04C 5 头像底图、H-04X 8 结局 CG = DreamShaper-8 + LCM LoRA（OpenRAIL 可商用，受使用限制 + Steam AI 披露），seed/prompt/sha256 齐备；**PASS**。发布树旧 AI 插画/视频/Meowa 见 §2 P1。
- **第三方 JS/库**：`THIRD_PARTY_LICENSES.txt` 含 three.js/pixelfx/Vite/esbuild MIT 全文 + Noto OFL；`@manycore/aholo-*` lock 标 MIT、当前发布树不含 walk/viewer；Electron/Chromium 桌面版未进发布树，若发行须另附声明。
- **SDXL-turbo 实际使用证据**：仅 H-04 历史草稿 10 张 + `origin/deliver/H-04R:docs/art/gen/h04r/compare-sdxl-vs-ds8.png`（Stability Non-Commercial Research 2023-11-28，不可商用）；**基线 `public/assets/**` 与发布树 751 文件 0 命中**；H-04 分支未合入 main。证据 `asset-receipts/h04r/REPORT_H-04R.md §2/§5`、`K-20R-rights-ledger.md §4`。
- **LCM 实际使用证据**：H-03（`deliver/H-03/{manifest,prompts,run-log}.json`）、H-04X（`docs/art/gen/h04x/{manifest,run-log}.json`）、H-04C 底图（`asset-receipts/h04r/prompts.json` + H-04C manifest）：`LCMScheduler`、6 步、CFG 1.5、逐张 seed/prompt/raw sha256；权重 `pytorch_lora_weights.safetensors` 134,621,556 B sha256 `8f90d840e075ff58…` 与官方 API 一致。旧文档/H-04X manifest 的「LCM=MIT」为错误记录，**权威口径统一为 openrail++（OpenRAIL++-M）**。
- **45 个 GLB / 3DGS 点云**：本基线 `public/assets/**` 与发布树 **GLB 0 个、`.ply/.spz` 0 个**（`.gitignore` 排除 world 点云，`publish.sh` 删除 `assets/world` 与根 `*.glb`）；历史代码引用 27 个 `assets/...glb` 字面路径 + 心渊 9 + petal3d 5 + 后山/秘境命名若干；历史台账称 45 个（含别名/旧件）。**历史凭证 BLOCKED**：完整工作区 GLB/3DGS、Aholo 账号/条款、Fab 15 包订单/档位、20 个 `textured(n).glb` 来源、心渊 9 GLB 来源均不在本镜像/发布树；谁：lead/用户；补不到则替换/不进包。

---

## 5. 逐项状态（PASS / BLOCKED）

| 项 | 状态 | 说明 |
|---|---|---|
| 基线 130 文件台账一致率 | **PASS** | 130/130 = 100.00% |
| 发布树 751 文件台账覆盖/一致率 | **PASS** | 751/751 有状态；与发布树实际 100.00% 一致 |
| G-01 OpenRAIL 全文与权重取证 | **PASS** | 全文/模型卡/官方权重 sha256 归档并比对（残余 P2） |
| G-02 THIRD_PARTY_LICENSES.txt | **PASS（待重建发布）** | 文件已生成 + publish.sh 已接入；发布树 efbdd46 尚未含 |
| G-03 H-04C 底图/提示词归档 | **PASS** | prompts/REPORT/base-sha256 已归档 |
| G-04 Steamworks AI 披露回执 | **BLOCKED** | 缺回执；用户/lead 提交 |
| G-05 SDXL 红线门禁 | **PASS** | 基线/发布树 0 命中；脚本已扫描 |
| G-06 BGM / 遗留音频授权 | **BLOCKED（P0）** | 发布树/线上 8 BGM + tiyuan-01 + 2 旁白无授权；lead 下线/用户补证 |
| G-07 原始凭证快照 | **PASS（P2 建议）** | OFL 全文/CC0 核验记录在；原始页面快照未归档不影响许可结论 |
| G-08 法务/lead 签收 | **BLOCKED** | 无签收记录 |
| 字体 / 图标 / H-03 / H-04C / H-04X | **PASS** | 凭证齐备；发布树 endings 待重建 |
| 发布树旧 AI 素材（NPC/CG/全景/妖兽/旧场景/视频/Meowa/hero_sheets） | **BLOCKED（P1）** | 无生成记录/平台条款；不得称已清权 |
| 发布树 H-04X endings 同步 | **BLOCKED（待 lead 重建）** | publish.sh 已补 endings；当前线上返回 SPA HTML |
| 45 GLB / 3DGS | **BLOCKED（历史凭证）** | 当前包/发布树实体 0；完整工作区凭证缺失 |

---

## 6. 剩余风险清单（1.0 前必须移除 / 替换 / 待用户提供）

### P0（阻断上架/可能被下架或投诉）
1. **发布树/线上 8 首遗留 BGM（11.12 MiB）**：无授权凭证；lead 立即删除并重建发布；用户如要保留须提供商用授权。移除后合成古琴回退。
2. **`assets/music/tiyuan-01.mp3`**：来源未知，与 bgm-6 同音频内容；随 BGM 一并下线或补来源/授权。
3. **`intro-a-full.mp3` / `intro-b-full.mp3`**：TTS 服务/音色商用条款与生成记录缺失；补证或替换/移除。
4. **Steamworks AI 披露回执（G-04）**：用户/lead 提交后回填回执；否则 Steam 审核有退回风险。
5. **法务/lead 签收 OpenRAIL 与 AI 披露口径（G-08）**：确认使用限制与披露文本。

### P1（上架前应补齐/归档）
1. **发布树旧 AI 美术/视频/Meowa 剑狱素材**：NPC 85、CG 28、全景 22（去水印合规）、妖兽 25、旧场景 8、主角 6、旧标题图 2、视频 5、Meowa 39、hero_sheets 14、剑狱顶层 2；补生成记录/账号/平台条款或替换/移除；不得称已清权。
2. **H-04X 结局 CG 同步**：lead 合入 `publish.sh` 的 `endings` 修复并重建发布；复验线上 `assets/endings/*` 为 `image/jpeg`。
3. **`THIRD_PARTY_LICENSES.txt` 进发布树**：lead 重建发布后复验线上返回文本（当前 SPA HTML）。
4. **H-03/H-04X 权重完整哈希**：如需运行级强证明，补 `sha256sum` 全 64 位。
5. **历史 GLB/3DGS 凭证**：完整工作区 Aholo/Fab/Meowa/心渊/`textured(n).glb` 凭证；补不到则替换/不进包。

### P2（记录/加固）
1. 原始 CC0/字体来源页快照、字体子集化脚本归档。
2. 发布树旧 hash bundle（index-*.js/css）与旧 gate 图清理。
3. `@manycore/aholo-*` 上游许可全文归档（若未来随包 walk/viewer/桌面版）。
4. `assets/dungeon/xianxia` 原始下载 URL/日期补录（manifest 仅声明 CC0 + LICENSE 全文）。

---

## 7. 复跑命令与真实输出

```bash
# 基线 130 + clearance + 第三方许可 + OpenRAIL 取证
node scripts/verify-rights-ledger.mjs

# 发布树逐文件台账重新生成（需 clone 发布树）
node scripts/build-publish-tree-ledger.mjs --tree /tmp/publish-tree

# 基线 + 发布树一起校验（--strict 会因 BLOCKED/P0 退出 1）
node scripts/verify-rights-ledger.mjs --publish-tree /tmp/publish-tree
node scripts/verify-rights-ledger.mjs --publish-tree /tmp/publish-tree --strict

# 线上音频/许可探测
for f in assets/voice/bgm/bgm-1.mp3 assets/voice/bgm/bgm-2.mp3 assets/voice/bgm/bgm-3.mp3 \
  assets/voice/bgm/bgm-4.mp3 assets/voice/bgm/bgm-5.mp3 assets/voice/bgm/bgm-6.mp3 \
  assets/voice/bgm/battle.mp3 assets/voice/bgm/ending.mp3 assets/music/tiyuan-01.mp3 \
  assets/voice/intro-a-full.mp3 assets/voice/intro-b-full.mp3; do
  curl -sS -o /dev/null -w "$f %{http_code} %{content_type} %{size_download}\n" \
    "https://xiuxian1-a10.pages.dev/$f"
done
curl -sS -o /dev/null -w 'THIRD_PARTY %{http_code} %{content_type} %{size_download}\n' \
  https://xiuxian1-a10.pages.dev/THIRD_PARTY_LICENSES.txt
```

本次实测输出摘要（完整 JSON 见 `docs/handoff/artifacts/W6-15/verify-rights-ledger.json`）：
```json
{
  "pass": true,
  "counts": {"package_files": 130, "matched": 130, "missing_in_package": 0, "files_not_in_ledger": 0, "hash_mismatches": 0, "size_mismatches": 0, "duplicates": 0, "incomplete_entries": 0},
  "clearance": {"baseline_assets_clear": 130, "record_only_removed": 4, "invalid": [], "ok": true},
  "third_party_licenses": {"exists": true, "bytes": 12180, "sha256": "c3de4d5e2f03cc9f0e55232dd2c0298cfe362e3ca09acd0b69de7eeb268b8715", "ok": true},
  "openrail_receipts": {"openrail_m_full": true, "openrail_pp_m_full": true, "weights_prefix_checks_all_match": true, "ok": true},
  "publish_tree": {"release_commit": "efbdd46a7f1e293e99862fe0fa92d02efb710552", "counts": {"total": 751, "matched": 751, "missing_in_tree": 0, "not_in_ledger": 0, "hash_mismatches": 0, "size_mismatches": 0, "invalid_status": 0, "unknown_category": 0}, "consistency_percent": "100.00%", "clearance": {"CLEAR": 504, "BLOCKED": 247, "REMOVED": 0}, "p0_count": 11, "sdxl_hits": [], "third_party_present": false, "endings_present": false, "ok": true},
  "w6_15": {"compliance_pass": false, "open_blockers": ["G-04", "G-06", "G-08"], "steam_ai_disclosure_status": "BLOCKED"}
}
```
- 线上探测：8 首 BGM + tiyuan-01 + intro-a-full/b-full 均 `200 audio/mpeg`；`/THIRD_PARTY_LICENSES.txt` 返回 `200 text/html`（23726 B SPA 回退，不是真实许可文本）。
- 音频比对：旧 4 首 Purple Planet 46s 片段 vs 线上 8 首最大相关 0.06；`bgm-6` vs `tiyuan-01` 相关 0.9873（同内容、不同 sha256）。
- `node --check scripts/verify-rights-ledger.mjs`、`node --check scripts/build-publish-tree-ledger.mjs`、`bash -n scripts/publish.sh` 全通过。
- **构建与 `release-check` 实测**：在干净 clone 执行 `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci` → `npm run build:all` → `node scripts/release-check.mjs`：**build exit 0；release-check 33 PASS / 0 FAIL，输出「全部通过」**。日志：`docs/handoff/artifacts/W6-15/build-all.log`、`docs/handoff/artifacts/W6-15/release-check.log`。构建生成的根目录 `yujian.js` 等未跟踪产物已清理，未改 `src/life.js`/`src/scenes.js`。
- **未跑 `publish.sh`、未部署**：发布树删除 BGM、带入 `endings`/`THIRD_PARTY_LICENSES.txt` 需由 lead 合入后执行并复验线上。

---

## 8. 改动文件

| 文件 | 性质 | 说明 |
|---|---|---|
| `THIRD_PARTY_LICENSES.txt` | 新增 | three.js/pixelfx/Vite/esbuild MIT + Noto OFL 全文 |
| `docs/packaging/L-02-rights-ledger.json` | 更新 | 130 条加 `clearance=CLEAR`；4 条 `REMOVED`；新增 `w6_15`（发布树统计/P0/blockers/许可/OpenRAIL/Steam/SDXL-LCM/字体图标/GLB） |
| `docs/packaging/L-02-rights-ledger.md` | 更新 | 更新顶部口径 + 新增 §11–§15（3 BLOCKED 处置、P0 BGM、发布树对账、证据摘要、复跑） |
| `docs/packaging/L-02-publish-tree-ledger.json` | 新增 | 发布树 751 文件逐文件台账（bytes/sha256/category/clearance/status/source/license/evidence/disposition） |
| `docs/packaging/asset-receipts/openrail/*` | 新增 | OpenRAIL-M/++ 全文、两份模型卡、`weights.json`、`SOURCES.md` |
| `docs/packaging/asset-receipts/h04r/*` | 新增 | H-04R prompts.json、REPORT_H-04R.md、base-sha256.txt |
| `docs/packaging/asset-receipts/audio/publish-tree-audio.json` | 新增 | 13 个发布树音频逐文件（sha256/字节/时长/线上/状态/来源/处置）+ Purple Planet/tiyuan 比对 |
| `docs/packaging/asset-receipts/steam-ai-disclosure-status.md` | 新增 | G-04 缺回执状态 + 提交口径/核对清单 |
| `scripts/verify-rights-ledger.mjs` | 更新 | clearance 校验、THIRD_PARTY/OpenRAIL 校验、`--publish-tree` 逐文件对账、SDXL 扫描、`--strict` |
| `scripts/build-publish-tree-ledger.mjs` | 新增 | 从发布树生成逐文件台账（分类/状态/处置） |
| `scripts/publish.sh` | 更新 | 同步 `THIRD_PARTY_LICENSES.txt`；资产目录白名单补 `endings` |
| `docs/packaging/P-24-rights-ledger.md`、`P-04-assets-ai-legal.md`、`K-20R-rights-ledger.md`、`P-28-audio-plan.md`、`P-02-steam-page.md`、`P-06-audio-voice.md` | 更新 | 加 W6-15 复核更新块/关键行，统一 BGM P0、G-01/G-02/G-04、第三方许可、TTS、字体/图标/插画口径 |
| `docs/handoff/artifacts/W6-15/*` | 新增 | 校验/生成输出、`build-all.log`、`release-check.log`（33 PASS / 0 FAIL）等原始证据 |

未改：`src/life.js`、`src/scenes.js`（热文件只读）；未改 `main`；未部署；未推发布树。

---

## 9. 提交与 push 证据

- 本地分支：`deliver/W6-15`
- 基线：`df151f0733ffdf13dd9b0cf81448916da5b4fdef`（代码 `d73fd8c`）
- 交付提交：`e9cf2299be34b986973184e37ad4533d157f554a`（`docs(W6-15): 合规收口——发布树逐文件台账、OpenRAIL/第三方许可取证、P0 遗留 BGM 处置`）
- push 结果：**成功**（首次尝试即成功，未遇 403）
  ```text
  To https://github.com/Hangee-AI/xiuxian-assist.git
   * [new branch]      HEAD -> deliver/W6-15
  ```
- `git ls-remote origin refs/heads/deliver/W6-15` 首次回填输出（回填本报告后会再推一次，最终 HEAD 以 `git ls-remote` 为准）：
  ```text
  e9cf2299be34b986973184e37ad4533d157f554a	refs/heads/deliver/W6-15
  ```
- token 仅通过临时 `GIT_ASKPASS` 脚本（`/tmp/askpass.sh`，按 Username/Password 分别返回）使用，未写入仓库/报告/remote URL；未推 `main`、未部署、未改发布树。
