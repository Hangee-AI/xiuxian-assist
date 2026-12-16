# H-03 · 场景插画与主视觉重制（暗潮绘本 × 船长日志）

> 2026-12-17 · H-03 · 分支 `deliver/H-03` · 基线 `origin/main` @ `4f134a1`
> 视觉总纲：`docs/art/ART_BIBLE_v2.md` / `docs/art/design-tokens-v2.json`（来自 H-01 共享盘包 `H-01-bundle.tar.gz`，截至本卡开工尚未合入主仓）
> 提示词源：`docs/art/H-01-prompt-packs.md` §1 H-03 16 条（13 场景 + 3 标题 keyart）
> 交付：`public/assets/scenes/*-v3.png`（PNG 入库）+ 同路径 `*.jpg`（卡面文件名，便于直接接前端）+ `deliver/H-03/` 清单/脚本/原始记录
> 未改 `src/`、`index.html`、`scenes.html`、`vite.config.js`；未跑 `vite` / `build-*` / `release-check` / `publish.sh`。

---

## 0. 一句话

按 **「暗潮绘本 × 船长日志」** 重制 13 场景 + 3 版标题 keyart：低照度青绿夜山、旧纸墨线/晕染的绘本气质、唯一暖金灯火、极少量朱砂；色值锚定 `design-tokens-v2.json`，尺寸按卡面（场景 1920×1080、keyart 2560×1440），全部**本地扩散真图生成**（非网图/库存图），逐张记录工具/参数/种子/耗时；**15/16 入库（12 场景 + 3 keyart）**，`h03-sword` 因主体未过标「候选-未入库」并保留旧图回退。

---

## 1. 视觉方向与色值（暗潮绘本 × 船长日志）

在 `ART_BIBLE_v2.md` 的「修仙水墨 + 命簿册页」上，叠加本轮用户指定的 **暗潮绘本 × 船长日志** 方向：

| 维度 | 落法 |
|---|---|
| **暗潮** | 低照度夜景（蓝调时刻/星夜/雷云），大面积 `#080c12`/`#05070c` 墨色压暗，青绿冷光只勾轮廓与雾；画面情绪像退潮后的湿冷山夜，不亮、不甜、不霓虹。 |
| **绘本** | 手绘墨线 + 水粉/晕染块面，旧纸颗粒与轻微掉色，云/山/雾用平面化层次而不是照片质感；统一成一本可以翻的旧画册。 |
| **船长日志** | 像航海日志里的边区速写：暗角、纸边、墨渍、单一暖灯作为"日志里唯一亮着的那盏灯"；keyart B 直接是「旧木案 + 空白命簿 + 暗红丝线 + 铜灯」的日志视角。 |
| **色值唯一来源** | `docs/art/design-tokens-v2.json`：`bg.void #05070c`、`bg.ink #080c12`、`accent.qing-deep #1e3a38`、`accent.qing #4f7f78`、`accent.qing-hi #7fb3a8`、`accent.gold-deep #c9a86a`、`accent.gold #e8c98a`、`accent.lamp #e0b36a`、`accent.cinnabar #b23b32`。 |
| **构图/HUD 安全区** | 16:9；主体与高对比细节集中在中央（约 x 30–75%、y 28–74%）；四角压暗留 HUD/人物栏/底栏；keyart 左 40% 额外压暗为标题/菜单留白区。 |
| **禁止** | 画面内任何文字/伪字/匾额字/碑文/书页字/印章/水印/logo/UI/边框/签名；人物正脸；现代物件；紫霓虹；高饱和金；过曝 HDR。 |

> 与 H-01 提示词包的差异说明：H-01 给的是中文风格锁（水墨青绿 × 暗金 × 暖灯）；本卡按用户最新口径把风格词前移并替换为「Dark-tide storybook ink-wash illustration, captain's log sketchbook」，其余主体描述（13 场景 + 3 keyart 的地点/物件/安全区）逐条保留，色值仍取 `design-tokens-v2.json`。

---

## 2. 出图通道与参数（真图生成记录）

按用户指定顺序尝试：**① 本地扩散模型** 可行并采用；② `algorithmic-art` 技能本运行环境不可用（可用技能列表仅 `TRAE-browseruse` / `skill-creator`）；③ `blender` 未安装。因此不涉及「阻塞：无可用出图通道」。

