# REPORT_H-04R — 可商用底模重出（DreamShaper-8 + LCM LoRA）

> 任务：H-04 的 10 张成图用的是 SDXL-turbo（Stability Non-Commercial License，**不能商用上架**）。H-04R 换可商用底模 DreamShaper-8 + LCM LoRA 重出同一批 10 张，保留 H-04 画质对照，如实写清质量差距。
> 分支：`deliver/H-04R`（基线 `deliver/H-04` @ `f3d4575`）。未碰业务代码；未跑 `build-*` / `vite` / `release-check` / `publish.sh`；未部署、未 push main。
> 日期：2026-12-17。

## 0. 结论摘要（先说实话）

1. **许可通道已打通**：H-04R 全部 10 张由 **DreamShaper-8（CreativeML OpenRAIL-M）+ LCM LoRA（OpenRAIL++）** 在本机 CPU 生成，**允许商用**（须遵守 OpenRAIL 使用限制，见 §2）。**SDXL-turbo 仅保留在 `compare-sdxl-vs-ds8.png` 里做对照，明确标注 `NON-COMMERCIAL / NOT SHIPPABLE`，没有进交付图集**。
2. **质量结论：商用版目前不够售卖标准，0 张可直接上架。**
   - **5 张头像/半身**（陈执事、守剑人、青梧、白棠、宗主）风格统一为扁平矢量+粗黑轮廓、白底，**可作草稿/占位**，但道具与细节未达标：陈执事是竹骨扇不是蒲扇且无眉疤；守剑人是普通直剑柄不是裹布断剑；青梧只拿一张白纸不是展开经卷（且纸面有细线伪字风险）；白棠**完全没有剑**；宗主**没有玉坠**。
   - **3 个图标（丹药 / 符箓 / 剑意）不达标，不建议入库**：DreamShaper-8 反复把"icon"画成圆环/徽章/3D logo；符箓变成红色"8"字形符、不是黄纸长条；丹药是带底座的 3D 金球；剑意是套在黑圆环里的剑+斩痕。抠图后仍带圆环/灰底，不能算合格透明图标。
   - **1 张 CG + 1 张场景**：氛围可用，但**风格漂移成厚涂夜景区**，与头像的扁平粗轮廓不一致；CG 缺红线与两截断剑剑柄，场景缺暖灯/松枝/云海层次。
   - **道具核对**：用户点名的三件关键道具——**经卷（青梧）、玉坠（宗主）、戒尺（苏持）——全部未达标**。苏持两轮 8 个种子仍未画出戒尺，维持 H-04 的放弃结论，不拿废图凑 10 张。
3. **对比结论**：H-04 的 SDXL-turbo 参考版在**风格贴合度与道具完整度上整体更好**（但不可商用）；DreamShaper 商用版只有"头像更精致的扁平矢量脸/衣纹"这一项局部占优，图标/场景/CG 明显更差。逐张判断见 §4/§5。
4. **840×1120 全身像：BLOCKED**。本机无 GPU、10GB 内存；DreamShaper-8 + LCM 6 步 840×1120 单张直接 OOM 被 SIGKILL（exit 137），无输出。解除条件见 §7。
5. **push**：按任务要求尝试一次，**403 即停、不重试**；结果见 §10。

## 1. 基线与运行环境

| 项 | 值 |
|---|---|
| 仓库 | `https://github.com/Hangee-AI/xiuxian-assist.git` |
| 基线 | `deliver/H-04` @ `f3d4575`（从共享盘 `H-04/H-04.bundle` 取回） |
| 交付分支 | `deliver/H-04R` |
| 机器 | CPU-only，`nproc=5`，内存 10GB，无 GPU（`nvidia-smi` 不可用） |
| Python / 库 | Python 3.13.5；torch `2.16.0+cpu`；diffusers `0.38.0`；transformers `5.24.1`；peft `0.19.1` |
| 生成脚本 | `scripts/art/gen-local-h04r.py` |
| 输出目录 | `docs/art/gen/h04r/` |

