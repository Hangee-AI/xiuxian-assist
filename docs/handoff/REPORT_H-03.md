# REPORT_H-03 · 场景插画与主视觉重制（暗潮绘本 × 船长日志）

> 基线：`origin/main` @ `4f134a1`（`docs(w4): 云游外部助手实施包…`）｜分支：`deliver/H-03`｜碰热文件：**无**
> 只新增/修改：`docs/art/H-03-scenes-refresh.md`、`docs/handoff/REPORT_H-03.md`、`deliver/H-03/*`、`public/assets/scenes/*-v3.{png,jpg}`。
> 未改 `src/`、`index.html`、`scenes.html`、`vite.config.js`、`package.json`；未跑 `vite` / `build-*` / `release-check` / `publish.sh`。

## 给用户/lead 的三行话

- **交了**：覆盖 13 场景 + 3 标题 keyart 共 16 条；**15 张真图入库**（12 场景 + 3 keyart，`public/assets/scenes/*-v3.png` 正式入库 + 卡面同名 `.jpg` 导出），`h03-sword` 因主体未过标「候选-未入库」（`deliver/H-03/candidates/`）；全部本地扩散生成（DreamShaper-8 + LCM LoRA），无网图/库存图；`docs/art/H-03-scenes-refresh.md`、`deliver/H-03/`（prompts/manifest/run-log/生成脚本/自检/联系表）、本报告。
- **口径**：方向 **暗潮绘本 × 船长日志**；色值取 H-01 `design-tokens-v2.json`；尺寸按卡面（场景 1920×1080、keyart 2560×1440）；每张记录工具/参数/种子/耗时；PNG 入库 `public/assets/scenes/`；旧图全部保留（`-v3` 后缀）可回退。
- **想请 lead 定**：H-01 文档尚未合入 main（本卡从共享盘 H-01 包读取）；`.png` 正式入库 + `.jpg` 卡面导出是否保留双份；接入需 lane S 改 `src/scenes.js` 等热文件；模型许可为 DreamShaper-8 `creativeml-openrail-m`（可商用、有用途限制）。

---

## 1. 交付清单

| 交付 | 路径 | 说明 |
|---|---|---|
| 场景/keyart 新图 | `public/assets/scenes/*-v3.png` | 15 张 PNG（12 场景 + 3 keyart，256 色优化，1920×1080 / 2560×1440）正式入库；另 1 张候选在 `deliver/H-03/candidates/` |
| 卡面同名 JPG | `public/assets/scenes/*-v3.jpg` | 15 张 JPG q90（+1 候选 JPG），按 H-01 卡面 `card_path` 导出，便于前端直接引用 |
| 视觉/提示词/清单文档 | `docs/art/H-03-scenes-refresh.md` | 方向、色值、16 条中英提示词、逐张记录、checklist、keyart 3 版概念、回退与接入、来源授权 |
| 提示词 JSON | `deliver/H-03/prompts.json` | 16 条：id/中文主体/英文 prompt/seed/尺寸/输出/回退 |
| 原始记录 | `deliver/H-03/run-log.json` | 模型/环境/每张耗时/原生哈希/后处理参数/负向词 |
| 生成脚本 | `deliver/H-03/gen-h03.py` | 可复跑：本地扩散 raw → 裁边/放大/调色/PNG+JPG → 联系表 |
| 清单 | `deliver/H-03/manifest.json` | 图片与文档文件级 sha256、尺寸、工具/参数/种子/耗时、checklist |
| 自检 | `deliver/H-03/check-h03.py`、`deliver/H-03/SELFTEST.txt` | PNG/JPG 尺寸、元数据、色板/低照度、keyart 左留白、文档覆盖、manifest 哈希 |
| 联系表 | `deliver/H-03/contact-sheet.png` | 16 宫格总览 |
| 人工筛选记录 | `deliver/H-03/selection.json` | 逐张 checklist 判定与备注 |

## 2. 改前 → 改后指标

