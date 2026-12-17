# H-07 · 素材自采授权台账（字体 / BGM / 音效 / 贴图 / 3D）

> 2026-12-17 · 卡号 H-07 · 分支 `deliver/H-07`（基于 `lingxu/integration` LX-INT10 实际尖端 `024baaf`，见 REPORT_H-07 §1）
> 口径：只收可商用许可（CC0 或明确 CC-BY 4.0）；每项记录来源 URL、作者、许可证原文链接、下载日期、sha256 与用途。
> 文件实体均在仓库 `public/assets/`（构建后进 `dist/assets/`）。**本台账不是法律意见**；上架前由 lead/法务复核署名与随包许可文本。
>
> **LX-INT11 许可复核处置（2026-12-17）**：§2 的 4 首 BGM 因授权口径存疑（Free Music Archive 曲目页标 CC BY 4.0，但 Purple Planet 自站 `/licences` 明确「To use our music to your game or app that you sell via any medium」需 Standard $8 授权，`/using-our-music` 仅免费允许 ≤5,000 份数字分发的游戏），已**从包内移除（4 个 mp3 不随仓库 / 可玩包分发），只保留本台账记录**；`src/bgm.js` 回到基线并继续走合成古琴回退。核验原文见 `docs/art/LICENSE_VERIFY.md`。

---

## 0. 结论与预算

| 项 | 数量 | 总字节 | 许可 | 状态 |
|---|---:|---:|---|---|
| 中文字体（Noto Serif SC 子集 woff2） | 1 + OFL 文本 | 1,502,314 B（1.43 MiB） | SIL OFL 1.1 | 已入库并接线 |
| 循环 BGM（mp3） | 4 | 1,843,090 B（1.76 MiB） | **CC BY 4.0**（需署名） | **LX-INT11 复核：已从包内移除，仅留台账（授权口径存疑）** |
| 开箱音效（mp3） | 1 | 31,077 B（0.03 MiB） | CC0 1.0 | 已入库并接线 |
| 贴图（石/木/纸/云 JPG） | 4 | 378,334 B（0.36 MiB） | CC0 1.0 | 已入库备用（未改 UI） |
| 3D `.ply`/`.spz` | 0 | 0 | — | **无 CC0 来源，未采**（见 §5） |
| **合计（新增进包文件）** | **10 个素材 + 1 许可文本** | **3,754,815 B ≈ 3.58 MiB** | — | **≤ 4 MB 预算，未触发回退** |

- 4 MB 预算口径：本次新增进 `public/assets/`、会被 Vite/发布脚本带进包的文件总计 **3,754,815 B**（不含本台账等文档）。实测 `dist` 由 LX-INT10 的 64,020,044 B 增至 67,778,622 B（**+3,758,578 B**），增量与素材一致，未爆 4 MB。
- 全部资源都写了可复核的来源页与许可证原文链接；下载后已做格式/解码完整性校验（详见 §4）。

---

## 1. 字体（优先级 1）

| 文件（仓库路径） | 来源 URL | 作者 / 版权 | 许可证（原文链接） | 下载日期 | 大小 | sha256 | 用在哪 |
|---|---|---|---|---|---:|---|---|
| `public/assets/fonts/NotoSerifSC-subset.woff2` | 官方源 `https://github.com/google/fonts/tree/main/ofl/notoserifsc`（变量字体直链 `https://raw.githubusercontent.com/google/fonts/main/ofl/notoserifsc/NotoSerifSC%5Bwght%5D.ttf`） | Google Inc. / Noto Project（`OFL.txt`: Copyright 2012 Google Inc. All Rights Reserved.） | **SIL Open Font License 1.1** · https://openfontlicense.org/ · 原文随包 `public/assets/fonts/LICENSE-NotoSerifSC.txt` | 2026-12-17 | 1,497,964 B | `6f4494c4f9677e8a1ce4370ab0f350be530b33071314b99d56fc1ed8ae6e8761` | 全站统一中文衬线：`src/fonts.js` 注入 `Lingxu Serif`（`src/main.js` / `scenes.js` / `pano.js` / `backhill` / `abyss` / `petal*` / `secret-realm` 调用）；`shijing.html` 已补 `@font-face`；构建后路径 `dist/assets/fonts/NotoSerifSC-subset.woff2` |
| `public/assets/fonts/LICENSE-NotoSerifSC.txt` | `https://raw.githubusercontent.com/google/fonts/main/ofl/notoserifsc/OFL.txt` | Copyright 2012 Google Inc. All Rights Reserved. | OFL 1.1 全文（随字体分发，满足 OFL 保留声明要求） | 2026-12-17 | 4,350 B | `5e0da210fb04058a8c0087985d2d456b931c2579811a49655721d3cf0c36b6d6` | 字体许可文本随包 / 随发布目录（`scripts/publish.sh` 显式同步） |