### 模型来源与校验（模型权重不进仓库）

下载自 `hf-mirror.com`（直连 huggingface.co 不可达），仅下载推理所需文件：

| 文件 | 大小 | sha256（前 16 位） |
|---|---|---|
| `Lykon/dreamshaper-8` → `unet/diffusion_pytorch_model.fp16.safetensors` | 1,719,125,304 B | `ac0a7f112b9485d3` |
| 同上 → `text_encoder/model.fp16.safetensors` | 246,144,152 B | `fda1f312e49f6671` |
| 同上 → `vae/diffusion_pytorch_model.fp16.safetensors` | 167,335,342 B | `ff38c7ec66a4ae76` |
| `latent-consistency/lcm-lora-sdv1-5` → `pytorch_lora_weights.safetensors` | 134,621,556 B | `8f90d840e075ff58` |

## 2. 许可结论：哪些可商用、哪些只能做草稿

> 以下是许可文本/模型卡层面的结论，**不构成法律意见**；Steam 上架前请 lead/法务确认 OpenRAIL 义务并完成 Steamworks AI 披露。

| 模型 | 来源（可点） | 许可 | 能否商用上架 | 本轮用途 |
|---|---|---|---|---|
| **DreamShaper-8** | https://huggingface.co/Lykon/dreamshaper-8 | `creativeml-openrail-m`（CreativeML OpenRAIL-M） | **可商用**，须遵守 OpenRAIL-M 使用限制 | **H-04R 底模，交付** |
| **LCM LoRA SD1.5** | https://huggingface.co/latent-consistency/lcm-lora-sdv1-5 | `openrail++`（OpenRAIL++-M） | **可商用**，须遵守 OpenRAIL++ 使用限制 | H-04R 加速 LoRA（fused），交付 |
| 备选：SD1.5 base | https://huggingface.co/runwayml/stable-diffusion-v1-5 ；https://huggingface.co/stable-diffusion-v1-5/stable-diffusion-v1-5 | `creativeml-openrail-m` | 可商用（同 OpenRAIL-M 限制） | 备选底模，本轮未直接使用（DreamShaper-8 本身是 SD1.5 微调） |
| **SDXL-turbo（H-04）** | https://huggingface.co/stabilityai/sdxl-turbo | H-04 使用的 `AI-ModelScope/sdxl-turbo` 镜像随附 `LICENSE.TXT` 为 **Stability AI Non-Commercial Research Community License (2023-11-28)**；上游模型卡现指向 Stability AI Community License（有限商用：需注册/署名，年收入门槛 <$1M） | **不可直接商用上架**；H-04 图仅作对照，禁止进交付 | **仅对照（compare 图内缩略图，标 REFERENCE ONLY）** |
| sd-turbo（H-03 尝试） | https://huggingface.co/stabilityai/sd-turbo | Stability Non-Commercial | 不可商用，仅草稿 | 未使用 |
| Pollinations 在线生成 | — | 服务条款/输出权利不明确、带水印 | 不建议商用入库 | 未使用 |

**要点：**
- OpenRAIL-M / OpenRAIL++ **允许商业使用**，但带使用限制（不得用于违法、伤害、欺诈/虚假信息、未成年人剥削、医疗/法律自动决策等）；再分发模型权重时须随附限制条款；输出责任在发布方。我们只交付生成图，不分发权重。
- **更正 H-03 报告口径**：H-03 报告把 LCM LoRA 记成 MIT；HF 模型卡元数据为 `openrail++`（代码仓可能是 MIT，但**权重按 OpenRAIL++**）。本轮按 `openrail++` 记录。
- H-04 的 SDXL-turbo 镜像许可与上游现协议存在版本差，即使想走"上游社区许可"也不能直接沿用 H-04 镜像产物；该口径**待 lead 定**，本轮直接绕开（换 DreamShaper-8）。

## 3. 生成配置与复现