| 指标 | 改前 | 改后 |
|---|---|---|
| 新场景/主视觉图 | 0 张新图（旧场景图不在当前 clone 快照；H-01 只交文字提示词） | **15 张真图入库**（12 场景 + 3 keyart）+ 1 张候选（剑冢，未过主体）；≥6 张硬要求达成 |
| 出图通道 | 无（lead Lux3D 无额度） | 本地扩散 CPU：PyTorch 2.16.0+cpu + diffusers 0.43.0 + DreamShaper-8 + LCM LoRA |
| 视觉方向 | 旧 07-scene-images 偏冷蓝夜景、无安全区规范 | **暗潮绘本 × 船长日志** + 修仙水墨；token 色板锚定 |
| 色值 | 手写/无统一 | 取 `design-tokens-v2.json`：`#05070c/#080c12/#1e3a38/#4f7f78/#7fb3a8/#c9a86a/#e0b36a/#b23b32`，后处理色板映射 |
| 尺寸 | 无新规格 | 场景 1920×1080、keyart 2560×1440（按 H-01 卡面） |
| 记录 | 无 | 每张：工具/模型/LCM 6步/CFG 1.5/Scheduler/seed/耗时/负向词/后处理/PNG+JPG sha256 |
| 无文字/水印 | — | 15/15 入库图通过目视 + checklist；候选 1 张亦无文字；PNG 元数据写入 prompt/seed |
| HUD 安全区 | 无约定 | 主体中区、四角暗角；keyart 左 40% 额外压暗（脚本校验左亮度 < 右 80%） |
| 回退 | — | 新图全部 `-v3` 后缀不覆盖旧图；16 条回退表 |
| keyart 概念 | 1 条文字 prompt（keyart-v3-a.txt） | 3 版实图入库（A 山门云阶 / B 残卷命簿 / C 孤峰渡劫台），左 40% 强压暗留标题位，供 L-02/P-27 |

## 3. 逐张记录（工具/参数/种子/耗时）

| id | 场景 | 入库 PNG / JPG | 尺寸 | seed | 工具/参数 | 生成耗时(s) | 回退旧图 |
|---|---|---|---|---:|---|---:|---|
| `h03-gate` | 山门 | `public/assets/scenes/gate-v3.png` / `public/assets/scenes/gate-v3.jpg` | 1920×1080 | 4001 | local diffusion · DreamShaper-8 + LCM LoRA · 6 steps · CFG 1.5 | 76.65 | `assets/scenes/gate.jpg / assets/scenes/gate-v2.jpg` |
| `h03-map` | 宗门舆图 | `public/assets/scenes/sect-map-v3.png` / `public/assets/scenes/sect-map-v3.jpg` | 1920×1080 | 4002 | local diffusion · DreamShaper-8 + LCM LoRA · 6 steps · CFG 1.5 | 75.83 | `assets/scenes/sect-map-hi.jpg` |
| `h03-plaza` | 宗门广场 | `public/assets/scenes/plaza-v3.png` / `public/assets/scenes/plaza-v3.jpg` | 1920×1080 | 4003 | local diffusion · DreamShaper-8 + LCM LoRA · 6 steps · CFG 1.5 | 76.35 | `assets/scenes/plaza.jpg` |
| `h03-library` | 藏经阁 | `public/assets/scenes/library-v3.png` / `public/assets/scenes/library-v3.jpg` | 1920×1080 | 4004 | local diffusion · DreamShaper-8 + LCM LoRA · 6 steps · CFG 1.5 | 75.9 | `assets/pano/library.jpg` |
| `h03-forest` | 迷雾森林 | `public/assets/scenes/forest-v3.png` / `public/assets/scenes/forest-v3.jpg` | 1920×1080 | 4005 | local diffusion · DreamShaper-8 + LCM LoRA · 6 steps · CFG 1.5 | 80.03 | `assets/pano/forest.jpg` |
| `h03-alchemy` | 丹房 | `public/assets/scenes/alchemy-v3.png` / `public/assets/scenes/alchemy-v3.jpg` | 1920×1080 | 4006 | local diffusion · DreamShaper-8 + LCM LoRA · 6 steps · CFG 1.5 | 73.76 | `assets/pano/alchemy.jpg` |
| `h03-sword` | 剑冢 | `deliver/H-03/candidates/h03-sword-v3-candidate.png` / `deliver/H-03/candidates/h03-sword-v3-candidate.jpg` | 1920×1080 | 4307 | local diffusion · DreamShaper-8 + LCM LoRA · 6 steps · CFG 1.5 | 79.24 | `assets/pano/sword.jpg` |
| `h03-realm` | 后山秘境 | `public/assets/scenes/realm-v3.png` / `public/assets/scenes/realm-v3.jpg` | 1920×1080 | 4008 | local diffusion · DreamShaper-8 + LCM LoRA · 6 steps · CFG 1.5 | 76.15 | `assets/pano/realm.jpg` |
| `h03-tribulation` | 渡劫台 | `public/assets/scenes/tribulation-v3.png` / `public/assets/scenes/tribulation-v3.jpg` | 1920×1080 | 4209 | local diffusion · DreamShaper-8 + LCM LoRA · 6 steps · CFG 1.5 | 77.75 | `assets/scenes/tribulation.jpg` |
| `h03-fu` | 符山 · 朱砂崖 | `public/assets/scenes/fu-v3.png` / `public/assets/scenes/fu-v3.jpg` | 1920×1080 | 4210 | local diffusion · DreamShaper-8 + LCM LoRA · 6 steps · CFG 1.5 | 78.42 | `assets/pano/fu.jpg` |
| `h03-zhen` | 阵眼 · 旧阵窟 | `public/assets/scenes/zhen-v3.png` / `public/assets/scenes/zhen-v3.jpg` | 1920×1080 | 4011 | local diffusion · DreamShaper-8 + LCM LoRA · 6 steps · CFG 1.5 | 77.46 | `assets/pano/zhen.jpg` |
| `h03-shop` | 百宝阁 | `public/assets/scenes/shop-v3.png` / `public/assets/scenes/shop-v3.jpg` | 1920×1080 | 4012 | local diffusion · DreamShaper-8 + LCM LoRA · 6 steps · CFG 1.5 | 76.02 | `assets/pano/shop.jpg` |
| `h03-cave` | 洞府 | `public/assets/scenes/cave-v3.png` / `public/assets/scenes/cave-v3.jpg` | 1920×1080 | 4013 | local diffusion · DreamShaper-8 + LCM LoRA · 6 steps · CFG 1.5 | 76.14 | `assets/pano/cave.jpg` |
| `h03-keyart-a` | 标题 keyart A · 山门云阶 | `public/assets/scenes/keyart-v3-a.png` / `public/assets/scenes/keyart-v3-a.jpg` | 2560×1440 | 4114 | local diffusion · DreamShaper-8 + LCM LoRA · 6 steps · CFG 1.5 | 78.29 | `assets/scenes/gate-v2.jpg` |
| `h03-keyart-b` | 标题 keyart B · 残卷命簿 | `public/assets/scenes/keyart-v3-b.png` / `public/assets/scenes/keyart-v3-b.jpg` | 2560×1440 | 4315 | local diffusion · DreamShaper-8 + LCM LoRA · 6 steps · CFG 1.5 | 77.45 | `assets/scenes/gate-v2.jpg` |
| `h03-keyart-c` | 标题 keyart C · 孤峰渡劫台 | `public/assets/scenes/keyart-v3-c.png` / `public/assets/scenes/keyart-v3-c.jpg` | 2560×1440 | 4116 | local diffusion · DreamShaper-8 + LCM LoRA · 6 steps · CFG 1.5 | 78.95 | `assets/scenes/gate-v2.jpg` |