| 项 | 值 |
|---|---|
| 工具 | 本地扩散：PyTorch 2.16.0+cpu + HuggingFace diffusers 0.43.0 + transformers 5.27.1 + Pillow 13.0.0 |
| 模型 | **DreamShaper-8**（`Lykon/dreamshaper-8`，SD1.5 微调，fp16 权重，CPU 以 fp32 加载） |
| 加速器 | **LCM LoRA** `latent-consistency/lcm-lora-sdv1-5`（fuse 进 UNet） |
| 调度器 / 采样 | `LCMScheduler`（LCM），6 steps，CFG `1.5`，negative prompt 生效 |
| 原生分辨率 | 768×432（16:9），随后 Pillow 后处理到卡面尺寸 |
| 后处理 | 裁掉 8% 生成的纸边 → LANCZOS 放大到 1920×1080 / 2560×1440 → token 色板渐变映射（gamma 1.00 / blend 0.22）→ 暗角 0.26 → 纸纹颗粒 σ=0.006 → 锐化 1.10 → 256 色 PNG-8（另导出同尺寸 JPG q90 到卡面 `*.jpg` 路径） |
| 种子 | 每张固定（见 §4 表；可用 `--only <id> --force` + 改 seed 复跑） |
| 耗时 | 逐张实测写入 `deliver/H-03/run-log.json` 与 `docs/handoff/REPORT_H-03.md`（单张约 75–80s，CPU 5 核） |
| 来源/授权 | DreamShaper-8：`creativeml-openrail-m`（OpenRAIL-M，允许商用但受用途限制）；LCM LoRA：MIT；权重来自 `hf-mirror.com`；输出由本机生成，**未使用任何网图/库存图**；提示词/种子/原始渲染哈希全部记录，供 P-24 台账。 |
| 复跑 | `/tmp/artvenv/bin/python deliver/H-03/gen-h03.py raw`；`/tmp/artvenv/bin/python deliver/H-03/gen-h03.py grade`；`/tmp/artvenv/bin/python deliver/H-03/gen-h03.py sheet`（模型放 `/tmp/models/dreamshaper-8` 与 `/tmp/models/lcm-lora-sdv1-5`，可用 `H03_MODEL_DIR` / `H03_LORA_DIR` 覆盖） |

> 曾尝试的备选：`stabilityai/sd-turbo`（本地可跑、4 步 33s）因许可证为 **Stability AI Non-Commercial Research Community License**（非商用），不用于正式入库；`AI-ModelScope/stable-diffusion-v1-5` 原始模型 + LCM 画面不符合方向（发青过曝且带签名/白框）。最终采用许可更合适、画面达标的 DreamShaper-8 + LCM。

---

## 3. 16 条提示词（中英对照）

- 通用风格前缀（已写入每条英文 `prompt` 开头）：`Dark-tide storybook ink-wash illustration, captain's log sketchbook, Chinese xianxia: … Deep teal ink-black night, antique gold, textured paper, mist, no text, no people`
- 通用负面（每条共用，写入 `prompts.json.negative_recorded`）：`text, letters, words, chinese characters, calligraphy, fake glyphs, plaque writing, book text, seal, stamp, watermark, logo, signature, UI, border, frame, people, modern buildings, neon purple, oversaturated gold, HDR, blurry, low resolution`
- 全部 16 条完整中文主体描述（沿用 H-01 提示词包）+ 英文实跑 prompt 见 `deliver/H-03/prompts.json`；英文 prompt 均 ≤77 CLIP token（实测 64–74）。

### `h03-gate` · 山门

- **入库**：`public/assets/scenes/gate-v3.png`（卡面 `.jpg`：`public/assets/scenes/gate-v3.jpg`）；尺寸 `1920×1080`；回退：`assets/scenes/gate.jpg / assets/scenes/gate-v2.jpg`
- **中文主体（H-01）**：黎明将明未明，云海之上的半山石台，三间四柱石牌坊立在右中，三重飞檐，匾额留白；九十九级青石长阶斜向左下，风化石灯暖金火光，石狮，右上松枝，层叠青黛山峰。主体 x45–75%、y30–70%，左侧 0–35% 暗部留 HUD；无人物、无文字。
- **英文实跑 prompt（66 tok）**：

```text
Dark-tide storybook ink-wash illustration, captain's log sketchbook, Chinese xianxia: stone paifang mountain gate on cloud sea, long bluestone stairway, glowing warm amber stone lanterns, dark pines. Deep teal ink-black night, antique gold, textured paper, mist, no text, no people
```

- **Negative**：见 §3 通用负面（16 条共用）；`steps=6` `CFG=1.5` `scheduler=LCMScheduler (LCM LoRA fused)` `seed=4001` `原生 768×432` · **生成 76.65s** / 后处理 0.86s
- **状态**：admitted（云海山门+长阶+暖灯石亭；山门位于右中，左侧暗部留 HUD；无字无水印）

### `h03-map` · 宗门舆图

- **入库**：`public/assets/scenes/sect-map-v3.png`（卡面 `.jpg`：`public/assets/scenes/sect-map-v3.jpg`）；尺寸 `1920×1080`；回退：`assets/scenes/sect-map-hi.jpg`
- **中文主体（H-01）**：2.5D 俯瞰全山宗门舆图（带透视山水画，不是平面 UI 地图）：山门长阶左下、广场中心、藏经阁右后、丹房左、剑冢山顶偏左、后山秘境山背后、渡劫台右上孤峰、迷雾森林左下、洞府右下、百宝阁中右、符山朱砂崖左上、阵眼旧阵窟右中；墨线山道相连，零星暖金灯火；地点之间低对比留白便于叠热点；无文字、无图标、无标记点。
- **英文实跑 prompt（74 tok）**：

```text
Dark-tide storybook ink-wash illustration, captain's log sketchbook, Chinese xianxia: bird's-eye painted map of a sacred mountain, sect plaza, library, alchemy house, sword mound, cave, tribulation peak, winding paths, tiny glowing lanterns. Deep teal ink-black, clouds, no text, no icons, no people
```

- **Negative**：见 §3 通用负面（16 条共用）；`steps=6` `CFG=1.5` `scheduler=LCMScheduler (LCM LoRA fused)` `seed=4002` `原生 768×432` · **生成 75.83s** / 后处理 0.8s
- **状态**：admitted（圣山全景+盘山长阶路线（偏山水全景而非精确 2D 舆图，地点间留白可叠热点）；无字无图标）

### `h03-plaza` · 宗门广场

