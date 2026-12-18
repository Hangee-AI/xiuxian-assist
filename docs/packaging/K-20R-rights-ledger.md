# K-20R · 素材授权台账（H-03 / H-04 / H-04R / 字体 / PNG-JPG 双份）

> 2026-12-17 · 基线 `deliver/H-03W` @ `7000261` → `deliver/K-20R`
> 口径来源：仓库代码、`docs/handoff/REPORT_H-03.md`、`REPORT_H-03W.md`、`docs/art/H-03-scenes-refresh.md`、共享盘 `H-04/REPORT_H-04.md`、`H-04R/REPORT_H-04R.md`、`docs/packaging/P-04-assets-ai-legal.md`、`docs/packaging/A-21-rights-ledger.md`。
> 只列可核对的事实与许可文本结论，**不做法律意见**；未确认项不写成「已清」。

> **W6-15 复核更新（2026-12-18，优先于下文旧行）**：
> - **发布树/线上音频 P0**：发布树 `efbdd46` 与线上有 8 首遗留 BGM（11.12 MiB）+ `tiyuan-01` + 2 段整段旁白，来源为旧版剪映导出件/未知，无商用凭证；不是 L-02 的 4 首 Purple Planet 46s 片段。必须下线或补授权（`L-02-rights-ledger.md §12`）。
> - **G-01 PASS**：OpenRAIL-M/++ 全文、模型卡、HF 官方权重 sha256 已归档 `docs/packaging/asset-receipts/openrail/`；**G-02 PASS**：`THIRD_PARTY_LICENSES.txt` 已生成并接入 `publish.sh`（发布树待重建）；**G-04 BLOCKED**：Steamworks AI 披露回执仍缺（用户/lead）；**G-08 BLOCKED**：法务/lead 签收。
> - **发布树逐文件台账**：`L-02-publish-tree-ledger.json` 751 文件 100% 有状态（CLEAR 504 / BLOCKED 247）；旧 NPC/CG/全景/妖兽/视频/Meowa 剑狱等仍为 P1 未确认；H-04X 8 张结局 CG 此前未同步，已补 `publish.sh` 待重建。
> - **字体/贴图/音效/图标/插画**：基线 130 文件 100% 一致；H-03/H-04C/H-04X OpenRAIL 凭证已补；3 图标为纯手写 SVG；SDXL 基线/发布树 0 命中。

---

## 0. 一句话结论

- **H-03 场景图（15 张入库 + 1 张候选未入库）**：本地扩散 **DreamShaper-8 + LCM LoRA** 生成，许可为 **CreativeML OpenRAIL-M**（DreamShaper-8）+ **openrail++**（LCM LoRA 权重）；可商用，但须遵守 OpenRAIL 使用限制，且**模型权重不随仓库/发行包分发**。
- **H-03 的 LCM LoRA 许可更正**：`REPORT_H-03.md` 曾把 LCM LoRA 记成 MIT；`REPORT_H-04R.md` 已按 Hugging Face 模型卡元数据更正为 **openrail++（OpenRAIL++-M）**。本台账采用更正后的口径：代码仓可能是 MIT，**权重按 OpenRAIL++**。
- **H-04 的 SDXL-turbo 产物**：许可为 **Stability AI Non-Commercial Research Community License**，**不可商用/禁止进入交付与发行包**（标红，见 §4）。
- **H-04R**：全部 10 张由 DreamShaper-8 + LCM LoRA 重出，许可通道可商用；但报告结论 **0 张可直接上架**（5 张头像可作草稿，3 图标 + 1 CG + 1 场景不建议入库），且 **H-04R 分支未合入本基线 `deliver/H-03W`**，当前仓库 `public/assets/` 内只有 H-03 的 15 张场景/主视觉。
- **PNG/JPG 双份**：H-03 每张入库图都同时保留 PNG（正式源文件）与同名 JPG（卡面导出），另有 `public/assets/scenes/resp/` 60 张响应式派生文件；双份同源、同许可、同限制。
- **字体**：Noto Serif SC 子集，**SIL Open Font License 1.1**；需随包保留 OFL 全文与版权行（基线快照无 `public/assets/fonts/`，需在完整工作区确认）。

