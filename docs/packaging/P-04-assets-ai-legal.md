# P-04 · 资产台账 / AI 披露 / 第三方许可 / 隐私与 EULA 要点

> 2026-12-15 · 包装助手 · **第一版待反馈**
> 事实源：源码快照 HEAD `c27b90c`（只读镜像）+ 仓库内 `docs/` 记录。**素材文件本身（`assets/`、`public/`）不在快照里**，所以本台账的"文件"一列是代码引用路径与文档记录，实际文件大小/数量需 lead 在完整工作区核对（标「待核」的条目）。
> 这份文档同时是 P-02（Steam 页 AI 披露）与 P-01（README 授权段）的上游口径。**P-02 的披露文字必须与本文件 §2 一致。**

> **W6-15 复核更新（2026-12-18，优先于下文旧行）**：
> - **发布树 `efbdd46` / 线上音频**：仓库 `public/assets/voice/bgm/` 为 0，但发布树/线上实际有 8 首遗留 BGM（`bgm-1..6`、`battle`、`ending`，11,663,817 B = 11.12 MiB）+ `assets/music/tiyuan-01.mp3` + 2 段整段旁白（`intro-a-full/b-full`），全部 200。来源按 `scripts/make-bgm-library.py` 为旧版剪映导出件（不是 L-02 记录的 4 首 Purple Planet 46s 片段），无商用凭证 → **P0**；`tiyuan-01` 与 `bgm-6` 音频内容相同（相关 0.987）。**发行前必须下线或补授权**（详见 `L-02-rights-ledger.md §12`、`REPORT_W6-15.md`）。
> - **已闭环**：`THIRD_PARTY_LICENSES.txt` 已生成（three/pixelfx/Vite/esbuild MIT + Noto OFL 全文）并接入 `publish.sh`；OpenRAIL-M/++ 全文、模型卡、官方权重 sha256 已归档 `docs/packaging/asset-receipts/openrail/`；H-04R 底图/提示词已归档 `asset-receipts/h04r/`；发布树/基线 SDXL 0 命中。
> - **仍 BLOCKED**：Steamworks AI 披露表单回执（G-04，需用户/lead 提交）；法务/lead 对 OpenRAIL 与 AI 披露文本签收（G-08）；发布树旧 AI 素材（NPC 85 / CG 28 / 全景 22 / 妖兽 25 / 旧场景 8 / 视频 5 / Meowa 剑狱 39 等）生成记录与平台条款（P1）。
> - **口径**：AI 披露只说明使用了 AI/处理方式，**不等于授权已清**；不得对外称「全部素材已获商用授权」「BGM 已清权」。

---

## 0. 结论先看

| 项 | 结论 |
|---|---|
| 是否有需要披露的 AI 生成内容 | **有，且是主体**：文本、2D 图（全景/舆图/事件 CG/立绘）、3D 资产（部分）、旁白语音（TTS）、BGM（AI/合成系） |
| 是否有运行时 AI | **没有**。游戏内不调任何生成式模型；`src/` 里没有推理请求，唯一的历史遗留是 `docs` 记录的"3D 生成 API 本地 mock"（不在玩家侧） |
| 是否有真人配音 / 声音克隆 | **没有真人配音**。旁白为 TTS；**未发现声音克隆**，但 TTS 服务条款需确认（见 §5） |
| 最大风险 | ① BGM 曲源为剪映导出（商用授权未确认）② 豆包/即梦生成图与视频**做过去水印处理**（可能违反平台条款）③ `@manycore/aholo-*` SDK 许可不明 ④ 素材凭证（生成记录/账号/授权）未归档 |
| 上线前必做 | 见 §6（5 件事） |

---

## 1. 资产来源台账

### 1.1 2D 美术（AI 生成，主体）