- 模型：`Lykon/dreamshaper-8`（fp16 diffusers 权重，CPU 上以 fp32 加载）。
- 加速：`pipe.scheduler = LCMScheduler`；`load_lora_weights` + `fuse_lora()`。
- 推理：`StableDiffusionPipeline`，`enable_attention_slicing()`，`torch.Generator("cpu")`，`num_inference_steps=6`，`guidance_scale=1.5`（pass-2 一度试 1.8/2.0，成绩未超过 1.5），原生 512×512。
- 提示词：沿用 H-04 `prompts.json` 同一批 10 个资产（5 头像/半身 + 3 图标 + 1 CG + 1 场景）。为适配 SD1.5 CLIP，改写为"主体+道具在前、扁平粗轮廓风格词在后"的短句；脚本用 `CLIPTokenizer(add_special_tokens=True)` 强校验 **≤77 token**（入选 10 张实测 45–66 token）。每轮提示词与种子保存在 `docs/art/gen/h04r/prompts.json` 的 `prompt_history`。
- 4 选 1：每个资产 4 个种子；共生成 **80 张候选**（调提示词 12 张 + 首轮 40 张 + pass-2 28 张），**80 张全部留存记录**于 `prompts.json` 的 `candidates`（含 `gen_s`、`selected`）。
- 实测速度：**平均 58.17s/张**，53.42–59.79s；峰值 RSS 5.96GB；与 H-03 实测区间一致（CPU 单张 74–80s 为 768×432，本任务 512×512 约 58s）。
- 后处理（纯程序化，无手工修图）：2× Lanczos → **1024×1024**；头像用 `clean_portrait_bg` 把中性灰/浅色背景清理为纯白 RGB；青梧 8304 先裁边 6% 去掉原图绿色边框再回缩 512 再 2×；图标用 `remove_white_bg` 做白底连通域抠图 → RGBA；生成 `contact-sheet.png` 和 `compare-sdxl-vs-ds8.png`。
- 复现命令：

```bash
# 1) 4 种子候选（同一进程加载一次模型）
python3 scripts/art/gen-local-h04r.py --mode candidates \
  --spec docs/art/gen/h04r/prompts.json --raw-dir /tmp/h04r_candidates
# 2) 按 prompts.json 选定的 assets[].seed 做 2x/白底/抠图/拼版/对比图
python3 scripts/art/gen-local-h04r.py --mode finalize \
  --spec docs/art/gen/h04r/prompts.json --raw-dir /tmp/h04r_candidates \
  --out-dir docs/art/gen/h04r
```

> 注：`prompts.json` 中 `bonus_assets` 记录了苏持（戒尺，两轮 8 种子失败）和 `fullbody_baitang_840`（840×1120 OOM）的尝试；`assets` 恰为交付的 10 张。

## 4. 交付 10 张与 QA 明细

QA 表沿用 H-04 的 14 分制：`single_subject/2 + composition_complete/2 + no_multi_face/2 + prop_correct/2 + background_usable/2 + no_frame_text/2 + no_hand_deformity/2`。