---

## 1. 模型许可对齐表

| 模型 | 来源（可点） | 许可 | 能否商用 | 用途 / 限制 |
|---|---|---|---|---|
| **DreamShaper-8** | https://huggingface.co/Lykon/dreamshaper-8 | `creativeml-openrail-m`（CreativeML OpenRAIL-M） | **可商用** | H-03、H-04R 底模；须遵守 OpenRAIL-M 使用限制（不得用于违法、伤害、欺诈/虚假信息、未成年人剥削、医疗/法律自动决策等）；再分发权重须随附限制条款——本项目只交付生成图、**不分发权重**；输出责任在发布方。 |
| **LCM LoRA SD1.5** | https://huggingface.co/latent-consistency/lcm-lora-sdv1-5 | `openrail++`（OpenRAIL++-M） | **可商用** | H-03、H-04R 加速 LoRA（fuse 进 UNet）；按 OpenRAIL++ 使用限制执行；**更正 H-03 报告中的 MIT 记录**；不分发权重。 |
| 备选 SD1.5 base | https://huggingface.co/runwayml/stable-diffusion-v1-5 | `creativeml-openrail-m` | 可商用（同 OpenRAIL-M 限制） | H-04R 备选底模，本轮未直接使用（DreamShaper-8 本身是 SD1.5 微调）。 |
| **SDXL-turbo（H-04）** | https://huggingface.co/stabilityai/sdxl-turbo | **Stability AI Non-Commercial Research Community License (2023-11-28)**（H-04 使用的 `AI-ModelScope/sdxl-turbo` 镜像随附 `LICENSE.TXT`） | **🚫 不可商用上架** | **标红：H-04 的 10 张草稿与 `compare-sdxl-vs-ds8.png` 内缩略图仅内部对照，禁止交付、禁止进入 dist / 发行包 / 商店素材。** 即使上游现协议改为受限商用，也不能沿用 H-04 镜像产物。 |
| sd-turbo（H-03 曾试） | https://huggingface.co/stabilityai/sd-turbo | Stability Non-Commercial | **不可商用** | 仅草稿尝试，未用于入库。 |
| Pollinations 在线生成 | — | 条款/输出权利不明确、带水印 | 不建议商用入库 | H-03 未使用。 |

> OpenRAIL-M / OpenRAIL++ 的共同限制要点（摘自许可用途限制，不做法律结论）：不得用于违法、伤害、欺诈/虚假信息、未成年人剥削、医疗/法律自动决策等；不得通过使用模型规避这些限制；发布方对输出与使用负责。上架前由用户/法务确认最终 OpenRAIL 义务与 Steam AI 披露表单。

---

## 2. H-03 场景 / 主视觉逐项台账（当前 `public/assets/scenes/` 实际入库 15 张）

- 生成：本机 CPU 本地扩散（PyTorch 2.16.0+cpu / diffusers 0.43.0 / DreamShaper-8 fp16→fp32 / LCM LoRA fused），`LCMScheduler`，`steps=6`，CFG `1.5`，原生 768×432，后处理见 `docs/art/H-03-scenes-refresh.md`。
- 双份规则：每张图同时有 **PNG（正式源文件，PNG-8 256 色）** 与 **同名 JPG（卡面导出，q90）**；`resp/` 下为响应式 JPG/WebP 派生（场景 640/960/1280/1440，keyart 960/1600 + WebP）。三者同源、同许可、同限制，**不得单独再分发**（随游戏分发受限）。
- 许可：DreamShaper-8 = CreativeML OpenRAIL-M；LCM LoRA = openrail++；均在本机生成，无网图/库存图；种子/提示词/生成参数记录在 `deliver/H-03/` 与 `docs/art/H-03-scenes-refresh.md`（候选 `h03-sword` 未入库）。