- **入库**：`public/assets/scenes/plaza-v3.png`（卡面 `.jpg`：`public/assets/scenes/plaza-v3.jpg`）；尺寸 `1920×1080`；回退：`assets/scenes/plaza.jpg`
- **中文主体（H-01）**：半山圆形青石广场，石缝薄苔，中央偏下青灰测灵石；右后三开间木构大殿，黛瓦飞檐、朱红立柱、檐下暖黄灯笼；左侧回廊石栏；广场外云海与青黛群峰；晨光右侧斜射，地面水汽；左上与底部低对比留交互空地；无人物、无文字。
- **英文实跑 prompt（68 tok）**：

```text
Dark-tide storybook ink-wash illustration, captain's log sketchbook, Chinese xianxia: circular bluestone mountain plaza, spirit-testing stone, wooden hall with red pillars, glowing warm amber lanterns, cloud sea beyond. Deep teal ink-black, antique gold, mist, textured paper, no text, no people
```

- **Negative**：见 §3 通用负面（16 条共用）；`steps=6` `CFG=1.5` `scheduler=LCMScheduler (LCM LoRA fused)` `seed=4003` `原生 768×432` · **生成 76.35s** / 后处理 0.85s
- **状态**：admitted（青石广场+朱柱牌楼/大殿+暖金灯笼+云海；主体居中；无字）

### `h03-library` · 藏经阁

- **入库**：`public/assets/scenes/library-v3.png`（卡面 `.jpg`：`public/assets/scenes/library-v3.jpg`）；尺寸 `1920×1080`；回退：`assets/pano/library.jpg`
- **中文主体（H-01）**：藏经阁内部，四周直达屋顶深色木书架，竹简与线装书书脊全部素面无字；木藻井中央天窗，冷白天光落在中央读经案；案上空白经书与铜灯暖金光；细尘浮动，深色木地板，两侧纵深；左右边缘与顶部压暗；无人物、无文字。
- **英文实跑 prompt（64 tok）**：

```text
Dark-tide storybook ink-wash illustration, captain's log sketchbook, Chinese xianxia: ancient scripture library, towering dark wooden shelves, bamboo scrolls, cold light shaft on reading desk, small glowing bronze lamp, dust motes. Deep teal ink-black, antique gold, no text, no people
```

- **Negative**：见 §3 通用负面（16 条共用）；`steps=6` `CFG=1.5` `scheduler=LCMScheduler (LCM LoRA fused)` `seed=4004` `原生 768×432` · **生成 75.9s** / 后处理 0.79s
- **状态**：admitted（藏书阁深色书架+冷窗光+暖铜灯+案上空白书；书脊不可读；偏西洋书房但色调统一）

### `h03-forest` · 迷雾森林

- **入库**：`public/assets/scenes/forest-v3.png`（卡面 `.jpg`：`public/assets/scenes/forest-v3.jpg`）；尺寸 `1920×1080`；回退：`assets/pano/forest.jpg`
- **中文主体（H-01）**：山脚迷雾森林，参天古松与蕨类，树干厚苔，地面落叶断枝；窄土路自画面下方中央伸入雾中；浓雾贴地流动，远处树影与一盏孤零零暖黄小灯；冷青斜射光柱，青灰偏冷，湿度高；四角压暗；无人物、无文字。
- **英文实跑 prompt（65 tok）**：

```text
Dark-tide storybook ink-wash illustration, captain's log sketchbook, Chinese xianxia: misty ancient pine forest, mossy trunks, narrow dirt path into fog, one distant glowing amber lamp, cold light shafts. Deep teal ink-black palette, textured paper, mist, no text, no people
```

- **Negative**：见 §3 通用负面（16 条共用）；`steps=6` `CFG=1.5` `scheduler=LCMScheduler (LCM LoRA fused)` `seed=4005` `原生 768×432` · **生成 80.03s** / 后处理 0.83s
- **状态**：admitted（迷雾古松+土路+冷光柱；原图右下模型签名已由 8% 裁边去除；无字）

### `h03-alchemy` · 丹房

- **入库**：`public/assets/scenes/alchemy-v3.png`（卡面 `.jpg`：`public/assets/scenes/alchemy-v3.jpg`）；尺寸 `1920×1080`；回退：`assets/pano/alchemy.jpg`
- **中文主体（H-01）**：半开放木构丹房，粗木梁柱黛瓦，檐下纸灯；中央偏下三足青铜丹炉，炉口暗红余烬与一缕白烟；四周木架陶罐、药材抽屉、竹匾，标签素面无字；左侧晒药架，右侧敞开见云海松枝；晨光斜射丹炉烟气，细尘；底部留暗；无人物、无文字。
- **英文实跑 prompt（68 tok）**：

```text
Dark-tide storybook ink-wash illustration, captain's log sketchbook, Chinese xianxia: timber alchemy pavilion, bronze three-legged furnace with embers and white smoke, shelves of blank jars, drying herbs, cloud sea outside, glowing amber lamp. Deep teal ink-black, antique gold, no text, no people
```

- **Negative**：见 §3 通用负面（16 条共用）；`steps=6` `CFG=1.5` `scheduler=LCMScheduler (LCM LoRA fused)` `seed=4006` `原生 768×432` · **生成 73.76s** / 后处理 0.84s
- **状态**：admitted（半开放丹房+青铜丹炉余烬白烟+药架云海；罐标无字；无人物）

### `h03-sword` · 剑冢