| # | 资产 / 文件 | seed | 输出 | token | 生成 | QA | 结论（诚实） |
|---|---|---|---|---|---|---|---|
| 1 | 陈执事 `portrait_chen_danfeng.png` | 8121 | 1024² RGB 白底 | 66 | 54.78s | **13/14** | 草稿可用。扁平粗轮廓成立、纯白底；手持竹骨扇（非蒲扇），眉疤未画。 |
| 2 | 守剑人 `portrait_sword_keeper.png` | 8201 | 1024² RGB 白底 | 60 | 57.23s | **13/14** | 草稿可用。黑披风/胡茬/背后剑柄成立；不是裹布断剑。 |
| 3 | 青梧 `portrait_qingwu.png` | 8304（裁边6%） | 1024² RGB 白底 | 63 | 58.11s | **12/14** | 勉强草稿。绿色边框已裁掉、白底；手持白纸页而非展开经卷，纸面有伪字风险（no_frame_text 1）。 |
| 4 | 白棠 `portrait_baitang.png` | 8402 | 1024² RGB 白底 | 57 | 58.96s | **12/14** | **缺剑（prop 0）**。高马尾白衣成立、白底干净；可作草稿但不能算完整设定。 |
| 5 | 宗主 `portrait_zongzhu.png` | 8503 | 1024² RGB 白底 | 66 | 58.55s | **12/14** | **缺玉坠（prop 0）**。玄黑金纹袍/短须/无佛光成立；seed 8502 有玉坠但带金圆环，未采用。 |
| 6 | 丹药 `icon_pill.png` | 8604 | 1024² RGBA | 45 | 59.79s | **8/14** | **不建议入库**。3D 金球+底座+圆形底/外环，非扁平单物件，抠图仍留圆环。 |
| 7 | 符箓 `icon_talisman.png` | 8701 | 1024² RGBA | 50 | 59.50s | **11/14** | **不建议入库**。只有一笔红色符形，不是黄纸长条符，带投影/纸纹；pass-2 4 张更差。 |
| 8 | 剑意 `icon_sword_intent.png` | 8801 | 1024² RGBA | 50 | 59.17s | **10/14** | **不建议入库**。青玉剑+斩痕但套在粗黑圆环内，非单物件透明图标。 |
| 9 | 结局 CG `cg_ending_ledger.png` | 8901 | 1024² RGB | 66 | 58.32s | **12/14** | **风格漂移**。满月/山门/石阶/铜灯成立；无红线、无两截断剑剑柄；厚涂夜景非扁平绘本。 |
| 10 | 场景 `scene_gate.png` | 9001 | 1024² RGB | 56 | 55.50s | **12/14** | **风格漂移**。石山门/暮色云雾成立；无暖灯/松枝/云海层次；偏 3D 氛围图。 |

**整体质量判定（不为凑数洗地）：**
- **可直接上架成图：0 张。**
- **可作草稿/占位（需画师补道具+精修）：5 张头像/半身**（其中白棠缺剑、宗主缺玉坠、青梧纸页可疑，严格说只有陈执事/守剑人较接近"草稿可用"）。
- **不建议入库：3 图标 + 1 CG + 1 场景**（图标核心是形状/帧错误；CG/场景是风格与道具不达标）。
- 风格统一性：5 张头像彼此统一（扁平矢量+粗黑轮廓+白底）；CG/场景是厚涂，3 图标是 3D/徽章，**10 张放在一起并不统一**。`contact-sheet.png` 可直观看到这个断层。

## 5. 与 H-04 SDXL-turbo 并排对比（哪张更好、差在哪）

对比图：`docs/art/gen/h04r/compare-sdxl-vs-ds8.png`（左 SDXL-turbo 参考/禁止交付，右 DreamShaper-8+LCM 商用版）。

| 资产 | 哪张更好 | 差在哪 |
|---|---|---|
| 陈执事 | **SDXL 更好** | SDXL 有真·棕榈蒲扇、贴纸扁平感更统一；DreamShaper 是竹骨扇、脸更精致但缺眉疤、袍色偏黄黑。两者都没画出眉疤。 |
| 守剑人 | **SDXL 更好** | SDXL 明确画出裹布断剑横在背上、更贴设定；DreamShaper 只是黑披风+背后露出普通剑柄，少了"裹布/断"信息。 |
| 青梧 | **各有短长，SDXL 略好** | SDXL 白底/贴纸干净但**没经卷**、手放胸前；DreamShaper 手里有纸页（更接近道具）但像书信/纸片且有伪字风险，靠裁边才去掉绿框。 |
| 白棠 | **SDXL 更好** | SDXL 手持长剑、冷冽感强；DreamShaper 侧颜漂亮但**没有剑**。 |
| 宗主 | **DreamShaper 略好** | DreamShaper 玄黑金纹袍+中年感更贴 H-01 设定；SDXL 偏灰袍老者。两者都缺玉坠，SDXL 更贴纸风。 |
| 丹药 | **SDXL 明显更好** | SDXL 是单颗青玉金丹、粗轮廓、已干净透明；DreamShaper 变成 3D 金球+底座+圆环，思路跑偏。 |
| 符箓 | **SDXL 明显更好** | SDXL 是黄色长条符纸+朱砂符纹+粗轮廓；DreamShaper 是红色"8"形符号，完全不是符纸。 |
| 剑意 | **SDXL 明显更好** | SDXL 是青色玉剑+金柄、透明单物件；DreamShaper 剑+斩痕被套进黑圆环，像徽章。 |
| 结局 CG | **SDXL 更好（风格）**；DreamShaper 氛围更强 | SDXL 是扁平绘本山门+铜灯+月+石阶+红线，但缺断剑剑柄；DreamShaper 厚涂夜景区光影更好看，但丢红线/断剑且与头像不是一个画风。 |
| 场景 | **SDXL 更好** | SDXL 有山门+暖灯+月+青碧水面/山，叙事完整；DreamShaper 只有孤拱门+雾，缺灯/松/云海，偏 3D。 |

