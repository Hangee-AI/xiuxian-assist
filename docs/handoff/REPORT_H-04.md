# REPORT_H-04 · 立绘/头像/结局 CG/图标实产（本地扩散通道第一轮）

> 2026-12-17 · 分支：`deliver/H-04`（基线 `origin/main` `4f134a1`）
> 未碰业务代码；未跑 `build-*` / `vite` / `release-check` / `publish.sh`；未部署、未 push main。
> 本报告不含任何 token/密钥。

## 0. 先看结论

- **实产 10 张可入库草稿（≥8 达成）**：5 张头像/半身 + 3 张透明底图标 + 1 张结局 CG 草稿 + 1 张场景插图草稿；全部来自本机 SDXL-turbo 4 步 512×512，2× Lanczos 放大到 1024×1024，统一 14 分 QA 表筛选，选中最差 2 张已做 pass-2 重做。
- **通道可用**：本机 CPU 单进程 4 步 512×512 单张 **16.56–17.90s**（120 张候选平均 17.22s，峰值内存 7.40GB），不需要 GPU 也能稳定出图。
- **不能当最终售卖成图**：这批是**第一版草稿**；2× Lanczos 放大偏软、道具细节有偏差；**840×1120 全身体立绘 BLOCKED（无 GPU + 内存 10GB，SDXL-turbo 840×1120 实测 OOM exit 137）**；**SDXL-turbo 权重是 Stability AI Non-Commercial Research Community License（非商用研究许可）**，上架前必须换可商用模型或取得商用授权（详见 §7，**待 lead 定**）。

## 1. 改了什么（仅新增，不改业务文件）

| 路径 | 内容 |
|---|---|
| `docs/art/gen/h04/portrait_*.png` ×5 | 头像/半身成图（1024×1024 RGB，纯白底） |
| `docs/art/gen/h04/icon_*.png` ×3 | 图标成图（1024×1024 RGBA，透明底） |
| `docs/art/gen/h04/cg_ending_ledger.png` | 结局 CG 草稿（1024×1024 RGB，可替换） |
| `docs/art/gen/h04/scene_gate.png` | 场景插图草稿（1024×1024 RGB，可替换） |
| `docs/art/gen/h04/contact-sheet.png` | 10 张总览拼图（2004×878） |
| `docs/art/gen/h04/prompts.json` | 10 张成图 + 1 张放弃角色的完整提示词/种子/参数/各轮种子/QA 分项/耗时 |
| `scripts/art/gen-local.py` | 可复跑脚本（`candidates` 出 4 种子候选 + 2×2 grid；`finalize` 放大/去背/拼 contact-sheet） |
| `docs/handoff/REPORT_H-04.md` | 本报告 |

> H-01 的 `docs/art/ART_BIBLE_v2.md` 不在当前 `main` 基线（`docs/art/` 只有 `prompts/keyart-v3-a.txt`）；本轮风格按用户给的口径「**暗潮绘本 × 有限色块 × 粗轮廓的东方修仙调性**」执行，所有提示词使用 closest 英文风格词（`dark tide storybook illustration, bold ink outline, flat limited color blocks`），**未写成照片写实**。

## 2. 方法与实测参数

- 模型：`AI-ModelScope/sdxl-turbo`（fp16 diffusers，ModelScope 拉取到 `/tmp/sdxl-turbo`，仓库不含权重）；CPU `bfloat16`，`StableDiffusionXLPipeline`，`torch.set_num_threads(5)`。
- 参数：**4 步**、`guidance_scale=1.0`（SDXL 管线即不做 CFG，单次前向）、512×512、单进程常驻串行（避免重复 import）。
- 提示词：**全英文、≤77 token**（脚本内置双 tokenizer 校验，选中 10 张最大 **73 token**）；中文提示词无效的结论沿用 ART-CHANNEL 实测，本轮不再用中文。
- 选种：每张资产每轮 4 个种子，统一 QA 表（14 分）打分选 1；不合格换种子/改提示重跑。
- 后处理：统一 **2× Lanczos**（512→1024，PNG）：
  - 头像/半身：纯白底 RGB（`portrait_qingwu` 用 `clean_white` 去掉贴纸米色底后合成纯白）；
  - 图标：白底 → 连通域 flood-fill 去背，输出 RGBA 透明底；
  - CG/场景：保留满幅画面，2× 放大。