- **入库**：`deliver/H-03/candidates/h03-sword-v3-candidate.png`（卡面 `.jpg`：`deliver/H-03/candidates/h03-sword-v3-candidate.jpg`）；尺寸 `1920×1080`；回退：`assets/pano/sword.jpg`
- **中文主体（H-01）**：崖底石阵，两侧高耸湿润岩壁青苔藤蔓；中央圆形青石地插数十柄古剑，锈迹与褪色暗红布剑柄，中央偏右最高长剑；后方最高剑碑碑面磨平只有凹痕无字；崖顶漏下冷白天光照主剑；浅水倒映剑影，薄雾贴地；冷青灰；四角压暗；无人物、无文字。
- **英文实跑 prompt（70 tok）**：

```text
Dark-tide storybook ink-wash, Chinese xianxia: close-up of twenty old iron swords stabbed into dry cracked earth, rusted blades, faded red cloth on hilts, a flat stone stele slab behind, dark cave wall background, cold light from above. Deep teal ink-black, no text, no people
```

- **Negative**：见 §3 通用负面（16 条共用）；`steps=6` `CFG=1.5` `scheduler=LCMScheduler (LCM LoRA fused)` `seed=4307` `原生 768×432` · **生成 79.24s** / 后处理 0.91s
- **状态**：candidate（候选-未入库：4 次重抽（seeds 4007/4107/4207/4307）均未稳定出「数十古剑插地+剑碑」主体（多为山峰/土丘裂地）；文件留 deliver/H-03/candidates/，正式清单不含；旧图回退 assets/pano/sword.jpg）

### `h03-realm` · 后山秘境

- **入库**：`public/assets/scenes/realm-v3.png`（卡面 `.jpg`：`public/assets/scenes/realm-v3.jpg`）；尺寸 `1920×1080`；回退：`assets/pano/realm.jpg`
- **中文主体（H-01）**：后山山坳深处，湿润黑石与浅水潭倒映岩壁；正前方崖壁窄石门，门楣抽象云纹（不成字），门缝透青绿幽光；石径自下方中央伸来，两侧残破石像与半截石阶；崖上藤蔓细瀑；半圆崖壁古松，贴地雾，少量光点；青绿偏冷；主体 x35–75%、y35–75%；无人物、无文字。
- **英文实跑 prompt（67 tok）**：

```text
Dark-tide storybook ink-wash illustration, captain's log sketchbook, Chinese xianxia: hidden stone door in a cliff, abstract cloud carving, glowing teal seam, stone path, broken statues, shallow pool, hanging vines, waterfall mist. Deep teal ink-black, tiny amber lamp, no text, no people
```

- **Negative**：见 §3 通用负面（16 条共用）；`steps=6` `CFG=1.5` `scheduler=LCMScheduler (LCM LoRA fused)` `seed=4008` `原生 768×432` · **生成 76.15s** / 后处理 0.83s
- **状态**：admitted（后山秘境洞窟+青绿幽光+水潭+藤蔓；无字无人物）

### `h03-tribulation` · 渡劫台

- **入库**：`public/assets/scenes/tribulation-v3.png`（卡面 `.jpg`：`public/assets/scenes/tribulation-v3.jpg`）；尺寸 `1920×1080`；回退：`assets/scenes/tribulation.jpg`
- **中文主体（H-01）**：孤峰顶端圆形石台，地面同心圆阵纹缝隙渗暗红雷火余烬；边缘风化断柱与断裂铁链；台心留空；头顶深青雷云冷白电光滚动不刺眼；四周云海与更低群山，峰缘暖金余晖勾亮；风吹松枝残幡；冷青蓝为主暖金只做轮廓光；顶部 HUD 区压暗；无人物、无文字。
- **英文实跑 prompt（70 tok）**：

```text
Dark-tide ink-wash storybook, Chinese xianxia: empty circular stone altar on mountain summit, carved concentric rings on floor, broken stone pillars, iron chains, dark teal storm clouds, faint lightning, warm gold rim light, sea of clouds below. Deep teal ink-black, antique gold, no text, no people
```

- **Negative**：见 §3 通用负面（16 条共用）；`steps=6` `CFG=1.5` `scheduler=LCMScheduler (LCM LoRA fused)` `seed=4209` `原生 768×432` · **生成 77.75s** / 后处理 0.94s
- **状态**：admitted（孤峰圆形石台+石塔+深青雷云+云海（seed 4209 重抽去掉人物）；无字无人物）

### `h03-fu` · 符山 · 朱砂崖

- **入库**：`public/assets/scenes/fu-v3.png`（卡面 `.jpg`：`public/assets/scenes/fu-v3.jpg`）；尺寸 `1920×1080`；回退：`assets/pano/fu.jpg`
- **中文主体（H-01）**：山间赭红朱砂崖壁，大片朱砂红被压暗有风化纹理；右下角粗石案，裁好黄纸、竹柄毛笔、盛朱砂小陶碟，纸上抽象墨痕不成字；案边未裁黄纸堆；风掀纸角，细小红尘；崖壁左侧模糊旧笔痕不可读；远处青绿山影云海；左侧与顶部低对比；无人物、无文字。
- **英文实跑 prompt（75 tok）**：

```text
Dark-tide ink-wash storybook, Chinese xianxia: a huge cinnabar-red cliff wall, rough stone ledge lower right holding yellow paper sheets, bamboo brush, small clay dish of red powder, wind lifting paper, misty teal mountains and cloud sea below. Deep teal ink-black, tiny cinnabar red, no text, no people
```

