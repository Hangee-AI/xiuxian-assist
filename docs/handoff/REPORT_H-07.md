# REPORT_H-07 — 素材自采（字体 / 环境音乐 / 关键音效 / 贴图 / 3D 核查）

- 日期：2026-12-17
- 分支：`deliver/H-07`
- 基线说明（重要）：任务写「基线 `lingxu/integration` @ `0803351`（LX-INT10）」，但仓库里 **`0803351` 是 LX-INT9 的回填提交**；LX-INT10 的实际合流提交是 `309265c`（Merge deliver/H-06），尖端是 `024baaf`（含 LX-INT10 报告）。若从 `0803351` 切，树内没有 H-06 程序化音效，无法核对「音效是否已覆盖」。因此本卡从 **`024baaf`（LX-INT10 实际尖端）** 切出 `deliver/H-07`，并在报告中如实记录该偏差。
- 交付：`/trae/shared/agv2_4b4b9800d4a28307567ff33a00866025daa5eb15/H-07/`
- 许可台账：`docs/art/LICENSE_LEDGER_H07.md`；可读署名：`assets/CREDITS.md`

---

## 0. 结论摘要

1. **字体补上了**：官方 Google Fonts 仓库取 **Noto Serif SC**（OFL 1.1），子集化到 3,755 常用字（GB2312 一级）+ 217 个游戏用字 + 标点/ASCII 共 4,241 码位，保留 200–900 可变字重，woff2 **1,497,964 B（1.43 MiB ≤ 2 MB）**。`src/fonts.js` 恢复接线、`shijing.html` 补 `@font-face`，OFL 全文随包 `public/assets/fonts/LICENSE-NotoSerifSC.txt`。
2. **BGM 补了 4 首**：全部来自 Free Music Archive / Purple Planet Music《Eastern Horizons》，**CC BY 4.0**（逐首曲目页核验），作者 Geoff Harvey。每首裁 46 s + 4 s 等功率交叉淡化做无缝循环、响度归一、80 kbps MP3，共 **1,843,090 B**。`assets/CREDITS.md` 已写可读署名段与改动说明。`src/bgm.js` 曲库改为实际入库的 `bgm-1..4`。
3. **音效只补 1 条**：核对 H-06 程序化音景后，雷（`thunder`/`trib_thunder`）、风（`ambience` 风层）、雨/滴水、翻书（`page`/`archive`/`thread`/`seal`）、水（`secret-realm` `addWaterLayer`）均已覆盖；**只有「开箱」缺失**。补 CC0 开箱音效 1 条（Oiboo / OpenGameArt，31,077 B），并接到 `scenes.js` 后山宝匣结算，缺文件时退回合成兜底。
4. **贴图补了 4 张 CC0**：石（Poly Haven `monastery_stone_floor`）、木（Poly Haven `dark_wood`）、纸（ambientCG `Paper001`）、云（Poly Haven `kloofendal_48d_partly_cloudy_puresky` 云区裁切），全部 1024 以内，共 **378,334 B**；已入库 `public/assets/textures/`，当前未改现有 UI 接线（入库备用）。
5. **3D `.ply`/`.spz` 没采**：Poly Haven 无 3DGS 资产；3DGS 公开样例（INRIA Tanks&Temples / Deep Blending / Mip-NeRF360）不是 CC0；按任务要求**不塞来路不明的模型**，如实标「无 CC0 来源」，建议改用 CC0 glTF 或下线 `viewer`/`walk` 入口（**待 lead 定**）。
6. **预算**：新增进包素材合计 **3,754,815 B ≈ 3.58 MiB（≤ 4 MB）**，未触发回退；实测 `dist` 170 文件 / 67,778,622 B，较 LX-INT10 的 159 文件 / 64,020,044 B **+11 文件 / +3,758,578 B**（约 +3.58 MiB）。
7. **门禁**：`vite build`、`build:all`、`npm run release:check` 全部 exit 0，**release-check 33/33 PASS / 0 FAIL**。
8. **push**：本环境没有 GitHub 凭据，尝试一次 `git push` 返回 `could not read Username for 'https://github.com': terminal prompts disabled`（exit 128）；按要求停手、未重试，产物已全部落共享盘 bundle。