- 统一 QA 表（每项 0–2，满分 14）：`单主体 / 构图完整 / 无多脸多人 / 道具正确 / 背景可用（纯白或可抠）/ 无画框水印文字 / 无明显手部畸形`。

## 3. 10 张清单（≥8 达成）

> 完整提示词见 §8 附录与 `docs/art/gen/h04/prompts.json`；`gen_s` 为 512 原图纯推理耗时（不含 2× 放大，放大 <1s）。

| # | 文件 | 类型 | 用途（游戏内） | 种子 | 步数 | 耗时 | QA | 尺寸/模式 |
|---|---|---|---|---|---|---|---|---|
| 1 | `portrait_chen_danfeng.png` | 头像/半身 | 丹房 陈执事（`elder_danfeng`） | 5101 | 4 | 17.62s | 13/14 | 1024² RGB 纯白底 |
| 2 | `portrait_sword_keeper.png` | 头像/半身 | 剑冢 守剑人（`sword_keeper`） | 6501 | 4 | 17.90s | 13/14 | 1024² RGB 纯白底 |
| 3 | `portrait_qingwu.png` | 头像/半身 | 道侣候选 青梧（`dao_lv_wenrou`/`c_01`） | 6801 | 4 | 17.68s | 13/14 | 1024² RGB 纯白底（clean_white） |
| 4 | `portrait_baitang.png` | 头像/半身 | 剑修 白棠（`dao_lv_swordgirl`/`c_03`） | 5303 | 4 | 16.56s | 12/14 | 1024² RGB 纯白底 |
| 5 | `portrait_zongzhu.png` | 头像/半身 | 宗主（`zongzhu`） | 7002 | 4 | 17.14s | 13/14 | 1024² RGB 纯白底 |
| 6 | `icon_pill.png` | 图标 | 丹药（丹道/物品栏） | 6203 | 4 | 16.77s | 14/14 | 1024² RGBA 透明底 |
| 7 | `icon_talisman.png` | 图标 | 符箓（制符/物品栏） | 6302 | 4 | 17.60s | 14/14 | 1024² RGBA 透明底 |
| 8 | `icon_sword_intent.png` | 图标 | 剑意（剑道/修行进度） | 5703 | 4 | 16.85s | 13/14 | 1024² RGBA 透明底 |
| 9 | `cg_ending_ledger.png` | 结局 CG 草稿 | 合卷/轮回结局意象（可替换） | 6401 | 4 | 17.06s | 13/14 | 1024² RGB 满幅 |
| 10 | `scene_gate.png` | 场景插图草稿 | 云海山门（标题/山门场景，可替换） | 5001 | 4 | 17.49s | 13/14 | 1024² RGB 满幅 |

QA 扣分点（如实）：
- 1 陈执事：蒲扇/白底成立；眉骨旧疤未画出，袍色偏灰非赭褐。
- 2 守剑人：白底贴纸干净、裹布断剑在背；袍偏灰非纯黑。
- 3 青梧：白底、汉服/发髻成立；**未持经卷**（手抚胸口），手指自然。
- 4 白棠：白底、高马尾白衣执剑；长剑在手非背后，握剑手指略糊。
- 5 宗主：白底无金环/无框；袍偏灰、玉坠未画出，人物偏年长。
- 6/7 丹药/符箓：单物件、粗轮廓、有限色块，白底去背后 alpha 透明（透明占比 80.6% / 62.7%），无字无框。
- 8 剑意：青玉直剑+金柄，白底透明；未画出环绕剑气。
- 9 结局 CG：满月/山门/石阶/铜灯/红线，粗轮廓低饱和；红线缠石而非断剑剑柄，草稿可替换。
- 10 山门场景：山门/双灯/满月/远山/水汽，粗轮廓有限色块；"云海"偏水面、松枝只余枯枝，草稿可替换。