| # | ID / 场景 | seed | PNG | JPG | 派生 | 来源 / 许可 | 限制 |
|---|---|---|---|---|---|---|---|
| 1 | `h03-gate` 山门 | 4001 | `public/assets/scenes/gate-v3.png` | `gate-v3.jpg` | `resp/gate-v3-{640,960,1280,1440}.jpg` | DreamShaper-8 + LCM LoRA（本地）；OpenRAIL-M / openrail++ | OpenRAIL 用途限制；不单独再分发；不分发权重 |
| 2 | `h03-map` 宗门舆图 | 4002 | `sect-map-v3.png` | `sect-map-v3.jpg` | `resp/sect-map-v3-*.jpg` | 同上 | 同上 |
| 3 | `h03-plaza` 宗门广场 | 4003 | `plaza-v3.png` | `plaza-v3.jpg` | `resp/plaza-v3-*.jpg` | 同上 | 同上 |
| 4 | `h03-library` 藏经阁 | 4004 | `library-v3.png` | `library-v3.jpg` | `resp/library-v3-*.jpg` | 同上 | 同上 |
| 5 | `h03-forest` 迷雾森林 | 4005 | `forest-v3.png` | `forest-v3.jpg` | `resp/forest-v3-*.jpg` | 同上 | 同上 |
| 6 | `h03-alchemy` 丹房 | 4006 | `alchemy-v3.png` | `alchemy-v3.jpg` | `resp/alchemy-v3-*.jpg` | 同上 | 同上 |
| 7 | `h03-realm` 后山秘境 | 4008 | `realm-v3.png` | `realm-v3.jpg` | `resp/realm-v3-*.jpg` | 同上 | 同上 |
| 8 | `h03-tribulation` 渡劫台 | 4209 | `tribulation-v3.png` | `tribulation-v3.jpg` | `resp/tribulation-v3-*.jpg` | 同上 | 同上 |
| 9 | `h03-fu` 符山 · 朱砂崖 | 4210 | `fu-v3.png` | `fu-v3.jpg` | `resp/fu-v3-*.jpg` | 同上 | 同上 |
| 10 | `h03-zhen` 阵眼 · 旧阵窟 | 4011 | `zhen-v3.png` | `zhen-v3.jpg` | `resp/zhen-v3-*.jpg` | 同上 | 同上 |
| 11 | `h03-shop` 百宝阁 | 4012 | `shop-v3.png` | `shop-v3.jpg` | `resp/shop-v3-*.jpg` | 同上 | 同上 |
| 12 | `h03-cave` 洞府 | 4013 | `cave-v3.png` | `cave-v3.jpg` | `resp/cave-v3-*.jpg` | 同上 | 同上 |
| 13 | `h03-keyart-a` 标题 keyart A | 4114 | `keyart-v3-a.png` | `keyart-v3-a.jpg` | `resp/keyart-v3-a-{960,1600}.{jpg,webp}` | 同上 | 同上 |
| 14 | `h03-keyart-b` 标题 keyart B | 4315 | `keyart-v3-b.png` | `keyart-v3-b.jpg` | `resp/keyart-v3-b-{960,1600}.{jpg,webp}` | 同上 | 同上 |
| 15 | `h03-keyart-c` 标题 keyart C | 4116 | `keyart-v3-c.png` | `keyart-v3-c.jpg` | `resp/keyart-v3-c-{960,1600}.{jpg,webp}` | 同上 | 同上 |
| — | `h03-sword` 剑冢（候选未入库） | 4307 | `deliver/H-03/candidates/h03-sword-v3-candidate.png` | 同名 `.jpg` | 无 | 同上 | **未进 `public/`；不随包** |

实测计数：`public/assets/scenes/*-v3.png` 12 张 + `keyart-v3-{a,b,c}.png` 3 张 = **15 PNG**；对应 **15 JPG**；`resp/` **60** 个派生文件。

---

## 3. H-04R 台账（DreamShaper-8 + LCM LoRA 重出，10 张草稿；基线未合入）

> 来源：共享盘 `H-04R/REPORT_H-04R.md`、`H-04R/images.zip`；分支 `deliver/H-04R`。**当前 `deliver/K-20R` 基线未包含该分支**，`public/assets/npc/` 也未入库；因此以下只作台账记录，不宣称随包。