---

## 1. 采了什么（逐项）

### 1.1 字体（优先级 1）

| 项 | 值 |
|---|---|
| 文件 | `public/assets/fonts/NotoSerifSC-subset.woff2`（1,497,964 B） |
| 来源 | Google Fonts 官方 `google/fonts` 仓库 `ofl/notoserifsc/NotoSerifSC[wght].ttf`（25,125,512 B，sha256 `050080d9…`） |
| 作者 / 许可 | Copyright 2012 Google Inc.；SIL OFL 1.1（全文 `public/assets/fonts/LICENSE-NotoSerifSC.txt`） |
| 子集 | 3,755 个 GB2312 一级常用字 + 217 个游戏文本用字 + 标点/全角/ASCII = 4,241 码位；保留 `wght` 200–900 可变轴与 GSUB/GPOS；`pyftsubset --flavor=woff2 --no-hinting` |
| 校验 | fontTools 4.69.1 解析通过；cmap 4,241；抽检「灵墟修仙渡劫命簿舆图后山秘境雷风翻书宝匣开箱」与全角标点 0 缺字 |
| 接线 | `src/fonts.js` `FONT_URL='./assets/fonts/NotoSerifSC-subset.woff2'`；`shijing.html` 补 `@font-face`；`scripts/publish.sh` 字体同步源改为 `public/assets/fonts`（兼容旧根路径） |
| sha256 | `6f4494c4f9677e8a1ce4370ab0f350be530b33071314b99d56fc1ed8ae6e8761` |

### 1.2 环境音乐（优先级 2）— 4 首，CC BY 4.0

统一来源：Free Music Archive / Purple Planet Music《Eastern Horizons》，**逐首页面核验 CC BY 4.0**（`https://creativecommons.org/licenses/by/4.0/`），作者 **Geoff Harvey**。

| 文件 | 曲名 | 原曲时长/码率 | 交付时长/码率/大小 | sha256 | 用途 |
|---|---|---|---|---|---|
| `public/assets/voice/bgm/bgm-1.mp3` | Oriental Skies | 214.78 s / 245 kbps | 46.03 s / 80 kbps / 460,769 B | `12abf0a5…` | 标题氛围 / 主随机池 / 秘境·雾林 |
| `public/assets/voice/bgm/bgm-2.mp3` | The Rice Fields | 182.65 s / 255 kbps | 46.03 s / 80 kbps / 460,770 B | `f83f3f60…` | 舆图 / 主随机池 / 秘境·药谷 |
| `public/assets/voice/bgm/bgm-3.mp3` | Far Eastern Scenic Ambience | 95.25 s / 441 kbps | 46.03 s / 80 kbps / 460,782 B | `34f14d0d…` | 后山秘境 / 主随机池 / 秘境·剑冢 |
| `public/assets/voice/bgm/bgm-4.mp3` | Chinese Dragon | 122.28 s / 286 kbps | 46.03 s / 80 kbps / 460,769 B | `97c3a1b8…` | 渡劫 / 主随机池 / 秘境·雷泽 |

- 处理：从原曲取 46 s 乐段 + 4 s 等功率交叉淡化（首尾无缝循环），按约 −18 LUFS 归一，重编码 80 kbps MP3；四首同专辑/同作者，听感与制作口径一致。
- 未采用来源（已核查并排除）：FreePD.com 已关站；Pixabay 不是显式 CC0（Pixabay Content License）；OpenGameArt CC0 候选（Tozan / Tsorthan Grove 等）实测偏轻/偏 demo，不达售卖标准；FMA 其它东方/中文曲多为 CC BY-NC（不可商用）。
- **未补**：`battle.mp3` / `ending.mp3`（任务范围为 3–5 首循环环境 BGM；战斗/结束语仍在 P-06 缺口单里，不拿同质曲凑数）。标题页播放入口当前仍静音（P-06 既有事实），`bgm-1` 已选作标题氛围，标题页接线 **待 lead 定**。
- 接线：`src/bgm.js` `TRACKS = ['bgm-1','bgm-2','bgm-3','bgm-4']`；`src/secret-realm/core.js` 原 `wuling/yaogu/jianzhong/leize → bgm-1..4` 不动。