## 4. 耗时与淘汰统计

- **单张真实耗时**（本次本机 CPU，4 步 512×512 bfloat16）：选中 10 张 **16.56–17.90s**，平均 **17.26s**；120 张候选总推理 **2066.1s**（平均 17.22s，min 16.35s，max 18.06s），峰值 RSS **7.40GB**（总内存 10,070MB，只能单进程串行）。
- 首轮 40 张（10 资产 × 4 种子）总耗时 **701.6s ≈ 11.7 分钟**（含首次模型加载）。
- 2× Lanczos 放大 + 去背 + contact-sheet：单张 <1s（`finalize` 全程数秒）。
- **被淘汰种子数：110**（120 张候选中选 10 张；含放弃角色苏持 8 个种子）。各资产候选数：陈执事 8、守剑人 12、青梧 20、白棠 8、宗主 16、苏持 8（放弃）、丹药 12、符箓 12、剑意 8、结局 CG 12、场景 4。
- 失败的主因（供后续提示词避坑）：
  1. `icon` / `portrait` 容易触发**装饰画框、回纹、伪字**（苏持两轮 8/8 带框+伪字；剑意/丹药/符箓首轮全带框或拼贴）；
  2. 女性半身容易带**花枝/圆窗/山水背景**，需用 `die-cut sticker, isolated on pure white background` 才能收成白底；
  3. `gold trim / jade pendant / sect master` 容易出**金环佛光/多头像设定页**（宗主 pass-2 首轮 4/4 失败，简化提示词后 seed 7002 成功）；
  4. 书页上的伪文字只能用「换概念（去书去字）」规避（结局 CG 第一版 12 个种子全是翻开的书+伪字）。

## 5. pass-2 改了什么 / 还差什么

**pass-2 触发**：第一轮 10 张摆上 `contact-sheet.png` 统一评审，选最差 2 张重做：

| 资产 | 第一轮问题（已淘汰） | pass-2 做法 | 结果 |
|---|---|---|---|
| `portrait_qingwu` | seed 6601：现代无袖青裙、无经卷，气质偏现代 | 改提示词（长袖汉服+经卷+白底贴纸），seed 6801–6804；用 `clean_white` 去掉贴纸米色底合成纯白 | 选 **6801**：汉服发髻成立、纯白底干净；**仍差经卷道具**（手抚胸口） |
| `portrait_zongzhu` | seed 6704：金色圆环+佛光感，像祖师不像宗主 | 去掉 `gold trim/jade pendant/sect master` 触发词，简化成「plain dark charcoal robe, one middle-aged man」，seed 6901–6904 仍 4/4 失败（多头像页/云纹边框），再简化到 seed 7001–7004 | 选 **7002**：单人白底、无环无框、短须沉稳；**袍偏灰、无玉坠** |

另：**`portrait_su_law`（执法长老/苏持）整卡放弃**——两轮 8 个种子全部带装饰画框 + 伪字，且道具始终是毛笔不是戒尺，不拿废图凑数；第 5 张头像改用 `portrait_zongzhu` 补齐，8 个失败种子已计入淘汰数与 `prompts.json` 的 `dropped` 记录。