- **Negative**：见 §3 通用负面（16 条共用）；`steps=6` `CFG=1.5` `scheduler=LCMScheduler (LCM LoRA fused)` `seed=4210` `原生 768×432` · **生成 78.42s** / 后处理 0.89s
- **状态**：admitted（朱砂红峰+山脚小镇+青绿群山（未出石案/符纸细节，按「符山·朱砂崖」场景入库）；无书无字；按 item crop_frac=0.11 去边）

### `h03-zhen` · 阵眼 · 旧阵窟

- **入库**：`public/assets/scenes/zhen-v3.png`（卡面 `.jpg`：`public/assets/scenes/zhen-v3.jpg`）；尺寸 `1920×1080`；回退：`assets/pano/zhen.jpg`
- **中文主体（H-01）**：山腹圆形旧阵窟，窟顶细缝冷白天光垂直落窟心；整块青灰岩石地面刻大半圈古阵纹，右上方缺整齐扇形；阵纹为几何线条与抽象符文无文字；窟心低矮石台嵌磁石，散落碎石干藤；窟壁湿润，薄水汽尘埃；冷青灰，阵纹凹槽暗金反光；四角压暗；无人物、无文字。
- **英文实跑 prompt（71 tok）**：

```text
Dark-tide storybook ink-wash illustration, captain's log sketchbook, Chinese xianxia: circular old array cavern, crack in roof, cold light beam on stone floor carved with ancient geometric array, low stone platform, dust motes. Deep teal-grey ink-black, antique gold glints, no text, no people
```

- **Negative**：见 §3 通用负面（16 条共用）；`steps=6` `CFG=1.5` `scheduler=LCMScheduler (LCM LoRA fused)` `seed=4011` `原生 768×432` · **生成 77.46s** / 后处理 0.83s
- **状态**：admitted（圆形旧阵窟+顶缝冷光+低石台（地面几何阵纹未明显刻出，色调/安全区通过）；无字无人物）

### `h03-shop` · 百宝阁

- **入库**：`public/assets/scenes/shop-v3.png`（卡面 `.jpg`：`public/assets/scenes/shop-v3.jpg`）；尺寸 `1920×1080`；回退：`assets/pano/shop.jpg`
- **中文主体（H-01）**：宗门百宝阁内部，深色木架大小匣子陶瓶卷轴，匣面标签素面无字；顶层落灰木匣有一圈干净指痕；右侧厚木柜台，算盘铜灯素面木盒；柜脚刀痕嵌一点朱砂红；檐下暖黄纸灯照亮柜台货架；窗外青绿夜山云海冷光；旧木板地；左侧与顶部压暗；无人物、无文字。
- **英文实跑 prompt（67 tok）**：

```text
Dark-tide storybook ink-wash illustration, captain's log sketchbook, Chinese xianxia: sect treasure pavilion interior, dark wooden shelves of plain boxes and vases, heavy counter with abacus and glowing bronze lamp, warm paper lantern, night mountain through window. Deep teal ink-black, no text, no people
```

- **Negative**：见 §3 通用负面（16 条共用）；`steps=6` `CFG=1.5` `scheduler=LCMScheduler (LCM LoRA fused)` `seed=4012` `原生 768×432` · **生成 76.02s** / 后处理 0.82s
- **状态**：admitted（百宝阁室内+木架素盒+柜台铜灯纸灯+夜窗；标签无字；无人物）

### `h03-cave` · 洞府

- **入库**：`public/assets/scenes/cave-v3.png`（卡面 `.jpg`：`public/assets/scenes/cave-v3.jpg`）；尺寸 `1920×1080`；回退：`assets/pano/cave.jpg`
- **中文主体（H-01）**：后山背风处小石室洞府，青灰石壁粗糙，洞门外半人高石头有几道磨平浅刻痕不可读；中央偏左旧蒲团，旁边矮脚铜灯唯一暖金光；右侧木架素面陶罐与空白竹简；洞口望向青绿山影与一线晨雾，冷光斜照石地亮边；整体低对比安静留白，石壁无字画；左上与底部压暗；无人物、无文字。
- **英文实跑 prompt（71 tok）**：

```text
Dark-tide storybook ink-wash illustration, captain's log sketchbook, Chinese xianxia: small stone cave dwelling, rough blue-grey walls, straw meditation mat, low glowing bronze lamp, wooden rack with plain jars and blank scroll, cave mouth to teal mountains and dawn mist. Deep teal ink-black, no text, no people
```

- **Negative**：见 §3 通用负面（16 条共用）；`steps=6` `CFG=1.5` `scheduler=LCMScheduler (LCM LoRA fused)` `seed=4013` `原生 768×432` · **生成 76.14s** / 后处理 0.88s
- **状态**：admitted（洞府石室+铜灯+陶罐木架+洞外青绿山雾；地面卷册无字；安静留白）

### `h03-keyart-a` · 标题 keyart A · 山门云阶

- **入库**：`public/assets/scenes/keyart-v3-a.png`（卡面 `.jpg`：`public/assets/scenes/keyart-v3-a.jpg`）；尺寸 `2560×1440`；回退：`assets/scenes/gate-v2.jpg`
- **中文主体（H-01）**：左 40% 低对比远山/雾/暗部空景，右半与中央偏右：云海之上九十九级青石长阶斜向上至三间四柱石牌坊，三重飞檐薄雾，檐角暖金灯；石灯石狮松枝；层叠青黛群峰、瀑布水汽；青灰夜转微暖晨光；无文字、无印章、无水印、无 logo、无 UI、无边框。
- **英文实跑 prompt（75 tok）**：