### 1.3 关键音效（优先级 3）— 1 条 CC0

- 核对依据：`src/audio.js`（H-06）已有 `thunder` / `trib_thunder` / `page` / `archive` / `thread` / `seal` 与风/雨/滴水环境层；`src/secret-realm/core.js` 已有 `addWaterLayer`（药谷水声）。故只补真正缺失的**开箱**。
- 文件：`public/assets/voice/sfx/chest_open.mp3`（31,077 B，2.56 s，96 kbps，sha256 `baa1d592…`）
- 来源：OpenGameArt `open-chest-sfx`，作者 **Oiboo**，**CC0 1.0**，原 WAV 2.526 s。
- 接线：`src/scenes.js` `realm-tribute`（三信物换后山宝匣）结算调用 `sfx('chest', true)`；`src/audio.js` 新增 `FILE_SFX.chest` 文件播放与 `SOUND.chest` 合成兜底（文件缺失不影响功能）。

### 1.4 贴图（优先级 4）— 4 张 CC0

| 文件 | 来源 | 作者 | 许可证 | 尺寸/大小 | sha256 |
|---|---|---|---|---|---|
| `public/assets/textures/stone.jpg` | Poly Haven `monastery_stone_floor` | Amal Kumar | CC0 1.0 | 1024×1024 / 139,346 B | `c7b816c8…` |
| `public/assets/textures/wood.jpg` | Poly Haven `dark_wood` | Dario Barresi / Dimitrios Savva / Rico Cilliers | CC0 1.0 | 1024×1024 / 138,855 B | `149af004…` |
| `public/assets/textures/paper.jpg` | ambientCG `Paper001` | ambientCG | CC0 1.0 | 1024×600 / 44,483 B | `513903a8…` |
| `public/assets/textures/cloud.jpg` | Poly Haven `kloofendal_48d_partly_cloudy_puresky`（云区裁切） | Greg Zaal / Jarod Guest | CC0 1.0 | 1024×1024 / 55,650 B | `2d408f87…` |

- 总量 378,334 B（≤2 MB）；全部 JPG，PIL `verify()` 通过，最大边 ≤1024。
- 当前**未改现有 UI/场景引用**（入库备用）；用途分别为石板/木牌/纸底/云海层，接入时无需再补许可。

### 1.5 3D `.ply` / `.spz`（优先级 5）— 未采

- 核查：① Poly Haven 资产类型仅 `hdris`/`textures`/`models`（`https://api.polyhaven.com/types`），无高斯泼溅；② 3DGS 官方公开样例（INRIA Tanks&Temples / Deep Blending / Mip-NeRF360）不是 CC0，受各自数据集条款/研究用途约束；③ 未找到可核验的 CC0 修仙/山门类 3DGS 场景。
- 结论：**无 CC0 来源，不塞来路不明的模型**；建议（**待 lead 定**）改用 CC0 glTF 场景（Poly Haven models）或直接下线 `viewer.html` / `walk.html` 入口。注：`.gitignore` 已忽略 `public/assets/world/**/*.ply|*.spz`，`scripts/publish.sh` 也会删除 `dist-share/assets/world`，两页本就不随当前发布链路。
- 未新增任何 3D 文件。

---

## 2. 包体与预算

| 项 | 字节 |
|---|---:|
| 字体 + OFL 文本 | 1,502,314 |
| 4 首 BGM | 1,843,090 |
| 开箱音效 | 31,077 |
| 4 张贴图 | 378,334 |
| **新增进包素材合计** | **3,754,815 B（3.58 MiB，≤4 MB）** |