| 资产 | 代码引用 / 记录 | 来源（工具） | 许可/授权状态 | 风险 | 需补动作 |
|---|---|---|---|---|---|
| 事件 CG 28 张 | `src/scenes.js` `CG_LIST`（28 项，主线 14 / 章节 4 / 其余按组）、`assets/cg/<name>.jpg` | 豆包 / 即梦（AI 文生图），提示词见 `docs/07-scene-images.md`、`docs/09-sect-map.md` | **未确认**（无生成记录、无平台商用条款归档） | AI 图版权归属依赖平台条款；若含可识别 IP 元素有下架风险 | 归档生成记录（时间、账号、提示词、原图），逐张留档；挑出可能撞 IP 的图替换 |
| 全景 22 张 | `src/pano.js`、`assets/pano/`；文档记录 22 张 / 约 15MB（deep-dive §2.1） | 豆包 / 即梦（2:1）；提示词 `docs/14-panorama-prompts.md`、`docs/15-location-panorama-prompts.md` | **未确认** | 同上；**且做过 OpenCV inpaint 去「豆包AI生成」水印**（`docs/24-report.md` §五-3、`scripts/clean-video.py` 同类做法） | **先确认平台条款是否允许去除生成标识**；若不允许，需重新生成或改用无水印导出；保留原始带水印文件 |
| 舆图 1 张 + 场景图 | `src/scenes.js` `SCENES.*.img` = `assets/scenes/gate.jpg`、`sect-map-hi.jpg` 等 | 豆包 / 即梦 | 未确认 | 同上 | 同上 |
| 人物立绘 33 张 | `assets/npc/`（`src/scenes.js` 引用）；文档记录 33MB（deep-dive §2.1）；`app-version.json` v10 说明"新增 33 张人物立绘（随机不撞脸）" | 豆包（3:4 白底立绘），提示词 `docs/20-npc-prompts.md`；`docs/24-report.md` 记录"白底去背 → 立绘"，工具 `tools/cutout.py` | 未确认 | 同上；**抠图/去背本身不改版权归属，但生成记录仍要留** | 同上；逐人确认无真人肖像 |
| 妖兽/画谱卡 | `assets/beasts/`（7 处引用） | 同上 | 未确认 | 同上 | 同上 |
| 标题背景 | `assets/gate-v2.jpg` 兜底 + `gate-lite.webp`（`GAME_RELEASE_OPTIMIZATION.md` §3.2 记录） | AI 生成（豆包系）+ 后处理 | 未确认 | 同上 | 同上 |
| 心渊素材 | `assets/abyss/`（`src/abyss/assets.js` `BASE`） | 混合（AI 图 + 程序化） | 未确认 | 同上 | 同上 |

### 1.2 3D 资产

| 资产 | 代码引用 / 记录 | 来源 | 许可/授权状态 | 风险 | 需补动作 |
|---|---|---|---|---|---|
| 后山秘境五景（`shijing.html`） | `src/shijing.js` 文件头：**几何、贴图、天空、水面、粒子、音效全部程序化生成，不加载任何外部模型/贴图/音频** | three.js 代码生成（原创） | **干净**（无第三方素材） | 无 | 无需动作；对外可强调"纯代码 3D" |
| 后山 hub + 秘境四图 GLB | `src/backhill/`、`src/secret-realm/maps/`、`assets/*/`；文档记录 250+150+138+33MB（deep-dive §2.1，待核） | Aholo Lux3D（`@manycore/aholo-sdk-lux3d`，`scripts/gen-prop.mjs`/`gen-world.mjs`/`gen-character.mjs`）；另有 `docs/34-asset-inventory.md` 记录的 20 个 `textured (n).glb` | **未确认**（生成平台条款未归档；`textured (n).glb` 的原始产出渠道仅记"从 Downloads 下的一批"） | 平台条款 + 来源不明文件 | 逐件登记：由哪个工具/账号/批次生成；来源不明的（`textured (n).glb`）**要么留凭证要么替换** |
| 3DGS 场景（`walk.html`、`viewer.html`） | `@manycore/aholo-viewer` | Aholo 3DGS | **未确认**（SDK 许可不明） | **不要作为商店页主视觉/宣传素材**（deep-dive §2.3） | 只作技术演示；宣传不外发 |