**来源与子集处理**

- 上游原文件：`NotoSerifSC[wght].ttf`（Google Fonts 官方仓库，可变字重 200–900），25,125,512 B，sha256 `050080d9255a86808f2945bffac582b31ef32bc36411ce29563b4961670c66f9`。**未从来路不明的字体站下载**。
- 子集工具：fontTools 4.69.1（`pyftsubset`，brotli 启用 woff2）。
- 字符集：**GB2312 一级常用汉字 3,755 字** + 游戏 `src/` 与根 HTML 实际用到的 217 个一级表外汉字 + 标点/全角/ASCII/常用符号，共 **4,241 个码位**。
- 保留 `wght` 200–900 可变轴、`GSUB/GPOS` 等排版表；`--no-hinting`；子集后 1,497,964 B（**≤ 2 MB 目标**）。
- 自检：`fontTools` 可解析；`cmap` 4,241 码位；抽检 `灵墟修仙渡劫命簿舆图后山秘境雷风翻书宝匣开箱` 与全角标点全部命中（0 缺字）。
- OFL 合规：保留版权行与 OFL 全文，未改字体名/保留名；子集化属 OFL 允许的修改（非 RFN 冲突，OFL 文本无 Reserved Font Name 条款）。

---

## 2. 环境音乐（优先级 2）— 4 首，全部 CC BY 4.0（**LX-INT11 已移除出包，仅留记录**）

> **处置**：4 首 mp3 已从 `public/assets/voice/bgm/` 删除，不随仓库/可玩包分发；`assets/CREDITS.md` 对应署名段已删；`src/bgm.js` 恢复基线 `TRACKS=bgm-1..6`（均无文件，继续走合成古琴回退）。原因：Purple Planet 自站 `/licences` 要求「To use our music to your game or app that you sell via any medium」购买 Standard $8 授权，`/using-our-music` 免费范围限「A game whose distribution is limited to 5,000 or fewer digital copies」，与 FMA 曲目页 CC BY 4.0 标注冲突，按「宁可没音乐，不能带说不清的授权上架」处理。原文与核验见 `docs/art/LICENSE_VERIFY.md`。
>
> 统一来源：Free Music Archive / Purple Planet Music 专辑 **Eastern Horizons**（作者 Geoff Harvey）。逐首曲目页均显示 **CC BY 4.0**（页面内许可链接 `https://creativecommons.org/licenses/by/4.0/`）。
> 处理：从原曲截取 46 秒循环段 + 4 秒等功率交叉淡化（首尾无缝衔接）、响度归一到约 −18 LUFS、重编码 80 kbps MP3；均为**改编**，已在 `assets/CREDITS.md` 与下表注明。
> 可读署名段：`assets/CREDITS.md`（CC BY 4.0 要求）。