```text
Dark-tide storybook ink-wash, captain's log sketchbook, Chinese xianxia: wide panorama, a small stone paifang mountain gate on the far right, long bluestone stairway through cloud sea, warm amber lanterns, pines, the entire left half is empty dark misty mountains. Deep teal ink-black, antique gold, no text, no people
```

- **Negative**：见 §3 通用负面（16 条共用）；`steps=6` `CFG=1.5` `scheduler=LCMScheduler (LCM LoRA fused)` `seed=4114` `原生 768×432` · **生成 78.29s** / 后处理 1.77s
- **状态**：admitted（山门云阶夜景+月+层峦；原图底部伪字与边框已由 8% 裁边去除；左 40% 后处理压暗留标题/菜单）

### `h03-keyart-b` · 标题 keyart B · 残卷命簿

- **入库**：`public/assets/scenes/keyart-v3-b.png`（卡面 `.jpg`：`public/assets/scenes/keyart-v3-b.jpg`）；尺寸 `2560×1440`；回退：`assets/scenes/gate-v2.jpg`
- **中文主体（H-01）**：右下与中右：深色旧木案，摊开泛黄线装命簿（纸页空白边缘卷起），暗红丝线自书脊垂下；旧砚台、搁笔、铜灯暖金光；背景极淡青绿远山与雾；纸纹木纹；案/命簿/灯集中右 55–90%，左 0–40% 深暗空桌面/山雾留白；命簿无可读文字；无第二个人影、无印章/水印/logo/UI/边框。
- **英文实跑 prompt（76 tok）**：

```text
Dark-tide storybook ink-wash, Chinese xianxia: a closed thick blank journal wrapped in dark red silk thread on a dark wooden desk at right, a bronze oil lamp glowing warm amber, inkstone and brush, teal mist behind; the entire left half is empty dark teal mist. Deep teal ink-black, antique gold, no text, no people
```

- **Negative**：见 §3 通用负面（16 条共用）；`steps=6` `CFG=1.5` `scheduler=LCMScheduler (LCM LoRA fused)` `seed=4315` `原生 768×432` · **生成 77.45s** / 后处理 1.77s
- **状态**：admitted（残卷命簿+铜灯+青瓷罐+茶盏+搁笔；书页为空白横线无可读字（重抽 seed 4315 去掉正文）；左 40% 深暗留白；写实静物与绘本感略偏，但作为 keyart B 可用）

### `h03-keyart-c` · 标题 keyart C · 孤峰渡劫台

- **入库**：`public/assets/scenes/keyart-v3-c.png`（卡面 `.jpg`：`public/assets/scenes/keyart-v3-c.jpg`）；尺寸 `2560×1440`；回退：`assets/scenes/gate-v2.jpg`
- **中文主体（H-01）**：右侧 55–80% 孤峰顶端圆形石台立于云海之上，同心阵纹、断柱断链，台缘暖金余晖细亮边；头顶深青雷云冷白电光隐约；层叠青黛群峰翻涌云海，山风吹松枝；冷青绿为主暖金只做轮廓光；左 0–40% 深暗云海/远山剪影/雾空景；无人物正脸、无文字、无印章/水印/logo/UI/边框。
- **英文实跑 prompt（75 tok）**：

```text
Dark-tide storybook ink-wash, captain's log sketchbook, Chinese xianxia: a circular carved stone altar on a lone peak far right above cloud sea, broken pillars, chains, storm clouds, lightning, warm gold rim light, the entire left half is empty dark misty clouds. Deep teal ink-black, antique gold, no text, no people
```

- **Negative**：见 §3 通用负面（16 条共用）；`steps=6` `CFG=1.5` `scheduler=LCMScheduler (LCM LoRA fused)` `seed=4116` `原生 768×432` · **生成 78.95s** / 后处理 1.51s
- **状态**：admitted（孤峰+雷云+青绿群山；左半云雾压暗留白；无字无人物（seed 4116 重抽去掉签名与边框））


---

## 4. 入库清单与逐张记录

**15 张入库**（12 场景 + 3 keyart）→ `public/assets/scenes/*-v3.png`（正式入库，256 色，≤~2.5MB/张）+ 同名 `.jpg`（卡面路径，供前端直接引用）；`h03-sword` 经 4 次重抽仍未稳定出「古剑插地 + 剑碑」主体，按规则标 **候选-未入库**，文件放 `deliver/H-03/candidates/`，不混入正式清单，旧图 `assets/pano/sword.jpg` 继续生效。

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

- 机器可读清单：`deliver/H-03/manifest.json`（文件、字节数、sha256、尺寸、seed、steps、CFG、耗时、checklist、回退图）
- 原始渲染候选（768×432）与耗时/种子：`deliver/H-03/run-log.json`；复跑脚本 `deliver/H-03/gen-h03.py`
- 联系表：`deliver/H-03/contact-sheet.png`（16 宫格，用于一眼比对统一性）

---

## 5. Checklist（清晰度 / 色彩 / 文字 / 构图 / HUD 安全区）

逐张目视检查 + 脚本复算（`node` 不需要；检查命令：`/tmp/artvenv/bin/python deliver/H-03/check-h03.py`，原始输出见 `deliver/H-03/SELFTEST.txt`）：