**汇总**：SDXL-turbo 参考版整体更贴 H-01 扁平绘本设定（但许可不可商用）；DreamShaper 商用版当前只能保住"头像扁平矢量"这一块，图标和场景明显退化。**换底模解决了许可，不等于解决了画风与道具；要继续达到售卖标准，需要风格 LoRA/ControlNet/画师精修，而不是继续盲抽种子。**

## 6. 道具核对（经卷 / 玉坠 / 戒尺等）

| 道具 | 对应资产 | 结果 | 说明 |
|---|---|---|---|
| **经卷** | 青梧 | ❌ 未达标 | 只画到一张白色纸页，不是展开经卷；纸面有细线伪字。 |
| **玉坠** | 宗主 | ❌ 未达标 | 8503 无挂坠；8502 有绿玉坠但整图带金圆环框，不能直接用。 |
| **戒尺** | 苏持（H-04 已 dropped） | ❌ 仍未达标 | H-04R 追加两轮共 8 种子，均未画出木尺，且多为圆框/拱框、年龄偏年轻；维持不纳入 10 张。 |
| 棕榈蒲扇 + 眉疤 | 陈执事 | ⚠️ 部分 | 扇子在手，但是竹骨扇；眉疤缺失。 |
| 裹布断剑 | 守剑人 | ⚠️ 部分 | 背后有剑柄，但非裹布、未表现断剑。 |
| 长剑（背剑/持剑） | 白棠 | ❌ 未达标 | 8402 无剑；pass-2 8411 有剑但圆框，未采用。 |
| 丹药/黄纸符/青玉剑 | 3 图标 | ❌ 未达标 | 3 个图标均出现圆环/3D/对象错误，不能当合格图标道具。 |
| 红线 + 断剑剑柄 / 暖灯 + 松枝 | CG / 场景 | ❌ 未达标 | CG 无红线断剑；场景无暖灯松枝。 |

## 7. 840×1120 全身像：BLOCKED

- **状态：BLOCKED**（无 GPU，且本轮实测内存不足）。
- 实测证据：用 `fullbody_baitang_840`（白棠全身立绘提示词，DreamShaper-8 + LCM，6 步，840×1120，1 seed）放在主进程最后试跑，进程被 OOM **SIGKILL（exit 137）**，无任何输出；与 H-04 报告中 SDXL 第 3 次 OOM 的现象一致，且本机 `nvidia-smi` 不存在、内存仅 10GB。
- **解除条件（满足任一即可重开 H-04R-840 卡片）**：
  1. 拿到 **≥8GB 显存**的 GPU 机器（fp16 推理，12GB 更稳），用 DreamShaper-8 + LCM LoRA 跑 840×1120 多 seed；或
  2. CPU 内存 **≥16–24GB**，配合 attention slicing / 分块 VAE，先出 1 张验证不 OOM（需接受单张分钟级耗时）；并且
  3. 质量上解决全身多人物/解剖崩坏：需要 full-body LoRA 或 ControlNet(OpenPose) + 画师修图，验收标准为 **840×1120、单主体、无多脸/多肢体、手部正常、与头像同画风**；
  4. 满足后仍需沿用本轮可商用模型链路，不得回退到 SDXL-turbo 交付。

