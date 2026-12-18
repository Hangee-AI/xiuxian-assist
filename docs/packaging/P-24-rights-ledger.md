# P-24 · 授权台账与版权清单（W5 集成版实测口径）

> W5 重对齐版 · 2026-12-17 · 卡 P-24（`docs/handoff/TASKS_WAVE4.md`）
> 基线：`main = 5e6c969`；交付分支 `deliver/P-24`，合入 `origin/lingxu/integration`（`56e379d`，含 LX-INT11 许可复核与 BGM 处置）。
> 当前版本：**v0.4.0**。
> 事实源：`docs/art/LICENSE_LEDGER_H07.md`、`docs/art/LICENSE_VERIFY.md`、`assets/CREDITS.md`、`src/bgm.js`、`src/audio.js`、`src/fonts.js`、`public/assets/`、`package.json`。
> 性质：文档（不做法律意见）；不把未确认写成已确认；不把已移除素材写成在包素材。

> **W6-15 复核更新（2026-12-18，优先于下文旧行）**：
> - 仓库 `public/assets/**` 130 文件仍 100% 一致；但**发布树 `efbdd46` / 线上实际有 8 首遗留 BGM（bgm-1..6 + battle + ending，11,663,817 B = 11.12 MiB）+ `assets/music/tiyuan-01.mp3` + 2 段整段旁白（intro-a-full/b-full）**，全部 HTTP 200。来源按仓库证据为旧版剪映导出件（非 L-02 的 4 首 Purple Planet 46s 片段；音频相关性 <0.06），均无商用凭证 → **P0，必须下线或补授权**。详见 `L-02-rights-ledger.md §12`、`docs/handoff/REPORT_W6-15.md`。
> - **G-01 OpenRAIL 取证 PASS**（全文/模型卡/权重 sha256 已归档 `docs/packaging/asset-receipts/openrail/`）；**G-02 PASS**（`THIRD_PARTY_LICENSES.txt` 已生成并接入 `publish.sh`，待 lead 重建发布带入发布树）；**G-04 Steam AI 披露回执 BLOCKED**（缺回执，需用户/lead 提交）；**G-08 法务/lead 签收 BLOCKED**。
> - 发布树逐文件台账：`L-02-publish-tree-ledger.json`（751 文件 100% 有状态：CLEAR 504 / BLOCKED 247，含 11 个 P0 音频）。H-04X 8 张结局 CG 此前未同步（`publish.sh` 白名单漏 `endings`），已补脚本待 lead 重建。

---

## 0. 结论先看（当前集成包 v0.4.0 的音频 / 字体 / 贴图实况）

| 资产 | 是否在包内 | 来源 | 许可 | 可否商用 | 是否需署名 | 依据 |
|---|---|---|---|---|---|---|
| 字体 `NotoSerifSC-subset.woff2` + OFL 文本 | **是** | Google Fonts 官方仓库 `ofl/notoserifsc` | **SIL OFL 1.1** | 是（保留版权行与 OFL 全文） | 需保留版权与许可声明（随包 `LICENSE-NotoSerifSC.txt`） | `docs/art/LICENSE_VERIFY.md` §2 |
| 贴图 `stone.jpg` | **是** | Poly Haven `monastery_stone_floor`（Amal Kumar） | **CC0 1.0** | 是 | 不要求（`assets/CREDITS.md` 列来源） | `LICENSE_VERIFY.md` §3 |
| 贴图 `wood.jpg` | **是** | Poly Haven `dark_wood`（Dario Barresi / Dimitrios Savva / Rico Cilliers） | **CC0 1.0** | 是 | 不要求 | 同上 |
| 贴图 `paper.jpg` | **是** | ambientCG `Paper001` | **CC0 1.0** | 是 | 不要求 | 同上 |
| 贴图 `cloud.jpg` | **是** | Poly Haven `kloofendal_48d_partly_cloudy_puresky` 云区裁切（Greg Zaal / Jarod Guest） | **CC0 1.0** | 是 | 不要求 | 同上 |
| 开箱音效 `chest_open.mp3` | **是** | OpenGameArt `open-chest-sfx`（Oiboo） | **CC0 1.0** | 是 | 不要求 | `LICENSE_VERIFY.md` §4 |
| 环境音乐 `bgm-1..4.mp3`（4 首） | **否，已从包内移除** | Free Music Archive / Purple Planet（Geoff Harvey，Eastern Horizons 专辑） | FMA 标 CC BY 4.0，但权利人自站要求售卖游戏购买 Standard 授权，口径冲突 | **不确认可直接商用** | — | `LICENSE_VERIFY.md` §1；`LICENSE_LEDGER_H07.md` §2 |
| 包内 BGM 文件总数 | **仓库 0 / 发布树 8（P0 遗留）** | — | 发布树遗留件无授权凭证 | **不能商用** | — | `L-02-rights-ledger.md §12`；`L-02-publish-tree-ledger.json` |