| # | 资产 / 文件 | seed | 尺寸 | QA | 商用许可 | 入库/交付结论 |
|---|---|---|---|---|---|---|
| 1 | 陈执事 `portrait_chen_danfeng.png` | 8121 | 1024² | 13/14 | DreamShaper-8 OpenRAIL-M + LCM LoRA openrail++（可商用） | 草稿可用；竹骨扇非蒲扇、缺眉疤 |
| 2 | 守剑人 `portrait_sword_keeper.png` | 8201 | 1024² | 13/14 | 同上 | 草稿可用；非裹布断剑 |
| 3 | 青梧 `portrait_qingwu.png` | 8304 | 1024² | 12/14 | 同上 | 勉强草稿；白纸页非经卷、伪字风险 |
| 4 | 白棠 `portrait_baitang.png` | 8402 | 1024² | 12/14 | 同上 | 缺剑，草稿 |
| 5 | 宗主 `portrait_zongzhu.png` | 8503 | 1024² | 12/14 | 同上 | 缺玉坠，草稿 |
| 6 | 丹药 `icon_pill.png` | 8604 | 1024² RGBA | 8/14 | 同上 | **不建议入库**（3D 金球+圆环） |
| 7 | 符箓 `icon_talisman.png` | 8701 | 1024² RGBA | 11/14 | 同上 | **不建议入库**（非黄纸长条） |
| 8 | 剑意 `icon_sword_intent.png` | 8801 | 1024² RGBA | 10/14 | 同上 | **不建议入库**（黑圆环徽章） |
| 9 | 结局 CG `cg_ending_ledger.png` | 8901 | 1024² | 12/14 | 同上 | 风格漂移、缺红线/断剑 |
| 10 | 场景 `scene_gate.png` | 9001 | 1024² | 12/14 | 同上 | 风格漂移、缺暖灯/松枝 |

**结论**：许可通道可商用，但 **0 张可直接上架**；需画师精修或换可商用风格 LoRA/ControlNet 再重出。H-04R 分支的 `compare-sdxl-vs-ds8.png` 含 SDXL 对照缩略图，**不得随包/上线**。

---

## 4. 🚫 SDXL-turbo（H-04）红牌清单（不进交付）

| 项 | 事实 | 处理 |
|---|---|---|
| 模型 | `AI-ModelScope/sdxl-turbo` → 上游 `stabilityai/sdxl-turbo`；`LICENSE.TXT` 为 **Stability AI Non-Commercial Research Community License (2023-11-28)** | **不可商用** |
| H-04 产物 | 10 张草稿（5 头像/半身 + 3 图标 + 1 CG + 1 场景）位于 `deliver/H-04` 的 `docs/art/gen/h04/` | **禁止进入 `public/`、`dist/`、发行包、商店页截图/预告片** |
| 对照图 | `docs/art/gen/h04r/compare-sdxl-vs-ds8.png`（H-04R 分支）内含 SDXL 参考缩略图 | **仅内部对照，不得上线** |
| 说明 | 即使上游当前协议为受限商用，H-04 使用的是旧镜像随附的非商用许可；不能按上游新协议追溯 | 由 lead/法务最终确认；当前一律按禁止交付处理 |

---

## 5. 字体与其它第三方组件