**pass-2 后仍差什么**：
1. **画质只是草稿**：512 原生 → 2× Lanczos，放大后线条偏软，未做 Real-ESRGAN/人工修线；上架前需高清重跑或人工精修。
2. **道具/服装精度**：青梧缺经卷、宗主缺玉坠且袍偏灰、守剑人袍偏灰、白棠剑在手非在背、陈执事缺眉疤、剑意缺剑气、结局 CG 缺断剑剑柄、山门缺云海松枝——需要角色 LoRA / ControlNet / 参考图或画师返修。
3. **4 张头像的手/道具仍非零风险**：无角色 LoRA 时纯提示词抽卡，多脸/边框/伪字仍是高频废片来源（本轮废片率 110/120）。
4. **风格统一度**：10 张总体统一在「粗黑轮廓 + 有限青/米/金/红/墨色块 + 绘本平涂」，但 CG/场景更接近平涂海报（非厚涂），头像贴纸感略强；是否接受这一套为 H-01 方向的落地口径 **待 lead 定**。

## 6. 还差什么 / BLOCKED（如实）

### 6.1 BLOCKED：840×1120 全身体立绘 / GPU 缺失

本机**无 GPU**（当前复测 `nvidia-smi: command not found`；`free -m` 总内存 10,070MB、无 swap；CPU 4 核配额）。SDXL-turbo 在这台机器上 **840×1120 直接 OOM 被杀**，因此本轮只出 512×512 半身/头像/图标/草稿，**840 全身体立绘记为 BLOCKED**；同理 `keyart 2560×1440`、`1920×1080` 场景成图未尝试。

三条失败原始输出（引用 ART-CHANNEL 实测记录，本轮未重跑 840 以免重复 OOM）：

1) 无 GPU：
```text
/bin/bash: line 11: nvidia-smi: command not found
```
2) SDXL-turbo 840×1120 第 1 步后 SIGKILL（OOM）：
```text
  0%|          | 0/1 [00:00<?, ?it/s]
100%|██████████| 1/1 [00:24<00:00, 24.78s/it]
...
/bin/bash: line 34: 24109 已杀死               python3 -u /tmp/gen_sdxl2.py > /tmp/sdxl2.log 2>&1
Command failed with exit code 137
```
3) LCM-LoRA 4 步 840×1120 出成两个人（同提示词 512 是单人）：
```text
{"name": "lcm4_840_su", "w": 840, "h": 1120, "steps": 4, "guidance": 1.0, "seed": 1201, "gen_s": 75.39, "rss_gb": 4.93, "maxrss_gb": 5.55, "out": "/tmp/arttest/lcm4_840_su.png"}
```
（补充：SD1.5 20 步 840×1120 虽能出但 **503–504s/张**且 `sd15_ashi` 多人崩坏 + 原中文提示词被 CLIP 截断：`The following part of your input was truncated because CLIP can only handle sequences up to 77 tokens`。）

**解除条件**：给 ≥8GB 显存 GPU 机器重跑 SDXL/社区可商用底模 + 角色 LoRA；或接受 512→1024 草稿 + 人工精修。**待 lead 定**。

### 6.2 许可阻断（上架前必须处理）——待 lead 定

`AI-ModelScope/sdxl-turbo` 自带 `LICENSE.TXT` 为 **Stability AI Non-Commercial Research Community License Agreement**（2023-11-28），关键原文：

> "Non-Commercial Uses" means exercising any of the rights granted herein for the purpose of research or non-commercial purposes. Non-Commercial Uses does not include any production use of the Software Products or any Derivative Works.
> If you wish to use the Software Products or any Derivative Works for commercial or production use ... contact Stability AI at https://stability.ai/contact.

（注：协议同时写明 "Derivative Works do not include the output of any Model"，但使用该模型进行 production/commercial 仍受非商用条款限制；最终法律解释 **待 lead 定**。）
**建议**：这 10 张仅作内部草稿/原型，不直接进售卖包；上架前改用可商用底模（如 SDXL Base/Illustrious 等商用许可模型，或购买 Stability 商用授权）重跑同一 `prompts.json`（脚本无需改，换 `--model-dir` 即可）。

### 6.3 数量缺口（相对 H-04 原卡面）