> **关键事实（已执行）**：LX-INT11 已删除 `public/assets/voice/bgm/bgm-1..4.mp3`（4 个文件共 1,843,090 B），不进入 `dist/` 与可玩包；`assets/CREDITS.md` 已删除其 CC BY 署名段；`src/bgm.js` 恢复 `TRACKS = bgm-1..6`（文件缺失时走合成古琴回退）。**本台账不再把这 4 首列为在包素材**，只保留移除与核验记录。

---

## 1. 在包第三方素材逐项台账（每项回答四问）

| 资产 | 哪来的 | 能不能商用 | 要不要署名 | 凭证路径 / sha256 |
|---|---|---|---|---|
| `public/assets/fonts/NotoSerifSC-subset.woff2`（1,497,964 B） | 上游 Google Fonts 官方仓库 `ofl/notoserifsc/NotoSerifSC[wght].ttf`（25,125,512 B，sha256 `050080d9…66f9`）；fontTools 4.69.1 子集化为 woff2（4,241 码位，保留 `wght` 200–900） | 是（OFL 1.1 允许商用、修改、再分发） | 保留版权行与 OFL 全文；随包 `public/assets/fonts/LICENSE-NotoSerifSC.txt` | 源 URL：<https://github.com/google/fonts/tree/main/ofl/notoserifsc>；许可：<https://openfontlicense.org/>；sha256 `6f4494c4f9677e8a1ce4370ab0f350be530b33071314b99d56fc1ed8ae6e8761`；核验见 `docs/art/LICENSE_VERIFY.md` §2 |
| `public/assets/fonts/LICENSE-NotoSerifSC.txt`（4,350 B） | 官方 `OFL.txt`，逐字节一致 | 随字体分发 | 许可全文 | sha256 `5e0da210fb04058a8c0087985d2d456b931c2579811a49655721d3cf0c36b6d6` |
| `public/assets/textures/stone.jpg`（139,346 B） | Poly Haven `monastery_stone_floor` | 是（CC0 1.0） | 不强制 | <https://polyhaven.com/a/monastery_stone_floor>；sha256 `c7b816c82de597675477094c8f5aa3276500a7ed5464166f37a8574ac9346e3a` |
| `public/assets/textures/wood.jpg`（138,855 B） | Poly Haven `dark_wood` | 是（CC0 1.0） | 不强制 | <https://polyhaven.com/a/dark_wood>；sha256 `149af0045766740e75f9e4ef20fb8de344d1b1a1f90f6b0d9c58470791a64771` |
| `public/assets/textures/paper.jpg`（44,483 B） | ambientCG `Paper001` | 是（CC0 1.0） | 不强制 | <https://ambientcg.com/view?id=Paper001>；sha256 `513903a8925e105486da378af20ba898e7c9e43220f6cc3b035a028ec5e41f41` |
| `public/assets/textures/cloud.jpg`（55,650 B） | Poly Haven `kloofendal_48d_partly_cloudy_puresky` 云区裁切 | 是（CC0 1.0） | 不强制 | <https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky>；sha256 `2d408f8773ab22397fba5617cd2e74ad6bbced7ca07957d598306548e36c2d91` |
| `public/assets/voice/sfx/chest_open.mp3`（31,077 B） | OpenGameArt `open-chest-sfx`（作者 Oiboo；原 WAV 445,688 B） | 是（CC0 1.0） | 不强制 | <https://opengameart.org/content/open-chest-sfx>；sha256 `baa1d592417834d8c986ffd85cda7d694ffb11bab8c133c5ca123fc93ddc705a` |

**在包素材接入点**：字体经 `src/fonts.js` 注入 `@font-face`（全站衬线）；`shijing.html` 同步 `@font-face`；4 张贴图入库备用（当前未改 UI 接线）；`chest_open.mp3` 接后山宝匣开箱 `sfx('chest', true)`，缺文件回退 `SOUND.chest` 合成兜底。许可全文随发布目录（`scripts/publish.sh` 同步字体许可）。

---

## 2. 已移除 / 不在包内的音频（按事实登记，不作为在包素材）