- 工具/参数统一：本地扩散（PyTorch 2.16.0+cpu / diffusers 0.43.0 / DreamShaper-8 fp16→fp32 / LCM LoRA fused）；`LCMScheduler`，`steps=6`，`guidance_scale=1.5`，negative prompt 生效；原生 768×432；后处理：裁 8% 纸边 → LANCZOS 卡面尺寸 → token 色板映射（gamma 1.00 / blend 0.22）→ 暗角 0.26 → 颗粒 σ=0.006 → 锐化 1.10 → PNG-8 256 色 + JPG q90。
- 逐张耗时（生成秒）与种子见上表；完整记录含原始渲染 sha256、负向词、时间戳：`deliver/H-03/run-log.json`。
- 出图通道尝试：① 本地扩散 ✅（采用）；② `algorithmic-art` 技能——本环境可用技能无此技能（仅 `TRAE-browseruse` / `skill-creator`）；③ `blender` 未安装。故不写「阻塞」。

## 4. 自检与 checklist

命令：`/tmp/artvenv/bin/python deliver/H-03/check-h03.py`

<!-- SELFTEST_START -->
```text
PASS prompts.count · 16/16 (13 scenes + 3 keyart)
PASS prompts.unique_ids
PASS prompts.no_text_rule · 16/16 含 no text
PASS prompts.direction · 修仙水墨 × 暗潮绘本 × 船长日志（dark-tide storybook × captain's logbook ink-wash）
PASS prompts.palette_source · docs/art/design-tokens-v2.json (H-01 bundle, not yet merged to main)
PASS log.environment.tool_model · local diffusion (PyTorch CPU + HuggingFace diffusers + LCM LoRA) / DreamShaper-8 (Lykon/dreamshaper-8, license crea
PASS log.environment.params · steps=6 gs=1.5 scheduler=LCMScheduler
PASS images.exist · 15/16 存在
PASS images.min6 · 15 张入库（要求 ≥6）
PASS images.scene_keyart · scenes=12 keyart=3
PASS images.metadata · tool/steps/seed/elapsed/prompt_tokens/sha256 齐全
PASS images.png_dimensions · PNG 尺寸=卡面尺寸且 ≥300KB
PASS images.checklist · 无文字/无水印/色调/构图/HUD安全区 5 项通过
PASS images.palette_lowkey · 低照度 + token 青绿/暗金覆盖率达标
PASS keyart.left_safe_area · 左 40% 亮度 < 右侧 80%
PASS manifest.files · 42 个文件 sha256 校验通过
PASS manifest.images · 15 条图片记录
PASS docs.H-03-scenes-refresh.md · 16/16 id 覆盖
PASS docs.REPORT_H-03.md · 16/16 id 覆盖
{"passed": 19, "failed": 0, "images": 15, "scenes": 12, "keyart": 3}
```
<!-- SELFTEST_END -->