- 人物头像/立绘：本轮 **5 张**（原卡面缺口清单 44 人物；`src/npc_pool.js` 现有 88 条目 / 85 个唯一文件名）；
- 结局 CG：本轮 **1 张草稿**（`src/data_achievements.js` `ENDING_KEYS` 共 12 个结局：`stele/return/push/back/nameless/thunder/out/bound/well/lamp/demon/heir`）；
- UI 图标：本轮 **3 张**（丹药/符箓/剑意，原卡面约 30 个；且原卡面写「线性风格」，本轮按用户给的「粗轮廓有限色块」绘本风出图，**口径待 lead 定**）；
- 缺口清单文档（原卡面 `docs/art/H-04-portraits-cg.md`）未新建，缺口与计数以本报告 §6.3 为准；若需单独文档请 lead 定。
- `public/assets/...` 未接入（本卡只落 `docs/art/gen/h04/` 生成包；旧素材零改动，可随时回退）。

## 7. 复跑方式（可照着再跑一遍）

模型不在仓库内；先准备 `/tmp/sdxl-turbo`（diffusers fp16 目录）。本次用 ModelScope 单文件接口拉取（ART-CHANNEL 记录约 24s；本机实测 6.94GB 并行 ~99s）：

```bash
mkdir -p /tmp/sdxl-turbo/{scheduler,text_encoder,text_encoder_2,tokenizer,tokenizer_2,unet,vae}
dl(){ curl -sS -L --retry 3 -o "/tmp/sdxl-turbo/$1" \
  "https://modelscope.cn/api/v1/models/AI-ModelScope/sdxl-turbo/repo?Revision=master&FilePath=$1"; }
for f in model_index.json scheduler/scheduler_config.json \
  text_encoder/config.json text_encoder/model.fp16.safetensors \
  text_encoder_2/config.json text_encoder_2/model.fp16.safetensors \
  tokenizer/merges.txt tokenizer/special_tokens_map.json tokenizer/tokenizer_config.json tokenizer/vocab.json \
  tokenizer_2/merges.txt tokenizer_2/special_tokens_map.json tokenizer_2/tokenizer_config.json tokenizer_2/vocab.json \
  unet/config.json unet/diffusion_pytorch_model.fp16.safetensors \
  vae/config.json vae/diffusion_pytorch_model.fp16.safetensors; do dl "$f"; done
```

依赖：`torch==2.16.0+cpu`、`diffusers==0.38.0`、`transformers==5.24.1`、`accelerate==1.16.0`、`safetensors`、`pillow`、`numpy`（本机已装）。

```bash
# 1) 出候选：每张资产按 prompts.json 当前 candidates 的 4 个种子生成（单进程常驻）
#    产物：/tmp/h04_candidates/<id>__s<seed>.png + <id>__grid.png + timings.jsonl
nohup python3 -u scripts/art/gen-local.py --mode candidates \
  --spec docs/art/gen/h04/prompts.json --raw-dir /tmp/h04_candidates \
  > /tmp/h04_candidates.log 2>&1 &

# 2) 选种：把 assets[].seed 改成挑中的种子（本轮已写好），再统一放大/去背/拼图
python3 scripts/art/gen-local.py --mode finalize \
  --spec docs/art/gen/h04/prompts.json --raw-dir /tmp/h04_candidates \
  --out-dir docs/art/gen/h04
```

> 实测：本机 40 张候选（10 资产 × 4 种子）总耗时 **701.6s**；脚本会自动校验提示词 ≤77 token 并拒绝超长提示词；`--only id1,id2` 可只跑部分资产；`--new-seeds "id:1,2,3,4"` 可换种子重抽。

## 8. 附录：10 张成图提示词与 QA 分项（同 `prompts.json`）