### 1.3 字体

| 资产 | 代码引用 | 许可 | 状态 | 需补动作 |
|---|---|---|---|---|
| Noto Serif SC 子集 `NotoSerifSC-subset.woff2` | `src/fonts.js`（注入 `@font-face`，`font-family: Lingxu Serif`） | SIL Open Font License 1.1（`assets/fonts/LICENSE-NotoSerifSC.txt`，**该目录不在快照**） | **已清**（文档与代码注释一致） | ① 打包时把 OFL 文本一并放进 `dist/` 与安装目录（OFL 要求保留许可声明）② 确认子集化后仍保留字体名/许可声明 ③ 若将来加其它字体，逐款登记 |

### 1.4 音频

| 资产 | 代码引用 | 来源 | 许可/授权状态 | 风险 | 需补动作 |
|---|---|---|---|---|---|
| BGM 6 首（日常/舆图）+ battle + ending | `src/bgm.js`：`assets/voice/bgm/bgm-1..6.mp3`、`battle.mp3`、`ending.mp3`（另 `bgmPick` 随机/指定） | `scripts/make-bgm-library.py` 文件头：**把「剪映」导出的音乐处理成线上曲库**（响度统一、循环淡入淡出、112kbps） | **未确认 / P0（发布树 8 首仍在线上）** | **最高风险项**：剪映自带音乐/模板曲的商用范围有限制，且平台曲库授权不等于游戏内商用授权 | **W6-15**：发布树 `efbdd46`/线上 8 首均 200（11.12 MiB）；按 L-02 §12 立即下线或由用户补授权；不要声称是已购 Purple Planet（与那 4 首片段相关性 <0.06） |
| 心渊 BGM（双层） | `assets/abyss/`（`src/abyss/assets.js`） | 发布树 `assets/music/tiyuan-01.mp3` 存在（2,620,021 B）；与 `bgm-6` 同音频内容（相关 0.987），来源未注明 | **未确认 / P0** | 同上 | W6-15：随 `bgm-6` 一并下线或补来源/授权 |
| 开场旁白 6 句（`intro-a-1..3`、`intro-b-1..3`）+ 整段 `intro-a-full/b-full` | `src/pano.js`：`assets/voice/intro-*.mp3`；无文件时回退现场合成音 | 发布树实际存在 `intro-a-full.mp3`（69,371 B）/`intro-b-full.mp3`（96,251 B）；`scripts/make-narration.py` 用 edge-tts `zh-CN-YunjianNeural` 只产出分句 | **未确认 / P0-P1** | TTS 音色的商用条款、是否允许用于游戏发行；不得用真人声音克隆（**当前未发现**） | W6-15：补 TTS 服务/音色商用条款与生成记录，或替换/移除（移除后回退字幕+系统语音） |
| 环境音 `intro-amb.mp3`（山风+远钟） | `src/pano.js` | `scripts/make-ambient.py`：numpy 合成（棕噪声/松涛/远钟，固定 seed 11，64s 循环） | **自有代码生成，可商用** | 无（建议完整环境复跑留存记录） | 保留；已在发布树（768,670 B） |
| SFX（剑击/暴击/钟声/翻页等） | `src/audio.js`：**全部 WebAudio 现场合成，零素材文件** | 原创代码合成 | **干净** | 无 | 无需动作；可在商店页写"音效为程序合成" |
| 剑狱/心渊音效 | `src/dungeon*`、`src/abyss/` 复用 `audio.js` 音色约定 | 同上 | 干净 | 无 | 无 |

### 1.5 视频

