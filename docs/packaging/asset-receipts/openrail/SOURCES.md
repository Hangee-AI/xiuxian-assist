# OpenRAIL 许可与权重取证（G-01）

> 归档日期：2026-12-18 · W6-15
> 口径：只归档公开许可全文、模型卡与官方仓库元数据；**模型权重本体不进入仓库、不随包分发**。本目录不构成法律意见。

## 1. 文件清单与来源

| 文件 | 内容 | 上游 URL | 获取日期 | 本地 sha256 |
|---|---|---|---|---:|
| `CreativeML-OpenRAIL-M.txt` | CreativeML Open RAIL-M（dated August 22, 2022）全文 | https://raw.githubusercontent.com/CompVis/stable-diffusion/main/LICENSE | 2026-12-18 | `be351ebe7ac01bcdbb018639aadcfd38f136b7dc3f2a3d4d3a24db51d1b210ef` |
| `CreativeML-OpenRAIL++-M.txt` | CreativeML Open RAIL++-M（dated November 24, 2022）全文 | https://huggingface.co/stabilityai/stable-diffusion-2/blob/main/LICENSE-MODEL（本环境经镜像 `https://gitee.com/hf-models/stable-diffusion-2/raw/main/LICENSE-MODEL` 取得，14,206 B；与 SD2.1 模型卡链接一致） | 2026-12-18 | `e514164be7f2ca2c0fb39e7283b01ab4a06d802837eaf171aa4645cfd7ee1157` |
| `DreamShaper-8-model-card.md` | `Lykon/dreamshaper-8` 模型卡（license: creativeml-openrail-m） | https://hf-mirror.com/Lykon/dreamshaper-8/raw/main/README.md（上游 https://huggingface.co/Lykon/dreamshaper-8） | 2026-12-18 | 见 `sha256sum` |
| `LCM-LoRA-sdv1-5-model-card.md` | `latent-consistency/lcm-lora-sdv1-5` 模型卡（license: openrail++） | https://hf-mirror.com/latent-consistency/lcm-lora-sdv1-5/raw/main/README.md（上游 https://huggingface.co/latent-consistency/lcm-lora-sdv1-5） | 2026-12-18 | 见 `sha256sum` |
| `weights.json` | 两个 HF 仓库的 revision、license 与权重文件 bytes/sha256；含与 `REPORT_H-04R.md §1` 前 16 位哈希的逐项比对 | `https://hf-mirror.com/api/models/<id>?blobs=true` | 2026-12-18 | — |

## 2. 权重取证结论

- 官方 API 返回值与 `docs/handoff/REPORT_H-04R.md §1` 记录的 4 个权重文件 **大小 + sha256 前 16 位全部一致**：
  - DreamShaper-8 `unet/diffusion_pytorch_model.fp16.safetensors` 1,719,125,304 B `ac0a7f112b9485d3…`
  - DreamShaper-8 `text_encoder/model.fp16.safetensors` 246,144,152 B `fda1f312e49f6671…`
  - DreamShaper-8 `vae/diffusion_pytorch_model.fp16.safetensors` 167,335,342 B `ff38c7ec66a4ae76…`
  - LCM LoRA `pytorch_lora_weights.safetensors` 134,621,556 B `8f90d840e075ff58…`
- 官方仓库 revision：DreamShaper-8 `a7e52b98680b1ba8ff7bce97c7f9f2e2e5337917`；LCM LoRA `cf2fced511dbe7e26c8d1d397e728fbab875db4b`。
- **残留（不冒充已逐字节核验）**：`REPORT_H-04R.md` 只记录了 16 位前缀，不是完整 64 位哈希；H-03 / H-04X 报告记录了相同模型名/本地路径（`/tmp/models/dreamshaper-8`、`/tmp/models/lcm-lora-sdv1-5`），但没有各自保存权重哈希快照。若需逐次运行级强证明，由 lead/用户在保留权重的机器上执行 `sha256sum` 补录；当前证据足以证明模型来源与许可全文。
- 许可全文关键句：OpenRAIL-M / OpenRAIL++-M 均允许商业使用并附 Use Restrictions；本项目只交付生成图、不分发权重；输出责任与用途限制由发布方承担。最终法律确认与 Steam AI 披露仍由 lead/法务/用户签收。

## 3. 复跑命令

```bash
sha256sum docs/packaging/asset-receipts/openrail/*
curl -sS -L 'https://hf-mirror.com/api/models/Lykon/dreamshaper-8?blobs=true' | head -c 400
curl -sS -L 'https://hf-mirror.com/api/models/latent-consistency/lcm-lora-sdv1-5?blobs=true' | head -c 400
```