```text
[1 portrait_chen_danfeng] seed 5101 · 68 tok · 17.62s · QA 13/14 (single 2, comp 2, multi 2, prop 1, bg 2, frame 2, hand 2)
dark tide storybook illustration, bold ink outline, flat limited color blocks, Chinese xianxia, bust portrait of a kind weathered old man, gray topknot wooden pin, ochre patched robe, brow scar, holding palm-leaf fan, isolated on plain pure white background, no scenery, no frame, no text

[2 portrait_sword_keeper] seed 6501 · 65 tok · 17.90s · QA 13/14 (2,2,2,1,2,2,2)
die-cut sticker, isolated on pure white background, dark tide storybook illustration, bold ink outline, flat limited color blocks, Chinese xianxia, bust portrait of a cold middle-aged swordsman, stubble, rough black robe, cloth-wrapped broken sword on back, no frame, no text

[3 portrait_qingwu] seed 6801 · 70 tok · 17.68s · QA 13/14 (2,2,2,1,2,2,2) · post clean_white
die-cut sticker, isolated on pure white background, dark tide storybook illustration, bold ink outline, flat limited color blocks, Chinese xianxia, bust portrait of a gentle young woman in long-sleeved pale teal hanfu, white jade hairpin, holding an unrolled paper scroll, no ornament, no frame, no text

[4 portrait_baitang] seed 5303 · 60 tok · 16.56s · QA 12/14 (2,2,2,1,2,2,1)
dark tide storybook illustration, bold ink outline, flat limited color blocks, Chinese xianxia, bust portrait of a cold young swordswoman, high ponytail, plain white martial robe, long sword on back, isolated on plain pure white background, no scenery, no frame, no text

[5 portrait_zongzhu] seed 7002 · 64 tok · 17.14s · QA 13/14 (2,2,2,1,2,2,2)
die-cut sticker, isolated on pure white background, flat 2D storybook illustration, thick black ink outline, limited muted color blocks, bust portrait of one middle-aged Chinese man, short black beard, plain dark charcoal robe, serious calm expression, no ornament, no halo, no frame, no text

[6 icon_pill] seed 6203 · 55 tok · 16.77s · QA 14/14 (2,2,2,2,2,2,2) · cutout RGBA
minimalist flat storybook icon, one small round golden pill sphere with a soft jade glow, simple bold black ink outline, flat muted gold and teal colors, centered on plain pure white background, one object only, no capsule, no dish, no frame, no text

[7 icon_talisman] seed 6302 · 56 tok · 17.60s · QA 14/14 (2,2,2,2,2,2,2) · cutout RGBA
minimalist flat storybook icon, one vertical rectangular yellow paper talisman, simple bold black ink outline, abstract red cinnabar brush marks, flat muted colors, centered on plain pure white background, one object only, no frame, no border, no letters, no text

[8 icon_sword_intent] seed 5703 · 58 tok · 16.85s · QA 13/14 (2,2,2,1,2,2,2) · cutout RGBA
minimalist flat storybook icon, single vertical jade-green ancient sword, simple bold black ink outline, flat muted teal and dark gold colors, one object only, centered, generous white margin, isolated on plain pure white background, no frame, no border, no ornament, no text

[9 cg_ending_ledger] seed 6401 · 73 tok · 17.06s · QA 13/14 (2,2,2,1,2,2,2)
flat 2D storybook illustration, thick black ink outlines, limited muted color blocks, dark tide xianxia ending CG, full moon over ancient mountain gate and empty stone steps, a red thread tied between two broken sword hilts, lit bronze lantern, drifting ash, teal old paper dark gold, no people, no writing, no border, no frame

[10 scene_gate] seed 5001 · 54 tok · 17.49s · QA 13/14 (2,2,2,1,2,2,2)
dark tide storybook scene illustration, ancient stone mountain gate above cloud sea at dusk, weathered pillars, warm lanterns, ink pine branch, layered teal peaks, bold ink outlines, flat limited color blocks, muted teal and dark gold, no people, no text
```

## 9. AI 披露与产物 sha256