| 检查项 | 口径 | 结果 |
|---|---|---|
| 无 AI 文字/伪字 | 匾额/碑/书页/符纸/招牌无可读字或伪字 | 15/16 通过（无任何可读字/伪字） |
| 无水印/logo/签名/印章 | 画面内 0 处 | 15/16 通过（0 水印/logo/签名/印章） |
| 尺寸 | 场景 1920×1080；keyart 2560×1440；PNG 可打开 | 15/16 通过（PNG/JPG 尺寸=卡面） |
| 色调 | 低照度（平均亮度 <0.50）+ token 青绿/暗金覆盖率达标，无紫霓虹/过曝 | 15/16 通过（低照度 + token 青绿/暗金覆盖） |
| 构图 / HUD 安全区 | 主体在中区；四角压暗；keyart 左 40% 亮度 < 右侧 80% | 15/16 通过（keyart 左 40% 亮度 < 右 80%） |
| 清晰度 | 原生 768×432 → LANCZOS 放大 + 锐化 1.10；1920 宽下主体线条清楚、无糊团 | 15/16 通过（目视清晰，无糊团） |
| 旧图可回退 | 新文件全部 `-v3` 后缀，不覆盖旧图；回退表见 §7 | 通过 |

| id | 无文字 | 无水印 | 尺寸 | 色调/低照度 | 构图/HUD | 清晰度 | 状态 |
|---|---|---|---|---|---|---|---|
| `h03-gate` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | admitted |
| `h03-map` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | admitted |
| `h03-plaza` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | admitted |
| `h03-library` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | admitted |
| `h03-forest` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | admitted |
| `h03-alchemy` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | admitted |
| `h03-sword` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | candidate |
| `h03-realm` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | admitted |
| `h03-tribulation` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | admitted |
| `h03-fu` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | admitted |
| `h03-zhen` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | admitted |
| `h03-shop` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | admitted |
| `h03-cave` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | admitted |
| `h03-keyart-a` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | admitted |
| `h03-keyart-b` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | admitted |
| `h03-keyart-c` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | admitted |

---

## 6. 标题 keyart 3 版概念（供 L-02 / P-27）

| id | 概念 | 输出（PNG/JPG） | 尺寸 | 左 40% 留白 | 适用 |
|---|---|---|---|---|---|
| `h03-keyart-a` | **山门云阶**：右侧云海石阶通向石牌坊/灯亭，暖灯点睛；左侧深暗远山雾 | `public/assets/scenes/keyart-v3-a.png` / `.jpg` | 2560×1440 | 左侧压暗 0–40%，标题/主菜单叠左侧 | L-02 keyart 方案 A；标题首屏 |
| `h03-keyart-b` | **残卷命簿**：右侧旧木案 + 空白命簿 + 暗红丝线 + 铜灯；左侧空桌面/雾 | `public/assets/scenes/keyart-v3-b.png` / `.jpg` | 2560×1440 | 左侧压暗 0–40%，适合叠「灵墟」+ 两按钮（I-01） | L-02 keyart 方案 B；商店头图/社媒 |
| `h03-keyart-c` | **孤峰渡劫台**：右侧孤峰圆台/断柱/雷云，暖金轮廓光；左侧深暗云海雾气 | `public/assets/scenes/keyart-v3-c.png` / `.jpg` | 2560×1440 | 左侧压暗 0–40%，适合叠副标/英文标 | L-02 keyart 方案 C；预告片/商店胶囊 |

> 三版均无文字/印章/水印/logo/UI/边框；若 L-02/P-27 需要更大留白，前端可再叠 `linear-gradient(90deg, #05070c 0%, transparent 46%)`（已有 40% 压暗底）。

---

## 7. 旧图回退与接入

- **不覆盖旧图**：入库新图写 `public/assets/scenes/*-v3.png`（及卡面 `.jpg`），旧路径 `assets/scenes/*.jpg`、`assets/pano/*.jpg` 原样保留；回退只需把引用切回旧路径（或保持旧图不动）。未通过的 `h03-sword` 仅存 `deliver/H-03/candidates/`，不改 public。
- **回退表**（同 `prompts.json` / `manifest.json`）：

| 新图 | 卡面路径 | 回退旧图 |
|---|---|---|
| gate-v3 | `public/assets/scenes/gate-v3.png` / `.jpg` | `assets/scenes/gate.jpg` / `assets/scenes/gate-v2.jpg` |
| sect-map-v3 | `public/assets/scenes/sect-map-v3.png` / `.jpg` | `assets/scenes/sect-map-hi.jpg` |
| plaza-v3 | `public/assets/scenes/plaza-v3.png` / `.jpg` | `assets/scenes/plaza.jpg` |
| library-v3 | `public/assets/scenes/library-v3.png` / `.jpg` | `assets/pano/library.jpg` |
| forest-v3 | `public/assets/scenes/forest-v3.png` / `.jpg` | `assets/pano/forest.jpg` |
| alchemy-v3 | `public/assets/scenes/alchemy-v3.png` / `.jpg` | `assets/pano/alchemy.jpg` |
| sword（候选-未入库） | `deliver/H-03/candidates/h03-sword-v3-candidate.png` / `.jpg`（不入 public） | `assets/pano/sword.jpg`（保持生效） |
| realm-v3 | `public/assets/scenes/realm-v3.png` / `.jpg` | `assets/pano/realm.jpg` |
| tribulation-v3 | `public/assets/scenes/tribulation-v3.png` / `.jpg` | `assets/scenes/tribulation.jpg` |
| fu-v3 | `public/assets/scenes/fu-v3.png` / `.jpg` | `assets/pano/fu.jpg` |
| zhen-v3 | `public/assets/scenes/zhen-v3.png` / `.jpg` | `assets/pano/zhen.jpg` |
| shop-v3 | `public/assets/scenes/shop-v3.png` / `.jpg` | `assets/pano/shop.jpg` |
| cave-v3 | `public/assets/scenes/cave-v3.png` / `.jpg` | `assets/pano/cave.jpg` |
| keyart A/B/C | `public/assets/scenes/keyart-v3-{a,b,c}.png` / `.jpg` | `assets/scenes/gate-v2.jpg` |