| 文件（仓库路径） | 曲名 / 来源 URL | 作者 | 许可证（原文链接） | 下载日期 | 原曲时长 / 码率 | 交付时长 / 码率 / 大小 | sha256 | 用在哪 |
|---|---|---|---|---|---|---|---|---|
| `public/assets/voice/bgm/bgm-1.mp3` | **Oriental Skies** · https://freemusicarchive.org/music/geoff-harvey-purple-planet-music/eastern-horizons/oriental-skies/ （原文件 `https://files.freemusicarchive.org/storage-freemusicarchive-org/tracks/pOQehwiZHmC5LJ9uxzv5mTK94zwXJteQ2Y2i3s2L.bin`） | Geoff Harvey（Purple Planet Music） | **CC BY 4.0** · https://creativecommons.org/licenses/by/4.0/ | 2026-12-17 | 214.78 s / 245 kbps | 46.03 s / 80 kbps / 460,769 B | `12abf0a521a3970c3389fb84470154394ae4b3a719b5e7276a7731ccf73ee82d` | **标题氛围 / 主曲库随机池 / 秘境·雾林（`bgm-1`）**：`src/bgm.js` 曲库第 1 首；`src/secret-realm/core.js` `wuling: bgm-1` |
| `public/assets/voice/bgm/bgm-2.mp3` | **The Rice Fields** · https://freemusicarchive.org/music/geoff-harvey-purple-planet-music/eastern-horizons/the-rice-fields/ （原文件 `https://files.freemusicarchive.org/storage-freemusicarchive-org/tracks/Il8xeZrccXxw8HGWmuyDHQRFbh6GkIiSU6T0ZtuF.bin`） | Geoff Harvey（Purple Planet Music） | **CC BY 4.0** · https://creativecommons.org/licenses/by/4.0/ | 2026-12-17 | 182.65 s / 255 kbps | 46.03 s / 80 kbps / 460,770 B | `f83f3f60fe2a332170695a4997e182a45b977d0574f378df4f3a0f66de33ed36` | **舆图 / 主曲库随机池 / 秘境·药谷（`bgm-2`）**：`src/bgm.js` 曲库第 2 首；`secret-realm/core.js` `yaogu: bgm-2` |
| `public/assets/voice/bgm/bgm-3.mp3` | **Far Eastern Scenic Ambience** · https://freemusicarchive.org/music/geoff-harvey-purple-planet-music/eastern-horizons/far-eastern-scenic-ambience/ （原文件 `https://files.freemusicarchive.org/storage-freemusicarchive-org/tracks/KELpmWEN72MzVQQbJlQxfYFtpMj3RSk7JYRY2IrB.bin`） | Geoff Harvey（Purple Planet Music） | **CC BY 4.0** · https://creativecommons.org/licenses/by/4.0/ | 2026-12-17 | 95.25 s / 441 kbps | 46.03 s / 80 kbps / 460,782 B | `34f14d0d08f033456c23c8520fb6c5b8a322ed007fcd240918417666bba4ef24` | **后山秘境 / 主曲库随机池 / 秘境·剑冢（`bgm-3`）**：`src/bgm.js` 曲库第 3 首；`secret-realm/core.js` `jianzhong: bgm-3` |
| `public/assets/voice/bgm/bgm-4.mp3` | **Chinese Dragon** · https://freemusicarchive.org/music/geoff-harvey-purple-planet-music/eastern-horizons/chinese-dragon/ （原文件 `https://files.freemusicarchive.org/storage-freemusicarchive-org/tracks/wJClGx1l3IsO4IGmo6YUkR0YRosnZAn1HDVMhpvj.bin`） | Geoff Harvey（Purple Planet Music） | **CC BY 4.0** · https://creativecommons.org/licenses/by/4.0/ | 2026-12-17 | 122.28 s / 286 kbps | 46.03 s / 80 kbps / 460,769 B | `97c3a1b87ade8cab5a3d1e53a9d96f1b1e80699a515a85dab9a392de58261753` | **渡劫 / 主曲库随机池 / 秘境·雷泽（`bgm-4`）**：`src/bgm.js` 曲库第 4 首；`secret-realm/core.js` `leize: bgm-4` |

**选曲与取舍说明**

- 原曲来源均为 Free Music Archive 上可点开核验的 **CC BY 4.0** 曲目页（同专辑、同作者、编曲与混音一致，避免拼盘感）；原文件已留档于构建临时区（未入仓库）。
- 源站核查：FreePD.com 已关站（页面标题 `FreePD.com - Site Closed`）；Pixabay 现行条款为 Pixabay Content License、非「显式 CC0」，按任务口径未采用；OpenGameArt CC0 候选（Tozan / Tsorthan Grove 等）实测动态与制作规模偏轻、偏氛围 demo，未达到售卖标准，未采用；FMA 其他中文/东方曲目多为 CC BY-NC，不可商用，已剔除。
- `src/bgm.js` 曲库由 6 首改为实际入库的 4 首（`TRACKS = bgm-1..4`），避免洗牌袋抽到缺失的 `bgm-5/6`；旧设置里 `bgmPick='4'/'5'` 由现有 `% TRACKS.length` 兜底。
- 标题页当前仍无 BGM 播放入口（P-06 已记「标题页静音」）；`bgm-1` 以「标题氛围」选曲，实际接线为主游戏随机池与秘境雾林，标题页接线属功能改动、**待 lead 定**。
- 未补 `battle.mp3` / `ending.mp3`（任务范围是 3–5 首循环环境 BGM；战斗曲/结束语仍缺，维持 P-06 缺口记录，不拿同质曲凑数）。

---

## 3. 关键音效（优先级 3）— 仅补 1 条 CC0

**程序化覆盖核对（`src/audio.js` / `src/secret-realm/core.js`，基线含 H-06）：**