- **生成方式**：全部 10 张为本机本地扩散模型 `AI-ModelScope/sdxl-turbo`（fp16, CPU bfloat16）AI 生成，无外部服务、无第三方画师/图库输入；后处理仅 2× Lanczos、白底去背/合成、拼 contact-sheet（脚本 `scripts/art/gen-local.py`）。
- **模型来源**：ModelScope `AI-ModelScope/sdxl-turbo` → 上游 Stability AI SDXL-Turbo；许可见 §6.2（Non-Commercial Research Community License，**上架前必须换可商用模型或取得授权**）。
- **人工参与**：提示词编写、种子挑选、QA 打分、pass-2 重做由助手完成；无手工修图（除自动 clean_white 去底）。
- **产物 sha256**（与共享盘 `H-04/sha256.txt` 一致）：

```text
cc0e3a69845de7fdd969fcb0d97914a1c325e2672902b497d0f3ecea189d5a5e  docs/art/gen/h04/cg_ending_ledger.png
f278c3188f22950b654134e4621a0ff14ea22b257bc022c5f5af0d1ce7405460  docs/art/gen/h04/contact-sheet.png
9dae8b551e857b727858568fcd823b76dd78ac49a3d0748baa9bd355e11f96c5  docs/art/gen/h04/icon_pill.png
7e7d89d73c35550019f753c64866c0b2db9f34f95889dfbfa4db07d2adbf41a4  docs/art/gen/h04/icon_sword_intent.png
d0db99f61a1cf24e5edaee7583d6635d999bf927153fa541b00c8daa6f5fd9e8  docs/art/gen/h04/icon_talisman.png
2116324b589da1f53ec7915a21345af4ea4d7c1a56fa654ac66fb450277b6775  docs/art/gen/h04/portrait_baitang.png
5fa11e6ba6d16cc19124fdd3911529ad4036776a295c04146cea5cc706bf4807  docs/art/gen/h04/portrait_chen_danfeng.png
f907ef37bcba005a096a88345ed17858c7bb4e1db815f30290b20d703c0472d5  docs/art/gen/h04/portrait_qingwu.png
673c1b046e3ba52c38d97e4ee9133779132846dc1c9e00776a289f6c5d31fa7d  docs/art/gen/h04/portrait_sword_keeper.png
7eb990ca7eacbf98857f010132a3f3b89c28c489d0e3a56a5258e8a3efb8af5b  docs/art/gen/h04/portrait_zongzhu.png
f595925cedcfa850fc09f71cb114db0ae9730df0df48d5a53216a604ba4834d1  docs/art/gen/h04/scene_gate.png
5ab1ccc6f760f1d12610df2ed351c07c16c09ffe51be8065b7728713a49a44c3  docs/art/gen/h04/prompts.json
2edbac12246398007d021898efe5de6dbd43dd2322b0bf25c22d7f87d4523893  scripts/art/gen-local.py
```

## 10. 交付方式与推送结果

- 已在本机 `deliver/H-04` 分支完成 commit（`9d5cdba` 起，含本报告修订），**未推 main**；token 未写入任何仓库文件/报告/`.git/config`/日志（`.git/config` remote 已还原为无凭据 URL）。
- **push `deliver/H-04` 失败（如实记录，未自动重试）**：`remote: Permission to Hangee-AI/xiuxian-assist.git denied to Hangee-AI.` / `The requested URL returned error: 403`。token 仅用于本次 push 调用，未落盘；请 lead 核对 token 的 `Contents: write` 权限或改用有写权限的凭据后从 bundle 推送。
- 共享盘 `/trae/shared/agv2_4b4b9800d4a28307567ff33a00866025daa5eb15/H-04/` 已保留完整产物（不依赖远端）：`H-04.bundle`（完整历史 git bundle，可 `git fetch H-04.bundle deliver/H-04:deliver/H-04` 后 push）、`REPORT_H-04.md`、`sha256.txt`、`images.zip`（10 张成图 + `contact-sheet.png` + `prompts.json`）。