- **接入说明（交 lead / lane S）**：本卡不改 `src/scenes.js`、`index.html`、`scenes.html`（热文件留给 lane S）；接入时把对应 `img`/背景引用改到 `./assets/scenes/*-v3.jpg`（或 `.png`），并保留旧路径作为 `onerror`/配置回退。仓库快照不含 `assets/` 旧图（发布树/`public/assets` 才带图），接入须在有图环境核对。
- **卡面路径冲突说明**：H-01 提示词包写 `.jpg`，本轮用户硬要求「PNG 入库 public/ 或卡面指定目录」；本卡**同时产出** PNG（正式入库）与同名 JPG（卡面路径，便于前端），不删改任一旧图。

---

## 8. 来源 / 授权 / 台账（配合 P-24）

- **生成方式**：本机 CPU 本地扩散（DreamShaper-8 + LCM LoRA），无第三方图床/网图/库存图；原始 768×432 渲染与最终 PNG/JPG 均由 `deliver/H-03/gen-h03.py` 确定性生成（固定 seed）。
- **模型许可**：DreamShaper-8 `creativeml-openrail-m`（OpenRAIL-M：允许商用，须遵守用途限制）；LCM LoRA `MIT`。模型权重不随仓库分发（仅本机 `/tmp/models`）。
- **记录字段**：每张图号/标题/提示词/负面/seed/steps/CFG/scheduler/原生尺寸/耗时/后处理参数/文件 sha256 均写入 `deliver/H-03/manifest.json` 与 `run-log.json`；PNG 内部也写入 `Title/Description/Comment` 元数据。
- **AI 披露**：全部场景/主视觉为 AI 生成图（本地模型），已在 manifest 标记；P-24 台账可按 manifest 逐条登记。
- **待补**：P-24 台账正文与 L-02/P-27 引用尚未在本卡改（避免碰其它卡文件）；lead 合入时把本卡 manifest 路径挂入 P-24。

---

## 9. 复跑与验证

```bash
# 1) 生成原生候选（16 张，约 20 分钟 @5 核 CPU）
/tmp/artvenv/bin/python deliver/H-03/gen-h03.py raw
# 2) 后处理到卡面尺寸 + token 色板 + PNG/JPG
/tmp/artvenv/bin/python deliver/H-03/gen-h03.py grade
# 3) 联系表
/tmp/artvenv/bin/python deliver/H-03/gen-h03.py sheet
# 4) 自检（尺寸/sha256/工具参数/种子/耗时/色板/文字 checklist/文档）
/tmp/artvenv/bin/python deliver/H-03/check-h03.py
```

- 说明：模型权重与 Python 环境在 `/tmp`（不入库）；复跑若在别机，需先装 `torch(diffusers/transformers/peft/Pillow)` 并准备 DreamShaper-8 fp16 + LCM LoRA 权重，再用 `H03_MODEL_DIR` / `H03_LORA_DIR` 指向。
- 自检原始输出见 `deliver/H-03/SELFTEST.txt`；本卡未跑 `vite` / `build-*` / `release-check` / `publish.sh`。

---

## 10. 残留 / 待 lead 定

1. **H-01 文档尚未合入 main**：`ART_BIBLE_v2.md`、`design-tokens-v2.json`、`H-01-prompt-packs.md` 取自共享盘 `H-01/H-01-bundle.tar.gz`；本卡 `public/assets/scenes` 不依赖这些文档运行，但文档引用在 H-01 合入后才可点开。
2. **`.jpg` vs `.png` 入库口径**：已按用户要求产出 PNG 并同时导出卡面 `.jpg`；若 lead 只要 PNG，可删 `public/assets/scenes/*.jpg` 并改 `manifest`/`card_path`。
3. **接入未做**：按规则未碰 `src/scenes.js`/`scenes.html`/`index.html`（热文件）；需 lane S 在合适窗口把 12 个 `SCENES` + cave/keyart 引用接到 `*-v3`，并做 1440/1920/390 实机截图验收。
4. **旧图回退核对**：当前 clone 快照无 `assets/` 旧图，无法本地验证 `onerror` 回退；接入时需在有 `public/assets`/发布树的环境核对旧路径存在。
5. **keyart 左 40% 构图**：已做后处理压暗，但部分 keyart 左侧仍有山/云细节（非纯空），标题叠字对比需 L-02/P-27/I-01 实机确认；必要时再出第 4 版或换 seed。
6. **模型许可**：DreamShaper-8 OpenRAIL-M 可商用但带用途限制；如发行合规要求更严格，请 lead 定是否改用自训/委绘重出。