| 资产 | 代码引用 | 来源 | 许可 | 风险 | 需补动作 |
|---|---|---|---|---|---|
| 开场视频 2 段（`intro-a.mp4`、`intro-b.mp4`）+ 海报 | `src/main.js`、`src/pano.js`；`docs/12-intro-video.md` 记录 `intro.mp4` 1280×560 / 3.1MB / 241 帧 | 豆包视频生成 | **未确认** | **水印已裁掉/擦掉**（`docs/12-intro-video.md`「水印是怎么去掉的」：裁上下 85/75 像素；`scripts/clean-video.py` 为 OpenCV inpaint 版本） | 确认平台条款；保留原始带水印母版；若条款禁止，重新生成无水印授权版本 |

### 1.6 代码与依赖

见 §3。

---

## 2. Steam AI 生成内容披露（建议口径）

Steam 自 2024-01 起要求披露"游戏内与宣传素材中的预生成/实时生成 AI 内容"。本项目**没有实时生成**，全部属于"预生成"（pre-generated）。建议按下面这段口径（P-02 直接引用，不另写）：

> **AI 生成内容披露（中文，商店页用）**
> 本作在开发中使用了生成式 AI 工具，全部内容在发售前生成完毕，游戏运行时不调用任何 AI 模型：
> - **文本**：事件卡、人物对话与叙述文本由生成式 AI 辅助起草，再由开发者逐条改写、审校。
> - **图像**：场景全景、舆图、事件 CG、人物立绘、部分道具贴图为 AI 生成图像，经人工挑选与后期处理。
> - **音频**：背景音乐与部分环境音为 AI/程序化生成或素材处理；开场旁白为语音合成（TTS），**不含真人配音，也不含对真人声音的克隆**。
> - **视频**：开场动画为 AI 生成视频，经剪辑与画幅处理。
> - **3D**：后山秘境五景的场景、贴图与音效由代码程序化生成（非 AI 模型输出）；后山 hub 与秘境四图的部分 3D 资产由 AI 3D 生成工具产出。
> 以上内容不涉及对在世艺术家具体作品的模仿，也不含第三方 IP 角色。

> **AI-Generated Content Disclosure (EN)**
> This game uses generative AI tools during development. All such content is pre-generated; the game does not call any AI model at runtime. Text is AI-drafted and human-edited. Panorama art, maps, event CGs, character portraits and some prop textures are AI-generated images with human curation and post-processing. Background music and some ambience are AI-generated or processed; opening narration is synthesized speech (TTS) — there is no human voice acting and no voice cloning of any real person. The opening cinematic is AI-generated video, edited and re-framed. The five "backhill" 3D scenes are procedurally generated by code; some hub/realm 3D assets come from an AI 3D generation tool. No living artist's specific work is imitated and no third-party IP characters are included.

**措辞纪律**

- 只写"AI 辅助/生成"，**不写"AI 绘制/全部 AI 生成"**（避免与人工改写的事实不符）。
- 明确"运行时不调用 AI"——这句对我们有利，也符合事实（`src/` 无推理调用）。
- 明确"无真人配音、无声音克隆"——目前是事实（`scripts/gen-voice.mjs` 只走 TTS）。
- **不要**写"已获全部商用授权"之类未经确认的话。

---

## 3. 第三方依赖与许可清单

依据 `package.json`（快照唯一权威）：