| 资产 | 处置 | 原因 | 留存记录 |
|---|---|---|---|
| `bgm-1.mp3`（Oriental Skies） | **已从包内移除** | FMA 曲目页标 CC BY 4.0，但 Purple Planet 自站 `/licences` 写明售卖游戏需 Standard 授权；`/using-our-music` 免费范围限 ≤5,000 份数字分发；授权口径冲突 | 来源 URL、原 sha256 `12abf0a5…e82d` 仅留档于 `docs/art/LICENSE_LEDGER_H07.md` §2 与 `LICENSE_VERIFY.md` §1 |
| `bgm-2.mp3`（The Rice Fields） | **已从包内移除** | 同上 | 原 sha256 `f83f3f60…ed36` 仅留档 |
| `bgm-3.mp3`（Far Eastern Scenic Ambience） | **已从包内移除** | 同上 | 原 sha256 `34f14d0d…ef24` 仅留档 |
| `bgm-4.mp3`（Chinese Dragon） | **已从包内移除** | 同上 | 原 sha256 `97c3a1b8…1753` 仅留档 |
| 旧版剪映导出 BGM（`bgm-1..6` / `battle` / `ending` 等历史引用） | **仓库 `public/assets/voice/bgm/` 0 文件；但发布树 `efbdd46`/线上仍有 8 首（11.12 MiB）** | 历史来源凭证缺失；发布树 2026-11-28 提交遗留；`src/bgm.js` 缺失即回退合成古琴 | **P0**：未结清前不得留在发布树/不得对外宣传；由 lead 删除并重建发布（详见 L-02 §12） |
| 心渊/剑狱旧曲（如存在） | **不在当前集成包内** | 无来源凭证；未进入本轮新增素材 | 沿用 A-21 未确认状态；不得进商店/预告片 |

**包内音频现状**：BGM 文件 **0**；音效文件 **1**（`chest_open.mp3` CC0）；界面/行动/斗法/雷声/翻页等主要由 `src/audio.js` WebAudio 程序合成（项目自有）；`src/bgm.js` 在文件缺失时现场合成古琴（项目自有）。

---

## 3. 其他资产类别（沿用 P-04 / A-21 的未确认状态，不越级宣称）

| 类别 | 现状（仓库 / 完整工作区） | 授权结论 | 对外可用性 | 依据 |
|---|---|---|---|---|
| 2D 美术（场景、全景、舆图、事件 CG、立绘、道具图等） | 由 AI 图像工具辅助生成与后期处理；完整凭证在用户/lead 侧，镜像 clone 不含全量实体 | **待补凭证**（未确认的不声明为可商用） | 用于游戏本体并如实 AI 披露；商店/媒体素材如含此类画面，按 P-02/P-04 披露口径执行；不写「已获全部商用授权」 | `P-04-assets-ai-legal.md` §1.1/§5；`A-21-rights-ledger.md` |
| 3D 资产（后山 hub / 秘境四图 GLB 等） | 部分为 AI 3D 生成工具产出；后山秘境五景为代码程序化生成（无外部模型/贴图/音频） | 程序化五景：干净；第三方/生成 GLB：**待补凭证** | 后山五景可写「代码程序化生成」；其他 GLB 不单独作授权宣称 | `P-04` §1.2；`src/shijing.js` 文件头 |
| 开场视频 / 旁白 TTS | AI 生成视频 + TTS；凭证待用户归档 | **待补凭证** | 按 P-02/P-04 披露；保留「不含真人配音、不含对真人声音的克隆」 | `P-04` §1.4/§1.5 |
| 文本与数据（`src/data_*.js` 等） | 项目自有数据文件；文本为 AI 辅助起草后人工逐条改写审校 | 项目自有；按 P-02 披露 AI 辅助 | 可对外引用权威数字与文本 | `P-02` §4-Q7；`P-04` §2 |
| 代码依赖 `three` ^0.170.0 / `pixelfx` | `package.json`；3D 页面 / 剑狱特效 | **MIT** | 已随包提供全文：`THIRD_PARTY_LICENSES.txt`（W6-15） | `package.json`；`THIRD_PARTY_LICENSES.txt`；`P-04` §3 |
| 构建依赖 `vite` / `esbuild` | `package.json` devDependencies | **MIT**（仅构建期） | 不进运行包 | `P-04` §3 |
| `@manycore/aholo-*` / `@manycore/aholo-viewer` | 资产/3DGS 工具链；主游戏运行包不依赖 | **未确认**（开发期；建议 `walk.html` / `viewer.html` 不进发行包） | 不对外宣称已授权；不作为商店主视觉 | `P-04` §3 |
| Electron / Electron Builder（桌面壳） | `package.json` devDependencies | MIT（如随包需附声明） | 桌面版未验收出包前不写已发布 | `P-04` §3 |
| 图标 / favicon | `index.html` 内联 SVG（项目自制） | 项目自有 | 可用 | `index.html` |