| 资产 | 代码引用 / 位置 | 来源（可点） | 许可 | 状态 / 需补 |
|---|---|---|---|---|
| Noto Serif SC 子集 `NotoSerifSC-subset.woff2` | `src/fonts.js:9` 指向 `./assets/fonts/NotoSerifSC-subset.woff2` | Noto Serif SC（Google/Adobe） | **SIL Open Font License 1.1**（`https://scripts.sil.org/OFL`） | W6-15：基线已有 `public/assets/fonts/`（woff2 1,497,964 B + OFL 全文 4,350 B），逐字节核对通过；`@font-face` 实际存在；OFL 全文随包。 |
| three.js `0.170.0` | `package.json` 依赖；后山秘境/3D 渲染 | `https://github.com/mrdoob/three.js` | **MIT** | W6-15：MIT 全文与版权行已入 `THIRD_PARTY_LICENSES.txt`（待 lead 重建发布带入发布树）。 |
| pixelfx | `dungeon.html` 内嵌（`dungeon.html:15008` 起有 MIT 注释）；`scripts/build-pixelfx.mjs` | `https://github.com/patch-gg/pixelfx` | **MIT** | W6-15：`vendor/pixelfx/LICENSE` 全文已入 `THIRD_PARTY_LICENSES.txt`。 |
| Vite / esbuild | `package.json` devDependencies | `https://vitejs.dev/`、`https://esbuild.github.io/` | **MIT** | 仅构建期，不进运行包；全文已入 `THIRD_PARTY_LICENSES.txt`。 |
| `@manycore/aholo-*` | `package.json`；asset/lux3d/world/viewer | `https://www.npmjs.com/org/manycore` | `package-lock.json` 记录 **MIT**（5 包；上游全文未归档） | 用于资产生成脚本与独立技术演示页（`walk.html`/`viewer.html` 等）；当前发布树不含 walk/viewer；主玩法运行时不调用。 |
| 后山秘境五景 | `src/shijing/` | 纯代码 three.js 程序化几何/贴图/天空/水面/粒子/音效 | 原创代码（three.js MIT） | 无外部模型/贴图/音频，可对外写「纯代码 3D」。 |
| 音频 / 视频 / GLB / Fab / Meowa / TTS | 见 `A-21-rights-ledger.md`、`A-21-user-provided-list.md`、`L-02-publish-tree-ledger.json` | 剪映导出、豆包/即梦、Aholo、Fab/Megascans、Meowa、TTS | **多数未确认；发布树遗留 8 首 BGM + tiyuan-01 + 2 段旁白为 P0** | **不得写「全部已获商用授权」「BGM 已清权」**；逐项补凭证；发布树遗留 BGM 由 lead 下线/用户补授权；拿不到就替换/停用。 |

---

## 6. 存储与隐私事实（与游戏内「隐私政策」一致）

- 存档与设置只写浏览器 `localStorage`（键名前缀 `lingxu.`，主档 `lingxu.save.v1`、设置 `lingxu.settings.v1`、槽位 `lingxu.slots.v1`、备份 `lingxu.save.backup.v1`、坏档留底 `lingxu.save.corrupt.v1`、图鉴/成就/命格/后山/心渊/剑狱等本地键；会话使用 `sessionStorage`）。
- 无账号、无登录、无支付、无联机、无服务端存档；`package.json` 无广告/统计 SDK；`src/` 未发现遥测上报或运行时 AI 推理调用。
- 清浏览器站点数据/卸载会丢失本地存档；游戏内提供导出/导入 JSON 与三档存档（现有功能）。

---

## 7. AI 披露口径（与 P-02 Q7 / P-04 §2 一致）

游戏内已写入同一口径（`src/legal-config.js` `thirdParty.aiDisclosure`，经 `src/legal.js` 渲染到标题页与游戏内设置）：

> 本作在开发中使用生成式 AI 工具，全部内容在发售前生成完毕，游戏运行时不调用任何 AI 模型。文本为 AI 辅助起草后由开发者逐条改写、审校；场景全景、舆图、事件 CG、人物立绘、部分道具贴图为 AI 生成图像并经人工挑选与后期处理；背景音乐与部分环境音为 AI/程序化生成或素材处理；开场旁白为语音合成（TTS），不含真人配音，也不含对真人声音的克隆；开场动画为 AI 生成视频，经剪辑与画幅处理；后山秘境五景由代码程序化生成，后山 hub 与秘境四图的部分 3D 资产由 AI 3D 生成工具产出。以上内容不涉及对在世艺术家具体作品的模仿，也不含第三方 IP 角色。

**仍不能说的话**：不能写「全部素材已获商用授权」「BGM 已清版权」「AI 图/视频版权已清」「已通过 Steam AI 审核」「旁白由真人配音」。