- `dist` 实测：**170 文件 / 67,778,622 B（64.64 MiB）**；LX-INT10 报告基线 159 文件 / 64,020,044 B → 新增 11 文件、**+3,758,578 B**（素材 3,754,815 B + 代码/HTML 约 3.8 KB），符合预期，未触发「只留字体+2 首 BGM」回退。
- `dist` 内新增清单：`assets/fonts/` 2 个、`assets/voice/bgm/` 4 个、`assets/voice/sfx/` 1 个、`assets/textures/` 4 个，共 11 个文件全部落盘。

---

## 3. 代码改动（最小接线）

| 文件 | 改动 |
|---|---|
| `src/fonts.js` | `FONT_URL` 由空串恢复为 `./assets/fonts/NotoSerifSC-subset.woff2`；更新注释 |
| `shijing.html` | 恢复 `@font-face`（`Lingxu Serif`，可变字重 200–900） |
| `src/bgm.js` | `TRACKS` 由 6 首改为 4 首（与实际入库对齐，避免抽中缺失的 bgm-5/6）；更新注释 |
| `src/audio.js` | 新增 `FILE_SFX.chest` 文件播放（按 `audioLevels().sfx` 音量）与合成兜底 `SOUND.chest` |
| `src/scenes.js` | 后山宝匣 `realm-tribute` 结算处调用 `sfx('chest', true)` |
| `scripts/publish.sh` | 字体同步源改为 `public/assets/fonts`（优先，兼容旧 `assets/fonts`） |

未改业务逻辑、未动 `life.js` / 存档 / 经济 / 战斗；`node --check` 5 个 JS 全过。

---

## 4. 校验记录

| 校验 | 结果 | 日志 / 依据 |
|---|---|---|
| `npx vite build` | exit 0（14 modules，index hash `index-BTZe5bSe.js`） | `/workspace/h07-logs/vite.log` |
| `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm run build:all` | exit 0（全部子构建通过，`dist/assets/fonts` 已落盘，无「字体不存在」提示） | `/workspace/h07-logs/build-all.log` |
| `npm run release:check` | **33 PASS / 0 FAIL，exit 0** | `/workspace/h07-logs/release-check.log` |
| 字体格式 | fontTools 解析通过，cmap 4,241，wght 200–900 | 本轮执行记录 |
| 音频解码 | 4 首 BGM + 1 条 SFX `ffmpeg -v error -i … -f null -` 全部 0 错误；BGM 46.03 s / 80 kbps；SFX 2.56 s / 96 kbps | 同上 |
| 贴图格式 | PIL verify 通过；4 张 JPG，最大边均 ≤1024 | 同上 |
| 预算 | 新增素材 3,754,815 B < 4,000,000 B | §2 |
| 3D | 无 CC0，0 文件 | §1.5 |

---

## 5. 待 lead 定 / 未做

1. **3D 入口**：`viewer.html` / `walk.html` 缺 `.ply`/`.spz` 且无 CC0 来源 → 换 CC0 glTF 还是下线入口。
2. **标题页 BGM 接线**：`bgm-1` 已按标题氛围选曲，但标题页目前仍静音（P-06 基线事实）；是否接 BGM / 入场环境声待定。
3. **贴图接线**：4 张 CC0 贴图已入库，尚未接入具体 UI/场景；接入时按 `public/assets/textures/*.jpg` 引用。
4. **战斗曲 / 结束语**：`battle.mp3` / `ending.mp3` 仍未补（不在本卡 3–5 首循环环境音乐范围）。
5. **推送**：环境无 GitHub 凭据，push 尝试一次失败（exit 128，非 403 但同为鉴权失败）；未重试。请 lead 用共享盘 bundle 合入/推送。

---

## 6. 交付物（共享盘 `H-07/`）

- `H-07.bundle`：`deliver/H-07` 分支完整 git bundle
- `REPORT_H-07.md`：本报告
- `LICENSE_LEDGER_H07.md`：`docs/art/LICENSE_LEDGER_H07.md` 副本
- `CREDITS.md`：`assets/CREDITS.md` 副本
- `FILES_H07.txt`：本次新增/修改文件清单（含大小与 sha256）
- `sha256.txt`：共享盘交付物 sha256
- `logs/`：`vite.log`、`build-all.log`、`release-check.log`、`dist-files.txt`