| 缺口项 | 是否已被程序化覆盖 | 依据 |
|---|---|---|
| 雷 | 已覆盖 | `SOUND.thunder`、`SOUND.trib_thunder`、`ending_fall`（`src/audio.js`） |
| 风 | 已覆盖 | `ambience` 风层（带通白噪 + 慢 LFO，`src/audio.js`）；`AUDIO_PROFILES.*.wind`（`secret-realm/core.js`） |
| 翻书 | 已覆盖 | `SOUND.page`、`archive`、`thread`、`seal`（`src/audio.js`） |
| 水 | 已覆盖 | `addWaterLayer`（低通白噪 + 慢呼吸，`secret-realm/core.js` 药谷）；`rain`/檐口滴水（`src/audio.js`） |
| **开箱** | **未覆盖** | `scenes.js` 后山宝匣 `realm-tribute` 点击结算原无音效；仅此处补 1 条 |

| 文件（仓库路径） | 来源 URL | 作者 | 许可证（原文链接） | 下载日期 | 原文件 | 交付格式 / 时长 / 大小 | sha256 | 用在哪 |
|---|---|---|---|---|---|---|---|---|
| `public/assets/voice/sfx/chest_open.mp3` | https://opengameart.org/content/open-chest-sfx （原文件 `https://opengameart.org/sites/default/files/open%20chest_0.wav`） | Oiboo | **CC0 1.0** · https://creativecommons.org/publicdomain/zero/1.0/ | 2026-12-17 | WAV 445,688 B / 2.526 s（sha256 `8dd9b56a66ee38fdf4be52ce1491032430ac3b7c4ea6bc170b0937df45827dba`） | MP3 2.56 s / 96 kbps / 31,077 B（响度归一 −16 LUFS，峰值 −1.5 dBTP） | `baa1d592417834d8c986ffd85cda7d694ffb11bab8c133c5ca123fc93ddc705a` | **后山宝匣开箱**：`src/scenes.js` `realm-tribute` 结算时 `sfx('chest', true)`；`src/audio.js` `FILE_SFX.chest` 播放，文件缺失时退回同名合成配方 `SOUND.chest` |

- 音效总量 31,077 B，远低于 1 MB 上限。

---

## 4. 贴图（优先级 4）— 4 张 CC0，各 ≤1024

| 文件（仓库路径） | 纹样 / 来源 URL | 作者 | 许可证（原文链接） | 下载日期 | 原图 → 交付 | sha256 | 用在哪 |
|---|---|---|---|---|---|---|---|
| `public/assets/textures/stone.jpg` | 石纹 · Poly Haven `monastery_stone_floor` · https://polyhaven.com/a/monastery_stone_floor （Diffuse 1k `https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/monastery_stone_floor/monastery_stone_floor_diff_1k.jpg`） | Amal Kumar（Poly Haven） | **CC0 1.0** · https://polyhaven.com/license （https://creativecommons.org/publicdomain/zero/1.0/） | 2026-12-17 | 1024×1024 JPG 766,525 B（sha256 `8e52ec98…84ae`）→ 1024×1024 JPG q76 139,346 B | `c7b816c82de597675477094c8f5aa3276500a7ed5464166f37a8574ac9346e3a` | **宗门/后山石板、石室/渡劫台底纹**（UI 卡片与场景叠加用；本轮未改现有 UI 接线，入库备用） |
| `public/assets/textures/wood.jpg` | 木纹 · Poly Haven `dark_wood` · https://polyhaven.com/a/dark_wood （Diffuse 1k `https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/dark_wood/dark_wood_diff_1k.jpg`） | Dario Barresi / Dimitrios Savva / Rico Cilliers（Poly Haven） | **CC0 1.0** · https://polyhaven.com/license | 2026-12-17 | 1024×1024 JPG 754,754 B（sha256 `d68da316…e5b5`）→ 1024×1024 JPG q76 138,855 B | `149af0045766740e75f9e4ef20fb8de344d1b1a1f90f6b0d9c58470791a64771` | **命簿/木牌/窗棂底纹**（同上，入库备用） |
| `public/assets/textures/paper.jpg` | 纸纹 · ambientCG `Paper001` · https://ambientcg.com/view?id=Paper001 （Color 1K `https://ambientcg.com/get?file=Paper001_1K-JPG.zip` 内 `Paper001_1K-JPG_Color.jpg`） | ambientCG | **CC0 1.0** · https://ambientcg.com/license （https://creativecommons.org/publicdomain/zero/1.0/） | 2026-12-17 | 1024×600 JPG 398,173 B（sha256 `e8db6f5b…9b9a`）→ 1024×600 JPG q80 44,483 B | `513903a8925e105486da378af20ba898e7c9e43220f6cc3b035a028ec5e41f41` | **卷轴/信笺/命簿纸底纹**（同上，入库备用） |
| `public/assets/textures/cloud.jpg` | 云纹 · Poly Haven `kloofendal_48d_partly_cloudy_puresky` · https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky （tonemapped `https://dl.polyhaven.org/file/ph-assets/HDRIs/extra/Tonemapped%20JPG/kloofendal_48d_partly_cloudy_puresky.jpg`） | Greg Zaal（Original）/ Jarod Guest（Sky edits）（Poly Haven） | **CC0 1.0** · https://polyhaven.com/license | 2026-12-17 | 8192×4096 JPG 13,719,909 B（sha256 `2bdd7abe…3f04`），裁取上方 (5800,0)–(7848,2048) 云区 → 1024×1024 JPG q78 55,650 B | `2d408f8773ab22397fba5617cd2e74ad6bbced7ca07957d598306548e36c2d91` | **云海/天空层/卷首云纹**（同上，入库备用） |

