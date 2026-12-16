# A-21 · 待用户 / lead 提供清单（F-07）

> 2026-12-16 · 基线 `origin/main` @ `e9d7e94`（本轮 clone 实测）
> 用途：把「仓库里查不到、只能由人或平台补」的材料单独列成一张可执行提料单。
> 边界：**本文只管缺口与取证要求，不是完整授权台账**。完整台账由 P-24 卡做（`P-24-rights-ledger.md`）；资产现状与逐条判定见 [A-21-rights-ledger.md](./A-21-rights-ledger.md)。
> 口径：不虚构授权状态。查不到就写「待提供」；不把「平台能下载」写成「可商用」；不做法律结论。

---

## 0. 怎么用这张单

1. 一行 = 一个**可验收的材料包**。拿到后按 §4 的字段落盘到 `docs/packaging/asset-receipts/`（该目录在完整工作区，不进公开镜像）。
2. 判定只用四问：**哪来的 / 能不能商用 / 要不要署名 / 有没有证据**。四问都能答，才算「已确认」。
3. 「影响审核项」列只写已确认存在的审核环节：
   - **Steam 内容调查**：生成式 AI 的预生成 / 实时生成披露（[Steamworks 官方页](https://partner.steamgames.com/doc/gettingstarted/contentsurvey?l=schinese)）；
   - **Steam 商店页素材审核**：商店图 / 视频 / 截图本身的权属与署名；
   - **版权投诉 / 下架（DMCA）**；
   - **中国大陆分发（Web / 4399）· AIGC 标识**：若面向中国大陆传播生成合成内容，需关注《人工智能生成合成内容标识办法》（国信办通字〔2025〕2 号，2025-09-01 施行，[gov.cn 原文](https://www.gov.cn/zhengce/zhengceku/202503/content_7014286.htm)）第七条、第九条；
   - **第三方许可声明**：随包 `THIRD_PARTY_LICENSES.txt`（MIT / OFL / Fab EULA 等）。
4. 风险等级沿用 A-21：**高**＝可能阻断上架或引发投诉；**中**＝上架前应补齐；**低**＝记录即可。

---

## 1. P0 · 四类关键缺口

### 1.1 主曲库 8 首（日常 6 + 斗法 + 结束语）

仓库已知（可确认的部分）：
- 代码要 8 首：`src/bgm.js:16-19`（`bgm-1..6` + `battle` + `ending`）。
- 生成脚本只映射 **7 项**：`scripts/make-bgm-library.py:18-26`，源目录写死为 `C:\Users\18007\Music`，源文件名 `11月9日(1).mp3`、`(2)`、`(3)`、`(5)`、`(6)`、`战斗.mp3`、`结束语.mp3`。
- 文件头写明「把**剪映**导出的音乐处理成线上曲库」——这是加工方式，**不是授权凭证**。
- `bgm-6` 没有任何映射；`scripts/slim-manifest.json` 里 `bgm-6.mp3` 与心渊曲 `tiyuan-01.mp3` 的 `out` 都是 **2,620,021 字节**，疑为同一文件（见 §1.2）。

| # | 资产 | 仓库已知 | 需要什么材料 | 影响审核项 | 风险 |
|---|---|---|---|---|---|
| B-1 | `bgm-1.mp3` ← `11月9日(1).mp3` | 剪映导出 → 转码 | ① 原曲名 / 曲库页链接；② 剪映会员或单曲购买记录（订单号 / 截图）；③ 导出当时的**商用授权条款快照**（是否允许游戏内商用、是否需署名）；④ 导出日期 | Steam 内容调查（素材来源）；版权投诉 | 高 |
| B-2 | `bgm-2.mp3` ← `11月9日(2).mp3` | 同上 | 同上 | 同上 | 高 |
| B-3 | `bgm-3.mp3` ← `11月9日(3).mp3` | 同上 | 同上 | 同上 | 高 |
| B-4 | `bgm-4.mp3` ← `11月9日(5).mp3` | 同上 | 同上 | 同上 | 高 |
| B-5 | `bgm-5.mp3` ← `11月9日(6).mp3` | 同上 | 同上 | 同上 | 高 |
| B-6 | `bgm-6.mp3` | **无映射、无来源记录**；字节数与 `tiyuan-01.mp3` 相同 | ① 该文件从哪来；② 是否为 `tiyuan-01` 的副本；③ 若是独立曲目，按 B-1 补四项；④ 若查不到，直接删该曲或换成已授权曲 | Steam 内容调查；版权投诉 | 高 |
| B-7 | `battle.mp3` ← `战斗.mp3` | 剪映导出；`setMode` 在 `src/bgm.js:544` | 同 B-1；另确认是否真的会播（当前 `src/` 无 `setMode` 调用） | 同上 | 高 |
| B-8 | `ending.mp3` ← `结束语.mp3` | 剪映导出；`playEnding` 在 `src/bgm.js:573` | 同 B-1 | 同上 | 高 |

**拿到什么算清**：每首都有「曲名 + 授权类型 + 商用结论 + 凭证文件 + 是否需要署名」；缺任意一项，该曲按「不可商用」处理。

### 1.2 心渊 2 首

| # | 资产 | 仓库已知 | 需要什么材料 | 影响审核项 | 风险 |
|---|---|---|---|---|---|
| B-9 | `assets/music/tiyuan-01.mp3` | `src/abyss/audio.js:95-104` 双层配乐（探索层）；仓库**无生成脚本、无来源文档** | ① 曲名 / 来源（自制 / AI / 曲库）；② 若 AI：平台、账号、生成日期、条款；③ 若曲库：订单 + 商用条款；④ 与 `bgm-6` 是否同一文件 | Steam 内容调查；版权投诉 | 高 |
| B-10 | `assets/music/battle.mp3` | 同上（战斗层）；与主曲库 `battle.mp3` 同名不同目录 | 同上；另确认发布目录是否实际包含（`slim-manifest` 无 `dist-share/assets/music/battle.mp3` 条目） | 同上 | 高 |

**旁证**：`scripts/slim-manifest.json` 的 `dist-share/assets/music/tiyuan-01.mp3` = `{out: 2620021}`，与 `dist-share/assets/voice/bgm/bgm-6.mp3` 完全同值。

### 1.3 开场视频 2 段（裁切 / 遮水印）

仓库已知：
- 代码：`src/main.js:626,635`、`src/pano.js:1872,1884` 播 `assets/video/intro-a.mp4`、`intro-b.mp4`；时长 8s + 12s（`docs/release-grade-deep-dive.md:109` 记 1.8MB / 2.7MB）。
- 去水印事实：`docs/12-intro-video.md:18-25` 记录「豆包 AI 生成」水印在 241 帧里两条固定带，做法是**裁掉上下各 85 / 75 像素**；`scripts/clean-video.py` 是 OpenCV inpaint 版本（默认框 `1035,645,1280,720`，并用 `-an` 丢弃音轨）。
- 另：`docs/29-step-by-step-assets.md:80-112` 要求 4 段过场用 **Aholo LuxReal** 文生视频，并写「原文件别剪别转码，水印我来裁」。

| # | 资产 | 仓库已知 | 需要什么材料 | 影响审核项 | 风险 |
|---|---|---|---|---|---|
| V-1 | `assets/video/intro-a.mp4` | 豆包生成；裁切去水印；是否经 `clean-video.py` 未确认 | ① **原始带水印母版**（未裁未擦）；② 生成平台 / 账号 / 生成日期 / 任务 id；③ 生成当时的条款快照：是否允许商用、是否允许去除生成标识；④ 若按《标识办法》第九条走「无显式标识导出」，需有用户协议 + 平台留日志的说明 | Steam 内容调查（AI 视频）；商店页视频审核；AIGC 标识；版权投诉 | 高 |
| V-2 | `assets/video/intro-b.mp4` | 同上 | 同上 | 同上 | 高 |

**附带确认**：视频是否带音轨。`scripts/clean-video.py:36` 用 `-an`，若最终文件由该脚本产出则**无音轨**；若不是，需说明音轨来源（否则记 `A-20` 未确认）。

### 1.4 全景 pano 22 张（OpenCV inpaint 去水印）

仓库已知：
- 数量 22 张 / 约 15MB：`docs/release-grade-deep-dive.md:109`。
- 工具与去水印：`docs/24-report.md:84-85`「AI 出图（豆包）… 去水印：不裁边，用 OpenCV inpaint 擦掉『豆包AI生成』，保留 2:1 构图」。
- 提示词文档明确写「无人物面孔、无文字、**无水印**」（`docs/15-location-panorama-prompts.md:7`），即初始就要求无标识输出；实际是否由平台「无标识导出」通道给出，仓库无记录。

| # | 资产 | 仓库已知 | 需要什么材料 | 影响审核项 | 风险 |
|---|---|---|---|---|---|
| P-1 | `assets/pano/*.jpg`（22 张） | 豆包 / 即梦 2:1；inpaint 擦标识 | ① 逐张清单（文件名 / 对应地点 / 生成日期）；② **原始带水印图**；③ 平台账号 + 条款快照（是否允许商用、是否允许去标识）；④ 若平台提供「无显式标识导出」，给出该导出的记录与用户标识义务说明 | Steam 内容调查（AI 图）；商店页截图审核；AIGC 标识；版权投诉 | 高 |

**拿到什么算清**：22 张能一一对应「原图 ↔ 成图 ↔ 生成记录 ↔ 条款」；不能逐张给的，至少给「同一批次 + 同一账号 + 同一条款」的批次证明。

### 1.5 GLB（按来源分 4 组）

> 代码引用口径：`src/` 与根 HTML 共 **32 个具体路径 + 1 个模板**（`src/petal3d/assets.js` 的 `glb/${name}.glb`），其中 `abyss/` 前缀别名 3 个；A-21 原记「45 个路径」含别名与旧件，本轮按具体路径逐条列（见台账 §3.2）。

#### 1.5.1 Aholo Lux3D 生成（7 件，有脚本 / 有 taskId）

| # | 资产 | 仓库已知 | 需要什么材料 | 影响审核项 | 风险 |
|---|---|---|---|---|---|
| G-1 | `gate.glb` / `alchemy.glb` / `sword.glb` / `realm.glb` / `tribulation.glb` | `scripts/gen-prop.mjs:1-20` 明确 5 个节点 id 与产物 `public/assets/<id>.glb` | ① 每件 taskId + 生成日期；② Aholo 账号与积分订单；③ Aholo 平台条款快照（商用 / 再分发 / 是否需署名）；④ 概念图来源（豆包 / 即梦）与生成记录 | Steam 内容调查（AI 3D）；版权投诉 | 高 |
| G-2 | `hero.glb` 及变体（`hero-v1` / `hero.prev` / `hero-char1` / `models/char1-model` / `models/heromask-lite`） | `scripts/gen-character.mjs:1-14`；`docs/24-report.md:68` 记 textTo3d `4876237` → autoRig `4876364` → retarget `4876622` | ① 上述 3 个 taskId 的截图 / 任务页；② 各变体与主文件的派生关系；③ Aholo 条款；④ 动作重定向所用 Idle/Walk 片段的来源（是否 Aholo 内置库） | 同上 | 高 |
| G-3 | `tower.glb` / `tower-low.glb` | `scripts/gen-tower-low.mjs:1-3`（imgTo3d G1 15 万面）；`docs/30-tower-and-realm-prompts.md:36-50` | ① taskId + 日期；② 概念图来源；③ Aholo 条款；④ `tower.glb` 原版（30 万面）是否进包 | 同上 | 高 |

#### 1.5.2 `textured (n).glb` 原始批次（20 件）

| # | 资产 | 仓库已知 | 需要什么材料 | 影响审核项 | 风险 |
|---|---|---|---|---|---|
| G-4 | 20 个 `textured (n).glb`（其中 8 个改名件在代码里被引用：`pillar-broken` / `pillar-tall` / `pillar-fallen` / `rubble-pile` / `wall-niche` / `stele` / `banner` / `gate-ruin`） | `docs/34-asset-inventory.md:1-40`：原始文件在 `C:\Users\18007\Downloads\`，只记「从 Downloads 下的一批」；`lantern-stone` / `bones-armor` / `sword-giant` 三个改名件在 HEAD 代码中**无引用** | ① 下载页 URL / 平台名 / 作者；② 授权类型（免费 / 购买 / CC）；③ 是否 AI 生成（决定 Steam AI 披露）；④ 20 件的完整清单与当前用途；⑤ 若为第三方模型：EULA 是否允许游戏内再分发 | Steam 内容调查（是否 AI 3D）；版权投诉；第三方许可声明 | 高 |

#### 1.5.3 心渊 GLB（9 件）

| # | 资产 | 仓库已知 | 需要什么材料 | 影响审核项 | 风险 |
|---|---|---|---|---|---|
| G-5 | `shade` / `sword` / `spider` / `boss` / `gate` / `pillar-a` / `banner` / `stele` / `lantern`（`src/abyss/assets.js:8-16`） | 仓库**无生成脚本、无文档**；与 §1.5.2 的改名件疑同源但无映射表 | ① 逐件来源（Aholo / textured 批次 / 其他）；② 与 1.5.2 的对应关系；③ 若 AI：taskId + 条款；④ 若第三方：授权凭证 | 同上 | 高 |

#### 1.5.4 风回原 petal3d 5 件（其中 3 件由 Fab 烘焙）

| # | 资产 | 仓库已知 | 需要什么材料 | 影响审核项 | 风险 |
|---|---|---|---|---|---|
| G-6 | `glb/beech.glb`、`glb/rocks.glb`、`glb/grass.glb`、`glb/wildgrass.glb`、`glb/forestfloor.glb` | `src/petal3d/assets.js:23`；`scripts/bake-mega-glb.mjs:15-19` 明确 `beech` ← `Realistic_Beech_Tree_3D_Vegetation-b9989d64`、`rocks` ← `Cliff_Rock_Boulder_Field-31a6384e`、`grass` ← `Grass_Clumps-e6d0a66a`（均 Fab 包） | ① 3 件烘焙件的 Fab 订单 / 许可档位（并见 §2.1）；② `wildgrass` / `forestfloor` 的来源脚本或路径；③ 是否随发行包发布（`publish.sh` 只发 `petal2d`，`petal3d` 为仓库页） | 第三方许可声明；版权投诉 | 中 |

### 1.6 旁白 TTS

仓库已知：
- 生成脚本 `scripts/make-narration.py:11-22`：`edge_tts`，音色 `zh-CN-YunjianNeural`，`rate -18%`、`pitch -22Hz`，输出 `intro-a-1..3` / `intro-b-1..3`。
- 代码只播整段：`src/pano.js:1879,1891` 找 `intro-a-full.mp3` / `intro-b-full.mp3`；**没有任何代码引用 6 个分句文件**（全仓库检索 `intro-a-1` 等 0 处）。
- 备选服务：`scripts/gen-voice.mjs:1-22` 支持硅基流动 CosyVoice2 / 火山引擎 / Azure 三选一，但仓库无使用记录。
- `scripts/slim-manifest.json` 的 `dist-share/assets/voice/` 只有 `intro-amb.mp3`（768,670 字节），**无 `-full`、无 `-1..3`** → 打包时发布目录里这些旁白文件不存在。
- 结论（可核对）：当前仓库能证明的线上路径是「找 `-full` → 不存在 → 回退 `speak('')` → 只剩字幕」，不能对外称「有配音」。

| # | 资产 | 仓库已知 | 需要什么材料 | 影响审核项 | 风险 |
|---|---|---|---|---|---|
| T-1 | `intro-a-full.mp3` / `intro-b-full.mp3`（若存在） | 代码期望；仓库无生成脚本产出 | ① 文件是否真实存在（完整工作区路径 + 大小 + sha256）；② 由哪家 TTS / 哪个音色生成；③ 服务账号与**商用条款快照**（合成语音用于商业游戏是否允许）；④ 是否付费订阅（免费接口通常不含商用授权）；⑤ 6 个分句文件是否也要随包 | Steam 内容调查（TTS 是否算 AI）；版权 / 声音权投诉；平台条款 | 高 |
| T-2 | `intro-a-1..3` / `intro-b-1..3`（6 个） | 脚本会生成；代码未引用 | ① 是否已生成；② 若随包，按 T-1 补条款；③ 否则明确「不随包」并移除生成脚本的歧义 | 同上 | 中 |

---

## 2. 本轮新发现（A-21 未覆盖，同样需要材料）

### 2.1 Fab / Megascans 实际在用（15 个包）

仓库已知（这次是**代码引用**，不是采购清单）：
- `scripts/copy-mega.py:1-10` 从 `C:\古风\megascans\VaultCache\FabLibrary` 复制到 `public/assets/mega`。
- `src/secret-realm` 31 处 `mega/` 引用（如 `src/secret-realm/core.js:424-428`、`src/secret-realm/maps/jianzhong.js:42-47`）；`src/backhill/main.js:2212`；`scripts/build-jindeng.mjs:33-34`；`scripts/build-secret-realm.mjs:73`。
- 15 个包：`Ancient_Temple_Jungle_Roots-b8621abc`、`Ancient_Temple_Stairs-3b79f3b7`、`Cliff_Rock_Boulder_Field-31a6384e`、`Dead_Tree-32d7481a`、`Dead_Tree_Stump-e74682c8`、`Forest_Floor-95f47239`、`Game_ready_grass-ce4a3934`、`Granite_Rock_Face-6896fe23`、`Grass-2f4c8d27`、`Grass_Clumps-e6d0a66a`、`Medieval_Sword-c4ebfb22`、`Old_Gravestone-656f0685`、`Realistic_Beech_Tree_3D_Vegetation-b9989d64`、`Stone_Pillar-15ef9b82`、`Wild_Grass-50d9a417`。
- Fab EULA 的关键点（[官方 EULA](https://www.fab.com/eula)）：游戏等 Project **可以把 Content 作为依赖随包分发**，但必须限制终端用户从 Project 中提取；**不得单独分发 Content**；许可分 Personal / Professional 档，近 12 个月数字内容业务总收入超过 10 万美元只能买 Professional 档。

| # | 资产 | 仓库已知 | 需要什么材料 | 影响审核项 | 风险 |
|---|---|---|---|---|---|
| F-1 | 上述 15 个 Fab 包（含烘焙进 `beech/rocks/grass.glb`） | 代码在用；无订单 / 无许可档位记录 | ① Fab 账号与**每包的订单 / 许可档位**（Personal 还是 Professional）；② 购买或领取日期；③ 各包 EULA 的额外限制（是否禁止游戏内使用 / 是否需署名）；④ 是否存在「不得再分发原始文件」的包，需要排除 raw gltf 随包 | 第三方许可声明；版权投诉；Steam 商店页素材审核 | 高 |

### 2.2 剑狱（`dungeon.html`）内嵌 Meowa 素材

仓库已知：
- `scripts/build-meowa-manifest.py:1-10` 汇总 `assets/meowa`（武器 / Boss 立绘 / 角色 / 图标 / 5 张章节 CG）→ `scripts/embed-meowa-art.py:1-25` 压成 WebP 写入 `window.MEOWA_ART`。
- `dungeon.html` 内有 **40 个 `data:image/webp;base64` 内嵌图**，并引用 `cg_prologue` / `cg_s2..s4` / `cg_end` 5 个 CG 键；`docs/packaging/P-03-trailer-storyboard.md:6` 与 `P-15` 确认 `/dungeon` 已上线。
- Meowa 官方条款（[Generated Assets Terms](https://meowa.ai/terms)，页面标注 Last updated 2026-09-30）：
  - **付费订阅 / 付费点数**生成的资产：权利转让给用户，可商用、**无需署名**；
  - **免费档**：仅非商业个人许可，不得用于销售 / 变现 / 商业推广；
  - 最高档可 opt-out 训练，其余档默认授权平台训练。

| # | 资产 | 仓库已知 | 需要什么材料 | 影响审核项 | 风险 |
|---|---|---|---|---|---|
| M-1 | `dungeon.html` 内 40 张 WebP + 5 张 CG | 生成方式可确认（Meowa 工具链）；**账号 / 套餐 / 日期全无** | ① Meowa 账号 + 生成时的**套餐档位**（免费 / 付费 / 点数购买）；② 发票或订阅记录（决定能不能商用）；③ 生成日期与批次；④ 是否用了参考图（若用了第三方图，需其授权）；⑤ 40 张原图清单 | Steam 内容调查（AI 2D）；商店页截图审核；AIGC 标识 | 高 |

### 2.3 pixelfx（MIT 代码，已随 `dungeon.html` 发布）

仓库已知：
- `scripts/build-pixelfx.mjs:1-8` 从 `vendor/pixelfx/src` 打包成 `window.PFX`；第 60-70 行 banner 写 `pixelfx (https://github.com/patch-gg/pixelfx) — MIT License. Bundled N effects`。
- `scripts/fetch-pixelfx.mjs:1-8` 从 `https://cdn.jsdelivr.net/gh/patch-gg/pixelfx@main/` 拉源码。
- `dungeon.html:15007-15009` 只有一行中文注释「pixelfx（MIT，https://github.com/patch-gg/pixelfx）」，**没有完整 MIT 文本与版权行**。
- `vendor/pixelfx` 不在仓库快照里（只在完整工作区），因此无法核对实际版本与 LICENSE 文件。

| # | 资产 | 仓库已知 | 需要什么材料 | 影响审核项 | 风险 |
|---|---|---|---|---|---|
| X-1 | `dungeon.html` 内 pixelfx 特效代码 | MIT；上游仓库与 URL 可点；随包声明不完整 | ① `vendor/pixelfx` 的实际 commit / 版本号；② 上游 `LICENSE` 全文与版权行；③ 确认 `THIRD_PARTY_LICENSES.txt` 是否收录 | 第三方许可声明（MIT 要求保留版权与许可文本） | 中 |

---

## 3. P1 · 声明与验证类

| # | 资产 | 仓库已知 | 需要什么材料 | 影响审核项 | 风险 |
|---|---|---|---|---|---|
| S-1 | 随包字体 `NotoSerifSC-subset.woff2` | `src/fonts.js:1-12` 指向 `assets/fonts/LICENSE-NotoSerifSC.txt`；`GAME_RELEASE_OPTIMIZATION.md:293` 记「以本机 `NotoSerifSC-VF.ttf` 子集化」 | ① 子集化脚本 / 参数（字符集、是否改字体名）；② OFL 1.1 全文与版权行；③ 字体文件实际随包的清单（`dist/` + 安装目录） | 第三方许可声明（OFL） | 中 |
| S-2 | 项目自身 LICENSE / EULA / 隐私政策 | 根目录无 `LICENSE`；仅 `scripts/.vendor/blake3/LICENSE` | ① 授权模式（闭源专有 / 源码可见禁再分发 / 开源）；② EULA 文本；③ 隐私政策（本地存档是否收集数据）；④ 客服邮箱与生效日期 | Steam 商店页法律信息；退款 / 消费者保护 | 中 |
| S-3 | `THIRD_PARTY_LICENSES.txt` | 不存在 | 需汇总：three MIT、@manycore 5 包 MIT（lock 标 MIT）、Electron MIT + Chromium BSD（桌面版）、Noto OFL、pixelfx MIT、构建依赖 | 第三方许可声明；桌面版审核 | 中 |
| S-4 | 19 个音频文件 | 全部不在仓库，全部未试听 | 逐文件：时长、响度、循环接缝、是否与旁白叠音、是否有第三方采样 | 商店页素材审核（试听 demo） | 中 |
| S-5 | 双 lockfile 不一致 | `package-lock.json` 与 `pnpm-lock.yaml` 都存在；后者无 `electron` / `electron-builder`，aholo 版本也不同（1.3.0/1.9.0/1.4.0 vs 1.4.0/1.10.0/1.5.0） | 确认以哪个 lock 为准并重新生成；把 electron / electron-builder 锁进去 | 第三方许可声明；桌面版可复现性 | 中 |

---

## 4. 汇总表（提料主表）

> 26 条。「材料」列是**最低验收集**；只有全部到手，才可把对应资产从「未确认」改为「已确认」。

| # | 资产 | 需要什么材料 | 影响哪个平台审核项 | 风险等级 |
|---|---|---|---|---|
| 1 | `bgm-1.mp3` | 曲名 + 购买/会员凭证 + 商用条款快照 + 导出日期 | Steam 内容调查 / 版权投诉 | 高 |
| 2 | `bgm-2.mp3` | 同上 | 同上 | 高 |
| 3 | `bgm-3.mp3` | 同上 | 同上 | 高 |
| 4 | `bgm-4.mp3` | 同上 | 同上 | 高 |
| 5 | `bgm-5.mp3` | 同上 | 同上 | 高 |
| 6 | `bgm-6.mp3` | 来源说明 + 是否等同 `tiyuan-01`；否则按上 | 同上 | 高 |
| 7 | `battle.mp3`（主曲库） | 同上 + 是否实播说明 | 同上 | 高 |
| 8 | `ending.mp3` | 同上 | 同上 | 高 |
| 9 | `music/tiyuan-01.mp3` | 来源 + 授权/生成记录 + 条款 | Steam 内容调查 / 版权投诉 | 高 |
| 10 | `music/battle.mp3` | 同上 + 是否随包 | 同上 | 高 |
| 11 | `intro-a.mp4` | 原始带水印母版 + 生成账号/日期/任务 + 条款 + 去标识依据 | Steam 内容调查 / 商店页视频 / AIGC 标识 | 高 |
| 12 | `intro-b.mp4` | 同上 | 同上 | 高 |
| 13 | pano 22 张 | 逐张清单 + 原始带水印图 + 账号/条款 + 去标识依据 | Steam 内容调查 / 商店页截图 / AIGC 标识 | 高 |
| 14 | Aholo 5 节点 GLB | 逐件 taskId + 账号 + 条款 | Steam 内容调查（AI 3D） | 高 |
| 15 | hero 及变体 GLB | 3 个 taskId + 派生关系 + 动作片段来源 + 条款 | 同上 | 高 |
| 16 | tower / tower-low GLB | taskId + 概念图来源 + 条款 | 同上 | 高 |
| 17 | `textured (n).glb` 20 件 | 下载页 URL + 授权类型 + 是否 AI + 逐件用途 | Steam 内容调查 / 版权投诉 / 第三方声明 | 高 |
| 18 | 心渊 9 件 GLB | 逐件来源 + 与 textured 批次映射 + 条款 | 同上 | 高 |
| 19 | petal3d 5 件 GLB | Fab 订单（3 件）+ 另 2 件来源 + 是否随包 | 第三方声明 / 版权投诉 | 中 |
| 20 | TTS `-full` 2 个 | 是否存在 + 服务/音色 + 账号 + 商用条款 | Steam 内容调查（TTS）/ 版权 | 高 |
| 21 | TTS 分句 6 个 | 是否生成 / 是否随包 | 同上 | 中 |
| 22 | Fab 15 包 | 逐包订单 + 许可档位（Personal/Professional）+ 额外限制 | 第三方声明 / 版权投诉 | 高 |
| 23 | Meowa 40 图 + 5 CG | 账号 + 套餐档位 + 生成记录 + 参考图授权 | Steam 内容调查 / 商店页截图 / AIGC 标识 | 高 |
| 24 | pixelfx | 上游 commit + LICENSE 全文 + 版权行 | 第三方声明（MIT） | 中 |
| 25 | 字体 OFL | 子集化参数 + OFL 全文 + 随包清单 | 第三方声明（OFL） | 中 |
| 26 | 项目 LICENSE / EULA / 隐私 / 第三方声明 / 试听 / lockfile | 见 §3 S-1..S-5 | 商店页法律信息 / 第三方声明 / 桌面版 | 中 |

---

## 5. 拿不到时的降级方案（不虚构授权）

| 资产 | 第一选择 | 拿不到时 |
|---|---|---|
| BGM 8 首 | 补剪映商用条款 + 凭证 | 换 CC0 / 已购免版税曲库；保留替换记录 |
| 心渊 2 首 | 补来源与条款 | 用已有可商用曲库或 `src/bgm.js` 的合成古琴方案 |
| 开场视频 2 段 | 补原片 + 条款 | 重新生成并走平台「无标识导出」；或删开场视频，只留字幕 + 静态图 |
| pano 22 张 | 补原图 + 条款 | 重生成无水印授权版；或先用现有 2.5D 程序化场景替代部分地点 |
| textured 20 件 | 补下载页与授权 | 用后山纯代码五景 / Aholo 重生成替代；删除未引用件 |
| 心渊 9 件 GLB | 补来源 | 用 `textured` 改名件替代（若其授权已清）；否则改程序化几何 |
| TTS | 补商用条款 | 关掉 `-full` 播放，保留字幕；或改真人录制并签授权 |
| Fab 15 包 | 补订单 / 档位 | 移除 `mega/` 依赖，改程序化材质与几何（`src/secret-realm` 已有回退路径） |
| Meowa 40 图 | 补付费档证明 | 换自绘 / 其他可商用像素素材；或把剑狱标为「未上线」 |
| pixelfx | 补 LICENSE 全文 | 从 `dungeon.html` 移除 PFX 层（需代码卡配合，非本卡） |

---

## 6. 不能写的话（与台账 §7 一致）

- 不能写「全部素材已获商用授权」「BGM 已清版权」「AI 图 / 视频版权已清」「3D 均为原创 / AI 生成」。
- 不能写「旁白由真人配音」——当前代码只支持 TTS / 系统语音，且 `-full` 是否存在于完整工作区未验证。
- 不能写「已通过 Steam AI 审核 / 已完成披露」——仓库内没有已提交的表单。
- 不能写「素材来自 Megascans，所以没问题」——Fab 有档位与再分发限制，需订单。

---

*A-21 待提供清单 · F-07 · 2026-12-16 · 只列缺口，不做法律结论。*