## 8. Pass-2 记录（最差两张重做与如实结果）

- 首轮选片后把 10 张并排（`contact-sheet.png`）检查风格统一性、AI 崩坏与道具：
  - **硬伤最重**：`icon_pill`（8/14）、`icon_sword_intent`（10/14）；同批还有 `icon_talisman`（11/14）与 `portrait_qingwu`（4/4 圆框/绿框、无经卷）。
  - 因此除"最差 2 张"外，pass-2 一并重抽了 **7 个资产**：`portrait_qingwu`（4 张）、`portrait_baitang`、`portrait_zongzhu`、`icon_pill`、`icon_talisman`、`icon_sword_intent` 和 bonus `portrait_su_law`（共 24 张），合计 **28 张**。
- 重做结果（全部失败，未优于首轮，已如实记入 `prompt_history`）：
  - `portrait_qingwu` pass-2：仍是 4/4 圆形徽章框，其中 8313 还出现伪文字；最终改回首轮 8304，用**裁边 6% + 白底清理**去掉绿框，纸页仍非经卷。
  - `icon_pill` / `icon_talisman` / `icon_sword_intent` pass-2：去掉 "icon" 词、改为 "simple 2D hand-drawn illustration… single object" 后仍出现圆环/徽章/3D；符箓仍不是黄纸长条。保持首轮"最不坏"的 8604 / 8701 / 8801，并全部标为不建议入库。
  - `portrait_baitang` pass-2：8411 终于有剑柄但带圆框；8413 干净但无剑；保持首轮 8402（无剑）。
  - `portrait_zongzhu` pass-2：4/4 变深绿/黑底，玉坠仍不可用；保持首轮 8503（无玉坠）。
  - bonus `portrait_su_law` pass-2：4/4 仍无戒尺；维持不纳入 10 张。
- 结论：DreamShaper-8 对"扁平单物件图标/准确长道具/圆框抑制"的遵从不稳定，**靠换提示词继续抽卡收益很低**；建议下一阶段换可商用风格 LoRA 或 ControlNet，或直接交画师精修/重绘。

## 9. AI 披露口径与产物 sha256

- **AI 披露建议（与 H-01/H-04 口径衔接，供 P-02/P-04 引用）**：H-04R 交付的 10 张图均为 **AI 预生成内容**（本地运行 DreamShaper-8 + LCM LoRA，CPU 推理，非运行时实时生成）；提示词/种子筛选/QA/拼版与后处理（2× Lanczos、白底清理、图标抠图、裁边）由自动化脚本完成，无人工手绘修图。上架前须在 Steamworks「AI 生成内容披露」中声明"预生成美术资源，使用可商用开源权重（CreativeML OpenRAIL-M / OpenRAIL++）"；**SDXL-turbo 对照图仅内部比较，不随游戏发布、不得上线**。
- **产物 sha256**（与共享盘 `H-04R/sha256.txt` 一致）：