> 未决项共性与处理：来源/凭证未归档的 AI 图、视频、TTS、GLB 等，统一按「**未确认 → 不声明已授权 → 由 lead/用户补凭证或替换/下线**」处理；不在任何文档写「全部素材已清权」。旧 A-21 的 35 项编号仍作为历史台账保留，本轮新增的 7 项已闭环（字体 1+OFL、贴图 4、开箱音效 1、BGM 4 移除并留档）。

---

## 4. 版权清单（对外可写 / 不可写）

| 项 | 对外可写的事实 | 不可写 |
|---|---|---|
| 字体 | Noto Serif SC 子集，SIL OFL 1.1，许可全文随包 | 「自研字体」「无第三方字体」 |
| 贴图 | 4 张 CC0 1.0 来源（Poly Haven / ambientCG） | 「全部原创手绘」 |
| 开箱音效 | OpenGameArt CC0 1.0（Oiboo） | 「全部音效自制」 |
| 背景音乐 | 当前包内 BGM 文件为 0；历史拟入库 4 首因授权口径冲突已移除；缺失时走程序合成古琴 | 「8 首/4 首 BGM 已在包内」「BGM 已清权」 |
| AI 内容 | 按 P-02 §4-Q7 / P-04 §2 完整披露；运行时无模型调用；无真人配音/声音克隆 | 「全部 AI 制作」「没有使用 AI」「已获全部商用授权」 |
| 引擎 | three.js MIT（运行期）；Vite/esbuild MIT（构建期） | 「引擎完全自研」 |
| 发行主体/合作 | 未记录发行商、投资方、奖项；不虚构 | 任何发行商关系或合作背书 |

**AI 披露同步**：与 `P-02-steam-page.md` §4-Q7 / `P-04-assets-ai-legal.md` §2 逐字一致；本台账不改写披露正文，只补充当前 BGM 移除事实。

---

## 5. 复跑 / 核对方法

```bash
# 1) 包内 BGM 文件应为 0；音效应为 1（chest_open）
find public/assets/voice -type f | sort

# 2) 核对在包素材 sha256（与上表一致）
sha256sum public/assets/fonts/NotoSerifSC-subset.woff2 \
  public/assets/fonts/LICENSE-NotoSerifSC.txt \
  public/assets/textures/stone.jpg public/assets/textures/wood.jpg \
  public/assets/textures/paper.jpg public/assets/textures/cloud.jpg \
  public/assets/voice/sfx/chest_open.mp3

# 3) 核对台账/核验原文存在
test -f docs/art/LICENSE_LEDGER_H07.md && test -f docs/art/LICENSE_VERIFY.md && test -f assets/CREDITS.md

# 4) 核对 src/bgm.js 回退与移除状态（不应再列 4 首为在包资源）
grep -n "TRACKS\|回退\|合成" src/bgm.js | head
```

- 结果记录：包内 BGM 0 文件；字体 2 文件、贴图 4 文件、音效 1 文件均与 sha256 表一致；`LICENSE_LEDGER_H07.md` §2 标注「LX-INT11 已移除出包，仅留记录」。
- 许可证原文回源记录见 `docs/art/LICENSE_VERIFY.md`（2026-12-17 核验：FMA 页面 / Purple Planet 自站条款 / Google Fonts / Poly Haven / ambientCG / OpenGameArt）。

---

## 6. 未决项（待 lead / 用户）

1. 旧 A-21 中仍挂起的 AI 图、视频、TTS、GLB、Aholo SDK 等凭证需用户/lead 补齐或按降级处置；未结清前不得对外称已授权。
2. 若 lead 决定购买 Purple Planet Standard 授权，需要把付款凭证与授权范围（含发行介质、份数、署名格式）归档后再决定是否重新入库；当前事实仍是**仓库不包含这 4 首**，且发布树 8 首遗留 BGM 也不是这 4 首（见 L-02 §12）。
3. 新 BGM 采购/生成按 P-28 执行，凭证落盘前不写入发行包；**W6-15 新增 P0：发布树遗留 8 首 BGM + tiyuan-01 + 2 段整段旁白须先下线/补证**。
4. **W6-15 待用户/lead**：Steamworks AI 披露表单提交回执（G-04）、OpenRAIL 与 AI 披露文本法务/lead 签收（G-08）、发布树删除 BGM 并重建发布（G-06）。

---

## 7. 禁用词检查

- 已检查：无夸大或极限类用语、无与已实现内容不符的功能宣称、无回报或销量承诺；未出现旧口径数字。
- 本文不使用已移除的 BGM 作为在包资产或可用回退；任何对外发布前按 P-24 红线复核。