人工目视：逐张查看 16 张最终图 + 联系表；检查无文字/伪字/水印/签名/边框/人物；色调低照度青绿+暖金；keyart 左侧留白压暗。判定记录在 `deliver/H-03/selection.json`、`deliver/H-03/manifest.json`。

## 5. 与既有内容的对照 / 读过的文件

- 派单：`docs/handoff/DISPATCH_W4_ROUND4_80.md` §7 H-03 卡（13 场景 + keyart，至少 6 张入库、每张提示词/候选/入库/回退、keyart 3 版）。
- 视觉总纲：`docs/art/ART_BIBLE_v2.md`、`docs/art/design-tokens-v2.json`、`docs/art/H-01-prompt-packs.md`（均取自共享盘 `H-01/H-01-bundle.tar.gz`，main 尚未合入）。
- 既有方向：`docs/ART_DIRECTION.md`、`docs/07-scene-images.md`、`docs/art/prompts/keyart-v3-a.txt`。
- 代码现状（只读）：`src/scenes.js` 的 `SCENES` 12 键与 `./assets/scenes/*`、`./assets/pano/*` 引用；`vite.config.js` `base:'./'`；`.gitignore`；确认当前 clone 无 `public/` 与 `assets/` 旧图。
- 未改 `src/`、HTML、CSS、`scripts/`、`package.json`；未提交 node_modules/模型权重/原始大图到仓库（模型仅在 `/tmp`）。

## 6. 残留 / 待 lead 定 / 风险

1. **H-01 未合入**：`ART_BIBLE_v2.md` / `design-tokens-v2.json` / `H-01-prompt-packs.md` 在主仓尚不存在，本卡从共享盘 H-01 bundle 读取并记录基线；lead 合入 H-01 后文档引用即可点开。
2. **双格式**：用户要求 PNG 入库，卡面路径写 `.jpg`；本卡双份都产出（`*.png` + `*.jpg`）。若嫌仓库体积，可只留 PNG 并调整 `card_path`（当前合计约 29.0 MB）。
3. **前端接入未做**：按规则不碰热文件（`src/scenes.js`、`scenes.html`、`index.html` 等）；接入建议把 12 个 `SCENES` 的 `img` 换到 `./assets/scenes/*-v3.jpg`，保留旧路径回退；cave/keyart 由 lane S 在面板/标题层接入。接入后需 1440/1920/390 实机截图验收（属 H-02/H-07/lane S 范围）。
4. **旧图回退实测缺失**：当前 clone 无 `assets/` 旧图，无法在本地验证旧路径；新图使用 `-v3` 不覆盖旧图，回退表已列。
5. **keyart 左 40% 留白**：已做后处理压暗并通过脚本亮度比检查，但部分构图左侧仍有山/云细节，标题叠字对比需 L-02/P-27/I-01 实机确认；如需要可再换 seed 出更空版本。
6. **模型许可**：DreamShaper-8 为 `creativeml-openrail-m`（OpenRAIL-M，可商用、有用途限制）；LCM LoRA 为 MIT。曾试 `sd-turbo` 因非商用许可弃用；如发行合规更严，待 lead 定是否改委绘/自训重出。
7. **画面内容**：本地扩散对「舆图 / 特定建筑细节」的还原有限（如 map 更像圣山全景而非精确 2D 舆图、gate 更像山门灯亭夜景）；主体气质/色调/安全区达标，但若要求逐地点精确可读，建议作为候选再由画师精修或换 seed 重抽。