```text
c0d84c179c2e3260492992d51e2768a653b830c0fe85b0731e0bd1347d5cb706  docs/art/gen/h04r/cg_ending_ledger.png
03f5ba39d02e49134a0312d6dde2d094beb1d7b27065d50f801dcc7f89cf91ad  docs/art/gen/h04r/compare-sdxl-vs-ds8.png
a5713ff8e02c7088c70e285dc982255285c9d755ef598b60d5ade11b1f9bf2b4  docs/art/gen/h04r/contact-sheet.png
39f7a9f11424c7ec9e93d0b4de480f931118dd20258f464c1ed2dbe47b39915e  docs/art/gen/h04r/icon_pill.png
b9f079003def31b01c414213557449301903b0d886461caf94e5d24b88c4fde2  docs/art/gen/h04r/icon_sword_intent.png
a68f0d8d8beb1f9f3bef46ebfd45ec7f34ac712e2bdb4b0f16dd74364ba7cb73  docs/art/gen/h04r/icon_talisman.png
bb9a0e03ab07506af5c85caede141519c62d660ac4abcd51723cf37b874d1ae2  docs/art/gen/h04r/portrait_baitang.png
a8bf9a474a730d17e62a2429ee518677da07be7eb3e9b005ecebdece3a075499  docs/art/gen/h04r/portrait_chen_danfeng.png
1a62edf53ea4ec8cc1192ed3f132d6506d0d76ecba56f10ea937fb0fc325472e  docs/art/gen/h04r/portrait_qingwu.png
650beaf3df1b5d6ea49de23b2463bf7b9c66d4b08449726917b68c9a43b1c4b2  docs/art/gen/h04r/portrait_sword_keeper.png
119ffb6e6dea1a2b3b5daa374bc712bcdb284e4655b296565606382190b032dc  docs/art/gen/h04r/portrait_zongzhu.png
3c8e2efb641f0c2f837c3f25e7f5448d0162d5a26e8b9d30111d5788b8879daf  docs/art/gen/h04r/prompts.json
aa6cb4ecb15227affee2302a9c422a1e57c60dbcf0c66ccfd22291d382fa0c7f  docs/art/gen/h04r/scene_gate.png
```

## 10. 提交、push 与共享盘交付

- Commit：`deliver/H-04R` 提交包含 `scripts/art/gen-local-h04r.py`、`docs/art/gen/h04r/`（10 张成图 + `contact-sheet.png` + `compare-sdxl-vs-ds8.png` + `prompts.json`）、`docs/handoff/REPORT_H-04R.md`。
- **push 结果：见下方「push 记录」**（403 即停，不自动重试；token 仅用于本次 push 调用，未写入任何文件/报告/`.git/config`/日志）。
- 共享盘 `/trae/shared/agv2_4b4b9800d4a28307567ff33a00866025daa5eb15/H-04R/` 保留完整产物（不依赖远端）：
  - `H-04R.bundle`（含 `deliver/H-04R` 完整历史，可 `git fetch H-04R.bundle deliver/H-04R:deliver/H-04R` 后 push）
  - `images.zip`（10 张成图 + `contact-sheet.png` + `compare-sdxl-vs-ds8.png` + `prompts.json`）
  - `REPORT_H-04R.md`
  - `sha256.txt`

**push 记录（如实记录，未自动重试）**：尝试 `git push <token-url> deliver/H-04R:refs/heads/deliver/H-04R` 失败，返回：
`remote: Permission to Hangee-AI/xiuxian-assist.git denied to Hangee-AI.` / `The requested URL returned error: 403`（exit 128）。按任务要求 **403 即停，不重试**；token 仅用于本次 push 调用，未写入任何文件、报告、`.git/config` 或磁盘日志，已从输出中脱敏。请 lead 核对 token 的 `Contents: write` 权限或改用有写权限的凭据后，从共享盘 `H-04R.bundle` 推送：
`git fetch /trae/shared/agv2_4b4b9800d4a28307567ff33a00866025daa5eb15/H-04R/H-04R.bundle deliver/H-04R:deliver/H-04R && git push origin deliver/H-04R`

## 11. 待 lead 定

1. **是否接受"0 张可直接上架、5 张头像草稿"的现实**：下一轮是走"可商用风格 LoRA/ControlNet（需新许可审查 + GPU）"还是直接找画师按 H-04R 头像修道具（经卷/玉坠/戒尺/白棠剑/蒲扇眉疤）。
2. **OpenRAIL 义务由谁在发行前确认**（法务/lead），以及 Steam AI 披露与 P-02/P-04 口径对齐。
3. **SDXL-turbo 旧图处置**：H-04 `docs/art/gen/h04/` 仅保留作对照，发布包不得打包；是否需要在仓库加"禁止发布"说明由 lead 定。
4. **840×1120 全身像资源**：GPU 或大内存到位后再开卡片（解除条件见 §7）。