| 包 | 版本 | 用途 | 许可 | 状态 |
|---|---|---|---|---|
| `three` | ^0.170.0 | 3D 渲染（后山秘境五景、hub、秘境四图） | **MIT** | W6-15：MIT 全文已入 `THIRD_PARTY_LICENSES.txt`；发布树待 lead 重建带入 |
| `vite` | ^5.4.11（dev） | 构建 | **MIT** | 仅构建期，不进运行包；全文已入 `THIRD_PARTY_LICENSES.txt` |
| `esbuild` | ^0.28.2（dev） | 打包 | **MIT** | 仅构建期；全文已入 `THIRD_PARTY_LICENSES.txt` |
| `pixelfx` | vendored / pfx-lite.js | 剑狱像素特效 | **MIT** | W6-15：`vendor/pixelfx/LICENSE` 全文已入 `THIRD_PARTY_LICENSES.txt` |
| `@manycore/aholo-sdk-asset` | ^1.3.0 | Aholo 资产 SDK（`scripts/gen-*.mjs` 用） | **MIT（package-lock 元数据）** | 仅开发期使用；**不进运行包** |
| `@manycore/aholo-sdk-lux3d` | ^1.9.0 | Lux3D 资产生成 | **MIT（package-lock 元数据）** | 同上 |
| `@manycore/aholo-sdk-world` | ^1.4.0 | 世界生成 | **MIT（package-lock 元数据）** | 同上 |
| `@manycore/aholo-viewer` | ^1.12.0 | 3DGS 查看器（`walk.html`/`viewer.html`） | **MIT（package-lock 元数据；上游全文未归档）** | 当前发布树不含 walk/viewer；若后续进发行包，须补上游许可全文 |

**待补**

1. 生成 `THIRD_PARTY_LICENSES.txt`：三条款全文（three / vite / esbuild）+ 字体 OFL 全文 + 其它确认后的 SDK 条款。
2. 确认 `walk.html` / `viewer.html` / `model.html` 是否进 Steam 包：**建议不进**（技术演示，且 SDK 许可不明）。
3. 若 Electron 桌面壳上线（K-02），另需 Electron（MIT）、electron-builder（MIT）条款与 Chromium 的 BSD 声明。

---

## 4. 隐私与数据说明（可直接进 EULA / 隐私政策要点）

现状（代码可查）：

- 存档只写浏览器 `localStorage`，主键 `lingxu.save.v1`（`src/save-keys.js`，含 `migrateSave` 迁移）。
- 无账号、无登录、无支付、无联机、无服务端存档。
- **无遥测、无统计 SDK、无广告 SDK**（`package.json` 无相关依赖；`src/` 无上报请求）。
- 不采集个人信息；玩家自填的"道号/名字"只存在本地存档里。
- 外链：仓库代码内未见第三方跟踪脚本；若将来接入 Steam 成就/云存档，属于平台侧数据（Valve 隐私政策覆盖）。

建议的隐私政策要点（中文草案，供 lead 与法务定稿）：

1. 本游戏不收集、不上传任何个人数据；全部进度保存在本机。
2. 删除游戏目录或清除浏览器站点数据即删除存档，无法找回；建议玩家自行备份。
3. 桌面版（若上线）会在本机 `userData` 目录保存存档与日志；**不自动上传**。
4. 若加入崩溃日志/更新检查，须在设置里明示并可关闭（当前**没有**）。
5. 联系方式与数据删除请求渠道：（待定，需 lead 给正式邮箱）。

EULA 要点（草案）：

- 授权范围：单机、个人使用；禁止反编译/再分发素材。
- 第三方组件：随包附 `THIRD_PARTY_LICENSES.txt`；字体按 OFL 保留声明。
- AI 生成内容：按 §2 口径披露；不承诺"完全无 AI"。
- 内容分级：含打斗、死亡、旧伤等情节，建议 12+（deep-dive §8.5 口径）。

---

## 5. 风险清单（按严重度）