- 贴图总量 378,334 B，低于 2 MB 上限；全部 ≤1024 与 ≤2 张/类各 1 张。
- 说明：ambientCG 无「云」材质（检索 `q=cloud` 仅返回 HDRI），改用 Poly Haven 纯天空 HDRI 云区裁切，同为 CC0、可点来源；OpenGameArt 的 `sky.png` / `clouds512_1.png` 实测为扁平卡通云，不贴合水墨修仙，未采用。
- 当前贴图**未被代码引用**，未改动现有界面视觉；用在哪一列为拟接位置，接入时无需再补许可（CC0 不要求署名）。

---

## 5. 3D `.ply` / `.spz`（优先级 5）— 无 CC0 来源，未采

| 需求 | 核查结果 | 处理 |
|---|---|---|
| `viewer.html` / `walk.html` 用的 `assets/world/3FO4K4RLFN2C/3FO4K4RLFN2C.ply` / `.spz` | ① Poly Haven 资产类型只有 `hdris` / `textures` / `models`（`https://api.polyhaven.com/types`），522 个 models 中无高斯泼溅；② 3DGS 官方公开样例（INRIA `gaussian-splatting` 的 Tanks&Temples / Deep Blending / Mip-NeRF360）为论文评测数据集，附随各自条款/研究用途，**不是 CC0**，不能直接商用上架；③ OpenGameArt 无成规模 CC0 3DGS 场景。 | **不塞来路不明的模型，不伪造来源。** 建议二选一（**待 lead 定**）：① 改用可商用 glTF 场景（Poly Haven models 为 CC0）并调整 `walk.js`/`viewer-test.js` 加载器；② 直接下线 `viewer.html` / `walk.html` 入口。 |

补充事实：`.gitignore` 已忽略 `public/assets/world/**/*.ply` / `*.spz`，`scripts/publish.sh` 也会 `rm -rf dist-share/assets/world`；即这两页在当前发布链路里本来就不随包。本轮未新增任何 3D 文件。

---

## 6. 接入与随包清单

- 字体：`src/fonts.js`（`FONT_URL` 恢复为 `./assets/fonts/NotoSerifSC-subset.woff2`）；`shijing.html` 增加 `@font-face`；`scripts/publish.sh` 字体同步源改为 `public/assets/fonts`（兼容旧 `assets/fonts`）。
- BGM：`src/bgm.js` `TRACKS` 改为 `bgm-1..4`（与 `public/assets/voice/bgm/` 对齐；秘境四图继续用 `bgm-1..4`）。
- 开箱音效：`src/audio.js` 增 `FILE_SFX.chest` 与合成兜底 `SOUND.chest`；`src/scenes.js` 宝匣结算处调用。
- 构建产物核对：`dist/assets/fonts/`（2）、`dist/assets/voice/bgm/`（4）、`dist/assets/voice/sfx/`（1）、`dist/assets/textures/`（4）共 11 个文件全部落盘；`npm run release:check` **33/33 PASS**。
- 格式/损坏校验：字体 `fontTools` 解析通过；4 首 BGM 与 1 条音效 `ffmpeg -v error -i … -f null -` 解码 0 错误；4 张贴图 `PIL.Image.verify()` 通过，尺寸均 ≤1024。