| # | 风险 | 证据 | 后果 | 处理 |
|---|---|---|---|---|
| R1 | **BGM 曲源为剪映导出** | `scripts/make-bgm-library.py` 文件头 "把剪映导出的音乐处理成" | 商用授权不足 → 下架/索赔 | 逐首查来源；无授权即替换为可商用曲库并留凭证 |
| R2 | **AI 生成图/视频去水印** | `docs/12-intro-video.md`「水印是怎么去掉的」（裁切）；`docs/24-report.md` §五-3（OpenCV inpaint）；`scripts/clean-video.py` | 违反生成平台用户协议 → 账号/素材风险；被举报后商店下架 | 先读平台条款；不合规则重新生成或购买商用授权；**保留原始带水印母版**作为来源证明 |
| R3 | **TTS 音色商用权未确认** | `scripts/gen-voice.mjs` 支持硅基流动/火山/Azure | 旁白可能不可商用 | 确认实际服务与音色条款；必要时换音色或真人录制 |
| R4 | **`@manycore/aholo-*` 许可不明** | `package.json`；`walk.html` 运行期加载 viewer | 再分发风险 | 确认 SDK 条款；**技术演示页不进发行包** |
| R5 | **来源不明的 3D GLB** | `docs/34-asset-inventory.md`（20 个 `textured (n).glb`，仅记"从 Downloads 下的一批"） | 权属不清 | 逐件补凭证，补不到就替换（后山秘境五景为纯代码，可作替代方案） |
| R6 | **素材凭证缺失** | 仓库无 `docs/` 级授权台账、无生成记录目录 | 被质疑时无法举证 | 建 `docs/packaging/asset-receipts/`（不入公开镜像），按 §1 表逐项挂凭证 |
| R7 | 字体 OFL 声明未随包 | `src/fonts.js` 有注释，但快照无 `assets/fonts/` | 违反 OFL 的声明保留要求 | 打包时把 OFL 全文与版权行放进 `dist/` 与安装目录 |
| R8 | 未做 AI 披露 → Steam 审核风险 | 当前无任何披露文件 | 商店页被退回 | 用 §2 口径填 Steam 的 AI 披露表单（商店页 + 游戏内都要能对上） |

---

## 6. 上线前必须做的 5 件事（W6-15 更新状态）

1. **清 BGM（P0，未完成）**：发布树/线上仍有 8 首遗留剪映导出 BGM + `tiyuan-01`；**立即下线**（`src/bgm.js` 回退合成古琴）或由用户补商用授权；产出 `docs/packaging/asset-receipts/audio/publish-tree-audio.json`（已产出，状态 BLOCKED）。
2. **查去水印合规（P1，未完成）**：确认豆包/即梦条款对"去除生成标识"的态度；不合规则重做全景 22 张 + 开场视频 2 段；保留原始文件。
3. **TTS 定音色（P0-P1，未完成）**：发布树实际有 `intro-a-full/b-full`；补 TTS 服务/音色商用条款与生成记录，或替换/移除。
4. **出两份清单**：`THIRD_PARTY_LICENSES.txt` **已生成**（three/pixelfx/Vite/esbuild MIT + Noto OFL 全文；已接入 `publish.sh`，待 lead 重建发布带入）；OpenRAIL 全文/模型卡/权重已归档 `asset-receipts/openrail/`；`AI-DISCLOSURE.md` 仍以 P-02 Q7 / 本文件 §2 / `src/legal-config.js` 为准（Steamworks 提交回执 **BLOCKED**）。
5. **隐私/EULA 定稿（待用户）**：按 §4 起草，补正式联系邮箱与生效日期，交给 lead 与法务过一遍；Steam 隐私问卷一并填。

---

## 7. 待 lead 定

1. **剪映 BGM 的实际来源**：是否有购买记录？没有的话是否接受替换（会影响 P-03 预告片的音轨选择）。
2. **去水印的法律判断**：本文件只列风险，不做法律结论；若 lead/法务认为风险可接受，需在台账里写明依据。
3. **`walk.html` / `viewer.html` / `model.html` 是否进发行包**：建议不进（SDK 许可不明、且属技术演示）。
4. **AI 披露用"辅助"还是"部分内容由 AI 生成"**：两句都在事实范围内，但审核尺度不同；本文件按"AI 辅助生成 + 逐项列明"写，P-02 沿用。
5. **客服邮箱与生效日期**：§4 需要真实邮箱，我不能编。
